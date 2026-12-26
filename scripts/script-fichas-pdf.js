#!/usr/bin/env node
// ============================================================================
// script-fichas-pdf-v2.js — coleta de fichas técnicas (PDF) com qualidade
//
// Melhorias vs. v1 (pdf-parse direto):
//   1. Layout-aware: tenta pdftotext (poppler) em 2 modos e escolhe o melhor;
//      fallback pdfjs-dist com reconstrução de linhas/colunas por geometria;
//      fallback pdf-parse (v1); e OCR (pdftoppm+tesseract) para escaneadas.
//   2. Colunas de tabela viram separador " | " (3+ espaços) — rótulo fica
//      junto do valor, em vez de virar sopa embaralhada.
//   3. Nota de qualidade 0-100 por ficha + flags (precisa_ocr, colas, curto).
//   4. Saídas: fichas-bruto.ndjson (1 registro por linha, retomada segura),
//      fichas-bruto.json ({id: texto}, compatível com o pipeline atual) e
//      relatorio-extracao.csv ordenado pela nota (piores primeiro).
//   5. Retomada: já extraído não é refeito; --reprocessar-baixas=40 refaz só
//      as notas < 40; --refazer refaz tudo.
//
// Uso:
//   node script-fichas-pdf-v2.js [pasta-dos-pdfs] [--prefixo fichas-bruto]
//        [--lote 8] [--refazer] [--reprocessar-baixas=N] [--so-relatorio]
//
// Instalação recomendada (melhor qualidade):
//   Windows: baixe poppler (https://github.com/oschwartz10612/poppler-windows/releases)
//            e tesseract (https://github.com/UB-Mannheim/tesseract/wiki)
//   macOS:   brew install poppler tesseract tesseract-lang
//   Linux:   sudo apt install poppler-utils tesseract-ocr tesseract-ocr-por
//   Node:    npm i pdfjs-dist pdf-parse   (opcionais, viram fallbacks)
// ============================================================================

const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFile, spawnSync } = require('child_process');
const { promisify } = require('util');
const execFileP = promisify(execFile);

const VERSAO = '2.0';
const KWS = ['ingredientes', 'composição', 'validade', 'vida útil', 'alérgic',
             'conserv', 'armazen', 'temperatura', 'nutricion', 'porção'];

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------
const args = process.argv.slice(2);
function argFlag(nome) { return args.includes(nome); }
function argNum(nome, def) {
  const i = args.findIndex(a => a.startsWith(nome + '='));
  if (i < 0) return def;
  const n = parseInt(args[i].split('=')[1], 10);
  return Number.isFinite(n) ? n : def;
}
function argStr(nome, def) {
  const i = args.findIndex(a => a.startsWith(nome + '='));
  return i >= 0 ? args[i].split('=')[1] : def;
}

const PASTA_PDF = path.resolve(args.find(a => !a.startsWith('--')) || 'public/fichas-pmg');
const PREFIXO = argStr('--prefixo', 'fichas-bruto');
const LOTE = Math.max(1, argNum('--lote', 8));
const REFAZER = argFlag('--refazer');
const REPROC_BAIXAS = argNum('--reprocessar-baixas', null);
const SO_RELATORIO = argFlag('--so-relatorio');
const NDJSON = path.join(PASTA_PDF, PREFIXO + '.ndjson');
const JSON_SAI = path.join(PASTA_PDF, PREFIXO + '.json');
const CSV = path.join(PASTA_PDF, 'relatorio-extracao.csv');

// ---------------------------------------------------------------------------
// Motores disponíveis (detectados uma vez)
// ---------------------------------------------------------------------------
function acharExec(cmd, alvosWin) {
  const chk = spawnSync(cmd, ['--help'], { windowsHide: true });
  if (chk.status === 0 || !chk.error) return cmd;
  if (process.platform === 'win32') {
    for (const base of ['C:\\Program Files', 'C:\\Program Files (x86)']) {
      try {
        for (const dir of fs.readdirSync(base)) {
          if (dir.toLowerCase().startsWith(alvosWin)) {
            for (const sub of ['Library\\bin', 'bin', '']) {
              const cand = path.join(base, dir, sub, cmd + '.exe');
              if (fs.existsSync(cand)) return cand;
            }
          }
        }
      } catch (e) { /* pasta inexistente */ }
    }
  }
  return null;
}

