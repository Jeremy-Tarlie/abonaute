// Réécrit interface/js/taux.js avec les taux du jour : node .github/taux.mjs <eur.json du paquet npm @fawazahmed0/currency-api>
// Au moindre doute (taux absent, ou qui a bougé de plus de 15 %), rien n'est écrit et l'action échoue.
import { readFileSync, writeFileSync } from 'node:fs';

const FICHIER = new URL('../interface/js/taux.js', import.meta.url);
const texte = readFileSync(FICHIER, 'utf8'), debut = texte.indexOf('{'), fin = texte.lastIndexOf('}') + 1;
const avant = JSON.parse(texte.slice(debut, fin)), lu = JSON.parse(readFileSync(process.argv[2], 'utf8'));
if (!/^\d{4}-\d\d-\d\d$/.test(lu.date)) throw new Error('Date illisible');
if (lu.date <= avant.date) { console.log('Déjà à jour'); process.exit(); }
const euro = {};
for (const [code, ancien] of Object.entries(avant.euro)) {
  const n = lu.eur[code.toLowerCase()];
  if (!(typeof n === 'number' && Math.abs(n / ancien - 1) < .15)) throw new Error(`Taux douteux : ${code} ${ancien} > ${n}`);
  euro[code] = Number(n.toPrecision(6));
}
writeFileSync(FICHIER, texte.slice(0, debut) + JSON.stringify({ date: lu.date, euro }, null, 2) + texte.slice(fin));
console.log(lu.date, euro);
