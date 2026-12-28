// Onglet Espace : l'abonaute, l'évènement du moment, les trophées et tout ce qui se partage.

const LIEN_APPLI = 'https://github.com/Jeremy-Tarlie/abonaute/releases/latest';
const jours = d => ({ 0: "aujourd'hui", 1: 'demain' })[ecart(d)] || `dans ${ecart(d)} jours`;

function espace() {
  const n = nombreTrophees(), o = (icone, titre, texte, faire) => h('button', { onclick: faire }, h('span', { class: 'rubrique-icone' }, dessin(icone, 22)), h('b', {}, titre), h('small', {}, texte));
  const gagnes = TROPHEES.filter(t => reglages.trophees[t[0]]).sort((a, b) => reglages.trophees[a[0]] < reglages.trophees[b[0]] ? 1 : -1), suivant = TROPHEES.find(t => !reglages.trophees[t[0]]);
  const montres = [...gagnes, ...TROPHEES.filter(t => !reglages.trophees[t[0]])].slice(0, 4);
  return [h('div', { class: 'haut' }, h('h1', {}, 'Mon espace')),
    h('section', { class: 'carte-copain' }, svg(358, 190, poussiere(46, 358, 190) + abonaute('translate(104 26) scale(1.5)', SALUE, { premier: 'coucou', humeur: humeur() }), '', ''),
      h('button', { class: 'ligne-copain', onclick: () => ouvrir('copain') }, h('span', {}, reglages.prenom ? h('b', { 'data-brut': '' }, reglages.prenom) : h('b', {}, 'Mon abonaute'), h('small', {}, 'Prénom, tenues et conseils')), dessin('suite', 20))),
    reglages.fetes && carteFete(),
    h('h2', {}, 'Trophées'),
    h('button', { class: 'carte-trophees', onclick: () => ouvrir('trophees') },
      h('span', { class: 'medailles' }, montres.map(t => h('span', { class: 'medaille' + (reglages.trophees[t[0]] ? ' gagnee' : '') }, dessin(t[3], 24)))),
      h('span', { class: 'compte-trophees' }, h('span', {}, h('b', {}, `${n} sur ${TROPHEES.length}`), h('small', {}, suivant ? `Le prochain : ${suivant[2]}` : 'Tu les as tous !')), dessin('suite', 20)),
      h('span', { class: 'jauge', 'aria-hidden': 'true' }, h('span', { style: `width:${n / TROPHEES.length * 100}%` }))),
    h('h2', {}, 'Partager'),
    h('div', { class: 'outils partages' },
      actifs().length > 0 && o('camera', 'Mon ciel', 'Ton ciel en image', partagerCiel),
      bilanDe(anneeRacontee()).total > 0 && o('sparkles', `Ton année ${anneeRacontee()}`, 'Le bilan, en images', () => ouvrir('annee')),
      actifs().length > 0 && o('users', 'Famille', 'Qui paie quoi à la maison', () => ouvrir('famille')),
      o('gift', 'Inviter un ami', "Envoie-lui le lien de l'appli", inviter))];
}

function carteFete() {
  const e = evenement();
  if (!e) {
    const p = agendaFetes().find(x => x.du > aujourdhui());
    return h('button', { class: 'carte-fete', onclick: () => ouvrir('fetes') }, h('span', { class: 'titre-fete' }, dessinMotif(p.cle, 0, 44), h('span', {}, h('small', {}, 'Prochain évènement'), h('b', {}, p.nom), h('small', {}, jours(p.du))), dessin('suite', 20)));
  }
  const L = trouves(e), fini = L.length >= CACHETTES.length;
  return h('button', { class: 'carte-fete en-cours', onclick: () => ouvrir('fetes') },
    h('span', { class: 'titre-fete' }, dessinMotif(e.cle, 0, 44), h('span', {}, h('b', {}, e.nom), h('small', {}, `Jusqu'au ${dateLongue(e.au)}`)), dessin('suite', 20)),
    h('span', { class: 'texte-fete' }, fini ? `Tout trouvé ! Tenue gagnée : ${e.tenue}` : e.chasse),
    h('span', { class: 'chasse' }, CACHETTES.map((c, i) => h('span', { class: L.includes(c) ? 'trouve' : '' }, dessinMotif(e.cle, i, 34)))),
    !fini && h('span', { class: 'texte-fete doux' }, `Trouve les 5 pour garder sa tenue : ${e.tenue}`));
}

function fetes() {
  const e = evenement(), vus = new Set();
  const L = agendaFetes().filter(x => x.au >= aujourdhui() && !vus.has(x.cle) && vus.add(x.cle));
  return [enTete('Évènements'), h('p', { class: 'sous-total' }, "Pendant un évènement, trouve les 5 objets cachés dans les onglets : sa tenue est à toi pour toujours."),
    h('div', { class: 'tenues fetes' }, L.map(x => h('div', { class: e && e.id === x.id ? 'en-cours' : '' },
      svg(100, 100, abonaute('translate(8 16) scale(.84)', SALUE, { tenue: x.cle, fige: true }), '', ''), h('b', {}, x.nom),
      h('small', {}, e && e.id === x.id ? 'En ce moment !' : jours(x.du)), h('small', { class: 'gain-fete' }, chasseFinie(x.cle) ? 'Tenue gagnée' : x.tenue))))];
}

function inviter() {
  const texte = T("J'utilise Abonaute pour suivre mes abonnements : c'est gratuit et sans compte.") + ' ' + LIEN_APPLI;
  if (peut('partager')) Android.partager(texte);
  else if (navigator.share) navigator.share({ text: texte }).catch(() => {});
  else ouvrirLien(LIEN_APPLI);
}
