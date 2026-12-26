// constants/saiuOferta.js
// ============================================
// 🆕 PRODUTOS QUE SAÍRAM DA OFERTA
// Quando um produto sai da oferta, ele recebe +2% de aumento
// ============================================

export const featuredProducts = [
  { id: 3131, name: 'COPA ITALIANA FATIADA PRIETO 70 G', category: 'Ofertas', price: 30.34, image: 'https://www.marquesvendaspmg.shop/images/copa-italiana-fatiada-prieto-70-g-cx-12-pct.webp', gtin: '7898700741261' },
  { id: 3143, name: 'LOMBO APIMENTADO DEFUMADO FATIADO PRIETO 80 G', category: 'Ofertas', price: 11.33, image: 'https://www.marquesvendaspmg.shop/images/lombo-apimentado-defumado-fatiado-prieto-80-g-cx-14-pct.webp', gtin: '7897053006232' },
  { id: 3148, name: 'PANCETA SUÍNA DEFUMADA FATIADA PRIETO 80 G', category: 'Ofertas', price: 12.54, image: 'https://www.marquesvendaspmg.shop/images/panceta-suina-defumada-fatiada-prieto-80-g-cx-14-pct.webp', gtin: '7897053009929' },
  { id: 3149, name: 'PARMA PRESUNTO CRU FATIADO ITALIANO PRIETO 70 G', category: 'Ofertas', price: 23.01, image: 'https://www.marquesvendaspmg.shop/images/parma-presunto-cru-fatiado-italiano-prieto-70-g-cx-12-pct.webp', gtin: '7898700741247' },
  { id: 3150, name: 'PARMA PRESUNTO CRU FATIADO SERRANO ESPANHOL PRIETO 70 G', category: 'Ofertas', price: 24.11, image: 'https://www.marquesvendaspmg.shop/images/parma-presunto-cru-fatiado-serrano-espanhol-prieto-70-g-cx-12-pct.webp', gtin: '7898700741308' },
  { id: 3157, name: 'PEPPERONI FATIADO PRIETO 500 G', category: 'Ofertas', price: 30.26, image: 'https://www.marquesvendaspmg.shop/images/pepperoni-fatiado-prieto-500-g-cx-12-pct.webp', gtin: '7897053013759' },
  { id: 3159, name: 'PRESUNTO DEFUMADO FATIADO PRIETO 80 G', category: 'Ofertas', price: 8.05, image: 'https://www.marquesvendaspmg.shop/images/presunto-defumado-fatiado-prieto-80-g-cx-14-pct.webp', gtin: '7897053005716' },
  { id: 3160, name: 'PRESUNTO REAL FATIADO PRIETO 80 G', category: 'Ofertas', price: 10.41, image: 'https://www.marquesvendaspmg.shop/images/presunto-real-fatiado-prieto-80-g-cx-14-pct.webp', gtin: '7897053006577' },
  { id: 3163, name: 'SALAME MILANO FATIADO PRIETO 70 G', category: 'Ofertas', price: 22.82, image: 'https://www.marquesvendaspmg.shop/images/salame-milano-fatiado-prieto-70-g-cx-12-pct.webp', gtin: '7898700741254' },
  { id: 877, name: 'REQUEIJÃO CATUPIRY SEM AMIDO 1,5 KILO', category: 'Ofertas', price: 55.15, image: 'https://www.marquesvendaspmg.shop/images/requeijao-catupiry-sem-amido-15-kilo-pmg-atacadista.jpg', gtin: '7896353301207' },
  { id: 914, name: 'REQUEIJÃO SCALA SEM AMIDO 1,5 KILO', category: 'Ofertas', price: 47.60, image: 'https://www.marquesvendaspmg.shop/images/requeijao-scala-sem-amido-15-kilo-pmg-atacadista.jpg', gtin: '7898039680774' },
  { id: 917, name: 'REQUEIJÃO TIROLEZ SEM AMIDO 1,5 KILO', category: 'Ofertas', price: 41.99, image: 'https://www.marquesvendaspmg.shop/images/requeijao-tirolez-sem-amido-15-kilo-pmg-atacadista.jpg', gtin: '7896030521362' },
  { id: 1246, name: 'CATCHUP SACHÊ HEINZ 7 G (CX 144 UN)', category: 'Ofertas', price: 18.99, image: 'https://www.marquesvendaspmg.shop/images/catchup-sache-heinz-7-g-cx-144-un-pmg-atacadista.jpg', gtin: '17896102503453' },
  { id: 1302, name: 'MAIONESE SACHÊ HEINZ 7 G (CX 144 UN)', category: 'Ofertas', price: 18.99, image: 'https://www.marquesvendaspmg.shop/images/maionese-sache-heinz-7-g-cx-144-un-pmg-atacadista.jpg', gtin: '17896102503460' },
  { id: 1352, name: 'MOSTARDA SACHÊ HEINZ 5 G (CX 144 UN)', category: 'Ofertas', price: 18.99, image: 'https://www.marquesvendaspmg.shop/images/mostarda-sache-heinz-5-g-cx-144-un-pmg-atacadista.jpg', gtin: '17896102503484' },
  { id: 15, name: 'BAÚ MOCHILA PRATA LAMINADO PARA PIZZA MIL ROTAS (UN)', category: 'Ofertas', price: 208.00, image: 'https://www.marquesvendaspmg.shop/images/bau-mochila-prata-laminado-para-pizza-mil-rotas-un-pmg-atacadista.jpg', gtin: '0741559481086' },
  { id: 17, name: 'BAÚ MOCHILA VERMELHO LAMINADO COM BOLSÃO PARA PIZZA MIL ROTAS (UN)', category: 'Ofertas', price: 222.00, image: 'https://www.marquesvendaspmg.shop/images/bau-mochila-vermelho-laminado-com-bolsao-para-pizza-mil-rotas-un-pmg-atacadista.jpg', gtin: '0741559481208' },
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
  { id: 2368, name: 'ACÉM BOVINO CONGELADO EM CUBOS ALFAMA 2 KILO', category: 'Ofertas', price: 85.99, image: 'https://www.marquesvendaspmg.shop/images/acem-bovino-congelado-em-cubos-alfama-2-kg-cx-3-pct.webp', gtin: '7898978666075' },
  { d: 2754, name: 'ALCATRA BOVINA CONGELADA EM BIFE ALFAMA 2 KILO', category: 'Ofertas', price: 124.55, image: 'https://www.marquesvendaspmg.shop/images/alcatra-bovina-congelada-em-bife-alfama-2-kg-cx-3-pct.webp', gtin: '7898978666006' },
  { id: 533, name: 'CARNE SECA BOVINA CONGELADA DESFIADA ALFAMA 1 KILO', category: 'Ofertas', price: 68.55, image: 'https://www.marquesvendaspmg.shop/images/carne-seca-bovina-congelada-desfiada-alfama-1-kg-pmg-atacadista.jpg', gtin: '7898952379731' },
  { id: 3102, name: 'COSTELA BOVINA CONGELADA DESFIADA ALFAMA 1 KILO', category: 'Ofertas', price: 69.35, image: 'https://www.marquesvendaspmg.shop/images/costela-bovina-congelada-desfiada-alfama-1-kg-cx-6-pct.webp', gtin: '7898786880137' },
  { id: 556, name: 'CUPIM BOVINO CONGELADO DESFIADO ALFAMA 1 KILO', category: 'Ofertas', price: 69.35, image: 'https://www.marquesvendaspmg.shop/images/cupim-bovino-congelado-desfiado-alfama-1-kg-pmg-atacadista.jpg', gtin: '7898673791232' },
  { id: 507, name: 'PEITO DE FRANGO CONGELADO COZIDO DESFIADO ALFAMA 1 KILO (CX 6 PCT)', category: 'Ofertas', price: 197.20, image: 'https://www.marquesvendaspmg.shop/images/peito-de-frango-congelado-cozido-desfiado-alfama-1-kilo-cx-6-pct-pmg-atacadista.jpg', gtin: '7898952379755' },
  { id: 1052, name: 'PERNIL SUÍNO CONGELADO DESFIADO ALFAMA 1 KILO PCT', category: 'Ofertas', price: 37.55, image: 'https://www.marquesvendaspmg.shop/images/pernil-suino-congelado-desfiado-alfama-1-kilo-pct-pmg-atacadista.jpg', gtin: '7898673791508' },
  { id: 2922, name: 'PEITO DE FRANGO CONGELADO EM BIFES ALFAMA 2 KILO (CX 3 PCT)', category: 'Ofertas', price: 112.99, image: 'https://www.marquesvendaspmg.shop/images/peito-de-frango-congelado-em-bifes-alfama-2-kg-cx-3-pct.webp', gtin: '7898978666150' },
  { id: 2877, name: 'PATINHO BOVINO CONGELADO EM TIRAS ALFAMA 2 KILO', category: 'Ofertas', price: 101.55, image: 'https://www.marquesvendaspmg.shop/images/patinho-bovino-congelado-em-tiras-alfama-2-kg-cx-3-pct.webp', gtin: '7898978666303' },
  { id: 3155, name: 'PATINHO BOVINO CONGELADO EM CUBOS ALFAMA 2 KILO', category: 'Ofertas', price: 101.55, image: 'https://www.marquesvendaspmg.shop/images/patinho-bovino-congelado-em-cubos-alfama-2-kg-cx-3-pct.webp', gtin: '7898978666068' },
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

// Array com os IDs que saíram da oferta (fácil de verificar)
export const IDS_SAIRAM_OFERTA = featuredProducts.map(p => p.id);

// Percentual de aumento aplicado aos produtos que saíram da oferta
export const PERCENTUAL_AUMENTO_SAIU_OFERTA = 5; // 5%

// Função helper para verificar se um produto saiu da oferta
export function produtoSaiuDaOferta(id) {
  return IDS_SAIRAM_OFERTA.includes(Number(id));
}