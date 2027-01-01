# Wenn die Stimme da ist
1. Text mit Regie: `crippen/skript.txt`. Sprecher Vincent Crowe (18X2yBovneA0q06wd8E9), Eleven v3, zwei Aufnahmen, lebendigere nehmen, prüfen, dass keine Regie-Wörter zu hören sind.
2. Stille straffen, als `kurz/crippen/stimme.wav` ablegen. Wortzeiten dieser Datei als `kurz/crippen/stimme_worte.json`: `[["Dieser",0.00,0.31], …]`, 105 Wörter in der Reihenfolge des Textes.
3. `python3 crippen/plan.py` (Schnitte und Untertitel springen auf die echten Zeiten, Schluss bleibt gleich dem Anfang), `python3 crippen/ton.py`, dann neu rechnen: `node kurz.mjs crippen film 0 3`, `1 3`, `2 3`, zusammenfügen mit ton.wav.
4. Ziel 42 bis 45 Sekunden. Jetzige Zeiten sind geschätzt, am Sprechtempo der fertigen Kurzfilme ausgerichtet.

Figuren neu backen: `mensch/figuren_crippen.mjs` (cr1 bis cr6).
