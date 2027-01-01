// Taux de change publics : combien vaut 1 euro dans chaque monnaie. Réécrit chaque semaine par .github/workflows/taux.yml ;
// les applis relisent ce fichier sur la branche main. Garder du JSON strict entre la première et la dernière accolade.
const TAUX = {
  "date": "2027-01-01",
  "euro": {
    "CHF": 0.921266,
    "CAD": 1.52512,
    "USD": 1.05414,
    "GBP": 0.832228,
    "MAD": 10.8612,
    "DZD": 148.071,
    "TND": 3.30701,
    "XOF": 655.957,
    "XAF": 655.957
  }
};
