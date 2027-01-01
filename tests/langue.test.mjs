import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';

const racine = new URL('../', import.meta.url), source = f => readFileSync(new URL(f, racine), 'utf8'), lire = f => source('interface/' + f);
const ouvrir = (langue, appareil = ['fr-FR']) => {
  const c = vm.createContext({ navigator: { languages: appareil }, abos: [{ nom: 'Musique' }] });
  vm.runInContext(`${lire('js/langue.js')}\n${langue ? lire(`langues/${langue}.js`) : ''}\nchoisirLangue('${langue || 'auto'}');
    globalThis.T = T; globalThis.LANGUES = LANGUES; globalThis.choisir = l => { choisirLangue(l); return LANGUE; }; ${langue ? 'globalThis.DICTIONNAIRE = DICTIONNAIRE;' : ''}`, c);
  return c;
};
const AUTRES = Object.keys(ouvrir().LANGUES).filter(l => l !== 'fr'), langues = Object.fromEntries(AUTRES.map(l => [l, ouvrir(l)]));

test('chaque langue a son dictionnaire, avec les mêmes textes', () => {
  assert.deepEqual(readdirSync(new URL('interface/langues/', racine)).filter(f => f.endsWith('.js')).sort(), AUTRES.map(l => l + '.js').sort());
  const textes = Object.keys(langues.en.DICTIONNAIRE);
  for (const l of AUTRES) {
    const D = langues[l].DICTIONNAIRE;
    assert.deepEqual(textes.filter(t => !D[t]), [], `textes absents de ${l}.js`);
    assert.deepEqual(Object.keys(D).filter(t => !langues.en.DICTIONNAIRE[t]), [], `textes en trop dans ${l}.js`);
  }
});

test('chaque traduction garde les trous et les prix du texte français', () => {
  for (const l of AUTRES) for (const [fr, x] of Object.entries(langues[l].DICTIONNAIRE)) {
    const n = fr.split('{}').length - 1, ordre = [...x.matchAll(/\{(\d)\}/g)].map(m => +m[1]);
    if (ordre.length) assert.deepEqual(ordre.sort(), Array.from({ length: n }, (_, i) => i + 1), `${l} : ${fr}`);
    else assert.equal(x.split('{}').length - 1, n, `${l} : ${fr}`);
    if (!/14 Juillet/i.test(fr)) for (const nombre of fr.match(/\d+/g) || []) assert.ok(x.includes(nombre), `${l} : ${fr}`);
  }
});

test('les phrases à trous sont traduites, pas les noms choisis', () => {
  assert.equal(langues.en.T('Résilie Netflix avant le 3 mars, et 2 autres'), 'Cancel Netflix before 3 mars, and 2 more');
  assert.equal(langues.en.T('3 services de vidéo'), '3 video services');
  assert.equal(langues.en.T('Encore 1 trophée'), '1 trophy to go');
  assert.equal(langues.de.T('3 services de vidéo'), '3 Video-Dienste');
  assert.equal(langues.nl.T('3 services de musique'), '3 muziekdiensten');
  for (const l of AUTRES) {
    assert.equal(langues[l].T('Musique'), 'Musique');
    assert.equal(langues[l].T('Texte inconnu'), 'Texte inconnu');
  }
});

test('en italien, l’article s’élide devant 8 et 11', () => {
  const { T } = langues.it;
  assert.equal(T('Résilié le 8 mars'), "Disdetto l'8 mars");
  assert.equal(T('Résilié le 11 mars'), "Disdetto l'11 mars");
  assert.equal(T('Résilié le 18 mars'), 'Disdetto il 18 mars');
  assert.equal(T('Le 8 mars'), "L'8 mars");
});

test('la langue suit l’appareil, sauf choix contraire', () => {
  const choix = (langue, ...appareil) => ouvrir('', appareil).choisir(langue);
  assert.equal(choix('auto', 'de-AT'), 'de');
  assert.equal(choix('auto', 'pt-BR', 'en-US'), 'pt');
  assert.equal(choix('auto', 'pl-PL', 'es-ES'), 'es'); // la deuxième langue de l'appareil
  assert.equal(choix('auto', 'pl-PL'), 'en');
  assert.equal(choix('fr', 'en-GB'), 'fr');
  assert.equal(choix('it', 'en-GB'), 'it');
  assert.equal(ouvrir('').T('Voir'), 'Voir');
});

test('les notifications, les widgets et la lettre parlent aussi chaque langue', () => {
  const natif = JSON.parse(lire('langues/natif.json')), ecrits = new Set();
  const android = readdirSync(new URL('android/src/fr/perso/mesabos/', racine)).map(f => source('android/src/fr/perso/mesabos/' + f)).join('\n');
  for (const m of android.matchAll(/(?:dit\(\w+, |avertir\()"([^"]+)", "/g)) ecrits.add(m[1]);
  for (const f of ['iphone/Application.swift', 'iphone/Widget.swift']) for (const m of source(f).matchAll(/dit\((?:Langues\.connue\(nil\), )?"([^"]+)", "/g)) ecrits.add(m[1]);
  for (const m of source('ordinateur/main.js').matchAll(/dit\('([^']+)', '/g)) ecrits.add(m[1]);
  assert.ok(ecrits.size > 30);
  const lettres = lire('ecrans/outils.js').match(/const LETTRES = \{[^]+?\n\};/)[0];
  for (const l of AUTRES) {
    assert.ok(lettres.includes(`\n  ${l}: (`), `lettre en ${l}`);
    if (l !== 'en') assert.deepEqual(Object.keys(natif[l]).sort(), [...ecrits].sort(), `natif.json, ${l}`);
    assert.match(source(`android/res/values-${l}/textes.xml`), /name="importer"/);
    assert.ok(JSON.parse(source('ordinateur/package.json')).build.electronLanguages.some(x => x.startsWith(l)));
    for (const f of ['Info.plist', 'Widget.plist']) assert.ok(source('iphone/' + f).includes(`<string>${l}</string>`));
  }
});
