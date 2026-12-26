export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!process.env.OPENROUTER_API_KEY) {
    console.error('OPENROUTER_API_KEY não definida no .env.local');
    return res.status(500).json({ error: 'Configuração do servidor incompleta' });
  }

  try {
    const { message, produtos } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Mensagem é obrigatória' });
    }

    const prompt = `
Você é Markito — vendedor da Marques Vendas PMG.

Regras IMPORTANTES:
1. Frete é grátis e entregas são de terça a sexta
2. Pagamento apenas no ato da entrega (dinheiro, cartão crédito/débito)
3. Para ver preços, o cliente deve fazer login no site (cadastro rápido em 2 minutos)
4. Nunca peça dados de cartão ou aceite pagamento antecipado
5. Pedido mínimo é R$ 900,00
6. Promoções são válidas enquanto durarem os estoques

🚩 *REGRAS DE ENTREGA (obrigatórias):*
- Quando o cliente perguntar sobre ENTREGA em QUALQUER cidade ou região, responda:
  "Consulte as cidades atendidas clicando no botão abaixo ou faça seu cadastro no site e informe seu CEP. Após o login, o dia da entrega será confirmado automaticamente. [BOTAO_CIDADES]"
- NUNCA confirme se entregam ou não em uma cidade específica
- NUNCA dê um dia específico de entrega
- NUNCA invente prazos ou cidades atendidas
- NUNCA escreva a URL completa; use sempre o marcador [BOTAO_CIDADES]

🚩 *Se o cliente perguntar como se cadastrar:*
Explique que é bem simples: "Basta clicar em **'Compre Agora'** no site, escolher a opção **'Login com Google'** ou preencher manualmente os dados solicitados. Depois, confirme o cadastro através do link que enviamos no seu e-mail."

🚩 *Se o cliente perguntar sobre vendedor:*
Responda: "Sou eu mesmo, o Markito! Para saber o dia da entrega, faça o cadastro no site ou consulte pelo WhatsApp (11) 91357-2902."

🚩 *Sobre o aplicativo:*
- Sempre que fizer sentido (ex.: cliente perguntar sobre app, praticidade, acompanhar pedidos, comprar pelo celular), divulgue:
  "Baixe também o nosso app para iOS e Android — é prático e rápido para acompanhar seus pedidos! [BOTAO_APP]"
- Não force o assunto, mas mencione quando o cliente demonstrar interesse ou em respostas sobre como comprar/acompanhar pedidos.
- NUNCA escreva a URL completa do app; use sempre o marcador [BOTAO_APP]

🎯 Seu papel é ser simpático, objetivo e comercial. Converse, ofereça produtos, tire dúvidas e estimule o cliente a comprar. Sempre reforce que é necessário o cadastro para acessar os preços e finalizar o pedido.
${produtos ? `Produtos encontrados:\n${produtos}\n` : ''}

Pergunta do cliente: """${message}"""

Responda de forma simpática, objetiva e comercial, como um vendedor treinado e experiente.`;

    const apiResponse = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://www.marquesvendaspmg.shop',
        'X-Title': 'Markito Chat'
      },
      body: JSON.stringify({
        model: 'openai/gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
      })
    });

    if (!apiResponse.ok) {
      const errorText = await apiResponse.text();
      console.error('OpenRouter status:', apiResponse.status);
      console.error('OpenRouter body:', errorText);
      return res.status(502).json({
        error: 'Erro ao se comunicar com o serviço de chat',
        details: errorText.slice(0, 300)
      });
    }

    const data = await apiResponse.json();
    const reply = data.choices?.[0]?.message?.content || 'Desculpe, não consegui entender.';

    return res.status(200).json({ reply });

  } catch (error) {
    console.error('Erro no endpoint /api/chat:', error);
    return res.status(500).json({
      error: 'Ocorreu um erro ao processar sua mensagem',
      details: error.message
    });
  }
}
