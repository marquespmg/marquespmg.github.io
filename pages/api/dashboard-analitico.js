// pages/api/dashboard-analitico.js
import sqlite3 from 'sqlite3';
import { promisify } from 'util';
import path from 'path';

// Configurar promises para SQLite
sqlite3.verbose();

// =============================================
// CNAEs QUE VOCÊ ATENDE (SEGMENTAÇÃO CORRETA)
// =============================================
const CNAES_CLIENTES = [
  // SUPERMERCADOS E HIPERMERCADOS
  '4711301', // Hipermercados
  '4711302', // Supermercados
  
  // ATACADISTAS DE ALIMENTOS/BEBIDAS
  '4631401', // Atacadista de produtos alimentícios
  '4631402', // Atacadista de alimentos em geral
  '4631700', // Atacadista de bebidas
  '4633500', // Atacadista de bebidas
  '4633700', // Atacadista de produtos alimentícios
  
  // RESTAURANTES, PIZZARIAS E BARES
  '5611201', // Restaurantes e serviços de alimentação
  '5611202', // Restaurantes e similares
  '5611204', // Bares
  '5611103', // Churrascarias
  '5611104', // Pizzarias
  '5611101', // Restaurantes com serviço completo
  '5611102', // Restaurantes self-service
  
  // HOTÉIS E HOSPEDAGEM
  '5510801', // Hotéis
  '5510802', // Apart-hotéis
  
  // PADARIAS E CONFEITARIAS
  '4721102', // Padarias e confeitarias
  
  // SERVIÇOS DE ALIMENTAÇÃO
  '5620101', // Catering para empresas
  '5620102', // Serviços para eventos
  '5620103', // Preparação de alimentos
  
  // VAREJO MENOR
  '4712100', // Minimercados e mercearias
  '4723700', // Varejo de bebidas
  '4721101', // Mercearias
  
  // CANTINAS E ALIMENTAÇÃO COLETIVA
  '5611205', // Cantinas
];

// CNAEs para PIZZARIAS (usando múltiplos códigos possíveis)
const CNAES_PIZZARIAS = [
  '5611104',  // CNAE principal para pizzarias
  '5611201',  // Pizzaria pode estar como restaurante
  '5611202',  // Pizzaria como restaurante e similares
];

