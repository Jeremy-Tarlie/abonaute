// Abonnements et réglages : lecture, vérification et enregistrement sur l'appareil.

// Le « pont » window.Android est fourni par l'appli Android, iPhone ou ordinateur, chacune avec ses fonctions.
// Le site n'en a pas : le navigateur ne sait pas prévenir quand la page est fermée.
const peut = fonction => !!window.Android && typeof Android[fonction] === 'function';
const SYSTEME = peut('systeme') ? Android.systeme() : 'Android';
const rappelsPossibles = peut('planifier');

const CLE = 'abos';
const RYTHMES = [['Par semaine', 'Semaine'], ['Toutes les 4 semaines', '4 sem.'], ['Par mois', 'Mois'], ['Tous les 3 mois', '3 mois'], ['Tous les 6 mois', '6 mois'], ['Par an', 'Année'], ['Tous les 2 ans', '2 ans']];
// Déclarée avant la lecture des réglages, plus bas : elle sert dès le démarrage
// Une vraie date, entre 1950 et 2149 : une année mal tapée (« 0026 ») ferait calculer des siècles de prélèvements
const estDate = d => typeof d === 'string' && /^(19[5-9]|20\d|21[0-4])\d-\d\d-\d\d$/.test(d) && !isNaN(lire(d)) && iso(lire(d)) === d;
// Délais de rappel, en jours
const DELAIS = [[0, 'Le jour même'], [1, 'La veille'], [2, '2 jours avant'], [7, '1 semaine avant'], [14, '2 semaines avant'], [30, '1 mois avant'], [60, '2 mois avant'], [90, '3 mois avant']];
// Pays dont prix.js donne les prix, et leur monnaie
const PAYS = { fr: ['France', 'EUR'], be: ['Belgique', 'EUR'], ch: ['Suisse', 'CHF'], ca: ['Canada', 'CAD'], gb: ['Royaume-Uni', 'GBP'], us: ['États-Unis', 'USD'] };
const DEVISES = [['EUR', 'Euro (€)'], ['CHF', 'Franc suisse (CHF)'], ['CAD', 'Dollar canadien ($)'], ['USD', 'Dollar américain ($)'], ['GBP', 'Livre sterling (£)'], ['MAD', 'Dirham marocain'], ['DZD', 'Dinar algérien'], ['TND', 'Dinar tunisien'], ['XOF', 'Franc CFA (Ouest)'], ['XAF', 'Franc CFA (Centre)']];
// Pour chaque thème : couleur de l'étoile et des boutons, couleur du texte posé dessus, puis couleur des liens si elle diffère
const ACCENTS = {
  jaune: { sombre: ['#ffd25e', '#101433'], clair: ['#f0b11d', '#101433', '#8a5a00'] },
  bleu: { sombre: ['#9db7ff', '#14224d'], clair: ['#3557c4', '#ffffff'] },
  violet: { sombre: ['#c9b0ff', '#2a1650'], clair: ['#6b46c1', '#ffffff'] },
  rose: { sombre: ['#ffafcf', '#4d1230'], clair: ['#b8326b', '#ffffff'] },
  orange: { sombre: ['#ffc08a', '#4a2505'], clair: ['#a84e0c', '#ffffff'] },
  vert: { sombre: ['#8fdcae', '#0b3320'], clair: ['#1d7a4c', '#ffffff'] },
  turquoise: { sombre: ['#86dbe0', '#08363a'], clair: ['#0d747b', '#ffffff'] }
};

// --- Données -----------------------------------------------------------

