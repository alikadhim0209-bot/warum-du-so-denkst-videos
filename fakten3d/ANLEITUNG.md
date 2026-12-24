# Fakten-Shorts in 3D: Bauanleitung

20 deutsche Kurzvideos (1080×1920, 30 fps, 29–40 s). Drehbuch und Stimme sind fertig; pro Video fehlt nur **`videos/<id>/szene.js`**.
Vorbild fürs Handwerk: `videos/11-gullydeckel/szene.js` (zuerst lesen, dann die Bilder dazu rendern und anschauen).

## Einrichten (einmal pro Container)
```
cd fakten3d/engine && npm i && cd .. && pip install -q numpy scipy pillow
```
Chromium/Playwright und ffmpeg sind schon da.

## Ablauf pro Video
1. `skripte.json` → `<id>` lesen: `skript`, `aenderungen` (Bildhinweise der Faktenprüfung **beachten**), dazu `videos/<id>/timing.json` (Satznummern, Wortzeiten).
2. Bildplan: 8–12 Szenen, jede 1,5–4 s. Jedes Bild zeigt **genau das, was gerade gesagt wird**.
3. `szene.js` schreiben.
4. `node engine/render.mjs <id> --bilder szenen --aus <ordner>` → `bogen.jpg` und einzelne Bilder **wirklich ansehen**. Fehler beheben, wiederholen (3–5 Runden sind normal). Einzelne Zeiten: `--bilder 0.1,3.2,7`.
5. Bewegung prüfen: dichte Zeiten einer Szene rendern (z. B. `--bilder 3.0,3.2,3.4,3.6,3.8`).
6. `node engine/render.mjs <id> --film` (im Hintergrund, ca. 5 min bei 4 Kernen, macht nach Abbruch weiter; nach Änderungen `--neu`) → `fertig/<id>.mp4`. Nie zwei Filme gleichzeitig rendern.

## Qualitätsregeln
- **Hook**: Bild 0,0 s zeigt schon die Sensation in Bewegung, kein ruhiger Aufbau.
- Untertitel liegen bei 66 % Höhe. Gesichter, Hände und das Erklärobjekt gehören ins **obere 60 %** (Kameraziel eher tief setzen). Eigene Schrift im Bild nur kurz (Zahl, Maß), nie im Untertitelband, nie abgeschnitten.
- Hauptobjekt groß: mindestens halbe Bildbreite. Viele Nahaufnahmen, Querschnitte, Röntgenblicke. Farbig, hell, klare Silhouette.
- Kein leerer Hintergrund bei Alltagsszenen (Raum, Straße, Natur). Für Erklärungen `b.studio(farbe)`.
- Immer Bewegung: Kamera und Objekt. Harte Schnitte.
- Nichts schwebt, nichts durchdringt sich, niemand geht durch Wände. Finger berühren, was sie halten (nah prüfen!); Arme nicht durch den Körper. Kopf max. 70° drehen.
- Jede Person hat ein eigenes Gesicht, passende Kleidung zu Beruf, Ort, Zeit. Frauen haben lange Haare.
- Tiere, Maschinen, Körperteile: anatomisch/technisch richtig (Zehenzahl, Schnabelform, Streifen …). Organische Formen mit `sdf` bauen (`netz` + `smin`), nicht aus Kugeln stapeln.
- Eigene Bildideen. Keine Szenen, Figuren oder Gags aus fremden Videos nachbauen. Keine echten Markenlogos.
- Nichts Blutiges, Verletzungen nur andeuten.
- Behauptungen im Bild (Zahlen, Größen) nur, wenn sie in Skript oder Quellen stehen.

