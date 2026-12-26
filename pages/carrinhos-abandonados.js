// pages/carrinhos-abandonados.js
import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import Head from 'next/head';
import { useProdutoIdPmg } from '../hook/useProdutoIdPmg';

const CarrinhosAbandonados = () => {
  const [carrinhos, setCarrinhos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedCart, setExpandedCart] = useState(null);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [mensagemWhatsApp, setMensagemWhatsApp] = useState('');
  const [carrinhoSelecionado, setCarrinhoSelecionado] = useState(null);
  const [filtro, setFiltro] = useState('alvo_700');
  const [erro, setErro] = useState(null);
  const [copiado, setCopiado] = useState(null);

  const { getIdPmg } = useProdutoIdPmg();

  // ==============================================
  // ✅ CALCULAR TOTAL DO ITEM CORRETAMENTE
  // ==============================================
  const calcularTotalItem = (item) => {
    if (!item) return 0;
    
    const nome = item.name || item.nome || '';
    const preco = item.price || 0;
    const quantidade = item.quantity || 1;
    
    const kgMatch = nome.match(/(\d+\.?\d*)\s*KG/i);
    const isBox = nome.includes('CX') || nome.includes('cx') || nome.toLowerCase().includes('cx');
    
    if (kgMatch && !isBox) {
      const peso = parseFloat(kgMatch[1]);
      return preco * peso * quantidade;
    }
    
    if (isBox) {
      return preco * quantidade;
    }
    
    return preco * quantidade;
  };

  // ==============================================
  // ✅ CALCULAR TOTAL DO CARRINHO
  // ==============================================
  const calcularTotalCarrinho = (cartItems) => {
    if (!cartItems || cartItems.length === 0) return 0;
    return cartItems.reduce((sum, item) => sum + calcularTotalItem(item), 0);
  };

  // ==============================================
  // ✅ FORMATAR ITEM PARA MENSAGEM
  // ==============================================
  const formatarItemParaMensagem = (item) => {
    const nome = item.name || item.nome || 'Produto';
    const preco = item.price || 0;
    const quantidade = item.quantity || 1;
    const idPMG = getIdPmg(item.id);
    
    const kgMatch = nome.match(/(\d+\.?\d*)\s*KG/i);
    const isBox = nome.includes('CX') || nome.includes('cx') || nome.toLowerCase().includes('cx');
    
    let descricao = '';
    let valorTotal = 0;
    
    if (kgMatch && !isBox) {
      const peso = parseFloat(kgMatch[1]);
      const totalItem = preco * peso * quantidade;
      valorTotal = totalItem;
      descricao = `${nome} – ${quantidade}x (${peso}KG cada) – R$ ${(preco * peso).toFixed(2)}/unidade`;
    } else {
      valorTotal = preco * quantidade;
      descricao = `${nome} – ${quantidade}x – R$ ${(preco * quantidade).toFixed(2)}`;
    }
    
    return {
      idPMG,
      descricao,
      valorTotal,
      texto: `• (ID ${idPMG}) ${descricao}`
    };
  };

  // ==============================================
  // 📝 GERAR MENSAGEM WHATSAPP - VERSÃO SIMPLIFICADA
  // ==============================================
  const gerarMensagemWhatsApp = (carrinho) => {
    const itensFormatados = carrinho.cart_items.map(item => {
      const { texto } = formatarItemParaMensagem(item);
      return texto;
    }).join('\n');
    
    const total = carrinho.total;
    const totalComFrete = total + 50;
    
    const mensagem = `📢 *ASSUNTO: Ei, voltei aqui estamos com saudades! PMG Atacadista*

Olá ${carrinho.cliente_nome}! 👋

Aqui é da Marques Vendas PMG, vi que você montou um carrinho no nosso site com produtos de alta qualidade, mas não finalizou o pedido.

📦 SEUS PRODUTOS:
${itensFormatados}

💰 TOTAL DO CARRINHO: R$ ${total.toFixed(2)}

🔥 NOVIDADE! Agora você pode finalizar seu pedido com frete de apenas R$ 50,00!

✅ Total com frete: R$ ${totalComFrete.toFixed(2)}
✅ Pedido mínimo para essa opção: R$ 700,00
✅ Entrega rápida e segura

🎯 SEU CARRINHO JÁ ESTÁ QUALIFICADO PARA ESSA OPÇÃO!

🤝 Vamos finalizar agora mesmo?
É simples e rápido! Clique no link abaixo e conclua seu pedido:

🔗 https://marquesvendaspmg.com.br/produtos

⚠️ IMPORTANTE: Os produtos do seu carrinho estão reservados, mas podem esgotar a qualquer momento.

💰 Formas de pagamento: Dinheiro, Cartão de Débito ou Crédito (pague no ato da entrega)

📞 Dúvidas? Me chama no WhatsApp que eu te ajudo!

Aguardamos seu pedido! 🙌

Marques Vendas PMG
WhatsApp: (11) 91357-2902`;

    setMensagemWhatsApp(mensagem);
    setCarrinhoSelecionado(carrinho);
    setMostrarModal(true);
  };

  // ==============================================
  // 📋 COPIAR MENSAGEM
  // ==============================================
  const copiarMensagem = async () => {
    try {
      await navigator.clipboard.writeText(mensagemWhatsApp);
      setCopiado('mensagem');
      alert('✅ Mensagem copiada!');
      setTimeout(() => setCopiado(null), 3000);
    } catch (err) {
      alert('❌ Erro ao copiar.');
    }
  };

  // ==============================================
  // 📋 COPIAR EMAIL
  // ==============================================
  const copiarEmail = async (email) => {
    try {
      await navigator.clipboard.writeText(email);
      setCopiado(email);
      alert(`✅ Email ${email} copiado!`);
      setTimeout(() => setCopiado(null), 3000);
    } catch (err) {
      alert(`📧 Email: ${email}`);
    }
  };

  // ==============================================
  // 📋 COPIAR CONTATO
  // ==============================================
  const copiarContato = (carrinho) => {
    const texto = `${carrinho.cliente_nome} - ${carrinho.cliente_telefone} - ${carrinho.cliente_email}`;
    navigator.clipboard.writeText(texto);
    setCopiado('contato');
    alert('✅ Contato copiado!');
    setTimeout(() => setCopiado(null), 3000);
  };

  // ==============================================
  // ✅ MARCAR COMO CONTATADO
  // ==============================================
  const marcarContatado = async (userId) => {
    try {
      const { error } = await supabase
        .from('user_carts')
        .update({ last_email_sent: new Date().toISOString() })
        .eq('user_id', userId);
      
      if (error) throw error;
      
      setCarrinhos(prev => prev.map(item => 
        item.user_id === userId 
          ? { ...item, last_email_sent: new Date().toISOString() }
          : item
      ));
      
      alert('✅ Marcado como contatado!');
    } catch (error) {
      console.error('❌ Erro:', error);
      alert('❌ Erro ao marcar.');
    }
  };

  // ==============================================
  // 📊 FORMATAR DATA
  // ==============================================
  const formatarData = (dataISO) => {
    if (!dataISO) return 'Data desconhecida';
    const data = new Date(dataISO);
    return data.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // ==============================================
  // 📊 CALCULAR TEMPO DESDE QUE MONTARAM
  // ==============================================
  const calcularTempoDesde = (dataISO) => {
    if (!dataISO) return '';
    const agora = new Date();
    const data = new Date(dataISO);
    const diffMs = agora - data;
    const diffMin = Math.floor(diffMs / 60000);
    const diffHoras = Math.floor(diffMin / 60);
    const diffDias = Math.floor(diffHoras / 24);
    
    if (diffDias > 0) {
      return `${diffDias} dia${diffDias > 1 ? 's' : ''} atrás`;
    }
    if (diffHoras > 0) {
      return `${diffHoras} hora${diffHoras > 1 ? 's' : ''} atrás`;
    }
    return `${diffMin} minuto${diffMin > 1 ? 's' : ''} atrás`;
  };

  // ==============================================
  // 📊 CARREGAR CARRINHOS - TODOS OS DADOS
  // ==============================================
  useEffect(() => {
    const carregarCarrinhos = async () => {
      try {
        setLoading(true);
        setErro(null);
        
        console.log('🔍 Buscando TODOS os carrinhos...');
        
        const { data, error } = await supabase
          .from('user_carts')
          .select(`
            user_id,
            cart_items,
            updated_at,
            last_email_sent,
            usuarios:user_id (
              nome,
              email,
              telefone
            )
          `)
          .order('updated_at', { ascending: false });
        
        if (error) {
          console.error('❌ Erro:', error);
          setErro(`Erro: ${error.message}`);
          setLoading(false);
          return;
        }
        
        console.log('📊 Dados:', data?.length || 0);
        
        if (!data || data.length === 0) {
          setCarrinhos([]);
          setLoading(false);
          return;
        }
        
        const formatted = data.map(item => {
          const cartItems = typeof item.cart_items === 'string' 
            ? JSON.parse(item.cart_items) 
            : item.cart_items || [];
          
          const usuario = item.usuarios || {};
          const total = calcularTotalCarrinho(cartItems);
          const falta = 900 - total;
          const totalComFrete = total + 50;
          
          return {
            user_id: item.user_id,
            cart_items: cartItems,
            updated_at: item.updated_at,
            last_email_sent: item.last_email_sent,
            cliente_nome: usuario.nome || 'Cliente não cadastrado',
            cliente_email: usuario.email || 'Email não informado',
            cliente_telefone: usuario.telefone || 'Telefone não informado',
            encontrado: !!usuario.nome,
            total: total,
            falta: falta,
            totalComFrete: totalComFrete,
            qtd_itens: cartItems.length,
            abaixo_900: total < 900,
            acima_700: total >= 700 && total < 900,
            data_formatada: formatarData(item.updated_at),
            tempo_desde: calcularTempoDesde(item.updated_at)
          };
        });
        
        setCarrinhos(formatted);
        console.log('✅ Carrinhos carregados:', formatted.length);
        
      } catch (error) {
        console.error('❌ Erro:', error);
        setErro(`Erro: ${error.message}`);
      } finally {
        setLoading(false);
      }
    };
    
    carregarCarrinhos();
  }, []);

  // ==============================================
  // 📊 FILTROS
  // ==============================================
  const carrinhosFiltrados = carrinhos.filter(item => {
    if (filtro === 'alvo_700') return item.total >= 700 && item.total < 900 && !item.last_email_sent;
    if (filtro === 'acima_700') return item.total >= 700 && item.total < 900;
    if (filtro === 'abaixo_900') return item.total < 900;
    if (filtro === 'todos') return true;
    if (filtro === 'pendentes') return !item.last_email_sent && item.total < 900;
    if (filtro === 'contatados') return !!item.last_email_sent && item.total < 900;
    if (filtro === 'falta_pouco') return item.falta > 0 && item.falta <= 150 && item.total < 900;
    return true;
  });

  // ==============================================
  // 📊 ESTATÍSTICAS
  // ==============================================
  const todos = carrinhos.length;
  const abaixo900 = carrinhos.filter(i => i.total < 900).length;
  const acima700 = carrinhos.filter(i => i.total >= 700 && i.total < 900).length;
  const pendentes = carrinhos.filter(i => !i.last_email_sent && i.total < 900).length;
  const contatados = carrinhos.filter(i => !!i.last_email_sent && i.total < 900).length;
  const faltaPouco = carrinhos.filter(i => i.falta > 0 && i.falta <= 150 && i.total < 900).length;
  const alvo700 = carrinhos.filter(i => i.total >= 700 && i.total < 900 && !i.last_email_sent).length;
  const valorTotalAlvo = carrinhos.filter(i => i.total >= 700 && i.total < 900).reduce((sum, i) => sum + i.total, 0);

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p style={styles.loadingText}>Carregando carrinhos abandonados...</p>
        <p style={styles.loadingSubtext}>Buscando TODOS os carrinhos • Foco em R$ 700 a R$ 899</p>
      </div>
    );
  }

  if (erro) {
    return (
      <div style={styles.errorContainer}>
        <span style={styles.errorIcon}>❌</span>
        <h2 style={styles.errorTitle}>Ops! Algo deu errado</h2>
        <p style={styles.errorMessage}>{erro}</p>
        <button onClick={() => window.location.reload()} style={styles.retryButton}>
          🔄 Tentar novamente
        </button>
        <p style={styles.errorHelp}>
          Verifique se você está logado com <strong>central.cuidarbem@gmail.com</strong>
        </p>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Carrinhos Abandonados - PMG</title>
      </Head>

      <div style={styles.container}>
        
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.headerIcon}>🛒</div>
          <h1 style={styles.headerTitle}>Carrinhos Abandonados</h1>
          <p style={styles.headerSubtitle}>Recupere vendas perdidas com mensagens persuasivas</p>
          <div style={styles.headerStats}>
            <span style={styles.headerStat}>
              🎯 Alvo 700-899: <strong>{alvo700}</strong>
            </span>
            <span style={styles.headerStat}>
              ⬇️ Abaixo 900: <strong>{abaixo900}</strong>
            </span>
            <span style={styles.headerStat}>
              R$ <strong>{valorTotalAlvo.toFixed(2)}</strong> em alvos
            </span>
            <span style={styles.headerStat}>
              📊 Total: <strong>{todos}</strong>
            </span>
          </div>
        </div>

        {/* Estatísticas */}
        <div style={styles.statsGrid}>
          <div style={{...styles.statCard, borderLeft: '4px solid #e74c3c', background: '#fff5f5'}}>
            <span style={{...styles.statNumber, color: '#e74c3c'}}>{alvo700}</span>
            <span style={styles.statLabel}>🎯 ALVO 700-899</span>
            <span style={styles.statBadge}>Prioridade</span>
          </div>
          <div style={{...styles.statCard, borderLeft: '4px solid #F39C12'}}>
            <span style={styles.statNumber}>{faltaPouco}</span>
            <span style={styles.statLabel}>🔥 Falta até R$ 150</span>
          </div>
          <div style={{...styles.statCard, borderLeft: '4px solid #FF6B6B'}}>
            <span style={styles.statNumber}>{pendentes}</span>
            <span style={styles.statLabel}>⏳ Pendentes</span>
          </div>
          <div style={{...styles.statCard, borderLeft: '4px solid #2ECC71'}}>
            <span style={styles.statNumber}>{contatados}</span>
            <span style={styles.statLabel}>✅ Contatados</span>
          </div>
          <div style={{...styles.statCard, borderLeft: '4px solid #6c757d'}}>
            <span style={styles.statNumber}>{todos - abaixo900}</span>
            <span style={styles.statLabel}>🎉 Já atingiram mínimo</span>
          </div>
        </div>

        {/* Filtros */}
        <div style={styles.actionsBar}>
          <div style={styles.filterGroup}>
            <button
              onClick={() => setFiltro('alvo_700')}
              style={{
                ...styles.filterButton,
                background: filtro === 'alvo_700' ? '#e74c3c' : '#e9ecef',
                color: filtro === 'alvo_700' ? 'white' : '#333',
                fontWeight: filtro === 'alvo_700' ? 'bold' : 'normal',
                boxShadow: filtro === 'alvo_700' ? '0 4px 12px rgba(231, 76, 60, 0.3)' : 'none'
              }}
            >
              🎯 ALVO 700-899 ({alvo700})
            </button>
            <button
              onClick={() => setFiltro('acima_700')}
              style={{
                ...styles.filterButton,
                background: filtro === 'acima_700' ? '#F39C12' : '#e9ecef',
                color: filtro === 'acima_700' ? 'white' : '#333'
              }}
            >
              ⬆️ 700 a 899 ({acima700})
            </button>
            <button
              onClick={() => setFiltro('falta_pouco')}
              style={{
                ...styles.filterButton,
                background: filtro === 'falta_pouco' ? '#FF6B6B' : '#e9ecef',
                color: filtro === 'falta_pouco' ? 'white' : '#333'
              }}
            >
              🔥 Falta até 150 ({faltaPouco})
            </button>
            <button
              onClick={() => setFiltro('abaixo_900')}
              style={{
                ...styles.filterButton,
                background: filtro === 'abaixo_900' ? '#095400' : '#e9ecef',
                color: filtro === 'abaixo_900' ? 'white' : '#333'
              }}
            >
              ⬇️ Abaixo 900 ({abaixo900})
            </button>
            <button
              onClick={() => setFiltro('todos')}
              style={{
                ...styles.filterButton,
                background: filtro === 'todos' ? '#6c757d' : '#e9ecef',
                color: filtro === 'todos' ? 'white' : '#333'
              }}
            >
              📊 Todos ({todos})
            </button>
          </div>
          <button onClick={() => window.location.reload()} style={styles.refreshButton}>
            🔄 Atualizar
          </button>
        </div>

        {/* Lista */}
        {carrinhosFiltrados.length === 0 ? (
          <div style={styles.emptyState}>
            <span style={styles.emptyIcon}>🎯</span>
            <h2 style={styles.emptyTitle}>Nenhum carrinho no alvo</h2>
            <p style={styles.emptyText}>Nenhum carrinho com valor entre R$ 700 e R$ 899,99 encontrado.</p>
            <p style={styles.emptySubtext}>Tente outros filtros ou aguarde novos carrinhos.</p>
          </div>
        ) : (
          <div style={styles.cardsContainer}>
            {carrinhosFiltrados.map((carrinho) => {
              const falta = carrinho.falta;
              const totalComFrete = carrinho.total + 50;
              const isAlvo = carrinho.total >= 700 && carrinho.total < 900;
              
              let corFalta = '#6c757d';
              let labelFalta = '';
              
              if (carrinho.total >= 700) {
                corFalta = '#e74c3c';
                labelFalta = `🎯 Alvo! + R$ 50 frete = R$ ${totalComFrete.toFixed(2)}`;
              } else if (falta <= 150) {
                corFalta = '#F39C12';
                labelFalta = `🔥 Falta R$ ${falta.toFixed(2)}`;
              } else {
                corFalta = '#6c757d';
                labelFalta = `Falta R$ ${falta.toFixed(2)}`;
              }
              
              let corData = '#6c757d';
              if (carrinho.tempo_desde?.includes('hora') && !carrinho.tempo_desde?.includes('dia')) {
                corData = '#27AE60';
              } else if (carrinho.tempo_desde?.includes('dia') && carrinho.tempo_desde?.includes('1 dia')) {
                corData = '#F39C12';
              } else if (carrinho.tempo_desde?.includes('dia')) {
                corData = '#e74c3c';
              }
              
              return (
                <div
                  key={carrinho.user_id}
                  style={{
                    ...styles.card,
                    borderLeft: isAlvo && !carrinho.last_email_sent 
                      ? '4px solid #e74c3c' 
                      : !carrinho.encontrado 
                        ? '4px solid #6c757d' 
                        : '4px solid #095400',
                    background: isAlvo && !carrinho.last_email_sent ? '#fff5f5' : 'white'
                  }}
                >
                  {/* Cabeçalho */}
                  <div
                    onClick={() => setExpandedCart(expandedCart === carrinho.user_id ? null : carrinho.user_id)}
                    style={styles.cardHeader}
                  >
                    <div style={styles.cardHeaderLeft}>
                      <div>
                        <h3 style={styles.clienteNome}>
                          {carrinho.cliente_nome}
                          {isAlvo && !carrinho.last_email_sent && (
                            <span style={styles.alvoBadge}>🎯 ALVO</span>
                          )}
                          {!carrinho.encontrado && (
                            <span style={styles.semCadastroBadge}>⚠️ Sem cadastro</span>
                          )}
                        </h3>
                        <p style={styles.clienteInfo}>
                          <span style={styles.clienteIcon}>📱</span> {carrinho.cliente_telefone} • 
                          <span style={styles.clienteIcon}>✉️</span> {carrinho.cliente_email}
                        </p>
                      </div>
                      {carrinho.last_email_sent && (
                        <span style={styles.contatadoBadge}>✅ Contatado</span>
                      )}
                    </div>
                    
                    <div style={styles.cardHeaderRight}>
                      <div style={styles.valoresContainer}>
                        <p style={{
                          ...styles.totalValor,
                          color: isAlvo ? '#e74c3c' : '#e53935',
                          fontSize: isAlvo ? '22px' : '18px'
                        }}>
                          R$ {carrinho.total.toFixed(2)}
                        </p>
                        <p style={{
                          ...styles.faltaValor,
                          color: corFalta,
                          fontWeight: isAlvo ? 'bold' : 'normal'
                        }}>
                          {labelFalta}
                        </p>
                        {isAlvo && (
                          <p style={styles.freteBadge}>
                            + R$ 50 frete = R$ {totalComFrete.toFixed(2)} ✅
                          </p>
                        )}
                        <p style={{
                          ...styles.dataTempo,
                          color: corData
                        }}>
                          🕐 {carrinho.tempo_desde} • {carrinho.data_formatada}
                        </p>
                      </div>
                      <span style={styles.expandIcon}>
                        {expandedCart === carrinho.user_id ? '▲' : '▼'}
                      </span>
                    </div>
                  </div>

                  {/* Detalhes */}
                  {expandedCart === carrinho.user_id && (
                    <div style={styles.cardBody}>
                      <h4 style={styles.produtosTitle}>📦 Produtos no carrinho:</h4>
                      <div style={styles.produtosList}>
                        {carrinho.cart_items.map((item, idx) => {
                          const idPMG = getIdPmg(item.id);
                          const nome = item.name || item.nome || 'Produto';
                          const preco = item.price || 0;
                          const quantidade = item.quantity || 1;
                          
                          const kgMatch = nome.match(/(\d+\.?\d*)\s*KG/i);
                          const isBox = nome.includes('CX') || nome.includes('cx') || nome.toLowerCase().includes('cx');
                          
                          let descricao = '';
                          let valorTotal = 0;
                          
                          if (kgMatch && !isBox) {
                            const peso = parseFloat(kgMatch[1]);
                            valorTotal = preco * peso * quantidade;
                            descricao = `${nome} – ${quantidade}x (${peso}KG cada)`;
                          } else {
                            valorTotal = preco * quantidade;
                            descricao = `${nome} – ${quantidade}x`;
                          }
                          
                          return (
                            <div key={idx} style={styles.produtoItem}>
                              <span style={styles.produtoNome}>(ID {idPMG}) {descricao}</span>
                              <span style={styles.produtoPreco}>R$ {valorTotal.toFixed(2)}</span>
                            </div>
                          );
                        })}
                      </div>

                      <div style={styles.resumoContainer}>
                        <div style={styles.resumoLinha}>
                          <span>Subtotal:</span>
                          <span>R$ {carrinho.total.toFixed(2)}</span>
                        </div>
                        <div style={styles.resumoLinha}>
                          <span>Valor mínimo (frete grátis):</span>
                          <span>R$ 900,00</span>
                        </div>
                        <div style={styles.resumoLinha}>
                          <span>Opção frete R$ 50:</span>
                          <span>R$ {(carrinho.total + 50).toFixed(2)}</span>
                        </div>
                        <div style={styles.resumoTotal}>
                          <span>{isAlvo ? '🎯 ALVO!' : '⚠️ Falta:'}</span>
                          <span style={{ color: isAlvo ? '#e74c3c' : '#e74c3c' }}>
                            {isAlvo 
                              ? `R$ ${carrinho.total.toFixed(2)} + R$ 50 frete = R$ ${(carrinho.total + 50).toFixed(2)} ✅` 
                              : `R$ ${carrinho.falta.toFixed(2)}`
                            }
                          </span>
                        </div>
                      </div>

                      <div style={styles.botoesContainer}>
                        <button 
                          onClick={() => copiarContato(carrinho)} 
                          style={styles.botaoContato}
                          onMouseOver={(e) => e.target.style.background = '#5a6268'}
                          onMouseOut={(e) => e.target.style.background = '#6c757d'}
                        >
                          📋 Contato
                        </button>
                        <button 
                          onClick={() => copiarEmail(carrinho.cliente_email)} 
                          style={styles.botaoEmail}
                          onMouseOver={(e) => e.target.style.background = '#138496'}
                          onMouseOut={(e) => e.target.style.background = '#17a2b8'}
                        >
                          📧 Email
                        </button>
                        {!carrinho.last_email_sent && carrinho.encontrado && (
                          <button 
                            onClick={() => marcarContatado(carrinho.user_id)} 
                            style={styles.botaoMarcar}
                            onMouseOver={(e) => e.target.style.background = '#1e7e34'}
                            onMouseOut={(e) => e.target.style.background = '#27AE60'}
                          >
                            ✅ Marcar
                          </button>
                        )}
                        <button 
                          onClick={() => gerarMensagemWhatsApp(carrinho)} 
                          style={styles.botaoWhatsApp}
                          onMouseOver={(e) => e.target.style.background = '#128C7E'}
                          onMouseOut={(e) => e.target.style.background = '#25D366'}
                        >
                          📱 Mensagem
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal WhatsApp */}
      {mostrarModal && carrinhoSelecionado && (
        <div style={styles.modalOverlay} onClick={() => setMostrarModal(false)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <div style={styles.modalHeaderLeft}>
                <span style={styles.modalHeaderIcon}>📱</span>
                <div>
                  <h3 style={styles.modalTitle}>Mensagem WhatsApp</h3>
                  <p style={styles.modalSubtitle}>
                    {carrinhoSelecionado.cliente_nome} • {carrinhoSelecionado.cliente_telefone}
                  </p>
                </div>
              </div>
              <button onClick={() => setMostrarModal(false)} style={styles.modalCloseBtn}>✕</button>
            </div>
            
            <div style={styles.modalBody}>
              <div style={styles.modalInfo}>
                <div style={styles.modalInfoRow}>
                  <span style={styles.modalInfoLabel}>👤 Cliente:</span>
                  <span style={styles.modalInfoValue}>{carrinhoSelecionado.cliente_nome}</span>
                </div>
                <div style={styles.modalInfoRow}>
                  <span style={styles.modalInfoLabel}>📱 Telefone:</span>
                  <span style={styles.modalInfoValue}>{carrinhoSelecionado.cliente_telefone}</span>
                </div>
                <div style={styles.modalInfoRow}>
                  <span style={styles.modalInfoLabel}>✉️ Email:</span>
                  <span style={styles.modalInfoValue}>{carrinhoSelecionado.cliente_email}</span>
                </div>
                <div style={styles.modalInfoRow}>
                  <span style={styles.modalInfoLabel}>💰 Total:</span>
                  <span style={styles.modalInfoValue}>R$ {carrinhoSelecionado.total.toFixed(2)}</span>
                </div>
                <div style={styles.modalInfoRow}>
                  <span style={styles.modalInfoLabel}>🚚 Com frete R$ 50:</span>
                  <span style={{...styles.modalInfoValue, color: '#e74c3c', fontWeight: 'bold'}}>
                    R$ {(carrinhoSelecionado.total + 50).toFixed(2)}
                  </span>
                </div>
                <div style={styles.modalInfoRow}>
                  <span style={styles.modalInfoLabel}>📅 Data:</span>
                  <span style={styles.modalInfoValue}>
                    {carrinhoSelecionado.data_formatada} ({carrinhoSelecionado.tempo_desde})
                  </span>
                </div>
                {carrinhoSelecionado.total >= 700 && (
                  <div style={styles.modalAlvoBadge}>
                    🎯 ALVO! Cliente pode fechar com frete de R$ 50
                  </div>
                )}
              </div>
              
              <label style={styles.modalLabel}>📝 Mensagem gerada:</label>
              <div style={styles.modalTextareaWrapper}>
                <textarea 
                  value={mensagemWhatsApp} 
                  readOnly 
                  rows={20} 
                  style={styles.modalTextarea} 
                />
              </div>
              
              <div style={styles.modalBotoes}>
                <button 
                  onClick={copiarMensagem} 
                  style={styles.modalBtnCopiar}
                  onMouseOver={(e) => e.target.style.background = '#064200'}
                  onMouseOut={(e) => e.target.style.background = '#095400'}
                >
                  📋 Copiar Mensagem
                </button>
                <button 
                  onClick={() => setMostrarModal(false)} 
                  style={styles.modalBtnFechar}
                  onMouseOver={(e) => e.target.style.background = '#5a6268'}
                  onMouseOut={(e) => e.target.style.background = '#6c757d'}
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.05); }
          100% { transform: scale(1); }
        }
        
        .modal-enter {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </>
  );
};

// ==============================================
// 🎨 ESTILOS MELHORADOS
// ==============================================
const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '20px',
    minHeight: '100vh',
    backgroundColor: '#f0f2f5',
    fontFamily: "'Segoe UI', Roboto, sans-serif"
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100vh',
    backgroundColor: '#f0f2f5'
  },
  loadingText: {
    fontSize: '18px',
    color: '#095400',
    marginTop: '20px',
    fontWeight: '600'
  },
  loadingSubtext: {
    fontSize: '13px',
    color: '#999',
    marginTop: '10px'
  },
  spinner: {
    border: '4px solid #f3f3f3',
    borderTop: '4px solid #095400',
    borderRadius: '50%',
    width: '50px',
    height: '50px',
    animation: 'spin 1s linear infinite'
  },
  errorContainer: {
    maxWidth: '500px',
    margin: '80px auto',
    padding: '40px',
    backgroundColor: '#fff5f5',
    borderRadius: '16px',
    border: '2px solid #f5c6cb',
    textAlign: 'center',
    boxShadow: '0 10px 40px rgba(0,0,0,0.08)'
  },
  errorIcon: {
    fontSize: '48px',
    display: 'block',
    marginBottom: '15px'
  },
  errorTitle: {
    color: '#721c24',
    marginBottom: '10px',
    fontSize: '24px'
  },
  errorMessage: {
    color: '#721c24',
    marginBottom: '20px',
    fontSize: '16px'
  },
  errorHelp: {
    marginTop: '15px',
    fontSize: '13px',
    color: '#666'
  },
  retryButton: {
    padding: '12px 35px',
    backgroundColor: '#095400',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s'
  },
  header: {
    background: 'linear-gradient(135deg, #095400 0%, #0a7a00 100%)',
    color: 'white',
    padding: '30px',
    borderRadius: '16px',
    marginBottom: '25px',
    textAlign: 'center',
    boxShadow: '0 8px 30px rgba(9, 84, 0, 0.25)'
  },
  headerIcon: {
    fontSize: '40px',
    display: 'block',
    marginBottom: '10px'
  },
  headerTitle: {
    margin: 0,
    fontSize: '28px',
    fontWeight: '700',
    letterSpacing: '-0.5px'
  },
  headerSubtitle: {
    margin: '8px 0 15px',
    opacity: 0.9,
    fontSize: '16px'
  },
  headerStats: {
    display: 'flex',
    justifyContent: 'center',
    gap: '20px',
    flexWrap: 'wrap',
    fontSize: '14px',
    background: 'rgba(255,255,255,0.12)',
    padding: '12px 20px',
    borderRadius: '12px',
    backdropFilter: 'blur(10px)'
  },
  headerStat: {
    padding: '4px 12px',
    borderRadius: '20px',
    background: 'rgba(255,255,255,0.1)'
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: '12px',
    marginBottom: '25px'
  },
  statCard: {
    backgroundColor: 'white',
    padding: '18px 15px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
    textAlign: 'center',
    position: 'relative',
    transition: 'transform 0.2s'
  },
  statNumber: {
    display: 'block',
    fontSize: '28px',
    fontWeight: 'bold',
    color: '#095400'
  },
  statLabel: {
    fontSize: '13px',
    color: '#6c757d',
    marginTop: '4px'
  },
  statBadge: {
    display: 'inline-block',
    fontSize: '10px',
    fontWeight: '600',
    color: '#e74c3c',
    background: '#fee',
    padding: '2px 10px',
    borderRadius: '12px',
    marginTop: '4px'
  },
  actionsBar: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '15px',
    marginBottom: '25px',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'white',
    padding: '15px 20px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
  },
  filterGroup: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap'
  },
  filterButton: {
    padding: '8px 18px',
    border: 'none',
    borderRadius: '20px',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s'
  },
  refreshButton: {
    padding: '8px 20px',
    border: 'none',
    borderRadius: '10px',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
    backgroundColor: '#6c757d',
    color: 'white',
    transition: 'all 0.2s'
  },
  cardsContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px'
  },
  card: {
    backgroundColor: 'white',
    borderRadius: '12px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.08)',
    overflow: 'hidden',
    transition: 'all 0.3s'
  },
  cardHeader: {
    padding: '18px 20px',
    cursor: 'pointer',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '10px',
    borderBottom: '2px solid #f0f0f0',
    transition: 'background 0.2s'
  },
  cardHeaderLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
    flexWrap: 'wrap'
  },
  cardHeaderRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '15px'
  },
  valoresContainer: {
    textAlign: 'right'
  },
  clienteNome: {
    margin: 0,
    fontSize: '17px',
    color: '#2C3E50',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    flexWrap: 'wrap'
  },
  alvoBadge: {
    fontSize: '11px',
    color: '#e74c3c',
    fontWeight: 'bold',
    background: '#fee',
    padding: '2px 10px',
    borderRadius: '12px',
    border: '1px solid #fcc'
  },
  semCadastroBadge: {
    fontSize: '11px',
    color: '#6c757d',
    background: '#f0f0f0',
    padding: '2px 10px',
    borderRadius: '12px'
  },
  clienteInfo: {
    margin: '4px 0 0',
    fontSize: '13px',
    color: '#6c757d'
  },
  clienteIcon: {
    margin: '0 4px'
  },
  contatadoBadge: {
    padding: '4px 14px',
    backgroundColor: '#d4edda',
    color: '#155724',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '600'
  },
  totalValor: {
    margin: 0,
    fontSize: '18px',
    fontWeight: 'bold',
    color: '#e53935'
  },
  faltaValor: {
    margin: '2px 0 0',
    fontSize: '13px',
    fontWeight: '600'
  },
  freteBadge: {
    fontSize: '11px',
    color: '#e74c3c',
    fontWeight: 'bold',
    margin: '2px 0 0'
  },
  dataTempo: {
    margin: '2px 0 0',
    fontSize: '11px',
    fontWeight: '500'
  },
  expandIcon: {
    fontSize: '20px',
    color: '#095400',
    fontWeight: 'bold',
    transition: 'transform 0.3s'
  },
  cardBody: {
    padding: '20px',
    borderTop: '1px solid #eee'
  },
  produtosTitle: {
    margin: '0 0 15px 0',
    color: '#333',
    fontSize: '15px'
  },
  produtosList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    marginBottom: '20px',
    maxHeight: '200px',
    overflowY: 'auto'
  },
  produtoItem: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '8px 14px',
    backgroundColor: '#f8f9fa',
    borderRadius: '8px',
    fontSize: '13px',
    alignItems: 'center',
    transition: 'background 0.2s'
  },
  produtoNome: {
    flex: 1,
    marginRight: '10px'
  },
  produtoPreco: {
    fontWeight: '600',
    color: '#095400',
    whiteSpace: 'nowrap'
  },
  resumoContainer: {
    backgroundColor: '#f8f9fa',
    padding: '15px',
    borderRadius: '10px',
    marginBottom: '20px'
  },
  resumoLinha: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '4px 0',
    fontSize: '14px',
    color: '#495057'
  },
  resumoTotal: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '10px 0 0',
    marginTop: '10px',
    borderTop: '2px solid #e74c3c',
    fontWeight: 'bold',
    fontSize: '15px'
  },
  botoesContainer: {
    display: 'flex',
    gap: '10px',
    flexWrap: 'wrap'
  },
  botaoContato: {
    padding: '10px 18px',
    backgroundColor: '#6c757d',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
    flex: 1,
    minWidth: '90px'
  },
  botaoEmail: {
    padding: '10px 18px',
    backgroundColor: '#17a2b8',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
    flex: 1,
    minWidth: '90px'
  },
  botaoMarcar: {
    padding: '10px 18px',
    backgroundColor: '#27AE60',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
    flex: 1,
    minWidth: '90px'
  },
  botaoWhatsApp: {
    padding: '10px 18px',
    backgroundColor: '#25D366',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
    flex: 1,
    minWidth: '110px'
  },
  emptyState: {
    textAlign: 'center',
    padding: '60px 20px',
    backgroundColor: 'white',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
  },
  emptyIcon: {
    fontSize: '60px',
    display: 'block',
    marginBottom: '15px'
  },
  emptyTitle: {
    color: '#2C3E50',
    marginBottom: '10px'
  },
  emptyText: {
    color: '#6c757d'
  },
  emptySubtext: {
    fontSize: '13px',
    color: '#999',
    marginTop: '5px'
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    padding: '20px',
    animation: 'fadeIn 0.3s ease-out'
  },
  modal: {
    backgroundColor: 'white',
    borderRadius: '16px',
    maxWidth: '700px',
    width: '100%',
    maxHeight: '90vh',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
    animation: 'fadeIn 0.3s ease-out'
  },
  modalHeader: {
    padding: '20px 24px',
    borderBottom: '2px solid #e9ecef',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#25D366',
    color: 'white',
    borderRadius: '16px 16px 0 0'
  },
  modalHeaderLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  modalHeaderIcon: {
    fontSize: '28px'
  },
  modalTitle: {
    margin: 0,
    fontSize: '20px',
    fontWeight: '700'
  },
  modalSubtitle: {
    margin: '2px 0 0',
    opacity: 0.9,
    fontSize: '14px'
  },
  modalCloseBtn: {
    background: 'rgba(255,255,255,0.2)',
    border: 'none',
    color: 'white',
    fontSize: '22px',
    cursor: 'pointer',
    borderRadius: '50%',
    width: '40px',
    height: '40px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s'
  },
  modalBody: {
    padding: '24px',
    overflowY: 'auto',
    flex: 1
  },
  modalInfo: {
    backgroundColor: '#f8f9fa',
    padding: '16px',
    borderRadius: '10px',
    marginBottom: '20px',
    fontSize: '14px',
    border: '1px solid #e9ecef'
  },
  modalInfoRow: {
    display: 'flex',
    padding: '4px 0',
    gap: '10px'
  },
  modalInfoLabel: {
    fontWeight: '600',
    color: '#495057',
    minWidth: '120px'
  },
  modalInfoValue: {
    color: '#2C3E50',
    wordBreak: 'break-all'
  },
  modalAlvoBadge: {
    marginTop: '10px',
    padding: '8px 14px',
    backgroundColor: '#fff5f5',
    color: '#e74c3c',
    borderRadius: '8px',
    fontWeight: 'bold',
    textAlign: 'center',
    border: '1px solid #fcc'
  },
  modalLabel: {
    fontWeight: '600',
    marginBottom: '10px',
    display: 'block',
    fontSize: '15px',
    color: '#2C3E50'
  },
  modalTextareaWrapper: {
    border: '1px solid #e9ecef',
    borderRadius: '10px',
    overflow: 'hidden',
    marginBottom: '20px'
  },
  modalTextarea: {
    width: '100%',
    padding: '14px',
    border: 'none',
    fontSize: '14px',
    fontFamily: 'monospace',
    resize: 'vertical',
    minHeight: '300px',
    backgroundColor: '#fafafa',
    lineHeight: '1.6',
    outline: 'none'
  },
  modalBotoes: {
    display: 'flex',
    gap: '10px'
  },
  modalBtnCopiar: {
    flex: 1,
    padding: '12px',
    backgroundColor: '#095400',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    fontWeight: '600',
    fontSize: '15px',
    cursor: 'pointer',
    transition: 'all 0.2s'
  },
  modalBtnFechar: {
    padding: '12px 25px',
    backgroundColor: '#6c757d',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    fontWeight: '600',
    fontSize: '15px',
    cursor: 'pointer',
    transition: 'all 0.2s'
  }
};

export default CarrinhosAbandonados;