import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { charger } from './charger.mjs';

const net = { id: 'n', nom: 'Netflix', prix: '14.99', rythme: 'Par mois', date: '2026-10-05', debut: '2026-10-05', statut: '' };
const fichier = readFileSync(new URL('../interface/js/prix.js', import.meta.url), 'utf8');

test('prix.js : lisible par les applis, chaque formule a son service', () => {
  const app = charger();
  const lu = app(`lirePrixPublics(${JSON.stringify(fichier)})`);
  assert.equal(Object.keys(lu.prix).length, app('Object.keys(PRIX.prix).length'));
  assert.equal(app("Object.keys(PRIX.prix).every(c => CONNUS[c.split('/')[0]])"), true);
  assert.equal(app('Object.values(CONNUS).every(s => ICONES[s[1]] && estCouleur(s[2]))'), true);
  assert.equal(app('TROPHEES.every(t => ICONES[t[3]])'), true);
});

test('fichier de prix abîmé ou vide : ignoré', () => {
  for (const t of ['', '404: Not Found', '{"date":"2027-01-01"}', '{"date":"2027-01-01","prix":{"netflix/standard":{"nom":"S","prix":"<b>"}}}']) assert.equal(charger()(`lirePrixPublics(${JSON.stringify(t)})`), null);
});

test('un nouveau prix public est signalé une fois, et garde le passé', () => {
  const app = charger();
  app(`abos = [${JSON.stringify(net)}, ${JSON.stringify({ ...net, id: 'p', prix: '9.99' })}]; lierTarifs(abos)`);
  assert.equal(app('abos[1].tarif'), undefined); // prix inconnu : pas suivi
  assert.equal(app('nouveauxPrix(abos).length'), 0);
  app(`garderPublics(lirePrixPublics(${JSON.stringify(fichier.replace('14.99', '16.99').replace(/\d{4}-\d\d-\d\d/, '2027-01-02'))}))`);
  assert.equal(app('nouveauxPrix(abos)[0].apres'), 16.99);
  app('repondrePrix(nouveauxPrix(abos)[0], true)');
  assert.equal(app('nouveauxPrix(abos).length'), 0);
  assert.equal(app('abos[0].prix'), '16.99');
  assert.deepEqual(app("prelevements(abos[0], lire('2026-12-01'), lire('2027-01-31')).map(p => p.prix)"), [14.99, 16.99]);
});

test('garder son prix : plus d\'alerte, prix inchangé', () => {
  const app = charger();
  app(`abos = [${JSON.stringify({ ...net, tarif: { cle: 'netflix/standard', prix: '13.49' } })}]; repondrePrix(nouveauxPrix(abos)[0], false)`);
  assert.equal(app('nouveauxPrix(abos).length'), 0);
  assert.equal(app('abos[0].prix'), '14.99');
  assert.equal(app('abos[0].avant'), undefined);
});

test('pause : ni comptée, ni prélevée, puis reprise', () => {
  const app = charger();
  app(`abos = [${JSON.stringify({ ...net, pauses: [{ du: '2026-12-27', au: '2027-02-10' }] })}]`);
  assert.equal(app('somme(abos)'), 0);
  assert.equal(app('iso(prochaine(abos[0]))'), '2027-03-05');
});

test('amis : chacun doit sa part depuis le dernier remboursement', () => {
  const app = charger();
  app(`abos = [${JSON.stringify({ ...net, prix: '15', partage: 3, amis: [{ nom: 'Léa', depuis: '2026-10-05' }, { nom: 'Tom', depuis: '2026-12-05' }] })}]`);
  assert.deepEqual(app('dettes(abos).map(d => [d.nom, d.total])'), [['Léa', 10]]);
});

test('question d\'usage : au plus tous les 14 jours', () => {
  const app = charger();
  app(`abos = [${JSON.stringify(net)}]`);
  assert.equal(app('aInterroger(abos).id'), 'n');
  assert.equal(app("reglages.question = '2026-12-20'; aInterroger(abos)"), null);
});

test('agenda : lignes courtes, une entrée par prélèvement', () => {
  const app = charger();
  const ics = app(`agenda([${JSON.stringify({ ...net, nom: 'Électricité, gaz ; été très long nom à rallonge' })}])`);
  assert.equal(ics.match(/BEGIN:VEVENT/g).length, 12);
  assert.ok(ics.split('\r\n').every(l => Buffer.byteLength(l) <= 75));
  assert.match(ics.replace(/\r\n /g, ''), /SUMMARY:Électricité\\, gaz \\; été/);
});

test('sauvegarde : les nouveaux champs reviennent', () => {
  const a = { ...net, tarif: { cle: 'netflix/standard', prix: '14.99' }, utilise: '2026-12-01', amis: [{ nom: 'Léa', depuis: '2026-12-01' }], partage: 2 };
  const lu = charger()(`verifierAbo(${JSON.stringify(a)}, 0)`);
  for (const c of ['tarif', 'utilise', 'amis']) assert.deepEqual(lu[c], a[c]);
});

test('rappels : le bon bouton sous chaque notification', () => {
  const r = (app, a) => app(`reglages.resume = false; rappels([${JSON.stringify(a)}]).map(x => x.faire || '')`);
  assert.deepEqual([...new Set(r(charger(), net))], ['']);
  assert.deepEqual([...new Set(r(charger(), { ...net, statut: 'resilier' }))], ['fini']);
  assert.equal(r(charger(), { ...net, essai: '2027-01-05' })[0], 'resilier');
});
