// Le petit abonaute : un dessin articulé (épaules, coudes, jambes, tête, visage) et ses gestes, tirés au hasard.

// Bras au repos : angles des épaules gauche et droite, en degrés (0 : vers la droite, 90 : vers le bas)
const OUVERT = [203, -39];
const SALUE = [155, -39];
// Tenues gagnées avec les trophées (voir TENUES dans conseils.js) : dos (derrière lui), cou, casque (sous la visière), tete (par-dessus)
const TENUE_DESSINS = {
  bonnet: { tete: '<path d="M32.500 26C33 10 67 10 67.500 26z" fill="#e5484d"/><rect x="30.500" y="22.500" width="39" height="6.500" rx="3.200" fill="#b93238"/><circle cx="50" cy="12" r="5" fill="#ffd25e"/>' },
  echarpe: { cou: '<path d="M58 53l7 17-7 2.500-5-17z" fill="#2f9e6b"/><rect x="34" y="48.500" width="32" height="8" rx="4" fill="#3fbf84"/>' },
  antennes: { tete: '<path d="M42 19Q38 10 34 6M58 19Q62 10 66 6" fill="none" stroke="#8f9fe0" stroke-width="2.200" stroke-linecap="round"/><circle cx="34" cy="5" r="4" fill="#ff8fc8"/><circle cx="66" cy="5" r="4" fill="#6fe3e1"/>' },
  cape: { dos: '<path d="M38 50Q22 72 24 95Q33 87 41 92Q50 86 59 92Q67 87 76 95Q78 72 62 50z" fill="#e5484d"/><path d="M41 92Q43 72 45 56M59 92Q57 72 55 56" stroke="#b93238" stroke-width="1.500" fill="none"/>', cou: '<rect x="37" y="48.500" width="26" height="5" rx="2.500" fill="#b93238"/><circle cx="50" cy="51" r="3" fill="#ffd25e"/>' },
  dore: { casque: '<circle cx="50" cy="35" r="18" fill="#ffc93c"/><path d="M38 25Q42 19.500 48 19" stroke="#fff3c4" stroke-width="2.500" stroke-linecap="round" fill="none"/>' },
  couronne: { tete: '<path d="M36 20L33.500 5.500L42.500 11.500L50 2.500L57.500 11.500L66.500 5.500L64 20Q50 15.500 36 20z" fill="#ffd25e" stroke="#e0a800" stroke-width="1" stroke-linejoin="round"/><circle cx="50" cy="12.500" r="2" fill="#e5484d"/><circle cx="41" cy="14.500" r="1.500" fill="#3f7bff"/><circle cx="59" cy="14.500" r="1.500" fill="#3f7bff"/>' },
  lunettes: { tete: '<path d="M33 30.500L67 30.500" stroke="#ffffff" stroke-width="2.600" stroke-linecap="round"/><g fill="#ff4f9a" stroke="#ffffff" stroke-width="1.800" stroke-linejoin="round"><path d="M44 28.200l1.900 4 4 .5-3 2.900.8 4.300-3.700-2.100-3.700 2.100.8-4.300-3-2.900 4-.5z"/><path d="M56 28.200l1.900 4 4 .5-3 2.900.8 4.300-3.700-2.100-3.700 2.100.8-4.300-3-2.900 4-.5z"/></g>' },
  toque: { cou: '<path d="M39 50Q50 55.500 61 50L50.500 61z" fill="#e5484d" stroke="#b93238" stroke-width="1" stroke-linejoin="round"/>', tete: '<path d="M35 21Q24 19 26 10Q29 3 37.500 5.500Q41-3.500 50-3.500Q59-3.500 62.500 5.500Q71 3 74 10Q76 19 65 21z" fill="#ffffff" stroke="#b9c3ee" stroke-width="1.200"/><path d="M42 8.500L43.500 17M58 8.500L56.500 17M50 6.500V17" stroke="#c9d2ff" stroke-width="1.300" stroke-linecap="round"/><rect x="33.500" y="18" width="33" height="7.500" rx="2.500" fill="#e8ecff" stroke="#b9c3ee" stroke-width="1.200"/>' },
  cowboy: { cou: '<path d="M37 49.500Q50 55 63 49.500L51 62.500z" fill="#d8433f"/><g fill="#ffffff"><circle cx="45" cy="54" r=".9"/><circle cx="51" cy="57.500" r=".9"/><circle cx="55.500" cy="54" r=".9"/></g>', tete: '<path d="M36 21Q35 1.500 43.500 1Q50 6.500 56.500 1Q65 1.500 64 21z" fill="#b5713a"/><path d="M35.800 15.500Q50 20 64.200 15.500V24H35.800z" fill="#5c3317"/><path d="M50 16l1.200 1.900 2.200.3-1.700 1.500.4 2.200-2.100-1-2.100 1 .4-2.200-1.700-1.500 2.200-.3z" fill="#ffd25e"/><path d="M21 14.500Q31 23 50 21.500Q69 23 79 14.500Q81 25.500 66 26.500Q50 28 34 26.500Q19 25.500 21 14.500z" fill="#8f5426"/>' },
  pirate: { tete: '<path d="M33 27L67 38" stroke="#d9b35a" stroke-width="1.500"/><path d="M50.500 31.500Q55.500 30 60 33.500Q60.500 40 55.500 40.500Q50.500 39.500 50.500 31.500z" fill="#3a2f52" stroke="#d9b35a" stroke-width="1.300"/><path d="M25 24Q28-1 50-3Q72-1 75 24Q62 15.500 50 15.500Q38 15.500 25 24z" fill="#3a2f52" stroke="#ffd25e" stroke-width="1.800" stroke-linejoin="round"/><path d="M43 12.500l14-7M43 5.500l14 7" stroke="#ffffff" stroke-width="1.700" stroke-linecap="round"/><circle cx="50" cy="7" r="4.200" fill="#ffffff"/><rect x="47.800" y="9.500" width="4.400" height="3.200" rx="1" fill="#ffffff"/><circle cx="48.400" cy="7" r="1.100" fill="#3a2f52"/><circle cx="51.600" cy="7" r="1.100" fill="#3a2f52"/>' },
  detective: { dos: '<path d="M37 50Q26 62 26 82Q38 88 50 85Q62 88 74 82Q74 62 63 50z" fill="#8a6a45"/>', cou: '<path d="M36 50.500Q50 47 64 50.500L58 58L50 53.500L42 58z" fill="#a9835a" stroke="#6d5131" stroke-width="1"/>', tete: '<path d="M32.500 23Q32 3 50 2Q68 3 67.500 23z" fill="#a9835a"/><path d="M41 4.500Q37 12 37.500 22M50 2V22M59 4.500Q63 12 62.500 22M33.500 13.500Q50 9 66.500 13.500" stroke="#6d5131" stroke-width="1.300" fill="none" opacity=".8"/><path d="M30 21.500Q50 16.500 70 21.500Q72 27.500 66 27Q50 23.500 34 27Q28 27.500 30 21.500z" fill="#8a6a45" stroke="#6d5131" stroke-width="1"/><circle cx="50" cy="2.500" r="2.300" fill="#6d5131"/><path d="M50 39.200Q46.500 36.500 42.500 40.800Q41 42.300 39.500 41.500Q42.500 45.200 47 43Q49 42.200 50 41.200Q51 42.200 53 43Q57.500 45.200 60.500 41.500Q59 42.300 57.500 40.800Q53.500 36.500 50 39.200z" fill="#d79a5e"/>' }
};
const place = (x, y, angle = 0) => `translate(${x} ${y}) rotate(${angle})`;
const segment = (partie, x, y, angle, dedans) => `<g data-p="${partie}" transform="${place(x, y, angle)}">${dedans}</g>`;
const BLEU = '#6677e8', CORAIL = '#ff7a59';
// Debout sur le sol d'un décor (option sol), il a les jambes plus droites et les pieds à plat
const JAMBES = [108, 72], DEBOUT = [101, 79], SEMELLE = 87.700;
// tient : sa main droite tient quelque chose, elle ne doit pas bouger. premier : geste fait en arrivant. Les combinaisons sont dans combinaisons.js.
function abonaute(ou, [gauche, droite] = OUVERT, { tient = false, premier = '', humeur = '', tenue = tenueDe(), combinaison = combinaisonDe(), fille = reglages.fille, fige = false, sol = false } = {}) {
  const t = TENUE_DESSINS[tenue] || {}, c = COSTUMES[combinaison], fin = !leger, g = (x, ajuste) => x ? `<g class="tenue"${ajuste ? ` transform="${ajuste}"` : ''}>${x}</g>` : '';
  const grand = c.bulle || combinaison === 'vraie' ? 'translate(-5 -3.600) scale(1.100)' : ''; // casques plus gros : chapeaux agrandis autour du visage
  const bras = (cote, x, y, angle, s) => segment('epaule' + cote, x, y, angle, hautDuBras(c, s) + segment('coude' + cote, 9, 0, 0, avantBras(c, s, fin)));
  const [jG, jD] = sol ? DEBOUT : JAMBES;
  const z = (n, x, y, e) => `<path data-p="z${n}" opacity="0" d="M${x} ${y}h${e}l${-e} ${e}h${e}" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
  const yeux = couleurYeux(c), arc = (nom, d) => `<path data-p="${nom}" opacity="0" d="${d}" fill="none" stroke="${yeux}" stroke-width="1.800" stroke-linecap="round"/>`, dore = tenue === 'dore';
  return `<g transform="${ou}"><g class="${sol ? '' : 'flotte'}"><g class="${fige ? '' : 'abonaute'}" data-humeur="${humeur}" data-repos="${gauche} ${droite}" data-premier="${premier}" data-combinaison="${combinaison}" data-couleurs="${c.tissu} ${c.gant} ${c.revers}"${tient ? ' data-tient=""' : ''}${sol ? ' data-sol=""' : ''}><circle cx="50" cy="52" r="42" fill="#ffffff" opacity="0"/><g data-p="corps">
    <path data-p="feu" opacity="0" d="M39 84Q50 120 61 84z" fill="#ff9f45"/>${c.dos(fin)}${g(t.dos)}${bras('G', 38, 56, gauche, -1)}${bras('D', 62, 54, droite, 1)}${segment('jambeG', 43, 70, jG, jambe(c, -1, fin, sol ? 90 - jG : 0))}${segment('jambeD', 57, 70, jD, jambe(c, 1, fin, sol ? 90 - jD : 0))}
    ${c.corps(fin, fille)}${g(t.cou)}
    <g data-p="tete">${t.tete ? '' : c.antenne || ''}${c.oreilles || ''}${c.casque}${c.bulle ? '' : g(t.casque)}${t.tete ? '' : c.devant || ''}${c.visiere(fin, fille)}${fille && c.fille || ''}${c.bulle ? '' : c.reflet}
      <g data-p="visage"><g data-p="yeux"><g class="cligne">${yeuxDe(c, fille)}</g></g>
        ${arc('joie', 'M42.500 35.500q2.500-4 5 0M52.500 35.500q2.500-4 5 0')}${arc('dodo', 'M42.500 34.500q2.500 3 5 0M52.500 34.500q2.500 3 5 0')}
        <path data-p="sourire" d="${humeur === 'inquiet' ? TRISTE : SOURIRE}" fill="none" stroke="${yeux}" stroke-width="1.700" stroke-linecap="round"/><ellipse data-p="oh" opacity="0" cx="50" cy="40" rx="2" ry="2.500" fill="${yeux}"/>${jouesDe(humeur === 'content')}</g>${c.bulle ? `<circle cx="50" cy="33.500" r="20" fill="none" stroke="${dore ? '#ffc93c' : c.bulle}" stroke-width="${dore ? 3 : 1.7}"/>${c.reflet}` : ''}${g(t.tete, grand)}${humeur === 'inquiet' ? '<path class="goutte" d="M70 20q5 7 0 9.500q-5-2.500 0-9.500z" fill="#7fc4ff"/>' : ''}</g></g>
    ${[1, 2, 3].map(n => `<g data-p="balle${n}" opacity="0">${etoile(0, 0, 7)}</g>`).join('')}${z(1, 68, 22, 5)}${z(2, 75, 12, 7)}${z(3, 85, -1, 9)}</g></g></g>`;
}

// Un geste : sa durée en ms, puis pour chaque partie ses étapes [moment de 0 à 1, valeurs…].
// Il part du repos et y revient. corps : x, y, angle, largeur, hauteur ; visage : x, y ; articulations : angle.
// Un visage (joie, dodo, oh) se donne par [début, fin].
const GESTES = {
  coucou: { duree: 2600,
    epauleD: [[.15, -22], [.85, -22]], coudeD: [[.15, -5], [.27, -62], [.39, -5], [.51, -62], [.63, -5], [.75, -62], [.85, -20]],
    epauleG: [[.2, 128], [.8, 128]], tete: [[.2, 9], [.5, 4], [.8, 9]], corps: [[.2, 0, 0, -4], [.8, 0, 0, -4]], joie: [.18, .86] },
  saut: { duree: 2300,
    corps: [[.16, 0, 5, 0, 1.08, .88], [.36, 0, -17, 0, .96, 1.06], [.52, 0, 4, 0, 1.08, .9], [.6, 0, 3, 0, 1.06, .92], [.78, 0, -13, 0, .97, 1.05], [.92, 0, 3, 0, 1.05, .94]],
    epauleG: [[.16, 125], [.36, 245], [.56, 130], [.78, 245], [.92, 150]], epauleD: [[.16, 55], [.36, -65], [.56, 50], [.78, -65], [.92, 20]],
    jambeG: [[.16, 125], [.36, 132], [.56, 122], [.78, 95], [.92, 118]], jambeD: [[.16, 55], [.36, 48], [.56, 58], [.78, 85], [.92, 62]], joie: [.26, .92] },
  danse: { duree: 3600,
    corps: [[.1, -5, 0, -9], [.25, 5, -3, 9], [.4, -5, 0, -9], [.55, 5, -3, 9], [.7, -5, 0, -9], [.85, 5, -3, 9]],
    tete: [[.1, 10], [.25, -10], [.4, 10], [.55, -10], [.7, 10], [.85, -10]],
    epauleG: [[.1, 240], [.25, 140], [.4, 240], [.55, 140], [.7, 240], [.85, 140]], coudeG: [[.1, 45], [.25, 50], [.4, 45], [.55, 50], [.7, 45], [.85, 50]],
    epauleD: [[.1, 40], [.25, -60], [.4, 40], [.55, -60], [.7, 40], [.85, -60]], coudeD: [[.1, -50], [.25, -45], [.4, -50], [.55, -45], [.7, -50], [.85, -45]],
    jambeG: [[.1, 100], [.25, 142], [.4, 100], [.55, 142], [.7, 100], [.85, 142]], jambeD: [[.1, 38], [.25, 80], [.4, 38], [.55, 80], [.7, 38], [.85, 80]], joie: [.05, .92] },
  pirouette: { duree: 2600, // tour complet : 360° au retour vaut le repos
    corps: [[.18, 0, 4, -14, 1.04, .94], [.75, 0, -6, 372], [.88, 0, 0, 355]], finCorps: 360,
    epauleG: [[.18, 150], [.4, 215], [.7, 215]], epauleD: [[.18, 30], [.4, -35], [.7, -35]], coudeG: [[.4, -70], [.65, -70]], coudeD: [[.4, 70], [.65, 70]],
    jambeG: [[.4, 85], [.65, 85], [.85, 125]], jambeD: [[.4, 95], [.65, 95], [.85, 55]], oh: [.2, .72], joie: [.76, .96] },
  regarde: { duree: 3800, // la main au casque, il scrute à gauche puis à droite
    epauleD: [[.12, -8], [.88, -8]], coudeD: [[.12, -92], [.88, -92]], epauleG: [[.12, 130], [.88, 130]], coudeG: [[.12, -70], [.88, -70]],
    visage: [[.18, -4, 0], [.4, -4, 1], [.55, 4, 0], [.8, 4, -2]], tete: [[.18, -9], [.4, -9], [.55, 9], [.8, 9]], corps: [[.18, -4, 0, -6], [.4, -4, 0, -6], [.55, 4, 0, 6], [.8, 4, 0, 6]] },
  marche: { duree: 4000,
    corps: [[.12, -8, -2, -3], [.24, -14, 0, 3], [.36, -8, -2, 3], [.5, 0, 0, -3], [.62, 8, -2, 3], [.74, 14, 0, -3], [.87, 7, -2, -3]],
    visage: [[.1, -4, 0], [.24, -4, 0], [.34, 4, 0], [.72, 4, 0], [.82, -4, 0]],
    jambeG: [[.12, 140], [.24, 65], [.36, 135], [.5, 60], [.62, 130], [.74, 65], [.87, 135]], jambeD: [[.12, 60], [.24, 125], [.36, 50], [.5, 120], [.62, 45], [.74, 120], [.87, 55]],
    epauleG: [[.12, 110], [.24, 165], [.36, 110], [.5, 165], [.62, 110], [.74, 165], [.87, 120]], epauleD: [[.12, 15], [.24, 70], [.36, 15], [.5, 70], [.62, 15], [.74, 70], [.87, 20]] },
  nage: { duree: 4200, air: true, // en apesanteur : les bras tournent, les pieds battent
    corps: [[.15, -4, 0, 32], [.4, 8, -9, 40], [.65, -2, -3, 34], [.85, 4, -5, 30]], tete: [[.15, -20], [.85, -20]],
    epauleG: [[.17, 140], [.34, 50], [.51, -40], [.68, -110], [.85, -148]], epauleD: [[.17, -120], [.34, -215], [.51, -300], [.68, -355], [.85, -388]], tours: { epauleG: -360, epauleD: -360 },
    jambeG: [[.15, 85], [.25, 120], [.35, 85], [.45, 120], [.55, 85], [.65, 120], [.75, 85], [.85, 120]], jambeD: [[.15, 95], [.25, 60], [.35, 95], [.45, 60], [.55, 95], [.65, 60], [.75, 95], [.85, 60]], joie: [.15, .85] },
  jongle: { duree: 4200,
    epauleG: [[.1, 165], [.9, 165]], epauleD: [[.1, 15], [.9, 15]],
    coudeG: [[.1, 40], [.2, 70], [.3, 40], [.4, 70], [.5, 40], [.6, 70], [.7, 40], [.8, 70], [.9, 40]], coudeD: [[.1, -70], [.2, -40], [.3, -70], [.4, -40], [.5, -70], [.6, -40], [.7, -70], [.8, -40], [.9, -70]],
    visage: [[.15, -3, -3], [.3, 3, -3], [.45, -3, -3], [.6, 3, -3], [.75, -3, -3], [.88, 0, -3]], jongle: true, oh: [.12, .5], joie: [.52, .95] },
  dodo: { duree: 5200, // il s'endort, puis se réveille en sursaut
    tete: [[.15, 8], [.3, 20], [.5, 16], [.68, 22], [.74, -6], [.82, 0]], corps: [[.3, 0, 4, 5], [.68, 0, 5, 6], [.74, 0, -9, -3, .97, 1.06], [.84, 0, 1, 0, 1.03, .97]],
    epauleG: [[.3, 112], [.68, 112], [.74, 235], [.86, 200]], epauleD: [[.3, 68], [.68, 68], [.74, -55], [.86, -20]], jambeG: [[.7, 108], [.74, 135]], jambeD: [[.7, 72], [.74, 45]],
    dodo: [.16, .7], oh: [.72, .88], ronfle: true },
  soucieux: { duree: 3400, humeur: 'inquiet', // les mains sur la tête, il secoue le casque
    epauleG: [[.12, 238], [.85, 238]], coudeG: [[.12, 62], [.85, 62]], epauleD: [[.12, -58], [.85, -58]], coudeD: [[.12, -62], [.85, -62]],
    tete: [[.2, -10], [.32, 10], [.44, -10], [.56, 10], [.68, -8], [.8, 0]], corps: [[.15, 0, 3, 0, 1.03, .96], [.85, 0, 3, 0, 1.03, .96]], jambeG: [[.3, 114], [.6, 102]], jambeD: [[.3, 78], [.6, 66]] },
  // Pour les scènes où il tient l'étoile : la main droite et le corps restent en place
  pedale: { duree: 3000, tient: true,
    jambeG: [[.12, 145], [.25, 75], [.38, 145], [.51, 75], [.64, 145], [.77, 75], [.9, 135]], jambeD: [[.12, 105], [.25, 40], [.38, 105], [.51, 40], [.64, 105], [.77, 40], [.9, 60]],
    epauleG: [[.25, 165], [.5, 215], [.75, 165]], visage: [[.15, 3, -3], [.85, 3, -3]], tete: [[.2, 8], [.8, 8]], joie: [.15, .9] },
  adieu: { duree: 2800, tient: true,
    epauleG: [[.15, 202], [.85, 202]], coudeG: [[.15, 5], [.27, 62], [.39, 5], [.51, 62], [.63, 5], [.75, 62], [.85, 20]], tete: [[.2, -9], [.8, -9]],
    jambeG: [[.3, 120], [.6, 100]], jambeD: [[.3, 82], [.6, 62]], joie: [.15, .87] },
  admire: { duree: 3200, tient: true,
    visage: [[.15, 3.5, -3], [.8, 3.5, -3]], tete: [[.15, 12], [.8, 12]], epauleG: [[.2, 135], [.8, 135]], coudeG: [[.2, -75], [.8, -75]], jambeG: [[.3, 125], [.7, 118]], jambeD: [[.3, 85], [.7, 78]], oh: [.15, .55], joie: [.57, .88] }
};

const mouvementsReduits = matchMedia('(prefers-reduced-motion: reduce)');

// Courbe qui passe par chaque pose sans s'y arrêter, sauf quand le mouvement change de sens ou tient la pose (Hermite monotone).
// P : [[moment, valeurs…]] ; renvoie t => [valeurs]
function courbe(P) {
  const n = P.length, canaux = P[0].slice(1).map((_, c) => {
    const d = [], m = [0];
    for (let i = 0; i < n - 1; i++) d.push((P[i + 1][c + 1] - P[i][c + 1]) / (P[i + 1][0] - P[i][0]));
    for (let i = 1; i < n - 1; i++) {
      const avant = P[i][0] - P[i - 1][0], apres = P[i + 1][0] - P[i][0], p = 2 * apres + avant, q = apres + 2 * avant;
      m.push(d[i - 1] * d[i] <= 0 ? 0 : (p + q) / (p / d[i - 1] + q / d[i]));
    }
    return [...m, 0];
  });
  return t => {
    let i = 0;
    while (i < n - 2 && t > P[i + 1][0]) i++;
    const l = P[i + 1][0] - P[i][0], u = Math.min(1, Math.max(0, (t - P[i][0]) / l)), v = 1 - u;
    return canaux.map((m, c) => P[i][c + 1] * (1 + 2 * u) * v * v + P[i + 1][c + 1] * u * u * (3 - 2 * u) + l * (m[i] * u * v * v - m[i + 1] * u * u * v));
  };
}
// Une image toutes les 50 ms, plus une à chaque pose ; le navigateur relie les images entre elles
// utile : ne calcule que ces moments-là (les deux bouts restent)
function echantillons(duree, poses, f, utile = () => true) {
  const n = Math.round(duree / (leger ? 90 : 50)), T = poses.concat([...Array(n + 1)].map((_, i) => i / n)).sort((a, b) => a - b);
  return T.filter((t, i) => !i || t - T[i - 1] > .002 || (t === 1 && T[i - 1] < 1)).filter(t => !t || t === 1 || utile(t)).map(t => ({ offset: t, ...f(t) }));
}
const arrondi = v => Math.round(v * 100) / 100;
const bouge = (x, y, a = 0, l = 1, h = 1) => `translate(${arrondi(x)}px, ${arrondi(y)}px) rotate(${arrondi(a)}deg) scale(${arrondi(l)}, ${arrondi(h)})`;
// La tête et les avant-bras suivent le mouvement avec un léger retard, en ms : c'est ce qui lui donne de la souplesse
const RETARD = { tete: 70, coudeG: 55, coudeD: 55, visage: -50, epauleG: 20, epauleD: 20 };
const imagesPretes = {}; // calculées une fois par geste

// Les pieds sur terre : à chaque instant, le corps est placé pour que le pied le plus bas touche le sol, et les semelles restent à plat.
// pistes : { corps, jambeG, jambeD }, t => [valeurs] ; appui(t) : de 0 (en l'air) à 1 (au sol). Renvoie t => { corps, piedG, piedD }
function poserAuSol(pistes, appui) {
  const rad = Math.PI / 180;
  return t => {
    const [x, y, a, l, h] = pistes.corps(t), w = appui(t), penche = a - 360 * Math.round(a / 360), k = Math.max(0, Math.min(1, 1.6 - Math.abs(penche) / 25)), droit = k * w;
    const jambes = [[-7, pistes.jambeG(t)[0]], [7, pistes.jambeD(t)[0]]];
    const bas = Math.max(...jambes.map(([hx, j]) => (hx + 10 * Math.cos(j * rad)) * l * Math.sin(a * rad) + (10 + 10 * Math.sin(j * rad)) * h * Math.cos(a * rad) + 7.8 * h));
    const saut = Math.max(0, -y - 3), plat = droit * (1 - Math.min(.7, saut / 20)); // en l'air, les pieds se relâchent ; une pirouette se fait en sautant
    return { corps: [x, y * (1 - droit) - 20 * (1 - k) * w + (SEMELLE - 60 - bas - saut) * droit, a, l, h], piedG: [(90 - jambes[0][1] - penche) * plat], piedD: [(90 - jambes[1][1] - penche) * plat] };
  };
}

// Lance un geste et renvoie sa durée. depuis : position actuelle de chaque partie, si un geste est interrompu
function faireGeste(perso, nom, depuis = {}) {
  const g = GESTES[nom], [gauche, droite] = perso.dataset.repos.split(' ').map(Number);
  const partie = p => perso.querySelector(`[data-p=${p}]`);
  perso.geste = nom;
  perso.finGeste = Date.now() + g.duree;
  perso.anims = [];
  rangerObjets(perso);
  const jouer = (p, images) => {
    if (depuis[p] && depuis[p] !== 'none' && images[0].transform) { // repart de là où il est, et rejoint la courbe en douceur
      const raccord = Math.min(.3, 260 / g.duree);
      images = [{ offset: 0, transform: depuis[p], easing: 'ease-out' }, ...images.filter(i => i.offset >= raccord)];
    }
    delete depuis[p];
    perso.anims.push(partie(p).animate(images, { duration: g.duree, easing: 'linear' }));
  };
  const debout = 'sol' in perso.dataset, bout = t => Math.max(0, Math.min(1, Math.min(t, 1 - t) / .07 - .2));
  const appui = debout ? t => g.air ? 1 - bout(t) : 1 : g.defile && bout, [jG, jD] = debout ? DEBOUT : JAMBES; // g.defile : il marche, même hors d'un décor
  const piste = (p, repos, fin) => typeof g[p] === 'function' ? { f: g[p], P: [] } : !g[p] ? { f: () => repos, P: [] }
    : (P => ({ f: courbe(P), P }))([[0, ...repos], ...g[p].map(e => [e[0], ...repos.map((r, i) => e[i + 1] === undefined ? r : e[i + 1])]), [1, ...fin]]);
  const suivre = (p, repos, ecrire, fin = repos) => {
    if (!g[p]) return;
    const cle = [nom, p, repos, leger].join(), retard = g.objets ? 0 : (RETARD[p] || 0) / g.duree;
    if (!imagesPretes[cle]) {
      const { f, P } = piste(p, repos, fin);
      imagesPretes[cle] = echantillons(g.duree, P.map(e => e[0]), t => ({ transform: ecrire(...f(t - retard * 4 * t * (1 - t))) }));
    }
    jouer(p, imagesPretes[cle]);
  };
  const articulation = (p, x, y, repos) => suivre(p, [repos], a => `translate(${x}px, ${y}px) rotate(${arrondi(a)}deg)`, [repos + (g.tours && g.tours[p] || 0)]);
  const ecrireCorps = (x, y, a, l, h) => bouge(50 + x, 60 + y, a, l, h) + ' translate(-50px, -60px)', repos = [0, 0, 0, 1, 1], finCorps = [0, 0, g.finCorps || 0, 1, 1];
  if (!appui) suivre('corps', repos, ecrireCorps, finCorps);
  else {
    const cle = [nom, 'sol', debout, leger].join();
    if (!imagesPretes[cle]) {
      const L = { corps: piste('corps', repos, finCorps), jambeG: piste('jambeG', [jG], [jG]), jambeD: piste('jambeD', [jD], [jD]) };
      const f = poserAuSol({ corps: L.corps.f, jambeG: L.jambeG.f, jambeD: L.jambeD.f }, appui);
      const T = echantillons(g.duree, [L.corps, L.jambeG, L.jambeD].reduce((m, x) => m.concat(x.P.map(e => e[0])), []), t => ({ pose: f(t) }));
      const pied = p => T.map(i => ({ offset: i.offset, transform: `translate(10px, 0) rotate(${arrondi(i.pose[p][0])}deg)` }));
      imagesPretes[cle] = { corps: T.map(i => ({ offset: i.offset, transform: ecrireCorps(...i.pose.corps) })), piedG: pied('piedG'), piedD: pied('piedD') };
    }
    for (const p in imagesPretes[cle]) jouer(p, imagesPretes[cle][p]);
  }
  suivre('tete', [0, 0, 0], (a, x = 0, y = 0) => `translate(${arrondi(50 + x)}px, ${arrondi(50 + y)}px) rotate(${arrondi(a)}deg) translate(-50px, -50px)`);
  suivre('visage', [0, 0], (x, y) => `translate(${arrondi(x)}px, ${arrondi(y)}px)`);
  articulation('epauleG', 38, 56, gauche);
  articulation('epauleD', 62, 54, droite);
  articulation('coudeG', 9, 0, 0);
  articulation('coudeD', 9, 0, 0);
  articulation('jambeG', 43, 70, jG);
  articulation('jambeD', 57, 70, jD);

  // Montre ou cache une partie en un clin d'œil, entre deux moments
  const fondu = 90 / g.duree;
  const montrer = (p, periodes, dedans, dehors) => periodes.length && jouer(p, [{ offset: 0, opacity: dehors }, ...periodes.flatMap(([a, b]) => [
    { offset: a, opacity: dehors }, { offset: Math.min(a + fondu, b), opacity: dedans }, { offset: b, opacity: dedans }, { offset: Math.min(1, b + fondu), opacity: dehors }])
    .reduce((L, i) => L.length && i.offset < L[L.length - 1].offset ? [...L, { ...i, offset: L[L.length - 1].offset }] : [...L, i], []), { offset: 1, opacity: dehors }]);
  for (const p of ['joie', 'dodo', 'oh']) if (g[p]) montrer(p, [g[p]], 1, 0);
  montrer('yeux', [g.joie, g.dodo].filter(Boolean).sort((a, b) => a[0] - b[0]), 0, 1);
  if (g.oh) montrer('sourire', [g.oh], 0, 1);
  if (g.opacite) jouer('corps', [[0, 1], ...g.opacite, [1, 1]].map(([offset, opacity]) => ({ offset, opacity })));
  if (g.objets) sortirObjets(perso, g);
  if (g.defile) perso.ownerSVGElement.querySelectorAll('[data-defile]').forEach(e => { // le sol passe sous ses pieds
    const f = courbe([[0, 0], ...g.defile, [1, 2]]);
    perso.anims.push(e.animate(echantillons(g.duree, g.defile.map(x => x[0]), t => ({ transform: `translate(${arrondi(-e.dataset.defile * f(t)[0])}px, 0)` })), { duration: g.duree, easing: 'linear' }));
  });

  if (g.jongle) for (let n = 0; n < 3; n++) {
    // Chaque étoile passe d'une main à l'autre en cloche, puis revient un peu plus bas
    const images = [];
    for (let i = 0; i <= 60; i++) {
      const t = i / 60, tour = (t * 5 + n / 3) % 1, aller = tour < .5, u = aller ? tour * 2 : tour * 2 - 1;
      const x = aller ? 24 + 52 * u : 76 - 52 * u, y = 44 - (aller ? 220 : 140) * u * (1 - u);
      images.push({ offset: t, transform: `translate(${x}px, ${y}px)`, opacity: t < .1 || t > .92 ? 0 : 1 });
    }
    jouer('balle' + (n + 1), images);
  }
  if (g.ronfle) for (let n = 0; n < 3; n++) {
    const debut = .24 + n * .1;
    jouer('z' + (n + 1), [{ offset: 0, opacity: 0, transform: 'translate(-6px, 8px)' }, { offset: debut, opacity: 0, transform: 'translate(-6px, 8px)' }, { offset: debut + .08, opacity: 1, transform: 'translate(0, 0)' },
      { offset: .69, opacity: 1, transform: 'translate(2px, -3px)' }, { offset: .72, opacity: 0, transform: 'translate(8px, -12px)' }, { offset: 1, opacity: 0, transform: 'none' }]);
  }
  if (g.etourdi) for (let n = 0; n < 3; n++) { // des étoiles tournent autour de sa tête
    const images = [];
    for (let i = 0; i <= 60; i++) {
      const t = i / 60, a = (t * 4 + n / 3) * 2 * Math.PI;
      images.push({ offset: t, transform: `translate(${50 + 25 * Math.cos(a)}px, ${18 + 6 * Math.sin(a)}px) scale(${.6 + .2 * Math.sin(a)})`, opacity: t < .06 || t > .9 ? 0 : 1 });
    }
    jouer('balle' + (n + 1), images);
  }
  if (g.vol) montrer('feu', [[.22, .5]], .95, 0);
  // Ce que le nouveau geste n'utilise pas revient doucement au repos
  for (const p in depuis) if (depuis[p] !== 'none' && !/^(balle|z)/.test(p)) {
    const e = partie(p), a = e.animate([{ transform: depuis[p] }, { transform: getComputedStyle(e).transform }], { duration: 260, easing: 'ease-out' });
    perso.anims.push(a);
  }
  return g.duree;
}

// Inquiet, il ne danse pas ; content, il ne s'endort pas
const POUR_HUMEUR = (humeur, nom) => humeur === 'inquiet' ? ['soucieux', 'regarde', 'marche', 'coucou'].includes(nom) : !GESTES[nom].humeur && !(humeur === 'content' && nom === 'dodo');

// Enchaîne les gestes au hasard tant que le personnage est à l'écran : tous passent avant qu'un geste ne revienne
let dernierGeste = '';
function animerAbonautes(ecran) {
  for (const perso of ecran.querySelectorAll('.abonaute')) {
    if (!perso.animate) continue; // très vieil appareil : il reste immobile
    const tient = 'tient' in perso.dataset;
    const possibles = Object.keys(GESTES).filter(nom => !!GESTES[nom].tient === tient && !(nom === 'nage' && 'sol' in perso.dataset) && !GESTES[nom].appel && (GESTES[nom].pour === undefined || GESTES[nom].pour === perso.dataset.combinaison) && (tient || POUR_HUMEUR(perso.dataset.humeur, nom)));
    rendreJoueur(perso);
    attacher(perso);
    const special = specialDe(perso.dataset.combinaison);
    let sac = [], premier = perso.dataset.premier, montre = !possibles.includes(special);
    const suivant = () => {
      if (!perso.isConnected) return;
      if (perso.occupe > Date.now()) { setTimeout(suivant, perso.occupe - Date.now()); return; } // on joue avec lui
      const place = perso.getBoundingClientRect();
      if (document.hidden || calme() || mouvementsReduits.matches || place.bottom < 0 || place.top > innerHeight) { setTimeout(suivant, 1000); return; }
      if (!sac.length) sac = possibles.map(nom => [Math.random(), nom]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
      if (sac.length > 1 && sac[0] === dernierGeste) sac.push(sac.shift());
      const nom = premier || (montre ? sac[0] : special); // son geste à lui passe en premier
      if (nom === special) montre = true;
      sac = sac.filter(n => n !== nom);
      premier = '';
      dernierGeste = nom;
      setTimeout(suivant, faireGeste(perso, nom) + (leger ? 4000 : 500) + Math.random() * 700);
    };
    setTimeout(suivant, 500);
  }
}
