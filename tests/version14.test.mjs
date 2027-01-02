import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { charger } from './charger.mjs';

const abo = (id, nom, prix, x = {}) => ({ id, nom, prix, rythme: 'Par mois', date: '2026-10-05', debut: '2026-10-05', statut: '', ...x });
const net = t => t.replace(/\s/g, ' ');

test('rappels : une seule notification pour plusieurs prélèvements du même jour', () => {
  const app = charger();
  app('reglages.resume = false');
  const r = L => app(`rappels(${JSON.stringify(L)})`);
  const deux = r([abo('a', 'Netflix', '14.99'), abo('b', 'Spotify', '12.14'), abo('c', 'Seul', '5', { date: '2026-10-20', debut: '2026-10-20' })]);
  assert.equal(net(deux[0].titre), '2 prélèvements le 5 janvier : 27,13 €');
  assert.equal(net(deux[0].texte), 'Netflix (14,99 €), Spotify (12,14 €)');
  assert.deepEqual(deux[0].ids, ['a', 'b']);
  assert.equal(net(deux[1].titre), 'Seul : 5,00 €');
  assert.equal(deux.some(x => 'seul' in x), false);
  // Prévenus à des moments différents, à résilier, ou en deux monnaies
  assert.equal(r([abo('a', 'N', '1'), abo('b', 'S', '2', { jours: 7 })])[0].titre.startsWith('S'), true);
  assert.deepEqual(r([abo('a', 'N', '1'), abo('b', 'S', '2', { statut: 'resilier' })]).slice(0, 2).map(x => x.id).sort(), ['a', 'b']);
  assert.equal(net(r([abo('a', 'N', '1'), abo('b', 'S', '2', { devise: 'USD' })])[0].titre), '2 prélèvements le 5 janvier');
  app('reglages.prixRappel = false');
  assert.equal(r([abo('a', 'N', '1'), abo('b', 'S', '2')])[0].texte, 'S, N');
});

test('rappels : redire demain est possible tant que le prélèvement n\'est pas passé', () => {
  const app = charger(), JOUR = 864e5;
  app('reglages.resume = false');
  const r = jours => app(`rappels([${JSON.stringify(abo('a', 'N', '1', { jours }))}])[0]`);
  assert.equal(r(2).quand + JOUR < r(2).jusqua, true);
  assert.equal(r(1).quand + JOUR < r(1).jusqua, true);
  assert.equal(r(0).quand + JOUR < r(0).jusqua, false);
});

test('prix par pays : selon la monnaie ou le choix, et chaque suivi garde son pays', () => {
  assert.equal(charger()('paysPrix()'), 'fr');
  assert.equal(charger('2026-12-27', { locale: 'fr-BE' })('paysPrix()'), 'be');
  const app = charger();
  app(`reglages.devise = 'CHF'; abos = [${JSON.stringify(abo('n', 'Netflix', '22.9'))}]; lierTarifs(abos)`);
  assert.deepEqual(app('abos[0].tarif'), { cle: 'netflix/standard', prix: '22.9', pays: 'ch' });
  assert.deepEqual(app('verifierAbo(abos[0], 0).tarif'), { cle: 'netflix/standard', prix: '22.9', pays: 'ch' });
  assert.equal(app('nouveauxPrix(abos).length'), 0);
  app("publics = lirePrixPublics(JSON.stringify(PRIX)); publics.pays.ch['netflix/standard'].prix = 24.9");
  assert.equal(app('nouveauxPrix(abos)[0].apres'), 24.9);
  assert.deepEqual(app('(({ url, page, ...x }) => x)(prixSuivis(abos)[0])'), { id: 'n', nom: 'Netflix', cle: 'netflix/standard', prix: 22.9, pays: 'ch', devise: 'CHF' });
  assert.equal(app("reglages.pays = 'ca'; formules('netflix')[0].prix"), 7.99);
});

test('prix.js : les autres pays sont complets et lisibles', () => {
  const app = charger(), fichier = readFileSync(new URL('../interface/js/prix.js', import.meta.url), 'utf8');
  assert.deepEqual(app(`lirePrixPublics(${JSON.stringify(fichier)}).pays`), app('PRIX.pays'));
  assert.deepEqual(app('Object.keys(PRIX.pays).sort()'), app("Object.keys(PAYS).filter(p => p !== 'fr').sort()"));
  assert.equal(app("Object.values(PRIX.pays).every(t => Object.keys(t).every(c => CONNUS[c.split('/')[0]]))"), true);
});

