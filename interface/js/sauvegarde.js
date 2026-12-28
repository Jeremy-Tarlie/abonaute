// Sauvegarde dans un fichier (à la main ou automatique) et restauration.

const contenuSauvegarde = () => JSON.stringify({ appli: 'mes-abos', version: 3, abos, reglages }, null, 2);

function sauvegarder() {
  enregistrerFichier(`abonaute-${iso(aujourdhui())}.json`, contenuSauvegarde(), 'application/json');
}
function enregistrerFichier(nom, contenu, type) {
  if (peut('sauvegarder')) return Android.sauvegarder(nom, contenu);
  const url = URL.createObjectURL(new Blob([contenu], { type }));
  h('a', { href: url, download: nom }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Sauvegarde automatique dans le dossier choisi : une écriture après chaque série de changements
let attente = 0;
function sauvegarderBientot() {
  if (!peut('sauvegardeAuto')) return;
  clearTimeout(attente);
  attente = setTimeout(sauvegarderMaintenant, 1500);
}
function sauvegarderMaintenant() {
  if (!attente) return;
  clearTimeout(attente);
  attente = 0;
  if (abos.length) Android.sauvegardeAuto(`abonaute-auto-${iso(aujourdhui())}.json`, contenuSauvegarde()); // ne remplace jamais par du vide
}
// Appelée par Android : dossier choisi, ou sauvegarde écrite ou ratée
function dossierChange(nouveau) {
  if (nouveau) {
    sauvegarderBientot();
    if (vue.nom === 'parametres') afficher();
  } else if ($('etat-dossier')) $('etat-dossier').textContent = etatDossier();
}
function etatDossier() {
  const { nom, date, erreur } = JSON.parse(Android.dossierSauvegarde());
  if (!nom) return "Choisis un dossier : l'appli y écrira une copie après chaque changement, et gardera les 5 dernières.";
  return `Dossier : ${nom}. ` + (erreur ? "La dernière sauvegarde a échoué : choisis à nouveau le dossier." : date ? `Dernière sauvegarde le ${new Date(date).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}.` : 'Première sauvegarde en cours.');
}

function choisirSauvegarde() {
  if (peut('choisirSauvegarde')) return Android.choisirSauvegarde();
  const champ = h('input', { type: 'file', accept: '.json,application/json', onchange: () => champ.files[0] && champ.files[0].text().then(restaurer) });
  champ.click();
}
// Appelée par Android quand un fichier a été lu
function sauvegardeLue() {
  const texte = Android.lireSauvegarde();
  if (texte) restaurer(texte);
}
function restaurer(texte) {
  let lu, liste;
  try {
    lu = JSON.parse(texte);
    if (lu.appli !== 'mes-abos') throw new Error('autre fichier');
    liste = lu.abos.map(verifierAbo);
  } catch (e) {
    return message('Fichier illisible', "Ce fichier n'est pas une sauvegarde d'Abonaute, ou il est abîmé. Rien n'a été modifié.", 'OK');
  }
  const compte = n => compter(n, 'abonnement');
  message('Restaurer ?', `La sauvegarde contient ${compte(liste.length)}.` + (abos.length ? ` Elle remplacera ce qui est sur cet appareil (${compte(abos.length)}).` : ''), 'Restaurer', () => {
    abos = liste;
    appliquerPrixPrevus(abos);
    reglages = lireReglages(lu.reglages);
    enregistrerReglages();
    enregistrer();
    ouvrir('accueil');
  });
}
