// scripts/extrair-marcas.js
// ============================================================
// EXTRAÇÃO DE MARCA COM IA — versão 2 (definitiva)
// ============================================================
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ========== CARREGA .env ========== //
const envCandidates = [
  path.join(__dirname, '..', '.env.local'),
  path.join(__dirname, '..', '.env'),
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

console.log(`\n📁 .env: ${envCarregado || '❌ NENHUM'}`);

if (!process.env.OPENROUTER_API_KEY) {
  console.error('❌ OPENROUTER_API_KEY não encontrada!');
  process.exit(1);
}
console.log(`🔑 OPENROUTER_API_KEY: OK\n`);

// ========== CONFIGURAÇÕES ========== //
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const MODELO = 'openai/gpt-4o-mini';
const OUTPUT_FILE = path.join(__dirname, '..', 'public', 'marcas7.json');
const REVISAR_FILE = path.join(__dirname, '..', 'public', 'revisar-sem-marca.json');
const LOTE_SIZE = 20;
const DELAY_MS = 800;
const MAX_TOKENS = 2000;
const TEMPERATURE = 0;
const MAX_RETRIES = 2;

// ============================================================
// PRODUTOS — cole a lista COMPLETA aqui (só id, name, category precisam)
// ============================================================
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

// ============================================================
// LISTAS DE REFERÊNCIA
// ============================================================

// Categorias onde produto GENÉRICO (sem marca) é comum
const CATEGORIAS_SEM_MARCA_COMUM = ['Acessórios', 'Higiene'];

// Palavras que NUNCA são marca (peso, formato, tipo)
const PALAVRAS_PROIBIDAS = new Set([
  'kg', 'kilo', 'kilos', 'grama', 'gramas', 'g', 'litro', 'litros', 'l', 'ml',
  'un', 'unidade', 'unidades', 'pct', 'pacote', 'cx', 'caixa', 'fd', 'fardo',
  'bd', 'balde', 'bdj', 'bandeja', 'pc', 'peca', 'peças', 'fatias', 'fatia',
  'congelado', 'congelada', 'congelados', 'resfriado', 'resfriada',
  'defumado', 'defumada', 'fatiado', 'fatiada', 'moido', 'moida',
  'desfiado', 'desfiada', 'inteiro', 'inteira', 'picado', 'picada',
  'grande', 'grandes', 'medio', 'media', 'pequeno', 'pequena',
  'tipo', 'tipos', 'sache', 'pouch', 'pet', 'lata', 'garrafa',
  'premium', 'tradicional', 'especial', 'extra', 'light', 'zero',
  'tamanho', 'unico', 'unica', 'corte', 'marca', 'sem', 'com',
  'bovino', 'bovina', 'suino', 'suina', 'ave', 'aves', 'frango',
  'carne', 'carnes', 'queijo', 'queijos', 'leite', 'tomate', 'molho',
  'branco', 'branca', 'preto', 'preta', 'vermelho', 'vermelha',
  'amarelo', 'amarela', 'verde', 'azul', 'rosa', 'marrom',
]);

// ============================================================
// HELPERS
// ============================================================
function chunk(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

function normalizar(str) {
  return String(str)
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

// ============================================================
// PROMPT — o coração do acerto
// ============================================================
function montarPrompt(lote) {
  const lista = lote
    .map(p => `- id ${p.id}: "${p.name}" (${p.category})`)
    .join('\n');

  return `Você é um especialista em produtos de atacado food service no Brasil.

TAREFA: extrair a MARCA/FABRICANTE de cada produto abaixo.

PRODUTOS:
${lista}

═══════════════════════════════════════════
REGRAS ABSOLUTAS (violar = resposta errada)
═══════════════════════════════════════════

1. A marca DEVE ser uma SUBSTRING EXATA do nome do produto.
   Se não estiver literalmente no nome, retorne "SEM_MARCA".

2. NUNCA corrija ortografia. COPIE exatamente como está no nome:
   - Nome tem "CERATTI" → retorne "Ceratti" (NÃO "Cerattti" com 3 t's)
   - Nome tem "BRASA BURGUERS" → retorne "Brasa Burguers" (NÃO "Burgers")
   - Nome tem "JAGUÁ" → retorne "Jaguá" (NÃO "Jaguar")
   - Nome tem "NATUROVOS" → retorne "Naturovos" (NÃO "Naturos")
   - Nome tem "VILHETO" → retorne "Vilheto" (NÃO "Vileto")
   - Nome tem "LEVITARE" → retorne "Levitare" (NÃO "Levitate")
   - Nome tem "ISTAMBUL" → retorne "Istambul" (NÃO "Istanbul")

3. Marca COMPOSTA: copie TODAS as palavras que formam a marca:
   - "BRASA BURGUERS" → "Brasa Burguers"
   - "MISTER BEEF" → "Mister Beef"
   - "FRIGO NOSSO" → "Frigo Nosso"
   - "SABOR DE BRAGANÇA" → "Sabor de Bragança"
   - "MIL ROTAS" → "Mil Rotas"
   - "PORTO FELIZ" → "Porto Feliz"
   - "DA TERRINHA" → "Da Terrinha"
   - "BOM SABOR" → "Bom Sabor"

4. Exceção "MONSTER": se o nome tem "MONSTER ENERGY" ou "MONSTER SEM AÇÚCAR", retorne apenas "Monster". Mesma regra para:
   - "RED BULL" → "Red Bull"
   - "COCA COLA" → "Coca-Cola"

5. Marcas PRÓPRIAS que costumam passar batido (procure a última palavra "própria" no nome):
   - "TORRESMO PRÉ FRITO TIRA GOSTO" → "Tira Gosto"
   - "ASSADEIRA INOX PERFURADA PRÁTICA" → "Prática"
   - "FORNO ELÉTRICO MINICONV PLUS PRÁTICA" → "Prática"
   - "PAPEL ALUMÍNIO ... ALUMGRILL" → "Alumgrill"
   - "ROLO PLÁSTICO FILME ... UTILFILME" → "Utilfilme"
   - "COPO DESCARTÁVEL COPOBOM" → "Copobom"
   - "PANO MULTIUSO ... LIFE CLEAN" → "Life Clean"

6. NÃO é marca (retorne SEM_MARCA se o nome só tem isso):
   - Peso/volume: kg, kilo, g, l, ml, un, pct, cx, fd, bd, pc
   - Formato: fatiado, moído, desfiado, inteiro, picado, congelado
   - Tamanho: grande, médio, pequeno, tipo 1, tipo 2
   - Cor: branco, preto, vermelho, verde, azul
   - Categoria: bovino, suíno, ave, frango, carne, queijo, leite

7. ACESSÓRIOS E EMBALAGENS GENÉRICAS → sempre "SEM_MARCA":
   - Avental, boné, calça, touca, luva (sem marca no nome)
   - Bandeja, caixa, envelope, etiqueta, comanda (genéricos)
   - Guardanapo, saco de lixo, saco de pano (genéricos)
   - Pá, vassoura, rodo, escova (sem marca no nome)
   - Aplicador, briquete, palito (genéricos)

═══════════════════════════════════════════
EXEMPLOS OBRIGATÓRIOS (siga este padrão)
═══════════════════════════════════════════
"PEITO DE FRANGO DEFUMADO SEM OSSO CERATTI 2,3 KILO" → Ceratti
"HAMBÚRGUER GRANDE DE CARNE BOVINA ANGUS BRASA BURGUERS 120 G" → Brasa Burguers
"CORAÇÃO DE FRANGO CONGELADO JAGUÁ 1 KILO" → Jaguá
"GEMA DE OVO PASTEURIZADA RESFRIADA NATUROVOS 1 KILO" → Naturovos
"ENERGÉTICO MONSTER SEM AÇÚCAR ENERGY ULTRA 473 ML" → Monster
"TORRESMO PRÉ FRITO TIRA GOSTO 650 G" → Tira Gosto
"ASSADEIRA INOX PERFURADA PRÁTICA 65 MM" → Prática
"CREAM CHEESE SACHÊ PRESIDENT 18 G" → President
"GERGELIM TORRADO PASTA TAHINE ISTAMBUL 500 G" → Istambul
"CARNE SECA BOVINA GRANDE TRASEIRO VILHETO 5 KILO" → Vilheto
"MUÇARELA DE BÚFALA BOLA LEVITARE 400 G" → Levitare
"AVENTAL EMBORRACHADO BRANCO TAMANHO ÚNICO" → SEM_MARCA
"BANDEJA PARA ESFIHA 22 17 X 20 CM (PCT 100 UN)" → SEM_MARCA
"GUARDANAPO DE PAPEL TV (PCT 2000 UN)" → SEM_MARCA
"CAIXA PARA PIZZA BRANCA ART PEL 25 CM" → SEM_MARCA

═══════════════════════════════════════════
FORMATO DE RESPOSTA
═══════════════════════════════════════════
JSON puro, sem markdown, sem explicação:
{"153":"Monster","508":"Ceratti","572":"Brasa Burguers","7":"SEM_MARCA"}

RESPONDA APENAS COM O JSON:`;
}

// ============================================================
// VALIDAÇÃO — progressiva (exata → parcial)
// ============================================================
function validarMarca(id, marcaExtraida, produto) {
  if (!marcaExtraida || marcaExtraida === 'SEM_MARCA') return null;

  const marca = String(marcaExtraida).trim();
  if (marca.length < 2) return null;

  const marcaNorm = normalizar(marca);
  const nomeNorm = normalizar(produto.name);

  // 1ª tentativa: match exato (marca inteira está no nome)
  if (nomeNorm.includes(marcaNorm)) {
    // Blacklist: se a "marca" é só uma palavra proibida, rejeita
    if (PALAVRAS_PROIBIDAS.has(marcaNorm)) return null;
    return marca;
  }

  // 2ª tentativa: match parcial (primeiras 4 letras OU 60% da marca)
  const tamanhoParcial = Math.max(4, Math.floor(marcaNorm.length * 0.6));
  const primeiraParte = marcaNorm.substring(0, tamanhoParcial);

  if (nomeNorm.includes(primeiraParte)) {
    if (PALAVRAS_PROIBIDAS.has(primeiraParte)) return null;
    console.warn(`   🔧 id ${id}: "${marca}" (match parcial em "${produto.name}") → aceito`);
    return marca;
  }

  // 3ª tentativa: qualquer palavra da marca (>=4 letras) está no nome
  const palavras = marca.split(/[\s\-&]+/).filter(p => normalizar(p).length >= 4);
  for (const palavra of palavras) {
    const palavraNorm = normalizar(palavra);
    if (nomeNorm.includes(palavraNorm) && !PALAVRAS_PROIBIDAS.has(palavraNorm)) {
      console.warn(`   🔧 id ${id}: "${marca}" (match por palavra "${palavra}") → aceito`);
      return marca;
    }
  }

  // Não bate de jeito nenhum → rejeita
  console.warn(`   ❌ id ${id}: "${marca}" não está em "${produto.name}" → rejeitado`);
  return null;
}

// ============================================================
// API com retry
// ============================================================
async function extrairLote(lote, tentativa = 1) {
  const prompt = montarPrompt(lote);

  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://www.marquesvendaspmg.shop',
        'X-Title': 'PMG - Extracao de Marcas v2'
      },
      body: JSON.stringify({
        model: MODELO,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: MAX_TOKENS,
        temperature: TEMPERATURE,
        response_format: { type: 'json_object' }
      })
    });

    if (!response.ok) {
      const erro = await response.text();
      console.error(`❌ HTTP ${response.status}: ${erro.substring(0, 150)}`);
      if (tentativa < MAX_RETRIES) {
        console.log(`   🔄 Retry ${tentativa + 1}/${MAX_RETRIES}...`);
        await new Promise(r => setTimeout(r, 2000 * tentativa));
        return extrairLote(lote, tentativa + 1);
      }
      return {};
    }

    const data = await response.json();
    if (data.error) {
      console.error(`❌ API: ${data.error.message}`);
      if (tentativa < MAX_RETRIES) {
        await new Promise(r => setTimeout(r, 2000 * tentativa));
        return extrairLote(lote, tentativa + 1);
      }
      return {};
    }

    const texto = data.choices[0].message.content;
    try {
      return JSON.parse(texto);
    } catch (e) {
      console.error(`❌ JSON inválido: ${texto.substring(0, 150)}`);
      return {};
    }
  } catch (err) {
    console.error(`❌ Fetch: ${err.message}`);
    if (tentativa < MAX_RETRIES) {
      await new Promise(r => setTimeout(r, 2000 * tentativa));
      return extrairLote(lote, tentativa + 1);
    }
    return {};
  }
}

