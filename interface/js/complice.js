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
  panique: { duree: 3000, appel: true, humeur: 'inquiet', // il court partout, les bras en l'air
    corps: [[.07, -10, -3, -8], [.14, -20, 1, -4], [.21, -10, -4, 8], [.28, 4, 1, 8], [.35, 18, -4, 8], [.42, 22, 1, 4], [.49, 8, -4, -8], [.56, -8, 1, -8], [.63, -18, -4, -6], [.7, -8, 1, 8], [.77, 4, -3, 6], [.85, 0, 5, 0, 1.07, .9], [.93, 0, 4, 0, 1.05, .93]],
    epauleG: [[.07, 250], [.14, 222], [.21, 250], [.28, 222], [.35, 250], [.42, 222], [.49, 250], [.56, 222], [.63, 250], [.7, 222], [.77, 240], [.85, 238], [.95, 238]], epauleD: [[.07, -42], [.14, -70], [.21, -42], [.28, -70], [.35, -42], [.42, -70], [.49, -42], [.56, -70], [.63, -42], [.7, -70], [.77, -60], [.85, -58], [.95, -58]],
    coudeG: [[.77, 0], [.85, 62], [.95, 62]], coudeD: [[.77, 0], [.85, -62], [.95, -62]],
    jambeG: [[.07, 145], [.14, 70], [.21, 145], [.28, 70], [.35, 145], [.42, 70], [.49, 145], [.56, 70], [.63, 145], [.7, 70], [.77, 125], [.85, 120]], jambeD: [[.07, 105], [.14, 35], [.21, 105], [.28, 35], [.35, 105], [.42, 35], [.49, 105], [.56, 35], [.63, 105], [.7, 35], [.77, 60], [.85, 60]],
    visage: [[.1, -4, 0], [.3, 4, 0], [.5, 3, 0], [.65, -4, 0], [.8, 0, 0]], oh: [.03, .97] },
  soulage: { duree: 3200, appel: true, // il s'éponge le front, souffle, puis saute de joie
    epauleD: [[.1, -62], [.38, -62], [.5, 40], [.62, 30], [.72, -65], [.85, -60]], coudeD: [[.1, -78], [.2, -100], [.3, -72], [.38, -98], [.5, 0]], epauleG: [[.1, 118], [.5, 135], [.62, 150], [.72, 245], [.85, 240]],
    corps: [[.1, 0, 1, 3], [.38, 0, 1, 3], [.5, 0, 5, 0, 1.05, .93], [.62, 0, 6, 0, 1.08, .9], [.74, 0, -17, 0, .96, 1.06], [.87, 0, 4, 0, 1.06, .92]], tete: [[.1, 8], [.2, 4], [.3, 9], [.38, 5], [.5, -4]], jambeG: [[.62, 122], [.74, 135], [.87, 118]], jambeD: [[.62, 58], [.74, 45], [.87, 62]],
    dodo: [.08, .5], oh: [.4, .6], joie: [.63, .96], eclat: [50, 0] },
  gigote: { duree: 700, air: true, appel: true, jambeG: [[.25, 140], [.5, 85], [.75, 135]], jambeD: [[.25, 95], [.5, 40], [.75, 90]], epauleG: [[.25, 245], [.5, 205], [.75, 245]], epauleD: [[.25, -25], [.5, -65], [.75, -25]], tete: [[.25, 6], [.75, -6]], oh: [0, 1] },
  ricane: { duree: 1700, tient: true, appel: true, tete: [[.12, -10], [.26, 8], [.4, -10], [.54, 8], [.68, -8]], epauleG: [[.15, 105], [.75, 105]], coudeG: [[.15, -95], [.75, -95]], jambeG: [[.15, 135], [.3, 85], [.45, 135], [.6, 85], [.75, 125]], jambeD: [[.15, 100], [.3, 45], [.45, 100], [.6, 45], [.75, 85]], joie: [.04, .92] }
});

