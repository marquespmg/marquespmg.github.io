// pages/api/buscar-cnpj.js - VERSÃO HÍBRIDA (SQLite + Fallback)
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido' });
  }

  try {
    const filtros = req.body;
    console.log('📦 Filtros recebidos:', filtros);
    
    // 1. Tenta buscar no SQLite local
    try {
      console.log('🔄 Tentando banco SQLite local...');
      const dadosSQLite = await buscarNoSQLite(filtros);
      
      console.log(`✅ SQLite retornou ${dadosSQLite.length} registros`);
      
      // Aplica filtros adicionais (excluir MEI, etc)
      let resultadosFiltrados = dadosSQLite;
      
      // Filtrar por porte (excluir MEI)
      if (filtros.excluirMei || filtros.excluirMEI) {
        resultadosFiltrados = resultadosFiltrados.filter(e => 
          e.porte !== 'MEI' && e.porte !== '01'
        );
        console.log(`📊 Após excluir MEI: ${resultadosFiltrados.length} registros`);
      }
      
      // Filtrar somente MEI
      if (filtros.somenteMei || filtros.somenteMEI) {
        resultadosFiltrados = resultadosFiltrados.filter(e => 
          e.porte === 'MEI' || e.porte === '01'
        );
        console.log(`📊 Somente MEI: ${resultadosFiltrados.length} registros`);
      }
      
      // Limitar resultados se especificado
      let resultadosLimitados = resultadosFiltrados;
      if (filtros.limite && filtros.limite > 0) {
        resultadosLimitados = resultadosFiltrados.slice(0, filtros.limite);
      }
      
      return res.status(200).json({
        success: true,
        total: resultadosFiltrados.length,
        dados: resultadosLimitados,
        fonte: 'SQLite local',
        tempo: new Date().toISOString()
      });
      
    } catch (sqliteError) {
      console.log('⚠️ SQLite falhou, usando dados simulados:', sqliteError.message);
      
      // 2. Fallback: dados simulados
      const dadosSimulados = gerarDadosSimulados(filtros);
      
      return res.status(200).json({
        success: true,
        total: dadosSimulados.length,
        dados: dadosSimulados,
        fonte: 'Dados simulados (SQLite offline)',
        aviso: 'Banco de dados offline, usando dados de exemplo'
      });
    }

  } catch (error) {
    console.error('❌ Erro geral:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Erro ao processar',
      detalhes: error.toString()
    });
  }
}

