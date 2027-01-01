import { test } from 'node:test';
import assert from 'node:assert/strict';
import { charger } from './charger.mjs';

const jours = (app, abo, du, au) => app(`prelevements(${JSON.stringify(abo)}, lire('${du}'), lire('${au}')).map(p => iso(p.d) + ' ' + p.prix)`);
const base = { id: 'x', nom: 'Test', prix: '10', rythme: 'Par mois', date: '2026-10-05', debut: '2026-10-05', statut: '' };

test('un abonnement du 31 reste au 31 après février', () => {
  assert.deepEqual(jours(charger(), { ...base, date: '2026-01-31', debut: '2026-01-31' }, '2026-01-01', '2026-04-30'),
    ['2026-01-31 10', '2026-02-28 10', '2026-03-31 10', '2026-04-30 10']);
});

test('chaque rythme : échéances et coût par mois', () => {
  const app = charger();
  for (const [rythme, dates, parMois] of [
    ['Par semaine', ['2026-10-05', '2026-10-12'], 520 / 12], ['Toutes les 4 semaines', ['2026-10-05', '2026-11-02'], 130 / 12],
    ['Par mois', ['2026-10-05', '2026-11-05'], 10], ['Tous les 3 mois', ['2026-10-05', '2027-01-05'], 10 / 3],
    ['Tous les 6 mois', ['2026-10-05', '2027-04-05'], 10 / 6], ['Par an', ['2026-10-05', '2027-10-05'], 10 / 12], ['Tous les 2 ans', ['2026-10-05', '2028-10-05'], 10 / 24]]) {
    const abo = { ...base, rythme };
    assert.deepEqual(jours(app, abo, '2026-10-01', '2029-01-01').slice(0, 2), dates.map(d => d + ' 10'), rythme);
    assert.ok(Math.abs(app(`parMois(${JSON.stringify(abo)})`) - parMois) < 1e-9, rythme);
  }
  assert.equal(app('RYTHMES.every(r => EN_JOURS[r[0]] || EN_MOIS[r[0]])'), true);
});

test('les prélèvements ne dépendent pas de la période demandée', () => {
  const app = charger();
  for (const rythme of app('RYTHMES.map(r => r[0])')) {
    const abo = { ...base, rythme, date: '2025-08-31', debut: '2023-01-10' };
    const tout = jours(app, abo, '2023-01-01', '2029-12-31');
    const parMorceaux = [];
    for (let an = 2023; an < 2030; an++) for (let m = 1; m <= 12; m++) {
      const mm = String(m).padStart(2, '0'), fin = new Date(an, m, 0).getDate();
      parMorceaux.push(...jours(app, abo, `${an}-${mm}-01`, `${an}-${mm}-${fin}`));
    }
    assert.deepEqual(parMorceaux, tout, rythme);
  }
});

test("déplacer le jour de prélèvement ne change pas l'historique", () => {
  const abo = { ...base, date: '2027-01-20', avant: [{ jusqua: '2026-12-27', prix: '10', rythme: 'Par mois', date: '2026-10-05' }] };
  assert.deepEqual(jours(charger(), abo, '2026-10-01', '2027-02-28'), ['2026-10-05 10', '2026-11-05 10', '2026-12-05 10', '2027-01-20 10', '2027-02-20 10']);
  // Le nouveau jour est dans deux mois : rien entre-temps, même si le prix change ensuite
  const loin = { ...base, prix: '12', date: '2027-02-20', avant: [...abo.avant, { jusqua: '2026-12-28', prix: '10', rythme: 'Par mois', date: '2027-02-20' }] };
  assert.deepEqual(jours(charger('2026-12-28'), loin, '2026-12-01', '2027-03-31'), ['2026-12-05 10', '2027-02-20 12', '2027-03-20 12']);
});

test('prix prévu : compté à sa date, puis appliqué une seule fois', () => {
  const abo = { ...base, prochainPrix: { le: '2027-02-01', prix: '20' } };
  const attendu = ['2026-12-05 10', '2027-01-05 10', '2027-02-05 20'];
  assert.deepEqual(jours(charger(), abo, '2026-12-01', '2027-02-28'), attendu);
  const app = charger('2027-02-03');
  const apres = app(`const t = [${JSON.stringify(abo)}]; [appliquerPrixPrevus(t), appliquerPrixPrevus(t), t[0]]`);
  assert.deepEqual(apres.slice(0, 2), [true, false]);
  assert.equal(apres[2].prix, '20');
  assert.deepEqual(jours(app, apres[2], '2026-12-01', '2027-02-28'), attendu);
});

test('essai gratuit : rien avant sa fin', () => {
  const app = charger(), abo = { ...base, date: '2027-01-15', debut: '2026-12-15', essai: '2027-01-15' };
  assert.deepEqual(jours(app, abo, '2026-12-01', '2027-02-28'), ['2027-01-15 10', '2027-02-15 10']);
  assert.equal(app(`iso(prochaine(${JSON.stringify({ ...base, essai: '2027-02-01' })}))`), '2027-02-05');
});

