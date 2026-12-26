// scripts/export-articles.js
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { articles } from '../data/articles-data.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ARTICLES_DIR = path.join(__dirname, '..', 'articles');

function generateSlug(title) {
  return title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function getSlug(title) {
  let clean = title
    .replace(/^MANTEIGA\s+/, '')
    .replace(/^ÓLEO\s+/, '')
    .replace(/^BATATA\s+/, '')
    .replace(/^ATACADISTA\s+/, '')
    .replace(/^DISTRIBUIDORA\s+/, '')
    .replace(/^FORNECEDOR\s+/, '')
    .replace(/^ONDE\s+/, '');
  
  return generateSlug(clean || title);
}

function exportArticles() {
  console.log('🚀 Iniciando exportação de artigos...');
  console.log(`📦 Total: ${articles.length} artigos\n`);

  if (!fs.existsSync(ARTICLES_DIR)) {
    fs.mkdirSync(ARTICLES_DIR, { recursive: true });
  }

  let count = 0;

  for (const article of articles) {
    try {
      const slug = getSlug(article.title);
      const filename = `${slug}.json`;
      const filePath = path.join(ARTICLES_DIR, filename);

      fs.writeFileSync(filePath, JSON.stringify(article, null, 2), 'utf8');
      console.log(`✅ [${article.id}] ${filename}`);
      count++;
    } catch (error) {
      console.error(`❌ [${article.id}] ${error.message}`);
    }
  }

  console.log(`\n✅ ${count} artigos exportados!`);
  console.log(`📁 Pasta: ${ARTICLES_DIR}`);
}

exportArticles();