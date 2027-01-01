// Liste des abonnements, détail et résiliation.

function liste() {
  const groupe = vue.id && vue.id.groupe;
  const garder = a => !groupe || groupeDe(a) === groupe;
  const enCours = actifs().filter(garder);
  const finis = reglages.finis ? abos.filter(a => a.statut === 'fini' && garder(a)) : [];
  const simple = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const resultat = h('div', {});
  const champ = h('input', { type: 'search', autocomplete: 'off', placeholder: "Nom, groupe ou note", value: vue.cherche || '', oninput: () => { vue.cherche = champ.value; montrer(); } });
  const section = (titre, siens, faire, total) => siens.length > 0 && [
    h('h2', { class: 'avec-total' }, titre, total && h('small', {}, montant(siens.reduce((s, a) => s + cout(a), 0)))),
    h('ul', { class: 'traits' }, siens.map(faire))];
  const montrer = () => {
    const mot = simple(champ.value), ok = a => simple(`${a.nom} ${T(groupeDe(a))} ${a.notes || ''}`).includes(mot);
    const L = enCours.filter(ok).sort(TRIS[reglages.tri]), F = finis.filter(ok);
    const jours = a => prochaine(a) ? ecart(prochaine(a)) : Infinity;
    const blocs = reglages.tri === 'date' ? [
      section('Cette semaine', L.filter(a => jours(a) <= 7), ligneProchaine, true),
      section('Dans les 30 jours', L.filter(a => jours(a) > 7 && jours(a) <= 30), ligneProchaine, true),
      section('Plus tard', L.filter(a => jours(a) > 30), ligneProchaine, true)]
      : [section(reglages.tri === 'prix' ? 'Du plus cher au moins cher' : 'De A à Z', L, ligneProchaine)];
    blocs.push(section('Étoiles éteintes', F, a => ligne(a, h('small', {}, a.fin ? `Résilié le ${dateLongue(lire(a.fin))}` : 'Résilié'), montantDe(a), '', 'eteint')));
    resultat.replaceChildren(...blocs.flat(2).filter(Boolean));
    if (!L.length && !F.length) resultat.replaceChildren(h('p', { class: 'note' }, mot ? 'Aucun abonnement à ce nom.' : 'Aucun abonnement.'));
  };
  montrer();
  if (vue.id && vue.id.chercher && !vue.cherche) setTimeout(() => { if (champ.isConnected) champ.focus(); }, 380); // après l'arrivée de l'écran
  return [
    h('div', { class: 'haut' }, rond('retour', 'Retour', retour), h('h1', {}, groupe || compter(enCours.length, 'abonnement')), boutonPlus()),
    h('label', { class: 'champ' }, 'Chercher', champ),
    h('div', { class: 'puces' }, Object.entries({ date: 'Date', prix: 'Prix', nom: 'Nom' }).map(([cle, texte]) => h('button', { class: 'puce', 'aria-pressed': String(reglages.tri === cle), onclick: e => {
      reglages.tri = cle;
      enregistrerReglages();
      e.currentTarget.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget)));
      montrer();
    } }, texte))),
    resultat
  ];
}

function changerStatut(abo, statut) {
  const jourMeme = iso(aujourdhui());
  if (statut === 'fini') abo.fin = jourMeme;
  else if (abo.statut === 'fini') { // repris : on retient la pause pour ne pas la compter dans l'analyse
    if (abo.fin && abo.fin < jourMeme) abo.pauses = [...(abo.pauses || []), { du: abo.fin, au: jourMeme }];
    delete abo.fin;
  }
  abo.statut = statut;
  enregistrer();
}

function ouvrirLien(lien) {
  if (peut('ouvrirLien')) Android.ouvrirLien(lien); else window.open(lien, '_blank', 'noopener');
}

