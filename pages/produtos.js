import React, { useState, useEffect, useRef } from 'react';
import Cart from './Cart';
import { supabase } from '../lib/supabaseClient';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Head from 'next/head';
import useTrackUser from '../hook/useTrackUser';
import WithdrawalModal from '../components/WithdrawalModal';
import { useProdutoValidade } from '../hook/useProdutoValidade';
import keywordsMap from '../public/keywords.json';
import pesosMap from '../public/pesos.json';
import VerificadorCEP from '../components/VerificadorCEP'
import { getUserIPCached, registrarAcesso } from '../lib/getUserIP';
import marcasMap from '../public/marcas.json';   // 👈 NOVA LINHA
import descricoesMap from '../public/descricoes.json';   // 👈 NOVA LINHA
import { useEstoque } from '../hook/useEstoque';
import ImageModule from 'next/image';
const Image = ImageModule.default;

// ==============================================
// 🎁 CONFIGURAÇÃO DA CAMPANHA "COMPRE E GANHE"
// Super Campanha McCain – Dezembro 2026
// ==============================================

const CAMPANHA_MCCAIN = {
  ativa: false,
  nome: "McCain",
  ids: [
    1098, 1170, 1171, 1174, 1176, 1177, 1178, 1195, 1203,
    1204, 1208, 1213, 1215, 1895, 2158, 2162, 2164, 2423
  ],
  minimo: 5,
  icone: "🍟",
  mensagem: "🎉 Parabéns! Você ganhou 2% de desconto através da Super Campanha McCain!",
  mensagemWhatsApp: "Campanha aplicada: McCain (2% de desconto)"
};

const CAMPANHA_COMPRE_E_GANHE = {
  ativa: CAMPANHA_MCCAIN.ativa,
  marcas: {
    mccain: {
      nome: CAMPANHA_MCCAIN.nome,
      ids: CAMPANHA_MCCAIN.ids,
      minimo: CAMPANHA_MCCAIN.minimo,
      icone: CAMPANHA_MCCAIN.icone,
      ativa: CAMPANHA_MCCAIN.ativa
    }
  },
  desconto: 2,
  mensagem: "🎉 Parabéns! Você ganhou 2% de desconto através da Super Campanha McCain!",
  mensagemWhatsApp: "Campanha aplicada: McCain (2% de desconto)"
};

const PRODUTOS_CAMPANHA = [...CAMPANHA_MCCAIN.ids];

// ========== CONFIGURAÇÃO DA OFERTA RELÂMPAGO ========== //
const OFERTA_RELAMPAGO = {
  ativa: false,
  
  ids: [746, 765, 752, 877],
  
  duracao_horas: 3,
  
  // ⭐ É AQUI QUE VOCÊ MUDA O HORÁRIO!
  data_inicio: '2026-07-22T13:00:00Z', // <--- MUDE AQUI!
  
  mensagem: '⚡ Aproveite os preços especiais por tempo limitado!',
  mensagem_encerrada: '⏰ Oferta encerrada! Fique de olho na próxima.'
};

// ========== LISTA DE IDs PARA FILTRAR ==========
const PRODUTOS_OFERTA = OFERTA_RELAMPAGO.ids;

// ========== CALCULA DATA DE FIM ==========
const calcularDataFim = () => {
  if (!OFERTA_RELAMPAGO.ativa) return null;
  const inicio = new Date(OFERTA_RELAMPAGO.data_inicio);
  const fim = new Date(inicio.getTime() + (OFERTA_RELAMPAGO.duracao_horas * 60 * 60 * 1000));
  return fim.toISOString();
};
const DATA_FIM_OFERTA = calcularDataFim();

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

// CONFIGURAÇÃO DAS PALAVRAS-CHAVE POR CATEGORIA
const categoryKeywords = {
  // BEBIDAS
  'ÁGUA MINERAL': 'água mineral, água sem gás, água com gás, água potável, bebida hidratação',
  'REFRIGERANTE': 'refrigerante, coca cola, pepsi, guaraná, fanta, sprite, bebida gaseificada',
  'CERVEJA': 'cerveja, skol, brahma, antarctica, heineken, bebida alcoólica, lata cerveja',
  'SUCO': 'suco, suco natural, suco integral, suco concentrado, bebida fruta, néctar',
  'ENERGÉTICO': 'energético, red bull, monster, burn, tnt, bebida energia',
  'VINHO NACIONAL': 'vinho, vinho tinto, vinho branco, vinho seco, vinho suave, bebida uva',
  'WHISKY': 'whisky, johnnie walker, jack daniels, ballantines, bebida destilada',
  
  // CARNES
  'CARNE BOVINA': 'carne bovina, picanha, alcatra, contrafilé, maminha, carne churrasco',
  'FRANGO': 'frango, frango inteiro, frango cortado, frango congelado, carne ave',
  'LINGUIÇA': 'linguiça, linguiça toscana, linguiça calabresa, linguiça frango, embutido',
  'PRESUNTO': 'presunto, presunto cozido, presunto defumado, fiambre, frios',
  'QUEIJO': 'queijo, mussarela, prato, minas, parmesão, queijo derretido, laticínio',
  
  // MERCEARIA
  'ARROZ': 'arroz, arroz branco, arroz integral, arroz parboilizado, arroz tipo 1',
  'FEIJÃO': 'feijão, feijão carioca, feijão preto, feijão branco, leguminosa',
  'ÓLEO': 'óleo, óleo soja, óleo girassol, óleo milho, azeite, gordura vegetal',
  'AÇÚCAR': 'açúcar, açúcar refinado, açúcar cristal, açúcar mascavo, adoçante',
  'FARINHA DE TRIGO': 'farinha, farinha trigo, farinha rosca, amido, fermento',
  'MACARRÃO': 'macarrão, espaguete, parafuso, penne, lasanha, massa italiana',
  
  // LIMPEZA
  'PRODUTO DE LIMPEZA': 'detergente, sabão, álcool, desinfetante, limpeza, higiene',
  
  // DESCARTÁVEIS
  'DESCARTÁVEL': 'prato descartável, copo descartável, talher descartável, papel filme',
  
  // E MUITAS OUTRAS...
  'BATATA CONGELADA': 'batata, batata frita, batata palha, batata palito, congelado',
  'CAFÉ': 'café, café torrado, café moído, café solúvel, bebida café'
};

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

// ⭐ CATEGORIAS
const categories = [
  'Acessórios', 'Bebidas', 'Conservas/Enlatados', 'Derivados de Ave', 
  'Derivados de Bovino', 'Derivados de Leite', 'Derivados de Suíno', 
  'Derivados de Vegetal', 'Derivados do Mar', 'Doces/Frutas', 
  'Farináceos', 'Higiene', 'Orientais', 'Panificação', 'Salgados', 
  '⏳ Ofertas da Semana 🚨'
];

// ⭐ SÓ ADICIONA A OFERTA RELÂMPAGO SE ESTIVER ATIVA
if (OFERTA_RELAMPAGO.ativa) {
  categories.unshift('⚡ Oferta Relâmpago');  // unshift = coloca no início
}

// ADICIONA A CATEGORIA DA CAMPANHA SOMENTE SE ESTIVER ATIVA
if (CAMPANHA_COMPRE_E_GANHE.ativa) {
  categories.push('🎁 Compre e Ganhe');
}

const products = [
  { id: 7, name: 'APLICADOR PARA REQUEIJÃO (CX 1 UN)', category: 'Acessórios', price: 783.51, image: 'https://www.marquesvendaspmg.shop/images/aplicador-para-requeijao-cx-1-un-pmg-atacadista.jpg', gtin: '17890000000373' },
  { id: 8, name: 'AVENTAL EMBORRACHADO BRANCO TAMANHO ÚNICO', category: 'Acessórios', price: 20.73, image: 'https://www.marquesvendaspmg.shop/images/avental-emborrachado-branco-tamanho-unico-pmg-atacadista.jpg', gtin: '0741559481239' },
  { id: 9, name: 'AVENTAL EMBORRACHADO PRETO TAMANHO ÚNICO', category: 'Acessórios', price: 20.73, image: 'https://www.marquesvendaspmg.shop/images/avental-emborrachado-preto-tamanho-unico-pmg-atacadista.jpg', gtin: '0741559481888' },
  { id: 10, name: 'AVENTAL TERGAL BRANCO TAMANHO ÚNICO', category: 'Acessórios', price: 23.52, image: 'https://www.marquesvendaspmg.shop/images/avental-tergal-branco-tamanho-unico-pmg-atacadista.jpg', gtin: '7898422416225' },
  { id: 11, name: 'BANDEJA PARA ESFIHA "22" 17 X 20 CM (PCT 100 UN)', category: 'Acessórios', price: 33.67, image: 'https://www.marquesvendaspmg.shop/images/bandeja-para-esfiha-22-17-x-20-cm-pct-100-un-pmg-atacadista.jpg', gtin: '7898638580482' },
  { id: 12, name: 'BANDEJA PARA ESFIHA "23" 20 X 24 CM (PCT 100 UN)', category: 'Acessórios', price: 47.05, image: 'https://www.marquesvendaspmg.shop/images/bandeja-para-esfiha-23-20-x-24-cm-pct-100-un-pmg-atacadista.jpg', gtin: '7898638580499' },
  { id: 13, name: 'BANDEJA PARA ESFIHA "25" 27 X 32 CM (PCT 100 UN)', category: 'Acessórios', price: 62.73, image: 'https://www.marquesvendaspmg.shop/images/bandeja-para-esfiha-25-27-x-32-cm-pct-100-un-pmg-atacadista.jpg', gtin: '7898638580505' },
  { id: 14, name: 'BANDEJA PARA ESFIHA "24" 21 X 27 CM (PCT 100 UN)', category: 'Acessórios', price: 94.25, image: 'https://www.marquesvendaspmg.shop/images/bandeja-para-esfiha-24-21-x-27-cm-pct-100-un-pmg-atacadista.jpg', gtin: '7898638580512' },
  { id: 15, name: 'BAÚ MOCHILA PRATA LAMINADO PARA PIZZA MIL ROTAS (UN)', category: 'Acessórios', price: 210.64, image: 'https://www.marquesvendaspmg.shop/images/bau-mochila-prata-laminado-para-pizza-mil-rotas-un-pmg-atacadista.jpg', gtin: '0741559481086' },
  { id: 16, name: 'BAÚ MOCHILA VERMELHO COMUM PARA PIZZA MIL ROTAS (UN)', category: 'Acessórios', price: 184.50, image: 'https://www.marquesvendaspmg.shop/images/bau-mochila-vermelho-comum-para-pizza-mil-rotas-un-pmg-atacadista.jpg', gtin: '0741559481048' },
  { id: 17, name: 'BAÚ MOCHILA VERMELHO LAMINADO COM BOLSÃO PARA PIZZA MIL ROTAS (UN)', category: 'Acessórios', price: 226.01, image: 'https://www.marquesvendaspmg.shop/images/bau-mochila-vermelho-laminado-com-bolsao-para-pizza-mil-rotas-un-pmg-atacadista.jpg', gtin: '0741559481208' },
  { id: 18, name: 'BONÉ BRIM BRANCO (UN)', category: 'Acessórios', price: 28.11, image: 'https://www.marquesvendaspmg.shop/images/bone-brim-branco-un-pmg-atacadista.jpg', gtin: '7898422413187' },
  { id: 19, name: 'BRIQUETE (SC 21 KILO)', category: 'Acessórios', price: 56.13, image: 'https://www.marquesvendaspmg.shop/images/briquete-sc-21-kilo-pmg-atacadista.jpg', gtin: '7890000001342' },
  { id: 20, name: 'CAIXA PARA PIZZA BRANCA ART PEL 25 CM (PCT 25 UN)', category: 'Acessórios', price: 46.89, image: 'https://www.marquesvendaspmg.shop/images/caixa-para-pizza-branca-25-cm-pct-25-un-pmg-atacadista.jpg', gtin: '7898638580574' },
  { id: 21, name: 'CAIXA PARA PIZZA BRANCA ART PEL 35 CM (PCT 25 UN)', category: 'Acessórios', price: 55.35, image: 'https://www.marquesvendaspmg.shop/images/caixa-para-pizza-branca-35-cm-pct-25-un-pmg-atacadista.jpg', gtin: '7898638580598' },
  { id: 22, name: 'CAIXA PARA PIZZA OITAVADA PORTO FELIZ 25 CM (PCT 25 UN)', category: 'Acessórios', price: 28.03, image: 'https://www.marquesvendaspmg.shop/images/caixa-para-pizza-oitavada-25-cm-pct-25-un-pmg-atacadista.jpg', gtin: '7898930176017' },
  { id: 23, name: 'CAIXA PARA PIZZA OITAVADA PORTO FELIZ 35 CM (PCT 25 UN)', category: 'Acessórios', price: 41.51, image: 'https://www.marquesvendaspmg.shop/images/caixa-para-pizza-oitavada-35-cm-pct-25-un-pmg-atacadista.jpg', gtin: '7896204649991' },
  { id: 24, name: 'CALÇA BRIM BRANCA (UN 44 / M)', category: 'Acessórios', price: 95.27, image: 'https://www.marquesvendaspmg.shop/images/calca-brim-branca-un-44-m-pmg-atacadista.jpg', gtin: '7898422416997' },
  { id: 25, name: 'CALÇA BRIM BRANCA (UN 46 / G)', category: 'Acessórios', price: 95.27, image: 'https://www.marquesvendaspmg.shop/images/calca-brim-branca-un-46-g-pmg-atacadista.jpg', gtin: '7898422419042' },
  { id: 26, name: 'CANUDO BIODEGRADÁVEL STRAWPLAST 500 UN', category: 'Acessórios', price: 0, image: 'https://www.marquesvendaspmg.shop/images/canudo-biodegradavel-strawplast-500-un-pmg-atacadista.jpg', gtin: '7898202614209' },
  { id: 27, name: 'COMANDA COMUM (PCT 20 x 50)', category: 'Acessórios', price: 48.43, image: 'https://www.marquesvendaspmg.shop/images/comanda-comum-pct-20-x-50-pmg-atacadista.jpg' },
  { id: 28, name: 'COMANDA COPIATIVA (PCT 20 x 50)', category: 'Acessórios', price: 50.74, image: 'https://www.marquesvendaspmg.shop/images/comanda-copiativa-pct-20-x-50-pmg-atacadista.jpg' },
  { id: 29, name: 'COPO DESCARTÁVEL MÉDIO 180 ML PCT 100 UN', category: 'Acessórios', price: 8.05, image: 'https://www.marquesvendaspmg.shop/images/copo-descartavel-medio-180-ml-pct-100-un-pmg-atacadista.jpg', gtin: '7897844391592' },
  { id: 30, name: 'COPO DESCARTÁVEL PEQUENO 50 ML PCT 100 UN', category: 'Acessórios', price: 4.39, image: 'https://www.marquesvendaspmg.shop/images/copo-descartavel-pequeno-50-ml-pct-100-un-pmg-atacadista.jpg', gtin: '7897147500172' },
  { id: 31, name: 'ENVELOPE PARA PIZZA 25 CM (FDO 250 UN)', category: 'Acessórios', price: 80.72, image: 'https://www.marquesvendaspmg.shop/images/envelope-para-pizza-25-cm-fdo-250-un-pmg-atacadista.jpg' },
  { id: 32, name: 'ENVELOPE PARA PIZZA 35 CM (FDO 250 UN)', category: 'Acessórios', price: 96.09, image: 'https://www.marquesvendaspmg.shop/images/envelope-para-pizza-35-cm-fdo-250-un-pmg-atacadista.jpg' },
  { id: 33, name: 'ETIQUETA LACRE (PCT 2 x 500)', category: 'Acessórios', price: 47.89, image: 'https://www.marquesvendaspmg.shop/images/etiqueta-lacre-pct-2-x-500-pmg-atacadista.jpg' },
  { id: 34, name: 'FÓSFORO QUELUZ (PCT 10 UN)', category: 'Acessórios', price: 4.12, image: 'https://www.marquesvendaspmg.shop/images/fosforo-queluz-pct-10-un-pmg-atacadista.jpg', gtin: '7896100900011' },
  { id: 35, name: 'GUARDANAPO DE PAPEL TV (PCT 2000 UN)', category: 'Acessórios', price: 24.59, image: 'https://www.marquesvendaspmg.shop/images/guardanapo-de-papel-tv-pct-2000-un-pmg-atacadista.jpg', gtin: '7898776560070' },
  { id: 36, name: 'PÁ DE ESFIHA (UN 90 X 22 CM)', category: 'Acessórios', price: 181.66, image: 'https://www.marquesvendaspmg.shop/images/pa-de-esfiha-un-90-x-22-cm-pmg-atacadista.jpg', gtin: '7898422416676' },
  { id: 37, name: 'PÁ DE FERRO (UN 35 CM)', category: 'Acessórios', price: 122.69, image: 'https://www.marquesvendaspmg.shop/images/pa-de-ferro-un-35-cm-pmg-atacadista.jpg', gtin: '7898422410292' },
  { id: 38, name: 'PÁ DE FERRO (UN 38 CM)', category: 'Acessórios', price: 148.98, image: 'https://www.marquesvendaspmg.shop/images/pa-de-ferro-un-38-cm-pmg-atacadista.jpg', gtin: '7898422415297' },
  { id: 39, name: 'PÁ DE MADEIRA (UN 35 CM)', category: 'Acessórios', price: 215.64, image: 'https://www.marquesvendaspmg.shop/images/pa-de-madeira-un-35-cm-pmg-atacadista.jpg', gtin: '7898422416935' },
  { id: 40, name: 'PÁ DE MADEIRA (UN 40 CM)', category: 'Acessórios', price: 215.64, image: 'https://www.marquesvendaspmg.shop/images/pa-de-madeira-un-40-cm-pmg-atacadista.jpg', gtin: '7898422414979' },
  { id: 41, name: 'PALITO SACHÊ BOM SABOR (CX 2000 UN)', category: 'Acessórios', price: 34.30, image: 'https://www.marquesvendaspmg.shop/images/palito-sache-bom-sabor-cx-2000-un-pmg-atacadista.jpg', gtin: '7896804600040' },
  { id: 42, name: 'SUPORTE TRIPÉ INJEQUALY (PCT 500 UN)', category: 'Acessórios', price: 28.50, image: 'https://www.marquesvendaspmg.shop/images/suporte-tripe-injequaly-pct-500-un-pmg-atacadista.jpg', gtin: '7898994165279' },
  { id: 43, name: 'TOUCA DE CABELO TNT (PCT 100 UN)', category: 'Acessórios', price: 19.98, image: 'https://www.marquesvendaspmg.shop/images/touca-de-cabelo-tnt-pct-100-un-pmg-atacadista.jpg', gtin: '7898530921062' },
  { id: 44, name: 'VARREDOR PARA FORNO (UN 40 CM)', category: 'Acessórios', price: 105.85, image: 'https://www.marquesvendaspmg.shop/images/varredor-para-forno-un-40-cm-pmg-atacadista.jpg', gtin: '7898422414559' },
  { id: 45, name: 'VASSOURINHA CABO PLÁSTICO (UN)', category: 'Acessórios', price: 12.95, image: 'https://www.marquesvendaspmg.shop/images/vassourinha-cabo-plastico-un-pmg-atacadista.jpg', gtin: '7898422411503' },
  { id: 46, name: 'ÁGUA DE COCO GRANDE COCO QUADRADO 1 L (CX 12 UN)', category: 'Bebidas', price: 97.54, image: 'https://www.marquesvendaspmg.shop/images/agua-de-coco-grande-coco-quadrado-1-l-cx-12-un-pmg-atacadista.jpg', gtin: '0751320388827' },
  { id: 48, name: 'ÁGUA DE COCO GRANDE SOCOCO 1 L (CX 12 UN)', category: 'Bebidas', price: 155.90, image: 'https://www.marquesvendaspmg.shop/images/agua-de-coco-grande-sococo-1-l-cx-12-un-pmg-atacadista.jpg', gtin: '7896004401409' },
  { id: 49, name: 'ÁGUA DE COCO MÉDIA SOCOCO 330 ML (CX 12 UN)', category: 'Bebidas', price: 77.02, image: 'https://www.marquesvendaspmg.shop/images/agua-de-coco-media-sococo-330-ml-cx-12-un-pmg-atacadista.jpg', gtin: '7896004401744' },
  { id: 50, name: 'ÁGUA DE COCO PEQUENA COCO QUADRADO 200 ML (CX 27 UN)', category: 'Bebidas', price: 53.30, image: 'https://www.marquesvendaspmg.shop/images/agua-de-coco-pequena-coco-quadrado-200-ml-cx-27-un-pmg-atacadista.jpg', gtin: '751320333650' },
  { id: 51, name: 'ÁGUA DE COCO PEQUENA SOCOCO 200 ML (CX 24 UN)', category: 'Bebidas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/agua-de-coco-pequena-sococo-200-ml-cx-24-un-pmg-atacadista.jpg', gtin: '7896004400358' },
  { id: 52, name: 'ÁGUA MINERAL BUONAVITA COM GÁS 510 ML (PCT 12 UN)', category: 'Bebidas', price: 22.16, image: 'https://www.marquesvendaspmg.shop/images/agua-mineral-buonavita-com-gas-510-ml-pct-12-un-pmg-atacadista.jpg', gtin: '7898641870648' },
  { id: 53, name: 'ÁGUA MINERAL BUONAVITA SEM GÁS 510 ML (PCT 12 UN)', category: 'Bebidas', price: 16.45, image: 'https://www.marquesvendaspmg.shop/images/agua-mineral-buonavita-sem-gas-510-ml-pct-12-un-pmg-atacadista.jpg', gtin: '7898641870228' },
  { id: 54, name: 'ÁGUA MINERAL CRYSTAL COM GÁS 1,5 L (PCT 6 UN)', category: 'Bebidas', price: 25.45, image: 'https://www.marquesvendaspmg.shop/images/agua-mineral-crystal-com-gas-15-l-pct-6-un-pmg-atacadista.jpg', gtin: '7894900531015' },
  { id: 55, name: 'ÁGUA MINERAL CRYSTAL COM GÁS 500 ML (PCT 12 UN)', category: 'Bebidas', price: 26.52, image: 'https://www.marquesvendaspmg.shop/images/agua-mineral-crystal-com-gas-500-ml-pct-12-un-pmg-atacadista.jpg', gtin: '7894900531008' },
  { id: 56, name: 'ÁGUA MINERAL CRYSTAL SEM GÁS 500 ML (PCT 12 UN)', category: 'Bebidas', price: 27.05, image: 'https://www.marquesvendaspmg.shop/images/agua-mineral-crystal-sem-gas-500-ml-pct-12-un-pmg-atacadista.jpg', gtin: '7894900530001' },
  { id: 57, name: 'ÁGUA MINERAL GRANDE BUONAVITA SEM GÁS 1,5 L (PCT 6 UN)', category: 'Bebidas', price: 16.79, image: 'https://www.marquesvendaspmg.shop/images/agua-mineral-grande-buonavita-sem-gas-15-l-pct-6-un-pmg-atacadista.jpg', gtin: '7898641870433' },
  { id: 58, name: 'ÁGUA MINERAL GRANDE CRYSTAL SEM GÁS 1,5 L (PCT 6 UN)', category: 'Bebidas', price: 23.75, image: 'https://www.marquesvendaspmg.shop/images/agua-mineral-grande-crystal-sem-gas-15-l-pct-6-un-pmg-atacadista.jpg', gtin: '7894900530032' },
  { id: 59, name: 'ÁGUA MINERAL SÃO LOURENÇO COM GÁS 300 ML (PCT 12 UN)', category: 'Bebidas', price: 27.98, image: 'https://www.marquesvendaspmg.shop/images/agua-mineral-sao-lourenco-com-gas-300-ml-pct-12-un-pmg-atacadista.jpg', gtin: '7896062801203' },
  { id: 60, name: 'ÁGUA MINERAL SÃO LOURENÇO SEM GÁS 300 ML (PCT 12 UN)', category: 'Bebidas', price: 23.99, image: 'https://www.marquesvendaspmg.shop/images/agua-mineral-sao-lourenco-sem-gas-300-ml-pct-12-un-pmg-atacadista.jpg', gtin: '7896062801227' },
  { id: 61, name: 'ÁGUA TÔNICA ANTARCTICA LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 49.70, image: 'https://www.marquesvendaspmg.shop/images/agua-tonica-antarctica-lata-350-ml-pct-12-lt-pmg-atacadista.jpg', gtin: '7891991002240' },
  { id: 62, name: 'ÁGUA TÔNICA ANTARCTICA ZERO AÇÚCARES LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 49.70, image: 'https://www.marquesvendaspmg.shop/images/agua-tonica-antarctica-zero-acucares-lata-350-ml-pct-12-lt-pmg-atacadista.jpg', gtin: '7891991000888' },
  { id: 63, name: 'ÁGUA TÔNICA SCHWEPPES LATA 350 ML (PCT 6 LT)', category: 'Bebidas', price: 21.34, image: 'https://www.marquesvendaspmg.shop/images/agua-tonica-schweppes-lata-350-ml-pct-6-lt-pmg-atacadista.jpg', gtin: '7894900300048' },
  { id: 64, name: 'AGUARDENTE DE CANA KARIRI 960 ML (CX 12 UN)', category: 'Bebidas', price: 211.41, image: 'https://www.marquesvendaspmg.shop/images/aguardente-de-cana-kariri-960-ml-pmg-atacadista.jpg', gtin: '7898967324009' },
  { id: 65, name: 'AGUARDENTE DE CANA PITÚ 965 ML (CX 12 UN', category: 'Bebidas', price: 142.99, image: 'https://www.marquesvendaspmg.shop/images/aguardente-de-cana-pitu-965-ml-pmg-atacadista.jpg', gtin: '7896607100174' },
  { id: 66, name: 'AGUARDENTE DE CANA PITÚ LATA 350 ML (PCT 12 UN)', category: 'Bebidas', price: 60.09, image: 'https://www.marquesvendaspmg.shop/images/aguardente-de-cana-pitu-lata-350-ml-pmg-atacadista.jpg', gtin: '7896607100044' },
  { id: 67, name: 'AGUARDENTE DE CANA YPIÓCA PRATA SEM PALHA 965 ML (CX 12 UN)', category: 'Bebidas', price: 246, image: 'https://www.marquesvendaspmg.shop/images/aguardente-de-cana-ypioca-prata-sem-palha-965-ml-pmg-atacadista.jpg', gtin: '7896383730152' },
  { id: 68, name: 'APERITIVO APEROL 750 ML (CX 6 UN)', category: 'Bebidas', price: 276.75, image: 'https://www.marquesvendaspmg.shop/images/aperitivo-aperol-750-ml-pmg-atacadista.jpg', gtin: '7891136057012' },
  { id: 69, name: 'APERITIVO BRASILBERG 920 ML (CX 6 UN)', category: 'Bebidas', price: 367.46, image: 'https://www.marquesvendaspmg.shop/images/aperitivo-brasilberg-920-ml-pmg-atacadista.jpg', gtin: '7896019302012' },
  { id: 70, name: 'APERITIVO CAMPARI 998 ML', category: 'Bebidas', price: 53.04, image: 'https://www.marquesvendaspmg.shop/images/aperitivo-campari-998-ml-pmg-atacadista.jpg', gtin: '7896010006315' },
  { id: 71, name: 'APERITIVO CATUABA SELVAGEM TRADICIONAL 900 ML (CX 12 UN)', category: 'Bebidas', price: 194.75, image: 'https://www.marquesvendaspmg.shop/images/aperitivo-catuaba-selvagem-tradicional-900-ml-pmg-atacadista.jpg', gtin: '7896336810740' },
  { id: 72, name: 'APERITIVO CINZANO VERMOUTH ROSSO 1 L', category: 'Bebidas', price: 38.43, image: 'https://www.marquesvendaspmg.shop/images/aperitivo-cinzano-vermouth-rosso-1-l-pmg-atacadista.jpg', gtin: '7791200200552' },
  { id: 73, name: 'APERITIVO CONTINI 900 ML', category: 'Bebidas', price: 30.75, image: 'https://www.marquesvendaspmg.shop/images/aperitivo-contini-900-ml-pmg-atacadista.jpg', gtin: '7896008112219' },
  { id: 74, name: 'APERITIVO CYNAR 900 ML (CX 12 UN)', category: 'Bebidas', price: 299.81, image: 'https://www.marquesvendaspmg.shop/images/aperitivo-cynar-900-ml-pmg-atacadista.jpg', gtin: '7891136065208' },
  { id: 75, name: 'APERITIVO FERNET FENETTI DUBAR 900 ML (CX 12 UN)', category: 'Bebidas', price: 285.67, image: 'https://www.marquesvendaspmg.shop/images/aperitivo-fernet-fenetti-dubar-900-ml-pmg-atacadista.jpg', gtin: '7891990000179' },
  { id: 76, name: 'APERITIVO JURUPINGA DINALLE 975 ML', category: 'Bebidas', price: 30.75, image: 'https://www.marquesvendaspmg.shop/images/aperitivo-jurupinga-dinalle-975-ml-pmg-atacadista.jpg', gtin: '7896356600161' },
  { id: 77, name: 'APERITIVO MALIBU 750 ML', category: 'Bebidas', price: 51.25, image: 'https://www.marquesvendaspmg.shop/images/aperitivo-malibu-750-ml-pmg-atacadista.jpg', gtin: '7891050004734' },
  { id: 78, name: 'APERITIVO MARTINI BIANCO SUAVE 750 ML', category: 'Bebidas', price: 29.47, image: 'https://www.marquesvendaspmg.shop/images/aperitivo-martini-bianco-suave-750-ml-pmg-atacadista.jpg', gtin: '7891125000074' },
  { id: 79, name: 'APERITIVO PARATUDO RAÍZES AMARGAS 900 ML (CX 12 UN)', category: 'Bebidas', price: 175.28, image: 'https://www.marquesvendaspmg.shop/images/aperitivo-paratudo-raizes-amargas-900-ml-pmg-atacadista.jpg', gtin: '7896685200063' },
  { id: 80, name: 'CACHAÇA 51 965 ML (CX 12 UN)', category: 'Bebidas', price: 160.16, image: 'https://www.marquesvendaspmg.shop/images/cachaca-51-965-ml-cx-12-un-pmg-atacadista.jpg', gtin: '7896002100014' },
  { id: 81, name: 'CACHAÇA BOAZINHA 600 ML', category: 'Bebidas', price: 41, image: 'https://www.marquesvendaspmg.shop/images/cachaca-boazinha-600-ml-pmg-atacadista.jpg', gtin: '7898010861024' },
  { id: 82, name: 'CACHAÇA BUSCA VIDA 670 ML', category: 'Bebidas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/cachaca-busca-vida-670-ml-pmg-atacadista.jpg' },
  { id: 83, name: 'CACHAÇA CHICO MINEIRO OURO 600 ML', category: 'Bebidas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/cachaca-chico-mineiro-ouro-600-ml-pmg-atacadista.jpg', gtin: '7898116760030' },
  { id: 84, name: 'CACHAÇA COROTE TRADICIONAL 500 ML (CX 12 UN)', category: 'Bebidas', price: 56.38, image: 'https://www.marquesvendaspmg.shop/images/cachaca-corote-tradicional-500-ml-cx-12-un-pmg-atacadista.jpg', gtin: '7896547500089' },
  { id: 85, name: 'CACHAÇA ESPÍRITO DE MINAS 700 ML', category: 'Bebidas', price: 108.72, image: 'https://www.marquesvendaspmg.shop/images/cachaca-espirito-de-minas-700-ml-pmg-atacadista.jpg', gtin: '7898255980337' },
  { id: 86, name: 'CACHAÇA SAGATIBA PURA 700 ML', category: 'Bebidas', price: 27.66, image: 'https://www.marquesvendaspmg.shop/images/cachaca-sagatiba-pura-700-ml-pmg-atacadista.jpg', gtin: '7896010000016' },
  { id: 87, name: 'CACHAÇA SÃO FRANCISCO 970 ML', category: 'Bebidas', price: 32.03, image: 'https://www.marquesvendaspmg.shop/images/cachaca-sao-francisco-970-ml-pmg-atacadista.jpg', gtin: '7891050001108' },
  { id: 88, name: 'CACHAÇA SELETA OURO 1 L', category: 'Bebidas', price: 53.18, image: 'https://www.marquesvendaspmg.shop/images/cachaca-seleta-ouro-1-l-pmg-atacadista.jpg', gtin: '7898010860164' },
  { id: 89, name: 'CACHAÇA TRADICIONAL SALINAS 600 ML', category: 'Bebidas', price: 43.94, image: 'https://www.marquesvendaspmg.shop/images/cachaca-tradicional-salinas-600-ml-pmg-atacadista.jpg', gtin: '7897877000034' },
  { id: 90, name: 'CACHAÇA TRÊS CORONÉIS 700 ML', category: 'Bebidas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/cachaca-tres-coroneis-700-ml-pmg-atacadista.jpg' },
  { id: 91, name: 'CACHAÇA VELHO BARREIRO 910 ML (CX 12 UN)', category: 'Bebidas', price: 185.78, image: 'https://www.marquesvendaspmg.shop/images/cachaca-velho-barreiro-910-ml-cx-12-un-pmg-atacadista.jpg', gtin: '7896050200124' },
  { id: 92, name: 'CACHAÇA YPIÓCA OURO COM PALHA 965 ML', category: 'Bebidas', price: 47.79, image: 'https://www.marquesvendaspmg.shop/images/cachaca-ypioca-ouro-com-palha-965-ml-pmg-atacadista.jpg', gtin: '7896383700704' },
  { id: 93, name: 'CACHAÇA YPIÓCA OURO SEM PALHA 965 ML (CX 12 UN)', category: 'Bebidas', price: 246, image: 'https://www.marquesvendaspmg.shop/images/cachaca-ypioca-ouro-sem-palha-965-ml-pmg-atacadista.jpg', gtin: '7896383700681' },
  { id: 94, name: 'CERVEJA AMSTEL PURO MALTE LATA 350 ML (CX 12 LT)', category: 'Bebidas', price: 52.50, image: 'https://www.marquesvendaspmg.shop/images/cerveja-amstel-puro-malte-lata-350-ml-cx-12-lt-pmg-atacadista.jpg', gtin: '7896045506941' },
  { id: 95, name: 'CERVEJA BADEN BADEN PILSEN CRISTAL 600 ML', category: 'Bebidas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/cerveja-baden-baden-pilsen-cristal-600-ml-pmg-atacadista.jpg', gtin: '7898230710102' },
  { id: 96, name: 'CERVEJA BRAHMA CHOPP PILSEN LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 49.87, image: 'https://www.marquesvendaspmg.shop/images/cerveja-brahma-chopp-pilsen-lata-350-ml-pct-12-lt-pmg-atacadista.jpg', gtin: '7891149100019' },
  { id: 97, name: 'CERVEJA BRAHMA DUPLO MALTE LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 53.29, image: 'https://www.marquesvendaspmg.shop/images/cerveja-brahma-duplo-malte-lata-350-ml-pct-12-lt-pmg-atacadista.jpg', gtin: '7891991294959' },
  { id: 98, name: 'CERVEJA BRAHMA MALZBIER LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 70.60, image: 'https://www.marquesvendaspmg.shop/images/cerveja-brahma-malzbier-lata-350-ml-pct-12-lt-pmg-atacadista.jpg', gtin: '7891149101528' },
  { id: 99, name: 'CERVEJA BUDWEISER LATA 350 ML (CX 12 LT)', category: 'Bebidas', price: 55.80, image: 'https://www.marquesvendaspmg.shop/images/cerveja-budweiser-lata-350-ml-cx-12-lt-pmg-atacadista.jpg', gtin: '7891991296342' },
  { id: 100, name: 'CERVEJA BUDWEISER LONG NECK 330 ML (PCT 24 UN)', category: 'Bebidas', price: 148.99, image: 'https://www.marquesvendaspmg.shop/images/cerveja-budweiser-long-neck-330-ml-pct-24-un-pmg-atacadista.jpg', gtin: '7891991014779' },
  { id: 101, name: 'CERVEJA CORONA LONG NECK 330 ML (CX 24 UN)', category: 'Bebidas', price: 198.55, image: 'https://www.marquesvendaspmg.shop/images/cerveja-corona-long-neck-330-ml-cx-24-un-pmg-atacadista.jpg', gtin: '7891149108718' },
  { id: 102, name: 'CERVEJA EISENBAHN PILSEN PURO MALTE LATA 350 ML (CX 12 LT)', category: 'Bebidas', price: 55.61, image: 'https://www.marquesvendaspmg.shop/images/cerveja-eisenbahn-pilsen-puro-malte-lata-350-ml-cx-12-lt-pmg-atacadista.jpg', gtin: '7898367983790' },
  { id: 103, name: 'CERVEJA HEINEKEN PURE MALT LAGER GARRAFA 600 ML (CX 12 UN)', category: 'Bebidas', price: 173.36, image: 'https://www.marquesvendaspmg.shop/images/cerveja-heineken-pure-malt-lager-garrafa-600-ml-cx-12-un-pmg-atacadista.jpg', gtin: '7896045502196' },
  { id: 104, name: 'CERVEJA HEINEKEN PURE MALT LAGER LATA 350 ML (CX 12 LT)', category: 'Bebidas', price: 78.61, image: 'https://www.marquesvendaspmg.shop/images/cerveja-heineken-pure-malt-lager-lata-350-ml-cx-12-lt-pmg-atacadista.jpg', gtin: '7896045506873' },
  { id: 105, name: 'CERVEJA HEINEKEN PURE MALT LAGER LONG NECK 330 ML (PCT 24 UN)', category: 'Bebidas', price: 175, image: 'https://www.marquesvendaspmg.shop/images/cerveja-heineken-pure-malt-lager-long-neck-330-ml-pct-24-un-pmg-atacadista.jpg', gtin: '7896045505371' },
  { id: 106, name: 'CERVEJA HEINEKEN ZERO ÁLCOOL 0.0 PURE MALT LAGER LATA 350 ML (CX 12 LT)', category: 'Bebidas', price: 76.26, image: 'https://www.marquesvendaspmg.shop/images/cerveja-heineken-zero-alcool-00-pure-malt-lager-lata-350-ml-cx-12-lt-pmg-atacadista.jpg', gtin: '7896045506927' },
  { id: 107, name: 'CERVEJA HEINEKEN ZERO ÁLCOOL 0.0 PURE MALT LAGER LONG NECK 330 ML (PCT 24 UN)', category: 'Bebidas', price: 184, image: 'https://www.marquesvendaspmg.shop/images/cerveja-heineken-zero-alcool-00-pure-malt-lager-long-neck-330-ml-pct-24-un-pmg-atacadista.jpg', gtin: '7896045506057' },
  { id: 108, name: 'CERVEJA IMPÉRIO PURO MALTE LATA 350 ML (CX 12 LT)', category: 'Bebidas', price: 42.93, image: 'https://www.marquesvendaspmg.shop/images/cerveja-imperio-puro-malte-lata-350-ml-cx-12-lt-pmg-atacadista.jpg', gtin: '7898915949209' },
  { id: 109, name: 'CERVEJA ITAIPAVA MALZBIER LONG NECK 330 ML (PCT 12 UN)', category: 'Bebidas', price: 70.16, image: 'https://www.marquesvendaspmg.shop/images/cerveja-itaipava-malzbier-long-neck-330-ml-pct-12-un-pmg-atacadista.jpg', gtin: '7897395000950' },
  { id: 110, name: 'CERVEJA ITAIPAVA PILSEN LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 45.28, image: 'https://www.marquesvendaspmg.shop/images/cerveja-itaipava-pilsen-lata-350-ml-pct-12-lt-pmg-atacadista.jpg', gtin: '7897395020132' },
  { id: 111, name: 'CERVEJA MÉDIA SKOL PILSEN LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 47.21, image: 'https://www.marquesvendaspmg.shop/images/cerveja-media-skol-pilsen-lata-350-ml-pct-12-lt-pmg-atacadista.jpg', gtin: '7891149100002' },
  { id: 112, name: 'CERVEJA ORIGINAL PILSEN GARRAFA 600 ML (CX 12 UN)', category: 'Bebidas', price: 140.10, image: 'https://www.marquesvendaspmg.shop/images/cerveja-original-pilsen-garrafa-600-ml-cx-12-un-pmg-atacadista.jpg', gtin: '7891991100830' },
  { id: 113, name: 'CERVEJA ORIGINAL PILSEN LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 67.15, image: 'https://www.marquesvendaspmg.shop/images/cerveja-original-pilsen-lata-350-ml-pct-12-lt-pmg-atacadista.jpg', gtin: '7891991016001' },
  { id: 114, name: 'CERVEJA PEQUENA BRAHMA DUPLO MALTE LATA 269 ML (CX 15 LT)', category: 'Bebidas', price: 55.06, image: 'https://www.marquesvendaspmg.shop/images/cerveja-pequena-brahma-duplo-malte-lata-269-ml-cx-15-lt-pmg-atacadista.jpg', gtin: '7891991295277' },
  { id: 115, name: 'CERVEJA PEQUENA BUDWEISER LATA 269 ML (CX 8 LT)', category: 'Bebidas', price: 31.56, image: 'https://www.marquesvendaspmg.shop/images/cerveja-pequena-budweiser-lata-269-ml-cx-8-lt-pmg-atacadista.jpg', gtin: '7891991012096' },
  { id: 116, name: 'CERVEJA PEQUENA HEINEKEN PURE MALT LAGER LATA 269 ML (CX 8 LT)', category: 'Bebidas', price: 39.27, image: 'https://www.marquesvendaspmg.shop/images/cerveja-pequena-heineken-pure-malt-lager-lata-269-ml-cx-8-lt-pmg-atacadista.jpg', gtin: '7896045506590' },
  { id: 118, name: 'CERVEJA PEQUENA ORIGINAL LATA 269 ML (CX 8 LT)', category: 'Bebidas', price: 33.68, image: 'https://www.marquesvendaspmg.shop/images/cerveja-pequena-original-lata-269-ml-cx-8-lt-pmg-atacadista.jpg', gtin: '7891991295093' },
  { id: 119, name: 'CERVEJA PEQUENA SKOL PILSEN LATA 269 ML (PCT 15 LT)', category: 'Bebidas', price: 50.51, image: 'https://www.marquesvendaspmg.shop/images/cerveja-pequena-skol-pilsen-lata-269-ml-pct-15-lt-pmg-atacadista.jpg', gtin: '7891149103119' },
  { id: 120, name: 'CERVEJA PETRA PURO MALTE LATA 350 ML (CX 12 LT)', category: 'Bebidas', price: 44.06, image: 'https://www.marquesvendaspmg.shop/images/cerveja-petra-puro-malte-lata-350-ml-cx-12-lt-pmg-atacadista.jpg', gtin: '7897395099336' },
  { id: 122, name: 'CERVEJA SPATEN MUNICH LONG NECK 330 ML (CX 12 UN)', category: 'Bebidas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/cerveja-spaten-munich-long-neck-330-ml-cx-24-un-pmg-atacadista.jpg', gtin: '7891991305457' },
  { id: 123, name: 'CERVEJA STELLA ARTOIS LONG NECK 330 ML (PCT 24 UN)', category: 'Bebidas', price: 174.60, image: 'https://www.marquesvendaspmg.shop/images/cerveja-stella-artois-long-neck-330-ml-pct-24-un-pmg-atacadista.jpg', gtin: '7891991015462' },
  { id: 124, name: 'CHÁ ICE TEA LEÃO PÊSSEGO 450 ML (PCT 6 UN)', category: 'Bebidas', price: 30.57, image: 'https://www.marquesvendaspmg.shop/images/cha-ice-tea-leao-pessego-450-ml-pct-6-un-pmg-atacadista.jpg', gtin: '7891098040893' },
  { id: 125, name: 'CHOPP DE VINHO DRAFT 600 ML (CX 6 UN)', category: 'Bebidas', price: 69.11, image: 'https://www.marquesvendaspmg.shop/images/chopp-de-vinho-draft-600-ml-cx-6-un-pmg-atacadista.jpg', gtin: '7896494207314' },
  { id: 126, name: 'COCA COLA LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 47.91, image: 'https://www.marquesvendaspmg.shop/images/coca-cola-lata-350-ml-pct-12-lt-pmg-atacadista.jpg', gtin: '7894900010015' },
  { id: 127, name: 'COCA COLA MÉDIA PET 1 L (PCT 6 UN)', category: 'Bebidas', price: 47.97, image: 'https://www.marquesvendaspmg.shop/images/coca-cola-media-pet-1-l-pct-6-un-pmg-atacadista.jpg', gtin: '7894900011715' },
  { id: 128, name: 'COCA COLA MIÚDA PET 200 ML (PCT 12 UN)', category: 'Bebidas', price: 31.11, image: 'https://www.marquesvendaspmg.shop/images/coca-cola-miuda-pet-200-ml-pct-12-un-pmg-atacadista.jpg', gtin: '7894900012217' },
  { id: 129, name: 'COCA COLA MIÚDA ZERO AÇÚCARES PET 200 ML (PCT 12 UN)', category: 'Bebidas', price: 30.26, image: 'https://www.marquesvendaspmg.shop/images/coca-cola-miuda-zero-acucares-pet-200-ml-pct-12-un-pmg-atacadista.jpg', gtin: '7894900702217' },
  { id: 130, name: 'COCA COLA PEQUENA PET 600 ML (PCT 12 UN)', category: 'Bebidas', price: 71, image: 'https://www.marquesvendaspmg.shop/images/coca-cola-pequena-pet-600-ml-pct-12-un-pmg-atacadista.jpg', gtin: '7894900011609' },
  { id: 131, name: 'COCA COLA PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 69.01, image: 'https://www.marquesvendaspmg.shop/images/coca-cola-pet-2-l-pct-6-un-pmg-atacadista.jpg', gtin: '7894900027013' },
  { id: 132, name: 'COCA COLA SEM AÇÚCAR LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 47.90, image: 'https://www.marquesvendaspmg.shop/images/coca-cola-sem-acucar-lata-350-ml-pct-12-lt-pmg-atacadista.jpg', gtin: '7894900700015' },
  { id: 133, name: 'COCA COLA SEM AÇÚCAR PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 71.59, image: 'https://www.marquesvendaspmg.shop/images/coca-cola-sem-acucar-pet-2-l-pct-6-un-pmg-atacadista.jpg', gtin: '7894900701517' },
  { id: 134, name: 'COCA COLA SEM AÇÚCAR PET 600 ML (PCT 12 UN)', category: 'Bebidas', price: 69.57, image: 'https://www.marquesvendaspmg.shop/images/coca-cola-sem-acucar-pet-600-ml-pct-12-un-pmg-atacadista.jpg', gtin: '7894900701609' },
  { id: 135, name: 'CONHAQUE DE ALCATRÃO SÃO JOÃO DA BARRA 900 ML (CX 12 UN)', category: 'Bebidas', price: 261.38, image: 'https://www.marquesvendaspmg.shop/images/conhaque-de-alcatrao-sao-joao-da-barra-900-ml-pmg-atacadista.jpg', gtin: '7896022610005' },
  { id: 136, name: 'CONHAQUE DOMECQ 1 L', category: 'Bebidas', price: 35.62, image: 'https://www.marquesvendaspmg.shop/images/conhaque-domecq-1-l-pmg-atacadista.jpg', gtin: '7896080001401' },
  { id: 137, name: 'CONHAQUE DREHER 900 ML (CX 12 UN)', category: 'Bebidas', price: 238.31, image: 'https://www.marquesvendaspmg.shop/images/conhaque-dreher-900-ml-pmg-atacadista.jpg', gtin: '7896010006360' },
  { id: 138, name: 'CONHAQUE FUNDADOR 750 ML', category: 'Bebidas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/conhaque-fundador-750-ml-pmg-atacadista.jpg', gtin: '8410162100302' },
  { id: 139, name: 'CONHAQUE PRESIDENTE 900 ML (CX 6 UN)', category: 'Bebidas', price: 86.10, image: 'https://www.marquesvendaspmg.shop/images/conhaque-presidente-900-ml-pmg-atacadista.jpg', gtin: '7896023080487' },
  { id: 140, name: 'COQUETEL CANELINHA DA ROCHA 900 ML (CX 12 UN)', category: 'Bebidas', price: 169.13, image: 'https://www.marquesvendaspmg.shop/images/coquetel-canelinha-da-rocha-900-ml-pmg-atacadista.jpg', gtin: '7896685200223' },
  { id: 141, name: 'COQUETEL DE VINHO NACIONAL TINTO SUAVE CANTINHO DO VALE 880 ML (CX 12 UN)', category: 'Bebidas', price: 65.50, image: 'https://www.marquesvendaspmg.shop/images/coquetel-de-vinho-nacional-tinto-suave-cantinho-do-vale-880-ml-cx-12-un-pmg-atacadista.jpg', gtin: '7896741609960' },
  { id: 142, name: 'COQUETEL DE VODKA LIMÃO COROTE 500 ML (CX 12 UN)', category: 'Bebidas', price: 53.81, image: 'https://www.marquesvendaspmg.shop/images/coquetel-de-vodka-limao-corote-500-ml-cx-12-un-pmg-atacadista.jpg', gtin: '7896547501178' },
  { id: 144, name: 'DOLLY GUARANÁ PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 33.21, image: 'https://www.marquesvendaspmg.shop/images/dolly-guarana-pet-2-l-pct-6-un-pmg-atacadista.jpg', gtin: '7896462300115' },
  { id: 145, name: 'DOLLY LARANJA PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 33.61, image: 'https://www.marquesvendaspmg.shop/images/dolly-laranja-pet-2-l-pct-6-un-pmg-atacadista.jpg', gtin: '7896462300122' },
  { id: 146, name: 'DOLLY LIMÃO PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 33.61, image: 'https://www.marquesvendaspmg.shop/images/dolly-limao-pet-2-l-pct-6-un-pmg-atacadista.jpg', gtin: '7896462300139' },
  { id: 147, name: 'DOLLY UVA PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 33.61, image: 'https://www.marquesvendaspmg.shop/images/dolly-uva-pet-2-l-pct-6-un-pmg-atacadista.jpg', gtin: '7896462300146' },
  { id: 148, name: 'ENERGÉTICO LONG ONE 2 L (PCT 6 UN)', category: 'Bebidas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/energetico-long-one-2-l-pct-6-un-pmg-atacadista.jpg', gtin: '7898221852804' },
  { id: 149, name: 'ENERGÉTICO MONSTER ENERGY 473 ML (PCT 6 UN)', category: 'Bebidas', price: 64.14, image: 'https://www.marquesvendaspmg.shop/images/energetico-monster-energy-473-ml-pct-6-un-pmg-atacadista.jpg', gtin: '0070847022503' },
  { id: 150, name: 'ENERGÉTICO MONSTER ENERGY ABSOLUTELY ZERO 473 ML (PCT 6 UN)', category: 'Bebidas', price: 66.48, image: 'https://www.marquesvendaspmg.shop/images/energetico-monster-energy-absolutely-zero-473-ml-pct-6-un-pmg-atacadista.jpg', gtin: '0070847022305' },
  { id: 151, name: 'ENERGÉTICO MONSTER ENERGY MANGO LOCO 473 ML (PCT 6 UN)', category: 'Bebidas', price: 66.48, image: 'https://www.marquesvendaspmg.shop/images/energetico-monster-energy-mango-loco-473-ml-pct-6-un-pmg-atacadista.jpg', gtin: '0070847033301' },
  { id: 152, name: 'ENERGÉTICO MONSTER ENERGY PACIFIC PUNCH 473 ML (PCT 6 UN)', category: 'Bebidas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/energetico-monster-energy-pacific-punch-473-ml-pct-6-un-pmg-atacadista.jpg', gtin: '1220000250031' },
  { id: 153, name: 'ENERGÉTICO MONSTER SEM AÇÚCAR ENERGY ULTRA 473 ML (PCT 6 UN)', category: 'Bebidas', price: 64.14, image: 'https://www.marquesvendaspmg.shop/images/energetico-monster-sem-acucar-energy-ultra-473-ml-pct-6-un-pmg-atacadista.jpg', gtin: '0070847022206' },
  { id: 155, name: 'ENERGÉTICO MONSTER SEM AÇÚCAR ENERGY ULTRA VIOLET 473 ML (PCT 6 UN)', category: 'Bebidas', price: 62.97, image: 'https://www.marquesvendaspmg.shop/images/energetico-monster-sem-acucar-energy-ultra-violet-473-ml-pct-6-un-pmg-atacadista.jpg', gtin: '0070847033929' },
  { id: 156, name: 'ENERGÉTICO RED BULL 250 ML (CX 24 LT)', category: 'Bebidas', price: 221.66, image: 'https://www.marquesvendaspmg.shop/images/energetico-red-bull-250-ml-cx-24-lt-pmg-atacadista.jpg', gtin: '9002490100445' },
  { id: 157, name: 'ENERGÉTICO RED BULL MELANCIA 250 ML (CX 24 LT)', category: 'Bebidas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/energetico-red-bull-melancia-250-ml-cx-24-lt-pmg-atacadista.jpg', gtin: '9002490248376' },
  { id: 158, name: 'ENERGÉTICO RED BULL SUGAR FREE 250 ML (CX 24 LT)', category: 'Bebidas', price: 221.66, image: 'https://www.marquesvendaspmg.shop/images/energetico-red-bull-sugar-free-250-ml-cx-24-lt-pmg-atacadista.jpg', gtin: '9002490250454' },
  { id: 160, name: 'ESPUMANTE BRANCO MOSCATEL SALTON 750 ML (CX 6 UN)', category: 'Bebidas', price: 176.81, image: 'https://www.marquesvendaspmg.shop/images/espumante-branco-moscatel-salton-750-ml-pmg-atacadista.jpg', gtin: '7896023082634' },
  { id: 161, name: 'ESPUMANTE BRANCO NATURAL BRUT SALTON 750 ML (CX 6 UN)', category: 'Bebidas', price: 181.94, image: 'https://www.marquesvendaspmg.shop/images/espumante-branco-natural-brut-salton-750-ml-pmg-atacadista.jpg', gtin: '7896023082993' },
  { id: 162, name: 'ESPUMANTE CHANDON BABY BRUT ROSÉ 187 ML', category: 'Bebidas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/espumante-chandon-baby-brut-rose-187-ml-pmg-atacadista.jpg', gtin: '7891083611442' },
  { id: 163, name: 'ESPUMANTE CHANDON BRUT ROSÉ 750 ML', category: 'Bebidas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/espumante-chandon-brut-rose-750-ml-pmg-atacadista.jpg' },
  { id: 164, name: 'ESPUMANTE CHANDON PASSION ON ICE ROSÉ MEIO DOCE 750 ML', category: 'Bebidas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/espumante-chandon-passion-on-ice-rose-meio-doce-750-ml-pmg-atacadista.jpg' },
  { id: 165, name: 'ESPUMANTE CHANDON RÉSERVE BRUT 750 ML (CX 6 UN)', category: 'Bebidas', price: 552.73, image: 'https://www.marquesvendaspmg.shop/images/espumante-chandon-reserve-brut-750-ml-pmg-atacadista.jpg', gtin: '7891083611138' },
  { id: 166, name: 'FANTA LARANJA LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 44.63, image: 'https://www.marquesvendaspmg.shop/images/fanta-laranja-lata-350-ml-pct-12-lt-pmg-atacadista.jpg', gtin: '7894900030013' },
  { id: 167, name: 'FANTA LARANJA PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 54.91, image: 'https://www.marquesvendaspmg.shop/images/fanta-laranja-pet-2-l-pct-6-un-pmg-atacadista.jpg', gtin: '7894900031515' },
  { id: 168, name: 'FANTA LARANJA PET 600 ML (PCT 12 UN)', category: 'Bebidas', price: 62.72, image: 'https://www.marquesvendaspmg.shop/images/fanta-laranja-pet-600-ml-pct-12-un-pmg-atacadista.jpg', gtin: '7894900031607' },
  { id: 169, name: 'FANTA UVA LATA 350 ML (PCT 6 UN)', category: 'Bebidas', price: 22.72, image: 'https://www.marquesvendaspmg.shop/images/fanta-uva-lata-350-ml-pct-6-un-pmg-atacadista.jpg', gtin: '7894900050011' },
  { id: 170, name: 'FANTA UVA PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 61.10, image: 'https://www.marquesvendaspmg.shop/images/fanta-uva-pet-2-l-pct-6-un-pmg-atacadista.jpg', gtin: '7894900051513' },
  { id: 171, name: 'GIN BEEFEATER 750 ML', category: 'Bebidas', price: 93.41, image: 'https://www.marquesvendaspmg.shop/images/gin-beefeater-750-ml-pmg-atacadista.jpg', gtin: '5000329002537' },
  { id: 172, name: 'GIN BOMBAY SAPPHIRE 750 ML', category: 'Bebidas', price: 96.03, image: 'https://www.marquesvendaspmg.shop/images/gin-bombay-sapphire-750-ml-pmg-atacadista.jpg', gtin: '5010677715003' },
  { id: 173, name: 'GIN GORDON´S 750 ML', category: 'Bebidas', price: 65.99, image: 'https://www.marquesvendaspmg.shop/images/gin-gordons-750-ml-pmg-atacadista.jpg', gtin: '5000289020701' },
  { id: 174, name: 'GIN LONDON DRY DUBAR 960 ML (CX 12 UN)', category: 'Bebidas', price: 261.38, image: 'https://www.marquesvendaspmg.shop/images/gin-london-dry-dubar-960-ml-pmg-atacadista.jpg', gtin: '7891990002654' },
  { id: 175, name: 'GIN ROCK´S 1 L (CX 6 UN)', category: 'Bebidas', price: 186.04, image: 'https://www.marquesvendaspmg.shop/images/gin-rocks-1-l-pmg-atacadista.jpg', gtin: '7896037916123' },
  { id: 176, name: 'GIN ROCK´S STRAWBERRY 1 L (CX 6 UN)', category: 'Bebidas', price: 184.50, image: 'https://www.marquesvendaspmg.shop/images/gin-rocks-strawberry-1-l-pmg-atacadista.jpg', gtin: '7896037918646' },
  { id: 177, name: 'GIN SEAGERS 1 L', category: 'Bebidas', price: 38.44, image: 'https://www.marquesvendaspmg.shop/images/gin-seagers-1-l-pmg-atacadista.jpg', gtin: '7891121154009' },
  { id: 178, name: 'GIN TANQUERAY 750 ML', category: 'Bebidas', price: 107.63, image: 'https://www.marquesvendaspmg.shop/images/gin-tanqueray-750-ml-pmg-atacadista.jpg', gtin: '5000291020706' },
  { id: 179, name: 'GROSELHA CACHOEIRA 920 ML (CX 6 UN)', category: 'Bebidas', price: 82.62, image: 'https://www.marquesvendaspmg.shop/images/groselha-cachoeira-920-ml-cx-6-un-pmg-atacadista.jpg' },
  { id: 180, name: 'GUARANÁ ANTARCTICA LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 42.99, image: 'https://www.marquesvendaspmg.shop/images/guarana-antarctica-lata-350-ml-pct-12-lt-pmg-atacadista.jpg', gtin: '7891991002189' },
  { id: 181, name: 'GUARANÁ ANTARCTICA MIÚDA PET 200 ML (PCT 12 UN)', category: 'Bebidas', price: 25.95, image: 'https://www.marquesvendaspmg.shop/images/guarana-antarctica-miuda-pet-200-ml-pct-12-un-pmg-atacadista.jpg', gtin: '7891991014908' },
  { id: 182, name: 'GUARANÁ ANTARCTICA PEQUENO PET 1 L (PCT 6 UN)', category: 'Bebidas', price: 26.68, image: 'https://www.marquesvendaspmg.shop/images/guarana-antarctica-pequeno-pet-1-l-pct-6-un-pmg-atacadista.jpg', gtin: '7891991015868' },
  { id: 183, name: 'GUARANÁ ANTARCTICA PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 59.20, image: 'https://www.marquesvendaspmg.shop/images/guarana-antarctica-pet-2-l-pct-6-un-pmg-atacadista.jpg', gtin: '7891991001342' },
  { id: 184, name: 'GUARANÁ ANTARCTICA PET 600 ML (PCT 12 UN)', category: 'Bebidas', price: 60.53, image: 'https://www.marquesvendaspmg.shop/images/guarana-antarctica-pet-600-ml-pct-12-un-pmg-atacadista.jpg', gtin: '7891991002646' },
  { id: 185, name: 'GUARANÁ ANTARCTICA SEM AÇÚCARES LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 42.99, image: 'https://www.marquesvendaspmg.shop/images/guarana-antarctica-sem-acucares-lata-350-ml-pct-12-lt-pmg-atacadista.jpg', gtin: '7891991002288' },
  { id: 186, name: 'GUARANÁ ANTARCTICA SEM AÇÚCARES PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 59.20, image: 'https://www.marquesvendaspmg.shop/images/guarana-antarctica-sem-acucares-pet-2-l-pct-6-un-pmg-atacadista.jpg', gtin: '7891991001373' },
  { id: 187, name: 'H2O LIMÃO SEM AÇÚCARES PET 1,5 L (PCT 6 UN)', category: 'Bebidas', price: 55.75, image: 'https://www.marquesvendaspmg.shop/images/h2o-limao-sem-acucares-pet-15-l-pct-6-un-pmg-atacadista.jpg', gtin: '7892840812416' },
  { id: 188, name: 'H2O LIMÃO SEM AÇÚCARES PET 500 ML (PCT 12 UN)', category: 'Bebidas', price: 58.04, image: 'https://www.marquesvendaspmg.shop/images/h2o-limao-sem-acucares-pet-500-ml-pct-12-un-pmg-atacadista.jpg', gtin: '7892840812423' },
  { id: 189, name: 'H2O LIMONETO SEM AÇÚCARES PET 1,5 L (PCT 6 UN)', category: 'Bebidas', price: 55.75, image: 'https://www.marquesvendaspmg.shop/images/h2o-limoneto-sem-acucares-pet-15-l-pct-6-un-pmg-atacadista.jpg', gtin: '7892840812874' },
  { id: 190, name: 'H2O LIMONETO SEM AÇÚCARES PET 500 ML (PCT 12 UN)', category: 'Bebidas', price: 58.04, image: 'https://www.marquesvendaspmg.shop/images/h2o-limoneto-sem-acucares-pet-500-ml-pct-12-un-pmg-atacadista.jpg', gtin: '7892840812850' },
  { id: 191, name: 'ISOTÔNICO GATORADE LARANJA 500 ML (PCT 6 UN)', category: 'Bebidas', price: 40.05, image: 'https://www.marquesvendaspmg.shop/images/isotonico-gatorade-laranja-500-ml-pct-6-un-pmg-atacadista.jpg', gtin: '7892840808020' },
  { id: 192, name: 'ISOTÔNICO GATORADE LIMÃO 500 ML (PCT 6 UN)', category: 'Bebidas', price: 40.05, image: 'https://www.marquesvendaspmg.shop/images/isotonico-gatorade-limao-500-ml-pct-6-un-pmg-atacadista.jpg', gtin: '7892840808037' },
  { id: 193, name: 'ISOTÔNICO GATORADE MORANGO COM MARACUJÁ 500 ML (PCT 6 UN)', category: 'Bebidas', price: 40.05, image: 'https://www.marquesvendaspmg.shop/images/isotonico-gatorade-morango-com-maracuja-500-ml-pct-6-un-pmg-atacadista.jpg', gtin: '7892840808174' },
  { id: 194, name: 'ISOTÔNICO GATORADE TANGERINA 500 ML (PCT 6 UN)', category: 'Bebidas', price: 40.05, image: 'https://www.marquesvendaspmg.shop/images/isotonico-gatorade-tangerina-500-ml-pct-6-un-pmg-atacadista.jpg', gtin: '7892840808044' },
  { id: 195, name: 'ISOTÔNICO GATORADE UVA 500 ML (PCT 6 UN)', category: 'Bebidas', price: 40.05, image: 'https://www.marquesvendaspmg.shop/images/isotonico-gatorade-uva-500-ml-pct-6-un-pmg-atacadista.jpg', gtin: '7892840808051' },
  { id: 196, name: 'ITUBAÍNA TUTTI FRUTTI RETRÔ LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 44.54, image: 'https://www.marquesvendaspmg.shop/images/itubaina-tutti-frutti-retro-lata-350-ml-pct-12-lt-pmg-atacadista.jpg', gtin: '7896052604975' },
  { id: 197, name: 'ITUBAÍNA TUTTI FRUTTI RETRÔ LONG NECK 355 ML (PCT 12 UN)', category: 'Bebidas', price: 45.18, image: 'https://www.marquesvendaspmg.shop/images/itubaina-tutti-frutti-retro-long-neck-355-ml-pct-12-un-pmg-atacadista.jpg', gtin: '7896052603497' },
  { id: 198, name: 'LICOR 43 700 ML', category: 'Bebidas', price: 148.37, image: 'https://www.marquesvendaspmg.shop/images/licor-43-700-ml-pmg-atacadista.jpg', gtin: '8410221110150' },
  { id: 199, name: 'LICOR 43 CHOCOLATE 700 ML', category: 'Bebidas', price: 185.78, image: 'https://www.marquesvendaspmg.shop/images/licor-43-chocolate-700-ml-pmg-atacadista.jpg', gtin: '8410221902915' },
  { id: 201, name: 'LICOR AMARULA CREAM 750 ML', category: 'Bebidas', price: 117.88, image: 'https://www.marquesvendaspmg.shop/images/licor-amarula-cream-750-ml-pmg-atacadista.jpg', gtin: '6001495062508' },
  { id: 202, name: 'LICOR BAILEYS 750 ML', category: 'Bebidas', price: 116.59, image: 'https://www.marquesvendaspmg.shop/images/licor-baileys-750-ml-pmg-atacadista.jpg', gtin: '5011013100132' },
  { id: 203, name: 'LICOR COINTREAU 700 ML', category: 'Bebidas', price: 126.21, image: 'https://www.marquesvendaspmg.shop/images/licor-cointreau-700-ml-pmg-atacadista.jpg', gtin: '3035542004206' },
  { id: 204, name: 'LICOR DRAMBUIE 750 ML', category: 'Bebidas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/licor-drambuie-750-ml-pmg-atacadista.jpg' },
  { id: 205, name: 'LICOR JAGERMEISTER 700 ML', category: 'Bebidas', price: 119.16, image: 'https://www.marquesvendaspmg.shop/images/licor-jagermeister-700-ml-pmg-atacadista.jpg', gtin: '4067700015044' },
  { id: 206, name: 'LICOR STOCK CREME DE CACAU 720 ML (CX 6 UN)', category: 'Bebidas', price: 230.63, image: 'https://www.marquesvendaspmg.shop/images/licor-stock-creme-de-cacau-720-ml-pmg-atacadista.jpg', gtin: '7891121203004' },
  { id: 207, name: 'LICOR STOCK CREME DE CASSIS 720 ML (CX 6 UN)', category: 'Bebidas', price: 230.63, image: 'https://www.marquesvendaspmg.shop/images/licor-stock-creme-de-cassis-720-ml-pmg-atacadista.jpg', gtin: '7891121219005' },
  { id: 208, name: 'LICOR STOCK CREME DE MENTA 720 ML (CX 6 UN)', category: 'Bebidas', price: 230.63, image: 'https://www.marquesvendaspmg.shop/images/licor-stock-creme-de-menta-720-ml-pmg-atacadista.jpg', gtin: '7891121208009' },
  { id: 209, name: 'LICOR STOCK CURAÇAU BLUE 720 ML (CX 6 UN)', category: 'Bebidas', price: 230.63, image: 'https://www.marquesvendaspmg.shop/images/licor-stock-curacau-blue-720-ml-pmg-atacadista.jpg', gtin: '7891121213003' },
  { id: 210, name: 'LICOR STOCK CURAÇAU FINO 720 ML (CX 6 UN)', category: 'Bebidas', price: 230.63, image: 'https://www.marquesvendaspmg.shop/images/licor-stock-curacau-fino-720-ml-pmg-atacadista.jpg', gtin: '7891121206005' },
  { id: 211, name: 'LICOR STOCK MARULA 720 ML (CX 6 UN)', category: 'Bebidas', price: 345.94, image: 'https://www.marquesvendaspmg.shop/images/licor-stock-marula-720-ml-pmg-atacadista.jpg', gtin: '7891121283006' },
  { id: 212, name: 'LICOR STOCK PÊSSEGO 720 ML (CX 6 UN)', category: 'Bebidas', price: 230.63, image: 'https://www.marquesvendaspmg.shop/images/licor-stock-pessego-720-ml-pmg-atacadista.jpg', gtin: '7891121209006' },
  { id: 213, name: 'PEPSI COLA LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 39.49, image: 'https://www.marquesvendaspmg.shop/images/pepsi-cola-lata-350-ml-pct-12-lt-pmg-atacadista.jpg', gtin: '7892840800628' },
  { id: 214, name: 'PEPSI COLA PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 56.26, image: 'https://www.marquesvendaspmg.shop/images/pepsi-cola-pet-2-l-pct-6-un-pmg-atacadista.jpg', gtin: '7892840800000' },
  { id: 216, name: 'REFRESCO ABACAXI QUALIMAX 1 KILO (CX 10 PCT)', category: 'Bebidas', price: 103.10, image: 'https://www.marquesvendaspmg.shop/images/refresco-abacaxi-qualimax-1-kilo-cx-10-pct-pmg-atacadista.jpg' },
  { id: 217, name: 'REFRESCO CAJU QUALIMAX 1 KILO (CX 10 PCT)', category: 'Bebidas', price: 103.10, image: 'https://www.marquesvendaspmg.shop/images/refresco-caju-qualimax-1-kilo-cx-10-pct-pmg-atacadista.jpg' },
  { id: 219, name: 'REFRESCO LARANJA E ACEROLA QUALIMAX 1 KILO (CX 10 PCT)', category: 'Bebidas', price: 103.10, image: 'https://www.marquesvendaspmg.shop/images/refresco-laranja-e-acerola-qualimax-1-kilo-cx-10-pct-pmg-atacadista.jpg' },
  { id: 220, name: 'REFRESCO LARANJA QUALIMAX 1 KILO (CX 10 PCT)', category: 'Bebidas', price: 103.10, image: 'https://www.marquesvendaspmg.shop/images/refresco-laranja-qualimax-1-kilo-cx-10-pct-pmg-atacadista.jpg' },
  { id: 222, name: 'REFRESCO LIMÃO QUALIMAX 1 KILO (CX 10 PCT)', category: 'Bebidas', price: 103.10, image: 'https://www.marquesvendaspmg.shop/images/refresco-limao-qualimax-1-kilo-cx-10-pct-pmg-atacadista.jpg', gtin: '7891122113036' },
  { id: 224, name: 'REFRESCO MANGA QUALIMAX 1 KILO (CX 10 PCT)', category: 'Bebidas', price: 103.10, image: 'https://www.marquesvendaspmg.shop/images/refresco-manga-qualimax-1-kilo-cx-10-pct-pmg-atacadista.jpg' },
  { id: 226, name: 'REFRESCO MARACUJÁ QUALIMAX 1 KILO (CX 10 PCT)', category: 'Bebidas', price: 103.10, image: 'https://www.marquesvendaspmg.shop/images/refresco-maracuja-qualimax-1-kilo-cx-10-pct-pmg-atacadista.jpg' },
  { id: 227, name: 'REFRESCO MORANGO QUALIMAX 1 KILO (CX 10 PCT)', category: 'Bebidas', price: 103.10, image: 'https://www.marquesvendaspmg.shop/images/refresco-morango-qualimax-1-kilo-cx-10-pct-pmg-atacadista.jpg' },
  { id: 228, name: 'REFRESCO UVA QUALIMAX 1 KILO (CX 10 PCT)', category: 'Bebidas', price: 103.10, image: 'https://www.marquesvendaspmg.shop/images/refresco-uva-qualimax-1-kilo-cx-10-pct-pmg-atacadista.jpg' },
  { id: 229, name: 'RUM BACARDÍ BIG APPLE 700 ML', category: 'Bebidas', price: 37.16, image: 'https://www.marquesvendaspmg.shop/images/rum-bacardi-big-apple-980-ml-pmg-atacadista.jpg', gtin: '7610113026878' },
  { id: 230, name: 'RUM BACARDÍ CARTA BLANCA SUPERIOR 980 ML', category: 'Bebidas', price: 39.08, image: 'https://www.marquesvendaspmg.shop/images/rum-bacardi-carta-blanca-superior-980-ml-pmg-atacadista.jpg', gtin: '7891125064038' },
  { id: 231, name: 'RUM BACARDÍ CARTA ORO SUPERIOR 980 ML', category: 'Bebidas', price: 38.44, image: 'https://www.marquesvendaspmg.shop/images/rum-bacardi-carta-oro-superior-980-ml-pmg-atacadista.jpg', gtin: '7891125064076' },
  { id: 232, name: 'RUM MONTILLA CARTA BRANCA 1 L (CX 12 UN)', category: 'Bebidas', price: 325.95, image: 'https://www.marquesvendaspmg.shop/images/rum-montilla-carta-branca-1-l-pmg-atacadista.jpg', gtin: '7891050004307' },
  { id: 233, name: 'RUM MONTILLA CARTA OURO 1 L (CX 12 UN)', category: 'Bebidas', price: 325.95, image: 'https://www.marquesvendaspmg.shop/images/rum-montilla-carta-ouro-1-l-pmg-atacadista.jpg', gtin: '7891050004208' },
  { id: 234, name: 'SAQUÊ SECO AZUMA KIRIN 600 ML (CX 12 UN)', category: 'Bebidas', price: 169.89, image: 'https://www.marquesvendaspmg.shop/images/saque-seco-azuma-kirin-600-ml-pmg-atacadista.jpg', gtin: '7896299101077' },
  { id: 235, name: 'SAQUÊ SECO DOURADO AZUMA KIRIN 740 ML (CX 12 UN)', category: 'Bebidas', price: 351.28, image: 'https://www.marquesvendaspmg.shop/images/saque-seco-dourado-azuma-kirin-740-ml-pmg-atacadista.jpg', gtin: '7896299101046' },
  { id: 236, name: 'SAQUÊ SECO DOURADO SAGAE 750 ML (CX 12 UN)', category: 'Bebidas', price: 196.80, image: 'https://www.marquesvendaspmg.shop/images/saque-seco-dourado-sagae-750-ml-pmg-atacadista.jpg', gtin: '7896321800893' },
  { id: 237, name: 'SAQUÊ SECO SENSHI 720 ML (CX 6 UN)', category: 'Bebidas', price: 89.18, image: 'https://www.marquesvendaspmg.shop/images/saque-seco-senshi-720-ml-pmg-atacadista.jpg', gtin: '7898339115709' },
  { id: 238, name: 'SAQUÊ SECO SOFT AZUMA KIRIN 740 ML (CX 12 UN)', category: 'Bebidas', price: 268.58, image: 'https://www.marquesvendaspmg.shop/images/saque-seco-soft-azuma-kirin-740-ml-pmg-atacadista.jpg', gtin: '7896299109721' },
  { id: 239, name: 'SCHWEPPES CITRUS LATA 350 ML (PCT 6 LT)', category: 'Bebidas', price: 26.26, image: 'https://www.marquesvendaspmg.shop/images/schweppes-citrus-lata-350-ml-pct-6-lt-pmg-atacadista.jpg', gtin: '7894900180510' },
  { id: 240, name: 'SCHWEPPES CITRUS LEVE EM AÇÚCARES LATA 350 ML (PCT 6 LT)', category: 'Bebidas', price: 26.38, image: 'https://www.marquesvendaspmg.shop/images/schweppes-citrus-leve-em-acucares-lata-350-ml-pct-6-lt-pmg-atacadista.jpg', gtin: '7894900320046' },
  { id: 241, name: 'SODA ANTARCTICA LIMONADA LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 40.26, image: 'https://www.marquesvendaspmg.shop/images/soda-antarctica-limonada-lata-350-ml-pct-12-lt-pmg-atacadista.jpg', gtin: '7891991002202' },
  { id: 242, name: 'SODA ANTARCTICA LIMONADA PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 56.31, image: 'https://www.marquesvendaspmg.shop/images/soda-antarctica-limonada-pet-2-l-pct-6-un-pmg-atacadista.jpg', gtin: '7891991001359' },
  { id: 243, name: 'SODA ANTARCTICA LIMONADA PET 600 ML (PCT 12 UN)', category: 'Bebidas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/soda-antarctica-limonada-pet-600-ml-pct-12-un-pmg-atacadista.jpg' },
  { id: 244, name: 'SODA ANTARCTICA LIMONADA ZERO AÇÚCARES LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 40.26, image: 'https://www.marquesvendaspmg.shop/images/soda-antarctica-limonada-zero-acucares-lata-350-ml-pct-12-lt-pmg-atacadista.jpg', gtin: '7891991000819' },
  { id: 245, name: 'SPRITE LATA 350 ML (PCT 6 UN)', category: 'Bebidas', price: 24.06, image: 'https://www.marquesvendaspmg.shop/images/sprite-lata-350-ml-pct-6-un-pmg-atacadista.jpg', gtin: '7894900681031' },
  { id: 246, name: 'SPRITE LEMON FRESH PET 510 ML (PCT 12 UN)', category: 'Bebidas', price: 40.78, image: 'https://www.marquesvendaspmg.shop/images/sprite-lemon-fresh-pet-510-ml-pct-12-un-pmg-atacadista.jpg', gtin: '7894900680508' },
  { id: 247, name: 'SPRITE PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 55.92, image: 'https://www.marquesvendaspmg.shop/images/sprite-pet-2-l-pct-6-un-pmg-atacadista.jpg', gtin: '7894900681000' },
  { id: 248, name: 'STEINHAEGER BECOSA 980 ML (CX 12 UN)', category: 'Bebidas', price: 306.22, image: 'https://www.marquesvendaspmg.shop/images/steinhaeger-becosa-980-ml-pmg-atacadista.jpg', gtin: '7898255980375' },
  { id: 249, name: 'SUCO DE TOMATE INTEGRAL RAIOLA 1 L ', category: 'Bebidas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/suco-de-tomate-raiola-1-l-pmg-atacadista.jpg' },
  { id: 250, name: 'SUCO DE TOMATE INTEGRAL SUPERBOM 1 L', category: 'Bebidas', price: 21.22, image: 'https://www.marquesvendaspmg.shop/images/suco-de-tomate-superbom-1-l-pmg-atacadista.jpg', gtin: '7896024870964' },
  { id: 251, name: 'SUCO DE UVA TINTO INTEGRAL TETRA PACK AURORA 1,5 L (CX 6 UN)', category: 'Bebidas', price: 125.39, image: 'https://www.marquesvendaspmg.shop/images/suco-de-uva-tinto-integral-tetra-pack-aurora-15-l-cx-6-un-pmg-atacadista.jpg', gtin: '7891141036170' },
  { id: 252, name: 'SUCO DEL VALLE ABACAXI TETRA PACK 1 L (CX 6 UN)', category: 'Bebidas', price: 64.44, image: 'https://www.marquesvendaspmg.shop/images/suco-del-valle-abacaxi-tetra-pack-1-l-cx-6-un-pmg-atacadista.jpg', gtin: '7898164662669' },
  { id: 253, name: 'SUCO DEL VALLE CAJU SEM ADIÇÃO DE AÇÚCAR TETRA PACK 1 L (CX 6 UN)', category: 'Bebidas', price: 62.63, image: 'https://www.marquesvendaspmg.shop/images/suco-del-valle-caju-sem-adicao-de-acucar-tetra-pack-1-l-cx-6-un-pmg-atacadista.jpg' },
  { id: 254, name: 'SUCO DEL VALLE GOIABA SEM ADIÇÃO DE AÇÚCAR LATA 290 ML (PCT 6 LT)', category: 'Bebidas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/suco-del-valle-goiaba-sem-adicao-de-acucar-lata-290-ml-pct-6-lt-pmg-atacadista.jpg', gtin: '7894900660265' },
  { id: 255, name: 'SUCO DEL VALLE LARANJA TETRA PACK 1 L (CX 6 UN)', category: 'Bebidas', price: 68.30, image: 'https://www.marquesvendaspmg.shop/images/suco-del-valle-laranja-tetra-pack-1-l-cx-6-un-pmg-atacadista.jpg', gtin: '7898341430111' },
  { id: 256, name: 'SUCO DEL VALLE MANGA LATA 290 ML (PCT 6 LT)', category: 'Bebidas', price: 25.85, image: 'https://www.marquesvendaspmg.shop/images/suco-del-valle-manga-lata-290-ml-pct-6-lt-pmg-atacadista.jpg', gtin: '7894900660401' },
  { id: 257, name: 'SUCO DEL VALLE MARACUJÁ LATA 290 ML (PCT 6 LT)', category: 'Bebidas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/suco-del-valle-maracuja-lata-290-ml-pct-6-lt-pmg-atacadista.jpg', gtin: '7894900660302' },
  { id: 258, name: 'SUCO DEL VALLE PÊSSEGO LATA 290 ML (PCT 6 LT)', category: 'Bebidas', price: 26.12, image: 'https://www.marquesvendaspmg.shop/images/suco-del-valle-pessego-lata-290-ml-pct-6-lt-pmg-atacadista.jpg', gtin: '7894900660319' },
  { id: 259, name: 'SUCO DEL VALLE UVA LATA 290 ML (PCT 6 LT)', category: 'Bebidas', price: 26.12, image: 'https://www.marquesvendaspmg.shop/images/suco-del-valle-uva-lata-290-ml-pct-6-lt-pmg-atacadista.jpg', gtin: '7894900660333' },
  { id: 260, name: 'SUCO DEL VALLE UVA TETRA PACK 1 L (CX 6 UN)', category: 'Bebidas', price: 67.96, image: 'https://www.marquesvendaspmg.shop/images/suco-del-valle-uva-tetra-pack-1-l-cx-6-un-pmg-atacadista.jpg', gtin: '7898341430098' },
  { id: 261, name: 'SUCO GUARAVITON AÇAÍ 500 ML (PCT 12 UN)', category: 'Bebidas', price: 33.58, image: 'https://www.marquesvendaspmg.shop/images/suco-guaraviton-acai-500-ml-pct-12-un-pmg-atacadista.jpg', gtin: '7896326100219' },
  { id: 262, name: 'SUCO MAGUARY ABACAXI 500 ML (PCT 12 UN)', category: 'Bebidas', price: 94.39, image: 'https://www.marquesvendaspmg.shop/images/suco-maguary-abacaxi-500-ml-pct-12-un-pmg-atacadista.jpg', gtin: '7896000557056' },
  { id: 263, name: 'SUCO MAGUARY GOIABA 500 ML (PCT 12 UN)', category: 'Bebidas', price: 94.39, image: 'https://www.marquesvendaspmg.shop/images/suco-maguary-goiaba-500-ml-pct-12-un-pmg-atacadista.jpg', gtin: '7896000559265' },
  { id: 265, name: 'SUCO MAGUARY LARANJA TETRA PACK 1 L (CX 12 UN)', category: 'Bebidas', price: 63.96, image: 'https://www.marquesvendaspmg.shop/images/suco-maguary-laranja-tetra-pack-1-l-cx-12-un-pmg-atacadista.jpg', gtin: '7896000530066' },
  { id: 266, name: 'SUCO MAGUARY MANGA 500 ML (PCT 12 UN)', category: 'Bebidas', price: 94.39, image: 'https://www.marquesvendaspmg.shop/images/suco-maguary-manga-500-ml-pct-12-un-pmg-atacadista.jpg', gtin: '7896000558381' },
  { id: 267, name: 'SUCO MAGUARY MARACUJÁ 500 ML (PCT 12 UN)', category: 'Bebidas', price: 127.92, image: 'https://www.marquesvendaspmg.shop/images/suco-maguary-maracuja-500-ml-pct-12-un-pmg-atacadista.jpg', gtin: '7896000555359' },
  { id: 268, name: 'SUCO MAGUARY MARACUJÁ LATA 335 ML (PCT 6 LT)', category: 'Bebidas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/suco-maguary-maracuja-lata-335-ml-pct-6-lt-pmg-atacadista.jpg' },
  { id: 269, name: 'SUCO MAGUARY MARACUJÁ TETRA PACK 1 L (CX 12 UN)', category: 'Bebidas', price: 60.82, image: 'https://www.marquesvendaspmg.shop/images/suco-maguary-maracuja-tetra-pack-1-l-cx-12-un-pmg-atacadista.jpg', gtin: '7896000530363' },
  { id: 271, name: 'SUCO MAGUARY UVA 500 ML (PCT 12 UN)', category: 'Bebidas', price: 85.81, image: 'https://www.marquesvendaspmg.shop/images/suco-maguary-uva-500-ml-pct-12-un-pmg-atacadista.jpg', gtin: '7896000556066' },
  { id: 273, name: 'SUCO MAGUARY UVA TETRA PACK 1 L (CX 12 UN)', category: 'Bebidas', price: 63.96, image: 'https://www.marquesvendaspmg.shop/images/suco-maguary-uva-tetra-pack-1-l-cx-12-un-pmg-atacadista.jpg', gtin: '7896000530325' },
  { id: 274, name: 'SUCO PEQUENO MAGUARY MAÇÃ 200 ML (CX 27 UN)', category: 'Bebidas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/suco-pequeno-maguary-maca-200-ml-cx-27-un-pmg-atacadista.jpg', gtin: '7896000594051' },
  { id: 275, name: 'SUCO PEQUENO MAGUARY UVA 200 ML (CX 27 UN)', category: 'Bebidas', price: 47.85, image: 'https://www.marquesvendaspmg.shop/images/suco-pequeno-maguary-uva-200-ml-cx-27-un-pmg-atacadista.jpg', gtin: '7896000594099' },
  { id: 276, name: 'SUKITA LARANJA LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/sukita-laranja-lata-350-ml-pct-12-lt-pmg-atacadista.jpg' },
  { id: 277, name: 'SUKITA LARANJA PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 44.19, image: 'https://www.marquesvendaspmg.shop/images/sukita-laranja-pet-2-l-pct-6-un-pmg-atacadista.jpg', gtin: '7891149440801' },
  { id: 278, name: 'SUKITA LIMÃO PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 44.19, image: 'https://www.marquesvendaspmg.shop/images/sukita-limao-pet-2-l-pct-6-un-pmg-atacadista.jpg', gtin: '7891991297172' },
  { id: 279, name: 'SUKITA TUBAÍNA PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 44.20, image: 'https://www.marquesvendaspmg.shop/images/sukita-tubaina-pet-2-l-pct-6-un-pmg-atacadista.jpg', gtin: '7891991300810' },
  { id: 280, name: 'TEQUILA JOSE CUERVO ESPECIAL PRATA 750 ML', category: 'Bebidas', price: 107.63, image: 'https://www.marquesvendaspmg.shop/images/tequila-jose-cuervo-especial-prata-750-ml-cx-12-un-pmg-atacadista.jpg', gtin: '7501035011335' },
  { id: 281, name: 'TEQUILA JOSE CUERVO ESPECIAL REPOSADO OURO 750 ML', category: 'Bebidas', price: 123, image: 'https://www.marquesvendaspmg.shop/images/tequila-jose-cuervo-especial-reposado-ouro-750-ml-cx-12-un-pmg-atacadista.jpg', gtin: '7501035011328' },
  { id: 282, name: 'TUBAÍNA CAMPOS TUTTI FRUTTI PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 30.24, image: 'https://www.marquesvendaspmg.shop/images/tubaina-campos-tutti-frutti-pet-2-l-pct-6-un-pmg-atacadista.jpg', gtin: '7898221855140' },
  { id: 283, name: 'VINHO ARGENTINO TINTO MEIO SECO MALBEC RESERVADO CONCHA Y TORO 750 ML (CX 12 UN)', category: 'Bebidas', price: 307.50, image: 'https://www.marquesvendaspmg.shop/images/vinho-argentino-tinto-meio-seco-malbec-reservado-concha-y-toro-750-ml-pmg-atacadista.jpg', gtin: '7798039590496' },
  { id: 284, name: 'VINHO ARGENTINO TINTO SECO CABERNET SAUVIGNON BENJAMIN NIETO SENETINER 750 ML (CX 6 UN)', category: 'Bebidas', price: 203.32, image: 'https://www.marquesvendaspmg.shop/images/vinho-argentino-tinto-seco-cabernet-sauvignon-benjamin-nieto-senetiner-750-ml-pmg-atacadista.jpg', gtin: '7793440702964' },
  { id: 285, name: 'VINHO ARGENTINO TINTO SECO GATO NEGRO MALBEC SAN PEDRO 750 ML', category: 'Bebidas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/vinho-argentino-tinto-seco-gato-negro-malbec-san-pedro-750-ml-pmg-atacadista.jpg' },
  { id: 286, name: 'VINHO CHILENO BRANCO SECO CHARDONNAY RESERVADO SANTA HELENA 750 ML', category: 'Bebidas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/vinho-chileno-branco-seco-chardonnay-reservado-santa-helena-750-ml-pmg-atacadista.jpg' },
  { id: 287, name: 'VINHO CHILENO BRANCO SECO FINO SAUVIGNON BLANC CHILANO 750 ML (CX 12 UN)', category: 'Bebidas', price: 261.99, image: 'https://www.marquesvendaspmg.shop/images/vinho-chileno-branco-seco-fino-sauvignon-blanc-chilano-750-ml-pmg-atacadista.jpg', gtin: '7804641500034' },
  { id: 288, name: 'VINHO CHILENO BRANCO SECO SAUVIGNON BLANC RESERVADO SANTA HELENA 750 ML', category: 'Bebidas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/vinho-chileno-branco-seco-sauvignon-blanc-reservado-santa-helena-750-ml-pmg-atacadista.jpg' },
  { id: 289, name: 'VINHO CHILENO TINTO MEIO SECO CABERNET SAUVIGNON MERLOT RESERVADO SANTA HELENA 750 ML', category: 'Bebidas', price: 29.47, image: 'https://www.marquesvendaspmg.shop/images/vinho-chileno-tinto-meio-seco-cabernet-sauvignon-merlot-reservado-santa-helena-750-ml-pmg-atacadista.jpg', gtin: '7804300123871' },
  { id: 290, name: 'VINHO CHILENO TINTO MEIO SECO CABERNET SAUVIGNON RESERVADO CONCHA Y TORO 750 ML (CX 12 UN)', category: 'Bebidas', price: 307.50, image: 'https://www.marquesvendaspmg.shop/images/vinho-chileno-tinto-meio-seco-cabernet-sauvignon-reservado-concha-y-toro-750-ml-pmg-atacadista.jpg', gtin: '7804320116846' },
  { id: 291, name: 'VINHO CHILENO TINTO MEIO SECO CABERNET SAUVIGNON RESERVADO SANTA HELENA 750 ML', category: 'Bebidas', price: 29.47, image: 'https://www.marquesvendaspmg.shop/images/vinho-chileno-tinto-meio-seco-cabernet-sauvignon-reservado-santa-helena-750-ml-pmg-atacadista.jpg', gtin: '7804300003234' },
  { id: 292, name: 'VINHO CHILENO TINTO MEIO SECO CARMENÉRE RESERVADO CONCHA Y TORO 750 ML (CX 12 UN)', category: 'Bebidas', price: 307.50, image: 'https://www.marquesvendaspmg.shop/images/vinho-chileno-tinto-meio-seco-carmenere-reservado-concha-y-toro-750-ml-pmg-atacadista.jpg', gtin: '7804320116921' },
  { id: 293, name: 'VINHO CHILENO TINTO MEIO SECO CARMENÉRE RESERVADO SANTA HELENA 750 ML', category: 'Bebidas', price: 29.47, image: 'https://www.marquesvendaspmg.shop/images/vinho-chileno-tinto-meio-seco-carmenere-reservado-santa-helena-750-ml-pmg-atacadista.jpg', gtin: '7804300123512' },
  { id: 294, name: 'VINHO CHILENO TINTO MEIO SECO GATO NEGRO CABERNET SAUVIGNON SAN PEDRO 750 ML', category: 'Bebidas', price: 30.75, image: 'https://www.marquesvendaspmg.shop/images/vinho-chileno-tinto-meio-seco-gato-negro-cabernet-sauvignon-san-pedro-750-ml-pmg-atacadista.jpg', gtin: '7804300010638' },
  { id: 295, name: 'VINHO CHILENO TINTO MEIO SECO GATO NEGRO MERLOT SAN PEDRO 750 ML', category: 'Bebidas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/vinho-chileno-tinto-meio-seco-gato-negro-merlot-san-pedro-750-ml-pmg-atacadista.jpg' },
  { id: 296, name: 'VINHO CHILENO TINTO MEIO SECO MERLOT RESERVADO CONCHA Y TORO 750 ML (CX 12 UN)', category: 'Bebidas', price: 307.50, image: 'https://www.marquesvendaspmg.shop/images/vinho-chileno-tinto-meio-seco-merlot-reservado-concha-y-toro-750-ml-pmg-atacadista.jpg', gtin: '7804320148397' },
  { id: 297, name: 'VINHO CHILENO TINTO SECO CABERNET SAUVIGNON CASILLERO DEL DIABLO 750 ML', category: 'Bebidas', price: 44.84, image: 'https://www.marquesvendaspmg.shop/images/vinho-chileno-tinto-seco-cabernet-sauvignon-casillero-del-diablo-750-ml-pmg-atacadista.jpg', gtin: '7804320303178' },
  { id: 298, name: 'VINHO CHILENO TINTO SECO FINO CABERNET SAUVIGNON CHILANO 750 ML (CX 12 UN)', category: 'Bebidas', price: 261.99, image: 'https://www.marquesvendaspmg.shop/images/vinho-chileno-tinto-seco-fino-cabernet-sauvignon-chilano-750-ml-pmg-atacadista.jpg', gtin: '7804641500010' },
  { id: 299, name: 'VINHO CHILENO TINTO SECO FINO CARMENÉRE CHILANO 750 ML (CX 12 UN)', category: 'Bebidas', price: 261.99, image: 'https://www.marquesvendaspmg.shop/images/vinho-chileno-tinto-seco-fino-carmenere-chilano-750-ml-pmg-atacadista.jpg', gtin: '7808725404706' },
  { id: 300, name: 'VINHO CHILENO TINTO SECO FINO MALBEC CHILANO 750 ML (CX 12 UN)', category: 'Bebidas', price: 261.99, image: 'https://www.marquesvendaspmg.shop/images/vinho-chileno-tinto-seco-fino-malbec-chilano-750-ml-pmg-atacadista.jpg', gtin: '7808725412237' },
  { id: 301, name: 'VINHO CHILENO TINTO SECO MALBEC CASILLERO DEL DIABLO 750 ML', category: 'Bebidas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/vinho-chileno-tinto-seco-malbec-casillero-del-diablo-750-ml-pmg-atacadista.jpg' },
  { id: 302, name: 'VINHO ESPANHOL TINTO SECO FINO ORO TEMPRANILLO PATA NEGRA 750 ML (CX 6 UN)', category: 'Bebidas', price: 274.43, image: 'https://www.marquesvendaspmg.shop/images/vinho-espanhol-tinto-seco-fino-oro-tempranillo-pata-negra-750-ml-pmg-atacadista.jpg', gtin: '8410415580776' },
  { id: 303, name: 'VINHO GRANDE NACIONAL TINTO SECO SANTOMÉ 1 L (CX 6 UN)', category: 'Bebidas', price: 109.84, image: 'https://www.marquesvendaspmg.shop/images/vinho-grande-nacional-tinto-seco-santome-1-l-pmg-atacadista.jpg', gtin: '7896403900022' },
  { id: 304, name: 'VINHO GRANDE NACIONAL TINTO SUAVE SANTOMÉ 1 L (CX 12 UN)', category: 'Bebidas', price: 200.84, image: 'https://www.marquesvendaspmg.shop/images/vinho-grande-nacional-tinto-suave-santome-1-l-pmg-atacadista.jpg', gtin: '7896403900015' },
  { id: 306, name: 'VINHO NACIONAL BRANCO "SECO" CHALISE 750 ML (CX 6 UN)', category: 'Bebidas', price: 66.63, image: 'https://www.marquesvendaspmg.shop/images/vinho-nacional-branco-seco-chalise-750-ml-cx-6-un-pmg-atacadista.jpg', gtin: '7896023081682' },
  { id: 307, name: 'VINHO NACIONAL BRANCO "SUAVE" CHALISE 750 ML (CX 6 UN)', category: 'Bebidas', price: 66.63, image: 'https://www.marquesvendaspmg.shop/images/vinho-nacional-branco-suave-chalise-750-ml-cx-6-un-pmg-atacadista.jpg', gtin: '7896023081576' },
  { id: 308, name: 'VINHO NACIONAL BRANCO SECO ALMADÉN RIESLING 750 ML (CX 6 UN)', category: 'Bebidas', price: 199.27, image: 'https://www.marquesvendaspmg.shop/images/vinho-nacional-branco-seco-almaden-riesling-750-ml-pmg-atacadista.jpg', gtin: '7896756802684' },
  { id: 309, name: 'VINHO NACIONAL BRANCO SECO RANDON 4,6 L (CX 2 GL)', category: 'Bebidas', price: 111.03, image: 'https://www.marquesvendaspmg.shop/images/vinho-nacional-branco-seco-randon-46-l-cx-2-gl-pmg-atacadista.jpg', gtin: '7896741646002' },
  { id: 312, name: 'VINHO NACIONAL TINTO "SECO" CHALISE 750 ML (CX 6 UN)', category: 'Bebidas', price: 66.63, image: 'https://www.marquesvendaspmg.shop/images/vinho-nacional-tinto-seco-chalise-750-ml-cx-6-un-pmg-atacadista.jpg', gtin: '7896023081675' },
  { id: 313, name: 'VINHO NACIONAL TINTO "SUAVE" CHALISE 750 ML (CX 6 UN)', category: 'Bebidas', price: 66.63, image: 'https://www.marquesvendaspmg.shop/images/vinho-nacional-tinto-suave-chalise-750-ml-cx-6-un-pmg-atacadista.jpg', gtin: '7896023081538' },
  { id: 314, name: 'VINHO NACIONAL TINTO SECO CABERNET SAUVIGNON ALMADÉN 750 ML (CX 6 UN)', category: 'Bebidas', price: 199.27, image: 'https://www.marquesvendaspmg.shop/images/vinho-nacional-tinto-seco-cabernet-sauvignon-almaden-750-ml-pmg-atacadista.jpg', gtin: '7896756802660' },
  { id: 315, name: 'VINHO NACIONAL TINTO SECO CABERNET SAUVIGNON MERLOT SELEÇÃO MIOLO 750 ML (CX 6 UN)', category: 'Bebidas', price: 241.03, image: 'https://www.marquesvendaspmg.shop/images/vinho-nacional-tinto-seco-cabernet-sauvignon-merlot-selecao-miolo-750-ml-pmg-atacadista.jpg', gtin: '7896756800024' },
  { id: 316, name: 'VINHO NACIONAL TINTO SECO JURUBEBA LEÃO DO NORTE 600 ML (CX 12 UN)', category: 'Bebidas', price: 176.81, image: 'https://www.marquesvendaspmg.shop/images/vinho-nacional-tinto-seco-jurubeba-leao-do-norte-600-ml-pmg-atacadista.jpg', gtin: '7896486100012' },
  { id: 317, name: 'VINHO NACIONAL TINTO SECO RANDON 4,6 L (CX 2 GL)', category: 'Bebidas', price: 111.03, image: 'https://www.marquesvendaspmg.shop/images/vinho-nacional-tinto-seco-randon-46-l-cx-2-gl-pmg-atacadista.jpg', gtin: '7896741646101' },
  { id: 318, name: 'VINHO NACIONAL TINTO SUAVE CABERNET ALMADÉN 750 ML (CX 6 UN)', category: 'Bebidas', price: 161.45, image: 'https://www.marquesvendaspmg.shop/images/vinho-nacional-tinto-suave-cabernet-almaden-750-ml-pmg-atacadista.jpg', gtin: '7896756803780' },
  { id: 319, name: 'VINHO NACIONAL TINTO SUAVE COUNTRY WINE 750 ML (CX 6 UN)', category: 'Bebidas', price: 88.79, image: 'https://www.marquesvendaspmg.shop/images/vinho-nacional-tinto-suave-country-wine-750-ml-pmg-atacadista.jpg', gtin: '7891141011986' },
  { id: 320, name: 'VINHO NACIONAL TINTO SUAVE RANDON 4,6 L (CX 2 GL)', category: 'Bebidas', price: 111.03, image: 'https://www.marquesvendaspmg.shop/images/vinho-nacional-tinto-suave-randon-46-l-cx-2-gl-pmg-atacadista.jpg', gtin: '7896741646156' },
  { id: 321, name: 'VINHO NACIONAL TINTO SUAVE SANTOMÉ 750 ML (CX 12 UN)', category: 'Bebidas', price: 146.07, image: 'https://www.marquesvendaspmg.shop/images/vinho-nacional-tinto-suave-santome-750-ml-pmg-atacadista.jpg', gtin: '7896403900213' },
  { id: 322, name: 'VINHO PEQUENO CHILENO TINTO MEIO SECO CABERNET SAUVIGNON RESERVADO SANTA HELENA 375 ML', category: 'Bebidas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/vinho-pequeno-chileno-tinto-meio-seco-cabernet-sauvignon-reservado-santa-helena-375-ml-pmg-atacadista.jpg' },
  { id: 323, name: 'VINHO PEQUENO PORTUGUÊS TINTO SECO PERIQUITA 375 ML', category: 'Bebidas', price: 35.24, image: 'https://www.marquesvendaspmg.shop/images/vinho-pequeno-portugues-tinto-seco-periquita-375-ml-pmg-atacadista.jpg', gtin: '5601174203508' },
  { id: 324, name: 'VINHO PORTUGUÊS TINTO SECO CASAL GARCIA 750 ML', category: 'Bebidas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/vinho-portugues-tinto-seco-casal-garcia-750-ml-pmg-atacadista.jpg' },
  { id: 325, name: 'VINHO PORTUGUÊS TINTO SECO PERIQUITA 750 ML (CX 6 UN)', category: 'Bebidas', price: 330.56, image: 'https://www.marquesvendaspmg.shop/images/vinho-portugues-tinto-seco-periquita-750-ml-pmg-atacadista.jpg', gtin: '5601174204000' },
  { id: 326, name: 'VINHO PORTUGUÊS VERDE MEIO SECO CASAL GARCIA 750 ML (CX 6 UN)', category: 'Bebidas', price: 307.50, image: 'https://www.marquesvendaspmg.shop/images/vinho-portugues-verde-meio-seco-casal-garcia-750-ml-pmg-atacadista.jpg', gtin: '5601096201309' },
  { id: 327, name: 'VODKA ABSOLUT 1 L', category: 'Bebidas', price: 79.44, image: 'https://www.marquesvendaspmg.shop/images/vodka-absolut-1-l-pmg-atacadista.jpg', gtin: '7312040017034' },
  { id: 328, name: 'VODKA ASKOV FRUTAS VERMELHAS 900 ML (CX 12 UN)', category: 'Bebidas', price: 193.47, image: 'https://www.marquesvendaspmg.shop/images/vodka-askov-frutas-vermelhas-900-ml-pmg-atacadista.jpg', gtin: '7896092503276' },
  { id: 329, name: 'VODKA ASKOV MARACUJÁ 900 ML (CX 12 UN)', category: 'Bebidas', price: 179.43, image: 'https://www.marquesvendaspmg.shop/images/vodka-askov-maracuja-900-ml-pmg-atacadista.jpg', gtin: '7896092503252' },
  { id: 330, name: 'VODKA ASKOV TRADICIONAL 900 ML (CX 12 UN)', category: 'Bebidas', price: 193.47, image: 'https://www.marquesvendaspmg.shop/images/vodka-askov-tradicional-900-ml-pmg-atacadista.jpg', gtin: '7896092502453' },
  { id: 331, name: 'VODKA BALALAIKA 1 L (CX 6 UN)', category: 'Bebidas', price: 91.48, image: 'https://www.marquesvendaspmg.shop/images/vodka-balalaika-1-l-pmg-atacadista.jpg', gtin: '7896273100263' },
  { id: 332, name: 'VODKA BELVEDERE 700 ML', category: 'Bebidas', price: 121.72, image: 'https://www.marquesvendaspmg.shop/images/vodka-belvedere-700-ml-pmg-atacadista.jpg', gtin: '5901867818898' },
  { id: 333, name: 'VODKA CIROC 750 ML', category: 'Bebidas', price: 144.78, image: 'https://www.marquesvendaspmg.shop/images/vodka-ciroc-750-ml-pmg-atacadista.jpg', gtin: '5010103937009' },
  { id: 334, name: 'VODKA CIROC RED BERRY 750 ML', category: 'Bebidas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/vodka-ciroc-red-berry-750-ml-pmg-atacadista.jpg', gtin: '0088076175051' },
  { id: 335, name: 'VODKA KETEL ONE 1 L', category: 'Bebidas', price: 101.22, image: 'https://www.marquesvendaspmg.shop/images/vodka-ketel-one-1-l-pmg-atacadista.jpg', gtin: '0085156210077' },
  { id: 336, name: 'VODKA ORLOFF 1 L (CX 12 UN)', category: 'Bebidas', price: 322.88, image: 'https://www.marquesvendaspmg.shop/images/vodka-orloff-1-l-pmg-atacadista.jpg', gtin: '7891050000903' },
  { id: 337, name: 'VODKA PEQUENA SMIRNOFF 600 ML', category: 'Bebidas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/vodka-pequena-smirnoff-600-ml-pmg-atacadista.jpg' },
  { id: 338, name: 'VODKA SKYY 980 ML', category: 'Bebidas', price: 38.44, image: 'https://www.marquesvendaspmg.shop/images/vodka-skyy-980-ml-pmg-atacadista.jpg', gtin: '7896010004007' },
  { id: 339, name: 'VODKA SMIRNOFF 998 ML', category: 'Bebidas', price: 34.59, image: 'https://www.marquesvendaspmg.shop/images/vodka-smirnoff-998-ml-pmg-atacadista.jpg', gtin: '7893218000473' },
  { id: 340, name: 'VODKA SMIRNOFF ICE LIMÃO LONG NECK 275 ML (PCT 24 UN)', category: 'Bebidas', price: 166.05, image: 'https://www.marquesvendaspmg.shop/images/vodka-smirnoff-ice-limao-long-neck-275-ml-pct-24-un-pmg-atacadista.jpg', gtin: '7893218003573' },
  { id: 341, name: 'WHISKY BALLANTINES 12 ANOS 1 L', category: 'Bebidas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/whisky-ballantines-12-anos-1-l-pmg-atacadista.jpg', gtin: '5010106110249' },
  { id: 342, name: 'WHISKY BALLANTINES FINEST 8 ANOS 1 L', category: 'Bebidas', price: 76.88, image: 'https://www.marquesvendaspmg.shop/images/whisky-ballantines-finest-8-anos-1-l-pmg-atacadista.jpg', gtin: '5010106111956' },
  { id: 343, name: 'WHISKY BELL´S 700 ML', category: 'Bebidas', price: 38.44, image: 'https://www.marquesvendaspmg.shop/images/whisky-bells-700-ml-pmg-atacadista.jpg', gtin: '5000387905634' },
  { id: 344, name: 'WHISKY BLACK WHITE 1 L', category: 'Bebidas', price: 84.56, image: 'https://www.marquesvendaspmg.shop/images/whisky-black-white-1-l-pmg-atacadista.jpg', gtin: '7890050196081' },
  { id: 345, name: 'WHISKY BUCHANAN´S 12 ANOS 1 L', category: 'Bebidas', price: 184.77, image: 'https://www.marquesvendaspmg.shop/images/whisky-buchanans-12-anos-1-l-pmg-atacadista.jpg', gtin: '0000050196364' },
  { id: 346, name: 'WHISKY CHIVAS REGAL 12 ANOS 1 L', category: 'Bebidas', price: 121.72, image: 'https://www.marquesvendaspmg.shop/images/whisky-chivas-regal-12-anos-1-l-pmg-atacadista.jpg', gtin: '0080432400432' },
  { id: 347, name: 'WHISKY JACK DANIEL´S TENNESSEE FIRE 1 L', category: 'Bebidas', price: 144.78, image: 'https://www.marquesvendaspmg.shop/images/whisky-jack-daniels-tennessee-fire-1-l-pmg-atacadista.jpg', gtin: '5099873006368' },
  { id: 348, name: 'WHISKY JACK DANIEL´S TENNESSEE HONEY 1 L', category: 'Bebidas', price: 148.63, image: 'https://www.marquesvendaspmg.shop/images/whisky-jack-daniels-tennessee-honey-1-l-pmg-atacadista.jpg', gtin: '0082184000328' },
  { id: 349, name: 'WHISKY JACK DANIEL´S TENNESSEE OLD No.7 1 L', category: 'Bebidas', price: 148.63, image: 'https://www.marquesvendaspmg.shop/images/whisky-jack-daniels-tennessee-old-no7-1-l-pmg-atacadista.jpg', gtin: '0082184090442' },
  { id: 350, name: 'WHISKY JAMESON 750 ML', category: 'Bebidas', price: 103.78, image: 'https://www.marquesvendaspmg.shop/images/whisky-jameson-750-ml-pmg-atacadista.jpg', gtin: '5011007003029' },
  { id: 351, name: 'WHISKY JIM BEAM 1 L', category: 'Bebidas', price: 88.41, image: 'https://www.marquesvendaspmg.shop/images/whisky-jim-beam-1-l-pmg-atacadista.jpg', gtin: '0080686027638' },
  { id: 352, name: 'WHISKY JOHNNIE WALKER BLACK LABEL 12 ANOS 1 L', category: 'Bebidas', price: 183.21, image: 'https://www.marquesvendaspmg.shop/images/whisky-johnnie-walker-black-label-12-anos-1-l-pmg-atacadista.jpg', gtin: '5000267023601' },
  { id: 353, name: 'WHISKY JOHNNIE WALKER BLUE LABEL 750 ML', category: 'Bebidas', price: 1067.69, image: 'https://www.marquesvendaspmg.shop/images/whisky-johnnie-walker-blue-label-750-ml-pmg-atacadista.jpg', gtin: '5000267114279' },
  { id: 354, name: 'WHISKY JOHNNIE WALKER DOUBLE BLACK 1 L', category: 'Bebidas', price: 211.41, image: 'https://www.marquesvendaspmg.shop/images/whisky-johnnie-walker-double-black-1-l-pmg-atacadista.jpg', gtin: '5000267112077' },
  { id: 355, name: 'WHISKY JOHNNIE WALKER GOLD LABEL RESERVE 750 ML', category: 'Bebidas', price: 243.44, image: 'https://www.marquesvendaspmg.shop/images/whisky-johnnie-walker-gold-label-reserve-750-ml-pmg-atacadista.jpg', gtin: '5000267197630' },
  { id: 356, name: 'WHISKY JOHNNIE WALKER RED LABEL 1 L', category: 'Bebidas', price: 90.33, image: 'https://www.marquesvendaspmg.shop/images/whisky-johnnie-walker-red-label-1-l-pmg-atacadista.jpg', gtin: '5000267013602' },
  { id: 357, name: 'WHISKY NATU NOBILIS 1 L', category: 'Bebidas', price: 39.01, image: 'https://www.marquesvendaspmg.shop/images/whisky-natu-nobilis-1-l-pmg-atacadista.jpg', gtin: '7891050000460' },
  { id: 358, name: 'WHISKY OLD EIGHT 900 ML (CX 12 UN)', category: 'Bebidas', price: 247.28, image: 'https://www.marquesvendaspmg.shop/images/whisky-old-eight-900-ml-pmg-atacadista.jpg', gtin: '7896010006346' },
  { id: 359, name: 'WHISKY OLD PARR 12 ANOS 1 L', category: 'Bebidas', price: 151.19, image: 'https://www.marquesvendaspmg.shop/images/whisky-old-parr-12-anos-1-l-pmg-atacadista.jpg', gtin: '5000281004020' },
  { id: 360, name: 'WHISKY PASSPORT 1 L', category: 'Bebidas', price: 51.25, image: 'https://www.marquesvendaspmg.shop/images/whisky-passport-1-l-pmg-atacadista.jpg', gtin: '7891050000101' },
  { id: 361, name: 'WHISKY WHITE HORSE 1 L', category: 'Bebidas', price: 70.47, image: 'https://www.marquesvendaspmg.shop/images/whisky-white-horse-1-l-pmg-atacadista.jpg', gtin: '5000265001335' },
  { id: 362, name: 'XAROPE MONIN AMORA 700 ML', category: 'Bebidas', price: 62.49, image: 'https://www.marquesvendaspmg.shop/images/xarope-monin-amora-700-ml-pmg-atacadista.jpg', gtin: '7900314000228' },
  { id: 363, name: 'XAROPE MONIN CURAÇAU BLUE 700 ML', category: 'Bebidas', price: 62.49, image: 'https://www.marquesvendaspmg.shop/images/xarope-monin-curacau-blue-700-ml-pmg-atacadista.jpg', gtin: '7900314000082' },
  { id: 364, name: 'XAROPE MONIN FRAMBOESA 700 ML', category: 'Bebidas', price: 62.49, image: 'https://www.marquesvendaspmg.shop/images/xarope-monin-framboesa-700-ml-pmg-atacadista.jpg', gtin: '7900314000136' },
  { id: 365, name: 'XAROPE MONIN GENGIBRE 700 ML', category: 'Bebidas', price: 62.49, image: 'https://www.marquesvendaspmg.shop/images/xarope-monin-gengibre-700-ml-pmg-atacadista.jpg', gtin: '7900314000174' },
  { id: 366, name: 'XAROPE MONIN GRENADINE 700 ML', category: 'Bebidas', price: 62.49, image: 'https://www.marquesvendaspmg.shop/images/xarope-monin-grenadine-700-ml-pmg-atacadista.jpg', gtin: '7900314000068' },
  { id: 367, name: 'XAROPE MONIN LIMÃO SICILIANO 700 ML', category: 'Bebidas', price: 62.49, image: 'https://www.marquesvendaspmg.shop/images/xarope-monin-limao-siciliano-700-ml-pmg-atacadista.jpg', gtin: '7900314000013' },
  { id: 368, name: 'XAROPE MONIN MAÇÃ VERDE 700 ML', category: 'Bebidas', price: 62.49, image: 'https://www.marquesvendaspmg.shop/images/xarope-monin-maca-verde-700-ml-pmg-atacadista.jpg', gtin: '7900314000051' },
  { id: 369, name: 'XAROPE MONIN MARACUJÁ 700 ML', category: 'Bebidas', price: 62.49, image: 'https://www.marquesvendaspmg.shop/images/xarope-monin-maracuja-700-ml-pmg-atacadista.jpg', gtin: '7900314000129' },
  { id: 370, name: 'XAROPE MONIN MORANGO 700 ML', category: 'Bebidas', price: 62.49, image: 'https://www.marquesvendaspmg.shop/images/xarope-monin-morango-700-ml-pmg-atacadista.jpg', gtin: '7900314000075' },
  { id: 371, name: 'XAROPE MONIN TANGERINA 700 ML', category: 'Bebidas', price: 62.49, image: 'https://www.marquesvendaspmg.shop/images/xarope-monin-tangerina-700-ml-pmg-atacadista.jpg', gtin: '7900314000143' },
  { id: 372, name: 'ERVILHA BONARE GOIÁS VERDE 170 G (CX 24 LT)', category: 'Conservas/Enlatados', price: 68.76, image: 'https://www.marquesvendaspmg.shop/images/ervilha-bonare-goias-verde-170-g-cx-24-lt-pmg-atacadista.jpg', gtin: '7899659900792' },
  { id: 373, name: 'ERVILHA GRANDE BONARE GOIÁS VERDE 1,7 KILO', category: 'Conservas/Enlatados', price: 0, image: 'https://www.marquesvendaspmg.shop/images/ervilha-grande-bonare-goias-verde-17-kilo-pmg-atacadista.jpg', gtin: '7899659900839' },
  { id: 374, name: 'ERVILHA GRANDE QUERO 1,7 KILO', category: 'Conservas/Enlatados', price: 23.15, image: 'https://www.marquesvendaspmg.shop/images/ervilha-grande-quero-17-kilo-pmg-atacadista.jpg', gtin: '7896102501858' },
  { id: 375, name: 'ERVILHA PEQUENA DA TERRINHA 500 G', category: 'Conservas/Enlatados', price: 0, image: 'https://www.marquesvendaspmg.shop/images/ervilha-pequena-da-terrinha-500-g-pmg-atacadista.jpg' },
  { id: 376, name: 'ERVILHA QUERO 170 G (CX 24 LT)', category: 'Conservas/Enlatados', price: 88.57, image: 'https://www.marquesvendaspmg.shop/images/ervilha-quero-170-g-cx-24-lt-pmg-atacadista.jpg', gtin: '7896102501018' },
  { id: 377, name: 'EXTRATO DE TOMATE AJINOMOTO 2 KILO', category: 'Conservas/Enlatados', price: 32.90, image: 'https://www.marquesvendaspmg.shop/images/extrato-de-tomate-ajinomoto-2-kilo-pmg-atacadista.jpg', gtin: '7891132009312' },
  { id: 378, name: 'EXTRATO DE TOMATE BONARE GOIÁS VERDE 1,7 KILO', category: 'Conservas/Enlatados', price: 14.82, image: 'https://www.marquesvendaspmg.shop/images/extrato-de-tomate-bonare-goias-verde-17-kilo-pmg-atacadista.jpg', gtin: '7899659901003' },
  { id: 379, name: 'EXTRATO DE TOMATE BONARE GOIÁS VERDE 4 KILO', category: 'Conservas/Enlatados', price: 40.70, image: 'https://www.marquesvendaspmg.shop/images/extrato-de-tomate-bonare-goias-verde-4-kilo-pmg-atacadista.jpg', gtin: '7898905153586' },
  { id: 380, name: 'EXTRATO DE TOMATE BONARE GOURMET SUPER CONCENTRADO GOIÁS VERDE 4 KILO', category: 'Conservas/Enlatados', price: 50.93, image: 'https://www.marquesvendaspmg.shop/images/extrato-de-tomate-bonare-gourmet-super-concentrado-goias-verde-4-kilo-pmg-atacadista.jpg', gtin: '7898905153746' },
  { id: 381, name: 'EXTRATO DE TOMATE EKMA 1,7 KILO', category: 'Conservas/Enlatados', price: 14.82, image: 'https://www.marquesvendaspmg.shop/images/extrato-de-tomate-ekma-17-kilo-pmg-atacadista.jpg', gtin: '7896455003290' },
  { id: 382, name: 'EXTRATO DE TOMATE ELEFANTE 1,04 KILO (CX 12 UN)', category: 'Conservas/Enlatados', price: 0, image: 'https://www.marquesvendaspmg.shop/images/extrato-de-tomate-elefante-104-kilo-cx-12-un-pmg-atacadista.jpg' },
  { id: 383, name: 'EXTRATO DE TOMATE ELEFANTE 1,7 KILO', category: 'Conservas/Enlatados', price: 30.57, image: 'https://www.marquesvendaspmg.shop/images/extrato-de-tomate-elefante-17-kilo-pmg-atacadista.jpg', gtin: '7896036001516' },
  { id: 384, name: 'EXTRATO DE TOMATE QUERO 1,020 KILO (CX 12 BAG)', category: 'Conservas/Enlatados', price: 105.35, image: 'https://www.marquesvendaspmg.shop/images/extrato-de-tomate-quero-1020-kilo-cx-12-bag-pmg-atacadista.jpg', gtin: '7896102502558' },
  { id: 385, name: 'MILHO BONARE GOIÁS VERDE 170 G (CX 24 LT)', category: 'Conservas/Enlatados', price: 68.44, image: 'https://www.marquesvendaspmg.shop/images/milho-bonare-goias-verde-170-g-cx-24-lt-pmg-atacadista.jpg', gtin: '7899659900785' },
  { id: 386, name: 'MILHO GRANDE BONARE GOIÁS VERDE 1,7 KILO', category: 'Conservas/Enlatados', price: 0, image: 'https://www.marquesvendaspmg.shop/images/milho-grande-bonare-goias-verde-17-kilo-pmg-atacadista.jpg', gtin: '7899659900822' },
  { id: 387, name: 'MILHO GRANDE FUGINI 1,7 KILO', category: 'Conservas/Enlatados', price: 0, image: 'https://www.marquesvendaspmg.shop/images/milho-grande-fugini-17-kilo-pmg-atacadista.jpg', gtin: '7897517209698' },
  { id: 388, name: 'MILHO GRANDE PREDILECTA 1,5 KILO', category: 'Conservas/Enlatados', price: 18.44, image: 'https://www.marquesvendaspmg.shop/images/milho-grande-predilecta-17-kilo-pmg-atacadista.jpg', gtin: '7896292301870' },
  { id: 389, name: 'MILHO GRANDE QUERO 1,7 KILO', category: 'Conservas/Enlatados', price: 23.62, image: 'https://www.marquesvendaspmg.shop/images/milho-grande-quero-17-kilo-pmg-atacadista.jpg', gtin: '7896102501797' },
  { id: 390, name: 'MILHO QUERO 170 G (CX 24 LT)', category: 'Conservas/Enlatados', price: 93.22, image: 'https://www.marquesvendaspmg.shop/images/milho-quero-170-g-cx-24-lt-pmg-atacadista.jpg', gtin: '7896102500608' },
  { id: 391, name: 'MOLHO ALHO CEPÊRA 1,01 L', category: 'Conservas/Enlatados', price: 14.30, image: 'https://www.marquesvendaspmg.shop/images/molho-alho-cepera-101-l-pmg-atacadista.jpg', gtin: '7896025802858' },
  { id: 392, name: 'MOLHO BACONNAISE JUNIOR 1,1 KILO', category: 'Conservas/Enlatados', price: 54.77, image: 'https://www.marquesvendaspmg.shop/images/molho-baconnaise-junior-11-kilo-pmg-atacadista.jpg', gtin: '7896102830729' },
  { id: 393, name: 'MOLHO BARBECUE CEPÊRA 1,01 KILO', category: 'Conservas/Enlatados', price: 15.51, image: 'https://www.marquesvendaspmg.shop/images/molho-barbecue-cepera-101-kilo-pmg-atacadista.jpg', gtin: '7896025803206' },
  { id: 394, name: 'MOLHO BARBECUE CEPÊRA 3,5 KILO', category: 'Conservas/Enlatados', price: 39, image: 'https://www.marquesvendaspmg.shop/images/molho-barbecue-cepera-35-kilo-pmg-atacadista.jpg', gtin: '7896025803121' },
  { id: 395, name: 'MOLHO BARBECUE EKMA 3,5 KILO', category: 'Conservas/Enlatados', price: 29.64, image: 'https://www.marquesvendaspmg.shop/images/molho-barbecue-ekma-35-kilo-pmg-atacadista.jpg', gtin: '7896455005065' },
  { id: 396, name: 'MOLHO BARBECUE HEINZ 2 KILO', category: 'Conservas/Enlatados', price: 0, image: 'https://www.marquesvendaspmg.shop/images/molho-barbecue-heinz-2-kilo-pmg-atacadista.jpg', gtin: '7896102501773' },
  { id: 397, name: 'MOLHO BARBECUE SACHÊ CEPÊRA 7 G (CX 175 UN)', category: 'Conservas/Enlatados', price: 28.35, image: 'https://www.marquesvendaspmg.shop/images/molho-barbecue-sache-cepera-7-g-cx-175-un-pmg-atacadista.jpg', gtin: '7896025805750' },
  { id: 398, name: 'MOLHO BARBECUE SACHÊ FUGINI 7 G (CX 144 UN)', category: 'Conservas/Enlatados', price: 19.04, image: 'https://www.marquesvendaspmg.shop/images/molho-barbecue-sache-fugini-7-g-cx-144-un-pmg-atacadista.jpg' },
  { id: 399, name: 'MOLHO BECHAMEL AJINOMOTO 1 KILO', category: 'Conservas/Enlatados', price: 35.59, image: 'https://www.marquesvendaspmg.shop/images/molho-bechamel-ajinomoto-1-kilo-pmg-atacadista.jpg', gtin: '7891132001903' },
  { id: 400, name: 'MOLHO BILLY & JACK ORIGINAL KISABOR 1,01 KILO (CX 6 BAG)', category: 'Conservas/Enlatados', price: 126.79, image: 'https://www.marquesvendaspmg.shop/images/molho-billy-jack-original-kisabor-101-kilo-cx-6-bag-pmg-atacadista.jpg', gtin: '7898937864115' },
  { id: 401, name: 'MOLHO BILLY & JACK TASTY KISABOR 1,01 KILO (CX 6 BAG)', category: 'Conservas/Enlatados', price: 126.79, image: 'https://www.marquesvendaspmg.shop/images/molho-billy-jack-tasty-kisabor-101-kilo-cx-6-bag-pmg-atacadista.jpg', gtin: '7898416520587' },
  { id: 406, name: 'MOLHO CHIPOTLE JUNIOR 1,01 KILO', category: 'Conservas/Enlatados', price: 53.18, image: 'https://www.marquesvendaspmg.shop/images/molho-chipotle-junior-101-kilo-pmg-atacadista.jpg', gtin: '7896102813135' },
  { id: 407, name: 'MOLHO DE PIMENTA VERMELHA CEPÊRA 1,01 L', category: 'Conservas/Enlatados', price: 11.96, image: 'https://www.marquesvendaspmg.shop/images/molho-de-pimenta-vermelha-cepera-101-l-pmg-atacadista.jpg', gtin: '7896025802865' },
  { id: 408, name: 'MOLHO DE PIMENTA VERMELHA EKMA 1,01 L', category: 'Conservas/Enlatados', price: 8.72, image: 'https://www.marquesvendaspmg.shop/images/molho-de-pimenta-vermelha-ekma-101-l-pmg-atacadista.jpg', gtin: '7896455004518' },
  { id: 409, name: 'MOLHO DE PIMENTA VERMELHA KISABOR 150 ML (CX 24 UN)', category: 'Conservas/Enlatados', price: 76.50, image: 'https://www.marquesvendaspmg.shop/images/molho-de-pimenta-vermelha-kisabor-150-ml-cx-24-un-pmg-atacadista.jpg', gtin: '7898416524547' },
  { id: 410, name: 'MOLHO DE PIMENTA VERMELHA MC ILHENNY TABASCO 60 ML (CX 12 VD)', category: 'Conservas/Enlatados', price: 291.91, image: 'https://www.marquesvendaspmg.shop/images/molho-de-pimenta-vermelha-mc-ilhenny-tabasco-60-ml-cx-12-vd-pmg-atacadista.jpg', gtin: '0011210116702' },
  { id: 411, name: 'MOLHO DE PIMENTA VERMELHA SACHÊ CEPÊRA 5 G (CX 175 UN)', category: 'Conservas/Enlatados', price: 23.73, image: 'https://www.marquesvendaspmg.shop/images/molho-de-pimenta-vermelha-sache-cepera-5-g-cx-175-un-pmg-atacadista.jpg', gtin: '7896025805729' },
  { id: 412, name: 'MOLHO DE PIMENTA VERMELHA SACHÊ PREDILECTA 3 G (CX 144 UN)', category: 'Conservas/Enlatados', price: 17.25, image: 'https://www.marquesvendaspmg.shop/images/molho-de-pimenta-vermelha-sache-predilecta-3-g-cx-144-un-pmg-atacadista.jpg' },
  { id: 413, name: 'MOLHO DE TOMATE PIZZA BONARE GOIÁS VERDE 1,7 KILO (CX 6 BAG)', category: 'Conservas/Enlatados', price: 64.76, image: 'https://www.marquesvendaspmg.shop/images/molho-de-tomate-pizza-bonare-goias-verde-17-kilo-cx-6-bag-pmg-atacadista.jpg', gtin: '7899659901027' },
  { id: 414, name: 'MOLHO DE TOMATE PIZZA CEPÊRA MAMMA D ORO 1,7 KILO (CX 6 BAG)', category: 'Conservas/Enlatados', price: 105.83, image: 'https://www.marquesvendaspmg.shop/images/molho-de-tomate-pizza-cepera-mamma-d-oro-17-kilo-cx-6-bag-pmg-atacadista.jpg', gtin: '7896025803091' },
  { id: 415, name: 'MOLHO DE TOMATE REFOGADO TRADICIONAL BONARE GOURMET GOIÁS VERDE 1,02 KILO (CX 12 BAG)', category: 'Conservas/Enlatados', price: 0, image: 'https://www.marquesvendaspmg.shop/images/molho-de-tomate-refogado-tradicional-bonare-gourmet-goias-verde-102-kilo-cx-12-bag-pmg-atacadista.jpg' },
  { id: 416, name: 'MOLHO DE TOMATE TRADICIONAL REFOGADO EKMA 1,7 KILO (CX 6 BAG)', category: 'Conservas/Enlatados', price: 55.95, image: 'https://www.marquesvendaspmg.shop/images/molho-de-tomate-refogado-tradicional-ekma-17-kilo-cx-6-bag-pmg-atacadista.jpg', gtin: '7896455003283' },
  { id: 417, name: 'MOLHO DE TOMATE TRADICIONAL BONARE GOIÁS VERDE 1,7 KILO (CX 6 BAG)', category: 'Conservas/Enlatados', price: 64.76, image: 'https://www.marquesvendaspmg.shop/images/molho-de-tomate-tradicional-bonare-goias-verde-17-kilo-cx-6-bag-pmg-atacadista.jpg', gtin: '7899659901034' },
  { id: 418, name: 'MOLHO DE TOMATE TRADICIONAL FUGINI 1,7 KILO (CX 6 BAG)', category: 'Conservas/Enlatados', price: 61.08, image: 'https://www.marquesvendaspmg.shop/images/molho-de-tomate-tradicional-fugini-17-kilo-cx-6-bag-pmg-atacadista.jpg', gtin: '7897517207151' },
  { id: 419, name: 'MOLHO DE TOMATE TRADICIONAL HEINZ 1,02 KILO (CX 12 BAG)', category: 'Conservas/Enlatados', price: 0, image: 'https://www.marquesvendaspmg.shop/images/molho-de-tomate-tradicional-heinz-102-kilo-cx-12-bag-pmg-atacadista.jpg', gtin: '7896102583205' },
  { id: 420, name: 'MOLHO DE TOMATE TRADICIONAL MAMMA D ORO CEPÊRA 1,7 KILO (CX 6 BAG)', category: 'Conservas/Enlatados', price: 91.09, image: 'https://www.marquesvendaspmg.shop/images/molho-de-tomate-tradicional-mamma-d-oro-cepera-17-kilo-cx-6-bag-pmg-atacadista.jpg', gtin: '7896025803145' },
  { id: 421, name: 'MOLHO DE TOMATE TRADICIONAL POMAROLA 1,7 KILO (CX 6 BAG)', category: 'Conservas/Enlatados', price: 83.69, image: 'https://www.marquesvendaspmg.shop/images/molho-de-tomate-tradicional-pomarola-17-kilo-cx-6-bag-pmg-atacadista.jpg', gtin: '7896036001509' },
  { id: 422, name: 'MOLHO DE TOMATE TRADICIONAL QUERO BAG 2 KILO (CX 6 BAG)', category: 'Conservas/Enlatados', price: 61.59, image: 'https://www.marquesvendaspmg.shop/images/molho-de-tomate-tradicional-quero-bag-2-kilo-cx-6-bag-pmg-atacadista.jpg', gtin: '7896102501650' },
  { id: 423, name: 'MOLHO DEMI GLACE AJINOMOTO 1 KILO', category: 'Conservas/Enlatados', price: 57.38, image: 'https://www.marquesvendaspmg.shop/images/molho-demi-glace-ajinomoto-1-kilo-pmg-atacadista.jpg', gtin: '7891132001910' },
  { id: 424, name: 'MOLHO DEMI GLACE JUNIOR 500 G', category: 'Conservas/Enlatados', price: 45.04, image: 'https://www.marquesvendaspmg.shop/images/molho-demi-glace-junior-500-g-pmg-atacadista.jpg', gtin: '7896421606760' },
  { id: 425, name: 'MOLHO INGLÊS CEPÊRA 1,01 L', category: 'Conservas/Enlatados', price: 8.26, image: 'https://www.marquesvendaspmg.shop/images/molho-ingles-cepera-101-l-pmg-atacadista.jpg', gtin: '7896025802889' },
  { id: 426, name: 'MOLHO ITALIAN SACHÊ JUNIOR 18 G (CX 180 UN)', category: 'Conservas/Enlatados', price: 127.40, image: 'https://www.marquesvendaspmg.shop/images/molho-italian-sache-junior-18-g-cx-180-un-pmg-atacadista.jpg', gtin: '17896102805137' },
  { id: 427, name: 'MOLHO ITALIANO SACHÊ LANCHERO 8 ML (CX 152 UN)', category: 'Conservas/Enlatados', price: 41.04, image: 'https://www.marquesvendaspmg.shop/images/molho-italiano-sache-lanchero-8-ml-cx-152-un-pmg-atacadista.jpg', gtin: '7898901903826' },
  { id: 428, name: 'MOLHO DE TOMATE PIZZA EKMA 1,7 KILO (CX 6 BAG)', category: 'Conservas/Enlatados', price: 56.98, image: 'https://www.marquesvendaspmg.shop/images/molho-para-pizza-ekma-17-kilo-cx-6-bag-pmg-atacadista.jpg', gtin: '7896455003276' },
  { id: 429, name: 'MOLHO PIMENTA SACHÊ EKMA 3 ML (CX 174 UN)', category: 'Conservas/Enlatados', price: 17.41, image: 'https://www.marquesvendaspmg.shop/images/molho-pimenta-sache-ekma-3-ml-cx-174-un-pmg-atacadista.jpg', gtin: '7896455004983' },
  { id: 431, name: 'MOLHO SALADA CAESAR CASTELO 236 ML (CX 12 UN)', category: 'Conservas/Enlatados', price: 109.27, image: 'https://www.marquesvendaspmg.shop/images/molho-salada-caesar-castelo-236-ml-cx-12-un-pmg-atacadista.jpg', gtin: '7898922618051' },
  { id: 432, name: 'MOLHO SALADA CAESAR KISABOR 240 ML (CX 12 UN)', category: 'Conservas/Enlatados', price: 86.69, image: 'https://www.marquesvendaspmg.shop/images/molho-salada-caesar-kisabor-240-ml-cx-12-un-pmg-atacadista.jpg', gtin: '7898416527517' },
  { id: 434, name: 'MOLHO SALADA ITALIAN SACHÊ EKMA 18 G (CX 42 UN)', category: 'Conservas/Enlatados', price: 23.68, image: 'https://www.marquesvendaspmg.shop/images/molho-salada-italian-sache-ekma-18-g-cx-42-un-pmg-atacadista.jpg', gtin: '7896455006178' },
  { id: 435, name: 'MOLHO SALADA ITALIANO CASTELO 236 ML (CX 12 UN)', category: 'Conservas/Enlatados', price: 109.27, image: 'https://www.marquesvendaspmg.shop/images/molho-salada-italiano-castelo-236-ml-cx-12-un-pmg-atacadista.jpg', gtin: '7896048282309' },
  { id: 436, name: 'MOLHO SALADA ITALIANO KISABOR 240 ML (CX 12 UN)', category: 'Conservas/Enlatados', price: 86.69, image: 'https://www.marquesvendaspmg.shop/images/molho-salada-italiano-kisabor-240-ml-cx-12-un-pmg-atacadista.jpg', gtin: '7898416524721' },
  { id: 437, name: 'MOLHO SALADA LIMÃO CASTELO 236 ML (CX 12 UN)', category: 'Conservas/Enlatados', price: 105.08, image: 'https://www.marquesvendaspmg.shop/images/molho-salada-limao-castelo-236-ml-cx-12-un-pmg-atacadista.jpg', gtin: '7896048282354' },
  { id: 438, name: 'MOLHO SALADA LIMÃO KISABOR 240 ML (CX 12 UN)', category: 'Conservas/Enlatados', price: 86.69, image: 'https://www.marquesvendaspmg.shop/images/molho-salada-limao-kisabor-240-ml-cx-12-un-pmg-atacadista.jpg', gtin: '7898416524769' },
  { id: 439, name: 'MOLHO SALADA PARMESÃO KISABOR 240 ML (CX 12 UN)', category: 'Conservas/Enlatados', price: 86.69, image: 'https://www.marquesvendaspmg.shop/images/molho-salada-parmesao-kisabor-240-ml-cx-12-un-pmg-atacadista.jpg', gtin: '7898416524738' },
  { id: 440, name: 'MOLHO SALADA ROSE KISABOR 240 ML (CX 12 UN)', category: 'Conservas/Enlatados', price: 86.69, image: 'https://www.marquesvendaspmg.shop/images/molho-salada-rose-kisabor-240-ml-cx-12-un-pmg-atacadista.jpg', gtin: '7898416524714' },
  { id: 441, name: 'MOLHO SHOYU CEPÊRA 1,01 L', category: 'Conservas/Enlatados', price: 13.40, image: 'https://www.marquesvendaspmg.shop/images/molho-shoyu-cepera-101-l-pmg-atacadista.jpg', gtin: '7896025802872' },
  { id: 442, name: 'MOLHO SHOYU EKMA 1,01 L', category: 'Conservas/Enlatados', price: 8.04, image: 'https://www.marquesvendaspmg.shop/images/molho-shoyu-ekma-101-l-pmg-atacadista.jpg', gtin: '7896455004501' },
  { id: 443, name: 'MOLHO SHOYU GRANDE EKMA 3,1 L', category: 'Conservas/Enlatados', price: 22.83, image: 'https://www.marquesvendaspmg.shop/images/molho-shoyu-grande-ekma-31-l-pmg-atacadista.jpg', gtin: '7896455003191' },
  { id: 444, name: 'MOLHO SHOYU MÉDIO MITSUWA 3,1 L', category: 'Conservas/Enlatados', price: 34.88, image: 'https://www.marquesvendaspmg.shop/images/molho-shoyu-medio-mitsuwa-31-l-pmg-atacadista.jpg', gtin: '7896054900099' },
  { id: 445, name: 'MOLHO SHOYU PONZAN 5 L', category: 'Conservas/Enlatados', price: 27.32, image: 'https://www.marquesvendaspmg.shop/images/molho-shoyu-ponzan-5-l-pmg-atacadista.jpg', gtin: '7898270962936' },
  { id: 446, name: 'MOLHO SHOYU PREMIUM CEPÊRA 5 L', category: 'Conservas/Enlatados', price: 0, image: 'https://www.marquesvendaspmg.shop/images/molho-shoyu-premium-cepera-5-l-pmg-atacadista.jpg' },
  { id: 447, name: 'MOLHO SHOYU PREMIUM MITSUWA 900 ML', category: 'Conservas/Enlatados', price: 14.47, image: 'https://www.marquesvendaspmg.shop/images/molho-shoyu-premium-mitsuwa-900-ml-pmg-atacadista.jpg', gtin: '7896054905032' },
  { id: 448, name: 'MOLHO SHOYU SACHÊ EKMA 8 ML (CX 96 UN)', category: 'Conservas/Enlatados', price: 17.18, image: 'https://www.marquesvendaspmg.shop/images/molho-shoyu-sache-ekma-8-ml-cx-96-un-pmg-atacadista.jpg', gtin: '7896455004990' },
  { id: 449, name: 'MOLHO SHOYU SATIS AJINOMOTO 5 L', category: 'Conservas/Enlatados', price: 93.37, image: 'https://www.marquesvendaspmg.shop/images/molho-shoyu-satis-ajinomoto-5-l-pmg-atacadista.jpg', gtin: '7891132008926' },
  { id: 450, name: 'MOLHO SHOYU SUAVE MITSUWA 900 ML', category: 'Conservas/Enlatados', price: 14.25, image: 'https://www.marquesvendaspmg.shop/images/molho-shoyu-suave-mitsuwa-900-ml-pmg-atacadista.jpg', gtin: '7896054905124' },
  { id: 452, name: 'MOLHO TÁRTARO FOOD SERVICE KISABOR 1,01', category: 'Conservas/Enlatados', price: 0, image: 'https://www.marquesvendaspmg.shop/images/molho-tartaro-food-service-kisabor-101-pmg-atacadista.jpg', gtin: '7891150024519' },
  { id: 453, name: 'POLPA DE TOMATE QUERO 1,050 KILO (CX 12 UN)', category: 'Conservas/Enlatados', price: 0, image: 'https://www.marquesvendaspmg.shop/images/polpa-de-tomate-quero-1050-kilo-cx-12-un-pmg-atacadista.jpg' },
  { id: 454, name: 'SELETA DE LEGUMES BONARE GOIÁS VERDE 170 G (CX 24 LT)', category: 'Conservas/Enlatados', price: 82.51, image: 'https://www.marquesvendaspmg.shop/images/seleta-de-legumes-bonare-goias-verde-170-g-cx-24-lt-pmg-atacadista.jpg', gtin: '7899659900815' },
  { id: 455, name: 'TOMATE PELADO INTEIRO ARCO BELLO 2,5 KILO', category: 'Conservas/Enlatados', price: 36.64, image: 'https://www.marquesvendaspmg.shop/images/tomate-pelado-inteiro-arco-bello-25-kilo-pmg-atacadista.jpg', gtin: '7898246522010' },
  { id: 456, name: 'TOMATE PELADO INTEIRO OLÉ 2,5 KILO', category: 'Conservas/Enlatados', price: 26.92, image: 'https://www.marquesvendaspmg.shop/images/tomate-pelado-inteiro-ole-25-kilo-pmg-atacadista.jpg', gtin: '7891032011347' },
  { id: 457, name: 'TOMATE PELADO INTEIRO PREDILECTA 2,5 KILO', category: 'Conservas/Enlatados', price: 0, image: 'https://www.marquesvendaspmg.shop/images/tomate-pelado-inteiro-predilecta-25-kilo-pmg-atacadista.jpg' },
  { id: 458, name: 'ASAS DE FRANGO CONGELADAS JUSSARA (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/asas-de-frango-congeladas-jussara-cx-20-kilo-pmg-atacadista.jpg' },
  { id: 459, name: 'BLANQUET DE PERU SADIA 1,75 KILO', category: 'Derivados de Ave', price: 87.68, image: 'https://www.marquesvendaspmg.shop/images/blanquet-de-peru-sadia-175-kilo-pmg-atacadista.jpg', gtin: '7893000696129' },
  { id: 460, name: 'BURGER CHICKEN DE FRANGO CONGELADO EMPANADO SUPREME SEARA 2 KILO (CX 3 PCT)', category: 'Derivados de Ave', price: 182.86, image: 'https://www.marquesvendaspmg.shop/images/burger-chicken-de-frango-congelado-empanado-supreme-seara-2-kilo-cx-3-pct-pmg-atacadista.jpg', gtin: '7894904285297' },
  { id: 461, name: 'CHICKEN DE FRANGO CONGELADO EMPANADO BAITA 1 KILO (CX 10 PCT)', category: 'Derivados de Ave', price: 181.59, image: 'https://www.marquesvendaspmg.shop/images/chicken-de-frango-congelado-empanado-baita-1-kilo-cx-10-pct-pmg-atacadista.jpg', gtin: '7898373970128' },
  { id: 462, name: 'CHICKEN DE FRANGO CONGELADO EMPANADO SUPREME SEARA 2,5 KILO (CX 2 PCT)', category: 'Derivados de Ave', price: 127.45, image: 'https://www.marquesvendaspmg.shop/images/chicken-de-frango-congelado-empanado-supreme-seara-25-kilo-cx-2-pct-pmg-atacadista.jpg', gtin: '7894904230648' },
  { id: 463, name: 'CLARA DE OVO PASTEURIZADA RESFRIADA ASA 1 KILO', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/clara-de-ovo-pasteurizada-resfriada-asa-1-kilo-pmg-atacadista.jpg' },
  { id: 464, name: 'CLARA DE OVO PASTEURIZADA RESFRIADA FLEISCHEGGS 1 KILO', category: 'Derivados de Ave', price: 35.83, image: 'https://www.marquesvendaspmg.shop/images/clara-de-ovo-pasteurizada-resfriada-fleischeggs-1-kilo-pmg-atacadista.jpg', gtin: '7898331010019' },
  { id: 465, name: 'CORAÇÃO DE FRANGO CONGELADO DIPLOMATA (CX 12 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coracao-de-frango-congelado-diplomata-cx-12-kilo-pmg-atacadista.jpg' },
  { id: 466, name: 'CORAÇÃO DE FRANGO CONGELADO ITABOM 1 KILO (CX 18 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coracao-de-frango-congelado-itabom-1-kilo-cx-18-kilo-pmg-atacadista.jpg' },
  { id: 467, name: 'COXAS E SOBRECOXAS DE FRANGO CONGELADAS COM OSSO A GOSTO (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coxas-e-sobrecoxas-de-frango-congeladas-com-osso-a-gosto-cx-20-kilo-pmg-atacadista.jpg' },
  { id: 468, name: 'COXAS E SOBRECOXAS DE FRANGO CONGELADAS COM OSSO MIRA (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coxas-e-sobrecoxas-de-frango-congeladas-com-osso-mira-cx-20-kilo-pmg-atacadista.jpg' },
  { id: 469, name: 'COXAS E SOBRECOXAS DE FRANGO CONGELADAS COM OSSO ROSAVES (CX 18 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coxas-e-sobrecoxas-de-frango-congeladas-com-osso-rosaves-cx-18-kilo-pmg-atacadista.jpg' },
  { id: 470, name: 'COXAS E SOBRECOXAS DE FRANGO TEMPERADAS CONGELADAS COM OSSO FRANGÃO FOODS (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coxas-e-sobrecoxas-de-frango-temperadas-congeladas-com-osso-frangao-foods-cx-20-kilo-pmg-atacadista.jpg' },
  { id: 471, name: 'COXINHAS DAS ASAS DE FRANGO CONGELADAS CANÇÃO (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coxinhas-das-asas-de-frango-congeladas-cancao-cx-20-kilo-pmg-atacadista.jpg' },
  { id: 472, name: 'COXINHAS DAS ASAS DE FRANGO CONGELADAS GUIBON (CX 18 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coxinhas-das-asas-de-frango-congeladas-guibon-cx-18-kilo-pmg-atacadista.jpg' },
  { id: 473, name: 'FILÉ DE COXAS E SOBRECOXAS DE FRANGO CONGELADO ABR (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-de-coxas-e-sobrecoxas-de-frango-congelado-abr-cx-20-kilo-pmg-atacadista.jpg' },
  { id: 474, name: 'FILÉ DE PEITO DE FRANGO CONGELADO COZIDO DESFIADO E TEMPERADO PIF PAF 4 KILO (CX 4 PCT)', category: 'Derivados de Ave', price: 602.26, image: 'https://www.marquesvendaspmg.shop/images/file-de-peito-de-frango-congelado-cozido-desfiado-e-temperado-pif-paf-4-kilo-cx-4-pct-pmg-atacadista.jpg', gtin: '7896581304490' },
  { id: 475, name: 'FILÉ DE PEITO DE FRANGO CONGELADO SEM OSSO SEM PELE COM SASSAMI A GOSTO (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-de-peito-de-frango-congelado-sem-osso-sem-pele-com-sassami-a-gosto-cx-20-kilo-pmg-atacadista.jpg' },
  { id: 476, name: 'FILÉ DE PEITO DE FRANGO CONGELADO SEM OSSO SEM PELE COM SASSAMI ABR (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-de-peito-de-frango-congelado-sem-osso-sem-pele-com-sassami-abr-cx-20-kilo-pmg-atacadista.jpg' },
  { id: 477, name: 'FILÉ DE PEITO DE FRANGO CONGELADO SEM OSSO SEM PELE COM SASSAMI JUSSARA (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-de-peito-de-frango-congelado-sem-osso-sem-pele-com-sassami-jussara-cx-20-kilo-pmg-atacadista.jpg' },
  { id: 478, name: 'FILÉ DE PEITO DE FRANGO CONGELADO SEM OSSO SEM PELE SEM SASSAMI CANÇÃO (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-de-peito-de-frango-congelado-sem-osso-sem-pele-sem-sassami-cancao-cx-20-kilo-pmg-atacadista.jpg', gtin: '7898208487050' },
  { id: 479, name: 'FILÉ DE PEITO DE FRANGO CONGELADO SEM OSSO SEM PELE SEM SASSAMI PIONEIRO (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-de-peito-de-frango-congelado-sem-osso-sem-pele-sem-sassami-pioneiro-cx-20-kilo-pmg-atacadista.jpg' },
  { id: 480, name: 'FILÉ DE PEITO DE FRANGO CONGELADO SEM OSSO SEM PELE SEM SASSAMI RICO (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-de-peito-de-frango-congelado-sem-osso-sem-pele-sem-sassami-rico-cx-20-kilo-pmg-atacadista.jpg', gtin: '7897791201296' },
  { id: 481, name: 'FILEZINHO SASSAMI DE FRANGO CONGELADO AURORA 1 KILO (CX 16 PCT)', category: 'Derivados de Ave', price: 287.53, image: 'https://www.marquesvendaspmg.shop/images/filezinho-sassami-de-frango-congelado-aurora-1-kilo-cx-16-pct-pmg-atacadista.jpg', gtin: '7891164015459' },
  { id: 482, name: 'FILEZINHO SASSAMI DE FRANGO CONGELADO CANÇÃO (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/filezinho-sassami-de-frango-congelado-cancao-cx-20-kilo-pmg-atacadista.jpg' },
  { id: 483, name: 'FILEZINHO SASSAMI DE FRANGO CONGELADO JAGUÁ 1 KILO (CX 20 PCT)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/filezinho-sassami-de-frango-congelado-jagua-1-kilo-cx-20-pct-pmg-atacadista.jpg' },
  { id: 484, name: 'FILEZINHO SASSAMI DE FRANGO CONGELADO PERDIGÃO 1 KILO (CX 16 PCT)', category: 'Derivados de Ave', price: 314.29, image: 'https://www.marquesvendaspmg.shop/images/filezinho-sassami-de-frango-congelado-perdigao-1-kilo-cx-16-pct-pmg-atacadista.jpg', gtin: '7891515503659' },
  { id: 485, name: 'FILEZINHO SASSAMI DE FRANGO CONGELADO SOMAVE 1 KILO (CX 18 PCT)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/filezinho-sassami-de-frango-congelado-somave-1-kilo-cx-18-pct-pmg-atacadista.jpg' },
  { id: 486, name: 'FILEZINHO SASSAMI DE FRANGO CONGELADO TEMPERADOS E EMPANADOS BAITA 1 KILO (CX 10 PCT)', category: 'Derivados de Ave', price: 250.55, image: 'https://www.marquesvendaspmg.shop/images/filezinho-sassami-de-frango-congelado-temperados-e-empanados-baita-1-kilo-cx-10-pct-pmg-atacadista.jpg', gtin: '7898373970111' },
  { id: 487, name: 'FILEZINHO SASSAMI DE FRANGO CONGELADO TEMPERADOS E EMPANADOS LAR 1,5 KILO (CX 4 PCT)', category: 'Derivados de Ave', price: 161.83, image: 'https://www.marquesvendaspmg.shop/images/filezinho-sassami-de-frango-congelado-temperados-e-empanados-lar-15-kilo-cx-4-pct-pmg-atacadista.jpg', gtin: '7896419715566' },
  { id: 488, name: 'FRANGO A PASSARINHO CONGELADO TEMPERADO ADORO 1 KILO (CX 20 PCT)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/frango-a-passarinho-congelado-temperado-adoro-1-kilo-cx-20-pct-pmg-atacadista.jpg' },
  { id: 489, name: 'FRANGO A PASSARINHO CONGELADO TEMPERADO ITABOM (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/frango-a-passarinho-congelado-temperado-itabom-cx-20-kilo-pmg-atacadista.jpg', gtin: '7898387636737' },
  { id: 490, name: 'FRANGO INTEIRO CONGELADO ALLIZ 2,5 KILO (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/frango-inteiro-congelado-alliz-25-kilo-cx-20-kilo-pmg-atacadista.jpg' },
  { id: 491, name: 'FRANGO INTEIRO CONGELADO MIRA 2,5 KILO (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/frango-inteiro-congelado-mira-25-kilo-cx-20-kilo-pmg-atacadista.jpg' },
  { id: 492, name: 'FRANGO INTEIRO CONGELADO NUTRIBEM 2,9 KILO (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/frango-inteiro-congelado-nutribem-29-kilo-cx-20-kilo-pmg-atacadista.jpg', gtin: '7898905837189' },
  { id: 493, name: 'FRANGO SEM MIÚDOS CARCAÇA CONGELADO ALLIZ 1,7 KILO (CX 17 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/frango-sem-miudos-carcaca-congelado-alliz-17-kilo-cx-17-kilo-pmg-atacadista.jpg' },
  { id: 494, name: 'GEMA DE OVO PASTEURIZADA RESFRIADA ASA 1 KILO', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/gema-de-ovo-pasteurizada-resfriada-asa-1-kilo-pmg-atacadista.jpg' },
  { id: 495, name: 'GEMA DE OVO PASTEURIZADA RESFRIADA FLEISCHEGGS 1 KILO', category: 'Derivados de Ave', price: 68.44, image: 'https://www.marquesvendaspmg.shop/images/gema-de-ovo-pasteurizada-resfriada-fleischeggs-1-kilo-pmg-atacadista.jpg', gtin: '7898331010057' },
  { id: 496, name: 'HAMBÚRGUER DE CARNE DE FRANGO EMPANADO LAR 100 G (CX 30 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-de-carne-de-frango-empanado-lar-100-g-cx-30-kilo-pmg-atacadista.jpg' },
  { id: 497, name: 'MEIO DAS ASAS DE FRANGO TULIPAS CONGELADAS TEMPERADAS ADORO 1 KILO (CX 20 PCT)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/meio-das-asas-de-frango-tulipas-congeladas-temperadas-adoro-1-kilo-cx-20-pct-pmg-atacadista.jpg' },
  { id: 498, name: 'MEIO DAS ASAS DE FRANGO TULIPAS CONGELADAS TEMPERADAS FRANGÃO FOODS (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/meio-das-asas-de-frango-tulipas-congeladas-temperadas-frangao-foods-cx-20-kilo-pmg-atacadista.jpg' },
  { id: 499, name: 'MEIO DAS ASAS DE FRANGO TULIPAS CONGELADAS TEMPERADAS ITABOM (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/meio-das-asas-de-frango-tulipas-congeladas-temperadas-itabom-cx-20-kilo-pmg-atacadista.jpg' },
  { id: 500, name: 'OVO INTEGRAL PASTEURIZADO RESFRIADO ASA 1 KILO', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/ovo-integral-pasteurizado-resfriado-asa-1-kilo-pmg-atacadista.jpg' },
  { id: 501, name: 'OVO INTEGRAL PASTEURIZADO RESFRIADO FLEISCHEGGS 1 KILO', category: 'Derivados de Ave', price: 35.83, image: 'https://www.marquesvendaspmg.shop/images/ovo-integral-pasteurizado-resfriado-fleischeggs-1-kilo-pmg-atacadista.jpg', gtin: '7898331010033' },
  { id: 502, name: 'OVOS BRANCOS TIPO GRANDE MODELO 60 UN (CX 2 BDJ)', category: 'Derivados de Ave', price: 41.97, image: 'https://www.marquesvendaspmg.shop/images/ovos-brancos-tipo-grande-modelo-60-un-cx-2-bdj-pmg-atacadista.jpg', gtin: '7898359990218' },
  { id: 503, name: 'OVOS DE CODORNA GRANJA SÃO PAULO 1 KILO', category: 'Derivados de Ave', price: 30.65, image: 'https://www.marquesvendaspmg.shop/images/ovos-de-codorna-granja-sao-paulo-1-kilo-pmg-atacadista.jpg', gtin: '7898608170026' },
  { id: 504, name: 'OVOS DE CODORNA LOUREIRO 900 G', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/ovos-de-codorna-loureiro-900-g-pmg-atacadista.jpg' },
  { id: 505, name: 'PEITO DE FRANGO CONGELADO COM OSSO MIRA (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/peito-de-frango-congelado-com-osso-mira-cx-20-kilo-pmg-atacadista.jpg' },
  { id: 506, name: 'PEITO DE FRANGO CONGELADO COM OSSO NUTRIBEM (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/peito-de-frango-congelado-com-osso-nutribem-cx-20-kilo-pmg-atacadista.jpg', gtin: '7898905837202' },
  { id: 507, name: 'PEITO DE FRANGO CONGELADO COZIDO DESFIADO ALFAMA 1 KILO (CX 6 PCT)', category: 'Derivados de Ave', price: 202.95, image: 'https://www.marquesvendaspmg.shop/images/peito-de-frango-congelado-cozido-desfiado-alfama-1-kilo-cx-6-pct-pmg-atacadista.jpg', gtin: '7898952379755' },
  { id: 508, name: 'PEITO DE FRANGO DEFUMADO SEM OSSO CERATTI 2,3 KILO', category: 'Derivados de Ave', price: 96.33, image: 'https://www.marquesvendaspmg.shop/images/peito-de-frango-defumado-sem-osso-ceratti-23-kilo-pmg-atacadista.jpg', gtin: '7898907632355' },
  { id: 509, name: 'PEITO DE PERU REZENDE 2.5 KG', category: 'Derivados de Ave', price: 55.26, image: 'https://www.marquesvendaspmg.shop/images/peito-de-peru-rezende-25-kilo-pmg-atacadista.jpg', gtin: '7894904578108' },
  { id: 510, name: 'PEITO DE PERU SADIA 2.5 KG', category: 'Derivados de Ave', price: 69.52, image: 'https://www.marquesvendaspmg.shop/images/peito-de-peru-sadia-25-kilo-pmg-atacadista.jpg', gtin: '7893000696204' },
  { id: 511, name: 'PEITO DE PERU SEARA 2.5 KG', category: 'Derivados de Ave', price: 58.18, image: 'https://www.marquesvendaspmg.shop/images/peito-de-peru-seara-25-kilo-pmg-atacadista.jpg', gtin: '7894904072408' },
  { id: 512, name: 'SOBRECOXAS DE FRANGO CONGELADAS COM OSSO ADORO (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/sobrecoxas-de-frango-congeladas-com-osso-adoro-cx-20-kilo-pmg-atacadista.jpg' },
  { id: 513, name: 'SOBRECOXAS DE FRANGO CONGELADAS COM OSSO INTERFOLHADAS ALLIZ (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/sobrecoxas-de-frango-congeladas-com-osso-interfolhadas-alliz-cx-20-kilo-pmg-atacadista.jpg' },
  { id: 514, name: 'SOBRECOXAS DE FRANGO CONGELADAS COM OSSO INTERFOLHADAS CANÇÃO (CX 18 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/sobrecoxas-de-frango-congeladas-com-osso-interfolhadas-cancao-cx-18-kilo-pmg-atacadista.jpg' },
  { id: 515, name: 'SOBRECOXAS DE FRANGO CONGELADAS COM OSSO RICO (CX 20 KILO)', category: 'Derivados de Ave', price: 196.80, image: 'https://www.marquesvendaspmg.shop/images/sobrecoxas-de-frango-congeladas-com-osso-rico-cx-20-kilo-pmg-atacadista.jpg', gtin: '7897791200626' },
  { id: 516, name: 'STEAK DE FRANGO EMPANADO CONGELADO REZENDE 100 G (CX 72 UN)', category: 'Derivados de Ave', price: 119.49, image: 'https://www.marquesvendaspmg.shop/images/steak-de-frango-congelado-rezende-100-g-cx-72-un-pmg-atacadista.jpg', gtin: '27897562308678' },
  { id: 517, name: 'ACÉM BOVINO RESFRIADO BOI BRASIL 11 KG', category: 'Derivados de Bovino', price: 39.36, image: 'https://www.marquesvendaspmg.shop/images/acem-bovino-resfriado-boi-brasil-9-kg-pmg-atacadista.jpg', gtin: '7899782700030' },
  { id: 520, name: 'ALCATRA COM MAMINHA BOVINA RESFRIADA BOI BRASIL 5 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/alcatra-com-maminha-bovina-resfriada-boi-brasil-5-kg-pmg-atacadista.jpg' },
  { id: 521, name: 'ALCATRA COM MAMINHA BOVINA RESFRIADA NOSSO BEEF FRIGO NOSSO 6 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/alcatra-com-maminha-bovina-resfriada-nosso-beef-frigo-nosso-6-kg-pmg-atacadista.jpg' },
  { id: 522, name: 'ALMÔNDEGA AVES E BOVINA CONGELADA BRASA 1 KG', category: 'Derivados de Bovino', price: 22.87, image: 'https://www.marquesvendaspmg.shop/images/almondega-aves-e-bovina-congelada-brasa-1-kg-pmg-atacadista.jpg', gtin: '7898600721776' },
  { id: 523, name: 'ALMÔNDEGA BOVINA ANGUS CONGELADA BRASA 500 G', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/almondega-bovina-angus-congelada-brasa-500-g-pmg-atacadista.jpg', gtin: '7898600721912' },
  { id: 524, name: 'ARANHA DA ALCATRA BOVINA CONGELADA BOI BRASIL 2 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/aranha-da-alcatra-bovina-congelada-boi-brasil-2-kg-pmg-atacadista.jpg' },
  { id: 525, name: 'ARANHA DA ALCATRA BOVINA CONGELADA TODA HORA PLENA 1.5 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/aranha-da-alcatra-bovina-congelada-toda-hora-plena-15-kg-pmg-atacadista.jpg' },
  { id: 526, name: 'CAPA DE FILÉ BOVINA RESFRIADA NOSSO BEEF FRIGO NOSSO 2 KG', category: 'Derivados de Bovino', price: 38.13, image: 'https://www.marquesvendaspmg.shop/images/capa-de-file-bovina-resfriada-nosso-beef-frigo-nosso-2-kg-pmg-atacadista.jpg' },
  { id: 527, name: 'CARNE DE SOL BOVINA CONGELADA DESFIADA ALFAMA 1 KILO', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/carne-de-sol-bovina-congelada-desfiada-alfama-1-kg-pmg-atacadista.jpg', gtin: '7898673792048' },
  { id: 528, name: 'CARNE MOÍDA BOVINA CONGELADA BOI FORTE 1 KILO', category: 'Derivados de Bovino', price: 23.45, image: 'https://www.marquesvendaspmg.shop/images/carne-moida-bovina-congelada-acem-boi-forte-1-kg-pmg-atacadista.jpg', gtin: '0040141762894' },
  { id: 529, name: 'CARNE MOÍDA BOVINA CONGELADA ALFAMA 1 KILO', category: 'Derivados de Bovino', price: 35.67, image: 'https://www.marquesvendaspmg.shop/images/carne-moida-bovina-congelada-alfama-1-kg-pmg-atacadista.jpg', gtin: '7898978666105' },
  { id: 531, name: 'CARNE MOÍDA BOVINA CONGELADA PATINHO BOI FORTE 1 KILO', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/carne-moida-bovina-congelada-patinho-boi-forte-1-kg-pmg-atacadista.jpg' },
  { id: 532, name: 'CARNE MOÍDA BOVINA CONGELADA PATINHO MESTRO 1 KILO', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/carne-moida-bovina-congelada-patinho-mestro-1-kg-pmg-atacadista.jpg' },
  { id: 533, name: 'CARNE SECA BOVINA CONGELADA DESFIADA ALFAMA 1 KILO', category: 'Derivados de Bovino', price: 70.81, image: 'https://www.marquesvendaspmg.shop/images/carne-seca-bovina-congelada-desfiada-alfama-1-kg-pmg-atacadista.jpg', gtin: '7898952379731' },
  { id: 534, name: 'CARNE SECA BOVINA DESFIADA REFOGADA TEMPERADA RG 300 G', category: 'Derivados de Bovino', price: 37.87, image: 'https://www.marquesvendaspmg.shop/images/carne-seca-bovina-desfiada-refogada-temperada-rg-300-g-pmg-atacadista.jpg', gtin: '7897911421221' },
  { id: 535, name: 'CARNE SECA BOVINA DIANTEIRO JORDANÉSIA 1 KILO', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/carne-seca-bovina-dianteiro-jordanesia-1-kg-pmg-atacadista.jpg', gtin: '7898626450544' },
  { id: 536, name: 'CARNE SECA BOVINA GRANDE DIANTEIRO JORDANÉSIA 5 KILO', category: 'Derivados de Bovino', price: 265.17, image: 'https://www.marquesvendaspmg.shop/images/carne-seca-bovina-grande-dianteiro-jordanesia-5-kg-pmg-atacadista.jpg', gtin: '7898626450506' },
  { id: 537, name: 'CARNE SECA BOVINA GRANDE DIANTEIRO REAL SABOR 5 KILO', category: 'Derivados de Bovino', price: 263.17, image: 'https://www.marquesvendaspmg.shop/images/carne-seca-bovina-grande-dianteiro-real-sabor-5-kg-pmg-atacadista.jpg', gtin: '7898953297478' },
  { id: 538, name: 'CARNE SECA BOVINA GRANDE TRASEIRO JORDANÉSIA 5 KILO', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/carne-seca-bovina-grande-traseiro-jordanesia-5-kg-pmg-atacadista.jpg', gtin: '7898626450513' },
  { id: 539, name: 'CARNE SECA BOVINA GRANDE TRASEIRO PAULISTINHA 5 KILO', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/carne-seca-bovina-grande-traseiro-paulistinha-5-kg-pmg-atacadista.jpg' },
  { id: 540, name: 'CARNE SECA BOVINA GRANDE TRASEIRO REAL SABOR 5 KILO', category: 'Derivados de Bovino', price: 285.16, image: 'https://www.marquesvendaspmg.shop/images/carne-seca-bovina-grande-traseiro-real-sabor-5-kg-pmg-atacadista.jpg', gtin: '7898953297553' },
  { id: 541, name: 'CARNE SECA BOVINA TRASEIRO REAL SABOR 1 KILO', category: 'Derivados de Bovino', price: 57.30, image: 'https://www.marquesvendaspmg.shop/images/carne-seca-bovina-traseiro-real-sabor-1-kg-pmg-atacadista.jpg', gtin: '7898953297546' },
  { id: 542, name: 'CONTRA FILÉ BOVINO RESFRIADO COM NOIX BOI BRASIL 3 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/contra-file-bovino-resfriado-com-noix-boi-brasil-3-kg-pmg-atacadista.jpg', gtin: '7899782700689' },
  { id: 543, name: 'CONTRA FILÉ BOVINO RESFRIADO COM NOIX GOLD BEEF 3 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/contra-file-bovino-resfriado-com-noix-gold-beef-3-kg-pmg-atacadista.jpg' },
  { id: 544, name: 'CONTRA FILÉ BOVINO RESFRIADO SEM NOIX BOI BRASIL 5 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/contra-file-bovino-resfriado-sem-noix-boi-brasil-4-kg-pmg-atacadista.jpg', gtin: '7899782700719' },
  { id: 545, name: 'CORDÃO DO FILÉ MIGNON BOVINO CONGELADO BOI BRASIL 2.4 KG', category: 'Derivados de Bovino', price: 36.90, image: 'https://www.marquesvendaspmg.shop/images/cordao-do-file-mignon-bovino-congelado-boi-brasil-3-kg-pmg-atacadista.jpg', gtin: '7899782702997' },
  { id: 546, name: 'COSTELA BOVINA CONGELADA DESFIADA ALFAMA 1 KILO', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/costela-bovina-congelada-desfiada-alfama-1-kg-pmg-atacadista.jpg', gtin: '7898673790259' },
  { id: 547, name: 'COSTELA BOVINA CONGELADA EM TIRAS COM OSSO SERRADA FRIGO NOSSO 2 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/costela-bovina-congelada-em-tiras-com-osso-frigo-nosso-2-kg-pmg-atacadista.jpg' },
  { id: 548, name: 'COSTELA BOVINA CONGELADA EM TIRAS SERRADA COM OSSO FRIGONOSSA 2.5 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/costela-bovina-congelada-em-tiras-serrada-com-osso-frigonossa-25-kg-pmg-atacadista.jpg' },
  { id: 549, name: 'COSTELA BOVINA CONGELADA JANELA COM OSSO GOLD BEEF PRIME GRILL 5 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/costela-bovina-congelada-janela-com-osso-gold-beef-prime-grill-5-kg-pmg-atacadista.jpg' },
  { id: 550, name: 'COSTELA BOVINA CONGELADA ROJÃO MINGA COM OSSO FRIGO NOSSO 10 KG', category: 'Derivados de Bovino', price: 27.68, image: 'https://www.marquesvendaspmg.shop/images/costela-bovina-congelada-rojao-minga-com-osso-frigo-nosso-9-kg-pmg-atacadista.jpg' },
  { id: 551, name: 'COSTELA BOVINA CONGELADA ROJÃO MINGA COM OSSO PLENA 7 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/costela-bovina-congelada-rojao-minga-com-osso-plena-7-kg-pmg-atacadista.jpg' },
  { id: 552, name: 'COXÃO DURO BOVINO RESFRIADO NOSSO BEEF FRIGO NOSSO 5 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coxao-duro-bovino-resfriado-nosso-beef-frigo-nosso-5-kg-pmg-atacadista.jpg' },
  { id: 555, name: 'COXÃO MOLE BOVINO RESFRIADO NOSSO BEEF FRIGO NOSSO 10 KG', category: 'Derivados de Bovino', price: 46.74, image: 'https://www.marquesvendaspmg.shop/images/coxao-mole-bovino-resfriado-nosso-beef-frigo-nosso-9-kg-pmg-atacadista.jpg' },
  { id: 556, name: 'CUPIM BOVINO CONGELADO DESFIADO ALFAMA 1 KILO', category: 'Derivados de Bovino', price: 71.60, image: 'https://www.marquesvendaspmg.shop/images/cupim-bovino-congelado-desfiado-alfama-1-kg-pmg-atacadista.jpg', gtin: '7898673791232' },
  { id: 557, name: 'CUPIM BOVINO CONGELADO TIPO B FRIGO NOSSO 8.5 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/cupim-bovino-congelado-tipo-b-frigo-nosso-85-kg-pmg-atacadista.jpg' },
  { id: 558, name: 'CUPIM BOVINO CONGELADO TIPO B MONDELLI 5 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/cupim-bovino-congelado-tipo-b-mondelli-5-kg-pmg-atacadista.jpg' },
  { id: 559, name: 'CUPIM BOVINO CONGELADO TIPO B PLENA 4 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/cupim-bovino-congelado-tipo-b-plena-4-kg-pmg-atacadista.jpg' },
  { id: 560, name: 'FÍGADO BOVINO CONGELADO FRIGO NOSSO 5 KG', category: 'Derivados de Bovino', price: 15.38, image: 'https://www.marquesvendaspmg.shop/images/figado-bovino-congelado-frigo-nosso-45-kg-pmg-atacadista.jpg' },
  { id: 561, name: 'FILÉ MIGNON BOVINO RESFRIADO "3 / 4" SEM CORDÃO FRIGORAÇA 1.5 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-mignon-bovino-resfriado-3-4-sem-cordao-frigoraca-15-kg-pmg-atacadista.jpg' },
  { id: 563, name: 'FILÉ MIGNON BOVINO RESFRIADO "4 / 5" SEM CORDÃO NOSSO GRILL FRIGO NOSSO 2 KG', category: 'Derivados de Bovino', price: 102.09, image: 'https://www.marquesvendaspmg.shop/images/file-mignon-bovino-resfriado-4-5-sem-cordao-nosso-grill-frigo-nosso-2-kg-pmg-atacadista.jpg', gtin: '7898626450124' },
  { id: 564, name: 'FRALDINHA BOVINA RESFRIADA BOI BRASIL 1.2 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/fraldinha-bovina-resfriada-boi-brasil-12-kg-pmg-atacadista.jpg' },
  { id: 565, name: 'HAMBÚRGUER DE CARNE BOVINA COSTELA MATURATTA FRIBOI 180 G (CX 18 UN)', category: 'Derivados de Bovino', price: 121.77, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-de-carne-bovina-costela-maturatta-friboi-180-g-cx-18-un-pmg-atacadista.jpg', gtin: '7896031201393' },
  { id: 566, name: 'HAMBÚRGUER DE CARNE BOVINA FRALDINHA MATURATTA FRIBOI 180 G (CX 18 UN)', category: 'Derivados de Bovino', price: 135.79, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-de-carne-bovina-fraldinha-maturatta-friboi-180-g-cx-18-un-pmg-atacadista.jpg', gtin: '7896031201423' },
  { id: 567, name: 'HAMBÚRGUER DE CARNE BOVINA MISTER BEEF 100 G (CX 32 UN)', category: 'Derivados de Bovino', price: 113.14, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-de-carne-bovina-mister-beef-100-g-cx-32-un-pmg-atacadista.jpg', gtin: '7896780400207' },
  { id: 568, name: 'HAMBÚRGUER DE CARNE BOVINA PICANHA MATURATTA FRIBOI 180 G (CX 18 UN)', category: 'Derivados de Bovino', price: 130.38, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-de-carne-bovina-picanha-maturatta-friboi-180-g-cx-18-un-pmg-atacadista.jpg', gtin: '7896031201409' },
  { id: 569, name: 'HAMBÚRGUER DE CARNE BOVINA SABOR PICANHA MISTER BEEF 120 G (CX 20 UN)', category: 'Derivados de Bovino', price: 98.63, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-de-carne-bovina-sabor-picanha-mister-beef-120-g-cx-20-un-pmg-atacadista.jpg', gtin: '7896780400467' },
  { id: 570, name: 'HAMBÚRGUER DE CARNE DE FRANGO E CARNE SUÍNA REZENDE 56 G (CX 36 UN)', category: 'Derivados de Bovino', price: 33.71, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-de-carne-de-frango-e-carne-suina-rezende-56-g-cx-36-un-pmg-atacadista.jpg' },
  { id: 571, name: 'HAMBÚRGUER DE PROTEÍNA VEGETAL SABOR CARNE INCRÍVEL 113 G (CX 24 UN)', category: 'Derivados de Bovino', price: 168.27, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-de-proteina-vegetal-sabor-carne-incrivel-113-g-cx-24-un-pmg-atacadista.jpg', gtin: '7894904277964' },
  { id: 572, name: 'HAMBÚRGUER GRANDE DE CARNE BOVINA ANGUS BRASA BURGUERS 120 G (CX 30 UN)', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-grande-de-carne-bovina-angus-brasa-burguers-120-g-cx-30-un-pmg-atacadista.jpg' },
  { id: 573, name: 'HAMBÚRGUER GRANDE DE CARNE BOVINA E AVES SABOR PICANHA BRASA BURGUERS 120 G (CX 30 UN)', category: 'Derivados de Bovino', price: 72.45, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-grande-de-carne-bovina-e-aves-sabor-picanha-brasa-burguers-120-g-cx-30-un-pmg-atacadista.jpg', gtin: '7898600721745' },
  { id: 574, name: 'HAMBÚRGUER GRANDE DE CARNE BOVINA E AVES TRADICIONAL BRASA BURGUERS 120 G (CX 30 UN)', category: 'Derivados de Bovino', price: 68.96, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-grande-de-carne-bovina-e-aves-tradicional-brasa-burguers-120-g-cx-30-un-pmg-atacadista.jpg', gtin: '17898600720172' },
  { id: 575, name: 'HAMBÚRGUER GRANDE DE CARNE BOVINA GOURMET MISTER BEEF 150 G (CX 20 UN)', category: 'Derivados de Bovino', price: 112.32, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-grande-de-carne-bovina-gourmet-mister-beef-150-g-cx-20-un-pmg-atacadista.jpg', gtin: '7896780401013' },
  { id: 576, name: 'HAMBÚRGUER MÉDIO DE CARNE BOVINA COSTELA ALFAMA 150 G (CX 24 UN)', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-medio-de-carne-bovina-costela-alfama-150-g-cx-24-un-pmg-atacadista.jpg' },
  { id: 577, name: 'HAMBÚRGUER MÉDIO DE CARNE BOVINA E AVES SABOR PICANHA BRASA BURGUERS 90 G (CX 36 UN)', category: 'Derivados de Bovino', price: 65.19, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-medio-de-carne-bovina-e-aves-sabor-picanha-brasa-burguers-90-g-cx-36-un-pmg-atacadista.jpg', gtin: '7898600721738' },
  { id: 578, name: 'HAMBÚRGUER MÉDIO DE CARNE BOVINA E AVES TRADICIONAL BRASA BURGUERS 90 G (CX 36 UN)', category: 'Derivados de Bovino', price: 62.09, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-medio-de-carne-bovina-e-aves-tradicional-brasa-burguers-90-g-cx-36-un-pmg-atacadista.jpg', gtin: '17898600720134' },
  { id: 579, name: 'HAMBÚRGUER MÉDIO DE CARNE BOVINA SABOR CHURRASCO BRASA BURGUERS 90 G (CX 36 UN)', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-medio-de-carne-bovina-sabor-churrasco-brasa-burguers-90-g-cx-36-un-pmg-atacadista.jpg' },
  { id: 580, name: 'HAMBÚRGUER MÉDIO DE CARNE DE AVES E BOVINA COM SOJA MISTER BEEF 90 G (CX 36 UN)', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-medio-de-carne-de-aves-e-bovina-com-soja-mister-beef-90-g-cx-36-un-pmg-atacadista.jpg' },
  { id: 582, name: 'HAMBÚRGUER MÉDIO DE CARNE DE FRANGO E CARNE BOVINA TEXAS BURGUER SEARA 90 G (CX 36 UN)', category: 'Derivados de Bovino', price: 58.45, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-medio-de-carne-de-frango-e-carne-bovina-texas-burguer-seara-90-g-cx-36-un-pmg-atacadista.jpg', gtin: '7894904687992' },
  { id: 583, name: 'HAMBÚRGUER PEQUENO DE CARNE BOVINA E AVES TRADICIONAL BRASA BURGUERS 56 G (CX 36 UN)', category: 'Derivados de Bovino', price: 38.63, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-pequeno-de-carne-bovina-e-aves-tradicional-brasa-burguers-56-g-cx-36-un-pmg-atacadista.jpg', gtin: '7898600721783' },
  { id: 584, name: 'HAMBÚRGUER PEQUENO DE CARNE BOVINA SMASH MISTER BEEF 75 G (CX 36 UN)', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-pequeno-de-carne-bovina-smash-mister-beef-75-g-cx-36-un-pmg-atacadista.jpg' },
  { id: 585, name: 'HAMBÚRGUER PEQUENO DE CARNE DE AVES E BOVINA COM SOJA MISTER BEEF 56 G (CX 36 UN)', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-pequeno-de-carne-de-aves-e-bovina-com-soja-mister-beef-56-g-cx-36-un-pmg-atacadista.jpg' },
  { id: 586, name: 'HAMBÚRGUER PEQUENO DE CARNE DE FRANGO CARNE SUÍNA E CARNE BOVINA FAROESTE BURGER AURORA 56 G (CX 36 UN)', category: 'Derivados de Bovino', price: 46.95, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-pequeno-de-carne-de-frango-carne-suina-e-carne-bovina-faroeste-burger-aurora-56-g-cx-36-u-pmg-atacadista.jpg', gtin: '7891164020149' },
  { id: 587, name: 'HAMBÚRGUER PEQUENO DE CARNE DE FRANGO E CARNE BOVINA TEXAS BURGUER SEARA 56 G (CX 36 UN)', category: 'Derivados de Bovino', price: 36.23, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-pequeno-de-carne-de-frango-e-carne-bovina-texas-burguer-seara-56-g-cx-36-un-pmg-atacadista.jpg', gtin: '7894904500383' },
  { id: 589, name: 'LAGARTO BOVINO RESFRIADO NOSSO BEEF FRIGO NOSSO 2 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/lagarto-bovino-resfriado-nosso-beef-frigo-nosso-2-kg-pmg-atacadista.jpg', gtin: '7898626450162' },
  { id: 591, name: 'MAMINHA DA ALCATRA BOVINA RESFRIADA JORDANÉSIA 1.2 KG', category: 'Derivados de Bovino', price: 60.27, image: 'https://www.marquesvendaspmg.shop/images/maminha-da-alcatra-bovina-resfriada-jordanesia-12-kg-pmg-atacadista.jpg' },
  { id: 592, name: 'MIOLO DA ALCATRA BOVINA RESFRIADO JORDANÉSIA 3 KG', category: 'Derivados de Bovino', price: 59.04, image: 'https://www.marquesvendaspmg.shop/images/miolo-da-alcatra-bovina-resfriado-jordanesia-35-kg-pmg-atacadista.jpg' },
  { id: 594, name: 'MÚSCULO DO TRASEIRO BOVINO RESFRIADO SEM OSSO BOI BRASIL 3.5 KG', category: 'Derivados de Bovino', price: 36.90, image: 'https://www.marquesvendaspmg.shop/images/musculo-do-traseiro-bovino-resfriado-sem-osso-boi-brasil-35-kg-pmg-atacadista.jpg', gtin: '7899782702188' },
  { id: 595, name: 'MÚSCULO DO TRASEIRO BOVINO RESFRIADO SEM OSSO FRIGO NOSSO 4 KG', category: 'Derivados de Bovino', price: 38.01, image: 'https://www.marquesvendaspmg.shop/images/musculo-do-traseiro-bovino-resfriado-sem-osso-frigo-nosso-35-kg-pmg-atacadista.jpg' },
  { id: 596, name: 'PALETA BOVINA RESFRIADA SEM OSSO E SEM MÚSCULO BOI BRASIL 9 KG', category: 'Derivados de Bovino', price: 40.59, image: 'https://www.marquesvendaspmg.shop/images/paleta-bovina-resfriada-sem-osso-e-sem-musculo-boi-brasil-9-kg-pmg-atacadista.jpg', gtin: '7899782702256' },
  { id: 597, name: 'PASTRAMI BOVINO COZIDO E DEFUMADO CERATTI 1.5 KG', category: 'Derivados de Bovino', price: 138.83, image: 'https://www.marquesvendaspmg.shop/images/pastrami-bovino-cozido-e-defumado-ceratti-15-kg-pmg-atacadista.jpg', gtin: '7898907632058' },
  { id: 599, name: 'PATINHO BOVINO RESFRIADO BOI BRASIL 5 KG', category: 'Derivados de Bovino', price: 46.13, image: 'https://www.marquesvendaspmg.shop/images/patinho-bovino-resfriado-boi-brasil-5-kg-pmg-atacadista.jpg', gtin: '7899782702454' },
  { id: 600, name: 'PATINHO BOVINO RESFRIADO JORDANÉSIA 5 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/patinho-bovino-resfriado-jordanesia-5-kg-pmg-atacadista.jpg' },
  { id: 601, name: 'PEITO BOVINO RESFRIADO SEM OSSO FRIGO NOSSO 6.5 KG', category: 'Derivados de Bovino', price: 39.36, image: 'https://www.marquesvendaspmg.shop/images/peito-bovino-resfriado-sem-osso-frigo-nosso-65-kg-pmg-atacadista.jpg' },
  { id: 602, name: 'PICANHA BOVINA RESFRIADA DEFUMADA CERATTI 1 KG', category: 'Derivados de Bovino', price: 236.54, image: 'https://www.marquesvendaspmg.shop/images/picanha-bovina-resfriada-defumada-ceratti-1-kg-pmg-atacadista.jpg', gtin: '7898907632041' },
  { id: 603, name: 'PICANHA BOVINA RESFRIADA TIPO A BOI BRASIL 1.3 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/picanha-bovina-resfriada-tipo-a-boi-brasil-13-kg-pmg-atacadista.jpg' },
  { id: 605, name: 'QUEIJO CRISPY BURGER SEARA GOURMET 100 G (CX 26 UN)', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/queijo-crispy-burger-seara-gourmet-100-g-cx-26-un-pmg-atacadista.jpg' },
  { id: 606, name: 'RABO BOVINO CONGELADO BOI BRASIL 1.6 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/rabo-bovino-congelado-boi-brasil-2-kg-pmg-atacadista.jpg' },
  { id: 608, name: 'BASE CULINÁRIA 25% DE GORDURA LECO 1 KILO (CX 12 UN)', category: 'Derivados de Leite', price: 177.01, image: 'https://www.marquesvendaspmg.shop/images/base-culinaria-leco-1-kilo-cx-12-un-pmg-atacadista.jpg', gtin: '7892999270020' },
  { id: 609, name: 'CHANTILLY DECOR UP DELUXE 1 L', category: 'Derivados de Leite', price: 26.12, image: 'https://www.marquesvendaspmg.shop/images/chantilly-decor-up-deluxe-1-l-pmg-atacadista.jpg', gtin: '7898965864064' },
  { id: 610, name: 'CHANTILLY GRAN FINALE 1 L', category: 'Derivados de Leite', price: 26.29, image: 'https://www.marquesvendaspmg.shop/images/chantilly-gran-finale-1-l-pmg-atacadista.jpg', gtin: '7898331012150' },
  { id: 611, name: 'CHANTILLY SPRAY GRAN FINALE 250 G', category: 'Derivados de Leite', price: 24.99, image: 'https://www.marquesvendaspmg.shop/images/chantilly-spray-gran-finale-250-g-pmg-atacadista.jpg', gtin: '7898331012662' },
  { id: 612, name: 'CHANTILLY SPRAY POLENGHI 250 G', category: 'Derivados de Leite', price: 25.75, image: 'https://www.marquesvendaspmg.shop/images/chantilly-spray-polenghi-250-g-pmg-atacadista.jpg', gtin: '7891143019089' },
  { id: 613, name: 'CHANTY MIX AMÉLIA 1 L', category: 'Derivados de Leite', price: 22.43, image: 'https://www.marquesvendaspmg.shop/images/chanty-mix-amelia-1-l-pmg-atacadista.jpg', gtin: '7896096007688' },
  { id: 614, name: 'CHEDDAR FATIADO PROCESSADO 160 FATIAS POLENGHI "2,27" KILO', category: 'Derivados de Leite', price: 91.18, image: 'https://www.marquesvendaspmg.shop/images/cheddar-fatiado-processado-160-fatias-polenghi-227-kilo-pmg-atacadista.jpg', gtin: '7891143018495' },
  { id: 615, name: 'CHEDDAR FATIADO PROCESSADO 160 FATIAS VIGOR 2,24 KILO', category: 'Derivados de Leite', price: 89.68, image: 'https://www.marquesvendaspmg.shop/images/cheddar-fatiado-processado-160-fatias-vigor-224-kilo-pmg-atacadista.jpg', gtin: '7896625210176' },
  { id: 616, name: 'CHEDDAR FATIADO PROCESSADO 184 FATIAS SCHREIBER 2,27 KILO', category: 'Derivados de Leite', price: 101.27, image: 'https://www.marquesvendaspmg.shop/images/cheddar-fatiado-processado-184-fatias-schreiber-227-kilo-pmg-atacadista.jpg', gtin: '7898258810273' },
  { id: 620, name: 'CREAM CHEESE CATUPIRY 1,2 KILO', category: 'Derivados de Leite', price: 43.22, image: 'https://www.marquesvendaspmg.shop/images/cream-cheese-catupiry-12-kilo-pmg-atacadista.jpg', gtin: '7896353300521' },
  { id: 621, name: 'CREAM CHEESE COROCHEESE CORONATA 1,2 KILO', category: 'Derivados de Leite', price: 34.19, image: 'https://www.marquesvendaspmg.shop/images/cream-cheese-corocheese-coronata-12-kilo-pmg-atacadista.jpg', gtin: '7896728985391' },
  { id: 622, name: 'CREAM CHEESE DANÚBIO 1 KILO', category: 'Derivados de Leite', price: 33.01, image: 'https://www.marquesvendaspmg.shop/images/cream-cheese-danubio-1-kilo-pmg-atacadista.jpg', gtin: '7896068943730' },
  { id: 623, name: 'CREAM CHEESE IPANEMA 1,2 KILO', category: 'Derivados de Leite', price: 34.25, image: 'https://www.marquesvendaspmg.shop/images/cream-cheese-ipanema-12-kilo-pmg-atacadista.jpg', gtin: '7896114100636' },
  { id: 625, name: 'CREAM CHEESE PEQUENO SCALA 150 G', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/cream-cheese-pequeno-scala-150-g-pmg-atacadista.jpg', gtin: '7898039680811' },
  { id: 626, name: 'CREAM CHEESE PHILADELPHIA 3,6 KILO', category: 'Derivados de Leite', price: 157.15, image: 'https://www.marquesvendaspmg.shop/images/cream-cheese-philadelphia-36-kilo-pmg-atacadista.jpg', gtin: '7622202306907' },
  { id: 627, name: 'CREAM CHEESE PHILADELPHIA 1,5 KILO', category: 'Derivados de Leite', price: 72.80, image: 'https://www.marquesvendaspmg.shop/images/cream-cheese-philadelphia-15-kilo-pmg-atacadista.jpg', gtin: '7622300444242' },
  { id: 628, name: ' CREAM CHEESE POLENGHI (BD 3,6 KILO)', category: 'Derivados de Leite', price: 164.46, image: 'https://www.marquesvendaspmg.shop/images/cream-cheese-polenghi-36-kilo-pmg-atacadista.jpg', gtin: '7891143012554' },
  { id: 629, name: 'CREAM CHEESE POLENGHI 1 KILO', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/cream-cheese-polenghi-1-kilo-pmg-atacadista.jpg' },
  { id: 630, name: 'CREAM CHEESE SACHÊ DANÚBIO 18 G (CX 144 UN)', category: 'Derivados de Leite', price: 153.03, image: 'https://www.marquesvendaspmg.shop/images/cream-cheese-sache-danubio-18-g-cx-144-un-pmg-atacadista.jpg', gtin: '17896068000195' },
  { id: 631, name: 'CREAM CHEESE SACHÊ PRESIDENT 18 G (CX 120 UN)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/cream-cheese-sache-president-18-g-cx-120-un-pmg-atacadista.jpg' },
  { id: 632, name: 'CREAM CHEESE SCALA 1,2 KILO', category: 'Derivados de Leite', price: 42.05, image: 'https://www.marquesvendaspmg.shop/images/cream-cheese-scala-12-kilo-pmg-atacadista.jpg', gtin: '7898039680613' },
  { id: 633, name: 'CREAM CHEESE SCALA 3,6 KILO', category: 'Derivados de Leite', price: 129.38, image: 'https://www.marquesvendaspmg.shop/images/cream-cheese-scala-36-kilo-pmg-atacadista.jpg', gtin: '7898039680675' },
  { id: 634, name: 'CREAM CHEESE SCALON 1,02 KILO', category: 'Derivados de Leite', price: 31.24, image: 'https://www.marquesvendaspmg.shop/images/cream-cheese-scalon-102-kilo-pmg-atacadista.jpg', gtin: '7896728932388' },
  { id: 636, name: 'CREAM CHEESE SULMINAS 1,2 KILO', category: 'Derivados de Leite', price: 29.39, image: 'https://www.marquesvendaspmg.shop/images/cream-cheese-sulminas-12-kilo-pmg-atacadista.jpg', gtin: '7896825401077' },
  { id: 637, name: 'CREME CULINÁRIO 19% DE GORDURA DAUS 1 KILO (CX 12 UN)', category: 'Derivados de Leite', price: 119.44, image: 'https://www.marquesvendaspmg.shop/images/creme-culinario-daus-1-kilo-cx-12-un-pmg-atacadista.jpg', gtin: '7898932481010' },
  { id: 638, name: 'CREME DE LEITE GRANDE LEVE FOOD SERVICE 17% DE GORDURA ITALAC 1,030 KILO (CX 12 UN)', category: 'Derivados de Leite', price: 234.25, image: 'https://www.marquesvendaspmg.shop/images/creme-de-leite-grande-food-service-italac-1030-kilo-cx-12-un-pmg-atacadista.jpg', gtin: '7898080642363' },
  { id: 639, name: 'CREME DE LEITE GRANDE LEVE FOOD SERVICE 17% DE GORDURA PIRACANJUBA 1,030 KILO (CX 12 UN)', category: 'Derivados de Leite', price: 229.86, image: 'https://www.marquesvendaspmg.shop/images/creme-de-leite-grande-food-service-piracanjuba-1030-kilo-cx-12-un-pmg-atacadista.jpg', gtin: '7898215151883' },
  { id: 640, name: 'CREME DE LEITE PEQUENO LEVE 17% DE GORDURA ITALAC 200 G (CX 24 UN)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/creme-de-leite-italac-200-g-cx-24-un-pmg-atacadista.jpg', gtin: '7898080640246' },
  { id: 641, name: 'CREME DE LEITE JUSSARA 200 G (CX 27 UN)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/creme-de-leite-jussara-200-g-cx-27-un-pmg-atacadista.jpg' },
  { id: 642, name: 'CREME DE LEITE PASTEURIZADO BIOCREME 1,01 KILO', category: 'Derivados de Leite', price: 33.58, image: 'https://www.marquesvendaspmg.shop/images/creme-de-leite-pasteurizado-biocreme-101-kilo-pmg-atacadista.jpg', gtin: '7898024400004' },
  { id: 643, name: 'CREME DE LEITE PASTEURIZADO QUATÁ 1,01 KILO', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/creme-de-leite-pasteurizado-quata-101-kilo-pmg-atacadista.jpg' },
  { id: 644, name: 'CREME DE LEITE PEQUENO LEVE 15% DE GORDURA PIRACANJUBA 200 G (CX 27 UN)', category: 'Derivados de Leite', price: 133.74, image: 'https://www.marquesvendaspmg.shop/images/creme-de-leite-piracanjuba-200-g-cx-27-un-pmg-atacadista.jpg', gtin: '7898215151784' },
  { id: 645, name: 'CREME DE RICOTA TIROLEZ 200 G', category: 'Derivados de Leite', price: 6.98, image: 'https://www.marquesvendaspmg.shop/images/creme-de-ricota-tirolez-200-g-pmg-atacadista.jpg', gtin: '7896030519628' },
  { id: 646, name: 'DOCE DE LEITE FRIMESA 4,8 KILO', category: 'Derivados de Leite', price: 110.12, image: 'https://www.marquesvendaspmg.shop/images/doce-de-leite-frimesa-48-kilo-pmg-atacadista.jpg', gtin: '7896275960148' },
  { id: 647, name: 'DOCE DE LEITE LA SERENISSIMA 1 KILO', category: 'Derivados de Leite', price: 35.26, image: 'https://www.marquesvendaspmg.shop/images/doce-de-leite-la-serenissima-1-kilo-pmg-atacadista.jpg', gtin: '7790742152206' },
  { id: 648, name: 'DOCE DE LEITE NESTLÉ 1,01 KILO', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/doce-de-leite-nestle-101-kilo-pmg-atacadista.jpg', gtin: '7891000339350' },
  { id: 649, name: 'DOCE DE LEITE SABOR DE MINAS 1,5 KILO', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/doce-de-leite-sabor-de-minas-15-kilo-pmg-atacadista.jpg', gtin: '7896747800309' },
  { id: 650, name: 'DOCE DE LEITE TRADICIONAL FRIMESA 400 G', category: 'Derivados de Leite', price: 8.74, image: 'https://www.marquesvendaspmg.shop/images/doce-de-leite-tradicional-frimesa-400-g-pmg-atacadista.jpg', gtin: '7896275970857' },
  { id: 651, name: 'GORGONZOLA QUEIJO AZUL BELLA ITÁLIA 3 KG', category: 'Derivados de Leite', price: 55.30, image: 'https://www.marquesvendaspmg.shop/images/gorgonzola-bella-italia-3-kg-pmg-atacadista.jpg', gtin: '7898264360021' },
  { id: 652, name: 'GORGONZOLA FRACIONADO BELLA ITÁLIA 160 G', category: 'Derivados de Leite', price: 11.66, image: 'https://www.marquesvendaspmg.shop/images/gorgonzola-fracionado-bella-italia-200-g-pmg-atacadista.jpg', gtin: '7898264360113' },
  { id: 653, name: 'GORGONZOLA FRACIONADO QUATÁ 180 G', category: 'Derivados de Leite', price: 15.69, image: 'https://www.marquesvendaspmg.shop/images/gorgonzola-fracionado-quata-180-g-pmg-atacadista.jpg', gtin: '7896183206031' },
  { id: 654, name: 'GORGONZOLA FRACIONADO QUEIJO AZUL SÃO VICENTE 180 G', category: 'Derivados de Leite', price: 13.60, image: 'https://www.marquesvendaspmg.shop/images/gorgonzola-fracionado-queijo-azul-sao-vicente-180-g-pmg-atacadista.jpg', gtin: '7896926701021' },
  { id: 655, name: 'GORGONZOLA FRACIONADO QUEIJO AZUL SCALA 180 G', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/gorgonzola-fracionado-queijo-azul-scala-180-g-pmg-atacadista.jpg', gtin: '7898039680910' },
  { id: 656, name: 'GORGONZOLA FRACIONADO QUEIJO AZUL TIROLEZ 200 G', category: 'Derivados de Leite', price: 18.38, image: 'https://www.marquesvendaspmg.shop/images/gorgonzola-fracionado-queijo-azul-tirolez-200-g-pmg-atacadista.jpg', gtin: '7896030520464' },
  { id: 657, name: 'GORGONZOLA FRACIONADO QUEIJO AZUL YEMA 170 G', category: 'Derivados de Leite', price: 13.16, image: 'https://www.marquesvendaspmg.shop/images/gorgonzola-fracionado-queijo-azul-yema-170-g-pmg-atacadista.jpg', gtin: '7896425001745' },
  { id: 658, name: 'GORGONZOLA QUATÁ 3 KG', category: 'Derivados de Leite', price: 63.96, image: 'https://www.marquesvendaspmg.shop/images/gorgonzola-quata-3-kg-pmg-atacadista.jpg', gtin: '7896183203184' },
  { id: 659, name: 'GORGONZOLA QUEIJO AZUL BURITIS 3 KG', category: 'Derivados de Leite', price: 54.63, image: 'https://www.marquesvendaspmg.shop/images/gorgonzola-queijo-azul-buritis-3-kg-pmg-atacadista.jpg', gtin: '7898217001490' },
  { id: 660, name: 'GORGONZOLA QUEIJO AZUL SÃO VICENTE 3 KG', category: 'Derivados de Leite', price: 56.63, image: 'https://www.marquesvendaspmg.shop/images/gorgonzola-queijo-azul-sao-vicente-3-kg-pmg-atacadista.jpg', gtin: '7896926701038' },
  { id: 661, name: 'GORGONZOLA QUEIJO AZUL TIROLEZ 3 KG', category: 'Derivados de Leite', price: 82.52, image: 'https://www.marquesvendaspmg.shop/images/gorgonzola-queijo-azul-tirolez-3-kg-pmg-atacadista.jpg', gtin: '7896030518157' },
  { id: 662, name: 'LEITE CONDENSADO "INTEGRAL" ITALAC 395 G (CX 27 UN)', category: 'Derivados de Leite', price: 242.61, image: 'https://www.marquesvendaspmg.shop/images/leite-condensado-integral-italac-395-g-cx-27-un-pmg-atacadista.jpg' },
  { id: 663, name: 'LEITE CONDENSADO GRANDE INTEGRAL MOÇA NESTLÉ 2,6 KILO', category: 'Derivados de Leite', price: 82.30, image: 'https://www.marquesvendaspmg.shop/images/leite-condensado-grande-integral-moca-nestle-26-kilo-pmg-atacadista.jpg', gtin: '7891000004180' },
  { id: 664, name: 'LEITE CONDENSADO GRANDE INTEGRAL MOCOCA 5 KILO', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/leite-condensado-grande-integral-mococa-5-kilo-pmg-atacadista.jpg' },
  { id: 665, name: 'LEITE CONDENSADO INTEGRAL MOCOCA 2,5 KILO', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/leite-condensado-integral-mococa-25-kilo-pmg-atacadista.jpg' },
  { id: 666, name: 'LEITE CONDENSADO MÉDIO "SEMIDESNATADO" ITALAC 395 G (CX 27 UN)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/leite-condensado-medio-semidesnatado-italac-395-g-cx-27-un-pmg-atacadista.jpg' },
  { id: 667, name: 'LEITE CONDENSADO PEQUENO INTEGRAL MOÇA NESTLÉ 395 G', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/leite-condensado-pequeno-integral-moca-nestle-395-g-pmg-atacadista.jpg', gtin: '7891000100103' },
  { id: 668, name: 'LEITE CONDENSADO PEQUENO INTEGRAL MOCOCA 395 G (CX 27 UN)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/leite-condensado-pequeno-integral-mococa-395-g-cx-27-un-pmg-atacadista.jpg', gtin: '7891030002033' },
  { id: 669, name: 'LEITE CONDENSADO PEQUENO SEMIDESNATADO ITALAC 270 G (CX 24 UN)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/leite-condensado-pequeno-semidesnatado-italac-270-g-cx-24-un-pmg-atacadista.jpg', gtin: '7898080640529' },
  { id: 670, name: 'LEITE CONDENSADO PEQUENO SEMIDESNATADO PIRACANJUBA 270 G (CX 27 UN)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/leite-condensado-pequeno-semidesnatado-piracanjuba-270-g-cx-27-un-pmg-atacadista.jpg', gtin: '7898215152019' },
  { id: 671, name: 'LEITE CONDENSADO SEMIDESNATADO FOOD SERVICE ITALAC 2,5 KILO', category: 'Derivados de Leite', price: 40.90, image: 'https://www.marquesvendaspmg.shop/images/leite-condensado-semidesnatado-food-service-italac-25-kilo-pmg-atacadista.jpg', gtin: '7898080640857' },
  { id: 672, name: 'LEITE CONDENSADO SEMIDESNATADO FOOD SERVICE PIRACANJUBA 2,5 KILO', category: 'Derivados de Leite', price: 39.31, image: 'https://www.marquesvendaspmg.shop/images/leite-condensado-semidesnatado-food-service-piracanjuba-25-kilo-pmg-atacadista.jpg', gtin: '7898215152033' },
  { id: 674, name: 'LEITE DESNATADO JUSSARA 1 L (CX 12 UN)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/leite-desnatado-jussara-1-l-cx-12-un-pmg-atacadista.jpg' },
  { id: 675, name: 'LEITE EM PÓ DESNATADO INSTANTÂNEO LA SERENISSIMA 300 G', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/leite-em-po-desnatado-instantaneo-la-serenissima-300-g-pmg-atacadista.jpg' },
  { id: 676, name: 'LEITE EM PÓ INTEGRAL ITALAC 400 G', category: 'Derivados de Leite', price: 19.84, image: 'https://www.marquesvendaspmg.shop/images/leite-em-po-integral-italac-400-g-pmg-atacadista.jpg', gtin: '7898080640369' },
  { id: 677, name: 'LEITE EM PÓ INTEGRAL JUSSARA 400 G', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/leite-em-po-integral-jussara-400-g-pmg-atacadista.jpg' },
  { id: 678, name: 'LEITE EM PÓ INTEGRAL LA SERENISSIMA 400 G', category: 'Derivados de Leite', price: 15.06, image: 'https://www.marquesvendaspmg.shop/images/leite-em-po-integral-la-serenissima-400-g-pmg-atacadista.jpg', gtin: '7793940567001' },
  { id: 679, name: 'LEITE EM PÓ INTEGRAL PIRACANJUBA 400 G', category: 'Derivados de Leite', price: 18.26, image: 'https://www.marquesvendaspmg.shop/images/leite-em-po-integral-piracanjuba-400-g-pmg-atacadista.jpg', gtin: '7898215152347' },
  { id: 681, name: 'LEITE INTEGRAL ITALAC 1 L (CX 12 UN)', category: 'Derivados de Leite', price: 70.29, image: 'https://www.marquesvendaspmg.shop/images/leite-integral-italac-1-l-cx-12-un-pmg-atacadista.jpg', gtin: '7898080640017' },
  { id: 682, name: 'LEITE INTEGRAL JUSSARA 1 L (CX 12 UN)', category: 'Derivados de Leite', price: 65.51, image: 'https://www.marquesvendaspmg.shop/images/leite-integral-jussara-1-l-cx-12-un-pmg-atacadista.jpg', gtin: '7896283800801' },
  { id: 683, name: 'LEITE INTEGRAL QUATÁ 1 L (CX 12 UN)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/leite-integral-quata-1-l-cx-12-un-pmg-atacadista.jpg' },
  { id: 685, name: 'LEITE INTEGRAL ZERO LACTOSE ITALAC 1 L (CX 12 UN)', category: 'Derivados de Leite', price: 96.15, image: 'https://www.marquesvendaspmg.shop/images/leite-integral-zero-lactose-italac-1-l-cx-12-un-pmg-atacadista.jpg', gtin: '7898080642370' },
  { id: 686, name: 'LEITE SEMIDESNATADO ITALAC 1 L (CX 12 UN)', category: 'Derivados de Leite', price: 70.29, image: 'https://www.marquesvendaspmg.shop/images/leite-semidesnatado-italac-1-l-cx-12-un-pmg-atacadista.jpg', gtin: '7898080640628' },
  { id: 687, name: 'LEITE SEMIDESNATADO ZERO LACTOSE JUSSARA 1 L', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/leite-semidesnatado-zero-lactose-jussara-1-l-pmg-atacadista.jpg' },
  { id: 689, name: 'MANTEIGA COM SAL ITALAC 500 G', category: 'Derivados de Leite', price: 26.39, image: 'https://www.marquesvendaspmg.shop/images/manteiga-com-sal-italac-500-g-pmg-atacadista.jpg', gtin: '7898080642691' },
  { id: 690, name: 'MANTEIGA COM SAL TRÊS MARIAS 10 KILO', category: 'Derivados de Leite', price: 346.45, image: 'https://www.marquesvendaspmg.shop/images/manteiga-com-sal-tres-marias-10-kilo-pmg-atacadista.jpg', gtin: '7898024450160' },
  { id: 691, name: 'MANTEIGA PEQUENA "EXTRA" SEM SAL LA SERENISSIMA 200 G (CX 10 UN)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/manteiga-pequena-extra-sem-sal-la-serenissima-200-g-cx-10-un-pmg-atacadista.jpg' },
  { id: 692, name: 'MANTEIGA PEQUENA COM SAL CRIOULO 200 G (CX 20 UN)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/manteiga-pequena-com-sal-crioulo-200-g-cx-20-un-pmg-atacadista.jpg' },
  { id: 693, name: 'MANTEIGA PEQUENA COM SAL TIROLEZ 200 G (CX 12 UN)', category: 'Derivados de Leite', price: 162.12, image: 'https://www.marquesvendaspmg.shop/images/manteiga-pequena-com-sal-tirolez-200-g-cx-12-un-pmg-atacadista.jpg', gtin: '7896030519635' },
  { id: 694, name: 'MANTEIGA PEQUENA SEM SAL TIROLEZ 200 G (CX 12 UN)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/manteiga-pequena-sem-sal-tirolez-200-g-cx-12-un-pmg-atacadista.jpg', gtin: '7896030519659' },
  { id: 695, name: 'MANTEIGA SACHÊ COM SAL BOM SABOR 10 G  (CX 144 UN)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/manteiga-sache-com-sal-bom-sabor-10-g-cx-144-un-pmg-atacadista.jpg' },
  { id: 696, name: 'MANTEIGA SACHÊ COM SAL PRESIDENT 10 G (CX 192 UN)', category: 'Derivados de Leite', price: 130.18, image: 'https://www.marquesvendaspmg.shop/images/manteiga-sache-com-sal-president-10-g-cx-192-un-pmg-atacadista.jpg', gtin: '17891097103374' },
  { id: 697, name: 'MANTEIGA SACHÊ COM SAL VIGOR 10 G (CX 192 UN)', category: 'Derivados de Leite', price: 130.48, image: 'https://www.marquesvendaspmg.shop/images/manteiga-sache-com-sal-vigor-10-g-cx-192-un-pmg-atacadista.jpg' },
  { id: 698, name: 'MANTEIGA SACHÊ SEM SAL PRESIDENT 10 G (CX 192 UN)', category: 'Derivados de Leite', price: 130.18, image: 'https://www.marquesvendaspmg.shop/images/manteiga-sache-sem-sal-president-10-g-cx-192-un-pmg-atacadista.jpg' },
  { id: 699, name: 'MANTEIGA SACHÊ SEM SAL VIGOR 10 G (CX 192 UN)', category: 'Derivados de Leite', price: 119.93, image: 'https://www.marquesvendaspmg.shop/images/manteiga-sache-sem-sal-vigor-10-g-cx-192-un-pmg-atacadista.jpg', gtin: '17891999818017' },
  { id: 700, name: 'MANTEIGA SEM SAL BLEND PASSA QUATRO (CX 5 KILO)', category: 'Derivados de Leite', price: 119.93, image: 'https://www.marquesvendaspmg.shop/images/manteiga-sem-sal-blend-passa-quatro-cx-5-kilo-pmg-atacadista.jpg', gtin: '7896339900929' },
  { id: 702, name: 'MANTEIGA SEM SAL DE PRIMEIRA FRIZZO (CX 5 KILO)', category: 'Derivados de Leite', price: 139.91, image: 'https://www.marquesvendaspmg.shop/images/manteiga-sem-sal-de-primeira-frizzo-cx-5-kilo-pmg-atacadista.jpg', gtin: '7897153001823' },
  { id: 703, name: 'MANTEIGA SEM SAL QUATRELATI (CX 5 KILO)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/manteiga-sem-sal-quatrelati-cx-5-kilo-pmg-atacadista.jpg' },
  { id: 704, name: 'MANTEIGA SEM SAL SCALA (CX 5 KILO)', category: 'Derivados de Leite', price: 205.21, image: 'https://www.marquesvendaspmg.shop/images/manteiga-sem-sal-scala-cx-5-kilo-pmg-atacadista.jpg', gtin: '17898039680252' },
  { id: 705, name: 'MANTEIGA SEM SAL TIROLEZ (CX 5 KILO)', category: 'Derivados de Leite', price: 207.27, image: 'https://www.marquesvendaspmg.shop/images/manteiga-sem-sal-tirolez-cx-5-kilo-pmg-atacadista.jpg', gtin: '7896030521607' },
  { id: 706, name: 'MANTEIGA SEM SAL TRÊS MARIAS (CX 5 KILO)', category: 'Derivados de Leite', price: 153.24, image: 'https://www.marquesvendaspmg.shop/images/manteiga-sem-sal-tres-marias-cx-5-kilo-pmg-atacadista.jpg' },
  { id: 707, name: 'MISTURA DE REQUEIJÃO SABOR CHEDDAR CORONATA 1,5 KILO', category: 'Derivados de Leite', price: 31.61, image: 'https://www.marquesvendaspmg.shop/images/mistura-de-requeijao-sabor-cheddar-coronata-15-kilo-pmg-atacadista.jpg', gtin: '7896728970854' },
  { id: 708, name: 'MISTURA DE REQUEIJÃO SABOR CHEDDAR DALLORA 1,8 KILO', category: 'Derivados de Leite', price: 24.97, image: 'https://www.marquesvendaspmg.shop/images/mistura-de-requeijao-sabor-cheddar-dallora-18-kilo-pmg-atacadista.jpg', gtin: '7896196301570' },
  { id: 709, name: 'MISTURA DE REQUEIJÃO SABOR CHEDDAR PARMATO 1,2 KILO', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/mistura-de-requeijao-sabor-cheddar-parmato-12-kilo-pmg-atacadista.jpg', gtin: '7898282530277' },
  { id: 710, name: 'MISTURA DE REQUEIJÃO SABOR CHEDDAR PURANATA 1,2 KILO', category: 'Derivados de Leite', price: 13.29, image: 'https://www.marquesvendaspmg.shop/images/mistura-de-requeijao-sabor-cheddar-puranata-12-kilo-pmg-atacadista.jpg', gtin: '7896747800194' },
  { id: 711, name: 'MISTURA DE REQUEIJÃO SABOR CHEDDAR ROSELI 1,2 KILO', category: 'Derivados de Leite', price: 15.24, image: 'https://www.marquesvendaspmg.shop/images/mistura-de-requeijao-sabor-cheddar-roseli-12-kilo-pmg-atacadista.jpg', gtin: '7896825400124' },
  { id: 712, name: 'MISTURA DE REQUEIJÃO SABOR CHEDDAR TOP CHEDDAR 1,2 KILO', category: 'Derivados de Leite', price: 12.79, image: 'https://www.marquesvendaspmg.shop/images/mistura-de-requeijao-sabor-cheddar-top-cheddar-12-kilo-pmg-atacadista.jpg', gtin: '7896557222650' },
  { id: 713, name: 'MISTURA LÁCTEA CONDENSADA PEQUENA MOCOCA 395 G (CX 27 UN)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/mistura-lactea-condensada-pequena-mococa-395-g-cx-27-un-pmg-atacadista.jpg', gtin: '7891030300207' },
  { id: 714, name: 'MISTURA DE LEITE, SORO DE LEITE, CREME DE LEITE E GORDURA VEGETAL MOCOCA 200 G (CX 27 UN)', category: 'Derivados de Leite', price: 51.57, image: 'https://www.marquesvendaspmg.shop/images/mistura-lactea-creme-de-leite-mococa-200-g-cx-27-un-pmg-atacadista.jpg', gtin: '7891030300306' },
  { id: 715, name: 'MUÇARELA ALTO DO VALE 4 KG', category: 'Derivados de Leite', price: 31.15, image: 'https://www.marquesvendaspmg.shop/images/mucarela-alto-do-vale-4-kg-pmg-atacadista.jpg', gtin: '7898962044032' },
  { id: 716, name: 'MUÇARELA ANITA 4 KG', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/mucarela-anita-4-kg-pmg-atacadista.jpg' },
  { id: 717, name: 'MUÇARELA APOLO 4 KG', category: 'Derivados de Leite', price: 32.70, image: 'https://www.marquesvendaspmg.shop/images/mucarela-apolo-4-kg-pmg-atacadista.jpg', gtin: '7898902971015' },
  { id: 718, name: 'MUÇARELA BACIO 4 KG', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/mucarela-bacio-4-kg-pmg-atacadista.jpg' },
  { id: 719, name: 'MUÇARELA BARI 4 KG', category: 'Derivados de Leite', price: 33.29, image: 'https://www.marquesvendaspmg.shop/images/mucarela-bari-4-kg-pmg-atacadista.jpg', gtin: '7897153001885' },
  { id: 720, name: 'MUÇARELA BOCCATELLE CORONATA 360 G', category: 'Derivados de Leite', price: 21.29, image: 'https://www.marquesvendaspmg.shop/images/mucarela-boccatelle-coronata-360-g-pmg-atacadista.jpg', gtin: '7896728960008' },
  { id: 721, name: 'MUÇARELA BONÍSSIMO 4 KG', category: 'Derivados de Leite', price: 31.51, image: 'https://www.marquesvendaspmg.shop/images/mucarela-bonissimo-4-kg-pmg-atacadista.jpg', gtin: '7898655350013' },
  { id: 722, name: 'MUÇARELA CLÁSSICA 4 KG', category: 'Derivados de Leite', price: 32.10, image: 'https://www.marquesvendaspmg.shop/images/mucarela-classica-4-kg-pmg-atacadista.jpg', gtin: '7898930456010' },
  { id: 723, name: 'MUÇARELA COBERTURA PARA PIZZA MOZZALET 2 KILO', category: 'Derivados de Leite', price: 50.80, image: 'https://www.marquesvendaspmg.shop/images/mucarela-cobertura-para-pizza-mozzalet-2-kg-pmg-atacadista.jpg', gtin: '7898239265153' },
  { id: 724, name: 'MUÇARELA COBERTURA MOZZANA PIZZA 2 KILO', category: 'Derivados de Leite', price: 45.96, image: 'https://www.marquesvendaspmg.shop/images/mucarela-cobertura-para-pizza-mozzana-2-kg-pmg-atacadista.jpg', gtin: '7908439901307' },
  { id: 725, name: 'MUÇARELA COOPERNOVA 4 KG', category: 'Derivados de Leite', price: 33.89, image: 'https://www.marquesvendaspmg.shop/images/mucarela-coopernova-4-kg-pmg-atacadista.jpg', gtin: '7898935263019' },
  { id: 728, name: 'MUÇARELA DE BÚFALA BOCCONCINO YEMA 330 G', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/mucarela-de-bufala-bocconcino-yema-330-g-pmg-atacadista.jpg', gtin: '7896425031629' },
  { id: 729, name: 'MUÇARELA DE BÚFALA BOLA LEVITARE 400 G', category: 'Derivados de Leite', price: 30.56, image: 'https://www.marquesvendaspmg.shop/images/mucarela-de-bufala-bola-levitare-400-g-pmg-atacadista.jpg', gtin: '7898905835062' },
  { id: 731, name: 'MUÇARELA DE BÚFALA CEREJINHA LEVITARE 400 G', category: 'Derivados de Leite', price: 30.56, image: 'https://www.marquesvendaspmg.shop/images/mucarela-de-bufala-cerejinha-levitare-400-g-pmg-atacadista.jpg', gtin: '7898905835086' },
  { id: 732, name: 'MUÇARELA DE BÚFALA CEREJINHA YEMA 330 G', category: 'Derivados de Leite', price: 24.92, image: 'https://www.marquesvendaspmg.shop/images/mucarela-de-bufala-cerejinha-yema-330-g-pmg-atacadista.jpg', gtin: '7896425031612' },
  { id: 733, name: 'MUÇARELA DE BÚFALA LEVITARE 4 KG', category: 'Derivados de Leite', price: 57.16, image: 'https://www.marquesvendaspmg.shop/images/mucarela-de-bufala-levitare-4-kg-pmg-atacadista.jpg', gtin: '7898905835031' },
  { id: 735, name: 'MUÇARELA DE BÚFALA YEMA 3.7 KG', category: 'Derivados de Leite', price: 52.50, image: 'https://www.marquesvendaspmg.shop/images/mucarela-de-bufala-yema-37-kg-pmg-atacadista.jpg', gtin: '7896425000397' },
  { id: 736, name: 'MUÇARELA DOMILAC 3 KG', category: 'Derivados de Leite', price: 31.51, image: 'https://www.marquesvendaspmg.shop/images/mucarela-domilac-3-kg-pmg-atacadista.jpg', gtin: '7898603050309' },
  { id: 738, name: 'MUÇARELA FATIADA FRIZZO 2 KILO', category: 'Derivados de Leite', price: 73.78, image: 'https://www.marquesvendaspmg.shop/images/mucarela-fatiada-frizzo-2-kg-pmg-atacadista.jpg', gtin: '7897153000239' },
  { id: 739, name: 'MUÇARELA FATIADA HM 4 KILO', category: 'Derivados de Leite', price: 142.72, image: 'https://www.marquesvendaspmg.shop/images/mucarela-fatiada-hm-4-kg-pmg-atacadista.jpg', gtin: '7898921990127' },
  { id: 740, name: 'MUÇARELA FATIADA PROCESSADA 16 FATIAS SCAR 400 G', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/mucarela-fatiada-processada-16-fatias-scar-400-g-pmg-atacadista.jpg', gtin: '7898340990289' },
  { id: 741, name: 'MUÇARELA FATIADA PROCESSADA POLENGHI 2,73 KILO', category: 'Derivados de Leite', price: 110.89, image: 'https://www.marquesvendaspmg.shop/images/mucarela-fatiada-processada-polenghi-273-kg-pmg-atacadista.jpg', gtin: '7891143002456' },
  { id: 742, name: 'MUÇARELA FATIADA PROCESSADA SCHREIBER 2,27 KILO', category: 'Derivados de Leite', price: 86.43, image: 'https://www.marquesvendaspmg.shop/images/mucarela-fatiada-processada-schreiber-227-kg-pmg-atacadista.jpg', gtin: '7898258812321' },
  { id: 743, name: 'MUÇARELA FATIADA GRANDE TIROLEZ 1 KILO', category: 'Derivados de Leite', price: 51.35, image: 'https://www.marquesvendaspmg.shop/images/mucarela-fatiada-tirolez-1-kg-pmg-atacadista.jpg', gtin: '7896030521751' },
  { id: 744, name: 'MUÇARELA FLEURY 4 KG', category: 'Derivados de Leite', price: 30.91, image: 'https://www.marquesvendaspmg.shop/images/mucarela-fleury-4-kg-pmg-atacadista.jpg', gtin: '7897488900013' },
  { id: 745, name: 'MUÇARELA FRIOLACK 4 KG', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/mucarela-friolack-4-kg-pmg-atacadista.jpg' },
  { id: 746, name: 'MUÇARELA FRIZZO 4 KG', category: 'Derivados de Leite', price: 33.89, image: 'https://www.marquesvendaspmg.shop/images/mucarela-frizzo-4-kg-pmg-atacadista.jpg', gtin: '7897153001670' },
  { id: 747, name: 'MUÇARELA HM 4 KG', category: 'Derivados de Leite', price: 32.10, image: 'https://www.marquesvendaspmg.shop/images/mucarela-hm-4-kg-pmg-atacadista.jpg', gtin: '7898921990103' },
  { id: 748, name: 'MUÇARELA ITALAC 4 KG', category: 'Derivados de Leite', price: 35.67, image: 'https://www.marquesvendaspmg.shop/images/mucarela-italac-4-kg-pmg-atacadista.jpg', gtin: '7898041930010' },
  { id: 749, name: 'MUÇARELA JÓIA 4 KG', category: 'Derivados de Leite', price: 33.29, image: 'https://www.marquesvendaspmg.shop/images/mucarela-joia-4-kg-pmg-atacadista.jpg', gtin: '7898906803091' },
  { id: 750, name: 'MUÇARELA LA PAULINA 3.5 KG', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/mucarela-la-paulina-35-kg-pmg-atacadista.jpg', gtin: '7898955617526' },
  { id: 751, name: 'MUÇARELA LIRA 4 KG', category: 'Derivados de Leite', price: 33.29, image: 'https://www.marquesvendaspmg.shop/images/mucarela-lira-4-kg-pmg-atacadista.jpg', gtin: '7898186910052' },
  { id: 752, name: 'MUÇARELA LITORAL 4 KG', category: 'Derivados de Leite', price: 31.74, image: 'https://www.marquesvendaspmg.shop/images/mucarela-litoral-4-kg-pmg-atacadista.jpg', gtin: '7898962044056' },
  { id: 754, name: 'MUÇARELA MONTE CASTELO 4 KG', category: 'Derivados de Leite', price: 34.48, image: 'https://www.marquesvendaspmg.shop/images/mucarela-monte-castelo-4-kg-pmg-atacadista.jpg', gtin: '7898603780015' },
  { id: 755, name: 'MUÇARELA NATVILLE 4 KG', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/mucarela-natville-4-kg-pmg-atacadista.jpg', gtin: '7898387120014' },
  { id: 756, name: 'MUÇARELA PARAÍSO 4 KG', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/mucarela-paraiso-4-kg-pmg-atacadista.jpg' },
  { id: 757, name: 'MUÇARELA PILOTO 4 KG', category: 'Derivados de Leite', price: 32.10, image: 'https://www.marquesvendaspmg.shop/images/mucarela-piloto-4-kg-pmg-atacadista.jpg', gtin: '7898932612223' },
  { id: 758, name: 'MUÇARELA POLENGHI 3.5 KG', category: 'Derivados de Leite', price: 39.24, image: 'https://www.marquesvendaspmg.shop/images/mucarela-polenghi-35-kg-pmg-atacadista.jpg', gtin: '7891143017313' },
  { id: 759, name: 'MUÇARELA PRIMO 4 KG', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/mucarela-primo-4-kg-pmg-atacadista.jpg', gtin: '7898914295062' },
  { id: 761, name: 'MUÇARELA QUATIGUÁ 4 KG', category: 'Derivados de Leite', price: 34.48, image: 'https://www.marquesvendaspmg.shop/images/mucarela-quatigua-4-kg-pmg-atacadista.jpg', gtin: '7898994334415' },
  { id: 764, name: 'MUÇARELA SCALA 4 KG', category: 'Derivados de Leite', price: 44.27, image: 'https://www.marquesvendaspmg.shop/images/mucarela-scala-4-kg-pmg-atacadista.jpg', gtin: '7898039680019' },
  { id: 765, name: 'MUÇARELA TIROLEZ 4 KG', category: 'Derivados de Leite', price: 38.05, image: 'https://www.marquesvendaspmg.shop/images/mucarela-tirolez-4-kg-pmg-atacadista.jpg', gtin: '7896030502019' },
  { id: 766, name: 'MUÇARELA TRADIÇÃO 4 KG', category: 'Derivados de Leite', price: 40.62, image: 'https://www.marquesvendaspmg.shop/images/mucarela-tradicao-4-kg-pmg-atacadista.jpg', gtin: '7898951715585' },
  { id: 767, name: 'MUÇARELA TRÊS MARIAS "MATO GROSSO" 4 KG', category: 'Derivados de Leite', price: 35.08, image: 'https://www.marquesvendaspmg.shop/images/mucarela-tres-marias-mato-grosso-4-kg-pmg-atacadista.jpg' },
  { id: 768, name: 'MUÇARELA TRÊS MARIAS "MINAS GERAIS" 4 KG', category: 'Derivados de Leite', price: 33.89, image: 'https://www.marquesvendaspmg.shop/images/mucarela-tres-marias-minas-gerais-4-kg-pmg-atacadista.jpg' },
  { id: 769, name: 'MUÇARELA TRÊS MARIAS RONDÔNIA "JARU" 4 KG', category: 'Derivados de Leite', price: 36.26, image: 'https://www.marquesvendaspmg.shop/images/mucarela-tres-marias-rondonia-jaru-4-kg-pmg-atacadista.jpg' },
  { id: 770, name: 'MUÇARELA TRÊS MARIAS RONDÔNIA "OURO PRETO" 4 KG', category: 'Derivados de Leite', price: 36.86, image: 'https://www.marquesvendaspmg.shop/images/mucarela-tres-marias-rondonia-ouro-preto-4-kg-pmg-atacadista.jpg' },
  { id: 771, name: 'MUÇARELA VACA E BÚFALA BOCCONCINO YEMA 330 G', category: 'Derivados de Leite', price: 19.85, image: 'https://www.marquesvendaspmg.shop/images/mucarela-vaca-e-bufala-bocconcino-yema-330-g-pmg-atacadista.jpg', gtin: '7896425000311' },
  { id: 772, name: 'MUÇARELA VACA E BÚFALA CEREJAS YEMA 330 G', category: 'Derivados de Leite', price: 19.85, image: 'https://www.marquesvendaspmg.shop/images/mucarela-vaca-e-bufala-cerejas-yema-330-g-pmg-atacadista.jpg', gtin: '7896425000335' },
  { id: 773, name: 'MUÇARELA VACA E BÚFALA MARGHERITA YEMA 0.700 KG (700 GRAMAS)', category: 'Derivados de Leite', price: 51.97, image: 'https://www.marquesvendaspmg.shop/images/mucarela-vaca-e-bufala-margherita-yema-700-g-pmg-atacadista.jpg', gtin: '7896425000359' },
  { id: 774, name: 'MUÇARELA ZERO LACTOSE TRÊS MARIAS 4 KG', category: 'Derivados de Leite', price: 38.64, image: 'https://www.marquesvendaspmg.shop/images/mucarela-zero-lactose-tres-marias-4-kg-pmg-atacadista.jpg', gtin: '7898024450368' },
  { id: 775, name: 'NATA GRANDE FRIMESA 3,5 KILO', category: 'Derivados de Leite', price: 154.93, image: 'https://www.marquesvendaspmg.shop/images/nata-grande-frimesa-35-kg-pmg-atacadista.jpg', gtin: '7896275970109' },
  { id: 776, name: 'NATA PEQUENA FRIMESA 300 G', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/nata-pequena-frimesa-300-g-pmg-atacadista.jpg', gtin: '7896275970185' },
  { id: 777, name: 'PARMESÃO 1 / 4 SCALA 1,35 KILO', category: 'Derivados de Leite', price: 144.77, image: 'https://www.marquesvendaspmg.shop/images/parmesao-1-4-scala-135-kg-pmg-atacadista.jpg', gtin: '7898039680323' },
  { id: 778, name: 'PARMESÃO 6 MESES IPANEMA 6 KG', category: 'Derivados de Leite', price: 74.23, image: 'https://www.marquesvendaspmg.shop/images/parmesao-6-meses-ipanema-6-kg-pmg-atacadista.jpg', gtin: '7896114100377' },
  { id: 779, name: 'PARMESÃO 6 MESES LA SERENISSIMA 8 KG', category: 'Derivados de Leite', price: 76.75, image: 'https://www.marquesvendaspmg.shop/images/parmesao-6-meses-la-serenissima-8-kg-pmg-atacadista.jpg', gtin: '7793940151002' },
  { id: 780, name: 'PARMESÃO 6 MESES PEQUENO SIBÉRIA 3 KG', category: 'Derivados de Leite', price: 74.62, image: 'https://www.marquesvendaspmg.shop/images/parmesao-6-meses-pequeno-siberia-3-kg-pmg-atacadista.jpg', gtin: '7898751310010' },
  { id: 781, name: 'PARMESÃO 6 MESES POLENGHI 6.5 KG', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/parmesao-6-meses-polenghi-65-kg-pmg-atacadista.jpg' },
  { id: 782, name: 'PARMESÃO 6 MESES SCALA 6 KG', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/parmesao-6-meses-scala-6-kg-pmg-atacadista.jpg' },
  { id: 783, name: 'PARMESÃO 6 MESES SIBÉRIA 6 KG', category: 'Derivados de Leite', price: 74.62, image: 'https://www.marquesvendaspmg.shop/images/parmesao-6-meses-siberia-6-kg-pmg-atacadista.jpg', gtin: '7898751310003' },
  { id: 784, name: 'PARMESÃO 6 MESES TIROLEZ 7 KG', category: 'Derivados de Leite', price: 77.29, image: 'https://www.marquesvendaspmg.shop/images/parmesao-6-meses-tirolez-7-kg-pmg-atacadista.jpg', gtin: '7896030518164' },
  { id: 785, name: 'PARMESÃO 6 MESES VIGOR 8 KG', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/parmesao-6-meses-vigor-8-kg-pmg-atacadista.jpg' },
  { id: 786, name: 'PARMESÃO CAPA PRETA BURITIS 5 KG', category: 'Derivados de Leite', price: 74.62, image: 'https://www.marquesvendaspmg.shop/images/parmesao-capa-preta-buritis-5-kg-pmg-atacadista.jpg', gtin: '7898217000141' },
  { id: 787, name: 'PARMESÃO FRACIONADO CAPA PRETA DOR 200 G', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/parmesao-fracionado-capa-preta-dor-200-g-pmg-atacadista.jpg' },
  { id: 788, name: 'PARMESÃO FRACIONADO QUATÁ 160 G', category: 'Derivados de Leite', price: 17.27, image: 'https://www.marquesvendaspmg.shop/images/parmesao-fracionado-quata-260-g-pmg-atacadista.jpg', gtin: '7898598750598' },
  { id: 789, name: 'PARMESÃO FRACIONADO SCALA 180 G', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/parmesao-fracionado-scala-180-g-pmg-atacadista.jpg', gtin: '7898039681177' },
  { id: 790, name: 'PARMESÃO FRACIONADO TIROLEZ 200 G', category: 'Derivados de Leite', price: 25.75, image: 'https://www.marquesvendaspmg.shop/images/parmesao-fracionado-tirolez-245-g-pmg-atacadista.jpg', gtin: '7896030521720' },
  { id: 791, name: 'PARMESÃO FRACIONADO VIGOR 200 G', category: 'Derivados de Leite', price: 27.22, image: 'https://www.marquesvendaspmg.shop/images/parmesao-fracionado-vigor-200-g-pmg-atacadista.jpg', gtin: '7896625210664' },
  { id: 792, name: 'PARMESÃO MONTANHÊS CRISTAL 5 KG', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/parmesao-montanhes-cristal-5-kg-pmg-atacadista.jpg' },
  { id: 793, name: 'PARMESÃO MONTANHÊS SCALA 6 KG', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/parmesao-montanhes-scala-6-kg-pmg-atacadista.jpg' },
  { id: 794, name: 'PARMESÃO MONTANHÊS TRÊS MARIAS 5 KG', category: 'Derivados de Leite', price: 59.96, image: 'https://www.marquesvendaspmg.shop/images/parmesao-montanhes-tres-marias-5-kg-pmg-atacadista.jpg', gtin: '7898024450184' },
  { id: 795, name: 'PARMESÃO PREMIUM 12 MESES SCALA 6 KG', category: 'Derivados de Leite', price: 104.02, image: 'https://www.marquesvendaspmg.shop/images/parmesao-premium-12-meses-scala-6-kg-pmg-atacadista.jpg', gtin: '7898039680217' },
  { id: 796, name: 'PARMESÃO RALADO FINO RJR 1 KILO', category: 'Derivados de Leite', price: 39.71, image: 'https://www.marquesvendaspmg.shop/images/parmesao-ralado-fino-rjr-1-kg-pmg-atacadista.jpg', gtin: '7898974698186' },
  { id: 797, name: 'PARMESÃO RALADO FINO S & A 1 KILO', category: 'Derivados de Leite', price: 41.57, image: 'https://www.marquesvendaspmg.shop/images/parmesao-ralado-fino-s-a-1-kg-pmg-atacadista.jpg', gtin: '7898922555837' },
  { id: 798, name: 'PARMESÃO RALADO FINO VALEZA 1 KILO', category: 'Derivados de Leite', price: 38.64, image: 'https://www.marquesvendaspmg.shop/images/parmesao-ralado-fino-valeza-1-kg-pmg-atacadista.jpg', gtin: '7898004441416' },
  { id: 799, name: 'PARMESÃO RALADO FINO VIGOR 1 KILO', category: 'Derivados de Leite', price: 104.20, image: 'https://www.marquesvendaspmg.shop/images/parmesao-ralado-fino-vigor-1-kg-pmg-atacadista.jpg', gtin: '7891999046475' },
  { id: 800, name: 'PARMESÃO RALADO GROSSO RJR 1 KILO', category: 'Derivados de Leite', price: 39.71, image: 'https://www.marquesvendaspmg.shop/images/parmesao-ralado-grosso-rjr-1-kg-pmg-atacadista.jpg', gtin: '7898974698100' },
  { id: 801, name: 'PARMESÃO RALADO MÉDIO FILLETTINO 1 KILO', category: 'Derivados de Leite', price: 45.97, image: 'https://www.marquesvendaspmg.shop/images/parmesao-ralado-medio-fillettino-1-kg-pmg-atacadista.jpg', gtin: '7898909926018' },
  { id: 802, name: 'PARMESÃO RALADO MÉDIO RJR 1 KILO', category: 'Derivados de Leite', price: 39.71, image: 'https://www.marquesvendaspmg.shop/images/parmesao-ralado-medio-rjr-1-kg-pmg-atacadista.jpg', gtin: '7898974698131' },
  { id: 803, name: 'PARMESÃO SACHÊ RALADO FAIXA AZUL 10 G (CX 100 UN)', category: 'Derivados de Leite', price: 158.57, image: 'https://www.marquesvendaspmg.shop/images/parmesao-sache-ralado-faixa-azul-10-g-cx-100-un-pmg-atacadista.jpg' },
  { id: 804, name: 'PARMESÃO SACHÊ RALADO ITAMONTÊS 50 G (CX 20 UN)', category: 'Derivados de Leite', price: 73.29, image: 'https://www.marquesvendaspmg.shop/images/parmesao-sache-ralado-itamontes-50-g-cx-20-un-pmg-atacadista.jpg', gtin: '7898944630123' },
  { id: 805, name: 'PARMESÃO SACHÊ RALADO LA SERENISSIMA 50 G (CX 20 UN)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/parmesao-sache-ralado-la-serenissima-50-g-cx-20-un-pmg-atacadista.jpg' },
  { id: 806, name: 'PARMESÃO SACHÊ RALADO SCALA 50 G (CX 20 UN)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/parmesao-sache-ralado-scala-50-g-cx-20-un-pmg-atacadista.jpg' },
  { id: 807, name: 'PARMESÃO SACHÊ RALADO VIGOR 50 G (CX 20 UN)', category: 'Derivados de Leite', price: 120.19, image: 'https://www.marquesvendaspmg.shop/images/parmesao-sache-ralado-vigor-50-g-cx-20-un-pmg-atacadista.jpg', gtin: '7891999970053' },
  { id: 808, name: 'PARMESÃO TROPICAL SAFIRA 6 KG', category: 'Derivados de Leite', price: 38.64, image: 'https://www.marquesvendaspmg.shop/images/parmesao-tropical-safira-6-kg-pmg-atacadista.jpg', gtin: '7898368320037' },
  { id: 809, name: 'PARMESÃO TROPICAL SERRA NOVA 6 KG', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/parmesao-tropical-serra-nova-6-kg-pmg-atacadista.jpg' },
  { id: 810, name: 'PROVOLONE CRISTAL 5 KG', category: 'Derivados de Leite', price: 38.64, image: 'https://www.marquesvendaspmg.shop/images/provolone-cristal-5-kg-pmg-atacadista.jpg', gtin: '7898930456034' },
  { id: 811, name: 'PROVOLONE GRANDE TIROLEZ 10 KG', category: 'Derivados de Leite', price: 74.62, image: 'https://www.marquesvendaspmg.shop/images/provolone-grande-tirolez-10-kg-pmg-atacadista.jpg', gtin: '7896030503047' },
  { id: 812, name: 'PROVOLONE PEQUENO TRÊS MARIAS 2 KG', category: 'Derivados de Leite', price: 46.64, image: 'https://www.marquesvendaspmg.shop/images/provolone-pequeno-tres-marias-2-kg-pmg-atacadista.jpg', gtin: '7898024450047' },
  { id: 813, name: 'PROVOLONE SCALA 5 KG', category: 'Derivados de Leite', price: 77.29, image: 'https://www.marquesvendaspmg.shop/images/provolone-scala-5-kg-pmg-atacadista.jpg', gtin: '7898039680361' },
  { id: 814, name: 'PROVOLONE TÂNIA 5 KG', category: 'Derivados de Leite', price: 58.50, image: 'https://www.marquesvendaspmg.shop/images/provolone-tania-5-kg-pmg-atacadista.jpg', gtin: '7896569405041' },
  { id: 815, name: 'PROVOLONE TIROLEZ 5 KG', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/provolone-tirolez-5-kg-pmg-atacadista.jpg', gtin: '7896030518218' },
  { id: 816, name: 'PROVOLONE TRÊS MARIAS 5 KG', category: 'Derivados de Leite', price: 46.64, image: 'https://www.marquesvendaspmg.shop/images/provolone-tres-marias-5-kg-pmg-atacadista.jpg', gtin: '7898024450030' },
  { id: 817, name: 'PROVOLONE YEMA 5 KG', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/provolone-yema-5-kg-pmg-atacadista.jpg' },
  { id: 818, name: 'PROVOLONETE SCALA 300 G', category: 'Derivados de Leite', price: 30.84, image: 'https://www.marquesvendaspmg.shop/images/provolonete-scala-300-g-pmg-atacadista.jpg', gtin: '7898039680842' },
  { id: 819, name: 'PROVOLONETE TIROLEZ 335 G', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/provolonete-tirolez-335-g-pmg-atacadista.jpg', gtin: '7896030520587' },
  { id: 820, name: 'QUEIJO BRIE FORMA POLENGHI 1 KG', category: 'Derivados de Leite', price: 82.65, image: 'https://www.marquesvendaspmg.shop/images/queijo-brie-forma-polenghi-1-kg-pmg-atacadista.jpg', gtin: '7891143020597' },
  { id: 821, name: 'QUEIJO BRIE FORMA TIROLEZ 1 KG', category: 'Derivados de Leite', price: 98.96, image: 'https://www.marquesvendaspmg.shop/images/queijo-brie-forma-tirolez-1-kg-pmg-atacadista.jpg', gtin: '7896030518300' },
  { id: 822, name: 'QUEIJO BRIE FORMA YEMA 1 KG', category: 'Derivados de Leite', price: 75.17, image: 'https://www.marquesvendaspmg.shop/images/queijo-brie-forma-yema-1-kg-pmg-atacadista.jpg', gtin: '7896425000762' },
  { id: 823, name: 'QUEIJO COALHO BARRA CORONATA 2 KG', category: 'Derivados de Leite', price: 48.55, image: 'https://www.marquesvendaspmg.shop/images/queijo-coalho-barra-coronata-2-kg-pmg-atacadista.jpg', gtin: '7896728965904' },
  { id: 824, name: 'QUEIJO COALHO BARRA CRISTAL 3.5 KG', category: 'Derivados de Leite', price: 41.65, image: 'https://www.marquesvendaspmg.shop/images/queijo-coalho-barra-cristal-35-kg-pmg-atacadista.jpg', gtin: '7898930456348' },
  { id: 825, name: 'QUEIJO COALHO BARRA QUATÁ 7 KG', category: 'Derivados de Leite', price: 61.50, image: 'https://www.marquesvendaspmg.shop/images/queijo-coalho-barra-quata-7-kg-pmg-atacadista.jpg', gtin: '7896183203160' },
  { id: 826, name: 'QUEIJO COALHO BARRA TRÊS MARIAS 7 KG', category: 'Derivados de Leite', price: 47.41, image: 'https://www.marquesvendaspmg.shop/images/queijo-coalho-barra-tres-marias-7-kg-pmg-atacadista.jpg', gtin: '7898024450252' },
  { id: 827, name: 'QUEIJO COALHO BARRA YEMA 3.5 KG', category: 'Derivados de Leite', price: 49.84, image: 'https://www.marquesvendaspmg.shop/images/queijo-coalho-barra-yema-35-kg-pmg-atacadista.jpg', gtin: '7896425000809' },
  { id: 828, name: 'QUEIJO COALHO ESPETO CORONATA PCT 6 UN', category: 'Derivados de Leite', price: 14.74, image: 'https://www.marquesvendaspmg.shop/images/queijo-coalho-espeto-coronata-pct-6-un-pmg-atacadista.jpg', gtin: '7896728957084' },
  { id: 829, name: 'QUEIJO COALHO ESPETO QUATÁ PCT 7 UN', category: 'Derivados de Leite', price: 19.86, image: 'https://www.marquesvendaspmg.shop/images/queijo-coalho-espeto-quata-pct-7-un-pmg-atacadista.jpg', gtin: '7898598750505' },
  { id: 830, name: 'QUEIJO COALHO ESPETO SCALA PCT 7 UN', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/queijo-coalho-espeto-scala-pct-7-un-pmg-atacadista.jpg', gtin: '7898039680835' },
  { id: 831, name: 'QUEIJO COALHO ESPETO TIROLEZ PCT 7 UN', category: 'Derivados de Leite', price: 21.53, image: 'https://www.marquesvendaspmg.shop/images/queijo-coalho-espeto-tirolez-pct-7-un-pmg-atacadista.jpg', gtin: '7896030519475' },
  { id: 833, name: 'QUEIJO COTTAGE TIROLEZ 400 G', category: 'Derivados de Leite', price: 18.33, image: 'https://www.marquesvendaspmg.shop/images/queijo-cottage-tirolez-400-g-pmg-atacadista.jpg', gtin: '7896030520013' },
  { id: 834, name: 'QUEIJO EMMENTAL YEMA 13 KG', category: 'Derivados de Leite', price: 79.44, image: 'https://www.marquesvendaspmg.shop/images/queijo-emmental-yema-13-kg-pmg-atacadista.jpg', gtin: '7896425000618' },
  { id: 835, name: 'QUEIJO ESTEPE IPANEMA 6 KG', category: 'Derivados de Leite', price: 68.05, image: 'https://www.marquesvendaspmg.shop/images/queijo-estepe-ipanema-6-kg-pmg-atacadista.jpg', gtin: '7896114144500' },
  { id: 836, name: 'QUEIJO ESTEPE TIROLEZ 7 KG', category: 'Derivados de Leite', price: 94.60, image: 'https://www.marquesvendaspmg.shop/images/queijo-estepe-tirolez-7-kg-pmg-atacadista.jpg', gtin: '7896030505010' },
  { id: 837, name: 'QUEIJO FRACIONADO BRIE SÃO VICENTE 115 G', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/queijo-fracionado-brie-sao-vicente-115-g-pmg-atacadista.jpg', gtin: '7896926700048' },
  { id: 838, name: 'QUEIJO FRACIONADO CAMEMBERT SÃO VICENTE 125 G', category: 'Derivados de Leite', price: 12.75, image: 'https://www.marquesvendaspmg.shop/images/queijo-fracionado-camembert-sao-vicente-125-g-pmg-atacadista.jpg', gtin: '7896926700017' },
  { id: 839, name: 'QUEIJO FRACIONADO CAMEMBERT YEMA 125 G', category: 'Derivados de Leite', price: 10.90, image: 'https://www.marquesvendaspmg.shop/images/queijo-fracionado-camembert-yema-125-g-pmg-atacadista.jpg', gtin: '7896425000731' },
  { id: 840, name: 'QUEIJO FRACIONADO GRUYÉRE VIGOR 145 G', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/queijo-fracionado-gruyere-vigor-145-g-pmg-atacadista.jpg' },
  { id: 841, name: 'QUEIJO GOUDA BELLA ITÁLIA 3 KG', category: 'Derivados de Leite', price: 61.12, image: 'https://www.marquesvendaspmg.shop/images/queijo-gouda-bella-italia-3-kg-pmg-atacadista.jpg', gtin: '7898264360045' },
  { id: 842, name: 'QUEIJO GOUDA QUATÁ 3 KG', category: 'Derivados de Leite', price: 88.85, image: 'https://www.marquesvendaspmg.shop/images/queijo-gouda-quata-3-kg-pmg-atacadista.jpg', gtin: '7896183203092' },
  { id: 843, name: 'QUEIJO GOUDA TIROLEZ 3 KG', category: 'Derivados de Leite', price: 90.11, image: 'https://www.marquesvendaspmg.shop/images/queijo-gouda-tirolez-3-kg-pmg-atacadista.jpg', gtin: '7896030504020' },
  { id: 844, name: 'QUEIJO GRUYÉRE DOR 12 KG', category: 'Derivados de Leite', price: 80.72, image: 'https://www.marquesvendaspmg.shop/images/queijo-gruyere-dor-12-kg-pmg-atacadista.jpg', gtin: '7898727790556' },
  { id: 845, name: 'QUEIJO GRUYÉRE PEQUENO YEMA 7 KG', category: 'Derivados de Leite', price: 79.44, image: 'https://www.marquesvendaspmg.shop/images/queijo-gruyere-pequeno-yema-7-kg-pmg-atacadista.jpg', gtin: '7896425000540' },
  { id: 846, name: 'QUEIJO GRUYÉRE QUATÁ 12 KG', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/queijo-gruyere-quata-12-kg-pmg-atacadista.jpg' },
  { id: 847, name: 'QUEIJO MAASDAM SÃO VICENTE 12 KG', category: 'Derivados de Leite', price: 98.14, image: 'https://www.marquesvendaspmg.shop/images/queijo-maasdam-sao-vicente-12-kg-pmg-atacadista.jpg', gtin: '7896926702936' },
  { id: 848, name: 'QUEIJO MASCARPONE YEMA 350 G', category: 'Derivados de Leite', price: 22.81, image: 'https://www.marquesvendaspmg.shop/images/queijo-mascarpone-yema-350-g-pmg-atacadista.jpg', gtin: '7896425001714' },
  { id: 849, name: 'QUEIJO MINAS FRESCAL CORONATA 0.500 KG ( 500 GRAMAS)', category: 'Derivados de Leite', price: 39.64, image: 'https://www.marquesvendaspmg.shop/images/queijo-minas-frescal-coronata-500-g-pmg-atacadista.jpg', gtin: '7896728934269' },
  { id: 850, name: 'QUEIJO MINAS FRESCAL ITAMONTÊS 0.500 KG ( 500 GRAMAS)', category: 'Derivados de Leite', price: 36.64, image: 'https://www.marquesvendaspmg.shop/images/queijo-minas-frescal-itamontes-500-g-pmg-atacadista.jpg', gtin: '7898944630048' },
  { id: 851, name: 'QUEIJO MINAS FRESCAL POLENGHI 400 G', category: 'Derivados de Leite', price: 19.32, image: 'https://www.marquesvendaspmg.shop/images/queijo-minas-frescal-polenghi-400-g-pmg-atacadista.jpg', gtin: '7896207613241' },
  { id: 852, name: 'QUEIJO MINAS FRESCAL TIROLEZ 0.500 KG ( 500 GRAMAS)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/queijo-minas-frescal-tirolez-500-g-pmg-atacadista.jpg', gtin: '7896030509018' },
  { id: 853, name: 'QUEIJO MINAS MEIA CURA SCALA 1 KG', category: 'Derivados de Leite', price: 74.98, image: 'https://www.marquesvendaspmg.shop/images/queijo-minas-meia-cura-scala-1-kg-pmg-atacadista.jpg', gtin: '7898039680583' },
  { id: 854, name: 'QUEIJO MINAS PADRÃO CRIOULO 0.500 KG ( 500 GRAMAS)', category: 'Derivados de Leite', price: 69.93, image: 'https://www.marquesvendaspmg.shop/images/queijo-minas-padrao-crioulo-500-g-pmg-atacadista.jpg', gtin: '7896077600129' },
  { id: 855, name: 'QUEIJO MINAS PADRÃO SCALA 0.500 KG ( 500 GRAMAS)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/queijo-minas-padrao-scala-500-g-pmg-atacadista.jpg', gtin: '7898039680194' },
  { id: 856, name: 'QUEIJO MINAS PADRÃO TRÊS MARIAS 0.500 KG ( 500 GRAMAS)', category: 'Derivados de Leite', price: 50.64, image: 'https://www.marquesvendaspmg.shop/images/queijo-minas-padrao-tres-marias-500-g-pmg-atacadista.jpg', gtin: '7898024450146' },
  { id: 857, name: 'QUEIJO POLENGUINHO POLENGHI 17 G (CX 24 UN)', category: 'Derivados de Leite', price: 26.02, image: 'https://www.marquesvendaspmg.shop/images/queijo-polenguinho-polenghi-17-g-pmg-atacadista.jpg', gtin: '7891143017788' },
  { id: 858, name: 'QUEIJO PRATO APOLO 3.5 KG', category: 'Derivados de Leite', price: 36.89, image: 'https://www.marquesvendaspmg.shop/images/queijo-prato-apolo-35-kg-pmg-atacadista.jpg', gtin: '7898902971022' },
  { id: 859, name: 'QUEIJO PRATO CORONATA 3.5 KG', category: 'Derivados de Leite', price: 44.15, image: 'https://www.marquesvendaspmg.shop/images/queijo-prato-coronata-35-kg-pmg-atacadista.jpg', gtin: '7896728900035' },
  { id: 860, name: 'QUEIJO PRATO CRISTAL 3.5 KG', category: 'Derivados de Leite', price: 33.87, image: 'https://www.marquesvendaspmg.shop/images/queijo-prato-cristal-35-kg-pmg-atacadista.jpg', gtin: '7898930456027' },
  { id: 861, name: 'QUEIJO PRATO DA VACA 3.5 KG', category: 'Derivados de Leite', price: 35.68, image: 'https://www.marquesvendaspmg.shop/images/queijo-prato-da-vaca-35-kg-pmg-atacadista.jpg', gtin: '7897360110134' },
  { id: 862, name: 'QUEIJO PRATO DEALE 2.8 KG', category: 'Derivados de Leite', price: 33.87, image: 'https://www.marquesvendaspmg.shop/images/queijo-prato-deale-28-kg-pmg-atacadista.jpg', gtin: '7898946401073' },
  { id: 863, name: 'QUEIJO PRATO ESFÉRICO TIROLEZ 2 KG', category: 'Derivados de Leite', price: 83.91, image: 'https://www.marquesvendaspmg.shop/images/queijo-prato-esferico-tirolez-2-kg-pmg-atacadista.jpg', gtin: '7896030507014' },
  { id: 864, name: 'QUEIJO PRATO FATIADO PROCESSADO 160 FATIAS VIGOR 2,24 KILO', category: 'Derivados de Leite', price: 100.51, image: 'https://www.marquesvendaspmg.shop/images/queijo-prato-fatiado-processado-160-fatias-vigor-224-kilo-pmg-atacadista.jpg', gtin: '7896625210183' },
  { id: 865, name: 'QUEIJO PRATO FATIADO PROCESSADO 184 FATIAS SCHREIBER 2,27 KILO', category: 'Derivados de Leite', price: 99.58, image: 'https://www.marquesvendaspmg.shop/images/queijo-prato-fatiado-processado-184-fatias-schreiber-227-kilo-pmg-atacadista.jpg', gtin: '7898258810259' },
  { id: 866, name: 'QUEIJO PRATO FATIADO PROCESSADO 192 FATIAS POLENGHI 2,73 KILO', category: 'Derivados de Leite', price: 110.89, image: 'https://www.marquesvendaspmg.shop/images/queijo-prato-fatiado-processado-192-fatias-polenghi-273-kilo-pmg-atacadista.jpg', gtin: '7891143002487' },
  { id: 867, name: 'QUEIJO PRATO FATIADO PROCESSADO SABOR AMERICAN CHEESE 25 FATIAS SCAR 500 G', category: 'Derivados de Leite', price: 24.19, image: 'https://www.marquesvendaspmg.shop/images/queijo-prato-fatiado-processado-sabor-american-cheese-25-fatias-scar-500-g-pmg-atacadista.jpg', gtin: '7898340990128' },
  { id: 868, name: 'QUEIJO PRATO FATIADO PROCESSADO SABOR CHEDDAR 25 FATIAS SCAR 500 G', category: 'Derivados de Leite', price: 24.19, image: 'https://www.marquesvendaspmg.shop/images/queijo-prato-fatiado-processado-sabor-cheddar-25-fatias-scar-500-g-pmg-atacadista.jpg', gtin: '7898340990180' },
  { id: 869, name: 'QUEIJO PRATO MONTE CASTELO 3.5 KG', category: 'Derivados de Leite', price: 38.10, image: 'https://www.marquesvendaspmg.shop/images/queijo-prato-monte-castelo-35-kg-pmg-atacadista.jpg', gtin: '7898603780039' },
  { id: 870, name: 'QUEIJO PRATO SCALA 3.5 KG', category: 'Derivados de Leite', price: 48.38, image: 'https://www.marquesvendaspmg.shop/images/queijo-prato-scala-35-kg-pmg-atacadista.jpg', gtin: '7898039680118' },
  { id: 871, name: 'QUEIJO PRATO TIROLEZ 3.5 KG', category: 'Derivados de Leite', price: 44.75, image: 'https://www.marquesvendaspmg.shop/images/queijo-prato-tirolez-35-kg-pmg-atacadista.jpg', gtin: '7896030501012' },
  { id: 872, name: 'QUEIJO PRATO TRÊS MARIAS 3.5 KG', category: 'Derivados de Leite', price: 39.31, image: 'https://www.marquesvendaspmg.shop/images/queijo-prato-tres-marias-35-kg-pmg-atacadista.jpg', gtin: '7898024450085' },
  { id: 873, name: 'QUEIJO REINO TIROLEZ 1.6 KG', category: 'Derivados de Leite', price: 92.05, image: 'https://www.marquesvendaspmg.shop/images/queijo-reino-tirolez-16-kg-pmg-atacadista.jpg', gtin: '7896030506017' },
  { id: 874, name: 'QUEIJO TIPO BURRATA DE BÚFALA DOR 180 G', category: 'Derivados de Leite', price: 23.05, image: 'https://www.marquesvendaspmg.shop/images/queijo-tipo-burrata-de-bufala-dor-180-g-pmg-atacadista.jpg', gtin: '7898727790617' },
  { id: 875, name: 'QUEIJO TIPO BURRATA DE BÚFALA LEVITARE 150 G', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/queijo-tipo-burrata-de-bufala-levitare-150-g-pmg-atacadista.jpg', gtin: '7898905835598' },
  { id: 876, name: 'REQUEIJÃO AFFAMATO COM AMIDO 1,5 KILO', category: 'Derivados de Leite', price: 13.55, image: 'https://www.marquesvendaspmg.shop/images/requeijao-affamato-com-amido-15-kilo-pmg-atacadista.jpg', gtin: '7896728933002' },
  { id: 877, name: 'REQUEIJÃO CATUPIRY SEM AMIDO 1,5 KILO', category: 'Derivados de Leite', price: 56.36, image: 'https://www.marquesvendaspmg.shop/images/requeijao-catupiry-sem-amido-15-kilo-pmg-atacadista.jpg', gtin: '7896353301207' },
  { id: 878, name: 'REQUEIJÃO CATUPIRY SEM AMIDO 3,6 KILO', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/requeijao-catupiry-sem-amido-36-kilo-pmg-atacadista.jpg', gtin: '7896353300026' },
  { id: 879, name: 'REQUEIJÃO CLARA MILK COM AMIDO 1,8 KILO', category: 'Derivados de Leite', price: 15.97, image: 'https://www.marquesvendaspmg.shop/images/requeijao-clara-milk-com-amido-18-kilo-pmg-atacadista.jpg', gtin: '7896557218134' },
  { id: 880, name: 'REQUEIJÃO COPO CRIOULO SEM AMIDO 220 G (CX 24 UN)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/requeijao-copo-crioulo-sem-amido-220-g-cx-24-un-pmg-atacadista.jpg' },
  { id: 881, name: 'REQUEIJÃO COPO GRANDE CATUPIRY SEM AMIDO 400 G (CX 15 UN)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/requeijao-copo-grande-catupiry-sem-amido-420-g-cx-15-un-pmg-atacadista.jpg', gtin: '7896353302068' },
  { id: 882, name: 'REQUEIJÃO COPO GRANDE SCALA SEM AMIDO 380 G', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/requeijao-copo-grande-scala-sem-amido-380-g-cx-12-un-pmg-atacadista.jpg', gtin: '7898039680873' },
  { id: 883, name: 'REQUEIJÃO COPO GRANDE TIROLEZ SEM AMIDO 400 G (CX 12 UN)', category: 'Derivados de Leite', price: 201.53, image: 'https://www.marquesvendaspmg.shop/images/requeijao-copo-grande-tirolez-sem-amido-400-g-cx-12-un-pmg-atacadista.jpg', gtin: '7896030521690' },
  { id: 884, name: 'REQUEIJÃO COPO POÇOS DE CALDAS SEM AMIDO 200 G (CX 24 UN)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/requeijao-copo-pocos-de-caldas-sem-amido-200-g-cx-24-un-pmg-atacadista.jpg' },
  { id: 885, name: 'REQUEIJÃO COPO SCALA SEM AMIDO 200 G (CX 24 UN)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/requeijao-copo-scala-sem-amido-200-g-cx-24-un-pmg-atacadista.jpg', gtin: '7898039680392' },
  { id: 886, name: 'REQUEIJÃO COPO SUPREMO SEM AMIDO 200 G (CX 12 UN)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/requeijao-copo-supremo-sem-amido-200-g-cx-24-un-pmg-atacadista.jpg', gtin: '7898217001445' },
  { id: 887, name: 'REQUEIJÃO COPO TIROLEZ SEM AMIDO 200 G (CX 24 UN)', category: 'Derivados de Leite', price: 207.77, image: 'https://www.marquesvendaspmg.shop/images/requeijao-copo-tirolez-sem-amido-200-g-cx-24-un-pmg-atacadista.jpg', gtin: '7896030518027' },
  { id: 888, name: 'REQUEIJÃO CORONATA COM AMIDO 3,6 KILO', category: 'Derivados de Leite', price: 54.18, image: 'https://www.marquesvendaspmg.shop/images/requeijao-coronata-com-amido-36-kilo-pmg-atacadista.jpg', gtin: '7896728971066' },
  { id: 889, name: 'REQUEIJÃO CORONATA COM GORDURA VEGETAL E AMIDO 1,5 KILO', category: 'Derivados de Leite', price: 21.96, image: 'https://www.marquesvendaspmg.shop/images/requeijao-coronata-com-gordura-vegetal-e-amido-15-kilo-pmg-atacadista.jpg', gtin: '7896728985605' },
  { id: 891, name: 'REQUEIJÃO CREMILLE COM AMIDO 1,5 KILO', category: 'Derivados de Leite', price: 10.16, image: 'https://www.marquesvendaspmg.shop/images/requeijao-cremille-com-amido-15-kilo-pmg-atacadista.jpg', gtin: '7896557200023' },
  { id: 892, name: 'REQUEIJÃO DA FAZENDA "VERDE" COM AMIDO 1,8 KILO', category: 'Derivados de Leite', price: 13.91, image: 'https://www.marquesvendaspmg.shop/images/requeijao-da-fazenda-verde-com-amido-18-kilo-pmg-atacadista.jpg', gtin: '7897159500160' },
  { id: 893, name: 'REQUEIJÃO DALLORA COM AMIDO 1,8 KILO', category: 'Derivados de Leite', price: 15.72, image: 'https://www.marquesvendaspmg.shop/images/requeijao-dallora-com-amido-18-kilo-pmg-atacadista.jpg', gtin: '7896196301532' },
  { id: 894, name: 'REQUEIJÃO DALLORA COM AMIDO 3,6 KILO', category: 'Derivados de Leite', price: 48.98, image: 'https://www.marquesvendaspmg.shop/images/requeijao-dallora-com-amido-36-kilo-pmg-atacadista.jpg', gtin: '7896196301549' },
  { id: 895, name: 'REQUEIJÃO DANÚBIO SEM AMIDO 1 KILO', category: 'Derivados de Leite', price: 35.85, image: 'https://www.marquesvendaspmg.shop/images/requeijao-danubio-sem-amido-1-kilo-pmg-atacadista.jpg', gtin: '7896068000273' },
  { id: 896, name: 'REQUEIJÃO GALILEO COM AMIDO 1,5 KILO', category: 'Derivados de Leite', price: 14.98, image: 'https://www.marquesvendaspmg.shop/images/requeijao-galileo-com-amido-15-kilo-pmg-atacadista.jpg', gtin: '7896728992528' },
  { id: 897, name: 'REQUEIJÃO IPANEMA SEM AMIDO 1,5 KILO', category: 'Derivados de Leite', price: 38.64, image: 'https://www.marquesvendaspmg.shop/images/requeijao-ipanema-sem-amido-15-kilo-pmg-atacadista.jpg', gtin: '7896114101718' },
  { id: 898, name: 'REQUEIJÃO MILK TOP COM AMIDO 1,8 KILO', category: 'Derivados de Leite', price: 11.85, image: 'https://www.marquesvendaspmg.shop/images/requeijao-milk-top-com-amido-18-kilo-pmg-atacadista.jpg', gtin: '7896557200108' },
  { id: 899, name: 'REQUEIJÃO PARMATO COM AMIDO 1,8 KILO', category: 'Derivados de Leite', price: 35.32, image: 'https://www.marquesvendaspmg.shop/images/requeijao-parmato-com-amido-18-kilo-pmg-atacadista.jpg', gtin: '7898282530130' },
  { id: 900, name: 'REQUEIJÃO PEQUENO CORONATA COM AMIDO 400 G', category: 'Derivados de Leite', price: 8.76, image: 'https://www.marquesvendaspmg.shop/images/requeijao-pequeno-coronata-com-amido-400-g-pmg-atacadista.jpg', gtin: '7896728991071' },
  { id: 901, name: 'REQUEIJÃO PIZZALET COM AMIDO 1,8 KILO', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/requeijao-pizzalet-com-amido-18-kilo-pmg-atacadista.jpg', gtin: '7898239261940' },
  { id: 902, name: 'REQUEIJÃO QUATÁ SEM AMIDO 1,5 KILO', category: 'Derivados de Leite', price: 42.33, image: 'https://www.marquesvendaspmg.shop/images/requeijao-quata-sem-amido-15-kilo-pmg-atacadista.jpg', gtin: '7896183202095' },
  { id: 903, name: 'REQUEIJÃO REKEMINAS COM AMIDO 1,8 KILO', category: 'Derivados de Leite', price: 13.22, image: 'https://www.marquesvendaspmg.shop/images/requeijao-rekeminas-com-amido-18-kilo-pmg-atacadista.jpg', gtin: '7896825400346' },
  { id: 904, name: 'REQUEIJÃO ROSELI SEM AMIDO 1,5 KILO', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/requeijao-roseli-sem-amido-15-kilo-pmg-atacadista.jpg', gtin: '7896825401008' },
  { id: 905, name: 'REQUEIJÃO SABOR CHEDDAR CATUPIRY 1,010 KILO', category: 'Derivados de Leite', price: 47.85, image: 'https://www.marquesvendaspmg.shop/images/requeijao-sabor-cheddar-catupiry-1010-kilo-pmg-atacadista.jpg', gtin: '7896353301542' },
  { id: 906, name: 'REQUEIJÃO SABOR CHEDDAR CORONATA 1,5 KILO', category: 'Derivados de Leite', price: 48.22, image: 'https://www.marquesvendaspmg.shop/images/requeijao-sabor-cheddar-coronata-15-kilo-pmg-atacadista.jpg', gtin: '7896728932579' },
  { id: 907, name: 'REQUEIJÃO SABOR CHEDDAR PEQUENO CORONATA 240 G', category: 'Derivados de Leite', price: 10.23, image: 'https://www.marquesvendaspmg.shop/images/requeijao-sabor-cheddar-pequeno-coronata-240-g-pmg-atacadista.jpg', gtin: '7896728900486' },
  { id: 908, name: 'REQUEIJÃO SABOR CHEDDAR POLENGHI 1,5 KILO', category: 'Derivados de Leite', price: 64.53, image: 'https://www.marquesvendaspmg.shop/images/requeijao-sabor-cheddar-polenghi-15-kilo-pmg-atacadista.jpg', gtin: '7891143018136' },
  { id: 909, name: 'REQUEIJÃO SABOR CHEDDAR SCALA 1,5 KILO', category: 'Derivados de Leite', price: 60.37, image: 'https://www.marquesvendaspmg.shop/images/requeijao-sabor-cheddar-scala-15-kilo-pmg-atacadista.jpg', gtin: '7898039680767' },
  { id: 910, name: 'REQUEIJÃO SABOR CHEDDAR SCALON 1,02 KILO', category: 'Derivados de Leite', price: 34.44, image: 'https://www.marquesvendaspmg.shop/images/requeijao-sabor-cheddar-scalon-102-kilo-pmg-atacadista.jpg', gtin: '7896728980358' },
  { id: 911, name: 'REQUEIJÃO SABOR CHEDDAR SOFFICE 1,2 KILO', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/requeijao-sabor-cheddar-soffice-12-kilo-pmg-atacadista.jpg' },
  { id: 912, name: 'REQUEIJÃO SABOR CHEDDAR TIROLEZ 1,5 KILO', category: 'Derivados de Leite', price: 49.19, image: 'https://www.marquesvendaspmg.shop/images/requeijao-sabor-cheddar-tirolez-15-kilo-pmg-atacadista.jpg', gtin: '7896030520822' },
  { id: 913, name: 'REQUEIJÃO SABOR CHEDDAR VALEZA 1,003 KILO', category: 'Derivados de Leite', price: 31.86, image: 'https://www.marquesvendaspmg.shop/images/requeijao-sabor-cheddar-valeza-1003-kilo-pmg-atacadista.jpg', gtin: '7898004442147' },
  { id: 914, name: 'REQUEIJÃO SCALA SEM AMIDO 1,5 KILO', category: 'Derivados de Leite', price: 49.17, image: 'https://www.marquesvendaspmg.shop/images/requeijao-scala-sem-amido-15-kilo-pmg-atacadista.jpg', gtin: '7898039680774' },
  { id: 915, name: 'REQUEIJÃO SCALA SEM AMIDO 3,6 KILO', category: 'Derivados de Leite', price: 125.92, image: 'https://www.marquesvendaspmg.shop/images/requeijao-scala-sem-amido-36-kilo-pmg-atacadista.jpg', gtin: '7898039680149' },
  { id: 916, name: 'REQUEIJÃO SCALON SEM AMIDO 1,5 KILO', category: 'Derivados de Leite', price: 45.48, image: 'https://www.marquesvendaspmg.shop/images/requeijao-scalon-sem-amido-15-kilo-pmg-atacadista.jpg', gtin: '7896728983427' },
  { id: 917, name: 'REQUEIJÃO TIROLEZ SEM AMIDO 1,5 KILO', category: 'Derivados de Leite', price: 42.58, image: 'https://www.marquesvendaspmg.shop/images/requeijao-tirolez-sem-amido-15-kilo-pmg-atacadista.jpg', gtin: '7896030521362' },
  { id: 918, name: 'REQUEIJÃO TIROLEZ SEM AMIDO 3,6 KILO', category: 'Derivados de Leite', price: 116.33, image: 'https://www.marquesvendaspmg.shop/images/requeijao-tirolez-sem-amido-36-kilo-pmg-atacadista.jpg', gtin: '7896030518423' },
  { id: 919, name: 'REQUEIJÃO TOP MILK COM AMIDO 1,8 KILO', category: 'Derivados de Leite', price: 13.91, image: 'https://www.marquesvendaspmg.shop/images/requeijao-top-milk-com-amido-18-kilo-pmg-atacadista.jpg', gtin: '7896557218226' },
  { id: 920, name: 'REQUEIJÃO TRADICIONAL CORONATA SEM AMIDO 1,5 KILO', category: 'Derivados de Leite', price: 43.79, image: 'https://www.marquesvendaspmg.shop/images/requeijao-tradicional-coronata-sem-amido-15-kilo-pmg-atacadista.jpg', gtin: '7896728911598' },
  { id: 921, name: 'REQUEIJÃO TRADICIONAL DALLORA SEM AMIDO 1,5 KILO', category: 'Derivados de Leite', price: 41.73, image: 'https://www.marquesvendaspmg.shop/images/requeijao-tradicional-dallora-sem-amido-15-kilo-pmg-atacadista.jpg', gtin: '7896196301709' },
  { id: 922, name: 'REQUEIJÃO TRADICIONAL SOFFICE SEM AMIDO 1,5 KILO', category: 'Derivados de Leite', price: 42.94, image: 'https://www.marquesvendaspmg.shop/images/requeijao-tradicional-soffice-sem-amido-15-kilo-pmg-atacadista.jpg', gtin: '7896557200238' },
  { id: 923, name: 'REQUEIJÃO TRÊS MARIAS SEM AMIDO 1,5 KILO', category: 'Derivados de Leite', price: 36.29, image: 'https://www.marquesvendaspmg.shop/images/requeijao-tres-marias-sem-amido-18-kilo-pmg-atacadista.jpg', gtin: '7898024450429' },
  { id: 924, name: 'REQUEIJÃO VALE DO PARDO COM AMIDO 1,8 KILO', category: 'Derivados de Leite', price: 12.57, image: 'https://www.marquesvendaspmg.shop/images/requeijao-vale-do-pardo-com-amido-18-kilo-pmg-atacadista.jpg', gtin: '7896557222834' },
  { id: 925, name: 'REQUEIJÃO VALEZA SEM AMIDO 1,003 KILO', category: 'Derivados de Leite', price: 27.70, image: 'https://www.marquesvendaspmg.shop/images/requeijao-valeza-sem-amido-1003-kilo-pmg-atacadista.jpg', gtin: '7898004442352' },
  { id: 926, name: 'REQUEIJÃO VIGOR SEM AMIDO 1,5 KILO', category: 'Derivados de Leite', price: 44.15, image: 'https://www.marquesvendaspmg.shop/images/requeijao-vigor-sem-amido-15-kilo-pmg-atacadista.jpg', gtin: '7891999010155' },
  { id: 927, name: 'REQUEIJÃO YEMA SEM AMIDO 1,5 KILO', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/requeijao-yema-sem-amido-15-kilo-pmg-atacadista.jpg' },
  { id: 930, name: 'RICOTA FRESCA CORONATA 0.520 KG ( 520 GRAMAS)', category: 'Derivados de Leite', price: 13.99, image: 'https://www.marquesvendaspmg.shop/images/ricota-fresca-coronata-520-g-pmg-atacadista.jpg', gtin: '7896728900080' },
  { id: 931, name: 'RICOTA FRESCA YEMA 0.400 KG ( 400 GRAMAS)', category: 'Derivados de Leite', price: 17.19, image: 'https://www.marquesvendaspmg.shop/images/ricota-fresca-yema-400-g-pmg-atacadista.jpg', gtin: '7896425000052' },
  { id: 932, name: 'APRESUNTADO AURORA 3,7 KILO PÇ', category: 'Derivados de Suíno', price: 67.79, image: 'https://www.marquesvendaspmg.shop/images/apresuntado-aurora-37-kilo-pc-pmg-atacadista.jpg', gtin: '7891164005177' },
  { id: 933, name: 'APRESUNTADO DÁLIA 3,7 KILO PÇ', category: 'Derivados de Suíno', price: 59.55, image: 'https://www.marquesvendaspmg.shop/images/apresuntado-dalia-37-kilo-pc-pmg-atacadista.jpg', gtin: '7898681794720' },
  { id: 934, name: 'APRESUNTADO DELI GOURMET 3,35 KILO PÇ', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/apresuntado-deli-gourmet-335-kilo-pc-pmg-atacadista.jpg', gtin: '7897053007901' },
  { id: 935, name: 'APRESUNTADO PEPERI AURORA 3,7 KILO PÇ', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/apresuntado-peperi-aurora-37-kilo-pc-pmg-atacadista.jpg' },
  { id: 936, name: 'APRESUNTADO PERDIGÃO 3,5 KILO PÇ', category: 'Derivados de Suíno', price: 73.25, image: 'https://www.marquesvendaspmg.shop/images/apresuntado-perdigao-35-kilo-pc-pmg-atacadista.jpg', gtin: '7891515220648' },
  { id: 937, name: 'APRESUNTADO PRIETO 3,65 KILO PÇ', category: 'Derivados de Suíno', price: 69.26, image: 'https://www.marquesvendaspmg.shop/images/apresuntado-prieto-365-kilo-pc-pmg-atacadista.jpg', gtin: '7897053000674' },
  { id: 938, name: 'APRESUNTADO REZENDE 3,4 KILO PÇ', category: 'Derivados de Suíno', price: 68.02, image: 'https://www.marquesvendaspmg.shop/images/apresuntado-rezende-34-kilo-pc-pmg-atacadista.jpg', gtin: '7894904577941' },
  { id: 939, name: 'APRESUNTADO SADIA 3,5 KILO PÇ', category: 'Derivados de Suíno', price: 79.14, image: 'https://www.marquesvendaspmg.shop/images/apresuntado-sadia-35-kilo-pc-pmg-atacadista.jpg', gtin: '7893000444904' },
  { id: 940, name: 'APRESUNTADO SEARA 3,5 KILO PÇ', category: 'Derivados de Suíno', price: 73.15, image: 'https://www.marquesvendaspmg.shop/images/apresuntado-seara-35-kilo-pc-pmg-atacadista.jpg', gtin: '7894904007059' },
  { id: 941, name: 'BACON EM CUBOS "BARRIGA" LACTOFRIOS 1 KILO PCT', category: 'Derivados de Suíno', price: 30.90, image: 'https://www.marquesvendaspmg.shop/images/bacon-em-cubos-barriga-lactofrios-1-kilo-pct-pmg-atacadista.jpg', gtin: '7898913656826' },
  { id: 942, name: 'BACON EM CUBOS "PERNIL" LACTOFRIOS 1 KILO PCT', category: 'Derivados de Suíno', price: 21.99, image: 'https://www.marquesvendaspmg.shop/images/bacon-em-cubos-pernil-lactofrios-1-kilo-pct-pmg-atacadista.jpg', gtin: '7898913656680' },
  { id: 947, name: 'BACON EM CUBOS PALETA BESSER 1,5 KILO PCT', category: 'Derivados de Suíno', price: 45.17, image: 'https://www.marquesvendaspmg.shop/images/bacon-em-cubos-paleta-besser-15-kilo-pct-pmg-atacadista.jpg', gtin: '7898920496149' },
  { id: 951, name: 'BACON ESPECIAL SEARA 5 KG', category: 'Derivados de Suíno', price: 24.37, image: 'https://www.marquesvendaspmg.shop/images/bacon-especial-seara-5-kilo-kilo-pmg-atacadista.jpg', gtin: '7894904006458' },
  { id: 952, name: 'BACON FATIADO "BARRIGA" BRASA 1 KILO PCT', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/bacon-fatiado-barriga-brasa-1-kilo-pct-pmg-atacadista.jpg' },
  { id: 953, name: 'BACON FATIADO "PALETA" BRASA 1 KILO PCT', category: 'Derivados de Suíno', price: 32.91, image: 'https://www.marquesvendaspmg.shop/images/bacon-fatiado-paleta-brasa-1-kilo-pct-pmg-atacadista.jpg', gtin: '7898720660320' },
  { id: 954, name: 'BACON FATIADO "PALETA" MISTER BEEF 1 KILO PCT', category: 'Derivados de Suíno', price: 37.50, image: 'https://www.marquesvendaspmg.shop/images/bacon-fatiado-paleta-mister-beef-1-kilo-pct-pmg-atacadista.jpg', gtin: '7896780400573' },
  { id: 956, name: 'BACON FATIADO "PAPADA" MISTER BEEF 1 KILO PCT', category: 'Derivados de Suíno', price: 37.97, image: 'https://www.marquesvendaspmg.shop/images/bacon-fatiado-papada-mister-beef-1-kilo-pct-pmg-atacadista.jpg', gtin: '7896780400450' },
  { id: 959, name: 'BACON FATIADO "PERNIL" LACTOFRIOS 1 KG', category: 'Derivados de Suíno', price: 31.02, image: 'https://www.marquesvendaspmg.shop/images/bacon-fatiado-lactofrios-1-kilo-pct-pmg-atacadista.jpg', gtin: '7898913656208' },
  { id: 960, name: 'BACON FATIADO PALETA BESSER 1,5 KILO PCT', category: 'Derivados de Suíno', price: 45.17, image: 'https://www.marquesvendaspmg.shop/images/bacon-fatiado-paleta-besser-15-kilo-pct-pmg-atacadista.jpg', gtin: '7898920496132' },
  { id: 962, name: 'BACON FATIADO REDONDO PALETA MISTER BEEF 1 KILO PCT', category: 'Derivados de Suíno', price: 36.88, image: 'https://www.marquesvendaspmg.shop/images/bacon-fatiado-redondo-paleta-mister-beef-1-kilo-pct-pmg-atacadista.jpg', gtin: '7896780400078' },
  { id: 963, name: 'BACON FATIADO SEARA GOURMET 2,5 KILO PCT', category: 'Derivados de Suíno', price: 120.89, image: 'https://www.marquesvendaspmg.shop/images/bacon-fatiado-seara-gourmet-25-kilo-pct-pmg-atacadista.jpg', gtin: '7894904214990' },
  { id: 966, name: 'BACON MANTA PERDIGÃO 4 KG', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/bacon-manta-perdigao-4-kg-kg-pmg-atacadista.jpg' },
  { id: 967, name: 'BACON MANTA REZENDE 4 KG', category: 'Derivados de Suíno', price: 24.37, image: 'https://www.marquesvendaspmg.shop/images/bacon-manta-rezende-4-kg-kg-pmg-atacadista.jpg', gtin: '7894904577958' },
  { id: 968, name: 'BACON MANTA SADIA 3.4 KG', category: 'Derivados de Suíno', price: 25.22, image: 'https://www.marquesvendaspmg.shop/images/bacon-manta-sadia-34-kg-kg-pmg-atacadista.jpg', gtin: '7893000526044' },
  { id: 969, name: 'BACON MÉDIO AURORA 3.7 KG', category: 'Derivados de Suíno', price: 32.37, image: 'https://www.marquesvendaspmg.shop/images/bacon-medio-aurora-37-kg-kg-pmg-atacadista.jpg', gtin: '7891164003029' },
  { id: 970, name: 'BACON PALETA DÁLIA 4.5 KG', category: 'Derivados de Suíno', price: 20.80, image: 'https://www.marquesvendaspmg.shop/images/bacon-paleta-dalia-45-kg-kg-pmg-atacadista.jpg', gtin: '7898681794850' },
  { id: 971, name: 'BACON PALETA FRICASA 4 KG', category: 'Derivados de Suíno', price: 24.15, image: 'https://www.marquesvendaspmg.shop/images/bacon-paleta-fricasa-4-kg-kg-pmg-atacadista.jpg', gtin: '7897177450034' },
  { id: 972, name: 'BANHA AURORA 1 KILO PCT', category: 'Derivados de Suíno', price: 16.63, image: 'https://www.marquesvendaspmg.shop/images/banha-aurora-1-kg-pct-pmg-atacadista.jpg', gtin: '7891164007010' },
  { id: 973, name: 'BANHA COOPAVEL 1 KILO PCT', category: 'Derivados de Suíno', price: 11.99, image: 'https://www.marquesvendaspmg.shop/images/banha-coopavel-1-kg-pct-pmg-atacadista.jpg', gtin: '7896448000800' },
  { id: 975, name: 'BARRIGA SUÍNA CONGELADA FRIORI 8 KG KG', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/barriga-suina-congelada-friori-8-kg-kg-pmg-atacadista.jpg' },
  { id: 976, name: 'BISTECA SUÍNA CONGELADA FRIMESA (CX 5 KG) CX', category: 'Derivados de Suíno', price: 107.40, image: 'https://www.marquesvendaspmg.shop/images/bisteca-suina-congelada-frimesa-cx-5-kg-cx-pmg-atacadista.jpg' },
  { id: 977, name: 'BISTECA SUÍNA CONGELADA PAMPLONA (CX 10 KG)', category: 'Derivados de Suíno', price: 174.90, image: 'https://www.marquesvendaspmg.shop/images/bisteca-suina-congelada-pamplona-cx-10-kg-pmg-atacadista.jpg', gtin: '7896716305934' },
  { id: 978, name: 'CALABRESA AURORA 5 KILO', category: 'Derivados de Suíno', price: 97.50, image: 'https://www.marquesvendaspmg.shop/images/calabresa-aurora-5-kilo-pmg-atacadista.jpg', gtin: '7891164050306' },
  { id: 979, name: 'CALABRESA BRASA 2 KILO', category: 'Derivados de Suíno', price: 39.38, image: 'https://www.marquesvendaspmg.shop/images/calabresa-brasa-2-kilo-pmg-atacadista.jpg', gtin: '7898720660054' },
  { id: 980, name: 'CALABRESA CERATTI 2.5 KILO', category: 'Derivados de Suíno', price: 59.41, image: 'https://www.marquesvendaspmg.shop/images/calabresa-ceratti-25-kilo-pmg-atacadista.jpg', gtin: '7898618521467' },
  { id: 981, name: 'CALABRESA FATIADA CONGELADA FRIMESA 1 KILO', category: 'Derivados de Suíno', price: 28.31, image: 'https://www.marquesvendaspmg.shop/images/calabresa-fatiada-congelada-frimesa-1-kilo-pmg-atacadista.jpg', gtin: '7896275900625' },
  { id: 982, name: 'CALABRESA FATIADA RESFRIADA CERATTI 1 KILO', category: 'Derivados de Suíno', price: 44.55, image: 'https://www.marquesvendaspmg.shop/images/calabresa-fatiada-resfriada-ceratti-1-kilo-pmg-atacadista.jpg', gtin: '7898618520880' },
  { id: 983, name: 'CALABRESA FATIADA RESFRIADA LACTOFRIOS 1 KILO', category: 'Derivados de Suíno', price: 20.96, image: 'https://www.marquesvendaspmg.shop/images/calabresa-fatiada-resfriada-lactofrios-1-kilo-pmg-atacadista.jpg', gtin: '7898913656703' },
  { id: 984, name: 'CALABRESA FATIADA RESFRIADA MISTER BEEF 1 KILO', category: 'Derivados de Suíno', price: 28.33, image: 'https://www.marquesvendaspmg.shop/images/calabresa-fatiada-resfriada-mister-beef-1-kilo-pmg-atacadista.jpg', gtin: '7896780400696' },
  { id: 985, name: 'CALABRESA FRICASA 2.5 KILO', category: 'Derivados de Suíno', price: 41.95, image: 'https://www.marquesvendaspmg.shop/images/calabresa-fricasa-25-kilo-pmg-atacadista.jpg', gtin: '7897177450393' },
  { id: 986, name: 'CALABRESA FRIMESA 2.5 KILO', category: 'Derivados de Suíno', price: 52.67, image: 'https://www.marquesvendaspmg.shop/images/calabresa-frimesa-25-kilo-pmg-atacadista.jpg', gtin: '7896275920685' },
  { id: 987, name: 'CALABRESA LACTOFRIOS 2 KILO', category: 'Derivados de Suíno', price: 33.98, image: 'https://www.marquesvendaspmg.shop/images/calabresa-lactofrios-2-kilo-pmg-atacadista.jpg', gtin: '7898913656949' },
  { id: 988, name: 'CALABRESA NOBRE 2 KILO', category: 'Derivados de Suíno', price: 42.08, image: 'https://www.marquesvendaspmg.shop/images/calabresa-nobre-2-kilo-pmg-atacadista.jpg', gtin: '7891164136574' },
  { id: 989, name: 'CALABRESA PAMPLONA 2.5 KILO', category: 'Derivados de Suíno', price: 48.43, image: 'https://www.marquesvendaspmg.shop/images/calabresa-pamplona-25-kilo-pmg-atacadista.jpg', gtin: '7896716302070' },
  { id: 990, name: 'CALABRESA PRIETO 5 KILO', category: 'Derivados de Suíno', price: 95.54, image: 'https://www.marquesvendaspmg.shop/images/calabresa-prieto-5-kilo-pmg-atacadista.jpg', gtin: '7897053000698' },
  { id: 991, name: 'CALABRESA PURA PRIETO 5 KILO', category: 'Derivados de Suíno', price: 179.32, image: 'https://www.marquesvendaspmg.shop/images/calabresa-pura-prieto-5-kilo-pmg-atacadista.jpg', gtin: '7897053000049' },
  { id: 992, name: 'CALABRESA RETA AURORA 3 KILO', category: 'Derivados de Suíno', price: 73.16, image: 'https://www.marquesvendaspmg.shop/images/calabresa-reta-aurora-3-kilo-pmg-atacadista.jpg', gtin: '7891164005733' },
  { id: 993, name: 'CALABRESA RETA BRASA 2 KILO', category: 'Derivados de Suíno', price: 39.38, image: 'https://www.marquesvendaspmg.shop/images/calabresa-reta-brasa-2-kilo-pmg-atacadista.jpg', gtin: '7898720660153' },
  { id: 994, name: 'CALABRESA RETA CERATTI 2.5 KILO', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/calabresa-reta-ceratti-25-kilo-pmg-atacadista.jpg' },
  { id: 996, name: 'CALABRESA RETA PAMPLONA 2.5 KILO', category: 'Derivados de Suíno', price: 50.88, image: 'https://www.marquesvendaspmg.shop/images/calabresa-reta-pamplona-25-kilo-pmg-atacadista.jpg', gtin: '7896716311478' },
  { id: 997, name: 'CALABRESA RETA PRIETO 2.5 KILO', category: 'Derivados de Suíno', price: 48.69, image: 'https://www.marquesvendaspmg.shop/images/calabresa-reta-prieto-25-kilo-pmg-atacadista.jpg', gtin: '7897053010932' },
  { id: 998, name: 'CALABRESA RETA SADIA 2.5 KILO', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/calabresa-reta-sadia-25-kilo-pmg-atacadista.jpg', gtin: '7893000973817' },
  { id: 999, name: 'CALABRESA RETA SEARA 2.5 KILO', category: 'Derivados de Suíno', price: 46.56, image: 'https://www.marquesvendaspmg.shop/images/calabresa-reta-seara-25-kilo-pmg-atacadista.jpg', gtin: '7894904009688' },
  { id: 1000, name: 'CALABRESA SADIA 2.5 KILO', category: 'Derivados de Suíno', price: 57.32, image: 'https://www.marquesvendaspmg.shop/images/calabresa-sadia-25-kilo-pmg-atacadista.jpg', gtin: '7893000444232' },
  { id: 1001, name: 'CALABRESA SEARA 2.5 KILO', category: 'Derivados de Suíno', price: 46.56, image: 'https://www.marquesvendaspmg.shop/images/calabresa-seara-25-kilo-pmg-atacadista.jpg', gtin: '7894904009749' },
  { id: 1003, name: 'COPA FATIADA AURORA 100 G PCT', category: 'Derivados de Suíno', price: 13.46, image: 'https://www.marquesvendaspmg.shop/images/copa-fatiada-aurora-100-g-pct-pmg-atacadista.jpg', gtin: '7891164006259' },
  { id: 1004, name: 'COSTELA SUÍNA CONGELADA COM OSSO AURORA 1.5 KG', category: 'Derivados de Suíno', price: 33.93, image: 'https://www.marquesvendaspmg.shop/images/costela-suina-congelada-com-osso-aurora-15-kg-pmg-atacadista.jpg', gtin: '7891164001087' },
  { id: 1005, name: 'COSTELA SUÍNA CONGELADA COM OSSO FRIVATTI / FRIELLA 4 KG', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/costela-suina-congelada-com-osso-frivatti-friella-4-kg-pmg-atacadista.jpg' },
  { id: 1006, name: 'COSTELA SUÍNA CONGELADA TEMPERADA PAMPLONA 1 KG', category: 'Derivados de Suíno', price: 31.45, image: 'https://www.marquesvendaspmg.shop/images/costela-suina-congelada-temperada-pamplona-1-kg-pmg-atacadista.jpg', gtin: '7896716301226' },
  { id: 1007, name: 'COSTELA SUÍNA SALGADA REFFINATO 5 KILO PCT', category: 'Derivados de Suíno', price: 159.23, image: 'https://www.marquesvendaspmg.shop/images/costela-suina-salgada-reffinato-5-kilo-pct-pmg-atacadista.jpg', gtin: '7898966869198' },
  { id: 1008, name: 'FILÉ MIGNON SUÍNO CONGELADO TEMPERADO PAMPLONA 1.3 KG', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-mignon-suino-congelado-temperado-pamplona-13-kg-pmg-atacadista.jpg', gtin: '7896716301240' },
  { id: 1010, name: 'LINGUIÇA SUÍNA CONGELADA COM ALHO SABOR DE BRAGANÇA 500 G PCT', category: 'Derivados de Suíno', price: 17.31, image: 'https://www.marquesvendaspmg.shop/images/linguica-suina-congelada-com-alho-sabor-de-braganca-500-g-pct-pmg-atacadista.jpg', gtin: '7898959253126' },
  { id: 1011, name: 'LINGUIÇA SUÍNA CONGELADA COM AZEITONAS SABOR DE BRAGANÇA 500 G PCT', category: 'Derivados de Suíno', price: 17.31, image: 'https://www.marquesvendaspmg.shop/images/linguica-suina-congelada-com-azeitonas-sabor-de-braganca-500-g-pct-pmg-atacadista.jpg', gtin: '7898959253133' },
  { id: 1012, name: 'LINGUIÇA SUÍNA CONGELADA COM BACON SABOR DE BRAGANÇA 500 G PCT', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/linguica-suina-congelada-com-bacon-sabor-de-braganca-500-g-pct-pmg-atacadista.jpg' },
  { id: 1013, name: 'LINGUIÇA SUÍNA CONGELADA COM PIMENTA SABOR DE BRAGANÇA 500 G PCT', category: 'Derivados de Suíno', price: 17.31, image: 'https://www.marquesvendaspmg.shop/images/linguica-suina-congelada-com-pimenta-sabor-de-braganca-500-g-pct-pmg-atacadista.jpg', gtin: '7898959253119' },
  { id: 1014, name: 'LINGUIÇA SUÍNA CONGELADA COM PROVOLONE SABOR DE BRAGANÇA 500 G PCT', category: 'Derivados de Suíno', price: 17.31, image: 'https://www.marquesvendaspmg.shop/images/linguica-suina-congelada-com-provolone-sabor-de-braganca-500-g-pct-pmg-atacadista.jpg', gtin: '7898959253140' },
  { id: 1015, name: 'LINGUIÇA SUÍNA CONGELADA CUIABANA COM QUEIJO SABOR DE BRAGANÇA 500 G PCT', category: 'Derivados de Suíno', price: 20.91, image: 'https://www.marquesvendaspmg.shop/images/linguica-suina-congelada-cuiabana-com-queijo-sabor-de-braganca-500-g-pct-pmg-atacadista.jpg', gtin: '7898959253508' },
  { id: 1016, name: 'LINGUIÇA TOSCANA CONGELADA AURORA 5 KILO PCT', category: 'Derivados de Suíno', price: 109.32, image: 'https://www.marquesvendaspmg.shop/images/linguica-toscana-congelada-aurora-5-kilo-pct-pmg-atacadista.jpg', gtin: '7891164004019' },
  { id: 1017, name: 'LINGUIÇA TOSCANA CONGELADA NA BRASA PERDIGÃO 5 KILO PCT', category: 'Derivados de Suíno', price: 102.20, image: 'https://www.marquesvendaspmg.shop/images/linguica-toscana-congelada-na-brasa-perdigao-5-kilo-pct-pmg-atacadista.jpg', gtin: '7891515907839' },
  { id: 1018, name: 'LINGUIÇA TOSCANA CONGELADA SADIA 5 KILO PCT', category: 'Derivados de Suíno', price: 90.82, image: 'https://www.marquesvendaspmg.shop/images/linguica-toscana-congelada-sadia-5-kilo-pct-pmg-atacadista.jpg', gtin: '7893000024014' },
  { id: 1019, name: 'LINGUIÇA TOSCANA CONGELADA SEARA 5 KILO PCT', category: 'Derivados de Suíno', price: 83.80, image: 'https://www.marquesvendaspmg.shop/images/linguica-toscana-congelada-seara-5-kilo-pct-pmg-atacadista.jpg', gtin: '7894904009282' },
  { id: 1020, name: 'LOMBO CANADENSE AURORA 0.750G KG', category: 'Derivados de Suíno', price: 47.45, image: 'https://www.marquesvendaspmg.shop/images/lombo-canadense-aurora-0750g-kg-pmg-atacadista.jpg', gtin: '7891164005290' },
  { id: 1021, name: 'LOMBO CANADENSE CERATTI 1 KG', category: 'Derivados de Suíno', price: 58.13, image: 'https://www.marquesvendaspmg.shop/images/lombo-canadense-ceratti-1-kg-pmg-atacadista.jpg', gtin: '7898618520408' },
  { id: 1022, name: 'LOMBO CANADENSE DELI GOURMET 0.750G KG', category: 'Derivados de Suíno', price: 28.34, image: 'https://www.marquesvendaspmg.shop/images/lombo-canadense-deli-gourmet-0750g-kg-pmg-atacadista.jpg', gtin: '7897053010802' },
  { id: 1023, name: 'LOMBO CANADENSE LACTOFRIOS  1 KG', category: 'Derivados de Suíno', price: 35.59, image: 'https://www.marquesvendaspmg.shop/images/lombo-canadense-lactofrios-1-kg-pmg-atacadista.jpg', gtin: '7898913656352' },
  { id: 1024, name: 'LOMBO CANADENSE NOBRE  1 KG', category: 'Derivados de Suíno', price: 43.83, image: 'https://www.marquesvendaspmg.shop/images/lombo-canadense-nobre-1-kg-pmg-atacadista.jpg', gtin: '7891164130831' },
  { id: 1025, name: 'LOMBO CANADENSE SEARA GOURMET  1 KG', category: 'Derivados de Suíno', price: 49.34, image: 'https://www.marquesvendaspmg.shop/images/lombo-canadense-seara-gourmet-1-kg-pmg-atacadista.jpg', gtin: '7894904006229' },
  { id: 1026, name: 'LOMBO SUÍNO CONGELADO TEMPERADO PAMPLONA  1 KG', category: 'Derivados de Suíno', price: 28.73, image: 'https://www.marquesvendaspmg.shop/images/lombo-suino-congelado-temperado-pamplona-1-kg-pmg-atacadista.jpg', gtin: '7896716301257' },
  { id: 1028, name: 'LOMBO SUÍNO SALGADO REFFINATO 5 KILO PCT', category: 'Derivados de Suíno', price: 159.23, image: 'https://www.marquesvendaspmg.shop/images/lombo-suino-salgado-reffinato-5-kilo-pct-pmg-atacadista.jpg', gtin: '7898966869167' },
  { id: 1030, name: 'MORTADELA DEFUMADA OURO PERDIGÃO 4 KG', category: 'Derivados de Suíno', price: 21.21, image: 'https://www.marquesvendaspmg.shop/images/mortadela-defumada-ouro-perdigao-4-kg-pmg-atacadista.jpg', gtin: '7891515356736' },
  { id: 1031, name: 'MORTADELA REZENDE 5 KG', category: 'Derivados de Suíno', price: 9.24, image: 'https://www.marquesvendaspmg.shop/images/mortadela-rezende-5-kg-pmg-atacadista.jpg', gtin: '7894904000197' },
  { id: 1032, name: 'MORTADELA TRADICIONAL AURORA 5 KG', category: 'Derivados de Suíno', price: 12.12, image: 'https://www.marquesvendaspmg.shop/images/mortadela-tradicional-aurora-5-kg-pmg-atacadista.jpg', gtin: '7891164006709' },
  { id: 1033, name: 'MORTADELA TRADICIONAL BOLOGNA CERATTI 6 KG', category: 'Derivados de Suíno', price: 44.60, image: 'https://www.marquesvendaspmg.shop/images/mortadela-tradicional-bologna-ceratti-6-kg-pmg-atacadista.jpg', gtin: '7898907631082' },
  { id: 1034, name: 'MORTADELA TRADICIONAL MARBA 5 KG', category: 'Derivados de Suíno', price: 13.49, image: 'https://www.marquesvendaspmg.shop/images/mortadela-tradicional-marba-5-kg-pmg-atacadista.jpg', gtin: '7897268100015' },
  { id: 1035, name: 'ORELHA SUÍNA SALGADA COM MÁSCARA FRIELLA 10 KILO PCT', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/orelha-suina-salgada-com-mascara-friella-10-kilo-pct-pmg-atacadista.jpg' },
  { id: 1036, name: 'ORELHA SUÍNA SALGADA COM MÁSCARA REFFINATO 5 KILO PCT', category: 'Derivados de Suíno', price: 72.62, image: 'https://www.marquesvendaspmg.shop/images/orelha-suina-salgada-com-mascara-reffinato-5-kilo-pct-pmg-atacadista.jpg', gtin: '7898966869259' },
  { id: 1037, name: 'PAIO SUÍNO PAMPLONA 2.5 KILO PCT', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/paio-suino-pamplona-25-kilo-pct-pmg-atacadista.jpg', gtin: '7896716311430' },
  { id: 1038, name: 'PAIO SUÍNO SEARA 2.5 KILO PCT', category: 'Derivados de Suíno', price: 62.18, image: 'https://www.marquesvendaspmg.shop/images/paio-suino-seara-25-kilo-pct-pmg-atacadista.jpg', gtin: '7894904009312' },
  { id: 1039, name: 'PANCETA SUÍNA CONGELADA TEMPERADA APERITIVO FRIMESA 1 KILO PCT', category: 'Derivados de Suíno', price: 30.70, image: 'https://www.marquesvendaspmg.shop/images/panceta-suina-congelada-temperada-aperitivo-frimesa-1-kilo-pct-pmg-atacadista.jpg', gtin: '7896275983390' },
  { id: 1040, name: 'PANCETA SUÍNA CONGELADA TEMPERADA PAMPLONA 1 KG', category: 'Derivados de Suíno', price: 36.38, image: 'https://www.marquesvendaspmg.shop/images/panceta-suina-congelada-temperada-pamplona-1-kg-pmg-atacadista.jpg', gtin: '7896716312406' },
  { id: 1041, name: 'PARMA PRESUNTO CRU DESOSSADO ITALIANO PANINI 1 KG', category: 'Derivados de Suíno', price: 146.58, image: 'https://www.marquesvendaspmg.shop/images/parma-presunto-cru-desossado-italiano-panini-1-kg-pmg-atacadista.jpg', gtin: '2916200012584' },
  { id: 1042, name: 'PARMA PRESUNTO CRU FATIADO ITALIANO CERATTI 100 G PCT', category: 'Derivados de Suíno', price: 26.46, image: 'https://www.marquesvendaspmg.shop/images/parma-presunto-cru-fatiado-italiano-ceratti-100-g-pct-pmg-atacadista.jpg', gtin: '7898907631990' },
  { id: 1043, name: 'PARMA PRESUNTO CRU FATIADO ITALIANO DOR 80 G PCT', category: 'Derivados de Suíno', price: 19.05, image: 'https://www.marquesvendaspmg.shop/images/parma-presunto-cru-fatiado-italiano-dor-80-g-pct-pmg-atacadista.jpg', gtin: '7898902568451' },
  { id: 1044, name: 'PARMA PRESUNTO CRU FATIADO ITALIANO VITO BALDUCCI 500 G PCT', category: 'Derivados de Suíno', price: 83.81, image: 'https://www.marquesvendaspmg.shop/images/parma-presunto-cru-fatiado-italiano-vito-balducci-500-g-pct-pmg-atacadista.jpg', gtin: '7898727790167' },
  { id: 1045, name: 'PARMA PRESUNTO CRU FATIADO NACIONAL SADIA 100 G PCT', category: 'Derivados de Suíno', price: 36.54, image: 'https://www.marquesvendaspmg.shop/images/parma-presunto-cru-fatiado-nacional-sadia-100-g-pct-pmg-atacadista.jpg', gtin: '7893000290099' },
  { id: 1046, name: 'PÉ SUÍNO SALGADO FRIELLA 10 KILO PCT', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/pe-suino-salgado-friella-10-kilo-pct-pmg-atacadista.jpg' },
  { id: 1047, name: 'PÉ SUÍNO SALGADO REFFINATO 5 KILO PCT', category: 'Derivados de Suíno', price: 72.62, image: 'https://www.marquesvendaspmg.shop/images/pe-suino-salgado-reffinato-5-kilo-pct-pmg-atacadista.jpg', gtin: '7898966869105' },
  { id: 1048, name: 'PEPPERONI FATIADO CERATTI 1 KILO PCT', category: 'Derivados de Suíno', price: 70.50, image: 'https://www.marquesvendaspmg.shop/images/pepperoni-fatiado-ceratti-1-kilo-pct-pmg-atacadista.jpg', gtin: '7898907631709' },
  { id: 1049, name: 'PEPPERONI FATIADO FRIMESA 1 KILO PCT', category: 'Derivados de Suíno', price: 82.80, image: 'https://www.marquesvendaspmg.shop/images/pepperoni-fatiado-frimesa-1-kilo-pct-pmg-atacadista.jpg', gtin: '7896275900595' },
  { id: 1050, name: 'PEPPERONI FATIADO SADIA 1 KILO PCT', category: 'Derivados de Suíno', price: 121.93, image: 'https://www.marquesvendaspmg.shop/images/pepperoni-fatiado-sadia-1-kilo-pct-pmg-atacadista.jpg', gtin: '7893000522213' },
  { id: 1051, name: 'PEPPERONI FATIADO PEQUENO SEARA GOURMET 100 G', category: 'Derivados de Suíno', price: 10.83, image: 'https://www.marquesvendaspmg.shop/images/pepperoni-fatiado-seara-gourmet-100-g-pct-pmg-atacadista.jpg', gtin: '7894904211210' },
  { id: 1052, name: 'PERNIL SUÍNO CONGELADO DESFIADO ALFAMA 1 KILO PCT', category: 'Derivados de Suíno', price: 38.75, image: 'https://www.marquesvendaspmg.shop/images/pernil-suino-congelado-desfiado-alfama-1-kilo-pct-pmg-atacadista.jpg', gtin: '7898673791508' },
  { id: 1053, name: 'PERNIL SUÍNO CONGELADO SEM OSSO E SEM COURO FRIVATTI / FRIELLA 10 KG', category: 'Derivados de Suíno', price: 16.66, image: 'https://www.marquesvendaspmg.shop/images/pernil-suino-congelado-sem-osso-e-sem-couro-frivatti-friella-12-kg-pmg-atacadista.jpg' },
  { id: 1054, name: 'PERNIL SUÍNO CONGELADO SEM OSSO TEMPERADO PAMPLONA 1 KG', category: 'Derivados de Suíno', price: 30.11, image: 'https://www.marquesvendaspmg.shop/images/pernil-suino-congelado-sem-osso-temperado-pamplona-1-kg-pmg-atacadista.jpg', gtin: '7896716304081' },
  { id: 1055, name: 'PERNIL SUÍNO SALGADO REFFINATO 5 KILO PCT', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/pernil-suino-salgado-reffinato-5-kilo-pct-pmg-atacadista.jpg' },
  { id: 1056, name: 'PICANHA SUÍNA CONGELADA TEMPERADA PAMPLONA 1 KG', category: 'Derivados de Suíno', price: 36.38, image: 'https://www.marquesvendaspmg.shop/images/picanha-suina-congelada-temperada-pamplona-1-kg-pmg-atacadista.jpg', gtin: '7896716304067' },
  { id: 1057, name: 'PORCO A PASSARINHO CONGELADO TEMPERADO FRIMESA 1 KILO PCT', category: 'Derivados de Suíno', price: 27.90, image: 'https://www.marquesvendaspmg.shop/images/porco-a-passarinho-congelado-temperado-frimesa-1-kilo-pct-pmg-atacadista.jpg', gtin: '7896275981273' },
  { id: 1058, name: 'PRESUNTO AURORA 3.5 KILO PÇ', category: 'Derivados de Suíno', price: 85.96, image: 'https://www.marquesvendaspmg.shop/images/presunto-aurora-35-kilo-pc-pmg-atacadista.jpg', gtin: '7891164005610' },
  { id: 1059, name: 'PRESUNTO DÁLIA 3.3 KILO PÇ', category: 'Derivados de Suíno', price: 69.13, image: 'https://www.marquesvendaspmg.shop/images/presunto-dalia-33-kilo-pc-pmg-atacadista.jpg', gtin: '7898681794805' },
  { id: 1061, name: 'PRESUNTO PERDIGÃO 3.4 KILO PÇ', category: 'Derivados de Suíno', price: 84.15, image: 'https://www.marquesvendaspmg.shop/images/presunto-perdigao-34-kilo-pc-pmg-atacadista.jpg', gtin: '7891515220358' },
  { id: 1062, name: 'PRESUNTO PRIETO 3.35 KILO PÇ', category: 'Derivados de Suíno', price: 79.15, image: 'https://www.marquesvendaspmg.shop/images/presunto-prieto-335-kilo-pc-pmg-atacadista.jpg', gtin: '7897053000186' },
  { id: 1063, name: 'PRESUNTO REZENDE 3.4 KILO PÇ', category: 'Derivados de Suíno', price: 75.55, image: 'https://www.marquesvendaspmg.shop/images/presunto-rezende-34-kilo-pc-pmg-atacadista.jpg', gtin: '7894904578153' },
  { id: 1064, name: 'PRESUNTO SADIA 3.45 KILO PÇ', category: 'Derivados de Suíno', price: 108.53, image: 'https://www.marquesvendaspmg.shop/images/presunto-sadia-345-kilo-pc-pmg-atacadista.jpg', gtin: '7893000446366' },
  { id: 1065, name: 'PRESUNTO SEARA 3.5 KILO PÇ', category: 'Derivados de Suíno', price: 83.72, image: 'https://www.marquesvendaspmg.shop/images/presunto-seara-35-kilo-pc-pmg-atacadista.jpg', gtin: '7894904006304' },
  { id: 1066, name: 'RABO SUÍNO SALGADO COM SUAN REFFINATO 5 KILO PCT', category: 'Derivados de Suíno', price: 125.92, image: 'https://www.marquesvendaspmg.shop/images/rabo-suino-salgado-com-suan-reffinato-5-kilo-pct-pmg-atacadista.jpg', gtin: '7898966869037' },
  { id: 1067, name: 'RABO SUÍNO SALGADO SEM SUAN FRIELLA 10 KILO PCT', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/rabo-suino-salgado-sem-suan-friella-10-kilo-pct-pmg-atacadista.jpg' },
  { id: 1068, name: 'ROSBEEF PIGBEEF CERATTI 3 KILO', category: 'Derivados de Suíno', price: 282.67, image: 'https://www.marquesvendaspmg.shop/images/rosbeef-ceratti-3-kilo-pc-pmg-atacadista.jpg', gtin: '7898907631563' },
  { id: 1069, name: 'SALAME HAMBURGUÊS FATIADO DEFUMADO CERATTI 100 G PCT', category: 'Derivados de Suíno', price: 15.85, image: 'https://www.marquesvendaspmg.shop/images/salame-hamburgues-fatiado-defumado-ceratti-100-g-pct-pmg-atacadista.jpg', gtin: '7898618520767' },
  { id: 1070, name: 'SALAME ITALIANO DEFUMADO AURORA 0.600 KG (600 GRAMAS)', category: 'Derivados de Suíno', price: 87.63, image: 'https://www.marquesvendaspmg.shop/images/salame-italiano-defumado-aurora-0600-g-kg-pmg-atacadista.jpg', gtin: '7891164006044' },
  { id: 1071, name: 'SALAME ITALIANO DEFUMADO CERATTI 0.600 KG (600 GRAMAS)', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/salame-italiano-defumado-ceratti-0600-g-kg-pmg-atacadista.jpg' },
  { id: 1072, name: 'SALAME ITALIANO FATIADO DEFUMADO CERATTI 100 G PCT', category: 'Derivados de Suíno', price: 15.85, image: 'https://www.marquesvendaspmg.shop/images/salame-italiano-fatiado-defumado-ceratti-100-g-pct-pmg-atacadista.jpg', gtin: '7898618520750' },
  { id: 1073, name: 'SALAME ITALIANO SADIA 0.600 KG (600 GRAMAS)', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/salame-italiano-sadia-0600-g-kg-pmg-atacadista.jpg' },
  { id: 1074, name: 'SALAME ITALIANO SEARA GOURMET 0.675 KG (675 GRAMAS)', category: 'Derivados de Suíno', price: 74.02, image: 'https://www.marquesvendaspmg.shop/images/salame-italiano-seara-gourmet-0675-g-kg-pmg-atacadista.jpg', gtin: '7894904706976' },
  { id: 1075, name: 'SALSICHA CONGELADA HOT DOG AURORA 3 KILO PCT', category: 'Derivados de Suíno', price: 29.75, image: 'https://www.marquesvendaspmg.shop/images/salsicha-congelada-hot-dog-aurora-3-kilo-pct-pmg-atacadista.jpg', gtin: '7891164005665' },
  { id: 1076, name: 'SALSICHA CONGELADA HOT DOG ESTRELA 3 KILO PCT', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/salsicha-congelada-hot-dog-estrela-3-kilo-pct-pmg-atacadista.jpg' },
  { id: 1077, name: 'SALSICHA CONGELADA HOT DOG PERDIGÃO 5 KILO PCT', category: 'Derivados de Suíno', price: 46.44, image: 'https://www.marquesvendaspmg.shop/images/salsicha-congelada-hot-dog-perdigao-5-kilo-pct-pmg-atacadista.jpg', gtin: '7891515220983' },
  { id: 1078, name: 'SALSICHA CONGELADA HOT DOG SADIA 3 KILO PCT', category: 'Derivados de Suíno', price: 29.09, image: 'https://www.marquesvendaspmg.shop/images/salsicha-congelada-hot-dog-sadia-3-kilo-pct-pmg-atacadista.jpg', gtin: '7891515593452' },
  { id: 1079, name: 'SALSICHA CONGELADA HOT DOG SEARA 5 KILO PCT', category: 'Derivados de Suíno', price: 47.66, image: 'https://www.marquesvendaspmg.shop/images/salsicha-congelada-hot-dog-seara-5-kilo-pct-pmg-atacadista.jpg', gtin: '7894904572465' },
  { id: 1080, name: 'TORRESMO PRÉ FRITO CHAPARRAL 500 G PCT', category: 'Derivados de Suíno', price: 18.66, image: 'https://www.marquesvendaspmg.shop/images/torresmo-pre-frito-chaparral-500-g-pct-pmg-atacadista.jpg', gtin: '7898912867001' },
  { id: 1081, name: 'ACETO BALSÂMICO DI MODENA DI SALERNO 500 ML', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/aceto-balsamico-di-modena-di-salerno-500-ml-pmg-atacadista.jpg', gtin: '7897118400722' },
  { id: 1082, name: 'ACETO BALSÂMICO DI MODENA DON RAVELLO 500 ML', category: 'Derivados de Vegetal', price: 22.93, image: 'https://www.marquesvendaspmg.shop/images/aceto-balsamico-di-modena-don-ravello-500-ml-pmg-atacadista.jpg', gtin: '0602883849198' },
  { id: 1083, name: 'ALCACHOFRA CORAÇÃO CORTADO DI SALERNO 2,5 KILO', category: 'Derivados de Vegetal', price: 96.02, image: 'https://www.marquesvendaspmg.shop/images/alcachofra-coracao-cortado-di-salerno-25-kilo-pmg-atacadista.jpg', gtin: '7897118400302' },
  { id: 1084, name: 'ALCACHOFRA CORAÇÃO INTEIRO ARCO BELLO 2,5 KILO', category: 'Derivados de Vegetal', price: 91.94, image: 'https://www.marquesvendaspmg.shop/images/alcachofra-coracao-inteiro-arco-bello-25-kilo-pmg-atacadista.jpg', gtin: '7898246520252' },
  { id: 1085, name: 'ALCACHOFRA CORAÇÃO INTEIRO DI SALERNO 2,5 KILO', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/alcachofra-coracao-inteiro-di-salerno-25-kilo-pmg-atacadista.jpg', gtin: '7897118400135' },
  { id: 1086, name: 'ALCACHOFRA FUNDO DI SALERNO 2,5 KILO', category: 'Derivados de Vegetal', price: 78.52, image: 'https://www.marquesvendaspmg.shop/images/alcachofra-fundo-di-salerno-25-kilo-pmg-atacadista.jpg', gtin: '7897118401590' },
  { id: 1087, name: 'ALCAPARRA ARCO BELLO (BD 2 KILO)', category: 'Derivados de Vegetal', price: 89.28, image: 'https://www.marquesvendaspmg.shop/images/alcaparra-arco-bello-bd-2-kilo-pmg-atacadista.jpg', gtin: '7898246522133' },
  { id: 1088, name: 'ALCAPARRA DI SALERNO 700 G', category: 'Derivados de Vegetal', price: 45.53, image: 'https://www.marquesvendaspmg.shop/images/alcaparra-di-salerno-700-g-pmg-atacadista.jpg', gtin: '7897118400531' },
  { id: 1089, name: 'ALHO FRITO CROCANTE OISHII 500 G', category: 'Derivados de Vegetal', price: 27.19, image: 'https://www.marquesvendaspmg.shop/images/alho-frito-crocante-oishii-500-g-pmg-atacadista.jpg', gtin: '7898926533459' },
  { id: 1090, name: 'ALHO FRITO FINO DELEON 500 G', category: 'Derivados de Vegetal', price: 27.25, image: 'https://www.marquesvendaspmg.shop/images/alho-frito-fino-deleon-500-g-pmg-atacadista.jpg', gtin: '7898933169085' },
  { id: 1091, name: 'ALHO FRITO FINO ZAZO 500 G', category: 'Derivados de Vegetal', price: 17.79, image: 'https://www.marquesvendaspmg.shop/images/alho-frito-fino-zazo-500-g-pmg-atacadista.jpg', gtin: '7896190604875' },
  { id: 1092, name: 'ALHO INTEIRO DESCASCADO CONGELADO EASY CHEF 1,1 KILO', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/alho-inteiro-descascado-congelado-easy-chef-11-kilo-pmg-atacadista.jpg' },
  { id: 1093, name: 'ALHO INTEIRO DESCASCADO CONGELADO PRATIGEL 1,02 KILO', category: 'Derivados de Vegetal', price: 23.13, image: 'https://www.marquesvendaspmg.shop/images/alho-inteiro-descascado-congelado-pratigel-102-kilo-pmg-atacadista.jpg', gtin: '7897497601765' },
  { id: 1094, name: 'ALHO TRITURADO DELEON 1 KILO', category: 'Derivados de Vegetal', price: 9.32, image: 'https://www.marquesvendaspmg.shop/images/alho-triturado-deleon-1-kilo-pmg-atacadista.jpg', gtin: '7898933169016' },
  { id: 1095, name: 'ALHO TRITURADO GRANDE ARCO BELLO (BD 3 KILO)', category: 'Derivados de Vegetal', price: 24.40, image: 'https://www.marquesvendaspmg.shop/images/alho-triturado-grande-arco-bello-bd-3-kilo-pmg-atacadista.jpg', gtin: '7898246520139' },
  { id: 1096, name: 'ALHO TRITURADO GRANDE DELEON 3 KILO', category: 'Derivados de Vegetal', price: 24.83, image: 'https://www.marquesvendaspmg.shop/images/alho-triturado-grande-deleon-3-kilo-pmg-atacadista.jpg', gtin: '7898933169047' },
  { id: 1097, name: 'ANÉIS DE CEBOLA CONGELADOS PRÉ FRITOS EMPANADOS PRÉ FORMADOS BEM BRASIL 1,05 KILO (CX 6 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/aneis-de-cebola-congelados-pre-fritos-empanados-pre-formados-bem-brasil-105-kilo-cx-6-pct-pmg-atacadista.jpg', gtin: '7898921567794' },
  { id: 1098, name: 'ANÉIS DE CEBOLA CONGELADOS PRÉ FRITOS EMPANADOS PRÉ FORMADOS PICKERS MCCAIN 1,05 KILO (CX 10 PCT)', category: 'Derivados de Vegetal', price: 229.94, image: 'https://www.marquesvendaspmg.shop/images/aneis-de-cebola-congelados-pre-fritos-empanados-pre-formados-mccain-105-kilo-cx-10-pct-pmg-atacadista.jpg', gtin: '7896105800217' },
  { id: 1099, name: 'ANÉIS DE CEBOLA CONGELADOS PRÉ FRITOS EMPANADOS PRÉ FORMADOS MORIXE 1,1 KILO (CX 10 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/aneis-de-cebola-congelados-pre-fritos-empanados-pre-formados-morixe-11-kilo-cx-10-pct-pmg-atacadista.jpg' },
  { id: 1100, name: 'ARROZ 7 GRÃOS INTEGRAIS CAMIL 1 KILO', category: 'Derivados de Vegetal', price: 13.79, image: 'https://www.marquesvendaspmg.shop/images/arroz-7-graos-integrais-camil-1-kilo-pmg-atacadista.jpg', gtin: '7896006779841' },
  { id: 1101, name: 'ARROZ ARBÓRIO DI CASTELLI 1 KILO', category: 'Derivados de Vegetal', price: 23.69, image: 'https://www.marquesvendaspmg.shop/images/arroz-arborio-di-castelli-1-kilo-pmg-atacadista.jpg', gtin: '7898956081074' },
  { id: 1102, name: 'ARROZ ARBÓRIO DI SALERNO 1 KILO', category: 'Derivados de Vegetal', price: 25.22, image: 'https://www.marquesvendaspmg.shop/images/arroz-arborio-di-salerno-1-kilo-pmg-atacadista.jpg', gtin: '7897118402511' },
  { id: 1103, name: 'ARROZ BASMATI CAMIL 500 G', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/arroz-basmati-camil-500-g-pmg-atacadista.jpg', gtin: '7896006702696' },
  { id: 1104, name: 'ARROZ BRANCO PEQUENO TIPO 1 CAMIL 1 KILO (FDO 10 PCT)', category: 'Derivados de Vegetal', price: 63.98, image: 'https://www.marquesvendaspmg.shop/images/arroz-branco-pequeno-tipo-1-camil-1-kilo-fdo-10-pct-pmg-atacadista.jpg', gtin: '7896006711117' },
  { id: 1105, name: 'ARROZ BRANCO TIPO 1 FOOD SERVICE CAMIL 5 KILO (FDO 6 PCT)', category: 'Derivados de Vegetal', price: 175.63, image: 'https://www.marquesvendaspmg.shop/images/arroz-branco-tipo-1-food-service-camil-5-kilo-fdo-6-pct-pmg-atacadista.jpg', gtin: '7896006751137' },
  { id: 1106, name: 'ARROZ BRANCO TIPO 1 NAMORADO 5 KILO (FDO 6 PCT)', category: 'Derivados de Vegetal', price: 158.79, image: 'https://www.marquesvendaspmg.shop/images/arroz-branco-tipo-1-namorado-5-kilo-fdo-6-pct-pmg-atacadista.jpg', gtin: '7896079431158' },
  { id: 1107, name: 'ARROZ BRANCO TIPO 1 SOLITO 5 KILO (FDO 6 PCT)', category: 'Derivados de Vegetal', price: 150.68, image: 'https://www.marquesvendaspmg.shop/images/arroz-branco-tipo-1-solito-5-kilo-fdo-6-pct-pmg-atacadista.jpg', gtin: '7896062699961' },
  { id: 1108, name: 'ARROZ INTEGRAL CAMIL 1 KILO (FDO 10 PCT)', category: 'Derivados de Vegetal', price: 73.97, image: 'https://www.marquesvendaspmg.shop/images/arroz-integral-camil-1-kilo-fdo-10-pct-pmg-atacadista.jpg', gtin: '7896006755517' },
  { id: 1109, name: 'ARROZ INTEGRAL FOOD SERVICE CAMIL 2 KILO (FDO 5 PCT)', category: 'Derivados de Vegetal', price: 71.24, image: 'https://www.marquesvendaspmg.shop/images/arroz-integral-food-service-camil-2-kilo-fdo-5-pct-pmg-atacadista.jpg', gtin: '7896006795100' },
  { id: 1110, name: 'ARROZ PARBOILIZADO TIPO 1 FOOD SERVICE CAMIL 5 KILO (FDO 6 PCT)', category: 'Derivados de Vegetal', price: 171.20, image: 'https://www.marquesvendaspmg.shop/images/arroz-parboilizado-tipo-1-food-service-camil-5-kilo-fdo-6-pct-pmg-atacadista.jpg', gtin: '7896006751151' },
  { id: 1111, name: 'ARROZ PARBOILIZADO TIPO 1 NAMORADO 5 KILO (FDO 6 PCT)', category: 'Derivados de Vegetal', price: 164.13, image: 'https://www.marquesvendaspmg.shop/images/arroz-parboilizado-tipo-1-namorado-5-kilo-fdo-6-pct-pmg-atacadista.jpg', gtin: '7896079441157' },
  { id: 1112, name: 'ARROZ RISOTOS CULINÁRIA ITALIANA FOOD SERVICE CAMIL 2 KILO', category: 'Derivados de Vegetal', price: 33.74, image: 'https://www.marquesvendaspmg.shop/images/arroz-risotos-culinaria-italiana-food-service-camil-2-kilo-pmg-atacadista.jpg', gtin: '7896006793687' },
  { id: 1113, name: 'ASPARGOS BRANCO DI SALERNO 395 G', category: 'Derivados de Vegetal', price: 40.82, image: 'https://www.marquesvendaspmg.shop/images/aspargos-branco-di-salerno-395-g-pmg-atacadista.jpg', gtin: '7897118400968' },
  { id: 1114, name: 'AZEITE COMPOSTO 30% OLIVA E 70% SOJA LISBOA 500 ML ', category: 'Derivados de Vegetal', price: 13.92, image: 'https://www.marquesvendaspmg.shop/images/azeite-composto-30-oliva-e-soja-lisboa-500-ml-pmg-atacadista.jpg', gtin: '7898073358240' },
  { id: 1115, name: 'AZEITE COMPOSTO 50% OLIVA E 50% GIRASSOL LISBOA 500 ML', category: 'Derivados de Vegetal', price: 14.56, image: 'https://www.marquesvendaspmg.shop/images/azeite-composto-50-de-oliva-e-girassol-lisboa-500-ml-pmg-atacadista.jpg', gtin: '7898073359445' },
  { id: 1116, name: 'AZEITE COMPOSTO 5% OLIVA E 95% SOJA CARMELITA 500 ML', category: 'Derivados de Vegetal', price: 22.76, image: 'https://www.marquesvendaspmg.shop/images/azeite-composto-oliva-e-soja-carmelita-500-ml-pmg-atacadista.jpg', gtin: '7896096041651' },
  { id: 1117, name: 'AZEITE COMPOSTO 5% OLIVA E 95% SOJA FAISÃO 500 ML ', category: 'Derivados de Vegetal', price: 10.05, image: 'https://www.marquesvendaspmg.shop/images/azeite-composto-oliva-e-soja-faisao-500-ml-pmg-atacadista.jpg', gtin: '7908435500665' },
  { id: 1118, name: 'AZEITE COMPOSTO 12% OLIVA E 88% SOJA MARIA 500 ML', category: 'Derivados de Vegetal', price: 17.33, image: 'https://www.marquesvendaspmg.shop/images/azeite-composto-oliva-e-soja-maria-500-ml-pmg-atacadista.jpg', gtin: '7896036092934' },
  { id: 1119, name: 'AZEITE COMPOSTO TEMPERO CEBOLA E ALHO LISBOA BLEND 500 ML', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/azeite-composto-tempero-cebola-e-alho-lisboa-blend-500-ml-pmg-atacadista.jpg', gtin: '7898073355744' },
  { id: 1120, name: 'AZEITE DE OLIVA EXTRA VIRGEM ANDORINHA 500 ML', category: 'Derivados de Vegetal', price: 32.29, image: 'https://www.marquesvendaspmg.shop/images/azeite-de-oliva-extra-virgem-andorinha-500-ml-pmg-atacadista.jpg', gtin: '5601216120152' },
  { id: 1121, name: 'AZEITE DE OLIVA EXTRA VIRGEM COCINERO 500 ML', category: 'Derivados de Vegetal', price: 24.36, image: 'https://www.marquesvendaspmg.shop/images/azeite-de-oliva-extra-virgem-cocinero-500-ml-pmg-atacadista.jpg', gtin: '7790070218216' },
  { id: 1122, name: 'AZEITE DE OLIVA EXTRA VIRGEM GALLO 500 ML', category: 'Derivados de Vegetal', price: 28.66, image: 'https://www.marquesvendaspmg.shop/images/azeite-de-oliva-extra-virgem-gallo-500-ml-pmg-atacadista.jpg', gtin: '5601252231164' },
  { id: 1123, name: 'AZEITE DE OLIVA EXTRA VIRGEM MORIXE 500 ML', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/azeite-de-oliva-extra-virgem-morixe-500-ml-pmg-atacadista.jpg' },
  { id: 1124, name: 'AZEITE DE OLIVA GRANDE EXTRA VIRGEM GALLO 5 L', category: 'Derivados de Vegetal', price: 243.20, image: 'https://www.marquesvendaspmg.shop/images/azeite-de-oliva-grande-extra-virgem-gallo-5-l-cx-2-gl-pmg-atacadista.jpg', gtin: '5601252118939' },
  { id: 1125, name: 'AZEITE DE OLIVA GRANDE EXTRA VIRGEM REY 5,01 L', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/azeite-de-oliva-grande-extra-virgem-rey-501-l-cx-3-gl-pmg-atacadista.jpg' },
  { id: 1126, name: 'AZEITE DE OLIVA GRANDE EXTRA VIRGEM TERRANO 5,01 L', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/azeite-de-oliva-grande-extra-virgem-terrano-501-l-cx-3-gl-pmg-atacadista.jpg' },
  { id: 1127, name: 'AZEITE DE OLIVA MÉDIO EXTRA VIRGEM GALLO 2 L', category: 'Derivados de Vegetal', price: 112.36, image: 'https://www.marquesvendaspmg.shop/images/azeite-de-oliva-medio-extra-virgem-gallo-2-l-cx-6-gl-pmg-atacadista.jpg', gtin: '5601252107254' },
  { id: 1128, name: 'AZEITE DE OLIVA PEQUENO EXTRA VIRGEM GALLO 250 ML', category: 'Derivados de Vegetal', price: 17.04, image: 'https://www.marquesvendaspmg.shop/images/azeite-de-oliva-pequeno-extra-virgem-gallo-250-ml-pmg-atacadista.jpg', gtin: '5601252102433' },
  { id: 1129, name: 'AZEITE DE OLIVA SACHÊ BOM SABOR 4 ML (CX 200 UN)', category: 'Derivados de Vegetal', price: 155.49, image: 'https://www.marquesvendaspmg.shop/images/azeite-de-oliva-sache-bom-sabor-4-ml-cx-200-un-pmg-atacadista.jpg', gtin: '7896804600309' },
  { id: 1130, name: 'AZEITE DE OLIVA SACHÊ EKMA 4 ML (CX 120 UN)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/azeite-de-oliva-sache-ekma-4-ml-cx-120-un-pmg-atacadista.jpg' },
  { id: 1131, name: 'AZEITE DE OLIVA TIPO ÚNICO GALLO 500 ML', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/azeite-de-oliva-tipo-unico-gallo-500-ml-pmg-atacadista.jpg', gtin: '5601252106103' },
  { id: 1132, name: 'AZEITE DENDÊ CEPÊRA 900 ML', category: 'Derivados de Vegetal', price: 34.52, image: 'https://www.marquesvendaspmg.shop/images/azeite-dende-cepera-900-ml-pmg-atacadista.jpg', gtin: '7896025801080' },
  { id: 1133, name: 'AZEITE GRANDE COMPOSTO 30% OLIVA E 70% SOJA LISBOA 5,02 L', category: 'Derivados de Vegetal', price: 75.16, image: 'https://www.marquesvendaspmg.shop/images/azeite-grande-composto-30-oliva-e-soja-lisboa-502-l-pmg-atacadista.jpg', gtin: '7898073358073' },
  { id: 1134, name: 'AZEITE GRANDE COMPOSTO 50% OLIVA E 50% GIRASSOL LISBOA 5,02 L ', category: 'Derivados de Vegetal', price: 94.58, image: 'https://www.marquesvendaspmg.shop/images/azeite-grande-composto-50-oliva-e-girassol-lisboa-502-l-pmg-atacadista.jpg', gtin: '7898073356208' },
  { id: 1135, name: 'AZEITONA PRETA FATIADA ARCO BELLO (BD 1,8 KILO)', category: 'Derivados de Vegetal', price: 74.62, image: 'https://www.marquesvendaspmg.shop/images/azeitona-preta-fatiada-arco-bello-bd-18-kilo-pmg-atacadista.jpg', gtin: '7898246520009' },
  { id: 1136, name: 'AZEITONA PRETA FATIADA COLOSSO 2 KILO', category: 'Derivados de Vegetal', price: 71.10, image: 'https://www.marquesvendaspmg.shop/images/azeitona-preta-fatiada-colosso-2-kilo-pmg-atacadista.jpg', gtin: '7897342600172' },
  { id: 1137, name: 'AZEITONA PRETA FATIADA RAINHA (BD 1,8 KILO)', category: 'Derivados de Vegetal', price: 53.53, image: 'https://www.marquesvendaspmg.shop/images/azeitona-preta-fatiada-rainha-bd-18-kilo-pmg-atacadista.jpg', gtin: '7898972302061' },
  { id: 1138, name: 'AZEITONA PRETA GRAÚDA 11 X 13 AZAPA COLOSSO 2 KILO', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/azeitona-preta-grauda-11-x-13-azapa-colosso-2-kilo-pmg-atacadista.jpg', gtin: '7897342600257' },
  { id: 1139, name: 'AZEITONA PRETA GRAÚDA 12 X 16 COLOSSO 2 KILO', category: 'Derivados de Vegetal', price: 63.96, image: 'https://www.marquesvendaspmg.shop/images/azeitona-preta-grauda-12-x-16-colosso-2-kilo-pmg-atacadista.jpg', gtin: '7897342600035' },
  { id: 1140, name: 'AZEITONA PRETA GRAÚDA 9 X 11 AZAPA ARCO BELLO 2 KILO', category: 'Derivados de Vegetal', price: 115.93, image: 'https://www.marquesvendaspmg.shop/images/azeitona-preta-grauda-9-x-11-azapa-arco-bello-2-kilo-pmg-atacadista.jpg', gtin: '7898246520740' },
  { id: 1141, name: 'AZEITONA PRETA MÉDIA 20 X 24 ARCO BELLO 2 KILO', category: 'Derivados de Vegetal', price: 81.95, image: 'https://www.marquesvendaspmg.shop/images/azeitona-preta-media-20-x-24-arco-bello-2-kilo-pmg-atacadista.jpg', gtin: '7898246520986' },
  { id: 1143, name: 'AZEITONA PRETA MÉDIA 24 X 28 COLOSSO 2 KILO', category: 'Derivados de Vegetal', price: 69.29, image: 'https://www.marquesvendaspmg.shop/images/azeitona-preta-media-24-x-28-colosso-2-kilo-pmg-atacadista.jpg', gtin: '7897342601155' },
  { id: 1144, name: 'AZEITONA PRETA MIÚDA 45 X 50 COLOSSO 2 KILO', category: 'Derivados de Vegetal', price: 70.62, image: 'https://www.marquesvendaspmg.shop/images/azeitona-preta-miuda-45-x-50-colosso-2-kilo-pmg-atacadista.jpg', gtin: '7897342601100' },
  { id: 1145, name: 'AZEITONA PRETA SEM CAROÇO ARCO BELLO 1,8 KILO', category: 'Derivados de Vegetal', price: 85.28, image: 'https://www.marquesvendaspmg.shop/images/azeitona-preta-sem-caroco-arco-bello-18-kilo-pmg-atacadista.jpg', gtin: '7898246523383' },
  { id: 1146, name: 'AZEITONA PRETA SEM CAROÇO COLOSSO 2 KILO', category: 'Derivados de Vegetal', price: 73.29, image: 'https://www.marquesvendaspmg.shop/images/azeitona-preta-sem-caroco-colosso-2-kilo-pmg-atacadista.jpg', gtin: '7897342600189' },
  { id: 1147, name: 'AZEITONA VERDE FATIADA ARCO BELLO (BD 1,8 KILO)', category: 'Derivados de Vegetal', price: 49.30, image: 'https://www.marquesvendaspmg.shop/images/azeitona-verde-fatiada-arco-bello-bd-18-kilo-pmg-atacadista.jpg', gtin: '7898246523253' },
  { id: 1148, name: 'AZEITONA VERDE FATIADA COLOSSO 2 KILO', category: 'Derivados de Vegetal', price: 55.97, image: 'https://www.marquesvendaspmg.shop/images/azeitona-verde-fatiada-colosso-2-kilo-pmg-atacadista.jpg', gtin: '7897342600141' },
  { id: 1149, name: 'AZEITONA VERDE FATIADA RAINHA (BD 1,8 KILO)', category: 'Derivados de Vegetal', price: 46.67, image: 'https://www.marquesvendaspmg.shop/images/azeitona-verde-fatiada-rainha-bd-18-kilo-pmg-atacadista.jpg', gtin: '7898972302023' },
  { id: 1150, name: 'AZEITONA VERDE GRAÚDA 16 X 20 COLOSSO 2 KILO', category: 'Derivados de Vegetal', price: 55.30, image: 'https://www.marquesvendaspmg.shop/images/azeitona-verde-grauda-16-x-20-colosso-2-kilo-pmg-atacadista.jpg', gtin: '7897342600202' },
  { id: 1151, name: 'AZEITONA VERDE MÉDIA 24 X 28 ARCO BELLO (BD 2 KILO)', category: 'Derivados de Vegetal', price: 46.64, image: 'https://www.marquesvendaspmg.shop/images/azeitona-verde-media-24-x-28-arco-bello-bd-2-kilo-pmg-atacadista.jpg', gtin: '7898246520436' },
  { id: 1152, name: 'AZEITONA VERDE MÉDIA 24 X 28 COLOSSO (BD GRANDE 15 KILO)', category: 'Derivados de Vegetal', price: 343.79, image: 'https://www.marquesvendaspmg.shop/images/azeitona-verde-media-24-x-28-colosso-bd-grande-15-kilo-pmg-atacadista.jpg', gtin: '7897342600370' },
  { id: 1153, name: 'AZEITONA VERDE MÉDIA 24 X 28 COLOSSO (BD MÉDIO 7,5 KILO)', category: 'Derivados de Vegetal', price: 173.23, image: 'https://www.marquesvendaspmg.shop/images/azeitona-verde-media-24-x-28-colosso-bd-medio-75-kilo-pmg-atacadista.jpg', gtin: '7897342600387' },
  { id: 1154, name: 'AZEITONA VERDE MÉDIA 24 X 28 COLOSSO 2 KILO', category: 'Derivados de Vegetal', price: 46.64, image: 'https://www.marquesvendaspmg.shop/images/azeitona-verde-media-24-x-28-colosso-2-kilo-pmg-atacadista.jpg', gtin: '7897342600660' },
  { id: 1155, name: 'AZEITONA VERDE MÉDIA 24 X 28 NUCETE 1,01 KILO', category: 'Derivados de Vegetal', price: 20.45, image: 'https://www.marquesvendaspmg.shop/images/azeitona-verde-media-24-x-28-nucete-101-kilo-pmg-atacadista.jpg', gtin: '7898972302108' },
  { id: 1156, name: 'AZEITONA VERDE MÉDIA 24 X 28 TOZZI 2 KILO', category: 'Derivados de Vegetal', price: 40.94, image: 'https://www.marquesvendaspmg.shop/images/azeitona-verde-media-24-x-28-tozzi-2-kilo-pmg-atacadista.jpg', gtin: '7898909755267' },
  { id: 1157, name: 'AZEITONA VERDE MÉDIA 28 X 32 ARCO BELLO (BARRICA 40 KILO)', category: 'Derivados de Vegetal', price: 816.16, image: 'https://www.marquesvendaspmg.shop/images/azeitona-verde-media-28-x-32-arco-bello-barrica-40-kilo-pmg-atacadista.jpg', gtin: '7898246524243' },
  { id: 1158, name: 'AZEITONA VERDE MÉDIA 32 X 45 RAINHA (BD 2 KILO)', category: 'Derivados de Vegetal', price: 36.07, image: 'https://www.marquesvendaspmg.shop/images/azeitona-verde-media-32-x-45-rainha-bd-2-kilo-pmg-atacadista.jpg', gtin: '7898972302009' },
  { id: 1159, name: 'AZEITONA VERDE MIÚDA 40 X 50 ARCO BELLO (BD 2 KILO)', category: 'Derivados de Vegetal', price: 39.98, image: 'https://www.marquesvendaspmg.shop/images/azeitona-verde-miuda-40-x-50-arco-bello-bd-2-kilo-pmg-atacadista.jpg', gtin: '7898246524212' },
  { id: 1160, name: 'AZEITONA VERDE MIÚDA 45 X 50 COLOSSO 2 KILO', category: 'Derivados de Vegetal', price: 34.65, image: 'https://www.marquesvendaspmg.shop/images/azeitona-verde-miuda-45-x-50-colosso-2-kilo-pmg-atacadista.jpg', gtin: '7897342600134' },
  { id: 1161, name: 'AZEITONA VERDE MIÚDA 45 X 50 RAINHA (BD 2 KILO)', category: 'Derivados de Vegetal', price: 35.21, image: 'https://www.marquesvendaspmg.shop/images/azeitona-verde-miuda-45-x-50-rainha-bd-2-kilo-pmg-atacadista.jpg', gtin: '7898972302184' },
  { id: 1162, name: 'AZEITONA VERDE RECHEADA COLOSSO 2 KILO', category: 'Derivados de Vegetal', price: 63.96, image: 'https://www.marquesvendaspmg.shop/images/azeitona-verde-recheada-colosso-2-kilo-pmg-atacadista.jpg', gtin: '7897342600165' },
  { id: 1163, name: 'AZEITONA VERDE SEM CAROÇO ARCO BELLO 1,8 KILO', category: 'Derivados de Vegetal', price: 53.30, image: 'https://www.marquesvendaspmg.shop/images/azeitona-verde-sem-caroco-arco-bello-18-kilo-pmg-atacadista.jpg', gtin: '7898246523062' },
  { id: 1164, name: 'AZEITONA VERDE SEM CAROÇO COLOSSO (BD GRANDE 14 KILO)', category: 'Derivados de Vegetal', price: 363.77, image: 'https://www.marquesvendaspmg.shop/images/azeitona-verde-sem-caroco-colosso-bd-grande-14-kilo-pmg-atacadista.jpg', gtin: '7897342600349' },
  { id: 1165, name: 'AZEITONA VERDE SEM CAROÇO COLOSSO 2 KILO', category: 'Derivados de Vegetal', price: 55.97, image: 'https://www.marquesvendaspmg.shop/images/azeitona-verde-sem-caroco-colosso-2-kilo-pmg-atacadista.jpg', gtin: '7897342600158' },
  { id: 1166, name: 'AZEITONA VERDE SEM CAROÇO RAINHA (BD 1,8 KILO)', category: 'Derivados de Vegetal', price: 48.03, image: 'https://www.marquesvendaspmg.shop/images/azeitona-verde-sem-caroco-rainha-bd-18-kilo-pmg-atacadista.jpg', gtin: '7898972302016' },
  { id: 1167, name: 'BATATA CONGELADA CARINHAS BEM BRASIL 1,05 KILO (CX 10 PCT)', category: 'Derivados de Vegetal', price: 126.33, image: 'https://www.marquesvendaspmg.shop/images/batata-congelada-carinhas-bem-brasil-105-kilo-cx-10-pct-pmg-atacadista.jpg', gtin: '7898921567404' },
  { id: 1168, name: 'BATATA CONGELADA PRÉ FRITA COM CASCA DIPPERS CANOA TEMPERADA LAMBWESTON 2 KILO (CX 5 PCT)', category: 'Derivados de Vegetal', price: 188.43, image: 'https://www.marquesvendaspmg.shop/images/batata-congelada-pre-frita-com-casca-dippers-canoa-temperada-lambweston-2-kilo-cx-5-pct-pmg-atacadista.jpg', gtin: '8711571070393' },
  { id: 1169, name: 'BATATA CONGELADA PRÉ FRITA COM CASCA RÚSTICA CORTE CASEIRO BEM BRASIL 2,5 KILO (CX 6 PCT)', category: 'Derivados de Vegetal', price: 227.62, image: 'https://www.marquesvendaspmg.shop/images/batata-congelada-pre-frita-com-casca-rustica-corte-caseiro-bem-brasil-25-kilo-cx-6-pct-pmg-atacadista.jpg', gtin: '7898921567183' },
  { id: 1170, name: 'BATATA CONGELADA PRÉ FRITA COM CASCA RÚSTICA SKIN ON WEDGES MCCAIN 2,5 KILO (CX 5 PCT)', category: 'Derivados de Vegetal', price: 205.51, image: 'https://www.marquesvendaspmg.shop/images/batata-congelada-pre-frita-com-casca-rustica-skin-on-wedges-mccain-25-kilo-cx-5-pct-pmg-atacadista.jpg', gtin: '8710438024500' },
  { id: 1171, name: 'BATATA CONGELADA PRÉ FRITA COM CASCA RÚSTICA SURECRISP CRISPERS MCCAIN 2,5 KILO (CX 5 PCT)', category: 'Derivados de Vegetal', price: 259.86, image: 'https://www.marquesvendaspmg.shop/images/batata-congelada-pre-frita-com-casca-rustica-surecrisp-crispers-mccain-25-kilo-cx-5-pct-pmg-atacadista.jpg', gtin: '7797906054673' },
  { id: 1172, name: 'BATATA CONGELADA PRÉ FRITA COM CASCA RÚSTICA WEDGES TEMPERADA E ONDULADA LAMBWESTON 2 KILO (CX 5 PCT)', category: 'Derivados de Vegetal', price: 173.43, image: 'https://www.marquesvendaspmg.shop/images/batata-congelada-pre-frita-com-casca-rustica-wedges-temperada-e-ondulada-lambweston-2-kilo-cx-5-pct-pmg-atacadista.jpg', gtin: '8711571070454' },
  { id: 1173, name: 'BATATA CONGELADA PRÉ FRITA CRISSCUT CORTE XADREX TEMPERADA LAMBWESTON 2 KILO (CX 5 PCT)', category: 'Derivados de Vegetal', price: 192.58, image: 'https://www.marquesvendaspmg.shop/images/batata-congelada-pre-frita-crisscut-corte-xadrex-temperada-lambweston-2-kilo-cx-5-pct-pmg-atacadista.jpg', gtin: '7791688888389' },
  { id: 1174, name: 'BATATA CONGELADA PRÉ FRITA FRY N DIP CANOA MCCAIN 2,5 KILO (CX 6 PCT)', category: 'Derivados de Vegetal', price: 297.30, image: 'https://www.marquesvendaspmg.shop/images/batata-congelada-pre-frita-fry-n-dip-canoa-mccain-25-kilo-cx-6-pct-pmg-atacadista.jpg', gtin: '17797906001841' },
  { id: 1175, name: 'BATATA CONGELADA PRÉ FRITA HASH BROWN BEM BRASIL 1,06 KILO', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/batata-congelada-pre-frita-hash-brown-bem-brasil-106-kilo-pmg-atacadista.jpg' },
  { id: 1176, name: 'BATATA CONGELADA PRÉ FRITA MAXI CHIPS MCCAIN 2 KILO (CX 5 PCT)', category: 'Derivados de Vegetal', price: 317.12, image: 'https://www.marquesvendaspmg.shop/images/batata-congelada-pre-frita-maxi-chips-mccain-2-kilo-cx-5-pct-pmg-atacadista.jpg', gtin: '8710438091908' },
  { id: 1177, name: 'BATATA CONGELADA PRÉ FRITA NOISETTES MCCAIN 2,5 KILO (CX 4 PCT)', category: 'Derivados de Vegetal', price: 226.31, image: 'https://www.marquesvendaspmg.shop/images/batata-congelada-pre-frita-noisettes-mccain-25-kilo-cx-4-pct-pmg-atacadista.jpg', gtin: '7797906000984' },
  { id: 1178, name: 'BATATA CONGELADA PRÉ FRITA SMILES SORRISO MCCAIN 1,5 KILO (CX 6 PCT)', category: 'Derivados de Vegetal', price: 203.69, image: 'https://www.marquesvendaspmg.shop/images/batata-congelada-pre-frita-smiles-sorriso-mccain-15-kilo-cx-6-pct-pmg-atacadista.jpg', gtin: '7896105801443' },
  { id: 1179, name: 'BATATA PALHA EXTRAFINA DA TERRINHA 100 G', category: 'Derivados de Vegetal', price: 7.05, image: 'https://www.marquesvendaspmg.shop/images/batata-palha-extrafina-da-terrinha-100-g-pmg-atacadista.jpg', gtin: '7898693230681' },
  { id: 1180, name: 'BATATA PALHA EXTRAFINA KISABOR 100 G', category: 'Derivados de Vegetal', price: 6.12, image: 'https://www.marquesvendaspmg.shop/images/batata-palha-extrafina-kisabor-100-g-pmg-atacadista.jpg', gtin: '7898937864955' },
  { id: 1181, name: 'BATATA PALHA EXTRAFINA KROCK 500 G', category: 'Derivados de Vegetal', price: 13.33, image: 'https://www.marquesvendaspmg.shop/images/batata-palha-extrafina-krock-500-g-fdo-20-pct-pmg-atacadista.jpg', gtin: '7899593300863' },
  { id: 1182, name: 'BATATA PALHA TRADICIONAL KISABOR 100 G', category: 'Derivados de Vegetal', price: 6.12, image: 'https://www.marquesvendaspmg.shop/images/batata-palha-tradicional-kisabor-100-g-pmg-atacadista.jpg', gtin: '7898937864948' },
  { id: 1183, name: 'BATATA PALHA TRADICIONAL KROCK 500 G', category: 'Derivados de Vegetal', price: 13.33, image: 'https://www.marquesvendaspmg.shop/images/batata-palha-tradicional-krock-500-g-fdo-20-pct-pmg-atacadista.jpg', gtin: '7898736040031' },
  { id: 1184, name: 'BATATA PALHA TRADICIONAL PEQUENA YOKI 105 G', category: 'Derivados de Vegetal', price: 8.34, image: 'https://www.marquesvendaspmg.shop/images/batata-palha-tradicional-yoki-105-g-pmg-atacadista.jpg', gtin: '7891095031115' },
  { id: 1185, name: 'BATATA PALITO CONGELADA PRÉ FRITA 10 MM CORTE TRADICIONAL "EXTRA CRUNCH" SIMPLOT 2,5 KILO (CX 6 PCT)', category: 'Derivados de Vegetal', price: 245.57, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-10-mm-corte-tradicional-extra-crunch-simplot-25-kilo-cx-6-pct-pmg-atacadista.jpg', gtin: '7798304851543' },
  { id: 1186, name: 'BATATA PALITO CONGELADA PRÉ FRITA 10 MM CORTE TRADICIONAL RAPIPAP 2,5 KILO (CX 6 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-10-mm-corte-tradicional-rapipap-25-kilo-cx-6-pct-pmg-atacadista.jpg' },
  { id: 1187, name: 'BATATA PALITO CONGELADA PRÉ FRITA 10 MM CORTE TRADICIONAL SIMPLOT 2 KILO (CX 7 PCT)', category: 'Derivados de Vegetal', price: 186.02, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-10-mm-corte-tradicional-simplot-2-kilo-cx-7-pct-pmg-atacadista.jpg', gtin: '7798304851581' },
  { id: 1188, name: 'BATATA PALITO CONGELADA PRÉ FRITA 7 MM CORTE FINO "EXTRA CRUNCH" SIMPLOT 2,5 KILO (CX 6 PCT)', category: 'Derivados de Vegetal', price: 253.04, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-7-mm-corte-fino-extra-crunch-simplot-25-kilo-cx-6-pct-pmg-atacadista.jpg', gtin: '7798304851505' },
  { id: 1189, name: 'BATATA PALITO CONGELADA PRÉ FRITA 7 MM CORTE FINO "EXTRA CRUNCH" SKIN ON SIMPLOT 2,5 KILO (CX 6 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-7-mm-corte-fino-extra-crunch-skin-on-simplot-25-kilo-cx-6-pct-pmg-atacadista.jpg' },
  { id: 1190, name: 'BATATA PALITO CONGELADA PRÉ FRITA 7 MM CORTE FINO FAST FOOD BEM BRASIL 2 KILO (CX 6 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-7-mm-corte-fino-fast-food-bem-brasil-2-kilo-cx-6-pct-pmg-atacadista.jpg' },
  { id: 1191, name: 'BATATA PALITO CONGELADA PRÉ FRITA 7 MM CORTE FINO FAST FOOD BEM BRASIL 2 KILO (CX 7 PCT)', category: 'Derivados de Vegetal', price: 212.45, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-7-mm-corte-fino-fast-food-bem-brasil-2-kilo-cx-7-pct-pmg-atacadista.jpg' },
  { id: 1192, name: 'BATATA PALITO CONGELADA PRÉ FRITA 7 MM CORTE FINO FAST FOOD CRISPY BEM BRASIL 2 KILO (CX 6 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-7-mm-corte-fino-fast-food-crispy-bem-brasil-2-kilo-cx-6-pct-pmg-atacadista.jpg' },
  { id: 1193, name: 'BATATA PALITO CONGELADA PRÉ FRITA 7 MM CORTE FINO FAST FOOD MCCAIN 2,5 KILO (CX 5 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-7-mm-corte-fino-fast-food-mccain-225-kilo-cx-8-pct-pmg-atacadista.jpg', gtin: '17896105801242' },
  { id: 1194, name: 'BATATA PALITO CONGELADA PRÉ FRITA 7 MM CORTE FINO LAMBWESTON 2,25 KILO (CX 8 PCT)', category: 'Derivados de Vegetal', price: 255.35, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-7-mm-corte-fino-lambweston-225-kilo-cx-8-pct-pmg-atacadista.jpg' },
  { id: 1195, name: 'BATATA PALITO CONGELADA PRÉ FRITA 7 MM CORTE FINO MCCAIN 2,25 KILO (CX 8 PCT)', category: 'Derivados de Vegetal', price: 280.51, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-7-mm-corte-fino-mccain-225-kilo-cx-8-pct-pmg-atacadista.jpg' },
  { id: 1196, name: 'BATATA PALITO CONGELADA PRÉ FRITA 7 MM CORTE FINO MCCAIN 2,5 KILO (CX 5 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-7-mm-corte-fino-mccain-25-kilo-cx-5-pct-pmg-atacadista.jpg' },
  { id: 1197, name: 'BATATA PALITO CONGELADA PRÉ FRITA 7 MM CORTE FINO SIMPLOT 2,25 KILO (CX 8 PCT)', category: 'Derivados de Vegetal', price: 245.92, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-7-mm-corte-fino-simplot-225-kilo-cx-8-pct-pmg-atacadista.jpg', gtin: '7798304851703' },
  { id: 1198, name: 'BATATA PALITO CONGELADA PRÉ FRITA 7 MM CORTE FINO SURECRISP EXTRA CROCANTE MCCAIN 2,5KILO (CX 5 PCT)', category: 'Derivados de Vegetal', price: 257.70, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-7-mm-corte-fino-surecrisp-extra-crocante-mccain-225-kilo-cx-8-pct-pmg-atacadista.jpg' },
  { id: 1199, name: 'BATATA PALITO CONGELADA PRÉ FRITA 9 MM CORTE TRADICIONAL CANÇÃO 2 KILO (CX 5 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-9-mm-corte-tradicional-cancao-2-kilo-cx-5-pct-pmg-atacadista.jpg' },
  { id: 1200, name: 'BATATA PALITO CONGELADA PRÉ FRITA 9 MM CORTE TRADICIONAL HARVEST PRIDE RÚSTICA MCCAIN 2,5 KILO (CX 6 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-9-mm-corte-tradicional-harvest-pride-rustica-mccain-25-kilo-cx-6-p-pmg-atacadista.jpg' },
  { id: 1201, name: 'BATATA PALITO CONGELADA PRÉ FRITA 9 MM CORTE TRADICIONAL LAMBWESTON 2,5 KILO (CX 6 PCT)', category: 'Derivados de Vegetal', price: 217.69, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-9-mm-corte-tradicional-lambweston-25-kilo-cx-6-pct-pmg-atacadista.jpg', gtin: '7791688888327' },
  { id: 1202, name: 'BATATA PALITO CONGELADA PRÉ FRITA 9 MM CORTE TRADICIONAL MAIS BATATA BEM BRASIL 2 KILO (CX 7 PCT)', category: 'Derivados de Vegetal', price: 176.80, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-9-mm-corte-tradicional-mais-batata-bem-brasil-2-kilo-cx-7-pct-pmg-atacadista.jpg', gtin: '7898921567121' },
  { id: 1203, name: 'BATATA PALITO CONGELADA PRÉ FRITA 9 MM CORTE TRADICIONAL MCCAIN 2,5 KILO (CX 6 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-9-mm-corte-tradicional-mccain-25-kilo-cx-6-pct-pmg-atacadista.jpg', gtin: '7797906000526' },
  { id: 1204, name: 'BATATA PALITO CONGELADA PRÉ FRITA 9 MM CORTE TRADICIONAL ONE FRY MCCAIN 2,5 KILO (CX 6 PCT)', category: 'Derivados de Vegetal', price: 179.35, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-9-mm-corte-tradicional-one-fry-mccain-25-kilo-cx-6-pct-pmg-atacadista.jpg', gtin: '0896105800696' },
  { id: 1205, name: 'BATATA PALITO CONGELADA PRÉ FRITA 9 MM CORTE TRADICIONAL SKIN ON SIMPLOT 2,5 KILO (CX 5 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-9-mm-corte-tradicional-skin-on-simplot-25-kilo-cx-5-pct-pmg-atacadista.jpg' },
  { id: 1206, name: 'BATATA PALITO CONGELADA PRÉ FRITA 9 MM CORTE TRADICIONAL STEALTH FRIES COBERTURA CROCANTE "COM CASCA" LAMBWESTON 2 KILO (CX 5 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-9-mm-corte-tradicional-stealth-fries-cobertura-crocante-com-casca--pmg-atacadista.jpg' },
  { id: 1207, name: 'BATATA PALITO CONGELADA PRÉ FRITA 9 MM CORTE TRADICIONAL STEALTH FRIES COBERTURA CROCANTE "SEM CASCA" LAMBWESTON 2 KILO (CX 6 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-9-mm-corte-tradicional-stealth-fries-cobertura-crocante-sem-casca--pmg-atacadista.jpg' },
  { id: 1208, name: 'BATATA PALITO CONGELADA PRÉ FRITA 9 MM CORTE TRADICIONAL SURECRISP EXTRA CROCANTE MCCAIN 2,5 KILO (CX 6 PCT)', category: 'Derivados de Vegetal', price: 263.98, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-9-mm-corte-tradicional-surecrisp-extra-crocante-mccain-25-kilo-cx--pmg-atacadista.jpg' },
  { id: 1209, name: 'BATATA PALITO CONGELADA PRÉ FRITA 9 MM CORTE TRADICIONAL UAI BEM BRASIL 2 KILO (CX 7 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-9-mm-corte-tradicional-uai-bem-brasil-2-kilo-cx-7-pct-pmg-atacadista.jpg', gtin: '7898921567411' },
  { id: 1210, name: 'BATATA PALITO CONGELADA PRÉ FRITA 9 X 18 MM STEAKHOUSE CORTE ESPECIAL BEM BRASIL 2,5 KILO (CX 6 PCT)', category: 'Derivados de Vegetal', price: 227.62, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-9-x-18-mm-steakhouse-corte-especial-bem-brasil-25-kilo-cx-6-pct-pmg-atacadista.jpg' },
  { id: 1211, name: 'BATATA PALITO CONGELADA PRÉ FRITA 9 X 18 MM STEAKHOUSE LAMBWESTON 2,5 KILO (CX 5 PCT)', category: 'Derivados de Vegetal', price: 183.22, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-9-x-18-mm-steakhouse-lambweston-25-kilo-cx-5-pct-pmg-atacadista.jpg', gtin: '7791688888365' },
  { id: 1212, name: 'BATATA PALITO CONGELADA PRÉ FRITA 9 X 18 MM STEAKHOUSE SIMPLOT 2 KILO (CX 5 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-9-x-18-mm-steakhouse-simplot-2-kilo-cx-5-pct-pmg-atacadista.jpg' },
  { id: 1213, name: 'BATATA PALITO CONGELADA PRÉ FRITA CRINKLE FRIES ONDULADA MCCAIN 2,5 KILO (CX 5 PCT)', category: 'Derivados de Vegetal', price: 208.12, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-crinkle-fries-ondulada-mccain-25-kilo-cx-5-pct-pmg-atacadista.jpg', gtin: '17797906054496' },
  { id: 1214, name: 'BATATA PALITO CONGELADA PRÉ FRITA CRINKLE ONDULADA BEM BRASIL 2 KILO (CX 6 PCT)', category: 'Derivados de Vegetal', price: 182.10, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-crinkle-ondulada-bem-brasil-2-kilo-cx-6-pct-pmg-atacadista.jpg', gtin: '7898921567497' },
  { id: 1215, name: 'BATATA PALITO CONGELADA PRÉ FRITA CRINKLE SURECRISP TEMPERADA MCCAIN 2,5 KILO (CX 4 PCT)', category: 'Derivados de Vegetal', price: 210.36, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-crinkle-surecrisp-temperada-mccain-25-kilo-cx-4-pct-pmg-atacadista.jpg', gtin: '8710438123517' },
  { id: 1216, name: 'BERINJELA A GENOVESE REFOGADA RG 500 G', category: 'Derivados de Vegetal', price: 39.95, image: 'https://www.marquesvendaspmg.shop/images/berinjela-a-genovese-refogada-rg-500-g-pmg-atacadista.jpg', gtin: '7897911431879' },
  { id: 1217, name: 'BRÓCOLIS CONGELADO AGRO YOSHI 2 KILO (CX 5 PCT)', category: 'Derivados de Vegetal', price: 119.93, image: 'https://www.marquesvendaspmg.shop/images/brocolis-congelado-agro-yoshi-2-kilo-cx-5-pct-pmg-atacadista.jpg', gtin: '7897518409387' },
  { id: 1218, name: 'BRÓCOLIS CONGELADO GRANO 2 KILO (CX 5 PCT)', category: 'Derivados de Vegetal', price: 123.92, image: 'https://www.marquesvendaspmg.shop/images/brocolis-congelado-grano-2-kilo-cx-5-pct-pmg-atacadista.jpg', gtin: '7898268721934' },
  { id: 1219, name: 'BRÓCOLIS CONGELADO PRATIGEL 1,02 KILO (CX 10 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/brocolis-congelado-pratigel-102-kilo-cx-10-pct-pmg-atacadista.jpg' },
  { id: 1220, name: 'CAFÉ EXTRA FORTE ALMOFADA BOM JESUS 500 G (CX 10 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/cafe-extra-forte-almofada-bom-jesus-500-g-cx-10-pct-pmg-atacadista.jpg' },
  { id: 1221, name: 'CAFÉ EXTRA FORTE ALMOFADA COAMO 500 G (CX 10 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/cafe-extra-forte-almofada-coamo-500-g-cx-10-pct-pmg-atacadista.jpg' },
  { id: 1222, name: 'CAFÉ EXTRA FORTE ALMOFADA SELETO 500 G (FDO 10 PCT)', category: 'Derivados de Vegetal', price: 178.35, image: 'https://www.marquesvendaspmg.shop/images/cafe-extra-forte-almofada-seleto-500-g-fdo-10-pct-pmg-atacadista.jpg', gtin: '7896053600013' },
  { id: 1223, name: 'CAFÉ EXTRA FORTE ALMOFADA SOLLUS 500 G (FDO 10 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/cafe-extra-forte-almofada-sollus-500-g-fdo-10-pct-pmg-atacadista.jpg' },
  { id: 1224, name: 'CAFÉ EXTRA FORTE ALMOFADA UNIÃO 500 G (CX 10 PCT)', category: 'Derivados de Vegetal', price: 199.88, image: 'https://www.marquesvendaspmg.shop/images/cafe-extra-forte-almofada-uniao-500-g-cx-10-pct-pmg-atacadista.jpg', gtin: '7891910030354' },
  { id: 1225, name: 'CAFÉ TRADICIONAL ALMOFADA BOM JESUS 500 G (CX 10 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/cafe-tradicional-almofada-bom-jesus-500-g-cx-10-pct-pmg-atacadista.jpg' },
  { id: 1226, name: 'CAFÉ TRADICIONAL ALMOFADA COAMO 500 G (CX 10 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/cafe-tradicional-almofada-coamo-500-g-cx-10-pct-pmg-atacadista.jpg' },
  { id: 1227, name: 'CAFÉ TRADICIONAL ALMOFADA MELITTA 500 G (CX 10 PCT)', category: 'Derivados de Vegetal', price: 252.14, image: 'https://www.marquesvendaspmg.shop/images/cafe-tradicional-almofada-melitta-500-g-cx-10-pct-pmg-atacadista.jpg', gtin: '7891021005043' },
  { id: 1228, name: 'CAFÉ TRADICIONAL ALMOFADA PILÃO 500 G (FDO 10 PCT)', category: 'Derivados de Vegetal', price: 246, image: 'https://www.marquesvendaspmg.shop/images/cafe-tradicional-almofada-pilao-500-g-fdo-10-pct-pmg-atacadista.jpg', gtin: '7896089012019' },
  { id: 1229, name: 'CAFÉ TRADICIONAL ALMOFADA SELETO 500 G (FDO 10 PCT)', category: 'Derivados de Vegetal', price: 178.35, image: 'https://www.marquesvendaspmg.shop/images/cafe-tradicional-almofada-seleto-500-g-fdo-10-pct-pmg-atacadista.jpg', gtin: '7896053600044' },
  { id: 1230, name: 'CAFÉ TRADICIONAL ALMOFADA UNIÃO 500 G (CX 10 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/cafe-tradicional-almofada-uniao-500-g-cx-10-pct-pmg-atacadista.jpg', gtin: '7891910030347' },
  { id: 1231, name: 'CATCHUP CEPÊRA 3,5 KILO', category: 'Derivados de Vegetal', price: 30.23, image: 'https://www.marquesvendaspmg.shop/images/catchup-cepera-35-kilo-pmg-atacadista.jpg', gtin: '7896025802674' },
  { id: 1232, name: 'CATCHUP GRANDE EKMA 3,3 KILO', category: 'Derivados de Vegetal', price: 23.66, image: 'https://www.marquesvendaspmg.shop/images/catchup-ekma-33-kilo-pmg-atacadista.jpg', gtin: '7896455001135' },
  { id: 1233, name: 'CATCHUP PEQUENO EKMA 950 G ', category: 'Derivados de Vegetal', price: 7.80, image: 'https://www.marquesvendaspmg.shop/images/catchup-ekma-950-g-pmg-atacadista.jpg', gtin: '7896455001029' },
  { id: 1234, name: 'CATCHUP GRANDE HEINZ 2 KILO', category: 'Derivados de Vegetal', price: 36.29, image: 'https://www.marquesvendaspmg.shop/images/catchup-grande-heinz-2-kilo-pmg-atacadista.jpg', gtin: '7896102000290' },
  { id: 1235, name: 'CATCHUP GRANDE HEMMER 3,8 KILO', category: 'Derivados de Vegetal', price: 39.06, image: 'https://www.marquesvendaspmg.shop/images/catchup-grande-hemmer-38-kilo-pmg-atacadista.jpg', gtin: '7891031409428' },
  { id: 1237, name: 'CATCHUP KISABOR 1,01 KILO', category: 'Derivados de Vegetal', price: 9.50, image: 'https://www.marquesvendaspmg.shop/images/catchup-kisabor-101-kilo-pmg-atacadista.jpg', gtin: '7898416529276' },
  { id: 1238, name: 'CATCHUP LANCHERO 3 KILO', category: 'Derivados de Vegetal', price: 13.93, image: 'https://www.marquesvendaspmg.shop/images/catchup-lanchero-3-kilo-fd-6-gl-pmg-atacadista.jpg', gtin: '7898901903352' },
  { id: 1239, name: 'CATCHUP MÉDIO HEINZ 1,033 KILO', category: 'Derivados de Vegetal', price: 20.20, image: 'https://www.marquesvendaspmg.shop/images/catchup-medio-heinz-1033-kilo-pmg-atacadista.jpg', gtin: '7896102000122' },
  { id: 1240, name: 'CATCHUP PEQUENO CEPÊRA 1,01 KILO', category: 'Derivados de Vegetal', price: 10.56, image: 'https://www.marquesvendaspmg.shop/images/catchup-pequeno-cepera-101-kilo-pmg-atacadista.jpg', gtin: '7896025801172' },
  { id: 1241, name: 'CATCHUP PEQUENO HEINZ 397 G (CX 16 FR)', category: 'Derivados de Vegetal', price: 230.18, image: 'https://www.marquesvendaspmg.shop/images/catchup-pequeno-heinz-397-g-cx-16-fr-pmg-atacadista.jpg', gtin: '7896102503708' },
  { id: 1242, name: 'CATCHUP PEQUENO HEMMER 1 KILO', category: 'Derivados de Vegetal', price: 15.13, image: 'https://www.marquesvendaspmg.shop/images/catchup-pequeno-hemmer-1-kilo-pmg-atacadista.jpg', gtin: '7891031409091' },
  { id: 1243, name: 'CATCHUP SACHÊ CEPÊRA 7 G (CX 154 UN)', category: 'Derivados de Vegetal', price: 19.74, image: 'https://www.marquesvendaspmg.shop/images/catchup-sache-cepera-7-g-cx-175-un-pmg-atacadista.jpg', gtin: '7896025805170' },
  { id: 1244, name: 'CATCHUP SACHÊ EKMA 7 G (CX 140 UN)', category: 'Derivados de Vegetal', price: 14.20, image: 'https://www.marquesvendaspmg.shop/images/catchup-sache-ekma-7-g-cx-168-un-pmg-atacadista.jpg', gtin: '7896455003870' },
  { id: 1246, name: 'CATCHUP SACHÊ HEINZ 7 G (CX 144 UN)', category: 'Derivados de Vegetal', price: 19.46, image: 'https://www.marquesvendaspmg.shop/images/catchup-sache-heinz-7-g-cx-144-un-pmg-atacadista.jpg', gtin: '17896102503453' },
  { id: 1247, name: 'CATCHUP SACHÊ HELLMANN´S 7 G (CX 144 UN)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/catchup-sache-hellmanns-7-g-cx-168-un-pmg-atacadista.jpg' },
  { id: 1248, name: 'CATCHUP SACHÊ HEMMER 7 G (CX 190 UN)', category: 'Derivados de Vegetal', price: 23.88, image: 'https://www.marquesvendaspmg.shop/images/catchup-sache-hemmer-7-g-cx-190-un-pmg-atacadista.jpg', gtin: '7891031409756' },
  { id: 1249, name: 'CATCHUP SACHÊ LANCHERO 7 G (CX 150 UN)', category: 'Derivados de Vegetal', price: 11.57, image: 'https://www.marquesvendaspmg.shop/images/catchup-sache-lanchero-7-g-cx-150-un-pmg-atacadista.jpg', gtin: '7898603211106' },
  { id: 1250, name: 'CATCHUP SACHÊ PREDILECTA 7 G (CX 144 UN)', category: 'Derivados de Vegetal', price: 15.89, image: 'https://www.marquesvendaspmg.shop/images/catchup-sache-predilecta-7-g-cx-144-un-pmg-atacadista.jpg' },
  { id: 1251, name: 'CATCHUP TRADICIONAL QUERO 1.028 KILO', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/catchup-tradicional-quero-1028-kilo-pmg-atacadista.jpg', gtin: '7896102500752' },
  { id: 1252, name: 'CEBOLA CRISPY DELEON 500 G', category: 'Derivados de Vegetal', price: 23.59, image: 'https://www.marquesvendaspmg.shop/images/cebola-crispy-deleon-500-g-fdo-10-pct-pmg-atacadista.jpg', gtin: '7898723390002' },
  { id: 1253, name: 'CEBOLA CRISPY TAICHI 500 G', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/cebola-crispy-taichi-500-g-cx-20-pct-pmg-atacadista.jpg' },
  { id: 1254, name: 'CEBOLA GRAÚDA NACIONAL (SC 20 KILO)', category: 'Derivados de Vegetal', price: 146.58, image: 'https://www.marquesvendaspmg.shop/images/cebola-grauda-nacional-sc-18-kilo-pmg-atacadista.jpg' },
  { id: 1255, name: 'CEBOLINHA GRANJA SÃO PAULO (BD 2 KILO)', category: 'Derivados de Vegetal', price: 57.40, image: 'https://www.marquesvendaspmg.shop/images/cebolinha-granja-sao-paulo-bd-2-kilo-pmg-atacadista.jpg', gtin: '7898608170118' },
  { id: 1256, name: 'CENOURA CONGELADA BABY GRANO 2 KILO', category: 'Derivados de Vegetal', price: 41.87, image: 'https://www.marquesvendaspmg.shop/images/cenoura-congelada-baby-grano-2-kilo-pmg-atacadista.jpg', gtin: '7898268721231' },
  { id: 1257, name: 'CHAMPIGNON FATIADO ARCO BELLO (BD 2 KILO)', category: 'Derivados de Vegetal', price: 59.96, image: 'https://www.marquesvendaspmg.shop/images/champignon-fatiado-arco-bello-bd-2-kilo-pmg-atacadista.jpg', gtin: '7898246520085' },
  { id: 1258, name: 'CHAMPIGNON FATIADO YGUARA 2 KILO (FD 4 BD)', category: 'Derivados de Vegetal', price: 58.63, image: 'https://www.marquesvendaspmg.shop/images/champignon-fatiado-yguara-2-kilo-fd-4-bd-pmg-atacadista.jpg', gtin: '7893595129163' },
  { id: 1259, name: 'CHAMPIGNON INTEIRO ARCO BELLO (BD 2 KILO)', category: 'Derivados de Vegetal', price: 83.95, image: 'https://www.marquesvendaspmg.shop/images/champignon-inteiro-arco-bello-bd-2-kilo-pmg-atacadista.jpg', gtin: '7898246520092' },
  { id: 1260, name: 'COUVE FLOR CONGELADA GRANO 2 KILO (CX 5 PCT)', category: 'Derivados de Vegetal', price: 123.92, image: 'https://www.marquesvendaspmg.shop/images/couve-flor-congelada-grano-2-kilo-cx-5-pct-pmg-atacadista.jpg', gtin: '7898268721927' },
  { id: 1261, name: 'ERVILHA CONGELADA GRANO 2 KILO', category: 'Derivados de Vegetal', price: 39.01, image: 'https://www.marquesvendaspmg.shop/images/ervilha-congelada-grano-2-kilo-pmg-atacadista.jpg', gtin: '7898268720197' },
  { id: 1262, name: 'ERVILHA CONGELADA PRATIGEL 1,02 KILO', category: 'Derivados de Vegetal', price: 17.10, image: 'https://www.marquesvendaspmg.shop/images/ervilha-congelada-pratigel-102-kilo-pmg-atacadista.jpg', gtin: '7897497601277' },
  { id: 1263, name: 'ESCAROLA FATIADA CONGELADA GRANO 1 KILO', category: 'Derivados de Vegetal', price: 17.27, image: 'https://www.marquesvendaspmg.shop/images/escarola-congelada-grano-1-kilo-pmg-atacadista.jpg', gtin: '7898268720708' },
  { id: 1264, name: 'ESCAROLA FATIADA CONGELADA PRATIGEL 1 KILO', category: 'Derivados de Vegetal', price: 29.23, image: 'https://www.marquesvendaspmg.shop/images/escarola-congelada-pratigel-2-kilo-pmg-atacadista.jpg', gtin: '7897497601239' },
  { id: 1266, name: 'FEIJÃO BRANCO TIPO 1 FOOD SERVICE CAMIL 2 KILO (FDO 5 PCT)', category: 'Derivados de Vegetal', price: 204.06, image: 'https://www.marquesvendaspmg.shop/images/feijao-branco-tipo-1-food-service-camil-2-kilo-fdo-5-pct-pmg-atacadista.jpg', gtin: '7896006751274' },
  { id: 1267, name: 'FEIJÃO CARIOCA TIPO 1 FOOD SERVICE CAMIL 2 KILO (FDO 5 PCT)', category: 'Derivados de Vegetal', price: 102.84, image: 'https://www.marquesvendaspmg.shop/images/feijao-carioca-tipo-1-food-service-camil-2-kilo-fdo-5-pct-pmg-atacadista.jpg', gtin: '7896006751175' },
  { id: 1268, name: 'FEIJÃO CARIOCA TIPO 1 SOLITO 1 KILO (FDO 10 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/feijao-carioca-tipo-1-solito-1-kilo-fdo-10-pct-pmg-atacadista.jpg', gtin: '7896062602008' },
  { id: 1269, name: 'FEIJÃO FRADINHO FOOD SERVICE CAMIL 2 KILO (FDO 5 PCT)', category: 'Derivados de Vegetal', price: 90.77, image: 'https://www.marquesvendaspmg.shop/images/feijao-fradinho-food-service-camil-2-kilo-fdo-5-pct-pmg-atacadista.jpg', gtin: '7896006751250' },
  { id: 1270, name: 'FEIJÃO FRADINHO SOLITO 500 G (FDO 20 PCT)', category: 'Derivados de Vegetal', price: 74.55, image: 'https://www.marquesvendaspmg.shop/images/feijao-fradinho-solito-500-g-fdo-20-pct-pmg-atacadista.jpg', gtin: '7896062600004' },
  { id: 1271, name: 'FEIJÃO PRETO TIPO 1 CAMIL 1 KILO (FDO 10 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/feijao-preto-tipo-1-camil-1-kilo-fdo-10-pct-pmg-atacadista.jpg' },
  { id: 1273, name: 'FEIJÃO PRETO TIPO 1 SOLITO 1 KILO (FDO 10 PCT)', category: 'Derivados de Vegetal', price: 97.79, image: 'https://www.marquesvendaspmg.shop/images/feijao-preto-tipo-1-solito-1-kilo-fdo-10-pct-pmg-atacadista.jpg', gtin: '7896062602015' },
  { id: 1274, name: 'FUNGHI SECO BRASILSECO 1 KILO', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/funghi-seco-brasilseco-1-kilo-pmg-atacadista.jpg' },
  { id: 1275, name: 'FUNGHI SECO DI SALERNO 1 KILO', category: 'Derivados de Vegetal', price: 105.27, image: 'https://www.marquesvendaspmg.shop/images/funghi-seco-di-salerno-1-kilo-pmg-atacadista.jpg', gtin: '7897118400456' },
  { id: 1276, name: 'GERGELIM BRANCO INDIANO BRASILSECO 500 G', category: 'Derivados de Vegetal', price: 22.96, image: 'https://www.marquesvendaspmg.shop/images/gergelim-branco-indiano-brasilseco-500-g-pmg-atacadista.jpg', gtin: '7898632341478' },
  { id: 1277, name: 'GERGELIM GRANDE TORRADO PASTA TAHINE ISTAMBUL (BD 13 KILO)', category: 'Derivados de Vegetal', price: 592.96, image: 'https://www.marquesvendaspmg.shop/images/gergelim-grande-torrado-pasta-tahine-istambul-bd-13-kilo-pmg-atacadista.jpg', gtin: '7896028700083' },
  { id: 1278, name: 'GERGELIM PRETO INDIANO BRASILSECO 500 G', category: 'Derivados de Vegetal', price: 30.85, image: 'https://www.marquesvendaspmg.shop/images/gergelim-preto-indiano-brasilseco-500-g-pmg-atacadista.jpg', gtin: '7898632341461' },
  { id: 1279, name: 'GERGELIM TORRADO PASTA TAHINE ISTAMBUL 500 G', category: 'Derivados de Vegetal', price: 41.62, image: 'https://www.marquesvendaspmg.shop/images/gergelim-torrado-pasta-tahine-istambul-500-g-pmg-atacadista.jpg', gtin: '7896028700090' },
  { id: 1280, name: 'GORDURA VEGETAL COAMO 500 G', category: 'Derivados de Vegetal', price: 11.85, image: 'https://www.marquesvendaspmg.shop/images/gordura-vegetal-coamo-500-g-pmg-atacadista.jpg', gtin: '7896279601504' },
  { id: 1282, name: 'GORDURA VEGETAL FRY 400 COAMO (BD 14,5 KILO)', category: 'Derivados de Vegetal', price: 182.48, image: 'https://www.marquesvendaspmg.shop/images/gordura-vegetal-fry-400-coamo-bd-145-kilo-pmg-atacadista.jpg', gtin: '7896279602747' },
  { id: 1283, name: 'GORDURA VEGETAL FRY 600 COAMO (CX 24 KILO)', category: 'Derivados de Vegetal', price: 298.89, image: 'https://www.marquesvendaspmg.shop/images/gordura-vegetal-fry-600-coamo-cx-24-kilo-pmg-atacadista.jpg', gtin: '7896279600040' },
  { id: 1284, name: 'GORDURA VEGETAL SUPREMA BUNGE (BD 14,5 KILO)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/gordura-vegetal-suprema-bunge-bd-145-kilo-pmg-atacadista.jpg', gtin: '7891080006463' },
  { id: 1285, name: 'GRÃO DE BICO CAMIL 500 G', category: 'Derivados de Vegetal', price: 10.22, image: 'https://www.marquesvendaspmg.shop/images/grao-de-bico-camil-500-g-fdo-12-pct-pmg-atacadista.jpg', gtin: '7896006750734' },
  { id: 1286, name: 'GRÃO DE BICO PQ 1 KILO', category: 'Derivados de Vegetal', price: 12.14, image: 'https://www.marquesvendaspmg.shop/images/grao-de-bico-pq-1-kilo-fdo-10-pct-pmg-atacadista.jpg', gtin: '7896635500199' },
  { id: 1287, name: 'LENTILHA DA TERRINHA 350 G', category: 'Derivados de Vegetal', price: 13.78, image: 'https://www.marquesvendaspmg.shop/images/lentilha-da-terrinha-500-g-fdo-12-pct-pmg-atacadista.jpg', gtin: '7898693230957' },
  { id: 1288, name: 'LENTILHA FOOD SERVICE CAMIL 2 KILO', category: 'Derivados de Vegetal', price: 38.54, image: 'https://www.marquesvendaspmg.shop/images/lentilha-food-service-camil-2-kilo-fdo-5-pct-pmg-atacadista.jpg', gtin: '7896006751359' },
  { id: 1289, name: 'MAIONESE GRANDE HELLMANN´S 3 KILO', category: 'Derivados de Vegetal', price: 62.95, image: 'https://www.marquesvendaspmg.shop/images/maionese-grande-hellmanns-3-kilo-pmg-atacadista.jpg', gtin: '7891150035959' },
  { id: 1290, name: 'MAIONESE GRANDE MARIANA 3 KILO', category: 'Derivados de Vegetal', price: 27.45, image: 'https://www.marquesvendaspmg.shop/images/maionese-grande-mariana-3-kilo-pmg-atacadista.jpg', gtin: '7896036092927' },
  { id: 1291, name: 'MAIONESE GRANDE QUERO 3 KILO', category: 'Derivados de Vegetal', price: 27.63, image: 'https://www.marquesvendaspmg.shop/images/maionese-grande-quero-3-kilo-pmg-atacadista.jpg', gtin: '7896102000313' },
  { id: 1292, name: 'MAIONESE GRILL JUNIOR 1,1 KILO', category: 'Derivados de Vegetal', price: 48.85, image: 'https://www.marquesvendaspmg.shop/images/maionese-grill-junior-11-kilo-pmg-atacadista.jpg', gtin: '7896102800012' },
  { id: 1293, name: 'MAIONESE HEINZ 215 G (CX 16 FR)', category: 'Derivados de Vegetal', price: 172.35, image: 'https://www.marquesvendaspmg.shop/images/maionese-heinz-215-g-cx-16-fr-pmg-atacadista.jpg', gtin: '7896102584189' },
  { id: 1294, name: 'MAIONESE HELLMANN´S 2,8 KILO', category: 'Derivados de Vegetal', price: 49.84, image: 'https://www.marquesvendaspmg.shop/images/maionese-hellmanns-28-kilo-pmg-atacadista.jpg', gtin: '7891150055285' },
  { id: 1295, name: 'MAIONESE PEQUENA MARIANA 1 KILO (CX 10 BAG)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/maionese-pequena-mariana-1-kilo-cx-10-bag-pmg-atacadista.jpg' },
  { id: 1296, name: 'MAIONESE PEQUENA VIGOR 1 KILO (CX 6 BAG)', category: 'Derivados de Vegetal', price: 78.11, image: 'https://www.marquesvendaspmg.shop/images/maionese-pequena-vigor-1-kilo-cx-6-bag-pmg-atacadista.jpg', gtin: '7891999015648' },
  { id: 1297, name: 'MAIONESE PREDILECTA 2,8 KILO', category: 'Derivados de Vegetal', price: 23.05, image: 'https://www.marquesvendaspmg.shop/images/maionese-predilecta-28-kilo-pmg-atacadista.jpg', gtin: '7896292301405' },
  { id: 1298, name: 'MAIONESE QUERO 2,7 KILO', category: 'Derivados de Vegetal', price: 20.49, image: 'https://www.marquesvendaspmg.shop/images/maionese-quero-27-kilo-pmg-atacadista.jpg', gtin: '7896102503326' },
  { id: 1299, name: 'MAIONESE SACHÊ CEPÊRA 7 G (CX 140 UN)', category: 'Derivados de Vegetal', price: 21.60, image: 'https://www.marquesvendaspmg.shop/images/maionese-sache-cepera-7-g-cx-175-un-pmg-atacadista.jpg', gtin: '7896025805194' },
  { id: 1300, name: 'MAIONESE SACHÊ EKMA 7 G (CX 140 UN)', category: 'Derivados de Vegetal', price: 14.75, image: 'https://www.marquesvendaspmg.shop/images/maionese-sache-ekma-7-g-cx-168-un-pmg-atacadista.jpg', gtin: '7896455003894' },
  { id: 1301, name: 'MAIONESE SACHÊ FUGINI 7 G (CX 144 UN)', category: 'Derivados de Vegetal', price: 16.25, image: 'https://www.marquesvendaspmg.shop/images/maionese-sache-fugini-7-g-cx-144-un-pmg-atacadista.jpg' },
  { id: 1302, name: 'MAIONESE SACHÊ HEINZ 7 G (CX 144 UN)', category: 'Derivados de Vegetal', price: 19.46, image: 'https://www.marquesvendaspmg.shop/images/maionese-sache-heinz-7-g-cx-144-un-pmg-atacadista.jpg', gtin: '17896102503460' },
  { id: 1303, name: 'MAIONESE SACHÊ HELLMANN´S 7 G (CX 168 UN)', category: 'Derivados de Vegetal', price: 27.01, image: 'https://www.marquesvendaspmg.shop/images/maionese-sache-hellmanns-7-g-cx-168-un-pmg-atacadista.jpg' },
  { id: 1304, name: 'MAIONESE SACHÊ HEMMER 7 G (CX 190 UN)', category: 'Derivados de Vegetal', price: 23.88, image: 'https://www.marquesvendaspmg.shop/images/maionese-sache-hemmer-7-g-cx-190-un-pmg-atacadista.jpg', gtin: '7891031412602' },
  { id: 1305, name: 'MAIONESE SACHÊ LANCHERO 7 G (CX 150 UN)', category: 'Derivados de Vegetal', price: 9.68, image: 'https://www.marquesvendaspmg.shop/images/maionese-sache-lanchero-7-g-cx-150-un-pmg-atacadista.jpg', gtin: '7898603211113' },
  { id: 1306, name: 'MAIONESE SACHÊ PREDILECTA 7 G (CX 144 UN)', category: 'Derivados de Vegetal', price: 17.30, image: 'https://www.marquesvendaspmg.shop/images/maionese-sache-predilecta-7-g-cx-144-un-pmg-atacadista.jpg' },
  { id: 1307, name: 'MAIONESE TEMPERADA JUNIOR 1,01 KILO', category: 'Derivados de Vegetal', price: 41.10, image: 'https://www.marquesvendaspmg.shop/images/maionese-temperada-junior-101-kilo-pmg-atacadista.jpg', gtin: '7896102828948' },
  { id: 1308, name: 'MAIONESE TEMPERADA ZAFRÁN 1,05 KILO', category: 'Derivados de Vegetal', price: 29.90, image: 'https://www.marquesvendaspmg.shop/images/maionese-temperada-zafran-105-kilo-pmg-atacadista.jpg', gtin: '7898994127864' },
  { id: 1309, name: 'MAIONESE VIGOR 2,8 KILO', category: 'Derivados de Vegetal', price: 30.23, image: 'https://www.marquesvendaspmg.shop/images/maionese-vigor-28-kilo-pmg-atacadista.jpg', gtin: '7896625210596' },
  { id: 1310, name: 'MANDIOCA TOLETE CONGELADA E COZIDA ARRICO 1 KILO (CX 12 PCT)', category: 'Derivados de Vegetal', price: 123.60, image: 'https://www.marquesvendaspmg.shop/images/mandioca-tolete-congelada-e-cozida-arrico-1-kilo-cx-12-pct-pmg-atacadista.jpg', gtin: '0602883520721' },
  { id: 1311, name: 'MANDIOCA TOLETE CONGELADA E COZIDA CONCEIÇÃO 2,5 KILO (CX 4 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/mandioca-tolete-congelada-e-cozida-conceicao-25-kilo-cx-4-pct-pmg-atacadista.jpg', gtin: '7898728620012' },
  { id: 1312, name: 'MANDIOCA TOLETE CONGELADA E COZIDA MATHEUS 2,5 KILO (CX 4 PCT)', category: 'Derivados de Vegetal', price: 171.89, image: 'https://www.marquesvendaspmg.shop/images/mandioca-tolete-congelada-e-cozida-matheus-25-kilo-cx-4-pct-pmg-atacadista.jpg', gtin: '7898950515018' },
  { id: 1313, name: 'MANJERICÃO DESIDRATADO BRASILSECO 500 G', category: 'Derivados de Vegetal', price: 10.76, image: 'https://www.marquesvendaspmg.shop/images/manjericao-desidratado-brasilseco-500-g-fdo-10-pct-pmg-atacadista.jpg', gtin: '7898632342512' },
  { id: 1314, name: 'MARGARINA COM SAL 50 % AMÉLIA (BD 14 KILO)', category: 'Derivados de Vegetal', price: 173.67, image: 'https://www.marquesvendaspmg.shop/images/margarina-com-sal-50-amelia-bd-14-kilo-pmg-atacadista.jpg', gtin: '7896625211302' },
  { id: 1315, name: 'MARGARINA COM SAL 50 % COAMO (BD 14,5 KILO)', category: 'Derivados de Vegetal', price: 136.77, image: 'https://www.marquesvendaspmg.shop/images/margarina-com-sal-50-coamo-bd-145-kilo-pmg-atacadista.jpg', gtin: '7896279600194' },
  { id: 1316, name: 'MARGARINA COM SAL 75 % PRIMOR (BD 15 KILO)', category: 'Derivados de Vegetal', price: 163.50, image: 'https://www.marquesvendaspmg.shop/images/margarina-com-sal-75-primor-bd-15-kilo-pmg-atacadista.jpg', gtin: '7894904271672' },
  { id: 1317, name: 'MARGARINA COM SAL 75 % SOFITELI (BD 15 KILO)', category: 'Derivados de Vegetal', price: 160.07, image: 'https://www.marquesvendaspmg.shop/images/margarina-com-sal-75-sofiteli-bd-15-kilo-pmg-atacadista.jpg', gtin: '17891515593862' },
  { id: 1318, name: 'MARGARINA COM SAL 80 % AMÉLIA (BD 14 KILO)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/margarina-com-sal-80-amelia-bd-14-kilo-pmg-atacadista.jpg', gtin: '7896625211319' },
  { id: 1319, name: 'MARGARINA COM SAL 80 % COAMO (BD 14,5 KILO)', category: 'Derivados de Vegetal', price: 168.08, image: 'https://www.marquesvendaspmg.shop/images/margarina-com-sal-80-coamo-bd-145-kilo-pmg-atacadista.jpg', gtin: '7896279600200' },
  { id: 1320, name: 'MARGARINA FOLHADOS & CROISSANTS 80 % AMÉLIA 2 KILO (CX 6 UN)', category: 'Derivados de Vegetal', price: 246.51, image: 'https://www.marquesvendaspmg.shop/images/margarina-folhados-croissants-80-amelia-2-kilo-cx-6-un-pmg-atacadista.jpg', gtin: '7896096002324' },
  { id: 1321, name: 'MARGARINA GRANDE COM SAL 80 % QUALY SADIA 1 KILO (CX 6 UN)', category: 'Derivados de Vegetal', price: 95.89, image: 'https://www.marquesvendaspmg.shop/images/margarina-grande-com-sal-80-qualy-sadia-1-kilo-cx-6-un-pmg-atacadista.jpg', gtin: '7893000079298' },
  { id: 1322, name: 'MARGARINA MÉDIA COM SAL 80 % DORIANA 500 G (CX 12 UN)', category: 'Derivados de Vegetal', price: 93.05, image: 'https://www.marquesvendaspmg.shop/images/margarina-media-com-sal-80-doriana-500-g-cx-12-un-pmg-atacadista.jpg', gtin: '7894904571956' },
  { id: 1323, name: 'MARGARINA MÉDIA COM SAL 80 % QUALY SADIA 500 G (CX 12 UN)', category: 'Derivados de Vegetal', price: 103.58, image: 'https://www.marquesvendaspmg.shop/images/margarina-media-com-sal-80-qualy-sadia-500-g-cx-12-un-pmg-atacadista.jpg', gtin: '7893000394209' },
  { id: 1324, name: 'MARGARINA PEQUENA COM SAL 75 % SOFITELI 3 KILO', category: 'Derivados de Vegetal', price: 39.27, image: 'https://www.marquesvendaspmg.shop/images/margarina-pequena-com-sal-75-sofiteli-3-kilo-pmg-atacadista.jpg', gtin: '7891515550097' },
  { id: 1325, name: 'MARGARINA PEQUENA COM SAL 80 % DORIANA 250 G (CX 24 UN)', category: 'Derivados de Vegetal', price: 106.17, image: 'https://www.marquesvendaspmg.shop/images/margarina-pequena-com-sal-80-doriana-250-g-cx-24-un-pmg-atacadista.jpg', gtin: '17894904574787' },
  { id: 1326, name: 'MARGARINA PEQUENA COM SAL 80 % QUALY SADIA 250 G (CX 24 UN)', category: 'Derivados de Vegetal', price: 115.56, image: 'https://www.marquesvendaspmg.shop/images/margarina-pequena-com-sal-80-qualy-sadia-250-g-cx-24-un-pmg-atacadista.jpg', gtin: '7893000394117' },
  { id: 1327, name: 'MARGARINA SACHÊ COM SAL LECO 10 G (CX 192 UN)', category: 'Derivados de Vegetal', price: 76.89, image: 'https://www.marquesvendaspmg.shop/images/margarina-sache-com-sal-leco-10-g-cx-192-un-pmg-atacadista.jpg', gtin: '7891999015761' },
  { id: 1328, name: 'MARGARINA SEM SAL 80 % AMÉLIA 1,010 KILO (CX 12 UN)', category: 'Derivados de Vegetal', price: 219.70, image: 'https://www.marquesvendaspmg.shop/images/margarina-sem-sal-80-amelia-1010-kilo-cx-12-un-pmg-atacadista.jpg', gtin: '7896096000313' },
  { id: 1329, name: 'MARGARINA SEM SAL 80 % COAMO (BD 14,5 KILO)', category: 'Derivados de Vegetal', price: 168.03, image: 'https://www.marquesvendaspmg.shop/images/margarina-sem-sal-80-coamo-bd-145-kilo-pmg-atacadista.jpg', gtin: '7896279600217' },
  { id: 1330, name: 'MILHO CONGELADO GRANO 2 KILO', category: 'Derivados de Vegetal', price: 39.14, image: 'https://www.marquesvendaspmg.shop/images/milho-congelado-grano-2-kilo-pmg-atacadista.jpg', gtin: '7898268720241' },
  { id: 1331, name: 'MILHO PARA PIPOCA KISABOR 400 G', category: 'Derivados de Vegetal', price: 4.52, image: 'https://www.marquesvendaspmg.shop/images/milho-para-pipoca-kisabor-400-g-fdo-24-pct-pmg-atacadista.jpg', gtin: '7898416520563' },
  { id: 1332, name: 'MILHO PARA PIPOCA PREMIUM CAMIL 500 G', category: 'Derivados de Vegetal', price: 5.42, image: 'https://www.marquesvendaspmg.shop/images/milho-para-pipoca-premium-camil-500-g-fdo-12-pct-pmg-atacadista.jpg', gtin: '7896006797890' },
  { id: 1333, name: 'MILHO PARA PIPOCA PREMIUM YOKI 400 G', category: 'Derivados de Vegetal', price: 8.43, image: 'https://www.marquesvendaspmg.shop/images/milho-para-pipoca-premium-yoki-400-g-fdo-28-pct-pmg-atacadista.jpg', gtin: '7891095911349' },
  { id: 1334, name: 'MISTURA DE ÓLEOS VEGETAIS FRY SEBELLA SINA (BD 15,8 L)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/mistura-de-oleos-vegetais-fry-sebella-sina-bd-158-l-pmg-atacadista.jpg' },
  { id: 1335, name: 'MOLHO GRILL ZAFRÁN 1,05 KILO', category: 'Derivados de Vegetal', price: 34.42, image: 'https://www.marquesvendaspmg.shop/images/molho-grill-zafran-105-kilo-pmg-atacadista.jpg', gtin: '7898615170194' },
  { id: 1337, name: 'MOSTARDA AMARELA HEINZ 255 G (CX 16 FR)', category: 'Derivados de Vegetal', price: 189.98, image: 'https://www.marquesvendaspmg.shop/images/mostarda-amarela-heinz-255-g-cx-16-fr-pmg-atacadista.jpg', gtin: '7896102503715' },
  { id: 1338, name: 'MOSTARDA AMARELA HEMMER 1 KILO', category: 'Derivados de Vegetal', price: 17.77, image: 'https://www.marquesvendaspmg.shop/images/mostarda-amarela-hemmer-1-kilo-pmg-atacadista.jpg', gtin: '7891031405031' },
  { id: 1339, name: 'MOSTARDA AMARELA KISABOR 1,01 KILO', category: 'Derivados de Vegetal', price: 9.50, image: 'https://www.marquesvendaspmg.shop/images/mostarda-amarela-kisabor-101-kilo-pmg-atacadista.jpg', gtin: '7898416529283' },
  { id: 1340, name: 'MOSTARDA COM MEL CEPÊRA 400 G', category: 'Derivados de Vegetal', price: 14.57, image: 'https://www.marquesvendaspmg.shop/images/mostarda-com-mel-cepera-400-g-pmg-atacadista.jpg', gtin: '7896025803718' },
  { id: 1341, name: 'MOSTARDA DIJON CEPÊRA 190 G', category: 'Derivados de Vegetal', price: 12.11, image: 'https://www.marquesvendaspmg.shop/images/mostarda-dijon-cepera-190-g-pmg-atacadista.jpg', gtin: '7896025803831' },
  { id: 1343, name: 'MOSTARDA ESCURA HEMMER 200 G', category: 'Derivados de Vegetal', price: 9.59, image: 'https://www.marquesvendaspmg.shop/images/mostarda-escura-hemmer-200-g-pmg-atacadista.jpg', gtin: '7891031406014' },
  { id: 1344, name: 'MOSTARDA GRANDE AMARELA CEPÊRA 3,3 KILO', category: 'Derivados de Vegetal', price: 28.73, image: 'https://www.marquesvendaspmg.shop/images/mostarda-grande-amarela-cepera-33-kilo-pmg-atacadista.jpg', gtin: '7896025802681' },
  { id: 1345, name: 'MOSTARDA GRANDE AMARELA EKMA 3,3 KILO', category: 'Derivados de Vegetal', price: 23.66, image: 'https://www.marquesvendaspmg.shop/images/mostarda-grande-amarela-ekma-33-kilo-pmg-atacadista.jpg', gtin: '7896455002088' },
  { id: 1346, name: 'MOSTARDA GRANDE AMARELA HEINZ 2 KILO', category: 'Derivados de Vegetal', price: 44.94, image: 'https://www.marquesvendaspmg.shop/images/mostarda-grande-amarela-heinz-2-kilo-pmg-atacadista.jpg', gtin: '7896102000306' },
  { id: 1347, name: 'MOSTARDA GRANDE AMARELA HEMMER 3,6 KILO', category: 'Derivados de Vegetal', price: 39.50, image: 'https://www.marquesvendaspmg.shop/images/mostarda-grande-amarela-hemmer-36-kilo-pmg-atacadista.jpg', gtin: '7891031405345' },
  { id: 1348, name: 'MOSTARDA GRANDE AMARELA LANCHERO 3 KILO', category: 'Derivados de Vegetal', price: 13.80, image: 'https://www.marquesvendaspmg.shop/images/mostarda-grande-amarela-lanchero-3-kilo-fd-6-gl-pmg-atacadista.jpg', gtin: '7898901903840' },
  { id: 1349, name: 'MOSTARDA SACHÊ CEPÊRA 7 G (CX 154 UN)', category: 'Derivados de Vegetal', price: 17.25, image: 'https://www.marquesvendaspmg.shop/images/mostarda-sache-cepera-7-g-cx-175-un-pmg-atacadista.jpg', gtin: '7896025805187' },
  { id: 1350, name: 'MOSTARDA SACHÊ EKMA 7 G (CX 140 UN)', category: 'Derivados de Vegetal', price: 14.20, image: 'https://www.marquesvendaspmg.shop/images/mostarda-sache-ekma-7-g-cx-168-un-pmg-atacadista.jpg', gtin: '7896455003887' },
  { id: 1351, name: 'MOSTARDA SACHÊ FUGINI 7 G (CX 144 UN)', category: 'Derivados de Vegetal', price: 15.99, image: 'https://www.marquesvendaspmg.shop/images/mostarda-sache-fugini-7-g-cx-144-un-pmg-atacadista.jpg' },
  { id: 1352, name: 'MOSTARDA SACHÊ HEINZ 5 G (CX 144 UN)', category: 'Derivados de Vegetal', price: 19.46, image: 'https://www.marquesvendaspmg.shop/images/mostarda-sache-heinz-5-g-cx-144-un-pmg-atacadista.jpg', gtin: '17896102503484' },
  { id: 1353, name: 'MOSTARDA SACHÊ HEMMER 7 G (CX 190 UN)', category: 'Derivados de Vegetal', price: 23.88, image: 'https://www.marquesvendaspmg.shop/images/mostarda-sache-hemmer-7-g-cx-190-un-pmg-atacadista.jpg', gtin: '7891031405604' },
  { id: 1354, name: 'MOSTARDA SACHÊ LANCHERO 7 G (CX 150 UN)', category: 'Derivados de Vegetal', price: 11.38, image: 'https://www.marquesvendaspmg.shop/images/mostarda-sache-lanchero-7-g-cx-150-un-pmg-atacadista.jpg', gtin: '7898603211120' },
  { id: 1355, name: 'ÓLEO DE ALGODÃO ELOGIATA FLOR DE ALGODÃO (BD 15,8 L)', category: 'Derivados de Vegetal', price: 196.48, image: 'https://www.marquesvendaspmg.shop/images/oleo-de-algodao-elogiata-flor-de-algodao-bd-158-l-pmg-atacadista.jpg', gtin: '7898914796286' },
  { id: 1356, name: 'ÓLEO DE ALGODÃO LIZA (BD 15,8 L)', category: 'Derivados de Vegetal', price: 214.74, image: 'https://www.marquesvendaspmg.shop/images/oleo-de-algodao-liza-bd-158-l-pmg-atacadista.jpg', gtin: '7896036097991' },
  { id: 1357, name: 'ÓLEO DE ALGODÃO LIZA 900 ML', category: 'Derivados de Vegetal', price: 16.23, image: 'https://www.marquesvendaspmg.shop/images/oleo-de-algodao-liza-900-ml-pmg-atacadista.jpg', gtin: '7896036099254' },
  { id: 1358, name: 'ÓLEO DE ALGODÃO SOYA (BD 15,8 L)', category: 'Derivados de Vegetal', price: 198.03, image: 'https://www.marquesvendaspmg.shop/images/oleo-de-algodao-soya-bd-158-l-pmg-atacadista.jpg', gtin: '7891080000485' },
  { id: 1359, name: 'ÓLEO DE CANOLA LIZA 900 ML', category: 'Derivados de Vegetal', price: 17.55, image: 'https://www.marquesvendaspmg.shop/images/oleo-de-canola-liza-900-ml-pmg-atacadista.jpg', gtin: '7896036090626' },
  { id: 1360, name: 'ÓLEO DE GIRASSOL LIZA 900 ML', category: 'Derivados de Vegetal', price: 16.30, image: 'https://www.marquesvendaspmg.shop/images/oleo-de-girassol-liza-900-ml-pmg-atacadista.jpg', gtin: '7896036090602' },
  { id: 1361, name: 'ÓLEO DE MILHO LIZA 900 ML', category: 'Derivados de Vegetal', price: 16.25, image: 'https://www.marquesvendaspmg.shop/images/oleo-de-milho-liza-900-ml-pmg-atacadista.jpg', gtin: '7896036090619' },
  { id: 1362, name: 'ÓLEO DE SOJA COAMO 900 ML (CX 20 FR)', category: 'Derivados de Vegetal', price: 173.43, image: 'https://www.marquesvendaspmg.shop/images/oleo-de-soja-coamo-900-ml-cx-20-fr-pmg-atacadista.jpg', gtin: '7896279600538' },
  { id: 1363, name: 'ÓLEO DE SOJA COCAMAR (LT 18 L)', category: 'Derivados de Vegetal', price: 184.07, image: 'https://www.marquesvendaspmg.shop/images/oleo-de-soja-cocamar-lt-18-l-pmg-atacadista.jpg', gtin: '7897001010168' },
  { id: 1364, name: 'ÓLEO DE SOJA LIZA 900 ML (PCT 6 FR)', category: 'Derivados de Vegetal', price: 55.28, image: 'https://www.marquesvendaspmg.shop/images/oleo-de-soja-liza-900-ml-pmg-atacadista.jpg', gtin: '7896036090244' },
  { id: 1365, name: 'ÓLEO DE SOJA VILA VELHA (GL 18 L)', category: 'Derivados de Vegetal', price: 182.84, image: 'https://www.marquesvendaspmg.shop/images/oleo-de-soja-vila-velha-gl-18-l-pmg-atacadista.jpg', gtin: '7896223709430' },
  { id: 1366, name: 'ÓLEO DE SOJA VILA VELHA 900 ML (CX 20 FR)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/oleo-de-soja-vila-velha-900-ml-cx-20-fr-pmg-atacadista.jpg', gtin: '7896223709423' },
  { id: 1367, name: 'ORÉGANO PERUANO DI SALERNO 1 KILO', category: 'Derivados de Vegetal', price: 41.62, image: 'https://www.marquesvendaspmg.shop/images/oregano-chileno-di-salerno-1-kilo-fdo-10-pct-pmg-atacadista.jpg', gtin: '7897118400494' },
  { id: 1368, name: 'ORÉGANO FLOCOS PENINA 200 G', category: 'Derivados de Vegetal', price: 11.95, image: 'https://www.marquesvendaspmg.shop/images/oregano-flocos-penina-200-g-fd-40-pct-pmg-atacadista.jpg', gtin: '7897389304675' },
  { id: 1369, name: 'ORÉGANO NACIONAL DA TERRINHA 200 G', category: 'Derivados de Vegetal', price: 11.88, image: 'https://www.marquesvendaspmg.shop/images/oregano-nacional-da-terrinha-200-g-pmg-atacadista.jpg', gtin: '7898693230476' },
  { id: 1370, name: 'ORÉGANO NACIONAL KISABOR 200 G', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/oregano-nacional-kisabor-200-g-pmg-atacadista.jpg' },
  { id: 1371, name: 'ORÉGANO PEQUENO PERUANO ARCO BELLO 500 G', category: 'Derivados de Vegetal', price: 16.65, image: 'https://www.marquesvendaspmg.shop/images/oregano-pequeno-peruano-arco-bello-500-g-fdo-20-pct-pmg-atacadista.jpg', gtin: '7898246520153' },
  { id: 1372, name: 'ORÉGANO PERUANO ARCO BELLO 1,01 KILO', category: 'Derivados de Vegetal', price: 29.13, image: 'https://www.marquesvendaspmg.shop/images/oregano-peruano-arco-bello-101-kilo-fdo-10-pct-pmg-atacadista.jpg', gtin: '7898246522478' },
  { id: 1373, name: 'PALMITO BANDA AÇAÍ PALMEIRAL 500 G', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/palmito-banda-acai-palmeiral-500-g-pmg-atacadista.jpg', gtin: '7898096640162' },
  { id: 1374, name: 'PALMITO BANDA PUPUNHA DU CAMPO 1,8 KILO', category: 'Derivados de Vegetal', price: 48.41, image: 'https://www.marquesvendaspmg.shop/images/palmito-banda-pupunha-du-campo-18-kilo-pmg-atacadista.jpg', gtin: '7898959331015' },
  { id: 1375, name: 'PALMITO BANDA PUPUNHA ITARIRI 1,8 KILO', category: 'Derivados de Vegetal', price: 43.97, image: 'https://www.marquesvendaspmg.shop/images/palmito-banda-pupunha-itariri-18-kilo-pmg-atacadista.jpg', gtin: '7898950357021' },
  { id: 1376, name: 'PALMITO INTEIRO AÇAÍ PALMEIRAL 540 G', category: 'Derivados de Vegetal', price: 19.56, image: 'https://www.marquesvendaspmg.shop/images/palmito-inteiro-acai-palmeiral-540-g-pmg-atacadista.jpg', gtin: '7898096640018' },
  { id: 1377, name: 'PALMITO INTEIRO AÇAÍ SANEDE 500 G', category: 'Derivados de Vegetal', price: 25.88, image: 'https://www.marquesvendaspmg.shop/images/palmito-inteiro-acai-sanede-500-g-pmg-atacadista.jpg', gtin: '7898949998013' },
  { id: 1378, name: 'PALMITO INTEIRO PUPUNHA DU CAMPO 1,8 KILO', category: 'Derivados de Vegetal', price: 82.62, image: 'https://www.marquesvendaspmg.shop/images/palmito-inteiro-pupunha-du-campo-18-kilo-pmg-atacadista.jpg', gtin: '7898928352935' },
  { id: 1379, name: 'PALMITO INTEIRO PUPUNHA OURO DO VALE 1,8 KILO', category: 'Derivados de Vegetal', price: 83.95, image: 'https://www.marquesvendaspmg.shop/images/palmito-inteiro-pupunha-ouro-do-vale-18-kilo-pmg-atacadista.jpg', gtin: '7898921424332' },
  { id: 1380, name: 'PALMITO PICADO AÇAÍ PALMEIRAL 540 G', category: 'Derivados de Vegetal', price: 12.23, image: 'https://www.marquesvendaspmg.shop/images/palmito-picado-acai-palmeiral-540-g-pmg-atacadista.jpg', gtin: '7898096640025' },
  { id: 1381, name: 'PALMITO PICADO PUPUNHA DU CAMPO 1,8 KILO', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/palmito-picado-pupunha-du-campo-18-kilo-pmg-atacadista.jpg', gtin: '0718910607591' },
  { id: 1382, name: 'PALMITO PICADO PUPUNHA DU CAMPO 1,8 KILO', category: 'Derivados de Vegetal', price: 41.31, image: 'https://www.marquesvendaspmg.shop/images/palmito-picado-pupunha-du-campo-18-kilo-pmg-atacadista.jpg', gtin: '7898928352928' },
  { id: 1383, name: 'PALMITO PICADO PUPUNHA ITARIRI 1,8 KILO', category: 'Derivados de Vegetal', price: 35.98, image: 'https://www.marquesvendaspmg.shop/images/palmito-picado-pupunha-itariri-18-kilo-pmg-atacadista.jpg', gtin: '7898994244134' },
  { id: 1384, name: 'PALMITO PICADO PUPUNHA OURO DO VALE 1,8 KILO', category: 'Derivados de Vegetal', price: 35.31, image: 'https://www.marquesvendaspmg.shop/images/palmito-picado-pupunha-ouro-do-vale-18-kilo-pmg-atacadista.jpg', gtin: '7898921424349' },
  { id: 1385, name: 'PALMITO PICADO PUPUNHA POTE D´ORO 1,8 KILO', category: 'Derivados de Vegetal', price: 24.59, image: 'https://www.marquesvendaspmg.shop/images/palmito-picado-pupunha-pote-doro-18-kilo-pmg-atacadista.jpg', gtin: '7898914258760' },
  { id: 1386, name: 'PALMITO PICADO PUPUNHA PREMIER 1,8 KILO', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/palmito-picado-pupunha-premier-18-kilo-pmg-atacadista.jpg', gtin: '7898944899025' },
  { id: 1387, name: 'PALMITO RODELA PUPUNHA DU CAMPO 1,8 KILO', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/palmito-rodela-pupunha-du-campo-18-kilo-pmg-atacadista.jpg', gtin: '0718910607607' },
  { id: 1388, name: 'PALMITO RODELA PUPUNHA OURO DO VALE 1,8 KILO', category: 'Derivados de Vegetal', price: 46.64, image: 'https://www.marquesvendaspmg.shop/images/palmito-rodela-pupunha-ouro-do-vale-18-kilo-pmg-atacadista.jpg', gtin: '7898921424356' },
  { id: 1390, name: 'PEPININHO GRANJA SÃO PAULO (BD 2 KILO)', category: 'Derivados de Vegetal', price: 41.62, image: 'https://www.marquesvendaspmg.shop/images/pepininho-granja-sao-paulo-bd-2-kilo-pmg-atacadista.jpg', gtin: '7898608170095' },
  { id: 1391, name: 'PEPININHO YGUARA (BD 2 KILO)', category: 'Derivados de Vegetal', price: 35.73, image: 'https://www.marquesvendaspmg.shop/images/pepininho-yguara-bd-2-kilo-pmg-atacadista.jpg', gtin: '7893595129217' },
  { id: 1392, name: 'PEPINOS RODELAS AGRIDOCE HEMMER 440 G', category: 'Derivados de Vegetal', price: 21.57, image: 'https://www.marquesvendaspmg.shop/images/pepinos-rodelas-agridoce-hemmer-440-g-pmg-atacadista.jpg', gtin: '7891031112120' },
  { id: 1393, name: 'PICKLES DILL MCCOY´S 2 KILO', category: 'Derivados de Vegetal', price: 109.85, image: 'https://www.marquesvendaspmg.shop/images/pickles-dill-mccoys-2-kilo-pmg-atacadista.jpg', gtin: '7898975826106' },
  { id: 1394, name: 'PICKLES MISTO GRANJA SÃO PAULO (BD 2 KILO)', category: 'Derivados de Vegetal', price: 40.18, image: 'https://www.marquesvendaspmg.shop/images/pickles-misto-granja-sao-paulo-bd-2-kilo-pmg-atacadista.jpg', gtin: '7898608170101' },
  { id: 1395, name: 'PICKLES SWEET MCCOY´S 2 KILO', category: 'Derivados de Vegetal', price: 109.85, image: 'https://www.marquesvendaspmg.shop/images/pickles-sweet-mccoys-2-kilo-pmg-atacadista.jpg', gtin: '7898975826007' },
  { id: 1396, name: 'PIMENTA BIQUINHO ARCO BELLO (BD 2 KILO)', category: 'Derivados de Vegetal', price: 57.40, image: 'https://www.marquesvendaspmg.shop/images/pimenta-biquinho-arco-bello-bd-2-kilo-pmg-atacadista.jpg', gtin: '7898246523581' },
  { id: 1397, name: 'PIMENTA BIQUINHO YGUARA (BD 2 KILO)', category: 'Derivados de Vegetal', price: 53.81, image: 'https://www.marquesvendaspmg.shop/images/pimenta-biquinho-yguara-bd-2-kilo-pmg-atacadista.jpg', gtin: '7893595129231' },
  { id: 1398, name: 'PIMENTA JALAPEÑO MCCOY´S 1 KILO', category: 'Derivados de Vegetal', price: 124.46, image: 'https://www.marquesvendaspmg.shop/images/pimenta-jalapeno-mccoys-1-kilo-pmg-atacadista.jpg', gtin: '7898975826090' },
  { id: 1399, name: 'POLENTA CONGELADA ARRICO 1 KILO (CX 12 PCT)', category: 'Derivados de Vegetal', price: 88.26, image: 'https://www.marquesvendaspmg.shop/images/polenta-congelada-arrico-1-kilo-cx-12-pct-pmg-atacadista.jpg', gtin: '7898482040309' },
  { id: 1400, name: 'POLENTA CONGELADA EASY CHEF 1,1 KILO (CX 10 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/polenta-congelada-easy-chef-11-kilo-cx-10-pct-pmg-atacadista.jpg' },
  { id: 1401, name: 'PROTEÍNA TEXTURIZADA DE SOJA CLARA FRANGO CAMIL 400 G (FDO 20 PCT)', category: 'Derivados de Vegetal', price: 6.16, image: 'https://www.marquesvendaspmg.shop/images/proteina-texturizada-de-soja-clara-frango-camil-400-g-fdo-20-pct-pmg-atacadista.jpg', gtin: '7896006791096' },
  { id: 1402, name: 'PROTEÍNA TEXTURIZADA DE SOJA ESCURA CARNE CAMIL 400 G (FDO 20 PCT)', category: 'Derivados de Vegetal', price: 6.16, image: 'https://www.marquesvendaspmg.shop/images/proteina-texturizada-de-soja-escura-carne-camil-400-g-fdo-20-pct-pmg-atacadista.jpg', gtin: '7896006791072' },
  { id: 1403, name: 'PURÊ DE BATATA TECNUTRI 800 G', category: 'Derivados de Vegetal', price: 33.18, image: 'https://www.marquesvendaspmg.shop/images/pure-de-batata-tecnutri-800-g-pmg-atacadista.jpg', gtin: '7898286805968' },
  { id: 1404, name: 'PURÊ DE BATATAS AJINOMOTO 1 KILO', category: 'Derivados de Vegetal', price: 54.95, image: 'https://www.marquesvendaspmg.shop/images/pure-de-batatas-ajinomoto-1-kilo-pmg-atacadista.jpg', gtin: '7891132002504' },
  { id: 1405, name: 'PURÊ DE BATATAS JUNIOR 1,01 KILO', category: 'Derivados de Vegetal', price: 59.53, image: 'https://www.marquesvendaspmg.shop/images/pure-de-batatas-junior-101-kilo-pmg-atacadista.jpg', gtin: '7896421606753' },
  { id: 1406, name: 'PURÊ DE BATATAS KISABOR 1 KILO', category: 'Derivados de Vegetal', price: 48.83, image: 'https://www.marquesvendaspmg.shop/images/pure-de-batatas-kisabor-1-kilo-pmg-atacadista.jpg', gtin: '7898416529504' },
  { id: 1407, name: 'PURÊ DE BATATAS QUALIMAX 800 G', category: 'Derivados de Vegetal', price: 40.03, image: 'https://www.marquesvendaspmg.shop/images/pure-de-batatas-qualimax-800-g-pmg-atacadista.jpg', gtin: '7891122114460' },
  { id: 1408, name: 'PURÊ DE BATATAS RECEITA COMPLETA QUALIMAX 800 G', category: 'Derivados de Vegetal', price: 40.03, image: 'https://www.marquesvendaspmg.shop/images/pure-de-batatas-receita-completa-qualimax-800-g-pmg-atacadista.jpg', gtin: '7891122116136' },
  { id: 1409, name: 'SELETA DE LEGUMES CONGELADA GRANO 2 KILO (CX 5 PCT)', category: 'Derivados de Vegetal', price: 186.15, image: 'https://www.marquesvendaspmg.shop/images/seleta-de-legumes-congelada-grano-2-kilo-cx-5-pct-pmg-atacadista.jpg', gtin: '7898268720265' },
  { id: 1410, name: 'SELETA DE LEGUMES CONGELADA PRATIGEL 1,02 KILO (CX 12 PCT)', category: 'Derivados de Vegetal', price: 141.74, image: 'https://www.marquesvendaspmg.shop/images/seleta-de-legumes-congelada-pratigel-102-kilo-cx-12-pct-pmg-atacadista.jpg', gtin: '7897497601369' },
  { id: 1411, name: 'TOMATE ITALIANO MADURO (CX 17 KILO)', category: 'Derivados de Vegetal', price: 159.90, image: 'https://www.marquesvendaspmg.shop/images/tomate-italiano-maduro-cx-17-kilo-pmg-atacadista.jpg' },
  { id: 1412, name: 'TOMATE ITALIANO SALADA (CX 17 KILO)', category: 'Derivados de Vegetal', price: 159.90, image: 'https://www.marquesvendaspmg.shop/images/tomate-italiano-salada-cx-17-kilo-pmg-atacadista.jpg' },
  { id: 1413, name: 'TOMATE SECO ARCO BELLO 1,4 KILO', category: 'Derivados de Vegetal', price: 32.65, image: 'https://www.marquesvendaspmg.shop/images/tomate-seco-arco-bello-14-kilo-pmg-atacadista.jpg', gtin: '7898246520054' },
  { id: 1414, name: 'TOMATE SECO YGUARA 1,4 KILO', category: 'Derivados de Vegetal', price: 31.85, image: 'https://www.marquesvendaspmg.shop/images/tomate-seco-yguara-14-kilo-pmg-atacadista.jpg', gtin: '7893595403508' },
  { id: 1415, name: 'TOMATE TRITURADO EKMA 1,7 KILO', category: 'Derivados de Vegetal', price: 93.05, image: 'https://www.marquesvendaspmg.shop/images/tomate-triturado-ekma-17-kilo-pmg-atacadista.jpg', gtin: '7896455003337' },
  { id: 1416, name: 'TOMATE TRITURADO POMAROLA 1,7 KILO (CX 6 BAG)', category: 'Derivados de Vegetal', price: 99.15, image: 'https://www.marquesvendaspmg.shop/images/tomate-triturado-pomarola-17-kilo-cx-6-bag-pmg-atacadista.jpg', gtin: '7896036001486' },
  { id: 1417, name: 'VINAGRE BALSÂMICO DE MODENA GALLO 250 ML', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/vinagre-balsamico-de-modena-gallo-250-ml-pmg-atacadista.jpg', gtin: '5601252102457' },
  { id: 1418, name: 'VINAGRE BALSÂMICO TRADIZIONALE CASTELO 500 ML', category: 'Derivados de Vegetal', price: 23.39, image: 'https://www.marquesvendaspmg.shop/images/vinagre-balsamico-tradizionale-castelo-500-ml-pmg-atacadista.jpg', gtin: '7896048284075' },
  { id: 1419, name: 'VINAGRE DE ÁLCOOL CASTELO 750 ML (CX 12 FR)', category: 'Derivados de Vegetal', price: 50.57, image: 'https://www.marquesvendaspmg.shop/images/vinagre-de-alcool-castelo-750-ml-cx-12-fr-pmg-atacadista.jpg', gtin: '7896048200051' },
  { id: 1420, name: 'VINAGRE DE ÁLCOOL COLORIDO CASTELO 750 ML (CX 12 FR)', category: 'Derivados de Vegetal', price: 51.13, image: 'https://www.marquesvendaspmg.shop/images/vinagre-de-alcool-colorido-castelo-750-ml-cx-12-fr-pmg-atacadista.jpg', gtin: '7896048284778' },
  { id: 1421, name: 'VINAGRE DE ÁLCOOL COLORIDO NEVAL 750 ML (CX 12 FR)', category: 'Derivados de Vegetal', price: 27.27, image: 'https://www.marquesvendaspmg.shop/images/vinagre-de-alcool-colorido-neval-750-ml-cx-12-fr-pmg-atacadista.jpg', gtin: '7896057800464' },
  { id: 1422, name: 'VINAGRE DE ARROZ CASTELO 750 ML (CX 12 FR)', category: 'Derivados de Vegetal', price: 122.48, image: 'https://www.marquesvendaspmg.shop/images/vinagre-de-arroz-castelo-750-ml-cx-12-fr-pmg-atacadista.jpg', gtin: '7896048254016' },
  { id: 1423, name: 'VINAGRE DE MAÇÃ CASTELO 750 ML (CX 12 FR)', category: 'Derivados de Vegetal', price: 147.96, image: 'https://www.marquesvendaspmg.shop/images/vinagre-de-maca-castelo-750-ml-cx-12-fr-pmg-atacadista.jpg', gtin: '7896048200105' },
  { id: 1424, name: 'VINAGRE DE VINHO BRANCO GALLO 250 ML (CX 6 FR)', category: 'Derivados de Vegetal', price: 65.59, image: 'https://www.marquesvendaspmg.shop/images/vinagre-de-vinho-branco-gallo-250-ml-cx-6-fr-pmg-atacadista.jpg', gtin: '5601252105991' },
  { id: 1425, name: 'VINAGRE DE VINHO TINTO GALLO 250 ML (CX 6 FR)', category: 'Derivados de Vegetal', price: 65.59, image: 'https://www.marquesvendaspmg.shop/images/vinagre-de-vinho-tinto-gallo-250-ml-cx-6-fr-pmg-atacadista.jpg', gtin: '5601252106011' },
  { id: 1426, name: 'VINAGRE GRANDE DE ÁLCOOL 4% CASTELO (GL 5 L)', category: 'Derivados de Vegetal', price: 21.41, image: 'https://www.marquesvendaspmg.shop/images/vinagre-grande-de-alcool-castelo-gl-5-l-pmg-atacadista.jpg', gtin: '7896048210036' },
  { id: 1427, name: 'VINAGRE GRANDE DE ÁLCOOL 4% TOSCANO (GL 5 L)', category: 'Derivados de Vegetal', price: 16.37, image: 'https://www.marquesvendaspmg.shop/images/vinagre-grande-de-alcool-toscano-gl-5-l-pmg-atacadista.jpg', gtin: '7898949840145' },
  { id: 1428, name: 'VINAGRE SACHÊ DE VINHO TINTO BOM SABOR 4 ML (CX 200 UN)', category: 'Derivados de Vegetal', price: 31.40, image: 'https://www.marquesvendaspmg.shop/images/vinagre-sache-de-vinho-tinto-bom-sabor-4-ml-cx-200-un-pmg-atacadista.jpg', gtin: '7896804600316' },
  { id: 1429, name: 'ALICHE ARGENTINO A VÁCUO DI SALERNO 500 G', category: 'Derivados do Mar', price: 0, image: 'https://www.marquesvendaspmg.shop/images/aliche-argentino-a-vacuo-di-salerno-500-g-pmg-atacadista.jpg', gtin: '7897118403532' },
  { id: 1430, name: 'ALICHE ARGENTINO A VÁCUO MARCOL 500 G', category: 'Derivados do Mar', price: 127.25, image: 'https://www.marquesvendaspmg.shop/images/aliche-argentino-a-vacuo-marcol-500-g-pmg-atacadista.jpg', gtin: '7896236108237' },
  { id: 1431, name: 'ALICHE ARGENTINO DI SALERNO 1,5 KILO', category: 'Derivados do Mar', price: 439.05, image: 'https://www.marquesvendaspmg.shop/images/aliche-argentino-di-salerno-15-kilo-pmg-atacadista.jpg', gtin: '7897118400029' },
  { id: 1432, name: 'ALICHE NACIONAL PEQUENO RIBAMAR (BD 900 G)', category: 'Derivados do Mar', price: 53.10, image: 'https://www.marquesvendaspmg.shop/images/aliche-nacional-ribamar-pmg-atacadista.jpg', gtin: '7898132611040' },
  { id: 1433, name: 'ATUM GRANDE PEDAÇOS EM ÓLEO POUCH GOMES DA COSTA 1 KILO', category: 'Derivados do Mar', price: 64.43, image: 'https://www.marquesvendaspmg.shop/images/atum-grande-pedacos-em-oleo-pouch-gomes-da-costa-1-kilo-pmg-atacadista.jpg', gtin: '7891167011663' },
  { id: 1434, name: 'ATUM GRANDE RALADO AO NATURAL POUCH GOMES DA COSTA 1 KILO', category: 'Derivados do Mar', price: 51.24, image: 'https://www.marquesvendaspmg.shop/images/atum-grande-ralado-ao-natural-pouch-gomes-da-costa-1-kilo-pmg-atacadista.jpg', gtin: '7891167036031' },
  { id: 1435, name: 'ATUM GRANDE RALADO EM ÓLEO POUCH 88 1 KILO', category: 'Derivados do Mar', price: 47.36, image: 'https://www.marquesvendaspmg.shop/images/atum-grande-ralado-em-oleo-pouch-88-1-kilo-pmg-atacadista.jpg', gtin: '7891167036024' },
  { id: 1436, name: 'ATUM GRANDE RALADO EM ÓLEO POUCH GOMES DA COSTA 1 KILO', category: 'Derivados do Mar', price: 51.50, image: 'https://www.marquesvendaspmg.shop/images/atum-grande-ralado-em-oleo-pouch-gomes-da-costa-1-kilo-pmg-atacadista.jpg', gtin: '7891167011694' },
  { id: 1437, name: 'ATUM PEDAÇOS EM ÓLEO MARSUL 400 G', category: 'Derivados do Mar', price: 31.75, image: 'https://www.marquesvendaspmg.shop/images/atum-pedacos-em-oleo-marsul-400-g-pmg-atacadista.jpg', gtin: '0042882999003' },
  { id: 1439, name: 'ATUM PEDAÇOS EM ÓLEO POUCH COQUEIRO 480 G', category: 'Derivados do Mar', price: 29.53, image: 'https://www.marquesvendaspmg.shop/images/atum-pedacos-em-oleo-pouch-coqueiro-480-g-pmg-atacadista.jpg', gtin: '7896009301209' },
  { id: 1440, name: 'ATUM PEDAÇOS EM ÓLEO POUCH GOMES DA COSTA 500 G', category: 'Derivados do Mar', price: 34, image: 'https://www.marquesvendaspmg.shop/images/atum-pedacos-em-oleo-pouch-gomes-da-costa-500-g-pmg-atacadista.jpg', gtin: '7891167011687' },
  { id: 1441, name: 'ATUM PEDAÇOS EM ÓLEO TOURS 400 G', category: 'Derivados do Mar', price: 32.84, image: 'https://www.marquesvendaspmg.shop/images/atum-pedacos-em-oleo-tours-400-g-pmg-atacadista.jpg', gtin: '7898932487296' },
  { id: 1442, name: 'ATUM PEQUENO PEDAÇOS EM ÓLEO 88 140 G (CX 24 LT)', category: 'Derivados do Mar', price: 216.65, image: 'https://www.marquesvendaspmg.shop/images/atum-pequeno-pedacos-em-oleo-88-140-g-cx-24-lt-pmg-atacadista.jpg', gtin: '7891167831575' },
  { id: 1443, name: 'ATUM PEQUENO PEDAÇOS EM ÓLEO GOMES DA COSTA 170 G (CX 24 LT)', category: 'Derivados do Mar', price: 255.80, image: 'https://www.marquesvendaspmg.shop/images/atum-pequeno-pedacos-em-oleo-gomes-da-costa-170-g-cx-24-lt-pmg-atacadista.jpg', gtin: '7891167011717' },
  { id: 1444, name: 'ATUM PEQUENO RALADO EM ÓLEO COQUEIRO 170 G (CX 24 LT)', category: 'Derivados do Mar', price: 201.79, image: 'https://www.marquesvendaspmg.shop/images/atum-pequeno-ralado-em-oleo-coqueiro-170-g-cx-24-lt-pmg-atacadista.jpg', gtin: '7896009301131' },
  { id: 1445, name: 'ATUM PEQUENO RALADO EM ÓLEO GOMES DA COSTA 170 G (CX 24 LT)', category: 'Derivados do Mar', price: 0, image: 'https://www.marquesvendaspmg.shop/images/atum-pequeno-ralado-em-oleo-gomes-da-costa-170-g-cx-24-lt-pmg-atacadista.jpg', gtin: '7891167011748' },
  { id: 1446, name: 'ATUM PEQUENO RALADO EM ÓLEO PESCADOR 140 G (CX 24 LT)', category: 'Derivados do Mar', price: 171.79, image: 'https://www.marquesvendaspmg.shop/images/atum-pequeno-ralado-em-oleo-pescador-140-g-cx-24-lt-pmg-atacadista.jpg', gtin: '7896114990190' },
  { id: 1447, name: 'ATUM PEQUENO SÓLIDO EM ÓLEO 88 140 G (CX 24 LT)', category: 'Derivados do Mar', price: 235.49, image: 'https://www.marquesvendaspmg.shop/images/atum-pequeno-solido-em-oleo-88-140-g-cx-24-lt-pmg-atacadista.jpg', gtin: '7891167040434' },
  { id: 1448, name: 'ATUM PEQUENO SÓLIDO EM ÓLEO COQUEIRO 170 G (CX 24 LT)', category: 'Derivados do Mar', price: 269.97, image: 'https://www.marquesvendaspmg.shop/images/atum-pequeno-solido-em-oleo-coqueiro-170-g-cx-24-lt-pmg-atacadista.jpg', gtin: '7896009301155' },
  { id: 1449, name: 'ATUM PEQUENO SÓLIDO EM ÓLEO GOMES DA COSTA 170 G (CX 24 LT)', category: 'Derivados do Mar', price: 278.02, image: 'https://www.marquesvendaspmg.shop/images/atum-pequeno-solido-em-oleo-gomes-da-costa-170-g-cx-24-lt-pmg-atacadista.jpg', gtin: '7891167011731' },
  { id: 1450, name: 'ATUM PEQUENO SÓLIDO EM ÓLEO PESCADOR 140 G (CX 24 LT)', category: 'Derivados do Mar', price: 223.10, image: 'https://www.marquesvendaspmg.shop/images/atum-pequeno-solido-em-oleo-pescador-140-g-cx-24-lt-pmg-atacadista.jpg', gtin: '7896114990213' },
  { id: 1451, name: 'ATUM RALADO EM ÓLEO CHICHARRO SANTA RITA 410 G', category: 'Derivados do Mar', price: 21.51, image: 'https://www.marquesvendaspmg.shop/images/atum-ralado-em-oleo-chicharro-santa-rita-410-g-pmg-atacadista.jpg', gtin: '7756830000019' },
  { id: 1452, name: 'ATUM RALADO EM ÓLEO MARSUL 400 G', category: 'Derivados do Mar', price: 26.39, image: 'https://www.marquesvendaspmg.shop/images/atum-ralado-em-oleo-marsul-400-g-pmg-atacadista.jpg', gtin: '0042882999027' },
  { id: 1453, name: 'ATUM RALADO EM ÓLEO POUCH 88 500 G', category: 'Derivados do Mar', price: 24.78, image: 'https://www.marquesvendaspmg.shop/images/atum-ralado-em-oleo-pouch-88-500-g-pmg-atacadista.jpg', gtin: '7891167036017' },
  { id: 1454, name: 'ATUM RALADO EM ÓLEO POUCH COQUEIRO 480 G', category: 'Derivados do Mar', price: 23.07, image: 'https://www.marquesvendaspmg.shop/images/atum-ralado-em-oleo-pouch-coqueiro-480-g-pmg-atacadista.jpg', gtin: '7896009301216' },
  { id: 1455, name: 'ATUM RALADO EM ÓLEO POUCH GOMES DA COSTA 500 G', category: 'Derivados do Mar', price: 27.08, image: 'https://www.marquesvendaspmg.shop/images/atum-ralado-em-oleo-pouch-gomes-da-costa-500-g-pmg-atacadista.jpg', gtin: '7891167011670' },
  { id: 1456, name: 'ATUM RALADO EM ÓLEO TOURS 400 G', category: 'Derivados do Mar', price: 28.93, image: 'https://www.marquesvendaspmg.shop/images/atum-ralado-em-oleo-tours-400-g-pmg-atacadista.jpg', gtin: '7898932487357' },
  { id: 1457, name: 'ATUM SÓLIDO EM ÓLEO MARSUL 400 G', category: 'Derivados do Mar', price: 33.64, image: 'https://www.marquesvendaspmg.shop/images/atum-solido-em-oleo-marsul-400-g-pmg-atacadista.jpg', gtin: '0042882999010' },
  { id: 1458, name: 'ATUM SÓLIDO EM ÓLEO TOURS 420 G', category: 'Derivados do Mar', price: 37.36, image: 'https://www.marquesvendaspmg.shop/images/atum-solido-em-oleo-tours-420-g-pmg-atacadista.jpg', gtin: '7898932487340' },
  { id: 1459, name: 'BACALHAU DESFIADO REFOGADO TEMPERADO RG 300 G', category: 'Derivados do Mar', price: 46.40, image: 'https://www.marquesvendaspmg.shop/images/bacalhau-desfiado-refogado-temperado-rg-300-g-pmg-atacadista.jpg', gtin: '7897911403036' },
  { id: 1461, name: 'CAMARÃO CONGELADO DESCASCADO 7 BARBAS NOVA PESCA 2 KILO', category: 'Derivados do Mar', price: 0, image: 'https://www.marquesvendaspmg.shop/images/camarao-congelado-descascado-7-barbas-nova-pesca-2-kilo-pmg-atacadista.jpg' },
  { id: 1462, name: 'CAMARÃO COZIDO REFOGADO TEMPERADO RG 300 G', category: 'Derivados do Mar', price: 52.46, image: 'https://www.marquesvendaspmg.shop/images/camarao-cozido-refogado-temperado-rg-300-g-pmg-atacadista.jpg', gtin: '7897911402039' },
  { id: 1463, name: 'FILÉ DE MERLUZA CONGELADO IQF PALEMON 1 KILO', category: 'Derivados do Mar', price: 24.65, image: 'https://www.marquesvendaspmg.shop/images/file-de-merluza-congelado-iqf-palemon-1-kilo-pmg-atacadista.jpg', gtin: '7898968485082' },
  { id: 1464, name: 'FILÉ DE TILÁPIA CONGELADO NOVA PESCA 5 KILO', category: 'Derivados do Mar', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-de-tilapia-congelado-nova-pesca-5-kilo-pmg-atacadista.jpg' },
  { id: 1465, name: 'FILÉ DE TILÁPIA CONGELADO PALEMON 800 G', category: 'Derivados do Mar', price: 34.38, image: 'https://www.marquesvendaspmg.shop/images/file-de-tilapia-congelado-palemon-800-g-pmg-atacadista.jpg', gtin: '7898968485785' },
  { id: 1466, name: 'ISCAS DE FILÉ DE TILÁPIA EMPANADAS CONGELADAS IQF BAITA 700 G', category: 'Derivados do Mar', price: 49.58, image: 'https://www.marquesvendaspmg.shop/images/iscas-de-file-de-tilapia-empanadas-congeladas-iqf-baita-700-g-pmg-atacadista.jpg', gtin: '7898373971347' },
  { id: 1467, name: 'POSTA DE CAÇÃO CONGELADA VIEIRA E COUTO 1 KILO', category: 'Derivados do Mar', price: 0, image: 'https://www.marquesvendaspmg.shop/images/posta-de-cacao-congelada-vieira-e-couto-1-kilo-pmg-atacadista.jpg' },
  { id: 1468, name: 'SARDINHAS EM ÓLEO COQUEIRO 125 G (CX 54 LT)', category: 'Derivados do Mar', price: 0, image: 'https://www.marquesvendaspmg.shop/images/sardinhas-em-oleo-coqueiro-125-g-cx-54-lt-pmg-atacadista.jpg', gtin: '7896009301049' },
  { id: 1469, name: 'SARDINHAS EM ÓLEO GOMES DA COSTA 125 G (CX 50 LT)', category: 'Derivados do Mar', price: 0, image: 'https://www.marquesvendaspmg.shop/images/sardinhas-em-oleo-gomes-da-costa-125-g-cx-50-lt-pmg-atacadista.jpg', gtin: '7891167021013' },
  { id: 1470, name: 'ABACAXI EM CALDA RODELAS TOZZI 400 G', category: 'Doces/Frutas', price: 16.36, image: 'https://www.marquesvendaspmg.shop/images/abacaxi-em-calda-rodelas-tozzi-400-g-pmg-atacadista.jpg', gtin: '7898909755380' },
  { id: 1471, name: 'ACHOCOLATADO EM PÓ CHOCKY ITALAC 700 G', category: 'Doces/Frutas', price: 11.51, image: 'https://www.marquesvendaspmg.shop/images/achocolatado-em-po-italac-700-g-pmg-atacadista.jpg', gtin: '7898080640956' },
  { id: 1472, name: 'ACHOCOLATADO EM PÓ NESCAU 2,01 KILO', category: 'Doces/Frutas', price: 46.49, image: 'https://www.marquesvendaspmg.shop/images/achocolatado-em-po-nescau-2-kilo-pmg-atacadista.jpg', gtin: '7891000432679' },
  { id: 1473, name: 'ACHOCOLATADO EM PÓ OVOMALTINE FLOCOS CROCANTES 750 G', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/achocolatado-em-po-ovomaltine-flocos-crocantes-750-g-pmg-atacadista.jpg', gtin: '7898409950155' },
  { id: 1474, name: 'ACHOCOLATADO EM PÓ TODDY 1.8 KILO', category: 'Doces/Frutas', price: 41.30, image: 'https://www.marquesvendaspmg.shop/images/achocolatado-em-po-toddy-18-kilo-pmg-atacadista.jpg', gtin: '7892840819187' },
  { id: 1475, name: 'AÇÚCAR CONFEITEIRO GLAÇÚCAR UNIÃO 500 G (FDO 20 PCT)', category: 'Doces/Frutas', price: 55.97, image: 'https://www.marquesvendaspmg.shop/images/acucar-confeiteiro-glacucar-uniao-500-g-fdo-20-pct-pmg-atacadista.jpg', gtin: '7891910007110' },
  { id: 1476, name: 'AÇÚCAR CONFEITEIRO ITAIQUARA 1 KILO', category: 'Doces/Frutas', price: 12.18, image: 'https://www.marquesvendaspmg.shop/images/acucar-confeiteiro-itaiquara-1-kilo-pmg-atacadista.jpg', gtin: '7896545500449' },
  { id: 1477, name: 'AÇÚCAR CRISTALÇUCAR UNIÃO 1 KILO (FDO 10 PCT)', category: 'Doces/Frutas', price: 43.17, image: 'https://www.marquesvendaspmg.shop/images/acucar-cristalcucar-uniao-1-kilo-fdo-10-pct-pmg-atacadista.jpg', gtin: '7891959014612' },
  { id: 1478, name: 'AÇÚCAR DEMERARA DA BARRA 1 KILO (FDO 10 PCT)', category: 'Doces/Frutas', price: 60.39, image: 'https://www.marquesvendaspmg.shop/images/acucar-demerara-da-barra-1-kilo-pmg-atacadista.jpg', gtin: '7891910030309' },
  { id: 1479, name: 'AÇÚCAR DEMERARA NATURALE UNIÃO 1 KILO (FDO 10 PCT)', category: 'Doces/Frutas', price: 70.97, image: 'https://www.marquesvendaspmg.shop/images/acucar-demerara-naturale-uniao-1-kilo-pmg-atacadista.jpg', gtin: '7891910020065' },
  { id: 1480, name: 'AÇÚCAR MASCAVO 3 GARÇAS 1 KILO', category: 'Doces/Frutas', price: 10.43, image: 'https://www.marquesvendaspmg.shop/images/acucar-mascavo-3-garcas-1-kilo-pmg-atacadista.jpg', gtin: '7898917728116' },
  { id: 1481, name: 'AÇÚCAR MASCAVO MINAMEL 1 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/acucar-mascavo-minamel-1-kilo-pmg-atacadista.jpg' },
  { id: 1482, name: 'AÇÚCAR MASCAVO UNIÃO 1 KILO', category: 'Doces/Frutas', price: 16.40, image: 'https://www.marquesvendaspmg.shop/images/acucar-mascavo-uniao-1-kilo-pmg-atacadista.jpg', gtin: '7891910030293' },
  { id: 1483, name: 'AÇÚCAR ORGÂNICO UNIÃO 1 KILO', category: 'Doces/Frutas', price: 52.57, image: 'https://www.marquesvendaspmg.shop/images/acucar-organico-uniao-1-kilo-pmg-atacadista.jpg', gtin: '7891910020034' },
  { id: 1484, name: 'AÇÚCAR REFINADO ALTO ALEGRE 1 KILO (FDO 10 PCT)', category: 'Doces/Frutas', price: 39.24, image: 'https://www.marquesvendaspmg.shop/images/acucar-refinado-alto-alegre-1-kilo-fdo-10-pct-pmg-atacadista.jpg', gtin: '7896508200034' },
  { id: 1485, name: 'AÇÚCAR REFINADO CARAVELAS 1 KILO (FDO 10 PCT)', category: 'Doces/Frutas', price: 43.05, image: 'https://www.marquesvendaspmg.shop/images/acucar-refinado-caravelas-1-kilo-fdo-10-pct-pmg-atacadista.jpg', gtin: '7896894900051' },
  { id: 1486, name: 'AÇÚCAR REFINADO GRANULADO DOÇÚCAR UNIÃO 1 KG (FDO 10 PCT)', category: 'Doces/Frutas', price: 43.54, image: 'https://www.marquesvendaspmg.shop/images/acucar-refinado-granulado-docucar-uniao-1-kilo-pmg-atacadista.jpg', gtin: '7891910007004' },
  { id: 1487, name: 'AÇÚCAR REFINADO UNIÃO 1 KILO (FDO 10 PCT)', category: 'Doces/Frutas', price: 44.28, image: 'https://www.marquesvendaspmg.shop/images/acucar-refinado-uniao-1-kilo-fdo-10-pct-pmg-atacadista.jpg', gtin: '7891910000197' },
  { id: 1488, name: 'AÇÚCAR SACHÊ CRISTAL GUARANI 5 G (CX 1000 UN)', category: 'Doces/Frutas', price: 59.78, image: 'https://www.marquesvendaspmg.shop/images/acucar-sache-cristal-guarani-5-g-cx-1000-un-pmg-atacadista.jpg', gtin: '7896804600798' },
  { id: 1489, name: 'AÇÚCAR SACHÊ MASCAVO UNIÃO 4 G (CX 200 UN)', category: 'Doces/Frutas', price: 24.12, image: 'https://www.marquesvendaspmg.shop/images/acucar-sache-mascavo-uniao-4-g-cx-200-un-pmg-atacadista.jpg' },
  { id: 1490, name: 'AÇÚCAR SACHÊ ORGÂNICO UNIÃO 5 G (CX 400 UN)', category: 'Doces/Frutas', price: 20.97, image: 'https://www.marquesvendaspmg.shop/images/acucar-sache-organico-uniao-5-g-cx-400-un-pmg-atacadista.jpg' },
  { id: 1491, name: 'AÇÚCAR SACHÊ PREMIUM UNIÃO 5 G (CX 400 UN)', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/acucar-sache-premium-uniao-5-g-cx-400-un-pmg-atacadista.jpg', gtin: '17891910020147' },
  { id: 1492, name: 'ADOÇANTE LÍQUIDO SUCRALOSE UNIÃO 65 ML (CX 12 FR)', category: 'Doces/Frutas', price: 87.95, image: 'https://www.marquesvendaspmg.shop/images/adocante-liquido-sucralose-uniao-65-ml-cx-12-fr-pmg-atacadista.jpg', gtin: '7891910030316' },
  { id: 1493, name: 'ADOÇANTE SACHÊ DEGUST 0,4 G (CX 1000 UN)', category: 'Doces/Frutas', price: 59.55, image: 'https://www.marquesvendaspmg.shop/images/adocante-sache-degust-04-g-cx-1000-un-pmg-atacadista.jpg', gtin: '7896804600552' },
  { id: 1494, name: 'ADOÇANTE SACHÊ SUCRALOSE UNIÃO 0,6 G (CX 400 UN)', category: 'Doces/Frutas', price: 31, image: 'https://www.marquesvendaspmg.shop/images/adocante-sache-sucralose-uniao-06-g-cx-400-un-pmg-atacadista.jpg' },
  { id: 1495, name: 'AMEIXA EM CALDA TOZZI 400 G', category: 'Doces/Frutas', price: 12.35, image: 'https://www.marquesvendaspmg.shop/images/ameixa-em-calda-tozzi-400-g-pmg-atacadista.jpg', gtin: '7898909755533' },
  { id: 1496, name: 'AMEIXA SECA SEM CAROÇO BRASILSECO 1KILO', category: 'Doces/Frutas', price: 43.97, image: 'https://www.marquesvendaspmg.shop/images/ameixa-seca-sem-caroco-brasilseco-1kilo-pmg-atacadista.jpg', gtin: '7898632341270' },
  { id: 1497, name: 'AMEIXA SECA SEM CAROÇO LERYC 1 KILO', category: 'Doces/Frutas', price: 35.84, image: 'https://www.marquesvendaspmg.shop/images/ameixa-seca-sem-caroco-leryc-1-kilo-pmg-atacadista.jpg', gtin: '7898972235246' },
  { id: 1498, name: 'AMÊNDOA LAMINADA BRASILSECO 1 KILO', category: 'Doces/Frutas', price: 113.26, image: 'https://www.marquesvendaspmg.shop/images/amendoa-laminada-brasilseco-1-kilo-pmg-atacadista.jpg', gtin: '7898632340099' },
  { id: 1499, name: 'AMENDOIM TORRADO GRANULADO VABENE 1,05 KILO', category: 'Doces/Frutas', price: 18.26, image: 'https://www.marquesvendaspmg.shop/images/amendoim-torrado-granulado-vabene-105-kilo-pmg-atacadista.jpg', gtin: '7898525480024' },
  { id: 1500, name: 'AMENDOIM TORRADO GRANULADO XERÉM LERYC 1 KILO', category: 'Doces/Frutas', price: 21.89, image: 'https://www.marquesvendaspmg.shop/images/amendoim-torrado-granulado-xerem-leryc-1-kilo-pmg-atacadista.jpg', gtin: '7898768320163' },
  { id: 1501, name: 'AMENDOIM TORRADO SALGADO SEM PELE BRASILSECO 1,01 KILO', category: 'Doces/Frutas', price: 20.81, image: 'https://www.marquesvendaspmg.shop/images/amendoim-torrado-salgado-sem-pele-brasilseco-101-kilo-pmg-atacadista.jpg', gtin: '7898632340105' },
  { id: 1502, name: 'AMENDOIM TORRADO SALGADO SEM PELE LERYC 1 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/amendoim-torrado-salgado-sem-pele-leryc-1-kilo-pmg-atacadista.jpg' },
  { id: 1503, name: 'AROMA ARTIFICIAL DE BAUNILHA CEPÊRA 480 ML', category: 'Doces/Frutas', price: 19.83, image: 'https://www.marquesvendaspmg.shop/images/aroma-artificial-de-baunilha-cepera-480-ml-pmg-atacadista.jpg', gtin: '7896025805798' },
  { id: 1504, name: 'AVELÃ SEM CASCA LERYC 1 KILO', category: 'Doces/Frutas', price: 114.46, image: 'https://www.marquesvendaspmg.shop/images/avela-sem-casca-leryc-1-kilo-pmg-atacadista.jpg', gtin: '7898960431131' },
  { id: 1505, name: 'BOMBOM OURO BRANCO LACTA 1 KILO', category: 'Doces/Frutas', price: 67.02, image: 'https://www.marquesvendaspmg.shop/images/bombom-ouro-branco-lacta-1-kilo-pmg-atacadista.jpg', gtin: '7896019602105' },
  { id: 1506, name: 'BOMBOM SONHO DE VALSA LACTA 1 KILO', category: 'Doces/Frutas', price: 67.02, image: 'https://www.marquesvendaspmg.shop/images/bombom-sonho-de-valsa-lacta-1-kilo-pmg-atacadista.jpg', gtin: '7896019602006' },
  { id: 1507, name: 'BRIGADEIRO COM REQUEIJÃO SANTA MARINA 1,350 KILO', category: 'Doces/Frutas', price: 43.84, image: 'https://www.marquesvendaspmg.shop/images/brigadeiro-com-requeijao-santa-marina-1350-kilo-pmg-atacadista.jpg', gtin: '7896355910650' },
  { id: 1508, name: 'BRIGADEIRO GRANDE MOÇA NESTLÉ 2,57 KILO', category: 'Doces/Frutas', price: 130.57, image: 'https://www.marquesvendaspmg.shop/images/brigadeiro-grande-moca-nestle-257-kilo-pmg-atacadista.jpg', gtin: '7891000004227' },
  { id: 1509, name: 'BRIGADEIRO PEQUENO MOÇA NESTLÉ 1,01 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/brigadeiro-pequeno-moca-nestle-101-kilo-pmg-atacadista.jpg', gtin: '7891000339398' },
  { id: 1510, name: 'CASTANHA DE CAJU TORRADA COM SAL BRASILSECO 1 KILO', category: 'Doces/Frutas', price: 91.81, image: 'https://www.marquesvendaspmg.shop/images/castanha-de-caju-torrada-com-sal-brasilseco-1-kilo-pmg-atacadista.jpg', gtin: '7898632340112' },
  { id: 1511, name: 'CASTANHA DE CAJU TORRADA COM SAL LERYC 1 KILO', category: 'Doces/Frutas', price: 75.82, image: 'https://www.marquesvendaspmg.shop/images/castanha-de-caju-torrada-com-sal-leryc-1-kilo-pmg-atacadista.jpg', gtin: '7898960431902' },
  { id: 1512, name: 'CASTANHA DO PARÁ QUEBRADA BRASILSECO 1 KILO', category: 'Doces/Frutas', price: 119.93, image: 'https://www.marquesvendaspmg.shop/images/castanha-do-para-brasilseco-1-kilo-pmg-atacadista.jpg', gtin: '7898632341201' },
  { id: 1513, name: 'CASTANHA DO PARÁ QUEBRADA LERYC 1 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/castanha-do-para-quebrada-leryc-1-kilo-pmg-atacadista.jpg', gtin: '7898972235543' },
  { id: 1514, name: 'CEBOLA CARAMELIZADA HOMEMADE 2 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/cebola-caramelizada-homemade-2-kilo-pmg-atacadista.jpg' },
  { id: 1515, name: 'CEREJA MARRASQUINO SEM TALO CEPÊRA 125 G', category: 'Doces/Frutas', price: 16.83, image: 'https://www.marquesvendaspmg.shop/images/cereja-marrasquino-sem-talo-cepera-125-g-pmg-atacadista.jpg', gtin: '7896025802384' },
  { id: 1516, name: 'CEREJA MARRASQUINO SEM TALO CURICO 1,8 KILO', category: 'Doces/Frutas', price: 118.61, image: 'https://www.marquesvendaspmg.shop/images/cereja-marrasquino-sem-talo-curico-18-kilo-pmg-atacadista.jpg', gtin: '7803911110010' },
  { id: 1517, name: 'CEREJA MARRASQUINO SEM TALO TOZZI 1,85 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/cereja-marrasquino-sem-talo-tozzi-22-kilo-pmg-atacadista.jpg', gtin: '7898909755786' },
  { id: 1518, name: 'CHOCOLATE AO LEITE MELKEN HARALD 2,1 KILO', category: 'Doces/Frutas', price: 180.37, image: 'https://www.marquesvendaspmg.shop/images/chocolate-ao-leite-melken-harald-21-kilo-pmg-atacadista.jpg', gtin: '7897077820999' },
  { id: 1519, name: 'CHOCOLATE AO LEITE NESTLÉ 2,1 KILO', category: 'Doces/Frutas', price: 161.91, image: 'https://www.marquesvendaspmg.shop/images/chocolate-ao-leite-nestle-21-kilo-pmg-atacadista.jpg', gtin: '7891000251805' },
  { id: 1520, name: 'CHOCOLATE BRANCO MELKEN HARALD 2,1 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-branco-melken-harald-21-kilo-pmg-atacadista.jpg', gtin: '7897077831506' },
  { id: 1521, name: 'CHOCOLATE COBERTURA GOTAS AO LEITE TOP HARALD 2,050 KILO', category: 'Doces/Frutas', price: 71.25, image: 'https://www.marquesvendaspmg.shop/images/chocolate-cobertura-gotas-ao-leite-top-harald-2050-kilo-pmg-atacadista.jpg', gtin: '7897077837263' },
  { id: 1522, name: 'CHOCOLATE COBERTURA GOTAS MEIO AMARGO 42% CACAU MELKEN HARALD 1,010 KILO', category: 'Doces/Frutas', price: 134.21, image: 'https://www.marquesvendaspmg.shop/images/chocolate-cobertura-gotas-meio-amargo-42-cacau-melken-harald-1010-kilo-pmg-atacadista.jpg', gtin: '7897077837911' },
  { id: 1523, name: 'CHOCOLATE EM PÓ 100% CACAU MELKEN HARALD 500 G', category: 'Doces/Frutas', price: 50.54, image: 'https://www.marquesvendaspmg.shop/images/chocolate-em-po-100-cacau-melken-harald-500-g-pmg-atacadista.jpg', gtin: '7897077825512' },
  { id: 1524, name: 'CHOCOLATE EM PÓ 33% CACAU DOCEIRO 1,05 KILO', category: 'Doces/Frutas', price: 39.10, image: 'https://www.marquesvendaspmg.shop/images/chocolate-em-po-33-cacau-doceiro-105-kilo-pmg-atacadista.jpg', gtin: '7896463405451' },
  { id: 1525, name: 'CHOCOLATE EM PÓ 33% CACAU MELKEN HARALD 1,010 KILO', category: 'Doces/Frutas', price: 46.38, image: 'https://www.marquesvendaspmg.shop/images/chocolate-em-po-33-cacau-melken-harald-1010-kilo-pmg-atacadista.jpg', gtin: '7897077838376' },
  { id: 1526, name: 'CHOCOLATE EM PÓ 50% CACAU ALIBRA 1 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-em-po-50-cacau-alibra-1-kilo-pmg-atacadista.jpg', gtin: '7898239261988' },
  { id: 1527, name: 'CHOCOLATE EM PÓ 50% CACAU DOCEIRO 1,05 KILO', category: 'Doces/Frutas', price: 50.90, image: 'https://www.marquesvendaspmg.shop/images/chocolate-em-po-50-cacau-doceiro-105-kilo-pmg-atacadista.jpg', gtin: '7896463405468' },
  { id: 1528, name: 'CHOCOLATE EM PÓ 50% CACAU DOIS FRADES NESTLÉ 1,01 KILO', category: 'Doces/Frutas', price: 84.51, image: 'https://www.marquesvendaspmg.shop/images/chocolate-em-po-50-cacau-dois-frades-nestle-101-kilo-pmg-atacadista.jpg', gtin: '7891000364512' },
  { id: 1529, name: 'CHOCOLATE EM PÓ 50% CACAU MELKEN HARALD 1,010 KILO', category: 'Doces/Frutas', price: 46.64, image: 'https://www.marquesvendaspmg.shop/images/chocolate-em-po-50-cacau-melken-harald-1010-kilo-pmg-atacadista.jpg', gtin: '7897077838383' },
  { id: 1530, name: 'CHOCOLATE EM PÓ 70% CACAU MELKEN HARALD 500 G', category: 'Doces/Frutas', price: 41.94, image: 'https://www.marquesvendaspmg.shop/images/chocolate-em-po-70-cacau-melken-harald-500-g-pmg-atacadista.jpg', gtin: '7897077837560' },
  { id: 1531, name: 'CHOCOLATE FORNEÁVEL AO LEITE CAMP 1,010 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-forneavel-ao-leite-camp-1010-kilo-pmg-atacadista.jpg', gtin: '7898027656484' },
  { id: 1532, name: 'CHOCOLATE FORNEÁVEL AO LEITE CONFEIPOP HARALD 1,010 KILO', category: 'Doces/Frutas', price: 27.23, image: 'https://www.marquesvendaspmg.shop/images/chocolate-forneavel-ao-leite-confeipop-1010-kilo-pmg-atacadista.jpg', gtin: '7897077837027' },
  { id: 1533, name: 'CHOCOLATE FORNEÁVEL AO LEITE CONFEITEIRO HARALD 1,010 KILO', category: 'Doces/Frutas', price: 38.02, image: 'https://www.marquesvendaspmg.shop/images/chocolate-forneavel-ao-leite-confeiteiro-harald-1010-kilo-pmg-atacadista.jpg', gtin: '7897077836952' },
  { id: 1534, name: 'CHOCOLATE FORNEÁVEL AO LEITE DOLCI SCALA 1,005 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-forneavel-ao-leite-dolci-scala-1005-kilo-pmg-atacadista.jpg', gtin: '7898039680705' },
  { id: 1535, name: 'CHOCOLATE FORNEÁVEL AO LEITE VABENE 1,010 KILO', category: 'Doces/Frutas', price: 38.38, image: 'https://www.marquesvendaspmg.shop/images/chocolate-forneavel-ao-leite-vabene-1010-kilo-pmg-atacadista.jpg', gtin: '7898046911441' },
  { id: 1536, name: 'CHOCOLATE FORNEÁVEL AVELÃ CAMP 1,010 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-forneavel-avela-camp-1010-kilo-pmg-atacadista.jpg', gtin: '7898027656491' },
  { id: 1537, name: 'CHOCOLATE FORNEÁVEL AVELÃ CONFEIPOP 1,010 KILO', category: 'Doces/Frutas', price: 27.89, image: 'https://www.marquesvendaspmg.shop/images/chocolate-forneavel-avela-confeipop-1010-kilo-pmg-atacadista.jpg', gtin: '7897077838123' },
  { id: 1538, name: 'CHOCOLATE FORNEÁVEL AVELÃ CONFEITEIRO HARALD 1,010 KILO', category: 'Doces/Frutas', price: 41.13, image: 'https://www.marquesvendaspmg.shop/images/chocolate-forneavel-avela-confeiteiro-harald-1010-kilo-pmg-atacadista.jpg', gtin: '7897077836969' },
  { id: 1539, name: 'CHOCOLATE FORNEÁVEL BRANCO CONFEIPOP HARALD 1,010 KILO', category: 'Doces/Frutas', price: 27.40, image: 'https://www.marquesvendaspmg.shop/images/chocolate-forneavel-branco-confeipop-1010-kilo-pmg-atacadista.jpg', gtin: '7897077838482' },
  { id: 1540, name: 'CHOCOLATE FORNEÁVEL BRANCO CONFEITEIRO HARALD 1,010 KILO', category: 'Doces/Frutas', price: 27.98, image: 'https://www.marquesvendaspmg.shop/images/chocolate-forneavel-branco-confeiteiro-harald-1010-kilo-pmg-atacadista.jpg', gtin: '7897077836945' },
  { id: 1541, name: 'CHOCOLATE FORNEÁVEL BRANCO DOCEIRO 1,005 KILO', category: 'Doces/Frutas', price: 28.46, image: 'https://www.marquesvendaspmg.shop/images/chocolate-forneavel-branco-doceiro-1005-kilo-pmg-atacadista.jpg', gtin: '7896463402092' },
  { id: 1542, name: 'CHOCOLATE FORNEÁVEL BRANCO VABENE 1,010 KILO', category: 'Doces/Frutas', price: 27.41, image: 'https://www.marquesvendaspmg.shop/images/chocolate-forneavel-branco-vabene-1010-kilo-pmg-atacadista.jpg', gtin: '7898046911458' },
  { id: 1543, name: 'CHOCOLATE FORNEÁVEL GRANDE AO LEITE CONFEITEIRO HARALD 2,010 KILO', category: 'Doces/Frutas', price: 58.68, image: 'https://www.marquesvendaspmg.shop/images/chocolate-forneavel-grande-ao-leite-confeiteiro-harald-2010-kilo-pmg-atacadista.jpg', gtin: '7897077838468' },
  { id: 1544, name: 'CHOCOLATE FORNEÁVEL GRANDE AO LEITE DOCEIRO 2,010 KILO', category: 'Doces/Frutas', price: 61.59, image: 'https://www.marquesvendaspmg.shop/images/chocolate-forneavel-grande-ao-leite-doceiro-2010-kilo-pmg-atacadista.jpg', gtin: '7896463402917' },
  { id: 1545, name: 'CHOCOLATE FORNEÁVEL GRANDE AVELÃ DOCEIRO 2,010 KILO', category: 'Doces/Frutas', price: 64.23, image: 'https://www.marquesvendaspmg.shop/images/chocolate-forneavel-grande-avela-doceiro-2010-kilo-pmg-atacadista.jpg', gtin: '7896463402931' },
  { id: 1546, name: 'CHOCOLATE GRANDE DISQUETI DORI 1,01 KILO', category: 'Doces/Frutas', price: 74.66, image: 'https://www.marquesvendaspmg.shop/images/chocolate-grande-disqueti-dori-101-kilo-pmg-atacadista.jpg', gtin: '7896058594560' },
  { id: 1547, name: 'CHOCOLATE GRANULADO CROCANTE CAMP 1,010 KILO', category: 'Doces/Frutas', price: 19.90, image: 'https://www.marquesvendaspmg.shop/images/chocolate-granulado-crocante-camp-1010-kilo-pmg-atacadista.jpg', gtin: '7898027658464' },
  { id: 1548, name: 'CHOCOLATE GRANULADO CROCANTE CONFEITEIRO HARALD 1,010 KILO', category: 'Doces/Frutas', price: 27.85, image: 'https://www.marquesvendaspmg.shop/images/chocolate-granulado-crocante-confeiteiro-harald-1010-kilo-pmg-atacadista.jpg', gtin: '7897077838406' },
  { id: 1549, name: 'CHOCOLATE GRANULADO MACIO CAMP 1,010 KILO', category: 'Doces/Frutas', price: 26.13, image: 'https://www.marquesvendaspmg.shop/images/chocolate-granulado-macio-camp-1010-kilo-pmg-atacadista.jpg', gtin: '7898027657948' },
  { id: 1550, name: 'CHOCOLATE GRANULADO MACIO CONFEITEIRO HARALD 1,010 KILO', category: 'Doces/Frutas', price: 28.34, image: 'https://www.marquesvendaspmg.shop/images/chocolate-granulado-macio-confeiteiro-harald-1010-kilo-pmg-atacadista.jpg', gtin: '7897077838413' },
  { id: 1551, name: 'CHOCOLATE INOVARE AO LEITE HARALD 2,1 KILO', category: 'Doces/Frutas', price: 91, image: 'https://www.marquesvendaspmg.shop/images/chocolate-inovare-ao-leite-harald-21-kilo-pmg-atacadista.jpg', gtin: '7897077831759' },
  { id: 1552, name: 'CHOCOLATE INOVARE BRANCO HARALD 2,1 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-inovare-branco-harald-21-kilo-pmg-atacadista.jpg', gtin: '7897077831711' },
  { id: 1553, name: 'CHOCOLATE INOVARE INTENSO MEIO AMARGO HARALD 2,1 KILO', category: 'Doces/Frutas', price: 98.14, image: 'https://www.marquesvendaspmg.shop/images/chocolate-inovare-intenso-meio-amargo-harald-21-kilo-pmg-atacadista.jpg', gtin: '7897077831742' },
  { id: 1554, name: 'CHOCOLATE M&M´S 850 G', category: 'Doces/Frutas', price: 81.91, image: 'https://www.marquesvendaspmg.shop/images/chocolate-mms-1-kilo-pmg-atacadista.jpg', gtin: '7896423438789' },
  { id: 1555, name: 'CHOCOLATE MEIO AMARGO MELKEN HARALD 2,1 KILO', category: 'Doces/Frutas', price: 189.17, image: 'https://www.marquesvendaspmg.shop/images/chocolate-meio-amargo-melken-harald-21-kilo-pmg-atacadista.jpg', gtin: '7897077831513' },
  { id: 1556, name: 'CHOCOLATE MEIO AMARGO NESTLÉ 2,1 KILO', category: 'Doces/Frutas', price: 162.29, image: 'https://www.marquesvendaspmg.shop/images/chocolate-meio-amargo-nestle-21-kilo-pmg-atacadista.jpg', gtin: '7891000251768' },
  { id: 1557, name: 'CHOCOLATE MINI DISQUETI DORI 500 G', category: 'Doces/Frutas', price: 45.69, image: 'https://www.marquesvendaspmg.shop/images/chocolate-mini-disqueti-dori-500-g-pmg-atacadista.jpg', gtin: '7896058505559' },
  { id: 1558, name: 'CHOCOLATE PEQUENO PASTA CREMOSA KIT KAT NESTLÉ 1,01 KILO', category: 'Doces/Frutas', price: 83.95, image: 'https://www.marquesvendaspmg.shop/images/chocolate-pequeno-pasta-cremosa-kit-kat-nestle-101-kilo-pmg-atacadista.jpg', gtin: '7891000304952' },
  { id: 1561, name: 'COBERTURA PARA SORVETE CARAMELO MARVI 1 KILO', category: 'Doces/Frutas', price: 20.31, image: 'https://www.marquesvendaspmg.shop/images/cobertura-para-sorvete-caramelo-marvi-1-kilo-pmg-atacadista.jpg', gtin: '7896068426981' },
  { id: 1562, name: 'COBERTURA PARA SORVETE CHOCOLATE MARVI 1,01 KILO', category: 'Doces/Frutas', price: 30.02, image: 'https://www.marquesvendaspmg.shop/images/cobertura-para-sorvete-chocolate-marvi-101-kilo-pmg-atacadista.jpg', gtin: '7896068426967' },
  { id: 1564, name: 'COBERTURA PARA SORVETE MORANGO MARVI 1 KILO', category: 'Doces/Frutas', price: 20.31, image: 'https://www.marquesvendaspmg.shop/images/cobertura-para-sorvete-morango-marvi-1-kilo-pmg-atacadista.jpg', gtin: '7896068426974' },
  { id: 1565, name: 'COBERTURA PARA SORVETE PEQUENA CARAMELO MARVI 190 G', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/cobertura-para-sorvete-pequena-caramelo-marvi-190-g-pmg-atacadista.jpg' },
  { id: 1566, name: 'COBERTURA PARA SORVETE PEQUENA CHOCOLATE MARVI 190 G', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/cobertura-para-sorvete-pequena-chocolate-marvi-190-g-pmg-atacadista.jpg' },
  { id: 1567, name: 'COCO RALADO ADOÇADO INDIANO 1 KILO', category: 'Doces/Frutas', price: 34.58, image: 'https://www.marquesvendaspmg.shop/images/coco-ralado-adocado-indiano-1-kilo-pmg-atacadista.jpg', gtin: '7898910048082' },
  { id: 1568, name: 'COCO RALADO ÚMIDO E ADOÇADO MAIS COCO 1 KILO', category: 'Doces/Frutas', price: 49.36, image: 'https://www.marquesvendaspmg.shop/images/coco-ralado-umido-e-adocado-mais-coco-1-kilo-pmg-atacadista.jpg', gtin: '7896004400563' },
  { id: 1569, name: 'COCO RALADO ÚMIDO E ADOÇADO SERGIPE 1 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coco-ralado-umido-e-adocado-sergipe-1-kilo-pmg-atacadista.jpg' },
  { id: 1570, name: 'CREME CONFEITEIRO ITAIQUARA 1 KILO', category: 'Doces/Frutas', price: 12.56, image: 'https://www.marquesvendaspmg.shop/images/creme-confeiteiro-itaiquara-1-kilo-pmg-atacadista.jpg', gtin: '7896545500357' },
  { id: 1571, name: 'CREME DE AVELÃ GRANDE COM CACAU FOOD SERVICE NUTELLA 3 KILO', category: 'Doces/Frutas', price: 222.56, image: 'https://www.marquesvendaspmg.shop/images/creme-de-avela-grande-com-cacau-food-service-nutella-3-kilo-pmg-atacadista.jpg', gtin: '7898024397267' },
  { id: 1572, name: 'CREME DE AVELÃ GRANDE COM CACAU NUTBELLO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/creme-de-avela-grande-com-cacau-nutbello-pmg-atacadista.jpg' },
  { id: 1573, name: 'CREME DE AVELÃ PEQUENO COM CACAU NUTBELLO 1,01 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/creme-de-avela-pequeno-com-cacau-nutbello-101-kilo-pmg-atacadista.jpg' },
  { id: 1574, name: 'CREME DE AVELÃ PEQUENO COM CACAU NUTELLA 650 G', category: 'Doces/Frutas', price: 49.20, image: 'https://www.marquesvendaspmg.shop/images/creme-de-avela-pequeno-com-cacau-nutella-650-g-pmg-atacadista.jpg', gtin: '7898024396529' },
  { id: 1575, name: 'CREME DE MORANGO RECHEIO ARTESANAL VABENE 1,01 KILO', category: 'Doces/Frutas', price: 41.97, image: 'https://www.marquesvendaspmg.shop/images/creme-de-morango-marrom-recheio-artesanal-vabene-101-kilo-pmg-atacadista.jpg', gtin: '7898046911427' },
  { id: 1576, name: 'CREME DE PISTACHE DOCEIRO 1,005 KILO', category: 'Doces/Frutas', price: 52.13, image: 'https://www.marquesvendaspmg.shop/images/creme-de-pistache-doceiro-1005-kilo-pmg-atacadista.jpg', gtin: '7896463405505' },
  { id: 1577, name: 'CREME DE PISTACHE VABENE 1,01 KILO', category: 'Doces/Frutas', price: 71.49, image: 'https://www.marquesvendaspmg.shop/images/creme-de-pistache-pequeno-vabene-101-kilo-pmg-atacadista.jpg', gtin: '7898046910345' },
  { id: 1578, name: 'CREME FORNEÁVEL DE AMENDOIM DADINHO 1 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/creme-forneavel-de-amendoim-dadinho-1-kilo-pmg-atacadista.jpg' },
  { id: 1579, name: 'DAMASCO TURCO LERYC 1 KILO', category: 'Doces/Frutas', price: 119.66, image: 'https://www.marquesvendaspmg.shop/images/damasco-leryc-1-kilo-pmg-atacadista.jpg', gtin: '7898960431056' },
  { id: 1580, name: 'DAMASCO TURCO BRASILSECO 1 KILO', category: 'Doces/Frutas', price: 113.26, image: 'https://www.marquesvendaspmg.shop/images/damasco-turco-brasilseco-1-kilo-pmg-atacadista.jpg', gtin: '7898632340136' },
  { id: 1581, name: 'DOCE DE LEITE DOCEIRO 1,001 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/doce-de-leite-doceiro-1001-kilo-pmg-atacadista.jpg' },
  { id: 1582, name: 'FAROFA DE AMENDOIM CROCANTE VABENE 1,05 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/farofa-de-amendoim-crocante-vabene-105-kilo-pmg-atacadista.jpg' },
  { id: 1583, name: 'FIGO EM CALDA TOZZI 400 G', category: 'Doces/Frutas', price: 13.26, image: 'https://www.marquesvendaspmg.shop/images/figo-em-calda-tozzi-400-g-pmg-atacadista.jpg', gtin: '7898909755014' },
  { id: 1584, name: 'FRUTAS CRISTALIZADAS BRASILSECO 1 KILO', category: 'Doces/Frutas', price: 21.99, image: 'https://www.marquesvendaspmg.shop/images/frutas-cristalizadas-brasilseco-1-kilo-pmg-atacadista.jpg', gtin: '7898632341317' },
  { id: 1585, name: 'GELATINA ABACAXI QUALIMAX 1 KILO', category: 'Doces/Frutas', price: 21.34, image: 'https://www.marquesvendaspmg.shop/images/gelatina-abacaxi-qualimax-1-kilo-pmg-atacadista.jpg', gtin: '7891122113104' },
  { id: 1586, name: 'GELATINA CEREJA QUALIMAX 1 KILO', category: 'Doces/Frutas', price: 21.34, image: 'https://www.marquesvendaspmg.shop/images/gelatina-cereja-qualimax-1-kilo-pmg-atacadista.jpg', gtin: '7891122113111' },
  { id: 1587, name: 'GELATINA FRAMBOESA QUALIMAX 1 KILO', category: 'Doces/Frutas', price: 21.34, image: 'https://www.marquesvendaspmg.shop/images/gelatina-framboesa-qualimax-1-kilo-pmg-atacadista.jpg', gtin: '7891122113128' },
  { id: 1588, name: 'GELATINA LIMÃO QUALIMAX 1 KILO', category: 'Doces/Frutas', price: 21.34, image: 'https://www.marquesvendaspmg.shop/images/gelatina-limao-qualimax-1-kilo-pmg-atacadista.jpg', gtin: '7891122113197' },
  { id: 1589, name: 'GELATINA MORANGO QUALIMAX 1 KILO', category: 'Doces/Frutas', price: 21.34, image: 'https://www.marquesvendaspmg.shop/images/gelatina-morango-qualimax-1-kilo-pmg-atacadista.jpg', gtin: '7891122113227' },
  { id: 1590, name: 'GELATINA PÊSSEGO QUALIMAX 1 KILO', category: 'Doces/Frutas', price: 21.34, image: 'https://www.marquesvendaspmg.shop/images/gelatina-pessego-qualimax-1-kilo-pmg-atacadista.jpg', gtin: '7891122113159' },
  { id: 1591, name: 'GELATINA SEM SABOR QUALIMAX 510 G', category: 'Doces/Frutas', price: 82.88, image: 'https://www.marquesvendaspmg.shop/images/gelatina-sem-sabor-qualimax-510-g-pmg-atacadista.jpg', gtin: '7891122123318' },
  { id: 1592, name: 'GELATINA UVA QUALIMAX 1 KILO', category: 'Doces/Frutas', price: 21.34, image: 'https://www.marquesvendaspmg.shop/images/gelatina-uva-qualimax-1-kilo-pmg-atacadista.jpg', gtin: '7891122113173' },
  { id: 1593, name: 'GELÉIA DE DAMASCO HOMEMADE 2 KILO', category: 'Doces/Frutas', price: 63.86, image: 'https://www.marquesvendaspmg.shop/images/geleia-de-damasco-homemade-2-kilo-pmg-atacadista.jpg', gtin: '7898002471484' },
  { id: 1594, name: 'GELÉIA DE FRUTAS VERMELHAS HOMEMADE 2 KILO', category: 'Doces/Frutas', price: 63.86, image: 'https://www.marquesvendaspmg.shop/images/geleia-de-frutas-vermelhas-homemade-2-kilo-pmg-atacadista.jpg', gtin: '7898002471774' },
  { id: 1595, name: 'GELÉIA DE MORANGO E ABACAXI SACHÊ HOMEMADE 15 G (CX 144 UN)', category: 'Doces/Frutas', price: 55.97, image: 'https://www.marquesvendaspmg.shop/images/geleia-de-morango-e-abacaxi-sache-homemade-15-g-cx-144-un-pmg-atacadista.jpg' },
  { id: 1596, name: 'GELÉIA DE MORANGO E GOIABA SACHÊ BOM SABOR / DEGUST 15 G (CX 144 UN)', category: 'Doces/Frutas', price: 75.59, image: 'https://www.marquesvendaspmg.shop/images/geleia-de-morango-e-goiaba-sache-bom-sabor-degust-15-g-cx-144-un-pmg-atacadista.jpg', gtin: '7896804600637' },
  { id: 1597, name: 'GELÉIA DE MORANGO E GOIABA SACHÊ HOMEMADE 15 G (CX 144 UN)', category: 'Doces/Frutas', price: 55.97, image: 'https://www.marquesvendaspmg.shop/images/geleia-de-morango-e-goiaba-sache-homemade-15-g-cx-144-un-pmg-atacadista.jpg' },
  { id: 1598, name: 'GELÉIA DE MORANGO E GOIABA SACHÊ ISIS 10 G (CX 144 UN)', category: 'Doces/Frutas', price: 38.75, image: 'https://www.marquesvendaspmg.shop/images/geleia-de-morango-e-goiaba-sache-isis-10-g-cx-144-un-pmg-atacadista.jpg', gtin: '17897365920810' },
  { id: 1599, name: 'GELÉIA DE MORANGO E UVA SACHÊ BOM SABOR 15 G (CX 144 UN)', category: 'Doces/Frutas', price: 75.59, image: 'https://www.marquesvendaspmg.shop/images/geleia-de-morango-e-uva-sache-bom-sabor-15-g-cx-144-un-pmg-atacadista.jpg', gtin: '7896804600507' },
  { id: 1600, name: 'GELÉIA DE MORANGO HOMEMADE 2 KILO', category: 'Doces/Frutas', price: 63.86, image: 'https://www.marquesvendaspmg.shop/images/geleia-de-morango-homemade-2-kilo-pmg-atacadista.jpg', gtin: '7898002471477' },
  { id: 1601, name: 'GELÉIA DE PIMENTA AGRIDOCE PREDILECTA 320 G', category: 'Doces/Frutas', price: 20.02, image: 'https://www.marquesvendaspmg.shop/images/geleia-de-pimenta-agridoce-predilecta-320-g-pmg-atacadista.jpg', gtin: '7896292360204' },
  { id: 1602, name: 'GELÉIA DE PIMENTA AGRIDOCE VAL 230 G', category: 'Doces/Frutas', price: 11.05, image: 'https://www.marquesvendaspmg.shop/images/geleia-de-pimenta-agridoce-val-230-g-pmg-atacadista.jpg', gtin: '7898045702002' },
  { id: 1603, name: 'GELÉIA DE PIMENTA GOURMET HOMEMADE 320 G', category: 'Doces/Frutas', price: 16.50, image: 'https://www.marquesvendaspmg.shop/images/geleia-de-pimenta-gourmet-homemade-320-g-pmg-atacadista.jpg', gtin: '7898002471033' },
  { id: 1604, name: 'GELÉIA DE PIMENTA HOMEMADE 2 KILO', category: 'Doces/Frutas', price: 55.25, image: 'https://www.marquesvendaspmg.shop/images/geleia-de-pimenta-homemade-2-kilo-pmg-atacadista.jpg', gtin: '7898002471507' },
  { id: 1605, name: 'GLICOSE YOKI 350 G', category: 'Doces/Frutas', price: 21.91, image: 'https://www.marquesvendaspmg.shop/images/glicose-yoki-350-g-pmg-atacadista.jpg', gtin: '7891095002498' },
  { id: 1606, name: 'GOIABADA BISNAGA RALSTON 1,01 KILO', category: 'Doces/Frutas', price: 18.55, image: 'https://www.marquesvendaspmg.shop/images/goiabada-bisnaga-ralston-101-kilo-pmg-atacadista.jpg', gtin: '7898904189845' },
  { id: 1607, name: 'GOIABADA BISNAGA VAL 1,01 KILO', category: 'Doces/Frutas', price: 17.57, image: 'https://www.marquesvendaspmg.shop/images/goiabada-bisnaga-val-101-kilo-pmg-atacadista.jpg', gtin: '7898045701838' },
  { id: 1609, name: 'GOIABADA PEÇA RALSTON 400 G', category: 'Doces/Frutas', price: 8.69, image: 'https://www.marquesvendaspmg.shop/images/goiabada-peca-ralston-400-g-pmg-atacadista.jpg', gtin: '7898904189012' },
  { id: 1610, name: 'GOIABADA PEÇA VAL 400 G', category: 'Doces/Frutas', price: 6.79, image: 'https://www.marquesvendaspmg.shop/images/goiabada-peca-val-400-g-pmg-atacadista.jpg', gtin: '7898045700206' },
  { id: 1612, name: 'GRANOLA TRADICIONAL BRASILSECO 1 KILO', category: 'Doces/Frutas', price: 21.99, image: 'https://www.marquesvendaspmg.shop/images/granola-tradicional-brasilseco-1-kilo-pmg-atacadista.jpg', gtin: '7898632341232' },
  { id: 1613, name: 'GRANOLA TRADICIONAL JP PEREIRA 1 KILO', category: 'Doces/Frutas', price: 23.85, image: 'https://www.marquesvendaspmg.shop/images/granola-tradicional-jp-pereira-1-kilo-pmg-atacadista.jpg', gtin: '7898379441141' },
  { id: 1614, name: 'LEITE DE COCO GRANDE MAIS COCO 1 L', category: 'Doces/Frutas', price: 27.52, image: 'https://www.marquesvendaspmg.shop/images/leite-de-coco-grande-mais-coco-1-l-pmg-atacadista.jpg', gtin: '7896004401782' },
  { id: 1615, name: 'LEITE DE COCO PEQUENO MAIS COCO 200 ML (CX 24 UN)', category: 'Doces/Frutas', price: 144.43, image: 'https://www.marquesvendaspmg.shop/images/leite-de-coco-pequeno-mais-coco-200-ml-cx-24-un-pmg-atacadista.jpg', gtin: '7896004401775' },
  { id: 1617, name: 'MEL ISIS 1 KILO', category: 'Doces/Frutas', price: 53.81, image: 'https://www.marquesvendaspmg.shop/images/mel-isis-1-kilo-pmg-atacadista.jpg', gtin: '7897365920202' },
  { id: 1618, name: 'MEL MÉDIO JP PEREIRA 500 G', category: 'Doces/Frutas', price: 25.69, image: 'https://www.marquesvendaspmg.shop/images/mel-jp-pereira-500-g-pmg-atacadista.jpg', gtin: '7898379442643' },
  { id: 1619, name: 'MEL MINAMEL 1 KILO', category: 'Doces/Frutas', price: 51.92, image: 'https://www.marquesvendaspmg.shop/images/mel-minamel-1-kilo-pmg-atacadista.jpg', gtin: '7896396001089' },
  { id: 1620, name: 'MEL PEQUENO ISIS 260 G', category: 'Doces/Frutas', price: 19.37, image: 'https://www.marquesvendaspmg.shop/images/mel-pequeno-isis-260-g-pmg-atacadista.jpg', gtin: '7897365905568' },
  { id: 1621, name: 'MEL MÉDIO MINAMEL 900 G', category: 'Doces/Frutas', price: 45.63, image: 'https://www.marquesvendaspmg.shop/images/mel-pequeno-minamel-900-g-pmg-atacadista.jpg', gtin: '7896396000037' },
  { id: 1622, name: 'MEL SACHÊ ISIS 15 G (CX 144 UN)', category: 'Doces/Frutas', price: 88.97, image: 'https://www.marquesvendaspmg.shop/images/mel-sache-isis-15-g-cx-144-un-pmg-atacadista.jpg', gtin: '17897365920131' },
  { id: 1623, name: 'MELADO DE CANA MINAMEL 500 G', category: 'Doces/Frutas', price: 13.19, image: 'https://www.marquesvendaspmg.shop/images/melado-de-cana-minamel-500-g-pmg-atacadista.jpg', gtin: '7896396030645' },
  { id: 1624, name: 'NOZES MARIPOSA LERYC 1 KILO', category: 'Doces/Frutas', price: 76.22, image: 'https://www.marquesvendaspmg.shop/images/nozes-mariposa-leryc-1-kilo-pmg-atacadista.jpg', gtin: '7898960431162' },
  { id: 1625, name: 'NOZES MARIPOSA SEM CASCA BRASILSECO 1 KILO', category: 'Doces/Frutas', price: 77.29, image: 'https://www.marquesvendaspmg.shop/images/nozes-mariposa-sem-casca-brasilseco-1-kilo-pmg-atacadista.jpg', gtin: '7898632340143' },
  { id: 1626, name: 'PAÇOQUINHA DE AMENDOIM QUADRADA DADINHO 20 G (CX 40 UN)', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/pacoquinha-de-amendoim-quadrada-dadinho-20-g-cx-40-un-pmg-atacadista.jpg', gtin: '7898530842374' },
  { id: 1629, name: 'RECHEIO E COBERTURA \'VERMELHO\' SABOR MORANGO VABENE 1,01 KILO', category: 'Doces/Frutas', price: 24.22, image: 'https://www.marquesvendaspmg.shop/images/recheio-e-cobertura-vermelho-sabor-morango-vabene-101-kilo-pmg-atacadista.jpg', gtin: '7898046911489' },
  { id: 1633, name: 'RECHEIO E COBERTURA SABOR CHOCOLATE MOÇA NESTLÉ 2,54 KILO', category: 'Doces/Frutas', price: 133.93, image: 'https://www.marquesvendaspmg.shop/images/recheio-e-cobertura-sabor-chocolate-moca-nestle-254-kilo-pmg-atacadista.jpg', gtin: '7891000004234' },
  { id: 1635, name: 'RECHEIO E COBERTURA SABOR LEITINHO DOCEIRO 1,005 KILO', category: 'Doces/Frutas', price: 40.28, image: 'https://www.marquesvendaspmg.shop/images/recheio-e-cobertura-sabor-leitinho-doceiro-1005-kilo-pmg-atacadista.jpg', gtin: '7896463406977' },
  { id: 1636, name: 'RECHEIO E COBERTURA SABOR LEITINHO MELKEN 1,010 KILO', category: 'Doces/Frutas', price: 38.32, image: 'https://www.marquesvendaspmg.shop/images/recheio-e-cobertura-sabor-leitinho-melken-1010-kilo-pmg-atacadista.jpg', gtin: '7897077836402' },
  { id: 1637, name: 'RECHEIO E COBERTURA SABOR LEITINHO VABENE 1,01 KILO', category: 'Doces/Frutas', price: 44.05, image: 'https://www.marquesvendaspmg.shop/images/recheio-e-cobertura-sabor-leitinho-vabene-101-kilo-pmg-atacadista.jpg', gtin: '7898046911410' },
  { id: 1638, name: 'RECHEIO E COBERTURA SABOR MORANGO DOCEIRO 1,005 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/recheio-e-cobertura-sabor-morango-doceiro-1005-kilo-pmg-atacadista.jpg' },
  { id: 1639, name: 'RECHEIO E COBERTURA SABOR OVOMALTINE 2,1 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/recheio-e-cobertura-sabor-ovomaltine-21-kilo-pmg-atacadista.jpg', gtin: '7898331014437' },
  { id: 1640, name: 'RECHEIO E COBERTURA SABOR OVOMALTINE 900 G', category: 'Doces/Frutas', price: 66.72, image: 'https://www.marquesvendaspmg.shop/images/recheio-e-cobertura-sabor-ovomaltine-900-g-pmg-atacadista.jpg', gtin: '7898331014468' },
  { id: 1641, name: 'UVA PASSA BRANCA LERYC 1 KILO', category: 'Doces/Frutas', price: 43.31, image: 'https://www.marquesvendaspmg.shop/images/uva-passa-branca-leryc-1-kilo-pmg-atacadista.jpg', gtin: '7898960431070' },
  { id: 1642, name: 'UVA PASSA BRANCA SEM SEMENTE BRASILSECO 1 KILO', category: 'Doces/Frutas', price: 46.37, image: 'https://www.marquesvendaspmg.shop/images/uva-passa-branca-sem-semente-brasilseco-1-kilo-pmg-atacadista.jpg', gtin: '7898632340150' },
  { id: 1643, name: 'UVA PASSA PRETA LERYC 1 KILO', category: 'Doces/Frutas', price: 25.98, image: 'https://www.marquesvendaspmg.shop/images/uva-passa-preta-leryc-1-kilo-pmg-atacadista.jpg', gtin: '7898960431087' },
  { id: 1644, name: 'UVA PASSA PRETA SEM SEMENTE BRASILSECO 1 KILO', category: 'Doces/Frutas', price: 25.98, image: 'https://www.marquesvendaspmg.shop/images/uva-passa-preta-sem-semente-brasilseco-1-kilo-pmg-atacadista.jpg', gtin: '7898632340167' },
  { id: 1645, name: 'XERÉM DE CAJU BRASILSECO 1 KILO', category: 'Doces/Frutas', price: 39.98, image: 'https://www.marquesvendaspmg.shop/images/xerem-de-caju-brasilseco-1-kilo-pmg-atacadista.jpg', gtin: '7898632341324' },
  { id: 1646, name: 'XERÉM DE CAJU LERYC 1 KILO', category: 'Doces/Frutas', price: 37.18, image: 'https://www.marquesvendaspmg.shop/images/xerem-de-caju-leryc-1-kilo-pmg-atacadista.jpg', gtin: '7898972235604' },
  { id: 1647, name: 'AJINOMOTO FOOD SERVICE 10 KILO', category: 'Farináceos', price: 270.13, image: 'https://www.marquesvendaspmg.shop/images/ajinomoto-food-service-10-kilo-pmg-atacadista.jpg', gtin: '7891132021017' },
  { id: 1648, name: 'AJINOMOTO PEQUENO 2 KILO', category: 'Farináceos', price: 75.49, image: 'https://www.marquesvendaspmg.shop/images/ajinomoto-pequeno-2-kilo-pmg-atacadista.jpg', gtin: '7891132020010' },
  { id: 1649, name: 'ALHO EM PÓ BRASILSECO 1 KILO', category: 'Farináceos', price: 21.53, image: 'https://www.marquesvendaspmg.shop/images/alho-em-po-brasilseco-1-kilo-pmg-atacadista.jpg', gtin: '7898632341386' },
  { id: 1650, name: 'AMACIANTE DE CARNE TECNUTRI 1,01 KILO', category: 'Farináceos', price: 9.73, image: 'https://www.marquesvendaspmg.shop/images/amaciante-de-carne-tecnutri-101-kilo-pmg-atacadista.jpg', gtin: '7898286805630' },
  { id: 1651, name: 'AMACIANTE DE CARNES COM TEMPERO KISABOR 1,01 KILO', category: 'Farináceos', price: 10.65, image: 'https://www.marquesvendaspmg.shop/images/amaciante-de-carnes-com-tempero-kisabor-101-kilo-pmg-atacadista.jpg', gtin: '7898937864788' },
  { id: 1652, name: 'AMACIANTE DE CARNES COM TEMPERO QUALIMAX 1,01 KILO', category: 'Farináceos', price: 22.74, image: 'https://www.marquesvendaspmg.shop/images/amaciante-de-carnes-com-tempero-qualimax-101-kilo-pmg-atacadista.jpg', gtin: '7891122115436' },
  { id: 1653, name: 'AMIDO DE MILHO MAIZENA 1,8 KILO', category: 'Farináceos', price: 50.86, image: 'https://www.marquesvendaspmg.shop/images/amido-de-milho-maizena-18-kilo-pmg-atacadista.jpg', gtin: '7891150064850' },
  { id: 1654, name: 'AMIDO DE MILHO PQ 1 KILO', category: 'Farináceos', price: 6.85, image: 'https://www.marquesvendaspmg.shop/images/amido-de-milho-pq-1-kilo-pmg-atacadista.jpg', gtin: '7896635503459' },
  { id: 1655, name: 'AMIDO DE MILHO TECNUTRI 1 KILO', category: 'Farináceos', price: 8.54, image: 'https://www.marquesvendaspmg.shop/images/amido-de-milho-tecnutri-1-kilo-pmg-atacadista.jpg', gtin: '7898286800017' },
  { id: 1656, name: 'AMIDO DE MILHO YOKI 1 KILO', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/amido-de-milho-yoki-1-kilo-pmg-atacadista.jpg' },
  { id: 1657, name: 'AVEIA EM FLOCOS QUALIMAX 170 G', category: 'Farináceos', price: 4.75, image: 'https://www.marquesvendaspmg.shop/images/aveia-em-flocos-qualimax-170-g-pmg-atacadista.jpg', gtin: '7891122124346' },
  { id: 1658, name: 'AVEIA EM FLOCOS YOKI 500 G', category: 'Farináceos', price: 12.31, image: 'https://www.marquesvendaspmg.shop/images/aveia-em-flocos-yoki-500-g-pmg-atacadista.jpg', gtin: '7891095100958' },
  { id: 1659, name: 'BICARBONATO DE SÓDIO BRASILSECO 1 KILO', category: 'Farináceos', price: 16.50, image: 'https://www.marquesvendaspmg.shop/images/bicarbonato-de-sodio-brasilseco-1-kilo-pmg-atacadista.jpg', gtin: '7898632340198' },
  { id: 1660, name: 'BICARBONATO DE SÓDIO DA TERRINHA 500 G', category: 'Farináceos', price: 9.30, image: 'https://www.marquesvendaspmg.shop/images/bicarbonato-de-sodio-da-terrinha-500-g-pmg-atacadista.jpg', gtin: '7896046581978' },
  { id: 1661, name: 'BICARBONATO DE SÓDIO PENINA 1 KILO', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/bicarbonato-de-sodio-penina-1-kilo-pmg-atacadista.jpg' },
  { id: 1662, name: 'CALDO DE BACON PENINA 1,05 KILO', category: 'Farináceos', price: 15.17, image: 'https://www.marquesvendaspmg.shop/images/caldo-de-bacon-penina-105-kilo-pmg-atacadista.jpg', gtin: '7897389302404' },
  { id: 1663, name: 'CALDO DE CARNE KISABOR 1,01 KILO', category: 'Farináceos', price: 12.59, image: 'https://www.marquesvendaspmg.shop/images/caldo-de-carne-kisabor-101-kilo-pmg-atacadista.jpg', gtin: '7898416529856' },
  { id: 1664, name: 'CALDO DE CARNE KNORR 1,01 KILO', category: 'Farináceos', price: 26.68, image: 'https://www.marquesvendaspmg.shop/images/caldo-de-carne-knorr-101-kilo-pmg-atacadista.jpg', gtin: '7891150087255' },
  { id: 1665, name: 'CALDO DE CARNE PENINA 1,05 KILO', category: 'Farináceos', price: 12.40, image: 'https://www.marquesvendaspmg.shop/images/caldo-de-carne-penina-105-kilo-pmg-atacadista.jpg', gtin: '7897389302022' },
  { id: 1666, name: 'CALDO DE CARNE QUALIMAX 1,01 KILO', category: 'Farináceos', price: 14.46, image: 'https://www.marquesvendaspmg.shop/images/caldo-de-carne-qualimax-101-kilo-pmg-atacadista.jpg', gtin: '7891122123479' },
  { id: 1667, name: 'CALDO DE CARNE SAZÓN AJINOMOTO 1,1 KILO', category: 'Farináceos', price: 20.60, image: 'https://www.marquesvendaspmg.shop/images/caldo-de-carne-sazon-ajinomoto-11-kilo-pmg-atacadista.jpg', gtin: '7891132005840' },
  { id: 1668, name: 'CALDO DE CARNE TECNUTRI 1,01 KILO', category: 'Farináceos', price: 10.08, image: 'https://www.marquesvendaspmg.shop/images/caldo-de-carne-tecnutri-101-kilo-pmg-atacadista.jpg', gtin: '7898286805746' },
  { id: 1669, name: 'CALDO DE GALINHA KISABOR 1,01 KILO', category: 'Farináceos', price: 12.59, image: 'https://www.marquesvendaspmg.shop/images/caldo-de-galinha-kisabor-101-kilo-pmg-atacadista.jpg', gtin: '7898416529849' },
  { id: 1670, name: 'CALDO DE GALINHA KNORR 1,01 KILO', category: 'Farináceos', price: 25.83, image: 'https://www.marquesvendaspmg.shop/images/caldo-de-galinha-knorr-101-kilo-pmg-atacadista.jpg', gtin: '7891150087248' },
  { id: 1671, name: 'CALDO DE GALINHA MAGGI 1,01 KILO', category: 'Farináceos', price: 14.34, image: 'https://www.marquesvendaspmg.shop/images/caldo-de-galinha-maggi-101-kilo-pmg-atacadista.jpg', gtin: '7891000120163' },
  { id: 1672, name: 'CALDO DE GALINHA PENINA 1,05 KILO', category: 'Farináceos', price: 12.40, image: 'https://www.marquesvendaspmg.shop/images/caldo-de-galinha-penina-105-kilo-pmg-atacadista.jpg', gtin: '7897389302053' },
  { id: 1673, name: 'CALDO DE GALINHA QUALIMAX 1,01 KILO', category: 'Farináceos', price: 14.46, image: 'https://www.marquesvendaspmg.shop/images/caldo-de-galinha-qualimax-101-kilo-pmg-atacadista.jpg', gtin: '7891122123486' },
  { id: 1674, name: 'CALDO DE GALINHA SAZÓN AJINOMOTO 1,1 KILO', category: 'Farináceos', price: 20.60, image: 'https://www.marquesvendaspmg.shop/images/caldo-de-galinha-sazon-ajinomoto-11-kilo-pmg-atacadista.jpg', gtin: '7891132005833' },
  { id: 1675, name: 'CALDO DE GALINHA TECNUTRI 1,01 KILO', category: 'Farináceos', price: 10.08, image: 'https://www.marquesvendaspmg.shop/images/caldo-de-galinha-tecnutri-101-kilo-pmg-atacadista.jpg', gtin: '7898286805739' },
  { id: 1676, name: 'CALDO DE LEGUMES QUALIMAX 1,01 KILO', category: 'Farináceos', price: 14.46, image: 'https://www.marquesvendaspmg.shop/images/caldo-de-legumes-qualimax-101-kilo-pmg-atacadista.jpg', gtin: '7891122115559' },
  { id: 1677, name: 'CALDO DE LEGUMES SAZÓN AJINOMOTO 1,1 KILO', category: 'Farináceos', price: 20.60, image: 'https://www.marquesvendaspmg.shop/images/caldo-de-legumes-sazon-ajinomoto-11-kilo-pmg-atacadista.jpg', gtin: '7891132005857' },
  { id: 1678, name: 'CALDO DELICIAS DO MAR KNORR 1,01 KILO', category: 'Farináceos', price: 23.47, image: 'https://www.marquesvendaspmg.shop/images/caldo-delicias-do-mar-knorr-101-kilo-pmg-atacadista.jpg', gtin: '7891150087262' },
  { id: 1679, name: 'CALDO PARA FRUTOS DO MAR SAZÓN AJINOMOTO 1,1 KILO', category: 'Farináceos', price: 23.07, image: 'https://www.marquesvendaspmg.shop/images/caldo-para-frutos-do-mar-sazon-ajinomoto-11-kilo-pmg-atacadista.jpg', gtin: '7891132010158' },
  { id: 1680, name: 'CANELA EM PÓ COM AÇÚCAR PENINA 500 G', category: 'Farináceos', price: 20.52, image: 'https://www.marquesvendaspmg.shop/images/canela-em-po-com-acucar-penina-500-g-pmg-atacadista.jpg', gtin: '7897389300158' },
  { id: 1681, name: 'CANELA EM PÓ JAVA PENINA 500 G', category: 'Farináceos', price: 29.42, image: 'https://www.marquesvendaspmg.shop/images/canela-em-po-java-penina-500-g-pmg-atacadista.jpg', gtin: '7897389300202' },
  { id: 1682, name: 'CANJICA DE MILHO CRISTAL DA TERRINHA 500 G', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/canjica-de-milho-cristal-da-terrinha-500-g-pmg-atacadista.jpg' },
  { id: 1683, name: 'CANJICA DE MILHO CRISTAL YOKI 400 G', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/canjica-de-milho-cristal-yoki-400-g-pmg-atacadista.jpg', gtin: '7891095911264' },
  { id: 1684, name: 'CEBOLA EM PÓ BRASILSECO 1KILO', category: 'Farináceos', price: 35.88, image: 'https://www.marquesvendaspmg.shop/images/cebola-em-po-brasilseco-1kilo-pmg-atacadista.jpg', gtin: '7898632341546' },
  { id: 1685, name: 'CHIMICHURRI BRASILSECO 1 KILO', category: 'Farináceos', price: 40.18, image: 'https://www.marquesvendaspmg.shop/images/chimichurri-brasilseco-1-kilo-pmg-atacadista.jpg', gtin: '7898632342147' },
  { id: 1686, name: 'CHIMICHURRI OISHII 200 G', category: 'Farináceos', price: 13.43, image: 'https://www.marquesvendaspmg.shop/images/chimichurri-oishii-200-g-pmg-atacadista.jpg', gtin: '7898714350398' },
  { id: 1687, name: 'CHIMICHURRI PENINA 200 G', category: 'Farináceos', price: 16.87, image: 'https://www.marquesvendaspmg.shop/images/chimichurri-penina-200-g-pmg-atacadista.jpg', gtin: '7897389305634' },
  { id: 1688, name: 'CHIMICHURRI ZAZO 1 KILO', category: 'Farináceos', price: 38.75, image: 'https://www.marquesvendaspmg.shop/images/chimichurri-zazo-1-kilo-pmg-atacadista.jpg', gtin: '7898713232503' },
  { id: 1689, name: 'COLORÍFICO BRASILSECO 1 KILO', category: 'Farináceos', price: 12.34, image: 'https://www.marquesvendaspmg.shop/images/colorifico-brasilseco-1-kilo-pmg-atacadista.jpg', gtin: '7898632340044' },
  { id: 1690, name: 'COLORÍFICO KISABOR 1,01 KILO', category: 'Farináceos', price: 11.61, image: 'https://www.marquesvendaspmg.shop/images/colorifico-kisabor-101-kilo-pmg-atacadista.jpg', gtin: '7898416529528' },
  { id: 1691, name: 'COLORÍFICO KITANO 800 G', category: 'Farináceos', price: 12.13, image: 'https://www.marquesvendaspmg.shop/images/colorifico-kitano-800-g-pmg-atacadista.jpg', gtin: '7891095911387' },
  { id: 1692, name: 'COLORÍFICO PENINA 1 KILO', category: 'Farináceos', price: 30, image: 'https://www.marquesvendaspmg.shop/images/colorifico-penina-1-kilo-pmg-atacadista.jpg', gtin: '7897389300257' },
  { id: 1693, name: 'COMINHO PENINA 1,05 KILO', category: 'Farináceos', price: 26.63, image: 'https://www.marquesvendaspmg.shop/images/cominho-penina-105-kilo-pmg-atacadista.jpg', gtin: '7897389301865' },
  { id: 1694, name: 'COUSCOUS GRANORO 1 KILO', category: 'Farináceos', price: 43.11, image: 'https://www.marquesvendaspmg.shop/images/couscous-granoro-1-kilo-pmg-atacadista.jpg', gtin: '8007290841698' },
  { id: 1696, name: 'CREME DE CEBOLA FOOD SERVICE AJINOMOTO 1 KILO', category: 'Farináceos', price: 43.65, image: 'https://www.marquesvendaspmg.shop/images/creme-de-cebola-food-service-ajinomoto-1-kilo-pmg-atacadista.jpg', gtin: '7891132001651' },
  { id: 1697, name: 'CREME DE CEBOLA PENINA 1 KILO', category: 'Farináceos', price: 26.05, image: 'https://www.marquesvendaspmg.shop/images/creme-de-cebola-penina-1-kilo-pmg-atacadista.jpg', gtin: '7897389309892' },
  { id: 1698, name: 'CREME DE CEBOLA QUALIMAX 1,01 KILO', category: 'Farináceos', price: 36.62, image: 'https://www.marquesvendaspmg.shop/images/creme-de-cebola-qualimax-101-kilo-pmg-atacadista.jpg', gtin: '7891122115566' },
  { id: 1699, name: 'CÚRCUMA AÇAFRÃO BRASILSECO 1 KILO', category: 'Farináceos', price: 23.68, image: 'https://www.marquesvendaspmg.shop/images/curcuma-acafrao-brasilseco-1-kilo-pmg-atacadista.jpg', gtin: '7898632340181' },
  { id: 1700, name: 'FARINHA DE MANDIOCA CRUA FINA DA TERRINHA 1 KILO', category: 'Farináceos', price: 9.80, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-mandioca-crua-fina-da-terrinha-1-kilo-pmg-atacadista.jpg', gtin: '7896046583316' },
  { id: 1701, name: 'FARINHA DE MANDIOCA CRUA FINA YOKI 4 KILO', category: 'Farináceos', price: 36.10, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-mandioca-crua-fina-yoki-4-kilo-pmg-atacadista.jpg', gtin: '7891095911097' },
  { id: 1702, name: 'FARINHA DE MANDIOCA CRUA GROSSA DA TERRINHA 1 KILO', category: 'Farináceos', price: 9.97, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-mandioca-crua-grossa-da-terrinha-1-kilo-pmg-atacadista.jpg', gtin: '7896046583323' },
  { id: 1703, name: 'FARINHA DE MANDIOCA CRUA GROSSA PQ 3 KILO', category: 'Farináceos', price: 30.42, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-mandioca-crua-grossa-pq-3-kilo-pmg-atacadista.jpg', gtin: '7896635500748' },
  { id: 1704, name: 'FARINHA DE MANDIOCA CRUA GROSSA YOKI 1 KILO', category: 'Farináceos', price: 17.40, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-mandioca-crua-grossa-yoki-1-kilo-pmg-atacadista.jpg', gtin: '7891095008421' },
  { id: 1705, name: 'FARINHA DE MANDIOCA FLOCADA BIJU YOKI 500 G', category: 'Farináceos', price: 15, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-mandioca-flocada-biju-yoki-500-g-pmg-atacadista.jpg', gtin: '7891095300303' },
  { id: 1706, name: 'FARINHA DE MANDIOCA TORRADA DA TERRINHA 500 G', category: 'Farináceos', price: 5.81, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-mandioca-torrada-da-terrinha-500-g-pmg-atacadista.jpg', gtin: '7896046582135' },
  { id: 1707, name: 'FARINHA DE MANDIOCA TORRADA YOKI 4 KILO', category: 'Farináceos', price: 52.31, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-mandioca-torrada-yoki-4-kilo-pmg-atacadista.jpg', gtin: '7896635500786' },
  { id: 1708, name: 'FARINHA DE MILHO DA TERRINHA 500 G', category: 'Farináceos', price: 7.10, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-milho-da-terrinha-500-g-pmg-atacadista.jpg', gtin: '7898960982848' },
  { id: 1709, name: 'FARINHA DE MILHO PQ 2 KILO', category: 'Farináceos', price: 17.65, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-milho-pq-2-kilo-pmg-atacadista.jpg', gtin: '7896635500816' },
  { id: 1710, name: 'FARINHA DE MILHO YOKI 2 KILO', category: 'Farináceos', price: 29.56, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-milho-yoki-2-kilo-pmg-atacadista.jpg', gtin: '7891095217397' },
  { id: 1711, name: 'FARINHA DE ROSCA DA TERRINHA 500 G', category: 'Farináceos', price: 7.46, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-rosca-da-terrinha-500-g-pmg-atacadista.jpg', gtin: '7896046582104' },
  { id: 1712, name: 'FARINHA DE ROSCA PQ 5 KILO', category: 'Farináceos', price: 52.38, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-rosca-pq-5-kilo-pmg-atacadista.jpg', gtin: '7896635500878' },
  { id: 1713, name: 'FARINHA DE ROSCA YOKI 4 KILO', category: 'Farináceos', price: 72.22, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-rosca-yoki-4-kilo-pmg-atacadista.jpg', gtin: '7891095911134' },
  { id: 1714, name: 'FARINHA DE TRIGO ESPECIAL 101 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 97.72, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-especial-101-5-kilo-fdo-25-kilo-pmg-atacadista.jpg', gtin: '7896228404187' },
  { id: 1715, name: 'FARINHA DE TRIGO FLOCADA PANKO KARUI 1 KILO', category: 'Farináceos', price: 15.07, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-flocada-panko-karui-1-kilo-pmg-atacadista.jpg', gtin: '7898270969690' },
  { id: 1716, name: 'FARINHA DE TRIGO FLOCADA PANKO ORQUIDEA 1 KILO', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-flocada-panko-orquidea-1-kilo-pmg-atacadista.jpg' },
  { id: 1717, name: 'FARINHA DE TRIGO FLOCADA PANKO QUALIMAX 1 KILO', category: 'Farináceos', price: 34.52, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-flocada-panko-qualimax-1-kilo-pmg-atacadista.jpg', gtin: '7891122116174' },
  { id: 1718, name: 'FARINHA DE TRIGO FLOCADA PANKO ZAFRÁN 1,01 KILO', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-flocada-panko-zafran-101-kilo-pmg-atacadista.jpg', gtin: '7898615171009' },
  { id: 1719, name: 'FARINHA DE TRIGO LONGA FERMENTAÇÃO PIZZA ANACONDA 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 125.75, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-longa-fermentacao-pizza-anaconda-5-kilo-fdo-25-kilo-pmg-atacadista.jpg', gtin: '7896419428053' },
  { id: 1720, name: 'FARINHA DE TRIGO LONGA FERMENTAÇÃO PIZZA SUPREMA BUNGE 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 107.38, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-longa-fermentacao-pizza-suprema-bunge-5-kilo-fdo-25-kilo-pmg-atacadista.jpg', gtin: '7891080007767' },
  { id: 1721, name: 'FARINHA DE TRIGO PASTEL PREMIUM 101 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 116.11, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pastel-101-5-kilo-fdo-25-kilo-pmg-atacadista.jpg', gtin: '7896228406112' },
  { id: 1722, name: 'FARINHA DE TRIGO PASTEL ANACONDA 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pastel-anaconda-5-kilo-fdo-25-kilo-pmg-atacadista.jpg', gtin: '7896419423058' },
  { id: 1723, name: 'FARINHA DE TRIGO PASTEL BUQUÊ 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 106.44, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pastel-buque-5-kilo-fdo-25-kilo-pmg-atacadista.jpg', gtin: '7896115415364' },
  { id: 1724, name: 'FARINHA DE TRIGO PASTEL COAMO 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pastel-coamo-5-kilo-fdo-25-kilo-pmg-atacadista.jpg' },
  { id: 1725, name: 'FARINHA DE TRIGO PASTEL DONA BENTA 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 102.83, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pastel-dona-benta-5-kilo-fdo-25-kilo-pmg-atacadista.jpg', gtin: '7896005212721' },
  { id: 1726, name: 'FARINHA DE TRIGO PASTEL MARIA INÊS 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pastel-maria-ines-5-kilo-fdo-25-kilo-pmg-atacadista.jpg', gtin: '7896315401143' },
  { id: 1727, name: 'FARINHA DE TRIGO PASTEL MIRELLA 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 105.23, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pastel-mirella-5-kilo-fdo-25-kilo-pmg-atacadista.jpg', gtin: '7896593402948' },
  { id: 1728, name: 'FARINHA DE TRIGO PASTEL NITA 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 109.01, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pastel-nita-5-kilo-fdo-25-kilo-pmg-atacadista.jpg', gtin: '7898234850767' },
  { id: 1729, name: 'FARINHA DE TRIGO PASTEL ROSA BRANCA 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 104.29, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pastel-rosa-branca-5-kilo-fdo-25-kilo-pmg-atacadista.jpg', gtin: '7892020220628' },
  { id: 1730, name: 'FARINHA DE TRIGO PASTEL SUPREMA BUNGE 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 109.69, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pastel-suprema-bunge-5-kilo-fdo-25-kilo-pmg-atacadista.jpg', gtin: '7891080013423' },
  { id: 1731, name: 'FARINHA DE TRIGO PASTEL VENTURELLI 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 138.24, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pastel-venturelli-5-kilo-fdo-25-kilo-pmg-atacadista.jpg', gtin: '7896534404291' },
  { id: 1732, name: 'FARINHA DE TRIGO PEQUENA ALMA ITALIANA VENTURELLI 1 KILO (FDO 10 KILO)', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pequena-alma-italiana-venturelli-1-kilo-fdo-10-kilo-pmg-atacadista.jpg', gtin: '7896534405236' },
  { id: 1733, name: 'FARINHA DE TRIGO PEQUENA INTEGRAL ANACONDA 1 KILO (FDO 10 KILO)', category: 'Farináceos', price: 56.71, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pequena-integral-anaconda-1-kilo-fdo-10-kilo-pmg-atacadista.jpg', gtin: '7896419438014' },
  { id: 1734, name: 'FARINHA DE TRIGO PEQUENA INTEGRAL COAMO 1 KILO (FDO 10 KILO)', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pequena-integral-coamo-1-kilo-fdo-10-kilo-pmg-atacadista.jpg' },
  { id: 1735, name: 'FARINHA DE TRIGO PEQUENA PREMIUM ANACONDA 1 KILO (FDO 10 KILO)', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pequena-premium-anaconda-1-kilo-fdo-10-kilo-pmg-atacadista.jpg', gtin: '7896419422013' },
  { id: 1736, name: 'FARINHA DE TRIGO PEQUENA RESERVA ESPECIAL DONA BENTA 1 KILO (FDO 10 KILO)', category: 'Farináceos', price: 64.17, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pequena-reserva-especial-dona-benta-1-kilo-fdo-10-kilo-pmg-atacadista.jpg', gtin: '7896005212905' },
  { id: 1737, name: 'FARINHA DE TRIGO PEQUENA SEMOLINA TIPO 1 VENTURELLI 1 KILO (FDO 10 KILO)', category: 'Farináceos', price: 94.87, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pequena-semolina-tipo-1-venturelli-1-kilo-fdo-10-kilo-pmg-atacadista.jpg', gtin: '7896534400675' },
  { id: 1738, name: 'FARINHA DE TRIGO PEQUENA TIPO 1 ANACONDA 1 KILO (FDO 10 KILO)', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pequena-tipo-1-anaconda-1-kilo-fdo-10-kilo-pmg-atacadista.jpg', gtin: '7896419431015' },
  { id: 1739, name: 'FARINHA DE TRIGO PEQUENA TIPO 1 BUQUÊ 1 KILO (FDO 10 KILO)', category: 'Farináceos', price: 35.32, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pequena-tipo-1-buque-1-kilo-fdo-10-kilo-pmg-atacadista.jpg', gtin: '7896115400063' },
  { id: 1740, name: 'FARINHA DE TRIGO PEQUENA TIPO 1 DONA BENTA 1 KILO (FDO 10 KILO)', category: 'Farináceos', price: 44.61, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pequena-tipo-1-dona-benta-1-kilo-fdo-10-kilo-pmg-atacadista.jpg', gtin: '7896005202074' },
  { id: 1741, name: 'FARINHA DE TRIGO PEQUENA TIPO 1 GLOBO 1 KILO (FDO 10 KILO)', category: 'Farináceos', price: 35.66, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pequena-tipo-1-globo-1-kilo-fdo-10-kilo-pmg-atacadista.jpg', gtin: '7896534400323' },
  { id: 1742, name: 'FARINHA DE TRIGO PEQUENA TIPO 1 NITA 1 KILO (FDO 10 KILO)', category: 'Farináceos', price: 47.30, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pequena-tipo-1-nita-1-kilo-fdo-10-kilo-pmg-atacadista.jpg', gtin: '7898234850019' },
  { id: 1743, name: 'FARINHA DE TRIGO PEQUENA TIPO 1 ROSA BRANCA 1 KILO (FDO 10 KILO)', category: 'Farináceos', price: 40.09, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pequena-tipo-1-rosa-branca-1-kilo-fdo-10-kilo-pmg-atacadista.jpg', gtin: '7892020200200' },
  { id: 1744, name: 'FARINHA DE TRIGO PEQUENA TIPO 1 SOL 1 KILO (FDO 10 KILO)', category: 'Farináceos', price: 40.53, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pequena-tipo-1-sol-1-kilo-fdo-10-kilo-pmg-atacadista.jpg', gtin: '7896005213698' },
  { id: 1745, name: 'FARINHA DE TRIGO PIZZA PREMIUM 101 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 93.13, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pizza-101-5-kilo-fdo-25-kilo-pmg-atacadista.jpg', gtin: '7896228409113' },
  { id: 1746, name: 'FARINHA DE TRIGO PIZZA ANACONDA 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 102.90, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pizza-anaconda-5-kilo-fdo-25-kilo-pmg-atacadista.jpg', gtin: '7896419427056' },
  { id: 1747, name: 'FARINHA DE TRIGO PIZZA BUQUÊ 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 81.64, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pizza-buque-5-kilo-fdo-25-kilo-pmg-atacadista.jpg', gtin: '7896115415494' },
  { id: 1748, name: 'FARINHA DE TRIGO PIZZA DONA BENTA 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 87.77, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pizza-dona-benta-5-kilo-fdo-25-kilo-pmg-atacadista.jpg', gtin: '7896005212714' },
  { id: 1749, name: 'FARINHA DE TRIGO PIZZA MARIA INÊS 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pizza-maria-ines-5-kilo-fdo-25-kilo-pmg-atacadista.jpg', gtin: '7896315401150' },
  { id: 1750, name: 'FARINHA DE TRIGO PIZZA MIRELLA 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 88.90, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pizza-mirella-5-kilo-fdo-25-kilo-pmg-atacadista.jpg', gtin: '7896593402887' },
  { id: 1751, name: 'FARINHA DE TRIGO PIZZA NITA 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 84.48, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pizza-nita-5-kilo-fdo-25-kilo-pmg-atacadista.jpg', gtin: '7898234850774' },
  { id: 1752, name: 'FARINHA DE TRIGO PIZZA ROSA BRANCA 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 89.65, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pizza-rosa-branca-5-kilo-fdo-25-kilo-pmg-atacadista.jpg', gtin: '7892020220529' },
  { id: 1753, name: 'FARINHA DE TRIGO PIZZA SUPREMA BUNGE 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 89.46, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pizza-suprema-bunge-5-kilo-fdo-25-kilo-pmg-atacadista.jpg', gtin: '7891080106026' },
  { id: 1754, name: 'FARINHA DE TRIGO PIZZA VENTURELLI 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 91.44, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pizza-venturelli-5-kilo-fdo-25-kilo-pmg-atacadista.jpg', gtin: '7896534404284' },
  { id: 1755, name: 'FARINHA DE TRIGO PREMIUM 101 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 113.69, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-premium-101-5-kilo-fdo-25-kilo-pmg-atacadista.jpg', gtin: '7896228402114' },
  { id: 1756, name: 'FARINHA DE TRIGO PREMIUM ANACONDA 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-premium-anaconda-5-kilo-fdo-25-kilo-pmg-atacadista.jpg', gtin: '7896419422051' },
  { id: 1757, name: 'FARINHA DE TRIGO PREMIUM ROSA BRANCA 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 101.24, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-premium-rosa-branca-5-kilo-fdo-25-kilo-pmg-atacadista.jpg', gtin: '7892020200620' },
  { id: 1758, name: 'FARINHA DE TRIGO SALGADOS ROSA BRANCA 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 81.80, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-salgados-rosa-branca-5-kilo-fdo-25-kilo-pmg-atacadista.jpg', gtin: '7892020001180' },
  { id: 1759, name: 'FARINHA DE TRIGO SUPER PREMIUM COAMO 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-super-premium-coamo-5-kilo-fdo-25-kilo-pmg-atacadista.jpg' },
  { id: 1760, name: 'FARINHA DE TRIGO TIPO 1 ANACONDA 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 116.05, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-tipo-1-anaconda-5-kilo-fdo-25-kilo-pmg-atacadista.jpg', gtin: '7896419431053' },
  { id: 1761, name: 'FARINHA DE TRIGO TIPO 1 BUQUÊ 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 81.04, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-tipo-1-buque-5-kilo-fdo-25-kilo-pmg-atacadista.jpg', gtin: '7896115400070' },
  { id: 1762, name: 'FARINHA DE TRIGO TIPO 1 DONA BENTA 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 97.68, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-tipo-1-dona-benta-5-kilo-fdo-25-kilo-pmg-atacadista.jpg', gtin: '7896005275832' },
  { id: 1763, name: 'FARINHA DE TRIGO TIPO 1 FARINA 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 86.44, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-tipo-1-farina-5-kilo-fdo-25-kilo-pmg-atacadista.jpg', gtin: '7891080007842' },
  { id: 1764, name: 'FARINHA DE TRIGO TIPO 1 GLOBO 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 86.60, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-tipo-1-globo-5-kilo-fdo-25-kilo-pmg-atacadista.jpg', gtin: '7896534400033' },
  { id: 1765, name: 'FARINHA DE TRIGO TIPO 1 NITA 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 104.02, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-tipo-1-nita-5-kilo-fdo-25-kilo-pmg-atacadista.jpg', gtin: '7898234850101' },
  { id: 1766, name: 'FARINHA DE TRIGO TIPO 1 ROSA BRANCA 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 92.94, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-tipo-1-rosa-branca-5-kilo-fdo-25-kilo-pmg-atacadista.jpg', gtin: '7892020200156' },
  { id: 1767, name: 'FARINHA DE TRIGO TIPO 1 SOL 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 92.13, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-tipo-1-sol-5-kilo-fdo-25-kilo-pmg-atacadista.jpg', gtin: '7896005213711' },
  { id: 1768, name: 'FARINHA DE TRIGO TIPO 1 VENTURELLI 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 146.30, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-tipo-1-venturelli-5-kilo-fdo-25-kilo-pmg-atacadista.jpg', gtin: '7896534401122' },
  { id: 1769, name: 'FAROFA DE MANDIOCA TEMPERADA DA TERRINHA 400 G', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/farofa-de-mandioca-temperada-da-terrinha-400-g-pmg-atacadista.jpg', gtin: '7898960982213' },
  { id: 1770, name: 'FAROFA DE MANDIOCA TEMPERADA KISABOR 400 G', category: 'Farináceos', price: 6.06, image: 'https://www.marquesvendaspmg.shop/images/farofa-de-mandioca-temperada-kisabor-400-g-pmg-atacadista.jpg', gtin: '7898416527548' },
  { id: 1771, name: 'FAROFA DE MANDIOCA TEMPERADA TRADICIONAL YOKI 400 G', category: 'Farináceos', price: 7.38, image: 'https://www.marquesvendaspmg.shop/images/farofa-de-mandioca-temperada-tradicional-yoki-400-g-pmg-atacadista.jpg', gtin: '7891095911486' },
  { id: 1772, name: 'FERMENTO BIOLÓGICO FRESCO FLEISCHMANN 500 G', category: 'Farináceos', price: 13.71, image: 'https://www.marquesvendaspmg.shop/images/fermento-biologico-fresco-fleischmann-500-g-pmg-atacadista.jpg', gtin: '7898409952159' },
  { id: 1773, name: 'FERMENTO BIOLÓGICO FRESCO ITAIQUARA 500 G', category: 'Farináceos', price: 10.94, image: 'https://www.marquesvendaspmg.shop/images/fermento-biologico-fresco-itaiquara-500-g-pmg-atacadista.jpg', gtin: '7896545500012' },
  { id: 1774, name: 'FERMENTO EM PÓ QUÍMICO TRADICIONAL DONA BENTA 100 G', category: 'Farináceos', price: 3.83, image: 'https://www.marquesvendaspmg.shop/images/fermento-em-po-quimico-tradicional-dona-benta-100-g-pmg-atacadista.jpg', gtin: '7896005279489' },
  { id: 1775, name: 'FERMENTO EM PÓ QUÍMICO TRADICIONAL ROYAL 100 G', category: 'Farináceos', price: 4.26, image: 'https://www.marquesvendaspmg.shop/images/fermento-em-po-quimico-tradicional-royal-100-g-pmg-atacadista.jpg', gtin: '7622300119621' },
  { id: 1776, name: 'FERMENTO SECO BIOLÓGICO MASSA SALGADA FLEISCHMANN 500 G', category: 'Farináceos', price: 30.34, image: 'https://www.marquesvendaspmg.shop/images/fermento-seco-biologico-massa-salgada-fleischmann-500-g-pmg-atacadista.jpg', gtin: '7898409955020' },
  { id: 1777, name: 'FERMENTO SECO BIOLÓGICO MASSA SALGADA ITAIQUARA 500 G', category: 'Farináceos', price: 23.32, image: 'https://www.marquesvendaspmg.shop/images/fermento-seco-biologico-massa-salgada-itaiquara-500-g-pmg-atacadista.jpg', gtin: '7896545502368' },
  { id: 1778, name: 'FLOCOS DE MILHO CUSCUZ DA TERRINHA 500 G', category: 'Farináceos', price: 3.77, image: 'https://www.marquesvendaspmg.shop/images/flocos-de-milho-cuscuz-da-terrinha-500-g-pmg-atacadista.jpg', gtin: '7898693230094' },
  { id: 1779, name: 'FOLHA DE LOURO BRASILSECO 250 G', category: 'Farináceos', price: 19.37, image: 'https://www.marquesvendaspmg.shop/images/folha-de-louro-brasilseco-250-g-pmg-atacadista.jpg', gtin: '7898632342390' },
  { id: 1780, name: 'FUBÁ MIMOSO DA TERRINHA 1 KILO', category: 'Farináceos', price: 6.46, image: 'https://www.marquesvendaspmg.shop/images/fuba-mimoso-da-terrinha-1-kilo-pmg-atacadista.jpg', gtin: '7898960982893' },
  { id: 1781, name: 'FUBÁ MIMOSO PQ 5 KILO', category: 'Farináceos', price: 24.15, image: 'https://www.marquesvendaspmg.shop/images/fuba-mimoso-pq-5-kilo-pmg-atacadista.jpg', gtin: '7896635501110' },
  { id: 1782, name: 'FUBÁ MIMOSO YOKI 4 KILO', category: 'Farináceos', price: 27.92, image: 'https://www.marquesvendaspmg.shop/images/fuba-mimoso-yoki-4-kilo-pmg-atacadista.jpg', gtin: '7891095911110' },
  { id: 1783, name: 'FUBÁ PENINA 500 G', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/fuba-penina-500-g-pmg-atacadista.jpg', gtin: '7897389310324' },
  { id: 1784, name: 'FUMAÇA EM PÓ BRASILSECO 500 G', category: 'Farináceos', price: 21.53, image: 'https://www.marquesvendaspmg.shop/images/fumaca-em-po-brasilseco-500-g-pmg-atacadista.jpg', gtin: '7898632342703' },
  { id: 1785, name: 'KIMILHO FLOCÃO YOKI 500 G', category: 'Farináceos', price: 6.42, image: 'https://www.marquesvendaspmg.shop/images/kimilho-flocao-yoki-500-g-pmg-atacadista.jpg', gtin: '7891095006878' },
  { id: 1786, name: 'MACARRÃO AVE MARIA COM OVOS DONA BENTA 500 G (FDO 24 PCT)', category: 'Farináceos', price: 76.75, image: 'https://www.marquesvendaspmg.shop/images/macarrao-ave-maria-com-ovos-dona-benta-500-g-fdo-24-pct-pmg-atacadista.jpg', gtin: '7896005277317' },
  { id: 1787, name: 'MACARRÃO CARACOLINO COM OVOS RENATA 500 G (FDO 20 PCT)', category: 'Farináceos', price: 90.77, image: 'https://www.marquesvendaspmg.shop/images/macarrao-caracolino-com-ovos-renata-500-g-fdo-20-pct-pmg-atacadista.jpg', gtin: '7896022200220' },
  { id: 1788, name: 'MACARRÃO ESPAGUETE Nº 8 GRANO DURO PETYBON 500 G (FDO 24 PCT)', category: 'Farináceos', price: 153.39, image: 'https://www.marquesvendaspmg.shop/images/macarrao-espaguete-grano-duro-petybon-500-g-fdo-24-pct-pmg-atacadista.jpg', gtin: '7897721411252' },
  { id: 1789, name: 'MACARRÃO ESPAGUETE Nº 8 COM OVOS BARILLA 500 G (FDO 30 PCT)', category: 'Farináceos', price: 158.30, image: 'https://www.marquesvendaspmg.shop/images/macarrao-espaguete-n-8-com-ovos-barilla-500-g-fdo-30-pct-pmg-atacadista.jpg', gtin: '7898951850064' },
  { id: 1790, name: 'MACARRÃO ESPAGUETE Nº 8 COM OVOS DONA BENTA 500 G (FDO 24 PCT)', category: 'Farináceos', price: 80.59, image: 'https://www.marquesvendaspmg.shop/images/macarrao-espaguete-n-8-com-ovos-dona-benta-500-g-fdo-24-pct-pmg-atacadista.jpg', gtin: '7896005286579' },
  { id: 1791, name: 'MACARRÃO ESPAGUETE Nº 8 COM OVOS PETYBON 500 G (FDO 24 PCT)', category: 'Farináceos', price: 87.09, image: 'https://www.marquesvendaspmg.shop/images/macarrao-espaguete-n-8-com-ovos-petybon-500-g-fdo-24-pct-pmg-atacadista.jpg', gtin: '7897721410002' },
  { id: 1792, name: 'MACARRÃO FETTUCCINE GRANO DURO PETYBON 500 G (FDO 24 PCT)', category: 'Farináceos', price: 153.39, image: 'https://www.marquesvendaspmg.shop/images/macarrao-fettuccine-grano-duro-petybon-500-g-fdo-24-pct-pmg-atacadista.jpg', gtin: '7897721411498' },
  { id: 1793, name: 'MACARRÃO FUSILLI GRANO DURO PETYBON 500 G (FDO 18 PCT)', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/macarrao-fusilli-grano-duro-petybon-500-g-fdo-18-pct-pmg-atacadista.jpg', gtin: '7897721411276' },
  { id: 1794, name: 'MACARRÃO PARA YAKISSOBA TAICHI 4.5 KILO', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/macarrao-para-yakissoba-taichi-45-kilo-pmg-atacadista.jpg' },
  { id: 1795, name: 'MACARRÃO PARAFUSO COM OVOS DONA BENTA 500 G (FDO 24 PCT)', category: 'Farináceos', price: 80.59, image: 'https://www.marquesvendaspmg.shop/images/macarrao-parafuso-com-ovos-dona-benta-500-g-fdo-24-pct-pmg-atacadista.jpg', gtin: '7896005286593' },
  { id: 1796, name: 'MACARRÃO PARAFUSO COM OVOS PETYBON 500 G (FDO 18 PCT)', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/macarrao-parafuso-com-ovos-petybon-500-g-fdo-18-pct-pmg-atacadista.jpg', gtin: '7897721410071' },
  { id: 1797, name: 'MACARRÃO PENNE COM OVOS BARILLA 500 G (FDO 20 PCT)', category: 'Farináceos', price: 105.53, image: 'https://www.marquesvendaspmg.shop/images/macarrao-penne-com-ovos-barilla-500-g-fdo-20-pct-pmg-atacadista.jpg', gtin: '7898951850095' },
  { id: 1798, name: 'MACARRÃO PENNE COM OVOS DONA BENTA 500 G (FDO 24 PCT)', category: 'Farináceos', price: 80.59, image: 'https://www.marquesvendaspmg.shop/images/macarrao-penne-com-ovos-dona-benta-500-g-fdo-24-pct-pmg-atacadista.jpg', gtin: '7896005281710' },
  { id: 1799, name: 'MACARRÃO PENNE COM OVOS PETYBON 500 G (FDO 18 PCT)', category: 'Farináceos', price: 63.32, image: 'https://www.marquesvendaspmg.shop/images/macarrao-penne-com-ovos-petybon-500-g-fdo-18-pct-pmg-atacadista.jpg', gtin: '7897721410095' },
  { id: 1800, name: 'MACARRÃO PENNE GRANO DURO PETYBON 500 G (FDO 18 PCT)', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/macarrao-penne-grano-duro-petybon-500-g-fdo-18-pct-pmg-atacadista.jpg', gtin: '7897721411283' },
  { id: 1801, name: 'MACARRÃO TALHARIM N° 3 COM OVOS RENATA 500 G (CX 20 PCT)', category: 'Farináceos', price: 167.03, image: 'https://www.marquesvendaspmg.shop/images/macarrao-talharim-n-3-com-ovos-renata-500-g-cx-20-pct-pmg-atacadista.jpg', gtin: '7896022204143' },
  { id: 1802, name: 'MASSA PARA LASANHA COM OVOS PETYBON 500 G (CX 20 PCT)', category: 'Farináceos', price: 198.28, image: 'https://www.marquesvendaspmg.shop/images/massa-para-lasanha-com-ovos-petybon-500-g-pmg-atacadista.jpg', gtin: '7896005278314' },
  { id: 1803, name: 'LASANHA DIRETO AO FORNO COM OVOS RENATA 500 G (CX 20 PCT)', category: 'Farináceos', price: 194.86, image: 'https://www.marquesvendaspmg.shop/images/massa-para-lasanha-com-ovos-renata-500-g-pmg-atacadista.jpg', gtin: '7896022200121' },
  { id: 1804, name: 'MASSA FRESCA PARA PASTEL QUADRADA CORTADA BRASILEIRINHA 50 UN', category: 'Farináceos', price: 37.59, image: 'https://www.marquesvendaspmg.shop/images/massa-para-pastel-e-lasanha-quadrada-cortada-brasileirinha-50-un-pmg-atacadista.jpg', gtin: '7898390831204' },
  { id: 1805, name: 'MASSA FRESCA PARA PASTEL ROLO BRASILEIRINHA 1 KILO (FDO 4 PCT)', category: 'Farináceos', price: 40.90, image: 'https://www.marquesvendaspmg.shop/images/massa-para-pastel-e-lasanha-rolo-brasileirinha-1-kilo-pmg-atacadista.jpg', gtin: '7898390830900' },
  { id: 1806, name: 'MASSA FRESCA PARA PASTEL ROLO MASSA MÁGICA 1 KILO', category: 'Farináceos', price: 10.76, image: 'https://www.marquesvendaspmg.shop/images/massa-para-pastel-rolo-massa-magica-1-kilo-pmg-atacadista.jpg', gtin: '7898009471005' },
  { id: 1807, name: 'NOZ MOSCADA BOLA BRASILSECO 250 G', category: 'Farináceos', price: 47.36, image: 'https://www.marquesvendaspmg.shop/images/noz-moscada-bola-brasilseco-250-g-pmg-atacadista.jpg', gtin: '7898632342369' },
  { id: 1808, name: 'NOZ MOSCADA EM PÓ BRASILSECO 250 G', category: 'Farináceos', price: 27.27, image: 'https://www.marquesvendaspmg.shop/images/noz-moscada-em-po-brasilseco-250-g-pmg-atacadista.jpg', gtin: '7898632342376' },
  { id: 1809, name: 'PÃO DE ALHO CONGELADO BRASA BURGUERS 400 G', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/pao-de-alho-congelado-brasa-burguers-400-g-pmg-atacadista.jpg' },
  { id: 1810, name: 'PÃO DE QUEIJO CONGELADO BRASA BURGUERS 70 G 1 KILO', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/pao-de-queijo-congelado-brasa-burguers-70-g-1-kilo-pmg-atacadista.jpg' },
  { id: 1811, name: 'PÃO DE QUEIJO CONGELADO NOBRE 15 G 900 G', category: 'Farináceos', price: 15.90, image: 'https://www.marquesvendaspmg.shop/images/pao-de-queijo-congelado-nobre-15-g-900-g-pmg-atacadista.jpg', gtin: '7891164135638' },
  { id: 1812, name: 'PÃO DE QUEIJO PEQUENO CONGELADO BRASA BURGUERS 15 G 1 KILO', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/pao-de-queijo-pequeno-congelado-brasa-burguers-15-g-1-kilo-pmg-atacadista.jpg' },
  { id: 1813, name: 'PÁPRICA DEFUMADA BRASILSECO 1 KILO', category: 'Farináceos', price: 23.68, image: 'https://www.marquesvendaspmg.shop/images/paprica-defumada-brasilseco-1-kilo-pmg-atacadista.jpg', gtin: '7898632342024' },
  { id: 1814, name: 'PÁPRICA DEFUMADA PENINA 500 G', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/paprica-defumada-penina-500-g-pmg-atacadista.jpg', gtin: '7897389310515' },
  { id: 1815, name: 'PÁPRICA DOCE PENINA 500 G', category: 'Farináceos', price: 112.36, image: 'https://www.marquesvendaspmg.shop/images/paprica-doce-penina-500-g-pmg-atacadista.jpg' },
  { id: 1816, name: 'PÁPRICA PICANTE PENINA 500 G', category: 'Farináceos', price: 24.96, image: 'https://www.marquesvendaspmg.shop/images/paprica-picante-penina-500-g-pmg-atacadista.jpg', gtin: '7897389300998' },
  { id: 1817, name: 'PIMENTA CALABRESA BRASILSECO 500 G', category: 'Farináceos', price: 20.81, image: 'https://www.marquesvendaspmg.shop/images/pimenta-calabresa-brasilseco-500-g-pmg-atacadista.jpg', gtin: '7898632340266' },
  { id: 1818, name: 'PIMENTA CALABRESA FLOCOS PENINA 500 G', category: 'Farináceos', price: 27.33, image: 'https://www.marquesvendaspmg.shop/images/pimenta-calabresa-flocos-penina-500-g-pmg-atacadista.jpg', gtin: '7897389300400' },
  { id: 1819, name: 'PIMENTA PRETA DO REINO EM GRÃOS BRASILSECO 500 G', category: 'Farináceos', price: 48.79, image: 'https://www.marquesvendaspmg.shop/images/pimenta-do-reino-em-graos-brasilseco-500-g-pmg-atacadista.jpg', gtin: '7898632342307' },
  { id: 1820, name: 'PIMENTA PRETA DO REINO EM PÓ BRASILSECO 1 KILO', category: 'Farináceos', price: 24.40, image: 'https://www.marquesvendaspmg.shop/images/pimenta-do-reino-em-po-brasilseco-1-kilo-pmg-atacadista.jpg', gtin: '7898632342437' },
  { id: 1821, name: 'POLVILHO AZEDO DA TERRINHA 500 G', category: 'Farináceos', price: 9.79, image: 'https://www.marquesvendaspmg.shop/images/polvilho-azedo-da-terrinha-500-g-pmg-atacadista.jpg', gtin: '7898960982978' },
  { id: 1822, name: 'POLVILHO AZEDO PQ 500 G', category: 'Farináceos', price: 7.88, image: 'https://www.marquesvendaspmg.shop/images/polvilho-azedo-pq-500-g-pmg-atacadista.jpg', gtin: '7896635502278' },
  { id: 1823, name: 'POLVILHO DOCE DA TERRINHA 500 G', category: 'Farináceos', price: 6.52, image: 'https://www.marquesvendaspmg.shop/images/polvilho-doce-da-terrinha-500-g-pmg-atacadista.jpg', gtin: '7898960982961' },
  { id: 1824, name: 'POLVILHO DOCE PQ 500 G', category: 'Farináceos', price: 6.24, image: 'https://www.marquesvendaspmg.shop/images/polvilho-doce-pq-500-g-pmg-atacadista.jpg', gtin: '7896635502308' },
  { id: 1825, name: 'REALÇADOR DE SABOR AJINOMOTO AJI-SAL 2 KILO', category: 'Farináceos', price: 29, image: 'https://www.marquesvendaspmg.shop/images/realcador-de-sabor-ajinomoto-ajisal-2-kilo-pmg-atacadista.jpg', gtin: '7891132002665' },
  { id: 1826, name: 'SAGU DE MANDIOCA PQ 500 G', category: 'Farináceos', price: 8.32, image: 'https://www.marquesvendaspmg.shop/images/sagu-de-mandioca-pq-500-g-pmg-atacadista.jpg', gtin: '7896635502421' },
  { id: 1827, name: 'SAL GROSSO PARA CHURRASCO CISNE 1 KILO (FDO 10 PCT)', category: 'Farináceos', price: 40.24, image: 'https://www.marquesvendaspmg.shop/images/sal-grosso-cisne-1-kilo-pmg-atacadista.jpg', gtin: '7896035210018' },
  { id: 1828, name: 'SAL GROSSO PARA CHURRASCO MASTER 1 KILO (FDO 10 PCT)', category: 'Farináceos', price: 18.30, image: 'https://www.marquesvendaspmg.shop/images/sal-grosso-master-1-kilo-pmg-atacadista.jpg', gtin: '7898002360122' },
  { id: 1829, name: 'SAL REFINADO IODADO CISNE 1 KILO (FDO 10 PCT)', category: 'Farináceos', price: 39.96, image: 'https://www.marquesvendaspmg.shop/images/sal-refinado-cisne-1-kilo-pmg-atacadista.jpg', gtin: '7896035210001' },
  { id: 1830, name: 'SAL REFINADO IODADO LEBRE 1 KILO (FDO 10 PCT)', category: 'Farináceos', price: 26.34, image: 'https://www.marquesvendaspmg.shop/images/sal-refinado-lebre-1-kilo-pmg-atacadista.jpg', gtin: '7896110100050' },
  { id: 1831, name: 'SAL REFINADO IODADO MASTER 1 KILO (FDO 10 PCT)', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/sal-refinado-master-1-kilo-pmg-atacadista.jpg' },
  { id: 1833, name: 'SAL SACHÊ REFINADO IODADO LEBRE 0,8 G (CX 1000 UN)', category: 'Farináceos', price: 17.22, image: 'https://www.marquesvendaspmg.shop/images/sal-sache-lebre-08-g-pmg-atacadista.jpg', gtin: '7896804602518' },
  { id: 1834, name: 'SAL SACHÊ REFINADO IODADO LEBRE BOM SABOR 0,8 G (CX 2000 UN)', category: 'Farináceos', price: 29.02, image: 'https://www.marquesvendaspmg.shop/images/sal-sache-lebre-bom-sabor-08-g-pmg-atacadista.jpg', gtin: '7896804601801' },
  { id: 1835, name: 'SALSA DESIDRATADA BRASILSECO 250 G', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/salsa-desidratada-brasilseco-250-g-pmg-atacadista.jpg' },
  { id: 1836, name: 'TAPIOCA DA TERRINHA 500 G', category: 'Farináceos', price: 6.83, image: 'https://www.marquesvendaspmg.shop/images/tapioca-da-terrinha-500-g-pmg-atacadista.jpg', gtin: '7898994081623' },
  { id: 1837, name: 'TAPIOCA GRANULADA DA TERRINHA 500 G', category: 'Farináceos', price: 11.41, image: 'https://www.marquesvendaspmg.shop/images/tapioca-granulada-da-terrinha-500-g-pmg-atacadista.jpg', gtin: '7898693231008' },
  { id: 1838, name: 'TAPIOCA GRANULADA YOKI 500 G', category: 'Farináceos', price: 18.94, image: 'https://www.marquesvendaspmg.shop/images/tapioca-granulada-yoki-500-g-pmg-atacadista.jpg', gtin: '7891095300648' },
  { id: 1839, name: 'TAPIOCA KISABOR 500 G', category: 'Farináceos', price: 6.75, image: 'https://www.marquesvendaspmg.shop/images/tapioca-kisabor-500-g-pmg-atacadista.jpg', gtin: '7898416521362' },
  { id: 1840, name: 'TEMPERO ALHO E SAL FOOD SERVICE SABOR AMI AJINOMOTO 5 KILO', category: 'Farináceos', price: 65.64, image: 'https://www.marquesvendaspmg.shop/images/tempero-alho-e-sal-food-service-sabor-ami-ajinomoto-5-kilo-pmg-atacadista.jpg', gtin: '7891132029020' },
  { id: 1841, name: 'TEMPERO BAIANO PENINA 1,05 KILO', category: 'Farináceos', price: 33.47, image: 'https://www.marquesvendaspmg.shop/images/tempero-baiano-penina-105-kilo-pmg-atacadista.jpg', gtin: '7897389301230' },
  { id: 1842, name: 'TEMPERO COMPLETO COM PIMENTA FOOD SERVICE SABOR AMI AJINOMOTO 5 KILO', category: 'Farináceos', price: 65.64, image: 'https://www.marquesvendaspmg.shop/images/tempero-completo-com-pimenta-food-service-sabor-ami-ajinomoto-5-kilo-pmg-atacadista.jpg', gtin: '7891132002030' },
  { id: 1843, name: 'TEMPERO COMPLETO FOOD SERVICE SABOR AMI AJINOMOTO 5 KILO', category: 'Farináceos', price: 65.64, image: 'https://www.marquesvendaspmg.shop/images/tempero-completo-food-service-sabor-ami-ajinomoto-5-kilo-pmg-atacadista.jpg', gtin: '7891132002023' },
  { id: 1844, name: 'TEMPERO LEMON PEPPER BRASILSECO 500 G', category: 'Farináceos', price: 22.24, image: 'https://www.marquesvendaspmg.shop/images/tempero-lemon-pepper-brasilseco-500-g-pmg-atacadista.jpg', gtin: '7898632341737' },
  { id: 1845, name: 'TEMPERO LEMON PEPPER PENINA 1,05 KILO', category: 'Farináceos', price: 76.64, image: 'https://www.marquesvendaspmg.shop/images/tempero-lemon-pepper-penina-105-kilo-pmg-atacadista.jpg', gtin: '7897389301209' },
  { id: 1846, name: 'TEMPERO SAZÓN ALHO AJINOMOTO 900 G', category: 'Farináceos', price: 45.39, image: 'https://www.marquesvendaspmg.shop/images/tempero-sazon-alho-ajinomoto-900-g-pmg-atacadista.jpg', gtin: '7891132009398' },
  { id: 1847, name: 'TEMPERO SAZÓN AVES VERDE AJINOMOTO 900 G', category: 'Farináceos', price: 39.98, image: 'https://www.marquesvendaspmg.shop/images/tempero-sazon-aves-verde-ajinomoto-900-g-pmg-atacadista.jpg', gtin: '7891132001378' },
  { id: 1848, name: 'TEMPERO SAZÓN CARNES VERMELHO AJINOMOTO 900 G', category: 'Farináceos', price: 39.98, image: 'https://www.marquesvendaspmg.shop/images/tempero-sazon-carnes-vermelho-ajinomoto-900-g-pmg-atacadista.jpg', gtin: '7891132001354' },
  { id: 1849, name: 'TEMPERO SAZÓN LEGUMES E ARROZ AMARELO AJINOMOTO 900 G', category: 'Farináceos', price: 45.39, image: 'https://www.marquesvendaspmg.shop/images/tempero-sazon-legumes-e-arroz-amarelo-ajinomoto-900-g-pmg-atacadista.jpg', gtin: '7891132001774' },
  { id: 1850, name: 'TRIGO KIBE BURGOL 5 KILO', category: 'Farináceos', price: 43.34, image: 'https://www.marquesvendaspmg.shop/images/trigo-kibe-burgol-5-kilo-pmg-atacadista.jpg', gtin: '7896252000034' },
  { id: 1851, name: 'TRIGO KIBE DA TERRINHA 500 G', category: 'Farináceos', price: 6.46, image: 'https://www.marquesvendaspmg.shop/images/trigo-kibe-da-terrinha-500-g-pmg-atacadista.jpg', gtin: '7896046582098' },
  { id: 1852, name: 'TRIGO KIBE YOKI 4 KILO', category: 'Farináceos', price: 44.74, image: 'https://www.marquesvendaspmg.shop/images/trigo-kibe-yoki-4-kilo-pmg-atacadista.jpg', gtin: '7891095911127' },
  { id: 1853, name: 'ÁGUA SANITÁRIA YPÊ 1 L (CX 12 FR)', category: 'Higiene', price: 54.44, image: 'https://www.marquesvendaspmg.shop/images/agua-sanitaria-ype-1-l-cx-12-fr-pmg-atacadista.jpg', gtin: '7896098904671' },
  { id: 1854, name: 'ÁLCOOL LÍQUIDO TUPI 70° 1 L (CX 12 FR)', category: 'Higiene', price: 139.86, image: 'https://www.marquesvendaspmg.shop/images/alcool-liquido-tupi-70-1-l-cx-12-fr-pmg-atacadista.jpg', gtin: '7898910095352' },
  { id: 1855, name: 'DESINFETANTE EUCALIPTO BAK YPÊ 2 L (CX 6 GL)', category: 'Higiene', price: 74.17, image: 'https://www.marquesvendaspmg.shop/images/desinfetante-eucalipto-bak-ype-2-l-cx-6-gl-pmg-atacadista.jpg', gtin: '7896098903674' },
  { id: 1856, name: 'DESINFETANTE LAVANDA BAK YPÊ 2 L (CX 6 GL)', category: 'Higiene', price: 74.17, image: 'https://www.marquesvendaspmg.shop/images/desinfetante-lavanda-bak-ype-2-l-cx-6-gl-pmg-atacadista.jpg', gtin: '7896098903698' },
  { id: 1857, name: 'DETERGENTE CLEAR YPÊ 500 ML (CX 24 FR)', category: 'Higiene', price: 76.82, image: 'https://www.marquesvendaspmg.shop/images/detergente-clear-ype-500-ml-cx-24-fr-pmg-atacadista.jpg', gtin: '7896098900253' },
  { id: 1858, name: 'DETERGENTE NEUTRO YPÊ 500 ML (CX 24 FR)', category: 'Higiene', price: 76.82, image: 'https://www.marquesvendaspmg.shop/images/detergente-neutro-ype-500-ml-cx-24-fr-pmg-atacadista.jpg', gtin: '7896098900208' },
  { id: 1859, name: 'ESPONJA 3M SCOTCH BRITE / TININDO', category: 'Higiene', price: 0, image: 'https://www.marquesvendaspmg.shop/images/esponja-3m-scotch-brite-tinindo-pmg-atacadista.jpg', gtin: '7891040103867' },
  { id: 1860, name: 'ESPONJA DE LÃ DE AÇO ASSOLAN YPÊ (FDO 20 PCT)', category: 'Higiene', price: 51.14, image: 'https://www.marquesvendaspmg.shop/images/esponja-de-la-de-aco-assolan-ype-fdo-20-pct-pmg-atacadista.jpg', gtin: '7896090122707' },
  { id: 1861, name: 'MULTIUSO CLÁSSICO YPÊ 500 ML (CX 12 FR)', category: 'Higiene', price: 64.11, image: 'https://www.marquesvendaspmg.shop/images/multiuso-classico-ype-500-ml-cx-12-fr-pmg-atacadista.jpg', gtin: '7896098900802' },
  { id: 1862, name: 'PAPEL HIGIÊNICO FOLHA SIMPLES DAMA 8 ROLOS', category: 'Higiene', price: 9.64, image: 'https://www.marquesvendaspmg.shop/images/papel-higienico-folha-simples-dama-8-rolos-pmg-atacadista.jpg', gtin: '7896076000555' },
  { id: 1863, name: 'PAPEL TOALHA LUAR 2 ROLOS', category: 'Higiene', price: 5.63, image: 'https://www.marquesvendaspmg.shop/images/papel-toalha-luar-2-rolos-pmg-atacadista.jpg', gtin: '7898910365523' },
  { id: 1864, name: 'SABÃO EM BARRA NEUTRO YPÊ 5 UN 180 G', category: 'Higiene', price: 17.59, image: 'https://www.marquesvendaspmg.shop/images/sabao-em-barra-neutro-ype-5-un-180-g-pmg-atacadista.jpg', gtin: '7896098905906' },
  { id: 1865, name: 'SABÃO EM PÓ PRIMAVERA TIXAN YPÊ 800 G', category: 'Higiene', price: 17.79, image: 'https://www.marquesvendaspmg.shop/images/sabao-em-po-primavera-tixan-ype-800-g-pmg-atacadista.jpg', gtin: '7896098909744' },
  { id: 1866, name: 'SACO DE PANO 34 X 52 CM', category: 'Higiene', price: 20.85, image: 'https://www.marquesvendaspmg.shop/images/saco-de-pano-34-x-52-cm-pmg-atacadista.jpg', gtin: '7898126681431' },
  { id: 1867, name: 'SACO PARA LIXO PRETO 90 X 90 CM 100 L (FDO 100 UN)', category: 'Higiene', price: 82.87, image: 'https://www.marquesvendaspmg.shop/images/saco-para-lixo-preto-90-x-90-cm-100-l-fdo-100-un-pmg-atacadista.jpg', gtin: '7891200903733' },
  { id: 1868, name: 'ALGAS MARINHAS YAKI SUSHI NORI BLACK TAICHI 140 G', category: 'Orientais', price: 0, image: 'https://www.marquesvendaspmg.shop/images/algas-marinhas-yaki-sushi-nori-black-taichi-140-g-pmg-atacadista.jpg' },
  { id: 1869, name: 'ALGAS MARINHAS YAKI SUSHI NORI GREEN TAICHI 140 G', category: 'Orientais', price: 0, image: 'https://www.marquesvendaspmg.shop/images/algas-marinhas-yaki-sushi-nori-green-taichi-140-g-pmg-atacadista.jpg', gtin: '6936189100207' },
  { id: 1870, name: 'ARROZ JAPONÊS GUIN GRÃO CURTO CAMIL 5 KILO', category: 'Orientais', price: 60.98, image: 'https://www.marquesvendaspmg.shop/images/arroz-japones-guin-grao-curto-camil-5-kilo-pmg-atacadista.jpg', gtin: '7896006703136' },
  { id: 1871, name: 'ARROZ JAPONÊS TIPO 1 CLASSE LONGO INARÍ SOLITO 5 KILO', category: 'Orientais', price: 48.43, image: 'https://www.marquesvendaspmg.shop/images/arroz-japones-tipo-1-classe-longo-inari-solito-5-kilo-pmg-atacadista.jpg', gtin: '7896062601315' },
  { id: 1872, name: 'GENGIBRE EM CONSERVA TRADICIONAL TAICHI 1,01 KILO', category: 'Orientais', price: 0, image: 'https://www.marquesvendaspmg.shop/images/gengibre-em-conserva-tradicional-taichi-101-kilo-pmg-atacadista.jpg' },
  { id: 1873, name: 'HASHI DE BAMBU TAICHI (CX 3000 UN)', category: 'Orientais', price: 253.18, image: 'https://www.marquesvendaspmg.shop/images/hashi-de-bambu-taichi-cx-3000-un-pmg-atacadista.jpg' },
  { id: 1874, name: 'KANI KAMA CONGELADO OCEANI 200 G', category: 'Orientais', price: 7.47, image: 'https://www.marquesvendaspmg.shop/images/kani-kama-congelado-oceani-200-g-pmg-atacadista.jpg', gtin: '7898651961015' },
  { id: 1875, name: 'LICHIA EM CALDA TAICHI 567 G', category: 'Orientais', price: 19.59, image: 'https://www.marquesvendaspmg.shop/images/lichia-em-calda-taichi-567-g-pmg-atacadista.jpg', gtin: '6924944824055' },
  { id: 1876, name: 'MOLHO DE PIMENTA THAI SWEET CHILLI SAUCE TAICHI 1,01 L', category: 'Orientais', price: 0, image: 'https://www.marquesvendaspmg.shop/images/molho-de-pimenta-thai-sweet-chilli-sauce-taichi-101-l-pmg-atacadista.jpg' },
  { id: 1877, name: 'MOLHO DE PIMENTA THAI SWEET CHILLI ZAFRÁN 1,05 KILO', category: 'Conservas/Enlatados', price: 32.07, image: 'https://www.marquesvendaspmg.shop/images/molho-de-pimenta-thai-sweet-chilli-zafran-105-kilo-pmg-atacadista.jpg', gtin: '7898615170170' },
  { id: 1878, name: 'MOLHO SHOYU PREMIUM SACHÊ MITSUWA 8 ML (CX 252 UN)', category: 'Orientais', price: 0, image: 'https://www.marquesvendaspmg.shop/images/molho-shoyu-premium-sache-mitsuwa-8-ml-cx-250-un-pmg-atacadista.jpg' },
  { id: 1879, name: 'MOLHO TARÊ KARUI 5 L', category: 'Orientais', price: 51.76, image: 'https://www.marquesvendaspmg.shop/images/molho-tare-karui-5-l-pmg-atacadista.jpg', gtin: '7898270966262' },
  { id: 1880, name: 'MOLHO TARÊ MITSUWA 5 L', category: 'Orientais', price: 77.82, image: 'https://www.marquesvendaspmg.shop/images/molho-tare-mitsuwa-5-l-pmg-atacadista.jpg', gtin: '7896054908071' },
  { id: 1881, name: 'MOLHO TARÊ SACHÊ MITSUWA 8 ML (CX 252 UN)', category: 'Orientais', price: 43.78, image: 'https://www.marquesvendaspmg.shop/images/molho-tare-sache-mitsuwa-8-ml-cx-252-un-pmg-atacadista.jpg', gtin: '7896054909382' },
  { id: 1882, name: 'ÓLEO DE GERGELIM TORRADO COMPOSTO TAICHI 900 ML', category: 'Orientais', price: 35.31, image: 'https://www.marquesvendaspmg.shop/images/oleo-de-gergelim-torrado-composto-taichi-900-ml-pmg-atacadista.jpg' },
  { id: 1883, name: 'TEMPERO HONDASHI FOOD SERVICE AJINOMOTO 500 G', category: 'Orientais', price: 48.86, image: 'https://www.marquesvendaspmg.shop/images/tempero-hondashi-food-service-ajinomoto-500-g-pmg-atacadista.jpg', gtin: '7891132001552' },
  { id: 1884, name: 'TEMPERO REALÇADOR DE SABOR GLUTAMATO MONOSSÓDICO TAICHI 1,01 KILO', category: 'Orientais', price: 22.83, image: 'https://www.marquesvendaspmg.shop/images/tempero-realcador-de-sabor-glutamato-monossodico-taichi-101-kilo-pmg-atacadista.jpg', gtin: '7898913505827' },
  { id: 1885, name: 'WASABI EM PÓ PLUS TAICHI 1,01 KILO', category: 'Orientais', price: 0, image: 'https://www.marquesvendaspmg.shop/images/wasabi-em-po-plus-taichi-101-kilo-pmg-atacadista.jpg' },
  { id: 1886, name: 'DESMOLDANTE SPRAY AEROSOL UNTA FÁCIL 400 ML', category: 'Panificação', price: 42.83, image: 'https://www.marquesvendaspmg.shop/images/desmoldante-spray-aerosol-unta-facil-400-ml-pmg-atacadista.jpg', gtin: '7898994959014' },
  { id: 1887, name: 'MELHORADOR DE FARINHA EM PÓ FLEISCHMANN 500 G', category: 'Panificação', price: 18.04, image: 'https://www.marquesvendaspmg.shop/images/melhorador-de-farinha-em-po-fleischmann-300-g-pmg-atacadista.jpg', gtin: '7898331015120' },
  { id: 1888, name: 'MISTURA PARA BOLO BAUNILHA DONA BENTA 450 G', category: 'Panificação', price: 6.46, image: 'https://www.marquesvendaspmg.shop/images/mistura-para-bolo-baunilha-dona-benta-450-g-pmg-atacadista.jpg', gtin: '7896005272107' },
  { id: 1889, name: 'MISTURA PARA BOLO CENOURA DONA BENTA 450 G', category: 'Panificação', price: 6.46, image: 'https://www.marquesvendaspmg.shop/images/mistura-para-bolo-cenoura-dona-benta-450-g-pmg-atacadista.jpg', gtin: '7896005280911' },
  { id: 1890, name: 'MISTURA PARA BOLO CHOCOLATE DONA BENTA 450 G', category: 'Panificação', price: 8.32, image: 'https://www.marquesvendaspmg.shop/images/mistura-para-bolo-chocolate-dona-benta-450-g-pmg-atacadista.jpg', gtin: '7896005217023' },
  { id: 1891, name: 'MISTURA PARA BOLO COCO DONA BENTA 450 G', category: 'Panificação', price: 6.46, image: 'https://www.marquesvendaspmg.shop/images/mistura-para-bolo-coco-dona-benta-450-g-pmg-atacadista.jpg', gtin: '7896005272046' },
  { id: 1892, name: 'MISTURA PARA BOLO FUBÁ DONA BENTA 450 G', category: 'Panificação', price: 6.46, image: 'https://www.marquesvendaspmg.shop/images/mistura-para-bolo-fuba-dona-benta-450-g-pmg-atacadista.jpg', gtin: '7896005279182' },
  { id: 1893, name: 'MISTURA PARA BOLO LARANJA DONA BENTA 450 G', category: 'Panificação', price: 6.46, image: 'https://www.marquesvendaspmg.shop/images/mistura-para-bolo-laranja-dona-benta-450-g-pmg-atacadista.jpg', gtin: '7896005272022' },
  { id: 1894, name: 'MISTURA PARA BOLO MILHO DONA BENTA 450 G', category: 'Panificação', price: 6.46, image: 'https://www.marquesvendaspmg.shop/images/mistura-para-bolo-milho-dona-benta-450-g-pmg-atacadista.jpg', gtin: '7896005272121' },
  { id: 1895, name: 'CHEESE PILLOWS CONGELADO EMPANADO PICKERS MCCAIN 1 KILO (CX 6 PCT)', category: 'Salgados', price: 446.46, image: 'https://www.marquesvendaspmg.shop/images/cheese-pillows-congelado-empanado-mccain-1-kilo-cx-6-pct-pmg-atacadista.jpg', gtin: '8710438127843' },
  { id: 1896, name: 'DADINHO DE TAPIOCA COM QUEIJO DE COALHO CONGELADO PIF PAF 300 G', category: 'Salgados', price: 0, image: 'https://www.marquesvendaspmg.shop/images/dadinho-de-tapioca-com-queijo-de-coalho-congelado-pif-paf-300-g-pmg-atacadista.jpg', gtin: '7896581355560' },
  { id: 1898, name: 'WAFFLE CONGELADO FORNO DE MINAS 525 G (CX 3,15 KILO)', category: 'Salgados', price: 0, image: 'https://www.marquesvendaspmg.shop/images/waffle-congelado-forno-de-minas-525-g-cx-315-kilo-pmg-atacadista.jpg' },
  { id: 1899, name: 'COPO DESCARTÁVEL COPOBOM "180 ML" PCT 100 UN (CX 25 PCT)', category: 'Acessórios', price: 8.08, image: 'https://www.marquesvendaspmg.shop/images/copo-descartavel-copobom-180-ml.png', gtin: '7898634584873' },
  { id: 1900, name: 'COPO DESCARTÁVEL COPOBOM "200 ML" PCT 100 UN (CX 25 PCT)', category: 'Acessórios', price: 0, image: 'https://www.marquesvendaspmg.shop/images/copo-descartavel-copobom-200-ml.png', gtin: '7898634584897' },
  { id: 1901, name: 'COPO DESCARTÁVEL COPOBOM "300 ML" PCT 100 UN (CX 20 PCT)', category: 'Acessórios', price: 15.39, image: 'https://www.marquesvendaspmg.shop/images/copo-descartavel-copobom-300-ml.png', gtin: '7898634584910' },
  { id: 1902, name: 'PAPEL ALUMÍNIO 45 CM X 4 M ALUMGRILL', category: 'Acessórios', price: 4.37, image: 'https://www.marquesvendaspmg.shop/images/papel-aluminio-45-cm-x-4-m-alumgrill.png', gtin: '7896279200059' },
  { id: 1903, name: 'ROLO PLÁSTICO FILME PVC 28 CM X 15 M UTILFILME', category: 'Acessórios', price: 3.97, image: 'https://www.marquesvendaspmg.shop/images/rolo-plastico-filme-pvc-28-cm-x-15-m-utilfilme.png', gtin: '7896279200073' },
  { id: 1904, name: 'ÁGUA DE COCO GRANDE COM POLPA COCO QUADRADO 1 L (CX 12 UN)', category: 'Bebidas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/agua-de-coco-grande-com-polpa-coco-quadrado-1-l.png' },
  { id: 1905, name: 'ÁGUA MINERAL LINDOYA VERÃO COM GÁS 300 ML (PCT 12 UN)', category: 'Bebidas', price: 20.17, image: 'https://www.marquesvendaspmg.shop/images/agua-mineral-lindoya-verao-com-gas-300-ml.png', gtin: '7896089500134' },
  { id: 1906, name: 'ÁGUA MINERAL LINDOYA VERÃO SEM GÁS 300 ML (PCT 12 UN)', category: 'Bebidas', price: 20.17, image: 'https://www.marquesvendaspmg.shop/images/agua-mineral-lindoya-verao-sem-gas-300-ml.png' },
  { id: 1907, name: 'CHÁ ICE TEA LEÃO LIMÃO 450 ML (PCT 6 UN)', category: 'Bebidas', price: 29.89, image: 'https://www.marquesvendaspmg.shop/images/cha-ice-tea-leao-limao-450-ml.png', gtin: '7891098040848' },
  { id: 1908, name: 'CHÁ MATTE LEÃO NATURAL TOSTADO A GRANEL 250 G (CX 10 UN)', category: 'Bebidas', price: 75.90, image: 'https://www.marquesvendaspmg.shop/images/cha-matte-leao-natural-tostado-a-granel-250-g.png', gtin: '7891098042484' },
  { id: 1909, name: 'CHÁ MATTE LEÃO SOLÚVEL NATURAL 1 KILO', category: 'Bebidas', price: 34.38, image: 'https://www.marquesvendaspmg.shop/images/cha-matte-leao-soluvel-natural-1-kilo.png', gtin: '7891098042453' },
  { id: 1910, name: 'GUARANÁ ANTARCTICA SEM AÇÚCARES PET 600 ML (PCT 12 UN)', category: 'Bebidas', price: 60.09, image: 'https://www.marquesvendaspmg.shop/images/guarana-antarctica-sem-acucares-pet-600-ml.png', gtin: '7891991002684' },
  { id: 1911, name: 'REFRESCO ABACAXI TECNUTRI 1 KILO (CX 10 PCT)', category: 'Bebidas', price: 109.27, image: 'https://www.marquesvendaspmg.shop/images/refresco-abacaxi-tecnutri-1-kilo.png', gtin: '7898286809027' },
  { id: 1912, name: 'REFRESCO GOIABA QUALIMAX 1 KILO (CX 10 PCT)', category: 'Bebidas', price: 103.10, image: 'https://www.marquesvendaspmg.shop/images/refresco-goiaba-qualimax-1-kilo.png', gtin: '7891122114279' },
  { id: 1913, name: 'REFRESCO LARANJA TECNUTRI 1 KILO (CX 10 PCT)', category: 'Bebidas', price: 109.27, image: 'https://www.marquesvendaspmg.shop/images/refresco-laranja-tecnutri-1-kilo.png' },
  { id: 1914, name: 'REFRESCO LIMÃO TECNUTRI 1 KILO (CX 10 PCT)', category: 'Bebidas', price: 109.27, image: 'https://www.marquesvendaspmg.shop/images/refresco-limao-tecnutri-1-kilo.png', gtin: '7898286809034' },
  { id: 1915, name: 'REFRESCO MARACUJÁ TECNUTRI 1 KILO(CX 10 PCT)', category: 'Bebidas', price: 109.27, image: 'https://www.marquesvendaspmg.shop/images/refresco-maracuja-tecnutri-1-kilo.png', gtin: '17898286809048' },
  { id: 1916, name: 'REFRESCO MORANGO TECNUTRI 1 KILO (CX 10 PCT)', category: 'Bebidas', price: 109.27, image: 'https://www.marquesvendaspmg.shop/images/refresco-morango-tecnutri-1-kilo.png', gtin: '17898286809093' },
  { id: 1917, name: 'REFRESCO PÊSSEGO QUALIMAX 1 KILO (CX 10 PCT)', category: 'Bebidas', price: 103.10, image: 'https://www.marquesvendaspmg.shop/images/refresco-pessego-qualimax-1-kilo.png', gtin: '7891122114194' },
  { id: 1918, name: 'REFRESCO TANGERINA QUALIMAX 1 KILO (CX 10 PCT)', category: 'Bebidas', price: 103.10, image: 'https://www.marquesvendaspmg.shop/images/refresco-tangerina-qualimax-1-kilo.png', gtin: '7891122113067' },
  { id: 1919, name: 'REFRESCO UVA TECNUTRI 1 KILO (CX 10 PCT)', category: 'Bebidas', price: 109.27, image: 'https://www.marquesvendaspmg.shop/images/refresco-uva-tecnutri-1-kilo.png', gtin: '7898286809119' },
  { id: 1920, name: 'SUCO PEQUENO MAGUARY MARACUJÁ 200 ML (CX 27 UN)', category: 'Bebidas', price: 47.04, image: 'https://www.marquesvendaspmg.shop/images/suco-pequeno-maguary-maracuja-200-ml.png', gtin: '7896000594068' },
  { id: 1921, name: 'TUBAÍNA SCHINCARIOL TUTTI FRUTTI PET 2 L (PCT 6 UN)', category: 'Bebidas', price: 35.51, image: 'https://www.marquesvendaspmg.shop/images/tubaina-schincariol-tutti-frutti-pet-2-l.png', gtin: '7898996349400' },
  { id: 1922, name: 'VINHO ARGENTINO TINTO SECO MALBEC BENJAMIN NIETO SENETINER 750 ML (CX 6 UN)', category: 'Bebidas', price: 203.32, image: 'https://www.marquesvendaspmg.shop/images/vinho-argentino-tinto-seco-malbec-benjamin-nieto-senetiner-750-ml.png', gtin: '7793440702940' },
  { id: 1923, name: 'VINHO NACIONAL TINTO SUAVE PÉRGOLA 1 L (CX 12 UN)', category: 'Bebidas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/vinho-nacional-tinto-suave-pergola-1-l.png', gtin: '7896855901417' },
  { id: 1924, name: 'XAROPE MONIN CRANBERRY 700 ML', category: 'Bebidas', price: 62.49, image: 'https://www.marquesvendaspmg.shop/images/xarope-monin-cranberry-700-ml.png', gtin: '7900314000044' },
  { id: 1925, name: 'XAROPE MONIN KIWI 700 ML', category: 'Bebidas', price: 62.49, image: 'https://www.marquesvendaspmg.shop/images/xarope-monin-kiwi-700-ml.png', gtin: '7900314000112' },
  { id: 1926, name: 'XAROPE MONIN MELANCIA 700 ML', category: 'Bebidas', price: 62.49, image: 'https://www.marquesvendaspmg.shop/images/xarope-monin-melancia-700-ml.png', gtin: '7900314000167' },
  { id: 1927, name: 'ERVILHA PARTIDA PQ 500 G ', category: 'Conservas/Enlatados', price: 6.12, image: 'https://www.marquesvendaspmg.shop/images/ervilha-partida-pq-500-g.png', gtin: '7896635500670' },
  { id: 1928, name: 'EXTRATO DE TOMATE GRANDE ELEFANTE 4,08 KILO', category: 'Conservas/Enlatados', price: 76.61, image: 'https://www.marquesvendaspmg.shop/images/extrato-de-tomate-grande-elefante-408-kilo.png', gtin: '7896036096680' },
  { id: 1929, name: 'MILHO PREDILECTA 170 G (CX 24 LT)', category: 'Conservas/Enlatados', price: 84.71, image: 'https://www.marquesvendaspmg.shop/images/milho-predilecta-170-g.png', gtin: '7896292340503' },
  { id: 1930, name: 'MOLHO AMERICANO ZAFRÁN 1,05 KILO', category: 'Conservas/Enlatados', price: 34.77, image: 'https://www.marquesvendaspmg.shop/images/molho-americano-zafran-105-kg.png', gtin: '7898615171399' },
  { id: 1931, name: 'MOLHO BECHAMEL TECNUTRI 500 G', category: 'Conservas/Enlatados', price: 22.74, image: 'https://www.marquesvendaspmg.shop/images/molho-bechamel-tecnutri-500-g.png', gtin: '7898286808006' },
  { id: 1932, name: 'MOLHO DE PIMENTA VERMELHA EKMA 1,01 L', category: 'Conservas/Enlatados', price: 8.72, image: 'https://www.marquesvendaspmg.shop/images/molho-de-pimenta-vermelha-ekma-101-l.png' },
  { id: 1933, name: 'MOLHO DE TOMATE HOT DOG EKMA 1,02 KILO', category: 'Conservas/Enlatados', price: 6.44, image: 'https://www.marquesvendaspmg.shop/images/molho-de-tomate-hot-dog-ekma-102-kilo.png', gtin: '7896455003160' },
  { id: 1934, name: 'MOLHO DE TOMATE PIZZA FUGINI 1,7 KILO (CX 6 BAG)', category: 'Conservas/Enlatados', price: 71.96, image: 'https://www.marquesvendaspmg.shop/images/molho-de-tomate-pizza-fugini-17-kilo.png', gtin: '7897517207144' },
  { id: 1935, name: 'MOLHO FRENCH JUNIOR 1,01 KILO', category: 'Conservas/Enlatados', price: 0, image: 'https://www.marquesvendaspmg.shop/images/molho-french-junior-101-kilo.png', gtin: '7896102828108' },
  { id: 1936, name: 'MOLHO MADEIRA EKMA 1,02 KILO', category: 'Conservas/Enlatados', price: 6.44, image: 'https://www.marquesvendaspmg.shop/images/molho-madeira-ekma-102-kilo.png', gtin: '7896455003245' },
  { id: 1937, name: 'MOLHO SALADA CAESAR JUNIOR 1,1 KILO', category: 'Conservas/Enlatados', price: 39.79, image: 'https://www.marquesvendaspmg.shop/images/molho-salada-caesar-junior-11-kilo.png', gtin: '7896102828184' },
  { id: 1938, name: 'MOLHO SALADA PARMESÃO JUNIOR 1,1 KILO', category: 'Conservas/Enlatados', price: 0, image: 'https://www.marquesvendaspmg.shop/images/molho-salada-parmesao-junior-11-kilo.png', gtin: '7896102828085' },
  { id: 1939, name: 'MOLHO SALADA ROSÉ CASTELO 236 ML (CX 12 UN)', category: 'Conservas/Enlatados', price: 105.06, image: 'https://www.marquesvendaspmg.shop/images/molho-salada-rose-castelo-236-ml.png', gtin: '7896048283139' },
  { id: 1940, name: 'MOLHO SHOYU PREMIUM SACHÊ MITSUWA 8 ML (CX 250 UN)', category: 'Conservas/Enlatados', price: 43.78, image: 'https://www.marquesvendaspmg.shop/images/molho-shoyu-premium-sache-mitsuwa-8-ml.png', gtin: '7896054908910' },
  { id: 1941, name: 'PASSATA DI POMODORO LA PASTINA 680 G', category: 'Conservas/Enlatados', price: 19.67, image: 'https://www.marquesvendaspmg.shop/images/passata-di-pomodoro-la-pastina-680-g.png', gtin: '7896196059044' },
  { id: 1942, name: 'PASSATA KNORR 1,5 KILO', category: 'Conservas/Enlatados', price: 18.95, image: 'https://www.marquesvendaspmg.shop/images/passata-knorr-15-kilo.png', gtin: '7896025805774' },
  { id: 1943, name: 'TOMATE PELADO INTEIRO SACCIALI 2,5 KILO', category: 'Conservas/Enlatados', price: 0, image: 'https://www.marquesvendaspmg.shop/images/tomate-pelado-inteiro-sacciali-25-kilo.png' },
  { id: 1944, name: 'TOMATE PELADO INTEIRO SALSARETTI 2,5 KILO', category: 'Conservas/Enlatados', price: 0, image: 'https://www.marquesvendaspmg.shop/images/tomate-pelado-inteiro-salsaretti-25-kilo.png', gtin: '7891300909857' },
  { id: 1945, name: 'ASAS DE FRANGO CONGELADAS FRIATO (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/asas-de-frango-congeladas-friato.png' },
  { id: 1946, name: 'ASAS DE FRANGO CONGELADAS ITABOM (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/asas-de-frango-congeladas-itabom.png', gtin: '7898387636102' },
  { id: 1947, name: 'ASAS DE FRANGO CONGELADAS LAR (CX 18 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/asas-de-frango-congeladas-lar.png' },
  { id: 1948, name: 'ASAS DE FRANGO CONGELADAS LEVO (CX 18 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/asas-de-frango-congeladas-levo.png' },
  { id: 1949, name: 'ASAS DE FRANGO CONGELADAS TEMPERADAS AVELÍCIA (CX 20 KILO)', category: 'Derivados de Ave', price: 259.53, image: 'https://www.marquesvendaspmg.shop/images/asas-de-frango-congeladas-temperadas-avelicia.png', gtin: '7897560936954' },
  { id: 1950, name: 'ASAS DE FRANGO CONGELADAS TEMPERADAS FRANGÃO FOODS (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/asas-de-frango-congeladas-temperadas-frangao-foods.png' },
  { id: 1951, name: 'CLARA DE OVO PASTEURIZADA RESFRIADA NATUROVOS 1 KILO', category: 'Derivados de Ave', price: 17.32, image: 'https://www.marquesvendaspmg.shop/images/clara-de-ovo-pasteurizada-resfriada-naturovos-1-kilo.png', gtin: '7896715606575' },
  { id: 1952, name: 'CORAÇÃO DE FRANGO CONGELADO COPACOL (CX 14 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coracao-de-frango-congelado-copacol.png' },
  { id: 1953, name: 'CORAÇÃO DE FRANGO CONGELADO JAGUÁ 1 KILO (CX 20 PCT)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coracao-de-frango-congelado-jagua-1-kilo.png' },
  { id: 1954, name: 'CORAÇÃO DE FRANGO CONGELADO RICO 1 KILO (CX 20 PCT)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coracao-de-frango-congelado-rico-1-kilo.png', gtin: '7897791200794' },
  { id: 1955, name: 'COXAS E SOBRECOXAS DE FRANGO CONGELADAS COM OSSO ADORO (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coxas-e-sobrecoxas-de-frango-congeladas-com-osso-adoro.png' },
  { id: 1956, name: 'COXAS E SOBRECOXAS DE FRANGO CONGELADAS COM OSSO CANÇÃO (CX 18 KILO)', category: 'Derivados de Ave', price: 152.77, image: 'https://www.marquesvendaspmg.shop/images/coxas-e-sobrecoxas-de-frango-congeladas-com-osso-cancao.png', gtin: '7898208481157' },
  { id: 1957, name: 'COXAS E SOBRECOXAS DE FRANGO CONGELADAS COM OSSO INTERFOLHADAS C.VALE (CX 18 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coxas-e-sobrecoxas-de-frango-congeladas-com-osso-interfolhadas-cvale.png' },
  { id: 1958, name: 'COXAS E SOBRECOXAS DE FRANGO CONGELADAS TEMPERADAS COM OSSO AVELÍCIA (CX 20 KILO)', category: 'Derivados de Ave', price: 153.26, image: 'https://www.marquesvendaspmg.shop/images/coxas-e-sobrecoxas-de-frango-congeladas-temperadas-com-osso-avelicia.png', gtin: '7897560936985' },
  { id: 1959, name: 'COXINHAS DAS ASAS DE FRANGO APIMENTADAS EMPANADAS CONGELADAS SEARA 400 G (CX 12 PCT)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coxinhas-das-asas-de-frango-apimentadas-empanadas-congeladas-seara-400-g.png' },
  { id: 1960, name: 'COXINHAS DAS ASAS DE FRANGO CONGELADAS ADORO (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coxinhas-das-asas-de-frango-congeladas-adoro.png', gtin: '7897560907985' },
  { id: 1961, name: 'COXINHAS DAS ASAS DE FRANGO CONGELADAS EMPANADAS SEARA 900 G (CX 5 PCT)', category: 'Derivados de Ave', price: 146.67, image: 'https://www.marquesvendaspmg.shop/images/coxinhas-das-asas-de-frango-congeladas-empanadas-seara-900-g.png', gtin: '7894904293155' },
  { id: 1962, name: 'COXINHAS DAS ASAS DE FRANGO CONGELADAS INTERFOLHADAS ALLIZ (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coxinhas-das-asas-de-frango-congeladas-interfolhadas-alliz.png' },
  { id: 1963, name: 'COXINHAS DAS ASAS DE FRANGO CONGELADAS LAR (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coxinhas-das-asas-de-frango-congeladas-lar.png' },
  { id: 1964, name: 'COXINHAS DAS ASAS DE FRANGO CONGELADAS LEVO 1 KILO (CX 20 PCT)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coxinhas-das-asas-de-frango-congeladas-levo-1-kilo.png' },
  { id: 1965, name: 'COXINHAS DAS ASAS DE FRANGO CONGELADAS TEMPERADAS AVELÍCIA (CX 20 KILO)', category: 'Derivados de Ave', price: 217.46, image: 'https://www.marquesvendaspmg.shop/images/coxinhas-das-asas-de-frango-congeladas-temperadas-avelicia.png', gtin: '7897560936961' },
  { id: 1966, name: 'FILÉ DE COXAS E SOBRECOXAS DE FRANGO CONGELADO ADORO (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-de-coxas-e-sobrecoxas-de-frango-congelado-adoro.png' },
  { id: 1967, name: 'FILÉ DE COXAS E SOBRECOXAS DE FRANGO CONGELADO ROSAVES (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-de-coxas-e-sobrecoxas-de-frango-congelado-rosaves.png' },
  { id: 1968, name: 'FILÉ DE MEIO PEITO DE FRANGO CONGELADO SEM OSSO SEM PELE SEM SASSAMI JAGUÁ 2 KILO (CX 10 PCT)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-de-meio-peito-de-frango-congelado-sem-osso-sem-pele-sem-sassami-jagua-2-kilo.png' },
  { id: 1969, name: 'FILÉ DE PEITO DE FRANGO CONGELADO SEM OSSO SEM PELE COM SASSAMI ADORO (CX 20 KILO)', category: 'Derivados de Ave', price: 308.73, image: 'https://www.marquesvendaspmg.shop/images/file-de-peito-de-frango-congelado-sem-osso-sem-pele-com-sassami-adoro.png', gtin: '07897560935537' },
  { id: 1970, name: 'FILÉ DE PEITO DE FRANGO CONGELADO SEM OSSO SEM PELE COM SASSAMI JAGUÁ (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-de-peito-de-frango-congelado-sem-osso-sem-pele-com-sassami-jagua.png' },
  { id: 1971, name: 'FILÉ DE PEITO DE FRANGO CONGELADO SEM OSSO SEM PELE COM SASSAMI ROSAVES (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-de-peito-de-frango-congelado-sem-osso-sem-pele-com-sassami-rosaves.png' },
  { id: 1972, name: 'FILÉ DE PEITO DE FRANGO CONGELADO SEM OSSO SEM PELE SEM SASSAMI CANÇÃO / MISTER FRANGO (CX 18 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-de-peito-de-frango-congelado-sem-osso-sem-pele-sem-sassami-cancao-mister-frango.png' },
  { id: 1973, name: 'FILÉ DE PEITO DE FRANGO CONGELADO SEM OSSO SEM PELE SEM SASSAMI JAGUÁ (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-de-peito-de-frango-congelado-sem-osso-sem-pele-sem-sassami-jagua.png' },
  { id: 1974, name: 'FILÉ DE PEITO DE FRANGO CONGELADO SEM OSSO SEM PELE SEM SASSAMI LEVO (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-de-peito-de-frango-congelado-sem-osso-sem-pele-sem-sassami-levo.png' },
  { id: 1975, name: 'FILÉ DE PEITO DE FRANGO CONGELADO SEM OSSO SEM PELE SEM SASSAMI PIONEIRO (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-de-peito-de-frango-congelado-sem-osso-sem-pele-sem-sassami-pioneiro.png' },
  { id: 1976, name: 'FILEZINHO SASSAMI DE FRANGO CONGELADO ITABOM (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/filezinho-sassami-de-frango-congelado-itabom.png' },
  { id: 1977, name: 'FRANGO A PASSARINHO CONGELADO TEMPERADO NUTRIBEM 1 KILO (CX 20 PCT)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/frango-a-passarinho-congelado-temperado-nutribem-1-kilo.png' },
  { id: 1978, name: 'FRANGO INTEIRO CONGELADO AURIZ 2,85 KILO (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/frango-inteiro-congelado-auriz-285-kilo.png' },
  { id: 1979, name: 'FRANGO INTEIRO CONGELADO ITABOM 2,8 KILO (CX 20 KILO)', category: 'Derivados de Ave', price: 172.20, image: 'https://www.marquesvendaspmg.shop/images/frango-inteiro-congelado-itabom-28-kilo.png', gtin: '7898387630308' },
  { id: 1980, name: 'FRANGO SEM MIÚDOS CARCAÇA CONGELADO A GOSTO 1,8 KILO (CX 14 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/frango-sem-miudos-carcaca-congelado-a-gosto-18-kilo.png' },
  { id: 1981, name: 'FRANGO SEM MIÚDOS CARCAÇA CONGELADO COPACOL 2,5 KILO (CX 15 KILO)', category: 'Derivados de Ave', price: 180.81, image: 'https://www.marquesvendaspmg.shop/images/frango-sem-miudos-carcaca-congelado-copacol-25-kilo.png', gtin: '7891527000375' },
  { id: 1982, name: 'GEMA DE OVO PASTEURIZADA RESFRIADA NATUROVOS 1 KILO', category: 'Derivados de Ave', price: 39.68, image: 'https://www.marquesvendaspmg.shop/images/gema-de-ovo-pasteurizada-resfriada-naturovos-1-kilo.png', gtin: '7896715606582' },
  { id: 1983, name: 'ISCAS DE FRANGO APIMENTADAS EMPANADAS CONGELADAS SEARA 300 G (CX 16 PCT)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/iscas-de-frango-apimentadas-empanadas-congeladas-seara-300-g.png', gtin: '7894904284733' },
  { id: 1984, name: 'ISCAS DE FRANGO EMPANADAS CONGELADAS SEARA 900 G (CX 5 PCT)', category: 'Derivados de Ave', price: 138.98, image: 'https://www.marquesvendaspmg.shop/images/iscas-de-frango-empanadas-congeladas-seara-900-g.png', gtin: '7894904293148' },
  { id: 1985, name: 'MEIO DAS ASAS DE FRANGO TULIPAS CONGELADAS TEMPERADAS AVELÍCIA (CX 20 KILO)', category: 'Derivados de Ave', price: 464.45, image: 'https://www.marquesvendaspmg.shop/images/meio-das-asas-de-frango-tulipas-congeladas-temperadas-avelicia.png', gtin: '7897560936978' },
  { id: 1986, name: 'OVO INTEGRAL PASTEURIZADO RESFRIADO NATUROVOS 1 KILO', category: 'Derivados de Ave', price: 18.66, image: 'https://www.marquesvendaspmg.shop/images/ovo-integral-pasteurizado-resfriado-naturovos-1-kilo.png', gtin: '7896715600245' },
  { id: 1987, name: 'PEITO DE FRANGO CONGELADO COM OSSO ALLIZ (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/peito-de-frango-congelado-com-osso-alliz.png' },
  { id: 1988, name: 'PEITO DE FRANGO CONGELADO COM OSSO ROSAVES (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/peito-de-frango-congelado-com-osso-rosaves.png' },
  { id: 1989, name: 'PEITO DE FRANGO DEFUMADO SEM OSSO LIGHT PRIETO 2,4 KILO', category: 'Derivados de Ave', price: 79.91, image: 'https://www.marquesvendaspmg.shop/images/peito-de-frango-defumado-sem-osso-light-prieto-24-kilo.png', gtin: '7897053010901' },
  { id: 1990, name: 'SOBRECOXAS DE FRANGO CONGELADAS COM OSSO FRIATO 1,5 KILO (CX 13 PCT)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/sobrecoxas-de-frango-congeladas-com-osso-friato-15-kilo.png' },
  { id: 1991, name: 'ACÉM BOVINO RESFRIADO JORDANÉSIA 11 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/acem-bovino-resfriado-jordanesia-11-kg.png' },
  { id: 1992, name: 'CAPA DE FILÉ BOVINA RESFRIADA JORDANÉSIA 4 KG', category: 'Derivados de Bovino', price: 38.13, image: 'https://www.marquesvendaspmg.shop/images/capa-de-file-bovina-resfriada-jordanesia-4-kg.png' },
  { id: 1993, name: 'CARNE MOÍDA BOVINA CONGELADA COOPERBOI 1 KILO', category: 'Derivados de Bovino', price: 19.93, image: 'https://www.marquesvendaspmg.shop/images/carne-moida-bovina-congelada-cooperboi-1-kilo.png', gtin: '0631911310225' },
  { id: 1994, name: 'CONTRA FILÉ BOVINO RESFRIADO SEM NOIX FRIGO NOSSO 7 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/contra-file-bovino-resfriado-sem-noix-frigo-nosso-3-kg.png' },
  { id: 1995, name: 'COXÃO DURO BOVINO RESFRIADO BOI BRASIL 4 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coxao-duro-bovino-resfriado-boi-brasil-4-kg.png', gtin: '7899782701068' },
  { id: 1996, name: 'COXÃO DURO BOVINO RESFRIADO JORDANÉSIA 4 KG', category: 'Derivados de Bovino', price: 46.74, image: 'https://www.marquesvendaspmg.shop/images/coxao-duro-bovino-resfriado-jordanesia-4-kg.png', gtin: '7898626450186' },
  { id: 1997, name: 'COXÃO MOLE BOVINO RESFRIADO BOI BRASIL 8 KG', category: 'Derivados de Bovino', price: 45.51, image: 'https://www.marquesvendaspmg.shop/images/coxao-mole-bovino-resfriado-boi-brasil-8-kg.png', gtin: '7899782701174' },
  { id: 1998, name: 'COXÃO MOLE BOVINO RESFRIADO JORDANÉSIA 8 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coxao-mole-bovino-resfriado-jordanesia-8-kg.png' },
  { id: 1999, name: 'CUPIM BOVINO CONGELADO TIPO A BOI BRASIL 2 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/cupim-bovino-congelado-tipo-a-boi-brasil-2-kg.png' },
  { id: 2000, name: 'CUPIM BOVINO CONGELADO TIPO B FRIGO NOSSO 5 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/cupim-bovino-congelado-tipo-b-frigo-nosso-5-kg.png' },
  { id: 2001, name: 'FÍGADO BOVINO CONGELADO BEEF CLUB 3 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/figado-bovino-congelado-beef-club-3-kg.png' },
  { id: 2002, name: 'FILÉ MIGNON BOVINO RESFRIADO "3 / 4" SEM CORDÃO BOI BRASIL NA MESA 1.7 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-mignon-bovino-resfriado-34-sem-cordao-boi-brasil-na-mesa-17-kg.png' },
  { id: 2003, name: 'FILÉ MIGNON BOVINO RESFRIADO "3 / 4" SEM CORDÃO NOSSO BEEF FRIGO NOSSO 2 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-mignon-bovino-resfriado-34-sem-cordao-nosso-beef-frigo-nosso-2-kg.png' },
  { id: 2004, name: 'FILÉ MIGNON BOVINO RESFRIADO "4 / 5" SEM CORDÃO BOI BRASIL 2 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-mignon-bovino-resfriado-45-sem-cordao-boi-brasil-2-kg.png', gtin: '7899782704717' },
  { id: 2005, name: 'FILÉ MIGNON BOVINO RESFRIADO "4 / 5" SEM CORDÃO JORDANÉSIA 2 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-mignon-bovino-resfriado-45-sem-cordao-jordanesia-2-kg.png' },
  { id: 2006, name: 'FRALDINHA BOVINA RESFRIADA NOSSO BEEF FRIGO NOSSO 2 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/fraldinha-bovina-resfriada-nosso-beef-frigo-nosso-2-kg.png' },
  { id: 2007, name: 'HAMBÚRGUER DE CARNE BOVINA COSTELA WESSEL 180 G (CX 36 UN)', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-de-carne-bovina-costela-wessel-180-g.png' },
  { id: 2008, name: 'HAMBÚRGUER DE CARNE BOVINA FRALDINHA WESSEL 180 G (CX 36 UN)', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-de-carne-bovina-fraldinha-wessel-180-g.png' },
  { id: 2009, name: 'HAMBÚRGUER DE CARNE BOVINA PICANHA WESSEL 180 G (CX 36 UN)', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-de-carne-bovina-picanha-wessel-180-g.png' },
  { id: 2010, name: 'HAMBÚRGUER DE CARNE DE FRANGO EMPANADO LAR 100 G (CX 30 UN)', category: 'Derivados de Bovino', price: 69.44, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-de-carne-de-frango-empanado-lar-100-g.png', gtin: '7896419729143' },
  { id: 2011, name: 'HAMBÚRGUER MÉDIO DE CARNE DE FRANGO CARNE SUÍNA E CARNE BOVINA FAROESTE BURGER TRADICIONAL AURORA 90 G (CX 36 UN)', category: 'Derivados de Bovino', price: 79.85, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-medio-de-carne-de-frango-carne-suina-e-carne-bovina-faroeste-burger-tradicional-aurora-90-g.png', gtin: '7891164020446' },
  { id: 2012, name: 'LAGARTO BOVINO RESFRIADO BOI BRASIL 2 KG', category: 'Derivados de Bovino', price: 43.05, image: 'https://www.marquesvendaspmg.shop/images/lagarto-bovino-resfriado-boi-brasil-2-kg.png', gtin: '7899782703550' },
  { id: 2013, name: 'MAMINHA DA ALCATRA BOVINA RESFRIADA BOI BRASIL NA MESA 1 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/maminha-da-alcatra-bovina-resfriada-boi-brasil-na-mesa-1-kg.png' },
  { id: 2014, name: 'MAMINHA DA ALCATRA BOVINA RESFRIADA NOSSO BEEF FRIGO NOSSO 1.4 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/maminha-da-alcatra-bovina-resfriada-nosso-beef-frigo-nosso-14-kg.png' },
  { id: 2015, name: 'PALETA BOVINA RESFRIADA SEM OSSO E SEM MÚSCULO FRIGO NOSSO 10 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/paleta-bovina-resfriada-sem-osso-e-sem-musculo-frigo-nosso-10-kg.png' },
  { id: 2016, name: 'PALETA BOVINA RESFRIADA SEM OSSO E SEM MÚSCULO JORDANÉSIA 9 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/paleta-bovina-resfriada-sem-osso-e-sem-musculo-jordanesia-9-kg.png' },
  { id: 2017, name: 'PEITO BOVINO RESFRIADO SEM OSSO BOI BRASIL 5 KG', category: 'Derivados de Bovino', price: 36.90, image: 'https://www.marquesvendaspmg.shop/images/peito-bovino-resfriado-sem-osso-boi-brasil-5-kg.png', gtin: '7899782702539' },
  { id: 2018, name: 'PEITO BOVINO RESFRIADO SEM OSSO JORDANÉSIA 4 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/peito-bovino-resfriado-sem-osso-jordanesia-4-kg.png' },
  { id: 2019, name: 'PICANHA BOVINA RESFRIADA TIPO A BOI BRASIL NA MESA 1.5 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/picanha-bovina-resfriada-tipo-a-boi-brasil-na-mesa-15-kg.png' },
  { id: 2020, name: 'PICANHA BOVINA RESFRIADA TIPO A NOSSO BEEF FRIGO NOSSO 1.2 KG', category: 'Derivados de Bovino', price: 99.63, image: 'https://www.marquesvendaspmg.shop/images/picanha-bovina-resfriada-tipo-a-nosso-beef-frigo-nosso-12-kg.png' },
  { id: 2021, name: 'RABO BOVINO CONGELADO NOSSO BEEF FRIGO NOSSO 1.5 KG', category: 'Derivados de Bovino', price: 39.36, image: 'https://www.marquesvendaspmg.shop/images/rabo-bovino-congelado-nosso-beef-frigo-nosso-15-kg.png' },
  { id: 2022, name: 'COMPOSTO LÁCTEO EM PÓ INTEGRAL ALIBRALAC 1 KILO', category: 'Derivados de Leite', price: 31.93, image: 'https://www.marquesvendaspmg.shop/images/composto-lacteo-em-po-integral-alibralac.png', gtin: '7908439900836' },
  { id: 2023, name: 'COMPOSTO LÁCTEO EM PÓ INTEGRAL ITAMBÉ 1 KILO', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/composto-lacteo-em-po-integral-itambe.png', gtin: '7896051134343' },
  { id: 2024, name: 'COMPOSTO LÁCTEO EM PÓ INTEGRAL MERILÚ 400 G', category: 'Derivados de Leite', price: 9.99, image: 'https://www.marquesvendaspmg.shop/images/composto-lacteo-em-po-integral-merilu.png', gtin: '7898239260745' },
  { id: 2025, name: 'CREAM CHEESE POLENGHI 1,5 KILO', category: 'Derivados de Leite', price: 60.60, image: 'https://www.marquesvendaspmg.shop/images/cream-cheese-polenghi.png', gtin: '7891143016927' },
  { id: 2026, name: 'CREAM CHEESE PURANATA 1,2 KILO', category: 'Derivados de Leite', price: 31, image: 'https://www.marquesvendaspmg.shop/images/cream-cheese-puranata.png', gtin: '7896747800606' },
  { id: 2027, name: 'CREME DE RICOTA LIGHT TIROLEZ 200 G', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/creme-de-ricota-light-tirolez.png', gtin: '7896030519611' },
  { id: 2028, name: 'DOCE DE LEITE DOCEIRO 1,001 KILO', category: 'Derivados de Leite', price: 21.32, image: 'https://www.marquesvendaspmg.shop/images/doce-de-leite-doceiro.png', gtin: '7896463402887' },
  { id: 2029, name: 'GORGONZOLA QUEIJO AZUL YEMA 3 KG', category: 'Derivados de Leite', price: 58.62, image: 'https://www.marquesvendaspmg.shop/images/gorgonzola-queijo-azul-yema.png', gtin: '7896425000533' },
  { id: 2030, name: 'LEITE CONDENSADO GRANDE INTEGRAL ITAMBÉ 1,01 KILO', category: 'Derivados de Leite', price: 25.79, image: 'https://www.marquesvendaspmg.shop/images/leite-condensado-integral-itambe.png', gtin: '7896051115090' },
  { id: 2031, name: 'LEITE CONDENSADO GRANDE SEMIDESNATADO MOCOCA 5 KILO', category: 'Derivados de Leite', price: 104.35, image: 'https://www.marquesvendaspmg.shop/images/leite-condensado-semidesnatado-mococa.png', gtin: '7891030000077' },
  { id: 2032, name: 'LEITE CONDENSADO MÉDIO SEMIDESNATADO PIRACANJUBA 395 G (CX 27 UN)', category: 'Derivados de Leite', price: 229.14, image: 'https://www.marquesvendaspmg.shop/images/leite-condensado-semidesnatado-piracanjuba.png', gtin: '7898215152002' },
  { id: 2033, name: 'LEITE CONDENSADO PEQUENO INTEGRAL ITAMBÉ 395 G', category: 'Derivados de Leite', price: 10.14, image: 'https://www.marquesvendaspmg.shop/images/leite-condensado-pequeno-integral-itambe.png', gtin: '7896051115038' },
  { id: 2034, name: 'LEITE CONDENSADO SEMIDESNATADO FOOD SERVICE PIRACANJUBA 5 KILO', category: 'Derivados de Leite', price: 73.29, image: 'https://www.marquesvendaspmg.shop/images/leite-condensado-food-service-piracanjuba.png', gtin: '7898215152026' },
  { id: 2035, name: 'LEITE CONDENSADO SEMIDESNATADO MOCOCA 2,5 KILO', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/leite-condensado-semidesnatado-mococa-25.png', gtin: '7891030300290' },
  { id: 2036, name: 'LEITE DESNATADO ITALAC 1 L (CX 12 UN)', category: 'Derivados de Leite', price: 75.58, image: 'https://www.marquesvendaspmg.shop/images/leite-desnatado-italac.png', gtin: '7898080640635' },
  { id: 2037, name: 'LEITE EM PÓ INTEGRAL GRANDE PIRACANJUBA 1 KILO', category: 'Derivados de Leite', price: 42.97, image: 'https://www.marquesvendaspmg.shop/images/leite-em-po-integral-piracanjuba.png', gtin: '7898215152354' },
  { id: 2038, name: 'LEITE INTEGRAL LIDER 1 L (CX 12 UN)', category: 'Derivados de Leite', price: 65, image: 'https://www.marquesvendaspmg.shop/images/leite-integral-lider.png', gtin: '7896569405003' },
  { id: 2039, name: 'LEITE SEMIDESNATADO JUSSARA 1 L (CX 12 UN)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/leite-semidesnatado-jussara.png' },
  { id: 2040, name: 'LEITE SEMIDESNATADO ZERO LACTOSE PIRACANJUBA 1 L (CX 12 UN)', category: 'Derivados de Leite', price: 70.44, image: 'https://www.marquesvendaspmg.shop/images/leite-semidesnatado-zero-lactose-piracanjuba.png', gtin: '17898215152818' },
  { id: 2041, name: 'MANTEIGA COM SAL DE PRIMEIRA FRIZZO (CX 5 KILO)', category: 'Derivados de Leite', price: 139.91, image: 'https://www.marquesvendaspmg.shop/images/manteiga-com-sal-frizzo.png', gtin: '7897153001359' },
  { id: 2042, name: 'MANTEIGA COM SAL HÉRCULES (CX 5 KILO)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/manteiga-com-sal-hercules.png', gtin: '7896066769738' },
  { id: 2043, name: 'MANTEIGA COM SAL LAURITA (CX 5 KILO)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/manteiga-com-sal-laurita.png' },
  { id: 2044, name: 'MANTEIGA COM SAL PIRACANJUBA 500 G', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/manteiga-com-sal-piracanjuba.png' },
  { id: 2045, name: 'MANTEIGA COM SAL TABLETE TIROLEZ 200 G (CX 12 UN)', category: 'Derivados de Leite', price: 162.12, image: 'https://www.marquesvendaspmg.shop/images/manteiga-tablete-com-sal-tirolez.png', gtin: '7896030520891' },
  { id: 2046, name: 'MANTEIGA SEM SAL DE PRIMEIRA TIROLEZ (CX 5 KILO)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/manteiga-sem-sal-tirolez.png' },
  { id: 2047, name: 'MANTEIGA SEM SAL FRIZZO (CX 5 KILO)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/manteiga-sem-sal-frizzo.png', gtin: '7897153000970' },
  { id: 2048, name: 'MANTEIGA SEM SAL HÉRCULES (CX 5 KILO)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/manteiga-sem-sal-hercules.png', gtin: '7896066769714' },
  { id: 2049, name: 'MANTEIGA SEM SAL HM (CX 5 KILO)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/manteiga-sem-sal-hm.png' },
  { id: 2050, name: 'MANTEIGA SEM SAL LAURITA (CX 5 KILO)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/manteiga-sem-sal-laurita.png' },
  { id: 2051, name: 'MOLHO SABOR QUEIJO CHEDDAR DEFUMADO POLENGHI 1,01 KILO', category: 'Derivados de Leite', price: 32.92, image: 'https://www.marquesvendaspmg.shop/images/molho-cheddar-defumado-polenghi.png', gtin: '7891143021242' },
  { id: 2052, name: 'MOLHO SABOR QUEIJO CHEDDAR POLENGHI 1,5 KILO', category: 'Derivados de Leite', price: 51.54, image: 'https://www.marquesvendaspmg.shop/images/molho-cheddar-polenghi.png', gtin: '7891143020405' },
  { id: 2053, name: 'MOLHO SABOR QUEIJO CHEDDAR SCHREIBER 1,5 KILO', category: 'Derivados de Leite', price: 41.70, image: 'https://www.marquesvendaspmg.shop/images/molho-cheddar-schreiber.png', gtin: '7898258812802' },
  { id: 2054, name: 'MOLHO SABOR QUEIJO CHEDDAR VIGOR 1,5 KILO', category: 'Derivados de Leite', price: 50.21, image: 'https://www.marquesvendaspmg.shop/images/molho-cheddar-vigor.png', gtin: '7891999011565' },
  { id: 2055, name: 'MUÇARELA CAMILLA 4 KG', category: 'Derivados de Leite', price: 30.91, image: 'https://www.marquesvendaspmg.shop/images/mucarela-camilla.png', gtin: '7898215410065' },
  { id: 2056, name: 'MUÇARELA CRIOULO 4 KG', category: 'Derivados de Leite', price: 33.47, image: 'https://www.marquesvendaspmg.shop/images/mucarela-crioulo.png', gtin: '7896077600143' },
  { id: 2057, name: 'MUÇARELA DEALE 4 KG', category: 'Derivados de Leite', price: 33.29, image: 'https://www.marquesvendaspmg.shop/images/mucarela-deale.png', gtin: '7898946401011' },
  { id: 2058, name: 'MUÇARELA FATIADA PEQUENA TIROLEZ 150 G', category: 'Derivados de Leite', price: 8.56, image: 'https://www.marquesvendaspmg.shop/images/mucarela-fatiada-tirolez.png', gtin: '7896030520259' },
  { id: 2059, name: 'MUÇARELA IMPERADOR 4 KG', category: 'Derivados de Leite', price: 30.32, image: 'https://www.marquesvendaspmg.shop/images/mucarela-imperador.png', gtin: '7898578910028' },
  { id: 2060, name: 'MUÇARELA INLARON 4 KG', category: 'Derivados de Leite', price: 38.64, image: 'https://www.marquesvendaspmg.shop/images/mucarela-inlaron.png', gtin: '7898016110959' },
  { id: 2061, name: 'MUÇARELA JUQUEÍ 4 KG', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/mucarela-juquei.png', gtin: '7898902971121' },
  { id: 2062, name: 'MUÇARELA PROCESSADA SABOR DE MINAS 4 KG', category: 'Derivados de Leite', price: 29.27, image: 'https://www.marquesvendaspmg.shop/images/mucarela-processada-sabor-de-minas.png', gtin: '7898264360199' },
  { id: 2063, name: 'MUÇARELA SANTA MARIA 4 KG', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/mucarela-santa-maria.png' },
  { id: 2064, name: 'PARMESÃO 6 MESES BURITIS 5.5 KG', category: 'Derivados de Leite', price: 65.29, image: 'https://www.marquesvendaspmg.shop/images/parmesao-6-meses-buritis.png', gtin: '7898217000035' },
  { id: 2065, name: 'PARMESÃO 6 MESES QUATÁ 5.5 KG', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/parmesao-6-meses-quata.png', gtin: '7896183203146' },
  { id: 2066, name: 'PROVOLONE APOLO 5 KG', category: 'Derivados de Leite', price: 41.97, image: 'https://www.marquesvendaspmg.shop/images/provolone-apolo.png', gtin: '7898902971039' },
  { id: 2067, name: 'PROVOLONE LAURITA 4 KG', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/provolone-laurita.png', gtin: '7898215410041' },
  { id: 2068, name: 'QUEIJO COALHO BARRA BANDEIRA 2.5 KG ', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/queijo-coalho-barra-bandeira.png', gtin: '7898135811133' },
  { id: 2069, name: 'QUEIJO COALHO ESPETO BURITIS PCT 7 UN', category: 'Derivados de Leite', price: 16.87, image: 'https://www.marquesvendaspmg.shop/images/queijo-coalho-espeto-buritis.png', gtin: '7898217002015' },
  { id: 2070, name: 'QUEIJO COALHO ESPETO LACTOWAL PCT 7 UN', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/queijo-coalho-espeto-lactowal.png', gtin: '7898948934111' },
  { id: 2071, name: 'QUEIJO FRACIONADO BRIE YEMA 125 G', category: 'Derivados de Leite', price: 10.90, image: 'https://www.marquesvendaspmg.shop/images/queijo-brie-yema.png', gtin: '7896425000724' },
  { id: 2072, name: 'QUEIJO GOUDA IPANEMA 3 KG', category: 'Derivados de Leite', price: 73.11, image: 'https://www.marquesvendaspmg.shop/images/queijo-gouda-ipanema.png', gtin: '7896114104221' },
  { id: 2073, name: 'QUEIJO GOUDA SUPREMO BURITIS 3 KG', category: 'Derivados de Leite', price: 64.05, image: 'https://www.marquesvendaspmg.shop/images/queijo-gouda-supremo-buritis.png', gtin: '7898217000455' },
  { id: 2074, name: 'QUEIJO GOUDA YEMA 3 KG', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/queijo-gouda-yema.png', gtin: '7896425000502' },
  { id: 2075, name: 'QUEIJO MINAS FRESCAL MANTIQUEIRA DE MINAS 0.500 KG ( 500 GRAMAS)', category: 'Derivados de Leite', price: 23.99, image: 'https://www.marquesvendaspmg.shop/images/queijo-minas-frescal-mantiqueira-de-minas.png', gtin: '7898121720937' },
  { id: 2076, name: 'QUEIJO MINAS FRESCAL VALEZA  0.500 KG ( 500 GRAMAS)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/queijo-minas-frescal-valeza.png', gtin: '7898004442178' },
  { id: 2077, name: 'QUEIJO MINAS MEIA CURA IPANEMA 0.500 KG ( 500 GRAMAS)', category: 'Derivados de Leite', price: 64.14, image: 'https://www.marquesvendaspmg.shop/images/queijo-minas-meia-cura-ipanema.png', gtin: '7896114101435' },
  { id: 2078, name: 'QUEIJO MINAS PADRÃO TIROLEZ 0.500 KG ( 500 GRAMAS)', category: 'Derivados de Leite', price: 77.06, image: 'https://www.marquesvendaspmg.shop/images/queijo-minas-padrao-tirolez.png', gtin: '7896030508011' },
  { id: 2079, name: 'QUEIJO POLENGUINHO CREMOSO POLENGHI 1,1 KILO', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/queijo-polenguinho-cremoso-polenghi.png', gtin: '7891143021402' },
  { id: 2080, name: 'QUEIJO PRATO FATIADO TIROLEZ 150 G', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/queijo-prato-fatiado-tirolez.png', gtin: '7896030520204' },
  { id: 2081, name: 'QUEIJO PRATO LA PAULINA 3,5 KG', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/queijo-prato-la-paulina.png' },
  { id: 2082, name: 'REQUEIJÃO COPO GRANDE CREMILLE SEM AMIDO 400 G (CX 12 UN)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/requeijao-copo-grande-cremille.png', gtin: '7896557200351' },
  { id: 2083, name: 'REQUEIJÃO COPO GRANDE SUPREMO SEM AMIDO 400 G (CX 12 UN)', category: 'Derivados de Leite', price: 106.65, image: 'https://www.marquesvendaspmg.shop/images/requeijao-copo-grande-supremo.png', gtin: '7898217001872' },
  { id: 2084, name: 'REQUEIJÃO CORONATA CREMOSO COM AMIDO 1,5 KILO', category: 'Derivados de Leite', price: 32.60, image: 'https://www.marquesvendaspmg.shop/images/requeijao-cremoso-coronata.png', gtin: '7896728911796' },
  { id: 2085, name: 'REQUEIJÃO GOIABAL COM AMIDO 1,5 KILO', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/requeijao-goiabal.png', gtin: '7898934008376' },
  { id: 2086, name: 'REQUEIJÃO REI QUEIJONE COM AMIDO 1,01 KILO', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/requeijao-rei-queijone.png', gtin: '7896557250073' },
  { id: 2087, name: 'REQUEIJÃO SACHÊ VIGOR 18 G (CX 144 UN)', category: 'Derivados de Leite', price: 150.49, image: 'https://www.marquesvendaspmg.shop/images/requeijao-sache-vigor.png', gtin: '17896625212948' },
  { id: 2088, name: 'RICOTA FRESCA IPANEMA 0.400 KG ( 500 GRAMAS)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/ricota-fresca-ipanema.png' },
  { id: 2089, name: 'APRESUNTADO FRIMESA 3,7 KILO PÇ', category: 'Derivados de Suíno', price: 65.70, image: 'https://www.marquesvendaspmg.shop/images/apresuntado-frimesa.png', gtin: '7896275940829' },
  { id: 2090, name: 'APRESUNTADO PEPERI NOBRE 3,7 KILO PÇ', category: 'Derivados de Suíno', price: 62.54, image: 'https://www.marquesvendaspmg.shop/images/apresuntado-peperi-nobre.png', gtin: '7891164005207' },
  { id: 2091, name: 'BACON EM CUBOS BARRIGA AURORA 1 KILO', category: 'Derivados de Suíno', price: 41.83, image: 'https://www.marquesvendaspmg.shop/images/bacon-em-cubos-aurora.png', gtin: '7891164003319' },
  { id: 2092, name: 'BACON EM CUBOS BARRIGA E PALETA REZENDE 700 G', category: 'Derivados de Suíno', price: 23.20, image: 'https://www.marquesvendaspmg.shop/images/bacon-em-cubos-rezende.png', gtin: '7894904266029' },
  { id: 2093, name: 'BACON EM CUBOS BARRIGA FRIMESA 1 KILO', category: 'Derivados de Suíno', price: 37.89, image: 'https://www.marquesvendaspmg.shop/images/bacon-em-cubos-frimesa.png', gtin: '7896275900618' },
  { id: 2094, name: 'BACON EM CUBOS BARRIGA PAMPLONA 1 KILO', category: 'Derivados de Suíno', price: 29.79, image: 'https://www.marquesvendaspmg.shop/images/bacon-em-cubos-pamplona.png', gtin: '7896716310426' },
  { id: 2095, name: 'BACON EM CUBOS BARRIGA PERDIGÃO 1 KILO', category: 'Derivados de Suíno', price: 32.29, image: 'https://www.marquesvendaspmg.shop/images/bacon-em-cubos-perdigao.png', gtin: '7891515604820' },
  { id: 2096, name: 'BACON EM CUBOS BARRIGA PRIETO 1 KILO', category: 'Derivados de Suíno', price: 36.79, image: 'https://www.marquesvendaspmg.shop/images/bacon-em-cubos-prieto.png', gtin: '7897053008946' },
  { id: 2097, name: 'BACON EM CUBOS BARRIGA UNAÍ 2 KILO', category: 'Derivados de Suíno', price: 60.81, image: 'https://www.marquesvendaspmg.shop/images/bacon-em-cubos-unai.png', gtin: '7898942630194' },
  { id: 2098, name: 'BACON EM CUBOS PALETA BRASA 1 KILO', category: 'Derivados de Suíno', price: 31.65, image: 'https://www.marquesvendaspmg.shop/images/bacon-em-cubos-brasa.png', gtin: '7898720660344' },
  { id: 2099, name: 'BACON EM CUBOS PALETA E PAPADA FRIELLA 1 KILO', category: 'Derivados de Suíno', price: 25.98, image: 'https://www.marquesvendaspmg.shop/images/bacon-em-cubos-friella.png', gtin: '7898017337102' },
  { id: 2100, name: 'BACON EM CUBOS PALETA E PAPADA MISTER BEEF 1 KILO', category: 'Derivados de Suíno', price: 36.63, image: 'https://www.marquesvendaspmg.shop/images/bacon-em-cubos-mister-beef.png', gtin: '7896780400436' },
  { id: 2101, name: 'BACON FATIADO "BARRIGA" LACTOFRIOS 1 KILO', category: 'Derivados de Suíno', price: 35.28, image: 'https://www.marquesvendaspmg.shop/images/bacon-fatiado-lactofrios.png', gtin: '7898913656277' },
  { id: 2102, name: 'BACON FATIADO "BARRIGA" UNAÍ 2 KILO', category: 'Derivados de Suíno', price: 60.89, image: 'https://www.marquesvendaspmg.shop/images/bacon-fatiado-unai.png', gtin: '7898942630064' },
  { id: 2103, name: 'BACON FATIADO "PAPADA" UNAÍ 1 KILO', category: 'Derivados de Suíno', price: 31.98, image: 'https://www.marquesvendaspmg.shop/images/bacon-fatiado-papada-unai.png', gtin: '7898942630156' },
  { id: 2104, name: 'BACON FATIADO BARRIGA AURORA 1 KILO', category: 'Derivados de Suíno', price: 48.20, image: 'https://www.marquesvendaspmg.shop/images/bacon-fatiado-aurora.png', gtin: '7891164003487' },
  { id: 2105, name: 'BACON FATIADO BARRIGA FRIMESA 1 KILO', category: 'Derivados de Suíno', price: 42.63, image: 'https://www.marquesvendaspmg.shop/images/bacon-fatiado-frimesa.png', gtin: '7896275900601' },
  { id: 2106, name: 'BACON FATIADO BARRIGA SADIA 750 G', category: 'Derivados de Suíno', price: 29.86, image: 'https://www.marquesvendaspmg.shop/images/bacon-fatiado-sadia.png', gtin: '7893000521322' },
  { id: 2107, name: 'BACON MEIA MANTA PERDIGÃO 2.5 KG ', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/bacon-meia-manta-perdigao.png', gtin: '7891515621773' },
  { id: 2108, name: 'BANHA FRIMESA 1 KILO', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/banha-frimesa.png', gtin: '7896275950316' },
  { id: 2109, name: 'BARRIGA SUÍNA CONGELADA FRIELLA 6 KG', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/barriga-suina-congelada-friella.png' },
  { id: 2110, name: 'CALABRESA RETA MISTER BEEF 2,5 KILO', category: 'Derivados de Suíno', price: 61.15, image: 'https://www.marquesvendaspmg.shop/images/calabresa-reta-mister-beef.png', gtin: '7896780400634' },
  { id: 2111, name: 'CALABRESA RETA REZENDE 2,5 KILO', category: 'Derivados de Suíno', price: 47.15, image: 'https://www.marquesvendaspmg.shop/images/calabresa-reta-rezende.png', gtin: '7894904578191' },
  { id: 2112, name: 'COPA AURORA  0.600 KG ( 600 GRAMAS)', category: 'Derivados de Suíno', price: 102.12, image: 'https://www.marquesvendaspmg.shop/images/copa-aurora.png', gtin: '7891164006105' },
  { id: 2113, name: 'COPA LOMBO SOBREPALETA SUÍNA SEM OSSO CONGELADA ESTRELA 2 KG', category: 'Derivados de Suíno', price: 18.66, image: 'https://www.marquesvendaspmg.shop/images/copa-lombo-sobrepaleta-estrela.png', gtin: '7898017335160' },
  { id: 2114, name: 'COPA LOMBO SOBREPALETA SUÍNA SEM OSSO CONGELADA MY PORK 3 KG', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/copa-lombo-sobrepaleta-my-pork.png', gtin: '7898727250890' },
  { id: 2115, name: 'COSTELA SUÍNA SALGADA PAULISTINHA 5 KILO', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/costela-suina-salgada-paulistinha.png' },
  { id: 2116, name: 'COSTELINHA SUÍNA CONGELADA EM TIRAS COM OSSO FRIELLA 1 KG', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/costelinha-suina-friella.png' },
  { id: 2117, name: 'FILÉ MIGNON SUÍNO CONGELADO FRIELLA 0.700 KG ( 700 GRAMAS)', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-mignon-suino-friella.png', gtin: '7898017337621' },
  { id: 2118, name: 'LOMBO SUÍNO SEM OSSO CONGELADO FRIELLA 3 KG', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/lombo-suino-friella.png' },
  { id: 2119, name: 'LOMBO SUÍNO SEM OSSO CONGELADO MY PORK 6 KG', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/lombo-suino-my-pork.png' },
  { id: 2120, name: 'MORTADELA COM PISTACHE BOLOGNA CERATTI 6 KG', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/mortadela-com-pistache-bologna-ceratti.png', gtin: '7898907631143' },
  { id: 2121, name: 'MORTADELA DEFUMADA SEARA GOURMET 5 KG', category: 'Derivados de Suíno', price: 16.41, image: 'https://www.marquesvendaspmg.shop/images/mortadela-defumada-seara-gourmet.png', gtin: '7894904005550' },
  { id: 2122, name: 'MORTADELA ITALIANA 471 SP SEARA GOURMET 4.8 KG', category: 'Derivados de Suíno', price: 29.53, image: 'https://www.marquesvendaspmg.shop/images/mortadela-italiana-471-sp-seara.png', gtin: '7894904602940' },
  { id: 2123, name: 'ORELHA SUÍNA SALGADA COM MÁSCARA PAULISTINHA 5 KILO', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/orelha-suina-salgada-com-mascara-paulistinha.png' },
  { id: 2124, name: 'PARMA PRESUNTO CRU DESOSSADO ITALIANO CERATTI 6 KG', category: 'Derivados de Suíno', price: 142.17, image: 'https://www.marquesvendaspmg.shop/images/parma-presunto-cru-desossado-italiano-ceratti.png', gtin: '7898618521641' },
  { id: 2125, name: 'PARMA PRESUNTO CRU DESOSSADO SERRANO ESPANHOL SEGOVIA  6.5 KG', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/parma-presunto-cru-desossado-serrano-espanhol-segovia.png', gtin: '8437003604638' },
  { id: 2126, name: 'PARMA PRESUNTO CRU FATIADO ITALIANO SEARA GOURMET 80 G', category: 'Derivados de Suíno', price: 11.77, image: 'https://www.marquesvendaspmg.shop/images/parma-presunto-cru-fatiado-italiano-seara-gourmet.png', gtin: '7894904266036' },
  { id: 2127, name: 'PÉ SUÍNO SALGADO PAULISTINHA 5 KILO', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/pe-suina-salgado-paulistinha.png', gtin: '7891828000180' },
  { id: 2128, name: 'PEPPERONI FATIADO GRANDE SEARA GOURMET 800 G', category: 'Derivados de Suíno', price: 56.26, image: 'https://www.marquesvendaspmg.shop/images/pepperoni-fatiado-grande-seara-gourmet.png', gtin: '7894904283422' },
  { id: 2129, name: 'PEPPERONI FATIADO SABOR DE BRAGANÇA 1 KILO', category: 'Derivados de Suíno', price: 60.80, image: 'https://www.marquesvendaspmg.shop/images/pepperoni-fatiado-sabor-de-braganca.png', gtin: '7898959253515' },
  { id: 2130, name: 'PERNIL SUÍNO CONGELADO SEM OSSO E SEM COURO MY PORK 12 KG', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/pernil-suino-congelado-sem-osso-e-sem-couro-my-pork.png' },
  { id: 2131, name: 'PERNIL SUÍNO SALGADO PAULISTINHA 5 KILO', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/pernil-suino-salgado-paulistinha.png', gtin: '7891828000227' },
  { id: 2132, name: 'PRESUNTO FATIADO SEARA 180 G', category: 'Derivados de Suíno', price: 8.48, image: 'https://www.marquesvendaspmg.shop/images/presunto-fatiado-seara.png', gtin: '7894904268511' },
  { id: 2133, name: 'SALSICHA CONGELADA HOT DOG JAGUÁ 3 KILO', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/salsicha-congelada-hot-dog-jagua.png' },
  { id: 2134, name: 'TOUCINHO LOMBAR SUÍNO COM PELE CONGELADO ESTRELA 5 KG', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/toucinho-lombar-suino-com-pele-congelado-estrela.png' },
  { id: 2135, name: 'ALCACHOFRA CORAÇÃO CORTADO DI CASTELLI 2,5 KILO', category: 'Derivados de Vegetal', price: 77.15, image: 'https://www.marquesvendaspmg.shop/images/alcachofra-coracao-cortado-di-castelli.png', gtin: '7898956081401' },
  { id: 2136, name: 'ALHO FRITO LAMINADO CROCANTE OISHII 500 G', category: 'Derivados de Vegetal', price: 39.09, image: 'https://www.marquesvendaspmg.shop/images/alho-frito-laminado-crocante-oishii.png', gtin: '7898948218471' },
  { id: 2137, name: 'ARROZ ARBÓRIO DON RAVELLO 1 KILO', category: 'Derivados de Vegetal', price: 23.69, image: 'https://www.marquesvendaspmg.shop/images/arroz-arborio-don-ravello.png', gtin: '0602883849181' },
  { id: 2138, name: 'ARROZ ARBÓRIO LA PASTINA 1 KILO', category: 'Derivados de Vegetal', price: 23.69, image: 'https://www.marquesvendaspmg.shop/images/arroz-arborio-la-pastina.png', gtin: '7896196080260' },
  { id: 2139, name: 'ARROZ ARBÓRIO PROVINCIAS DO SUL 1 KILO', category: 'Derivados de Vegetal', price: 16.95, image: 'https://www.marquesvendaspmg.shop/images/arroz-arborio-provincias-do-sul.png', gtin: '7896062601254' },
  { id: 2140, name: 'ARROZ BRANCO TIPO 1 CAMPEIRO 5 KILO (FDO 6 PCT)', category: 'Derivados de Vegetal', price: 142.68, image: 'https://www.marquesvendaspmg.shop/images/arroz-branco-tipo-1-campeiro.png', gtin: '7898014490886' },
  { id: 2141, name: 'ARROZ BRANCO TIPO 1 PANTERA 5 KILO (FDO 6 PCT)', category: 'Derivados de Vegetal', price: 152.52, image: 'https://www.marquesvendaspmg.shop/images/arroz-branco-tipo-1-pantera.png', gtin: '7896070800090' },
  { id: 2142, name: 'AZEITE COMPOSTO 40% OLIVA 30% GIRASSOL E 30% SOJA FELICITÁ 500 ML', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/azeite-composto-oliva-girassol-soja-felicita.png', gtin: '7898965505400' },
  { id: 2143, name: 'AZEITE COMPOSTO 40% OLIVA 30% GIRASSOL E 30% SOJA FELICITÁ PET 500 ML', category: 'Derivados de Vegetal', price: 11.59, image: 'https://www.marquesvendaspmg.shop/images/azeite-composto-oliva-girassol-soja-felicita-pet.png', gtin: '7898965505752' },
  { id: 2144, name: 'AZEITE COMPOSTO 80% OLIVA E 20% GIRASSOL LISBOA 500 ML', category: 'Derivados de Vegetal', price: 13.07, image: 'https://www.marquesvendaspmg.shop/images/azeite-composto-oliva-girassol-lisboa.png', gtin: '7898073350763' },
  { id: 2145, name: 'AZEITE COMPOSTO GOURMET 30% OLIVA E 70% SOJA ILHA DA MADEIRA 500 ML', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/azeite-composto-gourmet-oliva-soja-ilha-da-madeira.png', gtin: '7898962167175' },
  { id: 2146, name: 'AZEITE COMPOSTO PREMIUM 60% OLIVA E 40% SOJA ILHA DA MADEIRA 500 ML', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/azeite-composto-premium-oliva-soja-ilha-da-madeira.png', gtin: '7898962167069' },
  { id: 2147, name: 'AZEITE DE OLIVA EXTRA VIRGEM BORGES 500 ML', category: 'Derivados de Vegetal', price: 30.12, image: 'https://www.marquesvendaspmg.shop/images/azeite-de-oliva-extra-virgem-borges.png', gtin: '8410179100036' },
  { id: 2148, name: 'AZEITE DE OLIVA GRANDE EXTRA VIRGEM BORGES 5 L', category: 'Derivados de Vegetal', price: 243.20, image: 'https://www.marquesvendaspmg.shop/images/azeite-de-oliva-grande-extra-virgem-borges.png' },
  { id: 2149, name: 'AZEITE DE OLIVA SACHÊ ISIS 4 ML (CX 200 UN)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/azeite-de-oliva-sache-isis.png' },
  { id: 2150, name: 'AZEITE DE OLIVA VIRGEM ARCO BELLO 500 ML', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/azeite-de-oliva-virgem-arco-bello.png', gtin: '7898246524281' },
  { id: 2151, name: 'AZEITE GRANDE COMPOSTO 10% OLIVA E 90% SOJA TRAVIÚ 5,01 L', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/azeite-grande-composto-oliva-soja-traviu.png', gtin: '7895287112347' },
  { id: 2152, name: 'AZEITE GRANDE COMPOSTO 40% OLIVA 30% GIRASSOL E 30% SOJA FELICITÁ 5,01 L', category: 'Derivados de Vegetal', price: 75.38, image: 'https://www.marquesvendaspmg.shop/images/azeite-grande-composto-oliva-girassol-soja-felicita.png', gtin: '7898965505417' },
  { id: 2153, name: 'AZEITE GRANDE COMPOSTO PREMIUM 60% OLIVA E 40% SOJA ILHA DA MADEIRA 5,01 L', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/azeite-grande-composto-premium-oliva-soja-ilha-da-madeira.png', gtin: '7898962167083' },
  { id: 2154, name: 'AZEITONA PRETA MIÚDA 36 X 40 TOZZI 2 KILO', category: 'Derivados de Vegetal', price: 47.70, image: 'https://www.marquesvendaspmg.shop/images/azeitona-preta-miuda-tozzi.png', gtin: '7898598810254' },
  { id: 2155, name: 'AZEITONA VERDE MIÚDA 40 X 50 TOZZI 1.8 KILO', category: 'Derivados de Vegetal', price: 34.66, image: 'https://www.marquesvendaspmg.shop/images/azeitona-verde-miuda-tozzi.png', gtin: '7898598810247' },
  { id: 2156, name: 'BATATA CONGELADA PRÉ FRITA CANOA BEM BRASIL 1,05 KILO (CX 14 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/batata-congelada-pre-frita-canoa-bem-brasil.png', gtin: '7898921567954' },
  { id: 2157, name: 'BATATA CONGELADA PRÉ FRITA COM CASCA RÚSTICA SKIN ON WEDGES SIMPLOT 2 KILO (CX 7 PCT)', category: 'Derivados de Vegetal', price: 232.62, image: 'https://www.marquesvendaspmg.shop/images/batata-congelada-pre-frita-com-casca-rustica-skin-on-wedges-simplot.png', gtin: '7798304851925' },
  { id: 2158, name: 'BATATA CONGELADA PRÉ FRITA SURECRISP SKIN-ON WAFFLE FRIES CROSSTRAX MCCAIN 2,04 KILO (CX 6 PCT)', category: 'Derivados de Vegetal', price: 329.50, image: 'https://www.marquesvendaspmg.shop/images/batata-congelada-pre-frita-surecrisp-skin-on-waffle-fries-crosstrax-mccain.png', gtin: '10072714002011' },
  { id: 2159, name: 'BATATA PALITO CONGELADA PRÉ FRITA 10 MM CORTE TRADICIONAL SURECRISP MAX WITH EXTRA CRUNCH MCCAIN 2,5 KILO (CX 4 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-corte-tradicional-surecrisp-max-extra-crunch-mccain.png' },
  { id: 2160, name: 'BATATA PALITO CONGELADA PRÉ FRITA 7 MM "SEM CASCA" CORTE TRADICIONAL STEALTH FRIES COBERTURA CROCANTE LAMBWESTON 2,25 KILO (CX 8 PCT)', category: 'Derivados de Vegetal', price: 290.06, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-sem-cascaa-corte-tradicional-stealth-fries-lambweston.png', gtin: '7791688888297' },
  { id: 2161, name: 'BATATA PALITO CONGELADA PRÉ FRITA 7 MM CORTE FINO BUTLER LAMBWESTON 2,25 KILO (CX 8 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-corte-fino-butler-lambweston.png', gtin: '7791688888433' },
  { id: 2162, name: 'BATATA PALITO CONGELADA PRÉ FRITA 7 MM CORTE FINO FAST FOOD MCCAIN 2,25 KILO (CX 8 PCT)', category: 'Derivados de Vegetal', price: 228.68, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-corte-fino-fast-food-mccain.png' },
  { id: 2163, name: 'BATATA PALITO CONGELADA PRÉ FRITA 7 MM CORTE FINO SURECRISP EXTRA CROCANTE MCCAIN 2,25 KILO (CX 8 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-corte-fino-surecrisp-extra-crocante-mccain.png' },
  { id: 2164, name: 'BATATA PALITO CONGELADA PRÉ FRITA 7 MM SURECRISP SKIN ON MCCAIN 2,5 KILO (CX 5 PCT)', category: 'Derivados de Vegetal', price: 270.75, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-surecrisp-skin-on-mccain.png', gtin: '7896105801412' },
  { id: 2165, name: 'BATATA PALITO CONGELADA PRÉ FRITA 9 MM "SEM CASCA" CORTE TRADICIONAL STEALTH FRIES COBERTURA CROCANTE LAMBWESTON 2,5 KILO (CX 6 PCT)', category: 'Derivados de Vegetal', price: 232.97, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-sem-casca-corte-tradicional-stealth-fries-lambweston.png', gtin: '7791688888334' },
  { id: 2166, name: 'BATATA PALITO CONGELADA PRÉ FRITA 9 MM CORTE TRADICIONAL BRATEX 2 KILO (CX 6 PCT)', category: 'Derivados de Vegetal', price: 139.62, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-corte-tradicional-bratex.png', gtin: '0074468771802' },
  { id: 2167, name: 'BATATA PALITO CONGELADA PRÉ FRITA 9 MM CORTE TRADICIONAL BUTLER LAMBWESTON 2 KILO (CX 8 PCT)', category: 'Derivados de Vegetal', price: 187.96, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-corte-tradicional-butler-lambweston.png', gtin: '7791688888419' },
  { id: 2168, name: 'BATATA PALITO CONGELADA PRÉ FRITA 9 MM CORTE TRADICIONAL COOLMIND CRISTAL SIMPLOT 2 KILO (CX 7 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-corte-tradicional-coolmind-cristal-simplot.png', gtin: '7798304851659' },
  { id: 2169, name: 'BATATA PALITO CONGELADA PRÉ FRITA COM CASCA 9 X 18 MM ONDULADA BEM BRASIL 2 KILO (CX 7 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-com-casca-ondulada-bem-brasil.png' },
  { id: 2170, name: 'BATATA PALITO CONGELADA PRÉ FRITA CRINKLE EXTRA CRUNCH SIMPLOT 2,27 KILO (CX 6 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-crinkle-extra-crunch-simplot.png' },
  { id: 2171, name: 'CATCHUP HELLMANN´S 1,01 KILO', category: 'Derivados de Vegetal', price: 19.49, image: 'https://www.marquesvendaspmg.shop/images/catchup-hellmanns.png', gtin: '7891150066489' },
  { id: 2172, name: 'CATCHUP PREDILECTA 3,2 KILO', category: 'Derivados de Vegetal', price: 28.70, image: 'https://www.marquesvendaspmg.shop/images/catchup-predilecta.png', gtin: '7896292300422' },
  { id: 2173, name: 'CATCHUP SACHÊ FUGINI 7 G (CX 144 UN)', category: 'Derivados de Vegetal', price: 16.44, image: 'https://www.marquesvendaspmg.shop/images/catchup-sache-fugini.png' },
  { id: 2174, name: 'CATCHUP TRADICIONAL BONARE GOURMET 1,02 KILO', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/catchup-tradicional-bonare-gourmet.png', gtin: '7899659901249' },
  { id: 2175, name: 'CEBOLA CARAMELIZADA HOMEMADE 2 KILO', category: 'Derivados de Vegetal', price: 63.86, image: 'https://www.marquesvendaspmg.shop/images/cebola-caramelizada-homemade.png', gtin: '7898002471651' },
  { id: 2176, name: 'ERVILHA CONGELADA ATIGEL 2,5 KILO', category: 'Derivados de Vegetal', price: 43.97, image: 'https://www.marquesvendaspmg.shop/images/ervilha-congelada-atigel.png', gtin: '7896532101123' },
  { id: 2177, name: 'ESPINAFRE CONGELADO EM FOLHAS ATIGEL 2,5 KILO', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/espinafre-congelado-em-folhas-atigel.png', gtin: '7896532100539' },
  { id: 2178, name: 'ESPINAFRE CONGELADO EM FOLHAS GRANO 2 KILO', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/espinafre-congelado-em-folhas-grano.png' },
  { id: 2179, name: 'FEIJÃO BRANCO TIPO 1 SOLITO 500 G (FDO 20 PCT)', category: 'Derivados de Vegetal', price: 115.48, image: 'https://www.marquesvendaspmg.shop/images/feijao-branco-tipo-1-solito.png', gtin: '7896062600011' },
  { id: 2180, name: 'FEIJÃO CARIOCA TIPO 1 BIG VALLEY 1 KILO (FDO 10 PCT)', category: 'Derivados de Vegetal', price: 91.02, image: 'https://www.marquesvendaspmg.shop/images/feijao-carioca-tipo-1-big-valley.png', gtin: '7896070800113' },
  { id: 2181, name: 'FEIJÃO CARIOCA TIPO 1 PANTERA 1 KILO (FDO 10 PCT)', category: 'Derivados de Vegetal', price: 121.77, image: 'https://www.marquesvendaspmg.shop/images/feijao-carioca-tipo-1-pantera.png', gtin: '7896070800014' },
  { id: 2182, name: 'FEIJÃO PRETO TIPO 1 FOOD SERVICE CAMIL 2 KILO (FDO 5 PCT)', category: 'Derivados de Vegetal', price: 97.53, image: 'https://www.marquesvendaspmg.shop/images/feijao-preto-tipo-1-food-service-camil.png', gtin: '7896006751236' },
  { id: 2183, name: 'FEIJÃO PRETO TIPO 1 PANTERA 1 KILO (FDO 10 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/feijao-preto-tipo-1-pantera.png', gtin: '7896070800137' },
  { id: 2184, name: 'GORDURA VEGETAL DE PALMA ELOGIATA (BD 14,5 KILO)', category: 'Derivados de Vegetal', price: 196.42, image: 'https://www.marquesvendaspmg.shop/images/gordura-vegetal-de-palma-elogiata.png', gtin: '7898914796439' },
  { id: 2185, name: 'GORDURA VEGETAL FRY ELOGIATA (BD 14,5 KILO)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/gordura-vegetal-fry-elogiata.png', gtin: '7898914796392' },
  { id: 2186, name: 'MAIONESE CEPÊRA 1,7 KILO', category: 'Derivados de Vegetal', price: 20.31, image: 'https://www.marquesvendaspmg.shop/images/maionese-cepera.png', gtin: '7896025805804' },
  { id: 2187, name: 'MAIONESE REAL ZAFRÁN 1,05 KILO', category: 'Derivados de Vegetal', price: 29.01, image: 'https://www.marquesvendaspmg.shop/images/maionese-real-zafran.png', gtin: '7898615172440' },
  { id: 2188, name: 'MANDIOCA TOLETE CONGELADA ATIGEL 1,02 KILO (CX 10 PCT)', category: 'Derivados de Vegetal', price: 112.14, image: 'https://www.marquesvendaspmg.shop/images/mandioca-tolete-congelada-atigel.png', gtin: '17896532107252' },
  { id: 2189, name: 'MANDIOCA TOLETE CONGELADA E COZIDA CANÇÃO 1 KILO (CX 12 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/mandioca-tolete-congelada-e-cozida-cancao.png', gtin: '7898208483748' },
  { id: 2190, name: 'MARGARINA COM SAL 50% CLAYBOM PERDIGÃO (BD 14 KILO)', category: 'Derivados de Vegetal', price: 156.89, image: 'https://www.marquesvendaspmg.shop/images/margarina-com-sal-claybom-perdigao.png', gtin: '7891515622930' },
  { id: 2191, name: 'MARGARINA COM SAL 70% ELOGIATA (BD 14,5 KILO)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/margarina-com-sal-elogiata1.png', gtin: '7898914796385' },
  { id: 2192, name: 'MARGARINA COM SAL 80% ELOGIATA (BD 14,5 KILO)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/margarina-com-sal-elogiata.png', gtin: '7898914796347' },
  { id: 2193, name: 'MARGARINA FOLHADOS & CROISSANTS 80% SINA 2 KILO (CX 6 UN)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/margarina-folhados-croissants-sina.png' },
  { id: 2194, name: 'MARGARINA GRANDE COM SAL 50% CLAYBOM PERDIGÃO 1 KILO (CX 6 UN)', category: 'Derivados de Vegetal', price: 71.68, image: 'https://www.marquesvendaspmg.shop/images/margarina-grande-com-sal-claybom-perdigao.png', gtin: '7891515410315' },
  { id: 2195, name: 'MARGARINA GRANDE COM SAL 80% DORIANA 1 KILO (CX 12 UN)', category: 'Derivados de Vegetal', price: 176.85, image: 'https://www.marquesvendaspmg.shop/images/margarina-grande-com-sal-doriana.png', gtin: '7894904929658' },
  { id: 2196, name: 'MARGARINA MÉDIA COM SAL 50% CLAYBOM PERDIGÃO 500 G (CX 12 UN)', category: 'Derivados de Vegetal', price: 77.63, image: 'https://www.marquesvendaspmg.shop/images/margarina-media-com-sal-claybom-perdigao.png', gtin: '7891515901059' },
  { id: 2197, name: 'MARGARINA MÉDIA COM SAL 77% DELÍCIA 500 G (CX 12 UN)', category: 'Derivados de Vegetal', price: 93.13, image: 'https://www.marquesvendaspmg.shop/images/margarina-media-com-sal-delicia.png', gtin: '7894904271528' },
  { id: 2198, name: 'MARGARINA PEQUENA COM SAL 50% CLAYBOM PERDIGÃO 250 G (CX 24 UN)', category: 'Derivados de Vegetal', price: 82.65, image: 'https://www.marquesvendaspmg.shop/images/margarina-pequena-com-sal-claybom-perdigao.png', gtin: '7891515901066' },
  { id: 2199, name: 'MARGARINA PEQUENA COM SAL 60% ELOGIATA 3 KILO', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/margarina-pequena-com-sal-elogiata.png', gtin: '7898914796446' },
  { id: 2200, name: 'MARGARINA PEQUENA COM SAL 60% PRIMOR 3 KILO', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/margarina-pequena-com-sal-primor.png', gtin: '7894904282111' },
  { id: 2201, name: 'MARGARINA PEQUENA COM SAL 77% DELÍCIA 250 G (CX 24 UN)', category: 'Derivados de Vegetal', price: 106.17, image: 'https://www.marquesvendaspmg.shop/images/margarina-pequena-com-sal-delicia.png', gtin: '7894904271535' },
  { id: 2202, name: 'MOLHO DIJONNESE TRUFADO JUNIOR 1,01 KILO', category: 'Derivados de Vegetal', price: 48.81, image: 'https://www.marquesvendaspmg.shop/images/molho-dijonnese-trufado-junior.png', gtin: '7896102830934' },
  { id: 2203, name: 'MOLHO MOSTARDA E MEL JUNIOR 1,1 KILO', category: 'Derivados de Vegetal', price: 37.93, image: 'https://www.marquesvendaspmg.shop/images/molho-mostarda-e-mel-junior.png', gtin: '7896102828245' },
  { id: 2204, name: 'MOSTARDA AMARELA HEMMER 200 G', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/mostarda-amarela-hemmer.png' },
  { id: 2205, name: 'MOSTARDA GRANDE AMARELA PREDILECTA 3,3 KILO', category: 'Derivados de Vegetal', price: 28.56, image: 'https://www.marquesvendaspmg.shop/images/mostarda-grande-amarela-predilecta.png', gtin: '7896292300453' },
  { id: 2206, name: 'MOSTARDA SACHÊ HELLMANN´S 7 G (CX 168 UN)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/mostarda-sache-hellmanns.png', gtin: '7891150057562' },
  { id: 2207, name: 'MOSTARDA SACHÊ PREDILECTA 5 G (CX 144 UN)', category: 'Derivados de Vegetal', price: 16.59, image: 'https://www.marquesvendaspmg.shop/images/mostarda-sache-predilecta.png', gtin: '7896292324473' },
  { id: 2208, name: 'ÓLEO DE ALGODÃO ELOGIATA FLOR DE ALGODÃO 900 ML', category: 'Derivados de Vegetal', price: 9.60, image: 'https://www.marquesvendaspmg.shop/images/oleo-de-algodao-elogiata-flor-de-algodao.png', gtin: '7898914796316' },
  { id: 2209, name: 'ÓLEO DE ALGODÃO FRY SINA (BD 15,7 L)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/oleo-de-algodao-fry-sina.png', gtin: '7898621560125' },
  { id: 2210, name: 'ÓLEO DE ALGODÃO PEQUENO ELOGIATA 5,1 L', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/oleo-de-algodao-pequeno-elogiata.png', gtin: '7898914796293' },
  { id: 2211, name: 'ÓLEO DE ALGODÃO TRAVIÚ (BD 15,7 L)', category: 'Derivados de Vegetal', price: 177.12, image: 'https://www.marquesvendaspmg.shop/images/oleo-de-algodao-traviu.png', gtin: '7898994142744' },
  { id: 2212, name: 'ÓLEO DE ALGODÃO TRAVIÚ 6 L', category: 'Derivados de Vegetal', price: 63.96, image: 'https://www.marquesvendaspmg.shop/images/oleo-de-algodao-traviu1.png', gtin: '7898994142706' },
  { id: 2213, name: 'ÓLEO DE SOJA FRY MAX SOYA (BD 15,8 L)', category: 'Derivados de Vegetal', price: 180.20, image: 'https://www.marquesvendaspmg.shop/images/oleo-de-soja-fry-max-soya.png', gtin: '7891080011054' },
  { id: 2214, name: 'ÓLEO DE SOJA TRAVIÚ 6 L', category: 'Derivados de Vegetal', price: 55.84, image: 'https://www.marquesvendaspmg.shop/images/oleo-de-soja-traviu.png', gtin: '7898994142713' },
  { id: 2215, name: 'ÓLEO DE SOJA VILA VELHA (CX 18 L)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/oleo-de-soja-vila-velha.png', gtin: '7896277400376' },
  { id: 2216, name: 'ÓLEO DE SOJA VITALIV 900 ML (CX 20 FR)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/oleo-de-soja-vitaliv.png' },
  { id: 2217, name: 'ÓLEO VEGETAL PARA FRITURA FRY SEBELLA SINA (BD 15,8 L)', category: 'Derivados de Vegetal', price: 163.84, image: 'https://www.marquesvendaspmg.shop/images/oleo-vegetal-para-fritura-fry-sebella-sina.png', gtin: '7898621560170' },
  { id: 2218, name: 'ÓLEO VEGETAL PARA FRITURA PRIME FRY TRAVIÚ (BD 15,8 L)', category: 'Derivados de Vegetal', price: 152.52, image: 'https://www.marquesvendaspmg.shop/images/oleo-vegetal-para-fritura-prime-fry-traviu.png', gtin: '7898994142843' },
  { id: 2219, name: 'PALMITO BANDA AÇAÍ SANEDE 450 G', category: 'Derivados de Vegetal', price: 18.66, image: 'https://www.marquesvendaspmg.shop/images/palmito-banda-acai-sanede.png', gtin: '7898949998020' },
  { id: 2220, name: 'PALMITO RODELA PUPUNHA DU CAMPO 1,8 KILO', category: 'Derivados de Vegetal', price: 46.64, image: 'https://www.marquesvendaspmg.shop/images/palmito-rodela-pupunha-du-campo.png', gtin: '7898928352621' },
  { id: 2221, name: 'PICKLES CLASSIC MCCOY´S 2 KILO', category: 'Derivados de Vegetal', price: 109.85, image: 'https://www.marquesvendaspmg.shop/images/pickles-classic-mccoys.png', gtin: '7898975826083' },
  { id: 2222, name: 'PICKLES MISTO YGUARA (BD 2 KILO)', category: 'Derivados de Vegetal', price: 29.99, image: 'https://www.marquesvendaspmg.shop/images/pickles-misto-yguara.png', gtin: '7893595129224' },
  { id: 2223, name: 'POLENTA PALITO CONGELADA MOMIL 1 KILO (CX 12 PCT)', category: 'Derivados de Vegetal', price: 85.23, image: 'https://www.marquesvendaspmg.shop/images/polenta-palito-congelada-momil.png', gtin: '7896498000201' },
  { id: 2224, name: 'PURÊ DE BATATAS LBS 1 KILO', category: 'Derivados de Vegetal', price: 23.05, image: 'https://www.marquesvendaspmg.shop/images/pure-de-batatas-lbs.png', gtin: '7898955143773' },
  { id: 2225, name: 'VINAGRE DE MAÇÃ TOSCANO 750 ML (CX 12 FR)', category: 'Derivados de Vegetal', price: 103.82, image: 'https://www.marquesvendaspmg.shop/images/vinagre-de-maca-toscano.png', gtin: '7891144000147' },
  { id: 2226, name: 'VINAGRE DE VINHO BRANCO CASTELO 750 ML (CX 12 FR)', category: 'Derivados de Vegetal', price: 130.02, image: 'https://www.marquesvendaspmg.shop/images/vinagre-de-vinho-branco-castelo.png', gtin: '7896048258038' },
  { id: 2227, name: 'VINAGRE SACHÊ ISIS 4 ML (CX 200 UN)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/vinagre-sache-isis.png' },
  { id: 2228, name: 'ALICHE NACIONAL GRANDE RIBAMAR (BD 1,8 KILO)', category: 'Derivados do Mar', price: 0, image: 'https://www.marquesvendaspmg.shop/images/aliche-nacional-grande-ribamar.png' },
  { id: 2229, name: 'BACALHAU POLACA DO ALASCA SALGADO SECO FILÉ EM PEDAÇOS BRASMAR 5 KILO', category: 'Derivados do Mar', price: 0, image: 'https://www.marquesvendaspmg.shop/images/bacalhau-polaca-do-alasca-salgado-seco-file-em-pedacos-brasmar.png' },
  { id: 2230, name: 'BACALHAU POLACA DO ALASCA SALGADO SECO FILÉ EM PEDAÇOS SEA YARN 1 KILO', category: 'Derivados do Mar', price: 0, image: 'https://www.marquesvendaspmg.shop/images/bacalhau-polaca-do-alasca-salgado-seco-file-em-pedacos-sea-yarn.png' },
  { id: 2231, name: 'CAMARÃO CONGELADO DESCASCADO 7 BARBAS PALEMON 1 KILO', category: 'Derivados do Mar', price: 37.98, image: 'https://www.marquesvendaspmg.shop/images/camarao-congelado-descascado-7-barbas-palemon.png', gtin: '7898968485808' },
  { id: 2232, name: 'CAMARÃO CONGELADO DESCASCADO CINZA NORONHA 1 KILO', category: 'Derivados do Mar', price: 97.84, image: 'https://www.marquesvendaspmg.shop/images/camarao-congelado-descascado-cinza-noronha.png', gtin: '7898635721185' },
  { id: 2233, name: 'FILÉ DE PANGA SEM GORDURA CONGELADO NORONHA 2 KILO', category: 'Derivados do Mar', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-de-panga-sem-gordura-congelado-noronha.png', gtin: '7898635721178' },
  { id: 2234, name: 'SARDINHAS EM ÓLEO PESCADOR 125 G (CX 54 LT)', category: 'Derivados do Mar', price: 301, image: 'https://www.marquesvendaspmg.shop/images/sardinhas-em-oleo-pescador.png', gtin: '7896114901738' },
  { id: 2235, name: 'ACHOCOLATADO EM PÓ UP Q-ALIMENTARE 2,01 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/achocolatado-em-po-up-q-alimentare.png' },
  { id: 2236, name: 'AÇÚCAR REFINADO GLOBO 1 KILO (FDO 10 PCT)', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/acucar-refinado-globo.png', gtin: '7896534404154' },
  { id: 2237, name: 'AMÊNDOA LAMINADA LERYC 1 KILO', category: 'Doces/Frutas', price: 101.54, image: 'https://www.marquesvendaspmg.shop/images/amendoa-laminada-leryc.png', gtin: '7898972235093' },
  { id: 2238, name: 'AMENDOIM TIPO JAPONÊS DORI 700 G', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/amendoim-tipo-japones-dori.png', gtin: '7896058507188' },
  { id: 2239, name: 'AMENDOIM TORRADO E MOÍDO SEM SAL SANTA HELENA 1,01 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/amendoim-torrado-e-moido-sem-sal-santa-helena.png' },
  { id: 2240, name: 'AMENDOIM TORRADO GRANULADO SEM SAL SANTA HELENA 1,01 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/amendoim-torrado-granulado-sem-sal-santa-helena.png' },
  { id: 2241, name: 'CHOCOLATE AO LEITE TOP HARALD 500 G', category: 'Doces/Frutas', price: 19.29, image: 'https://www.marquesvendaspmg.shop/images/chocolate-ao-leite-top-harald.png', gtin: '7897077839083' },
  { id: 2242, name: 'CHOCOLATE AVELÃ TOP HARALD 1,01 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-avela-top-harald.png', gtin: '7897077839038' },
  { id: 2243, name: 'CHOCOLATE BRANCO TOP HARALD 500 G', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-branco-top-harald.png', gtin: '7897077839069' },
  { id: 2244, name: 'CHOCOLATE CHOCOCANDY DORI 500 G ', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-chococandy-dori.png' },
  { id: 2245, name: 'CHOCOLATE COBERTURA GOTAS AO LEITE INOVARE HARALD 2,050 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-cobertura-gotas-ao-leite-inovare-harald.png', gtin: '7897077838659' },
  { id: 2246, name: 'CHOCOLATE COBERTURA GOTAS BRANCO INOVARE HARALD 2,050 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-cobertura-gotas-branco-inovare-harald.png', gtin: '7897077838635' },
  { id: 2247, name: 'CHOCOLATE COBERTURA GOTAS INTENSO MEIO AMARGO INOVARE HARALD 2,050 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-cobertura-gotas-intenso-meio-amargo-inovare-harald.png', gtin: '7897077838642' },
  { id: 2248, name: 'CHOCOLATE COBERTURA GOTAS PISTACHE TOP HARALD 1,01 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-cobertura-gotas-pistache-top-harald.png', gtin: '7897077838598' },
  { id: 2249, name: 'CHOCOLATE FORNEÁVEL AO LEITE DOCEIRO 1,005 KILO', category: 'Doces/Frutas', price: 31.61, image: 'https://www.marquesvendaspmg.shop/images/chocolate-forneavel-ao-leite-doceiro.png', gtin: '7896463402085' },
  { id: 2250, name: 'CHOCOLATE FORNEÁVEL AVELÃ VABENE 1,010 KILO', category: 'Doces/Frutas', price: 37.22, image: 'https://www.marquesvendaspmg.shop/images/chocolate-forneavel-avela-vabene.png', gtin: '7898046911816' },
  { id: 2251, name: 'CHOCOLATE FORNEÁVEL GRANDE AVELÃ DOCEIRO 2,010 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-forneavel-grande-avela-doceiro.png' },
  { id: 2252, name: 'CHOCOLATE GRANULADO AMARGO 70% CACAU GRANULÉ MELKEN HARALD 400 G', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-granulado-amargo-70-cacau-granule-melken-harald.png', gtin: '7897077838147' },
  { id: 2253, name: 'CHOCOLATE GRANULADO CROCANTE COLORIDO CONFEITEIRO HARALD 1,010 KILO', category: 'Doces/Frutas', price: 25.22, image: 'https://www.marquesvendaspmg.shop/images/chocolate-granulado-crocante-colorido-confeiteiro-harald.png', gtin: '7897077838390' },
  { id: 2254, name: 'CHOCOLATE GRANULADO MACIO DORI 1,010 KILO', category: 'Doces/Frutas', price: 23.48, image: 'https://www.marquesvendaspmg.shop/images/chocolate-granulado-macio-dori.png', gtin: '7896058591705' },
  { id: 2255, name: 'CHOCOLATE GRANULADO MACIO GOURMET CONFEITARTE DORI 400 G', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-granulado-macio-gourmet-confeitarte-dori.png', gtin: '7896058502091' },
  { id: 2256, name: 'CHOCOLATE GRANULADO SABOR FRAMBOESA CONFEITÉ TOP HARALD 400 G', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-granulado-sabor-framboesa-confeite-top-harald.png', gtin: '7897077839199' },
  { id: 2257, name: 'CHOCOLATE GRANULADO SABOR PISTACHE CONFEITÉ TOP HARALD 400 G ', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-granulado-sabor-pistache-confeite-top-harald.png', gtin: '7897077838857' },
  { id: 2258, name: 'CHOCOLATE GRANULADO TIJOLINHO MACIO CONFEITARTE DORI 400 G', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-granulado-tijolinho-macio-confeitarte-dori.png', gtin: '7896058502022' },
  { id: 2259, name: 'CHOCOLATE MEIO AMARGO CONFEITEIRO HARALD 500 G', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-meio-amargo-confeiteiro-harald.png', gtin: '7897077838987' },
  { id: 2260, name: 'CHOCOLATE MEIO AMARGO TOP HARALD 500 G', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-meio-amargo-top-harald.png', gtin: '7897077839045' },
  { id: 2261, name: 'CHOCOLATE PEQUENO DISQUETI DORI 500 G', category: 'Doces/Frutas', price: 45.69, image: 'https://www.marquesvendaspmg.shop/images/chocolate-pequeno-disqueti-dori.png', gtin: '7896058592245' },
  { id: 2262, name: 'CHOCOLATE RALADO AO LEITE SALWARE AUTHENTIC 2,1 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-ralado-ao-leite-salware-authentic.png' },
  { id: 2263, name: 'CHOCOLATE RALADO BRANCO SALWARE AUTHENTIC 2,1 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-ralado-branco-salware-authentic.png' },
  { id: 2264, name: 'COCO RALADO FLOCADO ÚMIDO E ADOÇADO QUALICOCO 1,010 KILO', category: 'Doces/Frutas', price: 49.76, image: 'https://www.marquesvendaspmg.shop/images/coco-ralado-flocado-umido-adocado-qualicoco.png', gtin: '7896552907927' },
  { id: 2265, name: 'COCO RALADO ÚMIDO E ADOÇADO QUALICOCO 1,010 KILO', category: 'Doces/Frutas', price: 37.17, image: 'https://www.marquesvendaspmg.shop/images/coco-ralado-umido-adocado-qualicoco.png', gtin: '7896552907910' },
  { id: 2266, name: 'COOKIE CONGELADO SABOR "BAUNILHA" COM GOTAS DE CHOCOLATE FORNO DE MINAS 1 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/cookie-congelado-sabor-baunilha-com-gotas-de-chocolate-forno-de-minas.png', gtin: '7896074604649' },
  { id: 2267, name: 'COOKIE CONGELADO SABOR "CHOCOLATE" COM GOTAS DE CHOCOLATE FORNO DE MINAS 1 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/cookie-congelado-sabor-chocolate-com-gotas-de-chocolate-forno-de-minas.png' },
  { id: 2268, name: 'CREME BUENO RECHEIO ARTESANAL VABENE 1,01 KILO', category: 'Doces/Frutas', price: 48.01, image: 'https://www.marquesvendaspmg.shop/images/creme-bueno-recheio-artesanal-vabene.png', gtin: '7898046911526' },
  { id: 2269, name: 'CREME DE AMENDOIM RECHEIO ARTESANAL VABENE 1,01 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/creme-de-amendoim-recheio-artesanal-vabene.png' },
  { id: 2270, name: 'CREME DE AVELÃ COM CACAU VABENE 1,01 KILO', category: 'Doces/Frutas', price: 57.78, image: 'https://www.marquesvendaspmg.shop/images/creme-de-avela-com-cacau-vabene.png', gtin: '7898046910918' },
  { id: 2271, name: 'CREME DE AVELÃ GRANDE COM CACAU VABENE 3 KILO', category: 'Doces/Frutas', price: 135.16, image: 'https://www.marquesvendaspmg.shop/images/creme-de-avela-grande-com-cacau-vabene.png', gtin: '7898046910871' },
  { id: 2272, name: 'FUMAÇA LÍQUIDA ARRIFANA 500 ML', category: 'Doces/Frutas', price: 19.81, image: 'https://www.marquesvendaspmg.shop/images/fumaca-liquida-arrifana.png', gtin: '7896056105621' },
  { id: 2273, name: 'GELATINA ABACAXI TECNUTRI 1 KILO', category: 'Doces/Frutas', price: 18.59, image: 'https://www.marquesvendaspmg.shop/images/gelatina-abacaxi-tecnutri.png', gtin: '7898286800291' },
  { id: 2274, name: 'GELATINA CEREJA TECNUTRI 1 KILO', category: 'Doces/Frutas', price: 18.59, image: 'https://www.marquesvendaspmg.shop/images/gelatina-cereja-tecnutri.png', gtin: '7898286809140' },
  { id: 2275, name: 'GELATINA FRAMBOESA TECNUTRI 1 KILO', category: 'Doces/Frutas', price: 18.59, image: 'https://www.marquesvendaspmg.shop/images/gelatina-framboesa-tecnutri.png', gtin: '7898286800338' },
  { id: 2276, name: 'GELATINA LIMÃO TECNUTRI 1 KILO', category: 'Doces/Frutas', price: 18.59, image: 'https://www.marquesvendaspmg.shop/images/gelatina-limao-tecnutri.png', gtin: '7898286800307' },
  { id: 2277, name: 'GELATINA MORANGO TECNUTRI 1 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/gelatina-morango-tecnutri.png' },
  { id: 2278, name: 'GELATINA SEM SABOR LBS 510 G', category: 'Doces/Frutas', price: 29.42, image: 'https://www.marquesvendaspmg.shop/images/gelatina-sem-sabor-lbs.png', gtin: '7898683632464' },
  { id: 2279, name: 'GELATINA UVA TECNUTRI 1 KILO', category: 'Doces/Frutas', price: 18.59, image: 'https://www.marquesvendaspmg.shop/images/gelatina-uva-tecnutri.png', gtin: '7898286800284' },
  { id: 2280, name: 'LEITE DE COCO GRANDE CULINÁRIO QUALICOCO 1 L', category: 'Doces/Frutas', price: 21.53, image: 'https://www.marquesvendaspmg.shop/images/leite-de-coco-grande-culinario-qualicoco.png', gtin: '7896552908061' },
  { id: 2281, name: 'LEITE DE COCO INDIANO 500 ML (FDO 6 VD)', category: 'Doces/Frutas', price: 44.49, image: 'https://www.marquesvendaspmg.shop/images/leite-de-coco-indiano.png', gtin: '7898910048013' },
  { id: 2282, name: 'LEITE DE COCO PEQUENO QUALICOCO 500 ML (CX 12 VD)', category: 'Doces/Frutas', price: 86.82, image: 'https://www.marquesvendaspmg.shop/images/leite-de-coco-pequeno-qualicoco.png', gtin: '7896552901338' },
  { id: 2283, name: 'MEL JP PEREIRA 1 KILO', category: 'Doces/Frutas', price: 48.04, image: 'https://www.marquesvendaspmg.shop/images/mel-jp-pereira.png', gtin: '7898379442827' },
  { id: 2284, name: 'MORANGO CONGELADO NEWBERRY 1,02 KILO', category: 'Doces/Frutas', price: 13.63, image: 'https://www.marquesvendaspmg.shop/images/morango-congelado-newberry.png', gtin: '7898975061002' },
  { id: 2285, name: 'PAÇOQUINHA DE AMENDOIM PAÇOQUITA ROLHA EMBALADA SANTA HELENA 15 G (CX 100 UN)', category: 'Doces/Frutas', price: 44.52, image: 'https://www.marquesvendaspmg.shop/images/pacoquinha-de-amendoim-pacoquita-rolha-santa-helena.png', gtin: '7896336005917' },
  { id: 2286, name: 'PÊSSEGO EM CALDA FINÍSSIMA 485 G', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/pessego-em-calda-finissima.png', gtin: '7898920918641' },
  { id: 2287, name: 'PISTACHE CRU SEM CASCA LERYC 1 KILO', category: 'Doces/Frutas', price: 247.85, image: 'https://www.marquesvendaspmg.shop/images/pistache-cru-sem-casca-leryc.png', gtin: '7898768320132' },
  { id: 2288, name: 'POLPA DE ABACAXI COM HORTELÃ CONGELADA ICEFRUIT 100 G (CX 20 UN)', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/polpa-de-abacaxi-com-hortela-congelada-icefruit.png', gtin: '7896304220397' },
  { id: 2289, name: 'POLPA DE ABACAXI CONGELADA ICEFRUIT 100 G (CX 20 UN)', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/polpa-de-abacaxi-congelada-icefruit.png' },
  { id: 2290, name: 'POLPA DE AÇAÍ CONGELADA ICEFRUIT 100 G (CX 20 UN)', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/polpa-de-acai-congelada-icefruit.png' },
  { id: 2291, name: 'POLPA DE ACEROLA CONGELADA ICEFRUIT 100 G (CX 20 UN)', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/polpa-de-acerola-congelada-icefruit.png' },
  { id: 2292, name: 'POLPA DE CAJU CONGELADA ICEFRUIT 100 G (CX 20 UN)', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/polpa-de-caju-congelada-icefruit.png' },
  { id: 2293, name: 'POLPA DE COCO CONGELADA ICEFRUIT 100 G (CX 20 UN)', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/polpa-de-coco-congelada-icefruit.png' },
  { id: 2294, name: 'POLPA DE CUPUAÇU CONGELADA ICEFRUIT 100 G (CX 20 UN)', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/polpa-de-cupuacu-congelada-icefruit.png' },
  { id: 2295, name: 'POLPA DE MANGA CONGELADA ICEFRUIT 100 G (CX 20 UN)', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/polpa-de-manga-congelada-icefruit.png', gtin: '7896304220564' },
  { id: 2296, name: 'POLPA DE MARACUJÁ CONGELADA ICEFRUIT 100 G (CX 20 UN)', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/polpa-de-maracuja-congelada-icefruit.png' },
  { id: 2297, name: 'POLPA DE MORANGO CONGELADA ICEFRUIT 100 G (CX 20 UN)', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/polpa-de-morango-congelada-icefruit.png', gtin: '7896304220793' },
  { id: 2298, name: 'RECHEIO E COBERTURA FORNEÁVEL "ROSA" SABOR MORANGO DOCEIRO 1,005 KILO', category: 'Doces/Frutas', price: 30.65, image: 'https://www.marquesvendaspmg.shop/images/recheio-cobertura-forneavel-rosa-sabor-morango-doceiro.png', gtin: '7896463405420' },
  { id: 2299, name: 'RECHEIO E COBERTURA FORNEÁVEL SABOR DOCE DE LEITE VABENE 1,01 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/recheio-cobertura-forneavel-sabor-doce-de-leite-vabene.png' },
  { id: 2300, name: 'RECHEIO E COBERTURA FORNEÁVEL SABOR PISTACHE HARALD 1,010 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/recheio-cobertura-forneavel-sabor-pistache-harald.png', gtin: '7897077839014' },
  { id: 2301, name: 'RECHEIO E COBERTURA SABOR LEITE EM PÓ NINHO NESTLÉ 2,61 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/recheio-cobertura-sabor-leite-em-po-ninho-nestle.png', gtin: '7891000415054' },
  { id: 2302, name: 'AMACIANTE DE CARNE PENINA 1,05 KILO', category: 'Farináceos', price: 20.31, image: 'https://www.marquesvendaspmg.shop/images/amaciante-de-carne-penina.png', gtin: '7897389304002' },
  { id: 2303, name: 'AMIDO DE MILHO QUALIMAX 1 KILO', category: 'Farináceos', price: 12.21, image: 'https://www.marquesvendaspmg.shop/images/amido-de-milho-qualimax.png', gtin: '7891122113371' },
  { id: 2304, name: 'CALDO DE CARNE MAGGI 1,01 KILO', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/caldo-de-carne-maggi.png' },
  { id: 2305, name: 'CALDO DE LEGUMES PENINA 1,05 KILO', category: 'Farináceos', price: 18.88, image: 'https://www.marquesvendaspmg.shop/images/caldo-de-legumes-penina.png', gtin: '7897389303135' },
  { id: 2306, name: 'CALDO PARA FRUTOS DO MAR QUALIMAX 500 G', category: 'Farináceos', price: 16.86, image: 'https://www.marquesvendaspmg.shop/images/caldo-para-frutos-do-mar-qualimax.png', gtin: '7891122114293' },
  { id: 2307, name: 'CANJICA DE MILHO CRISTAL PQ 500 G', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/canjica-de-milho-cristal.png', gtin: '7896635501271' },
  { id: 2308, name: 'COUSCOUS LA PASTINA 500 G', category: 'Farináceos', price: 22.88, image: 'https://www.marquesvendaspmg.shop/images/couscous-la-pastina.png', gtin: '7896196061467' },
  { id: 2309, name: 'CREME DE CEBOLA TECNUTRI 1,01 KILO', category: 'Farináceos', price: 25.19, image: 'https://www.marquesvendaspmg.shop/images/creme-de-cebola-tecnutri.png', gtin: '7898286806156' },
  { id: 2310, name: 'CURAU COM LEITE LBS 1 KILO', category: 'Farináceos', price: 13.63, image: 'https://www.marquesvendaspmg.shop/images/curau-com-leite-lbs.png', gtin: '7898955143704' },
  { id: 2311, name: 'CURAU COM LEITE TECNUTRI 1 KILO', category: 'Farináceos', price: 15.03, image: 'https://www.marquesvendaspmg.shop/images/curau-com-leite-tecnutri.png', gtin: '7898286803094' },
  { id: 2312, name: 'FARINHA DE MANDIOCA TORRADA PQ 5 KILO', category: 'Farináceos', price: 52.31, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-mandioca-torrada.png' },
  { id: 2313, name: 'FARINHA DE TRIGO FLOCADA PANKO TECNUTRI 1 KILO', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-flocada-panko-tecnutri.png', gtin: '7898286800598' },
  { id: 2314, name: 'FARINHA DE TRIGO PEQUENA TIPO 1 FIDALGA 1 KILO (FDO 10 KILO)', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pequena-tipo-1-fidalga.png', gtin: '7898665611524' },
  { id: 2315, name: 'FARINHA DE TRIGO PIZZA PREMIUM REISA 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 79.22, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pizza-premium-reisa.png', gtin: '0630941772409' },
  { id: 2316, name: 'FARINHA DE TRIGO SUPERIORE W300 GLOBO 1 KILO (FDO 10 KILO)', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-superiore-w300-globo1KG.png', gtin: '7896534402686' },
  { id: 2317, name: 'FARINHA DE TRIGO SUPERIORE W300 GLOBO 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-superiore-w300-globo.png', gtin: '7896534402693' },
  { id: 2318, name: 'FAROFA DE AMENDOIM CROCANTE VABENE 1,05 KILO', category: 'Farináceos', price: 23.86, image: 'https://www.marquesvendaspmg.shop/images/farofa-de-amendoim-crocante-vabene.png', gtin: '7898046910079' },
  { id: 2319, name: 'MACARRÃO ESPAGUETE Nº 5 GRANO DURO BARILLA 500 G', category: 'Farináceos', price: 14.20, image: 'https://www.marquesvendaspmg.shop/images/macarrao-espaguete-5-grano-duro-barilla.png', gtin: '8076800195057' },
  { id: 2320, name: 'MACARRÃO ESPAGUETE Nº 8 COM OVOS CAMIL 500 G (FDO 30 PCT)', category: 'Farináceos', price: 87.23, image: 'https://www.marquesvendaspmg.shop/images/macarrao-espaguete-8-com-ovos-camil.png', gtin: '7896024210098' },
  { id: 2321, name: 'MACARRÃO ESPAGUETE Nº 8 GRANO DURO DIVELLA 500 G', category: 'Farináceos', price: 9.52, image: 'https://www.marquesvendaspmg.shop/images/macarrao-espaguete-8-grano-duro-divella.png', gtin: '8005121000085' },
  { id: 2322, name: 'MACARRÃO ESPAGUETE Nº 8 GRANO DURO VEGGIE PROTEIN RENATA 500 G', category: 'Farináceos', price: 13.53, image: 'https://www.marquesvendaspmg.shop/images/macarrao-espaguete-8-grano-duro-veggie-protein-renata.png', gtin: '7896022207625' },
  { id: 2323, name: 'MACARRÃO FETTUCCINE Nº 12 GRANO DURO DIVELLA 500 G', category: 'Farináceos', price: 9.91, image: 'https://www.marquesvendaspmg.shop/images/macarrao-fettuccine-12-grano-duro-divella.png', gtin: '8005121000122' },
  { id: 2324, name: 'MACARRÃO FUSILLI GRANO DURO TRICOLORE PETYBON 500 G (FDO 18 PCT)', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/macarrao-fusilli-grano-duro-tricolore-petybon.png' },
  { id: 2325, name: 'MACARRÃO GRAVATA COM OVOS DONA BENTA 500 G (CX 24 PCT)', category: 'Farináceos', price: 80.59, image: 'https://www.marquesvendaspmg.shop/images/macarrao-gravata-com-ovos-dona-benta.png', gtin: '7896005213902' },
  { id: 2326, name: 'MACARRÃO PARAFUSO COM OVOS CAMIL 500 G (FDO 20 PCT)', category: 'Farináceos', price: 58.16, image: 'https://www.marquesvendaspmg.shop/images/macarrao-parafuso-com-ovos-camil.png', gtin: '7896024210111' },
  { id: 2327, name: 'MACARRÃO PENNE COM OVOS CAMIL 500 G (FDO 20 PCT)', category: 'Farináceos', price: 58.16, image: 'https://www.marquesvendaspmg.shop/images/macarrao-penne-com-ovos-camil.png', gtin: '7896024210128' },
  { id: 2328, name: 'MACARRÃO PENNE RIGATE GRANO DURO BARILLA 500 G', category: 'Farináceos', price: 16.15, image: 'https://www.marquesvendaspmg.shop/images/macarrao-penne-rigate-grano-duro-barilla.png', gtin: '8076802085738' },
  { id: 2329, name: 'MACARRÃO PENNE RIGATE GRANO DURO DIVELLA 500 G', category: 'Farináceos', price: 9.52, image: 'https://www.marquesvendaspmg.shop/images/macarrao-penne-rigate-grano-duro-divella.png', gtin: '8005121000276' },
  { id: 2330, name: 'MASSA FRESCA NHOQUE DE BATATA FAMIGLIARE 500 G', category: 'Farináceos', price: 8.84, image: 'https://www.marquesvendaspmg.shop/images/massa-fresca-nhoque-de-batata-famigliare.png', gtin: '7898939091168' },
  { id: 2331, name: 'MASSA FRESCA PARA LASANHA BRASILEIRINHA 500 G', category: 'Farináceos', price: 9.40, image: 'https://www.marquesvendaspmg.shop/images/massa-fresca-para-lasanha-brasileirinha.png', gtin: '0070341832806' },
  { id: 2332, name: 'MASSA FRESCA PARA LASANHA FAMIGLIARE 500 G', category: 'Farináceos', price: 7.36, image: 'https://www.marquesvendaspmg.shop/images/massa-fresca-para-lasanha-famigliare.png', gtin: '7898939091083' },
  { id: 2333, name: 'MASSA FRESCA PARA PASTEL DISCO FAMIGLIARE 500 G', category: 'Farináceos', price: 7.02, image: 'https://www.marquesvendaspmg.shop/images/massa-fresca-para-pastel-disco-famigliare.png', gtin: '7898939091038' },
  { id: 2334, name: 'MASSA FRESCA PARA PASTEL ROLO FAMIGLIARE 1 KILO', category: 'Farináceos', price: 13.89, image: 'https://www.marquesvendaspmg.shop/images/massa-fresca-para-pastel-rolo-famigliare.png', gtin: '7898939091120' },
  { id: 2335, name: 'MASSA FRESCA TALHARIM FAMIGLIARE 500 G ', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/massa-fresca-talharim-famigliare.png', gtin: '7898939091052' },
  { id: 2336, name: 'NHOQUE DE BATATA DON RAVELLO 500 G', category: 'Farináceos', price: 9.69, image: 'https://www.marquesvendaspmg.shop/images/nhoque-de-batata-don-ravello.png', gtin: '0618341191914' },
  { id: 2337, name: 'PÃO DE ALHO RESFRIADO AURORA 340 G', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/pao-de-alho-resfriado-aurora.png', gtin: '7891164026769' },
  { id: 2338, name: 'PÃO DE QUEIJO CONGELADO AIR FRYER FORMATO WAFFLE FORNO DE MINAS 400 G', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/pao-de-queijo-congelado-air-fryer-formato-waffle-forno-de-minas.png', gtin: '7896074606384' },
  { id: 2339, name: 'PÃO DE QUEIJO CONGELADO BIG LANCHE FORNO DE MINAS 1,530 KILO', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/pao-de-queijo-congelado-big-lanche-forno-de-minas.png', gtin: '7896074603796' },
  { id: 2340, name: 'PÃO DE QUEIJO CONGELADO COQUETEL FORNO DE MINAS 1 KILO', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/pao-de-queijo-congelado-coquetel-forno-de-minas.png', gtin: '7896074600085' },
  { id: 2341, name: 'PÃO DE QUEIJO CONGELADO E ASSADO RECHEADO COM REQUEIJÃO FORNO DE MINAS 540 G', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/pao-de-queijo-congelado-assado-recheado-com-requeijao-forno-de-minas.png', gtin: '7896074605974' },
  { id: 2342, name: 'PÃO DE QUEIJO CONGELADO E ASSADO SUPER LANCHE FORNO DE MINAS 560 G', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/pao-de-queijo-congelado-assado-super-lanche-forno-de-minas.png', gtin: '7896074602713' },
  { id: 2343, name: 'PÃO DE QUEIJO CONGELADO MAX LANCHE FORNO DE MINAS 1 KILO', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/pao-de-queijo-congelado-max-lanche-forno-de-minas.png' },
  { id: 2344, name: 'PÃO DE QUEIJO CONGELADO SUPER LANCHE FORNO DE MINAS 1 KILO', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/pao-de-queijo-congelado-super-lanche-forno-de-minas.png', gtin: '7896074600016' },
  { id: 2345, name: 'PÃO DE QUEIJO CONGELADO TRADICIONAL FORNO DE MINAS 1 KILO', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/pao-de-queijo-congelado-tradicional-forno-de-minas.png', gtin: '7896074602935' },
  { id: 2346, name: 'PÃO DE QUEIJO GRANDE CONGELADO PRIME BAKER 85 G 1 KILO', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/pao-de-queijo-grande-congelado-prime-baker.png', gtin: '7898971833023' },
  { id: 2347, name: 'PÃO DE QUEIJO MÉDIO CONGELADO PRIME BAKER 25 G 1 KILO', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/pao-de-queijo-medio-congelado-prime-baker.png', gtin: '7898971833016' },
  { id: 2348, name: 'PÃO DE QUEIJO PEQUENO CONGELADO PRIME BAKER 15 G 1 KILO', category: 'Farináceos', price: 19.80, image: 'https://www.marquesvendaspmg.shop/images/pao-de-queijo-pequeno-congelado-prime-baker.png', gtin: '7898971833009' },
  { id: 2349, name: 'SAL DE PARRILLA PARA CHURRASCO LEBRE 1 KILO (CX 10 PCT)', category: 'Farináceos', price: 59.98, image: 'https://www.marquesvendaspmg.shop/images/sal-de-parrilla-para-churrasco-lebre.png', gtin: '7896110196367' },
  { id: 2350, name: 'SAL DE PARRILLA PARA CHURRASCO LEBRE 1,1 KILO', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/sal-de-parrilla-para-churrasco-lebre.png', gtin: '7896110196374' },
  { id: 2351, name: 'SAL GROSSO PARA CHURRASCO LEBRE 1,1 KILO', category: 'Farináceos', price: 15.79, image: 'https://www.marquesvendaspmg.shop/images/sal-grosso-para-churrasco-lebre1.png', gtin: '7896110196381' },
  { id: 2352, name: 'SAL SACHÊ REFINADO IODADO E GROSSO CISNE 1 G (CX 1000 UN)', category: 'Farináceos', price: 26.54, image: 'https://www.marquesvendaspmg.shop/images/sal-sache-refinado-iodado-grosso-cisne.png', gtin: '7896035271514' },
  { id: 2353, name: 'TAPIOCA OISHII 1 KILO', category: 'Farináceos', price: 7.03, image: 'https://www.marquesvendaspmg.shop/images/tapioca-oishii.png', gtin: '7898948218723' },
  { id: 2354, name: 'PANO MULTIUSO AZUL BOBINA 50 UNIDADES 28 CM X 25 CM LIFE CLEAN', category: 'Higiene', price: 24.49, image: 'https://www.marquesvendaspmg.shop/images/pano-multiuso-azul-bobina-life-clean.png', gtin: '7908182700264' },
  { id: 2355, name: 'ALGAS MARINHAS YAKI SUSHI NORI GOLD OSARA 125 G', category: 'Orientais', price: 0, image: 'https://www.marquesvendaspmg.shop/images/algas-marinhas-yaki-sushi-nori-gold-osara.png', gtin: '7901088000001' },
  { id: 2356, name: 'GENGIBRE EM CONSERVA TRADICIONAL KARUI 1,01 KILO', category: 'Orientais', price: 0, image: 'https://www.marquesvendaspmg.shop/images/gengibre-em-conserva-tradicional-karui.png', gtin: '7898270969997' },
  { id: 2357, name: 'LICHIA EM CALDA PREMIUM BARÃO LALI 567 G', category: 'Orientais', price: 0, image: 'https://www.marquesvendaspmg.shop/images/lichia-em-calda-premium-barao-lali.png', gtin: '7898904039607' },
  { id: 2358, name: 'TEMPERO REALÇADOR DE SABOR GLUTAMATO MONOSSÓDICO BRASILSECO 1 KILO', category: 'Orientais', price: 22.52, image: 'https://www.marquesvendaspmg.shop/images/tempero-realçador-de-sabor-glutamato-monossodico-brasilseco.png', gtin: '7898632341799' },
  { id: 2359, name: 'WASABI EM PÓ PREMIUM TAICHI 1,01 KILO', category: 'Orientais', price: 0, image: 'https://www.marquesvendaspmg.shop/images/wasabi-em-po-premium-taichi.png', gtin: '7898913505384' },
  { id: 2360, name: 'BOLINHO DE BACALHAU CONGELADO FISH MARIA 250 G', category: 'Salgados', price: 21.49, image: 'https://www.marquesvendaspmg.shop/images/bolinho-de-bacalhau-congelado-fish-maria.png', gtin: '0609963735419' },
  { id: 2361, name: 'BOLINHO DE BACALHAU PRÉ-FRITOS CONGELADOS NORONHA 300 G', category: 'Salgados', price: 32.65, image: 'https://www.marquesvendaspmg.shop/images/bolinho-de-bacalhau-pre-fritos-congelados-noronha.png', gtin: '7898635720515' },
  { id: 2362, name: 'BOLINHO DE CAMARÃO COM CREAM CHEESE CONGELADO FISH MARIA 250 G', category: 'Salgados', price: 0, image: 'https://www.marquesvendaspmg.shop/images/bolinho-de-camarao-com-cream-cheese-congelado-fish-maria.png', gtin: '0040141284310' },
  { id: 2363, name: 'BOLINHO DE SALMÃO COM CREAM CHEESE CONGELADO FISH MARIA 250 G', category: 'Salgados', price: 24.36, image: 'https://www.marquesvendaspmg.shop/images/bolinho-de-salmao-com-cream-cheese-congelado-fish-maria.png', gtin: '0631911872310' },
  { id: 2364, name: 'CAMAFEU DE CAMARÃO EMPANADO COM REQUEIJÃO CONGELADO FISH MARIA 300 G ', category: 'Salgados', price: 25.10, image: 'https://www.marquesvendaspmg.shop/images/camafeu-de-camarao-empanado-com-requeijao-congelado-fish-maria.png', gtin: '0631430475542' },
  { id: 2365, name: 'MINI SMOKY CHEESE DONUTS PICKERS MCCAIN 1 KILO (CX 6 PCT)', category: 'Salgados', price: 0, image: 'https://www.marquesvendaspmg.shop/images/mini-smoky-cheese-donuts-pickers-mccain.png', gtin: '8710438127201' },
  { id: 2366, name: 'NACHO CHEESE TRIANGLES CONGELADOS PRÉ-FRITOS EMPANADOS RECHEADOS COM QUEIJO GOUDA E CHEDDAR PICKERS MCCAIN 1 KILO (CX 6 PCT)', category: 'Salgados', price: 0, image: 'https://www.marquesvendaspmg.shop/images/nacho-cheese-triangles-congelados-pre-fritos-recheados-com-queijo-gouda-cheddar-pickers-mccain.png' },
  { id: 2367, name: 'QUEIJO CRISPY BURGER SEARA GOURMET 100 G (CX 26 UN)', category: 'Salgados', price: 120.58, image: 'https://www.marquesvendaspmg.shop/images/queijo-crispy-burger-seara-gourmet.png', gtin: '7894904279678' },
  { id: 2368, name: 'ACÉM BOVINO CONGELADO EM CUBOS ALFAMA 2 KILO', category: 'Derivados de Bovino', price: 88.39, image: 'https://www.marquesvendaspmg.shop/images/acem-bovino-congelado-em-cubos-alfama-2-kg-cx-3-pct.webp', gtin: '7898978666075' },
  { id: 2369, name: 'ACÉM BOVINO RESFRIADO JORDANÉSIA 12 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/acem-bovino-resfriado-jordanesia-12-kg-cx-24-kg.webp' },
  { id: 2370, name: 'AÇÚCAR REFINADO DA BARRA 1 KILO (FDO 10 PCT)', category: 'Doces/Frutas', price: 39.48, image: 'https://www.marquesvendaspmg.shop/images/acucar-refinado-da-barra-1-kg-fdo-10-pct.webp', gtin: '7896032501010' },
  { id: 2372, name: 'ALCACHOFRA CORAÇÃO CORTADO DI SALERNO 2,5 KILO', category: 'Derivados de Vegetal', price: 96.02, image: 'https://www.marquesvendaspmg.shop/images/alcachofra-coracao-cortado-di-salerno-25-kg-cx-6-lt.jpg' },
  { id: 2373, name: 'ALCATRA COM MAMINHA BOVINA RESFRIADA MATOSO 5 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/alcatra-com-maminha-bovina-resfriada-matoso-5-kg-cx-25-kg.webp' },
  { id: 2374, name: 'ALCATRA COM MAMINHA BOVINA RESFRIADA NOSSO BEEF FRIGO NOSSO 7 KG', category: 'Derivados de Bovino', price: 55.97, image: 'https://www.marquesvendaspmg.shop/images/alcatra-com-maminha-bovina-resfriada-nosso-beef-frigo-nosso-7-kg-cx-23-kg.webp' },
  { id: 2375, name: 'ALGA MARINHA YAKI SUSHI NORI BLUE TAICHI 140 G', category: 'Orientais', price: 0, image: 'https://www.marquesvendaspmg.shop/images/alga-marinha-yaki-sushi-nori-blue-taichi-140-g-cx-70-pct.webp', gtin: '6975809031019' },
  { id: 2376, name: 'ALGA MARINHA YAKI SUSHI NORI GREEN MAKI 140 G', category: 'Orientais', price: 0, image: 'https://www.marquesvendaspmg.shop/images/alga-marinha-yaki-sushi-nori-green-maki-140-g-cx-80-pct.webp', gtin: '7898683520853' },
  { id: 2377, name: 'ALHO FRITO FINO LBS 500 G', category: 'Derivados de Vegetal', price: 17.94, image: 'https://www.marquesvendaspmg.shop/images/alho-frito-fino-lbs-500-g-cx-16-pct.webp', gtin: '7898683634437' },
  { id: 2378, name: 'ALHO INTEIRO DESCASCADO CONGELADO ATIGEL 1,02 KILO', category: 'Derivados de Vegetal', price: 20.75, image: 'https://www.marquesvendaspmg.shop/images/alho-inteiro-descascado-congelado-atigel-102-kg-cx-10-pct.webp', gtin: '7896532107361' },
  { id: 2379, name: 'ALICHE ARGENTINO A VÁCUO DI SALERNO 1 KILO', category: 'Derivados do Mar', price: 259.84, image: 'https://www.marquesvendaspmg.shop/images/aliche-argentino-a-vacuo-di-salerno-1-kg-cx-10-pct.webp', gtin: '7897118402566' },
  { id: 2380, name: 'AMENDOIM TORRADO GRANULADO XERÉM BRASILSECO 1 KILO', category: 'Doces/Frutas', price: 20.81, image: 'https://www.marquesvendaspmg.shop/images/amendoim-torrado-granulado-xerem-brasilseco-1-kg-cx-10-pct.webp', gtin: '7898796770008' },
  { id: 2381, name: 'AMORA CONGELADA NEWBERRY 1,02 KILO', category: 'Doces/Frutas', price: 21.53, image: 'https://www.marquesvendaspmg.shop/images/amora-congelada-newberry-102-kg-cx-10-pct.webp', gtin: '0631911797101' },
  { id: 2382, name: 'APRESUNTADO FATIADO PAMPLONA 500 G', category: 'Derivados de Suíno', price: 13.77, image: 'https://www.marquesvendaspmg.shop/images/apresuntado-fatiado-pamplona-500-g-cx-24-pct.webp', gtin: '7896716311027' },
  { id: 2383, name: 'APRESUNTADO PAMPLONA 3,5 KILO', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/apresuntado-pamplona-35-kg-cx-4-pc.webp', gtin: '7896716311140' },
  { id: 2384, name: 'ARANHA DA ALCATRA BOVINA CONGELADA BOI BRASIL 2 KG', category: 'Derivados de Bovino', price: 39.36, image: 'https://www.marquesvendaspmg.shop/images/aranha-da-alcatra-bovina-congelada-boi-brasil-2-kg-cx-26-kg.webp' },
  { id: 2385, name: 'ARROZ BASMATI LA PASTINA 500 G', category: 'Derivados de Vegetal', price: 16.62, image: 'https://www.marquesvendaspmg.shop/images/arroz-basmati-la-pastina-500-g-cx-12-pct.webp', gtin: '7896196069371' },
  { id: 2386, name: 'ARROZ INTEGRAL SOLITO 1 KILO (FDO 10 PCT)', category: 'Derivados de Vegetal', price: 60.23, image: 'https://www.marquesvendaspmg.shop/images/arroz-integral-solito-1-kg-fdo-10-pct.webp', gtin: '7896062601063' },
  { id: 2387, name: 'ASAS DE FRANGO CONGELADAS COPACOL (CX 16 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/asas-de-frango-congeladas-copacol-cx-16-kg.webp' },
  { id: 2389, name: 'AZEITE COMPOSTO TEMPERO LEMON PEPPER E PIMENTA CALABRESA FELICITÁ 500 ML', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/azeite-composto-tempero-lemon-pepper-e-pimenta-calabresa-felicita-500-ml-cx-12-vd.webp', gtin: '7898965505882' },
  { id: 2391, name: 'AZEITE DE OLIVA EXTRA VIRGEM O-LIVE 450 ML', category: 'Derivados de Vegetal', price: 27.27, image: 'https://www.marquesvendaspmg.shop/images/azeite-de-oliva-extra-virgem-olive-450-ml-cx-12-vd.webp', gtin: '7804622380587' },
  { id: 2393, name: 'AZEITE DE OLIVA MÉDIO EXTRA VIRGEM BORGES 2 L', category: 'Derivados de Vegetal', price: 103.75, image: 'https://www.marquesvendaspmg.shop/images/azeite-de-oliva-medio-extra-virgem-borges-2-l-cx-6-gl.webp', gtin: '8410179099972' },
  { id: 2394, name: 'AZEITE DE OLIVA MÉDIO TIPO ÚNICO GALLO 2 L', category: 'Derivados de Vegetal', price: 103.75, image: 'https://www.marquesvendaspmg.shop/images/azeite-de-oliva-medio-tipo-unico-gallo-2-l-cx-6-gl.webp', gtin: '5601252107230' },
  { id: 2395, name: 'AZEITE DE OLIVA PEQUENO TIPO ÚNICO GALLO 250 ML', category: 'Derivados de Vegetal', price: 15.97, image: 'https://www.marquesvendaspmg.shop/images/azeite-de-oliva-pequeno-tipo-unico-gallo-250-ml-cx-20-vd.webp', gtin: '5601252106288' },
  { id: 2398, name: 'AZEITONA PRETA GRAÚDA 12 X 16 AZAPA TOZZI 1,8 KILO', category: 'Derivados de Vegetal', price: 86.18, image: 'https://www.marquesvendaspmg.shop/images/azeitona-preta-grauda-12-x-16-azapa-tozzi-18-kg-cx-4-bd.webp', gtin: '7898598810551' },
  { id: 2400, name: 'AZEITONA PRETA MÉDIA 20 X 24 TOZZI 1.8 KILO', category: 'Derivados de Vegetal', price: 56.86, image: 'https://www.marquesvendaspmg.shop/images/azeitona-preta-media-20-x-24-tozzi-18-kg-cx-4-bd.webp', gtin: '7898909755342' },
  { id: 2401, name: 'AZEITONA PRETA MÉDIA 20 X 28 RAINHA (BD 2 KILO)', category: 'Derivados de Vegetal', price: 49.41, image: 'https://www.marquesvendaspmg.shop/images/azeitona-preta-media-20-x-28-rainha-bd-2-kg.webp', gtin: '7898972302054' },
  { id: 2402, name: 'AZEITONA VERDE FATIADA TOZZI 1.8 KILO', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/azeitona-verde-fatiada-tozzi-18-kg-cx-4-bd.webp', gtin: '7898909755304' },
  { id: 2403, name: 'AZEITONA VERDE GRAÚDA 12 X 16 TOZZI 1.8 KILO', category: 'Derivados de Vegetal', price: 47.22, image: 'https://www.marquesvendaspmg.shop/images/azeitona-verde-grauda-12-x-16-tozzi-18-kg-cx-4-bd.webp', gtin: '7898909755427' },
  { id: 2404, name: 'AZEITONA VERDE MÉDIA 20 X 24 TOZZI (BARRICA 40 KILO)', category: 'Derivados de Vegetal', price: 633.74, image: 'https://www.marquesvendaspmg.shop/images/azeitona-verde-media-20-x-24-tozzi-barrica-40-kg.webp', gtin: '7898598810384' },
  { id: 2405, name: 'AZEITONA VERDE MÉDIA 20 X 24 TOZZI (BD GRANDE 12 KILO)', category: 'Derivados de Vegetal', price: 224.09, image: 'https://www.marquesvendaspmg.shop/images/azeitona-verde-media-20-x-24-tozzi-bd-grande-12-kg.webp', gtin: '7898598811343' },
  { id: 2406, name: 'AZEITONA VERDE RECHEADA TOZZI 1.8 KILO', category: 'Derivados de Vegetal', price: 52.77, image: 'https://www.marquesvendaspmg.shop/images/azeitona-verde-recheada-tozzi-18-kg-cx-4-bd.webp', gtin: '7898909755670' },
  { id: 2407, name: 'AZEITONA VERDE SEM CAROÇO TOZZI (BD GRANDE 12 KILO)', category: 'Derivados de Vegetal', price: 298.60, image: 'https://www.marquesvendaspmg.shop/images/azeitona-verde-sem-caroco-tozzi-bd-grande-12-kg.webp', gtin: '7898598811374' },
  { id: 2408, name: 'AZEITONA VERDE SEM CAROÇO TOZZI 1.8 KILO', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/azeitona-verde-sem-caroco-tozzi-18-kg-cx-4-bd.webp', gtin: '7898909755663' },
  { id: 2409, name: 'BACALHAU POLACA DO ALASCA SALGADO SECO FILÉ EM PEDAÇOS DALIAN GOURMET 5 KILO', category: 'Derivados do Mar', price: 0, image: 'https://www.marquesvendaspmg.shop/images/bacalhau-polaca-do-alasca-salgado-seco-file-em-pedacos-dalian-gourmet-5-kg-cx-2-pct.jpg', gtin: '7899657213467' },
  { id: 2410, name: 'BACALHAU POLACA DO ALASCA SALGADO SECO FILÉ EM PEDAÇOS SEAPRO 5 KILO', category: 'Derivados do Mar', price: 0, image: 'https://www.marquesvendaspmg.shop/images/bacalhau-polaca-do-alasca-salgado-seco-file-em-pedacos-seapro-5-kg-cx-2-pct.webp', gtin: '6971380672825' },
  { id: 2411, name: 'BACON EM CUBOS PALETA SABOR MINEIRO 1 KILO', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/bacon-em-cubos-paleta-sabor-mineiro-1-kg-cx-20-pct.webp', gtin: '7898968889316' },
  { id: 2412, name: 'BACON FATIADO "PALETA" SABOR MINEIRO 1 KILO', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/bacon-fatiado-paleta-sabor-mineiro-1-kg-cx-20-pct.webp', gtin: '7898968889323' },
  { id: 2413, name: 'BACON FATIADO "PAPADA" SABOR MINEIRO 1 KILO', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/bacon-fatiado-papada-sabor-mineiro-1-kg-cx-20-pct.webp', gtin: '0619205046425' },
  { id: 2414, name: 'BACON FATIADO PALETA E PAPADA EXTRA FINO MISTER BEEF 1 KILO', category: 'Derivados de Suíno', price: 48.63, image: 'https://www.marquesvendaspmg.shop/images/bacon-fatiado-paleta-e-papada-extra-fino-mister-beef-1-kg-cx-18-pct.webp', gtin: '7896780400900' },
  { id: 2415, name: 'BACON PALETA LACTOFRIOS 1.5 KG', category: 'Derivados de Suíno', price: 21.32, image: 'https://www.marquesvendaspmg.shop/images/bacon-paleta-lactofrios-15-kg-cx-15-kg.png', gtin: '7898913656864' },
  { id: 2416, name: 'BANHA UAI DAS GERAIS 400 G', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/banha-uai-das-gerais-400-g-cx-24-pt.webp', gtin: '7898187921088' },
  { id: 2417, name: 'BARRIGA SUÍNA CONGELADA FRIELLA 5 KG', category: 'Derivados de Suíno', price: 18.39, image: 'https://www.marquesvendaspmg.shop/images/barriga-suina-congelada-friella-5-kg-cx-21-kg.webp' },
  { id: 2418, name: 'BARRIGA SUÍNA CONGELADA GOLD MEAT 5 KG', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/barriga-suina-congelada-gold-meat-5-kg-cx-24-kg.webp', gtin: '7896376965042' },
  { id: 2419, name: 'BARRIGA SUÍNA CONGELADA MY PORK 3 KG', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/barriga-suina-congelada-my-pork-3-kg-cx-18-kg.webp', gtin: '7898727250760' },
  { id: 2420, name: 'BARRIGA SUÍNA CONGELADA TCHÊ 5 KG', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/barriga-suina-congelada-tche-5-kg-cx-19-kg.webp', gtin: '7898665250983' },
  { id: 2421, name: 'BATATA PALHA TRADICIONAL LEVE MAIS 500 G', category: 'Derivados de Vegetal', price: 9.83, image: 'https://www.marquesvendaspmg.shop/images/batata-palha-tradicional-leve-mais-500-g-fdo-20-pct.webp', gtin: '0615230002740' },
  { id: 2422, name: 'BATATA PALITO CONGELADA PRÉ FRITA 10 MM CORTE TRADICIONAL CRISPY COATED FARM FRITES 2 KILO (CX 6 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-10-mm-corte-tradicional-crispy-coated-farm-frites-2-kg-cx-6-pct.webp', gtin: '8710679006396' },
  { id: 2423, name: 'BATATA PALITO CONGELADA PRÉ FRITA 10 MM CORTE TRADICIONAL SURECRISP MAX WITH EXTRA CRUNCH MCCAIN 2,5 KILO (CX 4 PCT)', category: 'Derivados de Vegetal', price: 190.50, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-10-mm-corte-tradicional-surecrisp-max-with-extra-crunch-mccain-25-kg-cx-4-pct.webp', gtin: '8710438126549' },
  { id: 2424, name: 'BATATA PALITO CONGELADA PRÉ FRITA 7 MM CORTE FINO CRISPY COATED FARM FRITES 2 KILO (CX 6 PCT)', category: 'Derivados de Vegetal', price: 229.79, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-7-mm-corte-fino-crispy-coated-farm-frites-2-kg-cx-6-pct.webp', gtin: '8710679034344' },
  { id: 2425, name: 'BATATA PALITO CONGELADA PRÉ FRITA 7 MM CORTE FINO FARM FRITES 2,5 KILO (CX 5 PCT)', category: 'Derivados de Vegetal', price: 165.66, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-7-mm-corte-fino-farm-frites-25-kg-cx-5-pct.webp', gtin: '8710679156442' },
  { id: 2426, name: 'BATATA PALITO CONGELADA PRÉ FRITA 7 MM CORTE FINO SURECRISP EXTRA CROCANTE MCCAIN 2,25 KILO (CX 8 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-7-mm-corte-fino-surecrisp-extra-crocante-mccain-225-kg-cx-8-pct.webp' },
  { id: 2427, name: 'BATATA PALITO CONGELADA PRÉ FRITA 9 MM "COM CASCA" CORTE TRADICIONAL STEALTH FRIES COBERTURA CROCANTE LAMBWESTON 2,5 KILO (CX 6 PCT)', category: 'Derivados de Vegetal', price: 225.82, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-9-mm-com-casca-corte-tradicional-stealth-fries-cobertura-crocante-lambweston-25-kg-cx-6-pct.webp', gtin: '7791688888341' },
  { id: 2428, name: 'BATATA PALITO CONGELADA PRÉ FRITA 9 MM CORTE TRADICIONAL SHAMS 2 KILO (CX 5 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-9-mm-corte-tradicional-shams-2-kg-cx-5-pct.webp', gtin: '10630941744847' },
  { id: 2429, name: 'BATATA PALITO CONGELADA PRÉ FRITA 9 X 18 MM STEAKHOUSE FARM FRITES 2,5 KILO (CX 5 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-9-x-18-mm-steakhouse-farm-frites-25-kg-cx-5-pct.webp', gtin: '8710679156503' },
  { id: 2430, name: 'BATATA PALITO CONGELADA PRÉ FRITA COM CASCA 9 X 18 MM ONDULADA BEM BRASIL 2 KILO (CX 7 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-com-casca-9-x-18-mm-ondulada-bem-brasil-2-kg-cx-7-pct.webp', gtin: '7898921567534' },
  { id: 2431, name: 'BATATA PALITO CONGELADA PRÉ FRITA CRINKLE FRIES ONDULADA FARM FRITES 2,5 KILO (CX 5 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-crinkle-fries-ondulada-farm-frites-25-kg-cx-5-pct.webp', gtin: '8710679156473' },
  { id: 2433, name: 'BRÓCOLIS CONGELADO ARRICO 2 KILO (CX 5 PCT)', category: 'Derivados de Vegetal', price: 114.60, image: 'https://www.marquesvendaspmg.shop/images/brocolis-congelado-arrico-2-kg-cx-5-pct.webp', gtin: '0602883520493' },
  { id: 2434, name: 'BRÓCOLIS CONGELADO ATIGEL 2 KILO (CX 5 PCT)', category: 'Derivados de Vegetal', price: 111.93, image: 'https://www.marquesvendaspmg.shop/images/brocolis-congelado-atigel-2-kg-cx-5-pct.webp' },
  { id: 2435, name: 'CAFÉ EXTRA FORTE ALMOFADA SOLLUS 500 G (FDO 10 PCT)', category: 'Derivados de Vegetal', price: 170.97, image: 'https://www.marquesvendaspmg.shop/images/cafe-extra-forte-almofada-sollus-500-g-fdo-10-pct.webp', gtin: '7896279601535' },
  { id: 2436, name: 'CAFÉ TRADICIONAL A VÁCUO MELITTA 500 G (CX 20 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/cafe-tradicional-a-vacuo-melitta-500-g-cx-20-pct.webp', gtin: '7891021006125' },
  { id: 2438, name: 'CALABRESA FATIADA CONGELADA SEARA 1 KILO', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/calabresa-fatiada-congelada-seara-1-kg-cx-8-pct.webp', gtin: '7894904604241' },
  { id: 2439, name: 'CALABRESA RETA FRICASA 2,5 KILO', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/calabresa-reta-fricasa-25-kg-cx-4-pct.webp', gtin: '7897177452304' },
  { id: 2440, name: 'CALABRESA RETA SADIA FOOD SERVICE 2,5 KILO', category: 'Derivados de Suíno', price: 59.19, image: 'https://www.marquesvendaspmg.shop/images/calabresa-reta-sadia-food-service-25-kg-cx-3-pct.webp', gtin: '7891515617080' },
  { id: 2441, name: 'CAMARÃO CONGELADO DESCASCADO CINZA PALEMON 1 KILO', category: 'Derivados do Mar', price: 92.61, image: 'https://www.marquesvendaspmg.shop/images/camarao-congelado-descascado-cinza-palemon-1-kg-cx-15-pct.webp', gtin: '7898968485150' },
  { id: 2442, name: 'CANJICA DE MILHO CRISTAL KISABOR 400 G', category: 'Derivados de Vegetal', price: 3.68, image: 'https://www.marquesvendaspmg.shop/images/canjica-de-milho-cristal-kisabor-400-g-fdo-24-pct.png', gtin: '7898416520655' },
  { id: 2443, name: 'CANUDO BIODEGRADÁVEL GOLDENPLAST 100 UN', category: 'Acessórios', price: 6.33, image: 'https://www.marquesvendaspmg.shop/images/canudo-biodegradavel-goldenplast-100-un-cx-30-pct.webp', gtin: '7896668028295' },
  { id: 2444, name: 'CAPA DE FILÉ BOVINA RESFRIADA MATOSO 1.3 KILO', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/capa-de-file-bovina-resfriada-matoso-13-kg-cx-25-kg.jpg' },
  { id: 2445, name: 'CARNE SECA BOVINA COZIDA DESFIADA VAPZA 1 KILO', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/carne-seca-bovina-cozida-desfiada-vapza-1-kg-cx-8-pct.webp', gtin: '7897122608312' },
  { id: 2446, name: 'CARNE SECA BOVINA GRANDE DIANTEIRO COOPER CHARQUE 5 KILO', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/carne-seca-bovina-grande-dianteiro-cooper-charque-5-kg-cx-6-pct.webp', gtin: '7898965872403' },
  { id: 2447, name: 'CARNE SECA BOVINA GRANDE TRASEIRO COOPER CHARQUE 5 KILO', category: 'Derivados de Bovino', price: 276.49, image: 'https://www.marquesvendaspmg.shop/images/carne-seca-bovina-grande-traseiro-cooper-charque-5-kg-cx-6-pct.webp', gtin: '7898965872458' },
  { id: 2448, name: 'CARNE SECA BOVINA GRANDE TRASEIRO VILHETO 5 KILO', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/carne-seca-bovina-grande-traseiro-vilheto-5-kg-cx-2-pct.webp', gtin: '7898937082175' },
  { id: 2449, name: 'CARNE SECA BOVINA PEQUENA TRASEIRO CAMBUÍ 1 KILO', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/carne-seca-bovina-pequena-traseiro-cambui-1-kg-cx-30-pct.webp', gtin: '7898537400621' },
  { id: 2450, name: 'CARNE SECA BOVINA PEQUENA TRASEIRO COOPER CHARQUE 1 KILO', category: 'Derivados de Bovino', price: 57.30, image: 'https://www.marquesvendaspmg.shop/images/carne-seca-bovina-pequena-traseiro-cooper-charque-1-kg-cx-10-pct.webp', gtin: '7898965872441' },
  { id: 2451, name: 'CARNE SECA SUÍNA DIANTEIRO SEARA 3 KILO', category: 'Derivados de Suíno', price: 97.17, image: 'https://www.marquesvendaspmg.shop/images/carne-seca-suina-dianteiro-seara-3-kg-cx-10-pct.webp', gtin: '7894904272402' },
  { id: 2452, name: 'CATCHUP ORIGINAL CEPÊRA 1,1 KILO', category: 'Derivados de Vegetal', price: 19.54, image: 'https://www.marquesvendaspmg.shop/images/catchup-original-cepera-11-kg-cx-6-bag.webp', gtin: '7896025806009' },
  { id: 2453, name: 'CATCHUP SACHÊ BOM SABOR 7 G (CX 182 UN)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/catchup-sache-bom-sabor-7-g-cx-182-un.webp' },
  { id: 2454, name: 'CHAMPIGNON INTEIRO YGUARA 2 KILO', category: 'Derivados de Vegetal', price: 87.28, image: 'https://www.marquesvendaspmg.shop/images/champignon-inteiro-yguara-2-kg-cx-4-bd.webp', gtin: '7893595129187' },
  { id: 2455, name: 'CHICKEN DE FRANGO EMPANADO CONGELADO AUROGGETS AURORA 2 KILO (CX 3 PCT)', category: 'Derivados de Ave', price: 120.66, image: 'https://www.marquesvendaspmg.shop/images/chicken-de-frango-empanado-congelado-auroggets-aurora-2-kg-cx-3-pct.webp', gtin: '7891164110734' },
  { id: 2456, name: 'CHOCOLATE AO LEITE GENUINE 2,1 KILO', category: 'Doces/Frutas', price: 128.76, image: 'https://www.marquesvendaspmg.shop/images/chocolate-ao-leite-genuine-21-kg-cx-6-un.webp', gtin: '7896036096925' },
  { id: 2457, name: 'CHOCOLATE AO LEITE MOEDAS GENUINE 2.05 KILO', category: 'Doces/Frutas', price: 129.14, image: 'https://www.marquesvendaspmg.shop/images/chocolate-ao-leite-moedas-genuine-205-kg-cx-5-pct.webp', gtin: '7896036099353' },
  { id: 2458, name: 'CHOCOLATE BLEND MELKEN HARALD 2,1 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-blend-melken-harald-21-kg-cx-6-un.webp', gtin: '7897077831520' },
  { id: 2459, name: 'CHOCOLATE BRANCO GENUINE 2,1 KILO', category: 'Doces/Frutas', price: 150.96, image: 'https://www.marquesvendaspmg.shop/images/chocolate-branco-genuine-21-kg-cx-6-un.webp', gtin: '7896036096949' },
  { id: 2460, name: 'CHOCOLATE BRANCO MOEDAS GENUINE 2.05 KILO', category: 'Doces/Frutas', price: 152.25, image: 'https://www.marquesvendaspmg.shop/images/chocolate-branco-moedas-genuine-205-kg-cx-5-pct.webp', gtin: '7896036099346' },
  { id: 2461, name: 'CHOCOLATE CHOCOCANDY DORI 450 G', category: 'Doces/Frutas', price: 20.74, image: 'https://www.marquesvendaspmg.shop/images/chocolate-chococandy-dori-450-g-cx-14-pct.webp', gtin: '7896058503265' },
  { id: 2462, name: 'CHOCOLATE COBERTURA GANACHE AVELÃ MELKEN HARALD 4 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-cobertura-ganache-avela-melken-harald-4-kg-cx-4-bd.webp', gtin: '7897077834828' },
  { id: 2463, name: 'CHOCOLATE COBERTURA GOTAS BRANCO TOP HARALD 2,050 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-cobertura-gotas-branco-top-harald-2050-kg-cx-5-pct.webp', gtin: '7897077837270' },
  { id: 2464, name: 'CHOCOLATE COBERTURA GOTAS MEIO AMARGO TOP HARALD 2,050 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-cobertura-gotas-meio-amargo-top-harald-2050-kg-cx-5-pct.webp', gtin: '7897077837287' },
  { id: 2465, name: 'CHOCOLATE COBERTURA GOTAS MORANGO TOP HARALD 1,01 KILO', category: 'Doces/Frutas', price: 38.78, image: 'https://www.marquesvendaspmg.shop/images/chocolate-cobertura-gotas-morango-top-harald-101-kg-cx-10-pct.webp', gtin: '7897077839229' },
  { id: 2466, name: 'CHOCOLATE FORNEÁVEL AO LEITE CATUPIRY 1,010 KILO', category: 'Doces/Frutas', price: 44.72, image: 'https://www.marquesvendaspmg.shop/images/chocolate-forneavel-ao-leite-catupiry-1010-kg-cx-6-bis.webp', gtin: '7896353303195' },
  { id: 2467, name: 'CHOCOLATE FORNEÁVEL AVELÃ CATUPIRY 1,010 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-forneavel-avela-catupiry-1010-kg-cx-6-bis.webp', gtin: '7896353303188' },
  { id: 2468, name: 'CHOCOLATE FORNEÁVEL BRANCO DOLCI SCALA 1,005 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-forneavel-branco-dolci-scala-1005-kg-cx-8-bis.webp', gtin: '7898039680712' },
  { id: 2469, name: 'CHOCOLATE FORNEÁVEL GRANDE AVELÃ CONFEITEIRO HARALD 2,010 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-forneavel-grande-avela-confeiteiro-harald-2010-kg-cx-6-bis.webp', gtin: '7897077839021' },
  { id: 2470, name: 'CHOCOLATE GRANDE GRANULADO CROCANTE CONFEITEIRO HARALD 2,010 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-grande-granulado-crocante-confeiteiro-harald-2010-kg-cx-5-pct.webp', gtin: '7897077838420' },
  { id: 2471, name: 'CHOCOLATE GRANDE GRANULADO MACIO CONFEITEIRO HARALD 2,010 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-grande-granulado-macio-confeiteiro-harald-2010-kg-cx-5-pct.webp', gtin: '7897077839458' },
  { id: 2472, name: 'CHOCOLATE GRANULADO AO LEITE GRANULÉ MELKEN HARALD 400 G', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-granulado-ao-leite-granule-melken-harald-400-g-cx-12-pct.webp', gtin: '7897077835498' },
  { id: 2473, name: 'CHOCOLATE GRANULADO BRANCO GRANULÉ MELKEN HARALD 400 G', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-granulado-branco-granule-melken-harald-400-g-cx-12-pct.webp', gtin: '7897077835481' },
  { id: 2474, name: 'CHOCOLATE GRANULADO MEIO AMARGO GRANULÉ MELKEN HARALD 400 G', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-granulado-meio-amargo-granule-melken-harald-400-g-cx-12-pct.webp', gtin: '7897077835566' },
  { id: 2475, name: 'CHOCOLATE GRANULADO VERDE E AMARELO CONFEITÉ TOP HARALD 400 G', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-granulado-verde-e-amarelo-confeite-top-harald-400-g-cx-12-pct.webp', gtin: '7897077839496' },
  { id: 2476, name: 'CHOCOLATE MEIO AMARGO GENUINE 2,1 KILO', category: 'Doces/Frutas', price: 131.43, image: 'https://www.marquesvendaspmg.shop/images/chocolate-meio-amargo-genuine-21-kg-cx-6-un.webp', gtin: '7896036096932' },
  { id: 2477, name: 'CHOCOLATE PEQUENO COBERTURA GOTAS AO LEITE INOVARE HARALD 1,01 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-pequeno-cobertura-gotas-ao-leite-inovare-harald-101-kg-cx-10-pct.webp', gtin: '7897077839601' },
  { id: 2478, name: 'CHOCOLATE PEQUENO COBERTURA GOTAS BRANCO INOVARE HARALD 1,01 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-pequeno-cobertura-gotas-branco-inovare-harald-101-kg-cx-10-pct.webp', gtin: '7897077839632' },
  { id: 2479, name: 'CHOCOLATE PEQUENO COBERTURA GOTAS INTENSO MEIO AMARGO INOVARE HARALD 1,01 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-pequeno-cobertura-gotas-intenso-meio-amargo-inovare-harald-101-kg-cx-10-pct.webp', gtin: '7897077839625' },
  { id: 2480, name: 'CLARA DE OVO PASTEURIZADA RESFRIADA MAXXIOVOS 1 KILO', category: 'Derivados de Ave', price: 17.32, image: 'https://www.marquesvendaspmg.shop/images/clara-de-ovo-pasteurizada-resfriada-maxxiovos-1-kg-cx-12-un.webp', gtin: '7896084571030' },
  { id: 2481, name: 'CONTRA FILÉ BOVINO RESFRIADO COM NOIX NOSSO BEEF FRIGO NOSSO 3 KG', category: 'Derivados de Bovino', price: 57.81, image: 'https://www.marquesvendaspmg.shop/images/contra-file-bovino-resfriado-com-noix-nosso-beef-frigo-nosso-3-kg-cx-20-kg.webp', gtin: '7898960611823' },
  { id: 2482, name: 'CONTRA FILÉ BOVINO RESFRIADO COM NOIX PLENA 3 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/contra-file-bovino-resfriado-com-noix-plena-2-kg-cx-25-kg.webp', gtin: '7899566300470' },
  { id: 2483, name: 'CONTRA FILÉ BOVINO RESFRIADO SEM NOIX TODA HORA PLENA 1.2 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/contra-file-bovino-resfriado-sem-noix-toda-hora-plena-12-kg-cx-29-kg.webp', gtin: '7899566303464' },
  { id: 2484, name: 'CORAÇÃO DE FRANGO CONGELADO JAGUÁ 1 KILO (CX 12 BDJ)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coracao-de-frango-congelado-jagua-1-kg-cx-12-bdj.webp', gtin: '7908643601086' },
  { id: 2485, name: 'COSTELA BOVINA COM OSSO CONGELADA EM CUBOS ALFAMA 2 KILO', category: 'Derivados de Bovino', price: 74.56, image: 'https://www.marquesvendaspmg.shop/images/costela-bovina-com-osso-congelada-em-cubos-alfama-2-kg-cx-3-pct.webp', gtin: '7898978666174' },
  { id: 2486, name: 'COSTELA BOVINA CONGELADA EM TIRAS COM OSSO SERRADA FRIGO NOSSO 2 KG', category: 'Derivados de Bovino', price: 28.91, image: 'https://www.marquesvendaspmg.shop/images/costela-bovina-congelada-em-tiras-com-osso-serrada-frigo-nosso-2-kg-cx-19-kg.webp', gtin: '7890000005012' },
  { id: 2487, name: 'COSTELA BOVINA CONGELADA EM TIRAS COM OSSO TODA HORA PLENA 1.5 KG', category: 'Derivados de Bovino', price: 25.71, image: 'https://www.marquesvendaspmg.shop/images/costela-bovina-congelada-em-tiras-com-osso-toda-hora-plena-15-kg-cx-21-kg.webp', gtin: '7899566302481' },
  { id: 2488, name: 'COSTELA BOVINA CONGELADA ROJÃO MINGA COM OSSO GRILL JORDANÉSIA 8 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/costela-bovina-congelada-rojao-minga-com-osso-grill-jordanesia-8-kg-cx-24-kg.webp' },
  { id: 2489, name: 'COSTELA BOVINA COZIDA DESFIADA VAPZA 1 KILO', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/costela-bovina-cozida-desfiada-vapza-1-kg-cx-8-pct.webp', gtin: '7897122608046' },
  { id: 2490, name: 'COSTELA SUÍNA CONGELADA COM OSSO ESTRELA 3 KG', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/costela-suina-congelada-com-osso-estrela-3-kg-cx-20-kg.webp', gtin: '7892970220051' },
  { id: 2491, name: 'COSTELA SUÍNA CONGELADA COM OSSO FRIVATTI / FRIELLA 3 KG', category: 'Derivados de Suíno', price: 22.92, image: 'https://www.marquesvendaspmg.shop/images/costela-suina-congelada-com-osso-frivatti-friella-3-kg-cx-21-kg.webp' },
  { id: 2492, name: 'COSTELA SUÍNA CONGELADA COM OSSO TCHÊ ESTRELA 3 KG', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/costela-suina-congelada-com-osso-tche-estrela-3-kg-cx-17-kg.webp', gtin: '7898665250556' },
  { id: 2493, name: 'COSTELINHA SUÍNA CONGELADA EM TIRAS COM OSSO MY PORK 1.3 KG', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/costelinha-suina-congelada-em-tiras-com-osso-my-pork-13-kg-cx-17-kg.webp', gtin: '7898727250838' },
  { id: 2494, name: 'COUVE FLOR CONGELADA ATIGEL 2 KILO (CX 5 PCT)', category: 'Derivados de Vegetal', price: 110.60, image: 'https://www.marquesvendaspmg.shop/images/couve-flor-congelada-atigel-2-kg-cx-5-pct.webp', gtin: '7898650660636' },
  { id: 2495, name: 'COXÃO MOLE BOVINO RESFRIADO JORDANÉSIA 10 KG', category: 'Derivados de Bovino', price: 47.36, image: 'https://www.marquesvendaspmg.shop/images/coxao-mole-bovino-resfriado-jordanesia-10-kg-cx-25-kg.webp' },
  { id: 2496, name: 'COXÃO MOLE BOVINO RESFRIADO MATOSO 8 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coxao-mole-bovino-resfriado-matoso-8-kg-cx-24-kg.webp' },
  { id: 2497, name: 'COXAS E SOBRECOXAS DE FRANGO CONGELADAS COM OSSO ITABOM (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coxas-e-sobrecoxas-de-frango-congeladas-com-osso-itabom-cx-20-kg.webp', gtin: '7898387630261' },
  { id: 2498, name: 'COXAS E SOBRECOXAS DE FRANGO CONGELADAS COM OSSO SEARA (CX 15 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coxas-e-sobrecoxas-de-frango-congeladas-com-osso-seara-cx-15-kg.webp', gtin: '7894904795253' },
  { id: 2499, name: 'COXINHAS DAS ASAS DE FRANGO CONGELADAS INTERFOLHADAS C.VALE (CX 18 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coxinhas-das-asas-de-frango-congeladas-interfolhadas-cvale-cx-18-kg.webp' },
  { id: 2500, name: 'CREAM CHEESE PEQUENO IPANEMA 180 G', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/cream-cheese-pequeno-ipanema-180-g-cx-18-un.webp', gtin: '7896114100612' },
  { id: 2501, name: 'CREME DE CEBOLA LBS 1,01 KILO', category: 'Derivados de Vegetal', price: 15.25, image: 'https://www.marquesvendaspmg.shop/images/creme-de-cebola-lbs-101-kg-cx-8-pct.webp', gtin: '7898683631115' },
  { id: 2502, name: 'CREME DE LEITE PASTEURIZADO QUATÁ 1,01 KILO', category: 'Derivados de Leite', price: 39.31, image: 'https://www.marquesvendaspmg.shop/images/creme-de-leite-pasteurizado-quata-101-kg-cx-12-un.webp', gtin: '7896183201210' },
  { id: 2503, name: 'CUPIM BOVINO CONGELADO "TIPO A" FRIGO NOSSO 4 KG', category: 'Derivados de Bovino', price: 47.97, image: 'https://www.marquesvendaspmg.shop/images/cupim-bovino-congelado-tipo-a-frigo-nosso-4-kg-cx-21-kg.webp' },
  { id: 2504, name: 'CUPIM BOVINO CONGELADO "TIPO A" MATOSO 2 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/cupim-bovino-congelado-tipo-a-matoso-2-kg-cx-13-kg.jpg' },
  { id: 2505, name: 'CUPIM BOVINO CONGELADO TIPO B BOI BRASIL 3 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/cupim-bovino-congelado-tipo-b-boi-brasil-3-kg-cx-27-kg.webp', gtin: '7899782704724' },
  { id: 2506, name: 'CUPIM BOVINO CONGELADO TIPO B FRIGO NOSSO 8 KG', category: 'Derivados de Bovino', price: 41.82, image: 'https://www.marquesvendaspmg.shop/images/cupim-bovino-congelado-tipo-b-frigo-nosso-8-kg-cx-21-kg.webp' },
  { id: 2507, name: 'DADINHO DE TAPIOCA COM QUEIJO MEIA CURA CONGELADO SARIPAN 300 G', category: 'Salgados', price: 8.61, image: 'https://www.marquesvendaspmg.shop/images/dadinho-de-tapioca-com-queijo-meia-cura-congelado-saripan-300-g-cx-25-pct.png', gtin: '7894451210025' },
  { id: 2508, name: 'DESINFETANTE LAVANDA MINUANO 2 L (CX 6 GL)', category: 'Higiene', price: 0, image: 'https://www.marquesvendaspmg.shop/images/desinfetante-lavanda-minuano-2-l-cx-6-gl.webp', gtin: '7897664140738' },
  { id: 2509, name: 'DETERGENTE CLEAR MINUANO 500 ML (CX 24 FR)', category: 'Higiene', price: 0, image: 'https://www.marquesvendaspmg.shop/images/detergente-clear-minuano-500-ml-cx-24-fr.webp', gtin: '7897664130043' },
  { id: 2510, name: 'DETERGENTE NEUTRO MINUANO 500 ML (CX 24 FR)', category: 'Higiene', price: 0, image: 'https://www.marquesvendaspmg.shop/images/detergente-neutro-minuano-500-ml-cx-24-fr.webp', gtin: '7897664130036' },
  { id: 2511, name: 'DOCE DE LEITE LA SERENISSIMA 400 G', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/doce-de-leite-la-serenissima-400-g-cx-12-pt.webp', gtin: '7793940406003' },
  { id: 2512, name: 'DOCE DE LEITE PASTOSO DE CARAMELO SALGADO RESERVA DE MINAS 1,01 KILO', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/doce-de-leite-pastoso-de-caramelo-salgado-reserva-de-minas-101-kg-cx-6-bis.webp', gtin: '7898125769444' },
  { id: 2513, name: 'ENERGÉTICO VIBE 2 L (PCT 6 UN)', category: 'Bebidas', price: 46.13, image: 'https://www.marquesvendaspmg.shop/images/energetico-vibe-2-l-pct-6-un.webp', gtin: '7899914200629' },
  { id: 2514, name: 'ERVILHA GRANDE FUGINI 1,7 KILO', category: 'Conservas/Enlatados', price: 0, image: 'https://www.marquesvendaspmg.shop/images/ervilha-grande-fugini-17-kg-cx-6-bag.webp', gtin: '7897517209681' },
  { id: 2515, name: 'ESCAROLA CONGELADA FATIADA ATIGEL 2,5 KILO', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/escarola-congelada-fatiada-atigel-25-kg-cx-5-pct.webp', gtin: '7896532100577' },
  { id: 2516, name: 'ESPINAFRE CONGELADO EM FOLHAS GRANO 2 KILO', category: 'Derivados de Vegetal', price: 35.15, image: 'https://www.marquesvendaspmg.shop/images/espinafre-congelado-em-folhas-grano-2-kg-cx-5-pct.webp', gtin: '7898268720340' },
  { id: 2517, name: 'EXTRATO DE TOMATE FUGINI 1,7 KILO', category: 'Conservas/Enlatados', price: 20.48, image: 'https://www.marquesvendaspmg.shop/images/extrato-de-tomate-fugini-17-kg-cx-6-bag.webp', gtin: '7897517207137' },
  { id: 2527, name: 'FARINHA DE TRIGO ITALIANA POLSELLI VIVACE 5 KILO (FDO 10 KILO)', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-italiana-polselli-vivace-5-kg-fdo-10-kg.webp', gtin: '8009685003315' },
  { id: 2528, name: 'FARINHA DE TRIGO PASTEL COAMO 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 92.34, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pastel-coamo-5-kg-fdo-25-kg.webp', gtin: '7896279602211' },
  { id: 2529, name: 'FARINHA DE TRIGO PEQUENA INTEGRAL FAMIGLIA VENTURELLI 1 KILO (FDO 10 KILO)', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pequena-integral-famiglia-venturelli-1-kg-fdo-10-kg.webp', gtin: '7896534403102' },
  { id: 2530, name: 'FARINHA DE TRIGO PIZZA CORINA 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pizza-corina-5-kg-fdo-25-kg.webp', gtin: '7898933958221' },
  { id: 2531, name: 'FARINHA DE TRIGO PIZZA WERNER 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pizza-werner-5-kg-fdo-25-kg.webp', gtin: '7896672416231' },
  { id: 2532, name: 'FARINHA DE TRIGO TIPO 1 WERNER 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-tipo-1-werner-5-kg-fdo-25-kg.webp', gtin: '7896672416040' },
  { id: 2533, name: 'FAROFA DE MANDIOCA TEMPERADA APIMENTADA PREMIUM SOLITO 300 G', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/farofa-de-mandioca-temperada-apimentada-premium-solito-300-g-cx-14-pct.webp', gtin: '7896062600073' },
  { id: 2534, name: 'FAROFA DE MANDIOCA TEMPERADA SABOR BACON PREMIUM SOLITO 300 G', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/farofa-de-mandioca-temperada-sabor-bacon-premium-solito-300-g-cx-14-pct.webp', gtin: '7896062600066' },
  { id: 2535, name: 'FAROFA DE MANDIOCA TEMPERADA TRADICIONAL PREMIUM SOLITO 300 G', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/farofa-de-mandioca-temperada-tradicional-premium-solito-300-g-cx-14-pct.webp', gtin: '7896062600059' },
  { id: 2536, name: 'FAROFA DE MILHO TEMPERADA TRADICIONAL PREMIUM SOLITO 300 G', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/farofa-de-milho-temperada-tradicional-premium-solito-300-g-cx-14-pct.webp', gtin: '7896062602138' },
  { id: 2537, name: 'FEIJÃO CARIOCA TIPO 1 NAMORADO 1 KILO (FDO 10 PCT)', category: 'Derivados de Vegetal', price: 99.69, image: 'https://www.marquesvendaspmg.shop/images/feijao-carioca-tipo-1-namorado-1-kg-fdo-10-pct.webp', gtin: '7896079451118' },
  { id: 2538, name: 'FERMENTO BIOLÓGICO FRESCO REKORD 500 G', category: 'Farináceos', price: 7.89, image: 'https://www.marquesvendaspmg.shop/images/fermento-biologico-fresco-rekord-500-g-cx-20-pct.webp', gtin: '7898386415142' },
  { id: 2539, name: 'FERMENTO SECO BIOLÓGICO MASSA SALGADA SAF-INSTANT 500 G', category: 'Farináceos', price: 17.15, image: 'https://www.marquesvendaspmg.shop/images/fermento-seco-biologico-massa-salgada-safinstant-500-g-cx-20-pct.webp', gtin: '3267793000007' },
  { id: 2540, name: 'FÍGADO BOVINO CONGELADO BOI BRASIL 4 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/figado-bovino-congelado-boi-brasil-4-kg-cx-19-kg.webp', gtin: '7899782705271' },
  { id: 2541, name: 'FÍGADO BOVINO CONGELADO PLENA 5 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/figado-bovino-congelado-plena-5-kg-cx-24-kg.png', gtin: '7898245350201' },
  { id: 2542, name: 'FILÉ DE COXAS E SOBRECOXAS DE FRANGO CONGELADO ROSAVES (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-de-coxas-e-sobrecoxas-de-frango-congelado-rosaves-cx-20-kg.webp', gtin: '7898158670717' },
  { id: 2543, name: 'FILÉ DE PANGA SEM GORDURA CONGELADO PALEMON 1 KILO', category: 'Derivados do Mar', price: 32.65, image: 'https://www.marquesvendaspmg.shop/images/file-de-panga-sem-gordura-congelado-palemon-1-kg-cx-15-pct.webp', gtin: '7898968485037' },
  { id: 2544, name: 'FILÉ DE PEITO DE FRANGO CONGELADO SEM OSSO SEM PELE COM SASSAMI ITABOM (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-de-peito-de-frango-congelado-sem-osso-sem-pele-com-sassami-itabom-cx-20-kg.webp', gtin: '7898387630711' },
  { id: 2545, name: 'FILÉ DE PEITO DE FRANGO CONGELADO SEM OSSO SEM PELE COM SASSAMI ROSAVES (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-de-peito-de-frango-congelado-sem-osso-sem-pele-com-sassami-rosaves-cx-20-kg.webp' },
  { id: 2546, name: 'FILÉ DE PEITO DE FRANGO CONGELADO SEM OSSO SEM PELE SEM SASSAMI JAGUÁ (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-de-peito-de-frango-congelado-sem-osso-sem-pele-sem-sassami-jagua-cx-20-kg.webp', gtin: '7908642804945' },
  { id: 2547, name: 'FILÉ DE PEITO DE FRANGO CONGELADO SEM OSSO SEM PELE SEM SASSAMI PIONEIRO (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-de-peito-de-frango-congelado-sem-osso-sem-pele-sem-sassami-pioneiro-cx-20-kg.webp', gtin: '7898228068352' },
  { id: 2548, name: 'FILÉ DE PEITO DE FRANGO CONGELADO SEM OSSO SEM PELE TIPO B RECORTE PIONEIRO 20 KILO (CX 1 PCT)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-de-peito-de-frango-congelado-sem-osso-sem-pele-tipo-b-recorte-pioneiro-20-kg-cx-1-pct.webp', gtin: '7898228061131' },
  { id: 2549, name: 'FILÉ MIGNON BOVINO CONGELADO EM CUBOS ALFAMA 2 KILO', category: 'Derivados de Bovino', price: 245.61, image: 'https://www.marquesvendaspmg.shop/images/file-mignon-bovino-congelado-em-cubos-alfama-2-kg-cx-3-pct.webp', gtin: '7898978666266' },
  { id: 2550, name: 'FILÉ MIGNON BOVINO RESFRIADO "3 / 4" SEM CORDÃO BOI BRASIL 1.5 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-mignon-bovino-resfriado-3-4-sem-cordao-boi-brasil-15-kg-cx-16-kg.webp', gtin: '7899782704700' },
  { id: 2551, name: 'FILÉ MIGNON BOVINO RESFRIADO "3 / 4" SEM CORDÃO MATOSO 1.5 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-mignon-bovino-resfriado-3-4-sem-cordao-matoso-15-kg-cx-11-kg.webp' },
  { id: 2552, name: 'FILÉ MIGNON BOVINO RESFRIADO "4 / 5" SEM CORDÃO DÁ GOSTO MATOSO 2 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-mignon-bovino-resfriado-4-5-sem-cordao-da-gosto-matoso-2-kg-cx-13-kg.webp' },
  { id: 2553, name: 'FILÉ MIGNON BOVINO RESFRIADO "4 / 5" SEM CORDÃO NOVILHA JOVEM ESTRELA 1.5 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-mignon-bovino-resfriado-4-5-sem-cordao-novilha-jovem-estrela-15-kg-cx-16-kg.webp', gtin: '7892970690045' },
  { id: 2554, name: 'FILÉ MIGNON SUÍNO CONGELADO ESTRELA 1.5 KG', category: 'Derivados de Suíno', price: 24.92, image: 'https://www.marquesvendaspmg.shop/images/file-mignon-suino-congelado-estrela-15-kg-cx-24-kg.webp', gtin: '7892970230272' },
  { id: 2555, name: 'FILEZINHO SASSAMI DE FRANGO CONGELADO C.VALE (CX 18 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/filezinho-sassami-de-frango-congelado-cvale-cx-18-kg.webp' },
  { id: 2556, name: 'FILEZINHO SASSAMI DE FRANGO CONGELADO ITABOM (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/filezinho-sassami-de-frango-congelado-itabom-cx-20-kg.webp', gtin: '7898078870174' },
  { id: 2557, name: 'FILEZINHO SASSAMI DE FRANGO CONGELADO SEARA 6 KILO (CX 3 PCT)', category: 'Derivados de Ave', price: 324.79, image: 'https://www.marquesvendaspmg.shop/images/filezinho-sassami-de-frango-congelado-seara-6-kg-cx-3-pct.webp', gtin: '7894904014569' },
  { id: 2558, name: 'FLOCOS DE MILHO CUSCUZ MILHARINA QUAKER 500 G', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/flocos-de-milho-cuscuz-milharina-quaker-500-g-fdo-30-pct.webp', gtin: '7894321632032' },
  { id: 2559, name: 'FONDUE DE QUEIJO IPANEMA 400 G', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/fondue-de-queijo-ipanema-400-g-cx-18-un.webp', gtin: '7896114101299' },
  { id: 2560, name: 'FRANGO A PASSARINHO CONGELADO CANÇÃO 10 KILO (CX 2 PCT)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/frango-a-passarinho-congelado-cancao-10-kg-cx-2-pct.webp', gtin: '7898208486718' },
  { id: 2561, name: 'FRANGO A PASSARINHO CONGELADO TEMPERADO NUTRIBEM 1 KILO (CX 20 PCT)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/frango-a-passarinho-congelado-temperado-nutribem-1-kg-cx-20-pct.webp', gtin: '7898905837646' },
  { id: 2562, name: 'FRANGO INTEIRO CONGELADO AURIZ 2,85 KILO (CX 20 KILO)', category: 'Derivados de Ave', price: 177.12, image: 'https://www.marquesvendaspmg.shop/images/frango-inteiro-congelado-auriz-285-kg-cx-20-kg.webp', gtin: '7898960410013' },
  { id: 2563, name: 'FRANGO SEM MIÚDOS CARCAÇA CONGELADO TEMPERADO COPACOL 2,5 KILO (CX 15 KILO)', category: 'Derivados de Ave', price: 206.64, image: 'https://www.marquesvendaspmg.shop/images/frango-sem-miudos-carcaca-congelado-temperado-copacol-25-kg-cx-15-kg.webp' },
  { id: 2564, name: 'GELATINA MORANGO TECNUTRI 1 KILO', category: 'Doces/Frutas', price: 18.59, image: 'https://www.marquesvendaspmg.shop/images/gelatina-morango-tecnutri-1-kg-cx-10-pct.webp', gtin: '7898286800352' },
  { id: 2565, name: 'GEMA DE OVO PASTEURIZADA RESFRIADA MAXXIOVOS 1 KILO', category: 'Derivados de Ave', price: 38.64, image: 'https://www.marquesvendaspmg.shop/images/gema-de-ovo-pasteurizada-resfriada-maxxiovos-1-kg-cx-12-un.webp', gtin: '7896084571023' },
  { id: 2566, name: 'GENGIBRE EM CONSERVA TRADICIONAL ANDALUZIA 1,01 KILO', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/gengibre-em-conserva-tradicional-andaluzia-101-kg-cx-10-pct.webp', gtin: '7899801018528' },
  { id: 2567, name: 'GOIABADA PEÇA PREDILECTA 400 G', category: 'Doces/Frutas', price: 6.82, image: 'https://www.marquesvendaspmg.shop/images/goiabada-peca-predilecta-400-g-cx-24-un.webp', gtin: '7896292304017' },
  { id: 2568, name: 'GORGONZOLA FRACIONADO QUEIJO AZUL BURITIS 180 G', category: 'Derivados de Leite', price: 11.05, image: 'https://www.marquesvendaspmg.shop/images/gorgonzola-fracionado-queijo-azul-buritis-180-g-cx-36-un.webp', gtin: '7898217001506' },
  { id: 2569, name: 'GRANOLA TRADICIONAL RAIZES DO NORDESTE 800 G', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/granola-tradicional-raizes-do-nordeste-800-g-fdo-10-pct.webp', gtin: '7898976232289' },
  { id: 2570, name: 'HAMBÚRGUER MÉDIO DE CARNE BOVINA FRIBOI 90 G (CX 36 UN)', category: 'Derivados de Bovino', price: 120.98, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-medio-de-carne-bovina-friboi-90-g-cx-36-un.webp', gtin: '7898542022917' },
  { id: 2571, name: 'HAMBÚRGUER PEQUENO DE CARNE DE FRANGO CARNE SUÍNA E CARNE BOVINA FAROESTE BURGER AURORA 56 G (CX 90 UN)', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-pequeno-de-carne-de-frango-carne-suina-e-carne-bovina-faroeste-burger-aurora-56-g-cx-90-un.webp' },
  { id: 2572, name: 'HAMBÚRGUER PEQUENO DE CARNE DE FRANGO E CARNE BOVINA SADIA 56 G (CX 36 UN)', category: 'Derivados de Bovino', price: 48.57, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-pequeno-de-carne-de-frango-e-carne-bovina-sadia-56-g-cx-36-un.webp', gtin: '7891515554415' },
  { id: 2573, name: 'HASHI DE BAMBU HINATA (CX 3000 UN)', category: 'Orientais', price: 265.17, image: 'https://www.marquesvendaspmg.shop/images/hashi-de-bambu-hinata-cx-3000-un.webp', gtin: '0602883298699' },
  { id: 2574, name: 'INGREDIENTES PARA CARRETEIRO SUÍNO PAMPLONA 600 G', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/ingredientes-para-carreteiro-suino-pamplona-600-g-cx-11-pct.webp', gtin: '7896716314479' },
  { id: 2575, name: 'INGREDIENTES PARA FEIJOADA PRIETO 5 KILO', category: 'Derivados de Suíno', price: 119.93, image: 'https://www.marquesvendaspmg.shop/images/ingredientes-para-feijoada-prieto-5-kg-cx-2-pct.webp', gtin: '7897053013070' },
  { id: 2576, name: 'ISCAS DE FILÉ DE PANGASIUS EMPANADAS CONGELADAS IQF BAITA 700 G', category: 'Derivados do Mar', price: 28.56, image: 'https://www.marquesvendaspmg.shop/images/iscas-de-file-de-pangasius-empanadas-congeladas-iqf-baita-700-g-cx-14-pct.webp', gtin: '7898373971873' },
  { id: 2577, name: 'LAGARTO BOVINO RESFRIADO JORDANÉSIA 3 KG', category: 'Derivados de Bovino', price: 46.74, image: 'https://www.marquesvendaspmg.shop/images/lagarto-bovino-resfriado-jordanesia-3-kg-cx-25-kg.webp' },
  { id: 2578, name: 'LEITE CONDENSADO GRANDE INTEGRAL MOÇA NESTLÉ 5 KILO', category: 'Derivados de Leite', price: 130.55, image: 'https://www.marquesvendaspmg.shop/images/leite-condensado-grande-integral-moca-nestle-5-kg-cx-2-bag.webp', gtin: '7891000418598' },
  { id: 2579, name: 'LEITE DE COCO GRANDE TETRA PACK SOCOCO 1 L', category: 'Doces/Frutas', price: 30.20, image: 'https://www.marquesvendaspmg.shop/images/leite-de-coco-grande-tetra-pack-sococo-1-l-cx-12-un.webp', gtin: '7896004401416' },
  { id: 2580, name: 'LEITE EM PÓ INTEGRAL GRANDE ITALAC 1 KILO', category: 'Derivados de Leite', price: 51.09, image: 'https://www.marquesvendaspmg.shop/images/leite-em-po-integral-grande-italac-1-kg-fdo-10-pct.webp', gtin: '7898080641267' },
  { id: 2581, name: 'LEITE SEMIDESNATADO ZERO LACTOSE ITALAC 1 L (CX 12 UN)', category: 'Derivados de Leite', price: 73.32, image: 'https://www.marquesvendaspmg.shop/images/leite-semidesnatado-zero-lactose-italac-1-l-cx-12-un.webp', gtin: '7898080640932' },
  { id: 2582, name: 'LINGUIÇA DE COSTELA BOVINA CONGELADA MATURATTA 300 G', category: 'Derivados de Bovino', price: 12.34, image: 'https://www.marquesvendaspmg.shop/images/linguica-de-costela-bovina-congelada-maturatta-300-g-cx-24-pct.webp', gtin: '7896031223845' },
  { id: 2583, name: 'LINGUIÇA PORTUGUESA CERATTI 300 G', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/linguica-portuguesa-ceratti-300-g-cx-14-pct.webp', gtin: '7898618521498' },
  { id: 2584, name: 'LINGUIÇA TOSCANA CONGELADA PAMPLONA 4 KILO', category: 'Derivados de Suíno', price: 72.01, image: 'https://www.marquesvendaspmg.shop/images/linguica-toscana-congelada-pamplona-4-kg-cx-4-pct.webp', gtin: '7896716313151' },
  { id: 2585, name: 'LOMBO COPA SOBREPALETA SUÍNA SEM OSSO CONGELADA ESTRELA 2 KG', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/lombo-copa-sobrepaleta-suina-sem-osso-congelada-estrela-2-kg-cx-24-kg.webp', gtin: '7892970230081' },
  { id: 2586, name: 'LOMBO COPA SOBREPALETA SUÍNA SEM OSSO CONGELADA TCHÊ 3 KG', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/lombo-copa-sobrepaleta-suina-sem-osso-congelada-tche-3-kg-cx-22-kg.webp', gtin: '7898665250105' },
  { id: 2587, name: 'MACARRÃO CARACOLINO COM OVOS SANTA AMÁLIA 500 G (FDO 20 PCT)', category: 'Farináceos', price: 72.57, image: 'https://www.marquesvendaspmg.shop/images/macarrao-caracolino-com-ovos-santa-amalia-500-g-fdo-20-pct.webp', gtin: '7896021300389' },
  { id: 2588, name: 'MACARRÃO ESPAGUETE Nº 5 GRANO DURO CAMIL 500 G (FDO 30 PCT)', category: 'Farináceos', price: 138.70, image: 'https://www.marquesvendaspmg.shop/images/macarrao-espaguete-n-5-grano-duro-camil-500-g-fdo-30-pct.webp', gtin: '7896024210340' },
  { id: 2589, name: 'MACARRÃO FUSILLI GRANO DURO CAMIL 500 G (FDO 20 PCT)', category: 'Farináceos', price: 92.48, image: 'https://www.marquesvendaspmg.shop/images/macarrao-fusilli-grano-duro-camil-500-g-fdo-20-pct.webp', gtin: '7896024210388' },
  { id: 2590, name: 'MACARRÃO FUSILLI GRANO DURO PETYBON 500 G (CX 18 PCT)', category: 'Farináceos', price: 115.03, image: 'https://www.marquesvendaspmg.shop/images/macarrao-fusilli-grano-duro-petybon-500-g-cx-18-pct.webp', gtin: '7896005214268' },
  { id: 2591, name: 'MACARRÃO NINHO TALHARINE COM OVOS SANTA AMÁLIA 500 G (FDO 20 PCT)', category: 'Farináceos', price: 98.53, image: 'https://www.marquesvendaspmg.shop/images/macarrao-ninho-talharine-com-ovos-santa-amalia-500-g-fdo-20-pct.webp', gtin: '7896021300655' },
  { id: 2592, name: 'MACARRÃO PENNE GRANO DURO PETYBON 500 G (CX 18 PCT)', category: 'Farináceos', price: 115.03, image: 'https://www.marquesvendaspmg.shop/images/macarrao-penne-grano-duro-petybon-500-g-cx-18-pct.webp', gtin: '7896005214350' },
  { id: 2593, name: 'MACARRÃO PENNE GRANO DURO RIGATE CAMIL 500 G (FDO 20 PCT)', category: 'Farináceos', price: 91.89, image: 'https://www.marquesvendaspmg.shop/images/macarrao-penne-grano-duro-rigate-camil-500-g-fdo-20-pct.webp', gtin: '7896024210371' },
  { id: 2594, name: 'MACARRÃO PEQUENO PARA YAKISSOBA TAICHI 500 G', category: 'Farináceos', price: 6.60, image: 'https://www.marquesvendaspmg.shop/images/macarrao-pequeno-para-yakissoba-taichi-500-g-cx-20-pct.webp', gtin: '6920802324026' },
  { id: 2595, name: 'MAIONESE FUGINI 1,7 KILO', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/maionese-fugini-17-kg-cx-6-bag.webp', gtin: '7897517207175' },
  { id: 2596, name: 'MAIONESE GRILL BOM SABOR 1,1 KILO', category: 'Derivados de Vegetal', price: 25.81, image: 'https://www.marquesvendaspmg.shop/images/maionese-grill-bom-sabor-11-kg-cx-5-bag.webp', gtin: '7896804601863' },
  { id: 2597, name: 'MAIONESE SABOR CHURRASCO CEPÊRA 1,1 KILO', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/maionese-sabor-churrasco-cepera-11-kg-cx-6-bag.webp', gtin: '7896025806030' },
  { id: 2598, name: 'MAIONESE SACHÊ BOM SABOR 7 G (CX 182 UN)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/maionese-sache-bom-sabor-7-g-cx-182-un.webp', gtin: '7896804600347' },
  { id: 2599, name: 'MAIONESE TEMPERADA CEPÊRA 1,1 KILO', category: 'Derivados de Vegetal', price: 35.36, image: 'https://www.marquesvendaspmg.shop/images/maionese-temperada-cepera-11-kg-cx-6-bag.webp', gtin: '7896025806023' },
  { id: 2600, name: 'MAIONESE TEMPERADA SACHÊ FUGINI 7 G (CX 144 UN)', category: 'Derivados de Vegetal', price: 16.84, image: 'https://www.marquesvendaspmg.shop/images/maionese-temperada-sache-fugini-7-g-cx-144-un.webp' },
  { id: 2601, name: 'MAMINHA DA ALCATRA BOVINA RESFRIADA BOI BRASIL NA MESA 1.2 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/maminha-da-alcatra-bovina-resfriada-boi-brasil-na-mesa-12-kg-cx-27-kg.webp' },
  { id: 2602, name: 'MAMINHA DA ALCATRA BOVINA RESFRIADA DÁ GOSTO MATOSO 1.3 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/maminha-da-alcatra-bovina-resfriada-da-gosto-matoso-13-kg-cx-10-kg.webp' },
  { id: 2603, name: 'MANTEIGA COM SAL HÉRCULES 500 G', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/manteiga-com-sal-hercules-500-g-cx-12-un.webp', gtin: '7896066766089' },
  { id: 2604, name: 'MANTEIGA COM SAL IPANEMA 500 G', category: 'Derivados de Leite', price: 25.35, image: 'https://www.marquesvendaspmg.shop/images/manteiga-com-sal-ipanema-500-g-cx-12-un.webp', gtin: '7896114144654' },
  { id: 2605, name: 'MANTEIGA COM SAL PIRACANJUBA 500 G', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/manteiga-com-sal-piracanjuba-500-g-cx-20-un.webp', gtin: '7898215151319' },
  { id: 2606, name: 'MANTEIGA SACHÊ COM SAL BOM SABOR 10 G (CX 144 UN)', category: 'Derivados de Leite', price: 101.27, image: 'https://www.marquesvendaspmg.shop/images/manteiga-sache-com-sal-bom-sabor-10-g-cx-144-un.webp', gtin: '7896804601009' },
  { id: 2607, name: 'MANTEIGA SEM SAL HM (CX 5 KILO)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/manteiga-sem-sal-hm-cx-5-kg.webp', gtin: '7898921990288' },
  { id: 2608, name: 'MANTEIGA SEM SAL IPANEMA (CX 5 KILO)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/manteiga-sem-sal-ipanema-cx-5-kg.webp' },
  { id: 2609, name: 'MARGARINA COM SAL 50% CREMOSY (BD 14,5 KILO)', category: 'Derivados de Vegetal', price: 129.65, image: 'https://www.marquesvendaspmg.shop/images/margarina-com-sal-50-cremosy-bd-145-kg.webp', gtin: '7894904270002' },
  { id: 2610, name: 'MARGARINA MÉDIA COM SAL 36 % BECEL 500 G (CX 12 UN)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/margarina-media-com-sal-36-becel-500-g-cx-12-un.webp', gtin: '7891515555337' },
  { id: 2611, name: 'MARGARINA PEQUENA COM SAL 36 % BECEL 250 G (CX 24 UN)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/margarina-pequena-com-sal-36-becel-250-g-cx-24-un.webp', gtin: '7891515555245' },
  { id: 2612, name: 'MASSA PASTEL DISCO BRASILEIRINHA 500 G', category: 'Farináceos', price: 6.82, image: 'https://www.marquesvendaspmg.shop/images/massa-pastel-disco-brasileirinha-500-g-fdo-12-pct.webp', gtin: '7898186251407' },
  { id: 2613, name: 'MASSA PASTEL QUADRADA CORTADA REINO DAS MASSAS 2 KILO', category: 'Farináceos', price: 22.47, image: 'https://www.marquesvendaspmg.shop/images/massa-pastel-quadrada-cortada-reino-das-massas-2-kg-cx-6-pct.webp', gtin: '0618231517480' },
  { id: 2614, name: 'MASSA PASTEL ROLO REINO DAS MASSAS 2 KILO', category: 'Farináceos', price: 22.47, image: 'https://www.marquesvendaspmg.shop/images/massa-pastel-rolo-reino-das-massas-2-kg-cx-6-pct.webp', gtin: '0602883138407' },
  { id: 2615, name: 'MIOLO DA ALCATRA BOVINA RESFRIADO PLENA 4 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/miolo-da-alcatra-bovina-resfriado-plena-4-kg-cx-27-kg.webp', gtin: '7899566302061' },
  { id: 2616, name: 'MOLHO AMERICANO CEPÊRA 1,1 KILO', category: 'Conservas/Enlatados', price: 38.06, image: 'https://www.marquesvendaspmg.shop/images/molho-americano-cepera-11-kg-cx-6-bag.webp', gtin: '7896025806047' },
  { id: 2617, name: 'MOLHO BACONNAISE BOM SABOR 1,1 KILO', category: 'Conservas/Enlatados', price: 26.83, image: 'https://www.marquesvendaspmg.shop/images/molho-baconnaise-bom-sabor-11-kg-cx-5-bag.webp', gtin: '7896804602013' },
  { id: 2618, name: 'MOLHO BARBECUE ARRIFANA 3,5 KILO', category: 'Conservas/Enlatados', price: 29.59, image: 'https://www.marquesvendaspmg.shop/images/molho-barbecue-arrifana-35-kg-cx-4-gl.webp', gtin: '7896056104266' },
  { id: 2619, name: 'MOLHO BARBECUE ZÁFRAN 1,05 KILO', category: 'Conservas/Enlatados', price: 0, image: 'https://www.marquesvendaspmg.shop/images/molho-barbecue-zafran-105-kg-cx-05-bag.webp', gtin: '7898615170064' },
  { id: 2620, name: 'MOLHO DE PIMENTA EXTRA FORTE CHILLI BEANS CEPÊRA 60 ML (CX 12 VD)', category: 'Conservas/Enlatados', price: 0, image: 'https://www.marquesvendaspmg.shop/images/molho-de-pimenta-extra-forte-chilli-beans-cepera-60-ml-cx-12-vd.webp', gtin: '7896025801967' },
  { id: 2621, name: 'MOLHO DE PIMENTA MEXICANO CHILLI BEANS CEPÊRA 60 ML (CX 12 VD)', category: 'Conservas/Enlatados', price: 0, image: 'https://www.marquesvendaspmg.shop/images/molho-de-pimenta-mexicano-chilli-beans-cepera-60-ml-cx-12-vd.webp' },
  { id: 2622, name: 'MOLHO DE PIMENTA SWEET CHILLI HINATA 2,05 L', category: 'Conservas/Enlatados', price: 43.97, image: 'https://www.marquesvendaspmg.shop/images/molho-de-pimenta-sweet-chilli-hinata-205-l-cx-6-gl.webp', gtin: '0602883298712' },
  { id: 2623, name: 'MOLHO DE PIMENTA VERMELHA ARRIFANA 1,01 L', category: 'Conservas/Enlatados', price: 8.12, image: 'https://www.marquesvendaspmg.shop/images/molho-de-pimenta-vermelha-arrifana-101-l-cx-12-fr.webp', gtin: '7896056102897' },
  { id: 2624, name: 'MOLHO DE PIMENTA VERMELHA SRIRACHA SACHÊ FUGINI 6,5 ML (CX 144 UN)', category: 'Conservas/Enlatados', price: 20.24, image: 'https://www.marquesvendaspmg.shop/images/molho-de-pimenta-vermelha-sriracha-sache-fugini-65-ml-cx-144-un.webp' },
  { id: 2625, name: 'MOLHO DE TOMATE PIZZA ARRIFANA 1,7 KILO (CX 6 BAG)', category: 'Conservas/Enlatados', price: 54.31, image: 'https://www.marquesvendaspmg.shop/images/molho-de-tomate-pizza-arrifana-17-kg-cx-6-bag.webp', gtin: '7896056105348' },
  { id: 2626, name: 'MOLHO DE TOMATE TRADICIONAL ARRIFANA 1,7 KILO (CX 6 BAG)', category: 'Conservas/Enlatados', price: 54.31, image: 'https://www.marquesvendaspmg.shop/images/molho-de-tomate-tradicional-arrifana-17-kg-cx-6-bag.webp', gtin: '7896056105331' },
  { id: 2627, name: 'MOLHO PEQUENO SABOR QUEIJO CHEDDAR POLENGHI 100 G', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/molho-pequeno-sabor-queijo-cheddar-polenghi-100-g-cx-18-un.webp', gtin: '7891143021419' },
  { id: 2628, name: 'MOLHO SABOR QUEIJO CHEDDAR CATUPIRY 1,2 KILO', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/molho-sabor-queijo-cheddar-catupiry-12-kg-cx-6-bis.webp', gtin: '7896353303218' },
  { id: 2629, name: 'MOLHO TÁRTARO FOOD SERVICE KISABOR 1,01 KILO', category: 'Conservas/Enlatados', price: 19.33, image: 'https://www.marquesvendaspmg.shop/images/molho-tartaro-food-service-kisabor-101-cx-6-bag.webp', gtin: '7898937864153' },
  { id: 2630, name: 'MORANGO COM AMORA CONGELADA NEWBERRY 1,02 KILO', category: 'Doces/Frutas', price: 19.52, image: 'https://www.marquesvendaspmg.shop/images/morango-com-amora-congelada-newberry-102-kg-cx-10-pct.webp', gtin: '0631911797118' },
  { id: 2631, name: 'MORANGO CONGELADO SOPHARA 1,02 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/morango-congelado-sophara-102-kg-cx-10-pct.webp', gtin: '6224011060653' },
  { id: 2632, name: 'MOSTARDA COM MEL CEPÊRA 1,1 KILO', category: 'Derivados de Vegetal', price: 39.53, image: 'https://www.marquesvendaspmg.shop/images/mostarda-com-mel-cepera-11-kg-cx-6-bag.webp', gtin: '7896025806016' },
  { id: 2633, name: 'MOSTARDA DIJON CEPÊRA 1,1 KILO', category: 'Derivados de Vegetal', price: 22.29, image: 'https://www.marquesvendaspmg.shop/images/mostarda-dijon-cepera-11-kg-cx-6-bag.webp', gtin: '7896025806122' },
  { id: 2634, name: 'MOSTARDA SACHÊ BOM SABOR 7 G (CX 182 UN)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/mostarda-sache-bom-sabor-7-g-cx-182-un.webp', gtin: '7896804600071' },
  { id: 2635, name: 'MUÇARELA CATUPIRY LANCHE 4 KG', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/mucarela-catupiry-4-kg-cx-6-pc.webp', gtin: '7896353302518' },
  { id: 2636, name: 'MUÇARELA DE BÚFALA QUALIMUUM 4 KG', category: 'Derivados de Leite', price: 51.97, image: 'https://www.marquesvendaspmg.shop/images/mucarela-de-bufala-qualimuum-4-kg-cx-6-pc.webp', gtin: '7898130991205' },
  { id: 2637, name: 'MUÇARELA DE VACA E BÚFALA FIOR DI LATTE YEMA 330 G', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/mucarela-de-vaca-e-bufala-fior-di-latte-yema-330-g-cx-10-pct.webp', gtin: '7896425000014' },
  { id: 2638, name: 'MUÇARELA FATIADA IPANEMA 1 KILO', category: 'Derivados de Leite', price: 44.75, image: 'https://www.marquesvendaspmg.shop/images/mucarela-fatiada-ipanema-1-kg-cx-9-pct.webp', gtin: '7896114100759' },
  { id: 2639, name: 'MUÇARELA RALADA RJR 1 KILO', category: 'Derivados de Leite', price: 32.90, image: 'https://www.marquesvendaspmg.shop/images/mucarela-ralada-rjr-1-kg-fdo-10-pct.webp', gtin: '7898974698483' },
  { id: 2640, name: 'MÚSCULO DO TRASEIRO BOVINO RESFRIADO SEM OSSO JORDANÉSIA 2 KG', category: 'Derivados de Bovino', price: 39.36, image: 'https://www.marquesvendaspmg.shop/images/musculo-do-traseiro-bovino-resfriado-sem-osso-jordanesia-2-kg-cx-23-kg.webp' },
  { id: 2641, name: 'MÚSCULO DO TRASEIRO BOVINO RESFRIADO SEM OSSO MATOSO 4 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/musculo-do-traseiro-bovino-resfriado-sem-osso-matoso-4-kg-cx-27-kg.webp' },
  { id: 2642, name: 'NATA CEDRENSE 300 G', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/nata-cedrense-300-g-cx-12-pt.webp', gtin: '7896114120139' },
  { id: 2643, name: 'ÓLEO DE GERGELIM TORRADO HINATA 1 L', category: 'Orientais', price: 38.24, image: 'https://www.marquesvendaspmg.shop/images/oleo-de-gergelim-torrado-hinata-1-l-cx-12-un.webp', gtin: '0602883298729' },
  { id: 2644, name: 'ÓLEO DE GERGELIM TORRADO KAMAL 900 ML', category: 'Orientais', price: 0, image: 'https://www.marquesvendaspmg.shop/images/oleo-de-gergelim-torrado-kamal-900-ml-cx-12-un.webp', gtin: '7898665811528' },
  { id: 2645, name: 'ÓLEO DE GIRASSOL FINÍSSIMA 900 ML', category: 'Derivados de Vegetal', price: 11.43, image: 'https://www.marquesvendaspmg.shop/images/oleo-de-girassol-finissima-900-ml-cx-12-fr.webp', gtin: '7898920918146' },
  { id: 2646, name: 'ÓLEO DE SOJA VITALIV 900 ML (CX 20 FR)', category: 'Derivados de Vegetal', price: 172.20, image: 'https://www.marquesvendaspmg.shop/images/oleo-de-soja-vitaliv-900-ml-cx-20-fr.webp', gtin: '7898247780297' },
  { id: 2647, name: 'OVO INTEGRAL PASTEURIZADO RESFRIADO MAXXIOVOS 1 KILO', category: 'Derivados de Ave', price: 18.66, image: 'https://www.marquesvendaspmg.shop/images/ovo-integral-pasteurizado-resfriado-maxxiovos-1-kg-cx-12-un.webp', gtin: '7896084571016' },
  { id: 2648, name: 'PAIO SUÍNO CERATTI 350 G', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/paio-suino-ceratti-350-g-cx-14-pct.webp', gtin: '7898618521481' },
  { id: 2649, name: 'PALETA BOVINA CONGELADA EM BIFE ALFAMA 2 KILO', category: 'Derivados de Bovino', price: 92.08, image: 'https://www.marquesvendaspmg.shop/images/paleta-bovina-congelada-em-bife-alfama-2-kg-cx-3-pct.webp', gtin: '7898978666037' },
  { id: 2650, name: 'PALETA SUÍNA SEM OSSO SEM PELE CONGELADA FRIELLA 6 KG', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/paleta-suina-sem-osso-sem-pele-congelada-friella-6-kg-cx-24-kg.webp', gtin: '7898017336495' },
  { id: 2651, name: 'PALETA SUÍNA SEM OSSO SEM PELE CONGELADA MY PORK 9 KG', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/paleta-suina-sem-osso-sem-pele-congelada-my-pork-9-kg-cx-19-kg.webp', gtin: '7898727250869' },
  { id: 2652, name: 'PÃO DE ALHO RESFRIADO AURORA 300 G', category: 'Farináceos', price: 10.37, image: 'https://www.marquesvendaspmg.shop/images/pao-de-alho-resfriado-aurora-300-g-cx-12-pct.webp', gtin: '7891164029272' },
  { id: 2653, name: 'PÃO DE QUEIJO CONGELADO MAX LANCHE FORNO DE MINAS 1 KILO', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/pao-de-queijo-congelado-max-lanche-forno-de-minas-1-kg-cx-10-pct.webp', gtin: '7896074603888' },
  { id: 2654, name: 'PÃO DE QUEIJO GRANDE CONGELADO BRASA BURGUERS 70 G 1 KILO', category: 'Farináceos', price: 20.38, image: 'https://www.marquesvendaspmg.shop/images/pao-de-queijo-grande-congelado-brasa-burguers-70-g-1-kg-cx-10-pct.webp', gtin: '7898600721622' },
  { id: 2655, name: 'PÃO DE QUEIJO PEQUENO CONGELADO BRASA BURGUERS 15 G 1 KILO', category: 'Farináceos', price: 20.38, image: 'https://www.marquesvendaspmg.shop/images/pao-de-queijo-pequeno-congelado-brasa-burguers-15-g-1-kg-cx-10-pct.webp', gtin: '7898600721615' },
  { id: 2656, name: 'PÁPRICA DOCE PENINA 500 G', category: 'Derivados de Vegetal', price: 24.96, image: 'https://www.marquesvendaspmg.shop/images/paprica-doce-penina-500-g-fdo-10-pct.webp', gtin: '7897389300967' },
  { id: 2657, name: 'PARMESÃO 6 MESES SCALA 6 KG', category: 'Derivados de Leite', price: 81.27, image: 'https://www.marquesvendaspmg.shop/images/parmesao-6-meses-scala-6-kg-cx-1-pc.webp', gtin: '7898039680347' },
  { id: 2658, name: 'PARMESÃO FRACIONADO IPANEMA 200 G', category: 'Derivados de Leite', price: 18.02, image: 'https://www.marquesvendaspmg.shop/images/parmesao-fracionado-ipanema-200-g-cx-12-un.webp', gtin: '7896114102340' },
  { id: 2659, name: 'PARMESÃO RALADO SEM DESIDRATAR SCALA 500 G', category: 'Derivados de Leite', price: 46.36, image: 'https://www.marquesvendaspmg.shop/images/parmesao-ralado-sem-desidratar-scala-500-g-fdo-10-pct.webp', gtin: '7898039680293' },
  { id: 2660, name: 'PARMESÃO TROPICAL CRISTAL 5 KG', category: 'Derivados de Leite', price: 37.98, image: 'https://www.marquesvendaspmg.shop/images/parmesao-tropical-cristal-5-kg-cx-4-pc.webp', gtin: '7898930456201' },
  { id: 2661, name: 'PASSATA FUGINI 1,7 KILO', category: 'Conservas/Enlatados', price: 0, image: 'https://www.marquesvendaspmg.shop/images/passata-fugini-17-kg-cx-6-bag.webp', gtin: '7897517200305' },
  { id: 2662, name: 'PATINHO BOVINO CONGELADO EM CUBOS ALFAMA 2 KILO', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/patinho-bovino-congelado-em-cubos-alfama-2-kg-cx-3-pct.webp', gtin: '7898978666297' },
  { id: 2663, name: 'PATINHO BOVINO RESFRIADO NOSSO BEEF FRIGO NOSSO 6 KG', category: 'Derivados de Bovino', price: 47.97, image: 'https://www.marquesvendaspmg.shop/images/patinho-bovino-resfriado-nosso-beef-frigo-nosso-6-kg-cx-22-kg.webp', gtin: '7898626450193' },
  { id: 2664, name: 'PEITO BOVINO RESFRIADO SEM OSSO MATOSO 5 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/peito-bovino-resfriado-sem-osso-matoso-5-kg-cx-23-kg.webp' },
  { id: 2665, name: 'PEITO DE FRANGO CONGELADO COM OSSO TEMPERADO AVELÍCIA (CX 20 KILO)', category: 'Derivados de Ave', price: 210.08, image: 'https://www.marquesvendaspmg.shop/images/peito-de-frango-congelado-com-osso-temperado-avelicia-cx-20-kg.webp', gtin: '7897560936992' },
  { id: 2666, name: 'PEITO DE FRANGO CONGELADO EM CUBOS ALFAMA 2 KILO (CX 3 PCT)', category: 'Derivados de Ave', price: 132.03, image: 'https://www.marquesvendaspmg.shop/images/peito-de-frango-congelado-em-cubos-alfama-2-kg-cx-3-pct.webp', gtin: '7898978666051' },
  { id: 2667, name: 'PEITO DE FRANGO CONGELADO EM TIRAS ALFAMA 2 KILO (CX 3 PCT)', category: 'Derivados de Ave', price: 132.03, image: 'https://www.marquesvendaspmg.shop/images/peito-de-frango-congelado-em-tiras-alfama-2-kg-cx-3-pct.webp', gtin: '7898978666143' },
  { id: 2668, name: 'PERNIL SUÍNO CONGELADO SEM OSSO E SEM COURO TCHÊ 12 KG', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/pernil-suino-congelado-sem-osso-e-sem-couro-tche-12-kg-cx-23-kg.webp', gtin: '7898665250945' },
  { id: 2669, name: 'PERNIL SUÍNO SALGADO REFFINATO 5 KILO', category: 'Derivados de Suíno', price: 125.92, image: 'https://www.marquesvendaspmg.shop/images/pernil-suino-salgado-reffinato-5-kg-cx-2-pct.webp', gtin: '7898966869136' },
  { id: 2670, name: 'PÊSSEGO EM CALDA TOZZI 450 G', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/pessego-em-calda-tozzi-450-g-cx-12-lt.webp', gtin: '7898909755656' },
  { id: 2671, name: 'PÊSSEGO EM CALDA ZERO TOZZI 450 G', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/pessego-em-calda-zero-tozzi-450-g-cx-12-lt.webp', gtin: '7898598811602' },
  { id: 2672, name: 'PICANHA BOVINA RESFRIADA TIPO A MATOSO 1.2 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/picanha-bovina-resfriada-tipo-a-matoso-12-kg-cx-13-kg.webp' },
  { id: 2673, name: 'PRESUNTO CERATTI 3,5 KILO', category: 'Derivados de Suíno', price: 103.05, image: 'https://www.marquesvendaspmg.shop/images/presunto-ceratti-35-kg-cx-2-pc.webp', gtin: '7898618521535' },
  { id: 2674, name: 'PRESUNTO PIF PAF 3,8 KILO', category: 'Derivados de Suíno', price: 72.89, image: 'https://www.marquesvendaspmg.shop/images/presunto-pif-paf-38-kg-cx-2-pc.webp', gtin: '7896581301635' },
  { id: 2675, name: 'PROVOLONE TIROLEZ 5 KG', category: 'Derivados de Leite', price: 74.62, image: 'https://www.marquesvendaspmg.shop/images/provolone-tirolez-pc-5-kg.webp', gtin: '17896030503037' },
  { id: 2676, name: 'PROVOLONE YEMA 5 KG', category: 'Derivados de Leite', price: 57.27, image: 'https://www.marquesvendaspmg.shop/images/provolone-yema-pc-5-kg.webp', gtin: '7896425000366' },
  { id: 2677, name: 'PROVOLONETE IPANEMA 300 G', category: 'Derivados de Leite', price: 22.05, image: 'https://www.marquesvendaspmg.shop/images/provolonete-ipanema-300-g-cx-12-un.webp', gtin: '7896114144487' },
  { id: 2678, name: 'PURÊ DE BATATAS PENINA 500 G', category: 'Derivados de Vegetal', price: 20.26, image: 'https://www.marquesvendaspmg.shop/images/pure-de-batatas-penina-500-g-cx-20-pct.webp', gtin: '7897389304668' },
  { id: 2679, name: 'QUEIJO BRIE FORMA SÃO VICENTE 1 KILO', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/queijo-brie-forma-sao-vicente-1-kg-cx-3-pc.webp', gtin: '7896926700031' },
  { id: 2680, name: 'QUEIJO COALHO BARRA SCALA 2 KG', category: 'Derivados de Leite', price: 71.57, image: 'https://www.marquesvendaspmg.shop/images/queijo-coalho-barra-scala-2-kg-cx-6-un.webp', gtin: '7898039680804' },
  { id: 2681, name: 'QUEIJO FRACIONADO EMMENTAL DOR 200 G', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/queijo-fracionado-emmental-dor-200-g-cx-12-un.webp', gtin: '7898902568628' },
  { id: 2682, name: 'QUEIJO MINAS PADRÃO IPANEMA 0.500 KG (500 GRAMAS)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/queijo-minas-padrao-ipanema-500-g-cx-16-pc.webp', gtin: '7896114100186' },
  { id: 2683, name: 'QUEIJO PRATO FATIADO IPANEMA 1 KILO', category: 'Derivados de Leite', price: 44.75, image: 'https://www.marquesvendaspmg.shop/images/queijo-prato-fatiado-ipanema-1-kg-cx-9-pct.webp', gtin: '7896114100742' },
  { id: 2684, name: 'RABO BOVINO CONGELADO BBM FRIGOJALES 1.2 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/rabo-bovino-congelado-bbm-frigojales-12-kg-cx-16-kg.webp' },
  { id: 2685, name: 'REQUEIJÃO COM JALAPENO CATUPIRY SEM AMIDO 1,01 KILO', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/requeijao-com-jalapeno-catupiry-sem-amido-101-kg-cx-6-bis.webp', gtin: '7896353302983' },
  { id: 2686, name: 'REQUEIJÃO COM PIMENTA BIQUINHO CATUPIRY SEM AMIDO 1,01 KILO', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/requeijao-com-pimenta-biquinho-catupiry-sem-amido-101-kg-cx-6-bis.webp', gtin: '7896353302976' },
  { id: 2687, name: 'REQUEIJÃO COPO CRIOULO SEM AMIDO 220 G (CX 24 UN)', category: 'Derivados de Leite', price: 326.21, image: 'https://www.marquesvendaspmg.shop/images/requeijao-copo-crioulo-sem-amido-220-g-cx-24-un.webp', gtin: '7896077602093' },
  { id: 2688, name: 'REQUEIJÃO COPO GRANDE CATUPIRY SEM AMIDO 400 G (CX 15 UN)', category: 'Derivados de Leite', price: 327.69, image: 'https://www.marquesvendaspmg.shop/images/requeijao-copo-grande-catupiry-sem-amido-400-g-cx-15-un.webp', gtin: '7896353303393' },
  { id: 2689, name: 'REQUEIJÃO COPO GRANDE IPANEMA SEM AMIDO 380 G (CX 12 UN)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/requeijao-copo-grande-ipanema-sem-amido-380-g-cx-12-un.webp', gtin: '7896114101688' },
  { id: 2690, name: 'REQUEIJÃO COPO PEQUENO IPANEMA SEM AMIDO 180 G (CX 24 UN)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/requeijao-copo-pequeno-ipanema-sem-amido-180-g-cx-24-un.webp' },
  { id: 2691, name: 'REQUEIJÃO IPANEMA SEM AMIDO (BD 3,6 KILO)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/requeijao-ipanema-sem-amido-bd-36-kg.webp', gtin: '7896114101732' },
  { id: 2692, name: 'REQUEIJÃO QUATRO QUEIJOS CATUPIRY SEM AMIDO 1,01 KILO', category: 'Derivados de Leite', price: 47.05, image: 'https://www.marquesvendaspmg.shop/images/requeijao-quatro-queijos-catupiry-sem-amido-101-kg-cx-6-bis.webp', gtin: '7896353301535' },
  { id: 2693, name: 'REQUEIJÃO SABOR CHEDDAR IPANEMA 1,2 KILO', category: 'Derivados de Leite', price: 35.42, image: 'https://www.marquesvendaspmg.shop/images/requeijao-sabor-cheddar-ipanema-12-kg-cx-6-bis.webp', gtin: '7896114101329' },
  { id: 2694, name: 'RICOTA FRESCA CAMBUIENSE 0.500 KG (500 GRAMAS)', category: 'Derivados de Leite', price: 13.99, image: 'https://www.marquesvendaspmg.shop/images/ricota-fresca-cambuiense-500-cx-16-pc.webp', gtin: '7898121720210' },
  { id: 2695, name: 'SAL REFINADO IODADO MARFIM 1 KILO (FDO 10 PCT)', category: 'Derivados de Vegetal', price: 18.22, image: 'https://www.marquesvendaspmg.shop/images/sal-refinado-iodado-marfim-1-kg-fdo-10-pct.webp', gtin: '7896430500059' },
  { id: 2696, name: 'SAL REFINADO IODADO MASTER 1 KILO (FDO 10 PCT)', category: 'Derivados de Vegetal', price: 18.30, image: 'https://www.marquesvendaspmg.shop/images/sal-refinado-iodado-master-1-kg-fdo-10-pct.webp', gtin: '7898002360115' },
  { id: 2697, name: 'SALAME ITALIANO DEFUMADO BORELLA 0.300 KG (300 GRAMAS)', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/salame-italiano-defumado-borella-300-g-cx-3-kg.webp', gtin: '7891515637811' },
  { id: 2698, name: 'SALAME ITALIANO SADIA 0.600 KG (600 GRAMAS)', category: 'Derivados de Suíno', price: 86.56, image: 'https://www.marquesvendaspmg.shop/images/salame-italiano-sadia-600-g-cx-6-kg.webp', gtin: '7893000124912' },
  { id: 2699, name: 'SALSA FLOCOS DESIDRATADA BRASILSECO 250 G', category: 'Derivados de Vegetal', price: 8.61, image: 'https://www.marquesvendaspmg.shop/images/salsa-flocos-desidratada-brasilseco-250-g-fdo-20-pct.webp', gtin: '7898632341119' },
  { id: 2700, name: 'SALSICHA RESFRIADA HOT DOG BRASA 2,5 KILO', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/salsicha-resfriada-hot-dog-brasa-25-kg-cx-6-pct.webp', gtin: '7898600722100' },
  { id: 2701, name: 'SELETA DE LEGUMES CONGELADA ATIGEL 2,5 KILO (CX 4 PCT)', category: 'Derivados de Vegetal', price: 106.47, image: 'https://www.marquesvendaspmg.shop/images/seleta-de-legumes-congelada-atigel-25-kg-cx-4-pct.webp', gtin: '7896532100768' },
  { id: 2702, name: 'SELETA DE LEGUMES FUGINI 1.7 KILO', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/seleta-de-legumes-fugini-17-kg-cx-6-bag.webp', gtin: '7897517209711' },
  { id: 2703, name: 'SOBRECOXAS DE FRANGO CONGELADAS COM OSSO ROSAVES (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/sobrecoxas-de-frango-congeladas-com-osso-rosaves-cx-20-kg.webp', gtin: '7898158670410' },
  { id: 2704, name: 'STEAK DE FRANGO EMPANADO CONGELADO PERDIGÃO 100 G (CX 45 UN)', category: 'Derivados de Ave', price: 96.07, image: 'https://www.marquesvendaspmg.shop/images/steak-de-frango-empanado-congelado-perdigao-100-g-cx-45-un.webp', gtin: '7891515474126' },
  { id: 2705, name: 'STEAK DE FRANGO EMPANADO CONGELADO SADIA 100 G (CX 45 UN)', category: 'Derivados de Ave', price: 91.06, image: 'https://www.marquesvendaspmg.shop/images/steak-de-frango-empanado-congelado-sadia-100-g-cx-45-un.webp', gtin: '7891515474737' },
  { id: 2706, name: 'SUCO DA FRUTA ABACAXI 500 ML (PCT 12 UN)', category: 'Bebidas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/suco-da-fruta-abacaxi-500-ml-pct-12-un.webp', gtin: '7896005400012' },
  { id: 2707, name: 'SUCO DE TOMATE INTEGRAL ESPANHOL LA CUNA 1 L', category: 'Bebidas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/suco-de-tomate-integral-espanhol-la-cuna-1-l-cx-6-un.webp', gtin: '8436004991105' },
  { id: 2708, name: 'SUCO DE UVA TINTO INTEGRAL TETRA PACK NOVA ALIANÇA 1 L (CX 12 UN)', category: 'Bebidas', price: 102.69, image: 'https://www.marquesvendaspmg.shop/images/suco-de-uva-tinto-integral-tetra-pack-nova-alianca-1-l-cx-12-un.webp', gtin: '7896100503090' },
  { id: 2709, name: 'SUCO DEL VALLE MARACUJÁ TETRA PACK 1 L (CX 6 UN)', category: 'Bebidas', price: 66.63, image: 'https://www.marquesvendaspmg.shop/images/suco-del-valle-maracuja-tetra-pack-1-l-cx-6-un.webp', gtin: '7898341430074' },
  { id: 2710, name: 'SUCO DEL VALLE PÊSSEGO TETRA PACK 1 L (CX 6 UN)', category: 'Bebidas', price: 68.30, image: 'https://www.marquesvendaspmg.shop/images/suco-del-valle-pessego-tetra-pack-1-l-cx-6-un.webp', gtin: '7898341430036' },
  { id: 2711, name: 'SUPORTE TRIPÉ GOLDENPLAST (PCT 200 UN)', category: 'Acessórios', price: 12.54, image: 'https://www.marquesvendaspmg.shop/images/suporte-tripe-goldenplast-pct-200-un.webp', gtin: '7896668028936' },
  { id: 2712, name: 'TAPIOCA GRANULADA PQ 500 G', category: 'Farináceos', price: 8.01, image: 'https://www.marquesvendaspmg.shop/images/tapioca-granulada-pq-500-g-fd-12-pct.webp', gtin: '7896635502551' },
  { id: 2713, name: 'TAPIOCA RAIZES DO NORDESTE 500 G', category: 'Farináceos', price: 5.02, image: 'https://www.marquesvendaspmg.shop/images/tapioca-raizes-do-nordeste-500-g-fdo-24-pct.webp', gtin: '7898966023002' },
  { id: 2714, name: 'TOMATE PELADO INTEIRO CORPER  2,93 KILO', category: 'Conservas/Enlatados', price: 0, image: 'https://www.marquesvendaspmg.shop/images/tomate-pelado-inteiro-corper-293-kg-cx-6-lt.webp', gtin: '7791876048304' },
  { id: 2715, name: 'TORRESMO PRÉ FRITO UAI DAS GERAIS 500 G', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/torresmo-pre-frito-uai-das-gerais-500-g-cx-12-pct.webp', gtin: '7898187921033' },
  { id: 2716, name: 'VINAGRE DE VINHO TINTO TOSCANO 750 ML (CX 12 FR)', category: 'Derivados de Vegetal', price: 103.82, image: 'https://www.marquesvendaspmg.shop/images/vinagre-de-vinho-tinto-toscano-750-ml-cx-12-fr.webp', gtin: '7891144000741' },
  { id: 2717, name: 'VINHO CHILENO BRANCO SECO SAUVIGNON BLANC RESERVADO SANTA CAROLINA 750 ML (CX 12 UN)', category: 'Bebidas', price: 311.11, image: 'https://www.marquesvendaspmg.shop/images/vinho-chileno-branco-seco-sauvignon-blanc-reservado-santa-carolina-750-ml-cx-12-un.webp', gtin: '7804350596229' },
  { id: 2718, name: 'VINHO CHILENO ROSÉ MEIO SECO FINO CHILANO 750 ML (CX 12 UN)', category: 'Bebidas', price: 261.99, image: 'https://www.marquesvendaspmg.shop/images/vinho-chileno-rose-meio-seco-fino-chilano-750-ml-cx-12-un.webp', gtin: '7808725406021' },
  { id: 2719, name: 'VINHO CHILENO TINTO MEIO SECO CABERNET SAUVIGNON RESERVADO SANTA CAROLINA 750 ML (CX 12 UN)', category: 'Bebidas', price: 311.11, image: 'https://www.marquesvendaspmg.shop/images/vinho-chileno-tinto-meio-seco-cabernet-sauvignon-reservado-santa-carolina-750-ml-cx-12-un.webp', gtin: '7804350596236' },
  { id: 2720, name: 'VINHO PORTUGUÊS VERDE BRANCO MEIO SECO CALAMARES 750 ML (CX 6 UN)', category: 'Bebidas', price: 237.43, image: 'https://www.marquesvendaspmg.shop/images/vinho-portugues-verde-branco-meio-seco-calamares-750-ml-cx-6-un.webp', gtin: '5601110008099' },
  { id: 2721, name: 'ARANHA DA ALCATRA BOVINA CONGELADA TODA HORA PLENA 1.2 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/aranha-da-alcatra-bovina-congelada-toda-hora-plena-12-kg-cx-23-kg.webp', gtin: '7899566300180' },
  { id: 2723, name: 'CONTRA FILÉ BOVINO RESFRIADO SEM NOIX FRIGOESTRELA 3 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/contra-file-bovino-resfriado-sem-noix-frigoestrela-3-kg-cx-24-kg.webp' },
  { id: 2724, name: 'CORDÃO DO FILÉ MIGNON BOVINO CONGELADO PLENA 2 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/cordao-do-file-mignon-bovino-congelado-plena-2-kg-cx-25-kg.webp', gtin: '7899566303129' },
  { id: 2725, name: 'COXÃO MOLE BOVINO RESFRIADO FRIGOESTRELA 9 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coxao-mole-bovino-resfriado-frigoestrela-9-kg-cx-21-kg.webp', gtin: '7892970034009' },
  { id: 2726, name: 'DESINFETANTE EUCALIPTO MINUANO 2 L (CX 6 GL)', category: 'Higiene', price: 0, image: 'https://www.marquesvendaspmg.shop/images/desinfetante-eucalipto-minuano-2-l-cx-6-gl.webp', gtin: '7897664140752' },
  { id: 2727, name: 'FERMENTO EM PÓ QUÍMICO TRADICIONAL ITAIQUARA 2 KILO', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/fermento-em-po-quimico-tradicional-itaiquara-2-kg-cx-12-un.webp', gtin: '7896545500258' },
  { id: 2728, name: 'FRALDINHA BOVINA RESFRIADA TODA HORA PLENA 1.3 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/fraldinha-bovina-resfriada-toda-hora-plena-13-kg-cx-15-kg.webp', gtin: '7899566300661' },
  { id: 2729, name: 'MAMINHA DA ALCATRA BOVINA RESFRIADA NOSSO BEEF FRIGO NOSSO 1.2 KG', category: 'Derivados de Bovino', price: 57.81, image: 'https://www.marquesvendaspmg.shop/images/maminha-da-alcatra-bovina-resfriada-nosso-beef-frigo-nosso-12-kg-cx-20-kg.webp' },
  { id: 2730, name: 'MANTEIGA SEM SAL QUATIGUÁ (CX 5 KILO)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/manteiga-sem-sal-quatigua-cx-5-kg.webp', gtin: '7898994334484' },
  { id: 2731, name: 'MUÇARELA SUDOESTE 4 KG', category: 'Derivados de Leite', price: 30.91, image: 'https://www.marquesvendaspmg.shop/images/mucarela-sudoeste-4-kg-cx-6-pc.webp', gtin: '7898994844617' },
  { id: 2732, name: 'MÚSCULO DO TRASEIRO BOVINO RESFRIADO SEM OSSO PLENA 4 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/musculo-do-traseiro-bovino-resfriado-sem-osso-plena-4-kg-cx-27-kg.webp', gtin: '7899566305512' },
  { id: 2733, name: 'PATINHO BOVINO RESFRIADO FRIGOESTRELA 6 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/patinho-bovino-resfriado-frigoestrela-6-kg-cx-22-kg.webp', gtin: '7892970030933' },
  { id: 2734, name: 'ALCATRA COM MAMINHA BOVINA RESFRIADA BOI BRASIL 5 KG', category: 'Derivados de Bovino', price: 54.12, image: 'https://www.marquesvendaspmg.shop/images/alcatra-com-maminha-bovina-resfriada-boi-brasil-5-kg-cx-25-kg.webp', gtin: '7899782700146' },
  { id: 2735, name: 'ALGA MARINHA YAKI SUSHI NORI BLUE HINATA 140 G', category: 'Orientais', price: 29.98, image: 'https://www.marquesvendaspmg.shop/images/alga-marinha-yaki-sushi-nori-blue-hinata-140-g-cx-84-pct.webp', gtin: '0630941622070' },
  { id: 2736, name: 'BATATA PALITO CONGELADA PRÉ FRITA 7 MM CORTE FINO FAST FOOD CRISPY BEM BRASIL 2 KILO (CX 6 PCT)', category: 'Derivados de Vegetal', price: 209.56, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-7-mm-corte-fino-fast-food-crispy-bem-brasil-2-kg-cx-6-pct.webp', gtin: '7898921567893' },
  { id: 2737, name: 'BATATA PALITO CONGELADA PRÉ FRITA 9 MM CORTE TRADICIONAL COOLMIND CRISTAL SIMPLOT 2 KILO (CX 6 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-9-mm-corte-tradicional-coolmind-cristal-simplot-2-kg-cx-6-pct.webp', gtin: '0071179054866' },
  { id: 2738, name: 'CHOCOLATE MEIO AMARGO MOEDAS GENUINE 2,05 KILO', category: 'Doces/Frutas', price: 131.74, image: 'https://www.marquesvendaspmg.shop/images/chocolate-meio-amargo-moedas-genuine-205-kg-cx-5-pct.webp', gtin: '7896036099339' },
  { id: 2739, name: 'CUPIM BOVINO CONGELADO TIPO A BOI BRASIL 2 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/cupim-bovino-congelado-tipo-a-boi-brasil-2-kg-cx-25-kg.webp', gtin: '7899782701211' },
  { id: 2741, name: 'FILÉ DE PEITO DE FRANGO CONGELADO SEM OSSO SEM PELE SEM SASSAMI CANÇÃO (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-de-peito-de-frango-congelado-sem-osso-sem-pele-sem-sassami-cancao-cx-20-kg.webp', gtin: '7898208480754' },
  { id: 2742, name: 'FRALDINHA BOVINA RESFRIADA BOI BRASIL 1.2 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/fraldinha-bovina-resfriada-boi-brasil-12-kg-cx-24-kg.webp', gtin: '7899782701693' },
  { id: 2743, name: 'MACARRÃO PARAFUSO COM OVOS PETYBON 500 G (FDO 18 PCT)', category: 'Farináceos', price: 65.44, image: 'https://www.marquesvendaspmg.shop/images/macarrao-parafuso-com-ovos-petybon-500-g-fdo-18-pct.webp', gtin: '7896005214336' },
  { id: 2745, name: 'ÓLEO DE SOJA FRY 300 COAMO (BD 15,8 L)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/oleo-de-soja-fry-300-coamo-bd-158-l.webp', gtin: '7896279603430' },
  { id: 2746, name: 'PEITO BOVINO RESFRIADO SEM OSSO FRIGOESTRELA 8 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/peito-bovino-resfriado-sem-osso-frigoestrela-8-kg-cx-23-kg.webp', gtin: '7892970037505' },
  { id: 2747, name: 'PICANHA BOVINA RESFRIADA TIPO A BOI BRASIL 1.4 KG', category: 'Derivados de Bovino', price: 91.16, image: 'https://www.marquesvendaspmg.shop/images/picanha-bovina-resfriada-tipo-a-boi-brasil-14-kg-cx-17-kg.webp' },
  { id: 2748, name: 'RABO BOVINO CONGELADO BOI BRASIL 2 KG', category: 'Derivados de Bovino', price: 36.90, image: 'https://www.marquesvendaspmg.shop/images/rabo-bovino-congelado-boi-brasil-2-kg-cx-18-kg.webp', gtin: '7899782705301' },
  { id: 2749, name: 'SUCO PEQUENO SUFRESH MARACUJÁ 200 ML (CX 27 UN)', category: 'Bebidas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/suco-pequeno-sufresh-maracuja-200-ml-cx-27-un.webp', gtin: '7898192030157' },
  { id: 2750, name: 'SUCO PEQUENO SUFRESH UVA 200 ML (CX 27 UN)', category: 'Bebidas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/suco-pequeno-sufresh-uva-200-ml-cx-27-un.webp', gtin: '7898192030201' },
  { id: 2751, name: 'SUCO SUFRESH MARACUJÁ LATA 265 ML (PCT 12 LT)', category: 'Bebidas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/suco-sufresh-maracuja-lata-265-ml-pct-12-lt.webp', gtin: '7898192032458' },
  { id: 2752, name: 'SUCO SUFRESH UVA LATA 265 ML (PCT 12 LT)', category: 'Bebidas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/suco-sufresh-uva-lata-265-ml-pct-12-lt.webp', gtin: '7898192032731' },
  { id: 2753, name: 'WASABI EM PÓ PREMIUM HINATA 1,01 KILO', category: 'Orientais', price: 40.64, image: 'https://www.marquesvendaspmg.shop/images/wasabi-em-po-premium-hinata-101-kg-cx-10-pct.webp', gtin: '0602883298606' },
  { id: 2754, name: 'ALCATRA BOVINA CONGELADA EM BIFE ALFAMA 2 KILO', category: 'Derivados de Bovino', price: 128.09, image: 'https://www.marquesvendaspmg.shop/images/alcatra-bovina-congelada-em-bife-alfama-2-kg-cx-3-pct.webp', gtin: '7898978666006' },
  { id: 2755, name: 'ALGA MARINHA YAKI SUSHI NORI GREEN TAICHI 140 G', category: 'Orientais', price: 30.65, image: 'https://www.marquesvendaspmg.shop/images/alga-marinha-yaki-sushi-nori-green-taichi-140-g-cx-70-pct.webp', gtin: '6977129602214' },
  { id: 2756, name: 'ATUM RALADO EM ÓLEO CHICHARRO SAINT PAUL 410 G', category: 'Derivados do Mar', price: 0, image: 'https://www.marquesvendaspmg.shop/images/atum-ralado-em-oleo-chicharro-saint-paul-410-g-cx-24-lt.webp', gtin: '7899801015077' },
  { id: 2758, name: 'CORAÇÃO DE FRANGO CONGELADO AVELÍCIA (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coracao-de-frango-congelado-avelicia-cx-20-kg.webp', gtin: '7897560937340' },
  { id: 2759, name: 'COXAS E SOBRECOXAS DE FRANGO CONGELADAS COM OSSO C.VALE (CX 18 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coxas-e-sobrecoxas-de-frango-congeladas-com-osso-cvale-cx-18-kg.webp' },
  { id: 2763, name: 'FILÉ MIGNON SUÍNO CONGELADO TCHÊ ESTRELA 2 KG', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-mignon-suino-congelado-tche-estrela-2-kg-cx-19-kg.webp', gtin: '7898665250877' },
  { id: 2764, name: 'FRANGO A PASSARINHO CONGELADO TEMPERADO ADORO (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/frango-a-passarinho-congelado-temperado-adoro-cx-20-kg.webp', gtin: '7897560910114' },
  { id: 2765, name: 'ITUBAÍNA TUTTI FRUTTI RETRÔ ZERO LATA 350 ML (PCT 12 LT)', category: 'Bebidas', price: 43.41, image: 'https://www.marquesvendaspmg.shop/images/itubaina-tutti-frutti-retro-zero-lata-350-ml-pct-12-lt.webp', gtin: '7896052604999' },
  { id: 2766, name: 'PIMENTA BIQUINHO PORTO BELLO 2 KILO', category: 'Conservas/Enlatados', price: 57.26, image: 'https://www.marquesvendaspmg.shop/images/pimenta-biquinho-porto-bello-2-kg-cx-6-bd.webp', gtin: '7898622811875' },
  { id: 2768, name: 'SOBRECOXAS DE FRANGO CONGELADAS COM OSSO NUTRIBEM (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/sobrecoxas-de-frango-congeladas-com-osso-nutribem-cx-20-kg.webp', gtin: '7898905837639' },
  { id: 2769, name: 'TOMATE SECO PORTO BELLO 1,4 KILO', category: 'Conservas/Enlatados', price: 29.32, image: 'https://www.marquesvendaspmg.shop/images/tomate-seco-porto-bello-14-kg-cx-6-bd.webp', gtin: '7898622813039' },
  { id: 2771, name: 'AMENDOIM CROCANTE GRANULADO MARVI 1 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/amendoim-crocante-granulado-marvi-1-kg-cx-6-pct.webp', gtin: '7896068422334' },
  { id: 2772, name: 'BACALHAU POLACA DO ALASCA SALGADO SECO FILÉ EM PEDAÇOS BRASMAR 5 KILO', category: 'Derivados do Mar', price: 263.17, image: 'https://www.marquesvendaspmg.shop/images/bacalhau-polaca-do-alasca-salgado-seco-file-em-pedacos-brasmar-5-kg-cx-2-pct.webp', gtin: '5606669334859' },
  { id: 2773, name: 'CASTANHA DE CAJU CROCANTE GRANULADO MARVI 1 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/castanha-de-caju-crocante-granulado-marvi-1-kg-cx-6-pct.webp', gtin: '7896068422358' },
  { id: 2774, name: 'CHOCOLATE EM PÓ 100% CACAU MARVI 1,05 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-em-po-100-cacau-marvi-105-kg-cx-4-pct.webp', gtin: '7896068420743' },
  { id: 2775, name: 'CHOCOLATE EM PÓ 50% CACAU MARVI 1,05 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-em-po-50-cacau-marvi-105-kg-cx-6-pct.webp', gtin: '7896068420736' },
  { id: 2776, name: 'CHOCOLATE GRANULADO MACIO MARVI 1,01 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-granulado-macio-marvi-101-kg-cx-4-pct.webp', gtin: '7896068422549' },
  { id: 2777, name: 'CORDÃO DO FILÉ MIGNON BOVINO RESFRIADO FRIGO NOSSO 2 KG', category: 'Derivados de Bovino', price: 49.20, image: 'https://www.marquesvendaspmg.shop/images/cordao-do-file-mignon-bovino-resfriado-frigo-nosso-2-kg-cx-20-kg.webp', gtin: '7898960611830' },
  { id: 2778, name: 'COXÃO DURO BOVINO RESFRIADO BOI BRASIL NA MESA 6 KG', category: 'Derivados de Bovino', price: 44.28, image: 'https://www.marquesvendaspmg.shop/images/coxao-duro-bovino-resfriado-boi-brasil-na-mesa-6-kg-cx-27-kg.webp' },
  { id: 2779, name: 'CREME CONFEITEIRO MARVI 400 G', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/creme-confeiteiro-marvi-400-g-fdo-6-pct.webp', gtin: '7896068427919' },
  { id: 2780, name: 'CREME DE LEITE LEVE 15% DE GORDURA LIDER 200 G (CX 27 UN)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/creme-de-leite-leve-15-de-gordura-lider-200-g-cx-27-un.webp', gtin: '7896569400848' },
  { id: 2781, name: 'FARINHA DE TRIGO PANETONE TIPO 1 ANACONDA 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-panetone-tipo-1-anaconda-5-kg-fdo-25-kg.webp', gtin: '7896419471141' },
  { id: 2782, name: 'FAROFA DE AMENDOIM MARVI 1 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/farofa-de-amendoim-marvi-1-kg-cx-8-pct.webp', gtin: '7896068422501' },
  { id: 2783, name: 'FILÉ DE COXAS E SOBRECOXAS DE FRANGO CONGELADAS DIPLOMATA (CX 18 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-de-coxas-e-sobrecoxas-de-frango-congeladas-diplomata-cx-18-kg.webp', gtin: '7898149040048' },
  { id: 2784, name: 'FILÉ MIGNON BOVINO CONGELADO "3 / 4" SEM CORDÃO JORDANÉSIA 1.5 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-mignon-bovino-congelado-3-4-sem-cordao-jordanesia-15-kg-cx-27-kg.webp' },
  { id: 2785, name: 'FILEZINHO SASSAMI DE FRANGO CONGELADO DIPLOMATA (CX 18 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/filezinho-sassami-de-frango-congelado-diplomata-cx-18-kg.webp', gtin: '7898149040123' },
  { id: 2786, name: 'MOLHO SABOR QUEIJO CHEDDAR IPANEMA 1 KILO', category: 'Derivados de Leite', price: 25.54, image: 'https://www.marquesvendaspmg.shop/images/molho-sabor-queijo-cheddar-ipanema-1-kg-cx-6-bis.webp', gtin: '7896114102470' },
  { id: 2787, name: 'MUÇARELA TRADICIONAL 4 KG', category: 'Derivados de Leite', price: 33.29, image: 'https://www.marquesvendaspmg.shop/images/mucarela-tradicional-4-kg-cx-6-pc.webp', gtin: '7897153001915' },
  { id: 2789, name: 'PALETA BOVINA RESFRIADA SEM OSSO E SEM MÚSCULO JORDANÉSIA 10 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/paleta-bovina-resfriada-sem-osso-e-sem-musculo-jordanesia-10-kg-cx-23-kg.webp' },
  { id: 2790, name: 'PARMESÃO 9 MESES EL MAESTRO 7 KG', category: 'Derivados de Leite', price: 71.82, image: 'https://www.marquesvendaspmg.shop/images/parmesao-9-meses-el-maestro-7-kg-cx-2-pc.webp', gtin: '7898968171930' },
  { id: 2791, name: 'QUEIJO MINAS FRESCAL CAMANDUCAIA 0.500 KG ( 500 GRAMAS)', category: 'Derivados de Leite', price: 34.65, image: 'https://www.marquesvendaspmg.shop/images/queijo-minas-frescal-camanducaia-500-g-cx-30-pc.webp', gtin: '7898046240015' },
  { id: 2792, name: 'RICOTA FRESCA CAMANDUCAIA 0.250 KG ( 250 GRAMAS)', category: 'Derivados de Leite', price: 10.74, image: 'https://www.marquesvendaspmg.shop/images/ricota-fresca-camanducaia-250-g-cx-24-un.webp', gtin: '7898046240039' },
  { id: 2793, name: 'TEMPERO ALHO E SAL FOOD SERVICE QUERO 1,01 KILO', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/tempero-alho-e-sal-food-service-quero-101-kg-cx-6-pt.webp', gtin: '7898635645207' },
  { id: 2794, name: 'TEMPERO COMPLETO COM PIMENTA FOOD SERVICE QUERO 1,01 KILO', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/tempero-completo-com-pimenta-food-service-quero-101-kg-cx-6-pt.webp', gtin: '7898635645214' },
  { id: 2795, name: 'TEMPERO COMPLETO SEM PIMENTA FOOD SERVICE QUERO 1,01 KILO', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/tempero-completo-sem-pimenta-food-service-quero-101-kg-cx-6-pt.webp', gtin: '7898635645221' },
  { id: 2796, name: 'TEMPERO PARA BATATA FRITA HEINZ 70 G', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/tempero-para-batata-frita-heinz-70-g-cx-12-fr.webp', gtin: '7898635644446' },
  { id: 2797, name: 'ACÉM BOVINO RESFRIADO NOSSO BEEF FRIGO NOSSO 10 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/acem-bovino-resfriado-nosso-beef-frigo-nosso-14-kg-cx-28-kg.jpg' },
  { id: 2798, name: 'AÇÚCAR CRISTAL UNIÃO (FDO 20 KILO)', category: 'Doces/Frutas', price: 71.69, image: 'https://www.marquesvendaspmg.shop/images/acucar-cristal-uniao-fdo-20-kg.webp', gtin: '7891910030941' },
  { id: 2799, name: 'ÁGUA MINERAL LINDÓYA COM GÁS 510 ML (PCT 12 UN)', category: 'Bebidas', price: 22.65, image: 'https://www.marquesvendaspmg.shop/images/agua-mineral-lindoya-com-gas-510-ml-pct-12-un.webp', gtin: '7896089500318' },
  { id: 2800, name: 'ÁGUA MINERAL LINDÓYA SEM GÁS 510 ML (PCT 12 UN)', category: 'Bebidas', price: 18.66, image: 'https://www.marquesvendaspmg.shop/images/agua-mineral-lindoya-sem-gas-510-ml-pct-12-un.webp', gtin: '7896089500103' },
  { id: 2801, name: 'APRESUNTADO PIF PAF 3,8 KILO', category: 'Derivados de Suíno', price: 61.15, image: 'https://www.marquesvendaspmg.shop/images/apresuntado-pif-paf-38-kg-cx-2-pc.webp', gtin: '7896581301734' },
  { id: 2802, name: 'ARANHA DA ALCATRA BOVINA RESFRIADA FRIGOESTRELA 1.4 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/aranha-da-alcatra-bovina-resfriada-frigoestrela-14-kg-cx-22-kg.webp', gtin: '7892970037611' },
  { id: 2803, name: 'AZEITONA VERDE GORDAL 12 X 16 TOZZI 1.8 KILO', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/azeitona-verde-gordal-12-x-16-tozzi-18-kg-cx-4-bd.webp', gtin: '7898598810896' },
  { id: 2804, name: 'BACON FATIADO BARRIGA SMOKE "FINO" MISTER BEEF 800 G', category: 'Derivados de Suíno', price: 39.43, image: 'https://www.marquesvendaspmg.shop/images/bacon-fatiado-barriga-smoke-fino-mister-beef-800-g-cx-12-pct.webp', gtin: '7896780400689' },
  { id: 2805, name: 'BACON FATIADO BARRIGA SMOKE "GROSSO" MISTER BEEF 800 G', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/bacon-fatiado-barriga-smoke-grosso-mister-beef-800-g-cx-12-pct.webp', gtin: '7896780400672' },
  { id: 2806, name: 'CAPA DE FILÉ BOVINA RESFRIADA BOI BRASIL NA MESA 2 KG', category: 'Derivados de Bovino', price: 39.36, image: 'https://www.marquesvendaspmg.shop/images/capa-de-file-bovina-resfriada-boi-brasil-na-mesa-2-kg-cx-29-kg.webp', gtin: '7899782705523' },
  { id: 2807, name: 'CHOCOLATE FORNEÁVEL AO LEITE BOM PRINCÍPIO 1,01 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-forneavel-ao-leite-bom-principio-101-kg-cx-6-bis.webp', gtin: '7897500606886' },
  { id: 2808, name: 'CHOCOLATE FORNEÁVEL AVELÃ BOM PRINCÍPIO 1,01 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-forneavel-avela-bom-principio-101-kg-cx-6-bis.webp', gtin: '7897500606893' },
  { id: 2809, name: 'CHOCOLATE FORNEÁVEL BRANCO BOM PRINCÍPIO 1,01 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-forneavel-branco-bom-principio-101-kg-cx-6-bis.webp', gtin: '7897500606909' },
  { id: 2810, name: 'CONTRA FILÉ BOVINO RESFRIADO SEM NOIX FRIGO NOSSO 7 KG', category: 'Derivados de Bovino', price: 62.73, image: 'https://www.marquesvendaspmg.shop/images/contra-file-bovino-resfriado-sem-noix-frigo-nosso-5-kg-cx-22-kg.webp' },
  { id: 2811, name: 'COXAS E SOBRECOXAS DE FRANGO CONGELADAS COM OSSO ADORO (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coxas-e-sobrecoxas-de-frango-congeladas-com-osso-adoro-cx-20-kg.webp', gtin: '7897560907961' },
  { id: 2812, name: 'COXINHAS DAS ASAS DE FRANGO CONGELADAS LAR (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coxinhas-das-asas-de-frango-congeladas-lar-cx-20-kg.webp', gtin: '7896419720799' },
  { id: 2813, name: 'CREAM CHEESE PEQUENO IPANEMA 150 G', category: 'Derivados de Leite', price: 6.39, image: 'https://www.marquesvendaspmg.shop/images/cream-cheese-pequeno-ipanema-150-g-cx-12-un.webp', gtin: '7896114102500' },
  { id: 2814, name: 'CUPIM BOVINO CONGELADO TIPO B PLENA 4 KG', category: 'Derivados de Bovino', price: 38.87, image: 'https://www.marquesvendaspmg.shop/images/cupim-bovino-congelado-tipo-b-plena-4-kg-cx-25-kg.webp', gtin: '7899566301781' },
  { id: 2815, name: 'ERVILHA CONGELADA ARRICO 2,5 KILO', category: 'Derivados de Vegetal', price: 34.98, image: 'https://www.marquesvendaspmg.shop/images/ervilha-congelada-arrico-25-kg-cx-4-pct.webp', gtin: '0631911140471' },
  { id: 2820, name: 'FILÉ DE COXAS E SOBRECOXAS DE FRANGO CONGELADO LEVO (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-de-coxas-e-sobrecoxas-de-frango-congelado-levo-cx-20-kg.webp', gtin: '7908350002442' },
  { id: 2821, name: 'FILÉ DE PEITO DE FRANGO CONGELADO SEM OSSO SEM PELE COM SASSAMI RICO (CX 20 KILO)', category: 'Derivados de Ave', price: 307.50, image: 'https://www.marquesvendaspmg.shop/images/file-de-peito-de-frango-congelado-sem-osso-sem-pele-com-sassami-rico-cx-20-kg.webp', gtin: '7897791200305' },
  { id: 2822, name: 'FILÉ DE PEITO DE FRANGO CONGELADO SEM OSSO SEM PELE SEM SASSAMI INTERFOLHADO SEARA (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-de-peito-de-frango-congelado-sem-osso-sem-pele-sem-sassami-interfolhado-seara-cx-20-kg.webp', gtin: '7894904220359' },
  { id: 2823, name: 'FILÉ MIGNON BOVINO RESFRIADO "3 / 4" SEM CORDÃO JORDANÉSIA 1.5 KG', category: 'Derivados de Bovino', price: 106.33, image: 'https://www.marquesvendaspmg.shop/images/file-mignon-bovino-resfriado-3-4-sem-cordao-jordanesia-15-kg-cx-24-kg.webp' },
  { id: 2824, name: 'FILÉ MIGNON BOVINO RESFRIADO "3 / 4" SEM CORDÃO TODA HORA PLENA 1.4 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-mignon-bovino-resfriado-3-4-sem-cordao-toda-hora-plena-14-kg-cx-14-kg.webp' },
  { id: 2825, name: 'FILÉ MIGNON BOVINO RESFRIADO "4 / 5" SEM CORDÃO PLENA BONNE 2 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-mignon-bovino-resfriado-4-5-sem-cordao-plena-bonne-2-kg-cx-16-kg.png', gtin: '7899566301927' },
  { id: 2826, name: 'FRALDINHA BOVINA RESFRIADA JORDANÉSIA 2 KG', category: 'Derivados de Bovino', price: 61.50, image: 'https://www.marquesvendaspmg.shop/images/fraldinha-bovina-resfriada-jordanesia-2-kg-cx-23-kg.webp' },
  { id: 2827, name: 'GOIABADA CREMOSA FORNEÁVEL PREDILECTA 1 KILO', category: 'Doces/Frutas', price: 16.75, image: 'https://www.marquesvendaspmg.shop/images/goiabada-cremosa-forneavel-predilecta-1-kg-cx-12-bis.webp', gtin: '7896292302358' },
  { id: 2828, name: 'LEITE EM PÓ DESNATADO PEQUENO INSTANTÂNEO LA SERENISSIMA 300 G', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/leite-em-po-desnatado-pequeno-instantaneo-la-serenissima-300-g-fdo-30-pct.webp', gtin: '7793940466007' },
  { id: 2829, name: 'LEITE INTEGRAL TRIANGULO MINEIRO 1 L (CX 12 UN)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/leite-integral-triangulo-mineiro-1-l-cx-12-un.webp', gtin: '7896434920549' },
  { id: 2830, name: 'LOMBO CANADENSE PRIETO 1 KG', category: 'Derivados de Suíno', price: 33.31, image: 'https://www.marquesvendaspmg.shop/images/lombo-canadense-prieto-1-kg-cx-5-kg.webp', gtin: '7897053000148' },
  { id: 2831, name: 'MILHO CONGELADO ARRICO 2,5 KILO', category: 'Derivados de Vegetal', price: 35.71, image: 'https://www.marquesvendaspmg.shop/images/milho-congelado-arrico-25-kg-cx-4-pct.webp', gtin: '0602883520646' },
  { id: 2832, name: 'MOLHO DE CEBOLA CARAMELIZADA ZÁFRAN 1,05 KILO', category: 'Conservas/Enlatados', price: 23.38, image: 'https://www.marquesvendaspmg.shop/images/molho-de-cebola-caramelizada-zafran-105-kg-cx-05-bag.webp', gtin: '7898615170217' },
  { id: 2834, name: 'PERNIL SUÍNO CONGELADO SEM OSSO E SEM COURO ESTRELA 12 KG', category: 'Derivados de Suíno', price: 15.19, image: 'https://www.marquesvendaspmg.shop/images/pernil-suino-congelado-sem-osso-e-sem-couro-estrela-12-kg-cx-23-kg.webp', gtin: '7892970230111' },
  { id: 2835, name: 'RECHEIO E COBERTURA SABOR LEITINHO BOM PRINCÍPIO 1,01 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/recheio-e-cobertura-sabor-leitinho-bom-principio-101-kg-cx-6-bis.webp', gtin: '7897500606114' },
  { id: 2836, name: 'TOMATE PELADO INTEIRO DON RAVELLO 2,55 KILO', category: 'Conservas/Enlatados', price: 33.39, image: 'https://www.marquesvendaspmg.shop/images/tomate-pelado-inteiro-don-ravello-255-kg-cx-6-lt.webp', gtin: '0602883421387' },
  { id: 2837, name: 'AÇÚCAR REFINADO GRANDE UNIÃO (PCT 20 KILO)', category: 'Doces/Frutas', price: 81.99, image: 'https://www.marquesvendaspmg.shop/images/acucar-refinado-grande-uniao-pct-20-kg.webp', gtin: '7891910030934' },
  { id: 2838, name: 'ÁGUA MINERAL GRANDE LINDÓYA SPECIALI COM GÁS 1,25 L (PCT 6 UN)', category: 'Bebidas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/agua-mineral-grande-lindoya-speciali-com-gas-125-l-pct-6-un.webp', gtin: '7896089500554' },
  { id: 2839, name: 'ÁGUA MINERAL GRANDE LINDÓYA SPECIALI SEM GÁS 1,25 L (PCT 6 UN)', category: 'Bebidas', price: 19.85, image: 'https://www.marquesvendaspmg.shop/images/agua-mineral-grande-lindoya-speciali-sem-gas-125-l-pct-6-un.webp', gtin: '7896089500547' },
  { id: 2840, name: 'ALCATRA COM MAMINHA BOVINA CONGELADA BEEF CLUB 6 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/alcatra-com-maminha-bovina-congelada-beef-club-6-kg-cx-28-kg.webp' },
  { id: 2841, name: 'ALCATRA COM MAMINHA BOVINA RESFRIADA FRIGOESTRELA 6 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/alcatra-com-maminha-bovina-resfriada-frigoestrela-6-kg-cx-21-kg.webp', gtin: '7892970034016' },
  { id: 2842, name: 'ALHO INTEIRO DESCASCADO REFRIGERADO SPINA 1 KILO', category: 'Derivados de Vegetal', price: 17.94, image: 'https://www.marquesvendaspmg.shop/images/alho-inteiro-descascado-refrigerado-spina-1-kg-cx-10-pct.png', gtin: '7898994397465' },
  { id: 2843, name: 'ALHONESE JUNIOR 1,1 KILO', category: 'Derivados de Vegetal', price: 52.07, image: 'https://www.marquesvendaspmg.shop/images/alhonese-junior-11-kg-cx-5-bag.webp', gtin: '7896102830910' },
  { id: 2844, name: 'ARROZ MIX FOOD SERVICE CAMIL 5 KILO (FDO 6 PCT)', category: 'Derivados de Vegetal', price: 170.89, image: 'https://www.marquesvendaspmg.shop/images/arroz-mix-food-service-camil-5-kg-fdo-6-pct.webp', gtin: '7896006751632' },
  { id: 2845, name: 'AZEITE DE OLIVA EXTRA VIRGEM DON RAVELLO 500 ML', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/azeite-de-oliva-extra-virgem-don-ravello-500-ml-cx-12-vd.webp', gtin: '7897990112454' },
  { id: 2846, name: 'AZEITE DE OLIVA EXTRA VIRGEM FILIPPO BERIO 500 ML', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/azeite-de-oliva-extra-virgem-filippo-berio-500-ml-cx-12-vd.webp', gtin: '8002210120372' },
  { id: 2847, name: 'AZEITE GRANDE COMPOSTO 80% OLIVA E 20% GIRASSOL LISBOA 5,02 L', category: 'Derivados de Vegetal', price: 97.94, image: 'https://www.marquesvendaspmg.shop/images/azeite-grande-composto-80-oliva-e-20-girassol-lisboa-502-l-cx-4-gl.webp', gtin: '7898073356352' },
  { id: 2849, name: 'BATATA PALITO DOCE CONGELADA PRÉ FRITA 9 MM CORTE TRADICIONAL FARM FRITES 2 KILO (CX 5 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-doce-congelada-pre-frita-9-mm-corte-tradicional-farm-frites-2-kg-cx-5-pct.png', gtin: '8710679019563' },
  { id: 2850, name: 'BISTECA DO CONTRA FILÉ BOVINO COM OSSO CONGELADA EM BIFE ALFAMA 2 KILO', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/bisteca-do-contra-file-bovino-com-osso-congelada-em-bife-alfama-2-kg-cx-3-pct.webp', gtin: '7898978666259' },
  { id: 2851, name: 'CARNE SECA BOVINA CONGELADA DESFIADA QUALI 1 KILO', category: 'Derivados de Bovino', price: 68.59, image: 'https://www.marquesvendaspmg.shop/images/carne-seca-bovina-congelada-desfiada-quali-1-kg-cx-6-pct.webp', gtin: '0631430692000' },
  { id: 2852, name: 'CARNE SECA BOVINA PEQUENA DIANTEIRO COOPER CHARQUE 1 KILO', category: 'Derivados de Bovino', price: 51.97, image: 'https://www.marquesvendaspmg.shop/images/carne-seca-bovina-pequena-dianteiro-cooper-charque-1-kg-cx-10-pct.png', gtin: '7898965872397' },
  { id: 2853, name: 'CHEDDAR FORTUNATA CREMOSO RECHEIO 1,010 KILO', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/cheddar-fortunata-cremoso-recheio-1010-kg-cx-8-bis.png', gtin: '7897077839595' },
  { id: 2854, name: 'CONTRA FILÉ BOVINO RESFRIADO SEM NOIX JORDANÉSIA 4 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/contra-file-bovino-resfriado-sem-noix-jordanesia-4-kg-cx-24-kg.webp' },
  { id: 2855, name: 'CONTRA FILÉ BOVINO RESFRIADO SEM NOIX PLENA 5 KG', category: 'Derivados de Bovino', price: 56.33, image: 'https://www.marquesvendaspmg.shop/images/contra-file-bovino-resfriado-sem-noix-plena-5-kg-cx-25-kg.webp', gtin: '7899566307653' },
  { id: 2856, name: 'COSTELA BOVINA CONGELADA DESFIADA QUALI 1 KILO', category: 'Derivados de Bovino', price: 65.86, image: 'https://www.marquesvendaspmg.shop/images/costela-bovina-congelada-desfiada-quali-1-kg-cx-6-pct.webp', gtin: '0631430691997' },
  { id: 2857, name: 'COSTELA BOVINA CONGELADA EM TIRAS COM OSSO FRIGOESTRELA 2 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/costela-bovina-congelada-em-tiras-com-osso-frigoestrela-2-kg-cx-24-kg.webp', gtin: '7892970040352' },
  { id: 2858, name: 'COSTELA BOVINA CONGELADA ROJÃO MINGA COM OSSO FRIGOESTRELA 4 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/costela-bovina-congelada-rojao-minga-com-osso-frigoestrela-4-kg-cx-20-kg.webp', gtin: '7892970040376' },
  { id: 2859, name: 'COUSCOUS DON RAVELLO 500 G', category: 'Farináceos', price: 19.44, image: 'https://www.marquesvendaspmg.shop/images/couscous-don-ravello-500-g-cx-12-pct.webp', gtin: '7897990112508' },
  { id: 2860, name: 'COXÃO MOLE BOVINO CONGELADO EM BIFE ALFAMA 2 KILO', category: 'Derivados de Bovino', price: 105.92, image: 'https://www.marquesvendaspmg.shop/images/coxao-mole-bovino-congelado-em-bife-alfama-2-kg-cx-3-pct.webp', gtin: '7898978666013' },
  { id: 2861, name: 'CUPIM BOVINO CONGELADO DESFIADO QUALI 1 KILO', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/cupim-bovino-congelado-desfiado-quali-1-kg-cx-6-pct.webp', gtin: '0789888223298' },
  { id: 2862, name: 'FARINHA DE TRIGO PASTEL TIPO 1 BOA SAFRA 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pastel-tipo-1-boa-safra-5-kg-fdo-25-kg.png', gtin: '7896490351776' },
  { id: 2863, name: 'FARINHA DE TRIGO PIZZA TIPO 1 BOA SAFRA 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pizza-tipo-1-boa-safra-5-kg-fdo-25-kg.png', gtin: '7896490351103' },
  { id: 2864, name: 'FARINHA DE TRIGO PIZZA TIPO 1 MOLINO ROSSO 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pizza-tipo-1-molino-rosso-5-kg-fdo-25-kg.webp', gtin: '7896038400287' },
  { id: 2865, name: 'FARINHA DE TRIGO PREMIUM TIPO 1 BOA SAFRA 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-premium-tipo-1-boa-safra-5-kg-fdo-25-kg.png', gtin: '7896490351011' },
  { id: 2866, name: 'FARINHA DE TRIGO TIPO 1 CISNE AZUL 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-tipo-1-cisne-azul-5-kg-fdo-25-kg.png', gtin: '7896490351141' },
  { id: 2867, name: 'FEIJÃO CARIOCA TIPO 1 PREMIUM SOLITO 1 KILO (FDO 10 PCT)', category: 'Derivados de Vegetal', price: 98.40, image: 'https://www.marquesvendaspmg.shop/images/feijao-carioca-tipo-1-premium-solito-1-kg-fdo-10-pct.webp', gtin: '7896062602091' },
  { id: 2868, name: 'FÍGADO BOVINO CONGELADO CONCEPCION 3 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/figado-bovino-congelado-concepcion-3-kg-cx-25-kg.jpg' },
  { id: 2869, name: 'GENGIBRE EM CONSERVA TRADICIONAL HINATA 1,01 KILO', category: 'Conservas/Enlatados', price: 19.32, image: 'https://www.marquesvendaspmg.shop/images/gengibre-em-conserva-tradicional-hinata-101-kg-cx-10-pct.webp', gtin: '0602883298590' },
  { id: 2870, name: 'LAGARTO BOVINO RESFRIADO FRIGOESTRELA 2 KG', category: 'Derivados de Bovino', price: 42.68, image: 'https://www.marquesvendaspmg.shop/images/lagarto-bovino-resfriado-frigoestrela-2-kg-cx-24-kg.webp', gtin: '7892970037710' },
  { id: 2871, name: 'LEITE EM PÓ INTEGRAL PEQUENO JUSSARA 400 G', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/leite-em-po-integral-pequeno-jussara-400-g-fdo-24-pct.webp', gtin: '7896283800863' },
  { id: 2872, name: 'MANTEIGA EXTRA SEM SAL PRESIDENT (CX 5 KILO)', category: 'Derivados de Leite', price: 249.84, image: 'https://www.marquesvendaspmg.shop/images/manteiga-extra-sem-sal-president-cx-5-kg.webp', gtin: '17891097101349' },
  { id: 2873, name: 'MORTADELA DEFUMADA SADIA 4 KG', category: 'Derivados de Suíno', price: 17.30, image: 'https://www.marquesvendaspmg.shop/images/mortadela-defumada-sadia-4-kg-cx-2-pc.webp', gtin: '7891515652418' },
  { id: 2875, name: 'PASTA DE ALHO SANTA MASSA 1,010 KILO', category: 'Derivados de Vegetal', price: 25.26, image: 'https://www.marquesvendaspmg.shop/images/pasta-de-alho-santa-massa-1010-kg-cx-5-bis.png', gtin: '7898996111809' },
  { id: 2876, name: 'PATINHO BOVINO CONGELADO EM BIFE ALFAMA 2 KILO', category: 'Derivados de Bovino', price: 107.33, image: 'https://www.marquesvendaspmg.shop/images/patinho-bovino-congelado-em-bife-alfama-2-kg-cx-3-pct.webp', gtin: '7898978666020' },
  { id: 2877, name: 'PATINHO BOVINO CONGELADO EM TIRAS ALFAMA 2 KILO', category: 'Derivados de Bovino', price: 104.60, image: 'https://www.marquesvendaspmg.shop/images/patinho-bovino-congelado-em-tiras-alfama-2-kg-cx-3-pct.webp', gtin: '7898978666303' },
  { id: 2878, name: 'PEITO DE FRANGO CONGELADO COZIDO DESFIADO QUALI 1 KILO (CX 15 PCT)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/peito-de-frango-congelado-cozido-desfiado-quali-1-kg-cx-15-pct.webp', gtin: '0631430692017' },
  { id: 2879, name: 'PERNIL SUÍNO CONGELADO DESFIADO QUALI 1 KILO', category: 'Derivados de Suíno', price: 38.64, image: 'https://www.marquesvendaspmg.shop/images/pernil-suino-congelado-desfiado-quali-1-kg-cx-6-pct.webp', gtin: '0631430692031' },
  { id: 2880, name: 'PROVOLONE QUERO MAIS 4 KG', category: 'Derivados de Leite', price: 37.31, image: 'https://www.marquesvendaspmg.shop/images/provolone-quero-mais-4-kg-cx-4-pc.webp', gtin: '0631430167898' },
  { id: 2881, name: 'RABO BOVINO CONGELADO PLENA 1.6 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/rabo-bovino-congelado-plena-16-kg-cx-23-kg.webp', gtin: '7898245350126' },
  { id: 2882, name: 'REQUEIJÃO FORTUNATA CREMOSO RECHEIO 1,010 KILO', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/requeijao-fortunata-cremoso-recheio-1010-kg-cx-8-bis.webp', gtin: '7897077838437' },
  { id: 2883, name: 'AZEITONA PRETA GRAÚDA 11 X 13 AZAPA ARCOBELLO (BD 2 KILO)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/azeitona-preta-grauda-11-x-13-azapa-arcobello-bd-2-kg.webp', gtin: '7898246522201' },
  { id: 2884, name: 'BATATA PALITO CONGELADA PRÉ FRITA 7 MM CORTE FINO FAST FOOD BEM BRASIL 2 KILO (CX 6 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-7-mm-corte-fino-fast-food-bem-brasil-2-kg-cx-6-pct.jpg', gtin: '7898921567060' },
  { id: 2885, name: 'CORAÇÃO DE FRANGO CONGELADO SEARA 1 KILO (CX 18 PCT)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coracao-de-frango-congelado-seara-1-kg-cx-18-pct.webp', gtin: '7894904018161' },
  { id: 2886, name: 'COXAS E SOBRECOXAS DE FRANGO CONGELADAS COM OSSO NUTRIBEM (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coxas-e-sobrecoxas-de-frango-congeladas-com-osso-nutribem-cx-20-kg.webp', gtin: '7898905837196' },
  { id: 2887, name: 'COXINHAS DAS ASAS DE FRANGO CONGELADAS SEARA 1 KILO (CX 18 PCT)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coxinhas-das-asas-de-frango-congeladas-seara-1-kg-cx-18-pct.webp', gtin: '7894904018246' },
  { id: 2888, name: 'FILÉ DE COXAS E SOBRECOXAS DE FRANGO CONGELADOS ITABOM (CX 20 KILO)', category: 'Derivados de Ave', price: 236.16, image: 'https://www.marquesvendaspmg.shop/images/file-de-coxas-e-sobrecoxas-de-frango-congelados-itabom-cx-20-kg.webp', gtin: '7898387637222' },
  { id: 2889, name: 'FILEZINHO SASSAMI DE FRANGO CONGELADO ADORO (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/filezinho-sassami-de-frango-congelado-adoro-cx-20-kg.webp', gtin: '7897560936480' },
  { id: 2890, name: 'HAMBÚRGUER PEQUENO DE CARNE BOVINA FRIBOI 56 G (CX 36 UN)', category: 'Derivados de Bovino', price: 69.02, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-pequeno-de-carne-bovina-friboi-56-g-cx-36-un.webp', gtin: '7898542022900' },
  { id: 2892, name: 'MOLHO AMERICANO BARBECUE ZAFRÁN 1,1 KILO', category: 'Conservas/Enlatados', price: 27.85, image: 'https://www.marquesvendaspmg.shop/images/molho-americano-barbecue-zafran-11-kg-cx-05-bag.webp', gtin: '7898615177070' },
  { id: 2894, name: 'SOBRECOXAS DE FRANGO CONGELADAS COM OSSO ITABOM (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/sobrecoxas-de-frango-congeladas-com-osso-itabom-cx-20-kg.webp' },
  { id: 2895, name: 'VINHO ITALIANO BRANCO SUAVE FRISANTE LAMBRUSCO SOGNO ITALIANO 750 ML (CX 6 UN)', category: 'Bebidas', price: 162.10, image: 'https://www.marquesvendaspmg.shop/images/vinho-italiano-branco-suave-frisante-lambrusco-sogno-italiano-750-ml-cx-6-un.png', gtin: '8053303270467' },
  { id: 2896, name: 'VINHO ITALIANO TINTO SUAVE FRISANTE LAMBRUSCO SOGNO ITALIANO 750 ML (CX 6 UN)', category: 'Bebidas', price: 156.93, image: 'https://www.marquesvendaspmg.shop/images/vinho-italiano-tinto-suave-frisante-lambrusco-sogno-italiano-750-ml-cx-6-un.png', gtin: '8053303270481' },
  { id: 2897, name: 'ALMÔNDEGA BOVINA CONGELADA CONDESSA 1 KILO', category: 'Derivados de Bovino', price: 18.45, image: 'https://www.marquesvendaspmg.shop/images/almondega-bovina-congelada-condessa-1-kg-cx-10-pct.png', gtin: '7898955583500' },
  { id: 2898, name: 'CALABRESA RETA CHULETÃO 3 KILO', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/calabresa-reta-chuletao-3-kg-cx-6-pct.png', gtin: '7898748011111' },
  { id: 2899, name: 'CARNE MOÍDA BOVINA CONGELADA CHULETÃO 500 G', category: 'Derivados de Bovino', price: 8.74, image: 'https://www.marquesvendaspmg.shop/images/carne-moida-bovina-congelada-chuletao-500-g-cx-20-pct.png', gtin: '7898908236019' },
  { id: 2900, name: 'CHICKEN DE FRANGO EMPANADO CONGELADO EMPANITOS LAR 1,5 KILO (CX 4 PCT)', category: 'Derivados de Ave', price: 91.15, image: 'https://www.marquesvendaspmg.shop/images/chicken-de-frango-empanado-congelado-empanitos-lar-15-kg-cx-4-pct.webp', gtin: '7896419714071' },
  { id: 2901, name: 'CONTRA FILÉ BOVINO RESFRIADO COM NOIX JORDANÉSIA 3 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/contra-file-bovino-resfriado-com-noix-jordanesia-3-kg-cx-23-kg.webp' },
  { id: 2902, name: 'CORAÇÃO DE FRANGO CONGELADO JAGUÁ 1 KILO (CX 20 PCT)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coracao-de-frango-congelado-jagua-1-kg-cx-20-pct.png', gtin: '7908642805171' },
  { id: 2904, name: 'FAROFA DE MANDIOCA TEMPERADA TRADICIONAL SOLITO 400 G', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/farofa-de-mandioca-temperada-tradicional-solito-400-g-cx-15-pct.png', gtin: '7896062600028' },
  { id: 2906, name: 'FILÉ DE PEITO DE FRANGO CONGELADO SEM OSSO SEM PELE SEM SASSAMI LAR (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-de-peito-de-frango-congelado-sem-osso-sem-pele-sem-sassami-lar-cx-20-kg.webp' },
  { id: 2907, name: 'FILÉ DE POLACA EMPANADO CONGELADO SEARA 1,2 KILO (CX 3 PCT)', category: 'Derivados do Mar', price: 219.90, image: 'https://www.marquesvendaspmg.shop/images/file-de-polaca-empanado-congelado-seara-12-kg-cx-3-pct.png', gtin: '7894904546435' },
  { id: 2908, name: 'FILEZINHO SASSAMI DE FRANGO CONGELADO TEMPERADO E EMPANADO SEARA 2 KILO (CX 4 PCT)', category: 'Derivados de Ave', price: 232.65, image: 'https://www.marquesvendaspmg.shop/images/filezinho-sassami-de-frango-congelado-temperado-e-empanado-seara-2-kg-cx-4-pct.png', gtin: '7894904607693' },
  { id: 2911, name: 'HAMBÚRGUER MÉDIO DE CARNE DE FRANGO E CARNE BOVINA CHULETÃO 90 G (CX 36 UN)', category: 'Derivados de Bovino', price: 44.27, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-medio-de-carne-de-frango-e-carne-bovina-chuletao-90-g-cx-36-un.png', gtin: '7898908236583' },
  { id: 2913, name: 'HAMBÚRGUER PEQUENO DE CARNE BOVINA CONDESSA 56 G (CX 36 UN)', category: 'Derivados de Bovino', price: 33.15, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-pequeno-de-carne-bovina-condessa-56-g-cx-36-un.png', gtin: '7898955583166' },
  { id: 2914, name: 'HAMBÚRGUER PEQUENO DE CARNE DE FRANGO E CARNE BOVINA CHULETÃO 56 G (CX 36 UN)', category: 'Derivados de Bovino', price: 23.31, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-pequeno-de-carne-de-frango-e-carne-bovina-chuletao-56-g-cx-36-un.png', gtin: '7898908236552' },
  { id: 2915, name: 'HAMBÚRGUER PEQUENO DE CARNE DE FRANGO E CARNE BOVINA CONDESSA 56 G (CX 36 UN)', category: 'Derivados de Bovino', price: 33.93, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-pequeno-de-carne-de-frango-e-carne-bovina-condessa-56-g-cx-36-un.png', gtin: '7898955583210' },
  { id: 2916, name: 'KIBE DE CARNE BOVINA CONGELADO CONDESSA 1 KILO', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/kibe-de-carne-bovina-congelado-condessa-1-kg-cx-10-pct.png', gtin: '7898955583258' },
  { id: 2917, name: 'MAIONESE CASEIRA LIZA 2,7 KILO', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/maionese-caseira-liza-27-kg-cx-6-bd.webp', gtin: '7896036094242' },
  { id: 2919, name: 'MOLHO DE PIMENTA SWEET CHILLI JUNIOR 1,1 KILO', category: 'Conservas/Enlatados', price: 22.82, image: 'https://www.marquesvendaspmg.shop/images/molho-de-pimenta-sweet-chilli-junior-11-kg-cx-5-bag.webp', gtin: '7896102828924' },
  { id: 2920, name: 'PAPEL TOALHA DONNA PCT 2 ROLOS', category: 'Acessórios', price: 4.62, image: 'https://www.marquesvendaspmg.shop/images/papel-toalha-donna-pct-2-rolos-fdo-12-pct.png', gtin: '7896076000500' },
  { id: 2921, name: 'PASSATA DI POMODORO DON RAVELLO 680 G', category: 'Conservas/Enlatados', price: 17.69, image: 'https://www.marquesvendaspmg.shop/images/passata-di-pomodoro-don-ravello-680-g-cx-12-vd.png', gtin: '0602883421394' },
  { id: 2922, name: 'PEITO DE FRANGO CONGELADO EM BIFES ALFAMA 2 KILO (CX 3 PCT)', category: 'Derivados de Ave', price: 116.55, image: 'https://www.marquesvendaspmg.shop/images/peito-de-frango-congelado-em-bifes-alfama-2-kg-cx-3-pct.webp', gtin: '7898978666150' },
  { id: 2923, name: 'PEITO DE FRANGO COZIDO DESFIADO SEARA 2,5 KILO (CX 4 PCT)', category: 'Derivados de Ave', price: 364.40, image: 'https://www.marquesvendaspmg.shop/images/peito-de-frango-cozido-desfiado-seara-25-kg-cx-4-pct.webp', gtin: '7896031258755' },
  { id: 2925, name: 'SAL DE PARRILLA PARA CHURRASCO CISNE 500 G', category: 'Farináceos', price: 12.20, image: 'https://www.marquesvendaspmg.shop/images/sal-de-parrilla-para-churrasco-cisne-500-g-cx-6-pt.png', gtin: '7896035271415' },
  { id: 2926, name: 'SAL GROSSO PARA CHURRASCO LEBRE 1 KILO (FDO 10 PCT)', category: 'Farináceos', price: 27.98, image: 'https://www.marquesvendaspmg.shop/images/sal-grosso-para-churrasco-lebre-1-kg-fdo-10-pct.webp', gtin: '7896110100814' },
  { id: 2927, name: 'ALCATRA COM MAMINHA BOVINA RESFRIADA PLENA 4 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/alcatra-com-maminha-bovina-resfriada-plena-4-kg-cx-21-kg.webp', gtin: '7898245350164' },
  { id: 2928, name: 'ASAS DE FRANGO CONGELADAS LAR (CX 18 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/asas-de-frango-congeladas-lar-cx-18-kg.webp', gtin: '7896419721475' },
  { id: 2929, name: 'BACON MANTA GRAN CORTE 3.3 KG', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/bacon-manta-gran-corte-33-kg-cx-10-kg.webp', gtin: '7898626090641' },
  { id: 2930, name: 'BACON PALETA GRAN CORTE 4.5 KG', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/bacon-paleta-gran-corte-45-kg-cx-11-kg.png', gtin: '7898626092645' },
  { id: 2931, name: 'COXÃO DURO BOVINO RESFRIADO PLENA 6 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coxao-duro-bovino-resfriado-plena-6-kg-cx-25-kg.webp', gtin: '7899566305345' },
  { id: 2932, name: 'CREAM CHEESE FORTUNATA PREMIUM 1,010 KILO', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/cream-cheese-fortunata-premium-1010-kg-cx-6-bis.png', gtin: '7897077839854' },
  { id: 2937, name: 'FEIJÃO PRETO NAMORADO 1 KILO (FDO 10 PCT)', category: 'Derivados de Vegetal', price: 95.04, image: 'https://www.marquesvendaspmg.shop/images/feijao-preto-namorado-1-kg-fdo-10-pct.png', gtin: '7896079461117' },
  { id: 2938, name: 'FILÉ DE COXAS E SOBRECOXAS DE FRANGO CONGELADO ADORO (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-de-coxas-e-sobrecoxas-de-frango-congelado-adoro-cx-20-kg.webp', gtin: '7897560907947' },
  { id: 2939, name: 'FILEZINHO SASSAMI DE FRANGO CONGELADO IQF C.VALE 1 KILO (CX 15 PCT)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/filezinho-sassami-de-frango-congelado-iqf-cvale-1-kg-cx-15-pct.webp', gtin: '7896295388496' },
  { id: 2940, name: 'HAMBÚRGUER GRANDE DE CARNE BOVINA CONDESSA 120 G (CX 72 UN)', category: 'Derivados de Bovino', price: 141.02, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-grande-de-carne-bovina-condessa-120-g-cx-72-un.png', gtin: '7898955583005' },
  { id: 2941, name: 'HAMBÚRGUER MÉDIO DE CARNE BOVINA CONDESSA 90 G (CX 36 UN)', category: 'Derivados de Bovino', price: 54.87, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-medio-de-carne-bovina-condessa-90-g-cx-36-un.png', gtin: '7898955583173' },
  { id: 2942, name: 'HAMBÚRGUER PEQUENO DE CARNE BOVINA CHULETÃO 56 G (CX 36 UN)', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-pequeno-de-carne-bovina-chuletao-56-g-cx-36-un.png', gtin: '7898908236354' },
  { id: 2944, name: 'PALMITO INTEIRO DE CORAÇÃO PUPUNHA ITARIRI 1,8 KILO', category: 'Derivados de Vegetal', price: 46.64, image: 'https://www.marquesvendaspmg.shop/images/palmito-inteiro-de-coracao-pupunha-itariri-18-kg-cx-6-vd.png', gtin: '7898950357106' },
  { id: 2946, name: 'PASSATA RÚSTICA PREDILECTA 1,5 KILO', category: 'Conservas/Enlatados', price: 17.65, image: 'https://www.marquesvendaspmg.shop/images/passata-rustica-predilecta-15-kg-cx-8-bag.webp', gtin: '7896292301948' },
  { id: 2947, name: 'PICANHA BOVINA RESFRIADA TIPO A TODA HORA PLENA 1.2 KG', category: 'Derivados de Bovino', price: 85.73, image: 'https://www.marquesvendaspmg.shop/images/picanha-bovina-resfriada-tipo-a-toda-hora-plena-12-kg-cx-14-kg.webp', gtin: '7899566300418' },
  { id: 2948, name: 'RAGGU DE SUÍNO MOÍDO CONGELADO TEMPERADO GRAN CORTE 500 G', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/raggu-de-suino-moido-congelado-temperado-gran-corte-500-g-cx-16-pct.webp', gtin: '7898626091563' },
  { id: 2949, name: 'REQUEIJÃO COPO TRÊS MARIAS SEM AMIDO 200 G (CX 24 UN)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/requeijao-copo-tres-marias-sem-amido-200-g-cx-24-un.png', gtin: '7898024450375' },
  { id: 2950, name: 'SOBRECOXAS DE FRANGO CONGELADAS COM OSSO ADORO (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/sobrecoxas-de-frango-congeladas-com-osso-adoro-cx-20-kg.webp', gtin: '7897560911654' },
  { id: 2951, name: 'ALGA MARINHA YAKI SUSHI NORI BLACK TAICHI 140 G', category: 'Orientais', price: 44.98, image: 'https://www.marquesvendaspmg.shop/images/alga-marinha-yaki-sushi-nori-black-taichi-140-g-cx-70-pct.webp', gtin: '8809063751087' },
  { id: 2952, name: 'ALGA MARINHA YAKI SUSHI NORI GOLD TAICHI 140 G', category: 'Orientais', price: 0, image: 'https://www.marquesvendaspmg.shop/images/alga-marinha-yaki-sushi-nori-gold-taichi-140-g-cx-70-pct.jpg', gtin: '6973864960039' },
  { id: 2953, name: 'ANÉIS DE CEBOLA CONGELADO PRÉ FRITOS EMPANADOS PRÉ FORMADOS BEM BRASIL 1,05 KILO (CX 8 PCT)', category: 'Derivados de Vegetal', price: 195.78, image: 'https://www.marquesvendaspmg.shop/images/aneis-de-cebola-congelado-pre-fritos-empanados-pre-formados-bem-brasil-105-kg-cx-8-pct.png' },
  { id: 2954, name: 'APERITIVO RUM XEQUE MATE 362 ML (PCT 12 LT)', category: 'Bebidas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/aperitivo-rum-xeque-mate-362-ml-pct-12-lt.webp', gtin: '0798190259659' },
  { id: 2955, name: 'CALABRESA GRAN CORTE 2,5 KILO', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/calabresa-gran-corte-25-kg-cx-4-pct.png', gtin: '7898626090863' },
  { id: 2956, name: 'CALABRESA RETA FRIMESA 3 KILO', category: 'Derivados de Suíno', price: 72.80, image: 'https://www.marquesvendaspmg.shop/images/calabresa-reta-frimesa-3-kg-cx-4-pct.png', gtin: '7896275920418' },
  { id: 2960, name: 'FEIJÃO CARIOCA TIPO 1 CAMPEIRO 1 KILO (FDO 10 PCT)', category: 'Derivados de Vegetal', price: 94.71, image: 'https://www.marquesvendaspmg.shop/images/feijao-carioca-tipo-1-campeiro-1-kg-fdo-10-pct.webp', gtin: '7898014490916' },
  { id: 2961, name: 'MASSA FRESCA NHOQUE DE BATATA BRASILEIRINHA 500 G ', category: 'Farináceos', price: 9.54, image: 'https://www.marquesvendaspmg.shop/images/massa-fresca-nhoque-de-batata-brasileirinha-500-g-fdo-12-pct.png', gtin: '7898390000136' },
  { id: 2962, name: 'MUÇARELA DE BÚFALA BÚFALO DOURADO 2.5 KG', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/mucarela-de-bufala-bufalo-dourado-25-kg-cx-3-pc.png', gtin: '7898072690020' },
  { id: 2964, name: 'MUÇARELA LATVIDA 3 KG', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/mucarela-latvida-3-kg-cx-6-pc.png', gtin: '17898625000211' },
  { id: 2965, name: 'PARMA PRESUNTO CRU FATIADO GRANDE SERRANO ESPANHOL HACIENDAS 500 G ', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/parma-presunto-cru-fatiado-grande-serrano-espanhol-haciendas-500-g-cx-6-pct.png', gtin: '7898970945406' },
  { id: 2966, name: 'PARMA PRESUNTO CRU FATIADO PEQUENO SERRANO ESPANHOL HACIENDAS 100 G ', category: 'Derivados de Suíno', price: 20.39, image: 'https://www.marquesvendaspmg.shop/images/parma-presunto-cru-fatiado-pequeno-serrano-espanhol-haciendas-100-g-cx-15-pct.png', gtin: '8412954020737' },
  { id: 2967, name: 'PARMESÃO 6 MESES PRESIDENT 7 KG', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/parmesao-6-meses-president-7-kg-cx-2-pc.png', gtin: '7896034680119' },
  { id: 2968, name: 'PARMESÃO RALADO MÉDIO NOVATO 1 KILO', category: 'Derivados de Leite', price: 37.31, image: 'https://www.marquesvendaspmg.shop/images/parmesao-ralado-medio-novato-1-kg-fdo-10-pct.png', gtin: '0035399037443' },
  { id: 2969, name: 'SAL GROSSO PARA CHURRASCO MARFIM 1 KILO (FDO 10 PCT)', category: 'Farináceos', price: 19.95, image: 'https://www.marquesvendaspmg.shop/images/sal-grosso-para-churrasco-marfim-1-kg-fdo-10-pct.png', gtin: '7896430502312' },
  { id: 2970, name: 'BATATA PALITO CONGELADA PRÉ FRITA 10 MM CORTE TRADICIONAL SIMPLOT 2,5 KILO (CX 6 PCT)', category: 'Derivados de Vegetal', price: 199.30, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-10-mm-corte-tradicional-simplot-25-kg-cx-6-pct.webp', gtin: '5412588061079' },
  { id: 2971, name: 'CARNE MOÍDA BOVINA E VEGETAL CONGELADA SEARA 1 KILO', category: 'Derivados de Bovino', price: 25.09, image: 'https://www.marquesvendaspmg.shop/images/carne-moida-bovina-e-vegetal-congelada-seara-1-kg-cx-5-pct.png', gtin: '7894904608225' },
  { id: 2972, name: 'CORAÇÃO DE FRANGO CONGELADO CANÇÃO 1 KILO (CX 20 PCT)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coracao-de-frango-congelado-cancao-1-kg-cx-20-pct.webp', gtin: '7898208480235' },
  { id: 2973, name: 'COSTELINHA SUÍNA CONGELADA EM TIRAS COM OSSO ESTRELA 3 KG', category: 'Derivados de Suíno', price: 22.25, image: 'https://www.marquesvendaspmg.shop/images/costelinha-suina-congelada-em-tiras-com-osso-estrela-3-kg-cx-17-kg.png', gtin: '7892970220051' },
  { id: 2974, name: 'COXINHAS DAS ASAS DE FRANGO CONGELADAS ROSAVES (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coxinhas-das-asas-de-frango-congeladas-rosaves-cx-20-kg.webp', gtin: '7898158670458' },
  { id: 2975, name: 'FARINHA DE TRIGO PIZZERIA TIPO 1 ANACONDA 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pizzeria-tipo-1-anaconda-5-kg-fdo-25-kg.png', gtin: '7896419471196' },
  { id: 2976, name: 'FARINHA DE TRIGO SEMOLINA MÉDIA ANACONDA 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-semolina-media-anaconda-5-kg-fdo-25-kg.png', gtin: '7896419471158' },
  { id: 2977, name: 'FILÉ DE COXAS E SOBRECOXAS DE FRANGO CONGELADO FRIATO 1,5 KILO (CX 13 PCT)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-de-coxas-e-sobrecoxas-de-frango-congelado-friato-15-kg-cx-13-pct.webp', gtin: '7896733305009' },
  { id: 2978, name: 'FILÉ DE PEITO DE FRANGO CONGELADO SEM OSSO SEM PELE SEM SASSAMI JAGUÁ (CX 20 KILO)', category: 'Derivados de Ave', price: 322.26, image: 'https://www.marquesvendaspmg.shop/images/file-de-peito-de-frango-congelado-sem-osso-sem-pele-sem-sassami-jagua-cx-20-kg.png', gtin: '7908642805218' },
  { id: 2979, name: 'FRANGO A PASSARINHO CONGELADO TEMPERADO ADORO 1 KILO (CX 20 PCT)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/frango-a-passarinho-congelado-temperado-adoro-1-kg-cx-20-pct.webp', gtin: '7897560912491' },
  { id: 2980, name: 'MOLHO AMERICANO CHICKEN ZAFRÁN 1,1 KILO', category: 'Conservas/Enlatados', price: 37.91, image: 'https://www.marquesvendaspmg.shop/images/molho-americano-chicken-zafran-11-kg-cx-05-bag.png', gtin: '7898615177087' },
  { id: 2981, name: 'MUÇARELA CATUPIRY PIZZA 4 KG', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/mucarela-catupiry-pizza-4-kg-cx-6-pc.webp', gtin: '7896353303171' },
  { id: 2982, name: 'MUÇARELA PIC NIC 4 KG', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/mucarela-pic-nic-4-kg-cx-6-pc.png', gtin: '7898287460340' },
  { id: 2983, name: 'ANÉIS DE CEBOLA CONGELADO PRÉ FRITOS EMPANADOS PRÉ FORMADOS FARM FRITES 1,1 KILO (CX 10 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/aneis-de-cebola-congelado-pre-fritos-empanados-pre-formados-farm-frites-11-kg-cx-10-pct.png', gtin: '8710679022594' },
  { id: 2984, name: 'BACON PICADO PALETA E PERNIL FRIGOLASTE 1 KILO', category: 'Derivados de Suíno', price: 23.99, image: 'https://www.marquesvendaspmg.shop/images/bacon-picado-paleta-e-pernil-frigolaste-1-kg-cx-7-pct.png', gtin: '7898589161563' },
  { id: 2985, name: 'BATATA PALHA TRADICIONAL DA TERRINHA 100 G', category: 'Derivados de Vegetal', price: 7.05, image: 'https://www.marquesvendaspmg.shop/images/batata-palha-tradicional-da-terrinha-100-g-cx-20-pct.webp', gtin: '7898693230674' },
  { id: 2986, name: 'CALABRESA RETA NOBRE 2,5 KILO', category: 'Derivados de Suíno', price: 53.11, image: 'https://www.marquesvendaspmg.shop/images/calabresa-reta-nobre-25-kg-cx-5-pct.webp', gtin: '7891164134143' },
  { id: 2987, name: 'CARNE MOÍDA BOVINA CONGELADA PATINHO PUMBA 1 KILO', category: 'Derivados de Bovino', price: 24.48, image: 'https://www.marquesvendaspmg.shop/images/carne-moida-bovina-congelada-patinho-pumba-1-kg-cx-12-pct.png', gtin: '0637850035113' },
  { id: 2988, name: 'CARNE SECA BOVINA CONGELADA DESFIADA ALFAMA 1 KILO', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/carne-seca-bovina-congelada-desfiada-alfama-1-kg-cx-6-pct.webp', gtin: '7898786880038' },
  { id: 2989, name: 'CHANTILLY BRAVO 1 L', category: 'Derivados de Leite', price: 20.75, image: 'https://www.marquesvendaspmg.shop/images/chantilly-bravo-1-l-cx-12-un.png', gtin: '7898965864545' },
  { id: 2990, name: 'CREME CULINÁRIO 14% BRAVO 1 L (CX 12 UN)', category: 'Derivados de Leite', price: 109.21, image: 'https://www.marquesvendaspmg.shop/images/creme-culinario-14-bravo-1-l-cx-12-un.png', gtin: '7898965864378' },
  { id: 2991, name: 'DOCE DE LEITE SABOR DE MINAS 1,010 KILO', category: 'Derivados de Leite', price: 16.66, image: 'https://www.marquesvendaspmg.shop/images/doce-de-leite-sabor-de-minas-1010-kg-cx-6-bis.png', gtin: '7896747800309' },
  { id: 2992, name: 'FARINHA DE TRIGO MASSA FRESCA TIPO 1 SUPREMA BUNGE 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 95.21, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-massa-fresca-tipo-1-suprema-bunge-5-kg-fdo-25-kg.png', gtin: '7891080012204' },
  { id: 2993, name: 'FILÉ DE PEITO DE FRANGO CONGELADO SEM OSSO SEM PELE COM SASSAMI GUIBON (CX 18 KILO)', category: 'Derivados de Ave', price: 296.68, image: 'https://www.marquesvendaspmg.shop/images/file-de-peito-de-frango-congelado-sem-osso-sem-pele-com-sassami-guibon-cx-18-kg.webp' },
  { id: 2994, name: 'HAMBÚRGUER MÉDIO DE CARNE BOVINA CHULETÃO 90 G (CX 36 UN)', category: 'Derivados de Bovino', price: 63.59, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-medio-de-carne-bovina-chuletao-90-g-cx-36-un.png', gtin: '7898908236385' },
  { id: 2995, name: 'MAIONESE EKMA 2,5 KILO', category: 'Conservas/Enlatados', price: 19, image: 'https://www.marquesvendaspmg.shop/images/maionese-ekma-25-kg-cx-6-bag.png', gtin: '7896455003320' },
  { id: 2996, name: 'MAIONESE EKMA 900 G', category: 'Conservas/Enlatados', price: 10.25, image: 'https://www.marquesvendaspmg.shop/images/maionese-ekma-900-g-cx-6-bag.png', gtin: '7896455003023' },
  { id: 2997, name: 'MAMINHA DA ALCATRA BOVINA RESFRIADA TODA HORA PLENA 1 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/maminha-da-alcatra-bovina-resfriada-toda-hora-plena-1-kg-cx-14-kg.webp', gtin: '7899566315405' },
  { id: 2998, name: 'MOLHO AMERICANO EKMA 1,1 KILO', category: 'Conservas/Enlatados', price: 17.99, image: 'https://www.marquesvendaspmg.shop/images/molho-americano-ekma-11-kg-cx-6-bag.png', gtin: '7896455003924' },
  { id: 2999, name: 'MOLHO CHEDDAR EKMA 1,1 KILO', category: 'Conservas/Enlatados', price: 19.10, image: 'https://www.marquesvendaspmg.shop/images/molho-cheddar-ekma-11-kg-cx-6-bag.png', gtin: '7896455003948' },
  { id: 3000, name: 'MUÇARELA QUERO MAIS 4 KG', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/mucarela-quero-mais-4-kg-cx-6-pc.png', gtin: '0631430167904' },
  { id: 3001, name: 'PATINHO BOVINO RESFRIADO PLENA 5 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/patinho-bovino-resfriado-plena-5-kg-cx-24-kg.webp', gtin: '7899566300067' },
  { id: 3002, name: 'PEITO DE FRANGO CONGELADO COM OSSO AURIZ (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/peito-de-frango-congelado-com-osso-auriz-cx-20-kg.png', gtin: '7898960410754' },
  { id: 3003, name: 'SOBRECOXAS DE FRANGO CONGELADAS COM OSSO LAR (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/sobrecoxas-de-frango-congeladas-com-osso-lar-cx-20-kg.webp', gtin: '7896419720676' },
  { id: 3004, name: 'ATUM RALADO EM ÓLEO FALANI 400 G', category: 'Derivados do Mar', price: 21.19, image: 'https://www.marquesvendaspmg.shop/images/atum-ralado-em-oleo-falani-400-g-cx-24-lt.png', gtin: '7898111555181' },
  { id: 3005, name: 'CALABRESA FATIADA RESFRIADA AURORA 1 KILO', category: 'Derivados de Suíno', price: 35.60, image: 'https://www.marquesvendaspmg.shop/images/calabresa-fatiada-resfriada-aurora-1-kg-cx-10-pct.png', gtin: '7891164005931' },
  { id: 3006, name: 'CARNE BOVINA CONGELADA EM ISCAS SLICE ALFAMA 2 KILO', category: 'Derivados de Bovino', price: 99.46, image: 'https://www.marquesvendaspmg.shop/images/carne-bovina-congelada-em-iscas-slice-alfama-2-kg-cx-3-pct.webp', gtin: '7898978666082' },
  { id: 3007, name: 'CHÁ MATTE LEÃO SOLÚVEL COM PÊSSEGO 1 KILO', category: 'Bebidas', price: 34.38, image: 'https://www.marquesvendaspmg.shop/images/cha-matte-leao-soluvel-com-pessego-1-kg-cx-10-un.png', gtin: '7891098042460' },
  { id: 3008, name: 'CHOCOLATE AO LEITE CONFEITEIRO HARALD 500 G', category: 'Doces/Frutas', price: 15.20, image: 'https://www.marquesvendaspmg.shop/images/chocolate-ao-leite-confeiteiro-harald-500-g-cx-10-un.webp', gtin: '7897077838994' },
  { id: 3009, name: 'CHOCOLATE COBERTURA PREMIUM AO LEITE TOP HARALD 4 KILO', category: 'Doces/Frutas', price: 141.68, image: 'https://www.marquesvendaspmg.shop/images/chocolate-cobertura-premium-ao-leite-top-harald-4-kg-cx-4-bd.webp', gtin: '7897077838574' },
  { id: 3010, name: 'CHOCOLATE EM PÓ 50% CACAU GRAN FINALE 1 KILO', category: 'Doces/Frutas', price: 58.02, image: 'https://www.marquesvendaspmg.shop/images/chocolate-em-po-50-cacau-gran-finale-1-kg-cx-10-pct.png', gtin: '7898331012167' },
  { id: 3011, name: 'CHOCOLATE GRANULADO SABOR MORANGO CONFEITÉ TOP HARALD 400 G', category: 'Doces/Frutas', price: 22, image: 'https://www.marquesvendaspmg.shop/images/chocolate-granulado-sabor-morango-confeite-top-harald-400-g-cx-12-pct.webp', gtin: '7897077839182' },
  { id: 3012, name: 'ERVILHA GRANDE BONARE GOIÁS VERDE 1,5 KILO', category: 'Conservas/Enlatados', price: 21.59, image: 'https://www.marquesvendaspmg.shop/images/ervilha-grande-bonare-goias-verde-15-kg-cx-6-lt.png', gtin: '7899659901478' },
  { id: 3014, name: 'HAMBÚRGUER DE CARNE SUÍNA SABOR DEFUMADO FRIMESA 120 G (CX 40 UN)', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-de-carne-suina-sabor-defumado-frimesa-120-g-cx-40-un.png', gtin: '7896275987084' },
  { id: 3015, name: 'HAMBÚRGUER DE PERNIL SUÍNO FRIMESA 120 G (CX 40 UN)', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-de-pernil-suino-frimesa-120-g-cx-40-un.png', gtin: '7896275987091' },
  { id: 3016, name: 'PEITO DE FRANGO CONGELADO COM OSSO ADORO (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/peito-de-frango-congelado-com-osso-adoro-cx-20-kg.webp', gtin: '7897560908067' },
  { id: 3017, name: 'ATUM RALADO EM ÓLEO BONITO SANTA RITA 410 G', category: 'Derivados do Mar', price: 0, image: 'https://www.marquesvendaspmg.shop/images/atum-ralado-em-oleo-bonito-santa-rita-410-g-cx-24-lt.webp', gtin: '7757499000006' },
  { id: 3018, name: 'AZEITE DE OLIVA EXTRA VIRGEM GOMES DA COSTA 500 ML', category: 'Derivados de Vegetal', price: 25.11, image: 'https://www.marquesvendaspmg.shop/images/azeite-de-oliva-extra-virgem-gomes-da-costa-500-ml-cx-12-vd.png', gtin: '7891167000001' },
  { id: 3019, name: 'AZEITE DE OLIVA PEQUENO EXTRA VIRGEM BORGES 250 ML', category: 'Derivados de Vegetal', price: 15.04, image: 'https://www.marquesvendaspmg.shop/images/azeite-de-oliva-pequeno-extra-virgem-borges-250-ml-cx-12-vd.png', gtin: '8410179100050' },
  { id: 3020, name: 'AZEITE DE OLIVA TIPO ÚNICO BORGES 500 ML', category: 'Derivados de Vegetal', price: 26.52, image: 'https://www.marquesvendaspmg.shop/images/azeite-de-oliva-tipo-unico-borges-500-ml-cx-12-vd.png', gtin: '8410179200828' },
  { id: 3021, name: 'CHOCOLATE FORNEÁVEL BELGA AO LEITE DOCEIRO 1,005 KILO', category: 'Doces/Frutas', price: 38.81, image: 'https://www.marquesvendaspmg.shop/images/chocolate-forneavel-belga-ao-leite-doceiro-1005-kg-cx-8-bis.png', gtin: '7896463405284' },
  { id: 3022, name: 'CORDÃO DO FILÉ MIGNON BOVINO RESFRIADO JORDANÉSIA 2 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/cordao-do-file-mignon-bovino-resfriado-jordanesia-2-kg-cx-28-kg.webp' },
  { id: 3023, name: 'DOCE DE LEITE FORNEÁVEL NESTLÉ 980 G', category: 'Doces/Frutas', price: 46.69, image: 'https://www.marquesvendaspmg.shop/images/doce-de-leite-forneavel-nestle-980-g-cx-8-bis.png', gtin: '7891000440162' },
  { id: 3025, name: 'FILÉ MIGNON BOVINO RESFRIADO "3 / 4" SEM CORDÃO NOSSO BEEF FRIGO NOSSO 1.6 KG', category: 'Derivados de Bovino', price: 97.17, image: 'https://www.marquesvendaspmg.shop/images/file-mignon-bovino-resfriado-3-4-sem-cordao-nosso-beef-frigo-nosso-16-kg-cx-20-kg.webp' },
  { id: 3026, name: 'FRANGO A PASSARINHO CONGELADO TEMPERADO ITABOM 1 KILO (CX 20 PCT)', category: 'Derivados de Ave', price: 147.60, image: 'https://www.marquesvendaspmg.shop/images/frango-a-passarinho-congelado-temperado-itabom-1-kg-cx-20-pct.webp' },
  { id: 3027, name: 'KANI KAMA CONGELADO NORONHA 250 G', category: 'Orientais', price: 8.57, image: 'https://www.marquesvendaspmg.shop/images/kani-kama-congelado-noronha-250-g-cx-40-pct.png', gtin: '7898635720560' },
  { id: 3028, name: 'MANDIOCA TOLETE COZIDA VAPZA 2,5 KILO', category: 'Derivados de Vegetal', price: 34.63, image: 'https://www.marquesvendaspmg.shop/images/mandioca-tolete-cozida-vapza-25-kg-cx-6-pct.webp', gtin: '7897122600156' },
  { id: 3029, name: 'MILHO GRANDE BONARE GOIÁS VERDE 1,5 KILO', category: 'Conservas/Enlatados', price: 22.72, image: 'https://www.marquesvendaspmg.shop/images/milho-grande-bonare-goias-verde-15-kg-cx-6-lt.png', gtin: '7899659901461' },
  { id: 3030, name: 'ÓLEO DE ALGODÃO GRANDE SAÚDE (BD 15,8 L)', category: 'Derivados de Vegetal', price: 170.07, image: 'https://www.marquesvendaspmg.shop/images/oleo-de-algodao-grande-saude-bd-158-l.webp', gtin: '7896248101530' },
  { id: 3031, name: 'ÓLEO DE ALGODÃO MÉDIO SAÚDE 6 L', category: 'Derivados de Vegetal', price: 65.60, image: 'https://www.marquesvendaspmg.shop/images/oleo-de-algodao-medio-saude-6-l-cx-3-gl.webp', gtin: '7896248101608' },
  { id: 3032, name: 'ÓLEO DE CANOLA SAÚDE 900 ML', category: 'Derivados de Vegetal', price: 10.52, image: 'https://www.marquesvendaspmg.shop/images/oleo-de-canola-saude-900-ml-cx-20-fr.webp', gtin: '7896248100632' },
  { id: 3033, name: 'ÓLEO DE SOJA FRY 700 SAÚDE (BD 15 L)', category: 'Derivados de Vegetal', price: 159.54, image: 'https://www.marquesvendaspmg.shop/images/oleo-de-soja-fry-700-saude-bd-15-l.webp', gtin: '7896248101943' },
  { id: 3034, name: 'ÓLEO DE SOJA SOYA 900 ML (CX 20 FR)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/oleo-de-soja-soya-900-ml-cx-20-fr.webp', gtin: '17891107101628' },
  { id: 3035, name: 'COXAS E SOBRECOXAS DE FRANGO CONGELADAS COM OSSO TODO DIA CONFINA (CX 18 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coxas-e-sobrecoxas-de-frango-congeladas-com-osso-todo-dia-confina-cx-18-kg.png', gtin: '7898272611160' },
  { id: 3036, name: 'COXINHAS DAS ASAS DE FRANGO CONGELADAS TODO DIA CONFINA (CX 18 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coxinhas-das-asas-de-frango-congeladas-todo-dia-confina-cx-18-kg.webp', gtin: '7898272611511' },
  { id: 3037, name: 'FILÉ DE PEITO DE FRANGO CONGELADO SEM OSSO SEM PELE COM SASSAMI TODO DIA CONFINA (CX 18 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/file-de-peito-de-frango-congelado-sem-osso-sem-pele-com-sassami-todo-dia-confina-cx-18-kg.png', gtin: '7898272611146' },
  { id: 3038, name: 'GENGIBRE EM CONSERVA TRADICIONAL TAICHI 1,01 KILO', category: 'Orientais', price: 0, image: 'https://www.marquesvendaspmg.shop/images/gengibre-em-conserva-tradicional-taichi-101-kg-cx-10-pct.webp', gtin: '7898913505551' },
  { id: 3039, name: 'HAMBÚRGUER DE CARNE SUÍNA SABOR LINGUIÇA TOSCANA FRIMESA 120 G (CX 40 UN)', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/hamburguer-de-carne-suina-sabor-linguica-toscana-frimesa-120-g-cx-40-un.png', gtin: '7896275987107' },
  { id: 3040, name: 'LEITE SEMIDESNATADO TRIANGULO MINEIRO 1 L (CX 12 UN)', category: 'Derivados de Leite', price: 67.27, image: 'https://www.marquesvendaspmg.shop/images/leite-semidesnatado-triangulo-mineiro-1-l-cx-12-un.webp', gtin: '7896434921225' },
  { id: 3041, name: 'MOLHO SALADA FRENCH ROSÉ SACHÊ EKMA 18 G (CX 42 UN)', category: 'Conservas/Enlatados', price: 22.02, image: 'https://www.marquesvendaspmg.shop/images/molho-salada-french-rose-sache-ekma-18-g-cx-42-un.webp', gtin: '7896455006185' },
  { id: 3042, name: 'ASSADEIRA INOX LISA PRÁTICA 65 MM', category: 'Acessórios', price: 71.50, image: 'https://www.marquesvendaspmg.shop/images/assadeira-inox-lisa-pratica-65-mm.webp' },
  { id: 3043, name: 'ASSADEIRA INOX PERFURADA PRÁTICA 65 MM', category: 'Acessórios', price: 107.27, image: 'https://www.marquesvendaspmg.shop/images/assadeira-inox-perfurada-pratica-65-mm.webp' },
  { id: 3045, name: 'AZEITONA PRETA SEM CAROÇO RAINHA (BD 1,8 KILO)', category: 'Conservas/Enlatados', price: 54.90, image: 'https://www.marquesvendaspmg.shop/images/azeitona-preta-sem-caroco-rainha-bd-18-kg.webp', gtin: '7898972302047' },
  { id: 3047, name: 'CARNE SECA BOVINA GRANDE DIANTEIRO OURO PRETO 5 KILO', category: 'Derivados de Bovino', price: 233.19, image: 'https://www.marquesvendaspmg.shop/images/carne-seca-bovina-grande-dianteiro-ouro-preto-5-kg-cx-2-pct.webp', gtin: '7898583132781' },
  { id: 3048, name: 'CARNE SECA BOVINA GRANDE TRASEIRO OURO PRETO 5 KILO', category: 'Derivados de Bovino', price: 253.18, image: 'https://www.marquesvendaspmg.shop/images/carne-seca-bovina-grande-traseiro-ouro-preto-5-kg-cx-2-pct.webp', gtin: '7898583132835' },
  { id: 3049, name: 'CONTRA FILÉ BOVINO CONGELADO COM NOIX JORDANÉSIA 5 KG', category: 'Derivados de Bovino', price: 57.81, image: 'https://www.marquesvendaspmg.shop/images/contra-file-bovino-congelado-com-noix-jordanesia-5-kg-cx-26-kg.webp' },
  { id: 3050, name: 'FARINHA FLOCADA PANKO ROMARIZ 1 KILO', category: 'Farináceos', price: 18.64, image: 'https://www.marquesvendaspmg.shop/images/farinha-flocada-panko-romariz-1-kg-cx-10-pct.webp', gtin: '7896228329992' },
  { id: 3051, name: 'FILEZINHO SASSAMI DE FRANGO CONGELADO LEVO (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/filezinho-sassami-de-frango-congelado-levo-cx-20-kg.webp', gtin: '7908350102944' },
  { id: 3052, name: 'FORNO ELÉTRICO MINICONV PLUS PRÁTICA 220 V', category: 'Acessórios', price: 5922.25, image: 'https://www.marquesvendaspmg.shop/images/forno-eletrico-miniconv-plus-pratica-220-v.webp' },
  { id: 3053, name: 'FORNO ELÉTRICO MINICONV SV PRÁTICA 220 V', category: 'Acessórios', price: 5361.55, image: 'https://www.marquesvendaspmg.shop/images/forno-eletrico-miniconv-sv-pratica-220-v.webp' },
  { id: 3054, name: 'FORNO MICRO-ONDAS FINISHER 1000 W PRÁTICA 220 V', category: 'Acessórios', price: 4633.04, image: 'https://www.marquesvendaspmg.shop/images/forno-microondas-finisher-1000-w-pratica-220-v.webp' },
  { id: 3055, name: 'LEITE INTEGRAL JUSSARA 1 L (CX 12 UN)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/leite-integral-jussara-1-l-cx-12-un.webp', gtin: '7896283800221' },
  { id: 3056, name: 'LEITE INTEGRAL TIROL 1 L (CX 12 UN)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/leite-integral-tirol-1-l-cx-12-un.webp', gtin: '7896256601848' },
  { id: 3057, name: 'LEITE SEMIDESNATADO TIROL 1 L (CX 12 UN)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/leite-semidesnatado-tirol-1-l-cx-12-un.webp', gtin: '7896256603446' },
  { id: 3058, name: 'MOSTARDA SACHÊ HELLMANN´S 7 G (CX 144 UN)', category: 'Derivados de Vegetal', price: 20.52, image: 'https://www.marquesvendaspmg.shop/images/mostarda-sache-hellmanns-7-g-cx-144-un.webp' },
  { id: 3059, name: 'MUÇARELA COOPAGRO 3 KG', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/mucarela-coopagro-3-kg-cx-4-pc.webp' },
  { id: 3061, name: 'PÊSSEGO EM CALDA NOBLE NATURE 485 G', category: 'Doces/Frutas', price: 12.31, image: 'https://www.marquesvendaspmg.shop/images/pessego-em-calda-noble-nature-485-g-cx-12-lt.webp', gtin: '7908249331165' },
  { id: 3062, name: 'TORRESMO PRÉ FRITO TIRA GOSTO 650 G', category: 'Derivados de Suíno', price: 23.99, image: 'https://www.marquesvendaspmg.shop/images/torresmo-pre-frito-tira-gosto-650-g-cx-25-pct.webp', gtin: '7898970995029' },
  { id: 3063, name: 'ARANHA DA ALCATRA BOVINA CONGELADA BOA CARNE 2 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/aranha-da-alcatra-bovina-congelada-boa-carne-2-kg-cx-22-kg.webp' },
  { id: 3065, name: 'AZEITE DE OLIVA SACHÊ ISIS 4 ML (CX 204 UN)', category: 'Derivados de Vegetal', price: 89.94, image: 'https://www.marquesvendaspmg.shop/images/azeite-de-oliva-sache-isis-4-ml-cx-204-un.webp', gtin: '7897365920929' },
  { id: 3066, name: 'AZEITE DENDÊ ARRIFANA 900 ML', category: 'Derivados de Vegetal', price: 28.05, image: 'https://www.marquesvendaspmg.shop/images/azeite-dende-arrifana-900-ml-cx-12-fr.webp', gtin: '7896056100534' },
  { id: 3067, name: 'BIFE DO VAZIO BOVINO CONGELADO FRIGO NOSSO 2 KG', category: 'Derivados de Bovino', price: 47.85, image: 'https://www.marquesvendaspmg.shop/images/bife-do-vazio-bovino-congelado-frigo-nosso-2-kg-cx-24-kg.webp' },
  { id: 3068, name: 'CAPA DE FILÉ RESFRIADA CHEF BEEF JHS 2 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/capa-de-file-resfriada-chef-beef-jhs-2-kg-cx-18-kg.webp' },
  { id: 3069, name: 'CARNE MOÍDA BOVINA CONGELADA ACÉM PUMBA 1 KILO', category: 'Derivados de Bovino', price: 23.25, image: 'https://www.marquesvendaspmg.shop/images/carne-moida-bovina-congelada-acem-pumba-1-kg-cx-12-pct.webp', gtin: '0637850035120' },
  { id: 3070, name: 'CATCHUP SACHÊ HELLMANN´S 7 G (CX 144 UN)', category: 'Derivados de Vegetal', price: 25.44, image: 'https://www.marquesvendaspmg.shop/images/catchup-sache-hellmanns-7-g-cx-144-un.webp' },
  { id: 3071, name: 'CHESTER INTEIRO CONGELADO TEMPERADO PERDIGÃO 4 KG', category: 'Derivados de Ave', price: 37.58, image: 'https://www.marquesvendaspmg.shop/images/chester-inteiro-congelado-temperado-perdigao-4-kg-cx-6-pc.jpg', gtin: '7891515195274' },
  { id: 3072, name: 'COSTELINHA SUÍNA COZIDA TEMPERADA SEM OSSO COM MOLHO BBQ ZIPPY FOODS 1,01 KILO', category: 'Derivados de Suíno', price: 73.96, image: 'https://www.marquesvendaspmg.shop/images/costelinha-suina-cozida-temperada-sem-osso-com-molho-bbq-zippy-foods-101-kg-cx-10-pct.webp', gtin: '0070341229088' },
  { id: 3073, name: 'CREME DE RICOTA IPANEMA 180 G', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/creme-de-ricota-ipanema-180-g-cx-18-un.webp', gtin: '7896114100605' },
  { id: 3074, name: 'CREME DE RICOTA LIGHT IPANEMA 180 G', category: 'Derivados de Leite', price: 4.66, image: 'https://www.marquesvendaspmg.shop/images/creme-de-ricota-light-ipanema-180-g-cx-18-un.webp', gtin: '7896114101213' },
  { id: 3075, name: 'EXTRATO DE TOMATE HEINZ 1,7 KILO', category: 'Conservas/Enlatados', price: 23.29, image: 'https://www.marquesvendaspmg.shop/images/extrato-de-tomate-heinz-17-kg-cx-6-bag.webp', gtin: '7896102504408' },
  { id: 3076, name: 'FARINHA DE TRIGO PASTEL PREMIUM TIPO 1 REISA 5 KILO (FDO 25 KILO)', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/farinha-de-trigo-pastel-premium-tipo-1-reisa-5-kg-fdo-25-kg.webp', gtin: '0630941772393' },
  { id: 3077, name: 'FRALDINHA BOVINA RESFRIADA CHEF BEEF JHS 1.4 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/fraldinha-bovina-resfriada-chef-beef-jhs-14-kg-cx-23-kg.webp' },
  { id: 3078, name: 'GORGONZOLA QUEIJO AZUL NAZZA 2.5 KG', category: 'Derivados de Leite', price: 54.81, image: 'https://www.marquesvendaspmg.shop/images/gorgonzola-queijo-azul-nazza-25-kg-cx-4-pc.webp', gtin: '7898042650801' },
  { id: 3079, name: 'LAGARTO BOVINO RESFRIADO CHEF BEEF JHS 3 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/lagarto-bovino-resfriado-chef-beef-jhs-3-kg-cx-24-kg.webp' },
  { id: 3080, name: 'MAIONESE TEMPERADA BOM SABOR 1,01 KILO', category: 'Conservas/Enlatados', price: 24.68, image: 'https://www.marquesvendaspmg.shop/images/maionese-temperada-bom-sabor-101-kg-cx-5-bag.webp', gtin: '7896804602020' },
  { id: 3081, name: 'MOLHO BARBECUE BOM SABOR 1,1 KILO', category: 'Conservas/Enlatados', price: 17.10, image: 'https://www.marquesvendaspmg.shop/images/molho-barbecue-bom-sabor-11-kg-cx-5-bag.webp', gtin: '7896804601542' },
  { id: 3082, name: 'MOLHO ESPECIAL BOM SABOR 1,01 KILO', category: 'Conservas/Enlatados', price: 17.10, image: 'https://www.marquesvendaspmg.shop/images/molho-especial-bom-sabor-101-kg-cx-5-bag.webp', gtin: '7896804601559' },
  { id: 3083, name: 'MOLHO TASTY BOM SABOR 1,01 KILO (CX 5 BAG)', category: 'Conservas/Enlatados', price: 108.27, image: 'https://www.marquesvendaspmg.shop/images/molho-tasty-bom-sabor-101-kg-cx-5-bag.webp', gtin: '7896804602037' },
  { id: 3085, name: 'OVOS DE CODORNA AMP FOODS 900 G', category: 'Derivados de Ave', price: 28.38, image: 'https://www.marquesvendaspmg.shop/images/ovos-de-codorna-amp-foods-900-g-cx-10-pct.webp', gtin: '7898950576033' },
  { id: 3086, name: 'PATINHO BOVINO RESFRIADO CHEF BEEF JHS 5 KG', category: 'Derivados de Bovino', price: 0, image: 'https://www.marquesvendaspmg.shop/images/patinho-bovino-resfriado-chef-beef-jhs-5-kg-cx-20-kg.webp' },
  { id: 3087, name: 'PEITO DE FRANGO CONGELADO COZIDO DESFIADO QUALI 1 KILO (CX 6 PCT)', category: 'Derivados de Ave', price: 196.86, image: 'https://www.marquesvendaspmg.shop/images/peito-de-frango-congelado-cozido-desfiado-quali-1-kg-cx-6-pct.webp', gtin: '0631430692017' },
  { id: 3088, name: 'PERU CONGELADO TEMPERADO SADIA 5 KG', category: 'Derivados de Ave', price: 38.15, image: 'https://www.marquesvendaspmg.shop/images/peru-congelado-temperado-sadia-5-kg-cx-4-pc.webp', gtin: '7893000029927' },
  { id: 3089, name: 'TENDER SEM OSSO DEFUMADO SADIA 1 KG', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/tender-sem-osso-defumado-sadia-1-kg-cx-7-pct.webp', gtin: '7893000001121' },
  { id: 3090, name: 'VINAGRE SACHÊ DE VINHO TINTO ISIS 4 ML (CX 204 UN)', category: 'Derivados de Vegetal', price: 24.40, image: 'https://www.marquesvendaspmg.shop/images/vinagre-sache-de-vinho-tinto-isis-4-ml-cx-204-un.webp', gtin: '7897365920936' },
  { id: 3091, name: 'AROMA ARTIFICIAL DE BAUNILHA ARRIFANA 500 ML', category: 'Doces/Frutas', price: 16.86, image: 'https://www.marquesvendaspmg.shop/images/aroma-artificial-de-baunilha-arrifana-500-ml-cx-12-fr.webp', gtin: '7896056105645' },
  { id: 3092, name: 'AVEIA EM FLOCOS FINOS YOKI 500 G', category: 'Farináceos', price: 11.45, image: 'https://www.marquesvendaspmg.shop/images/aveia-em-flocos-finos-yoki-500-g-fdo-12-pct.png', gtin: '7891095100941' },
  { id: 3093, name: 'AZEITE COMPOSTO 50% OLIVA E 50% SOJA LISBOA 375 ML', category: 'Derivados de Vegetal', price: 8.32, image: 'https://www.marquesvendaspmg.shop/images/azeite-composto-50-oliva-e-50-soja-lisboa-375-ml-cx-12-fr.webp', gtin: '7898073350770' },
  { id: 3094, name: 'CAFÉ EXTRA FORTE ALMOFADA PILÃO 500 G (FDO 10 PCT)', category: 'Derivados de Vegetal', price: 246, image: 'https://www.marquesvendaspmg.shop/images/cafe-extra-forte-almofada-pilao-500-g-fdo-10-pct.webp', gtin: '7896089013399' },
  { id: 3095, name: 'CHOCOLATE COBERTURA GOTAS AO LEITE CHIPSHOW TOP HARALD 2,5 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-cobertura-gotas-ao-leite-chipshow-top-harald-25-kg-cx-4-pct.webp', gtin: '7897077805842' },
  { id: 3096, name: 'KIT FRANGO INTEIRO CONGELADO TEMPERADO SEARA FIESTA COM BOLSA 3,2 KILO', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/kit-frango-inteiro-congelado-temperado-seara-fiesta-com-bolsa-32-kg-cx-2-un.jpg', gtin: '7894904609512' },
  { id: 3098, name: 'MUÇARELA LATVIDA 3 KG', category: 'Derivados de Leite', price: 30.91, image: 'https://www.marquesvendaspmg.shop/images/mucarela-latvida-3-kg-cx-6-pc.webp', gtin: '7898625000214' },
  { id: 3099, name: 'ASAS DE FRANGO CONGELADAS AURIZ (CX 20 KILO)', category: 'Derivados de Ave', price: 300.12, image: 'https://www.marquesvendaspmg.shop/images/asas-de-frango-congeladas-auriz-cx-20-kg.webp', gtin: '7898960410020' },
  { id: 3100, name: 'BATATA PALITO CONGELADA PRÉ FRITA 10 MM CORTE TRADICIONAL RAP NEWBRAZ 2 KILO (CX 6 PCT)', category: 'Derivados de Vegetal', price: 129.93, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-10-mm-corte-tradicional-rap-newbraz-2-kg-cx-6-pct.webp', gtin: '0618231877898' },
  { id: 3102, name: 'COSTELA BOVINA CONGELADA DESFIADA ALFAMA 1 KILO', category: 'Derivados de Bovino', price: 71.60, image: 'https://www.marquesvendaspmg.shop/images/costela-bovina-congelada-desfiada-alfama-1-kg-cx-6-pct.webp', gtin: '7898786880137' },
  { id: 3103, name: 'MAIONESE AMERICAN BURGER BON SAUCE 1,01 KILO', category: 'Derivados de Vegetal', price: 25.63, image: 'https://www.marquesvendaspmg.shop/images/maionese-american-burger-bon-sauce-101-kg-cx-12-bag.webp', gtin: '7898971608102' },
  { id: 3104, name: 'MAIONESE BACONÍSSIMA BON SAUCE 1,01 KILO', category: 'Derivados de Vegetal', price: 25.63, image: 'https://www.marquesvendaspmg.shop/images/maionese-baconissima-bon-sauce-101-kg-cx-12-bag.webp', gtin: '7898971608232' },
  { id: 3105, name: 'MAIONESE TOQUE DE BRASA BON SAUCE 1,01 KILO', category: 'Derivados de Vegetal', price: 25.63, image: 'https://www.marquesvendaspmg.shop/images/maionese-toque-de-brasa-bon-sauce-101-kg-cx-12-bag.webp', gtin: '7898971608270' },
  { id: 3107, name: 'MARGARINA SACHÊ SEM SAL LECO 10 G (CX 192 UN)', category: 'Derivados de Vegetal', price: 76.89, image: 'https://www.marquesvendaspmg.shop/images/margarina-sache-sem-sal-leco-10-g-cx-192-un.webp', gtin: '7892999015287' },
  { id: 3109, name: 'MOLHO ALHO ARRIFANA 1,01 L', category: 'Conservas/Enlatados', price: 8.99, image: 'https://www.marquesvendaspmg.shop/images/molho-alho-arrifana-101-l-cx-12-fr.webp', gtin: '7896056102910' },
  { id: 3110, name: 'MUÇARELA ANITA 4 KG', category: 'Derivados de Leite', price: 31.51, image: 'https://www.marquesvendaspmg.shop/images/mucarela-anita-4-kg-cx-6-pc.png', gtin: '7898970910008' },
  { id: 3112, name: 'QUEIJO BRIE FORMA QUATÁ 1 KILO', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/queijo-brie-forma-quata-1-kg-cx-2-pc.webp', gtin: '7896183203238' },
  { id: 3113, name: 'RICOTA FRESCA BANDEIRA 0.400 KG (400 GRAMAS)', category: 'Derivados de Leite', price: 12.79, image: 'https://www.marquesvendaspmg.shop/images/ricota-fresca-bandeira-pc-400-g.webp', gtin: '7898135810181' },
  { id: 3114, name: 'RICOTA FRESCA ITAMONTÊS 0.500 KG (500 GRAMAS)', category: 'Derivados de Leite', price: 17.32, image: 'https://www.marquesvendaspmg.shop/images/ricota-fresca-itamontes-pc-500-g.webp', gtin: '7898667810130' },
  { id: 3115, name: 'SALAME ITALIANO FATIADO PAMPLONA 1 KILO', category: 'Derivados de Suíno', price: 97.54, image: 'https://www.marquesvendaspmg.shop/images/salame-italiano-fatiado-pamplona-1-kg-cx-8-pct.webp', gtin: '7896716311058' },
  { id: 3116, name: 'SUCO PEQUENO DEL VALLE LARANJA 200 ML (CX 18 UN)', category: 'Bebidas', price: 61.16, image: 'https://www.marquesvendaspmg.shop/images/suco-pequeno-del-valle-laranja-200-ml-cx-18-un.webp', gtin: '7894900660418' },
  { id: 3117, name: 'SUCO PEQUENO DEL VALLE UVA 200 ML (CX 18 UN)', category: 'Bebidas', price: 61.16, image: 'https://www.marquesvendaspmg.shop/images/suco-pequeno-del-valle-uva-200-ml-cx-18-un.webp', gtin: '7894900660432' },
  { id: 3118, name: 'TOMATE SECO PEQUENO ARCO BELLO 700 G', category: 'Derivados de Vegetal', price: 14.86, image: 'https://www.marquesvendaspmg.shop/images/tomate-seco-pequeno-arco-bello-700-g-cx-12-bd.webp', gtin: '7898246520023' },
  { id: 3119, name: 'ALCACHOFRA FUNDO CARFRUIT 2,5 KILO', category: 'Derivados de Vegetal', price: 62.63, image: 'https://www.marquesvendaspmg.shop/images/alcachofra-fundo-carfruit-25-kg-cx-6-lt.webp', gtin: '8429161000391' },
  { id: 3123, name: 'AZEITE COMPOSTO 5% OLIVA E 95% SOJA SAÚDE 500 ML', category: 'Derivados de Vegetal', price: 8.61, image: 'https://www.marquesvendaspmg.shop/images/azeite-composto-5-oliva-e-95-soja-saude-500-ml-cx-20-fr.webp', gtin: '7896248101103' },
  { id: 3131, name: 'COPA ITALIANA FATIADA PRIETO 70 G', category: 'Derivados de Suíno', price: 30.34, image: 'https://www.marquesvendaspmg.shop/images/copa-italiana-fatiada-prieto-70-g-cx-12-pct.webp', gtin: '7898700741261' },
  { id: 3132, name: 'COSTELINHA SUÍNA CONGELADA EM TIRAS COM OSSO FRICASA 3 KG', category: 'Derivados de Suíno', price: 0, image: 'https://www.marquesvendaspmg.shop/images/costelinha-suina-congelada-em-tiras-com-osso-fricasa-3-kg-cx-12-kg.webp', gtin: '7897177400817' },
  { id: 3135, name: 'FILEZINHO SASSAMI DE FRANGO CONGELADO RICO (CX 20 KILO)', category: 'Derivados de Ave', price: 319.80, image: 'https://www.marquesvendaspmg.shop/images/filezinho-sassami-de-frango-congelado-rico-cx-20-kg.webp', gtin: '7897791201036' },
  { id: 3140, name: 'GORGONZOLA FRACIONADO QUEIJO AZUL NAZZA 200 G', category: 'Derivados de Leite', price: 12.94, image: 'https://www.marquesvendaspmg.shop/images/gorgonzola-fracionado-queijo-azul-nazza-200-g-cx-16-un.webp', gtin: '7898042650795' },
  { id: 3143, name: 'LOMBO APIMENTADO DEFUMADO FATIADO PRIETO 80 G', category: 'Derivados de Suíno', price: 11.33, image: 'https://www.marquesvendaspmg.shop/images/lombo-apimentado-defumado-fatiado-prieto-80-g-cx-14-pct.webp', gtin: '7897053006232' },
  { id: 3144, name: 'MANDIOCA CONGELADA E COZIDA TOLETE PRONTINHA 1,2 KILO (CX 10 PCT)', category: 'Derivados de Vegetal', price: 196.21, image: 'https://www.marquesvendaspmg.shop/images/mandioca-congelada-e-cozida-tolete-prontinha-12-kg-cx-10-pct.webp', gtin: '7897248603628' },
  { id: 3145, name: 'MISTURA DE REQUEIJÃO SABOR CHEDDAR PARMILK 1,2 KILO', category: 'Derivados de Leite', price: 9.72, image: 'https://www.marquesvendaspmg.shop/images/mistura-de-requeijao-sabor-cheddar-parmilk-12-kg-cx-12-bis.webp', gtin: '7898282530918' },
  { id: 3146, name: 'ÓLEO DE SOJA GRANDE SABORIZADO SAÚDE 5,01 L', category: 'Derivados de Vegetal', price: 65.31, image: 'https://www.marquesvendaspmg.shop/images/oleo-de-soja-grande-saborizado-saude-501-l-cx-2-gl.webp', gtin: '7896248101424' },
  { id: 3147, name: 'PALETA BOVINA RESFRIADA SEM OSSO E SEM MÚSCULO PLENA 8 KG', category: 'Derivados de Bovino', price: 41.81, image: 'https://www.marquesvendaspmg.shop/images/paleta-bovina-resfriada-sem-osso-e-sem-musculo-plena-8-kg-cx-26-kg.webp', gtin: '7899566317225' },
  { id: 3148, name: 'PANCETA SUÍNA DEFUMADA FATIADA PRIETO 80 G', category: 'Derivados de Suíno', price: 3.27, image: 'https://www.marquesvendaspmg.shop/images/panceta-suina-defumada-fatiada-prieto-80-g-cx-14-pct.webp', gtin: '7897053009929' },
  { id: 3149, name: 'PARMA PRESUNTO CRU FATIADO ITALIANO PRIETO 70 G', category: 'Derivados de Suíno', price: 23.01, image: 'https://www.marquesvendaspmg.shop/images/parma-presunto-cru-fatiado-italiano-prieto-70-g-cx-12-pct.webp', gtin: '7898700741247' },
  { id: 3150, name: 'PARMA PRESUNTO CRU FATIADO SERRANO ESPANHOL PRIETO 70 G', category: 'Derivados de Suíno', price: 24.11, image: 'https://www.marquesvendaspmg.shop/images/parma-presunto-cru-fatiado-serrano-espanhol-prieto-70-g-cx-12-pct.webp', gtin: '7898700741308' },
  { id: 3151, name: 'PARMESÃO CAPA PRETA EL MAESTRO 6.6 KG', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/parmesao-capa-preta-el-maestro-65-kg-cx-2-pc.webp', gtin: '7898968171947' },
  { id: 3152, name: 'PARMESÃO MONTANHÊS NAZARENO 5 KG', category: 'Derivados de Leite', price: 49.30, image: 'https://www.marquesvendaspmg.shop/images/parmesao-montanhes-nazareno-pc-5-kg.webp', gtin: '7898042650962' },
  { id: 3155, name: 'PATINHO BOVINO CONGELADO EM CUBOS ALFAMA 2 KILO', category: 'Derivados de Bovino', price: 104.60, image: 'https://www.marquesvendaspmg.shop/images/patinho-bovino-congelado-em-cubos-alfama-2-kg-cx-3-pct.webp', gtin: '7898978666068' },
  { id: 3156, name: 'PEITO DE FRANGO CONGELADO COM OSSO CONFINA (CX 18 KILO)', category: 'Derivados de Ave', price: 199.88, image: 'https://www.marquesvendaspmg.shop/images/peito-de-frango-congelado-com-osso-confina-cx-18-kg.webp', gtin: '7898272610705' },
  { id: 3157, name: 'PEPPERONI FATIADO PRIETO 500 G', category: 'Derivados de Suíno', price: 30.26, image: 'https://www.marquesvendaspmg.shop/images/pepperoni-fatiado-prieto-500-g-cx-12-pct.webp', gtin: '7897053013759' },
  { id: 3158, name: 'POLENTA CONGELADA PALITO PRONTINHA 1 KILO (CX 10 PCT)', category: 'Derivados de Vegetal', price: 73.29, image: 'https://www.marquesvendaspmg.shop/images/polenta-congelada-palito-prontinha-1-kg-cx-10-pct.webp', gtin: '7897248600108' },
  { id: 3159, name: 'PRESUNTO DEFUMADO FATIADO PRIETO 80 G', category: 'Derivados de Suíno', price: 8.35, image: 'https://www.marquesvendaspmg.shop/images/presunto-defumado-fatiado-prieto-80-g-cx-14-pct.webp', gtin: '7897053005716' },
  { id: 3160, name: 'PRESUNTO REAL FATIADO PRIETO 80 G', category: 'Derivados de Suíno', price: 10.82, image: 'https://www.marquesvendaspmg.shop/images/presunto-real-fatiado-prieto-80-g-cx-14-pct.webp', gtin: '7897053006577' },
  { id: 3161, name: 'QUEIJO COALHO BARRA NAZZA 3 KG', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/queijo-coalho-barra-nazza-3-kg-cx-8-un.webp', gtin: '7898042650559' },
  { id: 3162, name: 'QUEIJO GOUDA NAZARENO 2.5 KG', category: 'Derivados de Leite', price: 52.70, image: 'https://www.marquesvendaspmg.shop/images/queijo-gouda-nazareno-25-kg-cx-4-pc.webp', gtin: '7898042650467' },
  { id: 3163, name: 'SALAME MILANO FATIADO PRIETO 70 G', category: 'Derivados de Suíno', price: 22.82, image: 'https://www.marquesvendaspmg.shop/images/salame-milano-fatiado-prieto-70-g-cx-12-pct.webp', gtin: '7898700741254' },
  { id: 3164, name: 'SUCO DE LARANJA INTEGRAL TUTTY 3 L', category: 'Bebidas', price: 29.38, image: 'https://www.marquesvendaspmg.shop/images/suco-de-laranja-integral-tutty-3-l-pct-4-un.webp', gtin: '7898945930512' },
  { id: 3165, name: 'TEQUILA EL JIMADOR BLANCO 750 ML', category: 'Bebidas', price: 85.21, image: 'https://www.marquesvendaspmg.shop/images/tequila-el-jimador-blanco-750-ml-cx-12-un.webp', gtin: '74460700341400' },
  { id: 3166, name: 'TEQUILA EL JIMADOR REPOSADO 750 ML', category: 'Bebidas', price: 85.84, image: 'https://www.marquesvendaspmg.shop/images/tequila-el-jimador-reposado-750-ml-cx-12-un.webp', gtin: '74460700339100' },
  { id: 3167, name: 'WHISKY JACK DANIEL´S TENNESSEE APPLE 1 L', category: 'Bebidas', price: 148.63, image: 'https://www.marquesvendaspmg.shop/images/whisky-jack-daniels-tennessee-apple-1-l-cx-12-un.webp', gtin: '082184004364' },
  { id: 3170, name: 'ASSADEIRA INOX LISA PRÁTICA 100 MM (SOB ENCOMENDA)', category: 'Acessórios', price: 102.61, image: 'https://www.marquesvendaspmg.shop/images/assadeira-inox-lisa-pratica-100-mm-sob-encomenda.webp' },
  { id: 3171, name: 'ASSADEIRA INOX TELA EXPANDIDA PARA BATATAS PRÁTICA 45 MM (SOB ENCOMENDA)', category: 'Acessórios', price: 258.76, image: 'https://www.marquesvendaspmg.shop/images/assadeira-inox-tela-expandida-para-batatas-pratica-45-mm-sob-encomenda.webp' },
  { id: 3172, name: 'ASSADEIRA PANINI PRESS PRÁTICA 11.8 X 11.9 (SOB ENCOMENDA)', category: 'Acessórios', price: 3506.51, image: 'https://www.marquesvendaspmg.shop/images/assadeira-panini-press-pratica-118-x-119-sob-encomenda.webp' },
  { id: 3173, name: 'BACON MANTA PERDIGÃO 3 KG', category: 'Derivados de Suíno', price: 24.88, image: 'https://www.marquesvendaspmg.shop/images/bacon-manta-perdigao-3-kg-cx-11-kg.webp', gtin: '7891515621162' },
  { id: 3174, name: 'BANDEJA ALUMÍNIO PLANA PERFURADA 40 x 60 PRÁTICA 1 MM (SOB ENCOMENDA)', category: 'Acessórios', price: 164.49, image: 'https://www.marquesvendaspmg.shop/images/bandeja-aluminio-plana-perfurada-40-x-60-pratica-1-mm-sob-encomenda.webp' },
  { id: 3175, name: 'BATATA PALITO CONGELADA PRÉ FRITA 7 MM SUPER CROCANTE REALLY CRUNCHY LAMBWESTON 2,25 KILO (CX 8 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-7-mm-super-crocante-really-crunchy-lambweston-225-kg-cx-8-pct.webp', gtin: '7791688888310' },
  { id: 3176, name: 'BATATA PALITO CONGELADA PRÉ FRITA 9 MM SUPER CROCANTE REALLY CRUNCHY LAMBWESTON 2,5 KILO (CX 6 PCT)', category: 'Derivados de Vegetal', price: 0, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-9-mm-super-crocante-really-crunchy-lambweston-25-kg-cx-6-pct.webp', gtin: '17791688888539' },
  { id: 3177, name: 'CALABRESA DONALI 2,5 KILO', category: 'Derivados de Suíno', price: 41.40, image: 'https://www.marquesvendaspmg.shop/images/calabresa-donali-25-kg-cx-6-pct.webp', gtin: '7908485205466' },
  { id: 3178, name: 'CALABRESA RETA DONALI 2,5 KILO', category: 'Derivados de Suíno', price: 39.86, image: 'https://www.marquesvendaspmg.shop/images/calabresa-reta-donali-25-kg-cx-6-pct.webp', gtin: '7908485206029' },
  { id: 3179, name: 'CHAPA SMART GRILL ANTIADERENTE COM 8 CAVIDADES PRÁTICA (SOB ENCOMENDA)', category: 'Acessórios', price: 281.08, image: 'https://www.marquesvendaspmg.shop/images/chapa-smart-grill-antiaderente-com-8-cavidades-pratica-sob-encomenda.webp' },
  { id: 3180, name: 'CHAPA SMART GRILL ANTIADERENTE PRÁTICA (SOB ENCOMENDA)', category: 'Acessórios', price: 696.98, image: 'https://www.marquesvendaspmg.shop/images/chapa-smart-grill-antiaderente-pratica-sob-encomenda.webp' },
  { id: 3181, name: 'COIFA CONDENSAÇÃO HPE 80 PRÁTICA 220 V (SOB ENCOMENDA)', category: 'Acessórios', price: 11240.19, image: 'https://www.marquesvendaspmg.shop/images/coifa-condensacao-hpe-80-pratica-220-v-sob-encomenda.webp' },
  { id: 3182, name: 'CONJUNTO BASE PARA FORNO C-MAX 6/10 PRÁTICA (SOB ENCOMENDA)', category: 'Acessórios', price: 2329.02, image: 'https://www.marquesvendaspmg.shop/images/conjunto-base-para-forno-cmax-610-pratica-sob-encomenda.webp' },
  { id: 3183, name: 'CONJUNTO BASE PARA FORNO GOURMET TRADICIONAL PRÁTICA (SOB ENCOMENDA)', category: 'Acessórios', price: 2329.02, image: 'https://www.marquesvendaspmg.shop/images/conjunto-base-para-forno-gourmet-tradicional-pratica-sob-encomenda.webp' },
  { id: 3184, name: 'CONJUNTO BASE PARA FORNO HPE80 PRÁTICA (SOB ENCOMENDA)', category: 'Acessórios', price: 1528.15, image: 'https://www.marquesvendaspmg.shop/images/conjunto-base-para-forno-hpe80-pratica-sob-encomenda.webp' },
  { id: 3185, name: 'CORAÇÃO DE FRANGO CONGELADO GUIBON 1 KILO (CX 18 PCT)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coracao-de-frango-congelado-guibon-1-kg-cx-18-pct.webp', gtin: '7898563210188' },
  { id: 3186, name: 'CREME DE LEITE LEVE 15% DE GORDURA PAULISTA 200 G (CX 27 UN)', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/creme-de-leite-leve-15-de-gordura-paulista-200-g-cx-27-un.webp', gtin: '7896294901825' },
  { id: 3188, name: 'FILÉ DE PEITO DE FRANGO CONGELADO SEM OSSO SEM PELE SEM SASSAMI SEARA 2 KILO (CX 6 PCT)', category: 'Derivados de Ave', price: 194.83, image: 'https://www.marquesvendaspmg.shop/images/file-de-peito-de-frango-congelado-sem-osso-sem-pele-sem-sassami-seara-2-kg-cx-6-pct.webp', gtin: '7894904926923' },
  { id: 3189, name: 'FORNO INDUSTRIAL ELÉTRICO COMBINADO C-MAX 10 PRÁTICA 220 V (SOB ENCOMENDA)', category: 'Acessórios', price: 43161.25, image: 'https://www.marquesvendaspmg.shop/images/forno-industrial-eletrico-combinado-cmax-10-pratica-220-v-sob-encomenda.webp' },
  { id: 3190, name: 'FORNO INDUSTRIAL ELÉTRICO COMBINADO EASY GOURMET PRÁTICA 220 V (SOB ENCOMENDA)', category: 'Acessórios', price: 22997.41, image: 'https://www.marquesvendaspmg.shop/images/forno-industrial-eletrico-combinado-easy-gourmet-pratica-220-v-sob-encomenda.webp' },
  { id: 3191, name: 'FORNO INDUSTRIAL ELÉTRICO FIT LITE INOX PRÁTICA 220 V (SOB ENCOMENDA)', category: 'Acessórios', price: 24508.18, image: 'https://www.marquesvendaspmg.shop/images/forno-industrial-eletrico-fit-lite-inox-pratica-220-v-sob-encomenda.webp' },
  { id: 3192, name: 'FORNO INDUSTRIAL ELÉTRICO HPE80 PRÁTICA TRIVOLTS (SOB ENCOMENDA)', category: 'Acessórios', price: 13892.44, image: 'https://www.marquesvendaspmg.shop/images/forno-industrial-eletrico-hpe80-pratica-trivolts-sob-encomenda.webp' },
  { id: 3193, name: 'FRANGO INTEIRO CONGELADO JAGUÁ 2,85 KILO (CX 20 KILO)', category: 'Derivados de Ave', price: 184.50, image: 'https://www.marquesvendaspmg.shop/images/frango-inteiro-congelado-jagua-285-kg-cx-20-kg.webp', gtin: '7908642805300' },
  { id: 3194, name: 'GRELHA INOX PRÁTICA 30 X 50 (SOB ENCOMENDA)', category: 'Acessórios', price: 160.61, image: 'https://www.marquesvendaspmg.shop/images/grelha-inox-pratica-30-x-50-sob-encomenda.webp' },
  { id: 3195, name: 'GRELHA INOX PRÁTICA 40 X 60 (SOB ENCOMENDA)', category: 'Acessórios', price: 419.37, image: 'https://www.marquesvendaspmg.shop/images/grelha-inox-pratica-40-x-60-sob-encomenda.webp' },
  { id: 3196, name: 'PÁ DE MADEIRA CABO CURTO FORNO A GÁS DOMINGOS E FILHO (UN 40 CM)', category: 'Acessórios', price: 81.03, image: 'https://www.marquesvendaspmg.shop/images/pa-de-madeira-cabo-curto-forno-a-gas-domingos-e-filho-un-40-cm.webp', gtin: '7898422416072' },
  { id: 3197, name: 'PALETA SUÍNA SEM OSSO SEM PELE CONGELADA ESTRELA 7 KG', category: 'Derivados de Suíno', price: 19.56, image: 'https://www.marquesvendaspmg.shop/images/paleta-suina-sem-osso-sem-pele-congelada-estrela-7-kg-cx-27-kg.webp', gtin: '7892970023010' },
  { id: 3198, name: 'PASTILHAS DESCALCIFICANTES DESCALER PRÁTICA (BD 6 KILO) (SOB ENCOMENDA)', category: 'Acessórios', price: 709.96, image: 'https://www.marquesvendaspmg.shop/images/pastilhas-descalcificantes-descaler-pratica-bd-6-kg-sob-encomenda.webp' },
  { id: 3199, name: 'PASTILHAS DESENGORDURANTES DEGREASER PRÁTICA (BD 3,4 KILO) (SOB ENCOMENDA)', category: 'Acessórios', price: 709.96, image: 'https://www.marquesvendaspmg.shop/images/pastilhas-desengordurantes-degreaser-pratica-bd-34-kg-sob-encomenda.webp' },
  { id: 3200, name: 'PICANHA BOVINA RESFRIADA TIPO A JORDANÉSIA 1.1 KG', category: 'Derivados de Bovino', price: 107.01, image: 'https://www.marquesvendaspmg.shop/images/picanha-bovina-resfriada-tipo-a-jordanesia-11-kg-cx-18-kg.webp' },
  { id: 3201, name: 'ACÉM BOVINO RESFRIADO FRIBOI 12.7 KG', category: 'Derivados de Bovino', price: 39.36, image: 'https://www.marquesvendaspmg.shop/images/acem-bovino-resfriado-friboi-125-kg-cx-25-kg.webp' },
  { id: 3202, name: 'AÇÚCAR GRANDE CRISTALÇUCAR UNIÃO 5 KILO (FDO 6 PCT)', category: 'Doces/Frutas', price: 116.60, image: 'https://www.marquesvendaspmg.shop/images/acucar-grande-cristalcucar-uniao-5-kg-fdo-6-pct.webp', gtin: '7891959009922' },
  { id: 3203, name: 'AÇÚCAR REFINADO GRANULADO PREMIUM UNIÃO 1 KILO (FDO 10 PCT)', category: 'Doces/Frutas', price: 55.60, image: 'https://www.marquesvendaspmg.shop/images/acucar-refinado-granulado-premium-uniao-1-kg-fdo-10-pct.webp', gtin: '7891910000166' },
  { id: 3204, name: 'ARANHA DA ALCATRA BOVINA RESFRIADA NOSSO BEEF FRIGO NOSSO 1.7 KG', category: 'Derivados de Bovino', price: 49.20, image: 'https://www.marquesvendaspmg.shop/images/aranha-da-alcatra-bovina-resfriada-nosso-beef-frigo-nosso-15-kg-cx-24-kg.webp', gtin: '7898626450247' },
  { id: 3205, name: 'BACON EM CUBOS PERNIL BEIQUIM 1 KILO', category: 'Derivados de Suíno', price: 22.13, image: 'https://www.marquesvendaspmg.shop/images/bacon-em-cubos-pernil-beiquim-1-kg-cx-12-pct.webp', gtin: '7898239602002' },
  { id: 3206, name: 'BACON FATIADO BARRIGA PALETA E PERNIL BEIQUIM 1 KILO', category: 'Derivados de Suíno', price: 30.12, image: 'https://www.marquesvendaspmg.shop/images/bacon-fatiado-barriga-paleta-e-pernil-beiquim-1-kg-cx-12-pct.webp', gtin: '7898239601999' },
  { id: 3207, name: 'BACON FATIADO BARRIGA REZENDE 650 G', category: 'Derivados de Suíno', price: 24.34, image: 'https://www.marquesvendaspmg.shop/images/bacon-fatiado-barriga-rezende-650-g-cx-12-pct.webp', gtin: '7894904284542' },
  { id: 3208, name: 'BARRIGA SUÍNA CONGELADA FRIGOESTRELA 6 KG', category: 'Derivados de Suíno', price: 19.32, image: 'https://www.marquesvendaspmg.shop/images/barriga-suina-congelada-frigoestrela-6-kg-cx-23-kg.webp', gtin: '7892970230128' },
  { id: 3211, name: 'BASE DE MASSA MADRE DESIDRATADA TRADIZY LESAFFRE 400 G', category: 'Panificação', price: 46.03, image: 'https://www.marquesvendaspmg.shop/images/base-de-massa-madre-desidratada-tradizy-lesaffre-400-g-cx-20-pct.webp', gtin: '3516665020019' },
  { id: 3212, name: 'BRÓCOLIS CONGELADO IKA 2,5 KILO (CX 4 PCT)', category: 'Derivados de Vegetal', price: 101.94, image: 'https://www.marquesvendaspmg.shop/images/brocolis-congelado-ika-25-kg-cx-4-pct.webp', gtin: '7898971220441' },
  { id: 3213, name: 'CALABRESA FATIADA RESFRIADA INFAP 1 KILO', category: 'Derivados de Suíno', price: 18.54, image: 'https://www.marquesvendaspmg.shop/images/calabresa-fatiada-resfriada-infap-1-kg-cx-10-pct.webp', gtin: '7898239602712' },
  { id: 3214, name: 'CALABRESA JCW 1,5 KILO', category: 'Derivados de Suíno', price: 25.10, image: 'https://www.marquesvendaspmg.shop/images/calabresa-jcw-15-kg-cx-8-pct.webp', gtin: '17898239600586' },
  { id: 3215, name: 'CAMARÃO CONGELADO DESCASCADO 7 BARBAS NOVA PESCA 2 KILO', category: 'Doces/Frutas', price: 74.09, image: 'https://www.marquesvendaspmg.shop/images/camarao-congelado-descascado-7-barbas-nova-pesca-2-kg-cx-8-pct.webp', gtin: '7908618000067' },
  { id: 3216, name: 'CHANTILLY CESIBON ORIGINAL 1 L', category: 'Derivados de Leite', price: 18.64, image: 'https://www.marquesvendaspmg.shop/images/chantilly-cesibon-original-1-l-cx-12-un.webp', gtin: '7898610603857' },
  { id: 3217, name: 'CHANTILLY SPRAY RICH S ON TOP 250 G', category: 'Derivados de Leite', price: 22.76, image: 'https://www.marquesvendaspmg.shop/images/chantilly-spray-rich-s-on-top-250-g-cx-12-un.webp', gtin: '7898403910902' },
  { id: 3218, name: 'CHOCOLATE COBERTURA PEDAÇOS MEIO AMARGO GENUINE 2,05 KILO', category: 'Doces/Frutas', price: 0, image: 'https://www.marquesvendaspmg.shop/images/chocolate-cobertura-pedacos-meio-amargo-genuine-205-kg-cx-5-pct.webp', gtin: '7896036001820' },
  { id: 3219, name: 'COCA COLA MIÚDA LATA 220 ML (PCT 12 LT)', category: 'Bebidas', price: 36.29, image: 'https://www.marquesvendaspmg.shop/images/coca-cola-miuda-lata-220-ml-pct-12-lt.webp', gtin: '7894900010398' },
  { id: 3221, name: 'COSTELA BOVINA CONGELADA ROJÃO MINGA COM OSSO RAMAX 7 KG', category: 'Derivados de Bovino', price: 25.22, image: 'https://www.marquesvendaspmg.shop/images/costela-bovina-congelada-rojao-minga-com-osso-ramax-7-kg-cx-23-kg.webp' },
  { id: 3223, name: 'COSTELINHA SUÍNA CONGELADA EM TIRAS COM OSSO PALMALI 1 KG', category: 'Derivados de Suíno', price: 20.92, image: 'https://www.marquesvendaspmg.shop/images/costelinha-suina-congelada-em-tiras-com-osso-palmali-1-kg-cx-18-kg.webp', gtin: '7897448400874' },
  { id: 3224, name: 'COXAS E SOBRECOXAS DE FRANGO CONGELADAS COM OSSO JAGUÁ (CX 20 KILO)', category: 'Derivados de Ave', price: 0, image: 'https://www.marquesvendaspmg.shop/images/coxas-e-sobrecoxas-de-frango-congeladas-com-osso-jagua-cx-20-kg.webp', gtin: '7908642805270' },
  { id: 3225, name: 'COXINHAS DAS ASAS DE FRANGO CONGELADAS JAGUÁ 1 KILO (CX 20 PCT)', category: 'Derivados de Ave', price: 233.70, image: 'https://www.marquesvendaspmg.shop/images/coxinhas-das-asas-de-frango-congeladas-jagua-1-kg-cx-20-pct.webp', gtin: '7898700567298' },
  { id: 3226, name: 'CREME CULINÁRIO 14% DE GORDURA SUPERMIX 1 KILO (CX 12 UN)', category: 'Derivados de Leite', price: 101.85, image: 'https://www.marquesvendaspmg.shop/images/creme-culinario-14-de-gordura-supermix-1-kg-cx-12-un.webp', gtin: '7898932481935' },
  { id: 3227, name: 'CREME CULINÁRIO 15% DE GORDURA CESIBON 200 G (CX 27 UN)', category: 'Derivados de Leite', price: 75.06, image: 'https://www.marquesvendaspmg.shop/images/creme-culinario-15-de-gordura-cesibon-200-g-cx-27-un.webp', gtin: '7898610603963' },
  { id: 3228, name: 'CREME CULINÁRIO 15% DE GORDURA PASTRY PRIDE EASY 1 L (CX 12 UN)', category: 'Derivados de Leite', price: 125.57, image: 'https://www.marquesvendaspmg.shop/images/creme-culinario-15-de-gordura-pastry-pride-easy-1-l-cx-12-un.webp', gtin: '7898610604137' },
  { id: 3229, name: 'CUPIM BOVINO CONGELADO "TIPO B" RAMAX 4 KG', category: 'Derivados de Bovino', price: 36.90, image: 'https://www.marquesvendaspmg.shop/images/cupim-bovino-congelado-tipo-b-ramax-4-kg-cx-25-kg.webp' },
  { id: 3230, name: 'DOCE DE LEITE FORNEÁVEL CAMPONESA 4,6 KILO', category: 'Derivados de Leite', price: 99, image: 'https://www.marquesvendaspmg.shop/images/doce-de-leite-forneavel-camponesa-46-kg-cx-4-bd.webp', gtin: '7896259426363' },
  { id: 3231, name: 'EMMENTAL FATIADO PROCESSADO 184 FATIAS SCHREIBER 2,27 KILO', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/emmental-fatiado-processado-184-fatias-schreiber-227-kg-cx-8-pct.webp', gtin: '7898258813069' },
  { id: 3232, name: 'LEITE CONDENSADO INTEGRAL CAMPONESA 5 KILO', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/leite-condensado-integral-camponesa-5-kg-cx-2-bag.webp', gtin: '7896259417408' },
  { id: 3233, name: 'LEITE EM PÓ INTEGRAL LA SERENISSIMA 1 KILO', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/leite-em-po-integral-la-serenissima-1-kg-fdo-10-pct.webp', gtin: '7896048705693' },
  { id: 3234, name: 'LENTILHA PQ 500 G', category: 'Derivados de Vegetal', price: 9.61, image: 'https://www.marquesvendaspmg.shop/images/lentilha-pq-500-g-fdo-12-pct.webp', gtin: '7896635501158' },
  { id: 3235, name: 'LOMBO CANADENSE FATIADO JCW 500 G', category: 'Derivados de Suíno', price: 16.39, image: 'https://www.marquesvendaspmg.shop/images/lombo-canadense-fatiado-jcw-500-g-cx-20-pct.webp', gtin: '7898239601234' },
  { id: 3236, name: 'MACARRÃO FETTUCCINE GRANO DURO BARILLA 500 G', category: 'Farináceos', price: 14.20, image: 'https://www.marquesvendaspmg.shop/images/macarrao-fettuccine-grano-duro-barilla-500-g-cx-24-un.webp', gtin: '8076809585149' },
  { id: 3237, name: 'MOLHO DE PIMENTA CREMOSO DEFUMADO CHIPOTLE MENDEZ 215 ML (CX 12 FR)', category: 'Conservas/Enlatados', price: 208.61, image: 'https://www.marquesvendaspmg.shop/images/molho-de-pimenta-cremoso-defumado-chipotle-mendez-215-ml-cx-12-fr.webp', gtin: '7898943849267' },
  { id: 3238, name: 'MOLHO DE PIMENTA CREMOSO SUAVE MENDEZ 215 ML (CX 12 FR)', category: 'Conservas/Enlatados', price: 208.61, image: 'https://www.marquesvendaspmg.shop/images/molho-de-pimenta-cremoso-suave-mendez-215-ml-cx-12-fr.webp', gtin: '7898943849250' },
  { id: 3239, name: 'MOLHO DE PIMENTA CREMOSO TRADICIONAL MENDEZ 215 ML (CX 12 FR)', category: 'Conservas/Enlatados', price: 208.61, image: 'https://www.marquesvendaspmg.shop/images/molho-de-pimenta-cremoso-tradicional-mendez-215-ml-cx-12-fr.webp', gtin: '7898943849243' },
  { id: 3240, name: 'MOLHO DE PIMENTA VERMELHA 1983 MENDEZ 150 ML (CX 24 FR)', category: 'Conservas/Enlatados', price: 81.55, image: 'https://www.marquesvendaspmg.shop/images/molho-de-pimenta-vermelha-1983-mendez-150-ml-cx-24-fr.webp', gtin: '7898943849601' },
  { id: 3241, name: 'MUÇARELA LIZ 4 KG', category: 'Derivados de Leite', price: 29.73, image: 'https://www.marquesvendaspmg.shop/images/mucarela-liz-4-kg-cx-6-pc.webp', gtin: '7898221100219' },
  { id: 3242, name: 'POLPA DE ABACAXI COM HORTELÃ CONGELADA CANAÃ 102 G (CX 50 UN)', category: 'Doces/Frutas', price: 72.04, image: 'https://www.marquesvendaspmg.shop/images/polpa-de-abacaxi-com-hortela-congelada-canaa-102-g-cx-50-un.webp', gtin: '7898130772255' },
  { id: 3243, name: 'POLPA DE ABACAXI CONGELADA CANAÃ 102 G (CX 50 UN)', category: 'Doces/Frutas', price: 68.88, image: 'https://www.marquesvendaspmg.shop/images/polpa-de-abacaxi-congelada-canaa-102-g-cx-50-un.webp', gtin: '7898130772019' },
  { id: 3244, name: 'POLPA DE ACEROLA CONGELADA CANAÃ 102 G (CX 50 UN)', category: 'Doces/Frutas', price: 72.04, image: 'https://www.marquesvendaspmg.shop/images/polpa-de-acerola-congelada-canaa-102-g-cx-50-un.webp', gtin: '7898130772026' },
  { id: 3245, name: 'POLPA DE MANGA CONGELADA CANAÃ 102 G (CX 50 UN)', category: 'Doces/Frutas', price: 61.06, image: 'https://www.marquesvendaspmg.shop/images/polpa-de-manga-congelada-canaa-102-g-cx-50-un.webp', gtin: '7898130772071' },
  { id: 3246, name: 'POLPA DE MARACUJÁ CONGELADA CANAÃ 102 G (CX 50 UN)', category: 'Doces/Frutas', price: 120.76, image: 'https://www.marquesvendaspmg.shop/images/polpa-de-maracuja-congelada-canaa-102-g-cx-50-un.webp', gtin: '7898130772095' },
  { id: 3247, name: 'POLPA DE MORANGO CONGELADA CANAÃ 102 G (CX 50 UN)', category: 'Doces/Frutas', price: 120.76, image: 'https://www.marquesvendaspmg.shop/images/polpa-de-morango-congelada-canaa-102-g-cx-50-un.webp', gtin: '7898130772101' },
  { id: 3248, name: 'PRESUNTO FATIADO JCW 1,7 KILO', category: 'Derivados de Suíno', price: 41.91, image: 'https://www.marquesvendaspmg.shop/images/presunto-fatiado-jcw-17-kg-cx-4-pct.webp', gtin: '7898239600770' },
  { id: 3249, name: 'PROVOLONE FATIADO PROCESSADO 184 FATIAS SCHREIBER 2,27 KILO', category: 'Derivados de Leite', price: 0, image: 'https://www.marquesvendaspmg.shop/images/provolone-fatiado-processado-184-fatias-schreiber-227-kg-cx-8-pct.webp', gtin: '7898258813076' },
  { id: 3250, name: 'TENDER SEM OSSO DEFUMADO FRIMESA 0.900 KG (900 GRAMAS)', category: 'Derivados de Suíno', price: 61.43, image: 'https://www.marquesvendaspmg.shop/images/tender-sem-osso-defumado-frimesa-850-g-cx-11-pct.webp', gtin: '7896275940720' },
  { id: 3251, name: 'ANÉIS DE CEBOLA CONGELADOS PRÉ FRITOS EMPANADOS PRÉ FORMADOS BEM BRASIL 400 G (CX 20 PCT)', category: 'Derivados de Vegetal', price: 184.32, image: 'https://www.marquesvendaspmg.shop/images/aneis-de-cebola-congelados-pre-fritos-empanados-pre-formados-bem-brasil-400-g-cx-20-pct.webp', gtin: '7898921567688' },
  { id: 3252, name: 'AZEITONA PRETA SEM CAROÇO TOZZI BD 1,8 KILO', category: 'Derivados de Vegetal', price: 66.10, image: 'https://www.marquesvendaspmg.shop/images/azeitona-preta-sem-caroco-tozzi-bd-18-kg.png', gtin: '7898598811749' },
  { id: 3253, name: 'BARRIGA SUÍNA CONGELADA IMPERATRIZ 5.1 KG', category: 'Derivados de Suíno', price: 14.66, image: 'https://www.marquesvendaspmg.shop/images/barriga-suina-congelada-imperatriz-5-kg-cx-22-kg.webp' },
  { id: 3256, name: 'CHOCOLATE FORNEÁVEL AO LEITE CONFEITOSA 1,005 KILO', category: 'Doces/Frutas', price: 26.18, image: 'https://www.marquesvendaspmg.shop/images/chocolate-forneavel-ao-leite-confeitosa-1005-kg-cx-8-bis.webp', gtin: '7896463406779' },
  { id: 3257, name: 'CHOCOLATE FORNEÁVEL BRANCO CONFEITOSA 1,005 KILO', category: 'Doces/Frutas', price: 21.32, image: 'https://www.marquesvendaspmg.shop/images/chocolate-forneavel-branco-confeitosa-1005-kg-cx-8-bis.webp', gtin: '7896463406786' },
  { id: 3259, name: 'CREME DE LEITE GRANDE FOOD SERVICE LÍDER 1,030 KILO (CX 12 UN)', category: 'Derivados de Leite', price: 191.88, image: 'https://www.marquesvendaspmg.shop/images/creme-de-leite-grande-food-service-lider-1030-kg-cx-12-un.webp', gtin: '7896569405508' },
  { id: 3260, name: 'CUPIM BOVINO RESFRIADO "TIPO A" GRILL FRIGOESTRELA 4.1 KG', category: 'Derivados de Bovino', price: 42.68, image: 'https://www.marquesvendaspmg.shop/images/cupim-bovino-resfriado-tipo-a-grill-frigoestrela-4-kg-cx-20-kg.webp' },
  { id: 3261, name: 'FILÉ DE COXAS E SOBRECOXAS DE FRANGO CONGELADO LAR (CX 20 KILO)', category: 'Derivados de Ave', price: 238.62, image: 'https://www.marquesvendaspmg.shop/images/file-de-coxas-e-sobrecoxas-de-frango-congelado-lar-cx-20-kg.webp', gtin: '7896419721536' },
  { id: 3262, name: 'GENGIBRE EM CONSERVA TRADICIONAL OSARA 1,01 KILO', category: 'Orientais', price: 19.98, image: 'https://www.marquesvendaspmg.shop/images/gengibre-em-conserva-tradicional-osara-101-kg-cx-10-pct.webp', gtin: '7898971519057' },
  { id: 3263, name: 'KIBE DE CARNE BOVINA CONGELADO CONDESSA 1 KILO', category: 'Derivados de Bovino', price: 19.30, image: 'https://www.marquesvendaspmg.shop/images/kibe-de-carne-bovina-congelado-condessa-1-kg-cx-10-pct.webp', gtin: '7898955583524' },
  { id: 3264, name: 'LEITE CONDENSADO "SEMIDESNATADO" ITALAC 395 G (CX 27 UN)', category: 'Derivados de Leite', price: 202.18, image: 'https://www.marquesvendaspmg.shop/images/leite-condensado-semidesnatado-italac-395-g-cx-27-un.webp', gtin: '7898080640413' },
  { id: 3265, name: 'LEITE DESNATADO JUSSARA 1 L (CX 12 UN)', category: 'Derivados de Leite', price: 65.51, image: 'https://www.marquesvendaspmg.shop/images/leite-desnatado-jussara-1-l-cx-12-un.webp', gtin: '7896283800818' },
  { id: 3266, name: 'LEITE SEMIDESNATADO JUSSARA 1 L (CX 12 UN)', category: 'Derivados de Leite', price: 65.51, image: 'https://www.marquesvendaspmg.shop/images/leite-semidesnatado-jussara-1-l-cx-12-un.webp', gtin: '7896283800825' },
  { id: 3267, name: 'MANTEIGA GRANDE COM SAL TIROLEZ 500 G', category: 'Derivados de Leite', price: 30.15, image: 'https://www.marquesvendaspmg.shop/images/manteiga-grande-com-sal-tirolez-500-g-cx-12-un.webp', gtin: '7896030519642' },
  { id: 3268, name: 'VINHO ARGENTINO BRANCO SECO FINO RIESLING FINCA TERRANOSTRA 750 ML (CX 12 UN)', category: 'Bebidas', price: 302.89, image: 'https://www.marquesvendaspmg.shop/images/vinho-argentino-branco-seco-fino-riesling-finca-terranostra-750-ml-cx-12-un.webp', gtin: '7898907346191' },
  { id: 3269, name: 'VINHO CHILENO TINTO SECO FINO CABERNET SAUVIGNON RESERVADO FINCA PREMIADA DE LOS ANDES 750 ML (CX 12 UN)', category: 'Bebidas', price: 322.58, image: 'https://www.marquesvendaspmg.shop/images/vinho-chileno-tinto-seco-fino-cabernet-sauvignon-reservado-finca-premiada-de-los-andes-750-ml-cx-12-un.webp', gtin: '7898949172055' },
  { id: 3270, name: 'VINHO CHILENO TINTO SECO FINO CABERNET SAUVIGNON VIÑAS DEL MAR 750 ML (CX 12 UN)', category: 'Bebidas', price: 322.58, image: 'https://www.marquesvendaspmg.shop/images/vinho-chileno-tinto-seco-fino-cabernet-sauvignon-vinas-del-mar-750-ml-cx-12-un.webp', gtin: '7809503500528' },
  { id: 3271, name: 'ASAS DE FRANGO CONGELADAS JAGUÁ (CX 20 KILO)', category: 'Derivados de Ave', price: 280.93, image: 'https://www.marquesvendaspmg.shop/images/asas-de-frango-congeladas-jagua-cx-20-kg.webp', gtin: '7908642804808' },
  { id: 3272, name: 'BATATA CONGELADA PRÉ FRITA COM CASCA RÚSTICA COATED MCCAIN 2,5 KILO (CX 6 PCT)', category: 'Derivados de Vegetal', price: 239.30, image: 'https://www.marquesvendaspmg.shop/images/batata-congelada-pre-frita-com-casca-rustica-coated-mccain-25-kg-cx-6-pct.webp', gtin: '7896105801009' },
  { id: 3273, name: 'BATATA PALITO CONGELADA PRÉ FRITA 9 MM CORTE TRADICIONAL MCCAIN 2,5 KILO (CX 6 PCT)', category: 'Derivados de Vegetal', price: 222.63, image: 'https://www.marquesvendaspmg.shop/images/batata-palito-congelada-pre-frita-9-mm-corte-tradicional-mccain-25-kg-cx-6-pct.webp', gtin: '6947043003138' },
  { id: 3274, name: 'CEBOLA CARAMELIZADA LIAM 1,01 KILO', category: 'Derivados de Vegetal', price: 37.31, image: 'https://www.marquesvendaspmg.shop/images/cebola-caramelizada-liam-101-kg-cx-6-bd.webp', gtin: '7898710640226' },
  { id: 3275, name: 'CHÁ MATTE LEÃO SOLÚVEL PRETO COM PÊSSEGO 1 KILO', category: 'Bebidas', price: 34.38, image: 'https://www.marquesvendaspmg.shop/images/cha-matte-leao-soluvel-preto-com-pessego-1-kg-cx-10-un.webp', gtin: '7891098042477' },
  { id: 3278, name: 'COSTELA BOVINA CONGELADA EM TIRAS COM OSSO BOI BRASIL 2 KG', category: 'Derivados de Bovino', price: 27.06, image: 'https://www.marquesvendaspmg.shop/images/costela-bovina-congelada-em-tiras-com-osso-boi-brasil-2-kg-cx-26-kg.webp' },
  { id: 3281, name: 'FILEZINHO SASSAMI DE FRANGO CONGELADO JAGUÁ 1 KILO (CX 20 PCT)', category: 'Derivados de Ave', price: 322.26, image: 'https://www.marquesvendaspmg.shop/images/filezinho-sassami-de-frango-congelado-jagua-1-kg-cx-20-pct.webp', gtin: '7908642802798' },
  { id: 3282, name: 'KANI KAMA CONGELADO DALIAN 250 G', category: 'Orientais', price: 7.47, image: 'https://www.marquesvendaspmg.shop/images/kani-kama-congelado-dalian-250-g-cx-40-pct.webp', gtin: '6973132651003' },
  { id: 3283, name: 'LEITE CONDENSADO PEQUENO INTEGRAL MOÇA NESTLÉ 395 G', category: 'Derivados de Leite', price: 10.59, image: 'https://www.marquesvendaspmg.shop/images/leite-condensado-pequeno-integral-moca-nestle-395-g-cx-48-lt.webp', gtin: '7891000366059' },
  { id: 3284, name: 'MANDIOCA CONGELADA E COZIDA TOLETE CONCEIÇÃO 1,005 KILO (CX 15 PCT)', category: 'Derivados de Vegetal', price: 223.06, image: 'https://www.marquesvendaspmg.shop/images/mandioca-congelada-e-cozida-tolete-conceicao-1005-kg-cx-15-pct.webp', gtin: '7898728620005' },
  { id: 3285, name: 'PÃO DE HAMBÚRGUER CONGELADO BRIOCHE AL FORNO 390 G (CX 8 PCTS)', category: 'Farináceos', price: 0, image: 'https://www.marquesvendaspmg.shop/images/pao-de-hamburguer-congelado-brioche-al-forno-390-g-cx-8-pcts.webp', gtin: '7898977371017' },
  { id: 3286, name: 'PÃO DE HAMBÚRGUER CONGELADO GERGELIM AL FORNO 300 G (CX 10 PCTS)', category: 'Farináceos', price: 97.36, image: 'https://www.marquesvendaspmg.shop/images/pao-de-hamburguer-congelado-gergelim-al-forno-300-g-cx-10-pcts.webp', gtin: '7898977371031' },
  { id: 3287, name: 'PÃO DE HAMBÚRGUER CONGELADO TRADICIONAL AL FORNO 300 G (CX 10 PCTS)', category: 'Farináceos', price: 92.13, image: 'https://www.marquesvendaspmg.shop/images/pao-de-hamburguer-congelado-tradicional-al-forno-300-g-cx-10-pcts.webp', gtin: '7898977371024' },
  { id: 3288, name: 'PRESUNTO FATIADO PAMPLONA 1 KILO', category: 'Derivados de Suíno', price: 38.21, image: 'https://www.marquesvendaspmg.shop/images/presunto-fatiado-pamplona-1-kg-cx-8-pct.webp', gtin: '7896716311034' },
  { id: 3289, name: 'ALGA MARINHA YAKI SUSHI NORI GOLD GOURMET TAICHI 140 G', category: 'Orientais', price: 33.31, image: 'https://www.marquesvendaspmg.shop/images/alga-marinha-yaki-sushi-nori-gold-gourmet-taichi-140-g-cx-100-pct.webp' },
  { id: 3290, name: 'CALABRESA PEQUENA AURORA 2,5 KILO', category: 'Derivados de Suíno', price: 48.76, image: 'https://www.marquesvendaspmg.shop/images/calabresa-pequena-aurora-25-kg-cx-4-pct.webp', gtin: '7891164005764' },
  { id: 3292, name: 'CONTRA FILÉ BOVINO RESFRIADO SEM NOIX MATABOI 6.1 KG', category: 'Derivados de Bovino', price: 62.61, image: 'https://www.marquesvendaspmg.shop/images/contra-file-bovino-resfriado-sem-noix-mataboi-6-kg-cx-24-kg.webp', gtin: '7898053721606' },
  { id: 3293, name: 'CONTRA FILÉ BOVINO RESFRIADO SEM NOIX PORCIONADO JORDANÉSIA 1.1 KG', category: 'Derivados de Bovino', price: 65.19, image: 'https://www.marquesvendaspmg.shop/images/contra-file-bovino-resfriado-sem-noix-porcionado-jordanesia-1-kg-cx-12-kg.webp' },
  { id: 3295, name: 'GELÉIA DE ABACAXI PRUST 1,2 KILO', category: 'Doces/Frutas', price: 38.02, image: 'https://www.marquesvendaspmg.shop/images/geleia-de-abacaxi-prust-12-kg-cx-4-bd.webp', gtin: '7898960075687' },
  { id: 3296, name: 'GELÉIA DE FRUTAS VERMELHAS PRUST 1,2 KILO', category: 'Doces/Frutas', price: 38.02, image: 'https://www.marquesvendaspmg.shop/images/geleia-de-frutas-vermelhas-prust-12-kg-cx-4-bd.webp', gtin: '7898960075717' },
  { id: 3297, name: 'GELÉIA DE MORANGO PRUST 1,2 KILO', category: 'Doces/Frutas', price: 38.02, image: 'https://www.marquesvendaspmg.shop/images/geleia-de-morango-prust-12-kg-cx-4-bd.webp', gtin: '7898960075694' },
  { id: 3298, name: 'GELÉIA DE UVA PRUST 1,2 KILO', category: 'Doces/Frutas', price: 38.02, image: 'https://www.marquesvendaspmg.shop/images/geleia-de-uva-prust-12-kg-cx-4-bd.webp', gtin: '7898960075700' },
  { id: 3299, name: 'LEITE EM PÓ INTEGRAL INSTANTÂNEO PIRACANJUBA 400 G', category: 'Derivados de Leite', price: 19.49, image: 'https://www.marquesvendaspmg.shop/images/leite-em-po-integral-instantaneo-piracanjuba-400-g-cx-25-pct.webp', gtin: '7898215152439' },
  { id: 3303, name: 'QUEIJO BRIE FORMA VIGOR 1 KILO', category: 'Derivados de Leite', price: 111.71, image: 'https://www.marquesvendaspmg.shop/images/queijo-brie-forma-vigor-1-kg-cx-2-pc.webp', gtin: '7891999000484' },
  { id: 3304, name: 'ALCATRA COM MAMINHA BOVINA RESFRIADA BOA CARNE 5 KG', category: 'Derivados de Bovino', price: 58.43, image: 'https://www.marquesvendaspmg.shop/images/alcatra-com-maminha-bovina-resfriada-boa-carne-5-kg-cx-26-kg.webp' },
  { id: 3305, name: 'CHOCOLATE COBERTURA PEDAÇOS AO LEITE GENUINE 2,05 KILO', category: 'Doces/Frutas', price: 52.49, image: 'https://www.marquesvendaspmg.shop/images/chocolate-cobertura-pedacos-ao-leite-genuine-205-kg-cx-5-pct.webp', gtin: '7896036001813' },
  { id: 3306, name: 'CONTRA FILÉ BOVINO RESFRIADO COM NOIX FRIBEV 4 KG', category: 'Derivados de Bovino', price: 64.45, image: 'https://www.marquesvendaspmg.shop/images/contra-file-bovino-resfriado-com-noix-fribev-4-kg-cx-25-kg.webp' },
  { id: 3307, name: 'CORAÇÃO DE FRANGO CONGELADO SEARA 1 KILO (CX 12 BDJ)', category: 'Derivados de Ave', price: 575, image: 'https://www.marquesvendaspmg.shop/images/coracao-de-frango-congelado-seara-1-kg-cx-12-bdj.webp', gtin: '7894904015429' },
  { id: 3308, name: 'COSTELA SUÍNA CONGELADA COM OSSO LAR 3 KG', category: 'Derivados de Suíno', price: 19.99, image: 'https://www.marquesvendaspmg.shop/images/costela-suina-congelada-com-osso-lar-3-kg-cx-19-kg.webp', gtin: '7896419731269' },
  { id: 3309, name: 'CREME DE LEITE LEVE 17% DE GORDURA HÉRCULES 200 G (CX 27 UN)', category: 'Derivados de Leite', price: 92.99, image: 'https://www.marquesvendaspmg.shop/images/creme-de-leite-leve-17-de-gordura-hercules-200-g-cx-27-un.webp' },
  { id: 3310, name: 'FEIJÃO FRADINHO PEQUENO TIPO 1 FOOD SERVICE CAMIL 500 G (FDO 12 PCT)', category: 'Derivados de Vegetal', price: 48.44, image: 'https://www.marquesvendaspmg.shop/images/feijao-fradinho-pequeno-tipo-1-food-service-camil-500-g-fdo-12-pct.webp', gtin: '7896006749295' },
  { id: 3311, name: 'FRALDA BOVINA RESFRIADA GRILL FRIGOESTRELA 2 KG', category: 'Derivados de Bovino', price: 64.82, image: 'https://www.marquesvendaspmg.shop/images/fralda-bovina-resfriada-grill-frigoestrela-2-kg-cx-19-kg.webp', gtin: '7892970030421' },
  { id: 3312, name: 'LEITE CONDENSADO BAG MÉDIO INTEGRAL MOÇA NESTLÉ 2,37 KILO', category: 'Derivados de Leite', price: 57.33, image: 'https://www.marquesvendaspmg.shop/images/leite-condensado-bag-medio-integral-moca-nestle-237-kg-cx-5-bag.webp', gtin: '7891000418642' },
  { id: 3313, name: 'LEITE CONDENSADO BAG PEQUENO INTEGRAL MOÇA NESTLÉ 1,18 KILO', category: 'Derivados de Leite', price: 28.48, image: 'https://www.marquesvendaspmg.shop/images/leite-condensado-bag-pequeno-integral-moca-nestle-118-kg-cx-8-bag.webp', gtin: '7891000420850' },
  { id: 3314, name: 'LEITE INTEGRAL HÉRCULES 1 L (CX 12 UN)', category: 'Derivados de Leite', price: 65, image: 'https://www.marquesvendaspmg.shop/images/leite-integral-hercules-1-l-cx-12-un.webp' },
  { id: 3315, name: 'LOMBO COPA SOBREPALETA SUÍNA SEM OSSO CONGELADA CATABY 3 KG', category: 'Derivados de Suíno', price: 19.85, image: 'https://www.marquesvendaspmg.shop/images/lombo-copa-sobrepaleta-suina-sem-osso-congelada-cataby-3-kg-cx-14-kg.webp' },
  { id: 3317, name: 'PARMA PRESUNTO CRU DESOSSADO SERRANO ESPANHOL HACIENDAS 6 KG', category: 'Derivados de Suíno', price: 132.38, image: 'https://www.marquesvendaspmg.shop/images/parma-presunto-cru-desossado-serrano-espanhol-haciendas-pc-6-kg.webp', gtin: '8412954020232' },
  { id: 3318, name: 'PERNIL SUÍNO CONGELADO SEM OSSO E SEM COURO PALMALI 10 KG', category: 'Derivados de Suíno', price: 17.06, image: 'https://www.marquesvendaspmg.shop/images/pernil-suino-congelado-sem-osso-e-sem-couro-palmali-10-kg-cx-23-kg.webp' },
  { id: 3312, name: 'LEITE CONDENSADO BAG MÉDIO INTEGRAL MOÇA NESTLÉ 2,37 KILO', category: '⏳ Ofertas da Semana 🚨', price: 57.33, image: 'https://www.marquesvendaspmg.shop/images/leite-condensado-bag-medio-integral-moca-nestle-237-kg-cx-5-bag.webp', gtin: '7891000418642' },
  { id: 3313, name: 'LEITE CONDENSADO BAG PEQUENO INTEGRAL MOÇA NESTLÉ 1,18 KILO', category: '⏳ Ofertas da Semana 🚨', price: 28.48, image: 'https://www.marquesvendaspmg.shop/images/leite-condensado-bag-pequeno-integral-moca-nestle-118-kg-cx-8-bag.webp', gtin: '7891000420850' },
  { id: 3309, name: 'CREME DE LEITE LEVE 17% DE GORDURA HÉRCULES 200 G (CX 27 UN)', category: '⏳ Ofertas da Semana 🚨', price: 92.99, image: 'https://www.marquesvendaspmg.shop/images/creme-de-leite-leve-17-de-gordura-hercules-200-g-cx-27-un.webp' },
  { id: 3307, name: 'CORAÇÃO DE FRANGO CONGELADO SEARA 1 KILO (CX 12 BDJ)', category: '⏳ Ofertas da Semana 🚨', price: 575.00, image: 'https://www.marquesvendaspmg.shop/images/coracao-de-frango-congelado-seara-1-kg-cx-12-bdj.webp', gtin: '7894904015429' },
  { id: 3156, name: 'PEITO DE FRANGO CONGELADO COM OSSO CONFINA (CX 18 KILO)', category: '⏳ Ofertas da Semana 🚨', price: 199.88, image: 'https://www.marquesvendaspmg.shop/images/peito-de-frango-congelado-com-osso-confina-cx-18-kg.webp', gtin: '7898272610705' },
  { id: 105, name: 'CERVEJA HEINEKEN PURE MALT LAGER LONG NECK 330 ML (PCT 24 UN)', category: '⏳ Ofertas da Semana 🚨', price: 175.00, image: 'https://www.marquesvendaspmg.shop/images/cerveja-heineken-pure-malt-lager-long-neck-330-ml-pct-24-un-pmg-atacadista.jpg', gtin: '7896045505371' },
  { id: 107, name: 'CERVEJA HEINEKEN ZERO ÁLCOOL 0.0 PURE MALT LAGER LONG NECK 330 ML (PCT 24 UN)', category: '⏳ Ofertas da Semana 🚨', price: 184.00, image: 'https://www.marquesvendaspmg.shop/images/cerveja-heineken-zero-alcool-00-pure-malt-lager-long-neck-330-ml-pct-24-un-pmg-atacadista.jpg', gtin: '7896045506057' },
  { id: 100, name: 'CERVEJA BUDWEISER LONG NECK 330 ML (PCT 24 UN)', category: '⏳ Ofertas da Semana 🚨', price: 148.99, image: 'https://www.marquesvendaspmg.shop/images/cerveja-budweiser-long-neck-330-ml-pct-24-un-pmg-atacadista.jpg', gtin: '7891991014779' },
  { id: 101, name: 'CERVEJA CORONA LONG NECK 330 ML (CX 24 UN)', category: '⏳ Ofertas da Semana 🚨', price: 198.55, image: 'https://www.marquesvendaspmg.shop/images/cerveja-corona-long-neck-330-ml-cx-24-un-pmg-atacadista.jpg', gtin: '7891149108718' },
  { id: 123, name: 'CERVEJA STELLA ARTOIS LONG NECK 330 ML (PCT 24 UN)', category: '⏳ Ofertas da Semana 🚨', price: 174.60, image: 'https://www.marquesvendaspmg.shop/images/cerveja-stella-artois-long-neck-330-ml-pct-24-un-pmg-atacadista.jpg', gtin: '7891991015462' },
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

// Hook personalizado para detectar tamanho da tela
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

// Componente de Notificação Toast
const ToastNotification = ({ id, icon, title, message, highlight, whatsapp, onClose }) => {
  return (
    <div id={id} className="promo-toast">
      <div className="icon">{icon}</div>
      <div className="content">
        <button className="close-btn" onClick={onClose}>×</button>
        <h4>{title}</h4>
        <p>
          {message}
          {highlight && <span className="highlight"> {highlight}</span>}
        </p>
        {whatsapp && (
          <a href="https://wa.me/5511913572902" className="whatsapp-btn" target="_blank" rel="noopener noreferrer">
            CHAMAR NO WHATSAPP
          </a>
        )}
      </div>
    </div>
  );
};

const ProductsPage = () => {
  const router = useRouter();
  const { width: windowWidth } = useWindowSize();
  const [selectedCategory, setSelectedCategory] = useState(categories[0]);
  const [searchTerm, setSearchTerm] = useState('');
  const { dadosValidade, loading: loadingValidade } = useProdutoValidade();
  
  // ========== CORREÇÃO DO CARRINHO ========== //
  const [cart, setCart] = useState([]);
  const [total, setTotal] = useState(0);
  
  // ========== NOVO: Estado para contar pedidos do usuário ========== //
  const [pedidosCount, setPedidosCount] = useState(0);
  // ========== MAPA DE PRODUTOS (ID SITE -> ID PMG) ========== //
  const [productMap, setProductMap] = useState({});
  const [loadingMap, setLoadingMap] = useState(true);
  
  // Carrega o carrinho do localStorage quando a página monta
  useEffect(() => {
    const loadCartFromStorage = () => {
      try {
        const savedCart = localStorage.getItem('cart_data');
        if (savedCart) {
          const parsedCart = JSON.parse(savedCart);
          setCart(parsedCart);
          setTotal(parsedCart.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0));
        }
      } catch (error) {
        console.error('Erro ao carregar carrinho do localStorage:', error);
      }
    };

    loadCartFromStorage();
  }, []); // Executa apenas uma vez quando o componente monta
  // ========== FIM DA CORREÇÃO ========== //
  
    // ========== FUNÇÃO PARA NORMALIZAR TEXTO (busca à prova de acento) ==========
  const normalizar = (texto) => {
    return (texto || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')        // remove acentos
      .replace(/[^a-z0-9\s]/g, ' ')           // troca pontuação por espaço (opcional, Nível 2)
      .replace(/\s+/g, ' ')                   // normaliza espaços
      .trim();
  };
  
// ========== FUNÇÃO PARA CARREGAR DADOS DO USUÁRIO ========== //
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
    
    // ✅ ATUALIZA O user.user_metadata (opcional, mas bom para consistência)
    const { data: { user: updatedUser } } = await supabase.auth.getUser();
    if (updatedUser) {
      setUser(updatedUser);
    }
    
    setMensagemAccount({ texto: '✅ Nome atualizado com sucesso!', tipo: 'sucesso' });
    setTimeout(() => setMensagemAccount({ texto: '', tipo: '' }), 3000);
    
  } catch (error) {
    console.error('Erro ao salvar nome:', error);
    setMensagemAccount({ texto: '❌ Erro ao salvar nome', tipo: 'erro' });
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
  
  // ========== NOVO: Carregar quantidade de pedidos do usuário ========== //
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
  // ========== FIM DO CONTADOR DE PEDIDOS ========== //
  
// ==============================================
// 🛡️ VERIFICAÇÃO DE BLOQUEIO (VERSAO BLINDADA)
// ==============================================
const verificarUsuarioBloqueado = async ({ email, cpfCnpj, phone, ip }) => {
  try {
    const emailNorm = (email || '').trim().toLowerCase();
    const cpfNorm   = (cpfCnpj || '').replace(/\D/g, '');
    const phoneNorm = (phone || '').replace(/\D/g, '');
    const ipNorm    = (ip || '').trim();

    // Se nada foi informado, não bloqueia
    if (!emailNorm && !cpfNorm && !phoneNorm && !ipNorm) {
      return null;
    }

    // Faz 4 queries separadas em paralelo (mais confiável que .or())
    const queries = [];

    if (emailNorm) {
      queries.push(
        supabase
          .from('blocked_users')
          .select('reason')
          .eq('email', emailNorm)
          .limit(1)
          .maybeSingle()
      );
    }

    if (cpfNorm) {
      queries.push(
        supabase
          .from('blocked_users')
          .select('reason')
          .eq('cpf_cnpj', cpfNorm)
          .limit(1)
          .maybeSingle()
      );
    }

    if (phoneNorm) {
      queries.push(
        supabase
          .from('blocked_users')
          .select('reason')
          .eq('phone', phoneNorm)
          .limit(1)
          .maybeSingle()
      );
    }

    if (ipNorm) {
      queries.push(
        supabase
          .from('blocked_users')
          .select('reason')
          .eq('ip', ipNorm)
          .limit(1)
          .maybeSingle()
      );
    }

    const resultados = await Promise.all(queries);

    // Se QUALQUER uma achou → bloqueado
    for (const { data, error } of resultados) {
      if (error) {
        console.error('Erro em uma das consultas de bloqueio:', error);
        continue; // não para, tenta as outras
      }
      if (data) {
        return data.reason || 'Comportamento suspeito detectado';
      }
    }

    return null; // passou em todas → liberado

  } catch (err) {
    console.error('Erro inesperado na verificação de bloqueio:', err);
    return null;
  }
};
  
// ========== DETECTAR SE ESTÁ RODANDO DENTRO DO APP ==========
const isRunningInApp = () => {
  if (typeof window === 'undefined') return false;
  
  const ua = navigator.userAgent.toLowerCase();
  const platform = (navigator.platform || '').toLowerCase();
  
  // ========== 1. APPLE (iPhone / iPad / Mac) ==========
  const isIPhone = /iphone|ipod/.test(ua);
  const isIPad = /ipad/.test(ua) || (platform === 'macintel' && navigator.maxTouchPoints > 1);
  const isMac = /macintosh|mac os x/.test(ua) && !isIPad;
  
  // Bloqueia QUALQUER dispositivo Apple (Safari, Chrome iOS, Firefox iOS, Edge iOS, Mac)
  if (isIPhone || isIPad || isMac) return true;
  
  // ========== 2. ANDROID WEBVIEW ==========
  const isAndroidWebView = 
    ua.includes('wv') || 
    ua.includes('androidwebview') ||
    (ua.includes('android') && !ua.includes('chrome'));
  
  // ========== 3. PWA (instalado) ==========
  const isPWA = 
    window.matchMedia('(display-mode: standalone)').matches || 
    window.navigator.standalone === true;
  
  // ========== 4. REDES SOCIAIS (WebView interno) ==========
  const isWhatsApp = ua.includes('whatsapp');
  const isInstagram = ua.includes('instagram');
  const isFacebook = ua.includes('fb') || ua.includes('facebook');
  
  // ========== 5. RESULTADO ==========
  return (
    isAndroidWebView || 
    isPWA || 
    isWhatsApp || 
    isInstagram || 
    isFacebook
  );
};
  
  const [user, setUser] = useState(null);
  const [userName, setUserName] = useState('');
  const [userAvatar, setUserAvatar] = useState('');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authType, setAuthType] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [cpfCnpj, setCpfCnpj] = useState('');
  const [authError, setAuthError] = useState('');
  const [pageBlocked, setPageBlocked] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);
  const [expandedDescriptions, setExpandedDescriptions] = useState({});
  const [showFreteToast, setShowFreteToast] = useState(false);
  const [showWhatsappToast, setShowWhatsappToast] = useState(false);
  const citiesButtonRef = useRef(null);
  const [showWithdrawalModal, setShowWithdrawalModal] = useState(false);
  const [showGoogleLogin, setShowGoogleLogin] = useState(true);
  const [tempoRestante, setTempoRestante] = useState('--:--:--');
  const [ofertaAtiva, setOfertaAtiva] = useState(OFERTA_RELAMPAGO.ativa);
  const [contaBloqueada, setContaBloqueada] = useState(false);
  const [itemAdicionado, setItemAdicionado] = useState(null);
  const [showConfirmarExclusao, setShowConfirmarExclusao] = useState(false);
  const [digitouConfirmacao, setDigitouConfirmacao] = useState('');
  const [excluindoConta, setExcluindoConta] = useState(false);
  const [erroExclusao, setErroExclusao] = useState('');
  const { temEstoque, getQuantidade, loading: loadingEstoque } = useEstoque();

  useTrackUser(); // ← ADICIONE ESTA LINHA

// ========== ESTADOS PARA EDIÇÃO DE TELEFONE E CPF ========== //
const [editandoTelefone, setEditandoTelefone] = useState(false);
const [novoTelefone, setNovoTelefone] = useState('');
const [editandoCpfCnpj, setEditandoCpfCnpj] = useState(false);
const [novoCpfCnpj, setNovoCpfCnpj] = useState('');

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

// ========== ESTADOS DO MODAL MINHA CONTA ========== //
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

// ========== ESTADOS DO SUBMENU ÁREA DO CLIENTE ========== //
const [showClientMenu, setShowClientMenu] = useState(false);
const [showFavoritosModal, setShowFavoritosModal] = useState(false);
const [showHistoricoModal, setShowHistoricoModal] = useState(false);
const [favoritos, setFavoritos] = useState([]);
const [historicoPrecos, setHistoricoPrecos] = useState([]);

// ========== ESTADOS PARA SENHA ========== //
const [senhaAtual, setSenhaAtual] = useState('');
const [novaSenha, setNovaSenha] = useState('');
const [confirmarSenha, setConfirmarSenha] = useState('');
const [mostrarAlterarSenha, setMostrarAlterarSenha] = useState(false);
const [usuarioTemSenha, setUsuarioTemSenha] = useState(false); // true = login normal, false = Google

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

  const productsPerPage = windowWidth > 768 ? 20 : 10;
  const bannerIntervalRef = useRef(null);
  const toastTimeoutRef = useRef(null);
  const [isMobile, setIsMobile] = useState(false);
  const [showRedirectMessage, setShowRedirectMessage] = useState(false);
  const [redirectDestination, setRedirectDestination] = useState('');
  
  // FUNÇÃO PARA ALTERNAR AS REGIÕES
  const toggleRegion = (regionKey) => {
    setOpenRegions(prev => ({
      ...prev,
      [regionKey]: !prev[regionKey]
    }));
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
    localStorage.removeItem('cart_data');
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

// ==============================================
// 🔑 GERENCIAMENTO DE REDIRECIONAMENTO PÓS-LOGIN
// ==============================================
useEffect(() => {
  const handleRedirectAfterLogin = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (user) {
      // Verifica se há parâmetro de redirecionamento na URL
      const urlParams = new URLSearchParams(window.location.search);
      const returnTo = urlParams.get('returnTo');
      const login = urlParams.get('login');
      const redirect = urlParams.get('redirect');
      
      // ==========================================
      // CASO 1: Veio da página de ofertas ou produto (login=required)
      // ==========================================
      if (login === 'required') {
        // 🔥 DETERMINA PARA ONDE VAI VOLTAR
        let destinoTexto = 'para a página de ofertas';
        let destinoEmoji = '🛍️';
        
        // Verifica se é uma página de produto
        if (redirect && redirect.includes('/produto/')) {
          destinoTexto = 'para o produto que você estava vendo';
          destinoEmoji = '📦';
        } else if (returnTo && returnTo.includes('/produto/')) {
          destinoTexto = 'para o produto que você estava vendo';
          destinoEmoji = '📦';
        }
        
        // Mostra mensagem informativa DINÂMICA
        const messageDiv = document.createElement('div');
        messageDiv.style.cssText = `
          position: fixed;
          top: 20px;
          left: 50%;
          transform: translateX(-50%);
          background-color: #fff3cd;
          color: #856404;
          padding: 15px 25px;
          border-radius: 8px;
          z-index: 9999;
          border: 2px solid #ffeeba;
          box-shadow: 0 4px 20px rgba(0,0,0,0.15);
          font-weight: 600;
          font-size: 15px;
          max-width: 90%;
          text-align: center;
          animation: slideDown 0.5s ease-out;
        `;
        messageDiv.innerHTML = `
          🔑 Para finalizar o pedido, faça login primeiro
          <br />
          <span style="font-weight: normal; font-size: 13px;">
            ${destinoEmoji} Após o login você será redirecionado ${destinoTexto}
          </span>
        `;
        document.body.appendChild(messageDiv);
        
        setTimeout(() => {
          if (messageDiv.parentNode) {
            messageDiv.parentNode.removeChild(messageDiv);
          }
        }, 4000);
      }
      
      // ==========================================
      // CASO 2: Redirecionamento para página específica (ex: /produto/xxx)
      // ==========================================
      if (returnTo) {
        const decodedUrl = decodeURIComponent(returnTo);
        if (decodedUrl.startsWith('/produto/') || decodedUrl.startsWith('/')) {
          setRedirectDestination(decodedUrl);
          setShowRedirectMessage(true);
          setTimeout(() => {
            router.push(decodedUrl);
          }, 2000);
          return;
        }
      }
      
      // ==========================================
      // CASO 3: Redirecionamento padrão (voltar para ofertas)
      // ==========================================
      if (redirect) {
        const decodedRedirect = decodeURIComponent(redirect);
        if (decodedRedirect.startsWith('/')) {
          router.replace(`${decodedRedirect}?login_success=true`);
          return;
        }
      }
    }
  };

  handleRedirectAfterLogin();
}, [router]);

// ========== EFECT DO CRONÔMETRO ========== //
useEffect(() => {
  if (!OFERTA_RELAMPAGO.ativa || !DATA_FIM_OFERTA) return;

  const interval = setInterval(() => {
    const agora = new Date().getTime();
    const fim = new Date(DATA_FIM_OFERTA).getTime();
    const diff = Math.max(0, fim - agora);
    
    // ⭐ SE ACABOU O TEMPO
    if (diff === 0) {
      setOfertaAtiva(false);
      clearInterval(interval);
      // ⭐ REMOVA OU COMENTE ESTA LINHA:
      // window.location.reload();
      return;
    }
    
    const horas = String(Math.floor(diff / 3600000)).padStart(2, '0');
    const minutos = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
    const segundos = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
    
    setTempoRestante(`${horas}:${minutos}:${segundos}`);
  }, 1000);
  
  return () => clearInterval(interval);
}, []);

// ==============================================
// 🔑 ESCUTA MUDANÇAS DE AUTENTICAÇÃO (LOGIN/LOGOUT)
// ==============================================
useEffect(() => {
  const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_IN') {
      const urlParams = new URLSearchParams(window.location.search);
      const redirect = urlParams.get('redirect');
      const returnTo = urlParams.get('returnTo');
      
      // Prioridade: returnTo (produto) > redirect (ofertas)
      if (returnTo) {
        const decodedUrl = decodeURIComponent(returnTo);
        if (decodedUrl.startsWith('/produto/') || decodedUrl.startsWith('/')) {
          setRedirectDestination(decodedUrl);
          setShowRedirectMessage(true);
          setTimeout(() => {
            router.push(decodedUrl);
          }, 2000);
          return;
        }
      }
      
      if (redirect) {
        const decodedRedirect = decodeURIComponent(redirect);
        if (decodedRedirect.startsWith('/')) {
          router.replace(`${decodedRedirect}?login_success=true`);
          return;
        }
      }
    }
  });

  return () => {
    subscription?.unsubscribe();
  };
}, [router]);
// ==============================================
// 🔑 GERENCIAMENTO DE REDIRECIONAMENTO PÓS-LOGIN
// ==============================================
useEffect(() => {
  const handleRedirectAfterLogin = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (user) {
      // Verifica se há parâmetro de redirecionamento na URL
      const urlParams = new URLSearchParams(window.location.search);
      const returnTo = urlParams.get('returnTo');
      const login = urlParams.get('login');
      const redirect = urlParams.get('redirect');
      
      // ==========================================
      // CASO 1: Veio da página de ofertas ou produto (login=required)
      // ==========================================
      if (login === 'required') {
        // 🔥 DETERMINA PARA ONDE VAI VOLTAR
        let destinoTexto = 'para a página de ofertas';
        let destinoEmoji = '🛍️';
        
        // Verifica se é uma página de produto
        if (redirect && redirect.includes('/produto/')) {
          destinoTexto = 'para o produto que você estava vendo';
          destinoEmoji = '📦';
        } else if (returnTo && returnTo.includes('/produto/')) {
          destinoTexto = 'para o produto que você estava vendo';
          destinoEmoji = '📦';
        }
        
        // Mostra mensagem informativa DINÂMICA
        const messageDiv = document.createElement('div');
        messageDiv.style.cssText = `
          position: fixed;
          top: 20px;
          left: 50%;
          transform: translateX(-50%);
          background-color: #fff3cd;
          color: #856404;
          padding: 15px 25px;
          border-radius: 8px;
          z-index: 9999;
          border: 2px solid #ffeeba;
          box-shadow: 0 4px 20px rgba(0,0,0,0.15);
          font-weight: 600;
          font-size: 15px;
          max-width: 90%;
          text-align: center;
          animation: slideDown 0.5s ease-out;
        `;
        messageDiv.innerHTML = `
          🔑 Para finalizar o pedido, faça login primeiro
          <br />
          <span style="font-weight: normal; font-size: 13px;">
            ${destinoEmoji} Após o login você será redirecionado ${destinoTexto}
          </span>
        `;
        document.body.appendChild(messageDiv);
        
        setTimeout(() => {
          if (messageDiv.parentNode) {
            messageDiv.parentNode.removeChild(messageDiv);
          }
        }, 4000);
      }
      
      // ==========================================
      // CASO 2: Redirecionamento para página específica (ex: /produto/xxx)
      // ==========================================
      if (returnTo) {
        const decodedUrl = decodeURIComponent(returnTo);
        if (decodedUrl.startsWith('/produto/') || decodedUrl.startsWith('/')) {
          setRedirectDestination(decodedUrl);
          setShowRedirectMessage(true);
          setTimeout(() => {
            router.push(decodedUrl);
          }, 2000);
          return;
        }
      }
      
      // ==========================================
      // CASO 3: Redirecionamento padrão (voltar para ofertas)
      // ==========================================
      if (redirect) {
        const decodedRedirect = decodeURIComponent(redirect);
        if (decodedRedirect.startsWith('/')) {
          router.replace(`${decodedRedirect}?login_success=true`);
          return;
        }
      }
    }
  };

  handleRedirectAfterLogin();
}, [router]);

// ==============================================
// 🔑 ESCUTA MUDANÇAS DE AUTENTICAÇÃO (LOGIN/LOGOUT)
// ==============================================
useEffect(() => {
  const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_IN') {
      const urlParams = new URLSearchParams(window.location.search);
      const redirect = urlParams.get('redirect');
      const returnTo = urlParams.get('returnTo');
      
      // Prioridade: returnTo (produto) > redirect (ofertas)
      if (returnTo) {
        const decodedUrl = decodeURIComponent(returnTo);
        if (decodedUrl.startsWith('/produto/') || decodedUrl.startsWith('/')) {
          setRedirectDestination(decodedUrl);
          setShowRedirectMessage(true);
          setTimeout(() => {
            router.push(decodedUrl);
          }, 2000);
          return;
        }
      }
      
      if (redirect) {
        const decodedRedirect = decodeURIComponent(redirect);
        if (decodedRedirect.startsWith('/')) {
          router.replace(`${decodedRedirect}?login_success=true`);
          return;
        }
      }
    }
  });

  return () => {
    subscription?.unsubscribe();
  };
}, [router]);

// ========== DETECTAR APP E ESCONDER GOOGLE LOGIN ==========
useEffect(() => {
  const inApp = isRunningInApp();
  setShowGoogleLogin(!inApp);
  
  if (inApp) {
    console.log('📱 App detectado - Google Login escondido');
    
    // ✅ GARANTE QUE AS NOTIFICAÇÕES NÃO APAREÇAM NO APP
    setShowFreteToast(false);
    setShowWhatsappToast(false);
  }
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

  // Efeito para o carrossel automático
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

// ========== Efeito para as notificações toast (MODIFICADO) ========== //
useEffect(() => {
  // ✅ VERIFICA SE ESTÁ NO APP
  const inApp = isRunningInApp();
  
  // Se estiver no APP, NÃO mostra as notificações
  if (inApp) {
    console.log('📱 App detectado - Notificações desativadas');
    return; // Sai do useEffect sem mostrar nada
  }

  // Só executa se NÃO for app (site normal)
  const TEMPO_INICIAL = 15000;
  const INTERVALO = 9000;
  const DURACAO = 10000;

  const firstTimeout = setTimeout(() => {
    setShowFreteToast(true);
    setTimeout(() => setShowFreteToast(false), DURACAO);
  }, TEMPO_INICIAL);
  
  const secondTimeout = setTimeout(() => {
    setShowWhatsappToast(true);
    setTimeout(() => setShowWhatsappToast(false), DURACAO);
  }, TEMPO_INICIAL + INTERVALO);

  return () => {
    clearTimeout(firstTimeout);
    clearTimeout(secondTimeout);
  };
}, []);

  // Efeito para fechar o menu de cidades ao clicar fora
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showCitiesMenu) {
        const menuElement = document.querySelector('[data-cities-menu]');
        const buttonElement = document.querySelector('[data-cities-button]');
        
        if (menuElement && buttonElement) {
          if (!menuElement.contains(event.target) && !buttonElement.contains(event.target)) {
            setShowCitiesMenu(false);
          }
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showCitiesMenu]);

  // ADICIONAR ESTE USEEFFECT APÓS OS EXISTENTES
  useEffect(() => {
    const applyCategoryFilterFromURL = () => {
      // Verificar se estamos no navegador
      if (typeof window === 'undefined') return;
      
      const urlParams = new URLSearchParams(window.location.search);
      const categoriaFromURL = urlParams.get('categoria');
      
      if (categoriaFromURL) {
        // Encontrar a categoria correspondente (case insensitive)
        const categoriaEncontrada = categories.find(cat => 
          cat.toLowerCase() === categoriaFromURL.toLowerCase()
        );
        
        if (categoriaEncontrada) {
          setSelectedCategory(categoriaEncontrada);
          setCurrentPage(1);
          
          // Rolagem suave para a seção de produtos
          setTimeout(() => {
            const productsSection = document.querySelector('.products-grid');
            if (productsSection) {
              productsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }, 300);
        }
      }
    };

    applyCategoryFilterFromURL();
  }, []); // Executa apenas uma vez ao carregar a página

  // SUBSTITUA O USEEFFECT PROBLEMÁTICO POR ESTE:
  useEffect(() => {
    const updateSEOMetaTags = () => {
      // Só executa no cliente
      if (typeof window === 'undefined') return;
      
      const urlParams = new URLSearchParams(window.location.search);
      const categoriaFromURL = urlParams.get('categoria');
      
      console.log('🔍 DEBUG SEO - Categoria detectada:', categoriaFromURL);
      
      let pageTitle = '';
      let metaDescription = '';

      if (categoriaFromURL) {
        // MAPEAMENTO COMPLETO DE SEO
        const seoMap = {
          'acessórios': {
            title: 'Acessórios para Restaurantes e Bares - Utensílios Profissionais | PMG Atacadista',
            description: 'Acessórios e utensílios profissionais para restaurantes, bares e food service. Melhor preço atacado com entrega grátis SP.'
          },
          'bebidas': {
            title: 'Bebidas para Atacado - Cervejas, Refris, Sucos, Águas | PMG Atacadista',
            description: 'Melhor preço em bebidas para seu negócio! Cervejas Skol, Brahma, Heineken. Refrigerantes, sucos, águas, energéticos. Atacado food service com entrega grátis.'
          },
          'conservas/enlatados': {
            title: 'Conservas e Enlatados para Atacado - Milho, Ervilha, Seleta | PMG Atacadista',
            description: 'Conservas, enlatados e produtos em lata para seu restaurante. Milho, ervilha, seleta, palmito, azeitonas. Atacado food service SP.'
          },
          'derivados de ave': {
            title: 'Produtos de Frango para Atacado - Frango Inteiro, Cortes, Embutidos | PMG',
            description: 'Derivados de frango e ave para food service. Frango inteiro, cortes, filé, coxa, sobrecoxa, linguiça de frango. Melhor preço atacado.'
          },
          'derivados de bovino': {
            title: 'Carnes Bovinas para Atacado - Picanha, Alcatra, Contrafilé | PMG Atacadista',
            description: 'Carnes bovinas premium para churrascos e restaurantes. Picanha, alcatra, contrafilé, maminha. Melhor preço atacado com entrega rápida.'
          },
          'derivados de leite': {
            title: 'Laticínios para Atacado - Queijos, Manteiga, Iogurte, Requeijão | PMG',
            description: 'Laticínios e derivados de leite para seu negócio. Queijos, manteiga, iogurte, requeijão, cream cheese. Atacado food service SP.'
          },
          'derivados de suíno': {
            title: 'Produtos Suínos para Atacado - Linguiça, Bacon, Pernil, Carne de Porco | PMG',
            description: 'Derivados de suínos e carne de porco para restaurantes. Linguiça toscana, bacon, pernil, costela, lombo. Melhor preço atacado.'
          },
          'derivados de vegetal': {
            title: 'Produtos Vegetais para Atacado - Hortifruti, Legumes, Verduras | PMG Atacadista',
            description: 'Derivados vegetais e hortifruti para food service. Legumes, verduras, produtos congelados, polpas. Atacado com entrega grátis SP.'
          },
          'derivados do mar': {
            title: 'Frutos do Mar e Pescados para Atacado - Peixes, Camarão, Polvo | PMG',
            description: 'Frutos do mar e pescados frescos e congelados. Peixes, camarão, polvo, lula, mariscos. Melhor preço atacado para restaurantes.'
          },
          'doces/frutas': {
            title: 'Doces e Frutas para Atacado - Sobremesas, Geleias, Frutas Frescas | PMG',
            description: 'Doces, sobremesas e frutas para seu estabelecimento. Geleias, compotas, frutas frescas e secas. Atacado food service SP.'
          },
          'farináceos': {
            title: 'Farináceos para Atacado - Arroz, Feijão, Macarrão, Farinha | PMG Atacadista',
            description: 'Farináceos e mantimentos para seu comércio. Arroz, feijão, macarrão, farinha de trigo, óleo, açúcar. Melhor preço atacado região SP.'
          },
          'higiene': {
            title: 'Produtos de Higiene e Limpeza para Atacado - Sabão, Detergente, Álcool | PMG',
            description: 'Produtos de higiene e limpeza profissional para restaurantes e mercados. Sabão, detergente, álcool, desinfetante. Atacado SP.'
          },
          'orientais': {
            title: 'Produtos Orientais para Atacado - Temperos, Molhos, Massas Asiáticas | PMG',
            description: 'Produtos orientais e asiáticos para food service. Shoyu, temperos, molhos, massas, ingredientes. Melhor preço atacado SP.'
          },
          'panificação': {
            title: 'Produtos de Panificação para Atacado - Pães, Bolos, Farinhas | PMG Atacadista',
            description: 'Produtos para panificação e confeitaria. Farinhas, fermentos, pães, bolos, ingredientes. Atacado para padarias e restaurantes.'
          },
          'salgados': {
            title: 'Salgados e Congelados para Atacado - Coxinhas, Empadas, Pizzas | PMG',
            description: 'Salgados, congelados e pratos prontos para seu negócio. Coxinhas, empadas, pizzas, esfihas. Melhor preço atacado food service.'
          },
          '⏳ ofertas da semana 🚨': {
            title: '🔥 Ofertas da Semana - Promoções Imperdíveis em Atacado | PMG Atacadista',
            description: 'Promoções da semana com até 50% off! Ofertas especiais em bebidas, carnes, laticínios, mercearia. Corre que é por tempo limitado!'
          }
        };

        const categoriaLower = categoriaFromURL.toLowerCase();
        const seoData = seoMap[categoriaLower];

        if (seoData) {
          pageTitle = seoData.title;
          metaDescription = seoData.description;
        } else {
          pageTitle = `${categoriaFromURL} - PMG Atacadista | Melhor Preço em Atacado`;
          metaDescription = `Compre ${categoriaFromURL} com melhor preço atacado. PMG Atacadista - food service com entrega grátis SP e região.`;
        }
      } else {
        pageTitle = 'Catálogo Completo - PMG Atacadista | Atacado Food Service SP';
        metaDescription = 'Catálogo completo de produtos atacado. Bebidas, carnes, laticínios, mercearia, limpeza. Melhor preço com entrega grátis SP.';
      }

      console.log('🔄 Atualizando título para:', pageTitle);
      
      // Força a atualização do título
      document.title = pageTitle;
      
      // Atualiza meta description
      let metaDescTag = document.querySelector('meta[name="description"]');
      if (!metaDescTag) {
        metaDescTag = document.createElement('meta');
        metaDescTag.name = 'description';
        document.head.appendChild(metaDescTag);
      }
      metaDescTag.content = metaDescription;

      // Múltiplas tentativas para garantir
      const forceTitleUpdate = () => {
        if (document.title !== pageTitle) {
          console.log('🔄 Forçando atualização do título...');
          document.title = pageTitle;
        }
      };

      // Executa várias vezes para garantir
      forceTitleUpdate();
      setTimeout(forceTitleUpdate, 100);
      setTimeout(forceTitleUpdate, 500);
      setTimeout(forceTitleUpdate, 1000);
    };

    // Executa imediatamente
    updateSEOMetaTags();
    
    // Re-executa após o componente montar completamente
    const timer = setTimeout(updateSEOMetaTags, 300);
    
    return () => clearTimeout(timer);
  }, [selectedCategory]); // REMOVI window.location.search da dependência

  // Função para login com Google
  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      // Captura o parâmetro returnTo da URL atual
      const urlParams = new URLSearchParams(window.location.search);
      const returnTo = urlParams.get('returnTo');
      
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: returnTo 
            ? `https://www.marquesvendaspmg.shop/produtos?returnTo=${encodeURIComponent(returnTo)}`
            : 'https://www.marquesvendaspmg.shop/produtos',
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
        },
      });

      if (error) throw error;
      
      // O redirecionamento será tratado pelo useEffect quando o usuário voltar
    } catch (error) {
      setAuthError(error.message);
    } finally {
      setLoading(false);
    }
  };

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

// Carrega o usuário, nome, avatar ao iniciar
useEffect(() => {
  const checkUserAndCart = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      setUser(user);
      setPageBlocked(false);
      
      // ✅ PRIMEIRO: Buscar o nome da TABELA usuarios (prioridade)
      const { data: usuarioData, error } = await supabase
        .from('usuarios')
        .select('nome, avatar_url, telefone, cpf_cnpj')
        .eq('id', user.id)
        .single();
      
      let nomeExibir = '';
      let avatarUrl = '';
      
      if (usuarioData) {
        // ✅ Usa o nome da tabela usuarios (que pode ter sido editado)
        nomeExibir = usuarioData.nome || '';
        avatarUrl = usuarioData.avatar_url || '';
      }
      
      // ✅ Se não tem nome na tabela, usa do Google
      if (!nomeExibir) {
        nomeExibir = user.user_metadata?.full_name || user.email || '';
      }
      
      // ✅ Se não tem avatar na tabela, usa do Google
      if (!avatarUrl) {
        avatarUrl = user.user_metadata?.avatar_url || '';
      }
      
      // ✅ Atualiza os states com o nome correto
      setUserName(nomeExibir);
      setUserAvatar(avatarUrl);
      
      // ✅ Se não existia registro na tabela, cria um novo
      if (error && error.code === 'PGRST116') {
        await supabase
          .from('usuarios')
          .insert({
            id: user.id,
            nome: nomeExibir,
            email: user.email,
            avatar_url: avatarUrl,
            telefone: '',
            cpf_cnpj: ''
          });
      } else if (usuarioData && usuarioData.nome !== nomeExibir && nomeExibir) {
        // ✅ Atualiza o nome na tabela se estiver diferente (caso tenha mudado no Google)
        await supabase
          .from('usuarios')
          .update({ nome: nomeExibir })
          .eq('id', user.id);
      }
    }
  };
  
  // Adicionar listener para mudanças de autenticação
  const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_IN') {
      checkUserAndCart();
      // Recarregar contador de pedidos quando logar
      const carregarQuantidadePedidos = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { count } = await supabase
            .from('user_orders')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', user.id);
          setPedidosCount(count || 0);
        }
      };
      carregarQuantidadePedidos();
    } else if (event === 'SIGNED_OUT') {
      setUser(null);
      setUserName('');
      setUserAvatar('');
      setPageBlocked(true);
      setPedidosCount(0);
    }
  });
  
  checkUserAndCart();
  
  return () => {
    if (subscription) subscription.unsubscribe();
  };
}, []);

// ==============================================
// 🛡️ VERIFICAÇÃO DE BLOQUEIO EM TEMPO REAL
// - Roda ao carregar a página
// - E a cada 15 minutos (bloqueia até se o user ficar parado)
// ==============================================
useEffect(() => {
  // Se não tem usuário logado, não faz nada
  if (!user?.email) return;

  const verificarSeEstaBloqueado = async () => {
    try {
      console.log('🔍 [TEMPO REAL] Verificando bloqueio para:', user.email);

      const ip = await getUserIPCached();
      const motivo = await verificarUsuarioBloqueado({
        email: user.email,
        ip: ip,
      });

      if (motivo !== null) {
        console.log('🚫 [TEMPO REAL] Usuário logado está bloqueado:', motivo);

        // Registra no log pra auditoria
        await registrarAcesso({
          ip,
          email: user.email,
          tentativa: 'bloqueado',
        });

        // Força logout completo
        await supabase.auth.signOut();
        setUser(null);
        setUserName('');
        setUserAvatar('');
        setCart([]);
        setTotal(0);
        setPedidosCount(0);
        localStorage.removeItem('cart_data');
        sessionStorage.removeItem('user_ip');

        // Mostra tela de bloqueio
        setContaBloqueada(true);
      } else {
        console.log('✅ [TEMPO REAL] Usuário não está bloqueado');
      }
    } catch (err) {
      // Silencioso — nunca quebra o site
      console.warn('⚠️ [TEMPO REAL] Erro na verificação:', err);
    }
  };

  // 1. Verifica IMEDIATAMENTE ao carregar
  verificarSeEstaBloqueado();

  // 2. E verifica a cada 15 minutos
  const INTERVALO_MS = 15 * 60 * 1000; // 15 minutos
  const intervalId = setInterval(verificarSeEstaBloqueado, INTERVALO_MS);

  // Limpa o intervalo quando o usuário muda (logout, troca de conta, etc.)
  return () => {
    clearInterval(intervalId);
  };
}, [user]);

const handleLogin = async (e) => {
  e.preventDefault();
  setLoading(true);
  setAuthError('');

  try {
    // 1. Pega IP
    const ip = await getUserIPCached();
    console.log('🔍 [LOGIN] IP:', ip);

    // 2. Registra acesso (sempre, mesmo se for bloqueado)
    await registrarAcesso({ ip, email, tentativa: 'login' });

    // 3. Verifica bloqueio
    const motivoBloqueio = await verificarUsuarioBloqueado({ email, ip });

    if (motivoBloqueio !== null) {
      console.log('🚫 [LOGIN] BLOQUEADO:', motivoBloqueio);
      await registrarAcesso({ ip, email, tentativa: 'bloqueado' });
      setLoading(false);
      setShowAuthModal(false);
      setContaBloqueada(true);
      return;
    }

    // 4. Login normal
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;

    setUser(data.user);

    const { data: profileData } = await supabase
      .from('profiles').select('full_name').eq('id', data.user.id).single();
    if (profileData) setUserName(profileData.full_name || '');

    setShowAuthModal(false);
    setPageBlocked(false);

    // Redirecionamento pós-login (mantém o que você tinha)
    const urlParams = new URLSearchParams(window.location.search);
    const returnTo = urlParams.get('returnTo');
    if (returnTo) {
      const decodedUrl = decodeURIComponent(returnTo);
      if (decodedUrl.startsWith('/produto/') || decodedUrl.startsWith('/')) {
        setRedirectDestination(decodedUrl);
        setShowRedirectMessage(true);
        setTimeout(() => { router.push(decodedUrl); }, 2000);
      }
    }

} catch (error) {
  console.error('Erro no login:', error);
  setAuthError(traduzirErroAuth(error));
} finally {
    setLoading(false);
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

const handleRegister = async (e) => {
  e.preventDefault();
  setLoading(true);
  setAuthError('');

  try {
    // 1. Pega IP
    const ip = await getUserIPCached();
    console.log('🔍 [REGISTER] IP:', ip);

    // 2. REGISTRA O ACESSO antes de tudo (pra você ver o IP dela no painel)
    await registrarAcesso({ ip, email, tentativa: 'cadastro' });

    // 3. Verifica bloqueio
    const motivoBloqueio = await verificarUsuarioBloqueado({
      email, cpfCnpj, phone, ip,
    });

    if (motivoBloqueio !== null) {
      console.log('🚫 [REGISTER] BLOQUEADO:', motivoBloqueio);
      // Registra também que foi bloqueado (útil pra auditoria)
      await registrarAcesso({ ip, email, tentativa: 'bloqueado' });
      setLoading(false);
      setShowAuthModal(false);
      setContaBloqueada(true);
      return;
    }

    // 4. Cadastra normal (mantém o que você já tinha)
    const { data, error } = await supabase.auth.signUp({
      email, password,
      options: { data: { full_name: name, phone, cpf_cnpj: cpfCnpj } },
    });
    if (error) throw error;

    if (!data.user?.identities || data.user.identities.length === 0) {
      setLoading(false);
      setAuthError('Este email já está cadastrado. Tente fazer login.');
      return;
    }

    const user = data.user;
    if (!user?.id) throw new Error('Erro ao obter o ID do usuário.');

    await supabase
      .from('usuarios')
      .upsert([{
        id: user.id,
        nome: name,
        email: email,
        telefone: phone,
        cpf_cnpj: cpfCnpj,
        senha: password,
      }], { onConflict: 'id' });

    alert('Cadastro realizado com sucesso! Verifique seu e-mail para confirmação. Se não encontrar verifique a caixa de spam.');
    setAuthType('login');

} catch (error) {
  console.error('Erro no cadastro:', error);
  setAuthError(traduzirErroAuth(error));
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
    localStorage.removeItem('cart_data');
  };

// ========== FUNÇÃO addToCart CORRIGIDA (COM TRAVA DE ESTOQUE) ========== //
const addToCart = (product) => {
  // 🔒 Verifica quanto tem em estoque ANTES de adicionar
  const qtdDisponivel = getQuantidade(product.id);

  setCart(prevCart => {
    const existingProductIndex = prevCart.findIndex(item => item.id === product.id);
    const quantidadeAtual = existingProductIndex !== -1
      ? (prevCart[existingProductIndex].quantity || 1)
      : 0;

    // 🔒 TRAVA SILENCIOSA: se já atingiu o estoque, não adiciona
    if (qtdDisponivel !== null && quantidadeAtual >= qtdDisponivel) {
      // Não mostra o número (regra que você pediu)
      // Só um alert genérico
      if (typeof window !== 'undefined') {
        alert('⚠️ Quantidade máxima em estoque atingida para este produto.');
      }
      return prevCart;
    }

    let newCart;
    
    if (existingProductIndex !== -1) {
      newCart = [...prevCart];
      newCart[existingProductIndex] = {
        ...newCart[existingProductIndex],
        quantity: quantidadeAtual + 1
      };
    } else {
      newCart = [...prevCart, { ...product, quantity: 1 }];
    }
    
    setTotal(newCart.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0));
    localStorage.setItem('cart_data', JSON.stringify(newCart));
    
    return newCart;
  });
};

// ========== FUNÇÃO removeFromCart (NÃO MUDA) ========== //
const removeFromCart = (productId) => {
  setCart(prevCart => {
    const newCart = prevCart.filter(item => item.id !== productId);
    setTotal(newCart.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0));
    localStorage.setItem('cart_data', JSON.stringify(newCart));
    return newCart;
  });
}; 

  const toggleDescription = (productId) => {
    setExpandedDescriptions(prev => ({
      ...prev,
      [productId]: !prev[productId]
    }));
  };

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
    // Se falhar, o localStorage já foi atualizado — na próxima sync corrige
  }
};

// ========== SEGMENTOS ========== //
const [segmentos, setSegmentos] = useState({});
const [segmentoSelecionado, setSegmentoSelecionado] = useState(null);
const [subcategoriaSelecionada, setSubcategoriaSelecionada] = useState(null);

useEffect(() => {
  const loadSegmentos = async () => {
    try {
      const res = await fetch('/segmentos.json');
      if (res.ok) {
        const data = await res.json();
        setSegmentos(data);
        console.log('✅ Segmentos carregados:', Object.keys(data).length);
      }
    } catch (e) {
      console.error('❌ Erro ao carregar segmentos:', e);
    }
  };
  loadSegmentos();
}, []);

// Sempre que o segmento mudar, limpa a subcategoria
useEffect(() => {
  setSubcategoriaSelecionada(null);
}, [segmentoSelecionado]);

// ✅ Função para carregar carrinho do Supabase quando usuário logar
const loadCartFromSupabase = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('user_carts')
      .select('cart_items')
      .eq('user_id', userId)
      .single();
    
    if (error) {
      if (error.code === 'PGRST116') {
        // Não tem carrinho no Supabase, mantém o do localStorage
        console.log('Nenhum carrinho encontrado no Supabase');
        return;
      }
      throw error;
    }
    
    if (data && data.cart_items) {
      // Mescla carrinho do Supabase com localStorage
      const localStorageCart = JSON.parse(localStorage.getItem('cart_data') || '[]');
      const supabaseCart = data.cart_items;
      
      // Lógica de merge: pode priorizar Supabase ou fazer merge
      const mergedCart = [...supabaseCart];
      
      // Ou se quiser priorizar localStorage:
      // const mergedCart = localStorageCart.length > 0 ? localStorageCart : supabaseCart;
      
      setCart(mergedCart);
      localStorage.setItem('cart_data', JSON.stringify(mergedCart));
    }
  } catch (error) {
    console.error('Erro ao carregar carrinho do Supabase:', error);
  }
};

  // Função para redirecionar para a página de detalhes do produto
  const redirectToProductDetails = (productId) => {
    window.location.href = `/produto/${productId}`;
  };

  // REMOVE PRODUTOS DUPLICADOS E FILTRA
  const uniqueProducts = products.filter((product, index, self) => {
    const firstIndex = self.findIndex(p => p.id === product.id);
    
    if (firstIndex === index) {
      return true;
    } else {
      const firstProduct = self[firstIndex];
      
      // Prefere manter a versão que está em "Ofertas da Semana"
      if (product.category === '⏳ Ofertas da Semana 🚨' && 
          firstProduct.category !== '⏳ Ofertas da Semana 🚨') {
        self[firstIndex] = product;
      }
      
      return false;
    }
  });

// 🔥 FILTRO DE SEGMENTO (substitui categoria)
const filteredProducts = uniqueProducts
  .filter(product => {
    const searchTermTrimmed = searchTerm.trim();

    // ========== SE HÁ SEGMENTO SELECIONADO ==========
    if (segmentoSelecionado && segmentos[segmentoSelecionado]) {
      const seg = segmentos[segmentoSelecionado];

      // ===== SE HÁ SUBCATEGORIA SELECIONADA =====
      if (
        subcategoriaSelecionada &&
        seg.subcategorias &&
        seg.subcategorias[subcategoriaSelecionada]
      ) {
        const idsDaSub = seg.subcategorias[subcategoriaSelecionada].ids || [];
        const pertenceSub = idsDaSub.includes(product.id);

        if (!pertenceSub) return false;

        // Se também há busca, filtra por nome/id dentro da subcategoria
        if (searchTermTrimmed !== '') {
          const searchNormalizado = normalizar(searchTermTrimmed);
          const productNameNormalizado = normalizar(product.name);
          const matchesIdSite = product.id.toString() === searchTermTrimmed;
          const idPMG = productMap[product.id];
          const matchesIdPMG = idPMG && idPMG.toString() === searchTermTrimmed;
          const matchesName = productNameNormalizado.includes(searchNormalizado);
          const marcaNormalizada = normalizar(marcasMap[product.id] || '');
          const matchesMarca = marcaNormalizada.includes(searchNormalizado);
          return matchesIdSite || matchesIdPMG || matchesName || matchesMarca;
        }

        return true;
      }

      // ===== SEM SUBCATEGORIA: filtra pelo segmento inteiro =====
      const idsDoSegmento = seg.ids || [];
      const pertenceAo = idsDoSegmento.includes(product.id);

      if (!pertenceAo) return false;

      if (searchTermTrimmed !== '') {
        const searchNormalizado = normalizar(searchTermTrimmed);
        const productNameNormalizado = normalizar(product.name);
        const matchesIdSite = product.id.toString() === searchTermTrimmed;
        const idPMG = productMap[product.id];
        const matchesIdPMG = idPMG && idPMG.toString() === searchTermTrimmed;
        const matchesName = productNameNormalizado.includes(searchNormalizado);
        const marcaNormalizada = normalizar(marcasMap[product.id] || '');
        const matchesMarca = marcaNormalizada.includes(searchNormalizado);
        return matchesIdSite || matchesIdPMG || matchesName || matchesMarca;
      }

      return true;
    }

    // ========== SE NÃO HÁ SEGMENTO: comportamento normal ==========
    if (searchTermTrimmed !== '') {
      const searchNormalizado = normalizar(searchTermTrimmed);
      const productNameNormalizado = normalizar(product.name);
      const matchesIdSite = product.id.toString() === searchTermTrimmed;
      const idPMG = productMap[product.id];
      const matchesIdPMG = idPMG && idPMG.toString() === searchTermTrimmed;
      const matchesName = productNameNormalizado.includes(searchNormalizado);
      const marcaNormalizada = normalizar(marcasMap[product.id] || '');
      const matchesMarca = marcaNormalizada.includes(searchNormalizado);
      return matchesIdSite || matchesIdPMG || matchesName || matchesMarca;
    }

    const isOfertaRelampagoCategory = selectedCategory === '⚡ Oferta Relâmpago';
    if (isOfertaRelampagoCategory) {
      if (!OFERTA_RELAMPAGO.ativa) return false;
      return PRODUTOS_OFERTA.includes(product.id);
    }

    const isOfertasCategory = selectedCategory === '⏳ Ofertas da Semana 🚨';
    const isCampanhaCategory = selectedCategory === '🎁 Compre e Ganhe';

    if (isOfertasCategory) {
      return product.category === '⏳ Ofertas da Semana 🚨';
    }

    if (isCampanhaCategory && CAMPANHA_COMPRE_E_GANHE.ativa) {
      return PRODUTOS_CAMPANHA.includes(product.id);
    }

    if (isCampanhaCategory && !CAMPANHA_COMPRE_E_GANHE.ativa) {
      return false;
    }

    return product.category === selectedCategory &&
           product.category !== '⏳ Ofertas da Semana 🚨';
  })
  .sort((a, b) => {
    if (searchTerm.trim() !== '') {
      const searchNorm = normalizar(searchTerm.trim());
      const nomeA = normalizar(a.name);
      const nomeB = normalizar(b.name);
      const aComeca = nomeA.startsWith(searchNorm);
      const bComeca = nomeB.startsWith(searchNorm);
      if (aComeca && !bComeca) return -1;
      if (!aComeca && bComeca) return 1;
    }
    const nomeA = normalizar(a.name);
    const nomeB = normalizar(b.name);
    if (nomeA < nomeB) return -1;
    if (nomeA > nomeB) return 1;
    return 0;
  });

  const indexOfLastProduct = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
  const currentProducts = filteredProducts.slice(indexOfFirstProduct, indexOfLastProduct);
  const totalPages = Math.ceil(filteredProducts.length / productsPerPage);

  // Estilos atualizados com os novos elementos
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
      transition: 'all 0.3s',
      '&:hover': {
        backgroundColor: '#095400',
        color: 'white'
      }
    },
    topHeaderContainer: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: windowWidth > 768 ? '20px' : '15px',
      gap: '15px'
    },
    logoutButton: {
      display: 'block',
      margin: '0 auto 20px',
      padding: '10px 20px',
      backgroundColor: '#f0f0f0',
      border: 'none',
      borderRadius: '30px',
      fontSize: '14px',
      fontWeight: '600',
      cursor: 'pointer',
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
      msOverflowStyle: 'none',
      '&::-webkit-scrollbar': {
        display: 'none'
      }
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
      position: 'relative',
      display: 'flex',
      flexDirection: 'column'
    },
    productImage: {
      width: '100%',
      height: windowWidth > 768 ? '180px' : '150px',
      objectFit: 'cover',
      borderBottom: '1px solid #eee',
      backgroundColor: '#ffffff'
    },
    productInfo: {
      padding: windowWidth > 768 ? '20px' : '12px',
      display: 'flex',
      flexDirection: 'column',
      flex: 1,
      gap: windowWidth > 768 ? '0' : '6px'
    },
    productName: {
      fontSize: windowWidth > 768 ? '16px' : '14px',
      fontWeight: '600',
      color: '#333',
      marginBottom: windowWidth > 768 ? '5px' : '2px',
      lineHeight: windowWidth > 768 ? '1.4' : '1.3',
      display: '-webkit-box',
      WebkitLineClamp: expandedDescriptions ? 'unset' : (windowWidth > 768 ? 2 : 3),
      WebkitBoxOrient: 'vertical',
      overflow: 'hidden',
      textOverflow: 'ellipsis'
    },
    productPrice: {
      fontSize: windowWidth > 768 ? '18px' : '17px',
      fontWeight: '800',
      color: '#e53935',
      margin: windowWidth > 768 ? '15px 0' : '8px 0 4px 0',
      letterSpacing: '-0.3px'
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
      textAlign: 'left',
      fontWeight: '600',
      textDecoration: 'underline',
      outline: 'none',
      appearance: 'none',
      WebkitAppearance: 'none',
      boxShadow: 'none'
    },
    unavailablePrice: {
      fontSize: windowWidth > 768 ? '18px' : '16px',
      fontWeight: '700',
      color: '#999',
      margin: windowWidth > 768 ? '15px 0' : '10px 0',
      textDecoration: 'line-through'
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
      backgroundColor: 'rgba(0,0,0,0.75)',
      backdropFilter: 'blur(4px)',
      WebkitBackdropFilter: 'blur(4px)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000,
      padding: windowWidth > 768 ? '20px' : '10px',
      animation: 'fadeIn 0.3s ease-out'
    },
    authBox: {
      backgroundColor: '#fff',
      borderRadius: '16px',
      padding: windowWidth > 768 ? '35px 30px' : '25px 20px',
      width: '100%',
      maxWidth: '430px',
      maxHeight: '95vh',
      overflowY: 'auto',
      boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
      animation: 'slideUp 0.3s ease-out',
      position: 'relative'
    },
    authToggle: {
      background: 'none',
      border: 'none',
      color: '#095400',
      cursor: 'pointer',
      fontWeight: '700',
      textDecoration: 'underline',
      marginLeft: '5px',
      fontSize: '14px',
      padding: '0'
    },
    authInput: {
      width: '100%',
      padding: '14px 16px',
      borderRadius: '10px',
      border: '2px solid #e0e0e0',
      fontSize: '15px',
      outline: 'none',
      transition: 'all 0.2s ease',
      backgroundColor: '#fafafa',
      color: '#333'
    },
    authInputFocus: {
      borderColor: '#095400',
      backgroundColor: '#fff',
      boxShadow: '0 0 0 4px rgba(9, 84, 0, 0.1)'
    },
    authLabel: {
      display: 'block',
      fontWeight: '600',
      color: '#333',
      marginBottom: '6px',
      fontSize: '13px',
      letterSpacing: '0.2px'
    },
    authError: {
      backgroundColor: '#FFEBEE',
      border: '1px solid #FFCDD2',
      color: '#C62828',
      padding: '12px 15px',
      borderRadius: '10px',
      fontSize: '14px',
      marginBottom: '20px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      fontWeight: '500'
    },
    authDivider: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      margin: '20px 0',
      color: '#999'
    },
    authSubmitBtn: {
      width: '100%',
      padding: '15px',
      background: 'linear-gradient(135deg, #095400 0%, #0d7a00 100%)',
      color: '#fff',
      border: 'none',
      borderRadius: '10px',
      fontSize: '16px',
      fontWeight: '700',
      cursor: 'pointer',
      transition: 'all 0.25s ease',
      boxShadow: '0 4px 12px rgba(9, 84, 0, 0.25)',
      letterSpacing: '0.3px',
      marginTop: '10px'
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
    toastContainer: {
      position: 'fixed',
      bottom: '20px',
      right: '20px',
      zIndex: 1000
    },
    promoToast: {
      background: '#fff',
      borderLeft: '4px solid #2ecc71',
      borderRadius: '8px',
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
      padding: '16px',
      maxWidth: '320px',
      opacity: 0,
      transform: 'translateX(20px)',
      transition: 'opacity 0.4s, transform 0.4s',
      display: 'flex',
      gap: '12px',
      marginBottom: '10px'
    },
    promoToastShow: {
      opacity: 1,
      transform: 'translateX(0)'
    },
    toastIcon: {
      fontSize: '24px',
      marginTop: '2px'
    },
    toastContent: {
      flex: 1
    },
    toastCloseBtn: {
      background: 'none',
      border: 'none',
      fontSize: '18px',
      cursor: 'pointer',
      color: '#95a5a6',
      alignSelf: 'flex-start'
    },
    toastTitle: {
      margin: '0 0 8px 0',
      color: '#2c3e50',
      fontSize: '16px',
      fontWeight: 700
    },
    toastMessage: {
      margin: 0,
      color: '#7f8c8d',
      fontSize: '14px',
      lineHeight: 1.4
    },
    toastHighlight: {
      color: '#e74c3c',
      fontWeight: 'bold'
    },
    toastWhatsappBtn: {
      display: 'inline-block',
      marginTop: '12px',
      background: '#25D366',
      color: 'white',
      padding: '8px 12px',
      borderRadius: '6px',
      textDecoration: 'none',
      fontWeight: 'bold',
      fontSize: '13px'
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
    userInfoContainer: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px'
    },
    // NOVO ESTILO: Lupa de detalhes do produto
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
      boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
      '&:hover': {
        backgroundColor: '#c62828',
        transform: 'scale(1.1)'
      }
    },
    
    // ========== NOVOS ESTILOS PARA O BOTÃO DE CIDADES ========== //
    citiesButton: {
      backgroundColor: '#e53935',
      color: 'white',
      border: 'none',
      padding: windowWidth > 768 ? '8px 12px' : '6px 10px',
      borderRadius: '20px',
      fontSize: windowWidth > 768 ? '14px' : '12px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.3s',
      whiteSpace: 'nowrap',
      display: 'flex',
      alignItems: 'center',
      gap: '5px',
      boxShadow: '0 2px 5px rgba(229, 57, 53, 0.3)',
      position: 'relative',
      '&:hover': {
        backgroundColor: '#c62828',
        transform: 'translateY(-2px)',
        boxShadow: '0 4px 10px rgba(229, 57, 53, 0.4)'
      }
    },

    // ========== MENU DROPDOWN CENTRALIZADO ========== //
    citiesMenuDropdown: {
      position: 'absolute',
      top: '100%',
      left: '50%',
      transform: 'translateX(-50%)',
      backgroundColor: 'white',
      borderRadius: '10px',
      boxShadow: '0 5px 20px rgba(0,0,0,0.2)',
      zIndex: 1000,
      marginTop: '10px',
      width: windowWidth > 768 ? '350px' : '280px',
      maxHeight: '60vh',
      overflowY: 'auto',
      padding: '15px',
      border: '2px solid #095400',
      // Responsividade para celular
      ...(windowWidth <= 768 && {
        width: '90vw',
        maxWidth: '95vw'
      })
    },

    // Container para posicionamento relativo
    citiesButtonContainer: {
      position: 'relative',
      display: 'inline-block'
    },
    
    // Container para os botões do topo
    topButtonsContainer: {
      display: 'flex',
      gap: '10px',
      alignItems: 'center'
    }
  };
  
if (contaBloqueada) {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      background: 'linear-gradient(135deg, #f9f9f9 0%, #f0f7f0 100%)',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      <div style={{
        maxWidth: '520px',
        width: '100%',
        background: '#fff',
        padding: '45px 35px',
        borderRadius: '16px',
        boxShadow: '0 10px 40px rgba(0,0,0,0.08)',
        textAlign: 'center'
      }}>
        {/* Ícone */}
        <div style={{
          width: '90px',
          height: '90px',
          margin: '0 auto 25px',
          background: '#FFF3E0',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '48px'
        }}>
          🔒
        </div>

        {/* Título */}
        <h1 style={{
          color: '#095400',
          fontSize: '24px',
          marginBottom: '16px',
          fontWeight: '700',
          lineHeight: '1.3'
        }}>
          Acesso temporariamente limitado
        </h1>

        {/* Texto principal */}
        <p style={{
          color: '#555',
          lineHeight: '1.7',
          marginBottom: '14px',
          fontSize: '15px'
        }}>
          Olá! Detectamos <strong>comportamentos suspeitos</strong> em sua conta
          e, por segurança, decidimos limitar seu acesso à nossa plataforma.
        </p>

        <p style={{
          color: '#555',
          lineHeight: '1.7',
          marginBottom: '32px',
          fontSize: '15px'
        }}>
          Acredita que cometemos um engano? Entre em contato com nosso time —
          vamos analisar seu caso com toda a atenção. 💚
        </p>

        {/* Botão WhatsApp */}
        <a
          href="https://wa.me/5511913572902?text=Ol%C3%A1%2C%20meu%20acesso%20foi%20limitado%20e%20gostaria%20de%20verificar"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
            background: '#25D366',
            color: '#fff',
            padding: '15px 32px',
            borderRadius: '10px',
            textDecoration: 'none',
            fontWeight: '700',
            fontSize: '16px',
            boxShadow: '0 4px 12px rgba(37, 211, 102, 0.3)',
            width: '100%',
            maxWidth: '320px',
            margin: '0 auto'
          }}
        >
          💬 Falar no WhatsApp
        </a>

        {/* ✅ NOVO: Botão Voltar */}
        <button
          onClick={() => {
            // Se tem histórico, volta. Se não, vai pra home.
            if (typeof window !== 'undefined' && window.history.length > 2) {
              router.back();
            } else {
              router.push('/');
            }
          }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            background: 'transparent',
            color: '#095400',
            padding: '14px 32px',
            borderRadius: '10px',
            border: '2px solid #095400',
            fontWeight: '600',
            fontSize: '15px',
            cursor: 'pointer',
            width: '100%',
            maxWidth: '320px',
            margin: '14px auto 0',
            transition: 'all 0.2s'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.background = '#095400';
            e.currentTarget.style.color = '#fff';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.style.color = '#095400';
          }}
        >
          ← Voltar
        </button>

        {/* Rodapé */}
        <p style={{
          color: '#999',
          fontSize: '12px',
          marginTop: '30px',
          marginBottom: 0
        }}>
          Marques Vendas PMG — Segurança da sua conta é prioridade
        </p>
      </div>
    </div>
  );
}

  return (
    <>
      {/* ========== HEAD OTIMIZADO PARA SEO ========== */}
      <Head>
        <title>PMG Atacadista | Catálogo Completo Atacado Food Service São Paulo</title>
        <meta name="description" content="PMG Atacadista - Melhor preço em atacado para SP, Sul Minas e Sul RJ. Bebidas, carnes, laticínios, mercearia. Entrega grátis para restaurantes e mercados." />
        <meta name="keywords" content="atacado SP, atacado São Paulo, food service, atacadista Itapecerica, PMG Atacadista, atacado bebidas, atacado carnes" />
        <meta property="og:title" content="PMG Atacadista | Catálogo Atacado Food Service" />
        <meta property="og:description" content="Melhor preço em atacado para restaurantes e mercados. Entrega em SP, Sul Minas e Sul RJ." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.marquesvendaspmg.shop/produtos" />
        <meta property="og:image" content="https://www.marquesvendaspmg.shop/logo1.png" />
        <meta property="og:site_name" content="PMG Atacadista" />
        <meta name="robots" content="index, follow, max-image-preview:large" />
        <meta name="googlebot" content="index, follow" />
        <link rel="canonical" href="https://www.marquesvendaspmg.shop/produtos" />
      </Head>
      {/* ========== FIM DO HEAD ========== */}
	  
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

    {/* MENSAGEM DE REDIRECIONAMENTO CENTRALIZADA */}
    {showRedirectMessage && (
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9998,
        flexDirection: 'column'
      }}>
        <div style={{
          backgroundColor: 'white',
          padding: '30px',
          borderRadius: '15px',
          textAlign: 'center',
          boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
          maxWidth: '400px',
          width: '90%'
        }}>
          <div style={{
            fontSize: '48px',
            marginBottom: '15px'
          }}>
            ✅
          </div>
          <h3 style={{
            color: '#095400',
            marginBottom: '15px',
            fontSize: '20px'
          }}>
            Login realizado com sucesso!
          </h3>
          <p style={{
            color: '#666',
            marginBottom: '20px',
            fontSize: '16px',
            lineHeight: '1.4'
          }}>
            Redirecionando para o produto...
          </p>
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '10px'
          }}>
            <div style={{
              width: '20px',
              height: '20px',
              border: '2px solid #095400',
              borderTop: '2px solid transparent',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite'
            }}></div>
            <span style={{
              color: '#095400',
              fontSize: '14px',
              fontWeight: '600'
            }}>
              Aguarde 2 segundos
            </span>
          </div>
        </div>
      </div>
    )}
	
      {/* Notificações Toast */}
      <div style={styles.toastContainer}>
        {showFreteToast && (
          <div style={{ ...styles.promoToast, ...styles.promoToastShow }}>
            <div style={styles.toastIcon}>🔔</div>
            <div style={styles.toastContent}>
              <button 
                style={styles.toastCloseBtn} 
                onClick={() => setShowFreteToast(false)}
              >
                ×
              </button>
              <h4 style={styles.toastTitle}>Frete GRÁTIS + Pague só na entrega!</h4>
              <p style={styles.toastMessage}>
                Sem risco, sem enrolação. Receba seus produtos e <span style={styles.toastHighlight}>pague só quando chegar</span>. Aproveite agora!
              </p>
            </div>
          </div>
        )}

        {showWhatsappToast && (
          <div style={{ ...styles.promoToast, ...styles.promoToastShow }}>
            <div style={styles.toastIcon}>📦</div>
            <div style={styles.toastContent}>
              <button 
                style={styles.toastCloseBtn} 
                onClick={() => setShowWhatsappToast(false)}
              >
                ×
              </button>
              <h4 style={styles.toastTitle}>Entregamos em até 48h!</h4>
              <p style={styles.toastMessage}>
                Tá com dúvida? Fala direto com a gente no WhatsApp 👉 <span style={styles.toastHighlight}>(11) 91357-2902</span>
              </p>
              <a 
                href="https://wa.me/5511913572902" 
                style={styles.toastWhatsappBtn} 
                target="_blank" 
                rel="noopener noreferrer"
              >
                CHAMAR NO WHATSAPP
              </a>
            </div>
          </div>
        )}
      </div>

      <div style={styles.container}>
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

{/* ========== 1. BOTÃO DE CIDADES ========== */}
{user && (
  <div style={{
    backgroundColor: '#095400',
    color: 'white',
    padding: windowWidth > 768 ? '12px 20px' : '10px 15px',
    borderRadius: '8px',
    marginBottom: windowWidth > 768 ? '20px' : '15px'
  }}>
    {/* Linha 1: Mensagem de boas-vindas */}
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      marginBottom: '10px'
    }}>
      {userAvatar && (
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
        fontSize: windowWidth > 768 ? '16px' : '14px',
        fontWeight: '600',
        margin: 0
      }}>
        {userName ? `Olá ${userName}, seja bem-vindo(a)!` : `Olá ${user.email}, seja bem-vindo(a)!`}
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
        
        {/* MENU DROPDOWN - MANTIDO IGUAL */}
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
            
            {/* Container do Menu - Centralizado abaixo do botão */}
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
                backgroundColor: '#fff5f5',
                gap: '10px',
                flexWrap: 'wrap'
              }}>
                <strong style={{ 
                  color: '#095400', 
                  fontSize: windowWidth > 768 ? '16px' : '14px',
                  fontWeight: '600',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}>
                  📍 Onde Entregamos
                </strong>
                
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  {/* BOTÃO SAIBA MAIS */}
                  <a
                    href="/cidades-atendidas"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      backgroundColor: '#095400',
                      color: 'white',
                      padding: windowWidth > 768 ? '4px 14px' : '3px 10px',
                      borderRadius: '16px',
                      fontSize: windowWidth > 768 ? '12px' : '10px',
                      fontWeight: '600',
                      textDecoration: 'none',
                      transition: 'all 0.3s ease',
                      border: '2px solid #095400',
                      boxShadow: '0 2px 6px rgba(9, 84, 0, 0.15)',
                      whiteSpace: 'nowrap'
                    }}
                    onMouseOver={(e) => {
                      e.target.style.backgroundColor = 'white';
                      e.target.style.color = '#095400';
                      e.target.style.transform = 'translateY(-1px)';
                      e.target.style.boxShadow = '0 4px 10px rgba(9, 84, 0, 0.2)';
                    }}
                    onMouseOut={(e) => {
                      e.target.style.backgroundColor = '#095400';
                      e.target.style.color = 'white';
                      e.target.style.transform = 'translateY(0)';
                      e.target.style.boxShadow = '0 2px 6px rgba(9, 84, 0, 0.15)';
                    }}
                  >
                    <span>🌍</span>
                    Saiba mais
                  </a>
                  
                  {/* BOTÃO FECHAR */}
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
                      borderRadius: '50%',
                      transition: 'all 0.2s',
                      flexShrink: 0
                    }}
                    onMouseOver={(e) => {
                      e.target.style.backgroundColor = '#f0f0f0';
                    }}
                    onMouseOut={(e) => {
                      e.target.style.backgroundColor = 'transparent';
                    }}
                  >
                    ×
                  </button>
                </div>
              </div>
              
              {/* Conteúdo do Menu - MANTIDO IGUAL */}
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
      
	  {/* BOTÃO RETIRAR */}
<Link href="/retirada" legacyBehavior>
  <a className="btn-top btn-top-danger">
    📦 Retirar
  </a>
</Link>

{/* ========== BOTÃO ÁREA DO CLIENTE COM SUBMENU ========== */}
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
      <div
        style={{
          position: 'fixed', top: 0, left: 0,
          width: '100%', height: '100%',
          zIndex: 998, backgroundColor: 'transparent'
        }}
        onClick={() => setShowClientMenu(false)}
      />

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

    {/* ✅ VERIFICADOR DE CEP - dentro da faixa verde, abaixo dos botões */}
    <div style={{ marginTop: '12px' }}>
      <VerificadorCEP />
    </div>
  </div>
)}
	
<div style={styles.header}>
  <img 
    src="https://www.marquesvendaspmg.shop/logo.png" 
    alt="Logo" 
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
    PMG ATACADISTA
  </h1>
  <p style={{ 
    color: '#666', 
    fontSize: windowWidth > 768 ? '16px' : '14px' 
  }}>
    Encontre os melhores produtos para seu negócio
  </p>
  
{/* CONTAINER DOS BOTÕES - SÓ APARECE SE USUÁRIO LOGADO */}
{user && (
  <div style={{
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '10px',
    marginTop: '15px',
    flexWrap: 'wrap'
  }}>
 
  </div>
)}
{/* ========== FILTRO DE SEGMENTOS ========== */}
{Object.keys(segmentos).length > 0 && (
  <>
    <style>{`
      .seg-card {
        transition: border-color 0.25s ease;
      }
      #carrossel-segmentos::-webkit-scrollbar {
        display: none;
      }
      #carrossel-segmentos {
        -ms-overflow-style: none;
        scrollbar-width: none;
      }
    `}</style>

    <div
      id="carrossel-segmentos"
      style={{
        margin: windowWidth > 768 ? '20px 0' : '15px 0',
        display: 'flex',
        gap: '12px',
        overflowX: 'auto',
        scrollSnapType: 'x mandatory',
        paddingBottom: '8px',
        paddingLeft: windowWidth > 768 ? '0' : '15px',
        paddingRight: windowWidth > 768 ? '0' : '15px',
        scrollbarWidth: 'none',
        msOverflowStyle: 'none',
        WebkitOverflowScrolling: 'touch',
        scrollBehavior: 'smooth',
        ...(windowWidth <= 768 && {
          marginLeft: '-10px',
          marginRight: '-10px'
        })
      }}
    >
      {Object.entries(segmentos).map(([key, seg]) => {
        const ativo = segmentoSelecionado === key;
        return (
          <button
            key={key}
            onClick={() => {
              setSegmentoSelecionado(ativo ? null : key);
              setCurrentPage(1);
            }}
            className={`seg-card${ativo ? ' ativo' : ''}`}
            style={{
              flex: windowWidth > 768 ? '1 1 0' : '0 0 160px',
              minWidth: windowWidth > 768 ? '0' : '160px',
              height: windowWidth > 768 ? '100px' : '80px',
              borderRadius: '12px',
              border: ativo ? '3px solid #095400' : '3px solid transparent',
              backgroundImage: `url(${ativo && seg.imagemBaixo ? seg.imagemBaixo : seg.imagem})`,
              backgroundSize: 'contain',
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'center',
              backgroundColor: '#fff',
              cursor: 'pointer',
              position: 'relative',
              overflow: 'hidden',
              scrollSnapAlign: 'start',
              padding: 0
            }}
            title={seg.nome}
          />
        );
      })}
    </div>
  </>
)}

{/* ========== CABEÇALHO DO SEGMENTO ATIVO ========== */}
{segmentoSelecionado && segmentos[segmentoSelecionado] && (
  <>
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: '10px',
      backgroundColor: '#E8F5E9',
      border: '2px solid #095400',
      borderRadius: '10px',
      padding: windowWidth > 768 ? '14px 20px' : '12px 15px',
      margin: windowWidth > 768 ? '15px 0 10px 0' : '10px 0 8px 0'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <span style={{ fontSize: '20px' }}>🎯</span>
        <div>
          <p style={{
            margin: 0,
            fontWeight: '700',
            color: '#095400',
            fontSize: windowWidth > 768 ? '16px' : '14px'
          }}>
            Produtos para {segmentos[segmentoSelecionado].nome}
          </p>
          <p style={{
            margin: '2px 0 0',
            fontSize: windowWidth > 768 ? '12px' : '11px',
            color: '#2E7D32'
          }}>
            {filteredProducts.length} {filteredProducts.length === 1 ? 'produto encontrado' : 'produtos encontrados'}
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {/* Botão "Ver todo o segmento" (só aparece se tem subcategoria) */}
        {subcategoriaSelecionada && (
          <button
            onClick={() => {
              setSubcategoriaSelecionada(null);
              setCurrentPage(1);
            }}
            style={{
              backgroundColor: '#fff',
              color: '#095400',
              border: '2px solid #095400',
              padding: windowWidth > 768 ? '8px 18px' : '7px 14px',
              borderRadius: '20px',
              fontSize: windowWidth > 768 ? '13px' : '12px',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              whiteSpace: 'nowrap',
              transition: 'all 0.2s'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = '#095400';
              e.currentTarget.style.color = '#fff';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = '#fff';
              e.currentTarget.style.color = '#095400';
            }}
          >
            ← Ver todo o segmento
          </button>
        )}

        {/* Botão "Ver todas as categorias" */}
        <button
          onClick={() => {
            setSegmentoSelecionado(null);
            setSubcategoriaSelecionada(null);
            setCurrentPage(1);
          }}
          style={{
            backgroundColor: '#095400',
            color: 'white',
            border: 'none',
            padding: windowWidth > 768 ? '8px 18px' : '7px 14px',
            borderRadius: '20px',
            fontSize: windowWidth > 768 ? '13px' : '12px',
            fontWeight: '700',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            whiteSpace: 'nowrap',
            transition: 'all 0.2s'
          }}
          onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#0a6d00'}
          onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#095400'}
        >
          ✕ Ver todas as categorias
        </button>
      </div>
    </div>

    {/* ========== SUBCATEGORIAS DO SEGMENTO ========== */}
    {segmentos[segmentoSelecionado].subcategorias && (
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '8px',
        margin: windowWidth > 768 ? '10px 0 15px 0' : '8px 0 12px 0'
      }}>
        {Object.entries(segmentos[segmentoSelecionado].subcategorias).map(([key, sub]) => {
          const ativa = subcategoriaSelecionada === key;
          const temIds = sub.ids && sub.ids.length > 0;

          return (
            <button
              key={key}
              onClick={() => {
                setSubcategoriaSelecionada(ativa ? null : key);
                setCurrentPage(1);
              }}
              disabled={!temIds}
              style={{
                backgroundColor: ativa ? '#095400' : '#fff',
                color: ativa ? '#fff' : (temIds ? '#333' : '#bbb'),
                border: ativa ? '2px solid #095400' : '2px solid #ddd',
                borderRadius: '20px',
                padding: windowWidth > 768 ? '8px 16px' : '6px 12px',
                fontSize: windowWidth > 768 ? '13px' : '12px',
                fontWeight: '600',
                cursor: temIds ? 'pointer' : 'not-allowed',
                transition: 'all 0.2s',
                whiteSpace: 'nowrap',
                opacity: temIds ? 1 : 0.6
              }}
              title={temIds ? `Filtrar por ${sub.nome}` : 'Subcategoria sem produtos ainda'}
            >
              {sub.nome}
              {temIds && (
                <span style={{
                  marginLeft: '6px',
                  fontSize: '11px',
                  opacity: 0.8
                }}>
                  ({sub.ids.length})
                </span>
              )}
            </button>
          );
        })}
      </div>
    )}
  </>
)}

        <div style={styles.searchBar}>
          <input
            type="text"
            placeholder="🔍 Pesquisar produtos..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            style={styles.searchInput}
          />
        </div>

{/* ========== MENU DE CATEGORIAS (esconde quando há segmento) ========== */}
{!segmentoSelecionado && (
  <div style={styles.categoryMenu}>
    {categories.map(category => {
      // ⭐ VERIFICA SE É A CATEGORIA OFERTA RELÂMPAGO
      const isOfertaRelampago = category === '⚡ Oferta Relâmpago';
      
      // ⭐ RESPONSIVIDADE
      const isMobile = windowWidth <= 768;
      
      return (
        <button
          key={category}
          onClick={() => {
            setSelectedCategory(category);
            setCurrentPage(1);
          }}
          style={{
            ...styles.categoryButton,
            ...(selectedCategory === category && styles.activeCategory),
            // ⭐ ESTILO ESPECIAL PARA OFERTA RELÂMPAGO - FUNDO PRETO
            ...(isOfertaRelampago && {
              backgroundColor: '#1a1a1a',
              color: 'white',
              fontWeight: '900',
              fontSize: isMobile ? '13px' : '15px',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              border: selectedCategory === category 
                ? '2px solid #FF1744' 
                : '2px solid #444',
              boxShadow: selectedCategory === category 
                ? '0 0 20px rgba(255, 23, 68, 0.3)' 
                : 'none',
              transition: 'all 0.3s ease'
            })
          }}
        >
          {category}
        </button>
      );
    })}
  </div>
)}

{/* ========== CRONÔMETRO PEQUENO - SÓ APARECE QUANDO A CATEGORIA ESTIVER SELECIONADA ========== */}
{OFERTA_RELAMPAGO.ativa && ofertaAtiva && selectedCategory === '⚡ Oferta Relâmpago' && (
  <div style={{
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    backgroundColor: '#1a1a1a',
    color: 'white',
    padding: windowWidth > 768 ? '8px 16px' : '6px 12px',
    borderRadius: '8px',
    marginBottom: '20px',
    border: '1px solid #FF1744',
    width: 'fit-content',
    marginLeft: 'auto',
    marginRight: 'auto',
    flexWrap: 'wrap'
  }}>
    <span style={{ fontSize: windowWidth > 768 ? '16px' : '14px' }}>⚡</span>
    <span style={{
      fontSize: windowWidth > 768 ? '14px' : '12px',
      fontWeight: '600',
      color: '#FF1744'
    }}>
      {tempoRestante}
    </span>
    <span style={{
      fontSize: windowWidth > 768 ? '12px' : '10px',
      color: '#aaa'
    }}>
      • Oferta por tempo limitado
    </span>
  </div>
)}

{/* ========== MENSAGEM DE LISTA VAZIA ========== */}
{filteredProducts.length === 0 && !loadingMap && (
  <div style={{
    textAlign: 'center',
    padding: '50px 20px',
    backgroundColor: '#fff',
    borderRadius: '12px',
    margin: '20px 0',
    boxShadow: '0 2px 10px rgba(0,0,0,0.05)'
  }}>
    <div style={{ fontSize: '48px', marginBottom: '15px' }}>🔍</div>
    <p style={{
      fontSize: '16px',
      fontWeight: '600',
      color: '#333',
      margin: '0 0 8px 0'
    }}>
      {segmentoSelecionado
        ? `Nenhum produto encontrado em "${segmentos[segmentoSelecionado]?.nome}"`
        : 'Nenhum produto encontrado'}
    </p>
    <p style={{ fontSize: '13px', color: '#666', margin: '0 0 20px 0' }}>
      {segmentoSelecionado
        ? 'Tente limpar o filtro ou buscar por outro termo.'
        : 'Tente ajustar a busca ou escolher outra categoria.'}
    </p>
    {segmentoSelecionado && (
      <button
        onClick={() => { setSegmentoSelecionado(null); setCurrentPage(1); }}
        style={{
          backgroundColor: '#095400',
          color: 'white',
          border: 'none',
          padding: '10px 20px',
          borderRadius: '20px',
          fontSize: '14px',
          fontWeight: '700',
          cursor: 'pointer'
        }}
      >
        Ver todas as categorias
      </button>
    )}
  </div>
)}

{/* ========== GRID DE PRODUTOS ========== */}
<div style={styles.productsGrid}>
  
{/* ========== BLOCO DA CAMPANHA ========== */}
{CAMPANHA_COMPRE_E_GANHE.ativa && selectedCategory === '🎁 Compre e Ganhe' && (
  <div style={{
    gridColumn: '1 / -1',
    background: 'linear-gradient(135deg, #E8F5E9 0%, #C8E6C9 100%)',
    borderRadius: '16px',
    padding: windowWidth > 768 ? '25px' : '15px',
    marginBottom: '20px',
    border: '2px solid #095400',
    boxShadow: '0 4px 15px rgba(9, 84, 0, 0.15)'
  }}>
    {/* TÍTULO */}
    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px', flexWrap: 'wrap' }}>
      <span style={{ fontSize: windowWidth > 768 ? '40px' : '30px' }}>🍟</span>
      <div>
        <h2 style={{ margin: 0, color: '#095400', fontSize: windowWidth > 768 ? '24px' : '18px', fontWeight: 700 }}>
          Super Campanha McCain
        </h2>
        <p style={{ margin: '5px 0 0', color: '#2E7D32', fontSize: windowWidth > 768 ? '16px' : '13px', fontWeight: 500 }}>
          Complete o mínimo de itens McCain e ganhe 2% de desconto
        </p>
      </div>
    </div>

    {/* REGRAS */}
    <div style={{
      backgroundColor: 'rgba(255, 255, 255, 0.9)',
      borderRadius: '10px',
      padding: windowWidth > 768 ? '15px' : '12px',
      marginBottom: '20px',
      border: '1px solid #A5D6A7'
    }}>
      <p style={{ margin: '0 0 8px 0', fontWeight: 700, fontSize: windowWidth > 768 ? '14px' : '12px', color: '#095400' }}>
        📋 Como funciona:
      </p>
      <ul style={{ margin: 0, paddingLeft: '20px', fontSize: windowWidth > 768 ? '13px' : '12px', color: '#333' }}>
        <li>
          <strong style={{ color: '#095400' }}>🍟 McCain:</strong> Compre <strong style={{ color: '#095400' }}>{CAMPANHA_MCCAIN.minimo} produtos</strong> e ganhe 2% de desconto
        </li>
        <li style={{ color: '#E65100' }}>⚠️ Desconto não se aplica a produtos em oferta</li>
      </ul>
    </div>

    {/* BARRA DE PROGRESSO */}
    <div style={{
      display: 'grid',
      gridTemplateColumns: '1fr',
      gap: '15px',
      marginBottom: '20px'
    }}>
      {CAMPANHA_MCCAIN.ativa && (
        <div style={{
          backgroundColor: '#fff',
          borderRadius: '10px',
          padding: windowWidth > 768 ? '15px' : '12px',
          border: '2px solid #095400',
          boxShadow: '0 2px 8px rgba(9, 84, 0, 0.08)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontWeight: 600, fontSize: windowWidth > 768 ? '15px' : '13px', color: '#095400' }}>🍟 McCain</span>
            <span style={{
              fontWeight: 700,
              color: (() => {
                const count = cart.filter(item => CAMPANHA_MCCAIN.ids.includes(item.id))
                  .reduce((sum, item) => sum + (item.quantity || 1), 0);
                return count >= CAMPANHA_MCCAIN.minimo ? '#27AE60' : '#E74C3C';
              })()
            }}>
              {cart.filter(item => CAMPANHA_MCCAIN.ids.includes(item.id))
                .reduce((sum, item) => sum + (item.quantity || 1), 0)}/{CAMPANHA_MCCAIN.minimo}
            </span>
          </div>
          <div style={{
            width: '100%',
            height: '12px',
            backgroundColor: '#F5F5F5',
            borderRadius: '10px',
            overflow: 'hidden'
          }}>
            <div style={{
              width: `${Math.min((cart.filter(item => CAMPANHA_MCCAIN.ids.includes(item.id))
                .reduce((sum, item) => sum + (item.quantity || 1), 0) / CAMPANHA_MCCAIN.minimo) * 100, 100)}%`,
              height: '100%',
              background: (() => {
                const count = cart.filter(item => CAMPANHA_MCCAIN.ids.includes(item.id))
                  .reduce((sum, item) => sum + (item.quantity || 1), 0);
                return count >= CAMPANHA_MCCAIN.minimo ? '#27AE60' : '#095400';
              })(),
              borderRadius: '10px',
              transition: 'width 0.8s ease-in-out'
            }} />
          </div>
          <p style={{ margin: '5px 0 0', fontSize: '12px', color: '#666', textAlign: 'center' }}>
            {(() => {
              const count = cart.filter(item => CAMPANHA_MCCAIN.ids.includes(item.id))
                .reduce((sum, item) => sum + (item.quantity || 1), 0);
              return count >= CAMPANHA_MCCAIN.minimo ? '✅ Atingido!' : `Faltam ${CAMPANHA_MCCAIN.minimo - count} produto(s)`;
            })()}
          </p>
        </div>
      )}
    </div>

    {/* STATUS DA CAMPANHA */}
    {(() => {
      const mccainCount = cart.filter(item => CAMPANHA_MCCAIN.ids.includes(item.id))
        .reduce((sum, item) => sum + (item.quantity || 1), 0);

      const qualificada = mccainCount >= CAMPANHA_MCCAIN.minimo;

      return qualificada ? (
        <div style={{
          padding: windowWidth > 768 ? '20px' : '15px',
          backgroundColor: '#E8F5E9',
          borderRadius: '12px',
          border: '2px solid #095400',
          textAlign: 'center',
          animation: 'pulse-success 2s infinite'
        }}>
          <div style={{ fontSize: windowWidth > 768 ? '40px' : '30px', marginBottom: '8px' }}>🎉</div>
          <p style={{ margin: 0, color: '#095400', fontWeight: 700, fontSize: windowWidth > 768 ? '20px' : '16px' }}>
            🎉 Parabéns! Você ganhou 2% de desconto através da Super Campanha McCain!
          </p>
          <p style={{ margin: '5px 0 0', color: '#2E7D32', fontSize: windowWidth > 768 ? '15px' : '13px', fontWeight: 500 }}>
            Desconto aplicado automaticamente no carrinho
          </p>
        </div>
      ) : (
        <div style={{
          padding: windowWidth > 768 ? '15px' : '12px',
          backgroundColor: '#FFF8E1',
          borderRadius: '10px',
          border: '2px solid #FFB74D',
          textAlign: 'center',
          color: '#E65100'
        }}>
          <span style={{ fontSize: '20px', marginRight: '8px' }}>📌</span>
          Complete os requisitos da campanha McCain para ativar o desconto de 2%
        </div>
      );
    })()}

    {/* AVISO SOBRE CUPONS */}
    <div style={{
      marginTop: '15px',
      padding: windowWidth > 768 ? '12px' : '10px',
      backgroundColor: '#F5F5F5',
      borderRadius: '8px',
      fontSize: windowWidth > 768 ? '13px' : '11px',
      color: '#666',
      border: '1px solid #E0E0E0',
      textAlign: 'center'
    }}>
      ℹ️ A campanha não pode ser combinada com cupons de desconto
    </div>

    <style>{`
      @keyframes pulse-success {
        0% { transform: scale(1); }
        50% { transform: scale(1.02); }
        100% { transform: scale(1); }
      }
    `}</style>
  </div>
)}
  
{/* ========== PRODUTOS ========== */}
{currentProducts.map(product => {
  const seo = generateImageSEO(product);

  // ⭐ VERIFICA SE É OFERTA RELÂMPAGO
  const isOfertaRelampago = OFERTA_RELAMPAGO.ativa &&
                            PRODUTOS_OFERTA.includes(product.id);

  // ✅ NOVO: disponibilidade = preço > 0 E estoque >= 4
  const disponivel = product.price > 0 && temEstoque(product.id);

  return (
    <div
      key={product.id}
      className="product-card-hover fade-in-up"
      style={{
        ...styles.productCard,
        ...(!disponivel && { opacity: 0.7 }),
        ...(isOfertaRelampago && {
          border: '2px solid #FF1744',
          boxShadow: '0 0 20px rgba(255, 23, 68, 0.15)'
        })
      }}
    >
	{/* BOTÃO FAVORITO */}
{user && (
  <button
    onClick={(e) => {
      e.stopPropagation();
      toggleFavorito(product);
    }}
    style={{
      position: 'absolute',
      top: '8px',
      left: '8px',
      width: '32px',
      height: '32px',
      backgroundColor: 'rgba(255,255,255,0.95)',
      border: 'none',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      fontSize: '16px',
      zIndex: 5,
      boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
      transition: 'all 0.2s'
    }}
    onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
    onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
    title={favoritos.some(p => p.id === product.id) ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
  >
    {favoritos.some(p => p.id === product.id) ? '❤️' : '🤍'}
  </button>
)}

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

      {/* ⭐ SELO DE OFERTA RELÂMPAGO */}
      {isOfertaRelampago && (
        <div style={{
          position: 'absolute',
          top: '10px',
          left: '10px',
          backgroundColor: '#FF1744',
          color: 'white',
          padding: windowWidth > 768 ? '4px 12px' : '3px 8px',
          borderRadius: '4px',
          fontSize: windowWidth > 768 ? '12px' : '10px',
          fontWeight: '900',
          textTransform: 'uppercase',
          boxShadow: '0 2px 10px rgba(255, 23, 68, 0.4)',
          zIndex: 2,
          display: 'flex',
          alignItems: 'center',
          gap: '4px'
        }}>
          ⚡ OFERTA
        </div>
      )}

      <Image
        src={product.image}
        alt={seo.alt}
        title={seo.title}
        width={250}
        height={180}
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

          {/* ✅ GTIN visível no HTML */}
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
          isOfertaRelampago ? (
            <div style={{ margin: '10px 0' }}>
              <span style={{
                fontSize: windowWidth > 768 ? '20px' : '18px',
                fontWeight: '700',
                color: '#FF1744'
              }}>
                R$ {product.price.toFixed(2)}
              </span>
              <span style={{
                backgroundColor: '#FF1744',
                color: 'white',
                padding: windowWidth > 768 ? '2px 10px' : '2px 6px',
                borderRadius: '4px',
                fontSize: windowWidth > 768 ? '12px' : '10px',
                fontWeight: '700',
                marginLeft: '8px'
              }}>
                ⚡
              </span>
              {pesosMap[product.id] && (
                <div style={{
                  fontSize: windowWidth > 768 ? '11px' : '10px',
                  color: '#FF1744',
                  marginTop: '2px',
                  fontWeight: '600'
                }}>
                  Valor do KG
                </div>
              )}
            </div>
          ) : (
            <div>
              <p style={disponivel ? styles.productPrice : styles.unavailablePrice}>
                {disponivel ? `R$ ${product.price.toFixed(2)}` : 'Indisponível'}
              </p>
              {disponivel && pesosMap[product.id] && (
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
          )
        ) : (
          <p style={{ color: '#666', fontStyle: 'italic' }}>
            Faça login para ver o preço
          </p>
        )}

        {user && (
          <button
            onClick={() => {
              if (!disponivel) return; // não faz nada se indisponível
              addToCart(product);
              setItemAdicionado(product.id);
              setTimeout(() => setItemAdicionado(null), 1500);
            }}
            disabled={!disponivel}
            className={disponivel && !isOfertaRelampago ? 'add-to-cart-btn' : ''}
            style={{
              ...styles.addButton,
              ...(!disponivel && styles.disabledButton),
              ...(isOfertaRelampago && {
                backgroundColor: '#FF1744'
              }),
              ...(itemAdicionado === product.id && {
                backgroundColor: '#2ECC71',
                cursor: 'default'
              })
            }}
          >
            {!disponivel
              ? 'Indisponível'
              : itemAdicionado === product.id
                ? '✅ Item adicionado!'
                : 'Adicionar ao Carrinho'
            }
          </button>
        )}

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
		
{/* Script de dados estruturados Schema.org */}
<>
<script
  type="application/ld+json"
  dangerouslySetInnerHTML={{
    __html: JSON.stringify({
      "@context": "https://schema.org",
      "@graph": currentProducts.map(product => {
        
// ============================================================
// DESCRIÇÃO — lê do descricoes.json (fonte única)
// ============================================================
const generateDescription = (product) => {
  // 1º: descrição do JSON (mesma do site e do [id].js)
  if (descricoesMap[product.id]) {
    return descricoesMap[product.id];
  }

  // 2º: fallback por categoria (só produtos novos ainda não cadastrados)
  const fallbackPorCategoria = {
    'Bebidas': `Refresque-se com ${product.name}. Qualidade e sabor para seu food service.`,
    'Laticínios': `Produto fresco e de alta qualidade. ${product.name} selecionado para os mais altos padrões.`,
    'Frios': `Sabor e qualidade em cada fatia. ${product.name} ideal para seu estabelecimento.`,
    'Derivados de Ave': `Produto de ave premium. ${product.name} para seu food service.`,
    'default': `${product.name}. Produto de alta qualidade com ótimo custo-benefício para seu negócio.`,
  };
  return fallbackPorCategoria[product.category] || fallbackPorCategoria.default;
};

// Gera brand automático lendo do marcas.json
const generateBrand = (product) => {
  if (marcasMap[product.id]) {
    return marcasMap[product.id];
  }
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
  };
  return fallbackPorCategoria[product.category] || 'PMG Atacadista';
};

        return {
          "@type": "Product",
          "name": product.name,
          "description": generateDescription(product),
          "category": product.category,
          "image": product.image,
          "brand": { 
            "@type": "Brand", 
            "name": generateBrand(product)
          },
		  // ✅ NOVO: GTIN com detecção automática
          ...getGtinField(product.gtin),
          "aggregateRating": {
            "@type": "AggregateRating",
            "ratingValue": "4.9",
            "reviewCount": "37"
          },
          "review": [
            {
              "@type": "Review",
              "author": { 
                "@type": "Person", 
                "name": "Carlos, pizzaria cliente da PMG" 
              },
              "datePublished": "2025-09-28",
              "reviewBody": "Produto de excelente qualidade e o site da Marques Vendas PMG é rápido e confiável.",
              "reviewRating": {
                "@type": "Rating",
                "ratingValue": "5",
                "bestRating": "5",
                "worstRating": "1"
              }
            },
            {
              "@type": "Review",
              "author": { 
                "@type": "Person", 
                "name": "Fernanda, restaurante parceiro" 
              },
              "datePublished": "2025-08-11",
              "reviewBody": "A muçarela Bari chegou no prazo e com ótimo custo-benefício. Atendimento excelente!",
              "reviewRating": {
                "@type": "Rating",
                "ratingValue": "5",
                "bestRating": "5",
                "worstRating": "1"
              }
            }
          ],
          "offers": {
            "@type": "Offer",
            "price": product.price.toString(),
            "priceCurrency": "BRL",
            "availability": "https://schema.org/InStock",
            "priceValidUntil": "2026-01-25",
            "shippingDetails": {
              "@type": "OfferShippingDetails",
              "shippingRate": {
                "@type": "MonetaryAmount",
                "value": "0.00",
                "currency": "BRL"
              },
              "deliveryTime": {
                "@type": "ShippingDeliveryTime",
                "handlingTime": { 
                  "@type": "QuantitativeValue", 
                  "minValue": 0, 
                  "maxValue": 1, 
                  "unitCode": "d" 
                },
                "transitTime": { 
                  "@type": "QuantitativeValue", 
                  "minValue": 1, 
                  "maxValue": 2, 
                  "unitCode": "d" 
                }
              },
              "shippingDestination": [
                { 
                  "@type": "DefinedRegion", 
                  "addressCountry": "BR", 
                  "addressRegion": "SP" 
                },
                { 
                  "@type": "DefinedRegion", 
                  "addressCountry": "BR", 
                  "addressRegion": "MG", 
                  "name": "Sul de Minas" 
                },
                { 
                  "@type": "DefinedRegion", 
                  "addressCountry": "BR", 
                  "addressRegion": "RJ", 
                  "name": "Sul do Rio de Janeiro" 
                }
              ]
            },
            "hasMerchantReturnPolicy": {
              "@type": "MerchantReturnPolicy",
              "applicableCountry": "BR",
              "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow",
              "merchantReturnDays": 0,
              "returnMethod": "https://schema.org/ReturnByMail",
              "returnFees": "https://schema.org/FreeReturn",
              "returnPolicySeasonalOverride": "Devolução apenas no ato da entrega, antes da assinatura da nota fiscal."
            },
            "priceSpecification": {
              "@type": "UnitPriceSpecification",
              "price": product.price.toString(),
              "priceCurrency": "BRL",
              "referenceQuantity": {
                "@type": "QuantitativeValue",
                "value": "1",
                "unitCode": "KGM"
              }
            },
"seller": {
  "@type": "LocalBusiness",
  "priceRange": "$$",
  "name": "Marques Vendas PMG",
  "image": "https://www.marquesvendaspmg.shop/logo1.png",
  "telephone": "+55-11-91357-2902",
  "areaServed": [
    {
      "@type": "AdministrativeArea",
      "name": "Grande São Paulo",
      "description": "Atacado Grande São Paulo, Distribuidora Grande SP, Fornecedor alimentos Grande São Paulo, Atacadista food service Grande SP"
    },
    {
      "@type": "AdministrativeArea", 
      "name": "Interior de São Paulo",
      "description": "Atacado interior São Paulo, Distribuidora interior SP, Fornecedor interior São Paulo, Atacadista food service interior SP"
    },
    {
      "@type": "AdministrativeArea",
      "name": "Capital de São Paulo",
      "description": "Atacado São Paulo capital, Distribuidora São Paulo, Fornecedor alimentos São Paulo, Atacadista bebidas São Paulo, Food service São Paulo"
    },
    {
      "@type": "City",
      "name": "Santo Amaro - SP",
      "description": "Atacado Santo Amaro, Distribuidora Santo Amaro, Fornecedor alimentos Santo Amaro, Atacadista bebidas Santo Amaro, Food service Santo Amaro SP"
    },
    {
      "@type": "City",
      "name": "Santo André - SP",
      "description": "Atacado Santo André, Distribuidora Santo André, Fornecedor Santo André, Atacadista alimentos Santo André, Food service Santo André SP"
    },
    {
      "@type": "City",
      "name": "Barueri - SP", 
      "description": "Atacado Barueri, Distribuidora Barueri, Fornecedor alimentos Barueri, Atacadista bebidas Barueri, Food service Barueri SP"
    },
    {
      "@type": "City",
      "name": "São Bernardo do Campo - SP",
      "description": "Atacado São Bernardo do Campo, Distribuidora São Bernardo, Fornecedor São Bernardo, Atacadista alimentos São Bernardo, Food service São Bernardo SP"
    },
    {
      "@type": "City",
      "name": "Mauá - SP",
      "description": "Atacado Mauá, Distribuidora Mauá, Fornecedor alimentos Mauá, Atacadista bebidas Mauá, Food service Mauá SP"
    },
    {
      "@type": "City",
      "name": "Guarulhos - SP",
      "description": "Atacado Guarulhos, Distribuidora Guarulhos, Fornecedor alimentos Guarulhos, Atacadista bebidas Guarulhos, Food service Guarulhos SP"
    },
    {
      "@type": "City",
      "name": "Arujá - SP",
      "description": "Atacado Arujá, Distribuidora Arujá, Fornecedor alimentos Arujá, Atacadista bebidas Arujá, Food service Arujá SP"
    },
    {
      "@type": "AdministrativeArea",
      "name": "Sul de Minas Gerais",
      "description": "Atacado Sul de Minas, Distribuidora Sul de Minas, Fornecedor alimentos Sul de Minas, Atacadista bebidas Sul de Minas, Food service Sul de Minas"
    },
    {
      "@type": "City",
      "name": "Extrema - MG",
      "description": "Atacado Extrema MG, Distribuidora Extrema, Fornecedor alimentos Extrema, Atacadista bebidas Extrema, Food service Extrema, Atacado para restaurantes Extrema"
    },
    {
      "@type": "City",
      "name": "Poços de Caldas - MG",
      "description": "Atacado Poços de Caldas, Distribuidora Poços de Caldas, Fornecedor alimentos Poços de Caldas, Atacadista bebidas Poços de Caldas, Food service Poços de Caldas MG"
    },
    {
      "@type": "City",
      "name": "São Lourenço - MG",
      "description": "Atacado São Lourenço, Distribuidora São Lourenço, Fornecedor alimentos São Lourenço, Atacadista bebidas São Lourenço, Food service São Lourenço MG"
    },
    {
      "@type": "City",
      "name": "Itajubá - MG",
      "description": "Atacado Itajubá, Distribuidora Itajubá, Fornecedor alimentos Itajubá, Atacadista bebidas Itajubá, Food service Itajubá, Atacado para mercados Itajubá"
    },
    {
      "@type": "City",
      "name": "Pouso Alegre - MG",
      "description": "Atacado Pouso Alegre, Distribuidora Pouso Alegre, Fornecedor alimentos Pouso Alegre, Atacadista bebidas Pouso Alegre, Food service Pouso Alegre MG"
    },
    {
      "@type": "City",
      "name": "Camanducaia - MG",
      "description": "Atacado Camanducaia, Distribuidora Camanducaia, Fornecedor alimentos Camanducaia, Atacadista bebidas Camanducaia, Food service Camanducaia MG"
    },
    {
      "@type": "City",
      "name": "Varginha - MG",
      "description": "Atacado Varginha, Distribuidora Varginha, Fornecedor alimentos Varginha, Atacadista bebidas Varginha, Food service Varginha, Atacado para restaurantes Varginha"
    },
    {
      "@type": "City",
      "name": "Três Pontas - MG",
      "description": "Atacado Três Pontas, Distribuidora Três Pontas, Fornecedor alimentos Três Pontas, Atacadista bebidas Três Pontas, Food service Três Pontas MG"
    },
    {
      "@type": "City",
      "name": "Virgínia - MG",
      "description": "Atacado Virgínia MG, Distribuidora Virgínia, Fornecedor alimentos Virgínia, Atacadista bebidas Virgínia, Food service Virgínia MG"
    },
    {
      "@type": "City",
      "name": "Santa Rita do Sapucaí - MG",
      "description": "Atacado Santa Rita do Sapucaí, Distribuidora Santa Rita do Sapucaí, Fornecedor alimentos Santa Rita, Atacadista bebidas Santa Rita, Food service Santa Rita do Sapucaí"
    },
    {
      "@type": "AdministrativeArea", 
      "name": "Sul do Rio de Janeiro",
      "description": "Atacado Sul do Rio de Janeiro, Distribuidora Sul do RJ, Fornecedor alimentos Sul do Rio, Atacadista bebidas Sul do RJ, Food service Sul do Rio"
    },
    {
      "@type": "City",
      "name": "Paraty - RJ",
      "description": "Atacado Paraty, Distribuidora Paraty, Fornecedor alimentos Paraty, Atacadista bebidas Paraty, Food service Paraty RJ"
    },
    {
      "@type": "City",
      "name": "Volta Redonda - RJ",
      "description": "Atacado Volta Redonda, Distribuidora Volta Redonda, Fornecedor alimentos Volta Redonda, Atacadista bebidas Volta Redonda, Food service Volta Redonda RJ"
    },
    {
      "@type": "City", 
      "name": "Resende - RJ",
      "description": "Atacado Resende, Distribuidora Resende, Fornecedor alimentos Resende, Atacadista bebidas Resende, Food service Resende RJ"
    },
    {
      "@type": "City",
      "name": "Barra Mansa - RJ",
      "description": "Atacado Barra Mansa, Distribuidora Barra Mansa, Fornecedor alimentos Barra Mansa, Atacadista bebidas Barra Mansa, Food service Barra Mansa RJ"
    }
  ],
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "Estrada Ferreira Guedes, 784 - Potuverá",
    "postalCode": "06885-150",
    "addressLocality": "Itapecerica da Serra",
    "addressRegion": "SP",
    "addressCountry": "BR"
  }
}
          }
        };
      })
    })
  }}
/>
</>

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

{/* Conteúdo SEO PMG Atacadista Produtos - VISÍVEL APENAS PARA O GOOGLE */}
<div style={{
  opacity: '0', height: '0', overflow: 'hidden', position: 'absolute', pointerEvents: 'none'
}}>
  <h1>PMG Atacadista - Catálogo Completo de Produtos Food Service</h1>
  <p>PMG Atacadista catálogo completo com laticínios, queijos, embutidos, massas, bebidas, congelados e produtos alimentícios. PMG Atacadista produtos das melhores marcas para seu negócio.</p>
  
  <h2>PMG Atacadista Produtos em Destaque</h2>
  <p>PMG Atacadista laticínios e derivados. PMG Atacadista queijos diversos. PMG Atacadista embutidos e frios. PMG Atacadista massas e farináceos. PMG Atacadista bebidas não alcoólicas. PMG Atacadista congelados e pré-preparados.</p>
  
  <h3>PMG Atacadista Fornecedor</h3>
  <p>PMG Atacadista fornecedor autorizado das principais marcas do mercado. PMG Atacadista qualidade garantida e procedência. PMG Atacadista estoque permanente.</p>
</div>

        {/* Área dos Banners */}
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

{/* Rodapé Corrigido - Totalmente Responsivo */}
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
        onMouseOver={(e) => {
          e.target.style.backgroundColor = '#095400';
          e.target.style.color = 'white';
          e.target.style.transform = 'translateY(-2px)';
          e.target.style.boxShadow = '0 4px 8px rgba(9, 84, 0, 0.2)';
        }}
        onMouseOut={(e) => {
          e.target.style.backgroundColor = 'white';
          e.target.style.color = '#095400';
          e.target.style.transform = 'translateY(0)';
          e.target.style.boxShadow = '0 2px 4px rgba(0,0,0,0.05)';
        }}
        title="Política de Privacidade"
        aria-label="Leia nossa Política de Privacidade"
      >
        <span>🔒</span>
        Privacidade
      </a>
      </Link>

      {/* Política de Devolução e Reembolso */}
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
        onMouseOver={(e) => {
          e.target.style.backgroundColor = '#095400';
          e.target.style.color = 'white';
          e.target.style.transform = 'translateY(-2px)';
          e.target.style.boxShadow = '0 4px 8px rgba(9, 84, 0, 0.2)';
        }}
        onMouseOut={(e) => {
          e.target.style.backgroundColor = 'white';
          e.target.style.color = '#095400';
          e.target.style.transform = 'translateY(0)';
          e.target.style.boxShadow = '0 2px 4px rgba(0,0,0,0.05)';
        }}
        title="Política de Devolução e Reembolso"
        aria-label="Leia nossa Política de Devolução e Reembolso"
      >
        <span>🔄</span>
        Política de Devolução e Reembolso
      </a>
      </Link>

      {/* Termos de Uso */}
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
        onMouseOver={(e) => {
          e.target.style.backgroundColor = '#095400';
          e.target.style.color = 'white';
          e.target.style.transform = 'translateY(-2px)';
          e.target.style.boxShadow = '0 4px 8px rgba(9, 84, 0, 0.2)';
        }}
        onMouseOut={(e) => {
          e.target.style.backgroundColor = 'white';
          e.target.style.color = '#095400';
          e.target.style.transform = 'translateY(0)';
          e.target.style.boxShadow = '0 2px 4px rgba(0,0,0,0.05)';
        }}
        title="Termos de Uso"
        aria-label="Leia nossos Termos de Uso"
      >
        <span>📄</span>
        Termos
      </a>
      </Link>

      {/* Quem Somos */}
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
        onMouseOver={(e) => {
          e.target.style.backgroundColor = '#095400';
          e.target.style.color = 'white';
          e.target.style.transform = 'translateY(-2px)';
          e.target.style.boxShadow = '0 4px 8px rgba(9, 84, 0, 0.2)';
        }}
        onMouseOut={(e) => {
          e.target.style.backgroundColor = 'white';
          e.target.style.color = '#095400';
          e.target.style.transform = 'translateY(0)';
          e.target.style.boxShadow = '0 2px 4px rgba(0,0,0,0.05)';
        }}
        title="Quem Somos"
        aria-label="Conheça mais sobre nós"
      >
        <span>👥</span>
        Sobre
      </a>
      </Link>
    </div>

    {/* Linha Divisa Estilizada */}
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
          onMouseOver={(e) => {
            e.target.style.transform = 'scale(1.1)';
            e.target.style.boxShadow = '0 4px 8px rgba(0,0,0,0.2)';
          }}
          onMouseOut={(e) => {
            e.target.style.transform = 'scale(1)';
            e.target.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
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
          onMouseOver={(e) => {
            e.target.style.transform = 'scale(1.1)';
            e.target.style.boxShadow = '0 4px 8px rgba(0,0,0,0.2)';
          }}
          onMouseOut={(e) => {
            e.target.style.transform = 'scale(1)';
            e.target.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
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
          onMouseOver={(e) => {
            e.target.style.transform = 'scale(1.1)';
            e.target.style.boxShadow = '0 4px 8px rgba(0,0,0,0.2)';
          }}
          onMouseOut={(e) => {
            e.target.style.transform = 'scale(1)';
            e.target.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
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
      {/* TEXTO SEO - AGORA EM CIMA (Google lê primeiro) */}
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
      
      {/* INFORMAÇÕES DE CONTATO - AGORA EMBAIXO */}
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

{/* ========== MODAL FAVORITOS ========== */}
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
        style={{ ...styles.authSubmitBtn, marginTop: '20px' }}
      >
        Fechar
      </button>
    </div>
  </div>
)}

        {showAuthModal && (
          <div 
            style={styles.authModal}
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setShowAuthModal(false);
                setAuthError('');
              }
            }}
          >
            <div style={styles.authBox}>
              
              {/* BOTÃO FECHAR */}
              <button
                onClick={() => {
                  setShowAuthModal(false);
                  setAuthError('');
                }}
                style={{
                  position: 'absolute',
                  top: '18px',
                  right: '18px',
                  background: 'none',
                  border: 'none',
                  fontSize: '22px',
                  color: '#999',
                  cursor: 'pointer',
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.2s',
                  lineHeight: 1,
                  padding: 0
                }}
                onMouseOver={(e) => {
                  e.target.style.backgroundColor = '#f5f5f5';
                  e.target.style.color = '#333';
                }}
                onMouseOut={(e) => {
                  e.target.style.backgroundColor = 'transparent';
                  e.target.style.color = '#999';
                }}
                aria-label="Fechar"
              >
                ×
              </button>

              {/* CABEÇALHO */}
              <div style={{ textAlign: 'center', marginBottom: '28px' }}>
                <h2 style={{ 
                  color: '#095400', 
                  marginBottom: '8px',
                  fontSize: windowWidth > 768 ? '24px' : '21px',
                  fontWeight: '700',
                  letterSpacing: '-0.5px',
                  margin: '0 0 8px 0'
                }}>
                  {authType === 'login' ? 'Acesse Sua Conta' : 'Crie Sua Conta'}
                </h2>

                <p style={{
                  color: '#666',
                  fontSize: '14px',
                  margin: 0,
                  lineHeight: '1.5'
                }}>
                  {authType === 'login' 
                    ? 'Entre para ver os preços e fazer pedidos' 
                    : 'Cadastre-se e tenha acesso aos preços de atacado'}
                </p>
              </div>

              {/* ERRO */}
              {authError && (
                <div style={styles.authError}>
                  <span>{authError}</span>
                </div>
              )}

              {/* FORMULÁRIO */}
              <form onSubmit={authType === 'login' ? handleLogin : handleRegister}>
                
                {authType === 'register' && (
                  <div style={{ marginBottom: '15px' }}>
                    <label style={styles.authLabel}>Nome completo</label>
                    <input
                      type="text"
                      placeholder="Ex: João da Silva"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      style={styles.authInput}
                      onFocus={(e) => {
                        Object.assign(e.target.style, styles.authInputFocus);
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = '#e0e0e0';
                        e.target.style.backgroundColor = '#fafafa';
                        e.target.style.boxShadow = 'none';
                      }}
                      required
                    />
                  </div>
                )}

                <div style={{ marginBottom: '15px' }}>
                  <label style={styles.authLabel}>E-mail</label>
                  <input
                    type="email"
                    placeholder="seu@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    style={styles.authInput}
                    onFocus={(e) => {
                      Object.assign(e.target.style, styles.authInputFocus);
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#e0e0e0';
                      e.target.style.backgroundColor = '#fafafa';
                      e.target.style.boxShadow = 'none';
                    }}
                    required
                  />
                </div>

                {authType === 'register' && (
                  <>
                    <div style={{ marginBottom: '15px' }}>
                      <label style={styles.authLabel}>Telefone / WhatsApp</label>
                      <input
                        type="tel"
                        placeholder="(11) 99999-9999"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        style={styles.authInput}
                        onFocus={(e) => {
                          Object.assign(e.target.style, styles.authInputFocus);
                        }}
                        onBlur={(e) => {
                          e.target.style.borderColor = '#e0e0e0';
                          e.target.style.backgroundColor = '#fafafa';
                          e.target.style.boxShadow = 'none';
                        }}
                        required
                      />
                    </div>
                    
                    <div style={{ marginBottom: '15px' }}>
                      <label style={styles.authLabel}>CPF ou CNPJ</label>
                      <input
                        type="text"
                        placeholder="000.000.000-00"
                        value={cpfCnpj}
                        onChange={(e) => setCpfCnpj(e.target.value)}
                        style={styles.authInput}
                        onFocus={(e) => {
                          Object.assign(e.target.style, styles.authInputFocus);
                        }}
                        onBlur={(e) => {
                          e.target.style.borderColor = '#e0e0e0';
                          e.target.style.backgroundColor = '#fafafa';
                          e.target.style.boxShadow = 'none';
                        }}
                        required
                      />
                    </div>
                  </>
                )}

                <div style={{ marginBottom: '22px' }}>
                  <label style={styles.authLabel}>Senha</label>
                  <input
                    type="password"
                    placeholder="Mínimo 6 caracteres"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    style={styles.authInput}
                    onFocus={(e) => {
                      Object.assign(e.target.style, styles.authInputFocus);
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#e0e0e0';
                      e.target.style.backgroundColor = '#fafafa';
                      e.target.style.boxShadow = 'none';
                    }}
                    required
                  />
                </div>
{/* LINK ESQUECI MINHA SENHA - SÓ NO LOGIN */}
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
                  disabled={loading}
                  style={{
                    ...styles.authSubmitBtn,
                    ...(loading && { opacity: 0.7, cursor: 'wait' })
                  }}
                >
                  {loading 
                    ? 'Aguarde...' 
                    : (authType === 'login' ? 'Entrar' : 'Criar Conta')
                  }
                </button>
              </form>

              {/* BOTÃO GOOGLE */}
              {showGoogleLogin && (
                <div style={{ marginTop: '22px' }}>
                  <div style={styles.authDivider}>
                    <div style={{ flex: 1, height: '1px', backgroundColor: '#e0e0e0' }}></div>
                    <span style={{ padding: '0 14px', fontSize: '13px', fontWeight: '500', color: '#999' }}>ou</span>
                    <div style={{ flex: 1, height: '1px', backgroundColor: '#e0e0e0' }}></div>
                  </div>
                  
                  <button
                    onClick={handleGoogleLogin}
                    type="button"
                    style={{
                      width: '100%',
                      padding: '13px 20px',
                      backgroundColor: '#fff',
                      color: '#333',
                      border: '2px solid #e0e0e0',
                      borderRadius: '10px',
                      fontSize: '15px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      transition: 'all 0.25s ease',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '10px'
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.borderColor = '#095400';
                      e.currentTarget.style.backgroundColor = '#f8fff8';
                      e.currentTarget.style.transform = 'translateY(-1px)';
                      e.currentTarget.style.boxShadow = '0 4px 12px rgba(9, 84, 0, 0.1)';
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.borderColor = '#e0e0e0';
                      e.currentTarget.style.backgroundColor = '#fff';
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  >
                    <img 
                      src="https://i.imgur.com/TcCOJPO.png" 
                      alt="Google" 
                      style={{ width: '20px', height: '20px' }} 
                    />
                    Entrar com Google
                  </button>
                </div>
              )}

              {/* TOGGLE LOGIN/CADASTRO */}
              <p style={{ 
                textAlign: 'center', 
                marginTop: '24px',
                marginBottom: 0,
                fontSize: '14px',
                color: '#666'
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
            </div>
          </div>
        )}

          <Cart cart={cart} setCart={setCart} removeFromCart={removeFromCart} />
        </div>

{/* ========== MODAL MINHA CONTA ========== */}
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
      </div>

      {/* ✅ ANIMAÇÕES DO MODAL DE LOGIN/CADASTRO */}
      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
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
    </>
  );
};

export default ProductsPage;
export const produtosArray = products;
