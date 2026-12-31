#!/bin/bash
# Uebersicht: bash hallenbad-uebersicht.sh <build> <ordner> <bilder je sekunde> [einstellungen]  ->  <ordner>/*.jpg (nur fehlende werden gerechnet)
cd "$(dirname "$0")"; export NODE_PATH=${NODE_PATH:-$(npm root -g)}; node hallenbad-film.js "$1" "$2" "$3" "${4:-}"
