// Simulateur, lettre de résiliation, pause, objectif, trophées et dettes entre amis.

const enTete = titre => h('div', { class: 'haut' }, rond('retour', 'Retour', retour), h('h1', {}, titre));

// Petit message qui passe en haut de l'écran, pour ne cacher aucun bouton
function bulle(texte, icone = 'trophy') {
  document.querySelectorAll('.bulle').forEach(b => b.remove());
  const b = h('div', { class: 'bulle', role: 'status' }, dessin(icone, 22), h('span', {}, texte));
  document.body.append(b);
  setTimeout(() => b.remove(), 4200);
}
function feterTrophees() {
  const avant = nombreTrophees(), neufs = gagnerTrophees(abos);
  if (!neufs.length) return;
  vibrer('victoire');
  enregistrerReglages();
  bulle(neufs.length > 1 ? `${neufs.length} trophées gagnés` : `Trophée gagné : ${neufs[0][1]}`);
  const gagnee = COMBINAISONS.filter(c => c[2] > avant && c[2] <= nombreTrophees()).pop();
  if (gagnee) setTimeout(() => bulle(`Nouvelle combinaison : ${gagnee[1]}`, 'rocket'), 4300);
}

// Boutons en bas de l'analyse
function outils() {
  const o = (icone, titre, texte, faire) => h('button', { onclick: faire }, h('span', { class: 'rubrique-icone' }, dessin(icone, 22)), h('b', {}, titre), h('small', {}, texte));
  return [h('h2', {}, 'Pour aller plus loin'), h('div', { class: 'outils' },
    actifs().length > 0 && o('lightbulb', 'Et si… ?', 'Éteins des étoiles pour voir ton nouveau total', () => ouvrir('simulateur')),
    o('piggy-bank', 'Objectif', reglages.objectif ? `${enDevise(reglages.objectif)} par an` : 'Choisis combien économiser', choisirObjectif),
    actifs().length > 0 && o('coins', 'Économiser', 'Doublons, paiement à l\'année, défi du mois', () => ouvrir('pistes')),
    actifs().length > 0 && o('calendrier', 'Agenda', 'Mets tes prélèvements dans ton calendrier', () => message('Ajouter à ton agenda ?',
      "L'appli crée un fichier avec les prélèvements des 12 prochains mois. Ouvre-le ensuite pour les ajouter à ton agenda. Si un abonnement change, il faudra le refaire.", 'Créer le fichier',
      () => enregistrerFichier('abonaute-agenda.ics', agenda(abos), 'text/calendar'), 'agenda')))];
}

// --- Et si… ? ---------------------------------------------------------------
function simulateur() {
  const liste = actifs().filter(a => !enPause(a)).sort(TRIS.prix), eteints = new Set();
  const ciel = h('div', { class: 'un-ciel essai' }), total = h('p', { class: 'total' }), sous = h('p', { class: 'sous-total' }), bas = h('div', { class: 'bas' });
  const montrer = () => {
    const reste = liste.filter(a => !eteints.has(a)), gain = somme(liste) - somme(reste);
    total.textContent = montant(somme(reste));
    sous.textContent = gain > .004 ? `par mois. Tu gagnerais ${montant(gain * 12)} par an` : 'par mois. Touche ce que tu voudrais arrêter';
    const n = decouper(reste.length)[0];
    ciel.replaceChildren(...(n ? [constellation(reste.slice(0, n).map(pourCiel), { h: 210, mx: 60, my: 26, poussiere: 40 })] : []));
    bas.replaceChildren(...(eteints.size ? [h('button', { class: 'gros accent', onclick: () => message(`Marquer « à résilier » ?`, `${[...eteints].map(a => a.nom).join(', ')} : l'appli te rappellera de les résilier avant le prochain prélèvement.`, 'Marquer', () => {
      eteints.forEach(a => { a.statut = 'resilier'; });
      enregistrer();
      ouvrir('accueil');
    }, 'rappel') }, `Marquer ${eteints.size > 1 ? `ces ${eteints.size} abonnements` : 'cet abonnement'} à résilier`)] : []));
  };
  montrer();
  return [enTete('Et si… ?'), ciel, total, sous,
    h('ul', { class: 'traits simulation' }, liste.map(abo => {
      const b = h('button', { class: 'ligne', role: 'switch', 'aria-checked': 'true', onclick: () => {
        const eteint = !eteints.has(abo);
        eteints[eteint ? 'add' : 'delete'](abo);
        b.setAttribute('aria-checked', String(!eteint));
        b.classList.toggle('eteint', eteint);
        montrer();
      } }, tuile(abo), h('span', { class: 'nom' }, abo.nom, h('small', {}, `${montant(parMois(abo) * 12)} par an`)), h('span', { class: 'bascule nue' }, h('i')));
      return h('li', {}, b);
    })),
    h('p', { class: 'note' }, "Rien n'est modifié tant que tu ne touches pas le bouton."), bas];
}

