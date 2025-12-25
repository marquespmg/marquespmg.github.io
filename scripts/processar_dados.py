import zipfile
import pandas as pd
import sqlite3
import os
import time
import json

print("🏭 PROSPECÇÃO PARA ATACADISTA - EMPRESAS COM VOLUME")
print("=" * 60)
print("Foco: Empresas NÃO-MEI com alto volume de compras")
print("=" * 60)

# CONFIGURAÇÕES COMPLETAS
ESTADOS = ['SP', 'MG']

# LISTA COMPLETA DE CNAEs PARA FOOD SERVICE (foco em volume)
CNAES_ALVO = [
    # RESTAURANTES E ALIMENTAÇÃO COMERCIAL (alto volume)
    '5611201',  # Restaurantes e outros estabelecimentos de serviço de alimentação
    '5611202',  # Restaurantes e similares
    '5611203',  # Lanchonetes, casas de chá, de sucos e similares
    '5611204',  # Bares e outros estabelecimentos especializados em servir bebidas
    '5612100',  # Serviços ambulantes de alimentação
    
    # PADARIAS E CONFEITARIAS
    '1071600',  # Fabricação de massas alimentícias
    '1072400',  # Fabricação de industrialização de café
    '1081301',  # Fabricação de produtos de panificação industrial
    '1081302',  # Preparação de produtos de panificação e confeitaria sob encomenda
    '1081303',  # Fabricação de produtos de padaria e confeitaria com predominância de produção própria
    '4721101',  # Mercearias
    '4721102',  # Padarias e confeitarias
    
    # COZINHAS INDUSTRIAIS E CATERING
    '5620101',  # Fornecimento de alimentos preparados preponderantemente para empresas
    '5620102',  # Serviços de alimentação para eventos e receptivos
    '5620103',  # Preparação de alimentos para consumo imediato sob encomenda
    
    # ADEGAS, BEBIDAS E DRINKS
    '4633500',  # Comércio atacadista de bebidas
    '4633700',  # Comércio atacadista de produtos alimentícios em geral
    '4723700',  # Comércio varejista de bebidas
    
    # SUPERMERCADOS E ATACADISTAS (SEUS CLIENTES IDEAIS)
    '4711301',  # Comércio varejista de mercadorias em geral, com predominância de produtos alimentícios - hipermercados
    '4711302',  # Comércio varejista de mercadorias em geral, com predominância de produtos alimentícios - supermercados
    '4712100',  # Comércio varejista de mercadorias em geral, com predominância de produtos alimentícios - minimercados, mercearias
    '4713001',  # Comércio varejista de mercadorias em geral, sem predominância de produtos alimentícios
    '4713002',  # Lojas de departamentos ou magazines
    '4721101',  # Mercearias
    '4721102',  # Padarias e confeitarias
    
    # ATACADISTAS DE ALIMENTOS (SEU PÚBLICO ALVO)
    '4631401',  # Comércio atacadista de produtos alimentícios
    '4631402',  # Comércio atacadista de produtos alimentícios em geral
    '4631700',  # Comércio atacadista de bebidas
    '4632100',  # Comércio atacadista de produtos agrícolas
    '4632200',  # Comércio atacadista de animais vivos
    '4633700',  # Comércio atacadista de produtos alimentícios em geral
    
    # HOTEIS E HOSPEDAGEM
    '5510801',  # Hotéis
    '5510802',  # Apart-hotéis
    '5510803',  # Motéis
    
    # CANTINAS E ALIMENTAÇÃO INSTITUCIONAL
    '5611205',  # Cantinas e outros estabelecimentos de alimentação coletiva
    
    # FRIGORÍFICOS E AÇOUGUES
    '4722901',  # Açougues
    '4722902',  # Peixarias
    '1011201',  # Abate de bovinos
    '1011202',  # Abate de suínos, caprinos, ovinos, aves e outros pequenos animais
]

print(f"🎯 CNAEs selecionados: {len(CNAES_ALVO)} atividades")
print(f"📍 Estados: {', '.join(ESTADOS)}")

