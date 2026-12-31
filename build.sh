#!/bin/sh
# Gera o APK. A chave de assinatura (key.jks) NÃO vai para o repositório: passe o caminho em KEY e a senha em KEYPASS.
set -e
cd "$(dirname "$0")"
J=/usr/lib/android-sdk/platforms/android-23/android.jar
T=$(mktemp -d)
cp -r app "$T/assets"; cp version.txt "$T/assets/"
mkdir "$T/classes"
# APK da diretoria: CODIGO_CLUBE=... entra sozinho na base. O código fica só no APK, nunca no repositório.
mkdir -p "$T/gen"
printf 'package br.falcaoazul.campori;\nfinal class Chave { static final String CODIGO = "%s"; }\n' "$CODIGO_CLUBE" > "$T/gen/Chave.java"
javac -nowarn -source 8 -target 8 -bootclasspath $J -d "$T/classes" android/src/br/falcaoazul/campori/*.java "$T/gen/Chave.java"
dalvik-exchange --dex --min-sdk-version=24 --output="$T/classes.dex" "$T/classes"
aapt package -f -M android/AndroidManifest.xml -S android/res -A "$T/assets" -I $J --min-sdk-version 24 --target-sdk-version 34 -0 arsc -F "$T/u.apk"
(cd "$T" && aapt add u.apk classes.dex >/dev/null)
zipalign -f -p 4 "$T/u.apk" "$T/a.apk"
apksigner sign --ks "$KEY" --ks-pass env:KEYPASS --out "$1" "$T/a.apk"
apksigner verify "$1"
rm -rf "$T"
