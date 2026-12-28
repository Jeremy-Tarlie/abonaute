// Animations du calendrier, de l'analyse et des paramètres.

const SORTIE = 'cubic-bezier(.2,.8,.25,1)', REBOND = 'cubic-bezier(.3,1.6,.5,1)';
const bouger = (e, images, duree, attente = 0, easing = SORTIE, fill = 'backwards') => e.animate(images, option(duree, attente, easing, fill));
const APPARAIT = [{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'none' }];

// Fait défiler un montant depuis zéro, puis remet exactement le texte d'origine
function defiler(e, duree, attente) {
  const fin = e.textContent, m = fin.match(/\d[\d\s\u202f\u00a0]*(,\d+)?/); // rien à faire si les montants sont masqués
  if (!m) return;
  const n = Number(m[0].replace(/[\s\u202f\u00a0]/g, '').replace(',', '.')), decimales = m[1] ? m[1].length - 1 : 0, queue = m[0].match(/[\s\u202f\u00a0]*$/)[0];
  const debut = performance.now() + attente;
  const suite = t => {
    if (!e.isConnected) return;
    const u = Math.min(1, Math.max(0, (t - debut) / duree));
    e.textContent = u === 1 ? fin : fin.replace(m[0], (n * (1 - Math.pow(1 - u, 3))).toLocaleString(LOCALE, { minimumFractionDigits: decimales, maximumFractionDigits: decimales }) + queue);
    if (u < 1) requestAnimationFrame(suite);
  };
  suite(0);
}

// --- Calendrier : les étoiles filantes se posent sur leur jour ---------------

function pluie(sens) {
  const cote = sens === 'arriere' ? -1 : 1;
  $('ecran').querySelectorAll('.jour').forEach((j, i) => {
    const attente = (i % 7 + Math.floor(i / 7)) * 28;
    bouger(j.lastChild, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], 260, attente);
    if (!j.matches('.plein-jour')) bouger(j.firstChild, APPARAIT, 260, attente);
  });
  $('ecran').querySelectorAll('.plein-jour').forEach((j, i) => {
    const astre = j.firstChild, dx = cote * (190 + i % 3 * 40), dy = -(230 + i % 2 * 60), attente = 260 + Math.min(i, 14) * 95, vol = 520, angle = Math.atan2(-dy, -dx) * 180 / Math.PI;
    bouger(astre, [{ transform: `translate(${dx}px,${dy}px) scale(.5) rotate(${cote * 200}deg)`, opacity: 0 }, { opacity: 1, offset: .25 }, { transform: 'none', opacity: 1 }], vol, attente, 'cubic-bezier(.45,.05,.7,.9)');
    bouger(astre.firstChild, [{ transform: 'scale(1)' }, { transform: 'scale(1.55)' }, { transform: 'scale(.9)' }, { transform: 'scale(1)' }], 380, attente + vol, 'ease-out');
    // La traînée arrive avec elle, puis s'éteint
    const trainee = h('i', { class: 'trainee' }), choc = h('i', { class: 'choc' }), tourne = `rotate(${angle}deg)`;
    astre.after(trainee, choc);
    trainee.animate([{ transform: `translate(${dx}px,${dy}px) ${tourne} scaleX(.3)`, opacity: 0 }, { opacity: .9, offset: .3 }, { transform: `translate(0px,0px) ${tourne} scaleX(1)`, opacity: .8, offset: .75 }, { transform: `translate(0px,0px) ${tourne} scaleX(0)`, opacity: 0 }], option(vol / .75, attente, 'linear', 'none')).onfinish = () => trainee.remove();
    choc.animate([{ transform: 'scale(.3)', opacity: .9 }, { transform: 'scale(1.7)', opacity: 0 }], option(480, attente + vol, 'ease-out', 'none')).onfinish = () => choc.remove();
  });
  $('ecran').querySelectorAll('.traits > li').forEach((l, i) => bouger(l, [{ opacity: 0, transform: `translateX(${cote * 40}px)` }, { opacity: 1, transform: 'none' }], 360, 500 + Math.min(i, 8) * 70));
}

