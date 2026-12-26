import { supabase } from '../../lib/supabaseClient';

export default async function handler(req, res) {
  console.log('CONVERSAS [' + req.method + '] em ' + new Date().toISOString());

  if (req.method !== 'GET') {
    return res.status(405).end();
  }

  const { data, error } = await supabase
    .from('conversas')
    .select('*')
    .order('ultima_mensagem_em', { ascending: false });

  if (error) {
    console.error('Erro ao buscar conversas:', error);
    return res.status(500).json({ erro: error.message });
  }

  console.log('Total de conversas retornadas:', data ? data.length : 0);

  return res.status(200).json({ conversas: data });
}