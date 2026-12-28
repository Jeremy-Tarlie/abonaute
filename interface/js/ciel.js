// Constellations et étoiles. Tout est dessiné en SVG.
// Positions et tracés réels : d3-celestial (licence BSD, copyright Olaf Frohn), voir LICENCES.txt.
// nombre d'étoiles: [nom, positions sur 1000 (de la plus brillante à la moins brillante), traits]
const CONSTELLATIONS = {
  1: ['Étoile polaire', [[500,500]], []],
  2: ['Petit Chien', [[8,1000],[992,0]], [[0,1]]],
  3: ['Triangle', [[321,0],[981,1000],[19,207]], [[1,0,2,1]]],
  4: ['Bélier', [[746,500],[976,703],[0,179],[1000,821]], [[2,0,1,3]]],
  5: ['Cassiopée', [[513,480],[695,808],[1000,557],[224,506],[0,192]], [[4,3,0,1,2]]],
  6: ['Lyre', [[823,116],[177,1000],[448,906],[322,393],[603,291],[611,0]], [[4,5,0,4,3,1,2,4]]],
  7: ['Petite Ourse', [[443,0],[654,858],[560,1000],[346,448],[460,688],[374,201],[352,789]], [[4,6,2,1,4,3,5,0]]],
  8: ['Aigle', [[342,270],[402,178],[932,0],[67,783],[675,575],[933,1000],[282,400],[318,687]], [[1,0,6,3,7,4,2,0,4,5]]],
  9: ['Cygne', [[382,331],[506,535],[304,766],[768,341],[936,1000],[64,883],[841,75],[907,0],[705,736]], [[5,2,1,3,6,7],[0,1,8,4]]],
  10: ['Céphée', [[596,743],[167,0],[512,384],[305,949],[777,743],[157,555],[196,927],[275,1000],[843,669],[469,927]], [[8,4,0,9,7,3,6,5,1,2,0],[2,5]]],
  11: ['Grand Chien', [[592,258],[421,927],[300,788],[884,334],[116,955],[363,647],[876,1000],[383,871],[474,0],[348,198],[448,275]], [[3,0,5,2,7,1,6],[4,2],[0,10,9,8,10]]],
  12: ['Gémeaux', [[0,212],[128,31],[753,794],[908,486],[668,369],[1000,479],[668,969],[263,523],[279,790],[444,595],[98,275],[371,122]], [[5,3,4,11,1,0,10,7,9,2,6],[7,8]]],
  13: ['Vierge', [[451,743],[689,530],[576,257],[398,511],[613,423],[974,458],[0,455],[19,627],[810,513],[1000,349],[171,632],[250,464],[534,619]], [[9,5,8,1,12,0,10,7],[2,4,1],[12,3,11,6]]],
  14: ['Scorpion', [[685,270],[118,744],[119,1000],[981,127],[487,602],[54,836],[941,0],[621,344],[980,279],[766,238],[19,889],[474,763],[317,991],[454,948]], [[8,3,6],[3,9,0,7,4,11,13,12,2,10,5,1]]],
  15: ['Dragon', [[95,968],[483,714],[215,969],[28,432],[339,596],[703,741],[206,361],[873,474],[146,820],[1000,31],[0,316],[926,176],[573,787],[192,399],[220,885]], [[8,0,2,14,8,3,13,4,1,12,5,7,11,9],[13,6],[3,10]]],
  16: ['Ophiuchus', [[331,0],[479,664],[667,544],[803,387],[281,192],[550,77],[779,410],[420,883],[197,533],[255,236],[707,252],[720,730],[396,1000],[698,686],[735,768],[724,848]], [[8,9,4,0,5,10,3,6,2,1],[5,2,13,11,14,15],[4,1,7,12]]],
  17: ['Andromède', [[277,518],[662,719],[0,265],[459,671],[178,109],[1000,263],[785,181],[361,439],[401,868],[780,247],[314,172],[797,277],[464,717],[476,585],[332,891],[405,364],[741,189]], [[2,0,3,1],[14,8,12,3,13,11,5],[11,9,6],[0,7,15,10,4],[9,16]]],
  18: ['Hydre', [[855,394],[246,610],[949,234],[637,475],[124,697],[974,229],[541,658],[739,432],[699,481],[895,274],[824,311],[789,460],[1000,238],[497,688],[983,264],[969,236],[0,771],[996,265]], [[5,15,14,17,12,5,2,9,10,0,11,7,8,3,6,13,1,4,16]]],
  19: ['Cygne et Céphée', [[475,696],[550,791],[383,357],[461,919],[669,676],[801,1000],[345,991],[279,0],[385,199],[243,415],[458,375],[218,235],[685,539],[712,497],[664,880],[199,395],[225,433],[493,351],[313,421]], [[6,3,1,4,12,13],[0,1,14,5],[17,10,2,18,16,9,15,11,7,8,2],[8,11]]],
  20: ['Grande Ourse', [[233,259],[564,210],[0,299],[138,236],[566,327],[398,366],[529,584],[720,644],[1000,427],[860,391],[351,278],[959,132],[737,611],[476,833],[992,451],[791,150],[400,498],[765,249],[475,868],[786,356]], [[10,1,4,5,10,0,3,2],[5,16,13,18],[16,6,7],[6,12],[1,15,11,17,4],[4,19,9,8],[14,9]]],
  21: ['Grande Ourse et Polaire', [[296,533],[549,496],[118,562],[579,0],[224,515],[550,585],[422,615],[522,782],[668,828],[882,661],[775,634],[386,548],[849,436],[681,803],[480,973],[876,680],[722,450],[423,716],[702,526],[479,1000],[718,607]], [[11,1,5,6,11,0,4,2],[6,17,14,19],[17,7,8],[7,13],[1,16,12,18,5],[5,20,10,9],[15,10]]],
  22: ['Poissons', [[184,507],[924,773],[0,784],[685,700],[793,724],[101,643],[335,679],[860,705],[413,686],[119,726],[1000,757],[784,811],[305,179],[49,776],[297,384],[288,304],[262,241],[183,714],[870,821],[759,774],[904,726],[275,684]], [[15,12,16,15,14,0,5,2,13,9,17,21,6,8,3,4,7,20,1,18,11,19,4],[1,10]]],
  23: ['Orion', [[632,950],[297,429],[544,466],[452,716],[414,741],[355,1000],[487,686],[834,443],[549,756],[462,347],[824,488],[800,594],[776,226],[239,353],[826,379],[313,0],[202,181],[166,199],[764,618],[238,2],[790,338],[709,164],[667,159]], [[16,15,19,17,13,1,2,20],[18,11,10,7,14,20,12,21,22],[0,8,6,2,9,1,4,5],[4,3,6]]]
};

