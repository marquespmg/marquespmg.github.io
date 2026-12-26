// scripts/script-borrar-ia.js
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: '.env.local' });

const pdfjsLib = require('pdfjs-dist/legacy/build/pdf.js');
pdfjsLib.GlobalWorkerOptions.workerSrc = require.resolve('pdfjs-dist/legacy/build/pdf.worker.js');

const { pdfToPng } = require('pdf-to-png-converter');
const { PDFDocument } = require('pdf-lib');
const { createCanvas, loadImage } = require('@napi-rs/canvas');

// ========== CAMINHOS DO pdfjs-dist ==========
const pdfjsDistPath = require.resolve('pdfjs-dist');
const standardFontDataUrl = path.join(path.resolve(pdfjsDistPath, '../../standard_fonts'), '/');
const cMapUrl = path.join(path.resolve(pdfjsDistPath, '../../cmaps'), '/');

const PASTA_ORIGEM = path.join(process.cwd(), 'public', 'fichas-pmg');
const PASTA_DESTINO = path.join(process.cwd(), 'public', 'fichas-pmg-limpo');

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const MODELO = 'z-ai/glm-5.2';
const LOTE = 10;
const DELAY_IA = 2000;

// ========== PROMPT PARA A IA ==========
function montarPrompt(textoBruto) {
  return `
Você é um especialista em documentos fiscais brasileiros.

Analise o texto abaixo e liste APENAS os dados sensíveis que precisam ser borrados:
- CNPJ (formato XX.XXX.XXX/XXXX-XX)
- CPF (formato XXX.XXX.XXX-XX)
- Telefone (formato (XX) XXXX-XXXX ou (XX) XXXXX-XXXX)
- E-mail (formato xxx@xxx.xxx)
- Endereço (Rua/Avenida/Estrada + número + CEP)
- CEP (formato XXXXX-XXX)
- Site (www.xxx.com.br ou https://...)
- Nome de empresa (que tenha LTDA, S.A., EIRELI no final)

NÃO liste:
- Nomes de produtos
- Nomes de fabricantes (a menos que tenha LTDA/S.A.)
- Números de tabela nutricional
- Datas de validade
- Peso, quantidade, rendimento

Retorne APENAS um JSON com a lista de strings encontradas:
{ "sensiveis": ["string1", "string2", ...] }
`;
}

// ========== CHAMAR IA ==========
async function chamarIA(prompt) {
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
        { role: 'system', content: 'Você é um técnico de documentos fiscais. Retorne APENAS JSON válido.' },
        { role: 'user', content: prompt }
      ],
      max_tokens: 800,
      temperature: 0.1,
      response_format: { type: 'json_object' }
    })
  });

  const data = await response.json();
  if (data.error) throw new Error(data.error.message || 'Erro na IA');
  const texto = data.choices[0].message.content;
  const match = texto.match(/\{[\s\S]*\}/);
  if (!match) throw new Error('Resposta não contém JSON');
  return JSON.parse(match[0]);
}

