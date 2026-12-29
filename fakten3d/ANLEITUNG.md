# Fakten-Shorts in 3D: Bauanleitung (v2)

20 deutsche Kurzvideos (1080×1920, 30 fps, 29–40 s). Drehbuch, Stimme und Wortzeiten sind fertig; pro Video fehlt nur **`videos/<id>/szene.js`**.
Vorbild: `videos/11-gullydeckel/szene.js`. Zuerst lesen, dann die Bilder dazu rendern und ansehen.

| Datei | Inhalt |
|---|---|
| `KATALOG_WELT.md` | Orte, Requisiten, Fahrzeuge, Natur, eigene Netze mit `Bauer` |
| `KATALOG_KLEIDUNG.md` | Outfits mit Farbrollen, Hüte, Brillen, Beiwerk |
| `KATALOG_SCHAUSPIEL.md` | Gesichtsausdrücke, Gesten, Lippenbewegung |
| `V2_ANDOCKEN.md` | Innenleben der Figur: Gesichter, Haare, eigene Teile, Knochen |

## Einrichten (einmal pro Container)
```
cd fakten3d/engine && npm i && cd .. && pip install -q numpy scipy pillow
```
Chromium/Playwright und ffmpeg sind schon da.

## Ablauf pro Video
1. In `skripte.json` das Video lesen: `skript`, `aenderungen` (Bildhinweise der Faktenprüfung **beachten**). Dazu `videos/<id>/timing.json` (Satznummern, Wortzeiten).
2. Bildplan: 8–12 Szenen, jede 1,5–4 s. Jedes Bild zeigt **genau das, was gerade gesagt wird**.
3. `szene.js` schreiben.
4. Bilder rendern und **wirklich ansehen**, erst die Übersicht `bogen.jpg`, dann Gesichter und Hände einzeln in groß. Drei bis fünf Runden sind normal.
5. Bewegung prüfen: dichte Folge je Szene.
6. Film rendern. Nie zwei Filme gleichzeitig.

```
node engine/render.mjs <id> --bilder szenen --aus <ordner>          # Anfang, Mitte, Ende jeder Szene
node engine/render.mjs <id> --bilder s4,7.2 --aus <ordner>          # Szene 4 und ein Zeitpunkt
node engine/render.mjs <id> --bilder 3-3.8/.1 --aus <ordner>        # Folge von–bis/Schritt
node engine/render.mjs <id> --bilder 7.2 --breite 1080 --aus <ordner>   # Filmgröße, für Hände und Gesichter
node engine/render.mjs <id> --film --szenen 3,7                    # nur diese Szenen neu rechnen, der Rest kommt aus fertig/<id>.mp4 (Szenenzeiten müssen gleich geblieben sein)
node engine/render.mjs <id> --film                                  # im Hintergrund; macht nach Abbruch weiter, nach Änderungen --neu
```
Der Film landet in `fertig/<id>.mp4`.

**Meldungen**
- Syntaxfehler kommen sofort mit Datei und Zeile, noch bevor der Browser startet. Fehler in einer Szene nennen Szene und Sekunde.
- `Mensch.hand('l'): Ziel … 8 cm außer Reichweite`: Die Hand kommt nicht an, sie greift in die Luft. Nicht ignorieren; Abhilfe unter „Anfassen“.

## Feste Regeln (gelten für jedes neue Video)
- **Zuerst fünf Dateien ganz lesen:** `REGELN_WELT3D.md` (12 Techniken, je Szene festlegen, welche sie braucht), `REGELN_VORSCHAUBILD.md` (eine Idee je Video für Bild 1 oder Titelbild), `REGELN_NATUERLICH.md` (Logik, Körper, Hände, Gesicht, Welt, Sounds), `REGELN_PHYSIK.md` (Fallen, Gewicht, Stöße, Stoff, Wasser, Licht) und `REGELN_ZUSCHAUER.md` (Anfang, Tempo, Schluss, Film am Stück). Sie gehen dieser Anleitung vor.
- **Fall, Sprung und Wurf mit der Formel** (h − 4,905·t²), nie mit `stufe` oder weichem Anfang und Ende. Hilfe: `python3 engine/werkzeug/physik.py`.
- **Geräusche und Musik nur von ElevenLabs.** Die berechneten Töne aus `engine/ton.py` (Abschnitt „Ton“) sind für neue Filme nicht mehr erlaubt.
- **Keine Standbilder.** In jeder Einstellung bewegt sich durchgehend etwas sichtbar: Figur, Umgebung oder ruhige Kamerafahrt. Weich, ohne Ruckeln und Zappeln. Jedes Bild rechnen, mindestens 30 pro Sekunde, nie Bilder doppeln.
- Vor der Abgabe prüfen und jede gemeldete Stelle beheben: `ffmpeg -i VIDEO -vf freezedetect=n=-60dB:d=0.4 -an -f null -`
- **Nur ElevenLabs-Stimmen**, auch nicht vorläufig etwas anderes.
- Jedes lange Video wird zusätzlich in Clips von höchstens 3 Minuten im Hochformat geschnitten.
- **Fertig heißt gemeldet.** Ist ein Video fertig und geprüft, sofort dem Hauptchat melden: Kanal, Titel, Short oder Long, fester raw-Link mit Commit. Er gibt es an die Videozentrale für die Liste „Ungeplant“. Auch verbesserte Fassungen melden, mit dem Termin der alten Fassung. Erst danach „fertig“ sagen. Zwischenstände und Proben nicht melden.
- **Nichts ohne Freigabe einplanen** (seit 26.12.2026, geht allem Älteren vor). Fertige Videos kommen in Metricool nur als Entwurf (`draft: true`) oder auf die Liste „Nicht geplant“ der Videozentrale. Einen Termin gibt es erst, wenn er für genau dieses Video erlaubt wurde. **Ausnahme:** Videos, die vor dem 27.12.2026 schon einen Termin hatten, dürfen verbessert werden. Dann im selben Beitrag nur die Datei tauschen und den Entwurf wieder auf geplant stellen, keinen zweiten Beitrag anlegen, nichts löschen. In den letzten 2 Stunden vor dem Termin nichts tauschen. Das macht der Hauptchat.
- **Höchstens 3 Videos am Tag je Kanal**, ein langes Video darf als viertes dazu (YouTube und TikTok zusammen zählen als eins, Entwürfe zählen nicht). 6 Stunden Abstand zwischen den Shorts, das letzte spätestens um 22 Uhr. Vor jedem Einplanen den Tag in Metricool ansehen, auch was schon online ist. Ist er voll, kommt der nächste freie Tag.

