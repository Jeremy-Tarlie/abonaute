// Gestes avec un objet : surf, pêche, guitare, ballon, balançoire, drapeau. L'objet n'existe que le temps du geste.
// objets : { ou, dessin, pas ou trajet, visible }
//   ou : 'devant' ou 'derriere' lui (immobile), 'dos', 'ventre' ou 'tete' (suit cette partie), 'main' (au bout du bras droit)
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

// --- Un geste réservé à chaque combinaison (pour : sa clé) --------------------------

const pivote = (P, decalage) => P.map(([t, a]) => [t, 9.6, 0, decalage - a, 1, 1]); // un objet tenu qui garde son angle quand le bras tourne
const PELLE = [[.06, 5], [.16, -12], [.23, 34], [.29, 30], [.35, -12], [.42, 34], [.48, 30], [.54, -12], [.6, 34], [.65, 28]];
const nuage = (t, x, y) => ({ ou: 'derriere', dessin: '<circle r="6" fill="#dfe4fb" opacity=".7"/><circle cx="5" cy="3" r="4" fill="#dfe4fb" opacity=".7"/>', visible: [t, t + .05], pas: [[t, x, y, 0, .4, .4], [t + .1, x, y + 3, 0, 1.3, 1.3]] });
const motte = (t, x) => ({ ou: 'devant', dessin: '<circle r="2.300" fill="#8a6a45"/><circle cx="4" cy="-2" r="1.500" fill="#a9835a"/>', visible: [t, t + .09], trajet: rebonds([[t, 82, 88], [t + .11, x, 92]], [26], 1500) });
const boulon = (t, x) => ({ ou: 'devant', dessin: '<path d="M-3 -1.700L0 -3.400L3 -1.700V1.700L0 3.400L-3 1.700z" fill="#e9b949"/><circle r="1.200" fill="#6d7789"/>', visible: [t, t + .15], trajet: rebonds([[t, 50, 50], [t + .17, x, 92]], [34], 2200) });
const anneau = (t, x) => ({ ou: 'derriere', dessin: '<ellipse rx="20" ry="5" fill="none" stroke="#4fe3e0" stroke-width="2"/><ellipse rx="11" ry="2.700" fill="#4fe3e0" opacity=".45"/>', visible: [t, t + .09], pas: [[t, x, 90, 0, .2, .2], [t + .13, x, 90, 0, 1.3, 1.3]] });

