import React, { useState, useEffect, useRef } from 'react';

const Markito = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { sender: 'bot', text: '👋 Olá! Eu sou o Markito, seu assistente da Marques Vendas PMG. Me pergunte sobre frete, pagamento ou produtos!' }
  ]);
  const [input, setInput] = useState('');
  const [queue, setQueue] = useState([]);
  const [isTyping, setIsTyping] = useState(false);

  const messagesEndRef = useRef(null);
  const API_BASE_URL = '/api';

  const BOTOES = {
    BOTAO_CIDADES: {
      label: '📍 Ver cidades atendidas',
      url: 'https://www.marquesvendaspmg.shop/cidades-atendidas'
    },
    BOTAO_APP: {
      label: '📱 Baixar o app (iOS e Android)',
      url: 'https://www.marquesvendaspmg.shop/app'
    }
  };

  const toggleChat = () => setIsOpen(!isOpen);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const fetchProdutos = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/produtos`, {
        headers: { 'Content-Type': 'application/json' }
      });

      if (!res.ok) {
        const errorText = await res.text();
        if (errorText.startsWith('<!DOCTYPE')) {
          throw new Error('Servidor retornou página HTML inesperada');
        }
        throw new Error(errorText || 'Erro ao carregar produtos');
      }

      const data = await res.json();
      const list = Array.isArray(data) ? data : (data?.produtos || data?.data || []);
      return list.map(p => ({
        ...p,
        name: p.name ?? p.nome ?? '',
        category: p.category ?? p.categoria ?? '',
        image: p.image ?? p.imagem ?? ''
      }));
    } catch (err) {
      console.error('Erro ao buscar produtos:', err);
      return [];
    }
  };

  const processQueue = async () => {
    if (queue.length === 0) return;

    const combinedMessage = queue.join('. ');
    setQueue([]);
    setIsTyping(true);

    try {
      const produtos = await fetchProdutos();
      const matchedProdutos = (produtos || []).filter(produto =>
        produto?.name &&
        combinedMessage.toLowerCase().includes(produto.name.toLowerCase())
      );

      let produtosResposta = '';
      if (matchedProdutos.length > 0) {
        produtosResposta = '🔍 Produtos encontrados:\n\n';
        matchedProdutos.forEach(prod => {
          produtosResposta += `
🛒 *${prod.name}*
📦 Categoria: ${prod.category}
💰 Preço disponível após login rápido no site
🖼️ <img src="${prod.image}" alt="${prod.name}" class="product-image"/>
🔗 <a href="https://www.marquesvendaspmg.shop/produtos" target="_blank">Ver mais detalhes no site</a>

