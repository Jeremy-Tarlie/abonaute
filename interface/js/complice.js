// Jouer avec l'abonaute : le toucher (tête, ventre, mains, pieds), l'embêter, appuyer longtemps, l'attraper et le lancer.

// Gestes faits seulement quand on le touche (même écriture que dans abonaute.js)
Object.assign(GESTES, {
  chatouille: { duree: 1700, appel: true,
    corps: [[.1, -3, 2, -7, 1.04, .95], [.22, 3, 0, 7], [.34, -3, 2, -7, 1.04, .95], [.46, 3, 0, 7], [.58, -3, 2, -6, 1.04, .95], [.7, 3, 0, 5], [.85, 0, 1]], tete: [[.1, 9], [.22, -9], [.34, 9], [.46, -9], [.58, 9], [.7, -7]],
    epauleG: [[.12, 105], [.75, 105]], coudeG: [[.12, -95], [.75, -95]], epauleD: [[.12, 75], [.75, 75]], coudeD: [[.12, 95], [.75, 95]],
    jambeG: [[.2, 125], [.35, 95], [.5, 125], [.65, 95]], jambeD: [[.2, 85], [.35, 55], [.5, 85], [.65, 55]], joie: [.04, .92] },
  surprise: { duree: 1500, appel: true,
    corps: [[.1, 0, 4, 0, 1.08, .88], [.26, 0, -15, 0, .95, 1.08], [.45, 0, 3, 0, 1.06, .93], [.6, 0]], epauleG: [[.26, 238], [.45, 238], [.62, 150]], epauleD: [[.26, -58], [.45, -58], [.62, 30]],
    jambeG: [[.26, 130], [.45, 112]], jambeD: [[.26, 50], [.45, 68]], tete: [[.62, 8], [.85, 8]], oh: [.08, .55], joie: [.57, .95] },
  cache: { duree: 2600, appel: true, // coucou, caché !
    epauleG: [[.12, 262], [.5, 262], [.62, 215]], coudeG: [[.12, 62], [.5, 62], [.62, 0]], epauleD: [[.12, -82], [.5, -82], [.62, -40]], coudeD: [[.12, -62], [.5, -62], [.62, 0]],
    corps: [[.12, 0, 4, 0, 1.03, .95], [.5, 0, 4, 0, 1.03, .95], [.62, 0, -11], [.75, 0, 2]], tete: [[.2, -5], [.35, 5], [.5, -5]], dodo: [.12, .52], joie: [.54, .94] },
  topeD: { duree: 1700, appel: true, epauleD: [[.12, 40], [.3, -62], [.42, -48], [.55, -62], [.8, -62]], coudeD: [[.12, -60], [.3, 0]], corps: [[.12, -3, 3, -7], [.3, 5, -7, 8], [.45, 2, 0, 3]], tete: [[.3, 10], [.8, 6]], epauleG: [[.3, 130], [.8, 130]], jambeG: [[.3, 135], [.5, 112]], joie: [.18, .92], eclat: [84, 24] },
  topeG: { duree: 1700, appel: true, epauleG: [[.12, 140], [.3, 242], [.42, 228], [.55, 242], [.8, 242]], coudeG: [[.12, 60], [.3, 0]], corps: [[.12, 3, 3, 7], [.3, -5, -7, -8], [.45, -2, 0, -3]], tete: [[.3, -10], [.8, -6]], epauleD: [[.3, 50], [.8, 50]], jambeD: [[.3, 45], [.5, 68]], joie: [.18, .92], eclat: [16, 24] },
  claquettes: { duree: 1900, appel: true,
    jambeG: [[.1, 155], [.2, 100], [.3, 108], [.4, 100], [.5, 155], [.6, 100], [.7, 108], [.82, 140]], jambeD: [[.1, 80], [.2, 72], [.3, 25], [.4, 80], [.5, 80], [.6, 72], [.7, 25], [.82, 40]],
    corps: [[.1, 3, -4, 5], [.2, 0, 1], [.3, -3, -4, -5], [.4, 0, 1], [.5, 3, -4, 5], [.6, 0, 1], [.7, -3, -4, -5], [.82, 0, -9], [.92, 0, 2, 0, 1.05, .95]], epauleG: [[.1, 120], [.82, 235]], coudeG: [[.1, -80], [.7, -80], [.82, 0]], epauleD: [[.1, 60], [.82, -55]], coudeD: [[.1, 80], [.7, 80], [.82, 0]], joie: [.1, .94] },
  reveil: { duree: 1500, appel: true, corps: [[.14, 0, -10, 5, .96, 1.06], [.34, 0, 4, 0, 1.08, .9], [.5, 0]], epauleG: [[.14, 250], [.34, 225], [.6, 140], [.85, 140]], epauleD: [[.14, -70], [.34, -45], [.6, 40], [.85, 40]], jambeG: [[.14, 140]], jambeD: [[.14, 40]], visage: [[.5, -4, 0], [.68, 4, 0], [.85, 0, 0]], oh: [.04, .8] },
  tournis: { duree: 3200, appel: true, corps: [[.12, -8, 1, -13], [.28, 8, 1, 12], [.44, -7, 1, -11], [.6, 6, 1, 9], [.76, -4, 1, -6], [.9, 1, 0, 2]], tete: [[.12, -15], [.28, 15], [.44, -14], [.6, 12], [.76, -8]],
    epauleG: [[.12, 170], [.28, 215], [.44, 165], [.6, 210], [.8, 180]], epauleD: [[.12, -30], [.28, 15], [.44, -35], [.6, 10], [.8, -10]], jambeG: [[.12, 120], [.28, 95], [.44, 118], [.6, 98]], jambeD: [[.12, 85], [.28, 60], [.44, 82], [.6, 62]], dodo: [.05, .88], etourdi: true },
  fusee: { duree: 3000, appel: true, // il s'accroupit, décolle, disparaît, et retombe sur ses pieds
    corps: [[.12, 0, 7, 0, 1.12, .82], [.2, 0, 7, 0, 1.12, .82], [.26, 0, -6, 0, .9, 1.14], [.76, 0, 0, 0, .95, 1.06], [.82, 0, 8, 0, 1.16, .8], [.9, 0, -4, 0, .97, 1.04]],
    epauleG: [[.12, 150], [.26, 108], [.6, 108], [.7, 240], [.82, 160]], epauleD: [[.12, 30], [.26, 72], [.6, 72], [.7, -60], [.82, 20]], jambeG: [[.12, 125], [.26, 92], [.6, 92], [.82, 128]], jambeD: [[.12, 55], [.26, 88], [.6, 88], [.82, 52]], oh: [.2, .8], joie: [.84, .97], vol: true },
  gigote: { duree: 700, appel: true, jambeG: [[.25, 140], [.5, 85], [.75, 135]], jambeD: [[.25, 95], [.5, 40], [.75, 90]], epauleG: [[.25, 245], [.5, 205], [.75, 245]], epauleD: [[.25, -25], [.5, -65], [.75, -25]], tete: [[.25, 6], [.75, -6]], oh: [0, 1] },
  ricane: { duree: 1700, tient: true, appel: true, tete: [[.12, -10], [.26, 8], [.4, -10], [.54, 8], [.68, -8]], epauleG: [[.15, 105], [.75, 105]], coudeG: [[.15, -95], [.75, -95]], jambeG: [[.15, 135], [.3, 85], [.45, 135], [.6, 85], [.75, 125]], jambeD: [[.15, 100], [.3, 45], [.45, 100], [.6, 45], [.75, 85]], joie: [.04, .92] }
});

