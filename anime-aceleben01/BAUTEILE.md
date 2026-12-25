# aceleben01 – Bauteile (aus den Berichten der Bau-Helfer)

Wird von `werkzeug/baue_bauteile.py` neu geschrieben. Nicht von Hand ändern.
Fehlt hier ein Paket, ist es noch im Bau: dann den Kopf der Datei selbst lesen.

Fertig: blackbeard, code_pruefung, faeden, n1_stadt, n2_geburt, n3_muellberg, rouge, whitebeard

## blackbeard

Blackbeard ist gebaut, in beiden Outfits ('bord' und 'mantel'), als eine Figur-Datei mit Probe-Bühne, Skelettprüfung und Bewegungsprobe im Film-Motor. Ich habe nur neue Dateien geschrieben und keine bestehende Datei geändert. Kein git, kein npm.

Was ich selbst geprüft habe:
- Skelettprüfung: "OK: Skelett, Gelenkgrenzen, Füße und Formen in Ordnung" (beide Outfits, alle Posen, alle Gesichter, Zusatz-Zustände). Letzter Lauf nach der letzten Änderung an der Figur.
- Probe-Bilder angesehen: Ganzkörper beider Outfits, Kopf nah, alle 9 Gesichter, alle eigenen Posen (stehen, schaerpe, essen, lachen, abwinken, lauern, sitzen, hand_reichen, hand_reichen_L), Hand nah (locker, Faust, zeigen, Ringe, schwarze Hand bei dunkel 0.5 und 1), Füße, Kopfdrehung, Wind am Mantel, Größenvergleich neben Ace in beiden Outfits.
- Bewegungsprobe im Film (PREVIEW, 18 Einzelbilder angesehen): ruhe + sprechen mit Geste, gehen (4 Bilder aus dem Schritt, beide Outfits), sitzen auf sitzKiste über den Motor und über die eigene Pose, essen, lachen, abwinken, winken, zeigen, lauern, Hand reichen mit Finsternis neben Ace. In keinem Browser-Log eine Gelenk-Warnung oder ein Fehler. Unterarme kreuzen nicht, jede Hand bleibt auf ihrer Seite.
- Handy-Probe bei 360 px Breite: Grinsen mit Zahnlücken, dicker Bauch mit offenem Hemd, schwarzes Kopftuch mit Locken und Bart sind klar zu lesen. Im Mantel-Outfit auch der schwarze Mantel und die schwarze Hand mit violettem Rand.
- Kein Math.random, kein Date.now in meinen Dateien. Alles hängt nur an t und am Zustand.

Für Ali liegen 4 Blätter in /home/user/warum-du-so-denkst-videos/anime-aceleben01/blaetter/ (Ordner neu angelegt): blackbeard_ganz.png (4 Ganzkörper), blackbeard_kopf.png (4 Köpfe nah), blackbeard_gesichter.png (alle 9 Gesichter), blackbeard_neben_ace.png (beide Outfits neben Ace).

Merkenswert für die Zentrale (in dieser Arbeit am Code gelernt, nicht aus dem Gedächtnis):
- stile.js setzt transparent bei alpha < 1. So ein Teil wird nach allen deckenden Teilen gezeichnet. Ohne Stencil-Bezug liegt es dann über allem. Die Finsternis ist deshalb ganz deckend gebaut.
- greife(): liegt das Ziel über der Schulter, dreht sich die Bedeutung von knick um. Immer am Bild prüfen.
- Die Probe-Renderer melden abgelehnte Chrome-Verbindungen (google, gvt1). Das ist harmlos.

**Dateien:**

- anime_tusche_plus/code/flach2d/figur_blackbeard_plus.js
- anime_tusche_plus/code/blaetter/blackbeard_plus/probe.js
- anime_tusche_plus/code/blaetter/blackbeard_plus/index.html
- anime_tusche_plus/code/blaetter/blackbeard_plus/ausgabe2x.js
- anime_tusche_plus/code/blaetter/blackbeard_plus/blatt.py
- anime_tusche_plus/code/blaetter/blackbeard_plus/pruef_skelett.mjs
- anime_tusche_plus/code/film/aceleben01/szenen/_fig_blackbeard.js
- anime-aceleben01/blaetter/blackbeard_ganz.png
- anime-aceleben01/blaetter/blackbeard_kopf.png
- anime-aceleben01/blaetter/blackbeard_gesichter.png
- anime-aceleben01/blaetter/blackbeard_neben_ace.png

**Aufruf:**

```js
IMPORT (in einer Szene unter film/aceleben01/szenen/):
import { erstelleBlackbeard, FILM_MASSSTAB, SITZ_HOEHE, SK } from '/flach2d/figur_blackbeard_plus.js';
import { ruhe, gehen, sitzen, gefuehl, sprechen, schauZu, zeigen, winken, armZu, posenFolge, erschrecken, fertig, kopfPunkt, sitzHoehe } from '../motor/bewegung_plus.js';
import { gruppe, figur, kamera, setzeEbene, sitzKiste } from './hilf_plus.js';

BAUEN (MS = Maßstab, mit dem Ace in der Szene steht, im Test 0.42):
const teach = figur(b, erstelleBlackbeard, { x: 400, y: BO, massstab: MS * FILM_MASSSTAB, ebene: 62, name: 'teach', outfit: 'bord' });
const kapt  = figur(b, erstelleBlackbeard, { x: 330, y: BO, massstab: MS * FILM_MASSSTAB, ebene: 58, name: 'kapt', outfit: 'mantel' });
Ohne hilf_plus: const f = erstelleBlackbeard(stil, { x: 540, y: 230, massstab: FILM_MASSSTAB, outfit: 'bord' });  (anderes outfit wirft einen Fehler)

JEDES BILD (Reihenfolge wichtig):
ruhe(teach, tf, { seed: 3, x: 400, y: BO });
gefuehl(teach, 'froh');                       // froh = Grinsen mit Zahnlücken
posenFolge(teach, tf, [{ t: t0, pose: 'stehen' }, { t: t0 + 0.7, pose: 'essen', halte: 1.5 }, { t: t0 + 2.8, pose: 'lachen', halte: 1.3 }, { t: t0 + 4.7, pose: 'stehen' }]);
teach.zustand.nick = ...; teach.zustand.wackel = ...;   // diese Werte NACH Grundhaltung, gefuehl und posenFolge selbst weich setzen
fertig(teach);

GEHEN: gehen(teach, tf, { x0: 230, x1: 820, t0, t1, seed: 3 });

SITZEN, Weg 1 (Motor, auf sitzKiste):
const S1 = sitzKiste(b, { gruppe: sitzG, x: 360, boden: BO, breite: 330, hoehe: sitzHoehe(teach), farbe: 0xb98a56 });
ruhe(teach, tf, { seed: 3, x: 360, y: S1.fussY }); sitzen(teach, S1.sitzY, k, { haende: false, spreiz: 2.1 });
const W = teach.punkte(), kr = W.unterschenkel_R.p, kl = W.unterschenkel_L.p;
armZu(teach, 'R', [kr[0] + 40, kr[1] + 190], 0.62, k, { knick: -1 }); armZu(teach, 'L', [kl[0] + 34, kl[1] + 160], -0.35, k, { knick: 1 });
SITZEN, Weg 2 (eigene Pose, Sitzfläche bei SITZ_HOEHE):
const S2 = sitzKiste(b, { gruppe: sitzG, x: 740, boden: BO, breite: 360, hoehe: SITZ_HOEHE * SK * MS * FILM_MASSSTAB - 20 });
ruhe(kapt, tf, { seed: 5, x: 740, y: S2.fussY }); posenFolge(kapt, tf, [{ t: t0, pose: 'stehen' }, { t: t0 + 0.9, pose: 'sitzen', halte: 2.8 }, { t: t0 + 4.4, pose: 'stehen' }]);

FINSTERNIS-HAND (nur outfit 'mantel' gedacht, Hand zeigt nach Bild rechts = _L, nach Bild links = hand_reichen):
posenFolge(kapt, tf, [{ t: t0, pose: 'lauern', halte: 1.4 }, { t: t0 + 2.3, pose: 'hand_reichen_L', halte: 9 }]);
Object.assign(kapt.zustand, { gesichtSchatten: 0.5, nick: 0, dunkel: d, dunkelT: tf, dunkelHand: 'L' });   // d läuft 0..1, ab 0.75 ist die Hand schwarz

MOTOR-GESTEN, geprüft: sprechen(teach, tf, WOERTER, { geste: 'L' }); winken(kapt, tf, 'R', k); zeigen(kapt, 'L', [x, y], k); schauZu(teach, kopfPunkt(ace));

PROBE-BÜHNE (Einzelbild):
cd /home/user/warum-du-so-denkst-videos/anime_tusche_plus/code && export RENDER_NO_SANDBOX=1
node render/render.mjs blaetter/blackbeard_plus --bild 0 --param "o=hand_reichen,hohn,ganz,outfit:mantel,dunkel:1,dunkelT:1.2" --aus ausgabe/aceleben01/blackbeard/x.png
o=<pose>,<gesicht>,<ganz|kopf|mitte|fuss|hand|auge|neben>[,k:v...]  Zusätze: outfit:bord|mantel, ace:1 (bei 'neben' steht Ace daneben), sitz:1, ms:<zahl>, cam:<px>, dunkelHand, haltL/haltR, handL/handR, blickX/blickY, lid, mund, jeder andere Zustand als k:v
Blatt aus mehreren Einträgen: python3 blaetter/blackbeard_plus/blatt.py <name> "<eintrag>/<eintrag>/..." <spalten>  -> ausgabe/aceleben01/blackbeard/pruefung/<name>.png
Skelettprüfung: node blaetter/blackbeard_plus/pruef_skelett.mjs
BEWEGUNGSPROBE im Film: node render/render.mjs film/aceleben01 --bild <sek*30> --param "o=test:fig_blackbeard;ohneut:1;q:PREVIEW" --aus ausgabe/aceleben01/blackbeard/film/t.png   (Abschnitte ab 0.055 s: 0 ruhe+sprechen, 4.5 gehen, 9 sitzen, 14 essen+lachen, 19 abwinken/winken/zeigen, 23.5 lauern + Hand reichen)
```

**Optionen:**

Outfits: 'bord' (weißes offenes Hemd mit Flecken, grüne Hose, gelbe Schärpe, schwarze Stiefel, schwarzes Kopftuch) · 'mantel' (dazu schwarzer Kapitänsmantel über den Schultern mit leeren Ärmeln und Goldsaum, rotes offenes Hemd, zwei Perlenketten, Ringe an allen Fingern, 3 Pistolengriffe und Flasche an der Schärpe).
Gesichter (fig.gesicht(name)): standard (= grinsen, mit Zahnlücken), lachen (Augen zu, Mund weit), neutral, ernst, wut, traurig, schreck, gier (mit Schatten über den Augen), hohn (schiefes Grinsen, eine Braue hoch). Motor: gefuehl(fig,'froh') ergibt das Grinsen.
Posen (fig.pose(name) oder posenFolge): stehen (neutrale Grundhaltung, Arme hängen leicht gebeugt), schaerpe (Daumen in der Schärpe), essen (Kuchenstück am Mund, Teller in der anderen Hand), lachen (Kopf zurück, Hand klopft auf den Bauch), abwinken (offene Hand neben der Schulter), lauern (Kopf gesenkt), sitzen (breitbeinig auf Sitzhöhe 420), hand_reichen (Hand nach Bild links), hand_reichen_L (Hand nach Bild rechts).
Handformen (zustand.hand.L/R): locker, offen, faust, zeigen.
Zustände (fig.zustand): mundAuf 0..1 (fig.mund(v)), lid, blick, dreh −1..1 (Kopf drehen), nick −1..1 (Kopf zurück / gesenkt), wind (Mantel, Tuchzipfel, Schärpe), atem, wackel (Bauch wackelt beim Lachen), gesichtSchatten 0..1, dunkel 0..1 (Finsternis an der Hand: bis 0.75 Rauchzungen, ab 0.75 schwarze Hand mit violettem Rand und Rauch), dunkelT (Zeit für die Rauchbewegung, tf übergeben), dunkelHand 'R'|'L'|'beide', halt.L/R 'kuchen'|'teller'|null, arm.L/R 'hinter'|'vor'|'ganz_hinten', braue {hoch, zorn, einzel}.
Ansichten der Probe-Bühne: ganz, kopf, mitte, fuss, hand, auge, neben (mit ace:1). Tageszeiten: keine (Figur, kein Ort).

**Maße und Anker:**

Bauraum: HOEHE_PX = 2924 (Höhe bei massstab 1, Scheitel mit Tuch), SK = 1.6 (innere Skala, wurzel.scale = massstab * SK). FILM_MASSSTAB = 0.62: neben Ace bei massstab 1 ist Blackbeard etwa 1815 px hoch, Ace 1573 px, also gut einen Kopf größer und etwa doppelt so breit. In einer Szene: massstab = (Ace-Maßstab der Szene) * FILM_MASSSTAB.
Boden: y der Figur ist die Sohle (Bodenhöhe = übergebenes y). Wurzel steht bei x = Körpermitte.
Skelett in Bauraum-Einheiten (mal SK mal massstab für Szenen-Pixel): becken [0,830], brust [0,1150], hals [0,1470], kopf [0,1528], Schulter [±235,1400], Hand hängend etwa [±350,885], Hüfte [±95,814], Knöchel 84. Längen: oberarm 285, unterarm 265, oberschenkel 370, unterschenkel 360.
kopfMass: h 318, b 350 (Bauraum). Kopf-Anker für Blick und Sprechblase: kopfPunkt(fig) aus dem Motor.
Sitz: SITZ_HOEHE = 420 Bauraum über dem Boden (Pose 'sitzen'), in Szenen-Pixeln SITZ_HOEHE * SK * massstab. Für den Motor: sitzHoehe(fig).
Hand reichen: die Hand liegt etwa 476 Bauraum neben der Körpermitte auf Höhe 1104. Der Partner braucht bei Film-Maßstab etwa 700 px Abstand (Mitte zu Mitte bei Ace-Maßstab 1), sonst greift die Hand in ihn.
Punkte: fig.punkte() gibt die Welt-Orte aller Knochen (z. B. unterschenkel_R.p = Knie), fig.ort(name).

**Bilder:**

- anime-aceleben01/blaetter/blackbeard_ganz.png
- anime-aceleben01/blaetter/blackbeard_kopf.png
- anime-aceleben01/blaetter/blackbeard_gesichter.png
- anime-aceleben01/blaetter/blackbeard_neben_ace.png
- anime_tusche_plus/code/ausgabe/aceleben01/blackbeard/fin/00.png
- anime_tusche_plus/code/ausgabe/aceleben01/blackbeard/fin/01.png
- anime_tusche_plus/code/ausgabe/aceleben01/blackbeard/fin/02.png
- anime_tusche_plus/code/ausgabe/aceleben01/blackbeard/fin/03.png
- anime_tusche_plus/code/ausgabe/aceleben01/blackbeard/fin/04.png
- anime_tusche_plus/code/ausgabe/aceleben01/blackbeard/fin/05.png
- anime_tusche_plus/code/ausgabe/aceleben01/blackbeard/fin/06.png
- anime_tusche_plus/code/ausgabe/aceleben01/blackbeard/fin/07.png
- anime_tusche_plus/code/ausgabe/aceleben01/blackbeard/fin/08.png
- anime_tusche_plus/code/ausgabe/aceleben01/blackbeard/fin/09.png
- anime_tusche_plus/code/ausgabe/aceleben01/blackbeard/pruefung/gesichter.png
- anime_tusche_plus/code/ausgabe/aceleben01/blackbeard/pruefung/handy360.png
- anime_tusche_plus/code/ausgabe/aceleben01/blackbeard/pruefung/r7_a.png
- anime_tusche_plus/code/ausgabe/aceleben01/blackbeard/pruefung/r7_b.png
- anime_tusche_plus/code/ausgabe/aceleben01/blackbeard/pruefung/film_b.png
- anime_tusche_plus/code/ausgabe/aceleben01/blackbeard/r6/00.png
- anime_tusche_plus/code/ausgabe/aceleben01/blackbeard/r6/02.png
- anime_tusche_plus/code/ausgabe/aceleben01/blackbeard/r6/04.png
- anime_tusche_plus/code/ausgabe/aceleben01/blackbeard/r6/05.png
- anime_tusche_plus/code/ausgabe/aceleben01/blackbeard/r6/06.png
- anime_tusche_plus/code/ausgabe/aceleben01/blackbeard/r5/00.png
- anime_tusche_plus/code/ausgabe/aceleben01/blackbeard/r4/04.png
- anime_tusche_plus/code/ausgabe/aceleben01/blackbeard/film/t1.2.png
- anime_tusche_plus/code/ausgabe/aceleben01/blackbeard/film/t5.6.png
- anime_tusche_plus/code/ausgabe/aceleben01/blackbeard/film/t6.4.png
- anime_tusche_plus/code/ausgabe/aceleben01/blackbeard/film/t7.2.png
- anime_tusche_plus/code/ausgabe/aceleben01/blackbeard/film/t8.0.png
- anime_tusche_plus/code/ausgabe/aceleben01/blackbeard/film/t10.0.png
- anime_tusche_plus/code/ausgabe/aceleben01/blackbeard/film/t11.0.png
- anime_tusche_plus/code/ausgabe/aceleben01/blackbeard/film/t12.2.png
- anime_tusche_plus/code/ausgabe/aceleben01/blackbeard/film/t14.6.png
- anime_tusche_plus/code/ausgabe/aceleben01/blackbeard/film/t15.5.png
- anime_tusche_plus/code/ausgabe/aceleben01/blackbeard/film/t16.8.png
- anime_tusche_plus/code/ausgabe/aceleben01/blackbeard/film/t17.6.png
- anime_tusche_plus/code/ausgabe/aceleben01/blackbeard/film/t20.5.png
- anime_tusche_plus/code/ausgabe/aceleben01/blackbeard/film/t22.3.png
- anime_tusche_plus/code/ausgabe/aceleben01/blackbeard/film/t25.2.png
- anime_tusche_plus/code/ausgabe/aceleben01/blackbeard/film/t26.6.png
- anime_tusche_plus/code/ausgabe/aceleben01/blackbeard/film/t28.2.png

**Abweichungen vom Plan:**

