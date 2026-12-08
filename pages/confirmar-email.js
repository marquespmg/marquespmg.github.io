// pages/confirmar-email.jsx (ou onde estava sua página)
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

const ConfirmarEmail = () => {
  const router = useRouter();
  const [status, setStatus] = useState(null);

  useEffect(() => {
    // Só executa quando o router estiver pronto
    if (!router.isReady) return;

    const { status } = router.query;

    if (status === 'success') {
      setStatus('success');
    } else if (status === 'error') {
      setStatus('error');
    } else {
      // Se acessar a página sem parâmetro, trata como erro
      setStatus('error');
    }
  }, [router.isReady, router.query]);

  // Enquanto o status não é definido, mostra um loading simples
  if (status === null) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontFamily: 'Arial, sans-serif'
      }}>
        <div>Carregando...</div>
      </div>
    );
  }

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      height: '100vh',
      fontFamily: 'Arial, sans-serif',
      padding: '20px',
      boxSizing: 'border-box'
    }}>
      <div style={{
        textAlign: 'center',
        maxWidth: '500px',
        width: '100%',
        background: '#ffffff',
        padding: '40px 30px',
        borderRadius: '8px',
        boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.1)',
        borderTop: '5px solid #095400'
      }}>
        {status === 'success' ? (
          <>
            <div style={{ fontSize: '60px', marginBottom: '10px' }}>✅</div>
            <h1 style={{ color: '#095400', fontSize: '24px', marginBottom: '15px' }}>
              E-mail confirmado com sucesso!
            </h1>
            <p style={{ color: '#444', fontSize: '16px', lineHeight: '1.5', marginBottom: '25px' }}>
              Sua conta na <strong>Marques Vendas PMG</strong> está ativa.
              Agora você já pode fazer login e acessar os preços.
            </p>
            <a
              href="/"
              style={{
                display: 'inline-block',
                backgroundColor: '#095400',
                color: '#ffffff',
                padding: '14px 24px',
                borderRadius: '5px',
                textDecoration: 'none',
                fontWeight: 'bold',
                fontSize: '16px'
              }}
            >
              Ir para o site
            </a>
          </>
        ) : (
          <>
            <div style={{ fontSize: '60px', marginBottom: '10px' }}>❌</div>
            <h1 style={{ color: '#cc0000', fontSize: '24px', marginBottom: '15px' }}>
              Falha na confirmação
            </h1>
            <p style={{ color: '#444', fontSize: '16px', lineHeight: '1.5', marginBottom: '25px' }}>
              O link de confirmação pode estar expirado ou inválido.
              Por favor, tente fazer o cadastro novamente ou entre em contato conosco.
            </p>
            <a
              href="/"
              style={{
                display: 'inline-block',
                backgroundColor: '#095400',
                color: '#ffffff',
                padding: '14px 24px',
                borderRadius: '5px',
                textDecoration: 'none',
                fontWeight: 'bold',
                fontSize: '16px'
              }}
            >
              Voltar para o site
            </a>
          </>
        )}
      </div>
    </div>
  );
};

export default ConfirmarEmail;
