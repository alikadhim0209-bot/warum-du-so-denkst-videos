# Aufgabe eines Render-Chats
1. `strichwelt-3d/folgen/werkzeug/render_folge.sh FOLGE vorschau` (bzw. `fertig`) im Hintergrund starten, Ausgabe in eine Datei. Dauer etwa 10 bis 40 Minuten. Fortschritt steht in `strichwelt-3d/folgen/arbeit/FOLGE_ART/stand.txt`. Auf das Ende warten lassen, nicht staendig nachsehen.
2. Endet es nicht mit FERTIG: Protokoll lesen, Umgebungsfehler (fehlendes Paket o. ae.) beheben und dasselbe Skript nochmals starten; es setzt fort. Szenen-Quellen NICHT aendern.
3. Aus dem Film mit ffmpeg einen Bogen ziehen (alle 2 s ein Bild, 9 Spalten, je 240 px breit) und ansehen: Schwarze, leere oder kaputte Bilder notieren.
4. Nur `strichwelt-3d/folgen/filme/` committen und auf den Zweig `claude/gallant-cray-98u9z0` pushen. Bei Ablehnung `git pull --no-rebase --no-edit origin claude/gallant-cray-98u9z0` und erneut pushen, nie erzwingen.
5. Per send_message an die Auftrags-Session melden: Ausgabe von render_folge.sh, Pruefergebnis, Auffaelligkeiten mit Sekunde.