# CAMINHOS
CAMINHO_BASE = "C:/Users/marqu/Downloads/"
CAMINHO_SAIDA = "clientes_pmg.db"

# =============================================
# 1. CARREGAR MUNICÍPIOS DOS ARQUIVOS ZIP
# =============================================
print("\n" + "="*60)
print("🗺️ FASE 0: CARREGANDO MUNICÍPIOS DO BRASIL")
print("="*60)

municipio_dict = {}  # Dicionário: código -> nome

# Procurar arquivos de municípios
arquivos_municipios = [
    f for f in os.listdir(CAMINHO_BASE) 
    if 'municipio' in f.lower() and f.endswith('.zip')
]

if not arquivos_municipios:
    arquivos_municipios = [
        f for f in os.listdir(CAMINHO_BASE) 
        if 'Municipio' in f or 'municipio' in f and f.endswith('.zip')
    ]

if arquivos_municipios:
    print(f"🔍 Encontrados {len(arquivos_municipios)} arquivos de municípios")
    
    for arquivo_zip in arquivos_municipios:
        caminho_completo = os.path.join(CAMINHO_BASE, arquivo_zip)
        print(f"📦 Processando {arquivo_zip}...")
        
        try:
            with zipfile.ZipFile(caminho_completo, 'r') as zip_ref:
                # Procurar arquivos CSV dentro do ZIP
                arquivos_internos = [
                    f for f in zip_ref.namelist() 
                    if f.lower().endswith('.csv') or 'municipio' in f.lower()
                ]
                
                if not arquivos_internos:
                    # Se não encontrar CSV, lista todos os arquivos
                    arquivos_internos = zip_ref.namelist()
                
                for arquivo_interno in arquivos_internos[:1]:  # Processa apenas o primeiro
                    print(f"   📖 Lendo {os.path.basename(arquivo_interno)}...")
                    
                    # Tentar ler o arquivo
                    try:
                        # Ler o arquivo CSV
                        df = pd.read_csv(
                            zip_ref.open(arquivo_interno),
                            sep=';',
                            encoding='latin1',
                            header=None,
                            dtype=str,
                            low_memory=False
                        )
                        
                        # Verificar estrutura do arquivo
                        num_colunas = len(df.columns)
                        print(f"   📊 Arquivo tem {num_colunas} colunas, {len(df)} linhas")
                        
                        if num_colunas >= 2:
                            # Pega as duas primeiras colunas
                            for _, row in df.iterrows():
                                codigo = str(row[0]).strip().zfill(4)  # Garante 4 dígitos
                                nome = str(row[1]).strip()
                                
                                if codigo and nome and codigo != 'nan':
                                    municipio_dict[codigo] = nome
                        
                        print(f"   ✅ {len(df):,} municípios processados")
                        
                    except Exception as e:
                        print(f"   ⚠️ Erro ao ler arquivo: {str(e)[:50]}")
                        continue
                        
                print(f"📋 Total de municípios carregados: {len(municipio_dict):,}")
                
                # Mostrar alguns exemplos
                print("\n   🎯 Exemplos de mapeamento:")
                for codigo, nome in list(municipio_dict.items())[:10]:
                    print(f"   • {codigo} → {nome}")
                    
        except Exception as e:
            print(f"⚠️ Erro no arquivo {arquivo_zip}: {str(e)}")
else:
    print("⚠️ Nenhum arquivo de municípios encontrado na pasta Downloads")
    print("   Certifique-se de que há um arquivo ZIP contendo 'municipio' no nome")

# =============================================
# 2. CRIAR BANCO DE DADOS
# =============================================
print(f"\n🗃️ Criando banco de dados: {CAMINHO_SAIDA}")
conn = sqlite3.connect(CAMINHO_SAIDA)
cursor = conn.cursor()

# TABELA DE MUNICÍPIOS
cursor.execute('''
CREATE TABLE IF NOT EXISTS municipios (
    codigo TEXT PRIMARY KEY,
    nome TEXT
)
''')

# TABELA DE EMPRESAS
cursor.execute('''
CREATE TABLE IF NOT EXISTS empresas (
    cnpj_basico TEXT PRIMARY KEY,
    razao_social TEXT,
    porte TEXT,
    natureza_juridica TEXT,
    qualificacao_responsavel TEXT,
    capital_social REAL
)
''')