const EXE_PDFTEXT = acharExec('pdftotext', 'poppler');
const EXE_PDFTOPPM = acharExec('pdftoppm', 'poppler');
const EXE_TESS = acharExec('tesseract', 'tesseract');

async function pegarPdfjs() {
  for (const m of ['pdfjs-dist/legacy/build/pdf.mjs', 'pdfjs-dist/legacy/build/pdf.js',
                   'pdfjs-dist']) {
    try {
      const mod = await import(m);
      return mod.default || mod;
    } catch (e) { /* tenta o próximo */ }
  }
  return null;
}
function pegarPdfParse() {
  try {
    const mod = require('pdf-parse');
    if (typeof mod === 'function') return mod;
    if (mod.PDFParse) {
      return async (buffer) => {
        const parser = new mod.PDFParse({ data: buffer });
        try { const r = await parser.getText(); return { text: r.text }; }
        finally { await parser.destroy(); }
      };
    }
  } catch (e) { /* não instalado */ }
  return null;
}

// ---------------------------------------------------------------------------
// Normalização: coluna de tabela (3+ espaços) → " | "
// ---------------------------------------------------------------------------
function normalizar(texto, paginas) {
  let t = (texto || '').replace(/\r\n?/g, '\n');
  const partes = t.split('\f').filter(p => p.trim().length);
  const marcadas = partes.map((p, i) => `\n===== PÁGINA ${i + 1} =====\n${p}`);
  t = (paginas && marcadas.length ? marcadas.join('\n') : t) + '\n';
  t = t.split('\n').map(linha => {
    const tirada = linha.replace(/\s+$/, '');
    const m = tirada.match(/^(\s*)(.*)$/);
    const corpo = m[2].replace(/(\S)\s{3,}(?=\S)/g, '$1 | ').replace(/\s{2,}/g, ' ');
    return (corpo.trim() ? m[1].replace(/^\s{4,}/, '').slice(0, 4) : '') + corpo;
  }).join('\n');
  return t.replace(/\n{3,}/g, '\n\n').trim();
}

// ---------------------------------------------------------------------------
// Motores de extração
// ---------------------------------------------------------------------------
async function extrairPdftotext(caminho, modo) {
  const flags = modo === 'layout' ? ['-layout'] : ['-raw'];
  const { stdout } = await execFileP(EXE_PDFTEXT,
    [...flags, '-enc', 'UTF-8', caminho, '-'], { maxBuffer: 64 * 1024 * 1024 });
  return stdout;
}

