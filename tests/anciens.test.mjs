// Vieux téléphones : rien de trop récent dans l'interface, et le message de secours lisible par les plus vieux.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const lire = f => readFileSync(new URL('../interface/' + f, import.meta.url), 'utf8');
const scripts = ['js', 'ecrans', 'langues'].flatMap(d => readdirSync(new URL(`../interface/${d}/`, import.meta.url)).filter(f => f.endsWith('.js')).map(f => `${d}/${f}`));

test("l'interface se lit sur un navigateur de 2017", () => {
  for (const f of scripts) {
    const code = lire(f).replace(/^\s*\/\/.*$/gm, '').replace(/'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"/g, "''");
    for (const [motif, nom] of [[/\?\?/, '??'], [/\?\.[a-zA-Z_[(]/, '?.'], [/catch\s*\{/, 'catch sans (e)'], [/\.(at|replaceAll|matchAll|findLast|toSorted|toReversed)\(/, 'méthode récente'], [/\b(structuredClone|ResizeObserver|Promise\.(any|allSettled))\b/, 'fonction récente']])
      assert.ok(!motif.test(code), `${f} : ${nom}`);
  }
});

test('anciens.js est chargé en premier, secours.js en dernier', () => {
  const ordre = [...lire('index.html').matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
  assert.equal(ordre[0], 'js/anciens.js');
  assert.equal(ordre[ordre.length - 1], 'js/secours.js');
});

test('secours.js reste lisible par les très vieux navigateurs', () => {
  const code = lire('js/secours.js').replace(/^\s*\/\/.*$/gm, '').replace(/'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"/g, "''");
  assert.ok(!/=>|`|\b(const|let|class|async)\b|\.\.\./.test(code));
});

test('les espacements utilisent grid-gap', () => {
  assert.ok(!/[{;]\s*gap:/.test(lire('style.css')));
});
