// Charge les scripts sans affichage de l'appli, avec une date du jour fixe.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

export function charger(jourMeme = '2026-12-27', garde = {}) {
  const maintenant = new Date(jourMeme + 'T08:00').getTime();
  class Date_ extends Date {
    constructor(...a) { a.length ? super(...a) : super(maintenant); }
    static now() { return maintenant; }
  }
  const contexte = vm.createContext({ Date: Date_, URL, localStorage: { getItem: cle => garde[cle] || null, setItem() {} }, matchMedia: () => ({ matches: true }), window: {}, navigator: { language: garde.locale || 'fr-FR' } });
  const code = ['js/langue', 'js/calculs', 'js/icones', 'js/ciel', 'js/combinaisons', 'js/decors', 'js/abonaute', 'js/accessoires', 'js/prix', 'js/taux', 'js/pages', 'js/donnees', 'js/catalogue', 'js/lecteur', 'js/conseils', 'js/evenements', 'ecrans/releve'].map(f => readFileSync(new URL(`../interface/${f}.js`, import.meta.url), 'utf8')).join('\n');
  vm.runInContext('const icone = abo => ICONES[abo.icone] ? abo.icone : "autre", estCouleur = c => /^#[0-9a-f]{6}$/.test(c), vue = {}, ouvrir = () => {}, sauvegarderBientot = () => {};\n' + code, contexte);
  // Exécute du code dans l'appli ; le passage en JSON rend les résultats comparables
  return code => { const r = vm.runInContext(code, contexte); return r === undefined ? r : JSON.parse(JSON.stringify(r)); };
}