// --- Objectif ---------------------------------------------------------------
function choisirObjectif() {
  const saisie = h('input', { inputmode: 'decimal', autocomplete: 'off', maxlength: 10, placeholder: 'Ex. : 200', value: reglages.objectif ? ecrire(reglages.objectif) : null });
  const erreur = h('p', { class: 'erreur', role: 'alert' });
  const garder = n => { reglages.objectif = n; enregistrerReglages(); popup.close(); afficher(); feterTrophees(); };
  const popup = dialogue('petite', "Objectif d'économie", scene('objectif'), h('h2', {}, "Objectif d'économie"),
    h('p', { class: 'doux' }, `Chaque abonnement résilié en ${aujourdhui().getFullYear()} compte pour ce qu'il coûtait sur un an.`),
    h('label', { class: 'champ' }, 'Je veux économiser, par an', saisie), erreur,
    h('div', { class: 'bas' }, h('button', { class: 'gros accent', onclick: () => {
      const t = lirePrix(saisie.value);
      if (!estPrix(t) || !Number(t)) { erreur.textContent = 'Écris un montant, par exemple 200.'; return; }
      garder(Number(t));
    } }, 'Valider'), reglages.objectif > 0 && h('button', { class: 'gros', onclick: () => garder(0) }, "Retirer l'objectif")));
}
function avancement() {
  if (!reglages.objectif) return null;
  const fait = economies(abos), part = Math.min(1, fait / reglages.objectif);
  return h('button', { class: 'objectif', onclick: choisirObjectif }, h('span', {}, h('b', {}, part >= 1 ? 'Objectif atteint !' : `Objectif : ${montant(reglages.objectif)}`), h('small', {}, `${montant(fait)} économisés en ${aujourdhui().getFullYear()}`)),
    h('div', { class: 'jauge', 'aria-hidden': 'true' }, h('span', { style: `width:${part * 100}%` })));
}

// --- Trophées ---------------------------------------------------------------
// Médaille à la couleur du niveau atteint
const medaille = (t, taille) => h('span', { class: `medaille ${metalDe(t)}${niveauDe(t) ? ' gagnee' : ''}` }, dessin(t[3], taille));
function trophees() {
  return [enTete('Trophées'),
    h('p', { class: 'sous-total' }, reglages.filantes ? `${compter(reglages.filantes, 'étoile')} filante${reglages.filantes > 1 ? 's' : ''} brisée${reglages.filantes > 1 ? 's' : ''}, dont ${reglages.rares} de couleur` : 'Touche les étoiles filantes de ton ciel pour les briser'),
    h('div', { class: 'vitrine' }, TROPHEES.map((t, i) => {
      const n = niveauDe(t), suite = suiteDe(t, abos);
      return h('div', { style: `--i:${i}` }, medaille(t, 30), h('b', {}, t[1]),
        t.seuils && h('span', { class: 'niveaux', role: 'img', 'aria-label': `Niveau ${n} sur 3` }, NIVEAUX.map((m, k) => h('i', { class: k < n ? m : '' }))),
        h('small', {}, suite ? suite.texte : `Le ${dateLongue(lire(dernierJour(t)))}`),
        suite && suite.but > 1 && [h('span', { class: 'jauge', 'aria-hidden': 'true' }, h('span', { style: `width:${suite.fait / suite.but * 100}%` })), h('small', { class: 'compte' }, `${suite.fait} sur ${suite.but}`)]);
    }))];
}

