#!/bin/sh
# Kleine Probe: sh oetzi/ansehen.sh aus.jpg '[["joch",1,8,"rast",{}],…]' spalten breite (ein Lauf gleichzeitig)
cd /home/user/doku && timeout 280 node probe.mjs oetzi "$1" "$2" "${3:-2}" "${4:-700}"
