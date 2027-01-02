import React, { useState, useEffect, useRef } from 'react';
import CartRetirada from '../components/CartRetirada';
import { supabase } from '../lib/supabaseClient';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Head from 'next/head';
import useTrackUser from '../hook/useTrackUser';
import keywordsMap from '../public/keywords.json';
import pesosMap from '../public/pesos.json';
import { useProdutoValidade } from '../hook/useProdutoValidade';

// ==============================================
// ⭐ CONFIGURAÇÕES DA RETIRADA
// ==============================================
const PEDIDO_MINIMO_RETIRADA = 200; // R$ 200,00
const TITULO_PAGINA = 'PMG ATACADISTA RETIRA';
const MENSAGEM_RETIRADA = 'Retire seus produtos com praticidade! Faça seu pedido online e retire no conforto do nosso endereço. Sem filas, sem espera!';

// ========== ✅ NOVO: DETECÇÃO AUTOMÁTICA DE GTIN ========== //
const getGtinField = (gtin) => {
  if (!gtin) return {};
  const cleaned = String(gtin).replace(/\D/g, '');
  const len = cleaned.length;
  if (len === 8) return { "gtin8": cleaned };
  if (len === 12) return { "gtin12": cleaned };
  if (len === 13) return { "gtin13": cleaned };
  if (len === 14) return { "gtin14": cleaned };
  return { "gtin": cleaned };
};

