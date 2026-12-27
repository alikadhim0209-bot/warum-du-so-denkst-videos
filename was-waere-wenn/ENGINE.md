# Animations-Engine – Anleitung für Shot-Autoren

**Vor dem Inszenieren `HUMOR.md` lesen (Humor, Erzählweise, Bild-Timing der Pointen).**

2D-Figuren (dicke Indigo-Kontur) vor 3D-Kulissen. Alles hängt an der Sprachspur: Shots starten an Zeilen/Wörtern, nicht an Sekunden.
Muster: `ep01-ein-bein/shots/02_wohnzimmer.js` (ansehen!). Quellcode: `engine/core.js` (Shot-Sprache), `engine/rig.js` (Figuren), `engine/props.js`, `engine/fx.js`. Figurenliste: `ep01-ein-bein/cast.js`.

## Datei
`ep01-ein-bein/shots/NN_kapitel.js`: `module.exports = (S, { P, EASE, rnd, kf, shape, line, rr, ell, poly, smooth, tube, col, shade, INK }) => { ... }`
`S(ab, 'kulisse_ansicht', [optionen], k => { ... })` – `ab` = Zeilennummer im Kapitel (1-basiert) oder `[Zeile, 'Wort', nte]`. Ein Shot dauert bis zum nächsten. `optionen`: `{ blur: px (Hintergrund-Unschärfe für Nahaufnahmen), off: Sekunden, tint: '#rrggbb', amb: [r,g,b] (Figuren einfärben, z. B. Nacht [.62,.68,1]) , vig }`.
Die Funktion wird für jedes Bild neu aufgerufen: reine Funktion von `k.t`. Kein Math.random, kein Zustand (nutze `rnd(i)`).

## Zeit
- `k.t` Sekunden seit Shot-Beginn, `k.d` Dauer, `k.w('Wort', n)` lokaler Zeitpunkt des n-ten Vorkommens AB SHOT-BEGINN (Wortanfang genügt; Zahlen stehen als Wörter da), `k.we()` Wortende, `k.l(zeile)`/`k.le(zeile)` Zeilenanfang/-ende.
- Keyframes überall: `[[t, wert], [t, wert, 'ease'], ...]`; ease (Weg zu diesem Punkt): `io` (Standard), `lin`, `out`, `in`, `back`, `bounce`, `hold`, `fall` (frei fallen, wird immer schneller) und `steig` (hochgeworfen, wird langsamer). Alles, was fällt, springt oder geworfen wird, nimmt nur `fall`/`steig` und die echte Dauer, nie `io` oder `out`. Zahlen werden interpoliert, Namen (emo, arms, legs, hold, back) schalten um und überblenden kurz.
- `k.kf(liste)` / `k.wkf(liste)` (Weltzeit) liefert den aktuellen Wert, `k.on(a,b)`, `k.p01(a,b,ease)`.

## Pause (Zeit steht)
`k.freeze([[an, aus], ...], { from: [x, y] })` oder `k.freeze(true)` (ganzer Shot; so auch Folge-Shots kennzeichnen, solange die Welt steht). Beginnt sie im Shot, breitet sich ein blauer Kreis von `from` (Kulissen-Pixel, Fuß der Hauptfigur) aus. Alles ohne `free` steht dann still und wird eisblau; Figuren mit `free: true` (du*, opa19 automatisch; Opa ab Kapitel opasteht mit `free: true`) bleiben farbig und bewegen sich mit `k.t`. Eingefrorene Dinge animierst du mit Weltzeit – `k.actor/prop` machen das von selbst. In einem reinen Freeze-Shot ist die Weltzeit 0: die Pose bei t=0 zählt. WICHTIG: Opa ist vor Kapitel `opasteht` in der Pause genauso blau und still wie alle anderen (kein `free`).
DU steht in der Pause auf einem Bein (`legs: 'oneleg'` oder `'high'`, Bewegung `'hop'`), außer jemand anderes hält sie. Boden-Bein ist immer das rechte (im Bild links), oben das linke.