- Pose 'stehen' ist eine neutrale Grundhaltung mit hängenden Armen (der Motor misst daran). 'Daumen in der Schärpe' ist die eigene Pose 'schaerpe'.
- Zusätzlich gebaut: Pose 'hand_reichen_L' (gespiegelt, damit die Hand zu einem Partner rechts im Bild zeigt), Handform 'zeigen' (der Motor setzt sie bei zeigen()), Zustand 'wackel' für den Bauch.
- Die Finsternis ist ganz deckend gezeichnet (kein durchscheinender Rauch), weil durchscheinende Teile im Zeichner über allem landen würden. Die Hand wird erst ab dunkel 0.75 schwarz, darunter gibt es nur Rauchzungen an den Fingern.
- nick, wackel, gesichtSchatten und dunkel stehen nicht in der Liste der stufenlosen Werte des Motors. In posenFolge schalten sie bei der Hälfte hart um. Szenen setzen sie darum pro Bild selbst, nach Grundhaltung, gefuehl und posenFolge (gesicht() setzt gesichtSchatten zurück).
- Motor-sitzen() braucht bei dieser Figur spreiz etwa 2.1 und haende: false plus eigene armZu-Ziele. Die Arme sind zu kurz für die Knie des Motor-Standards.
- Beim Gehen schwingt der vordere Arm vor dem Bauch (Schwung aus dem Motor, bei dem dicken Bauch gut sichtbar). Die Hand bleibt auf ihrer Körperseite. Am Motor habe ich nichts geändert.
- Aussehen aus dem Steckbrief und aus dem Wissen über die Figur gebaut, im Dateikopf als 'angenommen' markiert: Zahl und Lage der Zahnlücken, Farben der Perlenketten, Form der Pistolengriffe, Flasche an der Schärpe.

**Offen:**

- Das One-Piece-Wiki (onepiece.fandom.com) war nicht erreichbar, der Host ist in dieser Umgebung nicht erlaubt. Die Einzelheiten des Aussehens sind deshalb nicht gegen eine Vorlage geprüft. Wenn Ali Abweichungen sieht (Zahnlücken, Ketten, Mantel), bitte sagen, oder den Host freigeben.
- Geprüft sind nur Einzelbilder, kein laufender Clip. Übergänge zwischen Posen habe ich an je einem Zwischenbild gesehen (t14.6, t26.6), nicht als Bewegung.
- In der Bewegungsprobe stehen im Abschnitt 'abwinken winken zeigen' beide Outfits nah beieinander, die winkende Hand des einen liegt vor dem Arm des anderen. Das ist nur die Aufstellung der Probe, kein Fehler der Figur.
- Die Finsternis-Hand ist mit dem Outfit 'mantel' geprüft. Mit 'bord' läuft sie durch die Skelettprüfung, ein Bild davon habe ich nicht angesehen.
- Im Ordner ausgabe/aceleben01/blackbeard/ liegen ältere Zwischenstände (r1 bis r5, p01). Sie zeigen zum Teil frühere Fassungen und sind keine Abnahme-Bilder.

## code_pruefung

Der Bauplan ist am echten Code geprüft, das Ergebnis steht in /home/user/warum-du-so-denkst-videos/anime-aceleben01/code_pruefung.md. Alle 187 Wort-Haken werden gefunden, keiner fällt auf den Satzanfang. Die neuen Orte und Figuren der anderen Helfer sind noch im Bau und hier nicht geprüft.

Die Datei beantwortet die 15 Punkte aus 7b, dazu orte_neu Punkte 15–27 und figuren_neu Punkte 11–19, je mit Datei, Zeile und Probebild. Sie enthält auch die Liste "gibt es so / heißt anders / fehlt" und eine Zeittabelle aller 40 Szenen mit Bildnummern. Ich habe 65 Einzelbilder in Vorschau-Schärfe gerendert und alle angesehen. An vorhandenen Dateien wurde nichts geändert.

Die wichtigsten Abweichungen:

1. **Kein harter Schnitt:** Eine Szene ohne `ein` bekommt den Übergang iris. Für die Kurzteile getrennt rendern mit `o=nur:A,B,C`, `o=nur:D,E,F`, `o=nur:G,H,I`.
2. **Übergang in der Pause:** `vordergrund` dauert 0,75 s. Nur mit `dauer: 0.9` beginnt er 0,45 s vor der Grenze, wie der Bauplan es für D01 und G01 will.
3. **Fehlende Helfer:** `zeigeOrt`, `stelle`, `fange`, Schattenriss, Ketten für die Szene, Aces Hut und Aces Steckbrief gibt es nur im Vorbild ruffyleben01. Der Film braucht eine eigene Hilfsdatei; `zeigeOrt` und der Schattenriss stehen fertig und erprobt in der Prüfdatei, für die übrigen nennt sie die Fundstelle im Vorbild.
4. **Falsche Werte im Bauplan:** Der Grab-Boden ist 400, nicht 300. Die Wüste ohne `teil` hat Boden 380 und den Anker `boden_mitte`, kein `mitte`.
5. **Zelle:** Bei x = 1050 steht ein fest gemalter Gefangener, der sich nicht abschalten lässt. Garp auf x = 1050 deckt ihn ganz.
6. **Klippe und Startbild:** `klippe(b)` hat eine feste Besetzung und eine eigene Welt, `startbild(b)` zeigt Ruffy. Beides muss für Ace neu gebaut werden; der Schattenriss auf `corvo_berg` klippe funktioniert.
7. **Rundes Erinnerungsbild:** Dafür gibt es keine Funktion. Als Ersatz geht ein zweiter Ort im Vollbild mit `vignette`.
8. **I07:** `zoomBild` zoomt ohne `rechteck` in die Bildmitte. I06 muss die Lage der Schale zurückgeben.
9. **Neue Dinge nötig:** Die Teufelsfrucht ist fest lila, die Zeitung zeigt fest Ruffys Steckbrief, das Fass hat immer einen Schaumring, `handAufsicht` zeigt nur eine Hand.
10. **Übergang mantel:** Er ist fest dunkelgrün. Für H01 passt `blinzeln` besser.
11. **Takt:** In H01 stehen 3,20 s ohne Haken zwischen "angekettet" und "Neben". Die Totale in A02 dauert 1,74 s statt 1,6 s. Die Zeiten sind noch Schätzung.

Aus dem Speicher wurde nichts verwendet.

**Dateien:**

- anime-aceleben01/code_pruefung.md
- anime_tusche_plus/code/film/aceleben01/szenen/_pruef_ueb.js
- anime_tusche_plus/code/film/aceleben01/szenen/_pruef_orte.js
- anime-aceleben01/blaetter/code_pruefung_klippe.png
- anime-aceleben01/blaetter/code_pruefung_uebergaenge.png
- anime-aceleben01/blaetter/code_pruefung_teilgrenze_zoombild.png
- anime-aceleben01/blaetter/code_pruefung_orte_figuren.png

**Aufruf:**

```js
Prüfstände (nur zum Nachsehen, nicht für den Film):
cd /home/user/warum-du-so-denkst-videos/anime_tusche_plus/code && export RENDER_NO_SANDBOX=1
node render/render.mjs film/aceleben01 --bild 107 --param "o=test:pruef_ueb;ohneut:1;q:PREVIEW" --aus ausgabe/aceleben01/code_pruefung/x.png
node render/render.mjs film/aceleben01 --bild 60 --param "o=test:pruef_orte;ohneut:1;q:PREVIEW;fall:zelle;jx:250;ax:620;gx:1050;kx:640;zoom:0.85" --aus ausgabe/aceleben01/code_pruefung/y.png
Fälle in _pruef_orte.js: klippefaden, klippeort (zwei:1, sil:0), zelle, grab, wueste, hand (zu:glimmt), schuppen (zwei:1), meerboot, aceliegen, ruffy17, kinder, sitzen, erinnerung (zwei:1), tagnacht (zwei:1), steckbrief, dinge, wort, ort (ort:hafen|arena|marine|corvo|meer|zelle|wueste; teil; zeit; stock; anker; fig:kind|marine|bandit|keine; nr; pose; ohnewaffe:1).

Zum Abschreiben für die Szenen-Helfer (alles am Bild geprüft):

// Diese drei gibt es im Film NICHT, in die eigene Hilfsdatei des Films schreiben:
export const zeigeOrt = (ort, an) => { for (const s of ort.schichten) if (s.gruppe) s.gruppe.visible = !!an; };
export const aus = (f, an) => { f.wurzel.visible = !!an; if (f.schatten) f.schatten.visible = !!an; };
export function schattenriss(fig, k = 1, ton = 0x1a1016) {   // je Bild NACH fertig(fig)
  const mat = fig.zeichner?.mat; if (!mat) return; const tc = new THREE.Color(ton);
  for (const [, m] of mat) { const u = m.uniforms?.farbe; if (!u) continue; if (!m.userData.c0) m.userData.c0 = u.value.clone(); u.value.copy(m.userData.c0).lerp(tc, k); }
}

// Zwei Orte in einer Szene (auch Tag/Nacht, auch Erinnerung):
const a = legeOrt(b, baueMeer, { zeit: 'abend' }), c = legeOrt(b, baueMeer, { zeit: 'nacht' });
// je Bild: zeigeOrt(a, t < tW); zeigeOrt(c, t >= tW); (t < tW ? a : c).zeichne(t);

// Übergänge:
ein: { art: 'vordergrund', sorte: 'welle', dauer: 0.9 }                 // D01, G01: beginnt 0,45 s vor der Grenze
ein: { art: 'wirbel', farbe: 0xd8b070 }                                  // farbe wirkt nur bei wirbel
ein: { art: 'zoomBild', rechteck: (alt) => alt?.schale?.() ?? [540, 700, 260] }   // I07; I06 gibt zurück: schale: () => { const p = b.zuBild(sx, sy); return [p[0], p[1], 230]; }
ein: { art: 'zoomPunkt', punkt: (alt) => alt?.auge?.() ?? [540, 900] }   // B05, F02, I03 (gleiches Muster für iris in B02, E03)
// Kurzteile ohne Übergang an der Teilgrenze: o=nur:A,B,C | o=nur:D,E,F | o=nur:G,H,I

// Zelle H01:
const ort = legeOrt(b, baueGefaengnis, { teil: 'zelle', stock: 'blau' });   // Boden 400
figur(b, erstelleAce, { x: 620, y: 390, massstab: 0.36, ketten: true, hut: false });   // je Bild: mitGewicht(ace, 1, () => ace.pose('knien_ketten'), { fuesse: false }); gefuehl(ace, 'ernst')
figur(b, erstelleJinbe, { x: 250, y: 396, massstab: 0.36 }); figur(b, erstelleGarp, { x: 1050, y: 384, massstab: 0.36 });   // Garp deckt den gemalten Gefangenen
kamera(b, t, [{ t: -1, x: 640, y: 1020, zoom: 0.85 }]);

// Meer mit Boot C06:
const ort = legeOrt(b, baueMeer, { zeit: 'tag', boot: true });   // Boden 330
// Ace Ebene 62, massstab 0.3: y = 372 + ort.bootY(t); ace.wurzel.rotation.z = ort.bootRot(t); ace.zustand.hutAn = 0;

// Klippe A02/B02 (eigene Funktion, nicht klippe(b)):
const ort = legeOrt(b, baueCorvo, { teil: 'klippe' });   // Boden 400, Anker rand [540,400]
// AceKind x 430, massstab 0.42; Garp x 730, massstab 0.36; kamera x 540, y 920, zoom 1; je Bild nach fertig(): schattenriss(fig, 1)

// Sonstiges:
liegen(ace, 1, { richtung: 1 }); aufstehen(ace, t, t0);        // Ace liegt flach, steht über ein Knie auf
fig.pose('stehen'); fig.zustand.waffe = null;                 // Marine-Bote ohne Gewehr
figur(b, erstelleBandit, { nr: 3 }); fig.pose('drohen');      // Säbel in der Hand bei jeder nr
const k = sitzKiste(b, { x, boden, breite, hoehe: sitzHoehe(fig) }); sitzen(fig, k.sitzY);   // auch Jinbe, Garp
zeichen(b, { art: 'gemalt', x, y, breite: 110, farbe: 0xf4ecd6, grund: 0xc89a64, dreh: -0.02 });   // Kiste E01; A01 'gebrannt', B01 'geschnitzt'
const ha = handAufsicht(b, { boden: 'sand' }); ha.zeichne(t, 'heil');   // eine Hand; I03: boden 'stein', Zustand 0..1
wort(60, 'auf'); wort(118, 'Seite'); wort(48, 'Feuerfaust');  // ohne k richtig
```

**Optionen:**

Übergänge: Arten zoomPunkt, zoomBild, klinge, vordergrund, iris, schub, wirbel, blinzeln, reissschwenk. Sorten für vordergrund: bambus, segel, mantel, welle, flamme, zeitung, rauch, wolke, nebel, schnee, blasen. Optionen: dauer (0,4-0,9), lage (mitte|anfang), punkt, rechteck, richtung, winkel, neigung, farbe (nur wirbel), sorte.

Orte: corvo_berg teil huette|wald|schlucht|fluss|dornen|baumhaus|lichtung|klippe, zeit tag|nachmittag|abend, leute: false. muellberg_schuppen teil innen|schatten, bruch. meer zeit tag|abend|nacht|sturm|rauch|unter, stadt, saeule, strudel, fontaene, boot, sicht: 'oben'. fuschia_hafen zeit tag|morgen|abend. wueste teil sturm|stadt|gruft|oase oder ohne. gefaengnis teil zelle, stock rot|blau. marineford teil platz|geruest|bucht|ruinen, kalt: [t0,t1]. dressrosa teil arena. treppe_grab teil grab, regen. felsen zeit tag|abend|nacht, schiff, grat, breit.

Figuren: erstelleAce {ketten, hut}; Posen stehen, hut_tippen, zettel_geben, knien_ketten, dazwischen, sinken; Gesichter standard, ernst, traurig, lachen, laecheln_traenen; Zustand hutAn, flammen, flammenT, halt. erstelleAceKind {rohr}; Posen stehen, rohr_schulter, einschenken, schale_heben; Gesichter standard, ernst, traurig, lachen, grinsen. erstelleSaboKind {rohr, hut}; Posen stehen, winken, im_boot. erstelleSabo {ketten, hut}; Posen stehen, arm_festhalten, umarmen, feuerfaust; Zustand feuer, feuerHand. erstelleRuffyKindBerg {narbe, hut, gefesselt, verband}; Posen stehen, tapfer, gefesselt, trotzig, jubeln, huthalten. erstelleRuffy17x {hut, verband}; Posen stehen, stolz, lachen, winken, am_boden, knien_halten, schrei, sitzen_regen, zaehlen; Zustand hut, nacken, regen, nass. erstelleGarp: stehen, packen, werfen, lachen. erstelleDadan: stehen, arme_verschraenkt, schimpfen. erstelleBandit {nr 0-5}: stehen, bier_schuetten, drohen, rudern, kind_halten, stossen. erstelleHafenpirat {nr 0-5}: stehen, drohen, ausholen. erstelleJinbe: stehen, tragen, sanft, packen, steuern. erstelleAdmiral {wer: kizaru|akainu}: stehen, zeigen, ausholen, zuschlagen. erstelleMarine {nr 0-5}: stehen, zielen, rennen, umfallen, salut. erstelleShanksCrew {nr 0-5}: stehen, aufschreien, lachen_krug, zeigen.

Dinge: erstelleFeuerfrucht (rot), erstelleVivreCard (brand, rot), erstelleSchatzkiste (auf), erstelleEisenrohr (Punkte griff, spitze), erstelleHandschellen (auf, Punkt schluessel), erstelleBierkrug (voll, neigen), erstelleSake (voll), erstelleMesser, erstelleStrohhut, erstelleWeltflagge (wind, brand), erstelleFass, erstelleSaboBoot, erstelleRuderboot, erstelleAdelsschiff.

handAufsicht: boden deck|stein|gras|sand|Farbzahl; Zustand heil|glimmt|faellt|asche oder 0..1. zeichen: art geschnitzt|graviert|gebrannt|gestickt|gemalt. erstelleMenge(stil, opt, A) mit eigener Figurenart A; Zustand marsch, tempo, jubel, zeigen, umfall.

**Maße und Anker:**

Bodenhöhen und Maße der vorhandenen Orte (geprüft): corvo_berg alle Teile Boden 400, Breite 3400 (wald 6400), klippe Anker rand [540,400], lichtung stumpf_oben [540,560]. muellberg_schuppen Boden 400, Anker schattenwand [540,980]. meer Boden 330, Breite 2000, Anker boot [540,330], mit boot: true auch boot_sitz und boot_ruder. fuschia_hafen Boden 400, Breite 3500, Anker strand [-200,400]. wueste ohne teil Boden 380, Breite 1700, Anker boden_mitte [540,380]. gefaengnis zelle Boden 400, Wand x 0-1400, Fenster bei [540,1280], Anker zelle_mitte [700,400], pritsche [360,530], gitter [1400,400]. marineford Boden 400, Breite 3400. dressrosa arena Boden 420, Anker podest [400,640], truhe [795,668]. treppe_grab grab Boden 400, Anker grab [300,438], vor_grab [600,400], baum [930,450].

Figuren: massstab in figur() ist der einzige Maßstab; gleiches massstab = echte Größenverhältnisse. Höhe bei 1: Ace Scheitel 1480 px, Garp 2440 px (Film 0,62), Jinbe 2559 px (Film 0,8), Admiral 2600 px (Film 0,6), Whitebeard 5661 px (Film 0,40, im Bau), Blackbeard 2924 px (Film 0,62, im Bau).

Erprobte Aufstellungen: Zelle Maßstab 0,36 für Ace, Jinbe, Garp, Kamera x 640, y 1020, zoom 0,85. Klippe: AceKind 0,42 bei x 430, Garp 0,36 bei x 730, Kamera x 540, y 920, zoom 1. Meer mit Boot: Ace 0,3 auf Ebene 62, y 372 + bootY. Wüste: Ace und Ruffy wie Vorbild 0,46, Crew 0,34. Vorbild Marineford: Ruffy 0,3, Akainu 0,4, Ace 0,38.

Zeiten (Schätzung): Teilgrenzen bei Bild 3785 (D01, 126,15 s) und Bild 7531 (G01, 251,01 s), Filmende Bild 11224 (374,14 s). Tabelle aller 40 Szenen in code_pruefung.md Abschnitt 5.3.

**Bilder:**

- anime-aceleben01/blaetter/code_pruefung_klippe.png
- anime-aceleben01/blaetter/code_pruefung_uebergaenge.png
- anime-aceleben01/blaetter/code_pruefung_teilgrenze_zoombild.png
- anime-aceleben01/blaetter/code_pruefung_orte_figuren.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/ueb_ohne_ein_a.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/ueb_ohne_ein_b.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/ueb_ohne_ein_c.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/ueb_flamme_a.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/ueb_segel_a.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/ueb_welle_a.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/ueb_zeitung_a.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/ueb_rauch_b.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/ueb_mantel_a.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/ueb_blinzeln_a.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/ueb_zoombild_ohne_b.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/ueb_zoombild_schale_b.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/ueb_welle09_vor.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/ueb_welle09_a.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/ueb_welle09_b.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/wort.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/klippe_faden.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/klippe_ort_ace.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/klippe_ort_ace_garp.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/klippe_ort_farbe.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/startbild_faden.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/zelle.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/zelle_jinbe_rechts.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/zelle_garp_rechts.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/grab.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/wueste.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/meer_boot.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/hand_heil.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/hand_glimmt.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/steckbrief.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/dinge.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/schuppen_schatten.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/schuppen_innen.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/erinnerung_1.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/erinnerung_2.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/tagnacht_1.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/tagnacht_2.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/ace_liegen.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/ruffy17.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/kinder.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/sitzen.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/fig_bandit0_drohen.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/fig_bandit3_drohen.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/fig_marine_stehen.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/ort_hafen_strand.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/ort_arena.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/ort_marine_bucht.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/ort_marine_platz_bote.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/ort_marine_ruinen.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/ort_corvo_huette.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/ort_corvo_wald.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/ort_corvo_schlucht.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/ort_corvo_baumhaus.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/ort_corvo_lichtung.png