test('trophées : niveaux, sans perdre ceux déjà gagnés', () => {
  const app = charger();
  app("reglages.trophees = { filantes: '2026-12-01' }; reglages.filantes = 50; reglages.rares = 0");
  assert.deepEqual(app('gagnerTrophees([])'), [['filantes-argent', "Chasseur d'étoiles, argent", 1, app("TROPHEES.find(t => t[0] === 'filantes')")], ['filante', 'Vœu exaucé', 0, app("TROPHEES.find(t => t[0] === 'filante')")]].sort((a, b) => a[0] === 'filante' ? -1 : 1));
  assert.equal(app('reglages.trophees.filantes'), '2026-12-01');
  assert.equal(app("metalDe(TROPHEES.find(t => t[0] === 'filantes'))"), 'argent');
  assert.deepEqual(app("suiteDe(TROPHEES.find(t => t[0] === 'filantes'), [])"), { texte: 'Brise 100 étoiles filantes', fait: 50, but: 100 });
  assert.equal(app('nombreTrophees()'), 3);
  assert.equal(app('totalTrophees'), 23);
  assert.equal(app('TENUES.every(t => !t[0] || TENUE_DESSINS[t[0]]) && TENUES.every((t, i) => !i || t[2] >= TENUES[i - 1][2]) && TENUES[TENUES.length - 1][2] <= totalTrophees'), true);
});

test('chaque combinaison se débloque avec les trophées, et se dessine en garçon et en fille', () => {
  const app = charger('2026-12-01');
  assert.equal(app('COMBINAISONS.every((c, i) => COSTUMES[c[0]] && (!i || c[2] > COMBINAISONS[i - 1][2]) && c[2] <= totalTrophees)'), true);
  assert.equal(app("globalThis.leger = false, reglages.combinaison = 'futuriste', combinaisonDe()"), ''); // pas encore gagnée
  for (const cle of app('COMBINAISONS.map(c => c[0])')) for (const fille of [false, true]) for (const leger of [false, true]) {
    const dessin = app(`globalThis.leger = ${leger}, abonaute('', SALUE, { combinaison: '${cle}', fille: ${fille} })`);
    assert.doesNotMatch(dessin, /undefined|NaN|null/, `${cle} ${fille}`);
    for (const p of ['corps', 'tete', 'visage', 'yeux', 'sourire', 'joie', 'dodo', 'oh', 'feu', 'epauleG', 'epauleD', 'coudeG', 'coudeD', 'jambeG', 'jambeD']) assert.equal(dessin.split(`data-p="${p}"`).length, 2, p);
  }
});

test('gestes : la courbe passe par chaque pose sans la dépasser, et chaque geste revient au repos', () => {
  const app = charger('2026-12-01');
  app('globalThis.leger = false, globalThis.f = courbe([[0, 0], [.2, 10], [.5, 40], [.6, 40], [1, 0]]), 0');
  assert.deepEqual(app('[0, .2, .5, .55, .6, 1].map(t => Math.round(f(t)[0]))'), [0, 10, 40, 40, 40, 0]);
  assert.equal(app('[...Array(101)].every((_, i) => f(i / 100)[0] <= 40.001 && f(i / 100)[0] >= -.001)'), true);
  // Le navigateur refuse des étapes dans le désordre
  assert.deepEqual(app("Object.entries(GESTES).filter(([, g]) => Object.values(g).concat((g.objets || []).map(o => o.pas)).some(P => Array.isArray(P) && Array.isArray(P[0]) && P.some((e, i) => i && e[0] <= P[i - 1][0]))).map(x => x[0])"), []);
  for (const p of ['corps', 'jambeG', 'jambeD', 'tete']) assert.equal(app(`[0, 1].every(t => GESTES.balancoire.${p}(t).every((v, i) => Math.abs(v - (${JSON.stringify(p === 'corps' ? [0, 0, 0, 1, 1] : [{ jambeG: 108, jambeD: 72 }[p] || 0])})[i]) < .01))`), true, p);
  assert.equal(app('COMBINAISONS.every(c => specialDe(c[0]))'), true); // chaque combinaison a son geste à elle
});
