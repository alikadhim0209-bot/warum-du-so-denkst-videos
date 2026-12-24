# Welt-Katalog (`engine/welt.js`)

```js
import * as W from 'welt';
bau(b){
  const w = W.wohnzimmer(b, {wand:'#c9d2c4', nacht:false});      // Raum + Licht + Umgebung
  const t = W.tasse(b, {pos:[...w.plaetze.tisch], farbe:'#c5392e'}); // Requisite auf den Tisch
  m.position.set(...w.plaetze.mitte);
  return (t,u)=>{ b.kamera([.6,1.5,3.2],[0,1.2,0],36,{t}); };
}
```

Anschauen: `engine/test_welt.html` (`bild(name,t,kameraNr)`, Namen: jeder Ort, `r_<requisite>`, `mit_<ort>` = Ort mit zwei Figuren, dafür `?mensch` an die Adresse hängen).

## Grundregeln
- Meter, y oben. Requisiten: Ursprung = Standfläche Mitte, Vorderseite +z. Wandsachen (Bild, Uhr, Fenster, Tür, Heizkörper): Rückseite bei z=0. Farben sind `#rrggbb`, Oberflächen `'typ:#farbe'`.
- **Jede Requisite** nimmt zusätzlich `pos:[x,y,z]`, `rot:y` oder `[x,y,z]`, `s` (Maßstab), `saat`, `eltern`. Erstes Argument `b` (Bühne) gibt eine eigene Gruppe zurück; erstes Argument `B` (Bauer, siehe unten) fügt sie in ein gemeinsames Netz ein (schneller).
- **Jeder Ort** nimmt zusätzlich `licht:false` (nur Aufbau) oder `licht:{…}` (überschreibt `b.licht`-Werte), `umgebung:'name'`, `eltern`, `saat`; Orte im Freien auch `zeit:'tag|mild|abend|morgen|grau|winter|nacht|wueste'` und `himmel:false` oder `himmel:{…}`. Rückgabe: Gruppe mit `plaetze` (benannte Punkte), draußen meist `hoehe(x,z)` (Geländehöhe).
- Bewegung (Wind, Flammen, Vögel, Uhr, Wasser) läuft von selbst: `film.html` ruft vor jedem Tick alle `b.weltTicks` mit der Szenenzeit auf. Reine Funktion von t.
- Hochkant sieht man nur ca. 1,6 m links/rechts bei z=-2. Figuren bei `plaetze.mitte` aufstellen, Kamera ca. 3–4,6 m davor, Augenhöhe 1,5.
- Bewegliche Teile: `gruppe.teile.<name>` ist ein Objekt3D zum Drehen/Schieben: `radVL radVR radHL radHR` (Auto, Oldtimer, Kutsche), `radV radH` (Fahrrad), jeweils nur ohne `starr:true`, `lenkrad` (autoInnen), `tuer` (zimmertuer, haustuer, treppenhaus), `deckel`, `flamme`, `kugel` (globus), `schwanz` (fisch).

## Orte innen
Alle ohne Vorderwand (Kamera steht bei +z).

| Ort | Optionen (Vorgabe) | `plaetze` |
|---|---|---|
| `wohnzimmer` | wand `#c9d2c4`, boden, sofa, vorhang, teppich, nacht `false` | mitte sofa tisch tuer |
| `kueche` | wand, front `#5f8a80`, fliese, kuehlschrank, lampe, tisch (`false` = ohne Esstisch) | mitte tisch arbeitsplatte herd |
| `bad` | wand, fliese `#8fb9ae`, leiste, tuch, wasser `true` | mitte waschbecken wc wanne |
| `schlafzimmer` | wand, akzent, vorhang, decke, zier, nacht | mitte bett kissen |
| `buero` | wand, akzent, boden | mitte platz1 tisch1 |
| `labor` | wand, front | mitte platte mikroskop |
| `klassenzimmer` | wand, alt `false` (historisch, für Berlin 1904), text (Tafelanschrift) | mitte tafel pult |
| `werkstatt` | wand, lochwand | mitte werkbank |
| `treppenhaus` | wand, sockel, tuer, laeufer, auf `0` (Türwinkel) | mitte tuer schloss |
| `flugzeugkabine` | sitz `#3a5a86`, reihen (begrenzt die Sitzreihen) | gang sitzL fensterL |
| `autoInnen` | leder, aussicht `garten stadt nacht himmel`, tempo (m/s, Landschaft zieht vorbei), scheibe `false`, spiegel `true` (für Kamera an der Windschutzscheibe `false`), vorne `true` | fahrer beifahrer lenkrad |
| `ubootraum` | farbe, alarm `false` (rotes Licht) | mitte tafel |

