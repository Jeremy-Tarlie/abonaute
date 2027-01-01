// Petites scènes animées en haut des fenêtres : l'abonaute et son étoile jouent le sujet du message, pour comprendre avant de lire.
// Chaque scène est une fonction du temps (en ms). Sans animations, on montre directement sa fin.

const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), melange = (a, b, u) => a + (b - a) * u;
const ALLURES = { doux: u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, freine: u => 1 - Math.pow(1 - u, 3), tombe: u => u * u, droit: u => u, rebond: u => 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2) };
// Suite d'étapes [moment, valeur, allure pour y arriver]
const etapes = (...L) => t => {
  if (t <= L[0][0]) return L[0][1];
  for (let i = 1; i < L.length; i++) if (t <= L[i][0]) return melange(L[i - 1][1], L[i][1], ALLURES[L[i][2] || 'doux']((t - L[i - 1][0]) / (L[i][0] - L[i - 1][0])));
  return L[L.length - 1][1];
};
const balance = (t, periode, force, decalage = 0) => Math.sin(t / periode * 2 * Math.PI + decalage) * force;
// Un ressort qui suit une valeur avec retard et rebond, calculé d'avance sur les six premières secondes
const PAS = 1000 / 240, NB_PAS = 1440;
function ressort(cible, raideur, frein) {
  const suite = [];
  let x = cible(0), v = 0;
  for (let i = 0; i < NB_PAS; i++) { suite.push(x); v += ((cible(i * PAS) - x) * raideur - v * frein) * PAS / 1000; x += v * PAS / 1000; }
  return t => { const i = borne(t / PAS, 0, NB_PAS - 2), k = Math.floor(i); return melange(suite[k], suite[k + 1], i - k); };
}
// Courbe lisse par des points [moment, x, y]
const trajet = (P, axe) => t => {
  const n = P.length, pente = j => j <= 0 || j >= n - 1 ? 0 : (P[j + 1][axe] - P[j - 1][axe]) / (P[j + 1][0] - P[j - 1][0]);
  if (t <= P[0][0]) return P[0][axe];
  if (t >= P[n - 1][0]) return P[n - 1][axe];
  let i = 1;
  while (t > P[i][0]) i++;
  const duree = P[i][0] - P[i - 1][0], u = (t - P[i - 1][0]) / duree, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * P[i - 1][axe] + (u3 - 2 * u2 + u) * pente(i - 1) * duree + (3 * u2 - 2 * u3) * P[i][axe] + (u3 - u2) * pente(i) * duree;
};
const formeEtoile = (r, l = 1, h = 1) => `M0 ${-r * h}Q${r * .16} ${-r * .16} ${r * l} 0Q${r * .16} ${r * .16} 0 ${r * h}Q${-r * .16} ${r * .16} ${-r * l} 0Q${-r * .16} ${-r * .16} 0 ${-r * h}z`;
const nuance = (a, b, u) => { const c = (s, i) => parseInt(s.substr(i, 2), 16); return `rgb(${[1, 3, 5].map(i => Math.round(melange(c(a, i), c(b, i), u))).join()})`; };
const OR = '#ffd25e', ROUGE = '#ff6b5e', VERT = '#4fc38d', ORANGE = '#ff7a59', NUIT = '#0b0e27', TERRE = '#2a3270';

