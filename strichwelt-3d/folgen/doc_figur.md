# figur.js: die Strichfiguren

Ein Baukasten fuer alle Figuren der vier Folgen. Jede Figur ist eine auf Canvas gezeichnete Ebene, die sich zur Kamera dreht, einen echten Schatten wirft und von Autos, Glas, Regen und anderen Figuren richtig verdeckt wird. Alles haengt nur von `t` und der Pose ab, nichts wird aufsummiert: Bereiche duerfen einzeln gerendert werden.

Dateien: `figur.js` (nur diese importieren), dazu `figur_mal.js`, `figur_kopf.js`, `figur_rumpf.js`, `figur_requisiten.js`, `figur_posen.js`, `figur_looks.js`. Lauffaehiges Beispiel: `figur_beispiel.js`.

```js
import { Figur, Ding, IchHaende, LOOKS, PASSANTEN, LICHT, SCHRITT, menge, insAuto, mische, posenspur, redet, plappert, variante } from './figur.js';
```

## 1. In drei Zeilen

```js
const dale = new Figur(LOOKS.dale, { groesse: 1, licht: 'tag' });   // einmal in bau()
S.add(dale.g); dale.g.position.set(-0.5, 0, 0);                       // Punkt zwischen den Fuessen, Meter
dale.zeige({ haltung: 'zeigt', gesicht: 'frech', sprechen: redet(plan, t, 3.2, 5.0) }, cam, t);  // in jedem Bild, NACH der Kamera
```

- Groesse 1 = 1,74 m hoch, Kopfradius 0,30 m, Huefte 0,63 m, Schulter 1,10 m, Kopfmitte 1,44 m. Autos sind ca. 1,4 m hoch, das Verhaeltnis stimmt mit dem Original.
- `cam` muss schon die Stellung dieses Bildes haben. `zeige()` immer nach der Kamera und nach dem Setzen von `g.position` aufrufen.
- `g.rotation` hat keine Wirkung auf das Aussehen (die Ebene dreht sich immer zur Kamera). Blickrichtung ueber `richtung`, `nach` oder `gier`.
- Optionen: `groesse`, `licht`, `schatten` (Schlagschatten, an), `bodenschatten` (weicher Fleck unter den Fuessen, an), `ordnung` (renderOrder, 2; Glas hat 5, Regen 8), `saat` (Zufallszahl fuer Kopfform und Blinzeltakt), `guete` (Schaerfe, 1.45), `nebel` (an).
- Schaerfe und Strichstaerke passen sich von selbst an die Bildgroesse an (gemessen am Original). Nichts zu tun, auch bei Grossaufnahmen.
- Links/rechts meint IMMER die Bildseite, nicht die Koerperseite: `hand: { r: ... }` ist die rechte Hand im Bild.

## 2. Pose: ein flaches Objekt

Alles ist freiwillig; `{}` ist eine ruhig stehende Figur mit dem Gesicht aus dem LOOK.

