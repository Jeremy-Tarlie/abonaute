// Construit le site dans dist/site : l'interface, plus de quoi l'installer et l'ouvrir hors ligne.
import { createHash } from 'node:crypto';
import { cpSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const ici = fileURLToPath(new URL('.', import.meta.url));
const sortie = join(ici, '../dist/site');
rmSync(sortie, { recursive: true, force: true });
cpSync(join(ici, '../interface'), sortie, { recursive: true });
for (const f of readdirSync(ici)) if (f !== 'construire.mjs') cpSync(join(ici, f), join(sortie, f));

const page = join(sortie, 'index.html');
const inserer = (texte, repere, ajout) => {
  if (!texte.includes(repere)) throw new Error(`${repere} est introuvable dans index.html`);
  return texte.replace(repere, ajout + repere);
};
let html = readFileSync(page, 'utf8');
html = inserer(html, '</head>', `<meta name="description" content="Vois ce que coûtent tes abonnements chaque mois. Tout reste sur ton appareil.">
<meta name="theme-color" content="#101433">
<link rel="manifest" href="abonaute.webmanifest">
<link rel="apple-touch-icon" href="icone-180.png">
`);
html = inserer(html, '</body>', '<script src="site.js"></script>\n');
writeFileSync(page, html);

// Le nom du cache dépend du contenu : le navigateur voit ainsi chaque nouvelle version
const fichiers = readdirSync(sortie, { recursive: true }).map(f => f.replaceAll('\\', '/'))
  .filter(f => f !== 'horsligne.js' && statSync(join(sortie, f)).isFile()).sort();
const empreinte = createHash('sha256');
for (const f of fichiers) empreinte.update(f).update(readFileSync(join(sortie, f)));
const service = join(sortie, 'horsligne.js');
writeFileSync(service, `const VERSION = '${empreinte.digest('hex').slice(0, 12)}';\nconst FICHIERS = ${JSON.stringify(['./', ...fichiers])};\n` + readFileSync(service, 'utf8'));
console.log(`OK : dist/site (${fichiers.length + 1} fichiers)`);
