// Gestes avec un objet : surf, pêche, guitare, ballon, balançoire, drapeau. L'objet n'existe que le temps du geste.
// objets : { ou, dessin, pas ou trajet, visible }
//   ou : 'devant' ou 'derriere' lui (immobile), 'dos', 'ventre' ou 'tete' (suit cette partie), 'main' (au bout du bras droit)
//   pas : ses poses [moment, x, y, angle, largeur, hauteur] ; trajet : t => les mêmes valeurs, pour un mouvement calculé
//   visible : [début, fin]
//   masque : [x, y, largeur, hauteur] du trou dont l'objet sort
// air : pendant ce geste, ses pieds quittent le sol du décor
//   horsDecor : inutile dans la scène de « Mon abonaute », où le décor le montre déjà (voir decors.js)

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
  surf: { duree: 5000, air: true, finCorps: 360, // debout sur une étoile filante, avec un tour complet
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

  balancoire: { duree: 5600, air: true,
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

// --- Un geste réservé à chaque combinaison (pour : sa clé) --------------------------

const nuage = (t, x, y) => ({ ou: 'derriere', dessin: '<circle r="6" fill="#dfe4fb" opacity=".7"/><circle cx="5" cy="3" r="4" fill="#dfe4fb" opacity=".7"/>', visible: [t, t + .05], pas: [[t, x, y, 0, .4, .4], [t + .1, x, y + 3, 0, 1.3, 1.3]] });
// Explorateur : l'alien sort du cratère, y retourne, puis ressort pour de bon ; son bras suit
const ALIEN = [[.389, 97, 126, 0], [.427, 97, 103, 0], [.451, 97, 103, 0], [.472, 97, 126, 0], [.5, 97, 126, 0], [.534, 97, 84, 0, .92, 1.1], [.562, 97, 90, 0, 1.06, .93], [.596, 97, 88, -5], [.638, 97, 88, 5], [.679, 97, 88, -5], [.721, 97, 88, 4], [.762, 97, 88, 0], [.797, 97, 126, 0]];
// La petite planète de l'explorateur : centre (66, 197), rayon 110 ; le cratère est sur sa pente, à droite
// Ailleurs que dans son décor, il fait tourner la planète sous ses pieds.
const CHEMIN = [[.03, 0], [.07, .09], [.28, .91], [.32, 1], [.81, 1], [.85, 1.09], [.95, 1.91], [.99, 2]]; // le chemin parcouru : 1 quand le cratère est là
const PLANETE_RONDE = CHEMIN.map(([t, d]) => [t, 66, 197, 107 * (1 - d), 1, 1]);
// Une marche de n pas entre deux moments : les poses vont et viennent entre a et b
const marcher = (debut, fin, n, a, b) => [...Array(n)].map((_, i) => [arrondi((debut + (fin - debut) * i / (n - 1)) * 10) / 10, ...(i % 2 ? b : a)]);
const boulon = (t, x) => ({ ou: 'devant', dessin: '<path d="M-3 -1.700L0 -3.400L3 -1.700V1.700L0 3.400L-3 1.700z" fill="#e9b949"/><circle r="1.200" fill="#6d7789"/>', visible: [t, t + .15], trajet: rebonds([[t, 50, 50], [t + .17, x, 92]], [34], 2200) });
// Téléportation : une colonne de lumière, des grains qui montent ou descendent, et un éclat qui file d'un endroit à l'autre
const colonne = (t, x) => ({ ou: 'derriere', visible: [t, t + .13], pas: [[t, x, 0, 0, .15, 1], [t + .06, x, 0, 0, 1, 1], [t + .12, x, 0, 0, 1, 1], [t + .17, x, 0, 0, .1, 1]],
  dessin: '<path d="M-23 92V8Q0 -2 23 8V92z" fill="#4fe3e0" opacity=".13"/><path d="M-15 92V4Q0 -3 15 4V92z" fill="#4fe3e0" opacity=".16"/><path d="M-6 92V0H6V92z" fill="#d8fffe" opacity=".25"/><ellipse cy="92" rx="26" ry="6" fill="#4fe3e0" opacity=".35"/><ellipse cy="92" rx="26" ry="6" fill="none" stroke="#a6fffb" stroke-width="1.500"/>' });
const GRAINS = ['M-14 78h3v3h-3zM9 84h2.500v2.500h-2.500zM-4 62h2.500v2.500h-2.500zM13 58h3v3h-3zM-17 44h2.500v2.500h-2.500zM3 40h3v3h-3zM-8 26h2.500v2.500h-2.500zM11 28h2v2h-2z', 'M2 82h2.500v2.500h-2.500zM-10 66h2v2h-2zM8 70h3v3h-3zM-18 60h2v2h-2zM-3 48h3v3h-3zM15 42h2v2h-2zM-12 34h3v3h-3zM5 22h2.500v2.500h-2.500z'];
// sens : -1 quand il s'efface (les grains montent), 1 quand il réapparaît (ils se posent)
const grains = (t, x, sens) => GRAINS.map((d, i) => ({ ou: 'devant', dessin: `<path d="${d}" fill="${i ? '#d8fffe' : '#4fe3e0'}"/>`, visible: [t + i * .015, t + .1],
  pas: sens < 0 ? [[t, x, 4, 0, 1, 1], [t + .13, x, -26 - i * 16, 0, .55, 1.15]] : [[t, x, -30 - i * 16, 0, .55, 1.15], [t + .12, x, 2, 0, 1, 1]] }));
const eclair = (t, de, a) => [0, 1, 2].map(i => ({ ou: 'devant', dessin: `<path d="M0 ${i - 7}Q1 -1 ${7 - i} 0Q1 1 0 ${7 - i}Q-1 1 ${i - 7} 0Q-1 -1 0 ${i - 7}z" fill="${i ? '#4fe3e0' : '#ffffff'}"/>`, visible: [t + i * .012, t + .07 + i * .012], trajet: rebonds([[t + i * .012, de, 40], [t + .085 + i * .012, a, 40]], [34], 400) }));
const saute = (t, de, a) => [colonne(t, de), ...grains(t + .035, de, -1), ...eclair(t + .1, de, a), colonne(t + .15, a), ...grains(t + .155, a, 1)];
// Câble : il part du vaisseau, qui ne bouge pas, et rejoint toujours son sac à dos
const CABLE = [-9, 70];
const VAISSEAU = '<path d="M-58 -12L-67 -17V17L-58 12z" fill="#4a58c4"/><path d="M-46 -27H-16Q-5 -25 -3 -13V13Q-5 25 -16 27H-46Q-60 22 -60 0Q-60 -22 -46 -27z" fill="#eef1fb"/><path d="M-58.500 10H-3.200V13Q-5 25 -16 27H-46Q-56 23.500 -58.500 10z" fill="#c3cbf3"/><path d="M-46 -27H-16Q-10 -26 -7 -21.500H-53.500Q-50.500 -25.500 -46 -27z" fill="#ff7a59"/><path d="M-20 -24V26" stroke="#a9b5f7" stroke-width="1.200"/><circle cx="-33" cy="-5" r="8.500" fill="#6677e8"/><circle cx="-33" cy="-5" r="6.300" fill="#ffe9a8"/><path d="M-37 -7Q-36 -9.500 -33 -10" stroke="#ffffff" stroke-width="1.400" stroke-linecap="round" fill="none"/><rect x="-5" y="-9" width="5" height="18" rx="2" fill="#6677e8"/><circle r="3" fill="#ffd25e" stroke="#8e96a8" stroke-width="1.500"/>';
const relie = poses => {
  const f = courbe([[0, 0, 0, 0, 1, 1], ...poses, [1, 0, 0, 0, 1, 1]]);
  return t => {
    const [x, y, angle] = f(t), r = angle * Math.PI / 180, dx = -19, dy = 6; // l'attache sur le sac, autour du centre du corps (50, 60)
    const bx = 50 + x + dx * Math.cos(r) - dy * Math.sin(r) - CABLE[0], by = 60 + y + dx * Math.sin(r) + dy * Math.cos(r) - CABLE[1];
    return [CABLE[0], CABLE[1], Math.atan2(by, bx) * 180 / Math.PI, Math.hypot(bx, by) / 40, 1 + .25 * Math.sin(2 * Math.PI * 2 * t)];
  };
};
const SORTIE_ESPACE = [[.14, 2, -8, 7, 1, 1], [.3, 5, -12, 10, 1, 1], [.48, 2, -8, 6, 1, 1], [.66, 5, -12, 9, 1, 1], [.76, 0, -6, -6, 1, 1], [.88, 3, -7, 3, 1, 1]];

Object.assign(GESTES, {
  envol: { duree: 5000, air: true, pour: '', finCorps: 360, // son sac à dos s'allume : un looping complet
    corps: [[.1, 0, 7, 0, 1.1, .86], [.15, 0, 7, 0, 1.1, .86], [.23, 4, -10, 10, .96, 1.07], [.34, 24, -22, 58], [.44, 22, -33, 128], [.54, 0, -40, 186], [.64, -24, -32, 248], [.74, -24, -18, 308], [.84, -4, -5, 354], [.91, 0, 6, 360, 1.09, .88]],
    epauleG: [[.12, 150], [.24, 118], [.5, 168], [.78, 168], [.91, 225]], epauleD: [[.12, 30], [.24, 62], [.5, 12], [.78, 12], [.91, -45]], jambeG: [[.12, 126], [.24, 94], [.8, 98], [.91, 126]], jambeD: [[.12, 54], [.24, 86], [.8, 82], [.91, 54]], oh: [.14, .32], joie: [.34, .97],
    objets: [
      { ou: 'dos', visible: [.12, .84], trajet: t => [0, 72, 0, 1, 1.35 + .35 * Math.sin(2 * Math.PI * 23 * t)], dessin: '<path d="M30 0H42L39.500 13Q36 26 32.500 13z" fill="#ff7a59"/><path d="M33 0H39L36 13z" fill="#ffd25e"/><path d="M58 0H70L67.500 13Q64 26 60.500 13z" fill="#ff7a59"/><path d="M61 0H67L64 13z" fill="#ffd25e"/>' },
      nuage(.16, 34, 92), nuage(.17, 62, 92), nuage(.36, 62, 66), nuage(.5, 66, 22), nuage(.62, 34, 4), nuage(.74, 12, 34)
    ] },

  decouvre: { duree: 11000, pour: 'explorateur', // il marche sur sa planète en suivant sa carte, jusqu'à un cratère : un alien en sort, lui offre un cristal, et il repart
    corps: [...marcher(.05, .31, 11, [0, -2, 4], [0, 1, 2]), [.368, -2, 0, -5], [.417, 2, 1, 6], [.479, 2, 1, 6], [.527, -4, -15, -7, .96, 1.07], [.558, -4, 3, -3, 1.06, .92], [.596, -2, 0, 2], [.652, 0, 0, -2], [.693, 0, 3, 0, 1.05, .93], [.728, 0, -11, 0, .96, 1.06], [.762, 0, 2, 0, 1.05, .94], ...marcher(.82, .97, 7, [0, -2, 4], [0, 1, 2])],
    epauleG: [[.064, 105], [.32, 105], [.368, 140], [.479, 135], [.527, 240], [.576, 150], [.693, 145], [.728, 238], ...marcher(.82, .97, 7, [120], [165])], coudeG: [[.064, -60], [.32, -60], [.368, 0]],
    epauleD: [[.064, 75], [.32, 75], [.361, -8], [.479, -8], [.527, -60], [.569, -38], [.665, -38], [.714, -58], [.776, -50], [.97, -50]], coudeD: [[.064, 60], [.32, 60], [.361, -92], [.479, -92], [.527, 0], [.569, 30], [.596, -35], [.624, 30], [.652, -20], [.693, 0]],
    jambeG: [...marcher(.05, .31, 11, [124], [80]), [.527, 138], [.569, 112], [.728, 132], [.769, 112], ...marcher(.82, .97, 7, [124], [80])], jambeD: [...marcher(.05, .31, 11, [56], [100]), [.527, 42], [.569, 68], [.728, 48], [.769, 68], ...marcher(.82, .97, 7, [56], [100])],
    tete: [[.075, 4], [.32, 4], [.368, -8], [.417, 10], [.479, 10], [.527, -8], [.596, 8], [.693, 4], [.728, 0]], visage: [[.06, 1, 3], [.12, 4, 1], [.16, 1, 3], [.24, 2, 3], [.28, 4, 1], [.32, 3, 2], [.368, -4, 0], [.417, 4, 1.5], [.479, 4, 2], [.527, 3, 0], [.693, 4, -1], [.735, 2, -3], [.84, 4, 0], [.97, 4, 0]], oh: [.427, .576], joie: [.583, .783],
    objets: [
      { ou: 'derriere', horsDecor: true, visible: [0, .98], pas: PLANETE_RONDE, dessin: '<circle r="122" fill="#c9a0ff" opacity=".12"/><circle r="116" fill="#c9a0ff" opacity=".18"/><circle r="110" fill="#8a5fd0"/><path d="M-108 -20Q-60 -44 -10 -34T104 -36Q109 -18 110 0Q60 -14 6 -6T-110 2z" fill="#7549bd"/><path d="M-96 54Q-40 30 20 46T104 36Q92 78 60 92Q-20 60 -80 76z" fill="#7549bd"/><path d="M-104 -36A110 110 0 0 1 104 -36Q70 -78 30 -80T-40 -74T-104 -36z" fill="#a987ea"/><g fill="#8a5fd0"><ellipse cx="-12" cy="-100" rx="9" ry="2.600"/><ellipse cx="-54" cy="-84" rx="9" ry="3.400" transform="rotate(-32 -54 -84)"/><ellipse cx="6" cy="-91" rx="5" ry="1.800"/><ellipse cx="64" cy="-79" rx="8" ry="3.200" transform="rotate(38 64 -79)"/></g><g fill="#6a3fae"><ellipse cx="-34" cy="-76" rx="13" ry="5" transform="rotate(-24 -34 -76)"/><ellipse cx="2" cy="-72" rx="9" ry="3.600"/><ellipse cx="-70" cy="-46" rx="10" ry="6"/><ellipse cx="60" cy="-58" rx="11" ry="5" transform="rotate(30 60 -58)"/><circle cx="-10" cy="16" r="15"/><circle cx="54" cy="10" r="9"/></g><path d="M-52 -97V-112M-52 -104Q-59 -104 -59 -110M-52 -101Q-45 -101 -45 -108" stroke="#4fae86" stroke-width="3.600" stroke-linecap="round" fill="none"/><path d="M-36 -103L-34 -114L-29 -105zM-30 -105L-26 -111L-24 -107z" fill="#7ff0ea"/><g transform="rotate(16)"><ellipse cy="-109" rx="17" ry="4.600" fill="#b99af0"/><ellipse cy="-108.600" rx="14" ry="3.400" fill="#2a1653"/></g>' },
      // sa carte, tenue à deux mains
      { ou: 'ventre', visible: [.032, .334], pas: [[.032, 50, 70, 0, .2, .2], [.075, 50, 65, 0, 1, 1], [.139, 50, 64, -2, 1, 1], [.213, 50, 65, 2, 1, 1], [.32, 50, 65, 0, 1, 1], [.348, 50, 72, 0, .1, .5]], dessin: '<path d="M-19 -10L-7 -12L7 -10L19 -12V9L7 11L-7 9L-19 11z" fill="#f3e3bd"/><path d="M-7 -12L7 -10V11L-7 9z" fill="#e3cd9a"/><path d="M-15 5Q-11 -3 -6 1T4 1Q8 2 10 -3" fill="none" stroke="#8a6a45" stroke-width="1.400" stroke-dasharray="2.200 1.800"/><path d="M10 -7.500L14.500 -3M14.500 -7.500L10 -3" stroke="#d8433f" stroke-width="1.900" stroke-linecap="round"/><path d="M-15 -7l3 -.500M-1 6.500h4" stroke="#4fae86" stroke-width="1.500" stroke-linecap="round"/><circle cx="-19.500" cy="1" r="4.600" fill="#5b6796"/><circle cx="19.500" cy="0" r="4.600" fill="#5b6796"/><path d="M-20 -1.500h3M-20 1.500h3M17 -2.500h3M17 .500h3" stroke="#3b4468" stroke-width=".9" stroke-linecap="round"/>' },
      // le bras de l'alien, qui salue puis lance le cristal
      { ou: 'devant', masque: [97, 92, 14, 3.4], visible: [.389, .79], pas: [[.389, 105, 116, 30], [.5, 105, 116, 30], [.534, 105, 72, -50], [.562, 106, 78, -20], [.589, 106, 76, -65], [.617, 106, 76, -25], [.645, 106, 76, -65], [.665, 106, 76, -20], [.693, 106, 75, -80], [.762, 106, 76, -40], [.797, 105, 116, 0]].map(e => [...e, 1, 1]), dessin: '<path d="M0 0H10" stroke="#5cc47c" stroke-width="5" stroke-linecap="round"/><circle cx="11" r="3.400" fill="#7ddf9a"/>' },
      { ou: 'devant', masque: [97, 92, 14, 3.4], visible: [.389, .79], pas: ALIEN.map(e => e.length > 4 ? e : [...e, 1, 1]), dessin: '<path d="M-5 -27Q-7 -33 -9 -35M5 -27Q7 -33 9 -35" stroke="#5cc47c" stroke-width="1.800" stroke-linecap="round" fill="none"/><circle cx="-9.300" cy="-36" r="2.500" fill="#ffd25e"/><circle cx="9.300" cy="-36" r="2.500" fill="#ffd25e"/><path d="M-10 12V-14Q-12 -29 0 -29Q12 -29 10 -14V12z" fill="#7ddf9a"/><path d="M5 -28Q12 -25 10 -14V12H4Q8 -8 5 -28z" fill="#5cc47c"/><ellipse cy="0" rx="5.500" ry="7" fill="#c9f5d6"/><circle cx="-4" cy="-19" r="3.700" fill="#ffffff"/><circle cx="4" cy="-19" r="3.700" fill="#ffffff"/><circle cx="-4.300" cy="-19" r="2" fill="#14142b"/><circle cx="3.700" cy="-19" r="2" fill="#14142b"/><circle cx="-3.600" cy="-19.800" r=".7" fill="#ffffff"/><circle cx="4.400" cy="-19.800" r=".7" fill="#ffffff"/><path d="M-3 -12.500Q0 -9.500 3 -12.500" stroke="#2d7a5a" stroke-width="1.500" stroke-linecap="round" fill="none"/><ellipse cx="-7.300" cy="-14" rx="1.600" ry="1" fill="#ff8fa3"/><ellipse cx="7.300" cy="-14" rx="1.600" ry="1" fill="#ff8fa3"/>' },
      // le cristal passe de main en main
      { ou: 'devant', visible: [.659, .95], trajet: t => t < .666 ? [112, 66, -10, .3, .3] : t < .714 ? rebonds([[.666, 112, 66], [.714, 75, 30]], [18], 0)(t).slice(0, 2).concat((t - .666) * 7500, .9, .9) : [75, t < .756 ? 30 - 12 * Math.sin(Math.PI * (t - .714) / .042) : 30 - (t > .82 ? 1.5 * Math.abs(Math.sin((t - .82) * 125)) : 0), 360, 1, 1], dessin: '<circle r="13" fill="#7ff0ea" opacity=".18"/><path d="M0 -10L7 -3L4 9H-4L-7 -3z" fill="#4fd0d8"/><path d="M0 -10L-7 -3L-4 9L-1 -2z" fill="#a6f6f1"/><path d="M0 -10L7 -3L-1 -2z" fill="#7ff0ea"/>' }
    ], defile: CHEMIN, eclat: [75, 26], eclatA: .717 },

  chewing: { duree: 6200, pour: 'tete', // il mâche, gonfle une bulle, elle éclate et se colle partout dans le casque ; il la ravale et recommence à mâcher
    tete: [[.05, 3], [.1, -3], [.15, 2], [.25, -2], [.45, -4], [.57, -7], [.605, 9], [.66, 0], [.7, 6], [.74, -6], [.78, 0], [.84, -3], [.9, 3], [.95, 0]], visage: [[.25, 0, .5], [.57, 0, 0], [.63, 0, 1.5], [.78, 0, 1.5], [.86, 0, 0]],
    corps: [[.25, 0, 1], [.33, 0, 2, 0, 1.02, .97], [.41, 0, -1], [.48, 0, 1, 0, 1.02, .97], [.58, 0, -4, 0, .97, 1.05], [.615, 0, 5, 0, 1.07, .9], [.67, 0, 0], [.74, 0, -1, 0, .98, 1.03], [.8, 0, 2, 0, 1.03, .97], [.88, 0, 0]],
    epauleG: [[.25, 140], [.56, 122], [.61, 235], [.69, 140], [.8, 130], [.92, 195]], epauleD: [[.25, 40], [.56, 58], [.61, -55], [.69, 40], [.8, 50], [.92, -30]], jambeG: [[.57, 106], [.61, 128], [.7, 110]], jambeD: [[.57, 74], [.61, 52], [.7, 70]],
    oh: [.1, .84], joie: [.85, .98],
    objets: [
      { ou: 'tete', visible: [.1, .588], pas: [[.1, 50, 40, 0, .1, .1], [.22, 50, 40.5, 0, .42, .42], [.28, 50, 40.5, 0, .36, .36], [.39, 50, 41, 0, .75, .75], [.45, 50, 41, 0, .68, .68], [.575, 50, 41, 0, 1.2, 1.2], [.6, 50, 41, 0, 1.5, 1.5]], dessin: '<circle r="9" fill="#ff8fc8" opacity=".94"/><path d="M-5.500 -2.500Q-4.500 -6 -1 -6.500" stroke="#ffffff" stroke-width="1.700" stroke-linecap="round" fill="none"/><circle cx="2.300" cy="-5.800" r=".9" fill="#ffffff"/>' },
      // collé au visage et à la vitre, puis aspiré vers la bouche
      { ou: 'tete', visible: [.585, .84], pas: [[.585, 50, 40.5, 0, 1.1, 1.1], [.61, 50, 40.5, 0, 1.25, 1.2], [.64, 50, 41, 0, 1.15, 1.15], [.7, 50, 41.5, 3, 1.13, 1.2], [.75, 50, 41, -3, .8, .85], [.8, 50, 40.5, 2, .4, .45], [.85, 50, 40, 0, .08, .08]], dessin: '<path d="M0 -6Q2.500 -6.500 3.500 -10Q5 -12.500 7 -10.500Q8 -8 6 -5Q9 -4 12 -6Q15 -6.500 14.500 -3.500Q12 -1 8.500 0Q10 3 13.500 4Q15 7 12 7.500Q8 7 5.500 5Q4 8 4 10.500Q1.500 13 0 10Q0 7 -2 5.500Q-5 8 -8.500 8.500Q-12 8 -10.500 5Q-8 3 -7 .500Q-11 0 -14 -1.500Q-15.500 -4.500 -12.500 -5Q-9 -4.500 -6 -4Q-7.500 -7.500 -8 -10.500Q-6.500 -13 -4.500 -10.500Q-3 -7 0 -6z" fill="#ff8fc8" opacity=".95"/><path d="M-4 -2.500Q-1 -4 2 -3M8 -3.500L11 -4.500" stroke="#ffd0e8" stroke-width="1.300" stroke-linecap="round" fill="none"/>' },
      { ou: 'tete', visible: [.59, .76], pas: [[.59, 50, 36, 0, .7, .7], [.62, 50, 35, 0, 1, 1], [.68, 50, 35.5, 0, 1, 1], [.78, 50, 40, 0, .15, .15]], dessin: '<g fill="#ff8fc8"><circle cx="-14" cy="-7" r="2"/><circle cx="14.500" cy="-5" r="2.300"/><circle cx="2" cy="-15" r="1.800"/><circle cx="-9" cy="-12" r="1.300"/><circle cx="10" cy="-12" r="1.300"/></g>' }
    ] },
  ressort: { duree: 5200, pour: 'retro', // robot : des gestes raides, puis sa tête part sur un ressort
    corps: [[.06, 0, 0, -5], [.11, 0, 0, -5], [.15, 0, 0, 5], [.2, 0, 0, 5], [.24, 0, 0, 0], [.3, 0, 5, 0, 1.07, .9], [.36, 0, -4, 0, .97, 1.05], [.44, 0, 1], [.7, 0, 1], [.75, 0, 6, 0, 1.09, .87], [.82, 0, -2, 0, .98, 1.03], [.88, 0, 0]],
    tete: [[.06, 10], [.11, 10], [.15, -10], [.2, -10], [.24, 0], [.3, 0, 0, 3], [.37, 0, 0, -30], [.43, 16, 3, -20], [.49, -18, -3, -27], [.55, 15, 3, -21], [.61, -12, -2, -26], [.68, 0, 0, -23], [.74, 0, 0, 4], [.79, 0, 0, -3], [.84, 0, 0, 0]],
    epauleG: [[.05, 180], [.11, 180], [.15, 180], [.24, 180], [.3, 140], [.38, 236], [.55, 222], [.68, 232], [.75, 145], [.9, 190]], coudeG: [[.05, 90], [.11, 90], [.15, -90], [.2, -90], [.28, 0]], epauleD: [[.05, 0], [.11, 0], [.24, 0], [.3, 40], [.38, -56], [.55, -42], [.68, -52], [.75, 35], [.9, -20]], coudeD: [[.05, 90], [.11, 90], [.15, -90], [.2, -90], [.28, 0]],
    jambeG: [[.3, 122], [.38, 112], [.75, 126], [.85, 108]], jambeD: [[.3, 58], [.38, 68], [.75, 54], [.85, 72]], oh: [.33, .73], joie: [.77, .97],
    objets: [
      { ou: 'ventre', visible: [.31, .72], pas: [[.29, 50, 53, 0, 1, .05], [.3, 50, 53, 0, 1, .05], [.37, 50, 53, 0, 1, 1.2], [.43, 50, 53, 3, 1, .84], [.49, 50, 53, -3, 1, 1.1], [.55, 50, 53, 3, 1, .88], [.61, 50, 53, -2, 1, 1.06], [.68, 50, 53, 0, 1, .96], [.74, 50, 53, 0, 1, .05]], dessin: '<path d="M0 0L-7 -3L7 -7L-7 -11L7 -15L-7 -19L7 -23L0 -27" fill="none" stroke="#6d7789" stroke-width="3.400" stroke-linejoin="round" stroke-linecap="round"/><path d="M0 0L-7 -3L7 -7L-7 -11L7 -15L-7 -19L7 -23L0 -27" fill="none" stroke="#eef2f8" stroke-width="1.300" stroke-linejoin="round"/>' },
      boulon(.33, 8), boulon(.34, 96), boulon(.37, 104)
    ] },

  repare: { duree: 6400, pour: 'vraie', // sorti de son vaisseau, relié par un câble, il revisse le panneau tordu d'un satellite
    corps: SORTIE_ESPACE, tete: [[.14, 5], [.64, 7], [.78, -6], [.9, 0]],
    epauleD: [[.14, -18], [.62, -18], [.66, -28], [.78, -58], [.92, -48]], coudeD: [[.16, 8], [.22, 34], [.28, 4], [.34, 34], [.4, 4], [.46, 34], [.52, 4], [.58, 34], [.64, 0]], epauleG: [[.15, 170], [.35, 155], [.55, 172], [.68, 160], [.78, 238], [.92, 222]],
    jambeG: [[.15, 124], [.35, 112], [.55, 126], [.79, 134], [.92, 112]], jambeD: [[.15, 84], [.35, 70], [.55, 86], [.79, 46], [.92, 68]], visage: [[.14, 4, 0], [.62, 4, 0], [.72, 4, -2], [.9, 3, -2]], oh: [.62, .7], joie: [.71, .96],
    objets: [
      { ou: 'derriere', horsDecor: true, visible: [.01, .94], pas: [[.01, -50, 70, 0, 1, 1], [.1, -9, 70, 0, 1, 1], [.92, -9, 70, 0, 1, 1], [1, -50, 70, 0, 1, 1]], dessin: VAISSEAU },
      { ou: 'derriere', horsDecor: true, visible: [.07, .92], trajet: relie(SORTIE_ESPACE), dessin: '<path d="M0 0C8 9 14 9 20 3S33 -5 40 0" fill="none" stroke="#8e96a8" stroke-width="3" stroke-linecap="round"/><path d="M0 0C8 9 14 9 20 3S33 -5 40 0" fill="none" stroke="#f6f4ee" stroke-width="1.600" stroke-linecap="round"/>' },
      // le panneau du bas, tordu, qu'il remet droit
      { ou: 'derriere', visible: [.03, .94], pas: [[.03, 131, 40, 30, .8, .8], [.12, 105, 42, -34, 1, 1], [.22, 105, 42, -28, 1, 1], [.28, 105, 42, -31, 1, 1], [.34, 105, 42, -20, 1, 1], [.4, 105, 42, -23, 1, 1], [.46, 105, 42, -11, 1, 1], [.52, 105, 42, -13, 1, 1], [.58, 105, 42, -2, 1, 1], [.64, 105, 42, 0, 1, 1], [.92, 105, 42, 0, 1, 1], [1, 131, 30, 0, .8, .8]], dessin: '<path d="M0 0V5" stroke="#c5cad6" stroke-width="2.500"/><path d="M-7 5H7V23H-7z" fill="#3f6fd1"/><path d="M-7 14H7M0 5V23" stroke="#9dbcf5" stroke-width=".9"/>' },
      { ou: 'derriere', visible: [.03, .94], pas: [[.03, 131, 28, 0, .8, .8], [.12, 105, 30, 0, 1, 1], [.92, 105, 30, 0, 1, 1], [1, 131, 18, 0, .8, .8]], dessin: '<path d="M0 -12V-16" stroke="#c5cad6" stroke-width="2.500"/><path d="M-7 -34H7V-16H-7z" fill="#3f6fd1"/><path d="M-7 -25H7M0 -34V-16" stroke="#9dbcf5" stroke-width=".9"/><rect x="-9" y="-12" width="18" height="24" rx="3" fill="#e9b949"/><path d="M4 -12H6Q9 -12 9 -9V9Q9 12 6 12H4z" fill="#b98a1e"/><rect x="-5.500" y="-1" width="8" height="6" rx="1.500" fill="#6d5131"/><circle cy="12" r="2.600" fill="#c5cad6" stroke="#6d7587" stroke-width="1"/><circle cx="-1.500" cy="-6.500" r="2.600" fill="#d8433f"/>' },
      { ou: 'derriere', visible: [.66, .94], pas: [[.66, 105, 30, 0, 1, 1], [.92, 105, 30, 0, 1, 1], [1, 131, 18, 0, .8, .8]], dessin: '<circle cx="-1.500" cy="-6.500" r="6" fill="#7df0a0" opacity=".35"/><circle cx="-1.500" cy="-6.500" r="2.800" fill="#4fd07f"/>' },
      { ou: 'main', visible: [.04, .95], pas: [[.04, 9.6, 0, 0, .3, .3], [.1, 9.6, 0, 0, 1, 1], [.94, 9.6, 0, 0, 1, 1]], dessin: '<path d="M-3 0H11" stroke="#8e96a8" stroke-width="3" stroke-linecap="round"/><path d="M17 -3.500Q12 -5.500 10.500 0Q12 5.500 17 3.500" stroke="#c5cad6" stroke-width="3" fill="none" stroke-linecap="round"/>' }
    ], eclat: [105, 40], eclatA: .66 },
  teleporte: { duree: 6000, pour: 'futuriste', // il se dissout en grains de lumière, qui filent et le reforment plus loin
    corps: [[.06, 0, 3, 0, 1.03, .96], [.12, 0, -2, 0, .98, 1.03], [.18, 0, -9, 0, .93, 1.08], [.2, 0, -9, 0, .93, 1.08], [.215, 36, -9, 0, .93, 1.08], [.24, 36, -9, 0, .93, 1.08], [.33, 36, 2, 0, 1.04, .96], [.38, 36, 0], [.44, 36, -2, 4], [.5, 36, 0, -3], [.56, 36, 2, 0, 1.03, .96], [.62, 36, -2, 0, .98, 1.03], [.68, 36, -9, 0, .93, 1.08], [.7, 36, -9, 0, .93, 1.08], [.715, 0, -9, 0, .93, 1.08], [.74, 0, -9, 0, .93, 1.08], [.83, 0, 2, 0, 1.04, .96], [.9, 0, 0]],
    opacite: [[.11, 1], [.18, 0], [.25, 0], [.32, 1], [.61, 1], [.68, 0], [.75, 0], [.82, 1]],
    epauleG: [[.06, 130], [.18, 112], [.3, 120], [.4, 226], [.5, 212], [.58, 130], [.8, 120], [.9, 200]], epauleD: [[.06, 50], [.18, 68], [.3, 60], [.4, -46], [.5, -32], [.58, 50], [.8, 60], [.9, -40]], jambeG: [[.18, 98], [.33, 116], [.42, 108], [.68, 98], [.83, 116]], jambeD: [[.18, 82], [.33, 64], [.42, 72], [.68, 82], [.83, 64]], tete: [[.32, 0], [.4, -9], [.5, 9], [.58, 0]], visage: [[.32, 0, 0], [.4, -4, 0], [.5, 4, 0], [.58, 0, 0]], dodo: [.07, .31], joie: [.5, .97],
    objets: [...saute(.05, 50, 86), ...saute(.55, 86, 50)] },
});
const specialDe = combinaison => Object.keys(GESTES).find(n => GESTES[n].pour === combinaison);

function rangerObjets(perso) {
  (perso.objets || []).forEach(e => e.remove());
  perso.objets = null;
}
let masques = 0;
function sortirObjets(perso, g) {
  const decor = perso.ownerSVGElement.querySelector('.decor'), corps = perso.querySelector('[data-p=corps]'), [tissu, gant, revers] = perso.dataset.couleurs.split(' ');
  const L = perso.objets = g.objets.filter(o => !o.horsDecor || !decor).map(o => {
    const dedans = o.etoile ? `<g transform="translate(0 44)">${etoile(0, 0, 9)}</g>`
      : o.main ? `<path d="M66 61L57 66" stroke="${tissu}" stroke-width="8.500" stroke-linecap="round"/><path d="M58.500 61.500L61.500 69" stroke="${revers}" stroke-width="2.600" stroke-linecap="round"/><circle cx="54" cy="67" r="4.800" fill="${gant}"/>` : o.dessin;
    const cle = o.masque && 'masque' + ++masques, [mx, my, ml, mh] = o.masque || [];
    const e = svg(1, 1, `<g pointer-events="none"${cle ? ` clip-path="url(#${cle})"` : ''}>${cle ? `<clipPath id="${cle}"><path d="M-100 -100H250V${my}H${mx + ml}A${ml} ${mh} 0 0 1 ${mx - ml} ${my}H-100z"${decor ? '' : ` transform="rotate(16 ${mx} ${my})"`}/></clipPath>` : ''}<g opacity="0">${dedans}</g></g>`, '').firstChild;
    if (o.ou === 'main') perso.querySelector('[data-p=coudeD]').prepend(e);
    else if (o.ou === 'dos') corps.prepend(e);
    else if (o.ou === 'ventre') corps.insertBefore(e, perso.querySelector('[data-p=tete]'));
    else if (o.ou === 'tete') perso.querySelector('[data-p=tete]').append(e);
    else if (o.ou === 'derriere') perso.insertBefore(e, corps);
    else perso.append(e);
    const P = o.pas && [...(o.pas[0][0] > 0 ? [[0, ...o.pas[0].slice(1)]] : []), ...o.pas, ...(o.pas[o.pas.length - 1][0] < 1 ? [[1, ...o.pas[o.pas.length - 1].slice(1)]] : [])];
    const f = o.trajet || courbe(P), [a, b] = o.visible, fondu = 130 / g.duree;
    const images = echantillons(g.duree, [a, Math.min(1, b + fondu), ...(P ? P.map(x => x[0]) : [])], t => ({
      transform: bouge(...f(t)) + (o.vent ? ` skewY(${arrondi(7 * Math.sin(2 * Math.PI * 4 * t))}deg) scaleX(${arrondi(.95 + .05 * Math.cos(2 * Math.PI * 4 * t))})` : ''),
      opacity: arrondi(Math.max(0, Math.min(1, (t - a) / fondu, (b + fondu - t) / fondu))) }), t => t >= a && t <= b + fondu);
    if (a > 0) images[1].opacity = 0; // invisible jusqu'à son tour, et après
    if (b + fondu < 1) images[images.length - 2].opacity = 0;
    e.lastElementChild.animate(images, { duration: g.duree, easing: 'linear' });
    return e;
  });
  setTimeout(() => { if (perso.objets === L) rangerObjets(perso); }, g.duree);
}
