import Link from 'next/link';
import Head from 'next/head';

export default function NotFound() {
  return (
    <>
      <Head>
        <title>404 — Página não encontrada | Marques Vendas PMG</title>
        <meta name="description" content="A página que você procura não existe ou foi movida. Volte à home da Marques Vendas PMG." />
        <meta name="robots" content="noindex, follow" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <link rel="icon" href="https://i.imgur.com/pBH5WpZ.png" />
      </Head>

      <main className="nf-main">
        {/* Imagem responsiva: celular → 404-pmgcelular.png | desktop → 404-pmg.png */}
        <picture className="nf-picture">
          <source media="(max-width: 768px)" srcSet="/404-pmgcelular.png" />
          <img
            src="/404-pmg.png"
            alt="Ops! Página não encontrada — Marques Vendas PMG"
            className="nf-bg"
            loading="eager"
          />
        </picture>

        {/* Gradiente na base para legibilidade */}
        <div className="nf-overlay" aria-hidden />

        {/* Conteúdo flutuante */}
        <div className="nf-content">
          <p className="nf-text">
            O link que você acessou não existe mais ou foi movido.
          </p>
          <Link href="/" passHref legacyBehavior>
            <a className="nf-btn">← Voltar para a Home</a>
          </Link>
        </div>
      </main>

      <style jsx>{`
        .nf-main {
          position: relative;
          width: 100vw;
          height: 100vh;
          height: 100dvh;
          overflow: hidden;
          background: #eef5f8;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;
        }

        /* Wrapper da imagem ocupa a tela toda */
        .nf-picture {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          display: block;
        }

        /* Imagem cobrindo toda a tela */
        .nf-bg {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
          display: block;
          animation: nfZoomIn 1.1s cubic-bezier(0.4, 0, 0.2, 1) both;
        }

        /* Gradiente sutil na base (desktop) */
        .nf-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            to bottom,
            rgba(255, 255, 255, 0) 55%,
            rgba(238, 245, 248, 0.55) 78%,
            rgba(238, 245, 248, 0.92) 100%
          );
          pointer-events: none;
          z-index: 1;
        }

        /* Conteúdo flutuante */
        .nf-content {
          position: absolute;
          left: 50%;
          bottom: clamp(18px, 4vh, 42px);
          transform: translateX(-50%);
          z-index: 2;
          text-align: center;
          padding: 0 16px;
          width: 100%;
          max-width: 520px;
          animation: nfFadeUp 0.7s ease 0.35s both;
        }

        .nf-text {
          font-size: 0.95rem;
          color: #374151;
          line-height: 1.5;
          margin: 0 auto 14px;
          max-width: 380px;
          font-weight: 500;
        }

        .nf-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 14px 30px;
          border-radius: 999px;
          background: #095400;
          color: #ffffff;
          font-size: 0.95rem;
          font-weight: 700;
          text-decoration: none;
          box-shadow: 0 8px 22px rgba(9, 84, 0, 0.35);
          transition: transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
        }
        .nf-btn:hover {
          background: #063d00;
          transform: translateY(-2px);
          box-shadow: 0 12px 28px rgba(9, 84, 0, 0.45);
        }
        .nf-btn:active {
          transform: translateY(0);
        }

        /* Animações */
        @keyframes nfZoomIn {
          from { opacity: 0; transform: scale(1.06); }
          to   { opacity: 1; transform: scale(1); }
        }
        @keyframes nfFadeUp {
          from { opacity: 0; transform: translate(-50%, 14px); }
          to   { opacity: 1; transform: translate(-50%, 0); }
        }

        /* ========== CELULAR (até 768px) ========== */
        @media (max-width: 768px) {
          /* A arte mobile é vertical: usamos contain para mostrar tudo,
             ancorada no topo/centro para não esconder o entregador */
          .nf-bg {
            object-fit: contain;
            object-position: center top;
          }

          /* Gradiente mais forte na base — garante leitura do botão */
          .nf-overlay {
            background: linear-gradient(
              to bottom,
              rgba(238, 245, 248, 0) 45%,
              rgba(238, 245, 248, 0.55) 65%,
              rgba(238, 245, 248, 0.95) 100%
            );
          }

          .nf-content {
            bottom: clamp(14px, 3.5vh, 30px);
            max-width: 100%;
            padding: 0 20px;
          }

          .nf-text {
            font-size: 0.88rem;
            margin-bottom: 12px;
            max-width: 300px;
          }

          .nf-btn {
            padding: 14px 28px;
            font-size: 0.92rem;
            width: auto;
            min-width: 220px;
          }
        }

        /* Telas muito pequenas (iPhone SE etc.) */
        @media (max-width: 380px) {
          .nf-text {
            font-size: 0.82rem;
            max-width: 260px;
          }
          .nf-btn {
            padding: 13px 24px;
            font-size: 0.88rem;
            min-width: 200px;
          }
        }

        /* Acessibilidade */
        @media (prefers-reduced-motion: reduce) {
          .nf-bg, .nf-content {
            animation: none !important;
          }
        }
      `}</style>
    </>
  );
}