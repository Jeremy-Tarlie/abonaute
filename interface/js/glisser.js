// Faire glisser un abonnement vers la gauche montre ses boutons, sans ouvrir sa page.

let glisseOuverte = null; // une seule à la fois : la fonction qui la referme

// actions : [[texte, icône, faire, classe]]
function glissable(li, actions) {
  const bouton = li.firstChild, fermer = () => poser(0);
  const boutons = h('div', { class: 'glisse-actions' }, actions.map(([texte, icone, faire, cls]) => h('button', { class: cls, onclick: () => {
    fermer();
    if (!reglages.glisseVu) { reglages.glisseVu = true; enregistrerReglages(); }
    faire();
  } }, dessin(icone, 20), texte)));
  let x0 = null, y0 = 0, depart = 0, x = 0, tire = false, avale = false;
  const placer = n => { x = n; bouton.style.transform = boutons.style.transform = n ? `translateX(${n}px)` : ''; };
  function poser(n) {
    li.classList.add('pose');
    placer(n);
    if (n) {
      if (glisseOuverte && glisseOuverte !== fermer) glisseOuverte();
      glisseOuverte = fermer;
    } else {
      if (glisseOuverte === fermer) glisseOuverte = null;
      setTimeout(() => { if (!x && !tire) li.classList.remove('tire'); }, 240);
    }
  }
  li.classList.add('glisse');
  li.append(boutons);
  bouton.onpointerdown = e => {
    if (e.button) return;
    x0 = e.clientX; y0 = e.clientY; depart = x; tire = avale = false;
  };
  bouton.onpointermove = e => {
    if (x0 === null) return;
    const dx = e.clientX - x0;
    if (!tire) {
      if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(e.clientY - y0) * 1.3) return;
      tire = avale = true;
      li.classList.remove('pose');
      li.classList.add('tire');
      bouton.setPointerCapture(e.pointerId);
    }
    const large = boutons.offsetWidth, n = Math.min(0, depart + dx);
    placer(n < -large ? -large + (n + large) * .25 : n); // résiste au bout
  };
  const lacher = () => {
    if (x0 === null) return;
    x0 = null;
    if (!tire) return;
    tire = false;
    const large = boutons.offsetWidth, ouvre = x < (depart ? -large * .75 : -large * .3);
    if (ouvre && !depart) vibrer('cran');
    poser(ouvre ? -large : 0);
  };
  bouton.onpointerup = bouton.onpointercancel = lacher;
  // Le toucher qui termine un glissement, ou qui referme, n'ouvre pas la page
  li.addEventListener('click', e => {
    if (boutons.contains(e.target) || (!avale && !x)) return;
    e.stopPropagation();
    e.preventDefault();
    if (!avale) fermer();
    avale = false;
  }, true);
  return li;
}

// Ligne d'un abonnement en cours, avec ses boutons cachés
function avecActions(li, abo) {
  const changer = statut => () => {
    changerStatut(abo, statut);
    if (vue.nom === 'accueil') afficher(); else li.replaceWith(ligneProchaine(abo)); // garde la recherche et la position
  };
  return glissable(li, [['Modifier', 'crayon', () => ouvrir('ajout', abo.id)],
    abo.statut === 'resilier' ? ['Je le garde', 'heart', changer('')] : ['Résilier', 'scissors', changer('resilier'), 'rouge']]);
}
const astuceGlisser = () => !reglages.glisseVu && matchMedia('(pointer: coarse)').matches && h('p', { class: 'astuce' }, 'Astuce : glisse un abonnement vers la gauche pour le modifier ou le résilier.');
