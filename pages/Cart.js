import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useRouter } from 'next/router';
// ==============================================
// ✅ IMPORTA SOMENTE O ARRAY DE PRODUTOS
// ==============================================
import { produtosArray } from './produtos';

// ✅ IMPORTA O HOOK DE VALIDADE
import { useProdutoIdPmg } from '../hook/useProdutoIdPmg';
import { useEstoque } from '../hook/useEstoque';

// ==============================================
// 🎁 CONFIGURAÇÃO DAS CAMPANHAS "COMPRE E GANHE"
// ==============================================

// ⭐ CAMPANHA McCAIN (Super Campanha Dezembro 2026)
const CAMPANHA_MCCAIN_CART = {
  ativa: false,
  ids: [
    1098, 1170, 1171, 1174, 1176, 1177, 1178, 1195, 1203,
    1204, 1208, 1213, 1215, 1895, 2158, 2162, 2164, 2423
  ],
  minimo: 5
};

// ==============================================
// ⚡ CONFIGURAÇÃO DA OFERTA RELÂMPAGO
// ==============================================
const OFERTA_RELAMPAGO_CART = {
  ativa: false,
  ids: [746, 765, 752, 877]
};

// ==============================================
// 🎉 CONFIGURAÇÃO: PROMOÇÃO QUINTA-FEIRA (R$ 600)
// - true  → ativa a promoção (R$ 600 até 11h de quinta)
// - false → desativa (pedido mínimo sempre R$ 900)
// ==============================================
const PROMOCAO_QUINTA_ATIVA = false; // 👈 MUDE AQUI PRA ATIVAR/DESATIVAR

// ==============================================
// 🚚 CONFIGURAÇÃO: PAGAR FRETE (R$ 50) QUANDO ABAIXO DO MÍNIMO
// - true  → ativa a opção de pagar frete quando abaixo do mínimo
// - false → desativa (cliente precisa atingir o pedido mínimo)
// ==============================================
const FRETE_FIXO_ATIVO = false; // 👈 MUDE AQUI PRA ATIVAR/DESATIVAR
const VALOR_FRETE_FIXO = 50;

// ✅ Array com IDs dos produtos em oferta
const PRODUTOS_EM_OFERTA = [3312, 3313, 3309, 3307, 3156, 105, 107, 100, 101, 123];

// ⭐ NOVO: Array com IDs da Oferta Relâmpago
const PRODUTOS_OFERTA_RELAMPAGO = OFERTA_RELAMPAGO_CART.ids;

// ⭐ FUNÇÃO PARA VERIFICAR SE É OFERTA RELÂMPAGO
const isOfertaRelampago = (productId) => {
  if (!OFERTA_RELAMPAGO_CART.ativa) return false;
  return PRODUTOS_OFERTA_RELAMPAGO.includes(productId);
};

// ✅ Configuração dos cupons
const CUPONS = {
  PEDIDO1000: {
    nome: 'PEDIDO1000',
    minimo: 1000,
    desconto: 1.5,
    descricao: '1.5% de desconto para pedidos acima de R$ 1.000'
  },
  PEDIDO2000: {
    nome: 'PEDIDO2000',
    minimo: 2000,
    desconto: 2,
    descricao: '2% de desconto para pedidos acima de R$ 2.000'
  }
};

const CART_STORAGE_KEY = 'cart_data';

// ==============================================
// ✅ FUNÇÃO PARA FILTRAR PRODUTOS INDISPONÍVEIS
// (preço zerado OU estoque 0)
// ==============================================
const filtrarProdutosZerados = (cartItems, temEstoque) => {
  if (!cartItems || cartItems.length === 0) return cartItems;

  const itensFiltrados = cartItems.filter(item => {
    // 1️⃣ Verifica preço
    const temPrecoValido = item.price > 0;

    if (!temPrecoValido) {
      console.log(`🗑️ Removendo produto ID ${item.id} - ${item.name} (preço zerado)`);
      return false;
    }

    // 2️⃣ Verifica estoque (se a função foi passada)
    if (typeof temEstoque === 'function') {
      const temNoEstoque = temEstoque(item.id);
      if (!temNoEstoque) {
        console.log(`🗑️ Removendo produto ID ${item.id} - ${item.name} (sem estoque)`);
        return false;
      }
    }

    return true;
  });

  const removidos = cartItems.length - itensFiltrados.length;
  if (removidos > 0) {
    console.log(`🗑️ ${removidos} produto(s) indisponível(eis) removido(s) do carrinho`);
  }

  return itensFiltrados;
};

// ==============================================
// ✅ FUNÇÃO PARA VERIFICAR CAMPANHA (McCAIN)
// ==============================================
const verificarCampanha = (cartItems) => {
  const mccainCount = cartItems
    .filter(item => CAMPANHA_MCCAIN_CART.ids.includes(item.id) && !isOfertaRelampago(item.id))
    .reduce((sum, item) => sum + (item.quantity || 1), 0);

  const qualificada = CAMPANHA_MCCAIN_CART.ativa && mccainCount >= CAMPANHA_MCCAIN_CART.minimo;

  return {
    qualificada,
    desconto: qualificada ? 2 : 0,
    nomeCampanhaAtiva: qualificada ? 'McCain' : '',
    mccain: {
      count: mccainCount,
      minimo: CAMPANHA_MCCAIN_CART.minimo,
      qualificada
    }
  };
};

// ==============================================
// ✅ FUNÇÃO PARA CALCULAR DESCONTO DA CAMPANHA
// ==============================================
const calcularDescontoCampanha = (cartItems, groupedItems) => {
  const campanhaInfo = verificarCampanha(cartItems);
  
  if (!campanhaInfo.qualificada) {
    return { totalDesconto: 0, itensComDesconto: {}, nomeCampanha: '' };
  }

  const itensElegiveis = groupedItems.filter(
    item => !PRODUTOS_EM_OFERTA.includes(item.id) && !isOfertaRelampago(item.id)
  );

  if (itensElegiveis.length === 0) {
    return { totalDesconto: 0, itensComDesconto: {}, nomeCampanha: '' };
  }

  const totalElegivel = itensElegiveis.reduce((sum, item) => sum + item.totalPrice, 0);
  const percentualDesconto = 2 / 100;
  const descontoTotal = totalElegivel * percentualDesconto;

  const itensComDesconto = {};
  itensElegiveis.forEach(item => {
    itensComDesconto[item.id] = {
      totalPrice: item.totalPrice,
      proporcao: item.totalPrice / totalElegivel,
      descontoAplicado: descontoTotal * (item.totalPrice / totalElegivel)
    };
  });

  return {
    totalDesconto: descontoTotal,
    itensComDesconto,
    percentualAplicado: 2,
    nomeCampanha: campanhaInfo.nomeCampanhaAtiva
  };
};

// ==============================================
// ✅ FUNÇÃO: PEDIDO MÍNIMO DINÂMICO
// - Se PROMOCAO_QUINTA_ATIVA = false → sempre R$ 900
// - Se PROMOCAO_QUINTA_ATIVA = true:
//   - Quinta até 10h59 → R$ 600
//   - Outros dias/horários → R$ 900
// ==============================================
const getPedidoMinimo = () => {
  // Se a promoção estiver desativada, sempre R$ 900
  if (!PROMOCAO_QUINTA_ATIVA) {
    return 900;
  }

  const agora = new Date();
  const brasilia = new Date(
    agora.toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' })
  );

  const dia = brasilia.getDay();    // 0 = domingo, ..., 4 = quinta, ..., 6 = sábado
  const hora = brasilia.getHours();

  // Quinta-feira (4) até 10h59 → R$ 600
  if (dia === 4 && hora < 11) {
    return 600;
  }

  // Outros dias/horários → R$ 900
  return 900;
};

// ==============================================
// ✅ FUNÇÃO: VERIFICAR SE ESTÁ NA JANELA DE ATUALIZAÇÃO
// - Se PROMOCAO_QUINTA_ATIVA = false → sempre false (não atualiza)
// - Se PROMOCAO_QUINTA_ATIVA = true:
//   - Quinta, entre 10h30 e 10h59 → true
//   - Outros horários → false
// ==============================================
const isNaJanelaDeAtualizacao = () => {
  // Se a promoção estiver desativada, não precisa atualizar
  if (!PROMOCAO_QUINTA_ATIVA) {
    return false;
  }

  const agora = new Date();
  const brasilia = new Date(
    agora.toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' })
  );

  const dia = brasilia.getDay();
  const hora = brasilia.getHours();
  const minuto = brasilia.getMinutes();

  // Quinta-feira (4), entre 10h30 e 11h00 (incluindo 11h00)
  if (dia === 4 && hora === 10 && minuto >= 30) {
    return true;
  }
  if (dia === 4 && hora === 11 && minuto === 0) {
    return true;
  }

  return false;
};

