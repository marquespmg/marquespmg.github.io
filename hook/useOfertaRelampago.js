import { useState, useEffect } from 'react';

// ========== CONFIGURAÇÃO DA OFERTA RELÂMPAGO ========== //
const OFERTA_RELAMPAGO = {
  ativa: true,  // TRUE = ativa, FALSE = desativada
  
  // ⭐ SÓ OS IDs - IGUALZINHO À CAMPANHA!
  ids: [653, 658, 825, 829, 842, 902, 2065],
  
  // Configuração do cronômetro
  duracao_horas: 3,
  data_inicio: '2026-07-17T14:00:00', // Quando começou (AAAA-MM-DDTHH:MM:SS)
  
  // Mensagens
  mensagem: '⚡ Aproveite os preços especiais por tempo limitado!',
  mensagem_encerrada: '⏰ Oferta encerrada! Fique de olho na próxima.'
};

// ========== LISTA DE IDs PARA FILTRAR ==========
const PRODUTOS_OFERTA = OFERTA_RELAMPAGO.ids;

// ========== CALCULA DATA DE FIM ==========
const calcularDataFim = () => {
  if (!OFERTA_RELAMPAGO.ativa) return null;
  const inicio = new Date(OFERTA_RELAMPAGO.data_inicio);
  const fim = new Date(inicio.getTime() + (OFERTA_RELAMPAGO.duracao_horas * 60 * 60 * 1000));
  return fim.toISOString();
};

const DATA_FIM_OFERTA = calcularDataFim();

// ========== HOOK PRINCIPAL ========== //
export const useOfertaRelampago = () => {
  const [tempoRestante, setTempoRestante] = useState('--:--:--');
  const [ofertaAtiva, setOfertaAtiva] = useState(OFERTA_RELAMPAGO.ativa);
  const [produtosOferta, setProdutosOferta] = useState(PRODUTOS_OFERTA);
  const [config, setConfig] = useState(OFERTA_RELAMPAGO);

  useEffect(() => {
    // Se a oferta não estiver ativa ou não tiver data de fim, não faz nada
    if (!OFERTA_RELAMPAGO.ativa || !DATA_FIM_OFERTA) {
      setOfertaAtiva(false);
      return;
    }

    const interval = setInterval(() => {
      const agora = new Date().getTime();
      const fim = new Date(DATA_FIM_OFERTA).getTime();
      const diff = Math.max(0, fim - agora);
      
      // ⭐ SE ACABOU O TEMPO
      if (diff === 0) {
        setOfertaAtiva(false);
        clearInterval(interval);
        return;
      }
      
      // Calcula horas, minutos e segundos
      const horas = String(Math.floor(diff / 3600000)).padStart(2, '0');
      const minutos = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
      const segundos = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
      
      setTempoRestante(`${horas}:${minutos}:${segundos}`);
    }, 1000);
    
    return () => clearInterval(interval);
  }, []);

  // ⭐ Função para verificar se um produto está em oferta
  const isProdutoEmOferta = (productId) => {
    if (!ofertaAtiva) return false;
    return PRODUTOS_OFERTA.includes(productId);
  };

  // ⭐ Função para verificar se a categoria deve ser mostrada
  const mostrarCategoria = () => {
    return OFERTA_RELAMPAGO.ativa && ofertaAtiva;
  };

  // ⭐ Função para desativar manualmente a oferta
  const desativarOferta = () => {
    setOfertaAtiva(false);
  };

  // ⭐ Função para reativar manualmente a oferta
  const reativarOferta = () => {
    if (OFERTA_RELAMPAGO.ativa) {
      setOfertaAtiva(true);
      // Reinicia o cronômetro
      const agora = new Date().getTime();
      const fim = new Date(DATA_FIM_OFERTA).getTime();
      const diff = Math.max(0, fim - agora);
      
      if (diff > 0) {
        const horas = String(Math.floor(diff / 3600000)).padStart(2, '0');
        const minutos = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
        const segundos = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
        setTempoRestante(`${horas}:${minutos}:${segundos}`);
      }
    }
  };

  return {
    // ⭐ Estados
    tempoRestante,
    ofertaAtiva,
    produtosOferta,
    config,
    
    // ⭐ Funções
    isProdutoEmOferta,
    mostrarCategoria,
    desativarOferta,
    reativarOferta,
    
    // ⭐ Dados estáticos
    ids: PRODUTOS_OFERTA,
    mensagem: OFERTA_RELAMPAGO.mensagem,
    mensagemEncerrada: OFERTA_RELAMPAGO.mensagem_encerrada,
  };
};

export default useOfertaRelampago;