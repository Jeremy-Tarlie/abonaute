// Formulaire d'ajout et de modification, avec le choix du logo.

function ajout(abo) {
  const choix = {
    rythme: abo ? abo.rythme : reglages.rythme, rappel: abo ? abo.rappel !== false : reglages.rappelNouveau,
    devise: abo && abo.devise || '',
    icone: abo ? icone(abo) : 'video', couleur: abo && abo.couleur || '', lettres: abo && abo.lettres || ''
  };
  const fini = abo && abo.statut === 'fini';
  const dateAffichee = abo && prochaine(abo) ? iso(prochaine(abo)) : '';
  const champPrix = h('input', { inputmode: 'decimal', placeholder: enDevise(0, choix.devise || undefined), autocomplete: 'off', maxlength: 10, value: abo ? String(abo.prix).replace('.', ',') : null, oninput: () => montrerPasse() });
  const champNom = h('input', { maxlength: 40, autocomplete: 'off', value: abo ? abo.nom : null });
  // Sans autre choix, le prélèvement tombe le jour de l'inscription
  const dateParDefaut = dateAffichee || iso(aujourdhui());
  const champDate = h('input', { type: 'date', value: dateParDefaut, oninput: () => { dateChoisie = true; montrerPasse(); } });
  let dateChoisie = !!abo;
  const champDepuis = h('input', { type: 'date', max: iso(aujourdhui()), value: abo && abo.depuis || null });
  const champFin = h('input', { type: 'date', max: iso(aujourdhui()), value: abo && abo.fin || null });
  const erreur = h('p', { class: 'erreur', role: 'alert' });
  const logo = h('button', { class: 'choix-logo', 'aria-haspopup': 'dialog', onclick: () => choisirLogo(choix, () => montrerLogo()) });
  const apercu = h('div', { class: 'apercu', 'aria-hidden': 'true' });
  const montrerLogo = () => {
    apercu.replaceChildren(tuile(choix, true));
    logo.replaceChildren(tuile(choix), h('span', {}, 'Logo et couleur', h('small', {}, choix.lettres ? 'Lettres' : ICONES[choix.icone][0])), dessin('suite'));
  };
  montrerLogo();

  // Prix ou rythme modifié : faut-il garder l'ancien pour les mois déjà payés ?
  const passe = { garder: true };
  const partage = () => { const n = Math.round(Number(champPartage.value)); return n > 1 ? n : 0; };
  const change = () => abo && (Number(lirePrix(champPrix.value)) !== prix(abo) || choix.rythme !== abo.rythme || (choix.devise || '') !== (abo.devise || '')
    || partage() !== (abo.partage || 0) || (!fini && champDate.value && champDate.value !== dateAffichee));
  // Rien n'a encore été prélevé : il n'y a pas de passé à garder
  const dejaPaye = abo && abo.date && prelevements(abo, lire(debutDe(abo)), aujourdhui()).length > 0;
  const question = h('div', { class: 'question', hidden: '' }, h('p', { class: 'doux' }, 'Pour les mois déjà payés'),
    groupe(passe, 'garder', [[true, 'Ne rien changer'], [false, 'Corriger aussi']]));
  const montrerPasse = () => { question.hidden = !dejaPaye || !change(); };

  // Options facultatives, repliées tant qu'aucune n'est remplie
  const champ = (texte, saisie) => h('label', { class: 'champ' }, texte, saisie);
  const saisieDate = valeur => h('input', { type: 'date', min: iso(jour(aujourdhui(), 1)), value: valeur || null });
  const champPartage = h('input', { type: 'number', inputmode: 'numeric', min: 1, max: 20, placeholder: '1 (moi seul)', value: abo && abo.partage || null, oninput: () => montrerPasse() });
  const champTaux = h('input', { inputmode: 'decimal', autocomplete: 'off', maxlength: 12 });
  const blocTaux = h('div', {});
  const montrerTaux = () => {
    champPrix.placeholder = enDevise(0, choix.devise || undefined);
    champTaux.value = choix.devise && tauxDe(choix.devise) ? ecrire(tauxDe(choix.devise)) : '';
    if (choix.devise && tauxPublic(choix.devise)) return blocTaux.replaceChildren(h('p', { class: 'note' }, `${clairTaux(choix.devise)}. Ce taux se met à jour tout seul.`));
    blocTaux.replaceChildren(...(choix.devise ? [champ(`1 ${choix.devise} vaut combien de ${reglages.devise} ?`, champTaux)] : []));
  };
  if (choix.devise === reglages.devise) choix.devise = '';
  const champDevise = h('select', { onchange: () => {
    choix.devise = champDevise.value;
    montrerTaux();
    montrerPasse();
    if (serviceChoisi) montrerFormules(serviceChoisi, false);
  } }, DEVISES.map(([code, nom]) => h('option', { value: code === reglages.devise ? '' : code, selected: code === (choix.devise || reglages.devise) && '' }, nom)));
  montrerTaux();
  const champEssai = saisieDate(abo && abo.essai);
  champEssai.onchange = () => { if (!dateChoisie && champEssai.value) champDate.value = champEssai.value; };
  const champEngagement = saisieDate(abo && abo.engagement);
  const futur = abo && abo.prochainPrix;
  const champFuturPrix = h('input', { inputmode: 'decimal', autocomplete: 'off', maxlength: 10, placeholder: 'Ex. : 19,99', value: futur ? ecrire(futur.prix) : null });
  const champFuturLe = saisieDate(futur && futur.le);
  const champJours = h('select', {}, [['', `Comme les autres (${avant()})`], ...DELAIS].map(([n, nom]) => h('option', { value: n, selected: n === (abo && Number.isInteger(abo.jours) ? abo.jours : '') && '' }, nom)));
  const champCompte = h('input', { maxlength: 80, autocomplete: 'off', placeholder: 'E-mail ou numéro de client', value: abo && abo.compte || null });
  const champLien = h('input', { type: 'url', inputmode: 'url', autocomplete: 'off', maxlength: 500, placeholder: 'https://…', value: abo && abo.lien || null });
  const champNotes = h('textarea', { rows: 3, maxlength: 500 }, abo && abo.notes || '');
  const rempli = abo && ['partage', 'devise', 'essai', 'engagement', 'prochainPrix', 'annuel', 'payeur', 'jours', 'compte', 'lien', 'notes'].some(cle => abo[cle] != null && abo[cle] !== '');
  const champAmis = h('input', { autocomplete: 'off', maxlength: 200, placeholder: 'Ex. : Léa, Tom', value: abo && abo.amis ? abo.amis.map(a => a.nom).join(', ') : null });
  const champAnnuel = h('input', { inputmode: 'decimal', autocomplete: 'off', maxlength: 10, placeholder: 'Ex. : 99,90', value: abo && abo.annuel ? ecrire(abo.annuel) : null });
  const champPayeur = h('select', {}, ['', ...reglages.famille].map(nom => h('option', { value: nom, 'data-brut': !!nom && '', selected: nom === (abo ? payeurDe(abo) : '') && '' }, nom || 'Moi')));
  const options = h('details', { class: 'options', open: rempli ? '' : null }, h('summary', {}, "Plus d'options"),
    h('div', {},
      h('h3', {}, 'Prix'),
      champ('Partagé entre combien de personnes ?', champPartage),
      champ('Avec qui ? Pour suivre ce qu\'on te doit', champAmis),
      reglages.famille.length > 0 && champ('Payé par', champPayeur),
      champ('Monnaie', champDevise), blocTaux,
      !fini && [champ('Prix prévu plus tard', champFuturPrix), champ('À partir du', champFuturLe),
        champ("Prix si tu payais à l'année", champAnnuel),
        h('h3', {}, 'Dates importantes'),
        champ("Essai gratuit jusqu'au", champEssai), champ("Engagé jusqu'au", champEngagement), rappelsPossibles && champ('Délai du rappel', champJours)],
      h('h3', {}, 'Pour résilier'),
      champ('Compte utilisé', champCompte), champ('Page pour résilier', champLien), champ('Notes', champNotes)));
  // Ajout rapide : le nom, le logo, et le prix si on le connaît
  let tarif = abo && abo.tarif || null;
  const blocRythme = h('div', { class: 'rythmes' }), blocFormules = h('div', {});
  const montrerRythme = () => blocRythme.replaceChildren(groupe(choix, 'rythme', RYTHMES, () => montrerPasse()));
  montrerRythme();
  let serviceChoisi = '';
  // Les prix du pays de la monnaie choisie. remplir : une seule formule, autant la prendre
  const montrerFormules = (service, remplir = true) => {
    serviceChoisi = service;
    const pays = paysPour(choix.devise || reglages.devise), L = pays ? formules(service, pays) : [], boutons = L.map(f => h('button', { class: 'puce', onclick: e => prendre(f, e.currentTarget) }, `${f.nom}, ${enDevise(f.prix, PAYS[pays][1])}`));
    const prendre = (f, b) => {
      tarif = { cle: f.cle, prix: String(f.prix), ...(pays !== 'fr' && { pays }) };
      champPrix.value = ecrire(f.prix.toFixed(2));
      choix.rythme = f.rythme;
      choix.devise = reglages.devise === PAYS[pays][1] ? '' : PAYS[pays][1];
      champDevise.value = choix.devise;
      montrerTaux();
      montrerRythme();
      boutons.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    };
    blocFormules.replaceChildren(...(L.length ? [h('div', { class: 'puces' }, boutons), h('p', { class: 'note' }, `Prix relevés le ${lire(publics.date).toLocaleDateString(LOCALE)}, à vérifier. Écris le tien s'il est différent.`)]
      : [h('p', { class: 'note' }, 'Écris le prix que tu paies.')]));
    if (remplir && L.length === 1) prendre(L[0], boutons[0]);
  };
  const rapides = !abo && h('div', { class: 'rapides', role: 'group', 'aria-label': 'Ajout rapide' }, Object.entries(CONNUS).map(([cle, [nom, icone, couleur, lettres]]) => h('button', { onclick: e => {
    Object.assign(choix, { icone, couleur, lettres });
    champNom.value = nom;
    tarif = null;
    champPrix.value = '';
    montrerLogo();
    e.currentTarget.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget)));
    montrerFormules(cle);
  } }, tuile({ icone, couleur, lettres }), nom)));
  const refuser = (texte, saisie) => {
    if (options.contains(saisie)) options.open = true;
    erreur.textContent = texte;
    saisie.focus();
  };

  const rappel = h('button', { class: 'bascule', role: 'switch', 'aria-checked': String(choix.rappel), onclick: () => {
    choix.rappel = !choix.rappel;
    rappel.setAttribute('aria-checked', String(choix.rappel));
  } }, reglages.rappels ? `Me prévenir ${avant()}` : 'Rappel (désactivé dans les paramètres)', h('i'));

  const valider = e => {
    e.preventDefault();
    const nom = champNom.value.trim();
    const texte = lirePrix(champPrix.value);
    if (!estPrix(texte)) { erreur.textContent = 'Écris un prix, par exemple 8,99.'; champPrix.focus(); return; }
    if (!nom) { erreur.textContent = "Écris le nom de l'abonnement."; champNom.focus(); return; }
    const jourMeme = iso(aujourdhui()), date = champDate.value || dateParDefaut, depuis = champDepuis.value;
    const fausse = [champDate, champDepuis, champFin, champFuturLe, champEssai, champEngagement].find(c => (c.value && !estDate(c.value)) || (c.validity && c.validity.badInput));
    if (fausse) return refuser("Cette date n'est pas possible : vérifie l'année.", fausse);
    if (depuis > jourMeme) { erreur.textContent = '« Abonné depuis » ne peut pas être dans le futur.'; champDepuis.focus(); return; }
    if (fini && champFin.value > jourMeme) { erreur.textContent = 'La date de résiliation ne peut pas être dans le futur.'; champFin.focus(); return; }
    if (champPartage.value && !(Number(champPartage.value) >= 1 && Number(champPartage.value) <= 20)) return refuser('Le partage va de 1 à 20 personnes.', champPartage);
    if (choix.devise && !tauxPublic(choix.devise) && !lireTaux(champTaux.value)) return refuser(`Indique le taux de change, par exemple 0,92.`, champTaux);
    const texteFutur = lirePrix(champFuturPrix.value), lien = lireLien(champLien.value);
    if (!fini) {
      if (texteFutur && !estPrix(texteFutur)) return refuser('Écris le prix prévu, par exemple 19,99.', champFuturPrix);
      if (texteFutur && !(champFuturLe.value > jourMeme)) return refuser('Choisis une date future pour le nouveau prix.', champFuturLe);
      if (champFuturLe.value && !texteFutur) return refuser('Écris le nouveau prix, ou efface sa date.', champFuturPrix);
    }
    const texteAnnuel = lirePrix(champAnnuel.value);
    if (!fini && texteAnnuel && !estPrix(texteAnnuel)) return refuser('Écris le prix pour un an, par exemple 99,90.', champAnnuel);
    if (champLien.value.trim() && !lien) return refuser("Cette adresse web n'est pas valable.", champLien);
    // Un ami déjà noté garde son compte ; un nouveau doit sa part à partir d'aujourd'hui
    const noms = [...new Set(champAmis.value.split(',').map(x => x.trim().slice(0, 30)).filter(Boolean))];
    if (partage() && noms.length > partage() - 1) return refuser(`À ${partage()} avec toi, cela fait ${compter(partage() - 1, 'prénom')} au plus.`, champAmis);
    const amis = partage() && noms.length ? noms.map(nom => (abo && abo.amis || []).find(a => a.nom === nom) || { nom, depuis: iso(jour(aujourdhui(), -1)) }) : null;
    const cible = abo || { id: Date.now().toString(36), statut: '' };
    // Date inchangée : on garde la date d'origine (un abo du 31 reste au 31)
    const memeDate = abo && date === dateAffichee && abo.rythme === choix.rythme;
    const nouvelleDate = memeDate ? abo.date : date;
    const aChange = change();
    if (aChange && dejaPaye && passe.garder) {
      const versions = abo.avant || [], derniere = versions[versions.length - 1];
      // Deux changements le même jour : l'ancien prix est déjà retenu
      if (!derniere || derniere.jusqua < jourMeme) abo.avant = [...versions, { ...versionDe(abo), jusqua: jourMeme }];
    } else if (aChange) delete abo.avant;
    const premier = abo && (dejaPaye || !aChange) && (abo.debut || abo.date);
    cible.debut = premier && premier < nouvelleDate ? premier : nouvelleDate;
    Object.assign(cible, choix, { nom, prix: texte, date: nouvelleDate });
    if (choix.devise && !tauxPublic(choix.devise)) {
      changerTaux(choix.devise, lireTaux(champTaux.value));
      enregistrerReglages();
    }
    // Le suivi tient tant que le service reste le même
    if (tarif && (serviceDe(nom) !== tarif.cle.split('/')[0] || choix.rythme !== (formuleDe(tarif) || {}).rythme && choix.rythme !== 'Par mois')) tarif = null;
    if (tarif && formuleDe(tarif) && formuleDe(tarif).prix === Number(texte)) tarif = { ...tarif, prix: texte };
    if (tarif && deviseTarif(tarif) !== (choix.devise || reglages.devise)) tarif = null; // monnaie changée : ce n'est plus le même prix public
    if (tarif) { tarif = { ...tarif }; delete tarif.maj; } // le prix vient d'être revu à la main
    const facultatifs = { payeur: champPayeur.value, tarif, amis, devise: choix.devise, partage: partage(), lien, compte: champCompte.value.trim(), notes: champNotes.value.trim() };
    if (!fini) Object.assign(facultatifs, {
      essai: champEssai.value, engagement: champEngagement.value, jours: champJours.value && Number(champJours.value),
      annuel: texteAnnuel, prochainPrix: texteFutur && { le: champFuturLe.value, prix: texteFutur }
    });
    for (const [cle, valeur] of Object.entries(facultatifs)) if (valeur || (cle === 'jours' && valeur === 0)) cible[cle] = valeur; else delete cible[cle];
    if (depuis) cible.depuis = depuis; else delete cible.depuis;
    if (fini) { if (champFin.value) cible.fin = champFin.value; else delete cible.fin; }
    if (!abo) abos.push(cible);
    lierTarifs(abos);
    enregistrer();
    if (!abo) vibrer('etoile');
    if (choix.rappel && reglages.rappels && peut('demanderNotifications')) Android.demanderNotifications();
    if (abo) retour(); else ouvrir('accueil');
  };
  return [
    h('div', { class: 'haut' }, rond('fermer', 'Fermer', retour), h('h1', {}, abo ? 'Modifier' : 'Nouvelle étoile')),
    rapides,
    apercu,
    h('form', { onsubmit: valider, novalidate: '' },
      h('label', { class: 'saisie-prix' }, 'Prix', champPrix),
      blocFormules,
      blocRythme,
      question,
      h('label', { class: 'champ' }, 'Nom', champNom),
      !fini && h('label', { class: 'champ' }, abo ? 'Prochain prélèvement' : "Jour du prélèvement (aujourd'hui par défaut)", champDate),
      h('label', { class: 'champ' }, "Abonné depuis (facultatif, pour l'analyse)", champDepuis),
      fini && h('label', { class: 'champ' }, "Résilié le (pour l'analyse)", champFin),
      logo,
      !fini && rappelsPossibles && rappel,
      options,
      h('div', { class: 'bas' }, erreur, h('button', { class: 'gros accent', type: 'submit' }, abo ? 'Enregistrer' : "Allumer l'étoile")))
  ];
}