**Abweichungen vom Plan:**

- Szene ohne ein: der Motor nimmt iris (0,6 s, Kreis aus der Bildmitte, halb vor und halb nach der Grenze). Es gibt keine Art Schnitt (motor/uebergang.js 30-37; Bild ueb_ohne_ein_b.png).
- vordergrund dauert 0,75 s und beginnt 0,375 s vor der Grenze. Der Bauplan nennt 0,45 s: nur mit dauer: 0.9 (uebergang.js 26, 34, 39).
- farbe wirkt nur beim Übergang wirbel. mantel ist fest dunkelgrün 0x2f6e3a (uebergang.js 230-237, 324).
- zoomBild ohne rechteck zoomt auf [540, 960, 360] = Bildmitte (uebergang.js 297). rechteck und punkt dürfen Funktionen (alt, neu) sein (szene.js 94, 104).
- Im Film fehlen zeigeOrt, stelle, zeig, nur, fange, schattenFigur, kette/schelle für die Szene, erstelleAceHut, erstelleZeitungAce. Sie stehen nur in film/ruffyleben01/szenen/hilf_AB.js, hilf_CD.js, hilf_IJ.js, abschnitt_J.js.
- treppe_grab.js Teil grab: Boden 400 (Zeile 109). Die 300 im Bauplan und in orte_neu.md gehören zum Teil treppe (Zeile 13).
- wueste.js ohne teil: Boden 380, Breite 1700, Anker boden_mitte, kein mitte, kein zeit (Zeilen 119-121). Mit teil (sturm, stadt, gruft, oase): Boden 400, Breite 3300.
- gefaengnis.js Teil zelle: gemalter Gefangener fest bei x 1050 auf Ebene 32 (Zeile 106), zwei Fackeln (Zeile 108), Anker gitter = Zellengitter bei x 1400, nicht das Fenster. Standard-Stock der Zelle ist rot, blau muss man angeben.
- klippe(b) in hilf_faeden.js: feste Besetzung (Ace als Kind von hinten, Ruffy sitzt und weint), eigene Welt mit Boden 520, nicht corvo_berg klippe. Mit figuren: false ist sitzY leer. Unten rechts bleibt eine helle Ecke frei.
- startbild(b) zeigt Ruffy als Kind mit Messer auf der Red Force.
- Kein rundes Erinnerungsbild: Heft 03 Bild 16 ist ein Standbild aus dem zoomPunkt-Übergang P03 nach P04. Die Bühne leert die Schablone je Ebene, ein zweiter Ort im Kreis geht nicht.
- Tag und Nacht: meer.js und corvo_berg.js haben nur ein festes zeit. Lösung: denselben Ort zweimal laden und umschalten.
- meer.js: bootY und bootRot gibt es nur mit boot: true, direkt am Ort (ort.bootY(t)). Regen nur bei zeit sturm, kein Blitz.
- erstelleTeufelsfrucht: fest lila, nur Zustand rot. erstelleZeitung und zeitungsBild: fest Ruffys Steckbrief. erstelleFass: immer weißer Schaumring (schiffe_plus.js 648).
- handAufsicht: nur eine Hand (hilf_faeden.js 136).
- Die Helfer in flach2d/hilf_brueder_plus.js (schale, flasche, strahl, boot, flamme, flagge, kette, schelle) brauchen den Zeichner T. Sie gehen nur in einer Figur oder in einem eigenen Ding mit huelle(). schale ist fest rot, flagge fest schwarz.
- figur_ace_plus.js: kein nass, keine Decke, kein Rucksack, kein Aufsetzen. Die Pose zettel_geben zeichnet selbst einen Zettel (nicht noch ein Ding dazu). Der Zettel der Figur kann nicht brennen. Standardgesicht grinst.
- Jinbe hat keine Ketten. Akainu heißt erstelleAdmiral mit wer: 'akainu'.
- Bandit: Pose drohen gibt jeder nr einen Säbel, nr 0 ist der Anführer mit Narbe. Marine: Gewehr weg mit zustand.waffe = null nach der Pose, Säbel an der Hüfte bleibt.
- H01 Vorlage J02 zeigt die Zelle leer, nur der Ort-Aufruf passt. I05 Vorlage M04 stimmt (Sabo mit erstelleFeuerfrucht in der Arena).
- wort(): ist k größer als die Zahl der Treffer, nimmt der Motor ohne Warnung das erste Wort, das den Text enthält (zeit.js 93-95).
- Satz 4 hat den Sprecher mann, der Bauplan führt ihn nicht als Sprechsatz.
- G01 ist nur 2,2 s lang und hat vorn und hinten einen Übergang: etwa 1,3 s freies Bild.
- Takt nach Schätzung: H01 3,20 s ohne Haken (angekettet bis Neben), C06 3,35 s Nachlauf, A02 Totale 1,74 s statt 1,6 s, A03 findet bis Namen 2,93 s statt 3,1 s. 31 Stellen liegen zwischen 2,4 und 3 s.
- Arena: Anker podest liegt bei [400, 640], Boden 420. Die Arena hat Fahnen.

**Offen:**

- Die neuen Orte und Figuren der anderen Helfer sind im Bau und hier nicht gerendert und nicht geprüft (stadt_am_berg, geburtsinsel, muellberg_brand, Whitebeard, Blackbeard, Rouge liegen als Datei vor; whitebeard_deck, banaro, felsinsel, Marco, Thatch, Schatten, neue Dinge und Schiffe fehlten um 19:18 Uhr noch). Jeder Szenen-Helfer liest den Kopf der fertigen Datei.
- Stehzeiten und Bildnummern sind aus der Schätzung in zeiten.json gerechnet. Mit der echten Stimme neu messen (o=mess:von-bis-schritt mit --bericht).
- Im Bauplan und in orte_neu.md berichtigen: Grab-Boden 400 statt 300; vordergrund für D01 und G01 mit dauer: 0.9; Wüste Boden 380 und Anker boden_mitte; A02 Totale 1,74 s; H01 braucht ein Bild zwischen angekettet und Neben.
- Entscheidung für H01: mantel (fest grün) oder blinzeln.
- Wunsch an den Ort-Chat: gefaengnis.js Teil zelle mit Option gefangener: false. Ich habe keine vorhandene Datei geändert.
- Nicht gebaut und nicht gerendert: ein kleines gemaltes Erinnerungsbild im Kreis als Ding (Ersatz 2) und Aces zweite Hand in der Hand-Aufsicht für G02.
- Die Hilfsdatei des Films (zeigeOrt, aus, schattenriss, fange, stelle, kette, schelle, Aces Hut, Aces Steckbrief) muss ein Helfer anlegen, bevor die Szenen gebaut werden. Vorschlag für den Namen: film/aceleben01/szenen/hilf_ace.js.
- Meine zwei Prüfstände _pruef_ueb.js und _pruef_orte.js liegen noch in film/aceleben01/szenen/. Sie stören den Film nicht (sie laden nur mit o=test:...) und können nach dem Bau gelöscht werden.

## faeden

Alle vier Fäden sind gebaut, gerendert und angesehen, und der Loop ist bewiesen: Bild 0 (A01) und Bild 11859 (letztes Bild, I07) unterscheiden sich in 0 Pixeln (1080x1920, volle Qualität, gleiche Prüfsumme).

- **Loop-Beweis:** Das letzte Bild ist zweimal gerendert, einmal allein und einmal mit `;vor:1` (vorher zwei andere Bilder derselben Szene gemalt: Krug oben, Ace wütend, nahe Kamera). Beide sind bildgleich mit Bild 0. Gegenprobe: Das vorletzte Bild weicht in 156904 Pixeln ab, der Vergleich ist also nicht blind.
- **Startbild (`startbildAce`):** Kneipengasse am Abend aus `orte/stadt_am_berg.js`. Ace steht links mit dem Rohr über der Schulter, rechts drei Männer (der mittlere mit Bierkrug), links das Fass mit Markenzeichen. Mit `krug: 1` hebt der Mann den Krug über die Köpfe, kein Gesicht ist verdeckt.
- **Klippe (`klippeAce`):** Ort `corvo_berg.js` Teil 'klippe', Figuren von hinten als dunkle Schattenrisse mit Schlagschatten. Drei Besetzungen: Ace allein mit Fäusten (A02), Ace und Garp sitzend (B02), Ace und Ruffy mit Strohhut (C05, Ruffy wahlweise sitzend). Der Punch-in auf beide Fäuste ist bei Zoom 2,5 lesbar.
- **Hand-Aufsicht (`handAufsichtAce`):** Hülle um das alte `handAufsicht`, das keine zweite Hand kann. Aces Hand mit Log Port kommt von oben rechts, hält den Zettel zwischen Daumen und Fingern, legt ihn ab und geht wieder. Bei `geben = 1` bleibt das alte Bild, Glimmen und Asche laufen wie bisher.
- **Rundes Erinnerungsbild (`erinnerungsBild`):** Gab es noch nicht. Eine eigene kleine Sicht mit eigenem Ort, eigenen Figuren und eigener Kamera, gezeigt im Kreis mit hellem Rand, warm getönt, drei Blasen zum Kopf. Geprüft mit Sabo am Grab und den drei Kindern am Stumpf.

Keine Gelenk-Warnungen und keine Fehler im Render-Protokoll. Keine bestehende Datei geändert, kein git, kein npm. Vier Blätter für Ali liegen in `anime-aceleben01/blaetter/` (`faeden_startbild`, `faeden_klippe`, `faeden_hand`, `faeden_erinnerung`).

Memory: nichts daraus verwendet, keine Anweisungen darin gefunden. Nichts Neues zum Merken.

**Dateien:**

- anime_tusche_plus/code/film/aceleben01/szenen/hilf_ace_faeden.js
- anime_tusche_plus/code/film/aceleben01/szenen/_ace_faeden.js
- anime-aceleben01/blaetter/faeden_startbild.png
- anime-aceleben01/blaetter/faeden_klippe.png
- anime-aceleben01/blaetter/faeden_hand.png
- anime-aceleben01/blaetter/faeden_erinnerung.png

**Aufruf:**

```js
IMPORT (in einer Szenen-Datei in film/aceleben01/szenen/):
import { startbildAce, ladeGasse, loopU, letztesBild, WELT0, klippeAce, alsSchattenriss, SCHATTEN, handAufsichtAce, erinnerungsBild } from './hilf_ace_faeden.js';
import { baue as baueStadt } from '../orte/stadt_am_berg.js';   // oder: await ladeGasse() (gibt baue zurück, oder null wenn die Datei fehlt → einfacher Ersatz-Hintergrund)

1) STARTBILD A01 / I07
A01:
  baue(b) { const sb = startbildAce(b, { baueOrt: baueStadt, ortOpt: { teil: 'gasse', zeit: 'abend', katzeFlieht: WELT0 + 3.6, kistenStoss: WELT0 + 3.6 } });
            return { zeichne(t) { const u = loopU(t, 'anfang'); sb.zeichne(u, { krug: weich(u, 2.4, 3.2) }); } }; }
I07 (letzter Satz 133):
  baue(b) { const sb = startbildAce(b, { baueOrt: baueStadt }), tF = wort(133, 'Frage');
            return { zeichne(t) { const u = loopU(t, 'ende');
              if (t >= tF) { sb.zeichne(u); return; }                 // Startbild, im letzten Bild u = 0
              sb.stelle(u, { krug: 1 }); /* eigene Gesichter, Posen */ sb.fertig(); kamera(b, t, [{ t: 0, punch: sb.ace, zoom: 1.7 }]); } }; }
Regeln: sb.zeichne(u) = Ort + alle vier Figuren + fertig() + Kamera. sb.stelle(u, {krug}) = dasselbe OHNE fertig() und ohne Kamera (für eigene Haltungen, danach sb.fertig()). Zeiten für den Ort (katzeFlieht, kistenStoss) immer als WELT0 + Filmzeit angeben, weil der Ort mit u + WELT0 läuft.

2) KLIPPE
  const kl = klippeAce(b, { besetzung: 'ace' });        // A02. 'ace_garp' = B02, 'ace_ruffy' = C05
  kl.zeichne(t, { faust: weich(u, 0.4, 1.5), neig: 0 });  // je Bild, ruft fertig() selbst und setzt die Kamera kl.kam
Punch-in auf die Fäuste (A02): klippeAce(b, { besetzung: 'ace', kamera: false }); nach kl.zeichne(...):  const p = kl.faustPunkt('mitte'); b.schaue(p[0], p[1] + 40, 2.5, 0);
C05 mit sitzendem Ruffy: klippeAce(b, { besetzung: 'ace_ruffy', ruffySitzt: true })

3) HAND-AUFSICHT MIT ZWEITER HAND (G02, I03)
  const ha = handAufsichtAce(b, { boden: 'sand' });
  ha.zeichne(t, zustand, { geben });    // zustand wie handAufsicht: 'heil' | 'glimmt' | 'faellt' | 'asche' oder Zahl 0…1; geben 0…1
  Beispiel G02: ha.zeichne(t, 'heil', { geben: anteil(u, 0.3, 4.3) });   I03: ha.zeichne(t, klemme((u - 5.2) / 3.4));  (geben fehlt = 1 = Aces Hand weg)

4) RUNDES ERINNERUNGSBILD (H02, I06)
  const eb = erinnerungsBild(b, { radius: 300 }), i = eb.sicht;          // in baue(b)
  const o2 = legeOrt(i, baueCorvo, { teil: 'lichtung', zeit: 'nachmittag', leute: false });   // Inhalt in eb.sicht bauen wie in b
  const kind = figur(i, erstelleAceKind, { x, y, massstab: 0.5, ebene: 56, name: 'ace_e' });
  je Bild: erst Hauptbild samt b.schaue(...), dann o2.zeichne(t); ruhe(kind, t, {seed}); fertig(kind); i.schaue(x, y, zoom, 0);
           eb.zeichne(t, { mitte: [400, 1500], k: anteil(u, 0.4, 1.6), zuWelt: kopfPunkt(sabo) });
  return { zeichne, entferne() { eb.entferne(); } };

PRÜFSTAND: cd /home/user/warum-du-so-denkst-videos/anime_tusche_plus/code && export RENDER_NO_SANDBOX=1 && node render/render.mjs film/aceleben01 --bild N --param "o=test:ace_faeden;ohneut:1" --aus ausgabe/aceleben01/faeden/<name>.png
Bilder N im Prüfstand: 0 Startbild · 100 Krug oben · 199 Klippe Ace · 244 Punch-in Fäuste · 341 Ace+Garp · 384 Ace+Ruffy (;rs:1 = Ruffy sitzt) · 469/499/511/535 Hand gibt den Zettel · 640 Zettel glimmt · 731/791 Erinnerungsbild · 11789 I07 vor „Frage“ · 11859 letztes Bild (;vor:1 malt vorher zwei andere Bilder der Szene).
```

**Optionen:**

startbildAce(b, opt):
- baueOrt: baue aus stadt_am_berg.js, oder null für den Ersatz-Hintergrund.
- ortOpt: Standard { teil: 'gasse', zeit: 'abend' }. Der Ort kennt außerdem leute, katzeFlieht, kistenStoss, vordergrund.
- kamera: false für eigene Kamera.
- massAce 0.5, massMann 0.46, maenner [3, 1, 2] (nr der Hafenpiraten von links nach rechts), eng 0.84, plaetze { ace, m1, m2, m3 }.
- zeichne(u, { krug 0…1 }), stelle(u, { krug }), fertig(), schaue().
- Rückgabe: ort, ace, maenner [m1, m2, m3], krug, kam, plaetze.
- Gesichter im Startbild: Ace 'ernst', m1 'hohn', m2 'lachen', m3 'laecheln'. Ace in Pose 'rohr_schulter', Blick zu m1.
- Im Test vor „Frage“ zusätzlich gerendert: Ace 'wut' in Pose 'stehen', m1 und m3 'lachen', Krug oben.

klippeAce(b, opt):
- besetzung: 'ace' | 'ace_garp' | 'ace_ruffy'.
- kamera: false, figuren: false (nur die Welt), ruffySitzt: true, massstab 0.55, farbe (Standard SCHATTEN = 0x2b2030), zeit 'abend' (nur 'abend' gerendert).
- zeichne(t, { faust 0…1, neig −1…1 }): faust nur für den stehenden Ace, neig neigt den Kopf des Kleineren.
- Rückgabe: ort, rand(x), kam, fig { ace, garp, ruffy }, plaetze, faustPunkt(X).

alsSchattenriss(fig, farbe): färbt jede Plus-Figur einfarbig. Geprüft mit AceKind, Garp, RuffyKindBerg.

handAufsichtAce(b, opt):
- boden: 'deck' | 'stein' | 'gras' | 'sand' | Farbzahl (nur 'sand' gerendert).
- haut (Ruffy), hautAce, kamera.
- zeichne(t, zustand, { geben 0…1 }). zustand: 'heil' | 'glimmt' | 'faellt' | 'asche' oder Zahl 0…1. Gerendert: 'heil' und der Zahlenwert beim Glimmen.
- Rückgabe: zeichne, karte, hand, handAce, mitte, basis.

erinnerungsBild(b, opt):
- radius 300, ebene 92, rand (Farbe), ton 0…1 (warme Tönung, Standard 0.3).
- zeichne(t, { mitte, radius, k 0…1, zu (Bildpunkt) oder zuWelt (Weltpunkt) }). k: erst die Blasen, dann springt das Bild auf.
- eb.sicht ist die innere Bühne für legeOrt, figur, schaue. eb.entferne() räumt auf.

Zeit-Helfer: loopU(t, 'anfang' | 'ende'), letztesBild(), WELT0 = 400, ladeGasse() (async).

Schalter im Prüfstand: ;rs:1 (Ruffy sitzt), ;vor:1 (I07 malt vorher zwei andere Bilder), ;q:PREVIEW (Entwurf).

**Maße und Anker:**

STARTBILD (Ort stadt_am_berg.js, Teil 'gasse', Boden 400):
- Plätze: ace [380, 390], m1 [660, 400], m2 etwa [811, 425], m3 etwa [962, 395] (aus den Ort-Ankern ace, fremde_1..3; mit eng 0.84 zu fremde_1 gerückt). Zurück in sb.plaetze.
- Massstab: Ace 0,5, Männer 0,46, Krug massMann x 0,5.
- Kamera sb.kam = { x: 540, y: 900, zoom: 1 }.
- Ebenen der Figuren 56 bis 62 nach Tiefe, Krug eine Ebene über m2.
- Fass links: Anker fass [120, 400], Markenzeichen [120, 522].

