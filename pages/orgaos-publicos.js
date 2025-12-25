import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';

const OrgaosPublicosPage = () => {
  // Implementação direta do useWindowSize
  const [windowSize, setWindowSize] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 0,
    height: typeof window !== 'undefined' ? window.innerHeight : 0,
  });

  useEffect(() => {
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const windowWidth = windowSize.width;

  // Dados do formulário
  const [formData, setFormData] = useState({
    nome: '',
    orgao: '',
    email: '',
    telefone: '',
    produtos: '',
    mensagem: ''
  });
  const [showForm, setShowForm] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Estilos dinâmicos
  const styles = {
    container: {
      maxWidth: '1200px',
      margin: '0 auto',
      padding: windowWidth > 768 ? '20px' : '10px',
      backgroundColor: '#f9f9f9'
    },
    hero: {
      background: 'linear-gradient(rgba(0,0,0,0.7), url("https://i.imgur.com/cidade.jpg")',
      backgroundSize: 'cover',
      color: '#fff',
      textAlign: 'center',
      padding: '80px 20px',
      borderRadius: '10px',
      marginBottom: '30px'
    },
    title: {
      fontSize: windowWidth > 768 ? '36px' : '28px',
      fontWeight: '700',
      marginBottom: '20px',
      color: '#095400'
    },
    card: {
      backgroundColor: '#fff',
      borderRadius: '10px',
      boxShadow: '0 5px 15px rgba(0,0,0,0.08)',
      padding: '20px',
      marginBottom: '20px'
    },
    button: {
      backgroundColor: '#095400',
      color: '#fff',
      border: 'none',
      padding: '12px 25px',
      borderRadius: '30px',
      fontSize: '16px',
      cursor: 'pointer',
      margin: '10px 0'
    },
    formInput: {
      width: '100%',
      padding: '12px',
      margin: '10px 0',
      border: '1px solid #ddd',
      borderRadius: '5px'
    }
  };

  // Produtos para órgãos públicos
  const produtos = [
    {
      id: 1,
      nome: 'Kits de Alimentação Escolar',
      descricao: 'Kits nutricionais para merenda escolar, conforme exigências do PNAE.',
      imagem: 'https://i.imgur.com/merenda.jpg'
    },
    {
      id: 2,
      nome: 'Produtos para Hospitais',
      descricao: 'Materiais hospitalares, álcool em gel, equipamentos de proteção.',
      imagem: 'https://i.imgur.com/hospital.jpg'
    },
    {
      id: 3,
      nome: 'Limpeza Pública',
      descricao: 'Produtos de limpeza para escolas, hospitais e repartições.',
      imagem: 'https://i.imgur.com/limpeza.jpg'
    }
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { error } = await supabase
        .from('contatos_governo')
        .insert([formData]);
      
      if (error) throw error;
      setSubmitSuccess(true);
    } catch (error) {
      alert('Erro ao enviar: ' + error.message);
    }
  };

  return (
    <div style={styles.container}>
      {/* Seção Hero */}
      <div style={styles.hero}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '20px' }}>Atendimento Especializado para Órgãos Públicos</h1>
        <p style={{ fontSize: '1.2rem', marginBottom: '30px' }}>
          Soluções em atacado para prefeituras, hospitais, escolas e instituições públicas
        </p>
        <button 
          onClick={() => setShowForm(true)} 
          style={styles.button}
        >
          SOLICITAR ORÇAMENTO
        </button>
      </div>

      {/* Diferenciais */}
      <div style={{ ...styles.card, textAlign: 'center' }}>
        <h2 style={styles.title}>Por que comprar conosco?</h2>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: windowWidth > 768 ? 'repeat(3, 1fr)' : '1fr', 
          gap: '20px' 
        }}>
          <div>
            <h3>✔ Nota Fiscal Eletrônica</h3>
            <p>Emitimos NF-e conforme exigências públicas</p>
          </div>
          <div>
            <h3>✔ Licitações Facilitadas</h3>
            <p>Auxiliamos na documentação para pregões</p>
          </div>
          <div>
            <h3>✔ Entrega em Todo o Brasil</h3>
            <p>Logística para órgãos municipais e estaduais</p>
          </div>
        </div>
      </div>

      {/* Catálogo */}
      <h2 style={{ ...styles.title, textAlign: 'center' }}>Produtos para Órgãos Públicos</h2>
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: windowWidth > 768 ? 'repeat(auto-fill, minmax(300px, 1fr))' : '1fr', 
        gap: '20px' 
      }}>
        {produtos.map(produto => (
          <div key={produto.id} style={styles.card}>
            <img 
              src={produto.imagem} 
              alt={produto.nome} 
              style={{ width: '100%', borderRadius: '8px', marginBottom: '15px' }}
            />
            <h3>{produto.nome}</h3>
            <p>{produto.descricao}</p>
            <button 
              onClick={() => setShowForm(true)} 
              style={{ ...styles.button, width: '100%' }}
            >
              PEDIR ORÇAMENTO
            </button>
          </div>
        ))}
      </div>

      {/* Formulário (Modal) */}
      {showForm && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.8)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{ 
            backgroundColor: '#fff', 
            padding: '30px', 
            borderRadius: '10px',
            width: windowWidth > 768 ? '600px' : '90%'
          }}>
            <h2 style={{ ...styles.title, textAlign: 'center' }}>Solicite um Orçamento</h2>
            
            {submitSuccess ? (
              <div style={{ textAlign: 'center' }}>
                <p style={{ fontSize: '18px', margin: '20px 0' }}>✅ Recebemos sua solicitação! Entraremos em contato em até 24h.</p>
                <button 
                  onClick={() => {
                    setShowForm(false);
                    setSubmitSuccess(false);
                  }}
                  style={styles.button}
                >
                  FECHAR
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <input
                  type="text"
                  name="nome"
                  placeholder="Nome do Responsável"
                  value={formData.nome}
                  onChange={handleChange}
                  style={styles.formInput}
                  required
                />
                <input
                  type="text"
                  name="orgao"
                  placeholder="Órgão Público (Ex: Prefeitura de São Paulo)"
                  value={formData.orgao}
                  onChange={handleChange}
                  style={styles.formInput}
                  required
                />
                <input
                  type="email"
                  name="email"
                  placeholder="E-mail Institucional"
                  value={formData.email}
                  onChange={handleChange}
                  style={styles.formInput}
                  required
                />
                <input
                  type="tel"
                  name="telefone"
                  placeholder="Telefone"
                  value={formData.telefone}
                  onChange={handleChange}
                  style={styles.formInput}
                  required
                />
                <textarea
                  name="produtos"
                  placeholder="Produtos de interesse (ou número do processo licitatório)"
                  value={formData.produtos}
                  onChange={handleChange}
                  style={{ ...styles.formInput, minHeight: '100px' }}
                  required
                />
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <button 
                    type="submit" 
                    style={styles.button}
                  >
                    ENVIAR SOLICITAÇÃO
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setShowForm(false)}
                    style={{ ...styles.button, backgroundColor: '#6c757d' }}
                  >
                    CANCELAR
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Seção Institucional */}
      <div style={{ ...styles.card, marginTop: '40px' }}>
        <h2 style={styles.title}>Atendimento Personalizado</h2>
        <p>Nossa equipe especializada em vendas governamentais oferece:</p>
        <ul style={{ paddingLeft: '20px', lineHeight: '1.8' }}>
          <li>Assessoria completa para licitações</li>
          <li>Emissão de Nota Fiscal Eletrônica específica para órgãos públicos</li>
          <li>Relatórios de acompanhamento de entregas</li>
          <li>Condições especiais para grandes volumes</li>
        </ul>
        <p style={{ marginTop: '15px', fontWeight: '600' }}>
          ✉️ Contato direto: <a href="mailto:gov@seusite.com.br" style={{ color: '#095400' }}>gov@seusite.com.br</a>
        </p>
      </div>
    </div>
  );
};

export default OrgaosPublicosPage;