// ========== PROCESSAR UM PDF ==========
async function processarPDF(arquivo) {
  const id = path.basename(arquivo, '.pdf');
  const caminho = path.join(PASTA_ORIGEM, arquivo);
  const buffer = fs.readFileSync(caminho);

  // 1. pdfjs-dist extrai texto COM POSIÇÃO
  const loadingTask = pdfjsLib.getDocument({
    data: new Uint8Array(buffer),
    standardFontDataUrl,
    cMapUrl,
    cMapPacked: true
  });
  const pdf = await loadingTask.promise;

  // 2. Monta o texto completo (para mandar para a IA)
  let textoCompleto = '';
  const itensPorPagina = {};

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const viewport = page.getViewport({ scale: 1 });
    const textContent = await page.getTextContent();

    // 🔥 FILTRA SÓ ITENS COM TEXTO DE VERDADE
    const itens = textContent.items
      .filter(item => "str" in item && item.str && item.str.trim() !== "")
      .map(item => {
        const t = item.transform;
        return {
          texto: item.str,
          x: t[4],
          y: viewport.height - t[5] - item.height,
          width: item.width,
          height: item.height
        };
      });

    itensPorPagina[pageNum] = itens;
    textoCompleto += '\n' + itens.map(i => i.texto).join(' ');
  }

  console.log(`   📊 ${id}: ${pdf.numPages} páginas, ${textoCompleto.length} chars`);

  // 3. Se não tem texto (PDF só imagem), marca como erro
  if (textoCompleto.trim().length < 20) {
    return { id, erro: 'PDF sem texto (só imagem)', rejeitada: true };
  }

  // 4. IA identifica os dados sensíveis
  let sensiveis = [];
  try {
    const prompt = montarPrompt(textoCompleto.substring(0, 8000));
    const resposta = await chamarIA(prompt);
    sensiveis = resposta.sensiveis || [];
  } catch (e) {
    console.warn(`⚠️ IA falhou em ${id}: ${e.message}`);
    return { id, erro: `IA: ${e.message}`, rejeitada: true };
  }

  // 5. Se não tem sensíveis, copia o PDF como está
  if (sensiveis.length === 0) {
    const destino = path.join(PASTA_DESTINO, `${id}.pdf`);
    fs.writeFileSync(destino, buffer);
    return { id, status: 'sem_sensivel', sensiveis: 0 };
  }

  // 6. Busca as coordenadas de cada string sensível nos itens
  const retangulosPorPagina = {};

  for (const [pageNum, itens] of Object.entries(itensPorPagina)) {
    const retangulos = [];

    for (const item of itens) {
      const textoItem = item.texto.trim();
      if (!textoItem) continue;

      // Verifica se o item (ou parte dele) é sensível
      const ehSensivel = sensiveis.some(s =>
        textoItem.includes(s) || s.includes(textoItem)
      );

      if (ehSensivel) {
        retangulos.push({
          x: item.x - 2,
          y: item.y - 2,
          width: item.width + 4,
          height: item.height + 4
        });
      }
    }

    if (retangulos.length > 0) {
      retangulosPorPagina[pageNum] = retangulos;
    }
  }

  // 7. Renderiza como PNG
  const pngPages = await pdfToPng(caminho, {
    viewportScale: 2.0,
    disableFontFace: false,
    useSystemFonts: true,
    verbosityLevel: 0
  });

  // 8. Borra na imagem
  const paginasProcessadas = [];

  for (const page of pngPages) {
    const image = await loadImage(page.content);
    const canvas = createCanvas(image.width, image.height);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(image, 0, 0);

    const retangulos = retangulosPorPagina[page.pageNumber] || [];
    ctx.fillStyle = '#000000';
    for (const r of retangulos) {
      ctx.fillRect(r.x * 2, r.y * 2, r.width * 2, r.height * 2);
    }

    paginasProcessadas.push(canvas.toBuffer('image/png'));
  }

  // 9. Monta PDF só com imagens (texto original removido)
  const novoPDF = await PDFDocument.create();

  for (const png of paginasProcessadas) {
    const img = await novoPDF.embedPng(png);
    const page = novoPDF.addPage([img.width / 2, img.height / 2]);
    page.drawImage(img, { x: 0, y: 0, width: img.width / 2, height: img.height / 2 });
  }

  const pdfBytes = await novoPDF.save();
  const destino = path.join(PASTA_DESTINO, `${id}.pdf`);
  fs.writeFileSync(destino, pdfBytes);

  return { id, status: 'borrado', sensiveis: sensiveis.length };
}

// ========== MAIN ==========
async function main() {
  if (!fs.existsSync(PASTA_ORIGEM)) {
    console.error(`❌ Pasta não encontrada: ${PASTA_ORIGEM}`);
    process.exit(1);
  }
  if (!fs.existsSync(PASTA_DESTINO)) {
    fs.mkdirSync(PASTA_DESTINO, { recursive: true });
  }

  const arquivos = fs.readdirSync(PASTA_ORIGEM).filter(f => f.endsWith('.pdf'));
  console.log(`📄 ${arquivos.length} PDFs para processar`);
  console.log(`🤖 IA: ${OPENROUTER_API_KEY ? 'ativa' : 'DESATIVADA'} (${MODELO})`);
  console.log(`⚡ Lotes de ${LOTE} PDFs em paralelo`);

  let ok = 0, erro = 0;

  for (let i = 0; i < arquivos.length; i += LOTE) {
    const lote = arquivos.slice(i, i + LOTE);
    console.log(`\n🚀 Lote ${Math.floor(i / LOTE) + 1}/${Math.ceil(arquivos.length / LOTE)}`);

    await Promise.all(lote.map(async (arquivo) => {
      const id = path.basename(arquivo, '.pdf');
      const destino = path.join(PASTA_DESTINO, `${id}.pdf`);

      if (fs.existsSync(destino)) { ok++; return; }

      try {
        const r = await processarPDF(arquivo);
        if (r.erro) {
          erro++;
          console.error(`   ❌ ${id}: ${r.erro}`);
        } else {
          ok++;
          console.log(`   ✅ ${id} (${r.sensiveis || 0} sensíveis)`);
        }
      } catch (e) {
        erro++;
        console.error(`   ❌ ${id}: ${e.message}`);
      }
    }));

    if (i + LOTE < arquivos.length) {
      await new Promise(r => setTimeout(r, DELAY_IA));
    }
  }

  console.log(`\n✅ Concluído!`);
  console.log(`   ✅ Processados: ${ok}`);
  console.log(`   ❌ Erros: ${erro}`);
  console.log(`   📁 ${PASTA_DESTINO}`);
}

main();