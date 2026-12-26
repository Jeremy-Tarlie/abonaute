// Affichage et enregistrement. Calculs : calculs.js, logos : icones.js, constellations : ciel.js, guide : guide.js, relevé bancaire : releve.js et tuto.js.

const CLE = 'abos';
const $ = id => document.getElementById(id);

const SVG = {
  musique: '<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  video: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10.5 9v6l5-3z"/>',
  photo: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="M4 18l6-5 4 3 3-3 4 4"/>',
  jeux: '<rect x="2.5" y="7" width="19" height="11" rx="5.5"/><path d="M8 10.5v4M6 12.5h4M15 11.5h.1M17.5 13.8h.1"/>',
  telephone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.3h2"/>',
  web: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.1M7 16.5h.1"/>',
  sport: '<path d="M7 7v10M17 7v10M4 9.5v5M20 9.5v5M7 12h10"/>',
  lecture: '<path d="M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V5c-3-.5-6 0-8 1.500zM12 6.500v13"/>',
  maison: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
  autre: '<path d="M4 12a8 8 0 0113.700-5.600L20 9M20 4v5h-5M20 12a8 8 0 01-13.700 5.600L4 15M4 20v-5h5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', retour: '<path d="M15 5l-7 7 7 7"/>', suite: '<path d="M9 5l7 7-7 7"/>',
  fermer: '<path d="M6 6l12 12M18 6L6 18"/>', crayon: '<path d="M4 20l1-4.500L16.500 4 20 7.500 8.500 19z"/>',
  reglages: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  cloche: '<path d="M6 16v-5a6 6 0 0112 0v5l1.500 2h-15zM10 21h4"/>',
  calendrier: '<rect x="3.500" y="5" width="17" height="15.500" rx="3"/><path d="M3.500 10h17M8 2.800v4M16 2.800v4"/>',
  analyse: '<path d="M5 20v-8M12 20V4M19 20v-5"/>'
};
const icone = abo => ICONES[abo.icone] ? abo.icone : 'autre';
const estCouleur = c => /^#[0-9a-f]{6}$/.test(c);
const couleur = abo => estCouleur(abo.couleur) ? abo.couleur : ICONES[icone(abo)][1];
// Éclaircit les couleurs trop sombres pour le ciel
function vive(abo) {
  const [t, v, c] = versHsl(couleur(abo));
  return depuisHsl(t, v, Math.max(c, 66));
}

const RYTHMES = [['Par semaine', 'Semaine'], ['Toutes les 4 semaines', '4 semaines'], ['Par mois', 'Mois'], ['Par an', 'Année']];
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
try { reglages = lireReglages(JSON.parse(localStorage.getItem('reglages'))); } catch (e) {}

// Ne garde que des réglages connus ; les autres reprennent leur valeur actuelle
function lireReglages(r) {
  // Avant la version 3, le bleu était la couleur d'origine : il devient le jaune du nouveau design
  if (r && r.version !== REGLAGES.version && r.accent === 'bleu') r = Object.assign({}, r, { accent: 'jaune' });
  const parmi = (...valeurs) => v => valeurs.includes(v);
  const ouiNon = parmi(true, false);
  const valides = {
    theme: parmi('sombre', 'clair'), accent: parmi(...Object.keys(ACCENTS)), demarrage: parmi('accueil', 'calendrier', 'analyse'),
    total: parmi('mois', 'an'), tri: parmi('date', 'prix', 'nom'), finis: ouiNon, masquer: ouiNon,
    devise: parmi(...DEVISES.map(d => d[0])), budget: v => Number.isFinite(v) && v >= 0 && v < 1e7,
    rythme: parmi(...RYTHMES.map(x => x[0])), rappelNouveau: ouiNon,
    rappels: ouiNon, jours: parmi(0, 1, 2, 7), heure: v => Number.isInteger(v) && v >= 0 && v < 24, prixRappel: ouiNon
  };
  const bons = Object.assign({}, reglages);
  for (const cle in valides) if (r && valides[cle](r[cle])) bons[cle] = r[cle];
  return bons;
}
function enregistrerReglages() {
  localStorage.setItem('reglages', JSON.stringify(reglages));
  appliquerTheme();
  planifier();
}
function appliquerTheme() {
  const page = document.documentElement;
  const [fond, texte, lien] = ACCENTS[reglages.accent][reglages.theme];
  page.setAttribute('data-theme', reglages.theme);
  page.style.setProperty('--accent', fond);
  page.style.setProperty('--sur-accent', texte);
  page.style.setProperty('--lien', lien || fond);
  if (window.Android) Android.apparence(reglages.theme === 'clair');
}

function enregistrer() {
  localStorage.setItem(CLE, JSON.stringify(abos));
  planifier();
}
function planifier() {
  if (window.Android) Android.planifier(JSON.stringify(rappels(abos)));
}
const actifs = () => abos.filter(a => a.statut !== 'fini');
const parDate = (a, b) => (prochaine(a) || 9e15) - (prochaine(b) || 9e15);
const TRIS = { date: parDate, prix: (a, b) => parMois(b) - parMois(a), nom: (a, b) => a.nom.localeCompare(b.nom, 'fr') };
const montant = n => reglages.masquer ? '••••' : enDevise(n);
const lirePrix = s => s.replace(/[\s€$£]/g, '').replace(',', '.');
const estPrix = s => /^\d+(\.\d{1,2})?$/.test(s);

// --- Petits outils d'affichage -------------------------------------------

// h('div', {class: 'x', onclick: f}, enfant, 'texte'…). Le texte n'est jamais lu comme du HTML.
function h(balise, attributs, ...enfants) {
  const e = document.createElement(balise);
  for (const [nom, v] of Object.entries(attributs || {})) {
    if (nom.startsWith('on')) e[nom] = v;
    else if (nom === 'style') e.style.cssText = v;
    else if (v !== false && v != null) e.setAttribute(nom, v);
  }
  e.append(...enfants.flat(Infinity).filter(x => x || x === 0));
  if (balise === 'button' && !e.hasAttribute('type')) e.type = 'button';
  return e;
}
function dessin(nom, taille = 24) {
  const t = document.createElement('template');
  t.innerHTML = `<svg aria-hidden="true" width="${taille}" height="${taille}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round">${SVG[nom] || ICONES[nom][3]}</svg>`;
  return t.content.firstChild;
}
const tuile = (abo, grande) => h('span', { class: grande ? 'astre' : 'tuile', style: `--teinte:${vive(abo)}` },
  h('span', {}, abo.lettres ? h('b', {}, abo.lettres) : dessin(icone(abo), grande ? 40 : 22)));
const rond = (nom, label, onclick, cls = '') => h('button', { class: 'rond ' + cls, 'aria-label': label, onclick }, dessin(nom));

// Groupe de boutons dont un seul est actif ; range la valeur choisie dans objet[cle]
function groupe(objet, cle, options, apres) {
  const boutons = options.map(([valeur, texte]) => h('button', { 'aria-pressed': String(objet[cle] === valeur), onclick: e => {
    objet[cle] = valeur;
    boutons.forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget)));
    if (apres) apres();
  } }, texte));
  return h('div', { class: 'choix' }, boutons);
}
// Ouvre une fenêtre par-dessus l'écran ; une seule à la fois
function dialogue(cls, titre, ...contenu) {
  if (fenetre) fenetre.close();
  const popup = h('dialog', { class: 'popup ' + cls, 'aria-label': titre, onclose: () => { popup.remove(); if (fenetre === popup) fenetre = null; }, onclick: e => { if (e.target === popup) popup.close(); } }, contenu);
  document.body.append(popup);
  fenetre = popup;
  popup.showModal();
  return popup;
}
// Petite fenêtre de message ; avec faire, demande une confirmation
function message(titre, texte, action, faire) {
  const popup = dialogue('petite', titre,
    h('h2', {}, titre), h('p', { class: 'doux' }, texte),
    h('div', { class: 'bas' },
      h('button', { class: 'gros accent', onclick: () => { popup.close(); if (faire) faire(); } }, action),
      faire && h('button', { class: 'gros', onclick: () => popup.close() }, 'Annuler')));
}