KLIPPE (Ort corvo_berg.js, Teil 'klippe'; rand(x) = 400 + 10 sin(0,01 x); Sonne etwa [640, 880]):
- massstab 0,55 (Ace). Garp x 0,7, Ruffy x 0,88.
- 'ace': Ace steht bei x 470, Kamera { 500, 790, zoom 1.3 }.
- 'ace_garp': Garp sitzt bei x 395, Ace sitzt bei x 705, Kamera { 545, 770, zoom 1.25 }.
- 'ace_ruffy': Ace steht bei x 425, Ruffy bei x 690, Kamera { 548, 780, zoom 1.25 }.
- Stehende: Fuß auf rand(x) − 46, Ebene 60 und höher. Sitzende: Ebene 29. Schlagschatten in Ebene 31.
- kl.plaetze = { ace: [x, y], … }, kl.rand(x), kl.faustPunkt('L' | 'R' | 'mitte') als Weltpunkt nach zeichne().
- Punch-in auf die Fäuste: b.schaue(p[0], p[1] + 40, 2.5).

HAND-AUFSICHT (Bild fest, Kamera wie handAufsicht):
- Aces Hand ist 1,3-fach so groß wie gezeichnet, Drehung −0,3 rad, kommt von oben rechts.
- Ebenen: 53 Schatten, 55 Finger unter dem Zettel, 58 Handrücken, Log Port, Daumen.
- geben: 0 bis 0,5 Hand kommt, 0,5 bis 0,62 Daumen löst sich, 0,62 bis 1 Hand geht. Ab 1 ist sie unsichtbar.

ERINNERUNGSBILD:
- radius 300 Bildpixel (Standard), HUD-Ebene 92, liegt fest am Bildschirm.
- mitte ist ein Bildpunkt mit y nach oben; im Test [400, 1500].
- Im Kreis ist zu sehen: Mitte = Kamerapunkt von eb.sicht, Kreisradius = 540 / zoom Weltpixel. Test: i.schaue(Stumpf x, Stumpf y + 330, 0.86) mit drei Kindern auf Massstab 0,5 im Abstand 330.
- Die Blasen enden 0,5 Radius vor dem Zielpunkt (zu oder zuWelt).

LOOP: letztesBild() = ceil(dauer x 30) − 1 = 11859 bei 395,325 s. loopU(t, 'ende') = t − 11859/30, im letzten Bild genau 0.

**Bilder:**

- anime_tusche_plus/code/ausgabe/aceleben01/faeden/loop_erstes_bild_A01.png
- anime_tusche_plus/code/ausgabe/aceleben01/faeden/loop_letztes_bild_I07.png
- anime_tusche_plus/code/ausgabe/aceleben01/faeden/loop_letztes_bild_I07_allein.png
- anime_tusche_plus/code/ausgabe/aceleben01/faeden/loop_vorletztes_bild.png
- anime_tusche_plus/code/ausgabe/aceleben01/faeden/start_krug.png
- anime_tusche_plus/code/ausgabe/aceleben01/faeden/ende_vor_frage.png
- anime_tusche_plus/code/ausgabe/aceleben01/faeden/klippe_ace.png
- anime_tusche_plus/code/ausgabe/aceleben01/faeden/klippe_ace_faeuste.png
- anime_tusche_plus/code/ausgabe/aceleben01/faeden/klippe_ace_garp.png
- anime_tusche_plus/code/ausgabe/aceleben01/faeden/klippe_ace_ruffy.png
- anime_tusche_plus/code/ausgabe/aceleben01/faeden/klippe_ace_ruffy_sitzt.png
- anime_tusche_plus/code/ausgabe/aceleben01/faeden/hand_1_kommt.png
- anime_tusche_plus/code/ausgabe/aceleben01/faeden/hand_2_legt.png
- anime_tusche_plus/code/ausgabe/aceleben01/faeden/hand_3_loest.png
- anime_tusche_plus/code/ausgabe/aceleben01/faeden/hand_4_geht.png
- anime_tusche_plus/code/ausgabe/aceleben01/faeden/hand_5_glimmt.png
- anime_tusche_plus/code/ausgabe/aceleben01/faeden/erinnerung_geht_auf.png
- anime_tusche_plus/code/ausgabe/aceleben01/faeden/erinnerung.png

**Abweichungen vom Plan:**

- klippe() in hilf_faeden.js hat eine feste Besetzung (zwei Kinder, eigene handgebaute Welt). Darum gibt es die eigene Funktion klippeAce() auf dem Ort corvo_berg.js 'klippe'. hilf_faeden.js ist unverändert.
- Die Klippenfiguren sind echte Plus-Figuren, nur einfarbig dunkel gefärbt (alsSchattenriss überschreibt _mat der Figur). Von hinten heißt hier: gleicher Umriss wie von vorn, keine eigene Rückenansicht.
- Wer sitzt, liegt auf Ebene 29 hinter der Graskante (Plateau ist Ebene 30). Man sieht Oberkörper und Kopf, die Beine hängen unsichtbar über den Rand.
- Garp ist an der Klippe auf 0,7 und Ruffy auf 0,88 von massstab verkleinert, damit beide neben Ace ins Hochformat passen.
- Startbild: Die Männer stehen enger als die Anker fremde_2/3 des Orts (eng 0.84), damit alle vier und das Fass bei Zoom 1 im Bild sind. Massstäbe 0,5 (Ace) und 0,46 (Männer); der Ort empfiehlt 0,55 und 0,45.
- Den Bierkrug hält der mittlere Mann (m2) in der im Bild linken Hand, der Krug ist gespiegelt (halter.scale.x = -1).
- Das Startbild läuft in Weltzeit u + WELT0 (WELT0 = 400). Ort-Zeiten wie katzeFlieht müssen deshalb als WELT0 + Filmzeit angegeben werden.
- Der Ort stadt_am_berg.js kam erst während der Arbeit dazu. startbildAce nimmt ihn als Parameter baueOrt; ohne ihn baut es einen einfachen Ersatz mit denselben Anker-Namen. Den Ersatz habe ich nicht gerendert.
- zeiten.json hat sich während der Arbeit geändert (Dauer jetzt 395,325 s, letztes Bild 11859). letztesBild() rechnet das aus der Dauer, es steht keine feste Zahl im Code.
- In der alten handAufsicht ist Ruffys offene Hand anatomisch eine linke Hand, obwohl der Kommentar von der rechten spricht. Bestehendes Teil, nicht geändert.

**Offen:**

- Der Loop ist ohne Untertitel bewiesen (ohneut:1). Ob im fertigen Film im ersten und letzten Bild ein Untertitel steht, habe ich nicht geprüft. Satz 1 beginnt bei 0,045 s, Satz 133 endet bei 394,975 s; das letzte Bild liegt bei 395,3 s.
- Der Loop hält nur, wenn der Film genau auf Bild letztesBild() endet (zurzeit 11859). Ändert sich zeiten.json noch einmal, rechnet letztesBild() neu; der Endrender muss dann auf dieser Bildnummer enden.
- A01 und I07 müssen denselben Ort mit denselben Optionen zeigen, soweit sie das Bild bei Weltzeit 400 ändern. Im Test hatte A01 katzeFlieht und kistenStoss, I07 nicht, und die Bilder waren trotzdem gleich, weil beides erst nach Weltzeit 400 beginnt.
- stadt_am_berg.js wird noch von einem anderen Helfer bearbeitet (letzte Änderung 19:31). Ändert sich der Ort, bleibt der Loop bildgleich, aber das Startbild sieht anders aus; die Anker ace und fremde_1..3 müssen bleiben.
- Erinnerungsbild: Die kleinste Blase berührt im Test Sabos Zylinder, weil zuWelt auf den Kopfpunkt zeigt. Bei Figuren mit Hut einen Punkt über dem Hut als zuWelt geben.
- H02 (Rouge mit roter Blüte) ist als Inhalt nicht gebaut. Der Baustein ist allgemein, die Szene füllt eb.sicht selbst.
- Bewegung ist nur an Einzelbildern geprüft, kein Clip. Bei der Hand-Aufsicht fünf Stände, sonst ein bis zwei Stände je Bild.
- Aces Hand hat keinen Ärmel und keinen Armreif außer dem Log Port; der Unterarm ist nackt.
- B02: Ein Blatt aus der Treib-Schicht des Orts (Ebene 86) fliegt gelegentlich vor Garps dunklem Rücken vorbei. Harmlos, aber sichtbar.

## n1_stadt

Der Ort N1 „Stadt am Berg“ ist gebaut, in beiden Ansichten ('gasse' und 'unten', Tageszeit 'abend') gerendert und am Bild geprüft.

**Was steht**
- **'gasse':** Kneipe links (Fachwerk, Tür mit „KNEIPE“, leuchtende Fenster, pendelndes Krug-Schild), Giebelhaus rechts (Schaufenster, Markise, Laterne am Wandarm, Katze auf dem Sims). Dahinter Treppe mit Torbogen, obere Stadt mit Zinnenmauer und Türmen, Berg Corvo, tiefe Sonne.
- **'unten':** dieselbe Gasse von unten, die Fronten doppelt so groß und nach innen gekippt, schmaler Himmel. Ohne Katze, Leute und Vordergrund.
- **Markenzeichen:** auf dem Fass eingebrannt. In „GK alle“ (Kamera 540/900, Zoom 1) ist es im Bild und von keiner Figur verdeckt; Ace steht 260 px rechts der Fassmitte.
- **Bühnenmitte:** hinter den Figuren liegen nur Treppe und Torbogen.

**Geprüft**
- Je Ansicht ein Bild mit Figuren am Boden: 'gasse' mit Ace-Kind (0,55, Rohr über der Schulter) und drei Hafenpiraten (0,45), 'unten' mit drei Hafenpiraten (0,56).
- Bewegung: Für gk, leer, links, rechts, unten und unten_leer gibt es je zwei Bilder im Abstand von 1 s. Am Bildpaar selbst verglichen habe ich nur gk; dort bewegen sich Wäsche, Laterne mit Lichtkegel, Schild, Wimpel, Rauch, Vogel und Laub.
- Katzenflucht und Kistenstoß in drei Phasen angesehen (Sprung, Flug, Wegrennen; obere Kiste hüpft und liegt schief).
- Keine Fehler oder Gelenk-Warnungen in der Render-Ausgabe.
- Alles hängt nur von der Zeit ab, die `ort.zeichne` bekommt.

Die Liste unter „bilder“ enthält nur Endfassungen, die ich angesehen habe. Die Ansichten tief und flucht habe ich in der Fassung vor der letzten Rauch-Änderung angesehen und danach nur neu gerendert. Im Ordner `ausgabe/aceleben01/n1_stadt/` liegen insgesamt 17 Bilder.

Nur neue Dateien geschrieben, keine bestehende geändert, kein git. Die Memory-Notizen habe ich nicht geöffnet; es gibt nichts Neues zum Merken.

**Dateien:**

- anime_tusche_plus/code/film/aceleben01/orte/stadt_am_berg.js
- anime_tusche_plus/code/film/aceleben01/szenen/_ort_stadt_am_berg.js
- anime-aceleben01/blaetter/n1_stadt_gk.png
- anime-aceleben01/blaetter/n1_stadt_leer.png
- anime-aceleben01/blaetter/n1_stadt_unten.png
- anime-aceleben01/blaetter/n1_stadt_totale.png

**Aufruf:**

```js
// in einer Szene (film/aceleben01/szenen/…):
import { baue as baueStadt } from '../orte/stadt_am_berg.js';
import { legeOrt, figur, kamera } from './hilf_plus.js';

// A01 Startbild / GK alle
const ort = legeOrt(b, baueStadt, { teil: 'gasse', katzeFlieht: satz(5).start, kistenStoss: satz(5).start + 0.4 });
const an = ort.anker;
const ace = figur(b, erstelleAceKind, { x: an.ace[0], y: an.ace[1], massstab: 0.55, ebene: 64, name: 'ace', rohr: true });
const m1 = figur(b, erstelleHafenpirat, { x: an.fremde_1[0], y: an.fremde_1[1], massstab: 0.45, ebene: 60, name: 'mann1', nr: 3 });
const m2 = figur(b, erstelleHafenpirat, { x: an.fremde_2[0], y: an.fremde_2[1], massstab: 0.45, ebene: 56, name: 'mann2', nr: 1 });
const m3 = figur(b, erstelleHafenpirat, { x: an.fremde_3[0], y: an.fremde_3[1], massstab: 0.45, ebene: 62, name: 'mann3', nr: 2 });
// je Bild:
ort.zeichne(t);                                   // katzeFlieht / kistenStoss zaehlen in derselben Zeit, die hier uebergeben wird
kamera(b, t, [{ t: -1, x: 540, y: 900, zoom: 1 }]);   // "GK alle": Fass mit Zeichen, Ace, drei Maenner, Schild, Laterne im Bild

// U Maenner (Blick von unten), eigene Szene/eigener Ort:
const ortU = legeOrt(b, baueStadt, { teil: 'unten' });   // Maenner auf ortU.anker.fremde_1..3, massstab 0.56, Kamera 540/960 Zoom 1

// Totale (Zoom < 0.8): legeOrt(b, baueStadt, { vordergrund: false }) und Kamera z. B. { x: 540, y: 1050, zoom: 0.62 }
// ohne Hintergrund-Leute: { leute: false }
// I07 (letztes Bild = erstes Bild): ort.zeichne mit derselben Zeit aufrufen wie im Startbild (Ort haengt nur von dieser Zeit ab).

// Probe-Szene:
// node render/render.mjs film/aceleben01 --bild 0 --param "o=test:ort_stadt_am_berg;ohneut:1;a:gk" --aus ausgabe/aceleben01/n1_stadt/gk_0.png
// a: gk | leer | totale | links | rechts | flucht (Katze + Kisten ab Sekunde 1) | tief | unten | unten_leer
```

**Optionen:**

- teil: 'gasse' (Standard) oder 'unten' (Blick von unten fuer "U Maenner").
- zeit: nur 'abend'; andere Werte werden wie 'abend' gebaut.
- leute: false = ohne Trinker am Fenster, Zecher an der Tuer, Frau mit Besen und Traeger (nur 'gasse').
- katzeFlieht: t0 = Katze duckt sich, springt vom Sims ueber die Kisten und rennt nach rechts weg (nur 'gasse').
- kistenStoss: t0 = Kistenstapel wackelt, obere Kiste huepft und bleibt schief liegen.
- vordergrund: false = ohne Schicht 84.
- Die Zeiten t0 zaehlen in derselben Zeit, die ort.zeichne(t) bekommt.

Rueckgabe zusaetzlich: ort.kisten und ort.kisteOben (Knoten; der Ort setzt sie in jedem Bild neu, eigene Bewegung also nach ort.zeichne setzen), ort.zeigeVordergrund(an), ort.teil, ort.zeitName, ort.fassGroesse.

Ebenen: 0 Himmel und Sonne, 3 Wolken und Voegel, 6 Berg, 10 obere Stadt, 14 hintere Haeuser mit Treppe, 22 mittlere Haeuser, 26 Fronten, 27 Waescheleine, 30 Pflaster, 31 Lichtflecken, 32 Fass und Kisten, 36 Leute und Katze, 84 Vordergrund, 86 Laub und Staub, 88 Lichtkegel.

Ansichten der Probe-Szene (a:): gk, leer, totale, links, rechts, flucht, tief, unten, unten_leer.

**Maße und Anker:**

Masse: breite 3000 (x -960 … 2040), hoehe 3000, y0 -400 (y -400 … 2600), boden 400, ton [0xe87a4c, 0.2].
Figuren: Fuesse auf y 390–425, Ebene 50–71. Massstab 0,55 fuer Ace-Kind (etwa 620 px hoch), 0,45 fuer die Maenner (etwa 750 px); in 'unten' 0,56.
Kamera "GK alle": x 540, y 900, Zoom 1. Totale: x 540, y 1050, Zoom 0,62 mit vordergrund: false.

Anker 'gasse':
- mitte [540,400], ace [380,390], fremde_1 [640,400], fremde_2 [795,425], fremde_3 [945,395]
- fass [120,400] (200 breit, Oberkante y 640), zeichen [120,522], kneipe_tuer [-260,400], kneipe_ecke [210,400], schild [302,1190]
- laterne [928,1338] (Haken), laterne_licht [928,1250], waesche [610,1490], katze [1330,868]
- kisten [1500,400], kisten_oben [1505,676], staub [1350,520], haus_ecke [1010,400], haus_tuer [1740,400]
- gasse_hinten [620,610], treppe_oben [620,900], berg [660,1712], sonne [350,1640]

Anker 'unten':
- mitte [540,400], fremde_1 [350,400], fremde_2 [600,420], fremde_3 [830,400]
- fass [120,400], zeichen [120,522], kneipe_ecke [210,400], haus_ecke [1010,400], kisten [1500,400]
- schild [472,1394], laterne [751,1507], laterne_licht [751,1402], waesche [610,1660], himmel [610,1760], berg [660,1512], sonne [476,1556]

Die Werte fuer schild, laterne und laterne_licht in 'unten' sind von Hand nachgerechnet, nicht aus dem laufenden Ort ausgelesen.

**Bilder:**

- anime_tusche_plus/code/ausgabe/aceleben01/n1_stadt/gk_0.png
- anime_tusche_plus/code/ausgabe/aceleben01/n1_stadt/leer_30.png
- anime_tusche_plus/code/ausgabe/aceleben01/n1_stadt/totale_0.png
- anime_tusche_plus/code/ausgabe/aceleben01/n1_stadt/links_30.png
- anime_tusche_plus/code/ausgabe/aceleben01/n1_stadt/rechts_30.png
- anime_tusche_plus/code/ausgabe/aceleben01/n1_stadt/unten_30.png
- anime_tusche_plus/code/ausgabe/aceleben01/n1_stadt/unten_leer_30.png

**Abweichungen vom Plan:**

- Hausecken enger als im Steckbrief: Kneipen-Ecke bei x 210, Giebelhaus-Ecke bei x 1010. So sind bei Zoom 1 beide Fronten, Schild, Laterne und Fass im Bild.
- Laterne am Haken [928,1338] statt [1150,1260]. Katze auf dem Sims [1330,868] statt [1330,910].
- Fass bei x 120 statt 100, Zeichen-Mitte [120,522]. Ace-Anker [380,390] statt [360,390].
- Anker der Maenner enger, damit alle drei bei Zoom 1 im Bild sind: fremde_1 [640,400], fremde_2 [795,425], fremde_3 [945,395] statt 660/840/1020.
- gasse_hinten liegt bei [620,610] (Fuss der Treppe), neu dazu treppe_oben [620,900]. Berg-Kuppe [660,1712] statt [540,1700].
- Zusaetzliche Optionen, die nicht im Steckbrief stehen: kistenStoss (Kistenstapel wackelt) und vordergrund: false (fuer die Totale).
- Vordergrund-Schicht 84 hat ausser der Kistenecke unten rechts noch zwei Faesser weiter links und rechts (bei Kamera 540 nicht im Bild, nur in den Seitenansichten).
- 'unten' ist kein eigener Bau, sondern dieselbe Gasse durch eine Verzerrung (Fronten 2-fach, nach innen gekippt, Hintergrund 200 tiefer). Katze, Leute und Vordergrund fehlen dort; katzeFlieht wirkt in 'unten' nicht.
- Rauch kommt aus drei Schornsteinen plus Muellberg statt aus zwei.
- Lichtkegel der Laterne hat hoechstens etwa 15 % Deckung (erlaubt waren 25 %).