# TABELA DE ESTABELECIMENTOS (ATUALIZADA)
cursor.execute('''
CREATE TABLE IF NOT EXISTS estabelecimentos (
    cnpj_completo TEXT PRIMARY KEY,
    cnpj_basico TEXT,
    nome_fantasia TEXT,
    situacao_cadastral TEXT,
    data_situacao_cadastral TEXT,
    data_abertura TEXT,
    cnae_principal TEXT,
    cnae_secundario TEXT,
    logradouro TEXT,
    numero TEXT,
    complemento TEXT,
    bairro TEXT,
    codigo_municipio TEXT,
    nome_municipio TEXT,
    uf TEXT,
    cep TEXT,
    ddd1 TEXT,
    telefone1 TEXT,
    ddd2 TEXT,
    telefone2 TEXT,
    email TEXT,
    identificador_matriz_filial TEXT,
    FOREIGN KEY (cnpj_basico) REFERENCES empresas(cnpj_basico)
)
''')

# TABELA PARA FILTROS (CIDADES)
cursor.execute('''
CREATE TABLE IF NOT EXISTS cidades_filtro (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    codigo_ibge TEXT,
    nome TEXT,
    estado TEXT,
    UNIQUE(codigo_ibge, estado)
)
''')

# Inserir municípios no banco
if municipio_dict:
    dados_municipios = [(codigo, nome) for codigo, nome in municipio_dict.items()]
    cursor.executemany('INSERT OR IGNORE INTO municipios VALUES (?,?)', dados_municipios)
    conn.commit()
    print(f"✅ {len(dados_municipios):,} municípios inseridos no banco")

print("✅ Estrutura do banco criada")

# =============================================
# 3. PROCESSAR ESTABELECIMENTOS (COM MUNICÍPIOS CORRETOS)
# =============================================
print("\n" + "="*60)
print("📊 FASE 1: BUSCANDO ESTABELECIMENTOS RELEVANTES")
print("="*60)

cnpjs_encontrados = set()
estabelecimentos_processados = 0
start_time = time.time()

# Função para obter nome do município
def obter_nome_municipio(codigo):
    if not codigo or pd.isna(codigo) or str(codigo).strip() == 'nan':
        return ""
    
    codigo_str = str(codigo).strip()
    
    # Remover zeros à esquerda desnecessários, mas garantir 4 dígitos
    if codigo_str.isdigit():
        codigo_str = codigo_str.zfill(4)
    
    # Buscar no dicionário
    nome = municipio_dict.get(codigo_str)
    
    if nome:
        return nome
    else:
        # Tentar variações
        for key in municipio_dict.keys():
            if key.endswith(codigo_str) or codigo_str.endswith(key):
                return municipio_dict[key]
        return f"COD_{codigo_str}"

# Processar arquivos de estabelecimentos
arquivos_estab = sorted(
    [f for f in os.listdir(CAMINHO_BASE) 
     if f.startswith('Estabelecimentos') and f.endswith('.zip')],
    key=lambda x: os.path.getsize(os.path.join(CAMINHO_BASE, x))
)

print(f"🔍 Encontrados {len(arquivos_estab)} arquivos de estabelecimentos")