Bausteine: `raum(B,{b,zh,zv,h,wand,boden,links,rechts,sockel…})`, `wand(B,b,h,stoff,löcher,o)`, `sockel`, `aussicht(B,w,h,art,pos,rot,hell)`.

## Orte draußen

| Ort | Optionen | `plaetze` |
|---|---|---|
| `strasseStadt` | breite `5.6`, stand `gehweg`/`fahrbahn`, autos `false`, laub, zeit | mitte (y=.12) fahrbahn cafe gully |
| `strasse1900` | backstein, oldtimer, kutschen `false`, lampen `false` | mitte (y=.05) kutsche |
| `hafen1919` | riss `0..1` (Tank platzt auf) | mitte tank |
| `piazzaItalien` | turm `true`, brunnen `false` | mitte turm cafe |
| `wald` | arten (Liste für `baeume`) | mitte stumpf |
| `regenwald` | asthoehe `2.35` (waagerechter Ast fürs Faultier) | mitte ast |
| `wiese` | – | mitte baum |
| `strand` | wasser, boot, schirm `false` | mitte ufer |
| `moor` | treibsand `true` | mitte (Höhe des Lochs) |
| `wueste` | schaedel `false` | mitte |
| `berge` | huette `false` | mitte |
| `unterwasser` | fische `false` | mitte |
| `weltraum` | boden `mond`/`mars`/`null` (frei schwebend), planet, ring | mitte |
| `stadtPanorama` | zeit (nachts leuchtende Fenster) | mitte |
| `nachtfelder` | hoehe `0` (Boden) oder z. B. `60` (Blick aus dem Ballon) | mitte |

Für die Filmthemen: Wombat `wiese`, Specht `wald`, Gecko `wohnzimmer`+`fenster`, Faultier `regenwald`, Oktopus `unterwasser`, Finger `bad`, Zwiebel `kueche`, Flugzeugfenster `flugzeugkabine`+`flugfenster` (nah), Gully `strasseStadt`+`gully`, Airbag `autoInnen`, Sekundenkleber `werkstatt`, Schloss `treppenhaus`+`schlossbeschlag`, Treibsand `moor`, Ballonflucht `nachtfelder`, U-Boot `ubootraum`, Melasse `hafen1919`+`melassetank`, Kluger Hans `strasse1900` / `klassenzimmer{alt:true}`, Pisa `piazzaItalien`+`schieferTurm`.

## Bauwerke und Großes
`haus(B,{b,stock,eg,hs,art:'altbau|backstein|modern|italien',farbe,laden:0-3,balkon,laeden,blumen,nacht,dach,detail,achsen,tuer,nr})` Fassade, Vorderseite +z · `melassetank{r,h,farbe,riss:0-1,leck,melasse}` · `schieferTurm{neigung:.07}` · `planet{art:'erde|mond|mars|gas',r,ring,fein}` · `rakete`

## Fahrzeuge
`auto{form,farbe,starr,chrom}` mit form aus `AUTOFORMEN`: kompakt limousine kombi suv klassiker transporter taxi oldtimer · `oldtimer{farbe}` (um 1915) · `kutsche{farbe,dach}` · `handkarren{ladung}` · `fahrrad{farbe,damen,korb}` · `ruderboot{l,farbe}` · `rad`

Räder drehen: `const a=W.auto(b,{form:'taxi'}); … for(const k of ['radVL','radVR','radHL','radHR']) a.teile[k].rotation.x = weg/.31`

## Möbel und Wohnen
`stuhl{art:'holz|buero',holz,polster,sitz,lehne:'staebe|sprossen'}` · `hocker{r,h,holz}` · `tisch{l,t,h,holz,art:'holz|rund|modern'}` · `sofa{l,t,stoff,kissen:[…],decke}` · `sessel{stoff,kissen}` · `bett{b,l,holz,decke,kopf:'holz|polster',kopfstoff,zier}` · `bank{l,holz}` · `regal{b,h,t,n,holz}` (gefüllt) · `kommode{b,h,t,reihen,spalten,holz,griff}` · `schrank{b,h,t,tueren,holz,griff}` · `nachttisch` · `buch{b,h,d,farbe,offen}` · `buecher{w,h,t,luecke}` (Reihe) · `stehlampe{h,schirm,metall,art:'schirm|bogen'}` · `tischlampe{schirm,fuss,art:'schirm|gelenk',farbe}` · `haengelampe{l,farbe,art:'glocke|kugel|papier'}` (Ursprung = Decke) · `kerze{h}` · `topf{r,h,stoff}` · `topfpflanze{art:'monstera|farn|haenge|kaktus|strauch',topf}` · `vase{h,farbe,blumen:[Farben]}` · `bilderrahmen{b,h,rahmen,motiv}` · `uhr{r,rahmen,zeit:10.15,tempo}` · `teppich{b,l,farbe,farbe2,farbe3,rund}` · `vorhang{b,h,stoff,tiefe,raff}` · `fenster{w,h,rahmen,fluegel,sprossen,aussicht,hell}` · `heizkoerper{w,h}` · `zimmertuer{w,h,farbe,griff,art,auf,glas}` · `wc{zu}`

