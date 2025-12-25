// gerar-feed.js
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// CONFIGURAÇÃO DAS PALAVRAS-CHAVE POR CATEGORIA
const categoryKeywords = {
  // BEBIDAS
  'ÁGUA MINERAL': 'água mineral, água sem gás, água com gás, água potável, bebida hidratação',
  'REFRIGERANTE': 'refrigerante, coca cola, pepsi, guaraná, fanta, sprite, bebida gaseificada',
  'CERVEJA': 'cerveja, skol, brahma, antarctica, heineken, bebida alcoólica, lata cerveja',
  'SUCO': 'suco, suco natural, suco integral, suco concentrado, bebida fruta, néctar',
  'ENERGÉTICO': 'energético, red bull, monster, burn, tnt, bebida energia',
  'VINHO NACIONAL': 'vinho, vinho tinto, vinho branco, vinho seco, vinho suave, bebida uva',
  'WHISKY': 'whisky, johnnie walker, jack daniels, ballantines, bebida destilada',
  
  // CARNES
  'CARNE BOVINA': 'carne bovina, picanha, alcatra, contrafilé, maminha, carne churrasco',
  'FRANGO': 'frango, frango inteiro, frango cortado, frango congelado, carne ave',
  'LINGUIÇA': 'linguiça, linguiça toscana, linguiça calabresa, linguiça frango, embutido',
  'PRESUNTO': 'presunto, presunto cozido, presunto defumado, fiambre, frios',
  'QUEIJO': 'queijo, mussarela, prato, minas, parmesão, queijo derretido, laticínio',
  
  // MERCEARIA
  'ARROZ': 'arroz, arroz branco, arroz integral, arroz parboilizado, arroz tipo 1',
  'FEIJÃO': 'feijão, feijão carioca, feijão preto, feijão branco, leguminosa',
  'ÓLEO': 'óleo, óleo soja, óleo girassol, óleo milho, azeite, gordura vegetal',
  'AÇÚCAR': 'açúcar, açúcar refinado, açúcar cristal, açúcar mascavo, adoçante',
  'FARINHA DE TRIGO': 'farinha, farinha trigo, farinha rosca, amido, fermento',
  'MACARRÃO': 'macarrão, espaguete, parafuso, penne, lasanha, massa italiana',
  
  // LIMPEZA
  'PRODUTO DE LIMPEZA': 'detergente, sabão, álcool, desinfetante, limpeza, higiene',
  
  // DESCARTÁVEIS
  'DESCARTÁVEL': 'prato descartável, copo descartável, talher descartável, papel filme',
  
  // E MUITAS OUTRAS...
  'BATATA CONGELADA': 'batata, batata frita, batata palha, batata palito, congelado',
  'CAFÉ': 'café, café torrado, café moído, café solúvel, bebida café',
  
  // CATEGORIAS PADRÃO PARA FALLBACK
  'Acessórios': 'acessórios, utilidades, produtos diversos',
  'Bebidas': 'bebidas, refrigerantes, sucos, águas, drinks',
  'Conservas/Enlatados': 'conservas, enlatados, alimentos preservados',
  'Geral': 'produtos, mercadorias, itens',
  'Derivados de Leite': 'derivados de leite, laticínios, queijos, iogurtes'
};

// Função para escapar caracteres especiais XML
function escapeXml(unsafe) {
    if (!unsafe) return '';
    return unsafe.replace(/[<>&'"]/g, function (c) {
        switch (c) {
            case '<': return '&lt;';
            case '>': return '&gt;';
            case '&': return '&amp;';
            case '\'': return '&apos;';
            case '"': return '&quot;';
            default: return c;
        }
    });
}

// Função para criar slug amigável para SEO
function criarSlug(texto) {
    return texto
        .toString()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9 -]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-+/, '')
        .replace(/-+$/, '');
}

// Função para obter palavras-chave da categoria
function getKeywordsByCategory(category) {
    return categoryKeywords[category] || 
           categoryKeywords[category?.toUpperCase()] || 
           'produtos, mercadorias, itens de qualidade';
}

// Função para extrair peso do nome do produto
function extrairPeso(nome) {
    const pesoMatch = nome.match(/(\d+[,.]?\d*)\s*KG/i);
    if (pesoMatch) {
        return parseFloat(pesoMatch[1].replace(',', '.'));
    }
    return null;
}

// Função para criar descrição otimizada
function criarDescricao(produto) {
    const keywords = getKeywordsByCategory(produto.category);
    
    // Remove parênteses e formata o nome para descrição
    const nomeFormatado = produto.name.replace(/\([^)]*\)/g, '').trim();
    
    // Verifica se é produto vendido por KG
    const peso = extrairPeso(produto.name);
    let infoPeso = '';
    
    if (peso) {
        // CORREÇÃO: O preço é por KG, então a peça inteira custa preço × peso
        const valorEstimado = produto.price * peso;
        infoPeso = ` VENDIDO POR KG - Preço por kg: R$ ${produto.price.toFixed(2)}. Peça de ${peso} kg = R$ ${valorEstimado.toFixed(2)}.`;
    }
    
    return `${nomeFormatado} - ${produto.category} de alta qualidade.${infoPeso} ${keywords}. PMG Atacadista - Melhores preços e qualidade garantida.`;
}

