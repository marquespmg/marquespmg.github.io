// FiltrosProspeccaoAvancado.js - VERSÃO COM CORES PADRONIZADAS
import React, { useState, useEffect, useCallback } from 'react';

// Importa diretamente o JSON com cidades por estado
import cidadesPorEstado from '../public/cidades_por_estado.json';

const FiltrosProspeccaoAvancado = ({ 
  onBuscar, 
  loading, 
  cnaesDisponiveis,
  onUFChange,
  ufSelecionada
}) => {
  // Estado principal - Inicia com a UF do pai
  const [filtros, setFiltros] = useState({
    buscaTexto: '',
    tipoBusca: 'exata',
    situacaoCadastral: ['ATIVA'],
    cnaes: [],
    uf: ufSelecionada ? [ufSelecionada] : ['SP'], // Inicia com UF do pai ou SP como padrão
    municipios: [],
    bairro: '',
    cep: '',
    ddd: '',
    telefone: '',
    dataAberturaDe: '',
    dataAberturaAte: '',
    somenteMei: false,
    excluirMei: false,
    somenteMatriz: false,
    somenteFilial: false,
    comTelefone: false,
    somenteFixo: false,
    somenteCelular: false,
    comEmail: false,
    excluirEmailContab: false,
    limite: 20,
    pagina: 1
  });

  // Estados para UI
  const [showCNAEs, setShowCNAEs] = useState(false);
  const [showCidades, setShowCidades] = useState(false);
  const [buscaCNAE, setBuscaCNAE] = useState('');
  const [buscaCidade, setBuscaCidade] = useState('');
  
  // Estado para cidades carregadas (agora vêm do JSON local)
  const [cidadesCarregadas, setCidadesCarregadas] = useState([]);

  // Obter largura da janela para responsividade
  const [windowWidth, setWindowWidth] = useState(1200);
  
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setWindowWidth(window.innerWidth);
      const handleResize = () => setWindowWidth(window.innerWidth);
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }
  }, []);

  // CNAEs filtrados para busca
  const cnaesFiltrados = cnaesDisponiveis?.filter(cnae => 
    cnae.codigo.includes(buscaCNAE) || 
    cnae.descricao.toLowerCase().includes(buscaCNAE.toLowerCase())
  ) || [];

  // Cidades filtradas pelo input do usuário
  const cidadesFiltradas = cidadesCarregadas?.filter(cidade => 
    cidade.toLowerCase().includes(buscaCidade.toLowerCase())
  ) || [];

  // Efeito para combinar cidades dos estados selecionados
  useEffect(() => {
    if (filtros.uf.length === 0) {
      setCidadesCarregadas([]);
      return;
    }
    
    // Combina cidades de todos os estados selecionados
    let todasCidades = [];
    
    filtros.uf.forEach(uf => {
      if (cidadesPorEstado[uf]) {
        todasCidades = [...todasCidades, ...cidadesPorEstado[uf]];
      }
    });
    
    // Remove duplicatas e ordena alfabeticamente
    const cidadesUnicas = [...new Set(todasCidades)].sort((a, b) => 
      a.localeCompare(b, 'pt-BR')
    );
    
    setCidadesCarregadas(cidadesUnicas);
    console.log(`🔄 Carregadas ${cidadesUnicas.length} cidades para ${filtros.uf.join(', ')}`);
  }, [filtros.uf]);

  // Efeito para sincronizar com UF do pai
  useEffect(() => {
    if (ufSelecionada && !filtros.uf.includes(ufSelecionada)) {
      setFiltros(prev => ({
        ...prev,
        uf: [ufSelecionada]
      }));
    }
  }, [ufSelecionada, filtros.uf]);

  // Manipuladores para seleção múltipla
  const handleCNAEChange = useCallback((cnaeCodigo) => {
    const newCNAEs = filtros.cnaes.includes(cnaeCodigo)
      ? filtros.cnaes.filter(c => c !== cnaeCodigo)
      : [...filtros.cnaes, cnaeCodigo];
    setFiltros({...filtros, cnaes: newCNAEs});
  }, [filtros]);

  const handleMunicipioChange = useCallback((municipio) => {
    const newMunicipios = filtros.municipios.includes(municipio)
      ? filtros.municipios.filter(m => m !== municipio)
      : [...filtros.municipios, municipio];
    setFiltros({...filtros, municipios: newMunicipios});
  }, [filtros]);

  const handleSelectAllCNAEs = useCallback(() => {
    if (filtros.cnaes.length === cnaesFiltrados.length) {
      setFiltros({...filtros, cnaes: []});
    } else {
      const allCNAEs = cnaesFiltrados.map(c => c.codigo);
      setFiltros({...filtros, cnaes: allCNAEs});
    }
  }, [filtros, cnaesFiltrados]);

  const handleSelectAllCidades = useCallback(() => {
    if (filtros.municipios.length === cidadesFiltradas.length) {
      setFiltros({...filtros, municipios: []});
    } else {
      setFiltros({...filtros, municipios: [...cidadesFiltradas]});
    }
  }, [filtros, cidadesFiltradas]);

  // Formatar CNPJ
  const formatarCNPJ = (valor) => {
    const apenasNumeros = valor.replace(/\D/g, '');
    if (apenasNumeros.length <= 14) {
      if (apenasNumeros.length <= 2) return apenasNumeros;
      if (apenasNumeros.length <= 5) return `${apenasNumeros.slice(0,2)}.${apenasNumeros.slice(2)}`;
      if (apenasNumeros.length <= 8) return `${apenasNumeros.slice(0,2)}.${apenasNumeros.slice(2,5)}.${apenasNumeros.slice(5)}`;
      if (apenasNumeros.length <= 12) return `${apenasNumeros.slice(0,2)}.${apenasNumeros.slice(2,5)}.${apenasNumeros.slice(5,8)}/${apenasNumeros.slice(8)}`;
      return `${apenasNumeros.slice(0,2)}.${apenasNumeros.slice(2,5)}.${apenasNumeros.slice(5,8)}/${apenasNumeros.slice(8,12)}-${apenasNumeros.slice(12,14)}`;
    }
    return valor.slice(0, 18);
  };

  // Manipulador UF - ATUALIZADO
  const handleUFChange = useCallback((uf) => {
    const newUFs = filtros.uf.includes(uf)
      ? filtros.uf.filter(u => u !== uf)
      : [...filtros.uf, uf];
    
    // Se mudou UF, limpa municípios e fecha dropdown
    const newFiltros = {...filtros, uf: newUFs, municipios: []};
    
    setFiltros(newFiltros);
    setShowCidades(false); // Fecha dropdown quando muda UF
    
    // Notifica componente pai se necessário
    if (onUFChange) {
      onUFChange(uf);
    }
  }, [filtros, onUFChange]);

  const handleSituacaoChange = (situacao) => {
    const newSituacoes = filtros.situacaoCadastral.includes(situacao)
      ? filtros.situacaoCadastral.filter(s => s !== situacao)
      : [...filtros.situacaoCadastral, situacao];
    setFiltros({...filtros, situacaoCadastral: newSituacoes});
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onBuscar(filtros);
  };

  const handleClear = () => {
    setFiltros({
      buscaTexto: '',
      tipoBusca: 'exata',
      situacaoCadastral: ['ATIVA'],
      cnaes: [],
      uf: ['SP'], // Volta para SP padrão
      municipios: [],
      bairro: '',
      cep: '',
      ddd: '',
      telefone: '',
      dataAberturaDe: '',
      dataAberturaAte: '',
      somenteMei: false,
      excluirMei: false,
      somenteMatriz: false,
      somenteFilial: false,
      comTelefone: false,
      somenteFixo: false,
      somenteCelular: false,
      comEmail: false,
      excluirEmailContab: false,
      limite: 20,
      pagina: 1
    });
    setBuscaCNAE('');
    setBuscaCidade('');
    setShowCNAEs(false);
    setShowCidades(false);
  };

  // Situações disponíveis
  const situacoesCadastrais = [
    { codigo: '02', descricao: 'ATIVA' },
    { codigo: '03', descricao: 'SUSPENSA' },
    { codigo: '04', descricao: 'INAPTA' },
    { codigo: '05', descricao: 'NULA' },
    { codigo: '08', descricao: 'BAIXADA' }
  ];

  // Tipos de busca
  const tiposBusca = [
    { valor: 'exata', label: 'Busca Exata' },
    { valor: 'radical', label: 'Busca Radical (começa com)' },
    { valor: 'cnpj_raiz', label: 'CNPJ Raiz (8 primeiros dígitos)' }
  ];

  // Obter descrição do CNAE
  const getCNAEDescricao = (codigo) => {
    const cnae = cnaesDisponiveis?.find(c => c.codigo === codigo);
    return cnae ? `${cnae.codigo} - ${cnae.descricao}` : codigo;
  };

  // Estilos com cores padronizadas
  const styles = {
    container: {
      backgroundColor: '#ffffff',
      padding: windowWidth > 768 ? '30px' : '15px',
      borderRadius: '12px',
      marginBottom: '30px',
      boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
      border: '2px solid #095400'
    },
    titulo: {
      color: '#095400',
      marginBottom: '20px',
      textAlign: 'center',
      fontSize: windowWidth > 768 ? '24px' : '20px',
      fontWeight: 'bold',
      backgroundColor: '#f8fff8',
      padding: '15px',
      borderRadius: '8px',
      borderLeft: '5px solid #095400'
    },
    secao: {
      marginBottom: windowWidth > 768 ? '30px' : '20px',
      paddingBottom: windowWidth > 768 ? '25px' : '15px',
      borderBottom: '1px solid #e8f5e8'
    },
    secaoTitulo: {
      color: '#095400',
      marginBottom: windowWidth > 768 ? '20px' : '15px',
      fontSize: windowWidth > 768 ? '18px' : '16px',
      fontWeight: '600',
      borderLeft: '4px solid #095400',
      paddingLeft: '12px',
      backgroundColor: '#f8fff8',
      padding: '10px 15px',
      borderRadius: '6px'
    },
    grid2Colunas: {
      display: 'grid',
      gridTemplateColumns: windowWidth > 768 ? '1fr 1fr' : '1fr',
      gap: windowWidth > 768 ? '25px' : '15px'
    },
    grid3Colunas: {
      display: 'grid',
      gridTemplateColumns: windowWidth > 768 ? 'repeat(3, 1fr)' : '1fr',
      gap: windowWidth > 768 ? '20px' : '15px'
    },
    inputGroup: {
      display: 'flex',
      flexDirection: 'column',
      gap: '8px'
    },
    label: {
      fontWeight: '600',
      color: '#333',
      fontSize: windowWidth > 768 ? '14px' : '13px',
      marginBottom: '5px',
      display: 'flex',
      flexDirection: 'column'
    },
    exemplo: {
      fontSize: '11px',
      color: '#666',
      fontStyle: 'italic',
      fontWeight: 'normal',
      marginTop: '2px'
    },
    input: {
      padding: windowWidth > 768 ? '12px 15px' : '10px 12px',
      border: '1px solid #ddd',
      borderRadius: '6px',
      fontSize: windowWidth > 768 ? '14px' : '13px',
      width: '100%',
      boxSizing: 'border-box',
      transition: 'border-color 0.3s',
      '&:focus': {
        outline: 'none',
        borderColor: '#095400',
        boxShadow: '0 0 0 3px rgba(9, 84, 0, 0.1)'
      }
    },
    inputGrande: {
      padding: windowWidth > 768 ? '14px 18px' : '12px 15px',
      border: '1px solid #095400',
      borderRadius: '8px',
      fontSize: windowWidth > 768 ? '16px' : '14px',
      width: '100%',
      boxSizing: 'border-box',
      backgroundColor: '#f8fff8',
      transition: 'all 0.3s',
      '&:focus': {
        outline: 'none',
        borderColor: '#074000',
        boxShadow: '0 0 0 3px rgba(9, 84, 0, 0.2)'
      }
    },
    radioGroup: {
      display: 'flex',
      flexDirection: windowWidth > 768 ? 'row' : 'column',
      gap: '15px',
      marginTop: '8px',
      flexWrap: 'wrap'
    },
    radioLabel: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      cursor: 'pointer',
      fontSize: windowWidth > 768 ? '14px' : '13px',
      backgroundColor: '#f8f9fa',
      padding: '10px 15px',
      borderRadius: '6px',
      flex: '1',
      minWidth: windowWidth > 768 ? '140px' : '100%',
      border: '1px solid transparent',
      transition: 'all 0.2s',
      '&:hover': {
        borderColor: '#095400',
        backgroundColor: '#f0f7f0'
      }
    },
    radio: {
      cursor: 'pointer',
      accentColor: '#095400'
    },
    checkboxGroupVertical: {
      display: 'flex',
      flexDirection: 'column',
      gap: windowWidth > 768 ? '10px' : '8px',
      marginTop: '5px'
    },
    checkboxGroup: {
      display: 'flex',
      flexDirection: 'column',
      gap: windowWidth > 768 ? '12px' : '10px'
    },
    checkboxLabel: {
      display: 'flex',
      alignItems: 'center',
      gap: windowWidth > 768 ? '10px' : '8px',
      cursor: 'pointer',
      fontSize: windowWidth > 768 ? '14px' : '13px',
      padding: '8px',
      borderRadius: '4px',
      transition: 'background-color 0.2s',
      '&:hover': {
        backgroundColor: '#f0f7f0'
      }
    },
    checkbox: {
      cursor: 'pointer',
      width: '16px',
      height: '16px',
      accentColor: '#095400'
    },
    small: {
      fontSize: windowWidth > 768 ? '12px' : '11px',
      color: '#666',
      marginTop: '5px',
      fontStyle: 'italic'
    },
    // ESTILOS PARA SELEÇÃO MÚLTIPLA
    comboContainer: {
      position: 'relative'
    },
    multiSelectInput: {
      display: 'flex',
      alignItems: 'center',
      border: '1px solid #ddd',
      borderRadius: '6px',
      padding: windowWidth > 768 ? '10px' : '8px',
      backgroundColor: 'white',
      minHeight: windowWidth > 768 ? '44px' : '40px',
      cursor: 'pointer',
      transition: 'border-color 0.3s',
      '&:hover': {
        borderColor: '#095400'
      }
    },
    selectedItems: {
      flex: 1,
      minHeight: '28px'
    },
    selectedTags: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '6px'
    },
    selectedTag: {
      backgroundColor: '#e9f7ef',
      color: '#095400',
      padding: '4px 8px',
      borderRadius: '4px',
      fontSize: windowWidth > 768 ? '12px' : '11px',
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
      border: '1px solid #c3e6cb'
    },
    tagRemove: {
      background: 'none',
      border: 'none',
      color: '#dc3545',
      cursor: 'pointer',
      fontSize: '16px',
      padding: '0',
      width: '16px',
      height: '16px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      lineHeight: '1',
      fontWeight: 'bold'
    },
    moreTag: {
      backgroundColor: '#f8f9fa',
      color: '#6c757d',
      padding: '4px 8px',
      borderRadius: '4px',
      fontSize: '12px',
      fontStyle: 'italic'
    },
    placeholder: {
      color: '#999',
      fontSize: windowWidth > 768 ? '14px' : '13px',
      padding: '6px'
    },
    comboButton: {
      background: 'none',
      border: 'none',
      fontSize: windowWidth > 768 ? '14px' : '12px',
      cursor: 'pointer',
      color: '#095400',
      padding: windowWidth > 768 ? '8px' : '6px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: '30px',
      fontWeight: 'bold'
    },
    // DROPDOWN PARA SELEÇÃO MÚLTIPLA
    dropdownMulti: {
      position: 'absolute',
      top: '100%',
      left: '0',
      right: '0',
      backgroundColor: 'white',
      border: '1px solid #095400',
      borderRadius: '6px',
      boxShadow: '0 4px 12px rgba(9, 84, 0, 0.15)',
      zIndex: '1000',
      maxHeight: windowWidth > 768 ? '400px' : '300px',
      overflow: 'hidden',
      marginTop: '2px'
    },
    dropdownHeader: {
      padding: windowWidth > 768 ? '10px' : '8px',
      borderBottom: '1px solid #e8f5e8',
      display: 'flex',
      gap: windowWidth > 768 ? '10px' : '8px',
      alignItems: 'center',
      backgroundColor: '#f8fff8'
    },
    dropdownSearch: {
      flex: 1,
      padding: windowWidth > 768 ? '10px' : '8px',
      border: '1px solid #ddd',
      borderRadius: '4px',
      fontSize: windowWidth > 768 ? '14px' : '13px',
      '&:focus': {
        outline: 'none',
        borderColor: '#095400'
      }
    },
    selectAllButton: {
      backgroundColor: '#095400',
      color: 'white',
      border: 'none',
      padding: windowWidth > 768 ? '10px 15px' : '8px 12px',
      borderRadius: '4px',
      fontSize: windowWidth > 768 ? '12px' : '11px',
      cursor: 'pointer',
      whiteSpace: 'nowrap',
      fontWeight: '600',
      transition: 'background-color 0.3s',
      '&:hover': {
        backgroundColor: '#074000'
      }
    },
    dropdownListMulti: {
      maxHeight: windowWidth > 768 ? '350px' : '250px',
      overflowY: 'auto',
      backgroundColor: '#ffffff'
    },
    dropdownItemMulti: {
      display: 'flex',
      alignItems: 'flex-start',
      gap: windowWidth > 768 ? '12px' : '10px',
      padding: windowWidth > 768 ? '12px 15px' : '10px 12px',
      cursor: 'pointer',
      borderBottom: '1px solid #f5f5f5',
      transition: 'background-color 0.2s',
      '&:hover': {
        backgroundColor: '#f0f7f0'
      }
    },
    dropdownItemContent: {
      flex: 1,
      fontSize: windowWidth > 768 ? '14px' : '13px'
    },
    dropdownItemDesc: {
      fontSize: windowWidth > 768 ? '12px' : '11px',
      color: '#666',
      marginTop: '2px'
    },
    // OPÇÕES ESPECIAIS
    opcoesEspeciaisGrid: {
      display: 'grid',
      gridTemplateColumns: windowWidth > 768 ? 'repeat(3, 1fr)' : '1fr',
      gap: windowWidth > 768 ? '20px' : '15px',
      marginTop: '15px'
    },
    opcoesColuna: {
      display: 'flex',
      flexDirection: 'column',
      gap: windowWidth > 768 ? '15px' : '12px'
    },
    checkboxLabelGrande: {
      display: 'flex',
      alignItems: 'flex-start',
      gap: windowWidth > 768 ? '15px' : '12px',
      cursor: 'pointer',
      backgroundColor: '#f8f9fa',
      padding: windowWidth > 768 ? '15px' : '12px',
      borderRadius: '8px',
      border: '2px solid #e9ecef',
      transition: 'all 0.2s ease',
      '&:hover': {
        borderColor: '#095400',
        backgroundColor: '#f0f7f0',
        transform: 'translateY(-2px)'
      }
    },
    checkboxGrande: {
      cursor: 'pointer',
      width: '20px',
      height: '20px',
      marginTop: '3px',
      accentColor: '#095400'
    },
    descricao: {
      fontSize: windowWidth > 768 ? '12px' : '11px',
      color: '#666',
      marginTop: '3px',
      lineHeight: '1.4'
    },
    // RESUMO DOS FILTROS
    resumoFiltros: {
      backgroundColor: '#f8f9fa',
      padding: windowWidth > 768 ? '20px' : '15px',
      borderRadius: '8px',
      marginBottom: windowWidth > 768 ? '25px' : '20px',
      fontSize: windowWidth > 768 ? '14px' : '13px',
      border: '1px solid #e9ecef'
    },
    resumoHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: windowWidth > 768 ? '15px' : '12px',
      flexWrap: 'wrap',
      gap: '10px'
    },
    resumoLista: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: windowWidth > 768 ? '10px' : '8px'
    },
    resumoItem: {
      backgroundColor: '#e9f7ef',
      padding: windowWidth > 768 ? '8px 15px' : '6px 12px',
      borderRadius: '20px',
      fontSize: windowWidth > 768 ? '13px' : '12px',
      color: '#095400',
      border: '1px solid #c3e6cb',
      display: 'flex',
      alignItems: 'center',
      gap: '5px',
      fontWeight: '500'
    },
    botaoLimparPequeno: {
      backgroundColor: 'transparent',
      color: '#dc3545',
      border: '1px solid #dc3545',
      padding: windowWidth > 768 ? '6px 12px' : '5px 10px',
      borderRadius: '4px',
      fontSize: windowWidth > 768 ? '12px' : '11px',
      cursor: 'pointer',
      transition: 'all 0.2s',
      fontWeight: '600',
      '&:hover': {
        backgroundColor: '#dc3545',
        color: 'white',
        transform: 'translateY(-1px)'
      }
    },
    // BOTÕES
    botoes: {
      display: 'flex',
      justifyContent: 'center',
      marginTop: windowWidth > 768 ? '30px' : '20px'
    },
    botaoBuscar: {
      backgroundColor: '#095400',
      color: 'white',
      border: 'none',
      padding: windowWidth > 768 ? '18px 60px' : '15px 40px',
      borderRadius: '8px',
      fontSize: windowWidth > 768 ? '18px' : '16px',
      fontWeight: 'bold',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: windowWidth > 768 ? '15px' : '12px',
      transition: 'all 0.3s',
      minWidth: windowWidth > 768 ? '300px' : '100%',
      boxShadow: '0 4px 6px rgba(9, 84, 0, 0.2)',
      '&:hover:not(:disabled)': {
        backgroundColor: '#074000',
        transform: 'translateY(-3px)',
        boxShadow: '0 6px 12px rgba(9, 84, 0, 0.3)'
      },
      '&:disabled': {
        opacity: 0.6,
        cursor: 'not-allowed',
        transform: 'none'
      }
    },
    spinner: {
      width: '20px',
      height: '20px',
      border: '3px solid rgba(255,255,255,0.3)',
      borderTop: '3px solid white',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite'
    },
    // OUTROS
    sugestoes: {
      marginTop: '10px'
    },
    chips: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '8px',
      marginTop: '5px'
    },
    chip: {
      backgroundColor: '#e9f7ef',
      border: '1px solid #095400',
      color: '#095400',
      padding: '6px 12px',
      borderRadius: '20px',
      fontSize: '12px',
      cursor: 'pointer',
      transition: 'all 0.2s',
      fontWeight: '500',
      '&:hover': {
        backgroundColor: '#095400',
        color: 'white'
      }
    }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.titulo}>🔍 BUSCA AVANÇADA DE CLIENTES</h2>
      
      <form onSubmit={handleSubmit}>
        {/* SEÇÃO 1: BUSCA POR TEXTO/CNPJ */}
        <div style={styles.secao}>
          <h3 style={styles.secaoTitulo}>📝 BUSCA POR TEXTO OU CNPJ</h3>
          
          <div style={styles.grid2Colunas}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>
                CNPJ ou Texto
                <span style={styles.exemplo}>
                  Ex: 33.000.167/0001-01 ou 33000167000101
                </span>
              </label>
              <input
                type="text"
                value={filtros.buscaTexto}
                onChange={(e) => {
                  const valor = e.target.value;
                  if (/^[\d./-]*$/.test(valor) || valor === '') {
                    setFiltros({...filtros, buscaTexto: valor});
                  }
                }}
                onBlur={() => {
                  if (filtros.buscaTexto && /^\d+$/.test(filtros.buscaTexto.replace(/\D/g, ''))) {
                    const formatado = formatarCNPJ(filtros.buscaTexto.replace(/\D/g, ''));
                    setFiltros({...filtros, buscaTexto: formatado});
                  }
                }}
                placeholder="Digite CNPJ, razão social ou nome fantasia..."
                style={styles.inputGrande}
              />
            </div>
            
            <div style={styles.inputGroup}>
              <label style={styles.label}>Tipo de Busca</label>
              <div style={styles.radioGroup}>
                {tiposBusca.map(tipo => (
                  <label key={tipo.valor} style={styles.radioLabel}>
                    <input
                      type="radio"
                      value={tipo.valor}
                      checked={filtros.tipoBusca === tipo.valor}
                      onChange={(e) => setFiltros({...filtros, tipoBusca: e.target.value})}
                      style={styles.radio}
                    />
                    {tipo.label}
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* SEÇÃO 2: DADOS CADASTRAIS */}
        <div style={styles.secao}>
          <h3 style={styles.secaoTitulo}>🏢 DADOS CADASTRAIS</h3>
          
          <div style={styles.grid2Colunas}>
            {/* Situação Cadastral */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>Situação Cadastral</label>
              <div style={styles.checkboxGroupVertical}>
                {situacoesCadastrais.map(situacao => (
                  <label key={situacao.codigo} style={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={filtros.situacaoCadastral.includes(situacao.descricao)}
                      onChange={() => handleSituacaoChange(situacao.descricao)}
                      style={styles.checkbox}
                    />
                    {situacao.descricao}
                  </label>
                ))}
              </div>
            </div>

            {/* CNAE - SELEÇÃO MÚLTIPLA */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>
                Atividade Principal (CNAE)
                <span style={styles.exemplo}>
                  Pode selecionar múltiplas atividades
                </span>
              </label>
              <div style={styles.comboContainer}>
                <div style={styles.multiSelectInput}>
                  <div style={styles.selectedItems}>
                    {filtros.cnaes.length > 0 ? (
                      <div style={styles.selectedTags}>
                        {filtros.cnaes.slice(0, 3).map(cnae => (
                          <span key={cnae} style={styles.selectedTag}>
                            {getCNAEDescricao(cnae).split(' - ')[0]}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCNAEChange(cnae);
                              }}
                              style={styles.tagRemove}
                            >
                              ×
                            </button>
                          </span>
                        ))}
                        {filtros.cnaes.length > 3 && (
                          <span style={styles.moreTag}>
                            +{filtros.cnaes.length - 3} mais
                          </span>
                        )}
                      </div>
                    ) : (
                      <span style={styles.placeholder}>
                        Selecione CNAEs...
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowCNAEs(!showCNAEs)}
                    style={styles.comboButton}
                  >
                    {showCNAEs ? '▲' : '▼'}
                  </button>
                </div>
                
                {/* Dropdown CNAEs com seleção múltipla */}
                {showCNAEs && (
                  <div style={styles.dropdownMulti}>
                    <div style={styles.dropdownHeader}>
                      <input
                        type="text"
                        placeholder="Buscar CNAE..."
                        value={buscaCNAE}
                        onChange={(e) => setBuscaCNAE(e.target.value)}
                        style={styles.dropdownSearch}
                        autoFocus
                      />
                      <button
                        type="button"
                        onClick={handleSelectAllCNAEs}
                        style={styles.selectAllButton}
                      >
                        {filtros.cnaes.length === cnaesFiltrados.length ? 'Desmarcar Todos' : 'Selecionar Todos'}
                      </button>
                    </div>
                    <div style={styles.dropdownListMulti}>
                      {cnaesFiltrados.slice(0, 100).map(cnae => (
                        <label key={cnae.codigo} style={styles.dropdownItemMulti}>
                          <input
                            type="checkbox"
                            checked={filtros.cnaes.includes(cnae.codigo)}
                            onChange={() => handleCNAEChange(cnae.codigo)}
                            style={styles.checkbox}
                          />
                          <div style={styles.dropdownItemContent}>
                            <strong>{cnae.codigo}</strong>
                            <div style={styles.dropdownItemDesc}>{cnae.descricao}</div>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* SEÇÃO 3: LOCALIZAÇÃO */}
        <div style={styles.secao}>
          <h3 style={styles.secaoTitulo}>📍 LOCALIZAÇÃO</h3>
          
          <div style={styles.grid3Colunas}>
            {/* Estados */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>Estado (UF)</label>
              <div style={styles.checkboxGroup}>
                <label style={styles.checkboxLabel}>
                  <input
                    type="checkbox"
                    checked={filtros.uf.includes('SP')}
                    onChange={() => handleUFChange('SP')}
                    style={styles.checkbox}
                  />
                  São Paulo (SP)
                </label>
                <label style={styles.checkboxLabel}>
                  <input
                    type="checkbox"
                    checked={filtros.uf.includes('MG')}
                    onChange={() => handleUFChange('MG')}
                    style={styles.checkbox}
                  />
                  Minas Gerais (MG)
                </label>
              </div>
              <small style={styles.small}>
                {filtros.uf.length === 0 
                  ? 'Selecione pelo menos um estado'
                  : `${filtros.uf.length} estado(s) selecionado(s)`}
              </small>
            </div>

            {/* Município - SELEÇÃO MÚLTIPLA */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>
                Município
                <span style={styles.exemplo}>
                  {cidadesCarregadas.length > 0 
                    ? `${cidadesCarregadas.length} cidades disponíveis`
                    : 'Selecione um estado primeiro'}
                </span>
              </label>
              <div style={styles.comboContainer}>
                <div style={styles.multiSelectInput}>
                  <div style={styles.selectedItems}>
                    {filtros.municipios.length > 0 ? (
                      <div style={styles.selectedTags}>
                        {filtros.municipios.slice(0, 3).map(municipio => (
                          <span key={municipio} style={styles.selectedTag}>
                            {municipio}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleMunicipioChange(municipio);
                              }}
                              style={styles.tagRemove}
                            >
                              ×
                            </button>
                          </span>
                        ))}
                        {filtros.municipios.length > 3 && (
                          <span style={styles.moreTag}>
                            +{filtros.municipios.length - 3} mais
                          </span>
                        )}
                      </div>
                    ) : (
                      <span style={styles.placeholder}>
                        {cidadesCarregadas.length > 0 
                          ? 'Selecione municípios...' 
                          : 'Selecione um estado primeiro'}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowCidades(!showCidades)}
                    style={{
                      ...styles.comboButton,
                      opacity: filtros.uf.length === 0 ? 0.5 : 1
                    }}
                    disabled={filtros.uf.length === 0}
                  >
                    {showCidades ? '▲' : '▼'}
                  </button>
                </div>
                
                {/* Dropdown Cidades */}
                {showCidades && filtros.uf.length > 0 && (
                  <div style={styles.dropdownMulti}>
                    <div style={styles.dropdownHeader}>
                      <input
                        type="text"
                        placeholder={`Buscar em ${cidadesCarregadas.length} cidades...`}
                        value={buscaCidade}
                        onChange={(e) => setBuscaCidade(e.target.value)}
                        style={styles.dropdownSearch}
                        autoFocus
                      />
                      <button
                        type="button"
                        onClick={handleSelectAllCidades}
                        style={styles.selectAllButton}
                      >
                        {filtros.municipios.length === cidadesFiltradas.length 
                          ? 'Desmarcar Todos' 
                          : 'Selecionar Todos'}
                      </button>
                    </div>
                    <div style={styles.dropdownListMulti}>
                      {cidadesFiltradas.length > 0 ? (
                        cidadesFiltradas.slice(0, 200).map(municipio => (
                          <label key={municipio} style={styles.dropdownItemMulti}>
                            <input
                              type="checkbox"
                              checked={filtros.municipios.includes(municipio)}
                              onChange={() => handleMunicipioChange(municipio)}
                              style={styles.checkbox}
                            />
                            <div style={styles.dropdownItemContent}>
                              {municipio}
                            </div>
                          </label>
                        ))
                      ) : (
                        <div style={styles.dropdownItemMulti}>
                          <div style={styles.dropdownItemContent}>
                            {buscaCidade 
                              ? `Nenhuma cidade encontrada para "${buscaCidade}"`
                              : 'Nenhuma cidade disponível'}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Bairro */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>Bairro</label>
              <input
                type="text"
                value={filtros.bairro}
                onChange={(e) => setFiltros({...filtros, bairro: e.target.value.toUpperCase()})}
                placeholder="Nome do bairro..."
                style={styles.input}
              />
            </div>
          </div>

          <div style={{...styles.grid3Colunas, marginTop: '20px'}}>
            {/* CEP */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>CEP</label>
              <input
                type="text"
                value={filtros.cep}
                onChange={(e) => {
                  const valor = e.target.value.replace(/\D/g, '');
                  if (valor.length <= 8) {
                    const formatado = valor.replace(/^(\d{5})(\d)/, '$1-$2');
                    setFiltros({...filtros, cep: formatado});
                  }
                }}
                placeholder="00000-000"
                style={styles.input}
              />
            </div>

            {/* DDD */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>DDD</label>
              <input
                type="text"
                value={filtros.ddd}
                onChange={(e) => {
                  const valor = e.target.value.replace(/\D/g, '');
                  if (valor.length <= 2) {
                    setFiltros({...filtros, ddd: valor});
                  }
                }}
                placeholder="11, 31, 19..."
                style={styles.input}
              />
            </div>

            {/* Telefone */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>Telefone</label>
              <input
                type="text"
                value={filtros.telefone}
                onChange={(e) => setFiltros({...filtros, telefone: e.target.value})}
                placeholder="Número completo..."
                style={styles.input}
              />
            </div>
          </div>
        </div>

        {/* SEÇÃO 4: DATAS */}
        <div style={styles.secao}>
          <h3 style={styles.secaoTitulo}>📅 DATA DE ABERTURA</h3>
          
          <div style={styles.grid2Colunas}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Data de Abertura - De</label>
              <input
                type="date"
                value={filtros.dataAberturaDe}
                onChange={(e) => setFiltros({...filtros, dataAberturaDe: e.target.value})}
                style={styles.input}
              />
            </div>
            
            <div style={styles.inputGroup}>
              <label style={styles.label}>Data de Abertura - Até</label>
              <input
                type="date"
                value={filtros.dataAberturaAte}
                onChange={(e) => setFiltros({...filtros, dataAberturaAte: e.target.value})}
                style={styles.input}
              />
            </div>
          </div>
        </div>

        {/* SEÇÃO 5: OPÇÕES ESPECIAIS */}
        <div style={styles.secao}>
          <h3 style={styles.secaoTitulo}>🎯 OPÇÕES ESPECIAIS</h3>
          
          <div style={styles.opcoesEspeciaisGrid}>
            {/* Coluna 1 */}
            <div style={styles.opcoesColuna}>
              <label style={styles.checkboxLabelGrande}>
                <input
                  type="checkbox"
                  checked={filtros.somenteMei}
                  onChange={(e) => {
                    setFiltros({
                      ...filtros,
                      somenteMei: e.target.checked,
                      excluirMei: e.target.checked ? false : filtros.excluirMei
                    });
                  }}
                  style={styles.checkboxGrande}
                />
                <div>
                  <strong>Somente MEI</strong>
                  <div style={styles.descricao}>Apenas Microempreendedores Individuais</div>
                </div>
              </label>

              <label style={styles.checkboxLabelGrande}>
                <input
                  type="checkbox"
                  checked={filtros.excluirMei}
                  onChange={(e) => {
                    setFiltros({
                      ...filtros,
                      excluirMei: e.target.checked,
                      somenteMei: e.target.checked ? false : filtros.somenteMei
                    });
                  }}
                  style={styles.checkboxGrande}
                />
                <div>
                  <strong>Excluir MEI</strong>
                  <div style={styles.descricao}>Remove MEIs dos resultados</div>
                </div>
              </label>

              <label style={styles.checkboxLabelGrande}>
                <input
                  type="checkbox"
                  checked={filtros.somenteMatriz}
                  onChange={(e) => {
                    setFiltros({
                      ...filtros,
                      somenteMatriz: e.target.checked,
                      somenteFilial: e.target.checked ? false : filtros.somenteFilial
                    });
                  }}
                  style={styles.checkboxGrande}
                />
                <div>
                  <strong>Somente Matriz</strong>
                  <div style={styles.descricao}>Apenas estabelecimentos matriz</div>
                </div>
              </label>
            </div>

            {/* Coluna 2 */}
            <div style={styles.opcoesColuna}>
              <label style={styles.checkboxLabelGrande}>
                <input
                  type="checkbox"
                  checked={filtros.somenteFilial}
                  onChange={(e) => {
                    setFiltros({
                      ...filtros,
                      somenteFilial: e.target.checked,
                      somenteMatriz: e.target.checked ? false : filtros.somenteMatriz
                    });
                  }}
                  style={styles.checkboxGrande}
                />
                <div>
                  <strong>Somente Filial</strong>
                  <div style={styles.descricao}>Apenas estabelecimentos filiais</div>
                </div>
              </label>

              <label style={styles.checkboxLabelGrande}>
                <input
                  type="checkbox"
                  checked={filtros.comTelefone}
                  onChange={(e) => setFiltros({...filtros, comTelefone: e.target.checked})}
                  style={styles.checkboxGrande}
                />
                <div>
                  <strong>Com Telefone</strong>
                  <div style={styles.descricao}>Apenas empresas com telefone cadastrado</div>
                </div>
              </label>

              <label style={styles.checkboxLabelGrande}>
                <input
                  type="checkbox"
                  checked={filtros.comEmail}
                  onChange={(e) => setFiltros({...filtros, comEmail: e.target.checked})}
                  style={styles.checkboxGrande}
                />
                <div>
                  <strong>Com E-mail</strong>
                  <div style={styles.descricao}>Apenas empresas com e-mail cadastrado</div>
                </div>
              </label>
            </div>

            {/* Coluna 3 */}
            <div style={styles.opcoesColuna}>
              <label style={styles.checkboxLabelGrande}>
                <input
                  type="checkbox"
                  checked={filtros.somenteFixo}
                  onChange={(e) => {
                    setFiltros({
                      ...filtros,
                      somenteFixo: e.target.checked,
                      somenteCelular: e.target.checked ? false : filtros.somenteCelular
                    });
                  }}
                  style={styles.checkboxGrande}
                />
                <div>
                  <strong>Somente Fixo</strong>
                  <div style={styles.descricao}>Apenas telefones fixos</div>
                </div>
              </label>

              <label style={styles.checkboxLabelGrande}>
                <input
                  type="checkbox"
                  checked={filtros.somenteCelular}
                  onChange={(e) => {
                    setFiltros({
                      ...filtros,
                      somenteCelular: e.target.checked,
                      somenteFixo: e.target.checked ? false : filtros.somenteFixo
                    });
                  }}
                  style={styles.checkboxGrande}
                />
                <div>
                  <strong>Somente Celular</strong>
                  <div style={styles.descricao}>Apenas telefones celulares</div>
                </div>
              </label>

              <label style={styles.checkboxLabelGrande}>
                <input
                  type="checkbox"
                  checked={filtros.excluirEmailContab}
                  onChange={(e) => setFiltros({...filtros, excluirEmailContab: e.target.checked})}
                  style={styles.checkboxGrande}
                />
                <div>
                  <strong>Excluir "contab" no e-mail</strong>
                  <div style={styles.descricao}>Remove empresas com "contab" no e-mail</div>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* RESUMO DOS FILTROS */}
        <div style={styles.resumoFiltros}>
          <div style={styles.resumoHeader}>
            <strong style={{color: '#095400'}}>🎯 FILTROS ATIVOS:</strong>
            <button type="button" onClick={handleClear} style={styles.botaoLimparPequeno}>
              🗑️ Limpar Tudo
            </button>
          </div>
          
          <div style={styles.resumoLista}>
            {filtros.buscaTexto && (
              <span style={styles.resumoItem}>
                Busca: "{filtros.buscaTexto}"
              </span>
            )}
            
            {filtros.situacaoCadastral.length > 0 && (
              <span style={styles.resumoItem}>
                Situação: {filtros.situacaoCadastral.join(', ')}
              </span>
            )}
            
            {filtros.cnaes.length > 0 && (
              <span style={styles.resumoItem}>
                CNAEs: {filtros.cnaes.length} selecionados
              </span>
            )}
            
            {filtros.uf.length > 0 && (
              <span style={styles.resumoItem}>
                Estados: {filtros.uf.join(', ')}
              </span>
            )}
            
            {filtros.municipios.length > 0 && (
              <span style={styles.resumoItem}>
                Municípios: {filtros.municipios.length} selecionados
              </span>
            )}
            
            {filtros.bairro && (
              <span style={styles.resumoItem}>
                Bairro: {filtros.bairro}
              </span>
            )}
            
            {filtros.somenteMei && <span style={styles.resumoItem}>🔸 Somente MEI</span>}
            {filtros.excluirMei && <span style={styles.resumoItem}>🔸 Excluir MEI</span>}
            {filtros.somenteMatriz && <span style={styles.resumoItem}>🔸 Somente Matriz</span>}
            {filtros.somenteFilial && <span style={styles.resumoItem}>🔸 Somente Filial</span>}
            {filtros.comTelefone && <span style={styles.resumoItem}>🔸 Com Telefone</span>}
            {filtros.comEmail && <span style={styles.resumoItem}>🔸 Com E-mail</span>}
          </div>
        </div>

        {/* BOTÕES */}
        <div style={styles.botoes}>
          <button
            type="submit"
            style={styles.botaoBuscar}
            disabled={loading}
          >
            {loading ? (
              <>
                <span style={styles.spinner}></span>
                🚀 BUSCANDO EMPRESAS...
              </>
            ) : (
              '🚀 BUSCAR EMPRESAS'
            )}
          </button>
        </div>
      </form>

      {/* Estilos CSS globais */}
      <style jsx global>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        button:hover:not(:disabled) {
          opacity: 0.9;
        }
        
        button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        
        input:focus, select:focus, textarea:focus {
          outline: none;
          border-color: #095400 !important;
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
    </div>
  );
};

export default FiltrosProspeccaoAvancado;