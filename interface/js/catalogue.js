// Services connus (ajout rapide) et comparaison avec les prix publics de prix.js.

// clé: [nom, icône, couleur, lettres, autres noms]
const CONNUS = {
  netflix: ['Netflix', 'video', '#e50914', 'N'], spotify: ['Spotify', 'musique', '#1db954', ''], disney: ['Disney+', 'video', '#3f7bff', 'D+', 'disney plus'],
  prime: ['Amazon Prime', 'package', '#2b9fd9', '', 'prime video'], youtube: ['YouTube Premium', 'video', '#ff3d3d', '', 'youtube'], canal: ['Canal+', 'tv', '#9aa0b5', 'C+', 'canal plus'],
  basicfit: ['Basic-Fit', 'sport', '#ff8a1f', '', 'basic fit'], deezer: ['Deezer', 'headphones', '#a238ff', ''], applemusic: ['Apple Music', 'musique', '#fa3c55', ''],
  icloud: ['iCloud+', 'cloud', '#4aa3ff', '', 'icloud'], googleone: ['Google One', 'cloud', '#34a853', ''], chatgpt: ['ChatGPT', 'bot', '#19a37f', '', 'chatgpt plus', 'chatgpt go', 'openai'],
  hbomax: ['HBO Max', 'film', '#8a5cff', 'HBO', 'max'], paramount: ['Paramount+', 'mountain', '#2f7bff', '', 'paramount'], appletv: ['Apple TV', 'tv', '#9aa0b5', 'TV', 'apple tv+'],
  crunchyroll: ['Crunchyroll', 'tv', '#f47521', ''], playstation: ['PlayStation Plus', 'jeux', '#2f6fe0', '', 'ps plus', 'playstation'], xbox: ['Xbox Game Pass', 'joystick', '#2ca02c', '', 'game pass', 'xbox'],
  nintendo: ['Nintendo Switch Online', 'jeux', '#e4283a', '', 'nintendo'], free: ['Free', 'wifi', '#e0343c', '', 'free mobile'], orange: ['Orange', 'telephone', '#ff7900', ''],
  sfr: ['SFR', 'telephone', '#e4283a', ''], bouygues: ['Bouygues Telecom', 'telephone', '#2f8fd0', '', 'bouygues'], navigo: ['Navigo', 'bus', '#5aa9e6', ''], electricite: ['Électricité', 'plug', '#e0a800', '', 'edf', 'engie']
};
const sansAccent = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

// Fichier téléchargé, ou null s'il est abîmé : une erreur ne doit jamais atteindre l'appli
function lirePrixPublics(texte) {
  try {
    const lu = JSON.parse(texte.slice(texte.indexOf('{'), texte.lastIndexOf('}') + 1));
    if (!estDate(lu.date) || !lu.prix || typeof lu.prix !== 'object') return null;
    const table = brute => {
      const prix = {};
      for (const [cle, f] of Object.entries(brute && typeof brute === 'object' ? brute : {})) {
        if (!/^[a-z0-9]+\/[a-z0-9]+$/.test(cle) || !f || typeof f.nom !== 'string' || !(f.prix > 0 && f.prix < 10000)) continue;
        if (f.rythme && !RYTHMES.some(r => r[0] === f.rythme)) continue;
        prix[cle] = { nom: f.nom.slice(0, 40), prix: f.prix, ...(f.rythme && { rythme: f.rythme }), ...(f.annuel > 0 && f.annuel < 10000 && { annuel: f.annuel }) };
      }
      return prix;
    };
    const prix = table(lu.prix), pays = {};
    for (const p of Object.keys(PAYS)) if (p !== 'fr' && lu.pays && lu.pays[p]) pays[p] = table(lu.pays[p]);
    return Object.keys(prix).length ? { date: lu.date, prix, pays } : null;
  } catch (e) { return null; }
}
// De même pour les taux de change : toutes les monnaies de l'appli doivent y être
function lireTauxPublics(texte) {
  try {
    const lu = JSON.parse(texte.slice(texte.indexOf('{'), texte.lastIndexOf('}') + 1)), euro = {};
    if (!estDate(lu.date)) return null;
    for (const [code] of DEVISES) if (code !== 'EUR') {
      if (!(typeof lu.euro[code] === 'number' && lu.euro[code] > 0 && lu.euro[code] < 1e6)) return null;
      euro[code] = lu.euro[code];
    }
    return { date: lu.date, euro };
  } catch (e) { return null; }
}
let tauxPublics = TAUX;
const garderTaux = lu => { if (lu && lu.date > tauxPublics.date) tauxPublics = lu; };
let publics = PRIX;
const garderPublics = lu => { if (lu && lu.date > publics.date) publics = lu; };

