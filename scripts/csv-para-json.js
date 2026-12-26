// scripts/csv-para-json.js
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ============================================================
// CONFIGURAÇÃO
// ============================================================
const CSV_FILES = [
  path.join(__dirname, 'base1.csv'),
  path.join(__dirname, 'base2.csv'),
  path.join(__dirname, 'base3.csv'),
];

const OUTPUT_PATH = path.join(__dirname, '..', 'public', 'descricoes7.json');

// ============================================================
// PARSER DE CSV ROBUSTO (baseado no RFC 4180)
// ============================================================
function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  let i = 0;

  while (i < text.length) {
    const char = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      // Dentro de aspas
      if (char === '"') {
        if (next === '"') {
          // Aspas escapadas: "" → "
          field += '"';
          i += 2;
          continue;
        } else {
          // Fecha aspas
          inQuotes = false;
          i++;
          continue;
        }
      } else {
        field += char;
        i++;
        continue;
      }
    } else {
      // Fora de aspas
      if (char === '"') {
        // Abre aspas
        inQuotes = true;
        i++;
        continue;
      } else if (char === ',') {
        // Fim do campo
        row.push(field);
        field = '';
        i++;
        continue;
      } else if (char === '\n' || char === '\r') {
        // Fim da linha
        row.push(field);
        field = '';
        if (row.length > 1 || row[0] !== '') {
          rows.push(row);
        }
        row = [];
        // Pula \r\n
        if (char === '\r' && next === '\n') {
          i += 2;
        } else {
          i++;
        }
        continue;
      } else {
        field += char;
        i++;
        continue;
      }
    }
  }

  // Último campo (se existir)
  if (field !== '' || row.length > 0) {
    row.push(field);
    if (row.length > 1 || row[0] !== '') {
      rows.push(row);
    }
  }

  return rows;
}

// ============================================================
// PROCESSA UM ARQUIVO CSV
// ============================================================
function processarCSV(csvPath) {
  if (!fs.existsSync(csvPath)) {
    console.warn(`⚠️ Arquivo não encontrado: ${csvPath}`);
    return {};
  }

  console.log(`\n📂 Processando: ${path.basename(csvPath)}`);

  const conteudo = fs.readFileSync(csvPath, 'utf-8');
  const rows = parseCSV(conteudo);

  if (rows.length < 2) {
    console.warn(`   ⚠️ Arquivo vazio ou sem dados`);
    return {};
  }

  // Cabeçalho
  const cabecalho = rows[0].map(c => c.trim());
  console.log(`   📋 Cabeçalho: ${cabecalho.join(', ')}`);

  // Detecta índices
  const idxProdutoId = cabecalho.findIndex(c =>
    c.toLowerCase() === 'produto_id' || c.toLowerCase() === 'produtoid'
  );
  const idxDescricao = cabecalho.findIndex(c =>
    c.toLowerCase() === 'descricao'
  );

  if (idxProdutoId === -1 || idxDescricao === -1) {
    console.error(`   ❌ Colunas "produto_id" ou "descricao" não encontradas`);
    return {};
  }

  console.log(`   ✅ produto_id: índice ${idxProdutoId}`);
  console.log(`   ✅ descricao: índice ${idxDescricao}`);

  const resultado = {};
  let sucesso = 0;
  let ignorado = 0;

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (row.length < 2) {
      ignorado++;
      continue;
    }

    const produtoId = (row[idxProdutoId] || '').trim();
    let descricao = (row[idxDescricao] || '').trim();

    // Valida se o ID é realmente um número
    if (!produtoId || !/^\d+$/.test(produtoId)) {
      ignorado++;
      continue;
    }

    if (!descricao) {
      ignorado++;
      continue;
    }

    resultado[produtoId] = descricao;
    sucesso++;
  }

  console.log(`   ✅ Sucesso: ${sucesso}`);
  if (ignorado > 0) {
    console.log(`   ⚠️ Ignorados (linhas inválidas): ${ignorado}`);
  }

  return resultado;
}

// ============================================================
// PRINCIPAL
// ============================================================
function main() {
  console.log('🚀 CONVERSÃO CSV → JSON (v2 - parser robusto)\n');
  console.log('📁 Arquivos de entrada:');
  CSV_FILES.forEach((f, i) => {
    const existe = fs.existsSync(f);
    console.log(`   ${i + 1}. ${path.basename(f)} ${existe ? '✅' : '❌'}`);
  });

  const resultadoFinal = {};
  const duplicados = [];

  for (const csvPath of CSV_FILES) {
    const resultado = processarCSV(csvPath);

    for (const [id, desc] of Object.entries(resultado)) {
      if (resultadoFinal[id]) {
        duplicados.push(id);
      } else {
        resultadoFinal[id] = desc;
      }
    }
  }

  // Verifica diretório
  const dir = path.dirname(OUTPUT_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  // Salva
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(resultadoFinal, null, 2), 'utf-8');

  console.log(`\n\n✅ CONVERSÃO CONCLUÍDA`);
  console.log(`   📦 Total no JSON: ${Object.keys(resultadoFinal).length}`);

  if (duplicados.length > 0) {
    console.log(`   ⚠️ IDs duplicados (mantido o primeiro): ${duplicados.length}`);
    console.log(`      ${duplicados.slice(0, 10).join(', ')}${duplicados.length > 10 ? '...' : ''}`);
  }

  console.log(`\n💾 ${OUTPUT_PATH}`);

  // Amostra
  const ids = Object.keys(resultadoFinal).slice(0, 3);
  if (ids.length > 0) {
    console.log(`\n📋 Amostra:`);
    for (const id of ids) {
      const desc = resultadoFinal[id];
      console.log(`   ID ${id}: "${desc.substring(0, 80)}..."`);
    }
  }

  // Sanity check: verificar se todas as chaves são numéricas
  const chavesInvalidas = Object.keys(resultadoFinal).filter(k => !/^\d+$/.test(k));
  if (chavesInvalidas.length > 0) {
    console.log(`\n⚠️ ATENÇÃO: ${chavesInvalidas.length} chave(s) inválida(s) (não numérica):`);
    chavesInvalidas.slice(0, 10).forEach(k => console.log(`   "${k}"`));
  } else {
    console.log(`\n✅ Sanity check: todas as ${Object.keys(resultadoFinal).length} chaves são IDs numéricos válidos.`);
  }

  const basesFaltando = CSV_FILES.filter(f => !fs.existsSync(f));
  if (basesFaltando.length > 0) {
    console.log(`\n⚠️ ${basesFaltando.length} base(s) não encontrada(s).`);
  }
}

main();