function ligne(abo, sous, montant, sousMontant, cls = '') {
  return h('li', {}, h('button', { class: 'ligne ' + cls, onclick: () => ouvrir('detail', abo.id) },
    tuile(abo),
    h('span', { class: 'nom' }, abo.nom, sous),
    h('span', { class: 'prix' }, montant, sousMontant && h('small', {}, sousMontant))));
}

// --- Navigation ----------------------------------------------------------

let vue = { nom: reglages.demarrage };
let onglet = reglages.demarrage;
let pile = []; // écrans à retrouver avec Retour, avec leur position
let fenetre = null; // fenêtre ouverte par-dessus l'écran
let nouvelle = ''; // version à proposer dès que l'écran est libre
let plusTard = ''; // version refusée, plus proposée jusqu'au prochain lancement
let cherchee = 0; // heure de la dernière recherche de mise à jour
let moisVu = 0; // décalage du calendrier par rapport au mois en cours
let parGroupe = false; // accueil : groupes au lieu du ciel

function ouvrir(nom, id) {
  if (ECRANS[nom].onglet) {
    onglet = nom;
    pile = [];
  } else pile.push(Object.assign({}, vue, { y: window.scrollY }));
  remplacer(nom, id);
}
// Change d'écran sans garder l'actuel dans la pile
function remplacer(nom, id) {
  vue = { nom, id };
  afficher();
  window.scrollTo(0, 0);
}
function afficher() {
  const e = ECRANS[vue.nom];
  $('ecran').className = e.onglet ? '' : 'plein ' + vue.nom;
  $('ecran').replaceChildren(...e.contenu(abos.find(a => a.id === vue.id)).flat(Infinity).filter(Boolean));
  $('onglets').hidden = !e.onglet;
  $('onglets').replaceChildren(...[['accueil', 'Accueil', 'maison'], ['calendrier', 'Calendrier', 'calendrier'], ['analyse', 'Analyse', 'analyse'], ['parametres', 'Paramètres', 'reglages']]
    .map(([nom, texte, d]) => h('button', { 'aria-current': onglet === nom && 'page', onclick: () => ouvrir(nom) }, dessin(d), texte)));
  proposerMiseAJour();
}
// Appelée par le bouton Retour d'Android. Renvoie false quand il faut quitter.
function retour() {
  if (fenetre) { fenetre.close(); return true; }
  if (pile.length) {
    vue = pile.pop();
    afficher();
    window.scrollTo(0, vue.y);
  } else if (vue.nom !== 'accueil' && ECRANS[vue.nom].onglet) ouvrir('accueil');
  else return false;
  return true;
}

// --- Écrans --------------------------------------------------------------

const compter = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
const boutonPlus = () => rond('plus', 'Ajouter un abonnement', () => ouvrir('ajout'), 'accent');
const pourCiel = abo => ({ nom: abo.nom, prix: montant(prix(abo)), taille: parMois(abo), couleur: vive(abo) });

// Répartit les abonnements, du prochain au dernier, dans les constellations du ciel
function morceaux() {
  const tous = actifs().sort(parDate);
  let debut = 0;
  return decouper(tous.length).map((n, k) => ({ n, k, nom: nomCiel(n), abos: tous.slice(debut, debut += n) }));
}
const GROUPE_DE = {};
for (const g in GROUPES) for (const i in GROUPES[g]) GROUPE_DE[i] = g;
const groupeDe = abo => GROUPE_DE[icone(abo)];

function sousPrix(abo) {
  if (abo.statut === 'resilier') return h('small', { class: 'rouge' }, 'À résilier');
  return abo.rythme === 'Par mois' ? '' : abo.rythme.toLowerCase();
}
function ligneProchaine(abo) {
  const d = prochaine(abo);
  return ligne(abo, h('small', {}, d ? dans(d) : 'Date à compléter'), montant(prix(abo)), sousPrix(abo));
}

function accueil() {
  const haut = h('div', { class: 'haut' }, h('h1', {}, 'Abonaute'), boutonPlus());
  if (!abos.length) {
    return [haut, h('div', { class: 'scene' }, svg(390, 380, poussiere(60, 390, 380) + `<g transform="translate(0 20)">${pointilles(20, 390, 250, 30, 20)}</g>` + abonaute('translate(115 190) scale(1.6)', SALUE))),
      h('div', { class: 'vide' }, h('h2', {}, 'Ton ciel est vide'),
        h('p', {}, "Ajoute un premier abonnement pour allumer l'Étoile polaire. Chaque ajout dessine une nouvelle constellation."),
        h('button', { class: 'gros accent', onclick: () => ouvrir('ajout') }, 'Ajouter un abonnement'),
        h('button', { class: 'gros', onclick: () => ouvrir('tutoReleve') }, 'Importer un relevé de banque'),
        h('button', { class: 'gros', onclick: choisirSauvegarde }, 'Restaurer une sauvegarde'))];
  }
  const liste = actifs().sort(parDate);
  const total = somme(liste);
  const urgent = liste.filter(a => a.statut === 'resilier');
  const parAn = reglages.total === 'an';
  const reste = reglages.budget - total;
  const semaine = liste.filter(a => prochaine(a) && ecart(prochaine(a)) <= 7);
  const basculer = oui => () => { parGroupe = oui; afficher(); };
  return [haut,
    h('p', { class: 'total' }, montant(parAn ? total * 12 : total)),
    h('p', { class: 'sous-total' }, `${parAn ? 'par an' : 'par mois'}, ${compter(liste.length, 'abonnement')}`),
    reglages.budget > 0 && h('div', { class: 'budget' + (reste < -.004 ? ' depasse' : '') },
      h('div', { class: 'jauge', 'aria-hidden': 'true' }, h('span', { style: `width:${Math.min(100, total / reglages.budget * 100)}%` })),
      reste < -.004 ? `Maximum dépassé de ${montant(-reste)} par mois` : `Il reste ${montant(Math.max(0, reste))} sur ton maximum de ${montant(reglages.budget)} par mois`),
    urgent[0] && h('div', { class: 'alerte' }, dessin('cloche'),
      h('span', {}, `Résilie ${urgent[0].nom}` + (prochaine(urgent[0]) ? ` avant le ${dateLongue(prochaine(urgent[0]))}` : '') + (urgent.length > 1 ? `, et ${urgent.length - 1} autre${urgent.length > 2 ? 's' : ''}` : '')),
      h('button', { onclick: () => ouvrir('detail', urgent[0].id) }, 'Voir')),
    liste.length > 0 && !parGroupe && ciel(),
    liste.length > 0 && h('div', { class: 'choix' }, [['Constellation', false], ['Par groupe', true]]
      .map(([texte, oui]) => h('button', { 'aria-pressed': String(parGroupe === oui), onclick: basculer(oui) }, texte))),
    liste.length > 0 && parGroupe && groupes(liste),
    liste.length > 0 && !parGroupe && [
      h('h2', {}, semaine.length ? 'Cette semaine' : 'Prochains prélèvements'),
      h('ul', { class: 'traits' }, (semaine.length ? semaine : liste).slice(0, 3).map(ligneProchaine))],
    !liste.length && h('p', { class: 'vide' }, 'Toutes tes étoiles sont éteintes : aucun abonnement en cours.'),
    h('button', { class: 'lien', onclick: () => ouvrir('liste') }, liste.length > 1 ? `Voir les ${liste.length} abonnements` : 'Voir la liste')
  ];
}

// Le ciel de l'accueil : une grande figure, ou plusieurs quand il y a plus de 23 abonnements
function ciel() {
  const m = morceaux();
  if (m.length === 1) {
    return h('div', { class: 'un-ciel' },
      constellation(m[0].abos.map(pourCiel), { noms: 3, poussiere: 45, toucher: i => etoileTouchee(m[0].abos[i], m[0].nom), titre: `${m[0].nom} : ${compter(m[0].n, 'abonnement')}` }),
      h('p', {}, m[0].nom));
  }
  return h('div', { class: 'cieux' }, m.map(({ n, k, nom, abos }) => h('button', { class: !k || (k === m.length - 1 && k % 2) ? 'large' : '', onclick: () => ouvrir('constellation', k) },
    constellation(abos.map(pourCiel), !k ? { l: 350, h: 220, z: .8, mx: 20, my: 20 } : { l: 168, h: 120, z: .5, mx: 16, my: 14, sansJaune: true }),
    h('b', {}, nom), h('small', {}, compter(n, 'abonnement')))));
}

