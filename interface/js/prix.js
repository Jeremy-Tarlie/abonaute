// Prix publics des services en France, en euros. Les applis relisent ce fichier sur la branche main :
// le modifier là-bas suffit à prévenir tout le monde, sans publier de version.
// Garder du JSON strict entre la première et la dernière accolade. Une formule sans « rythme » se paie par mois.
// « annuel » : prix de la même formule payée un an d'avance.
// Ne mettre qu'un prix vérifié : une erreur enverrait une fausse alerte.
const PRIX = {
  "date": "2026-12-28",
  "prix": {
    "netflix/pub": { "nom": "Standard avec pub", "prix": 7.99 },
    "netflix/standard": { "nom": "Standard", "prix": 14.99 },
    "netflix/premium": { "nom": "Premium", "prix": 21.99 },
    "disney/pub": { "nom": "Standard avec pub", "prix": 6.99 },
    "disney/standard": { "nom": "Standard", "prix": 10.99, "annuel": 109.90 },
    "disney/premium": { "nom": "Premium", "prix": 15.99, "annuel": 159.90 },
    "prime/mois": { "nom": "Par mois", "prix": 6.99, "annuel": 69.90 },
    "appletv/mois": { "nom": "Par mois", "prix": 9.99 },
    "paramount/standard": { "nom": "Standard", "prix": 7.99 },
    "paramount/premium": { "nom": "Premium", "prix": 10.99 },
    "spotify/personnel": { "nom": "Personnel", "prix": 12.14 },
    "spotify/etudiant": { "nom": "Étudiant", "prix": 7.07 },
    "spotify/duo": { "nom": "Duo", "prix": 17.20 },
    "spotify/famille": { "nom": "Famille", "prix": 21.24 },
    "deezer/premium": { "nom": "Premium", "prix": 11.99, "annuel": 107.99 },
    "youtube/individuel": { "nom": "Individuel", "prix": 12.99 },
    "icloud/50": { "nom": "50 Go", "prix": 0.99 },
    "icloud/200": { "nom": "200 Go", "prix": 2.99 },
    "icloud/2000": { "nom": "2 To", "prix": 9.99 },
    "googleone/100": { "nom": "100 Go", "prix": 1.99 },
    "googleone/200": { "nom": "200 Go", "prix": 2.99 }
  }
};