// --- Tu l'utilises encore ? -----------------------------------------------------
function questionUsage() {
  const abo = aInterroger(actifs());
  if (!abo) return null;
  const repondre = faire => () => { reglages.question = iso(aujourdhui()); enregistrerReglages(); faire(); enregistrer(); };
  return h('div', { class: 'usage' }, h('div', {}, tuile(abo), h('span', {}, h('b', {}, `Tu utilises encore ${abo.nom} ?`), h('small', {}, `Il te coûte ${montant(parMois(abo) * 12)} par an`))),
    h('div', { class: 'deux' },
      h('button', { class: 'gros', onclick: repondre(() => { abo.utilise = iso(aujourdhui()); afficher(); }) }, 'Oui'),
      h('button', { class: 'gros accent', onclick: repondre(() => { abo.statut = 'resilier'; ouvrir('detail', abo.id); }) }, 'Plus vraiment')));
}

// --- Pause ------------------------------------------------------------------
function mettreEnPause(abo) {
  const saisie = h('input', { type: 'date', min: iso(jour(aujourdhui(), 1)), value: iso(plusMois(aujourdhui(), 1)) }), erreur = h('p', { class: 'erreur', role: 'alert' });
  const popup = dialogue('petite', 'Mettre en pause', scene('pause'), h('h2', {}, 'Mettre en pause'),
    h('p', { class: 'doux' }, `L'appli ne comptera plus ${abo.nom} et ne te préviendra plus jusqu'à la reprise. Pense à le mettre en pause aussi sur le site du service.`),
    h('label', { class: 'champ' }, 'Reprise le', saisie), erreur,
    h('div', { class: 'bas' }, h('button', { class: 'gros accent', onclick: () => {
      if (!estDate(saisie.value) || lire(saisie.value) <= aujourdhui()) { erreur.textContent = 'Choisis une date future.'; return; }
      abo.pauses = [...(abo.pauses || []), { du: iso(aujourdhui()), au: saisie.value }];
      enregistrer();
      popup.close();
      afficher('surplace');
    } }, 'Mettre en pause'), h('button', { class: 'gros', onclick: () => popup.close() }, 'Annuler')));
}
function reprendre(abo) {
  const p = enPause(abo), jourMeme = iso(aujourdhui());
  abo.pauses = abo.pauses.flatMap(x => x !== p ? [x] : p.du < jourMeme ? [{ du: p.du, au: jourMeme }] : []);
  if (!abo.pauses.length) delete abo.pauses;
  enregistrer();
  afficher('surplace');
}

