# Innenräume (`orte_innen.js`) – Gebrauchsanleitung

Alles kommt aus **einer** Datei: `import { buero, gericht, wohnzimmer, cockpit, papierwelt, nahaufnahme, fotowand, faxgeraet, zeichne, teile, ... } from './orte_innen.js'`.
Lauffähiges Beispiel mit sechs Räumen: `src/innen_beispiel.js`. Testbilder ohne eigenen Code: Szene `innen_schau` (Abschnitt 10). Übersicht aller Räume: `schau_innen.jpg`.

## 1. Grundmuster (gilt für jeden Raum)
```js
import { folge, Kamera, klemm, weich } from './folge.js';
{ id: 'amt', ab: 0, bau(R) {
    const o = buero(R, { art: 'versicherung' }), cam = new Kamera();
    const f = /* eure Figur */; f.position.set(...o.punkte.sitz); o.gruppe.add(f);
    return { ...o, cam, zeige(t) {                       // eigenes zeige überschreibt o.zeige
      cam.stelle([[0, ...o.kameras.weit], [1.2, ...o.kameras.nah]], t);   // erst Kamera
      o.zeige(t, cam, { klapp: klemm((t - 1.2) / 0.3) });                 // dann Raum
    } };
} }
```
Rückgabe jedes Raums:
- `scene`, `gruppe` (hier Figuren und Requisiten einhängen), `look` (**immer mitgeben**, sonst bleiben Farbwerte der vorigen Szene stehen), `teile` (Einzelobjekte), `U` (Lichtregler, für eigene Requisiten: `teile.stoff(farbe, o.U)`).
- `punkte` = Orte `[x,y,z]`. „sitz/huefte“-Punkte sind die **Hüfte** der sitzenden Figur, Punkte mit y = 0 der Boden unter den Füßen.
- `kameras.X = [ort, ziel, brennwinkel]`, passend für `cam.stelle([[zeit, ...o.kameras.X]], t)`. Alle für Hochformat 9:16 eingerichtet.
- `zeige(t, cam, z)` setzt den Zustand. Alles hängt nur von `t` und `z` ab. Fehlende Werte in `z` = Ruhezustand. `cam` mitgeben (Regen folgt ihr).
- Alle Fortschrittswerte laufen 0..1, wenn nichts anderes dasteht. Zeiten in Sekunden, Längen in Metern.
- `stimmung`: Zimmer `'tag' | 'abend' | 'nacht' | 'regen'`; Cockpit dagegen `'day' | 'dusk' | 'rain'` (wie `world.js`).

**Zeichenfunktionen**: Bildinhalte sind überall `(c, w, h, k) => {...}` (Canvas 2D, Breite, Höhe, k = Schlüssel/Fortschritt). Fertige siehe Abschnitt 8. Texte in den Bildern Englisch.

## 2. `buero(R, { art, stimmung, ... })`
`art`: `'versicherung'` (Vorgabe), `'rathaus'`, `'dmv'`, `'arbeitszimmer'` (Vorgabe Nacht). Der Mann am Tisch sitzt bei x = 0, z = 0 und schaut nach +z; Fenster mit Hochhäusern hinten rechts, Holzwand hinten links.

| Option | Bedeutung |
|---|---|
| `schild: {zeilen, von, nach, stellen}` | goldenes Klappzahlen-Schild; `false` = weg. z. B. `{zeilen:['CARS TOWED','TODAY'], von:9, nach:10, stellen:2}` |
| `plakette: ['CITY HALL','LOST & STOLEN']` | Messingschild am Tisch, `null` = weg |
| `bild: (i) => zeichenfunktion` oder `bilder: [fn, ...]` | Inhalt der gerahmten Bilder (`zeichne`/`teile.unfallBild`, `teile.omaBild(i)`, `teile.portraet({figur})`) |
| `raster: [spalten, reihen]` | Bilderanzahl (dmv: 6 x 6, alle Oma + Auto) |
| `akten: n` | Höhe des Aktenstapels |
| `tafel: fn` | Kreidetafel an der Wand (rathaus: `liste("IN DALE'S TRUNK", ['TV','WATCH'], {haken:true})`; arbeitszimmer: Vorgabe `teile.formeln`) |
| `nummer: '847'` | dmv: Leuchtanzeige NOW SERVING; später `o.teile.nummer.userData.setze('848')` |
| `notiz: (c,w,h,u)=>…`, `medaille: fn` | arbeitszimmer: rechte Notizbuchseite (Vorgabe `bleistift90` schreibt „90“), Medaille als Untersetzer |

