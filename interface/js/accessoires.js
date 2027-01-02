// Gestes avec un objet : surf, pêche, guitare, ballon, balançoire, drapeau. L'objet n'existe que le temps du geste.
// objets : { ou, dessin, pas ou trajet, visible }
//   ou : 'devant' ou 'derriere' lui (immobile), 'dos' ou 'ventre' (suit le corps), 'main' (au bout du bras droit)
//   pas : ses poses [moment, x, y, angle, largeur, hauteur] ; trajet : t => les mêmes valeurs, pour un mouvement calculé
//   visible : [début, fin]

const NOTE = `<path d="M0 0V-9L6.500 -11V-2" fill="none" stroke="#ffd25e" stroke-width="1.700" stroke-linejoin="round"/><ellipse cx="-1.700" cy="0" rx="2.400" ry="1.800" fill="#ffd25e"/><ellipse cx="4.800" cy="-2" rx="2.400" ry="1.800" fill="#ffd25e"/>`;
const PLANETE = `<circle r="6" fill="#ff8f6b"/><path d="M-5.400 -2.600Q0 -.600 5.600 -2M-5.600 2Q-1 4 4.600 3.800" stroke="#e0603f" stroke-width="1.500" fill="none"/><ellipse rx="9.500" ry="2.700" fill="none" stroke="#ffd25e" stroke-width="1.600" transform="rotate(-18)"/>`;
// Rebonds : d'un point [moment, x, y] au suivant, en cloche ; haut : la hauteur de chaque cloche
const rebonds = (P, haut, tour) => t => {
  let i = 0;
  while (i < P.length - 2 && t > P[i + 1][0]) i++;
  const u = Math.min(1, Math.max(0, (t - P[i][0]) / (P[i + 1][0] - P[i][0])));
  return [P[i][1] + (P[i + 1][1] - P[i][1]) * u, P[i][2] + (P[i + 1][2] - P[i][2]) * u - 4 * haut[i] * u * (1 - u), t * tour, 1, 1];
};
// Balançoire : un pendule accroché en (50, -12), qui prend de l'élan puis ralentit
const elan = t => 17 * Math.pow(Math.sin(Math.PI * t), .7) * Math.sin(2 * Math.PI * 3 * t);
const pompe = t => 32 * Math.pow(Math.sin(Math.PI * t), .7) * Math.cos(2 * Math.PI * 3 * t);
const note = (debut, x) => ({ ou: 'devant', dessin: NOTE, visible: [debut, debut + .2], pas: [[debut, x, 46, -12, .5, .5], [debut + .08, x + 5, 32, 8, 1, 1], [debut + .15, x + 1, 20, -8, 1, 1], [debut + .25, x + 6, 6, 8, .9, .9]] });

