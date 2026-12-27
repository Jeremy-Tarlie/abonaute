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
  remplacer(nom, id);
}
// Change d'écran sans garder l'actuel dans la pile
function remplacer(nom, id) {
  vue = { nom, id };
  afficher();
  window.scrollTo(0, 0);
}
function afficher() {
  const e = ECRANS[vue.nom];
  $('ecran').className = e.onglet ? '' : 'plein ' + vue.nom;
  $('ecran').replaceChildren(...e.contenu(abos.find(a => a.id === vue.id)).flat(Infinity).filter(Boolean));
  $('onglets').hidden = !e.onglet;
  $('onglets').replaceChildren(...[['accueil', 'Accueil', 'maison'], ['calendrier', 'Calendrier', 'calendrier'], ['analyse', 'Analyse', 'analyse'], ['parametres', 'Paramètres', 'reglages']]
    .map(([nom, texte, d]) => h('button', { 'aria-current': onglet === nom && 'page', onclick: () => ouvrir(nom) }, dessin(d), texte)));
  proposerMiseAJour();
}
// Appelée par le bouton Retour d'Android. Renvoie false quand il faut quitter.
function retour() {
  if (fenetre) { fenetre.close(); return true; }
  if (pile.length) {
    vue = pile.pop();
    afficher();
    window.scrollTo(0, vue.y);
  } else if (vue.nom !== 'accueil' && ECRANS[vue.nom].onglet) ouvrir('accueil');
  else return false;
  return true;
}

// Appelée par l'appli native quand une notification a été touchée : montre l'abonnement concerné
function ouvrirDepuisAndroid() {
  const id = Android.lireOuverture();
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

const ECRANS = {
  accueil: { onglet: true, contenu: accueil },
  calendrier: { onglet: true, contenu: calendrier },
  analyse: { onglet: true, contenu: analyse },
  parametres: { onglet: true, contenu: parametres },
  liste: { contenu: liste },
  constellation: { contenu: ouvrirCiel },
  detail: { contenu: detail },
  parti: { contenu: parti },
  ajout: { contenu: ajout },
  releve: { contenu: ecranReleve },
  tutoReleve: { contenu: tutoReleve },
  guide: { contenu: guide }
};

appliquerPrixPrevus(abos) && enregistrer();
appliquerTheme();
if (!guideVu()) vue = { nom: 'guide', id: 0 };
afficher();
planifier();
annoncerNouveautes();
if (peut('majAuto')) Android.majAuto(reglages.majAuto);
if (peut('lireSauvegarde')) sauvegardeLue();
if (peut('lireReleve')) releveLu();
if (peut('lireOuverture')) ouvrirDepuisAndroid();
if (peut('demanderNotifications') && guideVu() && reglages.rappels && actifs().some(a => a.rappel !== false)) Android.demanderNotifications();
chercherMiseAJour();
// Au retour dans l'appli, les dates peuvent avoir changé (sauf pendant une saisie)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    sauvegarderMaintenant();
    return;
  }
  if (!['ajout', 'releve'].includes(vue.nom) && appliquerPrixPrevus(abos)) enregistrer();
  planifier();
  chercherMiseAJour();
  if (!['ajout', 'liste', 'guide', 'releve'].includes(vue.nom)) afficher();
});