// Ce qu'il peut répondre selon l'endroit touché ; jamais deux fois la même chose de suite
const REPONSES = {
  tete: ['surprise', 'cache', 'regarde', 'ballon'], ventre: ['chatouille', 'danse', 'pirouette', 'guitare'], mainG: ['topeG', 'coucou', 'drapeau'], mainD: ['topeD', 'jongle', 'coucou', 'peche'], pieds: ['claquettes', 'saut', 'marche', 'surf', 'balancoire'], tient: ['ricane', 'pedale', 'adieu', 'admire']
};
const MOTS = {
  surprise: ['Oh !', 'Toc toc ?', 'Bouh !'], cache: ['Coucou !'], regarde: ['Qui est là ?', 'Hmm…'], chatouille: ['Hihi !', 'Ça chatouille !', 'Arrête, hihi !'], danse: ['En rythme !'], pirouette: ['Et hop !'], topeG: ['Tope là !'], topeD: ['Tope là !'],
  coucou: ['Salut !', 'Coucou !'], jongle: ['Regarde ça !'], claquettes: ['Tagada !'], saut: ['Youpi !', 'Hop !'], marche: ['En route !'], reveil: ['Hein ? Quoi ?', 'Je dormais pas !'], tournis: ['Ça tourne…', 'Oh là là…'], fusee: ['3, 2, 1…'],
  surf: ['Ça glisse !'], peche: ['Ça mord !'], guitare: ['Un peu de musique !'], ballon: ['Regarde ça !'], balancoire: ['Plus haut !'], drapeau: ['Mission réussie !'],
  envol: ['Décollage !'], decouvre: ['Où est le trésor ?'], chewing: ['Regarde ma bulle !'], ressort: ['Bip bip !'], repare: ['Je répare ça !'], teleporte: ['Téléportation !'],
  gigote: ['Hé !', 'Repose-moi !', 'Waaah !'], pose: ['Ouf !', 'Encore !'], ricane: ['Hihi !', 'Je vais lâcher !'], pedale: ['Je vole !'], adieu: ['Salut !'], admire: ['Elle est belle !'],
  panique: ['Alerte ! Budget dépassé !', 'Au secours, trop de dépenses !', 'On a dépassé le budget !'], soulage: ['Ouf, on tient le budget !', 'Bien joué, le budget est tenu !']
};
const auHasard = L => L[Math.floor(Math.random() * L.length)];
let derniereReponse = '';