for idx, arquivo_zip in enumerate(arquivos_estab, 1):
    caminho_completo = os.path.join(CAMINHO_BASE, arquivo_zip)
    tamanho_mb = os.path.getsize(caminho_completo) / (1024*1024)
    
    print(f"\n[{idx}/{len(arquivos_estab)}] 📦 {arquivo_zip} ({tamanho_mb:.0f} MB)")
    
    try:
        with zipfile.ZipFile(caminho_completo, 'r') as zip_ref:
            # Encontrar arquivos .ESTABELE dentro do ZIP
            arquivos_internos = [f for f in zip_ref.namelist() if '.ESTABELE' in f.upper()]
            
            for arquivo_interno in arquivos_internos:
                print(f"   📖 Processando {os.path.basename(arquivo_interno)[:15]}...")
                
                # LER EM CHUNKS
                chunk_numero = 0
                for chunk in pd.read_csv(
                    zip_ref.open(arquivo_interno),
                    sep=';',
                    encoding='latin1',
                    header=None,
                    dtype=str,
                    chunksize=20000,
                    low_memory=False
                ):
                    chunk_numero += 1
                    
                    # Atribuir nomes às colunas (30 colunas)
                    colunas = [f'col{i}' for i in range(30)]
                    chunk.columns = colunas
                    
                    # APLICAR FILTROS
                    # 1. Filtrar por UF (SP/MG)
                    chunk = chunk[chunk['col19'].isin(ESTADOS)]
                    if len(chunk) == 0:
                        continue
                    
                    # 2. Filtrar por situação (ATIVA = '02')
                    chunk = chunk[chunk['col5'] == '02']
                    if len(chunk) == 0:
                        continue
                    
                    # 3. Filtrar por CNAEs selecionados
                    chunk = chunk[chunk['col11'].isin(CNAES_ALVO)]
                    if len(chunk) == 0:
                        continue
                    
                    # PROCESSAR DADOS
                    estabelecimentos_lote = len(chunk)
                    estabelecimentos_processados += estabelecimentos_lote
                    
                    # Guardar CNPJs básicos
                    cnpjs_batch = set(chunk['col0'].unique())
                    cnpjs_encontrados.update(cnpjs_batch)
                    
                    # PREPARAR DADOS PARA INSERÇÃO
                    dados_estabelecimentos = []
                    for _, row in chunk.iterrows():
                        cnpj_completo = f"{row['col0']}{str(row['col1']).zfill(4)}{row['col2']}"
                        
                        # OBTER NOME DO MUNICÍPIO CORRETAMENTE
                        codigo_municipio = str(row['col20'])
                        nome_municipio = obter_nome_municipio(codigo_municipio)
                        
                        dados_estabelecimentos.append((
                            cnpj_completo,                    # cnpj_completo
                            row['col0'],                      # cnpj_basico
                            row['col4'],                      # nome_fantasia
                            row['col5'],                      # situacao_cadastral
                            row['col6'],                      # data_situacao_cadastral
                            row['col10'],                     # data_abertura
                            row['col11'],                     # cnae_principal
                            row['col12'],                     # cnae_secundario
                            row['col13'],                     # tipo_logradouro
                            row['col14'],                     # numero
                            row['col15'],                     # complemento
                            row['col16'],                     # bairro
                            codigo_municipio,                 # código do município
                            nome_municipio,                   # NOME do município (corrigido!)
                            row['col19'],                     # uf
                            row['col17'],                     # cep
                            row['col21'],                     # ddd1
                            row['col22'],                     # telefone1
                            row['col23'],                     # ddd2
                            row['col24'],                     # telefone2
                            row['col27'],                     # email
                            row['col3']                       # identificador_matriz_filial
                        ))
                    
                    # INSERIR EM LOTE
                    cursor.executemany('''
                        INSERT OR IGNORE INTO estabelecimentos 
                        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
                    ''', dados_estabelecimentos)
                    conn.commit()
                    
                    # MOSTRAR PROGRESSO
                    tempo_decorrido = time.time() - start_time
                    if chunk_numero % 5 == 0:
                        print(f"      ✓ {estabelecimentos_processados:,} estabelecimentos | "
                              f"{len(cnpjs_encontrados):,} empresas | "
                              f"{tempo_decorrido:.0f}s")
                
                print(f"   ✅ Arquivo concluído: +{estabelecimentos_lote:,} estabelecimentos")
                
    except Exception as e:
        print(f"   ⚠️ Erro no arquivo {arquivo_zip}: {str(e)[:50]}")
        continue

# FIM DA FASE 1
tempo_fase1 = time.time() - start_time
print(f"\n{'='*60}")
print(f"🎯 FASE 1 CONCLUÍDA!")
print(f"📊 Estabelecimentos encontrados: {estabelecimentos_processados:,}")
print(f"🏢 CNPJs únicos: {len(cnpjs_encontrados):,}")
print(f"⏱️ Tempo: {tempo_fase1:.0f} segundos")
print(f"{'='*60}")

