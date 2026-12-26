const fs = require('fs');
const path = require('path');
const { BrazilLocation } = require('brazil-location');

const brl = new BrazilLocation();

const pastaRotas = path.join(__dirname, '..', 'public', 'rotas');
const caminhoSaida = path.join(__dirname, '..', 'public', 'ceps_pmg.json');

// ============================================================
// MAPA DE ALIASES
// ============================================================
const aliases = {
    // São Paulo capital
    'ZONA CENTRAL 1': 'SAO PAULO',
    'ZONA CENTRAL 2': 'SAO PAULO',
    'ZONA CENTRAL 3': 'SAO PAULO',
    'ZONA LESTE 1': 'SAO PAULO',
    'ZONA LESTE 2': 'SAO PAULO',
    'ZONA LESTE 3': 'SAO PAULO',
    'ZONA NORTE 1': 'SAO PAULO',
    'ZONA NORTE 2': 'SAO PAULO',
    'ZONA NORTE 3': 'SAO PAULO',
    'ZONA OESTE 1': 'SAO PAULO',
    'ZONA SUL 1': 'SAO PAULO',
    'ZONA SUL 2': 'SAO PAULO',
    'ZONA SUL 3 - AR 1': 'SAO PAULO',
    'ZONA SUL 3 - AR 2': 'SAO PAULO',
    'ZONA SUL 3 - AR 3': 'SAO PAULO',
    'ZONA SUL 3A': 'SAO PAULO',
    'ZONA SUL 3B': 'SAO PAULO',
    'ZONA SUL 4': 'SAO PAULO',
    'METRÔ 1': 'SAO PAULO',
    'METRÔ 2': 'SAO PAULO',
    'NOVA ZONA': 'SAO PAULO',

    // Guarulhos
    'GUARULHOS1': 'GUARULHOS',
    'GUARULHOS2': 'GUARULHOS',

    // Ilhabela
    'ILHA BELA NORTE / CENTRO': 'ILHABELA',
    'ILHA BELA SUL': 'ILHABELA',

    // Cotia
    'CAUCAIA DO ALTO': 'COTIA',

    // Camanducaia
    'MONTE VERDE': 'CAMANDUCAIA',

    // Correções de nomes
    'AMERICO CAMPOS': 'AMERICO DE CAMPOS',
    'ARTHUR NOGUEIRA': 'ARTUR NOGUEIRA',
    'BIRITIBA-MIRIM': 'BIRITIBA MIRIM',
    'CAMPANHA': 'CAMPINAS',
    'DOURADO SP': 'DOURADO',
    'EMBU GUAÇU': 'EMBU-GUAÇU',
    'ESTRELA D OESTE': "ESTRELA D'OESTE",
    'SANTA BARBARA D OESTE': "SANTA BARBARA D'OESTE",
    'SÃO LUIS DO PARAITINGA': 'SAO LUIZ DO PARAITINGA',
    'AGUAÍ - SP': 'AGUAI',
};