## Qualitätsregeln
- **Hook:** Das stärkste Bild steht in den ersten 2 Sekunden. Bild 0,0 s zeigt die Sensation schon in Bewegung.
- Untertitel liegen bei 66 % Höhe. Gesichter, Hände und Erklärobjekt gehören ins **obere 60 %** (Kameraziel eher tief setzen). Eigene Schrift nur kurz (Zahl, Maß), nie im Untertitelband, nie abgeschnitten.
- Drehende Muster (Räder, Deckel mit Noppen): je Bild (1/30 s) höchstens 0,45 eines Musterabstands weiterdrehen, sonst scheint das Rad rückwärts zu laufen.
- Hauptobjekt mindestens halbe Bildbreite. Gesichter groß. Farbig, klare Silhouette.
- Bei Alltagsszenen ein Ort aus dem Welt-Katalog, kein leerer Hintergrund. Für reine Erklärungen `b.studio(farbe)`.
- Immer Bewegung: Kamera und Objekt. Harte Schnitte.
- Nichts schwebt, nichts durchdringt sich, niemand geht durch Wände. Finger berühren, was sie halten. Kopf höchstens 70° drehen.
- Jede Person hat ein eigenes Gesicht (`gesicht`) und Kleidung passend zu Beruf, Ort, Wetter und Zeit. Dieselbe Person behält im ganzen Video dieselben Angaben.
- Helm- und Mützenschirme verdecken das Gesicht, sobald jemand nach unten schaut und die Kamera höher steht: Blick zur Kamera heben oder Kamera senken.
- Tiere, Maschinen, Körperteile anatomisch und technisch richtig. Organische Formen mit `sdf` bauen, nicht aus Kugeln stapeln.
- Eigene Bildideen, nichts aus fremden Videos nachbauen. Keine Markenlogos. Nichts Blutiges.
- Zahlen im Bild nur, wenn sie in Skript oder Quellen stehen.

## Vollständiges Beispiel
Lauffähig als `videos/<id>/szene.js`, wenn Satz 0 bis 2 existieren.

```js
// beispiel: ganze Datei
import {T,V,kf,lerp,stufe,feder,zufall,griffziel,hinlangen} from 'fakten3d';
import {Mensch} from 'mensch';
import * as W from 'welt';

const LENA={gesicht:'Mirela',outfit:'warnweste',hut:{form:'bauhelm',farbe:'#f4f4f4'}};

export default {
  stimmung:'neugier',                       // Look und Musik: neugier|spannung|lustig|dunkel
  musik:'musik-verspielt_1',                // ab Film 41, gespeicherter Klang; 'ohne' = keine Musik
  szenen:[
    {name:'Zeigt auf uns', ab:{satz:0}, bau(b){
      const w=W.strasseStadt(b,{stand:'gehweg',zeit:'mild'}), m=new Mensch(LENA); b.add(m);
      m.position.set(...w.plaetze.mitte); b.aufheller(.6);
      return t=>{
        m.gestik('erklaeren',t,{mimik:false});
        m.schau([.4,1.6,3],.9); m.mimik('neugierig',1,{t}); m.reden(t,{worte:b.worte(0)});
        b.fokus(m.kopf,{blende:.8});
        b.kamera(kf(t,[[0,[.7,1.6,2.3]],[2,[.3,1.6,1.6]]]),[0,1.4,0],38,{t});
      };
    }},
    {name:'Hebt die Kiste', ab:{satz:1}, bau(b){
      b.studio('#7fb2c9');
      const m=new Mensch(LENA), k=b.quader(.5,.34,.34,b.stoff('holz',{meter:true}),[0,.17,.42]); b.add(m);
      return t=>{
        k.position.y=.17+.45*stufe(.4,1.6,t); k.updateMatrixWorld(true);
        // Griffpunkte an der Kiste, dann so weit bücken, bis beide Arme reichen
        const G=[['l',1],['r',-1]].map(([n,s])=>[n,griffziel(k.localToWorld(V(s*.25,0,0)),[0,-.4,1],[-s,0,0])]);
        hinlangen(m,s=>{m.pose({beugen:.1+1.05*s,tief:.05+.45*s,kopf:[-.3*s,0,0]});m.fuss('l',V(.17,0,0)).fuss('r',V(-.17,0,0))},G);
        for(const [n,g] of G) m.hand(n,g.ziel,g).finger(n,.3);
        m.schau([.3,1.1,2.4],.9); m.mimik('anstrengung',1,{t});
        b.fokus(m.kopf); b.kamera([.9,1.2,3-.2*t],[0,.75,.1],40,{t});
      };
    }},
    {name:'Zahl', ab:{satz:2}, bau(b){
      b.studio('#f0c96a'); const s=b.schrift('60 cm',{hoehe:.19,pos:[0,1.5,0]});
      b.funken([0,1.2,0],{start:.1,n:80});
      return t=>{ s.scale.setScalar(Math.max(.001,feder(t/.4))); b.kamera([0,1.4,3-.1*t],[0,1.2,0],36,{t}); };
    }}
  ],
  // ab Film 41 nur gespeicherte Klänge (Liste: python3 engine/ton.py --liste)
  ton:[{klang:'raum-einkaufsstrasse',ab:{satz:0},bis:{satz:2},schleife:true,vol:.6},{klang:'effekt-whoosh_sanft',ab:{satz:1},vol:.5,versatz:-.5},{klang:'effekt-ding',ab:{satz:2},vol:.5}]
};
```

- **Ton ab Film 41:** Eintrag `{klang, ab:{satz,wort}, versatz, vol, von, dauer | bis:{satz,wort}, schleife, rein, raus, tempo}`. `von` = Stelle in der Datei, ab der gespielt wird, `rein`/`raus` = weich ein- und ausblenden in s. `raum-…` und `…-amb_…` werden von selbst leise ins Bett gelegt (`vol` .4 bis 1). Alles, was man sieht, hört man auch: je Szene ein Raumklang und die Geräusche der Handlung, genau auf das Bild gelegt. Der Klang trifft oft nicht bei 0 s, sondern später: Höhepunkt der Datei messen und `versatz` danach setzen.
- **Der Tick darf sich nichts merken:** alles nur aus `t` berechnen, Bilder werden parallel und in beliebiger Reihenfolge gerendert. Kein `Math.random`, kein `Date`; stattdessen `zufall(i,s)`.
- `ab:{satz,wort,nr,versatz}`: `wort` ist ein Wortanfang im Satz, `nr` das wievielte Vorkommen (ab 0). Die Szene beginnt 0,06 s vor dem Wort, Szene 0 bei 0.
- In `bau`: `b.zeit(satz,wort,nr)` = Zeitpunkt in Szenensekunden, `b.dauer` = Szenenlänge, `b.worte(satz)` = Wortzeiten für `m.reden`.
- Einheit Meter, y oben, Figuren schauen nach +z, ihre linke Seite ist +x. Kleine Dinge (Fuß, Schnabel, Zelle) groß bauen (1 m) und als Makro filmen.