## Feste Angaben (oben in der Funktion, nie in if(k.t...))
`k.cam([x, y, zoom])` oder Keyframes `[[t, x, y, zoom], ...]` in Kulissen-Pixeln (1920×1080, Mitte 960/540; Zoom 1–2.2). Ohne Angabe: langsames Heranfahren. `k.shake(t, dauer, stärke)`, `k.flash(t)`, `k.trans('iris'|'fade'|'white'|'whip'|'up'|'dissolve', dauer)` (Übergang am Shot-Anfang), `k.sfx(name, t, lautstärke)`, `k.hopSfx(t0, t1, freq)`, `k.mood(name)` Musikstimmung ab hier.
Musik: `gemuetlich, schleich, froehlich, neugierig, pause (still/glasig), traurig, spannung, ruhig (Klavier, warm), kapelle, gross (emotional, Streicher), ende, keine`.
Geräusche: `whoosh whoosh2 pop boing hop thud bigthud splat splash ding tada tick tock bell bark chirp flap quack applause laugh gasp squeak creak crack glass crash rumble engine horn brake skid click shutter kasse paper zip swish snow wind drip bubbles heart shiver magic freeze unfreeze slide_up slide_down drum plopp snore munch sip door knock balloon punch metal spark hiss honk streng aww fail suspense_hit bass_drop`.
Freeze/Unfreeze-Klang kommt automatisch.

## Figuren
`k.actor('name', { at, dx, dy, s, emo, arms, legs, yaw, pitch, look, lean, tilt, rot, crouch, hold, back, talk, free, alpha, seat, dangle, swing, freq, phase, overHead, behind, mid, front, sp, shadow, flip })` → gibt `{x, y, s, head:[x,y], handL, handR, hip, top, r}` in Kulissen-Pixeln zurück (praktisch für Requisiten/Effekte).
- `at`: Anker der Kulisse (`build/plates/<set>.json`), `'a>b@0.4'` (dazwischen), `[x, y, ppm]` (Fußpunkt, Pixel je Meter; Nahaufnahme z. B. `[960, 1500, 640]` – Füße unter dem Bild), oder Keyframes `[[t, ort, ease], ...]` zum Laufen. `dx/dy` in Pixeln (dy negativ = hoch, Schatten bleibt am Boden).
- `emo`: neutral deadpan smug smile happy joy laugh curious surprised shocked scared worried sad cry touched tearsmile angry furious determined strain tired sleep calm confused awkward annoyed love star dizzy ko think proud
- `arms`: down hips hipL up cheer wave point pointL pointup crossed think shrug front carry overhead phone call mouth face cheeks palm scratch balance reach reachL reach2 behind thumb peace run walk crutch eat hug lap armrest salute zen – oder eigene `{ L:[außen, unten, 'hand', 0, 'front'|'mid'|'back'], R:[...] }` in Armlängen ab Schulter (außen + / zur Körpermitte −, unten + / hoch −; Hände: open palm point pointup peace thumb fist grip relax). L = im Bild links.
- `legs`: stand walk run oneleg onelegL high hop jump fly crouch kneel wide lunge sit sitfloor amputeesit amputee amputeehop cast casthop. walk/run/hop mit `freq` (1.8 / 2.6 / 2.5) und `yaw` in Laufrichtung (±.8). `cast` = Gipsbein.
- `yaw` −1 (links) … 1 (rechts), `look: [x, y]` Blick −1..1. `hold: { R: 'cup', L: { p:'fork', s:1.2, x, y, rot, under:false, ...Werte } }`.
- Sprechende Figur: Mund bewegt sich automatisch, wenn ihre `voice` gerade dran ist (muss im Bild sein, Gesicht frei!).
- `opa` sitzt automatisch im Rollstuhl (`wheel` = Radwinkel, `crutches:true` = Krücken hinten dran). Stehend: `k.actor('opasteht', { legs:'amputee', arms:'crutch', hold:{L:{p:'crutch',under:true,y:0,...},R:'crutch'}, free:true })`; hüpfend `amputeehop`. Epilog mit Prothese: `opasteht` mit `legs:'stand'`.
- `sp: {...}` überschreibt Aussehen nur für diesen Shot (z. B. andere Kleidung).
- Zeichenreihenfolge = Aufrufreihenfolge: hinten zuerst. Vordere Kulissenebene (Theke, Pult…): `k.fg()` nach den Figuren dahinter aufrufen.