test('partage et monnaie étrangère', () => {
  const app = charger(), abo = { ...base, prix: '20', partage: 4, devise: 'USD' };
  app('reglages.tauxAuto = false');
  assert.equal(app(`cout(${JSON.stringify(abo)})`), 0); // taux inconnu
  app("changerTaux('USD', 0.9)");
  assert.equal(app(`cout(${JSON.stringify(abo)})`), 4.5);
  assert.deepEqual(app('REGLAGES.taux'), {}); // les réglages d'origine ne bougent pas
  assert.equal(app("reglages.devise = 'CHF'; tauxDe('USD')"), 0); // un taux ne vaut que pour sa monnaie principale
});

test('résilié ou en pause : pas de prélèvement', () => {
  const app = charger();
  assert.deepEqual(jours(app, { ...base, statut: 'fini', fin: '2026-11-10' }, '2026-10-01', '2026-12-31'), ['2026-10-05 10', '2026-11-05 10']);
  assert.deepEqual(jours(app, { ...base, pauses: [{ du: '2026-10-10', au: '2026-12-01' }] }, '2026-10-01', '2026-12-31'), ['2026-10-05 10', '2026-12-05 10']);
});

test('rappels : délai propre, essai, engagement, nouveau prix', () => {
  const app = charger();
  app('reglages.resume = false');
  const r = (abo, n = 1) => app(`rappels([${JSON.stringify({ ...base, ...abo })}]).slice(0, ${n}).map(r => [r.id, new Date(r.quand).toLocaleString('sv'), r.titre.replace(/\\s/g, ' '), r.texte.replace(/\\s/g, ' ')])`);
  assert.deepEqual(r({}), [['x', '2027-01-03 09:00:00', 'Test : 10,00 €', 'Prélèvement prévu le 5 janvier.']]);
  assert.equal(r({ rythme: 'Par an', date: '2027-03-01', jours: 30 })[0][1], '2027-01-30 09:00:00');
  assert.equal(r({ date: '2027-01-15', essai: '2027-01-15' })[0][2], "Fin de l'essai gratuit : Test");
  assert.equal(r({ date: '2027-01-20', essai: '2027-01-15' })[0][3], 'Il se termine le 15 janvier.');
  assert.equal(r({ engagement: '2027-01-04' })[0][2], "Fin d'engagement : Test");
  assert.match(r({ prochainPrix: { le: '2027-01-02', prix: '20' } })[0][3], /Nouveau prix \(avant : 10,00 €\)/);
  assert.equal(r({ partage: 2 })[0][2], 'Test : 10,00 €'); // la somme que la banque affichera
  assert.deepEqual(r({ statut: 'fini' }), []);
});

test('sauvegarde : tout est gardé, le reste est refusé', () => {
  const app = charger();
  const complet = { ...base, essai: '2027-01-01', engagement: '2027-06-01', partage: 3, devise: 'USD', jours: 0, prochainPrix: { le: '2027-02-01', prix: '12.50' },
    lien: 'https://exemple.fr/resilier', compte: 'moi', notes: 'a\nb', depuis: '2026-09-01', avant: [{ jusqua: '2026-11-01', prix: '8', rythme: 'Tous les 3 mois', date: '2026-10-05', partage: 2 }] };
  const lu = app(`verifierAbo(${JSON.stringify(complet)}, 0)`);
  for (const cle in complet) if (cle !== 'id') assert.deepEqual(lu[cle], complet[cle], cle);
  assert.equal(app(`verifierAbo(${JSON.stringify({ ...base, lien: 'javascript:alert(1)', partage: -1, devise: 'XXX' })}, 0)`).lien, undefined);
  assert.throws(() => app(`verifierAbo(${JSON.stringify({ ...base, rythme: 'Jamais' })}, 0)`));
  assert.equal(app("lireLien('netflix.com/cancel')"), 'https://netflix.com/cancel');
});

test('les réglages enregistrés sont tous relus au démarrage', () => {
  const choisis = { version: 3, pays: 'ch', budgetVu: 'depasse', theme: 'clair', accent: 'rose', demarrage: 'analyse', total: 'an', tri: 'nom', finis: false, masquer: true, devise: 'CHF', budget: 80, taux: { 'USD>EUR': .9 }, rythme: 'Par an', rappelNouveau: false,
    rappels: false, jours: 7, heure: 18, prixRappel: false, suivrePrix: false, prixAuto: false, tauxAuto: false, sauvegardeLe: '2026-11-02', sauvegardeRappel: '2027-01-02', glisseVu: true, vibrations: false, saisons: false, fetes: false, chasses: { 'noel-2026': ['accueil', 'analyse'] }, compagnon: false, placeAbonaute: { x: 40, y: 300 }, objectif: 120, question: '2026-12-01', bilanVu: 2026, filantes: 4, rares: 1, trophees: { premiere: '2026-12-01' }, majAuto: false,
    prenom: 'Léo', tenue: 'cape', combinaison: 'retro', fille: true, conseils: false, langue: 'en', budgets: { Maison: 40 }, famille: ['Tom'], resume: false, defi: { mois: '2026-12', id: 'x', etat: 'accepte' }, voulus: ['video3'] };
  const app = charger('2026-12-27', { reglages: JSON.stringify(choisis) });
  assert.deepEqual(app('reglages'), choisis);
  assert.deepEqual(app('Object.keys(REGLAGES).sort()'), Object.keys(choisis).sort()); // un nouveau réglage doit être ajouté ici
});
