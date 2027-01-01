# Aussenorte (orte_aussen.js) – Gebrauchsanleitung
Sieben fertige Welten im Stil des Originals. Alle Texte im Bild auf Deutsch (die Schilder der fertigen Orte uebersetzt `src/schilder_de.json`). Meter, y oben, Autos zeigen nach +x. Alles folgt nur aus `t` (hier immer Sekunden seit Beginn der Einstellung).

```js
import { vorstadt, stadt, autobahn, landstrasse, abschlepphof, flughafen, autohof, hauslichter, V } from './orte_aussen.js';
import { folge, Kamera, spur } from './folge.js';
import { fliege } from './fahrten.js';
import { Fahrzeug } from './fahrzeuge.js';

{ id: 'raser', ab: plan.an('street'), bau(R, plan, S) {
  const o = vorstadt(R, { stimmung: 'tag' }), P = o.punkte, cam = new Kamera(50);
  const a = new Fahrzeug('limo', { farbe: 0xf00a24, schild: 'ICH 1' }); o.scene.add(a.g);
  P.schwelle.hoch(0);
  return { scene: o.scene, cam, look: o.look, zeige(tFilm) {            // Achtung: folge() gibt die FILMZEIT
    const t = tFilm - S.ab, x = -34 + 14 * t; a.g.position.set(x, 0, 2); a.zeige({ strecke: x }, t);
    o.riss('briefkaesten', t, 0, -34, 14);                // jeder fliegt, wenn die Stelle x erreicht ist
    fliege(cam, [[0, [-43, 1.7, -0.6], [-26, 1.7, 3.2], 50], [3, [-3, 1.5, -0.6], [14, 1.7, 3.2], 50]], t);
    o.zeige(t, cam);                                      // IMMER ZULETZT, nach der Kamera
  } };
} }
```

## Gemeinsames
`const o = ort(R, { stimmung, ...weitere })`. `o.scene` (alles hineinhaengen), `o.look` (an folge() weitergeben), `o.punkte`, `o.zeige(t, cam)`.

**Stimmungen** (gehen an allen Orten): `tag`, `nachmittag` (golden), `sonnenuntergang` (violett), `nacht` (Lampen, helle Fenster), `nebelabend` (graublau, Lampen an, Dunst ab ca. 60 m), `regen` = `regenmorgen` (nasse Spiegelstrasse), `regennacht`, `morgen` (warm, nach dem Regen).

| Aufruf | Wirkung |
|---|---|
| `o.zeige(t, cam)` | je Bild, nach der Kamera und nach allen Aenderungen. Ohne diesen Aufruf fehlen Gras, Regen, Spiegelung, Himmel |
| `o.fokus = new V(x,0,z)` | Mitte des scharfen Schattenbereichs (sonst 11 m vor der Kamera). Setzen, wenn Schatten am Bildrand fehlen; `null` = automatisch |
| `o.mische('morgen', u)` | Stimmung ueberblenden, u 0..1 (Himmel, Licht, Dunst, Regen; von Nacht zu Tag gehen auch Fenster und Lampen aus, siehe doc_welt.md). Je Bild mit fester Zielstimmung aufrufen |
| `o.staerke = 0..1` | Regenmenge. `o.zeitlupe = 0.15` verlangsamt den Regen, `0` friert ihn ein |
| `o.dach = (x, z, y) => true` | dort faellt kein Regen (Schirm, Wagendach, Vordach) |
| `o.licht([x,y,z], {farbe, k:20, weite:14})` | Punktlicht; Helligkeit spaeter `l.intensity` |
| `o.strahler([von], [ziel], {farbe, k:60, winkel:.75, weite:22, schatten:false})` | Kegellicht |
| `o.dazu(kegel([von],[bis], radius, {farbe, k:.3}))` | sichtbarer Lichtkegel (Laterne, Taschenlampe) |
| `o.dazu(scheine([[x,y,z,r]], {farbe, k:.5}))` | weicher Lichthof um eine Lampe |
| `tafel(b, h, [['ZEILE',1],['ZWEI',.7,'#c00']], {grund,farbe,rand,leucht})` | Schild; Zahl = Zeilenhoehe, schaut nach +z. `leucht:.6` bei Nacht |