// Ce qu'il peut répondre selon l'endroit touché ; jamais deux fois la même chose de suite
const REPONSES = {
  tete: ['surprise', 'cache', 'regarde'], ventre: ['chatouille', 'danse', 'pirouette'], mainG: ['topeG', 'coucou'], mainD: ['topeD', 'jongle', 'coucou'], pieds: ['claquettes', 'saut', 'marche'], tient: ['ricane', 'pedale', 'adieu', 'admire']
};
const MOTS = {
  surprise: ['Oh !', 'Toc toc ?', 'Bouh !'], cache: ['Coucou !'], regarde: ['Qui est là ?', 'Hmm…'], chatouille: ['Hihi !', 'Ça chatouille !', 'Arrête, hihi !'], danse: ['En rythme !'], pirouette: ['Et hop !'], topeG: ['Tope là !'], topeD: ['Tope là !'],
  coucou: ['Salut !', 'Coucou !'], jongle: ['Regarde ça !'], claquettes: ['Tagada !'], saut: ['Youpi !', 'Hop !'], marche: ['En route !'], reveil: ['Hein ? Quoi ?', 'Je dormais pas !'], tournis: ['Ça tourne…', 'Oh là là…'], fusee: ['3, 2, 1…'],
  gigote: ['Hé !', 'Repose-moi !', 'Waaah !'], pose: ['Ouf !', 'Encore !'], ricane: ['Hihi !', 'Je vais lâcher !'], pedale: ['Je vole !'], adieu: ['Salut !'], admire: ['Elle est belle !']
};
const auHasard = L => L[Math.floor(Math.random() * L.length)];
let derniereReponse = '';

