// Évènements de l'année : un décor dans le ciel, une tenue, et cinq objets cachés, un par onglet.
// Un nouvel évènement s'ajoute dans EVENEMENTS, MOTIFS, TENUE_DESSINS (ici) et les dictionnaires (langues/).

const formeCoeur = (x, y, e, c) => `<path transform="translate(${x} ${y}) scale(${e})" d="M0 8C-14-1-8-10-3-8Q-1-7 0-4Q1-7 3-8C8-10 14-1 0 8z" fill="${c}"/>`;
Object.assign(TENUE_DESSINS, {
  noel: { tete: '<path d="M33 25Q35 3 55 3Q71 5 75 22Q67 15 67 25z" fill="#e5484d"/><path d="M58 9Q66 11 70 18" fill="none" stroke="#b93238" stroke-width="1.800" stroke-linecap="round"/><rect x="30" y="21.500" width="40" height="7.500" rx="3.700" fill="#ffffff" stroke="#c9d2ff" stroke-width="1"/><circle cx="75" cy="23" r="4.800" fill="#ffffff" stroke="#c9d2ff" stroke-width="1"/>' },
  nouvelan: { tete: '<path d="M50-7L37 21Q50 14.500 63 21z" fill="#8b5cf6"/><path d="M45.500 3L56.500 7M41 13L60.500 14.500" stroke="#ffd25e" stroke-width="2.600"/><circle cx="50" cy="-7" r="4.200" fill="#ff8fc8"/><circle cx="43.500" cy="17" r="1.500" fill="#6fe3e1"/><circle cx="56.500" cy="17.500" r="1.500" fill="#6fe3e1"/>' },
  valentin: { tete: `<path d="M42 19Q38 10 34 6M58 19Q62 10 66 6" fill="none" stroke="#ff8fc8" stroke-width="2.200" stroke-linecap="round"/>${formeCoeur(33, 3, .62, '#ff4f7b')}${formeCoeur(67, 3, .62, '#ff4f7b')}` },
  avril: { tete: '<path d="M31 11Q43-3 60 8L70 1Q67 10 71 18L60 13Q43 23 31 11z" fill="#3fb6e8"/><path d="M45 5Q49 11 45 17" fill="none" stroke="#1f86b5" stroke-width="1.600" stroke-linecap="round"/><circle cx="38.500" cy="9.500" r="1.700" fill="#101433"/>' },
  paques: { tete: '<g stroke="#c9d2ff" stroke-width="1" fill="#ffffff"><ellipse cx="41" cy="7" rx="5.500" ry="14" transform="rotate(-10 41 7)"/><path d="M54 19Q51-6 60-6Q66-5 65 4L74 9Q69 14 63 10Q63 15 62 20z"/></g><ellipse cx="41" cy="7.500" rx="2.600" ry="9.500" transform="rotate(-10 41 7.500)" fill="#ffb3cf"/><path d="M57.500 15Q55-1 60-2Q62 0 61 14z" fill="#ffb3cf"/>' },
  juillet: { cou: '<g fill="none" stroke-width="3.600"><path d="M36 53L61 74" stroke="#2f5fd0"/><path d="M38.300 50.300L63.300 71.300" stroke="#ffffff"/><path d="M40.600 47.600L65.300 68.300" stroke="#e5484d"/></g>', tete: '<path d="M33 22Q35 6 54 8Q71 9 68 23Q50 14 33 22z" fill="#2f5fd0"/><path d="M52 8.500L53.500 4" stroke="#2f5fd0" stroke-width="2.500" stroke-linecap="round"/><circle cx="61" cy="15.500" r="4" fill="#e5484d"/><circle cx="61" cy="15.500" r="2.600" fill="#ffffff"/><circle cx="61" cy="15.500" r="1.300" fill="#2f5fd0"/>' },
  perseides: { tete: `<path d="M57-9Q51 6 34 21Q50 13 66 21Q58 9 57-9z" fill="#4a3fc4"/><path d="M29 22Q50 11 71 22Q50 18.500 29 22z" fill="#6f63f0"/><g fill="#ffd25e">${etoile(51, 9, 4.500, '')}</g><circle cx="45" cy="15.500" r="1.100" fill="#ffffff"/><circle cx="58" cy="14.500" r="1.100" fill="#ffffff"/>` },
  halloween: { dos: '<path d="M38 50Q22 72 24 95Q33 87 41 92Q50 86 59 92Q67 87 76 95Q78 72 62 50z" fill="#7a3fc4"/>', cou: '<path d="M38 53L31 46L46 49.500zM62 53L69 46L54 49.500z" fill="#7a3fc4"/>', tete: '<path d="M49 7Q48 1 53-2" stroke="#3f9e4d" stroke-width="3.500" stroke-linecap="round" fill="none"/><path d="M32 24Q31 5 50 6Q69 5 68 24Q50 14 32 24z" fill="#ff8a2b"/><path d="M42 19Q40 11 45 7M58 19Q60 11 55 7M50 17.500V7" stroke="#d9650f" stroke-width="1.500" fill="none"/>' }
});

