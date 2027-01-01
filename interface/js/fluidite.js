// Vieux appareils : l'appli mesure sa fluidité et passe d'elle-même aux animations légères.

// Navigateur d'avant 2020 (vieil Android jamais mis à jour) : pas de grandes animations, et on ajoute ce qui lui manque
const ancien = !Element.prototype.replaceChildren;
if (ancien) Element.prototype.replaceChildren = function (...enfants) {
  while (this.firstChild) this.firstChild.remove();
  this.append(...enfants);
};
document.documentElement.classList.toggle('ancien', ancien);

const JOURS_LENT = 30; // ensuite on redonne sa chance à l'appareil
const lentDepuis = Number(localStorage.getItem('lent')) || 0;
let leger = ancien || Date.now() - lentDepuis < JOURS_LENT * 864e5 || (navigator.deviceMemory || 8) <= 2 || (navigator.hardwareConcurrency || 8) <= 2;
document.documentElement.classList.toggle('leger', leger);

// Un démarrage très lent trahit un vieil appareil : on allège tout de suite, jusqu'à la prochaine ouverture
function jugerDemarrage() {
  if (leger || performance.now() - debutChargement < 450) return; // un téléphone moyen met environ 200 ms
  leger = true;
  document.documentElement.classList.add('leger');
}

// Mesure les images affichées pendant une animation. Deux animations saccadées suffisent pour alléger.
let mesure = false, saccades = 0;
function mesurerFluidite(duree = 1200) {
  if (leger || mesure || mouvementsReduits.matches) return;
  mesure = true;
  const ecarts = [], debut = performance.now();
  let avant = 0;
  const image = t => {
    if (avant) ecarts.push(t - avant);
    avant = t;
    if (performance.now() - debut < duree && !document.hidden) { requestAnimationFrame(image); return; }
    mesure = false;
    if (document.hidden || !ecarts.length) return;
    const milieu = ecarts.sort((a, b) => a - b)[ecarts.length >> 1]; // la médiane ignore un à-coup isolé
    saccades = milieu > 40 ? saccades + 1 : 0; // moins de 25 images par seconde ; l'économie d'énergie en donne 30
    if (saccades < 2) return;
    leger = true;
    localStorage.setItem('lent', Date.now());
    document.documentElement.classList.add('leger');
  };
  requestAnimationFrame(image);
}

// Sans personne pour regarder, les dessins se reposent : moins de batterie, et un vieux téléphone qui ne chauffe pas
let dernierToucher = performance.now();
const calme = () => performance.now() - dernierToucher > (leger ? 15000 : 60000);
function reveiller() {
  dernierToucher = performance.now();
  document.documentElement.classList.remove('calme');
}
['pointerdown', 'touchstart', 'keydown', 'scroll'].forEach(nom => addEventListener(nom, reveiller, { passive: true, capture: true }));
setInterval(() => { if (calme()) document.documentElement.classList.add('calme'); }, 5000);

const mouvementPossible = () => !ancien && !mouvementsReduits.matches;
const grandMouvement = () => mouvementPossible() && !leger;
const retirerPassages = () => document.querySelectorAll('.passage:not(.depart)').forEach(e => e.remove());
// Une animation ne doit jamais empêcher de se servir de l'appli
function sansRisque(animer, sinon) {
  try { animer(); } catch (erreur) {
    console.error(erreur);
    retirerPassages();
    if (sinon) sinon();
  }
}
