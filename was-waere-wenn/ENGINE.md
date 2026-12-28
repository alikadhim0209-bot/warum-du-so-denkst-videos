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

**Neue Haende und Sitzhaltungen (ab Folge 12).** `koerper2: true` in `cast.js` schaltet ein: Haende drehen weich statt bei 30 Grad umzuklappen, Schweisstropfen laeuft und blendet. Ohne den Schalter bleibt alles Bild fuer Bild gleich.
- `legs: 'sitboden'`: sitzt auf dem Boden, Knie angezogen, Beine vor dem Rumpf. `legs: 'sitzbank'` mit `seat`: sitzt auf Bank oder Stuhl, Oberschenkel von vorn sichtbar. Feineinstellung je Bein mit `beine: { L: { aus, vor }, R: {...} }`, Blick von oben mit `kipp` (nur `sitzbank`).
- Handtyp `'stuetz'`: flache Hand fest auf dem Boden, `[seitlich, vor, 'stuetz', 0, 'back']`, gemessen ab der Huefte.
- Arm-Wert 8 `[aussen, unten, vorn]`: Richtung des Ellbogens, z. B. `[.7, .8, .1]` fuers Winken.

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

## Version 4: Mund, Hände, Flüssiges (ab Folge 11)
An, sobald `leben` an ist (60 Bilder/s) und die Figur `dreh`/`welt`/`ruhig` nutzt. Folgen 1 bis 10 bleiben Bild fuer Bild gleich. Einzeln erzwingen: `neu: 1|0` am `k.actor`.

**Mund je Laut.** Nach jedem Ton-Bau `python3 engine/laute.py <folge>`: schreibt `laute: [[zeit, form, staerke], …]` je Zeile in beide `timeline.json`. Gemessen wird mit einem deutschen CTC-Modell (einmal holen: `python3 engine/laute.py --laden`, 355 MB, nur im Cache), ohne Modell oder mit `--regeln` aus Wortzeiten und Lautstaerke. `--zeig <zeilen-id>` druckt eine Zeile, `--alle` nimmt auch den Erzaehler. Im Shot nichts zu tun: es spricht nur `sprecher` der Zeile, der Ausdruck (`emo`) faerbt die Mundwinkel. Formen: `zu fw o u sch a e i s l r pause`. Von Hand: `laute: [[0, 'zu'], [.1, 'a'], [.3, 'pause']]` am `k.actor`.

**Hände.** Fuenf Finger, Daumen auf der richtigen Seite, Finger vor und hinter dem Ding. `L`/`R` = links/rechts im Bild bei Blick zur Kamera, die Schreibhand (rechte Hand der Figur) ist also `L`.
- Halten: `hold: { R: 'klinke' }`, mit Optionen `hold: { R: { p: 'handy', schirm: 1, rot: 10, s: 1.2 } }`. Griff kommt von selbst fuer `klinke holzkeil pinsel zahnbuerste hammer stab tasse tuete broetchentuete handy stift zettel blatt klemmbrett hut klopapier handscanner fork icecream cookie balloon`; `klinkefest` = nur der Griff, die Klinke gehoert zur Tuer.
- Ueberschreiben: `griff` (Haltung), `lage` ('hand' dreht mit, 'steht', 'haengt', 'liegt'), `bei`/`an` (Punkt der Hand / am Ding), `innen` (true = Handflaeche zu uns), `knick`, `dreht`, `rot`, `x`, `y`, `s`.
- Haltungen fuer eigene `arms`: `open flach relax fist klopfen point drei peace thumb kraft pinz platte handy stift kante`.
- Mit beiden Haenden: `hold: { B: 'paket' }` (auch `brett`/`tuer`, `hut`, `klemmbrett`); die Armpose kommt von selbst. `M: [breit, hoch, tief]` und `wie: 'seite'|'unten'|'oben'|'krempe'` aendern Mass und Griff.
- Beruehren: `greif: { R: [x, y, z] }` setzt die Hand auf einen Weltpunkt (`L`, `R` oder `B` = beide); `greif: { R: { welt|px, k: [[0, 0], [.4, 1]], hinten } }` = weich hin und weg. (`t.figur(…, { greif: { hand, an } })` an der Tuer bleibt, wie es ist.)

