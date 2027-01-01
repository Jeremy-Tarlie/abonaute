#!/bin/sh
# Construit dist/iphone/abonaute.ipa. Il faut un Mac avec Xcode.
# L'ipa n'est pas signé par Apple : AltStore ou Sideloadly le signe avec ton compte Apple en l'installant.
# « sh iphone/build.sh simulateur » construit dist/iphone/Abonaute.app pour le simulateur.
set -e
cd "$(dirname "$0")/.."
SORTIE=dist/iphone
if [ "$1" = simulateur ]; then
  SDK=iphonesimulator PLATEFORME=iPhoneSimulator CIBLE="$(uname -m)-apple-ios16.0-simulator" APPLI=$SORTIE/Abonaute.app
else
  SDK=iphoneos PLATEFORME=iPhoneOS CIBLE=arm64-apple-ios16.0 APPLI=$SORTIE/Payload/Abonaute.app
fi
rm -rf "$SORTIE" && mkdir -p "$APPLI"

# Le simulateur lit les droits (dossier commun à l'appli et au widget) dans le programme, l'iPhone dans la signature
[ "$1" = simulateur ] && DROITS="-Xlinker -sectcreate -Xlinker __TEXT -Xlinker __entitlements -Xlinker iphone/droits.plist"
compiler() { xcrun -sdk $SDK swiftc -swift-version 5 -parse-as-library -O -target "$CIBLE" $DROITS "$@"; }
WIDGET=$APPLI/PlugIns/AbonauteWidget.appex
mkdir -p "$WIDGET"
compiler -module-name AbonauteAppli -o "$APPLI/Abonaute" iphone/Application.swift iphone/Partage.swift
compiler -module-name AbonauteWidget -application-extension -Xlinker -e -Xlinker _NSExtensionMain -o "$WIDGET/AbonauteWidget" iphone/Widget.swift iphone/Partage.swift
cp -R interface "$APPLI/interface"
cp iphone/pont.js "$APPLI/"
cp interface/langues/natif.json "$WIDGET/"
icone() { sips -z "$1" "$1" iphone/icone.png --out "$APPLI/$2.png" > /dev/null; }
icone 120 icone@2x
icone 180 icone@3x
icone 152 icone-ipad@2x~ipad

# VERSION_CODE et VERSION_NAME (facultatifs) remplacent la version d'Info.plist
cp iphone/Info.plist "$APPLI/"
cp iphone/Widget.plist "$WIDGET/Info.plist"
# Seul texte que iOS lit lui-même : la raison de Face ID
raison() { mkdir -p "$APPLI/$1.lproj" && echo "\"NSFaceIDUsageDescription\" = \"$2\";" > "$APPLI/$1.lproj/InfoPlist.strings"; }
raison en 'To open Abonaute when you have locked it.'
raison es 'Para abrir Abonaute cuando lo has bloqueado.'
raison de 'Um Abonaute zu öffnen, wenn du es gesperrt hast.'
raison it "Per aprire Abonaute quando l'hai bloccato."
raison pt 'Para abrir o Abonaute quando o bloqueaste.'
raison nl 'Om Abonaute te openen als je het hebt vergrendeld.'
# Même version pour l'appli et le widget, sinon iOS refuse l'installation
regler() { /usr/libexec/PlistBuddy -c "$1" "$APPLI/Info.plist"; /usr/libexec/PlistBuddy -c "$1" "$WIDGET/Info.plist"; }
regler "Add :CFBundleSupportedPlatforms array"
regler "Add :CFBundleSupportedPlatforms:0 string $PLATEFORME"
[ -z "$VERSION_NAME" ] || regler "Set :CFBundleShortVersionString $VERSION_NAME"
[ -z "$VERSION_CODE" ] || regler "Set :CFBundleVersion $VERSION_CODE"
plutil -lint "$APPLI/Info.plist" "$WIDGET/Info.plist"

# Signature sans compte : elle ne sert qu'à dire à AltStore quels droits demander
codesign --force --sign - --entitlements iphone/droits.plist "$WIDGET"
codesign --force --sign - --entitlements iphone/droits.plist "$APPLI"

if [ "$1" = simulateur ]; then
  echo "OK : $APPLI"
else
  (cd "$SORTIE" && zip -qry abonaute.ipa Payload)
  echo "OK : $SORTIE/abonaute.ipa"
fi
