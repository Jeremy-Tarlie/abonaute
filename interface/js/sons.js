// Sons et vibrations. La radio de la fusée répond aux gestes, un chœur aux grands moments (voir enregistres.js).
// Rien ne sonne tout seul : seulement en réponse à un geste, et jamais si le téléphone est en silencieux.

// Millisecondes de vibration, puis de pause, puis de vibration…
const SECOUSSES = {
  toucher: [12], rire: [10, 60, 10, 60, 10], saut: [15], tope: [28], tournis: [15, 90, 15, 90, 15], pose: [20], lance: [18], fusee: [0, 480, 40, 60, 60, 50, 90],
  bris: [10, 40, 25], trouve: [15, 60, 25], etoile: [20], eteint: [30], victoire: [20, 70, 20, 70, 45], cran: [8],
  alerte: [30, 60, 30, 60, 30, 60, 70], soulage: [15, 200, 25]
};
// Ce qu'on entend selon le geste de l'abonaute (voir complice.js)
const SON_DU_GESTE = {
  chatouille: 'rire', ricane: 'rire', surprise: 'saut', saut: 'saut', pirouette: 'saut', reveil: 'saut', topeG: 'tope', topeD: 'tope', tournis: 'tournis', fusee: 'fusee', gigote: 'toucher', panique: 'alerte', soulage: 'soulage'
};

// La console de son dort dès qu'elle ne sert plus, pour ne pas user la batterie
let audio = null, sortie, endormir, dernierDoigt = -Infinity, dernierSon = -Infinity;
for (const nom of ['pointerdown', 'keydown']) addEventListener(nom, () => { dernierDoigt = performance.now(); }, true);

const vibrationsPossibles = () => peut('vibrer') || (typeof navigator.vibrate === 'function' && !peut('systeme') && matchMedia('(pointer: coarse)').matches);
function vibrer(nom) {
  const motif = reglages.vibrations && SECOUSSES[nom];
  if (!motif || !vibrationsPossibles()) return;
  if (peut('vibrer')) Android.vibrer(motif.join(',')); else navigator.vibrate(motif);
}

function sonner(nom) {
  if (performance.now() - dernierDoigt > 4000 || document.hidden) return;
  // Un trophée arrive souvent avec un autre son : il attend son tour
  const reste = dernierSon + 950 - performance.now();
  if (nom === 'victoire' && reste > 0) { setTimeout(() => sonner(nom), reste + 10); return; }
  dernierSon = performance.now();
  sansRisque(() => vibrer(nom));
  if (!reglages.sons || !ENREGISTRES[nom] || (peut('silencieux') && Android.silencieux())) return;
  sansRisque(() => {
    const Contexte = window.AudioContext || window.webkitAudioContext;
    if (!Contexte) return;
    if (!audio) {
      // iPhone : suit le bouton silencieux, et ne coupe pas la musique
      if (navigator.audioSession) navigator.audioSession.type = 'ambient';
      audio = new Contexte();
      sortie = audio.createGain();
      sortie.gain.value = .4;
      sortie.connect(audio.destination);
    }
    clearTimeout(endormir);
    endormir = setTimeout(() => { if (audio.state === 'running') audio.suspend(); }, 5000);
    const demande = performance.now();
    // Réveil trop long : mieux vaut se taire que sonner en retard
    Promise.all([audio.state === 'running' ? null : audio.resume(), decoder(nom)]).then(([, prises]) => { if (performance.now() - demande < 500) jouer(nom, prises); }).catch(() => {});
  });
}

// Chaque son est décodé la première fois qu'il sert, puis gardé. Ancien Safari : decodeAudioData ne rend pas de promesse.
const decodes = {};
const decoder = nom => decodes[nom] = decodes[nom] || Promise.all(ENREGISTRES[nom].map(texte => new Promise((bon, mauvais) => {
  const brut = atob(texte), octets = new Uint8Array(brut.length);
  for (let i = 0; i < brut.length; i++) octets[i] = brut.charCodeAt(i);
  audio.decodeAudioData(octets.buffer, bon, mauvais);
})));

// Jamais deux fois tout à fait pareil : une prise au hasard, un peu plus haute ou plus basse
function jouer(nom, prises) {
  const s = audio.createBufferSource();
  s.buffer = auHasard(prises);
  s.playbackRate.value = ['toucher', 'rire', 'saut', 'pose', 'tope'].includes(nom) ? .94 + Math.random() * .12 : 1;
  s.connect(sortie);
  s.start();
}
