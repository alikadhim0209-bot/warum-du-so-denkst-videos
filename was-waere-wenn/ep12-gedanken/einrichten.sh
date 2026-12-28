#!/bin/bash
# Folge 12: Zeiten, Kulissenbilder und Maehdrescherfahrt nach build/ legen (vorhandene Dateien bleiben)
set -e; cd "$(dirname "$0")/.."
mkdir -p build/ep12-gedanken build/plates build/maisfahrt uebergabe/ep12
cp ep12-gedanken/timeline.json build/ep12-gedanken/; cp -n ep12-gedanken/plates/* build/plates/; cp -n ep12-gedanken/maisfahrt/bahn.json build/maisfahrt/
[ -f build/maisfahrt/f0479.jpg ] || ffmpeg -nostdin -v error -i ep12-gedanken/maisfahrt/fahrt.mp4 -start_number 0 -q:v 2 build/maisfahrt/f%04d.jpg
echo "Bilder der Fahrt: $(ls build/maisfahrt/f*.jpg | wc -l) (soll 480)"
