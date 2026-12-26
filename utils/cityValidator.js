// ========== FUNÇÃO PARA NORMALIZAR TEXTOS (REMOVER ACENTOS E MAIÚSCULAS) ========== //
const normalizarTexto = (texto) => {
  if (!texto) return '';
  
  // Remove acentos
  const semAcentos = texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  
  // Remove caracteres especiais, espaços extras e converte para maiúsculo
  return semAcentos
    .toUpperCase()
    .trim()
    .replace(/\s+/g, ' ') // Remove espaços extras
    .replace(/[^A-Z0-9 ]/g, ''); // Remove caracteres especiais
};

// ========== CIDADES ATENDIDAS ========== //
const citiesData = {
  sp: {
    title: "🏢 Estado de São Paulo",
    regions: [
      // 🔥 ADICIONADO: SÃO PAULO CAPITAL
      'SÃO PAULO - SP',
      'SAO PAULO - SP',
      'CAPITAL - SP',
      
      // ZONAS DE SÃO PAULO (já existentes)
      'ZONA CENTRAL 1', 'ZONA CENTRAL 2', 'ZONA CENTRAL 3',
      'ZONA LESTE 1', 'ZONA LESTE 2', 'ZONA LESTE 3',
      'ZONA NORTE 1', 'ZONA NORTE 2', 'ZONA NORTE 3',
      'ZONA OESTE 1',
      'ZONA SUL 1', 'ZONA SUL 2', 'ZONA SUL 3 - AR 1', 'ZONA SUL 3 - AR 2',
      'ZONA SUL 3 - AR 3', 'ZONA SUL 3A', 'ZONA SUL 3B', 'ZONA SUL 4',
      
      // Resto das cidades de SP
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
      'PORTO FERREIRA', 'POTIM', 'POTIRENDABA', 'PRADÓPOLIS', 'PRAIA GRANDE', 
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
      'VOTORANTIM', 'VOTUPORANGA'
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
      'SÃO LOURENÇO', 'SÃO SEBASTIÃO DO PARAÍSO', 'TRÊS PONTAS', 'VARGINHA', 'VIRGÍNIA'
    ]
  }
};

// ========== CRIA UM MAPA NORMALIZADO PARA COMPARAÇÃO ========== //
const criarMapaNormalizado = () => {
  const mapa = {};
  
  // SP
  citiesData.sp.regions.forEach(cidade => {
    const normalizada = normalizarTexto(cidade);
    mapa[normalizada] = { original: cidade, uf: 'SP' };
  });
  
  // 🔥 ADICIONA MAIS VARIAÇÕES PARA SÃO PAULO
  const variacoesSP = ['SAO PAULO', 'SAO PAULO SP', 'SÃO PAULO', 'SÃO PAULO SP', 'CAPITAL'];
  variacoesSP.forEach(variacao => {
    const normalizada = normalizarTexto(variacao);
    if (!mapa[normalizada]) {
      mapa[normalizada] = { original: 'SÃO PAULO - SP', uf: 'SP' };
    }
  });
  
  // RJ
  citiesData.rj.cities.forEach(cidade => {
    const normalizada = normalizarTexto(cidade);
    mapa[normalizada] = { original: cidade, uf: 'RJ' };
  });
  
  // MG
  citiesData.mg.cities.forEach(cidade => {
    const normalizada = normalizarTexto(cidade);
    mapa[normalizada] = { original: cidade, uf: 'MG' };
  });
  
  return mapa;
};

// ========== MAPA NORMALIZADO (CACHE) ========== //
const mapaCidadesNormalizadas = criarMapaNormalizado();

// ========== FUNÇÃO PARA VALIDAR CIDADE ========== //
export const validarCidadeAtendida = (cidade, uf) => {
  console.log('🔍 Validando cidade:', cidade, 'UF:', uf);
  
  if (!cidade || !uf) {
    console.log('❌ Cidade ou UF vazio');
    return { atendida: false, cidadeEncontrada: null };
  }

  // Normaliza a cidade e UF recebidos
  const cidadeNormalizada = normalizarTexto(cidade);
  const ufNormalizada = normalizarTexto(uf);
  
  console.log('📝 Cidade normalizada:', cidadeNormalizada);
  console.log('📝 UF normalizada:', ufNormalizada);
  
  // ========== MODO 1: Busca exata no mapa ========== //
  const encontrada = mapaCidadesNormalizadas[cidadeNormalizada];
  
  if (encontrada) {
    // Verifica se a UF bate
    if (encontrada.uf === ufNormalizada) {
      console.log('✅ Cidade encontrada (exata):', encontrada.original);
      return {
        atendida: true,
        cidadeEncontrada: encontrada.original
      };
    }
  }
  
  // ========== MODO 2: Busca por palavras-chave ========== //
  const palavrasChave = cidadeNormalizada.split(' ');
  
  for (const [key, value] of Object.entries(mapaCidadesNormalizadas)) {
    // Verifica se a UF é a mesma
    if (value.uf !== ufNormalizada) continue;
    
    // Verifica se a cidade contém as palavras chave
    const keyNormalizada = normalizarTexto(key);
    const match = palavrasChave.some(palavra => 
      palavra.length > 2 && keyNormalizada.includes(palavra)
    );
    
    if (match) {
      console.log('✅ Cidade encontrada (parcial):', value.original);
      return {
        atendida: true,
        cidadeEncontrada: value.original
      };
    }
  }
  
  // ========== MODO 3: Busca por UF específica ========== //
  // Se a UF for SP, tenta na lista de SP
  if (ufNormalizada === 'SP') {
    const spCidades = citiesData.sp.regions;
    for (const cidadeSP of spCidades) {
      const normalizadaSP = normalizarTexto(cidadeSP);
      if (normalizadaSP.includes(cidadeNormalizada) || cidadeNormalizada.includes(normalizadaSP)) {
        console.log('✅ Cidade encontrada (SP):', cidadeSP);
        return {
          atendida: true,
          cidadeEncontrada: cidadeSP
        };
      }
    }
  }
  
  // ========== MODO 4: Busca por cidade sem UF ========== //
  for (const [key, value] of Object.entries(mapaCidadesNormalizadas)) {
    if (key.includes(cidadeNormalizada) || cidadeNormalizada.includes(key)) {
      console.log('✅ Cidade encontrada (qualquer UF):', value.original);
      return {
        atendida: true,
        cidadeEncontrada: value.original
      };
    }
  }
  
  console.log('❌ Cidade NÃO encontrada:', cidadeNormalizada);
  return {
    atendida: false,
    cidadeEncontrada: null
  };
};