Allgemeine Optionen: `sonne:[x,y,z]` (Richtung zur Sonne), `schatten:26` (halbe Breite des Schattenbereichs in m; kleiner = schaerfer), `yaw` (Wolken drehen), `seed`.

**Ding** (Briefkasten, Tonne, Zwerg, Schilder, Haltestelle ...): `.gruppe`, `.x`, `.z` (Startplatz); `.flug(s, [vx,vy,vz], [wx,wy,wz])` Wurf mit Aufprall, s = Sekunden seit Treffer (s<=0 = steht noch); `.plopp(u)` schiesst federnd aus dem Boden; `.zeige(true/false)`; `.merke()` nach eigenem Umsetzen aufrufen.

**Kamera im Hochformat:** Blickhoehe 1.3–1.9 m, Oeffnung 45–55. Der Himmel fuellt sonst das obere Drittel: Baum, Giebel, Schild oder Laterne hineinnehmen.

## 1 vorstadt(R, {seiten:'beide'|'eine', kreuzung:true, stopp:false, zaun:true})
Strasse laengs x, Fahrbahn z -4..4 (rechte Spur fuer Fahrt nach +x: z=2, Gegenspur z=-2), y=0. Gehweg |z| 6.2–7.8, y=0.05. Vorgaerten |z| 7.8–16, Garagentore bei |z|=16. Neun Haeuser bei x = -48,-36 ... 48, gerade Nummern auf +z, ungerade auf -z. `seiten:'eine'`: alle neun Haeuser und Briefkaesten rechts (+z), x = -88,-66 ... 88 (Abstand 22 m, Haupthaus weiter bei x=0), links nur Zaun und Baeume: ideal, um eine lange Reihe Briefkaesten abzuraeumen. Kreuzung bei x=-68 (Ampel, mit `stopp:true` Stoppschilder).

Das Haupthaus `P.haus` = `P.haeuser[4]`, x=0, +z-Seite, Hausnummer 24. Jedes Haus hat:
- `.tor(u)` Garagentor 0 zu, 1 offen (Garage innen eingerichtet). `.tuer(u)` Haustuer 0..1, Flur dahinter.
- `.punkte`: `torMitte (-3.4,1.1,16)`, `einfahrt (-3.4,.03,12)`, `einfahrtEnde (-3.4,.03,4.1)`, `garageInnen (-3.4,.02,19)`, `tuerAussen (1.55,.34,18.85)`, `tuerInnen (1.55,.34,20.7)`, `klingel`, `treppe (1.55,0,16.3)`, `rasen (5,0,12.8)`, `gitter (-3.4,4.07,15.9)` (Zahlen fuer das Haupthaus).
- `.punkt(x,y,z)` Hauskoordinaten -> Welt (x zur Garage, z zur Strasse).
- Auto in der Einfahrt: `position (-3.4, .03, 10.4)`, `rotation.y = 1.5708` (Front zur Strasse) oder `-1.5708` (Front zum Tor). Figur vor der Tuer: `P.haus.punkte.tuerAussen`, Blick zur Strasse ist -z.

| punkte | |
|---|---|
| `briefkaesten[0..8]` | Ding, je Haus einer, am Bordstein bei x = Haus-x (±0.15), z = ±4.7. `.pfosten` bleibt stehen, der Kasten fliegt |
| `tonnen[0..8]`, `zwerge[0..8]` | Ding |
| `o.riss('briefkaesten'\|'tonnen'\|'zwerge', t, t0, x0, v, {wucht})` | alle nacheinander abraeumen: Auto ist bei t0 an x0 und faehrt v m/s |
| `zaun.riss(t, t0, x0, v, {wucht})` | Lattenzaun an z=-8.15 reisst wie ein Reissverschluss auf |
| `schwellen[0..8].hoch(u, x?)` | Bremsschwelle (gelbe Pfeile, 1.9 m lang, 11 cm hoch), u 0..1 waechst; `x` versetzt sie. Startplaetze x = -54,-40 ... 58; `schwelle` = die mittlere (x=2) |
| `schildKlein` | Ding, SPEED LIMIT 20, normal gross, x=-19.4, z=4.9, lesbar fuer Fahrt nach +x |
| `schildGross` | Ding, 8 m hohes SPEED LIMIT 20 mit Gluehbirnen, x=29.5, z=11.2, anfangs unsichtbar: `.zeige(true)` oder `.plopp(u)`; `.licht(u, t)` Lauflicht, `.kipp(u)` faellt um |
| `stand` | Ding, Verkaufsstand DALE'S MAILBOXES bei x=63, z=5.6, unsichtbar bis `.zeige(true)` |
| `ampel.stelle('rot'\|'gelb'\|'gruen')`, `stoppschild`, `laternen`, `sprenger`, `kreuzung` | |
| `licht` (nur nachts) | `{strahler, garage, veranda, wand}`, `.intensity` aenderbar |