function detail(abo) {
  const d = prochaine(abo);
  const statut = s => () => { changerStatut(abo, s); afficher('surplace'); };
  const info = (nom, valeur, cls) => h('li', {}, h('span', { class: 'doux' }, nom), h('b', { class: cls }, valeur));
  let sur = false;
  const supprimer = h('button', { class: 'gros discret', onclick: () => {
    if (!sur) { sur = true; supprimer.textContent = 'Appuie encore pour supprimer'; return; }
    abos = abos.filter(a => a !== abo);
    enregistrer();
    retour();
  } }, 'Supprimer');
  const engage = abo.engagement && lire(abo.engagement) >= aujourdhui();
  const fini = abo.statut === 'fini', resilier = abo.statut === 'resilier';
  const pause = !fini && enPause(abo);
  const paye = prelevements(abo, lire(debutDe(abo) || iso(aujourdhui())), aujourdhui());
  return [
    h('div', { class: 'haut' }, rond('retour', 'Retour', retour), h('i'), rond('crayon', 'Modifier', () => ouvrir('ajout', abo.id))),
    h('div', { class: 'fiche' + (fini ? ' eteinte' : '') },
      decorFiche(abo), h('h1', {}, abo.nom), h('p', { class: 'montant' }, montantDe(abo)), h('p', { class: 'doux' }, abo.rythme.toLowerCase() + (abo.partage ? `, ta part sur ${montant(prix(abo), deviseDe(abo))} à ${abo.partage}` : ''))),
    h('ul', { class: 'infos' },
      !fini && info('Prochain prélèvement', d ? quand(d) : 'À compléter'),
      !fini && abo.essai && lire(abo.essai) >= aujourdhui() && info("Fin de l'essai gratuit", quand(lire(abo.essai))),
      !fini && abo.prochainPrix && info(`À partir du ${dateLongue(lire(abo.prochainPrix.le))}`, montant(prix(abo.prochainPrix) / (abo.partage || 1), deviseDe(abo))),
      !fini && engage && info("Engagé jusqu'au", dateLongue(lire(abo.engagement))),
      info('Coût sur un an', montant(parMois(abo) * 12)),
      paye.length > 0 && info(`Payé depuis le ${lire(debutDe(abo)).toLocaleDateString(LOCALE)}`, montant(paye.reduce((s, p) => s + p.prix, 0))),
      !fini && rappelsPossibles && info('Rappel', !reglages.rappels ? 'Désactivé' : abo.rappel === false ? 'Non' : rappelsBloques() ? `Bloqué par ${SYSTEME}` : avant(joursDe(abo))),
      fini && abo.fin && info('Résilié le', dateLongue(lire(abo.fin))),
      info('État', fini ? 'Résilié' : resilier ? 'À résilier' : pause ? 'En pause' : 'Actif', resilier && 'rouge'),
      payeurDe(abo) && info('Payé par', abo.payeur),
      abo.compte && info('Compte', abo.compte)),
    reglages.suivrePrix && nouveauxPrix([abo]).map(x => h('div', { class: 'alerte info' }, dessin('coins'), h('span', {}, phrasePrix(x)), h('button', { onclick: () => montrerPrix(x) }, 'Voir'))),
    !fini && !pause && prix(abo) > 0 && suiviUsage(abo),
    courbePrix(abo), amisDe(abo),
    abo.notes && h('p', { class: 'notes' }, abo.notes),
    abo.lien && h('button', { class: 'gros lien-web', onclick: () => ouvrirLien(abo.lien) }, 'Ouvrir la page de résiliation'),
    (resilier || (!fini && abo.lien)) && h('button', { class: 'gros lien-web', onclick: () => ouvrir('lettre', abo.id) }, 'Écrire la lettre de résiliation'),
    !fini && engage && h('p', { class: 'note' }, `Tu es engagé jusqu'au ${dateLongue(lire(abo.engagement))} : partir avant peut coûter des frais.`),
    !fini && h('p', { class: 'note' }, resilier && d ? `Résilie-le avant le ${dateLongue(d)} pour ne pas payer la prochaine fois.` : pause ? `Repris le ${dateLongue(lire(pause.au))}. D'ici là, il n'est pas compté.` : `Sans lui, tu paierais ${montant(Math.max(0, somme(actifs()) - parMois(abo)))} par mois.`),
    h('div', { class: 'bas' },
      fini ? h('button', { class: 'gros accent', onclick: statut('') }, 'Rallumer cette étoile')
        : resilier ? [h('button', { class: 'gros accent', onclick: () => { changerStatut(abo, 'fini'); vibrer('eteint'); remplacer('parti', abo.id); } }, "C'est résilié"), h('button', { class: 'gros', onclick: statut('') }, 'Je le garde')]
          : [h('button', { class: 'gros accent', onclick: statut('resilier') }, 'Je veux le résilier'),
            h('button', { class: 'gros', onclick: () => pause ? reprendre(abo) : mettreEnPause(abo) }, pause ? 'Reprendre maintenant' : 'Mettre en pause')],
      supprimer)
  ];
}

// Juste après une résiliation
function parti(abo) {
  const reste = actifs();
  return [
    h('div', { class: 'scene' }, svg(390, 400, poussiere(60, 390, 400) + '<path class="filante" d="M212 238Q268 212 300 136"/>' + etoile(306, 88, 40) + abonaute('rotate(-8 130 276) translate(24 142) scale(2.4)', OUVERT, { tient: true, premier: 'adieu' }))),
    h('div', { class: 'vide' }, h('h1', {}, `${abo.nom} a filé`),
      h('p', {}, 'Tu gardes ', h('b', { class: 'gain' }, montant(parMois(abo) * 12)), ' par an.'),
      h('p', {}, reste.length ? `Avec ${compter(reste.length, 'abonnement')}, ton ciel devient : ${nomsCiel(reste.length)}, pour ${montant(somme(reste))} par mois.` : "Tu n'as plus aucun abonnement en cours.")),
    h('div', { class: 'bas' },
      h('button', { class: 'gros accent', onclick: () => ouvrir('accueil') }, "Retour à l'accueil"),
      h('button', { class: 'gros discret neutre', onclick: () => { changerStatut(abo, ''); remplacer('detail', abo.id); } }, 'Annuler, je le garde'))
  ];
}
