# QA-Bericht – Test Gehen

Datei: `(ungespeichert)`

| Status | Anzahl |
|---|---|
| OK | 13 |
| WARNUNG | 1 |
| FEHLER | 1 |

| Prüfung | Status | Detail | Frame | Objekt |
|---|---|---|---|---|
| technik.aufloesung | FEHLER | 1080x1920 @ 50% |  |  |
| technik.fps | OK | 30 fps |  |  |
| technik.farbmanagement | OK | Khronos PBR Neutral |  |  |
| technik.bewegungsunschaerfe | WARNUNG | aus (Reißschwenks wirken dann ruckelig) |  |  |
| technik.kamera | OK | CAM_Haupt |  |  |
| figuren.kopfgroesse | OK | 0.223 m |  | GEO_ben_Kopf |
| figuren.steckbrief | OK | ben geprüft |  | RIG_ben |
| boden.schweben | OK | größte Luft unter den Füßen 0.0 cm |  | RIG_ben |
| boden.fuesse_rutschen | OK | 0 Frames mit rutschendem Standfuß (max 0.0 mm/Frame) |  | RIG_ben |
| animation.pop | OK | keine Sprünge in Kopf/Hand/Körper-Bahnen |  | RIG_ben |
| durchdringung | OK | keine Kopf-Durchdringung in Frames [1, 30, 60] |  |  |
| schatten | OK | Lichter mit Schatten vorhanden |  |  |
| kamera.tempo | OK | keine zu schnelle Drehung |  | CAM_Haupt |
| kamera.rollen | OK | Horizont gerade |  | CAM_Haupt |
| namen | OK | alle Objekte mit Studio-Präfix |  |  |
