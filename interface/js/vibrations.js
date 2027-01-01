// Petites vibrations, seulement en réponse à un geste : rien ne vibre tout seul.

// Millisecondes de vibration, puis de pause, puis de vibration…
const SECOUSSES = {
  toucher: [12], rire: [10, 60, 10, 60, 10], saut: [15], tope: [28], tournis: [15, 90, 15, 90, 15], pose: [20], lance: [18], fusee: [0, 480, 40, 60, 60, 50, 90],
  bris: [10, 40, 25], trouve: [15, 60, 25], etoile: [20], eteint: [30], victoire: [20, 70, 20, 70, 45], cran: [8],
  alerte: [30, 60, 30, 60, 30, 60, 70], soulage: [15, 200, 25]
};
// Ce qu'on sent selon le geste de l'abonaute (voir complice.js)
const VIBRATION_DU_GESTE = {
  chatouille: 'rire', ricane: 'rire', surprise: 'saut', saut: 'saut', pirouette: 'saut', reveil: 'saut', topeG: 'tope', topeD: 'tope', tournis: 'tournis', fusee: 'fusee', gigote: 'toucher', panique: 'alerte', soulage: 'soulage'
};

let dernierDoigt = -Infinity, derniere = -Infinity;
for (const nom of ['pointerdown', 'keydown']) addEventListener(nom, () => { dernierDoigt = performance.now(); }, true);

const vibrationsPossibles = () => peut('vibrer') || (typeof navigator.vibrate === 'function' && !peut('systeme') && matchMedia('(pointer: coarse)').matches);
function vibrer(nom) {
  const motif = reglages.vibrations && SECOUSSES[nom];
  if (!motif || performance.now() - dernierDoigt > 4000 || document.hidden || !vibrationsPossibles()) return;
  // Un trophée arrive souvent avec une autre vibration : il attend son tour
  const reste = derniere + 950 - performance.now();
  if (nom === 'victoire' && reste > 0) { setTimeout(() => vibrer(nom), reste + 10); return; }
  derniere = performance.now();
  sansRisque(() => { if (peut('vibrer')) Android.vibrer(motif.join(',')); else navigator.vibrate(motif); });
}
