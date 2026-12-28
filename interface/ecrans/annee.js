// Le bilan de l'année, raconté en quelques pages qui défilent.

// En janvier et février, on raconte l'année qui vient de finir
const anneeRacontee = () => aujourdhui().getFullYear() - (aujourdhui().getMonth() < 2 ? 1 : 0);
const bilanDe = an => bilan(abos, new Date(an, 0, 1), new Date(Math.min(new Date(an, 11, 31), aujourdhui())));
const inviterBilan = () => {
  const m = aujourdhui().getMonth(), an = anneeRacontee();
  if (reglages.bilanVu === an || !(m === 0 || (m === 11 && aujourdhui().getDate() >= 20)) || !bilanDe(an).total) return null;
  return h('div', { class: 'alerte info' }, dessin('sparkles'), h('span', {}, `Ton année ${an} est prête`), h('button', { onclick: () => ouvrir('annee') }, 'Voir'));
};

function pagesAnnee(an) {
  const b = bilanDe(an), premier = b.parAbo[0], mois = b.mois.reduce((x, y) => y.paye > x.paye ? y : x), cafes = Math.round(b.total / 2);
  const finis = abos.filter(a => a.statut === 'fini' && a.fin && a.fin.slice(0, 4) === String(an)), gagne = finis.reduce((s, a) => s + parMois(a) * 12, 0);
  const liste = actifs();
  const grand = (petit, gros, suite) => [h('p', { class: 'doux' }, petit), h('p', { class: 'total' }, gros), suite && h('p', { class: 'doux' }, suite)];
  return [
    { dessin: () => svg(390, 330, poussiere(60, 390, 330) + etoile(300, 80, 34) + abonaute('translate(70 90) scale(2.4)', OUVERT, { premier: 'coucou' })), texte: [h('h1', {}, `Ton année ${an}`), h('p', { class: 'doux' }, 'Regarde ce que ton ciel a vécu.')] },
    { dessin: () => svg(390, 250, poussiere(40, 390, 250) + etoile(195, 125, 82)), texte: grand('Tu as payé', montant(b.total), `en ${compter(b.nombre, 'prélèvement')}` + (reglages.devise === 'EUR' && !reglages.masquer && cafes > 4 ? `. C'est à peu près ${cafes} cafés à 2 €.` : '.')) },
    { dessin: () => h('div', { class: 'seul-astre' }, tuile(premier.abo, true)), texte: grand('Ton étoile la plus gourmande', premier.abo.nom, `${montant(premier.total)}, soit ${Math.round(premier.total / b.total * 100)} % de ton année.`) },
    { dessin: () => h('div', { class: 'colonnes-annee' }, b.mois.map((m, i) => h('span', { class: m === mois ? 'fort' : '', style: `--h:${mois.paye ? m.paye / mois.paye : 0};--i:${i}` }, h('i'), nomMois(m.debut)[0].toUpperCase()))), texte: grand('Ton mois le plus chargé', majuscule(nomMois(mois.debut)), `${montant(mois.paye)} prélevés.`) },
    finis.length > 0 && { dessin: () => svg(390, 330, poussiere(50, 390, 330) + '<path class="filante" d="M212 208Q268 182 300 106"/>' + etoile(306, 58, 34) + abonaute('rotate(-8 130 226) translate(24 92) scale(2.3)', OUVERT, { tient: true, premier: 'adieu' })), texte: grand(`${compter(finis.length, 'étoile')} éteinte${finis.length > 1 ? 's' : ''}`, montant(gagne), `économisés par an grâce à ${finis.map(a => a.nom).slice(0, 3).join(', ')}${finis.length > 3 ? '…' : ''}.`) },
    liste.length > 0 && { dessin: () => { const m = morceaux()[0]; return h('div', { class: 'un-ciel' }, constellation(m.abos.map(pourCiel), { h: 300, mx: 50, my: 30, poussiere: 60 })); }, texte: [h('h1', {}, nomsCiel(liste.length)), h('p', { class: 'doux' }, `Voilà ton ciel : ${compter(liste.length, 'abonnement')}, ${montant(somme(liste))} par mois.`)], partage: true }
  ].filter(Boolean);
}
function annee() {
  const an = anneeRacontee();
  if (!bilanDe(an).total) return [enTete(`Ton année ${an}`), h('p', { class: 'vide' }, "Aucun prélèvement connu cette année. Remplis « Abonné depuis » dans tes abonnements pour la compléter.")];
  if (reglages.bilanVu !== an) { reglages.bilanVu = an; enregistrerReglages(); }
  const pages = pagesAnnee(an), scene = h('div', { class: 'page-annee', 'aria-live': 'polite' }), points = pages.map(() => h('i'));
  let k = 0;
  const montrer = sens => {
    const p = pages[k];
    points.forEach((x, i) => { x.className = i <= k ? 'vu' : ''; });
    scene.replaceChildren(h('div', { class: 'scene' }, p.dessin()), h('div', { class: 'texte-annee' }, p.texte));
    suivant.textContent = k === pages.length - 1 ? 'Terminer' : 'Suivant';
    partager.hidden = !p.partage;
    animerAbonautes(scene);
    if (!sens || !mouvementPossible()) return;
    sansRisque(() => {
      bouger(scene.firstChild, [{ opacity: 0, transform: `translateX(${sens * 60}px) scale(.9)` }, { opacity: 1, transform: 'none' }], 520);
      [...scene.lastChild.children].forEach((e, i) => bouger(e, [{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], 420, 160 + i * 130));
      const gros = scene.querySelector('.total');
      if (gros && grandMouvement()) defiler(gros, 1200, 250);
    });
  };
  const aller = pas => { if (k + pas >= pages.length) return retour(); if (k + pas < 0) return; k += pas; montrer(pas); };
  const suivant = h('button', { class: 'gros accent', onclick: () => aller(1) }), partager = h('button', { class: 'gros', onclick: partagerCiel }, 'Partager mon ciel');
  scene.onclick = e => aller(e.clientX < scene.clientWidth / 3 ? -1 : k < pages.length - 1 ? 1 : 0);
  montrer(1);
  return [h('div', { class: 'haut' }, rond('fermer', 'Fermer', retour), h('div', { class: 'points-annee', 'aria-hidden': 'true' }, points)), scene, h('div', { class: 'bas' }, suivant, partager)];
}