// ============================================================
// 🚨 CORREÇÕES MANUAIS DE FAIXAS DE CEP
// Cidades que a brazil-location retorna faixa ERRADA (de outro estado)
// Formato: 'NOME DA CIDADE': { cepi: 'XXXXX-XXX', cepf: 'XXXXX-XXX' }
// ============================================================
const CORRECOES_FAIXAS = {
    // Estado de SP - faixas corretas
    'AMPARO': { cepi: '13900-000', cepf: '13909-999' },
    'APARECIDA': { cepi: '12570-000', cepf: '12579-999' },
    'BARRA BONITA': { cepi: '17340-000', cepf: '17349-999' },
    'BORBOREMA': { cepi: '14955-000', cepf: '14959-999' },
    'CEDRAL': { cepi: '15895-000', cepf: '15899-999' },
    'ELDORADO': { cepi: '11960-000', cepf: '11999-999' },
    'GUAÍRA': { cepi: '14790-000', cepf: '14799-999' },
    'GUARACI': { cepi: '15420-000', cepf: '15424-999' },
    'JABORANDI': { cepi: '14775-000', cepf: '14779-999' },
    'JARDINÓPOLIS': { cepi: '14670-000', cepf: '14679-999' },
    'NOVO HORIZONTE': { cepi: '14960-000', cepf: '14969-999' },
    'PALMITAL': { cepi: '19970-000', cepf: '19979-999' },
    'PARAISO': { cepi: '15825-000', cepf: '15829-999' },
    'PRAIA GRANDE': { cepi: '11700-000', cepf: '11729-999' },
    'RIO CLARO': { cepi: '13500-000', cepf: '13509-999' },
    'SANTA ISABEL': { cepi: '07500-000', cepf: '07599-999' },
    'SÃO CARLOS': { cepi: '13560-000', cepf: '13579-999' },
    'SÃO PEDRO': { cepi: '13520-000', cepf: '13529-999' },
    'SÃO SEBASTIÃO': { cepi: '11600-000', cepf: '11629-999' },
    'SÃO VICENTE': { cepi: '11300-000', cepf: '11399-999' },
    'SERTÃOZINHO': { cepi: '14160-000', cepf: '14179-999' },
    'TABATINGA': { cepi: '14910-000', cepf: '14914-999' },
    'TAPIRAÍ': { cepi: '18180-000', cepf: '18184-999' },
    'TERRA ROXA': { cepi: '14745-000', cepf: '14749-999' },
    'VARGEM': { cepi: '13185-000', cepf: '13189-999' },

    // Cidades da Grande SP / RMSP que faltam (adicionar manualmente)
    'BIRITIBA-MIRIM': { cepi: '08940-000', cepf: '08940-970' },
    'EMBU DAS ARTES': { cepi: '06800-000', cepf: '06849-999' },
    'ITAPECERICA DA SERRA': { cepi: '06850-000', cepf: '06899-999' },
};

// ============================================================
// 🚨 CIDADES EXTRAS QUE NÃO ESTÃO NAS ROTAS MAS QUE A PMG ATENDE
// (adicionar manualmente por serem RMSP)
// ============================================================
const CIDADES_EXTRAS = {
    'BIRITIBA-MIRIM': {
        cidade: 'Biritiba-Mirim',
        uf: 'SP',
        cepi: '08940-000',
        cepf: '08940-970',
        terca: true,
        quarta: true,
        quinta: true,
        sexta: true,
    },
    'EMBU DAS ARTES': {
        cidade: 'Embu das Artes',
        uf: 'SP',
        cepi: '06800-000',
        cepf: '06849-999',
        terca: true,
        quarta: true,
        quinta: true,
        sexta: true,
    },
    'ITAPECERICA DA SERRA': {
        cidade: 'Itapecerica da Serra',
        uf: 'SP',
        cepi: '06850-000',
        cepf: '06899-999',
        terca: true,
        quarta: true,
        quinta: true,
        sexta: true,
    },
    'SANTA ISABEL': {
        cidade: 'Santa Isabel',
        uf: 'SP',
        cepi: '07500-000',
        cepf: '07599-999',
        terca: true,
        quarta: true,
        quinta: true,
        sexta: true,
    },
};

function normalizar(str) {
    return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().trim();
}

function encontrarCidadeNaBiblioteca(uf, nomeCidade) {
    const nomeNorm = normalizar(nomeCidade);
    try {
        const cidadesDoUF = brl.citiesUF(uf);
        return cidadesDoUF.find(c => normalizar(c) === nomeNorm);
    } catch (e) {
        return null;
    }
}