`zeige(t, cam, z)`: `klapp` 0..1 (Zahl fällt um: `von` → `nach`, beide auch in `z` änderbar), `hoerer` 0..1 (Hörer hebt ab, Spiralkabel folgt), `hoererZiel:[x,y,z]`/`hoererDreh` (vom Telefon aus; Vorgabe = rechtes Ohr), `bilder: n` (nur n Bilder hängen, Kommazahl = letztes fliegt gerade ein), `durchbiegen` 0..1, `modell` 0..1 (rathaus: Kofferraum des Holzautos klappt auf). Arbeitszimmer: `lampe` 0..1, `notiz` 0..1 (schreibt), `tasseHoch` 0..1.
Kameras: `weit, nah, sehrnah, wand, tisch, schulter, schild`; arbeitszimmer: `weit, nah, buch, medaille, tafel`.
Punkte: `sitz, kopf, besucher, tischkante, tischmitte, telefon, ohr, schild, wand, assistent`.
```js
const o = buero(R, { art: 'dmv', bild: (i) => teile.omaBild(i), schild: { zeilen: ["GRANDMA'S", 'CARS'], von: 39, nach: 40, stellen: 2 } });
o.zeige(t, cam, { bilder: 30 + t * 4, durchbiegen: weich(3, 4, t), klapp: klemm((t - 2) / 0.3) });
```

## 3. `gericht(R, { stimmung, schrift, richter, karte, hutbaum, look })`
Richter hinten (z = −3.2, schaut nach +z), Zeugenstand rechts, Bank für neun Polizisten links, Angeklagter vorn in der Mitte, Flügeltür bei z = 6.4.
- `schrift` (Wandschild, Vorgabe `COUNTY COURT`), `richter` (Messingschild), `karte: {titel, name, n, von, fuss}` = Stempelkarte auf dem Pult („9 von 10, 10th VISIT FREE“), `hutbaum: false` = weg.
- `zeige`: `schlaege: [2.8, 3.2]` (Zeiten, zu denen der Hammer **aufschlägt**; er holt 0.32 s vorher selbst aus, Akten hüpfen mit) oder `hammer` 0..1 von Hand; `karte: 9` (Anzahl Haken); `tuer` 0..1 (hell dahinter); `uhr: 9.25` (Stunden).
- Punkte: `richter`, `hammergriff` (Ort für die Hand), `zeuge` + `zeugeDreh`, `angeklagter` (stehend), `angeklagterSitz`, `polizisten[0..8] = {p, dreh, stehend}`, `tuer`, `gang`, `tischplatte`, `hutbaum` (neun Hutplätze: `o.teile.hutbaum.userData.haken`).
- Kameras: `richter, richternah, untersicht, weit, polizisten` (alle neun im Bild)`, bankfront, angeklagter, zeuge, hammer, karte, tuer`.
```js
const o = gericht(R, { karte: { name: 'DALE', n: 9 } });
o.punkte.polizisten.forEach((e, i) => { const f = polizist(i); f.position.set(...e.p); f.rotation.y = e.dreh; o.gruppe.add(f); });
o.zeige(t, cam, { schlaege: [1.0, 1.5], karte: t > 2 ? 10 : 9 });
```

