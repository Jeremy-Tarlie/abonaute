// Recherche et installation des nouvelles versions.

let nouvelle = ''; // version à proposer dès que l'écran est libre
let plusTard = ''; // version refusée, plus proposée jusqu'au prochain lancement
let cherchee = 0; // heure de la dernière recherche de mise à jour

function chercherMiseAJour() {
  if (!peut('chercherMiseAJour') || Date.now() - cherchee < 3600000) return;
  cherchee = Date.now();
  Android.chercherMiseAJour();
}
// Appelée par Android ; insister quand une notification vient de l'annoncer
function miseAJourTrouvee(tag, insister) {
  if (tag === plusTard && !insister) return;
  nouvelle = tag;
  proposerMiseAJour();
}
// Attend la fin d'une saisie ou la fermeture d'une fenêtre : l'installation ferme l'appli
function proposerMiseAJour() {
  if (!nouvelle || fenetre || ['ajout', 'guide', 'releve'].includes(vue.nom)) return;
  const tag = nouvelle;
  nouvelle = '';
  plusTard = tag;
  const installer = h('button', { class: 'gros accent', onclick: () => {
    installer.disabled = true;
    installer.textContent = 'Téléchargement…';
    Android.installerMiseAJour(tag);
  } }, 'Mettre à jour');
  const popup = dialogue('petite mise-a-jour', 'Nouvelle version',
    h('h2', {}, 'Nouvelle version'),
    h('p', { class: 'doux' }, `Abonaute ${tag.replace(/^v/, '')} est disponible. L'appli se ferme pendant l'installation, et tes abonnements sont gardés.`),
    h('div', { class: 'bas' }, installer, h('button', { class: 'gros', onclick: () => popup.close() }, 'Plus tard')));
}
// Appelée par Android si l'installation est annulée ou échoue
function miseAJourArretee(annulee) {
  if (!fenetre || !fenetre.classList.contains('mise-a-jour')) return;
  fenetre.close();
  if (annulee) return;
  plusTard = '';
  cherchee = 0;
  message('Mise à jour impossible', "Vérifie ta connexion, puis rouvre l'appli pour réessayer. Tes abonnements n'ont pas changé.", 'OK');
}
