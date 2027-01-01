// Étoiles filantes du ciel : de temps en temps, il en passe une. Touchée, elle se brise.

function lancerFilantes() {
  const ciel = $('ecran').querySelector('.un-ciel');
  if (!ciel || !mouvementPossible()) return;
  const zone = h('div', { class: 'filantes', 'aria-hidden': 'true' });
  ciel.append(zone);
  const attendre = court => setTimeout(passer, (court ? 12000 : leger ? 90000 : 60000) + Math.random() * (court ? 18000 : 60000));
  const passer = () => {
    if (!zone.isConnected) return; // on a changé d'écran
    if (!document.hidden && !calme() && !mouvementsReduits.matches && !document.querySelector('.passage')) sansRisque(() => filer(zone));
    attendre(false);
  };
  attendre(true);
}

function filer(zone) {
  const large = zone.clientWidth, haut = zone.clientHeight, sens = Math.random() < .5 ? 1 : -1;
  const x0 = sens > 0 ? -90 : large + 90, x1 = sens > 0 ? large + 130 : -130, y0 = haut * (.02 + Math.random() * .4), y1 = y0 + haut * (.25 + Math.random() * .3);
  const angle = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI;
  // La zone à toucher couvre aussi la traînée : le doigt arrive toujours un peu après l'étoile
  const rare = Math.random() < .12 && ['#ff8fc8', '#6fe3e1', '#a9f08a'][Math.floor(Math.random() * 3)]; // de couleur, une sur huit
  const e = h('div', { class: 'filante-ciel' + (rare ? ' rare' : ''), style: rare ? `--rare:${rare}` : '' }, h('i', { style: `transform:rotate(${angle}deg)` }), svg(76, 76, etoile(38, 38, 8), '', ''));
  zone.append(e);
  const vol = e.animate([{ transform: `translate(${x0}px,${y0}px)` }, { transform: `translate(${x1}px,${y1}px)` }], { duration: 1400 + Math.random() * 400, easing: 'linear', fill: 'both' });
  vol.onfinish = () => e.remove();
  e.onpointerdown = () => {
    e.onpointerdown = null;
    vol.pause();
    vibrer('bris');
    sansRisque(() => briser(e));
    reglages.filantes++;
    if (rare) reglages.rares++;
    setTimeout(() => { enregistrerReglages(); feterTrophees(); }, 1300); // après l'éclat, pour ne pas le saccader
    setTimeout(() => e.remove(), 1200);
  };
}

function briser(e) {
  e.replaceChildren();
  const jeter = (dessin, images, duree, attente = 0) => { e.append(dessin); dessin.animate(images, { duration: duree, delay: attente, easing: 'cubic-bezier(.15,.7,.5,1)', fill: 'both' }); };
  // Les quatre branches se séparent, tournent et retombent
  for (let i = 0; i < 4; i++) {
    const a = (i * 90 - 45) * Math.PI / 180, d = 34 + Math.random() * 22, dx = Math.cos(a) * d, dy = Math.sin(a) * d, tour = (i % 2 ? 1 : -1) * (160 + Math.random() * 200);
    const morceau = svg(76, 76, `<path class="jaune" transform="translate(38 38) rotate(${i * 90})" d="M0 0L0 -12Q1.8 -1.8 12 0z"/>`, '', '');
    jeter(morceau, [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.25)', opacity: 1, offset: .1 }, { transform: `translate(${dx}px,${dy}px) rotate(${tour * .6}deg) scale(1)`, opacity: 1, offset: .55 }, { transform: `translate(${dx * 1.35}px,${dy + 62}px) rotate(${tour}deg) scale(.3)`, opacity: 0 }], 1050);
  }
  // Onde de choc et poussière d'étoile
  jeter(h('i', { class: 'choc-filante' }), [{ transform: 'scale(.2)', opacity: 1 }, { transform: 'scale(1.9)', opacity: 0 }], 520, 60);
  for (let i = 0, n = leger ? 6 : 16; i < n; i++) {
    const a = i / n * 2 * Math.PI + Math.random() * .4, d = 36 + Math.random() * 56, dx = Math.cos(a) * d, dy = Math.sin(a) * d;
    jeter(h('i', { class: 'eclat-filante' + (i % 3 ? '' : ' blanc') }), [{ transform: 'scale(.4)', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) scale(${.7 + Math.random() * .7})`, opacity: 1, offset: .6 }, { transform: `translate(${dx * 1.15}px,${dy + 34}px) scale(0)`, opacity: 0 }], 750 + Math.random() * 300, 60);
  }
}
