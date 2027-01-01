// Écran Paramètres.

function parametres() {
  const cherche = $('chercher-reglage') ? $('chercher-reglage').value : ''; // gardée quand l'écran se redessine
  const bascule = (texte, etat, changer) => {
    const b = h('button', { class: 'bascule', role: 'switch', 'aria-checked': String(etat), onclick: () => {
      etat = !etat;
      b.setAttribute('aria-checked', String(etat));
      changer(etat);
      sansRisque(() => vibrer('cran'));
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

  const pastilles = Object.entries(ACCENTS).map(([nom, a]) => h('button', { class: 'couleur-etoile', style: `--c:${a.sombre[0]}`, 'aria-label': `Couleur ${nom}`, 'aria-pressed': String(reglages.accent === nom), onclick: e => {
    if (reglages.accent === nom) return;
    const b = e.currentTarget;
    eclipse(b, () => { reglages.accent = nom; pastilles.forEach(p => p.setAttribute('aria-pressed', String(p === b))); enregistrerReglages(); }, { eclats: true });
  } }, svg(40, 40, etoile(20, 20, 19, ''), '', '')));
  const paysage = h('div', { class: 'paysage' }, dessinPaysage());
  const themes = [['sombre', 'Nuit', 'moon'], ['clair', 'Jour', 'sun'], ['auto', 'Auto', 'telephone']].map(([nom, texte, d]) => h('button', { 'aria-pressed': String(reglages.theme === nom), onclick: e => {
    const b = e.currentTarget;
    changerCiel(paysage, nom, () => { reglages.theme = nom; themes.forEach(t => t.setAttribute('aria-pressed', String(t === b))); enregistrerReglages(); });
  } }, dessin(d, 18), texte));
  // Taux de change des monnaies utilisées par les abonnements
  const taux = [...new Set(abos.map(deviseDe))].filter(d => d !== reglages.devise).map(d => {
    if (tauxPublic(d)) return h('p', { class: 'doux' }, clairTaux(d));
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
  const groupesUtilises = [...new Set([...actifs().map(groupeDe), ...Object.keys(reglages.budgets)])], erreurGroupe = h('p', { class: 'erreur', role: 'alert' });
  const parGroupe = groupesUtilises.map(g => {
    const saisie = h('input', { inputmode: 'decimal', autocomplete: 'off', maxlength: 10, placeholder: 'Pas de limite', value: reglages.budgets[g] ? ecrire(reglages.budgets[g]) : null, oninput: () => {
      const texte = lirePrix(saisie.value), ok = !texte || estPrix(texte), b = { ...reglages.budgets };
      erreurGroupe.textContent = ok ? '' : 'Écris un montant, par exemple 50.';
      if (!ok) return;
      if (Number(texte) > 0) b[g] = Number(texte); else delete b[g];
      reglages.budgets = b;
      enregistrerReglages();
    } });
    return h('label', { class: 'champ' }, g, saisie);
  });
  const quandRappel = () => `${(DELAIS.find(d => d[0] === reglages.jours) || [0, ''])[1]}, à ${reglages.heure} h`;
  const rubriques = h('div', { class: 'rubriques' },
      rubrique('accueil', 'maison', 'Affichage', () => (reglages.total === 'an' ? 'Total par an' : 'Total par mois') + (reglages.masquer ? ', montants masqués' : ''), [
        liste("À l'ouverture, afficher", 'demarrage', [['accueil', 'Accueil'], ['calendrier', 'Calendrier'], ['analyse', 'Analyse'], ['espace', 'Espace']]),
        choix('Total affiché en grand', 'total', [['mois', 'Par mois'], ['an', 'Par an']]),
        choix('Trier la liste par', 'tri', [['date', 'Date'], ['prix', 'Prix'], ['nom', 'Nom']]),
        interrupteur('Afficher les étoiles éteintes', 'finis'),
        interrupteur('Masquer les montants', 'masquer')]),
      rubrique('decor', 'sparkles', 'Décor et animations', () => ['compagnon', 'fetes', 'saisons'].some(c => reglages[c]) ? 'Ton ciel est décoré' : 'Ciel tout simple', [
        interrupteur("L'abonaute dans le ciel de l'accueil", 'compagnon'),
        interrupteur('Évènements : décor et objets cachés', 'fetes'),
        interrupteur("Aurores les nuits d'hiver", 'saisons'),
        vibrationsPossibles() && interrupteur('Vibrations', 'vibrations')]),
      rubrique('argent', 'piggy-bank', 'Argent et budget', () => reglages.budget ? `Maximum ${enDevise(reglages.budget)} par mois` : 'Pas de maximum', [
        liste('Monnaie principale', 'devise', DEVISES, afficher),
        taux.length > 0 && interrupteur('Taux de change automatiques', 'tauxAuto', () => {
          // Les taux d'aujourd'hui servent de départ à qui veut les écrire lui-même
          if (!reglages.tauxAuto) [...new Set(abos.map(deviseDe))].filter(d => d !== reglages.devise && !reglages.taux[cleTaux(d)]).forEach(d => { const n = enEuro(reglages.devise) / enEuro(d); if (n) changerTaux(d, Number(n.toPrecision(4))); });
          enregistrerReglages();
          prixCherches = 0;
          chercherPrix();
          afficher();
        }),
        taux,
        taux.length > 0 && reglages.tauxAuto && h('p', { class: 'doux' }, `Taux du ${dateLongue(lire(tauxPublics.date))}, mis à jour chaque semaine. Ta banque peut ajouter des frais.`),
        h('label', { class: 'champ' }, 'Maximum à dépenser en abonnements par mois', budget),
        erreur,
        groupesUtilises.length > 0 && [h('p', { class: 'doux' }, 'Maximum par mois, groupe par groupe (facultatif)'), parGroupe, erreurGroupe]]),
      rubrique('rappels', 'cloche', 'Rappels', () => !rappelsPossibles ? "Seulement dans l'appli" : bloques ? `Bloqués par ${SYSTEME}` : reglages.rappels ? quandRappel() : 'Désactivés', [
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
          interrupteur('Résumé au début de chaque mois', 'resume'),
          interrupteur('Prix dans les notifications', 'prixRappel'),
          h('button', { class: 'gros', onclick: essayerRappel }, 'Essayer un rappel')],
        peut('demarrageAuto') && [
          demarrage,
          h('p', { class: 'doux' }, "Sans cela, les rappels n'arrivent que quand Abonaute est ouvert. Avec, il reste près de l'horloge quand tu fermes sa fenêtre.")]]),
      rubrique('prix', 'coins', 'Prix des services', () => reglages.suivrePrix ? `Relevés le ${lire(publics.date).toLocaleDateString(LOCALE)}` : 'Non suivis', [
        interrupteur('Suivre les prix sur internet', 'suivrePrix', () => { prixCherches = 0; chercherPrix(); }),
        interrupteur('Mettre à jour mes prix tout seul', 'prixAuto', comparerPrix),
        h('p', { class: 'doux' }, "Si tu payais l'ancien prix public, le nouveau le remplace et l'accueil te le dit : tu peux annuler. Un prix que tu as choisi toi-même n'est jamais changé."),
        liste('Prix de quel pays ?', 'pays', [['auto', 'Selon la monnaie'], ...Object.entries(PAYS).map(([cle, [nom]]) => [cle, nom])], () => { if (lierTarifs(abos)) enregistrer(); }),
        h('p', { class: 'doux' }, peut('lirePage') ? `L'appli ouvre elle-même la page de prix officielle de tes services, une fois par jour${peut('suivrePrix') ? ', même fermée' : ''}. Un nouveau prix compte quand elle l'a vu deux jours différents. Tes abonnements ne sont jamais envoyés.`
          : "L'appli compare les prix publics aux tiens sur ton appareil. Tes abonnements ne sont jamais envoyés."),
        sourcesDesPrix()]),
      rubrique('langue', 'languages', 'Langue', () => reglages.langue === 'auto' ? "Celle de l'appareil" : LANGUES[reglages.langue][0], [
        liste("Langue de l'appli", 'langue', [['auto', "Celle de l'appareil"], ...Object.entries(LANGUES).map(([cle, [nom]]) => [cle, nom])], () => location.reload())]),
      rubrique('nouveaux', 'plus', 'Nouveaux abonnements', () => reglages.rythme, [
        h('div', { class: 'rythmes' }, choix('Rythme choisi au départ', 'rythme', RYTHMES)),
        rappelsPossibles && interrupteur('Rappel activé au départ', 'rappelNouveau')]),
      rubrique('releve', 'landmark', 'Relevé de banque', () => 'Trouver tes abonnements tout seul', [
        h('p', { class: 'doux' }, "Télécharge ton relevé sur le site de ta banque, au format CSV ou OFX, avec au moins 3 mois d'opérations. L'appli y cherche tes abonnements. Le relevé n'est ni gardé, ni envoyé."),
        h('button', { class: 'gros', onclick: choisirReleve }, 'Importer un relevé'),
        h('button', { class: 'gros', onclick: () => ouvrir('tutoReleve') }, 'Comment télécharger mon relevé ?')]),
      rubrique('donnees', 'shield', 'Mes données', () => dossier ? 'Sauvegarde automatique activée' : 'Sauvegarder, restaurer, effacer', [
        h('p', { class: 'doux' }, "Tes abonnements restent sur cet appareil. Garde une sauvegarde avant de changer d'appareil ou de désinstaller l'appli." + (window.Android ? '' : " Ton navigateur peut les effacer si tu vides ses données ou si tu ne reviens pas pendant longtemps.")),
        peut('choisirDossier') && [
          h('p', { class: 'doux', id: 'etat-dossier' }, etatDossier()),
          h('button', { class: 'gros', onclick: () => Android.choisirDossier() }, dossier ? 'Changer de dossier' : 'Activer la sauvegarde automatique'),
          dossier && h('button', { class: 'gros', onclick: () => { Android.oublierDossier(); afficher(); } }, 'Arrêter la sauvegarde automatique')],
        peut('verrouPossible') && (Android.verrouPossible()
          ? bascule("Demander l'empreinte ou le code", Android.verrouActif(), Android.reglerVerrou)
          : h('p', { class: 'doux' }, "Pour verrouiller l'appli, mets d'abord un code ou une empreinte sur ton téléphone.")),
        abos.length > 0 && h('button', { class: 'gros', onclick: envoyerSauvegarde }, 'Passer sur un autre téléphone'),
        h('button', { class: 'gros', onclick: sauvegarder }, 'Sauvegarder dans un fichier'),
        h('button', { class: 'gros', onclick: choisirSauvegarde }, 'Restaurer une sauvegarde'),
        h('button', { class: 'gros', onclick: () => message('Réinitialiser ?', "Les paramètres reviendront à leur valeur d'origine. Tes abonnements, ta monnaie et tes taux de change sont gardés.", 'Réinitialiser', () => {
          reglages = Object.assign({}, REGLAGES, { devise: reglages.devise, pays: reglages.pays, taux: reglages.taux, langue: reglages.langue, prenom: reglages.prenom, tenue: reglages.tenue, combinaison: reglages.combinaison, fille: reglages.fille, famille: reglages.famille, defi: reglages.defi, objectif: reglages.objectif, trophees: reglages.trophees, sauvegardeLe: reglages.sauvegardeLe, sauvegardeRappel: reglages.sauvegardeRappel, glisseVu: reglages.glisseVu, chasses: reglages.chasses, filantes: reglages.filantes, rares: reglages.rares, bilanVu: reglages.bilanVu }); // sans eux, les prix changeraient de sens
          enregistrerReglages();
          afficher();
        }) }, 'Réinitialiser les paramètres'),
        abos.length > 0 && h('button', { class: 'gros discret', onclick: () => message('Éteindre tout le ciel ?', `Tes abonnements (${abos.length}) seront supprimés de cet appareil. Tes paramètres sont gardés.`, 'Tout effacer', () => {
          abos = [];
          enregistrer();
          afficher();
        }, 'danger') }, 'Effacer tous les abonnements')]),
      peut('majAuto') && rubrique('maj', 'download', 'Mises à jour', () => reglages.majAuto ? 'Automatiques' : 'Avec ton accord', [
        interrupteur('Installer les nouvelles versions toutes seules', 'majAuto'),
        h('p', { class: 'doux' }, "Si c'est désactivé, l'appli te prévient et attend ton accord.")]),
      rubrique('aide', 'rocket', 'Aide', () => 'Nouveautés et guide', [
        h('button', { class: 'gros', onclick: () => montrerNouveautes() }, 'Voir les nouveautés'),
        h('button', { class: 'gros', onclick: () => ouvrir('guide', 0) }, 'Revoir le guide')]));
  const apparence = [
    h('div', { class: 'choix ambiance', role: 'group', 'aria-label': 'Thème' }, themes),
    h('div', { class: 'couleurs', role: 'group', 'aria-label': "Couleur de l'étoile et des boutons" }, pastilles)];
  const rien = h('p', { class: 'note', role: 'status', hidden: '' }, 'Aucun réglage à ce nom.');
  const champ = h('input', { id: 'chercher-reglage', type: 'search', autocomplete: 'off', placeholder: 'Rappel, thème…', value: cherche, oninput: () => filtrer() });
  const filtrer = () => {
    const mot = sansAccent(champ.value), dit = texte => sansAccent(T(texte)).includes(mot) || sansAccent(texte).includes(mot);
    let trouves = 0;
    [...rubriques.children].forEach(r => {
      const lignes = [...r.lastChild.children].filter(c => mot && dit(c.textContent));
      r.lastChild.querySelectorAll('.trouve').forEach(c => c.classList.remove('trouve'));
      lignes.forEach(c => c.classList.add('trouve'));
      r.hidden = !!mot && !lignes.length && !dit(r.querySelector('.nom').textContent);
      r.classList.toggle('ouverte', mot ? !r.hidden : rubriquesOuvertes.has(r.dataset.cle));
      r.firstChild.setAttribute('aria-expanded', String(r.classList.contains('ouverte')));
      if (!r.hidden) trouves++;
    });
    const aspect = !mot || ['Thème clair sombre nuit jour', 'Couleur'].some(dit);
    paysage.hidden = !!mot;
    apparence.forEach(e => { e.hidden = !aspect; });
    rien.hidden = trouves > 0 || aspect;
  };
  if (cherche) filtrer();
  return [
    h('div', { class: 'haut' }, h('h1', {}, 'Paramètres')),
    h('label', { class: 'champ avec-loupe' }, dessin('loupe', 20), h('span', {}, 'Chercher un réglage'), champ),
    paysage, apparence, rien, rubriques
  ];
}

// Appelée par l'appli native si le verrouillage est refusé ou accepté
const verrouChange = () => { if (vue.nom === 'parametres' && !fenetre) afficher(); };

// Une rubrique repliée : icône, titre et réglage actuel (resume est une fonction : il suit les changements). Celles qu'on ouvre le restent.
const rubriquesOuvertes = new Set();
// Pour chaque abonnement suivi : d'où vient son prix
function sourcesDesPrix() {
  const L = abos.filter(suivable);
  if (!L.length) return h('p', { class: 'doux' }, "Aucun abonnement suivi pour l'instant : choisis un service connu et sa formule en l'ajoutant.");
  return h('ul', { class: 'infos sources' }, L.map(a => {
    const regle = peut('lirePage') && regleDe(a.tarif), l = lectures[paysDe(a.tarif) + '/' + a.tarif.cle];
    return h('li', {}, h('span', {}, a.nom), h('b', {}, regle ? l ? `${siteDe(regle.url)}, le ${new Date(lire(l.vu)).toLocaleDateString(LOCALE, { day: 'numeric', month: 'short' })}` : siteDe(regle.url) : "Liste d'Abonaute"));
  }));
}
function rubrique(cle, icone, titre, resume, contenu) {
  const petit = h('small', {}, resume()), suivre = () => { petit.textContent = resume(); };
  const corps = h('div', { class: 'reglages rubrique-corps', onclick: suivre, oninput: suivre, onchange: suivre }, contenu);
  const bloc = h('section', { 'data-cle': cle, class: 'rubrique' + (rubriquesOuvertes.has(cle) ? ' ouverte' : '') },
    h('button', { class: 'rubrique-titre', 'aria-expanded': String(rubriquesOuvertes.has(cle)), onclick: e => {
      const ouvre = !bloc.classList.contains('ouverte'), avant = bloc.offsetHeight;
      rubriquesOuvertes[ouvre ? 'add' : 'delete'](cle);
      e.currentTarget.setAttribute('aria-expanded', String(ouvre));
      bloc.classList.toggle('ouverte', ouvre);
      if (!mouvementPossible()) return;
      const apres = bloc.offsetHeight;
      bloc.animate([{ height: avant + 'px' }, { height: apres + 'px' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.25,1)' });
      if (!ouvre) return;
      [...corps.children].forEach((c, i) => c.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 340, delay: 60 + i * 55, easing: 'ease-out', fill: 'backwards' }));
      bloc.querySelector('.rubrique-icone svg').animate([{ transform: 'none' }, { transform: 'scale(1.35) rotate(-14deg)' }, { transform: 'scale(.95) rotate(8deg)' }, { transform: 'none' }], { duration: 520, easing: 'ease-out' });
    } }, h('span', { class: 'rubrique-icone' }, dessin(icone, 22)), h('span', { class: 'nom' }, titre, petit), dessin('suite', 20)),
    corps);
  return bloc;
}