Object.assign(GESTES, {
  surf: { duree: 5000, finCorps: 360, // debout sur une étoile filante, avec un tour complet
    corps: [[.1, -4, 3, -4, 1.03, .96], [.24, 9, -5, 9], [.38, -9, 3, -9], [.48, -4, 6, -14, 1.06, .91], [.6, 2, -20, 170, .98, 1.03], [.71, 4, -3, 352], [.77, 3, 5, 362, 1.06, .92], [.88, -4, -2, 354]],
    epauleG: [[.1, 190], [.24, 168], [.38, 222], [.48, 150], [.6, 236], [.74, 180], [.88, 205]], epauleD: [[.1, -8], [.24, -44], [.38, 10], [.48, 30], [.6, -58], [.74, 2], [.88, -25]],
    jambeG: [[.1, 128], [.48, 134], [.6, 118], [.76, 132], [.9, 126]], jambeD: [[.1, 52], [.48, 46], [.6, 62], [.76, 48], [.9, 54]], tete: [[.24, -8], [.38, 8], [.48, 6], [.74, -3]], oh: [.47, .62], joie: [.66, .95],
    objets: [{ ou: 'dos', visible: [.05, .92], pas: [[.05, 20, 92, 0, .2, .2], [.13, 50, 90.5, 0, 1, 1], [.88, 50, 90.5, 0, 1, 1], [.97, 84, 84, 0, .3, .3]],
      dessin: '<path d="M-30 -1.500H-52M-27 2H-62M-29 5.500H-46" stroke="#ffe9a8" stroke-width="1.800" stroke-linecap="round" opacity=".75"/><path d="M-36 2Q-9 1 0 -5Q9 1 38 0Q9 4 0 10Q-9 4 -36 2z" fill="#ffd25e"/><path d="M-20 1.600Q0 .500 24 .600" stroke="#fff3c4" stroke-width="1.400" stroke-linecap="round" fill="none"/>' }] },

  peche: { duree: 5400, // il lance sa ligne, attend, et remonte une étoile
    epauleD: [[.08, -70], [.16, -20], [.22, -28], [.5, -28], [.54, -22], [.58, -28], [.62, -21], [.74, -62], [.9, -58]], epauleG: [[.1, 150], [.5, 140], [.62, 160], [.74, 232], [.9, 228]],
    corps: [[.08, -3, 1, -6], [.16, 3, 0, 5], [.25, 0, 0, 0], [.5, 0, 0, 0], [.62, 3, 3, 7, 1.04, .95], [.74, -2, -11, -6, .97, 1.05], [.82, 0, 2, 0, 1.04, .95], [.9, 0, 0, 0]],
    jambeG: [[.62, 120], [.74, 134], [.84, 114]], jambeD: [[.62, 78], [.74, 48], [.84, 66]], tete: [[.22, 8], [.5, 10], [.62, 12], [.74, -6], [.9, 0]], visage: [[.2, 3, 2], [.5, 3, 3], [.62, 3, 3], [.74, 3, -2], [.9, 2, -1]], oh: [.53, .66], joie: [.72, .95],
    objets: [
      { ou: 'main', visible: [.03, .93], pas: [[.03, 9, 0, 0, .3, .3], [.09, 9, 0, 0, 1, 1], [.92, 9, 0, 0, 1, 1], [.97, 9, 0, 0, .3, .3]], dessin: '<path d="M-5 2L30 -10" stroke="#a9703f" stroke-width="2.200" stroke-linecap="round"/><path d="M-6 2.300L3 -.700" stroke="#5e4129" stroke-width="3.400" stroke-linecap="round"/><circle cx="5" cy="1.800" r="2.200" fill="#c5cad6" stroke="#6d7587" stroke-width=".8"/>' },
      // le fil reste vertical : il tourne à l'inverse du bras
      { ou: 'main', visible: [.1, .92], pas: [[.08, 39, -10, 70, 1, .1], [.16, 39, -10, -20, 1, .7], [.22, 39, -10, 28, 1, 1], [.5, 39, -10, 28, 1, 1], [.54, 39, -10, 22, 1, 1.12], [.58, 39, -10, 28, 1, 1], [.62, 39, -10, 21, 1, 1.15], [.74, 39, -10, 62, 1, .55], [.92, 39, -10, 58, 1, .55]], dessin: '<path d="M0 0V38" stroke="#dfe4fb" stroke-width=".9"/><path d="M0 38q0 3.500 -2.800 2.800" stroke="#dfe4fb" stroke-width="1.200" fill="none" stroke-linecap="round"/>' },
      { ou: 'main', visible: [.46, .93], pas: [[.46, 39, -10, 28, .4, .4], [.53, 39, -10, 22, 1, 1.12], [.58, 39, -10, 28, 1, 1], [.62, 39, -10, 21, 1, 1.15], [.74, 39, -10, 62, 1, .55], [.92, 39, -10, 58, 1, .55]], dessin: '', etoile: true }
    ] },

  guitare: { duree: 5000,
    corps: [[.1, 0, 2, -3], [.2, 0, -1, 3], [.3, 0, 2, -3], [.4, 0, -1, 3], [.5, 0, 2, -3], [.6, 0, -1, 3], [.7, 0, 3, -5, 1.03, .96], [.8, 0, -8, 4, .98, 1.03], [.9, 0, 2, 0, 1.03, .97]],
    tete: [[.1, 9], [.2, -5], [.3, 9], [.4, -5], [.5, 9], [.6, -5], [.7, 13], [.8, -12], [.92, 0]],
    epauleG: [[.08, 196], [.25, 201], [.4, 194], [.55, 201], [.7, 194], [.92, 198]], epauleD: [[.08, 62], [.92, 62]], coudeD: [[.08, 92], [.92, 92]],
    jambeG: [[.1, 112], [.7, 112], [.8, 130], [.9, 112]], jambeD: [[.1, 60], [.2, 76], [.3, 60], [.4, 76], [.5, 60], [.6, 76], [.7, 64], [.8, 50], [.9, 68]], joie: [.08, .93],
    objets: [
      { ou: 'ventre', visible: [.03, .94], pas: [[.03, 49, 67, -40, .3, .3], [.09, 49, 67, 0, 1, 1], [.92, 49, 67, 0, 1, 1], [.98, 49, 67, 30, .3, .3]], dessin: '<path d="M-6 -3L-32 -18" stroke="#7d5a3c" stroke-width="3.400" stroke-linecap="round"/><path d="M-30.500 -19.800L-36 -20.300" stroke="#5e4129" stroke-width="4.600" stroke-linecap="round"/><path d="M-10 -4Q-7 -12 1 -8Q5 -6.500 9 -7Q17 -6 16 3Q14 11 5 9Q0 7.500 -4 7Q-12 5 -10 -4z" fill="#ff9a3d"/><path d="M-8 3Q-6 6 -3 6Q1 6.500 5 8Q13 9.500 15 3Q16 11 5 10Q0 8.500 -4 8Q-9 7 -8 3z" fill="#d97420"/><circle cx="1" cy="0" r="3.300" fill="#5e4129"/><path d="M10 4.600L-32 -18.500" stroke="#fff3c4" stroke-width=".8"/><path d="M8.500 7L11.500 2" stroke="#5e4129" stroke-width="1.800" stroke-linecap="round"/>' },
      // la main qui gratte les cordes, devant lui
      { ou: 'ventre', visible: [.06, .93], trajet: t => [0, 2.6 * Math.sin(2 * Math.PI * 15 * t), 0, 1, 1], dessin: '', main: true },
      note(.14, 72), note(.32, 80), note(.5, 72), note(.66, 80)
    ] },

  ballon: { duree: 4800, // il jongle avec une petite planète : pied, tête, tête, pied, tête
    corps: [[.1, 0, 1], [.19, -3, -2, -6], [.29, 0, 4, 0, 1.05, .93], [.36, 0, -5, 0, .97, 1.05], [.44, 0, 4, 0, 1.05, .93], [.51, 0, -5, 0, .97, 1.05], [.58, 0, 1], [.66, 3, -2, 6], [.76, 0, 5, 0, 1.06, .92], [.83, 0, -9, 0, .96, 1.06], [.92, 0, 2, 0, 1.04, .96]],
    jambeD: [[.11, 92], [.19, 34], [.28, 72], [.83, 60], [.92, 72]], jambeG: [[.58, 88], [.66, 146], [.75, 108], [.83, 120], [.92, 108]],
    epauleG: [[.19, 222], [.3, 180], [.5, 190], [.66, 165], [.76, 150], [.84, 240], [.94, 215]], epauleD: [[.19, -15], [.3, 0], [.5, -10], [.66, -42], [.76, 30], [.84, -60], [.94, -35]],
    visage: [[.08, 4, -2], [.19, 3, 2.5], [.28, 0, -3.5], [.52, 0, -3.5], [.64, -3, 2.5], [.74, 0, -3.5], [.84, 0, -3], [.92, 2, -3]], tete: [[.19, 8], [.3, 0], [.66, -8], [.76, 0]], joie: [.85, .97],
    objets: [{ ou: 'devant', visible: [.03, .93], dessin: PLANETE, trajet: rebonds([[.03, 112, 34], [.19, 76, 74], [.36, 50, 5], [.51, 50, 5], [.66, 24, 74], [.83, 50, 1], [1, 118, -30]], [20, 16, 24, 14, 16, 22], 900) }] },

  balancoire: { duree: 5600,
    corps: t => { const a = elan(t), r = a * Math.PI / 180; return [-72 * Math.sin(r), -72 * (1 - Math.cos(r)), a, 1, 1]; },
    jambeG: t => [108 - 14 * Math.sin(Math.PI * t) - pompe(t)], jambeD: t => [72 + 14 * Math.sin(Math.PI * t) - pompe(t)], tete: t => [-.45 * elan(t)],
    epauleG: [[.07, 214], [.93, 214]], epauleD: [[.07, -34], [.93, -34]], joie: [.2, .92],
    objets: [{ ou: 'dos', visible: [.02, .93], pas: [[.02, 50, -40, 0, 1, 1], [.07, 50, 0, 0, 1, 1], [.93, 50, 0, 0, 1, 1], [.99, 50, -40, 0, 1, 1]], dessin: '<path d="M-27 -10V80M27 -10V80" stroke="#c3cbf3" stroke-width="1.600"/><rect x="-31" y="78" width="62" height="4.600" rx="2.300" fill="#a9703f"/><path d="M-27 -19Q-25.500 -11.500 -18 -10Q-25.500 -8.500 -27 -1Q-28.500 -8.500 -36 -10Q-28.500 -11.500 -27 -19zM27 -19Q28.500 -11.500 36 -10Q28.500 -8.500 27 -1Q25.500 -8.500 18 -10Q25.500 -11.500 27 -19z" fill="#ffd25e"/>' }] },

  drapeau: { duree: 4600, // il plante son drapeau, puis lève le poing
    epauleD: [[.1, -72], [.2, -74], [.27, -4], [.32, -8], [.9, -8]], epauleG: [[.12, 150], [.27, 130], [.4, 228], [.49, 204], [.58, 228], [.67, 204], [.76, 228], [.9, 206]],
    corps: [[.1, 0, 3, 0, 1.05, .93], [.2, 2, -15, 3, .96, 1.06], [.27, 2, 5, 4, 1.07, .9], [.38, 0, -1, 0, .99, 1.02], [.8, 0, -1, 0, .99, 1.02], [.9, 0, 0]],
    jambeG: [[.1, 118], [.2, 134], [.27, 120], [.4, 96], [.8, 96]], jambeD: [[.1, 62], [.2, 46], [.27, 60], [.4, 84], [.8, 84]], tete: [[.27, 8], [.42, -4], [.8, -4]], visage: [[.2, 2, -3], [.27, 3, 1], [.45, 1, -2.5], [.8, 1, -2.5]], joie: [.34, .96], eclat: [84, 90],
    objets: [
      { ou: 'derriere', visible: [.04, .93], pas: [[.04, 84, 62, 0, .3, .3], [.1, 84, 72, 0, 1, 1], [.2, 85, 68, 2, 1, 1], [.27, 84, 92, 0, 1, 1], [.92, 84, 92, 0, 1, 1], [.98, 84, 70, 0, .3, .3]], dessin: '<path d="M0 0V-82" stroke="#dfe4fb" stroke-width="2.400" stroke-linecap="round"/><circle cy="-84" r="2.600" fill="#ffd25e"/>' },
      { ou: 'derriere', visible: [.04, .93], vent: true, pas: [[.04, 84, 37, 0, .3, .3], [.1, 84, -8, 0, 1, 1], [.2, 88, -12, 2, 1, 1], [.27, 84, 12, 0, 1, 1], [.92, 84, 12, 0, 1, 1], [.98, 84, 46, 0, .3, .3]], dessin: '<path d="M1 0Q9 -4 17 0T33 0V20Q25 24 17 20T1 20z" fill="#ff7a59"/><path d="M17 0Q25 4 33 0V20Q25 24 17 20z" fill="#e0603f" opacity=".55"/><path d="M17 3.500Q18 9 23.500 10Q18 11 17 16.500Q16 11 10.500 10Q16 9 17 3.500z" fill="#ffd25e"/>' }
    ] }
});

