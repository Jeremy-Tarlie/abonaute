// Lecture des prix publics et des taux de change sur internet. Seuls ces deux fichiers sont téléchargés : aucun abonnement n'est envoyé,
// la comparaison se fait sur l'appareil (voir catalogue.js).

const ADRESSE = 'https://raw.githubusercontent.com/Jeremy-Tarlie/abonaute/main/interface/js/';
let prixCherches = 0;

function chercherPrix() {
  if (!(reglages.suivrePrix || reglages.tauxAuto) || Date.now() - prixCherches < 6 * 3600000) return;
  prixCherches = Date.now();
  if (peut('chercherPrix')) return Android.chercherPrix(); // la page Android n'a pas accès à internet
  const lire = (fichier, suite) => fetch(ADRESSE + fichier, { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' }).then(r => r.ok ? r.text() : '').then(suite).catch(() => {});
  if (!window.fetch) return;
  if (reglages.suivrePrix) lire('prix.js', prixLus);
  if (reglages.tauxAuto) lire('taux.js', tauxLus);
}
// Appelées aussi par Android avec les fichiers téléchargés
function tauxLus(texte) {
  const lu = lireTauxPublics(texte || '');
  if (!lu || lu.date <= tauxPublics.date) return;
  localStorage.setItem('taux', JSON.stringify(lu));
  garderTaux(lu);
  if (!reglages.tauxAuto || !abos.some(a => deviseDe(a) !== reglages.devise)) return;
  planifier(); // le widget montre aussi le total
  if (!fenetre && ['accueil', 'detail', 'liste', 'analyse'].includes(vue.nom) && !vue.cherche) afficher();
}
function prixLus(texte) {
  const lu = lirePrixPublics(texte || '');
  if (!lu || lu.date <= publics.date) return;
  localStorage.setItem('prix', JSON.stringify(lu));
  garderPublics(lu);
  comparerPrix();
  if (!fenetre && ['accueil', 'detail', 'liste'].includes(vue.nom) && (nouveauxPrix(abos).length || prixAppliques(abos).length)) afficher();
}
function comparerPrix() {
  const lies = lierTarifs(abos), changes = appliquerNouveauxPrix(abos);
  if (lies || changes) enregistrer();
}
// Au démarrage, avant le premier affichage : les prix téléchargés la dernière fois
function lirePrixGardes() {
  garderPublics(lirePrixPublics(localStorage.getItem('prix') || ''));
  garderTaux(lireTauxPublics(localStorage.getItem('taux') || ''));
  comparerPrix();
}

const phrasePrix = x => `${x.abo.nom} (${x.nom}) passe de ${enDevise(x.avant, deviseTarif(x.abo.tarif))} à ${enDevise(x.apres, deviseTarif(x.abo.tarif))}`;
const alertePrix = (ceux = abos) => reglages.suivrePrix && [
  prixAppliques(ceux).slice(0, 2).map(x => h('div', { class: 'alerte info' }, dessin('coins'),
    h('span', {}, `${phrasePrix(x)}. C'est mis à jour.`), h('button', { onclick: () => montrerPrixApplique(x) }, 'Voir'))),
  nouveauxPrix(ceux).slice(0, 2).map(x => h('div', { class: 'alerte info' }, dessin('coins'),
    h('span', {}, phrasePrix(x)), h('button', { onclick: () => montrerPrix(x) }, 'Voir')))];
// Le prix a déjà été changé tout seul : rien à faire, sauf s'il ne correspond pas
function montrerPrixApplique({ abo, avant, apres }) {
  const devise = deviseTarif(abo.tarif), fermer = faire => () => { faire(); enregistrer(); popup.close(); afficher(); }, vu = () => { delete abo.tarif.maj; };
  const popup = dialogue('petite', 'Prix mis à jour', h('h2', {}, apres > avant ? 'Le prix a augmenté' : 'Le prix a baissé'),
    h('p', { class: 'doux' }, `${abo.nom} coûte maintenant ${enDevise(apres, devise)} au lieu de ${enDevise(avant, devise)}. L'appli a changé ton prix toute seule. Les mois déjà payés gardent l'ancien.`),
    h('div', { class: 'bas' },
      h('button', { class: 'gros accent', onclick: fermer(vu) }, "C'est noté"),
      h('button', { class: 'gros', onclick: fermer(() => annulerPrix(abo)) }, `Je paie toujours ${enDevise(avant, devise)}`),
      h('button', { class: 'gros discret', onclick: fermer(() => { vu(); changerStatut(abo, 'resilier'); }) }, 'Trop cher, je veux le résilier')));
}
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
