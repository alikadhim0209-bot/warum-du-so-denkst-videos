# Effekte, Requisiten, Ton (effekte.js, requisiten.js, geraeusche.py, mischen.py)
Schau: `schau_wirk.jpg`. Lebende Beispiele: `src/wirk_schau.js`, z. B. `python3 bild.py . wirk_schau 0.6,1.3 aus.jpg --q "s=geldtag" --w 540`
(Szenen: geldtag geldnacht krach rauch wasser glas feuer stempel licht wurf luft overlay&a=rec|sucher|foto|linse|tempo|blitz beweg req ein&n=<requisite>&o=<json>).

## 1. Effekte
```js
import { effekt, requisite } from './effekte.js';
const e = effekt.rauch({ ort: [0, 1, 0], t0: 2.1, stoss: true });
scene.add(e.g);                 // einmal im bau()
e.zeige(t, cam);                // in JEDEM Bild, nach dem Setzen der Kamera
```
Alles folgt nur aus t (Szenenzeit in s). Meter, y oben. `ort` und `richtung` duerfen feste `[x,y,z]` oder Funktionen `t => [x,y,z]` sein (Quelle faehrt mit).
`t0` Beginn, `t1` Ende der Quelle (was fliegt, verklingt danach von selbst), `seed` andere Zufallsverteilung, `bis` ab da unsichtbar. Angegeben sind die Vorgaben.
Effekte nicht in gedrehte oder skalierte Gruppen haengen, sondern direkt in die Szene.
Nachts: bei Papier `glimm: 0` (sonst leuchten Scheine), bei Rauch/Wasser `licht: 0.5`.

### Geld, Papier
| Aufruf | Wirkung |
|---|---|
| `geldexplosion({ort:[0,1,0], t0:0, dauer:.25, n:900, hoch:9, weit:4.5, radius:.4, sorte:'geld', boden:0, wind:[0,0,0]})` | Fontaene; faellt flatternd und bleibt auf `boden` liegen (Zahl oder `(x,z)=>y`). sorte: geld, buendel, zettel (Strafzettel), brief, konfetti, laub. Orig 15.5: `dauer:1.4, n:2200` direkt aus der Bergspitze |
| `geldregen({ort:[0,0,0], breite:6, tiefe:5, hoehe:6, t0:0, t1:6, n:600, vorlauf:0, sorte})` | rieselt von oben; `vorlauf:4` = regnet schon beim Schnitt |
| `scheine({ort:[0,1.5,0], breite:5, hoehe:3.5, tiefe:4, n:160, fall:.7, wind:[0,0,0], kreisen:0, sorte})` | endloses Treiben in einem Kasten um `ort` |
| `zettelsturm({art:'sturm'})` | Strafzettel: sturm (waagerecht), wirbel (Windhose), regen, explosion; sonst wie oben. `sorte:'brief'` fuer Briefe |
| `konfetti({ort,t0})`, `laub({ort,breite,n})` | Abkuerzungen |
| `geldberg({ort:[0,0,0], rx:2.1, rz:1.9, h:1.5, art:'buendel', t0:0, t1:0, wachs:null, dichte:1, lose:1})` | Geldberg; art buendel (Nacht, orig 28.8) oder scheine (Tag, orig 15.5). Waechst von t0 bis t1 oder nach `wachs: t => 0..1`. `e.hoehe(x,z,t)` = Oberkante, um Figuren daraufzustellen. Teuerstes Stueck: rx > 3 nur mit `dichte:.6` |
| `zettelwand({w:4, h:2.6, groesse:.19, fuell:1})` | mit Strafzetteln tapezierte Flaeche (xy-Ebene, Ursprung unten Mitte, schaut nach +z). `fuell: t => 0..1` tapeziert von unten. Mit `e.g.position/rotation` hinstellen |

