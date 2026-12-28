import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const lire = f => readFileSync(new URL(`../interface/${f}`, import.meta.url), 'utf8');
const c = vm.createContext({ navigator: { language: 'en-GB' }, abos: [{ nom: 'Musique' }] });
vm.runInContext(`${lire('js/langue.js')}\n${lire('js/anglais.js')}\nchoisirLangue('auto'); globalThis.T = T; globalThis.ANGLAIS = ANGLAIS; globalThis.choisir = l => { choisirLangue(l); return LANGUE; };`, c);

test('chaque traduction garde autant de trous que le texte français', () => {
  for (const [fr, en] of Object.entries(c.ANGLAIS)) {
    const n = fr.split('{}').length - 1;
    if (/\{\d\}/.test(en)) assert.ok([...en.matchAll(/\{(\d)\}/g)].every(m => m[1] <= n), fr);
    else assert.equal(en.split('{}').length - 1, n, fr);
  }
});

test('les phrases à trous sont traduites, pas les noms choisis', () => {
  assert.equal(c.T('Résilie Netflix avant le 3 mars, et 2 autres'), 'Cancel Netflix before 3 mars, and 2 more');
  assert.equal(c.T('3 services de vidéo'), '3 video services');
  assert.equal(c.T('Encore 1 trophée'), '1 trophy to go');
  assert.equal(c.T('Musique'), 'Musique');
  assert.equal(c.T('Texte inconnu'), 'Texte inconnu');
});

test('la langue suit l’appareil, sauf choix contraire', () => {
  assert.equal(c.choisir('auto'), 'en');
  assert.equal(c.choisir('fr'), 'fr');
  assert.equal(c.T('Voir'), 'Voir');
});
