# Andocken an die Figur (engine/mensch.js)

Die Beispiele wurden in `engine/test_mensch.html` ausgeführt; 'meineJacke' ist ein Platzhalter (getestet mit einem vorhandenen Teil), `netzTeil` lief nur über die eingebaute Kleidung. Aufnahme:
`NODE_PATH=$(npm root -g) node engine/schau2.mjs test_mensch.html 480x560 AUSGABEORDNER "name=>zeig(0,m=>{m.mimik({preset:'freude'});return kopf(m,.12,0,.62)})"`

Neue Dateien bitte als eigenes Modul anlegen (z. B. `engine/gesichter.js`), das `mensch.js` importiert und sich in die Verzeichnisse einträgt. `mensch.js` selbst muss dafür nicht geändert werden.

## 1. Gesichter

Ein Gesicht ist ein Satz `{Form: Gewicht}`. `FORMEN()` liefert alle Namen (966, davon Gesicht: `head/ eyes/ eyebrows/ nose/ mouth/ chin/ cheek/ ears/ neck/ asym/`).

```js
import {registriereGesicht, FORMEN, zufallsGesicht, Mensch} from './mensch.js';
registriereGesicht('Oma Erna', {'head/head-round':.8,'nose/nose-hump':.7,'chin/chin-width':-.4,'mouth/mouth-scale-horiz':.5});
new Mensch({gesicht:'Oma Erna', alter:72, frau:true});
new Mensch({gesicht:{'nose/nose-hump':.7}});   // direkt
new Mensch({gesicht:7});                       // feste Zufallsmischung Nr. 7 (oder registrierter Name '7')
```

- Kurzform ohne Richtung nehmen: `'nose/nose-hump'` mit −1…1 steuert die Gegenpaare (`-incr/-decr`, `-up/-down` …). `'eyes/eye-scale'` wirkt auf beide Seiten, `'eyes/l-eye-scale'` auf eine.
- Sinnvoll sind Gewichte bis etwa ±1. Der Grundstil (`STIL` in `mensch.js`, filmrealistisch: natürliche Maße, kleine Iris, Oberlid schneidet die Iris, eigene Kinderformen) kommt immer dazu; `stil:0` schaltet ihn ab, bis 1.5 verstärkt.
- Brauen sind Härchen aus `brauen.js` (Netz `m.teile.brauen`, Farbgrund `m.teile.brauengrund`, folgen der Mimik). `brauen` 1–12 wählt die Form aus `BRAUEN` (1–6 feiner, 7–12 kräftiger).
- Haut: `alter` steuert Falten und Altersflecken, `sommersprossen` die Tupfen. Muttermale entstehen fest aus Alter und Augenfarbe. Unter 14 Jahren wirken die Lachmuskeln schwächer, sonst wulstet die Wange.
- Haare: Atlas `straehnen_fein.png`; `FEIN` in `haare.js` regelt Kartenzahl und Breite aller Frisuren (mehr Karten = langsamer), `feinLagen` legt Flaum am Ansatz und fliegende Haare dazu. `lageBauen` teilt jede gekämmte Strähne in schmale Bänder (`faser` = Zielbreite, `fein:0` schaltet es je Lage ab); `sparsam` zeichnet aus der Entfernung nur die äußeren Bänder und lässt nur sie Schatten werfen.
- Scheitel: `teil` (Seitenlage in q-Maß) an einer Lage zieht den hellen Strich; `NAHT(x0)` deckt den Streifen daneben. Zöpfe kämmen mit `zuSeite`.
- Zähne und Zunge: `mimik.js` färbt sie um (Elfenbein, Mundtiefe dunkelrot). Untere Zahnreihe = Attribut `unten` (zusammenhängende Stücke), sie sinkt mit `jawOpen` über `m._kiU` (x Zähne, y Zunge). `STIL.weit` dämpft alle `eyeWide`, `m._eig` macht Lachen je Person und Seite 5–10 % verschieden.
- Schatten: `licht.js` verteilt die PCSS-Proben auf 2x2 Bildpunkte; Haut (`streuLicht`, Kennzeichen `EIGENMITTEL`) und Haar (`ruhigerSchatten`) mitteln selbst darüber, alle übrigen Stoffe in `getShadow` (`ST_STOFF`). Haarmaterial setzt `HAARKARTEN` und kommt mit weniger Proben aus. Beim Zusammenführen `licht.js`, `haut.js` und `haare.js` nur gemeinsam übernehmen.
- Weitere Regler für Typen: `alter` (Jahre), `muskel` 0–1, `gewicht` 0–1, `herkunft:[europa,asien,afrika]`, `koerper:{Form:Gewicht}`, `brauen` 1–12, `wimpern` 1–4, `sommersprossen`, `stoppel`, `lippenfarbe`, `lippenstaerke`, `brauenfarbe`, `bart:'voll'|'kurz'|'schnauz'|'kinn'`, `brille:true|Farbe`.

## 1b. Die 60 Personen, Frisuren, Bärte (gesichter.js, haare.js)

