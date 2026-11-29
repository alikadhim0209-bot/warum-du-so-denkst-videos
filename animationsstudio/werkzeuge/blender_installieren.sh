#!/usr/bin/env bash
# Installiert Blender 5.2 LTS (offizielles Paket von blender.org) nach /opt/blender – fuer Linux-Rechner und Cloud-Sitzungen.
# Auf dem eigenen PC (Windows/macOS) stattdessen den normalen Installer von https://www.blender.org/download/lts/ benutzen.
#
#   bash werkzeuge/blender_installieren.sh            # installiert 5.2.5
#   BLENDER_VERSION=5.2.6 bash werkzeuge/blender_installieren.sh
set -euo pipefail
V="${BLENDER_VERSION:-5.2.5}"
KURZ="${V%.*}"
ZIEL="/opt/blender-${V}-linux-x64"
if [ ! -x "${ZIEL}/blender" ]; then
  TMP="$(mktemp -d)"
  echo "Lade Blender ${V} ..."
  curl -fsSL --retry 3 -o "${TMP}/blender.tar.xz" "https://download.blender.org/release/Blender${KURZ}/blender-${V}-linux-x64.tar.xz"
  curl -fsSL --retry 3 "https://download.blender.org/release/Blender${KURZ}/blender-${V}.sha256" | grep "linux-x64.tar.xz" | awk '{print $1"  '"${TMP}"'/blender.tar.xz"}' | sha256sum -c -
  tar -xJf "${TMP}/blender.tar.xz" -C /opt
fi
ln -sfn "${ZIEL}" /opt/blender
# Ohne Grafikkarte braucht EEVEE eine Software-Grafikbibliothek (Mesa). Auf Rechnern mit Grafikkarte ist das unnoetig.
if command -v apt-get >/dev/null 2>&1 && ! ldconfig -p | grep -q "libEGL.so.1"; then
  DEBIAN_FRONTEND=noninteractive apt-get install -y -qq libegl1 libegl-mesa0 libgles2 libopengl0 libgl1-mesa-dri libglx-mesa0 >/dev/null
fi
/opt/blender/blender --version | head -1
echo "Fertig. Test:  /opt/blender/blender -b --factory-startup -P skripte/00_umgebung_pruefen.py"
