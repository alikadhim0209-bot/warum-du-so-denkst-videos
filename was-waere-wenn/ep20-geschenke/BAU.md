# Folge 20: Bauregeln für alle Helfer

Lesen, in dieser Reihenfolge: `ep20-geschenke/plan.md` · `ep20-geschenke/REGIE.md` ganz · `ENGINE.md` ab „Version 2“ bis Ende · `TEAM.md` ab „Ab Folge 11“ · Checkliste in `BAUAUFTRAG_16.md` · Machart in `BAUAUFTRAG_17.md` · „Aus Folge 17 gelernt“ in `BAUAUFTRAG_REIHE.md` · Köpfe von `ep20-geschenke/cast.js`, `ep20-geschenke/shots3d/_h.js`, `sets/e20_*.py`.

## Grenzen
- Kein git (nichts committen, holen, pushen). Kein ElevenLabs, vidIQ, Metricool, nichts hochladen. Keine eigenen Unteragenten.
- Nur die eigenen Dateien ändern. `engine/` und andere Folgen nie. Fehlt etwas in `_h.js`, `cast.js` oder einer gemeinsamen Kulisse: klein und rein ergänzend dazuschreiben, nichts Vorhandenes umbenennen oder umbauen, am Ende melden.
- Neue Kamerafahrten in `sets/fahrten/<set>.py` in einem **eigenen Block unten**, Namen mit Kapitelnummer (`k08_loch_s`). Vor dem Schreiben die Datei neu lesen: Andere schreiben auch darin.

## Befehle (Ordner was-waere-wenn)
```
FAHRT_MASS=.5 flock /tmp/ww-schwer1 python3 sets/e20_flur.py --view t --fahrt k03_nah_t          # Entwurf einer Fahrt; schwer1 oder schwer2, nie ohne flock
flock /tmp/ww-schwer2 env E7_PROBE=<scratch> E7_PROBE_MASS=.35 python3 sets/... --view t --fahrt …  # nur Ausschnitt prüfen, 5 s je Bild
V2=1 LEBEN=1 BILDRATE=30 node engine/cli.js check ep20-geschenke <kapitel>
V2=1 LEBEN=1 BILDRATE=30 node engine/cli.js sheet ep20-geschenke <kapitel> --shots 1-4 --n 2 --w 640 --out <scratch>/x.jpg     # dann mit Read ansehen
V2=1 LEBEN=1 BILDRATE=30 node engine/cli.js still ep20-geschenke '<kapitel>#3@1.2' --out <scratch>/y.png
```
Mehrere Fahrten eines Zustands in **einem** Aufruf: `--fahrt a_t,b_t`. Kein Befehl über 170 s im Vordergrund. Eigener Scratch-Ordner je Kapitel, damit sich nichts überschreibt.

## So wird gebaut
- Eine Datei je Kapitel: `ep20-geschenke/shots3d/NN_kapitel.js`, Kapitelname wie im Skript. Alles an Zeile oder Wort hängen (`S([3, 'Wort'], …)`, `k.w('Wort')`), nie an feste Sekunden der Tonspur: Die Stimmen sind Platzhalter, echte sind bis 12 Prozent länger oder 8 Prozent kürzer.
- Über jeder Einstellung eine Kommentarzeile: Größe · Fahrt · Körper · Hände · Gesicht und Blick · neu nach 3 s · Geräusch · Technik.
- Jede Einstellung hat genau eine klare Kamerafahrt, Größe wechselt jedes Mal. Keine Einstellung über 4 s ohne neue Handlung, kein Bild ohne Figur länger als 1,2 s (Ausnahme: der Zettel bildfüllend).
- **Grundhaltung aller Figuren: offene Augen.** Figuren nur mit `H.A` setzen, das öffnet die Lider von selbst (Ausnahme `lider: 1`, wenn jemand wirklich müde ist). Halbe Lider wirken gelangweilt.
- Augen offen (`wach20`, `gefasst20`, `traurig20`), nie `sad`, `neutral` oder `deadpan` in ernsten Szenen. Wer sitzt, sitzt erkennbar: `...H.sitzt(wer)`.
- Leeres steigt gleichmäßig, Schweres fällt mit `fall` und echter Dauer. Alles Schräge: rechts tief. Hängendes zeigt senkrecht nach unten.
- Zahlen durchzählen: 300 Geschenke, 12 + 1 Toaster, 14 Kinder, Stränge 3, 2, 1, 27 Buchstaben und eine Eins. Vor Kapitel 08 ist nie Schrift auf dem Zettel zu lesen.
- Unteres Sechstel frei von Wichtigem (Untertitel). Wasserzeichen nie gespiegelt. Klänge mit den Namen aus `audio/elevenlabs/klang11/klang.json`; Fehlendes mit dem Namen aus der Liste in `plan.md` setzen.
- **Jede Einstellung einmal groß ansehen** (`still`), dort, wo eine Hand etwas berührt, mehrere Bilder nacheinander. Grobes sofort beheben.

## Abgabe
Bogen je Kapitel mit zwei Bildern je Einstellung: `uebergabe/ep20/bogen/NN_kapitel.jpg`, unter 390 KB. Meldung höchstens 15 Zeilen: was fertig ist, was wirklich angesehen wurde, was offen oder unschön ist, welche gemeinsamen Dateien ergänzt wurden. Ehrlich.

## Gelernt in Kapitel 08 (Muster: `shots3d/08_papier.js`, vor dem Bauen ganz lesen)
- Schiefe Räume (`_s`, `_h`): Orte im Hausmaß durch `kippe(x, y, z)` schicken, Figuren stehen trotzdem senkrecht.
- Eine Figur, die nach etwas greift: so hinstellen, dass die Arme **neben** dem Gesicht vorbeigehen (0,7 bis 1,2 m Abstand, Profil). Sonst liegt der Arm auf den Augen.
- Zeigen im Profil: eigene Arme `{ L: [.75, -.8, 'point', 0, 'back'] }` statt `pointup`.
- Liegen auf dem Bauch: `dreh: 78, rot: 99` und den Fußpunkt so schieben, dass der Kopf richtig liegt.
- Zwei Figuren in einer Einstellung brauchen Abstand der Köpfe: im Standbild prüfen, dann `welt` schieben.
- `noblink` für den Moment nach einem wichtigen Satz.
- Bogen: `ep20-geschenke/bogen.sh <kapitel> <NN_kapitel> <Zahl der Einstellungen>`.
- Der stärkste Satz einer Szene bekommt ein eigenes nahes Bild: erst wer spricht, dann wer es begreift, 2 s ruhig (Kamera fast still, `noblink`).
- Zeigt jemand auf Schrift: Finger **unter** der Zeile, zum Schluss Hand weg und mindestens 1 s freie Sicht.
- Ein Witz über „zu kurz, zu klein, zu weit“ braucht im Bild eine klare Lücke.
- Wer im Profil zeigt oder greift, dreht den Körper rund 40 Grad zur Kamera.

## Freisteller (nicht im Repository, zu groß)
`ep20-geschenke/platten/` hält freigestellte Blender-Bilder für 01, 06, 07 und 10. Eingecheckt ist nur `tisch.png`. Fehlen sie, `SPRITE=1` vor den Fahrtaufruf setzen: `k06_voll_g`, `k07_*_h`, `k07_*_l`, `k10_ballons_t`, `k10_setzt_e`; die Dinge (Räder, Stuhl, Torte, Topf, Baum) kommen aus `sets/e20_dinge.py`.