Lichterketten am Haus: `const k = hauslichter(o, 4)` (Haus 0..8; Optionen `{bunt:true}`), an/aus mit `k.visible`. Frei gespannt: `lichterkette(o, [new V(..), new V(..)], {durch:.4, bunt})`, Wimpel: `wimpelkette(o, [V, V, ...])`. Bei Tag nur mit `{an:true}` leuchtend.

Gute Blicke `[pos],[ziel],fov`: Einfahrt wie im Original `[8,1.35,11.6],[-10,2.35,12.8],45` · Haus `[2.2,1.5,6.4],[-1.6,3.2,16],50` · Giebel `[-1.6,1.2,8.6],[-3.6,3.1,16],50` · Strasse `[-34,1.9,1.5],[0,2.4,0],50` · von oben `[-46,9,-3],[0,.5,2],50` · Haustuer `[1.6,1.75,12.4],[1.55,1.75,19],45` · aus dem Flur hinaus `[1.55,1.95,21.6],[1.5,1.75,12],58`.

## 2 stadt(R, {seite:'laeden'|'konzert', geparkt:true, verkehr:0, beet:true, parkuhren:true})
Strasse laengs x, Fahrbahn z -5.2..5.2, eigene Spur z=1.6 (nach +x), Gegenspur -1.6, Parkstreifen z=4.15, Gehweg z 5.4–9.6 auf y=0.14, Hausfronten z=9.6 und z=-9.6. `verkehr:1` = fahrende Autos.
- `hydrant` (0,.14,5.95), Parkplatz davor (0,0,4.15) ist frei. Backstube dahinter. `laeden[]` `{name,x0,x1,tuer,fenster}`: HATS & CO., BOOKSHOP, FLOWERS, RADIO & TV, CAKES, BAKERY, BOOKS & MAPS (x -46..14).
- `wache.tor(u)`, `.tor2(u)`: Feuerwache x 14..28, Tor 1 bei x=18 (4.7 breit, 4.1 hoch), innen `wache.innen` (18,0,16.1), Vorplatz (18,0,4.15), KEEP CLEAR auf der Fahrbahn.
- `haltestelle`, `bank` (Ding, x=-18.4, z=7), `wartende[0..2]` Stehplaetze. `ampel.stelle(..)`, Kreuzung x 35..45, `zebra` (32.6,0,0), Blumenbeet mitten auf dem Gehweg hinter der Kreuzung `beet.mitte` (50.2,.64,7.4), `hotdog` (Platz fuer einen Wagen), `parkuhren[]`, `spur`.
- `seite:'konzert'` ersetzt die Laeden: Konzerthaus x -30..-1 mit Saeulen, Vordach, Laufschrift; `konzert.treppe` (-15.5,.02,8.4), `.vordach`, `.tueren[3]`, `.bordstein` (-15.5,0,4.15); Buehneneingang `buehne.tuer` (6,.14,8.7), `.bordstein` (6,0,4.15), `.klapp(u)` (Schild STAGE DOOR / DO NOT BLOCK klappt weg), `.licht`. Am besten in `regennacht`.

Blicke: Hydrant `[-6.5,1.5,.6],[1.2,1.9,7.6],50` · Wache `[15.5,1.7,-3.8],[18.8,3.6,9.6],55` · Gehweg `[-14,1.6,6.6],[6,1.9,8.2],50` · Halle `[-9.5,1.7,-3.6],[-16.2,5.4,12],58` · Buehne `[1.4,1.5,.4],[6.6,2,9.6],52` · Strasse nass `[-34,1.8,1.6],[0,3.6,1.6],50`.

