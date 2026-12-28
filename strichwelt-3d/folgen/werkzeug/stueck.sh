#!/bin/bash
# stueck.sh FOLGE ORDNER [quer] -- ZEITEN-oder-BEREICHE   Testbilder oder einzelne Bereiche einer Folge aus stand/ neu rechnen (4 Browser), z. B.
#   stueck.sh fleck test -- 14.5,16.2        zwei Testbilder        stueck.sh fleck arbeit/fleck.de_fertig/bilder -- 400:580 750:870   Bilder 400 bis 579 und 750 bis 869
set -e; Z=$(cd "$(dirname "$0")/.." && pwd); K=$1; AUS=$(mkdir -p $2; realpath $2); shift 2; Q="lang=de"; W=1080; [ $1 = quer ] && { Q="$Q&quer=1"; W=1920; shift; }; shift
D=$(mktemp -d $Z/arbeit/stueckXXXX); trap "rm -rf $D" EXIT; cp -r $Z/src/. $D/; cp $Z/stand/$K/src/$K* $D/; [ -d $D/node_modules/three ] || (cd $D && npm install --no-audit --no-fund --silent); cd $D; export Q W
if [[ $1 == *:* ]]; then L=(); for b in "$@"; do a=${b%:*}; e=${b#*:}; s=$(( (e-a+3)/4 )); [ $s -lt 25 ] && s=25; for ((i=a;i<e;i+=s)); do L+=("$i $((i+s<e?i+s:e))"); done; done; printf '%s\n' "${L[@]}" | xargs -P4 -L1 node render.js $K $AUS
else TIMES=$1 node render.js $K $AUS; fi