### Rauch, Feuer, Splitter
| Aufruf | Wirkung |
|---|---|
| `rauch({ort, t0:0, t1:1e9, art:'grau', groesse:1, hoehe:2.6, stoss:false, dichte:.75, wind:[.12,0,0]})` | Saeule; art grau, schwarz, weiss. `stoss:true` = Wolke mit weissem Kern beim Aufprall (orig 31.6) |
| `reifenqualm({quelle:[t=>[x(t)-1.4,0,.8], t=>[x(t)-1.4,0,-.8]], t0, t1, art:'zart', richtung:[-1,0,0], groesse:1, dichte})` | zart = Dunst wie orig 2.4, dick = Burnout; `quelle` ein Punkt oder Liste |
| `staub({ort, t0, dauer:.9, groesse:1, n:16, richtung:null})` | Bodenwolke bei Schlag, Landung |
| `dampf({ort, groesse:.3})` | Kaffee, Kuchen, Kanaldeckel |
| `flamme({ort, richtung:[0,1,0], t0, t1, laenge:.9, dicke:.16, blau:false})` | Auspufffeuer, brennender Wagen; wirft Licht |
| `splitter({ort:[0,.6,0], t0, n:46, v:[0,2.4,0], streu:3.2, groesse:.075, farben:['#d8102a','#15131a']})` | Lack- und Plastikteile, bleiben liegen. Farben = Wagenfarbe + Schwarz |
| `glasbruch({ort, w:.9, h:.55, normale:[0,0,1], t0, ganz:false, treffer:[0,0], netz:.09, tempo:4, ecken:null})` | Sprungnetz, dann Scherben zur `normale` hin. `ganz:true` zeigt die Scheibe vorher. Nicht rechteckig: `ecken:[[lu],[ru],[ro],[lo]]` in m um die Mitte |
| `funken({ort, t0, dauer:.12, n:70, richtung:[0,1,0], tempo:5})` | Metallfunken; laenger mit `dauer` (Schleifen) |

### Wasser, Strasse
| Aufruf | Wirkung |
|---|---|
| `hydrant({ort:[0,.72,0], hoehe:3.2, t0, t1})` | Fontaene samt Lache; Modell dazu: `requisite('hydrant')` |
| `wasserstrahl({ort, richtung:[1,.4,0], tempo:8, t0, t1, dicke:.05})` | Schlauchstrahl |
| `pfuetze({ort, t0, art:'schritt', staerke:1})` / `pfuetze({art:'rad', ort:t=>[x(t),0,z], t0, t1, fahrt:[1,0,0], seiten:[1,-1]})` | Spritzer; rad = Wasserfahne neben dem fahrenden Rad (links/rechts der Fahrt) |
| `lache({ort, r:1.2, t0:0, t1:0, regnet:0})` | nasse Flaeche; `regnet:20` = Tropfenringe |
| `linsenregen({n:26, erster:{t:.2, x:480, y:700, r:150}})` | Tropfen auf der Linse; `erster` = grosser Einzeltropfen, `n:0` nur dieser |
| `bremsspur({bahn:[[x,z],...], spur:1.5, breite:.2, t0, t1, fort:t=>0..1})` | zwei Gummispuren; Einrad: `spur:0` |
| `tempolinien({art:'raum', ort, richtung:[1,0,0], tempo:22, laenge:9})` / `({art:'bild', staerke:.9})` | im Raum / Strahlenkranz am Bildrand |

### Licht
| Aufruf | Wirkung |
|---|---|
| `kamerablitz({t0, dauer:.5, halt:.05, negativ:0, ort:null})` | Weissbild mit Nachleuchten; `negativ:.8` = Negativ-Nachbild; `ort` = echtes Blitzlicht im Raum |
| `blaulicht({ort:t=>[x(t),1.62,0], tempo:1.6, bild:0, farben:['rot','blau']})` | Dachbalken quer zur Fahrt nach +x; `bild:.5` faerbt das Bild vom Rand (Polizei ausserhalb). Andere Lage: `lampen:[[x,y,z,'orange'],...]` in Weltmassen |
| `scheinwerfer({ort, richtung:[1,-.12,0], laenge:7, winkel:11, staerke:1})` | Lichtkegel mit Bodenfleck, je Lampe einer |
| `glanz({ort, t0, dauer:.5, groesse:.5})` | Funkelstern (Golduhr, Pokal) |

