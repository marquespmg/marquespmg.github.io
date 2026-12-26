import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useRouter } from 'next/router';
import Head from 'next/head';
// ✅ ADICIONAR O IMPORT DO HOOK
import { useProdutoIdPmg } from '../hook/useProdutoIdPmg';

const RecuperarPedidos = () => {
  const router = useRouter();
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [mensagemWhatsApp, setMensagemWhatsApp] = useState('');
  const [pedidoSelecionado, setPedidoSelecionado] = useState(null);

  // ✅ ADICIONAR O HOOK
  const { getIdPmg, loading: loadingIdPmg } = useProdutoIdPmg();

  // ==============================================
  // ✅ FUNÇÃO PARA CALCULAR VALOR CORRETO DO ITEM
  // ==============================================
  const calcularTotalItemCorreto = (item) => {
    const kgMatch = item.name.match(/(\d+\.?\d*)\s*KG/i);
    const isBox = item.name.includes('CX') || item.name.includes('cx') || item.name.toLowerCase().includes('cx');
    
    if (kgMatch && !isBox) {
      const peso = parseFloat(kgMatch[1]);
      const precoPorPeca = item.price * peso;
      const quantidade = item.quantity || 1;
      return precoPorPeca * quantidade;
    }
    
    return item.price * (item.quantity || 1);
  };

  // ==============================================
  // ✅ CALCULAR TOTAL DO PEDIDO COM DESCONTO
  // ==============================================
  const calcularTotalPedidoCorreto = (pedido) => {
    const subtotal = pedido.order_items.reduce((sum, item) => {
      return sum + calcularTotalItemCorreto(item);
    }, 0);
    
    if (pedido.cupom_applied && pedido.discount_amount) {
      return subtotal * (1 - pedido.discount_amount / 100);
    }
    
    return subtotal;
  };

  // ==============================================
  // ✅ FUNÇÃO PARA BUSCAR USUÁRIO POR ID
  // ==============================================
  const buscarUsuarioPorId = async (userId) => {
    try {
      const { data, error } = await supabase
        .from('usuarios')
        .select('id, nome, telefone, email')
        .eq('id', userId)
        .single();
      
      if (error) {
        console.log(`Usuário ${userId} não encontrado na tabela usuarios`);
        return null;
      }
      
      return data;
    } catch (error) {
      console.error(`Erro ao buscar usuário ${userId}:`, error);
      return null;
    }
  };

  // ==============================================
  // ✅ CARREGAR TODOS OS PEDIDOS COM DADOS DOS CLIENTES
  // ==============================================
  useEffect(() => {
    const carregarTodosPedidos = async () => {
      try {
        setLoading(true);
        
        // Buscar todos os pedidos
        const { data: pedidosData, error: pedidosError } = await supabase
          .from('user_orders')
          .select('*')
          .order('created_at', { ascending: false });

        if (pedidosError) throw pedidosError;
        
        if (!pedidosData || pedidosData.length === 0) {
          setPedidos([]);
          setLoading(false);
          return;
        }
        
        // Para cada pedido, buscar o usuário individualmente
        const pedidosComCliente = [];
        
        for (const pedido of pedidosData) {
          // Buscar usuário pelo ID
          const usuario = await buscarUsuarioPorId(pedido.user_id);
          
          // Verificar se order_items é string e fazer parse
          let orderItems = pedido.order_items;
          if (typeof orderItems === 'string') {
            try {
              orderItems = JSON.parse(orderItems);
            } catch (e) {
              console.error('Erro ao parsear order_items:', e);
              orderItems = [];
            }
          }
          
          pedidosComCliente.push({
            ...pedido,
            order_items: orderItems,
            cliente_nome: usuario?.nome || `Usuário não cadastrado`,
            cliente_telefone: usuario?.telefone || 'Telefone não informado',
            cliente_email: usuario?.email || 'Email não informado',
            cliente_id: pedido.user_id,
            encontrado: !!usuario
          });
          
          // Log para debug
          if (usuario) {
            console.log(`✅ Pedido ${pedido.order_number}: Usuário ${usuario.nome} encontrado`);
          } else {
            console.log(`❌ Pedido ${pedido.order_number}: Usuário ${pedido.user_id} NÃO encontrado na tabela usuarios`);
          }
        }
        
        setPedidos(pedidosComCliente);
      } catch (error) {
        console.error('Erro ao carregar pedidos:', error);
        alert('Erro ao carregar pedidos. Verifique o console para mais detalhes.');
      } finally {
        setLoading(false);
      }
    };
    
    carregarTodosPedidos();
  }, []);

  // ==============================================
  // ✅ GERAR MENSAGEM WHATSAPP (MODIFICADA COM ID PMG)
  // ==============================================
  const gerarMensagemWhatsApp = (pedido) => {
    // Formatar lista de itens - AGORA COM ID PMG
    const listaItens = pedido.order_items.map(item => {
      const quantidade = item.quantity || 1;
      // ✅ PEGA O ID PMG ATRAVÉS DO MAPA (idSite -> idPMG)
      const idPMG = getIdPmg(item.id);
      return `• (ID ${idPMG}) ${item.name} – ${quantidade} un`;
    }).join('\n');
    
    // Calcular total correto
    const totalCorreto = calcularTotalPedidoCorreto(pedido);
    
    // Formatar total em reais
    const totalFormatado = totalCorreto.toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    
    // Montar mensagem no formato solicitado
    const mensagem = `Fala pessoal da ${pedido.cliente_nome}, tudo certo? 👊

Vi aqui que vocês montaram um pedido no site, mas ele não chegou pra mim no WhatsApp — pode ter travado na hora de enviar.

Já deixei separado o que vocês pediram:

${listaItens}

💰 Total aproximado: R$ ${totalFormatado}

Se ainda precisarem, já posso dar sequência aqui pra vocês agora mesmo 👍
Só me confirmar que eu já agilizo tudo!

Pra finalizar, só preciso dos dados de entrega e confirmar se o pedido vai ser no CNPJ ou no Pessoa Fisica 👍
Se quiserem ajustar algo também, é só falar 🤝`;
    
    setMensagemWhatsApp(mensagem);
    setPedidoSelecionado(pedido);
    setMostrarModal(true);
  };

  // ==============================================
  // ✅ COPIAR MENSAGEM
  // ==============================================
  const copiarMensagem = async () => {
    try {
      await navigator.clipboard.writeText(mensagemWhatsApp);
      alert('✅ Mensagem copiada para a área de transferência!');
    } catch (err) {
      console.error('Erro ao copiar:', err);
      alert('❌ Erro ao copiar mensagem. Tente novamente.');
    }
  };

  // Formatar data
  const formatarData = (dataISO) => {
    const data = new Date(dataISO);
    return data.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Formatar número do pedido
  const formatarNumeroPedido = (orderNumber) => {
    return orderNumber;
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontSize: '18px',
        color: '#095400'
      }}>
        Carregando todos os pedidos...
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Recuperar Pedidos - PMG Atacadista</title>
        <meta name="description" content="Recuperação de pedidos - PMG Atacadista" />
      </Head>

      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '20px',
        minHeight: '100vh',
        backgroundColor: '#f9f9f9'
      }}>
        
        {/* Header */}
        <div style={{
          backgroundColor: '#095400',
          color: 'white',
          padding: '20px',
          borderRadius: '10px',
          marginBottom: '30px',
          textAlign: 'center'
        }}>
          <h1 style={{ margin: 0, fontSize: '28px' }}>🔄 Recuperar Pedidos</h1>
          <p style={{ margin: '10px 0 0', opacity: 0.9 }}>
            Gerenciar e recuperar pedidos de clientes
          </p>
        </div>

        {/* Botões */}
        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
          <button
            onClick={() => router.push('/meus-pedidos')}
            style={{
              backgroundColor: '#6c757d',
              color: 'white',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '600'
            }}
            onMouseOver={(e) => e.target.style.backgroundColor = '#5a6268'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#6c757d'}
          >
            ← Voltar para Meus Pedidos
          </button>
          
          <button
            onClick={() => router.push('/produtos')}
            style={{
              backgroundColor: '#095400',
              color: 'white',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '600'
            }}
            onMouseOver={(e) => e.target.style.backgroundColor = '#064200'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#095400'}
          >
            🏠 Ir para Produtos
          </button>
        </div>

        {/* Lista de pedidos */}
        {pedidos.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '60px 20px',
            backgroundColor: 'white',
            borderRadius: '10px',
            boxShadow: '0 2px 10px rgba(0,0,0,0.05)'
          }}>
            <div style={{ fontSize: '60px', marginBottom: '20px' }}>📭</div>
            <h2 style={{ color: '#095400', marginBottom: '10px' }}>
              Nenhum pedido encontrado
            </h2>
            <p style={{ color: '#666', marginBottom: '20px' }}>
              Não há pedidos registrados no sistema.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {pedidos.map((pedido) => {
              const totalCorreto = calcularTotalPedidoCorreto(pedido);
              
              return (
              <div
                key={pedido.id}
                style={{
                  backgroundColor: 'white',
                  borderRadius: '12px',
                  boxShadow: '0 2px 10px rgba(0,0,0,0.08)',
                  overflow: 'hidden',
                  transition: 'all 0.3s'
                }}
              >
                {/* Cabeçalho do pedido (sempre visível) */}
                <div
                  onClick={() => setExpandedOrder(expandedOrder === pedido.id ? null : pedido.id)}
                  style={{
                    padding: '20px',
                    cursor: 'pointer',
                    borderBottom: expandedOrder === pedido.id ? '2px solid #095400' : 'none',
                    backgroundColor: expandedOrder === pedido.id ? '#f8f9fa' : 'white',
                    transition: 'all 0.2s'
                  }}
                >
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '10px'
                  }}>
                    <div>
                      <h3 style={{ margin: 0, color: '#095400', fontSize: '18px' }}>
                        {formatarNumeroPedido(pedido.order_number)}
                      </h3>
                      <p style={{ margin: '5px 0 0', color: '#666', fontSize: '12px' }}>
                        {formatarData(pedido.created_at)}
                      </p>
                      {/* Dados do cliente - COM EMAIL */}
                      <div style={{ 
                        marginTop: '8px',
                        backgroundColor: pedido.encontrado ? '#e8f5e9' : '#ffebee',
                        padding: '8px 12px',
                        borderRadius: '6px',
                        display: 'inline-block'
                      }}>
                        <p style={{ 
                          margin: 0, 
                          color: pedido.encontrado ? '#095400' : '#e53935',
                          fontSize: '13px', 
                          fontWeight: '600'
                        }}>
                          👤 {pedido.cliente_nome}
                        </p>
                        <p style={{ 
                          margin: '4px 0 0', 
                          color: pedido.encontrado ? '#095400' : '#e53935',
                          fontSize: '12px'
                        }}>
                          📱 {pedido.cliente_telefone}
                        </p>
                        <p style={{ 
                          margin: '4px 0 0', 
                          color: pedido.encontrado ? '#095400' : '#e53935',
                          fontSize: '12px'
                        }}>
                          ✉️ {pedido.cliente_email}
                        </p>
                      </div>
                    </div>
                    
                    <div style={{ textAlign: 'right' }}>
                      <p style={{
                        margin: 0,
                        fontSize: '20px',
                        fontWeight: 'bold',
                        color: '#e53935'
                      }}>
                        R$ {totalCorreto.toFixed(2)}
                      </p>
                      {pedido.cupom_applied && (
                        <p style={{
                          margin: '5px 0 0',
                          fontSize: '12px',
                          color: '#27AE60'
                        }}>
                          🏷️ {pedido.cupom_applied} - {pedido.discount_amount}% OFF
                        </p>
                      )}
                    </div>
                    
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <span style={{
                        backgroundColor: '#095400',
                        color: 'white',
                        padding: '4px 12px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: '600'
                      }}>
                        {pedido.status === 'completed' ? '✅ Concluído' : '📝 Pendente'}
                      </span>
                      
                      <span style={{
                        fontSize: '20px',
                        transform: expandedOrder === pedido.id ? 'rotate(180deg)' : 'rotate(0)',
                        transition: 'transform 0.3s',
                        color: '#095400'
                      }}>
                        ▼
                      </span>
                    </div>
                  </div>
                </div>

                {/* Detalhes do pedido (expansível) */}
                {expandedOrder === pedido.id && (
                  <div style={{ padding: '20px', borderTop: '1px solid #eee' }}>
                    {/* Forma de pagamento */}
                    <div style={{
                      padding: '10px',
                      backgroundColor: '#f0f8f0',
                      borderRadius: '8px',
                      marginBottom: '20px'
                    }}>
                      <strong>💳 Pagamento:</strong> {pedido.payment_method}
                    </div>

                    {/* Lista de produtos - AGORA COM ID PMG */}
                    <h4 style={{ margin: '0 0 15px 0', color: '#333' }}>🛍️ Produtos:</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {pedido.order_items.map((item, idx) => {
                        const totalItemCorreto = calcularTotalItemCorreto(item);
                        const kgMatch = item.name.match(/(\d+\.?\d*)\s*KG/i);
                        const isBox = item.name.includes('CX') || item.name.includes('cx') || item.name.toLowerCase().includes('cx');
                        const isKgProduct = kgMatch && !isBox;
                        // ✅ PEGA O ID PMG
                        const idPMG = getIdPmg(item.id);
                        
                        return (
                          <div
                            key={idx}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '15px',
                              padding: '10px',
                              borderBottom: '1px solid #f0f0f0'
                            }}
                          >
                            <img
                              src={item.image}
                              alt={item.name}
                              style={{
                                width: '60px',
                                height: '60px',
                                objectFit: 'cover',
                                borderRadius: '8px'
                              }}
                            />
                            <div style={{ flex: 1 }}>
                              <p style={{ margin: 0, fontWeight: '600', fontSize: '14px' }}>
                                (ID {idPMG}) ${item.name}
                              </p>
                              <p style={{ margin: '5px 0 0', color: '#666', fontSize: '12px' }}>
                                Quantidade: ${item.quantity || 1}x
                                {isKgProduct && (
                                  <span style={{ marginLeft: '8px', color: '#095400' }}>
                                    (${kgMatch[1]}KG cada)
                                  </span>
                                )}
                              </p>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                              <p style={{ margin: 0, fontWeight: 'bold', color: '#e53935' }}>
                                R$ ${totalItemCorreto.toFixed(2)}
                              </p>
                              {pedido.cupom_applied && (
                                <p style={{ margin: '2px 0 0', fontSize: '10px', color: '#27AE60' }}>
                                  com desconto: R$ ${(totalItemCorreto * (1 - pedido.discount_amount / 100)).toFixed(2)}
                                </p>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Resumo com desconto */}
                    {pedido.cupom_applied && (
                      <div style={{
                        marginTop: '15px',
                        padding: '10px',
                        backgroundColor: '#f8f9fa',
                        borderRadius: '8px',
                        borderLeft: '3px solid #27AE60'
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                          <span>Subtotal:</span>
                          <span>R$ ${(pedido.order_items.reduce((sum, item) => sum + calcularTotalItemCorreto(item), 0)).toFixed(2)}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#27AE60' }}>
                          <span>Desconto (${pedido.discount_amount}%):</span>
                          <span>- R$ ${(pedido.order_items.reduce((sum, item) => sum + calcularTotalItemCorreto(item), 0) * (pedido.discount_amount / 100)).toFixed(2)}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', marginTop: '8px', paddingTop: '8px', borderTop: '1px solid #ddd' }}>
                          <span>TOTAL:</span>
                          <span style={{ color: '#e53935' }}>R$ ${calcularTotalPedidoCorreto(pedido).toFixed(2)}</span>
                        </div>
                      </div>
                    )}

                    {/* Botão Gerar Mensagem WhatsApp */}
                    <button
                      onClick={() => gerarMensagemWhatsApp(pedido)}
                      style={{
                        width: '100%',
                        marginTop: '20px',
                        padding: '12px',
                        backgroundColor: '#25D366',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        fontWeight: '600',
                        fontSize: '16px',
                        cursor: 'pointer',
                        transition: 'all 0.3s'
                      }}
                      onMouseOver={(e) => e.target.style.backgroundColor = '#128C7E'}
                      onMouseOut={(e) => e.target.style.backgroundColor = '#25D366'}
                    >
                      📱 Gerar Mensagem WhatsApp
                    </button>
                  </div>
                )}
              </div>
            )})}
          </div>
        )}
      </div>

      {/* MODAL WHATSAPP */}
      {mostrarModal && (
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
          zIndex: 1000,
          padding: '20px'
        }} onClick={() => setMostrarModal(false)}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            maxWidth: '600px',
            width: '100%',
            maxHeight: '80vh',
            overflow: 'auto',
            boxShadow: '0 10px 40px rgba(0,0,0,0.2)'
          }} onClick={(e) => e.stopPropagation()}>
            
            {/* Header do Modal */}
            <div style={{
              backgroundColor: '#25D366',
              color: 'white',
              padding: '20px',
              borderRadius: '12px 12px 0 0',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h3 style={{ margin: 0 }}>📱 Mensagem WhatsApp</h3>
              <button
                onClick={() => setMostrarModal(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'white',
                  fontSize: '24px',
                  cursor: 'pointer',
                  fontWeight: 'bold'
                }}
              >
                ✕
              </button>
            </div>
            
            {/* Conteúdo do Modal */}
            <div style={{ padding: '20px' }}>
              <div style={{ 
                marginBottom: '20px', 
                padding: '12px',
                backgroundColor: '#f5f5f5',
                borderRadius: '8px'
              }}>
                <p style={{ marginBottom: '8px', color: '#333' }}>
                  <strong>👤 Cliente:</strong> {pedidoSelecionado?.cliente_nome}
                </p>
                <p style={{ marginBottom: '8px', color: '#333' }}>
                  <strong>📱 Telefone:</strong> {pedidoSelecionado?.cliente_telefone}
                </p>
                <p style={{ marginBottom: 0, color: '#333' }}>
                  <strong>✉️ Email:</strong> {pedidoSelecionado?.cliente_email}
                </p>
              </div>
              
              <label style={{ fontWeight: '600', marginBottom: '10px', display: 'block' }}>
                Mensagem gerada:
              </label>
              <textarea
                value={mensagemWhatsApp}
                readOnly
                rows={15}
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontFamily: 'monospace',
                  resize: 'vertical',
                  marginBottom: '20px'
                }}
              />
              
              <button
                onClick={copiarMensagem}
                style={{
                  width: '100%',
                  padding: '12px',
                  backgroundColor: '#095400',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: '600',
                  fontSize: '16px',
                  cursor: 'pointer',
                  transition: 'all 0.3s'
                }}
                onMouseOver={(e) => e.target.style.backgroundColor = '#064200'}
                onMouseOut={(e) => e.target.style.backgroundColor = '#095400'}
              >
                📋 Copiar Mensagem
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default RecuperarPedidos;