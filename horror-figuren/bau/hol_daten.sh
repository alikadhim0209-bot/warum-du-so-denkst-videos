#!/bin/bash
# Holt den freien MakeHuman-Grundkoerper + Kleidung (CC0). Aufruf: bash hol_daten.sh <ordner>; danach: export MH_DATA=<ordner>
set -e; Z=${1:-/tmp/mhdata}; mkdir -p "$Z/packs"; cd "$Z"
[ -d mpfb ] || { curl -fL -o mpfb.zip "https://extensions.blender.org/download/sha256:c075b3e9b94b8e5556a5f03f4653602d02ea306de08126e8f55ed6dee28a2dad/add-on-mpfb-v2.0.18.zip"; mkdir -p mpfb; unzip -qo mpfb.zip -d mpfb; }
for n in makehuman_system_assets shirts01 skirts01 shoes01 hats01 pants01 suits01 glasses01; do [ -d "packs/$n" ] || { curl -fL -o "$n.zip" "https://files.makehumancommunity.org/asset_packs/$n/${n}_cc0.zip"; mkdir -p "packs/$n"; unzip -qo "$n.zip" -d "packs/$n"; rm "$n.zip"; }; done