**Körper.** `arms`: `ruetteln klopfen_an paket_tragen paket_schoss tuer_tragen tuer_quer hut_halten hut_ruecken hut_aufsetzen unterschreiben stuetzen aufsteigen` (Einhaendiges auch mit Endung `L R N F`). `legs`: `zehen klettern klettern2 absprung landen`.
```js
k.actor('du12', { …, arms: 'ruetteln', greif: { B: [.3, 0, 1.05] }, ruetteln: [[.4, 0], [.5, 1], [1.5, 0]] });      // Schultern und Kopf rucken mit
k.actor('du12', { …, arms: 'klopfen_an', greif: { R: [.3, 0, 1.3] }, klopfen: [1.45, 1.72, 2.0], abstand: 2 });      // Faust wartet 2 cm davor, Zeiten = Aufschlag (Ton gleich setzen)
k.actor('mama10', { …, arms: 'unterschreiben', hold: { L: 'stift', R: 'klemmbrett' }, schreiben: [.4, 1.9] });      // Spitze liegt auf dem Papier, der Name waechst mit
k.actor('du12', { …, arms: 'paket_schoss', legs: 'sitfloor', hold: { B: 'paket' } });
const sp = k.sprung(2.1, [0, 0, .5], [.5, 0, 0], .12);   // von, bis, Hoehe darueber -> { welt, t1, spitze } mit echter Schwerkraft
k.actor('du12', { …, welt: sp.welt, legs: [[0, 'klettern'], [.6, 'klettern2'], [1, 'sit'], [2.05, 'absprung'], [2.25, 'jump'], [sp.t1, 'landen'], [sp.t1 + .3, 'stand']], seat: 16, dangle: 'tief' }); // 'tief': Ursprung = Sitzkante, Fuesse haengen darunter
```
`hut_aufsetzen` reicht nur bis etwa zur eigenen Stirn: Grosse sitzen oder beugen sich. Danach den Hut am Kopf zeigen: `sp: { hat: 'hut' }` (dazu `hatC hutBand hutS hutSchief hutTief`: 0..1 rutscht auf die Nase).

**Augen.** Blinzeln unregelmaessig je Figur (2 bis 6 s, bei Angst 1 bis 2,5 s, manchmal doppelt), `noblink: 1` schaltet ab. Traenen: `traenen: [[0, 0], [1.2, 1]]`: bis etwa .35 nur feuchte, glaenzende Augen, darueber loesen sie sich (.5: alle 3 s, 1: alle 1,2 s), laufen die Wange hinunter, haengen am Kinn und fallen.

**Farbe auf der Figur:** cast oder `sp: { farbstreifen: [{ farbe: '#e0392f', wo: 'aermelR', i: 0 }] }`, `wo`: `handL handR aermelL aermelR wange`; `i` = naechster Streifen daneben, `nass: 0` = trocken.

**Requisiten** (`k.prop` und `hold`): `tuerklinke holzkeil pinsel zahnbuerste hammer stab stift paket{dreh, zettel, offen} brett{farbe, quer, dreh} hut klemmbrett{name: 0..1} klopapier{bahn} broetchentuete{offen} handscanner{strahl, piep} handy{schirm} zettel{text} blatt`.

**Effekte** (`k.fx`, Ort als `welt` oder `x, y, ppm`; Laengen in Metern, Start `t0`): `tropfen{hoch, n, takt}` · `platscher{s}` · `spritzwasser{L: [Schrittzeiten], ri: 1|-1|0}` · `sand{hoch, dauer, menge}` · `gischt{s, breit, wind}` · `schneetreiben{wind, dichte, boeen, tiefe: 'hinten'|'vorn'}` (einmal hinter, einmal vor den Figuren).

## Version 4: Türen (`engine/tuer.js`, ab Folge 11)
`const t = k.tuer({ … })` in jeder Einstellung mit `{ fahrt }`. **Reihenfolge:** erst die Tür, dann `t.figur(…)`, zuletzt `t.davor()` (fliegende Teilchen vor den Figuren). Türmaße in Metern, `welt` = Mitte der Schwelle am Boden.