function etoileTouchee(abo, nom) {
  const d = prochaine(abo);
  const popup = dialogue('feuille', abo.nom,
    h('div', { class: 'ligne' }, tuile(abo), h('span', { class: 'nom' }, abo.nom, h('small', {}, (d ? dans(d) : 'Date à compléter') + `, étoile de : ${nom}`)), h('span', { class: 'prix' }, montant(prix(abo)))),
    h('div', { class: 'deux' },
      h('button', { class: 'gros', onclick: () => popup.close() }, 'Fermer'),
      h('button', { class: 'gros accent', onclick: () => { popup.close(); ouvrir('detail', abo.id); } }, 'Voir le détail')));
}

function groupes(liste) {
  const par = {};
  liste.forEach(a => (par[groupeDe(a)] = par[groupeDe(a)] || []).push(a));
  return h('div', { class: 'groupes' }, Object.entries(par).sort((a, b) => somme(b[1]) - somme(a[1])).map(([nom, siens]) => {
    const n = decouper(siens.length)[0];
    return h('button', { onclick: () => ouvrir('liste', { groupe: nom }) },
      constellation(siens.slice(0, n).map(pourCiel), { l: 150, h: 96, mx: 22, my: 16, z: .7, sansJaune: true }),
      h('b', {}, nom), h('small', {}, `${nomsCiel(siens.length)}, ${compter(siens.length, 'étoile')}`), h('strong', {}, montant(somme(siens))));
  }));
}

// Une constellation en grand, quand le ciel en contient plusieurs
function ouvrirCiel() {
  const m = morceaux();
  if (!m.length) return [h('div', { class: 'haut' }, rond('retour', 'Retour', retour), h('h1', {}, 'Ciel vide'))];
  const k = Math.min(vue.id, m.length - 1), c = m[k];
  const aller = pas => { if (m[k + pas]) remplacer('constellation', k + pas); };
  let x0 = null, y0 = 0;
  return [
    h('div', { class: 'haut' }, rond('retour', 'Retour', retour), h('h1', {}, c.nom)),
    h('p', { class: 'sous-total' }, k ? compter(c.n, 'abonnement') : `Tes ${c.n} prochains prélèvements`),
    h('div', { class: 'un-ciel', ontouchstart: e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, ontouchend: e => {
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) aller(dx < 0 ? 1 : -1);
    } }, constellation(c.abos.map(pourCiel), { h: 330, noms: 2, mx: 50, my: 34, poussiere: 50, sansJaune: k > 0, toucher: i => etoileTouchee(c.abos[i], c.nom), titre: `${c.nom} : ${compter(c.n, 'abonnement')}` })),
    m.length > 1 && h('div', { class: 'pages' },
      h('button', { class: 'rond', 'aria-label': 'Constellation précédente', disabled: !k && '', onclick: () => aller(-1) }, dessin('retour')),
      h('span', { role: 'img', 'aria-label': `Constellation ${k + 1} sur ${m.length}` }, m.map((_, i) => h('i', { class: i === k ? 'ici' : '' }))),
      h('button', { class: 'rond', 'aria-label': 'Constellation suivante', disabled: k === m.length - 1 && '', onclick: () => aller(1) }, dessin('suite'))),
    h('ul', { class: 'traits' }, c.abos.map(ligneProchaine))
  ];
}

function liste() {
  const groupe = vue.id && vue.id.groupe;
  const garder = a => !groupe || groupeDe(a) === groupe;
  const enCours = actifs().filter(garder);
  const finis = reglages.finis ? abos.filter(a => a.statut === 'fini' && garder(a)) : [];
  const simple = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const resultat = h('div', {});
  const champ = h('input', { type: 'search', autocomplete: 'off', placeholder: "Nom de l'abonnement", value: vue.cherche || '', oninput: () => { vue.cherche = champ.value; montrer(); } });
  const section = (titre, siens, faire, total) => siens.length > 0 && [
    h('h2', { class: 'avec-total' }, titre, total && h('small', {}, montant(siens.reduce((s, a) => s + prix(a), 0)))),
    h('ul', { class: 'traits' }, siens.map(faire))];
  const montrer = () => {
    const mot = simple(champ.value), ok = a => simple(a.nom).includes(mot);
    const L = enCours.filter(ok).sort(TRIS[reglages.tri]), F = finis.filter(ok);
    const jours = a => prochaine(a) ? ecart(prochaine(a)) : Infinity;
    const blocs = reglages.tri === 'date' ? [
      section('Cette semaine', L.filter(a => jours(a) <= 7), ligneProchaine, true),
      section('Dans les 30 jours', L.filter(a => jours(a) > 7 && jours(a) <= 30), ligneProchaine, true),
      section('Plus tard', L.filter(a => jours(a) > 30), ligneProchaine, true)]
      : [section(reglages.tri === 'prix' ? 'Du plus cher au moins cher' : 'De A à Z', L, ligneProchaine)];
    blocs.push(section('Étoiles éteintes', F, a => ligne(a, h('small', {}, a.fin ? `Résilié le ${dateLongue(lire(a.fin))}` : 'Résilié'), montant(prix(a)), '', 'eteint')));
    resultat.replaceChildren(...blocs.flat(2).filter(Boolean));
    if (!L.length && !F.length) resultat.replaceChildren(h('p', { class: 'note' }, mot ? 'Aucun abonnement à ce nom.' : 'Aucun abonnement.'));
  };
  montrer();
  return [
    h('div', { class: 'haut' }, rond('retour', 'Retour', retour), h('h1', {}, groupe || compter(enCours.length, 'abonnement')), boutonPlus()),
    h('label', { class: 'champ' }, 'Chercher', champ),
    h('div', { class: 'puces' }, Object.entries({ date: 'Date', prix: 'Prix', nom: 'Nom' }).map(([cle, texte]) => h('button', { class: 'puce', 'aria-pressed': String(reglages.tri === cle), onclick: e => {
      reglages.tri = cle;
      enregistrerReglages();
      e.currentTarget.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget)));
      montrer();
    } }, texte))),
    resultat
  ];
}

function changerStatut(abo, statut) {
  const jourMeme = iso(aujourdhui());
  if (statut === 'fini') abo.fin = jourMeme;
  else if (abo.statut === 'fini') { // repris : on retient la pause pour ne pas la compter dans l'analyse
    if (abo.fin && abo.fin < jourMeme) abo.pauses = [...(abo.pauses || []), { du: abo.fin, au: jourMeme }];
    delete abo.fin;
  }
  abo.statut = statut;
  enregistrer();
}

