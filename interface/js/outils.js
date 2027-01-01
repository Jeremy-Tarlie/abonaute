// Petits outils d'affichage : icônes, boutons, fenêtres, conversions de couleurs.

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
  espace: '<circle cx="12" cy="12" r="5.500"/><path d="M7 14.500C3.500 17 1.800 19 2.500 20C3.600 21.500 9 18.800 14 14.500C19 10.200 22.500 5.500 21.500 4C20.800 3 18.300 4 15.500 5.800"/>',
  maison: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
  autre: '<path d="M4 12a8 8 0 0113.700-5.600L20 9M20 4v5h-5M20 12a8 8 0 01-13.700 5.600L4 15M4 20v-5h5"/>',
  loupe: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.500 15.500L21 21"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', retour: '<path d="M15 5l-7 7 7 7"/>', suite: '<path d="M9 5l7 7-7 7"/>',
  fermer: '<path d="M6 6l12 12M18 6L6 18"/>', crayon: '<path d="M4 20l1-4.500L16.500 4 20 7.500 8.500 19z"/>',
  reglages: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  cloche: '<path d="M6 16v-5a6 6 0 0112 0v5l1.500 2h-15zM10 21h4"/>',
  calendrier: '<rect x="3.500" y="5" width="17" height="15.500" rx="3"/><path d="M3.500 10h17M8 2.800v4M16 2.800v4"/>',
  analyse: '<path d="M5 20v-8M12 20V4M19 20v-5"/>'
};
// Seulement nos propres noms : « constructor » existe dans tout objet JavaScript et ferait planter l'affichage
const possede = (objet, cle) => Object.prototype.hasOwnProperty.call(objet, cle);
const icone = abo => possede(ICONES, abo.icone) ? abo.icone : 'autre';
const estCouleur = c => /^#[0-9a-f]{6}$/.test(c);
const couleur = abo => estCouleur(abo.couleur) ? abo.couleur : ICONES[icone(abo)][1];
// Éclaircit les couleurs trop sombres pour le ciel
function vive(abo) {
  const [t, v, c] = versHsl(couleur(abo));
  return depuisHsl(t, v, Math.max(c, 66));
}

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
  popup.scrollTop = 0; // le bouton du bas, choisi par le navigateur, ferait défiler une longue fenêtre
  return popup;
}
// Petite fenêtre de message ; avec faire, demande une confirmation. genre : son dessin (voir scenes.js)
function message(titre, texte, action, faire, genre = faire ? 'question' : 'erreur', mot) {
  const popup = dialogue('petite', titre, scene(genre, { mot }),
    h('h2', {}, titre), h('p', { class: 'doux' }, texte),
    h('div', { class: 'bas' },
      h('button', { class: 'gros accent' + (genre === 'danger' ? ' grave' : ''), onclick: () => { popup.close(); if (faire) faire(); } }, action),
      faire && h('button', { class: 'gros', onclick: () => popup.close() }, 'Annuler')));
}

function ligne(abo, sous, montant, sousMontant, cls = '') {
  return h('li', {}, h('button', { class: 'ligne ' + cls, onclick: () => ouvrir('detail', abo.id) },
    tuile(abo),
    h('span', { class: 'nom' }, abo.nom, sous),
    h('span', { class: 'prix' }, montant, sousMontant && h('small', {}, sousMontant))));
}

const compter = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
const majuscule = t => t[0].toUpperCase() + t.slice(1);
const nomMois = (d, annee) => d.toLocaleDateString(LOCALE, annee ? { month: 'long', year: 'numeric' } : { month: 'long' });
const premierDuMois = d => new Date(d.getFullYear(), d.getMonth(), 1);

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
