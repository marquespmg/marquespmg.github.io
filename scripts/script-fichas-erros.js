// scripts/script-fichas-erros.js
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: '.env.local' });

const Tesseract = require('tesseract.js');
const { renderPageAsImage } = require('unpdf');

const PASTA_PDF = path.join(process.cwd(), 'public', 'fichas-pmg');
const ERROS = path.join(process.cwd(), 'public', 'fichas-pdf-erros.json');
const SAIDA = path.join(process.cwd(), 'public', 'fichas-pdf-recuperadas.json');
const SAIDA_FALHAS = path.join(process.cwd(), 'public', 'fichas-pdf-falhas.json');

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const MODELO = 'openai/gpt-5.6-luna-pro';

function limparDadosSensiveis(texto) {
  return texto
    .replace(/\(?\d{2}\)?\s?\d{4,5}[-\s]?\d{4}/g, '')
    .replace(/\S+@\S+\.\S+/g, '')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/^(Telefone|E-mail|Email|Site|Contato|Fone|WhatsApp|Tel\.?)\s*:.*$/gim, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function extrairDadosUteis(texto) {
  const dados = {};
  const pesoMatch = texto.match(/(?:peso|conteúdo|quantidade)[:\s]*([\d.,]+\s*(?:kg|g|ml|l|un|unidades?))/i);
  if (pesoMatch) dados.peso = pesoMatch[1].trim();
  const validadeMatch = texto.match(/validade[:\s]*([^\n.]{5,40})/i);
  if (validadeMatch) dados.validade = validadeMatch[1].trim();
  const cxMatch = texto.match(/(?:cx|caixa)[:\s]*(\d+\s*(?:un|unidades?|pct|pacotes?))/i);
  if (cxMatch) dados.quantidadeCaixa = cxMatch[1].trim();
  const ingredientesMatch = texto.match(/ingredientes[:\s]*([^\n]{20,200})/i);
  if (ingredientesMatch) dados.ingredientes = ingredientesMatch[1].trim();
  const aplicacaoMatch = texto.match(/aplica[çc][ãa]o[:\s]*([^\n]{10,150})/i);
  if (aplicacaoMatch) dados.aplicacao = aplicacaoMatch[1].trim();
  return dados;
}

async function ocrPDF(caminhoPDF) {
  const buffer = fs.readFileSync(caminhoPDF);
  const data = new Uint8Array(buffer);

  let canvasModule;
  try {
    canvasModule = await import('@napi-rs/canvas');
    console.log(`   🎨 canvas OK: ${Object.keys(canvasModule).slice(0, 3).join(', ')}`);
  } catch (e) {
    throw new Error(`@napi-rs/canvas não carregou: ${e.message}`);
  }

  let imageBytes;
  try {
    imageBytes = await renderPageAsImage(data, 1, {
      canvasImport: () => Promise.resolve(canvasModule),
      scale: 2,
      format: 'jpeg',
      quality: 0.8
    });
  } catch (e) {
    throw new Error(`renderPageAsImage falhou: ${e.message}`);
  }

  if (!imageBytes || imageBytes.length === 0) {
    throw new Error('renderPageAsImage retornou vazio');
  }

  console.log(`   🖼️ imagem renderizada: ${imageBytes.length} bytes`);

  const worker = await Tesseract.createWorker('por+eng');
  let textoTotal = '';
  try {
    const { data: { text } } = await worker.recognize(Buffer.from(imageBytes));
    textoTotal = text;
  } finally {
    await worker.terminate();
  }

  return textoTotal.trim();
}

async function chamarIA(prompt, maxTokens = 500) {
  if (!OPENROUTER_API_KEY) throw new Error('OPENROUTER_API_KEY não definida');

  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'https://www.marquesvendaspmg.shop',
      'X-Title': 'PMG Atacadista'
    },
    body: JSON.stringify({
      model: MODELO,
      messages: [
        { role: 'system', content: 'Você é um técnico de food service. Extrai dados objetivos, sem inventar.' },
        { role: 'user', content: prompt }
      ],
      max_tokens: maxTokens,
      temperature: 0.2
    })
  });

  const data = await response.json();
  if (data.error) throw new Error(data.error.message || 'Erro na IA');
  const texto = data.choices[0].message.content;
  const match = texto.match(/\{[\s\S]*\}/);
  if (!match) throw new Error('Resposta não contém JSON');
  return JSON.parse(match[0]);
}

async function extrairComIA(textoBruto) {
  const prompt = `
Extraia dados úteis de uma ficha técnica de produto (food service) a partir do texto abaixo (pode conter erros de OCR).

TEXTO:
"""
${textoBruto.substring(0, 3000)}
"""

REGRAS:
- Extraia APENAS o que está no texto. NÃO invente.
- Ignore telefone, e-mail, site, nome de contato.
- Se não encontrar um campo, use null.
- Seja objetivo.

FORMATO DE SAÍDA (JSON):
{
  "peso": "se encontrar, senão null",
  "quantidadeCaixa": "se encontrar, senão null",
  "validade": "se encontrar, senão null",
  "ingredientes": "se encontrar, senão null",
  "aplicacao": "se encontrar, senão null",
  "observacoes": "outras infos úteis (máx 80 palavras) ou null"
}
`;
  return chamarIA(prompt, 400);
}