## Requisiten
`k.prop('ball', { at, dx, dy, s, rot, flip, free, alpha, shadow: breite, ...Werte })`, 400 Einheiten = 1 m. Übersicht als Bild: `node engine/cli.js props --out x.png`. Eigene: am Dateianfang `P.reg('kapitel_ding', (c, o, t) => { shape(c, rr(...), '#farbe', { shW: 20 }); ... })` – `shape` macht Füllung+Schatten+Kontur, `line(c, punkte, breite, farbe)`, `tube`, `ell(x,y,a,b)`, `poly`, `smooth(punkte)`. Farben immer als Hex an `shape/line` oder über `col()` (sonst kein Pause-Look).
Frei zeichnen: `k.draw((c, tt) => {...})`.

## Effekte und Text
`k.fx('impact',{x,y,t0,s})`, `dust{x,y,t0}`, `burst{x,y,t0,n,colors,shape:'drop'}`, `mark{at:[x,y],ch:'!'|'?',t0,dur}`, `speed{a,r}` (Fokuslinien), `whoosh{x,y,ang,len}`, `snow`, `zzz{x,y}`, `notes{x,y}`, `stars{x,y,r}`, `glow{x,y,r,rgb,a}`, `sweatfly{x,y}`, `confetti`, `tears{x,y}`.
`k.text('52 s', { at:[x,y] (Bildschirm), size, color, t0, t1, rot, style:'pop'|'drop'|'type' })` – sparsam: Zahlen, Schilder, Pointen, nie der gesprochene Satz (Zuschauer sehen keine Untertitel). `k.bubble('Text'|'' , { at, to, think, draw })` Denk-/Sprechblase mit Zeichnung.

## Werkzeug (`cd was-waere-wenn`)
- `node engine/cli.js info ep01-ein-bein <kapitel>` Zeilen, Wortzeiten, Shots
- `node engine/cli.js check ep01-ein-bein <kapitel>` Fehlertest
- `node engine/cli.js sheet ep01-ein-bein <kapitel> --n 4 --shots 1-6 --w 480 --out <scratch>/x.jpg` Kontaktbogen → mit Read ANSEHEN
- `node engine/cli.js still ep01-ein-bein 'kapitel#3@1.2' --out <scratch>/y.png`

## Bildregeln
- Alle 2–5 s ein neuer Shot oder eine klare neue Aktion; in jedem Shot bewegt sich etwas (Kamera reicht nicht). Größen wechseln: Totale → Halbnah → Nah. Gesprochene Pointe = Nahaufnahme mit trockenem Blick (deadpan/smug), eine halbe Sekunde halten: Die Miene bleibt, Atem, Augen oder Kamera laufen weiter.
- Bild zeigt genau, wovon der Satz spricht – im Moment des Wortes (`k.w`). Gags sichtbar zu Ende spielen.
- Figuren groß genug (Kopf mind. 1/6 der Bildhöhe, nah 1/2), nichts Wichtiges am Rand oder verdeckt, Füße auf dem Boden, keine Figur schwebt ungewollt, Hände/Requisiten passen zusammen.
- Links/rechts-Kontinuität innerhalb einer Szene. DU ist geschlechtsneutral; Alter je Kapitel: du1, du5, du6, du9, du10, du12, du13, du14.

## Version 2: Figuren
Drehbare Figuren und ruhiges Spiel (`engine/rig2.js`). Eingeschaltet, sobald `k.actor` **eine** der Optionen `dreh`, `kopf` oder `ruhig` bekommt; ohne sie zeichnet weiter die alte Figur, Bild fuer Bild gleich.

| Option | Bedeutung |
|---|---|
| `dreh` | Grad, Keyframes wie alle Zahlen: 0 = zur Kamera, 90 = Profil nach rechts, -90 = Profil nach links, 180 = von hinten. Fehlt es, gilt `yaw * 85` (bei `back: true` 180). Ueber hinten herum einfach weiterzaehlen: `[[0, 150], [1, 210]]`. |
| `kopf` | Grad **relativ zum Koerper** (Koerper 40, Kopf 75 zur Kamera -> `dreh: 40, kopf: 35`). Begrenzt auf +-100, natuerlich wirken bis etwa 70. |
| `ruhig: true` | Leerlauf sehr klein, Armwechsel .38 s mit kurzem Vorholen und weichem Auslauf (kein Ueberschwingen), Beinwechsel .36 s, Ausdruck .24 s ueberblendet, kein Quetschen. Ohne `kopf` folgt der Kopf dem Blick (`look`) mit etwa .2 s Verzoegerung. Bei Keyframes in `dreh` geht der Blick voran, der Koerper kommt etwa .14 s nach. Lidschlag beim Drehen, bei Blickspruengen und beim Wechsel des Ausdrucks. |