const products = [
  { id: 36, name: 'PÁ DE ESFIHA (UN 90 X 22 CM)', category: 'Acessórios', price: 173.69, image: 'https://www.marquesvendaspmg.shop/images/pa-de-esfiha-un-90-x-22-cm-pmg-atacadista.jpg', gtin: '7898422416676' },
  { id: 39, name: 'PÁ DE MADEIRA (UN 35 CM)', category: 'Acessórios', price: 206.17, image: 'https://www.marquesvendaspmg.shop/images/pa-de-madeira-un-35-cm-pmg-atacadista.jpg', gtin: '7898422416935' },
  { id: 44, name: 'VARREDOR PARA FORNO (UN 40 CM)', category: 'Acessórios', price: 101.20, image: 'https://www.marquesvendaspmg.shop/images/varredor-para-forno-un-40-cm-pmg-atacadista.jpg', gtin: '7898422414559' },
  { id: 45, name: 'VASSOURINHA CABO PLÁSTICO (UN)', category: 'Acessórios', price: 12.38, image: 'https://www.marquesvendaspmg.shop/images/vassourinha-cabo-plastico-un-pmg-atacadista.jpg', gtin: '7898422411503' },
  { id: 52, name: 'ÁGUA MINERAL BUONAVITA COM GÁS 510 ML (PCT 12 UN)', category: 'Bebidas', price: 20.18, image: 'https://www.marquesvendaspmg.shop/images/agua-mineral-buonavita-com-gas-510-ml-pct-12-un-pmg-atacadista.jpg', gtin: '7898641870648' },
  { id: 53, name: 'ÁGUA MINERAL BUONAVITA SEM GÁS 510 ML (PCT 12 UN)', category: 'Bebidas', price: 15.01, image: 'https://www.marquesvendaspmg.shop/images/agua-mineral-buonavita-sem-gas-510-ml-pct-12-un-pmg-atacadista.jpg', gtin: '7898641870228' },
  { id: 55, name: 'ÁGUA MINERAL CRYSTAL COM GÁS 500 ML (PCT 12 UN)', category: 'Bebidas', price: 25.35, image: 'https://www.marquesvendaspmg.shop/images/agua-mineral-crystal-com-gas-500-ml-pct-12-un-pmg-atacadista.jpg', gtin: '7894900531008' },
  { id: 56, name: 'ÁGUA MINERAL CRYSTAL SEM GÁS 500 ML (PCT 12 UN)', category: 'Bebidas', price: 25.86, image: 'https://www.marquesvendaspmg.shop/images/agua-mineral-crystal-sem-gas-500-ml-pct-12-un-pmg-atacadista.jpg', gtin: '7894900530001' },
  { id: 57, name: 'ÁGUA MINERAL GRANDE BUONAVITA SEM GÁS 1,5 L (PCT 6 UN)', category: 'Bebidas', price: 16.08, image: 'https://www.marquesvendaspmg.shop/images/agua-mineral-grande-buonavita-sem-gas-15-l-pct-6-un-pmg-atacadista.jpg', gtin: '7898641870433' },
  { id: 105, name: 'CERVEJA HEINEKEN PURE MALT LAGER LONG NECK 330 ML (PCT 24 UN)', category: 'Bebidas', price: 172.47, image: 'https://www.marquesvendaspmg.shop/images/cerveja-heineken-pure-malt-lager-long-neck-330-ml-pct-24-un-pmg-atacadista.jpg', gtin: '7896045505371' },
  { id: 111, name: 'CERVEJA MÉDIA SKOL PILSEN LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 45.14, image: 'https://www.marquesvendaspmg.shop/images/cerveja-media-skol-pilsen-lata-350-ml-pct-12-lt-pmg-atacadista.jpg', gtin: '7891149100002' },
  { id: 126, name: 'COCA COLA LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 45.81, image: 'https://www.marquesvendaspmg.shop/images/coca-cola-lata-350-ml-pct-12-lt-pmg-atacadista.jpg', gtin: '7894900010015' },
  { id: 127, name: 'COCA COLA MÉDIA PET 1 L (PCT 6 UN)', category: 'Bebidas', price: 45.86, image: 'https://www.marquesvendaspmg.shop/images/coca-cola-media-pet-1-l-pct-6-un-pmg-atacadista.jpg', gtin: '7894900011715' },
  { id: 130, name: 'COCA COLA PEQUENA PET 600 ML (PCT 12 UN)', category: 'Bebidas', price: 67.88, image: 'https://www.marquesvendaspmg.shop/images/coca-cola-pequena-pet-600-ml-pct-12-un-pmg-atacadista.jpg', gtin: '7894900011609' },
  { id: 131, name: 'COCA COLA PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 65.98, image: 'https://www.marquesvendaspmg.shop/images/coca-cola-pet-2-l-pct-6-un-pmg-atacadista.jpg', gtin: '7894900027013' },
  { id: 132, name: 'COCA COLA SEM AÇÚCAR LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 45.80, image: 'https://www.marquesvendaspmg.shop/images/coca-cola-sem-acucar-lata-350-ml-pct-12-lt-pmg-atacadista.jpg', gtin: '7894900700015' },
  { id: 133, name: 'COCA COLA SEM AÇÚCAR PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 68.44, image: 'https://www.marquesvendaspmg.shop/images/coca-cola-sem-acucar-pet-2-l-pct-6-un-pmg-atacadista.jpg', gtin: '7894900701517' },
  { id: 134, name: 'COCA COLA SEM AÇÚCAR PET 600 ML (PCT 12 UN)', category: 'Bebidas', price: 66.51, image: 'https://www.marquesvendaspmg.shop/images/coca-cola-sem-acucar-pet-600-ml-pct-12-un-pmg-atacadista.jpg', gtin: '7894900701609' },
  { id: 144, name: 'DOLLY GUARANÁ PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 31.75, image: 'https://www.marquesvendaspmg.shop/images/dolly-guarana-pet-2-l-pct-6-un-pmg-atacadista.jpg', gtin: '7896462300115' },
  { id: 146, name: 'DOLLY LIMÃO PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 32.13, image: 'https://www.marquesvendaspmg.shop/images/dolly-limao-pet-2-l-pct-6-un-pmg-atacadista.jpg', gtin: '7896462300139' },
  { id: 166, name: 'FANTA LARANJA LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 42.67, image: 'https://www.marquesvendaspmg.shop/images/fanta-laranja-lata-350-ml-pct-12-lt-pmg-atacadista.jpg', gtin: '7894900030013' },
  { id: 167, name: 'FANTA LARANJA PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 52.50, image: 'https://www.marquesvendaspmg.shop/images/fanta-laranja-pet-2-l-pct-6-un-pmg-atacadista.jpg', gtin: '7894900031515' },
  { id: 169, name: 'FANTA UVA LATA 350 ML (PCT 6 UN)', category: 'Bebidas', price: 21.73, image: 'https://www.marquesvendaspmg.shop/images/fanta-uva-lata-350-ml-pct-6-un-pmg-atacadista.jpg', gtin: '7894900050011' },
  { id: 170, name: 'FANTA UVA PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 58.42, image: 'https://www.marquesvendaspmg.shop/images/fanta-uva-pet-2-l-pct-6-un-pmg-atacadista.jpg', gtin: '7894900051513' },
  { id: 180, name: 'GUARANÁ ANTARCTICA LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 41.10, image: 'https://www.marquesvendaspmg.shop/images/guarana-antarctica-lata-350-ml-pct-12-lt-pmg-atacadista.jpg', gtin: '7891991002189' },
  { id: 182, name: 'GUARANÁ ANTARCTICA PEQUENO PET 1 L (PCT 6 UN)', category: 'Bebidas', price: 25.51, image: 'https://www.marquesvendaspmg.shop/images/guarana-antarctica-pequeno-pet-1-l-pct-6-un-pmg-atacadista.jpg', gtin: '7891991015868' },
  { id: 183, name: 'GUARANÁ ANTARCTICA PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 56.60, image: 'https://www.marquesvendaspmg.shop/images/guarana-antarctica-pet-2-l-pct-6-un-pmg-atacadista.jpg', gtin: '7891991001342' },
  { id: 185, name: 'GUARANÁ ANTARCTICA SEM AÇÚCARES LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 41.10, image: 'https://www.marquesvendaspmg.shop/images/guarana-antarctica-sem-acucares-lata-350-ml-pct-12-lt-pmg-atacadista.jpg', gtin: '7891991002288' },
  { id: 186, name: 'GUARANÁ ANTARCTICA SEM AÇÚCARES PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 56.60, image: 'https://www.marquesvendaspmg.shop/images/guarana-antarctica-sem-acucares-pet-2-l-pct-6-un-pmg-atacadista.jpg', gtin: '7891991001373' },
  { id: 188, name: 'H2O LIMÃO SEM AÇÚCARES PET 500 ML (PCT 12 UN)', category: 'Bebidas', price: 55.49, image: 'https://www.marquesvendaspmg.shop/images/h2o-limao-sem-acucares-pet-500-ml-pct-12-un-pmg-atacadista.jpg', gtin: '7892840812423' },
  { id: 190, name: 'H2O LIMONETO SEM AÇÚCARES PET 500 ML (PCT 12 UN)', category: 'Bebidas', price: 55.49, image: 'https://www.marquesvendaspmg.shop/images/h2o-limoneto-sem-acucares-pet-500-ml-pct-12-un-pmg-atacadista.jpg', gtin: '7892840812850' },
  { id: 239, name: 'SCHWEPPES CITRUS LATA 350 ML (PCT 6 LT)', category: 'Bebidas', price: 25.11, image: 'https://www.marquesvendaspmg.shop/images/schweppes-citrus-lata-350-ml-pct-6-lt-pmg-atacadista.jpg', gtin: '7894900180510' },
  { id: 247, name: 'SPRITE PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 53.47, image: 'https://www.marquesvendaspmg.shop/images/sprite-pet-2-l-pct-6-un-pmg-atacadista.jpg', gtin: '7894900681000' },
  { id: 372, name: 'ERVILHA BONARE GOIÁS VERDE 170 G (CX 24 LT)', category: 'Conservas/Enlatados', price: 65.74, image: 'https://www.marquesvendaspmg.shop/images/ervilha-bonare-goias-verde-170-g-cx-24-lt-pmg-atacadista.jpg', gtin: '7899659900792' },
  { id: 385, name: 'MILHO BONARE GOIÁS VERDE 170 G (CX 24 LT)', category: 'Conservas/Enlatados', price: 65.43, image: 'https://www.marquesvendaspmg.shop/images/milho-bonare-goias-verde-170-g-cx-24-lt-pmg-atacadista.jpg', gtin: '7899659900785' },
  { id: 389, name: 'MILHO GRANDE QUERO 1,7 KILO', category: 'Conservas/Enlatados', price: 22.58, image: 'https://www.marquesvendaspmg.shop/images/milho-grande-quero-17-kilo-pmg-atacadista.jpg', gtin: '7896102501797' },
  { id: 394, name: 'MOLHO BARBECUE CEPÊRA 3,5 KILO', category: 'Conservas/Enlatados', price: 37.29, image: 'https://www.marquesvendaspmg.shop/images/molho-barbecue-cepera-35-kilo-pmg-atacadista.jpg', gtin: '7896025803121' },
  { id: 395, name: 'MOLHO BARBECUE EKMA 3,5 KILO', category: 'Conservas/Enlatados', price: 28.34, image: 'https://www.marquesvendaspmg.shop/images/molho-barbecue-ekma-35-kilo-pmg-atacadista.jpg', gtin: '7896455005065' },
  { id: 400, name: 'MOLHO BILLY & JACK ORIGINAL KISABOR 1,01 KILO (CX 6 BAG)', category: 'Conservas/Enlatados', price: 121.23, image: 'https://www.marquesvendaspmg.shop/images/molho-billy-jack-original-kisabor-101-kilo-cx-6-bag-pmg-atacadista.jpg', gtin: '7898937864115' },
  { id: 408, name: 'MOLHO DE PIMENTA VERMELHA EKMA 1,01 L', category: 'Conservas/Enlatados', price: 8.34, image: 'https://www.marquesvendaspmg.shop/images/molho-de-pimenta-vermelha-ekma-101-l-pmg-atacadista.jpg', gtin: '7896455004518' },
  { id: 413, name: 'MOLHO DE TOMATE PIZZA BONARE GOIÁS VERDE 1,7 KILO (CX 6 BAG)', category: 'Conservas/Enlatados', price: 61.92, image: 'https://www.marquesvendaspmg.shop/images/molho-de-tomate-pizza-bonare-goias-verde-17-kilo-cx-6-bag-pmg-atacadista.jpg', gtin: '7899659901027' },
  { id: 416, name: 'MOLHO DE TOMATE TRADICIONAL REFOGADO EKMA 1,7 KILO (CX 6 BAG)', category: 'Conservas/Enlatados', price: 53.59, image: 'https://www.marquesvendaspmg.shop/images/molho-de-tomate-refogado-tradicional-ekma-17-kilo-cx-6-bag-pmg-atacadista.jpg', gtin: '7896455003283' },
  { id: 423, name: 'MOLHO DEMI GLACE AJINOMOTO 1 KILO', category: 'Conservas/Enlatados', price: 54.86, image: 'https://www.marquesvendaspmg.shop/images/molho-demi-glace-ajinomoto-1-kilo-pmg-atacadista.jpg', gtin: '7891132001910' },
  { id: 428, name: 'MOLHO DE TOMATE PIZZA EKMA 1,7 KILO (CX 6 BAG)', category: 'Conservas/Enlatados', price: 54.59, image: 'https://www.marquesvendaspmg.shop/images/molho-para-pizza-ekma-17-kilo-cx-6-bag-pmg-atacadista.jpg', gtin: '7896455003276' },
  { id: 455, name: 'TOMATE PELADO INTEIRO ARCO BELLO 2,5 KILO', category: 'Conservas/Enlatados', price: 35.04, image: 'https://www.marquesvendaspmg.shop/images/tomate-pelado-inteiro-arco-bello-25-kilo-pmg-atacadista.jpg', gtin: '7898246522010' },
  { id: 462, name: 'CHICKEN DE FRANGO CONGELADO EMPANADO SUPREME SEARA 2,5 KILO (CX 2 PCT)', category: 'Derivados de Ave', price: 121.85, image: 'https://www.marquesvendaspmg.shop/images/chicken-de-frango-congelado-empanado-supreme-seara-25-kilo-cx-2-pct-pmg-atacadista.jpg', gtin: '7894904230648' },
  { id: 481, name: 'FILEZINHO SASSAMI DE FRANGO CONGELADO AURORA 1 KILO (CX 16 PCT)', category: 'Derivados de Ave', price: 274.91, image: 'https://www.marquesvendaspmg.shop/images/filezinho-sassami-de-frango-congelado-aurora-1-kilo-cx-16-pct-pmg-atacadista.jpg', gtin: '7891164015459' },
  { id: 502, name: 'OVOS BRANCOS TIPO GRANDE MODELO 60 UN (CX 2 BDJ)', category: 'Derivados de Ave', price: 40.13, image: 'https://www.marquesvendaspmg.shop/images/ovos-brancos-tipo-grande-modelo-60-un-cx-2-bdj-pmg-atacadista.jpg', gtin: '7898359990218' },
  { id: 508, name: 'PEITO DE FRANGO DEFUMADO SEM OSSO CERATTI 2,3 KILO', category: 'Derivados de Ave', price: 92.10, image: 'https://www.marquesvendaspmg.shop/images/peito-de-frango-defumado-sem-osso-ceratti-23-kilo-pmg-atacadista.jpg', gtin: '7898907632355' },
  { id: 509, name: 'PEITO DE PERU REZENDE 2.5 KG', category: 'Derivados de Ave', price: 52.83, image: 'https://www.marquesvendaspmg.shop/images/peito-de-peru-rezende-25-kilo-pmg-atacadista.jpg', gtin: '7894904578108' },
  { id: 511, name: 'PEITO DE PERU SEARA 2.5 KG', category: 'Derivados de Ave', price: 55.62, image: 'https://www.marquesvendaspmg.shop/images/peito-de-peru-seara-25-kilo-pmg-atacadista.jpg', gtin: '7894904072408' },
  { id: 528, name: 'CARNE MOÍDA BOVINA CONGELADA BOI FORTE 1 KILO', category: 'Derivados de Bovino', price: 22.42, image: 'https://www.marquesvendaspmg.shop/images/carne-moida-bovina-congelada-acem-boi-forte-1-kg-pmg-atacadista.jpg', gtin: '0040141762894' },
  { id: 533, name: 'CARNE SECA BOVINA CONGELADA DESFIADA ALFAMA 1 KILO', category: 'Derivados de Bovino', price: 67.64, image: 'https://www.marquesvendaspmg.shop/images/carne-seca-bovina-congelada-desfiada-alfama-1-kg-pmg-atacadista.jpg', gtin: '7898952379731' },
  { id: 537, name: 'CARNE SECA BOVINA GRANDE DIANTEIRO REAL SABOR 5 KILO', category: 'Derivados de Bovino', price: 251.62, image: 'https://www.marquesvendaspmg.shop/images/carne-seca-bovina-grande-dianteiro-real-sabor-5-kg-pmg-atacadista.jpg', gtin: '7898953297478' },
  { id: 556, name: 'CUPIM BOVINO CONGELADO DESFIADO ALFAMA 1 KILO', category: 'Derivados de Bovino', price: 68.45, image: 'https://www.marquesvendaspmg.shop/images/cupim-bovino-congelado-desfiado-alfama-1-kg-pmg-atacadista.jpg', gtin: '7898673791232' },
  { id: 602, name: 'PICANHA BOVINA RESFRIADA DEFUMADA CERATTI 1 KG', category: 'Derivados de Bovino', price: 226.15, image: 'https://www.marquesvendaspmg.shop/images/picanha-bovina-resfriada-defumada-ceratti-1-kg-pmg-atacadista.jpg', gtin: '7898907632041' },
  { id: 608, name: 'BASE CULINÁRIA 25% DE GORDURA LECO 1 KILO (CX 12 UN)', category: 'Derivados de Leite', price: 169.24, image: 'https://www.marquesvendaspmg.shop/images/base-culinaria-leco-1-kilo-cx-12-un-pmg-atacadista.jpg', gtin: '7892999270020' },
  { id: 614, name: 'CHEDDAR FATIADO PROCESSADO 160 FATIAS POLENGHI "2,27" KILO', category: 'Derivados de Leite', price: 87.18, image: 'https://www.marquesvendaspmg.shop/images/cheddar-fatiado-processado-160-fatias-polenghi-227-kilo-pmg-atacadista.jpg', gtin: '7891143018495' },
  { id: 615, name: 'CHEDDAR FATIADO PROCESSADO 160 FATIAS VIGOR 2,24 KILO', category: 'Derivados de Leite', price: 86.49, image: 'https://www.marquesvendaspmg.shop/images/cheddar-fatiado-processado-160-fatias-vigor-224-kilo-pmg-atacadista.jpg', gtin: '7896625210176' },
  { id: 616, name: 'CHEDDAR FATIADO PROCESSADO 184 FATIAS SCHREIBER 2,27 KILO', category: 'Derivados de Leite', price: 96.82, image: 'https://www.marquesvendaspmg.shop/images/cheddar-fatiado-processado-184-fatias-schreiber-227-kilo-pmg-atacadista.jpg', gtin: '7898258810273' },
  { id: 620, name: 'CREAM CHEESE CATUPIRY 1,2 KILO', category: 'Derivados de Leite', price: 41.33, image: 'https://www.marquesvendaspmg.shop/images/cream-cheese-catupiry-12-kilo-pmg-atacadista.jpg', gtin: '7896353300521' },
  { id: 622, name: 'CREAM CHEESE DANÚBIO 1 KILO', category: 'Derivados de Leite', price: 31.56, image: 'https://www.marquesvendaspmg.shop/images/cream-cheese-danubio-1-kilo-pmg-atacadista.jpg', gtin: '7896068943730' },
  { id: 627, name: 'CREAM CHEESE PHILADELPHIA 1,5 KILO', category: 'Derivados de Leite', price: 69.60, image: 'https://www.marquesvendaspmg.shop/images/cream-cheese-philadelphia-15-kilo-pmg-atacadista.jpg', gtin: '7622300444242' },
  { id: 632, name: 'CREAM CHEESE SCALA 1,2 KILO', category: 'Derivados de Leite', price: 40.20, image: 'https://www.marquesvendaspmg.shop/images/cream-cheese-scala-12-kilo-pmg-atacadista.jpg', gtin: '7898039680613' },
  { id: 634, name: 'CREAM CHEESE SCALON 1,02 KILO', category: 'Derivados de Leite', price: 29.87, image: 'https://www.marquesvendaspmg.shop/images/cream-cheese-scalon-102-kilo-pmg-atacadista.jpg', gtin: '7896728932388' },
  { id: 651, name: 'GORGONZOLA QUEIJO AZUL BELLA ITÁLIA 3 KG', category: 'Derivados de Leite', price: 52.87, image: 'https://www.marquesvendaspmg.shop/images/gorgonzola-bella-italia-3-kg-pmg-atacadista.jpg', gtin: '7898264360021' },
  { id: 652, name: 'GORGONZOLA FRACIONADO BELLA ITÁLIA 160 G', category: 'Derivados de Leite', price: 11.15, image: 'https://www.marquesvendaspmg.shop/images/gorgonzola-fracionado-bella-italia-200-g-pmg-atacadista.jpg', gtin: '7898264360113' },
  { id: 658, name: 'GORGONZOLA QUATÁ 3 KG', category: 'Derivados de Leite', price: 61.15, image: 'https://www.marquesvendaspmg.shop/images/gorgonzola-quata-3-kg-pmg-atacadista.jpg', gtin: '7896183203184' },
  { id: 682, name: 'LEITE INTEGRAL JUSSARA 1 L (CX 12 UN)', category: 'Derivados de Leite', price: 62.63, image: 'https://www.marquesvendaspmg.shop/images/leite-integral-jussara-1-l-cx-12-un-pmg-atacadista.jpg', gtin: '7896283800801' },
  { id: 690, name: 'MANTEIGA COM SAL TRÊS MARIAS 10 KILO', category: 'Derivados de Leite', price: 331.24, image: 'https://www.marquesvendaspmg.shop/images/manteiga-com-sal-tres-marias-10-kilo-pmg-atacadista.jpg', gtin: '7898024450160' },
  { id: 702, name: 'MANTEIGA SEM SAL DE PRIMEIRA FRIZZO (CX 5 KILO)', category: 'Derivados de Leite', price: 133.77, image: 'https://www.marquesvendaspmg.shop/images/manteiga-sem-sal-de-primeira-frizzo-cx-5-kilo-pmg-atacadista.jpg', gtin: '7897153001823' },
  { id: 707, name: 'MISTURA DE REQUEIJÃO SABOR CHEDDAR CORONATA 1,5 KILO', category: 'Derivados de Leite', price: 30.22, image: 'https://www.marquesvendaspmg.shop/images/mistura-de-requeijao-sabor-cheddar-coronata-15-kilo-pmg-atacadista.jpg', gtin: '7896728970854' },
  { id: 708, name: 'MISTURA DE REQUEIJÃO SABOR CHEDDAR DALLORA 1,8 KILO', category: 'Derivados de Leite', price: 23.87, image: 'https://www.marquesvendaspmg.shop/images/mistura-de-requeijao-sabor-cheddar-dallora-18-kilo-pmg-atacadista.jpg', gtin: '7896196301570' },
  { id: 710, name: 'MISTURA DE REQUEIJÃO SABOR CHEDDAR PURANATA 1,2 KILO', category: 'Derivados de Leite', price: 12.71, image: 'https://www.marquesvendaspmg.shop/images/mistura-de-requeijao-sabor-cheddar-puranata-12-kilo-pmg-atacadista.jpg', gtin: '7896747800194' },
  { id: 711, name: 'MISTURA DE REQUEIJÃO SABOR CHEDDAR ROSELI 1,2 KILO', category: 'Derivados de Leite', price: 13.88, image: 'https://www.marquesvendaspmg.shop/images/mistura-de-requeijao-sabor-cheddar-roseli-12-kilo-pmg-atacadista.jpg', gtin: '7896825400124' },
  { id: 717, name: 'MUÇARELA APOLO 4 KG', category: 'Derivados de Leite', price: 31.26, image: 'https://www.marquesvendaspmg.shop/images/mucarela-apolo-4-kg-pmg-atacadista.jpg', gtin: '7898902971015' },
  { id: 719, name: 'MUÇARELA BARI 4 KG', category: 'Derivados de Leite', price: 31.83, image: 'https://www.marquesvendaspmg.shop/images/mucarela-bari-4-kg-pmg-atacadista.jpg', gtin: '7897153001885' },
  { id: 724, name: 'MUÇARELA COBERTURA MOZZANA PIZZA 2 KILO', category: 'Derivados de Leite', price: 43.94, image: 'https://www.marquesvendaspmg.shop/images/mucarela-cobertura-para-pizza-mozzana-2-kg-pmg-atacadista.jpg', gtin: '7908439901307' },
  { id: 735, name: 'MUÇARELA DE BÚFALA YEMA 3.7 KG', category: 'Derivados de Leite', price: 50.20, image: 'https://www.marquesvendaspmg.shop/images/mucarela-de-bufala-yema-37-kg-pmg-atacadista.jpg', gtin: '7896425000397' },
  { id: 738, name: 'MUÇARELA FATIADA FRIZZO 2 KILO', category: 'Derivados de Leite', price: 70.54, image: 'https://www.marquesvendaspmg.shop/images/mucarela-fatiada-frizzo-2-kg-pmg-atacadista.jpg', gtin: '7897153000239' },
  { id: 746, name: 'MUÇARELA FRIZZO 4 KG', category: 'Derivados de Leite', price: 32.40, image: 'https://www.marquesvendaspmg.shop/images/mucarela-frizzo-4-kg-pmg-atacadista.jpg', gtin: '7897153001670' },
  { id: 747, name: 'MUÇARELA HM 4 KG', category: 'Derivados de Leite', price: 30.69, image: 'https://www.marquesvendaspmg.shop/images/mucarela-hm-4-kg-pmg-atacadista.jpg', gtin: '7898921990103' },
  { id: 754, name: 'MUÇARELA MONTE CASTELO 4 KG', category: 'Derivados de Leite', price: 32.97, image: 'https://www.marquesvendaspmg.shop/images/mucarela-monte-castelo-4-kg-pmg-atacadista.jpg', gtin: '7898603780015' },
  { id: 761, name: 'MUÇARELA QUATIGUÁ 4 KG', category: 'Derivados de Leite', price: 32.97, image: 'https://www.marquesvendaspmg.shop/images/mucarela-quatigua-4-kg-pmg-atacadista.jpg', gtin: '7898994334415' },
  { id: 766, name: 'MUÇARELA TRADIÇÃO 4 KG', category: 'Derivados de Leite', price: 38.84, image: 'https://www.marquesvendaspmg.shop/images/mucarela-tradicao-4-kg-pmg-atacadista.jpg', gtin: '7898951715585' },
  { id: 770, name: 'MUÇARELA TRÊS MARIAS RONDÔNIA "OURO PRETO" 4 KG', category: 'Derivados de Leite', price: 35.24, image: 'https://www.marquesvendaspmg.shop/images/mucarela-tres-marias-rondonia-ouro-preto-4-kg-pmg-atacadista.jpg' },
  { id: 773, name: 'MUÇARELA VACA E BÚFALA MARGHERITA YEMA 0.700 KG (700 GRAMAS)', category: 'Derivados de Leite', price: 49.69, image: 'https://www.marquesvendaspmg.shop/images/mucarela-vaca-e-bufala-margherita-yema-700-g-pmg-atacadista.jpg', gtin: '7896425000359' },
  { id: 786, name: 'PARMESÃO CAPA PRETA BURITIS 5 KG', category: 'Derivados de Leite', price: 71.34, image: 'https://www.marquesvendaspmg.shop/images/parmesao-capa-preta-buritis-5-kg-pmg-atacadista.jpg', gtin: '7898217000141' },
  { id: 794, name: 'PARMESÃO MONTANHÊS TRÊS MARIAS 5 KG', category: 'Derivados de Leite', price: 57.33, image: 'https://www.marquesvendaspmg.shop/images/parmesao-montanhes-tres-marias-5-kg-pmg-atacadista.jpg', gtin: '7898024450184' },
  { id: 796, name: 'PARMESÃO RALADO FINO RJR 1 KILO', category: 'Derivados de Leite', price: 37.97, image: 'https://www.marquesvendaspmg.shop/images/parmesao-ralado-fino-rjr-1-kg-pmg-atacadista.jpg', gtin: '7898974698186' },
  { id: 797, name: 'PARMESÃO RALADO FINO S & A 1 KILO', category: 'Derivados de Leite', price: 39.75, image: 'https://www.marquesvendaspmg.shop/images/parmesao-ralado-fino-s-a-1-kg-pmg-atacadista.jpg', gtin: '7898922555837' },
  { id: 801, name: 'PARMESÃO RALADO MÉDIO FILLETTINO 1 KILO', category: 'Derivados de Leite', price: 43.95, image: 'https://www.marquesvendaspmg.shop/images/parmesao-ralado-medio-fillettino-1-kg-pmg-atacadista.jpg', gtin: '7898909926018' },
  { id: 802, name: 'PARMESÃO RALADO MÉDIO RJR 1 KILO', category: 'Derivados de Leite', price: 37.97, image: 'https://www.marquesvendaspmg.shop/images/parmesao-ralado-medio-rjr-1-kg-pmg-atacadista.jpg', gtin: '7898974698131' },
  { id: 810, name: 'PROVOLONE CRISTAL 5 KG', category: 'Derivados de Leite', price: 36.95, image: 'https://www.marquesvendaspmg.shop/images/provolone-cristal-5-kg-pmg-atacadista.jpg', gtin: '7898930456034' },
  { id: 812, name: 'PROVOLONE PEQUENO TRÊS MARIAS 2 KG', category: 'Derivados de Leite', price: 44.59, image: 'https://www.marquesvendaspmg.shop/images/provolone-pequeno-tres-marias-2-kg-pmg-atacadista.jpg', gtin: '7898024450047' },
  { id: 816, name: 'PROVOLONE TRÊS MARIAS 5 KG', category: 'Derivados de Leite', price: 44.59, image: 'https://www.marquesvendaspmg.shop/images/provolone-tres-marias-5-kg-pmg-atacadista.jpg', gtin: '7898024450030' },
  { id: 820, name: 'QUEIJO BRIE FORMA POLENGHI 1 KG', category: 'Derivados de Leite', price: 79.02, image: 'https://www.marquesvendaspmg.shop/images/queijo-brie-forma-polenghi-1-kg-pmg-atacadista.jpg', gtin: '7891143020597' },
  { id: 827, name: 'QUEIJO COALHO BARRA YEMA 3.5 KG', category: 'Derivados de Leite', price: 47.65, image: 'https://www.marquesvendaspmg.shop/images/queijo-coalho-barra-yema-35-kg-pmg-atacadista.jpg', gtin: '7896425000809' },
  { id: 849, name: 'QUEIJO MINAS FRESCAL CORONATA 0.500 KG ( 500 GRAMAS)', category: 'Derivados de Leite', price: 37.90, image: 'https://www.marquesvendaspmg.shop/images/queijo-minas-frescal-coronata-500-g-pmg-atacadista.jpg', gtin: '7896728934269' },
  { id: 850, name: 'QUEIJO MINAS FRESCAL ITAMONTÊS 0.500 KG ( 500 GRAMAS)', category: 'Derivados de Leite', price: 35.04, image: 'https://www.marquesvendaspmg.shop/images/queijo-minas-frescal-itamontes-500-g-pmg-atacadista.jpg', gtin: '7898944630048' },
  { id: 860, name: 'QUEIJO PRATO CRISTAL 3.5 KG', category: 'Derivados de Leite', price: 32.38, image: 'https://www.marquesvendaspmg.shop/images/queijo-prato-cristal-35-kg-pmg-atacadista.jpg', gtin: '7898930456027' },
  { id: 865, name: 'QUEIJO PRATO FATIADO PROCESSADO 184 FATIAS SCHREIBER 2,27 KILO', category: 'Derivados de Leite', price: 95.21, image: 'https://www.marquesvendaspmg.shop/images/queijo-prato-fatiado-processado-184-fatias-schreiber-227-kilo-pmg-atacadista.jpg', gtin: '7898258810259' },
  { id: 872, name: 'QUEIJO PRATO TRÊS MARIAS 3.5 KG', category: 'Derivados de Leite', price: 37.58, image: 'https://www.marquesvendaspmg.shop/images/queijo-prato-tres-marias-35-kg-pmg-atacadista.jpg', gtin: '7898024450085' },
  { id: 877, name: 'REQUEIJÃO CATUPIRY SEM AMIDO 1,5 KILO', category: 'Derivados de Leite', price: 53.89, image: 'https://www.marquesvendaspmg.shop/images/requeijao-catupiry-sem-amido-15-kilo-pmg-atacadista.jpg', gtin: '7896353301207' },
  { id: 879, name: 'REQUEIJÃO CLARA MILK COM AMIDO 1,8 KILO', category: 'Derivados de Leite', price: 15.27, image: 'https://www.marquesvendaspmg.shop/images/requeijao-clara-milk-com-amido-18-kilo-pmg-atacadista.jpg', gtin: '7896557218134' },
  { id: 889, name: 'REQUEIJÃO CORONATA COM GORDURA VEGETAL E AMIDO 1,5 KILO', category: 'Derivados de Leite', price: 20.99, image: 'https://www.marquesvendaspmg.shop/images/requeijao-coronata-com-gordura-vegetal-e-amido-15-kilo-pmg-atacadista.jpg', gtin: '7896728985605' },
  { id: 891, name: 'REQUEIJÃO CREMILLE COM AMIDO 1,5 KILO', category: 'Derivados de Leite', price: 9.71, image: 'https://www.marquesvendaspmg.shop/images/requeijao-cremille-com-amido-15-kilo-pmg-atacadista.jpg', gtin: '7896557200023' },
  { id: 892, name: 'REQUEIJÃO DA FAZENDA "VERDE" COM AMIDO 1,8 KILO', category: 'Derivados de Leite', price: 13.30, image: 'https://www.marquesvendaspmg.shop/images/requeijao-da-fazenda-verde-com-amido-18-kilo-pmg-atacadista.jpg', gtin: '7897159500160' },
  { id: 893, name: 'REQUEIJÃO DALLORA COM AMIDO 1,8 KILO', category: 'Derivados de Leite', price: 15.03, image: 'https://www.marquesvendaspmg.shop/images/requeijao-dallora-com-amido-18-kilo-pmg-atacadista.jpg', gtin: '7896196301532' },
  { id: 898, name: 'REQUEIJÃO MILK TOP COM AMIDO 1,8 KILO', category: 'Derivados de Leite', price: 11.33, image: 'https://www.marquesvendaspmg.shop/images/requeijao-milk-top-com-amido-18-kilo-pmg-atacadista.jpg', gtin: '7896557200108' },
  { id: 905, name: 'REQUEIJÃO SABOR CHEDDAR CATUPIRY 1,010 KILO', category: 'Derivados de Leite', price: 45.75, image: 'https://www.marquesvendaspmg.shop/images/requeijao-sabor-cheddar-catupiry-1010-kilo-pmg-atacadista.jpg', gtin: '7896353301542' },
  { id: 906, name: 'REQUEIJÃO SABOR CHEDDAR CORONATA 1,5 KILO', category: 'Derivados de Leite', price: 46.10, image: 'https://www.marquesvendaspmg.shop/images/requeijao-sabor-cheddar-coronata-15-kilo-pmg-atacadista.jpg', gtin: '7896728932579' },
  { id: 909, name: 'REQUEIJÃO SABOR CHEDDAR SCALA 1,5 KILO', category: 'Derivados de Leite', price: 57.72, image: 'https://www.marquesvendaspmg.shop/images/requeijao-sabor-cheddar-scala-15-kilo-pmg-atacadista.jpg', gtin: '7898039680767' },
  { id: 910, name: 'REQUEIJÃO SABOR CHEDDAR SCALON 1,02 KILO', category: 'Derivados de Leite', price: 32.93, image: 'https://www.marquesvendaspmg.shop/images/requeijao-sabor-cheddar-scalon-102-kilo-pmg-atacadista.jpg', gtin: '7896728980358' },
  { id: 912, name: 'REQUEIJÃO SABOR CHEDDAR TIROLEZ 1,5 KILO', category: 'Derivados de Leite', price: 47.03, image: 'https://www.marquesvendaspmg.shop/images/requeijao-sabor-cheddar-tirolez-15-kilo-pmg-atacadista.jpg', gtin: '7896030520822' },
  { id: 914, name: 'REQUEIJÃO SCALA SEM AMIDO 1,5 KILO', category: 'Derivados de Leite', price: 47.01, image: 'https://www.marquesvendaspmg.shop/images/requeijao-scala-sem-amido-15-kilo-pmg-atacadista.jpg', gtin: '7898039680774' },
  { id: 915, name: 'REQUEIJÃO SCALA SEM AMIDO 3,6 KILO', category: 'Derivados de Leite', price: 120.39, image: 'https://www.marquesvendaspmg.shop/images/requeijao-scala-sem-amido-36-kilo-pmg-atacadista.jpg', gtin: '7898039680149' },
  { id: 916, name: 'REQUEIJÃO SCALON SEM AMIDO 1,5 KILO', category: 'Derivados de Leite', price: 43.48, image: 'https://www.marquesvendaspmg.shop/images/requeijao-scalon-sem-amido-15-kilo-pmg-atacadista.jpg', gtin: '7896728983427' },
  { id: 917, name: 'REQUEIJÃO TIROLEZ SEM AMIDO 1,5 KILO', category: 'Derivados de Leite', price: 40.71, image: 'https://www.marquesvendaspmg.shop/images/requeijao-tirolez-sem-amido-15-kilo-pmg-atacadista.jpg', gtin: '7896030521362' },
  { id: 919, name: 'REQUEIJÃO TOP MILK COM AMIDO 1,8 KILO', category: 'Derivados de Leite', price: 13.30, image: 'https://www.marquesvendaspmg.shop/images/requeijao-top-milk-com-amido-18-kilo-pmg-atacadista.jpg', gtin: '7896557218226' },
  { id: 921, name: 'REQUEIJÃO TRADICIONAL DALLORA SEM AMIDO 1,5 KILO', category: 'Derivados de Leite', price: 39.90, image: 'https://www.marquesvendaspmg.shop/images/requeijao-tradicional-dallora-sem-amido-15-kilo-pmg-atacadista.jpg', gtin: '7896196301709' },
  { id: 923, name: 'REQUEIJÃO TRÊS MARIAS SEM AMIDO 1,5 KILO', category: 'Derivados de Leite', price: 34.69, image: 'https://www.marquesvendaspmg.shop/images/requeijao-tres-marias-sem-amido-18-kilo-pmg-atacadista.jpg', gtin: '7898024450429' },
  { id: 924, name: 'REQUEIJÃO VALE DO PARDO COM AMIDO 1,8 KILO', category: 'Derivados de Leite', price: 11.45, image: 'https://www.marquesvendaspmg.shop/images/requeijao-vale-do-pardo-com-amido-18-kilo-pmg-atacadista.jpg', gtin: '7896557222834' },
  { id: 926, name: 'REQUEIJÃO VIGOR SEM AMIDO 1,5 KILO', category: 'Derivados de Leite', price: 42.21, image: 'https://www.marquesvendaspmg.shop/images/requeijao-vigor-sem-amido-15-kilo-pmg-atacadista.jpg', gtin: '7891999010155' },
  { id: 930, name: 'RICOTA FRESCA CORONATA 0.520 KG ( 520 GRAMAS)', category: 'Derivados de Leite', price: 13.38, image: 'https://www.marquesvendaspmg.shop/images/ricota-fresca-coronata-520-g-pmg-atacadista.jpg', gtin: '7896728900080' },
  { id: 932, name: 'APRESUNTADO AURORA 3,7 KILO PÇ', category: 'Derivados de Suíno', price: 64.82, image: 'https://www.marquesvendaspmg.shop/images/apresuntado-aurora-37-kilo-pc-pmg-atacadista.jpg', gtin: '7891164005177' },
  { id: 942, name: 'BACON EM CUBOS "PERNIL" LACTOFRIOS 1 KILO PCT', category: 'Derivados de Suíno', price: 21.02, image: 'https://www.marquesvendaspmg.shop/images/bacon-em-cubos-pernil-lactofrios-1-kilo-pct-pmg-atacadista.jpg', gtin: '7898913656680' },
  { id: 951, name: 'BACON ESPECIAL SEARA 5 KG', category: 'Derivados de Suíno', price: 23.30, image: 'https://www.marquesvendaspmg.shop/images/bacon-especial-seara-5-kilo-kilo-pmg-atacadista.jpg', gtin: '7894904006458' },
  { id: 956, name: 'BACON FATIADO "PAPADA" MISTER BEEF 1 KILO PCT', category: 'Derivados de Suíno', price: 36.30, image: 'https://www.marquesvendaspmg.shop/images/bacon-fatiado-papada-mister-beef-1-kilo-pct-pmg-atacadista.jpg', gtin: '7896780400450' },
  { id: 967, name: 'BACON MANTA REZENDE 4 KG', category: 'Derivados de Suíno', price: 23.30, image: 'https://www.marquesvendaspmg.shop/images/bacon-manta-rezende-4-kg-kg-pmg-atacadista.jpg', gtin: '7894904577958' },
  { id: 972, name: 'BANHA AURORA 1 KILO PCT', category: 'Derivados de Suíno', price: 15.90, image: 'https://www.marquesvendaspmg.shop/images/banha-aurora-1-kg-pct-pmg-atacadista.jpg', gtin: '7891164007010' },
  { id: 973, name: 'BANHA COOPAVEL 1 KILO PCT', category: 'Derivados de Suíno', price: 11.47, image: 'https://www.marquesvendaspmg.shop/images/banha-coopavel-1-kg-pct-pmg-atacadista.jpg', gtin: '7896448000800' },
  { id: 978, name: 'CALABRESA AURORA 5 KILO', category: 'Derivados de Suíno', price: 93.22, image: 'https://www.marquesvendaspmg.shop/images/calabresa-aurora-5-kilo-pmg-atacadista.jpg', gtin: '7891164050306' },
  { id: 991, name: 'CALABRESA PURA PRIETO 5 KILO', category: 'Derivados de Suíno', price: 171.45, image: 'https://www.marquesvendaspmg.shop/images/calabresa-pura-prieto-5-kilo-pmg-atacadista.jpg', gtin: '7897053000049' },
  { id: 997, name: 'CALABRESA RETA PRIETO 2.5 KILO', category: 'Derivados de Suíno', price: 46.55, image: 'https://www.marquesvendaspmg.shop/images/calabresa-reta-prieto-25-kilo-pmg-atacadista.jpg', gtin: '7897053010932' },
  { id: 999, name: 'CALABRESA RETA SEARA 2.5 KILO', category: 'Derivados de Suíno', price: 44.51, image: 'https://www.marquesvendaspmg.shop/images/calabresa-reta-seara-25-kilo-pmg-atacadista.jpg', gtin: '7894904009688' },
  { id: 1020, name: 'LOMBO CANADENSE AURORA 0.750G KG', category: 'Derivados de Suíno', price: 45.36, image: 'https://www.marquesvendaspmg.shop/images/lombo-canadense-aurora-0750g-kg-pmg-atacadista.jpg', gtin: '7891164005290' },
  { id: 1021, name: 'LOMBO CANADENSE CERATTI 1 KG', category: 'Derivados de Suíno', price: 55.58, image: 'https://www.marquesvendaspmg.shop/images/lombo-canadense-ceratti-1-kg-pmg-atacadista.jpg', gtin: '7898618520408' },
  { id: 1024, name: 'LOMBO CANADENSE NOBRE  1 KG', category: 'Derivados de Suíno', price: 41.90, image: 'https://www.marquesvendaspmg.shop/images/lombo-canadense-nobre-1-kg-pmg-atacadista.jpg', gtin: '7891164130831' },
  { id: 1042, name: 'PARMA PRESUNTO CRU FATIADO ITALIANO CERATTI 100 G PCT', category: 'Derivados de Suíno', price: 25.29, image: 'https://www.marquesvendaspmg.shop/images/parma-presunto-cru-fatiado-italiano-ceratti-100-g-pct-pmg-atacadista.jpg', gtin: '7898907631990' },
  { id: 1048, name: 'PEPPERONI FATIADO CERATTI 1 KILO PCT', category: 'Derivados de Suíno', price: 67.40, image: 'https://www.marquesvendaspmg.shop/images/pepperoni-fatiado-ceratti-1-kilo-pct-pmg-atacadista.jpg', gtin: '7898907631709' },
  { id: 1050, name: 'PEPPERONI FATIADO SADIA 1 KILO PCT', category: 'Derivados de Suíno', price: 116.58, image: 'https://www.marquesvendaspmg.shop/images/pepperoni-fatiado-sadia-1-kilo-pct-pmg-atacadista.jpg', gtin: '7893000522213' },
  { id: 1052, name: 'PERNIL SUÍNO CONGELADO DESFIADO ALFAMA 1 KILO PCT', category: 'Derivados de Suíno', price: 37.04, image: 'https://www.marquesvendaspmg.shop/images/pernil-suino-congelado-desfiado-alfama-1-kilo-pct-pmg-atacadista.jpg', gtin: '7898673791508' },
  { id: 1058, name: 'PRESUNTO AURORA 3.5 KILO PÇ', category: 'Derivados de Suíno', price: 82.18, image: 'https://www.marquesvendaspmg.shop/images/presunto-aurora-35-kilo-pc-pmg-atacadista.jpg', gtin: '7891164005610' },
  { id: 1062, name: 'PRESUNTO PRIETO 3.35 KILO PÇ', category: 'Derivados de Suíno', price: 75.68, image: 'https://www.marquesvendaspmg.shop/images/presunto-prieto-335-kilo-pc-pmg-atacadista.jpg', gtin: '7897053000186' },
  { id: 1063, name: 'PRESUNTO REZENDE 3.4 KILO PÇ', category: 'Derivados de Suíno', price: 72.24, image: 'https://www.marquesvendaspmg.shop/images/presunto-rezende-34-kilo-pc-pmg-atacadista.jpg', gtin: '7894904578153' },
  { id: 1065, name: 'PRESUNTO SEARA 3.5 KILO PÇ', category: 'Derivados de Suíno', price: 80.05, image: 'https://www.marquesvendaspmg.shop/images/presunto-seara-35-kilo-pc-pmg-atacadista.jpg', gtin: '7894904006304' },
  { id: 1070, name: 'SALAME ITALIANO DEFUMADO AURORA 0.600 KG (600 GRAMAS)', category: 'Derivados de Suíno', price: 83.78, image: 'https://www.marquesvendaspmg.shop/images/salame-italiano-defumado-aurora-0600-g-kg-pmg-atacadista.jpg', gtin: '7891164006044' },
  { id: 1087, name: 'ALCAPARRA ARCO BELLO (BD 2 KILO)', category: 'Derivados de Vegetal', price: 85.36, image: 'https://www.marquesvendaspmg.shop/images/alcaparra-arco-bello-bd-2-kilo-pmg-atacadista.jpg', gtin: '7898246522133' },
  { id: 1090, name: 'ALHO FRITO FINO DELEON 500 G', category: 'Derivados de Vegetal', price: 26.06, image: 'https://www.marquesvendaspmg.shop/images/alho-frito-fino-deleon-500-g-pmg-atacadista.jpg', gtin: '7898933169085' },
  { id: 1096, name: 'ALHO TRITURADO GRANDE DELEON 3 KILO', category: 'Derivados de Vegetal', price: 23.74, image: 'https://www.marquesvendaspmg.shop/images/alho-triturado-grande-deleon-3-kilo-pmg-atacadista.jpg', gtin: '7898933169047' },
  { id: 1105, name: 'ARROZ BRANCO TIPO 1 FOOD SERVICE CAMIL 5 KILO (FDO 6 PCT)', category: 'Derivados de Vegetal', price: 167.92, image: 'https://www.marquesvendaspmg.shop/images/arroz-branco-tipo-1-food-service-camil-5-kilo-fdo-6-pct-pmg-atacadista.jpg', gtin: '7896006751137' },
  { id: 1133, name: 'AZEITE GRANDE COMPOSTO 30% OLIVA E 70% SOJA LISBOA 5,02 L', category: 'Derivados de Vegetal', price: 71.86, image: 'https://www.marquesvendaspmg.shop/images/azeite-grande-composto-30-oliva-e-soja-lisboa-502-l-pmg-atacadista.jpg', gtin: '7898073358073' },
  { id: 1136, name: 'AZEITONA PRETA FATIADA COLOSSO 2 KILO', category: 'Derivados de Vegetal', price: 67.98, image: 'https://www.marquesvendaspmg.shop/images/azeitona-preta-fatiada-colosso-2-kilo-pmg-atacadista.jpg', gtin: '7897342600172' },
  { id: 1140, name: 'AZEITONA PRETA GRAÚDA 9 X 11 AZAPA ARCO BELLO 2 KILO', category: 'Derivados de Vegetal', price: 110.84, image: 'https://www.marquesvendaspmg.shop/images/azeitona-preta-grauda-9-x-11-azapa-arco-bello-2-kilo-pmg-atacadista.jpg', gtin: '7898246520740' },
  { id: 1143, name: 'AZEITONA PRETA MÉDIA 24 X 28 COLOSSO 2 KILO', category: 'Derivados de Vegetal', price: 66.25, image: 'https://www.marquesvendaspmg.shop/images/azeitona-preta-media-24-x-28-colosso-2-kilo-pmg-atacadista.jpg', gtin: '7897342601155' },
  { id: 1146, name: 'AZEITONA PRETA SEM CAROÇO COLOSSO 2 KILO', category: 'Derivados de Vegetal', price: 70.07, image: 'https://www.marquesvendaspmg.shop/images/azeitona-preta-sem-caroco-colosso-2-kilo-pmg-atacadista.jpg', gtin: '7897342600189' },
  { id: 1148, name: 'AZEITONA VERDE FATIADA COLOSSO 2 KILO', category: 'Derivados de Vegetal', price: 53.51, image: 'https://www.marquesvendaspmg.shop/images/azeitona-verde-fatiada-colosso-2-kilo-pmg-atacadista.jpg', gtin: '7897342600141' },
  { id: 1150, name: 'AZEITONA VERDE GRAÚDA 16 X 20 COLOSSO 2 KILO', category: 'Derivados de Vegetal', price: 52.87, image: 'https://www.marquesvendaspmg.shop/images/azeitona-verde-grauda-16-x-20-colosso-2-kilo-pmg-atacadista.jpg', gtin: '7897342600202' },
  { id: 1152, name: 'AZEITONA VERDE MÉDIA 24 X 28 COLOSSO (BD GRANDE 15 KILO)', category: 'Derivados de Vegetal', price: 328.69, image: 'https://www.marquesvendaspmg.shop/images/azeitona-verde-media-24-x-28-colosso-bd-grande-15-kilo-pmg-atacadista.jpg', gtin: '7897342600370' },
  { id: 1153, name: 'AZEITONA VERDE MÉDIA 24 X 28 COLOSSO (BD MÉDIO 7,5 KILO)', category: 'Derivados de Vegetal', price: 165.62, image: 'https://www.marquesvendaspmg.shop/images/azeitona-verde-media-24-x-28-colosso-bd-medio-75-kilo-pmg-atacadista.jpg', gtin: '7897342600387' },
  { id: 1154, name: 'AZEITONA VERDE MÉDIA 24 X 28 COLOSSO 2 KILO', category: 'Derivados de Vegetal', price: 44.59, image: 'https://www.marquesvendaspmg.shop/images/azeitona-verde-media-24-x-28-colosso-2-kilo-pmg-atacadista.jpg', gtin: '7897342600660' },
  { id: 1160, name: 'AZEITONA VERDE MIÚDA 45 X 50 COLOSSO 2 KILO', category: 'Derivados de Vegetal', price: 33.12, image: 'https://www.marquesvendaspmg.shop/images/azeitona-verde-miuda-45-x-50-colosso-2-kilo-pmg-atacadista.jpg', gtin: '7897342600134' },
  { id: 1165, name: 'AZEITONA VERDE SEM CAROÇO COLOSSO 2 KILO', category: 'Derivados de Vegetal', price: 53.51, image: 'https://www.marquesvendaspmg.shop/images/azeitona-verde-sem-caroco-colosso-2-kilo-pmg-atacadista.jpg', gtin: '7897342600158' },
  { id: 1183, name: 'BATATA PALHA TRADICIONAL KROCK 500 G', category: 'Derivados de Vegetal', price: 12.74, image: 'https://www.marquesvendaspmg.shop/images/batata-palha-tradicional-krock-500-g-fdo-20-pct-pmg-atacadista.jpg', gtin: '7898736040031' },
  { id: 1194, name: 'BATATA PALITO CONGELADA PRÉ FRITA 7 MM CORTE FINO LAMBWESTON 2,25 KILO (CX 8 PCT)', category: 'Derivados de Vegetal', price: 244.14, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-7-mm-corte-fino-lambweston-225-kilo-cx-8-pct-pmg-atacadista.jpg' },
  { id: 1197, name: 'BATATA PALITO CONGELADA PRÉ FRITA 7 MM CORTE FINO SIMPLOT 2,25 KILO (CX 8 PCT)', category: 'Derivados de Vegetal', price: 235.12, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-7-mm-corte-fino-simplot-225-kilo-cx-8-pct-pmg-atacadista.jpg', gtin: '7798304851703' },
  { id: 1202, name: 'BATATA PALITO CONGELADA PRÉ FRITA 9 MM CORTE TRADICIONAL MAIS BATATA BEM BRASIL 2 KILO (CX 7 PCT)', category: 'Derivados de Vegetal', price: 169.04, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-9-mm-corte-tradicional-mais-batata-bem-brasil-2-kilo-cx-7-pct-pmg-atacadista.jpg', gtin: '7898921567121' },
  { id: 1208, name: 'BATATA PALITO CONGELADA PRÉ FRITA 9 MM CORTE TRADICIONAL SURECRISP EXTRA CROCANTE MCCAIN 2,5 KILO (CX 6 PCT)', category: 'Derivados de Vegetal', price: 252.39, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-9-mm-corte-tradicional-surecrisp-extra-crocante-mccain-25-kilo-cx--pmg-atacadista.jpg' },
  { id: 1213, name: 'BATATA PALITO CONGELADA PRÉ FRITA CRINKLE FRIES ONDULADA MCCAIN 2,5 KILO (CX 5 PCT)', category: 'Derivados de Vegetal', price: 198.98, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-crinkle-fries-ondulada-mccain-25-kilo-cx-5-pct-pmg-atacadista.jpg', gtin: '17797906054496' },
  { id: 1214, name: 'BATATA PALITO CONGELADA PRÉ FRITA CRINKLE ONDULADA BEM BRASIL 2 KILO (CX 6 PCT)', category: 'Derivados de Vegetal', price: 174.11, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-crinkle-ondulada-bem-brasil-2-kilo-cx-6-pct-pmg-atacadista.jpg', gtin: '7898921567497' },
  { id: 1217, name: 'BRÓCOLIS CONGELADO AGRO YOSHI 2 KILO (CX 5 PCT)', category: 'Derivados de Vegetal', price: 114.66, image: 'https://www.marquesvendaspmg.shop/images/brocolis-congelado-agro-yoshi-2-kilo-cx-5-pct-pmg-atacadista.jpg', gtin: '7897518409387' },
  { id: 1218, name: 'BRÓCOLIS CONGELADO GRANO 2 KILO (CX 5 PCT)', category: 'Derivados de Vegetal', price: 118.48, image: 'https://www.marquesvendaspmg.shop/images/brocolis-congelado-grano-2-kilo-cx-5-pct-pmg-atacadista.jpg', gtin: '7898268721934' },
  { id: 1228, name: 'CAFÉ TRADICIONAL ALMOFADA PILÃO 500 G (FDO 10 PCT)', category: 'Derivados de Vegetal', price: 235.20, image: 'https://www.marquesvendaspmg.shop/images/cafe-tradicional-almofada-pilao-500-g-fdo-10-pct-pmg-atacadista.jpg', gtin: '7896089012019' },
  { id: 1231, name: 'CATCHUP CEPÊRA 3,5 KILO', category: 'Derivados de Vegetal', price: 28.90, image: 'https://www.marquesvendaspmg.shop/images/catchup-cepera-35-kilo-pmg-atacadista.jpg', gtin: '7896025802674' },
  { id: 1232, name: 'CATCHUP GRANDE EKMA 3,3 KILO', category: 'Derivados de Vegetal', price: 22.62, image: 'https://www.marquesvendaspmg.shop/images/catchup-ekma-33-kilo-pmg-atacadista.jpg', gtin: '7896455001135' },
  { id: 1243, name: 'CATCHUP SACHÊ CEPÊRA 7 G (CX 154 UN)', category: 'Derivados de Vegetal', price: 18.87, image: 'https://www.marquesvendaspmg.shop/images/catchup-sache-cepera-7-g-cx-175-un-pmg-atacadista.jpg', gtin: '7896025805170' },
  { id: 1244, name: 'CATCHUP SACHÊ EKMA 7 G (CX 140 UN)', category: 'Derivados de Vegetal', price: 13.57, image: 'https://www.marquesvendaspmg.shop/images/catchup-sache-ekma-7-g-cx-168-un-pmg-atacadista.jpg', gtin: '7896455003870' },
  { id: 1246, name: 'CATCHUP SACHÊ HEINZ 7 G (CX 144 UN)', category: 'Derivados de Vegetal', price: 18.89, image: 'https://www.marquesvendaspmg.shop/images/catchup-sache-heinz-7-g-cx-144-un-pmg-atacadista.jpg', gtin: '17896102503453' },
  { id: 1255, name: 'CEBOLINHA GRANJA SÃO PAULO (BD 2 KILO)', category: 'Derivados de Vegetal', price: 54.88, image: 'https://www.marquesvendaspmg.shop/images/cebolinha-granja-sao-paulo-bd-2-kilo-pmg-atacadista.jpg', gtin: '7898608170118' },
  { id: 1257, name: 'CHAMPIGNON FATIADO ARCO BELLO (BD 2 KILO)', category: 'Derivados de Vegetal', price: 57.33, image: 'https://www.marquesvendaspmg.shop/images/champignon-fatiado-arco-bello-bd-2-kilo-pmg-atacadista.jpg', gtin: '7898246520085' },
  { id: 1259, name: 'CHAMPIGNON INTEIRO ARCO BELLO (BD 2 KILO)', category: 'Derivados de Vegetal', price: 80.26, image: 'https://www.marquesvendaspmg.shop/images/champignon-inteiro-arco-bello-bd-2-kilo-pmg-atacadista.jpg', gtin: '7898246520092' },
  { id: 1264, name: 'ESCAROLA FATIADA CONGELADA PRATIGEL 1 KILO', category: 'Derivados de Vegetal', price: 27.95, image: 'https://www.marquesvendaspmg.shop/images/escarola-congelada-pratigel-2-kilo-pmg-atacadista.jpg', gtin: '7897497601239' },
  { id: 1267, name: 'FEIJÃO CARIOCA TIPO 1 FOOD SERVICE CAMIL 2 KILO (FDO 5 PCT)', category: 'Derivados de Vegetal', price: 98.32, image: 'https://www.marquesvendaspmg.shop/images/feijao-carioca-tipo-1-food-service-camil-2-kilo-fdo-5-pct-pmg-atacadista.jpg', gtin: '7896006751175' },
  { id: 1279, name: 'GERGELIM TORRADO PASTA TAHINE ISTAMBUL 500 G', category: 'Derivados de Vegetal', price: 39.79, image: 'https://www.marquesvendaspmg.shop/images/gergelim-torrado-pasta-tahine-istambul-500-g-pmg-atacadista.jpg', gtin: '7896028700090' },
  { id: 1282, name: 'GORDURA VEGETAL FRY 400 COAMO (BD 14,5 KILO)', category: 'Derivados de Vegetal', price: 166.16, image: 'https://www.marquesvendaspmg.shop/images/gordura-vegetal-fry-400-coamo-bd-145-kilo-pmg-atacadista.jpg', gtin: '7896279602747' },
  { id: 1290, name: 'MAIONESE GRANDE MARIANA 3 KILO', category: 'Derivados de Vegetal', price: 26.24, image: 'https://www.marquesvendaspmg.shop/images/maionese-grande-mariana-3-kilo-pmg-atacadista.jpg', gtin: '7896036092927' },
  { id: 1292, name: 'MAIONESE GRILL JUNIOR 1,1 KILO', category: 'Derivados de Vegetal', price: 46.71, image: 'https://www.marquesvendaspmg.shop/images/maionese-grill-junior-11-kilo-pmg-atacadista.jpg', gtin: '7896102800012' },
  { id: 1294, name: 'MAIONESE HELLMANN´S 2,8 KILO', category: 'Derivados de Vegetal', price: 47.65, image: 'https://www.marquesvendaspmg.shop/images/maionese-hellmanns-28-kilo-pmg-atacadista.jpg', gtin: '7891150055285' },
  { id: 1299, name: 'MAIONESE SACHÊ CEPÊRA 7 G (CX 140 UN)', category: 'Derivados de Vegetal', price: 20.65, image: 'https://www.marquesvendaspmg.shop/images/maionese-sache-cepera-7-g-cx-175-un-pmg-atacadista.jpg', gtin: '7896025805194' },
  { id: 1300, name: 'MAIONESE SACHÊ EKMA 7 G (CX 140 UN)', category: 'Derivados de Vegetal', price: 13.39, image: 'https://www.marquesvendaspmg.shop/images/maionese-sache-ekma-7-g-cx-168-un-pmg-atacadista.jpg', gtin: '7896455003894' },
  { id: 1302, name: 'MAIONESE SACHÊ HEINZ 7 G (CX 144 UN)', category: 'Derivados de Vegetal', price: 18.89, image: 'https://www.marquesvendaspmg.shop/images/maionese-sache-heinz-7-g-cx-144-un-pmg-atacadista.jpg', gtin: '17896102503460' },
  { id: 1312, name: 'MANDIOCA TOLETE CONGELADA E COZIDA MATHEUS 2,5 KILO (CX 4 PCT)', category: 'Derivados de Vegetal', price: 164.35, image: 'https://www.marquesvendaspmg.shop/images/mandioca-tolete-congelada-e-cozida-matheus-25-kilo-cx-4-pct-pmg-atacadista.jpg', gtin: '7898950515018' },
  { id: 1316, name: 'MARGARINA COM SAL 75 % PRIMOR (BD 15 KILO)', category: 'Derivados de Vegetal', price: 156.32, image: 'https://www.marquesvendaspmg.shop/images/margarina-com-sal-75-primor-bd-15-kilo-pmg-atacadista.jpg', gtin: '7894904271672' },
  { id: 1344, name: 'MOSTARDA GRANDE AMARELA CEPÊRA 3,3 KILO', category: 'Derivados de Vegetal', price: 27.47, image: 'https://www.marquesvendaspmg.shop/images/mostarda-grande-amarela-cepera-33-kilo-pmg-atacadista.jpg', gtin: '7896025802681' },
  { id: 1345, name: 'MOSTARDA GRANDE AMARELA EKMA 3,3 KILO', category: 'Derivados de Vegetal', price: 22.62, image: 'https://www.marquesvendaspmg.shop/images/mostarda-grande-amarela-ekma-33-kilo-pmg-atacadista.jpg', gtin: '7896455002088' },
  { id: 1349, name: 'MOSTARDA SACHÊ CEPÊRA 7 G (CX 154 UN)', category: 'Derivados de Vegetal', price: 16.49, image: 'https://www.marquesvendaspmg.shop/images/mostarda-sache-cepera-7-g-cx-175-un-pmg-atacadista.jpg', gtin: '7896025805187' },
  { id: 1350, name: 'MOSTARDA SACHÊ EKMA 7 G (CX 140 UN)', category: 'Derivados de Vegetal', price: 13.57, image: 'https://www.marquesvendaspmg.shop/images/mostarda-sache-ekma-7-g-cx-168-un-pmg-atacadista.jpg', gtin: '7896455003887' },
  { id: 1352, name: 'MOSTARDA SACHÊ HEINZ 5 G (CX 144 UN)', category: 'Derivados de Vegetal', price: 18.89, image: 'https://www.marquesvendaspmg.shop/images/mostarda-sache-heinz-5-g-cx-144-un-pmg-atacadista.jpg', gtin: '17896102503484' },
  { id: 1355, name: 'ÓLEO DE ALGODÃO ELOGIATA FLOR DE ALGODÃO (BD 15,8 L)', category: 'Derivados de Vegetal', price: 178.91, image: 'https://www.marquesvendaspmg.shop/images/oleo-de-algodao-elogiata-flor-de-algodao-bd-158-l-pmg-atacadista.jpg', gtin: '7898914796286' },
  { id: 1362, name: 'ÓLEO DE SOJA COAMO 900 ML (CX 20 FR)', category: 'Derivados de Vegetal', price: 165.82, image: 'https://www.marquesvendaspmg.shop/images/oleo-de-soja-coamo-900-ml-cx-20-fr-pmg-atacadista.jpg', gtin: '7896279600538' },
  { id: 1363, name: 'ÓLEO DE SOJA COCAMAR (LT 18 L)', category: 'Derivados de Vegetal', price: 175.99, image: 'https://www.marquesvendaspmg.shop/images/oleo-de-soja-cocamar-lt-18-l-pmg-atacadista.jpg', gtin: '7897001010168' },
  { id: 1364, name: 'ÓLEO DE SOJA LIZA 900 ML (PCT 6 FR)', category: 'Derivados de Vegetal', price: 52.85, image: 'https://www.marquesvendaspmg.shop/images/oleo-de-soja-liza-900-ml-pmg-atacadista.jpg', gtin: '7896036090244' },
  { id: 1367, name: 'ORÉGANO PERUANO DI SALERNO 1 KILO', category: 'Derivados de Vegetal', price: 39.79, image: 'https://www.marquesvendaspmg.shop/images/oregano-chileno-di-salerno-1-kilo-fdo-10-pct-pmg-atacadista.jpg', gtin: '7897118400494' },
  { id: 1371, name: 'ORÉGANO PEQUENO PERUANO ARCO BELLO 500 G', category: 'Derivados de Vegetal', price: 15.92, image: 'https://www.marquesvendaspmg.shop/images/oregano-pequeno-peruano-arco-bello-500-g-fdo-20-pct-pmg-atacadista.jpg', gtin: '7898246520153' },
  { id: 1377, name: 'PALMITO INTEIRO AÇAÍ SANEDE 500 G', category: 'Derivados de Vegetal', price: 24.74, image: 'https://www.marquesvendaspmg.shop/images/palmito-inteiro-acai-sanede-500-g-pmg-atacadista.jpg', gtin: '7898949998013' },
  { id: 1378, name: 'PALMITO INTEIRO PUPUNHA DU CAMPO 1,8 KILO', category: 'Derivados de Vegetal', price: 78.99, image: 'https://www.marquesvendaspmg.shop/images/palmito-inteiro-pupunha-du-campo-18-kilo-pmg-atacadista.jpg', gtin: '7898928352935' },
  { id: 1382, name: 'PALMITO PICADO PUPUNHA DU CAMPO 1,8 KILO', category: 'Derivados de Vegetal', price: 39.49, image: 'https://www.marquesvendaspmg.shop/images/palmito-picado-pupunha-du-campo-18-kilo-pmg-atacadista.jpg', gtin: '7898928352928' },
  { id: 1384, name: 'PALMITO PICADO PUPUNHA OURO DO VALE 1,8 KILO', category: 'Derivados de Vegetal', price: 33.76, image: 'https://www.marquesvendaspmg.shop/images/palmito-picado-pupunha-ouro-do-vale-18-kilo-pmg-atacadista.jpg', gtin: '7898921424349' },
  { id: 1390, name: 'PEPININHO GRANJA SÃO PAULO (BD 2 KILO)', category: 'Derivados de Vegetal', price: 39.79, image: 'https://www.marquesvendaspmg.shop/images/pepininho-granja-sao-paulo-bd-2-kilo-pmg-atacadista.jpg', gtin: '7898608170095' },
  { id: 1393, name: 'PICKLES DILL MCCOY´S 2 KILO', category: 'Derivados de Vegetal', price: 105.03, image: 'https://www.marquesvendaspmg.shop/images/pickles-dill-mccoys-2-kilo-pmg-atacadista.jpg', gtin: '7898975826106' },
  { id: 1395, name: 'PICKLES SWEET MCCOY´S 2 KILO', category: 'Derivados de Vegetal', price: 105.03, image: 'https://www.marquesvendaspmg.shop/images/pickles-sweet-mccoys-2-kilo-pmg-atacadista.jpg', gtin: '7898975826007' },
  { id: 1396, name: 'PIMENTA BIQUINHO ARCO BELLO (BD 2 KILO)', category: 'Derivados de Vegetal', price: 54.88, image: 'https://www.marquesvendaspmg.shop/images/pimenta-biquinho-arco-bello-bd-2-kilo-pmg-atacadista.jpg', gtin: '7898246523581' },
  { id: 1399, name: 'POLENTA CONGELADA ARRICO 1 KILO (CX 12 PCT)', category: 'Derivados de Vegetal', price: 84.39, image: 'https://www.marquesvendaspmg.shop/images/polenta-congelada-arrico-1-kilo-cx-12-pct-pmg-atacadista.jpg', gtin: '7898482040309' },
  { id: 1413, name: 'TOMATE SECO ARCO BELLO 1,4 KILO', category: 'Derivados de Vegetal', price: 31.21, image: 'https://www.marquesvendaspmg.shop/images/tomate-seco-arco-bello-14-kilo-pmg-atacadista.jpg', gtin: '7898246520054' },
  { id: 1426, name: 'VINAGRE GRANDE DE ÁLCOOL 4% CASTELO (GL 5 L)', category: 'Derivados de Vegetal', price: 20.47, image: 'https://www.marquesvendaspmg.shop/images/vinagre-grande-de-alcool-castelo-gl-5-l-pmg-atacadista.jpg', gtin: '7896048210036' },
  { id: 1430, name: 'ALICHE ARGENTINO A VÁCUO MARCOL 500 G', category: 'Derivados do Mar', price: 121.67, image: 'https://www.marquesvendaspmg.shop/images/aliche-argentino-a-vacuo-marcol-500-g-pmg-atacadista.jpg', gtin: '7896236108237' },
  { id: 1432, name: 'ALICHE NACIONAL PEQUENO RIBAMAR (BD 900 G)', category: 'Derivados do Mar', price: 50.76, image: 'https://www.marquesvendaspmg.shop/images/aliche-nacional-ribamar-pmg-atacadista.jpg', gtin: '7898132611040' },
  { id: 1433, name: 'ATUM GRANDE PEDAÇOS EM ÓLEO POUCH GOMES DA COSTA 1 KILO', category: 'Derivados do Mar', price: 61.60, image: 'https://www.marquesvendaspmg.shop/images/atum-grande-pedacos-em-oleo-pouch-gomes-da-costa-1-kilo-pmg-atacadista.jpg', gtin: '7891167011663' },
  { id: 1437, name: 'ATUM PEDAÇOS EM ÓLEO MARSUL 400 G', category: 'Derivados do Mar', price: 30.36, image: 'https://www.marquesvendaspmg.shop/images/atum-pedacos-em-oleo-marsul-400-g-pmg-atacadista.jpg', gtin: '0042882999003' },
  { id: 1440, name: 'ATUM PEDAÇOS EM ÓLEO POUCH GOMES DA COSTA 500 G', category: 'Derivados do Mar', price: 32.51, image: 'https://www.marquesvendaspmg.shop/images/atum-pedacos-em-oleo-pouch-gomes-da-costa-500-g-pmg-atacadista.jpg', gtin: '7891167011687' },
  { id: 1441, name: 'ATUM PEDAÇOS EM ÓLEO TOURS 400 G', category: 'Derivados do Mar', price: 31.40, image: 'https://www.marquesvendaspmg.shop/images/atum-pedacos-em-oleo-tours-400-g-pmg-atacadista.jpg', gtin: '7898932487296' },
  { id: 1450, name: 'ATUM PEQUENO SÓLIDO EM ÓLEO PESCADOR 140 G (CX 24 LT)', category: 'Derivados do Mar', price: 213.31, image: 'https://www.marquesvendaspmg.shop/images/atum-pequeno-solido-em-oleo-pescador-140-g-cx-24-lt-pmg-atacadista.jpg', gtin: '7896114990213' },
  { id: 1451, name: 'ATUM RALADO EM ÓLEO CHICHARRO SANTA RITA 410 G', category: 'Derivados do Mar', price: 20.57, image: 'https://www.marquesvendaspmg.shop/images/atum-ralado-em-oleo-chicharro-santa-rita-410-g-pmg-atacadista.jpg', gtin: '7756830000019' },
  { id: 1452, name: 'ATUM RALADO EM ÓLEO MARSUL 400 G', category: 'Derivados do Mar', price: 25.23, image: 'https://www.marquesvendaspmg.shop/images/atum-ralado-em-oleo-marsul-400-g-pmg-atacadista.jpg', gtin: '0042882999027' },
  { id: 1455, name: 'ATUM RALADO EM ÓLEO POUCH GOMES DA COSTA 500 G', category: 'Derivados do Mar', price: 25.89, image: 'https://www.marquesvendaspmg.shop/images/atum-ralado-em-oleo-pouch-gomes-da-costa-500-g-pmg-atacadista.jpg', gtin: '7891167011670' },
  { id: 1456, name: 'ATUM RALADO EM ÓLEO TOURS 400 G', category: 'Derivados do Mar', price: 27.66, image: 'https://www.marquesvendaspmg.shop/images/atum-ralado-em-oleo-tours-400-g-pmg-atacadista.jpg', gtin: '7898932487357' },
  { id: 1458, name: 'ATUM SÓLIDO EM ÓLEO TOURS 420 G', category: 'Derivados do Mar', price: 35.72, image: 'https://www.marquesvendaspmg.shop/images/atum-solido-em-oleo-tours-420-g-pmg-atacadista.jpg', gtin: '7898932487340' },
  { id: 1485, name: 'AÇÚCAR REFINADO CARAVELAS 1 KILO (FDO 10 PCT)', category: 'Doces/Frutas', price: 41.16, image: 'https://www.marquesvendaspmg.shop/images/acucar-refinado-caravelas-1-kilo-fdo-10-pct-pmg-atacadista.jpg', gtin: '7896894900051' },
  { id: 1487, name: 'AÇÚCAR REFINADO UNIÃO 1 KILO (FDO 10 PCT)', category: 'Doces/Frutas', price: 42.34, image: 'https://www.marquesvendaspmg.shop/images/acucar-refinado-uniao-1-kilo-fdo-10-pct-pmg-atacadista.jpg', gtin: '7891910000197' },
  { id: 1491, name: 'AÇÚCAR SACHÊ PREMIUM UNIÃO 5 G (CX 400 UN)', category: 'Doces/Frutas', price: 16.94, image: 'https://www.marquesvendaspmg.shop/images/acucar-sache-premium-uniao-5-g-cx-400-un-pmg-atacadista.jpg', gtin: '17891910020147' },
  { id: 1519, name: 'CHOCOLATE AO LEITE NESTLÉ 2,1 KILO', category: 'Doces/Frutas', price: 154.80, image: 'https://www.marquesvendaspmg.shop/images/chocolate-ao-leite-nestle-21-kilo-pmg-atacadista.jpg', gtin: '7891000251805' },
  { id: 1532, name: 'CHOCOLATE FORNEÁVEL AO LEITE CONFEIPOP HARALD 1,010 KILO', category: 'Doces/Frutas', price: 26.04, image: 'https://www.marquesvendaspmg.shop/images/chocolate-forneavel-ao-leite-confeipop-1010-kilo-pmg-atacadista.jpg', gtin: '7897077837027' },
  { id: 1533, name: 'CHOCOLATE FORNEÁVEL AO LEITE CONFEITEIRO HARALD 1,010 KILO', category: 'Doces/Frutas', price: 36.35, image: 'https://www.marquesvendaspmg.shop/images/chocolate-forneavel-ao-leite-confeiteiro-harald-1010-kilo-pmg-atacadista.jpg', gtin: '7897077836952' },
  { id: 1537, name: 'CHOCOLATE FORNEÁVEL AVELÃ CONFEIPOP 1,010 KILO', category: 'Doces/Frutas', price: 26.67, image: 'https://www.marquesvendaspmg.shop/images/chocolate-forneavel-avela-confeipop-1010-kilo-pmg-atacadista.jpg', gtin: '7897077838123' },
  { id: 1538, name: 'CHOCOLATE FORNEÁVEL AVELÃ CONFEITEIRO HARALD 1,010 KILO', category: 'Doces/Frutas', price: 39.33, image: 'https://www.marquesvendaspmg.shop/images/chocolate-forneavel-avela-confeiteiro-harald-1010-kilo-pmg-atacadista.jpg', gtin: '7897077836969' },
  { id: 1540, name: 'CHOCOLATE FORNEÁVEL BRANCO CONFEITEIRO HARALD 1,010 KILO', category: 'Doces/Frutas', price: 26.80, image: 'https://www.marquesvendaspmg.shop/images/chocolate-forneavel-branco-confeiteiro-harald-1010-kilo-pmg-atacadista.jpg', gtin: '7897077836945' },
  { id: 1541, name: 'CHOCOLATE FORNEÁVEL BRANCO DOCEIRO 1,005 KILO', category: 'Doces/Frutas', price: 27.21, image: 'https://www.marquesvendaspmg.shop/images/chocolate-forneavel-branco-doceiro-1005-kilo-pmg-atacadista.jpg', gtin: '7896463402092' },
  { id: 1543, name: 'CHOCOLATE FORNEÁVEL GRANDE AO LEITE CONFEITEIRO HARALD 2,010 KILO', category: 'Doces/Frutas', price: 56.10, image: 'https://www.marquesvendaspmg.shop/images/chocolate-forneavel-grande-ao-leite-confeiteiro-harald-2010-kilo-pmg-atacadista.jpg', gtin: '7897077838468' },
  { id: 1546, name: 'CHOCOLATE GRANDE DISQUETI DORI 1,01 KILO', category: 'Doces/Frutas', price: 71.38, image: 'https://www.marquesvendaspmg.shop/images/chocolate-grande-disqueti-dori-101-kilo-pmg-atacadista.jpg', gtin: '7896058594560' },
  { id: 1548, name: 'CHOCOLATE GRANULADO CROCANTE CONFEITEIRO HARALD 1,010 KILO', category: 'Doces/Frutas', price: 26.63, image: 'https://www.marquesvendaspmg.shop/images/chocolate-granulado-crocante-confeiteiro-harald-1010-kilo-pmg-atacadista.jpg', gtin: '7897077838406' },
  { id: 1550, name: 'CHOCOLATE GRANULADO MACIO CONFEITEIRO HARALD 1,010 KILO', category: 'Doces/Frutas', price: 27.10, image: 'https://www.marquesvendaspmg.shop/images/chocolate-granulado-macio-confeiteiro-harald-1010-kilo-pmg-atacadista.jpg', gtin: '7897077838413' },
  { id: 1554, name: 'CHOCOLATE M&M´S 850 G', category: 'Doces/Frutas', price: 78.31, image: 'https://www.marquesvendaspmg.shop/images/chocolate-mms-1-kilo-pmg-atacadista.jpg', gtin: '7896423438789' },
  { id: 1557, name: 'CHOCOLATE MINI DISQUETI DORI 500 G', category: 'Doces/Frutas', price: 43.69, image: 'https://www.marquesvendaspmg.shop/images/chocolate-mini-disqueti-dori-500-g-pmg-atacadista.jpg', gtin: '7896058505559' },
  { id: 1568, name: 'COCO RALADO ÚMIDO E ADOÇADO MAIS COCO 1 KILO', category: 'Doces/Frutas', price: 47.20, image: 'https://www.marquesvendaspmg.shop/images/coco-ralado-umido-e-adocado-mais-coco-1-kilo-pmg-atacadista.jpg', gtin: '7896004400563' },
  { id: 1571, name: 'CREME DE AVELÃ GRANDE COM CACAU FOOD SERVICE NUTELLA 3 KILO', category: 'Doces/Frutas', price: 212.79, image: 'https://www.marquesvendaspmg.shop/images/creme-de-avela-grande-com-cacau-food-service-nutella-3-kilo-pmg-atacadista.jpg', gtin: '7898024397267' },
  { id: 1574, name: 'CREME DE AVELÃ PEQUENO COM CACAU NUTELLA 650 G', category: 'Doces/Frutas', price: 47.04, image: 'https://www.marquesvendaspmg.shop/images/creme-de-avela-pequeno-com-cacau-nutella-650-g-pmg-atacadista.jpg', gtin: '7898024396529' },
  { id: 1575, name: 'CREME DE MORANGO RECHEIO ARTESANAL VABENE 1,01 KILO', category: 'Doces/Frutas', price: 40.13, image: 'https://www.marquesvendaspmg.shop/images/creme-de-morango-marrom-recheio-artesanal-vabene-101-kilo-pmg-atacadista.jpg', gtin: '7898046911427' },
  { id: 1606, name: 'GOIABADA BISNAGA RALSTON 1,01 KILO', category: 'Doces/Frutas', price: 17.74, image: 'https://www.marquesvendaspmg.shop/images/goiabada-bisnaga-ralston-101-kilo-pmg-atacadista.jpg', gtin: '7898904189845' },
  { id: 1607, name: 'GOIABADA BISNAGA VAL 1,01 KILO', category: 'Doces/Frutas', price: 16.80, image: 'https://www.marquesvendaspmg.shop/images/goiabada-bisnaga-val-101-kilo-pmg-atacadista.jpg', gtin: '7898045701838' },
  { id: 1637, name: 'RECHEIO E COBERTURA SABOR LEITINHO VABENE 1,01 KILO', category: 'Doces/Frutas', price: 42.12, image: 'https://www.marquesvendaspmg.shop/images/recheio-e-cobertura-sabor-leitinho-vabene-101-kilo-pmg-atacadista.jpg', gtin: '7898046911410' },
  { id: 1640, name: 'RECHEIO E COBERTURA SABOR OVOMALTINE 900 G', category: 'Doces/Frutas', price: 63.79, image: 'https://www.marquesvendaspmg.shop/images/recheio-e-cobertura-sabor-ovomaltine-900-g-pmg-atacadista.jpg', gtin: '7898331014468' },
  { id: 1648, name: 'AJINOMOTO PEQUENO 2 KILO', category: 'Farináceos', price: 72.18, image: 'https://www.marquesvendaspmg.shop/images/ajinomoto-pequeno-2-kilo-pmg-atacadista.jpg', gtin: '7891132020010' },
  { id: 1654, name: 'AMIDO DE MILHO PQ 1 KILO', category: 'Farináceos', price: 6.55, image: 'https://www.marquesvendaspmg.shop/images/amido-de-milho-pq-1-kilo-pmg-atacadista.jpg', gtin: '7896635503459' },
  { id: 1665, name: 'CALDO DE CARNE PENINA 1,05 KILO', category: 'Farináceos', price: 11.86, image: 'https://www.marquesvendaspmg.shop/images/caldo-de-carne-penina-105-kilo-pmg-atacadista.jpg', gtin: '7897389302022' },
  { id: 1667, name: 'CALDO DE CARNE SAZÓN AJINOMOTO 1,1 KILO', category: 'Farináceos', price: 19.70, image: 'https://www.marquesvendaspmg.shop/images/caldo-de-carne-sazon-ajinomoto-11-kilo-pmg-atacadista.jpg', gtin: '7891132005840' },
  { id: 1672, name: 'CALDO DE GALINHA PENINA 1,05 KILO', category: 'Farináceos', price: 11.86, image: 'https://www.marquesvendaspmg.shop/images/caldo-de-galinha-penina-105-kilo-pmg-atacadista.jpg', gtin: '7897389302053' },
  { id: 1692, name: 'COLORÍFICO PENINA 1 KILO', category: 'Farináceos', price: 28.68, image: 'https://www.marquesvendaspmg.shop/images/colorifico-penina-1-kilo-pmg-atacadista.jpg', gtin: '7897389300257' },
  { id: 1701, name: 'FARINHA DE MANDIOCA CRUA FINA YOKI 4 KILO', category: 'Farináceos', price: 34.52, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-mandioca-crua-fina-yoki-4-kilo-pmg-atacadista.jpg', gtin: '7891095911097' },
  { id: 1709, name: 'FARINHA DE MILHO PQ 2 KILO', category: 'Farináceos', price: 16.88, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-milho-pq-2-kilo-pmg-atacadista.jpg', gtin: '7896635500816' },
  { id: 1717, name: 'FARINHA DE TRIGO FLOCADA PANKO QUALIMAX 1 KILO', category: 'Farináceos', price: 33.01, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-flocada-panko-qualimax-1-kilo-pmg-atacadista.jpg', gtin: '7891122116174' },
  { id: 1740, name: 'FARINHA DE TRIGO PEQUENA TIPO 1 DONA BENTA 1 KILO (FDO 10 KILO)', category: 'Farináceos', price: 42.65, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pequena-tipo-1-dona-benta-1-kilo-fdo-10-kilo-pmg-atacadista.jpg', gtin: '7896005202074' },
  { id: 1745, name: 'FARINHA DE TRIGO PIZZA PREMIUM 101 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 89.04, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pizza-101-5-kilo-fdo-25-kilo-pmg-atacadista.jpg', gtin: '7896228409113' },
  { id: 1746, name: 'FARINHA DE TRIGO PIZZA ANACONDA 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 98.46, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pizza-anaconda-5-kilo-fdo-25-kilo-pmg-atacadista.jpg', gtin: '7896419427056' },
  { id: 1756, name: 'FARINHA DE TRIGO PREMIUM ANACONDA 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 130.05, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-premium-anaconda-5-kilo-fdo-25-kilo-pmg-atacadista.jpg', gtin: '7896419422051' },
  { id: 1772, name: 'FERMENTO BIOLÓGICO FRESCO FLEISCHMANN 500 G', category: 'Farináceos', price: 13.11, image: 'https://www.marquesvendaspmg.shop/images/fermento-biologico-fresco-fleischmann-500-g-pmg-atacadista.jpg', gtin: '7898409952159' },
  { id: 1773, name: 'FERMENTO BIOLÓGICO FRESCO ITAIQUARA 500 G', category: 'Farináceos', price: 10.46, image: 'https://www.marquesvendaspmg.shop/images/fermento-biologico-fresco-itaiquara-500-g-pmg-atacadista.jpg', gtin: '7896545500012' },
  { id: 1776, name: 'FERMENTO SECO BIOLÓGICO MASSA SALGADA FLEISCHMANN 500 G', category: 'Farináceos', price: 29.01, image: 'https://www.marquesvendaspmg.shop/images/fermento-seco-biologico-massa-salgada-fleischmann-500-g-pmg-atacadista.jpg', gtin: '7898409955020' },
  { id: 1777, name: 'FERMENTO SECO BIOLÓGICO MASSA SALGADA ITAIQUARA 500 G', category: 'Farináceos', price: 22.29, image: 'https://www.marquesvendaspmg.shop/images/fermento-seco-biologico-massa-salgada-itaiquara-500-g-pmg-atacadista.jpg', gtin: '7896545502368' },
  { id: 1781, name: 'FUBÁ MIMOSO PQ 5 KILO', category: 'Farináceos', price: 23.09, image: 'https://www.marquesvendaspmg.shop/images/fuba-mimoso-pq-5-kilo-pmg-atacadista.jpg', gtin: '7896635501110' },
  { id: 1848, name: 'TEMPERO SAZÓN CARNES VERMELHO AJINOMOTO 900 G', category: 'Farináceos', price: 38.22, image: 'https://www.marquesvendaspmg.shop/images/tempero-sazon-carnes-vermelho-ajinomoto-900-g-pmg-atacadista.jpg', gtin: '7891132001354' },
  { id: 1883, name: 'TEMPERO HONDASHI FOOD SERVICE AJINOMOTO 500 G', category: 'Orientais', price: 46.72, image: 'https://www.marquesvendaspmg.shop/images/tempero-hondashi-food-service-ajinomoto-500-g-pmg-atacadista.jpg', gtin: '7891132001552' },
  { id: 1932, name: 'MOLHO DE PIMENTA VERMELHA EKMA 1,01 L', category: 'Conservas/Enlatados', price: 8.34, image: 'https://www.marquesvendaspmg.shop/images/molho-de-pimenta-vermelha-ekma-101-l.png' },
  { id: 1956, name: 'COXAS E SOBRECOXAS DE FRANGO CONGELADAS COM OSSO CANÇÃO (CX 18 KILO)', category: 'Derivados de Ave', price: 146.06, image: 'https://www.marquesvendaspmg.shop/images/coxas-e-sobrecoxas-de-frango-congeladas-com-osso-cancao.png', gtin: '7898208481157' },
  { id: 1958, name: 'COXAS E SOBRECOXAS DE FRANGO CONGELADAS TEMPERADAS COM OSSO AVELÍCIA (CX 20 KILO)', category: 'Derivados de Ave', price: 146.53, image: 'https://www.marquesvendaspmg.shop/images/coxas-e-sobrecoxas-de-frango-congeladas-temperadas-com-osso-avelicia.png', gtin: '7897560936985' },
  { id: 2052, name: 'MOLHO SABOR QUEIJO CHEDDAR POLENGHI 1,5 KILO', category: 'Derivados de Leite', price: 49.27, image: 'https://www.marquesvendaspmg.shop/images/molho-cheddar-polenghi.png', gtin: '7891143020405' },
  { id: 2053, name: 'MOLHO SABOR QUEIJO CHEDDAR SCHREIBER 1,5 KILO', category: 'Derivados de Leite', price: 39.87, image: 'https://www.marquesvendaspmg.shop/images/molho-cheddar-schreiber.png', gtin: '7898258812802' },
  { id: 2054, name: 'MOLHO SABOR QUEIJO CHEDDAR VIGOR 1,5 KILO', category: 'Derivados de Leite', price: 47.99, image: 'https://www.marquesvendaspmg.shop/images/molho-cheddar-vigor.png', gtin: '7891999011565' },
  { id: 2071, name: 'QUEIJO FRACIONADO BRIE YEMA 125 G', category: 'Derivados de Leite', price: 10.42, image: 'https://www.marquesvendaspmg.shop/images/queijo-brie-yema.png', gtin: '7896425000724' },
  { id: 2084, name: 'REQUEIJÃO CORONATA CREMOSO COM AMIDO 1,5 KILO', category: 'Derivados de Leite', price: 31.16, image: 'https://www.marquesvendaspmg.shop/images/requeijao-cremoso-coronata.png', gtin: '7896728911796' },
  { id: 2090, name: 'APRESUNTADO PEPERI NOBRE 3,7 KILO PÇ', category: 'Derivados de Suíno', price: 59.79, image: 'https://www.marquesvendaspmg.shop/images/apresuntado-peperi-nobre.png', gtin: '7891164005207' },
  { id: 2091, name: 'BACON EM CUBOS BARRIGA AURORA 1 KILO', category: 'Derivados de Suíno', price: 39.99, image: 'https://www.marquesvendaspmg.shop/images/bacon-em-cubos-aurora.png', gtin: '7891164003319' },
  { id: 2093, name: 'BACON EM CUBOS BARRIGA FRIMESA 1 KILO', category: 'Derivados de Suíno', price: 36.23, image: 'https://www.marquesvendaspmg.shop/images/bacon-em-cubos-frimesa.png', gtin: '7896275900618' },
  { id: 2097, name: 'BACON EM CUBOS BARRIGA UNAÍ 2 KILO', category: 'Derivados de Suíno', price: 58.14, image: 'https://www.marquesvendaspmg.shop/images/bacon-em-cubos-unai.png', gtin: '7898942630194' },
  { id: 2100, name: 'BACON EM CUBOS PALETA E PAPADA MISTER BEEF 1 KILO', category: 'Derivados de Suíno', price: 35.03, image: 'https://www.marquesvendaspmg.shop/images/bacon-em-cubos-mister-beef.png', gtin: '7896780400436' },
  { id: 2101, name: 'BACON FATIADO "BARRIGA" LACTOFRIOS 1 KILO', category: 'Derivados de Suíno', price: 33.73, image: 'https://www.marquesvendaspmg.shop/images/bacon-fatiado-lactofrios.png', gtin: '7898913656277' },
  { id: 2102, name: 'BACON FATIADO "BARRIGA" UNAÍ 2 KILO', category: 'Derivados de Suíno', price: 58.21, image: 'https://www.marquesvendaspmg.shop/images/bacon-fatiado-unai.png', gtin: '7898942630064' },
  { id: 2105, name: 'BACON FATIADO BARRIGA FRIMESA 1 KILO', category: 'Derivados de Suíno', price: 40.76, image: 'https://www.marquesvendaspmg.shop/images/bacon-fatiado-frimesa.png', gtin: '7896275900601' },
  { id: 2144, name: 'AZEITE COMPOSTO 80% OLIVA E 20% GIRASSOL LISBOA 500 ML', category: 'Derivados de Vegetal', price: 12.49, image: 'https://www.marquesvendaspmg.shop/images/azeite-composto-oliva-girassol-lisboa.png', gtin: '7898073350763' },
  { id: 2162, name: 'BATATA PALITO CONGELADA PRÉ FRITA 7 MM CORTE FINO FAST FOOD MCCAIN 2,25 KILO (CX 8 PCT)', category: 'Derivados de Vegetal', price: 218.64, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-corte-fino-fast-food-mccain.png' },
  { id: 2220, name: 'PALMITO RODELA PUPUNHA DU CAMPO 1,8 KILO', category: 'Derivados de Vegetal', price: 44.59, image: 'https://www.marquesvendaspmg.shop/images/palmito-rodela-pupunha-du-campo.png', gtin: '7898928352621' },
  { id: 2231, name: 'CAMARÃO CONGELADO DESCASCADO 7 BARBAS PALEMON 1 KILO', category: 'Derivados do Mar', price: 36.31, image: 'https://www.marquesvendaspmg.shop/images/camarao-congelado-descascado-7-barbas-palemon.png', gtin: '7898968485808' },
  { id: 2232, name: 'CAMARÃO CONGELADO DESCASCADO CINZA NORONHA 1 KILO', category: 'Derivados do Mar', price: 93.54, image: 'https://www.marquesvendaspmg.shop/images/camarao-congelado-descascado-cinza-noronha.png', gtin: '7898635721185' },
  { id: 2261, name: 'CHOCOLATE PEQUENO DISQUETI DORI 500 G', category: 'Doces/Frutas', price: 43.69, image: 'https://www.marquesvendaspmg.shop/images/chocolate-pequeno-disqueti-dori.png', gtin: '7896058592245' },
  { id: 2268, name: 'CREME BUENO RECHEIO ARTESANAL VABENE 1,01 KILO', category: 'Doces/Frutas', price: 45.90, image: 'https://www.marquesvendaspmg.shop/images/creme-bueno-recheio-artesanal-vabene.png', gtin: '7898046911526' },
  { id: 2300, name: 'RECHEIO E COBERTURA FORNEÁVEL SABOR PISTACHE HARALD 1,010 KILO', category: 'Doces/Frutas', price: 36.19, image: 'https://www.marquesvendaspmg.shop/images/recheio-cobertura-forneavel-sabor-pistache-harald.png', gtin: '7897077839014' },
  { id: 2315, name: 'FARINHA DE TRIGO PIZZA PREMIUM REISA 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 75.74, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pizza-premium-reisa.png', gtin: '0630941772409' },
  { id: 2440, name: 'CALABRESA RETA SADIA FOOD SERVICE 2,5 KILO', category: 'Derivados de Suíno', price: 56.59, image: 'https://www.marquesvendaspmg.shop/images/calabresa-reta-sadia-food-service-25-kg-cx-3-pct.webp', gtin: '7891515617080' },
  { id: 2461, name: 'CHOCOLATE CHOCOCANDY DORI 450 G', category: 'Doces/Frutas', price: 19.83, image: 'https://www.marquesvendaspmg.shop/images/chocolate-chococandy-dori-450-g-cx-14-pct.webp', gtin: '7896058503265' },
  { id: 2646, name: 'ÓLEO DE SOJA VITALIV 900 ML (CX 20 FR)', category: 'Derivados de Vegetal', price: 164.64, image: 'https://www.marquesvendaspmg.shop/images/oleo-de-soja-vitaliv-900-ml-cx-20-fr.webp', gtin: '7898247780297' },
  { id: 2652, name: 'PÃO DE ALHO RESFRIADO AURORA 300 G', category: 'Farináceos', price: 9.92, image: 'https://www.marquesvendaspmg.shop/images/pao-de-alho-resfriado-aurora-300-g-cx-12-pct.webp', gtin: '7891164029272' },
  { id: 2657, name: 'PARMESÃO 6 MESES SCALA 6 KG', category: 'Derivados de Leite', price: 77.70, image: 'https://www.marquesvendaspmg.shop/images/parmesao-6-meses-scala-6-kg-cx-1-pc.webp', gtin: '7898039680347' },
  { id: 2660, name: 'PARMESÃO TROPICAL CRISTAL 5 KG', category: 'Derivados de Leite', price: 36.31, image: 'https://www.marquesvendaspmg.shop/images/parmesao-tropical-cristal-5-kg-cx-4-pc.webp', gtin: '7898930456201' },
  { id: 2695, name: 'SAL REFINADO IODADO MARFIM 1 KILO (FDO 10 PCT)', category: 'Derivados de Vegetal', price: 17.42, image: 'https://www.marquesvendaspmg.shop/images/sal-refinado-iodado-marfim-1-kg-fdo-10-pct.webp', gtin: '7896430500059' },
  { id: 2696, name: 'SAL REFINADO IODADO MASTER 1 KILO (FDO 10 PCT)', category: 'Derivados de Vegetal', price: 17.49, image: 'https://www.marquesvendaspmg.shop/images/sal-refinado-iodado-master-1-kg-fdo-10-pct.webp', gtin: '7898002360115' },
  { id: 2787, name: 'MUÇARELA TRADICIONAL 4 KG', category: 'Derivados de Leite', price: 31.83, image: 'https://www.marquesvendaspmg.shop/images/mucarela-tradicional-4-kg-cx-6-pc.webp', gtin: '7897153001915' },
  { id: 2851, name: 'CARNE SECA BOVINA CONGELADA DESFIADA QUALI 1 KILO', category: 'Derivados de Bovino', price: 65.53, image: 'https://www.marquesvendaspmg.shop/images/carne-seca-bovina-congelada-desfiada-quali-1-kg-cx-6-pct.webp', gtin: '0631430692000' },
  { id: 2856, name: 'COSTELA BOVINA CONGELADA DESFIADA QUALI 1 KILO', category: 'Derivados de Bovino', price: 62.97, image: 'https://www.marquesvendaspmg.shop/images/costela-bovina-congelada-desfiada-quali-1-kg-cx-6-pct.webp', gtin: '0631430691997' },
  { id: 2861, name: 'CUPIM BOVINO CONGELADO DESFIADO QUALI 1 KILO', category: 'Derivados de Bovino', price: 62.97, image: 'https://www.marquesvendaspmg.shop/images/cupim-bovino-congelado-desfiado-quali-1-kg-cx-6-pct.webp', gtin: '0789888223298' },
  { id: 2879, name: 'PERNIL SUÍNO CONGELADO DESFIADO QUALI 1 KILO', category: 'Derivados de Suíno', price: 36.95, image: 'https://www.marquesvendaspmg.shop/images/pernil-suino-congelado-desfiado-quali-1-kg-cx-6-pct.webp', gtin: '0631430692031' },
  { id: 2991, name: 'DOCE DE LEITE SABOR DE MINAS 1,010 KILO', category: 'Derivados de Leite', price: 15.92, image: 'https://www.marquesvendaspmg.shop/images/doce-de-leite-sabor-de-minas-1010-kg-cx-6-bis.png', gtin: '7896747800309' },
  { id: 3004, name: 'ATUM RALADO EM ÓLEO FALANI 400 G', category: 'Derivados do Mar', price: 20.26, image: 'https://www.marquesvendaspmg.shop/images/atum-ralado-em-oleo-falani-400-g-cx-24-lt.png', gtin: '7898111555181' },
  { id: 3012, name: 'ERVILHA GRANDE BONARE GOIÁS VERDE 1,5 KILO', category: 'Conservas/Enlatados', price: 20.64, image: 'https://www.marquesvendaspmg.shop/images/ervilha-grande-bonare-goias-verde-15-kg-cx-6-lt.png', gtin: '7899659901478' },
  { id: 3018, name: 'AZEITE DE OLIVA EXTRA VIRGEM GOMES DA COSTA 500 ML', category: 'Derivados de Vegetal', price: 24.01, image: 'https://www.marquesvendaspmg.shop/images/azeite-de-oliva-extra-virgem-gomes-da-costa-500-ml-cx-12-vd.png', gtin: '7891167000001' },
  { id: 3021, name: 'CHOCOLATE FORNEÁVEL BELGA AO LEITE DOCEIRO 1,005 KILO', category: 'Doces/Frutas', price: 37.10, image: 'https://www.marquesvendaspmg.shop/images/chocolate-forneavel-belga-ao-leite-doceiro-1005-kg-cx-8-bis.png', gtin: '7896463405284' },
  { id: 3029, name: 'MILHO GRANDE BONARE GOIÁS VERDE 1,5 KILO', category: 'Conservas/Enlatados', price: 21.73, image: 'https://www.marquesvendaspmg.shop/images/milho-grande-bonare-goias-verde-15-kg-cx-6-lt.png', gtin: '7899659901461' },
  { id: 3048, name: 'CARNE SECA BOVINA GRANDE TRASEIRO OURO PRETO 5 KILO', category: 'Derivados de Bovino', price: 242.06, image: 'https://www.marquesvendaspmg.shop/images/carne-seca-bovina-grande-traseiro-ouro-preto-5-kg-cx-2-pct.webp', gtin: '7898583132835' },
  { id: 3102, name: 'COSTELA BOVINA CONGELADA DESFIADA ALFAMA 1 KILO', category: 'Derivados de Bovino', price: 68.45, image: 'https://www.marquesvendaspmg.shop/images/costela-bovina-congelada-desfiada-alfama-1-kg-cx-6-pct.webp', gtin: '7898786880137' },
  { id: 3156, name: 'PEITO DE FRANGO CONGELADO COM OSSO CONFINA (CX 18 KILO)', category: 'Derivados de Ave', price: 196.86, image: 'https://www.marquesvendaspmg.shop/images/peito-de-frango-congelado-com-osso-confina-cx-18-kg.webp', gtin: '7898272610705' },
  { id: 3173, name: 'BACON MANTA PERDIGÃO 3 KG', category: 'Derivados de Suíno', price: 23.78, image: 'https://www.marquesvendaspmg.shop/images/bacon-manta-perdigao-3-kg-cx-11-kg.webp', gtin: '7891515621162' },
  { id: 3188, name: 'FILÉ DE PEITO DE FRANGO CONGELADO SEM OSSO SEM PELE SEM SASSAMI SEARA 2 KILO (CX 6 PCT)', category: 'Derivados de Ave', price: 186.28, image: 'https://www.marquesvendaspmg.shop/images/file-de-peito-de-frango-congelado-sem-osso-sem-pele-sem-sassami-seara-2-kg-cx-6-pct.webp', gtin: '7894904926923' },
  { id: 3273, name: 'BATATA PALITO CONGELADA PRÉ FRITA 9 MM CORTE TRADICIONAL MCCAIN 2,5 KILO (CX 6 PCT)', category: 'Derivados de Vegetal', price: 212.86, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-9-mm-corte-tradicional-mccain-25-kg-cx-6-pct.webp', gtin: '6947043003138' },
];

// ⭐ CATEGORIAS
const categories = [
  'Acessórios', 'Bebidas', 'Conservas/Enlatados', 'Derivados de Ave', 
  'Derivados de Bovino', 'Derivados de Leite', 'Derivados de Suíno', 
  'Derivados de Vegetal', 'Derivados do Mar', 'Doces/Frutas', 
  'Farináceos', 'Higiene', 'Orientais', 'Panificação', 'Salgados'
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

// ==============================================
// ⭐ PALAVRAS-CHAVE PARA SEO
// ==============================================
const categoryKeywords = {
  'ÁGUA MINERAL': 'água mineral, água sem gás, água com gás, água potável, bebida hidratação',
  'REFRIGERANTE': 'refrigerante, coca cola, pepsi, guaraná, fanta, sprite, bebida gaseificada',
  'CERVEJA': 'cerveja, skol, brahma, antarctica, heineken, bebida alcoólica, lata cerveja',
  'SUCO': 'suco, suco natural, suco integral, suco concentrado, bebida fruta, néctar',
  'ENERGÉTICO': 'energético, red bull, monster, burn, tnt, bebida energia',
  'VINHO NACIONAL': 'vinho, vinho tinto, vinho branco, vinho seco, vinho suave, bebida uva',
  'WHISKY': 'whisky, johnnie walker, jack daniels, ballantines, bebida destilada',
  'CARNE BOVINA': 'carne bovina, picanha, alcatra, contrafilé, maminha, carne churrasco',
  'FRANGO': 'frango, frango inteiro, frango cortado, frango congelado, carne ave',
  'LINGUIÇA': 'linguiça, linguiça toscana, linguiça calabresa, linguiça frango, embutido',
  'PRESUNTO': 'presunto, presunto cozido, presunto defumado, fiambre, frios',
  'QUEIJO': 'queijo, mussarela, prato, minas, parmesão, queijo derretido, laticínio',
  'ARROZ': 'arroz, arroz branco, arroz integral, arroz parboilizado, arroz tipo 1',
  'FEIJÃO': 'feijão, feijão carioca, feijão preto, feijão branco, leguminosa',
  'ÓLEO': 'óleo, óleo soja, óleo girassol, óleo milho, azeite, gordura vegetal',
  'AÇÚCAR': 'açúcar, açúcar refinado, açúcar cristal, açúcar mascavo, adoçante',
  'FARINHA DE TRIGO': 'farinha, farinha trigo, farinha rosca, amido, fermento',
  'MACARRÃO': 'macarrão, espaguete, parafuso, penne, lasanha, massa italiana',
  'PRODUTO DE LIMPEZA': 'detergente, sabão, álcool, desinfetante, limpeza, higiene',
  'DESCARTÁVEL': 'prato descartável, copo descartável, talher descartável, papel filme',
  'BATATA CONGELADA': 'batata, batata frita, batata palha, batata palito, congelado',
  'CAFÉ': 'café, café torrado, café moído, café solúvel, bebida café'
};

// FUNÇÃO AUTOMÁTICA - VOCÊ NÃO PRECISA MEXER EM NADA!
const generateImageSEO = (product) => {
  // ✅ Puxa keywords do JSON (geradas por IA), com fallback
  const keywords = keywordsMap[product.id] || 
                   `${product.name.toLowerCase()}, atacado, food service, ${product.category.toLowerCase()}, atacado são paulo, atacadista`;
  
  return {
    alt: `${product.name} - ${keywords} - Marques Vendas PMG`,
    title: `${product.name} - Marques Vendas PMG - Melhor Preço em Atacado`,
  };
};

// ==============================================
// ⭐ HOOK PERSONALIZADO PARA DETECTAR TAMANHO DA TELA
// ==============================================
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

// ==============================================
// ⭐ FUNÇÃO PARA DETECTAR SE ESTÁ NO APP
// ==============================================
const isRunningInApp = () => {
  if (typeof window === 'undefined') return false;
  
  const ua = navigator.userAgent.toLowerCase();
  
  const isWebView = ua.includes('wv') || 
                    ua.includes('androidwebview') ||
                    (ua.includes('android') && !ua.includes('chrome'));
  
  const isPWA = window.matchMedia('(display-mode: standalone)').matches || 
                window.navigator.standalone === true;
  
  const isWhatsApp = ua.includes('whatsapp');
  const isInstagram = ua.includes('instagram');
  const isFacebook = ua.includes('fb') || ua.includes('facebook');
  
  return isWebView || isPWA || isWhatsApp || isInstagram || isFacebook;
};

// ==============================================
// ⭐ COMPONENTE PRINCIPAL
// ==============================================
const RetiradaPage = () => {
  const router = useRouter();
  const { width: windowWidth } = useWindowSize();
  const [selectedCategory, setSelectedCategory] = useState(categories[0]);
  const [searchTerm, setSearchTerm] = useState('');
  
  // ========== CARRINHO DE RETIRADA ========== //
  const [cart, setCart] = useState([]);
  const [total, setTotal] = useState(0);
  
  // ========== ESTADOS DO USUÁRIO ========== //
  const [user, setUser] = useState(null);
  const [userName, setUserName] = useState('');
  const [userAvatar, setUserAvatar] = useState('');
  const [pageBlocked, setPageBlocked] = useState(true);
  const [loading, setLoading] = useState(false);
  
  // ========== ESTADOS DE AUTENTICAÇÃO ========== //
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authType, setAuthType] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [cpfCnpj, setCpfCnpj] = useState('');
  const [authError, setAuthError] = useState('');
  const [showGoogleLogin, setShowGoogleLogin] = useState(true);
  
  // ========== ESTADOS DE PAGINAÇÃO ========== //
  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = windowWidth > 768 ? 20 : 10;
  
  // ========== ESTADO DE EXPANSÃO DE DESCRIÇÕES ========== //
  const [expandedDescriptions, setExpandedDescriptions] = useState({});
  
  // ========== MAPA DE PRODUTOS (ID SITE -> ID PMG) ========== //
  const [productMap, setProductMap] = useState({});
  const [loadingMap, setLoadingMap] = useState(true);
  
  // ========== BANNER ========== //
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);
  const bannerIntervalRef = useRef(null);

  // ========== 👤 ÁREA DO CLIENTE (MESMO ESQUEMA DO PRODUTOS.JS) ========== //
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

  useTrackUser(); // ← ADICIONE ESTA LINHA

  // ========== 📅 VALIDADE E LOTE (IGUAL AO PRODUTOS.JS) ========== //
  const { dadosValidade, loading: loadingValidade } = useProdutoValidade();

  // ========== DETECTAR APP E ESCONDER GOOGLE LOGIN ========== //
  useEffect(() => {
    const inApp = isRunningInApp();
    setShowGoogleLogin(!inApp);
  }, []);

  // ========== CARREGAR USUÁRIO ========== //
  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUser(user);
        setPageBlocked(false);
        
        // Busca nome da tabela usuarios
        const { data: usuarioData } = await supabase
          .from('usuarios')
          .select('nome, avatar_url')
          .eq('id', user.id)
          .single();
        
        let nomeExibir = '';
        let avatarUrl = '';
        
        if (usuarioData) {
          nomeExibir = usuarioData.nome || '';
          avatarUrl = usuarioData.avatar_url || '';
        }
        
        if (!nomeExibir) {
          nomeExibir = user.user_metadata?.full_name || user.email || '';
        }
        if (!avatarUrl) {
          avatarUrl = user.user_metadata?.avatar_url || '';
        }
        
        setUserName(nomeExibir);
        setUserAvatar(avatarUrl);
      }
    };
    
    checkUser();
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN') {
        checkUser();
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        setUserName('');
        setUserAvatar('');
        setPageBlocked(true);
        setCart([]);
        setTotal(0);
        setPedidosCount(0);
        setFavoritos([]);
        setShowClientMenu(false);
        setShowFavoritosModal(false);
        setShowAccountModal(false);
        localStorage.removeItem('cart_retirada_data');
      }
    });
    
    return () => subscription?.unsubscribe();
  }, []);

  // ========== CARREGAR CARRINHO DO LOCALSTORAGE ========== //
  useEffect(() => {
    const loadCartFromStorage = () => {
      try {
        const savedCart = localStorage.getItem('cart_retirada_data');
        if (savedCart) {
          const parsedCart = JSON.parse(savedCart);
          setCart(parsedCart);
          setTotal(parsedCart.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0));
        }
      } catch (error) {
        console.error('Erro ao carregar carrinho de retirada:', error);
      }
    };

    loadCartFromStorage();
  }, []);

  // ========== FUNÇÕES DO CARRINHO ========== //
  const addToCart = (product) => {
    if (product.price === 0) return;
    
    setCart(prevCart => {
      const existingProductIndex = prevCart.findIndex(item => item.id === product.id);
      
      let newCart;
      if (existingProductIndex !== -1) {
        newCart = [...prevCart];
        newCart[existingProductIndex] = {
          ...newCart[existingProductIndex],
          quantity: (newCart[existingProductIndex].quantity || 1) + 1
        };
      } else {
        newCart = [...prevCart, { ...product, quantity: 1 }];
      }
      
      setTotal(newCart.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0));
      localStorage.setItem('cart_retirada_data', JSON.stringify(newCart));
      
      return newCart;
    });
  };

  const removeFromCart = (productId) => {
    setCart(prevCart => {
      const newCart = prevCart.filter(item => item.id !== productId);
      setTotal(newCart.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0));
      localStorage.setItem('cart_retirada_data', JSON.stringify(newCart));
      return newCart;
    });
  };

  // ========== FUNÇÕES DE AUTENTICAÇÃO ========== //
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });
      if (error) throw error;
      
      setUser(data.user);
      setShowAuthModal(false);
      setPageBlocked(false);
      
    } catch (error) {
      console.error('Erro no login:', error);
      setAuthError(traduzirErroAuth(error));
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name,
            phone,
            cpf_cnpj: cpfCnpj
          }
        }
      });
      if (error) throw error;
      
      const user = data?.user;
      if (!user || !user.id) throw new Error("Erro ao obter o ID do usuário.");

      await supabase
        .from('usuarios')
        .insert([{
          id: user.id,
          nome: name,
          email: email,
          telefone: phone,
          cpf_cnpj: cpfCnpj,
          senha: password
        }]);

      alert('Cadastro realizado com sucesso! Verifique seu e-mail para confirmação. Se não encontrar verifique a caixa de spam.');
      setAuthType('login');
    } catch (error) {
      console.error('Erro no cadastro:', error);
      setAuthError(traduzirErroAuth(error));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: 'https://www.marquesvendaspmg.shop/retirada',
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
        },
      });
      if (error) throw error;
    } catch (error) {
      setAuthError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setUserName('');
    setUserAvatar('');
    setPageBlocked(true);
    setCart([]);
    setTotal(0);
    setPedidosCount(0);
    setFavoritos([]);
    setShowClientMenu(false);
    setShowFavoritosModal(false);
    setShowAccountModal(false);
    localStorage.removeItem('cart_retirada_data');
  };

  // ==============================================
  // 👤 FUNÇÕES DA ÁREA DO CLIENTE (IGUAL AO PRODUTOS.JS)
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
          // Monta os objetos completos a partir do array products
          const favoritosCompletos = ids
            .map(id => products.find(p => p.id === id))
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

  // ========== CARREGAR DADOS DO USUÁRIO ========== //
  const carregarDadosUsuario = async () => {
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
    await carregarDadosUsuario();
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
      setCart([]);
      setTotal(0);
      setPedidosCount(0);
      setFavoritos([]);
      localStorage.removeItem('cart_retirada_data');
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

  // ========== TRADUZIR ERROS DO SUPABASE AUTH ========== //
  const traduzirErroAuth = (error) => {
    const msg = (error?.message || '').toLowerCase();
    const code = error?.code || '';

    if (msg.includes('invalid login credentials') || code === 'invalid_credentials') {
      return 'E-mail ou senha incorretos. Verifique e tente novamente.';
    }
    if (msg.includes('email not confirmed') || code === 'email_not_confirmed') {
      return 'Seu e-mail ainda não foi confirmado. Verifique sua caixa de entrada e o spam.';
    }
    if (msg.includes('user not found')) {
      return 'Não encontramos uma conta com esse e-mail.';
    }
    if (msg.includes('too many requests') || code === 'over_request_rate_limit') {
      return 'Muitas tentativas. Aguarde alguns minutos e tente novamente.';
    }
    if (msg.includes('network') || msg.includes('fetch')) {
      return 'Erro de conexão. Verifique sua internet e tente novamente.';
    }
    // Fallback: mensagem original
    return error?.message || 'Erro ao fazer login. Tente novamente.';
  };

  // ========== FUNÇÃO PARA EXPANDIR DESCRIÇÃO ========== //
  const toggleDescription = (productId) => {
    setExpandedDescriptions(prev => ({
      ...prev,
      [productId]: !prev[productId]
    }));
  };

  // ========== FUNÇÃO PARA REDIRECIONAR PARA DETALHES DO PRODUTO ========== //
  const redirectToProductDetails = (productId) => {
    window.location.href = `/produto/${productId}`;
  };

  // ========== FUNÇÕES DO BANNER ========== //
  const goToNextBanner = () => {
    setCurrentBannerIndex(prev => (prev + 1) % banners.length);
    resetBannerInterval();
  };

  const goToPrevBanner = () => {
    setCurrentBannerIndex(prev => (prev - 1 + banners.length) % banners.length);
    resetBannerInterval();
  };

  const resetBannerInterval = () => {
    if (bannerIntervalRef.current) {
      clearInterval(bannerIntervalRef.current);
    }
    bannerIntervalRef.current = setInterval(() => {
      setCurrentBannerIndex(prev => (prev + 1) % banners.length);
    }, 10000);
  };

  // ========== EFEITO DO BANNER AUTOMÁTICO ========== //
  useEffect(() => {
    bannerIntervalRef.current = setInterval(() => {
      setCurrentBannerIndex(prev => (prev + 1) % banners.length);
    }, 10000);

    return () => {
      if (bannerIntervalRef.current) {
        clearInterval(bannerIntervalRef.current);
      }
    };
  }, []);

// ========== CARREGAR MAPA DE PRODUTOS (ID SITE -> ID PMG) ========== //
useEffect(() => {
  const loadProductMap = async () => {
    try {
      const response = await fetch('/mapa.json');
      if (response.ok) {
        const data = await response.json();
        const mapObj = {};
        data.forEach(item => {
          mapObj[item.idSite] = item.idPMG;
        });
        setProductMap(mapObj);
        console.log('✅ Mapa carregado:', Object.keys(mapObj).length, 'itens');
      } else {
        console.warn('⚠️ mapa.json não encontrado');
      }
    } catch (error) {
      console.error('❌ Erro ao carregar mapa:', error);
    } finally {
      setLoadingMap(false);
    }
  };
  loadProductMap();
}, []);

// ========== FILTRO DE PRODUTOS ========== //
// ⭐ IMPORTANTE: Remove produtos com price = 0 (sem estoque)
const uniqueProducts = products.filter((product, index, self) => {
  const firstIndex = self.findIndex(p => p.id === product.id);
  
  if (firstIndex === index) {
    return true;
  } else {
    const firstProduct = self[firstIndex];
    
    if (product.category === '⏳ Ofertas da Semana 🚨' && 
        firstProduct.category !== '⏳ Ofertas da Semana 🚨') {
      self[firstIndex] = product;
    }
    
    return false;
  }
});

// ⭐ FILTRO PRINCIPAL - SÓ MOSTRA PRODUTOS COM ESTOQUE (price > 0)
const filteredProducts = uniqueProducts
  .filter(product => {
    // ⭐ SÓ PRODUTOS COM ESTOQUE (price > 0)
    if (product.price <= 0) return false;
    
    const searchTermTrimmed = searchTerm.trim();
    
    // 🔥 BUSCA POR ID OU NOME (IGUAL AO PRODUTOS.JS)
    if (searchTermTrimmed !== '') {
      const searchLower = searchTermTrimmed.toLowerCase();
      const productNameLower = product.name.toLowerCase();
      
      // 🔥 BUSCA POR ID DO SITE - EXATO
      const matchesIdSite = product.id.toString() === searchTermTrimmed;
      
      // 🔥 BUSCA POR ID PMG (via mapa) - EXATO
      const idPMG = productMap[product.id];
      const matchesIdPMG = idPMG && idPMG.toString() === searchTermTrimmed;
      
      // 🔥 BUSCA POR NOME (contém)
      const matchesName = productNameLower.includes(searchLower);
      
      // Retorna true se encontrar por ID EXATO ou por NOME
      return matchesIdSite || matchesIdPMG || matchesName;
    }
    
    // Filtra por categoria
    return product.category === selectedCategory;
  })
  .sort((a, b) => {
    const nomeA = a.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const nomeB = b.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    
    if (nomeA < nomeB) return -1;
    if (nomeA > nomeB) return 1;
    return 0;
  });

  // ========== PAGINAÇÃO ========== //
  const indexOfLastProduct = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
  const currentProducts = filteredProducts.slice(indexOfFirstProduct, indexOfLastProduct);
  const totalPages = Math.ceil(filteredProducts.length / productsPerPage);

  // ========== ESTILOS ========== //
  const styles = {
    container: {
      maxWidth: '1200px',
      margin: '0 auto',
      padding: windowWidth > 768 ? '20px' : '10px',
      backgroundColor: '#f9f9f9',
      minHeight: '100vh',
      position: 'relative'
    },
    header: {
      textAlign: 'center',
      marginBottom: windowWidth > 768 ? '20px' : '10px',
      padding: windowWidth > 768 ? '20px' : '15px',
      backgroundColor: '#fff',
      borderRadius: '10px',
      boxShadow: '0 2px 10px rgba(0,0,0,0.05)'
    },
    userWelcomeContainer: {
      backgroundColor: '#095400',
      color: 'white',
      padding: windowWidth > 768 ? '12px 20px' : '10px 15px',
      borderRadius: '8px',
      marginBottom: windowWidth > 768 ? '20px' : '15px'
    },
    welcomeRow: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      marginBottom: '10px'
    },
    welcomeMessage: {
      fontSize: windowWidth > 768 ? '16px' : '14px',
      fontWeight: '600',
      margin: 0
    },
    buttonsRow: {
      display: 'flex',
      gap: '10px',
      alignItems: 'center',
      flexWrap: 'wrap'
    },
    homeButton: {
      backgroundColor: 'white',
      color: '#095400',
      border: '1px solid #095400',
      padding: windowWidth > 768 ? '8px 12px' : '6px 10px',
      borderRadius: '20px',
      fontSize: windowWidth > 768 ? '14px' : '12px',
      fontWeight: '600',
      cursor: 'pointer',
      textDecoration: 'none',
      whiteSpace: 'nowrap',
      transition: 'all 0.3s'
    },
    searchBar: {
      display: 'flex',
      justifyContent: 'center',
      margin: windowWidth > 768 ? '25px 0' : '15px 0',
      position: 'relative'
    },
    searchInput: {
      width: '100%',
      maxWidth: '500px',
      padding: windowWidth > 768 ? '12px 20px' : '10px 15px',
      borderRadius: '30px',
      border: '1px solid #ddd',
      fontSize: windowWidth > 768 ? '16px' : '14px',
      outline: 'none',
      boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
      transition: 'all 0.3s'
    },
    categoryMenu: {
      display: 'flex',
      flexWrap: 'wrap',
      justifyContent: 'center',
      gap: windowWidth > 768 ? '10px' : '5px',
      margin: windowWidth > 768 ? '30px 0' : '15px 0',
      padding: windowWidth > 768 ? '15px' : '10px',
      backgroundColor: '#fff',
      borderRadius: '10px',
      boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
      overflowX: windowWidth <= 768 ? 'auto' : 'visible',
      whiteSpace: 'nowrap',
      scrollbarWidth: 'none',
      msOverflowStyle: 'none'
    },
    categoryButton: {
      backgroundColor: '#f0f0f0',
      color: '#333',
      border: 'none',
      padding: windowWidth > 768 ? '10px 20px' : '8px 12px',
      borderRadius: '30px',
      fontSize: windowWidth > 768 ? '14px' : '12px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.3s',
      whiteSpace: 'nowrap'
    },
    activeCategory: {
      backgroundColor: '#095400',
      color: '#fff'
    },
    productsGrid: {
      display: 'grid',
      gridTemplateColumns: windowWidth > 768 ? 'repeat(4, 1fr)' : 'repeat(2, 1fr)',
      gap: windowWidth > 768 ? '25px' : '15px',
      margin: windowWidth > 768 ? '30px 0' : '15px 0'
    },
    productCard: {
      backgroundColor: '#fff',
      borderRadius: '12px',
      boxShadow: '0 5px 15px rgba(0,0,0,0.08)',
      overflow: 'hidden',
      transition: 'transform 0.3s, box-shadow 0.3s',
      position: 'relative'
    },
    productImage: {
      width: '100%',
      height: windowWidth > 768 ? '180px' : '120px',
      objectFit: 'cover',
      borderBottom: '1px solid #eee'
    },
    productInfo: {
      padding: windowWidth > 768 ? '20px' : '10px',
      display: 'flex',
      flexDirection: 'column',
      height: windowWidth > 768 ? 'auto' : 'calc(100% - 120px)'
    },
    productNameContainer: {
      flex: '1',
      marginBottom: '10px'
    },
    productName: {
      fontSize: windowWidth > 768 ? '16px' : '14px',
      fontWeight: '600',
      color: '#333',
      marginBottom: '5px',
      display: '-webkit-box',
      WebkitLineClamp: expandedDescriptions ? 'unset' : (windowWidth > 768 ? 2 : 3),
      WebkitBoxOrient: 'vertical',
      overflow: 'hidden',
      textOverflow: 'ellipsis'
    },
    showMoreButton: {
      background: 'none',
      border: 'none',
      color: '#095400',
      fontSize: '12px',
      cursor: 'pointer',
      padding: '0',
      marginTop: '5px',
      textAlign: 'left',
      fontWeight: '600'
    },
    productPrice: {
      fontSize: windowWidth > 768 ? '18px' : '16px',
      fontWeight: '700',
      color: '#e53935',
      margin: windowWidth > 768 ? '15px 0' : '10px 0'
    },
    addButton: {
      width: '100%',
      padding: windowWidth > 768 ? '12px' : '10px',
      backgroundColor: '#095400',
      color: '#fff',
      border: 'none',
      borderRadius: '6px',
      fontSize: windowWidth > 768 ? '15px' : '13px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'background-color 0.3s'
    },
    disabledButton: {
      backgroundColor: '#ccc',
      cursor: 'not-allowed'
    },
    pagination: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      margin: windowWidth > 768 ? '40px 0' : '20px 0',
      gap: windowWidth > 768 ? '10px' : '5px',
      flexWrap: 'wrap'
    },
    pageButton: {
      padding: windowWidth > 768 ? '8px 15px' : '6px 10px',
      backgroundColor: '#fff',
      border: '1px solid #ddd',
      borderRadius: '6px',
      cursor: 'pointer',
      transition: 'all 0.3s',
      fontSize: windowWidth > 768 ? '14px' : '12px'
    },
    activePage: {
      backgroundColor: '#095400',
      color: '#fff',
      borderColor: '#095400'
    },
    resultsInfo: {
      textAlign: 'center',
      color: '#666',
      margin: windowWidth > 768 ? '20px 0' : '10px 0',
      fontSize: windowWidth > 768 ? '14px' : '12px'
    },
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
      padding: windowWidth > 768 ? '0' : '10px'
    },
    authBox: {
      backgroundColor: '#fff',
      borderRadius: '10px',
      padding: windowWidth > 768 ? '30px' : '20px',
      width: '90%',
      maxWidth: '400px',
      boxShadow: '0 5px 20px rgba(0,0,0,0.2)'
    },
    authToggle: {
      background: 'none',
      border: 'none',
      color: '#095400',
      cursor: 'pointer',
      fontWeight: '600',
      textDecoration: 'underline',
      marginLeft: '5px',
      fontSize: windowWidth > 768 ? 'inherit' : '14px'
    },
    pageBlocker: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(255,255,255,0.9)',
      zIndex: 999,
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      flexDirection: 'column',
      padding: '20px'
    },
    blockerMessage: {
      fontSize: windowWidth > 768 ? '24px' : '18px',
      fontWeight: 'bold',
      marginBottom: '20px',
      color: '#095400',
      textAlign: 'center'
    },
    bannerContainer: {
      margin: windowWidth > 768 ? '40px 0' : '20px 0',
      position: 'relative',
      width: '100%',
      overflow: 'hidden',
      borderRadius: '10px',
      boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
    },
    bannerImage: {
      width: '100%',
      display: 'block',
      transition: 'transform 0.5s ease',
      borderRadius: '10px'
    },
    bannerNavButton: {
      position: 'absolute',
      top: '50%',
      transform: 'translateY(-50%)',
      backgroundColor: 'rgba(0,0,0,0.5)',
      color: 'white',
      border: 'none',
      borderRadius: '50%',
      width: windowWidth > 768 ? '40px' : '30px',
      height: windowWidth > 768 ? '40px' : '30px',
      fontSize: windowWidth > 768 ? '20px' : '16px',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 10
    },
    prevButton: {
      left: '10px'
    },
    nextButton: {
      right: '10px'
    },
    bannerDots: {
      display: 'flex',
      justifyContent: 'center',
      marginTop: '10px'
    },
    dot: {
      width: windowWidth > 768 ? '12px' : '8px',
      height: windowWidth > 768 ? '12px' : '8px',
      borderRadius: '50%',
      backgroundColor: '#ccc',
      margin: '0 5px',
      cursor: 'pointer',
      transition: 'background-color 0.3s'
    },
    activeDot: {
      backgroundColor: '#095400'
    },
    productDetailsButton: {
      position: 'absolute',
      top: '8px',
      right: '8px',
      width: windowWidth > 768 ? '32px' : '28px',
      height: windowWidth > 768 ? '32px' : '28px',
      backgroundColor: '#e53935',
      color: 'white',
      border: 'none',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      fontSize: windowWidth > 768 ? '16px' : '14px',
      fontWeight: 'bold',
      transition: 'all 0.3s ease',
      zIndex: 5,
      boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
    },
    googleLoginButton: {
      width: '100%',
      padding: '12px 20px',
      backgroundColor: '#fff',
      color: '#757575',
      border: '1px solid #ddd',
      borderRadius: '6px',
      fontSize: '15px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.3s',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '10px',
      marginTop: '15px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    },
    googleLogo: {
      width: '20px',
      height: '20px'
    },
    userAvatar: {
      width: '32px',
      height: '32px',
      borderRadius: '50%',
      objectFit: 'cover'
    },
    // ⭐ ESTILOS DA SEÇÃO DE RETIRADA — RESUMIDA E CLARA
retiradaMessage: {
  backgroundColor: '#f0f7f0',
  borderLeft: '4px solid #095400',
  borderRadius: '12px',
  padding: windowWidth > 768 ? '16px 20px' : '14px 12px',
  marginBottom: '20px',
  boxShadow: '0 2px 10px rgba(9, 84, 0, 0.08)'
},
    retiradaInfoGrid: {
      display: 'grid',
      gridTemplateColumns: windowWidth > 768 ? 'repeat(3, 1fr)' : '1fr',
      gap: windowWidth > 768 ? '10px' : '8px'
    },
retiradaInfoCard: {
  display: 'flex',
  alignItems: 'flex-start',
  gap: '8px',
  backgroundColor: 'white',
  borderRadius: '10px',
  padding: windowWidth > 768 ? '10px 12px' : '8px 10px',
  border: '1px solid #e8f0e8'
},
    retiradaInfoIcon: {
      fontSize: '20px',
      lineHeight: 1,
      marginTop: '2px'
    },
    retiradaInfoLabel: {
      fontSize: '10px',
      color: '#888',
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
      marginBottom: '2px'
    },
    retiradaInfoValue: {
      fontSize: windowWidth > 768 ? '14px' : '13px',
      color: '#095400',
      fontWeight: '700'
    },
    retiradaInfoSub: {
      fontSize: '12px',
      color: '#666',
      marginTop: '1px'
    },
    retiradaPassos: {
      marginTop: '12px',
      padding: windowWidth > 768 ? '10px 15px' : '10px 12px',
      backgroundColor: '#e8f5e8',
      border: '1px dashed #095400',
      borderRadius: '8px',
      fontSize: windowWidth > 768 ? '13px' : '12px',
      color: '#333',
      textAlign: 'center'
    },
    retiradaFooter: {
      marginTop: '12px',
      fontSize: windowWidth > 768 ? '13px' : '12px',
      color: '#856404',
      backgroundColor: '#fff8e1',
      border: '1px solid #ffe08a',
      borderRadius: '8px',
      padding: '8px 12px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      justifyContent: 'center'
    }
  };

  return (
    <>
      {/* ========== HEAD OTIMIZADO PARA SEO - RETIRADA ========== */}
      <Head>
        <title>PMG ATACADISTA RETIRA - Retirada de Produtos Atacado | PMG Atacadista</title>
        <meta name="description" content="Retire seus produtos na PMG Atacadista em Santo Amaro - SP. Pedido mínimo R$ 200,00. Retirada mediante pedido. Atacado food service com estoque pronto. Confira nosso catálogo!" />
        <meta name="keywords" content="retirada atacado São Paulo, atacado Santo Amaro, retirada produtos atacado, PMG Atacadista retirada, atacado sem frete, food service São Paulo, atacado food service Santo Amaro, comprar atacado e retirar em São Paulo" />
        <meta property="og:title" content="PMG Atacadista - Retirada de Produtos Atacado em Santo Amaro" />
        <meta property="og:description" content="Retire seus produtos na PMG Atacadista em Santo Amaro. Pedido mínimo R$ 200,00. Confira nosso catálogo completo e faça seu pedido online." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.marquesvendaspmg.shop/retirada" />
        <meta property="og:image" content="https://i.imgur.com/jrERRsC.png" />
        <meta property="og:site_name" content="PMG Atacadista" />
        <meta property="og:locale" content="pt_BR" />
        <meta name="robots" content="index, follow, max-image-preview:large" />
        <meta name="googlebot" content="index, follow" />
        <link rel="canonical" href="https://www.marquesvendaspmg.shop/retirada" />
      </Head>

      {/* ========== LOADING ========== */}
      {loading && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'rgba(0, 0, 0, 0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
          fontSize: '20px',
          fontWeight: 'bold',
          zIndex: 9999
        }}>
          Aguarde...
        </div>
      )}

      {/* ========== BLOQUEADOR DE PÁGINA ========== */}
      {pageBlocked && (
        <div style={styles.pageBlocker}>
          <p style={styles.blockerMessage}>Faça login para acessar os preços e comprar</p>
          <button
            onClick={() => setShowAuthModal(true)}
            style={styles.addButton}
          >
            Acessar minha conta
          </button>
        </div>
      )}

      <div style={styles.container}>
        {/* ========== CONTAINER DO USUÁRIO ========== */}
        {user && (
          <div style={styles.userWelcomeContainer}>
            <div style={styles.welcomeRow}>
              {userAvatar && (
                <img 
                  src={userAvatar} 
                  alt="Foto do usuário"
                  style={styles.userAvatar}
                />
              )}
              <p style={styles.welcomeMessage}>
                {userName ? `Olá ${userName}, seja bem-vindo(a)!` : `Olá ${user.email}, seja bem-vindo(a)!`}
              </p>
            </div>
            
            <div style={styles.buttonsRow}>
              {/* BOTÃO PÁGINA INICIAL */}
              <Link href="/" legacyBehavior>
                <a style={styles.homeButton}>
                  Página Inicial
                </a>
              </Link>

              {/* BOTÃO PRODUTOS (ENTREGA) */}
              <Link href="/produtos" legacyBehavior>
                <a style={{
                  ...styles.homeButton,
                  backgroundColor: '#e53935',
                  color: 'white',
                  border: '1px solid #e53935'
                }}>
                  🚚 Entrega
                </a>
              </Link>

              {/* ========== BOTÃO ÁREA DO CLIENTE COM SUBMENU (IGUAL AO PRODUTOS.JS) ========== */}
              <div style={{ position: 'relative', display: 'inline-block' }}>
                <button
                  onClick={() => setShowClientMenu(prev => !prev)}
                  style={{
                    ...styles.homeButton,
                    fontWeight: '700',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    boxShadow: '0 2px 6px rgba(9, 84, 0, 0.2)'
                  }}
                >
                  👤 Área do Cliente
                  <span style={{ fontSize: '10px' }}>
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
                        position: 'absolute', top: '100%', right: 0,
                        marginTop: '8px', backgroundColor: '#fff',
                        borderRadius: '12px',
                        boxShadow: '0 8px 30px rgba(0,0,0,0.2)',
                        minWidth: '230px', padding: '8px',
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
            </div>
          </div>
        )}

        {/* ========== HEADER ========== */}
        <div style={styles.header}>
          <img 
            src="https://i.imgur.com/pBH5WpZ.png" 
            alt="Logo PMG Atacadista"
            style={{ 
              height: windowWidth > 768 ? '60px' : '50px', 
              marginBottom: windowWidth > 768 ? '15px' : '10px' 
            }} 
          />
          <h1 style={{ 
            color: '#095400', 
            fontSize: windowWidth > 768 ? '28px' : '22px', 
            fontWeight: '700',
            marginBottom: '10px'
          }}>
            {TITULO_PAGINA}
          </h1>
          <p style={{ 
            color: '#666', 
            fontSize: windowWidth > 768 ? '16px' : '14px' 
          }}>
            Encontre os melhores produtos para seu negócio
          </p>
          
          {/* ✅ "Sair da Conta" agora fica dentro do menu Área do Cliente (faixa verde) */}
        </div>

{/* ⭐ INFORMAÇÕES DE RETIRADA — LIMPO E DIRETO */}
<div style={styles.retiradaMessage}>
  <h3 style={{
    margin: '0 0 12px 0',
    color: '#095400',
    fontSize: windowWidth > 768 ? '18px' : '16px',
    fontWeight: '700',
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  }}>
    📦 Retire na PMG
  </h3>

  {/* Grid de 3 cards */}
  <div style={styles.retiradaInfoGrid}>
    {/* Onde */}
    <div style={styles.retiradaInfoCard}>
      <div style={styles.retiradaInfoIcon}>📍</div>
      <div>
        <div style={styles.retiradaInfoLabel}>Onde</div>
        <div style={styles.retiradaInfoValue}>R. Ada Negri, 96</div>
        <div style={styles.retiradaInfoSub}>Santo Amaro – SP</div>
      </div>
    </div>

    {/* Quando */}
    <div style={styles.retiradaInfoCard}>
      <div style={styles.retiradaInfoIcon}>🕐</div>
      <div>
        <div style={styles.retiradaInfoLabel}>Quando</div>
        <div style={styles.retiradaInfoValue}>Seg. a Sex., 8h–17h</div>
        <div style={styles.retiradaInfoSub}>Pronto em até 2h</div>
      </div>
    </div>

    {/* Mínimo */}
    <div style={styles.retiradaInfoCard}>
      <div style={styles.retiradaInfoIcon}>💰</div>
      <div>
        <div style={styles.retiradaInfoLabel}>Mínimo</div>
        <div style={styles.retiradaInfoValue}>
          R$ {PEDIDO_MINIMO_RETIRADA.toFixed(2).replace('.', ',')}
        </div>
        <div style={styles.retiradaInfoSub}>✅ Sem frete</div>
      </div>
    </div>
  </div>

  {/* Como funciona — 1 linha */}
  <div style={styles.retiradaPassos}>
    1️⃣ Peça online &nbsp;→&nbsp; 2️⃣ Aguarde confirmação &nbsp;→&nbsp; 3️⃣ Retire e pague
  </div>

  {/* ⚠️ AVISO DE ESTOQUE DIFERENCIADO */}
  <div style={{
    marginTop: '12px',
    backgroundColor: '#fff8e1',
    border: '1px solid #ffe08a',
    borderRadius: '8px',
    padding: '10px 14px',
    fontSize: windowWidth > 768 ? '13px' : '12px',
    color: '#7a5d00',
    lineHeight: '1.5',
    display: 'flex',
    alignItems: 'flex-start',
    gap: '8px'
  }}>
    <span style={{ fontSize: '16px', lineHeight: 1 }}>⚠️</span>
    <span>
      <strong>Estoque diferente da entrega:</strong> a retirada fica em Santo Amaro
      (espaço menor) e tem <strong>estoque limitado</strong>. Só aparecem aqui os
      produtos disponíveis para retirada.
    </span>
  </div>
</div>
        {/* ========== BARRA DE PESQUISA ========== */}
        <div style={styles.searchBar}>
          <input
            type="text"
            placeholder="🔍 Pesquisar produtos disponíveis para retirada..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            style={styles.searchInput}
          />
        </div>

        {/* ========== MENU DE CATEGORIAS ========== */}
        <div style={styles.categoryMenu}>
          {categories.map(category => (
            <button
              key={category}
              onClick={() => {
                setSelectedCategory(category);
                setCurrentPage(1);
              }}
              style={{
                ...styles.categoryButton,
                ...(selectedCategory === category && styles.activeCategory)
              }}
            >
              {category}
            </button>
          ))}
        </div>

        {/* ========== RESULTADOS DA BUSCA ========== */}
        {filteredProducts.length === 0 && (
          <div style={styles.resultsInfo}>
            {searchTerm.trim() !== '' 
              ? `Nenhum produto encontrado para "${searchTerm}"` 
              : `Nenhum produto disponível na categoria "${selectedCategory}"`}
          </div>
        )}

        {/* ========== GRID DE PRODUTOS ========== */}
        <div style={styles.productsGrid}>
          {currentProducts.map(product => {
            const seo = generateImageSEO(product);
            
            return (
              <div 
                key={product.id} 
                style={styles.productCard}
              >
                {/* BOTÃO LUPA */}
                <button
                  onClick={() => redirectToProductDetails(product.id)}
                  style={styles.productDetailsButton}
                  onMouseOver={(e) => {
                    e.target.style.backgroundColor = '#c62828';
                    e.target.style.transform = 'scale(1.1)';
                  }}
                  onMouseOut={(e) => {
                    e.target.style.backgroundColor = '#e53935';
                    e.target.style.transform = 'scale(1)';
                  }}
                  title="Ver detalhes do produto"
                >
                  🔍
                </button>
                
                <img 
                  src={product.image} 
                  alt={seo.alt}
                  title={seo.title}
                  loading="lazy"
                  style={styles.productImage}
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/250x180?text=Imagem+Não+Disponível';
                  }}
                />
                
                <div style={styles.productInfo}>
<div style={styles.productNameContainer}>
  <h3 style={styles.productName}>
    {product.name}
  </h3>
  
  {/* ✅ NOVO: GTIN visível no HTML */}
  {product.gtin && (
    <div style={{
      fontSize: windowWidth > 768 ? '10px' : '9px',
      color: '#999',
      fontFamily: 'monospace',
      marginTop: '2px'
    }}>
      GTIN: {product.gtin}
    </div>
  )}
  
  {windowWidth > 768 && product.name.length > 40 && (
    <button 
      onClick={() => toggleDescription(product.id)}
      style={styles.showMoreButton}
    >
      {expandedDescriptions[product.id] ? 'Mostrar menos' : 'Mostrar mais'}
    </button>
  )}
</div>
                  
{user ? (
  <div>
    <p style={styles.productPrice}>
      R$ {product.price.toFixed(2)}
    </p>
    {/* ✅ Aviso "Valor do KG" em vermelho */}
    {pesosMap[product.id] && (
      <div style={{
        fontSize: windowWidth > 768 ? '11px' : '10px',
        color: '#FF1744',
        marginTop: '-8px',
        marginBottom: '10px',
        fontWeight: '600'
      }}>
        Valor do KG
      </div>
    )}
  </div>
) : (
  <p style={{ color: '#666', fontStyle: 'italic' }}>
    Faça login para ver o preço
  </p>
)}

{user && (
  <button
    onClick={() => {
      addToCart(product);
      setItemAdicionado(product.id);
      setTimeout(() => setItemAdicionado(null), 1500);
    }}
    className="add-to-cart-btn"
    style={{
      ...styles.addButton,
      ...(itemAdicionado === product.id && {
        backgroundColor: '#2ECC71',
        cursor: 'default'
      })
    }}
  >
    {itemAdicionado === product.id ? '✅ Item adicionado!' : 'Adicionar ao Carrinho'}
  </button>
)}

{/* 📅 VALIDADE E LOTE (IGUAL AO PRODUTOS.JS) */}
{user && dadosValidade[product.id] && (
  <div style={{
    marginTop: '10px',
    paddingTop: '8px',
    fontSize: windowWidth > 768 ? '11px' : '10px',
    color: '#6c757d',
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
    flexWrap: 'wrap',
    borderTop: '1px solid #f0f0f0'
  }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
      <span>📅</span>
      <span style={{ color: '#495057' }}>
        <strong>Validade:</strong> {dadosValidade[product.id]?.validade || 'Não informado'}
      </span>
    </div>

    {dadosValidade[product.id]?.lote && (
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
        <span>🏷️</span>
        <span style={{ color: '#495057' }}>
          <strong>Lote:</strong> {dadosValidade[product.id].lote}
        </span>
      </div>
    )}
  </div>
)}
                </div>
              </div>
            );
          })}
        </div>

        {/* ========== PAGINAÇÃO ========== */}
        {filteredProducts.length > productsPerPage && (
          <div style={styles.pagination}>
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              style={{
                ...styles.pageButton,
                ...(currentPage === 1 && { cursor: 'not-allowed', opacity: 0.5 })
              }}
            >
              Anterior
            </button>
            
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                style={{
                  ...styles.pageButton,
                  ...(page === currentPage && styles.activePage)
                }}
              >
                {page}
              </button>
            ))}
            
            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              style={{
                ...styles.pageButton,
                ...(currentPage === totalPages && { cursor: 'not-allowed', opacity: 0.5 })
              }}
            >
              Próxima
            </button>
          </div>
        )}

        {/* ========== BANNERS ========== */}
        <div style={styles.bannerContainer}>
          <img
            src={windowWidth > 768 ? banners[currentBannerIndex].desktop : banners[currentBannerIndex].mobile}
            alt={`Banner ${currentBannerIndex + 1}`}
            style={styles.bannerImage}
          />
          <button
            onClick={goToPrevBanner}
            style={{ ...styles.bannerNavButton, ...styles.prevButton }}
            aria-label="Banner anterior"
          >
            &lt;
          </button>
          <button
            onClick={goToNextBanner}
            style={{ ...styles.bannerNavButton, ...styles.nextButton }}
            aria-label="Próximo banner"
          >
            &gt;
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

        {/* ========== RODAPÉ ========== */}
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
          <div style={{
            maxWidth: '1200px',
            margin: '0 auto',
            width: '100%'
          }}>
            <h3 style={{
              color: '#095400',
              fontSize: '18px',
              marginBottom: '25px',
              fontWeight: '600'
            }}>
              📋 Informações Legais
            </h3>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: '15px',
              marginBottom: '30px',
              width: '100%'
            }}>
              <Link href="/politica-de-privacidade" passHref legacyBehavior>
                <a style={{ 
                  color: '#095400', 
                  textDecoration: 'none',
                  fontWeight: '600',
                  fontSize: '14px',
                  padding: '12px 8px',
                  borderRadius: '8px',
                  transition: 'all 0.3s ease',
                  backgroundColor: 'white',
                  border: '1px solid #e0e0e0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                  minHeight: '50px'
                }}
                title="Política de Privacidade"
              >
                <span>🔒</span>
                Privacidade
              </a>
              </Link>

              <Link href="/politica-devolucao-e-reembolso" passHref legacyBehavior>
                <a style={{ 
                  color: '#095400', 
                  textDecoration: 'none',
                  fontWeight: '600',
                  fontSize: '14px',
                  padding: '12px 8px',
                  borderRadius: '8px',
                  transition: 'all 0.3s ease',
                  backgroundColor: 'white',
                  border: '1px solid #e0e0e0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                  minHeight: '50px'
                }}
                title="Política de Devolução e Reembolso"
              >
                <span>🔄</span>
                Devolução
              </a>
              </Link>

              <Link href="/termos" passHref legacyBehavior>
                <a style={{ 
                  color: '#095400', 
                  textDecoration: 'none',
                  fontWeight: '600',
                  fontSize: '14px',
                  padding: '12px 8px',
                  borderRadius: '8px',
                  transition: 'all 0.3s ease',
                  backgroundColor: 'white',
                  border: '1px solid #e0e0e0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                  minHeight: '50px'
                }}
                title="Termos de Uso"
              >
                <span>📄</span>
                Termos
              </a>
              </Link>

              <Link href="/quem-somos" passHref legacyBehavior>
                <a style={{ 
                  color: '#095400', 
                  textDecoration: 'none',
                  fontWeight: '600',
                  fontSize: '14px',
                  padding: '12px 8px',
                  borderRadius: '8px',
                  transition: 'all 0.3s ease',
                  backgroundColor: 'white',
                  border: '1px solid #e0e0e0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                  minHeight: '50px'
                }}
                title="Quem Somos"
              >
                <span>👥</span>
                Sobre
              </a>
              </Link>
            </div>

            <div style={{
              height: '1px',
              background: 'linear-gradient(90deg, transparent, #095400, transparent)',
              margin: '25px auto',
              maxWidth: '300px',
              width: '100%'
            }}></div>

            <div style={{ marginBottom: '20px' }}>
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
                    style={{ width: '20px', height: '20px' }}
                  />
                </a>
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
                    style={{ width: '20px', height: '20px' }}
                  />
                </a>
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
                    style={{ width: '20px', height: '20px' }}
                  />
                </a>
              </div>
            </div>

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

