// Langue de l'appli. Tout est écrit en français dans le code ; en anglais, les textes sont traduits
// au moment où ils apparaissent, avec le dictionnaire de anglais.js.

let LANGUE = 'fr', LOCALE = 'fr-FR';
function choisirLangue(choix) {
  const appareil = typeof navigator === 'undefined' ? 'fr' : navigator.language || 'fr';
  LANGUE = choix === 'en' || (choix !== 'fr' && !/^fr/i.test(appareil)) ? 'en' : 'fr';
  LOCALE = LANGUE === 'en' ? 'en-GB' : 'fr-FR';
}

// T('Il reste 5 € sur 10 €') cherche la phrase, puis les modèles à trous : 'Il reste {} sur {}'. Ce qui remplit un trou est traduit aussi.
let modeles = null;
const dejaTraduits = new Map();
function preparerModeles() {
  modeles = Object.entries(ANGLAIS).filter(([fr]) => fr.includes('{}')).sort((a, b) => b[0].length - a[0].length)
    .map(([fr, en]) => [new RegExp('^' + fr.split('{}').map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('([^]+?)') + '$'), en]);
}
function T(texte, profondeur = 0) {
  if (LANGUE === 'fr' || !texte || typeof ANGLAIS === 'undefined') return texte;
  const t = texte.trim();
  if (!/[a-zà-ÿ]/i.test(t) || abos.some(a => a.nom === t)) return texte; // un nom choisi par l'utilisateur ne se traduit pas
  const entoure = x => texte.replace(t, () => x);
  if (Object.prototype.hasOwnProperty.call(ANGLAIS, t)) return entoure(ANGLAIS[t]);
  if (dejaTraduits.has(t)) return entoure(dejaTraduits.get(t));
  if (!modeles) preparerModeles();
  let r = t;
  if (profondeur < 5) for (const [motif, en] of modeles) {
    const m = motif.exec(t);
    if (!m) continue;
    let i = 0;
    const ordre = /\{\d\}/.test(en); // {2} {1} : la phrase anglaise change l'ordre
    r = ordre ? en.replace(/\{(\d)\}/g, (_, n) => T(m[n], profondeur + 1)) : en.replace(/\{\}/g, () => T(m[++i], profondeur + 1));
    break;
  }
  if (dejaTraduits.size > 3000) dejaTraduits.clear();
  dejaTraduits.set(t, r);
  return entoure(r);
}

// Traduit la page au fur et à mesure, avant qu'elle ne soit dessinée à l'écran
function traduirePage() {
  document.documentElement.lang = LANGUE;
  if (LANGUE === 'fr' || typeof ANGLAIS === 'undefined') return;
  const exclu = e => e && e.closest && e.closest('textarea, .notes, script, style, [data-brut]');
  const attribut = (e, nom) => { const v = e.getAttribute(nom), en = v && T(v); if (en !== v) e.setAttribute(nom, en); };
  const texte = n => { if (exclu(n.parentElement)) return; const en = T(n.data); if (en !== n.data) n.data = en; };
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