function detail(abo) {
  const d = prochaine(abo);
  const statut = s => () => { changerStatut(abo, s); afficher(); };
  const info = (nom, valeur, cls) => h('li', {}, h('span', { class: 'doux' }, nom), h('b', { class: cls }, valeur));
  let sur = false;
  const supprimer = h('button', { class: 'gros discret', onclick: () => {
    if (!sur) { sur = true; supprimer.textContent = 'Appuie encore pour supprimer'; return; }
    abos = abos.filter(a => a !== abo);
    enregistrer();
    retour();
  } }, 'Supprimer');
  const fini = abo.statut === 'fini', resilier = abo.statut === 'resilier';
  const paye = prelevements(abo, lire(debutDe(abo) || iso(aujourdhui())), aujourdhui());
  return [
    h('div', { class: 'haut' }, rond('retour', 'Retour', retour), h('i'), rond('crayon', 'Modifier', () => ouvrir('ajout', abo.id))),
    h('div', { class: 'fiche' + (fini ? ' eteinte' : '') },
      svg(390, 170, poussiere(30, 390, 170, [[110, 0, 280, 170]]) + '<path class="trait" stroke-width="2.5" d="M24 130L195 85L366 34"/>' + cercle(24, 130, 6, 'class="etoile"') + cercle(366, 34, 6, 'class="etoile"')),
      tuile(abo, true), h('h1', {}, abo.nom), h('p', { class: 'montant' }, montant(prix(abo))), h('p', { class: 'doux' }, abo.rythme.toLowerCase())),
    h('ul', { class: 'infos' },
      !fini && info('Prochain prélèvement', d ? quand(d) : 'À compléter'),
      info('Coût sur un an', montant(parMois(abo) * 12)),
      paye.length > 0 && info(`Payé depuis le ${lire(debutDe(abo)).toLocaleDateString('fr-FR')}`, montant(paye.reduce((s, p) => s + p.prix, 0))),
      !fini && info('Rappel', !reglages.rappels ? 'Désactivé' : abo.rappel === false ? 'Non' : avant()),
      fini && abo.fin && info('Résilié le', dateLongue(lire(abo.fin))),
      info('État', fini ? 'Résilié' : resilier ? 'À résilier' : 'Actif', resilier && 'rouge')),
    !fini && h('p', { class: 'note' }, resilier && d ? `Résilie-le avant le ${dateLongue(d)} pour ne pas payer la prochaine fois.` : `Sans lui, tu paierais ${montant(Math.max(0, somme(actifs()) - parMois(abo)))} par mois.`),
    h('div', { class: 'bas' },
      fini ? h('button', { class: 'gros accent', onclick: statut('') }, 'Rallumer cette étoile')
        : resilier ? [h('button', { class: 'gros accent', onclick: () => { changerStatut(abo, 'fini'); remplacer('parti', abo.id); } }, "C'est résilié"), h('button', { class: 'gros', onclick: statut('') }, 'Je le garde')]
          : h('button', { class: 'gros accent', onclick: statut('resilier') }, 'Je veux le résilier'),
      supprimer)
  ];
}

// Juste après une résiliation
function parti(abo) {
  const reste = actifs();
  return [
    h('div', { class: 'scene' }, svg(390, 400, poussiere(60, 390, 400) + '<path class="filante" d="M212 238Q268 212 300 136"/>' + etoile(306, 88, 40) + abonaute('rotate(-8 130 276) translate(24 142) scale(2.4)'))),
    h('div', { class: 'vide' }, h('h1', {}, `${abo.nom} a filé`),
      h('p', {}, 'Tu gardes ', h('b', { class: 'gain' }, montant(parMois(abo) * 12)), ' par an.'),
      h('p', {}, reste.length ? `Avec ${compter(reste.length, 'abonnement')}, ton ciel devient : ${nomsCiel(reste.length)}, pour ${montant(somme(reste))} par mois.` : "Tu n'as plus aucun abonnement en cours.")),
    h('div', { class: 'bas' },
      h('button', { class: 'gros accent', onclick: () => ouvrir('accueil') }, "Retour à l'accueil"),
      h('button', { class: 'gros discret neutre', onclick: () => { changerStatut(abo, ''); remplacer('detail', abo.id); } }, 'Annuler, je le garde'))
  ];
}

function ajout(abo) {
  const choix = {
    rythme: abo ? abo.rythme : reglages.rythme, rappel: abo ? abo.rappel !== false : reglages.rappelNouveau,
    icone: abo ? icone(abo) : 'video', couleur: abo && abo.couleur || '', lettres: abo && abo.lettres || ''
  };
  const fini = abo && abo.statut === 'fini';
  const dateAffichee = abo && prochaine(abo) ? iso(prochaine(abo)) : '';
  const champPrix = h('input', { inputmode: 'decimal', placeholder: enDevise(0), autocomplete: 'off', maxlength: 10, value: abo ? String(abo.prix).replace('.', ',') : null, oninput: () => montrerPasse() });
  const champNom = h('input', { maxlength: 40, autocomplete: 'off', value: abo ? abo.nom : null });
  // Sans autre choix, le prélèvement tombe le jour de l'inscription
  const dateParDefaut = dateAffichee || iso(aujourdhui());
  const champDate = h('input', { type: 'date', value: dateParDefaut });
  const champDepuis = h('input', { type: 'date', max: iso(aujourdhui()), value: abo && abo.depuis || null });
  const champFin = h('input', { type: 'date', max: iso(aujourdhui()), value: abo && abo.fin || null });
  const erreur = h('p', { class: 'erreur', role: 'alert' });
  const logo = h('button', { class: 'choix-logo', 'aria-haspopup': 'dialog', onclick: () => choisirLogo(choix, () => montrerLogo()) });
  const apercu = h('div', { class: 'apercu', 'aria-hidden': 'true' });
  const montrerLogo = () => {
    apercu.replaceChildren(tuile(choix, true));
    logo.replaceChildren(tuile(choix), h('span', {}, 'Logo et couleur', h('small', {}, choix.lettres ? 'Lettres' : ICONES[choix.icone][0])), dessin('suite'));
  };
  montrerLogo();

  // Prix ou rythme modifié : faut-il garder l'ancien pour les mois déjà payés ?
  const passe = { garder: true };
  const change = () => abo && (Number(lirePrix(champPrix.value)) !== prix(abo) || choix.rythme !== abo.rythme);
  const question = h('div', { class: 'question', hidden: '' }, h('p', { class: 'doux' }, 'Pour les mois déjà payés'),
    groupe(passe, 'garder', [[true, 'Ne rien changer'], [false, 'Corriger aussi']]));
  const montrerPasse = () => { question.hidden = !change(); };

  const rappel = h('button', { class: 'bascule', role: 'switch', 'aria-checked': String(choix.rappel), onclick: () => {
    choix.rappel = !choix.rappel;
    rappel.setAttribute('aria-checked', String(choix.rappel));
  } }, reglages.rappels ? `Me prévenir ${avant()}` : 'Rappel (désactivé dans les paramètres)', h('i'));

  const valider = e => {
    e.preventDefault();
    const nom = champNom.value.trim();
    const texte = lirePrix(champPrix.value);
    if (!estPrix(texte)) { erreur.textContent = 'Écris un prix, par exemple 8,99.'; champPrix.focus(); return; }
    if (!nom) { erreur.textContent = "Écris le nom de l'abonnement."; champNom.focus(); return; }
    const jourMeme = iso(aujourdhui()), date = champDate.value || dateParDefaut, depuis = champDepuis.value;
    if (depuis > jourMeme) { erreur.textContent = '« Abonné depuis » ne peut pas être dans le futur.'; champDepuis.focus(); return; }
    if (fini && champFin.value > jourMeme) { erreur.textContent = 'La date de résiliation ne peut pas être dans le futur.'; champFin.focus(); return; }
    const cible = abo || { id: Date.now().toString(36), statut: '' };
    // Date inchangée : on garde la date d'origine (un abo du 31 reste au 31)
    const memeDate = abo && date === dateAffichee && abo.rythme === choix.rythme;
    const nouvelleDate = memeDate ? abo.date : date;
    if (change() && passe.garder && abo.date) {
      const versions = abo.avant || [], derniere = versions[versions.length - 1];
      // Deux changements le même jour : l'ancien prix est déjà retenu
      if (!derniere || derniere.jusqua < jourMeme) abo.avant = [...versions, { jusqua: jourMeme, prix: String(abo.prix), rythme: abo.rythme, date: abo.date }];
    } else if (change()) delete abo.avant;
    const premier = abo && (abo.debut || abo.date);
    cible.debut = premier && premier < nouvelleDate ? premier : nouvelleDate;
    Object.assign(cible, choix, { nom, prix: texte, date: nouvelleDate });
    if (depuis) cible.depuis = depuis; else delete cible.depuis;
    if (fini) { if (champFin.value) cible.fin = champFin.value; else delete cible.fin; }
    if (!abo) abos.push(cible);
    enregistrer();
    if (choix.rappel && reglages.rappels && window.Android) Android.demanderNotifications();
    if (abo) retour(); else ouvrir('accueil');
  };
  return [
    h('div', { class: 'haut' }, rond('fermer', 'Fermer', retour), h('h1', {}, abo ? 'Modifier' : 'Nouvelle étoile')),
    apercu,
    h('form', { onsubmit: valider, novalidate: '' },
      h('label', { class: 'saisie-prix' }, 'Prix', champPrix),
      groupe(choix, 'rythme', RYTHMES, () => montrerPasse()),
      question,
      h('label', { class: 'champ' }, 'Nom', champNom),
      !fini && h('label', { class: 'champ' }, abo ? 'Prochain prélèvement' : "Jour du prélèvement (aujourd'hui par défaut)", champDate),
      h('label', { class: 'champ' }, "Abonné depuis (facultatif, pour l'analyse)", champDepuis),
      fini && h('label', { class: 'champ' }, "Résilié le (pour l'analyse)", champFin),
      logo,
      !fini && rappel,
      h('div', { class: 'bas' }, erreur, h('button', { class: 'gros accent', type: 'submit' }, abo ? 'Enregistrer' : "Allumer l'étoile")))
  ];
}