// Pays dont on montre les prix : celui choisi, sinon celui de la monnaie principale
function paysPrix() {
  if (reglages.pays !== 'auto') return reglages.pays;
  if (reglages.devise === 'EUR') return /-BE$/i.test(navigator.language || '') ? 'be' : 'fr';
  return Object.keys(PAYS).find(p => PAYS[p][1] === reglages.devise) || 'fr';
}
// Un abonnement payé dans une autre monnaie se compare au pays de cette monnaie ; '' si on n'a pas ses prix
function paysPour(devise) {
  const p = paysPrix();
  return PAYS[p][1] === devise ? p : Object.keys(PAYS).find(x => PAYS[x][1] === devise) || '';
}
const prixDe = pays => avecLectures(pays); // la liste, corrigée par ce que l'appli a lu elle-même (voir lecteur.js)
// Un abonnement suivi garde le pays de son prix ; sans pays, c'est la France
const paysDe = tarif => tarif.pays || 'fr';
const deviseTarif = tarif => PAYS[paysDe(tarif)][1];
const formuleDe = tarif => prixDe(paysDe(tarif))[tarif.cle];
const suivable = a => a.statut !== 'fini' && a.tarif && deviseDe(a) === deviseTarif(a.tarif);

const formules = (service, pays = paysPrix()) => Object.entries(prixDe(pays)).filter(([cle]) => cle.startsWith(service + '/')).map(([cle, f]) => ({ cle, nom: f.nom, prix: f.prix, rythme: f.rythme || 'Par mois' }));
function serviceDe(nom) {
  const n = sansAccent(nom);
  return Object.keys(CONNUS).find(s => [CONNUS[s][0], ...CONNUS[s].slice(4)].some(x => sansAccent(x) === n)) || '';
}
// abo.tarif : { cle, prix, pays }, la formule suivie et le dernier prix public connu de l'utilisateur.
// Un abonnement déjà là n'est suivi que si son prix est exactement celui d'une formule : dans le doute, rien.
function lierTarifs(abos) {
  let change = false;
  abos.forEach(a => {
    const pays = paysPour(deviseDe(a));
    if (a.tarif || a.statut === 'fini' || !pays) return;
    const f = formules(serviceDe(a.nom), pays).filter(x => x.prix === prix(a) && x.rythme === a.rythme);
    if (f.length !== 1) return;
    a.tarif = { cle: f[0].cle, prix: String(f[0].prix), ...(pays !== 'fr' && { pays }) };
    change = true;
  });
  return change;
}
// Abonnements dont le prix public a bougé depuis la dernière réponse de l'utilisateur
const nouveauxPrix = abos => abos.filter(suivable).map(abo => {
  const f = formuleDe(abo.tarif);
  return f && (f.rythme || 'Par mois') === abo.rythme && Math.abs(f.prix - Number(abo.tarif.prix)) > .004 ? { abo, nom: f.nom, avant: Number(abo.tarif.prix), apres: f.prix } : null;
}).filter(Boolean);
// accepter : le nouveau prix devient celui de l'abonnement, et l'ancien reste compté pour les mois déjà payés
function repondrePrix({ abo, apres }, accepter) {
  if (accepter && prix(abo) !== apres) {
    const jourMeme = iso(aujourdhui()), versions = abo.avant || [], derniere = versions[versions.length - 1];
    if (!derniere || derniere.jusqua < jourMeme) abo.avant = [...versions, { ...versionDe(abo), jusqua: jourMeme }];
    abo.prix = String(apres);
    if (abo.prochainPrix && Number(abo.prochainPrix.prix) === apres) delete abo.prochainPrix;
  }
  abo.tarif = { ...abo.tarif, prix: String(apres) };
}
// Le nouveau prix est appliqué tout seul si l'utilisateur payait exactement l'ancien prix public ; sinon il doit répondre.
// abo.tarif.maj : { avant, le }, gardé jusqu'à ce qu'il l'ait vu, pour pouvoir annuler
function appliquerNouveauxPrix(abos) {
  if (!reglages.suivrePrix || !reglages.prixAuto) return false;
  const L = nouveauxPrix(abos).filter(x => prix(x.abo) === x.avant);
  L.forEach(x => {
    repondrePrix(x, true);
    x.abo.tarif.maj = { avant: String(x.avant), le: iso(aujourdhui()) };
  });
  return L.length > 0;
}
const prixAppliques = abos => abos.filter(a => suivable(a) && a.tarif.maj).map(abo => ({ abo, nom: (formuleDe(abo.tarif) || { nom: 'ancienne formule' }).nom, avant: Number(abo.tarif.maj.avant), apres: prix(abo) }));
function annulerPrix(abo) {
  const { avant, le } = abo.tarif.maj, versions = abo.avant || [], derniere = versions[versions.length - 1];
  if (derniere && derniere.jusqua === le) {
    abo.avant = versions.slice(0, -1);
    if (!abo.avant.length) delete abo.avant;
  }
  abo.prix = avant;
  delete abo.tarif.maj;
}
// Ce que l'appli Android compare quand elle est fermée
const prixSuivis = abos => !reglages.suivrePrix ? [] : abos.filter(suivable).map(a => {
  const regle = regleDe(a.tarif), cle = paysDe(a.tarif) + '/' + a.tarif.cle;
  return { id: a.id, nom: a.nom, cle: a.tarif.cle, prix: Number(a.tarif.prix), pays: paysDe(a.tarif), devise: deviseTarif(a.tarif), ...(regle && { url: regle.url, page: demandesDe(regle.url).find(d => d.cle === cle) }) };
});

