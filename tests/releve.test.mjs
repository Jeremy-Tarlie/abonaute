import { test } from 'node:test';
import assert from 'node:assert/strict';
import { charger } from './charger.mjs';

const csv = lignes => 'Date;Libelle;Montant\n' + lignes.join('\n');
const detecter = (app, texte) => app(`detecter(depensesTableau(lireTableau(${JSON.stringify(texte)}))).map(s => [s.nom, s.prix, s.rythme])`);
const netflix = csv(['05/09/2026;PRLV SEPA NETFLIX;-13,49', '05/10/2026;PRLV SEPA NETFLIX;-13,49', '05/11/2026;PRLV SEPA NETFLIX;-14,99', '07/12/2026;PRLV SEPA NETFLIX;-14,99']);
const importer = (app, abos, texte) => app(`abos = ${JSON.stringify(abos)}; releve = {}; analyserReleve(depensesTableau(lireTableau(${JSON.stringify(texte)})));
  [releve.trouves.map(s => ({ deja: s.deja, maj: !!s.maj, coche: s.coche })), (ajouterReleve(), abos)]`);
const abo = { id: 'n', nom: 'Netflix', prix: '13.49', rythme: 'Par mois', date: '2026-09-05', debut: '2026-09-05', statut: '' };

test('détecte les rythmes', () => {
  const app = charger();
  assert.deepEqual(detecter(app, netflix), [['Netflix', '14.99', 'Par mois']]);
  assert.deepEqual(detecter(app, csv(['05/03/2026;PRLV SEPA MACIF;-90,00', '05/06/2026;PRLV SEPA MACIF;-90,00', '07/09/2026;PRLV SEPA MACIF;-90,00', '05/12/2026;PRLV SEPA MACIF;-90,00'])).map(x => x[2]), ['Tous les 3 mois']);
  assert.deepEqual(detecter(app, csv(['03/12/2025;PRLV SEPA CLUB TENNIS;-90,00', '03/12/2026;PRLV SEPA CLUB TENNIS;-90,00'])).map(x => x[2]), ['Par an']);
  assert.deepEqual(detecter(app, csv(['01/12/2026;CB BOULANGERIE;-4,10', '03/12/2026;CB BOULANGERIE;-9,80', '11/12/2026;CB BOULANGERIE;-2,30'])), []);
});

test('lit un fichier OFX', () => {
  const operation = d => `<STMTTRN><DTPOSTED>${d}<TRNAMT>-9.99<NAME>SPOTIFY</STMTTRN>`;
  assert.deepEqual(charger()(`detecter(depensesOfx(${JSON.stringify(['20261002', '20261102', '20261202'].map(operation).join('\n'))})).map(s => s.nom)`), ['Spotify']);
});

test('un nouveau prix met à jour sans doublon et garde les anciens paiements', () => {
  const app = charger(), [trouves, abos] = importer(app, [abo], netflix);
  assert.deepEqual(trouves, [{ deja: false, maj: true, coche: true }]);
  assert.equal(abos.length, 1);
  assert.equal(abos[0].prix, '14.99');
  assert.deepEqual(app("prelevements(abos[0], lire('2026-09-01'), lire('2026-12-31')).map(p => p.prix)"), [13.49, 13.49, 14.99, 14.99]);
});

test('même prix, ou prix modifié depuis le relevé : rien à faire', () => {
  assert.equal(importer(charger(), [{ ...abo, prix: '14.99' }], netflix)[0][0].deja, true);
  const corrige = { ...abo, prix: '17.99', avant: [{ jusqua: '2026-12-20', prix: '14.99', rythme: 'Par mois', date: '2026-09-05' }] };
  assert.equal(importer(charger(), [corrige], netflix)[0][0].deja, true);
});

test('un jour de prélèvement déplacé ne cache pas un nouveau prix', () => {
  const deplace = { ...abo, date: '2027-01-10', avant: [{ jusqua: '2026-12-27', prix: '13.49', rythme: 'Par mois', date: '2026-09-05' }] };
  const [trouves, abos] = importer(charger(), [deplace], netflix);
  assert.equal(trouves[0].maj, true);
  assert.deepEqual(abos.map(a => a.prix), ['14.99']);
});
