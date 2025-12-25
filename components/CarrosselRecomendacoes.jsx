import { useState, useEffect, useRef } from 'react'; // ← Adicione useRef
import { supabase } from '../pages/supabaseClient';
import Image from 'next/image'; // Import do Next.js Image para otimização

const CarrosselRecomendacoes = ({ userId, titulo = "🔥 Recomendados para você", onAddToCart }) => {
  const [produtos, setProdutos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [windowWidth, setWindowWidth] = useState(0);
  const carrosselRef = useRef(null);

  // Detectar tamanho da tela
  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (userId) {
      buscarRecomendacoes();
    }
  }, [userId]);

  // Funções para navegação com setas
  const scrollLeft = () => {
    if (carrosselRef.current) {
      carrosselRef.current.scrollBy({ left: -300, behavior: 'smooth' });
    }
  };

  const scrollRight = () => {
    if (carrosselRef.current) {
      carrosselRef.current.scrollBy({ left: 300, behavior: 'smooth' });
    }
  };

  const buscarRecomendacoes = async () => {
    try {
      setCarregando(true);
      setErro(null);
      
      const response = await fetch(`/api/recomendacoes?user_id=${userId}`);
      
      if (!response.ok) {
        throw new Error(`Erro na API: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data && Array.isArray(data)) {
        setProdutos(data);
      } else {
        throw new Error('Formato de dados inválido');
      }
      
    } catch (error) {
      console.error('❌ Erro ao buscar recomendações:', error);
      setErro(error.message);
    } finally {
      setCarregando(false);
    }
  };

  const handleAddToCart = async (produto) => {
    try {
      if (userId && userId !== 'anonimo') {
        await supabase
          .from('cliques_produtos')
          .insert({
            user_id: userId,
            produto_id: produto.id,
            categoria: produto.category || 'Geral'
          });
      }

      if (onAddToCart) {
        const produtoCompativel = {
          ...produto,
          image: produto.imagem_url
        };
        onAddToCart(produtoCompativel);
      }
      
    } catch (error) {
      console.error('Erro ao registrar clique:', error);
    }
  };

  const formatarPreco = (preco) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(preco);
  };

// ========== ESTILOS RESPONSIVOS COM SETAS ==========
const isMobile = windowWidth < 768;

const styles = {
  container: {
    width: '100%',
    margin: isMobile ? '20px 0' : '40px 0',
    padding: isMobile ? '0 5px' : '0 10px',
    position: 'relative'
  },
  titulo: {
    color: '#095400', // Verde PMG
    fontSize: isMobile ? '18px' : '22px',
    fontWeight: '700',
    marginBottom: isMobile ? '15px' : '20px',
    textAlign: 'center'
  },
  carrosselContainer: {
    position: 'relative',
    width: '100%'
  },
  carrossel: {
    display: 'flex',
    gap: isMobile ? '10px' : '15px',
    overflowX: 'auto',
    padding: isMobile ? '5px' : '10px 5px',
    scrollbarWidth: 'none',
    msOverflowStyle: 'none',
    WebkitOverflowScrolling: 'touch'
  },
  produtoCard: {
    backgroundColor: '#fff', // Branco
    borderRadius: '12px',
    minWidth: isMobile ? '160px' : '200px',
    maxWidth: isMobile ? '160px' : '200px',
    flexShrink: 0,
    border: '1px solid #e0e0e0',
    boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
    transition: 'transform 0.3s, box-shadow 0.3s',
    overflow: 'hidden',
    position: 'relative'
  },
  produtoImageContainer: {
    width: '100%',
    height: isMobile ? '100px' : '120px',
    position: 'relative',
    overflow: 'hidden',
    borderBottom: '1px solid #eee'
  },
  produtoImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transition: 'transform 0.3s'
  },
  produtoInfo: {
    padding: isMobile ? '8px' : '12px'
  },
  produtoNome: {
    color: '#333', // Cinza escuro
    fontSize: isMobile ? '12px' : '14px',
    fontWeight: '600',
    marginBottom: '8px',
    lineHeight: '1.3',
    height: isMobile ? '32px' : '36px',
    overflow: 'hidden',
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical'
  },
  produtoPreco: {
    color: '#e53935', // Vermelho dos preços
    fontSize: isMobile ? '14px' : '16px',
    fontWeight: '700',
    marginBottom: isMobile ? '8px' : '10px'
  },
  addButton: {
    width: '100%',
    padding: isMobile ? '6px' : '8px',
    backgroundColor: '#095400', // Verde PMG
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    fontSize: isMobile ? '11px' : '12px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background-color 0.3s'
  },
  seta: {
    position: 'absolute',
    top: '50%',
    transform: 'translateY(-50%)',
    backgroundColor: '#095400', // Verde PMG
    color: 'white',
    border: 'none',
    borderRadius: '50%',
    width: '40px',
    height: '40px',
    fontSize: '20px',
    cursor: 'pointer',
    display: isMobile ? 'none' : 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.3s',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    zIndex: 10
  },
  setaEsquerda: {
    left: '-20px'
  },
  setaDireita: {
    right: '-20px'
  },
  loadingSkeleton: {
    display: 'flex',
    gap: isMobile ? '10px' : '15px',
    padding: isMobile ? '5px' : '10px 5px'
  },
  skeletonCard: {
    backgroundColor: '#f0f0f0',
    borderRadius: '12px',
    minWidth: isMobile ? '160px' : '200px',
    height: isMobile ? '180px' : '200px',
    flexShrink: 0,
    animation: 'pulse 2s infinite'
  },
  erroMensagem: {
    textAlign: 'center',
    color: '#666',
    padding: '15px',
    fontSize: isMobile ? '12px' : '14px'
  }
};

  if (carregando) {
    return (
      <div style={styles.container}>
        <h2 style={styles.titulo}>{titulo}</h2>
        <div style={styles.loadingSkeleton}>
          {[...Array(isMobile ? 3 : 5)].map((_, i) => (
            <div key={i} style={styles.skeletonCard}></div>
          ))}
        </div>
      </div>
    );
  }

  if (erro) {
    console.log('❌ Mostrando fallback devido a erro:', erro);
  }

  if (produtos.length === 0) {
    return null;
  }

  return (
    <div style={styles.container}>
      <h2 style={styles.titulo}>{titulo}</h2>
      
      {erro && (
        <div style={styles.erroMensagem}>
          ⚠️ Sistema de recomendações em ajuste
        </div>
      )}
      
      <div style={styles.carrosselContainer}>
        {/* Seta esquerda */}
        {!isMobile && produtos.length > 0 && (
          <button
            onClick={scrollLeft}
            style={{ ...styles.seta, ...styles.setaEsquerda }}
            onMouseEnter={(e) => {
              e.target.style.background = 'rgba(231, 76, 60, 1)';
              e.target.style.transform = 'translateY(-50%) scale(1.1)';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'rgba(231, 76, 60, 0.9)';
              e.target.style.transform = 'translateY(-50%) scale(1)';
            }}
          >
            ‹
          </button>
        )}
        
        {/* Carrossel */}
        <div 
          ref={carrosselRef}
          style={styles.carrossel} 
          className="carrossel-recomendacoes"
        >
          {produtos.map((produto) => (
            <div 
              key={produto.id} 
              style={styles.produtoCard}
              onMouseEnter={(e) => {
                if (!isMobile) {
                  e.currentTarget.style.transform = 'translateY(-5px)';
                  e.currentTarget.style.boxShadow = '0 8px 25px rgba(231, 76, 60, 0.4)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isMobile) {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 5px 20px rgba(0,0,0,0.3)';
                }
              }}
            >          
              <div style={styles.produtoImageContainer}>
                <img 
                  src={produto.imagem_url || 'https://via.placeholder.com/200x120/2c3e50/ecf0f1?text=Produto+PMG'} 
                  alt={produto.name}
                  style={styles.produtoImage}
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/200x120/2c3e50/ecf0f1?text=Produto+PMG';
                  }}
                />
              </div>
              
              <div style={styles.produtoInfo}>
                <h3 style={styles.produtoNome}>{produto.name}</h3>
                
                <p style={styles.produtoPreco}>
                  {formatarPreco(produto.price)}
                </p>
                
                <button
                  onClick={() => handleAddToCart(produto)}
                  style={styles.addButton}
                  onMouseEnter={(e) => {
                    e.target.style.background = 'linear-gradient(45deg, #c0392b, #a93226)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.background = 'linear-gradient(45deg, #e74c3c, #c0392b)';
                  }}
                >
                  🛒 {isMobile ? 'Adicionar' : 'Adicionar'}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Seta direita */}
        {!isMobile && produtos.length > 0 && (
          <button
            onClick={scrollRight}
            style={{ ...styles.seta, ...styles.setaDireita }}
            onMouseEnter={(e) => {
              e.target.style.background = 'rgba(231, 76, 60, 1)';
              e.target.style.transform = 'translateY(-50%) scale(1.1)';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'rgba(231, 76, 60, 0.9)';
              e.target.style.transform = 'translateY(-50%) scale(1)';
            }}
          >
            ›
          </button>
        )}
      </div>

      <style jsx global>{`
        .carrossel-recomendacoes::-webkit-scrollbar {
          display: none;
        }
        
        @keyframes pulse {
          0% { opacity: 0.6; }
          50% { opacity: 0.8; }
          100% { opacity: 0.6; }
        }
      `}</style>
    </div>
  );
};

export default CarrosselRecomendacoes;