```js
k.actor('du14', { at: 'mitte', ruhig: true, dreh: [[.6, 0], [1.5, 80]], emo: [[0, 'neutral'], [1.5, 'surprised']], arms: [[0, 'down'], [1.6, 'pointN']] });
k.actor('papa', { at: [[0, [300, 960, 330], 'lin'], [2.4, [1500, 960, 330], 'lin']], ruhig: true, dreh: [[2.3, 90], [2.9, 10]], legs: [[0, 'walk'], [2.4, 'stand']], arms: [[0, 'walk'], [2.4, 'down']] });
k.actor('opa', { at: 'mitte', ruhig: true, dreh: -50, kopf: 35, arms: 'armrest', wheel: [[0, 0], [2, -4]] });
```

- **Ruhig heisst langsam, nicht starr:** Eine Haltung darf 1 s und laenger gelten, die Figur lebt darin weiter (Atem, Gewicht, Augen, Haare; siehe Version 3). Kein Standbild, auch nicht in der Pointe. Abstand zweier Keyframes in `arms`/`legs` nicht unter .4 s, sonst wird die Ueberblendung gekuerzt.
- **Drehtempo:** 90 Grad in .7-1 s; unter .4 s wirkt es wie ein Schnitt.
- **Welche Hand?** `L`/`R` sind wie bisher Bildseiten in der Vorderansicht. Nach rechts gedreht ist `L` vorn, nach links `R`. Einseitige Posen gibt es deshalb auch als `pointN` (nahe Hand), `pointF` (ferne Hand) und `pointL` (fest gespiegelt), ebenso `waveN`, `phoneF`, `thinkL` ... Nach links zeigen: `dreh: -90, arms: 'pointN'`. Achtung: `hold: { R: ... }` bleibt an der festen Hand; mit `N`/`F` also die passende Seite nehmen. `k.actor(...)` liefert `nah` ('L' oder 'R').
- **Gehen:** `legs: 'walk'` oder `'run'`, `arms: 'walk'`/`'run'`. Wandert `at` oder `dx` und fehlt `freq`, kommen die Schritte aus dem zurueckgelegten Weg: Die Fuesse rutschen nicht, gegen die Blickrichtung geht die Figur rueckwaerts. `dreh` muss zur Laufrichtung passen. Steht die Figur und zieht nur die Kulisse vorbei, `freq` angeben (1.8 = normal); passendes Kulissentempo in px/s: `k.actor(...).tempo`.
- **Eigene Arme** `{ L: [seite, runter, hand, wackeln, 'front'] }` gelten weiter. Zusaetzlich Platz 7 (`[.2, .4, 'grip', 0, 'front', undefined, .5]`) = wie weit nach vorn (Anteil der Armlaenge).
- **Rollstuhl** (`opa`) dreht mit; `wheel` rollt die Raeder, `crutches: true` haengt die Kruecken an die Lehne. Einzeln: `k.prop('wheelchair', { at, dreh: 60 })`.
- **Lidschlag:** jede Figur blinzelt versetzt (aus `seed`), `blinz: <s>` verschiebt zusaetzlich. `noblink: true` nur fuer den kurzen Moment einer Pointe; Atem, Augen oder Kamera laufen dabei weiter.
- **Blick nach unten** ("sucht den Boden ab"): `look: [x, 1]` **und** `pitch` um 1, `emo: 'neutral'`. `curious` reisst die Augen auf und wirkt dann staunend.
- **Requisite wandert in die Hand:** nicht umschalten, sondern ueberblenden, Vorbild `opa_kruecke` mit `von` in `shots3d/03_opa.js` (Lage im Regal aus `k.p3`).
- **Haken:** `behind`, `mid`, `front` bekommen `dreh` im zweiten Argument (`(c, i) => i.dreh`); neu ist `nah` (vor dem Rumpf, zwischen den Armen). Dinge mit fester Vorderansicht (Decke, Kissen) drehen **nicht** von selbst mit.
- **Neue Frisur oder neuer Hut:** Eintrag in `H2` bzw. `hut2` in `rig2.js`, sonst ist der Kopf kahl bzw. der Hut bleibt frontal.