// --- Lettre de résiliation ----------------------------------------------------
// Dans la langue de l'appli. compte et fin (d'engagement) sont vides si on ne les connaît pas.
const LETTRES = {
  fr: (a, compte, fin, nom, date) => `Objet : résiliation de mon abonnement ${a}

Madame, Monsieur,

Je vous demande de résilier mon abonnement ${a}${compte && ` (compte ou numéro de client : ${compte})`}, ${fin ? `à la fin de mon engagement, le ${fin}` : 'à la première date possible'}.

Merci de me confirmer par écrit la date de fin du contrat, et de ne plus rien prélever après cette date.

Cordialement,
${nom || '[Ton nom]'}
Le ${date}`,
  en: (a, compte, fin, nom, date) => `Subject: cancellation of my ${a} subscription

Dear Sir or Madam,

Please cancel my ${a} subscription${compte && ` (account or customer number: ${compte})`}, ${fin ? `at the end of my commitment, on ${fin}` : 'as soon as possible'}.

Please confirm the end date in writing, and do not take any payment after it.

Yours faithfully,
${nom || '[Your name]'}
${date}`,
  es: (a, compte, fin, nom, date) => `Asunto: baja de mi suscripción a ${a}

Estimados señores:

Les solicito que den de baja mi suscripción a ${a}${compte && ` (cuenta o número de cliente: ${compte})`} ${fin ? `al finalizar mi permanencia, el ${fin}` : 'en la primera fecha posible'}.

Les ruego que me confirmen por escrito la fecha de fin del contrato y que no realicen ningún cobro después de esa fecha.

Atentamente,
${nom || '[Tu nombre]'}
${date}`,
  de: (a, compte, fin, nom, date) => `Betreff: Kündigung meines Abonnements ${a}

Sehr geehrte Damen und Herren,

hiermit kündige ich mein Abonnement ${a}${compte && ` (Konto- oder Kundennummer: ${compte})`} ${fin ? `zum Ende der Vertragslaufzeit am ${fin}` : 'zum nächstmöglichen Zeitpunkt'}.

Bitte bestätigen Sie mir das Vertragsende schriftlich und buchen Sie nach diesem Datum nichts mehr ab.

Mit freundlichen Grüßen
${nom || '[Dein Name]'}
${date}`,
  it: (a, compte, fin, nom, date) => `Oggetto: disdetta del mio abbonamento ${a}

Gentili Signore e Signori,

chiedo la disdetta del mio abbonamento ${a}${compte && ` (account o numero cliente: ${compte})`} ${fin ? `alla fine del vincolo contrattuale, in data ${fin}` : 'alla prima data possibile'}.

Vi prego di confermarmi per iscritto la data di fine del contratto e di non effettuare alcun addebito dopo tale data.

Cordiali saluti,
${nom || '[Il tuo nome]'}
${date}`,
  pt: (a, compte, fin, nom, date) => `Assunto: cancelamento da minha subscrição ${a}

Exmos. Senhores,

Solicito o cancelamento da minha subscrição ${a}${compte && ` (conta ou número de cliente: ${compte})`} ${fin ? `no fim do período de fidelização, em ${fin}` : 'na primeira data possível'}.

Agradeço que me confirmem por escrito a data de fim do contrato e que não efetuem qualquer cobrança após essa data.

Com os melhores cumprimentos,
${nom || '[O teu nome]'}
${date}`,
  nl: (a, compte, fin, nom, date) => `Betreft: opzegging van mijn abonnement ${a}

Geachte heer, mevrouw,

Hierbij zeg ik mijn abonnement ${a}${compte && ` (account- of klantnummer: ${compte})`} op, ${fin ? `per het einde van mijn contract op ${fin}` : 'per de eerst mogelijke datum'}.

Ik verzoek u de einddatum van het contract schriftelijk te bevestigen en daarna niets meer af te schrijven.

Met vriendelijke groet,
${nom || '[Je naam]'}
${date}`
};
const texteLettre = (abo, nom) => LETTRES[LANGUE](abo.nom, abo.compte || '', abo.engagement && lire(abo.engagement) >= aujourdhui() ? lire(abo.engagement).toLocaleDateString(LOCALE) : '', nom, aujourdhui().toLocaleDateString(LOCALE));
function lettre(abo) {
  const nom = h('input', { autocomplete: 'name', maxlength: 80, oninput: () => { if (!modifie) zone.value = texteLettre(abo, nom.value.trim()); } });
  let modifie = false;
  const zone = h('textarea', { rows: 13, oninput: () => { modifie = true; } }, texteLettre(abo, ''));
  const copier = h('button', { class: 'gros accent', onclick: () => {
    zone.focus();
    zone.select();
    zone.setSelectionRange(0, zone.value.length);
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) {}
    copier.textContent = ok ? 'Copié !' : 'Texte sélectionné : copie-le';
  } }, 'Copier le texte');
  const envoyer = peut('partager') ? () => Android.partager(zone.value) : navigator.share ? () => navigator.share({ text: zone.value }).catch(() => {}) : null;
  return [enTete('Ma lettre'),
    h('p', { class: 'doux' }, 'Relis-la et change ce que tu veux, puis envoie-la au service client. Un abonnement pris en ligne doit aussi pouvoir se résilier en ligne.'),
    h('div', { class: 'reglages' }, h('label', { class: 'champ' }, 'Ton nom (il reste sur ton appareil)', nom), h('label', { class: 'champ' }, 'Lettre', zone)),
    h('div', { class: 'bas' }, copier, envoyer && h('button', { class: 'gros', onclick: envoyer }, 'Envoyer avec une autre appli'))];
}

// --- Qui te doit combien --------------------------------------------------------
function regler(ami, liste) {
  liste.forEach(abo => { const a = abo.amis.find(x => x.nom === ami); if (a) a.depuis = iso(aujourdhui()); });
  enregistrer();
  afficher('surplace');
}
const ligneDette = (nom, total, sous, liste) => h('li', { class: 'dette' }, h('span', { class: 'nom' }, nom, h('small', {}, sous)), h('b', {}, montant(total)),
  total > .004 && h('button', { class: 'puce', onclick: () => message(`${nom} t'a remboursé ?`, `${enDevise(total)} seront remis à zéro.`, "Oui, c'est réglé", () => regler(nom, liste), 'rembourse') }, 'Réglé'));
