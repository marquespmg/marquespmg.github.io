// pages/confirmar-email.jsx
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

const ConfirmarEmail = () => {
  const router = useRouter();
  const [status, setStatus] = useState(null);

  useEffect(() => {
    if (!router.isReady) return;
    const { status } = router.query;
    if (status === 'success') {
      setStatus('success');
    } else {
      setStatus('error');
    }
  }, [router.isReady, router.query]);

  if (status === null) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', fontFamily: 'Arial, sans-serif' }}>
        <div>Carregando...</div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', fontFamily: 'Arial, sans-serif', padding: '20px', boxSizing: 'border-box', background: '#f8f8f8' }}>
      <div style={{ textAlign: 'center', maxWidth: '560px', width: '100%', background: '#ffffff', padding: '40px 30px', borderRadius: '8px', boxShadow: '0px 4px 12px rgba(0,0,0,0.1)', borderTop: '5px solid #095400' }}>
        {status === 'success' ? (
          <>
            <div style={{ fontSize: '60px', marginBottom: '10px' }}>✅</div>
            <h1 style={{ color: '#095400', fontSize: '24px', marginBottom: '15px' }}>E-mail confirmado com sucesso!</h1>
            <p style={{ color: '#444', fontSize: '16px', lineHeight: '1.5', marginBottom: '10px' }}>
              Sua conta na <strong>Marques Vendas PMG</strong> está ativa. Agora você já pode fazer login e acessar os preços.
            </p>

            {/* Bloco de orientação: como finalizar o pedido */}
            <div style={{ textAlign: 'left', background: '#f4f9f3', borderLeft: '4px solid #095400', padding: '15px 18px', margin: '20px 0', borderRadius: '4px' }}>
              <p style={{ margin: '0 0 10px', fontSize: '15px', color: '#095400', fontWeight: 'bold' }}>
                Como finalizar seu pedido (é simples!):
              </p>
              <p style={{ margin: '6px 0', fontSize: '15px', color: '#444', lineHeight: '1.5' }}>1️⃣ Navegue pelo site e escolha os produtos.</p>
              <p style={{ margin: '6px 0', fontSize: '15px', color: '#444', lineHeight: '1.5' }}>2️⃣ Clique em <strong>“Adicionar ao Carrinho”</strong>.</p>
              <p style={{ margin: '6px 0', fontSize: '15px', color: '#444', lineHeight: '1.5' }}>3️⃣ Quando terminar, clique em <strong>“Finalizar Pedido”</strong>.</p>
              <p style={{ margin: '6px 0', fontSize: '15px', color: '#444', lineHeight: '1.5' }}>4️⃣ O site gera uma mensagem automática com o resumo do seu pedido e abre no <strong>WhatsApp</strong>.</p>
              <p style={{ margin: '6px 0', fontSize: '15px', color: '#444', lineHeight: '1.5' }}>5️⃣ É só enviar que eu dou continuidade ao atendimento e combino a entrega com você.</p>
              <p style={{ margin: '10px 0 0', fontSize: '15px', color: '#444', lineHeight: '1.5' }}>💳 <strong>Pagamento na entrega:</strong> crédito, débito ou dinheiro.</p>
            </div>

            <p style={{ fontSize: '14px', color: '#666', lineHeight: '1.5', marginBottom: '25px' }}>
              💡 Dica: antes de finalizar, você pode verificar o <strong>CEP</strong> no site para saber o dia de entrega na sua região.
            </p>

            {/* Botão ajustado: agora leva para /produtos (tela de login) */}
            <a href="/produtos" style={{ display: 'inline-block', backgroundColor: '#095400', color: '#ffffff', padding: '14px 24px', borderRadius: '5px', textDecoration: 'none', fontWeight: 'bold', fontSize: '16px' }}>
              Ir para os Produtos
            </a>
          </>
        ) : (
          <>
            <div style={{ fontSize: '60px', marginBottom: '10px' }}>❌</div>
            <h1 style={{ color: '#cc0000', fontSize: '24px', marginBottom: '15px' }}>Falha na confirmação</h1>
            <p style={{ color: '#444', fontSize: '16px', lineHeight: '1.5', marginBottom: '15px' }}>
              O link de confirmação pode estar expirado ou inválido. Por favor, tente fazer o cadastro novamente.
            </p>
            <p style={{ color: '#666', fontSize: '14px', lineHeight: '1.5', marginBottom: '25px' }}>
              Se o problema continuar, entre em contato pelo WhatsApp que eu te ajudo a ativar sua conta.
            </p>
            <a href="/" style={{ display: 'inline-block', backgroundColor: '#095400', color: '#ffffff', padding: '14px 24px', borderRadius: '5px', textDecoration: 'none', fontWeight: 'bold', fontSize: '16px' }}>
              Voltar para o site
            </a>
          </>
        )}
      </div>
    </div>
  );
};

export default ConfirmarEmail;
