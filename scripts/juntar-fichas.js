// scripts/juntar-fichas.js
const fs = require('fs');
const path = require('path');

const PDF = path.join(process.cwd(), 'public', 'fichas-pdf.json');
const IA = path.join(process.cwd(), 'public', 'fichas-ia.json');
const SAIDA = path.join(process.cwd(), 'public', 'fichas.json');

const fichasPdf = fs.existsSync(PDF) ? JSON.parse(fs.readFileSync(PDF, 'utf8')) : {};
const fichasIa = fs.existsSync(IA) ? JSON.parse(fs.readFileSync(IA, 'utf8')) : {};

const todas = { ...fichasPdf, ...fichasIa };

fs.writeFileSync(SAIDA, JSON.stringify(todas, null, 2));
console.log(`✅ ${Object.keys(todas).length} fichas no total`);
console.log(`📁 Salvo em: ${SAIDA}`);