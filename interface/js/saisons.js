// Des aurores traversent le ciel les nuits d'hiver.

function saison(d = new Date()) {
  const m = d.getMonth(), heure = d.getHours();
  return (m >= 9 || m <= 2) && (heure >= 20 || heure < 6) ? 'aurore' : '';
}
function habillerCiel() {
  const ciel = $('ecran').querySelector('.un-ciel'), quoi = reglages.saisons && saison();
  if (!ciel || !quoi || !mouvementPossible()) return;
  ciel.prepend(h('div', { class: 'saison ' + quoi, 'aria-hidden': 'true' }, [0, 1, 2].map(i => h('i', { style: `animation-delay:${-i * 4}s` }))));
}
