// Plongée dans une étoile, et décor de sa fiche : la constellation vue de près, avec des orbites ou un soleil.

const estPrincipale = abo => { const m = morceaux()[0]; return !!m && m.abos[0] === abo; }; // la prochaine à être prélevée

// --- Décor de la fiche -----------------------------------------------------

const CENTRE = [195, 149]; // place de l'étoile dans ce dessin, qui commence tout en haut de l'écran
function cielProche(abo) {
  const m = morceaux().find(m => m.abos.includes(abo));
  if (!m) return null; // étoile éteinte
  const i = m.abos.indexOf(abo), f = figure(m.n, 390, 280, 44, 30), [x0, y0] = f.points[i];
  const voisine = Math.min(...f.points.filter((_, j) => j !== i).map(([x, y]) => Math.hypot(x - x0, y - y0)));
  const k = m.n > 1 ? Math.min(4.5, Math.max(2.2, 128 / voisine)) : 2.5; // la plus proche tombe juste après les orbites
  const P = f.points.map(([x, y]) => [CENTRE[0] + (x - x0) * k, CENTRE[1] + (y - y0) * k]);
  const s = poussiere(110, 390, 760) + f.traits.map(t => `<path class="trait" stroke-width="3" d="M${t.map(i => P[i].map(chiffre).join(' ')).join('L')}"/>`).join('')
    + P.map(([x, y], j) => {
      if (j === i) return '';
      if (!j && !m.k) return etoile(x, y, 30);
      const r = Math.min(10, 3 + Math.sqrt(Math.max(0, parMois(m.abos[j]))) * .8) * 1.5;
      return cercle(x, y, r + 6, `fill="${vive(m.abos[j])}" opacity=".35"`) + cercle(x, y, r, 'class="etoile"');
    }).join('');
  return { dessin: h('div', { class: 'ciel-proche' }, svg(390, 760, s)), echelle: k * f.e };
}

// Deux orbites ; la moitié arrière passe sous l'étoile, la moitié avant dessus
function orbites(couleur, devant) {
  const une = (rx, ry, angle, duree, r, c) => {
    const fixe = leger || mouvementsReduits.matches;
    const planete = fixe ? (devant ? cercle(rx * .6, ry * .8, r, `fill="${c}"`) : '') : `<g class="planete"><circle r="${devant ? r : r * .8}" fill="${c}"><animateMotion dur="${duree}s" repeatCount="indefinite" path="M${-rx} 0A${rx} ${ry} 0 0 1 ${rx} 0A${rx} ${ry} 0 0 1 ${-rx} 0"/><animate attributeName="opacity" dur="${duree}s" repeatCount="indefinite" calcMode="discrete" values="${devant ? '0;1' : '1;0'}"/></circle></g>`;
    return `<g transform="rotate(${angle})"><path class="orbite" d="M${-rx} 0A${rx} ${ry} 0 0 ${devant ? 0 : 1} ${rx} 0" pathLength="1" fill="none" stroke="${c}" stroke-width="${devant ? 2 : 1.4}" opacity="${devant ? .9 : .45}"/>${planete}</g>`;
  };
  return svg(320, 170, `<g transform="translate(160 85)">${une(104, 34, -16, 4.2, 5.5, couleur)}${une(132, 48, 20, 6.4, 4.5, 'var(--etoile)')}</g>`, '', 'autour' + (devant ? ' devant' : ''));
}

