// Navigation et démarrage. À charger en dernier : chaque écran a son fichier.

let vue = { nom: reglages.demarrage };
let onglet = reglages.demarrage;
let pile = []; // écrans à retrouver avec Retour, avec leur position
let fenetre = null; // fenêtre ouverte par-dessus l'écran

function ouvrir(nom, id) {
  if (ECRANS[nom].onglet) {
    onglet = nom;
    pile = [];
  } else pile.push(Object.assign({}, vue, { y: window.scrollY }));
  remplacer(nom, id, ECRANS[nom].onglet ? 'fondu' : 'avant');
}
// Change d'écran sans garder l'actuel dans la pile
function remplacer(nom, id, mouvement = 'fondu') {
  vue = { nom, id };
  afficher(mouvement);
  window.scrollTo(0, 0);
}
// mouvement : 'avant', 'arriere', 'fondu' ou 'surplace' (seuls les dessins bougent). Sans lui, rien ne bouge : c'est un simple rafraîchissement.
let finMouvement;
function afficher(mouvement) {
  const e = ECRANS[vue.nom];
  retirerPassages();
  $('ecran').className = e.onglet ? '' : 'plein ' + vue.nom;
  clearTimeout(finMouvement);
  if (mouvement) {
    $('ecran').classList.add('entree', mouvement);
    // Ensuite, ce qui est redessiné dans l'écran (recherche, graphique…) ne doit plus bouger
    finMouvement = setTimeout(() => $('ecran').classList.remove('entree', mouvement), 1800);
  }
  $('onglets').className = mouvement === 'fondu' ? 'change' : '';
  $('ecran').replaceChildren(...e.contenu(abos.find(a => a.id === vue.id)).flat(Infinity).filter(Boolean));
  $('onglets').hidden = !e.onglet;
  $('onglets').replaceChildren(...[['accueil', 'Accueil', 'maison'], ['calendrier', 'Calendrier', 'calendrier'], ['analyse', 'Analyse', 'analyse'], ['espace', 'Espace', 'espace'], ['parametres', 'Paramètres', 'reglages']]
    .map(([nom, texte, d]) => h('button', { 'aria-current': onglet === nom && 'page', onclick: () => ouvrir(nom) }, dessin(d), texte)));
  sansRisque(inviterAbonaute);
  animerAbonautes($('ecran'));
  sansRisque(lancerFilantes);
  sansRisque(habillerCiel);
  sansRisque(decorer);
  sansRisque(cacher);
  sansRisque(marquerOnglet);
  if (mouvement) {
    mesurerFluidite();
    if (grandMouvement() && vue.nom === 'calendrier') sansRisque(() => pluie(mouvement));
    if (grandMouvement() && vue.nom === 'analyse') sansRisque(courir);
  }
  proposerMiseAJour();
  if (['accueil', 'parti', 'espace'].includes(vue.nom)) feterTrophees();
}
// Appelée par le bouton Retour d'Android. Renvoie false quand il faut quitter.
function retour() {
  if (fenetre) { fenetre.close(); return true; }
  if (pile.length) {
    const abo = vue.nom === 'detail' && abos.find(a => a.id === vue.id);
    vue = pile.pop();
    const revenir = mouvement => { afficher(mouvement); window.scrollTo(0, vue.y); };
    if (!abo || !remonter(abo, revenir)) revenir('arriere');
  } else if (vue.nom !== 'accueil' && ECRANS[vue.nom].onglet) ouvrir('accueil');
  else return false;
  return true;
}

// Appelée par l'appli native quand une notification a été touchée : montre l'abonnement concerné
function ouvrirDepuisAndroid() {
  const id = Android.lireOuverture();
  if (id === '+' && !['ajout', 'releve', 'guide'].includes(vue.nom)) { if (fenetre) fenetre.close(); ouvrir('ajout'); return; } // bouton du widget
  if (!abos.some(a => a.id === id) || ['ajout', 'releve', 'guide'].includes(vue.nom)) return; // ne pas perdre une saisie
  if (fenetre) fenetre.close();
  ouvrir('accueil');
  ouvrir('detail', id);
}
// Appelées par Android : réponse à la demande de notifications, passage du téléphone en mode nuit
function notificationsChangees() {
  if (!fenetre && ['accueil', 'parametres', 'detail'].includes(vue.nom)) afficher();
}
const themeChange = () => {
  if (reglages.theme !== 'auto') return;
  appliquerTheme();
  planifier(); // le widget change aussi de couleurs
};
nuitSysteme.addEventListener('change', themeChange);

// Boutons touchés sous une notification, sans ouvrir l'appli : [{ id, faire, jour }]
function actionsLues(rafraichir) {
  if (!peut('lireActions')) return;
  let change = false;
  JSON.parse(Android.lireActions() || '[]').forEach(({ id, faire, jour: le }) => {
    const abo = abos.find(a => a.id === id);
    if (!abo || abo.statut === 'fini' || !['fini', 'resilier'].includes(faire)) return;
    changerStatut(abo, faire);
    if (faire === 'fini' && estDate(le) && le < abo.fin) abo.fin = le;
    change = true;
  });
  if (change) enregistrer();
  if (change && rafraichir && !fenetre && !['ajout', 'releve', 'lettre'].includes(vue.nom)) afficher();
}

const ECRANS = {
  accueil: { onglet: true, contenu: accueil },
  calendrier: { onglet: true, contenu: calendrier },
  analyse: { onglet: true, contenu: analyse },
  espace: { onglet: true, contenu: espace },
  parametres: { onglet: true, contenu: parametres },
  fetes: { contenu: fetes },
  liste: { contenu: liste },
  constellation: { contenu: ouvrirCiel },
  detail: { contenu: detail },
  simulateur: { contenu: simulateur },
  annee: { contenu: annee },
  trophees: { contenu: trophees },
  pistes: { contenu: pistes },
  famille: { contenu: famille },
  copain: { contenu: copain },
  lettre: { contenu: lettre },
  parti: { contenu: parti },
  ajout: { contenu: ajout },
  releve: { contenu: ecranReleve },
  tutoReleve: { contenu: tutoReleve },
  guide: { contenu: guide }
};

traduirePage();
actionsLues();
appliquerPrixPrevus(abos) && enregistrer();
lirePrixGardes();
preparerRappelSauvegarde();
appliquerTheme();
jugerDemarrage();
if (!guideVu()) vue = { nom: 'guide', id: 0 };
afficher('fondu');
planifier();
annoncerNouveautes();
if (peut('majAuto')) Android.majAuto(reglages.majAuto);
if (peut('lireSauvegarde')) sauvegardeLue();
if (peut('lireReleve')) releveLu();
if (peut('lireOuverture')) ouvrirDepuisAndroid();
if (peut('demanderNotifications') && guideVu() && reglages.rappels && actifs().some(a => a.rappel !== false)) Android.demanderNotifications();
chercherMiseAJour();
chercherPrix();
// Au retour dans l'appli, les dates peuvent avoir changé (sauf pendant une saisie)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    sauvegarderMaintenant();
    return;
  }
  reveiller();
  if (!['ajout', 'releve'].includes(vue.nom)) actionsLues();
  if (!['ajout', 'releve'].includes(vue.nom) && appliquerPrixPrevus(abos)) enregistrer();
  planifier();
  chercherMiseAJour();
  chercherPrix();
  if (!['ajout', 'liste', 'guide', 'releve', 'lettre', 'simulateur', 'annee'].includes(vue.nom)) afficher();
});