| Feld | Bedeutung |
|---|---|
| `haltung` | Name der Gesamthaltung, siehe 3 |
| `arme`, `beine` | einzeln uebersteuern: `arme: 'winkt'` oder je Seite `arme: { r: 'winkt', l: 'inhueften' }`, `beine: 'sitzt'` |
| `richtung` | -1 (nach links) .. 0 (zur Kamera) .. 1 (nach rechts). Dreht Rumpf und Kopf bis 3/4 und spiegelt die Haltung |
| `nach` | Blickrichtung in der Welt statt `richtung`: Winkel wie `rotation.y` eines Autos (0 = +x), Vector3, [x,y,z] oder ein Objekt (`nach: cop.g`). Figur dreht sich passend zur Kamera, bei Bedarf bis zur Rueckansicht |
| `gier` | nur der Kopf: -1..1 (1.5 = fast Profil) |
| `schaut` | Kopf zu einem Weltpunkt/Objekt drehen (`schaut: cam` = in die Kamera) |
| `koerper` | nur der Rumpf: -1..1 |
| `hinten` | `true` = Rueckansicht (mit `richtung`/`gier` als leichte Drehung) |
| `blick` | Pupillen `[-1..1, -1..1]` (x rechts, y unten) |
| `kopfneig`, `nick` | Kopf kippen (rad, + = nach rechts), nicken (+ = nach unten) |
| `neigung`, `dreh` | Oberkoerper beugen, ganze Figur drehen (rad, + = im Uhrzeigersinn) |
| `gesicht` | Name einer Miene oder `{ augen, brauen, mund }`, siehe 4 |
| `sprechen` | Mundoeffnung 0..1; `redet(plan, t, von, bis)` liefert sie aus dem Zeitplan, `plappert(t, k)` ohne Zeitplan. Laune bleibt lesbar (trauriger, schreiender, grinsender Sprechmund) |
| `hand` | Handziele, siehe 5 |
| `fuss` | ebenso fuer Fuesse `{ r: [x, y], l: [x, y] }` |
| `handform` | `'faust' 'finger' 'daumen' 'offen' 'schale' 'klein' 'zwei' 'drei'` oder je Seite `{ r: 'finger' }` |
| `haelt` | Requisite, siehe 6 |
| `laufphase` | 0..1 je Doppelschritt; ohne Angabe laeuft sie mit t. Mit Weg: `laufphase: weg / (SCHRITT.geht * groesse)`, dann rutschen die Fuesse nicht (`SCHRITT.geht` 0.96 m, `rennt` 1.9 m) |
| `sitzhoehe` | Hoehe der Sitzflaeche in m (Vorgabe 0.45) |
| `schweiss`, `traenen`, `roetung` | 0..1 |
| `wind` | -1..1: Haare, Krawatte, Rocksaum wehen nach links/rechts |
| `nass` | 0..1: klebrige Haare, Tropfen |
| `stoss` | -1 (gestaucht) .. 1 (gestreckt), z. B. 0.15 s nach einem Aufprall ausklingen lassen |
| `brille` | `'auf'`, `'hoch'` (auf der Stirn), `'nase'`, `null` |
| `hut` | `null` nimmt den Hut ab, `'polizei'` setzt einen auf, `{ art, farbe, text }`; `hutversatz: [x, y, rad]` in Kopfradien (y nach unten) laesst ihn abheben |
| `bart`, `bartrutsch` | `'klebe'`, `'schnauzer'`, `null`; Klebebart haengt schief 0..1 |
| `uhr`, `goldkette`, `medaille`, `gurt`, `halskrause` | `uhr: 'l'`, `goldkette: true`, `medaille: { text: 'SAFEST DRIVER' }`, Sicherheitsgurt `gurt: 'l'` oder `'r'`, `halskrause: true` |
| `misch` | `{ a: poseA, b: poseB, u: 0..1 }`, einfacher ueber `mische(a, b, u)` oder `posenspur` |
| `versatz`, `kopfversatz` | Verschieben in m `[x, y]`, y nach oben (Huepfen, Abheben) |
| `tiefe` | Ebene in m auf die Kamera zu schieben, falls sie in etwas steckt |
| `kippt` | 0 = bleibt senkrecht, 1 = kippt ganz mit der Kamera (Vogelperspektive). Vorgabe: ab 25 Grad weich |
| `deckung`, `sichtbar`, `schatten`, `bodenschatten` | 0..1, an/aus |
| `blinzeln: false`, `strich: 1.2`, `beinlang: 1.1`, `raum: 1` | Blinzeln aus, Kontur dicker, laengere Beine, mehr Platz (m) um die Figur, falls etwas abgeschnitten wird |
| `nurKopf` | nur der Kopf (Vignetten, Passfoto) |
| `vorne: (c, S, L) => {}` | eigene Zeichnung davor, Einheit Kopfradius, y nach unten, Ursprung Boden |

## 3. Haltungen (`haltung`)

Stehen: `steht wartet breit lehnt inhueften verschraenkt daumenguertel denkt kratztkopf betet`
Bewegen: `geht rennt schleicht hinkt schiebt zieht jubelt springt(beine) tanzt tritt`
Unten: `sitzt sitztamsteuer sitztboden gelehnt kniet hockt buecktsich beugtvor liegt liegtlaessig`
Zeigen: `zeigt zeigthoch winkt salutiert daumen drehtfinger kleinzeigen haeltauf` (Hand auf) `reicht dirigiert klatscht`
Halten: `haelt haelthoch haeltvor traegt telefoniert trinkt isst schreibt liest haemmert schirm geigt`
Gefuehl: `haendehoch schultert fassungslos haareraufen haeltnacken aufsherz haendereiben`
Luft: `faellt fliegt schwebt` und `versinkt` (`sinkt: 1` = Huefthoehe in Kopfradien)

