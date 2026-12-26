import React, { useState } from 'react';
import { consultarCEP } from '../services/cepService';
import { consultarCNPJ } from '../services/cnpjService';
import { validarCidadeAtendida } from '../utils/cityValidator';
import WarningModal from './WarningModal';

const IntelligentSignup = ({ onSuccess, onCancel }) => {
  const [tipoPessoa, setTipoPessoa] = useState('PF');
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');
  const [enderecoEditavel, setEnderecoEditavel] = useState(true);
  const [cnpjDados, setCnpjDados] = useState(null);
  const [modoManual, setModoManual] = useState(false);
  
  // ========== ESTADO DO MODAL DE AVISO ========== //
  const [showWarning, setShowWarning] = useState(false);
  const [warningData, setWarningData] = useState({
    title: '',
    message: '',
    icon: '📌'
  });
  
  const [dados, setDados] = useState({
    tipoPessoa: 'PF',
    cpf: '',
    cnpj: '',
    cep: '',
    nome: '',
    email: '',
    telefone: '',
    password: '',
    confirmPassword: '',
    endereco: {
      logradouro: '',
      numero: '',
      complemento: '',
      bairro: '',
      cidade: '',
      uf: '',
      cep: ''
    }
  });

  // ========== FUNÇÃO PARA EXIBIR MODAL DE AVISO ========== //
  const showWarningModal = (title, message, icon = '📌') => {
    setWarningData({ title, message, icon });
    setShowWarning(true);
  };

  // ========== CONSULTA CEP (PF) ==========
  const handleConsultarCEP = async () => {
    const cepLimpo = dados.cep.replace(/\D/g, '');
    console.log('🔍 Buscando CEP:', cepLimpo);
    
    if (cepLimpo.length !== 8) {
      setErro('Digite um CEP válido (8 dígitos)');
      return;
    }
    
    setLoading(true);
    setErro('');
    setModoManual(false);
    
    try {
      const resultado = await consultarCEP(dados.cep);
      console.log('📦 Resultado CEP:', resultado);
      
      if (!resultado) {
        setErro('CEP não encontrado. Verifique o número digitado ou clique em "Preencher manualmente".');
        setEnderecoEditavel(true);
        setLoading(false);
        return;
      }
      
      const validacao = validarCidadeAtendida(resultado.cidade, resultado.uf);
      console.log('✅ Validação cidade:', validacao);
      
      if (!validacao.atendida) {
        setErro(`❌ Infelizmente não entregamos em ${resultado.cidade}-${resultado.uf}. Consulte nossa lista de cidades atendidas.`);
        setEnderecoEditavel(false);
        setLoading(false);
        return;
      }
      
      setDados(prev => ({
        ...prev,
        endereco: {
          ...prev.endereco,
          logradouro: resultado.logradouro || '',
          bairro: resultado.bairro || '',
          cidade: resultado.cidade || '',
          uf: resultado.uf || '',
          cep: resultado.cep || cepLimpo
        }
      }));
      
      setEnderecoEditavel(true);
      setErro(`✅ ${resultado.cidade}-${resultado.uf} é atendida! Complete o endereço.`);
      
    } catch (error) {
      console.error('❌ Erro na consulta CEP:', error);
      setErro('Erro ao consultar CEP. Preencha o endereço manualmente.');
      setEnderecoEditavel(true);
    } finally {
      setLoading(false);
    }
  };

  // ========== CONSULTA CNPJ (PJ) ==========
  const handleConsultarCNPJ = async () => {
    const cnpjLimpo = dados.cnpj.replace(/\D/g, '');
    console.log('🔍 Buscando CNPJ:', cnpjLimpo);
    
    if (cnpjLimpo.length !== 14) {
      setErro('Digite um CNPJ válido (14 dígitos)');
      return;
    }
    
    setLoading(true);
    setErro('');
    setModoManual(false);
    
    try {
      const resultado = await consultarCNPJ(dados.cnpj);
      console.log('📦 Resultado CNPJ:', resultado);
      
      if (!resultado) {
        setErro('CNPJ não encontrado. Verifique o número digitado ou clique em "Preencher manualmente".');
        setEnderecoEditavel(true);
        setCnpjDados(null);
        setLoading(false);
        return;
      }
      
      const validacao = validarCidadeAtendida(resultado.cidade, resultado.uf);
      console.log('✅ Validação cidade:', validacao);
      
      if (!validacao.atendida) {
        setErro(`❌ Infelizmente não entregamos em ${resultado.cidade}-${resultado.uf}. CNPJ só pode ser cadastrado em cidades atendidas.`);
        setEnderecoEditavel(false);
        setCnpjDados(null);
        setLoading(false);
        return;
      }
      
      setDados(prev => ({
        ...prev,
        nome: resultado.nome_fantasia || resultado.razao_social || '',
        endereco: {
          logradouro: resultado.logradouro || '',
          numero: resultado.numero || '',
          complemento: resultado.complemento || '',
          bairro: resultado.bairro || '',
          cidade: resultado.cidade || '',
          uf: resultado.uf || '',
          cep: resultado.cep || ''
        }
      }));
      
      setCnpjDados(resultado);
      setEnderecoEditavel(false);
      setErro(`✅ CNPJ validado! Endereço da empresa (${resultado.cidade}-${resultado.uf}) é atendido.`);
      
      // ========== USA O MODAL DE AVISO EM VEZ DO ALERT ========== //
      showWarningModal(
        '📌 Atenção!',
        'Pedidos realizados com CNPJ são entregues exclusivamente no endereço cadastrado da empresa e não é possível alterá-lo.',
        '🏢'
      );
      
    } catch (error) {
      console.error('❌ Erro na consulta CNPJ:', error);
      setErro('Erro ao consultar CNPJ. Preencha os dados manualmente.');
      setEnderecoEditavel(true);
      setCnpjDados(null);
    } finally {
      setLoading(false);
    }
  };

  // ========== VALIDAÇÃO FINAL ==========
  const handleSubmit = () => {
    // Valida senha
    if (dados.password.length < 6) {
      setErro('A senha deve ter pelo menos 6 caracteres');
      return;
    }
    if (dados.password !== dados.confirmPassword) {
      setErro('As senhas não coincidem');
      return;
    }
    
    // Valida campos obrigatórios
    if (!dados.nome || !dados.email || !dados.telefone) {
      setErro('Preencha todos os campos obrigatórios');
      return;
    }
    
    if (!dados.endereco.cidade || !dados.endereco.uf) {
      setErro('Endereço incompleto. Verifique o CEP/CNPJ.');
      return;
    }
    
    // Valida CPF ou CNPJ
    if (tipoPessoa === 'PF' && dados.cpf.replace(/\D/g, '').length < 11) {
      setErro('Digite um CPF válido');
      return;
    }
    
    if (tipoPessoa === 'PJ' && dados.cnpj.replace(/\D/g, '').length < 14) {
      setErro('Digite um CNPJ válido');
      return;
    }
    
    // ========== ENVIA TODOS OS DADOS ========== //
    onSuccess({
      // Dados pessoais
      nome: dados.nome,
      email: dados.email,
      telefone: dados.telefone,
      password: dados.password,
      tipoPessoa: tipoPessoa,
      cpf_cnpj: tipoPessoa === 'PF' ? dados.cpf : dados.cnpj,
      
      // CPF ou CNPJ (separado)
      cpf: tipoPessoa === 'PF' ? dados.cpf : '',
      cnpj: tipoPessoa === 'PJ' ? dados.cnpj : '',
      
      // Endereço completo (objeto)
      endereco: {
        logradouro: dados.endereco.logradouro || '',
        numero: dados.endereco.numero || '',
        complemento: dados.endereco.complemento || '',
        bairro: dados.endereco.bairro || '',
        cidade: dados.endereco.cidade || '',
        uf: dados.endereco.uf || '',
        cep: dados.endereco.cep || ''
      },
      
      // Campos separados para facilitar consultas no banco
      cep: dados.endereco.cep || '',
      logradouro: dados.endereco.logradouro || '',
      numero: dados.endereco.numero || '',
      complemento: dados.endereco.complemento || '',
      bairro: dados.endereco.bairro || '',
      cidade: dados.endereco.cidade || '',
      uf: dados.endereco.uf || '',
      
      // Dados específicos para PJ (se houver)
      razao_social: tipoPessoa === 'PJ' ? (cnpjDados?.razao_social || '') : '',
      nome_fantasia: tipoPessoa === 'PJ' ? (cnpjDados?.nome_fantasia || '') : '',
      
      // Dados completos do CNPJ (para referência)
      cnpj_completo: tipoPessoa === 'PJ' ? cnpjDados : null
    });
  };

  return (
    <>
      <div style={{ padding: '10px 0' }}>
        <h2 style={{ 
          color: '#095400', 
          textAlign: 'center', 
          marginBottom: '20px',
          fontSize: '22px'
        }}>
          📝 Cadastro Inteligente
        </h2>
        
        {/* SELETOR PF/PJ */}
        <div style={{
          display: 'flex',
          gap: '10px',
          marginBottom: '20px'
        }}>
          <button
            onClick={() => {
              setTipoPessoa('PF');
              setErro('');
              setCnpjDados(null);
              setEnderecoEditavel(true);
              setModoManual(false);
            }}
            style={{
              flex: 1,
              padding: '12px',
              backgroundColor: tipoPessoa === 'PF' ? '#095400' : '#f0f0f0',
              color: tipoPessoa === 'PF' ? 'white' : '#333',
              border: 'none',
              borderRadius: '8px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s'
            }}
          >
            👤 Pessoa Física
          </button>
          <button
            onClick={() => {
              setTipoPessoa('PJ');
              setErro('');
              setCnpjDados(null);
              setModoManual(false);
            }}
            style={{
              flex: 1,
              padding: '12px',
              backgroundColor: tipoPessoa === 'PJ' ? '#095400' : '#f0f0f0',
              color: tipoPessoa === 'PJ' ? 'white' : '#333',
              border: 'none',
              borderRadius: '8px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s'
            }}
          >
            🏢 Pessoa Jurídica
          </button>
        </div>
        
        {/* MENSAGEM DE ERRO/SUCESSO */}
        {erro && (
          <div style={{
            padding: '12px',
            borderRadius: '8px',
            marginBottom: '15px',
            backgroundColor: erro.includes('✅') ? '#E8F5E9' : '#FFEBEE',
            color: erro.includes('✅') ? '#2E7D32' : '#C62828',
            border: `1px solid ${erro.includes('✅') ? '#A5D6A7' : '#FFCDD2'}`,
            fontSize: '14px'
          }}>
            {erro}
            
            {(erro.includes('não encontrado') || erro.includes('CEP')) && !modoManual && (
              <button
                onClick={() => {
                  setModoManual(true);
                  setEnderecoEditavel(true);
                  setErro('📝 Modo manual ativado. Preencha os dados abaixo.');
                }}
                style={{
                  marginTop: '8px',
                  padding: '6px 14px',
                  backgroundColor: '#FF9800',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: '600',
                  fontSize: '12px',
                  display: 'block',
                  marginLeft: 'auto',
                  marginRight: 'auto'
                }}
              >
                ✏️ Preencher manualmente
              </button>
            )}
          </div>
        )}
        
        {/* CAMPOS PF */}
        {tipoPessoa === 'PF' && (
          <>
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', fontWeight: '600', marginBottom: '5px', fontSize: '14px' }}>
                CPF *
              </label>
              <input
                type="text"
                placeholder="000.000.000-00"
                value={dados.cpf}
                onChange={(e) => setDados(prev => ({ ...prev, cpf: e.target.value }))}
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  fontSize: '14px'
                }}
              />
            </div>
            
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', fontWeight: '600', marginBottom: '5px', fontSize: '14px' }}>
                CEP *
              </label>
              <div style={{ display: 'flex', gap: '10px' }}>
                <input
                  type="text"
                  placeholder="00000-000"
                  value={dados.cep}
                  onChange={(e) => setDados(prev => ({ ...prev, cep: e.target.value }))}
                  style={{
                    flex: 1,
                    padding: '12px',
                    border: '1px solid #ddd',
                    borderRadius: '8px',
                    fontSize: '14px'
                  }}
                />
                <button
                  onClick={handleConsultarCEP}
                  disabled={loading || modoManual}
                  style={{
                    padding: '12px 20px',
                    backgroundColor: modoManual ? '#ccc' : '#095400',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: (loading || modoManual) ? 'not-allowed' : 'pointer',
                    fontWeight: '600',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {loading ? '⏳' : 'Buscar'}
                </button>
              </div>
            </div>
          </>
        )}
        
        {/* CAMPOS PJ */}
        {tipoPessoa === 'PJ' && (
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', fontWeight: '600', marginBottom: '5px', fontSize: '14px' }}>
              CNPJ *
            </label>
            <div style={{ display: 'flex', gap: '10px' }}>
              <input
                type="text"
                placeholder="00.000.000/0000-00"
                value={dados.cnpj}
                onChange={(e) => setDados(prev => ({ ...prev, cnpj: e.target.value }))}
                style={{
                  flex: 1,
                  padding: '12px',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  fontSize: '14px'
                }}
              />
              <button
                onClick={handleConsultarCNPJ}
                disabled={loading || modoManual}
                style={{
                  padding: '12px 20px',
                  backgroundColor: modoManual ? '#ccc' : '#095400',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: (loading || modoManual) ? 'not-allowed' : 'pointer',
                  fontWeight: '600',
                  whiteSpace: 'nowrap'
                }}
              >
                {loading ? '⏳' : 'Buscar'}
              </button>
            </div>
            
            {cnpjDados && (
              <div style={{
                marginTop: '12px',
                padding: '12px',
                backgroundColor: '#f8f9fa',
                borderRadius: '8px',
                border: '1px solid #095400',
                fontSize: '13px'
              }}>
                <p><strong>Razão Social:</strong> {cnpjDados.razao_social}</p>
                <p><strong>Nome Fantasia:</strong> {cnpjDados.nome_fantasia}</p>
                <p><strong>Endereço:</strong> {dados.endereco.logradouro || 'Não informado'}, {dados.endereco.numero || 's/n'}</p>
                <p><strong>Bairro:</strong> {dados.endereco.bairro || 'Não informado'}</p>
                <p><strong>Cidade/UF:</strong> {dados.endereco.cidade || 'Não informado'}-{dados.endereco.uf || ''}</p>
                <p><strong>Telefone:</strong> {cnpjDados.telefone || 'Não informado'}</p>
              </div>
            )}
          </div>
        )}
        
        {/* CAMPOS COMUNS */}
        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'block', fontWeight: '600', marginBottom: '5px', fontSize: '14px' }}>
            {tipoPessoa === 'PJ' ? 'Razão Social / Nome Fantasia' : 'Nome Completo'} *
          </label>
          <input
            type="text"
            placeholder={tipoPessoa === 'PJ' ? 'Nome da empresa' : 'Seu nome completo'}
            value={dados.nome}
            onChange={(e) => setDados(prev => ({ ...prev, nome: e.target.value }))}
            style={{
              width: '100%',
              padding: '12px',
              border: '1px solid #ddd',
              borderRadius: '8px',
              fontSize: '14px',
              backgroundColor: tipoPessoa === 'PJ' && cnpjDados ? '#f5f5f5' : 'white'
            }}
            readOnly={tipoPessoa === 'PJ' && !!cnpjDados}
          />
        </div>
        
        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'block', fontWeight: '600', marginBottom: '5px', fontSize: '14px' }}>
            Email *
          </label>
          <input
            type="email"
            placeholder="seu@email.com"
            value={dados.email}
            onChange={(e) => setDados(prev => ({ ...prev, email: e.target.value }))}
            style={{
              width: '100%',
              padding: '12px',
              border: '1px solid #ddd',
              borderRadius: '8px',
              fontSize: '14px'
            }}
          />
        </div>
        
        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'block', fontWeight: '600', marginBottom: '5px', fontSize: '14px' }}>
            Senha * (mínimo 6 caracteres)
          </label>
          <input
            type="password"
            placeholder="Digite sua senha"
            value={dados.password}
            onChange={(e) => setDados(prev => ({ ...prev, password: e.target.value }))}
            style={{
              width: '100%',
              padding: '12px',
              border: '1px solid #ddd',
              borderRadius: '8px',
              fontSize: '14px'
            }}
          />
        </div>
        
        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', fontWeight: '600', marginBottom: '5px', fontSize: '14px' }}>
            Confirmar Senha *
          </label>
          <input
            type="password"
            placeholder="Confirme sua senha"
            value={dados.confirmPassword}
            onChange={(e) => setDados(prev => ({ ...prev, confirmPassword: e.target.value }))}
            style={{
              width: '100%',
              padding: '12px',
              border: '1px solid #ddd',
              borderRadius: '8px',
              fontSize: '14px'
            }}
          />
        </div>
        
        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', fontWeight: '600', marginBottom: '5px', fontSize: '14px' }}>
            Telefone *
          </label>
          <input
            type="tel"
            placeholder="(11) 99999-9999"
            value={dados.telefone}
            onChange={(e) => setDados(prev => ({ ...prev, telefone: e.target.value }))}
            style={{
              width: '100%',
              padding: '12px',
              border: '1px solid #ddd',
              borderRadius: '8px',
              fontSize: '14px'
            }}
          />
        </div>
        
        {/* ENDEREÇO */}
        <div style={{
          padding: '15px',
          backgroundColor: '#f8f9fa',
          borderRadius: '8px',
          border: `2px solid ${enderecoEditavel ? '#095400' : '#e53935'}`
        }}>
          <h4 style={{ margin: '0 0 10px 0', color: '#095400', fontSize: '15px' }}>
            📍 Endereço {tipoPessoa === 'PJ' && cnpjDados && '(Bloqueado)'}
          </h4>
          
          {tipoPessoa === 'PJ' && cnpjDados && (
            <div style={{
              padding: '8px 12px',
              backgroundColor: '#FFF3E0',
              borderRadius: '6px',
              marginBottom: '12px',
              fontSize: '12px',
              color: '#E65100',
              border: '1px solid #FFCC80'
            }}>
              ⚠️ Endereço bloqueado conforme cadastro da empresa.
            </div>
          )}
          
          <div style={{ marginBottom: '8px' }}>
            <input
              type="text"
              placeholder="Logradouro"
              value={dados.endereco.logradouro}
              onChange={(e) => setDados(prev => ({
                ...prev,
                endereco: { ...prev.endereco, logradouro: e.target.value }
              }))}
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '6px',
                fontSize: '14px',
                backgroundColor: !enderecoEditavel ? '#f0f0f0' : 'white'
              }}
              readOnly={!enderecoEditavel}
            />
          </div>
          
          <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
            <input
              type="text"
              placeholder="Número"
              value={dados.endereco.numero}
              onChange={(e) => setDados(prev => ({
                ...prev,
                endereco: { ...prev.endereco, numero: e.target.value }
              }))}
              style={{
                flex: 1,
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '6px',
                fontSize: '14px',
                backgroundColor: !enderecoEditavel ? '#f0f0f0' : 'white'
              }}
              readOnly={!enderecoEditavel}
            />
            <input
              type="text"
              placeholder="Complemento"
              value={dados.endereco.complemento}
              onChange={(e) => setDados(prev => ({
                ...prev,
                endereco: { ...prev.endereco, complemento: e.target.value }
              }))}
              style={{
                flex: 1,
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '6px',
                fontSize: '14px',
                backgroundColor: !enderecoEditavel ? '#f0f0f0' : 'white'
              }}
              readOnly={!enderecoEditavel}
            />
          </div>
          
          <div style={{ marginBottom: '8px' }}>
            <input
              type="text"
              placeholder="Bairro"
              value={dados.endereco.bairro}
              onChange={(e) => setDados(prev => ({
                ...prev,
                endereco: { ...prev.endereco, bairro: e.target.value }
              }))}
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '6px',
                fontSize: '14px',
                backgroundColor: !enderecoEditavel ? '#f0f0f0' : 'white'
              }}
              readOnly={!enderecoEditavel}
            />
          </div>
          
          <div style={{ display: 'flex', gap: '8px' }}>
            <input
              type="text"
              placeholder="Cidade"
              value={dados.endereco.cidade}
              onChange={(e) => setDados(prev => ({
                ...prev,
                endereco: { ...prev.endereco, cidade: e.target.value }
              }))}
              style={{
                flex: 2,
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '6px',
                fontSize: '14px',
                backgroundColor: !enderecoEditavel ? '#f0f0f0' : 'white'
              }}
              readOnly={!enderecoEditavel}
            />
            <input
              type="text"
              placeholder="UF"
              value={dados.endereco.uf}
              onChange={(e) => setDados(prev => ({
                ...prev,
                endereco: { ...prev.endereco, uf: e.target.value }
              }))}
              style={{
                flex: 1,
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '6px',
                fontSize: '14px',
                backgroundColor: !enderecoEditavel ? '#f0f0f0' : 'white'
              }}
              readOnly={!enderecoEditavel}
            />
          </div>
        </div>
        
        {/* BOTÕES */}
        <div style={{
          display: 'flex',
          gap: '10px',
          marginTop: '20px'
        }}>
          <button
            onClick={onCancel}
            style={{
              flex: 1,
              padding: '12px',
              backgroundColor: '#f0f0f0',
              color: '#333',
              border: 'none',
              borderRadius: '8px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            style={{
              flex: 2,
              padding: '12px',
              backgroundColor: '#095400',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            ✅ Finalizar Cadastro
          </button>
        </div>
      </div>

      {/* ========== MODAL DE AVISO ========== */}
      <WarningModal
        isOpen={showWarning}
        onClose={() => setShowWarning(false)}
        title={warningData.title}
        message={warningData.message}
        icon={warningData.icon}
      />
    </>
  );
};

export default IntelligentSignup;