// Économiser (défi, doublons, paiement à l'année, usage), famille, et l'écran de l'abonaute.

const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
const carte = (icone, titre, texte, ...suite) => h('section', { class: 'piste' }, h('div', { class: 'piste-titre' }, h('span', { class: 'rubrique-icone' }, dessin(icone, 22)), h('b', {}, titre)), h('p', {}, texte), suite);
const versAbo = abo => h('button', { class: 'puce', onclick: () => ouvrir('detail', abo.id) }, h('span', { class: 'puce-tuile' }, tuile(abo)), abo.nom);

function carteDefi() {
  const d = defiDuMois(abos);
  if (!d) return null;
  const { abo, etat } = d, gain = montant(parMois(abo) * 12), retenir = e => () => { reglages.defi = { mois: moisDe(aujourdhui()), id: abo.id, etat: e }; enregistrerReglages(); if (e === 'accepte') { abo.statut = 'resilier'; enregistrer(); } afficher('surplace'); };
  if (etat === 'gagne') return carte('trophy', 'Défi du mois réussi !', `Tu as coupé ${abo.nom} : ${gain} gagnés par an.`);
  if (etat === 'accepte') return carte('zap', 'Défi du mois en cours', `Résilie ${abo.nom} avant la fin du mois, et gagne ${gain} par an.`, h('div', { class: 'puces' }, versAbo(abo)));
  const autres = candidatsDefi(abos), i = autres.indexOf(abo), suivant = autres[(i + 1) % autres.length];
  return carte('zap', 'Défi du mois', `Et si tu coupais ${abo.nom} ? Tu gagnerais ${gain} par an.`,
    h('div', { class: 'deux' }, h('button', { class: 'gros', onclick: () => { reglages.defi = { mois: moisDe(aujourdhui()), id: suivant.id, etat: '' }; enregistrerReglages(); afficher('surplace'); } }, 'Un autre'),
      h('button', { class: 'gros accent', onclick: retenir('accepte') }, 'Je le relève')),
    h('button', { class: 'lien', onclick: retenir('passe') }, 'Pas ce mois-ci'));
}
function pistes() {
  const D = doublons(abos), A = annuels(abos), U = actifs().filter(a => coutUsage(a) > 0).sort((x, y) => coutUsage(y) - coutUsage(x));
  const defi = carteDefi(), G = groupesDepasses(abos);
  return [enTete('Économiser'),
    defi,
    D.map(d => carte('scissors', `${d.abos.length} services ${d.nom}`, `Ils te coûtent ${montant(d.parMois)} par mois. En n'en gardant qu'un, tu gagnerais jusqu'à ${montant(d.gain)} par an.`,
      h('div', { class: 'puces' }, d.abos.map(versAbo)),
      h('button', { class: 'lien', onclick: () => { reglages.voulus = [...reglages.voulus, d.cle].slice(-50); enregistrerReglages(); afficher('surplace'); } }, "C'est voulu, ne plus le dire"))),
    A.map(x => carte('calendrier', `${x.abo.nom} à l'année`, `${montant(x.unAn)} en une fois au lieu de ${montant(parMois(x.abo) * 12)} : ${montant(x.gain)} de gagnés par an.` + (x.note ? '' : ' Prix public, à vérifier sur leur site.'), h('div', { class: 'puces' }, versAbo(x.abo)))),
    G.map(x => carte('piggy-bank', `Budget dépassé : ${x.groupe}`, `${montant(x.total)} par mois, pour un maximum de ${montant(x.max)}.`)),
    U.length > 0 && [h('h2', {}, 'Prix de chaque utilisation'), h('ul', { class: 'traits' }, U.map(a => ligne(a, h('small', {}, `${pluriel(usagesRecents(a), 'utilisation')} en 30 jours`), montant(coutUsage(a)), 'à chaque fois')))],
    !defi && !D.length && !A.length && !G.length && h('p', { class: 'vide' }, 'Rien à signaler : tes abonnements sont bien choisis !'),
    h('p', { class: 'note' }, "Pour savoir combien te revient chaque utilisation, ouvre un abonnement et touche « Je l'ai utilisé » quand tu t'en sers. Pour comparer avec le paiement à l'année, note son prix dans « Plus d'options ».")];
}