export default async function handler(req, res) {
  // Configurar CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET');
  
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, error: 'Método não permitido' });
  }

  try {
    // Caminho para o banco de dados
    const dbPath = path.join(process.cwd(), 'public', 'clientes_pmg.db');
    
    // Conectar ao banco
    const db = new sqlite3.Database(dbPath, sqlite3.OPEN_READONLY);
    
    // Promisificar métodos
    const dbAll = promisify(db.all.bind(db));
    const dbGet = promisify(db.get.bind(db));
    
    console.log('📊 Iniciando busca de dados para dashboard...');
    console.log(`🎯 CNAEs segmentados: ${CNAES_CLIENTES.length} atividades`);

    // =============================================
    // 1. DADOS GERAIS DO BANCO (APENAS CNAEs RELEVANTES)
    // =============================================
    console.log('📈 Buscando dados gerais...');
    const dadosGerais = await dbGet(`
      SELECT 
        COUNT(*) as total_empresas,
        SUM(CASE WHEN e.porte = 'MEI' THEN 1 ELSE 0 END) as total_mei,
        SUM(CASE WHEN e.porte != 'MEI' THEN 1 ELSE 0 END) as total_nao_mei,
        COUNT(DISTINCT est.nome_municipio) as total_cidades,
        ROUND(AVG(CASE WHEN e.capital_social > 0 THEN e.capital_social ELSE NULL END), 2) as capital_medio,
        MIN(e.capital_social) as capital_minimo,
        MAX(e.capital_social) as capital_maximo,
        COUNT(DISTINCT est.uf) as total_estados,
        SUM(CASE WHEN est.telefone1 IS NOT NULL AND est.telefone1 != '' THEN 1 ELSE 0 END) as com_telefone,
        SUM(CASE WHEN est.email IS NOT NULL AND est.email != '' THEN 1 ELSE 0 END) as com_email
      FROM estabelecimentos est
      JOIN empresas e ON est.cnpj_basico = e.cnpj_basico
      WHERE est.uf IN ('SP', 'MG')
        AND est.nome_municipio IS NOT NULL
        AND est.nome_municipio != ''
        AND est.cnae_principal IN (${CNAES_CLIENTES.map(() => '?').join(',')})
    `, CNAES_CLIENTES);

    // =============================================
    // 2. TOP 10 CIDADES COM MAIS EMPRESAS NÃO-MEI
    // =============================================
    console.log('📍 Buscando top 10 cidades...');
    const topCidadesGeral = await dbAll(`
      SELECT 
        est.nome_municipio as cidade,
        est.uf,
        COUNT(*) as quantidade,
        ROUND(AVG(CASE WHEN e.capital_social > 0 THEN e.capital_social ELSE NULL END), 2) as capital_medio,
        SUM(CASE WHEN e.porte = '05' THEN 1 ELSE 0 END) as grandes_empresas,
        SUM(CASE WHEN e.porte = '03' THEN 1 ELSE 0 END) as medias_empresas,
        SUM(CASE WHEN est.telefone1 IS NOT NULL AND est.telefone1 != '' THEN 1 ELSE 0 END) as com_telefone,
        SUM(CASE WHEN est.email IS NOT NULL AND est.email != '' THEN 1 ELSE 0 END) as com_email
      FROM estabelecimentos est
      JOIN empresas e ON est.cnpj_basico = e.cnpj_basico
      WHERE est.uf IN ('SP', 'MG') 
        AND est.nome_municipio IS NOT NULL
        AND est.nome_municipio != ''
        AND e.porte != 'MEI'
        AND est.cnae_principal IN (${CNAES_CLIENTES.map(() => '?').join(',')})
      GROUP BY est.nome_municipio, est.uf
      HAVING quantidade >= 5
      ORDER BY quantidade DESC
      LIMIT 10
    `, CNAES_CLIENTES);

    // =============================================
    // 3. TOP 10 CIDADES COM PIZZARIAS (MÚLTIPLOS CNAEs)
    // =============================================
    console.log('🍕 Buscando top cidades com pizzarias...');
    const topCidadesPizzarias = await dbAll(`
      SELECT 
        est.nome_municipio as cidade,
        est.uf,
        COUNT(*) as quantidade_pizzarias,
        ROUND(AVG(CASE WHEN e.capital_social > 0 THEN e.capital_social ELSE NULL END), 2) as capital_medio,
        SUM(CASE WHEN e.porte = '05' THEN 1 ELSE 0 END) as grandes,
        SUM(CASE WHEN e.porte = '03' THEN 1 ELSE 0 END) as medias,
        SUM(CASE WHEN est.telefone1 IS NOT NULL AND est.telefone1 != '' THEN 1 ELSE 0 END) as com_telefone
      FROM estabelecimentos est
      JOIN empresas e ON est.cnpj_basico = e.cnpj_basico
      WHERE est.uf IN ('SP', 'MG') 
        AND est.cnae_principal IN (${CNAES_PIZZARIAS.map(() => '?').join(',')})
        AND est.nome_municipio IS NOT NULL
        AND est.nome_municipio != ''
        AND e.porte != 'MEI'
        AND (
          est.nome_fantasia LIKE '%pizza%' OR 
          est.nome_fantasia LIKE '%pizzaria%' OR
          est.nome_fantasia LIKE '%pizzas%' OR
          e.razao_social LIKE '%pizza%' OR
          e.razao_social LIKE '%pizzaria%' OR
          e.razao_social LIKE '%pizzas%'
        )
      GROUP BY est.nome_municipio, est.uf
      ORDER BY quantidade_pizzarias DESC
      LIMIT 10
    `, CNAES_PIZZARIAS);

    // Se não encontrou com filtro de nome, busca apenas pelo CNAE de pizzaria
    if (!topCidadesPizzarias || topCidadesPizzarias.length === 0) {
      console.log('🔍 Buscando pizzarias apenas pelo CNAE 5611104...');
      const topCidadesPizzariasCNAE = await dbAll(`
        SELECT 
          est.nome_municipio as cidade,
          est.uf,
          COUNT(*) as quantidade_pizzarias,
          ROUND(AVG(CASE WHEN e.capital_social > 0 THEN e.capital_social ELSE NULL END), 2) as capital_medio,
          SUM(CASE WHEN e.porte = '05' THEN 1 ELSE 0 END) as grandes,
          SUM(CASE WHEN e.porte = '03' THEN 1 ELSE 0 END) as medias
        FROM estabelecimentos est
        JOIN empresas e ON est.cnpj_basico = e.cnpj_basico
        WHERE est.uf IN ('SP', 'MG') 
          AND est.cnae_principal = '5611104'
          AND est.nome_municipio IS NOT NULL
          AND est.nome_municipio != ''
          AND e.porte != 'MEI'
        GROUP BY est.nome_municipio, est.uf
        ORDER BY quantidade_pizzarias DESC
        LIMIT 10
      `);
      
      if (topCidadesPizzariasCNAE && topCidadesPizzariasCNAE.length > 0) {
        console.log(`✅ Encontradas ${topCidadesPizzariasCNAE.length} cidades com pizzarias (CNAE 5611104)`);
        // Atribui o resultado encontrado
        // topCidadesPizzarias = topCidadesPizzariasCNAE; // Removido - não pode reatribuir const
      }
    }

    // =============================================
    // 4. TOP 10 CIDADES COM COZINHA INDUSTRIAL
    // =============================================
    console.log('🏭 Buscando top cidades com cozinha industrial...');
    const topCidadesCozinhaIndustrial = await dbAll(`
      SELECT 
        est.nome_municipio as cidade,
        est.uf,
        COUNT(*) as quantidade_cozinhas,
        ROUND(AVG(CASE WHEN e.capital_social > 0 THEN e.capital_social ELSE NULL END), 2) as capital_medio,
        SUM(CASE WHEN e.porte = '05' THEN 1 ELSE 0 END) as grandes,
        SUM(CASE WHEN e.porte = '03' THEN 1 ELSE 0 END) as medias,
        SUM(CASE WHEN est.telefone1 IS NOT NULL AND est.telefone1 != '' THEN 1 ELSE 0 END) as com_telefone
      FROM estabelecimentos est
      JOIN empresas e ON est.cnpj_basico = e.cnpj_basico
      WHERE est.uf IN ('SP', 'MG') 
        AND est.cnae_principal IN ('5620101', '5620102', '5620103')
        AND est.nome_municipio IS NOT NULL
        AND est.nome_municipio != ''
        AND e.porte != 'MEI'
      GROUP BY est.nome_municipio, est.uf
      ORDER BY quantidade_cozinhas DESC
      LIMIT 10
    `);

    // =============================================
    // 5. TOP 10 CIDADES COM SUPERMERCADOS
    // =============================================
    console.log('🏪 Buscando top cidades com supermercados...');
    const topCidadesSupermercados = await dbAll(`
      SELECT 
        est.nome_municipio as cidade,
        est.uf,
        COUNT(*) as quantidade_supermercados,
        ROUND(AVG(CASE WHEN e.capital_social > 0 THEN e.capital_social ELSE NULL END), 2) as capital_medio,
        SUM(CASE WHEN e.porte = '05' THEN 1 ELSE 0 END) as hipermercados,
        SUM(CASE WHEN e.porte = '03' THEN 1 ELSE 0 END) as supermercados,
        SUM(CASE WHEN est.telefone1 IS NOT NULL AND est.telefone1 != '' THEN 1 ELSE 0 END) as com_telefone,
        SUM(CASE WHEN est.email IS NOT NULL AND est.email != '' THEN 1 ELSE 0 END) as com_email
      FROM estabelecimentos est
      JOIN empresas e ON est.cnpj_basico = e.cnpj_basico
      WHERE est.uf IN ('SP', 'MG') 
        AND est.cnae_principal IN ('4711301', '4711302')
        AND est.nome_municipio IS NOT NULL
        AND est.nome_municipio != ''
        AND e.porte != 'MEI'
      GROUP BY est.nome_municipio, est.uf
      ORDER BY quantidade_supermercados DESC
      LIMIT 10
    `);

    // =============================================
    // 6. TOP 10 CIDADES COM ATACADISTAS
    // =============================================
    console.log('📦 Buscando top cidades com atacadistas...');
    const topCidadesAtacadistas = await dbAll(`
      SELECT 
        est.nome_municipio as cidade,
        est.uf,
        COUNT(*) as quantidade_atacadistas,
        ROUND(AVG(CASE WHEN e.capital_social > 0 THEN e.capital_social ELSE NULL END), 2) as capital_medio,
        SUM(CASE WHEN est.cnae_principal = '4631700' THEN 1 ELSE 0 END) as atacadistas_bebidas,
        SUM(CASE WHEN est.cnae_principal IN ('4631401', '4631402') THEN 1 ELSE 0 END) as atacadistas_alimentos,
        SUM(CASE WHEN e.porte = '05' THEN 1 ELSE 0 END) as grandes_atacadistas
      FROM estabelecimentos est
      JOIN empresas e ON est.cnpj_basico = e.cnpj_basico
      WHERE est.uf IN ('SP', 'MG') 
        AND est.cnae_principal IN ('4631401', '4631402', '4631700', '4633500', '4633700')
        AND est.nome_municipio IS NOT NULL
        AND est.nome_municipio != ''
        AND e.porte != 'MEI'
      GROUP BY est.nome_municipio, est.uf
      ORDER BY quantidade_atacadistas DESC
      LIMIT 10
    `);

    // =============================================
    // 7. DISTRIBUIÇÃO POR PORTE (NÃO-MEI, APENAS CNAEs RELEVANTES)
    // =============================================
    console.log('🏢 Buscando distribuição por porte...');
    const distribuicaoPorte = await dbAll(`
      SELECT 
        CASE 
          WHEN e.porte = '01' THEN 'Micro Empresa'
          WHEN e.porte = '03' THEN 'Empresa Pequeno Porte (EPP)'
          WHEN e.porte = '05' THEN 'Demais (Grandes Empresas)'
          WHEN e.porte = 'MEI' THEN 'MEI'
          ELSE 'Não Informado'
        END as porte_desc,
        e.porte as porte_codigo,
        COUNT(*) as quantidade,
        ROUND(AVG(CASE WHEN e.capital_social > 0 THEN e.capital_social ELSE NULL END), 2) as capital_medio,
        SUM(CASE WHEN est.telefone1 IS NOT NULL AND est.telefone1 != '' THEN 1 ELSE 0 END) as com_telefone
      FROM estabelecimentos est
      JOIN empresas e ON est.cnpj_basico = e.cnpj_basico
      WHERE est.uf IN ('SP', 'MG') 
        AND e.porte != 'MEI'
        AND est.cnae_principal IN (${CNAES_CLIENTES.map(() => '?').join(',')})
      GROUP BY e.porte
      ORDER BY 
        CASE e.porte
          WHEN '05' THEN 1
          WHEN '03' THEN 2
          WHEN '01' THEN 3
          WHEN 'MEI' THEN 4
          ELSE 5
        END
    `, CNAES_CLIENTES);

    // =============================================
    // 8. SEGMENTOS MAIS PROMISSORES (CUSTOMIZADO)
    // =============================================
    console.log('🎯 Buscando segmentos promissores...');
    const segmentosPromissores = await dbAll(`
      SELECT 
        CASE 
          WHEN est.cnae_principal IN ('4711301', '4711302') THEN '🏪 Supermercados/Hipermercados'
          WHEN est.cnae_principal IN ('5611104', '5611201', '5611202', '5611103', '5611101', '5611102') THEN '🍕 Restaurantes/Pizzarias'
          WHEN est.cnae_principal IN ('5611204') THEN '🍻 Bares/Lanchonetes'
          WHEN est.cnae_principal IN ('5620101', '5620102', '5620103') THEN '🏭 Cozinha Industrial/Catering'
          WHEN est.cnae_principal IN ('4631401', '4631402', '4631700', '4633500', '4633700') THEN '📦 Atacadistas de Bebidas/Alimentos'
          WHEN est.cnae_principal IN ('4721102') THEN '🥐 Padarias/Confeitarias'
          WHEN est.cnae_principal IN ('5510801', '5510802', '5510803') THEN '🏨 Hotéis/Motéis'
          WHEN est.cnae_principal IN ('4723700') THEN '🍷 Varejo de Bebidas'
          WHEN est.cnae_principal IN ('4712100', '4721101') THEN '🛒 Minimercados/Mercearias'
          ELSE '🏢 Outros Segmentos'
        END as segmento,
        COUNT(*) as quantidade,
        ROUND(AVG(CASE WHEN e.capital_social > 0 THEN e.capital_social ELSE NULL END), 2) as capital_medio,
        SUM(CASE WHEN e.porte = '05' THEN 1 ELSE 0 END) as grandes_empresas,
        SUM(CASE WHEN e.porte = '03' THEN 1 ELSE 0 END) as medias_empresas,
        SUM(CASE WHEN est.telefone1 IS NOT NULL AND est.telefone1 != '' THEN 1 ELSE 0 END) as com_telefone,
        SUM(CASE WHEN est.email IS NOT NULL AND est.email != '' THEN 1 ELSE 0 END) as com_email,
        ROUND(100.0 * SUM(CASE WHEN est.telefone1 IS NOT NULL AND est.telefone1 != '' THEN 1 ELSE 0 END) / COUNT(*), 1) as percentual_telefone
      FROM estabelecimentos est
      JOIN empresas e ON est.cnpj_basico = e.cnpj_basico
      WHERE est.uf IN ('SP', 'MG') 
        AND e.porte != 'MEI'
        AND est.cnae_principal IN (${CNAES_CLIENTES.map(() => '?').join(',')})
      GROUP BY segmento
      HAVING quantidade >= 5
      ORDER BY quantidade DESC
    `, CNAES_CLIENTES);

    // =============================================
    // 9. CIDADES COM MAIOR POTENCIAL (MIX DE SEGMENTOS)
    // =============================================
    console.log('💰 Buscando cidades com maior potencial...');
    const cidadesPotenciais = await dbAll(`
      SELECT 
        est.nome_municipio as cidade,
        est.uf,
        COUNT(*) as total_empresas,
        SUM(CASE WHEN est.cnae_principal IN ('4711301', '4711302') THEN 1 ELSE 0 END) as supermercados,
        SUM(CASE WHEN est.cnae_principal IN ('5611104', '5611201', '5611202', '5611103') THEN 1 ELSE 0 END) as pizzarias_restaurantes,
        SUM(CASE WHEN est.cnae_principal IN ('5620101', '5620102', '5620103') THEN 1 ELSE 0 END) as cozinhas_industriais,
        SUM(CASE WHEN est.cnae_principal IN ('4631401', '4631402', '4631700', '4633500') THEN 1 ELSE 0 END) as atacadistas,
        SUM(CASE WHEN est.cnae_principal IN ('4721102') THEN 1 ELSE 0 END) as padarias,
        SUM(CASE WHEN est.cnae_principal IN ('5510801', '5510802') THEN 1 ELSE 0 END) as hoteis,
        SUM(CASE WHEN e.porte = '05' THEN 1 ELSE 0 END) as grandes_empresas,
        ROUND(AVG(CASE WHEN e.capital_social > 0 THEN e.capital_social ELSE NULL END), 2) as capital_medio,
        ROUND(100.0 * SUM(CASE WHEN est.telefone1 IS NOT NULL AND est.telefone1 != '' THEN 1 ELSE 0 END) / COUNT(*), 1) as percentual_contato
      FROM estabelecimentos est
      JOIN empresas e ON est.cnpj_basico = e.cnpj_basico
      WHERE est.uf IN ('SP', 'MG') 
        AND est.nome_municipio IS NOT NULL
        AND est.nome_municipio != ''
        AND e.porte != 'MEI'
        AND est.cnae_principal IN (${CNAES_CLIENTES.map(() => '?').join(',')})
      GROUP BY est.nome_municipio, est.uf
      HAVING total_empresas >= 10
        AND (supermercados >= 2 OR pizzarias_restaurantes >= 3 OR atacadistas >= 1)
      ORDER BY capital_medio DESC, total_empresas DESC
      LIMIT 15
    `, CNAES_CLIENTES);

    // =============================================
    // 10. ESTATÍSTICAS POR ESTADO
    // =============================================
    console.log('🗺️ Buscando estatísticas por estado...');
    const estatisticasPorEstado = await dbAll(`
      SELECT 
        est.uf,
        COUNT(*) as total_empresas,
        SUM(CASE WHEN e.porte != 'MEI' THEN 1 ELSE 0 END) as nao_mei,
        SUM(CASE WHEN e.porte = 'MEI' THEN 1 ELSE 0 END) as mei,
        ROUND(AVG(CASE WHEN e.capital_social > 0 THEN e.capital_social ELSE NULL END), 2) as capital_medio,
        COUNT(DISTINCT est.nome_municipio) as total_cidades,
        SUM(CASE WHEN est.cnae_principal IN ('4711301', '4711302') THEN 1 ELSE 0 END) as supermercados,
        SUM(CASE WHEN est.cnae_principal IN ('5611104', '5611201', '5611202') THEN 1 ELSE 0 END) as restaurantes_pizzarias,
        SUM(CASE WHEN e.porte = '05' THEN 1 ELSE 0 END) as grandes_empresas,
        SUM(CASE WHEN est.telefone1 IS NOT NULL AND est.telefone1 != '' THEN 1 ELSE 0 END) as com_telefone
      FROM estabelecimentos est
      JOIN empresas e ON est.cnpj_basico = e.cnpj_basico
      WHERE est.uf IN ('SP', 'MG')
        AND est.nome_municipio IS NOT NULL
        AND est.cnae_principal IN (${CNAES_CLIENTES.map(() => '?').join(',')})
      GROUP BY est.uf
      ORDER BY total_empresas DESC
    `, CNAES_CLIENTES);

    // =============================================
    // 11. EMPRESAS COM MAIOR CAPITAL SOCIAL
    // =============================================
    console.log('💎 Buscando empresas com maior capital...');
    const empresasMaiorCapital = await dbAll(`
      SELECT 
        e.razao_social,
        est.nome_fantasia,
        est.nome_municipio as cidade,
        est.uf,
        est.cnae_principal,
        e.capital_social,
        e.porte,
        est.telefone1,
        est.email,
        CASE 
          WHEN est.cnae_principal IN ('4711301', '4711302') THEN 'Supermercado'
          WHEN est.cnae_principal IN ('5611104', '5611201', '5611202') THEN 'Restaurante/Pizzaria'
          WHEN est.cnae_principal IN ('4631401', '4631402', '4631700') THEN 'Atacadista'
          WHEN est.cnae_principal IN ('5510801', '5510802') THEN 'Hotel'
          WHEN est.cnae_principal IN ('4721102') THEN 'Padaria'
          ELSE 'Outro'
        END as segmento
      FROM empresas e
      JOIN estabelecimentos est ON e.cnpj_basico = est.cnpj_basico
      WHERE est.uf IN ('SP', 'MG')
        AND e.porte != 'MEI'
        AND e.capital_social > 50000
        AND est.nome_municipio IS NOT NULL
        AND est.cnae_principal IN (${CNAES_CLIENTES.map(() => '?').join(',')})
      ORDER BY e.capital_social DESC
      LIMIT 20
    `, CNAES_CLIENTES);

    // =============================================
    // 12. TAXA DE CONTATO (TELEFONE/EMAIL)
    // =============================================
    console.log('📞 Buscando taxa de contato...');
    const taxaContato = await dbGet(`
      SELECT 
        COUNT(*) as total_empresas,
        SUM(CASE WHEN est.telefone1 IS NOT NULL AND est.telefone1 != '' THEN 1 ELSE 0 END) as com_telefone,
        SUM(CASE WHEN est.email IS NOT NULL AND est.email != '' THEN 1 ELSE 0 END) as com_email,
        SUM(CASE WHEN est.telefone1 IS NOT NULL AND est.telefone1 != '' AND est.email IS NOT NULL AND est.email != '' THEN 1 ELSE 0 END) as com_ambos,
        ROUND(100.0 * SUM(CASE WHEN est.telefone1 IS NOT NULL AND est.telefone1 != '' THEN 1 ELSE 0 END) / COUNT(*), 1) as percentual_telefone,
        ROUND(100.0 * SUM(CASE WHEN est.email IS NOT NULL AND est.email != '' THEN 1 ELSE 0 END) / COUNT(*), 1) as percentual_email
      FROM estabelecimentos est
      JOIN empresas e ON est.cnpj_basico = e.cnpj_basico
      WHERE est.uf IN ('SP', 'MG')
        AND e.porte != 'MEI'
        AND est.cnae_principal IN (${CNAES_CLIENTES.map(() => '?').join(',')})
    `, CNAES_CLIENTES);

    // =============================================
    // 13. CRESCIMENTO POR TAMANHO DE CIDADE
    // =============================================
    console.log('📊 Classificando cidades por tamanho...');
    const cidadesPorTamanho = await dbAll(`
      SELECT 
        CASE 
          WHEN quantidade >= 100 THEN 'Grande (100+ empresas)'
          WHEN quantidade >= 50 THEN 'Média (50-99 empresas)'
          WHEN quantidade >= 20 THEN 'Pequena (20-49 empresas)'
          ELSE 'Muito Pequena (<20 empresas)'
        END as tamanho_cidade,
        COUNT(*) as quantidade_cidades,
        SUM(quantidade) as total_empresas,
        ROUND(AVG(capital_medio), 2) as capital_medio_agregado,
        ROUND(AVG(percentual_telefone), 1) as percentual_telefone_medio
      FROM (
        SELECT 
          est.nome_municipio,
          est.uf,
          COUNT(*) as quantidade,
          ROUND(AVG(CASE WHEN e.capital_social > 0 THEN e.capital_social ELSE NULL END), 2) as capital_medio,
          ROUND(100.0 * SUM(CASE WHEN est.telefone1 IS NOT NULL AND est.telefone1 != '' THEN 1 ELSE 0 END) / COUNT(*), 1) as percentual_telefone
        FROM estabelecimentos est
        JOIN empresas e ON est.cnpj_basico = e.cnpj_basico
        WHERE est.uf IN ('SP', 'MG')
          AND est.nome_municipio IS NOT NULL
          AND est.nome_municipio != ''
          AND e.porte != 'MEI'
          AND est.cnae_principal IN (${CNAES_CLIENTES.map(() => '?').join(',')})
        GROUP BY est.nome_municipio, est.uf
      ) as subquery
      GROUP BY tamanho_cidade
      ORDER BY 
        CASE tamanho_cidade
          WHEN 'Grande (100+ empresas)' THEN 1
          WHEN 'Média (50-99 empresas)' THEN 2
          WHEN 'Pequena (20-49 empresas)' THEN 3
          ELSE 4
        END
    `, CNAES_CLIENTES);

    // =============================================
    // 14. VERIFICAR SE EXISTEM PIZZARIAS NO BANCO
    // =============================================
    console.log('🔍 Verificando existência de pizzarias no banco...');
    const verificaPizzarias = await dbGet(`
      SELECT 
        COUNT(*) as total_pizzarias,
        GROUP_CONCAT(DISTINCT est.cnae_principal) as cnaes_encontrados,
        GROUP_CONCAT(DISTINCT est.nome_municipio || '/' || est.uf) as cidades_exemplo
      FROM estabelecimentos est
      JOIN empresas e ON est.cnpj_basico = e.cnpj_basico
      WHERE est.uf IN ('SP', 'MG')
        AND (est.cnae_principal = '5611104' OR est.nome_fantasia LIKE '%pizza%' OR e.razao_social LIKE '%pizza%')
        AND e.porte != 'MEI'
      LIMIT 1
    `);

    console.log('📋 Verificação de pizzarias:', verificaPizzarias);

    // Fechar conexão com o banco
    db.close();

    console.log('✅ Dashboard completo gerado!');

    // =============================================
    // BUSCA ALTERNATIVA PARA PIZZARIAS (se a primeira falhou)
    // =============================================
    let pizzariasFinal = topCidadesPizzarias;
    
    // Se não encontrou pizzarias com filtro de nome, busca apenas pelo CNAE
    if (!pizzariasFinal || pizzariasFinal.length === 0) {
      console.log('🔍 Fazendo busca alternativa para pizzarias...');
      const topCidadesPizzariasCNAE = await new Promise((resolve) => {
        const db2 = new sqlite3.Database(dbPath, sqlite3.OPEN_READONLY);
        db2.all(`
          SELECT 
            est.nome_municipio as cidade,
            est.uf,
            COUNT(*) as quantidade_pizzarias,
            ROUND(AVG(CASE WHEN e.capital_social > 0 THEN e.capital_social ELSE NULL END), 2) as capital_medio,
            SUM(CASE WHEN e.porte = '05' THEN 1 ELSE 0 END) as grandes,
            SUM(CASE WHEN e.porte = '03' THEN 1 ELSE 0 END) as medias
          FROM estabelecimentos est
          JOIN empresas e ON est.cnpj_basico = e.cnpj_basico
          WHERE est.uf IN ('SP', 'MG') 
            AND est.cnae_principal = '5611104'
            AND est.nome_municipio IS NOT NULL
            AND est.nome_municipio != ''
            AND e.porte != 'MEI'
          GROUP BY est.nome_municipio, est.uf
          ORDER BY quantidade_pizzarias DESC
          LIMIT 10
        `, (err, rows) => {
          db2.close();
          if (err) {
            console.error('Erro na busca alternativa:', err);
            resolve([]);
          } else {
            resolve(rows || []);
          }
        });
      });
      
      pizzariasFinal = topCidadesPizzariasCNAE;
      console.log(`🍕 Pizzarias encontradas (alternativa): ${pizzariasFinal?.length || 0}`);
    }

    // =============================================
    // RETORNAR TODOS OS DADOS
    // =============================================
    res.status(200).json({
      success: true,
      timestamp: new Date().toISOString(),
      dados: {
        gerais: dadosGerais || {},
        topCidadesGeral: topCidadesGeral || [],
        topCidadesPizzarias: pizzariasFinal || [], // Usa a variável corrigida
        topCidadesCozinhaIndustrial: topCidadesCozinhaIndustrial || [],
        topCidadesSupermercados: topCidadesSupermercados || [],
        topCidadesAtacadistas: topCidadesAtacadistas || [],
        distribuicaoPorte: distribuicaoPorte || [],
        segmentosPromissores: segmentosPromissores || [],
        cidadesPotenciais: cidadesPotenciais || [],
        estatisticasPorEstado: estatisticasPorEstado || [],
        empresasMaiorCapital: empresasMaiorCapital || [],
        taxaContato: taxaContato || {},
        cidadesPorTamanho: cidadesPorTamanho || [],
        verificacaoPizzarias: verificaPizzarias || {}
      },
      metadata: {
        totalConsultas: 14,
        tempoResposta: new Date().toISOString(),
        versao: '2.0.0',
        cnaesSegmentados: CNAES_CLIENTES.length,
        cnaesPizzarias: CNAES_PIZZARIAS,
        totalPizzariasEncontradas: pizzariasFinal?.length || 0
      }
    });

  } catch (error) {
    console.error('❌ Erro no dashboard:', error);
    
    res.status(500).json({
      success: false,
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
      timestamp: new Date().toISOString()
    });
  }
}