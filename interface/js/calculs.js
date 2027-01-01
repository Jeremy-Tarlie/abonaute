// Calculs de dates et de prix, sans lien avec l'affichage.

// Réglages d'origine, remplacés par ceux choisis dans l'écran Paramètres
const REGLAGES = {
  version: 3,
  theme: 'sombre', accent: 'jaune', demarrage: 'accueil',
  total: 'mois', tri: 'date', finis: true, masquer: false,
  devise: 'EUR', budget: 0, // budget par mois, 0 = aucun
  budgetVu: '', // 'tenu' ou 'depasse' la dernière fois : l'abonaute réagit quand cela change
  tauxAuto: true, // taux de change publics (voir taux.js), sinon ceux écrits à la main
  taux: {}, // { 'USD>EUR': 0.92 } : valeur d'une unité dans la monnaie principale
  rythme: 'Par mois', rappelNouveau: true, // pour les nouveaux abonnements
  rappels: true, jours: 2, heure: 9, prixRappel: true,
  suivrePrix: true, // comparer avec les prix publics téléchargés
  prixAuto: true, // appliquer seul un nouveau prix public à qui payait l'ancien
  sauvegardeLe: '', sauvegardeRappel: '', // dernière sauvegarde à la main ; jour à partir duquel y repenser
  glisseVu: false, // a déjà fait glisser un abonnement : plus besoin de l'expliquer
  pays: 'auto', // pays des prix publics ; 'auto' : d'après la monnaie principale
  saisons: true, // aurores les nuits d'hiver
  fetes: true, chasses: {}, // évènements (voir evenements.js) ; { 'noel-2026': [onglets où l'objet a été trouvé] }
  compagnon: true, // l'abonaute flotte dans le ciel de l'accueil
  placeAbonaute: null, // { x, y } : là où on l'a posé, par rapport au ciel
  prenom: '', tenue: '', conseils: true, // l'abonaute : son prénom, sa tenue, et s'il donne des conseils
  combinaison: '', fille: false, // sa combinaison (voir combinaisons.js) ; en fille ou en garçon
  vibrations: true, // en réponse à un geste seulement (voir vibrations.js)
  langue: 'auto', // 'fr', 'en' ou celle de l'appareil
  budgets: {}, // { groupe: maximum par mois }
  famille: [], // prénoms de ceux qui paient aussi
  resume: true, // notification au début de chaque mois
  defi: {}, voulus: [], // défi du mois ; doublons assumés (voir conseils.js)
  objectif: 0, // économies visées par an, 0 = aucun
  question: '', // jour de la dernière question « Tu l'utilises encore ? »
  bilanVu: 0, // dernière année racontée
  filantes: 0, rares: 0, trophees: {}, // étoiles filantes brisées ; { trophée: jour }
  majAuto: true // installer les nouvelles versions sans demander, quand Android le permet
};
let reglages = Object.assign({}, REGLAGES);

// Durée de chaque rythme, en mois ou en jours
const EN_MOIS = { 'Par mois': 1, 'Tous les 3 mois': 3, 'Tous les 6 mois': 6, 'Par an': 12, 'Tous les 2 ans': 24 };
const EN_JOURS = { 'Par semaine': 7, 'Toutes les 4 semaines': 28 };

// Délai du rappel : celui de l'abonnement s'il en a un, sinon celui des paramètres
const joursDe = abo => Number.isInteger(abo.jours) ? abo.jours : reglages.jours;
const avant = (n = reglages.jours) => ({ 0: 'le jour même', 1: 'la veille', 7: '1 semaine avant', 14: '2 semaines avant', 30: '1 mois avant', 60: '2 mois avant', 90: '3 mois avant' })[n] || `${n} jours avant`;

