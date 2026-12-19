// constants/ofertas.js
export const featuredProducts = [
  { id: 3285, name: 'PÃO DE HAMBÚRGUER CONGELADO BRIOCHE AL FORNO 390 G (CX 8 PCTS)', category: 'Ofertas', price: 113.80, image: 'https://www.marquesvendaspmg.shop/images/pao-de-hamburguer-congelado-brioche-al-forno-390-g-cx-8-pcts.webp', gtin: '7898977371017' },
  { id: 3286, name: 'PÃO DE HAMBÚRGUER CONGELADO GERGELIM AL FORNO 300 G (CX 10 PCTS)', category: 'Ofertas', price: 95.00, image: 'https://www.marquesvendaspmg.shop/images/pao-de-hamburguer-congelado-gergelim-al-forno-300-g-cx-10-pcts.webp', gtin: '7898977371031' },
  { id: 3287, name: 'PÃO DE HAMBÚRGUER CONGELADO TRADICIONAL AL FORNO 300 G (CX 10 PCTS)', category: 'Ofertas', price: 89.99, image: 'https://www.marquesvendaspmg.shop/images/pao-de-hamburguer-congelado-tradicional-al-forno-300-g-cx-10-pcts.webp', gtin: '7898977371024' },
  { id: 400, name: 'MOLHO BILLY & JACK ORIGINAL KISABOR 1,01 KILO (CX 6 BAG)', category: 'Ofertas', price: 123.00, image: 'https://www.marquesvendaspmg.shop/images/molho-billy-jack-original-kisabor-101-kilo-cx-6-bag-pmg-atacadista.jpg', gtin: '7898937864115' },
  { id: 392, name: 'MOLHO BACONNAISE JUNIOR 1,1 KILO', category: 'Ofertas', price: 53.09, image: 'https://www.marquesvendaspmg.shop/images/molho-baconnaise-junior-11-kilo-pmg-atacadista.jpg', gtin: '7896102830729' },
  { id: 502, name: 'OVOS BRANCOS TIPO GRANDE MODELO 60 UN (CX 2 BDJ)', category: 'Ofertas', price: 40.85, image: 'https://www.marquesvendaspmg.shop/images/ovos-brancos-tipo-grande-modelo-60-un-cx-2-bdj-pmg-atacadista.jpg', gtin: '7898359990218' },
  { id: 1121, name: 'AZEITE DE OLIVA EXTRA VIRGEM COCINERO 500 ML', category: 'Ofertas', price: 23.55, image: 'https://www.marquesvendaspmg.shop/images/azeite-de-oliva-extra-virgem-cocinero-500-ml-pmg-atacadista.jpg', gtin: '7790070218216' },
  { id: 3273, name: 'BATATA PALITO CONGELADA PRÉ FRITA 9 MM CORTE TRADICIONAL MCCAIN 2,5 KILO (CX 6 PCT)', category: 'Ofertas', price: 215.33, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-9-mm-corte-tradicional-mccain-25-kg-cx-6-pct.webp', gtin: '6947043003138' },
  { id: 2736, name: 'BATATA PALITO CONGELADA PRÉ FRITA 7 MM CORTE FINO FAST FOOD CRISPY BEM BRASIL 2 KILO (CX 6 PCT)', category: 'Ofertas', price: 202.99, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-7-mm-corte-fino-fast-food-crispy-bem-brasil-2-kg-cx-6-pct.webp', gtin: '7898921567893' },
  { id: 2367, name: 'QUEIJO CRISPY BURGER SEARA GOURMET 100 G (CX 26 UN)', category: 'Ofertas', price: 116.99, image: 'https://www.marquesvendaspmg.shop/images/queijo-crispy-burger-seara-gourmet.png', gtin: '7894904279678' },
];

// Array com os IDs em oferta (fácil de verificar)
export const IDs_EM_OFERTA = featuredProducts.map(p => p.id);

// Objeto para buscar preço de oferta por ID rapidamente
export const PRECO_OFERTA_POR_ID = Object.fromEntries(
  featuredProducts.map(p => [p.id, p.price])
);
