// Le pont de l'iPhone (voir « peut » dans interface/js/donnees.js), exécuté avant la page.
// Application.swift définit d'abord depart = { memoire, permis }.
(() => {
  const CLES = ['abos', 'reglages', 'guide', 'nouveautes', 'prix', 'taux', 'pages', 'lectures'];
  const dire = (...quoi) => webkit.messageHandlers.pont.postMessage(quoi);
  const { memoire, permis, verrou, verrouPossible } = window.depart;
  window.pont = { permis, ouverture: null, actions: [], verrou }; // tenu à jour par Application.swift

  // iOS peut effacer le stockage d'une page : l'appli en garde une copie, rendue ici
  for (const cle of CLES) if (localStorage.getItem(cle) === null && memoire[cle]) localStorage.setItem(cle, memoire[cle]);
  const garder = () => dire('garder', Object.fromEntries(CLES.map(cle => [cle, localStorage.getItem(cle)]).filter(([, v]) => v !== null)));

  window.Android = {
    systeme: () => 'iOS',
    planifier: json => { garder(); dire('planifier', json); }, // appelée après chaque enregistrement
    widget: json => dire('widget', json),
    notificationsPermises: () => pont.permis,
    demanderNotifications: () => dire('demanderNotifications'),
    reglerNotifications: () => dire('reglerNotifications'),
    lireOuverture: () => { const id = pont.ouverture; pont.ouverture = null; return id; },
    sauvegarder: (nom, contenu) => dire('sauvegarder', nom, contenu),
    lireActions: () => { const a = pont.actions; pont.actions = []; return JSON.stringify(a); },
    verrouPossible: () => verrouPossible,
    verrouActif: () => pont.verrou,
    reglerVerrou: oui => dire('reglerVerrou', oui ? 'oui' : 'non'),
    partagerFichier: (nom, type, contenu) => dire('partagerFichier', nom, contenu),
    partager: texte => dire('partager', texte),
    ouvrirLien: lien => dire('ouvrirLien', lien),
    lirePage: url => dire('lirePage', url),
    vibrer: motif => dire('vibrer', motif),
    apparence: clair => dire('apparence', clair ? 'clair' : 'sombre')
  };
})();
