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
  const isIPhone = /iphone|ipod/.test(ua);
  const isIPad = /ipad/.test(ua) || (platform === 'macintel' && navigator.maxTouchPoints > 1);
  const isMac = /macintosh|mac os x/.test(ua) && !isIPad;

  const isIOS = isIPhone || isIPad;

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

  if (isIOS || isMacBrowser) return true;

  return isWebView || isPWA;
};
// ========== FIM ==========

const SeasonalOverlay = () => {
  // Escolhe o tema automaticamente (prioridade: App QR Code > Fecha Mês > Nada)
  const theme = getThemeAtivo();
  const [showModal, setShowModal] = useState(false);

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

  // Controla modal (com delay de 30 segundos para não bloquear o carregamento)
  useEffect(() => {
    const today = new Date().toDateString();
    const lastShown = localStorage.getItem('modalLastShown');

    if (lastShown !== today) {
      // Espera 30 segundos antes de mostrar o modal
      // (dá tempo do thread principal ficar livre, do usuário ver a página e do Googlebot indexar)
      const timer = setTimeout(() => {
        setShowModal(true);
        localStorage.setItem('modalLastShown', today);
      }, 30000); // 30 segundos

      return () => clearTimeout(timer);
    }
  }, []);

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
            animation: 'slideUp 0.6s ease',
            willChange: 'transform, opacity'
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

        @keyframes bounce {
          0%, 100% {
            transform: translateX(-50%) translateY(0);
          }
          50% {
            transform: translateX(-50%) translateY(-10px);
          }
        }

        /* Responsividade */
        @media (max-width: 768px) {
          .modal-content {
            padding: 20px !important;
          }

          .modal-title {
            font-size: 24px !important;
          }

          .store-badge {
            height: 45px !important;
          }
        }

        @media (max-width: 480px) {
          .store-badge {
            height: 38px !important;
          }
        }
      `}</style>
    </>
  );
};

export default SeasonalOverlay;