## Version 2: Kamera
Echte Kamerafahrten durch die Blender-Kulisse. Aus 2 gerenderten Stuetzbildern und der Geometrie der Kulisse rechnet `engine/fahrt.py` fuer **jedes** Filmbild die richtige Perspektive samt Tiefe; Figuren stehen als senkrechte Tafeln in der Welt. Nur Shots mit `{ fahrt }` sind betroffen, alles andere laeuft wie bisher.

**1. Fahrt anlegen** in `sets/fahrten/<set>.py` (Vorbild: `opazimmer.py`). Dort gelten alle Namen aus `bl.py` und aus dem Set sowie `ANSICHT` und `ANKER`. Masse in Metern: x = rechts, y = nach hinten, z = hoch.
```py
if ANSICHT == 'a':   # die Kulisse steht je Ansicht anders -> immer abfragen
    fahrt('opazimmer', 'f1', [{'pos': (2.15, -3.0, 1.5), 'ziel': (-.25, .75, .98), 'linse': 27},
                              {'pos': (1.05, -2.75, 1.38), 'ziel': (-.2, .75, .98), 'linse': 27}])
```
```
python3 sets/opazimmer.py --fahrt f1 --view a            # Entwurf, ~10 s: Ausschnitt mit cli.js still/sheet pruefen
python3 sets/opazimmer.py --fahrt f1 --view a --final    # fertig, ~1,5-2 min
```
- Ergebnis: `build/fahrten/opazimmer_f1/`. `--fahrt alle` rendert alle Fahrten der Ansicht in einem Lauf (Kulisse wird nur einmal gebaut). Neu rendern macht alte Zwischenbilder von selbst ungueltig.
- Zwei Stuetzen reichen bis etwa 1,5 m Weg und 25 Grad Schwenk; sonst eine dritte dazwischen. Was dabei aufgedeckt wird, rendert `fahrt()` selbst als kleine Flicken nach. Die letzte Zeile `Luecken [...] %` soll ueberall unter 0,15 liegen, sonst Stuetze ergaenzen oder `flicken=9` (Fahrt dicht an einer Pflanze vorbei: `opazimmer_o1`).
- **Winkel:** Die Sets sind nach vorn (-y) offen. Blicke bis etwa 50 Grad schraeg gehen direkt, Kamera im Raum lassen. Ueber die Schulter zurueck (Blick nach -y) braucht vorher `gegenwand(y, breite, hoehe, farbe, sockel=, tuer=, bilder=)`, siehe `f2`. Sie wirft keinen Schatten und aendert das Licht nicht. In Aussensets steht hinter der alten Kamera nichts: dort nur nach +y schauen.
- Referenz-Machart: sehr langsam heran oder seitlich, 0,3-1,1 m in 3 s, Kamera auf 1,3-1,7 m, Linse 24-32.