const Cart = ({ cart, setCart, removeFromCart }) => {
  const router = useRouter();
  const [paymentMethod, setPaymentMethod] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [showAddedFeedback, setShowAddedFeedback] = useState(false);
  const [user, setUser] = useState(null);
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [cupomExpanded, setCupomExpanded] = useState(false);
  const [finalizando, setFinalizando] = useState(false);

  // ✅ Estado para controle da mensagem de login
  const [showLoginMessage, setShowLoginMessage] = useState(false);
  
  // ✅ Estado para quantidades digitadas
  const [inputQuantities, setInputQuantities] = useState({});

  // Estados para cupom
  const [cupomInput, setCupomInput] = useState('');
  const [cupomAplicado, setCupomAplicado] = useState(null);
  const [mensagemCupom, setMensagemCupom] = useState({ texto: '', tipo: '' });

  // ==============================================
  // ✅ ESTADO: PEDIDO MÍNIMO DINÂMICO
  // ==============================================
  const [pedidoMinimo, setPedidoMinimo] = useState(() => getPedidoMinimo());

  // ==============================================
  // ✅ ESTADO: PAGAR FRETE (R$ 50) QUANDO ABAIXO DO MÍNIMO
  // ==============================================
  const [freteFixoSelecionado, setFreteFixoSelecionado] = useState(false);

  // ==============================================
  // ✅ HOOKS
  // ==============================================
  const { getIdPmg, loading: loadingIdPmg } = useProdutoIdPmg();
  const { temEstoque, getQuantidade, getPesoKg, loading: loadingEstoque } = useEstoque();

// ==============================================
// ✅ EFFECT: ATUALIZA O PEDIDO MÍNIMO
// - Roda a cada 1 minuto (sempre)
// - Só chama getPedidoMinimo() se estiver na janela (10h30-10h59)
// - Fora da janela: custo zero (não chama a função)
// ==============================================
useEffect(() => {
  const interval = setInterval(() => {
    if (isNaJanelaDeAtualizacao()) {
      const novoMinimo = getPedidoMinimo();
      setPedidoMinimo(prev => {
        if (prev !== novoMinimo) {
          console.log(`⏰ [PEDIDO MÍNIMO] Atualizado: ${prev} → ${novoMinimo}`);
          return novoMinimo;
        }
        return prev;
      });
    }
  }, 60000);

  return () => clearInterval(interval);
}, []);

  // ==============================================
  // ✅ FUNÇÃO PARA REMOVER DO CARRINHO COM VERIFICAÇÃO DE CUPOM
  // ==============================================
  const handleRemoveFromCart = (productId) => {
    removeFromCart(productId);
    
    setTimeout(() => {
      if (cupomAplicado) {
        const cartAtual = cart.filter(item => item.id !== productId);
        
        const newGrouped = cartAtual.reduce((acc, product) => {
          const existing = acc.find(p => p.id === product.id);
          const calculated = calculateProductPrice(product);
          const quantity = product.quantity || 1;
          
          if (existing) {
            existing.quantity += quantity;
            existing.totalPrice += calculated.totalPrice * quantity;
          } else {
            acc.push({
              ...product,
              quantity: quantity,
              totalPrice: calculated.totalPrice * quantity
            });
          }
          return acc;
        }, []);
        
        const novoTotal = newGrouped.reduce((sum, item) => sum + item.totalPrice, 0);
        
        if (novoTotal < cupomAplicado.minimo) {
          setMensagemCupom({
            texto: `⚠️ Cupom ${cupomAplicado.nome} removido: pedido abaixo de R$ ${cupomAplicado.minimo.toFixed(2)}`,
            tipo: 'info'
          });
          setCupomAplicado(null);
          
          setTimeout(() => {
            setMensagemCupom({ texto: '', tipo: '' });
          }, 4000);
        }
      }
    }, 100);
  };

  // ==============================================
  // ✅ FUNÇÃO PARA ALTERAR QUANTIDADE DIGITADA
  // (COM TRAVA DE ESTOQUE)
  // ==============================================
  const handleQuantityChange = (productId, newQuantity) => {
    // Se for 0 ou negativo, remove o produto
    if (newQuantity <= 0) {
      handleRemoveFromCart(productId);
      setInputQuantities(prev => ({
        ...prev,
        [productId]: undefined
      }));
      return;
    }

    // Limita a 999 (máximo razoável)
    if (newQuantity > 999) {
      newQuantity = 999;
    }

    // 🔒 TRAVA NO ESTOQUE DISPONÍVEL
    const qtdDisponivel = getQuantidade(productId);
    if (qtdDisponivel !== null && newQuantity > qtdDisponivel) {
      newQuantity = qtdDisponivel;
      setInputQuantities(prev => ({
        ...prev,
        [productId]: String(qtdDisponivel)
      }));
    }

    // Encontra o produto no carrinho
    const productIndex = cart.findIndex(item => item.id === productId);
    if (productIndex === -1) return;

    // Cria novo carrinho com a quantidade atualizada
    const newCart = [...cart];
    newCart[productIndex] = {
      ...newCart[productIndex],
      quantity: newQuantity
    };

    // Atualiza o estado
    setCart(newCart);
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(newCart));

    // ✅ VERIFICA SE O CUPOM AINDA É VÁLIDO
    if (cupomAplicado) {
      const newGrouped = newCart.reduce((acc, product) => {
        const existing = acc.find(p => p.id === product.id);
        const calculated = calculateProductPrice(product);
        const quantity = product.quantity || 1;
        
        if (existing) {
          existing.quantity += quantity;
          existing.totalPrice += calculated.totalPrice * quantity;
        } else {
          acc.push({
            ...product,
            quantity: quantity,
            totalPrice: calculated.totalPrice * quantity
          });
        }
        return acc;
      }, []);
      
      const novoTotal = newGrouped.reduce((sum, item) => sum + item.totalPrice, 0);
      
      if (novoTotal < cupomAplicado.minimo) {
        setMensagemCupom({
          texto: `⚠️ Cupom ${cupomAplicado.nome} removido: pedido abaixo de R$ ${cupomAplicado.minimo.toFixed(2)}`,
          tipo: 'info'
        });
        setCupomAplicado(null);
        
        setTimeout(() => {
          setMensagemCupom({ texto: '', tipo: '' });
        }, 4000);
      }
    }
  };

  // ==============================================
  // ✅ FUNÇÃO - USA produtosArray (ATUALIZADA COM FILTRO DE ZERADOS)
  // ==============================================
  const updateCartPrices = (currentCart) => {
    if (!currentCart || currentCart.length === 0) return currentCart;

    try {
      if (!produtosArray || !Array.isArray(produtosArray)) {
        console.error('❌ produtosArray não está disponível ou não é um array');
        return currentCart;
      }

      console.log(`📦 Atualizando produtos com ${produtosArray.length} produtos`);

      const priceMap = {};
      produtosArray.forEach(product => {
        priceMap[product.id] = {
          price: product.price,
          name: product.name,
          image: product.image
        };
      });

      let mudou = false;
      let itensZerados = [];
      
      const cartFiltrado = currentCart.filter(item => {
        const productData = priceMap[item.id];
        
        if (productData && productData.price <= 0) {
          itensZerados.push({ id: item.id, name: item.name });
          console.log(`🗑️ Produto ID ${item.id} - ${item.name} está com preço zerado, removendo...`);
          mudou = true;
          return false;
        }
        
        if (!productData) {
          itensZerados.push({ id: item.id, name: item.name || 'Produto removido' });
          console.log(`🗑️ Produto ID ${item.id} não encontrado no catálogo, removendo...`);
          mudou = true;
          return false;
        }
        
        return true;
      });

      if (itensZerados.length > 0) {
        const nomesProdutos = itensZerados.map(p => p.name).join(', ');
        console.log(`⚠️ Produtos removidos por indisponibilidade: ${nomesProdutos}`);
        
        if (typeof window !== 'undefined') {
          console.warn(`🛒 ${itensZerados.length} produto(s) foram removidos do carrinho por estarem indisponíveis.`);
        }
      }

      const updatedCart = cartFiltrado.map(item => {
        const updatedProduct = priceMap[item.id];
        if (updatedProduct) {
          let itemModificado = false;
          let novoItem = { ...item };
          
          if (updatedProduct.price !== item.price) {
            console.log(`🔄 Produto ${item.id}: R$ ${item.price} → R$ ${updatedProduct.price}`);
            novoItem.price = updatedProduct.price;
            itemModificado = true;
          }
          
          if (updatedProduct.name !== item.name) {
            console.log(`🔄 Produto ${item.id}: "${item.name}" → "${updatedProduct.name}"`);
            novoItem.name = updatedProduct.name;
            itemModificado = true;
          }
          
          if (updatedProduct.image && updatedProduct.image !== item.image) {
            console.log(`🔄 Produto ${item.id}: imagem atualizada`);
            novoItem.image = updatedProduct.image;
            itemModificado = true;
          }
          
          if (itemModificado) {
            mudou = true;
            return novoItem;
          }
        }
        return item;
      });

      if (mudou) {
        console.log('✅ Produtos atualizados com sucesso!');
        if (cupomAplicado) {
          setMensagemCupom({
            texto: '⚠️ Produtos atualizados, verifique se o cupom ainda é válido',
            tipo: 'info'
          });
        }
        return updatedCart;
      }

      console.log('⏺️ Nenhuma atualização necessária');
      return currentCart;
    } catch (error) {
      console.error('❌ Erro ao atualizar produtos:', error);
      return currentCart;
    }
  };

  // ==============================================
  // ✅ LOAD INICIAL - Carrega e atualiza preços
  // ==============================================
  useEffect(() => {
    const initializeCart = () => {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        try {
          const parsedCart = JSON.parse(savedCart);
          
          // ✅ FILTRA PRODUTOS ZERADOS
          const cartSemZerados = filtrarProdutosZerados(parsedCart, temEstoque);  
		  
          // ✅ ATUALIZA PREÇOS
          const updatedCart = updateCartPrices(cartSemZerados);
          
          if (updatedCart.length !== parsedCart.length) {
            console.log('🔄 Carrinho atualizado: produtos zerados removidos');
            localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(updatedCart));
            
            if (updatedCart.length < parsedCart.length) {
              const removidos = parsedCart.length - updatedCart.length;
              console.log(`🔔 ${removidos} produto(s) indisponível(eis) removido(s) do carrinho`);
            }
          }
          
          setCart(updatedCart);
        } catch (error) {
          console.error('Erro ao carregar carrinho:', error);
        }
      }
    };
    
    initializeCart();
  }, [loadingEstoque]);

  // Verificação de mobile
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      if (!mobile) setIsCollapsed(true);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Verifica usuário logado
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        const newUser = session?.user || null;
        setUser(newUser);
        
        if (newUser && cart.length > 0) {
          console.log('👤 Usuário logou, atualizando preços...');
          const updatedCart = updateCartPrices(cart);
          if (updatedCart !== cart) {
            setCart(updatedCart);
            localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(updatedCart));
          }
        }
      }
    );
    return () => subscription.unsubscribe();
  }, [cart]);

  // Atualiza preços quando abre o carrinho
  useEffect(() => {
    const isCartOpen = isMobile ? isOpen : !isCollapsed;
    
    if (isCartOpen && cart.length > 0) {
      console.log('🛒 Carrinho aberto, verificando preços...');
      
      const cartSemZerados = filtrarProdutosZerados(cart, temEstoque);
      const updatedCart = updateCartPrices(cartSemZerados);
      
      const mudou = updatedCart.length !== cart.length || 
                    JSON.stringify(updatedCart) !== JSON.stringify(cart);
      
      if (mudou) {
        console.log('💰 Preços atualizados ao abrir o carrinho!');
        setCart(updatedCart);
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(updatedCart));
        
        if (user) {
          setTimeout(() => {
            supabase
              .from('user_carts')
              .upsert({
                user_id: user.id,
                cart_items: updatedCart,
                updated_at: new Date().toISOString()
              })
              .then(() => console.log('✅ Carrinho sincronizado com Supabase'))
              .catch(err => console.error('❌ Erro ao sincronizar:', err));
          }, 500);
        }
      }
    }
  }, [isOpen, isCollapsed, isMobile, cart, user, loadingEstoque]);
  
  // Sincroniza com Supabase
  useEffect(() => {
    const syncWithSupabase = async () => {
      if (!user || cart.length === 0 || isSyncing) return;
      
      const cartFiltrado = filtrarProdutosZerados(cart, temEstoque);
      
      if (cartFiltrado.length !== cart.length) {
        console.log('🔄 Removendo produtos zerados durante sincronização');
        setCart(cartFiltrado);
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartFiltrado));
        return;
      }
      
      setIsSyncing(true);
      try {
        await supabase
          .from('user_carts')
          .upsert({ 
            user_id: user.id, 
            cart_items: cartFiltrado,
            updated_at: new Date().toISOString()
          });
      } catch (error) {
        console.error('Erro ao sincronizar carrinho:', error);
      } finally {
        setIsSyncing(false);
      }
    };

    const timeoutId = setTimeout(syncWithSupabase, 1000);
    return () => clearTimeout(timeoutId);
  }, [cart, user, loadingEstoque]);
  
  // Feedback visual
  useEffect(() => {
    if (cart.length > 0) {
      setShowAddedFeedback(true);
      const timer = setTimeout(() => setShowAddedFeedback(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [cart.length]);

  // Função para alternar carrinho
  const toggleCart = () => {
    if (isMobile) setIsOpen(!isOpen);
    else setIsCollapsed(!isCollapsed);
  };

  // ==============================================
  // ✅ FUNÇÃO: verificarLoginERedirecionar
  // ==============================================
  const verificarLoginERedirecionar = async () => {
    const { data: { user: currentUser } } = await supabase.auth.getUser();
    
    if (!currentUser) {
      const currentPath = window.location.pathname;
      const currentUrl = window.location.href;
      
      sessionStorage.setItem('redirectAfterLogin', currentPath);
      sessionStorage.setItem('redirectAfterLoginFull', currentUrl);
      
      setShowLoginMessage(true);
      
      setTimeout(() => {
        router.push(`/produtos?login=required&redirect=${encodeURIComponent(currentPath)}`);
      }, 1500);
      
      return false;
    }
    
    return true;
  };

  // ==============================================
  // ✅ FUNÇÃO: finalizarPedido
  // - Verifica o pedido mínimo no momento de finalizar
  // - Reserva estoque no Supabase
  // ==============================================
  const finalizarPedido = async () => {
    // 🔥 Recalcula o pedido mínimo no momento de finalizar
    const pedidoMinimoAtual = getPedidoMinimo();
    
    // ✅ Total final: se frete selecionado, soma R$ 50
    const totalFinal = freteFixoSelecionado
      ? totalComDesconto + VALOR_FRETE_FIXO
      : totalComDesconto;
    
    // ✅ Pedido é válido se: total >= mínimo OU (frete selecionado e disponível)
    const pedidoValido = totalFinal >= pedidoMinimoAtual || 
      (freteFixoSelecionado && FRETE_FIXO_ATIVO && totalComDesconto < pedidoMinimoAtual);
    
    if (!pedidoValido) {
      alert(`⚠️ O pedido mínimo é R$ ${pedidoMinimoAtual.toFixed(2)}. Seu pedido é R$ ${totalComDesconto.toFixed(2)}.`);
      return;
    }

    if (!paymentMethod) {
      alert('⚠️ Selecione a forma de pagamento');
      return;
    }

    // 🔐 VERIFICA SE USUÁRIO ESTÁ LOGADO
    const isLoggedIn = await verificarLoginERedirecionar();
    if (!isLoggedIn) {
      return;
    }

    setFinalizando(true);

    try {
      // 1️⃣ GERA O LINK DO WHATSAPP PRIMEIRO
      const whatsappUrl = generateWhatsAppMessage(pedidoMinimoAtual);
      
      // 2️⃣ ABRE O WHATSAPP IMEDIATAMENTE
      const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
      if (isIOS) {
        window.location.href = whatsappUrl;
      } else {
        window.open(whatsappUrl, '_blank');
      }

      // 3️⃣ PEGA OS DADOS DO USUÁRIO
      const { data: { user: currentUser } } = await supabase.auth.getUser();

      // 4️⃣ MONTA OS DADOS DO PEDIDO
      const orderItems = groupedCart.map(product => ({
        id: product.id,
        name: product.name,
        price: product.unitPrice || product.price,
        quantity: product.quantity,
        image: product.image,
        totalPrice: product.totalPrice
      }));

      const orderData = {
        user_id: currentUser.id,
        order_items: orderItems,
        total_amount: totalFinal,
        payment_method: paymentMethod,
        cupom_applied: cupomAplicado?.nome || null,
        campanha_applied: campanhaAtiva ? (dadosDesconto?.nomeCampanha || 'McCain') : null,
        discount_amount: cupomAplicado?.desconto || (campanhaAtiva ? 2 : 0),
        frete: freteFixoSelecionado ? VALOR_FRETE_FIXO : 0,
        status: 'completed'
      };

      // 5️⃣ SALVA O PEDIDO EM SEGUNDO PLANO
      fetch('/api/finalizar-pedido', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      }).catch(error => {
        console.error('❌ Erro ao salvar pedido:', error);
      });

      // ================================================
      // 5️⃣.5 🆕 RESERVA O ESTOQUE NO SUPABASE (TEMPO REAL)
      // ================================================
      try {
        const itensParaReservar = groupedCart
          .map(product => {
            const idPMG = getIdPmg(product.id);
            const pesoKg = getPesoKg(product.id);
            return {
              id_pmg: idPMG,
              quantidade_kg: product.quantity * pesoKg,
            };
          })
          .filter(item => item.id_pmg);

        if (itensParaReservar.length > 0) {
          const { data: reservaData, error: reservaError } = await supabase.rpc('reservar_estoque', {
            p_itens: itensParaReservar,
          });

          if (reservaError) {
            console.error('❌ Erro ao reservar estoque:', reservaError);
          } else {
            console.log('✅ Estoque reservado:', reservaData);
          }
        }
      } catch (reservaErr) {
        console.error('❌ Erro inesperado ao reservar estoque:', reservaErr);
      }

      // 6️⃣ LIMPA O CARRINHO E O SUPABASE (EM SEGUNDO PLANO)
      setCart([]);
      localStorage.removeItem(CART_STORAGE_KEY);
      
      // 🐛 CORREÇÃO: limpa quantidades digitadas e frete selecionado
      setInputQuantities({});
      setFreteFixoSelecionado(false);
      
      supabase
        .from('user_carts')
        .upsert({
          user_id: currentUser.id,
          cart_items: [],
          updated_at: new Date().toISOString()
        })
        .then(() => console.log('✅ Carrinho limpo no Supabase'))
        .catch(err => console.error('❌ Erro ao limpar Supabase:', err));

      // 7️⃣ RESETA OS ESTADOS VISUAIS
      setCupomAplicado(null);
      setPaymentMethod('');
      
      if (isMobile) setIsOpen(false);
      else setIsCollapsed(true);

    } catch (error) {
      console.error('❌ Erro ao finalizar pedido:', error);
      alert('❌ Erro ao finalizar pedido. Tente novamente.');
    } finally {
      setFinalizando(false);
    }
  };
  
  // ==============================================
  // ✅ FUNÇÃO PARA FECHAR A MENSAGEM DE LOGIN
  // ==============================================
  const dismissLoginMessage = () => {
    setShowLoginMessage(false);
  };

  // ==============================================
  // ✅ Função para calcular desconto do cupom
  // ==============================================
  const calcularDescontoCupom = (cartItems, cupom) => {
    if (!cupom || !cartItems || cartItems.length === 0) {
      return { 
        totalComDesconto: 0, 
        itensComDesconto: [], 
        totalDesconto: 0,
        totalElegivel: 0 
      };
    }

    const groupedItems = cartItems.reduce((acc, item) => {
      const existing = acc.find(p => p.id === item.id);
      const calculated = calculateProductPrice(item);
      const totalPrice = calculated.totalPrice * (item.quantity || 1);
      
      if (existing) {
        existing.quantity += (item.quantity || 1);
        existing.totalPrice += totalPrice;
      } else {
        acc.push({
          ...item,
          quantity: item.quantity || 1,
          totalPrice: totalPrice,
          unitPrice: calculated.unitPrice,
          weight: calculated.weight,
          isBox: calculated.isBox
        });
      }
      return acc;
    }, []);

    const itensElegiveis = groupedItems.filter(
      item => !PRODUTOS_EM_OFERTA.includes(item.id) && !isOfertaRelampago(item.id)
    );

    if (itensElegiveis.length === 0) {
      return {
        itensComDesconto: {},
        totalDesconto: 0,
        totalElegivel: 0,
        percentualAplicado: 0,
        mensagem: 'Nenhum item elegível para desconto (todos estão em oferta ou oferta relâmpago)'
      };
    }

    const totalElegivel = itensElegiveis.reduce((sum, item) => sum + item.totalPrice, 0);
    const percentualDesconto = cupom.desconto / 100;
    const descontoTotal = totalElegivel * percentualDesconto;

    const itensComDesconto = {};
    itensElegiveis.forEach(item => {
      itensComDesconto[item.id] = {
        totalPrice: item.totalPrice,
        quantidade: item.quantity,
        proporcao: item.totalPrice / totalElegivel,
        descontoAplicado: descontoTotal * (item.totalPrice / totalElegivel)
      };
    });

    return {
      itensComDesconto,
      totalDesconto: descontoTotal,
      totalElegivel,
      percentualAplicado: cupom.desconto
    };
  };

  // ==============================================
  // ✅ Função para aplicar cupom
  // ==============================================
  const aplicarCupom = () => {
    const cupomUpper = cupomInput.toUpperCase().trim();
    const cupom = CUPONS[cupomUpper];

    setMensagemCupom({ texto: '', tipo: '' });

    if (!cupom) {
      setMensagemCupom({
        texto: '❌ Cupom inválido!',
        tipo: 'erro'
      });
      setCupomAplicado(null);
      return;
    }

    const itensElegiveis = cart.filter(
      item => !PRODUTOS_EM_OFERTA.includes(item.id) && !isOfertaRelampago(item.id)
    );
    
    if (itensElegiveis.length === 0) {
      setMensagemCupom({
        texto: `❌ Cupom ${cupom.nome} não é válido para carrinhos com apenas produtos em oferta`,
        tipo: 'erro'
      });
      setCupomAplicado(null);
      return;
    }

    const groupedCart = cart.reduce((acc, product) => {
      const existing = acc.find(p => p.id === product.id);
      const calculated = calculateProductPrice(product);
      const quantity = product.quantity || 1;
      
      if (existing) {
        existing.quantity += quantity;
        existing.totalPrice += calculated.totalPrice * quantity;
      } else {
        acc.push({
          ...product,
          quantity: quantity,
          totalPrice: calculated.totalPrice * quantity
        });
      }
      return acc;
    }, []);

    const totalCarrinho = groupedCart.reduce((sum, item) => sum + item.totalPrice, 0);

    if (totalCarrinho < cupom.minimo) {
      setMensagemCupom({
        texto: `❌ Cupom ${cupom.nome} válido apenas para pedidos ACIMA de R$ ${cupom.minimo.toFixed(2)}. Seu pedido atual é R$ ${totalCarrinho.toFixed(2)}`,
        tipo: 'erro'
      });
      setCupomAplicado(null);
      return;
    }

    setCupomAplicado(cupom);
    setMensagemCupom({
      texto: `✅ Cupom ${cupom.nome} aplicado! ${cupom.desconto}% de desconto distribuído entre os itens`,
      tipo: 'sucesso'
    });
    setCupomInput('');
  };

  // ==============================================
  // ✅ Função para remover cupom
  // ==============================================
  const removerCupom = () => {
    setCupomAplicado(null);
    setMensagemCupom({
      texto: '🏷️ Cupom removido',
      tipo: 'info'
    });
    setTimeout(() => setMensagemCupom({ texto: '', tipo: '' }), 3000);
  };

  // Funções de cálculo
  const isBoxProduct = (productName) => {
    return /\(?\s*CX\s*\d+\.?\d*\s*KG\s*\)?/i.test(productName);
  };

  const calculateProductPrice = (product) => {
    if (isBoxProduct(product.name)) {
      return {
        unitPrice: product.price,
        totalPrice: product.price,
        weight: null,
        isBox: true
      };
    }

    const weightMatch = product.name.match(/(\d+\.?\d*)\s*KG/i);
    if (weightMatch) {
      const weight = parseFloat(weightMatch[1]);
      return {
        unitPrice: product.price,
        totalPrice: product.price * weight,
        weight: weight,
        isBox: false
      };
    }

    return {
      unitPrice: product.price,
      totalPrice: product.price,
      weight: null,
      isBox: false
    };
  };

  const extractBoxWeight = (productName) => {
    const weightMatch = productName.match(/\(?\s*CX\s*(\d+\.?\d*)\s*KG\s*\)?/i);
    return weightMatch ? parseFloat(weightMatch[1]) : null;
  };

  // Agrupa itens do carrinho
  const groupedCart = cart.reduce((acc, product) => {
    const existing = acc.find(p => p.id === product.id);
    const calculated = calculateProductPrice(product);
    const quantity = product.quantity || 1;
    const totalPrice = calculated.totalPrice * quantity;
    
    if (existing) {
      existing.quantity += quantity;
      existing.totalPrice += totalPrice;
    } else {
      acc.push({
        ...product,
        quantity: quantity,
        unitPrice: calculated.unitPrice,
        totalPrice: totalPrice,
        weight: calculated.weight,
        isBox: calculated.isBox,
        boxWeight: calculated.isBox ? extractBoxWeight(product.name) : null
      });
    }
    return acc;
  }, []);

  // ==============================================
  // ✅ CÁLCULO DE TOTAIS COM CUPOM E CAMPANHA
  // ==============================================
  const totalSemDesconto = groupedCart.reduce((sum, product) => sum + product.totalPrice, 0);
  
  let totalComDesconto = totalSemDesconto;
  let dadosDesconto = null;
  let cupomAtivo = false;
  let campanhaAtiva = false;
  
  const campanhaInfo = verificarCampanha(cart);
  const dadosCampanha = calcularDescontoCampanha(cart, groupedCart);
  
  if (cupomAplicado) {
    cupomAtivo = true;
    dadosDesconto = calcularDescontoCupom(cart, cupomAplicado);
    totalComDesconto = totalSemDesconto - dadosDesconto.totalDesconto;
  } else if (campanhaInfo.qualificada) {
    campanhaAtiva = true;
    dadosDesconto = dadosCampanha;
    totalComDesconto = totalSemDesconto - dadosCampanha.totalDesconto;
  }

  // ==============================================
  // 🚚 LÓGICA DO PAGAR FRETE (R$ 50) QUANDO ABAIXO DO MÍNIMO
  // ==============================================
  const freteFixoDisponivel =
    FRETE_FIXO_ATIVO &&
    groupedCart.length > 0 &&
    totalComDesconto < pedidoMinimo &&
    totalComDesconto > 0;

  // 🔥 CORREÇÃO: se FRETE_FIXO_ATIVO = false, força freteFixoSelecionado = false
  const freteFixoEfetivo = FRETE_FIXO_ATIVO && freteFixoSelecionado && freteFixoDisponivel;

  const totalComFreteFixo = freteFixoEfetivo
    ? totalComDesconto + VALOR_FRETE_FIXO
    : totalComDesconto;

  const isTotalValid = totalComFreteFixo >= pedidoMinimo || freteFixoEfetivo;

  // ✅ Reseta o frete se o pedido voltar a ficar acima do mínimo
  useEffect(() => {
    if (freteFixoSelecionado && totalComDesconto >= pedidoMinimo) {
      setFreteFixoSelecionado(false);
    }
    if (groupedCart.length === 0 && freteFixoSelecionado) {
      setFreteFixoSelecionado(false);
    }
    // 🔥 CORREÇÃO: se FRETE_FIXO_ATIVO = false, reseta também
    if (!FRETE_FIXO_ATIVO && freteFixoSelecionado) {
      setFreteFixoSelecionado(false);
    }
  }, [totalComDesconto, pedidoMinimo, groupedCart.length]);

  const getPrecoComDesconto = (productId, precoOriginal) => {
    if (!dadosDesconto || !dadosDesconto.itensComDesconto[productId]) {
      return precoOriginal;
    }
    const itemDesconto = dadosDesconto.itensComDesconto[productId];
    return precoOriginal - itemDesconto.descontoAplicado;
  };

  // ==============================================
  // ✅ FUNÇÃO PARA AJUSTAR QUANTIDADE (COM TRAVA DE ESTOQUE)
  // ==============================================
  const adjustQuantity = (productId, adjustment) => {
    const newCart = [...cart];
    let productFound = false;

    for (let i = 0; i < newCart.length; i++) {
      if (newCart[i].id === productId) {
        let newQuantity = (newCart[i].quantity || 1) + adjustment;

        // 🔒 TRAVA NO ESTOQUE (só quando for AUMENTAR)
        if (adjustment > 0) {
          const qtdDisponivel = getQuantidade(productId);
          if (qtdDisponivel !== null && newQuantity > qtdDisponivel) {
            newQuantity = qtdDisponivel;
          }
        }

        if (newQuantity <= 0) newCart.splice(i, 1);
        else newCart[i] = { ...newCart[i], quantity: newQuantity };
        productFound = true;
        break;
      }
    }

    if (!productFound && adjustment > 0) {
      const productToAdd = groupedCart.find(p => p.id === productId);
      if (productToAdd) {
        const qtdDisponivel = getQuantidade(productId);
        if (qtdDisponivel !== null && qtdDisponivel < 1) {
          return;
        }
        newCart.push({ ...productToAdd, quantity: 1 });
      }
    }

    setCart(newCart);
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(newCart));
    
    if (cupomAplicado) {
      const newGrouped = newCart.reduce((acc, product) => {
        const existing = acc.find(p => p.id === product.id);
        const calculated = calculateProductPrice(product);
        const quantity = product.quantity || 1;
        
        if (existing) {
          existing.quantity += quantity;
          existing.totalPrice += calculated.totalPrice * quantity;
        } else {
          acc.push({
            ...product,
            quantity: quantity,
            totalPrice: calculated.totalPrice * quantity
          });
        }
        return acc;
      }, []);
      
      const novoTotal = newGrouped.reduce((sum, item) => sum + item.totalPrice, 0);
      
      if (novoTotal < cupomAplicado.minimo) {
        setMensagemCupom({
          texto: `⚠️ Cupom ${cupomAplicado.nome} removido: pedido abaixo de R$ ${cupomAplicado.minimo.toFixed(2)}`,
          tipo: 'info'
        });
        setCupomAplicado(null);
      }
    }
  };

  // ==============================================
  // ✅ GERAR MENSAGEM DO WHATSAPP
  // ==============================================
  const generateWhatsAppMessage = (pedidoMinimoAtual) => {
    const itemsText = groupedCart.map(product => {
      const precoFinal = getPrecoComDesconto(product.id, product.totalPrice);
      const precoExibir = precoFinal !== product.totalPrice ? precoFinal : product.totalPrice;
      
      const idPMG = getIdPmg(product.id);
      
      const baseText = `- (ID ${idPMG}) ${product.name}`;
      
      let linhaProduto;
      if (product.isBox && product.boxWeight) {
        linhaProduto = `${baseText} (${product.quantity}x CX ${product.boxWeight}KG) - R$ ${precoExibir.toFixed(2)}`;
      } else if (product.weight) {
        linhaProduto = `${baseText} (${product.quantity}x ${product.weight}KG) - R$ ${product.unitPrice.toFixed(2)}/KG = R$ ${precoExibir.toFixed(2)}`;
      } else {
        linhaProduto = `${baseText} (${product.quantity}x) - R$ ${precoExibir.toFixed(2)}`;
      }
      
      return linhaProduto;
    }).join('\n\n');

    const cupomText = cupomAtivo
      ? `\n *Pedido usando cupom ${cupomAplicado.nome}*\n`
      : '';

    const campanhaText = campanhaAtiva
      ? `\n *Campanha aplicada: ${dadosDesconto?.nomeCampanha || 'McCain'} (2% de desconto)*\n`
      : '';

    const totalFinal = freteFixoEfetivo
      ? totalComDesconto + VALOR_FRETE_FIXO
      : totalComDesconto;

    const freteText = freteFixoEfetivo
      ? `\n🚚 *Frete: R$ ${VALOR_FRETE_FIXO.toFixed(2)}*\n`
      : '';

    // 🎉 Aviso de promoção quinta-feira
    const promocaoQuintaText = pedidoMinimoAtual === 600
      ? `\n⚡ *PEDIDO MÍNIMO R$ 600* (válido até 11h de quinta)\n` +
        `⚠️ *Apenas para entregas na sexta-feira*\n` +
        `Se sua cidade não tem entrega na sexta, o pedido mínimo volta a ser R$ 900.\n`
      : '';

    const isMobileDevice = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    
    let mensagemTexto;
    
    if (isMobileDevice) {
      mensagemTexto = 
        `🛒 *PEDIDO* 🛒\n\n${itemsText}\n\n` +
        `💰 *TOTAL: R$ ${totalFinal.toFixed(2)}*\n` +
        `${cupomText}` +
        `${campanhaText}` +
        `${freteText}` +
        `${promocaoQuintaText}` +
        `💳 *Pagamento:* ${paymentMethod}\n` +
        `📦 *Entrega:* ${freteFixoEfetivo ? `Frete R$ ${VALOR_FRETE_FIXO.toFixed(2)}` : 'Grátis'}\n\n` +
        `Por favor, confirme meu pedido!`;
    } else {
      mensagemTexto = 
        `*PEDIDO*\n\n${itemsText}\n\n` +
        `*TOTAL: R$ ${totalFinal.toFixed(2)}*\n` +
        `${cupomText}` +
        `${campanhaText}` +
        `${freteText}` +
        `${promocaoQuintaText}` +
        `*Pagamento:* ${paymentMethod}\n` +
        `*Entrega:* ${freteFixoEfetivo ? `Frete R$ ${VALOR_FRETE_FIXO.toFixed(2)}` : 'Grátis'}\n\n` +
        `Por favor, confirme meu pedido!`;
    }

    return `https://wa.me/5511913572902?text=${encodeURIComponent(mensagemTexto)}`;
  };

  // ==============================================
  // ✅ JSX
  // ==============================================
  return (
    <>
      {/* ✅ MENSAGEM INFORMATIVA DE LOGIN */}
      {showLoginMessage && (
        <div style={{
          position: 'fixed',
          top: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          backgroundColor: '#fff3cd',
          color: '#856404',
          padding: '15px 25px',
          borderRadius: '8px',
          zIndex: 9999,
          boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
          border: '2px solid #ffeeba',
          maxWidth: '90%',
          textAlign: 'center',
          display: 'flex',
          alignItems: 'center',
          gap: '15px',
          animation: 'slideDown 0.5s ease-out'
        }}>
          <span style={{ fontSize: '24px' }}>🔑</span>
          <div>
            <strong style={{ fontSize: '16px', display: 'block' }}>
              Você está sendo redirecionado para a página de login
            </strong>
            <span style={{ fontSize: '14px' }}>
              {(() => {
                const currentPath = window.location.pathname;
                if (currentPath && currentPath.includes('/produto/')) {
                  return '📦 Após o login, você voltará para o produto que estava vendo';
                }
                return '🛍️ Após o login, você voltará para a página de ofertas';
              })()}
            </span>
          </div>
          <button
            onClick={dismissLoginMessage}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '20px',
              cursor: 'pointer',
              color: '#856404',
              padding: '0 5px'
            }}
          >
            ✕
          </button>
        </div>
      )}

      {/* Botão flutuante do carrinho */}
      <div style={{
        position: 'fixed',
        right: isMobile ? '20px' : '15px',
        bottom: isMobile ? '20px' : '15px',
        zIndex: 1001,
        display: 'block'
      }}>
        <button 
          onClick={toggleCart}
          style={{
            backgroundColor: '#095400',
            color: 'white',
            border: 'none',
            borderRadius: '50%',
            width: isMobile ? '65px' : '60px',
            height: isMobile ? '65px' : '60px',
            fontSize: isMobile ? '26px' : '24px',
            boxShadow: '0 4px 15px rgba(0,0,0,0.3)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            transition: 'all 0.2s ease',
            zIndex: 1002
          }}
          onMouseOver={(e) => e.target.style.transform = 'scale(1.05)'}
          onMouseOut={(e) => e.target.style.transform = 'scale(1)'}
        >
          🛒 
          {cart.length > 0 && (
            <span style={{
              position: 'absolute',
              top: '-5px',
              right: '-5px',
              backgroundColor: '#E74C3C',
              color: 'white',
              borderRadius: '50%',
              width: isMobile ? '26px' : '24px',
              height: isMobile ? '26px' : '24px',
              fontSize: isMobile ? '13px' : '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 'bold',
              border: '2px solid white'
            }}>
              {cart.length}
            </span>
          )}
        </button>

        {showAddedFeedback && (
          <div style={{
            position: 'absolute',
            top: '-15px',
            right: '-15px',
            backgroundColor: '#27AE60',
            color: 'white',
            borderRadius: '15px',
            padding: isMobile ? '6px 12px' : '4px 8px',
            fontSize: isMobile ? '13px' : '12px',
            fontWeight: 'bold',
            animation: 'fadeInOut 2s ease-in-out',
            zIndex: 1002,
            whiteSpace: 'nowrap'
          }}>
            ✅ Item adicionado!
          </div>
        )}
      </div>

      {/* Overlay para mobile */}
      {isMobile && isOpen && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.6)',
            zIndex: 999,
            backdropFilter: 'blur(3px)'
          }}
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Container principal do carrinho */}
      <div 
        className={!isMobile && !isCollapsed ? 'cart-container-anim' : ''}
        style={{
          position: 'fixed',
          right: isMobile ? (isOpen ? '0' : '-100%') : (isCollapsed ? '-380px' : '15px'),
          bottom: isMobile ? '0' : 'auto',
          top: isMobile ? 'auto' : '15px',
          width: isMobile ? '100%' : '380px',
          height: isMobile ? '85vh' : 'auto',
          backgroundColor: '#fff',
          borderRadius: isMobile ? '20px 20px 0 0' : '12px',
          boxShadow: '0 -5px 25px rgba(0, 0, 0, 0.15)',
          padding: isMobile ? '20px 15px' : '15px',
          zIndex: 1000,
          maxHeight: isMobile ? '85vh' : '85vh',
          overflowY: 'auto',
          overflowX: 'hidden',
          transition: isMobile ? 'transform 0.3s ease-out' : 'right 0.3s ease-in-out',
          boxSizing: 'border-box',
          transform: isMobile ? (isOpen ? 'translateY(0)' : 'translateY(100%)') : 'none',
          opacity: isMobile ? (isOpen ? 1 : 0) : (isCollapsed ? 0 : 1),
          pointerEvents: isMobile ? (isOpen ? 'auto' : 'none') : (isCollapsed ? 'none' : 'auto')
        }}
      >
        
        {/* Header do carrinho */}
        <div style={{
          position: 'sticky',
          top: 0,
          backgroundColor: '#fff',
          paddingBottom: '12px',
          zIndex: 1,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '2px solid #f0f0f0',
          marginBottom: '15px'
        }}>
          <h2 style={{ 
            fontSize: isMobile ? '18px' : '16px', 
            fontWeight: 700, 
            margin: 0, 
            color: '#2C3E50',
            paddingLeft: '5px'
          }}>
            🛒 Seu Carrinho ({cart.length})
          </h2>
          <button 
            onClick={toggleCart}
            className="cart-close-btn"
            style={{
              fontSize: isMobile ? '24px' : '20px'
            }}
          >
            ×
          </button>
        </div>

        {/* 🚚 BANNER DE PEDIDO MÍNIMO DINÂMICO */}
        <div style={{
          backgroundColor: FRETE_FIXO_ATIVO ? '#FFF3E0' : '#E8F5E8',
          color: FRETE_FIXO_ATIVO ? '#E65100' : '#27AE60',
          padding: isMobile ? '12px' : '10px',
          borderRadius: '8px',
          textAlign: 'center',
          marginBottom: '15px',
          fontSize: isMobile ? '13px' : '12px',
          fontWeight: 700,
          border: `1px solid ${FRETE_FIXO_ATIVO ? '#FFE0B2' : '#C8E6C9'}`,
          lineHeight: '1.3'
        }}>
          {FRETE_FIXO_ATIVO ? (
            <>
              🚚 PEDIDO MÍNIMO R$ {pedidoMinimo.toFixed(2)}
              <br />
              <span style={{ fontSize: isMobile ? '12px' : '11px', fontWeight: 600 }}>
                ABAIXO DISSO, PAGUE FRETE DE R$ {VALOR_FRETE_FIXO.toFixed(2)}
              </span>
            </>
          ) : (
            <>🚚 FRETE GRÁTIS • PEDIDO MÍNIMO R$ {pedidoMinimo.toFixed(2)}</>
          )}
        </div>

