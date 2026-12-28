// Guide de la première ouverture. On peut le revoir depuis Paramètres, puis Aide.

const guideVu = () => localStorage.getItem('guide') === 'vu';
function finirGuide(suite) {
  localStorage.setItem('guide', 'vu');
  localStorage.setItem('nouveautes', NOUVEAUTES[0].version); // rien de nouveau pour qui découvre l'appli
  ouvrir('accueil');
  if (suite) ouvrir(suite);
}

const astreSvg = (x, y, r, c) => cercle(x, y, r + 7, `fill="${c}" opacity=".32"`) + cercle(x, y, r, 'class="etoile"');
const deuxLignes = (x, y, a, b) => `<text class="grand" x="${x}" y="${y}">${a}</text><text class="doux" x="${x}" y="${y + 20}">${b}</text>`;
// Exemples dessinés avec les mêmes outils que l'appli
const exemple = { nom: 'Basic-Fit', icone: 'sport', couleur: '#ff9f45' };
const faux = n => Array.from({ length: n }, (_, i) => ({ nom: '', prix: '', taille: [10, 30, 91, 15, 49, 15, 27, 62][i % 8], couleur: ['#4fc38a', '#7fb2ff', '#ffd25e', '#ff6b5e', '#ff9f45', '#f07ab0'][i % 6] }));
const petitCiel = n => h('figure', { class: n > 9 ? 'large' : '' }, constellation(faux(n), n > 9 ? { l: 300, h: 180, z: .75, mx: 22, my: 20 } : { l: 160, h: 110, z: .75, mx: 24, my: 24 }),
  h('figcaption', {}, h('b', {}, nomCiel(n)), h('small', {}, compter(n, 'abonnement'))));
const etape = (n, ...contenu) => h('div', { class: 'etape' }, h('b', { 'aria-hidden': 'true' }, String(n)), h('div', {}, contenu));
const case_ = (nom, valeur) => h('p', { class: 'champ' }, nom, h('span', {}, valeur));

const ETAPES = [
  { titre: 'Un abonnement, une étoile', texte: "Chaque abonnement que tu ajoutes allume une étoile. En la regardant, tu sais déjà beaucoup de choses.",
    visuel: () => svg(350, 380, etoile(64, 48, 34) + deuxLignes(130, 44, 'Étoile brillante', 'Ton prochain prélèvement')
      + astreSvg(64, 146, 22, '#7fb2ff') + deuxLignes(130, 142, 'Grosse étoile', 'Un abonnement cher')
      + astreSvg(64, 238, 7, '#7fb2ff') + deuxLignes(130, 234, 'Petite étoile', 'Un abonnement pas cher')
      + cercle(64, 328, 30, 'fill="#f07ab0" opacity=".45"') + cercle(64, 328, 14, 'class="etoile"') + deuxLignes(130, 324, 'Couleur autour', 'Celle que tu choisis')) },
  { titre: 'Ton ciel grandit', texte: "Ton nombre d'abonnements choisit la constellation. Ce sont de vraies constellations, et elles changent quand tu ajoutes ou résilies.",
    visuel: () => h('div', { class: 'cieux exemples' }, petitCiel(1), petitCiel(5), petitCiel(20)) },
  { titre: 'Touche le + pour ajouter', texte: "Le bouton rond est en haut à droite de l'accueil. C'est lui qui ajoute un abonnement.",
    visuel: () => h('div', { class: 'faux-ecran' }, h('b', {}, 'Abonaute'), h('p', { class: 'total' }, enDevise(0)), h('p', { class: 'sous-total' }, 'par mois, 0 abonnement'),
      svg(350, 330, '<circle class="jaune" cx="302" cy="48" r="26"/><path class="signe" d="M302 40V56M294 48H310"/><circle class="fleche" cx="302" cy="48" r="38"/><path class="fleche" d="M226 214Q290 184 302 100M288 114L302 97L315 113"/>' + abonaute('translate(92 160) scale(1.7)', SALUE, { premier: 'saut' }))) },
  { titre: 'Remplis la fiche', texte: "Le prix, le rythme et le nom suffisent. Le jour est déjà réglé sur aujourd'hui : change-le si tu es prélevé un autre jour.",
    visuel: () => h('div', { class: 'etapes' },
      etape(1, case_('Prix', enDevise(24.99))),
      etape(2, h('div', { class: 'rythmes' }, h('div', { class: 'choix' }, RYTHMES.map(([, nom], i) => h('span', { class: i === 1 ? 'choisi' : '' }, nom))))),
      etape(3, case_('Nom', 'Basic-Fit')),
      etape(4, case_('Jour du prélèvement', "Aujourd'hui")),
      etape(5, h('p', { class: 'choix-logo' }, tuile(exemple), 'Logo et couleur'))) },
  { titre: 'Touche une étoile', texte: "Tu y vois le prochain prélèvement et ce que l'abonnement te coûte sur un an. Tu veux arrêter ? Marque-le « à résilier », puis « résilié » quand c'est fait.",
    visuel: () => [h('div', { class: 'etoile-exemple' }, svg(350, 150, '<path class="trait" stroke-width="2.5" d="M24 118L175 74L326 30"/>' + astreSvg(24, 118, 6, '#5fd0dc') + astreSvg(326, 30, 6, '#c9b0ff') + '<circle class="anneau" cx="175" cy="74" r="56"/>'), tuile(exemple, true)),
      h('ul', { class: 'infos' }, [['Basic-Fit', enDevise(24.99)], ['Prochain prélèvement', '8 janvier'], ['Coût sur un an', enDevise(24.99 * 13)]].map(([a, b]) => h('li', {}, h('span', { class: 'doux' }, a), h('b', {}, b)))),
      h('p', { class: 'gros accent factice' }, 'Je veux le résilier')] },
  { titre: 'Quatre pages, en bas', texte: "La barre du bas est là sur les pages principales. Touche un nom pour changer de page.",
    visuel: () => h('ul', { class: 'infos onglets' }, [['maison', 'Accueil', 'Ton ciel et ton total par mois'], ['calendrier', 'Calendrier', 'Les jours où tu es prélevé'], ['analyse', 'Analyse', "Ce que tu as payé, par mois ou par année"], ['reglages', 'Paramètres', rappelsPossibles ? 'Thème, rappels, sauvegarde' : 'Thème, monnaie, sauvegarde']]
      .map(([d, a, b]) => h('li', {}, h('i', {}, dessin(d, 25)), h('span', {}, h('b', {}, a), h('small', {}, b))))) },
  { titre: 'Sois prévenu à temps', texte: () => `Abonaute te prévient ${avant()}${/avant$/.test(avant()) ? '' : ' de'} chaque prélèvement. Ton appareil peut te demander ton accord. Tu pourras tout changer dans Paramètres.`,
    visuel: () => [svg(350, 210, poussiere(24, 350, 210, [[90, 0, 260, 210]]) + abonaute('translate(75 0) scale(2)', SALUE, { premier: 'dodo' })),
      h('div', { class: 'notification' }, h('small', {}, `Abonaute, à ${reglages.heure} h`), h('b', {}, `Basic-Fit : ${enDevise(24.99)}`), 'Prélèvement prévu le 8 janvier.')] }
].slice(0, rappelsPossibles ? undefined : -1); // la dernière étape active les rappels