async function gerarFeed() {
    try {
        console.log('🔄 Iniciando geração do feed...');
        
        // Lê o arquivo produtos.js diretamente
        const caminhoProdutos = path.join(__dirname, 'pages', 'produtos.js');
        let conteudo = fs.readFileSync(caminhoProdutos, 'utf8');
        
        console.log('📝 Analisando estrutura do arquivo produtos.js...');
        
        // Procura pelo array de produtos no formato que você mostrou
        const padraoArray = /\[\s*\{[\s\S]*?\}\s*\]/;
        const match = conteudo.match(padraoArray);
        
        if (!match) {
            throw new Error('Array de produtos não encontrado no formato esperado');
        }
        
        console.log('✅ Array encontrado, processando produtos...');
        
        // Cria um arquivo temporário para importar corretamente
        const tempCode = `export const produtos = ${match[0]};`;
        fs.writeFileSync('./temp-produtos.js', tempCode, 'utf8');
        
        // Importa o arquivo temporário
        const tempModule = await import('./temp-produtos.js');
        const produtos = tempModule.produtos;
        
        // Remove o arquivo temporário
        fs.unlinkSync('./temp-produtos.js');
        
        console.log(`📦 ${produtos.length} produtos carregados com sucesso`);
        
        // Filtra apenas produtos válidos (remove "PRODUTO EM FALTA")
        const produtosValidos = produtos.filter(produto => 
            produto.name && !produto.name.includes('PRODUTO EM FALTA')
        );
        
        console.log(`🎯 ${produtosValidos.length} produtos válidos após filtro`);
        
        // Conta produtos vendidos por KG
        const produtosPorKg = produtosValidos.filter(produto => 
            produto.name && produto.name.match(/KG/i)
        );
        console.log(`⚖️  ${produtosPorKg.length} produtos vendidos por KG identificados`);
        
        // Cria o XML
        let xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">
  <channel>
    <title>PMG Atacadista - Bebidas, Carnes e Mercearia</title>
    <link>https://www.marquesvendaspmg.shop</link>
    <description>PMG Atacadista - Atacado de bebidas, carnes, mercearia, limpeza e muito mais. Melhores preços e qualidade garantida</description>
`;

        // Adiciona cada produto válido ao XML
        produtosValidos.forEach(produto => {
            // CORREÇÃO: Link direto pelo ID
            const linkProduto = `https://www.marquesvendaspmg.shop/produto/${produto.id}`;
            const descricao = criarDescricao(produto);

            xml += `    <item>
      <g:id>${produto.id}</g:id>
      <g:title>${escapeXml(produto.name)}</g:title>
      <g:description>${escapeXml(descricao)}</g:description>
      <g:link>${escapeXml(linkProduto)}</g:link>
      <g:image_link>${escapeXml(produto.image)}</g:image_link>
      <g:availability>in stock</g:availability>
      <g:condition>new</g:condition>
      <g:price>${produto.price ? produto.price.toFixed(2) : '0.00'} BRL</g:price>
      <g:brand>PMG Atacadista</g:brand>
      <g:product_type>${escapeXml(produto.category || 'Geral')}</g:product_type>
      <g:google_product_category>Food, Beverages &amp; Tobacco</g:google_product_category>
      <g:quantity_to_sell_on_facebook>77</g:quantity_to_sell_on_facebook>
    </item>
`;
        });

        xml += `  </channel>
</rss>`;

        // Garante que a pasta public existe
        const publicDir = path.join(__dirname, 'public');
        if (!fs.existsSync(publicDir)) {
            fs.mkdirSync(publicDir, { recursive: true });
        }

        // Salva o arquivo
        const caminhoOutput = path.join(publicDir, 'feed.xml');
        fs.writeFileSync(caminhoOutput, xml, 'utf8');
        
        console.log('✅ Feed gerado com sucesso em /public/feed.xml');
        console.log(`📊 Total de produtos processados: ${produtosValidos.length}`);
        console.log(`🔗 URL do feed: https://www.marquesvendaspmg.shop/feed.xml`);
        console.log(`⚖️  Produtos por KG: ${produtosPorKg.length} com informações de peso`);
        console.log(`📦 Estoque padrão: 77 unidades para todos os produtos`);
        console.log('🔗 Links corrigidos: usando /produto/ID');
        
        // Mostra exemplos de produtos por KG
        console.log('\n📝 Exemplos de produtos por KG (CÁLCULO CORRIGIDO):');
        produtosPorKg.slice(0, 3).forEach(produto => {
            const peso = extrairPeso(produto.name);
            const valorEstimado = peso ? (produto.price * peso).toFixed(2) : 'N/A';
            console.log(`   ${produto.name}`);
            console.log(`   → Preço/kg: R$ ${produto.price.toFixed(2)} | Peso: ${peso} kg | Valor estimado: R$ ${valorEstimado}`);
            console.log(`   → Estoque: 77 unidades`);
            console.log(`   → Descrição: ${criarDescricao(produto)}`);
            console.log('');
        });
        
    } catch (error) {
        console.error('❌ Erro ao gerar feed:', error.message);
    }
}

// Executa o script
gerarFeed();