// Calculs de dates et de prix, sans lien avec l'affichage.

// Réglages d'origine, remplacés par ceux choisis dans l'écran Paramètres
const REGLAGES = {
  version: 3,
  theme: 'sombre', accent: 'jaune', demarrage: 'accueil',
  total: 'mois', tri: 'date', finis: true, masquer: false,
  devise: 'EUR', budget: 0, // budget par mois, 0 = aucun
  rythme: 'Par mois', rappelNouveau: true, // pour les nouveaux abonnements
  rappels: true, jours: 2, heure: 9, prixRappel: true
};
let reglages = Object.assign({}, REGLAGES);
const avant = () => ({ 0: 'le jour même', 1: 'la veille', 7: '1 semaine avant' })[reglages.jours] || `${reglages.jours} jours avant`;

const enDevise = n => n.toLocaleString('fr-FR', { style: 'currency', currency: reglages.devise });
const jour = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const aujourdhui = () => jour(new Date(), 0);
const lire = s => new Date(s + 'T00:00');
const iso = d => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
const ecart = d => Math.round((d - aujourdhui()) / 864e5);

function dateLongue(d) {
  const options = { day: 'numeric', month: 'long' };
  if (d.getFullYear() !== aujourdhui().getFullYear() && ecart(d) > 330) options.year = 'numeric';
  return d.toLocaleDateString('fr-FR', options).replace(/^1 /, '1er ');
}

function quand(d) {
  const n = ecart(d);
  if (n === 0) return "Aujourd'hui";
  if (n === 1) return 'Demain';
  if (n < 7) {
    const nom = d.toLocaleDateString('fr-FR', { weekday: 'long' });
    return nom[0].toUpperCase() + nom.slice(1) + ' ' + dateLongue(d);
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
  if (abo.rythme === 'Par semaine') return jour(depart, 7 * k);
  if (abo.rythme === 'Toutes les 4 semaines') return jour(depart, 28 * k);
  return plusMois(depart, k * (abo.rythme === 'Par an' ? 12 : 1));
};

// Toutes les échéances entre deux dates incluses
function echeances(abo, debut, fin) {
  const liste = [];
  if (!abo.date) return liste;
  for (let k = 0, d; (d = echeance(abo, k)) <= fin; k++) if (d >= debut) liste.push(d);
  return liste;
}

function prochaine(abo) {
  if (!abo.date) return null;
  let k = 0;
  while (echeance(abo, k) < aujourdhui()) k++;
  return echeance(abo, k);
}

// --- Historique ----------------------------------------------------------
// abo.depuis : début de l'abonnement, si l'utilisateur l'a donné
// abo.debut  : premier prélèvement connu de l'appli
// abo.avant  : anciennes versions [{ jusqua, prix, rythme, date }], valables avant le jour « jusqua »
// abo.fin    : jour de résiliation ; abo.pauses : [{ du, au }] si l'abonnement a été repris
const debutDe = abo => abo.depuis || abo.debut || abo.date;

// Prélèvements passés et à venir entre deux dates incluses, avec le prix payé à ce moment-là
function prelevements(abo, du, au) {
  const liste = [];
  if (!abo.date || (abo.statut === 'fini' && !abo.fin)) return liste; // date de résiliation inconnue
  const debut = lire(debutDe(abo));
  const versions = [...(abo.avant || []), { prix: abo.prix, rythme: abo.rythme, date: abo.date }];
  let depart = debut;
  versions.forEach(v => {
    const suivant = v.jusqua ? lire(v.jusqua) : null;
    const min = new Date(Math.max(depart, du)), origine = lire(v.date);
    // On part juste avant la première date utile, puis on avance
    const premier = v.rythme === 'Par an' ? min.getFullYear() - origine.getFullYear()
      : v.rythme === 'Par mois' ? (min.getFullYear() - origine.getFullYear()) * 12 + min.getMonth() - origine.getMonth()
        : Math.floor((min - origine) / 864e5 / (v.rythme === 'Par semaine' ? 7 : 28));
    for (let k = premier - 1, d; (d = echeance(v, k)) <= au && (!suivant || d < suivant); k++) {
      if (d < min) continue;
      if (abo.statut === 'fini' && d > lire(abo.fin)) continue;
      if ((abo.pauses || []).some(p => d > lire(p.du) && d < lire(p.au))) continue;
      liste.push({ abo, d, prix: Number(v.prix) || 0 });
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

const prix = abo => Number(abo.prix) || 0;
function parMois(abo) {
  if (abo.rythme === 'Par an') return prix(abo) / 12;
  if (abo.rythme === 'Par semaine') return prix(abo) * 52 / 12;
  if (abo.rythme === 'Toutes les 4 semaines') return prix(abo) * 13 / 12; // 13 prélèvements par an
  return prix(abo);
}
const somme = liste => liste.reduce((s, a) => s + parMois(a), 0);

// Rappels des 13 prochains mois, transmis à Android
function rappels(abos) {
  if (!reglages.rappels) return [];
  const liste = [];
  const fin = plusMois(aujourdhui(), 13);
  abos.filter(a => a.statut !== 'fini' && a.rappel !== false).forEach(a => {
    echeances(a, aujourdhui(), fin).forEach(d => {
      const envoi = jour(d, -reglages.jours);
      envoi.setHours(reglages.heure);
      if (envoi <= new Date()) return;
      liste.push({
        quand: envoi.getTime(),
        titre: a.statut === 'resilier' ? `Résilie ${a.nom} avant le ${dateLongue(d)}` : a.nom + (reglages.prixRappel ? ` : ${enDevise(prix(a))}` : ''),
        texte: a.statut === 'resilier' && reglages.prixRappel ? `Sinon, ${enDevise(prix(a))} seront prélevés.` : `Prélèvement prévu le ${dateLongue(d)}.`
      });
    });
  });
  return liste.sort((x, y) => x.quand - y.quand);
}
