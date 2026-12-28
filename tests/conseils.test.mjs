import { test } from 'node:test';
import assert from 'node:assert/strict';
import { charger } from './charger.mjs';

const abo = (id, nom, prix, x = {}) => ({ id, nom, prix: String(prix), rythme: 'Par mois', date: '2026-01-15', debut: '2026-01-15', statut: '', icone: 'autre', ...x });
const poser = (app, liste, r = {}) => app(`abos = ${JSON.stringify(liste)}; Object.assign(reglages, ${JSON.stringify(r)}); publics = PRIX`);
const net = t => t.replace(/\s/g, ' ');

test('doublons : seulement au-delà du seuil, et plus après « c\'est voulu »', () => {
  const app = charger();
  poser(app, [abo('a', 'Netflix', 15), abo('b', 'Disney+', 11), abo('c', 'Spotify', 12), abo('d', 'Deezer', 10)]);
  const d = app('doublons(abos)');
  assert.deepEqual(d.map(x => x.cle), ['musique2']);
  assert.equal(d[0].gain, 144); // garder le moins cher
  app("abos.push({ ...abos[0], id: 'e', nom: 'Canal+' })");
  assert.equal(app('doublons(abos).length'), 2);
  app("reglages.voulus = ['musique2', 'video3']");
  assert.equal(app('doublons(abos).length'), 0);
  app("abos[1].statut = 'fini'; reglages.voulus = []");
  assert.deepEqual(app('doublons(abos).map(x => x.cle)'), ['musique2']);
});

test("paiement à l'année : prix noté, prix public, partage, jamais une perte", () => {
  const app = charger();
  poser(app, [abo('p', 'Amazon Prime', 6.99, { tarif: { cle: 'prime/mois', prix: '6.99' } }), abo('x', 'Truc', 10, { annuel: '100', partage: 2 }), abo('y', 'Autre', 5, { annuel: '80' }), abo('z', 'An', 90, { rythme: 'Par an', annuel: '10' })]);
  const a = app('annuels(abos)').map(x => [x.abo.id, Math.round(x.gain * 100) / 100, x.note]);
  assert.deepEqual(a, [['p', 13.98, false], ['x', 10, true]]);
});

test('coût par utilisation : 30 derniers jours', () => {
  const app = charger();
  poser(app, [abo('s', 'Sport', 30, { usages: ['2026-10-01', '2026-12-01', '2026-12-20', '2026-12-27'] })]);
  assert.equal(app('coutUsage(abos[0])'), 10);
  app('noterUsage(abos[0])');
  assert.equal(app('coutUsage(abos[0])'), 7.5);
  assert.equal(app('coutUsage({ prix: "5", rythme: "Par mois" })'), 0);
});

test('défi : proposé, relevé, gagné, oublié le mois suivant', () => {
  const liste = [abo('a', 'Cher', 40), abo('b', 'Moyen', 20), abo('c', 'Engagé', 90, { engagement: '2027-06-01' })];
  const app = charger();
  poser(app, liste);
  assert.equal(app('defiDuMois(abos).abo.id'), 'a');
  app("reglages.defi = { mois: '2026-12', id: 'b', etat: 'accepte' }; abos[1].statut = 'resilier'");
  assert.deepEqual(app('[defiDuMois(abos).etat, defiGagne(abos)]'), ['accepte', false]);
  app("abos[1].statut = 'fini'; abos[1].fin = '2026-12-27'");
  assert.deepEqual(app('[defiDuMois(abos).etat, defiGagne(abos)]'), ['gagne', true]);
  app("reglages.defi.etat = 'passe'");
  assert.equal(app('defiDuMois(abos)'), null);
  app("reglages.defi.mois = '2026-11'; abos[1].statut = ''");
  assert.equal(app('defiDuMois(abos).abo.id'), 'a');
});

test('humeur, budgets par groupe, famille', () => {
  const app = charger();
  poser(app, [abo('a', 'A', 30, { icone: 'maison', payeur: 'Tom' }), abo('b', 'B', 10, { payeur: 'Parti' })]);
  assert.equal(app('humeur()'), '');
  assert.deepEqual(app('[50, 42, 35].map(b => { reglages.budget = b; return humeur(); })'), ['content', '', 'inquiet']);
  assert.equal(app("reglages.budgets = { Maison: 20 }; groupesDepasses(abos)[0].groupe"), 'Maison');
  assert.deepEqual(app("reglages.famille = ['Tom']; partsFamille(abos).map(p => [p.nom, p.total, p.ecart])"), [['', 10, -10], ['Tom', 30, 10]]); // payeur inconnu : compté pour soi
});

test('conseils : le plus pressé d\'abord, montants masqués respectés', () => {
  const app = charger();
  poser(app, [abo('a', 'Netflix', 15, { date: '2026-01-28' }), abo('b', 'Canal+', 25, { date: '2026-01-30', statut: 'resilier' })], { budget: 30 });
  assert.deepEqual(app('conseils(abos)').map(net).slice(0, 3), ['Résilie Canal+ ! Il passe dans 3 jours', 'Aïe, 10,00 € de trop ce mois-ci !', 'Netflix passe demain : 15,00 €']);
  app('reglages.masquer = true');
  assert.ok(!app('conseils(abos)').some(t => /\d,\d\d/.test(t)));
  assert.deepEqual(app('conseils([])'), []);
});

test("rappels : lendemain de l'engagement et résumé du mois", () => {
  const app = charger();
  poser(app, [abo('a', 'A', 10, { engagement: '2027-01-10' })]);
  const r = app('rappels(abos).map(x => [x.id, new Date(x.quand).toLocaleString("sv"), x.titre, x.texte])');
  assert.deepEqual(r.find(x => /libre/.test(x[2])).slice(0, 2), ['a', '2027-01-11 09:00:00']);
  const m = r.filter(x => x[0] === 'resume');
  assert.deepEqual([m[0][1], m[0][2], net(m[0][3])], ['2027-01-01 09:00:00', 'Ton mois de janvier', '1 prélèvement ce mois-ci, pour 10,00 €. En décembre : 10,00 €.']);
  assert.equal(m.length, 12);
  assert.ok(app('reglages.prixRappel = false; rappels(abos)').filter(x => x.id === 'resume').every(x => !/€/.test(x.texte)));
});

test('sauvegarde : les champs de la 1.12 reviennent', () => {
  const a = abo('a', 'A', 10, { usages: ['2026-12-01'], annuel: '99.90', engagementVu: '2026-12-02', payeur: 'Tom' }), lu = charger()(`verifierAbo(${JSON.stringify(a)}, 0)`);
  for (const c of ['usages', 'annuel', 'engagementVu', 'payeur']) assert.deepEqual(lu[c], a[c]);
});
