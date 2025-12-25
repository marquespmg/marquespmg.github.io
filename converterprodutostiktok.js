// converterprodutostiktok.js
import XLSX from 'xlsx';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// SEUS PRODUTOS - COLE AQUI SEUS 2000+ PRODUTOS
const products = [
  { id: 7, name: 'APLICADOR PARA REQUEIJÃO (CX 1 UN)', category: 'Acessórios', price: 821.75, image: 'https://www.marquesvendaspmg.shop/images/aplicador-para-requeijao-cx-1-un-pmg-atacadista.jpg' },
  { id: 8, name: 'AVENTAL EMBORRACHADO BRANCO TAMANHO ÚNICO', category: 'Acessórios', price: 16.56, image: 'https://www.marquesvendaspmg.shop/images/avental-emborrachado-branco-tamanho-unico-pmg-atacadista.jpg' },
  { id: 9, name: 'AVENTAL EMBORRACHADO PRETO TAMANHO ÚNICO', category: 'Acessórios', price: 16.56, image: 'https://www.marquesvendaspmg.shop/images/avental-emborrachado-preto-tamanho-unico-pmg-atacadista.jpg' },
  { id: 10, name: 'AVENTAL TERGAL BRANCO TAMANHO ÚNICO', category: 'Acessórios', price: 19.43, image: 'https://www.marquesvendaspmg.shop/images/avental-tergal-branco-tamanho-unico-pmg-atacadista.jpg' },
  { id: 11, name: 'BANDEJA PARA ESFIHA "22" 17 X 20 CM (PCT 100 UN)', category: 'Acessórios', price: 28.99, image: 'https://www.marquesvendaspmg.shop/images/bandeja-para-esfiha-22-17-x-20-cm-pct-100-un-pmg-atacadista.jpg' },
  { id: 12, name: 'BANDEJA PARA ESFIHA "23" 20 X 24 CM (PCT 100 UN)', category: 'Acessórios', price: 40.49, image: 'https://www.marquesvendaspmg.shop/images/bandeja-para-esfiha-23-20-x-24-cm-pct-100-un-pmg-atacadista.jpg' },
  { id: 13, name: 'BANDEJA PARA ESFIHA "25" 27 X 32 CM (PCT 100 UN)', category: 'Acessórios', price: 81.14, image: 'https://www.marquesvendaspmg.shop/images/bandeja-para-esfiha-25-27-x-32-cm-pct-100-un-pmg-atacadista.jpg' },
  { id: 14, name: 'BANDEJA PARA ESFIHA "24" 21 X 27 CM (PCT 100 UN)', category: 'Acessórios', price: 54.07, image: 'https://www.marquesvendaspmg.shop/images/bandeja-para-esfiha-24-21-x-27-cm-pct-100-un-pmg-atacadista.jpg' },
  { id: 15, name: 'BAÚ MOCHILA PRATA LAMINADO PARA PIZZA MIL ROTAS (UN)', category: 'Acessórios', price: 184.05, image: 'https://www.marquesvendaspmg.shop/images/bau-mochila-prata-laminado-para-pizza-mil-rotas-un-pmg-atacadista.jpg' },
  { id: 16, name: 'BAÚ MOCHILA VERMELHO COMUM PARA PIZZA MIL ROTAS (UN)', category: 'Acessórios', price: 150.31, image: 'https://www.marquesvendaspmg.shop/images/bau-mochila-vermelho-comum-para-pizza-mil-rotas-un-pmg-atacadista.jpg' },
  { id: 17, name: 'BAÚ MOCHILA VERMELHO LAMINADO COM BOLSÃO PARA PIZZA MIL ROTAS (UN)', category: 'Acessórios', price: 184.05, image: 'https://www.marquesvendaspmg.shop/images/bau-mochila-vermelho-laminado-com-bolsao-para-pizza-mil-rotas-un-pmg-atacadista.jpg' },
  { id: 18, name: 'BONÉ BRIM BRANCO (UN)', category: 'Acessórios', price: 26.73, image: 'https://www.marquesvendaspmg.shop/images/bone-brim-branco-un-pmg-atacadista.jpg' },
  { id: 19, name: 'BRIQUETE (SC 21 KILO)', category: 'Acessórios', price: 53.68, image: 'https://www.marquesvendaspmg.shop/images/briquete-sc-21-kilo-pmg-atacadista.jpg' },
  { id: 20, name: 'CAIXA PARA PIZZA BRANCA 25 CM (PCT 25 UN)', category: 'Acessórios', price: 44.02, image: 'https://www.marquesvendaspmg.shop/images/caixa-para-pizza-branca-25-cm-pct-25-un-pmg-atacadista.jpg' },
  { id: 21, name: 'CAIXA PARA PIZZA BRANCA 35 CM (PCT 25 UN)', category: 'Acessórios', price: 51.84, image: 'https://www.marquesvendaspmg.shop/images/caixa-para-pizza-branca-35-cm-pct-25-un-pmg-atacadista.jpg' },
  { id: 22, name: 'CAIXA PARA PIZZA OITAVADA 25 CM (PCT 25 UN)', category: 'Acessórios', price: 27.97, image: 'https://www.marquesvendaspmg.shop/images/caixa-para-pizza-oitavada-25-cm-pct-25-un-pmg-atacadista.jpg' },
  { id: 23, name: 'CAIXA PARA PIZZA OITAVADA 35 CM (PCT 25 UN)', category: 'Acessórios', price: 41.41, image: 'https://www.marquesvendaspmg.shop/images/caixa-para-pizza-oitavada-35-cm-pct-25-un-pmg-atacadista.jpg' },
  { id: 24, name: 'CALÇA BRIM BRANCA (UN 44 / M)', category: 'Acessórios', price: 90.61, image: 'https://www.marquesvendaspmg.shop/images/calca-brim-branca-un-44-m-pmg-atacadista.jpg' },
  { id: 25, name: 'CALÇA BRIM BRANCA (UN 46 / G)', category: 'Acessórios', price: 90.61, image: 'https://www.marquesvendaspmg.shop/images/calca-brim-branca-un-46-g-pmg-atacadista.jpg' },
  { id: 26, name: 'CANUDO BIODEGRADÁVEL STRAWPLAST 500 UN', category: 'Acessórios', price: 28.73, image: 'https://www.marquesvendaspmg.shop/images/canudo-biodegradavel-strawplast-500-un-pmg-atacadista.jpg' },
  { id: 27, name: 'COMANDA COMUM (PCT 20 x 50)', category: 'Acessórios', price: 39.72, image: 'https://www.marquesvendaspmg.shop/images/comanda-comum-pct-20-x-50-pmg-atacadista.jpg' },
  { id: 28, name: 'COMANDA COPIATIVA (PCT 20 x 50)', category: 'Acessórios', price: 44.33, image: 'https://www.marquesvendaspmg.shop/images/comanda-copiativa-pct-20-x-50-pmg-atacadista.jpg' },
  { id: 29, name: 'COPO DESCARTÁVEL MÉDIO 180 ML PCT 100 UN', category: 'Acessórios', price: 7.64, image: 'https://www.marquesvendaspmg.shop/images/copo-descartavel-medio-180-ml-pct-100-un-pmg-atacadista.jpg' },
  { id: 30, name: 'COPO DESCARTÁVEL PEQUENO 50 ML PCT 100 UN', category: 'Acessórios', price: 4.15, image: 'https://www.marquesvendaspmg.shop/images/copo-descartavel-pequeno-50-ml-pct-100-un-pmg-atacadista.jpg' },
  { id: 31, name: 'ENVELOPE PARA PIZZA 25 CM (FDO 250 UN)', category: 'Acessórios', price: 72.31, image: 'https://www.marquesvendaspmg.shop/images/envelope-para-pizza-25-cm-fdo-250-un-pmg-atacadista.jpg' },
  { id: 32, name: 'ENVELOPE PARA PIZZA 35 CM (FDO 250 UN)', category: 'Acessórios', price: 85.67, image: 'https://www.marquesvendaspmg.shop/images/envelope-para-pizza-35-cm-fdo-250-un-pmg-atacadista.jpg' },
  { id: 33, name: 'ETIQUETA LACRE (PCT 2 x 500)', category: 'Acessórios', price: 47.77, image: 'https://www.marquesvendaspmg.shop/images/etiqueta-lacre-pct-2-x-500-pmg-atacadista.jpg' },
  { id: 34, name: 'FÓSFORO QUELUZ (PCT 10 UN)', category: 'Acessórios', price: 4.11, image: 'https://www.marquesvendaspmg.shop/images/fosforo-queluz-pct-10-un-pmg-atacadista.jpg' },
  { id: 35, name: 'GUARDANAPO DE PAPEL TV (PCT 2000 UN)', category: 'Acessórios', price: 22.64, image: 'https://www.marquesvendaspmg.shop/images/guardanapo-de-papel-tv-pct-2000-un-pmg-atacadista.jpg' },
  { id: 36, name: 'PÁ DE ESFIHA (UN 90 X 22 CM)', category: 'Acessórios', price: 172.09, image: 'https://www.marquesvendaspmg.shop/images/pa-de-esfiha-un-90-x-22-cm-pmg-atacadista.jpg' },
  { id: 37, name: 'PÁ DE FERRO (UN 35 CM)', category: 'Acessórios', price: 117.03, image: 'https://www.marquesvendaspmg.shop/images/pa-de-ferro-un-35-cm-pmg-atacadista.jpg' },
  { id: 38, name: 'PÁ DE FERRO (UN 38 CM)', category: 'Acessórios', price: 142.11, image: 'https://www.marquesvendaspmg.shop/images/pa-de-ferro-un-38-cm-pmg-atacadista.jpg' },
  { id: 39, name: 'PÁ DE MADEIRA (UN 35 CM)', category: 'Acessórios', price: 204.67, image: 'https://www.marquesvendaspmg.shop/images/pa-de-madeira-un-35-cm-pmg-atacadista.jpg' },
  { id: 40, name: 'PÁ DE MADEIRA (UN 40 CM)', category: 'Acessórios', price: 204.67, image: 'https://www.marquesvendaspmg.shop/images/pa-de-madeira-un-40-cm-pmg-atacadista.jpg' },
  { id: 41, name: 'PALITO SACHÊ BOM SABOR (CX 2000 UN)', category: 'Acessórios', price: 32.29, image: 'https://www.marquesvendaspmg.shop/images/palito-sache-bom-sabor-cx-2000-un-pmg-atacadista.jpg' },
  { id: 42, name: 'SUPORTE TRIPÉ INJEQUALY (PCT 500 UN)', category: 'Acessórios', price: 28.43, image: 'https://www.marquesvendaspmg.shop/images/suporte-tripe-injequaly-pct-500-un-pmg-atacadista.jpg' },
  { id: 43, name: 'TOUCA DE CABELO TNT (PCT 100 UN)', category: 'Acessórios', price: 19.82, image: 'https://www.marquesvendaspmg.shop/images/touca-de-cabelo-tnt-pct-100-un-pmg-atacadista.jpg' },
  { id: 44, name: 'VARREDOR PARA FORNO (UN 40 CM)', category: 'Acessórios', price: 100.39, image: 'https://www.marquesvendaspmg.shop/images/varredor-para-forno-un-40-cm-pmg-atacadista.jpg' },
  { id: 45, name: 'VASSOURINHA CABO PLÁSTICO (UN)', category: 'Acessórios', price: 12.26, image: 'https://www.marquesvendaspmg.shop/images/vassourinha-cabo-plastico-un-pmg-atacadista.jpg' },
  { id: 46, name: 'ÁGUA DE COCO GRANDE COCO QUADRADO 1 L (CX 12 UN)', category: 'Bebidas', price: 95.09, image: 'https://www.marquesvendaspmg.shop/images/agua-de-coco-grande-coco-quadrado-1-l-cx-12-un-pmg-atacadista.jpg' },
  { id: 47, name: 'ÁGUA DE COCO GRANDE MAIS COCO 1 L (CX 12 UN)', category: 'Bebidas', price: 48.97, image: 'https://www.marquesvendaspmg.shop/images/agua-de-coco-grande-mais-coco-1-l-cx-12-un-pmg-atacadista.jpg' },
  { id: 48, name: 'ÁGUA DE COCO GRANDE SOCOCO 1 L (CX 12 UN)', category: 'Bebidas', price: 153.25, image: 'https://www.marquesvendaspmg.shop/images/agua-de-coco-grande-sococo-1-l-cx-12-un-pmg-atacadista.jpg' },
  { id: 49, name: 'ÁGUA DE COCO MÉDIA SOCOCO 330 ML (CX 12 UN)', category: 'Bebidas', price: 90.96, image: 'https://www.marquesvendaspmg.shop/images/agua-de-coco-media-sococo-330-ml-cx-12-un-pmg-atacadista.jpg' },
  { id: 50, name: 'ÁGUA DE COCO PEQUENA COCO QUADRADO 200 ML (CX 27 UN)', category: 'Bebidas', price: 53.49, image: 'https://www.marquesvendaspmg.shop/images/agua-de-coco-pequena-coco-quadrado-200-ml-cx-27-un-pmg-atacadista.jpg' },
  { id: 51, name: 'ÁGUA DE COCO PEQUENA SOCOCO 200 ML (CX 24 UN)', category: 'Bebidas', price: 121.33, image: 'https://www.marquesvendaspmg.shop/images/agua-de-coco-pequena-sococo-200-ml-cx-24-un-pmg-atacadista.jpg' },
  { id: 52, name: 'ÁGUA MINERAL BUONAVITA COM GÁS 510 ML (PCT 12 UN)', category: 'Bebidas', price: 20.12, image: 'https://www.marquesvendaspmg.shop/images/agua-mineral-buonavita-com-gas-510-ml-pct-12-un-pmg-atacadista.jpg' },
  { id: 53, name: 'ÁGUA MINERAL BUONAVITA SEM GÁS 510 ML (PCT 12 UN)', category: 'Bebidas', price: 20.12, image: 'https://www.marquesvendaspmg.shop/images/agua-mineral-buonavita-sem-gas-510-ml-pct-12-un-pmg-atacadista.jpg' },
  { id: 54, name: 'ÁGUA MINERAL CRYSTAL COM GÁS 1,5 L (PCT 6 UN)', category: 'Bebidas', price: 21.82, image: 'https://www.marquesvendaspmg.shop/images/agua-mineral-crystal-com-gas-15-l-pct-6-un-pmg-atacadista.jpg' },
  { id: 55, name: 'ÁGUA MINERAL CRYSTAL COM GÁS 500 ML (PCT 12 UN)', category: 'Bebidas', price: 23.78, image: 'https://www.marquesvendaspmg.shop/images/agua-mineral-crystal-com-gas-500-ml-pct-12-un-pmg-atacadista.jpg' },
  { id: 56, name: 'ÁGUA MINERAL CRYSTAL SEM GÁS 500 ML (PCT 12 UN)', category: 'Bebidas', price: 23.99, image: 'https://www.marquesvendaspmg.shop/images/agua-mineral-crystal-sem-gas-500-ml-pct-12-un-pmg-atacadista.jpg' },
  { id: 57, name: 'ÁGUA MINERAL GRANDE BUONAVITA SEM GÁS 1,5 L (PCT 6 UN)', category: 'Bebidas', price: 13.79, image: 'https://www.marquesvendaspmg.shop/images/agua-mineral-grande-buonavita-sem-gas-15-l-pct-6-un-pmg-atacadista.jpg' },
  { id: 58, name: 'ÁGUA MINERAL GRANDE CRYSTAL SEM GÁS 1,5 L (PCT 6 UN)', category: 'Bebidas', price: 20.58, image: 'https://www.marquesvendaspmg.shop/images/agua-mineral-grande-crystal-sem-gas-15-l-pct-6-un-pmg-atacadista.jpg' },
  { id: 59, name: 'ÁGUA MINERAL SÃO LOURENÇO COM GÁS 300 ML (PCT 12 UN)', category: 'Bebidas', price: 26.84, image: 'https://www.marquesvendaspmg.shop/images/agua-mineral-sao-lourenco-com-gas-300-ml-pct-12-un-pmg-atacadista.jpg' },
  { id: 60, name: 'ÁGUA MINERAL SÃO LOURENÇO SEM GÁS 300 ML (PCT 12 UN)', category: 'Bebidas', price: 23.1, image: 'https://www.marquesvendaspmg.shop/images/agua-mineral-sao-lourenco-sem-gas-300-ml-pct-12-un-pmg-atacadista.jpg' },
  { id: 61, name: 'ÁGUA TÔNICA ANTARCTICA LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 42.41, image: 'https://www.marquesvendaspmg.shop/images/agua-tonica-antarctica-lata-350-ml-pct-12-lt-pmg-atacadista.jpg' },
  { id: 62, name: 'ÁGUA TÔNICA ANTARCTICA ZERO AÇÚCARES LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 42.41, image: 'https://www.marquesvendaspmg.shop/images/agua-tonica-antarctica-zero-acucares-lata-350-ml-pct-12-lt-pmg-atacadista.jpg' },
  { id: 63, name: 'ÁGUA TÔNICA SCHWEPPES LATA 350 ML (PCT 6 LT)', category: 'Bebidas', price: 19.6, image: 'https://www.marquesvendaspmg.shop/images/agua-tonica-schweppes-lata-350-ml-pct-6-lt-pmg-atacadista.jpg' },
  { id: 64, name: 'AGUARDENTE DE CANA KARIRI 960 ML', category: 'Bebidas', price: 16.2, image: 'https://www.marquesvendaspmg.shop/images/aguardente-de-cana-kariri-960-ml-pmg-atacadista.jpg' },
  { id: 65, name: 'AGUARDENTE DE CANA PITÚ 965 ML', category: 'Bebidas', price: 11.41, image: 'https://www.marquesvendaspmg.shop/images/aguardente-de-cana-pitu-965-ml-pmg-atacadista.jpg' },
  { id: 66, name: 'AGUARDENTE DE CANA PITÚ LATA 350 ML', category: 'Bebidas', price: 57.55, image: 'https://www.marquesvendaspmg.shop/images/aguardente-de-cana-pitu-lata-350-ml-pmg-atacadista.jpg' },
  { id: 67, name: 'AGUARDENTE DE CANA YPIÓCA PRATA SEM PALHA 965 ML', category: 'Bebidas', price: 19.63, image: 'https://www.marquesvendaspmg.shop/images/aguardente-de-cana-ypioca-prata-sem-palha-965-ml-pmg-atacadista.jpg' },
  { id: 68, name: 'APERITIVO APEROL 750 ML', category: 'Bebidas', price: 44.17, image: 'https://www.marquesvendaspmg.shop/images/aperitivo-aperol-750-ml-pmg-atacadista.jpg' },
  { id: 69, name: 'APERITIVO BRASILBERG 920 ML', category: 'Bebidas', price: 57.67, image: 'https://www.marquesvendaspmg.shop/images/aperitivo-brasilberg-920-ml-pmg-atacadista.jpg' },
  { id: 70, name: 'APERITIVO CAMPARI 998 ML', category: 'Bebidas', price: 50.8, image: 'https://www.marquesvendaspmg.shop/images/aperitivo-campari-998-ml-pmg-atacadista.jpg' },
  { id: 71, name: 'APERITIVO CATUABA SELVAGEM TRADICIONAL 900 ML', category: 'Bebidas', price: 15.1, image: 'https://www.marquesvendaspmg.shop/images/aperitivo-catuaba-selvagem-tradicional-900-ml-pmg-atacadista.jpg' },
  { id: 72, name: 'APERITIVO CINZANO VERMOUTH ROSSO 1 L', category: 'Bebidas', price: 36.69, image: 'https://www.marquesvendaspmg.shop/images/aperitivo-cinzano-vermouth-rosso-1-l-pmg-atacadista.jpg' },
  { id: 73, name: 'APERITIVO CONTINI 900 ML', category: 'Bebidas', price: 29.45, image: 'https://www.marquesvendaspmg.shop/images/aperitivo-contini-900-ml-pmg-atacadista.jpg' },
  { id: 74, name: 'APERITIVO CYNAR 900 ML', category: 'Bebidas', price: 23.93, image: 'https://www.marquesvendaspmg.shop/images/aperitivo-cynar-900-ml-pmg-atacadista.jpg' },
  { id: 75, name: 'APERITIVO FERNET FENETTI DUBAR 900 ML', category: 'Bebidas', price: 22.8, image: 'https://www.marquesvendaspmg.shop/images/aperitivo-fernet-fenetti-dubar-900-ml-pmg-atacadista.jpg' },
  { id: 76, name: 'APERITIVO JURUPINGA DINALLE 975 ML', category: 'Bebidas', price: 29.45, image: 'https://www.marquesvendaspmg.shop/images/aperitivo-jurupinga-dinalle-975-ml-pmg-atacadista.jpg' },
  { id: 77, name: 'APERITIVO MALIBU 750 ML', category: 'Bebidas', price: 49.08, image: 'https://www.marquesvendaspmg.shop/images/aperitivo-malibu-750-ml-pmg-atacadista.jpg' },
  { id: 78, name: 'APERITIVO MARTINI BIANCO SUAVE 750 ML', category: 'Bebidas', price: 28.22, image: 'https://www.marquesvendaspmg.shop/images/aperitivo-martini-bianco-suave-750-ml-pmg-atacadista.jpg' },
  { id: 79, name: 'APERITIVO PARATUDO RAÍZES AMARGAS 900 ML', category: 'Bebidas', price: 13.99, image: 'https://www.marquesvendaspmg.shop/images/aperitivo-paratudo-raizes-amargas-900-ml-pmg-atacadista.jpg' },
  { id: 80, name: 'CACHAÇA 51 965 ML (CX 12 UN)', category: 'Bebidas', price: 159.51, image: 'https://www.marquesvendaspmg.shop/images/cachaca-51-965-ml-cx-12-un-pmg-atacadista.jpg' },
  { id: 81, name: 'CACHAÇA BOAZINHA 600 ML', category: 'Bebidas', price: 39.26, image: 'https://www.marquesvendaspmg.shop/images/cachaca-boazinha-600-ml-pmg-atacadista.jpg' },
  { id: 82, name: 'CACHAÇA BUSCA VIDA 670 ML', category: 'Bebidas', price: 64.05, image: 'https://www.marquesvendaspmg.shop/images/cachaca-busca-vida-670-ml-pmg-atacadista.jpg' },
  { id: 83, name: 'CACHAÇA CHICO MINEIRO OURO 600 ML', category: 'Bebidas', price: 46.14, image: 'https://www.marquesvendaspmg.shop/images/cachaca-chico-mineiro-ouro-600-ml-pmg-atacadista.jpg' },
  { id: 84, name: 'CACHAÇA COROTE TRADICIONAL 500 ML (CX 12 UN)', category: 'Bebidas', price: 53.99, image: 'https://www.marquesvendaspmg.shop/images/cachaca-corote-tradicional-500-ml-cx-12-un-pmg-atacadista.jpg' },
  { id: 85, name: 'CACHAÇA ESPÍRITO DE MINAS 700 ML', category: 'Bebidas', price: 90.8, image: 'https://www.marquesvendaspmg.shop/images/cachaca-espirito-de-minas-700-ml-pmg-atacadista.jpg' },
  { id: 86, name: 'CACHAÇA SAGATIBA PURA 700 ML', category: 'Bebidas', price: 36.81, image: 'https://www.marquesvendaspmg.shop/images/cachaca-sagatiba-pura-700-ml-pmg-atacadista.jpg' },
  { id: 87, name: 'CACHAÇA SÃO FRANCISCO 970 ML', category: 'Bebidas', price: 30.68, image: 'https://www.marquesvendaspmg.shop/images/cachaca-sao-francisco-970-ml-pmg-atacadista.jpg' },
  { id: 88, name: 'CACHAÇA SELETA OURO 1 L', category: 'Bebidas', price: 51.22, image: 'https://www.marquesvendaspmg.shop/images/cachaca-seleta-ouro-1-l-pmg-atacadista.jpg' },
  { id: 89, name: 'CACHAÇA TRADICIONAL SALINAS 600 ML', category: 'Bebidas', price: 42.09, image: 'https://www.marquesvendaspmg.shop/images/cachaca-tradicional-salinas-600-ml-pmg-atacadista.jpg' },
  { id: 90, name: 'CACHAÇA TRÊS CORONÉIS 700 ML', category: 'Bebidas', price: 36.69, image: 'https://www.marquesvendaspmg.shop/images/cachaca-tres-coroneis-700-ml-pmg-atacadista.jpg' },
  { id: 91, name: 'CACHAÇA VELHO BARREIRO 910 ML (CX 12 UN)', category: 'Bebidas', price: 177.13, image: 'https://www.marquesvendaspmg.shop/images/cachaca-velho-barreiro-910-ml-cx-12-un-pmg-atacadista.jpg' },
  { id: 92, name: 'CACHAÇA YPIÓCA OURO COM PALHA 965 ML', category: 'Bebidas', price: 45.77, image: 'https://www.marquesvendaspmg.shop/images/cachaca-ypioca-ouro-com-palha-965-ml-pmg-atacadista.jpg' },
  { id: 93, name: 'CACHAÇA YPIÓCA OURO SEM PALHA 965 ML', category: 'Bebidas', price: 19.63, image: 'https://www.marquesvendaspmg.shop/images/cachaca-ypioca-ouro-sem-palha-965-ml-pmg-atacadista.jpg' },
  { id: 94, name: 'CERVEJA AMSTEL PURO MALTE LATA 350 ML (CX 12 LT)', category: 'Bebidas', price: 48.84, image: 'https://www.marquesvendaspmg.shop/images/cerveja-amstel-puro-malte-lata-350-ml-cx-12-lt-pmg-atacadista.jpg' },
  { id: 95, name: 'CERVEJA BADEN BADEN PILSEN CRISTAL 600 ML', category: 'Bebidas', price: 16.04, image: 'https://www.marquesvendaspmg.shop/images/cerveja-baden-baden-pilsen-cristal-600-ml-pmg-atacadista.jpg' },
  { id: 96, name: 'CERVEJA BRAHMA CHOPP PILSEN LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 45.79, image: 'https://www.marquesvendaspmg.shop/images/cerveja-brahma-chopp-pilsen-lata-350-ml-pct-12-lt-pmg-atacadista.jpg' },
  { id: 97, name: 'CERVEJA BRAHMA DUPLO MALTE LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 48.28, image: 'https://www.marquesvendaspmg.shop/images/cerveja-brahma-duplo-malte-lata-350-ml-pct-12-lt-pmg-atacadista.jpg' },
  { id: 98, name: 'CERVEJA BRAHMA MALZBIER LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 61.95, image: 'https://www.marquesvendaspmg.shop/images/cerveja-brahma-malzbier-lata-350-ml-pct-12-lt-pmg-atacadista.jpg' },
  { id: 99, name: 'CERVEJA BUDWEISER LATA 350 ML (CX 12 LT)', category: 'Bebidas', price: 51.97, image: 'https://www.marquesvendaspmg.shop/images/cerveja-budweiser-lata-350-ml-cx-12-lt-pmg-atacadista.jpg' },
  { id: 100, name: 'CERVEJA BUDWEISER LONG NECK 330 ML (PCT 24 UN)', category: 'Bebidas', price: 145.53, image: 'https://www.marquesvendaspmg.shop/images/cerveja-budweiser-long-neck-330-ml-pct-24-un-pmg-atacadista.jpg' },
  { id: 101, name: 'CERVEJA CORONA LONG NECK 330 ML (CX 24 UN)', category: 'Bebidas', price: 192.27, image: 'https://www.marquesvendaspmg.shop/images/cerveja-corona-long-neck-330-ml-cx-24-un-pmg-atacadista.jpg' },
  { id: 102, name: 'CERVEJA EISENBAHN PILSEN PURO MALTE LATA 350 ML (CX 12 LT)', category: 'Bebidas', price: 52.48, image: 'https://www.marquesvendaspmg.shop/images/cerveja-eisenbahn-pilsen-puro-malte-lata-350-ml-cx-12-lt-pmg-atacadista.jpg' },
  { id: 103, name: 'CERVEJA HEINEKEN PURE MALT LAGER GARRAFA 600 ML (CX 12 UN)', category: 'Bebidas', price: 155.63, image: 'https://www.marquesvendaspmg.shop/images/cerveja-heineken-pure-malt-lager-garrafa-600-ml-cx-12-un-pmg-atacadista.jpg' },
  { id: 104, name: 'CERVEJA HEINEKEN PURE MALT LAGER LATA 350 ML (CX 12 LT)', category: 'Bebidas', price: 71.6, image: 'https://www.marquesvendaspmg.shop/images/cerveja-heineken-pure-malt-lager-lata-350-ml-cx-12-lt-pmg-atacadista.jpg' },
  { id: 105, name: 'CERVEJA HEINEKEN PURE MALT LAGER LONG NECK 330 ML (PCT 24 UN)', category: 'Bebidas', price: 168.76, image: 'https://www.marquesvendaspmg.shop/images/cerveja-heineken-pure-malt-lager-long-neck-330-ml-pct-24-un-pmg-atacadista.jpg' },
  { id: 106, name: 'CERVEJA HEINEKEN ZERO ÁLCOOL 0.0 PURE MALT LAGER LATA 350 ML (CX 12 LT)', category: 'Bebidas', price: 69.24, image: 'https://www.marquesvendaspmg.shop/images/cerveja-heineken-zero-alcool-00-pure-malt-lager-lata-350-ml-cx-12-lt-pmg-atacadista.jpg' },
  { id: 107, name: 'CERVEJA HEINEKEN ZERO ÁLCOOL 0.0 PURE MALT LAGER LONG NECK 330 ML (PCT 24 UN)', category: 'Bebidas', price: 168.76, image: 'https://www.marquesvendaspmg.shop/images/cerveja-heineken-zero-alcool-00-pure-malt-lager-long-neck-330-ml-pct-24-un-pmg-atacadista.jpg' },
  { id: 108, name: 'CERVEJA IMPÉRIO PURO MALTE LATA 350 ML (CX 12 LT)', category: 'Bebidas', price: 38.66, image: 'https://www.marquesvendaspmg.shop/images/cerveja-imperio-puro-malte-lata-350-ml-cx-12-lt-pmg-atacadista.jpg' },
  { id: 109, name: 'CERVEJA ITAIPAVA MALZBIER LONG NECK 330 ML (PCT 12 UN)', category: 'Bebidas', price: 59.25, image: 'https://www.marquesvendaspmg.shop/images/cerveja-itaipava-malzbier-long-neck-330-ml-pct-12-un-pmg-atacadista.jpg' },
  { id: 110, name: 'CERVEJA ITAIPAVA PILSEN LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 36.63, image: 'https://www.marquesvendaspmg.shop/images/cerveja-itaipava-pilsen-lata-350-ml-pct-12-lt-pmg-atacadista.jpg' },
  { id: 111, name: 'CERVEJA MÉDIA SKOL PILSEN LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 45.11, image: 'https://www.marquesvendaspmg.shop/images/cerveja-media-skol-pilsen-lata-350-ml-pct-12-lt-pmg-atacadista.jpg' },
  { id: 112, name: 'CERVEJA ORIGINAL PILSEN GARRAFA 600 ML (CX 12 UN)', category: 'Bebidas', price: 130.53, image: 'https://www.marquesvendaspmg.shop/images/cerveja-original-pilsen-garrafa-600-ml-cx-12-un-pmg-atacadista.jpg' },
  { id: 113, name: 'CERVEJA ORIGINAL PILSEN LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 56.37, image: 'https://www.marquesvendaspmg.shop/images/cerveja-original-pilsen-lata-350-ml-pct-12-lt-pmg-atacadista.jpg' },
  { id: 114, name: 'CERVEJA PEQUENA BRAHMA DUPLO MALTE LATA 269 ML (CX 15 LT)', category: 'Bebidas', price: 45.37, image: 'https://www.marquesvendaspmg.shop/images/cerveja-pequena-brahma-duplo-malte-lata-269-ml-cx-15-lt-pmg-atacadista.jpg' },
  { id: 115, name: 'CERVEJA PEQUENA BUDWEISER LATA 269 ML (CX 8 LT)', category: 'Bebidas', price: 27.32, image: 'https://www.marquesvendaspmg.shop/images/cerveja-pequena-budweiser-lata-269-ml-cx-8-lt-pmg-atacadista.jpg' },
  { id: 116, name: 'CERVEJA PEQUENA HEINEKEN PURE MALT LAGER LATA 269 ML (CX 8 LT)', category: 'Bebidas', price: 38.6, image: 'https://www.marquesvendaspmg.shop/images/cerveja-pequena-heineken-pure-malt-lager-lata-269-ml-cx-8-lt-pmg-atacadista.jpg' },
  { id: 117, name: 'CERVEJA PEQUENA ITAIPAVA LATA 269 ML (CX 12 LT)', category: 'Bebidas', price: 26.39, image: 'https://www.marquesvendaspmg.shop/images/cerveja-pequena-itaipava-lata-269-ml-cx-12-lt-pmg-atacadista.jpg' },
  { id: 118, name: 'CERVEJA PEQUENA ORIGINAL LATA 269 ML (CX 8 LT)', category: 'Bebidas', price: 29.39, image: 'https://www.marquesvendaspmg.shop/images/cerveja-pequena-original-lata-269-ml-cx-8-lt-pmg-atacadista.jpg' },
  { id: 119, name: 'CERVEJA PEQUENA SKOL PILSEN LATA 269 ML (PCT 15 LT)', category: 'Bebidas', price: 43.51, image: 'https://www.marquesvendaspmg.shop/images/cerveja-pequena-skol-pilsen-lata-269-ml-pct-15-lt-pmg-atacadista.jpg' },
  { id: 120, name: 'CERVEJA PETRA PURO MALTE LATA 350 ML (CX 12 LT)', category: 'Bebidas', price: 38.2, image: 'https://www.marquesvendaspmg.shop/images/cerveja-petra-puro-malte-lata-350-ml-cx-12-lt-pmg-atacadista.jpg' },
  { id: 121, name: 'CERVEJA SPATEN MUNICH GARRAFA 600 ML (CX 12 UN)', category: 'Bebidas', price: 99.58, image: 'https://www.marquesvendaspmg.shop/images/cerveja-spaten-munich-garrafa-600-ml-cx-12-un-pmg-atacadista.jpg' },
  { id: 122, name: 'CERVEJA SPATEN MUNICH LONG NECK 330 ML (CX 24 UN)', category: 'Bebidas', price: 148.31, image: 'https://www.marquesvendaspmg.shop/images/cerveja-spaten-munich-long-neck-330-ml-cx-24-un-pmg-atacadista.jpg' },
  { id: 123, name: 'CERVEJA STELLA ARTOIS LONG NECK 330 ML (PCT 24 UN)', category: 'Bebidas', price: 158.06, image: 'https://www.marquesvendaspmg.shop/images/cerveja-stella-artois-long-neck-330-ml-pct-24-un-pmg-atacadista.jpg' },
  { id: 124, name: 'CHÁ ICE TEA LEÃO PÊSSEGO 450 ML (PCT 6 UN)', category: 'Bebidas', price: 26.71, image: 'https://www.marquesvendaspmg.shop/images/cha-ice-tea-leao-pessego-450-ml-pct-6-un-pmg-atacadista.jpg' },
  { id: 125, name: 'CHOPP DE VINHO DRAFT 600 ML (CX 6 UN)', category: 'Bebidas', price: 59.63, image: 'https://www.marquesvendaspmg.shop/images/chopp-de-vinho-draft-600-ml-cx-6-un-pmg-atacadista.jpg' },
  { id: 126, name: 'COCA COLA LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 40.21, image: 'https://www.marquesvendaspmg.shop/images/coca-cola-lata-350-ml-pct-12-lt-pmg-atacadista.jpg' },
  { id: 127, name: 'COCA COLA MÉDIA PET 1 L (PCT 6 UN)', category: 'Bebidas', price: 44.6, image: 'https://www.marquesvendaspmg.shop/images/coca-cola-media-pet-1-l-pct-6-un-pmg-atacadista.jpg' },
  { id: 128, name: 'COCA COLA MIÚDA PET 200 ML (PCT 12 UN)', category: 'Bebidas', price: 27.84, image: 'https://www.marquesvendaspmg.shop/images/coca-cola-miuda-pet-200-ml-pct-12-un-pmg-atacadista.jpg' },
  { id: 129, name: 'COCA COLA MIÚDA ZERO AÇÚCARES PET 200 ML (PCT 12 UN)', category: 'Bebidas', price: 25.85, image: 'https://www.marquesvendaspmg.shop/images/coca-cola-miuda-zero-acucares-pet-200-ml-pct-12-un-pmg-atacadista.jpg' },
  { id: 130, name: 'COCA COLA PEQUENA PET 600 ML (PCT 12 UN)', category: 'Bebidas', price: 64.48, image: 'https://www.marquesvendaspmg.shop/images/coca-cola-pequena-pet-600-ml-pct-12-un-pmg-atacadista.jpg' },
  { id: 131, name: 'COCA COLA PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 62.22, image: 'https://www.marquesvendaspmg.shop/images/coca-cola-pet-2-l-pct-6-un-pmg-atacadista.jpg' },
  { id: 132, name: 'COCA COLA SEM AÇÚCAR LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 40.44, image: 'https://www.marquesvendaspmg.shop/images/coca-cola-sem-acucar-lata-350-ml-pct-12-lt-pmg-atacadista.jpg' },
  { id: 133, name: 'COCA COLA SEM AÇÚCAR PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 62.27, image: 'https://www.marquesvendaspmg.shop/images/coca-cola-sem-acucar-pet-2-l-pct-6-un-pmg-atacadista.jpg' },
  { id: 134, name: 'COCA COLA SEM AÇÚCAR PET 600 ML (PCT 12 UN)', category: 'Bebidas', price: 65.69, image: 'https://www.marquesvendaspmg.shop/images/coca-cola-sem-acucar-pet-600-ml-pct-12-un-pmg-atacadista.jpg' },
  { id: 135, name: 'CONHAQUE DE ALCATRÃO SÃO JOÃO DA BARRA 900 ML', category: 'Bebidas', price: 20.86, image: 'https://www.marquesvendaspmg.shop/images/conhaque-de-alcatrao-sao-joao-da-barra-900-ml-pmg-atacadista.jpg' },
  { id: 136, name: 'CONHAQUE DOMECQ 1 L', category: 'Bebidas', price: 34.11, image: 'https://www.marquesvendaspmg.shop/images/conhaque-domecq-1-l-pmg-atacadista.jpg' },
  { id: 137, name: 'CONHAQUE DREHER 900 ML', category: 'Bebidas', price: 19.02, image: 'https://www.marquesvendaspmg.shop/images/conhaque-dreher-900-ml-pmg-atacadista.jpg' },
  { id: 138, name: 'CONHAQUE FUNDADOR 750 ML', category: 'Bebidas', price: 139.88, image: 'https://www.marquesvendaspmg.shop/images/conhaque-fundador-750-ml-pmg-atacadista.jpg' },
  { id: 139, name: 'CONHAQUE PRESIDENTE 900 ML', category: 'Bebidas', price: 13.74, image: 'https://www.marquesvendaspmg.shop/images/conhaque-presidente-900-ml-pmg-atacadista.jpg' },
  { id: 140, name: 'COQUETEL CANELINHA DA ROCHA 900 ML', category: 'Bebidas', price: 13.37, image: 'https://www.marquesvendaspmg.shop/images/coquetel-canelinha-da-rocha-900-ml-pmg-atacadista.jpg' },
  { id: 141, name: 'COQUETEL DE VINHO NACIONAL TINTO SUAVE CANTINHO DO VALE 880 ML (CX 12 UN)', category: 'Bebidas', price: 58.9, image: 'https://www.marquesvendaspmg.shop/images/coquetel-de-vinho-nacional-tinto-suave-cantinho-do-vale-880-ml-cx-12-un-pmg-atacadista.jpg' },
  { id: 142, name: 'COQUETEL DE VODKA LIMÃO COROTE 500 ML (CX 12 UN)', category: 'Bebidas', price: 51.53, image: 'https://www.marquesvendaspmg.shop/images/coquetel-de-vodka-limao-corote-500-ml-cx-12-un-pmg-atacadista.jpg' },
  { id: 143, name: 'COQUETEL DE VODKA MORANGO COROTE 500 ML (CX 12 UN)', category: 'Bebidas', price: 40.48, image: 'https://www.marquesvendaspmg.shop/images/coquetel-de-vodka-morango-corote-500-ml-cx-12-un-pmg-atacadista.jpg' },
  { id: 144, name: 'DOLLY GUARANÁ PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 32.77, image: 'https://www.marquesvendaspmg.shop/images/dolly-guarana-pet-2-l-pct-6-un-pmg-atacadista.jpg' },
  { id: 145, name: 'DOLLY LARANJA PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 33.03, image: 'https://www.marquesvendaspmg.shop/images/dolly-laranja-pet-2-l-pct-6-un-pmg-atacadista.jpg' },
  { id: 146, name: 'DOLLY LIMÃO PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 33.03, image: 'https://www.marquesvendaspmg.shop/images/dolly-limao-pet-2-l-pct-6-un-pmg-atacadista.jpg' },
  { id: 147, name: 'DOLLY UVA PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 33.03, image: 'https://www.marquesvendaspmg.shop/images/dolly-uva-pet-2-l-pct-6-un-pmg-atacadista.jpg' },
  { id: 148, name: 'ENERGÉTICO LONG ONE 2 L (PCT 6 UN)', category: 'Bebidas', price: 32.39, image: 'https://www.marquesvendaspmg.shop/images/energetico-long-one-2-l-pct-6-un-pmg-atacadista.jpg' },
  { id: 149, name: 'ENERGÉTICO MONSTER ENERGY 473 ML (PCT 6 UN)', category: 'Bebidas', price: 55.35, image: 'https://www.marquesvendaspmg.shop/images/energetico-monster-energy-473-ml-pct-6-un-pmg-atacadista.jpg' },
  { id: 150, name: 'ENERGÉTICO MONSTER ENERGY ABSOLUTELY ZERO 473 ML (PCT 6 UN)', category: 'Bebidas', price: 55.35, image: 'https://www.marquesvendaspmg.shop/images/energetico-monster-energy-absolutely-zero-473-ml-pct-6-un-pmg-atacadista.jpg' },
  { id: 151, name: 'ENERGÉTICO MONSTER ENERGY MANGO LOCO 473 ML (PCT 6 UN)', category: 'Bebidas', price: 57.05, image: 'https://www.marquesvendaspmg.shop/images/energetico-monster-energy-mango-loco-473-ml-pct-6-un-pmg-atacadista.jpg' },
  { id: 152, name: 'ENERGÉTICO MONSTER ENERGY PACIFIC PUNCH 473 ML (PCT 6 UN)', category: 'Bebidas', price: 55.35, image: 'https://www.marquesvendaspmg.shop/images/energetico-monster-energy-pacific-punch-473-ml-pct-6-un-pmg-atacadista.jpg' },
  { id: 153, name: 'ENERGÉTICO MONSTER SEM AÇÚCAR ENERGY ULTRA 473 ML (PCT 6 UN)', category: 'Bebidas', price: 57.05, image: 'https://www.marquesvendaspmg.shop/images/energetico-monster-sem-acucar-energy-ultra-473-ml-pct-6-un-pmg-atacadista.jpg' },
  { id: 154, name: 'ENERGÉTICO MONSTER SEM AÇÚCAR ENERGY ULTRA PARADISE 473 ML (PCT 6 UN)', category: 'Bebidas', price: 55.35, image: 'https://www.marquesvendaspmg.shop/images/energetico-monster-sem-acucar-energy-ultra-paradise-473-ml-pct-6-un-pmg-atacadista.jpg' },
  { id: 155, name: 'ENERGÉTICO MONSTER SEM AÇÚCAR ENERGY ULTRA VIOLET 473 ML (PCT 6 UN)', category: 'Bebidas', price: 55.35, image: 'https://www.marquesvendaspmg.shop/images/energetico-monster-sem-acucar-energy-ultra-violet-473-ml-pct-6-un-pmg-atacadista.jpg' },
  { id: 156, name: 'ENERGÉTICO RED BULL 250 ML (CX 24 LT)', category: 'Bebidas', price: 197.29, image: 'https://www.marquesvendaspmg.shop/images/energetico-red-bull-250-ml-cx-24-lt-pmg-atacadista.jpg' },
  { id: 157, name: 'ENERGÉTICO RED BULL MELANCIA 250 ML (CX 24 LT)', category: 'Bebidas', price: 197.29, image: 'https://www.marquesvendaspmg.shop/images/energetico-red-bull-melancia-250-ml-cx-24-lt-pmg-atacadista.jpg' },
  { id: 158, name: 'ENERGÉTICO RED BULL SUGAR FREE 250 ML (CX 24 LT)', category: 'Bebidas', price: 197.29, image: 'https://www.marquesvendaspmg.shop/images/energetico-red-bull-sugar-free-250-ml-cx-24-lt-pmg-atacadista.jpg' },
  { id: 160, name: 'ESPUMANTE BRANCO MOSCATEL SALTON 750 ML', category: 'Bebidas', price: 28.22, image: 'https://www.marquesvendaspmg.shop/images/espumante-branco-moscatel-salton-750-ml-pmg-atacadista.jpg' },
  { id: 161, name: 'ESPUMANTE BRANCO NATURAL BRUT SALTON 750 ML', category: 'Bebidas', price: 28.22, image: 'https://www.marquesvendaspmg.shop/images/espumante-branco-natural-brut-salton-750-ml-pmg-atacadista.jpg' },
  { id: 162, name: 'ESPUMANTE CHANDON BABY BRUT ROSÉ 187 ML', category: 'Bebidas', price: 34.72, image: 'https://www.marquesvendaspmg.shop/images/espumante-chandon-baby-brut-rose-187-ml-pmg-atacadista.jpg' },
  { id: 163, name: 'ESPUMANTE CHANDON BRUT ROSÉ 750 ML', category: 'Bebidas', price: 88.22, image: 'https://www.marquesvendaspmg.shop/images/espumante-chandon-brut-rose-750-ml-pmg-atacadista.jpg' },
  { id: 164, name: 'ESPUMANTE CHANDON PASSION ON ICE ROSÉ MEIO DOCE 750 ML', category: 'Bebidas', price: 88.22, image: 'https://www.marquesvendaspmg.shop/images/espumante-chandon-passion-on-ice-rose-meio-doce-750-ml-pmg-atacadista.jpg' },
  { id: 165, name: 'ESPUMANTE CHANDON RÉSERVE BRUT 750 ML', category: 'Bebidas', price: 88.22, image: 'https://www.marquesvendaspmg.shop/images/espumante-chandon-reserve-brut-750-ml-pmg-atacadista.jpg' },
  { id: 166, name: 'FANTA LARANJA LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 45.16, image: 'https://www.marquesvendaspmg.shop/images/fanta-laranja-lata-350-ml-pct-12-lt-pmg-atacadista.jpg' },
  { id: 167, name: 'FANTA LARANJA PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 54.68, image: 'https://www.marquesvendaspmg.shop/images/fanta-laranja-pet-2-l-pct-6-un-pmg-atacadista.jpg' },
  { id: 168, name: 'FANTA LARANJA PET 600 ML (PCT 12 UN)', category: 'Bebidas', price: 62.91, image: 'https://www.marquesvendaspmg.shop/images/fanta-laranja-pet-600-ml-pct-12-un-pmg-atacadista.jpg' },
  { id: 169, name: 'FANTA UVA LATA 350 ML (PCT 6 UN)', category: 'Bebidas', price: 22.31, image: 'https://www.marquesvendaspmg.shop/images/fanta-uva-lata-350-ml-pct-6-un-pmg-atacadista.jpg' },
  { id: 170, name: 'FANTA UVA PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 54.68, image: 'https://www.marquesvendaspmg.shop/images/fanta-uva-pet-2-l-pct-6-un-pmg-atacadista.jpg' },
  { id: 171, name: 'GIN BEEFEATER 750 ML', category: 'Bebidas', price: 89.45, image: 'https://www.marquesvendaspmg.shop/images/gin-beefeater-750-ml-pmg-atacadista.jpg' },
  { id: 172, name: 'GIN BOMBAY SAPPHIRE 750 ML', category: 'Bebidas', price: 91.96, image: 'https://www.marquesvendaspmg.shop/images/gin-bombay-sapphire-750-ml-pmg-atacadista.jpg' },
  { id: 173, name: 'GIN GORDON´S 750 ML', category: 'Bebidas', price: 63.19, image: 'https://www.marquesvendaspmg.shop/images/gin-gordons-750-ml-pmg-atacadista.jpg' },
  { id: 174, name: 'GIN LONDON DRY DUBAR 960 ML', category: 'Bebidas', price: 20.86, image: 'https://www.marquesvendaspmg.shop/images/gin-london-dry-dubar-960-ml-pmg-atacadista.jpg' },
  { id: 175, name: 'GIN ROCK´S 1 L', category: 'Bebidas', price: 29.45, image: 'https://www.marquesvendaspmg.shop/images/gin-rocks-1-l-pmg-atacadista.jpg' },
  { id: 176, name: 'GIN ROCK´S STRAWBERRY 1 L', category: 'Bebidas', price: 29.45, image: 'https://www.marquesvendaspmg.shop/images/gin-rocks-strawberry-1-l-pmg-atacadista.jpg' },
  { id: 177, name: 'GIN SEAGERS 1 L', category: 'Bebidas', price: 36.81, image: 'https://www.marquesvendaspmg.shop/images/gin-seagers-1-l-pmg-atacadista.jpg' },
  { id: 178, name: 'GIN TANQUERAY 750 ML', category: 'Bebidas', price: 103.07, image: 'https://www.marquesvendaspmg.shop/images/gin-tanqueray-750-ml-pmg-atacadista.jpg' },
  { id: 179, name: 'GROSELHA CACHOEIRA 920 ML (CX 6 UN)', category: 'Bebidas', price: 77.91, image: 'https://www.marquesvendaspmg.shop/images/groselha-cachoeira-920-ml-cx-6-un-pmg-atacadista.jpg' },
  { id: 180, name: 'GUARANÁ ANTARCTICA LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 42.77, image: 'https://www.marquesvendaspmg.shop/images/guarana-antarctica-lata-350-ml-pct-12-lt-pmg-atacadista.jpg' },
  { id: 181, name: 'GUARANÁ ANTARCTICA MIÚDA PET 200 ML (PCT 12 UN)', category: 'Bebidas', price: 23.27, image: 'https://www.marquesvendaspmg.shop/images/guarana-antarctica-miuda-pet-200-ml-pct-12-un-pmg-atacadista.jpg' },
  { id: 182, name: 'GUARANÁ ANTARCTICA PEQUENO PET 1 L (PCT 6 UN)', category: 'Bebidas', price: 22.66, image: 'https://www.marquesvendaspmg.shop/images/guarana-antarctica-pequeno-pet-1-l-pct-6-un-pmg-atacadista.jpg' },
  { id: 183, name: 'GUARANÁ ANTARCTICA PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 59.12, image: 'https://www.marquesvendaspmg.shop/images/guarana-antarctica-pet-2-l-pct-6-un-pmg-atacadista.jpg' },
  { id: 184, name: 'GUARANÁ ANTARCTICA PET 600 ML (PCT 12 UN)', category: 'Bebidas', price: 58.43, image: 'https://www.marquesvendaspmg.shop/images/guarana-antarctica-pet-600-ml-pct-12-un-pmg-atacadista.jpg' },
  { id: 185, name: 'GUARANÁ ANTARCTICA SEM AÇÚCARES LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 59.86, image: 'https://www.marquesvendaspmg.shop/images/guarana-antarctica-sem-acucares-lata-350-ml-pct-12-lt-pmg-atacadista.jpg' },
  { id: 186, name: 'GUARANÁ ANTARCTICA SEM AÇÚCARES PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 59.12, image: 'https://www.marquesvendaspmg.shop/images/guarana-antarctica-sem-acucares-pet-2-l-pct-6-un-pmg-atacadista.jpg' },
  { id: 187, name: 'H2O LIMÃO SEM AÇÚCARES PET 1,5 L (PCT 6 UN)', category: 'Bebidas', price: 55.16, image: 'https://www.marquesvendaspmg.shop/images/h2o-limao-sem-acucares-pet-15-l-pct-6-un-pmg-atacadista.jpg' },
  { id: 188, name: 'H2O LIMÃO SEM AÇÚCARES PET 500 ML (PCT 12 UN)', category: 'Bebidas', price: 56.59, image: 'https://www.marquesvendaspmg.shop/images/h2o-limao-sem-acucares-pet-500-ml-pct-12-un-pmg-atacadista.jpg' },
  { id: 189, name: 'H2O LIMONETO SEM AÇÚCARES PET 1,5 L (PCT 6 UN)', category: 'Bebidas', price: 55.16, image: 'https://www.marquesvendaspmg.shop/images/h2o-limoneto-sem-acucares-pet-15-l-pct-6-un-pmg-atacadista.jpg' },
  { id: 190, name: 'H2O LIMONETO SEM AÇÚCARES PET 500 ML (PCT 12 UN)', category: 'Bebidas', price: 56.59, image: 'https://www.marquesvendaspmg.shop/images/h2o-limoneto-sem-acucares-pet-500-ml-pct-12-un-pmg-atacadista.jpg' },
  { id: 191, name: 'ISOTÔNICO GATORADE LARANJA 500 ML (PCT 6 UN)', category: 'Bebidas', price: 38.91, image: 'https://www.marquesvendaspmg.shop/images/isotonico-gatorade-laranja-500-ml-pct-6-un-pmg-atacadista.jpg' },
  { id: 192, name: 'ISOTÔNICO GATORADE LIMÃO 500 ML (PCT 6 UN)', category: 'Bebidas', price: 38.91, image: 'https://www.marquesvendaspmg.shop/images/isotonico-gatorade-limao-500-ml-pct-6-un-pmg-atacadista.jpg' },
  { id: 193, name: 'ISOTÔNICO GATORADE MORANGO COM MARACUJÁ 500 ML (PCT 6 UN)', category: 'Bebidas', price: 38.91, image: 'https://www.marquesvendaspmg.shop/images/isotonico-gatorade-morango-com-maracuja-500-ml-pct-6-un-pmg-atacadista.jpg' },
  { id: 194, name: 'ISOTÔNICO GATORADE TANGERINA 500 ML (PCT 6 UN)', category: 'Bebidas', price: 38.91, image: 'https://www.marquesvendaspmg.shop/images/isotonico-gatorade-tangerina-500-ml-pct-6-un-pmg-atacadista.jpg' },
  { id: 195, name: 'ISOTÔNICO GATORADE UVA 500 ML (PCT 6 UN)', category: 'Bebidas', price: 38.91, image: 'https://www.marquesvendaspmg.shop/images/isotonico-gatorade-uva-500-ml-pct-6-un-pmg-atacadista.jpg' },
  { id: 196, name: 'ITUBAÍNA TUTTI FRUTTI RETRÔ LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 40.77, image: 'https://www.marquesvendaspmg.shop/images/itubaina-tutti-frutti-retro-lata-350-ml-pct-12-lt-pmg-atacadista.jpg' },
  { id: 197, name: 'ITUBAÍNA TUTTI FRUTTI RETRÔ LONG NECK 355 ML (PCT 12 UN)', category: 'Bebidas', price: 41.83, image: 'https://www.marquesvendaspmg.shop/images/itubaina-tutti-frutti-retro-long-neck-355-ml-pct-12-un-pmg-atacadista.jpg' },
  { id: 198, name: 'LICOR 43 700 ML', category: 'Bebidas', price: 142.09, image: 'https://www.marquesvendaspmg.shop/images/licor-43-700-ml-pmg-atacadista.jpg' },
  { id: 199, name: 'LICOR 43 CHOCOLATE 700 ML', category: 'Bebidas', price: 177.92, image: 'https://www.marquesvendaspmg.shop/images/licor-43-chocolate-700-ml-pmg-atacadista.jpg' },
  { id: 201, name: 'LICOR AMARULA CREAM 750 ML', category: 'Bebidas', price: 107.98, image: 'https://www.marquesvendaspmg.shop/images/licor-amarula-cream-750-ml-pmg-atacadista.jpg' },
  { id: 202, name: 'LICOR BAILEYS 750 ML', category: 'Bebidas', price: 109.2, image: 'https://www.marquesvendaspmg.shop/images/licor-baileys-750-ml-pmg-atacadista.jpg' },
  { id: 203, name: 'LICOR COINTREAU 700 ML', category: 'Bebidas', price: 120.86, image: 'https://www.marquesvendaspmg.shop/images/licor-cointreau-700-ml-pmg-atacadista.jpg' },
  { id: 204, name: 'LICOR DRAMBUIE 750 ML', category: 'Bebidas', price: 102.24, image: 'https://www.marquesvendaspmg.shop/images/licor-drambuie-750-ml-pmg-atacadista.jpg' },
  { id: 205, name: 'LICOR JAGERMEISTER 700 ML', category: 'Bebidas', price: 114.11, image: 'https://www.marquesvendaspmg.shop/images/licor-jagermeister-700-ml-pmg-atacadista.jpg' },
  { id: 206, name: 'LICOR STOCK CREME DE CACAU 720 ML', category: 'Bebidas', price: 36.81, image: 'https://www.marquesvendaspmg.shop/images/licor-stock-creme-de-cacau-720-ml-pmg-atacadista.jpg' },
  { id: 207, name: 'LICOR STOCK CREME DE CASSIS 720 ML', category: 'Bebidas', price: 36.81, image: 'https://www.marquesvendaspmg.shop/images/licor-stock-creme-de-cassis-720-ml-pmg-atacadista.jpg' },
  { id: 208, name: 'LICOR STOCK CREME DE MENTA 720 ML', category: 'Bebidas', price: 36.81, image: 'https://www.marquesvendaspmg.shop/images/licor-stock-creme-de-menta-720-ml-pmg-atacadista.jpg' },
  { id: 209, name: 'LICOR STOCK CURAÇAU BLUE 720 ML', category: 'Bebidas', price: 36.81, image: 'https://www.marquesvendaspmg.shop/images/licor-stock-curacau-blue-720-ml-pmg-atacadista.jpg' },
  { id: 210, name: 'LICOR STOCK CURAÇAU FINO 720 ML', category: 'Bebidas', price: 36.81, image: 'https://www.marquesvendaspmg.shop/images/licor-stock-curacau-fino-720-ml-pmg-atacadista.jpg' },
  { id: 211, name: 'LICOR STOCK MARULA 720 ML', category: 'Bebidas', price: 55.22, image: 'https://www.marquesvendaspmg.shop/images/licor-stock-marula-720-ml-pmg-atacadista.jpg' },
  { id: 212, name: 'LICOR STOCK PÊSSEGO 720 ML', category: 'Bebidas', price: 36.81, image: 'https://www.marquesvendaspmg.shop/images/licor-stock-pessego-720-ml-pmg-atacadista.jpg' },
  { id: 213, name: 'PEPSI COLA LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 37.73, image: 'https://www.marquesvendaspmg.shop/images/pepsi-cola-lata-350-ml-pct-12-lt-pmg-atacadista.jpg' },
  { id: 214, name: 'PEPSI COLA PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 53.16, image: 'https://www.marquesvendaspmg.shop/images/pepsi-cola-pet-2-l-pct-6-un-pmg-atacadista.jpg' },
  { id: 215, name: 'REFRESCO ABACAXI CAMP 150 G (CX 12 PCT)', category: 'Bebidas', price: 79.24, image: 'https://www.marquesvendaspmg.shop/images/refresco-abacaxi-camp-150-g-cx-12-pct-pmg-atacadista.jpg' },
  { id: 216, name: 'REFRESCO ABACAXI QUALIMAX 1 KILO (CX 10 PCT)', category: 'Bebidas', price: 124.35, image: 'https://www.marquesvendaspmg.shop/images/refresco-abacaxi-qualimax-1-kilo-cx-10-pct-pmg-atacadista.jpg' },
  { id: 217, name: 'REFRESCO CAJU QUALIMAX 1 KILO (CX 10 PCT)', category: 'Bebidas', price: 124.35, image: 'https://www.marquesvendaspmg.shop/images/refresco-caju-qualimax-1-kilo-cx-10-pct-pmg-atacadista.jpg' },
  { id: 218, name: 'REFRESCO LARANJA CAMP 150 G (CX 12 PCT)', category: 'Bebidas', price: 79.24, image: 'https://www.marquesvendaspmg.shop/images/refresco-laranja-camp-150-g-cx-12-pct-pmg-atacadista.jpg' },
  { id: 219, name: 'REFRESCO LARANJA E ACEROLA QUALIMAX 1 KILO (CX 10 PCT)', category: 'Bebidas', price: 124.23, image: 'https://www.marquesvendaspmg.shop/images/refresco-laranja-e-acerola-qualimax-1-kilo-cx-10-pct-pmg-atacadista.jpg' },
  { id: 220, name: 'REFRESCO LARANJA QUALIMAX 1 KILO (CX 10 PCT)', category: 'Bebidas', price: 124.35, image: 'https://www.marquesvendaspmg.shop/images/refresco-laranja-qualimax-1-kilo-cx-10-pct-pmg-atacadista.jpg' },
  { id: 221, name: 'REFRESCO LIMÃO CAMP 150 G (CX 12 PCT)', category: 'Bebidas', price: 79.24, image: 'https://www.marquesvendaspmg.shop/images/refresco-limao-camp-150-g-cx-12-pct-pmg-atacadista.jpg' },
  { id: 222, name: 'REFRESCO LIMÃO QUALIMAX 1 KILO (CX 10 PCT)', category: 'Bebidas', price: 104.81, image: 'https://www.marquesvendaspmg.shop/images/refresco-limao-qualimax-1-kilo-cx-10-pct-pmg-atacadista.jpg' },
  { id: 223, name: 'REFRESCO MANGA CAMP 150 G (CX 12 PCT)', category: 'Bebidas', price: 79.24, image: 'https://www.marquesvendaspmg.shop/images/refresco-manga-camp-150-g-cx-12-pct-pmg-atacadista.jpg' },
  { id: 224, name: 'REFRESCO MANGA QUALIMAX 1 KILO (CX 10 PCT)', category: 'Bebidas', price: 124.35, image: 'https://www.marquesvendaspmg.shop/images/refresco-manga-qualimax-1-kilo-cx-10-pct-pmg-atacadista.jpg' },
  { id: 225, name: 'REFRESCO MARACUJA CAMP 150 G (CX 12 PCT)', category: 'Bebidas', price: 79.24, image: 'https://www.marquesvendaspmg.shop/images/refresco-maracuja-camp-150-g-cx-12-pct-pmg-atacadista.jpg' },
  { id: 226, name: 'REFRESCO MARACUJÁ QUALIMAX 1 KILO (CX 10 PCT)', category: 'Bebidas', price: 124.35, image: 'https://www.marquesvendaspmg.shop/images/refresco-maracuja-qualimax-1-kilo-cx-10-pct-pmg-atacadista.jpg' },
  { id: 227, name: 'REFRESCO MORANGO QUALIMAX 1 KILO (CX 10 PCT)', category: 'Bebidas', price: 124.35, image: 'https://www.marquesvendaspmg.shop/images/refresco-morango-qualimax-1-kilo-cx-10-pct-pmg-atacadista.jpg' },
  { id: 228, name: 'REFRESCO UVA QUALIMAX 1 KILO (CX 10 PCT)', category: 'Bebidas', price: 124.35, image: 'https://www.marquesvendaspmg.shop/images/refresco-uva-qualimax-1-kilo-cx-10-pct-pmg-atacadista.jpg' },
  { id: 229, name: 'RUM BACARDÍ BIG APPLE 980 ML', category: 'Bebidas', price: 35.58, image: 'https://www.marquesvendaspmg.shop/images/rum-bacardi-big-apple-980-ml-pmg-atacadista.jpg' },
  { id: 230, name: 'RUM BACARDÍ CARTA BLANCA SUPERIOR 980 ML', category: 'Bebidas', price: 37.42, image: 'https://www.marquesvendaspmg.shop/images/rum-bacardi-carta-blanca-superior-980-ml-pmg-atacadista.jpg' },
  { id: 231, name: 'RUM BACARDÍ CARTA ORO SUPERIOR 980 ML', category: 'Bebidas', price: 35.58, image: 'https://www.marquesvendaspmg.shop/images/rum-bacardi-carta-oro-superior-980-ml-pmg-atacadista.jpg' },
  { id: 232, name: 'RUM MONTILLA CARTA BRANCA 1 L', category: 'Bebidas', price: 26.01, image: 'https://www.marquesvendaspmg.shop/images/rum-montilla-carta-branca-1-l-pmg-atacadista.jpg' },
  { id: 233, name: 'RUM MONTILLA CARTA OURO 1 L', category: 'Bebidas', price: 26.01, image: 'https://www.marquesvendaspmg.shop/images/rum-montilla-carta-ouro-1-l-pmg-atacadista.jpg' },
  { id: 234, name: 'SAQUÊ SECO AZUMA KIRIN 600 ML', category: 'Bebidas', price: 16.3, image: 'https://www.marquesvendaspmg.shop/images/saque-seco-azuma-kirin-600-ml-pmg-atacadista.jpg' },
  { id: 235, name: 'SAQUÊ SECO DOURADO AZUMA KIRIN 740 ML', category: 'Bebidas', price: 33.66, image: 'https://www.marquesvendaspmg.shop/images/saque-seco-dourado-azuma-kirin-740-ml-pmg-atacadista.jpg' },
  { id: 236, name: 'SAQUÊ SECO DOURADO SAGAE 750 ML', category: 'Bebidas', price: 14.97, image: 'https://www.marquesvendaspmg.shop/images/saque-seco-dourado-sagae-750-ml-pmg-atacadista.jpg' },
  { id: 237, name: 'SAQUÊ SECO SENSHI 720 ML', category: 'Bebidas', price: 12.64, image: 'https://www.marquesvendaspmg.shop/images/saque-seco-senshi-720-ml-pmg-atacadista.jpg' },
  { id: 238, name: 'SAQUÊ SECO SOFT AZUMA KIRIN 740 ML', category: 'Bebidas', price: 25.89, image: 'https://www.marquesvendaspmg.shop/images/saque-seco-soft-azuma-kirin-740-ml-pmg-atacadista.jpg' },
  { id: 239, name: 'SCHWEPPES CITRUS LATA 350 ML (PCT 6 LT)', category: 'Bebidas', price: 22.78, image: 'https://www.marquesvendaspmg.shop/images/schweppes-citrus-lata-350-ml-pct-6-lt-pmg-atacadista.jpg' },
  { id: 240, name: 'SCHWEPPES CITRUS LEVE EM AÇÚCARES LATA 350 ML (PCT 6 LT)', category: 'Bebidas', price: 22.78, image: 'https://www.marquesvendaspmg.shop/images/schweppes-citrus-leve-em-acucares-lata-350-ml-pct-6-lt-pmg-atacadista.jpg' },
  { id: 241, name: 'SODA ANTARCTICA LIMONADA LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 39.68, image: 'https://www.marquesvendaspmg.shop/images/soda-antarctica-limonada-lata-350-ml-pct-12-lt-pmg-atacadista.jpg' },
  { id: 242, name: 'SODA ANTARCTICA LIMONADA PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 53.76, image: 'https://www.marquesvendaspmg.shop/images/soda-antarctica-limonada-pet-2-l-pct-6-un-pmg-atacadista.jpg' },
  { id: 243, name: 'SODA ANTARCTICA LIMONADA PET 600 ML (PCT 12 UN)', category: 'Bebidas', price: 55.63, image: 'https://www.marquesvendaspmg.shop/images/soda-antarctica-limonada-pet-600-ml-pct-12-un-pmg-atacadista.jpg' },
  { id: 244, name: 'SODA ANTARCTICA LIMONADA ZERO AÇÚCARES LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 39.34, image: 'https://www.marquesvendaspmg.shop/images/soda-antarctica-limonada-zero-acucares-lata-350-ml-pct-12-lt-pmg-atacadista.jpg' },
  { id: 245, name: 'SPRITE LATA 350 ML (PCT 6 UN)', category: 'Bebidas', price: 22.59, image: 'https://www.marquesvendaspmg.shop/images/sprite-lata-350-ml-pct-6-un-pmg-atacadista.jpg' },
  { id: 246, name: 'SPRITE LEMON FRESH PET 510 ML (PCT 12 UN)', category: 'Bebidas', price: 37.63, image: 'https://www.marquesvendaspmg.shop/images/sprite-lemon-fresh-pet-510-ml-pct-12-un-pmg-atacadista.jpg' },
  { id: 247, name: 'SPRITE PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 54.14, image: 'https://www.marquesvendaspmg.shop/images/sprite-pet-2-l-pct-6-un-pmg-atacadista.jpg' },
  { id: 248, name: 'STEINHAEGER BECOSA 980 ML', category: 'Bebidas', price: 32.46, image: 'https://www.marquesvendaspmg.shop/images/steinhaeger-becosa-980-ml-pmg-atacadista.jpg' },
  { id: 249, name: 'SUCO DE TOMATE RAIOLA 1 L', category: 'Bebidas', price: 28.26, image: 'https://www.marquesvendaspmg.shop/images/suco-de-tomate-raiola-1-l-pmg-atacadista.jpg' },
  { id: 250, name: 'SUCO DE TOMATE SUPERBOM 1 L', category: 'Bebidas', price: 22.54, image: 'https://www.marquesvendaspmg.shop/images/suco-de-tomate-superbom-1-l-pmg-atacadista.jpg' },
  { id: 251, name: 'SUCO DE UVA TINTO INTEGRAL TETRA PACK AURORA 1,5 L (CX 6 UN)', category: 'Bebidas', price: 122.62, image: 'https://www.marquesvendaspmg.shop/images/suco-de-uva-tinto-integral-tetra-pack-aurora-15-l-cx-6-un-pmg-atacadista.jpg' },
  { id: 252, name: 'SUCO DEL VALLE ABACAXI TETRA PACK 1 L (CX 6 UN)', category: 'Bebidas', price: 59.31, image: 'https://www.marquesvendaspmg.shop/images/suco-del-valle-abacaxi-tetra-pack-1-l-cx-6-un-pmg-atacadista.jpg' },
  { id: 253, name: 'SUCO DEL VALLE CAJU SEM ADIÇÃO DE AÇÚCAR TETRA PACK 1 L (CX 6 UN)', category: 'Bebidas', price: 51.13, image: 'https://www.marquesvendaspmg.shop/images/suco-del-valle-caju-sem-adicao-de-acucar-tetra-pack-1-l-cx-6-un-pmg-atacadista.jpg' },
  { id: 254, name: 'SUCO DEL VALLE GOIABA SEM ADIÇÃO DE AÇÚCAR LATA 290 ML (PCT 6 LT)', category: 'Bebidas', price: 23.65, image: 'https://www.marquesvendaspmg.shop/images/suco-del-valle-goiaba-sem-adicao-de-acucar-lata-290-ml-pct-6-lt-pmg-atacadista.jpg' },
  { id: 255, name: 'SUCO DEL VALLE LARANJA TETRA PACK 1 L (CX 6 UN)', category: 'Bebidas', price: 59.31, image: 'https://www.marquesvendaspmg.shop/images/suco-del-valle-laranja-tetra-pack-1-l-cx-6-un-pmg-atacadista.jpg' },
  { id: 256, name: 'SUCO DEL VALLE MANGA LATA 290 ML (PCT 6 LT)', category: 'Bebidas', price: 23.65, image: 'https://www.marquesvendaspmg.shop/images/suco-del-valle-manga-lata-290-ml-pct-6-lt-pmg-atacadista.jpg' },
  { id: 257, name: 'SUCO DEL VALLE MARACUJÁ LATA 290 ML (PCT 6 LT)', category: 'Bebidas', price: 23.65, image: 'https://www.marquesvendaspmg.shop/images/suco-del-valle-maracuja-lata-290-ml-pct-6-lt-pmg-atacadista.jpg' },
  { id: 258, name: 'SUCO DEL VALLE PÊSSEGO LATA 290 ML (PCT 6 LT)', category: 'Bebidas', price: 23.65, image: 'https://www.marquesvendaspmg.shop/images/suco-del-valle-pessego-lata-290-ml-pct-6-lt-pmg-atacadista.jpg' },
  { id: 259, name: 'SUCO DEL VALLE UVA LATA 290 ML (PCT 6 LT)', category: 'Bebidas', price: 23.65, image: 'https://www.marquesvendaspmg.shop/images/suco-del-valle-uva-lata-290-ml-pct-6-lt-pmg-atacadista.jpg' },
  { id: 260, name: 'SUCO DEL VALLE UVA TETRA PACK 1 L (CX 6 UN)', category: 'Bebidas', price: 59.31, image: 'https://www.marquesvendaspmg.shop/images/suco-del-valle-uva-tetra-pack-1-l-cx-6-un-pmg-atacadista.jpg' },
  { id: 261, name: 'SUCO GUARAVITON AÇAÍ 500 ML (PCT 12 UN)', category: 'Bebidas', price: 30.54, image: 'https://www.marquesvendaspmg.shop/images/suco-guaraviton-acai-500-ml-pct-12-un-pmg-atacadista.jpg' },
  { id: 262, name: 'SUCO MAGUARY ABACAXI 500 ML (PCT 12 UN)', category: 'Bebidas', price: 78.43, image: 'https://www.marquesvendaspmg.shop/images/suco-maguary-abacaxi-500-ml-pct-12-un-pmg-atacadista.jpg' },
  { id: 263, name: 'SUCO MAGUARY GOIABA 500 ML (PCT 12 UN)', category: 'Bebidas', price: 78.43, image: 'https://www.marquesvendaspmg.shop/images/suco-maguary-goiaba-500-ml-pct-12-un-pmg-atacadista.jpg' },
  { id: 265, name: 'SUCO MAGUARY LARANJA TETRA PACK 1 L (CX 12 UN)', category: 'Bebidas', price: 56.19, image: 'https://www.marquesvendaspmg.shop/images/suco-maguary-laranja-tetra-pack-1-l-cx-12-un-pmg-atacadista.jpg' },
  { id: 266, name: 'SUCO MAGUARY MANGA 500 ML (PCT 12 UN)', category: 'Bebidas', price: 78.43, image: 'https://www.marquesvendaspmg.shop/images/suco-maguary-manga-500-ml-pct-12-un-pmg-atacadista.jpg' },
  { id: 267, name: 'SUCO MAGUARY MARACUJÁ 500 ML (PCT 12 UN)', category: 'Bebidas', price: 87.04, image: 'https://www.marquesvendaspmg.shop/images/suco-maguary-maracuja-500-ml-pct-12-un-pmg-atacadista.jpg' },
  { id: 268, name: 'SUCO MAGUARY MARACUJÁ LATA 335 ML (PCT 6 LT)', category: 'Bebidas', price: 22.59, image: 'https://www.marquesvendaspmg.shop/images/suco-maguary-maracuja-lata-335-ml-pct-6-lt-pmg-atacadista.jpg' },
  { id: 269, name: 'SUCO MAGUARY MARACUJÁ TETRA PACK 1 L (CX 12 UN)', category: 'Bebidas', price: 56.19, image: 'https://www.marquesvendaspmg.shop/images/suco-maguary-maracuja-tetra-pack-1-l-cx-12-un-pmg-atacadista.jpg' },
  { id: 271, name: 'SUCO MAGUARY UVA 500 ML (PCT 12 UN)', category: 'Bebidas', price: 78.43, image: 'https://www.marquesvendaspmg.shop/images/suco-maguary-uva-500-ml-pct-12-un-pmg-atacadista.jpg' },
  { id: 273, name: 'SUCO MAGUARY UVA TETRA PACK 1 L (CX 12 UN)', category: 'Bebidas', price: 55.15, image: 'https://www.marquesvendaspmg.shop/images/suco-maguary-uva-tetra-pack-1-l-cx-12-un-pmg-atacadista.jpg' },
  { id: 274, name: 'SUCO PEQUENO MAGUARY MAÇÃ 200 ML (CX 27 UN)', category: 'Bebidas', price: 38.36, image: 'https://www.marquesvendaspmg.shop/images/suco-pequeno-maguary-maca-200-ml-cx-27-un-pmg-atacadista.jpg' },
  { id: 275, name: 'SUCO PEQUENO MAGUARY UVA 200 ML (CX 27 UN)', category: 'Bebidas', price: 37.67, image: 'https://www.marquesvendaspmg.shop/images/suco-pequeno-maguary-uva-200-ml-cx-27-un-pmg-atacadista.jpg' },
  { id: 276, name: 'SUKITA LARANJA LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 40.96, image: 'https://www.marquesvendaspmg.shop/images/sukita-laranja-lata-350-ml-pct-12-lt-pmg-atacadista.jpg' },
  { id: 277, name: 'SUKITA LARANJA PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 42.96, image: 'https://www.marquesvendaspmg.shop/images/sukita-laranja-pet-2-l-pct-6-un-pmg-atacadista.jpg' },
  { id: 278, name: 'SUKITA LIMÃO PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 42.19, image: 'https://www.marquesvendaspmg.shop/images/sukita-limao-pet-2-l-pct-6-un-pmg-atacadista.jpg' },
  { id: 279, name: 'SUKITA TUBAÍNA PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 41.95, image: 'https://www.marquesvendaspmg.shop/images/sukita-tubaina-pet-2-l-pct-6-un-pmg-atacadista.jpg' },
  { id: 280, name: 'TEQUILA JOSE CUERVO ESPECIAL PRATA 750 ML (CX 12 UN)', category: 'Bebidas', price: 103.07, image: 'https://www.marquesvendaspmg.shop/images/tequila-jose-cuervo-especial-prata-750-ml-cx-12-un-pmg-atacadista.jpg' },
  { id: 281, name: 'TEQUILA JOSE CUERVO ESPECIAL REPOSADO OURO 750 ML (CX 12 UN)', category: 'Bebidas', price: 103.07, image: 'https://www.marquesvendaspmg.shop/images/tequila-jose-cuervo-especial-reposado-ouro-750-ml-cx-12-un-pmg-atacadista.jpg' },
  { id: 282, name: 'TUBAÍNA CAMPOS TUTTI FRUTTI PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 31.03, image: 'https://www.marquesvendaspmg.shop/images/tubaina-campos-tutti-frutti-pet-2-l-pct-6-un-pmg-atacadista.jpg' },
  { id: 283, name: 'VINHO ARGENTINO TINTO MEIO SECO MALBEC RESERVADO CONCHA Y TORO 750 ML', category: 'Bebidas', price: 24.54, image: 'https://www.marquesvendaspmg.shop/images/vinho-argentino-tinto-meio-seco-malbec-reservado-concha-y-toro-750-ml-pmg-atacadista.jpg' },
  { id: 284, name: 'VINHO ARGENTINO TINTO SECO CABERNET SAUVIGNON BENJAMIN NIETO SENETINER 750 ML', category: 'Bebidas', price: 32.68, image: 'https://www.marquesvendaspmg.shop/images/vinho-argentino-tinto-seco-cabernet-sauvignon-benjamin-nieto-senetiner-750-ml-pmg-atacadista.jpg' },
  { id: 285, name: 'VINHO ARGENTINO TINTO SECO GATO NEGRO MALBEC SAN PEDRO 750 ML', category: 'Bebidas', price: 27.48, image: 'https://www.marquesvendaspmg.shop/images/vinho-argentino-tinto-seco-gato-negro-malbec-san-pedro-750-ml-pmg-atacadista.jpg' },
  { id: 286, name: 'VINHO CHILENO BRANCO SECO CHARDONNAY RESERVADO SANTA HELENA 750 ML', category: 'Bebidas', price: 28.22, image: 'https://www.marquesvendaspmg.shop/images/vinho-chileno-branco-seco-chardonnay-reservado-santa-helena-750-ml-pmg-atacadista.jpg' },
  { id: 287, name: 'VINHO CHILENO BRANCO SECO FINO SAUVIGNON BLANC CHILANO 750 ML', category: 'Bebidas', price: 20.91, image: 'https://www.marquesvendaspmg.shop/images/vinho-chileno-branco-seco-fino-sauvignon-blanc-chilano-750-ml-pmg-atacadista.jpg' },
  { id: 288, name: 'VINHO CHILENO BRANCO SECO SAUVIGNON BLANC RESERVADO SANTA HELENA 750 ML', category: 'Bebidas', price: 28.22, image: 'https://www.marquesvendaspmg.shop/images/vinho-chileno-branco-seco-sauvignon-blanc-reservado-santa-helena-750-ml-pmg-atacadista.jpg' },
  { id: 289, name: 'VINHO CHILENO TINTO MEIO SECO CABERNET SAUVIGNON MERLOT RESERVADO SANTA HELENA 750 ML', category: 'Bebidas', price: 28.22, image: 'https://www.marquesvendaspmg.shop/images/vinho-chileno-tinto-meio-seco-cabernet-sauvignon-merlot-reservado-santa-helena-750-ml-pmg-atacadista.jpg' },
  { id: 290, name: 'VINHO CHILENO TINTO MEIO SECO CABERNET SAUVIGNON RESERVADO CONCHA Y TORO 750 ML', category: 'Bebidas', price: 24.54, image: 'https://www.marquesvendaspmg.shop/images/vinho-chileno-tinto-meio-seco-cabernet-sauvignon-reservado-concha-y-toro-750-ml-pmg-atacadista.jpg' },
];

// FUNÇÃO CORRIGIDA: Converter preço para INTEIRO
function converterPrecoParaInteiro(preco) {
  return Math.round(preco * 100);
}

// FUNÇÃO CORRIGIDA: SKU igual ao exemplo (13 dígitos)
function gerarSKUExemplo(id) {
  return `000000000${id.toString().padStart(4, '0')}`; // 0000000000007, 0000000000008
}

// FUNÇÃO CORRIGIDA: Descrição SIMPLES como no exemplo
function gerarDescricaoSimples(nome) {
  return `Produto: ${nome}\nMarca: PMG Atacadista\nEntrega rápida para São Paulo, Sul de Minas Gerais e Sul do Rio de Janeiro.`;
}

// FUNÇÃO PRINCIPAL - SEGUINDO EXATAMENTE O EXEMPLO
async function criarTemplateExatoTikTok() {
  try {
    console.log('🚀 CRIANDO TEMPLATE EXATO DO TIKTOK...');
    
    if (!products || products.length === 0) {
      throw new Error('Nenhum produto encontrado.');
    }
    
    // LIMITAR A 300 PRODUTOS (limite do TikTok para novos vendedores)
    const produtosLimitados = products.slice(0, 300);
    console.log(`📦 ${produtosLimitados.length} produtos (limite de 300 para novos vendedores)`);
    
    // CABEÇALHO EXATO
    const header = [
      'Categoria', 'Marca', 'Nome do produto', 'Descrição do produto', 
      'Imagem principal do produto', 'Imagem do produto 2', 'Imagem do produto 3', 
      'Imagem do produto 4', 'Imagem do produto 5', 'Imagem do produto 6', 
      'Imagem do produto 7', 'Imagem do produto 8', 'Imagem do produto 9',
      'Tipo de código identificador', 'Código identificador', 'Nome da variação principal',
      'Valor da variação principal', 'Imagem principal da variação 1', 'Nome da variação secundária',
      'Valor da variação secundária', 'Peso do pacote(g)', 'Comprimento do pacote(cm)', 
      'Largura do pacote(cm)', 'Altura do pacote(cm)', 'Opções de entrega', 
      'Preço de varejo (moeda local)', 'Quantidade', 'SKU do vendedor', 
      'Quantidade mínima de vendas', 'Tabela de medidas', 'Número de Registro do INMETRO'
    ];
    
    const templateData = [header];
    
    console.log('🔄 PROCESSANDO PRODUTOS NO FORMATO EXATO...');
    
    produtosLimitados.forEach((produto, index) => {
      const linha = new Array(header.length).fill('');
      
      // CATEGORIA - usar uma que existe (baseado no produto)
      if (produto.name.includes('AVENTAL')) {
        linha[0] = 'Suprimentos para cuidados domésticos/Aventais';
      } else if (produto.name.includes('BANDEJA') || produto.name.includes('APLICADOR')) {
        linha[0] = 'Suprimentos para cuidados domésticos/Utensílios de banheiro';
      } else {
        linha[0] = 'Organizadores domésticos/Caixas e recipientes de armazenamento';
      }
      
      // MARCA - deixar vazio (como no exemplo quando não tem marca específica)
      linha[1] = '';
      
      // NOME DO PRODUTO
      linha[2] = produto.name;
      
      // DESCRIÇÃO SIMPLES
      linha[3] = gerarDescricaoSimples(produto.name);
      
      // IMAGEM PRINCIPAL
      linha[4] = produto.image;
      
      // IMAGENS 2-9 - deixar vazias (como no exemplo quando só tem uma imagem)
      // linha[5] a linha[12] já estão vazias
      
      // TIPO DE CÓDIGO IDENTIFICADOR - GTIN (1) para todos
      linha[13] = 'GTIN (1)';
      
      // CÓDIGO IDENTIFICADOR - 000000000000 para todos
      linha[14] = '000000000000';
      
      // NOME DA VARIAÇÃO PRINCIPAL - deixar vazio (sem variações)
      // linha[15] já está vazia
      
      // VALOR DA VARIAÇÃO PRINCIPAL - deixar vazio
      // linha[16] já está vazia
      
      // IMAGEM PRINCIPAL DA VARIAÇÃO 1 - deixar vazio
      // linha[17] já está vazia
      
      // NOME DA VARIAÇÃO SECUNDÁRIA - deixar vazio
      // linha[18] já está vazia
      
      // VALOR DA VARIAÇÃO SECUNDÁRIA - deixar vazio
      // linha[19] já está vazia
      
      // PESO DO PACOTE - usar peso realista
      if (produto.name.includes('AVENTAL')) {
        linha[20] = 300;
      } else if (produto.name.includes('APLICADOR')) {
        linha[20] = 150;
      } else if (produto.name.includes('BANDEJA')) {
        linha[20] = 600;
      } else {
        linha[20] = 400;
      }
      
      // DIMENSÕES - usar dimensões realistas
      if (produto.name.includes('AVENTAL')) {
        linha[21] = 40; // Comprimento
        linha[22] = 30; // Largura  
        linha[23] = 2;  // Altura
      } else if (produto.name.includes('APLICADOR')) {
        linha[21] = 15;
        linha[22] = 8;
        linha[23] = 8;
      } else if (produto.name.includes('BANDEJA')) {
        linha[21] = 25;
        linha[22] = 20;
        linha[23] = 5;
      } else {
        linha[21] = 20;
        linha[22] = 15;
        linha[23] = 10;
      }
      
      // OPÇÕES DE ENTREGA - texto exato do exemplo
      linha[24] = 'Padrão';
      
      // PREÇO DE VAREJO - em centavos (inteiro)
      linha[25] = converterPrecoParaInteiro(produto.price);
      
      // QUANTIDADE - 1000 como no exemplo
      linha[26] = 1000;
      
      // SKU DO VENDEDOR - 13 dígitos como no exemplo
      linha[27] = gerarSKUExemplo(produto.id);
      
      // QUANTIDADE MÍNIMA DE VENDAS - deixar vazio
      // linha[28] já está vazia
      
      // TABELA DE MEDIDAS - deixar vazio
      // linha[29] já está vazia
      
      // NÚMERO DE REGISTRO DO INMETRO - deixar vazio
      // linha[30] já está vazia
      
      templateData.push(linha);
      
      if ((index + 1) % 50 === 0) {
        console.log(`✅ ${index + 1}/${produtosLimitados.length} produtos processados`);
      }
    });
    
    // CRIAR WORKBOOK
    const workbook = XLSX.utils.book_new();
    const templateSheet = XLSX.utils.aoa_to_sheet(templateData);
    XLSX.utils.book_append_sheet(workbook, templateSheet, 'Template');
    
    // SALVAR
    const outputPath = path.join(__dirname, 'TIKTOK_EXATO_300_PRODUTOS.xlsx');
    XLSX.writeFile(workbook, outputPath);
    
    console.log('🎉 ARQUIVO CRIADO NO FORMATO EXATO DO TIKTOK!');
    console.log(`📊 ${produtosLimitados.length} produtos (limite de 300)`);
    console.log(`💾 Arquivo: ${outputPath}`);
    
    // MOSTRAR EXEMPLOS DE COMO FICOU
    console.log('\n📋 EXEMPLOS DO FORMATO APLICADO:');
    if (produtosLimitados.length > 0) {
      const produto = produtosLimitados[0];
      console.log(`   Nome: ${produto.name}`);
      console.log(`   Preço: ${produto.price} → ${converterPrecoParaInteiro(produto.price)}`);
      console.log(`   SKU: ${gerarSKUExemplo(produto.id)}`);
      console.log(`   GTIN: 000000000000`);
      console.log(`   Entrega: Padrão`);
      console.log(`   Quantidade: 1000`);
    }
    
    console.log('\n🔧 PADRÃO APLICADO (igual exemplo TikTok):');
    console.log('   ✅ SKU: 0000000000007 (13 dígitos)');
    console.log('   ✅ GTIN: 000000000000 para todos');
    console.log('   ✅ Tipo GTIN: GTIN (1) para todos');
    console.log('   ✅ Entrega: "Padrão"');
    console.log('   ✅ Quantidade: 1000');
    console.log('   ✅ Preço: em centavos (inteiro)');
    console.log('   ✅ Limite: 300 produtos (para novos vendedores)');
    
    console.log('\n🚀 AGORA ESTÁ IDÊNTICO AO EXEMPLO DELES!');
    
  } catch (error) {
    console.error('❌ ERRO:', error.message);
  }
}

// EXECUTAR
criarTemplateExatoTikTok();