**2. Shot schreiben** in `ep01-ein-bein/shots3d/<nn_kapitel>.js`. Mit `V2=1` ersetzt die Datei das Kapitel gleichen Namens aus `shots/`; fehlende Kapitel kommen aus `shots/`. Ohne `V2=1` wird der Ordner nicht gelesen. (`SHOTS3D=<ordner>` nimmt zum Probieren einen anderen.)
```js
S(1, 'opazimmer_a', { fahrt: 'opazimmer_f1' }, k => {
  k.weg([0, .8]); k.schaerfe(3.2, 5);
  k.actor('opa', { welt: 'opa', zu: 'du', ruhig: true, arms: 'armrest' });
  k.actor('papa', { welt: [[0, -1.2, 1.1], [2.4, 1.0, 1.1, 'lin']], blick: 0, ruhig: true, legs: [[0, 'walk'], [2.4, 'stand']], arms: [[0, 'walk'], [2.4, 'down']] });
  k.prop('ball', { welt: [.1, -.55] });
});
```
| Angabe | Bedeutung |
|---|---|
| `k.weg([u0, u1, ease])` | welcher Teil der Fahrt laeuft (0-1, auch rueckwaerts). Ohne Angabe 0->1 mit `sanft`. Weitere Kurven: `aus`, `an` und alle aus `EASE`. Keyframes `[[t, u, ease], ...]`; eine Zahl = Kamera steht: **ab Folge 11 nicht mehr benutzen**. |
| `k.schaerfe(m, px)` | scharf bis `m` Meter Abstand, dahinter weich bis hoechstens `px`; dezent = 4-6. Gilt auch fuer Figuren dahinter. Vordergrund bleibt immer scharf. |
| `welt` | Fusspunkt: `[x, y]`, `[x, y, z]` (z = Stufe, Podest), Anker der Kulisse, `'a>b@.4'` oder Keyframes `[[t, x, y, ease], ...]`. Groesse, Reihenfolge und Verdeckung ergeben sich daraus. |
| `zu` | schaut zu `[x, y]` oder einem Anker, auch wenn die Kamera wandert. **Nicht** zu einer anderen Figur: deren `welt` angeben. |
| `blick` | Welt-Grad: 0 = +x (rechts), 90 = nach hinten, -90 = nach vorn; Keyframes moeglich. Wird je Bild in `dreh` umgerechnet; `dreh` selbst (relativ zur Kamera) geht weiter. |
| `schatten`, `schlag`, `breit` | Staerke aller Schatten (0 = aus), Schlagschatten (.44), Radius des Kontaktschattens in m (.3). |
| `dick`, `tiefe`, `weich` | Dicke der Tafel fuer die Verdeckung (.14 m), Verschiebung nach hinten (+) oder vorn (-) in m, eigene Unschaerfe in px (0 = immer scharf). |
| `strich` | Umrisslinien wachsen in Fahrten nur bis etwa 4,5 px mit der Figur, darueber mit 20 %. `strich: 1.3` = kraeftiger, `.8` = feiner. Eigene Requisiten: feste `lineWidth` mit `Look.strich` malnehmen. |
| `licht` | `[x, y, farbe, staerke]` Lichtrand von der Fensterseite, z. B. nachts `[.03, .035, '#a9c4ff', .55]` (Versatz in Meter). |
| `wand` (nur `prop`) | `[m rechts, m unten, staerke]` Schatten auf der Wand dicht dahinter (Dinge im Schrank): `[.045, .012, .42]`. |
| `hoch` (nur `prop`) | Hoehe ueber `welt` in m, z. B. Ball in der Luft; der Schatten bleibt am Boden. |
| `k.p3(x, y, z)` | Bildpunkt `{x, y, z, ppm}` eines Weltpunktes, fuer `fx`, `text`, `bubble`. |

- **`zu` mit Keyframes** ueberblendet den Winkel, nicht den Ort: Die Figur dreht sich weich, auch wenn beide Ziele auf verschiedenen Seiten liegen.
- **Nacht:** nur `tint` am Shot setzen, `amb` weglassen; `tint` faerbt Kulisse und Figuren gleich.
- **Boden je Kulisse** (Schattenfarbe, Staerke, Grashoehe) steht in `BODEN` in `engine/fahrt.js`; neue Kulissen dort eintragen, sonst gilt der Standard. `gras` laesst Halme die Sohlen verdecken.
- **Kamera mischen:** `sanft` in jeder Einstellung wirkt mechanisch. Keine Einstellung steht. Etwa ein Drittel faehrt nur sehr langsam (`k.weg([.4, .6, 'lin'])`), der Rest laeuft mit `'lin'` durch den Schnitt; je Szene eine lange Fahrt an etwas Nahem vorbei oder ein Schwenk zur Pointe (`garten_p5`).
- **Gesichter frei halten:** Standorte so waehlen, dass kein Kopf den anderen schneidet; bei Ueber-Schulter nimmt der vordere Kopf hoechstens ein Fuenftel der Breite ein (`weich: 3.5`).

`k.freeze`, `k.cam` (2D-Ausschnitt ueber der Fahrt, hoechstens 1,2, sonst wird es weich), `k.shake`, `fx` und `text` wirken wie bisher.

**3. Pruefen und rendern** (immer mit `V2=1`)
```
V2=1 node engine/cli.js sheet ep01-ein-bein opa --shots 1-6 --n 3 --w 640 --out <scratch>/x.jpg   # rechnet nur die gezeigten Bilder; --grob nimmt das naechste Stuetzbild
V2=1 node engine/cli.js check ep01-ein-bein opa
V2=1 node engine/cli.js fahrten ep01-ein-bein opa       # Zwischenbilder vorab (sonst macht es render.js)
V2=1 node engine/render.js ep01-ein-bein                # -> build/ep01-ein-bein/video_v2.mp4
V2=1 node engine/cli.js fahrten ep01-ein-bein --aufraeumen   # loescht Zwischenbilder, die kein Shot DIESER Folge mehr braucht
```
**Zeiten (4 Kerne):** Stuetzbild rund 25 s, ganze Fahrt mit Flicken 1,5-2 min; Zwischenbilder 2,6-2,9 je s und rund 0,55 MB je Bild; Engine .12-.15 s je Bild und Kern.

