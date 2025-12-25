import { useState, useEffect } from 'react';
import Head from 'next/head';
import axios from 'axios';

export default function GeradorVideos() {
  // Estados
  const [acessoPermitido, setAcessoPermitido] = useState(false);
  const [senha, setSenha] = useState('');
  const [prompt, setPrompt] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [historico, setHistorico] = useState([]);
  const [status, setStatus] = useState('');
  const [progresso, setProgresso] = useState(0);
  
  // Configurações da API
  const API_KEY = 'SG_13b69a0948098673';
  const API_URL = 'https://api.segmind.com/v1/hunyuan-video';

  // Verificar senha
  const verificarSenha = () => {
    if (senha === "PMG@2024") {
      setAcessoPermitido(true);
      // Carregar histórico do localStorage
      if (typeof window !== 'undefined') {
        const historicoSalvo = JSON.parse(localStorage.getItem('pmgVideoHistory')) || [];
        setHistorico(historicoSalvo);
      }
    } else {
      alert("Senha incorreta!");
    }
  };

  // Carregar histórico
  useEffect(() => {
    if (acessoPermitido && typeof window !== 'undefined') {
      const historicoSalvo = JSON.parse(localStorage.getItem('pmgVideoHistory')) || [];
      setHistorico(historicoSalvo);
    }
  }, [acessoPermitido]);

  // Salvar no histórico
  const salvarNoHistorico = (texto, url) => {
    const novoHistorico = [{
      texto: texto,
      url: url,
      data: new Date().toISOString()
    }, ...historico.slice(0, 4)]; // Manter apenas os 5 mais recentes
    
    setHistorico(novoHistorico);
    
    if (typeof window !== 'undefined') {
      localStorage.setItem('pmgVideoHistory', JSON.stringify(novoHistorico));
    }
  };

  // Gerar vídeo usando a API da Segmind
  const gerarVideo = async () => {
    if (!prompt.trim()) {
      alert('Por favor, digite um prompt para gerar o vídeo.');
      return;
    }
    
    setIsLoading(true);
    setStatus('Iniciando geração do vídeo...');
    setProgresso(10);
    
    try {
      // Dados para a API - seguindo a documentação fornecida
      const data = {
        seed: Math.floor(Math.random() * 100000000),
        width: 854,
        height: 480,
        prompt: prompt,
        flow_shift: 7,
        infer_steps: 40,
        video_length: 77, // Aproximadamente 3 segundos
        negative_prompt: "baixa qualidade, desfocado, deformado, feio",
        embedded_guidance_scale: 6
      };

      setStatus('Conectando com a API...');
      setProgresso(30);

      // Fazer a requisição para a API - CORREÇÃO AQUI
      const response = await axios({
        method: 'POST',
        url: API_URL,
        data: data,
        headers: { 
          'x-api-key': API_KEY,
          'Content-Type': 'application/json'
        },
        responseType: 'blob' // Para receber o vídeo
      });

      setStatus('Processando vídeo...');
      setProgresso(80);

      // Criar URL para o vídeo
      const videoBlob = new Blob([response.data], { type: 'video/mp4' });
      const videoObjectUrl = URL.createObjectURL(videoBlob);
      
      setVideoUrl(videoObjectUrl);
      setStatus('Vídeo gerado com sucesso!');
      setProgresso(100);
      
      // Salvar no histórico
      salvarNoHistorico(prompt, videoObjectUrl);
      
    } catch (error) {
      console.error('Erro ao gerar vídeo:', error);
      setStatus('Erro ao gerar vídeo. Verifique o console.');
      
      // Mensagem de erro mais específica
      if (error.response) {
        console.error('Resposta do erro:', error.response.data);
        alert(`Erro ${error.response.status}: ${JSON.stringify(error.response.data)}`);
      } else {
        alert('Erro ao gerar vídeo. Verifique a chave API e tente novamente.');
      }
    } finally {
      setIsLoading(false);
      setTimeout(() => setProgresso(0), 2000);
    }
  };

  // Baixar o vídeo
  const baixarVideo = () => {
    if (!videoUrl) {
      alert('Nenhum vídeo disponível para download. Gere um vídeo primeiro.');
      return;
    }
    
    // Criar um link temporário para download
    const a = document.createElement('a');
    a.href = videoUrl;
    a.download = `video-pmg-${new Date().toISOString().split('T')[0]}.mp4`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // Selecionar texto do histórico
  const selecionarDoHistorico = (texto) => {
    setPrompt(texto);
  };

  if (!acessoPermitido) {
    return (
      <div style={styles.authContainer}>
        <div style={styles.authBox}>
          <h2 style={{ color: '#095400' }}>🔒 ACESSO RESTRITO</h2>
          <p style={styles.authText}>Gerador de vídeos PMG</p>
          <input
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            placeholder="Digite a senha"
            style={styles.authInput}
          />
          <button
            onClick={verificarSenha}
            style={styles.authButton}
          >
            ENTRAR
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Gerador de Vídeos - PMG</title>
        <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@500;700&family=Open+Sans:wght@400;600&display=swap" rel="stylesheet" />
      </Head>

      <div style={{ ...styles.container, backgroundColor: '#f8f9fa' }}>
        {/* Cabeçalho */}
        <header style={styles.header}>
          <h1 style={styles.title}>GERADOR DE VÍDEOS - PMG</h1>
          <div style={styles.pmgLogo}>PMG</div>
        </header>

        <div style={styles.mainContent}>
          {/* Painel de entrada de texto */}
          <div style={styles.inputPanel}>
            <h2 style={styles.panelTitle}>CRIAR VÍDEO</h2>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              style={styles.textInput}
              placeholder="Ex: Um vídeo motivacional mostrando pessoas trabalhando duro e inteligente em um ambiente corporativo moderno"
              rows={5}
            />
            
            <div style={styles.controls}>
              <div style={styles.configInfo}>
                <p>Configuração: 854x480, 3 segundos</p>
                <p>Exemplo de prompt: "A cat walks on the grass, realistic style."</p>
              </div>
            </div>
            
            <button
              onClick={gerarVideo}
              style={styles.generateButton}
              disabled={isLoading}
            >
              {isLoading ? 'GERANDO...' : 'GERAR VÍDEO'}
            </button>

            {isLoading && (
              <div style={styles.progressContainer}>
                <div style={styles.progressBar}>
                  <div 
                    style={{
                      ...styles.progressFill,
                      width: `${progresso}%`
                    }}
                  ></div>
                </div>
                <p style={styles.statusText}>{status}</p>
              </div>
            )}
          </div>

          {/* Preview do vídeo */}
          <div style={styles.videoPreview}>
            <h2 style={styles.panelTitle}>VÍDEO GERADO</h2>
            
            {videoUrl ? (
              <>
                <div style={styles.videoContainer}>
                  <video 
                    controls 
                    style={styles.videoPlayer}
                    src={videoUrl}
                  />
                </div>
                <button
                  onClick={baixarVideo}
                  style={styles.downloadButton}
                >
                  BAIXAR VÍDEO
                </button>
              </>
            ) : (
              <div style={styles.placeholder}>
                <p style={styles.placeholderText}>
                  {isLoading ? 'Seu vídeo está sendo gerado...' : 'O vídeo aparecerá aqui após a geração'}
                </p>
                {isLoading && (
                  <div style={styles.loadingSpinner}></div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Histórico de vídeos */}
        <div style={styles.historySection}>
          <h2 style={styles.panelTitle}>HISTÓRICO DE VÍDEOS</h2>
          <div>
            {historico.length === 0 ? (
              <p style={styles.historyItem}>Nenhum vídeo gerado ainda.</p>
            ) : (
              historico.map((item, index) => (
                <div
                  key={index}
                  style={styles.historyItem}
                  onClick={() => selecionarDoHistorico(item.texto)}
                >
                  <p style={styles.historyText}>
                    {item.texto.substring(0, 80)}{item.texto.length > 80 ? '...' : ''}
                  </p>
                  <p style={styles.historyDate}>
                    {new Date(item.data).toLocaleString()}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Informações sobre a API */}
        <div style={styles.infoBox}>
          <h3>Informações Técnicas</h3>
          <p>Esta página utiliza a API Hunyuan-Video da Segmind para gerar vídeos a partir de descrições textuais.</p>
          <p>Os vídeos são gerados com resolução de 854x480 pixels e aproximadamente 3 segundos de duração.</p>
          <p>Dica: Use prompts em inglês para melhores resultados (ex: "A cat walks on the grass, realistic style").</p>
        </div>
      </div>

      <style jsx global>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </>
  );
}

// Estilos (mantidos iguais)
const styles = {
  authContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    backgroundColor: '#f5f5f5'
  },
  authBox: {
    background: '#fff',
    padding: '40px',
    borderRadius: '10px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    textAlign: 'center',
    maxWidth: '400px',
    width: '100%'
  },
  authText: {
    color: '#666',
    marginBottom: '20px'
  },
  authInput: {
    width: '100%',
    padding: '12px',
    margin: '10px 0',
    border: '1px solid #ddd',
    borderRadius: '5px',
    fontSize: '16px'
  },
  authButton: {
    background: '#ff0000',
    color: 'white',
    border: 'none',
    padding: '12px 20px',
    borderRadius: '5px',
    cursor: 'pointer',
    width: '100%',
    fontSize: '16px',
    fontWeight: 'bold',
    marginTop: '10px'
  },
  container: {
    minHeight: '100vh',
    padding: '20px',
    paddingBottom: '100px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '30px',
    paddingBottom: '15px',
    borderBottom: '2px solid #ff0000'
  },
  title: {
    color: '#ff0000',
    fontSize: '28px',
    margin: 0,
    fontFamily: "'Montserrat', sans-serif"
  },
  pmgLogo: {
    background: '#095400',
    color: 'white',
    padding: '8px 15px',
    borderRadius: '5px',
    fontWeight: 'bold',
    fontSize: '18px'
  },
  mainContent: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '30px',
    marginBottom: '40px'
  },
  inputPanel: {
    background: '#fff',
    borderRadius: '10px',
    padding: '25px',
    boxShadow: '0 4px 8px rgba(0,0,0,0.05)'
  },
  panelTitle: {
    color: '#095400',
    marginBottom: '20px',
    fontFamily: "'Montserrat', sans-serif"
  },
  textInput: {
    width: '100%',
    padding: '15px',
    border: '1px solid #ddd',
    borderRadius: '5px',
    fontSize: '16px',
    marginBottom: '20px',
    resize: 'vertical',
    fontFamily: "'Open Sans', sans-serif"
  },
  controls: {
    marginBottom: '20px'
  },
  configInfo: {
    padding: '10px',
    backgroundColor: '#f0f0f0',
    borderRadius: '5px',
    fontSize: '14px',
    color: '#666'
  },
  generateButton: {
    background: '#095400',
    color: 'white',
    border: 'none',
    padding: '12px 25px',
    borderRadius: '5px',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: '16px',
    fontFamily: "'Montserrat', sans-serif",
    transition: 'background 0.3s',
    width: '100%',
    marginBottom: '15px'
  },
  progressContainer: {
    marginTop: '15px'
  },
  progressBar: {
    width: '100%',
    height: '10px',
    backgroundColor: '#f0f0f0',
    borderRadius: '5px',
    overflow: 'hidden'
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#095400',
    transition: 'width 0.3s ease'
  },
  statusText: {
    marginTop: '8px',
    fontSize: '14px',
    color: '#666',
    textAlign: 'center'
  },
  videoPreview: {
    background: '#fff',
    borderRadius: '10px',
    padding: '25px',
    boxShadow: '0 4px 8px rgba(0,0,0,0.05)',
    display: 'flex',
    flexDirection: 'column'
  },
  videoContainer: {
    width: '100%',
    marginBottom: '20px'
  },
  videoPlayer: {
    width: '100%',
    borderRadius: '8px',
    backgroundColor: '#000',
    minHeight: '270px'
  },
  placeholder: {
    width: '100%',
    height: '270px',
    backgroundColor: '#f0f0f0',
    borderRadius: '8px',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: '20px',
    flexDirection: 'column'
  },
  placeholderText: {
    color: '#666',
    fontStyle: 'italic',
    marginBottom: '15px',
    textAlign: 'center'
  },
  loadingSpinner: {
    border: '4px solid #f3f3f3',
    borderTop: '4px solid #095400',
    borderRadius: '50%',
    width: '30px',
    height: '30px',
    animation: 'spin 1s linear infinite'
  },
  downloadButton: {
    background: '#ff0000',
    color: 'white',
    border: 'none',
    padding: '12px 25px',
    borderRadius: '5px',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: '16px',
    fontFamily: "'Montserrat', sans-serif",
    transition: 'background 0.3s',
    width: '100%'
  },
  historySection: {
    background: '#fff',
    borderRadius: '10px',
    padding: '25px',
    boxShadow: '0 4px 8px rgba(0,0,0,0.05)',
    marginBottom: '20px'
  },
  historyItem: {
    padding: '15px',
    borderBottom: '1px solid #ddd',
    cursor: 'pointer'
  },
  historyText: {
    fontSize: '14px',
    marginBottom: '5px',
    fontFamily: "'Open Sans', sans-serif"
  },
  historyDate: {
    fontSize: '12px',
    color: '#757575',
    fontFamily: "'Open Sans', sans-serif"
  },
  infoBox: {
    background: '#e8f5e9',
    border: '1px solid #c8e6c9',
    borderRadius: '5px',
    padding: '15px',
    marginTop: '20px'
  }
};