// Le bonhomme : ses articulations, et où se trouve sa main selon les angles
const ATTACHES = { epauleG: [38, 56], epauleD: [62, 54], coudeG: [9, 0], coudeD: [9, 0], jambeG: [43, 70], jambeD: [57, 70] };
const PIEDS = [50, 87], TAILLE = .95;
function mainDroite(epaule, coude = 0) {
  const r = Math.PI / 180;
  return [62 + 9 * Math.cos(epaule * r) + 10 * Math.cos((epaule + coude) * r), 54 + 9 * Math.sin(epaule * r) + 10 * Math.sin((epaule + coude) * r)];
}
// o : x, y (où va le point « par » du dessin), rot, haut (écrasement), articulations, tete, regard, visage
function poser(perso, o, t) {
  const [a, b] = o.par || PIEDS, h = o.haut || 1;
  perso.setAttribute('transform', `translate(${o.x} ${o.y}) rotate(${o.rot || 0}) scale(${TAILLE * (2 - h)} ${TAILLE * h}) translate(${-a} ${-b})`);
  const partie = p => perso.parties[p] || (perso.parties[p] = perso.querySelector(`[data-p=${p}]`)), v = o.visage || '';
  const repos = { epauleG: 135, epauleD: 45, coudeG: -10, coudeD: 10, jambeG: 108, jambeD: 72 };
  for (const p in ATTACHES) partie(p).setAttribute('transform', place(ATTACHES[p][0], ATTACHES[p][1], o[p] === undefined ? repos[p] : o[p]));
  partie('tete').setAttribute('transform', `rotate(${o.tete || 0} 50 50)`);
  partie('visage').setAttribute('transform', `translate(${(o.regard || [0, 0]).join(' ')})`);
  partie('yeux').setAttribute('transform', Math.abs(t % 2300 - 2100) < 60 ? 'translate(0 31.500) scale(1 .1)' : '');
  for (const p of ['joie', 'oh', 'dodo']) partie(p).setAttribute('opacity', v === p ? 1 : 0);
  partie('yeux').setAttribute('opacity', v === 'joie' || v === 'dodo' ? 0 : 1);
  partie('sourire').setAttribute('opacity', v === 'oh' ? 0 : 1);
  partie('sourire').setAttribute('d', v === 'triste' ? 'M47 41q3-3 6 0' : 'M47 39q3 3 6 0');
}
// Petits sauts de joie à partir d'un moment : hauteur, et bras levés
const sauts = (t, de, n = 2) => t < de || t > de + n * 620 ? 0 : Math.sin((t - de) % 620 / 620 * Math.PI);
const solEn = x => { const u = (x + 2) / 312; return 153 - 44 * u * (1 - u); };
const SOL = `<path d="M-2 170V150Q154 128 310 150V170z" fill="${TERRE}"/><circle cx="86" cy="157" r="5" fill="#1f2760"/><circle cx="282" cy="159" r="6" fill="#1f2760"/>`;
const uneEtoile = (cls, r, c = OR, l = 1, h = 1) => `<path data-s="${cls}" d="${formeEtoile(r, l, h)}" fill="${c}"/>`;
const gerbe = (t, x, y, n = 9) => [...Array(n)].map((_, i) => { const a = Math.PI * (1 + (i + .5) / n); return { t, x, y, vx: Math.cos(a) * (70 + i * 37 % 60), vy: Math.sin(a) * (60 + i * 53 % 70), r: 3 + i % 3 }; });
// Coffre spatial : une capsule posée sur ses pieds, une porte blindée ronde (charnière à droite), un code en bas et un voyant au sommet
const METAL = '#dfe4fb', OMBRE = '#98a3dc', GOUFFRE = '#151a45';
const enRond = (n, f) => [...Array(n)].map((_, i) => f(Math.cos((i + .5) * 2 * Math.PI / n), Math.sin((i + .5) * 2 * Math.PI / n))).join('');
const COFFRE = {
  fond: `<ellipse cx="229" cy="152" rx="54" ry="5" fill="#1f2760"/><g data-s="capsule"><path d="M-36 134L-46 149M36 134L46 149" stroke="${OMBRE}" stroke-width="6" stroke-linecap="round"/><path d="M-53 150H-40M40 150H53" stroke="${CORAIL}" stroke-width="5" stroke-linecap="round"/><path d="M0 38V24" stroke="${OMBRE}" stroke-width="2.500"/><circle data-s="voyant" cy="21" r="5"/>
    <path d="M-43 143Q-48 143 -47 137L-38 74Q-32 36 0 35Q32 36 38 74L47 137Q48 143 43 143z" fill="${METAL}"/><path d="M31 53Q36.500 62 38 74L47 137Q48 143 43 143H27Q33 143 32 137L27 74Q26 62 23 55z" fill="${OMBRE}" opacity=".6"/><path d="M-32 54Q-22 35.500 0 35Q22 35.500 32 54Q0 62 -32 54z" fill="${CORAIL}"/>
    <rect x="-20" y="128" width="40" height="11" rx="4" fill="${NUIT}"/>${[0, 1, 2, 3].map(i => `<circle data-s="code${i}" cx="${-12 + i * 8}" cy="133.500" r="2.300"/>`).join('')}<circle cy="95" r="29" fill="#6677e8"/><circle cy="95" r="24" fill="${GOUFFRE}"/><path d="M-22.500 103a24 24 0 0 0 45 0z" fill="#232b66"/><circle cy="95" r="24" fill="none" stroke="#4a58c4" stroke-width="2"/><circle data-s="lueur" cy="95" r="23" fill="${OR}" opacity="0"/></g>`,
  devant: `<g data-s="porte"><g data-s="tranche"><circle cx="-26" r="25" fill="#5967c4"/></g><g stroke="${OMBRE}" stroke-width="5" stroke-linecap="round">${enRond(8, (c, s) => `<path d="M${chiffre(-26 + 22 * c)} ${chiffre(22 * s)}L${chiffre(-26 + 26.5 * c)} ${chiffre(26.5 * s)}"/>`)}</g><circle data-s="face" cx="-26" r="23.500"/><g data-s="dedans"><circle cx="-26" r="16" fill="#5967c4"/><circle cx="-26" r="9" fill="${METAL}"/>${enRond(8, (c, s) => `<path d="M${chiffre(-26 + 8 * c)} ${chiffre(8 * s)}L${chiffre(-26 + 20 * c)} ${chiffre(20 * s)}" stroke="${METAL}" stroke-width="3"/>`)}</g><g data-s="dehors"><circle cx="-26" r="18" fill="#c3cbf3"/><g data-s="volant"><path d="M0 -14V14M-12.100 -7L12.100 7M-12.100 7L12.100 -7" stroke="${CORAIL}" stroke-width="4" stroke-linecap="round"/><circle r="9" fill="none" stroke="${CORAIL}" stroke-width="3.500"/><circle r="4" fill="${OR}"/></g></g></g>`
};
// angle de la porte : 0 fermée, 140 grand ouverte ; lueur : lumière de l'étoile ; volant : son angle ; etat : couleur du voyant et de l'écran
function ouvrirCoffre(q, angle, { dx = 0, lueur = 0, volant = 0, etat = OR, code = 4 } = {}) {
  const c = Math.cos(angle * Math.PI / 180), s = Math.sin(angle * Math.PI / 180);
  q('capsule').setAttribute('transform', `translate(${229 + dx} 0)`);
  q('porte').setAttribute('transform', `translate(${255 + dx} 95) scale(${chiffre(c * 100) / 100 || .01} 1)`);
  q('tranche').setAttribute('transform', `translate(${Math.abs(c) < .05 ? 0 : -5 * s / c * .8} 0)`);
  q('face').setAttribute('fill', c > 0 ? '#f4f6ff' : OMBRE);
  q('dehors').setAttribute('opacity', c > 0 ? 1 : 0);
  q('dedans').setAttribute('opacity', c > 0 ? 0 : 1);
  q('volant').setAttribute('transform', `translate(-26 0) rotate(${volant})`);
  q('lueur').setAttribute('opacity', lueur);
  q('voyant').setAttribute('fill', etat);
  for (let i = 0; i < 4; i++) q('code' + i).setAttribute('fill', i < code ? etat : '#38428a');
}
const mettre = (e, x, y, angle = 0, k = 1, k2 = k) => e.setAttribute('transform', `translate(${x} ${y}) rotate(${angle}) scale(${Math.max(k, .001)} ${Math.max(k2, .001)})`);

