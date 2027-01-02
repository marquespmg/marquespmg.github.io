import React, { useState, useEffect, useRef } from 'react';
import Cart from './Cart';
import { supabase } from '../lib/supabaseClient';
import Link from 'next/link';
import useTrackUser from '../hook/useTrackUser';
import { useRouter } from 'next/router';
import marcasMap from '../public/marcas.json';   // 👈 NOVA LINHA
import descricoesMap from '../public/descricoes.json';   // 👈 NOVA LINHA

// ========== DETECTAR SE ESTÁ RODANDO DENTRO DO APP ========== //
const isRunningInApp = () => {
  if (typeof window === 'undefined') return false;
  
  const ua = navigator.userAgent.toLowerCase();
  
  // Detecta WebView do Android
  const isWebView = ua.includes('wv') || 
                    ua.includes('androidwebview') ||
                    (ua.includes('android') && !ua.includes('chrome'));
  
  // Detecta PWA (app instalado)
  const isPWA = window.matchMedia('(display-mode: standalone)').matches || 
                window.navigator.standalone === true;
  
  return isWebView || isPWA;
};

// ========== DADOS DAS CIDADES ========== //
const citiesData = {
sp: {
  title: "🏢 Estado de São Paulo",
  regions: [
    'AGUAÍ - SP', 'ÁGUAS DA PRATA', 'ÁGUAS DE LINDÓIA', 'ÁGUAS DE SANTA BARBARA', 
    'ÁGUAS DE SÃO PEDRO', 'AGUDOS', 'ALAMBARI', 'ALTAIR', 'ALTINÓPOLIS', 
    'ALUMINIO', 'ALVARES FLORENCE', 'AMERICANA', 'AMÉRICO BRASILIENSE', 
    'AMERICO CAMPOS', 'AMPARO', 'ANALÂNDIA', 'ANGATUBA', 'APARECIDA', 'APIAÍ', 
    'ARAÇARIGUAMA', 'ARAÇATUBA', 'ARAÇOIABA DA SERRA', 'ARANDU', 'ARAPEI', 
    'ARARAQUARA', 'ARARAS', 'AREALVA', 'AREIOPOLIS', 'ARTHUR NOGUEIRA', 'ARUJA', 
    'ASSIS', 'ATIBAIA', 'AURIFLAMA', 'AVARÉ', 'BADY BASSITT', 'BANANAL', 
    'BARÃO DE ANTONINA', 'BARIRI', 'BARRA BONITA', 'BARRETOS', 'BARRINHA', 
    'BARUERI', 'BATATAIS', 'BAURU', 'BEBEDOURO', 'BERNARDINO DE CAMPOS', 
    'BERTIOGA', 'BILAC', 'BIRIGUI', 'BIRITIBA-MIRIM', 'BOA ESPERANÇA DO SUL', 
    'BOFETE', 'BOITUVA', 'BOM JESUS DOS PERDOES', 'BOM SUCESSO DE ITARARÉ', 
    'BORBOREMA', 'BOTUCATU', 'BRAGANÇA PAULISTA', 'BRODOWSKI', 'BROTAS', 'BURI', 
    'CABREUVA', 'CAÇAPAVA', 'CACHOEIRA PAULISTA', 'CACONDE', 'CAIEIRAS', 
    'CAJAMAR', 'CAJATI', 'CAJOBI', 'CAJURU', 'CAMPANHA', 'CAMPINAS', 
    'CAMPO LIMPO PAULISTA', 'CAMPOS DO JORDÃO', 'CANANEIA', 'CANAS', 'CANITAR', 
    'CAPAO BONITO', 'CAPELA DO ALTO', 'CAPIVARI', 'CARAGUATATUBA', 'CARAPICUIBA', 
    'CASA BRANCA', 'CASSIA DOS COQUEIROS', 'CATANDUVA', 'CAUCAIA DO ALTO', 
    'CEDRAL', 'CERQUEIRA CESAR', 'CERQUILHO', 'CESARIO LANGE', 'CHARQUEADA', 
    'CHAVANTES', 'COLINA', 'COLOMBIA', 'CONCHAL', 'CONCHAS', 'CORDEIRÓPOLIS', 
    'CORONEL MACEDO', 'CORUMBATAÍ', 'COSMÓPOLIS', 'COSMORAMA', 'COTIA', 
    'CRAVINHOS', 'CRUZEIRO', 'CUBATÃO', 'CUNHA', 'DESCALVADO', 'DIADEMA', 
    'DIVINOLÂNDIA', 'DOBRADA', 'DOIS CORREGOS', 'DOURADO SP', 'DUARTINA', 
    'ELDORADO', 'ELIAS FAUSTO', 'ELISIARIO', 'EMBAUBA', 'EMBU GUAÇU', 
    'ENGENHEIRO COELHO', 'ESPÍRITO SANTO DO PINHAL', 'ESPÍRITO SANTO DO TURVO', 
    'ESTIVA GERBI', 'ESTRELA D OESTE', 'FARTURA', 'FERNANDO PRESTES', 
    'FERNANDÓPOLIS', 'FERRAZ DE VASCONCELOS', 'FRANCA', 'FRANCISCO MORATO', 
    'FRANCO DA ROCHA', 'GARÇA', 'GAVIÃO PEIXOTO', 'GUAÍRA', 'GUAPIAÇU', 
    'GUAPIARA', 'GUARÁ', 'GUARACI', 'GUARAREMA', 'GUARATINGUETÁ', 'GUAREÍ', 
    'GUARIBA', 'GUARUJÁ', 'GUARULHOS1', 'GUARULHOS2', 'GUATAPARA', 'GUATAPARÁ', 
    'HOLAMBRA', 'HORTOLANDIA', 'IBATE', 'IBIRÁ', 'IBITINGA', 'IBIUNA', 
    'IGARAÇÚ DO TIETÊ', 'IGARATÁ', 'IGUAPE', 'ILHA BELA NORTE / CENTRO', 
    'ILHA BELA SUL', 'ILHA COMPRIDA', 'INDAIATUBA', 'IPAUSSU', 'IPERÓ', 'IPEUNA', 
    'IPORANGA', 'IPUÃ', 'IRACEMAPOLIS', 'ITABERA', 'ITAI', 'ITAJOBI', 
    'ITANHAÉM', 'ITAPETININGA', 'ITAPEVA', 'ITAPEVI', 'ITAPIRA', 'ITÁPOLIS', 
    'ITAPORANGA', 'ITAQUAQUECETUBA', 'ITARARÉ', 'ITARIRI', 'ITATIBA', 
    'ITATINGA', 'ITIRAPINA', 'ITOBI', 'ITU', 'ITUPEVA', 'ITUVERAVA', 'JABORANDI', 
    'JABOTICABAL', 'JACAREI', 'JACI', 'JACUPIRANGA', 'JAGUARIUNA', 'JALES', 
    'JAMBEIRO', 'JANDIRA', 'JARDINÓPOLIS', 'JARINU', 'JAÚ', 'JOANOPOLIS', 
    'JOÃO RAMALHO', 'JOSÉ BONIFÁCIO', 'JUMIRIM', 'JUNDIAI', 'JUQUIA', 
    'JUQUITIBA', 'LAGOINHA', 'LARANJAL PAULISTA', 'LEME', 'LENÇOIS PAULISTA', 
    'LIMEIRA', 'LINS', 'LORENA', 'LOUVEIRA', 'LUIS ANTONIO', 'LUTÉCIA', 
    'MAIRINQUE', 'MAIRIPORÃ', 'MANDURI', 'MARAPOAMA', 'MARÍLIA', 'MATÃO', 
    'MAUA', 'MENDONÇA', 'MERIDIANO', 'METRÔ 1', 'METRÔ 2', 'MIGUELÓPOLIS', 
    'MINEIROS DO TIETE', 'MIRACATU', 'MIRANDOPOLIS', 'MIRASSOL', 'MOCOCA', 
    'MOGI DAS CRUZES', 'MOGI GUAÇU', 'MOGI MIRIM', 'MONGAGUÁ', 
    'MONTE ALEGRE DO SUL', 'MONTE ALTO', 'MONTE APRAZÍVEL', 'MONTE AZUL PAULISTA', 
    'MONTE MOR', 'MONTEIRO LOBATO', 'MORRO AGUDO', 'MORUNGABA', 'MOTUCA', 
    'NATIVIDADE DA SERRA', 'NAZARÉ PAULISTA', 'NHANDEARA', 'NOVA ALIANÇA', 
    'NOVA CAMPINA', 'NOVA EUROPA', 'NOVA ODESSA', 'NOVA ZONA', 'NOVAIS', 
    'NOVO HORIZONTE', 'NUPORANGA', 'OLÍMPIA', 'ORLÂNDIA', 'OSASCO', 
    'OSCAR BRESSANE', 'OURINHOS', 'PALMITAL', 'PARAGUAÇU PAULISTA', 'PARAIBÚNA', 
    'PARAISO', 'PARDINHO', 'PARIQUERA-ACU', 'PARISI', 'PAULÍNIA', 'PAULISTANIA', 
    'PEDERNEIRAS', 'PEDRA BELA', 'PEDRANOPOLIS', 'PEDREGULHO', 'PEDREIRA', 
    'PEDRO DE TOLEDO', 'PENAPOLIS', 'PEREIRAS', 'PERUÍBE', 'PIEDADE', 
    'PILAR DO SUL', 'PINDAMONHANGABA', 'PINHALZINHO', 'PIQUETE', 'PIRACAIA', 
    'PIRACICABA', 'PIRAJU', 'PIRAJUÍ', 'PIRAPORA DO BOM JESUS', 'PIRASSUNUNGA', 
    'PITANGUEIRAS', 'POÁ', 'POMPÉIA', 'PONTAL', 'PORANGABA', 'PORTO FELIZ', 
    'PORTO FERREIRA', 'POTIM', 'POTIRENDABA', 'PRADÓPOLIS', 'PRAIA GRANDE', 'PRESIDENTE PRUDENTE',	
    'PROMISSÃO', 'QUADRA', 'QUATÁ', 'RAFARD', 'REDENÇÃO DA SERRA', 'REGISTRO', 
    'RIBEIRA', 'RIBEIRÃO BRANCO', 'RIBEIRÃO GRANDE', 'RIBEIRÃO PIRES', 
    'RIBEIRÃO PRETO', 'RINCAO', 'RIO CLARO', 'RIO DAS PEDRAS', 
    'RIO GRANDE DA SERRA', 'ROSEIRA', 'SALES OLIVEIRA', 'SALESÓPOLIS', 
    'SALTINHO', 'SALTO', 'SALTO DE PIRAPORA', 'SALTO GRANDE', 'SANTA ADÉLIA', 
    'SANTA BARBARA D OESTE', 'SANTA BRANCA', 'SANTA CRUZ DA CONCEIÇÃO', 
    'SANTA CRUZ DA ESPERANÇA', 'SANTA CRUZ DAS PALMEIRAS', 
    'SANTA CRUZ DO RIO PARDO', 'SANTA ERNESTINA', 'SANTA FÉ DO SUL', 
    'SANTA GERTRUDES', 'SANTA ISABEL', 'SANTA LUCIA', 
    'SANTA RITA DO PASSA QUATRO', 'SANTA ROSA DE VITERBO', 'SANTANA DE PARNAIBA', 
    'SANTO ANDRE', 'SANTO ANTONIO DA ALEGRIA', 'SANTO ANTÔNIO DE POSSE', 
    'SANTO ANTONIO DO PINHAL', 'SANTOS', 'SÃO BENTO DO SAPUCAI', 
    'SÃO BERNARDO DO CAMPO', 'SÃO CAETANO DO SUL', 'SÃO CARLOS', 
    'SÃO JOÃO DA BOA VISTA', 'SÃO JOAQUIM DA BARRA', 'SÃO JOSÉ DO RIO PARDO', 
    'SÃO JOSÉ DO RIO PRETO', 'SÃO JOSÉ DOS CAMPOS', 'SÃO LOURENÇO DA SERRA', 
    'SÃO LUIS DO PARAITINGA', 'SÃO MANUEL', 'SÃO MIGUEL ARCANJO', 'SÃO PEDRO', 
    'SÃO PEDRO DO TURVO', 'SÃO ROQUE', 'SÃO SEBASTIÃO', 'SÃO SIMÃO', 
    'SÃO VICENTE', 'SARAPUI', 'SARUTAIA', 'SERRA NEGRA', 'SERRANA', 
    'SERTÃOZINHO', 'SETE BARRAS', 'SEVERINIA', 'SILVEIRAS', 'SOCORRO', 
    'SOROCABA', 'SUMARÉ', 'SUZANO', 'TABAPUÃ', 'TABATINGA', 'TAGUAÍ', 'TAIAÇU', 
    'TAMBAU', 'TANABI', 'TAPIRAÍ', 'TAPIRATIBA', 'TAQUARITINGA', 'TAQUARITUBA', 
    'TAQUARIVAÍ', 'TATUÍ', 'TAUBATÉ', 'TERRA ROXA', 'TIETÊ', 'TIMBURI', 
    'TORRE DE PEDRA', 'TORRINHA', 'TREMEMBÉ', 'TRÊS FRONTEIRAS', 'TUIUTI', 
    'TUPÃ', 'UBATUBA', 'UCHOA', 'URUPÊS', 'VALENTIM GENTIL', 'VALINHOS', 
    'VARGEM', 'VARGEM GRANDE DO SUL', 'VARGEM GRANDE PAULISTA', 
    'VARZEA PAULISTA', 'VINHEDO', 'VIRADOURO', 'VISTA ALEGRE DO ALTO', 
    'VOTORANTIM', 'VOTUPORANGA', 'ZONA CENTRAL 1', 'ZONA CENTRAL 2', 
    'ZONA CENTRAL 3', 'ZONA LESTE 1', 'ZONA LESTE 2', 'ZONA LESTE 3', 
    'ZONA NORTE 1', 'ZONA NORTE 2', 'ZONA NORTE 3', 'ZONA OESTE 1', 
    'ZONA SUL 1', 'ZONA SUL 2', 'ZONA SUL 3 - AR 1', 'ZONA SUL 3 - AR 2', 
    'ZONA SUL 3 - AR 3', 'ZONA SUL 3A', 'ZONA SUL 3B', 'ZONA SUL 4'
  ]
},
  rj: {
    title: "🏖️ Sul do Rio de Janeiro",
    cities: [
      'BARRA DO PIRAÍ', 'BARRA MANSA', 'ITATIAIA', 'PARATY', 'PIRAÍ', 
	  'PORTO REAL', 'RESENDE','VALENÇA', 'VASSOURAS', 'VOLTA REDONDA'
    ]
  },
  mg: {
    title: "⛰️ Sul de Minas Gerais", 
    cities: [
      'CAMANDUCAIA', 'CONCEIÇÃO DOS OUROS', 'CONGONHAL',
      'DELFIM MOREIRA', 'EXTREMA', 'ITAJUBÁ', 'ITAMONTE',
      'ITANHANDU', 'ITAPEVA', 'MARIA DA FÉ', 'MONTE VERDE', 'OURO FINO',
      'PARAISÓPOLIS', 'PASSA QUATRO', 'PIRANGUINHO', 'POÇOS DE CALDAS', 'POUSO ALEGRE', 'SANTA RITA DO SAPUCAÍ',
      'SÃO LOURENÇO', 'TRÊS PONTAS', 'VARGINHA', 'VIRGÍNIA'
    ]
  }
};

