// Un décor derrière l'abonaute pour chaque combinaison, dans un cadre de 390 × 250. Il a les pieds vers y = 217.
// Dessins immobiles, sauf ce qui porte la classe « derive ». Sur un appareil lent, moins d'étoiles et rien ne bouge.

const disque = (x, y, r, c, o = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"${o < 1 ? ` opacity="${o}"` : ''}/>`;
const ovale = (x, y, l, h, c, o = 1) => `<ellipse cx="${x}" cy="${y}" rx="${l}" ry="${h}" fill="${c}"${o < 1 ? ` opacity="${o}"` : ''}/>`;
const derive = (dedans, autre = '') => `<g class="derive${autre && ' ' + autre}">${dedans}</g>`;
const etoiles = (n, h = 250) => poussiere(leger ? n / 2 | 0 : n, 390, h);
const halo = (x, y, r, c) => disque(x, y, r * 1.7, c, .1) + disque(x, y, r * 1.35, c, .14);

const DECORS = {
  // Base lunaire, avec la Terre au loin
  '': () => boite_(0, 0, 390, 250, 0, '#131a4c') + ovale(195, 210, 300, 130, '#26348a', .45) + ovale(195, 235, 250, 90, '#3a4bb0', .4) + etoiles(60, 180) +
    derive(halo(318, 62, 27, '#7fb4ff') + disque(318, 62, 27, '#3f86e8') + plein('M298 48Q306 38 317 42Q322 50 313 56Q304 60 300 68Q293 60 298 48zM324 62Q334 56 342 62Q341 76 330 84Q322 76 324 62z', '#5fcf8f') + plein('M322 35.300A27 27 0 0 1 318 89Q340 66 322 35.300z', '#1f4fa8', 'opacity=".45"') + trait('M299 72Q312 68 322 73M320 48Q330 45 337 49', '#ffffff', 3, 'opacity=".75"')) +
    plein('M0 196Q40 176 84 190T170 188T262 192T330 180T390 190V250H0z', '#5664b8') + plein('M0 210Q90 196 195 204T390 202V250H0z', '#8f9ce0') +
    ovale(60, 228, 24, 6, '#7482cc') + ovale(60, 229.5, 19, 4, '#5f6cba') + ovale(316, 232, 32, 7, '#7482cc') + ovale(316, 234, 26, 4.6, '#5f6cba') + ovale(130, 240, 12, 3, '#7482cc') + ovale(262, 214, 9, 2.4, '#7482cc') +
    plein('M32 200A26 26 0 0 1 84 200z', '#dfe4fb') + plein('M62 174.500A26 26 0 0 1 84 200H70Q72 184 62 174.500z', '#a9b5f7') + boite_(51, 186, 14, 14, 5, '#ff7a59') + boite_(54, 189, 8, 11, 3, '#3a1d3f') + trait('M58 174V160M58 160L66 155', '#dfe4fb', 2) + disque(58, 159, 2.5, '#ffd25e') + boite_(84, 192, 22, 8, 3, '#c3cbf3'),

  // Planète inconnue au crépuscule : deux lunes, une géante à anneaux, des falaises
  explorateur: () => boite_(0, 0, 390, 250, 0, '#2b1c58') + ovale(195, 250, 330, 170, '#5b2f7a', .55) + ovale(195, 255, 280, 110, '#a8487f', .5) + ovale(195, 255, 230, 62, '#ff8f6b', .5) + etoiles(46, 150) +
    derive(halo(78, 62, 27, '#ffc27a') + disque(78, 62, 27, '#f0a050') + plein('M52.500 53Q78 60 103.500 53L105 62Q78 70 51 62z', '#ffc98a', 'opacity=".8"') + plein('M56 77Q78 84 100 77Q92 89 78 89Q64 89 56 77z', '#c8743a') + '<path d="M52 52Q28 76 40 82Q62 88 104 60Q124 42 112 40Q108 39 100 44" fill="none" stroke="#ffe0b0" stroke-width="4.500" stroke-linecap="round"/>') +
    derive(disque(318, 48, 13, '#e6d9ff') + disque(314, 44, 3, '#c4b0ee') + disque(322, 53, 2.2, '#c4b0ee'), 'lent') + disque(352, 86, 6, '#ffb3c8') +
    plein('M0 190L22 150H58L70 172H92L110 214V250H0zM390 184L372 140H336L324 168H300L277 214V250H390z', '#6a3580') + plein('M22 150H58L54 158H26zM372 140H336L340 148H368zM324 168H300L304 175H322z', '#a8487f') + plein('M0 208Q100 194 195 206T390 204V250H0z', '#4a2a78') + plein('M0 222Q120 210 220 220T390 216V250H0z', '#3c2168') +
    trait('M36 214V196M36 205Q26 205 26 197M36 201Q46 201 46 192', '#4fae86', 4.5) + trait('M356 214V200M356 208Q365 208 365 201', '#4fae86', 4) + plein('M330 216L334 203L339 216zM338 216L342 207L346 216z', '#7ff0ea'),

  // À bord du vaisseau : un grand hublot, des écrans
  tete: () => boite_(0, 0, 390, 250, 0, '#39468f') + boite_(0, 0, 390, 26, 0, '#2c3777') + trait('M92 26V206M298 26V206', '#2c3777', 3) + [40, 346].map(x => boite_(x - 24, 9, 48, 7, 3.5, '#ffe9a8')).join('') +
    disque(195, 112, 92, '#c3cbf3') + disque(195, 112, 84, '#6677e8') + disque(195, 112, 78, '#12153f') + `<svg x="117" y="34" width="156" height="156" viewBox="0 0 156 156">${poussiere(leger ? 14 : 30, 156, 156, [])}</svg>` + derive(disque(243, 74, 15, '#ff8fc8') + plein('M229 70Q243 76 257.500 70L258 76Q243 82 228.500 76z', '#ffc4e0') + ovale(243, 75, 25, 5, 'none') + '<ellipse cx="243" cy="75" rx="25" ry="5" fill="none" stroke="#ffe0f0" stroke-width="2" transform="rotate(-14 243 75)"/>', 'lent') +
    [0, 45, 90, 135, 180, 225, 270, 315].map(a => disque(Math.round(195 + 88 * Math.cos(a * Math.PI / 180)), Math.round(112 + 88 * Math.sin(a * Math.PI / 180)), 2.4, '#8f9ad6')).join('') +
    boite_(14, 60, 62, 44, 7, '#2c3777') + boite_(19, 65, 52, 34, 4, '#123a4a') + trait('M24 84h8l4-9 6 16 5-10h18', '#7ff0ea', 2) + boite_(314, 56, 62, 54, 7, '#2c3777') + [0, 1, 2].map(i => [0, 1, 2].map(k => disque(328 + k * 17, 68 + i * 15, 4, ['#ffd25e', '#7ff0ea', '#ff7a59', '#8f9df5'][(i * 2 + k) % 4])).join('')).join('') +
    boite_(20, 122, 50, 62, 6, '#4a58a8') + trait('M28 138h34M28 150h34M28 162h22', '#39468f', 4) + boite_(322, 128, 46, 58, 6, '#ff7a59') + boite_(328, 134, 34, 46, 4, '#e0603f') + trait('M345 146v22M334 157h22', '#ffffff', 5) +
    plein('M0 204H390V250H0z', '#2a3470') + plein('M0 204H390V210H0z', '#6677e8') + trait('M110 210L70 250M195 210V250M280 210L320 250', '#39468f', 2.5),

  // Affiche de science-fiction d'autrefois : rayons, fusée, soucoupe
  retro: () => boite_(0, 0, 390, 250, 0, '#17545c') + [...Array(12)].map((_, i) => { const a = i * Math.PI / 6, p = b => `${Math.round(195 + 320 * Math.cos(b))} ${Math.round(150 + 320 * Math.sin(b))}`; return plein(`M195 150L${p(a)}L${p(a + Math.PI / 12)}z`, '#1f6b70'); }).join('') + disque(195, 138, 84, '#f2b84b') + disque(195, 138, 70, '#f6cb74') +
    [[40, 40, 7], [112, 26, 5], [352, 108, 6], [286, 30, 5], [24, 130, 5]].map(([x, y, r]) => brille(x, y, r * 1.6, '#f6efd9')).join('') +
    derive('<g transform="translate(66 92) rotate(28)">' + plein('M0 -44Q17 -22 13 14H-13Q-17 -22 0 -44z', '#f6efd9') + plein('M0 -44Q8 -33 11 -20H-11Q-8 -33 0 -44z', '#d8433f') + plein('M-13 -4L-25 20L-12 15zM13 -4L25 20L12 15z', '#d8433f') + disque(0, -7, 6, '#17545c') + disque(0, -7, 4, '#a8d8ee') + plein('M-8 15H8L5 24Q0 38 -5 24z', '#f2b84b') + '</g>') +
    derive(ovale(326, 66, 32, 9, '#c9d1de') + plein('M308 62Q310 44 326 44Q342 44 344 62Q326 68 308 62z', '#a8d8ee') + ovale(326, 69, 32, 7, '#8e9ab0') + [304, 318, 334, 348].map(x => disque(x, 69, 2.5, '#f2b84b')).join(''), 'lent') +
    plein('M0 212Q96 188 195 206T390 198V250H0z', '#d8433f') + plein('M0 226Q110 206 220 220T390 214V250H0z', '#9c2a2b') + ovale(70, 222, 18, 4.5, '#9c2a2b') + ovale(322, 216, 15, 3.8, '#9c2a2b'),

  // En orbite, au-dessus de la Terre
  vraie: () => boite_(0, 0, 390, 250, 0, '#070a20') + etoiles(80, 200) + halo(44, 40, 18, '#ffe9a8') + disque(44, 40, 18, '#fff6d8') +
    derive('<g transform="translate(128 36) rotate(-16)">' + boite_(-34, -9, 24, 18, 1, '#3f6fd1') + boite_(10, -9, 24, 18, 1, '#3f6fd1') + trait('M-34 0H34M-22 -9V9M22 -9V9', '#9dbcf5', 1) + boite_(-8, -5, 16, 10, 3, '#eef1fb') + boite_(-3, -13, 6, 26, 2, '#c3cbf3') + '</g>', 'lent') +
    disque(195, 596, 428, '#4f9dff', .14) + disque(195, 596, 420, '#6fb4ff', .25) + disque(195, 596, 412, '#2f74d8') +
    plein('M20 224Q46 204 86 204Q112 200 120 212Q104 220 98 232Q82 250 60 250H0Q8 234 20 224zM232 192Q262 190 288 202Q318 206 330 222Q312 232 296 230Q280 246 262 238Q262 222 244 216Q226 206 232 192zM362 232Q380 234 390 244V250H352z', '#4fb07f') + plein('M262 238Q280 246 296 230Q302 242 290 250H266z', '#3c9468') +
    trait('M118 200Q150 192 186 198M140 210Q160 206 178 210M300 212Q330 212 352 222M196 232Q226 226 250 232M44 236Q74 228 96 236', '#ffffff', 5, 'opacity=".7"'),

  // Ville du futur, la nuit
  futuriste: () => boite_(0, 0, 390, 250, 0, '#150f3d') + ovale(195, 210, 300, 120, '#3a1f78', .6) + ovale(195, 215, 220, 70, '#7a2fa0', .4) + etoiles(44, 120) + halo(288, 66, 32, '#ff7ad0') + disque(288, 66, 32, '#ff9ade') + plein('M256.500 60H319.500V64H256zM257 72H319V77H258zM262 84H314V90H268z', '#150f3d', 'opacity=".35"') +
    plein('M0 130H26V112H44V146H62V98L74 86L86 98V160H104V206H0zM390 120H368V96H346V140H328V118H306V152H284V206H390z', '#2b2268') + plein('M14 156H40V206H14zM92 138H122V206H92zM262 146H290V206H262zM338 158H372V206H338z', '#3d3390') +
    [[20, 164], [30, 172], [20, 184], [98, 146], [110, 158], [98, 170], [110, 182], [268, 154], [279, 166], [268, 178], [345, 166], [360, 166], [345, 184], [360, 176]].map(([x, y], i) => boite_(x, y, 6, 4, 1, i % 3 ? '#4fe3e0' : '#ff9ade')).join('') + trait('M74 86V72M356 96V84', '#4fe3e0', 2) + disque(74, 70, 2.5, '#ff9ade') + disque(356, 82, 2.5, '#ff9ade') +
    derive(plein('M40 54Q46 46 60 46Q74 46 80 55Q84 61 74 61H42Q34 60 40 54z', '#eef1fb') + plein('M52 49Q60 46 70 52H50z', '#4fe3e0') + trait('M28 57H14M26 61H6', '#4fe3e0', 2, 'opacity=".6"')) +
    plein('M0 204H390V250H0z', '#1b1550') + trait('M0 205H390', '#4fe3e0', 2.5) + trait('M0 216H390M0 231H390M195 205V250M130 205L84 250M260 205L306 250M66 205L-20 250M324 205L410 250', '#4fe3e0', 1, 'opacity=".4"')
};
// Le décor recadré pour remplir un dessin de l × h, le bas toujours visible
const decorDe = (combinaison, l, h) => `<svg class="decor" width="${l}" height="${h}" viewBox="0 0 390 250" preserveAspectRatio="xMidYMax slice">${DECORS[combinaison]()}</svg>`;