Object.assign(GESTES, {
  envol: { duree: 5000, pour: '', finCorps: 360, // son sac à dos s'allume : un looping complet
    corps: [[.1, 0, 7, 0, 1.1, .86], [.15, 0, 7, 0, 1.1, .86], [.23, 4, -10, 10, .96, 1.07], [.34, 24, -22, 58], [.44, 22, -33, 128], [.54, 0, -40, 186], [.64, -24, -32, 248], [.74, -24, -18, 308], [.84, -4, -5, 354], [.91, 0, 6, 360, 1.09, .88]],
    epauleG: [[.12, 150], [.24, 118], [.5, 168], [.78, 168], [.91, 225]], epauleD: [[.12, 30], [.24, 62], [.5, 12], [.78, 12], [.91, -45]], jambeG: [[.12, 126], [.24, 94], [.8, 98], [.91, 126]], jambeD: [[.12, 54], [.24, 86], [.8, 82], [.91, 54]], oh: [.14, .32], joie: [.34, .97],
    objets: [
      { ou: 'dos', visible: [.12, .84], trajet: t => [0, 72, 0, 1, 1.35 + .35 * Math.sin(2 * Math.PI * 23 * t)], dessin: '<path d="M30 0H42L39.500 13Q36 26 32.500 13z" fill="#ff7a59"/><path d="M33 0H39L36 13z" fill="#ffd25e"/><path d="M58 0H70L67.500 13Q64 26 60.500 13z" fill="#ff7a59"/><path d="M61 0H67L64 13z" fill="#ffd25e"/>' },
      nuage(.16, 34, 92), nuage(.17, 62, 92), nuage(.36, 62, 66), nuage(.5, 66, 22), nuage(.62, 34, 4), nuage(.74, 12, 34)
    ] },

  creuse: { duree: 5600, pour: 'explorateur', // trois coups de pelle, et un cristal sort du sol
    epauleD: [...PELLE, [.76, -62], [.94, -58]], epauleG: [[.16, 170], [.23, 120], [.35, 170], [.42, 120], [.54, 170], [.6, 120], [.76, 236], [.94, 228]],
    corps: [[.16, -2, -3, -6], [.23, 3, 4, 9, 1.04, .94], [.35, -2, -3, -6], [.42, 3, 4, 9, 1.04, .94], [.54, -2, -3, -6], [.6, 3, 5, 9, 1.05, .92], [.68, 0, 3, 3], [.77, 0, -13, 0, .96, 1.06], [.86, 0, 3, 0, 1.06, .92]],
    jambeG: [[.23, 122], [.35, 108], [.42, 122], [.54, 108], [.6, 124], [.77, 134], [.86, 114]], jambeD: [[.23, 64], [.35, 72], [.42, 64], [.54, 72], [.6, 62], [.77, 46], [.86, 66]], visage: [[.14, 3, 2.5], [.66, 3, 2.5], [.78, 3, -2.5], [.94, 2, -2]], oh: [.63, .74], joie: [.75, .96],
    objets: [
      { ou: 'devant', visible: [.2, .92], pas: [[.2, 84, 94, 0, .2, .2], [.25, 84, 94, 0, .6, .6], [.4, 84, 94, 0, .6, .6], [.45, 84, 94, 0, .8, .8], [.58, 84, 94, 0, .8, .8], [.63, 84, 94, 0, 1, 1], [.92, 84, 94, 0, 1, 1]], dessin: '<path d="M-17 1Q-11 -8 -3 -6Q3 -10 9 -5Q15 -4 17 1z" fill="#8a6a45"/><path d="M-8 -3.500h3M3 -5h3.500M8 -1.500h3" stroke="#5e4129" stroke-width="1.500" stroke-linecap="round"/>' },
      { ou: 'main', visible: [.03, .66], pas: pivote(PELLE, -6), dessin: '<path d="M0 -11V19" stroke="#a9703f" stroke-width="2.600" stroke-linecap="round"/><path d="M-4 -12H4" stroke="#5e4129" stroke-width="3" stroke-linecap="round"/><path d="M-5.500 17H5.500V25Q5 30 0 32Q-5 30 -5.500 25z" fill="#c5cad6"/><path d="M0 19V28" stroke="#8e96a8" stroke-width="1.300" stroke-linecap="round"/>' },
      motte(.25, 108), motte(.44, 66), motte(.62, 106),
      { ou: 'devant', visible: [.64, .95], pas: [[.64, 84, 90, -20, .3, .3], [.74, 82, 16, 14, 1.15, 1.15], [.8, 79, 27, 0, 1, 1], [.95, 79, 26, 0, 1, 1]], dessin: '<circle r="13" fill="#7ff0ea" opacity=".18"/><path d="M0 -10L7 -3L4 9H-4L-7 -3z" fill="#4fd0d8"/><path d="M0 -10L-7 -3L-4 9L-1 -2z" fill="#a6f6f1"/><path d="M0 -10L7 -3L-1 -2z" fill="#7ff0ea"/>' }
    ], eclat: [82, 22], eclatA: .76 },

  chewing: { duree: 5000, pour: 'tete', // une bulle de chewing-gum qui gonfle, et éclate dans le casque
    tete: [[.06, 3], [.12, -3], [.18, 3], [.3, -2], [.5, -4], [.7, -7], [.745, 9], [.8, 0]], visage: [[.3, 0, .5], [.7, 0, 0]], corps: [[.3, 0, 1], [.38, 0, 2, 0, 1.02, .97], [.5, 0, -1], [.58, 0, 1, 0, 1.02, .97], [.71, 0, -4, 0, .97, 1.05], [.75, 0, 5, 0, 1.07, .9], [.82, -2, 1, -4], [.87, 2, 1, 4], [.92, -1, 1, -2]],
    epauleG: [[.3, 140], [.68, 122], [.75, 235], [.84, 110], [.94, 112]], epauleD: [[.3, 40], [.68, 58], [.75, -55], [.84, 70], [.94, 68]], coudeG: [[.77, 0], [.84, -85], [.94, -85]], coudeD: [[.77, 0], [.84, 85], [.94, 85]], jambeG: [[.7, 106], [.75, 128], [.84, 110]], jambeD: [[.7, 74], [.75, 52], [.84, 70]],
    oh: [.13, .78], joie: [.8, .97],
    objets: [
      { ou: 'tete', visible: [.13, .715], pas: [[.13, 50, 40, 0, .1, .1], [.28, 50, 40.5, 0, .42, .42], [.35, 50, 40.5, 0, .36, .36], [.49, 50, 41, 0, .75, .75], [.55, 50, 41, 0, .68, .68], [.71, 50, 41, 0, 1.15, 1.15], [.73, 50, 41, 0, 1.45, 1.45]], dessin: '<circle r="9" fill="#ff8fc8" opacity=".94"/><path d="M-5.500 -2.500Q-4.500 -6 -1 -6.500" stroke="#ffffff" stroke-width="1.700" stroke-linecap="round" fill="none"/><circle cx="2.300" cy="-5.800" r=".9" fill="#ffffff"/>' },
      { ou: 'tete', visible: [.72, .86], pas: [[.72, 50, 38, 0, .4, .4], [.75, 50, 38, 0, 1.1, 1.1], [.79, 50, 39, 0, 1, 1], [.92, 50, 44, 0, .9, 1.1]], dessin: '<g fill="#ff8fc8"><path d="M-12 -7Q-8 -12 -5 -8Q-7 -3 -11 -3z"/><path d="M8 -10Q13 -9 12 -4Q8 -3 7 -6z"/><path d="M-9 7Q-4 4 -2 9Q-5 13 -9 11z"/><path d="M5 6Q11 4 11 9Q8 13 4 10z"/><circle cx="-14" cy="3" r="1.700"/><circle cx="14" cy="2" r="2"/><circle cx="1" cy="-13" r="1.700"/></g>' }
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

  repare: { duree: 6000, pour: 'vraie', // en sortie dans l'espace, relié par un câble, il répare un satellite
    corps: [[.12, -8, -8, 7, 1, 1], [.3, -6, -13, 10], [.48, -9, -9, 6], [.66, -6, -13, 9], [.76, -10, -6, -6], [.87, -3, -9, 4]], tete: [[.14, 5], [.68, 7], [.78, -6], [.9, 0]],
    epauleD: [[.12, -38], [.68, -38], [.78, -58], [.92, -48]], coudeD: [[.14, 10], [.2, 42], [.26, 8], [.32, 42], [.38, 8], [.44, 42], [.5, 8], [.56, 42], [.62, 8], [.7, 0]], epauleG: [[.15, 170], [.35, 155], [.55, 172], [.7, 160], [.79, 238], [.92, 222]],
    jambeG: [[.15, 124], [.35, 112], [.55, 126], [.79, 134], [.92, 112]], jambeD: [[.15, 84], [.35, 70], [.55, 86], [.79, 46], [.92, 68]], visage: [[.14, 4, -2], [.9, 4, -2]], oh: [.66, .74], joie: [.75, .96],
    objets: [
      { ou: 'dos', visible: [.03, .94], pas: [[.03, 30, 66, 0, .2, .2], [.1, 30, 66, 4, 1, 1], [.3, 30, 66, -7, 1, 1], [.5, 30, 66, 6, 1, 1], [.7, 30, 66, -6, 1, 1], [.92, 30, 66, 3, 1, 1], [.98, 30, 66, 0, .2, .2]], dessin: '<path d="M0 0Q-16 2 -18 15T-38 34" fill="none" stroke="#aaa396" stroke-width="3" stroke-linecap="round"/><path d="M0 0Q-16 2 -18 15T-38 34" fill="none" stroke="#f6f4ee" stroke-width="1.500" stroke-linecap="round"/><circle cx="-38" cy="34" r="3" fill="none" stroke="#8e96a8" stroke-width="2"/>' },
      { ou: 'derriere', visible: [.03, .94], pas: [[.03, 124, 14, 30, .6, .6], [.12, 98, 27, 12, 1, 1], [.4, 98, 25, 9, 1, 1], [.66, 98, 27, 13, 1, 1], [.92, 98, 25, 10, 1, 1], [1, 122, 4, 30, .6, .6]], dessin: '<path d="M0 -12V-16M0 12V16" stroke="#c5cad6" stroke-width="2.500"/><path d="M-7 -32H7V-16H-7zM-7 16H7V32H-7z" fill="#3f6fd1"/><path d="M-7 -24H7M0 -32V-16M-7 24H7M0 16V32" stroke="#9dbcf5" stroke-width=".9"/><rect x="-9" y="-12" width="18" height="24" rx="3" fill="#e9b949"/><path d="M4 -12H6Q9 -12 9 -9V9Q9 12 6 12H4z" fill="#b98a1e"/><rect x="-5.500" y="-1" width="8" height="8" rx="1.500" fill="#6d5131"/><path d="M9 0H14M14 -5Q19 0 14 5z" stroke="#c5cad6" stroke-width="1.600" fill="#eef2f8"/><circle cx="-1.500" cy="-6.500" r="2.600" fill="#d8433f"/>' },
      { ou: 'derriere', visible: [.68, .94], pas: [[.66, 98, 27, 13, 1, 1], [.92, 98, 25, 10, 1, 1], [1, 122, 4, 30, .6, .6]], dessin: '<circle cx="-1.500" cy="-6.500" r="6" fill="#7df0a0" opacity=".35"/><circle cx="-1.500" cy="-6.500" r="2.800" fill="#4fd07f"/>' },
      { ou: 'main', visible: [.04, .95], pas: [[.04, 9.6, 0, 0, .3, .3], [.1, 9.6, 0, 0, 1, 1], [.94, 9.6, 0, 0, 1, 1]], dessin: '<path d="M-3 0H11" stroke="#8e96a8" stroke-width="3" stroke-linecap="round"/><path d="M17 -3.500Q12 -5.500 10.500 0Q12 5.500 17 3.500" stroke="#c5cad6" stroke-width="3" fill="none" stroke-linecap="round"/>' }
    ], eclat: [88, 24], eclatA: .68 },

  teleporte: { duree: 5000, pour: 'futuriste', // il se change en rayon de lumière et réapparaît ailleurs
    corps: [[.08, 0, 4, 0, 1.07, .9], [.14, 0, -7, 0, .06, 1.4], [.17, 0, -7, 0, .06, 1.4], [.22, -28, -7, 0, .06, 1.4], [.28, -28, 1, 0, 1.06, .95], [.32, -28, 0], [.41, -28, 3, 0, 1.07, .9], [.47, -28, -7, 0, .06, 1.4], [.5, -28, -7, 0, .06, 1.4], [.55, 28, -7, 0, .06, 1.4], [.61, 28, 1, 0, 1.06, .95], [.65, 28, 0], [.74, 28, 3, 0, 1.07, .9], [.8, 28, -7, 0, .06, 1.4], [.83, 28, -7, 0, .06, 1.4], [.88, 0, -7, 0, .06, 1.4], [.94, 0, 1, 0, 1.06, .95]],
    epauleG: [[.08, 125], [.2, 125], [.28, 236], [.41, 228], [.55, 130], [.7, 126], [.85, 165]], epauleD: [[.08, 55], [.2, 50], [.41, 54], [.55, -56], [.7, -50], [.85, 10]], jambeG: [[.2, 108], [.28, 128], [.41, 120], [.55, 100], [.74, 100]], jambeD: [[.2, 72], [.28, 76], [.41, 76], [.55, 50], [.74, 56]], tete: [[.2, 0], [.28, -8], [.41, -6], [.55, 8], [.74, 6], [.85, 0]], joie: [.24, .96],
    objets: [anneau(.09, 50), anneau(.2, 22), anneau(.42, 22), anneau(.53, 78), anneau(.75, 78), anneau(.86, 50)] }
});
const specialDe = combinaison => Object.keys(GESTES).find(n => GESTES[n].pour === combinaison);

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
    else if (o.ou === 'tete') perso.querySelector('[data-p=tete]').append(e);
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