// ========== PRODUTOS EM OFERTA ========== //
const featuredProducts = [
  { id: 3312, name: 'LEITE CONDENSADO BAG MÉDIO INTEGRAL MOÇA NESTLÉ 2,37 KILO', category: 'Ofertas', price: 57.33, image: 'https://www.marquesvendaspmg.shop/images/leite-condensado-bag-medio-integral-moca-nestle-237-kg-cx-5-bag.webp', gtin: '7891000418642' },
  { id: 3313, name: 'LEITE CONDENSADO BAG PEQUENO INTEGRAL MOÇA NESTLÉ 1,18 KILO', category: 'Ofertas', price: 28.48, image: 'https://www.marquesvendaspmg.shop/images/leite-condensado-bag-pequeno-integral-moca-nestle-118-kg-cx-8-bag.webp', gtin: '7891000420850' },
  { id: 3309, name: 'CREME DE LEITE LEVE 17% DE GORDURA HÉRCULES 200 G (CX 27 UN)', category: 'Ofertas', price: 92.99, image: 'https://www.marquesvendaspmg.shop/images/creme-de-leite-leve-17-de-gordura-hercules-200-g-cx-27-un.webp' },
  { id: 3307, name: 'CORAÇÃO DE FRANGO CONGELADO SEARA 1 KILO (CX 12 BDJ)', category: 'Ofertas', price: 575.00, image: 'https://www.marquesvendaspmg.shop/images/coracao-de-frango-congelado-seara-1-kg-cx-12-bdj.webp', gtin: '7894904015429' },
  { id: 3156, name: 'PEITO DE FRANGO CONGELADO COM OSSO CONFINA (CX 18 KILO)', category: 'Ofertas', price: 199.88, image: 'https://www.marquesvendaspmg.shop/images/peito-de-frango-congelado-com-osso-confina-cx-18-kg.webp', gtin: '7898272610705' },
  { id: 105, name: 'CERVEJA HEINEKEN PURE MALT LAGER LONG NECK 330 ML (PCT 24 UN)', category: 'Ofertas', price: 175.00, image: 'https://www.marquesvendaspmg.shop/images/cerveja-heineken-pure-malt-lager-long-neck-330-ml-pct-24-un-pmg-atacadista.jpg', gtin: '7896045505371' },
  { id: 107, name: 'CERVEJA HEINEKEN ZERO ÁLCOOL 0.0 PURE MALT LAGER LONG NECK 330 ML (PCT 24 UN)', category: 'Ofertas', price: 184.00, image: 'https://www.marquesvendaspmg.shop/images/cerveja-heineken-zero-alcool-00-pure-malt-lager-long-neck-330-ml-pct-24-un-pmg-atacadista.jpg', gtin: '7896045506057' },
  { id: 100, name: 'CERVEJA BUDWEISER LONG NECK 330 ML (PCT 24 UN)', category: 'Ofertas', price: 148.99, image: 'https://www.marquesvendaspmg.shop/images/cerveja-budweiser-long-neck-330-ml-pct-24-un-pmg-atacadista.jpg', gtin: '7891991014779' },
  { id: 101, name: 'CERVEJA CORONA LONG NECK 330 ML (CX 24 UN)', category: 'Ofertas', price: 198.55, image: 'https://www.marquesvendaspmg.shop/images/cerveja-corona-long-neck-330-ml-cx-24-un-pmg-atacadista.jpg', gtin: '7891149108718' },
  { id: 123, name: 'CERVEJA STELLA ARTOIS LONG NECK 330 ML (PCT 24 UN)', category: 'Ofertas', price: 174.60, image: 'https://www.marquesvendaspmg.shop/images/cerveja-stella-artois-long-neck-330-ml-pct-24-un-pmg-atacadista.jpg', gtin: '7891991015462' },
];

// ========== BANNERS ========== //
const banners = [
  { 
    id: 1,
    desktop: 'https://www.marquesvendaspmg.shop/banner-pague-na-entrega-2400x800.png',
    mobile: 'https://www.marquesvendaspmg.shop/banner-pague-na-entrega-2400x800.png'
  },
  { 
    id: 2,
    desktop: 'https://www.marquesvendaspmg.shop/banner-receba-48h-2400x800.png',
    mobile: 'https://www.marquesvendaspmg.shop/banner-receba-48h-2400x800.png'
  },
  { 
    id: 3,
    desktop: 'https://www.marquesvendaspmg.shop/banner-ofertas-imperdiveis-2400x800.png',
    mobile: 'https://www.marquesvendaspmg.shop/banner-ofertas-imperdiveis-2400x800.png'
  },
  { 
    id: 4,
    desktop: 'https://www.marquesvendaspmg.shop/banner-obrigado-2400x800.png',
    mobile: 'https://www.marquesvendaspmg.shop/banner-obrigado-2400x800.png'
  }
];

// ========== IMAGENS FIFO (1080x1080) COM LINKS DE PRODUTO ========== //
const fifoImages = [
  { 
    video: 'https://i.imgur.com/wkqk63h.mp4',
    productId: 1746,
    url: 'https://www.marquesvendaspmg.shop/produto/1746'
  },
  { 
    video: 'https://i.imgur.com/kmRpbcB.mp4',
    productId: 702,
    url: 'https://www.marquesvendaspmg.shop/produto/702'
  },
  { 
    video: 'https://i.imgur.com/7HNF3cf.mp4',
    productId: 533,
    url: 'https://www.marquesvendaspmg.shop/produto/533'
  },
  { 
    video: 'https://i.imgur.com/3OTFiIM.mp4',
    productId: 615,
    url: 'https://www.marquesvendaspmg.shop/produto/615'
  },
];

// ========== FUNÇÕES DE SEO DINÂMICAS ========== //
const generateDynamicSEO = (products) => {
  const categories = [...new Set(products.map(p => {
    if (p.name.includes('WHISKY')) return 'whisky';
    if (p.name.includes('GIN')) return 'gin';
    if (p.name.includes('ESPUMANTE')) return 'espumante';
    if (p.name.includes('BAÚ') || p.name.includes('MOCHILA')) return 'equipamentos';
    return 'produtos';
  }))];

  const brands = products.map(p => {
    if (p.name.includes('JOHNNIE WALKER')) return 'Johnnie Walker';
    if (p.name.includes('SALTON')) return 'Salton';
    if (p.name.includes('ROCK´S')) return 'Rock´s';
    if (p.name.includes('WHITE HORSE')) return 'White Horse';
    if (p.name.includes('MIL ROTAS')) return 'Mil Rotas';
    return null;
  }).filter(Boolean);

  return {
    title: `Ofertas PMG Atacadista - ${categories.join(', ').toUpperCase()} em Promoção`,
    description: `Ofertas especiais PMG Atacadista: ${products.slice(0, 3).map(p => p.name).join(', ')}. Confira todas as ofertas da semana com os melhores preços em atacado. Entrega rápida para São Paulo e região.`,
    keywords: `ofertas pmg atacadista, ${categories.join(', ')}, ${brands.join(', ')}, atacado food service, preço baixo atacado`
  };
};

const generateImageSEO = (product) => {
  return {
    alt: `${product.name} - Oferta PMG Atacadista - Atacado Food Service`,
    title: `${product.name} - Oferta Especial da Semana - PMG Atacadista`,
  };
};

// ========== GERA BRAND — lê do marcas.json ========== //
const generateBrand = (product) => {
  // ⚠️ IMPORTANTE: agora recebe o OBJETO product (não só o nome)
  // porque precisamos do product.id para buscar no marcas.json
  
  // 1º: marca extraída por IA (100% baseada no nome real)
  if (marcasMap[product.id]) {
    return marcasMap[product.id];
  }
  
  // 2º: fallback por categoria (só pra acessórios/embalagens genéricos)
  const fallbackPorCategoria = {
    'Acessórios': 'PMG Atacadista',
    'Higiene': 'PMG Atacadista',
    'Bebidas': 'Bebidas',
    'Conservas/Enlatados': 'Conservas',
    'Farináceos': 'Farináceos',
    'Doces/Frutas': 'Doces',
    'Panificação': 'Panificação',
    'Salgados': 'Salgados',
    'Orientais': 'Orientais',
    'Derivados de Ave': 'Aves',
    'Derivados de Bovino': 'Bovinos',
    'Derivados de Suíno': 'Suínos',
    'Derivados de Leite': 'Laticínios',
    'Derivados do Mar': 'Frutos do Mar',
    'Derivados de Vegetal': 'Vegetais',
    'Ofertas': 'Ofertas PMG',   // ← NOVO (categoria específica de ofertas)
  };
  return fallbackPorCategoria[product.category] || 'PMG Atacadista';
};

// ============================================================
// DESCRIÇÃO — lê do descricoes.json (fonte única)
// ============================================================
const generateProductDescription = (product) => {
  // 1º: descrição do JSON (mesma do site e do [id].js)
  if (descricoesMap[product.id]) {
    return descricoesMap[product.id];
  }

  // 2º: fallback para produtos novos ainda não cadastrados
  return `${product.name} em oferta especial PMG Atacadista! Produto selecionado com o melhor preço atacado.`;
};