// Popup : logo ou lettres, et couleur. Ne modifie choix qu'en validant.
function choisirLogo(choix, fini) {
  const essai = { icone: choix.icone, couleur: choix.couleur, lettres: choix.lettres };
  const simple = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/œ/g, 'oe').trim();
  const apercu = h('div', { class: 'apercu' });

  // Couleurs
  const pastilles = PALETTE.map((c, i) => h('button', { class: 'pastille', style: `background:${c}`, 'aria-label': `Couleur ${i + 1}`, onclick: () => { essai.couleur = c; regler(); maj(); } }));
  const auto = h('button', { class: 'puce', onclick: () => { essai.couleur = ''; regler(); maj(); } }, "Couleur d'origine");
  const perso = h('button', { class: 'puce', 'aria-expanded': 'false', onclick: () => {
    curseurs.hidden = !curseurs.hidden;
    perso.setAttribute('aria-expanded', String(!curseurs.hidden));
  } }, 'Personnaliser');
  const curseur = (nom, max) => h('input', { type: 'range', min: 0, max, 'aria-label': nom, oninput: () => {
    essai.couleur = depuisHsl(+teinte.value, +vivacite.value, +clarte.value);
    maj();
  } });
  const teinte = curseur('Teinte', 359), vivacite = curseur('Vivacité', 100), clarte = curseur('Clarté', 100);
  const curseurs = h('div', { class: 'curseurs', hidden: '' },
    [['Teinte', teinte], ['Vivacité', vivacite], ['Clarté', clarte]].map(([nom, c]) => h('label', {}, nom, c)));
  const regler = () => [teinte.value, vivacite.value, clarte.value] = versHsl(couleur(essai));

  // Logos
  const lettres = h('input', { maxlength: 3, autocomplete: 'off', placeholder: 'Ex. : N, TV, C+', value: essai.lettres, oninput: () => { essai.lettres = lettres.value.trim(); maj(); } });
  const boutons = {};
  const groupes = Object.entries(GROUPES).map(([titre, logos]) => h('section', {}, h('h3', {}, titre),
    h('div', { class: 'icones' }, Object.keys(logos).map(n => boutons[n] = h('button', { 'aria-label': logos[n][0], title: logos[n][0], onclick: () => {
      essai.icone = n;
      essai.lettres = lettres.value = '';
      if (!essai.couleur) regler();
      maj();
    } }, tuile({ icone: n }))))));
  const rien = h('p', { class: 'note', hidden: '' }, 'Aucun logo trouvé. Essaie un autre mot, ou écris des lettres.');
  const recherche = h('input', { type: 'search', autocomplete: 'off', placeholder: 'Film, sport, banque…', oninput: () => {
    const mots = simple(recherche.value).split(/\s+/);
    groupes.forEach((section, i) => {
      const [titre, logos] = Object.entries(GROUPES)[i];
      let visibles = 0;
      Object.keys(logos).forEach(n => {
        const texte = ' ' + simple(`${titre} ${logos[n][0]} ${logos[n][2]}`);
        const ok = mots.every(m => texte.includes(' ' + m));
        boutons[n].hidden = !ok;
        if (ok) visibles++;
      });
      section.hidden = !visibles;
    });
    rien.hidden = groupes.some(s => !s.hidden);
  } });

  const maj = () => {
    apercu.replaceChildren(tuile(essai, true));
    pastilles.forEach((p, i) => p.setAttribute('aria-pressed', String(essai.couleur === PALETTE[i])));
    auto.setAttribute('aria-pressed', String(!essai.couleur));
    Object.keys(boutons).forEach(n => boutons[n].setAttribute('aria-pressed', String(!essai.lettres && essai.icone === n)));
  };
  regler();
  maj();
  const popup = dialogue('', 'Logo et couleur',
    h('div', { class: 'popup-corps' },
      h('div', { class: 'haut' }, h('h2', {}, 'Logo et couleur'), rond('fermer', 'Fermer', () => popup.close())),
      apercu,
      h('div', { class: 'defile' },
        h('h3', {}, 'Couleur'),
        h('div', { class: 'palette' }, pastilles),
        h('div', { class: 'puces' }, auto, perso),
        curseurs,
        h('label', { class: 'champ' }, 'Lettres à la place du logo', lettres),
        h('label', { class: 'champ' }, 'Chercher un logo', recherche),
        rien, groupes),
      h('button', { class: 'gros accent', onclick: () => { Object.assign(choix, essai); popup.close(); fini(); } }, 'Choisir')));
}

// Conversions pour les curseurs : teinte 0-359, vivacité et clarté 0-100
function depuisHsl(t, s, l) {
  s /= 100; l /= 100;
  const f = n => {
    const k = (n + t / 30) % 12;
    return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0');
  };
  return '#' + f(0) + f(8) + f(4);
}
function versHsl(c) {
  const [r, v, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, v, b), min = Math.min(r, v, b), d = max - min, l = (max + min) / 2;
  const t = !d ? 0 : max === r ? (v - b) / d + 6 : max === v ? (b - r) / d + 2 : (r - v) / d + 4;
  return [t * 60 % 360, d ? d / (1 - Math.abs(2 * l - 1)) * 100 : 0, l * 100].map(Math.round);
}

const majuscule = t => t[0].toUpperCase() + t.slice(1);
const nomMois = (d, annee) => d.toLocaleDateString('fr-FR', annee ? { month: 'long', year: 'numeric' } : { month: 'long' });
const premierDuMois = d => new Date(d.getFullYear(), d.getMonth(), 1);

function calendrier() {
  const debut = plusMois(premierDuMois(aujourdhui()), moisVu);
  const fin = new Date(debut.getFullYear(), debut.getMonth() + 1, 0);
  const prevus = abos.flatMap(abo => prelevements(abo, debut, fin)).sort((x, y) => x.d - y.d);
  const bouger = n => () => { moisVu += n; afficher(); };
  const cases = [...'LMMJVSD'].map(l => h('b', { 'aria-hidden': 'true' }, l));
  for (let i = 0; i < (debut.getDay() + 6) % 7; i++) cases.push(h('div'));
  for (let n = 1; n <= fin.getDate(); n++) {
    const d = new Date(debut.getFullYear(), debut.getMonth(), n);
    const du = prevus.filter(p => +p.d === +d);
    const taille = Math.min(16, 9 + Math.sqrt(du.reduce((s, p) => s + p.prix, 0)) * .8);
    cases.push(h('div', { class: 'jour' + (ecart(d) === 0 ? ' auj' : '') + (du.length ? ' plein-jour' : '') },
      svg(34, 34, du.length ? etoile(17, 17, taille) : cercle(17, 17, 3, 'class="creux"'), '', 'point'),
      h('span', {}, String(n))));
  }
  return [
    h('div', { class: 'mois' }, rond('retour', 'Mois précédent', bouger(-1)), h('h1', {}, majuscule(nomMois(debut, true))), rond('suite', 'Mois suivant', bouger(1))),
    h('p', { class: 'sous-mois' }, prevus.length ? `${compter(prevus.length, 'prélèvement')}, ${montant(prevus.reduce((s, p) => s + p.prix, 0))}` : 'Aucun prélèvement ce mois-là'),
    h('div', { class: 'grille' }, cases),
    prevus.length > 0 && h('div', { class: 'separateur' }, svg(14, 14, etoile(7, 7, 7), '', '')),
    h('ul', { class: 'traits' }, prevus.map(p => ligne(p.abo, h('small', {}, dateLongue(p.d)), montant(p.prix), '', p.d < aujourdhui() ? 'eteint' : '')))
  ];
}