// Jour touché : son étoile s'envole et ouvre ce qui est prélevé ce jour-là
function ouvrirJour(d, prevus, bouton) {
  const depart = bouton.querySelector('svg').getBoundingClientRect(), voir = abo => () => { popup.close(); ouvrir('detail', abo.id); };
  const astre = svg(140, 110, `<defs><radialGradient id="lueur-jour"><stop offset="0" stop-color="var(--accent)" stop-opacity=".55"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></radialGradient></defs><circle class="lueur-jour" cx="70" cy="55" r="70" fill="url(#lueur-jour)"/>${etoile(70, 55, 42)}`, '', 'jour-astre');
  const popup = dialogue('feuille du-jour', dateLongue(d), astre,
    h('h2', {}, majuscule(d.toLocaleDateString(LOCALE, { weekday: 'long', day: 'numeric', month: 'long' }))),
    h('p', { class: 'doux' }, compter(prevus.length, 'prélèvement') + (prevus.length > 1 ? `, ${montant(prevus.reduce((s, p) => s + p.prix, 0))}` : '')),
    h('div', { class: 'liste-jour' }, prevus.map(p => h('button', { class: 'ligne', onclick: voir(p.abo) }, tuile(p.abo), h('span', { class: 'nom' }, p.abo.nom, h('small', {}, p.d < aujourdhui() ? 'Déjà prélevé' : dans(p.d))), h('span', { class: 'prix' }, montant(p.prix))))),
    h('div', { class: prevus.length > 1 ? 'bas' : 'deux' }, h('button', { class: 'gros', onclick: () => popup.close() }, 'Fermer'), prevus.length === 1 && h('button', { class: 'gros accent', onclick: voir(prevus[0].abo) }, 'Voir le détail')));
  if (!grandMouvement()) return;
  sansRisque(() => {
    popup.style.animation = 'none';
    const but = astre.getBoundingClientRect(), dx = depart.x + depart.width / 2 - but.x - 70, dy = depart.y + depart.height / 2 - but.y - 55, vol = [];
    for (let i = 0; i <= 30; i++) {
      const u = i / 30, m = u * u * (3 - 2 * u);
      vol.push({ transform: `translate(${dx * (1 - m)}px,${dy * (1 - m) - 90 * Math.sin(Math.PI * m)}px) scale(${.3 + .7 * m}) rotate(${360 * m}deg)` });
    }
    const jaune = astre.querySelector('.jaune');
    bouger(jaune, vol, 640, 0, 'linear');
    bouger(jaune, [{ transform: 'none' }, { transform: 'scale(1.25)' }, { transform: 'none' }], 420, 640, 'ease-out', 'none');
    bouger(astre.querySelector('.lueur-jour'), [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1.5)', opacity: 1 }, { transform: 'none', opacity: 1 }], 620, 600);
    bouger(popup, [{ backgroundColor: 'transparent' }, { backgroundColor: getComputedStyle(popup).backgroundColor }], 260, 120);
    [...popup.children].slice(1).forEach((e, i) => bouger(e, [{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], 360, 330 + i * 70));
  });
}

// --- Analyse : une étoile court sur les barres et les fait pousser -----------

// Chaque barre du graphique, avec la place de son sommet
const sommets = dessin => [...dessin.querySelectorAll('.colonne')].map(g => {
  const parties = [...g.querySelectorAll('.paye, .venir')], cadres = parties.map(e => e.getBBox()), nom = g.querySelector('.doux').getBBox();
  return { g, parties, x: nom.x + nom.width / 2, y: cadres.length ? Math.min(...cadres.map(b => b.y)) : 146 };
});
function coureuse(dessin) {
  const e = svg(1, 1, `<g class="course">${etoile(0, 0, 11)}</g>`).firstChild;
  dessin.append(e);
  return e;
}
const fermeEnArrivant = (x, y, taille) => ({ transform: `translate(${x}px,${y}px) scale(${taille}) rotate(0deg)`, opacity: 0, offset: 1 });
function courir() {
  const ecran = $('ecran'), total = ecran.querySelector('.total');
  if (!total) return;
  defiler(total, 1300, 100);
  ecran.querySelectorAll('.cases strong, .payer b').forEach((e, i) => defiler(e, 900, 300 + i * 120));
  const dessin = ecran.querySelector('.graphique svg');
  if (dessin) {
    const S = sommets(dessin), duree = 1500, attente = 250, but = S.find(s => s.g.matches('.choisie')), fin = S[S.length - 1], tours = S.length * 90;
    const pas = [{ transform: 'translate(-20px,120px) scale(.4) rotate(0deg)', opacity: 0, offset: 0 }];
    S.forEach((s, i) => {
      const u = (i + 1) / S.length * .74;
      pas.push({ transform: `translate(${s.x}px,${s.y - 13}px) scale(1) rotate(${(i + 1) * 90}deg)`, opacity: 1, offset: u });
      s.parties.forEach(b => bouger(b, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1.09)', offset: .6 }, { transform: 'scaleY(.98)', offset: .8 }, { transform: 'none' }], 520, attente + u * duree - 130));
    });
    // Arrivée au bout, elle revient d'un bond sur la barre choisie
    const haut = Math.min(fin.y, but.y) - 50;
    for (let i = 1; i <= 12; i++) {
      const u = i / 12, v = 1 - u;
      pas.push({ transform: `translate(${v * fin.x + u * but.x}px,${v * v * (fin.y - 13) + 2 * u * v * haut + u * u * (but.y - 15)}px) scale(${1 + .6 * u}) rotate(${tours - 360 * u}deg)`, opacity: 1, offset: .74 + .2 * u });
    }
    pas.push(fermeEnArrivant(but.x, but.y - 15, 0));
    const course = coureuse(dessin);
    course.animate(pas, option(duree, attente, 'linear')).onfinish = () => course.remove();
    bouger(but.g.querySelector('.nom'), [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], 320, attente + duree - 60, REBOND);
  }
  const barre = ecran.querySelector('.payer .barre');
  if (barre) bouger(barre, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], 900, 250);
  [...ecran.querySelectorAll('ul > li')].filter(li => li.querySelector('.jauge')).slice(0, 9).forEach((li, i) => {
    const attente = (dessin ? 900 : 350) + i * 90, jauge = li.querySelector('.jauge'), plein = jauge.firstChild;
    bouger(li.querySelector('.tuile'), [{ transform: 'scale(0) rotate(-120deg)' }, { transform: 'none' }], 420, attente, REBOND);
    bouger(plein, [{ transform: 'scaleX(0)' }, { transform: 'none' }], 700, attente);
    const comete = svg(18, 18, etoile(9, 9, 9), '', 'comete');
    jauge.append(comete);
    comete.animate([{ transform: 'translateX(0px) rotate(0deg)', opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .8 }, { transform: `translateX(${jauge.clientWidth * parseFloat(plein.style.width) / 100}px) rotate(270deg)`, opacity: 0 }], option(700, attente, SORTIE, 'none')).onfinish = () => comete.remove();
  });
}
// Barre touchée : l'étoile saute de l'ancienne à la nouvelle
function sauter(dessin, avant) {
  if (!grandMouvement()) return;
  const S = sommets(dessin), a = S[avant], b = S.find(s => s.g.matches('.choisie')), haut = Math.min(a.y, b.y) - 55, pas = [];
  if (a === b) return;
  for (let i = 0; i <= 24; i++) {
    const u = i / 24, v = 1 - u;
    pas.push({ transform: `translate(${a.x + (b.x - a.x) * u}px,${v * v * (a.y - 13) + 2 * u * v * haut + u * u * (b.y - 13)}px) scale(${.6 + .7 * Math.sin(Math.PI * u) + .3 * u}) rotate(${360 * u}deg)`, opacity: 1, offset: u * .96 });
  }
  pas.push(fermeEnArrivant(b.x, b.y - 13, 0));
  const course = coureuse(dessin);
  course.animate(pas, option(620, 0, 'linear')).onfinish = () => course.remove();
  b.parties.forEach(e => bouger(e, [{ transform: 'none' }, { transform: 'scaleY(.86)' }, { transform: 'scaleY(1.07)' }, { transform: 'none' }], 460, 560, 'ease-out', 'none'));
  bouger(b.g.querySelector('.nom'), [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], 300, 640, REBOND);
}

// --- Paramètres : la nouvelle couleur se répand depuis ce qui a été touché ---

const COULEURS_CSS = ['fond', 'bloc', 'trait', 'barre', 'puce', 'texte', 'doux', 'accent', 'sur-accent', 'lien', 'alerte', 'fond-alerte', 'sur-alerte', 'actif', 'sur-actif', 'indice', 'etoile', 'liaison', 'serie', 'plage'];
// Deux copies de l'écran, l'ancienne et la nouvelle : un cercle découvre la seconde. eclats : gerbe d'étoiles
function eclipse(origine, changer, { attente = 0, eclats = false } = {}) {
  if (!grandMouvement()) { changer(); return; }
  const r = origine.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, style = getComputedStyle(document.documentElement);
  const couche = cls => {
    const e = $('ecran').cloneNode(true), n = $('onglets').cloneNode(true);
    e.className = n.className = '';
    e.style.cssText = `position:absolute;left:0;right:0;top:${-window.scrollY}px`;
    return h('div', { class: 'passage copie ' + cls }, e, n);
  };
  const ancienne = couche('');
  for (const v of COULEURS_CSS) ancienne.style.setProperty('--' + v, style.getPropertyValue('--' + v));
  changer();
  const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 20, nouvelle = couche('dessus');
  const bord = h('div', { class: 'passage bord', style: `left:${x - R}px;top:${y - R}px;width:${2 * R}px;height:${2 * R}px` }), tout = [ancienne, nouvelle, bord];
  document.body.append(...tout);
  const o = option(850, attente, 'cubic-bezier(.6,0,.3,1)');
  nouvelle.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${R}px at ${x}px ${y}px)` }], o);
  bord.animate([{ transform: 'scale(0)', opacity: 1 }, { opacity: .8, offset: .6 }, { transform: 'scale(1)', opacity: 0 }], o);
  if (eclats) for (let i = 0; i < 14; i++) {
    const s = svg(20, 20, etoile(10, 10, 10), '', 'passage gerbe'), a = i / 14 * 2 * Math.PI, d = 60 + i % 3 * 34, dx = Math.cos(a) * d, dy = Math.sin(a) * d;
    s.style.left = x - 10 + 'px';
    s.style.top = y - 10 + 'px';
    document.body.append(s);
    s.animate([{ transform: 'scale(.2)', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) scale(${.6 + i % 3 * .25}) rotate(180deg)`, opacity: 1, offset: .6 }, { transform: `translate(${dx * 1.3}px,${dy * 1.3 + 26}px) scale(0) rotate(300deg)`, opacity: 0 }], option(900, 0, 'ease-out'));
    tout.push(s);
  }
  setTimeout(() => tout.forEach(e => e.remove()), attente + 920);
}