function guide() {
  const k = vue.id, n = ETAPES.length;
  if (k === 0) return [
    h('div', { class: 'scene' }, svg(390, 390, poussiere(70, 390, 390) + '<path class="trait" stroke-width="2.5" d="M60 150L130 92L214 120L300 70"/>' + astreSvg(60, 150, 7, '#5fd0dc') + astreSvg(130, 92, 9, '#f07ab0') + astreSvg(214, 120, 7, '#ff9f45') + etoile(300, 70, 26) + abonaute('translate(65 128) scale(2.6)', OUVERT, { premier: 'coucou' }))),
    h('div', { class: 'vide' }, h('h1', {}, 'Bienvenue dans Abonaute'),
      h('p', {}, 'Vois tout ce que tu paies chaque mois' + (rappelsPossibles ? ', et sois prévenu avant chaque prélèvement.' : ', et quand tu seras prélevé.')),
      h('p', { class: 'petit' }, 'Tes abonnements restent sur cet appareil.')),
    h('div', { class: 'bas' },
      h('button', { class: 'gros accent', onclick: () => ouvrir('guide', 1) }, `Découvrir en ${n} étapes`),
      h('button', { class: 'gros discret neutre', onclick: () => finirGuide() }, 'Passer le guide'))];
  if (k > n) return [
    h('div', { class: 'scene' }, svg(390, 400, poussiere(70, 390, 400) + '<path class="filante" d="M221 224Q282 204 300 152"/>' + etoile(302, 94, 44) + abonaute('rotate(-8 130 270) translate(30 130) scale(2.5)', OUVERT, { tient: true }))),
    h('div', { class: 'vide' }, h('h1', {}, abos.length ? 'Ton ciel est prêt' : "À toi d'allumer le ciel"),
      h('p', {}, abos.length ? 'Tes abonnements sont déjà là, chacun avec son étoile.' : "Ajoute ton premier abonnement : il allumera l'Étoile polaire."),
      h('p', { class: 'petit' }, 'Pour relire ce guide : Paramètres, puis Aide.')),
    h('div', { class: 'bas' }, abos.length
      ? h('button', { class: 'gros accent', onclick: () => finirGuide() }, 'Voir mon ciel')
      : [h('button', { class: 'gros accent', onclick: () => finirGuide('ajout') }, 'Ajouter mon premier abonnement'), h('button', { class: 'gros discret neutre', onclick: () => finirGuide() }, 'Plus tard')])];

  const e = ETAPES[k - 1], dernier = k === n && rappelsPossibles, suivant = () => ouvrir('guide', k + 1);
  return [
    h('div', { class: 'progression' },
      h('div', {}, h('p', {}, `Étape ${k} sur ${n}`), h('div', { 'aria-hidden': 'true' }, ETAPES.map((_, i) => h('i', { class: i < k ? 'fait' : '' })))),
      h('button', { onclick: dernier ? suivant : () => finirGuide() }, dernier ? 'Plus tard' : 'Passer')),
    h('div', { class: 'visuel' }, e.visuel()),
    h('h1', {}, e.titre),
    h('p', { class: 'explication' }, typeof e.texte === 'function' ? e.texte() : e.texte),
    h('div', { class: 'deux tiers' },
      h('button', { class: 'gros', onclick: retour }, 'Retour'),
      h('button', { class: 'gros accent', onclick: () => {
        if (dernier) {
          reglages.rappels = true;
          enregistrerReglages();
          if (peut('demanderNotifications')) Android.demanderNotifications();
        }
        suivant();
      } }, dernier ? 'Activer les rappels' : 'Suivant'))
  ];
}
