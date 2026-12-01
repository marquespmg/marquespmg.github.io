'use client';

import React, { useState, useEffect } from 'react';
import appQrCodeTheme from './themes/appQrCode';
import fechaMesTheme from './themes/fechaMes';

// ========== FUNÇÃO PARA ESCOLHER O TEMA ATIVO (PRIORIDADE MANUAL) ==========
const getThemeAtivo = () => {
  // PRIORIDADE 1: App QR Code (se ativo)
  if (appQrCodeTheme.ativo) {
    return appQrCodeTheme;
  }
  // PRIORIDADE 2: Fecha Mês (se ativo)
  if (fechaMesTheme.ativo) {
    return fechaMesTheme;
  }
  // PRIORIDADE 3: Se nenhum estiver ativo, retorna null (não mostra nada)
  return null;
};
// ========== FIM ==========

// ========== DETECTAR SE ESTÁ RODANDO NO APP ==========
const isRunningInApp = () => {
  if (typeof window === 'undefined') return false;

  const ua = navigator.userAgent.toLowerCase();
  const platform = (navigator.platform || '').toLowerCase();

  // ===== DETECÇÃO APPLE (iOS / iPadOS / macOS) =====
  // iPhone, iPod
  const isIPhone = /iphone|ipod/.test(ua);
  // iPad moderno se passa por Mac (iPadOS 13+)
  const isIPad = /ipad/.test(ua) || (platform === 'macintel' && navigator.maxTouchPoints > 1);
  // Mac desktop
  const isMac = /macintosh|mac os x/.test(ua) && !isIPad;

  // Safari no iOS (inclui Chrome/Firefox/Edge iOS, que usam WebKit)
  const isIOS = isIPhone || isIPad;

  // Navegadores no macOS (Safari, Chrome, Firefox, Edge, etc.)
  const isMacBrowser = isMac && (
    /safari/.test(ua) ||
    /chrome/.test(ua) ||
    /firefox/.test(ua) ||
    /edg/.test(ua)
  );

  // ===== DETECÇÃO ANDROID / OUTROS =====
  const isWebView = ua.includes('wv') || ua.includes('androidwebview');
  const isPWA = window.matchMedia('(display-mode: standalone)').matches ||
                window.navigator.standalone === true;

  // Bloqueia em QUALQUER dispositivo/navegador Apple
  if (isIOS || isMacBrowser) return true;

  // Bloqueia WebView e PWA (Android e outros)
  return isWebView || isPWA;
};
// ========== FIM ==========