// Petits dessins centrés sur 0, environ 20 de large
const TEINTES = ['#ff6b81', '#ffd25e', '#5fd39a', '#6fb7ff', '#c49bff'];
const MOTIFS = {
  noel: i => { const [c, r] = [['#e5484d', '#ffd25e'], ['#2f9e6b', '#ffffff'], ['#3f7bff', '#ffd25e']][i % 3]; return `<rect x="-8" y="-3" width="16" height="12" rx="1.500" fill="${c}"/><rect x="-9.500" y="-6" width="19" height="5" rx="1.500" fill="${c}"/><path d="M0-6V9M-9-1H9" stroke="${r}" stroke-width="2.400"/><path d="M0-6Q-7-13-6-7Q-4-5 0-6Q7-13 6-7Q4-5 0-6" fill="none" stroke="${r}" stroke-width="2"/>`; },
  nouvelan: i => `<path d="M0 6Q3 10-1 14" fill="none" stroke="#c9d2ff" stroke-width="1.200"/><ellipse cy="-2" rx="7.500" ry="9" fill="${TEINTES[i % 5]}"/><path d="M-2 7.500L0 5.500L2 7.500z" fill="${TEINTES[i % 5]}"/><path d="M-4-5Q-3-8 0-8.500" fill="none" stroke="#ffffff" stroke-width="1.600" stroke-linecap="round" opacity=".7"/>`,
  valentin: i => formeCoeur(0, 0, 1.05, ['#ff4f7b', '#ff8fb0', '#ff6b81'][i % 3]) + '<path d="M-6-3Q-6-6-3.500-6" fill="none" stroke="#ffffff" stroke-width="1.500" stroke-linecap="round" opacity=".7"/>',
  avril: i => `<path d="M-10 0Q-2-9 5-1L10-6Q8 0 10 6L5 1Q-2 9-10 0z" fill="${['#3fb6e8', '#ff9f45', '#5fd39a'][i % 3]}"/><circle cx="-5.500" cy="-1" r="1.200" fill="#101433"/><path d="M-1.500-3.500Q.5 0-1.500 3.500" fill="none" stroke="#ffffff" stroke-width="1.200" stroke-linecap="round" opacity=".7"/>`,
  paques: i => { const c = ['#ff9fc0', '#8fd6ff', '#ffe08a', '#b9a5ff', '#9be8b4'][i % 5]; return `<path d="M0-10C5-10 8-2 8 2A8 8 0 0 1-8 2C-8-2-5-10 0-10z" fill="${c}"/><path d="M-7.600-.5L-4-3L-1.300-.5L1.300-3L4-.5L7.600-3" fill="none" stroke="#ffffff" stroke-width="1.700" stroke-linejoin="round"/><g fill="#ffffff"><circle cx="-4" cy="4.500" r="1.200"/><circle cy="5.500" r="1.200"/><circle cx="4" cy="4.500" r="1.200"/></g>`; },
  juillet: () => '<path d="M-3 5L-5 13L-1 10.500zM3 5L5 13L1 10.500z" fill="#2f5fd0"/><circle r="8.500" fill="#e5484d"/><circle r="6" fill="#ffffff"/><circle r="3.200" fill="#2f5fd0"/>',
  perseides: i => `<path d="M2-2L13-11" stroke="${TEINTES[i % 5]}" stroke-width="3" stroke-linecap="round" opacity=".45"/><g fill="${TEINTES[(i + 1) % 5]}">${etoile(-1, 1, 9.500, '')}</g>`,
  halloween: () => '<path d="M0-6Q0-10 3-11" stroke="#3f9e4d" stroke-width="2.600" stroke-linecap="round" fill="none"/><ellipse cx="-5" cy="1" rx="5" ry="7" fill="#f07a1a"/><ellipse cx="5" cy="1" rx="5" ry="7" fill="#f07a1a"/><ellipse cy="1" rx="5" ry="7.500" fill="#ff8a2b"/><path d="M-5-1L-3-4L-1.300-1zM5-1L3-4L1.300-1zM-5 3L-2.500 4.200L0 3L2.500 4.200L5 3Q3 7 0 7Q-3 7-5 3z" fill="#3b1a05"/>'
};

