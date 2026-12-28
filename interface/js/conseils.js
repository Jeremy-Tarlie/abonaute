// Pistes d'économie, humeur et conseils de l'abonaute, défi du mois, budgets par groupe, famille. Sans affichage.

// Familles de services qui se remplacent entre eux : [nom, à partir de combien on le signale, icônes, services connus]
const SEMBLABLES = {
  video: ['de vidéo', 3, ['video', 'tv', 'clapperboard', 'film', 'popcorn', 'cast'], ['netflix', 'disney', 'prime', 'canal', 'hbomax', 'paramount', 'appletv', 'crunchyroll']],
  musique: ['de musique', 2, ['musique', 'headphones', 'disc-3', 'radio'], ['spotify', 'deezer', 'applemusic']],
  stockage: ['de stockage', 2, ['cloud', 'hard-drive', 'photo'], ['icloud', 'googleone']],
  jeux: ['de jeux', 2, ['jeux', 'joystick'], ['playstation', 'xbox', 'nintendo']],
  ia: ["d'intelligence artificielle", 2, ['bot'], ['chatgpt']],
  sport: ['de sport', 2, ['sport'], ['basicfit']],
  presse: ['de presse', 3, ['newspaper'], []]
};
// Un service connu compte pour ce qu'il est, même si son logo a été changé
function semblableDe(abo) {
  const service = serviceDe(abo.nom), cles = Object.keys(SEMBLABLES);
  return cles.find(c => SEMBLABLES[c][3].includes(service)) || (service ? '' : cles.find(c => SEMBLABLES[c][2].includes(icone(abo)))) || '';
}
const comptes = abos => abos.filter(a => !a.statut && !enPause(a));
function doublons(abos) {
  const par = {};
  comptes(abos).forEach(a => { const c = semblableDe(a); if (c) (par[c] = par[c] || []).push(a); });
  return Object.entries(par).filter(([c, L]) => L.length >= SEMBLABLES[c][1] && !reglages.voulus.includes(c + L.length)).map(([cle, L]) => {
    const prix = L.map(parMois);
    return { cle: cle + L.length, nom: SEMBLABLES[cle][0], abos: L.sort((a, b) => parMois(b) - parMois(a)), parMois: somme(L), gain: (somme(L) - Math.min(...prix)) * 12 };
  }).sort((a, b) => b.gain - a.gain);
}

// Payer à l'année : prix noté par l'utilisateur (abo.annuel), sinon prix public de la formule suivie
function annuels(abos) {
  return comptes(abos).filter(a => (EN_MOIS[a.rythme] || 1) < 12).map(abo => {
    const f = abo.tarif && suivable(abo) && formuleDe(abo.tarif), note = Number(abo.annuel) || 0;
    const plein = note || (f && f.prix === prix(abo) && f.annuel) || 0, unAn = plein / (abo.partage || 1) * tauxDe(deviseDe(abo));
    return { abo, unAn, gain: parMois(abo) * 12 - unAn, note: !!note };
  }).filter(x => x.unAn > 0 && x.gain > .5).sort((a, b) => b.gain - a.gain);
}

// abo.usages : jours où l'utilisateur a touché « Je l'ai utilisé »
const usagesRecents = abo => (abo.usages || []).filter(j => ecart(lire(j)) > -30 && ecart(lire(j)) <= 0).length;
const coutUsage = abo => usagesRecents(abo) ? parMois(abo) / usagesRecents(abo) : 0;
function noterUsage(abo) {
  abo.usages = [...(abo.usages || []), iso(aujourdhui())].slice(-400);
  abo.utilise = iso(aujourdhui());
}

// --- Défi du mois ----------------------------------------------------------
// reglages.defi : { mois: '2026-12', id, etat: '' (proposé), 'accepte' ou 'passe' }
const moisDe = d => iso(d).slice(0, 7);
function candidatsDefi(abos) {
  const enDouble = new Set(doublons(abos).flatMap(d => d.abos)), engage = a => a.engagement && lire(a.engagement) >= aujourdhui();
  const note = a => parMois(a) * (enDouble.has(a) ? 1.6 : 1) * (usagesRecents(a) || (a.utilise && ecart(lire(a.utilise)) > -45) ? .3 : 1);
  return comptes(abos).filter(a => !engage(a) && parMois(a) > 0).sort((x, y) => note(y) - note(x));
}
function defiDuMois(abos) {
  const mois = moisDe(aujourdhui()), d = reglages.defi;
  if (d.mois === mois) {
    const abo = abos.find(a => a.id === d.id);
    if (d.etat === 'passe') return null;
    if (abo && d.etat === 'accepte') return { abo, etat: abo.statut === 'fini' ? 'gagne' : 'accepte' };
    if (abo && !abo.statut) return { abo, etat: '' };
  }
  const L = candidatsDefi(abos);
  return L.length > 1 ? { abo: L[0], etat: '' } : null; // un seul abonnement : on ne pousse pas à le couper
}
const defiGagne = abos => abos.some(a => a.id === reglages.defi.id && a.statut === 'fini' && a.fin && a.fin.slice(0, 7) === reglages.defi.mois) && reglages.defi.etat === 'accepte';

const GROUPE_DE = {};
for (const g in GROUPES) for (const i in GROUPES[g]) GROUPE_DE[i] = g;
const groupeDe = abo => GROUPE_DE[icone(abo)];

