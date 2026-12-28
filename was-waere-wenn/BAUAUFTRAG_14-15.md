# Bauauftrag Folgen 14 und 15 (Teile B, C, D, E)

Du baust einen Block Kapitel von der Szene bis zum geprüften stummen Video. Deutsch, kurze Meldungen, keine Rückfragen an den Kanalbetreiber, selbst entscheiden, Fragen zuerst an die Leitung. Agenten und Workflows sind ausdrücklich erlaubt.
Folge 14 = `ep14-pausenbrot` (Teile B, C) · Folge 15 = `ep15-montag` (Teile D, E). Unten steht `<ep>` für den Ordner, `<NN>` für die Nummer.

**Fest sind:** Skript, Stimmen, `timeline.json` (mit Lautzeiten für den Mund), Regel, Größen, Wasserstände, Kostüme.
**Zuerst baut B (14) und D (15) die Basis** (`cast.js`, `shots3d/_h.js`, Hauptkulisse), pusht sie früh und schreibt C bzw. E direkt. Danach sind Figuren und Helfer für beide Teile fest.

**Lesen, in dieser Reihenfolge:** `SITZUNG.md` · `TEAM.md` ganz · `HUMOR.md` · `ENGINE.md` ab „Version 2“ bis Ende · `<ep>/script.txt`, `<ep>/plan.md`, `<ep>/REGIE.md` ganz · als Muster `ep11-tuerklinke/cast.js` und `ep11-tuerklinke/shots3d/` (Kopf von `_h.js`, dazu zwei Kapitel) · `sets/E11.md`. **Jeder Unteragent bekommt** in `TEAM.md` die Abschnitte ab „Ab Folge 11“ bis zum Ende als Pflichtlektüre, dazu die Checkliste unten.

## Ablauf
1. Einrichten, `mkdir -p build/<ep> && cp <ep>/timeline.json build/<ep>/`. Immer `V2=1`. Fehlt bpy eine Systembibliothek (libtbb), per apt nachinstallieren.
2. **Erstes Kapitel ganz fertig als Entwurf**, dann die anderen parallel. Je Kapitel ein Bau-Agent: erst die Kommentarzeilen (Körper, Hände, Gesicht und Blick, was nach 3 s neu ist, Geräusche, 3D-Technik), dann der Code.
3. Vorhandene Kulissen umbauen statt neu bauen. Fahrten als Entwurf, nur die gebrauchten.
4. `check` und `sheet`. Jede Stelle, an der eine Hand etwas berührt oder jemand schiebt, sitzt, klettert, einzeln groß ansehen (`still`), bei Bewegungen 6 bis 8 Bilder nacheinander.
5. Ein **anderer** Agent prüft das Kapitel gegen REGIE, plan.md und die Checkliste, als Bogen mit 2 Bildern je Sekunde.
6. Endfahrten `--final`, dann `V2=1 node engine/render.js <ep> --ch <kapitel> --crf 20 --audio /ohne-ton.wav --out uebergabe/ep<NN>/<NN_kapitel>.mp4` (1920×1080, **60 Bilder/s**, stumm, unter 90 MB). Rund 47 s Rechenzeit je Filmsekunde und 43 MB Zwischenbilder: ein Kapitel nach dem anderen, Zwischenbilder danach löschen.
7. Fertiges Video in 4 Bilder je Sekunde zerlegen und ganz ansehen lassen, dazu `python3 engine/standbild.py <ep> <video>`. Fehler mit `engine/flicken.py` nur an der Stelle neu rechnen.
8. Jedes Kapitel sofort committen und pushen. Am Ende `V2=1 node engine/cli.js events <ep>` → `uebergabe/ep<NN>/events_<teil>.json` und `node engine/fokus.js` → `uebergabe/ep<NN>/fokus_<teil>.json`.

## Checkliste je Kapitel (alles muss Ja sein)
- Zahl im Bild = gesprochene Zahl. Schrift entsteht nur unter dem Stift. Uhren zeigen die gesagte Zeit.
- Kleidung, Gegenstand, Hand, Größe, Wasserstand, Wetter vor und nach jedem Schnitt gleich.
- Unteres Sechstel frei von Wichtigem (dort liegen Untertitel). Köpfe, Hände, Schrift nicht angeschnitten, außer der Plan sagt es.
- Spätestens alle 3 s etwas Neues. Kein Standbild, kein schwarzes Bild, auch nicht am Schluss.
- Bild 1 der Folge: Gesicht mitten in der Handlung.
- Fünf Finger, fester Griff, Füße auf dem Boden, nichts geht durch etwas durch, Gewicht und Fallzeit stimmen.
- Mund nur bei dem, der spricht. Gefühl in Gesicht **und** Körper.
- Die Welt sieht nicht nach Plastik aus: unebener Boden, Stoffe, Teilchen, Kontaktschatten.
- Der Witz funktioniert ohne Ton. Nach der Pointe 0,5 bis 0,8 s stehen lassen.

