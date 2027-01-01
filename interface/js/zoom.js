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

// Traits de vitesse : deux dessins qui grandissent, plutôt qu'une couche par trait
function traits(boite, x, y, couleurs) {
  for (const k of [0, 1]) {
    const s = Array.from({ length: 16 }, (_, i) => {
      const a = (i * 2 + k) * 137.5 % 360, d = 46 + i * 53 % 70, l = 26 + i * 29 % 50;
      return `<path transform="rotate(${a.toFixed(1)})" d="M${d} 0L${d + l} ${-.5 - i % 3 * .25}V${.5 + i % 3 * .25}z" fill="${couleurs[i % couleurs.length]}"/>`;
    }).join('');
    const t = h('div', { class: 'traits-vitesse', style: `left:${x - 200}px;top:${y - 200}px` }, svg(400, 400, `<g transform="translate(200 200)">${s}</g>`, '', ''));
    boite.append(t);
    t.animate([{ transform: 'scale(.35)', opacity: 0 }, { opacity: .95, offset: .35 }, { transform: 'scale(4)', opacity: 0 }], option(620, 260 + k * 110, 'cubic-bezier(.5,0,.8,.5)'));
  }
}
function onde(boite, x, y, couleur, debut, taille, duree = 520) {
  const o = h('div', { class: 'onde', style: `left:${x - 50}px;top:${y - 50}px;border-color:${couleur}` });
  boite.append(o);
  o.animate([{ transform: 'scale(.2)', opacity: 0 }, { opacity: .9, offset: .08 }, { transform: `scale(${taille})`, opacity: 0 }], option(duree, debut, 'ease-out'));
}

