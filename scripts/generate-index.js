// scripts/generate-index.js
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ARTICLES_DIR = path.join(__dirname, '..', 'articles');
const PUBLIC_DIR = path.join(__dirname, '..', 'public');

// Função para gerar slug (igual à do food-news.js)
function gerarSlug(texto) {
  if (!texto) return '';
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '')
    .substring(0, 80);
}

function generateIndex() {
  console.log('🚀 Gerando index.json...');

  // Verifica se a pasta articles existe
  if (!fs.existsSync(ARTICLES_DIR)) {
    console.error('❌ Pasta articles/ não encontrada!');
    process.exit(1);
  }

  // Lê todos os arquivos da pasta articles
  const files = fs.readdirSync(ARTICLES_DIR);
  const articles = [];

  for (const file of files) {
    if (file.endsWith('.json')) {
      const fullPath = path.join(ARTICLES_DIR, file);
      const content = fs.readFileSync(fullPath, 'utf8');
      const article = JSON.parse(content);
      articles.push(article);
      console.log(`✅ Lido: ${file}`);
    }
  }

  // Ordena por ID
  articles.sort((a, b) => a.id - b.id);

  // Cria a pasta public se não existir
  if (!fs.existsSync(PUBLIC_DIR)) {
    fs.mkdirSync(PUBLIC_DIR, { recursive: true });
  }

  // Salva o index.json na pasta public
  const outputPath = path.join(PUBLIC_DIR, 'index.json');
  fs.writeFileSync(outputPath, JSON.stringify(articles, null, 2));

  console.log(`\n✅ ${articles.length} artigos exportados para public/index.json`);
}

generateIndex();