function processarArquivoRotas(caminhoArquivo, uf) {
    const rotas = JSON.parse(fs.readFileSync(caminhoArquivo, 'utf8'));
    const resultado = {};
    const faltando = [];
    let encontradas = 0;

    for (const chaveOriginal of Object.keys(rotas)) {
        let nomeCidade = chaveOriginal.replace(new RegExp(`-${uf}$`, 'i'), '').trim();

        if (aliases[nomeCidade]) {
            nomeCidade = aliases[nomeCidade];
        }

        // Verifica se tem correção manual de faixa
        const correcao = CORRECOES_FAIXAS[chaveOriginal];
        if (correcao) {
            resultado[chaveOriginal] = {
                cidade: nomeCidade === 'SAO PAULO' ? 'São Paulo' : nomeCidade,
                uf: uf,
                cepi: correcao.cepi,
                cepf: correcao.cepf,
                ...rotas[chaveOriginal]
            };
            encontradas++;
            continue;
        }

        const nomeExato = encontrarCidadeNaBiblioteca(uf, nomeCidade);

        if (!nomeExato) {
            faltando.push(`${chaveOriginal} (não achou "${nomeCidade}" na lib)`);
            continue;
        }

        try {
            const faixa = brl.cepCityRange(nomeExato);
            if (faixa && faixa.inicio && faixa.final) {
                const ini = String(faixa.inicio).padStart(8, '0');
                const fim = String(faixa.final).padStart(8, '0');
                resultado[chaveOriginal] = {
                    cidade: nomeExato,
                    uf: uf,
                    cepi: `${ini.slice(0, 5)}-${ini.slice(5)}`,
                    cepf: `${fim.slice(0, 5)}-${fim.slice(5)}`,
                    ...rotas[chaveOriginal]
                };
                encontradas++;
            } else {
                faltando.push(`${chaveOriginal} (faixa vazia)`);
            }
        } catch (e) {
            faltando.push(`${chaveOriginal} (erro: ${e.message})`);
        }
    }

    return { resultado, faltando, encontradas, total: Object.keys(rotas).length };
}

const resultadoFinal = {};
const todosFaltando = [];

const arquivos = fs.readdirSync(pastaRotas).filter(f => f.endsWith('.json'));

console.log(`📁 Encontrados ${arquivos.length} arquivos de rotas:\n`);

for (const arquivo of arquivos) {
    const uf = path.basename(arquivo, '.json').toUpperCase().slice(-2);
    if (!/^[A-Z]{2}$/.test(uf)) {
        console.log(`⚠️ Ignorando ${arquivo} (não consegui extrair UF)`);
        continue;
    }

    console.log(`📄 Processando ${arquivo} (UF: ${uf})...`);
    const { resultado, faltando, encontradas, total } = processarArquivoRotas(
        path.join(pastaRotas, arquivo),
        uf
    );

    resultadoFinal[uf] = resultado;
    todosFaltando.push(...faltando);

    console.log(`   ✅ ${encontradas}/${total} cidades encontradas`);
    if (faltando.length > 0) {
        console.log(`   ❌ ${faltando.length} faltando`);
    }
}

// ============================================================
// Adiciona as cidades extras (RMSP) na UF SP
// ============================================================
if (!resultadoFinal['SP']) resultadoFinal['SP'] = {};

for (const chave of Object.keys(CIDADES_EXTRAS)) {
    if (!resultadoFinal['SP'][chave]) {
        resultadoFinal['SP'][chave] = CIDADES_EXTRAS[chave];
    }
}

// Ordena as chaves de SP alfabeticamente
const spOrdenado = {};
Object.keys(resultadoFinal['SP']).sort().forEach(k => {
    spOrdenado[k] = resultadoFinal['SP'][k];
});
resultadoFinal['SP'] = spOrdenado;

fs.writeFileSync(caminhoSaida, JSON.stringify(resultadoFinal, null, 2), 'utf8');

console.log(`\n========================================`);
console.log(`✅ Arquivo salvo: ${caminhoSaida}`);
console.log(`Total de UFs: ${Object.keys(resultadoFinal).length}`);
console.log(`Total de cidades: ${Object.values(resultadoFinal).reduce((s, uf) => s + Object.keys(uf).length, 0)}`);
console.log(`Total faltando: ${todosFaltando.length}`);

if (todosFaltando.length > 0) {
    console.log(`\n⚠️ Cidades não encontradas:`);
    todosFaltando.forEach(c => console.log(`  - ${c}`));
}