let abos = [];
try { abos = JSON.parse(localStorage.getItem(CLE)) || []; } catch (e) {}
// Données abîmées : on garde ce qui est lisible plutôt que de ne plus s'ouvrir
abos = Array.isArray(abos) ? abos.filter(a => a && typeof a === 'object' && typeof a.nom === 'string') : [];
// Date impossible acceptée par les anciennes versions (« 0026-01-05 ») : elle est à redonner, le reste est gardé
const dateFausse = d => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d) && !isNaN(lire(d)) && !estDate(d);
abos.forEach(a => ['date', 'depuis', 'debut', 'fin', 'essai', 'engagement'].forEach(cle => { if (dateFausse(a[cle])) a[cle] = ''; }));
try { reglages = lireReglages(JSON.parse(localStorage.getItem('reglages'))); } catch (e) {}
choisirLangue(reglages.langue);
chargerDictionnaire();

// Ne garde que des réglages connus ; les autres reprennent leur valeur actuelle
function lireReglages(r) {
  // Avant la version 3, le bleu était la couleur d'origine : il devient le jaune du nouveau design
  if (r && r.version !== REGLAGES.version && r.accent === 'bleu') r = Object.assign({}, r, { accent: 'jaune' });
  const parmi = (...valeurs) => v => valeurs.includes(v);
  const ouiNon = parmi(true, false);
  const valides = {
    theme: parmi('sombre', 'clair', 'auto'), accent: parmi(...Object.keys(ACCENTS)), demarrage: parmi('accueil', 'calendrier', 'analyse', 'espace'),
    total: parmi('mois', 'an'), tri: parmi('date', 'prix', 'nom'), finis: ouiNon, masquer: ouiNon,
    devise: parmi(...DEVISES.map(d => d[0])), budget: v => Number.isFinite(v) && v >= 0 && v < 1e7,
    rythme: parmi(...RYTHMES.map(x => x[0])), rappelNouveau: ouiNon,
    taux: t => t && typeof t === 'object' && Object.entries(t).every(([cle, n]) => /^[A-Z]{3}>[A-Z]{3}$/.test(cle) && Number.isFinite(n) && n > 0),
    pays: parmi('auto', ...Object.keys(PAYS)), budgetVu: parmi('', 'tenu', 'depasse'),
    suivrePrix: ouiNon, prixAuto: ouiNon, tauxAuto: ouiNon, sauvegardeLe: v => v === '' || estDate(v), sauvegardeRappel: v => v === '' || estDate(v), glisseVu: ouiNon, vibrations: ouiNon, saisons: ouiNon, fetes: ouiNon, chasses: c => c && typeof c === 'object' && !Array.isArray(c) && Object.values(c).every(L => Array.isArray(L) && L.every(x => typeof x === 'string')), compagnon: ouiNon, placeAbonaute: v => v === null || (!!v && Number.isFinite(v.x) && Number.isFinite(v.y)), conseils: ouiNon, resume: ouiNon,
    prenom: v => typeof v === 'string' && v.length <= 15, tenue: v => typeof v === 'string' && /^[a-z]{0,12}$/.test(v), combinaison: parmi(...COMBINAISONS.map(c => c[0])), fille: ouiNon, langue: parmi('auto', ...Object.keys(LANGUES)),
    budgets: t => t && typeof t === 'object' && !Array.isArray(t) && Object.entries(t).every(([g, n]) => Object.keys(GROUPES).includes(g) && Number.isFinite(n) && n > 0 && n < 1e7),
    famille: t => Array.isArray(t) && t.length <= 9 && t.every(n => typeof n === 'string' && n.trim() && n.length <= 30),
    defi: t => t && typeof t === 'object' && !Array.isArray(t) && (!t.mois || (/^\d{4}-\d\d$/.test(t.mois) && typeof t.id === 'string' && ['', 'accepte', 'passe'].includes(t.etat))),
    voulus: t => Array.isArray(t) && t.length <= 50 && t.every(c => typeof c === 'string' && /^[a-z]+\d+$/.test(c)), objectif: v => Number.isFinite(v) && v >= 0 && v < 1e7, question: v => v === '' || estDate(v),
    filantes: v => Number.isInteger(v) && v >= 0, rares: v => Number.isInteger(v) && v >= 0,
    bilanVu: v => Number.isInteger(v) && v >= 0,
    trophees: t => t && typeof t === 'object' && !Array.isArray(t) && Object.values(t).every(estDate),
    majAuto: ouiNon, rappels: ouiNon, jours: parmi(...DELAIS.map(d => d[0])), heure: v => Number.isInteger(v) && v >= 0 && v < 24, prixRappel: ouiNon
  };
  const bons = Object.assign({}, reglages);
  for (const cle in valides) if (r && valides[cle](r[cle])) bons[cle] = r[cle];
  return bons;
}
function enregistrerReglages() {
  localStorage.setItem('reglages', JSON.stringify(reglages));
  appliquerTheme();
  planifier();
  if (peut('majAuto')) Android.majAuto(reglages.majAuto);
  sauvegarderBientot();
}
// « auto » suit l'appareil. Sur Android, c'est l'appli qui le sait ; ailleurs, la page.
const nuitSysteme = matchMedia('(prefers-color-scheme: dark)');
function themeActuel() {
  if (reglages.theme !== 'auto') return reglages.theme;
  return (peut('modeNuit') ? Android.modeNuit() : nuitSysteme.matches) ? 'sombre' : 'clair';
}
function appliquerTheme() {
  const page = document.documentElement, theme = themeActuel();
  const [fond, texte, lien] = ACCENTS[reglages.accent][theme];
  page.setAttribute('data-theme', theme);
  page.style.setProperty('--accent', fond);
  page.style.setProperty('--sur-accent', texte);
  page.style.setProperty('--lien', lien || fond);
  if (peut('apparence')) Android.apparence(theme === 'clair');
}