## Geräte
`bildschirm{b,inhalt,hell}` · `fernseher{b,inhalt,fuss}` · `laptop{farbe,auf,inhalt}` · `handy{farbe,inhalt,steht}` · `tastatur` · `maus` · `radio` — inhalt: `diagramm himmel code apps karte text` oder eigene Funktion `(g,W,H)=>…` (Canvas).

## Küche und Essen
`tasse{farbe,voll,untertasse}` · `teller{r,farbe,rand}` · `schuessel{r,stoff}` · `glas{h,voll:'wasser'|#farbe|null,art:'becher|wein'}` · `flasche{h,farbe,etikett,deckel,klar}` · `messer{l,griff}` · `brett{b,t,holz}` · `topfKueche{r,h,stoff,deckel,art:'topf|pfanne'}` · `frucht`/`obst{art:'apfel|banane|birne|karotte|tomate|trauben|zitrone|zwiebel',r,farbe}` · `obstschale{stoff}` · `brot` · `wasserkocher{stoff}`

## Werkzeug, Labor, Technik
`werkzeug{art:'hammer|zange|saege|schraubendreher|schluessel|bohrer',farbe}` · `werkzeugkasten{farbe}` · `eimer{stoff,voll}` · `besen` · `leiter{h,stoff,art:'steh|anlege'}` · `schluessel` · `farbdose{farbe}` · `kolben{art:'erlenmeyer|rund|becher',h,farbe}` · `mikroskop` · `globus` · `handrad{r,farbe,speichen,starr}` (mit `starr:false` als Teil `rad` drehbar) · `manometer{r,wert:0-1}` · `schlossbeschlag{griff}` · `haustuer{w,h,farbe,stein,griff,nr,oberlicht,briefschlitz,auf}` · `flugsitz{n,farbe,farbe2}` · `flugfenster{loch,rollo:0-1}` (mit Entlüftungsloch)

## Lager und Straße
`koffer{farbe,griff,art:'rolle|alt'}` · `karton{b,h,t,offen}` · `kiste{b,h,t,holz}` · `fass{r,h,farbe}` · `tonne{farbe}` · `zeitung` · `papierkorb{stoff}` · `laterne{h,farbe,an,art:'alt|modern'}` · `zaun{l,h,art:'latten|metall|weide',stoff}` · `verkehrsschild{art:'achtung|halt|stopp|tempo|verbot|name',h,text}` · `ampel{h,zeigt:'rot|gelb|gruen'}` · `poller` · `hydrant{farbe}` · `briefkasten{farbe}` · `gully{art:'rund|rost'}` · `blumenkasten{l,stoff,farben}` · `cafetisch{platte,stuhl}` · `schirm{r,farbe,farbe2}`

## Natur
Requisiten: `baum{art,hoehe,saat,farbe,dichte}` mit art aus `BAUMARTEN` (linde eiche birke ahorn obst pappel zypresse pinie tanne kiefer palme kahl urwald weide) · `busch{hoehe,breit,dicht,farbe}` · `hecke{l,h,t,farbe}` · `efeu{w,h,n}` · `farn{r,n,farbe}` · `blattpflanze{r,n,farbe}` · `blumen{n,r,hoehe,farben}` · `felsen{n,r,farbe,hoch,saat}` · `pilz{n}` · `baumstumpf{r,h}` · `baumstammLiegend{l,r}` · `vogel{farbe,schnabel,sitzt}` · `fisch{farbe,streifen}` · `koralle{art:'ast|hirn|faecher|roehre',h,farbe}`

