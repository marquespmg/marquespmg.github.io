// pages/api/responder.js
import { supabase } from '../../lib/supabaseClient';

export default async function handler(req, res) {
  console.log('═══════════════════════════════════════');
  console.log(`💬 RESPONDER [${req.method}] em ${new Date().toISOString()}`);

  if (req.method !== 'POST') {
    console.warn('⚠️ Método não permitido:', req.method);
    return res.status(405).end();
  }

  const { telefone, texto } = req.body;

  console.log('📦 Body recebido:');
  console.log('   - telefone:', telefone);
  console.log('   - texto:', texto?.substring(0, 100));

  if (!telefone || !texto) {
    console.error('❌ Telefone ou texto ausente');
    return res.status(400).json({ erro: 'Telefone e texto obrigatórios' });
  }

  const TOKEN = process.env.WHATSAPP_TOKEN;
  const PHONE_ID = process.env.WHATSAPP_PHONE_ID;

  console.log('🔑 Variáveis de ambiente:');
  console.log('   - TOKEN:', TOKEN ? '✅ presente' : '❌ ausente');
  console.log('   - PHONE_ID:', PHONE_ID || '❌ ausente');

  try {
    const payload = {
      messaging_product: 'whatsapp',
      to: telefone,
      type: 'text',
      text: { body: texto }
    };

    console.log('📤 Payload enviado para a Meta:');
    console.log(JSON.stringify(payload, null, 2));

    const resp = await fetch(
      `https://graph.facebook.com/v21.0/${PHONE_ID}/messages`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${TOKEN}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      }
    );

    const data = await resp.json();

    console.log('📥 Resposta da Meta:');
    console.log('   - status HTTP:', resp.status);
    console.log('   - data:', JSON.stringify(data, null, 2));

    // Salva a mensagem enviada
    console.log('👤 Buscando contato no Supabase...');
    let { data: contato } = await supabase
      .from('contatos')
      .select('id')
      .eq('telefone', telefone)
      .single();

    if (contato) {
      console.log('✅ Contato encontrado:', contato.id);
    } else {
      console.log('ℹ️ Contato não encontrado (será salvo sem contato_id)');
    }

    console.log('💾 Salvando mensagem no Supabase...');
    const { error: erroMsg } = await supabase.from('mensagens').insert({
      contato_id: contato?.id || null,
      telefone,
      direcao: 'enviada',
      tipo: 'texto',
      conteudo: texto,
      message_id: data.messages?.[0]?.id || null,
      status: resp.ok ? 'sent' : 'failed',
      erro: resp.ok ? null : (data.error?.message || null)
    });

    if (erroMsg) {
      console.error('❌ Erro ao salvar mensagem:', erroMsg);
    } else {
      console.log('✅ Mensagem salva no Supabase');
    }

    console.log('💬 Atualizando conversa...');
    const { error: erroConversa } = await supabase.from('conversas').upsert({
      contato_id: contato?.id || null,
      telefone,
      ultima_mensagem: texto,
      ultima_mensagem_em: new Date().toISOString(),
      ultima_mensagem_direcao: 'enviada'
    }, { onConflict: 'telefone' });

    if (erroConversa) {
      console.error('❌ Erro ao atualizar conversa:', erroConversa);
    } else {
      console.log('✅ Conversa atualizada');
    }

    if (!resp.ok) {
      console.error('❌ Erro Meta API');
      console.log('═══════════════════════════════════════');
      return res.status(resp.status).json({ erro: data });
    }

    console.log(`✅ Resposta enviada para ${telefone}`);
    console.log('═══════════════════════════════════════');

    return res.status(200).json({ ok: true, messageId: data.messages?.[0]?.id });
  } catch (err) {
    console.error('❌ Erro interno:', err);
    console.error('❌ Stack:', err.stack);
    console.log('═══════════════════════════════════════');
    return res.status(500).json({ erro: err.message });
  }
}