## Auch langweilige Themen fühlen sich neu an (Regel 14)
Das Thema muss nicht aufregend sein, es muss sich **neu** anfühlen. Nie mit dem Thema anfangen, sondern mit dem Teil, den keiner kennt.
1. **Neues zeigen:** Der erste Satz und das erste Bild sagen etwas, das man noch nie gesehen hat.
2. **Gegenteil:** Was alle glauben, dann was stimmt. Beides sieht man im Bild, nicht nur als Text.
3. **Uhr:** Etwas läuft ab oder wird schlimmer: eine Zeit, eine Zahl, eine Folge, die näher kommt.
4. **Beweis:** Am Ende etwas Genaues, mit dem man es sich merkt, hier ein Fund in der Geschichte, der alles erklärt.
Jeder Schritt bringt ein neues Bild. Grenzen: Der Anfang verspricht nur, was das Video zeigt; nichts Falsches als Tatsache; nicht jedes Mal derselbe Satzbau. **Vor dem Bauen** die vier Sätze lesen (stehen oben in `plan.md`) und prüfen, dass jedes Kapitel mindestens einen davon im Bild trägt.

## Neu am 28.12. (gilt für alles, was noch nicht fertig gerechnet ist)
**Häufige Fehler, gleich im Baustein beheben, nicht nur im einen Kapitel:**
- Hand geht durch Gesicht, Körper oder Gegenstand; Daumen schaut hinter Stange oder Rad als Extrafinger heraus -> Griffpunkt festlegen, jeden Griff in 8 Bildern ansehen (14: Haltestange, Brot; 15: Rad, Telefon, Bohrer).
- Hand schwebt nach dem Ablegen, Füße rutschen, Figur ohne Schatten.
- Gegenstand oder Handlung ist schon vor dem Wort da -> erst ab dem Wort zeigen.
- Gezeigte Menge passt nicht zur gesprochenen (14: Brote, Tonnen, Uhrzeiten; 15: Zentimeter bis Rot, Zahl der Löcher und Strahlen).
- Kleidung, Gegenstand, Licht oder Hand wechselt am Schnitt -> Anschlussliste je Szene, je 3 Bilder vor und nach dem Schnitt ansehen.
- Tür, Fenster oder Klappe geht von selbst auf -> jede braucht eine Hand am Griff.
- Tränen und Wasser laufen mit der Schwerkraft und hören auf, sie kleben nicht.
- Kleiner heller Gegenstand wirkt wie ein weißer Klotz -> formen, groß ansehen.

**Prüfer sparsam:** je Kapitel nur eine Runde mit einem Unteragenten (`model: "sonnet"`), höchstens 10 Bilder, höchstens 6 Fehler: `Sekunde | grob oder klein | was falsch ist | wie man es behebt`. Grobes beheben, danach nur die geänderten Stellen ansehen. Kein zweiter ganzer Durchlauf.

**Licht und Wetter, wo es zur Szene passt:** Häuser mit Rahmen, Simsen, Rohren, Dachkanten · Fenster und Schilder leuchten, nicht alle, warm und kalt gemischt (14: Morgen vor Sonnenaufgang; 15: Regenabend) · Nebel, in dem man Lichtkegel von Laternen und Scheinwerfern sieht (Bus, Müllauto) · Regen als Streifen an der Kamera vorbei, Ringe in Pfützen, Licht spiegelt sich. Nur einbauen, wenn die Kulisse noch nicht fertig gerechnet ist.

**Figuren:** Nebenfiguren sympathisch und verschieden (Alter, Gesichtsform, Haare, Kleidung). Wache Augen mit Lichtpunkt. Fertige Figuren bleiben, wie sie sind.

**Nach dem letzten Kapitel** schickt jeder Teil mir höchstens 3 Zeilen: `Gelernt: Fehler -> so von Anfang an`.

## Regeln
- Höchstens zwei schwere Rechnungen zugleich, immer mit `flock /tmp/ww-schwer1` oder `/tmp/ww-schwer2`. Lange Befehle im Hintergrund, nicht in Schleifen warten.
- Push nur auf den eigenen Branch. Andere Kapitel und Folgen und `engine/` nicht ändern. Steckt dort ein echter Fehler: klein, rein ergänzend, und melden.
- Kein Pull Request, nichts hochladen, kein ElevenLabs, kein vidIQ, kein Metricool. Fehlt ein Geräusch, der Leitung melden. Repo ist öffentlich: nichts Privates.
- Neue Requisiten klein im Film ansehen: Erkennt man sie sofort?

## Melden (send_message an `session_01DQ8sE4YZuJkZV7CMiRLsrE`)
1. Basis fertig (nur B und D, auch an C bzw. E). 2. Erstes Kapitel als Entwurf, mit einem Bogen unter `uebergabe/ep<NN>/bogen/`. 3. Alles fertig: Kapitel, Bildzahl, was wirklich geprüft wurde, was offen ist. Ehrlich, auch wenn etwas nicht klappt.

**Name des Films:** Jede Frage und Meldung beginnt mit `Film: „Titel“ (Kanal, lang oder kurz)`, dann ein Satz „Darum geht es: …“, dann Frage und Rat. Nie nur „Folge 14“ oder „der Film“. Titel wie in `youtube.md`.

**Hautton:** Gesicht, Hals und Hände einer Figur haben denselben Ton. Nacht- und Abendlicht darf die Haut nicht grau machen.