### Stempel, Wurf, Zeichen
| Aufruf | Wirkung |
|---|---|
| `stempel({text:'PAID', t0:.5, ort:[0,0,0], normale:[0,1,0], w:.6, dreh:-.2})` | Stempelgeraet knallt auf eine Flaeche, Abdruck bleibt, Staub. `geraet:false` nur Abdruck |
| `stempel({art:'bild', text:'SOLD', t0, x:540, y:760, w:760, t1})` | Abdruck knallt ins Bild (Bildpunkte 1080x1920). `e.ruck(t)` (-1..1) mal 0.02 auf die Kamera legen |
| `wurf({objekt:'briefkasten', opt:{}, von:[x,y,z], t0, v:[2,4,0] /* oder nach:[..], dauer:1 */, dreh:[0,0,6], boden:0, prall:2, feder:.3, liegt:'seite'})` | Gegenstand auf Wurfbahn, Drehung in rad/s, prallt, bleibt liegen (seite, steht, ruecken). `objekt` Name oder eigenes Object3D. `prall:0` mit `nach` und `boden:` = Hoehe des Ziels landet genau dort (ohne `boden` fliegt es bis y=0 weiter). `e.ort(t)`, `e.erster` (erster Aufschlag, fuer Staub und Ton), `e.ruhe`. `vorher:false` = vor t0 unsichtbar |
| `wirbel({ort, r:.3})`, `schweiss({ort, art:'spritz'\|'perle'})` | Sterne/Spiralen um den Kopf, Schweiss (perle = einzelner Tropfen, orig 55.4) |

### Bildfeste Ebenen (Bildpunkte 1080x1920, Ursprung oben links)
| Aufruf | Wirkung |
|---|---|
| `rec({tempo:54 /* oder t=>.. */, datum:'11/07/2026', uhr:'06:41:51 AM', gang:1, einheit:'MPH', links:'REC', unten:['FRONT','1080P']})` | Dashcam-Anzeige wie orig 55.4; Uhr laeuft ab t0 |
| `fadenkreuz({ziel:[x,y] /* oder t=>.. */, sperre:1.2, text:'112 MPH', weite:230})` | Sucher, wird bei `sperre` rot und schnappt zu |
| `blitzerfoto({tempo:112, limit:30, kennzeichen:'IM SLOW', ziel:[x,y,b,h], ort:'RT 9 CURVE', uhr})` | Blitzerfoto mit Rand und Korn. Dazu in der Szene `look:{...look, sat:.2, con:1.25}` und stehende Kamera |
Liegen ueber der Szene, aber unter den Untertiteln. Raumpunkt in Bildpunkte: `p.project(cam)`, `x=(p.x+1)*540, y=(1-p.y)*960`.

## 2. Requisiten
`const q = requisite('koffer', {art:'roll', mass:1}); scene.add(q); q.stelle({griff:1})`. Object3D, Ursprung unten Mitte, Vorderseite nach +z, echte Groesse; `mass` vergroessert. Bewegliche Teile ueber `q.stelle({...})` in jedem Bild (0..1).
- strafzettel{titel,betrag,farbe,kopf} geldschein geldbuendel{lagen}
- schild{text:'...'|[Zeilen], form: rechteck|tempo|stop|raute|rund|holz, w,h,farbe,schrift,hoehe:1.9,pfosten:true}; stelle{klapp,wackel}. tempo: text = Zahl
- klappstuhl{farbe}; stelle{geklappt}. stativkamera{art:'kasten'|'foto',hoehe}; stelle{blitz}, `.blitzOrt`. megafon
- schlauch{punkte:[[x,y,z]..],radius,kupplung}. verkaufstisch{text,w,tuch,dach:true}
- blumentopf{art:'blume'|'busch'}. kuchen{art:'pie'|'torte',text:['MY','HERO']}. kaffeetasse{text}; stelle{neig,voll}
- fernseher{art:'flach'|'roehre',w,bild:'test'|'aus'|Textur,schleife:true}. klavierfluegel (Spielzeug: `mass:.15`); stelle{deckel}
- golduhr{zeit}. uhrschachtel{zeit}; stelle{offen}. stoppuhr; stelle{sek}. hammer{klotz:true}. medaille{text}. pokal
- geigenkasten{inhalt:'kralle'|'geige'|null}; stelle{klick1,klick2,offen}, `.inhalt`. geige
- parkkralle{r:.34,breite:.24}: Ursprung = Radmitte, Scheibe nach +z; stelle{zu,schloss}. Am Wagen auf Radmitte, z = Aussenflanke
- faxgeraet{text:'APPROVED'}; stelle{papier: Laenge in m, tiefe: Tischhoehe, einzug}
- koffer{art:'akten'|'muster'|'roll',anhaenger:'ORD'}; stelle{offen} bzw. {griff}, `.innen`
- briefkasten{farbe,nummer,pfosten}; stelle{flagge,klappe}. muelltonne{art:'blech'|'rollen'}; stelle{deckel}. gartenzwerg{gesicht:'froh'|'schreck',jacke}
- hut{art:'polizei'|'zylinder'|'cap'} toupet hydrant kasse{anzeige}; stelle{lade}. stempel{text}