const SeasonalOverlay = () => {
  // Escolhe o tema automaticamente (prioridade: App QR Code > Fecha Mês > Nada)
  const theme = getThemeAtivo();
  const [showModal, setShowModal] = useState(false);
  const [showEmoji, setShowEmoji] = useState(false);
  const [emojiPosition, setEmojiPosition] = useState({});
  const [currentEmoji, setCurrentEmoji] = useState({});
  const [currentMessage, setCurrentMessage] = useState('');

  // Verifica se está no app (para não mostrar nada)
  const isApp = isRunningInApp();

  // Se estiver no app, NÃO RENDERIZA NADA
  if (isApp) {
    return null;
  }

  // Se não tiver tema ativo, NÃO RENDERIZA NADA
  if (!theme || !theme.ativo) return null;

  // Verifica se é dia especial (apenas para temas que têm essa propriedade)
  const hoje = new Date().toISOString().split('T')[0];
  const hasDiaEspecial = theme.diaSaoJoao || theme.diaMaes || theme.diaPascoa;
  const isDiaEspecial = hasDiaEspecial && (hoje === (theme.diaSaoJoao?.data || theme.diaMaes?.data || theme.diaPascoa?.data));

  // Pega a cor de destaque se for dia especial
  const getCorDestaque = () => {
    if (theme.diaSaoJoao && isDiaEspecial) return theme.diaSaoJoao.corDestaque;
    if (theme.diaMaes && isDiaEspecial) return theme.diaMaes.corDestaque;
    if (theme.diaPascoa && isDiaEspecial) return theme.diaPascoa.corDestaque;
    return null;
  };

  // Pega a mensagem especial se for dia especial
  const getMensagemEspecial = () => {
    if (theme.diaSaoJoao && isDiaEspecial) return theme.diaSaoJoao.mensagemEspecial;
    if (theme.diaMaes && isDiaEspecial) return theme.diaMaes.mensagemEspecial;
    if (theme.diaPascoa && isDiaEspecial) return theme.diaPascoa.mensagemEspecial;
    return null;
  };

  // Pega a oferta especial se for dia especial
  const getOfertaEspecial = () => {
    if (theme.diaSaoJoao && isDiaEspecial) return theme.diaSaoJoao.ofertaEspecial;
    if (theme.diaMaes && isDiaEspecial) return theme.diaMaes.ofertaEspecial;
    if (theme.diaPascoa && isDiaEspecial) return theme.diaPascoa.ofertaEspecial;
    return null;
  };

  const corDestaqueEspecial = getCorDestaque();
  const mensagemEspecial = getMensagemEspecial();
  const ofertaEspecial = getOfertaEspecial();

  // Define a cor principal do tema
  const corPrincipal = theme.cores.vermelho || theme.cores.rosa || theme.cores.verdeEscuro || theme.cores.roxo;

  // Link do iOS (fallback para o link Android caso não exista)
  const linkIOS = theme.modal.appLinkIOS || theme.modal.appLink;

  // Controla modal
  useEffect(() => {
    const today = new Date().toDateString();
    const lastShown = localStorage.getItem('modalLastShown');

    if (lastShown !== today) {
      setShowModal(true);
      localStorage.setItem('modalLastShown', today);
    }
  }, []);

  // Controla emoji aleatório (APENAS MENSAGENS NORMAIS, SEM A ESPECIAL)
  useEffect(() => {
    const showRandomEmoji = () => {
      // Escolhe um emoji aleatório
      const randomEmoji = theme.emojis[
        Math.floor(Math.random() * theme.emojis.length)
      ];
      setCurrentEmoji(randomEmoji);

      // Escolhe uma mensagem aleatória NORMAL (sem a mensagem especial)
      const randomMessage = theme.mensagens[
        Math.floor(Math.random() * theme.mensagens.length)
      ];
      setCurrentMessage(randomMessage);

      // Posições possíveis (sempre nos cantos/bordas)
      const positions = [
        // Cantos superiores
        { top: '30px', left: '30px' },
        { top: '30px', right: '30px' },

        // Cantos inferiores (acima do chat e outros elementos)
        { bottom: '80px', left: '30px' },
        { bottom: '130px', right: '30px' },

        // Laterais (meio da tela)
        { top: '40%', left: '25px' },
        { top: '40%', right: '25px' },

        // Topo (próximo ao centro mas não no meio exato)
        { top: '30px', left: '45%' },
        { top: '30px', right: '45%' }
      ];

      // Escolhe posição aleatória
      const randomPosition = positions[
        Math.floor(Math.random() * positions.length)
      ];
      setEmojiPosition(randomPosition);

      // Mostra o emoji
      setShowEmoji(true);

      // Esconde após 5 segundos
      setTimeout(() => {
        setShowEmoji(false);
      }, theme.config.duracao);
    };

    // Mostra primeiro emoji após 2 segundos
    const initialTimer = setTimeout(() => {
      showRandomEmoji();
    }, 2000);

    // Configura intervalo (a cada 15 segundos)
    const interval = setInterval(() => {
      showRandomEmoji();
    }, theme.config.intervalo);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [theme]);

  return (
    <>
      {/* MODAL DE BOAS-VINDAS COM QR CODE */}
      {showModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10000,
          animation: 'fadeIn 0.5s ease'
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '20px',
            padding: '30px',
            maxWidth: '500px',
            width: '90%',
            textAlign: 'center',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.3)',
            position: 'relative',
            animation: 'slideUp 0.6s ease'
          }}>
            {/* TÍTULO */}
            <h2 style={{
              color: isDiaEspecial && corDestaqueEspecial ? corDestaqueEspecial : corPrincipal,
              fontSize: '28px',
              marginBottom: '10px',
              fontWeight: '600'
            }}>
              {isDiaEspecial ? `🔥 ${mensagemEspecial?.split('!')[0]}! 🔥` : theme.modal.titulo}
            </h2>

            {/* MENSAGEM */}
            <p style={{
              fontSize: '18px',
              color: '#333',
              marginBottom: '15px',
              lineHeight: '1.4'
            }}>
              {isDiaEspecial ? mensagemEspecial : theme.modal.mensagem}
            </p>

            {/* QR CODE - Centralizado com SELOS CLICÁVEIS */}
            {theme.modal.qrCodeImage && (
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                margin: '20px 0'
              }}>
                <div style={{
                  padding: '12px',
                  backgroundColor: '#f8f9fa',
                  borderRadius: '16px',
                  width: '100%',
                  maxWidth: '340px',
                  boxSizing: 'border-box'
                }}>
                  <img
                    src={theme.modal.qrCodeImage}
                    alt="QR Code App PMG"
                    className="qr-code-image"
                    style={{
                      width: '100%',
                      height: 'auto',
                      aspectRatio: '4 / 3',
                      objectFit: 'contain',
                      borderRadius: '12px',
                      border: '4px solid #e9ecef',
                      backgroundColor: 'white',
                      display: 'block'
                    }}
                  />
                </div>

                {/* SELOS DAS LOJAS - AMBOS CLICÁVEIS */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: '16px',
                  marginTop: '16px',
                  flexWrap: 'wrap'
                }}>
                  {/* Google Play - Disponível */}
                  {theme.modal.googlePlayImage && (
                    <a
                      href={theme.modal.appLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Baixar na Google Play"
                    >
                      <img
                        src={theme.modal.googlePlayImage}
                        alt="Disponível na Google Play"
                        className="store-badge"
                        style={{
                          height: '55px',
                          width: 'auto',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          display: 'block'
                        }}
                      />
                    </a>
                  )}

                  {/* App Store - Disponível */}
                  {theme.modal.appStoreImage && (
                    <a
                      href={linkIOS}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Baixar na App Store"
                    >
                      <img
                        src={theme.modal.appStoreImage}
                        alt="Disponível na App Store"
                        className="store-badge"
                        style={{
                          height: '55px',
                          width: 'auto',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          display: 'block'
                        }}
                      />
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* SUBTÍTULO / OFERTA */}
            <p style={{
              fontSize: '14px',
              color: '#666',
              marginBottom: '25px',
              fontStyle: 'italic',
              whiteSpace: 'pre-line'
            }}>
              {isDiaEspecial ? ofertaEspecial : theme.modal.subtitulo}
            </p>

            <button
              onClick={() => setShowModal(false)}
              style={{
                backgroundColor: isDiaEspecial && corDestaqueEspecial ? corDestaqueEspecial : corPrincipal,
                color: 'white',
                border: 'none',
                padding: '12px 30px',
                borderRadius: '25px',
                fontSize: '16px',
                fontWeight: '500',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              onMouseOver={(e) => {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 6px 20px rgba(0, 0, 0, 0.2)';
              }}
              onMouseOut={(e) => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = 'none';
              }}
            >
              {theme.modal.botao}
            </button>

            {/* Emoji decorativo no modal */}
            <div style={{
              position: 'absolute',
              top: '-25px',
              left: '50%',
              transform: 'translateX(-50%)',
              fontSize: '50px',
              animation: 'bounce 3s infinite'
            }}>
              {isDiaEspecial ? '🎉' : theme.modal.emojiDecorativo || theme.emojis[0]?.emoji || '📱'}
            </div>
          </div>
        </div>
      )}

      {/* EMOJI FLUTUANTE ALEATÓRIO */}
      {showEmoji && currentEmoji.emoji && (
        <div
          style={{
            position: 'fixed',
            ...emojiPosition,
            zIndex: 9998,
            pointerEvents: 'none',
            animation: 'emojiFloat 5s ease-out'
          }}
        >
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '8px'
          }}>
            {/* Emoji temático */}
            <div style={{
              fontSize: theme.config.tamanho,
              animation: 'emojiBounce 2s ease-in-out infinite',
              filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.2))',
              cursor: 'default'
            }}>
              {currentEmoji.emoji}
            </div>

            {/* Balão de mensagem */}
            {currentMessage && (
              <div style={{
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                color: corPrincipal,
                padding: '8px 12px',
                borderRadius: '12px',
                fontSize: '12px',
                fontWeight: '500',
                whiteSpace: 'nowrap',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                position: 'relative',
                animation: 'messageFloat 5s ease-out',
                maxWidth: '160px',
                textAlign: 'center',
                border: `1px solid ${corPrincipal}20`
              }}>
                {currentMessage}

                {/* Ponta do balão */}
                <div style={{
                  position: 'absolute',
                  bottom: '-6px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: '0',
                  height: '0',
                  borderLeft: '6px solid transparent',
                  borderRight: '6px solid transparent',
                  borderTop: `6px solid rgba(255, 255, 255, 0.95)`
                }} />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Estilos de animação */}
      <style jsx global>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(50px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes emojiFloat {
          0% {
            opacity: 0;
            transform: translateY(20px) scale(0.8);
          }
          20% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
          80% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
          100% {
            opacity: 0;
            transform: translateY(-20px) scale(0.8);
          }
        }

        @keyframes emojiBounce {
          0%, 100% {
            transform: translateY(0) rotate(0deg);
          }
          25% {
            transform: translateY(-5px) rotate(-5deg);
          }
          50% {
            transform: translateY(-10px);
          }
          75% {
            transform: translateY(-5px) rotate(5deg);
          }
        }

        @keyframes bounce {
          0%, 100% {
            transform: translateX(-50%) translateY(0);
          }
          50% {
            transform: translateX(-50%) translateY(-10px);
          }
        }

        @keyframes messageFloat {
          0% {
            opacity: 0;
            transform: translateY(10px) scale(0.9);
          }
          20% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
          80% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
          100% {
            opacity: 0;
            transform: translateY(-10px) scale(0.9);
          }
        }

        /* Responsividade */
        @media (max-width: 768px) {
          .emoji-floating {
            font-size: 28px !important;
          }

          .emoji-message {
            font-size: 11px !important;
            max-width: 130px !important;
            padding: 6px 10px !important;
          }

          .modal-content {
            padding: 20px !important;
          }

          .modal-title {
            font-size: 24px !important;
          }

          .qr-code-image {
            /* Sem largura/altura fixa: mantém proporção 4:3 */
          }

          .store-badge {
            height: 45px !important;
          }
        }

        @media (max-width: 480px) {
          .emoji-floating {
            font-size: 24px !important;
          }

          .emoji-message {
            font-size: 10px !important;
            max-width: 110px !important;
            white-space: normal !important;
          }

          .qr-code-image {
            /* Sem largura/altura fixa: mantém proporção 4:3 */
          }

          .store-badge {
            height: 38px !important;
          }
        }
      `}</style>
    </>
  );
};

export default SeasonalOverlay;