// Une scène : { h, fond, devant, etincelles, pose(t), image(t, q) }. q('nom') donne l'élément data-s="nom".
const SCENES = {
  hausse: i => ballon(true, i),
  baisse: i => ballon(false, i),
  // Il sonne une étoile comme une cloche
  rappel() {
    const coup = t => t < 600 ? -1 : (t - 600) % 1500, tire = t => coup(t) < 0 ? 0 : etapes([0, 0], [170, 1, 'freine'], [420, 0], [1500, 0])(coup(t));
    const angle = t => coup(t) < 90 ? 0 : Math.sin((coup(t) - 90) / 430 * 2 * Math.PI) * 24 * Math.exp(-(coup(t) - 90) / 520);
    return { fond: SOL + `<path data-s="corde" fill="none" stroke="#b4bbdf" stroke-width="1.800"/><g data-s="cloche"><path d="M0 0V30" stroke="#b4bbdf" stroke-width="2"/><path transform="translate(0 58)" d="${formeEtoile(32)}" fill="${OR}"/></g><g data-s="ondes" fill="none" stroke="${OR}" stroke-width="4" stroke-linecap="round"><path d="M146 40q-9 16 0 32M132 32q-15 24 0 48M226 40q9 16 0 32M240 32q15 24 0 48"/></g>`,
      pose: t => { const k = tire(t); return { x: 142, y: solEn(142), haut: 1 - .13 * k, epauleD: -52 + 20 * k, coudeD: -10, epauleG: 140 + 40 * k, tete: 6 - 9 * k, regard: [2, -2.5], visage: coup(t) > 150 && coup(t) < 900 ? 'joie' : '', jambeG: 110 + 8 * k, jambeD: 70 - 8 * k }; },
      image(t, q) {
        const a = angle(t), k = tire(t), m = mainDroite(-52 + 20 * k, -10), h = 1 - .13 * k, mx = 142 + (m[0] - 50) * TAILLE * (2 - h), my = solEn(142) + (m[1] - 87) * TAILLE * h, r = a * Math.PI / 180;
        mettre(q('cloche'), 186, -4, a);
        q('corde').setAttribute('d', `M${186 - Math.sin(r) * 86} ${-4 + Math.cos(r) * 86}Q${178 + 10 * (1 - k)} 104 ${mx} ${my}`);
        q('ondes').style.opacity = coup(t) < 0 ? 0 : etapes([60, 0], [200, 1], [700, .7], [1100, 0])(coup(t));
      } };
  },
  // Ses étoiles s'éteignent une à une
  danger() {
    const P = [[46, 62], [98, 30], [154, 22], [210, 32], [262, 64]], fin = i => 750 + i * 430, qui = t => borne(Math.floor((t - 550) / 430), 0, 4), tourne = ressort(t => t < 550 ? -1 : t > 3100 ? 0 : (qui(t) - 2) / 2, 90, 14);
    return { fond: SOL + `<path d="M${P.map(p => p.join(' ')).join('L')}" fill="none" stroke="#38428a" stroke-width="2" stroke-dasharray="4 6"/>` + P.map((p, i) => `<g data-s="e${i}"><path d="${formeEtoile(19)}" stroke="${ROUGE}" stroke-width="2.200" fill="${NUIT}"/><path data-s="vive${i}" d="${formeEtoile(19)}" fill="${OR}"/></g>`).join(''),
      etincelles: P.flatMap((p, i) => gerbe(fin(i), p[0], p[1], 6)),
      pose(t) {
        const k = tourne(t), b = etapes([2750, 0], [3150, 1])(t), v = t < 2750 ? Math.abs(balance(t, 430, 5)) : 0;
        return { x: 154, y: solEn(154) - v, rot: k * 5, tete: k * 12 + (t > 3200 ? balance(t, 900, 6) : 0), regard: [k * 4, melange(-3, 1, b)], visage: t < 700 ? '' : t < 2900 ? 'oh' : 'triste',
          epauleG: melange(215 - Math.max(0, k) * 50, 238, b), coudeG: melange(0, 62, b), epauleD: melange(-35 + Math.max(0, -k) * 50, -58, b), coudeD: melange(0, -62, b) };
      },
      image(t, q) { P.forEach((p, i) => { const u = borne((t - fin(i)) / 260); mettre(q('e' + i), p[0], p[1], 0, 1 + Math.sin(u * Math.PI) * .35); q('vive' + i).setAttribute('opacity', 1 - u); }); } };
  },
  // L'étoile lui tombe sur la tête
  erreur() {
    const tape = 820, X = trajet([[300, 150], [tape, 156], [1150, 204], [1480, 238], [1700, 246], [1850, 248]], 1), Y = etapes([300, -30], [tape, 62, 'tombe'], [1120, 34, 'freine'], [1480, solEn(238) - 12, 'tombe'], [1620, solEn(246) - 24, 'freine'], [1800, solEn(248) - 12, 'tombe']), tete = ressort(t => t > tape && t < tape + 160 ? 50 : 0, 130, 7);
    return { fond: SOL + `<g data-s="chute">${uneEtoile('', 24)}<path d="M-3 -21L4 -8L-4 1L5 11L1 20" stroke="${NUIT}" stroke-width="3" fill="none" stroke-linejoin="round"/></g>`, devant: [0, 1, 2].map(n => uneEtoile('tour' + n, 6, '#ffffff')).join(''), etincelles: [...gerbe(tape, 156, 72, 8), ...gerbe(1480, 238, 140, 6)],
      pose: t => ({ x: 154, y: solEn(154), haut: etapes([tape, 1], [tape + 90, .74, 'freine'], [tape + 300, 1.08], [tape + 480, 1])(t), tete: tete(t) * .5 + (t > tape ? balance(t, 1500, 7) : 0), rot: t > tape ? balance(t, 1500, 3) : 0, regard: t < tape ? [0, -3] : [balance(t, 1500, 2), 0], visage: t < 480 ? '' : t < 1900 ? 'oh' : 'triste', epauleG: etapes([450, 135], [700, 225], [tape + 150, 160], [1900, 122])(t), epauleD: etapes([450, 45], [700, -45], [tape + 150, 20], [1900, 58])(t) }),
      image(t, q) {
        mettre(q('chute'), X(t), Y(t), etapes([300, -40], [tape, 0], [1800, 385, 'freine'])(t));
        for (let n = 0; n < 3; n++) { const a = t / 900 * 2 * Math.PI + n * 2.1; mettre(q('tour' + n), 154 + 27 * Math.cos(a), 76 + 7 * Math.sin(a), 0, borne((t - tape - 250) / 250) * (.8 + .25 * Math.sin(a))); }
      } };
  },
  // Il range son étoile au coffre
  sauvegarde() {
    const lance = 1750, X = etapes([250, 40], [1550, 148, 'droit']), marche = t => t > 250 && t < 1550 ? 1 : 0;
    return { fond: SOL + COFFRE.fond + uneEtoile('etoile', 21), devant: COFFRE.devant, etincelles: [...gerbe(2320, 229, 90, 6), ...gerbe(2720, 229, 60, 9)],
      pose(t) {
        const p = marche(t), s = sauts(t, 2900), b = etapes([lance - 200, 0], [lance, -12], [lance + 140, 16], [lance + 420, 0])(t);
        return { x: X(t), y: solEn(X(t)) - Math.abs(balance(t, 420, 4 * p)) - s * 13, rot: b + p * 3, epauleG: etapes([lance, 250], [lance + 140, 300], [2450, 140], [2700, 235, 'rebond'])(t), epauleD: etapes([lance, -70], [lance + 140, 0], [2450, 40], [2700, -55, 'rebond'])(t), coudeG: 0, coudeD: 0, jambeG: 108 + balance(t, 420, 30 * p), jambeD: 72 - balance(t, 420, 30 * p), regard: [3, t < lance ? -1 : 1], visage: t > 2450 ? 'joie' : '', haut: t > 2900 ? 1 + (s - .5) * .08 : 1 };
      },
      image(t, q) {
        const u = borne((t - lance - 90) / 480), x0 = X(t) + 3, y0 = solEn(X(t)) - 86 - Math.abs(balance(t, 420, 4 * marche(t)));
        mettre(q('etoile'), melange(x0, 229, u), melange(y0, 95, u) - Math.sin(u * Math.PI) * 30, u * 360, t > 2800 ? 0 : 1 - .25 * u);
        ouvrirCoffre(q, etapes([2400, 140], [2720, 0, 'tombe'])(t), { lueur: etapes([2200, 0], [2320, .45])(t), dx: t > 2720 && t < 2900 ? balance(t, 90, 1.2) : 0, volant: etapes([2720, 0], [3300, 240, 'freine'])(t), etat: t > 3150 ? VERT : OR, code: borne(Math.floor((t - 2750) / 110), 0, 4) });
      } };
  },
  // Le coffre s'ouvre et l'étoile en jaillit
  ouverture() {
    return { fond: SOL + COFFRE.fond + uneEtoile('etoile', 26), devant: COFFRE.devant, etincelles: [...gerbe(1330, 222, 92, 12), ...gerbe(1750, 172, 38, 8)],
      pose(t) { const s = sauts(t, 1750); return { x: 112, y: solEn(112) - s * 15, haut: t < 1100 ? 1 - .06 * borne((t - 300) / 500) : t < 1500 ? etapes([1100, .94], [1280, 1.1], [1500, 1])(t) : 1, tete: t < 1200 ? 8 : -4 + balance(t, 1600, 4), regard: [3.5, t < 1200 ? 1.5 : -2.5], visage: t < 1200 ? '' : t < 1650 ? 'oh' : 'joie', epauleG: etapes([1150, 120], [1400, 215], [1750, 238])(t) + balance(t, 1300, 6), epauleD: etapes([1150, 50], [1400, -20], [1750, -58])(t) + balance(t, 1300, 6, 1) }; },
      image(t, q) {
        const u = borne((t - 1330) / 420), v = ALLURES.freine(u);
        mettre(q('etoile'), melange(229, 172, v), melange(95, 40, v) - Math.sin(u * Math.PI) * 12 + (t > 1750 ? balance(t - 1750, 2200, 4) : 0), etapes([1330, -180], [1900, 0, 'freine'])(t), t < 1000 ? 0 : melange(.7, 1, v));
        ouvrirCoffre(q, etapes([1050, 0], [1330, 152, 'freine'], [1600, 138])(t), { lueur: etapes([1050, .8], [1400, .8], [2000, .35])(t) + balance(t, 1600, .08), volant: etapes([350, 0], [1050, -300])(t), etat: t > 850 ? VERT : OR, code: borne(Math.floor((t - 300) / 130), 0, 4), dx: t > 350 && t < 1050 ? balance(t, 110, .7) : 0 });
      } };
  },
  // Il tire sur un coffre verrouillé
  cadenas() {
    const force = t => t > 500 && t < 2300 ? etapes([0, 0], [330, 1], [480, 0], [600, 0])((t - 500) % 600) : 0;
    return { fond: SOL + COFFRE.fond, devant: COFFRE.devant + `<g data-s="cadenas"><path d="M-8 0V-8a8 8 0 0 1 16 0V0" fill="none" stroke="#6677e8" stroke-width="4.500"/><rect x="-13" y="-2" width="26" height="21" rx="5" fill="${OR}"/><circle cy="6.500" r="3" fill="${NUIT}"/><path d="M0 7v6" stroke="${NUIT}" stroke-width="2.600" stroke-linecap="round"/></g>`,
      pose(t) { const f = force(t), r = etapes([2300, 0], [2700, 1])(t); return { x: melange(177, 148, r), y: solEn(160), rot: -f * 13 * (1 - r), haut: 1 - f * .06, epauleD: melange(28, -14, r), coudeD: melange(-12, -98 + balance(t, 260, 9) * r, r), epauleG: melange(60, 128, r), coudeG: melange(-25, -12, r), jambeG: 112, jambeD: 72 - f * 18, tete: melange(-f * 8, 12, r), regard: [3, melange(1, -1, r)], visage: f > .2 ? 'oh' : '' }; },
      image(t, q) { const f = force(t), non = t > 500 && t < 3200; q('volant').setAttribute('visibility', 'hidden'); ouvrirCoffre(q, f * 16, { dx: f * -1.5, etat: non && t % 300 < 150 ? '#5a2a3a' : ROUGE }); mettre(q('cadenas'), 229 - f * 2.500, 89, non ? balance(t, 200, 9 * (t < 2300 ? f : borne((3200 - t) / 900))) : 0); } };
  },
  // Il lance l'étoile sur le bon jour
  agenda() {
    const lance = 950, pose = 1480, cases = [0, 1, 2].map(r => [0, 1, 2, 3].map(c => `<rect x="${172 + c * 24}" y="${62 + r * 22}" width="17" height="15" rx="3" fill="#c5cdf3"/>`).join('')).join('');
    return { fond: SOL + `<g data-s="page"><path d="M180 124v28M248 124v28" stroke="#8f98c9" stroke-width="5"/><rect x="162" y="26" width="104" height="106" rx="9" fill="#ffffff"/><path d="M162 52V35a9 9 0 0 1 9-9H257a9 9 0 0 1 9 9V52z" fill="${CORAIL}"/><path d="M186 19v14M242 19v14" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>${cases}</g>`, devant: uneEtoile('etoile', 17, '#f0b11d'), etincelles: gerbe(pose, 228, 92, 10),
      pose(t) { const s = sauts(t, 1850); return { x: 84, y: solEn(84) - s * 14, rot: etapes([500, 0], [lance - 60, -14], [lance + 120, 15], [1400, 0])(t), epauleD: etapes([500, 20], [lance - 60, -104], [lance + 100, 5, 'droit'], [1500, 30], [1800, -58, 'rebond'])(t), coudeD: 0, epauleG: etapes([500, 135], [lance, 165], [1500, 135], [1800, 236, 'rebond'])(t), jambeD: etapes([500, 72], [lance - 60, 40], [lance + 120, 74])(t), regard: [3, -1], visage: t > pose ? 'joie' : '' }; },
      image(t, q) {
        const u = borne((t - lance) / (pose - lance)), r = etapes([500, 20], [lance - 60, -104], [lance + 100, 5, 'droit'])(t), m = mainDroite(r), x0 = 84 + (m[0] - 50) * TAILLE, y0 = solEn(84) + (m[1] - 87) * TAILLE;
        mettre(q('etoile'), melange(x0, 228.5, u), melange(y0 - 8, 91.5, u) - Math.sin(u * Math.PI) * 44, u * 540, t < pose ? 1 : etapes([pose, 1.5], [pose + 260, 1, 'rebond'])(t) + balance(t, 1600, .05));
        q('page').setAttribute('transform', `rotate(${t > pose ? Math.sin((t - pose) / 90) * 2.5 * Math.exp(-(t - pose) / 260) : 0} 214 150)`);
      } };
  },
  // Les pièces reviennent une à une
  rembourse() {
    const arrive = i => 800 + i * 380, N = 5;
    return { fond: SOL + [...Array(N)].map((_, i) => `<g data-s="p${i}"><path d="M-25 0v8a25 8 0 0 0 50 0v-8" fill="#d99a16"/><ellipse rx="25" ry="8" fill="${OR}"/><path d="${formeEtoile(9, 1, .42)}" fill="#d99a16"/></g>`).join(''), etincelles: [...Array(N)].flatMap((_, i) => gerbe(arrive(i), 222, 146 - i * 9, 4)),
      pose(t) { const s = sauts(t, 2750), n = (t - 420) % 380 / 380, k = t > 420 && t < 2400 ? Math.sin(n * Math.PI) : 0; return { x: 126, y: solEn(126) - s * 15, tete: k * 8 - 3, regard: [melange(-2, 4, n * (t < 2400 ? 1 : 0)), -2], visage: t > 1100 ? 'joie' : 'oh', epauleG: t < 2500 ? 200 + k * 20 : 236 + balance(t, 1300, 6), epauleD: t < 2500 ? -20 - k * 30 : -56 + balance(t, 1300, 6) }; },
      image(t, q) { for (let i = 0; i < N; i++) { const u = borne((t - arrive(i) + 560) / 560), c = Math.exp(-Math.max(0, t - arrive(i)) / 120) * (t > arrive(i) ? 1 : 0); mettre(q('p' + i), melange(-40, 222, u), melange(90, 142 - i * 9, u * u) - Math.sin(u * Math.PI) * 84, (1 - u) * -200, 1 + c * .15, 1 - c * .3); } } };
  },
  // Il s'endort sur son étoile
  pause() {
    return { fond: `<path d="M262 18a30 30 0 1 0 22 46a25 25 0 0 1-22-46z" fill="#8f98c9"/>` + uneEtoile('lit', 50, '#8291f5', 1.1, .72), devant: [0, 1, 2].map(n => `<path data-s="z${n}" d="M-5 -5h10l-10 10h10" fill="none" stroke="#ffffff" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/>`).join(''),
      pose(t) { const d = borne((t - 700) / 700), y = balance(t, 3600, 4); return { x: 146, y: 100 + y - 10, par: [50, 72], rot: etapes([300, -6], [1400, -42])(t) + balance(t, 3600, 2), epauleG: melange(150, 225, d), coudeG: melange(0, -118, d), epauleD: melange(40, 62, d), coudeD: melange(0, 50, d), jambeG: 92 + balance(t, 3600, 3), jambeD: 66 + balance(t, 3600, 3), tete: melange(0, 12, d) + balance(t, 3600, 3), visage: t > 1250 ? 'dodo' : '', haut: 1 + balance(t, 3600, .02) }; },
      image(t, q) { mettre(q('lit'), 150, 104 + balance(t, 3600, 4), balance(t, 3600, 2)); for (let n = 0; n < 3; n++) { const u = ((t - 1500) / 3000 + n / 3) % 1; q('z' + n).style.opacity = t < 1500 + n * 1000 ? 0 : Math.sin(u * Math.PI); mettre(q('z' + n), 116 - u * 22 + balance(t, 1400, 3, n), 46 - u * 40, -10, .6 + u * .9); } } };
  },
  // Il plante son drapeau
  objectif() {
    const plante = 1050, chute = etapes([450, -75], [plante, 0, 'tombe']);
    return { fond: SOL + `<g data-s="mat"><path d="M0 0V-104" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/><path data-s="toile" fill="${CORAIL}"/>${uneEtoile('blason', 11)}</g>`, etincelles: gerbe(plante, 178, 142, 10),
      pose(t) { const y = chute(t), s = sauts(t, 1700); return { x: 158 - s * 2, y: solEn(158) + y, haut: etapes([plante, 1.06], [plante + 90, .78, 'freine'], [plante + 320, 1.07], [plante + 500, 1])(t), epauleD: 12, coudeD: -24, epauleG: etapes([plante, 225], [plante + 120, 130], [1700, 236, 'rebond'])(t) + (t > 1700 ? balance(t, 900, 12) : 0), jambeG: t < plante ? 128 : 108, jambeD: t < plante ? 52 : 72, tete: t > 1700 ? balance(t, 1800, 5) : 0, visage: t < plante ? 'oh' : 'joie', regard: [1, t < plante ? 2 : -1] }; },
      image(t, q) {
        const d = etapes([plante, .08], [plante + 520, 1, 'rebond'])(t), v = k => Math.sin(t / 210 - k) * 4 * d;
        mettre(q('mat'), 180, solEn(180) + chute(t) + 2, t > plante ? Math.sin((t - plante) / 60) * 6 * Math.exp(-(t - plante) / 260) : 0);
        q('toile').setAttribute('d', `M2 -102Q${20 * d} ${-106 + v(0)} ${38 * d} ${-100 + v(1)}T${74 * d} ${-102 + v(2)}V${-64 + v(2)}Q${56 * d} ${-58 + v(1.5)} ${38 * d} ${-63 + v(1)}T2 -64z`);
        mettre(q('blason'), 37 * d, -82 + v(1), 0, d);
      } };
  },
  // Une étoile-fusée l'emmène
  fusee() {
    const m = mainDroite(-62), Y = etapes([0, 190], [900, 44, 'rebond']), X = t => 168 + balance(t, 2600, 12), corps = ressort(t => 8 + balance(t, 2600, 12, 1), 40, 5);
    return { fond: [...Array(12)].map((_, i) => `<path data-s="t${i}" d="M0 0v${14 + i * 7 % 16}" stroke="#5a659e" stroke-width="2" stroke-linecap="round"/>`).join('') + `<path data-s="feu" fill="${CORAIL}"/><path data-s="feu2" fill="${OR}"/>` + uneEtoile('etoile', 30, '#ffffff'),
      pose(t) { const a = corps(t), r = a * Math.PI / 180; return { x: X(t) - Math.sin(r) * 30, y: Y(t) + balance(t, 190, 1.2) + Math.cos(r) * 30, par: m, rot: a, epauleD: -62, coudeD: 0, epauleG: 200 + balance(t, 500, 14), jambeG: 104 + balance(t, 380, 12), jambeD: 76 + balance(t, 380, 12, 2), tete: -6, regard: [2, -2.5], visage: 'joie' }; },
      image(t, q) {
        const x = X(t), y = Y(t) + balance(t, 190, 1.2), f = 1 + balance(t, 110, .18);
        mettre(q('etoile'), x, y, balance(t, 2600, 6));
        const flamme = (l, haut) => `M${x + 5 - l} ${y + 12}Q${x + 5 - l * 1.3} ${y + haut * .6} ${x + 6} ${y + haut * f}Q${x + 5 + l * 1.3} ${y + haut * .6} ${x + 5 + l} ${y + 12}z`;
        q('feu').setAttribute('d', flamme(11, 78));
        q('feu2').setAttribute('d', flamme(6, 52));
        for (let i = 0; i < 12; i++) mettre(q('t' + i), (i * 83 + 20) % 300, (i * 61 + t * (.16 + i % 4 * .05)) % 210 - 35);
      } };
  },
  // Il atterrit à côté du numéro de version
  nouveau({ mot = '' }) {
    const pose = 900, X = 246;
    return { fond: SOL + `<g data-s="mot"><text text-anchor="middle" font-size="${mot.length > 4 ? 56 : 68}" fill="${OR}">${echapper(mot)}</text></g>`, etincelles: [...gerbe(420, 116, 84, 12), ...gerbe(pose, X, 148, 9), ...gerbe(1900, 116, 70, 10)],
      pose(t) { const s = sauts(t, 1250); return { x: X, y: solEn(X) + etapes([350, -190], [pose, 0, 'tombe'])(t) - s * 16, haut: etapes([pose, 1.1], [pose + 90, .74, 'freine'], [pose + 320, 1.08], [pose + 480, 1])(t), epauleG: etapes([pose, 230], [pose + 120, 140], [1250, 205, 'rebond'])(t) + balance(t, 1200, 8), epauleD: etapes([pose, -50], [pose + 120, 40], [1250, -58, 'rebond'])(t) + (t > 2500 ? balance(t, 480, 14) : 0), jambeG: t < pose ? 128 : 108, jambeD: t < pose ? 52 : 72, regard: [-3, -1], tete: -5, visage: t < pose ? 'oh' : 'joie' }; },
      image(t, q) { mettre(q('mot'), 116, 104 - sauts(t, pose, 1) * (t < pose + 620 ? 8 : 0), 0, etapes([150, 0], [520, 1, 'rebond'])(t)); } };
  },
  // Il réfléchit, et un point d'interrogation se dessine en étoiles
  question() {
    const P = [[196, 46], [204, 28], [222, 20], [240, 28], [245, 46], [234, 62], [223, 76], [222, 104]];
    return { fond: SOL + P.map((p, i) => uneEtoile('q' + i, i === 7 ? 11 : 9)).join(''),
      pose: t => ({ x: 128, y: solEn(128), rot: balance(t, 3000, 2), tete: 10 + balance(t, 3000, 5), regard: [3, -2.5], epauleD: etapes([200, 45], [650, -10])(t), coudeD: etapes([200, 10], [650, -96])(t) + (t > 650 ? balance(t, 420, 8) : 0), epauleG: 124, coudeG: -58 }),
      image(t, q) { P.forEach((p, i) => mettre(q('q' + i), p[0], p[1] + balance(t, 2200, 2, i * .5), 0, etapes([350 + i * 110, 0], [640 + i * 110, 1, 'rebond'])(t) * (1 + balance(t, 1400, .08, i)))); } };
  }
};

