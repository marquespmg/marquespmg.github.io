// constants/sinonimos.js
// ============================================
// 🧠 DICIONÁRIO DE SINÔNIMOS E ERROS COMUNS
// ============================================
// Chave: o que o cliente digita (normalizado, sem acento, minúsculo)
// Valor: o token correto que existe no catálogo
// 
// Sempre que perceber um erro novo, adicione uma linha aqui.
// O normalizador remove acentos automaticamente, então não precisa
// se preocupar com "requeijão" vs "requeijao".
// ============================================

export const SINONIMOS = {
  // ==========================================
  // 🏷️ MARCAS
  // ==========================================

  // --- DALLORA ---
  'dadora': 'dallora',
  'dalora': 'dallora',
  'dallora': 'dallora',
  'dalorra': 'dallora',
  'dolora': 'dallora',

  // --- HARALD ---
  'araudi': 'harald',
  'araldi': 'harald',
  'harald': 'harald',
  'haral': 'harald',
  'haraldo': 'harald',
  'arold': 'harald',

  // --- HEINZ ---
  'heins': 'heinz',
  'heinz': 'heinz',
  'hein': 'heinz',
  'heis': 'heinz',
  'hains': 'heinz',

  // --- HELLMANN'S ---
  'hellmans': 'hellmanns',
  'hellmanns': 'hellmanns',
  'helmans': 'hellmanns',
  'helmanns': 'hellmanns',
  'hellman': 'hellmanns',

  // --- HEMMER ---
  'hemer': 'hemmer',
  'hemmer': 'hemmer',
  'hemer': 'hemmer',
  'hemmer': 'hemmer',

  // --- SEARA ---
  'seara': 'seara',
  'ciara': 'seara',
  'seára': 'seara',
  'sera': 'seara',
  'searra': 'seara',

  // --- SADIA ---
  'sadia': 'sadia',
  'sádia': 'sadia',
  'sadi': 'sadia',
  'sádia': 'sadia',

  // --- PERDIGÃO ---
  'perdigao': 'perdigao',
  'perdigaum': 'perdigao',
  'perdigão': 'perdigao',
  'perdiga': 'perdigao',
  'perdiao': 'perdigao',

  // --- AURORA ---
  'aurora': 'aurora',
  'arora': 'aurora',
  'auroura': 'aurora',
  'auror': 'aurora',

  // --- TIROLEZ ---
  'tirolez': 'tirolez',
  'tirolesa': 'tirolez',
  'tiroles': 'tirolez',
  'tirolese': 'tirolez',
  'tirol': 'tirolez',
  'tirolês': 'tirolez',
  'tirolex': 'tirolez',

  // --- CATUPIRY ---
  'catupiry': 'catupiry',
  'catupiri': 'catupiry',
  'catupiry': 'catupiry',
  'catupir': 'catupiry',
  'catupiry': 'catupiry',

  // --- LACTOFRIOS ---
  'lactofrios': 'lactofrios',
  'lactofrios': 'lactofrios',
  'lactofrio': 'lactofrios',
  'lacto': 'lactofrios',
  'lacmon': 'lactofrios',
  'lactos': 'lactofrios',

  // --- POLENGHI ---
  'polenghi': 'polenghi',
  'polengui': 'polenghi',
  'polengi': 'polenghi',
  'polen': 'polenghi',
  'polengh': 'polenghi',

  // --- SCALA ---
  'scala': 'scala',
  'escala': 'scala',
  'skala': 'scala',
  'scalla': 'scala',

  // --- SCALON ---
  'scalon': 'scalon',
  'escalon': 'scalon',
  'skalon': 'scalon',

  // --- VIGOR ---
  'vigor': 'vigor',
  'vigour': 'vigor',
  'vigô': 'vigor',

  // --- ITALAC ---
  'italac': 'italac',
  'italak': 'italac',
  'itala': 'italac',
  'itálac': 'italac',

  // --- PIRACANJUBA ---
  'piracanjuba': 'piracanjuba',
  'pira': 'piracanjuba',
  'piracanjuva': 'piracanjuba',
  'piraca': 'piracanjuba',

  // --- NESTLÉ ---
  'nestle': 'nestle',
  'nestlé': 'nestle',
  'nesle': 'nestle',
  'nestley': 'nestle',

  // --- MOÇA ---
  'moca': 'moca',
  'moça': 'moca',
  'mossa': 'moca',

  // --- MOCOCA ---
  'mococa': 'mococa',
  'mokoka': 'mococa',

  // --- FRIMESA ---
  'frimesa': 'frimesa',
  'frimessa': 'frimesa',
  'frimeza': 'frimesa',
  'frima': 'frimesa',

  // --- PRIETO ---
  'prieto': 'prieto',
  'prietu': 'prieto',
  'priedo': 'prieto',

  // --- CERATTI ---
  'ceratti': 'ceratti',
  'seratti': 'ceratti',
  'cerati': 'ceratti',
  'serati': 'ceratti',

  // --- PAMPLONA ---
  'pamplona': 'pamplona',
  'pamplon': 'pamplona',
  'panplona': 'pamplona',

  // --- REZENDE ---
  'rezende': 'rezende',
  'resende': 'rezende',
  'rezen': 'rezende',

  // --- NOBRE ---
  'nobre': 'nobre',
  'nobri': 'nobre',

  // --- BRASA ---
  'brasa': 'brasa',
  'braza': 'brasa',

  // --- BESSER ---
  'besser': 'besser',
  'beser': 'besser',
  'bésser': 'besser',

  // --- CEPÊRA ---
  'cepera': 'cepera',
  'ceper': 'cepera',
  'sepera': 'cepera',
  'ceperâ': 'cepera',

  // --- EKMA ---
  'ekma': 'ekma',
  'ekima': 'ekma',
  'ekima': 'ekma',

  // --- KISABOR ---
  'kisabor': 'kisabor',
  'kizabor': 'kisabor',
  'kissabor': 'kisabor',
  'kisabô': 'kisabor',

  // --- JUNIOR ---
  'junior': 'junior',
  'junyor': 'junior',
  'junio': 'junior',

  // --- HELLMANN ---
  'hellman': 'hellmanns',
  'hellmans': 'hellmanns',

  // --- McCains ---
  'mccain': 'mccain',
  'mccain': 'mccain',
  'mccaim': 'mccain',
  'macain': 'mccain',
  'mekain': 'mccain',

  // --- SEARA GOURMET ---
  'seara gourmet': 'seara gourmet',
  'gourmet seara': 'seara gourmet',

  // --- BATAVO ---
  'batavo': 'batavo',
  'batávo': 'batavo',
  'batavu': 'batavo',

  // --- DANONE ---
  'danone': 'danone',
  'danoni': 'danone',
  'danon': 'danone',

  // --- ELEGE ---
  'elege': 'elege',
  'eleje': 'elege',

  // --- ITAMBÉ ---
  'itambe': 'itambe',
  'itambé': 'itambe',
  'itambe': 'itambe',
  'itambe': 'itambe',
  'itambe': 'itambe',

  // --- QUATÁ ---
  'quata': 'quata',
  'quatá': 'quata',
  'kwata': 'quata',

  // --- LECO ---
  'leco': 'leco',
  'lekko': 'leco',
  'lekô': 'leco',

  // --- YEMA ---
  'yema': 'yema',
  'iema': 'yema',
  'yemma': 'yema',

  // --- APOLO ---
  'apolo': 'apolo',
  'apollo': 'apolo',

  // --- CRISTAL ---
  'cristal': 'cristal',
  'christal': 'cristal',
  'cristall': 'cristal',

  // --- COLOSSO ---
  'colosso': 'colosso',
  'coloso': 'colosso',
  'kolosso': 'colosso',

  // --- ARCO BELLO ---
  'arco bello': 'arco bello',
  'arcobello': 'arco bello',
  'arco belo': 'arco bello',
  'arcobelo': 'arco bello',

  // --- TOZZI ---
  'tozzi': 'tozzi',
  'tozi': 'tozzi',
  'tosi': 'tozzi',

  // --- NUCETE ---
  'nucete': 'nucete',
  'nuceti': 'nucete',

  // --- RAINHA ---
  'rainha': 'rainha',
  'rainha': 'rainha',
  'raiha': 'rainha',

  // --- BONARE ---
  'bonare': 'bonare',
  'bonari': 'bonare',

  // --- PREDILECTA ---
  'predilecta': 'predilecta',
  'predileta': 'predilecta',
  'predilekta': 'predilecta',
  'pre': 'predilecta',

  // --- QUERO ---
  'quero': 'quero',
  'kero': 'quero',

  // --- FUGINI ---
  'fugini': 'fugini',
  'fujini': 'fugini',
  'fugine': 'fugini',

  // --- KNORR ---
  'knorr': 'knorr',
  'knor': 'knorr',
  'norr': 'knorr',
  'knorr': 'knorr',

  // --- AJINOMOTO ---
  'ajinomoto': 'ajinomoto',
  'ajino': 'ajinomoto',
  'ajinomotu': 'ajinomoto',
  'agynomoto': 'ajinomoto',
  'aji': 'ajinomoto',

  // --- SAZÓN ---
  'sazon': 'sazon',
  'sazón': 'sazon',
  'sazom': 'sazon',
  'sason': 'sazon',

  // --- MAGGI ---
  'maggi': 'maggi',
  'magi': 'maggi',
  'maggie': 'maggi',

  // --- CAMIL ---
  'camil': 'camil',
  'camilo': 'camil',
  'kamil': 'camil',

  // --- SOLITO ---
  'solito': 'solito',
  'sólito': 'solito',

  // --- NAMORADO ---
  'namorado': 'namorado',

  // --- CAMPEIRO ---
  'campeiro': 'campeiro',
  'campeiro': 'campeiro',

  // --- TERRINHA ---
  'terrinha': 'terrinha',
  'terinha': 'terrinha',

  // --- YOKI ---
  'yoki': 'yoki',
  'yoke': 'yoki',
  'yoki': 'yoki',

  // --- YPE ---
  'ype': 'ype',
  'ypê': 'ype',
  'ipe': 'ype',
  'yp': 'ype',

  // --- TIXAN ---
  'tixan': 'tixan',
  'tichan': 'tixan',

  // --- MINUANO ---
  'minuano': 'minuano',
  'minuano': 'minuano',

  // --- TUPI ---
  'tupi': 'tupi',
  'tupy': 'tupi',

  // --- DAMA ---
  'dama': 'dama',

  // --- LUAR ---
  'luar': 'luar',

  // --- ASSOLAN ---
  'assolan': 'assolan',
  'asolan': 'assolan',

  // --- BOM SABOR ---
  'bom sabor': 'bom sabor',
  'bomsabor': 'bom sabor',
  'bonsabor': 'bom sabor',

  // --- BOM BRIL ---
  'bom bril': 'bom bril',
  'bombril': 'bom bril',

  // --- PIRACANJUBA ---
  'pira': 'piracanjuba',

  // --- CASTELO ---
  'castelo': 'castelo',
  'castelo': 'castelo',

  // --- NEVAL ---
  'neval': 'neval',
  'neva': 'neval',

  // --- TOSCANO ---
  'toscano': 'toscano',
  'toskano': 'toscano',

  // --- GALLO ---
  'gallo': 'gallo',
  'galo': 'gallo',
  'galu': 'gallo',

  // --- BORGES ---
  'borges': 'borges',
  'borgue': 'borges',

  // --- ANDORINHA ---
  'andorinha': 'andorinha',
  'andorina': 'andorinha',

  // --- COCAMAR ---
  'cocamar': 'cocamar',
  'kokamar': 'cocamar',

  // --- COAMO ---
  'coamo': 'coamo',
  'koamo': 'coamo',

  // --- LIZA ---
  'liza': 'liza',
  'lisa': 'liza',

  // --- SOYA ---
  'soya': 'soya',
  'soia': 'soya',
  'soya': 'soya',

  // --- VILA VELHA ---
  'vila velha': 'vila velha',
  'vilavelha': 'vila velha',

  // --- SAÚDE ---
  'saude': 'saude',

  // --- ELOGIATA ---
  'elogiata': 'elogiata',
  'elogia': 'elogiata',

  // --- SINA ---
  'sina': 'sina',

  // --- TRAVIU ---
  'traviu': 'traviu',
  'traviú': 'traviu',

  // --- FELICITA ---
  'felicita': 'felicita',
  'felicitá': 'felicita',

  // --- LISBOA ---
  'lisboa': 'lisboa',
  'lisboa': 'lisboa',

  // --- ILHA DA MADEIRA ---
  'ilha da madeira': 'ilha da madeira',
  'ilhadamadeira': 'ilha da madeira',

  // --- CINZANO ---
  'cinzano': 'cinzano',
  'sinzano': 'cinzano',

  // --- MARTINI ---
  'martini': 'martini',
  'martine': 'martini',

  // --- CAMPARI ---
  'campari': 'campari',
  'kanpari': 'campari',

  // --- APEROL ---
  'aperol': 'aperol',
  'aperoll': 'aperol',

  // --- MALIBU ---
  'malibu': 'malibu',
  'malibú': 'malibu',

  // --- BACCARDI ---
  'bacardi': 'bacardi',
  'baccardi': 'bacardi',
  'bacard': 'bacardi',

  // --- MONTILLA ---
  'montilla': 'montilla',
  'montila': 'montilla',

  // --- SMIRNOFF ---
  'smirnoff': 'smirnoff',
  'smirnof': 'smirnoff',
  'smirno': 'smirnoff',
  'esmirnoff': 'smirnoff',

  // --- ABSOLUT ---
  'absolut': 'absolut',
  'absolute': 'absolut',
  'absoluti': 'absolut',

  // --- CIROC ---
  'ciroc': 'ciroc',
  'siroc': 'ciroc',
  'ciroq': 'ciroc',

  // --- BELVEDERE ---
  'belvedere': 'belvedere',
  'belvederi': 'belvedere',

  // --- ORLOFF ---
  'orloff': 'orloff',
  'orlof': 'orloff',

  // --- SKYY ---
  'skyy': 'skyy',
  'sky': 'skyy',

  // --- RED BULL ---
  'red bull': 'red bull',
  'redbull': 'red bull',
  'redbu': 'red bull',
  'red bul': 'red bull',

  // --- MONSTER ---
  'monster': 'monster',
  'monster energy': 'monster',
  'monsterenergy': 'monster',
  'monster': 'monster',

  // --- HEINEKEN ---
  'heineken': 'heineken',
  'heineken': 'heineken',
  'heinekin': 'heineken',
  'heineker': 'heineken',

  // --- BRAHMA ---
  'brahma': 'brahma',
  'brhma': 'brahma',
  'brahma': 'brahma',

  // --- SKOL ---
  'skol': 'skol',
  'skol': 'skol',
  'skoll': 'skol',

  // --- BUDWEISER ---
  'budweiser': 'budweiser',
  'bud': 'budweiser',
  'budweiser': 'budweiser',

  // --- CORONA ---
  'corona': 'corona',
  'corona': 'corona',

  // --- STELLA ARTOIS ---
  'stella artois': 'stella artois',
  'stella': 'stella artois',
  'stela': 'stella artois',
  'artois': 'stella artois',

  // --- SPATEN ---
  'spaten': 'spaten',
  'spaten': 'spaten',
  'ispaten': 'spaten',

  // --- EISENBAHN ---
  'eisenbahn': 'eisenbahn',
  'eisenba': 'eisenbahn',
  'eisen': 'eisenbahn',

  // --- AMSTEL ---
  'amstel': 'amstel',
  'amistel': 'amstel',

  // --- ORIGINAL ---
  'original': 'original',
  'original': 'original',

  // --- ITAIPAVA ---
  'itaipava': 'itaipava',
  'itaypava': 'itaipava',
  'itai': 'itaipava',

  // --- PETRA ---
  'petra': 'petra',
  'petrá': 'petra',

  // --- IMPERIO ---
  'imperio': 'imperio',
  'imperyo': 'imperio',
  'inperio': 'imperio',

  // --- COCA COLA ---
  'coca cola': 'coca cola',
  'cocacola': 'coca cola',
  'coca': 'coca cola',
  'cocacolla': 'coca cola',

  // --- PEPSI ---
  'pepsi': 'pepsi',
  'pepsi cola': 'pepsi',
  'pepsicola': 'pepsi',

  // --- FANTA ---
  'fanta': 'fanta',
  'fanta laranja': 'fanta',
  'fantalaranja': 'fanta',

  // --- SPRITE ---
  'sprite': 'sprite',
  'spriti': 'sprite',
  'esprai': 'sprite',

  // --- GUARANA ---
  'guarana': 'guarana',
  'guaraná': 'guarana',
  'guara': 'guarana',
  'guarana antarctica': 'guarana',
  'guaraná antarctica': 'guarana',

  // --- ANTARCTICA ---
  'antarctica': 'antarctica',
  'antartica': 'antarctica',
  'antartika': 'antarctica',

  // --- SCHWEPPES ---
  'schweppes': 'schweppes',
  'schwepper': 'schweppes',
  'schwepps': 'schweppes',

  // --- DEL VALLE ---
  'del valle': 'del valle',
  'delvalle': 'del valle',
  'delvale': 'del valle',

  // --- MAGUARY ---
  'maguary': 'maguary',
  'maguary': 'maguary',
  'maguri': 'maguary',

  // --- DOLLY ---
  'dolly': 'dolly',
  'doli': 'dolly',
  'doly': 'dolly',

  // --- SUKITA ---
  'sukita': 'sukita',
  'sukita': 'sukita',

  // --- GATORADE ---
  'gatorade': 'gatorade',
  'gatoradi': 'gatorade',
  'gatorade': 'gatorade',

  // --- RED BULL ---
  'red bull': 'red bull',

  // --- ITUBAINA ---
  'itubaina': 'itubaina',
  'itubaína': 'itubaina',
  'tubaina': 'itubaina',

  // --- AGUA TONICA ---
  'agua tonica': 'agua tonica',
  'aguatonica': 'agua tonica',

  // --- AGUA MINERAL ---
  'agua mineral': 'agua mineral',
  'aguamineral': 'agua mineral',
  'agua': 'agua mineral',

  // --- CRYSTAL ---
  'crystal': 'crystal',
  'cristal agua': 'crystal',
  'crustal': 'crystal',

  // --- BUONAVITA ---
  'buonavita': 'buonavita',
  'buona': 'buonavita',
  'bonavita': 'buonavita',

  // --- SAO LOURENCO ---
  'sao lourenco': 'sao lourenco',
  'saolourenco': 'sao lourenco',
  'sao lourenço': 'sao lourenco',

  // --- LINDOYA ---
  'lindoya': 'lindoya',
  'lindoia': 'lindoya',
  'lindóia': 'lindoya',

  // --- COCO QUADRADO ---
  'coco quadrado': 'coco quadrado',
  'cocoquadrado': 'coco quadrado',

  // --- SOCOCO ---
  'sococo': 'sococo',
  'sôcoco': 'sococo',
  'so coco': 'sococo',

  // --- MAIS COCO ---
  'mais coco': 'mais coco',
  'maiscoco': 'mais coco',

  // --- QUALICOCO ---
  'qualicoco': 'qualicoco',
  'qualicôco': 'qualicoco',

  // --- MONIN ---
  'monin': 'monin',
  'moni': 'monin',
  'mony': 'monin',

  // --- XAROPE ---
  'xarope': 'xarope',
  'charope': 'xarope',

  // --- COINTREAU ---
  'cointreau': 'cointreau',
  'cointreu': 'cointreau',

  // --- JAGERMEISTER ---
  'jagermeister': 'jagermeister',
  'jager': 'jagermeister',
  'jagermaister': 'jagermeister',

  // --- DRAMBUIE ---
  'drambuie': 'drambuie',
  'drambu': 'drambuie',

  // --- BAILEYS ---
  'baileys': 'baileys',
  'baile': 'baileys',
  'bailes': 'baileys',

  // --- AMARULA ---
  'amarula': 'amarula',
  'amarulla': 'amarula',

  // --- JOSE CUERVO ---
  'jose cuervo': 'jose cuervo',
  'cuervo': 'jose cuervo',
  'josecuervo': 'jose cuervo',

  // --- TEQUILA ---
  'tequila': 'tequila',
  'tequila': 'tequila',

  // --- GIN ---
  'gin': 'gin',
  'gin': 'gin',

  // --- VINHO ---
  'vinho': 'vinho',
  'vinhu': 'vinho',
  'vinhos': 'vinho',

  // --- ESPUMANTE ---
  'espumante': 'espumante',
  'espumanti': 'espumante',

  // --- SAQUE ---
  'saque': 'saque',
  'saquê': 'saque',
  'sake': 'saque',
  'sakê': 'saque',

  // --- WHISKY ---
  'whisky': 'whisky',
  'whiskey': 'whisky',
  'uísque': 'whisky',
  'uisque': 'whisky',
  'wisky': 'whisky',

  // --- CHANDON ---
  'chandon': 'chandon',
  'xandon': 'chandon',

  // --- SALTON ---
  'salton': 'salton',
  'saltom': 'salton',

  // --- PERIQUITA ---
  'periquita': 'periquita',
  'periquitha': 'periquita',

  // --- CASAL GARCIA ---
  'casal garcia': 'casal garcia',
  'casalgarcia': 'casal garcia',

  // --- CHALISE ---
  'chalise': 'chalise',
  'chalize': 'chalise',

  // --- ALMADEN ---
  'almaden': 'almaden',
  'almadén': 'almaden',

  // --- SANTOME ---
  'santome': 'santome',
  'santomé': 'santome',

  // --- RANDON ---
  'randon': 'randon',
  'randon': 'randon',

  // --- GATO NEGRO ---
  'gato negro': 'gato negro',
  'gatonegro': 'gato negro',

  // --- CASILLERO ---
  'casillero': 'casillero',
  'casilero': 'casillero',

  // --- CONCHA Y TORO ---
  'concha y toro': 'concha y toro',
  'conchaytoro': 'concha y toro',
  'concha': 'concha y toro',

  // --- SANTA HELENA ---
  'santa helena': 'santa helena',
  'santahelena': 'santa helena',

  // --- SANTA CAROLINA ---
  'santa carolina': 'santa carolina',
  'santacarolina': 'santa carolina',

  // --- CHILANO ---
  'chilano': 'chilano',
  'chileno': 'chilano',

  // --- PATA NEGRA ---
  'pata negra': 'pata negra',
  'patanegra': 'pata negra',

  // --- TETRA PAK ---
  'tetra pak': 'tetra pack',
  'tetrapak': 'tetra pack',
  'tetra': 'tetra pack',

  // --- AURORA ---
  'aurora': 'aurora',

  // ==========================================
  // 🥛 PRODUTOS - LÁCTEOS
  // ==========================================

  'requeijao': 'requeijao',
  'requeijão': 'requeijao',
  'requeija': 'requeijao',
  'reque': 'requeijao',
  'req': 'requeijao',

  'mucarela': 'mucarela',
  'muçarela': 'mucarela',
  'mussarela': 'mucarela',
  'muzarela': 'mucarela',
  'mussarela': 'mucarela',
  'muça': 'mucarela',
  'muca': 'mucarela',
  'muzzarela': 'mucarela',

  'cheddar': 'cheddar',
  'chedar': 'cheddar',
  'cheda': 'cheddar',
  'xedar': 'cheddar',
  'cheedar': 'cheddar',

  'parmesao': 'parmesao',
  'parmesão': 'parmesao',
  'parmesan': 'parmesao',
  'parmezao': 'parmesao',
  'parm': 'parmesao',

  'provolone': 'provolone',
  'provoloni': 'provolone',
  'provolone': 'provolone',

  'gorgonzola': 'gorgonzola',
  'gorgonzolla': 'gorgonzola',
  'gorgon': 'gorgonzola',

  'gouda': 'gouda',
  'gouda': 'gouda',

  'prato': 'prato',
  'pratu': 'prato',

  'manteiga': 'manteiga',
  'mantega': 'manteiga',
  'manteiga': 'manteiga',

  'margarina': 'margarina',
  'margarina': 'margarina',
  'margari': 'margarina',
  'margarina': 'margarina',

  'creme de leite': 'creme de leite',
  'cremedeleite': 'creme de leite',
  'creme': 'creme de leite',

  'leite condensado': 'leite condensado',
  'leitecondensado': 'leite condensado',
  'condensado': 'leite condensado',

  'leite em po': 'leite em po',
  'leiteempo': 'leite em po',
  'leite po': 'leite em po',

  'leite': 'leite',
  'leiti': 'leite',

  'iogurte': 'iogurte',
  'yogurte': 'iogurte',
  'iogurty': 'iogurte',

  'cream cheese': 'cream cheese',
  'creamcheese': 'cream cheese',
  'cream': 'cream cheese',
  'crem cheese': 'cream cheese',

  'ricota': 'ricota',
  'ricotta': 'ricota',

  'coalho': 'coalho',
  'coalio': 'coalho',
  'coalo': 'coalho',

  'minas': 'minas',
  'minas frescal': 'minas frescal',
  'frescal': 'minas frescal',

  'nata': 'nata',
  'nata': 'nata',

  'chantilly': 'chantilly',
  'xantilly': 'chantilly',
  'chantili': 'chantilly',

  'doce de leite': 'doce de leite',
  'docedeleite': 'doce de leite',
  'doce leite': 'doce de leite',

  // ==========================================
  // 🥩 CARNES
  // ==========================================

  'alcatra': 'alcatra',
  'alcatra': 'alcatra',
  'aucatra': 'alcatra',

  'picanha': 'picanha',
  'picanha': 'picanha',
  'pikanha': 'picanha',

  'maminha': 'maminha',
  'maminha': 'maminha',
  'maminia': 'maminha',

  'fraldinha': 'fraldinha',
  'fraldinha': 'fraldinha',
  'fraldin': 'fraldinha',

  'contra file': 'contra file',
  'contrafile': 'contra file',
  'contra': 'contra file',

  'file mignon': 'file mignon',
  'filemignon': 'file mignon',
  'file mignom': 'file mignon',
  'mignon': 'file mignon',

  'patinho': 'patinho',
  'patinho': 'patinho',
  'patim': 'patinho',

  'coxao mole': 'coxao mole',
  'coxao': 'coxao mole',

  'coxao duro': 'coxao duro',

  'acem': 'acem',
  'acém': 'acem',

  'paleta': 'paleta',
  'paleta': 'paleta',

  'cupim': 'cupim',
  'cupin': 'cupim',

  'costela': 'costela',
  'costela': 'costela',
  'kostela': 'costela',

  'lagarto': 'lagarto',
  'lagarto': 'lagarto',

  'musculo': 'musculo',
  'músculo': 'musculo',

  'peito bovino': 'peito bovino',
  'peito': 'peito bovino',

  'carne moida': 'carne moida',
  'carnemoida': 'carne moida',
  'moida': 'carne moida',
  'moída': 'carne moida',

  'carne seca': 'carne seca',
  'carneseca': 'carne seca',

  'carne de sol': 'carne de sol',
  'carne sol': 'carne de sol',

  'bacon': 'bacon',
  'bacon': 'bacon',
  'bakon': 'bacon',

  'linguica': 'linguica',
  'linguiça': 'linguica',
  'ling': 'linguica',
  'lingui': 'linguica',

  'calabresa': 'calabresa',
  'calabreza': 'calabresa',
  'kalabresa': 'calabresa',
  'calab': 'calabresa',

  'salsicha': 'salsicha',
  'salsicha': 'salsicha',
  'salsha': 'salsicha',

  'apresuntado': 'apresuntado',
  'apresuntadu': 'apresuntado',
  'presuntado': 'apresuntado',

  'presunto': 'presunto',
  'presuntu': 'presunto',

  'mortadela': 'mortadela',
  'mortandela': 'mortadela',
  'mortadella': 'mortadela',

  'salame': 'salame',
  'salami': 'salame',

  'pepperoni': 'pepperoni',
  'peperoni': 'pepperoni',
  'pepperoni': 'pepperoni',

  'copa': 'copa',
  'copa': 'copa',

  'lombo': 'lombo',
  'lombu': 'lombo',

  'lombo canadense': 'lombo canadense',
  'lombocanadense': 'lombo canadense',
  'canadense': 'lombo canadense',

  'pernil': 'pernil',
  'pernil': 'pernil',

  'panceta': 'panceta',
  'pancetta': 'panceta',

  'barriga': 'barriga',
  'barriga': 'barriga',

  'costelinha': 'costelinha',
  'costelinha': 'costelinha',

  'toucinho': 'toucinho',
  'touscinho': 'toucinho',

  'torresmo': 'torresmo',
  'torresmu': 'torresmo',

  'banha': 'banha',
  'banha': 'banha',

  'figado': 'figado',
  'fígado': 'figado',

  'rabo': 'rabo',
  'rabo': 'rabo',

  'carcaca': 'carcaca',
  'carcaça': 'carcaca',

  'asa': 'asa',
  'asas': 'asa',

  'coxa': 'coxa',
  'coxas': 'coxa',

  'sobrecoxa': 'sobrecoxa',
  'sobre coxa': 'sobrecoxa',

  'peito de frango': 'peito de frango',
  'peitodefrango': 'peito de frango',
  'peito frango': 'peito de frango',

  'file de peito': 'file de peito',
  'filedpeito': 'file de peito',

  'sassami': 'sassami',
  'sassame': 'sassami',
  'sassamy': 'sassami',
  'sass': 'sassami',

  'filezinho': 'filezinho',
  'filezinhu': 'filezinho',

  'frango': 'frango',
  'frangu': 'frango',

  'galinha': 'galinha',
  'galinha': 'galinha',

  'peru': 'peru',
  'peru': 'peru',

  'blanquet': 'blanquet',
  'blanquete': 'blanquet',
  'blanket': 'blanquet',

  'chester': 'chester',
  'xester': 'chester',

  'nuggets': 'nuggets',
  'nugget': 'nuggets',
  'nuguetes': 'nuggets',

  'hamburguer': 'hamburguer',
  'hamburger': 'hamburguer',
  'hamburguer': 'hamburguer',
  'hamburg': 'hamburguer',
  'burger': 'hamburguer',

  'almondega': 'almondega',
  'almôndega': 'almondega',
  'almondega': 'almondega',
  'almond': 'almondega',

  'kibe': 'kibe',
  'kibe': 'kibe',
  'quibe': 'kibe',
  'kib': 'kibe',

  'steak': 'steak',
  'stek': 'steak',
  'bife': 'bife',

  'isca': 'isca',
  'iscas': 'isca',

  'file': 'file',
  'filé': 'file',
  'file': 'file',

  // ==========================================
  // 🐟 PEIXES E FRUTOS DO MAR
  // ==========================================

  'atum': 'atum',
  'atum': 'atum',

  'sardinha': 'sardinha',
  'sardina': 'sardinha',

  'tilapia': 'tilapia',
  'tilápia': 'tilapia',

  'merluza': 'merluza',
  'merlusa': 'merluza',

  'bacalhau': 'bacalhau',
  'bacalau': 'bacalhau',

  'camarao': 'camarao',
  'camarão': 'camarao',

  'polaca': 'polaca',
  'polaka': 'polaca',

  'panga': 'panga',
  'pangasius': 'panga',

  'salmao': 'salmao',
  'salmão': 'salmao',

  'cacao': 'cacao',
  'cação': 'cacao',

  'aliche': 'aliche',
  'alici': 'aliche',

  'kani': 'kani',
  'kanikama': 'kani',

  // ==========================================
  // 🌾 MERCEARIA / FARINÁCEOS
  // ==========================================

  'arroz': 'arroz',
  'arus': 'arroz',

  'feijao': 'feijao',
  'feijão': 'feijao',
  'fejao': 'feijao',
  'feijao': 'feijao',

  'macarrao': 'macarrao',
  'macarrão': 'macarrao',
  'macarraum': 'macarrao',
  'macarra': 'macarrao',

  'farinha': 'farinha',
  'farinha': 'farinha',
  'farina': 'farinha',

  'farinha de trigo': 'farinha de trigo',
  'farinhatrigo': 'farinha de trigo',

  'trigo': 'trigo',
  'trigu': 'trigo',

  'acucar': 'acucar',
  'açúcar': 'acucar',

  'sal': 'sal',
  'sal': 'sal',

  'oleo': 'oleo',
  'óleo': 'oleo',
  'oli': 'oleo',

  'azeite': 'azeite',
  'azeiti': 'azeite',

  'fuba': 'fuba',
  'fubá': 'fuba',

  'polvilho': 'polvilho',
  'polvilhu': 'polvilho',
  'polvil': 'polvilho',

  'tapioca': 'tapioca',
  'tapioca': 'tapioca',

  'aveia': 'aveia',
  'aveia': 'aveia',

  'granola': 'granola',
  'granolla': 'granola',

  'coco': 'coco',
  'cocô': 'coco',

  'coco ralado': 'coco ralado',
  'cocoralado': 'coco ralado',

  'leite de coco': 'leite de coco',
  'leitecoco': 'leite de coco',

  'amendoim': 'amendoim',
  'amendoin': 'amendoim',

  'castanha': 'castanha',
  'castanha': 'castanha',

  'nozes': 'nozes',
  'nozes': 'nozes',

  'amendoa': 'amendoa',
  'amêndoa': 'amendoa',

  'damasco': 'damasco',
  'damasco': 'damasco',

  'ameixa': 'ameixa',
  'ameixa': 'ameixa',

  'uva passa': 'uva passa',
  'uvapassa': 'uva passa',

  'cereja': 'cereja',
  'cereja': 'cereja',

  'pessego': 'pessego',
  'pêssego': 'pessego',

  'figo': 'figo',
  'figo': 'figo',

  'abacaxi': 'abacaxi',
  'abacaxi': 'abacaxi',

  'milho': 'milho',
  'milhu': 'milho',

  'ervilha': 'ervilha',
  'ervilha': 'ervilha',
  'ervilia': 'ervilha',

  'seleta': 'seleta',
  'seleta': 'seleta',

  'extrato de tomate': 'extrato de tomate',
  'extratotomate': 'extrato de tomate',
  'extrato': 'extrato de tomate',

  'molho de tomate': 'molho de tomate',
  'molhotomate': 'molho de tomate',

  'tomate pelado': 'tomate pelado',
  'tomatepelado': 'tomate pelado',

  'passata': 'passata',
  'pasata': 'passata',

  'polpa de tomate': 'polpa de tomate',
  'polpatomate': 'polpa de tomate',

  'ketchup': 'ketchup',
  'catchup': 'ketchup',
  'ketchup': 'ketchup',
  'cachup': 'ketchup',

  'mostarda': 'mostarda',
  'mostarda': 'mostarda',

  'maionese': 'maionese',
  'maionese': 'maionese',
  'maionese': 'maionese',
  'mayo': 'maionese',

  'molho ingles': 'molho ingles',
  'molhoingles': 'molho ingles',

  'shoyu': 'shoyu',
  'shoyo': 'shoyu',
  'shoiu': 'shoyu',
  'soyo': 'shoyu',

  'tare': 'tare',
  'tarê': 'tare',

  'barbecue': 'barbecue',
  'barbecue': 'barbecue',
  'barbek': 'barbecue',

  'molho': 'molho',
  'molhu': 'molho',

  'tempero': 'tempero',
  'temperu': 'tempero',

  'oregano': 'oregano',
  'orégano': 'oregano',
  'oregono': 'oregano',

  'manjericao': 'manjericao',
  'manjericão': 'manjericao',

  'alecrim': 'alecrim',
  'alecrin': 'alecrim',

  'colorifico': 'colorifico',
  'colorífico': 'colorifico',

  'paprica': 'paprica',
  'páprica': 'paprica',
  'paprika': 'paprica',

  'pimenta': 'pimenta',
  'pimenta': 'pimenta',

  'calabresa moida': 'calabresa moida',

  'canela': 'canela',
  'canela': 'canela',

  'cravo': 'cravo',
  'cravo': 'cravo',

  'gengibre': 'gengibre',
  'gengibre': 'gengibre',

  'acafrao': 'acafrao',
  'açafrão': 'acafrao',

  'curcuma': 'curcuma',
  'cúrcuma': 'curcuma',

  'fermento': 'fermento',
  'fermentu': 'fermento',

  'bicarbonato': 'bicarbonato',
  'bikarbonato': 'bicarbonato',

  'amido': 'amido',
  'amido': 'amido',

  'maizena': 'maizena',
  'maisena': 'maizena',

  'gelatina': 'gelatina',
  'gelatina': 'gelatina',

  'pudim': 'pudim',
  'pudin': 'pudim',

  'brigadeiro': 'brigadeiro',
  'brigader': 'brigadeiro',

  'chocolate': 'chocolate',
  'chocolat': 'chocolate',
  'xocolate': 'chocolate',

  'achocolatado': 'achocolatado',
  'achocolatadu': 'achocolatado',

  'nescau': 'nescau',
  'nescau': 'nescau',

  'toddy': 'toddy',
  'tody': 'toddy',

  'ovomaltine': 'ovomaltine',
  'ovomaltini': 'ovomaltine',
  'ovo maltine': 'ovomaltine',

  'granulado': 'granulado',
  'granuladu': 'granulado',

  'confeito': 'confeito',
  'confeitu': 'confeito',

  'bolo': 'bolo',
  'bolu': 'bolo',

  'pao': 'pao',
  'pão': 'pao',

  'pao de queijo': 'pao de queijo',
  'paodequeijo': 'pao de queijo',
  'pão de queijo': 'pao de queijo',

  'pao de alho': 'pao de alho',
  'paodealho': 'pao de alho',

  'bisnaga': 'bisnaga',
  'bisnaguinha': 'bisnaga',

  'bolacha': 'bolacha',
  'bolachinha': 'bolacha',

  'biscoito': 'biscoito',
  'biscoto': 'biscoito',

  'waffer': 'waffer',
  'wafer': 'waffer',

  'salgadinho': 'salgadinho',
  'salgadinho': 'salgadinho',

  'sorvete': 'sorvete',
  'sorveti': 'sorvete',

  'picole': 'picole',
  'picolé': 'picole',

  // ==========================================
  // 🥤 BEBIDAS - já cobertas em marcas acima
  // ==========================================

  'cerveja': 'cerveja',
  'cerveja': 'cerveja',
  'serva': 'cerveja',

  'refrigerante': 'refrigerante',
  'refri': 'refrigerante',
  'refri': 'refrigerante',

  'suco': 'suco',
  'suku': 'suco',

  'agua': 'agua',
  'água': 'agua',

  'cha': 'cha',
  'chá': 'cha',

  'energetico': 'energetico',
  'energético': 'energetico',

  'isotonico': 'isotonico',
  'isotônico': 'isotonico',

  'cachaca': 'cachaca',
  'cachaça': 'cachaca',

  'vodka': 'vodka',
  'vódka': 'vodka',

  'licor': 'licor',
  'licô': 'licor',

  'aperitivo': 'aperitivo',
  'aperit': 'aperitivo',

  'conhaque': 'conhaque',
  'conhaqi': 'conhaque',

  'rum': 'rum',
  'rrum': 'rum',

  'coquetel': 'coquetel',
  'coquetel': 'coquetel',

  'espumante': 'espumante',

  'xarope': 'xarope',

  'chopp': 'chopp',
  'chope': 'chopp',
  'shop': 'chopp',

  'groselha': 'groselha',
  'grosella': 'groselha',

  // ==========================================
  // 🍞 SALGADOS E CONGELADOS
  // ==========================================

  'batata': 'batata',
  'batata': 'batata',

  'batata palito': 'batata palito',
  'batatapalito': 'batata palito',

  'batata palha': 'batata palha',
  'batatapalha': 'batata palha',

  'batata frita': 'batata frita',
  'batatafrita': 'batata frita',

  'polenta': 'polenta',
  'polenta': 'polenta',

  'mandioca': 'mandioca',
  'mandioca': 'mandioca',
  'mandioc': 'mandioca',

  'aipim': 'mandioca',
  'macaxeira': 'mandioca',

  'pure': 'pure',
  'purê': 'pure',

  'nhoque': 'nhoque',
  'nhoque': 'nhoque',
  'nhoke': 'nhoque',

  'lasanha': 'lasanha',
  'lazanha': 'lasanha',

  'pastel': 'pastel',
  'pastel': 'pastel',

  'risoles': 'risoles',
  'risole': 'risoles',

  'croquete': 'croquete',
  'croquete': 'croquete',

  'bolinha': 'bolinha',
  'bolinha': 'bolinha',

  'coxinha': 'coxinha',
  'coxinha': 'coxinha',

  'empada': 'empada',
  'empada': 'empada',

  'esfiha': 'esfiha',
  'esfirra': 'esfiha',
  'esfirra': 'esfiha',

  'pizza': 'pizza',
  'piza': 'pizza',

  'waffle': 'waffle',
  'waffle': 'waffle',

  'onion rings': 'aneis de cebola',
  'onion': 'aneis de cebola',
  'aneis': 'aneis de cebola',
  'aneis de cebola': 'aneis de cebola',

  'nuggets': 'nuggets',
  'nug': 'nuggets',

  'cheese': 'cheese',
  'xis': 'cheese',

  'cheese burger': 'cheeseburger',
  'cheeseburger': 'cheeseburger',

  // ==========================================
  // 🥫 CONSERVAS
  // ==========================================

  'azeitona': 'azeitona',
  'azeitona': 'azeitona',

  'palmito': 'palmito',
  'palmito': 'palmito',

  'champignon': 'champignon',
  'champgnon': 'champignon',
  'champinhon': 'champignon',
  'xampignon': 'champignon',
  'champ': 'champignon',
  'champinhao': 'champignon',

  'alcaparra': 'alcaparra',
  'alcaparra': 'alcaparra',

  'pepino': 'pepino',
  'pepino': 'pepino',

  'pickles': 'pickles',
  'picles': 'pickles',

  'cogumelo': 'cogumelo',
  'cogumelu': 'cogumelo',

  'aspargo': 'aspargo',
  'aspargo': 'aspargo',

  'alcachofra': 'alcachofra',
  'alcachofra': 'alcachofra',

  'tomate seco': 'tomate seco',
  'tomateseco': 'tomate seco',

  'pimenta biquinho': 'pimenta biquinho',
  'biquinho': 'pimenta biquinho',

  'jalapeno': 'jalapeno',
  'jalapeño': 'jalapeno',

  'pepinos': 'pepino',

  'seleta de legumes': 'seleta de legumes',
  'seleta': 'seleta de legumes',

  'legumes': 'legumes',
  'legume': 'legumes',

  // ==========================================
  // 🥥 DOCES E SOBREMESAS
  // ==========================================

  'goiabada': 'goiabada',
  'goiabada': 'goiabada',

  'geleia': 'geleia',
  'geléia': 'geleia',
  'geleia': 'geleia',

  'doce': 'doce',
  'docinho': 'doce',

  'mel': 'mel',
  'mel': 'mel',

  'calda': 'calda',
  'calda': 'calda',

  'sorvete': 'sorvete',

  // ==========================================
  // 🧴 HIGIENE E LIMPEZA
  // ==========================================

  'detergente': 'detergente',
  'detergente': 'detergente',
  'deterg': 'detergente',

  'sabao': 'sabao',
  'sabão': 'sabao',

  'sabonete': 'sabonete',
  'saboneti': 'sabonete',

  'desinfetante': 'desinfetante',
  'desinfetante': 'desinfetante',
  'desinfetanti': 'desinfetante',

  'agua sanitaria': 'agua sanitaria',
  'aguasanitaria': 'agua sanitaria',
  'cloro': 'agua sanitaria',

  'multiuso': 'multiuso',
  'multi': 'multiuso',

  'alcool': 'alcool',
  'álcool': 'alcool',
  'alcol': 'alcool',

  'esponja': 'esponja',
  'esponja': 'esponja',

  'papel': 'papel',
  'papel': 'papel',

  'papel higienico': 'papel higienico',
  'papelhigienico': 'papel higienico',
  'papel higiênico': 'papel higienico',

  'papel toalha': 'papel toalha',
  'papeltoalha': 'papel toalha',

  'guardanapo': 'guardanapo',
  'guardanapu': 'guardanapo',

  'saco': 'saco',

  'saco de lixo': 'saco de lixo',
  'sacolixo': 'saco de lixo',
  'sacodelixo': 'saco de lixo',

  // ==========================================
  // 📦 ACESSÓRIOS / EMBALAGENS
  // ==========================================

  'copo': 'copo',
  'copu': 'copo',

  'copo descartavel': 'copo descartavel',
  'copodescartavel': 'copo descartavel',

  'prato descartavel': 'prato descartavel',

  'caixa': 'caixa',
  'caixa': 'caixa',

  'caixa de pizza': 'caixa de pizza',
  'caixapizza': 'caixa de pizza',
  'caixadepizza': 'caixa de pizza',

  'envelope': 'envelope',
  'envelopi': 'envelope',

  'sacola': 'sacola',
  'sacolinha': 'sacola',

  'canudo': 'canudo',
  'canudu': 'canudo',

  'touca': 'touca',
  'touca': 'touca',

  'avental': 'avental',
  'aventau': 'avental',

  'luva': 'luva',
  'luva': 'luva',

  'pano': 'pano',

  'saco de pano': 'saco de pano',
  'sacopano': 'saco de pano',

  // ==========================================
  // 🧂 ESPECIARIAS FINAS
  // ==========================================

  'noz moscada': 'noz moscada',
  'nozmoscada': 'noz moscada',

  'louro': 'louro',
  'louro': 'louro',

  'salsa': 'salsa',
  'salsa': 'salsa',

  'cebolinha': 'cebolinha',
  'cebolinha': 'cebolinha',

  'coentro': 'coentro',
  'coentru': 'coentro',

  'hortela': 'hortela',
  'hortelã': 'hortela',

  'menta': 'menta',
  'menta': 'menta',

  'baunilha': 'baunilha',
  'baunilha': 'baunilha',

  'cravo': 'cravo',
  'cravo': 'cravo',

  'canela': 'canela',

  'ervas finas': 'ervas finas',
  'ervasfinas': 'ervas finas',

  'chimichurri': 'chimichurri',
  'chimichuri': 'chimichurri',
  'chimichurry': 'chimichurri',

  'lemon pepper': 'lemon pepper',
  'lemonpepper': 'lemon pepper',

  // ==========================================
  // 🍞 PADARIA
  // ==========================================

  'massa': 'massa',

  'massa de pastel': 'massa de pastel',
  'massapastel': 'massa de pastel',

  'massa de pizza': 'massa de pizza',
  'massapizza': 'massa de pizza',

  'massa de lasanha': 'massa de lasanha',
  'massalasanha': 'massa de lasanha',

  'massa de pao': 'massa de pao',

  'massa fresca': 'massa fresca',
  'massafresca': 'massa fresca',

  'pao frances': 'pao frances',
  'paofrances': 'pao frances',

  'pao de forma': 'pao de forma',
  'paodeforma': 'pao de forma',

  'pao de hamburguer': 'pao de hamburguer',
  'paodehamburguer': 'pao de hamburguer',
  'pao hamburguer': 'pao de hamburguer',

  'pao de hot dog': 'pao de hot dog',
  'paodehotdog': 'pao de hot dog',
  'pao hot dog': 'pao de hot dog',

  'pao sirio': 'pao sirio',
  'paosirio': 'pao sirio',

  'pao arabe': 'pao arabe',
  'paoarabe': 'pao arabe',

  'broa': 'broa',
  'broa': 'broa',

  'bolo': 'bolo',

  'croissant': 'croissant',
  'croasan': 'croissant',
  'croassan': 'croissant',

  'sonho': 'sonho',
  'sonhu': 'sonho',

  'rosquinha': 'rosquinha',
  'rosquinha': 'rosquinha',

  'biscoito': 'biscoito',

  'cookie': 'cookie',
  'cookies': 'cookie',
  'cooki': 'cookie',

  // ==========================================
  // 🥤 DIVERSOS / OUTROS
  // ==========================================

  'ovo': 'ovo',
  'ovos': 'ovo',

  'clara': 'clara',
  'gema': 'gema',

  'sal': 'sal',

  'sache': 'sache',
  'sachê': 'sache',
  'sach': 'sache',

  'lata': 'lata',
  'lata': 'lata',

  'garrafa': 'garrafa',
  'garrafa': 'garrafa',

  'pet': 'pet',

  'litro': 'litro',
  'litro': 'litro',

  'pacote': 'pacote',
  'pacoti': 'pacote',
  'pct': 'pacote',

  'caixa': 'caixa',

  'fardo': 'fardo',
  'fardu': 'fardo',

  'unidade': 'unidade',
  'unid': 'unidade',

  'kilo': 'kilo',
  'kg': 'kilo',
  'quilograma': 'kilo',
  'quilo': 'kilo',
};

// ============================================
// 🆕 FUNÇÃO AUXILIAR
// ============================================
export function aplicarSinonimo(token) {
  return SINONIMOS[token] || token;
}