## Bühne `b`
**Formen:** `quader(w,h,t,mat,pos,rot,{r,eltern})` · `kugel(r,mat,pos,eltern)` · `zylinder(r,h,mat,pos,rot,{oben,seg,offen,eltern})` · `rohr(punkte,r,mat,{seg,eltern,zu})` · `dreh(profil,mat,pos,rot)` (Profil von unten nach oben = Außenfläche, umgekehrt = Innenwand) · `form(punkte,tiefe,mat,pos,rot,{fase,loecher})` · `netz(geo,mat,pos,rot,eltern)` · `boden(mat,größe)` · `schrift(text,{hoehe,farbe,pos,immerVorn})` · `pfeil(von,nach,farbe,r)` · `viele(n,geo,mat,(i,t)=>({p,r,s}))`, im Tick `.setze(t)`; `null` = unsichtbar. `b.add(obj)`, `b.s` Szene, `b.cam` Kamera.

**Stoffe:** `stoff(name,{meter:true,farbe,rau,tiefe,metall,nass})` legt den Stoff in echter Größe auf. Namen in `STOFFE`, u. a. beton asphalt erde sand gras holz dielen ziegel fliesen pflaster marmor putz fels moos schnee leder textil blech gusseisen rost papier kies riffelblech leinen karton. `mat(farbe,{rau,metall,lack})` · `glas(farbe,{deck,brechung})` (`brechung` nur für Großaufnahmen, rendert doppelt) · `leucht(farbe,staerke)` · `wasser(w,t,pos,{farbe,tief,wellen})`.

**Licht:** Orte aus `welt.js` bringen Licht mit. Sonst `licht({sonne:[x,y,z],farbe,staerke,umgebung,weite,ziel,weich,kante,karte})`.
- `weite` = halbe Schattenfläche, `ziel` = ihre Mitte. Eng ums Motiv legen, bei Makro klein. Ab `weite` über 10 nimmt die Bühne von selbst eine 4096er Schattenkarte; Lichtabstand und Reichweite wachsen mit. `karte:2048` erzwingt die kleine.
- `aufheller(.7)` für Gesichter bei Gegenlicht oder im Hausschatten, `punkt(pos,farbe,staerke,weite)` für Lampen.
- `umgebung('park'|'studio'|'sonnenuntergang'|'nacht'|…,{staerke,drehung,hintergrund})` vor `licht()`. `himmel(oben,unten,{nebel,umgebung,wolken})` · `studio(farbe)` · `hintergrund(farbe)` · `dunst(farbe,{dichte,hoehe,sonne})`.
- Bei Stadtstraßen die Sonne längs der Straße stellen, sonst stehen Figuren im Hausschatten: `W.strasseStadt(b,{zeit:'mild',himmel:{sonne:[-.35,.44,.62]}})`.

**Optionen an Orten und Look:** `decke:false` (Innenräume ohne Decke, z. B. für Blick von oben) · `aussicht:'echt'` (Fenster von Kabine und Flugfenster) · `schilder:'de'|'en'|false` (strasse1900) · `blick:[x,z]`, `pos:[x,y,z]` (Orte im Freien drehen, verschieben) · `himmelswelt(b,{nebelWeite,wolkenArt:'natur',wolkenHinten})` · `look(name,{farbtreu,bloom})`. Eigene Tafeln direkt vor der Kamera brauchen `layers.set(1)`, sonst werden sie unscharf. `b.studio` hat den Boden immer bei y=0.

**Reihenfolge:** `film.html` ruft den Tick je Bild zweimal auf, damit Blicke zur Kamera die Kamera dieses Bildes kennen. Ein Tick darf deshalb nichts aufaddieren, nur aus t rechnen.

**Kamera** (in jedem Tick genau eins davon): `kamera(pos,ziel,fov,{t,wackeln,roll,schuettel})` oder `fahrt(art,t,{ziel,abstand,hoehe,winkel,dauer,fov,kurve})`. Arten: orbit kran zoomcrash schwenk reissschwenk hand anflug rueckzug vertigo topdown enthuellung. Kurven: weich linear rein raus knall ueber feder.
`fokus(objekt|[x,y,z],{blende})`: 0 alles scharf, .8 Vorgabe, ab 2 starkes Bokeh. Ohne `fokus` ist das Kameraziel scharf. `look('neutral'|'neugier'|'lustig'|'spannung'|'dunkel'|'warm'|'kalt'|'alt')` · `blende(farbe,anteil)`.

**Effekte** (in `bau` aufrufen, laufen von selbst): `funken(pos,{start,dauer,n,tempo,auf,leben,groesse,richtung,boden})` · `staubwolke(pos,{start,groesse,n,farbe,dauer})` · `staub({mitte,groesse,n,hell})` · `rauch` · `feuer` · `explosion(pos,{start,groesse})` · `spritzer` · `konfetti` · `regen({staerke})` · `schneefall` · `strahl(von,nach,{r1,r2,staerke})` · `nebel`. Eigene Teilchen: `teilchen(n,'ballen'|'strich'|'tropfen'|'punkt'|'zettel',(i,t)=>({p,s,a,c}))`. Staubwolken sollen Hände und Gesicht nicht zudecken: `groesse` klein halten.

**Loch oder Querschnitt:** `b.ausschneiden(gruppe,[x0,x1,z0,z1],{von,bis})` schneidet einen Quader aus allen Netzen einer Gruppe, z. B. ein Loch in die Straße. Das Innere (Wände, Boden, Schichten) baut man selbst dazu, sonst sieht man den Himmel; Muster dafür: `schacht` und `querschnitt` in `videos/11-gullydeckel/szene.js`.
```js
// beispiel: in bau(b)
const ort=W.strasseStadt(b,{stand:'fahrbahn'});
b.ausschneiden(ort,[-.6,.6,-.6,.6],{von:-1,bis:.2});
```

**Rechnen:** `kf(t,[[0,wert],[1,wert]])` weiche Keyframes (Zahl oder Array) · `stufe(a,b,x)` Smoothstep · `feder(u)` Aufploppen · `raus/rein(u)` · `lerp` · `clamp` · `rausch`.
Eigene Testseiten: nach dem Aufbau `await b.bereit()`, dann je Bild `b.zeichne(t)`.