## 3 autobahn(R, {verkehr:1, eigene:1, werbung:[70], tafeltext, bruecken:[150], donut:[235], portal:[-60], hutbaum:[], wand:true, haeuser:true})
Fahrt nach +x, unendlich: Auto UND Kamera einfach mit x = v*t laufen lassen, Landschaft wiederholt sich. Spuren z = -3.7 / 0 / 3.7, Standstreifen z 7, Leitplanke z=8.25, Gegenfahrbahn hinter der Mittelwand (z < -8.5).
- Listen sind feste x-Werte in der Welt: `werbung`, `bruecken`, `donut` (Donutwagen), `hutbaum` (Baum neben der Strasse), `portal` (gruene Schilderbruecke; auch `[x,['Airport','1 MILE'],['Downtown','EXIT 24']]`). Leere Liste = weglassen. Passend setzen: x = v * Zeitpunkt.
- `tafeltext:[['TIRED OF BEING',.7],['LATE?',1.5,'#ffe04a'],['SO IS EVERYONE.',.7]]`.
- `punkte`: `werbetafeln[i].hinten` (Versteck), `.kante`; `bruecken[i].unten/.oben`; `donutwagen[i].theke`; `hutbaum[i].punkte[12]` (Aeste zum Hinhaengen), `.spitze`; `streifenplatz` (20,0,7).
- `eigene`: Mitfahrer in der eigenen Richtung, bleiben auf Abstand (62 m um die Kamera frei). `eigene:0`, wenn die Strasse leer sein soll. Eigene Nebenautos selbst setzen.

Blicke relativ zum Auto (x=0): von vorn `[7.6,1.6,4.4],[-14,2.7,-1.5],50` · frontal `[9.5,2,1.2],[-20,3.3,2.6],48` · zur Seite `[2.2,1.9,5.4],[-9,3.4,12.5],50` · Scheibe `[-6,1.35,0],[30,2.6,0],48`.

## 4 landstrasse(R, {stimmung:'regen', tafeltext:[['SCHOOL ZONE',1]], hutbaum:true, bucht:true})
Waldkurve. Orte NICHT in x/z rechnen, sondern mit `bahn(s, quer, y)` -> `{p, r}` (auch `P.bahn`): s = Meter laengs der Strasse (0 = Messstelle, Kurve nach links bei s -24..48, sinnvoll s -110..110), quer > 0 = rechts, Fahrbahn quer -3.5..3.5, rechte Spur quer 1.75.
```js
const b = bahn(-60 + 13 * t, 1.75); a.g.position.copy(b.p); a.g.rotation.y = b.r;
const w = (s, y, quer) => bahn(s, quer, y).p.toArray();
fliege(cam, [[0, w(-17, 1.7, 1.2), w(16, 2.2, 1.5), 50]], t);
```
- `stuhl {p,r}` Platz fuer Klappstuhl, `stativ`, `parkplatz {p,r}` (Bucht), `blitz(u)` Blitzer 0..1 (kurz: `Math.exp(-(t-t0)*14)`; aus der Naehe reicht 0.4), `schlaeuche[0|1].druck(sek, q, v)` Druckwelle laeuft seit `sek` Sekunden durch den Schlauch (s=0 und s=1.5).
- `schild30` (SPEED LIMIT 30, s=-20), `kurvenschild`, `tafel {gruppe, hinten}` Werbetafel mit Busch bei s=-62, `hutbaum {punkte, spitze, stamm}`.
- `o.klart(u)`: Regen hoert auf, Nebel lichtet sich, Sonnenstrahlen fallen ein (u 0..1).

Blicke in (s,y,quer): Kurve siehe oben · Stuhl `w(-4.5,1.3,.4), w(4.4,1.7,5.4)` · Schlauch tief `w(-4.4,.42,1.6), w(3,.9,2.8)` · Schild `w(-28,1.6,1.2), w(-19.6,2,4.8)`,45.