# =============================================
# 4. BUSCAR DADOS DAS EMPRESAS
# =============================================
if len(cnpjs_encontrados) > 0:
    print("\n" + "="*60)
    print("🏢 FASE 2: BUSCANDO DADOS DAS EMPRESAS")
    print("="*60)
    
    cnpjs_lista = list(cnpjs_encontrados)
    print(f"🔍 Buscando dados de {len(cnpjs_lista):,} empresas...")
    
    empresas_encontradas = 0
    
    # Processar arquivos de empresas
    arquivos_emp = sorted(
        [f for f in os.listdir(CAMINHO_BASE) 
         if f.startswith('Empresas') and f.endswith('.zip')],
        key=lambda x: os.path.getsize(os.path.join(CAMINHO_BASE, x))
    )
    
    for idx, arquivo_zip in enumerate(arquivos_emp, 1):
        caminho_completo = os.path.join(CAMINHO_BASE, arquivo_zip)
        print(f"\n[{idx}/{len(arquivos_emp)}] 🔎 Buscando em {arquivo_zip}...")
        
        try:
            with zipfile.ZipFile(caminho_completo, 'r') as zip_ref:
                arquivos_internos = [f for f in zip_ref.namelist() if '.EMPRECSV' in f.upper()]
                
                for arquivo_interno in arquivos_internos:
                    print(f"   📖 Lendo dados das empresas...")
                    
                    for chunk in pd.read_csv(
                        zip_ref.open(arquivo_interno),
                        sep=';',
                        encoding='latin1',
                        header=None,
                        dtype=str,
                        chunksize=50000,
                        low_memory=False
                    ):
                        chunk.columns = [f'emp_col{i}' for i in range(7)]
                        
                        # Filtrar APENAS os CNPJs que temos estabelecimentos
                        chunk_filtrado = chunk[chunk['emp_col0'].isin(cnpjs_encontrados)]
                        
                        if len(chunk_filtrado) > 0:
                            # Preparar dados
                            dados_empresas = []
                            for _, row in chunk_filtrado.iterrows():
                                capital_str = str(row['emp_col4']).replace(',', '.')
                                try:
                                    capital = float(capital_str) if capital_str.strip() else 0.0
                                except:
                                    capital = 0.0
                                
                                dados_empresas.append((
                                    row['emp_col0'],      # cnpj_basico
                                    row['emp_col1'],      # razao_social
                                    row['emp_col5'],      # porte
                                    row['emp_col2'],      # natureza_juridica
                                    row['emp_col3'],      # qualificacao_responsavel
                                    capital              # capital_social
                                ))
                            
                            # Inserir em lote
                            cursor.executemany('''
                                INSERT OR IGNORE INTO empresas 
                                VALUES (?,?,?,?,?,?)
                            ''', dados_empresas)
                            conn.commit()
                            
                            empresas_encontradas += len(chunk_filtrado)
                            print(f"      ✅ +{len(chunk_filtrado):,} empresas salvas "
                                  f"(Total: {empresas_encontradas:,})")
                    
                    # Remover CNPJs já encontrados
                    if 'chunk_filtrado' in locals() and len(chunk_filtrado) > 0:
                        cnpjs_encontrados_batch = set(chunk_filtrado['emp_col0'].unique())
                        cnpjs_encontrados -= cnpjs_encontrados_batch
                    
                    print(f"   📊 Restam {len(cnpjs_encontrados):,} CNPJs para buscar")
                    
                    if len(cnpjs_encontrados) == 0:
                        print("\n   🎉 Todos os CNPJs encontrados!")
                        break
                
                if len(cnpjs_encontrados) == 0:
                    break
                    
        except Exception as e:
            print(f"   ⚠️ Erro: {str(e)[:100]}")
            continue

# =============================================
# 5. CRIAR TABELA DE CIDADES PARA FILTRO
# =============================================
print("\n" + "="*60)
print("🌆 FASE 3: CRIANDO TABELA DE CIDADES PARA FILTROS")
print("="*60)

print("📋 Coletando cidades únicas dos estabelecimentos...")

