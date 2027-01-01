// L'appli lit les prix sur les pages officielles : extraits réels des pages du 1er janvier 2027.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { charger } from './charger.mjs';

const lire = (app, cle, page) => app(`lirePage(regles.pages.find(p => p.cle === '${cle}').url, ${JSON.stringify(page)})`);
const NETFLIX = prix => `<script>var x = "Standard : 1,00 €"</script><p>Prix (euros)</p><ul><li><b>Standard avec pub</b>&nbsp;: 7,99&nbsp;€ par mois</li><li>Standard : ${prix}&#160;€ par mois<br>Ajoutez 1 abonné supplémentaire pour 5,99 €</li><li>Premium : 21,99 €</li></ul>`;

test('lit le bon prix dans chaque page', () => {
  const app = charger('2027-01-02');
  assert.deepEqual(lire(app, 'fr/netflix', NETFLIX('14,99')), { 'fr/netflix/pub': 7.99, 'fr/netflix/standard': 14.99, 'fr/netflix/premium': 21.99 });
  assert.deepEqual(lire(app, 'us/netflix', 'Standard with ads : $8.99 / month Standard : $19.99 / month Premium : $26.99 / month'), { 'us/netflix/pub': 8.99, 'us/netflix/standard': 19.99, 'us/netflix/premium': 26.99 });
  assert.equal(lire(app, 'ch/spotify', 'Premium Personnel 1 mois pour 0 CHF 15.95 CHF/mois')['ch/spotify/personnel'], 15.95); // pas le prix de l'essai
  assert.equal(lire(app, 'be/disney', 'Premium À partir de 11,99 €/mois Économisez 25 % pendant 6 mois, puis payez 15,99 €/mois')['be/disney/premium'], 15.99); // ni celui de la promo
  assert.equal(lire(app, 'fr/playstation', '{"skuId":"X-PLUS2T01M0000000-E004","basePrice":"€15,99"}')['fr/playstation/extra'], 15.99);
  const icloud = lire(app, 'fr/icloud', 'Suisse&sup3; (CHF)</p><p>1 CHF</p> <p>3 CHF</p> <p>10 CHF</p> Pays de la zone euro&sup3; (Euro) 0,99 € 2,99 € 9,99 € 29,99 €');
  assert.equal(icloud['fr/icloud/2000'], 9.99);
  assert.equal(icloud['ch/icloud/200'], 3);
});

test('page changée, autre monnaie ou prix absurde : rien', () => {
  const app = charger('2027-01-02');
  assert.deepEqual(lire(app, 'fr/netflix', 'Standard : 14,99 $ Premium : contactez-nous au 21,99 €'), {});
  assert.deepEqual(lire(app, 'fr/netflix', ''), {});
  app("noterLectures({ 'fr/netflix/standard': 149.9, 'fr/inconnu/x': 5 })");
  assert.deepEqual(app('lectures'), {});
});

test('un prix compte après deux jours, et une erreur d\'un jour ne change rien', () => {
  const app = charger('2027-01-10'), cle = 'fr/netflix/standard', prixVu = () => app("prixDe('fr')['netflix/standard'].prix");
  app(`noterLectures({ '${cle}': 16.99 }, '2027-01-08')`);
  assert.equal(prixVu(), 14.99);
  app(`noterLectures({ '${cle}': 16.99 }, '2027-01-08')`); // deux fois le même jour ne suffit pas
  assert.equal(prixVu(), 14.99);
  app(`noterLectures({ '${cle}': 16.99 }, '2027-01-09')`);
  assert.equal(prixVu(), 16.99);
  app(`abos = [{ id: 'n', nom: 'Netflix', prix: '14.99', rythme: 'Par mois', icone: 'video', date: '2026-12-15', debut: '2026-06-15', statut: '', tarif: { cle: 'netflix/standard', prix: '14.99' } }]; appliquerNouveauxPrix(abos)`);
  assert.equal(app('abos[0].prix'), '16.99');
  app(`noterLectures({ '${cle}': 9.99 }, '2027-01-10')`); // nouvelle lecture, pas encore confirmée
  assert.equal(prixVu(), 14.99);
  assert.equal(app(`prixSuivis(abos)[0].page.cle`), cle);
});

test('lecture trop ancienne : la liste reprend', () => {
  const app = charger('2027-03-01');
  app("noterLectures({ 'fr/netflix/standard': 16.99 }, '2027-01-08'); noterLectures({ 'fr/netflix/standard': 16.99 }, '2027-01-09')");
  assert.equal(app("prixDe('fr')['netflix/standard'].prix"), 14.99);
});

test('lectures faites par Android appli fermée', () => {
  const app = charger('2027-01-10');
  app("noterLectures({ 'fr/netflix/standard': 16.99 }, '2027-01-09'); joindreLectures({ 'fr/netflix/standard': { prix: 16.99, depuis: '2027-01-07', vu: '2027-01-08' }, 'fr/netflix/pub': { prix: 8.99, depuis: '2027-01-08', vu: '2027-01-09' } })");
  assert.deepEqual(app("lectures['fr/netflix/standard']"), { prix: 16.99, depuis: '2027-01-07', vu: '2027-01-09' });
  assert.equal(app("prixDe('fr')['netflix/pub'].prix"), 8.99);
});

test('pages.js : lisible par les applis, et chaque formule existe dans prix.js', () => {
  const app = charger();
  assert.ok(app('!!lireRegles(JSON.stringify(PAGES))'));
  assert.equal(app('lireRegles(JSON.stringify({ ...PAGES, pages: [{ ...PAGES.pages[0], url: "http://x.fr/" }] }))'), null);
  assert.deepEqual(app("PAGES.pages.flatMap(p => Object.keys(p.prix).map(f => p.cle + '/' + f)).filter(c => !listeDe(c.slice(0, 2))[c.slice(3)])"), []);
});