## Mensch
```js
// beispiel: in bau(b)
const a=new Mensch({gesicht:17,outfit:'anzug'});                          // Person 0–59 oder Name, siehe V2_ANDOCKEN.md
const c=new Mensch({gesicht:'Mirela',outfit:'bauarbeiter',farben:{}});    // Kleidung: KATALOG_KLEIDUNG.md
const d=new Mensch({haut:'dunkel',haar:'locken',oben:'#e0a52e',unten:'#2c3442'}); // alte Angaben gehen weiter
```
Weitere Regler: `frau alter groesse gewicht muskel bauch haar haarfarbe bart auge brille hut`. Eine Figur kostet 1–2 s Aufbau, gleiche Angaben sind zwischengespeichert.

**Reihenfolge je Tick:** Körper → `gestik` → `hand` → `finger` → `schau` → `mimik` → `reden`. Wer den Rumpf nach der Hand bewegt, verschiebt die Hand.
- Körper: `stehen(t,{beugen,tief,drehen,neigen})` | `sitzen(t,sitzhöhe)` | `pose({beugen,tief,kopf})` + `fuss('l',Bodenpunkt)` | `gehen(phase,{laenge,rennen,beugen})`. Beim Gehen den Weg mitführen, sonst rutschen die Füße: `m.position.z=m.gehWeg(phase,{laenge})`, umgekehrt `m.gehPhase(weg)`.
- `gestik(name,t,{mimik})`, `mimik(name,stärke,{t})`, `mimikFolge`, `reden`: `KATALOG_SCHAUSPIEL.md`. `gestik` bringt passende Mimik mit, mit `mimik:false` nicht.
- `schau(weltziel,anteil)` dreht Augen und Kopf.
- `m._p(x,y,z)` = Weltpunkt aus Figurkoordinaten, `m._r_(x,y,z)` = Richtung. Damit passt eine Haltung zu jeder Größe und Drehung.
- Dinge an die Figur hängen: `m.kopf`, `m.griff('r')`. Kopfbedeckungen als `hut` angeben, dann wird das Haar angepasst.

### Anfassen
`hand(n,ziel,{finger,flaeche,ellbogen})` setzt das **Handgelenk**, nicht die Finger. Deshalb:
- `griffziel(P,finger,flaeche,{vor:.085,ab:.03})` rechnet einen Berührpunkt `P` in das Handgelenkziel um. `finger` = Richtung der Finger, `flaeche` = wohin die Handfläche zeigt (zum Gegenstand hin). `vor` = Abstand Handgelenk–Berührpunkt entlang der Finger, `ab` = Dicke der Hand; mit Handschuhen .032.
- `hinlangen(m,haltung,ziele)` sucht die bequemste Haltung, in der die Arme reichen. `haltung(s)` stellt die Figur: s=0 aufrecht, s=1 tief gebückt. Reicht auch s=1 nicht, die Figur näher stellen (Armreichweite etwa .53 m ab Schulter bis Handgelenk, bei 1,68 m etwa .47 m).
- `finger(n,0–1,{zei,mit,rin,kle,dau,spreiz})`: 0 gestreckt, 1 Faust; `dau` negativ = Daumen ab. Flach auflegen .05–.15, Kante umgreifen .5, Kette oder Stange .9.
- `handpunkt('l')` = Punkt vor der Handfläche, um lose Dinge anzuheften.
- Danach immer in `--breite 1080` ansehen.

## Ton
**Veraltet, nur für die Filme 01 bis 40.** Neue Filme bekommen gespeicherte ElevenLabs-Sounds.

SFX: alarm blubb bohren boing ding falsch flamme grollen herz holz huf klack klick klirr knack knall kratzen lachen matsch metall motor naehen platsch plopp puff richtig schlag schnitt schritt spannung spritz summen tick trommeln whoosh wind wumms zisch.
8–16 Einsätze pro Video, `vol` .3–.7, auf Schnitte und sichtbare Aktionen.

## Von v1 auf v2 umstellen
Alte Szenen laufen ohne Änderung (geprüft mit der v1-Fassung von `11-gullydeckel`). Weil die Figur andere Maße hat, müssen aber alle Kontakte neu angesehen werden.

**Maße** (Standardfigur in `pose({})`, Meter, gemessen; v1 → v2):

| | Mann 1,80 | Frau 1,68 |
|---|---|---|
| Kopfmitte `m.kopf`, Höhe | 1.645 → 1.710 | 1.535 → 1.581 |
| Kopfmitte nach vorn (z) | .01 → .07 | .01 → .03 |
| Schulter `oa_`, Höhe | 1.39 → 1.46 | 1.30 → 1.35 |
| Schulter, seitlich | .166 → .193 | .155 → .162 |
| Hüftgelenk `os_`, Höhe | .92 → .98 | .86 → .88 |
| Oberarm + Unterarm | .270+.245 → .261+.268 | .252+.229 → .244+.222 |
| Oberschenkel + Unterschenkel | .425+.411 → .440+.452 | .397+.383 → .391+.398 |

Folgen: Kameraziele auf Gesichter 5–7 cm höher. Bei Männern reicht der Arm 1,5 cm weiter, bei Frauen 1,5 cm kürzer, die Schulter sitzt höher: Griffe am Boden brauchen mehr Beugung (`hinlangen`). Figuren mit `gesicht` bringen eigene Größe und Statur mit und weichen ab.

**Hände**
- Unverändert: `hand()` zielt aufs Handgelenk; `handpunkt(n)` liegt 8 cm fingerwärts und 3 cm vor der Handfläche, mal Figurgröße.
- Die Ruhehaltung der Arme ist anders (Hand weiter vorn und innen). Wer nur eine Hand setzt, prüft die andere.
- `finger`: `dau` negativ und `spreiz` sind neu. Die Finger schließen anders als in v1: jeden Griff nah ansehen und den Wert anpassen.
- Zu weite Ziele zieht erst das Schlüsselbein nach, dann kommt die Meldung in der Konsole.
- `m.scale.multiplyScalar()` wird in der Armrechnung berücksichtigt; Maße dann mit dem Faktor malnehmen.

**Interne Zugriffe**
- `m.k`: 74 statt 47 Knochen. Neu u. a. Schlüsselbein `sb_`, Schulterblatt `sg_`, Hals `hals2`, Verdrehungsknochen, Zehen. Alte Namen gelten weiter, die Ruhedrehungen nicht: keine festen Winkel auf Knochen schreiben, sondern `pose`, `hand`, `fuss` benutzen.
- `m.teile.*` sind Skin-Netze in Ruhelage; ihre Punkte liegen nicht in der Pose. Szenen, die daraus Kleidung berechnet haben (Mantel, Weste, Kittel), auf `outfit`/`teile` umstellen.
- `m.teile.oben`, `.unten`, `.schuhe` zeigen auf die äußersten Stücke. Einfärben über `farben`, nicht über das Material.
- Selbst gebaute Helme und Hüte an `m.kopf` durch `hut` ersetzen, sonst schaut Haar heraus.