// Dans la fiche d'un abonnement
function suiviUsage(abo) {
  const n = usagesRecents(abo), auj = iso(aujourdhui()), fait = (abo.usages || []).filter(j => j === auj).length;
  return h('div', { class: 'usage suivi' }, h('div', {}, h('span', {}, h('b', {}, n ? `${montant(coutUsage(abo))} à chaque fois` : "Combien coûte chaque utilisation ?"),
    h('small', {}, n ? `${pluriel(n, 'utilisation')} en 30 jours` : "Touche le bouton quand tu t'en sers"))),
    h('div', { class: fait ? 'deux' : '' }, fait > 0 && h('button', { class: 'gros', onclick: () => { abo.usages.pop(); if (!abo.usages.length) delete abo.usages; enregistrer(); afficher(); } }, 'Annuler'),
      h('button', { class: 'gros accent', onclick: () => { noterUsage(abo); enregistrer(); afficher(); } }, "Je l'ai utilisé")));
}
const alerteEngagement = () => finsEngagement(actifs()).slice(0, 1).map(a => {
  const n = ecart(lire(a.engagement)), vu = () => { a.engagementVu = a.engagement; enregistrer(); };
  return h('div', { class: 'usage' }, h('div', {}, tuile(a), h('span', {}, h('b', {}, n < 0 ? `Tu peux quitter ${a.nom}` : `Engagement bientôt fini : ${a.nom}`),
    h('small', {}, n < 0 ? `Sans engagement depuis le ${dateLongue(jour(lire(a.engagement), 1))}` : `Il se termine le ${dateLongue(lire(a.engagement))}`))),
    h('div', { class: 'deux' }, h('button', { class: 'gros', onclick: () => { vu(); afficher(); } }, 'Je le garde'), h('button', { class: 'gros accent', onclick: () => { vu(); ouvrir('detail', a.id); } }, 'Voir')));
});

// --- Famille ----------------------------------------------------------------
function famille() {
  const saisie = h('input', { autocomplete: 'off', maxlength: 200, placeholder: 'Ex. : Léa, Tom', value: reglages.famille.join(', ') || null });
  const valider = () => {
    reglages.famille = [...new Set(saisie.value.split(',').map(x => x.trim().slice(0, 30)).filter(Boolean))].slice(0, 9);
    enregistrerReglages();
    afficher('surplace');
  };
  const parts = partsFamille(abos), seul = !reglages.famille.length, moi = nom => nom || 'Moi';
  return [enTete('Famille'),
    h('p', { class: 'doux' }, 'Note qui paie chaque abonnement de la maison, pour voir si le partage est juste. Tout reste sur cet appareil.'),
    h('div', { class: 'reglages' }, h('label', { class: 'champ' }, 'Qui paie aussi, en plus de toi ?', saisie), h('button', { class: 'gros accent', onclick: valider }, 'Enregistrer')),
    !seul && [h('div', { class: 'parts' }, parts.map(p => h('div', { class: 'part' }, h('span', {}, h('b', { 'data-brut': !!p.nom && '' }, moi(p.nom)), h('small', {}, compter(p.abos.length, 'abonnement'))), h('strong', {}, montant(p.total)),
      h('div', { class: 'jauge', 'aria-hidden': 'true' }, h('span', { style: `width:${p.part * 100}%` })),
      h('small', {}, Math.abs(p.ecart) < .01 ? 'Pile la moyenne' : `${montant(Math.abs(p.ecart))} de ${p.ecart > 0 ? 'plus' : 'moins'} que la moyenne`)))),
    h('p', { class: 'note' }, `Total de la maison : ${montant(somme(comptesFamille(abos)))} par mois. L'accueil compte les abonnements de tout le monde.`),
    h('h2', {}, 'Qui paie quoi'),
    h('ul', { class: 'traits payeurs' }, comptesFamille(abos).sort(TRIS.prix).map(abo => {
      const choix = h('select', { 'aria-label': `Qui paie ${abo.nom} ?`, onchange: () => { if (choix.value) abo.payeur = choix.value; else delete abo.payeur; enregistrer(); afficher(); } },
        ['', ...reglages.famille].map(nom => h('option', { value: nom, 'data-brut': !!nom && '', selected: payeurDe(abo) === nom && '' }, moi(nom))));
      return h('li', {}, tuile(abo), h('span', { class: 'nom' }, abo.nom, h('small', {}, `${montant(parMois(abo))} par mois`)), choix);
    }))]];
}