function rendreJoueur(perso) {
  const tient = 'tient' in perso.dataset, dessinEntier = perso.ownerSVGElement;
  let prise = null, touches = [];
  const local = (e, m) => { const p = dessinEntier.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(m); };
  const faire = (nom, mot = nom) => {
    if (MOTS[mot]) parler(perso, reglages.prenom && ['coucou', 'surprise'].includes(mot) && Math.random() < .5 ? T("Moi, c'est {} !").replace('{}', reglages.prenom) : auHasard(MOTS[mot]));
    if (mouvementsReduits.matches) return;
    perso.occupe = Date.now() + interrompre(perso, nom) + 700;
  };
  const toucher = p => {
    const t = Date.now();
    touches = [...touches.filter(x => t - x < 2200), t];
    if (tient) return faire(choisir('tient'));
    if (perso.geste === 'fusee' && perso.occupe > t) return; // il est parti
    if (touches.length >= 5) { touches = []; return faire('tournis'); }
    if (perso.geste === 'dodo' && perso.finGeste > t) return faire('reveil');
    faire(choisir(p.y < 53 && Math.abs(p.x - 50) < 21 ? 'tete' : p.y > 74 ? 'pieds' : p.x < 35 ? 'mainG' : p.x > 65 ? 'mainD' : 'ventre'));
  };
  const choisir = ou => derniereReponse = auHasard(REPONSES[ou].filter(n => n !== derniereReponse));

  perso.addEventListener('pointerdown', e => {
    if (prise || (e.pointerType === 'mouse' && e.button)) return;
    const m = perso.getScreenCTM().inverse(), cadre = dessinEntier.getBoundingClientRect(), lui = perso.querySelector('[data-p=corps]').getBoundingClientRect();
    prise = { id: e.pointerId, m, depart: local(e, m), x: 0, y: 0, vite: 0, t: performance.now(),
      bornes: [cadre.left - lui.left, cadre.right - lui.right, cadre.top - lui.top, cadre.bottom - lui.bottom], sx: e.clientX, sy: e.clientY };
    try { perso.setPointerCapture(e.pointerId); } catch (erreur) {}
    if (!tient && !mouvementsReduits.matches) prise.long = setTimeout(() => { if (!prise || prise.tire) return; prise = null; decoller(perso, faire); }, 550);
  });
  perso.addEventListener('pointermove', e => {
    if (!prise || e.pointerId !== prise.id || tient || mouvementsReduits.matches) return;
    let dx = e.clientX - prise.sx, dy = e.clientY - prise.sy;
    if (!prise.tire) {
      if (Math.hypot(dx, dy) < 9 || (perso.geste === 'fusee' && perso.occupe > Date.now())) return;
      clearTimeout(prise.long);
      prise.tire = true;
      perso.style.cursor = 'grabbing';
      if (perso.retour) perso.retour.cancel();
      faire('gigote');
      prise.gigote = setInterval(() => { perso.occupe = Date.now() + 900; interrompre(perso, 'gigote'); }, 700);
    }
    const [g, d, h_, b] = prise.bornes, t = performance.now();
    dx = Math.max(Math.min(g, 0), Math.min(Math.max(d, 0), dx));
    dy = Math.max(Math.min(h_, 0), Math.min(Math.max(b, 0), dy));
    const p = local({ clientX: prise.sx + dx, clientY: prise.sy + dy }, prise.m), x = p.x - prise.depart.x, y = p.y - prise.depart.y;
    prise.vite = .6 * prise.vite + .4 * Math.hypot(x - prise.x, y - prise.y) / Math.max(1, t - prise.t);
    prise.penche = Math.max(-28, Math.min(28, (x - prise.x) * 3));
    Object.assign(prise, { x, y, t });
    perso.style.transform = `translate(${x}px, ${y}px) rotate(0deg)`;
  });
  const lacher = e => {
    if (!prise || e.pointerId !== prise.id) return;
    const { x, y, vite, tire, depart, long, gigote, t } = prise;
    prise = null;
    clearTimeout(long);
    clearInterval(gigote);
    perso.style.cursor = '';
    if (!tire) { if (e.type === 'pointerup') toucher(depart); return; }
    // Il revient comme au bout d'un élastique ; lancé fort, il fait des tours sur lui-même
    const lance = vite > .25 && performance.now() - t < 90, tours = lance ? (x > 0 ? -720 : 720) : 0, pas = [];
    for (let i = 0; i <= 30; i++) {
      const u = i / 30, r = Math.exp(-5 * u) * Math.cos(9.5 * u) * (1 - u), a = tours * (1 - Math.pow(1 - u, 2));
      pas.push({ transform: `translate(${x * r}px, ${y * r}px) translate(50px, 55px) rotate(${a}deg) translate(-50px, -55px)` });
    }
    perso.style.transform = '';
    taire(perso);
    perso.retour = perso.animate(pas, { duration: lance ? 1500 : 1000, easing: 'linear' });
    if (lance) { interrompre(perso, 'gigote'); perso.occupe = Date.now() + 5200; setTimeout(() => { if (perso.isConnected && !prise) faire('tournis'); }, 1450); } else faire('surprise', 'pose');
  };
  perso.addEventListener('pointerup', lacher);
  perso.addEventListener('pointercancel', lacher);
  perso.addEventListener('click', e => e.stopPropagation()); // le bilan de l'année change de page au toucher
  perso.addEventListener('contextmenu', e => e.preventDefault());
}

