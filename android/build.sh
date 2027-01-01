#!/bin/sh
# Construit dist/android/abonaute.apk. Il faut un JDK (17 ou plus) et le SDK Android, indiqué par ANDROID_HOME :
#   sdkmanager "platforms;android-35" "build-tools;35.0.0"
# Marche sous Linux, macOS et Windows (Git Bash).
set -e
cd "$(dirname "$0")/.."
: "${ANDROID_HOME:?Indique le dossier du SDK Android dans ANDROID_HOME}"
SDK="$ANDROID_HOME/platforms/android-35/android.jar"
OUTILS="$ANDROID_HOME/build-tools/35.0.0"
[ -f "$SDK" ] && [ -d "$OUTILS" ] || { echo 'Il manque : sdkmanager "platforms;android-35" "build-tools;35.0.0"' >&2; exit 1; }
BAT=; [ -f "$OUTILS/d8.bat" ] && BAT=.bat # sous Windows, d8 et apksigner sont des .bat
APK=dist/android/abonaute.apk
CLE=android/cle.keystore
T=dist/android/etapes # fichiers intermédiaires
rm -rf dist/android && mkdir -p $T/classes $T/java $T/dex

"$OUTILS/aapt2" compile --dir android/res -o $T/res.zip
# VERSION_CODE et VERSION_NAME (facultatifs) remplacent la version du manifeste
"$OUTILS/aapt2" link -I "$SDK" --manifest android/AndroidManifest.xml --java $T/java --replace-version \
  ${VERSION_CODE:+--version-code "$VERSION_CODE"} ${VERSION_NAME:+--version-name "$VERSION_NAME"} -o $T/brut.apk $T/res.zip
# DEPOT (facultatif), comme « nom/depot » : où l'appli cherche ses mises à jour
printf 'package fr.perso.mesabos;\n\nfinal class Depot {\n    static final String NOM = "%s";\n}\n' "$DEPOT" > $T/java/fr/perso/mesabos/Depot.java
javac -encoding UTF-8 --release 11 -Xlint:-options -cp "$SDK" -d $T/classes $T/java/fr/perso/mesabos/*.java android/src/fr/perso/mesabos/*.java
"$OUTILS/d8$BAT" --release --min-api 21 --lib "$SDK" --output $T/dex $T/classes/fr/perso/mesabos/*.class
(cd $T/dex && "$OUTILS/aapt" add ../brut.apk classes.dex)
# Android cherche l'interface dans assets/. Fichiers ajoutés un par un : sous Windows, aapt2 -A écrit « polices\… », illisible pour Android
cp -R interface $T/assets
(cd $T && find assets -type f | xargs "$OUTILS/aapt" add brut.apk > ajouts.txt)
"$OUTILS/zipalign" -f 4 $T/brut.apk $T/aligne.apk

# Clé personnelle : à conserver, sinon les mises à jour ne s'installent pas par-dessus
[ -f $CLE ] || keytool -genkeypair -keystore $CLE -storepass android -keypass android \
  -alias mesabos -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Mes abos"
"$OUTILS/apksigner$BAT" sign --ks $CLE --ks-pass pass:android --out $APK $T/aligne.apk
"$OUTILS/apksigner$BAT" verify $APK
echo "OK : $APK"