// Préparer l'écriture d'un prix ou d'une date est lent sur un vieux téléphone : chaque forme n'est préparée qu'une fois
const formes = new Map();
function forme(Genre, options) {
  const cle = LOCALE + JSON.stringify(options);
  if (!formes.has(cle)) formes.set(cle, new Genre(LOCALE, options));
  return formes.get(cle);
}
const enDevise = (n, devise = reglages.devise) => forme(Intl.NumberFormat, { style: 'currency', currency: devise }).format(n);
const enDate = (d, options) => forme(Intl.DateTimeFormat, options).format(d);
// Lundi en premier : le 1er janvier 2024 en était un
const initialesJours = () => [1, 2, 3, 4, 5, 6, 7].map(n => enDate(new Date(2024, 0, n), { weekday: 'narrow' }));
const jour = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const aujourdhui = () => jour(new Date(), 0);
const lire = s => new Date(s + 'T00:00');
const iso = d => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
const ecart = d => Math.round((d - aujourdhui()) / 864e5);

function dateLongue(d) {
  const options = { day: 'numeric', month: 'long' };
  if (d.getFullYear() !== aujourdhui().getFullYear() && ecart(d) > 330) options.year = 'numeric';
  return enDate(d, options).replace(/^1 (?=\D)/, LANGUE === 'fr' ? '1er ' : '1 ');
}

function quand(d) {
  const n = ecart(d);
  if (n === 0) return "Aujourd'hui";
  if (n === 1) return 'Demain';
  if (n < 7) {
    const nom = enDate(d, { weekday: 'long' });
    return nom[0].toUpperCase() + nom.slice(1) + (LANGUE === 'de' ? ', ' : ' ') + dateLongue(d);
  }
  return dateLongue(d);
}

// Version courte : « Dans 3 jours » pendant une semaine, puis la date
function dans(d) {
  const n = ecart(d);
  if (n > 1 && n <= 7) return `Dans ${n} jours`;
  return n >= 0 && n < 2 ? quand(d) : dateLongue(d);
}

// Ajoute n mois sans déborder : 31 janvier + 1 mois = 28 ou 29 février
function plusMois(d, n) {
  const r = new Date(d.getFullYear(), d.getMonth() + n, 1);
  r.setDate(Math.min(d.getDate(), new Date(r.getFullYear(), r.getMonth() + 1, 0).getDate()));
  return r;
}

const echeance = (abo, k) => {
  const depart = lire(abo.date);
  return EN_JOURS[abo.rythme] ? jour(depart, EN_JOURS[abo.rythme] * k) : plusMois(depart, k * (EN_MOIS[abo.rythme] || 1));
};

// Pause : rien n'est prélevé entre ses deux jours
const suspendu = (abo, d) => (abo.pauses || []).some(p => d > lire(p.du) && d < lire(p.au));
const enPause = abo => (abo.pauses || []).find(p => lire(p.du) <= aujourdhui() && lire(p.au) > aujourdhui());

// Premier prélèvement à partir d'aujourd'hui, ou à la fin de l'essai gratuit
function prochaine(abo) {
  if (!abo.date) return null;
  const min = abo.essai && lire(abo.essai) > aujourdhui() ? lire(abo.essai) : aujourdhui();
  // On part juste avant, sans repasser par toutes les échéances depuis le début
  const depart = lire(abo.date), pas = EN_JOURS[abo.rythme];
  let k = Math.max(0, (pas ? Math.floor((min - depart) / 864e5 / pas) : Math.floor(((min.getFullYear() - depart.getFullYear()) * 12 + min.getMonth() - depart.getMonth()) / (EN_MOIS[abo.rythme] || 1))) - 1) || 0;
  while (echeance(abo, k) < min || suspendu(abo, echeance(abo, k))) k++;
  return echeance(abo, k);
}