**Bühne und Bild**
- Selbst gebaute Straßen, Räume, Himmel durch Orte aus `welt` ersetzen.
- `licht({weite})` über 10 hatte in v1 abgeschnittene, grobe Schatten; das ist behoben, eigene Umgehungen können weg.
- Nach dem eigenen Rendern nicht mehr `renderer.render`, sondern `b.zeichne(t)` (Schärfe, Bloom, Look).
- `wort` trifft jetzt zuerst Wortanfänge, erst dann Treffer mitten im Wort. Steht das Wort nicht im Satz, bricht das Rendern mit einer Meldung ab.
- Untertitel enden am Szenenschnitt, wenn ihr letztes Wort dort gesprochen ist.

**Reihenfolge beim Umstellen:** Szene unverändert rendern → Konsolenmeldungen zu Händen beheben → Figuren auf `gesicht` + `outfit` → Ort aus `welt` → `gestik`, `mimik`, `reden` → Schärfe, Look, Effekte.
Alte Figur zum Vergleich: `engine/mensch_v1.js`.

## Häufige Fehler aus Film 41–46 (vor der Abgabe prüfen)
- **Kopf, Blick und Miene nie hart umschalten** (`t<1.2?zielA:zielB`): Das ruckt in einem einzigen Bild. Immer `m.schauFolge(t,[[0,zielA,.8],[1.2,zielB,.75,.3]])` (Beginn, Ziel, Anteil, Dauer der Drehung; Augen gehen voraus) und `m.mimikFolge(...)`. Gilt auch für Körper, Arme, Ellbogenrichtung, Schärfepunkt (`b.fokus`) und Kamera: jede Größe läuft stetig, außer am Szenenschnitt.
- **Bild-für-Bild-Probe:** An jedem Umschaltpunkt 8 aufeinanderfolgende Bilder ansehen.
- **Rütteln** in Innenräumen und Nahaufnahmen klein halten (`schuettel` ≤ .003), sonst zittert das ganze Bild.
- **Leuchtlinien und Pfeile** dürfen nicht durch Schuhe, Hände oder Körper gehen.
- **Kleidung bei gehobenen Beinen und Armen** aus der Nähe prüfen (Oberschenkel durch Saum, Haut an der Achsel, gezackter Ärmel). Notfalls Ausschnitt oder Pose ändern.
- **Anschlüsse:** Was in der Hand ist, bleibt über den Schnitt in der Hand, oder man sieht das Ablegen. Türen brauchen mindestens 8 Bilder zum Öffnen.
- **Schluss:** Ton läuft bis zum letzten Bild weiter, kein leises Loch vor der Schleife.

## Abgabe
Nur die eigenen Ordner `videos/<id>/` und `fertig/<id>.mp4` anfassen. Fehler in `engine/` nicht selbst ändern (andere bauen parallel darauf), sondern in `szene.js` umgehen und im Bericht nennen. `git add` nur diese Pfade. Vor dem Push: `git pull --no-rebase --no-edit origin <branch>`. Nichts auf YouTube o. Ä. hochladen.

## Bis zum Ende schauen (gilt für jeden Film)
1. Sekunde 0 bis 3: ein Mensch oder eine Figur mitten in der stärksten Handlung. Kein Ort, kein Jahr, keine Titelkarte, keine Schrift auf leerem Grund.
2. Bis Sekunde 10 ist klar, was auf dem Spiel steht, und eine Frage bleibt offen. Sie wird erst kurz vor dem Schluss beantwortet.
3. Nach dem Haken geht die Handlung sofort weiter, **keine Erklärung direkt danach**. Vorgeschichte nur in kleinen Stücken, während etwas passiert.
4. Kein Aufruf zum Kommentieren in der ersten Hälfte, keine Rückblende.
5. Jede Szene macht es schlimmer. Was nur einen Gag wiederholt, fliegt raus. Lieber kürzer und dicht.
6. Schluss direkt nach dem stärksten Moment: kein langer Schlusssatz, keine Schlusskarte, keine leeren Sekunden.
7. Aus Fakten kleine Geschichten mit Menschen machen: Einer wirkt dumm oder frech, dann dreht es sich.

Fertigen Film straffen, ohne neu zu rechnen: `engine/kuerzen.py` (Anleitung oben in der Datei).

## Auch langweilige Themen fühlen sich neu an (Regel 14, für neue Filme)
Das Thema muss nicht aufregend sein, es muss sich **neu** anfühlen. Nie mit dem Thema anfangen, sondern mit dem Teil, den keiner kennt.
1. **Neues zeigen:** Der erste Satz sagt etwas, das die Leute noch nicht gehört haben.
2. **Gegenteil:** Was alle glauben, dann was stimmt. Beides sieht man im Bild, nicht nur als Text.
3. **Uhr:** Etwas läuft ab oder wird schlimmer: eine Zeit, eine Zahl, die fällt, eine Folge, die näher kommt.
4. **Beweis:** Am Ende ein genauer, geprüfter Beleg, den man sich als Bild merkt („ein Schnapsglas voll für den ganzen Körper“).

Jeder Schritt bringt ein neues Bild. Frage bis Sekunde 3, erster Haken bis Sekunde 8, nach der Auflösung höchstens 5 bis 6 Sekunden.
Grenzen: Das Neue muss wahr sein, jede Zahl vor dem Schreiben an einer guten Quelle prüfen, ohne Quelle weglassen, kein Druck mit falschen Fristen. Der Anfang verspricht nur, was der Film zeigt. Nicht jedes Mal derselbe Satzbau, „Du denkst …, aber …“ nie zweimal hintereinander.
**Vor dem Bauen vier Sätze aufschreiben:** Was ist neu? Was glauben alle falsch? Was läuft ab? Was ist der Beweis? Fehlt eine Antwort, erst den Text ändern.

## Aus der Fehlerliste vom 28.12.
- Tonspitze der fertigen Datei höchstens −1 dBTP (`ffmpeg -i FILM -vn -af ebur128=peak=true -f null -`).
- Untertitel verdecken nichts Wichtiges (Zahlen, Schilder, Handys, Hände) und wiederholen keine Schrift im Bild.
- Zahl im Bild = gesprochene Zahl, im selben Moment: Ein Zählwerk rastet auf dem Wort ein, die Beschriftung kommt nicht vorher.
- Beim Vergleich („falsch“, „mehr“, „weniger“) sind beide Werte gleichzeitig zu sehen.
- Nichts wächst scheinbar aus einem Kopf: Figuren hintereinander um eine Kopfbreite versetzen.
- Schrift entsteht nur unter dem Stift. Kleidung und Gegenstände sind vor und nach dem Schnitt gleich. Keine abgebrochenen Laute, nichts angeschnitten.

