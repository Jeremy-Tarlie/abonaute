// Accueil, constellation en grand et vue par groupe.

let parGroupe = false; // accueil : groupes au lieu du ciel

const boutonPlus = () => rond('plus', 'Ajouter un abonnement', () => ouvrir('ajout'), 'accent');
const pourCiel = abo => ({ nom: abo.nom, prix: montantDe(abo), taille: parMois(abo), couleur: vive(abo) });

// Répartit les abonnements, du prochain au dernier, dans les constellations du ciel
function morceaux() {
  const tous = actifs().sort(parDate);
  let debut = 0;
  return decouper(tous.length).map((n, k) => ({ n, k, nom: nomCiel(n), abos: tous.slice(debut, debut += n) }));
}

function sousPrix(abo) {
  if (abo.statut === 'resilier') return h('small', { class: 'rouge' }, 'À résilier');
  if (enPause(abo)) return 'en pause';
  const rythme = abo.rythme === 'Par mois' ? '' : abo.rythme.toLowerCase();
  return abo.partage ? [rythme, 'ta part'].filter(Boolean).join(', ') : rythme;
}
function ligneProchaine(abo) {
  const d = prochaine(abo);
  const essai = abo.essai && lire(abo.essai) > aujourdhui();
  return avecActions(ligne(abo, h('small', {}, (d ? dans(d) : 'Date à compléter') + (essai ? ', essai gratuit' : '')), montantDe(abo), sousPrix(abo)), abo);
}

// Notifications bloquées par le téléphone alors que des rappels sont attendus
const rappelsBloques = () => peut('notificationsPermises') && reglages.rappels && !Android.notificationsPermises();
const alerteRappels = () => rappelsBloques() && actifs().some(a => a.rappel !== false) && h('div', { class: 'alerte' }, dessin('cloche'),
  h('span', {}, `${SYSTEME} bloque les notifications : tu ne recevras aucun rappel.`),
  h('button', { onclick: () => Android.reglerNotifications() }, 'Régler'));
function alerteTaux() {
  const manquants = tauxManquants();
  return manquants.length > 0 && h('div', { class: 'alerte' }, dessin('analyse'),
    h('span', {}, `Les abonnements en ${manquants.join(' et ')} ne sont pas comptés : il manque le taux de change.`),
    h('button', { onclick: () => { rubriquesOuvertes.add('argent'); ouvrir('parametres'); } }, 'Régler'));
}

function accueil() {
  const haut = h('div', { class: 'haut' }, h('h1', {}, 'Abonaute'), abos.length > 1 && rond('loupe', 'Chercher un abonnement', () => ouvrir('liste', { chercher: true })), boutonPlus());
  if (!abos.length) {
    return [haut, h('div', { class: 'scene' }, svg(390, 380, poussiere(60, 390, 380) + `<g transform="translate(0 20)">${pointilles(20, 390, 250, 30, 20)}</g>` + abonaute('translate(115 190) scale(1.6)', SALUE, { humeur: humeur() }))),
      h('div', { class: 'vide' }, h('h2', {}, 'Ton ciel est vide'),
        h('p', {}, "Ajoute un premier abonnement pour allumer l'Étoile polaire. Chaque ajout dessine une nouvelle constellation."),
        h('button', { class: 'gros accent', onclick: () => ouvrir('ajout') }, 'Ajouter un abonnement'),
        h('button', { class: 'gros', onclick: () => ouvrir('tutoReleve') }, 'Importer un relevé de banque'),
        h('button', { class: 'gros', onclick: choisirSauvegarde }, 'Restaurer une sauvegarde'))];
  }
  const liste = actifs().sort(parDate);
  const total = somme(liste);
  const urgent = liste.filter(a => a.statut === 'resilier');
  const parAn = reglages.total === 'an';
  const reste = reglages.budget - total;
  const semaine = liste.filter(a => prochaine(a) && ecart(prochaine(a)) <= 7);
  const calme = !urgent[0] && !nouveauxPrix(abos).length && !prixAppliques(abos).length;
  const basculer = oui => () => { parGroupe = oui; afficher('surplace'); };
  return [haut,
    h('p', { class: 'total' }, montant(parAn ? total * 12 : total)),
    h('p', { class: 'sous-total' }, `${parAn ? 'par an' : 'par mois'}, ${compter(liste.length, 'abonnement')}`),
    reglages.budget > 0 && h('div', { class: 'budget' + (reste < -.004 ? ' depasse' : '') },
      h('div', { class: 'jauge', 'aria-hidden': 'true' }, h('span', { style: `width:${Math.min(100, total / reglages.budget * 100)}%` })),
      reste < -.004 ? `Maximum dépassé de ${montant(-reste)} par mois` : `Il reste ${montant(Math.max(0, reste))} sur ton maximum de ${montant(reglages.budget)} par mois`),
    alerteTaux(),
    alerteRappels(),
    urgent[0] && h('div', { class: 'alerte' }, dessin('cloche'),
      h('span', {}, `Résilie ${urgent[0].nom}` + (prochaine(urgent[0]) ? ` avant le ${dateLongue(prochaine(urgent[0]))}` : '') + (urgent.length > 1 ? `, et ${urgent.length - 1} autre${urgent.length > 2 ? 's' : ''}` : '')),
      h('button', { onclick: () => ouvrir('detail', urgent[0].id) }, 'Voir')),
    alertePrix(),
    alerteEngagement(),
    inviterBilan() || (calme && alerteSauvegarde()), // une seule demande à la fois
    liste.length > 0 && !parGroupe && ciel(),
    liste.length > 0 && h('div', { class: 'choix' }, [['Constellation', false], ['Par groupe', true]]
      .map(([texte, oui]) => h('button', { 'aria-pressed': String(parGroupe === oui), onclick: basculer(oui) }, texte))),
    liste.length > 0 && parGroupe && groupes(liste),
    liste.length > 0 && !parGroupe && [
      h('h2', {}, semaine.length ? 'Cette semaine' : 'Prochains prélèvements'),
      h('ul', { class: 'traits' }, (semaine.length ? semaine : liste).slice(0, 3).map(ligneProchaine)),
      astuceGlisser()],
    !nouveauxPrix(abos).length && questionUsage(),
    !liste.length && h('p', { class: 'vide' }, 'Toutes tes étoiles sont éteintes : aucun abonnement en cours.'),
    h('button', { class: 'lien', onclick: () => ouvrir('liste') }, liste.length > 1 ? `Voir les ${liste.length} abonnements` : 'Voir la liste')
  ];
}