// L'étoile principale : un soleil à quatre branches, des rayons qui tournent et des éclats
const branches = () => svg(320, 170, `<g transform="translate(160 85) scale(.9)"><path class="jaune" d="M0 -96Q15 -15 96 0Q15 15 0 96Q-15 15 -96 0Q-15 -15 0 -96z"/><path fill="#ffffff" opacity=".35" d="M0 -78Q9 -9 78 0Q9 9 0 78Q-9 9 -78 0Q-9 -9 0 -78z"/></g>`, '', 'autour branches');
const rayonsSoleil = () => {
  const faisceaux = (n, long, large, decale) => Array.from({ length: n }, (_, i) => `<path transform="rotate(${i * 360 / n + decale})" fill="url(#rayon-soleil)" d="M0 0L${-large} ${-long * (i % 2 ? .78 : 1)}H${large}z"/>`).join('');
  // Deux dessins séparés : l'appareil les fait tourner sans les redessiner
  const roue = (cls, contenu) => svg(320, 170, `<defs><radialGradient id="rayon-soleil" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="146"><stop offset=".25" stop-color="var(--accent)" stop-opacity=".5"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></radialGradient></defs><g transform="translate(160 85)">${contenu}</g>`, '', 'autour tourne' + cls);
  return h('div', { class: 'autour derriere lumiere' }, roue('', faisceaux(12, 185, 13, 0)), roue(' inverse', faisceaux(9, 188, 8, 12)));
};
const eclats = () => svg(320, 170, `<g transform="translate(160 85)">${[[-96, -46, 9, 0], [88, -58, 12, .7], [108, 30, 8, 1.5], [-112, 28, 11, 2.1], [46, -78, 7, 1.1], [-52, 66, 7, .4]]
  .map(([x, y, r, d]) => `<g transform="translate(${x} ${y})"><g class="eclat" style="animation-delay:${d}s">${etoile(0, 0, r, 'etoile')}</g></g>`).join('')}</g>`, '', 'autour devant');

// Ce qui entoure l'étoile sur la fiche, elle comprise
function decorFiche(abo) {
  const astre = tuile(abo, true), ciel = cielProche(abo);
  if (!ciel) return [svg(390, 170, poussiere(30, 390, 170, [[110, 0, 280, 170]]), '', 'ciel-eteint'), astre];
  if (!estPrincipale(abo)) return [ciel.dessin, orbites(vive(abo), 0), astre, orbites(vive(abo), 1)];
  astre.classList.add('principale');
  astre.style.setProperty('--teinte', 'var(--accent)');
  astre.style.setProperty('--anneau', vive(abo));
  return [ciel.dessin, rayonsSoleil(), branches(), astre, eclats()];
}

// --- La plongée ------------------------------------------------------------

const DOUX = 'cubic-bezier(.65, 0, .2, 1)';
const option = (duration, delay, easing = DOUX, fill = 'both') => ({ duration, delay, easing, fill });
// Passe de 0 à 1 entre a et b, sans à-coup
const lisse = (a, b, u) => { u = Math.min(1, Math.max(0, (u - a) / (b - a))); return u * u * u * (u * (u * 6 - 15) + 10); };
// Montre ou cache d'un coup, à la fin de l'animation
const coupure = visible => [{ opacity: 1 - visible, easing: 'steps(1, end)' }, { opacity: visible }];

function traits(boite, x, y, couleurs) {
  for (let i = 0; i < 46; i++) {
    const a = i * 137.5 % 360, d = 50 + i * 53 % 130;
    const t = h('div', { class: 'trait-vitesse', style: `left:${x}px;top:${y}px;width:${40 + i * 29 % 90}px;height:${1.5 + i % 3 * .7}px;background:linear-gradient(90deg,transparent,${couleurs[i % couleurs.length]})` });
    boite.append(t);
    t.animate([{ transform: `rotate(${a}deg) translateX(${d * .5}px) scaleX(.05)`, opacity: 0 }, { opacity: .95, offset: .35 }, { transform: `rotate(${a}deg) translateX(${d + 520}px) scaleX(2.4)`, opacity: 0 }],
      option(760 * (.75 + i % 5 * .06), 260 + i % 7 * 22, 'cubic-bezier(.5,0,.8,.5)'));
  }
}
function onde(boite, x, y, couleur, debut, taille, duree = 520) {
  const o = h('div', { class: 'onde', style: `left:${x - 50}px;top:${y - 50}px;border-color:${couleur}` });
  boite.append(o);
  o.animate([{ transform: 'scale(.2)', opacity: 0 }, { opacity: .9, offset: .08 }, { transform: `scale(${taille})`, opacity: 0 }], option(duree, debut, 'ease-out'));
}

