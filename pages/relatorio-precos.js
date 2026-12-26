// pages/relatorio-precos.js
import { useState } from 'react';
import * as XLSX from 'xlsx';

export default function RelatorioPrecos() {
  const [planilhaAntiga, setPlanilhaAntiga] = useState(null);
  const [planilhaNova, setPlanilhaNova] = useState(null);
  const [dadosAntigos, setDadosAntigos] = useState([]);
  const [dadosNovos, setDadosNovos] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressText, setProgressText] = useState('');
  const [relatorio, setRelatorio] = useState(null);
  const [dataAntiga, setDataAntiga] = useState('');
  const [dataNova, setDataNova] = useState('');
  const [resumoTexto, setResumoTexto] = useState('');

  // Processar upload da planilha antiga
  const handleUploadAntiga = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setPlanilhaAntiga(file);
    setProgressText('Lendo planilha antiga...');
    
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(firstSheet);
        
        const normalizedData = jsonData.map(row => ({
          codigo: String(row['Código'] || row['CODIGO'] || row['codigo'] || row['Cód.'] || row['ID'] || ''),
          produto: row['Produto'] || row['PRODUTO'] || row['produto'] || row['Nome'] || '',
          preco: parseFloat(row['PREÇO'] || row['PRECO'] || row['preco'] || row['Preço'] || row['Valor'] || 0)
        }));
        
        setDadosAntigos(normalizedData);
        setProgressText(`✅ Planilha ANTIGA carregada: ${normalizedData.length} registros`);
        
      } catch (error) {
        console.error('❌ Erro ao ler planilha:', error);
        setProgressText(`❌ Erro ao ler planilha: ${error.message}`);
      }
    };
    
    reader.readAsArrayBuffer(file);
  };

  // Processar upload da planilha nova
  const handleUploadNova = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setPlanilhaNova(file);
    setProgressText('Lendo planilha nova...');
    
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(firstSheet);
        
        const normalizedData = jsonData.map(row => ({
          codigo: String(row['Código'] || row['CODIGO'] || row['codigo'] || row['Cód.'] || row['ID'] || ''),
          produto: row['Produto'] || row['PRODUTO'] || row['produto'] || row['Nome'] || '',
          preco: parseFloat(row['PREÇO'] || row['PRECO'] || row['preco'] || row['Preço'] || row['Valor'] || 0)
        }));
        
        setDadosNovos(normalizedData);
        setProgressText(`✅ Planilha NOVA carregada: ${normalizedData.length} registros`);
        
      } catch (error) {
        console.error('❌ Erro ao ler planilha:', error);
        setProgressText(`❌ Erro ao ler planilha: ${error.message}`);
      }
    };
    
    reader.readAsArrayBuffer(file);
  };

  // Gerar relatório
  const gerarRelatorio = async () => {
    if (!dadosAntigos.length || !dadosNovos.length) {
      alert('Por favor, faça o upload das DUAS planilhas!');
      return;
    }

    setIsProcessing(true);
    setProgress(0);
    setProgressText('Gerando relatório...');

    const comparacoesList = [];
    let totalAumento = 0;
    let totalProdutos = 0;
    let produtosAumentaram = 0;
    let produtosDiminuram = 0;
    let produtosIguais = 0;
    let produtosNaoEncontrados = 0;

    // Criar mapa da planilha nova por código
    const mapaNovo = {};
    dadosNovos.forEach(row => {
      mapaNovo[row.codigo] = row;
    });

    // Processar cada produto da planilha antiga
    for (let i = 0; i < dadosAntigos.length; i++) {
      const antigo = dadosAntigos[i];
      const codigo = antigo.codigo;
      
      const novo = mapaNovo[codigo];
      
      let precoAntigo = antigo.preco || 0;
      let precoNovo = novo?.preco || 0;
      let status = '';
      
      if (novo) {
        status = 'encontrado';
      } else {
        status = 'nao_encontrado';
        produtosNaoEncontrados++;
      }
      
      let variacao = 0;
      let percentualVariacao = 0;
      let tipoVariacao = 'igual';
      
      if (status === 'encontrado' && precoAntigo > 0) {
        variacao = precoNovo - precoAntigo;
        percentualVariacao = (variacao / precoAntigo) * 100;
        
        if (variacao > 0.01) {
          tipoVariacao = 'aumento';
          produtosAumentaram++;
          totalAumento += percentualVariacao;
        } else if (variacao < -0.01) {
          tipoVariacao = 'diminuicao';
          produtosDiminuram++;
        } else {
          tipoVariacao = 'igual';
          produtosIguais++;
        }
        totalProdutos++;
      }
      
      comparacoesList.push({
        codigo: codigo,
        produto: antigo.produto || novo?.produto || 'SEM NOME',
        precoAntigo: precoAntigo,
        precoNovo: precoNovo,
        variacao: variacao,
        percentualVariacao: percentualVariacao,
        tipoVariacao: tipoVariacao,
        status: status
      });
      
      const percentual = Math.round(((i + 1) / dadosAntigos.length) * 100);
      setProgress(percentual);
      setProgressText(`Processando ${i + 1} de ${dadosAntigos.length} - ${antigo.produto?.substring(0, 30) || '...'}`);
      
      await new Promise(resolve => setTimeout(resolve, 5));
    }

    // Ordenar por maior aumento
    const sortedByIncrease = [...comparacoesList]
      .filter(c => c.tipoVariacao === 'aumento')
      .sort((a, b) => b.percentualVariacao - a.percentualVariacao);

    const sortedByDecrease = [...comparacoesList]
      .filter(c => c.tipoVariacao === 'diminuicao')
      .sort((a, b) => a.percentualVariacao - b.percentualVariacao);

    // Calcular médias
    const mediaAumento = produtosAumentaram > 0 ? totalAumento / produtosAumentaram : 0;

    let somaPercentuais = 0;
    let countPercentuais = 0;
    comparacoesList.forEach(item => {
      if (item.status === 'encontrado' && item.precoAntigo > 0) {
        somaPercentuais += item.percentualVariacao;
        countPercentuais++;
      }
    });
    const mediaGeral = countPercentuais > 0 ? somaPercentuais / countPercentuais : 0;

    // Calcular valores totais
    let totalAntigo = 0;
    let totalNovo = 0;
    comparacoesList.forEach(item => {
      if (item.status === 'encontrado') {
        totalAntigo += item.precoAntigo;
        totalNovo += item.precoNovo;
      }
    });
    const variacaoTotal = totalNovo - totalAntigo;
    const percentualTotal = totalAntigo > 0 ? (variacaoTotal / totalAntigo) * 100 : 0;

    const relatorioData = {
      dataGeracao: new Date().toLocaleString(),
      dataAntiga: dataAntiga || 'Não informada',
      dataNova: dataNova || 'Não informada',
      totalPlanilhaAntiga: dadosAntigos.length,
      totalPlanilhaNova: dadosNovos.length,
      produtosEncontrados: totalProdutos,
      produtosNaoEncontrados: produtosNaoEncontrados,
      produtosAumentaram: produtosAumentaram,
      produtosDiminuram: produtosDiminuram,
      produtosIguais: produtosIguais,
      mediaAumento: mediaAumento,
      mediaGeral: mediaGeral,
      totalAntigo: totalAntigo,
      totalNovo: totalNovo,
      variacaoTotal: variacaoTotal,
      percentualTotal: percentualTotal,
      maiorAumento: sortedByIncrease.length > 0 ? sortedByIncrease[0] : null,
      top10Aumentos: sortedByIncrease.slice(0, 10),
      top10Diminuicoes: sortedByDecrease.slice(0, 10),
      comparacoes: comparacoesList
    };

    setRelatorio(relatorioData);
    
    // 🆕 Gerar resumo em texto automaticamente
    gerarResumoTexto(relatorioData);
    
    setProgressText(`✅ Relatório gerado com sucesso!`);
    setIsProcessing(false);
  };

  // 🆕 Função para gerar resumo em texto
  const gerarResumoTexto = (r) => {
    const dataAntigaFormatada = r.dataAntiga || 'Não informada';
    const dataNovaFormatada = r.dataNova || 'Não informada';
    
    let texto = `📊 *RELATÓRIO DE PREÇOS - COMPARAÇÃO SEMANAL*

📅 *Período analisado:*
   🟡 Antiga: ${dataAntigaFormatada}
   🟢 Nova: ${dataNovaFormatada}

━━━━━━━━━━━━━━━━━━━━
📈 *RESUMO GERAL*
━━━━━━━━━━━━━━━━━━━━

📋 *Produtos analisados:*
   ✅ Encontrados em ambas: ${r.produtosEncontrados}
   ❌ Não encontrados: ${r.produtosNaoEncontrados}

📊 *Variações:*
   📈 Aumentaram: ${r.produtosAumentaram}
   📉 Diminuíram: ${r.produtosDiminuram}
   ➖ Mantiveram: ${r.produtosIguais}

💰 *VALORES TOTAIS*
   💵 Total ANTIGO: R$ ${r.totalAntigo.toFixed(2)}
   💵 Total NOVO: R$ ${r.totalNovo.toFixed(2)}
   📊 Variação: ${r.variacaoTotal > 0 ? '+' : ''}R$ ${r.variacaoTotal.toFixed(2)}
   📊 Percentual: ${r.percentualTotal > 0 ? '+' : ''}${r.percentualTotal.toFixed(2)}%

📊 *MÉDIAS*
   📈 Média de aumento: ${r.mediaAumento.toFixed(2)}%
   📊 Média geral: ${r.mediaGeral.toFixed(2)}%

━━━━━━━━━━━━━━━━━━━━
🔝 *TOP 5 MAIORES AUMENTOS*
━━━━━━━━━━━━━━━━━━━━\n`;

    if (r.top10Aumentos.length > 0) {
      r.top10Aumentos.slice(0, 5).forEach((item, index) => {
        texto += `\n${index + 1}. *${item.produto.substring(0, 40)}*
   R$ ${item.precoAntigo.toFixed(2)} → R$ ${item.precoNovo.toFixed(2)}
   📈 +${item.percentualVariacao.toFixed(2)}%
`;
      });
    } else {
      texto += '\n   Nenhum produto aumentou! 🎉\n';
    }

    if (r.top10Diminuicoes.length > 0) {
      texto += `\n━━━━━━━━━━━━━━━━━━━━
📉 *TOP 5 MAIORES REDUÇÕES*
━━━━━━━━━━━━━━━━━━━━\n`;
      
      r.top10Diminuicoes.slice(0, 5).forEach((item, index) => {
        texto += `\n${index + 1}. *${item.produto.substring(0, 40)}*
   R$ ${item.precoAntigo.toFixed(2)} → R$ ${item.precoNovo.toFixed(2)}
   📉 ${item.percentualVariacao.toFixed(2)}%
`;
      });
    }

    texto += `\n━━━━━━━━━━━━━━━━━━━━
📊 *RESUMO EM NÚMEROS*
━━━━━━━━━━━━━━━━━━━━
📈 Aumentos: ${'🟢'.repeat(Math.min(r.produtosAumentaram, 10))} ${r.produtosAumentaram}
📉 Reduções: ${'🔴'.repeat(Math.min(r.produtosDiminuram, 10))} ${r.produtosDiminuram}
➖ Iguais: ${'⚪'.repeat(Math.min(r.produtosIguais, 10))} ${r.produtosIguais}

📅 Gerado em: ${new Date().toLocaleString()}
`;

    setResumoTexto(texto);
  };

  // 🆕 Copiar resumo para clipboard
  const copiarResumo = () => {
    if (!resumoTexto) {
      alert('Gere o relatório primeiro!');
      return;
    }
    
    navigator.clipboard.writeText(resumoTexto)
      .then(() => {
        setProgressText('✅ Resumo copiado para a área de transferência!');
        setTimeout(() => setProgressText(''), 3000);
      })
      .catch(err => {
        console.error('Erro ao copiar:', err);
        alert('Erro ao copiar. Selecione o texto manualmente.');
      });
  };

  // Baixar relatório em TXT
  const baixarRelatorioTXT = () => {
    if (!relatorio) {
      alert('Gere o relatório primeiro!');
      return;
    }

    const r = relatorio;
    
    let txt = `============================================
📊 RELATÓRIO DE COMPARAÇÃO DE PREÇOS
============================================
📅 Data Antiga: ${r.dataAntiga}
📅 Data Nova: ${r.dataNova}
📅 Gerado em: ${r.dataGeracao}
============================================

📈 RESUMO GERAL
--------------------------------------------
📋 Total de produtos na planilha ANTIGA: ${r.totalPlanilhaAntiga}
📋 Total de produtos na planilha NOVA: ${r.totalPlanilhaNova}
✅ Produtos encontrados em ambas: ${r.produtosEncontrados}
❌ Produtos NÃO encontrados: ${r.produtosNaoEncontrados}

💰 VALORES TOTAIS
--------------------------------------------
💵 Valor total ANTIGO: R$ ${r.totalAntigo.toFixed(2)}
💵 Valor total NOVO: R$ ${r.totalNovo.toFixed(2)}
📊 Variação total: R$ ${r.variacaoTotal > 0 ? '+' : ''}${r.variacaoTotal.toFixed(2)}
📊 Percentual total: ${r.percentualTotal > 0 ? '+' : ''}${r.percentualTotal.toFixed(2)}%

📊 VARIAÇÕES
--------------------------------------------
📈 Produtos que AUMENTARAM: ${r.produtosAumentaram}
📉 Produtos que DIMINUÍRAM: ${r.produtosDiminuram}
➖ Produtos que FICARAM IGUAIS: ${r.produtosIguais}

💰 MÉDIA DE AUMENTO (só quem aumentou): ${r.mediaAumento.toFixed(2)}%
📊 MÉDIA GERAL (todos produtos): ${r.mediaGeral.toFixed(2)}%

============================================
🔝 TOP 10 PRODUTOS QUE MAIS AUMENTARAM
============================================\n`;

    if (r.top10Aumentos.length > 0) {
      r.top10Aumentos.forEach((item, index) => {
        txt += `
${index + 1}. ${item.produto}
   Preço Antigo: R$ ${item.precoAntigo.toFixed(2)}
   Preço Novo: R$ ${item.precoNovo.toFixed(2)}
   Aumento: R$ ${item.variacao.toFixed(2)} (${item.percentualVariacao.toFixed(2)}%)
`;
      });
    } else {
      txt += `\n   Nenhum produto aumentou! 🎉\n`;
    }

    if (r.top10Diminuicoes.length > 0) {
      txt += `
============================================
📉 TOP 10 PRODUTOS QUE MAIS DIMINUÍRAM
============================================\n`;

      r.top10Diminuicoes.forEach((item, index) => {
        txt += `
${index + 1}. ${item.produto}
   Preço Antigo: R$ ${item.precoAntigo.toFixed(2)}
   Preço Novo: R$ ${item.precoNovo.toFixed(2)}
   Redução: R$ ${Math.abs(item.variacao).toFixed(2)} (${Math.abs(item.percentualVariacao).toFixed(2)}%)
`;
      });
    }

    txt += `
============================================
📋 LISTA COMPLETA DE PRODUTOS
============================================\n`;

    const sorted = [...r.comparacoes].sort((a, b) => a.produto.localeCompare(b.produto));
    sorted.forEach(item => {
      const statusEmoji = item.tipoVariacao === 'aumento' ? '📈' : 
                          item.tipoVariacao === 'diminuicao' ? '📉' : '➖';
      const statusTexto = item.status === 'encontrado' ? '✅' : '❌';
      txt += `
${statusEmoji} ${item.produto}
   Código: ${item.codigo} ${statusTexto}
   Preço Antigo: R$ ${item.precoAntigo.toFixed(2)}
   Preço Novo: R$ ${item.precoNovo.toFixed(2)}
   Variação: ${item.variacao > 0 ? '+' : ''}${item.variacao.toFixed(2)} (${item.variacao > 0 ? '+' : ''}${item.percentualVariacao.toFixed(2)}%)
`;
    });

    const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `relatorio-precos_${new Date().toISOString().slice(0,10)}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    setProgressText('✅ Relatório .txt baixado com sucesso!');
  };

  // Baixar relatório em CSV
  const baixarRelatorioCSV = () => {
    if (!relatorio) {
      alert('Gere o relatório primeiro!');
      return;
    }

    let csv = 'Código,Produto,Preço Antigo,Preço Novo,Variação (R$),Variação (%),Status\n';
    
    relatorio.comparacoes.forEach(item => {
      const statusTexto = item.status === 'encontrado' ? 'Encontrado' : 'Não Encontrado';
      csv += `${item.codigo},"${item.produto}",${item.precoAntigo.toFixed(2)},${item.precoNovo.toFixed(2)},${item.variacao.toFixed(2)},${item.percentualVariacao.toFixed(2)}%,${statusTexto}\n`;
    });

    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `relatorio-precos_${new Date().toISOString().slice(0,10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    setProgressText('✅ Relatório .csv baixado com sucesso!');
  };

  const styles = {
    container: {
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '20px',
      fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif'
    },
    header: {
      background: 'linear-gradient(135deg, #f6d365 0%, #fda085 100%)',
      color: 'white',
      padding: '30px',
      borderRadius: '15px',
      marginBottom: '30px',
      textAlign: 'center'
    },
    uploadArea: {
      border: '2px dashed #ddd',
      borderRadius: '10px',
      padding: '30px',
      textAlign: 'center',
      background: '#f9f9f9',
      transition: 'all 0.3s ease',
      cursor: 'pointer',
      marginBottom: '15px'
    },
    uploadAreaAntiga: {
      border: '2px dashed #f59e0b',
      borderRadius: '10px',
      padding: '30px',
      textAlign: 'center',
      background: '#fffbeb',
      transition: 'all 0.3s ease',
      cursor: 'pointer',
      marginBottom: '15px'
    },
    uploadAreaNova: {
      border: '2px dashed #10b981',
      borderRadius: '10px',
      padding: '30px',
      textAlign: 'center',
      background: '#ecfdf5',
      transition: 'all 0.3s ease',
      cursor: 'pointer',
      marginBottom: '15px'
    },
    fileInfo: {
      padding: '10px',
      borderRadius: '8px',
      margin: '10px 0',
      textAlign: 'center'
    },
    fileInfoAntiga: {
      background: '#fef3c7',
      color: '#92400e',
      padding: '10px',
      borderRadius: '8px',
      margin: '10px 0',
      textAlign: 'center'
    },
    fileInfoNova: {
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
      background: 'linear-gradient(135deg, #f6d365 0%, #fda085 100%)',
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
    btnDanger: {
      background: '#ef4444',
      color: 'white'
    },
    btnWhatsApp: {
      background: '#25D366',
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
      background: 'linear-gradient(90deg, #f6d365 0%, #fda085 100%)',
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
    statLabel: {
      fontSize: '14px',
      color: '#666',
      marginTop: '5px'
    },
    topList: {
      maxHeight: '400px',
      overflow: 'auto',
      background: '#1a1a2e',
      color: '#e2e8f0',
      padding: '15px',
      borderRadius: '8px',
      fontSize: '13px',
      fontFamily: 'monospace'
    },
    topItem: {
      padding: '8px 0',
      borderBottom: '1px solid #2d2d44'
    },
    increase: {
      color: '#10b981'
    },
    decrease: {
      color: '#ef4444'
    },
    doubleUpload: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '20px',
      marginBottom: '20px'
    },
    // 🆕 Estilo para o resumo
    resumoContainer: {
      background: '#1a1a2e',
      color: '#e2e8f0',
      padding: '20px',
      borderRadius: '10px',
      margin: '20px 0',
      fontFamily: 'monospace',
      fontSize: '14px',
      whiteSpace: 'pre-wrap',
      maxHeight: '500px',
      overflow: 'auto'
    },
    dateInput: {
      padding: '8px 12px',
      borderRadius: '6px',
      border: '1px solid #ddd',
      fontSize: '14px',
      margin: '5px'
    },
    dateContainer: {
      display: 'flex',
      gap: '20px',
      justifyContent: 'center',
      alignItems: 'center',
      flexWrap: 'wrap',
      padding: '15px',
      background: '#f8f9fa',
      borderRadius: '10px',
      marginBottom: '20px'
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1>📊 Comparador de Preços</h1>
        <p>Compare duas planilhas e veja as variações de preços</p>
      </div>

      {/* 🆕 Inputs para datas */}
      <div style={styles.dateContainer}>
        <div>
          <label style={{ fontWeight: '600', marginRight: '10px' }}>📅 Data ANTIGA:</label>
          <input
            type="date"
            style={styles.dateInput}
            value={dataAntiga}
            onChange={(e) => setDataAntiga(e.target.value)}
          />
        </div>
        <div>
          <label style={{ fontWeight: '600', marginRight: '10px' }}>📅 Data NOVA:</label>
          <input
            type="date"
            style={styles.dateInput}
            value={dataNova}
            onChange={(e) => setDataNova(e.target.value)}
          />
        </div>
      </div>
      
      <div style={styles.doubleUpload}>
        {/* Planilha Antiga */}
        <div>
          <h3 style={{ color: '#f59e0b' }}>📅 Planilha ANTIGA</h3>
          <div style={styles.uploadAreaAntiga} onClick={() => document.getElementById('fileInputAntiga').click()}>
            <div style={{ fontSize: '36px' }}>📄</div>
            <div>Clique para selecionar a planilha ANTIGA</div>
            <div style={{ fontSize: '12px', color: '#999', marginTop: '10px' }}>
              Preços da semana passada
            </div>
            <input
              id="fileInputAntiga"
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleUploadAntiga}
              style={{ display: 'none' }}
            />
          </div>
          {planilhaAntiga && (
            <div style={styles.fileInfoAntiga}>
              ✅ {planilhaAntiga.name} ({dadosAntigos.length} registros)
            </div>
          )}
        </div>

        {/* Planilha Nova */}
        <div>
          <h3 style={{ color: '#10b981' }}>🆕 Planilha NOVA</h3>
          <div style={styles.uploadAreaNova} onClick={() => document.getElementById('fileInputNova').click()}>
            <div style={{ fontSize: '36px' }}>📊</div>
            <div>Clique para selecionar a planilha NOVA</div>
            <div style={{ fontSize: '12px', color: '#999', marginTop: '10px' }}>
              Preços dessa semana
            </div>
            <input
              id="fileInputNova"
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleUploadNova}
              style={{ display: 'none' }}
            />
          </div>
          {planilhaNova && (
            <div style={styles.fileInfoNova}>
              ✅ {planilhaNova.name} ({dadosNovos.length} registros)
            </div>
          )}
        </div>
      </div>
      
      <div style={styles.actionButtons}>
        <button 
          style={{...styles.btn, ...styles.btnPrimary}}
          onClick={gerarRelatorio}
          disabled={isProcessing || !dadosAntigos.length || !dadosNovos.length}
        >
          {isProcessing ? '🔄 Processando...' : '📊 Gerar Relatório'}
        </button>
        
        {relatorio && (
          <>
            <button 
              style={{...styles.btn, ...styles.btnWhatsApp}}
              onClick={copiarResumo}
            >
              📱 Copiar Resumo (WhatsApp)
            </button>
            
            <button 
              style={{...styles.btn, ...styles.btnSuccess}}
              onClick={baixarRelatorioTXT}
            >
              📥 Baixar Relatório (.txt)
            </button>
            
            <button 
              style={{...styles.btn, ...styles.btnWarning}}
              onClick={baixarRelatorioCSV}
            >
              📥 Baixar CSV (Excel)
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

      {/* 🆕 Resumo em texto para WhatsApp */}
      {resumoTexto && (
        <div style={styles.infoPanel}>
          <h3>📱 Resumo para WhatsApp</h3>
          <p style={{ fontSize: '14px', color: '#666', marginBottom: '15px' }}>
            Clique em "Copiar Resumo" para enviar no WhatsApp ou selecione o texto abaixo e copie manualmente.
          </p>
          <div style={styles.resumoContainer}>
            {resumoTexto}
          </div>
        </div>
      )}
      
      {relatorio && (
        <>
          <div style={styles.infoPanel}>
            <h3>📈 Resumo Geral</h3>
            <div style={styles.stats}>
              <div style={styles.statCard}>
                <div style={{...styles.statValue, color: '#f59e0b'}}>{relatorio.totalPlanilhaAntiga}</div>
                <div style={styles.statLabel}>Total (Antiga)</div>
              </div>
              <div style={styles.statCard}>
                <div style={{...styles.statValue, color: '#10b981'}}>{relatorio.totalPlanilhaNova}</div>
                <div style={styles.statLabel}>Total (Nova)</div>
              </div>
              <div style={styles.statCard}>
                <div style={{...styles.statValue, color: '#6366f1'}}>{relatorio.produtosEncontrados}</div>
                <div style={styles.statLabel}>Encontrados</div>
              </div>
              <div style={styles.statCard}>
                <div style={{...styles.statValue, color: '#ef4444'}}>{relatorio.produtosNaoEncontrados}</div>
                <div style={styles.statLabel}>Não Encontrados</div>
              </div>
            </div>
            
            <div style={{...styles.stats, marginTop: '20px'}}>
              <div style={{...styles.statCard, background: '#fef3c7'}}>
                <div style={{...styles.statValue, color: '#f59e0b'}}>📈 {relatorio.produtosAumentaram}</div>
                <div style={styles.statLabel}>Aumentaram</div>
              </div>
              <div style={{...styles.statCard, background: '#fce4ec'}}>
                <div style={{...styles.statValue, color: '#ef4444'}}>📉 {relatorio.produtosDiminuram}</div>
                <div style={styles.statLabel}>Diminuíram</div>
              </div>
              <div style={{...styles.statCard, background: '#e8f5e9'}}>
                <div style={{...styles.statValue, color: '#10b981'}}>➖ {relatorio.produtosIguais}</div>
                <div style={styles.statLabel}>Iguais</div>
              </div>
            </div>

            <div style={{...styles.stats, marginTop: '20px'}}>
              <div style={{...styles.statCard, background: '#e3f2fd'}}>
                <div style={{...styles.statValue, color: '#1565c0'}}>💰 {relatorio.mediaAumento.toFixed(2)}%</div>
                <div style={styles.statLabel}>Média de Aumento</div>
              </div>
              <div style={{...styles.statCard, background: '#e0f7fa'}}>
                <div style={{...styles.statValue, color: '#00838f'}}>📊 {relatorio.mediaGeral.toFixed(2)}%</div>
                <div style={styles.statLabel}>Média Geral</div>
              </div>
              <div style={{...styles.statCard, background: '#f3e5f5'}}>
                <div style={{...styles.statValue, color: '#6a1b9a'}}>R$ {relatorio.variacaoTotal.toFixed(2)}</div>
                <div style={styles.statLabel}>Variação Total</div>
              </div>
              <div style={{...styles.statCard, background: '#fff3e0'}}>
                <div style={{...styles.statValue, color: '#e65100'}}>{relatorio.percentualTotal.toFixed(2)}%</div>
                <div style={styles.statLabel}>% Variação Total</div>
              </div>
            </div>
          </div>

          {relatorio.top10Aumentos.length > 0 && (
            <div style={styles.infoPanel}>
              <h3>🔝 TOP 10 Produtos que MAIS Aumentaram</h3>
              <div style={styles.topList}>
                {relatorio.top10Aumentos.map((item, index) => (
                  <div key={index} style={styles.topItem}>
                    {index + 1}. {item.produto} 
                    <span style={styles.increase}> ↑ +{item.percentualVariacao.toFixed(2)}%</span>
                    <span style={{color: '#94a3b8', fontSize: '12px', marginLeft: '10px'}}>
                      R$ {item.precoAntigo.toFixed(2)} → R$ {item.precoNovo.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {relatorio.top10Diminuicoes.length > 0 && (
            <div style={styles.infoPanel}>
              <h3>📉 TOP 10 Produtos que MAIS Diminuíram</h3>
              <div style={styles.topList}>
                {relatorio.top10Diminuicoes.map((item, index) => (
                  <div key={index} style={styles.topItem}>
                    {index + 1}. {item.produto}
                    <span style={styles.decrease}> ↓ {item.percentualVariacao.toFixed(2)}%</span>
                    <span style={{color: '#94a3b8', fontSize: '12px', marginLeft: '10px'}}>
                      R$ {item.precoAntigo.toFixed(2)} → R$ {item.precoNovo.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}