// Le ciel de l'accueil : une grande figure, ou plusieurs quand il y a plus de 23 abonnements
function ciel() {
  const m = morceaux();
  if (m.length === 1) {
    return h('div', { class: 'un-ciel' },
      constellation(m[0].abos.map(pourCiel), { noms: 3, poussiere: 45, toucher: (i, p) => plonger(m[0].abos[i], p), titre: `${m[0].nom} : ${compter(m[0].n, 'abonnement')}` }),
      h('p', {}, m[0].nom));
  }
  return h('div', { class: 'cieux' }, m.map(({ n, k, nom, abos }) => h('button', { class: !k || (k === m.length - 1 && k % 2) ? 'large' : '', onclick: () => ouvrir('constellation', k) },
    constellation(abos.map(pourCiel), !k ? { l: 350, h: 220, z: .8, mx: 20, my: 20 } : { l: 168, h: 120, z: .5, mx: 16, my: 14, sansJaune: true }),
    h('b', {}, nom), h('small', {}, compter(n, 'abonnement')))));
}

function groupes(liste) {
  const par = {};
  liste.forEach(a => (par[groupeDe(a)] = par[groupeDe(a)] || []).push(a));
  return h('div', { class: 'groupes' }, Object.entries(par).sort((a, b) => somme(b[1]) - somme(a[1])).map(([nom, siens]) => {
    const n = decouper(siens.length)[0];
    return h('button', { onclick: () => ouvrir('liste', { groupe: nom }) },
      constellation(siens.slice(0, n).map(pourCiel), { l: 150, h: 96, mx: 22, my: 16, z: .7, sansJaune: true }),
      h('b', {}, nom), h('small', {}, `${nomsCiel(siens.length)}, ${compter(siens.length, 'étoile')}`), h('strong', {}, montant(somme(siens))),
      reglages.budgets[nom] > 0 && h('span', { class: 'budget' + (somme(siens) > reglages.budgets[nom] + .004 ? ' depasse' : '') }, h('div', { class: 'jauge', 'aria-hidden': 'true' }, h('span', { style: `width:${Math.min(100, somme(siens) / reglages.budgets[nom] * 100)}%` })), `sur ${montant(reglages.budgets[nom])}`));
  }));
}

// Une constellation en grand, quand le ciel en contient plusieurs
function ouvrirCiel() {
  const m = morceaux();
  if (!m.length) return [h('div', { class: 'haut' }, rond('retour', 'Retour', retour), h('h1', {}, 'Ciel vide'))];
  const k = Math.min(vue.id, m.length - 1), c = m[k];
  const aller = pas => { if (m[k + pas]) remplacer('constellation', k + pas, pas > 0 ? 'avant' : 'arriere'); };
  let x0 = null, y0 = 0;
  return [
    h('div', { class: 'haut' }, rond('retour', 'Retour', retour), h('h1', {}, c.nom)),
    h('p', { class: 'sous-total' }, k ? compter(c.n, 'abonnement') : `Tes ${c.n} prochains prélèvements`),
    h('div', { class: 'un-ciel', ontouchstart: e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, ontouchend: e => {
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) aller(dx < 0 ? 1 : -1);
    } }, constellation(c.abos.map(pourCiel), { h: 330, noms: 2, mx: 50, my: 34, poussiere: 50, sansJaune: k > 0, toucher: (i, p) => plonger(c.abos[i], p), titre: `${c.nom} : ${compter(c.n, 'abonnement')}` })),
    m.length > 1 && h('div', { class: 'pages' },
      h('button', { class: 'rond', 'aria-label': 'Constellation précédente', disabled: !k && '', onclick: () => aller(-1) }, dessin('retour')),
      h('span', { role: 'img', 'aria-label': `Constellation ${k + 1} sur ${m.length}` }, m.map((_, i) => h('i', { class: i === k ? 'ici' : '' }))),
      h('button', { class: 'rond', 'aria-label': 'Constellation suivante', disabled: k === m.length - 1 && '', onclick: () => aller(1) }, dessin('suite'))),
    h('ul', { class: 'traits' }, c.abos.map(ligneProchaine))
  ];
}