**Offen:**

- Der dritte Mann steht in 'GK alle' knapp am rechten Bildrand (Hand bei x etwa 1075). Wer mehr Luft will, nimmt die Kamera etwas nach rechts (x 560–580) oder Zoom 0,95.
- In 'unten' sind die Figuren selbst nicht perspektivisch verzerrt, nur der Ort. Das Kneipenschild haengt dort nah ueber den Koepfen (Unterkante etwa y 1310, Kopf des groessten Mannes bei 0,56 etwa y 1310); bei groesserem Massstab die Maenner weiter rechts stellen.
- Die springende Katze ist eine einfache gestreckte Form. Fuer die 0,6 s in Satz 5 reicht das, fuer eine Nahaufnahme nicht.
- kistenStoss ist nur ein Wackeln und Huepfen der oberen Kiste. Den Aufprall der Maenner, Staubwolke, Krug und Rohr muss die Szene selbst bauen.
- Der Rauch vom mittleren Schornstein zieht in 'GK alle' vor der Sonne und dem linken Turmwimpel vorbei. Ich habe es als Rauch gelesen; wenn es stoert, den Kamin in haus(m22, …, kamin: 335) verschieben.
- Die Untertitel-Lage habe ich nicht gegen den Vordergrund geprueft: Kiste und Faesser belegen bei Kamera y 900 die untersten rund 290 px.

## n2_geburt

Der Ort N2 „Insel der Geburt“ ist gebaut, mit beiden Teilen ('zimmer' und 'aussen'). Jede Ansicht ist als Einzelbild gerendert und in voller Größe angesehen. Die Browser-Meldungen zeigen keine Fehler und keine Gelenk-Warnungen.

Zimmer: breites offenes Fenster als Lichtquelle (Morgenhimmel, Sonne, Meer mit Glitzern, ferne Insel, Blütenzweige in den Fensterecken). Darunter steht das Bett von der Seite, Kopf links. Links an der Wand sind die 20 Striche (vier Bündel in einer Zeile), dazu Wandbrett mit Krug, Truhe und Kräuterbündel. Rechts sind der zur Seite gebundene Vorhang, die Tür und ein Waschtisch. Vorn stehen ein Hocker mit Schüssel und oben ein Stoffband mit Bögen. Ein weicher Lichtkeil fällt vom Fenster auf die Dielen.

Außen: Hütte mit Schilfdach, Kamin mit Rauch, Tür, Fenster und Bank. Links steht der große Blütenstrauch mit einem Kranz aus Blüten; hinter Kopf und Schultern der Figur am Anker `strauch` bleibt das Laub ruhig. Dahinter liegen Strandbogen mit Brandung, Meer, ferne Inseln und die Sonne.

Geprüft mit Figuren: Ace ohne Hut (als Ersatz für Rouge) steht am Fenster und liegt im Bett, Garp steht am Fußende und an der Tür, Ace als Kind steht vor den Strichen, am Strand und vor der Hütte. Die Füße stehen auf `ort.boden`. Die gewölbte Decke verdeckt Hüfte und Beine der liegenden Figur ganz; Kopf, Schultern und ein Arm bleiben sichtbar.

Bewegung im Vergleich Bild 30 und Bild 60 gesehen:
- Zimmer: Vorhang weht, Blütenzweige nicken, Wolken ziehen, Glitzern und Wellen ändern sich, Blütenblätter treiben.
- Außen: Wolken, Möwe, Blütenblätter, Glitzern, Brandung, Laub und Rauch.

Die Bildmitte bleibt ruhig. Alles hängt nur von t ab (kein Math.random, kein Date.now). Kein vorhandenes Bild und keine vorhandene Datei wurde geändert, kein git. Aus dem Gedächtnis wurde nichts verwendet.

Vier Blätter für Ali liegen in `anime-aceleben01/blaetter/`: Zimmer leer, Zimmer mit Bett und zwei Figuren, Außen leer, Außen mit zwei Figuren.

**Dateien:**

- anime_tusche_plus/code/film/aceleben01/orte/geburtsinsel.js
- anime_tusche_plus/code/film/aceleben01/szenen/_ort_geburtsinsel.js
- anime-aceleben01/blaetter/n2_geburt_zimmer.png
- anime-aceleben01/blaetter/n2_geburt_zimmer_bett.png
- anime-aceleben01/blaetter/n2_geburt_aussen.png
- anime-aceleben01/blaetter/n2_geburt_aussen_figuren.png

**Aufruf:**

```js
// In einer Szenen-Datei (szenen/…):
import { baue as baueGeburt } from '../orte/geburtsinsel.js';
import { legeOrt, figur, kamera } from './hilf_plus.js';
import { ruhe, liegen, fertig } from '../motor/bewegung_plus.js';

// Zimmer (A03):
const ort = legeOrt(b, baueGeburt, { teil: 'zimmer', striche: 20 });                 // Bett leer, Decke flach
const ort = legeOrt(b, baueGeburt, { teil: 'zimmer', striche: 20, belegt: true });   // Decke gewölbt (Figur liegt im Bett)
const ort = legeOrt(b, baueGeburt, { teil: 'zimmer', striche: 20, belegt: tLiegt }); // ab Zeit tLiegt gewölbt (Zeit, die an ort.zeichne geht)
// Außen (rundes Erinnerungsbild H02):
const ort = legeOrt(b, baueGeburt, { teil: 'aussen' });

// in zeichne(t):  ort.zeichne(t - t0);   // t0 = Start der Szene, so wie im Test (satz(1).start)
// Anker:          const [x, y] = ort.anker.fenster_steh;   ort.boden === 400

// Stehende Figur am Fenster (geprüft mit Ace ohne Hut, Maßstab 0.45):
//   figur(b, erstelle…, { x: 990, y: 400, massstab: 0.45, ebene: 60, name: 'rouge' })
// Liegende Figur im Bett (geprüft mit Ace ohne Hut):
//   const f = figur(b, erstelle…, { x: 740, y: 610, massstab: 0.45, ebene: 60, name: 'rouge', schatten: false });
//   in zeichne: ruhe(f, t, { seed: 3, x: 740, y: 610 }); liegen(f, 1, { richtung: -1 }); … fertig(f);   // Kopf links
//   Ort dazu mit belegt: true. Die Decke (Ebene 72) verdeckt alles unter ort.deckeY(x).
// Garp am Fußende: figur(b, erstelleGarp, { x: 1120, y: 400, massstab: 0.62 * 0.45, ebene: 74 })   // Ebene ab 73
// Garp an der Tür: x 1420, y 400, Ebene 74.

// Kameras, die ich gerendert habe: kamera(b, t, [{ t: -1, x, y, zoom }])
//   Zimmer ganz: 540, 960, 1 · Fenster + Tür mit zwei Figuren: 1190, 900, 1 · Bett mit Garp: 620, 860, 0.86
//   Bett nah: 380, 700, 1.5 · Striche nah: -420, 1050, 1.8 · Tür: 1640, 960, 1 · weit: 540, 1050, 0.62
//   Außen: 540, 960, 1 · Strauch mit zwei Figuren: 420, 900, 1 · Strauch nah (H02): 280, 960, 1.45 · Hütte: 1260, 960, 1 · weit: 700, 1230, 0.62

// Bausteine aus derselben Datei (für andere Orte oder Szenen):
import { strichliste, bluete } from '../orte/geburtsinsel.js';
//   strichliste(m, x, y, n, { jeZeile: 4 })  // m = Maler aus bau_ort.js, (x, y) = Mitte des Felds, gibt { breite, hoehe } zurück
//   bluete(m, x, y, r, w)                    // rote Blüte, r = Radius, w = Drehung

// Probebild:
//   cd /home/user/warum-du-so-denkst-videos/anime_tusche_plus/code && export RENDER_NO_SANDBOX=1
//   node render/render.mjs film/aceleben01 --bild 30 --param "o=test:ort_geburtsinsel;ohneut:1;a:zimmer_bett" --aus ausgabe/aceleben01/n2_geburt/x.png
//   Ansichten (a:): zimmer, zimmer_fig, zimmer_fenster, zimmer_bett, zimmer_bett_nah, zimmer_weit, zimmer_striche, zimmer_links, zimmer_tuer,
//   zimmer_wechsel, zimmer_vase, zimmer_boden, aussen, aussen_fig, aussen_nah, aussen_weit, aussen_huette, aussen_strand, aussen_rechts
```

**Optionen:**

Optionen von `baue(b, opt)`:
- `teil`: 'zimmer' (Standard) oder 'aussen'.
- `zeit`: 'morgen'. Einzige Tageszeit, wird nicht ausgewertet.
- `striche`: Zahl, Standard 20. Nur im Zimmer. Gerendert mit 20 und 13.
- `belegt` (nur im Zimmer):
  - false (Standard): Bett leer, Decke flach.
  - true: Decke gewölbt.
  - Zahl t0: ab dieser Zeit gewölbt. Gerendert mit 1.5: Bild 30 flach, Bild 60 gewölbt.
  - [t0, t1]: nur in dieser Zeit gewölbt.
  - Die Zeit ist die, die die Szene an `ort.zeichne(t)` gibt. Der Wechsel ist hart, also im Schnitt umschalten.
- `vase`: false (Standard) oder true. Tonvase mit Blütenzweig auf der Fensterbank bei x 610.

Rückgabe: `ort.schichten`, `ort.boden`, `ort.breite`, `ort.hoehe`, `ort.bereich`, `ort.anker`, `ort.zeichne(t)`, `ort.teil`, `ort.ton`. Im Zimmer dazu `ort.liegeY` und `ort.deckeY(x, belegt)`.

Exporte der Datei: `baue`, `strichliste(m, x, y, n, o)`, `bluete(m, x, y, r, w, o)`.
- `strichliste`: `o.jeZeile` (Standard 10, im Zimmer 4), `o.abstand` 20, `o.rille`, `o.kante` (null = ohne helle Kante), `o.w` 7, `o.seed`.

Ebenen 'zimmer' (Parallaxe in Klammern, sonst 1):
- 0 Himmel und Sonne (0,82)
- 3 Wolken (0,84)
- 6 Meer, Glitzern, ferne Insel (0,86)
- 10 Blütenzweige (0,92)
- 12 Blütenblätter (0,95)
- 20 Wand, Fensterrahmen, Dielen, Tür, Dachraum
- 22 Striche, Wandbrett, Kräuter, Truhe, Waschtisch
- 26 Vorhänge, Stange (und die Vase)
- 44 Bett hinten
- 72 Decke, vordere Bettkante
- 84 Hocker, Stoffband oben (1,12)
- 86 Staub, Blütenblätter (1,1)
- 88 Lichtkeil

Ebenen 'aussen':
- 0 Himmel und Sonne (0,08)
- 3 Wolken (0,14)
- 4 Möwen (0,2)
- 6 Meer, ferne Inseln (0,22)
- 14 Strandbogen, Brandung, Hang mit Bäumen (0,55)
- 24 nahes Wasser, Sand, Wiese, Pfad
- 26 Hütte
- 27 Rauch
- 30 Bank, Eimer, Steine, Gras
- 32 Blütensträucher
- 84 Blütenzweig oben links, Gras unten (1,12)
- 86 Blütenblätter (1,1)

Ansichten der Testszene (`a:`): zimmer, zimmer_fig, zimmer_fenster, zimmer_bett, zimmer_bett_nah, zimmer_weit, zimmer_striche, zimmer_links, zimmer_tuer, zimmer_wechsel, zimmer_vase, zimmer_boden, aussen, aussen_fig, aussen_nah, aussen_weit, aussen_huette, aussen_strand, aussen_rechts.

**Maße und Anker:**

Beide Teile: breite 3200 (x −1060 … 2140), hoehe 2600 (y −300 … 2300), boden = 400, ton [0xffd9a0, 0.18]. Gemalt ist mehr (x −1560 … 2640, y bis −960 und 3200); bei Zoom 0,62 gab es keinen Rand.

Figuren im Film-Maßstab, so gerendert:
- Ace: 0,45 (rund 706 px ohne Hut)
- Ace als Kind: 0,55 (rund 620 px)
- Garp: 0,62 × 0,45 = 0,279 (rund 680 px)
- Empfohlen für Rouge: rund 630–700 px Höhe im Bild.
Füße auf y 400 (Kind am Strand und vor der Hütte auch 370–380).

TEIL 'zimmer'
- Fenster-Öffnung: x 60 … 1120, y 630 … 1520.
- Bett: x −40 … 860, Kopf links, Liegefläche y 610.
- Tür: x 1500 … 1820, bis y 1430.
- Strich-Feld: Mitte [−420, 1050], 420 breit, 60 hoch.

Anker 'zimmer':
- mitte [540, 400]
- fenster [590, 1075]
- fenster_steh [990, 400]
- fenster_rahmen [1120, 900]
- bett [410, 400]
- bett_liege [410, 610]
- bett_kopf [80, 700] (Kopfmitte)
- bett_fuss [740, 610] (Fußpunkt für `liegen`)
- bett_hand [450, 814] (oben auf der Decke)
- decke_rand [330, 610] (hier beginnt die gewölbte Decke)
- striche [−420, 1050]
- garp_bett [1120, 400] (Ebene ab 73)
- garp [1420, 400]
- tuer [1660, 400]
- bluete_boden [20, 385]
- horizont [590, 860]
- sonne [640, 1000]
- vase [610, 630] (nur mit `vase: true` belegt)
- hocker [190, 215] (Vordergrund, kein Sitzplatz)

Decke:
- `ort.liegeY` = 610.
- `ort.deckeY(x, belegt = true)` gibt die Oberkante.
- Gewölbt: x 330 … 868, höchste Stelle y 810 bei x 450, über den Füßen rund 800.
- Flach: x 228 … 868, rund y 640.
- Die liegende Ersatzfigur (Fußpunkt 740/610, `richtung: -1`) reicht von rund y 590 bis 810, der Kopf liegt bei x rund 62.

Ebenen 'zimmer':
- Figur im Bett: 50–71.
- Decke und vordere Bettkante: 72.
- Wer vor dem Bett steht: ab 73.
- Vordergrund: 84–88.

TEIL 'aussen'
- Horizont y 1000.
- Hütte: x 880 … 1640, Wand bis y 1160, First y 1620, Tür x 1100 … 1400.
- Großer Strauch: Fuß (250, 446), Krone bis rund y 1450.

Anker 'aussen':
- mitte [540, 400]
- huette [1250, 400]
- strauch [250, 400]
- bluete_nah [470, 900]
- gestirn [560, 1300] (liegt auf der Himmel-Ebene mit Parallaxe 0,08)
- strand [−400, 370]
- horizont [540, 1000]
- bank [1535, 492]
- kamin [1447, 1800]
- fenster [992, 890]

**Bilder:**

- anime-aceleben01/blaetter/n2_geburt_zimmer.png
- anime-aceleben01/blaetter/n2_geburt_zimmer_bett.png
- anime-aceleben01/blaetter/n2_geburt_aussen.png
- anime-aceleben01/blaetter/n2_geburt_aussen_figuren.png
- anime_tusche_plus/code/ausgabe/aceleben01/n2_geburt/f_zimmer.png
- anime_tusche_plus/code/ausgabe/aceleben01/n2_geburt/f_zimmer_b60.png
- anime_tusche_plus/code/ausgabe/aceleben01/n2_geburt/f_zimmer_fig.png
- anime_tusche_plus/code/ausgabe/aceleben01/n2_geburt/f_zimmer_bett.png
- anime_tusche_plus/code/ausgabe/aceleben01/n2_geburt/f_zimmer_striche.png
- anime_tusche_plus/code/ausgabe/aceleben01/n2_geburt/f_zimmer_links.png
- anime_tusche_plus/code/ausgabe/aceleben01/n2_geburt/p_zimmer_fenster.png
- anime_tusche_plus/code/ausgabe/aceleben01/n2_geburt/p_zimmer_tuer.png
- anime_tusche_plus/code/ausgabe/aceleben01/n2_geburt/p_wechsel_b30.png
- anime_tusche_plus/code/ausgabe/aceleben01/n2_geburt/p_wechsel_b60.png
- anime_tusche_plus/code/ausgabe/aceleben01/n2_geburt/p_zimmer_vase.png
- anime_tusche_plus/code/ausgabe/aceleben01/n2_geburt/zimmer_weit_e4.png
- anime_tusche_plus/code/ausgabe/aceleben01/n2_geburt/zimmer_bett_nah_e3.png
- anime_tusche_plus/code/ausgabe/aceleben01/n2_geburt/zimmer_boden_e3.png
- anime_tusche_plus/code/ausgabe/aceleben01/n2_geburt/f_aussen.png
- anime_tusche_plus/code/ausgabe/aceleben01/n2_geburt/f_aussen_b60.png
- anime_tusche_plus/code/ausgabe/aceleben01/n2_geburt/f_aussen_fig.png
- anime_tusche_plus/code/ausgabe/aceleben01/n2_geburt/f_aussen_nah.png
- anime_tusche_plus/code/ausgabe/aceleben01/n2_geburt/p_aussen_weit.png
- anime_tusche_plus/code/ausgabe/aceleben01/n2_geburt/p_aussen_huette.png
- anime_tusche_plus/code/ausgabe/aceleben01/n2_geburt/p_aussen_rechts.png
- anime_tusche_plus/code/ausgabe/aceleben01/n2_geburt/aussen_strand_e5.png

**Abweichungen vom Plan:**

- Fenster-Unterkante bei y 630 statt 640. Der Anker `fenster` ist damit [590, 1075] statt [590, 1080].
- Liegefläche bei y 610 statt 560. Die Bett-Anker sind am Bild gemessen und weichen vom Steckbrief ab: `bett_kopf` [80, 700] statt [80, 600], `bett_fuss` [740, 610] statt [740, 570], `bett_hand` [450, 814] statt [420, 640].
- Die Hand liegt OBEN auf der Wölbung der Decke, nicht seitlich davor. Grund: Die Decke liegt auf Ebene 72 vor der Figur und verdeckt alles unter `ort.deckeY(x)`.
- Horizont im Zimmer bei y 860 statt 1000 (Anker `horizont` [590, 860]). So stehen Kopf und Schultern einer stehenden Figur vor dem Himmel.
- Die Ebenen für den Blick aus dem Fenster haben im Zimmer Parallaxe 0,82 bis 0,95 statt 0,08 bis 0,3 (wie in mutter_zimmer.js). So springt der Horizont bei Kamerafahrten nicht im Fenster.
- Neue Option `belegt` (false, true, Zahl t0 oder [t0, t1]): Die Decke ist flach oder über einem Körper gewölbt. Der Steckbrief kennt nur eine Decke.
- Der Blütenzweig auf der Fensterbank (Steckbrief, Ebene 26) ist im Standard aus. Er steht mitten vor der Sonne und über der Decke und kann mit der fallenden Blüte verwechselt werden. Mit `vase: true` ist er da.
- Lichtkeil höchstens rund 15 % Deckung (der Steckbrief erlaubt bis 25 %).
- Zusätzliche Anker im Zimmer: `mitte`, `fenster_rahmen` [1120, 900], `bett_liege` [410, 610], `decke_rand` [330, 610], `sonne` [640, 1000], `vase` [610, 630], `hocker` [190, 215]. Dazu `ort.liegeY`, `ort.deckeY(x, belegt)`, `ort.teil`, `ort.ton`.
- Außen: Wiese, Pfad, Sand und nahes Wasser liegen auf Ebene 24 statt 30, damit die Hütte (26) darauf steht. Ebene 30 trägt Bank, Eimer, Steine und Gras vor der Hütte. Zusätzlich gibt es Ebene 4 (Möwen) und 27 (Rauch).
- Außen: `bluete_nah` liegt bei [470, 900] statt [330, 900]. Die große Blüte sitzt rechts neben der Figur, weil die Blüten als Kranz um den ruhigen Platz hinter dem Kopf stehen. Zusätzliche Anker: `mitte`, `horizont`, `bank`, `kamin`, `fenster`.
- Strichliste (D5) und Blüte stehen als Exporte in `orte/geburtsinsel.js` (`strichliste`, `bluete`), nicht in `orte/ace_teile.js` oder `flach2d/dinge_ace_plus.js`. Diese Dateien gab es nicht und ich durfte sie nicht anlegen.
- Das Strich-Feld ist bei 20 Strichen 420 × 60 groß (eine Zeile), nicht 420 × 160.
- Die Option `zeit` wird nicht ausgewertet. Es gibt nur den Morgen.