## 3. Ton
`src/<folge>.ton.json` schreiben, dann in `ton/`:  `python3 mischen.py <folge> --bild`
-> `<folge>.mix.wav` (48 kHz stereo, -14 LUFS, Spitze unter -1 dBTP) und Pegelbild `<folge>.mix.png` (weiss Stimme, orange Geraeusche). Stimme: `<folge>.stimme.wav` in ton/ oder src/. Dauer = Dauer der Stimmspur.
```json
[
 {"name":"stadtbett", "von":0, "bis":12.5},
 {"name":"regen", "von":39.2, "bis":"ende", "optionen":{"art":"autodach"}},
 {"t":0.05, "name":"reifenquietschen", "dauer":0.7, "pan":-0.3},
 {"wort":"smash", "versatz":0.1, "name":"glasbruch", "laut":0, "vorn":true},
 {"t":4.45, "name":"wusch"},
 {"t":31.2, "name":"motor", "dauer":2, "optionen":{"art":"sport","drehzahl":[[0,1000],[0.4,5200],[2,2500]]}},
 {"t":8.0, "name":"vorbeifahrt", "optionen":{"v":28,"von":-1}},
 {"t":11, "name":"sirene", "fern":0.7}
]
```
- `t` Beginn in s der Folge, oder `wort` (aus zeit.json; `nr`:2 = zweites Vorkommen, `ende`:true = Wortende) plus `versatz`. `auf:"spitze"` legt die lauteste Stelle auf t (bei wusch immer so: t = Mitte des Reissschwenks).
- Betten mit `von`/`bis` (`"ende"` erlaubt), Blenden `ein`/`aus`. Ein leiser Raumton liegt immer darunter.
- `laut` in dB gegen die Stimme (0 = gleich laut). Weglassen: passende Vorgabe je Klang. `pan` -1..1 oder [von,nach]. `fern` 0..1 = dumpf und hallig. `seed` = andere Fassung.
- Bei Sprache werden Geraeusche von selbst abgesenkt (mind. 4.5 dB unter der Stimme). `vorn:true` nimmt einen Schlag davon aus: sparsam, nur an Pointen und moeglichst in Sprechpausen.
- Faustregel Original: Umgebung sehr leise, 1 bis 2 klare Geraeusche je Satz, am Schnitt ein `wusch`, keine Musik.

Klaenge (Optionen):
**Auto** reifenquietschen(hoehe, ende halt|weich) bremsen(art scheibe|luft) aufprall(art leicht|blech|schwer|dumpf, glas 0..1) motor(drehzahl, art pkw|sport|alt|lkw, last, vorbei) vorbeifahrt(v, abstand, von, art) motorstart(klappt) tuer_auf tuer_zu(art auto|haus|blech) kofferraum(art zu|auf) hupe(art pkw|lkw|klein, mal) sirene(art heul|kurz|wechsel) rueckfahrpiepen wischer(takt) garagentor kette hubbrummen(hoch) feuerstoss
**Schlag, Bewegung** wusch(hoehe, von, nach) zischen schritte(n, tempo, boden asphalt|holz|kies|nass|wiese|fliesen) stempel hammer(n) plopp(hoehe) boing(hoehe) sturzpfeifen metallklaue(zaehne) klick magnet holzbruch blechtonne(n)
**Geld, Buero** geldrascheln(art schwall|zaehlen) papier(art blatt|knuellen|reissen|flattern|auf_tisch) kasse klingeln(f, n) telefon(art klassisch|handy|amt|summen|buero) tuerklingel faxgeraet drucker funkgeraet stoppuhr(rate, klick) kameraverschluss(n) kamerablitz(laden) aufladen
**Glas, Wasser** glasbruch(gross) wasserstrahl(druck) platschen(gross) tropfen dampf donner(fern)
**Betten** regen(art strasse|autodach|fenster, staerke) gemurmel(leute) vogelzwitschern(dichte) grillen stadtbett autobahnbett fahrgeraeusch raumton wind klangteppich
**Leute, Zeichen** applaus(leute) tada hund(n) kuss kirchenglocke klavier(f) klavierkrach geige(f, kratz)

Einzeln: `from geraeusche import klang; x = klang('aufprall', dauer=1.2, seed=3, art='schwer')` (numpy, 48 kHz, mono oder stereo). Anhoeren: `python3 geraeusche.py aufprall probe.wav`. `klang('regen', dauer=6)` ist eine nahtlose Schleife. Kennwerte aller Klaenge: `python3 geraeusche.py pruef`.