## 5 abschlepphof(R, {voll:1})
Hof x -20..20, z 0..30, Tor bei z=0 (x -3.5..3.5), davor Strasse. `tor.auf(u)`, `kasse.schalter` (-5,0,3.6) vor dem Fenster PAY HERE, `kasse.wart` (dahinter, y .19), `platz` (0,0,11.5) freie Mitte fuer das Auto, `uebergabe` (-3,0,8.2), `schild.strich(u)` streicht NOT im Schild NOT RESPONSIBLE FOR LOST ITEMS durch. Schild CITY IMPOUND ueber dem Tor.
Blicke: Kasse `[1.6,1.6,6.8],[-6.5,1.9,3.8],52` · Tor `[4.5,1.7,-10.4],[-.6,3.1,1],52` · Hof `[4.8,1.8,3.2],[-2.5,1.9,16],55` · Schild `[-1.2,1.7,8.6],[-4.6,1.7,6.6],50`.

## 6 flughafen(R, {geparkt:true, portal:-70})
Strasse laengs x, Spuren z -3.6/0/3.6, `bordstein` (0,0,3.9) Halteplatz, `gehsteig` (0,.16,8), Glasfront z=12.4, `tueren[4]`. Schild DEPARTURES auf der Dachkante und an der Schilderbruecke.
Blicke: `[-15,1.8,.6],[3,3.6,8],55` · `[-7,1.6,-3.8],[.4,4.4,9],58` · Anfahrt `[-96,1.5,.4],[-68,4,1],50`.

## 7 autohof(R, {wimpel:true, masten, ketten, schild})
`wimpel:false` laesst auch die weissen Masten weg; `masten:true` holt sie zurueck (noetig, wenn abends die Lichterketten haengen sollen, sonst enden sie vorn in der Luft).
Die Vorstadt mit dem Haupthausrasen als Gebrauchtwagenhof (alle vorstadt-Punkte gelten). `plaetze[0..5] {p,r}` Stellplaetze, `schild` (Ding, ONE CAREFUL GRANDMA. ONLY DROVE TO CHURCH.) mit `.wiege(t,k)`, `wimpel`, `lichter` (abends an), `pavillon` (Ding, unsichtbar, Zelt mit Tisch bei `tisch` (-11.2,.05,12.2)).
```js
P.plaetze.forEach(({p, r}, i) => { const a = new Fahrzeug('limo', { farbe: farben[i], grob: true }); a.g.position.copy(p); a.g.rotation.y = r; o.scene.add(a.g); });
```
Blicke: `[-2.6,1.8,2.2],[7.8,1.7,11.5],55` · Schild `[-4,1.7,2],[-9.4,1.6,10],55` · Front `[7.5,2.4,-3.6],[7.2,2.2,11],55`.

## Schnell ansehen, ohne eine Szene zu schreiben
```
python3 bild.py . aussen_schau 0.3,1.3 aus.jpg --q "ort=stadt&stimmung=nacht&sicht=hydrant,wache&wagen=0"
```
Je Sicht eine Sekunde; Namen der Sichten stehen oben in `aussen_schau.js`. Weitere Angaben: `auto=[x,y,z,drehung]`, `o={"seite":"konzert"}` (Optionen), `mach=P.wache.tor(1)` (beliebiger Code mit `o, P, t, s, cam`; Sonderzeichen URL-kodieren).

## Leistung und Fallen
- 1080x1920 auf voll belegter Maschine: 1.0–1.3 s je Bild, landstrasse im Regen 1.6–2 s. Aufbau eines Ortes 1–3 s. Kleinere `schatten`-Werte aendern die Zeit kaum; `eigene:0`/`verkehr:0` spart auf der Autobahn etwas.
- Nur EINEN Ort je Szene bauen. Aufeinanderfolgende Einstellungen am selben Ort mit gleicher Stimmung in einer Szene lassen.
- Zustaende (tor, tuer, hoch, zeige, plopp, flug, licht, mische, klart, stelle) in `zeige(t)` JEDES Mal setzen, nie nur "ab t0", weil Bilder einzeln gerendert werden.
- Kamera nicht unter y=0.25 ins Gras stellen (Halme sind bis 25 cm hoch, am Autobahnrand bis 1 m).
- Schilderbruecke und Werbetafeln zeigen gegen die Fahrtrichtung: bei Blick nach -x sieht man die dunkle Rueckseite.
- Transparente Netze bekommen keine Tuschelinie; eigenes Instanznetz mit Linie: `o.tusche(netz)`.