## Vertrag von szene.js
```js
import {T,V,kf,lerp,clamp,stufe,raus,rein,feder,zufall,rausch} from 'fakten3d';
import {Mensch} from 'mensch';
import {netz,smin,smax,kugel,ellipsoid,kapsel,quader,faerben} from 'sdf';
export default {
  stimmung:'neugier',                       // neugier|spannung|lustig|dunkel (Musikbett)
  szenen:[{name:'Hook', ab:{satz:0}, bau(b){ /* aufbauen */ return (t,u)=>{ /* t=Szenensekunden, u=0..1 */ } }},
          {name:'…',   ab:{satz:3,wort:'Loch',nr:0,versatz:-.1}, bau(b){…}}],
  ton:[{sfx:'whoosh', ab:{satz:1}, vol:.5, versatz:0}]
}
```
- **Der Tick darf keinen Zustand merken**: alles nur aus `t` berechnen (Bilder werden parallel und in beliebiger Reihenfolge gerendert). Kein `Math.random`, stattdessen `zufall(i,s)`.
- `wort` matcht per Wortanfang im Satz, `nr` = wievieltes Vorkommen. In `bau`: `b.zeit(satz,wort,nr)` = Zeitpunkt in Szenensekunden, `b.dauer` = Szenenlänge.
- Einheit Meter, y oben, Figuren schauen nach +z. Kleine Dinge (Fuß, Schnabel, Zelle) ruhig groß bauen (1 m) und als Makro filmen.

## Bühne `b`
`licht({sonne:[x,y,z],farbe,staerke,umgebung,weite,ziel})` (weite = halbe Schattenfläche; bei Makro klein wählen) · `punkt(pos,farbe,staerke,weite)` · `himmel(oben,unten,{nebel})` · `studio(farbe)` · `hintergrund(farbe)`
`mat(farbe,{rau,metall,lack})` · `stoff(name,{wdh,farbe,rau,metall})` mit beton asphalt erde sand gras holz dielen ziegel fliesen pflaster metall rinde · `glas(farbe,{deck})` · `leucht(farbe)`
`quader(w,h,t,mat,pos,rot,{r,eltern})` · `kugel(r,mat,pos,eltern)` · `zylinder(r,h,mat,pos,rot,{oben,seg,offen,eltern})` · `rohr(punkte,r,mat,{seg,eltern,zu})` · `dreh(profil,mat,pos,rot)` (Drehkörper) · `form(punkte,tiefe,mat,pos,rot,{fase,loecher})` (Extrusion) · `netz(geo,mat,pos,rot,eltern)` · `boden(mat,größe)`
`schrift(text,{hoehe,farbe,pos,immerVorn})` · `pfeil(von,nach,farbe,r)` · `viele(n,geo,mat,(i,t)=>({p:[x,y,z],r:[rx,ry,rz],s:1}))` → `.setze(t)` im Tick (Partikel, Tropfen, Menge; `null` = unsichtbar)
`kamera(pos,ziel,fov,{t,wackeln,roll,schuettel})` **in jedem Tick aufrufen**. `b.s` Szene, `b.cam` Kamera, `b.add(obj)`.
`kf(t,[[0,wert],[1,wert]])` weiche Keyframes (Zahl oder Array), `stufe(a,b,x)` Smoothstep, `feder(u)` Aufploppen, `raus/rein(u)` Easing.

