import produtos from './produtos-base.js';
import fs from 'fs';

const mapa = produtos.map(prod => ({
  idSite: prod.id,
  idPMG: ""
}));

fs.writeFileSync('mapa.json', JSON.stringify(mapa, null, 2));

console.log("Mapa gerado com sucesso 🚀");