async function extrairPdfjs(caminho, pdfjs) {
  const data = new Uint8Array(fs.readFileSync(caminho));
  const doc = await pdfjs.getDocument({ data, useSystemFonts: true, isEvalSupported: false }).promise;

  function reconstruirPagina(items, largura, altura) {
    const pos = items.filter(it => it.str && it.str.trim()).map(it => ({
      s: it.str, x: it.transform[4], y: it.transform[5],
      w: it.width || 0, h: it.height || 6,
    }));
    if (!pos.length) return '';
    pos.sort((a, b) => b.y - a.y || a.x - b.x);
    const linhas = [];
    for (const p of pos) {
      const ult = linhas[linhas.length - 1];
      if (ult && Math.abs(ult.y - p.y) <= Math.max(2.5, p.h * 0.45)) ult.itens.push(p);
      else linhas.push({ y: p.y, itens: [p] });
    }
    for (const l of linhas) l.itens.sort((a, b) => a.x - b.x);
    // calhas verticais: faixas x sem nenhum item em toda a altura → painéis
    const NF = 60, faixaW = Math.max(largura, 1) / NF;
    const cobert = new Array(NF).fill(0);
    for (const l of linhas) for (const it of l.itens) {
      const i0 = Math.max(0, Math.floor(it.x / faixaW));
      const i1 = Math.min(NF - 1, Math.floor((it.x + Math.max(it.w, 1)) / faixaW));
      for (let i = i0; i <= i1; i++) cobert[i]++;
    }
    const regioes = [];
    let atual = { x0: 0, x1: faixaW * NF, linhas: [] };
    let inicioNova = 0;
    for (let i = 0; i < NF; i++) {
      if (cobert[i] === 0 && faixaW >= 15) {
        if (inicioNova < i) {
          atual.x1 = i * faixaW;
          regioes.push(atual);
        }
        inicioNova = i + 1;
        atual = { x0: (i + 1) * faixaW, x1: faixaW * NF, linhas: [] };
      }
    }
    if (inicioNova < NF) regioes.push(atual);
    const usadas = regioes.length > 1 ? regioes :
      [{ x0: 0, x1: Infinity, linhas: [] }];
    const saida = [];
    for (const reg of usadas) {
      const dentro = linhas.map(l => l.itens.filter(it =>
        it.x + Math.max(it.w, 1) > reg.x0 && it.x < reg.x1))
        .filter(l => l.length);
      if (!dentro.length) continue;
      const bloco = dentro.map(linha => {
        let txt = '';
        let fimX = null;
        for (const it of linha) {
          if (fimX !== null && it.x - fimX > 14) txt += ' | ';
          else if (txt) txt += ' ';
          txt += it.s;
          fimX = it.x + Math.max(it.w, 1);
        }
        return txt.trim();
      }).filter(Boolean);
      if (bloco.length) saida.push(bloco.join('\n'));
    }
    return saida.join('\n\n');
  }

  const pags = [];
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n);
    const vp = page.getViewport({ scale: 1 });
    const tc = await page.getTextContent();
    pags.push(reconstruirPagina(tc.items, vp.width, vp.height));
  }
  await doc.destroy();
  return pags.join('\f');
}

async function extrairOcr(caminho) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fichasocr-'));
  try {
    await execFileP(EXE_PDFTOPPM, ['-r', '150', '-png', caminho,
                                    path.join(tmp, 'pg')], { maxBuffer: 64 * 1024 * 1024 });
    const imgs = fs.readdirSync(tmp).filter(f => f.startsWith('pg') && f.endsWith('.png'))
      .sort((a, b) => (parseInt(a.replace(/\D/g, ''), 10) || 0) -
                      (parseInt(b.replace(/\D/g, ''), 10) || 0));
    const pags = [];
    for (const img of imgs) {
      const alvo = path.join(tmp, img);
      try {
        const r = await execFileP(EXE_TESS, [alvo, 'stdout', '-l', 'por'],
                                  { maxBuffer: 64 * 1024 * 1024 });
        pags.push(r.stdout);
      } catch (e) {
        const r = await execFileP(EXE_TESS, [alvo, 'stdout'],
                                  { maxBuffer: 64 * 1024 * 1024 });
        pags.push(r.stdout);
      }
    }
    return pags.join('\f');
  } finally {
    try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) { /* ignora */ }
  }
}