```js
import {Mensch, GESICHTSLISTE, HAARLISTE, BARTLISTE} from './mensch.js';
new Mensch({gesicht:17});                       // Nummer 0–59
new Mensch({gesicht:'Mirela', haar:'zopf', oben:'#224466'});  // Name; jede Option überschreibt die der Person
new Mensch({haut:'hell', haarfarbe:'#7a4a22'}); // ohne gesicht: fest gewähltes passendes Gesicht
new Mensch({gesicht:false});                    // Grundgesicht ohne Eigenheiten
new Mensch({haar:'wellen', haarfarbe:'#a8672c', haarspitzen:'#e0b070', graue:.3, haarlaenge:.8, hut:true, bart:'voll', bartfarbe:'#5a3a20'});
```

- `GESICHTSLISTE` = `[{nr,name,text,frau,alter}]`. Eine Person bringt Gesicht, Alter, Größe, Statur, Haut, Augen, Frisur, Bart, Brille und Oberteilfarbe mit.
- Ohne `gesicht` entscheiden `haut, haarfarbe, auge, groesse, alter, frau`. Sind davon weniger als drei angegeben, zählen auch Frisur, Bart, Brille und Statur mit, bei sehr wenigen Angaben sogar die Kleidung. Gleiche Optionen = immer derselbe Mensch; soll jemand sich umziehen und derselbe bleiben: `gesicht` angeben. Nummern außerhalb 0–59 ergeben ohne Meldung ein erzeugtes Gesicht, unbekannte Namen einen Fehler. Zwei Leute mit denselben Werten im selben Video: `gesicht` angeben.
- `haar`: kurz scheitel rueck tolle undercut stoppeln igel strubbel pilz geheimrat kranz kraus afro locken lockenoben pixie bob bobpony schulter lang langpony seitlang wellen langlocken naturlang zopf zopftief dutt dutttief maennerdutt flechtzopf zoepfe schwaenzchen afrodutt rastas glatze.
- `bart`: voll kurz lang schnauz kinn henri anker kotelett zwirbel dreitage. Bärte folgen der Mimik.
- `hut:true` (oder Höhe in Kopfkoordinaten, Standard .052) lässt die Haare über der Hutkante weg und drückt sie darunter an; hohe Dutts und Zöpfe wechseln zu einer flachen Frisur. Bei Helm, Mütze, Hut immer setzen.
- `graue` 0–1, `haarlaenge` Faktor, `gummi` Farbe des Haargummis, `ansatz:{stirn,ecken,nacken,kotelett,spitz}` verschiebt den Haaransatz (dm).
- Prüfseite: `engine/test_gesichter.html` (`bogen([0,1,2],['vorn','halb','profil'],{sp:3})`).

## 2. Mimik

Fertige Ausdrücke, Übergänge, Lippenbewegung und Gesten: `KATALOG_SCHAUSPIEL.md`.

```js
import {MIMIK, MIMIKNAMEN} from './mensch.js';      // 52 ARKit-Namen
MIMIK.set('skeptisch', {browOuterUpLeft:1, browDownRight:.8, mouthPress:.4, mouthLeft:.3});
m.mimik({preset:'skeptisch', staerke:.8, offen:.2, lid:m.blinzeln(t)});  // Preset + alte Regler mischen sich
m.mimik({offen:.4, regler:{mouthFunnel:.5}});
m.regler({jawOpen:.4, mouthSmileLeft:.5});           // setzt alles neu
m.regler({eyeBlinkLeft:1}, {dazu:true});             // addiert zum Bisherigen
```

- Namen ohne `Left/Right` gelten für beide Seiten (`mouthSmile`). Unbekannte Namen werfen einen Fehler.
- `eyeLook*` dreht nur die Lider mit; die Augäpfel drehen über `mimik({blick:[x,y]})` oder `schau(ziel)`.
- `mouthClose` wirkt nur bis zur Höhe von `jawOpen` (sonst überkreuzen sich die Lippen). `eyeSquint` wird bei geschlossenem Lid zurückgenommen.
- `mimik()` und `regler()` ersetzen sich gegenseitig: je Tick genau eines als Grundlage aufrufen, danach nur mit `dazu:true` ergänzen.
- Vorhanden: neutral, freude, lachen, trauer, wut, angst, ueberraschung, ekel.

## 3. Gesten

```js
import {GESTEN} from './mensch.js';
GESTEN.set('daumenhoch', (m,t,u,op) => {
  m.hand('r', m._p(-.2,1.3,.38), {finger:m._r_(.5,0,.9), flaeche:m._r_(.9,0,-.5)}).finger('r', 1, {dau:-.6});
});
m.stehen(t); m.geste('daumenhoch', t, u);
```

