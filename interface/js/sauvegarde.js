// Sauvegarde dans un fichier (à la main ou automatique) et restauration.

const contenuSauvegarde = () => JSON.stringify({ appli: 'mes-abos', version: 3, abos, reglages }, null, 2);

const nomSauvegarde = () => `abonaute-${iso(aujourdhui())}.json`;

const sauvegarder = () => preparerSauvegarde('Sauvegarder', "Tes abonnements sont seulement sur cet appareil. S'il est perdu ou cassé, ce fichier les ramène. Garde-le ailleurs : e-mail, ordinateur, stockage en ligne…", ecrireSauvegarde);
function ecrireSauvegarde(contenu) {
  enregistrerFichier(nomSauvegarde(), contenu, 'application/json');
  if (!window.Android || SYSTEME !== 'Android') sauvegardeFaite(); // Android dit lui-même quand le fichier est écrit
}
// Demande un mot de passe, facultatif, puis donne le contenu du fichier à « suite »
function preparerSauvegarde(titre, texte, suite, plusTard) {
  const champ = h('input', { type: 'text', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', maxlength: 100, placeholder: 'Aucun', oninput: () => { erreur.textContent = ''; aide.hidden = !champ.value.trim(); } });
  const indice = h('input', { type: 'text', autocomplete: 'off', maxlength: 80, placeholder: 'Ex. : le chat de mamie', oninput: () => { erreur.textContent = ''; } });
  const aide = h('div', { class: 'champ-indice', hidden: '' }, h('label', { class: 'champ' }, 'Indice, si tu oublies (facultatif)', indice), h('p', { class: 'doux' }, "L'indice se lit sans mot de passe : ne l'écris pas dedans."));
  const erreur = h('p', { class: 'erreur', role: 'alert' });
  const bouton = h('button', { class: 'gros accent', onclick: async () => {
    const passe = chiffrementPossible() ? champ.value.trim() : '';
    if (passe && passe.length < 8) { erreur.textContent = 'Au moins 8 caractères.'; champ.focus(); return; }
    if (passe && indice.value.toLowerCase().includes(passe.toLowerCase())) { erreur.textContent = "L'indice ne doit pas contenir le mot de passe."; indice.focus(); return; }
    bouton.disabled = true;
    try {
      const contenu = passe ? await chiffrer(contenuSauvegarde(), passe, indice.value.trim()) : contenuSauvegarde();
      popup.close();
      suite(contenu);
    } catch (e) {
      console.error(e);
      bouton.disabled = false;
      erreur.textContent = 'La protection a échoué. Essaie sans mot de passe.';
    }
  } }, titre);
  const popup = dialogue('petite', titre, scene('sauvegarde'), h('h2', {}, titre), h('p', { class: 'doux' }, texte),
    chiffrementPossible() && [
      h('label', { class: 'champ' }, 'Mot de passe (facultatif)', champ),
      aide, erreur,
      h('p', { class: 'doux' }, "Utile si tu envoies le fichier par e-mail ou en ligne : sans le mot de passe, personne ne peut le lire. Ne l'oublie pas, on ne peut pas le retrouver.")],
    h('div', { class: 'bas' }, bouton, plusTard
      ? h('button', { class: 'gros', onclick: () => { popup.close(); plusTard(); } }, 'Plus tard')
      : h('button', { class: 'gros', onclick: () => popup.close() }, 'Annuler')));
}

// --- Mot de passe ----------------------------------------------------------
// AES-256-GCM ; la clé vient du mot de passe (PBKDF2), ralentie exprès pour décourager les essais en série.

const TOURS = 600000;
const chiffrementPossible = () => !!(window.crypto && crypto.subtle && window.TextEncoder);
const enBase64 = octets => { let s = ''; for (const o of new Uint8Array(octets)) s += String.fromCharCode(o); return btoa(s); };
const deBase64 = texte => Uint8Array.from(atob(texte), c => c.charCodeAt(0));
async function cleDe(passe, sel, tours) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(passe.normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: sel, iterations: tours }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
// indice : lisible sans le mot de passe
async function chiffrer(texte, passe, indice = '') {
  const sel = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const donnees = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await cleDe(passe, sel, TOURS), new TextEncoder().encode(texte));
  return JSON.stringify({ appli: 'mes-abos', version: 3, protege: { sel: enBase64(sel), iv: enBase64(iv), tours: TOURS, donnees: enBase64(donnees), ...(indice && { indice }) } });
}
async function dechiffrer({ sel, iv, tours, donnees }, passe) {
  if (!Number.isInteger(tours) || tours < 1 || tours > 5e6) throw new Error('fichier abîmé'); // un faux fichier pourrait bloquer l'appli
  return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: deBase64(iv) }, await cleDe(passe, deBase64(sel), tours), deBase64(donnees)));
}
function demanderMotDePasse(protege) {
  if (!chiffrementPossible()) return message('Fichier protégé', "Cet appareil est trop ancien pour ouvrir un fichier protégé. Refais une sauvegarde sans mot de passe.", 'OK');
  const champ = h('input', { type: 'text', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', maxlength: 100, autofocus: '' });
  const erreur = h('p', { class: 'erreur', role: 'alert' });
  const ouvre = h('button', { class: 'gros accent', type: 'submit' }, 'Ouvrir');
  const indice = typeof protege.indice === 'string' && protege.indice.slice(0, 80);
  const secours = h('div', { class: 'secours', hidden: '', role: 'status' },
    h('p', {}, "Personne ne peut le retrouver, pas même l'appli : c'est ce qui protège ton fichier."),
    h('p', {}, "Si tes abonnements sont encore dans l'appli, ici ou sur un autre appareil, ils ne sont pas perdus : refais une sauvegarde avec un nouveau mot de passe."),
    peut('dossierSauvegarde') && h('p', {}, "Essaie aussi un fichier « abonaute-auto » : les sauvegardes automatiques n'ont pas de mot de passe."));
  const oubli = h('button', { class: 'gros discret neutre', type: 'button', onclick: () => { secours.hidden = false; oubli.remove(); secours.scrollIntoView({ block: 'nearest' }); } }, 'Mot de passe oublié ?');
  const popup = dialogue('petite', 'Fichier protégé', scene('cadenas'), h('h2', {}, 'Fichier protégé'), h('p', { class: 'doux' }, 'Écris le mot de passe choisi lors de la sauvegarde.'),
    indice && h('p', { class: 'indice' }, `Ton indice : ${indice}`),
    h('form', { onsubmit: async e => {
      e.preventDefault();
      if (ouvre.disabled || !champ.value.trim()) return;
      ouvre.disabled = true;
      erreur.textContent = '';
      let clair;
      try { clair = await dechiffrer(protege, champ.value.trim()); } catch (x) { erreur.textContent = 'Mot de passe incorrect, ou fichier abîmé.'; }
      ouvre.disabled = false;
      if (clair === undefined || !popup.open) return;
      popup.close();
      restaurer(clair);
    } }, h('label', { class: 'champ' }, 'Mot de passe', champ), erreur,
    h('div', { class: 'bas' }, ouvre, h('button', { class: 'gros', type: 'button', onclick: () => popup.close() }, 'Annuler'), oubli), secours));
}

// --- Y repenser de temps en temps ------------------------------------------

const dansJours = n => iso(jour(aujourdhui(), n));
function sauvegardeFaite() {
  Object.assign(reglages, { sauvegardeLe: iso(aujourdhui()), sauvegardeRappel: dansJours(60) });
  enregistrerReglages();
  if (vue.nom === 'accueil' && !fenetre) afficher();
}
// Appelée par Android quand le fichier choisi est vraiment écrit
let fichierSauvegarde = false;
const fichierEcrit = () => { if (fichierSauvegarde) sauvegardeFaite(); };
// Un nouvel utilisateur a deux semaines de tranquillité
function preparerRappelSauvegarde() {
  if (!abos.length || reglages.sauvegardeRappel) return;
  reglages.sauvegardeRappel = dansJours(14);
  enregistrerReglages();
}
function alerteSauvegarde() {
  const auto = peut('dossierSauvegarde') ? JSON.parse(Android.dossierSauvegarde()) : {};
  const carte = (titre, sous, faire) => billet('coffre', dessin('shield', 24), titre, sous, faire);
  if (auto.nom && auto.erreur) return carte('La sauvegarde automatique ne marche plus.', 'Touche pour choisir à nouveau le dossier', () => { rubriquesOuvertes.add('donnees'); ouvrir('parametres'); });
  if (auto.nom || !reglages.sauvegardeRappel || reglages.sauvegardeRappel > iso(aujourdhui())) return false;
  return carte(reglages.sauvegardeLe ? 'Sauvegarde trop vieille' : 'Aucune sauvegarde', reglages.sauvegardeLe ? `La dernière date du ${dateLongue(lire(reglages.sauvegardeLe))}` : 'Mets tes abonnements à l\'abri', () =>
    preparerSauvegarde('Sauvegarder', "Si tu perds ton appareil, tes abonnements partent avec. Garde un fichier ailleurs : e-mail, ordinateur, stockage en ligne…", ecrireSauvegarde, () => { reglages.sauvegardeRappel = dansJours(14); enregistrerReglages(); afficher(); }));
}

function enregistrerFichier(nom, contenu, type) {
  fichierSauvegarde = nom.endsWith('.json');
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
  return `Dossier : ${nom}. ` + (erreur ? "La dernière sauvegarde a échoué : choisis à nouveau le dossier." : date ? `Dernière sauvegarde le ${new Date(date).toLocaleString(LOCALE, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}.` : 'Première sauvegarde en cours.');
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
    if (lu.protege) return demanderMotDePasse(lu.protege);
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
  }, 'ouverture');
}
