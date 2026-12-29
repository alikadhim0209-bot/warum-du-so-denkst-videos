#!/bin/sh
# sichern.sh: sichert neue und geänderte Projektdateien der Vorrats-Filme (unter 3 MB) ins Repo
cd /home/user/warum-du-so-denkst-videos || exit 1; Z=mordakte/projekt/doku
for d in maryceleste dahlie borden flight19 isdal oetzi rebneu; do (cd /home/user/doku; find $d -type f -size -3M ! -name '*.wav' ! -name '*.npz' ! -path '*/roh/*' ! -path '*/teile/*'); done | while read f; do
 o=$(git rev-parse -q --verify "HEAD:$Z/$f" 2>/dev/null); [ "$o" = "$(git hash-object "/home/user/doku/$f")" ] && continue
 mkdir -p "$Z/$(dirname "$f")"; cp "/home/user/doku/$f" "$Z/$f"; git add --sparse "$Z/$f"; done
for r in sichern.sh karte_isdal.py karte_oetzi.py pruef_alle.mjs pruef_diff.mjs figur.js bau.js; do cp /home/user/doku/$r $Z/; git add --sparse $Z/$r; done; git diff --cached --quiet && { echo nichts neu; exit; }
git commit -qm "Vorrats-Filme: Zwischenstand sichern

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01DQ8sE7CPHun3FDGniDxe5a"; timeout 280 git push origin ccr-327ac3c4-txirh5 2>&1 | tail -1; git show --stat --oneline HEAD | tail -1; git status --short | wc -l; find .git/lfs/objects -type f -size +1M -delete 2>/dev/null
