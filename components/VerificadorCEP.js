import React, { useState, useEffect } from 'react';

// ==============================================
// 📍 COMPONENTE: VERIFICADOR DE CEP
// ==============================================

const HORA_CORTE = 11;
const LS_KEY = 'pmg_cep_salvo';

// 🚨 LIGA/DESLIGA OS AVISOS DE ALTA TEMPORADA
const MODO_ALTA_TEMPORADA = false;

// 🎄 BLOQUEIO DA SEMANA DO NATAL (21/12 a 25/12)
// true = semana lotada, pula tudo dessa semana
const BLOQUEAR_SEMANA_NATAL = false;

// 🎆 BLOQUEIO DA SEMANA DO ANO NOVO (28/12 a 01/01)
// true = semana lotada, pula tudo dessa semana
const BLOQUEAR_SEMANA_ANO_NOVO = false;

// 📅 Datas específicas sem entrega (feriados)
const DATAS_BLOQUEADAS = [
  '2026-12-25', // Natal (sexta)
  '2027-01-01', // Ano Novo (sexta)
];

// Segunda-feira da semana do Natal e do Ano Novo (ano 2026/2027)
const SEGUNDA_SEMANA_NATAL = '2026-12-21';
const SEGUNDA_SEMANA_ANO_NOVO = '2026-12-28';

const DIAS_SEMANA = {
  0: 'domingo',
  1: 'segunda-feira',
  2: 'terça-feira',
  3: 'quarta-feira',
  4: 'quinta-feira',
  5: 'sexta-feira',
  6: 'sábado',
};

const CHAVE_DIA = {
  2: 'terca',
  3: 'quarta',
  4: 'quinta',
  5: 'sexta',
};

// Helper: formata Date como 'YYYY-MM-DD' (local, sem fuso)
function toISODate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

// Helper: retorna a segunda-feira da semana de uma data
function segundaDaSemana(d) {
  const dia = d.getDay();
  const diff = dia === 0 ? 6 : dia - 1;
  const seg = new Date(d);
  seg.setDate(d.getDate() - diff);
  seg.setHours(0, 0, 0, 0);
  return seg;
}

// Helper: verifica se a data está em uma semana bloqueada
function semanaBloqueada(d) {
  const seg = toISODate(segundaDaSemana(d));
  if (BLOQUEAR_SEMANA_NATAL && seg === SEGUNDA_SEMANA_NATAL) return true;
  if (BLOQUEAR_SEMANA_ANO_NOVO && seg === SEGUNDA_SEMANA_ANO_NOVO) return true;
  return false;
}

// Helper: verifica se a data é feriado
function dataBloqueada(d) {
  return DATAS_BLOQUEADAS.includes(toISODate(d));
}

// Helper: verifica se a data está em uma semana diferente da atual
function ehProximaSemana(d) {
  const agora = new Date();
  const segAtual = segundaDaSemana(agora);
  const segData = segundaDaSemana(d);
  return segData.getTime() > segAtual.getTime();
}

function calcularProximaEntrega(dias) {
  const agora = new Date();
  const hoje = agora.getDay();
  const passouDas11h = agora.getHours() >= HORA_CORTE;

  for (let offset = 1; offset <= 35; offset++) {
    const diaFuturo = (hoje + offset) % 7;
    const chave = CHAVE_DIA[diaFuturo];
    if (!chave) continue;
    if (!dias[chave]) continue;

    const dataEntrega = new Date(agora);
    dataEntrega.setDate(agora.getDate() + offset);

    // 🚫 Pula semanas bloqueadas (Natal / Ano Novo)
    if (semanaBloqueada(dataEntrega)) continue;

    // 🎄 Pula feriados
    if (dataBloqueada(dataEntrega)) continue;

    const dataPedido = new Date(dataEntrega);
    dataPedido.setDate(dataEntrega.getDate() - 1);

    const pedidoEhHoje = dataPedido.toDateString() === agora.toDateString();

    if (pedidoEhHoje && passouDas11h) continue;
    if (dataPedido < agora && !pedidoEhHoje) continue;

    // Se o dia do pedido também está bloqueado (feriado ou semana), pula
    if (dataBloqueada(dataPedido)) continue;
    if (semanaBloqueada(dataPedido)) continue;

    const entregaEhAmanha =
      dataEntrega.toDateString() ===
      new Date(agora.getTime() + 86400000).toDateString();

    return {
      proximaEntrega: dataEntrega,
      diaSemanaEntrega: diaFuturo,
      nomeDiaEntrega: DIAS_SEMANA[diaFuturo],
      dataPedido,
      nomeDiaPedido: DIAS_SEMANA[dataPedido.getDay()],
      pedidoEhHoje,
      entregaEhAmanha,
      entregaProximaSemana: ehProximaSemana(dataEntrega),
    };
  }

  return null;
}