function rangerObjets(perso) {
  (perso.objets || []).forEach(e => e.remove());
  perso.objets = null;
}
function sortirObjets(perso, g) {
  const corps = perso.querySelector('[data-p=corps]'), [tissu, gant, revers] = perso.dataset.couleurs.split(' ');
  const L = perso.objets = g.objets.map(o => {
    const dedans = o.etoile ? `<g transform="translate(0 44)">${etoile(0, 0, 9)}</g>`
      : o.main ? `<path d="M66 61L57 66" stroke="${tissu}" stroke-width="8.500" stroke-linecap="round"/><path d="M58.500 61.500L61.500 69" stroke="${revers}" stroke-width="2.600" stroke-linecap="round"/><circle cx="54" cy="67" r="4.800" fill="${gant}"/>` : o.dessin;
    const e = svg(1, 1, `<g pointer-events="none" opacity="0">${dedans}</g>`, '').firstChild;
    if (o.ou === 'main') perso.querySelector('[data-p=coudeD]').prepend(e);
    else if (o.ou === 'dos') corps.prepend(e);
    else if (o.ou === 'ventre') corps.insertBefore(e, perso.querySelector('[data-p=tete]'));
    else if (o.ou === 'derriere') perso.insertBefore(e, corps);
    else perso.append(e);
    const P = o.pas && [...(o.pas[0][0] > 0 ? [[0, ...o.pas[0].slice(1)]] : []), ...o.pas, ...(o.pas[o.pas.length - 1][0] < 1 ? [[1, ...o.pas[o.pas.length - 1].slice(1)]] : [])];
    const f = o.trajet || courbe(P), [a, b] = o.visible, fondu = 130 / g.duree;
    e.animate(echantillons(g.duree, P ? P.map(x => x[0]) : [], t => ({
      transform: bouge(...f(t)) + (o.vent ? ` skewY(${arrondi(7 * Math.sin(2 * Math.PI * 4 * t))}deg) scaleX(${arrondi(.95 + .05 * Math.cos(2 * Math.PI * 4 * t))})` : ''),
      opacity: arrondi(Math.max(0, Math.min(1, (t - a) / fondu, (b + fondu - t) / fondu))) })), { duration: g.duree, easing: 'linear' });
    return e;
  });
  setTimeout(() => { if (perso.objets === L) rangerObjets(perso); }, g.duree);
}
