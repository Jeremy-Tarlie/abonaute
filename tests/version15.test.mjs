import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { charger } from './charger.mjs';

const navigo = { id: 'n', nom: 'Navigo', prix: '90.8', rythme: 'Par mois', date: '2026-10-05', debut: '2026-10-05', statut: '', tarif: { cle: 'navigo/mois', prix: '90.8' } };

test('nouveau prix public : appliqué seul, le passé garde l\'ancien', () => {
  const app = charger('2027-01-02');
  app(`abos = [${JSON.stringify(navigo)}]`);
  assert.equal(app('appliquerNouveauxPrix(abos)'), true);
  assert.equal(app('abos[0].prix'), '93.4');
  assert.deepEqual(app("prelevements(abos[0], lire('2026-12-01'), lire('2027-01-31')).map(p => p.prix)"), [90.8, 93.4]);
  assert.deepEqual(app('prixAppliques(abos).map(x => [x.avant, x.apres])'), [[90.8, 93.4]]);
  assert.equal(app('appliquerNouveauxPrix(abos)'), false); // une seule fois
  assert.deepEqual(app('verifierAbo(abos[0], 0).tarif'), app('abos[0].tarif')); // survit à une sauvegarde
});

test('annuler un prix appliqué rend exactement l\'abonnement d\'avant', () => {
  const app = charger('2027-01-02');
  app(`abos = [${JSON.stringify(navigo)}]; appliquerNouveauxPrix(abos); annulerPrix(abos[0])`);
  assert.equal(app('abos[0].prix'), '90.8');
  assert.equal(app('abos[0].avant'), undefined);
  assert.equal(app('appliquerNouveauxPrix(abos)'), false);
  assert.equal(app('nouveauxPrix(abos).length'), 0); // plus d'alerte non plus
});

test('un prix choisi à la main, ou le réglage coupé : rien ne change tout seul', () => {
  const app = charger('2027-01-02');
  app(`abos = [${JSON.stringify({ ...navigo, prix: '45.4' })}]`);
  assert.equal(app('appliquerNouveauxPrix(abos)'), false);
  assert.equal(app('nouveauxPrix(abos).length'), 1); // mais il est signalé
  app(`abos = [${JSON.stringify(navigo)}]; reglages.prixAuto = false`);
  assert.equal(app('appliquerNouveauxPrix(abos)'), false);
});

const lireFichier = nom => readFileSync(new URL(`../interface/js/${nom}.js`, import.meta.url), 'utf8');
test('sauvegarde protégée : illisible sans le bon mot de passe', async () => {
  const contexte = vm.createContext({ window: { crypto, TextEncoder }, crypto, TextEncoder, TextDecoder, btoa, atob, Uint8Array });
  vm.runInContext(lireFichier('sauvegarde'), contexte);
  const clair = '{"appli":"mes-abos","nom":"Éé €"}', fichier = await contexte.chiffrer(clair, 'mot de passe');
  assert.ok(!fichier.includes('€') && !fichier.includes('nom'));
  const { appli, protege } = JSON.parse(fichier);
  assert.equal(appli, 'mes-abos');
  assert.equal(await contexte.dechiffrer(protege, 'mot de passe'), clair);
  await assert.rejects(contexte.dechiffrer(protege, 'autre mot'));
  await assert.rejects(contexte.dechiffrer({ ...protege, tours: 1e12 }, 'mot de passe'));
  assert.notEqual(JSON.parse(await contexte.chiffrer(clair, 'mot de passe')).protege.donnees, protege.donnees);
});
