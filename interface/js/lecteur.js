// L'appli lit elle-même les prix sur les pages officielles des services que tu as (voir pages.js).
// Une page par service et par jour au plus, sans cookie ni rien de tes abonnements. La liste prix.js sert pour les autres services.
// Android fait la même lecture dans Pages.java, même appli fermée : garder les deux pareils.

const SYMBOLES = { EUR: '€|EUR', CHF: 'CHF', GBP: '£|GBP', USD: 'US\\$|\\$US|\\$|USD', CAD: 'CA\\$|\\$|CAD' };
// lectures : { 'fr/netflix/standard': { prix, depuis, vu } }, premier et dernier jour où la page a montré ce prix
let lectures = {}, lues = {}, regles = PAGES;

const NOMMES = { nbsp: ' ', amp: '&', euro: '€', pound: '£', quot: '"', apos: "'", lt: '<', gt: '>', sup2: '²', sup3: '³', eacute: 'é', Eacute: 'É', egrave: 'è', agrave: 'à', ecirc: 'ê' };
function texteDePage(page, brut) {
  if (!brut) page = page.replace(/<(script|style|noscript)\b[^]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ')
    .replace(/&#(x?)([0-9a-f]{1,6});/gi, (_, x, n) => { const c = parseInt(n, x ? 16 : 10); return c < 0x10000 ? String.fromCharCode(c) : ' '; })
    .replace(/&([a-z]{2,6}\d?);/gi, (tout, n) => NOMMES[n] || tout);
  return page.replace(/[\u00ad\u200b-\u200f\u2060]/g, '').replace(/[\s\u00a0\u202f]+/g, ' ');
}
// Le prix écrit juste après l'un des textes, ou 0. S'il n'est pas collé au texte, la page a changé : mieux vaut ne rien lire.
function trouverPrix(texte, reperes, devise) {
  const s = `(?:${SYMBOLES[devise]})`, n = '(\\d{1,4}(?:[.,]\\d\\d)?)(?![\\d.,]\\d)', motif = new RegExp(`${s} ?${n}|${n} ?${s}`, 'g');
  const rang = reperes.find(r => typeof r === 'number') || 1;
  for (const repere of reperes) if (typeof repere === 'string') for (let i = texte.indexOf(repere); i >= 0; i = texte.indexOf(repere, i + 1)) {
    const suite = texte.slice(i + repere.length, i + repere.length + 110), L = [];
    for (let m; (m = motif.exec(suite)); ) L.push(m);
    if (L.length >= rang && L[0].index <= 6) return Number((L[rang - 1][1] || L[rang - 1][2]).replace(',', '.'));
  }
  return 0;
}
// Toutes les formules lues dans une page : { 'fr/netflix/standard': 14.99 }
function lirePage(url, page) {
  const lus = {}, textes = {};
  regles.pages.filter(p => p.url === url).forEach(p => {
    const t = textes[!!p.brut] = textes[!!p.brut] || texteDePage(page, p.brut);
    for (const [formule, reperes] of Object.entries(p.prix)) {
      const n = trouverPrix(t, reperes, PAYS[p.cle.slice(0, 2)][1]);
      if (n) lus[p.cle + '/' + formule] = n;
    }
  });
  return lus;
}
const listeDe = pays => (pays === 'fr' ? publics.prix : (publics.pays || {})[pays]) || {};
// Un prix trop loin du dernier connu est sûrement mal lu
const plausible = (cle, n) => { const f = listeDe(cle.slice(0, 2))[cle.slice(3)]; return !!f && n > f.prix * .4 && n < f.prix * 2.5; };
function noterLectures(lus, le = iso(aujourdhui())) {
  for (const [cle, n] of Object.entries(lus)) if (plausible(cle, n)) {
    const l = lectures[cle];
    if (!l || l.prix !== n) lectures[cle] = { prix: n, depuis: le, vu: le };
    else if (le > l.vu) l.vu = le;
  }
}
// Un prix compte quand la page l'a montré deux jours différents, et récemment : une erreur d'un jour ne change rien
function prixLu(cle) {
  const l = lectures[cle];
  return l && l.vu > l.depuis && lire(l.vu) >= jour(aujourdhui(), -14) ? l : null;
}
function avecLectures(pays) {
  const L = {};
  for (const [cle, f] of Object.entries(listeDe(pays))) { const l = prixLu(pays + '/' + cle); L[cle] = l ? { ...f, prix: l.prix } : f; }
  return L;
}
const regleDe = tarif => regles.pages.find(p => p.cle === paysDe(tarif) + '/' + tarif.cle.split('/')[0] && p.prix[tarif.cle.split('/')[1]]);

function lireRegles(texte) {
  try {
    const lu = JSON.parse(texte.slice(texte.indexOf('{'), texte.lastIndexOf('}') + 1));
    const bon = p => typeof p.cle === 'string' && !!PAYS[p.cle.slice(0, 2)] && /^https:\/\//.test(p.url) && Object.values(p.prix).every(Array.isArray);
    return estDate(lu.date) && lu.pages.length && lu.pages.every(bon) ? lu : null;
  } catch (e) { return null; }
}
const garderRegles = lu => { if (lu && lu.date > regles.date) regles = lu; };
function lireLectures(texte) {
  try {
    const lu = JSON.parse(texte), L = {};
    for (const [cle, l] of Object.entries(lu)) if (l && l.prix > 0 && estDate(l.depuis) && estDate(l.vu)) L[cle] = { prix: l.prix, depuis: l.depuis, vu: l.vu };
    return L;
  } catch (e) { return {}; }
}
// Ce qu'Android a lu pendant que l'appli était fermée s'ajoute à ce que la page a lu
function joindreLectures(autres) {
  for (const [cle, a] of Object.entries(autres)) {
    const l = lectures[cle];
    if (!l || (l.prix !== a.prix && a.vu > l.vu)) lectures[cle] = a;
    else if (l.prix === a.prix) lectures[cle] = { prix: l.prix, depuis: l.depuis < a.depuis ? l.depuis : a.depuis, vu: l.vu > a.vu ? l.vu : a.vu };
  }
}

// --- Lecture -----------------------------------------------------------------
// Chaque page des services suivis, une fois par jour. L'appareil la télécharge (la page web n'en a pas le droit) puis appelle
// pageLue (iPhone, ordinateur) ou prixTrouves (Android, qui cherche lui-même pour ne pas ralentir l'écran).
function lirePagesOfficielles() {
  if (!reglages.suivrePrix || !peut('lirePage')) return;
  const le = iso(aujourdhui());
  new Set(abos.filter(suivable).map(a => regleDe(a.tarif)).filter(Boolean).map(p => p.url)).forEach(url => {
    if (lues[url] === le) return;
    lues[url] = le;
    Android.lirePage(url, JSON.stringify(demandesDe(url)));
  });
}
// Ce qu'il faut chercher dans une page, pour Android
const demandesDe = url => regles.pages.filter(p => p.url === url).flatMap(p => Object.entries(p.prix).map(([f, reperes]) => ({
  cle: p.cle + '/' + f, devise: PAYS[p.cle.slice(0, 2)][1], brut: !!p.brut, rang: reperes.find(r => typeof r === 'number') || 1, reperes: reperes.filter(r => typeof r === 'string') })));
function pageLue(url, page) { prixTrouves(lirePage(url, page || '')); }
function prixTrouves(lus) {
  noterLectures(lus);
  garderLectures();
  comparerPrix();
  rafraichirPrix();
}
const garderLectures = () => localStorage.setItem('lectures', JSON.stringify(lectures));