### Bühne: Bild, Licht, Stoffe, Effekte, Fahrten (V2)
- **Umgebung:** `b.umgebung('park'|'studio'|'sonnenuntergang'|'nacht'|…,{staerke,drehung,hintergrund})`, vor `licht()`. `hintergrund:.08` zeigt das Panorama weichgezeichnet. Namen in `UMGEBUNGEN`. `himmel(oben,unten,{umgebung,wolken:0–1})`.
- **Licht:** `licht({…,weich:5,kante:.35})` bringt Führungslicht, Umgebung als Fülllicht und Kantenlicht mit. `weite` und `ziel` eng um das Motiv legen, sonst werden Schatten grob. Bei Gegenlicht oder Nacht `b.aufheller(.7)` für Gesichter.
- **Stoffe:** `stoff(name,{meter:true})` legt den Stoff in echter Größe auf (empfohlen; `wdh` geht weiter). `meter:.6` = kleiner, dazu `farbe,rau,tiefe,metall,nass:0–1`. Namen in `STOFFE`, u. a. marmor putz fels moos laub schnee leder textil holzparkett blech gusseisen rost papier haut fell sichtbeton kies klinker nussbaum riffelblech leinen samt teppich karton.
- `glas(farbe,{deck,brechung})`: `brechung:true` nur für Großaufnahmen (rendert die Szene zweimal). `wasser(w,t,pos,{farbe,tief,wellen})`. `leucht(farbe,staerke)` strahlt mit Bloom.
- **Bild:** `b.look('neutral'|'neugier'|'lustig'|'spannung'|'dunkel'|'warm'|'kalt'|'alt')`. `b.fokus(objekt|[x,y,z],{blende})`: Schärfe, `blende` 0 = alles scharf, .8 = Vorgabe, 2+ = starkes Bokeh. Ohne `fokus` liegt die Schärfe auf dem Kameraziel. `b.dunst(farbe,{dichte,hoehe,sonne})`, `b.blende(farbe,anteil)`.
- **Effekte** (in `bau` aufrufen, laufen danach von selbst mit der Szenenzeit): `explosion(pos,{start,groesse})` `feuer(pos,{groesse})` `rauch` `funken` `spritzer` `staub` `staubwolke` `konfetti` `regen({staerke})` `schneefall` `strahl` `nebel`. Eigene Teilchen: `b.teilchen(n,'ballen'|'strich'|'tropfen'|'punkt'|'zettel',(i,t)=>({p,s,a,c}))`.
- **Fahrten** (im Tick statt `kamera`): `b.fahrt('orbit',t,{ziel:[0,1.3,0],abstand:3.4,hoehe:.2,winkel:.4,dauer:3,fov:32,kurve:'weich'})`. Arten: orbit kran zoomcrash schwenk reissschwenk hand anflug rueckzug vertigo topdown enthuellung. Kurven: weich linear rein raus knall ueber feder. Bei zoomcrash und reissschwenk kommt Bewegungsunschärfe dazu. Beim zoomcrash `ziel` auf Augenhöhe legen, sonst ist der Kopf angeschnitten.
- Eigene Testseiten: nach dem Aufbau `await b.bereit()`, dann je Bild `b.zeichne(t)` statt `renderer.render`.

## Mensch
`new Mensch({haut:'hell|mittel|oliv|braun|dunkel', haar:'kurz|scheitel|locken|lang|zopf|glatze', haarfarbe, auge, frau, bauch:0–1, breit, groesse, oben, unten, schuhe, aermel:'kurz|lang|ohne', hose:'lang|kurz', rock, jacke:farbe, bart:'voll|schnauz', kiefer, nase, wange, lippen (≈1), brille})`
Pro Tick zuerst Körper, dann Hände, dann Kopf/Gesicht:
`stehen(t,{beugen,tief,drehen,neigen})` | `gehen(phase,{laenge,rennen,beugen})` (1 Phase ≈ 1,24 m; Position selbst mitführen) | `sitzen(t,sitzhöhe)` | `pose({...})` + `fuss('l',ziel)`
`hand('l'|'r', weltziel(Handgelenk), {ellbogen, finger:[richtung], flaeche:[richtung der Handfläche]})` · `finger('l',0–1,{zei,mit,rin,kle,dau})` · `handpunkt('l')` = Punkt vor der Handfläche (Dinge dort anheften) · `griff('l')` = Knochen zum Einhängen
`schau(weltziel,anteil)` · `mimik({offen,laecheln,lid,braue,zorn,blick})` · `blinzeln(t)` als `lid`. Weltpunkt relativ zur Figur: `m._p(x,y,z)`. Links der Figur = +x.
Kopfschmuck an `m.kopf` hängen (Ursprung Kopfmitte, Schädelradius ≈ .1; Haar braucht ≈ .125). Figuren kosten 1–2 s Aufbau, gleiche Optionen sind gecacht.

## SFX
alarm blubb bohren boing ding falsch flamme grollen herz holz huf klack klick klirr knack knall kratzen lachen matsch metall motor naehen platsch plopp puff richtig schlag schnitt schritt spannung spritz tick trommeln whoosh wind wumms zisch
8–16 Einsätze pro Video, vol .3–.7, auf Schnitte und sichtbare Aktionen.

## Abgabe
Nur die eigenen Ordner `videos/<id>/` und `fertig/<id>.mp4` anfassen. Fehler in `engine/` nicht selbst ändern (andere bauen parallel darauf), sondern in `szene.js` umgehen und im Bericht nennen. `git add` nur diese Pfade. Vor dem Push: `git pull --no-rebase --no-edit origin <branch>`. Nichts auf YouTube o. Ä. hochladen.
