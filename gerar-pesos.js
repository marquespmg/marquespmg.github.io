// gerar-pesos.js
// Identifica produtos com KG no nome e salva apenas o ID + peso no JSON

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ========== ARRAY DE PRODUTOS ========== //
// ⚠️ COLE AQUI TODOS OS SEUS PRODUTOS (o mesmo array do gerar-keywords.js)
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

// ========== FUNÇÃO: EXTRAIR PESO EM KG ==========
// Só retorna se encontrar "KG" no nome. Ignora g, ml, l, un, etc.
function extrairPesoKg(nome) {
  // Padrões aceitos:
  //   "4 KG", "4KG", "4 kg", "1,5 KG", "1.5KG", "0,500 KG", "0.500KG"
  const padrao = /(\d+[.,]?\d*)\s*kg\b/i;
  const match = nome.match(padrao);

  if (!match) return null;

  // Converte "1,5" → 1.5
  const peso = parseFloat(match[1].replace(',', '.'));

  if (isNaN(peso) || peso <= 0) return null;

  return peso;
}

// ========== FUNÇÃO PRINCIPAL ==========
function main() {
  console.log('🔍 Identificando produtos com KG...\n');

  const produtosComKg = {};
  let totalComKg = 0;
  let totalSemKg = 0;

  for (const produto of products) {
    const pesoKg = extrairPesoKg(produto.name);

    if (pesoKg !== null) {
      // ✅ Só guarda o peso, SEM preço
      produtosComKg[produto.id] = {
        pesoKg: pesoKg
      };
      totalComKg++;
    } else {
      totalSemKg++;
    }
  }

  // Salva o JSON
  const outputPath = path.join(__dirname, 'public', 'pesos7.json');
  const dir = path.dirname(outputPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  fs.writeFileSync(outputPath, JSON.stringify(produtosComKg, null, 2), 'utf-8');

  console.log(`✅ Concluído!`);
  console.log(`   - Com KG: ${totalComKg} produtos`);
  console.log(`   - Sem KG: ${totalSemKg} produtos`);
  console.log(`\n💾 Salvo em: ${outputPath}`);
  console.log(`\n📋 Exemplos:\n`);

  const exemplos = Object.entries(produtosComKg).slice(0, 5);
  for (const [id, dados] of exemplos) {
    const produto = products.find(p => p.id === parseInt(id));
    console.log(`   ID ${id}: ${produto.name} → ${dados.pesoKg} kg`);
  }
}

main();