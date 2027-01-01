// Calendrier des prélèvements.

let moisVu = 0; // décalage du calendrier par rapport au mois en cours

function calendrier() {
  const debut = plusMois(premierDuMois(aujourdhui()), moisVu);
  const fin = new Date(debut.getFullYear(), debut.getMonth() + 1, 0);
  const prevus = abos.flatMap(abo => prelevements(abo, debut, fin)).sort((x, y) => x.d - y.d);
  const bouger = n => () => { moisVu += n; afficher(n > 0 ? 'avant' : 'arriere'); };
  const cases = initialesJours().map(l => h('b', { 'aria-hidden': 'true', 'data-brut': '' }, l));
  for (let i = 0; i < (debut.getDay() + 6) % 7; i++) cases.push(h('div'));
  for (let n = 1; n <= fin.getDate(); n++) {
    const d = new Date(debut.getFullYear(), debut.getMonth(), n);
    const du = prevus.filter(p => +p.d === +d);
    const taille = Math.min(16, 9 + Math.sqrt(du.reduce((s, p) => s + p.prix, 0)) * .8);
    cases.push(h(du.length ? 'button' : 'div', { class: 'jour' + (ecart(d) === 0 ? ' auj' : '') + (du.length ? ' plein-jour' : ''), style: `--i:${n}`, 'aria-label': du.length && `${dateLongue(d)}, ${compter(du.length, 'prélèvement')}`, onclick: du.length ? e => ouvrirJour(d, du, e.currentTarget) : null },
      svg(34, 34, du.length ? etoile(17, 17, taille) : cercle(17, 17, 3, 'class="creux"'), '', 'point'),
      h('span', {}, String(n))));
  }
  return [
    h('div', { class: 'mois' }, rond('retour', 'Mois précédent', bouger(-1)), h('h1', {}, majuscule(nomMois(debut, true))), rond('suite', 'Mois suivant', bouger(1))),
    h('p', { class: 'sous-mois' }, prevus.length ? `${compter(prevus.length, 'prélèvement')}, ${montant(prevus.reduce((s, p) => s + p.prix, 0))}` : 'Aucun prélèvement ce mois-là'),
    h('div', { class: 'grille' }, cases),
    prevus.length > 0 && h('div', { class: 'separateur' }, svg(14, 14, etoile(7, 7, 7), '', '')),
    h('ul', { class: 'traits' }, prevus.map(p => ligne(p.abo, h('small', {}, dateLongue(p.d)), montant(p.prix), '', p.d < aujourdhui() ? 'eteint' : '')))
  ];
}
