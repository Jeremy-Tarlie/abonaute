// Un décor derrière l'abonaute pour chaque combinaison, dans un cadre de 390 × 250. Il a les pieds vers y = 221.
// Dessins immobiles, sauf ce qui porte la classe « derive ». Sur un appareil lent, moins d'étoiles et rien ne bouge.

const disque = (x, y, r, c, o = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"${o < 1 ? ` opacity="${o}"` : ''}/>`;
const ovale = (x, y, l, h, c, o = 1) => `<ellipse cx="${x}" cy="${y}" rx="${l}" ry="${h}" fill="${c}"${o < 1 ? ` opacity="${o}"` : ''}/>`;
const derive = (dedans, autre = '') => `<g class="derive${autre && ' ' + autre}">${dedans}</g>`;
const etoiles = (n, h = 250) => poussiere(leger ? n / 2 | 0 : n, 390, h);
const halo = (x, y, r, c) => disque(x, y, r * 1.7, c, .1) + disque(x, y, r * 1.35, c, .14);

const repete = (n, dedans) => [...Array(n)].map((_, i) => i ? `<g transform="translate(${390 * i} 0)">${dedans}</g>` : dedans).join('');
// Le câble de la sortie dans l'espace, du vaisseau jusqu'au point (x, y) : détendu quand il est près, tendu quand il s'éloigne
const AMARRE = [82, 184];
function cable(x, y) {
  const [a, b] = AMARRE, d = Math.hypot(x - a, y - b), mou = Math.sqrt(Math.max(0, 9500 - d * d)) * .5, r = v => Math.round(v * 10) / 10;
  return `M${a} ${b}C${r(a + d * .4)} ${r(b + mou)} ${r(x - d * .35)} ${r(y + mou)} ${r(x)} ${r(y)}`;
}

const DECORS = {
  // Base lunaire, avec la Terre au loin
  '': () => boite_(0, 0, 390, 250, 0, '#131a4c') + ovale(195, 210, 300, 130, '#26348a', .45) + ovale(195, 235, 250, 90, '#3a4bb0', .4) + etoiles(60, 180) +
    derive(halo(318, 62, 27, '#7fb4ff') + disque(318, 62, 27, '#3f86e8') + plein('M298 48Q306 38 317 42Q322 50 313 56Q304 60 300 68Q293 60 298 48zM324 62Q334 56 342 62Q341 76 330 84Q322 76 324 62z', '#5fcf8f') + plein('M322 35.300A27 27 0 0 1 318 89Q340 66 322 35.300z', '#1f4fa8', 'opacity=".45"') + trait('M299 72Q312 68 322 73M320 48Q330 45 337 49', '#ffffff', 3, 'opacity=".75"')) +
    plein('M0 196Q40 176 84 190T170 188T262 192T330 180T390 190V250H0z', '#5664b8') + plein('M0 210Q90 196 195 204T390 202V250H0z', '#8f9ce0') +
    ovale(60, 228, 24, 6, '#7482cc') + ovale(60, 229.5, 19, 4, '#5f6cba') + ovale(316, 232, 32, 7, '#7482cc') + ovale(316, 234, 26, 4.6, '#5f6cba') + ovale(130, 240, 12, 3, '#7482cc') + ovale(262, 214, 9, 2.4, '#7482cc') +
    plein('M32 200A26 26 0 0 1 84 200z', '#dfe4fb') + plein('M62 174.500A26 26 0 0 1 84 200H70Q72 184 62 174.500z', '#a9b5f7') + boite_(51, 186, 14, 14, 5, '#ff7a59') + boite_(54, 189, 8, 11, 3, '#3a1d3f') + trait('M58 174V160M58 160L66 155', '#dfe4fb', 2) + disque(58, 159, 2.5, '#ffd25e') + boite_(84, 192, 22, 8, 3, '#c3cbf3'),

  // Planète inconnue au crépuscule : deux lunes, une géante à anneaux, des falaises
  explorateur: fixe => boite_(0, 0, 390, 250, 0, '#2b1c58') + ovale(195, 250, 330, 170, '#5b2f7a', .55) + ovale(195, 255, 280, 110, '#a8487f', .5) + ovale(195, 255, 230, 62, '#ff8f6b', .5) + etoiles(46, 150) +
    derive(halo(78, 62, 27, '#ffc27a') + disque(78, 62, 27, '#f0a050') + plein('M52.500 53Q78 60 103.500 53L105 62Q78 70 51 62z', '#ffc98a', 'opacity=".8"') + plein('M56 77Q78 84 100 77Q92 89 78 89Q64 89 56 77z', '#c8743a') + '<path d="M52 52Q28 76 40 82Q62 88 104 60Q124 42 112 40Q108 39 100 44" fill="none" stroke="#ffe0b0" stroke-width="4.500" stroke-linecap="round"/>') +
    derive(disque(318, 48, 13, '#e6d9ff') + disque(314, 44, 3, '#c4b0ee') + disque(322, 53, 2.2, '#c4b0ee'), 'lent') + disque(352, 86, 6, '#ffb3c8') +
    // Le sol se répète tous les 390 : il défile quand il marche. Le cratère est un écran plus loin.
    `<g data-defile="195">${repete(fixe ? 1 : 2, plein('M0 190H6L24 150H60L72 172H94L112 214V250H0zM390 190L372 140H336L324 168H300L277 214V250H390z', '#6a3580') + plein('M24 150H60L56 158H28zM372 140H336L340 148H368zM324 168H300L304 175H322z', '#a8487f'))}</g>` +
    `<g data-defile="390">${repete(fixe ? 1 : 3, plein('M-1 206Q50 198 100 200T195 206T300 202T391 206V250H-1z', '#4a2a78') + plein('M-1 220Q60 210 130 214T260 218T391 220V250H-1z', '#3c2168') +
      trait('M36 214V196M36 205Q26 205 26 197M36 201Q46 201 46 192', '#4fae86', 4.5) + trait('M356 214V200M356 208Q365 208 365 201', '#4fae86', 4) + plein('M330 216L334 203L339 216zM338 216L342 207L346 216z', '#7ff0ea') +
      ovale(96, 238, 20, 4, '#311a58') + ovale(196, 244, 13, 2.6, '#311a58') + ovale(150, 228, 9, 2, '#311a58') + ovale(250, 236, 7, 1.6, '#311a58') + plein('M210 232l4-5 6 1 3 5z', '#6a3580') + plein('M118 226l3-4 5 1 2 4z', '#6a3580'))}` +
      (fixe ? '' : ovale(674, 230, 34, 10, '#7a4bb0') + ovale(674, 229, 27, 6.6, '#190c35')) + '</g>',

  // À bord du vaisseau : un grand hublot, des écrans
  tete: () => boite_(0, 0, 390, 250, 0, '#39468f') + boite_(0, 0, 390, 26, 0, '#2c3777') + trait('M92 26V206M298 26V206', '#2c3777', 3) + [40, 346].map(x => boite_(x - 24, 9, 48, 7, 3.5, '#ffe9a8')).join('') +
    disque(195, 112, 92, '#c3cbf3') + disque(195, 112, 84, '#6677e8') + disque(195, 112, 78, '#12153f') + `<svg x="117" y="34" width="156" height="156" viewBox="0 0 156 156">${poussiere(leger ? 14 : 30, 156, 156, [])}</svg>` + derive(disque(243, 74, 15, '#ff8fc8') + plein('M229 70Q243 76 257.500 70L258 76Q243 82 228.500 76z', '#ffc4e0') + ovale(243, 75, 25, 5, 'none') + '<ellipse cx="243" cy="75" rx="25" ry="5" fill="none" stroke="#ffe0f0" stroke-width="2" transform="rotate(-14 243 75)"/>', 'lent') +
    [0, 45, 90, 135, 180, 225, 270, 315].map(a => disque(Math.round(195 + 88 * Math.cos(a * Math.PI / 180)), Math.round(112 + 88 * Math.sin(a * Math.PI / 180)), 2.4, '#8f9ad6')).join('') +
    boite_(14, 60, 62, 44, 7, '#2c3777') + boite_(19, 65, 52, 34, 4, '#123a4a') + trait('M24 84h8l4-9 6 16 5-10h18', '#7ff0ea', 2) + boite_(314, 56, 62, 54, 7, '#2c3777') + [0, 1, 2].map(i => [0, 1, 2].map(k => disque(328 + k * 17, 68 + i * 15, 4, ['#ffd25e', '#7ff0ea', '#ff7a59', '#8f9df5'][(i * 2 + k) % 4])).join('')).join('') +
    boite_(20, 122, 50, 62, 6, '#4a58a8') + trait('M28 138h34M28 150h34M28 162h22', '#39468f', 4) + boite_(322, 128, 46, 58, 6, '#ff7a59') + boite_(328, 134, 34, 46, 4, '#e0603f') + trait('M345 146v22M334 157h22', '#ffffff', 5) +
    plein('M0 204H390V250H0z', '#2a3470') + plein('M0 204H390V210H0z', '#6677e8') + trait('M110 210L70 250M195 210V250M280 210L320 250', '#39468f', 2.5),

  // Une base de lancement comme on les imaginait autrefois : la fusée sur son pas de tir, la ville sous ses bulles
  retro: () => boite_(0, 0, 390, 250, 0, '#123c4c') + [[300, '#16495a'], [245, '#1f6068'], [192, '#3b8782'], [142, '#86b995'], [98, '#f3d08a'], [64, '#f9e3b0']].map(([r, c]) => disque(195, 222, r, c)).join('') +
    [[30, 34, 8], [132, 22, 6], [236, 34, 5], [368, 104, 6], [92, 66, 4]].map(([x, y, r]) => trait(`M${x - r} ${y}H${x + r}M${x} ${y - r}V${y + r}M${x - r / 2} ${y - r / 2}L${x + r / 2} ${y + r / 2}M${x + r / 2} ${y - r / 2}L${x - r / 2} ${y + r / 2}`, '#f6efd9', 1.3)).join('') +
    derive(disque(312, 56, 27, '#e8694a') + plein('M287 46Q312 54 337 46L339 56Q312 64 285 56z', '#f39a6c') + plein('M289 70Q312 76 335 70Q326 83 312 83Q298 83 289 70z', '#c24a38') + trait('M286 50Q262 72 274 77Q296 82 338 54Q356 40 346 37Q342 36 334 40', '#f6efd9', 4)) +
    derive('<g transform="translate(160 44) rotate(-8) scale(.7)">' + plein('M-14 -3Q-12 -17 0 -17Q12 -17 14 -3z', '#a8d8ee') + ovale(0, 0, 30, 8, '#c9d1de') + ovale(0, 3, 30, 6, '#8e9ab0') + disque(-16, 3, 2.4, '#f2b84b') + disque(0, 5, 2.4, '#f2b84b') + disque(16, 3, 2.4, '#f2b84b') + '</g>', 'lent') +
    // la ville, à droite
    plein('M322 206L328 122H334L340 206z', '#7c3d3a') + plein('M306 122Q331 108 356 122Q331 134 306 122z', '#d8433f') + plein('M314 117Q331 98 348 117Q331 111 314 117z', '#f6efd9') + trait('M331 107V88', '#7c3d3a', 2.5) + disque(331, 86, 3.5, '#f2b84b') + [314, 325, 337, 348].map(x => disque(x, 122, 2, '#f9e3b0')).join('') +
    boite_(283, 176, 15, 30, 2, '#b5533f') + boite_(299, 162, 15, 44, 2, '#8f3f38') + [[288, 182], [288, 191], [304, 168], [304, 177], [304, 186]].map(([x, y]) => boite_(x, y, 5, 4, 1, '#f9e3b0')).join('') + boite_(352, 184, 9, 22, 2, '#b5533f') + boite_(363, 174, 11, 32, 2, '#8f3f38') + disque(368.5, 181, 2, '#f9e3b0') +
    '<path d="M274 208A27 50 0 0 1 320 208z" fill="#d8f2f4" opacity=".28"/><path d="M342 208A24 42 0 0 1 388 208z" fill="#d8f2f4" opacity=".28"/>' + trait('M280 190Q283 174 291 167M347 194Q350 183 356 178', '#ffffff', 2, 'opacity=".7"') +
    // la fusée et sa tour, à gauche
    trait('M26 208V98M40 208V98M26 108L40 124L26 140L40 156L26 172L40 188L26 204M26 98H40M40 118H54M40 158H52', '#7c3d3a', 2.6) + disque(33, 94, 3, '#d8433f') +
    plein('M74 72Q94 104 90 148Q89 172 84 186H64Q59 172 58 148Q54 104 74 72z', '#f6efd9') + plein('M74 72Q94 104 90 148Q89 172 84 186H77Q86 140 74 72z', '#d9cba6') + plein('M74 72Q82 85 86 101H62Q66 85 74 72z', '#d8433f') + plein('M58.500 156H89.500L88 166H60z', '#d8433f') + trait('M74 72V60', '#7c3d3a', 2.5) + disque(74, 122, 8.500, '#d8433f') + disque(74, 122, 5.800, '#a8d8ee') + trait('M71 120Q72 118 74 117.500', '#ffffff', 1.600) +
    plein('M60 162Q44 176 43 206L64 188zM88 162Q104 176 105 206L84 188z', '#d8433f') + plein('M88 162Q104 176 105 206L96 198Q98 178 88 162z', '#9c2a2b') + plein('M70 180H78L77 206H71z', '#9c2a2b') +
    derive(disque(50, 207, 9, '#f6efd9') + disque(64, 210, 10, '#ffffff') + disque(82, 210, 11, '#f6efd9') + disque(98, 208, 8, '#ffffff'), 'lent') +
    plein('M0 208Q100 200 195 205T390 204V250H0z', '#c9573f') + plein('M0 224Q110 212 220 220T390 216V250H0z', '#a8402f') + ovale(195, 224, 70, 11, '#8a3026') + ovale(195, 222.500, 64, 9, '#e08a5a') + ovale(195, 222.500, 50, 6.500, '#c9573f') + ovale(50, 238, 18, 4, '#8a3026') + ovale(332, 234, 22, 4.600, '#8a3026') + ovale(286, 244, 10, 2.400, '#8a3026'),

  // En orbite, au-dessus de la Terre
  vraie: () => boite_(0, 0, 390, 250, 0, '#070a20') + etoiles(80, 200) + halo(44, 40, 18, '#ffe9a8') + disque(44, 40, 18, '#fff6d8') +
    // la Terre, bien en dessous de lui : ici, il flotte
    `<g transform="translate(0 34)">${disque(195, 596, 428, '#4f9dff', .14) + disque(195, 596, 420, '#6fb4ff', .25) + disque(195, 596, 412, '#2f74d8') +
    plein('M20 224Q46 204 86 204Q112 200 120 212Q104 220 98 232Q82 250 60 250H0Q8 234 20 224zM232 192Q262 190 288 202Q318 206 330 222Q312 232 296 230Q280 246 262 238Q262 222 244 216Q226 206 232 192zM362 232Q380 234 390 244V250H352z', '#4fb07f') + plein('M262 238Q280 246 296 230Q302 242 290 250H266z', '#3c9468') +
    trait('M118 200Q150 192 186 198M140 210Q160 206 178 210M300 212Q330 212 352 222M196 232Q226 226 250 232M44 236Q74 228 96 236', '#ffffff', 5, 'opacity=".7"')}</g>` +
    // Son vaisseau, et le câble qui le retient toujours : attacher() le fait suivre
    `<g class="cable">${trait(cable(160, 176), '#8e96a8', 5.5) + trait(cable(160, 176), '#f6f4ee', 3)}</g>` + derive(`<g transform="translate(${AMARRE.join(' ')}) scale(1.9)">${VAISSEAU}</g>`, 'lent'),

  // Ville du futur, la nuit
  futuriste: () => boite_(0, 0, 390, 250, 0, '#150f3d') + ovale(195, 210, 300, 120, '#3a1f78', .6) + ovale(195, 215, 220, 70, '#7a2fa0', .4) + etoiles(44, 120) + halo(288, 66, 32, '#ff7ad0') + disque(288, 66, 32, '#ff9ade') + plein('M256.500 60H319.500V64H256zM257 72H319V77H258zM262 84H314V90H268z', '#150f3d', 'opacity=".35"') +
    plein('M0 130H26V112H44V146H62V98L74 86L86 98V160H104V206H0zM390 120H368V96H346V140H328V118H306V152H284V206H390z', '#2b2268') + plein('M14 156H40V206H14zM92 138H122V206H92zM262 146H290V206H262zM338 158H372V206H338z', '#3d3390') +
    [[20, 164], [30, 172], [20, 184], [98, 146], [110, 158], [98, 170], [110, 182], [268, 154], [279, 166], [268, 178], [345, 166], [360, 166], [345, 184], [360, 176]].map(([x, y], i) => boite_(x, y, 6, 4, 1, i % 3 ? '#4fe3e0' : '#ff9ade')).join('') + trait('M74 86V72M356 96V84', '#4fe3e0', 2) + disque(74, 70, 2.5, '#ff9ade') + disque(356, 82, 2.5, '#ff9ade') +
    derive(plein('M40 54Q46 46 60 46Q74 46 80 55Q84 61 74 61H42Q34 60 40 54z', '#eef1fb') + plein('M52 49Q60 46 70 52H50z', '#4fe3e0') + trait('M28 57H14M26 61H6', '#4fe3e0', 2, 'opacity=".6"')) +
    plein('M0 204H390V250H0z', '#1b1550') + trait('M0 205H390', '#4fe3e0', 2.5) + trait('M0 216H390M0 231H390M195 205V250M130 205L84 250M260 205L306 250M66 205L-20 250M324 205L410 250', '#4fe3e0', 1, 'opacity=".4"')
};
// Le décor recadré pour remplir un dessin de l × h, le bas toujours visible ; fixe : une vignette, où rien ne défilera
const decorDe = (combinaison, l, h, fixe) => `<svg class="decor" width="${l}" height="${h}" viewBox="0 0 390 250" preserveAspectRatio="xMidYMax slice">${DECORS[combinaison](fixe)}${auSol(combinaison) ? '<ellipse class="ombre-sol" cx="195" cy="221" rx="44" ry="6" fill="#0b0e27" opacity=".38"/>' : ''}</svg>`;
// Tous ont un sol sous les pieds, sauf l'astronaute en sortie dans l'espace
function auSol(combinaison) { return combinaison !== 'vraie'; }
// L'abonaute dans son décor : « Mon abonaute » et l'onglet Espace
const sceneAbonaute = premier => svg(390, 250, decorDe(combinaisonDe(), 390, 250) + abonaute(`translate(100 ${auSol(combinaisonDe()) ? 54 : 36}) scale(1.9)`, SALUE, { premier, humeur: humeur(), sol: auSol(combinaisonDe()) }), '', '');
// Quoi qu'il fasse (geste, vol, doigt qui le déplace), son ombre reste sous ses pieds, et le câble rejoint son sac à dos
function attacher(perso) {
  const dessin = perso.ownerSVGElement, lien = dessin.querySelector('.cable'), ombre = dessin.querySelector('.ombre-sol'), corps = perso.querySelector('[data-p=corps]');
  if (!lien && !ombre) return;
  const attache = svg(1, 1, '<circle cx="31" cy="66" r="1" opacity="0" pointer-events="none"/>', '').firstChild, pieds = ['G', 'D'].map(c => perso.querySelector(`[data-p=pied${c}]`));
  if (lien) corps.append(attache);
  let avant = '';
  const suivreCable = (cadre, k) => {
    const p = attache.getBoundingClientRect(), d = cable((p.left + p.width / 2 - cadre.left) * k, (p.top + p.height / 2 - cadre.top) * k);
    if (d !== avant) for (const e of lien.children) e.setAttribute('d', d);
    avant = d;
  };
  // Plus il est haut, plus l'ombre est petite et pâle
  const suivreOmbre = (cadre, k) => {
    const [a, b] = pieds.map(p => p.getBoundingClientRect()), haut = Math.max(0, 218 - (Math.max(a.bottom, b.bottom) - cadre.top) * k), pres = Math.max(0, 1 - haut / 130);
    const x = ((Math.min(a.left, b.left) + Math.max(a.right, b.right)) / 2 - cadre.left) * k, large = (Math.max(a.right, b.right) - Math.min(a.left, b.left)) * k / 2 + 9;
    const d = [x.toFixed(1), (large * (.4 + .6 * pres)).toFixed(1), (.38 * pres * (perso.geste === 'teleporte' ? getComputedStyle(corps).opacity : 1)).toFixed(2)];
    if (d.join() !== avant) ['cx', 'rx', 'opacity'].forEach((n, i) => ombre.setAttribute(n, d[i]));
    avant = d.join();
  };
  const suivre = () => {
    if (!perso.isConnected) return;
    const cadre = dessin.getBoundingClientRect(), vu = !document.hidden && cadre.width && cadre.bottom > 0 && cadre.top < innerHeight;
    if (vu) (lien ? suivreCable : suivreOmbre)(cadre, 390 / cadre.width);
    if (vu && !leger) requestAnimationFrame(suivre); else setTimeout(suivre, vu ? 50 : 400);
  };
  suivre();
}