// Le ciel vu de loin et le ciel vu de près, l'un sur l'autre : ils grandissent ensemble et se remplacent en fondu.
// L'appareil dessine chacun une seule fois, puis ne fait que le déplacer : rien à redessiner à chaque image.
function deuxCiels(p, cadre, bx, by, pres, zoom, avance, T, loinVisible, presVisible) {
  const loin = p.dessin.cloneNode(true), place = pres.getBoundingClientRect(), proche = pres.cloneNode(true);
  loin.classList.remove('noms-seuls');
  loin.classList.add('de-nuit'); // thème clair : voir style.css
  loin.querySelectorAll('text').forEach(e => e.remove());
  loin.querySelectorAll('.astre-ciel')[p.i].remove(); // remplacée par la « voyageuse »
  const poser = (e, r, x, y) => h('div', { class: 'ciel-mobile', style: `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;transform-origin:${x - r.left}px ${y - r.top}px` }, e);
  const A = poser(loin, cadre, p.x, p.y), B = poser(proche, place, bx, by), pasA = [], pasB = [];
  for (let i = 0; i <= 60; i++) {
    const m = avance(i / 60), dx = (bx - p.x) * m, dy = (by - p.y) * m;
    pasA.push({ transform: `translate(${dx}px,${dy}px) scale(${Math.pow(zoom, m)})` });
    pasB.push({ transform: `translate(${dx - bx + p.x}px,${dy - by + p.y}px) scale(${Math.pow(zoom, m - 1)})` });
  }
  const bouger = option(T, 0, 'linear');
  A.animate(pasA, bouger); B.animate(pasB, bouger);
  A.animate(loinVisible, bouger); B.animate(presVisible, bouger);
  return h('div', { class: 'couche' }, A, B);
}
// Fond uni qui cache l'écran d'arrivée, puis s'efface
function fondUni(duree, debut) {
  const fond = h('div', { class: 'couche', style: 'background:' + getComputedStyle(document.body).backgroundColor });
  fond.animate([{ opacity: 1 }, { opacity: 0 }], option(duree, debut, 'linear'));
  return fond;
}
const effacer = (voile, duree) => { voile.animate([{ opacity: 1 }, { opacity: 0 }], option(duree, 0, 'linear')).onfinish = () => voile.remove(); };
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
  if (document.querySelector('.depart')) return; // déjà parti
  // L'onde répond tout de suite au doigt ; la fiche se prépare pendant qu'elle grandit, et cela ne se voit pas
  const depart = h('div', { class: 'passage depart' });
  document.body.append(depart);
  onde(depart, p.x, p.y, estPrincipale(abo) ? 'var(--accent)' : vive(abo), 0, 1.3, 420);
  setTimeout(() => depart.remove(), 440);
  const ecran = vue;
  requestAnimationFrame(() => setTimeout(() => {
    if (vue !== ecran || fenetre || !p.dessin.isConnected) return; // on est parti ailleurs entre-temps
    sansRisque(() => animerPlongee(abo, p), () => { if (vue.nom !== 'detail') ouvrir('detail', abo.id); });
    mesurerFluidite();
  }, 0));
}
// Appareil lent : plus courte, et rien que des déplacements que l'écran sait faire sans tout redessiner
function animerPlongee(abo, p) {
  const principale = estPrincipale(abo), c = principale ? 'var(--accent)' : vive(abo);
  const cadre = p.dessin.getBoundingClientRect(), { avant, voile } = copierEcran();
  avant.querySelector('.un-ciel > svg').classList.add('noms-seuls');

  ouvrir('detail', abo.id);
  $('ecran').classList.remove('entree', 'avant');
  $('onglets').className = '';
  const fiche = $('ecran').querySelector('.fiche'), vrai = fiche.querySelector('.astre'), but = vrai.getBoundingClientRect(), bx = but.left + 48, by = but.top + 48;
  // Le ciel et l'étoile avancent ensemble et s'arrêtent sur la fiche, exactement là où elle les dessine
  const T = leger ? 750 : 1300, k = cielProche(abo).echelle / p.e, zoom = k * p.l / cadre.width, e0 = p.r / 48, pasEtoile = [], avance = u => lisse(.08, .92, u);
  for (let i = 0; i <= 60; i++) {
    const u = i / 60, m = avance(u), battement = u < .12 ? .7 * Math.sin(Math.PI * u / .12) : 0;
    pasEtoile.push({ transform: `translate(${(bx - p.x) * (m - 1)}px,${(by - p.y) * (m - 1)}px) scale(${Math.pow(e0, 1 - m) * (1 + battement)})` });
  }
  const ciel = deuxCiels(p, cadre, bx, by, fiche.querySelector('.ciel-proche svg'), zoom, avance, T,
    [{ opacity: 1 }, { opacity: 1, offset: .22 }, { opacity: 0, offset: .52 }, { opacity: 0 }], [{ opacity: 0 }, { opacity: 0, offset: .14 }, { opacity: 1, offset: .42 }, { opacity: 1 }]);
  const boite = h('div', { class: 'passage' }, fondUni(200, T - 330), voile, ciel);
  document.body.append(boite);
  // Ce qui tourne sur la fiche attend d'être visible
  const planetes = [...fiche.querySelectorAll('.autour')].filter(e => e.pauseAnimations);
  planetes.forEach(e => e.pauseAnimations());
  setTimeout(() => planetes.forEach(e => e.unpauseAnimations()), T + 60);

  effacer(voile, 320);
  ciel.animate([{ opacity: 1 }, { opacity: 0 }], option(240, T - 190, 'linear'));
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
  const { avant, voile } = copierEcran(), coeur = vrai.cloneNode(true), ciel = $('ecran').querySelector('.ciel-proche svg');
  if (!ciel) return false;
  const place = ciel.getBoundingClientRect(), pres = { cloneNode: () => ciel, getBoundingClientRect: () => place };
  revenir();
  const dessin = $('ecran').querySelector('.un-ciel > svg');
  sansRisque(() => animerRemontee(abo, dessin.place(i), but, avant, voile, coeur, pres), () => { dessin.classList.remove('noms-seuls'); $('ecran').style.visibility = ''; $('ecran').classList.remove('immobile'); });
  mesurerFluidite();
  return true;
}
function animerRemontee(abo, p, but, avant, voile, coeur, pres) {
  const principale = estPrincipale(abo), cadre = p.dessin.getBoundingClientRect(), bx = but.left + 48, by = but.top + 48;
  const T = leger ? 600 : 1000, k = cielProche(abo).echelle / p.e, zoom = k * p.l / cadre.width, e0 = p.r / 48, pasEtoile = [], avance = u => 1 - lisse(0, .94, u);
  for (let j = 0; j <= 60; j++) {
    const m = avance(j / 60);
    pasEtoile.push({ transform: `translate(${(bx - p.x) * (m - 1)}px,${(by - p.y) * (m - 1)}px) scale(${Math.pow(e0, 1 - m)})` });
  }
  const astre = h('div', { class: 'voyageuse', style: `left:${bx - 48}px;top:${by - 48}px` }, principale && branches(), coeur);
  avant.querySelectorAll('.astre, .branches').forEach(e => { e.style.visibility = 'hidden'; });
  const jour = themeActuel() === 'clair' ? .16 : 0; // les étoiles blanches attendent que la nuit revienne derrière elles
  // pres : le ciel de la fiche quittée, mesuré avant de partir (voir remonter)
  const ciel = deuxCiels(p, cadre, bx, by, pres, zoom, avance, T,
    [{ opacity: 0 }, { opacity: 0, offset: .42 + jour }, { opacity: 1, offset: .72 + jour }, { opacity: 1 }], [{ opacity: 1 }, { opacity: 1, offset: .52 + jour }, { opacity: 0, offset: .82 + jour }, { opacity: 0 }]);
  // L'écran d'arrivée attend son tour : caché derrière le fond, et immobile jusqu'à la fin
  const ecran = $('ecran');
  ecran.style.visibility = 'hidden';
  ecran.classList.add('immobile');
  setTimeout(() => { ecran.style.visibility = ''; }, T - 360);
  const boite = h('div', { class: 'passage' }, fondUni(320, T - 320), ciel, voile, astre);
  p.dessin.classList.add('noms-seuls'); // sinon on verrait deux ciels, le temps que la copie arrive
  document.body.append(boite);
  effacer(voile, 260);
  astre.animate(pasEtoile, option(T, 0, 'linear'));
  coeur.querySelector('svg, b').animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.3)' }], option(260, T * .25, 'ease-in'));
  if (principale) coeur.animate([{ transform: 'none' }, { transform: 'scale(0)' }], option(320, T * .35, 'ease-in')); // redevient une étoile jaune
  onde(boite, p.x, p.y, principale ? 'var(--accent)' : vive(abo), T - 60, 1, 420);
  setTimeout(() => { p.dessin.classList.remove('noms-seuls'); $('ecran').classList.remove('immobile'); ciel.remove(); astre.remove(); boite.style.pointerEvents = 'none'; }, T + 20);
  setTimeout(() => boite.remove(), T + 400);
}
