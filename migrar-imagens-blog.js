// migrar-imagens-blog.js
import fs from 'fs';
import path from 'path';
import axios from 'axios';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configurações
const ARTICLES_DIR = './articles';
const IMAGES_DIR = './public/blog-imagens';
const BASE_URL = '/blog-imagens';

// Configurações de rate limit
const DELAY_BETWEEN_REQUESTS = 2000; // 2 segundos entre cada requisição
const MAX_RETRIES = 5;
const BASE_DELAY = 5000; // 5 segundos

// Função para gerar slug SEO amigável
function generateSlug(title) {
    return title
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim();
}

// Função para extrair nome do arquivo da URL
function getFileNameFromUrl(url) {
    const urlParts = url.split('/');
    const fileName = urlParts[urlParts.length - 1];
    return fileName.split('?')[0];
}

// Função para delay
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Função para baixar imagem com retry e backoff exponencial
async function downloadImageWithRetry(url, filePath, retryCount = 0) {
    try {
        const response = await axios({
            method: 'GET',
            url: url,
            responseType: 'stream',
            timeout: 30000,
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
        });

        const writer = fs.createWriteStream(filePath);
        response.data.pipe(writer);

        return new Promise((resolve, reject) => {
            writer.on('finish', resolve);
            writer.on('error', reject);
        });
    } catch (error) {
        if (error.response && error.response.status === 429) {
            // Rate limit - esperar e tentar novamente
            if (retryCount < MAX_RETRIES) {
                const delay = BASE_DELAY * Math.pow(2, retryCount);
                console.log(`⏳ Rate limit atingido. Aguardando ${delay/1000} segundos antes de tentar novamente...`);
                await sleep(delay);
                return downloadImageWithRetry(url, filePath, retryCount + 1);
            } else {
                throw new Error(`Rate limit excedido após ${MAX_RETRIES} tentativas`);
            }
        }
        throw error;
    }
}

// Função para verificar se a imagem já existe
function imageExists(filePath) {
    return fs.existsSync(filePath);
}

// Função para processar um artigo
async function processArticle(filePath) {
    try {
        console.log(`\n📄 Processando: ${path.basename(filePath)}`);

        const fileContent = fs.readFileSync(filePath, 'utf8');
        const article = JSON.parse(fileContent);

        if (!article.image) {
            console.log('⚠️  Artigo sem imagem, ignorando...');
            return;
        }

        const slug = generateSlug(article.title);
        const imageUrl = article.image;

        const originalFileName = getFileNameFromUrl(imageUrl);
        const extension = path.extname(originalFileName) || '.png';
        const newFileName = `${slug}${extension}`;
        const newImagePath = path.join(IMAGES_DIR, newFileName);
        const newImageUrl = `${BASE_URL}/${newFileName}`;

        if (!imageExists(newImagePath)) {
            console.log(`⬇️  Baixando imagem: ${imageUrl}`);
            await downloadImageWithRetry(imageUrl, newImagePath);
            console.log('✅ Imagem baixada com sucesso');
            
            // Aguardar entre downloads para evitar rate limit
            await sleep(DELAY_BETWEEN_REQUESTS);
        } else {
            console.log('💾 Imagem já existe, pulando download');
        }

        article.image = newImageUrl;

        if (article.content) {
            const escapedUrl = imageUrl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const regex = new RegExp(escapedUrl, 'g');
            article.content = article.content.replace(regex, newImageUrl);

            const imgurRegex = /https?:\/\/i\.imgur\.com\/[^\s"']+/g;
            const matches = article.content.match(imgurRegex);
            
            if (matches) {
                for (const match of matches) {
                    if (match !== imageUrl) {
                        const otherSlug = generateSlug(article.title + '-' + Date.now());
                        const otherExtension = path.extname(getFileNameFromUrl(match)) || '.png';
                        const otherFileName = `${otherSlug}-extra${otherExtension}`;
                        const otherImagePath = path.join(IMAGES_DIR, otherFileName);
                        const otherImageUrl = `${BASE_URL}/${otherFileName}`;

                        if (!imageExists(otherImagePath)) {
                            console.log(`⬇️  Baixando imagem adicional: ${match}`);
                            await downloadImageWithRetry(match, otherImagePath);
                            await sleep(DELAY_BETWEEN_REQUESTS);
                        }

                        const escapedMatch = match.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                        const matchRegex = new RegExp(escapedMatch, 'g');
                        article.content = article.content.replace(matchRegex, otherImageUrl);
                    }
                }
            }
        }

        fs.writeFileSync(filePath, JSON.stringify(article, null, 2));
        console.log('✅ JSON atualizado com sucesso');

        return true;
    } catch (error) {
        console.error(`❌ Erro ao processar ${path.basename(filePath)}:`, error.message);
        return false;
    }
}

// Função principal
async function main() {
    console.log('🚀 Iniciando migração de imagens...\n');
    console.log(`⏱️  Delay entre requisições: ${DELAY_BETWEEN_REQUESTS/1000} segundos`);

    if (!fs.existsSync(IMAGES_DIR)) {
        fs.mkdirSync(IMAGES_DIR, { recursive: true });
        console.log('📁 Pasta criada:', IMAGES_DIR);
    }

    if (!fs.existsSync(ARTICLES_DIR)) {
        console.error(`❌ Pasta ${ARTICLES_DIR} não encontrada!`);
        return;
    }

    const files = fs.readdirSync(ARTICLES_DIR)
        .filter(file => file.endsWith('.json'));

    if (files.length === 0) {
        console.log('⚠️  Nenhum arquivo JSON encontrado na pasta /articles');
        return;
    }

    console.log(`📚 Encontrados ${files.length} artigo(s) para processar\n`);

    let successCount = 0;
    let errorCount = 0;
    let processedCount = 0;

    for (const file of files) {
        processedCount++;
        console.log(`\n[${processedCount}/${files.length}] Processando...`);
        const filePath = path.join(ARTICLES_DIR, file);
        const result = await processArticle(filePath);
        
        if (result) {
            successCount++;
        } else {
            errorCount++;
        }
    }

    console.log('\n📊 Resumo da migração:');
    console.log(`✅ Artigos processados com sucesso: ${successCount}`);
    console.log(`❌ Artigos com erro: ${errorCount}`);
    console.log(`📁 Imagens salvas em: ${IMAGES_DIR}`);
    console.log('\n✨ Migração concluída!');
}

// Executar o script
main().catch(error => {
    console.error('❌ Erro fatal:', error.message);
    process.exit(1);
});