function onTeDoit() {
  const L = dettes(abos);
  return L.length > 0 && [h('h2', {}, 'On te doit'), h('ul', { class: 'infos' }, L.map(d => ligneDette(d.nom, d.total, d.abos.map(a => a.nom).join(', '), d.abos)))];
}
const amisDe = abo => (abo.amis || []).length > 0 && [h('h2', {}, 'Partagé avec'), h('ul', { class: 'infos' }, abo.amis.map(a => {
  const du = dette(abo, a);
  return ligneDette(a.nom, du, du > .004 ? 'te doit' : 'rien à te rembourser', [abo]);
}))];

// --- Évolution du prix ------------------------------------------------------------
function courbePrix(abo) {
  const L = [];
  let du = debutDe(abo);
  versionsDe(abo).forEach(v => {
    const p = prix(v), d = L[L.length - 1];
    if (!d || d.p !== p || d.devise !== deviseDe(v)) L.push({ p, du, devise: deviseDe(v), rythme: v.rythme });
    if (v.jusqua) du = v.jusqua;
  });
  // Un autre rythme ou une autre monnaie ne se compare pas
  if (L.length < 2 || L.some(x => x.devise !== L[0].devise || x.rythme !== L[0].rythme)) return null;
  const l = 350, haut = 34, bas = 92, t0 = +lire(L[0].du), t1 = Math.max(+aujourdhui(), +plusMois(lire(L[L.length - 1].du), 1));
  const x = d => 12 + (d - t0) / Math.max(1, t1 - t0) * (l - 24), max = Math.max(...L.map(v => v.p)), min = Math.min(...L.map(v => v.p));
  const y = p => bas - (p - min) / Math.max(.01, max - min) * (bas - haut);
  let chemin = '';
  L.forEach((v, i) => { chemin += i ? `H${chiffre(x(+lire(v.du)))}V${chiffre(y(v.p))}` : `M${x(t0)} ${chiffre(y(v.p))}`; });
  // Seuls le premier et le dernier prix sont écrits, du côté où la ligne ne passe pas
  const nom = (v, X, cote, autre) => `<text class="nom" x="${X}" y="${chiffre(y(v.p) + (v.p < autre.p ? 18 : -10))}" text-anchor="${cote}">${echapper(montant(v.p, v.devise))}</text>`;
  const premier = L[0], dernier = L[L.length - 1], ecart_ = dernier.p - premier.p, annee = d => lire(d).toLocaleDateString(LOCALE, { month: 'short', year: 'numeric' });
  return [h('h2', {}, 'Évolution du prix'), h('div', { class: 'graphique courbe' }, svg(l, 136, `<path class="axe" d="M0 116H${l}"/><path class="trace-prix trace" pathLength="1" d="${chemin}H${l - 12}"/>`
    + L.slice(1).map(v => cercle(x(+lire(v.du)), y(v.p), 4.5, 'class="point-prix"')).join('') + nom(premier, 12, 'start', L[1]) + nom(dernier, l - 12, 'end', L[L.length - 2])
    + `<text class="doux" x="12" y="132">${annee(premier.du)}</text><text class="doux" x="${l - 12}" y="132" text-anchor="end">${t1 > +aujourdhui() ? new Date(t1).toLocaleDateString(LOCALE, { month: 'short', year: 'numeric' }) : "aujourd'hui"}</text>`, L.map(v => `${annee(v.du)} : ${montant(v.p, v.devise)}`).join(', '), 'ciel')),
    Math.abs(ecart_) > .004 && h('p', { class: 'note' }, `${montant(Math.abs(ecart_), dernier.devise)} de ${ecart_ > 0 ? 'plus' : 'moins'} qu'au début` + (premier.p && !reglages.masquer ? `, soit ${ecart_ > 0 ? '+' : '−'}${Math.round(Math.abs(ecart_) / premier.p * 100)} %.` : '.'))];
}
