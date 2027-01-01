#!/bin/sh
# sh mordakte/projekt/doku/aufbau.sh : richtet den Baukasten auf einem neuen Rechner ein (Konto 1). Danach in /home/user/doku arbeiten.
D=$(dirname "$(readlink -f "$0")"); R=$(readlink -f "$D/../../.."); 
[ -e /home/user/doku ] || ln -s "$D" /home/user/doku
mkdir -p /home/user/lars /home/user/geraeusche; cp --update=none "$R"/mordakte/geraeusche/* /home/user/geraeusche/
for x in mensch js; do [ -e /home/user/lars/$x ] || ln -s "$D/$x" /home/user/lars/$x; done
for x in halle.js welt.js bilder; do [ -e /home/user/lars/$x ] || ln -s "$D/lars/$x" /home/user/lars/$x; done
[ -d "$D/js/node_modules/three" ] || (cd "$D/js" && npm ci --no-audit --no-fund)
# Gerechnetes nie ins Repo: Figuren lassen sich in Minuten neu backen
for z in 'mordakte/projekt/doku/js/node_modules/' 'mordakte/projekt/doku/**/teile/' 'mordakte/projekt/doku/**/vorschau/' 'mordakte/projekt/doku/**/*.wav' 'mordakte/projekt/doku/**/roh/' 'mordakte/projekt/doku/**/*.npz'; do grep -qxF "$z" "$R/.git/info/exclude" || echo "$z" >> "$R/.git/info/exclude"; done
grep -qxF 'mordakte/projekt/doku/mensch/*.glb' "$R/.git/info/exclude" || echo 'mordakte/projekt/doku/mensch/*.glb' >> "$R/.git/info/exclude"
# Die Figuren im Repo sind nur LFS-Verweise, das Herunterladen dauert sehr lange. Lieber backen (4 s je Figur): FILM=<film> node mensch/backen.mjs a1,a2
git -C "$R" ls-files 'mordakte/projekt/doku/mensch/*.glb' | (cd "$R" && xargs git update-index --skip-worktree)
echo "Baukasten bereit"
