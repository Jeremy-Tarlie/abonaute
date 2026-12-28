// Sons et vibrations. Les sons sont fabriqués sur place (aucun fichier), courts et doux.
// Rien ne sonne tout seul : seulement en réponse à un geste, et jamais si le téléphone est en silencieux.

// Notes : [fréquence, début, durée (secondes), force, fréquence d'arrivée (facultative), onde (douce par défaut)]
// « souffle » : bruit de vent [début, durée, force, grave → aigu]
const SONS = {
  toucher: { notes: [[660, 0, .09, .5, 880]] },
  rire: { notes: [[720, 0, .08, .45, 900], [820, .1, .08, .45, 1000], [760, .2, .08, .45, 940], [900, .3, .12, .45, 1120]] },
  saut: { notes: [[320, 0, .22, .5, 760]] },
  tope: { notes: [[190, 0, .07, .8, 120], [1040, .02, .12, .35]] },
  tournis: { notes: [[620, 0, .28, .4, 420], [560, .28, .28, .35, 360], [500, .56, .34, .3, 280]] },
  pose: { notes: [[300, 0, .1, .6, 190]] },
  lance: { notes: [[300, 0, .4, .25, 900]], souffle: [0, .45, .35, 500, 2200] },
  fusee: { notes: [[70, .55, .95, .5, 210, 'triangle']], souffle: [.45, 1.3, .9, 250, 1800] },
  bris: { notes: [[2093, 0, .3, .35], [2637, .05, .3, .3], [3136, .1, .35, .28], [1568, .16, .4, .22]] },
  trouve: { notes: [[784, 0, .12, .45], [1175, .1, .28, .45]] },
  etoile: { notes: [[523, 0, .5, .35], [784, .09, .5, .35], [1047, .18, .7, .35]] },
  eteint: { notes: [[784, 0, .3, .35], [659, .16, .3, .35], [523, .32, .6, .35]] },
  victoire: { notes: [[523, 0, .16, .4], [659, .13, .16, .4], [784, .26, .16, .4], [1047, .39, .6, .45], [1319, .39, .6, .25]] }
};
// Millisecondes de vibration, puis de pause, puis de vibration…
const SECOUSSES = {
  toucher: [12], rire: [10, 60, 10, 60, 10], saut: [15], tope: [28], tournis: [15, 90, 15, 90, 15], pose: [20], lance: [18], fusee: [0, 480, 40, 60, 60, 50, 90],
  bris: [10, 40, 25], trouve: [15, 60, 25], etoile: [20], eteint: [30], victoire: [20, 70, 20, 70, 45], cran: [8]
};
// Ce qu'on entend selon le geste de l'abonaute (voir complice.js)
const SON_DU_GESTE = {
  chatouille: 'rire', ricane: 'rire', surprise: 'saut', saut: 'saut', pirouette: 'saut', reveil: 'saut', topeG: 'tope', topeD: 'tope', tournis: 'tournis', fusee: 'fusee', gigote: 'toucher'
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
  if (!reglages.sons || !SONS[nom] || (peut('silencieux') && Android.silencieux())) return;
  sansRisque(() => {
    const Contexte = window.AudioContext || window.webkitAudioContext;
    if (!Contexte) return;
    if (!audio) {
      // iPhone : suit le bouton silencieux, et ne coupe pas la musique
      if (navigator.audioSession) navigator.audioSession.type = 'ambient';
      audio = new Contexte();
      sortie = audio.createGain();
      sortie.gain.value = .22;
      sortie.connect(audio.destination);
    }
    clearTimeout(endormir);
    endormir = setTimeout(() => { if (audio.state === 'running') audio.suspend(); }, 5000);
    const demande = performance.now();
    // Réveil trop long : mieux vaut se taire que sonner en retard
    if (audio.state === 'running') jouer(audio, sortie, SONS[nom]);
    else audio.resume().then(() => { if (performance.now() - demande < 400) jouer(audio, sortie, SONS[nom]); }).catch(() => {});
  });
}

function jouer(a, vers, { notes, souffle }) {
  const t0 = a.currentTime + .01;
  // Montée très courte puis extinction douce : sans cela, chaque note claque
  const enveloppe = (debut, duree, force) => {
    const g = a.createGain();
    g.gain.setValueAtTime(.0001, debut);
    g.gain.exponentialRampToValueAtTime(force, debut + Math.min(.012, duree / 4));
    g.gain.exponentialRampToValueAtTime(.0001, debut + duree);
    g.connect(vers);
    return g;
  };
  for (const [f, debut, duree, force, arrivee, onde] of notes) {
    const o = a.createOscillator(), t = t0 + debut;
    o.type = onde || 'sine';
    o.frequency.setValueAtTime(f, t);
    if (arrivee) o.frequency.exponentialRampToValueAtTime(arrivee, t + duree);
    o.connect(enveloppe(t, duree, force));
    o.start(t);
    o.stop(t + duree + .02);
  }
  if (!souffle) return;
  const [debut, duree, force, grave, aigu] = souffle, t = t0 + debut, n = Math.ceil(a.sampleRate * duree), bruit = a.createBuffer(1, n, a.sampleRate), d = bruit.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = a.createBufferSource(), filtre = a.createBiquadFilter();
  s.buffer = bruit;
  filtre.type = 'bandpass';
  filtre.frequency.setValueAtTime(grave, t);
  filtre.frequency.exponentialRampToValueAtTime(aigu, t + duree);
  s.connect(filtre);
  filtre.connect(enveloppe(t, duree, force));
  s.start(t);
}