// Dimanche de Pâques (calcul de Meeus)
function paquesDe(an) {
  const a = an % 19, b = Math.floor(an / 100), c = an % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - c % 4) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
  return new Date(an, Math.floor(n / 31) - 1, n % 31 + 1);
}
// [clé, nom, premier et dernier jour, objets à trouver, sa tenue, ce que dit l'abonaute]
const EVENEMENTS = [
  ['nouvelan', 'Nouvel An', an => [new Date(an - 1, 11, 27), new Date(an, 0, 6)], 'Un ballon est caché dans chaque onglet.', 'Chapeau de fête', 'Bonne année !'],
  ['valentin', 'Saint-Valentin', an => [new Date(an, 1, 8), new Date(an, 1, 15)], 'Un cœur est caché dans chaque onglet.', 'Antennes à cœurs', "C'est la Saint-Valentin !"],
  ['avril', "Poisson d'avril", an => [new Date(an, 3, 1), new Date(an, 3, 1)], 'Un poisson est caché dans chaque onglet.', 'Chapeau poisson', "Poisson d'avril !"],
  ['paques', 'Pâques', an => [jour(paquesDe(an), -8), jour(paquesDe(an), 1)], 'Un œuf est caché dans chaque onglet.', 'Oreilles de lapin', 'Joyeuses Pâques !'],
  ['juillet', '14 Juillet', an => [new Date(an, 6, 12), new Date(an, 6, 15)], 'Une cocarde est cachée dans chaque onglet.', 'Écharpe tricolore', 'Vive le 14 Juillet !'],
  ['perseides', 'Nuits des étoiles', an => [new Date(an, 7, 8), new Date(an, 7, 15)], 'Une étoile est cachée dans chaque onglet.', 'Chapeau de magicien', 'Regarde le ciel, il pleut des étoiles !'],
  ['halloween', 'Halloween', an => [new Date(an, 9, 20), new Date(an, 10, 2)], 'Une citrouille est cachée dans chaque onglet.', 'Costume citrouille', 'Bouh ! Joyeux Halloween !'],
  ['noel', 'Noël', an => [new Date(an, 11, 1), new Date(an, 11, 26)], 'Un cadeau est caché dans chaque onglet.', 'Bonnet de Noël', 'Joyeux Noël !']
].map(([cle, nom, quand, chasse, tenue, salut]) => ({ cle, nom, quand, chasse, tenue, salut }));
const CACHETTES = ['accueil', 'calendrier', 'analyse', 'espace', 'parametres'];