// Découpe n abonnements en constellations dont les étoiles font exactement n, avec le moins de figures possible.
// 19 et 21 réunissent déjà deux figures : on ne s'en sert que seuls.
function decouper(n) {
  if (n < 1) return [];
  if (CONSTELLATIONS[n]) return [n];
  const tailles = Object.keys(CONSTELLATIONS).map(Number).filter(t => t !== 19 && t !== 21).sort((a, b) => b - a);
  const tout = tailles.reduce((s, t) => s + t, 0);
  if (n > tout) return [...tailles, ...decouper(n - tout)]; // très grand ciel : les figures reviennent
  const chercher = (reste, depuis, figures) => {
    if (!figures) return reste ? null : [];
    for (let i = depuis; i < tailles.length; i++) {
      if (tailles[i] * figures < reste) return null; // même les plus grandes ne suffisent plus
      if (tailles[i] > reste) continue;
      const suite = chercher(reste - tailles[i], i + 1, figures - 1);
      if (suite) return [tailles[i], ...suite];
    }
    return null;
  };
  for (let figures = 2; ; figures++) {
    const trouve = chercher(n, 0, figures);
    if (trouve) return trouve;
  }
}
const nomCiel = n => CONSTELLATIONS[n][0];
const nomsCiel = n => decouper(n).map(nomCiel).join(' et ');

// Place une figure dans un cadre l × h, avec des marges
function figure(n, l, h, mx, my) {
  const [, points, traits] = CONSTELLATIONS[n];
  const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const e = Math.min((l - 2 * mx) / (x1 - x0 || 1), (h - 2 * my) / (y1 - y0 || 1));
  return { traits, e, points: points.map(([x, y]) => [(x - (x0 + x1) / 2) * e + l / 2, (y - (y0 + y1) / 2) * e + h / 2]) };
}

