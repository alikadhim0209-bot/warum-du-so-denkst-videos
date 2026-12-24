#!/bin/bash
# Hoechstens 2 schwere Rechnungen gleichzeitig. Aufruf: schwer.sh <befehl...>
D=/tmp/claude-0/s/046758617639/scratchpad
while :; do for i in 1 2; do exec 9>"$D/.platz$i"; if flock -n 9; then "$@"; exit $?; fi; done; sleep 2; done