# Buscar cidades únicas de SP e MG
cursor.execute('''
    SELECT DISTINCT 
        e.codigo_municipio,
        e.nome_municipio,
        e.uf
    FROM estabelecimentos e
    WHERE e.uf IN ('SP', 'MG') 
    AND e.nome_municipio IS NOT NULL 
    AND e.nome_municipio != ''
    AND e.nome_municipio NOT LIKE 'COD_%'
    ORDER BY e.uf, e.nome_municipio
''')
cidades_unicas = cursor.fetchall()

print(f"✅ Encontradas {len(cidades_unicas)} cidades únicas")

# Inserir na tabela de filtro
cidades_inseridas = 0
for codigo, nome, uf in cidades_unicas:
    cursor.execute('''
        INSERT OR IGNORE INTO cidades_filtro (codigo_ibge, nome, estado) 
        VALUES (?, ?, ?)
    ''', (codigo, nome, uf))
    cidades_inseridas += 1

conn.commit()
print(f"📊 {cidades_inseridas} cidades inseridas na tabela de filtro")

# =============================================
# 6. CRIAR ÍNDICES PARA PERFORMANCE
# =============================================
print("\n" + "="*60)
print("⚡ FASE 4: OTIMIZANDO BANCO DE DADOS")
print("="*60)

print("Criando índices para busca rápida...")
cursor.execute("CREATE INDEX IF NOT EXISTS idx_estab_uf ON estabelecimentos(uf)")
cursor.execute("CREATE INDEX IF NOT EXISTS idx_estab_municipio ON estabelecimentos(nome_municipio)")
cursor.execute("CREATE INDEX IF NOT EXISTS idx_estab_cnae ON estabelecimentos(cnae_principal)")
cursor.execute("CREATE INDEX IF NOT EXISTS idx_estab_cnpj ON estabelecimentos(cnpj_basico)")
cursor.execute("CREATE INDEX IF NOT EXISTS idx_emp_cnpj ON empresas(cnpj_basico)")
cursor.execute("CREATE INDEX IF NOT EXISTS idx_cidades_estado ON cidades_filtro(estado)")
cursor.execute("CREATE INDEX IF NOT EXISTS idx_cidades_nome ON cidades_filtro(nome)")

conn.commit()

# =============================================
# 7. GERAR ARQUIVO JSON PARA FRONTEND
# =============================================
print("\n" + "="*60)
print("🌐 FASE 5: GERANDO DADOS PARA O FRONTEND")
print("="*60)

# Buscar todas as cidades de SP e MG organizadas
cursor.execute('''
    SELECT estado, nome 
    FROM cidades_filtro 
    WHERE estado IN ('SP', 'MG')
    ORDER BY estado, nome
''')
todas_cidades = cursor.fetchall()

# Organizar por estado
cidades_por_estado = {'SP': [], 'MG': []}
for estado, cidade in todas_cidades:
    if cidade and cidade not in cidades_por_estado[estado]:
        cidades_por_estado[estado].append(cidade)

# Salvar em arquivo JSON
with open('cidades_por_estado.json', 'w', encoding='utf-8') as f:
    json.dump(cidades_por_estado, f, ensure_ascii=False, indent=2)

print(f"📁 Arquivo 'cidades_por_estado.json' criado:")
print(f"   • SP: {len(cidades_por_estado['SP'])} cidades")
print(f"   • MG: {len(cidades_por_estado['MG'])} cidades")

# Exibir algumas cidades de exemplo
print("\n🎯 Exemplos de cidades disponíveis:")
print("   São Paulo:")
for cidade in sorted(cidades_por_estado['SP'])[:10]:
    print(f"   • {cidade}")
print("   ...")

# =============================================
# 8. ESTATÍSTICAS FINAIS
# =============================================
print("\n" + "="*60)
print("📊 ESTATÍSTICAS FINAIS DO BANCO")
print("="*60)

cursor.execute("SELECT COUNT(*) FROM estabelecimentos")
total_estabelecimentos = cursor.fetchone()[0]

cursor.execute("SELECT COUNT(*) FROM empresas")
total_empresas = cursor.fetchone()[0]