// Prix qui change : son étoile-ballon l'emporte s'il monte, le redépose en douceur s'il baisse
function ballon(monte, { avant, apres, devise }) {
  const fil = 44, bras = -62, par = mainDroite(bras), terre = 181, debout = terre - (87 - par[1]) * TAILLE, couleurFin = monte ? ORANGE : VERT, x0 = 66, x1 = 214, pose = 2950;
  const P = monte ? [[1150, x0, debout - fil], [1750, 92, debout - fil - 26], [2500, 176, 74], [3050, 222, 44], [3500, 214, 50], [5600, 216, 46]] : [[500, 70, 34], [1100, 122, 58], [1700, 112, 80], [2300, 182, 98], [pose, x1, debout - fil]];
  const de = monte ? 1150 : 500, a = monte ? 3050 : pose, compte = monte ? 1950 : 2400, tx = trajet(P, 1), ty = trajet(P, 2);
  const X = t => tx(t) + (!monte && t > pose ? balance(t - pose, 2200, 5) * borne((t - pose) / 800) : 0);
  const Y = t => ty(t) + (monte ? balance(t, 2100, 3) * borne((t - 3000) / 700) : t < pose ? 0 : -balance(t - pose, 1700, 3) * borne((t - pose) / 600));
  const vx = t => (X(t + 4) - X(t - 4)) / .008, vy = t => (Y(t + 4) - Y(t - 4)) / .008, force = monte ? .55 : .9;
  const corps = ressort(t => Math.atan2(vx(t) * force, 620 - vy(t) * force) * 180 / Math.PI, monte ? 44 : 40, monte ? 4.2 : 3.6), jambes = ressort(corps, 38, 4.5);
  const taille = monte ? etapes([0, .5], [350, .5], [620, .78, 'rebond'], [700, .72], [960, 1.06, 'rebond'], [1100, 1]) : etapes([500, 1.1], [pose, .86]);
  const points = [], etincelles = monte ? [] : gerbe(pose, x1 - 8, terre, 9);
  for (let t = de; t < a; t += 6) { const d = points[points.length - 1]; if (!d || Math.hypot(X(t) - d.x, Y(t) - d.y) > 9) points.push({ x: X(t), y: Y(t), t }); }
  for (let t = de, i = 0; t < a; t += 38, i++) if (Math.hypot(vx(t), vy(t)) > 90) etincelles.push({ t, x: X(t), y: Y(t), vx: -vx(t) * .12 + Math.sin(i * 12.9) * 46, vy: -vy(t) * .12 + Math.cos(i * 7.7) * 46, r: 2 + i * 7 % 5 * .7 });
  const lache = t => monte ? t < 1180 : t >= pose; // debout au sol : il ne pend plus au fil
  function poseBallon(t) {
    const g = (jambes(t) - corps(t)) * 1.5;
    if (monte) {
      const panique = borne((t - 1150) / 300) * (1 - borne((t - 3000) / 1300)), r = corps(t) * Math.PI / 180;
      return { ...(lache(t) ? { x: x0, y: debout } : { x: X(t) - Math.sin(r) * fil, y: Y(t) + Math.cos(r) * fil, rot: corps(t) }), par, haut: etapes([950, 1], [1080, .86], [1200, 1.12, 'freine'], [1480, 1])(t), epauleD: bras, coudeD: 0,
        epauleG: etapes([0, 128], [300, 128], [500, 160], [900, 150], [1150, 140], [1350, 215], [3000, 205], [3600, 140])(t) + balance(t, 260, 34) * panique, coudeG: balance(t, 260, 28, 1) * panique - 12, jambeG: 106 + g + balance(t, 300, 30) * panique + balance(t, 1900, 5), jambeD: 74 + g + balance(t, 300, 30, Math.PI) * panique + balance(t, 1900, 5, 1),
        tete: etapes([0, 0], [350, 10], [950, 10], [1300, -10], [2200, 6], [3200, 0])(t), regard: [etapes([0, 0], [350, 2.5], [1000, 2.5], [1500, 0])(t), etapes([0, 0], [350, -2.5], [1000, -2.5], [1400, 2.6], [2600, 2.6], [3400, 1])(t)], visage: t < 1100 ? '' : t < 2500 ? 'oh' : 'triste' };
    }
    const s = t - pose, saut = sauts(s, 650) * 15, haut = s < 0 ? 1 : s < 650 ? etapes([0, 1], [90, .78, 'freine'], [260, 1.1], [420, .97], [600, .95])(s) : s < 1890 ? 1 + (saut / 15 - .35) * .13 : 1, r = corps(t) * Math.PI / 180, leve = borne(saut / 15);
    return { ...(s >= 0 ? { x: x1, y: debout - saut + (1 - haut) * (87 - par[1]) * TAILLE } : { x: X(t) - Math.sin(r) * fil, y: Y(t) + Math.cos(r) * fil, rot: corps(t) }), par, haut, epauleD: bras, coudeD: 0,
      epauleG: s < 0 ? etapes([0, 200], [700, 215], [2600, 170])(t) + balance(t, 900, 16) : etapes([0, 170], [120, 120], [420, 238, 'rebond'], [2600, 232])(s) + (s > 650 && s < 1890 ? balance(s, 310, 18) : 0), coudeG: s > 300 ? balance(s, 620, 20) : -8,
      jambeG: melange(s < 0 ? 104 + g + balance(t, 1300, 9) : 108, 118, leve), jambeD: melange(s < 0 ? 70 + g + balance(t, 1300, 9, 1) : 72, 62, leve), tete: balance(t, 1500, 5), regard: s < 0 ? [1.5, 2] : [0, -1], visage: s > -500 ? 'joie' : t < 900 ? 'oh' : '' };
  }
  const nombre = enDevise(apres, devise), ancre = monte ? [44, 112] : [72, 24], ou = monte ? [92, 58] : [98, 140];
  return { h: 210, etincelles, pose: poseBallon,
    fond: `<path d="M-2 212V190Q154 152 310 190V212z" fill="${TERRE}"/><circle cx="92" cy="192" r="5" fill="#1f2760"/><circle cx="212" cy="196" r="7" fill="#1f2760"/>${points.map((p, i) => `<circle data-s="d${i}" cx="${chiffre(p.x)}" cy="${chiffre(p.y)}" r="0" fill="${couleurFin}"/>`).join('')}<g data-s="ancre" transform="translate(${ancre.join(' ')})"><path d="${formeEtoile(10)}" fill="#6d7bd0"/><text y="27" text-anchor="middle" font-size="15" fill="#b4bbdf">${echapper(enDevise(avant, devise))}</text></g><path data-s="fil" fill="none" stroke="#b4bbdf" stroke-width="1.600"/><path data-s="etoile" d="${formeEtoile(25)}"/>`,
    devant: `<g data-s="prix"><text data-s="nombre" text-anchor="middle" font-size="${Math.min(31, 260 / nombre.length)}" fill="#ffffff"></text></g>`,
    image(t, q, o) {
      points.forEach((p, i) => { const r = 1.7 * ALLURES.rebond(borne((t - p.t - 70) / 160)); if (p.r !== r) q('d' + i).setAttribute('r', p.r = Math.max(0, r)); });
      q('ancre').style.opacity = borne((t - de) / 260);
      const x = X(t), y = Y(t), k = taille(t), v = borne(Math.hypot(vx(t), vy(t)) / 1500, 0, .22), d = Math.atan2(vy(t), vx(t)) * 180 / Math.PI;
      q('etoile').setAttribute('fill', nuance('#8f9fe8', couleurFin, borne((t - de + 150) / 500)));
      q('etoile').setAttribute('transform', `translate(${x} ${y}) rotate(${d}) scale(${1 + v} ${1 - v * .7}) rotate(${-d}) scale(${k})`);
      q('fil').setAttribute('d', `M${x} ${y + 22 * k}Q${(x + o.x) / 2 + (!monte && lache(t) ? 8 : 0)} ${(y + o.y) / 2 + 6} ${o.x} ${o.y}`);
      const u = borne((t - compte) / (a - compte)), b = borne((t - a + 80) / 420), pic = Math.sin(Math.PI * b);
      mettre(q('prix'), ou[0], ou[1], 0, ALLURES.rebond(borne((t - compte + 60) / 300)) * (1 + .28 * pic * (1 - b * .5)));
      const texte = u < 1 ? enDevise(melange(avant, apres, u), devise) : nombre;
      if (q('nombre').textContent !== texte) q('nombre').textContent = texte;
      q('nombre').setAttribute('fill', nuance('#ffffff', couleurFin, pic));
    } };
}

