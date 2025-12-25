import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';

export default async function handler(req, res) {
  try {
    const dbPath = path.join(process.cwd(), 'public', 'clientes_pmg.db');
    const db = await open({
      filename: dbPath,
      driver: sqlite3.Database
    });

    // Pegar todos os CNAEs únicos do seu banco
    const cnaes = await db.all(`
      SELECT DISTINCT cnae_principal as codigo
      FROM estabelecimentos
      WHERE cnae_principal IS NOT NULL 
        AND cnae_principal != ''
        AND cnae_principal != 'NULL'
      ORDER BY cnae_principal
    `);

    // Mapear para descrições (você precisa criar este mapeamento)
    const cnaesComDescricao = cnaes.map(cnae => ({
      codigo: cnae.codigo,
      descricao: obterDescricaoCNAE(cnae.codigo)
    }));

    await db.close();

    res.status(200).json({
      success: true,
      total: cnaesComDescricao.length,
      cnaes: cnaesComDescricao
    });

  } catch (error) {
    console.error('Erro ao listar CNAEs:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}

// CRIE ESTE MAPEAMENTO COMPLETO COM TODOS OS 36 CNAEs QUE VOCÊ USOU
function obterDescricaoCNAE(codigo) {
  const mapaCNAE = {
    '5611201': 'Restaurantes e outros estabelecimentos de serviço de alimentação',
    '5611202': 'Restaurantes e similares',
    '5611203': 'Lanchonetes, casas de chá, de sucos e similares',
    '5611204': 'Bares e outros estabelecimentos especializados em servir bebidas',
    '5611205': 'Cantinas e outros estabelecimentos de alimentação coletiva',
    '5612100': 'Serviços ambulantes de alimentação',
    '4721102': 'Padarias e confeitarias com predominância de revenda',
    '4711302': 'Supermercados',
    '4712100': 'Minimercados, mercearias',
    '4711301': 'Hipermercados',
    '5620101': 'Fornecimento de alimentos preparados preponderantemente para empresas',
    '4633700': 'Comércio atacadista de produtos alimentícios em geral',
    '4722901': 'Açougues',
    '5510801': 'Hotéis',
    '5510802': 'Apart-hotéis',
    '5510803': 'Motéis',
    '1071600': 'Fabricação de massas alimentícias',
    '1072400': 'Fabricação de industrialização de café',
    '1081303': 'Fabricação de produtos de padaria e confeitaria com predominância de produção própria',
    '4721101': 'Mercearias',
    '4633500': 'Comércio atacadista de bebidas',
    '4723700': 'Comércio varejista de bebidas',
    '4713001': 'Comércio varejista de mercadorias em geral, sem predominância de produtos alimentícios',
    '4631401': 'Comércio atacadista de produtos alimentícios',
    '4631402': 'Comércio atacadista de produtos alimentícios em geral',
    '4631700': 'Comércio atacadista de bebidas',
    '4632100': 'Comércio atacadista de produtos agrícolas',
    '4632200': 'Comércio atacadista de animais vivos',
    '1011201': 'Abate de bovinos',
    '1011202': 'Abate de suínos, caprinos, ovinos, aves e outros pequenos animais',
    '4722902': 'Peixarias',
    '5620102': 'Serviços de alimentação para eventos e receptivos',
    '5620103': 'Preparação de alimentos para consumo imediato sob encomenda',
    '1081301': 'Fabricação de produtos de panificação industrial',
    '1081302': 'Preparação de produtos de panificação e confeitaria sob encomenda',
    '4713002': 'Lojas de departamentos ou magazines'
  };
  
  return mapaCNAE[codigo] || `CNAE ${codigo}`;
}