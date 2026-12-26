import React from 'react';
import IntelligentSignup from './IntelligentSignup';

const IntelligentSignupModal = ({ isOpen, onClose, onSuccess }) => {
  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.7)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 2000,
      padding: '20px'
    }}>
      <div style={{
        backgroundColor: '#fff',
        borderRadius: '12px',
        maxWidth: '550px',
        width: '100%',
        maxHeight: '90vh',
        overflowY: 'auto',
        padding: '25px',
        position: 'relative',
        boxShadow: '0 10px 40px rgba(0,0,0,0.3)'
      }}>
        {/* Botão de fechar */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '12px',
            right: '15px',
            background: 'none',
            border: 'none',
            fontSize: '28px',
            cursor: 'pointer',
            color: '#666',
            zIndex: 10,
            transition: 'color 0.2s'
          }}
          onMouseOver={(e) => e.target.style.color = '#e53935'}
          onMouseOut={(e) => e.target.style.color = '#666'}
        >
          ×
        </button>

        <IntelligentSignup 
          onSuccess={onSuccess}
          onCancel={onClose}
        />
      </div>
    </div>
  );
};

export default IntelligentSignupModal;