## Ein kurzer Prüfer je Film (Regel 15, für neue Filme)
Vor dem letzten großen Rechnen sieht **ein** kleiner Helfer, der den Film nicht gebaut hat, ihn **einmal** an und nennt höchstens 6 Fehler: `Sekunde | grob oder klein | was falsch ist | wie man es behebt`. Höchstens 10 Bilder und 12 Aufrufe, vorher Lautheit, Spitze, Schwarz- und Standbild messen. Der Bearbeiter behebt alles Grobe, Kleines nur unter 5 Minuten, und sieht danach nur die geänderten Stellen an. Kein zweiter Durchlauf.

## Aus Fehlern lernen (Regel 16)
Vor jedem Film die gemeinsame Fehlerliste lesen und Passendes in den Plan schreiben. Fehler im **Baustein** beheben (Griff, Figur, Tür, Untertitel, Mischung), nicht nur im einen Film. Nach jedem Film eine Zeile melden: `Gelernt: Fehler -> so von Anfang an`. Die wichtigsten Punkte:
- Griffpunkt am Gegenstand festlegen, Hand dorthin, jeden Griff in 8 Bildern ansehen. Daumen nicht als Extrafinger hinter Stangen. Abgelegte Hand hat eine Ruheposition mit Kontakt.
- Vor dem Bauen Anschluss-Liste je Szene (Kleidung, Gegenstand, Licht, Hand) und freie Zone für Untertitel. 3 Bilder vor und nach jedem Schnitt ansehen.
- Handlung und Gegenstand erst auf dem Wort, gezeigte Menge = gesprochene Menge. Türen brauchen eine Hand am Griff.
- Tränen, Blut, Wasser laufen nach unten und hören auf. Kleine helle Dinge formen, sonst wirken sie wie Klötze. Ärmel bis zum Handgelenk.

- Genannte Sache groß im Bild: Kamera höchstens 45 Grad schräg vor die Fläche (Tür, Schrank), Griff zur Kameraseite, Person auf die hintere Hälfte.
- Streben, Seile, Stäbe an beiden Enden befestigen, flach und in der Farbe des Gegenstands. Dünne schwarze Zylinder wirken wie Darstellungsfehler.
- Decke erst nachziehen, wenn der Körper fast liegt, sonst sticht die Kleidung durch.
- Mähne und langes Fell als feste, geschlossene Masse mit kurzen anliegenden Haaren, nie als einzelne Stacheln.
- Radscheiben, Hüte und andere dünne Schalen von beiden Seiten sichtbar bauen (`side: DoubleSide` oder echte Dicke). Räder stecken im Schlamm, wenn der Text es sagt.
- Ziehen heißt: Das Gezogene bewegt sich sichtbar, alle Hände liegen auf der Seillinie.

- Stoff in der Hand: von Anfang an als geknüllter Bausch mit Fingerdellen, in Kontrastfarbe zur Kleidung dahinter. Nie als flaches Rechteck.
- Spritzer: feine, durchsichtige Teilchen, wenig Tempo zur Kamera, nach 0,4 s verblasst.
- Bei jedem Gerät fragen, womit man es verwechseln kann, und Griff und Form danach wählen.
- Papier: echter, neutraler Text, Rückseite fast leer, Blatt undurchsichtig und unter dem Kinn.
- Gefäße und Pinsel eine Handbreit neben dem Gesicht führen. Farbspur als Maske aus dem Weg des Pinsels.

Aus Film 57 bis 60:
- Hand nahe am Hals wirkt wie ein Griff an die Kehle: an Oberarm oder Taille greifen, mindestens eine Handbreit unter dem Kinn.
- Werkzeug oder Handy nie ohne Hand im Bild: erst den Gegenstand setzen, dann die Hand auf die Rückseite, beide gemeinsam herein- und hinausführen.
- Hand vom Kopf zur Hüfte (oder zum Kopf hin) immer im Bogen nach außen und vorn, sonst läuft sie durch Gesicht oder Brust. Mitte der Bewegung ansehen.
- Quer greifender Arm: Ellbogen nach vorn, sonst taucht er in den Brustkorb. Reichweite schon beim Stellen der Figur prüfen.
- Etwas im Vordergrund verdeckt beim Gegenschuss das Gesicht: hinter die Kamera setzen. Hand am Hut oben auf den Hut legen.
- Ding aus einem Behälter holen: in einer Einstellung, gleiche Größe vorher und nachher, Behälter bleibt stehen.
- Lackschirme und glänzende Flächen spiegeln Schnee und Himmel und wirken wie Glas: mattes Tuch. Wasser: Spiegelfarbe je Tageszeit setzen.
- Zeigender Arm verdeckt die gezeigte Sache: Arm von unten oder von der Seite, das Wichtige liegt auf der freien Seite.
- Lampen (`b.licht`) nur einmal beim Bau anlegen, nie im Tick. Geräusche immer mit gemessener Spitze eintragen.

Aus dem Bau von Film 61 bis 64:
- Löffel landet an der Nase: Kopf und Blick zuerst setzen, danach den Löffel an die Mundstelle rechnen.
- Umarmung mit Kind: nahe Hand auf den Oberarm, ferne Hand aufs Haar, sonst verdeckt ein Arm das Gesicht.
- Hand unter einem flachen Ding: Fingerrichtung in die Fläche legen, sonst stechen die Finger durch.
- Arm zwischen zwei weit entfernten Griffen: das Handziel auf einer Bahn vor dem Körper führen, nicht die Gelenke mischen.
- Hände außer Reichweite: Figur zuerst zum Ziel drehen und näher stellen, dann greifen.
- Zwischenschnitt genau auf das Wort legen, das er zeigt.
- Haut unter dünnem Stoff gleich beim Bau ausblenden. Unter jede offene Jacke gehört ein Hemd oder Shirt.
- Wasserzeichen vor dem Bau rechnen: Breite in Pixeln = 920 mal Breite, geteilt durch (Abstand mal tan(halber Blickwinkel)). Mindestens 260, also große Flächen nehmen.
- Durchsichtige Fläche vor einem Gesicht: auf Ebene 1 legen, sonst scheinen Nase und Bart dunkel durch.
- Tonliste: Schleifen, die nicht `raum-…` oder `…-amb_…` heißen, werden gut viermal lauter gemischt. Mit `vol` 0,07 bis 0,10 anfangen.