// --- Analyse par période -------------------------------------------------

let periode = 'annee';
let dates = null; // { du, au } choisis par l'utilisateur
const premierJour = () => abos.map(debutDe).filter(Boolean).map(lire).reduce((a, b) => a < b ? a : b, aujourdhui());

function analyse() {
  const haut = h('div', { class: 'haut' }, h('h1', {}, 'Analyse'));
  if (!abos.length) return [haut, h('p', { class: 'vide' }, 'Ajoute des abonnements pour voir où part ton argent.')];
  const jourMeme = aujourdhui(), an = jourMeme.getFullYear(), mois = premierDuMois(jourMeme);
  if (!dates) dates = { du: plusMois(mois, -5), au: jourMeme };
  const annee = a => bilan(abos, new Date(a, 0, 1), new Date(a, 11, 31));
  const moisEntier = d => bilan(abos, d, new Date(d.getFullYear(), d.getMonth() + 1, 0));
  const filtre = h('div', { class: 'choix filtre', role: 'group', 'aria-label': 'Période' },
    [['mois', 'Ce mois'], ['annee', 'Cette année'], ['derniere', 'Année dernière'], ['dates', 'Dates']]
      .map(([cle, texte]) => h('button', { 'aria-pressed': String(periode === cle), onclick: () => { periode = cle; afficher(); } }, texte)));
  const total = (b, texte) => [h('p', { class: 'total' }, montant(b.total)), h('p', { class: 'sous-total' }, texte)];
  // Compare deux totaux ; rien à dire si l'autre période est vide
  const comparer = (a, b, egal, phrase) => !b ? '' : Math.abs(a - b) < .005 ? egal : phrase(montant(Math.abs(a - b)), a > b ? 'de plus' : 'de moins');

  let b, contenu;
  if (periode === 'mois') {
    b = moisEntier(mois);
    const avantMois = plusMois(mois, -1), autre = moisEntier(avantMois).total;
    contenu = [total(b, `en ${nomMois(mois, true)}` + comparer(b.total, autre, `, autant qu'en ${nomMois(avantMois)}`, (n, sens) => `, soit ${n} ${sens} qu'en ${nomMois(avantMois)}`)),
      b.total > 0 && h('div', { class: 'payer' },
        h('div', { class: 'barre', 'aria-hidden': 'true' }, b.paye > 0 && h('span', { style: `flex:${b.paye}` }), b.venir > 0 && h('i', { style: `flex:${b.venir}` })),
        h('p', {}, h('b', {}, montant(b.paye)), 'Déjà payé'), h('p', {}, h('b', {}, montant(b.venir)), 'À venir'))];
  } else if (periode === 'annee') {
    b = annee(an);
    const enCours = somme(actifs()) * 12, gagner = somme(actifs().filter(a => a.statut === 'resilier')) * 12, gagne = somme(abos.filter(a => a.statut === 'fini')) * 12;
    contenu = [total(b, `en ${an}` + (b.venir > 0 ? `, dont ${montant(b.venir)} encore à venir d'ici le 31 décembre` : '')),
      barres(b),
      h('div', { class: 'cases' },
        h('div', { class: gagner > 0 ? '' : 'large' }, h('strong', {}, montant(enCours)), 'par an, si tu gardes tout'),
        gagner > 0 && h('div', {}, h('strong', {}, montant(gagner)), 'par an à gagner en résiliant ceux marqués'),
        gagne > 0 && h('div', { class: 'large' }, h('strong', {}, montant(gagne)), 'par an économisés grâce aux étoiles éteintes'))];
  } else if (periode === 'derniere') {
    b = annee(an - 1);
    const cette = annee(an).total;
    contenu = [total(b, `en ${an - 1}.` + (b.total ? comparer(cette, b.total, ` C'est autant en ${an}.`, (n, sens) => ` C'est ${n} ${sens} en ${an}.`) : '')), barres(b)];
  } else {
    b = bilan(abos, dates.du, dates.au);
    const bouton = (texte, cle) => h('button', { class: 'date', onclick: () => choisirDates(cle) }, h('span', {}, texte, h('b', {}, dates[cle].toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }))), dessin('calendrier', 20));
    contenu = [h('div', { class: 'deux' }, bouton('Du', 'du'), bouton('Au', 'au')),
      total(b, compter(b.nombre, 'prélèvement') + (b.venir > 0 && b.paye > 0 ? `, dont ${montant(b.venir)} encore à venir` : '')), barres(b)];
  }
  const max = b.parAbo.length ? b.parAbo[0].total : 0;
  return [haut, filtre, contenu,
    b.parAbo.length > 0 && h('h2', {}, 'Par abonnement'),
    !b.parAbo.length && h('p', { class: 'vide' }, 'Aucun prélèvement connu sur cette période. Pour compter le passé, ouvre un abonnement, touche le crayon et remplis « Abonné depuis ».'),
    h('ul', {}, b.parAbo.map(({ abo, nombre, total }) => {
      const li = ligne(abo, h('small', {}, compter(nombre, 'prélèvement') + (abo.statut === 'fini' ? ', résilié' : '')), montant(total), '');
      li.append(h('div', { class: 'jauge', 'aria-hidden': 'true' }, h('span', { style: `width:${max ? total / max * 100 : 0}%;background:${vive(abo)}` })));
      return li;
    }))
  ];
}

// Graphique mois par mois, ou année par année sur une longue période. Toucher une barre montre son montant.
function barres(b) {
  let L = b.mois.map(m => Object.assign({ nom: nomMois(m.debut, true), court: b.mois.length > 7 ? nomMois(m.debut)[0].toUpperCase() : m.debut.toLocaleDateString('fr-FR', { month: 'short' }) }, m));
  if (L.length < 2 || !b.total) return null;
  const parAnnee = L.length > 13;
  if (parAnnee) {
    const ans = {};
    L.forEach(m => {
      const a = m.debut.getFullYear(), x = ans[a] = ans[a] || { nom: `Année ${a}`, court: String(a), paye: 0, venir: 0 };
      x.paye += m.paye;
      x.venir += m.venir;
    });
    L = Object.values(ans);
  }
  const l = 350, bas = 150, haut = 28, pas = l / L.length, large = Math.min(24, pas - 6), tot = m => m.paye + m.venir;
  const max = Math.max(...L.map(tot)), y = v => v / max * (bas - haut);
  const barre = (x, sommet, hauteur, attributs) => {
    const r = Math.min(4, hauteur);
    return hauteur > 0 ? `<path ${attributs} d="M${chiffre(x)} ${chiffre(sommet + hauteur)}V${chiffre(sommet + r)}q0 ${-chiffre(r)} ${chiffre(r)} ${-chiffre(r)}h${chiffre(large - 2 * r)}q${chiffre(r)} 0 ${chiffre(r)} ${chiffre(r)}V${chiffre(sommet + hauteur)}z"/>` : '';
  };
  let choisi = L.findIndex(m => tot(m) === max);
  const boite = h('div', { class: 'graphique' });
  const montrer = () => {
    const dessinBarres = svg(l, 176, `<path class="axe" d="M0 ${bas}H${l}"/>` + L.map((m, i) => {
      const x = i * pas + (pas - large) / 2, hp = y(m.paye), hv = Math.max(0, y(m.venir) - (m.paye ? 2 : 0));
      const milieu = Math.min(l - 36, Math.max(36, x + large / 2));
      return `<g class="${i === choisi ? 'choisie' : ''}">${m.venir ? (m.paye ? `<rect class="paye" x="${chiffre(x)}" y="${chiffre(bas - hp)}" width="${chiffre(large)}" height="${chiffre(hp)}"/>` : '') + barre(x, bas - y(tot(m)), hv, 'class="venir"') : barre(x, bas - hp, hp, 'class="paye"')}${i === choisi ? `<text class="nom" x="${chiffre(milieu)}" y="${chiffre(bas - y(tot(m)) - 10)}" text-anchor="middle">${echapper(montant(tot(m)))}</text>` : ''}<text class="doux" x="${chiffre(x + large / 2)}" y="168" text-anchor="middle">${echapper(m.court)}</text></g>`;
    }).join(''), L.map(m => `${m.nom} : ${montant(tot(m))}`).join(', '), 'ciel barres');
    dessinBarres.onclick = e => {
      const cadre = dessinBarres.getBoundingClientRect();
      choisi = Math.max(0, Math.min(L.length - 1, Math.floor((e.clientX - cadre.left) / cadre.width * L.length)));
      montrer();
    };
    boite.replaceChildren(dessinBarres);
  };
  montrer();
  return [h('h2', {}, parAnnee ? 'Année par année' : 'Mois par mois'), boite,
    b.venir > 0 && b.paye > 0 && h('p', { class: 'legende' }, h('span', {}, h('i', { class: 'paye' }), 'Déjà payé'), h('span', {}, h('i', { class: 'venir' }), 'À venir'))];
}

