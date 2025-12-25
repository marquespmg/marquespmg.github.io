import React, { useState, useEffect } from 'react';

// Importe seu arquivo de cidades (ajuste o caminho conforme necessário)
import cidadesPorEstado from './cidadesPorEstado.json';

const FiltrosProspeccao = ({ onBuscar, loading }) => {
  const [filtros, setFiltros] = useState({
    uf: ['SP', 'MG'], // Array de UFs (SP e MG por padrão)
    municipio: '',
    cnae: '',
    porte: [], // Array de portes selecionados
    limite: 500
  });

  const [filtrosEspeciais, setFiltrosEspeciais] = useState({
    excluirMei: true, // Excluir MEI por padrão (foco em empresas com volume)
    somenteMei: false,
    comTelefone: false,
    comEmail: false
  });

  // Estado para armazenar cidades filtradas
  const [cidadesFiltradas, setCidadesFiltradas] = useState([]);
  const [inputMunicipio, setInputMunicipio] = useState('');

  // CNAEs mais comuns no seu banco (para sugestões)
  const cnaesSugeridos = [
    { codigo: '5611201', descricao: 'Restaurantes e outros estabelecimentos' },
    { codigo: '5611204', descricao: 'Bares e estabelecimentos de bebidas' },
    { codigo: '4721102', descricao: 'Padarias e confeitarias' },
    { codigo: '4711302', descricao: 'Supermercados' },
    { codigo: '4712100', descricao: 'Minimercados e mercearias' },
    { codigo: '5620101', descricao: 'Fornecimento de alimentos para empresas' },
    { codigo: '4633700', descricao: 'Atacado de produtos alimentícios' },
    { codigo: '5510801', descricao: 'Hotéis' },
    { codigo: '4722901', descricao: 'Açougues' }
  ];

  // Estados disponíveis no seu banco
  const estadosDisponiveis = ['SP', 'MG'];

  // Opções de porte
  const opcoesPorte = [
    { value: 'MEI', label: 'MEI (Microempreendedor Individual)' },
    { value: 'ME', label: 'ME (Microempresa)' },
    { value: 'EPP', label: 'EPP (Empresa de Pequeno Porte)' },
    { value: 'Grande Empresa', label: 'Grande Empresa' },
    { value: 'Demais', label: 'Demais Portes' }
  ];

  // Opções de limite
  const opcoesLimite = [
    { value: 100, label: '100 empresas' },
    { value: 500, label: '500 empresas (recomendado)' },
    { value: 1000, label: '1.000 empresas' },
    { value: 2000, label: '2.000 empresas' }
  ];

  // Filtrar cidades quando UFs ou input mudarem
  useEffect(() => {
    if (filtros.uf.length === 0) {
      setCidadesFiltradas([]);
      return;
    }

    // Combinar cidades de todos os estados selecionados
    let todasCidades = [];
    
    filtros.uf.forEach(uf => {
      if (cidadesPorEstado[uf]) {
        // Adicionar as cidades com o estado como referência
        const cidadesComEstado = cidadesPorEstado[uf].map(cidade => ({
          nome: cidade,
          uf: uf
        }));
        todasCidades = [...todasCidades, ...cidadesComEstado];
      }
    });

    // Ordenar alfabeticamente
    todasCidades.sort((a, b) => a.nome.localeCompare(b.nome));

    // Filtrar pelo input do usuário (se houver)
    if (inputMunicipio) {
      todasCidades = todasCidades.filter(cidade =>
        cidade.nome.toLowerCase().includes(inputMunicipio.toLowerCase())
      );
    }

    setCidadesFiltradas(todasCidades);
  }, [filtros.uf, inputMunicipio]);

  // Handle changes
  const handleUFChange = (uf) => {
    const newUFs = filtros.uf.includes(uf)
      ? filtros.uf.filter(item => item !== uf)
      : [...filtros.uf, uf];
    setFiltros({ ...filtros, uf: newUFs });
  };

  const handlePorteChange = (porte) => {
    const newPortes = filtros.porte.includes(porte)
      ? filtros.porte.filter(item => item !== porte)
      : [...filtros.porte, porte];
    setFiltros({ ...filtros, porte: newPortes });
  };

  const handleFiltroEspecialChange = (key, value) => {
    setFiltrosEspeciais(prev => {
      const newState = { ...prev, [key]: value };
      
      // Garantir que apenas um dos filtros exclusivos esteja ativo
      if (key === 'excluirMei' && value === true) {
        newState.somenteMei = false;
      }
      if (key === 'somenteMei' && value === true) {
        newState.excluirMei = false;
      }
      
      return newState;
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onBuscar({ ...filtros, ...filtrosEspeciais });
  };

  const handleClear = () => {
    setFiltros({
      uf: ['SP', 'MG'],
      municipio: '',
      cnae: '',
      porte: [],
      limite: 500
    });
    setFiltrosEspeciais({
      excluirMei: true,
      somenteMei: false,
      comTelefone: false,
      comEmail: false
    });
    setInputMunicipio('');
    setCidadesFiltradas([]);
  };

  return (
    <div style={styles.container}>
      <h3 style={styles.titulo}>🔍 FILTROS DE BUSCA - BANCO LOCAL</h3>
      <div style={styles.subtitulo}>
        ⚡ Busca instantânea em +900 mil empresas de SP e MG
      </div>
      
      <form onSubmit={handleSubmit}>
        {/* FILTROS PRINCIPAIS */}
        <div style={styles.secao}>
          <h4 style={styles.secaoTitulo}>📍 LOCALIZAÇÃO</h4>
          <div style={styles.grid}>
            {/* Estados */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>ESTADOS (UF)</label>
              <div style={styles.checkboxGroup}>
                {estadosDisponiveis.map(uf => (
                  <label key={uf} style={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={filtros.uf.includes(uf)}
                      onChange={() => handleUFChange(uf)}
                      style={styles.checkbox}
                    />
                    {uf}
                  </label>
                ))}
              </div>
              <small style={styles.small}>
                Selecione um ou mais estados
              </small>
            </div>

            {/* Município - AGORA COM SUGESTÕES */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>MUNICÍPIO</label>
              <div style={styles.inputWrapper}>
                <input
                  type="text"
                  value={inputMunicipio}
                  onChange={(e) => {
                    setInputMunicipio(e.target.value);
                    setFiltros({...filtros, municipio: e.target.value.toUpperCase()});
                  }}
                  placeholder="Digite o nome da cidade..."
                  style={styles.input}
                  list="cidades-sugestoes"
                />
                <datalist id="cidades-sugestoes">
                  {cidadesFiltradas.slice(0, 50).map((cidade, index) => (
                    <option 
                      key={`${cidade.uf}-${cidade.nome}-${index}`} 
                      value={`${cidade.nome} - ${cidade.uf}`}
                    />
                  ))}
                </datalist>
              </div>
              
              <small style={styles.small}>
                {filtros.uf.length === 0 
                  ? 'Selecione um estado primeiro'
                  : inputMunicipio 
                    ? `${cidadesFiltradas.length} cidades encontradas`
                    : `${cidadesFiltradas.length} cidades disponíveis`}
              </small>
              
              {/* Mostrar algumas sugestões */}
              {inputMunicipio && cidadesFiltradas.length > 0 && (
                <div style={styles.sugestoesContainer}>
                  <div style={styles.sugestoesTitulo}>Sugestões:</div>
                  <div style={styles.sugestoesLista}>
                    {cidadesFiltradas.slice(0, 5).map(cidade => (
                      <div
                        key={`${cidade.uf}-${cidade.nome}`}
                        style={styles.sugestaoItem}
                        onClick={() => {
                          setInputMunicipio(cidade.nome);
                          setFiltros({...filtros, municipio: cidade.nome});
                        }}
                      >
                        {cidade.nome} <span style={styles.sugestaoUF}>- {cidade.uf}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* FILTROS DE EMPRESA */}
        <div style={styles.secao}>
          <h4 style={styles.secaoTitulo}>🏢 CARACTERÍSTICAS DA EMPRESA</h4>
          <div style={styles.grid}>
            {/* Porte */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>PORTE DA EMPRESA</label>
              <div style={styles.checkboxGroup}>
                {opcoesPorte.map(opcao => (
                  <label key={opcao.value} style={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={filtros.porte.includes(opcao.value)}
                      onChange={() => handlePorteChange(opcao.value)}
                      style={styles.checkbox}
                    />
                    {opcao.label}
                  </label>
                ))}
              </div>
            </div>

            {/* CNAE */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>ATIVIDADE (CNAE)</label>
              <input
                type="text"
                value={filtros.cnae}
                onChange={(e) => setFiltros({...filtros, cnae: e.target.value})}
                placeholder="Ex: 5611201 (Restaurantes)"
                style={styles.input}
              />
              <div style={styles.sugestoes}>
                <small>Sugestões:</small>
                <div style={styles.chips}>
                  {cnaesSugeridos.slice(0, 4).map(cnae => (
                    <button
                      key={cnae.codigo}
                      type="button"
                      onClick={() => setFiltros({...filtros, cnae: cnae.codigo})}
                      style={styles.chip}
                    >
                      {cnae.codigo}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* FILTROS ESPECIAIS */}
        <div style={styles.secao}>
          <h4 style={styles.secaoTitulo}>🎯 FILTROS ESPECIAIS</h4>
          <div style={styles.filtrosEspeciaisGrid}>
            <label style={styles.checkboxLabelGrande}>
              <input
                type="checkbox"
                checked={filtrosEspeciais.excluirMei}
                onChange={(e) => handleFiltroEspecialChange('excluirMei', e.target.checked)}
                style={styles.checkboxGrande}
              />
              <div>
                <strong>EXCLUIR MEI</strong>
                <div style={styles.descricao}>Foco em empresas com maior volume de compras</div>
              </div>
            </label>

            <label style={styles.checkboxLabelGrande}>
              <input
                type="checkbox"
                checked={filtrosEspeciais.somenteMei}
                onChange={(e) => handleFiltroEspecialChange('somenteMei', e.target.checked)}
                style={styles.checkboxGrande}
              />
              <div>
                <strong>SOMENTE MEI</strong>
                <div style={styles.descricao}>Apenas Microempreendedores Individuais</div>
              </div>
            </label>

            <label style={styles.checkboxLabelGrande}>
              <input
                type="checkbox"
                checked={filtrosEspeciais.comTelefone}
                onChange={(e) => handleFiltroEspecialChange('comTelefone', e.target.checked)}
                style={styles.checkboxGrande}
              />
              <div>
                <strong>COM TELEFONE</strong>
                <div style={styles.descricao}>Apenas empresas com telefone cadastrado</div>
              </div>
            </label>

            <label style={styles.checkboxLabelGrande}>
              <input
                type="checkbox"
                checked={filtrosEspeciais.comEmail}
                onChange={(e) => handleFiltroEspecialChange('comEmail', e.target.checked)}
                style={styles.checkboxGrande}
              />
              <div>
                <strong>COM E-MAIL</strong>
                <div style={styles.descricao}>Apenas empresas com e-mail cadastrado</div>
              </div>
            </label>
          </div>
        </div>

        {/* CONFIGURAÇÕES */}
        <div style={styles.secao}>
          <h4 style={styles.secaoTitulo}>⚙️ CONFIGURAÇÕES</h4>
          <div style={styles.grid}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>LIMITE DE RESULTADOS</label>
              <select
                value={filtros.limite}
                onChange={(e) => setFiltros({...filtros, limite: parseInt(e.target.value)})}
                style={styles.select}
              >
                {opcoesLimite.map(opcao => (
                  <option key={opcao.value} value={opcao.value}>
                    {opcao.label}
                  </option>
                ))}
              </select>
              <small style={styles.small}>
                Limite máximo de empresas retornadas na busca
              </small>
            </div>
          </div>
        </div>

        {/* RESUMO DOS FILTROS */}
        <div style={styles.resumoFiltros}>
          <strong>Filtros ativos:</strong>
          <div style={styles.resumoLista}>
            {filtros.uf.length > 0 && (
              <span style={styles.resumoItem}>Estados: {filtros.uf.join(', ')}</span>
            )}
            {filtros.municipio && (
              <span style={styles.resumoItem}>Município: {filtros.municipio}</span>
            )}
            {filtros.porte.length > 0 && (
              <span style={styles.resumoItem}>Porte: {filtros.porte.join(', ')}</span>
            )}
            {filtros.cnae && (
              <span style={styles.resumoItem}>CNAE: {filtros.cnae}</span>
            )}
            {filtrosEspeciais.excluirMei && (
              <span style={styles.resumoItem}>Excluir MEI</span>
            )}
            {filtrosEspeciais.somenteMei && (
              <span style={styles.resumoItem}>Somente MEI</span>
            )}
            <span style={styles.resumoItem}>Limite: {filtros.limite} empresas</span>
          </div>
        </div>

        {/* BOTÕES */}
        <div style={styles.botoes}>
          <button
            type="button"
            onClick={handleClear}
            style={styles.botaoLimpar}
            disabled={loading}
          >
            🗑️ LIMPAR FILTROS
          </button>
          
          <button
            type="submit"
            style={styles.botaoBuscar}
            disabled={loading || filtros.uf.length === 0}
          >
            {loading ? (
              <>
                <span style={styles.spinner}></span>
                BUSCANDO...
              </>
            ) : (
              '🚀 BUSCAR EMPRESAS'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

// Adicione estes estilos ao seu objeto de styles existente:
const styles = {
  container: {
    backgroundColor: '#ffffff',
    padding: '30px',
    borderRadius: '12px',
    marginBottom: '30px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    border: '2px solid #095400'
  },
  titulo: {
    color: '#095400',
    marginBottom: '10px',
    textAlign: 'center',
    fontSize: '24px'
  },
  subtitulo: {
    textAlign: 'center',
    color: '#666',
    marginBottom: '30px',
    fontSize: '14px'
  },
  secao: {
    marginBottom: '30px',
    paddingBottom: '25px',
    borderBottom: '1px solid #eee'
  },
  secaoTitulo: {
    color: '#095400',
    marginBottom: '15px',
    fontSize: '16px',
    borderLeft: '4px solid #095400',
    paddingLeft: '10px'
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '25px'
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  label: {
    fontWeight: '600',
    color: '#333',
    fontSize: '14px',
    marginBottom: '5px'
  },
  input: {
    padding: '12px 15px',
    border: '1px solid #ddd',
    borderRadius: '6px',
    fontSize: '14px',
    width: '100%',
    boxSizing: 'border-box'
  },
  select: {
    padding: '12px 15px',
    border: '1px solid #ddd',
    borderRadius: '6px',
    fontSize: '14px',
    width: '100%',
    backgroundColor: 'white',
    cursor: 'pointer'
  },
  checkboxGroup: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '15px',
    marginTop: '5px'
  },
  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    backgroundColor: '#f8f9fa',
    padding: '8px 12px',
    borderRadius: '6px',
    border: '1px solid #e9ecef'
  },
  checkbox: {
    cursor: 'pointer',
    width: '16px',
    height: '16px'
  },
  small: {
    fontSize: '12px',
    color: '#666',
    marginTop: '5px',
    fontStyle: 'italic'
  },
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
    transition: 'all 0.2s'
  },
  filtrosEspeciaisGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '15px'
  },
  checkboxLabelGrande: {
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
    cursor: 'pointer',
    backgroundColor: '#f8f9fa',
    padding: '15px',
    borderRadius: '8px',
    border: '2px solid #e9ecef',
    transition: 'all 0.2s'
  },
  checkboxGrande: {
    cursor: 'pointer',
    width: '20px',
    height: '20px'
  },
  descricao: {
    fontSize: '12px',
    color: '#666',
    marginTop: '3px'
  },
  resumoFiltros: {
    backgroundColor: '#f8f9fa',
    padding: '20px',
    borderRadius: '8px',
    marginBottom: '25px',
    fontSize: '14px'
  },
  resumoLista: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '10px',
    marginTop: '10px'
  },
  resumoItem: {
    backgroundColor: '#e9f7ef',
    padding: '6px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    color: '#095400',
    border: '1px solid #c3e6cb'
  },
  botoes: {
    display: 'flex',
    justifyContent: 'center',
    gap: '20px',
    marginTop: '30px'
  },
  botaoBuscar: {
    backgroundColor: '#095400',
    color: 'white',
    border: 'none',
    padding: '16px 50px',
    borderRadius: '8px',
    fontSize: '18px',
    fontWeight: 'bold',
    cursor: 'pointer',
    minWidth: '250px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px',
    transition: 'all 0.3s'
  },
  botaoLimpar: {
    backgroundColor: '#dc3545',
    color: 'white',
    border: 'none',
    padding: '16px 30px',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: 'bold',
    cursor: 'pointer'
  },
  spinner: {
    width: '20px',
    height: '20px',
    border: '3px solid rgba(255,255,255,0.3)',
    borderTop: '3px solid white',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite'
  },
  inputWrapper: {
    position: 'relative'
  },
  
  sugestoesContainer: {
    marginTop: '10px',
    backgroundColor: '#f8f9fa',
    padding: '10px',
    borderRadius: '6px',
    border: '1px solid #e9ecef'
  },
  
  sugestoesTitulo: {
    fontSize: '12px',
    color: '#666',
    marginBottom: '5px',
    fontWeight: '600'
  },
  
  sugestoesLista: {
    display: 'flex',
    flexDirection: 'column',
    gap: '5px'
  },
  
  sugestaoItem: {
    padding: '8px 12px',
    backgroundColor: 'white',
    border: '1px solid #ddd',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '14px',
    transition: 'all 0.2s'
  },
  
  sugestaoUF: {
    fontSize: '12px',
    color: '#095400',
    fontWeight: '600'
  },
  
  // Mantenha todos os outros estilos que você já tem
  container: {
    backgroundColor: '#ffffff',
    padding: '30px',
    borderRadius: '12px',
    marginBottom: '30px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    border: '2px solid #095400'
  },
  titulo: {
    color: '#095400',
    marginBottom: '10px',
    textAlign: 'center',
    fontSize: '24px'
  },
  subtitulo: {
    textAlign: 'center',
    color: '#666',
    marginBottom: '30px',
    fontSize: '14px'
  },
  secao: {
    marginBottom: '30px',
    paddingBottom: '25px',
    borderBottom: '1px solid #eee'
  },
  secaoTitulo: {
    color: '#095400',
    marginBottom: '15px',
    fontSize: '16px',
    borderLeft: '4px solid #095400',
    paddingLeft: '10px'
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '25px'
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  label: {
    fontWeight: '600',
    color: '#333',
    fontSize: '14px',
    marginBottom: '5px'
  },
  input: {
    padding: '12px 15px',
    border: '1px solid #ddd',
    borderRadius: '6px',
    fontSize: '14px',
    width: '100%',
    boxSizing: 'border-box'
  },
  select: {
    padding: '12px 15px',
    border: '1px solid #ddd',
    borderRadius: '6px',
    fontSize: '14px',
    width: '100%',
    backgroundColor: 'white',
    cursor: 'pointer'
  },
  checkboxGroup: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '15px',
    marginTop: '5px'
  },
  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    backgroundColor: '#f8f9fa',
    padding: '8px 12px',
    borderRadius: '6px',
    border: '1px solid #e9ecef'
  },
  checkbox: {
    cursor: 'pointer',
    width: '16px',
    height: '16px'
  },
  small: {
    fontSize: '12px',
    color: '#666',
    marginTop: '5px',
    fontStyle: 'italic'
  },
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
    transition: 'all 0.2s'
  },
  filtrosEspeciaisGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '15px'
  },
  checkboxLabelGrande: {
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
    cursor: 'pointer',
    backgroundColor: '#f8f9fa',
    padding: '15px',
    borderRadius: '8px',
    border: '2px solid #e9ecef',
    transition: 'all 0.2s'
  },
  checkboxGrande: {
    cursor: 'pointer',
    width: '20px',
    height: '20px'
  },
  descricao: {
    fontSize: '12px',
    color: '#666',
    marginTop: '3px'
  },
  resumoFiltros: {
    backgroundColor: '#f8f9fa',
    padding: '20px',
    borderRadius: '8px',
    marginBottom: '25px',
    fontSize: '14px'
  },
  resumoLista: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '10px',
    marginTop: '10px'
  },
  resumoItem: {
    backgroundColor: '#e9f7ef',
    padding: '6px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    color: '#095400',
    border: '1px solid #c3e6cb'
  },
  botoes: {
    display: 'flex',
    justifyContent: 'center',
    gap: '20px',
    marginTop: '30px'
  },
  botaoBuscar: {
    backgroundColor: '#095400',
    color: 'white',
    border: 'none',
    padding: '16px 50px',
    borderRadius: '8px',
    fontSize: '18px',
    fontWeight: 'bold',
    cursor: 'pointer',
    minWidth: '250px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px',
    transition: 'all 0.3s'
  },
  botaoLimpar: {
    backgroundColor: '#dc3545',
    color: 'white',
    border: 'none',
    padding: '16px 30px',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: 'bold',
    cursor: 'pointer'
  },
  spinner: {
    width: '20px',
    height: '20px',
    border: '3px solid rgba(255,255,255,0.3)',
    borderTop: '3px solid white',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite'
  }
};

// Adicione este CSS global no seu app ou componente
const spinnerStyle = `
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
`;

export default FiltrosProspeccao;