// pages/api/cotacao-processar.js
import { produtosArray } from '../produtos';
import { SINONIMOS } from '../../constants/sinonimos';

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const MODELO = 'openai/gpt-4o-mini';

// ============================================
// NORMALIZAÇÃO
// ============================================
function normalizar(t) {
  return t.toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// ============================================
// STOPWORDS
// ============================================
const STOPWORDS = new Set([
  'cx','pct','un','lt','kg','kilo','kilos','grama','gramas','g','ml','l',
  'und','unid','unidade','unidades','caixa','pacote','litro','com','de',
  'da','do','das','dos','e','a','o','para','por','em','tipo','sabor',
  'resfriado','resfriada','congelado','congelada','refrigerado','refrigerada',
  'pequeno','pequena','grande','medio','media','extra','super','mini',
  'fatiado','fatiada','moido','moida','desfiado','desfiada','ralado','ralada',
  'inteiro','inteira','picado','picada','temperado','temperada',
  'litros','mililitros','quilos','gramas','caixas','pacotes','unidades',
  'fardo','fardos','bandeja','bandejas','lata','latas','garrafa','garrafas'
]);

// ============================================
// TOKENS com sinônimos
// ============================================
function tokens(texto) {
  const base = normalizar(texto);
  return base.split(' ')
    .map(t => SINONIMOS[t] || t)
    .filter(t => t.length > 1 && !STOPWORDS.has(t) && !/^\d+$/.test(t));
}

// ============================================
// LEVENSHTEIN (distância de edição)
// ============================================
function levenshtein(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const matrix = [];
  for (let i = 0; i <= b.length; i++) matrix[i] = [i];
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b[i - 1] === a[j - 1]) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substituição
          matrix[i][j - 1] + 1,     // inserção
          matrix[i - 1][j] + 1      // remoção
        );
      }
    }
  }
  return matrix[b.length][a.length];
}

// ============================================
// SCORE de similaridade (token exato + Levenshtein)
// ============================================
function scoreToken(tokenCliente, tokenProduto) {
  // Match exato
  if (tokenCliente === tokenProduto) return 1;

  // Prefixo (scala ↔ scallon)
  if (tokenProduto.startsWith(tokenCliente) || tokenCliente.startsWith(tokenProduto)) {
    return 0.85;
  }

  // Levenshtein: até 25% de diferença
  const dist = levenshtein(tokenCliente, tokenProduto);
  const maxLen = Math.max(tokenCliente.length, tokenProduto.length);
  if (maxLen > 0 && dist / maxLen <= 0.25) {
    return 0.7;
  }

  return 0;
}

function score(consultaTokens, produtoTokens) {
  if (!consultaTokens.length || !produtoTokens.length) return 0;

  const set = new Set(produtoTokens);
  let match = 0;
  let melhorMatch = 0;

  for (const t of consultaTokens) {
    let best = 0;
    // match exato (mais barato)
    if (set.has(t)) {
      best = 1;
    } else {
      // Levenshtein contra cada token do produto
      for (const p of produtoTokens) {
        const s = scoreToken(t, p);
        if (s > best) best = s;
      }
    }
    match += best;
    if (best > melhorMatch) melhorMatch = best;
  }

  const cobertura = match / consultaTokens.length;
  // pequena penalidade para produtos com nome muito longo (para preferir nomes enxutos)
  const penalty = Math.min(produtoTokens.length / 25, 1) * 0.03;
  return cobertura - penalty;
}

// ============================================
// BUSCA candidatos
// ============================================
function buscarCandidatos(linha, limite = 10) {
  const ct = tokens(linha);
  if (!ct.length) return [];

  // Cache de tokens de produtos (poderia ser movido para fora)
  const resultados = [];
  for (const p of produtosArray) {
    const pt = tokens(p.name);
    const s = score(ct, pt);
    if (s > 0.35) {
      resultados.push({ produto: p, score: s });
    }
  }

  return resultados
    .sort((a, b) => b.score - a.score)
    .slice(0, limite);
}

// ============================================
// IA para desempate
// ============================================
async function iaEscolher(linha, candidatos) {
  const lista = candidatos.map((c, i) =>
    `${i + 1}. ID ${c.produto.id} — ${c.produto.name}`
  ).join('\n');

  const prompt = `Cliente pediu: "${linha}"

Produtos disponíveis no catálogo (escolha APENAS um):
${lista}

Regras:
- Se UM produto claramente corresponde ao pedido (mesma marca + tipo), responda o número.
- Se NENHUM corresponde (marca não vendemos ou produto não existe), responda 0.
- Se VÁRIOS correspondem (mesmo produto em tamanhos diferentes), responda o número do maior/menor conforme pedido do cliente, ou o primeiro.
- Responda SOMENTE o número. Nada mais.`;

  try {
    const r = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://www.marquesvendaspmg.shop',
        'X-Title': 'PMG Cotacao'
      },
      body: JSON.stringify({
        model: MODELO,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 10,
        temperature: 0
      })
    });
    const data = await r.json();
    const txt = data.choices?.[0]?.message?.content?.trim() || '0';
    const n = parseInt(txt, 10);
    if (!n || n < 1 || n > candidatos.length) return null;
    return candidatos[n - 1].produto;
  } catch (e) {
    console.error('Erro IA:', e);
    return null;
  }
}

// ============================================
// HANDLER
// ============================================
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { linhas } = req.body;
  if (!Array.isArray(linhas)) return res.status(400).json({ error: 'linhas' });

  const resultados = await Promise.all(linhas.map(async (linha) => {
    const candidatos = buscarCandidatos(linha);

    // Nenhum candidato
    if (candidatos.length === 0) {
      return {
        linha,
        status: 'nao_encontrado',
        candidatos: [],
        escolhido: null,
        motivo: 'nenhum_match_local'
      };
    }

    // 1 único candidato com score alto → aceita sem IA
    if (candidatos.length === 1 && candidatos[0].score >= 0.7) {
      return {
        linha,
        status: 'match_direto',
        candidatos: candidatos.map(c => c.produto),
        escolhido: candidatos[0].produto,
        motivo: 'match_unico'
      };
    }

    // 1 candidato com score médio → aceita mas sinaliza
    if (candidatos.length === 1) {
      return {
        linha,
        status: 'match_incerto',
        candidatos: candidatos.map(c => c.produto),
        escolhido: candidatos[0].produto,
        motivo: 'score_medio'
      };
    }

    // Se o top 1 é MUITO melhor que o 2º → aceita sem IA
    if (candidatos[0].score >= 0.85 && (candidatos[1]?.score ?? 0) < 0.6) {
      return {
        linha,
        status: 'match_direto',
        candidatos: candidatos.map(c => c.produto),
        escolhido: candidatos[0].produto,
        motivo: 'score_dominante'
      };
    }

    // Vários candidatos → IA escolhe
    const escolhido = await iaEscolher(linha, candidatos);
    if (!escolhido) {
      return {
        linha,
        status: 'ambiguo',
        candidatos: candidatos.map(c => c.produto),
        escolhido: null,
        motivo: 'ia_sem_certeza'
      };
    }
    return {
      linha,
      status: 'ia_escolheu',
      candidatos: candidatos.map(c => c.produto),
      escolhido,
      motivo: 'desempate_ia'
    };
  }));

  return res.status(200).json({ resultados });
}