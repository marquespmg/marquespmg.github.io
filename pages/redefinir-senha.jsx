// pages/redefinir-senha.jsx
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { supabase } from '../lib/supabaseClient';

export default function RedefinirSenha() {
  const router = useRouter();
  const { token_hash, type } = router.query;

  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [sessaoValida, setSessaoValida] = useState(false);
  const [erro, setErro] = useState(null);
  const [mensagem, setMensagem] = useState(null);

  // Valida o token assim que a página carrega, criando a sessão no navegador
  useEffect(() => {
    if (!router.isReady) return;

    const validarToken = async () => {
      if (!token_hash || type !== 'recovery') {
        setErro('Link inválido ou expirado.');
        setCarregando(false);
        return;
      }

      try {
        const { error } = await supabase.auth.verifyOtp({
          token_hash,
          type: 'recovery',
        });

        if (error) throw error;

        setSessaoValida(true);
      } catch (err) {
        setErro('Não foi possível validar o link: ' + err.message);
      } finally {
        setCarregando(false);
      }
    };

    validarToken();
  }, [router.isReady, token_hash, type]);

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
      const { error } = await supabase.auth.updateUser({ password: novaSenha });
      if (error) throw error;
      setMensagem('Senha redefinida com sucesso! Redirecionando para o login...');
      setTimeout(() => router.push('/'), 3000);
    } catch (err) {
      setErro('Erro ao redefinir: ' + err.message);
    } finally {
      setCarregando(false);
    }
  };

  // Tela de carregamento (validando o token)
  if (carregando && !sessaoValida && !erro) {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <div style={{ fontSize: '60px', marginBottom: '10px' }}>⏳</div>
          <h1 style={{ color: '#095400', fontSize: '22px', marginBottom: '15px' }}>
            Validando seu link...
          </h1>
          <p style={{ color: '#444', fontSize: '16px' }}>Aguarde um instante.</p>
        </div>
      </div>
    );
  }

  // Tela de erro (link inválido/expirado)
  if (erro && !sessaoValida) {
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

  // Formulário de redefinição (token válido)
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
          <div style={styles.mensagemErro}>{erro}</div>
        )}

        {mensagem && (
          <div style={styles.mensagemSucesso}>{mensagem}</div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '15px', textAlign: 'left' }}>
            <label style={styles.label}>Nova senha</label>
            <input
              type="password"
              value={novaSenha}
              onChange={(e) => setNovaSenha(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              required
              style={styles.input}
              onFocus={(e) => {
                e.target.style.borderColor = '#095400';
                e.target.style.backgroundColor = '#fff';
                e.target.style.boxShadow = '0 0 0 4px rgba(9, 84, 0, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#e0e0e0';
                e.target.style.backgroundColor = '#fafafa';
                e.target.style.boxShadow = 'none';
              }}
            />
          </div>

          <div style={{ marginBottom: '25px', textAlign: 'left' }}>
            <label style={styles.label}>Confirme a nova senha</label>
            <input
              type="password"
              value={confirmarSenha}
              onChange={(e) => setConfirmarSenha(e.target.value)}
              placeholder="Digite novamente"
              required
              style={styles.input}
              onFocus={(e) => {
                e.target.style.borderColor = '#095400';
                e.target.style.backgroundColor = '#fff';
                e.target.style.boxShadow = '0 0 0 4px rgba(9, 84, 0, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#e0e0e0';
                e.target.style.backgroundColor = '#fafafa';
                e.target.style.boxShadow = 'none';
              }}
            />
          </div>

          <button
            type="submit"
            disabled={carregando}
            style={{
              ...styles.botao,
              width: '100%',
              border: 'none',
              opacity: carregando ? 0.6 : 1,
              cursor: carregando ? 'not-allowed' : 'pointer',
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
    padding: '14px 16px',
    fontSize: '15px',
    border: '2px solid #e0e0e0',
    borderRadius: '10px',
    boxSizing: 'border-box',
    outline: 'none',
    backgroundColor: '#fafafa',
    color: '#333',
    transition: 'all 0.2s ease',
  },
  label: {
    display: 'block',
    fontWeight: '600',
    color: '#333',
    marginBottom: '6px',
    fontSize: '13px',
    letterSpacing: '0.2px',
  },
  botao: {
    display: 'inline-block',
    backgroundColor: '#095400',
    color: '#ffffff',
    padding: '15px 24px',
    borderRadius: '10px',
    textDecoration: 'none',
    fontWeight: '700',
    fontSize: '16px',
    textAlign: 'center',
    boxShadow: '0 4px 12px rgba(9, 84, 0, 0.25)',
    transition: 'all 0.25s ease',
  },
  mensagemErro: {
    backgroundColor: '#FFEBEE',
    border: '1px solid #FFCDD2',
    color: '#C62828',
    padding: '12px 15px',
    borderRadius: '10px',
    fontSize: '14px',
    marginBottom: '20px',
    fontWeight: '500',
  },
  mensagemSucesso: {
    backgroundColor: '#E8F5E9',
    border: '1px solid #A5D6A7',
    color: '#095400',
    padding: '12px 15px',
    borderRadius: '10px',
    fontSize: '14px',
    marginBottom: '20px',
    fontWeight: '500',
  },
};