function enregistrer() {
  localStorage.setItem(CLE, JSON.stringify(abos));
  planifier();
  sauvegarderBientot();
}
// Un faux rappel, quelques secondes plus tard : il suit exactement le même chemin qu'un vrai
let rappelEssaye = null;
function essayerRappel() {
  const abo = actifs()[0];
  if (!abo) return message('Essayer un rappel', "Ajoute d'abord un abonnement.", 'OK');
  rappelEssaye = { id: abo.id, quand: Date.now() + 10000, jusqua: Date.now() + 3 * 86400000, titre: 'Essai : tes rappels marchent', texte: `Un vrai rappel de ${abo.nom} arrivera comme celui-ci.` };
  planifier();
  message('Rappel en route', "Quitte l'appli ou éteins ton écran : la notification arrive dans 10 à 60 secondes. Si rien ne vient, regarde les réglages de notification et de batterie de ton appareil.", 'OK', null, 'rappel');
}
function planifier() {
  if (rappelsPossibles) Android.planifier(JSON.stringify(rappels(abos).concat(rappelEssaye && rappelEssaye.quand > Date.now() ? rappelEssaye : []).map(r => ({ ...r, titre: T(r.titre), texte: T(r.texte) }))));
  if (peut('suivrePrix')) Android.suivrePrix(JSON.stringify(prixSuivis(abos)));
  if (peut('widget')) Android.widget(JSON.stringify(pourWidget()));
}
// Le widget choisit lui-même les prochains prélèvements, même si l'appli n'est pas ouverte pendant des mois
function pourWidget() {
  const liste = actifs(), parAn = reglages.total === 'an', total = somme(liste);
  const venir = liste.flatMap(a => prelevements(a, aujourdhui(), plusMois(aujourdhui(), 13))).sort((x, y) => x.d - y.d);
  const premiere = morceaux()[0]; // la constellation principale de l'accueil
  const reste = reglages.budget - total;
  return {
    total: montant(total * (parAn ? 12 : 1)), sous: T(!liste.length ? 'Touche pour ajouter' : `${parAn ? 'par an' : 'par mois'}, ${compter(liste.length, 'abonnement')}`),
    // reste : ce qui sera encore prélevé ce mois-là à partir de ce prélèvement. Le widget l'affiche sans rien calculer.
    prochains: venir.slice(0, 150).map((p, i) => ({ id: p.abo.id, jour: iso(p.d), nom: p.abo.nom, prix: montantDe(p.version), couleur: vive(p.abo), resilier: p.abo.statut === 'resilier',
      reste: i < 60 ? T(`encore ${montant(venir.slice(i).filter(x => moisDe(x.d) === moisDe(p.d)).reduce((s, x) => s + x.prix, 0))} ce mois-ci`) : '' })),
    langue: LANGUE, conseil: conseilWidget(),
    ciel: premiere && { nom: T(premiere.nom), points: CONSTELLATIONS[premiere.n][1], traits: CONSTELLATIONS[premiere.n][2],
      etoiles: premiere.abos.map(a => ({ id: a.id, couleur: vive(a), rayon: Math.min(10, 3 + Math.sqrt(Math.max(0, parMois(a))) * .8) })) },
    budget: reglages.budget > 0 ? { part: total / reglages.budget, texte: T(reste < -.004 ? `Dépassé de ${montant(-reste)}` : `Reste ${montant(Math.max(0, reste))} sur ${montant(reglages.budget)}`), court: T(reste < -.004 ? `Dépassé de ${montant(-reste)}` : `Reste ${montant(Math.max(0, reste))}`) } : null,
    theme: reglages.theme, accents: { sombre: ACCENTS[reglages.accent].sombre[0], clair: ACCENTS[reglages.accent].clair[0] }
  };
}
// Un conseil qui reste vrai même si l'appli n'est pas rouverte : rien qui dépende du jour
function conseilWidget() {
  if (!reglages.conseils) return '';
  const aResilier = actifs().find(a => a.statut === 'resilier');
  return T(aResilier ? `Pense à résilier ${aResilier.nom}` : conseils(abos).find(t => /^(Trop|Tu as)/.test(t)) || '');
}
const actifs = () => abos.filter(a => a.statut !== 'fini');
const parDate = (a, b) => (prochaine(a) || 9e15) - (prochaine(b) || 9e15);
const TRIS = { date: parDate, prix: (a, b) => parMois(b) - parMois(a), nom: (a, b) => a.nom.localeCompare(b.nom, LANGUE) };
const montant = (n, devise) => reglages.masquer ? '••••' : enDevise(n, devise);
const montantDe = abo => montant(maPart(abo), deviseDe(abo)); // ma part, dans la monnaie de l'abonnement
// Monnaies utilisées dont le taux manque : leurs abonnements ne sont pas comptés
const tauxManquants = () => [...new Set(actifs().map(deviseDe))].filter(d => !tauxDe(d));
function changerTaux(devise, valeur) {
  reglages.taux = { ...reglages.taux, [cleTaux(devise)]: valeur };
}
// « 1 USD = 0,949 € » : assez de chiffres pour les petites monnaies comme pour les grandes
const clairTaux = devise => `1 ${devise} = ${tauxDe(devise).toLocaleString(LOCALE, { maximumSignificantDigits: 4 })} ${reglages.devise}`;
const lireTaux = s => { const n = Number(s.replace(/\s/g, '').replace(',', '.')); return n > 0 && Number.isFinite(n) ? n : 0; };
const ecrire = n => LANGUE === 'en' ? String(n) : String(n).replace('.', ',');
const lirePrix = s => s.replace(/[\s€$£]/g, '').replace(',', '.');
// Adresse web complète, ou '' si ce n'en est pas une
function lireLien(texte) {
  const t = String(texte || '').trim();
  if (!t) return '';
  try {
    const lien = new URL(/^[a-z][a-z0-9+.-]*:/i.test(t) ? t : 'https://' + t);
    return /^https?:$/.test(lien.protocol) && lien.hostname.includes('.') ? lien.href : '';
  } catch (e) { return ''; }
}
const estPrix = s => /^\d{1,10}(\.\d{1,2})?$/.test(s);