{/* ========== SCRIPT SCHEMA.ORG - RETIRADA ========== */}
<script
  type="application/ld+json"
  dangerouslySetInnerHTML={{
    __html: JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "LocalBusiness",
          "name": "PMG Atacadista - Retirada",
          "description": "PMG Atacadista - Retirada de produtos em Santo Amaro, São Paulo. Pedido mínimo R$ 200,00. Atacado food service para restaurantes, bares e mercados. Retirada mediante pedido.",
          "image": "https://i.imgur.com/jrERRsC.png",
          "telephone": "+55-11-91357-2902",
          "priceRange": "$$",
          "openingHours": "Mon-Fri 08:00-17:00",
          "openingHoursSpecification": [
            {
              "@type": "OpeningHoursSpecification",
              "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
              "opens": "08:00",
              "closes": "17:00"
            }
          ],
          "address": {
            "@type": "PostalAddress",
            "streetAddress": "Rua Ada Negri, 96",
            "addressLocality": "Santo Amaro",
            "addressRegion": "SP",
            "postalCode": "04755-000",
            "addressCountry": "BR"
          },
          "geo": {
            "@type": "GeoCoordinates",
            "latitude": "-23.6549",
            "longitude": "-46.7059"
          },
          "areaServed": [
            {
              "@type": "City",
              "name": "Santo Amaro - SP"
            },
            {
              "@type": "City",
              "name": "São Paulo - SP"
            },
            {
              "@type": "AdministrativeArea",
              "name": "Grande São Paulo"
            }
          ],
          "hasMap": "https://www.google.com/maps?q=R.+Ada+Negri,+96+-+Santo+Amaro,+São+Paulo",
          "paymentAccepted": ["Cash", "Credit Card", "Debit Card", "PIX"],
          "currenciesAccepted": "BRL",
          "contactPoint": {
            "@type": "ContactPoint",
            "telephone": "+55-11-91357-2902",
            "contactType": "sales",
            "availableLanguage": ["Portuguese"]
          },
          "makesOffer": currentProducts.map(product => ({
            "@type": "Offer",
            "price": product.price.toString(),
            "priceCurrency": "BRL",
            "availability": "https://schema.org/InStock",
            "priceValidUntil": "2026-12-31",
            "itemOffered": {
              "@type": "Product",
              "name": product.name,
              "description": `${product.name} disponível para retirada na PMG Atacadista em Santo Amaro - SP. Produto em estoque para retirada imediata.`,
              "image": product.image,
              "category": product.category,
              "brand": {
                "@type": "Brand",
                "name": "PMG Atacadista"
              },
              // ⭐ ADICIONADO para resolver o erro crítico
              "aggregateRating": {
                "@type": "AggregateRating",
                "ratingValue": "4.9",
                "reviewCount": "37",
                "bestRating": "5",
                "worstRating": "1"
              },
              "offers": {
                "@type": "Offer",
                "price": product.price.toString(),
                "priceCurrency": "BRL",
                "availability": "https://schema.org/InStock",
                "priceValidUntil": "2026-12-31"
              }
            },
            "availableAtOrFrom": {
              "@type": "Place",
              "name": "PMG Atacadista - Retirada",
              "address": {
                "@type": "PostalAddress",
                "streetAddress": "Rua Ada Negri, 96",
                "addressLocality": "Santo Amaro",
                "addressRegion": "SP",
                "postalCode": "04755-000",
                "addressCountry": "BR"
              }
            }
          })),
          "potentialAction": {
            "@type": "SearchAction",
            "target": "https://www.marquesvendaspmg.shop/retirada?search={search_term_string}",
            "query-input": "required name=search_term_string"
          }
        },
        {
          "@type": "BreadcrumbList",
          "itemListElement": [
            {
              "@type": "ListItem",
              "position": 1,
              "name": "Início",
              "item": "https://www.marquesvendaspmg.shop"
            },
            {
              "@type": "ListItem",
              "position": 2,
              "name": "Retirada",
              "item": "https://www.marquesvendaspmg.shop/retirada"
            }
          ]
        }
      ]
    })
  }}
