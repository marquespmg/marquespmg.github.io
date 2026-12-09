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

  if (carregando) {
    return <div style={{ textAlign: 'center', padding: '50px' }}>Validando link...</div>;
  }

  if (erro) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <h2>Link inválido</h2>
        <p>{erro}</p>
        <a href="/">Voltar para o site</a>
      </div>
    );
  }

  if (!sessaoValida) {
    return null; // ou uma mensagem de erro
  }

  // Renderiza o formulário normal de nova senha
  return (
    <div style={{ maxWidth: '400px', margin: '50px auto', padding: '20px' }}>
      <h2>Redefinir Senha</h2>
      {mensagem && <p style={{ color: 'green' }}>{mensagem}</p>}
      {erro && <p style={{ color: 'red' }}>{erro}</p>}
      <form onSubmit={handleSubmit}>
        <div>
          <label>Nova senha</label>
          <input type="password" value={novaSenha} onChange={(e) => setNovaSenha(e.target.value)} required />
        </div>
        <div>
          <label>Confirme a nova senha</label>
          <input type="password" value={confirmarSenha} onChange={(e) => setConfirmarSenha(e.target.value)} required />
        </div>
        <button type="submit" disabled={carregando}>Redefinir</button>
      </form>
    </div>
  );
}