// --- Usage, économies, partage, trophées ---------------------------------

// Abonnement à propos duquel demander « Tu l'utilises encore ? » : une question toutes les deux semaines, le plus cher d'abord
function aInterroger(abos) {
  const ancien = (date, jours) => !date || lire(date) <= jour(aujourdhui(), -jours);
  if (!ancien(reglages.question, 14)) return null;
  return abos.filter(a => !a.statut && !enPause(a) && !(a.essai && lire(a.essai) > aujourdhui()) && (a.utilise || debutDe(a)) && ancien(a.utilise || debutDe(a), 60))
    .sort((x, y) => parMois(y) - parMois(x))[0] || null;
}
// Ce que les résiliations de cette année font gagner sur un an
const economies = abos => abos.filter(a => a.statut === 'fini' && a.fin && a.fin.slice(0, 4) === String(aujourdhui().getFullYear())).reduce((s, a) => s + parMois(a) * 12, 0);
// abo.amis : [{ nom, depuis }] ; chacun doit une part de chaque prélèvement après le jour « depuis »
const dette = (abo, ami) => prelevements(abo, jour(lire(ami.depuis), 1), aujourdhui()).reduce((s, p) => s + p.prix, 0);
function dettes(abos) {
  const par = Object.create(null); // sans contenu caché : un ami peut s'appeler « constructor »
  abos.forEach(abo => (abo.amis || []).forEach(ami => {
    const du = dette(abo, ami);
    if (du > .004) (par[ami.nom] = par[ami.nom] || { nom: ami.nom, total: 0, abos: [] }).total += du, par[ami.nom].abos.push(abo);
  }));
  return Object.values(par).sort((a, b) => b.total - a.total);
}
// Un trophée se gagne une fois, ou en trois niveaux : bronze, argent, or.
// Le premier niveau garde la clé du trophée (« ciel »), les suivants l'ont en plus long (« ciel-argent », « ciel-or »).
const NIVEAUX = ['bronze', 'argent', 'or'];
const finis = a => a.filter(x => x.statut === 'fini');
const enNiveaux = (cle, nom, icone, seuils, compte, texte) => Object.assign([cle, nom, texte(seuils[0]), icone, a => compte(a) >= seuils[0]], { seuils, compte, texte });
const TROPHEES = [
  ['premiere', 'Première lumière', 'Ajoute un abonnement', 'sparkles', a => a.length > 0],
  enNiveaux('ciel', 'Beau ciel', 'moon', [7, 12, 20], a => a.filter(x => x.statut !== 'fini').length, n => `Suis ${n} abonnements en même temps`),
  ['adieu', 'Bon débarras', 'Résilie un abonnement', 'scissors', a => finis(a).length > 0],
  enNiveaux('menage', 'Grand ménage', 'wrench', [3, 6, 10], a => finis(a).length, n => `Résilie ${n} abonnements`),
  enNiveaux('cent', 'Cent de gagnés', 'coins', [100, 300, 600], a => finis(a).reduce((s, x) => s + parMois(x) * 12, 0), n => `Économise ${n} par an`),
  ['objectif', 'Mission accomplie', "Atteins ton objectif d'économie", 'trophy', a => reglages.objectif > 0 && economies(a) >= reglages.objectif],
  ['defi', 'Défi relevé', 'Réussis le défi du mois', 'zap', a => defiGagne(a)],
  enNiveaux('partage', "À plusieurs, c'est mieux", 'gift', [1, 3, 5], a => a.filter(x => x.partage).length, n => n > 1 ? `Partage ${n} abonnements` : 'Partage un abonnement'),
  ['filante', 'Vœu exaucé', 'Brise une étoile filante', 'rocket', () => reglages.filantes >= 1],
  enNiveaux('filantes', "Chasseur d'étoiles", 'swords', [10, 50, 100], () => reglages.filantes, n => `Brise ${n} étoiles filantes`),
  enNiveaux('rare', 'Perle rare', 'gem', [1, 5, 15], () => reglages.rares, n => n > 1 ? `Brise ${n} étoiles filantes de couleur` : 'Brise une étoile filante de couleur')
];
const clesDe = t => t.seuils ? NIVEAUX.map((n, i) => i ? `${t[0]}-${n}` : t[0]) : [t[0]];
const niveauDe = t => clesDe(t).filter(c => reglages.trophees[c]).length;
const dernierJour = t => clesDe(t).map(c => reglages.trophees[c] || '').sort().pop();
const metalDe = t => t.seuils && niveauDe(t) ? NIVEAUX[niveauDe(t) - 1] : '';
// Chaque niveau compte pour un trophée
const nombreTrophees = () => TROPHEES.reduce((s, t) => s + niveauDe(t), 0);
const totalTrophees = TROPHEES.reduce((s, t) => s + clesDe(t).length, 0);
// Ce qu'il reste à faire : { texte, fait, but }, ou null si tout est gagné. fait et but servent à la barre de progression.
function suiteDe(t, abos) {
  const n = niveauDe(t);
  if (n >= clesDe(t).length) return null;
  return t.seuils ? { texte: t.texte(t.seuils[n]), fait: Math.min(t.seuils[n], Math.floor(t.compte(abos))), but: t.seuils[n] } : { texte: t[2] };
}
// Renvoie les trophées gagnés à l'instant, [[clé, nom]] ; ceux déjà obtenus le restent
function gagnerTrophees(abos) {
  const neufs = TROPHEES.flatMap(t => clesDe(t).map((cle, i) => [cle, t.seuils ? `${t[1]}, ${NIVEAUX[i]}` : t[1], i, t])).filter(([cle, , i, t]) => !reglages.trophees[cle] && (t.seuils ? t.compte(abos) >= t.seuils[i] : t[4](abos)));
  if (neufs.length) reglages.trophees = { ...reglages.trophees, ...Object.fromEntries(neufs.map(t => [t[0], iso(aujourdhui())])) };
  return neufs;
}