// --- Prix ----------------------------------------------------------------
// abo.prix    : ce qui est prélevé, dans la monnaie abo.devise (absente = monnaie principale)
// abo.partage : nombre de personnes qui se partagent le prix (absent = 1)
const prix = abo => Number(abo.prix) || 0;
const deviseDe = abo => abo.devise || reglages.devise;
const cleTaux = devise => `${devise}>${reglages.devise}`;
// Taux public : ce que vaut une unité de cette monnaie dans la monnaie principale, ou 0
const enEuro = devise => devise === 'EUR' ? 1 : tauxPublics.euro[devise];
const tauxPublic = devise => reglages.tauxAuto && enEuro(reglages.devise) / enEuro(devise) || 0;
// 0 si le taux manque : l'abonnement n'est alors pas compté, et l'accueil le signale
const tauxDe = devise => devise === reglages.devise ? 1 : tauxPublic(devise) || reglages.taux[cleTaux(devise)] || 0;
const maPart = abo => prix(abo) / (abo.partage || 1);
const cout = abo => maPart(abo) * tauxDe(deviseDe(abo)); // ma part, dans la monnaie principale

const parMois = abo => cout(abo) * (EN_JOURS[abo.rythme] ? 364 / EN_JOURS[abo.rythme] / 12 : 1 / (EN_MOIS[abo.rythme] || 1));
const somme = liste => liste.reduce((s, a) => s + (enPause(a) ? 0 : parMois(a)), 0);

// --- Historique ----------------------------------------------------------
// abo.depuis : début de l'abonnement, si l'utilisateur l'a donné
// abo.debut  : premier prélèvement connu de l'appli
// abo.avant  : anciennes versions [{ jusqua, prix, rythme, date, partage, devise }], valables avant le jour « jusqua »
// abo.prochainPrix : { le, prix }, nouveau prix à partir du jour « le »
// abo.essai  : jour où l'essai gratuit se termine ; rien n'est prélevé avant
// abo.engagement : dernier jour d'engagement
// abo.fin    : jour de résiliation ; abo.pauses : [{ du, au }] si l'abonnement a été repris
const debutDe = abo => abo.depuis || abo.debut || abo.date;

// Ce qui peut changer au fil du temps, à retenir dans abo.avant
function versionDe(abo) {
  const v = { prix: String(abo.prix), rythme: abo.rythme, date: abo.date };
  if (abo.partage) v.partage = abo.partage;
  if (abo.devise) v.devise = abo.devise;
  return v;
}
function versionsDe(abo) {
  const actuelle = versionDe(abo), p = abo.prochainPrix;
  return [...(abo.avant || []), ...(p ? [{ ...actuelle, jusqua: p.le }, { ...actuelle, prix: p.prix }] : [actuelle])];
}

// Le jour venu, le prix prévu devient le prix actuel. Renvoie true si quelque chose a changé.
function appliquerPrixPrevus(abos) {
  let change = false;
  abos.forEach(abo => {
    const p = abo.prochainPrix;
    if (!p || lire(p.le) > aujourdhui()) return;
    abo.avant = [...(abo.avant || []), { ...versionDe(abo), jusqua: p.le }];
    abo.prix = p.prix;
    delete abo.prochainPrix;
    change = true;
  });
  return change;
}

// Prélèvements passés et à venir entre deux dates incluses, avec le prix payé à ce moment-là.
// prix : ma part dans la monnaie principale ; version : prix, monnaie et partage d'origine
function prelevements(abo, du, au) {
  const liste = [];
  if (!abo.date || (abo.statut === 'fini' && !abo.fin)) return liste; // date de résiliation inconnue
  const versions = versionsDe(abo);
  let depart = lire(debutDe(abo));
  let plancher = null; // jour de prélèvement déplacé : le nouveau ne vaut qu'à partir de sa date
  versions.forEach((v, i) => {
    const suivant = v.jusqua ? lire(v.jusqua) : null;
    const origine = lire(v.date);
    if (i && v.date !== versions[i - 1].date) plancher = origine;
    const min = new Date(Math.max(depart, du, plancher || depart));
    // On part juste avant la première date utile, puis on avance
    const premier = EN_JOURS[v.rythme] ? Math.floor((min - origine) / 864e5 / EN_JOURS[v.rythme])
      : Math.floor(((min.getFullYear() - origine.getFullYear()) * 12 + min.getMonth() - origine.getMonth()) / (EN_MOIS[v.rythme] || 1));
    for (let k = premier - 1, d; (d = echeance(v, k)) <= au && (!suivant || d < suivant); k++) {
      if (d < min) continue;
      if (abo.essai && d < lire(abo.essai)) continue;
      if (abo.statut === 'fini' && d > lire(abo.fin)) continue;
      if (suspendu(abo, d)) continue;
      liste.push({ abo, d, prix: cout(v), version: v });
    }
    if (suivant && suivant > depart) depart = suivant;
  });
  return liste;
}

