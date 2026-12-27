# ruffyleben01 – Szenen mit Plus-Figuren schreiben

Einzige Grundlage für die Szenen-Agenten. Film: 204 Sätze, Abschnitte A–P, 1080 × 1920, 30 fps. Muster zum Abschreiben: `szenen/_test_plus.js`.
Allgemeines zum Motor (Übergänge, Effekte, Untertitel): `motor/LIESMICH.md` (alt, gilt weiter – nur `bewegung2d.js` gilt NICHT für Plus-Figuren).

## 1. Dateien
- Je Abschnitt eine Datei `szenen/abschnitt_X.js` (X = A…P) mit `export const szenen = [ … ]`. Hilfsdateien: `szenen/hilf_X_*.js`.
- `szene.js` lädt alle Abschnitte; `o=nur:C` lädt nur C; `o=test:1` lädt `_test_plus.js`, `o=test:<name>` lädt `szenen/_<name>.js` (Prüfstände: `test:bewegung`, `test:uebergaenge`, `test:faeden`).
- Satznummern je Abschnitt: A 1–11, B 12–31, C 32–44, D 45–51, E 52–68, F 69–85, G 86–101, H 102–111, I 112–119, J 120–142, K 143–149, L 150–153, M 154–165, N 166–174, O 175–196, P 197–204.
- Zeiten: `daten/zeiten.json` ist GESCHÄTZT (bis die Stimme da ist). Deshalb nie feste Sekunden schreiben, immer `satz(n).start`, `wort(n, 'Text')`.
- Figuren sprechen selbst in den Sätzen 3, 30, 40, 67, 72, 94, 117, 141, 170 (ruffy), 29 (shanks), 42, 44, 133 (ace), 65 (nami), 95 (robin), 108 (zoro), 139 (jinbe), 160 (sabo): `zitat(n).woerter` → `sprechen(fig, t, …)`.
- Nichts außerhalb von `ruffyleben01\` ändern. Plus-Figuren liegen im gemeinsamen Ordner und werden so geladen (nicht kopieren, nicht ändern):
  `import { erstelleRuffy } from '/flach2d/figur_ruffy_plus.js';`

## 2. Eine Szene (Gerüst)
```js
import { erstelleRuffy } from '/flach2d/figur_ruffy_plus.js';
import { erstelleZoro } from '/flach2d/figur_zoro_plus.js';
import { baue as baueDeck } from '../orte/schiff_deck.js';
import { satz, wort, zitat, weich } from '../motor/zeit.js';
import { ruhe, gehen, sprechen, schauZu, gefuehl, fertig, kopfPunkt } from '../motor/bewegung_plus.js';
import { legeOrt, figur, kamera } from './hilf_plus.js';

