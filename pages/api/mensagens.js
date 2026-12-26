// pages/api/mensagens.js
import { supabase } from '../../lib/supabaseClient';

export default async function handler(req, res) {
  console.log('═══════════════════════════════════════');
  console.log(`📨 MENSAGENS [${req.method}] em ${new Date().toISOString()}`);

  if (req.method !== 'GET') {
    console.warn('⚠️ Método não permitido:', req.method);
    return res.status(405).end();
  }

  const { telefone } = req.query;
  console.log('📞 Telefone recebido:', telefone);

  if (!telefone) {
    console.error('❌ Telefone ausente');
    return res.status(400).json({ erro: 'Telefone obrigatório' });
  }

  console.log('🔍 Buscando mensagens no Supabase...');

  const { data, error } = await supabase
    .from('mensagens')
    .select('*')
    .eq('telefone', telefone)
    .order('created_at', { ascending: true });

  if (error) {
    console.error('❌ Erro ao buscar mensagens:', error);
    console.log('═══════════════════════════════════════');
    return res.status(500).json({ erro: error.message });
  }

  console.log(`✅ ${data?.length || 0} mensagens encontradas para ${telefone}`);

  if (data && data.length > 0) {
    console.log('📋 Últimas 5 mensagens:');
    data.slice(-5).forEach((m, i) => {
      console.log(`   ${i + 1}. [${m.direcao}] ${m.conteudo?.substring(0, 50)} — ${m.created_at}`);
    });
  } else {
    console.log('ℹ️ Nenhuma mensagem encontrada para este telefone');
  }

  // Marca como lidas
  console.log('📖 Marcando conversa como lida...');
  const { error: erroUpdate } = await supabase
    .from('conversas')
    .update({ nao_lidas: 0 })
    .eq('telefone', telefone);

  if (erroUpdate) {
    console.error('❌ Erro ao marcar como lida:', erroUpdate);
  } else {
    console.log('✅ Conversa marcada como lida');
  }

  console.log('═══════════════════════════════════════');
  return res.status(200).json({ mensagens: data });
}