// Copie du ciel, qui grandit autour de l'étoile p ; celle-ci est remplacée par la « voyageuse »
function copierCiel(p, cadre, sens) {
  const copie = p.dessin.cloneNode(true);
  copie.classList.add(sens); // thème clair : voir style.css
  copie.style.cssText = `position:absolute;left:${cadre.left}px;top:${cadre.top}px;width:${cadre.width}px;height:${cadre.height}px;overflow:visible;transform-origin:${p.x - cadre.left}px ${p.y - cadre.top}px`;
  copie.querySelectorAll('.astre-ciel')[p.i].style.display = 'none';
  return copie;
}
// Copie de l'écran affiché, posée exactement au même endroit
function copierEcran() {
  const avant = $('ecran').cloneNode(true), voile = h('div', { class: 'couche' }, avant, $('onglets').cloneNode(true));
  avant.classList.remove('entree', 'avant', 'arriere', 'fondu', 'surplace');
  avant.style.cssText = `position:absolute;left:0;right:0;top:${-window.scrollY}px`;
  return { avant, voile };
}

// p : étoile touchée, voir dessin.place dans constellation
function plonger(abo, p) {
  if (!mouvementPossible()) { ouvrir('detail', abo.id); return; }
  sansRisque(() => animerPlongee(abo, p), () => { if (vue.nom !== 'detail') ouvrir('detail', abo.id); });
  mesurerFluidite();
}
// Appareil lent : plus courte, et rien que des déplacements que l'écran sait faire sans tout redessiner
function animerPlongee(abo, p) {
  const principale = estPrincipale(abo), c = principale ? 'var(--accent)' : vive(abo);
  const cadre = p.dessin.getBoundingClientRect(), copie = copierCiel(p, cadre, 'nuit-jour'), ciel = h('div', { class: 'couche' }, copie), { avant, voile } = copierEcran();
  avant.querySelector('.un-ciel > svg').style.visibility = 'hidden';

  ouvrir('detail', abo.id);
  $('ecran').classList.remove('entree', 'avant');
  $('onglets').className = '';
  const fiche = $('ecran').querySelector('.fiche'), vrai = fiche.querySelector('.astre'), but = vrai.getBoundingClientRect(), bx = but.left + 48, by = but.top + 48;
  const boite = h('div', { class: 'passage' }, voile, ciel);
  document.body.append(boite);

  // Le ciel et l'étoile avancent ensemble et s'arrêtent sur la fiche, exactement là où elle les dessine
  const T = leger ? 750 : 1300, k = cielProche(abo).echelle / p.e, zoom = k * p.l / cadre.width, e0 = p.r / 48, pasCiel = [], pasEtoile = [];
  for (let i = 0; i <= 60; i++) {
    const u = i / 60, m = lisse(.08, .92, u), dx = (bx - p.x) * m, dy = (by - p.y) * m, battement = u < .12 ? .7 * Math.sin(Math.PI * u / .12) : 0;
    pasCiel.push({ transform: `translate(${dx}px,${dy}px) scale(${Math.pow(zoom, m)})` });
    pasEtoile.push({ transform: `translate(${dx - bx + p.x}px,${dy - by + p.y}px) scale(${Math.pow(e0, 1 - m) * (1 + battement)})` });
  }
  voile.animate([{ opacity: 1 }, { opacity: 0 }], option(320, 0, 'linear'));
  copie.animate(pasCiel, option(T, 0, 'linear'));
  if (!leger) copie.querySelectorAll('.trait').forEach(e => e.animate([{ strokeWidth: 2 }, { strokeWidth: 3 / k }], option(T - 200, 100)));
  if (!leger) copie.querySelectorAll('.astre-ciel').forEach(e => e.animate([{ transform: 'none' }, { transform: `scale(${(e.matches('.prochaine') ? 1.3 : 1.5) / k})` }], option(T - 200, 100)));
  copie.querySelectorAll('text').forEach(t => t.animate([{ opacity: 1 }, { opacity: 0 }], option(180, 0)));
  ciel.animate([{ opacity: 1 }, { opacity: 0 }], option(240, T - 190, 'linear'));
  boite.animate([{ backgroundColor: getComputedStyle(document.body).backgroundColor }, { backgroundColor: 'transparent' }], option(200, T - 330, 'linear'));
  onde(boite, p.x, p.y, c, 0, 1.3, 420);
  if (!leger) traits(boite, bx, by, ['var(--etoile)', c, 'var(--liaison)']);
  const lueur = h('div', { class: 'lueur', style: `left:${bx - 300}px;top:${by - 300}px;background:radial-gradient(circle,${c} 0,transparent 65%)` });
  boite.append(lueur);
  lueur.animate([{ transform: 'scale(.1)', opacity: 0 }, { transform: 'scale(.9)', opacity: .5, offset: .55 }, { transform: 'scale(1.5)', opacity: 0 }], option(T - 300, T - 740 > 0 ? T - 740 : 0));

  // L'étoile principale voyage en étoile jaune, et le logo éclot au milieu en arrivant
  const coeur = vrai.cloneNode(true), astre = h('div', { class: 'voyageuse', style: `left:${bx - 48}px;top:${by - 48}px` }, principale && branches(), coeur);
  boite.append(astre);
  astre.animate(pasEtoile, option(T, 0, 'linear'));
  if (principale) coeur.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.15)', offset: .7 }, { transform: 'none' }], option(520, T - 580, 'ease-out'));
  coeur.querySelector('svg, b').animate([{ opacity: 0, transform: 'scale(.3) rotate(-90deg)' }, { opacity: 1, transform: 'none' }], option(400, T - 480, 'cubic-bezier(.3,1.5,.5,1)'));
  onde(boite, bx, by, c, T - 200, 4.5);
  onde(boite, bx, by, 'var(--etoile)', T - 120, 3);

  // La fiche prend le relais
  const relais = T + 60;
  astre.animate(coupure(0), option(relais, 0, 'linear', 'forwards'));
  [vrai, principale && fiche.querySelector('.branches')].filter(Boolean).forEach(e => e.animate(coupure(1), option(relais, 0, 'linear', 'backwards')));
  const lumiere = fiche.querySelector('.lumiere');
  if (lumiere) lumiere.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: 'none', opacity: 1 }], option(900, T - 350, 'cubic-bezier(.2,.8,.3,1)', 'backwards'));
  fiche.querySelectorAll('.eclat').forEach(e => { e.style.animationDelay = parseFloat(e.style.animationDelay) + T / 1000 + 's'; });
  fiche.querySelectorAll('.orbite').forEach((e, i) => e.animate([{ strokeDasharray: '0 1' }, { strokeDasharray: '1 0' }], option(650, relais + i % 2 * 130, 'ease-out', 'backwards')));
  fiche.querySelectorAll('.planete').forEach((e, i) => e.animate([{ opacity: 0 }, { opacity: 1 }], option(300, relais + 450 + i % 2 * 130, 'linear', 'backwards')));
  $('ecran').querySelectorAll('.haut, .fiche > h1, .fiche > p, .infos li, .notes, .note, .lien-web, .bas > *').forEach((e, i) =>
    e.animate([{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }], option(340, T - 60 + i * 38, 'ease-out', 'backwards')));
  setTimeout(() => { boite.style.pointerEvents = 'none'; }, T); // la fiche est là : on peut déjà la toucher
  setTimeout(() => boite.remove(), T + 750);
}

