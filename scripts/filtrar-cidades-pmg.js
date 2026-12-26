const fs = require('fs');
const path = require('path');

// Caminhos
const caminhoCeps = path.join(__dirname, '..', 'public', 'ceps_por_cidade.json');
const caminhoCidadesPMG = path.join(__dirname, '..', 'public', 'cidades_por_estado.json');
const caminhoSaida = path.join(__dirname, '..', 'public', 'ceps_pmg.json');

// Lê os dois arquivos
const ceps = JSON.parse(fs.readFileSync(caminhoCeps, 'utf8'));
const cidadesPMG = JSON.parse(fs.readFileSync(caminhoCidadesPMG, 'utf8'));

// Filtra: para cada UF, pega apenas as cidades que estão na lista da PMG
const resultado = {};
let total = 0;
let faltando = [];

for (const uf of Object.keys(cidadesPMG)) {
  resultado[uf] = {};
  
  for (const cidade of cidadesPMG[uf]) {
    total++;
    if (ceps[uf] && ceps[uf][cidade] && ceps[uf][cidade].cepi) {
      resultado[uf][cidade] = ceps[uf][cidade];
    } else {
      faltando.push(`${uf} - ${cidade}`);
    }
  }
}

// Salva o resultado filtrado
fs.writeFileSync(caminhoSaida, JSON.stringify(resultado, null, 2), 'utf8');

console.log(`✅ Arquivo ceps_pmg.json gerado!`);
console.log(`Total de cidades da PMG: ${total}`);
console.log(`Cidades com CEP encontrado: ${total - faltando.length}`);
console.log(`Cidades faltando: ${faltando.length}`);

if (faltando.length > 0) {
  console.log('\n⚠️ Cidades sem CEP (você precisa corrigir manualmente):');
  faltando.forEach(c => console.log('  - ' + c));
}