## 4. `wohnzimmer(R, { stimmung, aussen, tv, rahmenbild, leiter, tapete, vorhang, sofa, hinter })`
Sofa vor der Rückwand, darüber gerahmter erster Strafzettel mit Bilderlampe, Fenster zur Straße rechts, Röhrenfernseher rechts vorn, Stehlampe links. Vorgabe `'abend'`.
- `zeige`: **`tapete` 0..1** (Strafzettel fliegen an: erst um den Rahmen, dann Wände, Decke, zuletzt Sofa, Lampenschirm, Fernseher), **`abziehen` 0..1** (letzte Bahn rechts neben dem Sofa rollt sich von oben ab, darunter kahler Putz; `hinter: (c,w,h)=>…` malt etwas darauf), `tv: schluessel` (geht an die Fernseh-Zeichenfunktion), `tvHell`, `lampe` 0..1.
- `aussen`: Gruppe oder `(scene) => gruppe`, steht dann auf der Straße vor dem Fenster (z. B. Abschleppwagen, längs x).
- `tapete: ['#cfe0d2','#b9d2c4','#e0a24a']` Farben der alten Tapete; `leiter: true` Trittleiter; `sofa: {farbe}`.
- Kameras: `weit, total` (mit Fernseher)`, sofa, nah, wand, decke, fernseher, fenster, rahmen, bahn`. Punkte: `sofa, sofaLinks, sofaRechts, stehen, amFenster, rahmen, bahnOben, bahnUnten, fernseher, strasse, tischplatte`.
```js
const o = wohnzimmer(R, { tv: (c, w, h, k) => { teile.malOrt(c, w, h, 'abend'); teile.text(c, k, w / 2, h / 2, { g: 90, c: '#fff' }); } });
o.zeige(t, cam, { tapete: weich(0.5, 3, t), tv: t < 2 ? 'NEWS' : 'BREAKING' });
```

## 5. `cockpit(R, { typ, blick, stimmung, ... })`
Echter Innenraum mit Straße davor. Achsen wie Auto: **+x vorn, y oben, Fahrer bei z = −0.38**. Eigene Teile im bequemeren Fahrersystem (x rechts, y oben, z nach hinten) mit `ort(x, y, z)` umrechnen.
- `typ`: `'limo'` (rot, bordeaux Sitze, Holz), `'hell'` (weißer Wagen mit Airbag), `'sport'` (dunkel, grüne Nähte), `'kombi'` (alt, beige Punktpolster), `'taxi'` (gelb, Vinyl, riesiger Kilometerzähler, Taxameter, Abreißkalender).
- `blick`: `'seite' | 'fahrer' | 'vorn' | 'tacho' | 'zaehler' | 'dashcam' | 'gesicht' | 'rueckbank' | 'beifahrer'`. **Beim Bau den Blick angeben, den die Einstellung benutzt**: `seite` nimmt Beifahrertür und -lehne weg, `fahrer/tacho/zaehler/dashcam` nehmen den Fahrersitz weg (dann auch keine Fahrerfigur einsetzen, nur Hände).

| Option | Bedeutung |
|---|---|
| `farbe`, `farben: {dach, dash, band, sitz, einsatz, boden, rad, haube…}` | Motorhaube bzw. einzelne Farben |
| `aussen` | Gruppe, `(scene, k) => gruppe` oder `null`; Vorgabe `highway(stimmung)`. `z.strecke` schiebt sie nach hinten |
| `welt: {scene, k}` | in eine vorhandene Außenszene einbauen (k = Rückgabe von `sky()`) |
| `handy: {wo:'sitz'|'ablage'|'halter'|'armatur', uhr:'10:24', zeilen:[…], zeichne:fn}` | `null` = weg |
| `anhaenger` | `'dollar'|'baum'|'zwerg'|Object3D|null` am Spiegel |
| `dashcam: true` | Kästchen mit Klebeband an der Scheibe; `sitzablage: Object3D` auf den Beifahrersitz; `tasse: true`; `tablet`; `warnung` |
| `offen: 'rechts'|null` | Beifahrerseite wegnehmen/zeigen, auch später `o.oeffne('rechts')` |

