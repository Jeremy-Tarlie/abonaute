# Abonaute

Application Android pour voir ce que coûtent tes abonnements chaque mois et être prévenu avant chaque prélèvement.

Chaque abonnement allume une étoile, et leur nombre choisit la constellation affichée : plus l'étoile est grosse, plus l'abonnement est cher ; la plus brillante est le prochain prélèvement.

## Fonctions

- **Accueil** : le ciel de tes abonnements et le total par mois.
- **Calendrier** : les jours où tu es prélevé.
- **Analyse** : ce que tu as payé, par mois ou par année.
- **Rappels** : une notification avant chaque prélèvement, avec le délai et l'heure de ton choix, pour tous ou pour un seul abonnement.
- **Essai gratuit, engagement, prix qui change** : note la date, l'appli te prévient avant.
- **Partage et monnaies** : ne compte que ta part, et convertis avec le taux que tu indiques.
- **Résiliation** : marque un abonnement « à résilier », puis « résilié ». Garde la page web, le compte utilisé et tes notes.
- **Import d'un relevé bancaire** (CSV ou OFX) : l'appli y repère les abonnements et les changements de prix. Tu peux aussi partager le fichier vers Abonaute depuis une autre appli. Un tutoriel explique comment télécharger le fichier selon la banque.
- **Sauvegarde** : dans un fichier, à la main ou automatiquement dans un dossier de ton choix.
- **Widget** : le total, les prochains prélèvements et ta constellation sur l'écran d'accueil. Il s'adapte à la taille que tu lui donnes.

## Vie privée

Les abonnements et les relevés importés restent sur le téléphone, et la sauvegarde d'Android vers Google Drive est désactivée. Si tu actives la sauvegarde automatique, une copie va dans le dossier que tu choisis. L'appli n'utilise Internet que pour chercher et télécharger ses mises à jour sur GitHub.

## Installer

Il faut Android 7 ou plus.

1. Télécharge `abonaute.apk` depuis la page [Releases](https://github.com/Jeremy-Tarlie/abonaute/releases).
2. Ouvre le fichier sur ton téléphone et autorise l'installation si Android le demande.

L'appli cherche ensuite elle-même ses nouvelles versions. L'installation automatique se désactive dans Paramètres.

## Construire l'APK

Il faut un JDK (17 ou plus) et le [SDK Android](https://developer.android.com/tools/sdkmanager), avec `ANDROID_HOME` qui indique son dossier. Sous Windows, lance le script dans Git Bash.

```sh
sdkmanager "platforms;android-35" "build-tools;35.0.0"
sh build.sh
```

Le résultat est `abonaute.apk`. Pour activer la recherche de mises à jour dans cette version, indique le dépôt : `DEPOT=Jeremy-Tarlie/abonaute sh build.sh`.

Au premier lancement, le script crée la clé de signature `cle.keystore`. Garde-la en lieu sûr et ne la publie pas : Android refuse une mise à jour signée avec une autre clé.

## Tester

Avec Node.js, sans rien installer d'autre :

```sh
node --test tests/*.test.mjs
```

## Publier une version

GitHub Actions construit l'APK à chaque envoi sur `main`. Le secret `CLE_BASE64` (le fichier `cle.keystore` encodé en base64) doit être défini dans *Settings > Secrets and variables > Actions*.

Complète d'abord la liste des nouveautés dans `assets/nouveautes.js`. Un tag commençant par `v` publie aussi l'APK dans les Releases :

```sh
git tag v1.3
git push origin v1.3
```

Le dépôt doit être public pour que l'appli installée trouve ses mises à jour.

## Organisation du code

| Dossier ou fichier | Contenu |
| --- | --- |
| `assets/` | L'interface, en HTML, CSS et JavaScript sans dépendance : un fichier par écran, `calculs.js` pour les dates et les prix, `donnees.js` pour l'enregistrement, `app.js` pour la navigation |
| `src/` | La partie Android, en Java : affichage, rappels, widget, sauvegarde automatique, mises à jour |
| `res/` | Icônes, thème et widget |
| `tests/` | Tests des calculs et de la lecture des relevés |
| `build.sh` | Construction de l'APK |
| `.github/workflows/apk.yml` | Construction et publication automatiques |

## Licence

Le code est sous licence [MIT](LICENSE). Les éléments tiers gardent leur propre licence : voir [assets/LICENCES.txt](assets/LICENCES.txt).
