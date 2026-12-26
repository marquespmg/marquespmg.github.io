// scripts/script-borrar-fichas.js
const fs = require('fs');
const path = require('path');
const { pdfToPng } = require('pdf-to-png-converter');
const { PDFDocument } = require('pdf-lib');
const { createCanvas, loadImage } = require('@napi-rs/canvas');

const pdfjsLib = require('pdfjs-dist/legacy/build/pdf.js');
pdfjsLib.GlobalWorkerOptions.workerSrc = require.resolve('pdfjs-dist/legacy/build/pdf.worker.js');

const PASTA_ORIGEM = path.join(process.cwd(), 'public', 'fichas-pmg');
const PASTA_DESTINO = path.join(process.cwd(), 'public', 'fichas-pmg-limpo');

// ========== REGEX PRECISOS ==========
const REGEX_SENSIVEIS = [
  /\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}/,           // CNPJ
  /\d{3}\.\d{3}\.\d{3}-\d{2}/,                   // CPF
  /\(?\d{2}\)?\s?\d{4,5}[-\s]?\d{4}/,            // Telefone
  /\S+@\S+\.\S+/,                                 // E-mail
  /CRM[-\s]?[A-Z]{2}\s?\d{4,6}/i,                // CRM
  /\d{5}-\d{3}/,                                  // CEP
  /(www\.|https?:\/\/)\S+/i,                     // Site
  /\S+\.(com|com\.br|net|org|gov)(\.br)?/i,      // Domínio
  /(Rua|Avenida|Av\.|Estrada|Rodovia|Alameda|Praça|Travessa)\s+[^\n]{5,80}/i, // Endereço
];

function isSensivel(texto) {
  for (const regex of REGEX_SENSIVEIS) {
    if (regex.test(texto)) return true;
  }
  return false;
}

// ========== AGRUPA ITENS POR LINHA (mesmo Y) ==========
function agruparPorLinha(itens) {
  const linhas = [];
  const toleranciaY = 2; // pixels (mais preciso)

  for (const item of itens) {
    let linha = linhas.find(l => Math.abs(l.y - item.y) <= toleranciaY);
    if (linha) {
      linha.itens.push(item);
    } else {
      linhas.push({ y: item.y, itens: [item] });
    }
  }

  // Ordena os itens de cada linha por X
  return linhas.map(linha => {
    linha.itens.sort((a, b) => a.x - b.x);
    return linha;
  });
}

// ========== INTERPRETA COLUNAS (separa por |) ==========
function interpretarLinha(linha) {
  const itens = linha.itens;
  const texto = itens.map(i => i.texto).join(' ');

  // Detecta se a linha tem "colunas" (itens com X muito diferentes)
  const colunas = [];
  let colunaAtual = [itens[0]];

  for (let i = 1; i < itens.length; i++) {
    const gap = itens[i].x - (itens[i - 1].x + itens[i - 1].width);
    if (gap > 20) { // se o espaço entre itens é > 20px, é uma nova coluna
      colunas.push(colunaAtual);
      colunaAtual = [itens[i]];
    } else {
      colunaAtual.push(itens[i]);
    }
  }
  colunas.push(colunaAtual);

  // Se tem mais de uma coluna, junta com "|"
  const textoComColunas = colunas.map(c => c.map(i => i.texto).join(' ')).join(' | ');

  return {
    texto,
    textoComColunas,
    itens,
    colunas
  };
}

