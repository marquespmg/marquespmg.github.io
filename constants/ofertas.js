// constants/ofertas.js
export const featuredProducts = [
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

// Array com os IDs em oferta (fácil de verificar)
export const IDs_EM_OFERTA = featuredProducts.map(p => p.id);

// Objeto para buscar preço de oferta por ID rapidamente
export const PRECO_OFERTA_POR_ID = Object.fromEntries(
  featuredProducts.map(p => [p.id, p.price])
);