Flächen und Mengen (erstes Argument `b`):
- `himmelswelt(b,{art,sonne,nebel,wolken,licht,…})` kompletter Himmel mit Licht, Nebel, Wolken, Umgebung (Arten: `HIMMEL`) · `sterne(b,{n})` · `wolken(b,{n})`
- `gelaende(b,{weite,n,h:(x,z)=>y,stoff:'wiese|waldboden|sand|schnee|erde|fels',ton:(x,y,z)=>Farbe|Zahl})` · `bergkette(b,{r,hoehe,schnee,farben})` · `wasser(b,{weite,pos,farbe,wellen,tempo})`
- `gras(b,{weite,tiefe,hoehe,gelaende,aus:(x,z)=>bool,max,farbe:[unten,oben],blumen})` · `blumenwiese` · `schilf(b,{orte})` · `kiesel(b,{n,weite,gelaende})` · `vogelschwarm(b,{n,mitte})`
- `baeume(b,[{art,hoehe,saat}],[{pos,s,rot}],{eltern,nah:13})` viele Bäume instanziert, ab `nah` Metern vom Ursprung grobe Fassung ohne Schatten
- `streue(b, B=>W.pilz(B,{}), [{pos,rot,s}], {schatten,grob})` beliebige Requisite vielfach

## Eigenes bauen: `Bauer`
```js
const kasten = W.requisit((B,o)=>{
  B.kontakt(.5,.4);                                   // weicher Bodenschatten
  B.q(.4,.3,.3,'holz:#b48a58',[0,0,0],null,{r:.01});  // Quader, steht auf pos, runde Kanten
  B.zyl(.02,.1,'chrom:#ccd0d4',[0,.3,0]);             // Zylinder
  B.dreh([[0,0],[.05,0],[.04,.1]],'porzellan:#fff');  // Drehkörper, {glatt:3} rundet das Profil
},{});
```
Weitere Methoden: `polster` (gewölbt), `kug`, `rohr(punkte,r)`, `stab(a,b,r)`, `form(umriss,tiefe,…,{loecher})`, `geo(BufferGeometry)`, `fl` (Fläche), `boden`, `tafel(w,h,name,(g,W,H)=>…,pos,rot,{leucht,px})` (Canvas-Bild), `teil(name,pos,rot,fn)` (beweglich), `in(pos,rot,s,fn)` (verschachteln), `fern(fn)` (Hintergrund: grobe Netze, kein Schatten), `zf(a,b)`/`wahl(liste)` (fester Zufall).

Oberflächentypen
- mit gebackener Textur: putz wand beton asphalt pflaster gehweg ziegel stein holz altholz dielen parkett fliesen metro zement marmor terrazzo erde waldboden wiese sand fels rinde birke stoff pluesch teppich leder metall eisen dach schnee karton welle
- glatt: glatt matt seide plast gummi chrom blank gold porzellan lack email spiegel milchglas
- durchsichtig: glas klarglas scheibe fluessig scheibenglas · leuchtend: leucht schirm scheinwerfer · Fensteratlas: fenster fensternacht

## Tempo
Gemessen bei 1080×1920, Ort allein ohne Figuren, Rechenzeit je Folgebild (Software-Grafik nutzt praktisch einen Kern; Maschine war geteilt, Streuung ca. ±20 %):

| Sekunden je Bild | Orte |
|---|---|
| 1,1–1,5 | wueste, buero, weltraum, labor, bad, strand, hafen1919, autoInnen, klassenzimmer, ubootraum, kueche, treppenhaus, wohnzimmer, stadtPanorama, werkstatt |
| 1,6–2,1 | unterwasser, flugzeugkabine, schlafzimmer, piazzaItalien, nachtfelder, strasse1900 |
| 2,1–2,6 | berge, moor, strasseStadt, wiese |
| 3,1–4,4 | regenwald, wald |

- Aufbau: Innenräume 0,1–1,0 s, draußen 0,2–1,8 s; `strasseStadt` 1,6 s, beim allerersten Mal ca. 3–4,5 s (mit Backen).
- Beim ersten Gebrauch wird jede Oberfläche einmal je Browser gebacken (0,25–0,9 s je Typ, ein Raum braucht 6–12 Typen). Das erste Bild eines Render-Prozesses dauert deshalb deutlich länger, danach nicht mehr.
- Orte rechnen einen Tiefen-Vorlauf (jeder Bildpunkt wird nur einmal schattiert). Abschalten: `{vorlauf:false}`. Nötig nur, wenn man Laub-Netze eines Orts durchsichtig machen will.
- Teuer sind Laub und Gras vor der Kamera. Wer einen schnellen Hintergrund braucht: Innenräume, strand, wueste, weltraum, hafen1919. Szenen im Wald kurz halten.
