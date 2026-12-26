import React from 'react';

const WarningModal = ({ isOpen, onClose, title, message, icon }) => {
  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.6)',
      backdropFilter: 'blur(4px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 3000,
      padding: '20px',
      animation: 'fadeIn 0.3s ease-out'
    }}
    onClick={onClose}
    >
      <div style={{
        backgroundColor: 'white',
        borderRadius: '16px',
        maxWidth: '480px',
        width: '100%',
        padding: '30px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
        textAlign: 'center',
        animation: 'slideUp 0.3s ease-out',
        position: 'relative'
      }}
      onClick={(e) => e.stopPropagation()}
      >
        {/* Ícone */}
        <div style={{
          fontSize: '48px',
          marginBottom: '15px'
        }}>
          {icon || '📌'}
        </div>

        {/* Título */}
        <h3 style={{
          color: '#095400',
          fontSize: '20px',
          marginBottom: '15px',
          fontWeight: '700'
        }}>
          {title || 'Atenção!'}
        </h3>

        {/* Mensagem */}
        <p style={{
          color: '#444',
          fontSize: '15px',
          lineHeight: '1.6',
          marginBottom: '25px'
        }}>
          {message}
        </p>

        {/* Botão Fechar */}
        <button
          onClick={onClose}
          style={{
            backgroundColor: '#095400',
            color: 'white',
            border: 'none',
            padding: '12px 30px',
            borderRadius: '30px',
            fontSize: '15px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s',
            boxShadow: '0 4px 12px rgba(9, 84, 0, 0.3)'
          }}
          onMouseOver={(e) => {
            e.target.style.backgroundColor = '#0a6d00';
            e.target.style.transform = 'scale(1.02)';
          }}
          onMouseOut={(e) => {
            e.target.style.backgroundColor = '#095400';
            e.target.style.transform = 'scale(1)';
          }}
        >
          ✓ Entendi
        </button>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from { 
            opacity: 0;
            transform: translateY(30px);
          }
          to { 
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
};

export default WarningModal;