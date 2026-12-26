// scripts/gerar-produtos-json.cjs
const fs = require('fs');
const path = require('path');

async function main() {
  console.log('🔄 Gerando JSON de produtos...');

  // Importa o array de produtos
  const { products } = await import('../data/produtos-array.js');

  if (!products || !Array.isArray(products)) {
    console.error('❌ Array de produtos não encontrado em data/produtos-array.js');
    process.exit(1);
  }

  console.log(`📦 ${products.length} produtos encontrados`);

  // Simplifica os produtos (só o que o webhook precisa)
  const produtosSimplificados = products.map(p => ({
    id: p.id,
    nome: p.name,
    categoria: p.category,
    preco: p.price,
    imagem: p.image,
    gtin: p.gtin || null
  }));

  // Cria a pasta data se não existir
  const pastaData = path.join(__dirname, '..', 'data');
  if (!fs.existsSync(pastaData)) {
    fs.mkdirSync(pastaData, { recursive: true });
  }

  // Salva o JSON
  const caminhoJson = path.join(pastaData, 'produtos.json');
  fs.writeFileSync(caminhoJson, JSON.stringify(produtosSimplificados), 'utf8');

  // Estatísticas
  const tamanhoKB = (fs.statSync(caminhoJson).size / 1024).toFixed(2);
  console.log(`✅ JSON gerado: ${caminhoJson}`);
  console.log(`📊 Tamanho: ${tamanhoKB} KB`);

  // Conta por categoria
  const porCategoria = {};
  produtosSimplificados.forEach(p => {
    porCategoria[p.categoria] = (porCategoria[p.categoria] || 0) + 1;
  });
  console.log('📂 Produtos por categoria:');
  Object.entries(porCategoria)
    .sort((a, b) => b[1] - a[1])
    .forEach(([cat, count]) => console.log(`   ${cat}: ${count}`));
}

main().catch(err => {
  console.error('❌ Erro:', err);
  process.exit(1);
});