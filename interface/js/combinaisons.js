// Les combinaisons de l'abonaute : celle de départ, et celles que les trophées débloquent. Chacune existe en garçon et en fille.
// Les articulations sont posées par abonaute.js : ici, seulement ce qu'elles portent. Sur un appareil lent, les petits détails ne sont pas dessinés.

// [clé, nom, trophées à avoir]
const COMBINAISONS = [['', 'Classique', 0], ['explorateur', 'Explorateur', 3], ['tete', 'Casque bulle', 6], ['retro', 'Rétro', 10], ['vraie', "Sortie dans l'espace", 14], ['futuriste', 'Futuriste', 18]];
const combinaisonDe = () => (COMBINAISONS.find(c => c[0] === reglages.combinaison && c[2] <= nombreTrophees()) || [''])[0];

const trait = (d, c, l, plus = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round"${plus && ' ' + plus}/>`;
const plein = (d, c, plus = '') => `<path d="${d}" fill="${c}"${plus && ' ' + plus}/>`;
const rond_ = (x, y, r, c, plus = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"${plus && ' ' + plus}/>`;
const boite_ = (x, y, l, h, r, c) => `<rect x="${x}" y="${y}" width="${l}" height="${h}" rx="${r}" fill="${c}"/>`;
const brille = (x, y, r, c) => plein(`M${x} ${y - r}Q${x + r * .16} ${y - r * .16} ${x + r} ${y}Q${x + r * .16} ${y + r * .16} ${x} ${y + r}Q${x - r * .16} ${y + r * .16} ${x - r} ${y}Q${x - r * .16} ${y - r * .16} ${x} ${y - r}z`, c);

// Buste et casque : leur forme, et leur ombre à droite
const buste = (c, ombre, blanc) => plein('M43 48H57Q66 49 66 59V68Q66 77 57 77H43Q34 77 34 68V59Q34 49 43 48z', c, blanc && 'class="combi"') + plein('M58 48.100Q66 49.500 66 59V68Q66 77 57 77H43Q57 75 59 62z', ombre, blanc && 'class="ombre"');
const boule = (c, ombre, blanc) => rond_(50, 35, 18.5, c, blanc && 'class="combi"') + plein('M62 20.900A18.500 18.500 0 0 1 50 53.500Q69 40 62 20.900z', ombre, blanc && 'class="ombre"');
const ceinture = (c, y = 70.5, h = 3.7) => plein(`M34 ${y}H66Q65.800 ${y + h / 2} 65 ${y + h}H35Q34.200 ${y + h / 2} 34 ${y}z`, c);
const reflet = trait('M40 31.600Q41 28.600 44.600 28.200', '#ffffff', 1.5, 'opacity=".8"');

// En version fille : des cils, et des cheveux qui restent dans le casque. Les robots (rétro et futuriste) n'ont pas de cheveux, mais un cœur sur le torse.
const CHEVEUX = '#a8562f', CHEVEUX_OMBRE = '#7d3b1e', CHEVEUX_CLAIR = '#cf7b4d';
const meche = (place = '') => `<g${place && ` transform="${place}"`}>${plein('M46 26H54Q62.800 26 63 35Q63 39.500 60 42.200Q61.300 37.500 59.800 33Q58.500 30 55.500 28.800Q48.500 33 41.500 31.200Q39 35.500 40 42.200Q37 39.500 37 35Q37.200 26 46 26z', CHEVEUX)}${trait('M55 28.600Q48 31.600 42.500 30', CHEVEUX_CLAIR, .9)}</g>`;
const coeur = (x, y, e, c) => plein(`M${x} ${y + e}Q${x - 1.5 * e} ${y - .1 * e} ${x - .9 * e} ${y - .7 * e}Q${x - .35 * e} ${y - 1.1 * e} ${x} ${y - .4 * e}Q${x + .35 * e} ${y - 1.1 * e} ${x + .9 * e} ${y - .7 * e}Q${x + 1.5 * e} ${y - .1 * e} ${x} ${y + e}z`, c);

const COSTUMES = {
  '': { tissu: '#ffffff', ombre: '#cfd6f7', pli: '#a9b5f7', blanc: true, gant: '#6677e8', gantOmbre: '#4a58c4', semelle: '#36429c', revers: '#ff7a59', fond: '#16224d',
    dos: fin => boite_(28, 44, 44, 31, 9, '#6677e8') + boite_(28, 64, 44, 11, 6, '#4a58c4') + (fin ? boite_(30.5, 48, 5, 13, 2.5, '#8f9df5') + boite_(64.5, 48, 5, 13, 2.5, '#8f9df5') : ''),
    corps: fin => buste('#ffffff', '#dfe4fb', true) + ceinture('#6677e8') + boite_(47, 69.7, 6, 5.4, 1.5, '#ffd25e') + boite_(40, 55.5, 20, 12, 3.2, '#e0603f') + boite_(40, 55, 20, 11.3, 3.2, '#ff7a59') + boite_(42, 57, 10.5, 6.5, 1.3, '#3a1d3f') +
      trait('M43.200 60.600h1.500l1-2 1.600 3.800 1.100-1.800h2.400', '#7ff0ea', .9) + rond_(55.9, 58.6, 1.5, '#ffd25e') + rond_(55.9, 62.8, 1.5, '#7ff0ea') + trait('M40 50.800Q50 56 60 50.800', '#6677e8', 2.8) +
      (fin ? boite_(48.7, 71.3, 2.6, 2.2, .5, '#c98f00') + trait('M42 64.900h4', '#ffc2b0', .8) + trait('M36.800 58v6M63.300 57.500v6', '#a9b5f7', .8, 'stroke-dasharray="1.300 1.500"') : ''),
    antenne: trait('M61 20L66 10', '#4a58c4', 2) + rond_(66.4, 8.7, 3.2, '#ffd25e') + rond_(65.4, 7.7, 1, '#fff3c4'),
    oreilles: boite_(28.7, 28.5, 8, 13, 3.3, '#ff7a59') + boite_(63.3, 28.5, 8, 13, 3.3, '#e0603f') + trait('M31 32v6', '#ffc2b0', 1),
    casque: boule('#ffffff', '#dfe4fb', true),
    visiere: fin => boite_(35.5, 24.5, 29, 21, 10.4, '#6677e8') + boite_(37, 26, 26, 18, 8.9, '#16224d') + (fin ? plein('M50 26H46A9 9 0 0 0 43.600 43.700z', '#22336b') + rond_(58.5, 29.5, .6, '#ffffff') + rond_(60.5, 33, .4, '#ffffff') : ''),
    fille: meche(), reflet },

  explorateur: { tissu: '#ff9a3d', ombre: '#d97420', pli: '#b85c12', gant: '#5b6796', gantOmbre: '#3b4468', semelle: '#2a3050', revers: '#f3ead8', lisere: '#b9ab8c', genou: '#3b4468', fond: '#123a4a',
    dos: fin => boite_(27, 43, 46, 32, 8, '#7d5a3c') + boite_(27, 62, 46, 13, 6, '#5e4129') + boite_(25.5, 40.5, 49, 8.5, 4.2, '#4fae86') + (fin ? trait('M30.500 41v7.500M69.500 41v7.500', '#2d7a5a', 1.8) : ''),
    corps: fin => buste('#ff9a3d', '#e8832b') + trait('M41 50L43 69M59 50L57 69', '#7d5a3c', 2.6) + trait('M50 52V69', '#b85c12', 1) + boite_(36.8, 58, 7.6, 7, 1.3, '#ffb469') + boite_(55.6, 58, 7.6, 7, 1.3, '#ffb469') + ceinture('#5e4129') + boite_(47.2, 69.2, 5.6, 5.6, 1.2, '#ffd25e') + rond_(50, 57, 2.7, '#f3ead8') +
      (fin ? trait('M37 60.300h7.200M55.800 60.300h7.200', '#b85c12', .9) + boite_(36.5, 70, 4.6, 6.5, 1, '#7d5a3c') + trait('M60 73Q64 75 61.500 78.500Q59 80 58.300 77', '#f3ead8', 1.5) + trait('M50 57L51.300 55.400', '#d8433f', .9) : '') + boite_(38, 47, 24, 4.6, 2.3, '#f3ead8'),
    antenne: trait('M37 20L31 9', '#5b6796', 1.8) + rond_(30.6, 8, 2.6, '#d8433f'),
    devant: boite_(44, 14.5, 12, 6.5, 2.5, '#3b4468') + rond_(50, 17.7, 2.3, '#fff6c9'),
    oreilles: boite_(28.7, 28.5, 8, 13, 3, '#5b6796') + boite_(63.3, 28.5, 8, 13, 3, '#3b4468'),
    casque: boule('#f3ead8', '#d8ccb2') + boite_(46.5, 16.8, 7, 9, 0, '#ff9a3d'),
    visiere: fin => boite_(35.5, 24.5, 29, 21, 10.4, '#3b4468') + boite_(37, 26, 26, 18, 8.9, '#123a4a') + (fin ? plein('M57 26H51L44 44H50z', '#1d5266') + trait('M58 47l3 2.500M60.500 46l1.800 1.800', '#b9ab8c', .9) : ''),
    fille: meche(), reflet },

  tete: { tissu: '#ffffff', ombre: '#d3d9f8', pli: '#a9b5f7', blanc: true, gant: '#ff7a59', gantOmbre: '#c94f31', semelle: '#a63c22', revers: '#6677e8', genou: '#8f9df5', fond: '#ffcfa8', yeux: '#3a2418', iris: '#3f7bb8', bulle: '#e7f3ff',
    dos: () => boite_(28, 45, 44, 30, 9, '#6677e8') + boite_(28, 64, 44, 11, 6, '#4a58c4'),
    corps: fin => buste('#ffffff', '#dfe4fb', true) + plein('M43 48Q34 49 34 59V68Q34 77 42 77V48.200zM57 48Q66 49 66 59V68Q66 77 58 77V48.200z', '#8f9df5') + ceinture('#4a58c4') + boite_(47.3, 69.8, 5.4, 5, 1.3, '#ffd25e') + brille(54.3, 60, 3.3, '#ffd25e') + trait('M50 54V68.500', '#b9c3f5', 1.2) + (fin ? rond_(50, 61.5, 1.3, '#ffd25e') + boite_(43.5, 59, 4.6, 4, 1, '#dfe4fb') + trait('M44 60.300h3.600', '#a9b5f7', .8) : '') + boite_(37, 47, 26, 5, 2.5, '#6677e8'),
    casque: rond_(50, 33.5, 20, '#bfe3ff', 'opacity=".28"'),
    visiere: (fin, fille) => (fille ? plein('M50 16Q66 16.500 66.500 33Q66.800 40 64 45.500Q60 51 50 51Q40 51 36 45.500Q33.200 40 33.500 33Q34 16.500 50 16z', CHEVEUX_OMBRE) : '<ellipse cx="36.700" cy="35.500" rx="2.300" ry="3" fill="#e8ad84"/><ellipse cx="63.300" cy="35.500" rx="2.300" ry="3" fill="#e8ad84"/>') + plein('M37 33Q37 21 50 21Q63 21 63 33Q63 47 50 47Q37 47 37 33z', '#ffcfa8') + plein('M61 29Q61.500 42 50 47Q63 47 63 33z', '#f0b58d') +
      (fille ? plein('M50 16Q66 16.500 66.500 33Q66.800 42 62 48.200Q59.500 49.500 58.500 47.800Q62.800 38 61 31Q59.500 27 56.500 24.500Q49.500 31.500 39.300 30.500Q37 38 41.500 47.800Q40.500 49.500 38 48.200Q33.200 42 33.500 33Q34 16.500 50 16z', CHEVEUX) + trait('M55.500 24Q49 29 42 28.800M41 22Q46 18.800 52 19.600M64.300 35Q64.300 41 61.800 45.500M35.700 35Q35.700 41 38.200 45.500', CHEVEUX_CLAIR, 1.2)
        : plein('M35.800 33.500Q33.500 17 50 16.500Q66.500 17 64.200 33.500Q62.500 27 57.500 26.500Q52 29 46 25.500Q41 26.500 38.800 30z', '#5a3420') + trait('M41 22Q46 18.800 52 19.600', '#8a5636', 1.5)) +
      trait('M42.600 30.900Q44.500 29.700 46.600 30.600M53.400 30.600Q55.500 29.700 57.400 30.900', fille ? CHEVEUX_OMBRE : '#5a3420', 1.1) + (fin ? trait('M49.600 37.400q.700.500 1.200 0', '#d9936a', .9) + boite_(34.2, 32.5, 3.3, 6.5, 1.6, '#4a58c4') + trait('M36 38.500Q38 43.800 43 43.300', '#4a58c4', 1.2) + rond_(43.3, 43.2, 1.3, '#ff7a59') : ''),
    reflet: trait('M35 26.500Q37.500 19.500 44 16.500', '#ffffff', 2.2) },

  retro: { tissu: '#c9d1de', ombre: '#929cb0', pli: '#6d7789', gant: '#d8433f', gantOmbre: '#9c2a2b', semelle: '#7a1f22', revers: '#eef2f8', lisere: '#929cb0', soufflet: true, fond: '#ffffff', yeux: '#2b3245', bulle: '#dff3ff',
    dos: () => [[28, '#b98a1e'], [61, '#9a7115']].map(([x, c]) => boite_(x, 42, 11, 34, 5.5, '#e9b949') + boite_(x + 7, 44, 4, 30, 2, c) + boite_(x + 3, 38.5, 5, 4.5, 1.5, '#6d7789')).join(''),
    corps: (fin, fille) => buste('#c9d1de', '#abb5c6') + ceinture('#9c2a2b', 69.5, 5) + rond_(50, 72, 3.3, '#e9b949') + brille(50, 72, 2.5, '#fff3c4') + trait('M39 52L46 67M61 52L54 67', '#9c2a2b', 2.4) + rond_(50, 60, 5.8, '#6d7789') + rond_(50, 60, 4.7, '#f6efd9') + (fille ? coeur(50, 60, 2.9, '#d8433f') : trait('M50 60L52.700 57.800', '#d8433f', 1.1)) +
      (fin ? [[38, 66], [62, 66], [38, 57], [62, 57]].map(([x, y]) => rond_(x, y, 1.1, '#eef2f8')).join('') : '') + boite_(36, 46.8, 28, 5.4, 2.7, '#e9b949') + (fin ? [40, 45, 50, 55, 60].map(x => rond_(x, 50, .8, '#9a7115')).join('') : ''),
    antenne: boite_(48.5, 8.5, 3, 5.5, 1, '#6d7789') + rond_(50, 7.5, 2.6, '#e9b949'),
    casque: rond_(50, 33.5, 20, '#a8d8ee', 'opacity=".22"'),
    visiere: () => boite_(38, 24, 24, 22, 9, '#eef2f8') + plein('M58 25Q62 27 62 34V38Q62 45.500 54 46Q61 38 58 25z', '#c9d1de') + plein('M37.500 29Q37 17.500 50 17.500Q63 17.500 62.500 29Q50 25 37.500 29z', '#d8433f') + trait('M50 17.500V26', '#9c2a2b', 1.3) + boite_(36.3, 28, 3.8, 9, 1.8, '#9c2a2b') + boite_(59.9, 28, 3.8, 9, 1.8, '#9c2a2b'),
    reflet: trait('M34.700 26.500Q37.500 19.500 44 16.500', '#ffffff', 2.4) + trait('M65.500 39Q64 43 60.500 46', '#ffffff', 1.3, 'opacity=".6"') },

  vraie: { tissu: '#f6f4ee', ombre: '#cfc9bd', pli: '#aaa396', blanc: true, gant: '#e9e5da', gantOmbre: '#9a9384', botte: '#8e96a8', semelle: '#4b5263', revers: '#3f6fd1', soufflet: true, fond: '#2a2147',
    dos: fin => boite_(26, 38, 48, 38, 7, '#d9d4c8') + boite_(26, 62, 48, 14, 6, '#b3ad9f') + (fin ? boite_(28.5, 42, 4, 15, 2, '#f6f4ee') + trait('M70 44v12', '#8e96a8', 1.4) : ''),
    corps: fin => buste('#f6f4ee', '#ded9ce', true) + boite_(40, 56, 20, 13, 2, '#8e96a8') + boite_(40, 55.2, 20, 12.6, 2, '#c5cad6') + ['#d8433f', '#3f6fd1', '#ffd25e'].map((c, i) => rond_(43.3 + i * 4, 58.8, 1.3, c)).join('') + boite_(42, 62, 7, 3.6, .7, '#2b3245') + trait('M41 57Q33 56 34.500 49', '#3f6fd1', 2) + trait('M59 57Q67 56 65.500 49', '#d8433f', 2) +
      (fin ? boite_(54, 57.3, 4, 3.3, .6, '#2b3245') + trait('M43 64h1.400l.8-1.200 1 2 .7-.8h1', '#7df0a0', .6) + trait('M52 62.400v2.800M54.600 62.400v2.800M57.200 62.400v2.800', '#6d7587', 1) + boite_(36.5, 70.2, 5.4, 3.8, .5, '#ffffff') + boite_(36.5, 70.2, 1.8, 3.8, .3, '#2f5fc4') + boite_(40.1, 70.2, 1.8, 3.8, .3, '#d8433f') + trait('M45 73.400h12', '#aaa396', 1) : '') + boite_(38, 47.5, 24, 4.8, 2.4, '#8e96a8'),
    devant: trait('M37.500 18.400Q50 11.500 62.500 18.400', '#d8433f', 2),
    oreilles: boite_(26.5, 20.5, 7, 9, 2, '#8e96a8') + rond_(28.5, 25, 2.3, '#fff6c9') + boite_(66.5, 20.5, 7, 9, 2, '#6d7587') + rond_(71.5, 25, 2.3, '#fff6c9'),
    casque: rond_(50, 33.5, 20, '#f6f4ee', 'class="combi"') + plein('M63 18.300A20 20 0 0 1 50 53.500Q71 40 63 18.300z', '#ded9ce', 'class="ombre"'),
    visiere: (fin, fille) => '<ellipse cx="50" cy="34.500" rx="16" ry="13.500" fill="#c98f00"/><ellipse cx="50" cy="34.500" rx="14.600" ry="12.100" fill="#2a2147"/>' + (fin ? plein('M51 22.400A14.600 12.100 0 0 0 43.500 45.300z', '#54386b') + (fille ? '' : rond_(59.5, 27.8, 2.5, '#5aa9ff') + plein('M57.700 27.300q2-1.500 3 0t-1 2z', '#7ddf9a')) : ''),
    fille: meche('translate(-6 -5.800) scale(1.120)'), reflet: trait('M38.800 31.500Q40.200 27 45 25.300', '#ffe9a8', 1.6) },

  futuriste: { tissu: '#eef1fb', ombre: '#bcc6e6', pli: '#45508a', blanc: true, gant: '#5566b8', gantOmbre: '#3a478c', semelle: '#4fe3e0', revers: '#2a3266', lisere: '#4fe3e0', genou: '#2a3266', fond: '#121737', trait: '#4fe3e0',
    dos: fin => plein('M30 46Q17 47 14 60Q22 57 31 62z', '#45508a') + plein('M70 46Q83 47 86 60Q78 57 69 62z', '#37417a') + trait('M17 57Q21 50 29 49M83 57Q79 50 71 49', '#4fe3e0', 1.3) + boite_(30, 44, 40, 29, 8, '#45508a') + (fin ? boite_(33, 71, 8, 5, 2, '#2a3266') + boite_(59, 71, 8, 5, 2, '#2a3266') : ''),
    corps: (fin, fille) => buste('#eef1fb', '#d2daf2', true) + plein('M43 48Q34 49 34 59V68Q34 77 42.500 77Q38.500 62 41 48.200zM57 48Q66 49 66 59V68Q66 77 57.500 77Q61.500 62 59 48.200z', '#2a3266') + plein('M42 77Q43 71 50 71Q57 71 58 77z', '#2a3266') + trait('M40.300 52Q38.700 63 42 74.500M59.700 52Q61.300 63 58 74.500', '#4fe3e0', 1.1) + plein('M50 54.500L56 58V64.500L50 68L44 64.500V58z', '#2a3266') + plein('M50 57L53.800 59.200V63.300L50 65.500L46.200 63.300V59.200z', '#4fe3e0') + (fille ? coeur(50, 61.2, 2.5, '#ffffff') : brille(50, 61.2, 3, '#ffffff')),
    oreilles: boite_(28.5, 30, 5, 11, 2.4, '#2a3266') + boite_(66.5, 30, 5, 11, 2.4, '#2a3266') + trait('M30.400 33v5M69.600 33v5', '#4fe3e0', 1.2),
    casque: plein('M31 37Q28 16 50 15.500Q72 16 69 37Q67 53 50 53.500Q33 53 31 37z', '#eef1fb', 'class="combi"') + plein('M58 16Q72 20 69 37Q67 53 50 53.500Q66 44 58 16z', '#d2daf2', 'class="ombre"') + plein('M46.800 15.500H53.200L52 24H48z', '#2a3266') + trait('M50 17v5', '#4fe3e0', 1.2),
    visiere: fin => plein('M33.800 33Q34 24.500 50 24.500Q66 24.500 66.200 33Q66 46.500 50 47Q34 46.500 33.800 33z', '#121737') + (fin ? plein('M34.500 33Q34.700 25.600 47 25.100L39.500 43Q34.500 39.500 34.500 33z', '#1e2654') : ''),
    reflet: trait('M37.500 30.500Q40 27.300 45 26.800', '#ffffff', 1.3, 'opacity=".7"') }
};

// --- Bras et jambes : ce que porte chaque segment, couché vers la droite ------

const tissuDe = (c, long, l, s, decalage) => `<path${c.blanc ? ' class="membre"' : ''} d="M0 0H${long}" stroke="${c.tissu}" stroke-width="${l}" stroke-linecap="round" fill="none"/>` + trait(`M1 ${decalage * s}H${long}`, c.ombre, 2.8, c.blanc && 'class="membre-ombre"');
// s : de quel côté tombe l'ombre (-1 à gauche du corps, 1 à droite)
const hautDuBras = (c, s) => tissuDe(c, 9, 10.4, s, 3.6);
function avantBras(c, s, fin) {
  const doigts = [-27, 0, 27].map(r => `<g transform="translate(9.300 0) rotate(${r})">${trait('M1 0H5.400', c.gant, 3.4)}</g>`).join('');
  return tissuDe(c, 5, 10.2, s, 3.6) + trait(c.soufflet ? 'M-2.500 -4.200Q-1.200 0 -2.500 4.200M-.200 -4.400Q1.100 0 -.200 4.400' : 'M-1 -4.200Q.400 0 -1 4.200', c.pli, 1.1) + doigts + `<g transform="translate(7.500 ${-2.6 * s}) rotate(${-62 * s})">${trait('M0 0H4.400', c.gant, 3.2)}</g>` + rond_(9, 0, 4.9, c.gant) +
    (fin ? trait(`M6.400 ${3.1 * s}Q9.300 ${4.5 * s} 12.200 ${2.7 * s}`, c.gantOmbre, 1.7) + trait('M11.200 -1.500H13M11.200 1.400H13', c.gantOmbre, .8) : '') + boite_(3, -5.6, 3.6, 11.2, 1.6, c.revers) + (fin ? trait('M4.800 -4.200V4.200', c.lisere || '#ffffff', .7, 'opacity=".7"') : '');
}
// pied : son angle sur la jambe (0 : dans l'axe)
function jambe(c, s, fin, pied = 0) {
  const b = c.botte || c.gant;
  return tissuDe(c, 9.5, 11, -s, 4) + (c.soufflet ? trait('M3.500 -4.800Q4.800 0 3.500 4.800M5.700 -4.800Q7 0 5.700 4.800', c.pli, 1) : '') + (c.genou ? boite_(2, -3.5, 5, 7, 2.1, c.genou) : '') +
    `<g data-p="pied${s < 0 ? 'G' : 'D'}" transform="${place(10, 0, pied)}"><g transform="translate(-10 0) scale(1 ${-s})">${plein('M9 -5.700H14.700Q16.700 -5.700 16.700 -3V6.700Q16.700 8.900 14 8.700Q11.600 8.300 11 5.600H9z', b)}${trait('M16.600 -4.600V7.400', c.semelle, 2.4)}${fin ? trait('M12 -3L13.400 -.800M12 .400L13.400 2.600', c.trait || c.semelle, 1) : ''}</g></g>` + boite_(7, -5.9, 3.2, 11.8, 1.5, c.revers);
}

// --- Visage ---------------------------------------------------------------------

const SOURIRE = 'M46.600 39.200Q50 42.600 53.400 39.200', TRISTE = 'M46.600 41.400Q50 38.200 53.400 41.400';
const couleurYeux = c => c.trait || c.yeux || '#ffffff';
const yeuxDe = (c, fille) => [44.8, 55.2].map(x => c.iris ? rond_(x, 35, 2.9, '#ffffff') + rond_(x + .1, 35.1, 2, c.iris) + rond_(x + .1, 35.1, 1.1, '#14142b') + rond_(x + .8, 34.2, .7, '#ffffff')
  : `<ellipse cx="${x}" cy="35" rx="2.100" ry="2.600" fill="${couleurYeux(c)}"/>` + rond_(x + .7, 34, .75, c.yeux ? '#ffffff' : c.fond)).join('') +
  (fille ? trait('M42.700 33.900L41 32.800M43.500 32.700L42.400 31.300M57.300 33.900L59 32.800M56.500 32.700L57.600 31.300', couleurYeux(c), .9) : '');
const jouesDe = content => `<g class="joues" fill="#ff8fa3" opacity="${content ? .95 : .6}"><ellipse cx="40.800" cy="39" rx="${content ? 2.5 : 2}" ry="1.300"/><ellipse cx="59.200" cy="39" rx="${content ? 2.5 : 2}" ry="1.300"/></g>`;