// Il flotte aussi en petit dans le ciel de l'accueil, dans un dessin posé par-dessus la constellation
function inviterAbonaute() {
  const ciel = vue.nom === 'accueil' && reglages.compagnon && $('ecran').querySelector('.un-ciel'), dessin = ciel && ciel.querySelector('svg');
  const place = dessin && dessin.libre && dessin.libre();
  if (!place) return;
  const { width, height } = dessin.viewBox.baseVal;
  dessin.after(svg(width, height, abonaute(`translate(${place.x - 50 * place.e} ${place.y - 52 * place.e}) scale(${place.e})`, SALUE, { premier: 'coucou', humeur: humeur() }), '', 'compagnon'));
  if (reglages.conseils) conseiller(dessin.nextSibling.querySelector('.abonaute'));
}
// De temps en temps, il donne un conseil ; pas plus de quatre par visite, pour ne pas fatiguer
let rangConseil = 0;
function conseiller(perso) {
  let reste = 4;
  const parlerPlusTard = attente => setTimeout(() => {
    if (!perso.isConnected || !reste) return;
    const L = conseils(abos), libre = !(perso.occupe > Date.now()) && !document.hidden && !fenetre && !document.querySelector('.passage');
    if (!L.length) return;
    if (libre) {
      reste--;
      parler(perso, L[rangConseil++ % L.length], 5000);
      if (!mouvementsReduits.matches && perso.animate) perso.occupe = Date.now() + interrompre(perso, humeur() === 'inquiet' ? 'soucieux' : 'coucou') + 1500;
    }
    parlerPlusTard(libre ? 16000 : 4000);
  }, attente);
  parlerPlusTard(3500);
}

// Appui long : il part comme une fusée et retombe
function decoller(perso, faire) {
  faire('fusee');
  const haut = -(perso.getBoundingClientRect().bottom - perso.ownerSVGElement.getBoundingClientRect().top) / Math.abs(perso.getScreenCTM().d) - 30;
  perso.animate([[0, 0], [.21, 0], [.24, -3, 'ease-in'], [.46, haut], [.6, haut, 'ease-in'], [.8, 0], [1, 0]].map(([offset, y, easing = 'linear']) => ({ offset, transform: `translate(0px, ${y}px)`, easing })), { duration: GESTES.fusee.duree });
  setTimeout(() => { if (perso.isConnected) eclater(perso, 50, 92, 10); }, 660);
  setTimeout(() => { if (perso.isConnected) { eclater(perso, 50, 92, 7); parler(perso, auHasard(['Tadaa !', 'Encore !', 'Quelle vue !'])); } }, 2420);
}