// ============================================================
// PRINCIPAL
// ============================================================
async function main() {
  console.log('🚀 EXTRAÇÃO DE MARCAS v2 — DEFINITIVA\n');

  if (!products || products.length === 0) {
    console.error('❌ Array products vazio! Cole a lista no script.');
    process.exit(1);
  }

  console.log(`📦 Total de produtos: ${products.length}`);

  // Separa acessórios/embalagens genéricos (não precisa chamar IA)
  // Heurística: categoria Acessórios/Higiene SEM marca reconhecível
  const NAO_PRECISA_IA = new Set();
  const MARCAS_ACESSORIOS = [
    'PRÁTICA', 'PRATICA', 'COPOBOM', 'ALUMGRILL', 'UTILFILME',
    'LIFE CLEAN', 'GOLDENPLAST', 'INJEQUALY', 'STRAWPLAST', 'MIL ROTAS',
    'PORTO FELIZ', 'DONNA', 'DAMA', 'LUAR',
  ];

  for (const p of products) {
    if (!CATEGORIAS_SEM_MARCA_COMUM.includes(p.category)) continue;
    const nomeUpper = p.name.toUpperCase();
    const temMarca = MARCAS_ACESSORIOS.some(m => nomeUpper.includes(m));
    if (!temMarca) {
      NAO_PRECISA_IA.add(p.id);
    }
  }

  const produtosParaIA = products.filter(p => !NAO_PRECISA_IA.has(p.id));
  const produtosAcessiveis = products.filter(p => NAO_PRECISA_IA.has(p.id));

  console.log(`   ${produtosAcessiveis.length} acessórios/embalagens genéricos → SEM_MARCA automático`);
  console.log(`   ${produtosParaIA.length} produtos para IA processar`);

  const lotes = chunk(produtosParaIA, LOTE_SIZE);
  console.log(`📦 Lotes: ${lotes.length}`);
  console.log(`⏱️  Estimativa: ~${Math.round(lotes.length * (DELAY_MS + 3000) / 60000)} min\n`);

  const marcasMap = {};
  let totalOk = 0;
  let totalSemMarca = 0;
  let totalRejeitado = 0;
  let totalFalhaLote = 0;

  const inicio = Date.now();

  for (let i = 0; i < lotes.length; i++) {
    const lote = lotes[i];
    const elapsed = Math.round((Date.now() - inicio) / 1000);
    const pct = Math.round((i / lotes.length) * 100);

    console.log(`\n⏳ [${pct}%] Lote ${i + 1}/${lotes.length} | ${elapsed}s`);

    const resultado = await extrairLote(lote);
    const temResultado = Object.keys(resultado).length > 0;

    if (!temResultado) {
      totalFalhaLote += lote.length;
      console.log(`   💥 Lote falhou inteiro`);
    } else {
      for (const produto of lote) {
        const marcaBruta = resultado[String(produto.id)];
        const marca = validarMarca(produto.id, marcaBruta, produto);

        if (marca) {
          marcasMap[produto.id] = marca;
          totalOk++;
        } else if (marcaBruta === 'SEM_MARCA') {
          totalSemMarca++;
        } else {
          totalRejeitado++;
        }
      }
    }

    console.log(`   ✅ OK: ${totalOk} | ⚠️ Sem: ${totalSemMarca} | ❌ Rej: ${totalRejeitado} | 💥 Falha: ${totalFalhaLote}`);

    if (i < lotes.length - 1) {
      await new Promise(r => setTimeout(r, DELAY_MS));
    }
  }

  // Salva
  const dir = path.dirname(OUTPUT_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(marcasMap, null, 2), 'utf-8');

  // Lista de revisão: produtos que NÃO ficaram com marca
  const semMarcaFinal = products
    .filter(p => !marcasMap[p.id])
    .map(p => ({ id: p.id, name: p.name, category: p.category }));
  fs.writeFileSync(REVISAR_FILE, JSON.stringify(semMarcaFinal, null, 2), 'utf-8');

  const tempoTotal = Math.round((Date.now() - inicio) / 1000);
  console.log(`\n\n✅ CONCLUÍDO em ${Math.round(tempoTotal / 60)}min ${tempoTotal % 60}s`);
  console.log(`   ✅ Com marca:        ${totalOk}`);
  console.log(`   ⚠️ SEM_MARCA (IA):   ${totalSemMarca}`);
  console.log(`   ❌ Rejeitados:       ${totalRejeitado}`);
  console.log(`   💥 Falha de lote:    ${totalFalhaLote}`);
  console.log(`   🚫 Acessórios:       ${produtosAcessiveis.length} (SEM_MARCA automático)`);
  console.log(`   📊 Total c/ marca:   ${totalOk} de ${products.length}`);
  console.log(`\n💾 ${OUTPUT_FILE}`);
  console.log(`📝 ${REVISAR_FILE}`);

  const inputTokens = produtosParaIA.length * 70;
  const outputTokens = produtosParaIA.length * 18;
  const custo = (inputTokens / 1_000_000 * 0.15) + (outputTokens / 1_000_000 * 0.60);
  console.log(`💰 Custo: ~$${custo.toFixed(3)} (R$ ${(custo * 5.5).toFixed(2)})`);

  // Top 15 marcas
  const contagem = {};
  for (const marca of Object.values(marcasMap)) {
    contagem[marca] = (contagem[marca] || 0) + 1;
  }
  const top15 = Object.entries(contagem).sort((a, b) => b[1] - a[1]).slice(0, 15);
  console.log(`\n📊 Top 15 marcas:`);
  top15.forEach(([m, q]) => console.log(`   ${m}: ${q}`));

  // Amostra dos sem-marca
  if (semMarcaFinal.length > 0) {
    console.log(`\n📋 SEM MARCA (${semMarcaFinal.length} total) — 20 primeiros:`);
    semMarcaFinal.slice(0, 20).forEach(p => console.log(`   ${p.id}: ${p.name}`));
  }
}

main().catch(err => {
  console.error('\n❌ ERRO FATAL:', err);
  process.exit(1);
});