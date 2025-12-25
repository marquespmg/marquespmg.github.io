import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Para obter __dirname em ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Caminhos relativos (mais seguro)
const caminhoProdutos = './pages/produtos.js';
const caminhoSaida = './productDatabase-convertido.js';

try {
    console.log('📖 Lendo arquivo produtos.js...');
    
    // Lê o arquivo como texto primeiro para ver a estrutura
    const conteudoArquivo = fs.readFileSync(path.resolve(caminhoProdutos), 'utf8');
    
    console.log('🔍 Analisando estrutura do arquivo...');
    
    // Tenta encontrar o array de produtos usando regex
    const regex = /(?:export\s+)?(?:const|let|var)\s+(?:produtos|products)\s*=\s*(\[[\s\S]*?\]);/;
    const match = conteudoArquivo.match(regex);
    
    if (!match) {
        throw new Error('Array de produtos não encontrado no arquivo');
    }
    
    // Extrai o array
    const arrayString = match[1];
    console.log('✅ Array encontrado, convertendo produtos...');
    
    // Converte o array string para objeto JavaScript
    const produtosArray = eval(`(${arrayString})`);
    
    console.log(`📊 Encontrados ${produtosArray.length} produtos`);
    
    // Converte para o novo formato
    const productDatabase = {};
    produtosArray.forEach(produto => {
        productDatabase[produto.id] = {
            name: produto.name,
            price: produto.price,
            image: produto.image
        };
    });
    
    // Gera o conteúdo do novo arquivo
    const conteudoNovo = `const productDatabase = ${JSON.stringify(productDatabase, null, 4)};

export default productDatabase;`;
    
    // Salva o novo arquivo
    fs.writeFileSync(path.resolve(caminhoSaida), conteudoNovo, 'utf8');
    
    console.log('✅ Conversão concluída com sucesso!');
    console.log(`📁 Arquivo salvo em: ${caminhoSaida}`);
    console.log(`📊 Total de produtos convertidos: ${Object.keys(productDatabase).length}`);
    
} catch (error) {
    console.error('❌ Erro na conversão:', error.message);
    
    // Mostra mais detalhes para debug
    if (error.message.includes('ENOENT')) {
        console.log('📂 O arquivo produtos.js não foi encontrado no caminho especificado');
        console.log('📍 Caminho procurado:', path.resolve(caminhoProdutos));
    }
}