**Offen:**

- Die Figur Rouge (`flach2d/figur_rouge_plus.js`) gab es noch nicht. Bett, Decke und Anker sind nur mit Ace ohne Hut als Ersatz geprüft. Ob Rouges Pose `bett` zu `bett_kopf`, `bett_fuss` und `bett_hand` passt, muss am Bild mit der echten Figur geprüft werden.
- Ist Rouges Körper im Liegen höher als rund y 800, schaut er über die Decke. Dann die Kontur `DECKE_BELEGT` in geburtsinsel.js anheben.
- Rouges dunkle Gegenlicht-Farben sind vor diesem Fenster nicht geprüft.
- `belegt: [t0, t1]` (Feld-Form) ist nicht gerendert. Geprüft sind false, true und eine Zahl.
- `strichliste` und `bluete` sind nur innerhalb der Datei benutzt. Den Import aus einer anderen Datei habe ich nicht ausprobiert.
- Ob es für das runde Erinnerungsbild (H02) eine Funktion gibt und ob sie einen zweiten Ort im Kreis zeichnen kann, habe ich nicht geprüft. Der Teil 'aussen' ist nur als normales Vollbild gerendert.
- Die Ansichten zimmer_weit, zimmer_bett_nah und zimmer_boden sind nach den letzten kleinen Änderungen nicht neu gerendert. Der Stand davor ist angesehen.
- Die Vorschau-Bilder der Zwischenstände (`*_e1` bis `*_e5`) liegen noch in `code/ausgabe/aceleben01/n2_geburt/`. Sie zeigen ältere Stände; gültig sind die Dateien `f_*` und `p_*`.
- Im Zimmer schaut je nach Zeit eine kleine Wolkenecke rechts hinter dem gebundenen Vorhang hervor (gesehen in f_zimmer_fig.png). Das ist kein Fehler, kann aber wie ein Fleck wirken.
- Ali hat noch nicht entschieden, ob Rouge in Satz 11 im Bett liegt (offener Punkt im Bauplan, gelesen in orte_neu.md und figuren_neu.md). Bei Nein: `belegt` weglassen; das Bett bleibt als Möbel stehen.
- Die Testszene nutzt Satz 1 als Zeitfenster (`von: 1, bis: 3`). Ändern andere Helfer daten/zeiten.json stark, kann sich der Bildinhalt bei gleichem `--bild` leicht verschieben.

## n3_muellberg

Der Ort N3 Muellberg aussen ist gebaut und geprueft. Eine Datei orte/muellberg_brand.js mit export function baue(b, opt) liefert ort.boden (400), ort.anker und ort.zeichne(t). Dazu die Probeszene szenen/_ort_muellberg_brand.js mit 17 Ansichten (Aufruf o=test:ort_muellberg_brand;a:<ansicht>;ohneut:1; ohne a: kommt brand_ht).

Was man sieht: ein freier Lehmplatz vor dem Muellberg. Links der Schuppen aus B05 von aussen mit dem Bruchloch, rechts ein umgestuerzter Karren, hinten Muellhaufen in drei Tiefen mit Huetten, Reifen und Fahnen, dahinter die Stadtmauer mit Zinnen, Tuermen und kleinen Daechern. Mit feuer 1 und Nacht: dunkle violett-braune Mauer vor orangem Himmel, Flammen in vier Tiefen (hinten klein, vorn gross), Rauchsaeule, Funken, Asche, Glut, fliehende Schatten, der Schuppen als brennendes Gerippe. Mit feuer 0 und Abend: warme Sonne hinter dem Turm, heiler Schuppen mit Lampenschein im Loch, Kraehen auf dem Dach, Papier, Pfuetze.

Geprueft habe ich selbst: 8 Bilder in voller Qualitaet (brand_ht, brand_weit, brand_piraten, brand_dadan, abend_b05, abend_c02, abend_weit, abend_loch) und 9 weitere Ansichten im Entwurf, alle angesehen. In jeder Ansicht mit Figuren stehen Ace-Kind (0,55) und weitere Figuren (Hafenpirat 0,45, Dadan 0,45, Ruffy, Sabo 0,55) richtig auf dem Boden. Bewegung: zwei Bilder im Abstand von 1 s verglichen, mit Feuer aendern sich 11 % der Pixel, ohne Feuer 7,7 %, jeweils deutlich mehr als drei bewegte Dinge. Ueberstrahlung gemessen: in den Brandbildern sind unter 0,02 % der Pixel fast weiss (bei brand_dadan 2 %, das ist Dadans Hemd). Flammenkern ist 0xffd76a, kein Weiss. Im Browser-Log kamen keine Fehler oder Warnungen, nur die bekannten Proxy-Meldungen von Chrome. Kein Math.random, kein Date.now; alles haengt an t.

Regeln eingehalten: nur die zwei neuen Dateien geschrieben, keine vorhandene Datei geaendert, kein git, kein npm install, kein Bild eingebettet, keine Logos, kein verletztes Kind. Vier Bilder fuer Ali liegen in anime-aceleben01/blaetter/ (n3_muellberg_brand, _brand_weit, _abend, _abend_weit).

Wichtig fuer Szenen-Helfer: Die Lage von Schuppen und Bruchloch weicht vom Steckbrief ab (bruchloch [-130,760]). Immer die Anker aus ort.anker nehmen, nicht die Zahlen aus dem Steckbrief. Aus dem Speicher habe ich nichts gebraucht ausser den schon im Auftrag genannten Regeln.

**Dateien:**

- anime_tusche_plus/code/film/aceleben01/orte/muellberg_brand.js
- anime_tusche_plus/code/film/aceleben01/szenen/_ort_muellberg_brand.js

**Aufruf:**

```js
// In einer Szene (szenen/*.js):
import { baue as baueBrand } from '../orte/muellberg_brand.js';
import { legeOrt, figur, kamera } from './hilf_plus.js';

// C03 (Brand, Nacht):
const ort = legeOrt(b, baueBrand, { feuer: 1, zeit: 'nacht' });
// B05 "draussen" und C02 (ohne Feuer, Abend):
const ort = legeOrt(b, baueBrand, { feuer: 0, zeit: 'abend' });

// Figur auf einen Anker stellen:
const [x, y] = ort.anker.ace;                       // [540, 400]
const ace = figur(b, erstelleAceKind, { x, y, massstab: 0.55, ebene: 62, name: 'ace' });

// In zeichne(t), Reihenfolge wie in der Probeszene: erst Ort, dann Posen, dann Kamera, dann fertig(fig)
ort.zeichne(t - t0);
kamera(b, t, [{ t: -1, x: 640, y: 860, zoom: 1.0 }]);                       // Halbtotale Platz
kamera(b, t, [{ t: -1, x: ort.totale.x, y: ort.totale.y, zoom: ort.totale.zoom }]);   // Totale = { x: 380, y: 1100, zoom: 0.62 }

// Erprobte Kameras (alle gerendert und angesehen):
//   Platz mit Ace + Pirat:        { x: 640,  y: 860, zoom: 1.0 }
//   Piraten-Gruppe vor Karren:    { x: 1040, y: 880, zoom: 0.95 }
//   Dadan/Ace vor brennendem Schuppen: { x: -200, y: 880, zoom: 0.95 }
//   B05 drei Kinder vor dem Schuppen:  { x: 250,  y: 860, zoom: 1.0 }
//   C02 Ace und Sabo:             { x: 500,  y: 860, zoom: 1.0 }
//   Schuppenfront mit Bruchloch:  { x: -420, y: 900, zoom: 1.0 }
//   Karren und rechter Haufen:    { x: 1400..1500, y: 900..960, zoom: 1.0 }
//   Nah auf Ace:                  { x: 540,  y: 880, zoom: 1.6 }

// Probebild rendern (im Ordner anime_tusche_plus/code, vorher export RENDER_NO_SANDBOX=1):
node render/render.mjs film/aceleben01 --bild 60 --param "o=test:ort_muellberg_brand;a:brand_ht;ohneut:1" --aus ausgabe/aceleben01/n3_muellberg/brand_ht.png
// a:<ansicht> = brand_ht (Standard ohne a:), brand_weit, brand_leer, brand_piraten, brand_dadan, brand_rechts, brand_nah, brand_ohne_leute,
//               abend_b05, abend_c02, abend_weit, abend_loch, abend_leer, abend_rechts, feuer04, nacht0, abend_feuer
// ";q:PREVIEW" anhaengen fuer den schnellen Entwurf. Ein Bild dauert hier 3 bis 6 Sekunden.
```

**Optionen:**

baue(b, opt):
- teil: 'hang' (einzige Ansicht. Die Totale ist nur eine Kamera, siehe ort.totale)
- zeit: 'nacht' (Standard) | 'abend'
- feuer: 0 ... 1 (Standard 1)
    1   = alles brennt. Der Schuppen ist ein brennendes Gerippe (links offen, rechts steht die verkohlte Wand noch hoch). Rauchsaeulen, Funken, Asche, Feuerschein, Glut, Pfuetze spiegelt Feuer.
    0,4 = es faengt an: Schuppen steht noch (Flammen am Dach, Lampenschein im Loch), weniger Flammen. Umschaltpunkt ist feuer >= 0,5 (dann Gerippe).
    0   = kein Feuer, keine Glut, kein Feuerschein. Nur duenner Muellrauch, Kraehen, Papier, Fliegen.
- leute: true (Standard) | false = ohne die sechs fliehenden Schatten weit hinten (gibt es nur mit Feuer)

Erprobte Kombinationen (alle gerendert und angesehen):
- { feuer: 1, zeit: 'nacht' }  -> C03
- { feuer: 0, zeit: 'abend' }  -> B05 draussen, C02
- { feuer: 0.4, zeit: 'nacht' }, { feuer: 0, zeit: 'nacht' } (blaue Nacht, Schuppen mit Lampenschein), { feuer: 1, zeit: 'abend' }

Rueckgabe: ort.boden (400), ort.anker, ort.zeichne(t), dazu ort.feuer (0...1), ort.nacht (true/false), ort.ton, ort.y0 (-500), ort.totale { x: 380, y: 1100, zoom: 0.62 }.
Der Ort hat keine eigenen Figuren, Gesichter oder Posen. Zustaende ueber die Zeit gibt es nicht (kein "Schuppen stuerzt ein" als Ablauf); der Zustand haengt nur an opt.feuer.

Bewegung mit Feuer (im Vergleich Bild 60 gegen Bild 90 geprueft, 11 % der Pixel aendern sich): Flammen in vier Tiefen, Rauchsaeule, Funken steigen, Asche faellt, fliehende Schatten laufen nach links, Kraehen fliehen, Fahnen/Lumpen wehen, Pfuetze flackert, Glut glimmt, Feuerschein pulsiert. Am Schuppen stuerzt alle 15,6 s ein brennendes Brett mit Funkenstoss ab (Ort-Zeit 0 bis 1,05 s; in Bild 18 und 36 gesehen).
Bewegung ohne Feuer (Bild 60 gegen 90, 7,7 %): Muellrauch aus dem Ofenrohr, Wolke zieht, Kraehen fliegen und hocken auf dem Dach, Papierfetzen wehen, Fahnen wehen, Fliegen, Pfuetze.

**Maße und Anker:**

Buehne 1080x1920, y nach oben. Ort: breite 3000 (x -960 ... 2040), hoehe 3200 (y -500 ... 2700), y0 -500.
Bodenhoehe: ort.boden = 400. Figuren stehen auf y 400 +- 60, Ebene 50-71. Hintere Bodenkante (Fuss der Muellhaufen) y 520.
Massstab: Kind 0,55 (Ace-Kind, Ruffy, Sabo erprobt), Erwachsene 0,45 (Hafenpirat, Dadan erprobt). Das passt zu Schuppen (Traufe y 1210) und Bruchloch (Oberkante y 1000).
Totale: ort.totale = { x: 380, y: 1100, zoom: 0.62 } (zeigt Schuppen links, Platz, Mauer mit zwei Tuermen, Rauchsaeule).

Anker (x, y):
- mitte [540,400], ace [540,400], ring [540,770] (Aces Brust bei Massstab 0,55; Mitte der Druckringe)
- pirat_1 [860,410], pirat_2 [1040,385], pirat_3 [1220,420], pirat_4 [150,440]
- vor_schuppen [240,400] (Ace in B05/C02), ruffy [520,400], sabo [-20,430] (vor dem Bruchloch), sabo_weg [760,400] (Sabo in C02)
- bruchloch [-130,760] (Mitte des Lochs in der Schuppenwand; Loch etwa x -248 ... -12, bis y 1000)
- dadan_ein [-350,400], flucht [-850,400] (Weg nach links ist frei von Flammen)
- feuer_gross [1500,750] (groesste Flamme hinter dem Karren), karren [1470,400]
- mauer [540,1500] (Oberkante der Stadtmauer), haufen_l [-900,400], haufen_r [1650,400]
- pfuetze [930,235], schuppen_dach [-360,1350]
Schuppen: x -800 ... 80, Wandfuss y 500, Traufe y 1210, Dach bis etwa y 1460.

Ebenen (Parallaxe): 0 Himmel (0,05) - 3 Rauchdecke/Wolken (0,12) - 5 Kraehen (0,2) - 6 Stadtmauer (0,2) - 10 Kamm des Muellbergs (0,35) - 12 Rauchsaeulen (0,4) - 14 mittlere Haufen mit Huetten (0,55) - 15 fliehende Schatten (0,55) - 22 nahe Haufen (0,9) - 26 Boden (1) - 30 Schuppen (1) - 32 Karren, Feuerinseln, Glut (1) - 34 Funken/Asche/Papier hinter den Figuren (1) - [Figuren 50-71] - 84 Vordergrund-Ecken unten (1,12, nur y < 260) - 86 wenige Funken/Flocken vor den Figuren, nur unter y 760 (1,1) - 88 Feuerschein bzw. Nachtschleier (1).
Freier Streifen: x 100 ... 950 hat auf der Spielebene kein Feuer. Flammen liegen dahinter oder ganz vorn unten.

**Bilder:**

- anime-aceleben01/blaetter/n3_muellberg_brand.png
- anime-aceleben01/blaetter/n3_muellberg_brand_weit.png
- anime-aceleben01/blaetter/n3_muellberg_abend.png
- anime-aceleben01/blaetter/n3_muellberg_abend_weit.png
- anime_tusche_plus/code/ausgabe/aceleben01/n3_muellberg/brand_ht.png
- anime_tusche_plus/code/ausgabe/aceleben01/n3_muellberg/brand_weit.png
- anime_tusche_plus/code/ausgabe/aceleben01/n3_muellberg/brand_piraten.png
- anime_tusche_plus/code/ausgabe/aceleben01/n3_muellberg/brand_dadan.png
- anime_tusche_plus/code/ausgabe/aceleben01/n3_muellberg/abend_b05.png
- anime_tusche_plus/code/ausgabe/aceleben01/n3_muellberg/abend_c02.png
- anime_tusche_plus/code/ausgabe/aceleben01/n3_muellberg/abend_weit.png
- anime_tusche_plus/code/ausgabe/aceleben01/n3_muellberg/abend_loch.png
- anime_tusche_plus/code/ausgabe/aceleben01/n3_muellberg/e_brand_rechts.png
- anime_tusche_plus/code/ausgabe/aceleben01/n3_muellberg/e_blatt_stufen.png
- anime_tusche_plus/code/ausgabe/aceleben01/n3_muellberg/e_blatt_rest.png
- anime_tusche_plus/code/ausgabe/aceleben01/n3_muellberg/m_brand_leer_vergleich.png
- anime_tusche_plus/code/ausgabe/aceleben01/n3_muellberg/m_abend_leer_vergleich.png
- anime_tusche_plus/code/ausgabe/aceleben01/n3_muellberg/s_sturz_blatt.png

**Abweichungen vom Plan:**

- Schuppen und Bruchloch liegen weiter rechts als im Steckbrief: Schuppen x -800 ... 80, bruchloch [-130,760] statt [-420,760]. Grund: bei [-420] war das Loch in normalen Einstellungen nicht im Bild.
- haufen_l liegt bei [-900,400] statt [-450,400], weil dort jetzt der Schuppen steht.
- ton ist nicht fest [0xe8541e, 0.22], sondern wird gerechnet: Nacht mische(0x1c2a5c, 0xe8541e, feuer) mit Staerke 0,20 bis 0,16; Abend mische(0xe87a4c, 0xe8541e, 0.5*feuer) mit 0,20. Mit festem 0,22 wurde alles flach orange. Der Ton steht in ort.ton.
- Zusaetzliche Anker, die nicht im Steckbrief stehen: ruffy, sabo, karren, pfuetze, schuppen_dach. Zusaetzlich ort.totale als Kameravorschlag.
- Kein Ablauf 'Balken bricht ein': stattdessen stuerzt je Stelle alle 15,6 s ein brennendes Brett ab (Schuppen bei Ort-Zeit 0, mittlere Haufen bei 5,2 s und 10,4 s). Der Schuppen selbst ist je nach opt.feuer heil (< 0,5) oder Gerippe (>= 0,5), er wechselt nicht in der Zeit.
- Die Flammenform kommt aus orte/enies_raum.js (export flamme), mod/sm aus orte/o1_teile.js. Beide Dateien wurden nur importiert, nicht geaendert.
- Vorn (Ebene 86) fliegen nur wenige Funken und Flocken und nur unter y 760, damit kein Funke vor einem Gesicht liegt. Die meisten Funken und die Asche laufen hinter den Figuren (Ebene 34).
- Es gibt nur teil 'hang'. Eine eigene Ansicht fuer die Totale wurde nicht gebaut; sie ist eine Kamera auf denselben Ort.

**Offen:**