// Calendrier pour choisir une période ; ne change rien avant « Voir cette période »
function choisirDates(cle) {
  const essai = { du: dates.du, au: dates.au };
  let actif = cle, vu = premierDuMois(essai[cle]);
  const corps = h('div', {});
  const raccourci = (texte, du) => h('button', { class: 'puce', onclick: () => { essai.du = du; essai.au = aujourdhui(); vu = premierDuMois(essai[actif]); montrer(); } }, texte);
  const montrer = () => {
    const nombre = new Date(vu.getFullYear(), vu.getMonth() + 1, 0).getDate();
    const jours = [...'LMMJVSD'].map(l => h('b', { 'aria-hidden': 'true' }, l));
    for (let i = 0; i < (vu.getDay() + 6) % 7; i++) jours.push(h('i'));
    for (let n = 1; n <= nombre; n++) {
      const d = new Date(vu.getFullYear(), vu.getMonth(), n), bout = +d === +essai.du || +d === +essai.au;
      jours.push(h('button', { class: bout ? 'bout' : d > essai.du && d < essai.au ? 'dedans' : '', 'aria-label': d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }), 'aria-pressed': String(bout), onclick: () => {
        essai[actif] = d;
        if (essai.du > essai.au) essai[actif === 'du' ? 'au' : 'du'] = d;
        actif = actif === 'du' ? 'au' : 'du';
        montrer();
      } }, String(n)));
    }
    const bord = (texte, c) => h('button', { class: 'date', 'aria-pressed': String(actif === c), onclick: () => { actif = c; vu = premierDuMois(essai[c]); montrer(); } }, h('span', {}, texte, h('b', {}, essai[c].toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }))));
    const bouger = n => () => { vu = plusMois(vu, n); montrer(); };
    corps.replaceChildren(
      h('div', { class: 'deux' }, bord('Du', 'du'), bord('Au', 'au')),
      h('div', { class: 'mois' }, rond('retour', 'Mois précédent', bouger(-1)), h('h2', {}, majuscule(nomMois(vu, true))), rond('suite', 'Mois suivant', bouger(1))),
      h('div', { class: 'jours' }, jours));
  };
  montrer();
  const auj = aujourdhui();
  const popup = dialogue('feuille', 'Choisir les dates', corps,
    h('div', { class: 'puces' }, raccourci('30 jours', jour(auj, -29)), raccourci('3 mois', jour(plusMois(auj, -3), 1)), raccourci('6 mois', jour(plusMois(auj, -6), 1)), raccourci('Tout', premierJour())),
    h('div', { class: 'deux tiers' },
      h('button', { class: 'gros', onclick: () => popup.close() }, 'Annuler'),
      h('button', { class: 'gros accent', onclick: () => { dates = essai; popup.close(); afficher(); } }, 'Voir cette période')));
}

function parametres() {
  const interrupteur = (texte, cle, apres) => {
    const b = h('button', { class: 'bascule', role: 'switch', 'aria-checked': String(reglages[cle]), onclick: () => {
      reglages[cle] = !reglages[cle];
      b.setAttribute('aria-checked', String(reglages[cle]));
      enregistrerReglages();
      if (apres) apres();
    } }, texte, h('i'));
    return b;
  };
  const liste = (texte, cle, options) => {
    const s = h('select', { onchange: () => { reglages[cle] = options[s.selectedIndex][0]; enregistrerReglages(); } },
      options.map(([valeur, nom]) => h('option', { selected: valeur === reglages[cle] && '' }, nom)));
    return h('label', { class: 'champ' }, texte, s);
  };
  const choix = (texte, cle, options) => [h('p', { class: 'doux' }, texte), groupe(reglages, cle, options, enregistrerReglages)];

  const pastilles = Object.entries(ACCENTS).map(([nom, a]) => h('button', { class: 'pastille', style: `background:${a.sombre[0]}`, 'aria-label': `Couleur ${nom}`, 'aria-pressed': String(reglages.accent === nom), onclick: e => {
    reglages.accent = nom;
    pastilles.forEach(p => p.setAttribute('aria-pressed', String(p === e.currentTarget)));
    enregistrerReglages();
  } }));
  const themes = [['sombre', 'Nuit'], ['clair', 'Jour']].map(([nom, texte]) => h('button', { class: 'theme ' + nom, 'aria-pressed': String(reglages.theme === nom), onclick: e => {
    reglages.theme = nom;
    themes.forEach(t => t.setAttribute('aria-pressed', String(t === e.currentTarget)));
    enregistrerReglages();
  } }, constellation(Array(7).fill({ nom: '', prix: '', taille: 6, couleur: 'transparent' }), { l: 150, h: 90, mx: 14, my: 14, z: .6 }), texte));
  const erreur = h('p', { class: 'erreur', role: 'alert' });
  const budget = h('input', { inputmode: 'decimal', autocomplete: 'off', maxlength: 10, placeholder: 'Pas de limite', value: reglages.budget ? String(reglages.budget).replace('.', ',') : null, oninput: () => {
    const texte = lirePrix(budget.value);
    const ok = !texte || estPrix(texte);
    erreur.textContent = ok ? '' : 'Écris un montant, par exemple 50.';
    if (!ok) return;
    reglages.budget = Number(texte);
    enregistrerReglages();
  } });
  return [
    h('div', { class: 'haut' }, h('h1', {}, 'Paramètres')),
    h('div', { class: 'reglages' },
      h('h2', {}, 'Apparence'),
      h('div', { class: 'themes' }, themes),
      h('p', { class: 'doux' }, "Couleur de l'étoile et des boutons"),
      h('div', { class: 'accents' }, pastilles),
      liste("À l'ouverture, afficher", 'demarrage', [['accueil', 'Accueil'], ['calendrier', 'Calendrier'], ['analyse', 'Analyse']]),

      h('h2', {}, 'Accueil'),
      choix('Total affiché en grand', 'total', [['mois', 'Par mois'], ['an', 'Par an']]),
      choix('Trier la liste par', 'tri', [['date', 'Date'], ['prix', 'Prix'], ['nom', 'Nom']]),
      interrupteur('Afficher les étoiles éteintes', 'finis'),
      interrupteur('Masquer les montants', 'masquer'),

      h('h2', {}, 'Argent'),
      liste('Monnaie affichée à côté des prix', 'devise', DEVISES),
      h('label', { class: 'champ' }, 'Maximum à dépenser en abonnements par mois', budget),
      erreur,

      h('h2', {}, 'Nouveaux abonnements'),
      choix('Rythme choisi au départ', 'rythme', RYTHMES),
      interrupteur('Rappel activé au départ', 'rappelNouveau'),

      h('h2', {}, 'Rappels'),
      interrupteur('Activer les rappels', 'rappels', () => {
        if (reglages.rappels && window.Android) Android.demanderNotifications();
        afficher();
      }),
      reglages.rappels && [
        groupe(reglages, 'jours', [[0, 'Jour même'], [1, 'Veille'], [2, '2 jours'], [7, '1 semaine']], enregistrerReglages),
        liste('Heure du rappel', 'heure', Array.from({ length: 24 }, (_, n) => [n, `${n} h`])),
        interrupteur('Prix dans les notifications', 'prixRappel')],

      h('h2', {}, 'Relevé de banque'),
      h('p', { class: 'doux' }, "Télécharge ton relevé sur le site de ta banque, au format CSV ou OFX, avec au moins 3 mois d'opérations. L'appli y cherche tes abonnements. Le relevé n'est ni gardé, ni envoyé."),
      h('button', { class: 'gros', onclick: choisirReleve }, 'Importer un relevé'),
      h('button', { class: 'gros', onclick: () => ouvrir('tutoReleve') }, 'Comment télécharger mon relevé ?'),

      h('h2', {}, 'Mes données'),
      h('p', { class: 'doux' }, "Tes abonnements restent sur cet appareil. Garde une sauvegarde avant de changer de téléphone ou de désinstaller l'appli."),
      h('button', { class: 'gros', onclick: sauvegarder }, 'Sauvegarder dans un fichier'),
      h('button', { class: 'gros', onclick: choisirSauvegarde }, 'Restaurer une sauvegarde'),
      h('button', { class: 'gros', onclick: () => message('Réinitialiser ?', "Les paramètres reviendront à leur valeur d'origine. Tes abonnements sont gardés.", 'Réinitialiser', () => {
        reglages = Object.assign({}, REGLAGES);
        enregistrerReglages();
        afficher();
      }) }, 'Réinitialiser les paramètres'),
      abos.length > 0 && h('button', { class: 'gros discret', onclick: () => message('Éteindre tout le ciel ?', `Tes abonnements (${abos.length}) seront supprimés de cet appareil. Tes paramètres sont gardés.`, 'Tout effacer', () => {
        abos = [];
        enregistrer();
        afficher();
      }) }, 'Effacer tous les abonnements'),

      h('h2', {}, 'Aide'),
      h('button', { class: 'gros', onclick: () => ouvrir('guide', 0) }, 'Revoir le guide'))
  ];
}

