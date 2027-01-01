#!/bin/bash
# na.sh art name T,T [ort,ziel,brennweite: 7 Zahlen]  -> Auftrag an den Server, wartet auf das Ergebnis
rm -f /dev/shm/n_antwort; echo "$*" > /dev/shm/n_auftrag; for i in $(seq $([ "$1" = test -o "$1" = fein ] && echo 800 || echo 600)); do sleep .5; grep -qE "^OK $2\$|Error" /dev/shm/n_antwort 2>/dev/null && break; done; cat /dev/shm/n_antwort
