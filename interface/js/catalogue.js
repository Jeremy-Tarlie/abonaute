// Services connus (ajout rapide) et comparaison avec les prix publics de prix.js.

// clé: [nom, icône, couleur, lettres, autres noms]
const CONNUS = {
  netflix: ['Netflix', 'video', '#e50914', 'N'], spotify: ['Spotify', 'musique', '#1db954', ''], disney: ['Disney+', 'video', '#3f7bff', 'D+', 'disney plus'],
  prime: ['Amazon Prime', 'package', '#2b9fd9', '', 'prime video'], youtube: ['YouTube Premium', 'video', '#ff3d3d', '', 'youtube'], canal: ['Canal+', 'tv', '#9aa0b5', 'C+', 'canal plus'],
  basicfit: ['Basic-Fit', 'sport', '#ff8a1f', '', 'basic fit'], deezer: ['Deezer', 'headphones', '#a238ff', ''], applemusic: ['Apple Music', 'musique', '#fa3c55', ''],
  icloud: ['iCloud+', 'cloud', '#4aa3ff', '', 'icloud'], googleone: ['Google One', 'cloud', '#34a853', ''], chatgpt: ['ChatGPT Plus', 'bot', '#19a37f', '', 'chatgpt', 'openai'],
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
    const prix = {};
    for (const [cle, f] of Object.entries(lu.prix)) {
      if (!/^[a-z0-9]+\/[a-z0-9]+$/.test(cle) || !f || typeof f.nom !== 'string' || !(f.prix > 0 && f.prix < 10000)) continue;
      if (f.rythme && !RYTHMES.some(r => r[0] === f.rythme)) continue;
      prix[cle] = { nom: f.nom.slice(0, 40), prix: f.prix, ...(f.rythme && { rythme: f.rythme }), ...(f.annuel > 0 && f.annuel < 10000 && { annuel: f.annuel }) };
    }
    return Object.keys(prix).length ? { date: lu.date, prix } : null;
  } catch (e) { return null; }
}
let publics = PRIX;
const garderPublics = lu => { if (lu && lu.date > publics.date) publics = lu; };

const formules = service => Object.entries(publics.prix).filter(([cle]) => cle.startsWith(service + '/')).map(([cle, f]) => ({ cle, nom: f.nom, prix: f.prix, rythme: f.rythme || 'Par mois' }));
function serviceDe(nom) {
  const n = sansAccent(nom);
  return Object.keys(CONNUS).find(s => [CONNUS[s][0], ...CONNUS[s].slice(4)].some(x => sansAccent(x) === n)) || '';
}
// abo.tarif : { cle, prix }, la formule suivie et le dernier prix public connu de l'utilisateur.
// Un abonnement déjà là n'est suivi que si son prix est exactement celui d'une formule : dans le doute, rien.
function lierTarifs(abos) {
  let change = false;
  abos.forEach(a => {
    if (a.tarif || a.statut === 'fini' || deviseDe(a) !== 'EUR') return;
    const f = formules(serviceDe(a.nom)).filter(x => x.prix === prix(a) && x.rythme === a.rythme);
    if (f.length !== 1) return;
    a.tarif = { cle: f[0].cle, prix: String(f[0].prix) };
    change = true;
  });
  return change;
}
// Abonnements dont le prix public a bougé depuis la dernière réponse de l'utilisateur
const nouveauxPrix = abos => abos.filter(a => a.statut !== 'fini' && a.tarif && deviseDe(a) === 'EUR').map(abo => {
  const f = publics.prix[abo.tarif.cle];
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
  abo.tarif = { cle: abo.tarif.cle, prix: String(apres) };
}
// Ce que l'appli Android compare quand elle est fermée
const prixSuivis = abos => !reglages.suivrePrix ? [] : abos.filter(a => a.statut !== 'fini' && a.tarif && deviseDe(a) === 'EUR').map(a => ({ id: a.id, nom: a.nom, cle: a.tarif.cle, prix: Number(a.tarif.prix) }));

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
const TROPHEES = [
  ['premiere', 'Première lumière', 'Ajoute un abonnement', 'sparkles', a => a.length > 0],
  ['ciel', 'Beau ciel', 'Suis 7 abonnements en même temps', 'moon', a => a.filter(x => x.statut !== 'fini').length >= 7],
  ['adieu', 'Bon débarras', 'Résilie un abonnement', 'scissors', a => a.some(x => x.statut === 'fini')],
  ['menage', 'Grand ménage', 'Résilie 3 abonnements', 'wrench', a => a.filter(x => x.statut === 'fini').length >= 3],
  ['cent', 'Cent de gagnés', 'Économise 100 par an', 'coins', a => a.filter(x => x.statut === 'fini').reduce((s, x) => s + parMois(x) * 12, 0) >= 100],
  ['objectif', 'Mission accomplie', "Atteins ton objectif d'économie", 'trophy', a => reglages.objectif > 0 && economies(a) >= reglages.objectif],
  ['defi', 'Défi relevé', 'Réussis le défi du mois', 'zap', a => defiGagne(a)],
  ['partage', "À plusieurs, c'est mieux", 'Partage un abonnement', 'gift', a => a.some(x => x.partage)],
  ['filante', 'Vœu exaucé', 'Brise une étoile filante', 'rocket', () => reglages.filantes >= 1],
  ['filantes', "Chasseur d'étoiles", 'Brise 10 étoiles filantes', 'swords', () => reglages.filantes >= 10],
  ['rare', 'Perle rare', 'Brise une étoile filante de couleur', 'gem', () => reglages.rares >= 1]
];
// Renvoie les trophées gagnés à l'instant ; ceux déjà obtenus le restent
function gagnerTrophees(abos) {
  const neufs = TROPHEES.filter(t => !reglages.trophees[t[0]] && t[4](abos));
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