// --- Budgets par groupe --------------------------------------------------------
// reglages.budgets : { groupe: maximum par mois }
const totalGroupe = (abos, groupe) => somme(abos.filter(a => a.statut !== 'fini' && groupeDe(a) === groupe));
const groupesDepasses = abos => Object.entries(reglages.budgets).map(([groupe, max]) => ({ groupe, max, total: totalGroupe(abos, groupe) })).filter(x => x.max > 0 && x.total > x.max + .004);

// --- Fin d'engagement ------------------------------------------------------------
// Dans les 30 jours avant ou après la fin, tant que l'utilisateur n'a pas répondu (abo.engagementVu)
const finsEngagement = abos => comptes(abos).filter(a => a.engagement && a.engagementVu !== a.engagement && Math.abs(ecart(lire(a.engagement))) <= 30);

// --- Famille -----------------------------------------------------------------------
// reglages.famille : prénoms, sans l'utilisateur ; abo.payeur : celui qui paie (absent = l'utilisateur)
const payeurDe = abo => reglages.famille.includes(abo.payeur) ? abo.payeur : '';
function partsFamille(abos) {
  const L = comptesFamille(abos), total = somme(L), nombre = reglages.famille.length + 1;
  return ['', ...reglages.famille].map(nom => {
    const siens = L.filter(a => payeurDe(a) === nom).sort((a, b) => parMois(b) - parMois(a));
    return { nom, abos: siens, total: somme(siens), part: total ? somme(siens) / total : 0, ecart: somme(siens) - total / nombre };
  });
}
const comptesFamille = abos => abos.filter(a => a.statut !== 'fini');

// --- L'abonaute ----------------------------------------------------------------------
// Son humeur suit le budget ; sans budget, il se réjouit des économies de l'année
function humeur() {
  const total = somme(abos.filter(a => a.statut !== 'fini'));
  if (reglages.budget > 0) return total > reglages.budget + .004 ? 'inquiet' : total <= reglages.budget * .9 ? 'content' : '';
  return economies(abos) > 0 ? 'content' : '';
}
// Tenues : [clé, nom, trophées à avoir]
const TENUES = [['', 'Combinaison', 0], ['bonnet', 'Bonnet', 1], ['echarpe', 'Écharpe', 2], ['antennes', 'Antennes', 3], ['lunettes', 'Lunettes de star', 4], ['cape', 'Cape', 5], ['toque', 'Toque de chef', 6],
  ['dore', 'Casque doré', 7], ['cowboy', 'Cow-boy', 8], ['couronne', 'Couronne', 9], ['pirate', 'Pirate', 11], ['detective', 'Détective', 14]];
// Pendant un évènement, sa tenue est prêtée, et portée d'office si aucune n'est choisie ('simple' : la combinaison, choisie exprès)
function tenueDe() {
  const e = evenement(), t = reglages.tenue;
  if (!t) return e ? e.cle : '';
  if (EVENEMENTS.some(x => x.cle === t)) return (e && e.cle === t) || chasseFinie(t) ? t : '';
  return (TENUES.find(x => x[0] === t && x[2] <= nombreTrophees()) || [''])[0];
}

// Ce qu'il a à dire, du plus pressé au moins pressé. Des phrases courtes : elles tiennent dans sa bulle.
function conseils(abos) {
  const L = [], actifs = abos.filter(a => a.statut !== 'fini'), dire = texte => L.push(texte);
  if (!actifs.length) return L;
  const venir = actifs.filter(a => prochaine(a)).map(a => ({ a, n: ecart(prochaine(a)) })).sort((x, y) => x.n - y.n), dansJours = n => n === 0 ? "aujourd'hui" : n === 1 ? 'demain' : `dans ${n} jours`;
  venir.filter(x => x.a.statut === 'resilier' && x.n <= 14).slice(0, 2).forEach(({ a, n }) => dire(`Résilie ${a.nom} ! Il passe ${dansJours(n)}`));
  const reste = reglages.budget - somme(actifs);
  if (reglages.budget > 0 && reste < -.004) dire(`Aïe, ${montant(-reste)} de trop ce mois-ci !`);
  venir.filter(x => x.a.statut !== 'resilier' && x.n <= 3).slice(0, 2).forEach(({ a, n }) => dire(`${a.nom} passe ${dansJours(n)} : ${montantDe(a)}`));
  groupesDepasses(abos).slice(0, 1).forEach(x => dire(`Trop de dépenses en « ${x.groupe} » !`));
  finsEngagement(abos).slice(0, 1).forEach(a => dire(ecart(lire(a.engagement)) < 0 ? `${a.nom} : tu es libre de partir !` : `${a.nom} : engagement bientôt fini`));
  doublons(abos).slice(0, 1).forEach(d => dire(`Tu as ${d.abos.length} services ${d.nom}…`));
  annuels(abos).slice(0, 1).forEach(x => dire(`${x.abo.nom} à l'année : ${montant(x.gain)} de gagnés !`));
  const defi = defiDuMois(abos);
  if (defi && defi.etat === 'accepte') dire(`Notre défi : couper ${defi.abo.nom} !`);
  if (reglages.budget > 0 && reste >= 0) dire(`Il te reste ${montant(reste)} ce mois-ci. Bravo !`);
  if (economies(abos) > 0) dire(`${montant(economies(abos))} économisés cette année !`);
  return L;
}
