// pages/prospectar-clientes.js (VERSÃO COM ABAS E DASHBOARD)
import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import FiltrosProspeccaoAvancado from '../components/FiltrosProspeccaoAvancado';
import * as XLSX from 'xlsx';

// Importa o JSON diretamente
import cidadesPorEstado from '../public/cidades_por_estado.json';

const ProspectarClientes = () => {
  // Estado para controle de autenticação
  const [autenticado, setAutenticado] = useState(false);
  const [senhaDigitada, setSenhaDigitada] = useState('');
  const [erroLogin, setErroLogin] = useState(false);
  const [mostrarLogin, setMostrarLogin] = useState(true);

  // Estado para controle de abas
  const [abaAtiva, setAbaAtiva] = useState('prospeccao'); // 'prospeccao' ou 'dashboard'

  const [resultados, setResultados] = useState([]);
  const [todosResultados, setTodosResultados] = useState([]);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [totalRegistros, setTotalRegistros] = useState(0);
  const itensPorPagina = 20;

  const [cnaesDisponiveis, setCnaesDisponiveis] = useState([]);
  const [cidadesDisponiveis, setCidadesDisponiveis] = useState([]);
  const [ufSelecionada, setUfSelecionada] = useState('SP'); // Estado inicial SP

  // Estado para o Dashboard
  const [dadosDashboard, setDadosDashboard] = useState(null);
  const [loadingDashboard, setLoadingDashboard] = useState(false);

  // Efeito para verificar autenticação ao carregar a página
  useEffect(() => {
    const autenticadoStorage = localStorage.getItem('pmgAutenticado');
    if (autenticadoStorage === 'true') {
      setAutenticado(true);
      setMostrarLogin(false);
    }
  }, []);

  // Função para buscar dados do dashboard
  const buscarDadosDashboard = async () => {
    setLoadingDashboard(true);
    try {
      const response = await fetch('/api/dashboard-analitico');
      const data = await response.json();
      if (data.success) {
        setDadosDashboard(data.dados);
      }
    } catch (error) {
      console.error('Erro ao buscar dashboard:', error);
    } finally {
      setLoadingDashboard(false);
    }
  };

  // Carregar dashboard quando mudar para aba
  useEffect(() => {
    if (autenticado && abaAtiva === 'dashboard' && !dadosDashboard) {
      buscarDadosDashboard();
    }
  }, [abaAtiva, autenticado]);

  // Função de login
  const handleLogin = (e) => {
    e.preventDefault();
    
    if (senhaDigitada === 'PMG@2024') {
      setAutenticado(true);
      setErroLogin(false);
      setMostrarLogin(false);
      localStorage.setItem('pmgAutenticado', 'true');
    } else {
      setErroLogin(true);
      setSenhaDigitada('');
    }
  };

  // Função de logout
  const handleLogout = () => {
    setAutenticado(false);
    setMostrarLogin(true);
    setSenhaDigitada('');
    localStorage.removeItem('pmgAutenticado');
  };

  // Carregar CNAEs
  useEffect(() => {
    if (autenticado) {
      carregarCNAEs();
    }
  }, [autenticado]);

  // Atualizar cidades quando UF mudar
  useEffect(() => {
    if (autenticado) {
      console.log('UF selecionada mudou para:', ufSelecionada);
      atualizarCidadesPorUF(ufSelecionada);
    }
  }, [ufSelecionada, autenticado]);

  // Efeito para buscar quando página mudar
  useEffect(() => {
    if (autenticado && paginaAtual > 1 && totalRegistros > 0) {
      console.log('Página alterada para:', paginaAtual);
    }
  }, [paginaAtual, autenticado]);

  // Carregar CNAEs
  const carregarCNAEs = async () => {
    try {
      const resCNAE = await fetch('/cnaes.json');
      if (resCNAE.ok) {
        const dataCNAE = await resCNAE.json();
        setCnaesDisponiveis(dataCNAE);
      } else {
        // CNAEs padrão para Food Service
        setCnaesDisponiveis([
          {"codigo": "5611201", "descricao": "Restaurantes e outros estabelecimentos de serviço de alimentação"},
          {"codigo": "5611202", "descricao": "Restaurantes e similares"},
          {"codigo": "5611203", "descricao": "Lanchonetes, casas de chá, de sucos e similares"},
          {"codigo": "5611204", "descricao": "Bares e outros estabelecimentos especializados em servir bebidas"},
          {"codigo": "5611205", "descricao": "Cantinas e outros estabelecimentos de alimentação coletiva"},
          {"codigo": "5612100", "descricao": "Serviços ambulantes de alimentação"},
          {"codigo": "5620101", "descricao": "Fornecimento de alimentos preparados para empresas"},
          {"codigo": "5620102", "descricao": "Serviços de alimentação para eventos e recepções"},
          {"codigo": "5620103", "descricao": "Preparação de alimentos para consumo imediato sob encomenda"},
          {"codigo": "4721101", "descricao": "Mercearias e minimercados"},
          {"codigo": "4721102", "descricao": "Padarias e confeitarias"},
          {"codigo": "4723700", "descricao": "Comércio varejista de bebidas"},
          {"codigo": "4711301", "descricao": "Hipermercados"},
          {"codigo": "4711302", "descricao": "Supermercados"},
          {"codigo": "4712100", "descricao": "Minimercados, mercearias e armazéns"},
          {"codigo": "4631401", "descricao": "Comércio atacadista de produtos alimentícios"},
          {"codigo": "4631402", "descricao": "Comércio atacadista de produtos alimentícios em geral"},
          {"codigo": "4631700", "descricao": "Comércio atacadista de bebidas"},
          {"codigo": "4633500", "descricao": "Conferência atacadista de bebidas"},
          {"codigo": "4633700", "descricao": "Comércio atacadista de produtos alimentícios em geral"}, 
          {"codigo": "5510801", "descricao": "Hotéis"},
          {"codigo": "5510802", "descricao": "Apart-hotéis"},
          {"codigo": "5510803", "descricao": "Motéis"}, 
          {"codigo": "5611101", "descricao": "Restaurantes e similares com serviço completo"},
          {"codigo": "5611102", "descricao": "Restaurantes self-service"},
          {"codigo": "5611103", "descricao": "Churrascarias"},
          {"codigo": "5611104", "descricao": "Pizzarias"},
        ]);
      }
    } catch (error) {
      console.error('Usando CNAEs padrão:', error);
      setCnaesDisponiveis([
        { codigo: '5611201', descricao: 'Restaurantes e similares' },
        { codigo: '4721102', descricao: 'Padarias e confeitarias' },
        { codigo: '4711301', descricao: 'Supermercados' },
        { codigo: '4633500', descricao: 'Comércio atacadista de bebidas' },
      ]);
    }
  };

  // Função para atualizar cidades baseado na UF
  const atualizarCidadesPorUF = (uf) => {
    console.log('Atualizando cidades para UF:', uf);
    
    if (!uf) {
      setCidadesDisponiveis([]);
      return;
    }
    
    // Usa os dados do JSON importado
    if (uf === 'SP' && cidadesPorEstado.SP) {
      const cidadesSP = cidadesPorEstado.SP.sort();
      console.log(`Carregando ${cidadesSP.length} cidades de SP`);
      setCidadesDisponiveis(cidadesSP);
      setStatus(`📍 ${cidadesSP.length} cidades de SP disponíveis`);
    } else if (uf === 'MG' && cidadesPorEstado.MG) {
      const cidadesMG = cidadesPorEstado.MG.sort();
      console.log(`Carregando ${cidadesMG.length} cidades de MG`);
      setCidadesDisponiveis(cidadesMG);
      setStatus(`📍 ${cidadesMG.length} cidades de MG disponíveis`);
    } else {
      console.log(`Nenhuma cidade encontrada para ${uf}`);
      setCidadesDisponiveis([]);
      setStatus(`⚠️ Nenhuma cidade encontrada para ${uf}`);
    }
  };

  // Função para lidar com mudança de UF (vem do componente filho)
  const handleUFChange = (uf) => {
    console.log('Pai recebeu UF:', uf);
    setUfSelecionada(uf);
  };

  // Estado para armazenar os filtros atuais para re-busca
  const [filtrosAtuais, setFiltrosAtuais] = useState({});

  const handleBuscar = async (filtros) => {
    setLoading(true);
    setStatus('🔍 Buscando no banco de dados...');
    setPaginaAtual(1); // Resetar para primeira página
    
    try {
      // Armazenar filtros para possíveis re-buscas de página
      setFiltrosAtuais(filtros);
      
      // Adiciona UF ativa aos filtros se não estiver presente
      const filtrosCompletos = {
        ...filtros,
        uf: filtros.uf && filtros.uf.length > 0 ? filtros.uf : [ufSelecionada].filter(Boolean),
        pagina: 1, // Sempre começar na página 1
        limite: itensPorPagina
      };

      console.log('Enviando filtros para API:', filtrosCompletos);

      const response = await fetch('/api/buscar-cnpj-avancado', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(filtrosCompletos),
      });

      const data = await response.json();
      console.log('Resposta da API:', data);
      
      if (data.success) {
        setResultados(data.dados || []);
        setTodosResultados(data.todosDados || []);
        setTotalRegistros(data.total || 0);
        setTotalPaginas(data.totalPaginas || 1);
        
        if (data.total > 0) {
          setStatus(`✅ ${data.total.toLocaleString()} empresas encontradas! Página 1 de ${data.totalPaginas}`);
        } else {
          setStatus('🔍 Nenhuma empresa encontrada com esses filtros');
        }
      } else {
        setStatus(`❌ Erro: ${data.error || 'Erro na busca'}`);
      }
    } catch (error) {
      setStatus('❌ Erro de conexão com o servidor');
      console.error('Erro na busca:', error);
    } finally {
      setLoading(false);
    }
  };

  // Função para buscar página específica
  const buscarPagina = async (pagina) => {
    if (!filtrosAtuais || Object.keys(filtrosAtuais).length === 0) return;
    
    setLoading(true);
    setStatus(`🔄 Buscando página ${pagina}...`);
    
    try {
      const filtrosCompletos = {
        ...filtrosAtuais,
        uf: filtrosAtuais.uf && filtrosAtuais.uf.length > 0 ? filtrosAtuais.uf : [ufSelecionada].filter(Boolean),
        pagina: pagina,
        limite: itensPorPagina
      };

      const response = await fetch('/api/buscar-cnpj-avancado', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(filtrosCompletos),
      });

      const data = await response.json();
      
      if (data.success) {
        setResultados(data.dados || []);
        setPaginaAtual(pagina);
        setStatus(`✅ Página ${pagina} de ${totalPaginas} | Total: ${totalRegistros.toLocaleString()} empresas`);
      } else {
        setStatus(`❌ Erro ao buscar página ${pagina}`);
      }
    } catch (error) {
      setStatus('❌ Erro de conexão');
      console.error('Erro ao buscar página:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportarExcel = () => {
    if (todosResultados.length === 0) {
      alert('Nenhum dado para exportar! Faça uma busca primeiro.');
      return;
    }

    const dadosExportar = todosResultados.map(empresa => ({
      'CNPJ': empresa.cnpj || '',
      'CNPJ Numérico': empresa.cnpj?.replace(/\D/g, '') || '',
      'RAZÃO SOCIAL': empresa.razaoSocial || '',
      'NOME FANTASIA': empresa.nomeFantasia || '',
      'PORTE': empresa.porte || '',
      'SITUAÇÃO': empresa.situacaoCadastral || '',
      'DATA ABERTURA': empresa.dataAbertura ? 
        `${empresa.dataAbertura.substring(0,4)}-${empresa.dataAbertura.substring(4,6)}-${empresa.dataAbertura.substring(6,8)}` : '',
      'CAPITAL SOCIAL': empresa.capitalSocial || 0,
      'CNAE PRINCIPAL': empresa.cnae_fiscal || empresa.cnaeFiscal || '',
      'DESCRIÇÃO CNAE': empresa.cnaeFiscalDescricao || '',
      'NATUREZA JURÍDICA': empresa.naturezaJuridica || '',
      'LOGRADOURO': empresa.logradouro || '',
      'NÚMERO': empresa.numero || '',
      'COMPLEMENTO': empresa.complemento || '',
      'BAIRRO': empresa.bairro || '',
      'MUNICÍPIO': empresa.municipio || '',
      'UF': empresa.uf || '',
      'CEP': empresa.cep || '',
      'DDD': empresa.ddd || '',
      'TELEFONE 1': empresa.telefone1 || '',
      'TELEFONE 2': empresa.telefone2 || '',
      'E-MAIL': empresa.email || '',
      'MATRIZ/FILIAL': empresa.identificador_matriz_filial === '1' ? 'MATRIZ' : 'FILIAL',
      'TIPO TELEFONE': empresa.telefone1?.startsWith('9') ? 'CELULAR' : 'FIXO'
    }));

    const ws = XLSX.utils.json_to_sheet(dadosExportar);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Clientes Potenciais");

    const dataHoje = new Date().toLocaleDateString('pt-BR');
    const nomeArquivo = `clientes_potenciais_${dataHoje.replace(/\//g, '-')}_${todosResultados.length}_empresas.xlsx`;
    XLSX.writeFile(wb, nomeArquivo);
    
    setStatus(`📥 Arquivo "${nomeArquivo}" baixado com ${todosResultados.length} empresas!`);
  };

  const handlePaginaChange = (novaPagina) => {
    if (novaPagina >= 1 && novaPagina <= totalPaginas) {
      buscarPagina(novaPagina);
    }
  };

  const renderizarPaginacao = () => {
    if (totalPaginas <= 1) return null;
    
    const paginas = [];
    const maxBotoes = 5;
    
    let inicio = Math.max(1, paginaAtual - Math.floor(maxBotoes / 2));
    let fim = Math.min(totalPaginas, inicio + maxBotoes - 1);
    
    if (fim - inicio + 1 < maxBotoes) {
      inicio = Math.max(1, fim - maxBotoes + 1);
    }
    
    for (let i = inicio; i <= fim; i++) {
      paginas.push(
        <button
          key={i}
          onClick={() => handlePaginaChange(i)}
          style={{
            padding: '8px 12px',
            backgroundColor: paginaAtual === i ? '#095400' : 'white',
            color: paginaAtual === i ? 'white' : '#095400',
            border: '1px solid #095400',
            borderRadius: '4px',
            cursor: 'pointer',
            margin: '0 2px',
            fontWeight: paginaAtual === i ? 'bold' : 'normal',
            transition: 'all 0.2s',
            minWidth: '40px'
          }}
        >
          {i}
        </button>
      );
    }
    
    return (
      <div style={styles.paginacao}>
        <button
          onClick={() => handlePaginaChange(1)}
          disabled={paginaAtual === 1 || loading}
          style={styles.botaoPagina}
        >
          ⏮️ Primeira
        </button>
        
        <button
          onClick={() => handlePaginaChange(paginaAtual - 1)}
          disabled={paginaAtual === 1 || loading}
          style={styles.botaoPagina}
        >
          ◀️ Anterior
        </button>
        
        <div style={styles.numerosPagina}>
          {paginas}
        </div>
        
        <button
          onClick={() => handlePaginaChange(paginaAtual + 1)}
          disabled={paginaAtual === totalPaginas || loading}
          style={styles.botaoPagina}
        >
          Próxima ▶️
        </button>
        
        <button
          onClick={() => handlePaginaChange(totalPaginas)}
          disabled={paginaAtual === totalPaginas || loading}
          style={styles.botaoPagina}
        >
          Última ⏭️
        </button>
      </div>
    );
  };

  // Calcular estatísticas dos resultados atuais
  const estatisticas = {
    total: resultados.length,
    mei: resultados.filter(e => e.porte === 'MEI').length,
    me: resultados.filter(e => e.porte === 'ME').length,
    epp: resultados.filter(e => e.porte === 'EPP').length,
    ativas: resultados.filter(e => e.situacaoCadastral === 'ATIVA').length,
    comEmail: resultados.filter(e => e.email && e.email.trim() !== '').length,
    comTelefone: resultados.filter(e => e.telefone1 && e.telefone1.trim() !== '').length,
  };

  // =============================================
  // COMPONENTE DO DASHBOARD
  // =============================================
  const renderDashboard = () => {
    if (loadingDashboard) {
      return (
        <div style={styles.loadingDashboard}>
          <div style={styles.spinner}></div>
          <p>Carregando dashboard analítico...</p>
        </div>
      );
    }

    if (!dadosDashboard) {
      return (
        <div style={styles.semDadosDashboard}>
          <h3>📊 Dashboard Analítico</h3>
          <p>Clique no botão abaixo para carregar os dados:</p>
          <button onClick={buscarDadosDashboard} style={styles.botaoCarregarDashboard}>
            🔄 Carregar Dashboard
          </button>
        </div>
      );
    }

    return (
      <div style={styles.dashboardContainer}>
        <h2 style={styles.dashboardTitle}>📊 DASHBOARD DE INTELIGÊNCIA COMERCIAL</h2>
        
        {/* CARDS COM DADOS GERAIS */}
        <div style={styles.cardsContainer}>
          <div style={styles.card}>
            <div style={styles.cardIcon}>🏢</div>
            <div style={styles.cardContent}>
              <div style={styles.cardValue}>{dadosDashboard.gerais?.total_nao_mei?.toLocaleString() || '0'}</div>
              <div style={styles.cardLabel}>Empresas NÃO-MEI</div>
            </div>
          </div>
          
          <div style={styles.card}>
            <div style={styles.cardIcon}>📍</div>
            <div style={styles.cardContent}>
              <div style={styles.cardValue}>{dadosDashboard.gerais?.total_cidades || '0'}</div>
              <div style={styles.cardLabel}>Cidades (SP+MG)</div>
            </div>
          </div>
          
          <div style={styles.card}>
            <div style={styles.cardIcon}>💰</div>
            <div style={styles.cardContent}>
              <div style={styles.cardValue}>R$ {parseFloat(dadosDashboard.gerais?.capital_medio || 0).toLocaleString('pt-BR', { minimumFractionDigits: 0 })}</div>
              <div style={styles.cardLabel}>Capital Médio</div>
            </div>
          </div>
          
          <div style={styles.card}>
            <div style={styles.cardIcon}>📞</div>
            <div style={styles.cardContent}>
              <div style={styles.cardValue}>{dadosDashboard.taxaContato?.percentual_telefone || '0'}%</div>
              <div style={styles.cardLabel}>Com Telefone</div>
            </div>
          </div>
        </div>

        {/* TOP CIDADES */}
        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>📍 TOP 10 CIDADES COM MAIS EMPRESAS</h3>
          <div style={styles.tableContainer}>
            <table style={styles.dashboardTable}>
              <thead>
                <tr>
                  <th>Posição</th>
                  <th>Cidade/UF</th>
                  <th>Empresas</th>
                  <th>Capital Médio</th>
                  <th>Grandes Empresas</th>
                </tr>
              </thead>
              <tbody>
                {dadosDashboard.topCidadesGeral?.map((cidade, index) => (
                  <tr key={index}>
                    <td style={styles.rankCell}>
                      <span style={styles.rankBadge(index + 1)}>{index + 1}º</span>
                    </td>
                    <td>
                      <strong>{cidade.cidade}</strong>
                      <div style={styles.ufBadge}>{cidade.uf}</div>
                    </td>
                    <td style={styles.numberCell}>{cidade.quantidade}</td>
                    <td style={styles.moneyCell}>R$ {parseFloat(cidade.capital_medio || 0).toLocaleString('pt-BR', { minimumFractionDigits: 0 })}</td>
                    <td style={styles.numberCell}>{cidade.grandes_empresas || 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* TOP PIZZARIAS */}
        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>🍕 TOP 10 CIDADES COM PIZZARIAS</h3>
          <div style={styles.gridContainer}>
            {dadosDashboard.topCidadesPizzarias?.map((cidade, index) => (
              <div key={index} style={styles.gridCard}>
                <div style={styles.gridCardHeader}>
                  <span style={styles.gridRank}>{index + 1}º</span>
                  <h4>{cidade.cidade}/{cidade.uf}</h4>
                </div>
                <div style={styles.gridCardBody}>
                  <div style={styles.gridStat}>
                    <div style={styles.gridStatValue}>{cidade.quantidade_pizzarias}</div>
                    <div style={styles.gridStatLabel}>Pizzarias</div>
                  </div>
                  <div style={styles.gridStat}>
                    <div style={styles.gridStatValue}>R$ {parseFloat(cidade.capital_medio || 0).toLocaleString('pt-BR', { minimumFractionDigits: 0 })}</div>
                    <div style={styles.gridStatLabel}>Capital Médio</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* SEGMENTOS */}
        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>🎯 SEGMENTOS MAIS PROMISSORES</h3>
          <div style={styles.segmentosContainer}>
            {dadosDashboard.segmentosPromissores?.map((segmento, index) => (
              <div key={index} style={styles.segmentoItem}>
                <div style={styles.segmentoHeader}>
                  <div style={styles.segmentoIcon}>
                    {segmento.segmento.includes('Supermercado') ? '🏪' :
                     segmento.segmento.includes('Restaurante') ? '🍽️' :
                     segmento.segmento.includes('Cozinha') ? '🏭' :
                     segmento.segmento.includes('Atacadista') ? '📦' :
                     segmento.segmento.includes('Padaria') ? '🥐' :
                     segmento.segmento.includes('Hotel') ? '🏨' :
                     segmento.segmento.includes('Bar') ? '🍻' : '🏢'}
                  </div>
                  <div style={styles.segmentoTitle}>{segmento.segmento}</div>
                </div>
                <div style={styles.segmentoStats}>
                  <div style={styles.segmentoStat}>
                    <div style={styles.segmentoStatValue}>{segmento.quantidade?.toLocaleString()}</div>
                    <div style={styles.segmentoStatLabel}>Empresas</div>
                  </div>
                  <div style={styles.segmentoStat}>
                    <div style={styles.segmentoStatValue}>R$ {parseFloat(segmento.capital_medio || 0).toLocaleString('pt-BR', { minimumFractionDigits: 0 })}</div>
                    <div style={styles.segmentoStatLabel}>Capital Médio</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* BOTÃO PARA VOLTAR A PROSPECÇÃO */}
        <div style={styles.dashboardFooter}>
          <button 
            onClick={() => setAbaAtiva('prospeccao')}
            style={styles.botaoVoltarProspeccao}
          >
            🔙 Voltar para Prospecção
          </button>
        </div>
      </div>
    );
  };

  // =============================================
  // COMPONENTE DE PROSPECÇÃO (ABA PRINCIPAL)
  // =============================================
  const renderProspeccao = () => {
    return (
      <>
        {/* Filtros Avançados */}
        <FiltrosProspeccaoAvancado 
          onBuscar={handleBuscar} 
          loading={loading}
          cnaesDisponiveis={cnaesDisponiveis}
          cidadesDisponiveis={cidadesDisponiveis}
          onUFChange={handleUFChange}
          ufSelecionada={ufSelecionada}
        />

        {/* Botão Exportar */}
        {todosResultados.length > 0 && (
          <div style={styles.exportarContainer}>
            <button
              onClick={exportarExcel}
              style={styles.botaoExportar}
              disabled={loading}
            >
              📥 EXPORTAR EXCEL COMPLETO ({todosResultados.length} empresas)
            </button>
            <small style={styles.exportarInfo}>
              O arquivo incluirá todas as {todosResultados.length} empresas encontradas na busca
            </small>
          </div>
        )}

        {/* Resultados */}
        {loading ? (
          <div style={styles.loading}>
            <div style={styles.spinner}></div>
            <p>Buscando empresas no banco de dados...</p>
            <p style={styles.loadingDetail}>Consultando base de dados</p>
          </div>
        ) : resultados.length > 0 ? (
          <>
            {/* Estatísticas em tempo real */}
            <div style={styles.estatisticas}>
              <h3>📊 ESTATÍSTICAS DOS RESULTADOS ATUAIS (Página {paginaAtual})</h3>
              <div style={styles.estatisticasGrid}>
                <div style={styles.estatisticaItem}>
                  <div style={styles.estatisticaValor}>{estatisticas.total}</div>
                  <div style={styles.estatisticaLabel}>Empresas nesta página</div>
                </div>
                <div style={styles.estatisticaItem}>
                  <div style={styles.estatisticaValor}>{estatisticas.mei}</div>
                  <div style={styles.estatisticaLabel}>MEIs</div>
                </div>
                <div style={styles.estatisticaItem}>
                  <div style={styles.estatisticaValor}>{estatisticas.me}</div>
                  <div style={styles.estatisticaLabel}>MEs</div>
                </div>
                <div style={styles.estatisticaItem}>
                  <div style={styles.estatisticaValor}>{estatisticas.epp}</div>
                  <div style={styles.estatisticaLabel}>EPPs</div>
                </div>
                <div style={styles.estatisticaItem}>
                  <div style={styles.estatisticaValor}>{estatisticas.ativas}</div>
                  <div style={styles.estatisticaLabel}>Ativas</div>
                </div>
                <div style={styles.estatisticaItem}>
                  <div style={styles.estatisticaValor}>{estatisticas.comEmail}</div>
                  <div style={styles.estatisticaLabel}>Com E-mail</div>
                </div>
                <div style={styles.estatisticaItem}>
                  <div style={styles.estatisticaValor}>{estatisticas.comTelefone}</div>
                  <div style={styles.estatisticaLabel}>Com Telefone</div>
                </div>
              </div>
            </div>

            {/* Tabela de Resultados */}
            <div style={styles.tabelaContainer}>
              <table style={styles.tabela}>
                <thead>
                  <tr style={styles.cabecalho}>
                    <th>CNPJ</th>
                    <th>Razão Social</th>
                    <th>Nome Fantasia</th>
                    <th>Porte</th>
                    <th>Situação</th>
                    <th>CNAE</th>
                    <th>Município/UF</th>
                    <th>Telefone</th>
                    <th>Email</th>
                  </tr>
                </thead>
                <tbody>
                  {resultados.map((empresa, index) => (
                    <tr 
                      key={index} 
                      className="hover-row"
                      style={styles.linha}
                    >
                      <td style={styles.celula}>
                        <strong>{empresa.cnpj}</strong>
                      </td>
                      <td style={styles.celula}>{empresa.razaoSocial}</td>
                      <td style={styles.celula}>{empresa.nomeFantasia}</td>
                      <td style={styles.celula}>
                        <span style={{
                          color: empresa.porte === 'MEI' ? '#28a745' : 
                                 empresa.porte === 'ME' ? '#17a2b8' : 
                                 empresa.porte === 'EPP' ? '#ffc107' : '#6c757d',
                          fontWeight: 'bold',
                          padding: '4px 8px',
                          borderRadius: '4px',
                          backgroundColor: empresa.porte === 'MEI' ? '#d4edda' : 
                                         empresa.porte === 'ME' ? '#d1ecf1' : 
                                         empresa.porte === 'EPP' ? '#fff3cd' : '#f8f9fa',
                          display: 'inline-block'
                        }}>
                          {empresa.porte}
                        </span>
                      </td>
                      <td style={styles.celula}>
                        <span style={{
                          color: empresa.situacaoCadastral === 'ATIVA' ? '#28a745' : '#dc3545',
                          fontWeight: 'bold'
                        }}>
                          {empresa.situacaoCadastral}
                        </span>
                      </td>
                      <td style={styles.celula}>
                        <div style={{fontSize: '12px'}}>
                          <div><strong>{empresa.cnae_fiscal || empresa.cnaeFiscal}</strong></div>
                        </div>
                      </td>
                      <td style={styles.celula}>
                        <div>
                          <div>{empresa.municipio}</div>
                          <div style={{color: '#095400', fontWeight: 'bold'}}>{empresa.uf}</div>
                        </div>
                      </td>
                      <td style={styles.celula}>
                        {empresa.telefone1 ? (
                          <div>
                            <div>({empresa.ddd}) {empresa.telefone1}</div>
                            {empresa.telefone2 && (
                              <div style={{fontSize: '12px', color: '#666'}}>
                                ({empresa.ddd}) {empresa.telefone2}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span style={{color: '#999', fontStyle: 'italic'}}>
                            Não informado
                          </span>
                        )}
                      </td>
                      <td style={styles.celula}>
                        {empresa.email ? (
                          <a 
                            href={`mailto:${empresa.email}`} 
                            style={styles.emailLink}
                            title={empresa.email}
                          >
                            {empresa.email.length > 20 ? empresa.email.substring(0, 20) + '...' : empresa.email}
                          </a>
                        ) : (
                          <span style={{color: '#999', fontStyle: 'italic'}}>
                            Não informado
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Paginação */}
            {renderizarPaginacao()}
          </>
        ) : (
          <div style={styles.semResultados}>
            <div style={styles.semResultadosIcon}>🔍</div>
            <h3>Nenhum resultado encontrado</h3>
            <p>Experimente ajustar os filtros ou ampliar a busca</p>
            {ufSelecionada && (
              <p style={{fontSize: '14px', color: '#666', marginTop: '10px'}}>
                Estado selecionado: {ufSelecionada} | 
                Cidades disponíveis: {cidadesDisponiveis.length}
              </p>
            )}
          </div>
        )}
      </>
    );
  };

  // TELA DE LOGIN
  if (mostrarLogin) {
    return (
      <div style={styles.loginContainer}>
        <Head>
          <title>Acesso Restrito | PMG Atacadista</title>
          <meta name="description" content="Área restrita do sistema de prospecção" />
        </Head>

        <div style={styles.loginBox}>
          <div style={styles.loginHeader}>
            <h1 style={styles.loginTitle}>🔒 ACESSO RESTRITO</h1>
            <p style={styles.loginSubtitle}>
              Sistema de Prospecção Avançada de Clientes
            </p>
          </div>

          <form onSubmit={handleLogin} style={styles.loginForm}>
            <div style={styles.formGroup}>
              <label htmlFor="senha" style={styles.loginLabel}>
                Digite a senha de acesso:
              </label>
              <input
                type="password"
                id="senha"
                value={senhaDigitada}
                onChange={(e) => {
                  setSenhaDigitada(e.target.value);
                  setErroLogin(false);
                }}
                style={{
                  ...styles.loginInput,
                  borderColor: erroLogin ? '#dc3545' : '#095400'
                }}
                placeholder="Digite a senha"
                autoComplete="off"
                autoFocus
              />
              {erroLogin && (
                <div style={styles.erroMensagem}>
                  ❌ Senha incorreta. Tente novamente.
                </div>
              )}
            </div>

            <button type="submit" style={styles.loginButton}>
              🔐 ENTRAR NO SISTEMA
            </button>

            <div style={styles.loginInfo}>
              <p>📋 <strong>Informação:</strong> Esta área é restrita para uso autorizado.</p>
              <p style={styles.dicaSenha}>💡 Dica: Você Sabe, que eu sei. bora Vender!</p>
            </div>
          </form>

          <div style={styles.loginFooter}>
            <p>© {new Date().getFullYear()} Marques VendasPMG - Sistema Interno</p>
          </div>
        </div>
      </div>
    );
  }

  // CONTEÚDO PRINCIPAL (após login) COM ABAS
  return (
    <>
      <Head>
        <title>Prospecção Avançada | Marques VendasPMG</title>
        <meta name="description" content="Sistema avançado de prospecção de clientes" />
      </Head>

      {/* Barra de logout */}
      <div style={styles.logoutBar}>
        <div style={styles.logoutContainer}>
          <span style={styles.welcomeMessage}>
            👋 Bem-vindo ao Sistema de Prospecção
          </span>
          <div style={styles.logoutActions}>
            {/* Botão do Dashboard */}
            <button 
              onClick={() => setAbaAtiva('dashboard')}
              style={{
                ...styles.dashboardButton,
                backgroundColor: abaAtiva === 'dashboard' ? '#0a6d00' : 'transparent'
              }}
            >
              📊 Dashboard
            </button>
            
            {/* Botão de Logout */}
            <button onClick={handleLogout} style={styles.logoutButton}>
              🔓 SAIR
            </button>
          </div>
        </div>
      </div>

      <div style={styles.container}>
        <header style={styles.header}>
          <h1 style={styles.tituloPrincipal}>
            {abaAtiva === 'prospeccao' ? '🏢 PROSPECÇÃO AVANÇADA' : '📊 DASHBOARD ANALÍTICO'}
          </h1>
          <p style={styles.subtitulo}>
            {abaAtiva === 'prospeccao' 
              ? 'Sistema completo com filtros avançados e exportação para Excel'
              : 'Insights estratégicos para sua prospecção comercial'}
          </p>
        </header>

        {/* Sistema de Abas */}
        <div style={styles.tabsContainer}>
          <div style={styles.tabs}>
            <button 
              onClick={() => setAbaAtiva('prospeccao')}
              style={{
                ...styles.tab,
                ...(abaAtiva === 'prospeccao' ? styles.tabActive : {})
              }}
            >
              🔍 Busca de Clientes
            </button>
            <button 
              onClick={() => setAbaAtiva('dashboard')}
              style={{
                ...styles.tab,
                ...(abaAtiva === 'dashboard' ? styles.tabActive : {})
              }}
            >
              📊 Dashboard Analítico
            </button>
          </div>
        </div>

        {/* Status (só mostra na aba de prospecção) */}
        {abaAtiva === 'prospeccao' && (
          <div style={styles.statusBar}>
            <div style={styles.statusContent}>
              <span>{status || 'Configure os filtros e inicie a busca'}</span>
              {ufSelecionada && (
                <div style={styles.ufInfo}>
                  <span style={styles.ufBadge}>
                    📍 Estado: {ufSelecionada} | Cidades: {cidadesDisponiveis.length}
                  </span>
                </div>
              )}
              {totalRegistros > 0 && (
                <div style={styles.statusInfo}>
                  <span style={styles.contador}>Total: {totalRegistros.toLocaleString()} empresas</span>
                  <span style={styles.contador}>Página: {paginaAtual} de {totalPaginas}</span>
                  <span style={styles.contador}>Mostrando: {resultados.length} por página</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Conteúdo baseado na aba ativa */}
        {abaAtiva === 'prospeccao' ? renderProspeccao() : renderDashboard()}
      </div>

      {/* Estilos CSS globais */}
      <style jsx global>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        .hover-row:hover {
          background-color: #f9f9f9 !important;
          transition: background-color 0.2s ease;
        }
        
        button:hover:not(:disabled) {
          opacity: 0.9;
          transform: translateY(-1px);
        }
        
        button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        
        a:hover {
          text-decoration: underline;
        }
        
        ::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        
        ::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 4px;
        }
        
        ::-webkit-scrollbar-thumb {
          background: #c1c1c1;
          border-radius: 4px;
        }
        
        ::-webkit-scrollbar-thumb:hover {
          background: #a8a8a8;
        }
      `}</style>
    </>
  );
};

// Estilos atualizados com login e cores padronizadas
const windowWidth = typeof window !== 'undefined' ? window.innerWidth : 1200;

const styles = {
  // Estilos para tela de login
  loginContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    backgroundColor: '#095400',
    backgroundImage: 'linear-gradient(135deg, #095400 0%, #0a6d00 100%)',
    padding: '20px',
    fontFamily: 'Arial, sans-serif'
  },
  loginBox: {
    backgroundColor: 'white',
    borderRadius: '15px',
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.2)',
    padding: windowWidth > 768 ? '50px' : '30px',
    width: '100%',
    maxWidth: '500px',
    textAlign: 'center'
  },
  loginHeader: {
    marginBottom: '30px'
  },
  loginTitle: {
    color: '#095400',
    fontSize: windowWidth > 768 ? '28px' : '22px',
    marginBottom: '10px',
    fontWeight: 'bold'
  },
  loginSubtitle: {
    color: '#666',
    fontSize: windowWidth > 768 ? '16px' : '14px'
  },
  loginForm: {
    marginBottom: '30px'
  },
  formGroup: {
    marginBottom: '25px',
    textAlign: 'left'
  },
  loginLabel: {
    display: 'block',
    marginBottom: '10px',
    color: '#333',
    fontWeight: 'bold',
    fontSize: windowWidth > 768 ? '16px' : '14px'
  },
  loginInput: {
    width: '100%',
    padding: windowWidth > 768 ? '15px' : '12px',
    fontSize: windowWidth > 768 ? '16px' : '14px',
    border: '2px solid #095400',
    borderRadius: '8px',
    outline: 'none',
    transition: 'all 0.3s',
    boxSizing: 'border-box',
    '&:focus': {
      borderColor: '#0a6d00',
      boxShadow: '0 0 0 3px rgba(9, 84, 0, 0.1)'
    }
  },
  erroMensagem: {
    color: '#dc3545',
    fontSize: windowWidth > 768 ? '14px' : '12px',
    marginTop: '10px',
    fontWeight: 'bold'
  },
  loginButton: {
    backgroundColor: '#095400',
    color: 'white',
    border: 'none',
    padding: windowWidth > 768 ? '15px 30px' : '12px 25px',
    fontSize: windowWidth > 768 ? '18px' : '16px',
    fontWeight: 'bold',
    borderRadius: '8px',
    cursor: 'pointer',
    width: '100%',
    transition: 'all 0.3s',
    '&:hover': {
      backgroundColor: '#0a6d00',
      transform: 'translateY(-2px)',
      boxShadow: '0 5px 15px rgba(9, 84, 0, 0.3)'
    }
  },
  loginInfo: {
    marginTop: '30px',
    padding: '20px',
    backgroundColor: '#f8f9fa',
    borderRadius: '8px',
    fontSize: windowWidth > 768 ? '14px' : '12px',
    color: '#666',
    textAlign: 'left'
  },
  dicaSenha: {
    color: '#095400',
    fontWeight: 'bold',
    marginTop: '10px',
    fontSize: windowWidth > 768 ? '14px' : '12px'
  },
  loginFooter: {
    marginTop: '30px',
    paddingTop: '20px',
    borderTop: '1px solid #eee',
    color: '#999',
    fontSize: windowWidth > 768 ? '12px' : '10px'
  },

  // Estilos para barra de logout COM DASHBOARD
  logoutBar: {
    backgroundColor: '#095400',
    padding: windowWidth > 768 ? '12px 20px' : '10px 15px',
    color: 'white',
    position: 'sticky',
    top: '0',
    zIndex: '1000',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  logoutContainer: {
    maxWidth: '1600px',
    margin: '0 auto',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '10px'
  },
  welcomeMessage: {
    fontSize: windowWidth > 768 ? '16px' : '14px',
    fontWeight: 'bold',
    flex: '1'
  },
  logoutActions: {
    display: 'flex',
    gap: '10px',
    alignItems: 'center'
  },
  dashboardButton: {
    backgroundColor: 'transparent',
    color: 'white',
    border: '2px solid white',
    padding: windowWidth > 768 ? '8px 20px' : '6px 15px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: windowWidth > 768 ? '14px' : '12px',
    fontWeight: 'bold',
    transition: 'all 0.3s',
    '&:hover': {
      backgroundColor: 'white',
      color: '#095400'
    }
  },
  logoutButton: {
    backgroundColor: 'transparent',
    color: 'white',
    border: '2px solid white',
    padding: windowWidth > 768 ? '8px 20px' : '6px 15px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: windowWidth > 768 ? '14px' : '12px',
    fontWeight: 'bold',
    transition: 'all 0.3s',
    '&:hover': {
      backgroundColor: 'white',
      color: '#095400'
    }
  },

  // Sistema de Abas
  tabsContainer: {
    marginBottom: windowWidth > 768 ? '25px' : '15px',
  },
  tabs: {
    display: 'flex',
    gap: '10px',
    flexWrap: 'wrap'
  },
  tab: {
    flex: 1,
    minWidth: '200px',
    padding: windowWidth > 768 ? '15px 25px' : '12px 20px',
    backgroundColor: '#f8f9fa',
    color: '#666',
    border: 'none',
    borderRadius: '8px 8px 0 0',
    cursor: 'pointer',
    fontSize: windowWidth > 768 ? '16px' : '14px',
    fontWeight: 'bold',
    transition: 'all 0.3s',
    textAlign: 'center',
    '&:hover': {
      backgroundColor: '#e9ecef',
    }
  },
  tabActive: {
    backgroundColor: '#095400',
    color: 'white',
    '&:hover': {
      backgroundColor: '#0a6d00',
    }
  },

  // Estilos originais do sistema (mantidos)
  container: {
    maxWidth: '1600px',
    margin: '0 auto',
    padding: windowWidth > 768 ? '20px' : '10px',
    backgroundColor: '#f9f9f9',
    minHeight: '100vh',
    position: 'relative',
    fontFamily: 'Arial, sans-serif'
  },
  header: {
    textAlign: 'center',
    marginBottom: windowWidth > 768 ? '30px' : '15px',
    padding: windowWidth > 768 ? '20px' : '15px',
    backgroundColor: '#fff',
    borderRadius: '10px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
    borderBottom: '3px solid #095400'
  },
  tituloPrincipal: {
    color: '#095400',
    fontSize: windowWidth > 768 ? '32px' : '24px',
    marginBottom: '10px',
    fontWeight: 'bold'
  },
  subtitulo: {
    color: '#666',
    fontSize: windowWidth > 768 ? '18px' : '14px'
  },
  statusBar: {
    backgroundColor: '#e9f7ef',
    padding: windowWidth > 768 ? '15px' : '10px',
    borderRadius: '8px',
    marginBottom: windowWidth > 768 ? '25px' : '15px',
    border: '1px solid #095400'
  },
  statusContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    fontSize: windowWidth > 768 ? '14px' : '12px'
  },
  ufInfo: {
    marginTop: '5px'
  },
  ufBadge: {
    backgroundColor: '#095400',
    color: 'white',
    padding: '6px 12px',
    borderRadius: '20px',
    fontSize: windowWidth > 768 ? '13px' : '11px',
    fontWeight: 'bold',
    display: 'inline-block'
  },
  statusInfo: {
    display: 'flex',
    gap: windowWidth > 768 ? '20px' : '10px',
    fontSize: windowWidth > 768 ? '14px' : '12px',
    flexWrap: 'wrap'
  },
  contador: {
    color: '#095400',
    fontWeight: 'bold',
    padding: '4px 12px',
    backgroundColor: '#d4edda',
    borderRadius: '4px',
    fontSize: windowWidth > 768 ? '14px' : '12px'
  },
  exportarContainer: {
    textAlign: 'center',
    margin: windowWidth > 768 ? '30px 0' : '20px 0',
    padding: windowWidth > 768 ? '20px' : '15px',
    backgroundColor: '#f8fff8',
    borderRadius: '10px',
    border: '2px dashed #095400'
  },
  botaoExportar: {
    backgroundColor: '#28a745',
    color: 'white',
    border: 'none',
    padding: windowWidth > 768 ? '15px 40px' : '12px 25px',
    borderRadius: '8px',
    fontSize: windowWidth > 768 ? '18px' : '14px',
    fontWeight: 'bold',
    cursor: 'pointer',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
    transition: 'all 0.3s',
    '&:hover': {
      backgroundColor: '#218838',
      transform: 'translateY(-2px)'
    },
    '&:disabled': {
      opacity: 0.6,
      cursor: 'not-allowed'
    }
  },
  exportarInfo: {
    display: 'block',
    marginTop: '10px',
    color: '#666',
    fontSize: windowWidth > 768 ? '12px' : '10px'
  },
  loading: {
    textAlign: 'center',
    padding: windowWidth > 768 ? '60px 20px' : '40px 15px',
    backgroundColor: '#f8f9fa',
    borderRadius: '10px',
    margin: windowWidth > 768 ? '40px 0' : '20px 0'
  },
  spinner: {
    width: '50px',
    height: '50px',
    border: '5px solid #f3f3f3',
    borderTop: '5px solid #095400',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
    margin: '0 auto 20px'
  },
  loadingDetail: {
    color: '#666',
    fontSize: windowWidth > 768 ? '14px' : '12px',
    marginTop: '10px'
  },
  semResultados: {
    textAlign: 'center',
    padding: windowWidth > 768 ? '60px 20px' : '40px 15px',
    backgroundColor: '#f8f9fa',
    borderRadius: '10px',
    margin: windowWidth > 768 ? '40px 0' : '20px 0',
    color: '#666'
  },
  semResultadosIcon: {
    fontSize: windowWidth > 768 ? '60px' : '40px',
    marginBottom: '20px',
    opacity: 0.5
  },
  tabelaContainer: {
    overflowX: 'auto',
    backgroundColor: 'white',
    borderRadius: '10px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    margin: windowWidth > 768 ? '30px 0' : '15px 0'
  },
  tabela: {
    width: '100%',
    borderCollapse: 'collapse',
    minWidth: windowWidth > 768 ? '1400px' : '1200px'
  },
  cabecalho: {
    backgroundColor: '#095400',
    color: 'white',
    position: 'sticky',
    top: '0',
    fontSize: windowWidth > 768 ? '14px' : '12px'
  },
  linha: {
    borderBottom: '1px solid #eee',
    '&:hover': {
      backgroundColor: '#f9f9f9'
    }
  },
  celula: {
    padding: windowWidth > 768 ? '15px' : '10px',
    textAlign: 'left',
    fontSize: windowWidth > 768 ? '14px' : '12px',
    verticalAlign: 'top'
  },
  emailLink: {
    color: '#095400',
    textDecoration: 'none',
    '&:hover': {
      textDecoration: 'underline'
    }
  },
  paginacao: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: windowWidth > 768 ? '10px' : '5px',
    margin: windowWidth > 768 ? '30px 0' : '20px 0',
    flexWrap: 'wrap'
  },
  botaoPagina: {
    padding: windowWidth > 768 ? '10px 20px' : '8px 15px',
    backgroundColor: '#095400',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: windowWidth > 768 ? '14px' : '12px',
    transition: 'all 0.2s',
    '&:hover:not(:disabled)': {
      backgroundColor: '#074000',
      transform: 'translateY(-1px)'
    },
    '&:disabled': {
      opacity: 0.5,
      cursor: 'not-allowed'
    }
  },
  numerosPagina: {
    display: 'flex',
    gap: '5px',
    flexWrap: 'wrap',
    justifyContent: 'center'
  },
  estatisticas: {
    backgroundColor: '#f8f9fa',
    padding: windowWidth > 768 ? '25px' : '15px',
    borderRadius: '10px',
    marginTop: windowWidth > 768 ? '30px' : '20px',
    marginBottom: windowWidth > 768 ? '30px' : '20px'
  },
  estatisticasGrid: {
    display: 'grid',
    gridTemplateColumns: windowWidth > 768 ? 'repeat(auto-fit, minmax(200px, 1fr))' : 'repeat(2, 1fr)',
    gap: windowWidth > 768 ? '20px' : '10px',
    marginTop: '20px'
  },
  estatisticaItem: {
    textAlign: 'center',
    padding: windowWidth > 768 ? '20px' : '15px',
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
  },
  estatisticaValor: {
    fontSize: windowWidth > 768 ? '32px' : '24px',
    fontWeight: 'bold',
    color: '#095400',
    marginBottom: '5px'
  },
  estatisticaLabel: {
    fontSize: windowWidth > 768 ? '14px' : '12px',
    color: '#666'
  },

  // =============================================
  // ESTILOS DO DASHBOARD
  // =============================================
  loadingDashboard: {
    textAlign: 'center',
    padding: '60px 20px',
    backgroundColor: '#f8f9fa',
    borderRadius: '10px',
    margin: '40px 0'
  },
  semDadosDashboard: {
    textAlign: 'center',
    padding: '60px 20px',
    backgroundColor: '#f8f9fa',
    borderRadius: '10px',
    margin: '40px 0',
    color: '#666'
  },
  botaoCarregarDashboard: {
    backgroundColor: '#095400',
    color: 'white',
    border: 'none',
    padding: '12px 30px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: 'bold',
    marginTop: '20px',
    transition: 'all 0.3s',
    '&:hover': {
      backgroundColor: '#0a6d00',
      transform: 'translateY(-2px)'
    }
  },
  dashboardContainer: {
    backgroundColor: 'white',
    borderRadius: '15px',
    padding: windowWidth > 768 ? '30px' : '20px',
    marginTop: '20px',
    boxShadow: '0 5px 20px rgba(0,0,0,0.08)',
    border: '1px solid #eaeaea'
  },
  dashboardTitle: {
    color: '#095400',
    fontSize: windowWidth > 768 ? '28px' : '22px',
    marginBottom: '30px',
    textAlign: 'center'
  },
  cardsContainer: {
    display: 'grid',
    gridTemplateColumns: windowWidth > 768 ? 'repeat(4, 1fr)' : 'repeat(2, 1fr)',
    gap: '20px',
    marginBottom: '40px'
  },
  card: {
    backgroundColor: '#f8f9fa',
    borderRadius: '10px',
    padding: '20px',
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
    border: '1px solid #eaeaea',
    transition: 'all 0.3s',
    '&:hover': {
      transform: 'translateY(-5px)',
      boxShadow: '0 10px 20px rgba(0,0,0,0.1)'
    }
  },
  cardIcon: {
    fontSize: windowWidth > 768 ? '32px' : '24px',
    backgroundColor: '#095400',
    color: 'white',
    width: windowWidth > 768 ? '60px' : '50px',
    height: windowWidth > 768 ? '60px' : '50px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  cardContent: {
    flex: 1
  },
  cardValue: {
    fontSize: windowWidth > 768 ? '28px' : '22px',
    fontWeight: 'bold',
    color: '#095400',
    marginBottom: '5px'
  },
  cardLabel: {
    fontSize: windowWidth > 768 ? '14px' : '12px',
    color: '#666'
  },
  section: {
    marginBottom: '40px',
    padding: '25px',
    backgroundColor: '#f8f9fa',
    borderRadius: '12px'
  },
  sectionTitle: {
    color: '#095400',
    fontSize: windowWidth > 768 ? '22px' : '18px',
    marginBottom: '20px',
    paddingBottom: '10px',
    borderBottom: '2px solid #095400'
  },
  dashboardTable: {
    width: '100%',
    borderCollapse: 'collapse',
    backgroundColor: 'white',
    borderRadius: '8px',
    overflow: 'hidden',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
  },
  rankCell: {
    textAlign: 'center',
    padding: '12px'
  },
  rankBadge: (posicao) => ({
    display: 'inline-block',
    width: '35px',
    height: '35px',
    lineHeight: '35px',
    borderRadius: '50%',
    backgroundColor: posicao === 1 ? '#ffc107' : 
                    posicao === 2 ? '#6c757d' : 
                    posicao === 3 ? '#cd7f32' : '#e9ecef',
    color: posicao <= 3 ? 'white' : '#333',
    fontWeight: 'bold',
    fontSize: '14px'
  }),
  numberCell: {
    textAlign: 'center',
    padding: '12px',
    fontWeight: 'bold',
    color: '#095400'
  },
  moneyCell: {
    textAlign: 'center',
    padding: '12px',
    fontWeight: 'bold',
    color: '#28a745'
  },
  gridContainer: {
    display: 'grid',
    gridTemplateColumns: windowWidth > 768 ? 'repeat(3, 1fr)' : 'repeat(2, 1fr)',
    gap: '20px'
  },
  gridCard: {
    backgroundColor: 'white',
    borderRadius: '10px',
    padding: '20px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.08)',
    transition: 'all 0.3s',
    '&:hover': {
      transform: 'translateY(-5px)',
      boxShadow: '0 10px 20px rgba(0,0,0,0.12)'
    }
  },
  gridCardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '15px'
  },
  gridRank: {
    backgroundColor: '#095400',
    color: 'white',
    width: '30px',
    height: '30px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    fontSize: '14px'
  },
  gridCardBody: {
    display: 'flex',
    justifyContent: 'space-between'
  },
  gridStat: {
    textAlign: 'center'
  },
  gridStatValue: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#095400',
    marginBottom: '5px'
  },
  gridStatLabel: {
    fontSize: '12px',
    color: '#666'
  },
  segmentosContainer: {
    display: 'grid',
    gridTemplateColumns: windowWidth > 768 ? 'repeat(2, 1fr)' : '1fr',
    gap: '20px'
  },
  segmentoItem: {
    backgroundColor: 'white',
    borderRadius: '10px',
    padding: '20px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.08)'
  },
  segmentoHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
    marginBottom: '15px'
  },
  segmentoIcon: {
    fontSize: '24px',
    backgroundColor: '#f8f9fa',
    width: '50px',
    height: '50px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  segmentoTitle: {
    fontSize: '18px',
    fontWeight: 'bold',
    color: '#333'
  },
  segmentoStats: {
    display: 'flex',
    justifyContent: 'space-between'
  },
  segmentoStat: {
    textAlign: 'center'
  },
  segmentoStatValue: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#095400',
    marginBottom: '5px'
  },
  segmentoStatLabel: {
    fontSize: '12px',
    color: '#666'
  },
  dashboardFooter: {
    textAlign: 'center',
    marginTop: '40px',
    paddingTop: '20px',
    borderTop: '1px solid #eaeaea'
  },
  botaoVoltarProspeccao: {
    backgroundColor: '#095400',
    color: 'white',
    border: 'none',
    padding: '12px 30px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: 'bold',
    transition: 'all 0.3s',
    '&:hover': {
      backgroundColor: '#0a6d00',
      transform: 'translateY(-2px)'
    }
  }
};

export default ProspectarClientes;