// Passe d'un geste à l'autre sans à-coup : chaque partie repart de là où elle est
function interrompre(perso, nom) {
  const depuis = {};
  if (perso.finGeste > Date.now()) perso.querySelectorAll('[data-p]').forEach(e => { depuis[e.dataset.p] = getComputedStyle(e).transform; });
  (perso.anims || []).forEach(a => a.cancel());
  const duree = faireGeste(perso, nom, depuis), g = GESTES[nom];
  if (g.eclat) setTimeout(() => { if (perso.isConnected && perso.geste === nom) eclater(perso, ...g.eclat, 9); }, duree * .3);
  return duree;
}

// Petites étoiles qui jaillissent d'un point (dans le repère du personnage)
function eclater(perso, x, y, n) {
  for (let i = 0; i < n; i++) {
    const a = i / n * 2 * Math.PI + Math.random() * .5, d = 16 + Math.random() * 14, e = svg(1, 1, `<g>${etoile(0, 0, 2.5 + Math.random() * 3)}</g>`, '').firstChild;
    e.setAttribute('pointer-events', 'none');
    perso.parentNode.append(e);
    e.animate([{ transform: `translate(${x}px, ${y}px) scale(.3)`, opacity: 1 }, { transform: `translate(${x + Math.cos(a) * d}px, ${y + Math.sin(a) * d}px) rotate(120deg) scale(1)`, opacity: 1, offset: .6 }, { transform: `translate(${x + Math.cos(a) * d * 1.2}px, ${y + Math.sin(a) * d * 1.2 + 6}px) rotate(180deg) scale(0)`, opacity: 0 }], { duration: 650 + Math.random() * 250, easing: 'ease-out', fill: 'both' }).onfinish = () => e.remove();
  }
}

// Bulle au-dessus de sa tête, toujours à la même taille à l'écran et jamais hors du dessin
const taire = perso => perso.querySelectorAll('.parole').forEach(e => e.remove());
function parler(perso, texte, duree = 1700) {
  const m = perso.getScreenCTM(), zoom = Math.hypot(m.a, m.b), bas = 10;
  taire(perso);
  // Mesuré en pixels puis réduit d'un bloc : les navigateurs agrandissent de force les textes trop petits
  const regle = document.createElement('canvas').getContext('2d');
  regle.font = '700 15px Inter, sans-serif';
  const lignes = [''];
  T(texte).split(' ').forEach(mot => { const i = lignes.length - 1; if (lignes[i] && regle.measureText(lignes[i] + ' ' + mot).width > 200) lignes.push(mot); else lignes[i] += (lignes[i] && ' ') + mot; });
  const l = Math.max(...lignes.map(x => regle.measureText(x).width)) + 24, haut = 10 + lignes.length * 18, cadre = perso.ownerSVGElement.getBoundingClientRect(), milieu = m.a * 50 + m.c * bas + m.e;
  const x = Math.max(cadre.left + l / 2 + 6, Math.min(cadre.right - l / 2 - 6, milieu)) - milieu;
  const e = svg(1, 1, `<g class="parole" data-brut="" pointer-events="none"><g transform="translate(50 ${bas}) scale(${1 / zoom})"><rect x="${x - l / 2}" y="${-8 - haut}" width="${l}" height="${haut}" rx="14"/><path d="M-6-8.200h12l-6 8z"/>${lignes.map((t, i) => `<text x="${x}" y="${-16.7 - (lignes.length - 1 - i) * 18}" font-size="15" text-anchor="middle">${echapper(t)}</text>`).join('')}</g></g>`, '').firstChild;
  perso.append(e); // dedans : elle le suit quand il vole
  if (e.animate && mouvementPossible()) e.animate([{ transform: `translate(50px, ${bas}px) scale(0) translate(-50px, ${-bas}px)` }, { transform: `translate(50px, ${bas}px) scale(1.12) translate(-50px, ${-bas}px)`, offset: .7 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
  setTimeout(() => e.remove(), duree);
}