async function processarPDF(arquivo) {
  const id = path.basename(arquivo, '.pdf');
  const caminho = path.join(PASTA_ORIGEM, arquivo);
  const buffer = fs.readFileSync(caminho);

  // 1. pdfjs-dist extrai texto COM POSIÇÃO
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
  const pdf = await loadingTask.promise;

  const retangulosPorPagina = {};

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const viewport = page.getViewport({ scale: 1 });
    const textContent = await page.getTextContent();

    // Converte itens para o formato com x, y, width, height
    const itens = textContent.items.map(item => {
      const transform = item.transform;
      const x = transform[4];
      const y = viewport.height - transform[5] - item.height;
      return {
        texto: item.str,
        x,
        y,
        width: item.width,
        height: item.height
      };
    });

    // 🔥 AGRUPA POR LINHA
    const linhas = agruparPorLinha(itens);

    const retangulos = [];

    for (const linha of linhas) {
      // 🔥 INTERPRETA COLUNAS
      const interpretada = interpretarLinha(linha);

      // 🔥 TESTA A LINHA INTEIRA (com colunas) NO REGEX
      if (!isSensivel(interpretada.textoComColunas)) continue;

      // 🔥 Se a linha é sensível, borra TODOS os itens da linha
      for (const item of interpretada.itens) {
        retangulos.push({
          x: item.x - 2,
          y: item.y - 2,
          width: item.width + 4,
          height: item.height + 4
        });
      }
    }

    if (retangulos.length > 0) {
      retangulosPorPagina[pageNum] = retangulos;
    }
  }

  // 2. Renderiza as páginas como PNG
  const pngPages = await pdfToPng(caminho, {
    viewportScale: 2.0,
    disableFontFace: false,
    useSystemFonts: true,
    verbosityLevel: 0
  });

  // 3. Borra os retângulos na imagem PNG
  const paginasProcessadas = [];

  for (const page of pngPages) {
    const image = await loadImage(page.content);
    const canvas = createCanvas(image.width, image.height);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(image, 0, 0);

    const retangulos = retangulosPorPagina[page.pageNumber] || [];
    ctx.fillStyle = '#000000';
    for (const r of retangulos) {
      ctx.fillRect(r.x * 2, r.y * 2, r.width * 2, r.height * 2);
    }

    paginasProcessadas.push(canvas.toBuffer('image/png'));
  }

  // 4. Monta o novo PDF só com as imagens
  const novoPDF = await PDFDocument.create();

  for (const pngBuffer of paginasProcessadas) {
    const imagem = await novoPDF.embedPng(pngBuffer);
    const page = novoPDF.addPage([imagem.width / 2, imagem.height / 2]);
    page.drawImage(imagem, {
      x: 0,
      y: 0,
      width: imagem.width / 2,
      height: imagem.height / 2
    });
  }

  const pdfBytes = await novoPDF.save();
  const destino = path.join(PASTA_DESTINO, `${id}.pdf`);
  fs.writeFileSync(destino, pdfBytes);

  return { id, paginas: pngPages.length };
}

async function main() {
  if (!fs.existsSync(PASTA_ORIGEM)) {
    console.error(`❌ Pasta não encontrada: ${PASTA_ORIGEM}`);
    process.exit(1);
  }
  if (!fs.existsSync(PASTA_DESTINO)) {
    fs.mkdirSync(PASTA_DESTINO, { recursive: true });
  }

  const arquivos = fs.readdirSync(PASTA_ORIGEM).filter(f => f.endsWith('.pdf'));
  console.log(`📄 ${arquivos.length} PDFs para processar`);

  let ok = 0, erro = 0;

  for (let i = 0; i < arquivos.length; i++) {
    const arquivo = arquivos[i];
    const id = path.basename(arquivo, '.pdf');
    const destino = path.join(PASTA_DESTINO, `${id}.pdf`);
    if (fs.existsSync(destino)) { ok++; continue; }

    try {
      await processarPDF(arquivo);
      ok++;
      if (ok % 50 === 0) console.log(`⏳ ${ok + erro}/${arquivos.length} | ✅ ${ok} | ❌ ${erro}`);
    } catch (e) {
      erro++;
      console.error(`❌ ${id}: ${e.message}`);
    }
  }

  console.log(`\n✅ Concluído!`);
  console.log(`   ✅ Processados: ${ok}`);
  console.log(`   ❌ Erros: ${erro}`);
  console.log(`   📁 ${PASTA_DESTINO}`);
}

main();