// Les évènements des années autour d'aujourd'hui, avec leurs dates
function agendaFetes() {
  const an = aujourdhui().getFullYear();
  return [an, an + 1].flatMap(a => EVENEMENTS.map(e => { const [du, au] = e.quand(a); return { ...e, du, au, id: `${e.cle}-${a}` }; })).sort((a, b) => a.du - b.du);
}
// Celui du jour, s'il y en a un ; le plus court passe devant quand deux tombent ensemble
function evenement() {
  if (!reglages.fetes) return null;
  const j = aujourdhui();
  return agendaFetes().filter(e => e.du <= j && j <= e.au).sort((a, b) => (a.au - a.du) - (b.au - b.du))[0] || null;
}
const trouves = e => reglages.chasses[e.id] || [];
const chasseFinie = cle => Object.keys(reglages.chasses).some(id => id.split('-')[0] === cle && reglages.chasses[id].length >= CACHETTES.length);
const dessinMotif = (cle, i = 0, taille = 40) => svg(taille, taille, `<g transform="translate(${taille / 2} ${taille / 2}) scale(${taille / 30})">${MOTIFS[cle](i)}</g>`, '', 'motif');

// --- Décor du ciel ------------------------------------------------------------
function decorer() {
  const e = evenement(), ciel = e && ['accueil', 'constellation'].includes(vue.nom) && $('ecran').querySelector('.un-ciel:not(.essai)');
  if (!ciel) return;
  ciel.classList.add('en-fete'); // le ciel descend un peu, pour que rien ne passe sur les noms
  // Une guirlande en haut, et de temps en temps quelque chose qui passe
  const n = 9, pas = 358 / n, creux = x => 5 + 9 * Math.abs(Math.sin(x / 358 * Math.PI * 3));
  let fil = 'M0 5';
  for (let x = 6; x <= 358; x += 6) fil += `L${x} ${chiffre(creux(x))}`;
  const objets = Array.from({ length: n }, (_, i) => { const x = pas * (i + .5), y = creux(x) + 9; return `<g transform="translate(${chiffre(x)} ${chiffre(y)}) scale(.72)"><g class="pendu" style="animation-delay:${-i * .37}s">${e.cle === 'noel' ? `<rect x="-3" y="-11" width="6" height="5" rx="1" fill="#8f9fe0"/><path class="ampoule" style="animation-delay:${-i * .5}s" d="M0 9C-8 3-5-7 0-7C5-7 8 3 0 9z" fill="${TEINTES[i % 5]}"/>` : MOTIFS[e.cle](i)}</g></g>`; }).join('');
  ciel.prepend(h('div', { class: 'fete', 'aria-hidden': 'true' }, svg(358, 40, `<path d="${fil}" fill="none" stroke="#6d7bd0" stroke-width="1.400"/>${objets}`, '', 'guirlande')));
  if (mouvementPossible()) passage(ciel.firstChild, e.cle);
}
const PASSANTS = {
  noel: '<g fill="none" stroke="#c98a4b" stroke-width="2.200" stroke-linecap="round"><path d="M14 18Q22 12 32 16L37 10M18 18L14 26M22 18L26 26M30 17L27 26M33 16L38 24M37 10L36 4M37 10L42 5"/></g><circle cx="41" cy="11" r="1.800" fill="#ff4f5e"/><path d="M14 17L-14 14" stroke="#ffd25e" stroke-width="1"/><path d="M-44 6Q-40 20-26 19H-14L-12 10H-22Q-30 11-34 3z" fill="#e5484d"/><path d="M-46 25H-14Q-8 25-9 20" fill="none" stroke="#ffd25e" stroke-width="2" stroke-linecap="round"/><path d="M-38 24V18M-20 24V19" stroke="#ffd25e" stroke-width="1.500"/><circle cx="-31" cy="4" r="7" fill="#3fbf84"/><circle cx="-21" cy="5" r="4" fill="#ffd9c2"/><path d="M-25 3Q-22-6-14-1L-17 3z" fill="#e5484d"/><circle cx="-14" cy="0" r="1.800" fill="#ffffff"/>',
  paques: '<ellipse cx="-2" cy="12" rx="13" ry="9" fill="#ffffff"/><circle cx="-15" cy="10" r="4" fill="#ffd3e2"/><circle cx="12" cy="4" r="7.500" fill="#ffffff"/><ellipse cx="8" cy="-8" rx="2.600" ry="8" transform="rotate(-14 8 -8)" fill="#ffffff"/><ellipse cx="14" cy="-8" rx="2.600" ry="8" transform="rotate(6 14 -8)" fill="#ffffff"/><circle cx="14.500" cy="3" r="1.200" fill="#101433"/><circle cx="19" cy="5.500" r="1.300" fill="#ff8fb0"/><path d="M-10 20H-2M5 20H11" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>',
  halloween: '<path class="aile" d="M0 2Q-6-8-13-4Q-16-10-26-8Q-20-2-21 5Q-14 1-9 6Q-5 3 0 8Q5 3 9 6Q14 1 21 5Q20-2 26-8Q16-10 13-4Q6-8 0 2z" fill="#a27bea"/><circle cy="0" r="5" fill="#a27bea"/><path d="M-4-3L-4.500-9L0-5L4.500-9L4-3z" fill="#a27bea"/><circle cx="-1.800" cy="-.5" r="1" fill="#ffd25e"/><circle cx="1.800" cy="-.5" r="1" fill="#ffd25e"/>',
  avril: `<g transform="scale(-1.6 1.6)">${MOTIFS.avril(0)}</g><g fill="none" stroke="#c9ecff" stroke-width="1.200"><circle cx="21" cy="-9" r="2"/><circle cx="26" cy="-16" r="3"/></g>`,
  valentin: formeCoeur(-9, 2, 1.1, '#ff8fb0') + formeCoeur(9, -4, 1.4, '#ff4f7b') + '<path d="M-9 12Q-6 18-9 24M9 8Q12 16 9 24" fill="none" stroke="#ffd3e2" stroke-width="1"/>'
};
// Traversées (traîneau, lapin, chauve-souris…), ou feux d'artifice ; les nuits d'août, plus d'étoiles filantes
function passage(zone, cle) {
  const attendre = premier => setTimeout(() => {
    if (!zone.isConnected || !reglages.fetes) return;
    if (!document.hidden && !calme() && !document.querySelector('.passage')) sansRisque(() => {
      const large = zone.clientWidth, haut = zone.clientHeight;
      if (cle === 'nouvelan' || cle === 'juillet') for (let i = 0; i < (leger ? 1 : 3); i++) setTimeout(() => zone.isConnected && fusee(zone, large * (.15 + Math.random() * .7), haut * (.2 + Math.random() * .4), cle), i * 650);
      else if (cle === 'perseides') { const f = $('ecran').querySelector('.filantes'); if (f) filer(f); }
      else {
        const e = h('div', { class: 'passant' }, svg(100, 60, `<g transform="translate(50 28)">${PASSANTS[cle]}</g>`, '', '')), sol = cle === 'paques', y = sol ? haut - 74 : haut * (.16 + Math.random() * .4), pas = [], N = 28;
        zone.append(e);
        for (let i = 0; i <= N; i++) pas.push({ transform: `translate(${-110 + (large + 120) * i / N}px, ${y - (sol ? Math.abs(Math.sin(i / N * Math.PI * 7)) * 26 : Math.sin(i / N * Math.PI * 3) * 14)}px)` });
        e.animate(pas, { duration: cle === 'avril' ? 9000 : 7000, easing: 'linear', fill: 'both' }).onfinish = () => e.remove();
      }
    });
    attendre();
  }, premier ? 2500 : (cle === 'perseides' ? 9000 : 16000) + Math.random() * 14000);
  attendre(true);
}
function fusee(zone, x, y, cle) {
  const couleurs = cle === 'juillet' ? ['#6fa0ff', '#ffffff', '#ff6b6b'] : TEINTES, teinte = couleurs[Math.floor(Math.random() * couleurs.length)], n = leger ? 8 : 14;
  for (let i = 0; i < n; i++) {
    const a = i / n * 2 * Math.PI, d = 34 + (i % 2) * 16, p = h('i', { class: 'etincelle', style: `background:${i % 3 ? teinte : '#ffffff'}` });
    zone.append(p);
    p.animate([{ transform: `translate(${x}px,${zone.clientHeight}px) scale(.6)`, opacity: i ? 0 : 1 }, { transform: `translate(${x}px,${y}px) scale(.6)`, opacity: 1, offset: .32, easing: 'cubic-bezier(.1,.7,.4,1)' },
      { transform: `translate(${x + Math.cos(a) * d}px,${y + Math.sin(a) * d}px) scale(1)`, opacity: 1, offset: .65 }, { transform: `translate(${x + Math.cos(a) * d * 1.1}px,${y + Math.sin(a) * d + 22}px) scale(.2)`, opacity: 0 }], { duration: 1900, fill: 'both' }).onfinish = () => p.remove();
  }
}

