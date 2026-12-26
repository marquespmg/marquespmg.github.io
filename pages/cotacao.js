// pages/cotacao.js
import { useState } from 'react';

// ============================================
// FORMATAÇÃO (mesma lógica do Cart.js)
// ============================================
function formatarProduto(produto) {
  const nome = produto.name;
  const preco = produto.price;

  // CAIXA: "(CX 12 UN)" → preço da caixa inteira
  const matchCaixa = nome.match(/\(?\s*CX\s*(\d+[.,]?\d*)\s*(KG|LT|L|UN|ML|PCT)\s*\)?/i);
  if (matchCaixa) {
    return `${nome} - R$ ${preco.toFixed(2).replace('.', ',')}`;
  }

  // POR KG: termina com "X KG" fora de parênteses
  const matchKg = nome.match(/(\d+[.,]?\d*)\s*KG/i);
  if (matchKg && !/\(CX|\(PCT/i.test(nome)) {
    const peso = parseFloat(matchKg[1].replace(',', '.'));
    const total = preco * peso;
    return `${nome} - R$ ${preco.toFixed(2).replace('.', ',')}/KG (total ${peso}kg = R$ ${total.toFixed(2).replace('.', ',')})`;
  }

  // UNIDADE
  return `${nome} - R$ ${preco.toFixed(2).replace('.', ',')}`;
}

// ============================================
// BADGE de status
// ============================================
function getStatusBadge(status) {
  switch (status) {
    case 'match_direto':
      return { emoji: '✅', texto: 'Match direto', cor: '#10b981' };
    case 'match_incerto':
      return { emoji: '⚠️', texto: 'Match incerto — confirme', cor: '#f59e0b' };
    case 'ia_escolheu':
      return { emoji: '🤖', texto: 'IA escolheu — confirme', cor: '#3b82f6' };
    case 'ambiguo':
      return { emoji: '⚠️', texto: 'Ambíguo — escolha manualmente', cor: '#f59e0b' };
    case 'nao_encontrado':
      return { emoji: '❌', texto: 'Não encontrado', cor: '#ef4444' };
    default:
      return { emoji: '❓', texto: status, cor: '#6b7280' };
  }
}

// ============================================
// PÁGINA
// ============================================
export default function Cotacao() {
  const [entrada, setEntrada] = useState('');
  const [resultados, setResultados] = useState(null);
  const [escolhas, setEscolhas] = useState({});
  const [loading, setLoading] = useState(false);
  const [copiado, setCopiado] = useState(false);

  const processar = async () => {
    const linhas = entrada.split('\n').map(l => l.trim()).filter(Boolean);
    if (!linhas.length) return;
    setLoading(true);
    setResultados(null);
    setCopiado(false);

    try {
      const r = await fetch('/api/cotacao-processar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ linhas })
      });
      const data = await r.json();
      setResultados(data.resultados);

      const pre = {};
      data.resultados.forEach((res, i) => {
        pre[i] = res.escolhido?.id ?? res.candidatos[0]?.id ?? 'none';
      });
      setEscolhas(pre);
    } catch (e) {
      alert('Erro ao processar: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  const gerarResposta = () => {
    if (!resultados) return '';
    const cotados = [];
    const naoTrabalhamos = [];

    resultados.forEach((r, i) => {
      const id = escolhas[i];
      if (!id || id === 'none') {
        naoTrabalhamos.push(r.linha);
      } else {
        const p = r.candidatos.find(x => x.id === id);
        if (p && p.price > 0) {
          cotados.push(formatarProduto(p));
        } else if (p) {
          // preço zerado = não trabalhamos também
          naoTrabalhamos.push(r.linha);
        }
      }
    });

    let out = '';
    if (cotados.length) out += cotados.join('\n');
    if (naoTrabalhamos.length) {
      if (out) out += '\n\n';
      out += 'Infelizmente não trabalhamos com:\n' + naoTrabalhamos.map(l => `- ${l}`).join('\n');
    }
    return out;
  };

  const resposta = gerarResposta();

  const copiar = () => {
    navigator.clipboard.writeText(resposta);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  };

  const contarStatus = () => {
    if (!resultados) return null;
    const counts = {
      match_direto: 0,
      match_incerto: 0,
      ia_escolheu: 0,
      ambiguo: 0,
      nao_encontrado: 0
    };
    resultados.forEach(r => counts[r.status] = (counts[r.status] || 0) + 1);
    return counts;
  };

  const stats = contarStatus();

  return (
    <div style={{ maxWidth: 1500, margin: '0 auto', padding: 20, fontFamily: 'system-ui, sans-serif' }}>
      <h1 style={{ marginBottom: 5 }}>🧾 Cotação Rápida (Interna)</h1>
      <p style={{ color: '#666', marginTop: 0, fontSize: 13 }}>
        Cole a lista do cliente, revise os matches e copie a resposta pronta.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '380px 1fr', gap: 20, marginTop: 20 }}>
        {/* ============================================ */}
        {/* ESQUERDA: entrada */}
        {/* ============================================ */}
        <div>
          <label style={{ fontWeight: 600, fontSize: 14 }}>Lista do cliente</label>
          <textarea
            value={entrada}
            onChange={e => setEntrada(e.target.value)}
            placeholder={
              'Requeijão Scala\nCheddar Dallora\nBatata pré frita one fry\nLinguiça calabresa reta seara\nRequeijão Philadelphia\nAlcatra 5kg'
            }
            style={{
              width: '100%',
              height: 400,
              padding: 10,
              fontFamily: 'monospace',
              fontSize: 13,
              border: '2px solid #ddd',
              borderRadius: 8,
              resize: 'vertical'
            }}
          />
          <button
            onClick={processar}
            disabled={loading}
            style={{
              padding: '12px 20px',
              marginTop: 10,
              width: '100%',
              background: loading ? '#999' : '#095400',
              color: '#fff',
              border: 'none',
              borderRadius: 8,
              fontSize: 15,
              fontWeight: 600,
              cursor: loading ? 'not-allowed' : 'pointer'
            }}
          >
            {loading ? '⏳ Processando...' : '🔍 Processar'}
          </button>

          {stats && (
            <div style={{ marginTop: 15, padding: 12, background: '#f5f5f5', borderRadius: 8, fontSize: 12 }}>
              <div style={{ fontWeight: 600, marginBottom: 5 }}>📊 Resumo</div>
              <div>✅ Match direto: {stats.match_direto}</div>
              <div>🤖 IA escolheu: {stats.ia_escolheu}</div>
              <div>⚠️ Incerto: {stats.match_incerto}</div>
              <div>⚠️ Ambíguo: {stats.ambiguo}</div>
              <div>❌ Não encontrado: {stats.nao_encontrado}</div>
            </div>
          )}
        </div>

        {/* ============================================ */}
        {/* DIREITA: resultados */}
        {/* ============================================ */}
        <div>
          {!resultados && (
            <p style={{ color: '#888', textAlign: 'center', padding: 40 }}>
              Cole a lista à esquerda e clique em Processar.
            </p>
          )}

          {resultados && resultados.map((r, i) => {
            const escolha = escolhas[i];
            const isNaoTrabalhamos = escolha === 'none';
            const badge = getStatusBadge(r.status);

            return (
              <div
                key={i}
                style={{
                  border: `2px solid ${isNaoTrabalhamos ? '#e74c3c' : '#ddd'}`,
                  borderRadius: 8,
                  padding: 12,
                  marginBottom: 12,
                  background: isNaoTrabalhamos ? '#fff5f5' : '#fff'
                }}
              >
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>📝 {r.linha}</div>
                    <div style={{ fontSize: 11, color: badge.cor, marginTop: 2 }}>
                      {badge.emoji} {badge.texto}
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      if (isNaoTrabalhamos) {
                        setEscolhas({ ...escolhas, [i]: r.candidatos[0]?.id ?? 'none' });
                      } else {
                        setEscolhas({ ...escolhas, [i]: 'none' });
                      }
                    }}
                    style={{
                      padding: '6px 12px',
                      fontSize: 11,
                      background: isNaoTrabalhamos ? '#10b981' : '#e74c3c',
                      color: '#fff',
                      border: 'none',
                      borderRadius: 4,
                      cursor: 'pointer',
                      fontWeight: 600
                    }}
                  >
                    {isNaoTrabalhamos ? '↩️ Reverter' : '❌ Não trabalhamos'}
                  </button>
                </div>

                {/* Lista de candidatos */}
                {!isNaoTrabalhamos && r.candidatos.map(c => {
                  const ativo = escolha === c.id;
                  const precoZero = c.price <= 0;
                  return (
                    <label
                      key={c.id}
                      style={{
                        display: 'flex',
                        gap: 8,
                        alignItems: 'flex-start',
                        padding: 6,
                        borderRadius: 4,
                        background: ativo ? '#e8f5e9' : 'transparent',
                        cursor: precoZero ? 'not-allowed' : 'pointer',
                        marginBottom: 2,
                        opacity: precoZero ? 0.5 : 1
                      }}
                    >
                      <input
                        type="radio"
                        name={`l${i}`}
                        checked={ativo}
                        disabled={precoZero}
                        onChange={() => setEscolhas({ ...escolhas, [i]: c.id })}
                        style={{ marginTop: 3 }}
                      />
                      <span style={{ flex: 1, fontSize: 13 }}>
                        {formatarProduto(c)}
                        {precoZero && (
                          <span style={{ color: '#ef4444', marginLeft: 6, fontSize: 11 }}>
                            (indisponível)
                          </span>
                        )}
                      </span>
                    </label>
                  );
                })}

                {isNaoTrabalhamos && (
                  <div style={{ fontSize: 12, color: '#c0392b', fontStyle: 'italic' }}>
                    Este item será listado no final da resposta como "não trabalhamos".
                  </div>
                )}
              </div>
            );
          })}

          {/* ============================================ */}
          {/* RESPOSTA */}
          {/* ============================================ */}
          {resposta && (
            <div
              style={{
                marginTop: 20,
                position: 'sticky',
                bottom: 0,
                background: '#fff',
                padding: 15,
                borderTop: '2px solid #095400',
                boxShadow: '0 -4px 15px rgba(0,0,0,0.1)'
              }}
            >
              <h3 style={{ marginTop: 0 }}>📋 Resposta pronta</h3>
              <textarea
                readOnly
                value={resposta}
                style={{
                  width: '100%',
                  height: 200,
                  fontFamily: 'monospace',
                  fontSize: 13,
                  background: '#f5f5f5',
                  padding: 10,
                  border: '1px solid #ddd',
                  borderRadius: 6
                }}
              />
              <button
                onClick={copiar}
                style={{
                  padding: '12px 20px',
                  marginTop: 8,
                  width: '100%',
                  background: copiado ? '#10b981' : '#095400',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 6,
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: 14
                }}
              >
                {copiado ? '✅ Copiado!' : '📋 Copiar resposta'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}