const FIN_SCENE = 5200;
function scene(genre, infos = {}) {
  const S = SCENES[genre](infos), h_ = S.h || 168, L = 308, boite = h('div', { class: 'scene-haut ' + 'sc-' + genre });
  const ciel = [...Array(36)].map((_, i) => cercle((i * 83 + 17) % L, (i * 47 + 11) % (h_ - 20), i % 5 ? .8 : 1.5, i % 4 ? '' : 'class="scintille"')).join('');
  const eclats = S.etincelles || [];
  boite.innerHTML = `<svg viewBox="0 0 ${L} ${h_}" ${infos.apres ? 'role="img"' : 'aria-hidden="true"'}><g fill="#8f98c9">${ciel}</g>${S.fond || ''}${eclats.map((_, i) => `<path data-s="s${i}" visibility="hidden" fill="#ffe9a8"/>`).join('')}<g data-s="perso">${abonaute('', OUVERT, { fige: true })}</g>${S.devant || ''}</svg>`;
  const image = boite.firstChild, vus = {}, q = c => vus[c] || (vus[c] = image.querySelector(`[data-s="${c}"]`)), perso = q('perso');
  if (infos.apres) image.setAttribute('aria-label', `${enDevise(infos.avant, infos.devise)} → ${enDevise(infos.apres, infos.devise)}`);
  perso.parties = {};
  const montrer = t => {
    const o = S.pose(t);
    poser(perso, o, t);
    S.image(t, q, o);
    eclats.forEach((e, i) => {
      const u = (t - e.t) / 1000, vif = u >= 0 && u < .75;
      if (!vif && !e.vu) return;
      e.vu = vif;
      q('s' + i).setAttribute('visibility', vif ? 'visible' : 'hidden');
      if (vif) { q('s' + i).setAttribute('d', formeEtoile(e.r * 1.7 * (1 - u / .75))); mettre(q('s' + i), e.x + e.vx * u, e.y + e.vy * u + 70 * u * u, u * 300); }
    });
  };
  boite.montrer = montrer;
  if (!mouvementPossible()) { montrer(FIN_SCENE); return boite; }
  montrer(0);
  // Avance tant que la fenêtre est ouverte ; un téléphone lent saute des images, sans ralentir l'histoire
  let debut = 0, attente = 0;
  const avancer = maintenant => {
    if (!boite.isConnected) { if (!debut && attente++ < 60) requestAnimationFrame(avancer); return; }
    if (boite.fixe !== undefined) return;
    debut = debut || maintenant;
    montrer(maintenant - debut);
    requestAnimationFrame(avancer);
  };
  requestAnimationFrame(avancer);
  return boite;
}
// Une annonce de l'accueil : un volet de couleur à gauche, et toute la carte se touche. gauche : texte court, ou nom d'icône.
function billet(genre, gauche, titre, sous, faire) {
  return h('button', { class: 'billet ' + genre, onclick: faire },
    h('span', { class: 'volet' }, gauche),
    h('span', { class: 'billet-texte' }, h('b', {}, titre), sous && h('small', {}, sous)), dessin('suite', 20));
}
// « 14,99 € → 16,99 € »
const deuxPrix = (avant, apres, devise) => h('span', { class: 'deux-prix' }, h('s', {}, enDevise(avant, devise)), h('b', {}, enDevise(apres, devise)));
