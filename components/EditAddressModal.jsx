import React, { useState } from 'react';
import { consultarCEP } from '../services/cepService';
import { validarCidadeAtendida } from '../utils/cityValidator';

const EditAddressModal = ({ isOpen, onClose, onSave, currentAddress, user }) => {
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');
  const [endereco, setEndereco] = useState({
    logradouro: currentAddress?.logradouro || '',
    numero: currentAddress?.numero || '',
    complemento: currentAddress?.complemento || '',
    bairro: currentAddress?.bairro || '',
    cidade: currentAddress?.cidade || '',
    uf: currentAddress?.uf || '',
    cep: currentAddress?.cep || ''
  });
  const [cepBusca, setCepBusca] = useState(currentAddress?.cep || '');

  if (!isOpen) return null;

  // ========== BUSCAR CEP ========== //
  const handleBuscarCEP = async () => {
    const cepLimpo = cepBusca.replace(/\D/g, '');
    if (cepLimpo.length !== 8) {
      setErro('Digite um CEP válido (8 dígitos)');
      return;
    }

    setLoading(true);
    setErro('');

    try {
      const resultado = await consultarCEP(cepBusca);
      console.log('📦 Resultado CEP:', resultado);

      if (!resultado) {
        setErro('CEP não encontrado. Preencha manualmente.');
        setLoading(false);
        return;
      }

      const validacao = validarCidadeAtendida(resultado.cidade, resultado.uf);

      if (!validacao.atendida) {
        setErro(`❌ Infelizmente não entregamos em ${resultado.cidade}-${resultado.uf}.`);
        setLoading(false);
        return;
      }

      setEndereco({
        logradouro: resultado.logradouro || '',
        numero: '',
        complemento: '',
        bairro: resultado.bairro || '',
        cidade: resultado.cidade || '',
        uf: resultado.uf || '',
        cep: resultado.cep || cepLimpo
      });

      setErro(`✅ ${resultado.cidade}-${resultado.uf} é atendida! Complete o endereço.`);

    } catch (error) {
      setErro('Erro ao buscar CEP. Preencha manualmente.');
    } finally {
      setLoading(false);
    }
  };

  // ========== SALVAR ENDEREÇO ========== //
  const handleSalvar = () => {
    if (!endereco.cidade || !endereco.uf) {
      setErro('Preencha pelo menos a cidade e UF');
      return;
    }

    onSave(endereco);
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.7)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 3000,
      padding: '20px'
    }}
    onClick={onClose}
    >
      <div style={{
        backgroundColor: '#fff',
        borderRadius: '16px',
        maxWidth: '500px',
        width: '100%',
        maxHeight: '90vh',
        overflowY: 'auto',
        padding: '25px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
        position: 'relative'
      }}
      onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '2px solid #095400',
          paddingBottom: '15px',
          marginBottom: '20px'
        }}>
          <h3 style={{
            margin: 0,
            color: '#095400',
            fontSize: '20px',
            fontWeight: '700',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <span>📍</span> Editar Endereço
          </h3>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '24px',
              cursor: 'pointer',
              color: '#666',
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s'
            }}
            onMouseOver={(e) => {
              e.target.style.backgroundColor = '#f0f0f0';
              e.target.style.color = '#e53935';
            }}
            onMouseOut={(e) => {
              e.target.style.backgroundColor = 'transparent';
              e.target.style.color = '#666';
            }}
          >
            ×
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
          </div>
        )}

        {/* BUSCAR CEP */}
        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', fontWeight: '600', marginBottom: '5px', fontSize: '14px' }}>
            Buscar pelo CEP
          </label>
          <div style={{ display: 'flex', gap: '10px' }}>
            <input
              type="text"
              placeholder="00000-000"
              value={cepBusca}
              onChange={(e) => setCepBusca(e.target.value)}
              style={{
                flex: 1,
                padding: '12px',
                border: '1px solid #ddd',
                borderRadius: '8px',
                fontSize: '14px'
              }}
            />
            <button
              onClick={handleBuscarCEP}
              disabled={loading}
              style={{
                padding: '12px 20px',
                backgroundColor: '#095400',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: loading ? 'not-allowed' : 'pointer',
                fontWeight: '600',
                whiteSpace: 'nowrap'
              }}
            >
              {loading ? '⏳' : 'Buscar'}
            </button>
          </div>
          <p style={{ fontSize: '12px', color: '#888', marginTop: '5px' }}>
            Digite o CEP para preencher automaticamente
          </p>
        </div>

        {/* FORMULÁRIO DE ENDEREÇO */}
        <div style={{
          padding: '15px',
          backgroundColor: '#f8f9fa',
          borderRadius: '8px',
          border: '1px solid #ddd'
        }}>
          <div style={{ marginBottom: '10px' }}>
            <label style={{ display: 'block', fontWeight: '600', marginBottom: '5px', fontSize: '13px' }}>
              Logradouro *
            </label>
            <input
              type="text"
              placeholder="Rua, Av, etc"
              value={endereco.logradouro}
              onChange={(e) => setEndereco(prev => ({ ...prev, logradouro: e.target.value }))}
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '6px',
                fontSize: '14px'
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontWeight: '600', marginBottom: '5px', fontSize: '13px' }}>
                Número
              </label>
              <input
                type="text"
                placeholder="Nº"
                value={endereco.numero}
                onChange={(e) => setEndereco(prev => ({ ...prev, numero: e.target.value }))}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '6px',
                  fontSize: '14px'
                }}
              />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontWeight: '600', marginBottom: '5px', fontSize: '13px' }}>
                Complemento
              </label>
              <input
                type="text"
                placeholder="Apto, Bloco, etc"
                value={endereco.complemento}
                onChange={(e) => setEndereco(prev => ({ ...prev, complemento: e.target.value }))}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '6px',
                  fontSize: '14px'
                }}
              />
            </div>
          </div>

          <div style={{ marginBottom: '10px' }}>
            <label style={{ display: 'block', fontWeight: '600', marginBottom: '5px', fontSize: '13px' }}>
              Bairro *
            </label>
            <input
              type="text"
              placeholder="Bairro"
              value={endereco.bairro}
              onChange={(e) => setEndereco(prev => ({ ...prev, bairro: e.target.value }))}
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '6px',
                fontSize: '14px'
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <div style={{ flex: 2 }}>
              <label style={{ display: 'block', fontWeight: '600', marginBottom: '5px', fontSize: '13px' }}>
                Cidade *
              </label>
              <input
                type="text"
                placeholder="Cidade"
                value={endereco.cidade}
                onChange={(e) => setEndereco(prev => ({ ...prev, cidade: e.target.value }))}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '6px',
                  fontSize: '14px'
                }}
              />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontWeight: '600', marginBottom: '5px', fontSize: '13px' }}>
                UF *
              </label>
              <input
                type="text"
                placeholder="UF"
                value={endereco.uf}
                onChange={(e) => setEndereco(prev => ({ ...prev, uf: e.target.value.toUpperCase() }))}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '6px',
                  fontSize: '14px',
                  textTransform: 'uppercase'
                }}
                maxLength={2}
              />
            </div>
            <div style={{ flex: 1.5 }}>
              <label style={{ display: 'block', fontWeight: '600', marginBottom: '5px', fontSize: '13px' }}>
                CEP
              </label>
              <input
                type="text"
                placeholder="CEP"
                value={endereco.cep}
                onChange={(e) => setEndereco(prev => ({ ...prev, cep: e.target.value }))}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '6px',
                  fontSize: '14px'
                }}
              />
            </div>
          </div>
        </div>

        {/* BOTÕES */}
        <div style={{
          display: 'flex',
          gap: '10px',
          marginTop: '20px'
        }}>
          <button
            onClick={onClose}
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
            onClick={handleSalvar}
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
            ✅ Salvar Endereço
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditAddressModal;