// Écran Paramètres.

function parametres() {
  const bascule = (texte, etat, changer) => {
    const b = h('button', { class: 'bascule', role: 'switch', 'aria-checked': String(etat), onclick: () => {
      etat = !etat;
      b.setAttribute('aria-checked', String(etat));
      changer(etat);
    } }, texte, h('i'));
    return b;
  };
  const interrupteur = (texte, cle, apres) => bascule(texte, reglages[cle], etat => {
    reglages[cle] = etat;
    enregistrerReglages();
    if (apres) apres();
  });
  // Sur ordinateur ; c'est le système qui retient ce choix, pas les réglages
  const demarrage = peut('demarrageAuto') && bascule("Lancer Abonaute au démarrage de l'ordinateur", Android.demarrageAuto(), Android.reglerDemarrageAuto);
  const liste = (texte, cle, options, apres) => {
    const s = h('select', { onchange: () => { reglages[cle] = options[s.selectedIndex][0]; enregistrerReglages(); if (apres) apres(); } },
      options.map(([valeur, nom]) => h('option', { selected: valeur === reglages[cle] && '' }, nom)));
    return h('label', { class: 'champ' }, texte, s);
  };
  const choix = (texte, cle, options) => [h('p', { class: 'doux' }, texte), groupe(reglages, cle, options, enregistrerReglages)];

  const pastilles = Object.entries(ACCENTS).map(([nom, a]) => h('button', { class: 'pastille', style: `background:${a.sombre[0]}`, 'aria-label': `Couleur ${nom}`, 'aria-pressed': String(reglages.accent === nom), onclick: e => {
    reglages.accent = nom;
    pastilles.forEach(p => p.setAttribute('aria-pressed', String(p === e.currentTarget)));
    enregistrerReglages();
  } }));
  const themes = [['sombre', 'Nuit'], ['clair', 'Jour'], ['auto', "Comme l'appareil"]].map(([nom, texte]) => h('button', { class: 'theme ' + nom, 'aria-pressed': String(reglages.theme === nom), onclick: e => {
    reglages.theme = nom;
    themes.forEach(t => t.setAttribute('aria-pressed', String(t === e.currentTarget)));
    enregistrerReglages();
  } }, nom !== 'auto' && constellation(Array(7).fill({ nom: '', prix: '', taille: 6, couleur: 'transparent' }), { l: 150, h: 90, mx: 14, my: 14, z: .6 }), texte));
  // Taux de change des monnaies utilisées par les abonnements
  const taux = [...new Set(abos.map(deviseDe))].filter(d => d !== reglages.devise).map(d => {
    const saisie = h('input', { inputmode: 'decimal', autocomplete: 'off', maxlength: 12, placeholder: 'À remplir', value: tauxDe(d) ? ecrire(tauxDe(d)) : null, oninput: () => {
      if (!lireTaux(saisie.value)) return;
      changerTaux(d, lireTaux(saisie.value));
      enregistrerReglages();
    } });
    return h('label', { class: 'champ' }, `1 ${d} vaut combien de ${reglages.devise} ?`, saisie);
  });
  const bloques = rappelsBloques(), dossier = peut('dossierSauvegarde') && JSON.parse(Android.dossierSauvegarde()).nom;
  const erreur = h('p', { class: 'erreur', role: 'alert' });
  const budget = h('input', { inputmode: 'decimal', autocomplete: 'off', maxlength: 10, placeholder: 'Pas de limite', value: reglages.budget ? String(reglages.budget).replace('.', ',') : null, oninput: () => {
    const texte = lirePrix(budget.value);
    const ok = !texte || estPrix(texte);
    erreur.textContent = ok ? '' : 'Écris un montant, par exemple 50.';
    if (!ok) return;
    reglages.budget = Number(texte);
    enregistrerReglages();
  } });
  return [
    h('div', { class: 'haut' }, h('h1', {}, 'Paramètres')),
    h('div', { class: 'reglages' },
      h('h2', {}, 'Apparence'),
      h('div', { class: 'themes' }, themes),
      h('p', { class: 'doux' }, "Couleur de l'étoile et des boutons"),
      h('div', { class: 'accents' }, pastilles),
      liste("À l'ouverture, afficher", 'demarrage', [['accueil', 'Accueil'], ['calendrier', 'Calendrier'], ['analyse', 'Analyse']]),

      h('h2', {}, 'Accueil'),
      choix('Total affiché en grand', 'total', [['mois', 'Par mois'], ['an', 'Par an']]),
      choix('Trier la liste par', 'tri', [['date', 'Date'], ['prix', 'Prix'], ['nom', 'Nom']]),
      interrupteur('Afficher les étoiles éteintes', 'finis'),
      interrupteur('Masquer les montants', 'masquer'),

      h('h2', {}, 'Argent'),
      liste('Monnaie principale', 'devise', DEVISES, afficher),
      taux,
      h('label', { class: 'champ' }, 'Maximum à dépenser en abonnements par mois', budget),
      erreur,

      h('h2', {}, 'Nouveaux abonnements'),
      h('div', { class: 'rythmes' }, choix('Rythme choisi au départ', 'rythme', RYTHMES)),
      rappelsPossibles && interrupteur('Rappel activé au départ', 'rappelNouveau'),

      h('h2', {}, 'Rappels'),
      !rappelsPossibles && [
        h('p', { class: 'doux' }, "Le site ne peut pas te prévenir quand il est fermé. Pour recevoir des rappels, installe l'appli, puis restaures-y ta sauvegarde."),
        h('button', { class: 'gros', onclick: () => ouvrirLien('https://github.com/Jeremy-Tarlie/abonaute/releases/latest') }, "Télécharger l'appli")],
      rappelsPossibles && interrupteur('Activer les rappels', 'rappels', () => {
        if (reglages.rappels && peut('demanderNotifications')) Android.demanderNotifications();
        afficher();
      }),
      bloques && h('div', { class: 'alerte' }, dessin('cloche'), h('span', {}, `${SYSTEME} bloque les notifications d'Abonaute.`), h('button', { onclick: () => Android.reglerNotifications() }, 'Autoriser')),
      rappelsPossibles && reglages.rappels && [
        liste('Quand me prévenir', 'jours', DELAIS),
        liste('Heure du rappel', 'heure', Array.from({ length: 24 }, (_, n) => [n, `${n} h`])),
        interrupteur('Prix dans les notifications', 'prixRappel')],
      peut('demarrageAuto') && [
        demarrage,
        h('p', { class: 'doux' }, "Sans cela, les rappels n'arrivent que quand Abonaute est ouvert. Avec, il reste près de l'horloge quand tu fermes sa fenêtre.")],

      h('h2', {}, 'Relevé de banque'),
      h('p', { class: 'doux' }, "Télécharge ton relevé sur le site de ta banque, au format CSV ou OFX, avec au moins 3 mois d'opérations. L'appli y cherche tes abonnements. Le relevé n'est ni gardé, ni envoyé."),
      h('button', { class: 'gros', onclick: choisirReleve }, 'Importer un relevé'),
      h('button', { class: 'gros', onclick: () => ouvrir('tutoReleve') }, 'Comment télécharger mon relevé ?'),

      h('h2', {}, 'Mes données'),
      h('p', { class: 'doux' }, "Tes abonnements restent sur cet appareil. Garde une sauvegarde avant de changer d'appareil ou de désinstaller l'appli." + (window.Android ? '' : " Ton navigateur peut les effacer si tu vides ses données ou si tu ne reviens pas pendant longtemps.")),
      peut('choisirDossier') && [
        h('p', { class: 'doux', id: 'etat-dossier' }, etatDossier()),
        h('button', { class: 'gros', onclick: () => Android.choisirDossier() }, dossier ? 'Changer de dossier' : 'Activer la sauvegarde automatique'),
        dossier && h('button', { class: 'gros', onclick: () => { Android.oublierDossier(); afficher(); } }, 'Arrêter la sauvegarde automatique')],
      h('button', { class: 'gros', onclick: sauvegarder }, 'Sauvegarder dans un fichier'),
      h('button', { class: 'gros', onclick: choisirSauvegarde }, 'Restaurer une sauvegarde'),
      h('button', { class: 'gros', onclick: () => message('Réinitialiser ?', "Les paramètres reviendront à leur valeur d'origine. Tes abonnements, ta monnaie et tes taux de change sont gardés.", 'Réinitialiser', () => {
        reglages = Object.assign({}, REGLAGES, { devise: reglages.devise, taux: reglages.taux }); // sans eux, les prix changeraient de sens
        enregistrerReglages();
        afficher();
      }) }, 'Réinitialiser les paramètres'),
      abos.length > 0 && h('button', { class: 'gros discret', onclick: () => message('Éteindre tout le ciel ?', `Tes abonnements (${abos.length}) seront supprimés de cet appareil. Tes paramètres sont gardés.`, 'Tout effacer', () => {
        abos = [];
        enregistrer();
        afficher();
      }) }, 'Effacer tous les abonnements'),

      peut('majAuto') && [
        h('h2', {}, 'Mises à jour'),
        interrupteur('Installer les nouvelles versions toutes seules', 'majAuto'),
        h('p', { class: 'doux' }, "Si c'est désactivé, l'appli te prévient et attend ton accord.")],

      h('h2', {}, 'Aide'),
      h('button', { class: 'gros', onclick: montrerNouveautes }, 'Voir les nouveautés'),
      h('button', { class: 'gros', onclick: () => ouvrir('guide', 0) }, 'Revoir le guide'))
  ];
}
