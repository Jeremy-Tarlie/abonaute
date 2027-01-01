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
  let attente;
  const explication = h('p', { class: 'doux', role: 'status' }, `Abonaute ${tag.replace(/^v/, '')} est disponible. L'appli se ferme pendant l'installation, et tes abonnements sont gardés.`);
  const installer = h('button', { class: 'gros accent', onclick: () => {
    installer.disabled = true;
    installer.textContent = 'Installation…';
    explication.textContent = "Laisse l'appli ouverte : ça peut prendre une minute ou deux. Elle se fermera toute seule quand ce sera prêt, et tu pourras la rouvrir.";
    clearTimeout(attente);
    attente = setTimeout(reessayer, 200000); // Android n'a rien répondu
    Android.installerMiseAJour(tag);
  } }, 'Mettre à jour');
  const reessayer = () => { clearTimeout(attente); installer.disabled = false; installer.textContent = 'Réessayer'; };
  const popup = dialogue('petite mise-a-jour', 'Nouvelle version', scene('fusee'),
    h('h2', {}, 'Nouvelle version'),
    explication,
    h('div', { class: 'bas' }, installer, h('button', { class: 'gros', onclick: () => popup.close() }, 'Plus tard')));
  popup.arretee = annulee => {
    reessayer();
    explication.textContent = annulee ? "L'installation a été annulée. Tes abonnements n'ont pas changé." : "Ça n'a pas marché. Vérifie ta connexion, puis réessaie. Tes abonnements n'ont pas changé.";
  };
}
// Appelée par Android si l'installation est annulée ou échoue : on peut réessayer sans fermer l'appli
function miseAJourArretee(annulee) {
  if (fenetre && fenetre.arretee) fenetre.arretee(annulee);
}