async function processarErro(id) {
  const arquivo = path.join(PASTA_PDF, `${id}.pdf`);

  if (!fs.existsSync(arquivo)) {
    return { id, erro: 'PDF não encontrado na pasta' };
  }

  console.log(`   📄 arquivo: ${arquivo} (${fs.statSync(arquivo).size} bytes)`);

  let textoOCR = '';
  try {
    textoOCR = await ocrPDF(arquivo);
  } catch (err) {
    console.error(`   🔥 ERRO REAL ${id}: ${err.message}`);
    return { id, erro: `OCR falhou: ${err.message}` };
  }

  if (!textoOCR || textoOCR.length < 20) {
    return { id, erro: 'OCR não extraiu texto suficiente' };
  }

  const textoLimpo = limparDadosSensiveis(textoOCR);
  const dadosRegex = extrairDadosUteis(textoLimpo);
  if (Object.keys(dadosRegex).length > 0) {
    return { id, ...dadosRegex, fonte: 'ocr-regex', textoBruto: textoLimpo.substring(0, 1000) };
  }

  if (OPENROUTER_API_KEY) {
    try {
      const dadosIA = await extrairComIA(textoLimpo);
      return { id, ...dadosIA, fonte: 'ocr-ia', textoBruto: textoLimpo.substring(0, 1000) };
    } catch (err) {
      return { id, erro: `IA falhou: ${err.message}`, textoBruto: textoLimpo.substring(0, 500) };
    }
  }

  return { id, erro: 'Sem regex e sem IA', textoBruto: textoLimpo.substring(0, 500) };
}

async function testarUmPDF(id) {
  const arquivo = path.join(PASTA_PDF, `${id}.pdf`);
  console.log(`🧪 Testando ${arquivo}`);
  console.log(`   existe: ${fs.existsSync(arquivo)}`);
  if (fs.existsSync(arquivo)) {
    console.log(`   tamanho: ${fs.statSync(arquivo).size} bytes`);
  }

  try {
    const texto = await ocrPDF(arquivo);
    console.log(`✅ OCR OK: ${texto.length} chars`);
    console.log(`   texto: ${texto.substring(0, 200)}`);
  } catch (e) {
    console.error(`❌ OCR ERRO: ${e.message}`);
    console.error(`   stack: ${e.stack}`);
  }
}

async function main() {
  if (!fs.existsSync(ERROS)) {
    console.error(`❌ Arquivo não encontrado: ${ERROS}`);
    process.exit(1);
  }

  const erros = JSON.parse(fs.readFileSync(ERROS, 'utf8'));
  const ids = Object.keys(erros);
  console.log(`📄 ${ids.length} PDFs com erro para recuperar`);
  console.log(`🤖 IA: ${OPENROUTER_API_KEY ? 'ativa' : 'DESATIVADA'}`);

  let recuperadas = {};
  let falhas = {};
  if (fs.existsSync(SAIDA)) {
    try {
      recuperadas = JSON.parse(fs.readFileSync(SAIDA, 'utf8'));
      console.log(`♻️  Retomando: ${Object.keys(recuperadas).length} já recuperados`);
    } catch (e) { recuperadas = {}; }
  }
  if (fs.existsSync(SAIDA_FALHAS)) {
    try { falhas = JSON.parse(fs.readFileSync(SAIDA_FALHAS, 'utf8')); } catch (e) { falhas = {}; }
  }

  let ok = 0;
  let fail = 0;
  const TOTAL = ids.length;

  for (const id of ids) {
    if (recuperadas[id]) { ok++; continue; }
    if (falhas[id]) { fail++; continue; }

    console.log(`🔍 Processando ${id}...`);
    const resultado = await processarErro(id);

    if (resultado.erro) {
      falhas[id] = resultado;
      fail++;
      console.log(`   ❌ ${resultado.erro}`);
    } else {
      recuperadas[id] = resultado;
      ok++;
      console.log(`   ✅ ${resultado.fonte}`);
    }

    if ((ok + fail) % 5 === 0) {
      fs.writeFileSync(SAIDA, JSON.stringify(recuperadas, null, 2));
      fs.writeFileSync(SAIDA_FALHAS, JSON.stringify(falhas, null, 2));
    }

    if (resultado.fonte && resultado.fonte.includes('ia')) {
      await new Promise(r => setTimeout(r, 800));
    }
  }

  fs.writeFileSync(SAIDA, JSON.stringify(recuperadas, null, 2));
  fs.writeFileSync(SAIDA_FALHAS, JSON.stringify(falhas, null, 2));

  console.log(`\n✅ Concluído!`);
  console.log(`   ✅ Recuperados: ${ok}`);
  console.log(`   ❌ Falhas: ${fail}`);
}

// ========== ESCOLHA: TESTE ISOLADO OU MAIN ==========
// Descomente a linha abaixo para testar UM PDF:
// testarUmPDF('435');

// Comente a linha abaixo para rodar o teste isolado:
main();