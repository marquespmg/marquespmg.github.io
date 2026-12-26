// gerar-keywords.js
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const envCandidates = [
  path.join(__dirname, '.env.local'),
  path.join(__dirname, '.env'),
];

let envCarregado = null;
for (const envPath of envCandidates) {
  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath });
    envCarregado = envPath;
    break;
  }
}

console.log(`\n📁 Arquivo .env: ${envCarregado || '❌ NENHUM'}`);

if (!process.env.OPENROUTER_API_KEY) {
  console.error('❌ OPENROUTER_API_KEY não encontrada!');
  process.exit(1);
}

console.log(`🔑 Chave OK\n`);

// ========== CONFIGURAÇÕES ========== //
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const MODELO = 'openai/gpt-4o-mini';   // ✅ RÁPIDO + BARATO + OBEDECE FORMATO
const OUTPUT_FILE = './public/keywords7.json';
const DELAY_MS = 300;                   // 0,3s (não precisa mais, modelo é rápido)
const MAX_TOKENS = 500;                 // ✅ AUMENTADO (pra não cortar)
const TEMPERATURE = 0.2;                // ✅ BAIXO (respostas mais previsíveis)

// ========== ARRAY DE PRODUTOS ========== //
const products = [
  { id: 3289, name: 'ALGA MARINHA YAKI SUSHI NORI GOLD GOURMET TAICHI 140 G', category: 'Orientais', price: 33.31, image: 'https://www.marquesvendaspmg.shop/images/alga-marinha-yaki-sushi-nori-gold-gourmet-taichi-140-g-cx-100-pct.webp' },
  { id: 3290, name: 'CALABRESA PEQUENA AURORA 2,5 KILO', category: 'Derivados de Suíno', price: 48.76, image: 'https://www.marquesvendaspmg.shop/images/calabresa-pequena-aurora-25-kg-cx-4-pct.webp', gtin: '7891164005764' },
  { id: 3292, name: 'CONTRA FILÉ BOVINO RESFRIADO SEM NOIX MATABOI 6.1 KG', category: 'Derivados de Bovino', price: 62.61, image: 'https://www.marquesvendaspmg.shop/images/contra-file-bovino-resfriado-sem-noix-mataboi-6-kg-cx-24-kg.webp', gtin: '7898053721606' },
  { id: 3293, name: 'CONTRA FILÉ BOVINO RESFRIADO SEM NOIX PORCIONADO JORDANÉSIA 1.1 KG', category: 'Derivados de Bovino', price: 65.19, image: 'https://www.marquesvendaspmg.shop/images/contra-file-bovino-resfriado-sem-noix-porcionado-jordanesia-1-kg-cx-12-kg.webp' },
  { id: 3295, name: 'GELÉIA DE ABACAXI PRUST 1,2 KILO', category: 'Doces/Frutas', price: 38.02, image: 'https://www.marquesvendaspmg.shop/images/geleia-de-abacaxi-prust-12-kg-cx-4-bd.webp', gtin: '7898960075687' },
  { id: 3296, name: 'GELÉIA DE FRUTAS VERMELHAS PRUST 1,2 KILO', category: 'Doces/Frutas', price: 38.02, image: 'https://www.marquesvendaspmg.shop/images/geleia-de-frutas-vermelhas-prust-12-kg-cx-4-bd.webp', gtin: '7898960075717' },
  { id: 3297, name: 'GELÉIA DE MORANGO PRUST 1,2 KILO', category: 'Doces/Frutas', price: 38.02, image: 'https://www.marquesvendaspmg.shop/images/geleia-de-morango-prust-12-kg-cx-4-bd.webp', gtin: '7898960075694' },
  { id: 3298, name: 'GELÉIA DE UVA PRUST 1,2 KILO', category: 'Doces/Frutas', price: 38.02, image: 'https://www.marquesvendaspmg.shop/images/geleia-de-uva-prust-12-kg-cx-4-bd.webp', gtin: '7898960075700' },
  { id: 3299, name: 'LEITE EM PÓ INTEGRAL INSTANTÂNEO PIRACANJUBA 400 G', category: 'Derivados de Leite', price: 19.49, image: 'https://www.marquesvendaspmg.shop/images/leite-em-po-integral-instantaneo-piracanjuba-400-g-cx-25-pct.webp', gtin: '7898215152439' },
  { id: 3303, name: 'QUEIJO BRIE FORMA VIGOR 1 KILO', category: 'Derivados de Leite', price: 111.71, image: 'https://www.marquesvendaspmg.shop/images/queijo-brie-forma-vigor-1-kg-cx-2-pc.webp', gtin: '7891999000484' },
];

