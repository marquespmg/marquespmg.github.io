// constants/ofertas.js
export const featuredProducts = [
  { id: 2368, name: 'ACÉM BOVINO CONGELADO EM CUBOS ALFAMA 2 KILO', category: 'Ofertas', price: 85.99, image: 'https://www.marquesvendaspmg.shop/images/acem-bovino-congelado-em-cubos-alfama-2-kg-cx-3-pct.webp', gtin: '7898978666075' },
  { id: 2754, name: 'ALCATRA BOVINA CONGELADA EM BIFE ALFAMA 2 KILO', category: 'Ofertas', price: 124.55, image: 'https://www.marquesvendaspmg.shop/images/alcatra-bovina-congelada-em-bife-alfama-2-kg-cx-3-pct.webp', gtin: '7898978666006' },
  { id: 533, name: 'CARNE SECA BOVINA CONGELADA DESFIADA ALFAMA 1 KILO', category: 'Ofertas', price: 68.55, image: 'https://www.marquesvendaspmg.shop/images/carne-seca-bovina-congelada-desfiada-alfama-1-kg-pmg-atacadista.jpg', gtin: '7898952379731' },
  { id: 3102, name: 'COSTELA BOVINA CONGELADA DESFIADA ALFAMA 1 KILO', category: 'Ofertas', price: 69.35, image: 'https://www.marquesvendaspmg.shop/images/costela-bovina-congelada-desfiada-alfama-1-kg-cx-6-pct.webp', gtin: '7898786880137' },
  { id: 556, name: 'CUPIM BOVINO CONGELADO DESFIADO ALFAMA 1 KILO', category: 'Ofertas', price: 69.35, image: 'https://www.marquesvendaspmg.shop/images/cupim-bovino-congelado-desfiado-alfama-1-kg-pmg-atacadista.jpg', gtin: '7898673791232' },
  { id: 507, name: 'PEITO DE FRANGO CONGELADO COZIDO DESFIADO ALFAMA 1 KILO (CX 6 PCT)', category: 'Ofertas', price: 197.20, image: 'https://www.marquesvendaspmg.shop/images/peito-de-frango-congelado-cozido-desfiado-alfama-1-kilo-cx-6-pct-pmg-atacadista.jpg', gtin: '7898952379755' },
  { id: 1052, name: 'PERNIL SUÍNO CONGELADO DESFIADO ALFAMA 1 KILO PCT', category: 'Ofertas', price: 37.55, image: 'https://www.marquesvendaspmg.shop/images/pernil-suino-congelado-desfiado-alfama-1-kilo-pct-pmg-atacadista.jpg', gtin: '7898673791508' },
  { id: 2922, name: 'PEITO DE FRANGO CONGELADO EM BIFES ALFAMA 2 KILO (CX 3 PCT)', category: 'Ofertas', price: 112.99, image: 'https://www.marquesvendaspmg.shop/images/peito-de-frango-congelado-em-bifes-alfama-2-kg-cx-3-pct.webp', gtin: '7898978666150' },
  { id: 2877, name: 'PATINHO BOVINO CONGELADO EM TIRAS ALFAMA 2 KILO', category: 'Ofertas', price: 101.55, image: 'https://www.marquesvendaspmg.shop/images/patinho-bovino-congelado-em-tiras-alfama-2-kg-cx-3-pct.webp', gtin: '7898978666303' },
  { id: 3155, name: 'PATINHO BOVINO CONGELADO EM CUBOS ALFAMA 2 KILO', category: 'Ofertas', price: 101.55, image: 'https://www.marquesvendaspmg.shop/images/patinho-bovino-congelado-em-cubos-alfama-2-kg-cx-3-pct.webp', gtin: '7898978666068' },
];

// Array com os IDs em oferta (fácil de verificar)
export const IDs_EM_OFERTA = featuredProducts.map(p => p.id);

// Objeto para buscar preço de oferta por ID rapidamente
export const PRECO_OFERTA_POR_ID = Object.fromEntries(
  featuredProducts.map(p => [p.id, p.price])
);