cursor.execute("SELECT COUNT(DISTINCT nome_municipio) FROM estabelecimentos WHERE uf IN ('SP', 'MG')")
total_cidades = cursor.fetchone()[0]

cursor.execute("SELECT COUNT(DISTINCT cnae_principal) FROM estabelecimentos")
total_cnaes = cursor.fetchone()[0]

# Distribuição por estado
cursor.execute("SELECT uf, COUNT(*) FROM estabelecimentos WHERE uf IN ('SP', 'MG') GROUP BY uf")
distrib_estados = cursor.fetchall()

# Distribuição por porte
cursor.execute('''
    SELECT e.porte, COUNT(*) 
    FROM estabelecimentos est
    JOIN empresas e ON est.cnpj_basico = e.cnpj_basico
    WHERE est.uf IN ('SP', 'MG')
    GROUP BY e.porte
''')
distrib_porte = cursor.fetchall()

print(f"\n📈 RESUMO:")
print(f"   • Estabelecimentos: {total_estabelecimentos:,}")
print(f"   • Empresas: {total_empresas:,}")
print(f"   • Cidades diferentes (SP+MG): {total_cidades:,}")
print(f"   • CNAEs diferentes: {total_cnaes:,}")

print(f"\n📍 DISTRIBUIÇÃO POR ESTADO:")
for uf, qtd in distrib_estados:
    print(f"   • {uf}: {qtd:,} estabelecimentos")

print(f"\n🏢 DISTRIBUIÇÃO POR PORTE:")
for porte, qtd in distrib_porte:
    porte_desc = {
        '00': 'NÃO INFORMADO',
        '01': 'MICRO EMPRESA',
        '03': 'EMPRESA DE PEQUENO PORTE',
        '05': 'DEMAIS'
    }.get(porte, porte)
    print(f"   • {porte_desc}: {qtd:,}")

# Tamanho do banco
tamanho_mb = os.path.getsize(CAMINHO_SAIDA) / (1024*1024)
tempo_total = time.time() - start_time

print(f"\n💾 TAMANHO DO BANCO: {tamanho_mb:.1f} MB")
print(f"⏱️ TEMPO TOTAL: {tempo_total:.0f}s ({tempo_total/60:.1f}min)")

# =============================================
# 9. EXEMPLOS PARA TESTE
# =============================================
print(f"\n🔍 EXEMPLOS DE DADOS (COM MUNICÍPIOS CORRETOS):")
cursor.execute('''
    SELECT 
        e.nome_fantasia,
        e.nome_municipio,
        e.uf,
        e.cnae_principal,
        emp.porte,
        e.telefone1
    FROM estabelecimentos e
    LEFT JOIN empresas emp ON e.cnpj_basico = emp.cnpj_basico
    WHERE e.uf IN ('SP', 'MG')
    AND e.nome_municipio IS NOT NULL
    ORDER BY RANDOM()
    LIMIT 5
''')
exemplos = cursor.fetchall()

for i, (fantasia, municipio, uf, cnae, porte, telefone) in enumerate(exemplos, 1):
    print(f"\n   {i}. {fantasia[:30]}...")
    print(f"      📍 {municipio} / {uf}")
    print(f"      🏢 Porte: {porte}")
    print(f"      🔧 CNAE: {cnae}")
    print(f"      📞 Tel: {telefone}")

print(f"\n{'='*60}")
print("🎉 PROCESSAMENTO COMPLETO E CORRIGIDO!")
print(f"{'='*60}")
print(f"\n📍 ARQUIVO GERADO: {CAMINHO_SAIDA}")
print(f"📍 ARQUIVO CIDADES: cidades_por_estado.json")
print(f"\n🚀 PRÓXIMOS PASSOS:")
print(f"   1. Copie '{CAMINHO_SAIDA}' para a pasta do seu site")
print(f"   2. Use o arquivo 'cidades_por_estado.json' no frontend")
print(f"   3. As cidades agora aparecerão corretamente nos filtros!")
print(f"\n💡 DICA: No seu componente, use os dados do JSON para popular as cidades")
print(f"{'='*60}")

conn.close()