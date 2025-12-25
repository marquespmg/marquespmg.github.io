// pages/api/buscar-cnpj-avancado.js (VERSÃO OTIMIZADA)
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ 
      success: false, 
      error: 'Método não permitido' 
    });
  }

  try {
    const filtros = req.body;
    console.log('🔍 Filtros recebidos:', JSON.stringify(filtros, null, 2));
    
    // Conectar ao banco
    const dbPath = path.join(process.cwd(), 'public', 'clientes_pmg.db');
    console.log('📁 Caminho do banco:', dbPath);
    
    const db = await open({
      filename: dbPath,
      driver: sqlite3.Database
    });

    // Construir query base - OTIMIZADA COM ALIASES CORRETOS
    let query = `
      SELECT 
        e.cnpj_completo as cnpj,
        emp.razao_social as razaoSocial,
        e.nome_fantasia as nomeFantasia,
        e.identificador_matriz_filial,
        CASE emp.porte
          WHEN '00' THEN 'NÃO INFORMADO'
          WHEN '01' THEN 'MEI'
          WHEN '02' THEN 'EPP'
          WHEN '03' THEN 'ME'
          WHEN '05' THEN 'DEMAIS'
          ELSE emp.porte
        END as porte,
        CASE e.situacao_cadastral
          WHEN '02' THEN 'ATIVA'
          WHEN '03' THEN 'SUSPENSA'
          WHEN '04' THEN 'INAPTA'
          WHEN '05' THEN 'NULA'
          WHEN '08' THEN 'BAIXADA'
          ELSE e.situacao_cadastral
        END as situacaoCadastral,
        e.data_abertura as dataAbertura,
        emp.capital_social as capitalSocial,
        e.cnae_principal as cnaeFiscal,
        e.cnae_secundario as cnaeSecundario,
        e.nome_municipio as municipio,
        e.uf,
        e.logradouro,
        e.numero,
        e.complemento,
        e.bairro,
        e.cep,
        e.ddd1 as ddd,
        e.telefone1,
        e.telefone2,
        e.email,
        emp.natureza_juridica as naturezaJuridica,
        -- NOVO: Adicionar informações úteis para estatísticas
        CASE 
          WHEN e.telefone1 LIKE '9%' OR e.telefone1 LIKE '%9%' THEN 'CELULAR'
          WHEN e.telefone1 IS NOT NULL AND e.telefone1 != '' THEN 'FIXO'
          ELSE 'SEM TELEFONE'
        END as tipoTelefone
      FROM estabelecimentos e
      LEFT JOIN empresas emp ON e.cnpj_basico = emp.cnpj_basico
      WHERE 1=1
    `;

    const params = [];

    // FILTRO: Estado (UF) - OBRIGATÓRIO
    if (filtros.uf && filtros.uf.length > 0) {
      console.log('📍 Filtrando por UF:', filtros.uf);
      query += ` AND e.uf IN (${filtros.uf.map(() => '?').join(',')})`;
      params.push(...filtros.uf);
    } else {
      console.log('⚠️ Nenhuma UF selecionada - usando SP como padrão');
      query += ` AND e.uf = 'SP'`;
    }

    // FILTRO: Cidades (municípios)
    if (filtros.municipios && filtros.municipios.length > 0) {
      console.log('🏙️ Filtrando por cidades:', filtros.municipios.length);
      query += ` AND e.nome_municipio IN (${filtros.municipios.map(() => '?').join(',')})`;
      params.push(...filtros.municipios);
    }

    // FILTRO: CNAEs
    if (filtros.cnaes && filtros.cnaes.length > 0) {
      console.log('🏭 Filtrando por CNAEs:', filtros.cnaes.length);
      query += ` AND e.cnae_principal IN (${filtros.cnaes.map(() => '?').join(',')})`;
      params.push(...filtros.cnaes);
    }

    // FILTRO: Situação Cadastral
    if (filtros.situacaoCadastral && filtros.situacaoCadastral.length > 0) {
      const situacaoMap = {
        'ATIVA': '02',
        'SUSPENSA': '03',
        'INAPTA': '04',
        'NULA': '05',
        'BAIXADA': '08'
      };
      
      const codigos = filtros.situacaoCadastral
        .map(s => situacaoMap[s] || s)
        .filter(Boolean);
      
      if (codigos.length > 0) {
        console.log('📊 Filtrando por situação:', codigos);
        query += ` AND e.situacao_cadastral IN (${codigos.map(() => '?').join(',')})`;
        params.push(...codigos);
      }
    } else {
      // Padrão: apenas ativas
      console.log('📊 Usando padrão: apenas empresas ATIVAS');
      query += ` AND e.situacao_cadastral = '02'`;
    }

    // FILTRO: Busca por texto
    if (filtros.buscaTexto && filtros.buscaTexto.trim()) {
      const busca = filtros.buscaTexto.trim();
      const tipoBusca = filtros.tipoBusca || 'exata';
      
      console.log(`🔎 Busca "${tipoBusca}": "${busca}"`);
      
      if (tipoBusca === 'exata') {
        const cnpjLimpo = busca.replace(/\D/g, '');
        if (cnpjLimpo.length === 14) {
          query += ` AND (e.cnpj_completo = ? OR emp.razao_social LIKE ? OR e.nome_fantasia LIKE ?)`;
          params.push(cnpjLimpo, `%${busca}%`, `%${busca}%`);
        } else {
          query += ` AND (emp.razao_social LIKE ? OR e.nome_fantasia LIKE ?)`;
          params.push(`%${busca}%`, `%${busca}%`);
        }
      } else if (tipoBusca === 'radical') {
        query += ` AND (emp.razao_social LIKE ? OR e.nome_fantasia LIKE ?)`;
        params.push(`${busca}%`, `${busca}%`);
      } else if (tipoBusca === 'cnpj_raiz' && busca.length >= 8) {
        const cnpjRaiz = busca.substring(0, 8);
        query += ` AND e.cnpj_completo LIKE ?`;
        params.push(`${cnpjRaiz}%`);
      }
    }

    // FILTRO: Porte específico
    if (filtros.excluirMei) {
      console.log('🚫 Excluindo MEIs');
      query += ` AND (emp.porte != '01' OR emp.porte IS NULL)`;
    } else if (filtros.somenteMei) {
      console.log('✅ Somente MEIs');
      query += ` AND emp.porte = '01'`;
    }

    // FILTRO: Matriz/Filial
    if (filtros.somenteMatriz) {
      console.log('🏢 Somente matrizes');
      query += ` AND e.identificador_matriz_filial = '1'`;
    } else if (filtros.somenteFilial) {
      console.log('🏬 Somente filiais');
      query += ` AND e.identificador_matriz_filial != '1'`;
    }

    // FILTRO: Bairro
    if (filtros.bairro && filtros.bairro.trim()) {
      console.log('🏘️ Filtrando bairro:', filtros.bairro);
      query += ` AND UPPER(e.bairro) LIKE ?`;
      params.push(`%${filtros.bairro.toUpperCase()}%`);
    }

    // FILTRO: CEP
    if (filtros.cep && filtros.cep.trim()) {
      const cepLimpo = filtros.cep.replace(/\D/g, '');
      console.log('📮 Filtrando CEP:', cepLimpo);
      query += ` AND e.cep LIKE ?`;
      params.push(`${cepLimpo}%`);
    }

    // FILTRO: DDD
    if (filtros.ddd && filtros.ddd.trim()) {
      console.log('📞 Filtrando DDD:', filtros.ddd);
      query += ` AND e.ddd1 = ?`;
      params.push(filtros.ddd);
    }

    // FILTRO: Telefone específico
    if (filtros.telefone && filtros.telefone.trim()) {
      console.log('📱 Filtrando telefone:', filtros.telefone);
      query += ` AND (e.telefone1 LIKE ? OR e.telefone2 LIKE ?)`;
      params.push(`%${filtros.telefone}%`, `%${filtros.telefone}%`);
    }

    // FILTRO: Com Telefone (qualquer telefone)
    if (filtros.comTelefone) {
      console.log('✅ Somente com telefone');
      query += ` AND (e.telefone1 IS NOT NULL AND e.telefone1 != '')`;
    }

    // FILTRO: Tipo de telefone
    if (filtros.somenteFixo) {
      console.log('☎️ Somente telefones fixos');
      query += ` AND (e.telefone1 NOT LIKE '9%' AND e.telefone1 NOT LIKE '%9%')`;
    } else if (filtros.somenteCelular) {
      console.log('📱 Somente celulares');
      query += ` AND (e.telefone1 LIKE '9%' OR e.telefone1 LIKE '%9%')`;
    }

    // FILTRO: Com Email
    if (filtros.comEmail) {
      console.log('📧 Somente com email');
      query += ` AND (e.email IS NOT NULL AND e.email != '')`;
    }

    // FILTRO: Excluir email contab
    if (filtros.excluirEmailContab) {
      console.log('🚫 Excluindo emails com "contab"');
      query += ` AND (e.email NOT LIKE '%contab%' OR e.email IS NULL)`;
    }

    // FILTRO: Data de abertura
    if (filtros.dataAberturaDe) {
      const dataDe = filtros.dataAberturaDe.replace(/-/g, '');
      console.log('📅 Data de abertura de:', dataDe);
      query += ` AND e.data_abertura >= ?`;
      params.push(dataDe);
    }
    if (filtros.dataAberturaAte) {
      const dataAte = filtros.dataAberturaAte.replace(/-/g, '');
      console.log('📅 Data de abertura até:', dataAte);
      query += ` AND e.data_abertura <= ?`;
      params.push(dataAte);
    }

    console.log('📝 Query construída com', params.length, 'parâmetros');

    // Contar total de registros (SEM LIMITE)
    const countQuery = `SELECT COUNT(*) as total FROM (${query})`;
    const countResult = await db.get(countQuery, params);
    const total = countResult?.total || 0;

    console.log(`📊 Total encontrado: ${total.toLocaleString()} registros`);

    // Verificar se há resultados
    if (total === 0) {
      await db.close();
      return res.status(200).json({
        success: true,
        dados: [],
        todosDados: [],
        total: 0,
        pagina: filtros.pagina || 1,
        totalPaginas: 0,
        limite: filtros.limite || 20,
        mensagem: 'Nenhum resultado encontrado com os filtros aplicados'
      });
    }

    // Buscar TODOS os dados para exportação
    const todosDados = await db.all(query, params);
    
    // Buscar dados com paginação
    const pagina = filtros.pagina || 1;
    const limite = filtros.limite || 20;
    const offset = (pagina - 1) * limite;
    
    const dadosQuery = `${query} ORDER BY emp.razao_social LIMIT ? OFFSET ?`;
    const dadosParams = [...params, limite, offset];
    
    const dados = await db.all(dadosQuery, dadosParams);

    await db.close();

    // Calcular estatísticas básicas
    const estatisticas = {
      mei: dados.filter(e => e.porte === 'MEI').length,
      me: dados.filter(e => e.porte === 'ME').length,
      epp: dados.filter(e => e.porte === 'EPP').length,
      ativas: dados.filter(e => e.situacaoCadastral === 'ATIVA').length,
      comTelefone: dados.filter(e => e.telefone1 && e.telefone1.trim()).length,
      comEmail: dados.filter(e => e.email && e.email.trim()).length,
      celulares: dados.filter(e => e.tipoTelefone === 'CELULAR').length,
      fixos: dados.filter(e => e.tipoTelefone === 'FIXO').length
    };

    console.log(`✅ Busca concluída: ${dados.length} resultados na página ${pagina}/${Math.ceil(total / limite)}`);

    res.status(200).json({
      success: true,
      dados: dados,
      todosDados: todosDados,
      total: total,
      pagina: pagina,
      totalPaginas: Math.ceil(total / limite),
      limite: limite,
      estatisticas: estatisticas,
      filtrosAplicados: {
        uf: filtros.uf || [],
        municipios: filtros.municipios?.length || 0,
        cnaes: filtros.cnaes?.length || 0,
        situacao: filtros.situacaoCadastral || ['ATIVA']
      }
    });

  } catch (error) {
    console.error('❌ Erro na API de busca:', error);
    res.status(500).json({
      success: false,
      error: 'Erro interno do servidor',
      details: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}