// ========== PROMPT ========== //
function montarPrompt(produto) {
  return `Gere exatamente 12 palavras-chave de SEO para este produto de atacado food service.

PRODUTO: "${produto.name}"
CATEGORIA: "${produto.category}"

REGRAS OBRIGATÓRIAS:
1. Todas em minúsculas, sem acentos (exceto "muçarela", "pão", "coração")
2. Exatamente 12 keywords separadas por vírgula
3. Cada keyword deve ter 2 a 5 palavras
4. NÃO use asteriscos, NÃO use markdown, NÃO use dois-pontos
5. NÃO escreva introdução, NÃO escreva explicação
6. Comece DIRETO com a primeira keyword

ESTRATÉGIA (12 keywords):
- 3 com nome completo do produto + "atacado"
- 2 com marca + tipo + peso + "atacado" 
- 2 com tipo + "food service"
- 2 com tipo + "atacado são paulo"
- 1 com tipo + "atacadista"
- 1 com tipo + "para restaurante"
- 1 com tipo + "para pizzaria" (se aplicável)

EXEMPLO DE SAÍDA (siga exatamente este formato):
muçarela tirolez 4kg atacado, muçarela tirolez 4kg food service, muçarela tirolez 4kg são paulo, muçarela tirolez atacado, muçarela 4kg atacado, muçarela 4kg food service, muçarela atacado são paulo, muçarela atacadista, muçarela para restaurante, muçarela para pizzaria, queijo muçarela atacado, muçarela atacado sp

RESPONDA APENAS COM AS 12 KEYWORDS:`;
}

