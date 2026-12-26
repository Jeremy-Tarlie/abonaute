#!/bin/sh
# Construit abonaute.apk. Il faut un JDK (17 ou plus) et le SDK Android, indiqué par ANDROID_HOME :
#   sdkmanager "platforms;android-35" "build-tools;35.0.0"
# Marche sous Linux, macOS et Windows (Git Bash).
set -e
cd "$(dirname "$0")"
: "${ANDROID_HOME:?Indique le dossier du SDK Android dans ANDROID_HOME}"
SDK="$ANDROID_HOME/platforms/android-35/android.jar"
OUTILS="$ANDROID_HOME/build-tools/35.0.0"
[ -f "$SDK" ] && [ -d "$OUTILS" ] || { echo 'Il manque : sdkmanager "platforms;android-35" "build-tools;35.0.0"' >&2; exit 1; }
BAT=; [ -f "$OUTILS/d8.bat" ] && BAT=.bat # sous Windows, d8 et apksigner sont des .bat
rm -rf build && mkdir -p build/classes build/java build/dex

"$OUTILS/aapt2" compile --dir res -o build/res.zip
# VERSION_CODE et VERSION_NAME (facultatifs) remplacent la version du manifeste
"$OUTILS/aapt2" link -I "$SDK" --manifest AndroidManifest.xml --java build/java --replace-version \
  ${VERSION_CODE:+--version-code "$VERSION_CODE"} ${VERSION_NAME:+--version-name "$VERSION_NAME"} -o build/brut.apk build/res.zip
# DEPOT (facultatif), comme « nom/depot » : où l'appli cherche ses mises à jour
printf 'package fr.perso.mesabos;\n\nfinal class Depot {\n    static final String NOM = "%s";\n}\n' "$DEPOT" > build/java/fr/perso/mesabos/Depot.java
javac -encoding UTF-8 --release 11 -Xlint:-options -cp "$SDK" -d build/classes build/java/fr/perso/mesabos/*.java src/fr/perso/mesabos/*.java
"$OUTILS/d8$BAT" --release --min-api 24 --lib "$SDK" --output build/dex build/classes/fr/perso/mesabos/*.class
(cd build/dex && "$OUTILS/aapt" add ../brut.apk classes.dex)
# Ajoutés un par un : sous Windows, aapt2 -A écrit « polices\… », illisible pour Android
find assets -type f | xargs "$OUTILS/aapt" add build/brut.apk > build/ajouts.txt
"$OUTILS/zipalign" -f 4 build/brut.apk build/aligne.apk

# Clé personnelle : à conserver, sinon les mises à jour ne s'installent pas par-dessus
[ -f cle.keystore ] || keytool -genkeypair -keystore cle.keystore -storepass android -keypass android \
  -alias mesabos -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Mes abos"
"$OUTILS/apksigner$BAT" sign --ks cle.keystore --ks-pass pass:android --out abonaute.apk build/aligne.apk
"$OUTILS/apksigner$BAT" verify abonaute.apk
echo "OK : abonaute.apk"
