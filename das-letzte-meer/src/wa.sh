#!/bin/bash
# na.sh art name T,T [ort,ziel,brennweite: 7 Zahlen]  -> Auftrag an den Server, wartet auf das Ergebnis
rm -f /dev/shm/w_antwort; echo "$*" > /dev/shm/w_auftrag; for i in $(seq 190); do sleep .5; grep -qE "^OK $2\$|Error" /dev/shm/w_antwort 2>/dev/null && break; done; cat /dev/shm/w_antwort
