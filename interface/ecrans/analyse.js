// Analyse des dépenses par période.

let periode = 'annee';
let dates = null; // { du, au } choisis par l'utilisateur
const premierJour = () => abos.map(debutDe).filter(Boolean).map(lire).reduce((a, b) => a < b ? a : b, aujourdhui());

function analyse() {
  const haut = h('div', { class: 'haut' }, h('h1', {}, 'Analyse'));
  if (!abos.length) return [haut, h('p', { class: 'vide' }, 'Ajoute des abonnements pour voir où part ton argent.'), outils()];
  const jourMeme = aujourdhui(), an = jourMeme.getFullYear(), mois = premierDuMois(jourMeme);
  if (!dates) dates = { du: plusMois(mois, -5), au: jourMeme };
  const annee = a => bilan(abos, new Date(a, 0, 1), new Date(a, 11, 31));
  const moisEntier = d => bilan(abos, d, new Date(d.getFullYear(), d.getMonth() + 1, 0));
  const filtre = h('div', { class: 'choix filtre', role: 'group', 'aria-label': 'Période' },
    [['mois', 'Ce mois'], ['annee', 'Cette année'], ['derniere', 'Année dernière'], ['dates', 'Dates']]
      .map(([cle, texte]) => h('button', { 'aria-pressed': String(periode === cle), onclick: () => { periode = cle; afficher('surplace'); } }, texte)));
  const total = (b, texte) => [h('p', { class: 'total' }, montant(b.total)), h('p', { class: 'sous-total' }, texte)];
  // Compare deux totaux ; rien à dire si l'autre période est vide
  const comparer = (a, b, egal, phrase) => !b ? '' : Math.abs(a - b) < .005 ? egal : phrase(montant(Math.abs(a - b)), a > b ? 'de plus' : 'de moins');

  let b, contenu;
  if (periode === 'mois') {
    b = moisEntier(mois);
    const avantMois = plusMois(mois, -1), autre = moisEntier(avantMois).total;
    contenu = [total(b, `en ${nomMois(mois, true)}` + comparer(b.total, autre, `, autant qu'en ${nomMois(avantMois)}`, (n, sens) => `, soit ${n} ${sens} qu'en ${nomMois(avantMois)}`)),
      b.total > 0 && h('div', { class: 'payer' },
        h('div', { class: 'barre', 'aria-hidden': 'true' }, b.paye > 0 && h('span', { style: `flex:${b.paye}` }), b.venir > 0 && h('i', { style: `flex:${b.venir}` })),
        h('p', {}, h('b', {}, montant(b.paye)), 'Déjà payé'), h('p', {}, h('b', {}, montant(b.venir)), 'À venir'))];
  } else if (periode === 'annee') {
    b = annee(an);
    const enCours = somme(actifs()) * 12, gagner = somme(actifs().filter(a => a.statut === 'resilier')) * 12, gagne = somme(abos.filter(a => a.statut === 'fini')) * 12;
    contenu = [total(b, `en ${an}` + (b.venir > 0 ? `, dont ${montant(b.venir)} encore à venir d'ici le 31 décembre` : '')),
      barres(b),
      h('div', { class: 'cases' },
        h('div', { class: gagner > 0 ? '' : 'large' }, h('strong', {}, montant(enCours)), 'par an, si tu gardes tout'),
        gagner > 0 && h('div', {}, h('strong', {}, montant(gagner)), 'par an à gagner en résiliant ceux marqués'),
        gagne > 0 && h('div', { class: 'large' }, h('strong', {}, montant(gagne)), 'par an économisés grâce aux étoiles éteintes'))];
  } else if (periode === 'derniere') {
    b = annee(an - 1);
    const cette = annee(an).total;
    contenu = [total(b, `en ${an - 1}.` + (b.total ? comparer(cette, b.total, ` C'est autant en ${an}.`, (n, sens) => ` C'est ${n} ${sens} en ${an}.`) : '')), barres(b)];
  } else {
    b = bilan(abos, dates.du, dates.au);
    const bouton = (texte, cle) => h('button', { class: 'date', onclick: () => choisirDates(cle) }, h('span', {}, texte, h('b', {}, dates[cle].toLocaleDateString(LOCALE, { day: 'numeric', month: 'short', year: 'numeric' }))), dessin('calendrier', 20));
    contenu = [h('div', { class: 'deux' }, bouton('Du', 'du'), bouton('Au', 'au')),
      total(b, compter(b.nombre, 'prélèvement') + (b.venir > 0 && b.paye > 0 ? `, dont ${montant(b.venir)} encore à venir` : '')), barres(b)];
  }
  const max = b.parAbo.length ? b.parAbo[0].total : 0;
  return [haut, filtre, contenu,
    periode === 'annee' && avancement(), onTeDoit(),
    b.parAbo.length > 0 && h('h2', {}, 'Par abonnement'),
    !b.parAbo.length && h('p', { class: 'vide' }, 'Aucun prélèvement connu sur cette période. Pour compter le passé, ouvre un abonnement, touche le crayon et remplis « Abonné depuis ».'),
    h('ul', {}, b.parAbo.map(({ abo, nombre, total }) => {
      const li = ligne(abo, h('small', {}, compter(nombre, 'prélèvement') + (abo.statut === 'fini' ? ', résilié' : '')), montant(total), '');
      li.append(h('div', { class: 'jauge', 'aria-hidden': 'true' }, h('span', { style: `width:${max ? total / max * 100 : 0}%;background:${vive(abo)}` })));
      return li;
    })),
    outils()
  ];
}

