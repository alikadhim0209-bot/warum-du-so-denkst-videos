#!/bin/bash
# Nach einer Korrektur: loescht im Arbeitsordner genau die Bilder der geaenderten Einstellungen (danach teil-leuchtturm.sh noch einmal starten).  bash film/neu-leuchtturm.sh <Arbeitsordner>
for r in 416-485 1145-1822 1865-2012 2265-2383 3011-3086 3380-3531 3985-4261 5317-5418 6489-6890 7197-7764 8124-8959 9490-9598 9938-10141 10943-11004 11388-12103 12143-12354 12560-12687 13245-13292; do for ((i=${r%-*}; i<=${r#*-}; i++)); do rm -f "$1/bilder/$(printf %05d $i).jpg"; done; done; echo "uebrig: $(ls "$1/bilder" | wc -l)"
