# Bauauftrag für Teil-Chats (V2-Folgen)

Du baust einen Block Kapitel einer Folge, von der Szene bis zum geprüften stummen Video. Deutsch, kurze Meldungen, keine Rückfragen, selbst entscheiden. Mit Workflow oder Agenten arbeiten (ausdrücklich gewünscht).

**Stand:** Skript, Stimmen, `timeline.json`, `cast.js`, Helfer in `shots3d/_*.js`, Kulissen und Fahrten sind fertig und geprüft. Sätze, Zeiten und Aussehen der Figuren sind fest. Jeder Chat macht nur seine Kapitel.

**Zuerst lesen:** SITZUNG.md (einrichten), HUMOR.md, ENGINE.md (Version 2), TEAM.md, `<folge>/plan.md`, `<folge>/REGIE.md` ganz (Einstellungsplan, Hinweise und Fallen, Fahrten-Befehle), `<folge>/cast.js`, `<folge>/shots3d/_*.js`. Muster für fertige V2-Szenen: `ep01-ein-bein/shots3d/`.

## Entwurfsrunde (gilt für die Folgen 8, 9 und 10)
Die Stimmen in `timeline.json` sind **Platzhalter**. Mit den echten Stimmen verschiebt sich jede Zeile um 5 bis 15 Prozent. Diese Runde liefert deshalb fertig inszenierte, geprüfte Kapitel als Entwurf. Fertig gerechnet wird später. Dafür gilt hier abweichend vom Ablauf unten:
- **Kein `--final`.** Alle Fahrten nur als Entwurf. Weiche Hintergründe sind in Ordnung, alles andere muss sitzen.
- Kapitelvideo: `V2=1 node engine/render.js <folge> --ch <kapitel> --crf 28 --audio /ohne-ton.wav --out uebergabe/<epNN>/entwurf/<kapitel>.mp4`, 1920x1080, unter 25 MB. Prüfung wie in Punkt 5: ganz ansehen lassen, 4 Bilder je Sekunde.
- **Alles hängt an Zeile und Wort**, nie an einer Sekunde der Folge oder an einer Bildnummer. Dauern innerhalb eines Shots relativ zu `k.d` oder zum nächsten Wort. Fahrten mit rund 25 Prozent Längenreserve.
- **Dehnprobe je Kapitel, Pflicht:** mit einer Kopie von `timeline.json`, in der alle Zeiten um 12 Prozent länger sind, und einer mit 8 Prozent kürzeren einmal `check` und einen Bogen rechnen. Kein Fehler, nichts läuft aus dem Bild, keine Einstellung unter 0,45 s. Danach die richtige `build/<folge>/timeline.json` zurücklegen. `<folge>/timeline.json` nie ändern.
- Eigene Helfer eines Teils kommen in eine eigene Datei `shots3d/_teil_<a|b|c|d>.js`. `_h.js`, `cast.js` und `engine/` nur anfassen, wenn dort ein echter Fehler steckt. Dann klein halten und melden, denn vier Chats arbeiten gleichzeitig daran.
- Fertige Fahrtenbefehle für später in `uebergabe/<epNN>/final_<teil>.txt` ablegen: genau die Fahrten, die der Teil wirklich benutzt, eine Zeile je Kulisse und Ansicht, mit `--final`.
- Nach der Schlussmeldung den Turn beenden. Die Leitung meldet sich, wenn die echten Stimmen da sind.

## Ablauf
1. Einrichten nach SITZUNG.md, dann `mkdir -p build/<folge> && cp <folge>/timeline.json build/<folge>/`. Immer `V2=1`. Fehlt `bpy` eine Systembibliothek (libtbb), per apt nachinstallieren.
2. Alle Fahrten des eigenen Teils als Entwurf rechnen, Befehle aus REGIE.md, nicht zusammenlegen.
3. Je Kapitel schreibt ein Bau-Agent `<folge>/shots3d/NN_kapitel.js` nach dem Einstellungsplan. `cli.js check` und `sheet` ohne Fehler, Bogen ganz ansehen. Danach prüft ein **anderer** Agent, der das Kapitel nicht gebaut hat.
4. Sitzen die Einstellungen: Fahrten mit `--final`, dann `V2=1 node engine/render.js <folge> --ch <kapitel> --crf 20 --audio /ohne-ton.wav --out uebergabe/<epNN>/<kapitel>.mp4` (1920x1080, 30 fps, stumm, unter 90 MB).
5. Fertiges Video in Bilder zerlegen, 4 je Sekunde, von einem unabhängigen Prüfer GANZ ansehen lassen. Beheben und neu rechnen: Sprünge, zerrissene Arme, schwebende oder falsch große Figuren, Löcher, verdeckte oder abgeschnittene Gesichter, falsche Verdeckung, schwarze oder eingefrorene Stellen, falsche Zahlen, Uhrzeiten oder Kleidung.
6. Jedes Kapitel sofort committen und pushen. Am Schluss die Geräusch-Ereignisse der eigenen Kapitel mit `V2=1 node engine/cli.js events <folge>` erzeugen und als `uebergabe/<epNN>/events_<teil>.json` ablegen.