## Version 3: Bewegung (ab Folge 11)
Machart nach der Auswertung des Vorbilds vom 26.12.2026. Regel: **Nichts steht still.** Beispiel fuer alles: `ep11-probe/shots3d/01_probe.js`.

**Figuren** (`leben`, bei 60 Bildern/s von selbst an; `leben: false` schaltet ab, `leben: .5` halbiert; `LEBEN=0|1` fuer alle):
- Atem, wandernde Gewichtsverlagerung bei stehenden Fuessen, kleine Augenspruenge, Kopf nickt mit der Stimme.
- Jeder Wechsel in `arms` holt kurz aus, schiesst etwas ueber das Ziel und federt nach; `arms`, `legs`, `emo` stauchen und strecken den Koerper kurz. Fuer das Ausfedern 0,7 s bis zum naechsten Wechsel lassen.
- Haare, Rock und Arme schwingen bei Drehungen und beim Gehen nach.
- Gross spielen: Vor einer schnellen Bewegung eine eigene Ausholpose (`lean` nach hinten, Arme tief), dann die Geste, dann `lean` zurueck.

**Kamera** (jede Einstellung bewegt sich, weich an und ab):
| Fahrt | Bauen |
|---|---|
| Flug von oben in die Strasse, zum Anfang | 8 Stuetzen, `k.weg([0, 1, 'flug'])` (Vorbild `p_flug` in `sets/fahrten/e10_strasse.py`) |
| Kreisen um ein Gespraech | 7 Stuetzen auf einem Bogen von rund 95 Grad (`p_kreis`), Figuren mit `zu` |
| Mitfahren neben Gehenden | lange Fahrt laengs, `k.weg` im Tempo der Figur, vorn 1-2 unscharfe Dinge (`weich: 9`) |
| Langsam heran bei Gefuehl und Pointe | 2 Stuetzen, `sanft` |
| Aus der Hand | `k.hand(3..6)` in jeder Einstellung dazu |
| Stoss bei Aufprall | `k.shake(t, .35, 13)` |
| Reissschwenk als Uebergang, hoechstens 1-2 je Kapitel | `k.trans('reiss', .36)` im neuen Shot |

**Hintergrund:** in jeder Einstellung mindestens zwei Dinge, die sich bewegen (Leute, Tauben, Wimpel, Waesche, Bluetenstaub, Nebel). Beispiele stehen als kleine Funktionen in der Probe.
**Schnitt:** 2 bis 6 s je Einstellung, einzelne Fahrten 10 bis 15 s. Harte Schnitte sind der Normalfall.

**60 Bilder pro Sekunde (ab Folge 11):** steht nur in `engine/bildrate.js` und `bildrate.py`: Folgen 1 bis 10 = 30, alles Neue = 60, zum Probieren `BILDRATE=30|60` davor. Auch die Kamerafahrten werden fuer jedes der 60 Bilder neu gerechnet, nie gedoppelt. Zeiten in Shots, Geraeuschen und Untertiteln sind Sekunden und bleiben gleich.
- Gemessen (4 Kerne, 10 s Sportplatz): 466 s statt 230 s, Zwischenbilder etwa 430 statt 210 MB. **Kapitelweise** rendern (`--ch`) und danach die Zwischenbilder loeschen, sonst laeuft die Platte voll.
- Vor dem Abgeben `python3 engine/standbild.py <folge> <video.mp4>`: jede gemeldete Stelle beheben.

**Grenzen:** Figuren sind flache Tafeln: Kamera nicht steiler als etwa 35 Grad von oben. Fuesse, die zwischen Moebelbeinen stehen, koennen knapp angeschnitten wirken (`tiefe: -.1`). Spiegelungen und Glanz wandern nicht mit. Geht eine Figur durch ein Moebel, sieht man das: Weg um Moebel herum legen.

**Einzelne Stellen im fertigen Film tauschen:** `python3 engine/flicken.py <folge> <film> <ziel> --stellen 11-15,40.2-43` rechnet nur diese Sekunden neu, alles andere und der Ton bleiben unverändert. Fehlende Fahrten vorher mit `sets/<set>.py --fahrt <name> --final`.