- `m._p(x,y,z)`: Punkt in Figurkoordinaten (wird mit Größe, Ort, Drehung umgerechnet); `m._r_(x,y,z)`: Richtung in Figurkoordinaten. Nur diese benutzen, dann passt die Geste zu jeder Größe und Drehung.
- Reihenfolge je Tick: erst `stehen/gehen/sitzen/pose`, dann `hand`, `finger`, `schau`, `mimik`. Rumpf nach der Hand zu bewegen verschiebt die Hand.
- `finger(n, w, {zei,mit,rin,kle,dau,spreiz})`: 0 gestreckt, 1 Faust; `dau` negativ = Daumen abgespreizt; `spreiz` −1…1.
- `hand(..., {schulter:0})` hält die Schulter ruhig. Ziel ist das Handgelenk. Unerreichbare Ziele: Schlüsselbein geht mit, danach eine Meldung in der Konsole.

## 4. Kleidung, Haare, Zubehör

```js
import {ladeTeil, teil, stoffMat, HAARTEILE, KOERPERDATEN} from './mensch.js';
await ladeTeil('bob02');                       // aus daten/mensch/teile, erzeugt mit werkzeug/teile.py
new Mensch({haar:'bob02'});                    // jeder geladene Name geht als haar
HAARTEILE.pagenkopf = 'bob02';                 // kurzer Name (Teile vorher laden; Standardfrisuren: Abschnitt 1b)

const m = new Mensch({kleidung:false, frisur:false});           // nackter Körper als Unterlage
m.teilAnpassen('jacke', 'meineJacke', material, {fein:1, abstand:.002});
m.teilAnpassen('haar', teil('bob02'), material, {amKopf:true, fein:1});
m.verdecke([v => KOERPERDATEN.pos[v*3+1] > .3 && KOERPERDATEN.pos[v*3+1] < 5]);  // Haut darunter ausblenden
m.entferne('jacke');
```

- `teilAnpassen` bindet ein MakeHuman-Teil an die aktuelle Körperform: Versatz, Skin-Gewichte und Mimik kommen mit. `fein:1` = eine Glättungsstufe, `amKopf` = folgt nur dem Kopf und skaliert mit ihm, `mimik:false` für Teile fern vom Gesicht.
- `verdecke(liste)` ersetzt die bisherige Liste. Die Funktion bekommt die Nummer eines Körperpunkts; `KOERPERDATEN.pos` liegt in dm, Nullpunkt etwa Beckenhöhe. Wer eigene Kleidung baut, nimmt `kleidung:false` und verdeckt selbst. Funktionen mit gleichem Text, aber anderen Außenwerten brauchen ein eigenes `fn.key`, sonst greift der Zwischenspeicher.
- Eigene Netze mit Skin-Attributen: `m.netzTeil(name, geometrie, material, {amKopf})`.
- Starres Zubehör: an `m.kopf` (Ursprung Kopfmitte, Schädelradius etwa .1), `m.griff('r')` (Handknochen) oder einen Knochen `m.k.*` hängen. Hut-Beispiel: Zylinder r=.115 bei `position.y=.13` sitzt.
- Teilnamen in `m.teile`: gesicht, haut, hand_l, hand_r, zaehne, zunge, brauen, wimpern, oben, unten, schuhe, sohle, haar. Zusätzlich `m.gesicht`, `m.haar`, `m.brauen`, `m.augen`, `m.skelett`.
- Eigene Shader: Skinning läuft über einen ausgetauschten Baustein in `figur_skelett.js`. `onBeforeCompile` darf ergänzen, aber `<skinning_vertex>`/`<skinbase_vertex>` nicht ersetzen.
- Entfernungsstufe: Teile mit `index.teil=[fein,grob]` wechseln unter `DICHTE.kopfPixel` (Kopfhöhe im Bild) auf das grobe Netz. Wer `geometry.index` ausliest, nimmt nur `index.array.subarray(0, index.teil[0])`.

**Neue Kleidung (Standard):** `new Mensch({outfit:'anzug', farben:{anzug:'#5a2430'}, hut:'melone', brille:'horn'})`, frei kombinierbar mit `teile:[…]`. Alle Namen, Farbrollen und Bilder in `KATALOG_KLEIDUNG.md`. Alte Farbangaben (`oben, unten, hose, rock, jacke, schuhe`) ziehen die neuen Stücke an, `kleidung:'alt'` die Übergangskleidung, `kleidung:false` nichts.

## 5. Umstellung von v1

- Unverändert: Konstruktor-Optionen, `pose stehen gehen sitzen hand fuss finger schau blinzeln griff handpunkt _p`, `m.kopf`, `m.k`, `m.fak`, `hautMat`, `stoffMat`.
- `m.k` hat mehr Knochen (74): Schlüsselbein `sb_`, Schulterblatt `sg_`, Verdrehungsknochen, Finger, Zehen, zweiter Halsknochen `hals2`.
- `teile.oben` und `teile.haut` sind Skin-Netze in Ruhelage: Punkte liegen in Figurkoordinaten der Ruhehaltung, nicht in der Pose. Alte Szenen, die daraus Mäntel berechnen, einzeln prüfen.
- Neu: `barfuss:true` (oder `schuhe:false`) mit echten Zehen, `sohle:'#farbe'`. `m.scale.multiplyScalar()` wird in der IK berücksichtigt.
- Alte Fassung zum Vergleich: `engine/mensch_v1.js`.
