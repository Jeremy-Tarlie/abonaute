// Ce qui change à chaque version, de la plus récente à la plus ancienne. À compléter avant de publier un tag.

const NOUVEAUTES = [
  { version: '1.16', points: [
    "L'abonaute est redessiné, avec bien plus de détails : des doigts, de vraies bottes, des ombres…",
    'Garçon ou fille ? Choisis dans Espace, « Mon abonaute ».',
    'Cinq combinaisons à débloquer avec tes trophées : Explorateur, Casque bulle, Rétro, Sortie dans l\'espace et Futuriste. Elles vont avec toutes les tenues.',
    "Six nouvelles animations : surf sur une étoile filante, pêche aux étoiles, guitare, ballon, balançoire et drapeau. Et tous ses mouvements sont plus fluides.",
    "Chaque combinaison a son décor : base lunaire, planète inconnue, vaisseau, base de lancement rétro, orbite terrestre et ville du futur.",
    "Chaque combinaison a son animation à elle : looping, rencontre avec un alien, bulle de chewing-gum, tête à ressort, satellite à réparer et téléportation."
  ] },
  { version: '1.15', points: [
    "Abonaute parle aussi espagnol, allemand, italien, portugais et néerlandais : Paramètres, « Langue ».",
    "L'appli lit elle-même les prix sur les sites officiels : Netflix, Spotify, Disney+, Apple, PlayStation, Basic-Fit…",
    "Nouvelles fenêtres animées : l'abonaute joue chaque sujet, pour comprendre d'un coup d'œil.",
    "Tes prix se mettent à jour tout seuls quand un service change de tarif. L'accueil te le dit, et tu peux annuler.",
    "Abonnements en dollars, en livres… : le taux de change se met à jour tout seul, et leur prix est suivi dans le bon pays.",
    "Glisse un abonnement vers la gauche pour le modifier ou le résilier sans ouvrir sa page.",
    "Paramètres : une recherche, et le décor rangé à part.",
    "Sauvegarde : un mot de passe si tu veux, avec un indice pour t'en souvenir, et un petit rappel quand la dernière est trop vieille.",
    "« Essayer un rappel », dans les Paramètres, pour vérifier que tes notifications arrivent.",
    "Prix suivis : Canal+ et ChatGPT en plus, et le nouveau tarif Navigo.",
    "Zoom sur une étoile plus fluide, à l'aller comme au retour.",
    "Les petits sons s'en vont. Les vibrations restent, et se coupent dans les Paramètres."
  ] },
  { version: '1.14', points: [
    "De petites vibrations quand tu joues avec l'abonaute, et pour les grands moments.",
    "« Me le redire demain » : un bouton sous tes rappels, sur Android et iPhone.",
    "Plusieurs prélèvements le même jour ? Une seule notification, avec le total.",
    "Prix suivis : plus de services, et les prix en Belgique, en Suisse, au Canada, au Royaume-Uni et aux États-Unis.",
    "Trophées : bronze, argent, or, avec ta progression.",
    "5 nouvelles tenues pour ton abonaute. Et gare à sa réaction si tu dépasses ton budget !",
    "iPhone : un widget pour l'écran d'accueil et l'écran verrouillé."
  ] },
  { version: '1.13', points: [
    'Nouvel onglet Espace : ton abonaute, tes trophées et tout ce qui se partage.',
    'Des évènements toute l\'année : Nouvel An, Pâques, Halloween, Noël… avec un décor, et 5 objets cachés à trouver pour gagner une tenue.',
    "Déplace ton abonaute où tu veux dans ton ciel : il y reste, même après avoir fermé l'appli. Lâché en dehors, il y revient tout seul.",
    'Lance-le : il file dans la direction de ton doigt. Garde le doigt appuyé puis lâche pour le faire décoller.',
    'Une combinaison plus détaillée : sac à dos, gants, bottes, antenne et tableau de bord.',
    "Mise à jour plus simple : un seul essai suffit, et l'appli dit quand attendre.",
    "Plus solide : une date mal tapée ou un fichier abîmé ne bloque plus l'appli.",
    "Plus d'ombre grise sur sa combinaison, ni sur la planète des Paramètres."
  ] },
  { version: '1.12', points: [
    "Ton abonaute a un prénom et des tenues à gagner avec tes trophées. Son humeur suit ton budget, et il te donne des conseils.",
    "Économiser, dans Analyse : services en double, paiement à l'année et défi du mois.",
    "Touche « Je l'ai utilisé » dans un abonnement pour savoir combien te revient chaque utilisation.",
    'Un maximum par groupe, une loupe sur l\'accueil, et un écran Famille pour voir qui paie quoi.',
    "Rappels : fin d'engagement, et résumé au début de chaque mois.",
    'Abonaute parle aussi anglais : Paramètres, « Langue ».'
  ] },
  { version: '1.11', points: [
    "Corrigé : la version 1.10 oubliait tes réglages à chaque ouverture (thème, budget, rappels, monnaie). Vérifie-les une fois dans Paramètres.",
    "Joue avec l'abonaute : touche sa tête, son ventre, ses mains ou ses pieds, il répond à chaque fois différemment.",
    "Il flotte maintenant dans ton ciel, à l'accueil. Tu peux l'enlever dans Paramètres, « Affichage ».",
    "Attrape-le et lance-le, ou garde le doigt appuyé pour le faire décoller. Et n'insiste pas trop, il a vite le tournis !",
    'Plus de neige sur le ciel.'
  ] },
  { version: '1.10', points: [
    "Ton année en images : ce que tu as payé, ton étoile la plus gourmande et ce que tu as économisé.",
    'Partage ton ciel en image, avec ou sans le total.',
    "Verrouille l'appli avec ton empreinte ou ton code : Paramètres, « Mes données ».",
    "Sous un rappel de résiliation, un bouton « C'est résilié ».",
    'Changer de téléphone : « Passer sur un autre téléphone », dans « Mes données ».'
  ] },
  { version: '1.9', points: [
    "Prix suivis sur internet : si Netflix, Spotify… change de prix, l'appli te prévient. Rien de tes abonnements n'est envoyé.",
    'Ajout rapide : touche un service connu, son nom et son logo se remplissent.',
    "Dans Analyse : « Et si… ? », un objectif d'économie, des trophées et l'envoi vers ton agenda.",
    'Dans un abonnement : pause, évolution du prix, lettre de résiliation et ce que tes amis te doivent.',
    'Certaines étoiles filantes sont de couleur.',
    'Les étoiles filantes filent droit, plus vite, et se font plus rares : ouvre l\'œil !'
  ] },
  { version: '1.8', points: [
    'Des étoiles filantes traversent ton ciel : touche-les vite, elles se brisent en mille morceaux !',
    "Retour depuis un abonnement : l'étoile reprend sa place dans ta constellation."
  ] },
  { version: '1.7', points: [
    "Touche une étoile de ton ciel : tu plonges jusqu'à elle.",
    'Calendrier : les prélèvements arrivent en étoiles filantes. Touche un jour étoilé pour voir ce qui est prélevé.',
    'Analyse : une étoile fait pousser ton graphique.',
    'Paramètres tout neufs : un petit paysage à tes couleurs, et des rubriques à déplier.',
    "Sur les appareils anciens, les animations s'allègent toutes seules."
  ] },
  { version: '1.6', points: [
    "Le petit abonaute prend vie : il danse, jongle, nage, s'endort… et ne fait jamais deux fois la même chose de suite.",
    'Pour le voir : Paramètres, puis « Revoir le guide ».'
  ] },
  { version: '1.5', points: [
    'Ton ciel prend vie : les constellations se tracent et les étoiles s\'allument une à une.',
    'Les écrans glissent, les graphiques grandissent et le petit abonaute flotte.',
    "Si ton appareil est réglé pour réduire les animations, rien ne bouge."
  ] },
  { version: '1.4', points: [
    'Abonaute existe aussi sur Windows et sur iPhone.',
    "Pour y retrouver tes abonnements : « Sauvegarder dans un fichier » ici, puis « Restaurer une sauvegarde » là-bas."
  ] },
  { version: '1.3', points: [
    "Nouveau widget : il s'adapte à sa taille, d'une simple rangée à un grand format avec ta constellation.",
    'Il montre plusieurs prélèvements : touche une ligne pour ouvrir l\'abonnement.',
    'Il suit ton thème, ta couleur et ton budget.'
  ] },
  { version: '1.2', points: [
    'Nouveaux rythmes : tous les 3 mois, 6 mois et 2 ans.',
    "Essai gratuit, engagement et prix qui change plus tard, avec un rappel avant.",
    'Un délai de rappel propre à chaque abonnement.',
    'Abonnements partagés ou dans une autre monnaie.',
    'Notes, compte utilisé et page pour résilier.',
    "Un widget pour l'écran d'accueil du téléphone.",
    'Sauvegarde automatique dans un dossier de ton choix.',
    "Partage ton relevé (CSV ou OFX) depuis l'appli de ta banque ou tes fichiers, directement vers Abonaute.",
    'Un relevé importé met à jour les prix au lieu de créer des doublons.'
  ] }
];

// depuis : dernière version vue ; celles sautées entre-temps sont montrées aussi (trois au plus)
function montrerNouveautes(depuis) {
  const vue = NOUVEAUTES.findIndex(n => n.version === depuis), L = NOUVEAUTES.slice(0, vue > 0 ? Math.min(vue, 3) : 1);
  localStorage.setItem('nouveautes', L[0].version);
  message(`Nouveautés de la version ${L[0].version}`, h('div', {}, L.map((n, i) => [i > 0 && h('h3', {}, `Version ${n.version}`), h('ul', { class: 'puces-texte' }, n.points.map(p => h('li', {}, p)))])), 'OK', null, 'nouveau', L[0].version);
}
// Une seule fois après une mise à jour
function annoncerNouveautes() {
  const depuis = localStorage.getItem('nouveautes');
  if (guideVu() && depuis !== NOUVEAUTES[0].version) montrerNouveautes(depuis);
}
