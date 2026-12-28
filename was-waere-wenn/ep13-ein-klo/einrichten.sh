#!/bin/bash
# Folge 13: Zeiten nach build/ legen, Ordner anlegen
set -e; cd "$(dirname "$0")/.."; mkdir -p build/ep13-ein-klo uebergabe/ep13; cp ep13-ein-klo/timeline.json build/ep13-ein-klo/
python3 -c "import bpy" 2>/dev/null || echo "bpy fehlt: siehe ENGINE.md, Abschnitt Einrichten"
echo "Folge 13 eingerichtet"
