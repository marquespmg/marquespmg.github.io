// pages/api/enviar-whatsapp.js
import { supabase } from '../../lib/supabaseClient';

// ============ CONFIGURAÇÃO DE TEMPLATES ============
const TEMPLATES = {
  // Templates COM variáveis e COM imagem no cabeçalho
  'prospeccao_pmg_atacado3': {
    temVariaveis: true,
    variaveis: ['nome', 'empresa', 'cidade'],
    temImagem: true,
    imagemUrl: 'https://www.marquesvendaspmg.shop/testetempla.png'
  },
  'prospeccao_pmg_atacado4': {
    temVariaveis: true,
    variaveis: ['nome', 'empresa', 'cidade']
  },
  'prospeccao_pmg_atacado5': {
    temVariaveis: true,
    variaveis: ['nome', 'empresa', 'cidade']
  },

  // Template COM imagem, SEM variáveis
  'teste': {
    temVariaveis: false,
    temImagem: true,
    imagemUrl: 'https://www.marquesvendaspmg.shop/testetempla.png'
  },

  // Template em inglês, sem nada
  'hello_world': {
    temVariaveis: false,
    language: 'en_US'
  }
};

// ============ BUSCAR TEXTO DO TEMPLATE NA API DA META ============
async function buscarTextoDoTemplate(nomeTemplate, idioma = 'pt_BR') {
  const TOKEN = process.env.WHATSAPP_TOKEN;
  const WABA_ID = process.env.WHATSAPP_WABA_ID;

  if (!WABA_ID) {
    console.warn('⚠️ WHATSAPP_WABA_ID não configurado');
    return null;
  }

  try {
    const resp = await fetch(
      `https://graph.facebook.com/v21.0/${WABA_ID}/message_templates?name=${nomeTemplate}`,
      {
        headers: { 'Authorization': `Bearer ${TOKEN}` }
      }
    );

    const data = await resp.json();

    if (!data.data || data.data.length === 0) {
      console.warn(`⚠️ Template "${nomeTemplate}" não encontrado na Meta`);
      return null;
    }

    // Pega o template no idioma correto
    const templateEncontrado = data.data.find(t => t.language === idioma) || data.data[0];

    // Pega o componente BODY (corpo do texto)
    const bodyComponent = templateEncontrado.components?.find(c => c.type === 'BODY');

    return bodyComponent?.text || null;
  } catch (err) {
    console.error('❌ Erro ao buscar texto do template:', err);
    return null;
  }
}

