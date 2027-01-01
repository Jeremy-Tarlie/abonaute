// À charger en dernier, et à garder lisible par les très vieux navigateurs (ni const, ni =>).
// Si l'appli n'a rien pu afficher, explique quoi faire au lieu de laisser un écran vide.
(function () {
  var ecran = document.getElementById('ecran');
  if (ecran.childNodes.length) return;
  var TEXTES = {
    fr: ["Abonaute n'a pas pu s'ouvrir", "Le moteur d'affichage de ton téléphone est sans doute trop ancien. Mets-le à jour, c'est gratuit, puis rouvre Abonaute. Tes abonnements ne sont pas perdus.", 'Mettre à jour', "Ton iPhone est sans doute trop ancien. Va dans Réglages, Général, Mise à jour logicielle, puis rouvre Abonaute. Tes abonnements ne sont pas perdus."],
    en: ["Abonaute couldn't open", "Your phone's display engine is probably too old. Update it, it's free, then open Abonaute again. Your subscriptions aren't lost.", 'Update', "Your iPhone's system is probably too old. Go to Settings, General, Software Update, then open Abonaute again. Your subscriptions aren't lost."],
    es: ['Abonaute no se ha podido abrir', 'Probablemente el motor de visualización de tu teléfono es demasiado antiguo. Actualízalo, es gratis, y vuelve a abrir Abonaute. Tus suscripciones no se han perdido.', 'Actualizar', 'Probablemente el sistema de tu iPhone es demasiado antiguo. Ve a Ajustes, General, Actualización de software, y vuelve a abrir Abonaute. Tus suscripciones no se han perdido.'],
    de: ['Abonaute konnte nicht geöffnet werden', 'Die Anzeigekomponente deines Handys ist wahrscheinlich zu alt. Aktualisiere sie kostenlos und öffne Abonaute dann noch einmal. Deine Abos sind nicht verloren.', 'Aktualisieren', 'Das System deines iPhones ist wahrscheinlich zu alt. Geh zu Einstellungen, Allgemein, Softwareupdate und öffne Abonaute dann noch einmal. Deine Abos sind nicht verloren.'],
    it: ['Abonaute non si è aperto', 'Probabilmente il motore di visualizzazione del telefono è troppo vecchio. Aggiornalo, è gratis, poi riapri Abonaute. I tuoi abbonamenti non sono persi.', 'Aggiorna', 'Probabilmente il sistema del tuo iPhone è troppo vecchio. Vai in Impostazioni, Generali, Aggiornamento Software, poi riapri Abonaute. I tuoi abbonamenti non sono persi.'],
    pt: ['Não foi possível abrir o Abonaute', 'O motor de visualização do teu telemóvel é provavelmente demasiado antigo. Atualiza-o, é grátis, e volta a abrir o Abonaute. As tuas subscrições não se perderam.', 'Atualizar', 'O sistema do teu iPhone é provavelmente demasiado antigo. Vai a Definições, Geral, Atualização de software, e volta a abrir o Abonaute. As tuas subscrições não se perderam.'],
    nl: ['Abonaute kon niet openen', 'Het weergaveprogramma van je telefoon is waarschijnlijk te oud. Werk het gratis bij en open Abonaute daarna opnieuw. Je abonnementen zijn niet weg.', 'Bijwerken', 'Het systeem van je iPhone is waarschijnlijk te oud. Ga naar Instellingen, Algemeen, Software-update en open Abonaute daarna opnieuw. Je abonnementen zijn niet weg.']
  };
  var agent = navigator.userAgent, android = /Android (\d+)/.exec(agent);
  var t = TEXTES[(navigator.language || 'fr').slice(0, 2)] || TEXTES.en;
  var bloc = document.createElement('div'), titre = document.createElement('h1'), texte = document.createElement('p');
  bloc.className = 'trop-ancien';
  titre.textContent = t[0];
  texte.textContent = android || !/iPhone|iPad|Macintosh/.test(agent) ? t[1] : t[3];
  bloc.appendChild(titre);
  bloc.appendChild(texte);
  if (android && window.Android && window.Android.ouvrirLien) {
    // D'Android 7 à 9, c'est Chrome qui affiche les applis ; sinon, un composant à part
    var chrome = android[1] >= 7 && android[1] <= 9, bouton = document.createElement('button');
    bouton.textContent = t[2];
    bouton.className = 'gros accent';
    bouton.onclick = function () { window.Android.ouvrirLien('https://play.google.com/store/apps/details?id=' + (chrome ? 'com.android.chrome' : 'com.google.android.webview')); };
    bloc.appendChild(bouton);
  }
  ecran.appendChild(bloc);
})();
