# Abonaute

Application Android pour voir ce que coûtent tes abonnements chaque mois et être prévenu avant chaque prélèvement.

Chaque abonnement allume une étoile, et leur nombre choisit la constellation affichée : plus l'étoile est grosse, plus l'abonnement est cher ; la plus brillante est le prochain prélèvement.

## Fonctions

- **Accueil** : le ciel de tes abonnements et le total par mois.
- **Calendrier** : les jours où tu es prélevé.
- **Analyse** : ce que tu as payé, par mois ou par année.
- **Rappels** : une notification avant chaque prélèvement, avec le délai et l'heure de ton choix.
- **Résiliation** : marque un abonnement « à résilier », puis « résilié ».
- **Import d'un relevé bancaire** (CSV ou OFX) : l'appli y repère les abonnements. Un tutoriel explique comment télécharger le fichier selon la banque.
- **Sauvegarde** : exporte tes données dans un fichier et restaure-les.

## Vie privée

Les abonnements et les relevés importés restent sur le téléphone. L'appli n'utilise Internet que pour chercher et télécharger ses mises à jour sur GitHub.

## Installer

Il faut Android 7 ou plus.

1. Télécharge `abonaute.apk` depuis la page [Releases](https://github.com/Jeremy-Tarlie/abonaute/releases), dès qu'une version y est publiée.
2. Ouvre le fichier sur ton téléphone et autorise l'installation si Android le demande.

L'appli cherche ensuite elle-même ses nouvelles versions.

## Construire l'APK

Sur Ubuntu :

```sh
sudo apt install default-jdk aapt apksigner zipalign dalvik-exchange android-sdk-platform-23
sh build.sh
```

Le résultat est `abonaute.apk`. Pour activer la recherche de mises à jour dans cette version, indique le dépôt : `DEPOT=Jeremy-Tarlie/abonaute sh build.sh`.

Au premier lancement, le script crée la clé de signature `cle.keystore`. Garde-la en lieu sûr et ne la publie pas : Android refuse une mise à jour signée avec une autre clé.

## Publier une version

GitHub Actions construit l'APK à chaque envoi sur `main`. Le secret `CLE_BASE64` (le fichier `cle.keystore` encodé en base64) doit être défini dans *Settings > Secrets and variables > Actions*.

Un tag commençant par `v` publie aussi l'APK dans les Releases :

```sh
git tag v1.0
git push origin v1.0
```

Le dépôt doit être public pour que l'appli installée trouve ses mises à jour.

## Organisation du code

| Dossier ou fichier | Contenu |
| --- | --- |
| `assets/` | L'interface, en HTML, CSS et JavaScript sans dépendance |
| `src/` | La partie Android, en Java : affichage, rappels, mises à jour |
| `res/` | Icônes et thème |
| `build.sh` | Construction de l'APK |
| `.github/workflows/apk.yml` | Construction et publication automatiques |

## Licence

Le code est sous licence [MIT](LICENSE). Les éléments tiers gardent leur propre licence : voir [assets/LICENCES.txt](assets/LICENCES.txt).
