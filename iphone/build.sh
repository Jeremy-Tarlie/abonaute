#!/bin/sh
# Construit dist/iphone/abonaute.ipa. Il faut un Mac avec Xcode.
# L'ipa n'est pas signé : AltStore ou Sideloadly le signe avec ton compte Apple en l'installant.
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

xcrun -sdk $SDK swiftc -swift-version 5 -parse-as-library -O -module-name AbonauteAppli -target "$CIBLE" -o "$APPLI/Abonaute" iphone/Application.swift
cp -R interface "$APPLI/interface"
cp iphone/pont.js "$APPLI/"
icone() { sips -z "$1" "$1" iphone/icone.png --out "$APPLI/$2.png" > /dev/null; }
icone 120 icone@2x
icone 180 icone@3x
icone 152 icone-ipad@2x~ipad

# VERSION_CODE et VERSION_NAME (facultatifs) remplacent la version d'Info.plist
cp iphone/Info.plist "$APPLI/"
# Seul texte que iOS lit lui-même : la raison de Face ID
mkdir -p "$APPLI/en.lproj" && echo '"NSFaceIDUsageDescription" = "To open Abonaute when you have locked it.";' > "$APPLI/en.lproj/InfoPlist.strings"
regler() { /usr/libexec/PlistBuddy -c "$1" "$APPLI/Info.plist"; }
regler "Add :CFBundleSupportedPlatforms array"
regler "Add :CFBundleSupportedPlatforms:0 string $PLATEFORME"
[ -z "$VERSION_NAME" ] || regler "Set :CFBundleShortVersionString $VERSION_NAME"
[ -z "$VERSION_CODE" ] || regler "Set :CFBundleVersion $VERSION_CODE"
plutil -lint "$APPLI/Info.plist"

if [ "$1" = simulateur ]; then
  codesign --force --sign - "$APPLI"
  echo "OK : $APPLI"
else
  (cd "$SORTIE" && zip -qry abonaute.ipa Payload)
  echo "OK : $SORTIE/abonaute.ipa"
fi