`zeige(t, cam, z)`: `tempo` (Meilen, Nadel), `drehzahl`, **`km`: Zahl oder Funktion `(t) => stand`** (Rollen drehen echt mit Übertrag, auch **rückwärts und negativ** mit Minuszeichen; bei hoher Geschwindigkeit verwischen sie von selbst, dafür die Funktionsform nehmen), `strecke` (gefahrene Meter), `lenk` (Bogenmaß, + = rechts), `gas`, `bremse`, `regen` 0..1 (Tropfen auf der Scheibe), `wischer: 1`, `wischPeriode`, `riss` 0..1 und `rissOrt:[0..1,0..1]`, `airbag` 0..1 (typ hell oder `airbag:true`), `warnung: 'CHECK AIRBAG'`, `gang`, `tank`, `temp` 0..1, `pendel:[vor,seit]`, taxi: `fare: 9.4`, `kalender: 309` (Kommazahl blättert), `led` (Dashcam-Licht), `nick`, `hub` (Wagen wippt), `hell` (Innenlicht, ca. 0.3..0.9).
Kameras: `seite, seiteNah, fahrer, tacho, zaehler, vorn, dashcam, gesicht, rueckbank, beifahrer`. Punkte: `huefte, kopf, beifahrer, rueckbank, gas, bremse, lenkrad, seitenfenster, scheibe, dashcam, spiegel, tacho, ablage, haube`, Hände am Lenkrad: `o.punkte.haende(lenk) → [links, rechts]`.
```js
const o = cockpit(R, { typ: 'limo', blick: 'seite', stimmung: 'day' });
fahrer.position.set(...o.punkte.huefte); fahrer.rotation.y = 0.35; o.gruppe.add(fahrer);   // 0 = zur Beifahrerseite, PI/2 = Fahrtrichtung
o.zeige(t, cam, { tempo: 62, strecke: t * 28, lenk: Math.sin(t) * 0.1 });
// Kilometerstand läuft rückwärts ins Minus
const x = cockpit(R, { typ: 'taxi', blick: 'zaehler', handy: null });
x.zeige(t, cam, { tempo: 40, strecke: -t * 20, km: (q) => 60 - q * 40 });
```
Dashcam-Aufnahme: `blick:'dashcam'` plus eure Einblendung „REC“; Fahrer von vorn durch die nasse Scheibe: `blick:'vorn', dashcam:true, stimmung:'rain'`; Sonne nach dem Regen: `stimmung:'day'` und `regen: 0.15`.

