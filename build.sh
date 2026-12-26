#!/bin/sh
# Construit abonaute.apk (Ubuntu) :
#   sudo apt install default-jdk aapt apksigner zipalign dalvik-exchange android-sdk-platform-23
set -e
cd "$(dirname "$0")"
SDK=/usr/lib/android-sdk/platforms/android-23/android.jar
rm -rf build && mkdir -p build/classes

aapt package -f -m -J build -M AndroidManifest.xml -S res -I "$SDK"   # génère R.java
# DEPOT (facultatif), comme « nom/depot » : où l'appli cherche ses mises à jour
printf 'package fr.perso.mesabos;\n\nfinal class Depot {\n    static final String NOM = "%s";\n}\n' "$DEPOT" > build/fr/perso/mesabos/Depot.java
javac -encoding UTF-8 --release 8 -cp "$SDK" -d build/classes build/fr/perso/mesabos/*.java src/fr/perso/mesabos/*.java
dalvik-exchange --dex --output=build/classes.dex build/classes
# VERSION_CODE et VERSION_NAME (facultatifs) remplacent la version du manifeste
aapt package -f ${VERSION_CODE:+--version-code "$VERSION_CODE" --replace-version} ${VERSION_NAME:+--version-name "$VERSION_NAME" --replace-version} -M AndroidManifest.xml -S res -A assets -I "$SDK" -F build/brut.apk
(cd build && aapt add brut.apk classes.dex)
zipalign -f 4 build/brut.apk build/aligne.apk

# Clé personnelle : à conserver, sinon les mises à jour ne s'installent pas par-dessus
[ -f cle.keystore ] || keytool -genkeypair -keystore cle.keystore -storepass android -keypass android \
  -alias mesabos -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Mes abos"
apksigner sign --ks cle.keystore --ks-pass pass:android --out abonaute.apk build/aligne.apk
apksigner verify abonaute.apk
echo "OK : abonaute.apk"
