#!/bin/bash
# Hoechstens 2 schwere Rechnungen gleichzeitig, der Reihe nach. Aufruf: schwer.sh <befehl...>
D=/tmp/claude-0/s/046758617639/scratchpad
exec 8>"$D/.schlange"; flock 8
while :; do for i in 1 2; do exec 9>"$D/.platz$i"; if flock -n 9; then exec 8>&-; "$@"; exit $?; fi; done; sleep 1 8>&- 9>&-; done