// --- Chasse aux objets ----------------------------------------------------------
// Posé sur le bord d'un bloc de l'onglet : [bloc, place en %]
const PLANQUES = { accueil: ['.choix', 84], calendrier: ['.separateur, h2, .vide', 80], analyse: ['.outils', 82], espace: ['.partages', 78], parametres: ['.rubrique:nth-of-type(2)', 83] };
function cacher() {
  const e = evenement(), planque = PLANQUES[vue.nom];
  if (!e || !planque || trouves(e).includes(vue.nom)) return;
  const bloc = $('ecran').querySelector(planque[0]) || $('ecran').lastElementChild, i = CACHETTES.indexOf(vue.nom);
  const objet = h('button', { class: 'objet-cache', 'aria-label': 'Objet caché', style: `left:${planque[1]}%`, onclick: () => attraper(e, vue.nom, objet) }, dessinMotif(e.cle, i, 40));
  bloc.before(h('div', { class: 'planque' }, objet));
}
function attraper(e, ici, objet) {
  if (trouves(e).includes(ici)) return;
  const L = [...trouves(e), ici];
  reglages.chasses = { ...reglages.chasses, [e.id]: L };
  enregistrerReglages();
  objet.disabled = true;
  const finir = () => objet.parentNode && objet.parentNode.remove();
  if (mouvementPossible()) {
    objet.firstChild.animate([{ transform: 'none' }, { transform: 'translateY(-26px) scale(1.5) rotate(12deg)', offset: .45 }, { transform: 'translateY(-34px) scale(0) rotate(200deg)' }], { duration: 750, easing: 'ease-out', fill: 'both' }).onfinish = finir;
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * 2 * Math.PI, p = h('i', { class: 'etincelle', style: `background:${TEINTES[i % 5]}` });
      objet.append(p);
      p.animate([{ transform: 'translate(20px,14px) scale(1)', opacity: 1 }, { transform: `translate(${20 + Math.cos(a) * 44}px,${Math.sin(a) * 44}px) scale(.3)`, opacity: 0 }], { duration: 700, delay: 180, easing: 'ease-out', fill: 'both' });
    }
  } else finir();
  const fini = L.length >= CACHETTES.length;
  vibrer(fini ? 'victoire' : 'trouve');
  bulle(fini ? `Tout trouvé ! Tenue gagnée : ${e.tenue}` : `${L.length} sur ${CACHETTES.length} trouvés`, fini ? 'trophy' : 'gift');
  setTimeout(() => { if (!fenetre && CACHETTES.includes(vue.nom)) { if (vue.nom === 'espace') afficher(); else marquerOnglet(); } }, 900);
}
// Petit point sur l'onglet Espace tant que la chasse n'est pas finie
function marquerOnglet() {
  const e = evenement(), b = $('onglets').children[3];
  if (b) b.classList.toggle('a-voir', !!e && trouves(e).length < CACHETTES.length);
}
