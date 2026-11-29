# QA-Bericht – Test Animation (Vorschau)

Datei: `(ungespeichert)`

| Status | Anzahl |
|---|---|
| OK | 21 |
| WARNUNG | 1 |
| FEHLER | 0 |

| Prüfung | Status | Detail | Frame | Objekt |
|---|---|---|---|---|
| technik.aufloesung | WARNUNG | Vorschau mit 50 % – Endrender mit 100 % |  |  |
| technik.fps | OK | 30 fps |  |  |
| technik.farbmanagement | OK | Khronos PBR Neutral |  |  |
| technik.bewegungsunschaerfe | OK | aus (Vorschau) |  |  |
| technik.kamera | OK | CAM_Haupt |  |  |
| figuren.kopfgroesse | OK | 0.223 m |  | GEO_ben_Kopf |
| figuren.steckbrief | OK | ben geprüft |  | RIG_ben |
| figuren.kopfgroesse | OK | 0.213 m |  | GEO_kaya_Kopf |
| figuren.steckbrief | OK | kaya geprüft |  | RIG_kaya |
| boden.schweben | OK | größte Luft unter den Füßen 0.0 cm |  | RIG_ben |
| boden.fuesse_rutschen | OK | 0 Frames mit rutschendem Standfuß (max 0.0 mm/Frame) |  | RIG_ben |
| animation.pop | OK | keine Sprünge in Kopf/Hand/Körper-Bahnen |  | RIG_ben |
| boden.schweben | OK | größte Luft unter den Füßen 0.0 cm |  | RIG_kaya |
| boden.fuesse_rutschen | OK | 0 Frames mit rutschendem Standfuß (max 0.0 mm/Frame) |  | RIG_kaya |
| animation.pop | OK | keine Sprünge in Kopf/Hand/Körper-Bahnen |  | RIG_kaya |
| durchdringung | OK | keine Kopf-Durchdringung in Frames [1, 126, 252] |  |  |
| schatten | OK | Lichter mit Schatten vorhanden |  |  |
| kamera.tempo | OK | keine zu schnelle Drehung |  | CAM_Haupt |
| kamera.rollen | OK | Horizont gerade |  | CAM_Haupt |
| lipsync.offen_bei_stimme | OK | 84 % der Sprech-Frames mit offenem Mund |  | RIG_ben |
| lipsync.zu_in_pausen | OK | 100 % der Pausen-Frames mit geschlossenem Mund |  | RIG_ben |
| namen | OK | alle Objekte mit Studio-Präfix |  |  |