// Popup : logo ou lettres, et couleur. Ne modifie choix qu'en validant.
function choisirLogo(choix, fini) {
  const essai = { icone: choix.icone, couleur: choix.couleur, lettres: choix.lettres };
  const simple = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/œ/g, 'oe').trim();
  const apercu = h('div', { class: 'apercu' });

  // Couleurs
  const pastilles = PALETTE.map((c, i) => h('button', { class: 'pastille', style: `background:${c}`, 'aria-label': `Couleur ${i + 1}`, onclick: () => { essai.couleur = c; regler(); maj(); } }));
  const auto = h('button', { class: 'puce', onclick: () => { essai.couleur = ''; regler(); maj(); } }, "Couleur d'origine");
  const perso = h('button', { class: 'puce', 'aria-expanded': 'false', onclick: () => {
    curseurs.hidden = !curseurs.hidden;
    perso.setAttribute('aria-expanded', String(!curseurs.hidden));
  } }, 'Personnaliser');
  const curseur = (nom, max) => h('input', { type: 'range', min: 0, max, 'aria-label': nom, oninput: () => {
    essai.couleur = depuisHsl(+teinte.value, +vivacite.value, +clarte.value);
    maj();
  } });
  const teinte = curseur('Teinte', 359), vivacite = curseur('Vivacité', 100), clarte = curseur('Clarté', 100);
  const curseurs = h('div', { class: 'curseurs', hidden: '' },
    [['Teinte', teinte], ['Vivacité', vivacite], ['Clarté', clarte]].map(([nom, c]) => h('label', {}, nom, c)));
  const regler = () => [teinte.value, vivacite.value, clarte.value] = versHsl(couleur(essai));

  // Logos
  const lettres = h('input', { maxlength: 3, autocomplete: 'off', placeholder: 'Ex. : N, TV, C+', value: essai.lettres, oninput: () => { essai.lettres = lettres.value.trim(); maj(); } });
  const boutons = {};
  const groupes = Object.entries(GROUPES).map(([titre, logos]) => h('section', {}, h('h3', {}, titre),
    h('div', { class: 'icones' }, Object.keys(logos).map(n => boutons[n] = h('button', { 'aria-label': logos[n][0], title: logos[n][0], onclick: () => {
      essai.icone = n;
      essai.lettres = lettres.value = '';
      if (!essai.couleur) regler();
      maj();
    } }, tuile({ icone: n }))))));
  const rien = h('p', { class: 'note', hidden: '' }, 'Aucun logo trouvé. Essaie un autre mot, ou écris des lettres.');
  const recherche = h('input', { type: 'search', autocomplete: 'off', placeholder: 'Film, sport, banque…', oninput: () => {
    const mots = simple(recherche.value).split(/\s+/);
    groupes.forEach((section, i) => {
      const [titre, logos] = Object.entries(GROUPES)[i];
      let visibles = 0;
      Object.keys(logos).forEach(n => {
        const texte = ' ' + simple(`${titre} ${logos[n][0]} ${logos[n][2]} ${T(titre)} ${T(logos[n][0])}`);
        const ok = mots.every(m => texte.includes(' ' + m));
        boutons[n].hidden = !ok;
        if (ok) visibles++;
      });
      section.hidden = !visibles;
    });
    rien.hidden = groupes.some(s => !s.hidden);
  } });

  const maj = () => {
    apercu.replaceChildren(tuile(essai, true));
    pastilles.forEach((p, i) => p.setAttribute('aria-pressed', String(essai.couleur === PALETTE[i])));
    auto.setAttribute('aria-pressed', String(!essai.couleur));
    Object.keys(boutons).forEach(n => boutons[n].setAttribute('aria-pressed', String(!essai.lettres && essai.icone === n)));
  };
  regler();
  maj();
  const popup = dialogue('', 'Logo et couleur',
    h('div', { class: 'popup-corps' },
      h('div', { class: 'haut' }, h('h2', {}, 'Logo et couleur'), rond('fermer', 'Fermer', () => popup.close())),
      apercu,
      h('div', { class: 'defile' },
        h('h3', {}, 'Couleur'),
        h('div', { class: 'palette' }, pastilles),
        h('div', { class: 'puces' }, auto, perso),
        curseurs,
        h('label', { class: 'champ' }, 'Lettres à la place du logo', lettres),
        h('label', { class: 'champ' }, 'Chercher un logo', recherche),
        rien, groupes),
      h('button', { class: 'gros accent', onclick: () => { Object.assign(choix, essai); popup.close(); fini(); } }, 'Choisir')));
}