// Graphique mois par mois, ou année par année sur une longue période. Toucher une barre montre son montant.
function barres(b) {
  let L = b.mois.map(m => Object.assign({ nom: nomMois(m.debut, true), court: b.mois.length > 7 ? nomMois(m.debut)[0].toUpperCase() : m.debut.toLocaleDateString(LOCALE, { month: 'short' }) }, m));
  if (L.length < 2 || !b.total) return null;
  const parAnnee = L.length > 13;
  if (parAnnee) {
    const ans = {};
    L.forEach(m => {
      const a = m.debut.getFullYear(), x = ans[a] = ans[a] || { nom: `Année ${a}`, court: String(a), paye: 0, venir: 0 };
      x.paye += m.paye;
      x.venir += m.venir;
    });
    L = Object.values(ans);
  }
  const l = 350, bas = 150, haut = 28, pas = l / L.length, large = Math.min(24, pas - 6), tot = m => m.paye + m.venir;
  const max = Math.max(...L.map(tot)), y = v => v / max * (bas - haut);
  const barre = (x, sommet, hauteur, attributs) => {
    const r = Math.min(4, hauteur);
    return hauteur > 0 ? `<path ${attributs} d="M${chiffre(x)} ${chiffre(sommet + hauteur)}V${chiffre(sommet + r)}q0 ${-chiffre(r)} ${chiffre(r)} ${-chiffre(r)}h${chiffre(large - 2 * r)}q${chiffre(r)} 0 ${chiffre(r)} ${chiffre(r)}V${chiffre(sommet + hauteur)}z"/>` : '';
  };
  let choisi = L.findIndex(m => tot(m) === max);
  const boite = h('div', { class: 'graphique' });
  const montrer = () => {
    const dessinBarres = svg(l, 176, `<path class="axe" d="M0 ${bas}H${l}"/>` + L.map((m, i) => {
      const x = i * pas + (pas - large) / 2, hp = y(m.paye), hv = Math.max(0, y(m.venir) - (m.paye ? 2 : 0));
      const milieu = Math.min(l - 36, Math.max(36, x + large / 2));
      return `<g class="colonne${i === choisi ? ' choisie' : ''}" style="--i:${i}">${m.venir ? (m.paye ? `<rect class="paye" x="${chiffre(x)}" y="${chiffre(bas - hp)}" width="${chiffre(large)}" height="${chiffre(hp)}"/>` : '') + barre(x, bas - y(tot(m)), hv, 'class="venir"') : barre(x, bas - hp, hp, 'class="paye"')}${i === choisi ? `<text class="nom" x="${chiffre(milieu)}" y="${chiffre(bas - y(tot(m)) - 10)}" text-anchor="middle">${echapper(montant(tot(m)))}</text>` : ''}<text class="doux" x="${chiffre(x + large / 2)}" y="168" text-anchor="middle">${echapper(m.court)}</text></g>`;
    }).join(''), L.map(m => `${m.nom} : ${montant(tot(m))}`).join(', '), 'ciel barres');
    dessinBarres.onclick = e => {
      const cadre = dessinBarres.getBoundingClientRect();
      const avant = choisi;
      choisi = Math.max(0, Math.min(L.length - 1, Math.floor((e.clientX - cadre.left) / cadre.width * L.length)));
      montrer();
      sansRisque(() => sauter(boite.firstChild, avant));
    };
    boite.replaceChildren(dessinBarres);
  };
  montrer();
  return [h('h2', {}, parAnnee ? 'Année par année' : 'Mois par mois'), boite,
    b.venir > 0 && b.paye > 0 && h('p', { class: 'legende' }, h('span', {}, h('i', { class: 'paye' }), 'Déjà payé'), h('span', {}, h('i', { class: 'venir' }), 'À venir'))];
}

