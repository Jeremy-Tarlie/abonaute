import { test } from 'node:test';
import assert from 'node:assert/strict';
import { charger } from './charger.mjs';

const fini = "['accueil', 'calendrier', 'analyse', 'espace', 'parametres']";

test('Pâques tombe au bon jour', () => {
  assert.deepEqual(charger()('[2024, 2025, 2026, 2027, 2028, 2029, 2030, 2038].map(a => iso(paquesDe(a)))'),
    ['2024-03-31', '2025-04-20', '2026-04-05', '2027-03-28', '2028-04-16', '2029-04-01', '2030-04-21', '2038-04-25']);
});

test("l'évènement du jour", () => {
  for (const [jour, id] of [['2026-12-01', 'noel-2026'], ['2026-12-26', 'noel-2026'], ['2026-12-27', 'nouvelan-2027'], ['2027-01-06', 'nouvelan-2027'], ['2027-01-07', null], ['2027-02-14', 'valentin-2027'],
    ['2027-03-19', null], ['2027-03-20', 'paques-2027'], ['2027-03-29', 'paques-2027'], ['2027-04-01', 'avril-2027'], ['2029-04-01', 'avril-2029'], ['2027-07-14', 'juillet-2027'], ['2027-08-12', 'perseides-2027'], ['2027-10-31', 'halloween-2027']]) {
    assert.equal(charger(jour)('(evenement() || { id: null }).id'), id, jour);
  }
  assert.equal(charger('2026-12-25')('reglages.fetes = false, evenement()'), null);
});

test("tenue d'évènement : prêtée pendant, gardée si tout est trouvé", () => {
  const noel = charger('2026-12-10');
  assert.equal(noel('tenueDe()'), 'noel');
  assert.equal(noel("reglages.tenue = 'simple', tenueDe()"), '');
  const apres = charger('2027-01-20');
  assert.equal(apres('tenueDe()'), '');
  assert.equal(apres("reglages.tenue = 'noel', reglages.chasses = { 'noel-2026': ['accueil'] }, tenueDe()"), '');
  assert.equal(apres(`reglages.chasses = { 'noel-2026': ${fini} }, tenueDe()`), 'noel');
});

test('chaque évènement a son dessin et sa tenue', () => {
  assert.equal(charger()('EVENEMENTS.every(e => MOTIFS[e.cle](0) && TENUE_DESSINS[e.cle])'), true);
});
