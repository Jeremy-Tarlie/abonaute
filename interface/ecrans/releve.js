// Import d'un relevé bancaire : lecture du fichier (CSV ou OFX), détection des abonnements, puis écran de choix.
// Aucune banque n'est codée en dur : les colonnes sont reconnues par leur titre et leur contenu.

// Services connus : [ce qu'on cherche dans le libellé, nom affiché, logo]
const SERVICES = [
  [/NETFLIX/, 'Netflix', 'video'], [/SPOTIFY/, 'Spotify', 'musique'], [/DEEZER/, 'Deezer', 'musique'],
  [/DISNEY ?(PLUS|\+)/, 'Disney+', 'clapperboard'], [/PRIME VIDEO/, 'Prime Video', 'clapperboard'],
  [/(AMAZON|AMZN) ?PRIME/, 'Amazon Prime', 'package'], [/AUDIBLE/, 'Audible', 'headphones'],
  [/YOUTUBE/, 'YouTube Premium', 'video'], [/GOOGLE ?(ONE|STORAGE)/, 'Google One', 'photo'],
  [/CANAL ?(PLUS|\+)/, 'Canal+', 'tv'], [/MOLOTOV/, 'Molotov', 'tv'], [/CRUNCHYROLL/, 'Crunchyroll', 'tv'],
  [/PARAMOUNT/, 'Paramount+', 'clapperboard'], [/(HBO|\bMAX\.COM)/, 'HBO Max', 'clapperboard'], [/DAZN/, 'DAZN', 'volleyball'],
  [/APPLE\.COM|ITUNES/, 'Apple', 'photo'], [/PLAYSTATION/, 'PlayStation', 'jeux'], [/NINTENDO/, 'Nintendo', 'jeux'], [/XBOX/, 'Xbox', 'jeux'],
  [/OPENAI|CHATGPT/, 'ChatGPT', 'bot'], [/ANTHROPIC|CLAUDE\.AI/, 'Claude', 'bot'], [/ADOBE/, 'Adobe', 'pen-tool'], [/CANVA\b/, 'Canva', 'pen-tool'],
  [/DROPBOX/, 'Dropbox', 'cloud'], [/NORDVPN/, 'NordVPN', 'shield'], [/GITHUB/, 'GitHub', 'code'], [/\bOVH/, 'OVH', 'web'],
  [/DUOLINGO/, 'Duolingo', 'languages'], [/LINKEDIN/, 'LinkedIn', 'briefcase'], [/DISCORD/, 'Discord', 'message-circle'],
  [/FREE ?MOBILE/, 'Free Mobile', 'telephone'], [/FREE (TELECOM|HAUT ?DEBIT)|FREEBOX/, 'Free', 'router'], [/\bSOSH\b/, 'Sosh', 'telephone'],
  [/\bORANGE (SA|FRANCE|MOBILE|INTERNET)\b|^ORANGE$/, 'Orange', 'telephone'], [/RED BY SFR/, 'RED by SFR', 'telephone'], [/\bSFR\b/, 'SFR', 'telephone'],
  [/B ?(AND|&) ?YOU/, 'B&You', 'telephone'], [/BOUYGUES TEL/, 'Bouygues Telecom', 'telephone'],
  [/BASIC[ -]?FIT/, 'Basic-Fit', 'sport'], [/FITNESS ?PARK/, 'Fitness Park', 'sport'], [/ORANGE BLEUE/, "L'Orange Bleue", 'sport'], [/KEEP ?COOL/, 'Keepcool', 'sport'],
  [/\bEDF\b/, 'EDF', 'lightbulb'], [/\bENGIE\b/, 'Engie', 'flame'], [/TOTAL ?ENERGIES (ELEC|GAZ)/, 'TotalEnergies', 'plug'],
  [/NAVIGO/, 'Navigo', 'train-front'], [/DELIVEROO PLUS/, 'Deliveroo Plus', 'utensils'], [/UBER ?ONE/, 'Uber One', 'car'],
  [/\bMAIF\b/, 'MAIF', 'umbrella'], [/\bMACIF\b/, 'Macif', 'umbrella'], [/\bMATMUT\b/, 'Matmut', 'umbrella'], [/\bMGEN\b/, 'MGEN', 'stethoscope']
];
// Virements, retraits, crédits et impôts : réguliers, mais pas des abonnements
const PAS_ABO = /^(VIR|VRT|VIREMENT|RETRAIT|RET|CHEQUE|CHQ)\b|\b(VIR SEPA|VIREMENT (EMIS|INSTANTANE|PERMANENT|SEPA|EN VOTRE FAVEUR)|RETRAIT|DISTRIBUTEUR|DGFIP|IMPOTS?|(REMBOURSEMENT|ECHEANCE|ECH) (DE )?PRET)\b/;