- Armnamen fuer `arme`: alle oben ausser den reinen Beinhaltungen, dazu `haengt locker schoss amsteuer hintermkopf aufbauch arm`.
- Beinnamen fuer `beine`: `steht breit standspiel geht rennt hinkt schleicht sitzt sitztamsteuer sitztboden gelehnt lehnt kniet hockt springt faellt fliegt liegt liegtlaessig schwebt tanzt tritt buecktsich beugtvor versinkt`.
- Gerichtete Haltungen (gehen, rennen, sitztamsteuer, schieben, zeigen ...) schauen von selbst nach rechts. Nach links: `richtung: -1`.
- Extra: `zeigwinkel` (rad, 0 waagrecht, + nach oben), `trink` 0..1 (Becher am Mund), `tritt` 0..1, `seite: -1` (die andere Hand macht es).
- Einige bringen Miene oder Requisite mit (hinkt, faellt, fliegt, jubelt, fassungslos, haareraufen, telefoniert, trinkt, schirm); mit `gesicht`/`haelt` ueberschreibbar (`haelt: null` = leer).

Uebergaenge:

```js
f.zeige(mische({ haltung: 'steht' }, { haltung: 'winkt' }, u), cam, t);
f.zeige(posenspur([[0, { haltung: 'steht' }], [1.2, { haltung: 'zeigt' }, 0.25], [2.4, { haltung: 'fassungslos' }]], t), cam, t);
// [Zeit, Pose, Uebergangsdauer = 0.22]; schwingt leicht ueber
```

## 4. Gesichter

Mienen (`gesicht: 'panik'` oder `{ art: 'panik', mund: 'o' }`):
`neutral frech dreist freude gierig unschuld betroffen schmerz schreck panik ertappt nervoes wut zorn streng gleichgueltig muede schlaeft zufrieden misstrauisch weint tot staunt`
(`ertappt` ist das flache Ringaugen-Gesicht aus Sekunde 55 des Originals.)

- `augen`: `offen halb muede wuetend zu strahlend gekniffen tot weit flach gross dollar` (auch `augenL`, `augenR` einzeln)
- `brauen`: `normal hoch wuetend traurig skeptisch frech streng keine`
- `mund`: `zu klein laecheln schief traurig wellig o offen staunen schrei grinsen zaehne`

## 5. Haende auf Ziele

```js
hand: { r: [0.62, 1.25] }                       // Meter in der Bildebene der Figur, x nach rechts, y ueber dem Boden
hand: { l: new THREE.Vector3(1, 0.8, 0) }         // Weltpunkt oder Objekt: die Hand liegt im Bild genau darauf
hand: { r: { ziel: griff, form: 'offen', vor: true, ellbogen: -1, zeig: 1.57, winkel: 0.2 } }
```

Der Schlauch-Arm biegt sich von selbst; ist das Ziel zu weit, streckt er sich (Cartoon). `ellbogen` 1/-1 kippt die Seite, `vor: true/false` zwingt den Arm vor/hinter den Kopf, `zeig` ist der Fingerwinkel, `winkel` dreht die Requisite.
Nach `zeige()`: `f.hand('r')`, `f.kopfpunkt()`, `f.punkt(x, y)` liefern Weltpunkte (z. B. um 3D-Teile oder Funken anzusetzen). Vor dem ersten `zeige()` gelten die Punkte der stehenden Grundhaltung.

## 6. Requisiten

`haelt: 'becher'` (fuehrende Hand), `haelt: { l: 'klemmbrett', r: { was: 'zettel', text: 'PAID', winkel: 0.2, gross: 1.3 } }` oder eigene Zeichnung `haelt: (c, z) => {...}` (Einheit cm, Ursprung Faust, y nach unten). Allgemein: `winkel` (rad), `gross`, `farbe`, `spiegel`.

`telefon`(text) `telefonrueck hoerer aktenkoffer aktenkofferoffen`(leer) `koffer`(text) `zettel`(text, kopf, breit, hoch) `strafzettel papierrolle`(lang) `strafliste becher tasse cocktail saft stempel`(text) `grossstempel`(text, wie PAID im Original) `stoppuhr`(text, zeit, tempo, r) `hammer`(Richter) `schlosserhammer schluessel foto`(bild: fn) `kuchen`(kalt, text) `geigenkasten geige bogen zange kralle`(offen) `geldbuendel geldschein geldfaecher klemmbrett`(text) `notizblock notizbuch`(text) `stift regenschirm regenschirmzu axt schlauchduese`(wasser) `gartenschlauch`(wasser) `giesskanne`(kipp) `spaten leuchtstab kelle`(text) `schild`(text, breit, hoch, stiel) `zeitung`(text) `eis donut popcorn pfannkuchen handtasche`(text = Taxameter) `einkaufstuete taschentuch lappen lampe farbrolle kleisterrolle lenkrad briefkasten zwerg latte medaille nudelholz kreuzschluessel brecheisen fernbedienung schnuller spiegel thermos streichholz`