// ========== LIMPEZA ========== //
function limparKeywords(texto) {
  if (!texto) return null;
  
  // Remove tudo que não for letra, número, vírgula ou espaço
  let limpo = texto
    .replace(/\*\*/g, '')           // Remove ** (negrito markdown)
    .replace(/\*/g, '')              // Remove *
    .replace(/["""'']/g, '')         // Remove aspas
    .replace(/:/g, '')               // Remove dois-pontos
    .replace(/\n/g, ' ')             // Remove quebras
    .replace(/\s+/g, ' ')            // Normaliza espaços
    .replace(/,\s*,/g, ',')          // Remove vírgulas duplas
    .replace(/^,|,$/g, '')           // Remove vírgula no início/fim
    .trim();
  
  // Divide por vírgula
  let lista = limpo.split(',')
    .map(k => k.trim())
    .filter(k => {
      // Filtra lixo
      if (k.length < 5) return false;                    // Muito curta
      if (k.length > 60) return false;                   // Muito longa
      if (/^\d+$/.test(k)) return false;                 // Só números
      if (/^(keywords?|output|formato)/i.test(k)) return false; // Meta-palavras
      if (/\(|\)|\[|\]/.test(k)) return false;           // Parênteses/colchetes
      if (k.split(' ').length < 2) return false;         // Menos de 2 palavras
      if (k.split(' ').length > 6) return false;         // Mais de 6 palavras
      return true;
    });
  
  // Remove duplicatas
  lista = [...new Set(lista)];
  
  // Garante exatamente 12 (ou até 12)
  lista = lista.slice(0, 12);
  
  if (lista.length === 0) return null;
  
  return lista.join(', ');
}

// ========== CHAMA A API ========== //
async function gerarKeywords(produto) {
  const prompt = montarPrompt(produto);

  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://www.marquesvendaspmg.shop',
        'X-Title': 'Marques Vendas PMG - SEO Keywords'
      },
      body: JSON.stringify({
        model: MODELO,
        messages: [
          { role: 'user', content: prompt }
        ],
        max_tokens: MAX_TOKENS,
        temperature: TEMPERATURE
      })
    });

    if (!response.ok) {
      const erro = await response.text();
      console.error(`❌ HTTP ${response.status} no produto ${produto.id}: ${erro.substring(0, 200)}`);
      return null;
    }

    const data = await response.json();

    if (data.error) {
      console.error(`❌ API erro no produto ${produto.id}:`, data.error.message);
      return null;
    }

    const texto = data.choices[0].message.content;
    return limparKeywords(texto);

  } catch (error) {
    console.error(`❌ Erro no produto ${produto.id}:`, error.message);
    return null;
  }
}

// ========== FALLBACK MELHORADO ========== //
function gerarFallback(produto) {
  const nome = produto.name.toLowerCase()
    .replace(/[()]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  const categoria = produto.category.toLowerCase();
  
  // Extrai palavras-chave do nome
  const palavras = nome.split(' ').filter(p => p.length > 2);
  const tipo = palavras[0] || '';
  const marca = palavras.find(p => ['tirolez','italac','seara','sadia','perdigão','perdigao','aurora','quatá','quata','vigor','polenghi','scala','nestlé','nestle','coca','heineken','brahma'].includes(p)) || '';
  
  return [
    `${nome} atacado`,
    `${nome} food service`,
    `${tipo} atacado são paulo`,
    `${tipo} atacadista`,
    marca ? `${marca} atacado` : '',
    `${categoria} atacado`,
    `atacado são paulo`,
    `atacadista food service`
  ].filter(Boolean).slice(0, 12).join(', ');
}

// ========== PRINCIPAL ========== //
async function main() {
  console.log('🚀 Gerando keywords com GPT-4o Mini (rápido)\n');

  const produtos = products;
  console.log(`📦 Total: ${produtos.length} produtos`);
  console.log(`⏱️  Tempo estimado: ~${Math.round(produtos.length * (DELAY_MS + 800) / 60000)} minutos\n`);

  const keywordsMap = {};
  let sucesso = 0;
  let erro = 0;
  let cortadas = 0;

  const inicio = Date.now();

  for (let i = 0; i < produtos.length; i++) {
    const produto = produtos[i];

    if (i % 100 === 0) {
      const elapsed = Math.round((Date.now() - inicio) / 1000);
      const pct = Math.round((i / produtos.length) * 100);
      console.log(`⏳ [${pct}%] ${i}/${produtos.length} | OK: ${sucesso} | Erro: ${erro} | ${elapsed}s`);
    }

    const keywords = await gerarKeywords(produto);

    if (keywords && keywords.split(',').length >= 5) {
      keywordsMap[produto.id] = keywords;
      sucesso++;
    } else if (keywords) {
      // Se veio com menos de 5 keywords, considera parcial
      keywordsMap[produto.id] = keywords;
      cortadas++;
    } else {
      keywordsMap[produto.id] = gerarFallback(produto);
      erro++;
    }

    if (i < produtos.length - 1) {
      await new Promise(r => setTimeout(r, DELAY_MS));
    }
  }

  const outputPath = path.join(__dirname, OUTPUT_FILE);
  const dir = path.dirname(outputPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  fs.writeFileSync(outputPath, JSON.stringify(keywordsMap, null, 2), 'utf-8');

  const tempoTotal = Math.round((Date.now() - inicio) / 1000);

  console.log(`\n✅ Concluído!`);
  console.log(`   - Sucesso: ${sucesso}`);
  console.log(`   - Parcial: ${cortadas}`);
  console.log(`   - Fallback: ${erro}`);
  console.log(`   - Tempo: ${Math.round(tempoTotal / 60)}min ${tempoTotal % 60}s`);
  console.log(`\n💾 ${outputPath}`);

  const custoEstimado = (produtos.length * 200 / 1_000_000 * 0.15) + (produtos.length * 300 / 1_000_000 * 0.60);
  console.log(`💰 Custo: ~$${custoEstimado.toFixed(2)}`);
}

main().catch(console.error);