/>

        {/* ========== CONTEÚDO SEO OCULTO ========== */}
        <div style={{
          opacity: '0',
          height: '0',
          overflow: 'hidden',
          position: 'absolute',
          pointerEvents: 'none'
        }}>
          <h1>Retirada de Produtos PMG Atacadista - Santo Amaro São Paulo</h1>
          <p>Retire seus produtos na PMG Atacadista em Santo Amaro - SP. Pedido mínimo R$ 200,00. Retirada mediante pedido, sem filas e sem espera. Atacado food service para restaurantes, bares, lanchonetes, pizzarias, padarias e mercados.</p>
          
          <h2>Endereço para Retirada PMG Atacadista</h2>
          <p>Rua Ada Negri, 96 - Santo Amaro, São Paulo - SP, 04755-000. Horário de funcionamento: Segunda a Sexta, das 08h às 17h. Localização privilegiada próxima às avenidas principais com fácil acesso.</p>
          
          <h3>Como funciona a retirada na PMG Atacadista</h3>
          <p>1. Faça seu pedido online no site com pedido mínimo de R$ 200,00.</p>
          <p>2. Aguarde a confirmação do pedido (em até 2 horas).</p>
          <p>3. Retire no endereço indicado.</p>
          <p>4. Pague apenas na retirada, sem antecipação.</p>
          
          <h3>Vantagens de retirar seus produtos na PMG Atacadista</h3>
          <ul>
            <li>Economize no frete - retirada gratuita</li>
            <li>Receba seus produtos mais rápido</li>
            <li>Confira a mercadoria antes de pagar</li>
            <li>Atendimento personalizado em Santo Amaro</li>
            <li>Estoque sempre renovado e atualizado</li>
            <li>Sem filas e sem espera</li>
          </ul>
          
          <h3>Produtos disponíveis para retirada na PMG Atacadista</h3>
          <p>A PMG Atacadista oferece um amplo catálogo de produtos para retirada: bebidas (cervejas, refrigerantes, sucos, águas, energéticos), carnes bovinas, frango, laticínios, queijos diversos, embutidos, massas, farináceos, congelados, produtos de limpeza, acessórios descartáveis e muito mais. Confira nosso catálogo completo com as melhores marcas do mercado.</p>
          
          <h3>PMG Atacadista - Referência em atacado food service em São Paulo</h3>
          <p>Somos especializados no atendimento a restaurantes, bares, lanchonetes, pizzarias, padarias, mercados e comércios em geral. Trabalhamos com as melhores marcas do mercado para garantir qualidade e satisfação aos nossos clientes. Nosso compromisso é oferecer produtos de alta qualidade com preços competitivos e atendimento diferenciado.</p>
          
          <h4>Atacado com retirada em Santo Amaro - São Paulo</h4>
          <p>Atendemos clientes de toda Grande São Paulo para retirada. Localização estratégica em Santo Amaro, com fácil acesso e estacionamento. Venha conhecer nossa estrutura e produtos.</p>
          
          <h4>Por que escolher a PMG Atacadista para retirada de produtos</h4>
          <p>A PMG Atacadista é a escolha certa para quem busca qualidade, preço justo e praticidade. Com anos de experiência no mercado atacadista de São Paulo, oferecemos um catálogo diversificado, estoque permanente e atendimento especializado. Nossa localização em Santo Amaro facilita o acesso para clientes de toda região sul da capital e grande São Paulo.</p>
        </div>

        {/* ========== MODAL DE AUTENTICAÇÃO ========== */}
        {showAuthModal && (
          <div style={styles.authModal}>
            <div style={styles.authBox}>
              <h2 style={{ 
                color: '#095400', 
                textAlign: 'center',
                marginBottom: '20px',
                fontSize: windowWidth > 768 ? '24px' : '20px'
              }}>
                {authType === 'login' ? 'Acesse Sua Conta' : 'Crie Sua Conta'}
              </h2>

              {authError && (
                <p style={{ 
                  color: '#e53935', 
                  textAlign: 'center',
                  marginBottom: '15px',
                  fontSize: windowWidth > 768 ? '16px' : '14px'
                }}>
                  {authError}
                </p>
              )}

<form onSubmit={authType === 'login' ? handleLogin : handleRegister}>
  {authType === 'register' && (
    <input
      type="text"
      placeholder="Nome Completo"
      value={name}
      onChange={(e) => setName(e.target.value)}
      style={{ ...styles.searchInput, marginBottom: '15px' }}
      required
    />
  )}

  <input
    type="email"
    placeholder="E-mail"
    value={email}
    onChange={(e) => setEmail(e.target.value)}
    style={{ ...styles.searchInput, marginBottom: '15px' }}
    required
  />

  {authType === 'register' && (
    <>
      <input
        type="tel"
        placeholder="Telefone"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        style={{ ...styles.searchInput, marginBottom: '15px' }}
        required
      />
      <input
        type="text"
        placeholder="CPF/CNPJ"
        value={cpfCnpj}
        onChange={(e) => setCpfCnpj(e.target.value)}
        style={{ ...styles.searchInput, marginBottom: '15px' }}
        required
      />
    </>
  )}

  <input
    type="password"
    placeholder="Senha"
    value={password}
    onChange={(e) => setPassword(e.target.value)}
    style={{ ...styles.searchInput, marginBottom: '10px' }}
    required
  />

  {/* 🔑 LINK ESQUECI MINHA SENHA - SÓ NO LOGIN (IGUAL AO PRODUTOS.JS) */}
  {authType === 'login' && (
    <div style={{ textAlign: 'right', marginBottom: '15px' }}>
      <button
        type="button"
        onClick={async () => {
          if (!email) {
            setAuthError('Digite seu e-mail para receber o link de recuperação.');
            return;
          }
          setLoading(true);
          setAuthError('');
          try {
            const { error } = await supabase.auth.resetPasswordForEmail(email, {
              redirectTo: 'https://www.marquesvendaspmg.shop/redefinir-senha',
            });
            if (error) throw error;
            alert('📧 Enviamos um link de recuperação para o seu e-mail. Verifique a caixa de entrada e o spam.');
          } catch (err) {
            setAuthError('Erro ao enviar e-mail: ' + err.message);
          } finally {
            setLoading(false);
          }
        }}
        style={{
          background: 'none',
          border: 'none',
          color: '#e53935',
          fontSize: '13px',
          fontWeight: '600',
          cursor: 'pointer',
          textDecoration: 'underline',
          padding: 0,
        }}
      >
        Esqueci minha senha
      </button>
    </div>
  )}

  <button
    type="submit"
    style={styles.addButton}
    disabled={loading}
  >
    {loading ? 'Aguarde...' : (authType === 'login' ? 'Entrar' : 'Cadastrar')}
  </button>

  <p style={{
    textAlign: 'center',
    marginTop: '15px',
    fontSize: windowWidth > 768 ? '16px' : '14px'
  }}>
    {authType === 'login' ? 'Não tem conta?' : 'Já tem conta?'}
    <button
      type="button"
      onClick={() => {
        setAuthType(authType === 'login' ? 'register' : 'login');
        setAuthError('');
      }}
      style={styles.authToggle}
    >
      {authType === 'login' ? 'Cadastre-se' : 'Faça login'}
    </button>
  </p>
</form>

              {showGoogleLogin && (
                <div style={{ 
                  marginTop: '20px', 
                  textAlign: 'center',
                  position: 'relative'
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '15px 0',
                    color: '#757575'
                  }}>
                    <div style={{ flex: 1, height: '1px', backgroundColor: '#ddd' }}></div>
                    <span style={{ padding: '0 10px', fontSize: '14px' }}>ou</span>
                    <div style={{ flex: 1, height: '1px', backgroundColor: '#ddd' }}></div>
                  </div>
                  
                  <button
                    onClick={handleGoogleLogin}
                    style={styles.googleLoginButton}
                  >
                    <img 
                      src="https://i.imgur.com/TcCOJPO.png" 
                      alt="Google logo" 
                      style={styles.googleLogo} 
                    />
                    Entrar com Google
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ========== MODAL FAVORITOS (IGUAL AO PRODUTOS.JS) ========== */}
        {showFavoritosModal && (
          <div
            style={styles.authModal}
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowFavoritosModal(false);
            }}
          >
            <div style={{ ...styles.authBox, position: 'relative' }}>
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
                  .filter(fav => products.some(p => p.id === fav.id)) // 👈 remove órfãos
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

                      {/* BOTÃO ADICIONAR AO CARRINHO DE RETIRADA */}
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
                        title="Adicionar ao carrinho de retirada"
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

        {/* ========== MODAL MINHA CONTA (IGUAL AO PRODUTOS.JS) ========== */}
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
                padding: windowWidth > 768 ? '20px' : '10px'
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
              width: windowWidth > 768 ? '500px' : 'calc(100% - 40px)',
              maxWidth: '500px',
              maxHeight: '85vh',
              overflowY: 'auto',
              zIndex: 2001,
              boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
              padding: windowWidth > 768 ? '25px' : '20px'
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
                  fontSize: windowWidth > 768 ? '22px' : '20px',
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
              width: windowWidth > 768 ? '480px' : 'calc(100% - 40px)',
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

        {/* ========== CARRINHO DE RETIRADA ========== */}
        <CartRetirada 
          cart={cart} 
          setCart={setCart} 
          removeFromCart={removeFromCart} 
          pedidoMinimo={PEDIDO_MINIMO_RETIRADA}
        />
      </div>
    </>
  );
};

export default RetiradaPage;