// Vérifie un abonnement venu d'un fichier ; refuse le fichier s'il est abîmé
function verifierAbo(a, i) {
  const date = dateFausse(a.date) ? '' : a.date || '';
  const estRythme = r => RYTHMES.some(x => x[0] === r);
  const estPartage = n => Number.isInteger(n) && n > 1 && n <= 20;
  const estDevise = d => DEVISES.some(x => x[0] === d);
  if (typeof a.nom !== 'string' || !a.nom.trim() || !estPrix(String(a.prix)) || !estRythme(a.rythme) || (date && !estDate(date))) throw new Error('abonnement invalide');
  const plus = {}; // facultatif, ou absent des anciennes sauvegardes
  for (const cle of ['depuis', 'debut', 'fin', 'essai', 'engagement']) if (estDate(a[cle])) plus[cle] = a[cle];
  if (Array.isArray(a.pauses)) plus.pauses = a.pauses.filter(p => p && estDate(p.du) && estDate(p.au)).map(p => ({ du: p.du, au: p.au }));
  const variantes = v => ({ ...(estPartage(v.partage) && { partage: v.partage }), ...(estDevise(v.devise) && { devise: v.devise }) });
  if (Array.isArray(a.avant)) plus.avant = a.avant.filter(v => v && estDate(v.jusqua) && estDate(v.date) && estPrix(String(v.prix)) && estRythme(v.rythme))
    .map(v => ({ jusqua: v.jusqua, prix: String(v.prix), rythme: v.rythme, date: v.date, ...variantes(v) })).sort((x, y) => x.jusqua < y.jusqua ? -1 : 1);
  Object.assign(plus, variantes(a));
  const p = a.prochainPrix;
  if (p && estDate(p.le) && estPrix(String(p.prix))) plus.prochainPrix = { le: p.le, prix: String(p.prix) };
  if (a.tarif && /^[a-z0-9]+\/[a-z0-9]+$/.test(a.tarif.cle) && estPrix(String(a.tarif.prix))) plus.tarif = { cle: a.tarif.cle, prix: String(a.tarif.prix), ...(a.tarif.pays !== 'fr' && Object.keys(PAYS).includes(a.tarif.pays) && { pays: a.tarif.pays }),
    ...(a.tarif.maj && estPrix(String(a.tarif.maj.avant)) && estDate(a.tarif.maj.le) && { maj: { avant: String(a.tarif.maj.avant), le: a.tarif.maj.le } }) };
  if (estDate(a.utilise)) plus.utilise = a.utilise;
  if (Array.isArray(a.usages)) plus.usages = a.usages.filter(estDate).slice(-400);
  if (estPrix(String(a.annuel || ''))) plus.annuel = String(a.annuel);
  if (estDate(a.engagementVu)) plus.engagementVu = a.engagementVu;
  if (typeof a.payeur === 'string' && a.payeur.trim()) plus.payeur = a.payeur.trim().slice(0, 30);
  if (Array.isArray(a.amis)) plus.amis = a.amis.filter(x => x && typeof x.nom === 'string' && x.nom.trim() && estDate(x.depuis)).slice(0, 19).map(x => ({ nom: x.nom.trim().slice(0, 30), depuis: x.depuis }));
  if (DELAIS.some(d => d[0] === a.jours)) plus.jours = a.jours;
  if (lireLien(a.lien)) plus.lien = lireLien(a.lien);
  if (typeof a.compte === 'string' && a.compte.trim()) plus.compte = a.compte.trim().slice(0, 80);
  if (typeof a.notes === 'string' && a.notes.trim()) plus.notes = a.notes.trim().slice(0, 500);
  return {
    ...plus, id: Date.now().toString(36) + '-' + i, nom: a.nom.trim().slice(0, 40), prix: String(a.prix), rythme: a.rythme, date,
    statut: ['resilier', 'fini'].includes(a.statut) ? a.statut : '', rappel: a.rappel !== false,
    icone: icone(a), couleur: estCouleur(a.couleur) ? a.couleur : '', lettres: typeof a.lettres === 'string' ? a.lettres.slice(0, 3) : ''
  };
}