{/* 🎉 Aviso de promoção quinta-feira */}
{PROMOCAO_QUINTA_ATIVA && pedidoMinimo === 600 && (
  <div style={{
    backgroundColor: '#FFF3E0',
    color: '#E65100',
    padding: isMobile ? '12px' : '10px',
    borderRadius: '8px',
    marginBottom: '15px',
    textAlign: 'center',
    fontSize: isMobile ? '12px' : '11px',
    fontWeight: 600,
    border: '2px solid #FFE0B2',
    lineHeight: '1.4'
  }}>
    🎉 PEDIDO MÍNIMO R$ 600 VÁLIDO ATÉ 11H DE QUINTA!
    <br />
    <span style={{ fontSize: isMobile ? '11px' : '10px', fontWeight: 'normal' }}>
      ⚠️ Válido apenas para entregas na sexta-feira
    </span>
  </div>
)}

        {groupedCart.length === 0 ? (
          <div style={{ 
            textAlign: 'center', 
            padding: '30px 15px', 
            color: '#7F8C8D' 
          }}>
            <div style={{ fontSize: '40px', marginBottom: '10px' }}>🛒</div>
            <p style={{ fontSize: '16px', fontWeight: 500, marginBottom: '5px' }}>Seu carrinho está vazio</p>
            <p style={{ fontSize: '14px' }}>Adicione produtos para continuar</p>
          </div>
        ) : (
          <>
            {/* Lista de produtos */}
            <div style={{ 
              marginBottom: '15px', 
              maxHeight: isMobile ? 'calc(85vh - 350px)' : 'calc(85vh - 400px)', 
              overflowY: 'auto',
              paddingRight: '5px'
            }}>
              {groupedCart.map((product) => {
                const calculated = calculateProductPrice(product);
                const isElegivel = !PRODUTOS_EM_OFERTA.includes(product.id);
                const precoComDesconto = getPrecoComDesconto(product.id, product.totalPrice);
                const temDesconto = precoComDesconto !== product.totalPrice;
                const qtdDisponivel = getQuantidade(product.id);
                
                return (
                  <div 
                    key={`${product.id}-${product.quantity}`} 
                    className="cart-item"
                    style={{ 
                      padding: isMobile ? '15px 0' : '12px 0', 
                      borderBottom: '2px solid #f8f9fa',
                      backgroundColor: '#fff',
                      borderRadius: '6px',
                      marginBottom: '6px',
                      opacity: cupomAtivo && !isElegivel ? 0.7 : 1
                    }}
                  >
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'flex-start', 
                      gap: isMobile ? '12px' : '10px',
                      marginBottom: '10px'
                    }}>
                      <img 
                        src={product.image} 
                        alt={product.name}
                        style={{ 
                          width: isMobile ? '60px' : '50px', 
                          height: isMobile ? '60px' : '50px', 
                          borderRadius: '6px', 
                          objectFit: 'cover', 
                          border: '1px solid #eee',
                          flexShrink: 0
                        }}
                      />
                      <div style={{ 
                        flex: 1, 
                        minWidth: 0,
                        paddingRight: '5px'
                      }}>
                        <p style={{ 
                          fontWeight: 600, 
                          margin: '0 0 5px 0', 
                          color: '#2C3E50', 
                          fontSize: isMobile ? '14px' : '13px',
                          lineHeight: '1.3',
                          wordWrap: 'break-word'
                        }}>
                          {product.name}
                          
                          {isOfertaRelampago(product.id) && (
                            <span style={{
                              display: 'inline-block',
                              marginLeft: '6px',
                              padding: '2px 8px',
                              backgroundColor: '#FF1744',
                              color: 'white',
                              borderRadius: '12px',
                              fontSize: '10px',
                              fontWeight: 700,
                              textTransform: 'uppercase'
                            }}>
                              ⚡ RELÂMPAGO
                            </span>
                          )}
                          
                          {!isOfertaRelampago(product.id) && PRODUTOS_EM_OFERTA.includes(product.id) && (
                            <span style={{
                              display: 'inline-block',
                              marginLeft: '6px',
                              padding: '2px 6px',
                              backgroundColor: '#FF6B6B',
                              color: 'white',
                              borderRadius: '12px',
                              fontSize: '10px',
                              fontWeight: 700
                            }}>
                              OFERTA
                            </span>
                          )}
                          
                          {temDesconto && !isOfertaRelampago(product.id) && !PRODUTOS_EM_OFERTA.includes(product.id) && (cupomAtivo || campanhaAtiva) && (
                            <span style={{
                              display: 'inline-block',
                              marginLeft: '6px',
                              padding: '2px 6px',
                              backgroundColor: '#27AE60',
                              color: 'white',
                              borderRadius: '12px',
                              fontSize: '10px',
                              fontWeight: 700
                            }}>
                              {cupomAtivo ? `${cupomAplicado?.desconto}% OFF` : `2% OFF`}
                            </span>
                          )}
                        </p>
                        {product.isBox && product.boxWeight ? (
                          <p style={{ 
                            margin: '2px 0 0', 
                            fontSize: isMobile ? '12px' : '11px', 
                            color: '#666',
                            lineHeight: '1.2'
                          }}>
                            📦 {product.quantity}x Caixa • {product.boxWeight}KG
                          </p>
                        ) : calculated.weight ? (
                          <p style={{ 
                            margin: '2px 0 0', 
                            fontSize: isMobile ? '12px' : '11px', 
                            color: '#666',
                            lineHeight: '1.2'
                          }}>
                            ⚖️ {product.quantity}x • {calculated.weight} KG × R$ {calculated.unitPrice.toFixed(2)}/KG
                          </p>
                        ) : (
                          <p style={{ 
                            margin: '2px 0 0', 
                            fontSize: isMobile ? '12px' : '11px', 
                            color: '#666',
                            lineHeight: '1.2'
                          }}>
                            📋 {product.quantity}x • R$ {calculated.unitPrice.toFixed(2)}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Controles de quantidade e preço */}
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'space-between',
                      marginTop: '10px',
                      paddingLeft: isMobile ? '0' : '60px'
                    }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <div style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: isMobile ? '10px' : '6px',
                          background: '#f8f9fa',
                          borderRadius: '20px',
                          padding: isMobile ? '6px 10px' : '4px 8px'
                        }}>
                          <button
                            onClick={() => {
                              adjustQuantity(product.id, -1);
                              setInputQuantities(prev => ({
                                ...prev,
                                [product.id]: undefined
                              }));
                            }}
                            className="cart-qty-btn cart-qty-minus"
                            style={{
                              width: isMobile ? '28px' : '24px',
                              height: isMobile ? '28px' : '24px',
                              fontSize: isMobile ? '16px' : '14px'
                            }}
                          > - </button>
                          
                          <input
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            value={inputQuantities[product.id] !== undefined ? inputQuantities[product.id] : product.quantity}
                            onChange={(e) => {
                              const value = e.target.value.replace(/\D/g, '');
                              
                              setInputQuantities(prev => ({
                                ...prev,
                                [product.id]: value
                              }));
                              
                              if (value !== '') {
                                const newQuantity = Number(value);
                                if (newQuantity >= 1) {
                                  handleQuantityChange(product.id, newQuantity);
                                }
                              }
                            }}
                            onBlur={(e) => {
                              const value = e.target.value.replace(/\D/g, '');
                              
                              if (value === '' || parseInt(value) <= 0) {
                                handleQuantityChange(product.id, 1);
                                setInputQuantities(prev => ({
                                  ...prev,
                                  [product.id]: undefined
                                }));
                              } else {
                                const newQuantity = parseInt(value);
                                if (newQuantity > 999) {
                                  handleQuantityChange(product.id, 999);
                                  setInputQuantities(prev => ({
                                    ...prev,
                                    [product.id]: '999'
                                  }));
                                } else {
                                  handleQuantityChange(product.id, newQuantity);
                                  setInputQuantities(prev => ({
                                    ...prev,
                                    [product.id]: undefined
                                  }));
                                }
                              }
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.target.blur();
                              }
                            }}
                            className="cart-qty-input"
                            style={{
                              width: isMobile ? '40px' : '35px',
                              padding: isMobile ? '6px 2px' : '4px 2px',
                              fontSize: isMobile ? '14px' : '12px'
                            }}
                          />
                          
                          <button
                            onClick={() => {
                              adjustQuantity(product.id, 1);
                              setInputQuantities(prev => ({
                                ...prev,
                                [product.id]: undefined
                              }));
                            }}
                            className="cart-qty-btn cart-qty-plus"
                            style={{
                              width: isMobile ? '28px' : '24px',
                              height: isMobile ? '28px' : '24px',
                              fontSize: isMobile ? '16px' : '14px'
                            }}
                          > + </button>
                        </div>

                        {/* 🔔 MENSAGEM DE ALERTA DE ESTOQUE */}
                        {(() => {
                          const noLimite = qtdDisponivel !== null && product.quantity >= qtdDisponivel;
                          const estoqueBaixo = qtdDisponivel !== null && qtdDisponivel < 10;

                          if (!noLimite && !estoqueBaixo) return null;

                          return (
                            <div style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px',
                              fontSize: '11px',
                              color: '#E74C3C',
                              fontWeight: '600',
                              paddingLeft: '8px',
                              lineHeight: '1.2'
                            }}>
                              <span style={{ fontSize: '12px' }}>⚠️</span>
                              <span>
                                {noLimite
                                  ? `Máximo em estoque: ${qtdDisponivel} un`
                                  : `Apenas ${qtdDisponivel} un em estoque`}
                              </span>
                            </div>
                          );
                        })()}
                      </div>
                      
                      <div style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: isMobile ? '12px' : '8px' 
                      }}>
                        <div style={{ textAlign: 'right' }}>
                          {temDesconto && (cupomAtivo || campanhaAtiva) ? (
                            <>
                              <p style={{ 
                                fontWeight: 700, 
                                margin: 0, 
                                color: '#27AE60', 
                                fontSize: isMobile ? '15px' : '14px'
                              }}>
                                R$ {precoComDesconto.toFixed(2)}
                              </p>
                              <p style={{ 
                                margin: 0, 
                                color: '#999', 
                                fontSize: isMobile ? '11px' : '10px',
                                textDecoration: 'line-through'
                              }}>
                                R$ {product.totalPrice.toFixed(2)}
                              </p>
                            </>
                          ) : (
                            <p style={{ 
                              fontWeight: 700, 
                              margin: 0, 
                              color: '#E74C3C', 
                              fontSize: isMobile ? '15px' : '14px'
                            }}>
                              R$ {product.totalPrice.toFixed(2)}
                            </p>
                          )}
                        </div>
                        <button
                          onClick={() => {
                            handleRemoveFromCart(product.id);
                            setInputQuantities(prev => ({
                              ...prev,
                              [product.id]: undefined
                            }));
                          }}
                          className="cart-remove-btn"
                          style={{
                            width: isMobile ? '32px' : '28px',
                            height: isMobile ? '32px' : '28px',
                            fontSize: isMobile ? '16px' : '14px'
                          }}
                        > × </button>
                      </div>
                    </div>

                    {/* Mostra o desconto distribuído */}
                    {dadosDesconto && dadosDesconto.itensComDesconto[product.id] && (
                      <div style={{
                        marginTop: '8px',
                        padding: '5px 10px',
                        backgroundColor: '#E8F5E8',
                        borderRadius: '6px',
                        fontSize: '11px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        border: '1px solid #C8E6C9'
                      }}>
                        <span style={{ color: '#27AE60' }}>
                          Desconto distribuído ({dadosDesconto.percentualAplicado}%):
                        </span>
                        <span style={{ fontWeight: 600, color: '#27AE60' }}>
                          - R$ {dadosDesconto.itensComDesconto[product.id].descontoAplicado.toFixed(2)}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* AVISO DE PAGAMENTO */}
            <div style={{ 
              backgroundColor: '#FFF3E0', 
              color: '#E65100', 
              padding: isMobile ? '12px' : '10px', 
              borderRadius: '8px', 
              marginBottom: '15px', 
              textAlign: 'center',
              border: '1px solid #FFE0B2',
              fontSize: isMobile ? '12px' : '11px',
              fontWeight: 500
            }}>
              ⚠️ Não aceitamos pagamento antecipado, pague no ato da entrega
            </div>

            {/* AVISO DA CAMPANHA ATIVA */}
            {CAMPANHA_MCCAIN_CART.ativa && campanhaAtiva && (
              <div style={{
                backgroundColor: '#E8F5E8',
                padding: '12px',
                borderRadius: '8px',
                marginBottom: '15px',
                border: '2px solid #66BB6A',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '20px', marginBottom: '4px' }}>🎉</div>
                <p style={{ margin: 0, color: '#1B5E20', fontWeight: 600, fontSize: '14px' }}>
                  Parabéns! Você ganhou 2% de desconto!
                </p>
                <p style={{ margin: '5px 0 0', color: '#2E7D32', fontSize: '12px' }}>
                  Campanha ativada: {dadosDesconto?.nomeCampanha || 'McCain'}
                  <br />
                  Desconto distribuído entre os itens elegíveis
                  <br />
                  ( Não aplicado para produtos em oferta )
                </p>
              </div>
            )}

            {/* Resumo do pedido */}
            <div style={{ 
              backgroundColor: '#F8F9FA', 
              padding: isMobile ? '15px' : '12px', 
              borderRadius: '10px', 
              marginBottom: '15px', 
              border: '2px solid #E9ECEF' 
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                <span style={{ color: '#495057', fontSize: isMobile ? '14px' : '13px' }}>Subtotal:</span>
                <span style={{ fontWeight: 600, fontSize: isMobile ? '14px' : '13px' }}>R$ {totalSemDesconto.toFixed(2)}</span>
              </div>
              
              {dadosDesconto && dadosDesconto.totalDesconto > 0 && (
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  marginBottom: '10px',
                  color: '#27AE60',
                  fontSize: isMobile ? '12px' : '11px'
                }}>
                  <span style={{ 
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: '220px'
                  }}>
                    {cupomAtivo ? (
                      <>🏷️ Desconto ({cupomAplicado.nome} - {cupomAplicado.desconto}%):</>
                    ) : campanhaAtiva ? (
                      <>🎁 Desconto Campanha (2%):</>
                    ) : null}
                  </span>
                  <span style={{ 
                    fontWeight: 600, 
                    marginLeft: '8px',
                    whiteSpace: 'nowrap'
                  }}>
                    - R$ {dadosDesconto.totalDesconto.toFixed(2)}
                  </span>
                </div>
              )}

              {/* 🔥 CAMPO FRETE ÚNICO: mostra Grátis OU R$ 50 */}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ color: '#495057', fontSize: isMobile ? '14px' : '13px' }}>Frete:</span>
                <span style={{ 
                  color: freteFixoEfetivo ? '#E65100' : '#27AE60', 
                  fontWeight: 600, 
                  fontSize: isMobile ? '14px' : '13px' 
                }}>
                  {freteFixoEfetivo ? `R$ ${VALOR_FRETE_FIXO.toFixed(2)}` : 'Grátis'}
                </span>
              </div>

              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                paddingTop: '12px', 
                borderTop: '2px solid #DEE2E6' 
              }}>
                <span style={{ fontWeight: 700, fontSize: isMobile ? '15px' : '14px' }}>Total:</span>
                <span style={{ 
                  fontWeight: 700, 
                  color: (cupomAtivo || campanhaAtiva) ? '#27AE60' : '#E74C3C', 
                  fontSize: isMobile ? '16px' : '15px' 
                }}>
                  R$ {totalComFreteFixo.toFixed(2)}
                </span>
              </div>
            </div>

            {/* SEÇÃO DE CUPOM */}
            {(!CAMPANHA_MCCAIN_CART.ativa || !campanhaAtiva) && (
              <div style={{
                backgroundColor: '#F8F9FA',
                borderRadius: '10px',
                marginBottom: '15px',
                border: '2px solid #E9ECEF',
                overflow: 'hidden'
              }}>
                <div 
                  onClick={() => setCupomExpanded(!cupomExpanded)}
                  style={{
                    padding: '12px 15px',
                    backgroundColor: cupomAplicado ? '#E8F5E8' : '#F8F9FA',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderBottom: cupomExpanded ? '2px solid #E9ECEF' : 'none',
                    transition: 'all 0.2s'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ 
                      fontSize: isMobile ? '16px' : '15px',
                      color: cupomAplicado ? '#27AE60' : '#2C3E50',
                      fontWeight: 600
                    }}>
                      {cupomAplicado ? (
                        <>🏷️ Cupom aplicado: <span style={{ color: '#27AE60' }}>{cupomAplicado.nome}</span></>
                      ) : (
                        '🏷️ Aplicar Desconto'
                      )}
                    </span>
                    {cupomAplicado && (
                      <span style={{
                        backgroundColor: '#27AE60',
                        color: 'white',
                        padding: '2px 8px',
                        borderRadius: '12px',
                        fontSize: '11px',
                        fontWeight: 600
                      }}>
                        {cupomAplicado.desconto}% OFF
                      </span>
                    )}
                  </div>
                  <span style={{
                    fontSize: '18px',
                    color: '#095400',
                    transform: cupomExpanded ? 'rotate(180deg)' : 'rotate(0)',
                    transition: 'transform 0.3s'
                  }}>
                    ▼
                  </span>
                </div>

                <div style={{
                  maxHeight: cupomExpanded ? '300px' : '0',
                  padding: cupomExpanded ? '15px' : '0 15px',
                  overflow: 'hidden',
                  transition: 'all 0.3s ease-in-out',
                  opacity: cupomExpanded ? 1 : 0
                }}>
                  
                  {!cupomAplicado ? (
                    <div style={{ display: 'flex', gap: '8px', marginBottom: '15px' }}>
                      <input
                        type="text"
                        value={cupomInput}
                        onChange={(e) => setCupomInput(e.target.value)}
                        placeholder="Digite PEDIDO1000 ou PEDIDO2000"
                        style={{
                          flex: 1,
                          padding: isMobile ? '12px' : '10px',
                          border: '2px solid #E9ECEF',
                          borderRadius: '8px',
                          fontSize: isMobile ? '14px' : '13px',
                          outline: 'none',
                          transition: 'border 0.2s',
                          textTransform: 'uppercase',
                          backgroundColor: '#fff'
                        }}
                        onFocus={(e) => e.target.style.borderColor = '#095400'}
                        onBlur={(e) => e.target.style.borderColor = '#E9ECEF'}
                        onKeyPress={(e) => e.key === 'Enter' && aplicarCupom()}
                      />
                      <button
                        onClick={aplicarCupom}
                        className="cart-cupom-btn"
                        style={{
                          padding: isMobile ? '0 15px' : '0 12px',
                          fontSize: isMobile ? '14px' : '13px'
                        }}
                      >
                        Aplicar
                      </button>
                    </div>
                  ) : (
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      backgroundColor: '#E8F5E8',
                      padding: '10px',
                      borderRadius: '8px',
                      border: '1px solid #C8E6C9',
                      marginBottom: '15px'
                    }}>
                      <div>
                        <span style={{ 
                          fontWeight: 700, 
                          color: '#27AE60',
                          fontSize: isMobile ? '14px' : '13px'
                        }}>
                          {cupomAplicado.nome}
                        </span>
                        <span style={{ 
                          display: 'block',
                          fontSize: isMobile ? '12px' : '11px',
                          color: '#1B5E20'
                        }}>
                          {cupomAplicado.desconto}% distribuído entre os itens
                        </span>
                      </div>
                      <button
                        onClick={removerCupom}
                        style={{
                          backgroundColor: '#E74C3C',
                          color: 'white',
                          border: 'none',
                          borderRadius: '6px',
                          padding: '5px 10px',
                          fontSize: '12px',
                          cursor: 'pointer',
                          transition: 'all 0.2s'
                        }}
                        onMouseOver={(e) => e.target.style.backgroundColor = '#C0392B'}
                        onMouseOut={(e) => e.target.style.backgroundColor = '#E74C3C'}
                      >
                        Remover
                      </button>
                    </div>
                  )}

                  {mensagemCupom.texto && (
                    <div style={{
                      marginBottom: '15px',
                      padding: '8px',
                      borderRadius: '6px',
                      fontSize: isMobile ? '12px' : '11px',
                      backgroundColor: 
                        mensagemCupom.tipo === 'sucesso' ? '#E8F5E8' :
                        mensagemCupom.tipo === 'erro' ? '#FFEBEE' : '#F8F9FA',
                      color: 
                        mensagemCupom.tipo === 'sucesso' ? '#27AE60' :
                        mensagemCupom.tipo === 'erro' ? '#E74C3C' : '#2C3E50',
                      border: `1px solid ${
                        mensagemCupom.tipo === 'sucesso' ? '#C8E6C9' :
                        mensagemCupom.tipo === 'erro' ? '#FFCDD2' : '#E9ECEF'
                      }`
                    }}>
                      {mensagemCupom.texto}
                    </div>
                  )}

                  <div style={{
                    fontSize: isMobile ? '11px' : '10px',
                    color: '#666',
                    borderTop: '2px dashed #E9ECEF',
                    paddingTop: '10px'
                  }}>
                    <div style={{ fontWeight: 600, marginBottom: '5px', color: '#2C3E50' }}>Cupons disponíveis:</div>
                    {Object.values(CUPONS).map(cupom => (
                      <div key={cupom.nome} style={{ marginBottom: '3px' }}>
                        <strong style={{ color: '#095400' }}>{cupom.nome}</strong>: {cupom.descricao}
                      </div>
                    ))}
                    <div style={{ marginTop: '5px', color: '#999' }}>
                      * Desconto não aplicado para produtos em ofertas
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* AVISO QUANDO CAMPANHA ESTÁ ATIVA E QUALIFICADA */}
            {CAMPANHA_MCCAIN_CART.ativa && campanhaAtiva && (
              <div style={{
                padding: '10px',
                backgroundColor: '#FFF3E0',
                borderRadius: '8px',
                marginBottom: '15px',
                border: '1px solid #FFE0B2',
                textAlign: 'center',
                fontSize: isMobile ? '12px' : '11px',
                color: '#E65100'
              }}>
                ⚠️ Cupons indisponíveis enquanto a campanha estiver ativa
              </div>
            )}

            {/* SEGUNDO AVISO DE PAGAMENTO */}
            <div style={{ 
              backgroundColor: '#FFF3E0', 
              color: '#E65100', 
              padding: isMobile ? '12px' : '10px', 
              borderRadius: '8px', 
              marginBottom: '15px', 
              textAlign: 'center',
              border: '1px solid #FFE0B2',
              fontSize: isMobile ? '12px' : '11px',
              fontWeight: 500
            }}>
              ⚠️ Não aceitamos pagamento antecipado, pague no ato da entrega
            </div>

            {/* 🚚 OPÇÃO DE PAGAR FRETE QUANDO ABAIXO DO MÍNIMO */}
            {freteFixoDisponivel && (
              <div style={{
                backgroundColor: freteFixoSelecionado ? '#E8F5E8' : '#FFF3E0',
                border: `2px solid ${freteFixoSelecionado ? '#66BB6A' : '#FFE0B2'}`,
                borderRadius: '10px',
                padding: isMobile ? '14px' : '12px',
                marginBottom: '15px',
                transition: 'all 0.2s'
              }}>
                <label style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '10px',
                  cursor: 'pointer',
                  fontSize: isMobile ? '13px' : '12px',
                  color: '#2C3E50'
                }}>
                  <input
                    type="checkbox"
                    checked={freteFixoSelecionado}
                    onChange={(e) => setFreteFixoSelecionado(e.target.checked)}
                    style={{
                      marginTop: '2px',
                      accentColor: '#27AE60',
                      width: isMobile ? '18px' : '16px',
                      height: isMobile ? '18px' : '16px',
                      flexShrink: 0
                    }}
                  />
                  <div>
                    <strong style={{ 
                      display: 'block', 
                      color: freteFixoSelecionado ? '#27AE60' : '#E65100',
                      fontSize: isMobile ? '14px' : '13px',
                      marginBottom: '4px'
                    }}>
                      🚚 Pagar frete de R$ {VALOR_FRETE_FIXO.toFixed(2)} e finalizar
                    </strong>
                    <span style={{ color: '#666', lineHeight: '1.3' }}>
                      Seu pedido está abaixo do mínimo de R$ {pedidoMinimo.toFixed(2)}.
                      Selecione esta opção para pagar o frete de R$ {VALOR_FRETE_FIXO.toFixed(2)} e finalizar mesmo assim.
                    </span>
                  </div>
                </label>
              </div>
            )}

            {/* Seleção de pagamento */}
            <div style={{ marginBottom: '20px' }}>
              <h3 style={{ 
                fontSize: isMobile ? '15px' : '14px', 
                fontWeight: 700, 
                marginBottom: '12px', 
                color: '#2C3E50' 
              }}>
                💳 Forma de Pagamento
              </h3>
              <div style={{ display: 'grid', gap: '8px' }}>
                {['Dinheiro', 'Cartão de Débito', 'Cartão de Crédito'].map(method => (
                  <label 
                    key={method} 
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      padding: isMobile ? '12px 10px' : '10px 12px', 
                      borderRadius: '8px', 
                      background: paymentMethod === method ? '#E8F5E9' : '#FAFAFA', 
                      border: `2px solid ${paymentMethod === method ? '#2ECC71' : '#EEE'}`, 
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      fontSize: isMobile ? '14px' : '13px'
                    }}
                  >
                    <input 
                      type="radio" 
                      name="payment" 
                      value={method} 
                      checked={paymentMethod === method} 
                      onChange={() => setPaymentMethod(method)} 
                      style={{ 
                        marginRight: '12px', 
                        accentColor: '#2ECC71',
                        width: isMobile ? '16px' : '14px',
                        height: isMobile ? '16px' : '14px'
                      }} 
                    />
                    {method}
                  </label>
                ))}
              </div>
            </div>

            {/* BOTÃO FINALIZAR */}
            <button
              onClick={finalizarPedido}
              disabled={!isTotalValid || !paymentMethod || finalizando}
              className="cart-finalizar-btn"
              style={{ 
                padding: isMobile ? '16px' : '14px', 
                fontSize: isMobile ? '15px' : '14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            > 
              {finalizando ? (
                '🔄 Finalizando...'
              ) : (
                <>
                  {user ? (
                    <>
                      <img
                        src="/logofinalizar.png"
                        alt="Finalizar"
                        style={{
                          width: isMobile ? '20px' : '18px',
                          height: isMobile ? '20px' : '18px',
                          objectFit: 'contain',
                          display: 'inline-block',
                          verticalAlign: 'middle'
                        }}
                      />
                      FINALIZAR PEDIDO
                    </>
                  ) : (
                    '🔑 FAZER LOGIN PARA FINALIZAR'
                  )}
                </>
              )}
            </button>

            {!isTotalValid && !freteFixoEfetivo && (
              <p style={{ 
                color: '#E74C3C', 
                textAlign: 'center', 
                marginTop: '12px', 
                fontSize: isMobile ? '12px' : '11px',
                fontWeight: 500
              }}>
                ❌ O pedido mínimo é R$ {pedidoMinimo.toFixed(2)}
                {(cupomAtivo || campanhaAtiva) && ` (com desconto aplicado)`}
                {pedidoMinimo === 600 && (
                  <span style={{ 
                    display: 'block', 
                    fontSize: isMobile ? '11px' : '10px', 
                    color: '#E65100', 
                    marginTop: '4px',
                    fontWeight: 600
                  }}>
                    ⚠️ Válido apenas para entregas na sexta-feira
                  </span>
                )}
              </p>
            )}

            {freteFixoEfetivo && (
              <p style={{
                color: '#27AE60',
                textAlign: 'center',
                marginTop: '12px',
                fontSize: isMobile ? '12px' : '11px',
                fontWeight: 600
              }}>
                ✅ Frete de R$ {VALOR_FRETE_FIXO.toFixed(2)} aplicado! Você pode finalizar o pedido.
              </p>
            )}
          </>
        )}
      </div>

      <style>{`
        @keyframes spin { 
          0% { transform: rotate(0deg); } 
          100% { transform: rotate(360deg); } 
        }
        @keyframes fadeInOut {
          0% { opacity: 0; transform: translateY(10px); }
          20% { opacity: 1; transform: translateY(0); }
          80% { opacity: 1; transform: translateY(0); }
          100% { opacity: 0; transform: translateY(-10px); }
        }
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateX(-50%) translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(-50%) translateY(0);
          }
        }
        
        @media (max-width: 768px) {
          ::-webkit-scrollbar {
            width: 6px;
          }
          ::-webkit-scrollbar-track {
            background: #f1f1f1;
          }
          ::-webkit-scrollbar-thumb {
            background: #095400;
            border-radius: 10px;
          }
        }
      `}</style>
    </>
  );
};

export default Cart;