// Calendrier pour choisir une période ; ne change rien avant « Voir cette période »
function choisirDates(cle) {
  const essai = { du: dates.du, au: dates.au };
  let actif = cle, vu = premierDuMois(essai[cle]);
  const corps = h('div', {});
  const raccourci = (texte, du) => h('button', { class: 'puce', onclick: () => { essai.du = du; essai.au = aujourdhui(); vu = premierDuMois(essai[actif]); montrer(); } }, texte);
  const montrer = () => {
    const nombre = new Date(vu.getFullYear(), vu.getMonth() + 1, 0).getDate();
    const jours = initialesJours().map(l => h('b', { 'aria-hidden': 'true', 'data-brut': '' }, l));
    for (let i = 0; i < (vu.getDay() + 6) % 7; i++) jours.push(h('i'));
    for (let n = 1; n <= nombre; n++) {
      const d = new Date(vu.getFullYear(), vu.getMonth(), n), bout = +d === +essai.du || +d === +essai.au;
      jours.push(h('button', { class: bout ? 'bout' : d > essai.du && d < essai.au ? 'dedans' : '', 'aria-label': d.toLocaleDateString(LOCALE, { day: 'numeric', month: 'long', year: 'numeric' }), 'aria-pressed': String(bout), onclick: () => {
        essai[actif] = d;
        if (essai.du > essai.au) essai[actif === 'du' ? 'au' : 'du'] = d;
        actif = actif === 'du' ? 'au' : 'du';
        montrer();
      } }, String(n)));
    }
    const bord = (texte, c) => h('button', { class: 'date', 'aria-pressed': String(actif === c), onclick: () => { actif = c; vu = premierDuMois(essai[c]); montrer(); } }, h('span', {}, texte, h('b', {}, essai[c].toLocaleDateString(LOCALE, { day: 'numeric', month: 'short', year: 'numeric' }))));
    const bouger = n => () => { vu = plusMois(vu, n); montrer(); };
    corps.replaceChildren(
      h('div', { class: 'deux' }, bord('Du', 'du'), bord('Au', 'au')),
      h('div', { class: 'mois' }, rond('retour', 'Mois précédent', bouger(-1)), h('h2', {}, majuscule(nomMois(vu, true))), rond('suite', 'Mois suivant', bouger(1))),
      h('div', { class: 'jours' }, jours));
  };
  montrer();
  const auj = aujourdhui();
  const popup = dialogue('feuille', 'Choisir les dates', corps,
    h('div', { class: 'puces' }, raccourci('30 jours', jour(auj, -29)), raccourci('3 mois', jour(plusMois(auj, -3), 1)), raccourci('6 mois', jour(plusMois(auj, -6), 1)), raccourci('Tout', premierJour())),
    h('div', { class: 'deux tiers' },
      h('button', { class: 'gros', onclick: () => popup.close() }, 'Annuler'),
      h('button', { class: 'gros accent', onclick: () => { dates = essai; popup.close(); afficher('surplace'); } }, 'Voir cette période')));
}
