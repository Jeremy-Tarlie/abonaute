// Pages officielles où l'appli lit elle-même les prix (voir lecteur.js), et le texte écrit juste avant chaque prix.
// Les applis relisent ce fichier sur la branche main : si un site change sa page, corriger ici suffit. Un nouveau site
// demande par contre une nouvelle version : chaque appli n'ouvre que les adresses des sites livrés avec elle.
// « cle » : pays/service. « prix » : formule (la même que dans prix.js) et textes à chercher, essayés dans l'ordre ; un nombre à la fin
// prend le 2e ou le 3e prix après ce texte. « brut » : chercher dans le code de la page plutôt que dans son texte visible.
// Garder du JSON strict entre la première et la dernière accolade.
const PAGES = {
  "date": "2027-01-01",
  "pages": [
    {"cle":"fr/netflix","url":"https://help.netflix.com/fr/node/24926/fr","prix":{"pub":["Standard avec pub :"],"standard":["Standard :"],"premium":["Premium :"]}},
    {"cle":"be/netflix","url":"https://help.netflix.com/fr/node/24926/be","prix":{"essentiel":["Essentiel :"],"standard":["Standard :"],"premium":["Premium :"]}},
    {"cle":"ch/netflix","url":"https://help.netflix.com/fr/node/24926/ch","prix":{"essentiel":["Essentiel :"],"standard":["Standard :"],"premium":["Premium :"]}},
    {"cle":"ca/netflix","url":"https://help.netflix.com/en/node/24926/ca","prix":{"pub":["Standard with ads :"],"standard":["Standard :"],"premium":["Premium :"]}},
    {"cle":"gb/netflix","url":"https://help.netflix.com/en/node/24926/gb","prix":{"pub":["Standard with adverts :"],"standard":["Standard :"],"premium":["Premium :"]}},
    {"cle":"us/netflix","url":"https://help.netflix.com/en/node/24926/us","prix":{"pub":["Standard with ads :"],"standard":["Standard :"],"premium":["Premium :"]}},
    {"cle":"fr/spotify","url":"https://www.spotify.com/fr/premium/","prix":{"personnel":["Premium Personnel 1 mois pour 0 €","Premium Personnel"],"etudiant":["Premium Étudiants 1 mois pour 0 €","Premium Étudiants"],"duo":["Premium Duo"],"famille":["Premium Famille"]}},
    {"cle":"be/spotify","url":"https://www.spotify.com/be-fr/premium/","prix":{"personnel":["Premium Personnel 1 mois pour 0 €","Premium Personnel"],"etudiant":["Premium Étudiants 1 mois pour 0 €","Premium Étudiants"],"duo":["Premium Duo"],"famille":["Premium Famille"]}},
    {"cle":"ch/spotify","url":"https://www.spotify.com/ch-fr/premium/","prix":{"personnel":["Premium Personnel 1 mois pour 0 CHF","Premium Personnel"],"etudiant":["Premium Étudiants 1 mois pour 0 CHF","Premium Étudiants"],"duo":["Premium Duo"],"famille":["Premium Famille"]}},
    {"cle":"ca/spotify","url":"https://www.spotify.com/ca-fr/premium/","prix":{"personnel":["Premium Solo 1 mois pour 0 $","Premium Solo"],"etudiant":["Premium Étudiant 1 mois pour 0 $","Premium Étudiant"],"duo":["Premium Duo"],"famille":["Premium Famille"]}},
    {"cle":"gb/spotify","url":"https://www.spotify.com/uk/premium/","prix":{"personnel":["Premium Individual £0 for 1 month","Premium Individual"],"etudiant":["Premium Student £0 for 1 month","Premium Student"],"duo":["Premium Duo"],"famille":["Premium Family"]}},
    {"cle":"us/spotify","url":"https://www.spotify.com/us/premium/","prix":{"personnel":["Premium Individual $0 for 1 month","Premium Individual"],"etudiant":["Premium Student $0 for 1 month","Premium Student"],"duo":["Premium Duo"],"famille":["Premium Family"]}},
    {"cle":"fr/disney","url":"https://www.disneyplus.com/fr-fr","prix":{"pub":["Standard avec pub"],"standard":["Standard"],"premium":["Premium"]}},
    {"cle":"be/disney","url":"https://www.disneyplus.com/fr-be","prix":{"pub":["Standard avec pub À partir de",2],"standard":["Standard À partir de",2],"premium":["Premium À partir de",2]}},
    {"cle":"ch/disney","url":"https://www.disneyplus.com/fr-ch","prix":{"pub":["Standard avec pub À partir de",2],"standard":["Standard À partir de",2],"premium":["Premium À partir de",2]}},
    {"cle":"ca/disney","url":"https://www.disneyplus.com/fr-ca","prix":{"pub":["Standard avec publicité Standard Premium"],"standard":["Standard avec publicité Standard Premium",2],"premium":["Standard avec publicité Standard Premium",3]}},
    {"cle":"gb/disney","url":"https://www.disneyplus.com/en-gb","prix":{"pub":["Standard With Ads"],"standard":["Standard"],"premium":["Premium"]}},
    {"cle":"fr/applemusic","url":"https://www.apple.com/fr/apple-music/","prix":{"individuel":["L’abonnement individuel est à seulement"],"etudiant":["l’abonnement étudiant à Apple Music pour"],"famille":["un accès individuel, est à seulement"]}},
    {"cle":"be/applemusic","url":"https://www.apple.com/befr/apple-music/","prix":{"individuel":["L’abonnement individuel est à seulement"],"etudiant":["l’abonnement étudiant à Apple Music pour"],"famille":["un accès individuel, est à seulement"]}},
    {"cle":"ch/applemusic","url":"https://www.apple.com/chfr/apple-music/","prix":{"individuel":["L’abonnement individuel est à seulement"],"etudiant":["l’abonnement étudiant à Apple Music pour"],"famille":["un accès individuel, est à seulement"]}},
    {"cle":"ca/applemusic","url":"https://www.apple.com/ca/fr/apple-music/","prix":{"individuel":["Le forfait individuel coûte seulement"],"etudiant":["Le forfait étudiant Apple Music coûte"],"famille":["membre de la famille, coûte seulement"]}},
    {"cle":"gb/applemusic","url":"https://www.apple.com/uk/apple-music/","prix":{"individuel":["An individual monthly subscription is just"],"etudiant":["the Apple Music Student Plan at"],"famille":["each member a personal account, is just"]}},
    {"cle":"us/applemusic","url":"https://www.apple.com/apple-music/","prix":{"individuel":["An individual monthly subscription is just"],"etudiant":["the Apple Music Student Plan at"],"famille":["each member a personal account, is just"]}},
    {"cle":"fr/appletv","url":"https://www.apple.com/fr/apple-tv/","prix":{"mois":["un abonnement mensuel à seulement"]}},
    {"cle":"fr/icloud","url":"https://support.apple.com/fr-fr/108047","prix":{"50":["Pays de la zone euro³ (Euro)"],"200":["Pays de la zone euro³ (Euro)",2],"2000":["Pays de la zone euro³ (Euro)",3]}},
    {"cle":"be/icloud","url":"https://support.apple.com/fr-fr/108047","prix":{"50":["Pays de la zone euro³ (Euro)"],"200":["Pays de la zone euro³ (Euro)",2],"2000":["Pays de la zone euro³ (Euro)",3]}},
    {"cle":"ch/icloud","url":"https://support.apple.com/fr-fr/108047","prix":{"50":["Suisse³ (CHF)"],"200":["Suisse³ (CHF)",2],"2000":["Suisse³ (CHF)",3]}},
    {"cle":"ca/icloud","url":"https://support.apple.com/fr-fr/108047","prix":{"50":["Canada (CAD)"],"200":["Canada (CAD)",2],"2000":["Canada (CAD)",3]}},
    {"cle":"gb/icloud","url":"https://support.apple.com/fr-fr/108047","prix":{"50":["Royaume-Uni³ (GBP)"],"200":["Royaume-Uni³ (GBP)",2],"2000":["Royaume-Uni³ (GBP)",3]}},
    {"cle":"us/icloud","url":"https://support.apple.com/fr-fr/108047","prix":{"50":["États-Unis 4 (dollar américain)"],"200":["États-Unis 4 (dollar américain)",2],"2000":["États-Unis 4 (dollar américain)",3]}},
    {"cle":"fr/basicfit","url":"https://www.basic-fit.com/fr-fr/prix","prix":{"comfort":["comfort"],"premium":["premium"],"ultimate":["ultimate"]}},
    {"cle":"fr/playstation","url":"https://www.playstation.com/fr-fr/ps-plus/","brut":true,"prix":{"essential":["PLUS1T01M0000000-E004\",\"basePrice\":\""],"extra":["PLUS2T01M0000000-E004\",\"basePrice\":\""],"premium":["PLUS3T01M0000000-E007\",\"basePrice\":\""]}},
    {"cle":"fr/deezer","url":"https://www.deezer.com/fr/offers","prix":{"premium":["Premium 1 compte 1 mois offert puis"]}},
    {"cle":"fr/googleone","url":"https://one.google.com/about/plans?hl=fr","prix":{"100":["Basic (100 Go)"]}}
  ]
};