// Total d'une période : par abonnement et par mois, en séparant ce qui est payé et ce qui reste à venir
function bilan(abos, du, au) {
  const tous = abos.flatMap(a => prelevements(a, du, au));
  const total = liste => liste.reduce((s, p) => s + p.prix, 0);
  const paye = p => p.d <= aujourdhui();
  const parAbo = abos.map(abo => {
    const siens = tous.filter(p => p.abo === abo);
    return { abo, nombre: siens.length, total: total(siens) };
  }).filter(x => x.nombre).sort((a, b) => b.total - a.total);
  const mois = [];
  for (let m = new Date(du.getFullYear(), du.getMonth(), 1); m <= au; m = plusMois(m, 1)) {
    const fin = new Date(m.getFullYear(), m.getMonth() + 1, 0), dedans = tous.filter(p => p.d >= m && p.d <= fin);
    mois.push({ debut: m, paye: total(dedans.filter(paye)), venir: total(dedans.filter(p => !paye(p))) });
  }
  return { nombre: tous.length, total: total(tous), paye: total(tous.filter(paye)), venir: total(tous.filter(p => !paye(p))), parAbo, mois };
}

// Résumé envoyé le premier jour de chacun des 12 prochains mois
function resumes(abos) {
  const L = [], debut = new Date(aujourdhui().getFullYear(), aujourdhui().getMonth(), 1), tous = abos.flatMap(a => prelevements(a, debut, plusMois(debut, 13)));
  const du = k => { const m = plusMois(debut, k), p = plusMois(debut, k + 1), siens = tous.filter(x => x.d >= m && x.d < p); return { m, n: siens.length, total: siens.reduce((s, x) => s + x.prix, 0) }; };
  const nom = m => enDate(m, { month: 'long' });
  for (let k = 0; k <= 12; k++) {
    const mois = du(k), envoi = new Date(mois.m);
    envoi.setHours(reglages.heure);
    if (envoi <= new Date() || !mois.n) continue;
    const passe = k ? du(k - 1) : null, combien = n => `${n} prélèvement${n > 1 ? 's' : ''}`;
    L.push({ id: 'resume', quand: envoi.getTime(), jusqua: +jour(mois.m, 7), titre: `Ton mois de ${nom(mois.m)}`, texte: !reglages.prixRappel ? `${combien(mois.n)} ce mois-ci.`
      : `${combien(mois.n)} ce mois-ci, pour ${enDevise(mois.total)}.` + (passe && passe.n ? ` En ${nom(passe.m)} : ${enDevise(passe.total)}.` : '') });
  }
  return L;
}

// --- Rappels -------------------------------------------------------------