export default function VerificadorCEP() {
  const [cep, setCep] = useState('');
  const [estado, setEstado] = useState('inicial');
  const [resultado, setResultado] = useState(null);
  const [cepsPMG, setCepsPMG] = useState(null);
  const [recolhido, setRecolhido] = useState(false);
  const [focado, setFocado] = useState(false);
  const [jaCarregou, setJaCarregou] = useState(false);

  useEffect(() => {
    fetch(`/ceps_pmg.json?v=${Date.now()}`)
      .then((r) => (r.ok ? r.json() : {}))
      .then((data) => setCepsPMG(data))
      .catch(() => setCepsPMG({}));
  }, []);

  useEffect(() => {
    if (!cepsPMG || jaCarregou) return;

    try {
      const cepSalvo = localStorage.getItem(LS_KEY);
      if (cepSalvo) {
        setCep(cepSalvo);
        executarVerificacao(cepSalvo);
      }
    } catch (e) {
      console.error('Erro ao ler localStorage:', e);
    }

    setJaCarregou(true);
  }, [cepsPMG, jaCarregou]);

  const handleChangeCEP = (e) => {
    let v = e.target.value.replace(/\D/g, '').slice(0, 8);
    if (v.length > 5) v = v.slice(0, 5) + '-' + v.slice(5);
    setCep(v);
    if (estado !== 'inicial') setEstado('inicial');
  };

  const executarVerificacao = async (cepParaVerificar) => {
    const cepLimpo = (cepParaVerificar || cep).replace(/\D/g, '');
    if (cepLimpo.length !== 8) {
      setEstado('invalido');
      return;
    }

    setEstado('buscando');

    try {
      const resp = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
      const dados = await resp.json();

      if (dados.erro) {
        setEstado('invalido');
        return;
      }

      const cidade = (dados.localidade || '').toUpperCase().trim();
      const uf = (dados.uf || '').toUpperCase().trim();
      const cidadesDoUF = cepsPMG?.[uf] || {};

      const normalizar = (s) =>
        s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().trim();

      const cidadeNorm = normalizar(cidade);
      const cepLimpo8 = cepLimpo;

      const chavesCandidatas = [];

      for (const k of Object.keys(cidadesDoUF)) {
        if (normalizar(k) === cidadeNorm) {
          chavesCandidatas.push(k);
        }
      }

      if (chavesCandidatas.length === 0) {
        for (const k of Object.keys(cidadesDoUF)) {
          const d = cidadesDoUF[k];
          if (d.cidade && normalizar(d.cidade) === cidadeNorm) {
            chavesCandidatas.push(k);
          }
        }
      }

      let chaveEncontrada = null;
      let dadosCidade = null;

      for (const k of chavesCandidatas) {
        const d = cidadesDoUF[k];
        const cepi = (d.cepi || '').replace(/\D/g, '');
        const cepf = (d.cepf || '').replace(/\D/g, '');
        if (cepi && cepf && cepi.length === 8 && cepf.length === 8) {
          if (cepLimpo8 >= cepi && cepLimpo8 <= cepf) {
            chaveEncontrada = k;
            dadosCidade = d;
            break;
          }
        }
      }

      if (!chaveEncontrada && chavesCandidatas.length > 0) {
        chaveEncontrada = chavesCandidatas[0];
        dadosCidade = cidadesDoUF[chaveEncontrada];
      }

      try {
        localStorage.setItem(LS_KEY, cepLimpo);
      } catch (e) {
        console.error('Erro ao salvar localStorage:', e);
      }

      if (!chaveEncontrada || !dadosCidade) {
        setEstado('nao_encontrado');
        setResultado({ cidade, uf });
        return;
      }

      const cepiLimpo = (dadosCidade.cepi || '').replace(/\D/g, '');
      const cepfLimpo = (dadosCidade.cepf || '').replace(/\D/g, '');
      const dentroDaFaixa =
        cepiLimpo && cepfLimpo && cepiLimpo.length === 8 && cepfLimpo.length === 8
          ? cepLimpo8 >= cepiLimpo && cepLimpo8 <= cepfLimpo
          : true;

      if (!dentroDaFaixa) {
        setEstado('nao_encontrado');
        setResultado({ cidade, uf });
        return;
      }

      const info = calcularProximaEntrega(dadosCidade);

      setEstado('encontrado');
      setResultado({ cidade, uf, ...info });
    } catch (err) {
      console.error(err);
      setEstado('invalido');
    }
  };

  const verificar = () => executarVerificacao(cep);

  const resetar = () => {
    setCep('');
    setEstado('inicial');
    setResultado(null);
    setRecolhido(false);
    try {
      localStorage.removeItem(LS_KEY);
    } catch (e) {
      console.error('Erro ao limpar localStorage:', e);
    }
  };

  // ============================================
  // BANNER DE ALTA TEMPORADA
  // ============================================
  const BannerAltaTemporada = () => {
    if (!MODO_ALTA_TEMPORADA) return null;
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: '8px',
          padding: '8px 10px',
          marginBottom: '8px',
          backgroundColor: '#FFF3E0',
          border: '1px solid #FFB74D',
          borderLeft: '4px solid #E65100',
          borderRadius: '8px',
          fontSize: '12px',
          color: '#8B4513',
          lineHeight: 1.4,
        }}
      >
        <span style={{ fontSize: '16px', lineHeight: 1 }}>🚨</span>
        <div>
          <div style={{ fontWeight: '700', color: '#E65100', marginBottom: '2px' }}>
            Devido ao alto volume, antecipe seu pedido!
          </div>
          <div>
            As vagas de entrega estão esgotando rápido. Não deixe para a última hora.
          </div>
        </div>
      </div>
    );
  };

  // ============================================
  // RECOLHIDO (selo fino)
  // ============================================
  if (recolhido && (estado === 'encontrado' || estado === 'nao_encontrado') && resultado) {
    const ehEncontrado = estado === 'encontrado';
    return (
      <div
        onClick={() => setRecolhido(false)}
        title="Clique para ver os detalhes"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '5px',
          padding: '4px 10px',
          backgroundColor: ehEncontrado ? '#E8F5E9' : '#FFF8E1',
          border: `1px solid ${ehEncontrado ? '#A5D6A7' : '#FFE082'}`,
          borderRadius: '20px',
          fontSize: '11px',
          color: ehEncontrado ? '#095400' : '#8B6914',
          cursor: 'pointer',
          marginBottom: '10px',
          userSelect: 'none',
          transition: 'all 0.2s',
        }}
      >
        <span>📍</span>
        <span style={{ fontWeight: '600' }}>
          {ehEncontrado ? resultado.cidade : `Sem entrega em ${resultado.cidade}`}
        </span>
        {ehEncontrado && (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '12px',
              height: '12px',
              borderRadius: '50%',
              backgroundColor: '#095400',
              color: 'white',
              fontSize: '8px',
              fontWeight: 'bold',
            }}
          >
            ✓
          </span>
        )}
        <span style={{ fontSize: '9px', opacity: 0.6 }}>▾</span>
      </div>
    );
  }

  // ============================================
  // CORES POR ESTADO
  // ============================================
  const cores = {
    inicial: { bg: '#f5f5f5', border: '#ddd', text: '#333' },
    buscando: { bg: '#f5f5f5', border: '#ddd', text: '#666' },
    encontrado: { bg: '#E8F5E9', border: '#A5D6A7', text: '#095400' },
    nao_encontrado: { bg: '#FFF8E1', border: '#FFE082', text: '#8B6914' },
    invalido: { bg: '#FFEBEE', border: '#FFCDD2', text: '#C62828' },
  };

  const c = cores[estado] || cores.inicial;

  // ============================================
  // ESTILOS
  // ============================================
  const styles = {
    container: {
      position: 'relative',
      backgroundColor: c.bg,
      border: `1px solid ${c.border}`,
      borderRadius: '10px',
      padding: '8px 12px',
      marginBottom: 0,
      transition: 'all 0.3s ease',
      boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    },
    botaoRecolher: {
      position: 'absolute',
      top: '6px',
      right: '6px',
      background: 'rgba(255,255,255,0.7)',
      border: 'none',
      borderRadius: '50%',
      width: '20px',
      height: '20px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: '#666',
      fontSize: '14px',
      cursor: 'pointer',
      lineHeight: 1,
      transition: 'all 0.2s',
      padding: 0,
    },
    linhaInput: {
      display: 'flex',
      gap: '6px',
      alignItems: 'center',
      flexWrap: 'wrap',
    },
    inputWrap: {
      position: 'relative',
      flex: '1 1 180px',
      minWidth: '140px',
      display: 'flex',
      alignItems: 'center',
    },
    iconeInput: {
      position: 'absolute',
      left: '10px',
      top: '50%',
      transform: 'translateY(-50%)',
      fontSize: '13px',
      opacity: 0.5,
      pointerEvents: 'none',
      lineHeight: 1,
    },
    input: {
      width: '100%',
      padding: '7px 10px 7px 30px',
      borderRadius: '8px',
      border: `1px solid ${focado ? '#095400' : '#ddd'}`,
      fontSize: '13px',
      outline: 'none',
      transition: 'border 0.2s',
      fontFamily: 'monospace',
      backgroundColor: 'white',
    },
    botao: {
      padding: '7px 16px',
      backgroundColor: '#095400',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      fontSize: '12px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.2s',
      whiteSpace: 'nowrap',
    },
    botaoDisabled: {
      backgroundColor: '#ccc',
      cursor: 'not-allowed',
    },
    resultadoBox: {
      fontSize: '12px',
      color: c.text,
      lineHeight: '1.45',
      paddingRight: '24px',
    },
    destaque: {
      fontWeight: '700',
    },
    botaoAlterar: {
      background: 'none',
      border: 'none',
      color: '#095400',
      fontSize: '11px',
      fontWeight: '600',
      cursor: 'pointer',
      textDecoration: 'underline',
      padding: '2px 0',
      marginTop: '4px',
    },
  };

  // ============================================
  // RENDER
  // ============================================
  return (
    <div style={styles.container}>
      {(estado === 'encontrado' || estado === 'nao_encontrado') && (
        <button
          onClick={() => setRecolhido(true)}
          title="Recolher"
          style={styles.botaoRecolher}
          onMouseOver={(e) => (e.target.style.backgroundColor = '#f0f0f0')}
          onMouseOut={(e) => (e.target.style.backgroundColor = 'rgba(255,255,255,0.7)')}
        >
          ×
        </button>
      )}

      {(estado === 'inicial' || estado === 'buscando' || estado === 'invalido') && (
        <>
          <BannerAltaTemporada />

          <div style={styles.linhaInput}>
            <div style={styles.inputWrap}>
              <span style={styles.iconeInput}>📍</span>
              <input
                type="text"
                placeholder="Digite seu CEP"
                value={cep}
                onChange={handleChangeCEP}
                onKeyDown={(e) => e.key === 'Enter' && verificar()}
                onFocus={() => setFocado(true)}
                onBlur={() => setFocado(false)}
                style={styles.input}
                maxLength={9}
                inputMode="numeric"
              />
            </div>
            <button
              onClick={verificar}
              disabled={estado === 'buscando' || cep.replace(/\D/g, '').length !== 8}
              style={{
                ...styles.botao,
                ...(estado === 'buscando' || cep.replace(/\D/g, '').length !== 8
                  ? styles.botaoDisabled
                  : {}),
              }}
            >
              {estado === 'buscando' ? 'Verificando...' : 'Verificar'}
            </button>
          </div>

          {estado === 'invalido' && (
            <div style={{ ...styles.resultadoBox, marginTop: '6px' }}>
              ❌ CEP inválido. Confira e tente novamente.
            </div>
          )}
        </>
      )}

      {estado === 'encontrado' && resultado && (
        <div style={styles.resultadoBox}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '3px' }}>
            <span style={{ fontSize: '14px' }}>✅</span>
            <span style={styles.destaque}>Entregamos em {resultado.cidade}!</span>
          </div>

          {resultado.proximaEntrega ? (
            (() => {
              // 🆕 Monta o texto do dia de entrega conforme o cenário
              const diaEntrega = resultado.entregaEhAmanha
                ? `amanhã (${resultado.nomeDiaEntrega})`
                : resultado.entregaProximaSemana
                ? `${resultado.nomeDiaEntrega} (próxima semana)`
                : resultado.nomeDiaEntrega;

              if (resultado.pedidoEhHoje) {
                return (
                  <div>
                    Faça seu pedido <span style={styles.destaque}>hoje até 11h</span> e receba{' '}
                    <span style={styles.destaque}>{diaEntrega}</span>.
                  </div>
                );
              }

              return (
                <div>
                  Faça seu pedido até{' '}
                  <span style={styles.destaque}>{resultado.nomeDiaPedido} às 11h</span> e receba{' '}
                  <span style={styles.destaque}>{diaEntrega}</span>.
                </div>
              );
            })()
          ) : (
            <div>Não conseguimos calcular a próxima entrega. Fale conosco no WhatsApp.</div>
          )}

          {MODO_ALTA_TEMPORADA && (
            <div
              style={{
                marginTop: '8px',
                padding: '7px 9px',
                backgroundColor: '#FFF3E0',
                border: '1px solid #FFB74D',
                borderLeft: '3px solid #E65100',
                borderRadius: '6px',
                fontSize: '11px',
                color: '#8B4513',
                lineHeight: 1.4,
              }}
            >
              <span style={{ fontWeight: '700', color: '#E65100' }}>
                🎄 Atenção: estamos em dezembro!
              </span>{' '}
              Devido ao alto volume, as vagas de entrega se esgotam rápido.
              Antecipe seu pedido e não deixe para a última hora.
            </div>
          )}

          {MODO_ALTA_TEMPORADA && resultado.pedidoEhHoje && (
            <div
              style={{
                marginTop: '6px',
                padding: '6px 8px',
                backgroundColor: '#FFEBEE',
                borderLeft: '3px solid #C62828',
                borderRadius: '4px',
                fontSize: '11px',
                color: '#C62828',
                fontWeight: '600',
              }}
            >
              ⏰ Vagas de hoje estão acabando! Finalize agora para garantir.
            </div>
          )}

          <button onClick={resetar} style={styles.botaoAlterar}>
            Alterar CEP
          </button>
        </div>
      )}

      {estado === 'nao_encontrado' && resultado && (
        <div style={styles.resultadoBox}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '3px' }}>
            <span style={{ fontSize: '14px' }}>⚠️</span>
            <span style={styles.destaque}>
              Ainda não entregamos no seu CEP ({resultado.cidade}).
            </span>
          </div>
          <div>
            Faça seu pedido e confirme o local ao finalizar pelo{' '}
            <a
              href="https://wa.me/5511913572902"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: '#25D366', fontWeight: '700' }}
            >
              WhatsApp
            </a>
            .
          </div>

          {MODO_ALTA_TEMPORADA && (
            <div
              style={{
                marginTop: '8px',
                padding: '7px 9px',
                backgroundColor: '#FFF3E0',
                border: '1px solid #FFB74D',
                borderLeft: '3px solid #E65100',
                borderRadius: '6px',
                fontSize: '11px',
                color: '#8B4513',
                lineHeight: 1.4,
              }}
            >
              <span style={{ fontWeight: '700', color: '#E65100' }}>
                🎄 Atenção: estamos em dezembro!
              </span>{' '}
              Devido ao alto volume, antecipe seu pedido e confirme o local pelo
              WhatsApp o quanto antes.
            </div>
          )}

          <button onClick={resetar} style={styles.botaoAlterar}>
            Alterar CEP
          </button>
        </div>
      )}
    </div>
  );
}