// --- Agenda --------------------------------------------------------------

// Fichier .ics des prélèvements des 12 prochains mois, à ouvrir avec l'agenda du téléphone
function agenda(abos) {
  const propre = t => t.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n'), compact = d => iso(d).replace(/-/g, '');
  // Lignes de 75 octets au plus, comme le veut le format ; 24 caractères de 3 octets au pire
  const plier = l => { const c = [...l], r = [c.slice(0, 24).join('')]; for (let i = 24; i < c.length; i += 24) r.push(' ' + c.slice(i, i + 24).join('')); return r.join('\r\n'); };
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Abonaute//FR', 'CALSCALE:GREGORIAN'];
  abos.filter(a => a.statut !== 'fini').forEach(a => prelevements(a, aujourdhui(), plusMois(aujourdhui(), 12)).forEach(({ d, version }) => L.push('BEGIN:VEVENT',
    `UID:${a.id}-${compact(d)}@abonaute`, `DTSTAMP:${compact(aujourdhui())}T000000Z`, `DTSTART;VALUE=DATE:${compact(d)}`, `DTEND;VALUE=DATE:${compact(jour(d, 1))}`,
    `SUMMARY:${propre(`${a.nom} : ${enDevise(prix(version), deviseDe(version))}`)}`, 'TRANSP:TRANSPARENT', 'END:VEVENT')));
  return [...L, 'END:VCALENDAR', ''].map(plier).join('\r\n');
}
