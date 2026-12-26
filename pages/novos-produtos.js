// pages/novos-produtos.js
import { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';

export default function NovosProdutos() {
  const [uploadedFile, setUploadedFile] = useState(null);
  const [planilhaData, setPlanilhaData] = useState([]);
  const [mapaJson, setMapaJson] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressText, setProgressText] = useState('');
  const [novosProdutos, setNovosProdutos] = useState([]);
  const [novoMapa, setNovoMapa] = useState([]);
  const [ultimoId, setUltimoId] = useState(2367);
  const [stats, setStats] = useState({
    totalPlanilha: 0,
    jaExistentes: 0,
    novos: 0
  });

  // Carregar mapa.json
  useEffect(() => {
    carregarMapaJson();
  }, []);

  const carregarMapaJson = async () => {
    try {
      setProgressText('Carregando mapa de IDs...');
      
      const response = await fetch('/mapa.json');
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      setMapaJson(data);
      
      // Encontrar o maior ID do site
      const ids = data.map(item => item.idSite);
      const maxId = Math.max(...ids);
      setUltimoId(maxId);
      
      console.log('📦 Mapa carregado:', data.length, 'mapeamentos');
      console.log('🔢 Último ID usado:', maxId);
      setProgressText(`✅ Mapa carregado: ${data.length} mapeamentos encontrados. Último ID: ${maxId}`);
      
      return data;
    } catch (error) {
      console.error('❌ Erro ao carregar mapa.json:', error);
      setProgressText(`❌ Mapa não encontrado. Coloque o arquivo mapa.json na pasta /public`);
      return [];
    }
  };

  // Processar upload da planilha
  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setUploadedFile(file);
    setProgressText('Lendo planilha...');
    
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(firstSheet);
        
        console.log('📊 Dados brutos da planilha:', jsonData.length, 'registros');
        
        const normalizedData = jsonData.map(row => ({
          codigo: row['Código'] || row['CODIGO'] || row['codigo'] || row['Cód.'] || row['ID'],
          produto: row['Produto'] || row['PRODUTO'] || row['produto'] || row['Nome'],
          vendidoPor: row['VENDIDO POR'] || row['Vendido Por'] || row['vendido_por'] || row['Vendedor'],
          preco: parseFloat(row['PREÇO'] || row['PRECO'] || row['preco'] || row['Preço'] || row['Valor'] || 0)
        }));
        
        setPlanilhaData(normalizedData);
        setProgressText(`✅ Planilha carregada: ${normalizedData.length} registros encontrados`);
        
      } catch (error) {
        console.error('❌ Erro ao ler planilha:', error);
        setProgressText(`❌ Erro ao ler planilha: ${error.message}`);
      }
    };
    
    reader.readAsArrayBuffer(file);
  };

  // Identificar produtos novos
  const identificarNovos = async () => {
    if (!planilhaData.length) {
      alert('Por favor, faça o upload da planilha primeiro!');
      return;
    }

    if (!mapaJson.length) {
      alert('Mapa.json não carregado. Verifique se o arquivo está na pasta /public');
      return;
    }

    setIsProcessing(true);
    setProgress(0);
    
    // Extrair todos os idPMG do mapa
    const idsPMGExistentes = new Set(mapaJson.map(item => String(item.idPMG)));
    console.log('🔍 IDs PMG existentes:', idsPMGExistentes.size);
    
    const novos = [];
    const mapaNovo = [];
    let idAtual = ultimoId;

    for (let i = 0; i < planilhaData.length; i++) {
      const row = planilhaData[i];
      const idPMG = String(row.codigo);
      const nomeProduto = row.produto || 'PRODUTO SEM NOME';
      const preco = row.preco || 0;
      
      // Verificar se o idPMG já existe no mapa
      if (!idsPMGExistentes.has(idPMG)) {
        // É um produto NOVO
        idAtual++;
        
        // Criar o produto novo (com category e image vazios)
        novos.push({
          id: idAtual,
          name: nomeProduto,
          category: '', // ⬅️ VAZIO - você preenche manual
          price: preco,
          image: '' // ⬅️ VAZIO - você preenche manual
        });
        
        // Criar o novo mapeamento
        mapaNovo.push({
          idSite: idAtual,
          idPMG: parseInt(idPMG)
        });
        
        console.log(`🆕 NOVO PRODUTO: ID ${idAtual} | PMG: ${idPMG} | ${nomeProduto}`);
      }
      
      const percentual = Math.round(((i + 1) / planilhaData.length) * 100);
      setProgress(percentual);
      setProgressText(`Processando ${i + 1} de ${planilhaData.length} - Verificando ID: ${idPMG}`);
      
      await new Promise(resolve => setTimeout(resolve, 5));
    }
    
    setNovosProdutos(novos);
    setNovoMapa(mapaNovo);
    setUltimoId(idAtual);
    
    setStats({
      totalPlanilha: planilhaData.length,
      jaExistentes: planilhaData.length - novos.length,
      novos: novos.length
    });
    
    setProgressText(`✅ Concluído! ${novos.length} produtos NOVOS encontrados!`);
    setIsProcessing(false);
  };

  // Baixar produtos novos em .js
  const baixarProdutosJS = () => {
    if (!novosProdutos.length) {
      alert('Nenhum produto novo para baixar!');
      return;
    }
    
    let jsContent = `// ============================================
// 🆕 PRODUTOS NOVOS ENCONTRADOS EM ${new Date().toLocaleString()}
// ============================================
// Total de produtos novos: ${novosProdutos.length}
// IDs gerados a partir de: ${ultimoId - novosProdutos.length + 1} até ${ultimoId}
// ⚠️ ATENÇÃO: Preencha manualmente a CATEGORY e IMAGE de cada produto!
// ============================================

const products = [\n`;
    
    novosProdutos.forEach(prod => {
      const precoFormatado = prod.price % 1 === 0 ? prod.price.toFixed(0) : prod.price.toFixed(2);
      jsContent += `  { id: ${prod.id}, name: '${prod.name.replace(/'/g, "\\'")}', category: '${prod.category}', price: ${precoFormatado}, image: '${prod.image}' },\n`;
    });
    
    jsContent += `];\n\nexport default products;\n`;
    
    const blob = new Blob([jsContent], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `produtos-novos_${new Date().toISOString().slice(0,19).replace(/:/g, '-')}.js`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    setProgressText('✅ Arquivo .js baixado com sucesso!');
  };

  // Baixar novo mapa em .json
  const baixarNovoMapa = () => {
    if (!novoMapa.length) {
      alert('Nenhum mapa novo para baixar!');
      return;
    }
    
    const jsonContent = JSON.stringify(novoMapa, null, 2);
    
    const blob = new Blob([jsonContent], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mapa-novo_${new Date().toISOString().slice(0,19).replace(/:/g, '-')}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    setProgressText('✅ Novo mapa .json baixado com sucesso!');
  };

  const styles = {
    container: {
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '20px',
      fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif'
    },
    header: {
      background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      color: 'white',
      padding: '30px',
      borderRadius: '15px',
      marginBottom: '30px',
      textAlign: 'center'
    },
    uploadArea: {
      border: '2px dashed #ddd',
      borderRadius: '10px',
      padding: '40px',
      textAlign: 'center',
      background: '#f9f9f9',
      transition: 'all 0.3s ease',
      cursor: 'pointer',
      marginBottom: '20px'
    },
    fileInfo: {
      background: '#e0e7ff',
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
      background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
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
      background: 'linear-gradient(90deg, #f093fb 0%, #f5576c 100%)',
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
    infoPanel: {
      background: '#f3f4f6',
      borderRadius: '10px',
      padding: '20px',
      margin: '20px 0'
    },
    stats: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '15px',
      marginTop: '15px'
    },
    statCard: {
      background: 'white',
      padding: '15px',
      borderRadius: '8px',
      textAlign: 'center'
    },
    statValue: {
      fontSize: '24px',
      fontWeight: 'bold',
      color: '#f5576c'
    },
    warningBox: {
      background: '#fef3c7',
      border: '2px solid #f59e0b',
      borderRadius: '10px',
      padding: '20px',
      margin: '20px 0'
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1>🆕 Identificador de Novos Produtos</h1>
        <p>Encontre produtos na planilha que ainda não estão no seu site</p>
        <p style={{ fontSize: '14px', marginTop: '10px' }}>
          📌 Último ID usado: <strong>{ultimoId}</strong>
        </p>
      </div>
      
      {mapaJson.length > 0 && (
        <div style={styles.fileInfo}>
          ✅ Mapa carregado: {mapaJson.length} mapeamentos encontrados
        </div>
      )}
      
      {mapaJson.length === 0 && (
        <div style={{...styles.fileInfo, background: '#fee2e2', color: '#dc2626'}}>
          ⚠️ Mapa não encontrado. Coloque o arquivo mapa.json na pasta /public
        </div>
      )}
      
      <div style={styles.uploadArea} onClick={() => document.getElementById('fileInput').click()}>
        <div style={{ fontSize: '48px', marginBottom: '15px' }}>📊</div>
        <div>Clique para selecionar a planilha Excel</div>
        <div style={{ fontSize: '12px', color: '#999', marginTop: '10px' }}>
          Formatos: .xlsx, .xls, .csv
        </div>
        <div style={{ fontSize: '12px', color: '#f5576c', marginTop: '5px' }}>
          Colunas esperadas: Código | Produto | PREÇO
        </div>
        <input
          id="fileInput"
          type="file"
          accept=".xlsx,.xls,.csv"
          onChange={handleFileUpload}
          style={{ display: 'none' }}
        />
      </div>
      
      {uploadedFile && (
        <div style={styles.fileInfo}>
          ✅ Planilha selecionada: {uploadedFile.name}
        </div>
      )}
      
      {planilhaData.length > 0 && (
        <div style={styles.fileInfo}>
          📊 Planilha carregada: {planilhaData.length} registros encontrados
        </div>
      )}
      
      <div style={styles.actionButtons}>
        <button 
          style={{...styles.btn, ...styles.btnPrimary}}
          onClick={identificarNovos}
          disabled={isProcessing || !planilhaData.length || !mapaJson.length}
        >
          {isProcessing ? '🔄 Processando...' : '🔍 Identificar Produtos Novos'}
        </button>
        
        {novosProdutos.length > 0 && (
          <>
            <button 
              style={{...styles.btn, ...styles.btnSuccess}}
              onClick={baixarProdutosJS}
            >
              📥 Baixar Produtos Novos (.js)
            </button>
            
            <button 
              style={{...styles.btn, ...styles.btnWarning}}
              onClick={baixarNovoMapa}
            >
              📥 Baixar Novo Mapa (.json)
            </button>
          </>
        )}
      </div>
      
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
      
      {stats.novos > 0 && (
        <div style={styles.warningBox}>
          <h3>⚠️ ATENÇÃO</h3>
          <p>
            Os produtos novos foram baixados com <strong>CATEGORY</strong> e <strong>IMAGE</strong> vazios.
            Você precisa preencher esses campos manualmente antes de adicionar ao site!
          </p>
        </div>
      )}
      
      {stats.totalPlanilha > 0 && (
        <div style={styles.infoPanel}>
          <h3>📈 Estatísticas</h3>
          <div style={styles.stats}>
            <div style={styles.statCard}>
              <div style={styles.statValue}>{stats.totalPlanilha}</div>
              <div>Total na Planilha</div>
            </div>
            <div style={styles.statCard}>
              <div style={{...styles.statValue, color: '#10b981'}}>{stats.jaExistentes}</div>
              <div>Já Existentes no Site</div>
            </div>
            <div style={styles.statCard}>
              <div style={{...styles.statValue, color: '#f5576c'}}>{stats.novos}</div>
              <div>🆕 Produtos NOVOS</div>
            </div>
          </div>
        </div>
      )}
      
      {novosProdutos.length > 0 && (
        <div style={styles.infoPanel}>
          <h3>🆕 Produtos Novos Encontrados</h3>
          <p style={{ fontSize: '14px', color: '#666', marginBottom: '15px' }}>
            IDs gerados: {ultimoId - novosProdutos.length + 1} até {ultimoId}
          </p>
          <div style={{ 
            maxHeight: '300px', 
            overflow: 'auto',
            background: '#1a1a2e',
            color: '#e2e8f0',
            padding: '15px',
            borderRadius: '8px',
            fontSize: '13px',
            fontFamily: 'monospace'
          }}>
            {novosProdutos.map((prod, index) => (
              <div key={index} style={{ 
                padding: '5px 0',
                borderBottom: '1px solid #2d2d44'
              }}>
                ID: {prod.id} | PMG: {novoMapa[index]?.idPMG} | {prod.name}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}