## 6. `papierwelt(R, { daten, sturz, ... })`
Faxbogen als Landschaft (Spielzeugmaß): Kilometerkurve als stehende Straße, Schilder je Jahr, senkrechte Klippe, unten Omas Rasen. Vorn auf dem Blatt die Tabelle.
- `daten: [[0,0],[1,41000],[2,98000],…]`, `sturz: 9000`, `titel`, `kopf`, `zeilen: [['STATION','MILES'],…]` (letzte Zeile rot), `schilder: [['1 YEAR','41,000'],…]`, `rasenschild: [zeile1, zeile2]`, `stempel: [{text,x,z,dreh,b}]`, `fax: true` (Riesen-Faxgerät hinten), `zeichne:(c,w,h,{mx,mz})` (selbst aufs Blatt malen).
- **Fahrt**: `o.kurve(s)` → `{p, winkel, wert}`; s = 0..`o.schritte` auf der Straße, danach bis `o.laenge` der Sturz. Auto: `position.set(...k.p); rotation.z = k.winkel;` echtes Auto auf ca. `scale 0.12` verkleinern (Straße 0.74 breit). `o.mitfahrt(s, {ab, hoch, seite, fov})` liefert die Verfolgerkamera `[ort, ziel, fov]`.
- `zeige`: `wachstum` 0..1 (Kurve wächst, Schilder klappen hoch, bei 1 stehen Klippe und Rasen), `druck` 0..1 (Text erscheint zeilenweise), `stempel: [u0,u1,…]` je 0..1 (0.5 = Aufschlag, danach Abdruck).
- Kameras: `weit, ueberflug, tabelle, klippe, gipfel, sturz, rasen`.
```js
const s = t * 1.6, k = o.kurve(s); taxi.position.set(...k.p); taxi.rotation.z = k.winkel;
cam.stelle([[0, ...o.mitfahrt(s)]], 0, { wackeln: 0 }); o.zeige(t, cam, { wachstum: (s + 0.4) / o.schritte });
```
`faxgeraet(o.U, { bogen: zeichne.… | faxbogen({kopf, an, von, zeilen, bild}) })`: beiges Gerät, 0.42 m breit, für Kofferraum oder Tisch; `g.userData.setze({ papier: 0..1, blinkt: 0..1 })`. `holzstempel(U)`: `userData.setze(u)`.

## 7. `nahaufnahme(R, { was, inhalt, ... })` und `fotowand(R, {...})`
`was`: `'strafzettel' | 'foto' | 'quittung' | 'notiz' | 'karte' | 'eigen'` (dann `zeichne`, `b`, `h`). `inhalt` = Optionen der Zeichenfunktion (Abschnitt 8).
- `haltung: 'hand'` (Vorgabe: zwei Tuschehände, unscharfer Grund; `haende: 1` eine, `false` keine) oder `'tisch'` (Blatt liegt auf Holz; `unterlage:{farbe, holz}`, `dazu:[Object3D]`).
- `grund`: `'strasse'|'rasen'|'stadt'|'abend'|'nacht'|'warm'` oder eigene Zeichenfunktion; `grundAuto: false`, `grundFarbe`; `stimmung`.
- `stift: true` Bleistift, folgt bei `'notiz'` von selbst der Handschrift.
- `zeige`: `inhalt` (Schlüssel/Fortschritt für die Zeichenfunktion), `rein` 0..1 (Blatt kommt von unten), `dreh`, `wackel`, `stift:[x,y]` in Blattanteilen oder `null`, `schreibt: true`.
- Kameras: `gerade, schraeg, nah, oben, weit`.
```js
const o = nahaufnahme(R, { was: 'foto', stimmung: 'regen', inhalt: { bild: zeichne.blitzfoto({ schild: '30' }), tempo: '112 MPH', unten: 'im slow' } });
const n = nahaufnahme(R, { was: 'notiz', haltung: 'tisch', stift: true, inhalt: { zeilen: ['312,000 - 9,000', { t: '= 303,000', unter: true }] } });
n.zeige(t, cam, { inhalt: klemm(t / 2), schreibt: true });
```
`fotowand(R, { spalten: 8, reihen: 5, bild: (i) => fn, tafel: (i) => '#' + (i+1) })`: `zeige` mit `bilder: n` (Kommazahl = letztes fliegt ein) und `durchbiegen` 0..1; Kameras `weit, gleiten, letztes`.

## 8. Fertige Zeichenfunktionen
`zeichne.` … jeweils `(optionen) => (c, w, h, k)`:
- `strafzettel({farbe, kopf, amt, nr, felder:[['PLATE','PAYLTR'],…], betrag, stempel:'VOID', foto:fn})`, k = Schreibfortschritt
- `foto({bild, zeit, tempo, unten, sw})`, `blitzfoto({farbe, art, schild, uhr, kennzeichen})`, `quittung({laden, zeilen, summe, fuss})`, `stempelkarte({titel, name, n, von, fuss})`
- `rechnung({zeilen, farbe})` (Notizblock, k = Fortschritt; Zeile = Text oder `{t, unter, rechts, farbe}`), `huegelskizze({v:20|50, zeile:'90 = ?'})` (k = Fahrt; ab 50 hebt das Auto ab)
- Direkt: `hand(c, 'TEXT', x, y, höhe, {u, farbe, a})` Handschrift (nur Großbuchstaben, Ziffern, `.,-+=×/?!:$'→✓%`), `stempelbild(c, x, y, breite, 'PAID')`