// --- Mon abonaute ---------------------------------------------------------------
function copain() {
  const scene = h('div', { class: 'scene copain-scene' }), n = nombreTrophees(), sous = h('p', { class: 'sous-total' });
  const montrer = (premier = 'coucou') => {
    scene.replaceChildren(svg(390, 250, decorDe(combinaisonDe(), 390, 250) + abonaute('translate(100 50) scale(1.9)', SALUE, { premier, humeur: humeur() }), '', ''));
    animerAbonautes(scene);
  };
  montrer();
  const h_ = humeur();
  // Un garçon ou une fille : ses phrases s'accordent
  const direHumeur = () => {
    const f = reglages.fille;
    sous.textContent = h_ === 'inquiet' ? (f ? 'Elle est inquiète : ton budget est dépassé' : 'Il est inquiet : ton budget est dépassé')
      : h_ === 'content' ? (reglages.budget ? (f ? 'Elle est contente : tu tiens ton budget' : 'Il est content : tu tiens ton budget') : f ? 'Elle est contente de tes économies' : 'Il est content de tes économies')
      : reglages.budget ? (f ? 'Elle surveille ton budget' : 'Il surveille ton budget') : 'Donne-lui un budget à surveiller dans les Paramètres';
  };
  direHumeur();
  const prenom = h('input', { autocomplete: 'off', maxlength: 15, placeholder: 'Ex. : Léo', value: reglages.prenom || null, oninput: () => { reglages.prenom = prenom.value.trim(); enregistrerReglages(); } });
  const e = evenement(), fetesTenues = EVENEMENTS.filter(x => chasseFinie(x.cle) || (e && e.cle === x.cle)).map(x => [x.cle, x.tenue, 0, chasseFinie(x.cle) ? 'Gagnée' : `Prêtée : ${x.nom}`]);
  const etat = (faut, mot) => mot || (n >= faut ? (faut ? 'Débloquée' : 'Au départ') : `Encore ${pluriel(faut - n, 'trophée')}`);
  // Une grille de vignettes à choisir. regler change le réglage ; options dit ce que porte chaque vignette.
  const grille = (liste, choisie, regler, options, geste = () => 'coucou') => {
    const boutons = liste.map(([cle, nom, faut, mot]) => {
      const b = h('button', { 'aria-pressed': String(choisie === cle), disabled: n < faut && '', onclick: () => {
        regler(cle);
        enregistrerReglages();
        boutons.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        montrer(geste(cle));
        habiller();
      } }, h('span', { class: 'vignette' }), h('b', {}, nom), h('small', {}, etat(faut, mot)));
      b.vignette = () => { const o = options(cle); b.firstChild.replaceChildren(svg(100, 100, (o.decor ? decorDe(cle, 100, 100) : '') + abonaute('translate(8 14) scale(.84)', SALUE, { ...o, fige: true }), '', '')); };
      return b;
    });
    return boutons;
  };
  const combinaisons = grille(COMBINAISONS, combinaisonDe(), cle => { reglages.combinaison = cle; }, cle => ({ combinaison: cle, tenue: '', decor: true }), specialDe); // elle montre aussitôt son geste à elle
  const tenues = grille([...TENUES, ...fetesTenues], tenueDe(), cle => { reglages.tenue = cle || (e ? 'simple' : ''); }, cle => ({ tenue: cle }));
  const habiller = () => [...combinaisons, ...tenues].forEach(b => b.vignette());
  habiller();
  const genres = [['Garçon', false], ['Fille', true]].map(([nom, fille]) => h('button', { 'aria-pressed': String(reglages.fille === fille), onclick: ev => {
    reglages.fille = fille;
    enregistrerReglages();
    genres.forEach(x => x.setAttribute('aria-pressed', String(x === ev.currentTarget)));
    direHumeur();
    montrer();
    habiller();
  } }, nom));
  const bascule = h('button', { class: 'bascule', role: 'switch', 'aria-checked': String(reglages.conseils), onclick: () => { reglages.conseils = !reglages.conseils; bascule.setAttribute('aria-checked', String(reglages.conseils)); enregistrerReglages(); } }, "Donner des conseils sur l'accueil", h('i'));
  return [enTete('Mon abonaute'), scene, sous,
    h('div', { class: 'choix' }, genres),
    h('div', { class: 'reglages' }, h('label', { class: 'champ' }, 'Son prénom', prenom), bascule),
    h('h2', {}, 'Combinaisons'), h('div', { class: 'tenues avec-decor' }, combinaisons),
    h('h2', {}, 'Tenues'), h('div', { class: 'tenues' }, tenues),
    reglages.fetes && h('button', { class: 'lien', onclick: () => ouvrir('fetes') }, 'Tenues des évènements'),
    h('button', { class: 'lien', onclick: () => ouvrir('trophees') }, `Gagner des trophées (${n} sur ${totalTrophees})`)];
}
