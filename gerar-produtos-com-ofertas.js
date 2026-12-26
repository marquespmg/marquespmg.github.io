import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { IDs_EM_OFERTA, PRECO_OFERTA_POR_ID } from './constants/ofertas.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ✅ FUNÇÃO PARA PEGAR PREÇO CORRETO (COM OFERTA)
function getPrecoFinal(produto) {
  if (!produto) return 0;
  
  if (IDs_EM_OFERTA.includes(produto.id)) {
    return PRECO_OFERTA_POR_ID[produto.id];
  }
  return produto.price;
}

try {
    console.log('📖 Lendo arquivo produtos.js original...');
    
    // Lê o arquivo original de produtos
    const caminhoProdutosOriginal = path.join(__dirname, 'pages', 'produtos.js');
    const conteudoOriginal = fs.readFileSync(caminhoProdutosOriginal, 'utf8');
    
    // Extrai o array de produtos
    const regex = /(?:export\s+)?(?:const|let|var)\s+(?:produtos|products)\s*=\s*(\[[\s\S]*?\]);/;
    const match = conteudoOriginal.match(regex);
    
    if (!match) {
        throw new Error('Array de produtos não encontrado');
    }
    
    // Converte o array para objeto
    const produtosArray = eval(`(${match[1]})`);
    
    console.log(`📊 Produtos originais: ${produtosArray.length}`);
    
    // ✅ REMOVE DUPLICATAS (mantém apenas o primeiro de cada ID)
    const produtosUnicos = [];
    const idsVistos = new Set();
    
    for (const produto of produtosArray) {
      if (!idsVistos.has(produto.id)) {
        idsVistos.add(produto.id);
        produtosUnicos.push(produto);
      } else {
        console.log(`⚠️ Duplicata removida: ID ${produto.id} - ${produto.name}`);
      }
    }
    
    console.log(`📊 Produtos únicos: ${produtosUnicos.length} (${produtosArray.length - produtosUnicos.length} duplicatas removidas)`);
    
    // ✅ CRIA NOVO ARRAY COM PREÇOS DE OFERTA APLICADOS
    const produtosComOferta = produtosUnicos.map(produto => {
        const precoFinal = getPrecoFinal(produto);
        const isOferta = IDs_EM_OFERTA.includes(produto.id);
        
        // Retorna apenas os campos necessários (sem campos extras)
        return {
            id: produto.id,
            name: produto.name,
            category: produto.category,
            price: precoFinal,  // ✅ PREÇO JÁ COM OFERTA
            image: produto.image
        };
    });
    
    // Conta quantos produtos estão em oferta
    const totalOfertas = produtosComOferta.filter(p => IDs_EM_OFERTA.includes(p.id)).length;
    console.log(`🔥 Produtos em oferta: ${totalOfertas}`);
    
    // ✅ GERA O ARQUIVO NO FORMATO JS PURO (LINHA RETA)
    let conteudoGerado = `// ============================================
// ⚡ ARQUIVO GERADO AUTOMATICAMENTE - NÃO EDITAR MANUALMENTE ⚡
// ============================================
// Produtos com PREÇOS DE OFERTA já aplicados
// Produtos em oferta: ${totalOfertas} de ${produtosComOferta.length}
// Data de geração: ${new Date().toLocaleString()}
// ============================================

const products = [\n`;

    // Adiciona cada produto em uma linha
    produtosComOferta.forEach(produto => {
        const precoFormatado = produto.price % 1 === 0 ? produto.price.toFixed(0) : produto.price.toFixed(2);
        conteudoGerado += `  { id: ${produto.id}, name: '${escapeString(produto.name)}', category: '${escapeString(produto.category)}', price: ${precoFormatado}, image: '${produto.image}' },\n`;
    });
    
    // Remove a última vírgula e fecha o array
    conteudoGerado = conteudoGerado.slice(0, -2) + '\n];\n\n';
    
    // Adiciona export
    conteudoGerado += `export default products;\n`;
    
    // Salva o arquivo gerado
    const caminhoSaida = path.join(__dirname, 'data', 'products-com-ofertas.js');
    const pastaSaida = path.dirname(caminhoSaida);
    
    if (!fs.existsSync(pastaSaida)) {
        fs.mkdirSync(pastaSaida, { recursive: true });
    }
    
    fs.writeFileSync(caminhoSaida, conteudoGerado, 'utf8');
    
    console.log('✅ Arquivo gerado com sucesso!');
    console.log(`📁 Local: ${caminhoSaida}`);
    console.log(`📊 Total de produtos: ${produtosComOferta.length}`);
    console.log(`🔥 Total em oferta: ${totalOfertas}`);
    
    // Mostra exemplos de produtos em oferta
    const ofertasExemplo = produtosComOferta.filter(p => IDs_EM_OFERTA.includes(p.id)).slice(0, 5);
    if (ofertasExemplo.length > 0) {
        console.log('\n📝 EXEMPLOS DE PRODUTOS EM OFERTA:');
        ofertasExemplo.forEach(p => {
            const precoOriginal = PRECO_OFERTA_POR_ID[p.id];
            console.log(`   ✅ ${p.name}`);
            console.log(`      ID: ${p.id} | Preço oferta: R$ ${p.price.toFixed(2)}`);
            console.log('');
        });
    }
    
} catch (error) {
    console.error('❌ Erro:', error.message);
}

// Função para escapar aspas no nome/categoria
function escapeString(str) {
    if (!str) return '';
    return str.replace(/'/g, "\\'").replace(/"/g, '\\"');
}