`teile.` …: `malFigur(c, x, bodenY, höhe, {hemd, haar, gesicht:'froh'|'aua'|'cool'|'muede'|'ernst', arme:'runter'|'winkt'|'jubel'|'huefte'|'hals', brille:'sonne'|'rund', hut, kleid, dutt})`, `malAuto(c, x, bodenY, länge, {art:'limo'|'kombi'|'sport'|'taxi', farbe, kaputt, spiegel:-1})`, `malOrt(c, w, h, ort)`, `text(c, s, x, y, {g, f, b, c, a, max})`, `omaBild(i)`, `unfallBild({ort, farbe, figur})`, `portraet({figur})`.

## 9. Einzelteile für eigene Szenen
Alle nehmen als erstes `U` (= `o.U`): `schreibtisch, chefsessel, modellauto (0.33 m, userData.klappe(u)), spielfluegel, fahne, notizbuch, sofa, fernseher, stehlampe, trittleiter, richterhammer, faxgeraet`; `teile.telefon, teile.aktenstapel, teile.klappschild, teile.rahmen, teile.tasse, teile.kreidetafel, teile.buecherregal, teile.gelenklampe, teile.belegspiess`. Ohne `U`: `rundinstrument({art:'tacho'})`, `zaehlwerk({stellen:6, b:0.05, h:0.085})` (je `userData.setze(wert)`), `handy(zeichenfunktion)`, `nummernanzeige('847')`, `anzeige(b, h, fn)`.
Maßstab: Köpfe der Figuren sind 0.46 m breit, darum Sitze, Pulte und Abstände (0.66 m je Polizist) entsprechend groß.

## 10. Testbilder und Fallen
```
cd src; python3 bild.py $PWD innen_schau 1,2 aus.jpg --q "s=buero&art=rathaus&k=weit&st=abend"
  s=cockpit&typ=kombi&k=vorn&st=rain&wi=1   s=gericht&k=polizisten   s=wohn&k=weit&u=0.5   s=wohn&k=bahn&u=1&a=0.5
  s=papier&k=fahrt&sp=3   s=nah&was=foto&grund=stadt   s=nah&was=notiz&tisch=1   s=fotowand   s=fax
```
- Der Query-Parameter `w` gehört `page.html` (Renderbreite), nicht für Eigenes nehmen.
- Zwei Blickrichtungen desselben Wagens = zwei `cockpit()`-Aufrufe in zwei Einstellungen.
- Aufbau eines Raums dauert 1 bis 3 s, ein Bild in 1080 x 1920 ca. 1 bis 1.6 s. Mit vielen Figuren im Gericht mehr.
- `strecke` mit der Vorgabestraße (520 m lang): Blick nach vorn nur etwa **−150 bis +120** benutzen, sonst sind Bäume und Straße zu Ende; Blick nach hinten (`vorn`, `gesicht`) −120 bis +150. Lange Fahrten also bei `strecke: -150 + ...` beginnen, das reicht für rund 9 s bei 30 m/s.
- Autos und andere Fahrer vor der Scheibe: in `aussen` einhängen oder direkt in `o.scene` (Fahrbahn y = 0, Fahrtrichtung +x).
- `kameras` sind normale Arrays: eigene Einstellungen am besten daraus ableiten, z. B. `[[x + 0.2, y, z], ziel, fov - 6]`.