// Retour depuis une fiche : le chemin inverse, l'étoile reprend sa place dans le ciel.
// revenir affiche l'écran précédent. Renvoie false s'il n'y a pas de ciel où retourner.
function remonter(abo, revenir) {
  const m = morceaux(), c = vue.nom === 'accueil' ? !parGroupe && m.length === 1 && m[0] : vue.nom === 'constellation' && m[Math.min(vue.id, m.length - 1)];
  const i = c ? c.abos.indexOf(abo) : -1, vrai = $('ecran').querySelector('.fiche .astre');
  if (i < 0 || !vrai || !mouvementPossible()) return false;
  const but = vrai.getBoundingClientRect();
  if (but.bottom < 0) return false; // la fiche a défilé : son étoile n'est plus visible
  const { avant, voile } = copierEcran(), coeur = vrai.cloneNode(true);
  revenir();
  const dessin = $('ecran').querySelector('.un-ciel > svg');
  sansRisque(() => animerRemontee(abo, dessin.place(i), but, avant, voile, coeur), () => { dessin.style.visibility = ''; });
  mesurerFluidite();
  return true;
}
function animerRemontee(abo, p, but, avant, voile, coeur) {
  const principale = estPrincipale(abo), cadre = p.dessin.getBoundingClientRect(), bx = but.left + 48, by = but.top + 48;
  const T = leger ? 600 : 1000, k = cielProche(abo).echelle / p.e, zoom = k * p.l / cadre.width, e0 = p.r / 48, pasCiel = [], pasEtoile = [];
  for (let j = 0; j <= 60; j++) {
    const m = 1 - lisse(0, .94, j / 60), dx = (bx - p.x) * m, dy = (by - p.y) * m;
    pasCiel.push({ transform: `translate(${dx}px,${dy}px) scale(${Math.pow(zoom, m)})` });
    pasEtoile.push({ transform: `translate(${dx - bx + p.x}px,${dy - by + p.y}px) scale(${Math.pow(e0, 1 - m)})` });
  }
  const copie = copierCiel(p, cadre, 'jour-nuit'), astre = h('div', { class: 'voyageuse', style: `left:${bx - 48}px;top:${by - 48}px` }, principale && branches(), coeur);
  avant.querySelectorAll('.astre, .branches').forEach(e => { e.style.visibility = 'hidden'; });
  const boite = h('div', { class: 'passage' }, h('div', { class: 'couche' }, copie), voile, astre);
  p.dessin.style.visibility = 'hidden'; // sinon on verrait deux ciels, le temps que la copie arrive
  document.body.append(boite);
  voile.animate([{ opacity: 1 }, { opacity: 0 }], option(260, 0, 'linear'));
  copie.animate(pasCiel, option(T, 0, 'linear'));
  astre.animate(pasEtoile, option(T, 0, 'linear'));
  if (!leger) {
    copie.querySelectorAll('.trait').forEach(e => e.animate([{ strokeWidth: 3 / k }, { strokeWidth: 2 }], option(T - 150, 0)));
    copie.querySelectorAll('.astre-ciel').forEach(e => e.animate([{ transform: `scale(${(e.matches('.prochaine') ? 1.3 : 1.5) / k})` }, { transform: 'none' }], option(T - 150, 0)));
  }
  copie.querySelectorAll('text').forEach(t => t.animate([{ opacity: 0 }, { opacity: 1 }], option(260, T - 260, 'linear')));
  coeur.querySelector('svg, b').animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.3)' }], option(260, T * .25, 'ease-in'));
  if (principale) coeur.animate([{ transform: 'none' }, { transform: 'scale(0)' }], option(320, T * .35, 'ease-in')); // redevient une étoile jaune
  // Le reste de l'écran réapparaît autour du ciel, déjà exactement à sa place
  boite.animate([{ backgroundColor: getComputedStyle(document.body).backgroundColor }, { backgroundColor: 'transparent' }], option(320, T - 320, 'linear'));
  onde(boite, p.x, p.y, principale ? 'var(--accent)' : vive(abo), T - 60, 1, 420);
  setTimeout(() => { p.dessin.style.visibility = ''; copie.remove(); astre.remove(); boite.style.pointerEvents = 'none'; }, T + 20);
  setTimeout(() => boite.remove(), T + 400);
}
