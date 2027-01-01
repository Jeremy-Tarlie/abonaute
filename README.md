# Abonaute

Vois ce que coûtent tes abonnements chaque mois, et sois prévenu avant chaque prélèvement. Chaque abonnement allume une étoile, et ton ciel grandit avec eux.

| Accueil | Calendrier | Analyse | Abonnement |
| --- | --- | --- | --- |
| ![Accueil : total par mois et constellation des abonnements](images/accueil.png) | ![Calendrier des prélèvements du mois](images/calendrier.png) | ![Analyse de ce qui a été payé](images/analyse.png) | ![Détail d'un abonnement à résilier](images/abonnement.png) |

- **Rappels** avant un prélèvement, la fin d'un essai gratuit ou d'un engagement
- **Import d'un relevé bancaire** (CSV ou OFX) pour trouver tes abonnements
- **Partage, monnaies, budget** et suivi des résiliations
- **Prix suivis** : l'appli lit elle-même les prix sur les sites officiels (sinon dans la liste `interface/js/prix.js`) et met les tiens à jour s'ils changent, avec un bouton pour annuler (France, Belgique, Suisse, Canada, Royaume-Uni, États-Unis)
- **Pistes pour économiser** : services en double, paiement à l'année, coût de chaque utilisation, défi du mois et partage en famille
- **En 7 langues** (français, anglais, espagnol, allemand, italien, portugais, néerlandais) : un nouveau texte s'ajoute aussi dans chaque fichier de `interface/langues/` (les tests signalent les oublis)
- **Vie privée** : pas de compte, tes données restent sur ton appareil. Seules la liste des prix et les mises à jour sont téléchargées

## Installer

| | Comment | Rappels |
| --- | --- | --- |
| **Android** 5 ou plus | `abonaute.apk` dans les [Releases](https://github.com/Jeremy-Tarlie/abonaute/releases). Se met à jour seul. | Oui |
| **Site** | Pas en ligne, seulement sur ton ordinateur : `node site/ouvrir.mjs`, puis <http://localhost:8765>. Installé depuis Chrome ou Edge, il s'ouvre ensuite seul. | Non |
| **Windows** | `abonaute-windows.exe` dans les [Releases](https://github.com/Jeremy-Tarlie/abonaute/releases). Non signé : Smart App Control peut le bloquer. | Si l'appli est ouverte |
| **iPhone** iOS 15 ou plus (iPhone 6s) | `abonaute.ipa` dans les [Releases](https://github.com/Jeremy-Tarlie/abonaute/releases). À installer avec [AltStore](https://altstore.io) ou [Sideloadly](https://sideloadly.io). | Oui |

La sauvegarde automatique n'existe que sur Android, le widget sur Android et iPhone (avec AltStore, garde l'extension si on te pose la question). Pour changer d'appareil : Paramètres, Mes données, « Sauvegarder dans un fichier », puis « Restaurer une sauvegarde ».

## Développer

L'interface est en HTML, CSS et JavaScript, sans dépendance. Chaque plateforme l'affiche et lui ajoute ses fonctions.

| Dossier | Contenu | Construire (résultat dans `dist/`) |
| --- | --- | --- |
| `interface/` | L'appli : `ecrans/` et `js/` | |
| `android/` | Java | `sh android/build.sh` (JDK 17, SDK Android) |
| `iphone/` | Swift | `sh iphone/build.sh` (Mac avec Xcode) |
| `ordinateur/` | Electron | `cd ordinateur && npm ci && npm run build` |
| `site/` | Installation et mode hors ligne | `node site/construire.mjs`, ou `node site/ouvrir.mjs` pour l'ouvrir |
| `tests/` | Calculs et lecture des relevés | `node --test tests/*.test.mjs` |

GitHub Actions construit les applis à chaque envoi sur `main`. Le site n'est publié nulle part. Pour publier une version, complète `interface/js/nouveautes.js`, puis envoie un tag comme `v1.4`.

[Renovate](https://github.com/apps/renovate) met à jour les outils (`renovate.json`) : une faille corrigée entre dans `main` toute seule si `.github/workflows/verifier.yml` réussit, les petites mises à jour attendent une semaine, les grandes attendent un accord. Il faut installer son appli GitHub sur le dépôt et activer « Dependabot alerts » (Settings > Advanced Security). Les versions publiées restent décidées à la main, avec un tag.

La clé `android/cle.keystore` signe l'APK. Garde-la en lieu sûr et ne la publie pas : sans elle, les mises à jour ne s'installent plus. GitHub la lit dans le secret `CLE_BASE64`.

L'appli ouvre une fois par jour la page officielle des services suivis (`interface/js/lecteur.js`, et `Pages.java` sur Android). Si un site change sa page, corrige les repères de `interface/js/pages.js` et sa date sur `main`. Un nouveau site demande une nouvelle version : chaque appli n'ouvre que les sites livrés avec elle.

Pour les services sans page lisible, modifie `interface/js/prix.js` (le prix et la date) sur `main` : les applis installées le lisent sans nouvelle version. Les taux de change (`interface/js/taux.js`) se mettent à jour de la même façon, chaque lundi, par `.github/workflows/taux.yml`.

## Licence

[MIT](LICENSE). Les polices ont leur [propre licence](interface/LICENCES.txt).
