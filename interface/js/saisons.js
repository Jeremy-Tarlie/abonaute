// Le ciel suit la saison : neige pendant les fêtes, aurores les nuits d'hiver.

function saison(d = new Date()) {
  const m = d.getMonth(), heure = d.getHours();
  if (m === 11 || (m === 0 && d.getDate() <= 6)) return 'neige';
  return (m >= 9 || m <= 2) && (heure >= 20 || heure < 6) ? 'aurore' : '';
}
function habillerCiel() {
  const ciel = $('ecran').querySelector('.un-ciel'), quoi = reglages.saisons && saison();
  if (!ciel || !quoi || !mouvementPossible()) return;
  const n = quoi === 'aurore' ? 3 : leger ? 8 : 24, alea = (a, b) => a + Math.random() * (b - a);
  ciel.prepend(h('div', { class: 'saison ' + quoi, 'aria-hidden': 'true' }, Array.from({ length: n }, (_, i) => {
    if (quoi === 'aurore') return h('i', { style: `animation-delay:${-i * 4}s` });
    const t = alea(2, 5), duree = alea(7, 13);
    return h('i', { style: `left:${alea(0, 100)}%;width:${t}px;height:${t}px;opacity:${alea(.35, .85)};--vent:${alea(-30, 30)}px;animation-duration:${duree}s;animation-delay:${-alea(0, duree)}s` });
  })));
}
