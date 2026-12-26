// constants/ofertas.js
export const featuredProducts = [
  { id: 52, name: 'ÁGUA MINERAL BUONAVITA COM GÁS 510 ML (PCT 12 UN)', category: 'Ofertas', price: 20.55, image: 'https://www.marquesvendaspmg.shop/images/agua-mineral-buonavita-com-gas-510-ml-pct-12-un-pmg-atacadista.jpg', gtin: '7898641870648' },
  { id: 53, name: 'ÁGUA MINERAL BUONAVITA SEM GÁS 510 ML (PCT 12 UN)', category: 'Ofertas', price: 15.33, image: 'https://www.marquesvendaspmg.shop/images/agua-mineral-buonavita-sem-gas-510-ml-pct-12-un-pmg-atacadista.jpg', gtin: '7898641870228' },
  { id: 3164, name: 'SUCO DE LARANJA INTEGRAL TUTTY 3 L', category: 'Ofertas', price: 27.15, image: 'https://www.marquesvendaspmg.shop/images/suco-de-laranja-integral-tutty-3-l-pct-4-un.webp', gtin: '7898945930512' },
  { id: 896, name: 'REQUEIJÃO GALILEO COM AMIDO 1,5 KILO', category: 'Ofertas', price: 13.80, image: 'https://www.marquesvendaspmg.shop/images/requeijao-galileo-com-amido-15-kilo-pmg-atacadista.jpg', gtin: '7896728992528' },
  { id: 924, name: 'REQUEIJÃO VALE DO PARDO COM AMIDO 1,8 KILO', category: 'Ofertas', price: 11.66, image: 'https://www.marquesvendaspmg.shop/images/requeijao-vale-do-pardo-com-amido-18-kilo-pmg-atacadista.jpg', gtin: '7896557222834' },
  { id: 711, name: 'MISTURA DE REQUEIJÃO SABOR CHEDDAR ROSELI 1,2 KILO', category: 'Ofertas', price: 14.20, image: 'https://www.marquesvendaspmg.shop/images/mistura-de-requeijao-sabor-cheddar-roseli-12-kilo-pmg-atacadista.jpg', gtin: '7896825400124' },
  { id: 712, name: 'MISTURA DE REQUEIJÃO SABOR CHEDDAR TOP CHEDDAR 1,2 KILO', category: 'Ofertas', price: 11.88, image: 'https://www.marquesvendaspmg.shop/images/mistura-de-requeijao-sabor-cheddar-top-cheddar-12-kilo-pmg-atacadista.jpg', gtin: '7896557222650' },
  { id: 1282, name: 'GORDURA VEGETAL FRY 400 COAMO (BD 14,5 KILO)', category: 'Ofertas', price: 175.66, image: 'https://www.marquesvendaspmg.shop/images/gordura-vegetal-fry-400-coamo-bd-145-kilo-pmg-atacadista.jpg', gtin: '7896279602747' },
  { id: 1355, name: 'ÓLEO DE ALGODÃO ELOGIATA FLOR DE ALGODÃO (BD 15,8 L)', category: 'Ofertas', price: 182.22, image: 'https://www.marquesvendaspmg.shop/images/oleo-de-algodao-elogiata-flor-de-algodao-bd-158-l-pmg-atacadista.jpg', gtin: '7898914796286' },
  { id: 1365, name: 'ÓLEO DE SOJA VILA VELHA (GL 18 L)', category: 'Ofertas', price: 168.29, image: 'https://www.marquesvendaspmg.shop/images/oleo-de-soja-vila-velha-gl-18-l-pmg-atacadista.jpg', gtin: '7896223709430' },
];

// Array com os IDs em oferta (fácil de verificar)
export const IDs_EM_OFERTA = featuredProducts.map(p => p.id);

// Objeto para buscar preço de oferta por ID rapidamente
export const PRECO_OFERTA_POR_ID = Object.fromEntries(
  featuredProducts.map(p => [p.id, p.price])
);