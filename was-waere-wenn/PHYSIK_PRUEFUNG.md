# Physik-Prüfung der fertigen Folgen (Auftrag Ali, 27.12.)

Stand 27.12. abends: Folge 2, 3, 4 und ihre Shorts durchgesehen (Code und Bild). Szenen-Code der Korrekturen: `aenderungen/folge2_physik.patch` und `folge3_physik.patch` (gehören auf die Folgen-Branches).

## Verbessert
| Folge | Zeit | Was | Vorher | Jetzt |
|---|---|---|---|---|
| 2 | 0:31 | Fenster fliegen raus | ein Drittel zu langsam | echte Wurfbahn, dazu Fenster, die mit der Druckwelle vorbeifliegen |
| 2 | 0:59 | Wecker fällt | schwebte 0,7 s | echter Fall aus 1,1 m, kleiner Nachhüpfer, Aufprall am selben Ton |
| 3 | 14:31 | Megafon fällt aus dem Fenster | 2,8 m/s² | 9,8 m/s² |
| 3 | 18:14 | Mütze fällt vom Kopf | glitt 0,55 s | fällt in 0,25 s, landet auf demselben Ton |
| 4 | 5:20, 5:53, 6:34 | je EIN Bild leere blaue Karte mit Schrift „(schnee)“ | Platzhalter im Film | weg |

Dazu in allen drei Folgen Szenen mit kurzem Stillstand: sehr ruhige Kamerafahrt (1,4 % je Sekunde).

## Stand der Dateien (27.12., 19:35)
- Folge 3 (2.1.) und Folge 4 (6.1.): im selben geplanten Beitrag getauscht, Datum, Titel, Text und Vorschaubild gleich. Datei dort Byte für Byte gleich mit unserer.
- Entwürfe getauscht: Shorts Keks, Null, Schnarchen, Krokodil, Glocke, Müllauto, dazu Folge 2 Teil 1, Folge 4 Teil 2 und 3. Bleiben Entwürfe.
- Folge 2 (Entwurf, 29.12.): neue Fassung liegt bereit, Tausch erst nach Alis Ja.

## In Ordnung
Wandbild, Mülltonne, Antenne (Folge 4), Gabel, Blumenkasten (Folge 3), Tafel, Tasse und Toast, Hüte, Wasserspritzer (Folge 2). Schatten, Boden und Licht auf allen Bögen gesehen, keine groben Fehler.

## Gelernt
- Aufprallton liegen lassen und den Fall SPÄTER beginnen: Dann bleibt der ganze Ton unverändert.
- `engine/einsetzen.py` tauscht einzelne Bilder im fertigen Film (Ton bleibt, Rest wird kopiert). Danach immer prüfen: Bildzahl, gleichmäßige Zeitangaben, Ton-Prüfsumme. Beim ersten Versuch waren alle Bilder richtig, aber die Zeitangaben kaputt; das sieht man nur mit dieser Prüfung.
- Beim Einsetzen die Farbwerte nicht umwandeln: Der Umweg über RGB machte die Stücke 1,7 Stufen dunkler, das kann flackern. `engine/ruck_vergleich.py` findet solche Sprünge.
- Jeden fertigen Film Bild für Bild auf Platzhalterkarten prüfen: Im Bogen fällt ein einzelnes Bild kaum auf.

## Danach: Folge 12
- Folge 5 bis 10 sind fertig, 11 ist in Vorbereitung (Branch `claude/nifty-bell-q7o6h4`, `was-waere-wenn/`). Vergeben: 5 Temperatur, 6 Haus zieht um, 7 Zeitung, 8 Talent per Händedruck, 9 Schatten, 10 Versprechen an der Schnur, 11 Türklinke. Vor dem Start dort Themen und Neuerungen ansehen.
- Folge 12 braucht ein neues Thema: Thema, Skript, Testbilder. Zeichen zählen und der Zentrale melden, bevor aufgenommen wird (27.12. 14:04 neu gestartet mit 131.000 Zeichen, geteilt mit anderen Kanälen; nichts nachkaufen).
- Stimme Ben: Ali wird dazu schon bei Folge 11 gefragt, nicht noch einmal fragen, bis dahin nichts mit Ben aufnehmen.

- Hinweis aus dem Büro (27.12.): Bei zwei anderen Filmen wurden Wörter verschluckt. Vor dem Zeigen jedes Wort der Aufnahme gegen das Skript prüfen: nichts abgeschnitten, nicht zu schnell, nicht von Geräuschen verdeckt.
