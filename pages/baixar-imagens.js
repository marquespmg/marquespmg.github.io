// pages/baixar-imagens.js
import { useState } from 'react';

export default function BaixarImagens() {
  const [mapaFile, setMapaFile] = useState(null);
  const [produtosFile, setProdutosFile] = useState(null);
  const [mapaData, setMapaData] = useState([]);
  const [produtosData, setProdutosData] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressText, setProgressText] = useState('');
  const [logs, setLogs] = useState([]);
  const [imagensBaixadas, setImagensBaixadas] = useState(0);
  const [produtosAtualizados, setProdutosAtualizados] = useState([]);

  const addLog = (msg, type = 'info') => {
    const colors = {
      success: '#4ec9b0',
      error: '#f48771',
      info: '#569cd6',
      warning: '#f5c542'
    };
    setLogs(prev => [...prev, { 
      time: new Date().toLocaleTimeString(), 
      msg, 
      type,
      color: colors[type] || colors.info 
    }]);
  };

  const handleMapaUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setMapaFile(file);
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        setMapaData(data);
        addLog(`✅ Mapa carregado: ${data.length} produtos`, 'success');
      } catch (err) {
        addLog(`❌ Erro ao ler mapa: ${err.message}`, 'error');
      }
    };
    reader.readAsText(file);
  };

  const handleProdutosUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setProdutosFile(file);
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target.result;
        const match = content.match(/const products = \[([\s\S]*?)\];/);
        if (match) {
          const data = eval(`[${match[1]}]`);
          setProdutosData(data);
          setProdutosAtualizados(data.map(p => ({ ...p })));
          addLog(`✅ Produtos carregados: ${data.length} produtos`, 'success');
        } else {
          addLog('❌ Não foi possível extrair o array de produtos', 'error');
        }
      } catch (err) {
        addLog(`❌ Erro ao ler produtos: ${err.message}`, 'error');
      }
    };
    reader.readAsText(file);
  };

  const gerarNomeSEO = (nome) => {
    if (!nome) return 'produto-sem-nome';
    
    const semAcentos = nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const nomeSEO = semAcentos
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
    
    return nomeSEO;
  };

  const extrairImagemDaPagina = async (idPMG) => {
    const url = `https://sistema.pmg.com.br/pdvProdutoDetalhe.aspx?id=${idPMG}`;
    
    try {
      const response = await fetch(url, {
        credentials: 'include',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      
      const html = await response.text();
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, 'text/html');
      
      const imgElement = doc.querySelector('#Image1');
      if (imgElement) {
        let src = imgElement.getAttribute('src');
        if (src) {
          src = src.trim();
          
          if (src.startsWith('ImagesUpload\\')) {
            return `https://sistema.pmg.com.br/${src.replace(/\\/g, '/')}`;
          } else if (src.startsWith('http')) {
            return src;
          } else if (src.startsWith('/')) {
            return `https://sistema.pmg.com.br${src}`;
          } else {
            return `https://sistema.pmg.com.br/${src}`;
          }
        }
      }
      
      const allImages = doc.querySelectorAll('img');
      for (const img of allImages) {
        const src = img.getAttribute('src');
        if (src && src.includes('prd_') && src.includes(String(idPMG))) {
          if (src.startsWith('ImagesUpload\\')) {
            return `https://sistema.pmg.com.br/${src.replace(/\\/g, '/')}`;
          } else if (src.startsWith('http')) {
            return src;
          } else {
            return `https://sistema.pmg.com.br/${src}`;
          }
        }
      }
      
      return null;
    } catch (error) {
      addLog(`❌ Erro ao acessar produto ${idPMG}: ${error.message}`, 'error');
      return null;
    }
  };

  const baixarImagem = async (url, nomeArquivo) => {
    try {
      const response = await fetch(url, {
        credentials: 'include'
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      
      const blob = await response.blob();
      
      const isWebp = blob.type === 'image/webp' || url.endsWith('.webp');
      const isJpg = blob.type === 'image/jpeg' || url.endsWith('.jpg') || url.endsWith('.jpeg');
      const isPng = blob.type === 'image/png' || url.endsWith('.png');
      
      let extensao = '.bin';
      if (isWebp) extensao = '.webp';
      else if (isJpg) extensao = '.jpg';
      else if (isPng) extensao = '.png';
      
      const nomeCompleto = `${nomeArquivo}${extensao}`;
      
      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = nomeCompleto;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(downloadUrl);
      
      return nomeCompleto;
    } catch (error) {
      addLog(`❌ Erro ao baixar imagem: ${error.message}`, 'error');
      return null;
    }
  };

  const processarImagens = async () => {
    if (!mapaData.length || !produtosData.length) {
      addLog('❌ Carregue o mapa e os produtos primeiro!', 'error');
      return;
    }

    setIsProcessing(true);
    setProgress(0);
    setImagensBaixadas(0);
    addLog('🚀 Iniciando download das imagens...', 'info');

    let baixadas = 0;
    let erros = 0;
    const total = produtosData.length;

    const mapaDict = {};
    mapaData.forEach(item => {
      mapaDict[item.idSite] = item.idPMG;
    });

    for (let i = 0; i < produtosData.length; i++) {
      const produto = produtosData[i];
      const idSite = produto.id;
      const idPMG = mapaDict[idSite];
      const nomeProduto = produto.name || `produto-${idSite}`;
      
      if (!idPMG) {
        addLog(`⚠️ Produto ${idSite} sem mapeamento no mapa`, 'warning');
        erros++;
        continue;
      }

      addLog(`🔍 Buscando imagem do produto ${idSite} (PMG: ${idPMG})...`, 'info');
      const imgUrl = await extrairImagemDaPagina(idPMG);
      
      if (!imgUrl) {
        addLog(`❌ Imagem não encontrada para ${nomeProduto.substring(0, 40)}...`, 'error');
        erros++;
        continue;
      }

      const nomeSEO = gerarNomeSEO(nomeProduto);
      const nomeArquivo = await baixarImagem(imgUrl, nomeSEO);
      
      if (nomeArquivo) {
        baixadas++;
        setImagensBaixadas(baixadas);
        
        const urlImagemSite = `https://www.marquesvendaspmg.shop/images/${nomeArquivo}`;
        
        setProdutosAtualizados(prev => {
          const novos = [...prev];
          if (novos[i]) {
            novos[i] = {
              ...novos[i],
              image: urlImagemSite
            };
          }
          return novos;
        });
        
        addLog(`📥 ${nomeArquivo} baixado!`, 'success');
      } else {
        erros++;
      }

      const percentual = Math.round(((i + 1) / total) * 100);
      setProgress(percentual);
      setProgressText(`Processando ${i + 1} de ${total} - ${nomeProduto.substring(0, 30)}...`);

      await new Promise(resolve => setTimeout(resolve, 500));
    }

    addLog(`\n✅ Processo concluído!`, 'success');
    addLog(`📊 Imagens baixadas: ${baixadas}`, 'success');
    addLog(`❌ Erros: ${erros}`, 'error');
    
    setIsProcessing(false);
    setProgressText(`✅ Finalizado! ${baixadas} imagens baixadas, ${erros} erros.`);
  };

  // 🔥 BOTÃO PARA BAIXAR JS COM IMAGENS
  const baixarProdutosAtualizados = () => {
    if (!produtosAtualizados.length) {
      addLog('❌ Nenhum produto para baixar!', 'error');
      return;
    }

    const produtosComImagem = produtosAtualizados.filter(p => p.image);
    if (!produtosComImagem.length) {
      addLog('❌ Nenhum produto com imagem! Execute o download das imagens primeiro.', 'error');
      return;
    }

    let jsContent = `// ============================================
// 🆕 PRODUTOS COM IMAGENS ATUALIZADAS
// Gerado em: ${new Date().toLocaleString()}
// ============================================
// Total de produtos: ${produtosAtualizados.length}
// Com imagens: ${produtosComImagem.length}
// ============================================

const products = [\n`;
    
    produtosAtualizados.forEach(prod => {
      const precoFormatado = prod.price % 1 === 0 ? prod.price.toFixed(0) : prod.price.toFixed(2);
      const imageUrl = prod.image || '';
      jsContent += `  { id: ${prod.id}, name: '${prod.name.replace(/'/g, "\\'")}', category: '${prod.category || ''}', price: ${precoFormatado}, image: '${imageUrl}' },\n`;
    });
    
    jsContent += `];\n\nexport default products;\n`;
    
    const blob = new Blob([jsContent], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `produtos-com-imagens_${new Date().toISOString().slice(0,10)}.js`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    addLog(`✅ JS com imagens baixado! (${produtosComImagem.length} imagens)`, 'success');
  };

  const styles = {
    container: {
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '20px',
      fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif'
    },
    header: {
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white',
      padding: '30px',
      borderRadius: '15px',
      marginBottom: '30px',
      textAlign: 'center'
    },
    uploadAreaMapa: {
      border: '2px dashed #f59e0b',
      borderRadius: '10px',
      padding: '30px',
      textAlign: 'center',
      background: '#fffbeb',
      transition: 'all 0.3s ease',
      cursor: 'pointer',
      marginBottom: '15px'
    },
    uploadAreaProdutos: {
      border: '2px dashed #10b981',
      borderRadius: '10px',
      padding: '30px',
      textAlign: 'center',
      background: '#ecfdf5',
      transition: 'all 0.3s ease',
      cursor: 'pointer',
      marginBottom: '15px'
    },
    fileInfoMapa: {
      background: '#fef3c7',
      color: '#92400e',
      padding: '10px',
      borderRadius: '8px',
      margin: '10px 0',
      textAlign: 'center'
    },
    fileInfoProdutos: {
      background: '#d1fae5',
      color: '#065f46',
      padding: '10px',
      borderRadius: '8px',
      margin: '10px 0',
      textAlign: 'center'
    },
    actionButtons: {
      display: 'flex',
      gap: '10px',
      justifyContent: 'center',
      flexWrap: 'wrap',
      margin: '20px 0'
    },
    btn: {
      padding: '12px 30px',
      border: 'none',
      borderRadius: '8px',
      fontSize: '16px',
      fontWeight: '600',
      cursor: 'pointer',
      margin: '5px'
    },
    btnPrimary: {
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white'
    },
    btnSuccess: {
      background: '#10b981',
      color: 'white'
    },
    btnWarning: {
      background: '#f59e0b',
      color: 'white'
    },
    btnDownloadJs: {
      background: '#8b5cf6',
      color: 'white',
      padding: '15px 40px',
      fontSize: '18px',
      fontWeight: 'bold'
    },
    progressContainer: {
      margin: '20px 0'
    },
    progressBar: {
      width: '100%',
      height: '30px',
      background: '#e5e7eb',
      borderRadius: '15px',
      overflow: 'hidden'
    },
    progressFill: {
      height: '100%',
      background: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)',
      transition: 'width 0.3s ease',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'white',
      fontSize: '12px',
      fontWeight: 'bold'
    },
    progressText: {
      textAlign: 'center',
      marginTop: '10px',
      color: '#666',
      fontSize: '14px'
    },
    logContainer: {
      background: '#1a1a2e',
      color: '#e2e8f0',
      padding: '15px',
      borderRadius: '10px',
      margin: '20px 0',
      fontFamily: 'monospace',
      fontSize: '13px',
      maxHeight: '400px',
      overflow: 'auto'
    },
    logEntry: {
      padding: '3px 0',
      borderBottom: '1px solid #2d2d44'
    },
    doubleUpload: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '20px',
      marginBottom: '20px'
    },
    infoBox: {
      background: '#f0f0f0',
      padding: '15px',
      borderRadius: '10px',
      marginBottom: '20px'
    },
    stats: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
      gap: '15px',
      marginTop: '15px'
    },
    statCard: {
      background: 'white',
      padding: '15px',
      borderRadius: '8px',
      textAlign: 'center',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    },
    statValue: {
      fontSize: '28px',
      fontWeight: 'bold'
    },
    downloadSection: {
      background: '#ede7f6',
      border: '2px solid #8b5cf6',
      borderRadius: '10px',
      padding: '20px',
      marginTop: '20px',
      textAlign: 'center'
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1>🖼️ Download Automático de Imagens</h1>
        <p>Baixe as imagens dos produtos novos automaticamente</p>
        <div style={{ 
          background: '#fef3c7', 
          color: '#92400e', 
          padding: '10px', 
          borderRadius: '8px',
          marginTop: '10px',
          fontSize: '14px'
        }}>
          ⚠️ Para funcionar, você precisa estar <strong>logado no sistema PMG</strong> em outra aba!
        </div>
      </div>

      <div style={styles.infoBox}>
        <h3>📋 Como funciona:</h3>
        <ol style={{ lineHeight: '2' }}>
          <li>🔐 <strong>Faça login no sistema PMG</strong> em outra aba</li>
          <li>📤 Faça upload do <strong>mapa-novo.json</strong></li>
          <li>📤 Faça upload do <strong>produtos-novos.js</strong></li>
          <li>🔄 Clique em <strong>"Baixar Imagens"</strong></li>
          <li>📥 As imagens serão baixadas uma por uma</li>
          <li>📤 <strong>Clique em "📥 Baixar JS com Imagens"</strong> para salvar o arquivo atualizado</li>
        </ol>
      </div>
      
      <div style={styles.doubleUpload}>
        <div>
          <h3 style={{ color: '#f59e0b' }}>🗺️ Mapa Novo (.json)</h3>
          <div style={styles.uploadAreaMapa} onClick={() => document.getElementById('fileInputMapa').click()}>
            <div style={{ fontSize: '36px' }}>🗺️</div>
            <div>Clique para selecionar o mapa-novo.json</div>
            <div style={{ fontSize: '12px', color: '#999', marginTop: '10px' }}>
              Arquivo com os mapeamentos dos produtos novos
            </div>
            <input
              id="fileInputMapa"
              type="file"
              accept=".json"
              onChange={handleMapaUpload}
              style={{ display: 'none' }}
            />
          </div>
          {mapaFile && (
            <div style={styles.fileInfoMapa}>
              ✅ {mapaFile.name} ({mapaData.length} produtos)
            </div>
          )}
        </div>

        <div>
          <h3 style={{ color: '#10b981' }}>📦 Produtos Novos (.js)</h3>
          <div style={styles.uploadAreaProdutos} onClick={() => document.getElementById('fileInputProdutos').click()}>
            <div style={{ fontSize: '36px' }}>📦</div>
            <div>Clique para selecionar o produtos-novos.js</div>
            <div style={{ fontSize: '12px', color: '#999', marginTop: '10px' }}>
              Arquivo com a lista de produtos novos
            </div>
            <input
              id="fileInputProdutos"
              type="file"
              accept=".js"
              onChange={handleProdutosUpload}
              style={{ display: 'none' }}
            />
          </div>
          {produtosFile && (
            <div style={styles.fileInfoProdutos}>
              ✅ {produtosFile.name} ({produtosData.length} produtos)
            </div>
          )}
        </div>
      </div>
      
      <div style={styles.actionButtons}>
        <button 
          style={{...styles.btn, ...styles.btnPrimary}}
          onClick={processarImagens}
          disabled={isProcessing || !mapaData.length || !produtosData.length}
        >
          {isProcessing ? '🔄 Processando...' : '🖼️ Baixar Imagens'}
        </button>
      </div>

      {/* 🔥 SEÇÃO DE DOWNLOAD DO JS COM IMAGENS - DESTACADA */}
      {produtosAtualizados.length > 0 && produtosAtualizados.some(p => p.image) && (
        <div style={styles.downloadSection}>
          <h2 style={{ color: '#5b21b6', marginBottom: '10px' }}>
            🎉 Imagens baixadas com sucesso!
          </h2>
          <p style={{ color: '#4a4a4a', marginBottom: '15px' }}>
            {produtosAtualizados.filter(p => p.image).length} de {produtosAtualizados.length} produtos com imagens
          </p>
          <button 
            style={{...styles.btn, ...styles.btnDownloadJs}}
            onClick={baixarProdutosAtualizados}
          >
            📥 Baixar JS com Imagens
          </button>
          <p style={{ fontSize: '12px', color: '#666', marginTop: '10px' }}>
            O arquivo vai ter todas as URLs das imagens no campo "image"
          </p>
        </div>
      )}
      
      {(isProcessing || progress > 0) && (
        <div style={styles.progressContainer}>
          <div style={styles.progressBar}>
            <div style={{...styles.progressFill, width: `${progress}%`}}>
              {progress}%
            </div>
          </div>
          <div style={styles.progressText}>{progressText}</div>
        </div>
      )}

      {imagensBaixadas > 0 && (
        <div style={styles.infoBox}>
          <h3>📊 Estatísticas</h3>
          <div style={styles.stats}>
            <div style={styles.statCard}>
              <div style={{...styles.statValue, color: '#10b981'}}>{imagensBaixadas}</div>
              <div style={{ fontSize: '14px', color: '#666' }}>Imagens Baixadas</div>
            </div>
            <div style={styles.statCard}>
              <div style={{...styles.statValue, color: '#f59e0b'}}>{produtosData.length - imagensBaixadas}</div>
              <div style={{ fontSize: '14px', color: '#666' }}>Pendentes</div>
            </div>
          </div>
        </div>
      )}

      {logs.length > 0 && (
        <div>
          <h3>📋 Logs</h3>
          <div style={styles.logContainer}>
            {logs.map((log, index) => (
              <div key={index} style={{...styles.logEntry, color: log.color}}>
                [{log.time}] {log.msg}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}