// --- Sauvegarde ----------------------------------------------------------

function sauvegarder() {
  const contenu = JSON.stringify({ appli: 'mes-abos', version: 2, abos, reglages }, null, 2);
  const nom = `abonaute-${iso(aujourdhui())}.json`;
  if (window.Android) return Android.sauvegarder(nom, contenu);
  const url = URL.createObjectURL(new Blob([contenu], { type: 'application/json' }));
  h('a', { href: url, download: nom }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function choisirSauvegarde() {
  if (window.Android) return Android.choisirSauvegarde();
  const champ = h('input', { type: 'file', accept: '.json,application/json', onchange: () => champ.files[0] && champ.files[0].text().then(restaurer) });
  champ.click();
}
// Appelée par Android quand un fichier a été lu
function sauvegardeLue() {
  const texte = Android.lireSauvegarde();
  if (texte) restaurer(texte);
}
function restaurer(texte) {
  let lu, liste;
  try {
    lu = JSON.parse(texte);
    if (lu.appli !== 'mes-abos') throw new Error('autre fichier');
    liste = lu.abos.map(verifierAbo);
  } catch (e) {
    return message('Fichier illisible', "Ce fichier n'est pas une sauvegarde d'Abonaute, ou il est abîmé. Rien n'a été modifié.", 'OK');
  }
  const compte = n => `${n} abonnement${n > 1 ? 's' : ''}`;
  message('Restaurer ?', `La sauvegarde contient ${compte(liste.length)}.` + (abos.length ? ` Elle remplacera ce qui est sur cet appareil (${compte(abos.length)}).` : ''), 'Restaurer', () => {
    abos = liste;
    reglages = lireReglages(lu.reglages);
    enregistrerReglages();
    enregistrer();
    ouvrir('accueil');
  });
}
function verifierAbo(a, i) {
  const date = a.date || '';
  if (typeof a.nom !== 'string' || !a.nom.trim() || !estPrix(String(a.prix))
    || !RYTHMES.some(x => x[0] === a.rythme)
    || (date && (!/^\d{4}-\d\d-\d\d$/.test(date) || isNaN(lire(date))))) throw new Error('abonnement invalide');
  const estDate = d => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d) && !isNaN(lire(d));
  const plus = {}; // historique, absent des anciennes sauvegardes
  for (const cle of ['depuis', 'debut', 'fin']) if (estDate(a[cle])) plus[cle] = a[cle];
  if (Array.isArray(a.pauses)) plus.pauses = a.pauses.filter(p => p && estDate(p.du) && estDate(p.au)).map(p => ({ du: p.du, au: p.au }));
  if (Array.isArray(a.avant)) plus.avant = a.avant.filter(v => v && estDate(v.jusqua) && estDate(v.date) && estPrix(String(v.prix)) && RYTHMES.some(x => x[0] === v.rythme))
    .map(v => ({ jusqua: v.jusqua, prix: String(v.prix), rythme: v.rythme, date: v.date })).sort((x, y) => x.jusqua < y.jusqua ? -1 : 1);
  return {
    ...plus, id: Date.now().toString(36) + '-' + i, nom: a.nom.trim().slice(0, 40), prix: String(a.prix), rythme: a.rythme, date,
    statut: ['resilier', 'fini'].includes(a.statut) ? a.statut : '', rappel: a.rappel !== false,
    icone: icone(a), couleur: estCouleur(a.couleur) ? a.couleur : '', lettres: typeof a.lettres === 'string' ? a.lettres.slice(0, 3) : ''
  };
}

// --- Mise à jour ---------------------------------------------------------

function chercherMiseAJour() {
  if (!window.Android || Date.now() - cherchee < 3600000) return;
  cherchee = Date.now();
  Android.chercherMiseAJour();
}
// Appelée par Android ; insister quand une notification vient de l'annoncer
function miseAJourTrouvee(tag, insister) {
  if (tag === plusTard && !insister) return;
  nouvelle = tag;
  proposerMiseAJour();
}
// Attend la fin d'une saisie ou la fermeture d'une fenêtre : l'installation ferme l'appli
function proposerMiseAJour() {
  if (!nouvelle || fenetre || ['ajout', 'guide', 'releve'].includes(vue.nom)) return;
  const tag = nouvelle;
  nouvelle = '';
  plusTard = tag;
  const installer = h('button', { class: 'gros accent', onclick: () => {
    installer.disabled = true;
    installer.textContent = 'Téléchargement…';
    Android.installerMiseAJour(tag);
  } }, 'Mettre à jour');
  const popup = dialogue('petite mise-a-jour', 'Nouvelle version',
    h('h2', {}, 'Nouvelle version'),
    h('p', { class: 'doux' }, `Abonaute ${tag.replace(/^v/, '')} est disponible. L'appli se ferme pendant l'installation, et tes abonnements sont gardés.`),
    h('div', { class: 'bas' }, installer, h('button', { class: 'gros', onclick: () => popup.close() }, 'Plus tard')));
}
// Appelée par Android si l'installation est annulée ou échoue
function miseAJourArretee(annulee) {
  if (!fenetre || !fenetre.classList.contains('mise-a-jour')) return;
  fenetre.close();
  if (annulee) return;
  plusTard = '';
  cherchee = 0;
  message('Mise à jour impossible', "Vérifie ta connexion, puis rouvre l'appli pour réessayer. Tes abonnements n'ont pas changé.", 'OK');
}

const ECRANS = {
  accueil: { onglet: true, contenu: accueil },
  calendrier: { onglet: true, contenu: calendrier },
  analyse: { onglet: true, contenu: analyse },
  parametres: { onglet: true, contenu: parametres },
  liste: { contenu: liste },
  constellation: { contenu: ouvrirCiel },
  detail: { contenu: detail },
  parti: { contenu: parti },
  ajout: { contenu: ajout },
  releve: { contenu: ecranReleve },
  tutoReleve: { contenu: tutoReleve },
  guide: { contenu: guide }
};

appliquerTheme();
if (!guideVu()) vue = { nom: 'guide', id: 0 };
afficher();
planifier();
if (window.Android) { sauvegardeLue(); releveLu(); }
if (window.Android && guideVu() && reglages.rappels && actifs().some(a => a.rappel !== false)) Android.demanderNotifications();
chercherMiseAJour();
// Au retour dans l'appli, les dates peuvent avoir changé (sauf pendant une saisie)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  planifier();
  chercherMiseAJour();
  if (!['ajout', 'liste', 'guide', 'releve'].includes(vue.nom)) afficher();
});