// Petit paysage : la constellation de l'utilisateur, une planète de sa couleur, et le soleil ou la lune
function dessinPaysage() {
  const jour = themeActuel() === 'clair', m = morceaux()[0], f = figure(m ? m.n : 7, 150, 104, 16, 14);
  const points = Array.from({ length: 34 }, (_, i) => cercle(i * 97 % 358, i * 61 % 150, .7 + i % 3 * .4, `fill="#ffffff" opacity="${(.35 + i % 4 * .15).toFixed(2)}"`)).join('');
  const nuage = (x, y, e) => `<g transform="translate(${x} ${y}) scale(${e})"><g class="nuage" fill="#ffffff"><ellipse rx="26" ry="11"/><circle cx="-8" cy="-9" r="11"/><circle cx="9" cy="-7" r="9"/></g></g>`;
  const degrade = (nom, haut, bas) => `<linearGradient id="${nom}" x2="0" y2="1"><stop stop-color="${haut}"/><stop offset="1" stop-color="${bas}"/></linearGradient>`;
  const halo = (nom, c, o) => `<radialGradient id="${nom}"><stop offset=".2" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
  return svg(358, 196, `<defs>${degrade('ciel-nuit', '#070a20', '#3a3f94')}${degrade('ciel-jour', '#5da9f5', '#d9efff')}${halo('halo-jour', '#fff3b8', .95)}${halo('halo-nuit', '#c9d2ff', .5)}</defs>
    <rect width="358" height="196" fill="url(#ciel-nuit)"/><g class="p-nuit" opacity="${jour ? 0 : 1}">${points}<g transform="translate(6 8)">${f.traits.map(t => `<path d="M${t.map(i => f.points[i].map(chiffre).join(' ')).join('L')}" fill="none" stroke="#8b98ea" stroke-width="1.4"/>`).join('')}${f.points.map(([x, y], i) => i ? cercle(x, y, 3, 'fill="#ffffff"') : etoile(x, y, 10)).join('')}</g></g>
    <g class="p-jour" opacity="${jour ? 1 : 0}"><rect width="358" height="196" fill="url(#ciel-jour)"/>${nuage(70, 48, 1.1)}${nuage(130, 88, .7)}${nuage(322, 118, .8)}</g>
    <g transform="translate(179 236)"><g class="p-astres" transform="rotate(${jour ? 180 : 0})"><g transform="translate(96 -182)"><circle r="46" fill="url(#halo-nuit)"/><circle r="21" fill="#e9edff"/><circle cx="-6" cy="-5" r="4.500" fill="#c3cbee"/><circle cx="7" cy="5" r="3.200" fill="#c3cbee"/><circle cx="4" cy="-10" r="2.200" fill="#c3cbee"/></g><g transform="translate(-96 182)"><circle r="70" fill="url(#halo-jour)"/><circle r="24" fill="#ffd75e"/></g></g></g>
    <circle class="jaune" cx="179" cy="440" r="290"/><g fill="#101433" opacity=".13"><ellipse cx="70" cy="184" rx="20" ry="6"/><ellipse cx="262" cy="176" rx="15" ry="4.500"/><ellipse cx="310" cy="193" rx="22" ry="5"/><ellipse cx="128" cy="172" rx="8" ry="2.500"/></g>
    ${abonaute('translate(127 66) scale(1.05)', SALUE, { humeur: humeur() })}`, '', 'paysage-svg');
}
// Le soleil et la lune échangent leur place, puis la lumière se répand sur tout l'écran
function changerCiel(paysage, theme, changer) {
  const avant = themeActuel(), garde = reglages.theme;
  reglages.theme = theme;
  const apres = themeActuel(), jour = apres === 'clair';
  reglages.theme = garde;
  if (avant === apres) { changer(); return; }
  const r = paysage.getBoundingClientRect();
  const refaire = () => {
    changer();
    paysage.replaceChildren(dessinPaysage());
    animerAbonautes(paysage);
  };
  if (!grandMouvement() || r.bottom < 40) { refaire(); return; } // hors de l'écran : rien à montrer
  eclipse(paysage, refaire, { attente: 420 });
  // Copie posée au-dessus, pour voir l'astre se lever sans coupure
  const dessus = h('div', { class: 'passage paysage', style: `left:${r.x}px;top:${r.y}px;width:${r.width}px` }, dessinPaysage()), q = c => dessus.querySelector(c), o = option(1250, 0, 'cubic-bezier(.6,0,.25,1)');
  document.body.append(dessus);
  q('.p-astres').animate([{ transform: `rotate(${jour ? 0 : -180}deg)` }, { transform: `rotate(${jour ? 180 : 0}deg)` }], o);
  q('.p-nuit').animate([{ opacity: jour ? 1 : 0 }, { opacity: jour ? 0 : 1 }], o);
  q('.p-jour').animate([{ opacity: jour ? 0 : 1 }, { opacity: jour ? 1 : 0 }], o);
  dessus.querySelectorAll('.nuage').forEach((n, i) => {
    const loin = { transform: `translateX(${i % 2 ? 90 : -90}px)` }, ici = { transform: 'none' };
    n.animate(jour ? [loin, ici] : [ici, loin], o);
  });
  const duree = faireGeste(q('.abonaute'), jour ? 'saut' : 'coucou');
  setTimeout(() => dessus.remove(), duree);
}
