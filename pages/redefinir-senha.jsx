// pages/redefinir-senha.jsx
import { useState } from 'react';
import { useRouter } from 'next/router';
import { supabase } from '../lib/supabaseClient';

export default function RedefinirSenha() {
  const router = useRouter();
  const { status } = router.query;

  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [mensagem, setMensagem] = useState(null);
  const [erro, setErro] = useState(null);

  // Se a API redirecionou com erro (token inválido/expirado)
  if (status === 'error') {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <div style={{ fontSize: '60px', marginBottom: '10px' }}>❌</div>
          <h1 style={{ color: '#cc0000', fontSize: '24px', marginBottom: '15px' }}>
            Link inválido ou expirado
          </h1>
          <p style={{ color: '#444', fontSize: '16px', lineHeight: '1.5', marginBottom: '25px' }}>
            O link de redefinição de senha não é mais válido. Por favor, solicite um novo link na página de login.
          </p>
          <a href="/" style={styles.botao}>
            Voltar para o site
          </a>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro(null);
    setMensagem(null);

    if (novaSenha.length < 6) {
      setErro('A nova senha deve ter pelo menos 6 caracteres.');
      return;
    }

    if (novaSenha !== confirmarSenha) {
      setErro('As senhas não coincidem.');
      return;
    }

    setCarregando(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password: novaSenha,
      });

      if (error) {
        setErro('Não foi possível redefinir a senha: ' + error.message);
      } else {
        setMensagem('Senha redefinida com sucesso! Redirecionando para o login...');
        setTimeout(() => {
          router.push('/');
        }, 3000);
      }
    } catch (err) {
      setErro('Erro inesperado. Tente novamente.');
      console.error(err);
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={{ color: '#095400', fontSize: '24px', marginBottom: '15px' }}>
          Redefinir Senha
        </h1>
        <p style={{ color: '#444', fontSize: '16px', lineHeight: '1.5', marginBottom: '25px' }}>
          Digite sua nova senha abaixo. Você não precisa informar a senha antiga.
        </p>

        {erro && (
          <div style={{ backgroundColor: '#ffe6e6', color: '#cc0000', padding: '12px', borderRadius: '5px', marginBottom: '20px', fontSize: '14px' }}>
            {erro}
          </div>
        )}

        {mensagem && (
          <div style={{ backgroundColor: '#e6ffe6', color: '#095400', padding: '12px', borderRadius: '5px', marginBottom: '20px', fontSize: '14px' }}>
            {mensagem}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '15px', textAlign: 'left' }}>
            <label style={{ display: 'block', marginBottom: '5px', color: '#444', fontSize: '14px', fontWeight: 'bold' }}>
              Nova senha
            </label>
            <input
              type="password"
              value={novaSenha}
              onChange={(e) => setNovaSenha(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              required
              style={styles.input}
            />
          </div>

          <div style={{ marginBottom: '25px', textAlign: 'left' }}>
            <label style={{ display: 'block', marginBottom: '5px', color: '#444', fontSize: '14px', fontWeight: 'bold' }}>
              Confirme a nova senha
            </label>
            <input
              type="password"
              value={confirmarSenha}
              onChange={(e) => setConfirmarSenha(e.target.value)}
              placeholder="Digite novamente"
              required
              style={styles.input}
            />
          </div>

          <button
            type="submit"
            disabled={carregando}
            style={{
              ...styles.botao,
              opacity: carregando ? 0.6 : 1,
              cursor: carregando ? 'not-allowed' : 'pointer',
              width: '100%',
              border: 'none',
            }}
          >
            {carregando ? 'Redefinindo...' : 'Redefinir Senha'}
          </button>
        </form>

        <p style={{ marginTop: '20px', fontSize: '13px', color: '#777' }}>
          <a href="/" style={{ color: '#095400' }}>Voltar para o site</a>
        </p>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    fontFamily: 'Arial, sans-serif',
    padding: '20px',
    boxSizing: 'border-box',
    backgroundColor: '#f8f8f8',
  },
  card: {
    textAlign: 'center',
    maxWidth: '500px',
    width: '100%',
    background: '#ffffff',
    padding: '40px 30px',
    borderRadius: '8px',
    boxShadow: '0px 4px 12px rgba(0,0,0,0.1)',
    borderTop: '5px solid #095400',
  },
  input: {
    width: '100%',
    padding: '12px',
    fontSize: '16px',
    border: '1px solid #ddd',
    borderRadius: '5px',
    boxSizing: 'border-box',
    outline: 'none',
  },
  botao: {
    display: 'inline-block',
    backgroundColor: '#095400',
    color: '#ffffff',
    padding: '14px 24px',
    borderRadius: '5px',
    textDecoration: 'none',
    fontWeight: 'bold',
    fontSize: '16px',
    textAlign: 'center',
  },
};