// ========== HOOK PARA DETECTAR TAMANHO DA TELA ========== //
const useWindowSize = () => {
  const [windowSize, setWindowSize] = useState({
    width: undefined,
    height: undefined,
  });

  useEffect(() => {
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };
    
    window.addEventListener("resize", handleResize);
    handleResize();
    
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return windowSize;
};

// ========== COMPONENTE PRINCIPAL ========== //
const OfertasPage = ({
  // ✅ RECEBE AS PROPS DO _app.js - MESMO CARRINHO GLOBAL
  cart = [],
  total = 0,
  addToCart = () => {},
  removeFromCart = () => {},
  setCart = () => {},
  adjustQuantity = () => {},
  clearCart = () => {}
}) => {
  const { width: windowWidth } = useWindowSize();
  const isMobile = windowWidth <= 768;
  const router = useRouter();
  
  useTrackUser();
  
// ========== ESTADOS PARA NOME DO USUÁRIO ========== //
  const [userName, setUserName] = useState('');
  const [user, setUser] = useState(null);
  const [userAvatar, setUserAvatar] = useState('');

  // NOVOS ESTADOS PARA O MENU DE CIDADES
  const [showCitiesMenu, setShowCitiesMenu] = useState(false);
  const [openRegions, setOpenRegions] = useState({
    sp: false,
    rj: false,
    mg: false
  });
  
  // ========== NOVO: DADOS DE DIAS DE ENTREGA ========== //
  const [deliveryDaysData, setDeliveryDaysData] = useState({});
  const [loadingDeliveryData, setLoadingDeliveryData] = useState(true);
  const [expandedCity, setExpandedCity] = useState(null); // Qual cidade está expandida
  
  // ========== ESTADO PARA DETECTAR APP ========== //
  const [isApp, setIsApp] = useState(false);
  
  // ========== ESTADO PARA DETECTAR SE O TEXTO ULTRAPASSOU 2 LINHAS ========== //
  const [needsExpand, setNeedsExpand] = useState({});
  
  // ========== NOVO: ALTERNAR EXPANSÃO DA CIDADE ========== //
const toggleCityExpand = (cityName) => {
  setExpandedCity(expandedCity === cityName ? null : cityName);
};

// ========== NOVO: COMPONENTE DE DIAS DE ENTREGA ========== //
const DeliveryDaysDisplay = ({ days }) => {
  // Converte os true/false em nomes dos dias
  const activeDays = [];
  if (days.terca) activeDays.push('Terça');
  if (days.quarta) activeDays.push('Quarta');
  if (days.quinta) activeDays.push('Quinta');
  if (days.sexta) activeDays.push('Sexta');
  
  if (activeDays.length === 0) return null;
  
  return (
    <div style={{
      marginTop: '8px',
      padding: '10px 12px',
      backgroundColor: '#f0f8f0',
      borderLeft: '3px solid #095400',
      borderRadius: '0 6px 6px 0',
      fontSize: '13px',
      color: '#333',
      display: 'flex',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: '8px'
    }}>
      <span style={{ fontWeight: 'bold', color: '#095400' }}>📅 Entrega:</span>
      {activeDays.map((day, index) => (
        <span key={day} style={{
          backgroundColor: '#095400',
          color: 'white',
          padding: '3px 10px',
          borderRadius: '20px',
          fontSize: '12px',
          fontWeight: '600'
        }}>
          {day} manhã
        </span>
      ))}
    </div>
  );
};  

// ========== FUNÇÃO PARA VERIFICAR SE O TEXTO ULTRAPASSOU 2 LINHAS ========== //
const checkIfNeedsExpand = (productId, element) => {
  if (!element || !isMobile) return;
  
  // Pega a altura de uma linha
  const lineHeight = parseFloat(getComputedStyle(element).lineHeight) || 20;
  
  // Altura máxima para 2 linhas (2 * lineHeight + um pequeno buffer)
  const maxHeight = lineHeight * 2.2;
  
  // Verifica se o texto ultrapassou 2 linhas
  const needs = element.scrollHeight > maxHeight;
  
  // Só atualiza se mudou
  setNeedsExpand(prev => {
    if (prev[productId] !== needs) {
      return { ...prev, [productId]: needs };
    }
    return prev;
  });
};
  
  const dynamicSEO = generateDynamicSEO(featuredProducts);
  
  // Estados LOCAIS apenas para controle da página (não do carrinho)
  const [currentPage, setCurrentPage] = useState(1);
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);
  const [expandedDescriptions, setExpandedDescriptions] = useState({});
  const [showFifoPopup, setShowFifoPopup] = useState(false);
  const [selectedFifoItem, setSelectedFifoItem] = useState(null);
  const [showAddedFeedback, setShowAddedFeedback] = useState(false);

  // ========== 👤 ÁREA DO CLIENTE (MESMO ESQUEMA DO PRODUTOS/RETIRADA) ========== //
  const [showClientMenu, setShowClientMenu] = useState(false);
  const [pedidosCount, setPedidosCount] = useState(0);

  // Favoritos
  const [showFavoritosModal, setShowFavoritosModal] = useState(false);
  const [favoritos, setFavoritos] = useState([]);
  const [itemAdicionado, setItemAdicionado] = useState(null);

  // Modal Minha Conta
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [accountData, setAccountData] = useState({
    nome: '',
    email: '',
    telefone: '',
    cpf_cnpj: ''
  });
  const [editandoNome, setEditandoNome] = useState(false);
  const [novoNome, setNovoNome] = useState('');
  const [loadingAccount, setLoadingAccount] = useState(false);
  const [mensagemAccount, setMensagemAccount] = useState({ texto: '', tipo: '' });
  const [editandoTelefone, setEditandoTelefone] = useState(false);
  const [novoTelefone, setNovoTelefone] = useState('');
  const [editandoCpfCnpj, setEditandoCpfCnpj] = useState(false);
  const [novoCpfCnpj, setNovoCpfCnpj] = useState('');

  // Senha
  const [senhaAtual, setSenhaAtual] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [mostrarAlterarSenha, setMostrarAlterarSenha] = useState(false);
  const [usuarioTemSenha, setUsuarioTemSenha] = useState(false);

  // Exclusão de conta
  const [showConfirmarExclusao, setShowConfirmarExclusao] = useState(false);
  const [digitouConfirmacao, setDigitouConfirmacao] = useState('');
  const [excluindoConta, setExcluindoConta] = useState(false);
  const [erroExclusao, setErroExclusao] = useState('');

  // ✅ Efeito para verificar se o usuário voltou do login
  useEffect(() => {
    // Verifica se há uma mensagem de "login realizado com sucesso"
    const params = new URLSearchParams(window.location.search);
    const loginSuccess = params.get('login_success');
    
    if (loginSuccess === 'true') {
      // Remove o parâmetro da URL
      router.replace('/ofertas', undefined, { shallow: true });
      
      // Mostra mensagem de boas-vindas/bem-vindo de volta
      const messageDiv = document.createElement('div');
      messageDiv.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background-color: #d4edda;
        color: #155724;
        padding: 15px 30px;
        border-radius: 8px;
        z-index: 9999;
        border: 2px solid #c3e6cb;
        box-shadow: 0 4px 20px rgba(0,0,0,0.15);
        font-weight: 600;
        font-size: 16px;
        max-width: 90%;
        text-align: center;
        animation: slideDown 0.5s ease-out;
      `;
      messageDiv.innerHTML = `
        ✅ Login realizado com sucesso! 
        <br />
        <span style="font-weight: normal; font-size: 14px;">
          Bem-vindo de volta à página de ofertas
        </span>
      `;
      document.body.appendChild(messageDiv);
      
      // Remove a mensagem após 4 segundos
      setTimeout(() => {
        messageDiv.style.opacity = '0';
        messageDiv.style.transition = 'opacity 0.5s ease';
        setTimeout(() => {
          if (messageDiv.parentNode) {
            messageDiv.parentNode.removeChild(messageDiv);
          }
        }, 500);
      }, 4000);
    }
  }, [router]);

  // ✅ Feedback visual ao adicionar produto
  useEffect(() => {
    if (showAddedFeedback) {
      const timer = setTimeout(() => {
        setShowAddedFeedback(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [showAddedFeedback]);

// ========== NOVO: CARREGAR DIAS DE ENTREGA ========== //
useEffect(() => {
  const loadDeliveryData = async () => {
    try {
      // Carrega os 3 arquivos em paralelo (mais rápido!)
      const [spData, mgData, rjData] = await Promise.all([
        fetch('/rotas/sp.json').then(res => res.ok ? res.json() : {}),
        fetch('/rotas/mg.json').then(res => res.ok ? res.json() : {}),
        fetch('/rotas/rj.json').then(res => res.ok ? res.json() : {})
      ]);
      
      // Junta tudo em um único objeto
      const allData = { ...spData, ...mgData, ...rjData };
      setDeliveryDaysData(allData);
    } catch (error) {
      console.error('Erro ao carregar dias de entrega:', error);
    } finally {
      setLoadingDeliveryData(false);
    }
  };
  
  loadDeliveryData();
}, []);

// ========== CARREGAR DADOS DO USUÁRIO DA TABELA ========== //
useEffect(() => {
  const carregarDadosUsuario = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      setUser(user);
      
      // Busca os dados na tabela usuarios
      const { data: usuarioData } = await supabase
        .from('usuarios')
        .select('nome, avatar_url')
        .eq('id', user.id)
        .single();
      
      if (usuarioData?.nome) {
        setUserName(usuarioData.nome);
      } else {
        // Fallback para o nome do Google
        setUserName(user.user_metadata?.full_name || user.email);
      }
      
      // Atualiza o avatar
      if (usuarioData?.avatar_url) {
        setUserAvatar(usuarioData.avatar_url);
      } else {
        setUserAvatar(user.user_metadata?.avatar_url || '');
      }
    }
  };
  
  // Executa ao carregar
  carregarDadosUsuario();
  
  // Listener para mudanças de autenticação (login/logout)
  const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
    if (event === 'SIGNED_OUT') {
      setUser(null);
      setUserName('');
      setUserAvatar('');
      setPedidosCount(0);
      setFavoritos([]);
      setShowClientMenu(false);
      setShowFavoritosModal(false);
      setShowAccountModal(false);
    } else {
      carregarDadosUsuario();
    }
  });
  
  return () => subscription?.unsubscribe();
}, []);

  // ==============================================
  // 👤 FUNÇÕES DA ÁREA DO CLIENTE (IGUAL AO PRODUTOS/RETIRADA)
  // ==============================================

  // ========== CONTADOR DE PEDIDOS DO USUÁRIO ========== //
  useEffect(() => {
    const carregarQuantidadePedidos = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { count, error } = await supabase
          .from('user_orders')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id);

        if (!error && count !== null) {
          setPedidosCount(count);
        } else {
          setPedidosCount(0);
        }
      } else {
        setPedidosCount(0);
      }
    };

    carregarQuantidadePedidos();

    // Recarregar quando o usuário mudar
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      carregarQuantidadePedidos();
    });

    return () => subscription?.unsubscribe();
  }, []);

  // ========== CARREGAR FAVORITOS (SUPABASE + LOCALSTORAGE) ========== //
  useEffect(() => {
    const carregarFavoritos = async () => {
      try {
        // 1. Tenta carregar do localStorage primeiro (rápido, funciona offline)
        const local = localStorage.getItem('favoritos');
        if (local) setFavoritos(JSON.parse(local));

        // 2. Se tem usuário logado, busca do Supabase e sobrescreve
        const { data: { user: u } } = await supabase.auth.getUser();
        if (!u) return;

        const { data, error } = await supabase
          .from('favoritos')
          .select('product_id')
          .eq('user_id', u.id);

        if (error) throw error;

        if (data) {
          const ids = data.map(f => f.product_id);
          // Monta os objetos completos a partir do array de ofertas
          const favoritosCompletos = ids
            .map(id => featuredProducts.find(p => p.id === id))
            .filter(Boolean);
          setFavoritos(favoritosCompletos);
          localStorage.setItem('favoritos', JSON.stringify(favoritosCompletos));
        }
      } catch (e) {
        console.error('Erro ao carregar favoritos:', e);
      }
    };

    carregarFavoritos();

    // Recarrega quando o usuário logar/deslogar
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      carregarFavoritos();
    });
    return () => subscription?.unsubscribe();
  }, []);

  // ========== TOGGLE FAVORITO (LOCALSTORAGE + SUPABASE) ========== //
  const toggleFavorito = async (product) => {
    const existe = favoritos.find(p => p.id === product.id);

    // Atualiza estado local imediatamente (UI responsiva)
    let novo;
    if (existe) {
      novo = favoritos.filter(p => p.id !== product.id);
    } else {
      novo = [...favoritos, {
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image
      }];
    }
    setFavoritos(novo);
    localStorage.setItem('favoritos', JSON.stringify(novo));

    // Sincroniza com Supabase se estiver logado
    try {
      const { data: { user: u } } = await supabase.auth.getUser();
      if (!u) return;

      if (existe) {
        await supabase
          .from('favoritos')
          .delete()
          .eq('user_id', u.id)
          .eq('product_id', product.id);
      } else {
        await supabase
          .from('favoritos')
          .insert({ user_id: u.id, product_id: product.id });
      }
    } catch (e) {
      console.error('Erro ao sincronizar favorito:', e);
    }
  };

  // ========== CARREGAR DADOS DO USUÁRIO (MODAL MINHA CONTA) ========== //
  const carregarDadosConta = async () => {
    if (!user) return;

    setLoadingAccount(true);
    try {
      // Busca dados da tabela usuarios
      const { data, error } = await supabase
        .from('usuarios')
        .select('nome, email, telefone, cpf_cnpj')
        .eq('id', user.id)
        .single();

      if (error) throw error;

      if (data) {
        setAccountData({
          nome: data.nome || '',
          email: data.email || user.email || '',
          telefone: data.telefone || '',
          cpf_cnpj: data.cpf_cnpj || ''
        });
        setNovoNome(data.nome || '');

        // ✅ ATUALIZA O userName para refletir o nome da tabela
        if (data.nome) {
          setUserName(data.nome);
        }
      }

      // Verifica se o usuário tem senha cadastrada (login normal)
      const { data: { user: authUser } } = await supabase.auth.getUser();
      const temSenha = authUser?.identities?.some(
        identity => identity.provider === 'email'
      ) || false;
      setUsuarioTemSenha(temSenha);

    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      setMensagemAccount({ texto: 'Erro ao carregar dados', tipo: 'erro' });
    } finally {
      setLoadingAccount(false);
    }
  };

  // ========== FUNÇÃO PARA SALVAR NOME ========== //
  const salvarNome = async () => {
    if (!user || !novoNome.trim()) return;

    setLoadingAccount(true);
    try {
      const { error } = await supabase
        .from('usuarios')
        .update({ nome: novoNome.trim() })
        .eq('id', user.id);

      if (error) throw error;

      setAccountData(prev => ({ ...prev, nome: novoNome.trim() }));
      setEditandoNome(false);

      // ✅ ATUALIZA O userName para aparecer na mensagem "Olá"
      setUserName(novoNome.trim());

      setMensagemAccount({ texto: '✅ Nome atualizado com sucesso!', tipo: 'sucesso' });
      setTimeout(() => setMensagemAccount({ texto: '', tipo: '' }), 3000);

    } catch (error) {
      console.error('Erro ao salvar nome:', error);
      setMensagemAccount({ texto: '❌ Erro ao salvar nome', tipo: 'erro' });
    } finally {
      setLoadingAccount(false);
    }
  };

  // ========== FUNÇÃO PARA SALVAR TELEFONE ========== //
  const salvarTelefone = async () => {
    if (!user || !novoTelefone.trim()) {
      setMensagemAccount({ texto: '❌ Digite um telefone válido', tipo: 'erro' });
      return;
    }

    setLoadingAccount(true);
    try {
      const { error } = await supabase
        .from('usuarios')
        .update({ telefone: novoTelefone.trim() })
        .eq('id', user.id);

      if (error) throw error;

      setAccountData(prev => ({ ...prev, telefone: novoTelefone.trim() }));
      setEditandoTelefone(false);
      setMensagemAccount({ texto: '✅ Telefone adicionado com sucesso!', tipo: 'sucesso' });
      setTimeout(() => setMensagemAccount({ texto: '', tipo: '' }), 3000);

    } catch (error) {
      console.error('Erro ao salvar telefone:', error);
      setMensagemAccount({ texto: '❌ Erro ao salvar telefone', tipo: 'erro' });
    } finally {
      setLoadingAccount(false);
    }
  };

  // ========== FUNÇÃO PARA SALVAR CPF/CNPJ ========== //
  const salvarCpfCnpj = async () => {
    if (!user || !novoCpfCnpj.trim()) {
      setMensagemAccount({ texto: '❌ Digite um CPF/CNPJ válido', tipo: 'erro' });
      return;
    }

    setLoadingAccount(true);
    try {
      const { error } = await supabase
        .from('usuarios')
        .update({ cpf_cnpj: novoCpfCnpj.trim() })
        .eq('id', user.id);

      if (error) throw error;

      setAccountData(prev => ({ ...prev, cpf_cnpj: novoCpfCnpj.trim() }));
      setEditandoCpfCnpj(false);
      setMensagemAccount({ texto: '✅ CPF/CNPJ adicionado com sucesso!', tipo: 'sucesso' });
      setTimeout(() => setMensagemAccount({ texto: '', tipo: '' }), 3000);

    } catch (error) {
      console.error('Erro ao salvar CPF/CNPJ:', error);
      setMensagemAccount({ texto: '❌ Erro ao salvar CPF/CNPJ', tipo: 'erro' });
    } finally {
      setLoadingAccount(false);
    }
  };

  // ========== FUNÇÃO PARA ALTERAR SENHA (LOGIN NORMAL) ========== //
  const alterarSenha = async () => {
    if (!novaSenha) {
      setMensagemAccount({ texto: '❌ Digite a nova senha', tipo: 'erro' });
      return;
    }

    if (novaSenha !== confirmarSenha) {
      setMensagemAccount({ texto: '❌ As senhas não coincidem', tipo: 'erro' });
      return;
    }

    if (novaSenha.length < 6) {
      setMensagemAccount({ texto: '❌ A senha deve ter pelo menos 6 caracteres', tipo: 'erro' });
      return;
    }

    setLoadingAccount(true);
    try {
      // Verifica a senha atual primeiro
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: accountData.email,
        password: senhaAtual
      });

      if (signInError) {
        setMensagemAccount({ texto: '❌ Senha atual incorreta', tipo: 'erro' });
        setLoadingAccount(false);
        return;
      }

      // Altera a senha
      const { error } = await supabase.auth.updateUser({
        password: novaSenha
      });

      if (error) throw error;

      setMensagemAccount({ texto: '✅ Senha alterada com sucesso!', tipo: 'sucesso' });
      setSenhaAtual('');
      setNovaSenha('');
      setConfirmarSenha('');
      setMostrarAlterarSenha(false);
      setTimeout(() => setMensagemAccount({ texto: '', tipo: '' }), 3000);

    } catch (error) {
      console.error('Erro ao alterar senha:', error);
      setMensagemAccount({ texto: '❌ Erro ao alterar senha', tipo: 'erro' });
    } finally {
      setLoadingAccount(false);
    }
  };

  // ========== FUNÇÃO PARA CADASTRAR SENHA (USUÁRIO DO GOOGLE) ========== //
  const cadastrarSenha = async () => {
    if (!novaSenha) {
      setMensagemAccount({ texto: '❌ Digite a nova senha', tipo: 'erro' });
      return;
    }

    if (novaSenha !== confirmarSenha) {
      setMensagemAccount({ texto: '❌ As senhas não coincidem', tipo: 'erro' });
      return;
    }

    if (novaSenha.length < 6) {
      setMensagemAccount({ texto: '❌ A senha deve ter pelo menos 6 caracteres', tipo: 'erro' });
      return;
    }

    setLoadingAccount(true);
    try {
      // Cadastra senha para usuário do Google
      const { error } = await supabase.auth.updateUser({
        password: novaSenha
      });

      if (error) throw error;

      setMensagemAccount({ texto: '✅ Senha cadastrada com sucesso! Agora você pode entrar com email e senha.', tipo: 'sucesso' });
      setUsuarioTemSenha(true);
      setNovaSenha('');
      setConfirmarSenha('');
      setTimeout(() => setMensagemAccount({ texto: '', tipo: '' }), 4000);

    } catch (error) {
      console.error('Erro ao cadastrar senha:', error);
      setMensagemAccount({ texto: '❌ Erro ao cadastrar senha', tipo: 'erro' });
    } finally {
      setLoadingAccount(false);
    }
  };

  // ========== FUNÇÃO PARA ABRIR MODAL E CARREGAR DADOS ========== //
  const abrirModalConta = async () => {
    setShowAccountModal(true);
    setEditandoNome(false);
    setEditandoTelefone(false);
    setEditandoCpfCnpj(false);
    setMostrarAlterarSenha(false);
    setSenhaAtual('');
    setNovaSenha('');
    setConfirmarSenha('');
    setMensagemAccount({ texto: '', tipo: '' });
    await carregarDadosConta();
  };

  // ============================================
  // 🗑️ EXCLUIR CONTA
  // ============================================
  const excluirConta = async () => {
    // Valida confirmação
    if (digitouConfirmacao.trim().toUpperCase() !== 'EXCLUIR') {
      setErroExclusao('Digite EXCLUIR (em maiúsculas) para confirmar.');
      return;
    }

    setExcluindoConta(true);
    setErroExclusao('');

    try {
      // Chama a função RPC do Supabase
      const { data, error } = await supabase.rpc('excluir_conta_usuario');

      if (error) throw error;

      if (!data?.success) {
        throw new Error(data?.error || 'Erro ao excluir conta');
      }

      // Sucesso! Faz logout e redireciona
      await supabase.auth.signOut();

      // Limpa tudo
      setUser(null);
      setUserName('');
      setUserAvatar('');
      setPedidosCount(0);
      setFavoritos([]);
      setShowClientMenu(false);
      setShowFavoritosModal(false);
      setShowAccountModal(false);
      setShowConfirmarExclusao(false);
      sessionStorage.clear();

      // Mostra mensagem de sucesso (opcional, ou redireciona)
      alert('✅ Conta excluída com sucesso. Sentiremos sua falta! 💚');

      // Redireciona pra home
      router.push('/');

    } catch (err) {
      console.error('Erro ao excluir conta:', err);
      setErroExclusao(err.message || 'Erro ao excluir conta. Tente novamente.');
    } finally {
      setExcluindoConta(false);
    }
  };

  // ========== SAIR DA CONTA ========== //
  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setUserName('');
    setUserAvatar('');
    setPedidosCount(0);
    setFavoritos([]);
    setShowClientMenu(false);
    setShowFavoritosModal(false);
    setShowAccountModal(false);
  };

  // Configuração de paginação
  const productsPerPage = 10;
  const indexOfLastProduct = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
  const currentProducts = featuredProducts.slice(indexOfFirstProduct, indexOfLastProduct);
  const totalPages = Math.ceil(featuredProducts.length / productsPerPage);

  // Refs para intervalos
  const bannerIntervalRef = useRef(null);

  // FUNÇÃO PARA ALTERNAR AS REGIÕES
  const toggleRegion = (regionKey) => {
    setOpenRegions(prev => ({
      ...prev,
      [regionKey]: !prev[regionKey]
    }));
  };

  // Função para redirecionar para detalhes do produto
  const redirectToProductDetails = (productId) => {
    window.location.href = `/produto/${productId}`;
  };

  // Funções de paginação
  const paginate = (pageNumber) => setCurrentPage(pageNumber);
  const nextPage = () => currentPage < totalPages && setCurrentPage(currentPage + 1);
  const prevPage = () => currentPage > 1 && setCurrentPage(currentPage - 1);

  // Função para mostrar mais/menos
  const toggleDescription = (productId) => {
    setExpandedDescriptions(prev => ({
      ...prev,
      [productId]: !prev[productId]
    }));
  };

  // ✅ Função handleAddToCart com feedback visual
  const handleAddToCart = (product) => {
    addToCart(product);
    setShowAddedFeedback(true);
  };

  // ✅ Verifica se produto já está no carrinho
  const isProductInCart = (productId) => {
    return cart.some(item => item.id === productId);
  };

  // Efeitos
  useEffect(() => {
    // Detecta se está no app
    const inApp = isRunningInApp();
    setIsApp(inApp);

    // Atualiza título da página dinamicamente
    document.title = dynamicSEO.title;
    
    // Atualiza meta description
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content = dynamicSEO.description;

    // Carrossel automático
    bannerIntervalRef.current = setInterval(() => {
      setCurrentBannerIndex(prev => (prev + 1) % banners.length);
    }, 10000);

    // ⭐ POPUP FIFO - SÓ MOSTRA SE NÃO FOR APP
    if (!inApp) {
      const fifoTimer = setTimeout(() => {
        const randomIndex = Math.floor(Math.random() * fifoImages.length);
        setSelectedFifoItem(fifoImages[randomIndex]);
        setShowFifoPopup(true);
      }, 27000);
      
      return () => {
        clearInterval(bannerIntervalRef.current);
        clearTimeout(fifoTimer);
      };
    }

    return () => {
      clearInterval(bannerIntervalRef.current);
    };
  }, []);

  // Funções do banner
  const goToNextBanner = () => {
    setCurrentBannerIndex(prev => (prev + 1) % banners.length);
    resetBannerInterval();
  };

  const goToPrevBanner = () => {
    setCurrentBannerIndex(prev => (prev - 1 + banners.length) % banners.length);
    resetBannerInterval();
  };

  const resetBannerInterval = () => {
    clearInterval(bannerIntervalRef.current);
    bannerIntervalRef.current = setInterval(() => {
      setCurrentBannerIndex(prev => (prev + 1) % banners.length);
    }, 10000);
  };

  // Gera Schema.org dinâmico baseado nos produtos
  const generateSchemaOrg = () => {
    const productSchemas = currentProducts.map(product => ({
      "@context": "https://schema.org",
      "@type": "Product",
      "name": product.name,
      "description": generateProductDescription(product),
      "category": product.category,
      "image": product.image,
      "brand": {
        "@type": "Brand",
        "name": generateBrand(product)
      },
      "offers": {
        "@type": "Offer",
        "price": product.price.toString(),
        "priceCurrency": "BRL",
        "priceValidUntil": "2024-12-31",
        "availability": "https://schema.org/InStock",
        "seller": {
          "@type": "Organization",
          "name": "PMG Atacadista",
          "url": "https://www.marquesvendaspmg.shop",
          "telephone": "+5511913572902"
        }
      }
    }));

    const pageSchema = {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "name": "Ofertas PMG Atacadista",
      "description": dynamicSEO.description,
      "url": "https://www.marquesvendaspmg.shop/ofertas",
      "numberOfItems": featuredProducts.length,
      "mainEntity": productSchemas
    };

    return [pageSchema, ...productSchemas];
  };

  // ========== ESTILOS ATUALIZADOS ========== //
  const styles = {
    container: {
      maxWidth: '1200px',
      margin: '0 auto',
      padding: isMobile ? '10px' : '20px',
      backgroundColor: '#ffffff',
      minHeight: '100vh',
      position: 'relative'
    },
    header: {
      textAlign: 'center',
      marginBottom: isMobile ? '20px' : '30px',
      padding: isMobile ? '20px 15px' : '30px 20px',
      backgroundColor: '#fff',
      borderRadius: '12px',
      boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
      border: '1px solid #f0f0f0'
    },
    title: {
      color: '#095400',
      fontSize: isMobile ? '24px' : '32px',
      fontWeight: '700',
      marginBottom: '10px',
      textShadow: '0 2px 4px rgba(0,0,0,0.1)'
    },
    subtitle: {
      color: '#666',
      fontSize: isMobile ? '14px' : '16px',
      marginBottom: '15px'
    },
    productsGrid: {
      display: 'grid',
      gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(auto-fill, minmax(280px, 1fr))',
      gap: isMobile ? '15px' : '25px',
      margin: '30px 0'
    },
    productCard: {
      backgroundColor: '#fff',
      borderRadius: '12px',
      boxShadow: '0 5px 20px rgba(0,0,0,0.1)',
      overflow: 'hidden',
      transition: 'all 0.3s ease',
      border: '1px solid #f0f0f0',
      position: 'relative',
      height: '100%',
      display: 'flex',
      flexDirection: 'column'
    },
    productImageContainer: {
      width: '100%',
      height: isMobile ? '160px' : '220px',
      overflow: 'hidden',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#FFFFFF',
      borderBottom: '2px solid #f0f0f0'
    },
    productImage: {
      width: '100%',
      height: '100%',
      objectFit: 'contain',
      padding: '10px',
      transition: 'transform 0.3s ease'
    },
    productInfo: {
      padding: isMobile ? '15px' : '20px',
      flex: '1',
      display: 'flex',
      flexDirection: 'column'
    },
    productNameContainer: {
      minHeight: isMobile ? '60px' : '70px',
      marginBottom: '12px',
      flex: '1'
    },
    productName: {
      fontSize: isMobile ? '14px' : '15px',
      fontWeight: '600',
      color: '#333',
      marginBottom: '8px',
      lineHeight: '1.4',
      display: '-webkit-box',
      WebkitLineClamp: 3,
      WebkitBoxOrient: 'vertical',
      overflow: 'hidden',
      textOverflow: 'ellipsis'
    },
    showMoreButton: {
      background: 'none',
      backgroundColor: 'transparent',
      border: 'none',
      color: '#095400',
      fontSize: '12px',
      cursor: 'pointer',
      padding: '0',
      marginTop: '5px',
      fontWeight: '600',
      textDecoration: 'underline',
      outline: 'none',
      appearance: 'none',
      WebkitAppearance: 'none',
      boxShadow: 'none'
    },
    productPrice: {
      fontSize: isMobile ? '18px' : '20px',
      fontWeight: '700',
      color: '#e53935',
      margin: '15px 0',
      textShadow: '0 1px 2px rgba(0,0,0,0.1)'
    },
    addButton: {
      width: '100%',
      padding: isMobile ? '12px' : '14px',
      backgroundColor: '#095400',
      color: '#fff',
      border: 'none',
      borderRadius: '8px',
      fontSize: isMobile ? '14px' : '16px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      boxShadow: '0 2px 8px rgba(9, 84, 0, 0.3)',
      marginTop: 'auto'
    },
    addedButton: {
      backgroundColor: '#27AE60',
      cursor: 'default'
    },
    disabledButton: {
      backgroundColor: '#ccc',
      cursor: 'not-allowed'
    },
    productDetailsButton: {
      position: 'absolute',
      top: '8px',
      right: '8px',
      width: isMobile ? '28px' : '32px',
      height: isMobile ? '28px' : '32px',
      backgroundColor: '#e03f3e',
      color: 'white',
      border: 'none',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      fontSize: isMobile ? '14px' : '16px',
      fontWeight: 'bold',
      transition: 'all 0.3s ease',
      zIndex: 5,
      boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
    },
    pagination: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      margin: '30px 0',
      gap: '8px',
      flexWrap: 'wrap'
    },
    pageButton: {
      padding: isMobile ? '10px 15px' : '12px 18px',
      backgroundColor: '#fff',
      border: '2px solid #095400',
      borderRadius: '8px',
      cursor: 'pointer',
      fontSize: isMobile ? '14px' : '16px',
      fontWeight: '600',
      color: '#095400',
      transition: 'all 0.3s ease'
    },
    activePage: {
      backgroundColor: '#095400',
      color: '#fff',
      borderColor: '#095400'
    },
    resultsInfo: {
      textAlign: 'center',
      color: '#666',
      margin: '15px 0',
      fontSize: isMobile ? '14px' : '16px',
      fontWeight: '500'
    },
    bannerContainer: {
      margin: '40px 0 30px',
      position: 'relative',
      borderRadius: '12px',
      overflow: 'hidden',
      boxShadow: '0 4px 20px rgba(0,0,0,0.15)'
    },
    bannerImage: {
      width: '100%',
      display: 'block'
    },
    bannerNavButton: {
      position: 'absolute',
      top: '50%',
      transform: 'translateY(-50%)',
      backgroundColor: 'rgba(255,255,255,0.9)',
      color: '#095400',
      border: 'none',
      borderRadius: '50%',
      width: isMobile ? '40px' : '50px',
      height: isMobile ? '40px' : '50px',
      fontSize: isMobile ? '18px' : '22px',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '0 2px 10px rgba(0,0,0,0.2)',
      transition: 'all 0.3s ease',
      fontWeight: 'bold'
    },
    prevButton: {
      left: '15px'
    },
    nextButton: {
      right: '15px'
    },
    bannerDots: {
      display: 'flex',
      justifyContent: 'center',
      marginTop: '15px',
      gap: '8px'
    },
    dot: {
      width: isMobile ? '10px' : '12px',
      height: isMobile ? '10px' : '12px',
      borderRadius: '50%',
      backgroundColor: '#ddd',
      cursor: 'pointer',
      transition: 'all 0.3s ease'
    },
    activeDot: {
      backgroundColor: '#095400',
      transform: 'scale(1.2)'
    },
    ctaSection: {
      textAlign: 'center', 
      margin: '50px 0',
      padding: isMobile ? '25px 15px' : '40px 20px',
      backgroundColor: '#f0f8f0',
      borderRadius: '15px',
      boxShadow: '0 5px 20px rgba(0,0,0,0.08)',
      border: '1px solid #e0f0e0'
    },
    fifoPopupOverlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 2000,
    },
    fifoPopupContent: {
      position: 'relative',
      width: isMobile ? '90%' : 'auto',
      maxWidth: '1080px',
      maxHeight: isMobile ? '80vh' : '90vh',
      borderRadius: '12px',
      overflow: 'hidden',
      boxShadow: '0 5px 25px rgba(0,0,0,0.5)',
      backgroundColor: '#fff',
    },
    fifoPopupClose: {
      position: 'absolute',
      top: '10px',
      right: '10px',
      backgroundColor: '#ff0000',
      color: 'white',
      border: 'none',
      borderRadius: '50%',
      width: '30px',
      height: '30px',
      fontSize: '16px',
      fontWeight: 'bold',
      cursor: 'pointer',
      zIndex: 10,
    },
    fifoPopupImageContainer: {
      width: '100%',
      height: 'auto',
      display: 'flex',
      justifyContent: 'center',
      backgroundColor: '#fff',
    },
    fifoPopupImage: {
      width: '100%',
      height: 'auto',
      maxHeight: '70vh',
      objectFit: 'contain',
    },
    fifoPopupButton: {
      display: 'block',
      width: '100%',
      padding: '15px',
      backgroundColor: '#25D366',
      color: 'white',
      border: 'none',
      fontSize: isMobile ? '16px' : '18px',
      fontWeight: 'bold',
      textAlign: 'center',
      cursor: 'pointer',
      textDecoration: 'none',
    },
    feedbackToast: {
      position: 'fixed',
      top: '20px',
      right: '20px',
      backgroundColor: '#27AE60',
      color: 'white',
      padding: '12px 20px',
      borderRadius: '8px',
      zIndex: 9999,
      animation: 'fadeInOut 2s ease-in-out',
      fontWeight: 'bold',
      boxShadow: '0 4px 12px rgba(39, 174, 96, 0.3)',
      display: 'flex',
      alignItems: 'center',
      gap: '10px'
    },
    // ✅ ESTILO PARA MENSAGEM DE BOAS-VINDAS (igual ao [id].js)
    welcomeMessage: {
      backgroundColor: '#f8f9fa',
      padding: '10px 15px',
      borderRadius: '8px',
      fontSize: '14px',
      color: '#333',
      fontWeight: '600',
      textAlign: 'center',
      marginBottom: '15px',
      border: '1px solid #e0e0e0'
    },
    // ✅ ESTILOS DOS MODAIS DA ÁREA DO CLIENTE
    authModal: {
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
      padding: isMobile ? '10px' : '0'
    },
    authBox: {
      backgroundColor: '#fff',
      borderRadius: '10px',
      padding: isMobile ? '20px' : '30px',
      width: '90%',
      maxWidth: '400px',
      boxShadow: '0 5px 20px rgba(0,0,0,0.2)',
      position: 'relative',
      maxHeight: '85vh',
      overflowY: 'auto'
    }
  };

  // ========== RENDERIZAÇÃO ========== //
  return (
    <div style={styles.container}>
      {/* ✅ FEEDBACK VISUAL AO ADICIONAR PRODUTO */}
      {showAddedFeedback && (
        <div style={styles.feedbackToast}>
          ✅ Produto adicionado ao carrinho!
        </div>
      )}

      {/* ✅ SCHEMA.ORG DINÂMICO */}
      {generateSchemaOrg().map((schema, index) => (
        <script
          key={`schema-${index}`}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}

      {/* ========== BARRA COM OS 3 BOTÕES - SEMPRE VISÍVEL ========== */}
      <div style={{
        backgroundColor: '#095400',
        color: 'white',
        padding: isMobile ? '12px 15px' : '15px 20px',
        borderRadius: '8px',
        marginBottom: isMobile ? '15px' : '20px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        boxShadow: '0 2px 10px rgba(9, 84, 0, 0.2)'
      }}>
        {/* Linha 1: Mensagem — Olá [nome] quando logado, título quando não */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          marginBottom: '10px',
          width: '100%'
        }}>
          {user && userAvatar && (
            <img
              src={userAvatar}
              alt="Foto do usuário"
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                objectFit: 'cover'
              }}
            />
          )}
          <p style={{
            fontSize: isMobile ? '16px' : '18px',
            fontWeight: '600',
            margin: 0,
            textAlign: 'left'
          }}>
            {user
              ? `Olá ${userName || 'Cliente'}, seja bem-vindo(a)!`
              : '🎯 OFERTAS DA SEMANA - Marques Vendas PMG'}
          </p>
        </div>
        
        {/* Linha 2: Botões */}
        <div style={{
          display: 'flex',
          gap: '10px',
          alignItems: 'center',
          flexWrap: 'wrap'
        }}>
          {/* BOTÃO PÁGINA INICIAL */}
          <a href="/" className="btn-top btn-top-primary">
            Página Inicial
          </a>
          
          {/* BOTÃO ONDE ENTREGAMOS */}
          <div style={{ position: 'relative', display: 'inline-block' }}>
            <button
              onClick={() => setShowCitiesMenu(!showCitiesMenu)}
              className="btn-top btn-top-danger"
            >
              Onde Entregamos
              <span style={{
                transition: 'transform 0.3s',
                fontSize: '12px',
                transform: showCitiesMenu ? 'rotate(180deg)' : 'rotate(0deg)'
              }}>
                ▼
              </span>
            </button>
            
            {/* MENU DROPDOWN */}
            {showCitiesMenu && (
              <>
                {/* Overlay para fechar ao clicar fora */}
                <div 
                  style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    zIndex: 998,
                    backgroundColor: 'transparent'
                  }}
                  onClick={() => setShowCitiesMenu(false)}
                />
                
                {/* Container do Menu */}
                <div 
                  style={{
                    position: 'absolute',
                    top: '100%',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    zIndex: 999,
                    backgroundColor: 'white',
                    borderRadius: '8px',
                    boxShadow: '0 4px 15px rgba(0,0,0,0.15)',
                    border: '2px solid #e53935',
                    width: windowWidth > 768 ? '350px' : '280px',
                    maxHeight: '400px',
                    overflowY: 'auto',
                    marginTop: '8px'
                  }}
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Cabeçalho do Menu */}
                  <div style={{
                    padding: '12px 15px',
                    borderBottom: '1px solid #eee',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    backgroundColor: '#fff5f5'
                  }}>
                    <strong style={{ 
                      color: '#095400', 
                      fontSize: windowWidth > 768 ? '16px' : '14px',
                      fontWeight: '600'
                    }}>
                      📍 Onde Entregamos
                    </strong>
                    <button
                      onClick={() => setShowCitiesMenu(false)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#e53935',
                        cursor: 'pointer',
                        fontSize: '20px',
                        fontWeight: 'bold',
                        padding: '0',
                        width: '24px',
                        height: '24px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: '50%'
                      }}
                    >
                      ×
                    </button>
                  </div>
                  
                  {/* Conteúdo do Menu */}
                  <div style={{ padding: '15px' }}>
                    {/* SÃO PAULO */}
                    <div style={{ marginBottom: '15px' }}>
                      <div 
                        onClick={() => toggleRegion('sp')}
                        style={{
                          color: '#095400',
                          fontWeight: '600',
                          fontSize: windowWidth > 768 ? '15px' : '13px',
                          marginBottom: '8px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          cursor: 'pointer',
                          padding: '5px',
                          borderRadius: '4px'
                        }}
                      >
                        <span>🏢</span>
                        <span>Estado de São Paulo</span>
                        <span style={{
                          marginLeft: 'auto',
                          fontSize: '12px',
                          transform: openRegions.sp ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform 0.2s'
                        }}>
                          ▼
                        </span>
                      </div>
                      
                      {openRegions.sp && (
                        <div style={{
                          marginLeft: '10px',
                          paddingLeft: '10px',
                          borderLeft: '2px solid #095400',
                          maxHeight: '120px',
                          overflowY: 'auto'
                        }}>
                          {citiesData.sp.regions.map((city, index) => {
                            const cityKey = city;
                            const hasDeliveryData = deliveryDaysData[cityKey];
                            
                            return (
                              <div key={index}>
                                <div style={{ 
                                  padding: '5px 0', 
                                  color: '#555',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  cursor: hasDeliveryData ? 'pointer' : 'default'
                                }}>
                                  <span>• {city}</span>
                                  {hasDeliveryData && (
                                    <button
                                      onClick={() => toggleCityExpand(cityKey)}
                                      style={{
                                        background: 'none',
                                        border: 'none',
                                        color: '#e53935',
                                        cursor: 'pointer',
                                        fontSize: '12px',
                                        padding: '4px 8px',
                                        borderRadius: '4px'
                                      }}
                                    >
                                      ▼
                                    </button>
                                  )}
                                </div>
                                
                                {expandedCity === cityKey && hasDeliveryData && (
                                  <DeliveryDaysDisplay days={deliveryDaysData[cityKey]} />
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* RIO DE JANEIRO */}
                    <div style={{ marginBottom: '15px' }}>
                      <div 
                        onClick={() => toggleRegion('rj')}
                        style={{
                          color: '#095400',
                          fontWeight: '600',
                          fontSize: windowWidth > 768 ? '15px' : '13px',
                          marginBottom: '8px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          cursor: 'pointer',
                          padding: '5px',
                          borderRadius: '4px'
                        }}
                      >
                        <span>🏖️</span>
                        <span>Sul do Rio de Janeiro</span>
                        <span style={{
                          marginLeft: 'auto',
                          fontSize: '12px',
                          transform: openRegions.rj ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform 0.2s'
                        }}>
                          ▼
                        </span>
                      </div>
                      
                      {openRegions.rj && (
                        <div style={{
                          marginLeft: '10px',
                          paddingLeft: '10px',
                          borderLeft: '2px solid #e53935',
                          maxHeight: '120px',
                          overflowY: 'auto'
                        }}>
                          {citiesData.rj.cities.map((city, index) => {
                            const cityKey = `${city}-RJ`;
                            const hasDeliveryData = deliveryDaysData[cityKey];
                            
                            return (
                              <div key={index}>
                                <div style={{ 
                                  padding: '5px 0', 
                                  color: '#555',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  cursor: hasDeliveryData ? 'pointer' : 'default'
                                }}>
                                  <span>• {city}</span>
                                  {hasDeliveryData && (
                                    <button
                                      onClick={() => toggleCityExpand(cityKey)}
                                      style={{
                                        background: 'none',
                                        border: 'none',
                                        color: '#e53935',
                                        cursor: 'pointer',
                                        fontSize: '12px',
                                        padding: '4px 8px',
                                        borderRadius: '4px'
                                      }}
                                    >
                                      ▼
                                    </button>
                                  )}
                                </div>
                                
                                {expandedCity === cityKey && hasDeliveryData && (
                                  <DeliveryDaysDisplay days={deliveryDaysData[cityKey]} />
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* MINAS GERAIS */}
                    <div>
                      <div 
                        onClick={() => toggleRegion('mg')}
                        style={{
                          color: '#095400',
                          fontWeight: '600',
                          fontSize: windowWidth > 768 ? '15px' : '13px',
                          marginBottom: '8px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          cursor: 'pointer',
                          padding: '5px',
                          borderRadius: '4px'
                        }}
                      >
                        <span>⛰️</span>
                        <span>Sul de Minas Gerais</span>
                        <span style={{
                          marginLeft: 'auto',
                          fontSize: '12px',
                          transform: openRegions.mg ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform 0.2s'
                        }}>
                          ▼
                        </span>
                      </div>
                      
                      {openRegions.mg && (
                        <div style={{
                          marginLeft: '10px',
                          paddingLeft: '10px',
                          borderLeft: '2px solid #e53935',
                          maxHeight: '120px',
                          overflowY: 'auto'
                        }}>
                          {citiesData.mg.cities.map((city, index) => {
                            const cityKey = `${city}-MG`;
                            const hasDeliveryData = deliveryDaysData[cityKey];
                            
                            return (
                              <div key={index}>
                                <div style={{ 
                                  padding: '5px 0', 
                                  color: '#555',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  cursor: hasDeliveryData ? 'pointer' : 'default'
                                }}>
                                  <span>• {city}</span>
                                  {hasDeliveryData && (
                                    <button
                                      onClick={() => toggleCityExpand(cityKey)}
                                      style={{
                                        background: 'none',
                                        border: 'none',
                                        color: '#e53935',
                                        cursor: 'pointer',
                                        fontSize: '12px',
                                        padding: '4px 8px',
                                        borderRadius: '4px'
                                      }}
                                    >
                                      ▼
                                    </button>
                                  )}
                                </div>
                                
                                {expandedCity === cityKey && hasDeliveryData && (
                                  <DeliveryDaysDisplay days={deliveryDaysData[cityKey]} />
                                )}
                              </div>
                            );
                          })}
                          
                          {citiesData.mg.cities.length > 59 && (
                            <div style={{
                              color: '#888',
                              fontSize: '12px',
                              fontStyle: 'italic',
                              padding: '5px 0'
                            }}>
                              + {citiesData.mg.cities.length - 59} cidades...
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* Rodapé do Menu */}
                  <div style={{
                    padding: '10px 15px',
                    borderTop: '1px solid #eee',
                    fontSize: '12px',
                    color: '#888',
                    textAlign: 'center',
                    backgroundColor: '#f9f9f9'
                  }}>
                    Clique nas regiões para expandir
                  </div>
                </div>
              </>
            )}
          </div>
          
          {/* ========== BOTÃO ÁREA DO CLIENTE COM SUBMENU (IGUAL AO PRODUTOS/RETIRADA) ========== */}
          {user ? (
            <div style={{ position: 'relative', display: 'inline-block' }}>
              <button
                onClick={() => setShowClientMenu(prev => !prev)}
                className="btn-top btn-top-primary"
                style={{ position: 'relative' }}
              >
                👤 Área do Cliente
                <span style={{ fontSize: '10px', marginLeft: '4px' }}>
                  {showClientMenu ? '▲' : '▼'}
                </span>
              </button>

              {showClientMenu && (
                <>
                  {/* Overlay para fechar ao clicar fora */}
                  <div
                    style={{
                      position: 'fixed', top: 0, left: 0,
                      width: '100%', height: '100%',
                      zIndex: 998, backgroundColor: 'transparent'
                    }}
                    onClick={() => setShowClientMenu(false)}
                  />

                  {/* Menu dropdown */}
                  <div
                    onClick={(e) => e.stopPropagation()}
                    style={{
                      // 📱 No celular: menu fixo ocupando a tela (nunca corta)
                      // 🖥️ No desktop: dropdown ancorado no botão
                      position: isMobile ? 'fixed' : 'absolute',
                      top: isMobile ? 'auto' : '100%',
                      left: isMobile ? '10px' : 'auto',
                      right: isMobile ? '10px' : 0,
                      marginTop: '8px',
                      backgroundColor: '#fff',
                      borderRadius: '12px',
                      boxShadow: '0 8px 30px rgba(0,0,0,0.2)',
                      minWidth: isMobile ? 'unset' : '230px',
                      padding: '8px',
                      zIndex: 999, border: '1px solid #eee'
                    }}
                  >
                    <button
                      onClick={() => { setShowClientMenu(false); abrirModalConta(); }}
                      style={{
                        display: 'flex', alignItems: 'center', gap: '10px',
                        width: '100%', padding: '10px 12px',
                        backgroundColor: 'transparent', border: 'none',
                        borderRadius: '8px', fontSize: '14px',
                        fontWeight: '600', color: '#333',
                        cursor: 'pointer', textAlign: 'left'
                      }}
                      onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f0f8f0'}
                      onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      👤 Minha Conta
                    </button>

                    <button
                      onClick={() => { setShowClientMenu(false); router.push('/meus-pedidos'); }}
                      style={{
                        display: 'flex', alignItems: 'center', gap: '10px',
                        width: '100%', padding: '10px 12px',
                        backgroundColor: 'transparent', border: 'none',
                        borderRadius: '8px', fontSize: '14px',
                        fontWeight: '600', color: '#333',
                        cursor: 'pointer', textAlign: 'left'
                      }}
                      onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f0f8f0'}
                      onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      📦 Meus Pedidos
                      {pedidosCount > 0 && (
                        <span style={{
                          backgroundColor: '#e53935', color: 'white',
                          borderRadius: '10px', padding: '1px 7px',
                          fontSize: '11px', fontWeight: '700',
                          marginLeft: 'auto'
                        }}>
                          {pedidosCount > 99 ? '99+' : pedidosCount}
                        </span>
                      )}
                    </button>

                    <button
                      onClick={() => { setShowClientMenu(false); setShowFavoritosModal(true); }}
                      style={{
                        display: 'flex', alignItems: 'center', gap: '10px',
                        width: '100%', padding: '10px 12px',
                        backgroundColor: 'transparent', border: 'none',
                        borderRadius: '8px', fontSize: '14px',
                        fontWeight: '600', color: '#333',
                        cursor: 'pointer', textAlign: 'left'
                      }}
                      onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f0f8f0'}
                      onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      ❤️ Meus Favoritos
                      {favoritos.length > 0 && (
                        <span style={{
                          backgroundColor: '#e53935', color: 'white',
                          borderRadius: '10px', padding: '1px 7px',
                          fontSize: '11px', fontWeight: '700',
                          marginLeft: 'auto'
                        }}>
                          {favoritos.length}
                        </span>
                      )}
                    </button>

                    <button
                      onClick={() => { setShowClientMenu(false); router.push('/faq'); }}
                      style={{
                        display: 'flex', alignItems: 'center', gap: '10px',
                        width: '100%', padding: '10px 12px',
                        backgroundColor: 'transparent', border: 'none',
                        borderRadius: '8px', fontSize: '14px',
                        fontWeight: '600', color: '#333',
                        cursor: 'pointer', textAlign: 'left'
                      }}
                      onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f0f8f0'}
                      onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      ❓ Perguntas Frequentes
                    </button>

                    <div style={{ height: '1px', backgroundColor: '#eee', margin: '6px 0' }} />

                    <button
                      onClick={() => { setShowClientMenu(false); handleLogout(); }}
                      style={{
                        display: 'flex', alignItems: 'center', gap: '10px',
                        width: '100%', padding: '10px 12px',
                        backgroundColor: 'transparent', border: 'none',
                        borderRadius: '8px', fontSize: '14px',
                        fontWeight: '600', color: '#e53935',
                        cursor: 'pointer', textAlign: 'left'
                      }}
                      onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#fff0f0'}
                      onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      🚪 Sair da Conta
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            /* BOTÃO PERGUNTAS FREQUENTES (para quem não está logado) */
            <Link href="/faq" legacyBehavior>
              <a className="btn-top btn-top-primary">
                ❓ Perguntas
              </a>
            </Link>
          )}
        </div>
      </div>

      {/* Cabeçalho */}
      <div style={styles.header}>
        <img 
          src="https://i.imgur.com/pBH5WpZ.png" 
          alt="Marques Vendas PMG"
          style={{ 
            height: isMobile ? '60px' : '80px',
            marginBottom: '20px',
            filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))'
          }}
        />
        
        <h1 style={styles.title}>🔥 Ofertas PMG Atacadista</h1>
        
        <h2 style={{ 
          color: '#e53935', 
          fontSize: isMobile ? '18px' : '24px',
          marginBottom: '15px',
          fontWeight: '600'
        }}>
          Produtos Selecionados com Condições Especiais
        </h2>
        
        <p style={styles.subtitle}>
          ⚡ Ofertas válidas por tempo limitado! Aproveite os melhores preços em atacado
        </p>
        
        {/* Destaques */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          flexWrap: 'wrap',
          gap: isMobile ? '10px' : '15px',
          marginTop: '20px'
        }}>
          {[
            { icon: '🚚', title: 'Entrega Rápida', desc: 'Para toda região' },
            { icon: '🏷️', title: 'Preço Baixo', desc: 'Melhores condições' },
            { icon: '🛡️', title: 'Garantia', desc: 'Produtos certificados' },
            { icon: '👨‍💼', title: 'Atendimento', desc: 'Especializado' }
          ].map((item, index) => (
            <div key={index} style={{
              backgroundColor: '#f8f8f8',
              padding: isMobile ? '8px 12px' : '10px 15px',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <span style={{fontSize: isMobile ? '1rem' : '1.2rem'}}>{item.icon}</span>
              <div>
                <div style={{fontWeight: '600', fontSize: isMobile ? '0.7rem' : '0.8rem'}}>{item.title}</div>
                <div style={{fontSize: isMobile ? '0.6rem' : '0.7rem', color: '#666'}}>{item.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Informação de resultados */}
      <div style={styles.resultsInfo}>
        Mostrando {indexOfFirstProduct + 1}-{Math.min(indexOfLastProduct, featuredProducts.length)} de {featuredProducts.length} produtos em oferta
      </div>

      <h3 style={{ 
        color: '#333', 
        fontSize: isMobile ? '18px' : '22px',
        fontWeight: '700',
        margin: '30px 0 15px',
        textAlign: 'center'
      }}>
        🛒 Produtos em Destaque - Clique na Lupa para Detalhes
      </h3>

      {/* Grade de produtos */}
      <div style={styles.productsGrid}>
        {currentProducts.map(product => {
          const seo = generateImageSEO(product);
          const inCart = isProductInCart(product.id);
          
          return (
            <div key={product.id} className="product-card-hover" style={styles.productCard}>
              {/* BOTÃO LUPA */}
              <button
                onClick={() => redirectToProductDetails(product.id)}
                style={styles.productDetailsButton}
                title="Ver detalhes do produto"
              >
                🔍
              </button>
              
              {/* CONTAINER DA IMAGEM */}
              <div style={styles.productImageContainer}>
                <img 
                  src={product.image} 
                  alt={seo.alt}
                  title={seo.title}
                  style={styles.productImage}
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/300x300/f8f8f8/666?text=Produto+Sem+Imagem';
                  }}
                />
              </div>
              
              <div style={styles.productInfo}>
                <div style={styles.productNameContainer}>
                  <h4 
                    ref={(el) => {
                      if (el && isMobile) {
                        checkIfNeedsExpand(product.id, el);
                      }
                    }}
                    style={{
                      ...styles.productName,
                      WebkitLineClamp: expandedDescriptions[product.id] ? 'unset' : (isMobile ? 2 : 5)
                    }}
                  >
                    {product.name}
                  </h4>
                  
                  {isMobile && needsExpand[product.id] && (
                    <button 
                      onClick={() => toggleDescription(product.id)}
                      style={styles.showMoreButton}
                    >
                      {expandedDescriptions[product.id] ? '[Mostrar menos]' : '[Mostrar mais]'}
                    </button>
                  )}
                </div>
                
                <p style={product.price > 0 ? styles.productPrice : { ...styles.productPrice, color: '#999', textDecoration: 'line-through' }}>
                  {product.price > 0 ? `R$ ${product.price.toFixed(2)}` : 'Indisponível'}
                </p>

                <button
                  onClick={() => handleAddToCart(product)}
                  disabled={product.price === 0}
                  className={!inCart && product.price > 0 ? 'add-to-cart-btn' : ''}
                  style={{
                    ...styles.addButton,
                    ...(inCart && styles.addedButton),
                    ...(product.price === 0 && styles.disabledButton)
                  }}
                >
                  {product.price > 0 ? 
                    (inCart ? '✓ Adicionado' : '🛒 Adicionar ao Carrinho') : 
                    '❌ Indisponível'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Paginação */}
      <div style={styles.pagination}>
        <button 
          onClick={prevPage} 
          disabled={currentPage === 1}
          style={{ 
            ...styles.pageButton, 
            ...(currentPage === 1 && styles.disabledButton) 
          }}
        >
          ⬅️ Anterior
        </button>
        
        {Array.from({ length: totalPages }, (_, i) => i + 1).map(number => (
          <button
            key={number}
            onClick={() => paginate(number)}
            style={{ 
              ...styles.pageButton, 
              ...(number === currentPage && styles.activePage) 
            }}
          >
            {number}
          </button>
        ))}
        
        <button 
          onClick={nextPage} 
          disabled={currentPage === totalPages}
          style={{ 
            ...styles.pageButton, 
            ...(currentPage === totalPages && styles.disabledButton) 
          }}
        >
          Próxima ➡️
        </button>
      </div>

      {/* ========== MODAL FAVORITOS (IGUAL AO PRODUTOS/RETIRADA) ========== */}
      {showFavoritosModal && (
        <div
          style={styles.authModal}
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowFavoritosModal(false);
          }}
        >
          <div style={styles.authBox}>
            <button
              onClick={() => setShowFavoritosModal(false)}
              style={{
                position: 'absolute', top: '18px', right: '18px',
                background: 'none', border: 'none', fontSize: '22px',
                color: '#999', cursor: 'pointer', width: '32px', height: '32px',
                borderRadius: '50%', display: 'flex', alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              ×
            </button>

            <h2 style={{ color: '#095400', marginBottom: '20px', textAlign: 'center' }}>
              ❤️ Meus Favoritos
            </h2>

            {favoritos.length === 0 ? (
              <p style={{ color: '#666', textAlign: 'center', padding: '20px 0' }}>
                Você ainda não tem favoritos. Clique no 🤍 dos produtos para salvar aqui!
              </p>
            ) : (
              favoritos
                .filter(fav => featuredProducts.some(p => p.id === fav.id)) // 👈 remove órfãos
                .map(fav => (
                  <div key={fav.id} style={{
                    display: 'flex', gap: '12px', padding: '10px 0',
                    borderBottom: '1px solid #eee', alignItems: 'center'
                  }}>
                    <img
                      src={fav.image}
                      alt={fav.name}
                      style={{
                        width: '60px', height: '60px',
                        objectFit: 'cover', borderRadius: '8px'
                      }}
                    />
                    <div style={{ flex: 1 }}>
                      <p style={{ margin: 0, fontWeight: '600', fontSize: '14px' }}>
                        {fav.name}
                      </p>
                      <p style={{ margin: '4px 0 0', color: '#e53935', fontWeight: '700' }}>
                        R$ {fav.price?.toFixed(2)}
                      </p>
                    </div>

                    {/* BOTÃO ADICIONAR AO CARRINHO */}
                    <button
                      onClick={() => {
                        addToCart(fav);
                        setItemAdicionado(fav.id);
                        setTimeout(() => setItemAdicionado(null), 1500);
                      }}
                      disabled={itemAdicionado === fav.id}
                      style={{
                        background: itemAdicionado === fav.id ? '#2ECC71' : '#095400',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '8px 10px',
                        cursor: itemAdicionado === fav.id ? 'default' : 'pointer',
                        fontSize: '14px',
                        fontWeight: '700',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        transition: 'all 0.2s',
                        whiteSpace: 'nowrap'
                      }}
                      title="Adicionar ao carrinho"
                    >
                      {itemAdicionado === fav.id ? '✅' : '🛒'}
                    </button>

                    {/* BOTÃO REMOVER DOS FAVORITOS */}
                    <button
                      onClick={() => toggleFavorito(fav)}
                      style={{
                        background: 'none', border: 'none',
                        cursor: 'pointer', fontSize: '18px'
                      }}
                      title="Remover dos favoritos"
                    >
                      🗑️
                    </button>
                  </div>
                ))
            )}

            <button
              onClick={() => setShowFavoritosModal(false)}
              style={{
                width: '100%',
                padding: '12px',
                backgroundColor: '#095400',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer',
                marginTop: '20px'
              }}
            >
              Fechar
            </button>
          </div>
        </div>
      )}

      {/* ========== MODAL MINHA CONTA (IGUAL AO PRODUTOS/RETIRADA) ========== */}
      {showAccountModal && (
        <>
          {/* OVERLAY */}
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0,0,0,0.6)',
              backdropFilter: 'blur(3px)',
              zIndex: 2000,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: isMobile ? '10px' : '20px'
            }}
            onClick={() => setShowAccountModal(false)}
          />

          {/* CONTEÚDO DO MODAL */}
          <div style={{
            position: 'fixed',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            backgroundColor: '#fff',
            borderRadius: '16px',
            width: isMobile ? 'calc(100% - 40px)' : '500px',
            maxWidth: '500px',
            maxHeight: '85vh',
            overflowY: 'auto',
            zIndex: 2001,
            boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
            padding: isMobile ? '20px' : '25px'
          }}>

            {/* HEADER DO MODAL */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderBottom: '2px solid #095400',
              paddingBottom: '15px',
              marginBottom: '20px'
            }}>
              <h2 style={{
                margin: 0,
                color: '#095400',
                fontSize: isMobile ? '20px' : '22px',
                fontWeight: '700',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <span>👨‍🍳</span> Minha Conta
              </h2>
              <button
                onClick={() => setShowAccountModal(false)}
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

            {/* MENSAGEM DE FEEDBACK */}
            {mensagemAccount.texto && (
              <div style={{
                padding: '12px',
                borderRadius: '8px',
                marginBottom: '20px',
                backgroundColor: mensagemAccount.tipo === 'sucesso' ? '#E8F5E8' : '#FFEBEE',
                color: mensagemAccount.tipo === 'sucesso' ? '#27AE60' : '#E74C3C',
                border: `1px solid ${mensagemAccount.tipo === 'sucesso' ? '#C8E6C9' : '#FFCDD2'}`,
                fontSize: '14px',
                textAlign: 'center'
              }}>
                {mensagemAccount.texto}
              </div>
            )}

            {/* LOADING */}
            {loadingAccount && (
              <div style={{
                textAlign: 'center',
                padding: '20px',
                color: '#095400'
              }}>
                Carregando...
              </div>
            )}

            {/* DADOS DO USUÁRIO */}
            {!loadingAccount && (
              <>
                {/* NOME (EDITÁVEL) */}
                <div style={{ marginBottom: '20px' }}>
                  <label style={{
                    display: 'block',
                    fontWeight: '600',
                    color: '#333',
                    marginBottom: '5px',
                    fontSize: '14px'
                  }}>
                    Nome completo
                  </label>
                  {editandoNome ? (
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                      <input
                        type="text"
                        value={novoNome}
                        onChange={(e) => setNovoNome(e.target.value)}
                        style={{
                          flex: 1,
                          padding: '12px',
                          border: '2px solid #095400',
                          borderRadius: '8px',
                          fontSize: '14px',
                          outline: 'none'
                        }}
                        placeholder="Seu nome"
                      />
                      <button
                        onClick={salvarNome}
                        style={{
                          backgroundColor: '#095400',
                          color: 'white',
                          border: 'none',
                          padding: '10px 15px',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          fontWeight: '600'
                        }}
                      >
                        Salvar
                      </button>
                      <button
                        onClick={() => {
                          setEditandoNome(false);
                          setNovoNome(accountData.nome);
                        }}
                        style={{
                          backgroundColor: '#95a5a6',
                          color: 'white',
                          border: 'none',
                          padding: '10px 15px',
                          borderRadius: '8px',
                          cursor: 'pointer'
                        }}
                      >
                        Cancelar
                      </button>
                    </div>
                  ) : (
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '12px',
                      backgroundColor: '#f8f9fa',
                      borderRadius: '8px',
                      border: '1px solid #e9ecef'
                    }}>
                      <span style={{ color: '#333', fontSize: '15px' }}>{accountData.nome || 'Não informado'}</span>
                      <button
                        onClick={() => setEditandoNome(true)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#095400',
                          cursor: 'pointer',
                          fontSize: '14px',
                          fontWeight: '600'
                        }}
                      >
                        ✏️ Editar
                      </button>
                    </div>
                  )}
                </div>

                {/* EMAIL (NÃO EDITÁVEL) */}
                <div style={{ marginBottom: '15px' }}>
                  <label style={{
                    display: 'block',
                    fontWeight: '600',
                    color: '#333',
                    marginBottom: '5px',
                    fontSize: '14px'
                  }}>
                    E-mail
                  </label>
                  <div style={{
                    padding: '12px',
                    backgroundColor: '#f8f9fa',
                    borderRadius: '8px',
                    border: '1px solid #e9ecef',
                    color: '#666',
                    fontSize: '15px'
                  }}>
                    {accountData.email}
                  </div>
                </div>

                {/* TELEFONE (EDITÁVEL APENAS SE ESTIVER VAZIO) */}
                <div style={{ marginBottom: '15px' }}>
                  <label style={{
                    display: 'block',
                    fontWeight: '600',
                    color: '#333',
                    marginBottom: '5px',
                    fontSize: '14px'
                  }}>
                    Telefone
                  </label>
                  {editandoTelefone ? (
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                      <input
                        type="tel"
                        value={novoTelefone}
                        onChange={(e) => setNovoTelefone(e.target.value)}
                        placeholder="(11) 99999-9999"
                        style={{
                          flex: 1,
                          padding: '12px',
                          border: '2px solid #095400',
                          borderRadius: '8px',
                          fontSize: '14px',
                          outline: 'none'
                        }}
                      />
                      <button
                        onClick={salvarTelefone}
                        style={{
                          backgroundColor: '#095400',
                          color: 'white',
                          border: 'none',
                          padding: '10px 15px',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          fontWeight: '600'
                        }}
                      >
                        Salvar
                      </button>
                      <button
                        onClick={() => {
                          setEditandoTelefone(false);
                          setNovoTelefone(accountData.telefone);
                        }}
                        style={{
                          backgroundColor: '#95a5a6',
                          color: 'white',
                          border: 'none',
                          padding: '10px 15px',
                          borderRadius: '8px',
                          cursor: 'pointer'
                        }}
                      >
                        Cancelar
                      </button>
                    </div>
                  ) : (
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '12px',
                      backgroundColor: '#f8f9fa',
                      borderRadius: '8px',
                      border: '1px solid #e9ecef'
                    }}>
                      <span style={{ color: '#333', fontSize: '15px' }}>
                        {accountData.telefone || 'Não informado'}
                      </span>
                      {(!accountData.telefone || accountData.telefone === '') && (
                        <button
                          onClick={() => {
                            setEditandoTelefone(true);
                            setNovoTelefone(accountData.telefone);
                          }}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#095400',
                            cursor: 'pointer',
                            fontSize: '14px',
                            fontWeight: '600'
                          }}
                        >
                          ✏️ Adicionar
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* CPF/CNPJ (EDITÁVEL APENAS SE ESTIVER VAZIO) */}
                <div style={{ marginBottom: '20px' }}>
                  <label style={{
                    display: 'block',
                    fontWeight: '600',
                    color: '#333',
                    marginBottom: '5px',
                    fontSize: '14px'
                  }}>
                    CPF / CNPJ
                  </label>
                  {editandoCpfCnpj ? (
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                      <input
                        type="text"
                        value={novoCpfCnpj}
                        onChange={(e) => setNovoCpfCnpj(e.target.value)}
                        placeholder="000.000.000-00 ou 00.000.000/0000-00"
                        style={{
                          flex: 1,
                          padding: '12px',
                          border: '2px solid #095400',
                          borderRadius: '8px',
                          fontSize: '14px',
                          outline: 'none'
                        }}
                      />
                      <button
                        onClick={salvarCpfCnpj}
                        style={{
                          backgroundColor: '#095400',
                          color: 'white',
                          border: 'none',
                          padding: '10px 15px',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          fontWeight: '600'
                        }}
                      >
                        Salvar
                      </button>
                      <button
                        onClick={() => {
                          setEditandoCpfCnpj(false);
                          setNovoCpfCnpj(accountData.cpf_cnpj);
                        }}
                        style={{
                          backgroundColor: '#95a5a6',
                          color: 'white',
                          border: 'none',
                          padding: '10px 15px',
                          borderRadius: '8px',
                          cursor: 'pointer'
                        }}
                      >
                        Cancelar
                      </button>
                    </div>
                  ) : (
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '12px',
                      backgroundColor: '#f8f9fa',
                      borderRadius: '8px',
                      border: '1px solid #e9ecef'
                    }}>
                      <span style={{ color: '#333', fontSize: '15px' }}>
                        {accountData.cpf_cnpj || 'Não informado'}
                      </span>
                      {(!accountData.cpf_cnpj || accountData.cpf_cnpj === '') && (
                        <button
                          onClick={() => {
                            setEditandoCpfCnpj(true);
                            setNovoCpfCnpj(accountData.cpf_cnpj);
                          }}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#095400',
                            cursor: 'pointer',
                            fontSize: '14px',
                            fontWeight: '600'
                          }}
                        >
                          ✏️ Adicionar
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* DIVISOR */}
                <div style={{
                  height: '1px',
                  backgroundColor: '#e9ecef',
                  margin: '15px 0'
                }} />

                {/* SEÇÃO DE SENHA */}
                <div style={{ marginBottom: '10px' }}>
                  <button
                    onClick={() => setMostrarAlterarSenha(!mostrarAlterarSenha)}
                    style={{
                      width: '100%',
                      padding: '12px',
                      backgroundColor: '#f8f9fa',
                      border: '1px solid #e9ecef',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontSize: '14px',
                      fontWeight: '600',
                      color: '#095400'
                    }}
                  >
                    <span>🔐 {usuarioTemSenha ? 'Alterar Senha' : 'Cadastrar Senha'}</span>
                    <span style={{ transform: mostrarAlterarSenha ? 'rotate(180deg)' : 'rotate(0deg)' }}>▼</span>
                  </button>

                  {mostrarAlterarSenha && (
                    <div style={{
                      marginTop: '15px',
                      padding: '15px',
                      backgroundColor: '#f8f9fa',
                      borderRadius: '8px'
                    }}>
                      {usuarioTemSenha && (
                        <input
                          type="password"
                          placeholder="Senha atual"
                          value={senhaAtual}
                          onChange={(e) => setSenhaAtual(e.target.value)}
                          style={{
                            width: '100%',
                            padding: '12px',
                            border: '1px solid #ddd',
                            borderRadius: '8px',
                            fontSize: '14px',
                            marginBottom: '12px',
                            outline: 'none',
                            transition: 'border 0.2s'
                          }}
                          onFocus={(e) => e.target.style.borderColor = '#095400'}
                          onBlur={(e) => e.target.style.borderColor = '#ddd'}
                        />
                      )}

                      <input
                        type="password"
                        placeholder={usuarioTemSenha ? "Nova senha" : "Digite sua nova senha"}
                        value={novaSenha}
                        onChange={(e) => setNovaSenha(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '12px',
                          border: '1px solid #ddd',
                          borderRadius: '8px',
                          fontSize: '14px',
                          marginBottom: '12px',
                          outline: 'none',
                          transition: 'border 0.2s'
                        }}
                        onFocus={(e) => e.target.style.borderColor = '#095400'}
                        onBlur={(e) => e.target.style.borderColor = '#ddd'}
                      />

                      <input
                        type="password"
                        placeholder="Confirmar senha"
                        value={confirmarSenha}
                        onChange={(e) => setConfirmarSenha(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '12px',
                          border: '1px solid #ddd',
                          borderRadius: '8px',
                          fontSize: '14px',
                          marginBottom: '15px',
                          outline: 'none',
                          transition: 'border 0.2s'
                        }}
                        onFocus={(e) => e.target.style.borderColor = '#095400'}
                        onBlur={(e) => e.target.style.borderColor = '#ddd'}
                      />

                      <button
                        onClick={usuarioTemSenha ? alterarSenha : cadastrarSenha}
                        style={{
                          width: '100%',
                          padding: '12px',
                          backgroundColor: '#095400',
                          color: 'white',
                          border: 'none',
                          borderRadius: '8px',
                          fontSize: '14px',
                          fontWeight: '600',
                          cursor: 'pointer',
                          transition: 'all 0.3s'
                        }}
                        onMouseOver={(e) => e.target.style.backgroundColor = '#0a6d00'}
                        onMouseOut={(e) => e.target.style.backgroundColor = '#095400'}
                      >
                        {usuarioTemSenha ? 'ALTERAR SENHA' : 'CADASTRAR SENHA'}
                      </button>

                      {!usuarioTemSenha && (
                        <p style={{
                          fontSize: '12px',
                          color: '#666',
                          textAlign: 'center',
                          marginTop: '12px',
                          marginBottom: 0
                        }}>
                          ⚡ Cadastre uma senha para poder entrar com e-mail senha também
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* ============================================ */}
                {/* 🗑️ ZONA DE PERIGO — EXCLUSÃO DE CONTA       */}
                {/* ============================================ */}
                <div style={{
                  marginTop: '25px',
                  paddingTop: '20px',
                  borderTop: '2px solid #ffebee'
                }}>
                  <p style={{
                    color: '#999',
                    fontSize: '11px',
                    textAlign: 'center',
                    marginBottom: '10px',
                    fontWeight: '600',
                    letterSpacing: '1px',
                    textTransform: 'uppercase'
                  }}>
                    Zona de Perigo
                  </p>
                  <button
                    onClick={() => {
                      setShowConfirmarExclusao(true);
                      setDigitouConfirmacao('');
                      setErroExclusao('');
                    }}
                    style={{
                      background: 'transparent',
                      border: '2px solid #e53935',
                      color: '#e53935',
                      padding: '12px 24px',
                      borderRadius: '8px',
                      fontSize: '14px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      width: '100%'
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.background = '#e53935';
                      e.currentTarget.style.color = 'white';
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.color = '#e53935';
                    }}
                  >
                    🗑️ Excluir minha conta
                  </button>
                  <p style={{
                    color: '#999',
                    fontSize: '11px',
                    marginTop: '8px',
                    textAlign: 'center',
                    lineHeight: '1.4'
                  }}>
                    Esta ação é permanente e não pode ser desfeita.
                  </p>
                </div>

                {/* BOTÃO FECHAR */}
                <button
                  onClick={() => setShowAccountModal(false)}
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: '#e9ecef',
                    color: '#666',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    marginTop: '20px',
                    transition: 'all 0.3s'
                  }}
                  onMouseOver={(e) => {
                    e.target.style.backgroundColor = '#dee2e6';
                    e.target.style.color = '#333';
                  }}
                  onMouseOut={(e) => {
                    e.target.style.backgroundColor = '#e9ecef';
                    e.target.style.color = '#666';
                  }}
                >
                  Fechar
                </button>
              </>
            )}
          </div>
        </>
      )}

      {/* ============================================ */}
      {/* 🗑️ MODAL DE CONFIRMAÇÃO DE EXCLUSÃO          */}
      {/* ============================================ */}
      {showConfirmarExclusao && (
        <>
          {/* Overlay do modal de exclusão (por cima do modal de conta) */}
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0,0,0,0.8)',
              zIndex: 3000
            }}
            onClick={() => !excluindoConta && setShowConfirmarExclusao(false)}
          />

          {/* Modal de confirmação */}
          <div style={{
            position: 'fixed',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            backgroundColor: '#fff',
            borderRadius: '16px',
            padding: '30px',
            width: isMobile ? 'calc(100% - 40px)' : '480px',
            maxWidth: '480px',
            maxHeight: '90vh',
            overflowY: 'auto',
            zIndex: 3001,
            boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
            textAlign: 'center'
          }}>
            {/* Ícone */}
            <div style={{
              fontSize: '60px',
              marginBottom: '15px',
              lineHeight: 1
            }}>
              ⚠️
            </div>

            {/* Título */}
            <h2 style={{
              color: '#e53935',
              fontSize: '22px',
              fontWeight: '700',
              marginBottom: '15px',
              lineHeight: '1.3'
            }}>
              Excluir conta permanentemente?
            </h2>

            {/* Aviso */}
            <div style={{
              background: '#ffebee',
              border: '1px solid #ffcdd2',
              borderRadius: '8px',
              padding: '15px',
              marginBottom: '20px',
              textAlign: 'left'
            }}>
              <p style={{
                color: '#c62828',
                fontSize: '13px',
                margin: 0,
                lineHeight: '1.6',
                fontWeight: '600'
              }}>
                ⚠️ O que vai acontecer:
              </p>
              <ul style={{
                color: '#555',
                fontSize: '13px',
                margin: '8px 0 0 0',
                paddingLeft: '20px',
                lineHeight: '1.6'
              }}>
                <li>Seus dados pessoais serão <strong>apagados</strong></li>
                <li>Você será <strong>deslogado</strong> imediatamente</li>
                <li>Não será possível <strong>recuperar</strong> a conta</li>
                <li>Pedidos anteriores serão mantidos (obrigação fiscal)</li>
                <li>Se você estiver bloqueado, <strong>continuará bloqueado</strong></li>
              </ul>
            </div>

            {/* Instrução */}
            <p style={{
              color: '#333',
              fontSize: '14px',
              marginBottom: '10px',
              fontWeight: '600'
            }}>
              Para confirmar, digite <strong style={{ color: '#e53935' }}>EXCLUIR</strong>:
            </p>

            {/* Input de confirmação */}
            <input
              type="text"
              value={digitouConfirmacao}
              onChange={(e) => setDigitouConfirmacao(e.target.value)}
              placeholder="Digite EXCLUIR"
              disabled={excluindoConta}
              style={{
                width: '100%',
                padding: '12px',
                border: '2px solid #ddd',
                borderRadius: '8px',
                fontSize: '15px',
                textAlign: 'center',
                outline: 'none',
                marginBottom: '15px',
                fontWeight: '600',
                letterSpacing: '2px',
                boxSizing: 'border-box'
              }}
              onFocus={(e) => e.target.style.borderColor = '#e53935'}
              onBlur={(e) => e.target.style.borderColor = '#ddd'}
            />

            {/* Erro */}
            {erroExclusao && (
              <div style={{
                background: '#ffebee',
                color: '#c62828',
                padding: '10px',
                borderRadius: '6px',
                fontSize: '13px',
                marginBottom: '15px',
                textAlign: 'left'
              }}>
                {erroExclusao}
              </div>
            )}

            {/* Botões */}
            <div style={{
              display: 'flex',
              gap: '10px'
            }}>
              <button
                onClick={() => setShowConfirmarExclusao(false)}
                disabled={excluindoConta}
                style={{
                  flex: 1,
                  padding: '12px',
                  backgroundColor: '#e0e0e0',
                  color: '#333',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: excluindoConta ? 'not-allowed' : 'pointer',
                  opacity: excluindoConta ? 0.6 : 1
                }}
              >
                Cancelar
              </button>

              <button
                onClick={excluirConta}
                disabled={excluindoConta || digitouConfirmacao.trim().toUpperCase() !== 'EXCLUIR'}
                style={{
                  flex: 1,
                  padding: '12px',
                  backgroundColor: digitouConfirmacao.trim().toUpperCase() === 'EXCLUIR' ? '#e53935' : '#ffcdd2',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: '700',
                  cursor: (excluindoConta || digitouConfirmacao.trim().toUpperCase() !== 'EXCLUIR') ? 'not-allowed' : 'pointer',
                  transition: 'background 0.2s'
                }}
              >
                {excluindoConta ? 'Excluindo...' : 'Excluir'}
              </button>
            </div>
          </div>
        </>
      )}

      {/* ✅ CARRINHO GLOBAL - usa as mesmas props */}
      <Cart
        cart={cart} 
        setCart={setCart} 
        removeFromCart={removeFromCart} 
        adjustQuantity={adjustQuantity}
        total={total} 
      />

      {/* CTA */}
      <div style={styles.ctaSection}>
        <h2 style={{ 
          color: '#095400', 
          marginBottom: '15px', 
          fontSize: isMobile ? '20px' : '24px',
          fontWeight: '700'
        }}>
          📦 Catálogo Completo de Produtos
        </h2>
        
        <h3 style={{ 
          color: '#e53935', 
          marginBottom: '15px', 
          fontSize: isMobile ? '18px' : '22px',
          fontWeight: '600'
        }}>
          🎁 Mais Produtos em Oferta no Catálogo Completo!
        </h3>
        
        <p style={{ marginBottom: '25px', color: '#666', fontSize: isMobile ? '14px' : '16px' }}>
          Acesse nosso catálogo completo com centenas de produtos para seu negócio.<br />
          Cadastro rápido, condições especiais e atendimento personalizado.
        </p>
        
        <a 
          href="/produtos" 
          style={{
            ...styles.addButton,
            display: 'inline-block',
            textDecoration: 'none',
            padding: '15px 35px',
            fontSize: isMobile ? '15px' : '17px'
          }}
        >
          📋 Ver Catálogo Completo
        </a>
      </div>

      {/* Carrossel de banners */}
      <div style={styles.bannerContainer}>
        <img
          src={isMobile ? banners[currentBannerIndex].mobile : banners[currentBannerIndex].desktop}
          alt={`Banner ${currentBannerIndex + 1}`}
          style={styles.bannerImage}
        />
        <button
          onClick={goToPrevBanner}
          style={{ ...styles.bannerNavButton, ...styles.prevButton }}
          aria-label="Banner anterior"
        >
          ‹
        </button>
        <button
          onClick={goToNextBanner}
          style={{ ...styles.bannerNavButton, ...styles.nextButton }}
          aria-label="Próximo banner"
        >
          ›
        </button>
        <div style={styles.bannerDots}>
          {banners.map((_, index) => (
            <div
              key={index}
              onClick={() => {
                setCurrentBannerIndex(index);
                resetBannerInterval();
              }}
              style={{
                ...styles.dot,
                ...(index === currentBannerIndex && styles.activeDot)
              }}
            />
          ))}
        </div>
      </div>
      
      {/* ⭐ Popup FIFO - SÓ MOSTRA SE NÃO FOR APP */}
      {!isApp && showFifoPopup && selectedFifoItem && (
        <div style={styles.fifoPopupOverlay}>
          <div style={styles.fifoPopupContent}>
            <button 
              style={styles.fifoPopupClose}
              onClick={() => setShowFifoPopup(false)}
            >
              X
            </button>
            <div style={styles.fifoPopupImageContainer}>
              <video
                autoPlay
                loop
                muted
                playsInline
                style={styles.fifoPopupImage}
              >
                <source src={selectedFifoItem.video} type="video/mp4" />
                Seu navegador não suporta vídeo HTML5
              </video>
            </div>
            <a
              href={selectedFifoItem.url}
              target="_blank"
              rel="noopener noreferrer"
              style={styles.fifoPopupButton}
            >
              COMPRAR AGORA
            </a>
          </div>
        </div>
      )}

      {/* ✅ CONTEÚDO SEO DINÂMICO E INVISÍVEL */}
      <div style={{
        opacity: '0', 
        height: '0', 
        overflow: 'hidden', 
        position: 'absolute', 
        pointerEvents: 'none',
        zIndex: -1
      }}>
        <h1>Ofertas PMG Atacadista - {featuredProducts.length} Produtos em Promoção</h1>
        
        <h2>Ofertas da Semana PMG Atacadista</h2>
        <p>
          Confira as ofertas especiais da PMG Atacadista desta semana. 
          {featuredProducts.map((product, index) => 
            ` ${product.name}${index < featuredProducts.length - 1 ? ',' : '.'}`
          ).join('')}
          Todas as ofertas PMG Atacadista são válidas por tempo limitado e possuem estoque garantido.
        </p>
        
        <h3>PMG Atacadista Ofertas por Categoria</h3>
        <p>
          PMG Atacadista ofertas em bebidas alcoólicas: whisky, gin, espumante. 
          PMG Atacadista ofertas em equipamentos para food service. 
          PMG Atacadista preços especiais para atacado com entrega rápida.
        </p>
        
        <h4>Como Comprar nas Ofertas PMG Atacadista</h4>
        <p>
          Para adquirir os produtos em oferta da PMG Atacadista, basta adicionar ao carrinho e finalizar o pedido. 
          PMG Atacadista aceita pagamento na entrega, cartão, PIX. 
          Entrega para São Paulo capital, interior SP, Sul de Minas e Sul do Rio de Janeiro.
        </p>
        
        <h5>PMG Atacadista Contato Ofertas</h5>
        <p>
          Telefone PMG Atacadista ofertas: (11) 91357-2902. 
          WhatsApp PMG Atacadista: (11) 91357-2902. 
          Endereço PMG Atacadista: Estrada Ferreira Guedes, 784 - Potuverá, Itapecerica da Serra - SP.
        </p>
      </div>

      {/* Rodapé */}
      <footer style={{
        marginTop: '60px',
        padding: '30px 15px',
        textAlign: 'center',
        color: '#666',
        fontSize: '14px',
        borderTop: '2px solid #095400',
        backgroundColor: '#f8f9fa',
        borderRadius: '12px 12px 0 0',
        boxShadow: '0 -2px 10px rgba(9, 84, 0, 0.1)',
        width: '100%',
        boxSizing: 'border-box'
      }}>
        
        {/* Container Principal do Rodapé */}
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          width: '100%'
        }}>
          
          {/* Título do Rodapé */}
          <h3 style={{
            color: '#095400',
            fontSize: '18px',
            marginBottom: '25px',
            fontWeight: '600'
          }}>
            📋 Informações Legais
          </h3>

{/* Links Principais em Grid Responsivo */}
<div style={{
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
  gap: '15px',
  marginBottom: '30px',
  width: '100%'
}}>
  
  {/* Política de Privacidade */}
  <Link href="/politica-de-privacidade" passHref legacyBehavior>
    <a className="btn-top btn-top-primary" style={{
      minHeight: '50px',
      justifyContent: 'center',
      fontSize: '14px',
      padding: '12px 8px',
      borderRadius: '8px',
      backgroundColor: 'white',
      border: '1px solid #e0e0e0',
      boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
    }}>
      <span>🔒</span>
      Privacidade
    </a>
  </Link>

  {/* Política de Devolução e Reembolso - SÓ QUEBRA O TEXTO, MANTÉM O PADRÃO */}
  <Link href="/politica-devolucao-e-reembolso" passHref legacyBehavior>
    <a className="btn-top btn-top-primary" style={{
      minHeight: '50px',
      justifyContent: 'center',
      fontSize: '14px',
      padding: '12px 8px',
      borderRadius: '8px',
      backgroundColor: 'white',
      border: '1px solid #e0e0e0',
      boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
      whiteSpace: 'normal',
      textAlign: 'center',
      lineHeight: '1.3'
    }}>
      <span>🔄</span>
      Política de Devolução e Reembolso
    </a>
  </Link>

  {/* Termos de Uso */}
  <Link href="/termos" passHref legacyBehavior>
    <a className="btn-top btn-top-primary" style={{
      minHeight: '50px',
      justifyContent: 'center',
      fontSize: '14px',
      padding: '12px 8px',
      borderRadius: '8px',
      backgroundColor: 'white',
      border: '1px solid #e0e0e0',
      boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
    }}>
      <span>📄</span>
      Termos
    </a>
  </Link>

  {/* Quem Somos */}
  <Link href="/quem-somos" passHref legacyBehavior>
    <a className="btn-top btn-top-primary" style={{
      minHeight: '50px',
      justifyContent: 'center',
      fontSize: '14px',
      padding: '12px 8px',
      borderRadius: '8px',
      backgroundColor: 'white',
      border: '1px solid #e0e0e0',
      boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
    }}>
      <span>👥</span>
      Sobre
    </a>
  </Link>
</div>

          {/* Linha Divisa */}
          <div style={{
            height: '1px',
            background: 'linear-gradient(90deg, transparent, #095400, transparent)',
            margin: '25px auto',
            maxWidth: '300px',
            width: '100%'
          }}></div>

          {/* Redes Sociais */}
          <div style={{
            marginBottom: '20px'
          }}>
            <h4 style={{
              color: '#095400',
              fontSize: '16px',
              marginBottom: '15px',
              fontWeight: '600'
            }}>
              Siga-nos nas Redes Sociais
            </h4>
            
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '20px',
              alignItems: 'center',
              flexWrap: 'wrap'
            }}>
              {/* Facebook */}
              <a 
                href="https://www.facebook.com/MarquesVendaspmg" 
                target="_blank" 
                rel="noopener noreferrer"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '40px',
                  height: '40px',
                  borderRadius: '8px',
                  transition: 'all 0.3s ease',
                  textDecoration: 'none',
                  backgroundColor: 'white',
                  border: '1px solid #e0e0e0',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                }}
              >
                <img 
                  src="https://i.imgur.com/prULUUA.png" 
                  alt="Facebook" 
                  style={{
                    width: '20px',
                    height: '20px'
                  }}
                />
              </a>

              {/* Instagram */}
              <a 
                href="https://www.instagram.com/marquesvendaspmg" 
                target="_blank" 
                rel="noopener noreferrer"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '40px',
                  height: '40px',
                  borderRadius: '8px',
                  transition: 'all 0.3s ease',
                  textDecoration: 'none',
                  backgroundColor: 'white',
                  border: '1px solid #e0e0e0',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                }}
              >
                <img 
                  src="https://i.imgur.com/I0ZZLjG.png" 
                  alt="Instagram" 
                  style={{
                    width: '20px',
                    height: '20px'
                  }}
                />
              </a>

              {/* YouTube */}
              <a 
                href="https://www.youtube.com/@MarquesVendasPMG" 
                target="_blank" 
                rel="noopener noreferrer"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '40px',
                  height: '40px',
                  borderRadius: '8px',
                  transition: 'all 0.3s ease',
                  textDecoration: 'none',
                  backgroundColor: 'white',
                  border: '1px solid #e0e0e0',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                }}
              >
                <img 
                  src="https://i.imgur.com/WfpZ8Gg.png" 
                  alt="YouTube" 
                  style={{
                    width: '20px',
                    height: '20px'
                  }}
                />
              </a>
            </div>
          </div>

          {/* Informações de Contato e Copyright */}
          <div style={{ 
            textAlign: 'center',
            paddingTop: '15px',
            borderTop: '1px solid #e0e0e0'
          }}>
            <p style={{ 
              margin: '0 0 15px 0', 
              fontSize: '11px', 
              color: '#999',
              lineHeight: '1.4',
              fontStyle: 'italic',
              maxWidth: '800px',
              marginLeft: 'auto',
              marginRight: 'auto',
              padding: '0 10px'
            }}>
              <strong>PMG Atacadista</strong> - Seu fornecedor de confiança em <strong>São Paulo</strong>. 
              Especializados em <strong>atacado food service</strong> para restaurantes, bares e mercados. 
              Atendemos <strong>Itapecerica da Serra, Grande SP, Sul de Minas Gerais e Sul do Rio de Janeiro</strong>. 
              Trabalhamos com as melhores marcas do mercado para garantir qualidade e satisfação aos nossos clientes.
            </p>
            
            <p style={{ 
              margin: '8px 0', 
              fontSize: '14px',
              color: '#666',
              lineHeight: '1.5'
            }}>
              © {new Date().getFullYear()} Marques Vendas PMG. Todos os direitos reservados.
            </p>
            <p style={{ 
              margin: '8px 0', 
              fontSize: '12px', 
              color: '#888',
              lineHeight: '1.4'
            }}>
              Endereço: Estrada Ferreira Guedes, 784 - Potuverá 
              <br />
              CEP: 06885-150 - Itapecerica da Serra - SP
            </p>
            <p style={{ 
              margin: '8px 0', 
              fontSize: '12px', 
              color: '#888'
            }}>
              📞 Telefone: (11) 91357-2902
            </p>
          </div>
        </div>
      </footer>

      {/* ✅ ESTILOS CSS ADICIONAIS */}
      <style jsx>{`
        @keyframes fadeInOut {
          0%, 100% { opacity: 0; transform: translateY(-10px); }
          10%, 90% { opacity: 1; transform: translateY(0); }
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
      `}</style>
    </div>
  );
};

export default OfertasPage;
