// Lecture des prix publics sur internet. Seul ce fichier est téléchargé : aucun abonnement n'est envoyé,
// la comparaison se fait sur l'appareil (voir catalogue.js).

const ADRESSE_PRIX = 'https://raw.githubusercontent.com/Jeremy-Tarlie/abonaute/main/interface/js/prix.js';
let prixCherches = 0;

function chercherPrix() {
  if (!reglages.suivrePrix || Date.now() - prixCherches < 6 * 3600000) return;
  prixCherches = Date.now();
  if (peut('chercherPrix')) return Android.chercherPrix(); // la page Android n'a pas accès à internet
  if (window.fetch) fetch(ADRESSE_PRIX, { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' }).then(r => r.ok ? r.text() : '').then(prixLus).catch(() => {});
}
// Appelée aussi par Android avec le fichier téléchargé
function prixLus(texte) {
  const lu = lirePrixPublics(texte || '');
  if (!lu || lu.date <= publics.date) return;
  localStorage.setItem('prix', JSON.stringify(lu));
  garderPublics(lu);
  if (lierTarifs(abos)) enregistrer();
  if (!fenetre && ['accueil', 'detail'].includes(vue.nom) && nouveauxPrix(abos).length) afficher();
}
function demarrerPrix() {
  garderPublics(lirePrixPublics(localStorage.getItem('prix') || ''));
  if (lierTarifs(abos)) enregistrer();
  chercherPrix();
}

const phrasePrix = x => `${x.abo.nom} (${x.nom}) passe de ${enDevise(x.avant, deviseTarif(x.abo.tarif))} à ${enDevise(x.apres, deviseTarif(x.abo.tarif))}`;
const alertePrix = () => reglages.suivrePrix && nouveauxPrix(abos).slice(0, 2).map(x => h('div', { class: 'alerte info' }, dessin('coins'),
  h('span', {}, phrasePrix(x)), h('button', { onclick: () => montrerPrix(x) }, 'Voir')));
function montrerPrix(x) {
  const { abo } = x, devise = deviseTarif(abo.tarif), paye = prix(abo), change = paye !== x.apres;
  const repondre = accepter => () => { repondrePrix(x, accepter); enregistrer(); popup.close(); afficher(); };
  const popup = dialogue('petite', 'Prix changé', h('h2', {}, x.apres > x.avant ? 'Le prix augmente' : 'Le prix baisse'),
    h('p', { class: 'doux' }, `${phrasePrix(x)} par ${{ 'Par an': 'an' }[abo.rythme] || 'mois'}. `
      + (change ? `Dans l'appli, tu paies ${enDevise(paye, devise)}. Vérifie sur ton compte ${(CONNUS[x.abo.tarif.cle.split('/')[0]] || [abo.nom])[0]} : tu gardes parfois ton ancien prix quelque temps.` : "C'est déjà le prix que tu as noté.")),
    h('div', { class: 'bas' }, change ? [
      h('button', { class: 'gros accent', onclick: repondre(true) }, `Mettre ${enDevise(x.apres, devise)}`),
      h('button', { class: 'gros', onclick: repondre(false) }, `Je paie toujours ${enDevise(paye, devise)}`),
      h('button', { class: 'gros discret', onclick: () => { repondrePrix(x, true); changerStatut(abo, 'resilier'); popup.close(); afficher(); } }, 'Trop cher, je veux le résilier')]
      : h('button', { class: 'gros accent', onclick: repondre(false) }, 'OK')));
}
