# Bauauftrag Folge 11 (Teile B, C, D)

Du baust einen Block Kapitel von der Szene bis zum geprüften stummen Video. Deutsch, kurze Meldungen, keine Rückfragen an Ali, selbst entscheiden, Fragen zuerst an die Leitung. Agenten und Workflows sind ausdrücklich erlaubt.

**Fest sind:** Skript, Stimmen, `timeline.json` (mit Lautzeiten für den Mund), `cast.js`, Kulissen, Türen, `_h.js`.

**Lesen, in dieser Reihenfolge:** `SITZUNG.md` · `TEAM.md` ganz · `HUMOR.md` · `ENGINE.md` ab „Version 2“ · `ep11-tuerklinke/plan.md` · `ep11-tuerklinke/REGIE.md` ganz · Kopf von `cast.js` und `shots3d/_h.js` · `sets/E11.md`. Muster für die Machart: `ep11-probe/shots3d/01_probe.js`. **Jeder Unteragent bekommt** in `TEAM.md` die Abschnitte „Ab Folge 11“, „Alles natürlich, logisch und hochwertig“, „Echte Physik“, „Leute länger halten“, „Wie ein Film am Stück“ und „3D-Welten wie im Film“ als Pflichtlektüre.

## Ablauf
1. Einrichten, dann `mkdir -p build/ep11-tuerklinke && cp ep11-tuerklinke/timeline.json build/ep11-tuerklinke/`. Immer `V2=1`. Fehlt bpy eine Systembibliothek (libtbb), per apt nachinstallieren.
2. **Erstes Kapitel zuerst ganz fertig als Entwurf**, dann die anderen parallel. Je Kapitel ein Bau-Agent: erst die Kommentarzeilen (Körper, Hände, Gesicht und Blick, was nach 3 s neu ist, Geräusche, 3D-Technik), dann der Code. Lange Kapitel (09, 16, 20) auf zwei Agenten teilen.
3. Fahrten als Entwurf rechnen, nur die gebrauchten. Fehlt eine, an die Fahrtdatei anhängen (`b_`, `c_`, `d_`).
4. `check` und `sheet`. Jede Stelle, an der eine Hand etwas berührt, eine Tür aufgeht oder jemand durchgeht, einzeln groß ansehen (`still`), bei Bewegungen 6 bis 8 Bilder nacheinander.
5. Ein **anderer** Agent prüft das Kapitel gegen REGIE und TEAM.md, als Bogen mit 2 Bildern je Sekunde.
6. Endfahrten `--final`, dann `V2=1 node engine/render.js ep11-tuerklinke --ch <kapitel> --crf 20 --audio /ohne-ton.wav --out uebergabe/ep11/<NN_kapitel>.mp4` (1920×1080, **60 Bilder/s**, stumm, unter 90 MB). 60 Bilder/s kosten rund 47 s Rechenzeit je Filmsekunde und 43 MB Zwischenbilder: ein Kapitel nach dem anderen, danach dessen Zwischenbilder löschen, Platte im Blick behalten.
7. Fertiges Video in 4 Bilder je Sekunde zerlegen und ganz ansehen lassen, dazu `python3 engine/standbild.py ep11-tuerklinke <video>`. Fehler mit `engine/flicken.py` nur an der Stelle neu rechnen.
8. Jedes Kapitel sofort committen und pushen. Am Ende `V2=1 node engine/cli.js events ep11-tuerklinke` → `uebergabe/ep11/events_<teil>.json`, dazu `node engine/fokus.js` → `uebergabe/ep11/fokus_<teil>.json`.

## Regeln
- Höchstens zwei schwere Rechnungen zugleich, immer mit `flock /tmp/ww-schwer1` oder `/tmp/ww-schwer2`. Lange Befehle im Hintergrund, nicht in Schleifen warten.
- Push nur auf den eigenen Branch. Andere Kapitel und Folgen, `cast.js`, `_h.js`, `engine/` nicht ändern. Steckt dort ein echter Fehler: klein, rein ergänzend, und melden.
- Kein Pull Request, nichts hochladen, kein ElevenLabs, kein vidIQ. Fehlt ein Geräusch, der Leitung melden. Repo ist öffentlich: nichts Privates.
- Neue Dinge (Requisiten) klein im Film ansehen: Erkennt man sie sofort?
- Lehren aus Folge 5 in `BAUAUFTRAG.md` (Hauptordner) gelten weiter.

## Melden (send_message an `session_01DQ8sE4YZuJkZV7CMiRLsrE`)
Zwei Mal: wenn das erste Kapitel als Entwurf steht (mit einem Bogen im Repo unter `uebergabe/ep11/bogen/`), und wenn alles fertig ist: Kapitel, Bildzahl, was wirklich geprüft wurde, was offen ist. Ehrlich, auch wenn etwas nicht klappt.
