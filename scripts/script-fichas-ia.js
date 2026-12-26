// scripts/script-fichas-ia.js
const fs = require('fs');
const path = require('path');

const ENTRADA = path.join(process.cwd(), 'public', 'nao_tem_ficha.json');
const SAIDA = path.join(process.cwd(), 'public', 'fichas-ia.json');

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const MODELO = 'openai/gpt-5.6-luna-pro'; // 👈 ajuste se o seu modelo for diferente

// ========== PROMPT PARA GERAR FICHA ==========
function montarPrompt(produto) {
  return `
Você é um especialista em food service. Gere uma ficha técnica resumida para o produto abaixo.

PRODUTO: ${produto.name}
CATEGORIA: ${produto.category}
GTIN: ${produto.gtin || 'não informado'}

REGRAS:
- Use APENAS os dados fornecidos. NÃO invente validade, peso, rendimento ou aplicação se não tiver certeza.
- Se não souber um atributo, escreva "informado na embalagem" ou "consultar fabricante".
- NÃO inclua telefone, e-mail, site ou nome de contato.
- Seja objetivo e útil para quem está comprando.
- Máximo 40 palavras no resumo.
- Máximo 30 palavras no comoUsar.
- 2 a 3 perguntas frequentes no FAQ.

FORMATO DE SAÍDA (JSON):
{
  "resumo": "frase curta sobre o produto",
  "fichaTecnica": {
    "peso": "se souber, senão null",
    "quantidadeCaixa": "se souber, senão null",
    "validade": "se souber, senão 'informado na embalagem'",
    "aplicacao": "se souber, senão null"
  },
  "comoUsar": "instrução curta",
  "faq": [
    { "pergunta": "pergunta real de cliente", "resposta": "resposta objetiva" }
  ]
}
`;
}

// ========== CHAMAR IA ==========
async function gerarFicha(produto) {
  const prompt = montarPrompt(produto);

  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'https://www.marquesvendaspmg.shop',
      'X-Title': 'PMG Atacadista'
    },
    body: JSON.stringify({
      model: MODELO,
      messages: [
        { role: 'system', content: 'Você é um técnico de food service. Gera fichas objetivas, sem inventar dados.' },
        { role: 'user', content: prompt }
      ],
      max_tokens: 400,
      temperature: 0.3
    })
  });

  const data = await response.json();
  if (data.error) throw new Error(data.error.message || 'Erro na IA');

  const texto = data.choices[0].message.content;
  const match = texto.match(/\{[\s\S]*\}/);
  if (!match) throw new Error('Resposta não contém JSON');

  return JSON.parse(match[0]);
}

// ========== MAIN ==========
async function main() {
  if (!OPENROUTER_API_KEY) {
    console.error('❌ OPENROUTER_API_KEY não definida no ambiente');
    process.exit(1);
  }

  if (!fs.existsSync(ENTRADA)) {
    console.error(`❌ Arquivo não encontrado: ${ENTRADA}`);
    process.exit(1);
  }

  const produtos = JSON.parse(fs.readFileSync(ENTRADA, 'utf8'));
  console.log(`📦 ${produtos.length} produtos sem ficha`);

  const resultado = {};
  const LOTE = 200;

  for (let i = 0; i < produtos.length; i += LOTE) {
    const lote = produtos.slice(i, i + LOTE);
    console.log(`⏳ Lote ${Math.floor(i / LOTE) + 1}: ${lote.length} produtos`);

    for (const produto of lote) {
      try {
        const ficha = await gerarFicha(produto);
        resultado[produto.id] = {
          ...ficha,
          fonte: 'ia',
          geradoEm: new Date().toISOString()
        };
        console.log(`✅ ${produto.id} - ${produto.name.substring(0, 40)}...`);
      } catch (err) {
        console.error(`❌ ${produto.id}: ${err.message}`);
        resultado[produto.id] = {
          erro: err.message,
          fonte: 'ia',
          geradoEm: new Date().toISOString()
        };
      }

      // Delay para evitar rate limit
      await new Promise(r => setTimeout(r, 500));
    }

    // Salva parcial a cada lote (segurança)
    fs.writeFileSync(SAIDA, JSON.stringify(resultado, null, 2));
  }

  console.log(`✅ Concluído. Salvo em: ${SAIDA}`);
}

main();