👉 Faça seu cadastro em menos de 2 minutos: https://www.marquesvendaspmg.shop/produtos
`;
        });
      }

      const response = await fetch(`${API_BASE_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: combinedMessage,
          produtos: produtosResposta
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Erro ao processar sua mensagem');
      }

      const data = await response.json();
      const botReply = data.reply || '❌ Desculpe, não consegui entender.';

      setMessages(prev => [...prev, { sender: 'bot', text: botReply, time: new Date() }]);
    } catch (error) {
      console.error('Erro no processamento:', error);
      setMessages(prev => [...prev, {
        sender: 'bot',
        text: `😅 Ops! O Markito está com um pequeno problema técnico. Tente novamente em alguns segundos.`,
        time: new Date()
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  useEffect(() => {
    if (queue.length === 0) return;
    const timer = setTimeout(() => { processQueue(); }, 15000);
    return () => clearTimeout(timer);
  }, [queue]);

  const handleSend = () => {
    if (!input.trim()) return;
    const newMessage = input.trim();
    setMessages(prev => [...prev, { sender: 'user', text: newMessage, time: new Date() }]);
    setQueue(prev => [...prev, newMessage]);
    setInput('');
    setIsTyping(true);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') handleSend();
  };

  const clearChat = () => {
    setMessages([{ sender: 'bot', text: '👋 Conversa limpa! Como posso ajudar?', time: new Date() }]);
    setQueue([]);
  };

  // Converte **texto** em <strong>texto</strong> e remove ** soltos
  const formatarTexto = (texto) => {
    let formatado = texto.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    formatado = formatado.replace(/\*\*/g, '');
    return formatado;
  };

  const renderMessage = (text) => {
    // 1. Formata **negrito** e remove ** soltos
    let processed = formatarTexto(text);

    // 2. Substitui marcadores [BOTAO_*] por tokens únicos
    const tokens = [];

    Object.entries(BOTOES).forEach(([key, { label, url }]) => {
      const token = `__BOTAO_${tokens.length}__`;
      tokens.push({ token, label, url });
      processed = processed.split(`[${key}]`).join(token);
    });

    // 3. Fallback: substitui URLs cruas por botões
    const urlToButton = {
      'https://www.marquesvendaspmg.shop/cidades-atendidas': 'BOTAO_CIDADES',
      'https://www.marquesvendaspmg.shop/app': 'BOTAO_APP'
    };
    Object.entries(urlToButton).forEach(([url, key]) => {
      const token = `__BOTAO_${tokens.length}__`;
      const { label, url: u } = BOTOES[key];
      tokens.push({ token, label, url: u });
      processed = processed.split(url).join(token);
    });

    // 4. Quebra o texto por tokens e intercala texto + botões React
    const parts = processed.split(/(__BOTAO_\d+__)/g);

    return (
      <div>
        {parts.map((part, i) => {
          const found = tokens.find(t => t.token === part);
          if (found) {
            return (
              <a
                key={i}
                href={found.url}
                target="_blank"
                rel="noopener noreferrer"
                className="chat-button"
              >
                {found.label}
              </a>
            );
          }
          // Texto normal: quebras de linha + destaque vermelho nos links <a>
          const html = part
            .replace(/\n/g, '<br/>')
            .replace(
              /<a\s+([^>]*?)>/g,
              '<a $1 style="color:#c62828;text-decoration:underline;font-weight:bold;">'
            );
          return (
            <span
              key={i}
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        })}
      </div>
    );
  };

  const formatTime = (date) => {
    if (!date) return '';
    return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <>
      <div style={{ position: 'fixed', bottom: '20px', left: '20px', zIndex: 9999 }}>
        {isOpen ? (
          <div className="chat-window">
            <div className="chat-header">
              <img src="https://i.imgur.com/J0BfsSj.gif" alt="Markito" className="chat-avatar" />
              <span className="chat-title">Markito - Chat de Vendas</span>
              <div className="chat-header-actions">
                <button onClick={clearChat} className="chat-icon-btn" title="Limpar conversa">🗑️</button>
                <button onClick={toggleChat} className="chat-icon-btn" title="Fechar">✕</button>
              </div>
            </div>

            <div className="chat-messages">
              {messages.map((msg, idx) => (
                <div key={idx} className={`message-row ${msg.sender === 'user' ? 'user' : 'bot'}`}>
                  <div className={`message-bubble ${msg.sender === 'user' ? 'user' : 'bot'}`}>
                    {renderMessage(msg.text)}
                  </div>
                  <div className={`message-time ${msg.sender === 'user' ? 'user' : 'bot'}`}>
                    {formatTime(msg.time)}
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="message-row bot">
                  <div className="message-bubble bot typing-bubble">
                    <span className="typing-indicator">
                      <span>●</span><span>●</span><span>●</span>
                    </span>
                    <span className="typing-text">Markito digitando...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="chat-input-area">
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="Digite sua mensagem..."
                className="chat-input"
              />
              <button onClick={handleSend} className="chat-send-btn">Enviar</button>
            </div>
          </div>
        ) : (
          <button onClick={toggleChat} className="chat-fab" title="Abrir chat">
            <img src="https://i.imgur.com/J0BfsSj.gif" alt="Markito" className="chat-fab-img" />
          </button>
        )}
      </div>

      <style jsx>{`
        /* ---------- JANELA DO CHAT ---------- */
        .chat-window {
          width: 340px;
          height: 480px;
          max-width: calc(100vw - 40px);
          max-height: calc(100vh - 40px);
          background: #fff;
          border: 2px solid #095400;
          border-radius: 14px;
          display: flex;
          flex-direction: column;
          box-shadow: 0 8px 28px rgba(0,0,0,0.35);
          overflow: hidden;
        }

        /* ---------- CABEÇALHO ---------- */
        .chat-header {
          background: #095400;
          color: #fff;
          padding: 10px 12px;
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: bold;
        }
        .chat-avatar {
          width: 30px;
          height: 30px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .chat-title {
          flex: 1;
          font-size: 14px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .chat-header-actions {
          display: flex;
          gap: 6px;
        }
        .chat-icon-btn {
          background: transparent;
          border: none;
          color: #fff;
          cursor: pointer;
          font-size: 14px;
          padding: 4px 6px;
          border-radius: 6px;
          transition: background 0.2s;
        }
        .chat-icon-btn:hover {
          background: rgba(255,255,255,0.18);
        }

        /* ---------- MENSAGENS ---------- */
        .chat-messages {
          flex: 1;
          padding: 12px;
          overflow-y: auto;
          background: #f5f7f5;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .message-row {
          display: flex;
          flex-direction: column;
          margin: 6px 0;
        }
        .message-row.user { align-items: flex-end; }
        .message-row.bot  { align-items: flex-start; }

        .message-bubble {
          display: inline-block;
          padding: 9px 13px;
          border-radius: 18px;
          max-width: 85%;
          word-break: break-word;
          font-size: 14px;
          line-height: 1.4;
        }
        .message-bubble.user {
          background: #095400;
          color: #fff;
          border-bottom-right-radius: 4px;
        }
        .message-bubble.bot {
          background: #e6e9e6;
          color: #111;
          border-bottom-left-radius: 4px;
        }

        .message-time {
          font-size: 10px;
          color: #999;
          margin-top: 3px;
          padding: 0 4px;
        }
        .message-time.user { text-align: right; }
        .message-time.bot  { text-align: left;  }

        /* ---------- INDICADOR DE DIGITAÇÃO ---------- */
        .typing-bubble {
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .typing-indicator span {
          animation: typing 1.5s infinite;
          display: inline-block;
          opacity: 0;
          margin: 0 1px;
          font-size: 16px;
        }
        .typing-indicator span:nth-child(1) { animation-delay: 0s; }
        .typing-indicator span:nth-child(2) { animation-delay: 0.3s; }
        .typing-indicator span:nth-child(3) { animation-delay: 0.6s; }
        @keyframes typing {
          0% { opacity: 0; }
          50% { opacity: 1; }
          100% { opacity: 0; }
        }
        .typing-text {
          font-size: 12px;
        }

        /* ---------- ÁREA DE INPUT ---------- */
        .chat-input-area {
          display: flex;
          padding: 8px;
          gap: 6px;
          border-top: 1px solid #e0e0e0;
          background: #fff;
        }
        .chat-input {
          flex: 1;
          padding: 9px 14px;
          border-radius: 20px;
          border: 1px solid #ccc;
          outline: none;
          font-size: 14px;
        }
        .chat-input:focus {
          border-color: #095400;
        }
        .chat-send-btn {
          background: #095400;
          color: #fff;
          border: none;
          border-radius: 20px;
          padding: 9px 16px;
          cursor: pointer;
          font-weight: bold;
          font-size: 14px;
          transition: background 0.2s;
        }
        .chat-send-btn:hover {
          background: #0b6b00;
        }

        /* ---------- BOTÃO FLUTUANTE ---------- */
        .chat-fab {
          background: #095400;
          border: none;
          border-radius: 50%;
          width: 54px;
          height: 54px;
          cursor: pointer;
          box-shadow: 0 6px 18px rgba(0,0,0,0.35);
          display: flex;
          align-items: center;
          justify-content: center;
          transition: transform 0.15s;
        }
        .chat-fab:hover {
          transform: scale(1.06);
        }
        .chat-fab-img {
          width: 46px;
          height: 46px;
          border-radius: 50%;
        }

        /* ---------- CONTEÚDO DE PRODUTOS ---------- */
        .product-image {
          max-width: 100%;
          border-radius: 8px;
          margin-top: 8px;
          display: block;
        }
        a {
          color: #095400;
          text-decoration: none;
          font-weight: bold;
        }
        a:hover {
          text-decoration: underline;
        }

        /* Links dentro das mensagens ficam vermelhos */
        :global(.message-bubble a) {
          color: #c62828 !important;
          text-decoration: underline !important;
          font-weight: bold;
        }
        :global(.message-bubble a:hover) {
          color: #8e0000 !important;
        }

        /* ---------- BOTÕES DO CHAT (CIDADES / APP) ---------- */
        .chat-button {
          display: inline-block;
          margin: 8px 4px 2px 0;
          padding: 10px 16px;
          background: linear-gradient(135deg, #c62828 0%, #8e0000 100%);
          color: #fff !important;
          border-radius: 24px;
          font-weight: bold;
          font-size: 13px;
          text-decoration: none !important;
          word-break: break-word;
          max-width: 100%;
          box-sizing: border-box;
          cursor: pointer;
          box-shadow: 0 3px 8px rgba(198,40,40,0.35);
          transition: transform 0.12s, box-shadow 0.12s, background 0.2s;
          text-align: center;
          line-height: 1.2;
        }
        .chat-button:hover {
          background: linear-gradient(135deg, #b71c1c 0%, #7a0000 100%);
          transform: translateY(-1px);
          box-shadow: 0 5px 12px rgba(198,40,40,0.45);
          text-decoration: none !important;
        }
        .chat-button:active {
          transform: translateY(0);
          box-shadow: 0 2px 6px rgba(198,40,40,0.35);
        }

        /* Em telas pequenas, botão ocupa largura total para não estourar */
        @media (max-width: 420px) {
          .chat-button {
            display: block;
            width: 100%;
            margin: 8px 0 2px 0;
            text-align: center;
          }
          .chat-window {
            width: calc(100vw - 24px);
            height: calc(100vh - 100px);
          }
        }
      `}</style>
    </>
  );
};

export default Markito;