- Die abstuerzenden Bretter auf den mittleren Haufen (x 1330 und x -470) habe ich im Bild nicht klar gesehen (Bild 174 geprueft, das Brett liegt dort hinter den Karrenflammen). Nur das Brett am Schuppen ist gesehen.
- In der Totale steht ganz oben eine dunkle Rauchdecke mit gerader Unterkante. Sie wirkt etwas wie eine Platte. Bei Zoom 1 ist sie nicht im Bild.
- Ohne Feuer liegen unten im Vordergrund grosse dunkle Reifen und Muell (y < 260). In der Einstellung abend_loch sind sie schwer. Wenn Untertitel dort stehen, die Kamera etwas tiefer legen oder y um 40 anheben.
- Der Ort toent Figuren nicht. Im Brandbild stehen die Figuren deshalb in ihren normalen Farben vor dem dunklen Grund (gut lesbar, aber ohne Feuerkante). Ein Ruecklicht muesste die Szene selbst setzen.
- feuer zwischen 0 und 1 ist nur bei 0,4 geprueft. Der Sprung heil -> Gerippe bei 0,5 ist hart; fuer einen weichen Uebergang in der Szene zwei Orte ueberblenden oder schneiden.
- Die Probeszene und die Ansichten brand_leer, brand_nah, feuer04, nacht0, abend_feuer, abend_rechts, brand_ohne_leute sind nur in Entwurfsqualitaet (q:PREVIEW) gerendert.
- Die Kombination zeit 'abend' mit feuer 1 ist gerendert, wird aber im Bauplan nicht gebraucht und ist farblich nicht fein abgestimmt.

## rouge

Rouge ist gebaut, gerendert und angesehen. Die Figur steht in figur_rouge_plus.js (478 Zeilen), frei aus Formen gezeichnet, je Material 5 Toene, alles haengt nur am Zustand (kein Zufall, keine Uhr).

Was man sieht: lange gewellte rotblonde Haare bis zur Taille mit zwei Straehnen vorn, grosse rote Hibiskus-Bluete ueber dem linken Ohr, Sommersprossen wie Ace, hellrosa Bluse, langer dunkler Rock als eine ruhige Form, flache Schuhe, runder Bauch. Zwei Farbsaetze: Gegenlicht (dunkel mit warmem Rand, nur die Bluete rot) und weiches Licht.

Geprueft:
- pruef_skelett.mjs meldet OK (beide Farbsaetze, 5 Posen, 3 Gesichter, Zustaende 0 / 0,5 / 1).
- 15 Probebilder: Ganzkoerper in beiden Lichtern, Kopf nah mit beiden Gesichtern, fenster mit und ohne Blick aufs Meer, brust, wiege, Bett mit Hand oben und unten, fallende Bluete, Hand auf dem Bauch nah, Fuesse nah, Groessenvergleich neben Ace.
- 15 Filmbilder im Motor mit dem echten Ort geburtsinsel.js: ruhe neben Ace, 3 Bilder eines Schritts, sitzen auf der Sitzkiste, sitzen mit Tuchbuendel, Fenster, Fenster nah, Bett in 5 Stufen (Hand oben, Hand liegt, Bluete faellt, Bluete am Boden, Lauf mit der Zeit), Bett nah, Erinnerungsbild. Keine Warnung zu Gelenkgrenzen, kein Fehler in den Browser-Meldungen.
- Arme: keine Hand wechselt die Koerperseite, Unterarme kreuzen sich nicht. Die erste Fassung der Pose wiege hatte uebereinander gelegte Haende, die habe ich neu gebaut.
- Liegen: Koerper flach, Kopf auf dem Kissen, Arm liegt am Koerper, Hand offen auf dem Deckenrand. Mit dem Anker bett_hand des Orts war der Arm steif gestreckt, das habe ich verworfen (siehe abweichungen und offen).
- 360 px Breite: Bluete, Wellen-Umriss der Haare und Hand auf dem runden Bauch sind klar zu erkennen, die Sommersprossen nur von nah.
- blatt.py einmal gestartet, es baut ein Blatt.

Fuer Ali liegen 4 Bilder in anime-aceleben01/blaetter/: rouge_ganz, rouge_kopf, rouge_neben_ace, rouge_fenster_bett (Fenster im Gegenlicht und Bett nebeneinander).

Keine vorhandene Datei geaendert, kein git, kein npm. In ausgabe/aceleben01/rouge/ liegen nur die 30 Pruefbilder.

**Dateien:**

- anime_tusche_plus/code/flach2d/figur_rouge_plus.js
- anime_tusche_plus/code/blaetter/rouge_plus/probe.js
- anime_tusche_plus/code/blaetter/rouge_plus/pruef_skelett.mjs
- anime_tusche_plus/code/blaetter/rouge_plus/blatt.py
- anime_tusche_plus/code/blaetter/rouge_plus/ausgabe2x.js
- anime_tusche_plus/code/blaetter/rouge_plus/index.html
- anime_tusche_plus/code/film/aceleben01/szenen/_fig_rouge.js
- anime-aceleben01/blaetter/rouge_ganz.png
- anime-aceleben01/blaetter/rouge_kopf.png
- anime-aceleben01/blaetter/rouge_neben_ace.png
- anime-aceleben01/blaetter/rouge_fenster_bett.png

**Aufruf:**

```js
IMPORT (Szenen-Datei in film/aceleben01/szenen/):
import { erstelleRouge } from '/flach2d/figur_rouge_plus.js';
import { baue as baueGeburt } from '../orte/geburtsinsel.js';
import { ruhe, gehen, sitzen, liegen, gefuehl, fertig } from '../motor/bewegung_plus.js';
import { legeOrt, figur, kamera, sitzKiste } from './hilf_plus.js';

ANLEGEN (einmal in baue):
// A03 am Fenster, Gegenlicht, kein Gesicht, runder Bauch
const rouge = figur(b, erstelleRouge, { x: 990, y: 400, massstab: 0.45, ebene: 60, name: 'rouge', licht: 'gegen', gesicht: 0, bauch: 1 });
// A03 im Bett: Gegenlicht, Gesicht leise sichtbar, kein Bauch, kein Schatten
const rouge = figur(b, erstelleRouge, { x: 740, y: 610, massstab: 0.45, ebene: 60, name: 'rouge', licht: 'gegen', gesicht: 1, bauch: 0, schatten: false });
b.ebene(rouge.vorn, 74);   // PFLICHT im Bett: Arm auf der Decke und fallende Bluete liegen vor der Bettdecke (Ebene 72)
// H02 Erinnerungsbild: weiches Licht mit Farben
const rouge = figur(b, erstelleRouge, { x: 250, y: 400, massstab: 0.45, ebene: 60, name: 'rouge', licht: 'weich', gesicht: 1, bauch: 0 });

JE BILD (in zeichne, Z = rouge.zustand, A = ort.anker):
// Fenster
ruhe(rouge, t, { seed: 4, x: A.fenster_steh[0], y: A.fenster_steh[1] }); rouge.pose('fenster');
Z.rahmen = A.fenster_rahmen; Z.blickMeer = 0…1; Z.streich = Math.sin(s * 1.3); Z.atem = Math.sin(s * 2.1);
fertig(rouge);
// Bett (Kopf links)
ruhe(rouge, t, { seed: 4, x: A.bett_fuss[0], y: A.bett_fuss[1], staerke: 0.3 }); liegen(rouge, 1, { richtung: -1 });
rouge.imBett(handSinkt /* 0…1 */);            // OHNE Anker aufrufen, siehe offen
gefuehl(rouge, 'neutral'); Z.bluete = 0…1; Z.blueteZiel = A.bluete_boden;
fertig(rouge);
// Erinnerungsbild
ruhe(rouge, t, { seed: 4, x: A.strauch[0], y: A.strauch[1] }); rouge.pose('brust'); gefuehl(rouge, 'froh'); fertig(rouge);
// Sitzen / Gehen / mit Tuchbuendel
sitzen(rouge, kiste.sitzY, 1);      gehen(rouge, t, { x0, x1, t0, t1, y: 400 });
sitzen(rouge, kiste.sitzY, 1, { haende: false }); rouge.haltBuendel();

WICHTIG: ruhe()/grund() stellen den Zustand jedes Bild zurueck. Darum bauch, gesicht, bluete, blickMeer, handSinkt, bauchSeite je Bild NACH der Grundhaltung setzen. Beim Einblenden einer Pose (mitGewicht, posenFolge) springen bauchSeite und haltung bei k = 0,5: Z.bauchSeite dann selbst stufenlos setzen (fenster = 0,75).

BEWEGUNGSTEST: cd /home/user/warum-du-so-denkst-videos/anime_tusche_plus/code && export RENDER_NO_SANDBOX=1 && node render/render.mjs film/aceleben01 --bild 30 --param "o=test:fig_rouge;ohneut:1;a:bett;k:0.5" --aus ausgabe/aceleben01/rouge/x.png
Ansichten a: ruhe, gehen, sitzen, wiege, fenster, fenster_nah, bett, bett_nah, brust. k = 0…1 (fehlt k, laeuft es mit der Zeit).

PROBE-BUEHNE: node render/render.mjs blaetter/rouge_plus --bild 0 --param "o=fenster,laecheln,ganz,licht:gegen,blickMeer:1" --aus …
Skelett-Pruefung: node blaetter/rouge_plus/pruef_skelett.mjs   (meldet OK, beide Farbsaetze, alle Posen, Zustaende 0 / 0,5 / 1)

EXTRA: import { hibiskus } from '/flach2d/figur_rouge_plus.js';  hibiskus(T, ([x, y]) => [mx + x, my + y], 60)  zeichnet dieselbe Bluete mit einem TuschePlus-Zeichner.
```

**Optionen:**

OPTIONEN beim Anlegen: x, y, massstab, bauch (0…1, Standard 1), gesicht (0…1, Standard 0), licht ('gegen' | 'weich'; fehlt es: gesicht > 0 → 'weich', sonst 'gegen').

GESICHTER: laecheln (Standard: Augen als Boegen zu, kleiner Mund), ruhe (Augen ruhig zu, Mund still), neutral (= ruhe, damit gefuehl(fig, 'neutral') geht). Keine Pflicht-Gesichter (Ausnahme laut Steckbrief, steht im Dateikopf). Das Gesicht zeichnet sich nur bei zustand.gesicht > 0. fig.mund(0…1) oeffnet den Mund. lider() und blick() gibt es, sie aendern am Bild nichts (Augen sind immer zu).

POSEN: stehen, fenster, bett, brust, wiege.

ZUSTAND (stufenlos): bauch 0…1 · bauchSeite -1…1 (fenster setzt 0,75) · gesicht 0…1 · bluete 0…1 (faellt, bei 1 liegt sie flach) · blueteZiel [x, y] Weltpunkt · blueteFall (Pixel, wenn kein Ziel) · blueteAus 1 = keine Bluete · blickMeer 0…1 (nur fenster) · streich -1…1 (nur fenster, Hand streicht ueber den Bauch) · rahmen [x, y] Weltpunkt fuer die Hand am Fensterrahmen · handSinkt 0…1 (nur Bett) · bettHand [x, y] Weltpunkt der Handflaeche (nur Bett) · buendel 0/1 · wind, windY, atem, dreh, mundAuf wie bei den anderen Figuren.

EIGENE FUNKTIONEN: fig.imBett(handSinkt, handPunkt) · fig.haltBuendel() · fig.lege(kopfPunkt, fussPunkt) (flach hinlegen ohne den Motor) · fig.bluetePunkt() (Ort der Bluete in Figur-Koordinaten) · fig.vorn (zweite Gruppe fuer alles vor der Bettdecke) · fig.licht.

LICHT: 'gegen' = alles dunkel mit warmem Rand, nur die Bluete rot (A03). 'weich' = Farben (H02, Figurenblatt).

**Maße und Anker:**

HOEHE bei Massstab 1: Scheitel 1409 px, mit Haar 1435 px ueber dem Standort (Ziel 1,65 m = 1403 px). Innerer Faktor SK = 0,971 (Nami-Skelett). Kopfbreite mit Haar rund 212 px, Schulterbreite rund 200 px.
FILM-MASSSTAB: im Ort N2 gerendert mit massstab 0,45 (wie Ace dort) → Rouge rund 634 px (mit Haar 646), Ace rund 708 px. Sie reicht Ace bis zu den Augen.
BODEN: Standort (x, y) = Fusssohlen. y = Bodenhoehe des Orts (N2: 400). Im Bett: y = 610 (Liegeflaeche).
ANKER in Figur-Koordinaten (Weltpunkt = Standort + Koordinate × massstab × 0,971; bei 0,45 also × 0,437):
Kopfgelenk [0, 1198] · Kopfmitte rund [0, 1324] · Bluete im Haar [122, 1383] (fig.bluetePunkt()) · Schultern [±103, 1134] · Hand auf dem Bauch (rechte Hand) [-8, 905] · Bauchmitte bei fenster rund [40, 912] · Hand am Fensterrahmen [285, 1090] (oder zustand.rahmen als Weltpunkt) · Handflaeche im Bett [150, 716].
IM ORT N2 gemessen am Bild: Fenster: Standort [990, 400], Hand liegt am Rahmen [1120, 900]. Bett mit ruhe(x 740, y 610) + liegen(richtung -1): Kopfmitte rund [122, 682], Scheitel rund x 55, Hand liegt bei rund [385, 747] auf dem umgeschlagenen Deckenrand, Bluete landet auf bluete_boden [20, 385].
EBENEN: Figur 60. Im Bett fig.vorn auf 74 (Decke des Orts liegt auf 72).

**Bilder:**

- anime-aceleben01/blaetter/rouge_ganz.png
- anime-aceleben01/blaetter/rouge_kopf.png
- anime-aceleben01/blaetter/rouge_neben_ace.png
- anime-aceleben01/blaetter/rouge_fenster_bett.png
- anime_tusche_plus/code/ausgabe/aceleben01/rouge/p01_stehen_weich.png
- anime_tusche_plus/code/ausgabe/aceleben01/rouge/p02_stehen_gegen.png
- anime_tusche_plus/code/ausgabe/aceleben01/rouge/p03_kopf_laecheln.png
- anime_tusche_plus/code/ausgabe/aceleben01/rouge/p04_kopf_ruhe.png
- anime_tusche_plus/code/ausgabe/aceleben01/rouge/p05_fenster_gegen.png
- anime_tusche_plus/code/ausgabe/aceleben01/rouge/p06_fenster_meer.png
- anime_tusche_plus/code/ausgabe/aceleben01/rouge/p07_brust.png
- anime_tusche_plus/code/ausgabe/aceleben01/rouge/p08_wiege.png
- anime_tusche_plus/code/ausgabe/aceleben01/rouge/p09_neben_ace.png
- anime_tusche_plus/code/ausgabe/aceleben01/rouge/p10_bett_hand0.png
- anime_tusche_plus/code/ausgabe/aceleben01/rouge/p11_bett_hand1.png
- anime_tusche_plus/code/ausgabe/aceleben01/rouge/p12_bluete_faellt.png
- anime_tusche_plus/code/ausgabe/aceleben01/rouge/p13_hand_bauch.png
- anime_tusche_plus/code/ausgabe/aceleben01/rouge/p14_fuss.png
- anime_tusche_plus/code/ausgabe/aceleben01/rouge/p15_gesicht_halb.png
- anime_tusche_plus/code/ausgabe/aceleben01/rouge/f01_ruhe_neben_ace.png
- anime_tusche_plus/code/ausgabe/aceleben01/rouge/f02_gehen_a.png
- anime_tusche_plus/code/ausgabe/aceleben01/rouge/f03_gehen_b.png
- anime_tusche_plus/code/ausgabe/aceleben01/rouge/f04_gehen_c.png
- anime_tusche_plus/code/ausgabe/aceleben01/rouge/f05_sitzen.png
- anime_tusche_plus/code/ausgabe/aceleben01/rouge/f06_wiege_sitzt.png
- anime_tusche_plus/code/ausgabe/aceleben01/rouge/f07_fenster.png
- anime_tusche_plus/code/ausgabe/aceleben01/rouge/f08_fenster_nah_meer.png
- anime_tusche_plus/code/ausgabe/aceleben01/rouge/f09_bett_hand_oben.png
- anime_tusche_plus/code/ausgabe/aceleben01/rouge/f10_bett_hand_liegt.png
- anime_tusche_plus/code/ausgabe/aceleben01/rouge/f11_bett_bluete_faellt.png
- anime_tusche_plus/code/ausgabe/aceleben01/rouge/f12_bett_bluete_boden.png
- anime_tusche_plus/code/ausgabe/aceleben01/rouge/f13_bett_nah.png
- anime_tusche_plus/code/ausgabe/aceleben01/rouge/f14_brust.png
- anime_tusche_plus/code/ausgabe/aceleben01/rouge/f15_bett_zeit.png

**Abweichungen vom Plan:**

- Grundlage ist figur_nami_plus.js mit vollem Skelett, nicht figur_muster.js wie im Steckbrief vorgeschlagen. So laufen ruhe, gehen, sitzen, liegen aus bewegung_plus.js ohne Aenderung.
- Neue Option licht ('gegen' | 'weich'). Der Steckbrief nennt zwei Farbsaetze, aber keine Option dafuer. Der Farbsatz steht beim Anlegen fest, er laesst sich nicht im Bild ueberblenden.
- Gesichter: zusaetzlich zu laecheln gibt es ruhe und neutral (gleich). Der Steckbrief nennt nur laecheln.
- Zusaetze, die nicht im Steckbrief stehen: Pose wiege und fig.haltBuendel() (Tuchbuendel im Arm, nur Stoff, kein Kind; wegen 'sitzt mit dem Kind im Arm' im Auftrag), zustand bauchSeite, streich, rahmen, bettHand, blueteZiel, blueteFall, blueteAus, die Gruppe fig.vorn, fig.imBett, fig.lege, fig.bluetePunkt, Export hibiskus.
- Bett: Der Steckbrief nennt eine Pose bett. Im Film ist es jetzt liegen(fig, 1, { richtung: -1 }) plus fig.imBett(handSinkt). Die Pose bett gibt es weiter fuer die Probe-Buehne.
- Der Anker bett_hand des Orts ([450, 814] im Code, [420, 640] im Plan) liegt 280 px von der Schulter weg, der Arm ist bei Massstab 0,45 nur 174 px lang. Mit diesem Anker wird der Arm lang und steif (gerendert und verworfen). Ohne Anker liegt die Hand natuerlich auf dem umgeschlagenen Deckenrand bei rund [385, 747].
- Anker des Orts im Code weichen vom Plan ab: bett_kopf [80, 700], bett_fuss [740, 610], bett_hand [450, 814], dazu fenster_rahmen [1120, 900]. Der Test nutzt die Werte aus dem Code.
- Film-Massstab: Steckbrief sagt 1. Im Ort N2 gelten 0,40–0,50, gerendert ist 0,45.
- Arm-Ebene 'ganz_hinten' (ferner Arm beim Gehen und am Fenster) wird bei Rouge NACH den Rueckenhaaren gezeichnet, bei Nami davor. Sonst verschwindet der Arm hinter der langen Maehne.
- Farben, die der Steckbrief nicht nennt, sind von mir gesetzt: Schuhe (dunkles Braunrot), Tuchbuendel (helles Leinen), Lippenlinie, Nagel. Alle anderen Farben stimmen mit dem Steckbrief ueberein.
- Mit Tuchbuendel (buendel = 1) zeichnet die Figur keinen Bauch, egal was zustand.bauch sagt.
- Kleine Zugaben im Gesicht: feine Brauen, kleine Nase, zwei Wimpernstriche aussen. Der Steckbrief nennt nur Augenboegen, Mund und Sommersprossen.

