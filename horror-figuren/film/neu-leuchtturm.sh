#!/bin/bash
# Nach einer Korrektur: loescht im Arbeitsordner genau die Bilder der geaenderten Einstellungen (danach teil-leuchtturm.sh noch einmal starten).  bash film/neu-leuchtturm.sh <Arbeitsordner>
# Liste 2: Bilder mit Stand 386a5a6 oder neuer liegen schon da. (Liste 1 fuer Bilder von 72897d5 steht in der Fassung 386a5a6 dieser Datei.)
for r in 1865-1944 2013-2060 3087-3134 3170-3247 3299-3358 3380-3425 3466-3531 3579-3688 3882-3932 4393-4438 5501-5536 6891-7111 7585-7626 7696-7764 8477-9020 9080-9253 9490-9538 9938-9986 10033-10085 10112-10141 10311-10431 11902-12049 12143-12224 12275-12354 12919-13062 13329-13364 13428-13463 13500-13614; do for ((i=${r%-*}; i<=${r#*-}; i++)); do rm -f "$1/bilder/$(printf %05d $i).jpg"; done; done; echo "uebrig: $(ls "$1/bilder" | wc -l)"