## Lehren aus Folge 5
- Gesenkter Kopf (`pitch` 1) schiebt den Mund an den Kinnrand und unter Kragen oder Arme. Lieber etwa .5, den Blick über `look` führen.
- Lidschläge direkt an Schnitten flackern: in kurzen Nahaufnahmen `noblink: true`.
- Schatten direkt an die Sohlen, Sitzende wirklich auf der Kante. Sonst schweben sie.
- Atemwolken vom Mund weg, nicht über das eigene Gesicht.
- Arme von Hand setzen, wenn eine Geste im Halbprofil wie ein Stummel aussieht. Kein Armwechsel von einem Bild zum nächsten, mindestens 3 bis 4 Bilder Übergang.
- Requisiten klein und im Film ansehen: Liest man sie sofort als das, was sie sind?
- Kapitel einzeln rechnen: `render.js --ch` zeigt ab jetzt schon im ersten Bild das eigene Kapitel. Früher blitzte dort ein Bild des vorigen Kapitels oder der Platzhalter „(kapitelname)“ auf; `engine/zusammen.py` repariert das auch bei älteren Videos.
- Übergänge, die das vorige Bild brauchen (`dissolve`, `whip`, `up`), nur dann in die erste Einstellung eines Kapitels, wenn das vorige Kapitel im selben Chat fertig ist. Sonst harter Schnitt, `fade` oder `iris`.
- Eine Einstellung ohne jede Bewegung wirkt wie ein Standbild: ab etwa 0,8 s immer eine kleine Kamera- oder Handbewegung.
- `git log --stat` lädt im flachen Klon die ganze Geschichte nach und hängt: nicht benutzen.
- „Kulisse fehlt: …“ bei `info` oder `check` ist harmlos, wenn es Kapitel ohne Datei betrifft.

## Rechner
4 Kerne, etwa 15 GB. Höchstens zwei schwere Rechnungen gleichzeitig, immer über `flock /tmp/ww-schwer1` oder `flock /tmp/ww-schwer2`. Befehle unter 2 Minuten oder im Hintergrund. Nicht in Schleifen warten.

## Qualität
Einstellungen im Median etwa 1,8 s (0,8 bis 4 s), höchstens ein Viertel frontal, echte Kamerafahrten, trockenes ruhiges Spiel, nach jeder Pointe 0,5 bis 1 s stehen lassen. Gefühl leise und ohne Kitsch. Größen und Blickwinkel wechseln, damit es nie langweilig aussieht. Vom Vorbildkanal nur Machart, nie Figuren, Sätze, Gags oder Logo.

## Grenzen
Push nur auf den eigenen Teil-Branch. Kein Pull Request, nichts veröffentlichen oder hochladen, kein ElevenLabs, keine anderen kostenpflichtigen Dienste. Andere Folgen nicht anfassen. An `cast.js`, `_*.js` und `engine/` nur klein und rein ergänzend ändern und in der Meldung nennen. Eigene neue Fahrten und Kulissen mit Vorsatz aus Folge und Teil (`e6b_`). Das Repository ist öffentlich: keine privaten Angaben, keine Schlüssel.

## Melden
Mit send_message an die Leitung: einmal kurz, sobald das erste Kapitel als geprüftes Video gepusht ist (mit allem, was hakte), und am Ende einmal: Kapitel, Bildzahlen, was geprüft wurde, was offen ist. Ehrlich melden, auch wenn etwas nicht klappt.