- **Ort und Bau:** `welt: [x, y, z]`, `blick` (Grad, wohin die Vorderseite schaut, Vorgabe -90 wie bei Figuren), `breite .86 hoehe 2 dicke .04 rahmen .07 tiefe .1`, `fluegel: 2` (1,7 m), `anschlag: 'links'|'rechts'`, `oeffnet: 'aussen'|'innen'` (Vorgabe aussen = nach vorn), `griffHoehe .92` (niedrig, damit die kurzen Arme hinkommen).
- **Frei oder in der Wand:** ohne Angabe freistehend mit zwei Stützen (`stuetzen: false` = ohne). `freistehend: false` = im Loch einer Kulisse; Loch in Blender etwa 1,00 × 2,07 m, Wandfläche in der Türebene. Im Wasser: `wasser: .45` und `welt.z` = Wasserspiegel - .45 (Ringe, Schaum und Spiegelbild kommen von selbst).
- **Aussehen:** `farbe: 'rot gruen gelb blau huette wohnung kabine station leuchtturm bauwagen holz'` (eins davon) oder `'#hex'`; `nass 0..1`, `schild: 'ANKLOPFEN'`, `nummer: 14`, `seed`.
- **Schloss:** `klinke 0..1` (0 = nur Vierkantloch; ohne Angabe 0), `klinke2` (Rückseite), `druck 0..1`, `wackel 0..1`, `leerdreh` (Umdrehungen), `ring 0..1` (schwarzer Ring, verbraucht), `ring2` (Rückseite).
- **Bewegung:** `auf 0..1` (0 bis 110 Grad), `auf2` (zweiter Flügel), `keil: true`, `spalt 0..1` (Licht unter der Tür). Alle Zahlen auch als Schlüsselbilder.
- **Anderer Ort:** `hinter: 'fahrtname'` oder `{ fahrt, bei: 0..1 }` oder `{ bild: 'pfad.jpg', horizont: .42, linse: 30 }`; fein: `zoom vor seit dreh weit neigung augen hell weich`. `hinter.nacht: true` = dort gilt dieselbe Nacht (`tint`) wie hier, sonst ist es drüben hell. `schein: '#ffe2b0'`, `scheinKraft`.
- **Mitbringsel:** `mitbringsel: 'sand'|'schnee'|'wasser'|'blaetter'` oder `{ art, t, dauer, menge }`; beginnt, sobald die Tür aufgeht.
- **Innenräume:** `raum: true` an `k.tuer` geben. Dann haben beide Türseiten fast dieselbe Helligkeit. Ohne das färbt der Sonnenschatten eine Seite bis zu 42 % violett, und man hält sie für eine andere Tür.
- **Abläufe:** `T.oeffnen(t, dauer, { von, bis, klinke: false })`, `T.zufallen(t, dauer, { von })` (Aufschlag bei `t + dauer`, dort `k.shake`), `T.ruetteln(t, dauer)`, `T.leerdrehen(t, dauer, mal)`, `T.verbrauchen(t)`, zusammen mit `T.folge(…)` als `lauf:`. Geräusche werden selbst gesetzt: `klinke klinke_ruettelt tuer_auf tuer_zu zisch`.
- **Figuren:** `t.figur(name, { …wie k.actor, greif: { hand: 'L', an: [[.2, 0], [.6, 1]] } })`: drüben nur in der Öffnung zu sehen, vom Blatt richtig verdeckt. Weg durch die Tür z. B. mit `t.punkt(0, 1.2)` (rechts, hindurch). `t.griff(k)` = Bildpunkt der Klinke (`{ x, y, z, welt }`), `t.griff(k, 'loch')`, `t.blatt(u, z)` = Punkt auf dem Blatt (zum Anklopfen). Zum Greifen neben die Klinke stellen, etwa `[.62, -.4]`, sonst verdeckt der Kopf alles.
```js
// Tür in der Wüste: rütteln, öffnen, hindurch, zu, Ring
const L = T.folge(T.ruetteln(.7, .85), T.oeffnen(2.1, 1.2), T.zufallen(5.4, .8), T.verbrauchen(6.35)); k.shake(6.2, .2, 7);
const t = k.tuer({ welt: [0, 0, 0], farbe: 'rot', nass: 1, klinke: 1, lauf: L, hinter: 'garten_gt1', mitbringsel: 'sand' });
t.figur('du12', { welt: [[0, .62, -.4], [2.45, .62, -.4], [3.2, .62, -1.15], [3.7, .1, -1, 'lin'], [5.2, .05, 1.5, 'lin']], blick: [[2.45, 125], [3.2, 170], [3.7, 90]], ruhig: true, legs: [[0, 'stand'], [2.45, 'walk']], greif: { hand: 'L', an: [[.2, 0], [.6, 1], [2.58, 1], [2.95, 0]] } }); t.davor();
// Tür im Meer
k.tuer({ welt: [0, 0, -.45], wasser: .45, farbe: 'gruen', nass: 1, klinke: 1, auf: [[1.2, 0], [3.2, .8]], hinter: 'flur_cs1' });
// Zimmertür in der Wand, nachts, mit Schild, Licht darunter, dann vom Keil offen gehalten
k.tuer({ welt: [0, 0, 0], freistehend: false, farbe: 'wohnung', schild: 'ANKLOPFEN', klinke: 1, spalt: 1, auf: [[2, 0], [3, .12]], keil: k.t > 3, hinter: 'flur_cs1', schein: '#ffd27a' });
```
**Grenzen:** Die Fahrt des anderen Orts muss in `build/fahrten` liegen (nur ihr `fahrt.json` und das `k*.png`); sonst ein Standbild mit `{ bild }` nehmen. Drüben ist es ein gebogenes Bild, keine echte Kulisse: gut für 3 bis 6 m Tiefe, für die Einstellung *nach* dem Durchgehen auf die richtige Kulisse schneiden. Von hinten sieht man durch den leeren Rahmen. Keine Figur in den Schwenkbereich des Blatts stellen (0,86 m).