function rendreJoueur(perso) {
  const tient = 'tient' in perso.dataset, debout = 'sol' in perso.dataset, dessinEntier = perso.ownerSVGElement;
  let prise = null, touches = [];
  const local = (e, m) => { const p = dessinEntier.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(m); };
  const faire = (nom, mot = nom) => {
    vibrer(mot === 'pose' ? 'pose' : VIBRATION_DU_GESTE[nom] || 'toucher');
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
    if (perso.dataset.humeur === 'inquiet' && derniereReponse !== 'panique' && Math.random() < .35) return faire(derniereReponse = 'panique');
    faire(choisir(p.y < 53 && Math.abs(p.x - 50) < 21 ? 'tete' : p.y > 74 ? 'pieds' : p.x < 35 ? 'mainG' : p.x > 65 ? 'mainD' : 'ventre'));
  };
  // Une fois sur quatre, le geste réservé à sa combinaison
  const choisir = ou => {
    const special = specialDe(perso.dataset.combinaison);
    return derniereReponse = !tient && derniereReponse !== special && Math.random() < .25 ? special : auHasard(REPONSES[ou].filter(n => n !== derniereReponse));
  };

  // Où il a été posé, par rapport à sa place de départ (dans le repère du personnage)
  let ou = { x: 0, y: 0 };
  const poser = (x, y) => { ou = { x, y }; perso.style.transform = x || y ? `translate(${x}px, ${y}px)` : ''; perso.pose = ou; };
  perso.pose = ou;
  const compagnon = perso.closest('.compagnon');
  // Jusqu'où il peut aller, en pixels : tout l'écran sur l'accueil, son dessin ailleurs
  const limites = () => {
    const c = dessinEntier.getBoundingClientRect(), bas = $('onglets').getBoundingClientRect();
    if (!compagnon) return [c.left, Math.max(0, c.top), c.right, Math.min(innerHeight, c.bottom)];
    const e = $('ecran').getBoundingClientRect();
    return [Math.max(0, e.left), 0, Math.min(innerWidth, e.right), bas.height ? bas.top : innerHeight];
  };
  // Ramène un déplacement voulu (repère du personnage) dans les limites ; m : du personnage au repos vers l'écran
  const borner = (x, y, m) => {
    const [g, h_, d, b] = limites(), k = Math.hypot(m.a, m.b), cx = m.a * 50 + m.e, cy = m.d * 52 + m.f, serre = (v, min, max) => max < min ? v : Math.max(min, Math.min(max, v));
    return [(serre(cx + x * k, g + 24 * k, d - 24 * k) - cx) / k, (serre(cy + y * k, h_ + 36 * k, b - 36 * k) - cy) / k];
  };

  perso.addEventListener('pointerdown', e => {
    if (prise || (e.pointerType === 'mouse' && e.button)) return;
    if (perso.vol) { // attrapé en plein vol : il s'arrête là où il est
      const n = new DOMMatrixReadOnly(getComputedStyle(perso).transform);
      perso.vol.cancel();
      perso.vol = null;
      // La rotation tourne autour de (50, 55) : on retire son décalage
      poser(n.e - (50 - n.a * 50 - n.c * 55), n.f - (55 - n.b * 50 - n.d * 55));
    }
    const m = perso.parentNode.getScreenCTM(), p = local(e, m.inverse());
    prise = { id: e.pointerId, m, inverse: m.inverse(), depart: { x: p.x - ou.x, y: p.y - ou.y }, traces: [], sx: e.clientX, sy: e.clientY };
    try { perso.setPointerCapture(e.pointerId); } catch (erreur) {}
    // Appui long : il se prépare, et décolle quand on lâche. Bouger le doigt entre-temps le déplace, tout simplement.
    if (!tient && !mouvementsReduits.matches) prise.long = setTimeout(() => { if (prise && !prise.tire) { prise.pret = true; parler(perso, '3, 2, 1…', 4000); } }, 650);
  });
  perso.addEventListener('pointermove', e => {
    if (!prise || e.pointerId !== prise.id || tient) return;
    if (!prise.tire) {
      if (Math.hypot(e.clientX - prise.sx, e.clientY - prise.sy) < 5 || (perso.geste === 'fusee' && perso.finGeste > Date.now())) return;
      clearTimeout(prise.long);
      prise.tire = true;
      perso.style.cursor = 'grabbing';
      faire('gigote');
      if (!mouvementsReduits.matches) prise.gigote = setInterval(() => { perso.occupe = Date.now() + 900; interrompre(perso, 'gigote'); }, 700);
    }
    const p = local(e, prise.inverse), t = performance.now();
    const voulu = borner(p.x - prise.depart.x, p.y - prise.depart.y, prise.m);
    poser(voulu[0], debout ? Math.min(0, voulu[1]) : voulu[1]); // pas sous le sol
    const [g, h_, d] = limites();
    if (e.clientX < g + 80 || e.clientX > d - 80 || e.clientY < h_ + 100) taire(perso); // sa bulle serait coupée par le bord
    prise.traces = [...prise.traces.filter(q => t - q.t < 90), { t, ...ou }];
    if (compagnon) surFond(perso, ou);
  });
  const lacher = e => {
    if (!prise || e.pointerId !== prise.id) return;
    const { m, traces, tire, pret, depart, long, gigote } = prise;
    prise = null;
    clearTimeout(long);
    clearInterval(gigote);
    perso.style.cursor = '';
    if (!tire) {
      if (pret) { taire(perso); if (e.type === 'pointerup') decoller(perso, faire); } else if (e.type === 'pointerup') toucher(depart);
      return;
    }
    taire(perso);
    // Il reste là où on le pose. Lancé, il file dans la direction du doigt en tournant sur lui-même, puis s'arrête.
    const a = traces[0], b = traces[traces.length - 1], dt = a && b.t - a.t, frais = b && performance.now() - b.t < 60;
    const vx = dt > 8 ? (b.x - a.x) / dt : 0, vy = dt > 8 ? (b.y - a.y) / dt : 0, lance = frais && Math.hypot(vx, vy) * Math.hypot(m.a, m.b) > .55 && !mouvementsReduits.matches && perso.animate;
    // Sur l'accueil, il vit dans le ciel : lâché dehors, il y retourne par le plus court chemin
    const de = ou, but = lance ? borner(ou.x + vx * 260, ou.y + vy * 260, m) : [ou.x, ou.y];
    const [x, y] = compagnon ? dansLeCiel(perso, ...but) : debout ? [but[0], 0] : but, // dans un décor, il retombe sur ses pieds
      revient = Math.hypot(x - but[0], y - but[1]) > 1;
    if ((lance || revient) && !mouvementsReduits.matches && perso.animate) {
      const tours = lance ? (vx < 0 ? -360 : 360) : 0, pas = [];
      for (let i = 0; i <= 24; i++) {
        const u = 1 - Math.pow(1 - i / 24, 3), v = debout ? i * i / 576 : u;
        pas.push({ transform: `translate(${de.x + (x - de.x) * u}px, ${de.y + (y - de.y) * v}px) translate(50px, 55px) rotate(${tours * u}deg) translate(-50px, -55px)` });
      }
      poser(x, y);
      const vol = perso.vol = perso.animate(pas, { duration: lance ? 900 : debout ? 160 + 26 * Math.sqrt(Math.abs(de.y)) : 700, easing: 'linear' });
      if (compagnon) setTimeout(() => { if (perso.vol === vol) surFond(perso, ou); }, 250); // déjà rentré dans le ciel
      if (lance) { vibrer('lance'); perso.occupe = Date.now() + 5000; } else if (debout) setTimeout(() => { if (perso.isConnected && !prise) faire('surprise', 'pose'); }, 130 + 26 * Math.sqrt(Math.abs(de.y))); else faire('nage', 'pose');
      vol.onfinish = () => { if (perso.vol !== vol) return; perso.vol = null; if (lance && perso.isConnected && !prise) faire('tournis'); };
    } else {
      poser(x, y);
      if (compagnon) surFond(perso, ou);
      faire('surprise', 'pose');
    }
    if (compagnon) retenirPlace(perso, ou);
  };
  // « touch-action » ne vaut pas pour un morceau de dessin SVG : sans ceci, le téléphone fait défiler la page et coupe le déplacement
  if (!tient) for (const nom of ['touchstart', 'touchmove']) perso.addEventListener(nom, e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
  perso.addEventListener('pointerup', lacher);
  perso.addEventListener('pointercancel', lacher);
  perso.addEventListener('click', e => e.stopPropagation()); // le bilan de l'année change de page au toucher
  perso.addEventListener('contextmenu', e => e.preventDefault());
}

// Il flotte aussi en petit dans l'accueil, dans un dessin posé par-dessus la constellation. On peut le poser où on veut dans le ciel : il s'en souvient.
function inviterAbonaute() {
  const ciel = vue.nom === 'accueil' && reglages.compagnon && $('ecran').querySelector('.un-ciel'), dessin = ciel && ciel.querySelector('svg');
  if (!dessin || !dessin.libre) return;
  const { width, height } = dessin.viewBox.baseVal, libre = dessin.libre(), choisie = reglages.placeAbonaute;
  if (!libre && !choisie) return;
  const place = { e: libre ? libre.e : .5 };
  Object.assign(place, choisie ? serrerCiel(choisie.x, choisie.y, width, height) : { x: libre.x, y: libre.y });
  const lui = svg(width, height, abonaute(`translate(${place.x - 50 * place.e} ${place.y - 52 * place.e}) scale(${place.e})`, SALUE, { premier: 'coucou', humeur: humeur() }), '', 'compagnon');
  lui.place = place;
  dessin.after(lui);
  const perso = lui.querySelector('.abonaute');
  surFond(perso, { x: 0, y: 0 });
  reagirBudget(perso);
  if (reglages.conseils) conseiller(perso);
}
// Le budget vient d'être dépassé, ou de nouveau tenu : il réagit une fois, dès qu'on revient à l'accueil
function reagirBudget(perso) {
  const etat = !reglages.budget ? '' : humeur() === 'inquiet' ? 'depasse' : 'tenu', avant = reglages.budgetVu;
  if (etat === avant) return;
  const geste = etat === 'depasse' ? 'panique' : etat === 'tenu' && avant === 'depasse' ? 'soulage' : '';
  if (!geste) { reglages.budgetVu = etat; return enregistrerReglages(); }
  setTimeout(() => {
    if (!perso.isConnected || fenetre || reglages.budgetVu === etat) return;
    reglages.budgetVu = etat;
    enregistrerReglages();
    vibrer(VIBRATION_DU_GESTE[geste]);
    parler(perso, auHasard(MOTS[geste]), 4200);
    if (!mouvementsReduits.matches && perso.animate) perso.occupe = Date.now() + interrompre(perso, geste) + 2500;
  }, 1100);
}
// Le point du ciel le plus proche, à l'intérieur des bords (repère du ciel, puis repère du personnage)
const serrerCiel = (x, y, l, h) => ({ x: Math.max(26, Math.min(l - 26, x)), y: Math.max(36, Math.min(h - 32, y)) });
function dansLeCiel(perso, x, y) {
  const lui = perso.closest('.compagnon'), p = placeDe(perso, { x, y }), { width, height } = lui.viewBox.baseVal, q = serrerCiel(p.x, p.y, width, height);
  return [(q.x - lui.place.x) / lui.place.e, (q.y - lui.place.y) / lui.place.e];
}
const placeDe = (perso, ou) => { const p = perso.closest('.compagnon').place; return { x: p.x + ou.x * p.e, y: p.y + ou.y * p.e }; };
// En thème clair, sa combinaison blanche ne se voit que sur la nuit : hors du ciel, elle bleuit
function surFond(perso, ou) {
  const lui = perso.closest('.compagnon'), { x, y } = placeDe(perso, ou), { width, height } = lui.viewBox.baseVal;
  lui.classList.toggle('dehors', x < 0 || x > width || y < 0 || y > height);
}
function retenirPlace(perso, ou) {
  const { x, y } = placeDe(perso, ou);
  reglages.placeAbonaute = { x: Math.round(x), y: Math.round(y) };
  enregistrerReglages();
}
// De temps en temps, il donne un conseil ; pas plus de quatre par visite, pour ne pas fatiguer
let rangConseil = 0;
function conseiller(perso) {
  let reste = 4;
  const e = evenement();
  let salut = e && e.salut;
  const parlerPlusTard = attente => setTimeout(() => {
    if (!perso.isConnected || !reste) return;
    const L = salut ? [salut] : conseils(abos), libre = !(perso.occupe > Date.now()) && !document.hidden && !fenetre && !document.querySelector('.passage');
    if (!L.length) return;
    if (libre) {
      reste--;
      parler(perso, salut || L[rangConseil++ % L.length], 5000);
      salut = '';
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
  const { x, y: y0 } = perso.pose;
  perso.animate([[0, 0], [.21, 0], [.24, -3, 'ease-in'], [.46, haut], [.6, haut, 'ease-in'], [.8, 0], [1, 0]].map(([offset, y, easing = 'linear']) => ({ offset, transform: `translate(${x}px, ${y0 + y}px)`, easing })), { duration: GESTES.fusee.duree });
  setTimeout(() => { if (perso.isConnected) eclater(perso, 50, 92, 10); }, 660);
  setTimeout(() => { if (perso.isConnected) { eclater(perso, 50, 92, 7); parler(perso, auHasard(['Tadaa !', 'Encore !', 'Quelle vue !'])); } }, 2420);
}

// Passe d'un geste à l'autre sans à-coup : chaque partie repart de là où elle est
function interrompre(perso, nom) {
  const depuis = {};
  if (perso.finGeste > Date.now()) perso.querySelectorAll('[data-p]').forEach(e => { depuis[e.dataset.p] = getComputedStyle(e).transform; });
  const sols = [...perso.ownerSVGElement.querySelectorAll('[data-defile]')].map(e => [e, perso.finGeste > Date.now() && GESTES[perso.geste].defile ? new DOMMatrixReadOnly(getComputedStyle(e).transform).e % 390 : 0]);
  rangerObjets(perso);
  (perso.anims || []).forEach(a => a.cancel());
  const duree = faireGeste(perso, nom, depuis), g = GESTES[nom];
  // Le sol finit sa course : il se répète tous les 390, donc on ne voit pas de saut
  sols.forEach(([e, x]) => x && e.animate([{ transform: `translate(${x}px, 0)` }, { transform: `translate(${x < -195 ? -390 : 0}px, 0)` }], { duration: 350, easing: 'ease-out' }));
  if (g.eclat) setTimeout(() => { if (perso.isConnected && perso.geste === nom) eclater(perso, ...g.eclat, 9); }, duree * (g.eclatA || .3));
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
  const m = perso.getScreenCTM(), zoom = Math.hypot(m.a, m.b);
  let bas = 10;
  taire(perso);
  // Mesuré en pixels puis réduit d'un bloc : les navigateurs agrandissent de force les textes trop petits
  const regle = document.createElement('canvas').getContext('2d');
  regle.font = '700 15px Inter, sans-serif';
  const lignes = [''];
  T(texte).split(' ').forEach(mot => { const i = lignes.length - 1; if (lignes[i] && regle.measureText(lignes[i] + ' ' + mot).width > 200) lignes.push(mot); else lignes[i] += (lignes[i] && ' ') + mot; });
  const l = Math.max(...lignes.map(x => regle.measureText(x).width)) + 24, haut = 10 + lignes.length * 18, cadre = perso.ownerSVGElement.getBoundingClientRect(), milieu = m.a * 50 + m.c * bas + m.e;
  const dessous = m.b * 50 + m.d * bas + m.f - haut - 12 < (perso.closest('.compagnon') ? 0 : cadre.top); // trop haut : la bulle passe sous ses pieds
  if (dessous) bas = 96;
  const x = Math.max(cadre.left + l / 2 + 6, Math.min(cadre.right - l / 2 - 6, milieu)) - milieu;
  const e = svg(1, 1, `<g class="parole" data-brut="" pointer-events="none"><g transform="translate(50 ${bas}) scale(${1 / zoom})"><rect x="${x - l / 2}" y="${dessous ? 8 : -8 - haut}" width="${l}" height="${haut}" rx="14"/><path d="${dessous ? 'M-6 8.200h12l-6-8z' : 'M-6-8.200h12l-6 8z'}"/>${lignes.map((t, i) => `<text x="${x}" y="${dessous ? 27 + i * 18 : -16.7 - (lignes.length - 1 - i) * 18}" font-size="15" text-anchor="middle">${echapper(t)}</text>`).join('')}</g></g>`, '').firstChild;
  perso.append(e); // dedans : elle le suit quand il vole
  if (e.animate && mouvementPossible()) e.animate([{ transform: `translate(50px, ${bas}px) scale(0) translate(-50px, ${-bas}px)` }, { transform: `translate(50px, ${bas}px) scale(1.12) translate(-50px, ${-bas}px)`, offset: .7 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
  setTimeout(() => e.remove(), duree);
}
