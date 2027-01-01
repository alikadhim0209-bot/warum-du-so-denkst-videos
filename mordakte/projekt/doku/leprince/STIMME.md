# Wenn die Stimme da ist
1. Text mit Regie: `leprince/skript.txt`. Sprecher Vincent Crowe (18X2yBovneA0q06wd8E9), Eleven v3, zwei Aufnahmen, lebendigere nehmen, prüfen, dass keine Regie-Wörter zu hören sind und „Le Prince“, „Dijon“, „Lumière“ französisch klingen.
2. Stille straffen, als `kurz/leprince/stimme.wav` ablegen. Wortzeiten dieser Datei als `kurz/leprince/stimme_worte.json`: `[["Der",0.00,0.12], …]`, 102 Wörter in der Reihenfolge des Textes.
3. `python3 leprince/plan.py` (Schnitte, Untertitel und der Dampf auf „JE“ springen auf die echten Zeiten), `python3 leprince/ton.py`, dann `P=3 sh kurz_bau.sh leprince`.
4. Ziel 40 bis 45 Sekunden. Jetzige Zeiten sind geschätzt.

Figuren neu backen: `FILM=leprince node mensch/backen.mjs lp1,lp2,lp3,lp4,lp5`.