const chiffre = n => +n.toFixed(1);
const echapper = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cercle = (x, y, r, attributs) => `<circle cx="${chiffre(x)}" cy="${chiffre(y)}" r="${chiffre(r)}" ${attributs}/>`;
function etoile(x, y, r, cls = 'jaune') {
  const q = r * .15, p = (a, b) => `${chiffre(x + a)} ${chiffre(y + b)}`;
  return `<path class="${cls}" d="M${p(0, -r)}Q${p(q, -q)} ${p(r, 0)}Q${p(q, q)} ${p(0, r)}Q${p(-q, q)} ${p(-r, 0)}Q${p(-q, -q)} ${p(0, -r)}z"/>`;
}
// Fines étoiles du fond, toujours aux mêmes places ; zones : rectangles à laisser vides
function poussiere(n, l, h, zones = []) {
  let graine = 7 + n, s = '';
  const hasard = () => (graine = graine * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) {
    const x = hasard() * l, y = hasard() * h, r = .6 + hasard() * 1.1, o = .3 + hasard() * .6;
    if (!zones.some(z => x > z[0] - 4 && x < z[2] + 4 && y > z[1] - 4 && y < z[3] + 4)) s += cercle(x, y, r, `class="poussiere" opacity="${o.toFixed(2)}"`);
  }
  return s;
}
// Transforme un dessin en élément. Les textes insérés doivent passer par echapper().
function svg(l, h, contenu, titre, cls = 'ciel') {
  const t = document.createElement('template');
  t.innerHTML = `<svg class="${cls}" viewBox="0 0 ${l} ${h}" ${titre ? `role="img" aria-label="${echapper(titre)}"` : 'aria-hidden="true"'}>${contenu}</svg>`;
  return t.content.firstChild;
}