// Rappels des 13 prochains mois, transmis à Android : [{ id, quand, titre, texte, jusqua }]
// jusqua : après ce moment, il ne sert plus à rien de le redire (bouton « Me le redire demain »)
// Les prix y sont entiers, même si l'abonnement est partagé : c'est ce que la banque affichera.
function rappels(abos) {
  if (!reglages.rappels) return [];
  const liste = [], fin = plusMois(aujourdhui(), 13);
  abos.filter(a => a.statut !== 'fini' && a.rappel !== false).forEach(a => {
    // faire : action proposée sous la notification, 'fini' (c'est résilié) ou 'resilier' (à résilier)
    // seul : simple prélèvement, à regrouper avec ceux du même jour
    const ajouter = (d, titre, texte, faire, seul) => {
      const envoi = jour(d, -joursDe(a));
      envoi.setHours(reglages.heure);
      if (envoi > new Date()) liste.push({ id: a.id, quand: envoi.getTime(), jusqua: +jour(d, 1), titre, texte, ...(faire && { faire }), ...(seul && { seul: { d, nom: a.nom, version: seul } }) });
    };
    const p = a.prochainPrix, enClair = v => enDevise(prix(v), deviseDe(v));
    let changement = p && reglages.prixRappel;
    let essaiDit = false;
    prelevements(a, aujourdhui(), fin).forEach(({ d, version }) => {
      const combien = reglages.prixRappel ? ` : ${enClair(version)}` : '';
      const nouveau = changement && d >= lire(p.le);
      if (nouveau) changement = false;
      if (a.statut === 'resilier') return ajouter(d, `Résilie ${a.nom} avant le ${dateLongue(d)}`, reglages.prixRappel ? `Sinon, ${enClair(version)} seront prélevés.` : `Prélèvement prévu le ${dateLongue(d)}.`, 'fini');
      if (a.essai && +d === +lire(a.essai)) {
        essaiDit = true;
        return ajouter(d, `Fin de l'essai gratuit : ${a.nom}`, `Premier prélèvement le ${dateLongue(d)}${combien}.`, 'resilier');
      }
      ajouter(d, a.nom + combien, `Prélèvement prévu le ${dateLongue(d)}.` + (nouveau ? ` Nouveau prix (avant : ${enClair(a)}).` : ''), '', !nouveau && version);
    });
    if (a.essai && !essaiDit && a.statut !== 'resilier' && lire(a.essai) >= aujourdhui()) ajouter(lire(a.essai), `Fin de l'essai gratuit : ${a.nom}`, `Il se termine le ${dateLongue(lire(a.essai))}.`, 'resilier');
    if (a.engagement && lire(a.engagement) >= aujourdhui()) ajouter(lire(a.engagement), `Fin d'engagement : ${a.nom}`, `Tu pourras partir après le ${dateLongue(lire(a.engagement))}, ou renégocier le prix.`);
    if (a.engagement && a.statut !== 'resilier' && lire(a.engagement) >= jour(aujourdhui(), -1)) {
      const libre = jour(lire(a.engagement), 1 + joursDe(a)); // ajouter() enlève le délai : la notification tombe le lendemain de la fin
      ajouter(libre, `Tu es libre de quitter ${a.nom}`, "Ton engagement est terminé : tu peux résilier sans frais, ou demander un meilleur prix.", 'resilier');
    }
  });
  if (reglages.resume) liste.push(...resumes(abos));
  return regrouper(liste).sort((x, y) => x.quand - y.quand);
}
// Plusieurs prélèvements le même jour, annoncés au même moment : une seule notification
function regrouper(liste) {
  const par = {}, autres = [];
  liste.forEach(({ seul, ...r }) => { if (seul) (par[r.quand + ' ' + iso(seul.d)] = par[r.quand + ' ' + iso(seul.d)] || []).push({ r, ...seul }); else autres.push(r); });
  return autres.concat(Object.values(par).map(L => {
    if (L.length < 2) return L[0].r;
    const clair = v => enDevise(prix(v), deviseDe(v)), memeMonnaie = L.every(x => deviseDe(x.version) === deviseDe(L[0].version));
    L.sort((x, y) => prix(y.version) - prix(x.version));
    return { id: 'groupe', ids: L.map(x => x.r.id), quand: L[0].r.quand, jusqua: L[0].r.jusqua,
      titre: `${L.length} prélèvements le ${dateLongue(L[0].d)}` + (reglages.prixRappel && memeMonnaie ? ` : ${enDevise(L.reduce((s, x) => s + prix(x.version), 0), deviseDe(L[0].version))}` : ''),
      texte: L.map(x => x.nom + (reglages.prixRappel ? ` (${clair(x.version)})` : '')).join(', ') };
  }));
}
