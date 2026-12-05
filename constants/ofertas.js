// constants/ofertas.js
export const featuredProducts = [
  { id: 3242, name: 'POLPA DE ABACAXI COM HORTELÃ CONGELADA CANAÃ 102 G (CX 50 UN)', category: 'Ofertas', price: 71.51, image: 'https://www.marquesvendaspmg.shop/images/polpa-de-abacaxi-com-hortela-congelada-canaa-102-g-cx-50-un.webp', gtin: '7898130772255' },
  { id: 3243, name: 'POLPA DE ABACAXI CONGELADA CANAÃ 102 G (CX 50 UN)', category: 'Ofertas', price: 68.38, image: 'https://www.marquesvendaspmg.shop/images/polpa-de-abacaxi-congelada-canaa-102-g-cx-50-un.webp', gtin: '7898130772019' },
  { id: 3244, name: 'POLPA DE ACEROLA CONGELADA CANAÃ 102 G (CX 50 UN)', category: 'Ofertas', price: 71.51, image: 'https://www.marquesvendaspmg.shop/images/polpa-de-acerola-congelada-canaa-102-g-cx-50-un.webp', gtin: '7898130772026' },
  { id: 3245, name: 'POLPA DE MANGA CONGELADA CANAÃ 102 G (CX 50 UN)', category: 'Ofertas', price: 60.61, image: 'https://www.marquesvendaspmg.shop/images/polpa-de-manga-congelada-canaa-102-g-cx-50-un.webp', gtin: '7898130772071' },
  { id: 3246, name: 'POLPA DE MARACUJÁ CONGELADA CANAÃ 102 G (CX 50 UN)', category: 'Ofertas', price: 119.87, image: 'https://www.marquesvendaspmg.shop/images/polpa-de-maracuja-congelada-canaa-102-g-cx-50-un.webp', gtin: '7898130772095' },
  { id: 3247, name: 'POLPA DE MORANGO CONGELADA CANAÃ 102 G (CX 50 UN)', category: 'Ofertas', price: 119.87, image: 'https://www.marquesvendaspmg.shop/images/polpa-de-morango-congelada-canaa-102-g-cx-50-un.webp', gtin: '7898130772101' },
  { id: 3231, name: 'EMMENTAL FATIADO PROCESSADO 184 FATIAS SCHREIBER 2,27 KILO', category: 'Ofertas', price: 107.11, image: 'https://www.marquesvendaspmg.shop/images/emmental-fatiado-processado-184-fatias-schreiber-227-kg-cx-8-pct.webp', gtin: '7898258813069' },
  { id: 3249, name: 'PROVOLONE FATIADO PROCESSADO 184 FATIAS SCHREIBER 2,27 KILO', category: 'Ofertas', price: 111.41, image: 'https://www.marquesvendaspmg.shop/images/provolone-fatiado-processado-184-fatias-schreiber-227-kg-cx-8-pct.webp', gtin: '7898258813076' },
  { id: 3230, name: 'DOCE DE LEITE FORNEÁVEL CAMPONESA 4,6 KILO', category: 'Ofertas', price: 98.28, image: 'https://www.marquesvendaspmg.shop/images/doce-de-leite-forneavel-camponesa-46-kg-cx-4-bd.webp', gtin: '7896259426363' },
  { id: 3232, name: 'LEITE CONDENSADO INTEGRAL CAMPONESA 5 KILO', category: 'Ofertas', price: 79.37, image: 'https://www.marquesvendaspmg.shop/images/leite-condensado-integral-camponesa-5-kg-cx-2-bag.webp', gtin: '7896259417408' },
];

// Array com os IDs em oferta (fácil de verificar)
export const IDs_EM_OFERTA = featuredProducts.map(p => p.id);

// Objeto para buscar preço de oferta por ID rapidamente
export const PRECO_OFERTA_POR_ID = Object.fromEntries(
  featuredProducts.map(p => [p.id, p.price])
);