// ---------------------------------------------------------------------------
// Avaliação de qualidade
// ---------------------------------------------------------------------------
function avaliar(texto, engine) {
  const t = texto || '';
  const chars = t.replace(/\s+/g, '').length;
  const paginas = (t.match(/===== PÁGINA \d+ =====/g) || []).length || null;
  const tl = t.toLowerCase();
  const hits = KWS.filter(k => tl.includes(k)).length;
  const colas = (t.match(/[a-zà-ú][0-9]{2,}/gi) || []).length;
  const densCola = colas / Math.max(1, chars / 1000);
  let nota = 0;
  if (chars >= 100) nota += 30;
  if (chars >= 800) nota += 15;
  nota += Math.round(hits / KWS.length * 35);
  if (densCola > 10) nota -= 15;
  else if (densCola > 4) nota -= 7;
  if (engine === 'pdf-parse') nota -= 10;
  if (engine === 'ocr') nota -= 5;
  if (engine === 'erro') nota = 0;
  nota = Math.max(0, Math.min(100, nota));
  const flags = [];
  if (chars < 100) flags.push('precisa_ocr');
  if (engine === 'pdf-parse') flags.push('layout_provavelmente_bagunçado');
  if (engine !== 'erro' && chars >= 100 && chars < 800) flags.push('texto_curto');
  if (densCola > 10) flags.push('numeros_colados');
  if (engine === 'erro') flags.push('erro_extração');
  return { chars, paginas, hits, colas, nota, flags };
}

// ---------------------------------------------------------------------------
// Fluxo principal
// ---------------------------------------------------------------------------
async function extrairArquivo(caminho, pdfjs, pdfParse) {
  const buffer = fs.readFileSync(caminho);
  const tentativas = [];
  if (EXE_PDFTEXT) {
    tentativas.push(['pdftotext-layout', () => extrairPdftotext(caminho, 'layout')]);
    tentativas.push(['pdftotext', () => extrairPdftotext(caminho, 'raw')]);
  }
  if (pdfjs) tentativas.push(['pdfjs', () => extrairPdfjs(caminho, pdfjs)]);
  if (pdfParse) tentativas.push(['pdf-parse', () => pdfParse(buffer).then(d => d.text || '')]);

  let melhor = null;
  for (const [nome, fn] of tentativas) {
    try {
      const bruto = await fn();
      const texto = normalizar(bruto, true);
      const av = avaliar(texto, nome);
      if (av.chars < 100) continue;            // sem camada de texto → próximo
      if (!melhor || av.nota > melhor.av.nota) melhor = { texto, av, engine: nome };
      if (melhor.av.nota >= 85) break;
    } catch (e) { /* motor falhou → próximo */ }
  }
  if (!melhor && EXE_PDFTOPPM && EXE_TESS) {
    try {
      const bruto = await extrairOcr(caminho);
      const texto = normalizar(bruto, true);
      melhor = { texto, av: avaliar(texto, 'ocr'), engine: 'ocr' };
    } catch (e) {
      melhor = { texto: `ERRO OCR: ${e.message}`, engine: 'erro',
                 av: avaliar('', 'erro') };
    }
  }
  if (!melhor) {
    melhor = { texto: '', engine: 'vazio', av: avaliar('', 'erro') };
  }
  return melhor;
}

function lerNdjson(caminho) {
  const mapa = new Map();
  if (fs.existsSync(caminho)) {
    const linhas = fs.readFileSync(caminho, 'utf8').split('\n');
    for (const l of linhas) {
      if (!l.trim()) continue;
      try { const r = JSON.parse(l); mapa.set(r.id, r); } catch (e) { /* linha quebrada */ }
    }
  }
  return mapa;
}

function gravarRelatorios(mapa) {
  const regs = [...mapa.values()].sort((a, b) => a.nota - b.nota);
  const csv = ['id;paginas;chars;motor;nota;flags;arquivo'];
  for (const r of regs) {
    csv.push([r.id, r.paginas ?? '', r.chars, r.engine, r.nota,
              (r.flags || []).join('+'), r.arquivo].join(';'));
  }
  fs.writeFileSync(CSV, csv.join('\n'), 'utf8');
  const json = {};
  for (const r of regs) json[r.id] = r.texto;
  fs.writeFileSync(JSON_SAI, JSON.stringify(json, null, 2), 'utf8');
}

