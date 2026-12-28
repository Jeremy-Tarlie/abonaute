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

test('fichier abîmé ou piégé : refusé ou rendu inoffensif', () => {
  const app = charger(), abo = { nom: 'Test', prix: '10', rythme: 'Par mois', date: '2026-01-05' };
  const lit = plus => app(`verifierAbo(${JSON.stringify({ ...abo, ...plus })}, 0)`);
  for (const date of ['0026-01-05', '9999-01-05', '2026-02-31', '2026-13-01']) { assert.equal(app(`estDate('${date}')`), false, date); }
  assert.throws(() => lit({ date: '2026-13-01' }));
  assert.equal(lit({ date: '0026-01-05' }).date, '', 'ancienne sauvegarde : récupérée, sans sa date');
  assert.throws(() => lit({ prix: '9'.repeat(400) }));
  assert.equal(lit({ lien: 'javascript:alert(1)' }).lien, undefined);
  for (const nom of ['constructor', '__proto__']) assert.equal(app(`dettes([{ ...${JSON.stringify(abo)}, id: 'x', debut: '2026-01-05', partage: 2, amis: [{ nom: '${nom}', depuis: '2026-01-05' }] }]).length`), 1);
});

test('prochain prélèvement : même résultat en partant du début', () => {
  const app = charger();
  for (const rythme of app('RYTHMES.map(r => r[0])')) for (const date of ['2020-01-31', '2026-12-27', '2026-12-28', '2027-06-15', '1999-02-28']) for (const plus of [{}, { essai: '2027-03-30' }, { pauses: [{ du: '2026-12-01', au: '2027-05-02' }] }]) {
    const abo = JSON.stringify({ prix: '5', rythme, date, ...plus });
    const naif = app(`(() => { const a = ${abo}, m = a.essai ? lire(a.essai) : aujourdhui(); let k = 0; while (echeance(a, k) < m || suspendu(a, echeance(a, k))) k++; return iso(echeance(a, k)); })()`);
    assert.equal(app(`iso(prochaine(${abo}))`), naif, abo);
  }
});
