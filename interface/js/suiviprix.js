// Lecture de la liste des prix publics et des taux de change sur internet, en plus des pages officielles (lecteur.js) : aucun abonnement n'est envoyé,
// la comparaison se fait sur l'appareil (voir catalogue.js).

const ADRESSE = 'https://raw.githubusercontent.com/Jeremy-Tarlie/abonaute/main/interface/js/';
let prixCherches = 0;

function chercherPrix() {
  if (!(reglages.suivrePrix || reglages.tauxAuto) || Date.now() - prixCherches < 6 * 3600000) return;
  prixCherches = Date.now();
  lirePagesOfficielles();
  if (peut('chercherPrix')) return Android.chercherPrix(); // la page Android n'a pas accès à internet
  const lire = (fichier, suite) => fetch(ADRESSE + fichier, { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' }).then(r => r.ok ? r.text() : '').then(suite).catch(() => {});
  if (!window.fetch) return;
  if (reglages.suivrePrix) { lire('prix.js', prixLus); lire('pages.js', reglesLues); }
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
  rafraichirPrix();
}
function reglesLues(texte) {
  const lu = lireRegles(texte || '');
  if (!lu || lu.date <= regles.date) return;
  localStorage.setItem('pages', JSON.stringify(lu));
  garderRegles(lu);
}
function rafraichirPrix() {
  if (!fenetre && ['accueil', 'detail', 'liste'].includes(vue.nom) && !vue.cherche && (nouveauxPrix(abos).length || prixAppliques(abos).length)) afficher();
}
function comparerPrix() {
  const lies = lierTarifs(abos), changes = appliquerNouveauxPrix(abos);
  if (lies || changes) enregistrer();
}
// Au démarrage, avant le premier affichage : les prix téléchargés la dernière fois
function lirePrixGardes() {
  garderPublics(lirePrixPublics(localStorage.getItem('prix') || ''));
  garderTaux(lireTauxPublics(localStorage.getItem('taux') || ''));
  garderRegles(lireRegles(localStorage.getItem('pages') || ''));
  lectures = lireLectures(localStorage.getItem('lectures') || '{}');
  if (peut('lecturesFond')) joindreLectures(lireLectures(Android.lecturesFond()));
  comparerPrix();
}

const siteDe = url => url.split('/')[2].replace(/^www\./, '');
const sensPrix = x => x.apres > x.avant ? 'hausse' : 'baisse';
const cartePrix = (x, sous, faire) => billet(sensPrix(x), x.apres > x.avant ? '↑' : '↓', [x.abo.nom, deuxPrix(x.avant, x.apres, deviseTarif(x.abo.tarif))], sous, faire);
const alertePrix = (ceux = abos) => reglages.suivrePrix && [
  prixAppliques(ceux).slice(0, 2).map(x => cartePrix(x, "Ton prix est déjà mis à jour", () => montrerPrix(x, true))),
  nouveauxPrix(ceux).slice(0, 2).map(x => cartePrix(x, 'Et toi, tu paies combien ?', () => montrerPrix(x, false)))];
// fait : l'appli a déjà changé le prix, et l'utilisateur peut annuler. Sinon, il choisit.
function montrerPrix(x, fait) {
  const { abo, avant, apres } = x, devise = deviseTarif(abo.tarif), paye = prix(abo), sens = sensPrix(x), ecartPrix = Math.abs(apres - avant);
  const lecture = prixLu(paysDe(abo.tarif) + '/' + abo.tarif.cle), lu = lecture && regleDe(abo.tarif) && [lecture, siteDe(regleDe(abo.tarif).url)];
  const fermer = faire => () => { faire(); enregistrer(); popup.close(); afficher(); };
  const choix = (cls, texte, faire) => h('button', { class: 'gros ' + cls, onclick: fermer(faire) }, texte);
  const oublier = () => { delete abo.tarif.maj; }, resilier = () => changerStatut(abo, 'resilier');
  const popup = dialogue('petite', 'Prix changé', scene(sens, enDevise(apres, devise)),
    h('h2', {}, sens === 'hausse' ? `${abo.nom} augmente` : `${abo.nom} baisse`),
    h('p', { class: 'formule' }, x.nom),
    h('p', { class: 'compte-prix' }, deuxPrix(avant, apres, devise), h('span', { class: 'par-an ' + sens }, `${sens === 'hausse' ? '+' : '−'} ${enDevise(ecartPrix * (EN_JOURS[abo.rythme] ? 364 / EN_JOURS[abo.rythme] : 12 / (EN_MOIS[abo.rythme] || 1)), devise)} par an`)),
    h('p', { class: 'doux' }, fait ? "Ton prix est déjà mis à jour. Les mois payés avant ne changent pas."
      : paye === apres ? "C'est déjà le prix que tu as noté."
        : `Dans l'appli, tu paies ${enDevise(paye, devise)}. On garde parfois son ancien prix quelque temps : vérifie sur ton compte ${(CONNUS[abo.tarif.cle.split('/')[0]] || [abo.nom])[0]}.`),
    lu && h('p', { class: 'source' }, `Vu par l'appli sur ${lu[1]} le ${dateLongue(lire(lu[0].vu))}.`),
    h('div', { class: 'bas' },
      fait ? [choix('accent', "C'est noté", oublier), choix('', `Je paie toujours ${enDevise(avant, devise)}`, () => annulerPrix(abo))]
        : paye === apres ? choix('accent', 'OK', () => repondrePrix(x, false))
          : [choix('accent', `Mettre ${enDevise(apres, devise)}`, () => repondrePrix(x, true)), choix('', `Je paie toujours ${enDevise(paye, devise)}`, () => repondrePrix(x, false))],
      (fait || paye !== apres) && choix('discret', sens === 'hausse' ? 'Trop cher, je veux le résilier' : 'Je veux le résilier', () => { if (fait) oublier(); else repondrePrix(x, true); resilier(); })));
}
