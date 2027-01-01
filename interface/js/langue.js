// Langue de l'appli. Tout est écrit en français dans le code ; dans les autres langues, les textes sont traduits
// au moment où ils apparaissent, avec le dictionnaire de langues/<langue>.js. Android, iPhone et Windows lisent langues/natif.json.
// Ajouter une langue : une ligne ici, son dictionnaire, natif.json, LETTRES (outils.js), android/res/values-xx, les deux .plist et ordinateur/package.json.

const LANGUES = { fr: ['Français', 'fr-FR'], en: ['English', 'en-GB'], es: ['Español', 'es-ES'], de: ['Deutsch', 'de-DE'], it: ['Italiano', 'it-IT'], pt: ['Português', 'pt-PT'], nl: ['Nederlands', 'nl-NL'] };

let LANGUE = 'fr', LOCALE = 'fr-FR';
function choisirLangue(choix) {
  const appareil = typeof navigator === 'undefined' ? ['fr'] : navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'fr'];
  LANGUE = LANGUES[choix] ? choix : [...appareil].map(l => l.slice(0, 2).toLowerCase()).find(l => LANGUES[l]) || 'en';
  LOCALE = LANGUES[LANGUE][1];
}
// Ne charge que le dictionnaire utile. Écrit pendant la lecture de la page : il est prêt avant les scripts suivants.
function chargerDictionnaire() {
  if (LANGUE !== 'fr' && typeof document !== 'undefined') document.write(`<script src="langues/${LANGUE}.js"><\/script>`);
}

// Petites règles que les modèles à trous ne peuvent pas connaître
const RETOUCHES = {
  // « il 8 » se dit « l'8 », comme 11 et 80
  it: t => t.replace(/\b(il|dal|al|del|nel) (?=(?:8\d*|11)(?!\d))/gi, (_, a) => ({ il: "l'", dal: "dall'", al: "all'", del: "dell'", nel: "nell'" })[a.toLowerCase()].replace(/^./, c => /[A-Z]/.test(a[0]) ? c.toUpperCase() : c))
};

// T('Il reste 5 € sur 10 €') cherche la phrase, puis les modèles à trous : 'Il reste {} sur {}'. Ce qui remplit un trou est traduit aussi.
let modeles = null;
const dejaTraduits = new Map();
function preparerModeles() {
  modeles = Object.entries(DICTIONNAIRE).filter(([fr]) => fr.includes('{}')).sort((a, b) => b[0].length - a[0].length)
    .map(([fr, en]) => [new RegExp('^' + fr.split('{}').map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('([^]+?)') + '$'), en]);
}
function T(texte, profondeur = 0) {
  if (LANGUE === 'fr' || !texte || typeof DICTIONNAIRE === 'undefined') return texte;
  const t = texte.trim();
  if (!/[a-zà-ÿ]/i.test(t) || abos.some(a => a.nom === t)) return texte; // un nom choisi par l'utilisateur ne se traduit pas
  const entoure = x => texte.replace(t, () => x);
  if (Object.prototype.hasOwnProperty.call(DICTIONNAIRE, t)) return entoure(DICTIONNAIRE[t]);
  if (dejaTraduits.has(t)) return entoure(dejaTraduits.get(t));
  if (!modeles) preparerModeles();
  let r = t;
  if (profondeur < 5) for (const [motif, en] of modeles) {
    const m = motif.exec(t);
    if (!m) continue;
    let i = 0;
    const ordre = /\{\d\}/.test(en); // {2} {1} : la phrase traduite change l'ordre
    r = ordre ? en.replace(/\{(\d)\}/g, (_, n) => T(m[n], profondeur + 1)) : en.replace(/\{\}/g, () => T(m[++i], profondeur + 1));
    break;
  }
  if (dejaTraduits.size > 3000) dejaTraduits.clear();
  if (RETOUCHES[LANGUE]) r = RETOUCHES[LANGUE](r);
  dejaTraduits.set(t, r);
  return entoure(r);
}

// Traduit la page au fur et à mesure, avant qu'elle ne soit dessinée à l'écran
function traduirePage() {
  document.documentElement.lang = LANGUE;
  if (LANGUE === 'fr' || typeof DICTIONNAIRE === 'undefined') return;
  const exclu = e => e && e.closest && e.closest('textarea, .notes, script, style, [data-brut]');
  // Un texte déjà traduit ne l'est pas une deuxième fois : « Dates » donne « Date » en italien, qui est aussi un mot français
  const faits = new WeakMap();
  const attribut = (e, nom) => {
    const v = e.getAttribute(nom), siens = faits.get(e) || {};
    if (!v || siens[nom] === v) return;
    siens[nom] = T(v);
    faits.set(e, siens);
    if (siens[nom] !== v) e.setAttribute(nom, siens[nom]);
  };
  const texte = n => {
    if (faits.get(n) === n.data || exclu(n.parentElement)) return;
    const traduit = T(n.data);
    faits.set(n, traduit);
    if (traduit !== n.data) n.data = traduit;
  };
  const visiter = racine => {
    if (racine.nodeType === 3) return texte(racine);
    if (racine.nodeType !== 1) return;
    const marche = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    for (let n = racine; n; n = marche.nextNode()) if (n.nodeType === 3) texte(n); else for (const nom of ['aria-label', 'placeholder', 'title']) if (n.hasAttribute(nom)) attribut(n, nom);
  };
  visiter(document.body);
  new MutationObserver(L => L.forEach(m => {
    if (m.type === 'childList') m.addedNodes.forEach(visiter);
    else if (m.type === 'characterData') texte(m.target);
    else attribut(m.target, m.attributeName);
  })).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['aria-label', 'placeholder', 'title'] });
}