Dasselbe ohne Figur, z. B. fliegender Hut, Zettel in der Luft, Schein am Boden:

```js
const hut = new Ding({ hut: 'polizei' }), schein = new Ding({ was: 'geldschein', flach: true });
S.add(hut.g); hut.g.position.set(1, 2.2, 0);           // Mittelpunkt
hut.zeige({ dreh: t * 5, gross: 1 }, cam, t);          // auch sichtbar, deckung, spiegel, text, farbe
```

## 7. Besetzung (`LOOKS`)

- Dale: `dale` (ohne Brille), `daleBrille`, `daleHoch` (Brille auf der Stirn), `dalePelz` (Pelzmantel, Goldkette, Golduhr), `daleUhr`, `daleVerkaeufer` (Krawatte, Klebebart), `daleMedaille`, `daleHaendler` (Strohhut)
- Original: `kid kid2 chef doktor polizist ruhigeFrau`
- Parkkralle: `geiger feuerwehr1 feuerwehr2 abschlepper platzwart beamtin assistent oma junge zeitungsmann`
- Bodenschwelle: `ruhiger ruhigerRegen nachbarin kuchendame toupetmann gartenzwerg nachbar1..10`
- Kilometerzaehler: `kaeuferin krankenschwester vater` (Babys im Tuch) `reifentreter mietoma dmv regenmann schreiber fahrgastTaxi`
- Blitzer: `rennfahrer rennfahrerHelm polizistOhneHut polizist2..9` (gebraeunt, blasser Streifen wo der Hut sass) `kumpel fahrgast kunde richterin fotograf`
- Hintergrund: `PASSANTEN` (Liste) bzw. `passant1..10`

**Eigene Besetzung je Folge.** `LOOKS.dale` ist immer die Hauptfigur der laufenden Folge, das gelbe Hemd nur die Vorgabe. Aussehen neuer Folgen in `KURZ.text.json`:
```json
"held": { "besetzung": { "held": { "haar": "lockig", "haarfarbe": "#3a2620", "kleidung": "hemd", "farbe": "#19bdb4", "brille": { "art": "sonne", "farbe": "#ff8a3c" } },
                         "polizist": { "farbe": "#3f5a94" }, "dreh": 40, "haar": 3 } }
```
`held` ueberschreibt `LOOKS.dale` (alle Aufzuege `daleBrille`, `dalePelz` ... folgen), `polizist` den Beamten, `dreh` (Grad im Farbkreis) und `haar` (0-9) faerben die Passanten um. Ansehen: `werkzeug/neue_folge.sh KURZ figuren`. Muster: `src/figur_besetzung.js`.

Abwandeln: `variante(LOOKS.dale, { kleidung: 'regenmantel', farbe: '#d9b23a' })`. Wichtige Felder:
`haar` (`dale kid slick seite lockig dutt pferdeschwanz lang glatze zottel kurz grau tuft ohne`), `haarfarbe`, `kleidung` (`hemd tshirt warnweste hoodie anzug frack uniform overall latzhose kittel strickjacke kleid robe bademantel regenmantel pelzmantel`), `farbe`, `innen`, `hose`, `guertel` (`null` = keiner), `knoepfe`, `streifen`, `karo`, `muster: 'punkte'|'blumen'`, `krawatte`, `fliege`, `schuerze`, `aermel` (Farbe = weite Aermel), `schuhe: 'haus'`, `brille: { art: 'sonne'|'pilot'|'rund'|'eckig'|'halb', farbe, glas }` mit `brillensitz: 'auf'|'hoch'|'nase'|'weg'`, `bart: 'klebe'|'schnauzer'|'voll'|'stoppel'`, `hut: { art: 'polizei'|'kappe'|'bauhelm'|'feuerwehr'|'rennhelm'|'haartuch'|'zipfel'|'stroh'|'zylinder'|'schwester'|'briefkasten'|'toupet', farbe, text }`, `uhr: 'l'|'r'`, `goldkette`, `augenringe`, `wimpern`, `schlaefen` (graue Schlaefen), `fleck`, `tragetuch`, `rueckentext` (Schrift auf dem Ruecken), `groesse`, `bein` (Beinlaenge), `statur: { breit, bauch }`, `gesicht` (Grundmiene).

## 8. Licht