Aus der Prüfung von Film 61 bis 64:
- Glattes Tuch vor dem ganzen Gesicht wirkt wie Papier: Taschentuch als geraffter Bausch in einer Faust, nur vor Nase und Mund, Augen frei.
- Braune Hose aus der Nähe wirkt wie nackte Beine: Hosen nie in Hautnähe färben (nicht braun, beige, rosa).
- Zeigearm knickt nach außen: Figur eine gute Armlänge vom Ziel wegstellen, Ellbogen nach unten.
- Schürze im Sitzen: ein Tuch über beide Oberschenkel legen, das Rockteil weglassen.
- Wasserzeichen je Einstellung festlegen: ganz im Bild oder ganz draußen, nie angeschnitten.
- Gast im Hintergrund (zum Beispiel auf einer Bank) fest an den Ort und die Filmzeit binden, sonst fehlt er in einzelnen Szenen.
- Auflösung hinter einem Hindernis: Blicklinie vorher ausrechnen, Kamera steil von oben.
- Aussteigen, Hinsetzen und Ähnliches in einer Einstellung zeigen, die Figur bleibt immer im Bild.
- Keine helle Strähne im dunklen Haar, keine langen Striche als Wasserspritzer: Beides wirkt wie ein Fehler.

**Aus den Filmen 65 bis 68 (29.12.):**
- **Verdächtige nie mit Zeichen einer Gruppe zeigen:** keine schwarzen Krempenhüte mit langem Bart, keine Kopftücher, Kreuze, Trachten, auch nicht aus Versehen neben Wörtern wie „Bande“, „Dieb“ oder „Betrüger“. Comic-Zeichen nehmen: Sonnenbrille oder Augenmaske.
- **Hautfarbe und Rolle zusammen prüfen:** nie eine dunkelhäutige Figur neben einen Affen oder Affenvergleich stellen, nie als einzige falsch verdächtigt oder mit Handschellen bedroht. Dunkelhäutige Figuren gehören in kluge, normale und lustige Rollen.
- **Polizei klar zeigen:** blaue Schirmmütze mit goldener Kordel, nie dunkler Krempenhut mit langem Mantel.
- Tritt zur Kamera hin wirkt wie Marschieren -> quer zum Bild treten, Figur eine Beinlänge neben das Ziel stellen, das Ziel kippt sichtbar.
- Fallendes Laub zieht vor Gesichter -> Blätter von Anfang an um die Linie Kamera–Kopf herumleiten.
- Haken-Text verdeckt das Ortsschild -> vor dem Bau eine freie Ecke für den Text und eine für das Schild festlegen.
- Gegenstand fällt außerhalb des Bildes oder verschwindet -> Loslasspunkt, Landeplatz und Kamera vorher festlegen; Fall, Aufschlag und Liegenbleiben bleiben im Bild.
- Zettel zeigt die leere Rückseite -> hintere Kante hoch, Hand nur am oberen Rand, Schrift ab dem ersten Bild zur Kamera. Eine genannte Sache ab dem ersten Wort groß zeigen, nie ein leeres Blatt davor.
- Zwei Figuren beugen sich über dieselbe Stelle -> die erste tritt sichtbar zur Seite, bevor die zweite kommt.
- Zeigearm verschwindet hinter Körper oder Kopf -> immer mit dem kameranahen Arm zeigen, Hand unter der Untertitelzeile.
- Hand verschwindet im Pullover -> Griffpunkt eine Handbreit vor den Körper legen.
- Größenvergleich nicht lesbar -> beide Dinge gleich ausgerichtet auf dieselbe Fläche, Unterschied mindestens 1,7-fach, Größe an **einer** Stelle festlegen und in jeder Szene gleich halten.
- Weißes Geschirr auf Weiß wirkt wie ein Klotz -> breiter farbiger Rand.
- Licht, Sichtbarkeit und Startlage in **jedem** Bild aus `t` setzen, nicht nur beim Übergang, sonst hängt das Bild von der Rechenreihenfolge ab.
- Gekürzte Hose zeigt ein Loch am Knöchel -> eigenen Strumpfschaft aus der Körperfläche bauen.
- Wasserzeichen auch in den letzten 10 Sekunden groß genug (260 Pixel) einplanen, nicht nur am Anfang.
- Untertitel samt Rand höchstens 90 % der Breite (macht `film.html` selbst, am fertigen Film trotzdem messen).

## Schnitt, Spannung, Titel (Regel 23 vom 29.12., gilt ab dem nächsten Film)
- Aufbau: Haken, neue Frage, zweiter Haken in der Mitte, noch eine Frage, Antwort ganz am Ende, dann sofort Schluss. Der letzte Satz ist ganz zu hören und führt möglichst zum ersten zurück.
- Erster Satz ganz genau: Zahl, Ort oder Uhrzeit statt „irgendwann“. Nur, was stimmt oder klar erfunden ist.
- „Alle 3 Sekunden etwas Neues“ heißt neue Handlung, Reaktion oder Fahrt, nicht alle 3 Sekunden schneiden.
- Die Hauptfigur bleibt von Schnitt zu Schnitt an derselben Stelle im Bild.
- Vor der Wendung ein kurzer ansteigender Ton, der Einschlag genau auf dem Bild der Wendung. Nur ElevenLabs, abspeichern.
- Kamerafahrten beginnen und enden langsam, nie gleichmäßig.
- Stimme: kurze Pause vor dem wichtigen Wort, Stimme geht hoch und runter. Gehetzt oder eintönig heißt neu sprechen.
- Titel unter 60 Zeichen, zehn aufschreiben, den besten nehmen. Vorschaubild höchstens 4 Wörter, nicht den Titel wiederholen.
- Kommentar: eine Frage, auf die man mehr als ein Wort antwortet.

## Vorbild nehmen, nie kopieren (Regel 17)
Ein starker Film als Vorbild, nur das Muster in 5 Punkten: Sekunde 0 bis 3, offene Frage, Wendung, Länge, Titelbau. **Mindestens 5 von 6 sind neu:** Thema, Figuren, Ort, Wendung, erster Satz, Titel. Dasselbe Vorbild höchstens zweimal nacheinander, jeder vierte Film probiert ein neues Muster. In die Meldung: `Vorbild: … | Muster: … | neu: …`.

## Schönere und abwechslungsreichere Menschen (Regel 18)
- Gute: ausgewogenes Gesicht, klare Kieferlinie, wache Augen mit Lichtpunkt, gesunde Haut ohne harte Flecken, Frisur mit Form, Kleidung, die sitzt. Kleine Eigenheiten (Sommersprossen, Brille, Grübchen), kein Puppengesicht.
- Böse: gepflegt, aber Blick ohne Wärme, Augenringe, Lächeln nur mit dem Mund, Licht von der Seite. Nie über Hautfarbe, Gewicht, Alter, Behinderung oder Narben.
- Vor dem Bauen die letzten 5 Hauptfiguren ansehen und mindestens 4 Merkmale ändern. Testbild von vorn und schräg, bevor Szenen gebaut werden.