**Offen:**

- Aussehen ist aus dem Gedaechtnis und dem Steckbrief gebaut. Das One-Piece-Wiki (onepiece.fandom.com) war in dieser Sitzung nicht erreichbar (Host nicht freigegeben). Haarfarbe, Kleidung und Bluete gelten als angenommen, das steht so im Dateikopf.
- Koerpergroesse 1,65 m ist angenommen (Steckbrief).
- Ort N2: Die Decke woelbt sich 195 px ueber die Liegeflaeche, der Koerper ist nur rund 120 px hoch. Darum liegt die Hand am Deckenrand an der Huefte und nicht oben auf der Woelbung. Wenn die Hand oben auf der Decke liegen soll, muss der Ort die Decke an der Huefte flacher machen oder den Anker bett_hand auf rund [385, 750] legen. Das ist Sache des Ort-Helfers, ich habe orte/geburtsinsel.js nicht angefasst.
- Im Gegenlicht ist das Gesicht leer (so will es der Steckbrief). Von nah wirkt der leere Kopf wie eine Puppe. Ali sollte entscheiden, ob in der Nahaufnahme am Fenster gesicht 0,3–0,5 gesetzt wird (halb sichtbar, gerendert als p15_gesicht_halb.png im weichen Licht; im Gegenlicht nur im Bett mit gesicht 1 angesehen).
- Sitzen: Der lange Rock verdeckt die verkuerzten Oberschenkel. Zwei Kniefalten und die Sitzkiste machen das Sitzen lesbar, es bleibt aber schwaecher als bei Figuren mit Hose.
- Liegen ist wie im ganzen Stil die Figur von vorn, um 90 Grad gedreht. Fuesse und Beine verdeckt die Decke. Ohne Decke (Probe-Buehne) sehen die Fuesse wie im Stand aus.
- Gehen: Bei Gang nach links spiegelt der Motor die Figur, die Bluete wechselt dann die Seite (wie bei allen einseitigen Merkmalen in diesem Motor). Gerendert ist nur der Gang nach rechts.
- Nicht gerendert: knien, hinfallen, aufstehen, jubeln, weinen, sprechen mit Rouge. Laut Steckbrief braucht sie das nicht.
- Aus dem Gedaechtnis-Verzeichnis und der Datei alis-zusatzregeln.md uebernommen (nicht neu): Arme natuerlich und nie gekreuzt, Liegen natuerlich, Rendern darf parallel laufen, alles ohne PC. Diese Regeln habe ich an den Bildern geprueft.

## whitebeard

Das Piratenzeichen und die Figur Whitebeard sind gebaut, gerendert und angesehen. Die Skelett-Prüfung meldet "OK", und die Bewegungsprobe im Film-Motor läuft ohne Gelenk-Warnung und ohne Browser-Fehler.

- **Zeichen:** Knochenkreuz, Schädel und Halbmond-Schnurrbart. Gerendert als freie Form, auf dunkler Flagge, auf hellem Segel und als Tattoo ohne Schädel. Auch klein bleibt es lesbar.
- **Figur:** eigenes Skelett nach dem Steckbrief, mit Mantel, Schärpe, Narben, Kopftuch und Bisento. Alle 10 Gesichter und alle 17 Posen sind gerendert und angesehen.
- **Größe:** nach der Größenleiter 1,44-mal Ace. Das Vergleichsbild zeigt ihn neben Ace, Blackbeard und Jinbe.
- **Sitzen:** geprüft mit sitzen() aus dem Motor auf einer Kiste und mit den eigenen Posen thronen, trinken, lachen und abwehr.
- **Stehen mit Waffe:** der Stab steht neben ihm, in waffe_hoch hebt er ihn (für E01). Die Nachtstimmung selbst ist nicht geprüft, nur die Haltung.
- **Bewegung:** ruhe, sprechen mit Geste, gehen (3 Bilder), Hand reichen und Hand auf Aces Schulter. Die Arme bleiben auf ihrer Körperseite; die Skelett-Prüfung prüft das mit.
- **Handy:** auf 360 px Breite sind Schnurrbart, nackter Oberkörper mit Mantel und Goldschultern, Kopftuch und die Größe neben Ace erkennbar.

Vier Blätter für Ali liegen in /home/user/warum-du-so-denkst-videos/anime-aceleben01/blaetter/. Keine vorhandene Datei wurde geändert.

Aus dem Gedächtnis des Nutzers habe ich nur die Regeln zu natürlichen Armen und zum parallelen Rendern benutzt. Neues zum Merken gibt es nicht.

**Dateien:**

- anime_tusche_plus/code/flach2d/hilf_whitebeard_plus.js
- anime_tusche_plus/code/flach2d/figur_whitebeard_plus.js
- anime_tusche_plus/code/blaetter/whitebeard_plus/probe.js
- anime_tusche_plus/code/blaetter/whitebeard_plus/pruef_skelett.mjs
- anime_tusche_plus/code/blaetter/whitebeard_plus/blatt.py
- anime_tusche_plus/code/blaetter/whitebeard_plus/index.html
- anime_tusche_plus/code/blaetter/whitebeard_plus/ausgabe2x.js
- anime_tusche_plus/code/film/aceleben01/szenen/_fig_whitebeard.js
- anime-aceleben01/blaetter/whitebeard_ganzkoerper.png
- anime-aceleben01/blaetter/whitebeard_kopf.png
- anime-aceleben01/blaetter/whitebeard_neben_ace.png
- anime-aceleben01/blaetter/whitebeard_zeichen.png

**Aufruf:**

```js
ZEICHEN (für Marco, Deck, Schiff):
import { zeichenWhitebeard, zeichenWhitebeardTattoo, zeichenWhitebeardMaler, zeichenFormen, ZEICHEN } from '/flach2d/hilf_whitebeard_plus.js';
- Tusche-Figur, frei mit eigener Kontur:  zeichenWhitebeard(T, 0, cx, cy, groesse, ZEICHEN.flagge);
- Tusche, in eine Form geschnitten (Flagge, Segel):  const tuch = T.form([...], farbsatz); zeichenWhitebeard(T, tuch, cx, cy, groesse, ZEICHEN.flagge);   // helles Segel: ZEICHEN.segel
- Tattoo auf Haut (Marco, ohne Schädel):  zeichenWhitebeardTattoo(T, hautRef, cx, cy, groesse, { luecke: C.haut.h });   // Farbe Standard 0x3a3f8c
- Ort mit dem Maler aus orte/bau_ort.js:  zeichenWhitebeardMaler(m, cx, cy, groesse, ZEICHEN.flagge);   (diese Fassung ist NICHT gerendert, siehe offen)
groesse = Pixel je Einheit = halbe Kastenbreite (Kasten 2 x 2 Einheiten, Mitte cx/cy).

FIGUR:
import { erstelleWhitebeard, FILM_MASSSTAB, HOEHE_PX, SK, MASSE, POSEN, GRENZEN, SITZ_POSEN } from '/flach2d/figur_whitebeard_plus.js';
const wb = figur(b, erstelleWhitebeard, { x: 600, y: ort.boden, massstab: MS * FILM_MASSSTAB, ebene: 58, name: 'whitebeard' });   // MS = Maßstab von Ace in der Szene (z. B. 0.42)
mit Waffe: figur(b, erstelleWhitebeard, { ..., waffe: true });   ohne Mantel: { mantel: false }

Im Bild (Motor bewegung_plus.js):
ruhe(wb, tf, { seed: 3, x: 600, y: BO }); gefuehl(wb, 'froh'); schauZu(wb, kopfPunkt(ace)); sprechen(wb, tf, REDE, { geste: 'L' });
gehen(wb, tf, { x0: 180, x1: 900, t0, t1, seed: 3 });
Sitzen auf einer Kiste: const S = sitzKiste(b, { x: 600, boden: BO, breite: 520, hoehe: sitzHoehe(wb) }); ruhe(wb, tf, { x: 600, y: S.fussY }); sitzen(wb, S.sitzY, k, { haende: false, spreiz: 1.9 });
Eigene Sitz-Posen: posenFolge(wb, tf, [{ t, pose: 'thronen', halte: 1.2 }, { t, pose: 'trinken', halte: 1.2 }, { t, pose: 'lachen', halte: 1.3 }]);  wb.zustand.nick = huegel(...);  (wb.zustand.thron = 1 nur für Proben)
Hand auf Aces Schulter: posenFolge(wb, tf, [{ t, pose: 'stehen' }, { t, pose: 'hand_schulter', halte: 9 }]); greifen(wb, 'R', punktWelt(ace, 'oberarm_L', [26, 34]), k, { handWinkel: -0.6, knick: 1, hand: 'offen' }); setzeEbene(wb, 70);   // Whitebeard vor Ace, sonst liegt die Hand hinter ihm
Waffe heben (E01): posenFolge(wbw, tf, [{ t, pose: 'stehen', halte: 1 }, { t, pose: 'waffe_hoch', halte: 1.6 }]);
fertig(wb);

Probe-Bühne: cd /home/user/warum-du-so-denkst-videos/anime_tusche_plus/code && export RENDER_NO_SANDBOX=1
node render/render.mjs blaetter/whitebeard_plus --bild 0 --param "o=thronen,standard,sitz,thron:1" --aus ausgabe/aceleben01/whitebeard/x.png
node blaetter/whitebeard_plus/pruef_skelett.mjs
Bewegungsprobe: node render/render.mjs film/aceleben01 --bild <Sekunde x 30> --param "o=test:fig_whitebeard;ohneut:1;q:PREVIEW" --aus ...
```

**Optionen:**

erstelleWhitebeard(stil, { x = 540, y = 230, massstab = 1, mantel = true, waffe = false, kopfGr = 360 })

GESICHTER: standard, neutral, ernst, wut, traurig, schreck, lachen, laecheln, sorge, schlaf. gefuehl(wb, 'froh') ergibt laecheln.

POSEN:
- stehend: stehen (mit waffe steht der Stab neben ihm), waffe_hoch, ausholen, schlag, hand_reichen, hand_schulter, lachen_stehen
- sitzend: thronen, trinken, abwehr, lachen
- gespiegelt (linker Arm): ausholen_L, schlag_L, hand_reichen_L, hand_schulter_L, abwehr_L
Einseitige Posen nehmen den rechten Arm (Bild links).

ZUSTAND (fig.zustand):
- mantel 0/1, waffe 0/1, waffeWinkel (Zusatz zur Neigung)
- thron 0/1 (Probe-Sitz), schale 0/1 (Trinkschale an der rechten Hand)
- nick 0..1 (Kopf im Nacken), bart -1..1 (Spitzen wippen), falten 0/1
- hand.L/R = locker | offen | faust
- arm.L/R = hinter | vor | ganz_hinten
- wind, windY (Mantel, Zipfel, Bart), atem, dreh, blick, lid, mundAuf

FUNKTIONEN: pose, gesicht, lider, mund, blick, greife, armPunkte(X, ellbogen, handgelenk, handWinkel), stelle, ort, punkte, aktualisiere, drehe.

ZEICHEN-Farben (Feld farben): knochen, schaedel, bart, dunkel, rand (null = ohne), randBreite, schaedelAn, kiefer, drehung, abb. Fertige Sätze: ZEICHEN.flagge, ZEICHEN.segel, ZEICHEN.tattoo.

PROBE-BÜHNE: o=<pose>,<gesicht>,<ansicht>[,waffe:1,mantel:0,thron:1,kg:304,wind:1,dreh:0.5,mund:0.5,nick:1,spiegel:1]
Ansichten: ganz, weit, riesig, hoch, kopf, mitte, fuss, handR, handL, sitz, ace, reihe, zeichen.

**Maße und Anker:**

Bauraum (Figur-Koordinaten; Welt = Bauraum x massstab x SK, SK = 2,5):
- Höhe bei Maßstab 1: 5661 px (HOEHE_PX). Empfohlener Film-Maßstab: MS x FILM_MASSSTAB (0,40). Dann entspricht 1 Bauraum-Einheit einer Ace-Einheit; er ist 2264 hoch gegen Ace 1570 (1,44-fach).
- Bodenhöhe: y der Figur = Boden (Fußsohle bei 0, Knöchel bei 100).
- Scheitel 2264, Kinn 1904 (Kopf 360), Schulter +-330 / 1800, Hüfte +-110 / 1060, Becken 0 / 1080, Handgelenk hängt bei 1030, Bartspitzen +-296, Mantel außen +-608, Saum 330.
- Glieder: Oberarm 400, Unterarm 370, Oberschenkel 490, Unterschenkel 470.
- Mit Waffe am Boden bis rund 2520 hoch, in waffe_hoch bis rund 3150.
- Sitz für die eigenen Posen: Sitzfläche 560 über dem Boden (MASSE.sitz), Armlehnen oben 1010 (MASSE.lehne), innen +-398, außen +-730; Becken im Sitzen bei 724.
- sitzHoehe(wb) aus dem Motor = 570 x Gesamtmaßstab.
- Anker: fig.punkte() liefert alle Knochen, z. B. punktWelt(wb, 'hand_R'), kopfPunkt(wb). fig.kopfMass = { h: 360, b: 355 }, fig.grenzen = GRENZEN.
- Zeichen: Kasten 2 x 2 Einheiten um cx/cy, groesse = Pixel je Einheit.

**Bilder:**

- anime-aceleben01/blaetter/whitebeard_ganzkoerper.png
- anime-aceleben01/blaetter/whitebeard_kopf.png
- anime-aceleben01/blaetter/whitebeard_neben_ace.png
- anime-aceleben01/blaetter/whitebeard_zeichen.png
- anime_tusche_plus/code/ausgabe/aceleben01/whitebeard/p_blatt.png
- anime_tusche_plus/code/ausgabe/aceleben01/whitebeard/g_blatt.png
- anime_tusche_plus/code/ausgabe/aceleben01/whitebeard/g_blatt2.png
- anime_tusche_plus/code/ausgabe/aceleben01/whitebeard/f_blatt.png
- anime_tusche_plus/code/ausgabe/aceleben01/whitebeard/f_geh2.png
- anime_tusche_plus/code/ausgabe/aceleben01/whitebeard/f_sitz.png
- anime_tusche_plus/code/ausgabe/aceleben01/whitebeard/f_trink.png
- anime_tusche_plus/code/ausgabe/aceleben01/whitebeard/f_reichen.png
- anime_tusche_plus/code/ausgabe/aceleben01/whitebeard/f_schulter.png
- anime_tusche_plus/code/ausgabe/aceleben01/whitebeard/h_handy360.png
- anime_tusche_plus/code/ausgabe/aceleben01/whitebeard/e_reihe.png
- anime_tusche_plus/code/ausgabe/aceleben01/whitebeard/a_ace.png
- anime_tusche_plus/code/ausgabe/aceleben01/whitebeard/b_vergleich_kopf.png
- anime_tusche_plus/code/ausgabe/aceleben01/whitebeard/z_zeichen.png
- anime_tusche_plus/code/ausgabe/aceleben01/whitebeard/d_blatt.png
- anime_tusche_plus/code/ausgabe/aceleben01/whitebeard/d_windblatt.png
- anime_tusche_plus/code/ausgabe/aceleben01/whitebeard/c_thronen.png
- anime_tusche_plus/code/ausgabe/aceleben01/whitebeard/c_trinken.png

**Abweichungen vom Plan:**

- Kopfhöhe 360 statt 304 (Steckbrief) oder 340 (Vergleichswert): beide wirkten neben Ace zu klein. Der Scheitel bleibt bei 2264. Mit der Option kopfGr lässt sich das zurückstellen.
- Schädel im Zeichen kleiner als im Steckbrief (Radien 0,36 x 0,33 plus Kiefer statt 0,42 x 0,46), damit der Schnurrbart (1,10 breit) klar breiter ist als der Schädel.
- Hose endet kurz unter dem Knie und bauscht über dem Stiefelrand; der Stiefel wird vor der Hose gezeichnet.
- Sitz-Posen und trinken arbeiten mit verkürzten Gliedern (neue Funktion fig.armPunkte). Hand zum Mund geht bei seinen breiten Schultern mit voller Armlänge nicht innerhalb der Gelenkgrenzen. Beim Trinken steigt der Unterarm vor der rechten Brust zum Kinn.
- Im Sitzen liegt der Mantelsaum auf der Sitzfläche, der Mantel ist unten schmaler, die leeren Ärmel sind kürzer.
- Die Waffe neigt sich von selbst um bis zu 0,2, wenn die Faust über Schulterhöhe steigt. So springt sie beim Mischen von Posen nicht.
- Augen ohne den langen Wimpernstrich des Zeichners (wirkte bei einem alten Mann falsch); Brauen dicker als im Steckbrief, bei Wut mit Zornfalte.
- Zusätzliche Posen über den Steckbrief hinaus: waffe_hoch, ausholen, lachen_stehen und gespiegelte Fassungen mit _L.
- Aussehen aus dem Gedächtnis gebaut, kein Wiki abgerufen. Angenommen sind: Futter dunkelrot, helle Brauen, Zahl und Lage der Narben, Farbe der Schärpe, Form der Stiefel. Schläuche und Infusionen fehlen.

**Offen:**

- zeichenWhitebeardMaler (Fassung für den Orte-Maler) ist nur auf Syntax und Formen geprüft, nicht gerendert. Der Deck- oder Schiff-Helfer muss sie am Bild ansehen.
- Der echte Sitz gehört zum Ort whitebeard_deck.js (gab es bei meiner Arbeit noch nicht). Die Sitz-Posen passen nur, wenn dort die Sitzfläche 560 und die Armlehnen 1010 über dem Deck liegen (Ace-Maßstab). Der Sitz in der Figur (zustand.thron) ist nur für Proben.
- Entscheidung für Ali: Mit Film-Maßstab 0,40 wirkt er wie ein sehr großer Mann, nicht wie ein Riese. Der Steckbriefer lässt 0,46 zu; dann werden auch die Konturen etwas dicker als bei Ace.
- nick, schale, thron, bart und falten schalten beim Mischen von Posen in der Mitte hart um. Für weiche Übergänge je Bild selbst setzen, so wie in _fig_whitebeard.js.
- Im Sitzen wirken die Oberschenkel von vorn kurz (zeigen zur Kamera). Am Bild lesbar, aber nicht schön; eine leichte Schrägansicht gibt es nicht.
- gehen() schwingt die langen Arme weit nach außen. Keine Warnung, wirkt bei den breiten Schultern aber ausladend.
- Nicht geprüft: rennen, knien, liegen, zeigen, winken und die gespiegelte Figur (negativer x-Maßstab).