// Dessine une constellation. etoiles : [{ nom, prix, taille, couleur }], de la prochaine à la dernière.
// La plus brillante du ciel est la prochaine à être prélevée.
function constellation(etoiles, o = {}) {
  const l = o.l || 390, h = o.h || 280, z = o.z || 1;
  const f = figure(etoiles.length, l, h, o.mx || 44, o.my || 30), P = f.points;
  const rayon = i => Math.min(10, 3 + Math.sqrt(Math.max(0, etoiles[i].taille)) * .8) * z;
  let s = f.traits.map(t => `<path class="trait trace" pathLength="1" stroke-width="${2 * z}" d="M${t.map(i => P[i].map(chiffre).join(' ')).join('L')}"/>`).join('');
  if (!o.sansJaune) s += etoile(P[0][0], P[0][1], 23 * z, 'jaune astre-ciel prochaine');
  P.forEach(([x, y], i) => {
    if (i || o.sansJaune) s += `<g class="allume astre-ciel" style="--i:${i}">${cercle(x, y, rayon(i) + 4 * z, `fill="${etoiles[i].couleur}" opacity=".35"`)}${cercle(x, y, rayon(i), 'class="etoile"')}</g>`;
  });

  // Noms : on essaie plusieurs places autour de l'étoile et on garde celle qui gêne le moins
  const boites = [];
  if (o.noms) {
    const gene = f.traits.flatMap(t => t.slice(1).flatMap((b, k) => [0, .2, .4, .6, .8, 1].map(e => [P[t[k]][0] + (P[b][0] - P[t[k]][0]) * e, P[t[k]][1] + (P[b][1] - P[t[k]][1]) * e, 3, 1])))
      .concat(P.map(([x, y], i) => [x, y, i || o.sansJaune ? rayon(i) + 6 : 16, 6]));
    for (let i = 0; i < Math.min(o.noms, etoiles.length); i++) {
      const nom = etoiles[i].nom.length > 16 ? etoiles[i].nom.slice(0, 15).trim() + '…' : etoiles[i].nom;
      const [x, y] = P[i], large = Math.max(nom.length * 7, 48);
      let mieux;
      for (const recul of [0, 6, 12, 18, 26]) for (const [dx, dy] of [[1, 0], [-1, 0], [0, -1], [0, 1], [1, -1], [-1, -1], [1, 1], [-1, 1]]) {
        const r = (i || o.sansJaune ? rayon(i) + 8 : 24) + recul;
        const a = dx > 0 ? x + r : dx < 0 ? x - r - large : x - large / 2, b = dy < 0 ? y - r - 32 : dy > 0 ? y + r - 2 : y - 17;
        const B = [a, b, a + large, b + 34];
        let n = recul * .04 + (B[0] < 6 || B[2] > l - 6 || B[1] < 0 || B[3] > h ? 50 : 0);
        for (const g of gene) if (g[0] > B[0] - g[2] && g[0] < B[2] + g[2] && g[1] > B[1] - g[2] && g[1] < B[3] + g[2]) n += g[3];
        for (const k of boites) if (B[0] < k[2] + 4 && B[2] > k[0] - 4 && B[1] < k[3] && B[3] > k[1]) n += 20;
        if (!mieux || n < mieux.n) mieux = { n, B, dx };
      }
      const B = mieux.B, ancre = mieux.dx > 0 ? 'start' : mieux.dx < 0 ? 'end' : 'middle';
      const tx = chiffre(mieux.dx > 0 ? B[0] : mieux.dx < 0 ? B[2] : (B[0] + B[2]) / 2);
      boites.push(B);
      s += `<text class="nom" x="${tx}" y="${chiffre(B[1] + 13)}" text-anchor="${ancre}">${echapper(nom)}</text><text class="${i || o.sansJaune ? 'doux' : 'fort'}" x="${tx}" y="${chiffre(B[1] + 30)}" text-anchor="${ancre}">${echapper(etoiles[i].prix)}</text>`;
    }
  }
  if (o.poussiere) s = poussiere(o.poussiere, l, h, boites) + s;
  const dessin = svg(l, h, s, o.titre);
  // Où loger l'abonaute : l'endroit le plus vide du ciel, loin des étoiles et des noms. Renvoie { x, y, e (échelle) } ou null.
  dessin.libre = () => {
    const traits = f.traits.flatMap(t => t.slice(1).flatMap((b, k) => [0, .125, .25, .375, .5, .625, .75, .875, 1].map(u => [P[t[k]][0] + (P[b][0] - P[t[k]][0]) * u, P[t[k]][1] + (P[b][1] - P[t[k]][1]) * u])));
    let mieux = null;
    for (let y = 92; y <= h - 24; y += 6) for (let x = 28; x <= l - 28; x += 6) {
      let d = Math.min(x, l - x, h - y) - 2;
      P.forEach((p, i) => { d = Math.min(d, Math.hypot(p[0] - x, p[1] - y) - (i || o.sansJaune ? rayon(i) + 8 : 26)); });
      for (const B of boites) d = Math.min(d, Math.hypot(Math.max(B[0] - x, 0, x - B[2]), Math.max(B[1] - y, 0, y - B[3])) - 2);
      for (const p of traits) d = Math.min(d, Math.hypot(p[0] - x, p[1] - y) + 6); // frôler un trait n'est pas grave
      if (!mieux || d > mieux.d) mieux = { x, y, d };
    }
    return mieux.d < 15 ? null : { x: mieux.x, y: mieux.y, e: Math.min(.68, mieux.d / 42) };
  };
  // Place d'une étoile à l'écran, pour les animations qui partent d'elle ou y reviennent (voir zoom.js)
  dessin.place = i => {
    const cadre = dessin.getBoundingClientRect(), k = l / cadre.width;
    return { i, dessin, e: f.e, l, x: cadre.left + P[i][0] / k, y: cadre.top + P[i][1] / k, r: (i || o.sansJaune ? rayon(i) : 12) / k };
  };
  // Toucher près d'une étoile la choisit : le doigt est plus gros qu'elle
  if (o.toucher) dessin.onclick = e => {
    const cadre = dessin.getBoundingClientRect(), k = l / cadre.width;
    const x = (e.clientX - cadre.left) * k, y = (e.clientY - cadre.top) * k;
    let proche = 0, distance = Infinity;
    P.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - y); if (d < distance) { distance = d; proche = i; } });
    if (distance < 34) o.toucher(proche, dessin.place(proche));
  };
  return dessin;
}

// Constellation à découvrir, en pointillés
function pointilles(n, l, h, mx, my) {
  const f = figure(n, l, h, mx, my);
  return `<g opacity=".75">${f.traits.map(t => `<path class="trait" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round" d="M${t.map(i => f.points[i].map(chiffre).join(' ')).join('L')}"/>`).join('')}${f.points.map(([x, y]) => cercle(x, y, 4, 'class="creuse"')).join('')}</g>`;
}
