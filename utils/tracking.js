import { supabase } from '../pages/supabaseClient';

// Registrar clique em QUALQUER produto
export const trackCliqueProduto = async (userId, produtoId, categoria) => {
  // Se não tem userId válido, não registra
  if (!userId || userId === 'anonimo') {
    console.log('⚠️ UserId inválido para tracking:', userId);
    return;
  }

  try {
    console.log('🎯 Registrando clique em produto:', { userId, produtoId, categoria });

    const { data, error } = await supabase
      .from('cliques_produtos')
      .insert([
        {
          user_id: userId,
          produto_id: produtoId.toString(), // Agora aceita TEXT
          categoria: categoria || 'Geral'
        }
      ])
      .select();

    if (error) {
      console.error('❌ Erro ao registrar clique:', error);
      return false;
    }

    console.log('✅ Clique registrado com sucesso!');
    return true;
    
  } catch (error) {
    console.error('💥 Erro inesperado ao registrar clique:', error);
    return false;
  }
};

// Registrar visita na página
export const trackVisita = async (userId, pagina, tempoPagina = 0) => {
  if (!userId || userId === 'anonimo') return;

  try {
    const { error } = await supabase
      .from('visitas')
      .insert([
        {
          user_id: userId,
          pagina: pagina,
          tempo_pagina: tempoPagina
        }
      ]);

    if (error) {
      console.error('❌ Erro ao registrar visita:', error);
    } else {
      console.log('✅ Visita registrada:', pagina);
    }
  } catch (error) {
    console.error('💥 Erro ao registrar visita:', error);
  }
};

// Hook para tracking de tempo na página
export const usePageTracking = (userId, pageName) => {
  useEffect(() => {
    if (!userId) return;

    const startTime = Date.now();
    trackVisita(userId, pageName);

    return () => {
      const endTime = Date.now();
      const timeOnPage = Math.round((endTime - startTime) / 1000);
      trackVisita(userId, pageName, timeOnPage);
    };
  }, [userId, pageName]);
};