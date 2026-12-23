# Animations-Engine – Anleitung für Shot-Autoren

2D-Figuren (dicke Indigo-Kontur) vor 3D-Kulissen. Alles hängt an der Sprachspur: Shots starten an Zeilen/Wörtern, nicht an Sekunden.
Muster: `ep01-ein-bein/shots/02_wohnzimmer.js` (ansehen!). Quellcode: `engine/core.js` (Shot-Sprache), `engine/rig.js` (Figuren), `engine/props.js`, `engine/fx.js`. Figurenliste: `ep01-ein-bein/cast.js`.

## Datei
`ep01-ein-bein/shots/NN_kapitel.js`: `module.exports = (S, { P, EASE, rnd, kf, shape, line, rr, ell, poly, smooth, tube, col, shade, INK }) => { ... }`
`S(ab, 'kulisse_ansicht', [optionen], k => { ... })` – `ab` = Zeilennummer im Kapitel (1-basiert) oder `[Zeile, 'Wort', nte]`. Ein Shot dauert bis zum nächsten. `optionen`: `{ blur: px (Hintergrund-Unschärfe für Nahaufnahmen), off: Sekunden, tint: '#rrggbb', amb: [r,g,b] (Figuren einfärben, z. B. Nacht [.62,.68,1]) , vig }`.
Die Funktion wird für jedes Bild neu aufgerufen: reine Funktion von `k.t`. Kein Math.random, kein Zustand (nutze `rnd(i)`).

## Zeit
- `k.t` Sekunden seit Shot-Beginn, `k.d` Dauer, `k.w('Wort', n)` lokaler Zeitpunkt des n-ten Vorkommens AB SHOT-BEGINN (Wortanfang genügt; Zahlen stehen als Wörter da), `k.we()` Wortende, `k.l(zeile)`/`k.le(zeile)` Zeilenanfang/-ende.
- Keyframes überall: `[[t, wert], [t, wert, 'ease'], ...]`; ease (Weg zu diesem Punkt): `io` (Standard), `lin`, `out`, `in`, `back`, `bounce`, `hold`. Zahlen werden interpoliert, Namen (emo, arms, legs, hold, back) schalten um und überblenden kurz.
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
- Alle 2–5 s ein neuer Shot oder eine klare neue Aktion; in jedem Shot bewegt sich etwas (Kamera reicht nicht). Größen wechseln: Totale → Halbnah → Nah. Gesprochene Pointe = Nahaufnahme mit trockenem Blick (deadpan/smug), eine halbe Sekunde stehen lassen.
- Bild zeigt genau, wovon der Satz spricht – im Moment des Wortes (`k.w`). Gags sichtbar zu Ende spielen.
- Figuren groß genug (Kopf mind. 1/6 der Bildhöhe, nah 1/2), nichts Wichtiges am Rand oder verdeckt, Füße auf dem Boden, keine Figur schwebt ungewollt, Hände/Requisiten passen zusammen.
- Links/rechts-Kontinuität innerhalb einer Szene. DU ist geschlechtsneutral; Alter je Kapitel: du1, du5, du6, du9, du10, du12, du13, du14.