async function main() {
  if (!fs.existsSync(PASTA_PDF)) {
    console.error(`❌ Pasta não encontrada: ${PASTA_PDF}`);
    process.exit(1);
  }
  const arquivos = fs.readdirSync(PASTA_PDF)
    .filter(f => f.toLowerCase().endsWith('.pdf')).sort();
  console.log(`📄 ${arquivos.length} PDFs em ${PASTA_PDF}`);

  const pdfjs = await pegarPdfjs();
  const pdfParse = pegarPdfParse();
  console.log(`🔧 Motores: ${EXE_PDFTEXT ? 'pdftotext ✓' : 'pdftotext ✗ (instale poppler)'} | ` +
    `${pdfjs ? 'pdfjs ✓' : 'pdfjs ✗'} | ${pdfParse ? 'pdf-parse ✓' : 'pdf-parse ✗'} | ` +
    `${EXE_PDFTOPPM && EXE_TESS ? 'OCR ✓' : 'OCR ✗ (instale tesseract)'}`);

  const mapa = lerNdjson(NDJSON);
  if (SO_RELATORIO) {
    gravarRelatorios(mapa);
    console.log(`📊 Relatórios regravados a partir de ${Object.keys(mapa).length} registros`);
    return;
  }

  let ids = arquivos.map(f => path.basename(f, '.pdf'));
  let pendentes;
  if (REFAZER) pendentes = ids.slice();
  else {
    pendentes = ids.filter(id => !mapa.has(id));
    if (REPROC_BAIXAS !== null) {
      const baixas = ids.filter(id => mapa.has(id) && mapa.get(id).nota < REPROC_BAIXAS);
      pendentes = [...new Set([...pendentes, ...baixas])];
    }
  }
  console.log(`♻️  Já coletadas: ${arquivos.length - pendentes.length} | ⏳ Pendentes: ${pendentes.length}` +
    (REPROC_BAIXAS !== null ? ` (refazendo nota < ${REPROC_BAIXAS})` : ''));

  const fd = fs.openSync(NDJSON, 'a');
  let ok = 0, vazio = 0;
  const t0 = Date.now();
  const novas = new Map();   // id → registro (para regravação em --reprocessar/--refazer)

  for (let i = 0; i < pendentes.length; i += LOTE) {
    const lote = pendentes.slice(i, i + LOTE);
    const tb = Date.now();
    await Promise.all(lote.map(async (id) => {
      const caminho = path.join(PASTA_PDF, id + '.pdf');
      let res;
      try { res = await extrairArquivo(caminho, pdfjs, pdfParse); }
      catch (e) { res = { texto: `ERRO: ${e.message}`, engine: 'erro', av: avaliar('', 'erro') }; }
      const reg = { id, arquivo: id + '.pdf', paginas: res.av.paginas, chars: res.av.chars,
                    engine: res.engine, nota: res.av.nota, flags: res.av.flags,
                    coletado_em: new Date().toISOString(), versao: VERSAO, texto: res.texto };
      mapa.set(id, reg);
      novas.set(id, reg);
      if (res.av.chars >= 100) ok++; else vazio++;
      fs.writeSync(fd, JSON.stringify(reg) + '\n');
    }));
    const seg = ((Date.now() - tb) / 1000).toFixed(1);
    console.log(`⏳ ${Math.min(i + LOTE, pendentes.length)}/${pendentes.length} | ✅ ${ok} | ⚪ ${vazio} | ${seg}s`);
  }
  fs.closeSync(fd);

  gravarRelatorios(mapa);
  const segTotal = ((Date.now() - t0) / 1000).toFixed(1);
  console.log(`\n✅ Concluído em ${segTotal}s | ✅ com texto: ${ok} | ⚪ vazio/erro: ${vazio}`);
  console.log(`📁 ${NDJSON}`);
  console.log(`📁 ${JSON_SAI}`);
  console.log(`📊 ${CSV}  (ordenado por nota — revise as primeiras linhas primeiro)`);
}

main().catch(e => { console.error('❌', e); process.exit(1); });