// FUNÇÃO PRINCIPAL PARA BUSCAR NO SQLITE
async function buscarNoSQLite(filtros) {
  const dbPath = path.join(process.cwd(), 'public', 'clientes_pmg.db');
  
  console.log(`📁 Caminho do banco: ${dbPath}`);
  
  const db = await open({
    filename: dbPath,
    driver: sqlite3.Database
  });

  try {
    // Construir query base
    let query = `
      SELECT 
        e.cnpj_completo as cnpj,
        emp.razao_social as razaoSocial,
        e.nome_fantasia as nomeFantasia,
        CASE 
          WHEN emp.porte = '01' THEN 'MEI'
          WHEN emp.porte = '02' THEN 'EPP'
          WHEN emp.porte = '03' THEN 'DEMAIS'
          WHEN emp.porte = '04' THEN 'ME'
          WHEN emp.porte = '05' THEN 'GRANDE EMPRESA'
          ELSE emp.porte
        END as porte,
        CASE 
          WHEN e.situacao_cadastral = '02' THEN 'ATIVA'
          ELSE 'INATIVA'
        END as situacaoCadastral,
        substr(e.data_abertura, 7, 4) || '-' || 
        substr(e.data_abertura, 4, 2) || '-' || 
        substr(e.data_abertura, 1, 2) as dataAbertura,
        emp.capital_social as capitalSocial,
        e.cnae_principal as cnaeFiscal,
        emp.natureza_juridica as naturezaJuridica,
        e.logradouro,
        e.numero,
        e.complemento,
        e.bairro,
        e.municipio,
        e.uf,
        e.cep,
        e.ddd1 as ddd,
        e.telefone1 as telefone1,
        e.telefone2 as telefone2,
        e.email,
        CASE 
          WHEN e.identificador_matriz_filial = '1' THEN 'MATRIZ'
          ELSE 'FILIAL'
        END as identificadorMatrizFilial
      FROM estabelecimentos e
      LEFT JOIN empresas emp ON e.cnpj_basico = emp.cnpj_basico
      WHERE e.situacao_cadastral = '02'  -- Apenas empresas ATIVAS
    `;

    const params = [];
    
    // Aplicar filtros básicos
    if (filtros.uf && filtros.uf.length > 0) {
      query += ` AND e.uf IN (${filtros.uf.map(() => '?').join(',')})`;
      params.push(...filtros.uf);
    }

    if (filtros.municipio && filtros.municipio.trim() !== '') {
      query += ` AND (e.municipio LIKE ? OR e.municipio LIKE ?)`;
      params.push(`${filtros.municipio}%`, `%${filtros.municipio}%`);
    }

    // Filtro por porte específico (se selecionado)
    if (filtros.porte && filtros.porte.length > 0) {
      const codigosPorte = filtros.porte.map(p => {
        switch(p) {
          case 'MEI': return '01';
          case 'ME': return '04';
          case 'EPP': return '02';
          case 'Grande Empresa': return '05';
          case 'Demais': return '03';
          default: return p;
        }
      }).filter(Boolean);
      
      if (codigosPorte.length > 0) {
        query += ` AND emp.porte IN (${codigosPorte.map(() => '?').join(',')})`;
        params.push(...codigosPorte);
      }
    }

    // Filtro por CNAE
    if (filtros.cnae && filtros.cnae.trim() !== '') {
      query += ` AND e.cnae_principal LIKE ?`;
      params.push(`${filtros.cnae}%`);
    }

    // Ordenação padrão
    query += ` ORDER BY e.municipio, e.nome_fantasia`;
    
    // Limite padrão de 1000 se não especificado
    const limite = filtros.limite || 1000;
    query += ` LIMIT ?`;
    params.push(limite);

    console.log('🔍 Query SQL:', query.substring(0, 200) + '...');
    console.log('📊 Parâmetros:', params);

    // Executar query
    const resultados = await db.all(query, params);
    
    console.log(`📈 Query executada: ${resultados.length} resultados`);

    // Formatar os dados para o frontend
    const dadosFormatados = resultados.map(empresa => {
      // Formatar CNPJ
      let cnpjFormatado = empresa.cnpj;
      if (cnpjFormatado && cnpjFormatado.length === 14) {
        cnpjFormatado = `${cnpjFormatado.substring(0,2)}.${cnpjFormatado.substring(2,5)}.${cnpjFormatado.substring(5,8)}/${cnpjFormatado.substring(8,12)}-${cnpjFormatado.substring(12,14)}`;
      }
      
      // Formatar capital social
      let capitalFormatado = 'Não informado';
      if (empresa.capitalSocial) {
        try {
          const capital = parseFloat(empresa.capitalSocial);
          capitalFormatado = `R$ ${capital.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
        } catch (e) {
          capitalFormatado = empresa.capitalSocial;
        }
      }
      
      // Formatar CNAE
      let cnaeFormatado = empresa.cnaeFiscal;
      if (cnaeFormatado && cnaeFormatado.length >= 7) {
        cnaeFormatado = `${cnaeFormatado.substring(0,4)}-${cnaeFormatado.substring(4,5)}/${cnaeFormatado.substring(5,7)}`;
      }
      
      return {
        cnpj: cnpjFormatado || empresa.cnpj,
        razaoSocial: empresa.razaoSocial || '',
        nomeFantasia: empresa.nomeFantasia || '',
        porte: empresa.porte || '',
        situacaoCadastral: empresa.situacaoCadastral || 'ATIVA',
        dataAbertura: empresa.dataAbertura || '',
        capitalSocial: capitalFormatado,
        cnaeFiscal: cnaeFormatado || empresa.cnaeFiscal,
        cnaeFiscalDescricao: obterDescricaoCNAE(empresa.cnaeFiscal),
        naturezaJuridica: empresa.naturezaJuridica || '',
        logradouro: empresa.logradouro || '',
        numero: empresa.numero || '',
        complemento: empresa.complemento || '',
        bairro: empresa.bairro || '',
        municipio: empresa.municipio || '',
        uf: empresa.uf || '',
        cep: empresa.cep ? empresa.cep.replace(/^(\d{5})(\d{3})$/, '$1-$2') : '',
        ddd: empresa.ddd || '',
        telefone1: empresa.telefone1 || '',
        telefone2: empresa.telefone2 || '',
        email: empresa.email || '',
        identificadorMatrizFilial: empresa.identificadorMatrizFilial || 'MATRIZ'
      };
    });

    await db.close();
    return dadosFormatados;

  } catch (error) {
    await db.close();
    throw error;
  }
}

// Função auxiliar para obter descrição do CNAE
function obterDescricaoCNAE(codigoCNAE) {
  if (!codigoCNAE) return '';
  
  const cnaes = {
    '5611201': 'Restaurantes e outros estabelecimentos de serviço de alimentação',
    '5611202': 'Restaurantes e similares',
    '5611203': 'Lanchonetes, casas de chá, de sucos e similares',
    '5611204': 'Bares e outros estabelecimentos especializados em servir bebidas',
    '5611205': 'Cantinas e outros estabelecimentos de alimentação coletiva',
    '5612100': 'Serviços ambulantes de alimentação',
    '4721102': 'Padarias e confeitarias',
    '4711302': 'Supermercados',
    '4712100': 'Minimercados, mercearias',
    '4711301': 'Hipermercados',
    '5620101': 'Fornecimento de alimentos preparados para empresas',
    '1071600': 'Fabricação de massas alimentícias',
    '1072400': 'Fabricação de industrialização de café',
    '4633700': 'Comércio atacadista de produtos alimentícios em geral',
    '4722901': 'Açougues',
    '5510801': 'Hotéis',
    '5510802': 'Apart-hotéis',
    '5510803': 'Motéis'
  };
  
  return cnaes[codigoCNAE] || `CNAE ${codigoCNAE}`;
}

// FUNÇÃO DE FALLBACK - DADOS SIMULADOS (igual à sua versão)
function gerarDadosSimulados(filtros) {
  console.log('🎲 Gerando dados simulados para:', filtros);
  
  const empresas = [];
  const cidadesSP = ['SÃO PAULO', 'CAMPINAS', 'GUARULHOS', 'SÃO BERNARDO DO CAMPO', 'SANTO ANDRÉ'];
  const cidadesMG = ['BELO HORIZONTE', 'UBERLÂNDIA', 'CONTAGEM', 'JUÍZ DE FORA', 'BETIM'];
  
  // Limitar quantidade
  const limite = filtros.limite || 50;
  
  for (let i = 1; i <= limite; i++) {
    const uf = (filtros.uf && filtros.uf.length > 0) 
      ? filtros.uf[Math.floor(Math.random() * filtros.uf.length)]
      : (Math.random() > 0.5 ? 'SP' : 'MG');
    
    const cidades = uf === 'SP' ? cidadesSP : cidadesMG;
    const cidade = filtros.municipio || cidades[Math.floor(Math.random() * cidades.length)];
    
    // Porte aleatório (evitar muitos MEIs se excluirMEI estiver ativo)
    let porte;
    if (filtros.somenteMei || filtros.somenteMEI) {
      porte = 'MEI';
    } else if (filtros.excluirMei || filtros.excluirMEI) {
      porte = Math.random() > 0.3 ? 'ME' : 'EPP';
    } else {
      porte = Math.random() > 0.7 ? 'MEI' : (Math.random() > 0.5 ? 'ME' : 'EPP');
    }
    
    empresas.push({
      cnpj: `${Math.floor(10000000 + Math.random() * 90000000)}/0001-${Math.floor(10 + Math.random() * 90)}`,
      razaoSocial: `EMPRESA ${cidade} ${i} LTDA`,
      nomeFantasia: `COMERCIAL ${cidade.split(' ')[0]} ${i}`,
      porte: porte,
      situacaoCadastral: 'ATIVA',
      dataAbertura: `202${Math.floor(Math.random() * 4)}-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
      capitalSocial: porte === 'MEI' ? 1000 : Math.floor(Math.random() * 100000),
      cnaeFiscal: '47.11-3-01',
      cnaeFiscalDescricao: 'Comércio varejista de alimentos',
      naturezaJuridica: '206-2 - Sociedade Empresária Limitada',
      logradouro: `Rua das Flores, ${Math.floor(Math.random() * 1000)}`,
      numero: `${Math.floor(Math.random() * 1000)}`,
      bairro: 'Centro',
      municipio: cidade,
      uf: uf,
      cep: `${uf === 'SP' ? '01000' : '30000'}-${Math.floor(100 + Math.random() * 900)}`,
      ddd: uf === 'SP' ? '11' : '31',
      telefone1: `9${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}`,
      email: `contato@empresa${i}.com.br`,
      identificadorMatrizFilial: Math.random() > 0.8 ? 'FILIAL' : 'MATRIZ'
    });
  }
  
  // Aplica filtros básicos
  return empresas.filter(emp => {
    // Filtro por UF
    if (filtros.uf && filtros.uf.length > 0 && !filtros.uf.includes(emp.uf)) return false;
    
    // Filtro por município
    if (filtros.municipio && !emp.municipio.includes(filtros.municipio.toUpperCase())) return false;
    
    // Filtro por porte específico
    if (filtros.porte && filtros.porte.length > 0 && !filtros.porte.includes(emp.porte)) return false;
    
    // Filtro por situação cadastral
    if (filtros.situacaoCadastral && emp.situacaoCadastral !== filtros.situacaoCadastral) return false;
    
    return true;
  });
}