## Stadt und Nacht (wo es zur Szene passt)
Häuser mit Fensterrahmen, Simsen, Rohren und Dachkanten (`InstancedMesh`). Nachts leuchten nur manche Fenster, warm und kalt gemischt. Laternen und Scheinwerfer bekommen weiche Lichtkegel im Dunst. Regen als kurze Streifen an der Kamera vorbei, Ringe und Spiegellicht in Pfützen. Feste Zufallszahl, damit nichts flackert.

## Hautfarbe (für alle neuen Filme mit Menschen)
- Haut ist warm und lebendig: nicht grau, nicht orange, nicht wie Plastik. Wangen, Nase, Ohren und Finger nur leicht rötlicher, weicher Übergang, keine Flecken.
- Das regelt `engine/haut.js` seit dem 28.12. selbst: neue wärmere Töne, sanftere Röte, und `treu` (Vorgabe .55): blaues Licht entfärbt die Haut kaum noch, Lampenlicht färbt sie weniger orange. Soll jemand absichtlich blau oder grün leuchten: `m.hautMat.userData.haut.uTreu.value=.1`.
- Trotzdem vor dem Rechnen ein Probebild mit Gesicht und Hand bei Tag und bei Nacht ansehen. Gesicht, Hals und Hände haben denselben Ton.
- Verschiedene Hauttöne nehmen (Namen in `HAUT`), jeder natürlich.

## Sagen, welcher Film gemeint ist (Regel 20)
- Jede Meldung und Frage beginnt mit: Film: „Titel“ (Kanal, kurz oder lang). Dann „Darum geht es: …“, dann die Frage, dann ein Rat. Nie nur eine Nummer.

## Wasserzeichen (Regel 21)
**Regel (jedes neue Video):**
- Das @ des Kanals und direkt darunter die 22 stehen auf Dingen **in** der Szene, nie als Aufkleber über dem Bild. Das Zeichen geht mit Falten, Licht, Schatten, Schärfe und Kamera mit und wird von Figuren verdeckt.
- Schreibweise genau: `@alis.clips_22` (`'ali-clips'`) und `@die.psyche_22` (`'die-psyche'`), darunter `22`. Nie gespiegelt, nie anders geschrieben.
- Mindestens einmal in den ersten 5 Sekunden, einmal in der Mitte, einmal in der stärksten Szene. In den meisten Szenen einmal, nie zweimal gleichzeitig groß im Bild.
- Möglichst nahe der Bildmitte oder an der Hauptfigur. Die @-Zeile ist bei 1080 Breite mindestens 260 Pixel breit.
- Mindestens zwei verschiedene Gegenstände je Video. Was ein Zeichen trägt, trägt es in allen Szenen gleich.
- Nie über Gesicht, Untertitel (66 % Höhe), Zahlen, Beweis oder Pointe. Niemand schaut es an oder spricht darüber.
- Es passt zu Welt und Zeit: Schablone auf Kiste und Sack, Stempel auf Papier, Emaille- oder Holzschild, Stickerei, Druck. Die 22 ist die einzige Ausnahme von „Zahl im Bild nur, wenn sie gesprochen wird“.

**Aufrufe** (in `bau(b)`, nicht im Tick):
```js
import {marke,aufGeo,shirtMarke,markePixel} from '../../engine/marke.js';
// Kleidung: teil = Name in m.teile. Farbe wählt sich hell oder dunkel nach dem Stoff
shirtMarke(m,'oben','ali-clips');                                           // Brust
shirtMarke(m,'oben','ali-clips',{ort:'ruecken',stil:'schablone'});          // Rücken
shirtMarke(m,'latzhose','die-psyche',{stil:'gestickt'});                    // auf dem Latz
// Gegenstand (eigenes Netz oder Requisit aus welt.js), erst Größe setzen, dann drucken
aufGeo(W.kiste(b,{pos:[.4,0,0],b:.8,h:.5}),'ali-clips',{breite:.62,stil:'schablone',versatz:[0,.02]});
aufGeo(sack,'ali-clips',{breite:.42,stil:'schablone',farbe:'#7a2318'});     // folgt den Beulen
aufGeo(W.fass(b),'die-psyche',{breite:.42,stil:'gemalt',radius:.32});       // um das Fass gewickelt
// Schild, Plakat, Tasse: eigene Lage, pos = Punkt auf der Fläche, +z zeigt von ihr weg
marke('ali-clips',{breite:.62,stil:'emaille',pos:[0,1.9,0],eltern:b.s});    // mit Blechplatte
marke('die-psyche',{breite:.5,stil:'plakat',pos:[.6,1.8,.002],eltern:b.s}); // 3:4 in Kanalfarbe
marke('ali-clips',{breite:.068,radius:.0395,pos:[0,.052,.0395],eltern:tasse}); // Tasse aus welt.js
// Prüfen, im Tick nach b.kamera: {breite: Pixel der @-Zeile bei 1080, mitte:[x,y] 0–1, richtig: nicht gespiegelt}
console.log(markePixel(b,m.teile.oben));
```
- Stile: `druck schablone stempel emaille geschnitzt gemalt gestickt plakat`. Weitere Angaben: `farbe`, `grund` (Fläche hinter dem Zeichen, bei `marke`), `deck`, `rau`; bei `aufGeo` `richtung` (Vorgabe `[0,0,1]`), `versatz:[rechts,hoch]`; bei `shirtMarke` `breite` oder `hoehe`, `hoch`, `seite` in m.
- `breite` ist die ganze Breite des Zeichens in m. Faustregel für das Bild: Pixel = 920 · breite / (Abstand · tan(fov/2)). Für 260 Pixel bei `fov` 36 und 27 cm Brustdruck (Vorgabe beim Mann) höchstens 2,9 m Abstand.
- Meldungen ernst nehmen: `nur … % des Zeichens liegen auf der Fläche` (zu groß oder verrutscht), `Zeichen ist gespiegelt`. Ob Haare, Arme oder andere Lagen davor sind, sagt `markePixel` nicht: Bild ansehen.
- Bei Bretterkisten `versatz` so wählen, dass die @-Zeile auf einem Brett liegt und nicht in der Fuge. Die Latzhose hat hinten nur Träger.

## Titel und Schluss (Regel vom 28.12., für jeden Film)
- Immer ein Titel, der stark neugierig macht (Clickbait), aber nur verspricht, was im Film wirklich vorkommt.
- Lange Videos brauchen zusätzlich ein eigenes Vorschaubild (1280 x 720, JPG). Kurze Filme nicht.
- Kein Film hört mitten im Satz auf: Vor der Abgabe die letzten 10 Sekunden der fertigen Datei prüfen. Der letzte Satz muss ganz zu hören sein, danach bleiben mindestens 0,3 Sekunden.
- In jede Fertig-Meldung gehört die Zeile „Ton: nur ElevenLabs“, vorher an der Tonliste nachgesehen.