const majuscules = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/\s+/g, ' ').trim();

// « PAIEMENT PAR CARTE X1234 SALLE DU PARC 24/12 » → { nom: 'Salle Du Parc', icone: 'autre', connu: false }
function reconnaitre(libelle) {
  const brut = majuscules(String(libelle).slice(0, 300)); // un fichier abîmé peut avoir des libellés sans fin
  const service = SERVICES.find(s => s[0].test(brut));
  if (service) return { nom: service[1], icone: service[2], connu: true };
  let s = brut.replace(/\b\d{1,2}[/.-]\d{1,2}([/.-]\d{2,4})?\b/g, ' ').replace(/\b\d{1,2}[H:]\d{2}\b/g, ' ');
  // Mots de la banque placés avant le nom
  const avantNom = /^[\s:*.,/-]*(PAIEMENTS?|PAYMENT|ACHATS?|CARTE|CB|CARD|PAR|EN|PRLVT?|PRELEVEMENTS?|PRELVT|SEPA|CORE|RECURRENT|EUROPEEN|DIRECT DEBIT|LASTSCHRIFT|FACTURES?|FACT|FACTURETTE|DU|DE|EMIS|SANS CONTACT|INTERNET|WEB|PSC|VISA|MASTERCARD|PAYPAL ?\*|PP ?\*|SUMUP ?\*|GOOGLE ?\*|[X*]*\d[\dX*]*|CB\*+\d+)(?=$|[\s:*.,/-]|(?<=\*))/;
  for (let suite; (suite = s.replace(avantNom, '')) !== s;) s = suite;
  // Références placées après le nom
  s = s.replace(/^[\s:*.,/-]+/, '').replace(/(?<=\S)\s+(ID|ICS|RUM|REF|REFERENCE|MOTIF|MANDAT|MDT|LIB|NUM|NO|N°|ECH|EMETTEUR|CARTE|CB)\b.*$/, '');
  const mots = s.replace(/[^A-Z0-9&+.' -]/g, ' ').split(/[\s-]+/)
    .filter(m => /[A-Z]/.test(m) && !/\d.*\d.*\d/.test(m)).slice(0, 3);
  const nom = mots.map(m => m[0] + m.slice(1).toLowerCase()).join(' ').replace(/\.(com|fr|net)\b/gi, '').replace(/[.' ]+$/, '').slice(0, 40);
  return { nom, icone: 'autre', connu: false };
}

// --- Lecture du fichier --------------------------------------------------

// Découpe un CSV en lignes de cellules ; un libellé entre guillemets peut tenir sur plusieurs lignes
function decouperCsv(texte, sep, guillemets) {
  if (!guillemets) return texte.split(/\r\n|\r|\n/).map(l => l.split(sep).map(c => c.trim()));
  const lignes = [];
  let ligne = [], cellule = '', dedans = false;
  for (let i = 0; i < texte.length; i++) {
    const c = texte[i];
    if (dedans) {
      if (c !== '"') cellule += c;
      else if (texte[i + 1] === '"') { cellule += c; i++; } else dedans = false;
    } else if (c === '"' && !cellule.trim()) { dedans = true; cellule = ''; }
    else if (c === sep) { ligne.push(cellule.trim()); cellule = ''; }
    else if (c === '\n' || c === '\r') {
      ligne.push(cellule.trim());
      lignes.push(ligne);
      ligne = []; cellule = '';
    } else cellule += c;
  }
  if (cellule || ligne.length) lignes.push([...ligne, cellule.trim()]);
  return lignes;
}

// '-1 234,56 €', '1,234.56', '(13.49)' ou '13,49-' → nombre ; sinon null
function lireMontant(cellule) {
  if (cellule.length > 40) return null;
  let s = cellule.replace(/[\s'’€$£]/g, '').replace(/^(EUR|USD|GBP|CHF|CAD)|(EUR|USD|GBP|CHF|CAD)$/i, '').replace(/[−–]/g, '-');
  const negatif = /^-|-$|^\(.*\)$/.test(s);
  s = s.replace(/^[-+(]+|[-+)]+$/g, '');
  if (!/^(\d+|\d{1,3}([.,]\d{3})+|\d*)([.,]\d{1,2})?$/.test(s) || !/\d/.test(s)) return null;
  const decimales = /[.,]\d{1,2}$/.test(s) ? s.match(/\d+$/)[0] : '';
  const entier = (decimales ? s.slice(0, -decimales.length) : s).replace(/[.,]/g, '');
  const n = Number(`${entier || 0}.${decimales || 0}`);
  return negatif ? -n : n;
}

// Morceaux d'une date : [année, a, b], où a et b sont le jour et le mois dans un ordre à trouver
const FORME_DATE = /^(?:(\d{4})[/.-](\d{1,2})[/.-](\d{1,2})|(\d{1,2})[/.-](\d{1,2})[/.-](\d{4}|\d{2})|(20\d\d)(0[1-9]|1[0-2])([0-2]\d|3[01]))(?:[T ].*)?$/;
function morceauxDate(cellule) {
  const m = FORME_DATE.exec(cellule);
  if (!m) return null;
  if (m[1]) return { an: +m[1], mois: +m[2], jour: +m[3] };
  if (m[7]) return { an: +m[7], mois: +m[8], jour: +m[9] };
  return { an: +m[6] + (m[6].length === 2 ? 2000 : 0), a: +m[4], b: +m[5] };
}
function versDate(m, moisDabord) {
  const mois = m.mois || (moisDabord ? m.a : m.b), j = m.jour || (moisDabord ? m.b : m.a);
  const d = new Date(m.an, mois - 1, j);
  return d.getMonth() === mois - 1 && d.getDate() === j && estDate(iso(d)) ? d : null;
}

// Choisit le séparateur qui donne le plus de lignes avec une date et un montant, puis cherche les colonnes
function lireTableau(texte) {
  let meilleur = { note: 0 };
  for (const guillemets of [true, false]) for (const sep of [';', '\t', ',', '|']) {
    const lignes = decouperCsv(texte, sep, guillemets);
    const note = lignes.filter(l => l.length > 2 && l.some(c => morceauxDate(c)) && l.some(c => !morceauxDate(c) && lireMontant(c) !== null)).length;
    if (note > meilleur.note) meilleur = { note, lignes };
  }
  if (!meilleur.note) return null;
  const estDonnee = l => l.length > 2 && l.some(c => morceauxDate(c)) && l.some(c => !morceauxDate(c) && lireMontant(c) !== null);
  const premiere = meilleur.lignes.findIndex(estDonnee);
  const lignes = meilleur.lignes.slice(premiere).filter(estDonnee);
  const titre = meilleur.lignes.slice(0, premiere).reverse().find(l => l.filter(Boolean).length > 2 && !l.some(c => morceauxDate(c) || lireMontant(c) !== null));
  const largeur = lignes.reduce((n, l) => Math.max(n, l.length), 0);
  const colonnes = Array.from({ length: largeur }, (_, i) => {
    const pleines = lignes.map(l => l[i] || '').filter(Boolean);
    const part = test => pleines.length ? pleines.filter(test).length / pleines.length : 0;
    return {
      i, titre: titre && titre[i] || '', cle: majuscules(titre && titre[i] || ''), exemple: pleines[0] || '', remplies: pleines.length,
      date: part(c => morceauxDate(c)) > .8, montant: part(c => !morceauxDate(c) && lireMontant(c) !== null) > .8,
      decimales: part(c => /[.,]\d{1,2}\D*$/.test(c)), negatifs: part(c => lireMontant(c) < 0),
      sens: part(c => /^(D|C|DEBIT|CREDIT|DBIT|CRDT|AF|BIJ)$/.test(majuscules(c))) === 1,
      longueur: pleines.reduce((s, c) => s + c.length, 0) / (pleines.length || 1)
    };
  }).filter(c => c.remplies);
  return { lignes, colonnes, choix: choisirColonnes(colonnes) };
}

function choisirColonnes(colonnes) {
  const dates = colonnes.filter(c => c.date);
  const nombres = colonnes.filter(c => c.montant && !c.date && !/SOLDE|BALANCE|SALDO|\bFEE|FRAIS|COMPTE|ACCOUNT|\bREF|NUMERO|\bID\b/.test(c.cle));
  const textes = colonnes.filter(c => !c.date && !c.montant && !c.sens && !/TYPE|CATEG|COMPTE|ACCOUNT|REFERENCE NUM|DEVISE|CURRENCY|STATE|STATUT|POINTAGE|IBAN|\bBIC\b/.test(c.cle));
  const date = dates.find(c => !/VALEUR|VALUE|VALUTA/.test(c.cle)) || dates[0];
  const montant = nombres.find(c => /DEBIT|RETRAIT|DEPENSE|SORTIE|WITHDRAW|PAID OUT|MONEY OUT/.test(c.cle) && !/CREDIT/.test(c.cle))
    || nombres.find(c => /MONTANT|AMOUNT|BETRAG|IMPORT|BEDRAG|VALOR/.test(c.cle))
    || [...nombres].sort((a, b) => (b.negatifs > 0) - (a.negatifs > 0) || b.decimales - a.decimales)[0];
  // Plusieurs colonnes possibles pour le nom : si la première ne donne rien, on lit la suivante
  const ordre = [/LIBELLE|LABEL|INTITULE/, /DESCRIPTION|PARTNER|PAYEE|MERCHANT|MARCHAND|BENEFIC|EMPFANGER|NAAM|\bNAME|\bNOM\b/, /OPERATION|DETAIL|NATURE|VERWENDUNG|CONCEPTO|DESCRI|COMMUNICATION|MEMO/];
  const rang = c => { const n = ordre.findIndex(r => r.test(c.cle)); return n < 0 ? 9 : n; };
  const noms = [...textes].sort((a, b) => rang(a) - rang(b) || (rang(a) === 9 ? b.longueur - a.longueur : a.i - b.i));
  const sens = colonnes.find(c => c.sens);
  return { date: date ? date.i : -1, montant: montant ? montant.i : -1, noms: noms.map(c => c.i), sens: sens ? sens.i : -1 };
}

// Dépenses du tableau : [{ d, prix, libelle }]
function depensesTableau({ lignes, choix }) {
  const dates = lignes.map(l => morceauxDate(l[choix.date] || ''));
  const moisDabord = dates.some(m => m && m.b > 12) && !dates.some(m => m && m.a > 12);
  const operations = lignes.map((l, i) => {
    const d = dates[i] && versDate(dates[i], moisDabord), n = lireMontant(l[choix.montant] || '');
    const noms = choix.noms.map(k => l[k] || '').filter(Boolean);
    const libelle = noms.find(x => reconnaitre(x).connu) || noms.find(x => reconnaitre(x).nom) || '';
    return { d, n, libelle, tout: noms, sens: choix.sens < 0 ? '' : majuscules(l[choix.sens] || '') };
  });
  return garderDepenses(operations);
}
function garderDepenses(operations) {
  const bonnes = operations.filter(o => o.d && o.n && o.libelle);
  const negatifs = bonnes.filter(o => o.n < 0).length;
  // Relevé sans signe ou presque (colonne Débit, relevé de carte) : les dépenses y sont positives
  const depensePositive = negatifs < bonnes.length * .2;
  return bonnes.filter(o => o.sens ? /^(D|AF)/.test(o.sens) : depensePositive ? o.n > 0 : o.n < 0)
    .filter(o => !o.tout.some(t => PAS_ABO.test(majuscules(t))))
    .map(o => ({ d: o.d, prix: Math.abs(o.n), libelle: o.libelle }));
}

// OFX : format commun à presque toutes les banques, avec ou sans balises fermantes
function depensesOfx(texte) {
  const operations = texte.split(/<STMTTRN>/i).slice(1).map(bloc => {
    const lireBalise = nom => {
      const m = new RegExp(`<${nom}>([^<\\r\\n]*)`, 'i').exec(bloc);
      return m ? m[1].replace(/&amp;/g, '&').trim() : '';
    };
    const m = morceauxDate(lireBalise('DTPOSTED').slice(0, 8));
    const noms = [lireBalise('NAME'), lireBalise('MEMO')].filter(Boolean);
    return { d: m && versDate(m), n: lireMontant(lireBalise('TRNAMT')), tout: noms, sens: '',
      libelle: noms.find(x => reconnaitre(x).connu) || noms.find(x => reconnaitre(x).nom) || '' };
  });
  return garderDepenses(operations.map(o => Object.assign(o, { sens: o.n < 0 ? 'D' : 'C' }))); // en OFX, le signe est toujours juste
}

// --- Détection -----------------------------------------------------------

// [rythme, jours entre deux paiements, décalage accepté (week-ends, jours fériés), nombre minimum de paiements]
const CADENCES = [['Par mois', 30.4375, 4, 3], ['Toutes les 4 semaines', 28, 2, 3], ['Par semaine', 7, 1, 4], ['Tous les 3 mois', 91.3125, 5, 3],
  ['Tous les 6 mois', 182.625, 6, 2], ['Par an', 365.25, 10, 2], ['Tous les 2 ans', 730.5, 10, 2]];

// Cherche le rythme qui colle à une suite de paiements triés par date ; null si aucun
function cadence(paiements, connu) {
  let meilleur = null;
  for (const [rythme, duree, tolerance, minimum] of CADENCES) {
    if (paiements.length < (connu && rythme === 'Par mois' ? 2 : minimum)) continue;
    for (const base of paiements) {
      const abo = { rythme, date: iso(base.d) };
      const rangs = paiements.map(p => Math.round((p.d - base.d) / 864e5 / duree));
      const pas = rangs.slice(1).map((r, i) => r - rangs[i]);
      if (pas.some(p => p < 1 || p > 2) || pas.filter(p => p === 2).length > pas.length / 4) continue;
      const ecarts = paiements.map((p, i) => Math.abs(Math.round((p.d - echeance(abo, rangs[i])) / 864e5)));
      if (Math.max(...ecarts) > tolerance) continue;
      const note = ecarts.reduce((s, e) => s + e, 0) / ecarts.length;
      if (!meilleur || note < meilleur.note) meilleur = { rythme, note, duree, date: abo.date, debut: iso(echeance(abo, rangs[0])) };
    }
  }
  return meilleur;
}

function suite(paiements, qui) {
  const meme = (a, b) => Math.abs(a - b) <= Math.max(.02, a * .01);
  const pas = paiements.slice(1).map((p, i) => [paiements[i].prix, p.prix]);
  // Le prix peut changer de temps en temps ; s'il change à chaque fois, ce sont des achats
  if (pas.some(([a, b]) => Math.max(a, b) > Math.min(a, b) * 1.5)) return null;
  if (!qui.connu && pas.filter(([a, b]) => meme(a, b)).length < pas.length / 2) return null;
  const c = cadence(paiements, qui.connu);
  if (!c) return null;
  const dernier = paiements[paiements.length - 1];
  // Anciens prix, au format de abo.avant
  const avantPrix = [];
  paiements.forEach((p, i) => {
    if (i && p.prix !== paiements[i - 1].prix) avantPrix.push({ jusqua: iso(jour(p.d, -Math.min(5, Math.floor(c.duree / 3)))), prix: paiements[i - 1].prix.toFixed(2), rythme: c.rythme, date: c.date });
  });
  return { nom: qui.nom, icone: qui.icone, prix: dernier.prix.toFixed(2), rythme: c.rythme, date: c.date, debut: c.debut, avant: avantPrix,
    nombre: paiements.length, dernier: dernier.d, duree: c.duree, sur: qui.connu || paiements.length > 2 };
}

// Abonnements encore actifs à la fin du relevé
function detecter(depenses) {
  if (!depenses.length) return [];
  const fin = depenses.reduce((n, o) => Math.max(n, +o.d), 0);
  const parNom = new Map();
  [...depenses].sort((a, b) => a.d - b.d).forEach(o => {
    const qui = reconnaitre(o.libelle), cle = qui.nom.toLowerCase().split(' ').slice(0, 2).join(' ');
    if (!parNom.has(cle)) parNom.set(cle, { qui, liste: [] });
    parNom.get(cle).liste.push(o);
  });
  const trouves = [];
  parNom.forEach(({ qui, liste }) => {
    const entier = suite(liste, qui);
    if (entier) return trouves.push(entier);
    // Plusieurs abonnements ou des achats chez le même marchand : on sépare par prix
    const parPrix = new Map();
    liste.forEach(o => parPrix.set(o.prix, [...(parPrix.get(o.prix) || []), o]));
    parPrix.forEach(l => { const s = suite(l, qui); if (s) trouves.push(s); });
  });
  return trouves.filter(s => (fin - s.dernier) / 864e5 < s.duree * 1.5).sort((a, b) => parMois(b) - parMois(a));
}

// --- Écran ---------------------------------------------------------------

let releve = null; // relevé en cours d'import : { tableau, depenses, trouves, aLaMain }

function choisirReleve() {
  if (peut('choisirReleve')) return Android.choisirReleve();
  const champ = h('input', { type: 'file', accept: '.csv,.ofx,.txt,.tsv,text/csv', onchange: () => champ.files[0] && champ.files[0].arrayBuffer().then(octets => {
    let texte;
    try { texte = new TextDecoder('utf-8', { fatal: true }).decode(octets); } catch (e) { texte = new TextDecoder('windows-1252').decode(octets); }
    importerReleve(texte);
  }) });
  champ.click();
}
// Appelée par Android quand un relevé a été lu
function releveLu() {
  const texte = Android.lireReleve();
  if (!texte) return;
  if (fenetre) fenetre.close();
  if (/^\ufeff?\s*\{/.test(texte)) restaurer(texte); // sauvegarde partagée depuis une autre appli
  else importerReleve(texte);
}

function importerReleve(texte) {
  texte = texte.replace(/^\ufeff/, '');
  if (/^(PK\x03|%PDF|ÐÏ)/.test(texte)) return message('Mauvais format', "Ce fichier est un PDF ou un fichier Excel. Sur le site de ta banque, choisis plutôt le format CSV ou OFX. Rien n'a été modifié.", 'OK');
  const ofx = /<STMTTRN>/i.test(texte), tableau = ofx ? null : lireTableau(texte);
  if (!ofx && !tableau) return message('Relevé illisible', "Je n'ai trouvé aucune opération dans ce fichier. Vérifie que c'est bien un relevé de compte au format CSV ou OFX. Rien n'a été modifié.", 'OK');
  releve = { tableau };
  if (ofx) analyserReleve(depensesOfx(texte));
  else {
    const { date, montant, noms } = tableau.choix;
    if (date < 0 || montant < 0 || !noms.length) releve.aLaMain = true;
    else analyserReleve(depensesTableau(tableau));
  }
  if (vue.nom === 'releve') remplacer('releve'); else ouvrir('releve');
}

function analyserReleve(depenses) {
  const simple = nom => majuscules(reconnaitre(nom).nom).replace(/[^A-Z0-9]/g, '');
  releve.aLaMain = false;
  releve.depenses = depenses;
  const trouves = detecter(depenses);
  releve.trouves = trouves.map(s => {
    const memes = abos.filter(a => simple(a.nom) && simple(a.nom) === simple(s.nom));
    const enCours = memes.filter(a => a.statut !== 'fini');
    const jumeaux = trouves.filter(x => simple(x.nom) === simple(s.nom)).length > 1;
    const seul = enCours.length === 1 && !jumeaux ? enCours[0] : null;
    // Prix en monnaie étrangère, ou déjà modifié après la fin du relevé : c'est l'appli qui a raison
    const ancienne = seul && (seul.avant || []).slice(-1)[0];
    const dernierChangement = ancienne && Number(ancienne.prix) !== prix(seul) ? ancienne.jusqua : '';
    const deja = enCours.some(a => prix(a) === Number(s.prix)) || !!seul && (deviseDe(seul) !== reglages.devise || dernierChangement > iso(s.dernier));
    const maj = deja ? null : seul; // même abonnement, nouveau prix
    // Un vieux relevé peut contenir un ancien prix : on ne coche que s'il est récent
    const recent = (aujourdhui() - s.dernier) / 864e5 < s.duree * 1.5;
    return Object.assign(s, { deja, maj, ressemble: !deja && !maj && memes.length > 0, coche: s.sur && (maj ? recent : !memes.length) });
  });
}

function colonnesALaMain() {
  const { colonnes, choix } = releve.tableau;
  const essai = { date: choix.date, nom: choix.noms.length ? choix.noms[0] : -1, montant: choix.montant };
  const nomColonne = c => `${c.titre || `Colonne ${c.i + 1}`} (${c.exemple.replace(/\s+/g, ' ').slice(0, 24)})`;
  const liste = (texte, cle) => {
    const s = h('select', { onchange: () => { essai[cle] = Number(s.value); } },
      h('option', { value: -1 }, 'À choisir'), colonnes.map(c => h('option', { value: c.i, selected: c.i === essai[cle] && '' }, nomColonne(c))));
    return h('label', { class: 'champ' }, texte, s);
  };
  const erreur = h('p', { class: 'erreur', role: 'alert' });
  return [
    h('div', { class: 'haut' }, rond('fermer', 'Fermer', retour), h('h1', {}, 'Colonnes du relevé')),
    h('form', { novalidate: '', onsubmit: e => {
      e.preventDefault();
      if (essai.date < 0 || essai.nom < 0 || essai.montant < 0) { erreur.textContent = 'Choisis les trois colonnes.'; return; }
      Object.assign(choix, { date: essai.date, montant: essai.montant, noms: [essai.nom] });
      const depenses = depensesTableau(releve.tableau);
      if (!depenses.length) { erreur.textContent = 'Aucune dépense lisible avec ces colonnes.'; return; }
      analyserReleve(depenses);
      remplacer('releve');
    } },
      h('p', { class: 'doux' }, 'Indique où se trouvent ces informations. Un exemple est affiché entre parenthèses.'),
      liste('Date', 'date'), liste('Nom ou libellé', 'nom'), liste('Montant des dépenses (ou débit)', 'montant'),
      h('div', { class: 'bas' }, erreur, h('button', { class: 'gros accent', type: 'submit' }, 'Chercher mes abonnements')))
  ];
}

function ecranReleve() {
  if (!releve) return [h('div', { class: 'haut' }, rond('fermer', 'Fermer', retour), h('h1', {}, 'Relevé'))];
  if (releve.aLaMain) return colonnesALaMain();
  const { depenses, trouves, tableau } = releve;
  const nouveaux = trouves.filter(s => !s.deja), deja = trouves.length - nouveaux.length;
  const dates = depenses.map(o => +o.d), du = new Date(Math.min(...dates)), au = new Date(Math.max(...dates));
  const enClair = d => d.toLocaleDateString(LOCALE, { day: 'numeric', month: 'short', year: 'numeric' });
  const court = depenses.length > 0 && (au - du) / 864e5 < 60;
  const ajouter = h('button', { class: 'gros accent', onclick: ajouterReleve });
  const compterChoix = () => {
    const n = nouveaux.filter(s => s.coche && !s.maj).length, m = nouveaux.filter(s => s.coche && s.maj).length;
    ajouter.disabled = !n && !m;
    ajouter.textContent = n && m ? `Ajouter ${n} et mettre à jour ${m}` : n ? `Ajouter ${compter(n, 'abonnement')}` : m ? `Mettre à jour ${m} prix` : 'Coche au moins un abonnement';
  };
  compterChoix();
  const choixLigne = s => {
    const b = h('button', { class: 'ligne', role: 'checkbox', 'aria-checked': String(s.coche), onclick: () => {
      s.coche = !s.coche;
      b.setAttribute('aria-checked', String(s.coche));
      compterChoix();
    } }, h('i', { class: 'case' }), tuile(s),
      h('span', { class: 'nom' }, s.nom, h('small', {}, s.maj ? `Nouveau prix, au lieu de ${montant(prix(s.maj))}` : s.ressemble ? 'Même nom dans ton ciel, autre prix ou résilié' : `${s.nombre} paiements${s.sur ? '' : ', à vérifier'}`)),
      h('span', { class: 'prix' }, montant(prix(s)), h('small', {}, s.rythme.toLowerCase())));
    return h('li', {}, b);
  };
  return [
    h('div', { class: 'haut' }, rond('fermer', 'Fermer', retour), h('h1', {}, 'Mon relevé')),
    h('p', { class: 'note' }, depenses.length ? `${compter(depenses.length, 'dépense')} du ${enClair(du)} au ${enClair(au)}.` : 'Aucune dépense trouvée.'),
    court && h('p', { class: 'note' }, 'Ce relevé est court : avec au moins 3 mois, je trouverai plus d\'abonnements. Une année entière montre aussi ceux payés par trimestre.'),
    nouveaux.length ? [h('h2', {}, 'Abonnements trouvés'), h('ul', { class: 'traits' }, nouveaux.map(choixLigne))]
      : h('div', { class: 'vide' }, h('h2', {}, 'Rien de nouveau'), h('p', {}, deja ? 'Tous les abonnements trouvés sont déjà dans ton ciel.' : "Je n'ai pas trouvé de paiement qui revient régulièrement.")),
    nouveaux.length > 0 && deja > 0 && h('p', { class: 'note' }, `${compter(deja, 'autre')} déjà dans ton ciel.`),
    h('div', { class: 'bas' },
      nouveaux.length > 0 && ajouter,
      tableau && h('button', { class: 'gros discret neutre', onclick: () => { releve.aLaMain = true; remplacer('releve'); } }, 'Corriger les colonnes'))
  ];
}

// Garde l'ancien prix pour les mois déjà payés, jusqu'au changement vu dans le relevé
function changerPrix(abo, s) {
  const versions = abo.avant || [], derniere = versions.length ? versions[versions.length - 1].jusqua : '';
  const vu = s.avant.length ? s.avant[s.avant.length - 1].jusqua : s.debut;
  const jusqua = vu > derniere ? vu : iso(aujourdhui());
  if (jusqua > derniere) abo.avant = [...versions, { ...versionDe(abo), jusqua }];
  abo.prix = s.prix;
  if (abo.rythme !== s.rythme) Object.assign(abo, { rythme: s.rythme, date: s.date });
}

function ajouterReleve() {
  const id = Date.now().toString(36);
  releve.trouves.filter(s => s.coche && !s.deja).forEach((s, i) => {
    if (s.maj) return changerPrix(s.maj, s);
    const abo = { id: `${id}-r${i}`, statut: '', nom: s.nom, prix: s.prix, rythme: s.rythme, date: s.date, debut: s.debut, rappel: reglages.rappelNouveau, icone: s.icone, couleur: '', lettres: '' };
    if (s.avant.length) abo.avant = s.avant;
    abos.push(abo);
  });
  releve = null;
  enregistrer();
  if (reglages.rappelNouveau && reglages.rappels && peut('demanderNotifications')) Android.demanderNotifications();
  ouvrir('accueil');
}