// ============ RENDERIZAR TEXTO COM PARÂMETROS ============
function renderizarTexto(texto, parametros) {
  if (!texto) return '[Mensagem enviada]';

  return texto
    // Substitui parâmetros nomeados ({{nome}}, {{empresa}}, {{cidade}})
    .replace(/\{\{nome\}\}/g, parametros.nome || 'Cliente')
    .replace(/\{\{empresa\}\}/g, parametros.empresa || '')
    .replace(/\{\{cidade\}\}/g, parametros.cidade || '')
    // Substitui parâmetros posicionais ({{1}}, {{2}}, {{3}})
    .replace(/\{\{1\}\}/g, parametros.nome || 'Cliente')
    .replace(/\{\{2\}\}/g, parametros.empresa || '')
    .replace(/\{\{3\}\}/g, parametros.cidade || '');
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ erro: 'Método não permitido' });
  }

  const { telefone, template, parametros = {}, campanha_id } = req.body;

  if (!telefone || !template) {
    return res.status(400).json({ erro: 'Telefone e template são obrigatórios' });
  }

  const TOKEN = process.env.WHATSAPP_TOKEN;
  const PHONE_ID = process.env.WHATSAPP_PHONE_ID;

  if (!TOKEN || !PHONE_ID) {
    return res.status(500).json({ erro: 'Variáveis de ambiente não configuradas' });
  }

  const configTemplate = TEMPLATES[template];
  const temVariaveis = configTemplate?.temVariaveis !== false;
  const idioma = configTemplate?.language || 'pt_BR';

  try {
    // 1. Garante que o contato existe
    let { data: contato } = await supabase
      .from('contatos')
      .select('id')
      .eq('telefone', telefone)
      .single();

    if (!contato) {
      const { data: novoContato } = await supabase
        .from('contatos')
        .insert({
          telefone,
          nome: parametros.nome || null,
          empresa: parametros.empresa || null,
          cidade: parametros.cidade || null
        })
        .select('id')
        .single();
      contato = novoContato;
    }

    // 2. Monta os componentes conforme o template
    const components = [];

    // 2.1 Cabeçalho de imagem (se o template tiver)
    if (configTemplate?.temImagem && configTemplate?.imagemUrl) {
      components.push({
        type: 'header',
        parameters: [{
          type: 'image',
          image: { link: configTemplate.imagemUrl }
        }]
      });
    }

    // 2.2 Corpo com variáveis (se o template tiver)
    if (temVariaveis) {
      const parametrosBody = [];

      if (configTemplate?.variaveis?.includes('nome') || !configTemplate) {
        parametrosBody.push({
          type: 'text',
          parameter_name: 'nome',
          text: parametros.nome || 'Cliente'
        });
      }

      if (configTemplate?.variaveis?.includes('empresa') || !configTemplate) {
        parametrosBody.push({
          type: 'text',
          parameter_name: 'empresa',
          text: parametros.empresa || ''
        });
      }

      if (configTemplate?.variaveis?.includes('cidade') || !configTemplate) {
        parametrosBody.push({
          type: 'text',
          parameter_name: 'cidade',
          text: parametros.cidade || ''
        });
      }

      components.push({
        type: 'body',
        parameters: parametrosBody
      });
    }

    // 3. Envia para a Meta
    const payload = {
      messaging_product: 'whatsapp',
      to: telefone,
      type: 'template',
      template: {
        name: template,
        language: { code: idioma },
        ...(components.length > 0 && { components })
      }
    };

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

    // 4. Busca o texto real do template na API da Meta e renderiza
    let textoRenderizado = `[Template: ${template}]`;

    try {
      const textoBase = await buscarTextoDoTemplate(template, idioma);
      if (textoBase) {
        textoRenderizado = renderizarTexto(textoBase, parametros);
      }
    } catch (err) {
      console.error('⚠️ Não foi possível buscar o texto do template:', err);
      // Continua com o texto padrão [Template: xxx]
    }

    // 5. Salva a mensagem no Supabase (com o texto real)
    const mensagemBase = {
      contato_id: contato?.id || null,
      campanha_id: campanha_id || null,
      telefone,
      direcao: 'enviada',
      tipo: 'template',
      conteudo: textoRenderizado,
      template_nome: template,
      message_id: data.messages?.[0]?.id || null,
      status: resp.ok ? 'sent' : 'failed',
      erro: resp.ok ? null : (data.error?.message || 'erro desconhecido')
    };

    await supabase.from('mensagens').insert(mensagemBase);

    // 6. Atualiza a conversa
    await supabase.from('conversas').upsert({
      contato_id: contato?.id || null,
      telefone,
      nome_contato: parametros.nome || null,
      ultima_mensagem: textoRenderizado,
      ultima_mensagem_em: new Date().toISOString(),
      ultima_mensagem_direcao: 'enviada'
    }, { onConflict: 'telefone' });

    if (!resp.ok) {
      console.error('❌ Erro Meta API:', JSON.stringify(data, null, 2));
      return res.status(resp.status).json({ erro: data });
    }

    return res.status(200).json({
      messageId: data.messages?.[0]?.id,
      status: 'enviado'
    });
  } catch (err) {
    console.error('❌ Erro interno:', err);
    return res.status(500).json({ erro: err.message });
  }
}