`licht: 'tag' | 'abend' | 'nacht' | 'regen' | 'regeninnen' | 'innen'` oder eigenes `{ ton: '#d3d5f0', seite: 1, rand: '#ff9d3c', stufe: { sat, con, lift } }`.
Farben erscheinen im fertigen Bild so, wie sie im LOOK stehen, mal `ton`. Dafuer muss `stufe` dem `look` der Szene entsprechen: `tag`/`innen` passen zu world.js `day`, `abend` zu `dusk`, `regen` zu `rain`, `nacht` zur Vorgabe der Engine (`look: {}`). Eigener Look: `licht: { ...LICHT.tag, stufe: { sat: 1.2, con: 1.1, lift: [0, 0, 0.02] } }`. `seite` = woher das Licht kommt (-1 links, 1 rechts), `rand` = farbige Lichtkante. Je Bild wechselbar: Pose-Feld `licht`.
Schatten: die Figur sucht sich die erste schattenwerfende DirectionalLight der Szene selbst.

## 9. Auto

```js
// Fuer Autos aus fahrzeuge.js immer imWagen aus helfer.js nehmen: imWagen(a, LOOKS.dale, 'fahrer', { licht: 'tag' }). insAuto ist nur fuer die alten makeCar-Autos:
const f = insAuto(auto, LOOKS.dale, 'fahrer', { licht: 'tag' });   // 'beifahrer', 'hintenlinks', 'hintenrechts'
f.zeige({ gesicht: 'dreist', brille: 'auf', schaut: cam, lenk: 0.3 }, cam, t);
```

Haengt am Auto, faehrt mit, Groesse passt sich dem Dach an, schaut nach vorn, Haende am echten Lenkrad (`lenk` = Einschlag in rad). Eigene Armhaltung einfach angeben: `arme: { l: 'amsteuer', r: 'winkt' }`. Offener Wagen: `insAuto(auto, look, 'fahrer', { dach: 9 })` = volle Groesse. In selbst gebauten Innenraeumen eine normale Figur mit `haltung: 'sitztamsteuer', sitzhoehe, gurt: 'l'` nehmen.

## 10. Menge

```js
const m = menge(PASSANTEN, [[-3, -4], [-2, -4.5, 'winkt'], { x: 3, z: -4, nach: dale.g, look: LOOKS.oma, pose: (t, i) => ({ stoss: 0.2 * Math.sin(t * 9 + i) }) }]);
S.add(m.g);  m.zeige(cam, t);  m.zeige(cam, t, (i, t) => ({ hut: null, haltung: 'haelthoch', haelt: 'stoppuhr' }));   // dritte Angabe uebersteuert alle
```

18 Figuren kosten rund 50 ms je Bild. Ueber 40 Figuren lieber kleiner im Bild halten.

## 11. Ich-Perspektive

```js
const ich = new IchHaende({ licht: 'innen', dick: 0.075 }); S.add(ich.g);
ich.zeige({ l: { ziel: [-0.4, -0.5] }, r: { ziel: lenkradObjekt, form: 'finger', zeig: 1.6, haelt: 'telefon', von: [0.8, -1.3], bogen: 0.3 } }, cam, t);
```

`ziel`/`von` in Bildkoordinaten (-1..1, Mitte 0, y nach oben) oder Weltpunkt/Objekt. Fehlende Seite = keine Hand, `{}` = gar keine. Die Ebene liegt 0.32 m vor der Kamera (`abstand`), davor darf nichts stehen.

## 12. Stolperfallen

- Fussende bei `position.y`: auf einem Bordstein `g.position.y` anheben. In 3D-Gegenstaenden steckende Koerperteile mit `tiefe: 0.3` herausholen.
- Die Figur ist eine Ebene: seitlich an einer Wand oder in einer schmalen Tuer Abstand halten (0.4 m), sonst schneidet sie ein.
- Zum Anfassen (Tuergriff, Koffergriff aus 3D) immer `hand` mit Weltpunkt nehmen, nicht raten.
- Unbekannte Haltungen oder Requisiten werden in der Konsole gemeldet und als `steht` bzw. gar nicht gezeichnet.
- Alle Texte im Bild auf Deutsch, keine Marken.
- `new Ding({ hut: ... })` nimmt einen Namen oder wie der LOOK `{ art, farbe }`.
- Probieren: `python3 bild.py src figur_probe 0 aus.jpg --q "s=posen&seite=0"` (auch `s=raster`, `requisiten`, `mienen`, `lauf`, `auto`, `wirkung`, `nah&look=oma`), je `seite=0..4`.
