#!/bin/bash
# arbeitsplatz.sh FOLGE            richtet arbeit/regie_FOLGE ein (Baukasten + Stand der Folge) und installiert, was fehlt
# arbeitsplatz.sh FOLGE sichern "Nachricht"   eigene Aenderungen -> stand/FOLGE, commit, Abgleich mit der Partnerperson, push; danach ist der Arbeitsplatz wieder aktuell
set -u; K=$1; Z=$(cd "$(dirname "$0")/.." && pwd); A=$Z/arbeit/regie_$K; B=claude/gallant-cray-98u9z0
holen() { mkdir -p $A; cp -r $Z/src $Z/ton $Z/*.md $Z/*.json $A/; cp $Z/stand/$K/*.md $A/ 2>/dev/null; for o in src ton; do find $Z/stand/$K/$o -maxdepth 1 -type f -name "$K*" -exec cp {} $A/$o/ \; 2>/dev/null; done; }
if [ "${2:-}" = sichern ]; then
  cd $A && find src ton -maxdepth 1 -type f \( -name "$K*.js" -o -name "$K.ton.json" -o -name "${K}_ton.py" \) | while read x; do cmp -s "$x" "$Z/stand/$K/$x" || cp "$x" "$Z/stand/$K/$x"; done
  cd $Z && git add stand/$K && { git diff --cached --quiet || git commit -qm "Strichwelt 3D: $K – ${3:-Zwischenstand}

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"; }
  for i in 1 2 3 4; do git pull -q --no-rebase --no-edit origin $B && git push -q origin HEAD:$B && break; sleep $((i*3)); done
  git status --short | grep '^UU' && { echo "KONFLIKT: von Hand loesen"; exit 1; }; holen; echo "gesichert und abgeglichen: $(git log --oneline | head -1)"; exit
fi
holen; cd $A/src; [ -d node_modules/three ] || npm install --no-audit --no-fund --silent
python3 -c "import numpy, PIL, scipy, soundfile" 2>/dev/null || pip install -q numpy pillow scipy soundfile --break-system-packages
command -v ffmpeg >/dev/null || { apt-get update -qq; apt-get install -y -qq ffmpeg; }
[ -f $A/ton/$K.stimme.wav ] || ffmpeg -v error -y -i $A/ton/$K.stimme.m4a $A/ton/$K.stimme.wav </dev/null
echo "bereit: $A"