export const szenen = [
  { id: 'A1', von: 1, bis: 3, ut: 'oben', stark: ['Messer'], ein: { art: 'wirbel' },     // ut: oben | mitte | unten; ein = Übergang von der Szene davor
    baue(b) {
      const ort = legeOrt(b, baueDeck), BO = ort.boden;
      const ruffy = figur(b, erstelleRuffy, { x: 790, y: BO - 50, massstab: 0.42, ebene: 64, name: 'ruffy' });
      const zoro = figur(b, erstelleZoro, { x: 215, y: BO - 30, massstab: 0.42, ebene: 60, name: 'zoro' });
      const t0 = satz(1).start, tRede = satz(3).start;
      return { zeichne(t) {
        ort.zeichne(t);
        gehen(ruffy, t, { x0: 1330, x1: 790, t0: t0 + 0.2, t1: t0 + 2.5, seed: 2 });       // 1. Grundhaltung (setzt die Figur ganz zurück)
        ruhe(zoro, t, { seed: 5 });
        gefuehl(ruffy, 'froh'); schauZu(ruffy, kopfPunkt(zoro)); schauZu(zoro, kopfPunkt(ruffy));   // 2./3. Haltungen und Zusätze
        sprechen(ruffy, t, zitat(3).woerter, { geste: 'L' });
        kamera(b, t, [{ t: -1, x: 500, y: 700, zoom: 1.12 }, { t: tRede, punch: ruffy, zoom: 1.75 }, { t: tRede + 1.2, x: 500, y: 700, zoom: 1.12 }]);
        fertig(ruffy); fertig(zoro);                                                       // 4. zeichnen
      } };
    } },
];
```
In 3 Zeilen: **Ort und Figuren in `baue(b)` anlegen** (`legeOrt`, `figur`) → **in `zeichne(t)` je Figur erst eine Grundhaltung (`ruhe`/`gehen`/`rennen`), dann Haltungen und Zusätze, alles nur aus `t`** → **`kamera(…)` setzen und jede Figur mit `fertig(fig)` zeichnen.**

Pflicht: `zeichne` rechnet nur aus `t` (kein Zähler, kein Zufall ohne seed); muss auch 0,45 s vor Start und nach Ende der Szene stimmen (Übergang);
Szenen lückenlos (`bis + 1` = nächstes `von`); eigene Dinge mit `gruppe(b, ebene)` + `form(b.stil, punkte, farbe, { ordnung })`.

## 3. Figuren (Plus)
| Datei (`/flach2d/…`) | Erzeuger | Optionen | Gesichter (`fig.gesichter`) |
|---|---|---|---|
| figur_ruffy_plus.js | erstelleRuffy | – | grinsen lachen neutral ernst wut schrei traurig schreck |
| figur_ruffykind_plus.js | erstelleRuffyKind | narbe (true), hut (false), verband | wie Ruffy + weinen trotzig |
| figur_zoro_plus.js | erstelleZoro | – | grinsen neutral ernst wut schrei traurig schreck lachen |
| figur_shanks_plus.js | erstelleShanks | hut (true), einarm (false) | laecheln lachen neutral ernst wut traurig schreck |
| figur_nami_plus.js | erstelleNami | tattoo | frech lachen neutral ernst wut traurig schreck genervt |
| figur_lysop_plus.js | erstelleLysop | – | angeber grinsen … |
| figur_sanji_plus.js | erstelleSanji | rauch, zigarette | laessig neutral ernst wut traurig schreck lachen verliebt |

Weitere Figuren entstehen dort laufend (acekind, admiral, crocodile, enel, garp, kuma, kuro, moria, robin, ruffy17x, zorox, namix, sanjix, lysopx …): Kopf der Datei lesen (Erzeuger, Optionen, POSEN, Zustand).
- Maße bei Maßstab 1: Ruffy 1590 px hoch (mit Hut), Zoro ähnlich, Shanks ca. 1680, Kind 980. Bühne: 1080 breit. Üblich: Erwachsene Maßstab 0,40–0,5, Kind 0,55–0,6 → Figur ca. 650–800 px hoch.
- Ursprung = Boden zwischen den Füßen. `L` = +x = im Bild rechts (die Figur schaut uns an). Figuren werden immer von vorn gezeichnet.
- `fig.zustand` (Z) je Bild NACH der Grundhaltung setzen (die Grundhaltung stellt alles auf den Stand beim Bau zurück):
  `Z.hand.L/R` = 'locker' | 'offen' | 'faust' (+ je Figur weitere), `Z.arm.L/R` = 'hinter' (vor dem Rumpf, hinter dem Kopf) | 'vor' (vor dem Kopf) | 'ganz_hinten',
  `Z.bein = { L, R }` (größere Zahl = vorn), `Z.dreh` (−0,5…0,5 Kopfdrehung), `Z.blick`, `Z.mundAuf`, `Z.wind`, Hut: `Z.hut`, `Z.hutHand` (Shanks: Hut hängt an der rechten Hand, 236 px unter dem Handgelenk), `Z.krug`, `Z.traenen` …
- Eigene Posen der Figur (z. B. `'stolz'`, `'verschraenkt'`, `'huthalten'`): `posenFolge(fig, t, [{ t, pose: 'stolz' }])` oder `mitGewicht(fig, k, () => fig.pose('stolz'))` – nie `fig.pose()` allein nach einer Grundhaltung (setzt Füße/Standort zurück).

## 4. bewegung_plus.js – alle Funktionen
Koordinaten: **Welt** = Bühnen-Pixel; **Figur** = Pixel der Figur (Boden 0, Mitte 0). Winkel: 0 = hängt nach unten, + = Hand wandert nach +x. Zeiten in Sekunden Filmzeit. `k` = Gewicht 0…1 (meist `weich(t, a, b)`).

**Grundhaltung (genau eine je Bild, zuerst):**
- `ruhe(fig, t, { seed, staerke, x, y, blick })` – steht, atmet, verlagert Gewicht (Füße fest), blinzelt, kleine Blicke. `x, y` = Standort (sonst Ort beim Bau).
- `gehen(fig, t, { x0, x1, t0, t1, seed, schritt, schritte, y, y1 })` – vor `t0` steht sie bei `x0`, danach bei `x1`. Füße stehen an festen Weltpunkten (rutschen nicht) und rollen ab (Ferse hebt sich vor dem Abheben, Fersenaufsatz), Becken wippt, Arme gegengleich mit gebeugtem Ellbogen, Körper leicht in Laufrichtung gedreht (wird schmaler, kamera-nahes Bein vorn, ferner Arm hinter dem Rumpf), Kopf in Laufrichtung. `dreh: 0…1` = Stärke der Körperdrehung (Standard 1). Tempo echt: ca. 700–1200 px/s × Maßstab. Rückgabe `{ k, d, geht }`. Zwei Strecken: `if (t < tB) gehen(f, t, A); else gehen(f, t, B);`
- `rennen(fig, t, { … })` – wie gehen, lange Schritte, Flugphase, vorgeneigt, Fäuste. Tempo ca. 2000–3000 px/s × Maßstab.
- `gehenVorn(fig, t, { staerke, tempo, seed, x, y })` – Schritte auf der Stelle von vorn (auf die Kamera zu; Maßstab selbst ändern).
- `grund(fig)` – nur zurücksetzen (wenn man alles von Hand stellen will). `setzePlatz(fig, x, y)` – Standort dauerhaft ändern.

**Haltungen (nach der Grundhaltung, mit Gewicht k):**
- `sitzen(fig, sitzY, k, { haende: 'knie' | false, spreiz, auf })` – Blick leicht von oben: Becken sitzt auf der Fläche, Oberschenkel zeigen zur Kamera (kurzer Stummel, runde Knie an der Sitzkante), Unterschenkel hängen senkrecht VOR der Kante, Füße am Boden (hoher Sitz: baumeln, niedriger Sitz: Knie höher). Immer mit Sitz mit sichtbarer Oberseite: `const k = sitzKiste(b, { x, boden: BO, breite, hoehe: sitzHoehe(fig), farbe, ebene: 55 }); … ruhe(fig, t, { x, y: k.fussY }); sitzen(fig, k.sitzY, weich(t, a, b));` (`sitzHoehe(fig)` = passende Höhe; eigene Bank: Oberseite 40–50 px hoch als hellere Fläche über der Vorderkante zeichnen, Figur 20 px unter der Sitz-Unterkante stellen).
- `knien(fig, k, { bein: 'beide' | 'L' | 'R', haende })` – 'L'/'R' = dieses Knie am Boden, anderer Fuß steht vorn auf.
- `liegen(fig, k, { richtung: ±1 })` – kippt um die Füße auf den Boden (Kopf nach rechts/links).
- `hinfallen(fig, t, t0, { richtung, dauer })` – fällt ab `t0` mit Gewicht, Arme rudern, Aufprall; bleibt liegen.
- `aufstehen(fig, t, t0, { richtung, dauer, bein })` – aus dem Liegen über das Knie in den Stand (statt hinfallen/liegen aufrufen, sobald `t ≥ t0`).
- `jubeln(fig, t, k)` – Fäuste hoch, hüpft, lacht. `weinen(fig, t, k)` – Gesicht, Tränen (falls die Figur `Z.traenen` hat), Schluchzen; Tropfen dazu: `traenenTropfen` (hilf_plus).
- `erschrecken(fig, t, t0, { von: [x, y], staerke, dauer, rest })` (= `zucken`) – Luft holen, zuckt weg, Arme hoch, Augen weit.
- `mitGewicht(fig, k, () => { … })` – beliebige Zielhaltung k-weit einmischen (über Gelenkwinkel, Füße bleiben am Boden).
- `lesePose(fig)` / `setzePose(fig, P)` / `alsPose(fig, (f) => f.pose('stolz'))` / `mischePosen(fig, A, B, k)` / `posenFolge(fig, t, [{ t, pose, halte }])`.

**Zusätze (danach, beliebig viele):**
- `gefuehl(fig, name)` – froh | lachen | neutral | ernst | wut | schrei | traurig | weinen | schreck | trotzig | angst (oder eigener Gesichtsname; nimmt sonst das nächste passende).
- `sprechen(fig, t, woerter, { geste: 'L' | 'R' | 'beide' | false, staerke, seed })` – Mund je Silbe, Kopf, Handgeste. Nur für die Figur, die spricht.
- `schauZu(fig, [x, y], k)` – Augen zuerst, Kopf dreht nach (höchstens ca. 30°). `blinzeln` steckt in `ruhe`.
- `zeigen(fig, 'L' | 'R', [x, y], k)` – gestreckter Arm zum Weltpunkt.
- `greifen(fig, seite, [x, y], k, { handWinkel, knick, hand })` – Handfläche an den Weltpunkt. `armZu(fig, seite, [fx, fy], handWinkel, k, { knick, dehnbar })` – dasselbe in Figur-Koordinaten (Handgelenk).
- `halten(fig, seite, ding, { winkel, versatz, faust })` – Ding (Gruppe mit Griff im Ursprung, Ding zeigt nach −y) sitzt nach `fertig(fig)` fest in der Faust. Ebene des Dings = Ebene der Figur − 1.
- `winken(fig, t, seite, k)`.
- `schlag(fig, t, t0, { seite, ziel, dauer, gummi })` – Treffer genau bei `t0` (Ausholen 0,36 s vorher), Körper dreht mit. Rückgabe `{ a, s, hand }`.
- `gummiArm(fig, t, { seite, ziel, t0, t1, halte })` – Ruffys Arm dehnt sich zum Weltpunkt, hält, schnappt zurück, federt nach; Faust. Rückgabe `{ s, hand, da, tDa, tWeg }` (`tDa` = Faust ist am Ziel → ab dann z. B. `halten`).
- `tragen(traeger, getragener, { art: 'liegend' | 'sitzend', seite, hoehe })` – beide vorher mit Grundhaltung; Getragener auf höherer Ebene.
- Punkte: `kopfPunkt(fig)`, `handPunkt(fig, seite)`, `punktWelt(fig, 'hand_L', [0, -40])`, `zuWelt(fig, [fx, fy])`, `zuFigur(fig, [x, y])`, `masse(fig)` (OA, UA, OS, US, kopfH, kopfB, schulter, hueft …).
- Von Hand: `beinZu(fig, seite, [fx, fy], fussWinkel, knick)`, `setzeBein(fig, seite, knie, knoechel)`, `haltFuesse(fig, () => { Becken/Rumpf ändern })`.

**Abschluss:** `fertig(fig)` statt `fig.aktualisiere()` – zeichnet, setzt Gehaltenes, Schatten, Schraffur; warnt in der Konsole, wenn ein Gelenk über der Grenze liegt (`pruefeGrenzen(fig)`).

## 5. hilf_plus.js
- `legeOrt(b, baue, opt)` → `ort` (`ort.boden`, `ort.anker`, je Bild `ort.zeichne(t)`). `gruppe(b, ebene)` → leere Gruppe für eigene Dinge.
- `figur(b, erstelle, { x, y, massstab, ebene, name, schatten, …Optionen des Erzeugers })` – baut, legt auf die Ebene, meldet an, Bodenschatten. `setzeEbene(fig, nr)` zum Umsortieren (nie `b.setzeEbene(fig.wurzel)`).
- `kamera(b, t, [Einstellungen])` – jede Einstellung = HARTER SCHNITT bei `t`, Zoom bleibt in der Einstellung fest (kein gleitender Zoom), Fahrt erlaubt:
  `{ t, x, y, zoom, fahrt: [dx, dy] }` frei · `{ t, auf: [figA, figB], zoom? }` alle ganz im Bild (ohne `zoom` folgt der Zoom den Figuren – nur wenn sie am Platz bleiben) · `{ t, punch: fig | [x, y], zoom, tiefer }` Punch-in (Cut-in); die Einstellung danach ist der Cut-out.
  Danach automatisch `schuetzeKoepfe(b)`: kein Kopf breiter als 1/3 Bild, kein Gesicht halb am Rand, kein Gesicht im Untertitel-Band.
- `rahmeFiguren(b, [figs], { bisHuefte, rand, oben, unten, zoomMax, setze })` → `{ x, y, zoom }`. `figurenRahmen`, `kopfImBild(b, fig)`.
- `traenenTropfen(b, fig)` → `.zeichne(t, k)` nach `fertig(fig)`.
- `hintergrundLeute(b, [{ name, x0, x1, y, massstab, ebene, phase, steht }])` → `.zeichne(t)`; kleine Leute (alte Besetzung: dorf_a, dorf_b, marine_a, marine_b, koch_a, koch_b, schueler_a … ) gehen im Hintergrund hin und her.
- `sitzKiste(b, { x, boden, breite, hoehe, tiefe, farbe, ebene | gruppe })` → `{ sitzY, fussY, gruppe }` – Kiste/Bank/Block mit Oberseite (siehe `sitzen`).
- `autoUt(b, [figs], { reihe })` – Untertitel nie auf einem Kopf: Szene mit `ut: 'auto'` (oder `{ 12: 'auto', std: 'unten' }`), je Bild NACH `kamera()` aufrufen; wählt unten → oben → mitte, je nachdem, wo kein Kopf-Rahmen im Schriftband liegt. Lagen (Blockmitte, y von oben): oben 425, mitte 900, unten 1275 (am 24.12. von 380/1300 korrigiert: Block ± 125 px lag sonst bei 255 bzw. 1425); Schrift x 105–885 → alles in der sicheren Zone 300–1400, rechts 195 px frei.
- `vignette(b, { innen, aussen, max })` → `.zeichne(k, { mitte: b.zuBild(x, y) })` – Rand dunkelt ab, höchstens 80 %, die Mitte (z. B. der Hut, Satz 136) bleibt frei; nie ein Schwarzbild. Liegt unter den Untertiteln.
- `stufe(t, [[t0, a], [t1, b]])` – harter Wechsel eines Werts (Ebene, Hut, Gesicht).

## 6. Regeln von Ali (Pflicht, vor dem Rendern am Plan prüfen)
- Gesagt = gezeigt im selben Moment (`wort(n, '…')`). Alle 2–3 s etwas Neues (Schnitt, Punch-in, Handlung, Ort). Punch-in = harter Schnitt rein und raus, ca. alle 3 s.
- Sprechende Figuren ganz und beide im Bild (Kopf bis mind. Hüfte), Gesicht ≤ 1/3 Bildbreite, mittig, nie angeschnitten, nie unter Untertiteln (`ut` je Szene so wählen, dass das Band frei ist: oben = y 380, mitte 900, unten 1300 von oben).
- Niemand geht durch Dinge oder Körper; Hand über der Platte; Dinge fest in der Faust (`halten`); nichts schwebt; Füße am Boden (Standort-y = Bodenhöhe des Orts, Figuren weiter vorn = kleineres y und höhere Ebene).
- Kein Standbild: jede Figur bekommt jedes Bild eine Grundhaltung mit `t`; Hintergrund mit ≥ 3 bewegten Dingen (Orte bringen sie mit, sonst `hintergrundLeute`).
- Jede Hauptfigur schaut den an, mit dem sie redet (`schauZu`), Zuhörer reagieren (`gefuehl`, `erschrecken`).
- Markenzeichen „ani.verse / 22“: 2–4 Stellen im Film, eingearbeitet: `zeichen(b, { art: 'geschnitzt' | 'gebrannt' | 'gemalt' | 'gestickt' | 'graviert', x, y, breite, ordnung, farbe, licht, grund })` aus `motor/markenzeichen2d.js`, an den Träger hängen (z. B. Kisten-Gruppe). Mehrere Orte tragen es schon (Deck-Kiste, Dojo-Rahmen …).
- Licht nicht überstrahlen (keine weißen Blitze über das ganze Bild), Blut nur dezent, nie ein verletztes Kind zeigen.

## 7. Orte (`orte/<name>.js`, `import { baue } from '../orte/<name>.js'`)
Alle: `legeOrt(b, baue, opt)`; Figuren bei Maßstab 0,4–0,6 auf `ort.boden` (± 60 für Tiefe); Anker `ort.anker.<name>`. Kopfkommentar der Datei lesen (Ebenen, Optionen).
| Ort | Was | boden | Optionen / Anker |
|---|---|---|---|
| fuschia | Windmühlendorf am Meer, Strand, Steg | 400 | zeit: tag/abend · strand, steg, steg_ende, hafen, haus |
| kneipe_fuschia | Partys Bar (innen) | 400 | mitte, tisch, theke, tuer, fass; Vordergrund Ebene 84 |
| banditen_wald | Wald am Berg Corvo, Dadans Hütte, Feuer | 400 | mitte, feuer, huette_tuer, hang |
| schiff_deck | Deck der Going Merry | 400 | mitte, kiste, mast, tuer, bug, reling, faesser |
| meer | offenes Meer | – | zeit: tag/abend/nacht/sturm · boot [540,330], horizont |
| felsen | hoher Felsen im Meer (sehr groß) | Kopf lesen | – |
| marinehof | Marine-Stützpunkt, Hof | 400 | pfahl, tor, turm, links, rechts |
| baratie / baratie_innen | Restaurant-Schiff außen / innen | 400 / 450 | plattform, boot / teil: saal/kueche |
| wueste | Alabasta | Kopf lesen | – |
| enies_raum | Steinsaal Enies Lobby | 420 | wand: ganz/kaputt · mitte, links, rechts |
| geisterschiff | Thriller Bark | Kopf lesen | truemmer |
| archipel | Sabaody, Seifenblasen | Kopf lesen | – |
| t3_gefaengnis | Impel Down außen + Gang | 400 | tor, davor, gang_a, gang_b, zelle |
| schlachtfeld | Marineford | 400 | mitte, hang, kuppe, flagge |
| t3_insel | Strand Amazon Lily, Nacht/Morgen | 400 | aufgang: [t0, t1] · mitte, feuer, steh |
| t3_rusukaina | Trainingsinsel, Vulkan | 400 | mitte, links, rechts |
| t4_dressrosa / steinstadt | Dressrosa | 420 / Kopf | mitte, links, rechts, kolosseum |
| kuchen_insel | Whole Cake Island | 420 | teil: insel/… · mitte, links, rechts |
| samurailand / samurai_dach / dach_wolken / himmel_feuer | Wano, Onigashima | 420 / Kopf | teil: schmiede · mitte, links, rechts, loch |
| rosa_insel, dunkle_insel, unterwasser, weg_gerade, wiese_nacht, strahlen, dorf, dojo_innen, schloss_innen, schwertladen, kerker, mutter_zimmer, germa_*, kreuzfahrt_kueche, treppe_grab | weitere | Kopf lesen | – |
Neuer Ort nötig: mit `orte/bau_ort.js` / `bau_ort2.js` bauen (Vorbild `fuschia.js`), Datei `orte/<neu>.js` nur in diesem Film.

## 8. Rendern (immer aus dem Paket-Ordner `code/`)
```bash
cd <paket>/code
W=film/ruffyleben01; P=ausgabe/ruffyleben01
# Einzelbild (volle Qualität), Bild n = Sekunde × 30:
node render/render.mjs $W --bild 175 --param "o=nur:C" --aus $P/pruefung/C/b175.png
# Vorschau-Clip (halbe Größe): --von = Startbild, --sekunden = Länge
node render/render.mjs $W --von 900 --sekunden 12 --vorschau --param "o=nur:C" --aus $P/pruefung/C/c.mp4
# Kontaktblatt 6 Bilder/s:
ffmpeg -y -i c.mp4 -vf "fps=6,scale=216:-1,tile=10x8" -frames:v 1 blatt.png
```
Parameter mit `;` trennen: `o=nur:C;ohneut:1` (ohne Untertitel), `o=test:1`. Mit `nur:` bleiben die Filmzeiten gleich (Abschnitt C beginnt bei `satz(32).start`).
Lange Timeouts nehmen bzw. im Hintergrund starten; nie zwei eigene Renders gleichzeitig. `--pngs`-Bilder nach dem Zusammenfügen löschen.

## 9. Fallen
- Reihenfolge: Grundhaltung → Haltungen → Zusätze → `kamera` → `fertig`. Wer `ruhe`/`gehen` vergisst, bekommt eingefrorene oder verrutschte Figuren (Gliedlängen bleiben sonst vom letzten Bild).
- `Z.…` und `gefuehl` immer NACH der Grundhaltung setzen (sie stellt Gesicht, Hände, Hut auf den Bau-Stand zurück).
- Plus-Figuren haben eine innere Gruppe: Ebene nur über `figur(…, { ebene })` / `setzeEbene(fig, nr)`.
- Gelenkgrenzen: Oberarm ±3,1, Unterarm ±2,6, Hand ±1,2, Oberschenkel ±1,9, Unterschenkel ±2,5, Fuß ±0,9, Kopf ±0,5. Was darüber liegt, stellt die Figur beim Zeichnen zurück (Hand/Fuß verrutscht) → Konsole lesen.
- Arme: Ziel hinter dem Körper gibt es nicht (alles von vorn). Hand über dem Kopf → `Z.arm.X = 'vor'`. Arm quer über die Brust zur anderen Seite sieht schnell verdreht aus – lieber den nahen Arm nehmen.
- Gehen/Rennen: Die Figuren sind von vorn gezeichnet; der Gang ist eine Dreiviertel-Ansicht (Körper schmaler, Kopf gedreht), kein echtes Profil. Gut für Wege bis ca. 3 s; lange Wege mit Kamerafahrt, Schnitt oder `gehenVorn` (auf die Kamera zu) mischen.
- `sitzen` braucht einen Sitz mit Oberseite (`sitzKiste`), sonst liest es sich wie „steht vor der Kiste“.
- Punch-in auf eine Figur, neben der dicht eine kleinere steht: deren Kopf kann am Rand angeschnitten sein → Figuren auseinander stellen oder `{ auf: [beide] }` nehmen.
- Sitzen/Knien verkürzen Glieder (Blick von vorn). Kniende/sitzende Figur nicht zusätzlich mit `gehen` bewegen.
- `kamera … auf` ohne festen `zoom` zoomt mit, wenn Figuren laufen → dann `zoom` angeben.
- Schraffur der Figuren hängt am Bildschirm (wandert leicht, wenn die Figur läuft) – normal für diesen Stil.
- Alte Figuren (`figuren/person.js`, Besetzung) nur noch für kleine Hintergrund-Leute; sie nutzen `bewegung2d.js`.

## 10. Übergänge – neu (uebergang.js)
- `ein: { art: 'vordergrund', sorte, richtung: 'rechts' | 'links' | 'hoch' | 'runter', dauer: 0.9 }` – neue Sorten: `welle` (Wasserwand mit Schaum), `flamme` (Feuerwand, Funken), `zeitung` (Blätter mit Schlagzeile und Foto) decken die Kante; `rauch`, `wolke`, `nebel`, `schnee`, `blasen` haben Durchblick, dahinter ist die Grenze zwischen alter und neuer Szene ausgefranst. Nie eine deckend weiße oder schwarze Fläche. Alt bleiben `bambus`, `segel`, `mantel`.
  Beispiele: Sturz ins Wasser `{ art: 'vordergrund', sorte: 'blasen', richtung: 'hoch' }` · Brand `{ sorte: 'flamme', richtung: 'hoch' }` · Winterinsel `{ sorte: 'schnee' }` · Steckbrief `{ sorte: 'zeitung' }` · Himmel `{ sorte: 'wolke', richtung: 'runter' }`.
- `ein: { art: 'reissschwenk', richtung: 'hoch' | 'runter' | 'links' | 'rechts' }` – hoch/runter mit längerer Wischspur (Bildhöhe).
- Prüfstand: `o=test:uebergaenge;ohneut:1` (Datei `szenen/_uebergaenge.js`).

## 11. Fäden (szenen/hilf_faeden.js) – Wiedererkennungsbilder, nur nutzen, nicht ändern
Alle: in `baue(b)` anlegen, je Bild `.zeichne(...)`. Gleiche Zahlen = gleiches Bild. Beispiele: `szenen/_faeden.js` (`o=test:faeden`).
- `startbild(b)` → `sb.zeichne(u, { arm })` – A01 = P04: Bug der Red Force, Junge breitbeinig, Messer erhoben, Klinge blinkt. `u` = Sekunden seit dem Startbild (A01: `t − satz(1).start`; P04: `t − Filmende`, also ≤ 0), `arm` 1 = erhoben, 0 = unten. P04 endet mit `u = 0, arm = 1` → bildgleich mit dem ersten Bild; A01 lässt `arm` fallen. Setzt die Kamera selbst.
- `wangenZug(b, fig, 'B03' | 'F08' | 'O09' | { seite, zug, von: { fig, X } })` → `wz.zeichne(k)` VOR `fertig(fig)`; k 0…1 (bis 1.15 zum Schnalzen). Eigene Hand oder die Hand einer anderen Figur zieht die Wange lang.
- `handAufsicht(b, { boden: 'deck' | 'stein' | 'gras' | 'sand' })` → `ha.zeichne(t, 'heil' | 'glimmt' | 'faellt' | 'asche' | 0…1)` – offene rechte Hand von oben, Daumen links, Vivre Card mittig; eigenes Bild ohne Ort.
- `klippe(b)` → `kl.zeichne(t, { blick, weint, faust })` – Abendhimmel, Ace-Kind links am Rand mit Hinterkopf zur Kamera (`blick: 1` = Kopf über die Schulter), Ruffy-Kind sitzt rechts mit Hut und weint. Ruft `fertig` selbst. `{ figuren: false }` = nur die Welt.
- `hutHand(b, geber, nehmer, { seite, variante: 'normal' | 'messer' | 'genaeht', spiegel })` → `hh.zeichne(k)` VOR `fertig` beider; k 0 = Hut vor der Brust des Gebers, 1 = sitzt auf dem Kopf. `hh.kam(k)` = halbnahe Kamera, `hh.sitzt()` = Hut bleibt. Nehmer ohne Hut bauen (`hut: false`).
- `unterwasserBlick(b, fig, 'B03' | 'O05' | 'P02')` → `uw.zeichne(t, { sink, arm })` VOR `fertig(fig)` – Blick von unten zur hellen Oberfläche, Figur sinkt als dunkle Gestalt, Arm hoch, Blasen, Lichtbalken. `'P02'` = Gegenbild: sitzt oben, Füße baumeln im Wasser. Figur mit `schatten: false` bauen.
- `zeitungsBild(b, { grund: 'holz' | 'papier' })` → `zb.zeichne(t, { nah, wind })` – Zeitung mit Steckbrief bildfüllend; `nah: 1` = Steckbrief groß (harter Punch-in: nah springt).
- `ding(b, erstelle, { massstab, ebene, punkt, variante })` → `{ halter, zustand, neu() }` – Gegenstand aus `/flach2d/dinge_plus.js` mit Griff im Ursprung: `halten(fig, 'R', d.halter, { winkel })`.
