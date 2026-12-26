# aceleben01 – Bauteile (aus den Berichten der Bau-Helfer)

Wird von `werkzeug/baue_bauteile.py` neu geschrieben. Nicht von Hand ändern.
Fehlt hier ein Paket, ist es noch im Bau: dann den Kopf der Datei selbst lesen.

Fertig: blackbeard, code_pruefung, dinge, faeden, gruppen, luecken_orte, marco, n1_stadt, n2_geburt, n3_muellberg, n4_deck, n5_banaro, n6_felsinsel, rouge, schatten, schiffe, thatch, whitebeard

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

Alle 9 Mängel des Prüfers stimmen. Ich habe jeden zuerst am Bild oder am Code geprüft und dann behoben. Die Datei code_pruefung.md ist ganz überarbeitet (Stand 21:30 Uhr, 476 Zeilen).

Was ich geändert habe:
1. H01 (mittel): Die Pose knien_ketten allein sieht aus wie Stehen, und die Ketten enden frei in der Luft. Das stimmt (Bild des Prüfers h01_nah_ketten.png). Neues Rezept: knieSitz(ace, 1, { hoch: 0.8 }) aus hilf_ace.js, dazu zwei Wandringe genau an den Kettenenden. Neu gerendert und angesehen: n_zelle_knie_weit.png, n_zelle_knie_nah.png, n_zelle_knie_arme_nah.png. Ace kniet klar lesbar, die Ketten enden an den Ringen. Die Ringe stehen als Abschrift in Abschnitt 7.
2. Zeiten (mittel): Die zeiten.json wurde um 19:39 Uhr ersetzt. Alle Sekunden und Bildnummern waren alt. Ich habe die Tabelle 5.3 und die Teilgrenzen neu gerechnet. Der Film ist jetzt 395,325 s lang (11860 Bilder). Vorn in der Datei steht eine deutliche Warnung: Bildnummern immer aus der Konsole lesen. Jetzt gibt es 10 Lücken über 3 s in 9 Szenen (A02, A03 zweimal, B01, B02, B05, C01, C04, C06, H01) und 32 Lücken ab 2,5 s.
3. Rundes Erinnerungsbild (mittel): Meine Aussage "gibt es nicht" war falsch. erinnerungsBild(b, opt) steht in hilf_ace_faeden.js, Zeile 344. Ich habe es gerendert (n_rundbild.png, n_rundbild_k045.png): runder Ausschnitt mit eigenem Ort und eigener Figur, Blasen zum Kopf. Punkt 5 ist neu geschrieben. Das Vollbild mit Vignette ist nur noch zweite Wahl.
4. Veraltete "fehlt"-Angaben (niedrig): In Abschnitt 0, 3, 4, 6, 7 und 9 steht jetzt, wie die Bausteine heißen und wo sie liegen. Wo ich nur Datei und Export gesehen habe, steht "nicht von mir gerendert".
5. Beispiel-Aufruf (niedrig): jetzt --bild 135. Der Prüfstand _pruef_ueb.js schreibt die Grenzen in die Konsole. Geprüft: n_ueb_ohne_ein_135.png zeigt den Übergang.
6. Fackeln in H01 (niedrig): Berichtigt. In der empfohlenen Aufstellung sieht man nur die rechte Fackel am Rand. Neue Aufstellung ohne dunklen Streifen oben: Kamera x 700, y 770, zoom 0.85. Der graue Kasten neben Garp ist der Eimer der Zelle.
7. C06 (niedrig): Mit y = 372 steht Ace scheinbar auf dem Rand. Geprüft: bei y = 335 und y = 350 stehen die Füße hinter der Bordwand (n_meerboot_y335.png, n_meerboot_y350.png). Empfehlung y = 345.
8. Liegen (niedrig): Am echten Boden liegt der halbe Körper über der Bodenlinie (n_liegen_boden_dy0.png). Mit dem Fußpunkt 120 tiefer liegt der Körper auf der Bodenfläche (n_liegen_boden_dy120.png). Hinweis steht bei Punkt 8 und in Abschnitt 0.
9. Schwellen (niedrig): Überall gilt jetzt 2,5 s. H01 heißt überall 3,19 s.

Das Blatt code_pruefung_orte_figuren.png ist neu (Zelle weit, Zelle nah, rundes Erinnerungsbild, Liegen am Boden). Die anderen drei Blätter sind unverändert.

Ich habe nur Dateien dieses Pakets geändert: code_pruefung.md, _pruef_ueb.js, _pruef_orte.js und ein Blatt. Kein git, kein npm install. Aus dem Speicher habe ich nichts verwendet.

Ein Render-Lauf mit vier Bildern blieb bei hoher Last hängen. Ich habe nur meine eigenen vier Prozesse beendet und die Bilder neu gerendert. Die Konsole zeigte bei allen neuen Bildern keine Warnung und keinen Fehler aus dem Film.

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
Dieses Paket baut nichts für den Film. Es liefert die Prüf-Datei code_pruefung.md, zwei Prüfstände und geprüfte Rezepte.

PRÜFSTÄNDE AUFRUFEN
cd /home/user/warum-du-so-denkst-videos/anime_tusche_plus/code && export RENDER_NO_SANDBOX=1
node render/render.mjs film/aceleben01 --bild 135 --param "o=test:pruef_ueb;ohneut:1;q:PREVIEW" --aus ausgabe/aceleben01/code_pruefung/x.png
node render/render.mjs film/aceleben01 --bild 60 --param "o=test:pruef_orte;ohneut:1;q:PREVIEW;fall:zelle;knie:1;ringe:1;gef:0;staub:1;jx:250;ax:630;gx:1090;kx:700;ky:770;zoom:0.85" --aus ausgabe/aceleben01/code_pruefung/y.png

Bild 135 liegt 4 Bilder vor der ersten Grenze (Satz 2 beginnt bei 4,635 s = Bild 139). _pruef_ueb.js schreibt die Grenzen aller Übergänge in die Konsole (Zeile "pruef_ueb: Grenze je Übergang"). Stand zeiten.json 19:39 Uhr: 1 ohne ein = Bild 139, 2 flamme 247, 3 segel 288, 4 welle 354, 5 zeitung 430, 6 rauch 511, 7 mantel 621, 8 blinzeln 701, 9 zoomBild ohne 788, 10 zoomBild Schale 929, 11 welle 0.9 1057.

Fälle in _pruef_orte.js (fall:<name>): klippefaden, klippeort (zwei:1, sil:0), zelle (knie:1, arme:1, ringe:1, gef:0, staub:1, ax, jx, gx, kx, ky, zoom), grab, wueste, hand (zu:glimmt), schuppen (zwei:1), meerboot (ay, kx, ky, zoom), liegenboden (dy, ax, ri, ohneschatten:1, kx, ky, zoom), rundbild (k, r), aceliegen, ruffy17, kinder, sitzen, erinnerung (zwei:1), tagnacht (zwei:1), steckbrief, dinge, wort, ort (ort:hafen|arena|marine|corvo|meer|zelle|wueste, teil, zeit, stock, anker, fig:kind|marine|bandit|keine, nr, pose, ohnewaffe:1, ms, kx, ky, zoom).

IMPORTE FÜR EINE SZENE (F/szenen/sz_<ID>.js)
import { zeigeOrt, zeig, aus, nur, fange, stelle, platz, pose, knieSitz, schattenriss, rede, hoertZu, einstellungen, kam } from './hilf_ace.js';
import { startbildAce, klippeAce, handAufsichtAce, erinnerungsBild } from './hilf_ace_faeden.js';
import { marineBote, spadeCrew, angreifer, deckCrew, piratenMenge, marineMenge, schlacht } from './hilf_ace_gruppen.js';
Selbst gerendert habe ich davon nur knieSitz und erinnerungsBild. Die anderen Namen habe ich als Export gesehen.

GEPRÜFTES REZEPT H01 (Zelle, Ace kniet, Ketten am Wandring)
import { form } from '../motor/effekte2d.js';   // gruppe, legeOrt, figur kommen aus './hilf_plus.js'
const kreisPunkte = (r, n = 20) => Array.from({ length: n }, (_, k) => [Math.cos(Math.PI * 2 * k / n) * r, Math.sin(Math.PI * 2 * k / n) * r]);
function wandRinge(b, x, y, massstab, { ebene = 44, eisen = 0x4a4a54, hell = 0x8d929c } = {}) {
  const g = gruppe(b, ebene), m = massstab;
  for (const s of [1, -1]) {
    const px = x + s * 520 * m, py = y + 800 * m;
    const platte = form(b.stil, [[-34 * m, -34 * m], [34 * m, -34 * m], [34 * m, 34 * m], [-34 * m, 34 * m]], eisen, { kontur: 0.7, ordnung: 0 }); platte.position.set(px, py + 22 * m, 0); g.add(platte);
    const ring = form(b.stil, kreisPunkte(34 * m), hell, { kontur: 0.6, ordnung: 1 }); ring.position.set(px, py - 6 * m, 0); g.add(ring);
    const loch = form(b.stil, kreisPunkte(18 * m), eisen, { kontur: 0.5, ordnung: 2 }); loch.position.set(px, py - 6 * m, 0); g.add(loch);
  }
  return g;
}
// baue(b)
const ort = legeOrt(b, baueGefaengnis, { teil: 'zelle', stock: 'blau', gefangener: false, staub: true }), BO = ort.boden, MS = 0.36;
wandRinge(b, 630, BO - 10, MS);                       // VOR der Figur rufen
const ace = figur(b, erstelleAce, { x: 630, y: BO - 10, massstab: MS, ebene: 64, ketten: true, hut: false });
const jinbe = figur(b, erstelleJinbe, { x: 250, y: BO - 4, massstab: MS, ebene: 62 });
const garp = figur(b, erstelleGarp, { x: 1090, y: BO - 16, massstab: MS, ebene: 63 });
// je Bild
ruhe(ace, t, { seed: 5, x: 630, y: BO - 10, staerke: 0.4 }); knieSitz(ace, 1, { hoch: 0.8 }); gefuehl(ace, 'ernst'); fertig(ace);
// Arme nach außen gezogen (wahlweise): VOR knieSitz noch mitGewicht(ace, 1, () => ace.pose('knien_ketten'), { fuesse: false });
// Kamera weit: x 700, y 770, zoom 0.85. Nah auf Ace: x 630, y 640, zoom 2.2. Garp: gefuehl(garp, 'ernst').

GEPRÜFTES REZEPT RUNDES ERINNERUNGSBILD (H02, I06)
const eb = erinnerungsBild(b, { radius: 300 });                     // in baue(b)
const mem = legeOrt(eb.sicht, baueCorvo, { teil: 'huette' });
const kind = figur(eb.sicht, erstelleAceKind, { x: 900, y: mem.boden, massstab: 0.5, ebene: 63 });
// je Bild
mem.zeichne(t); /* Figur bewegen */ fertig(kind); eb.sicht.schaue(900, mem.boden + 330, 1.15);
eb.zeichne(t, { mitte: [540, 1420], k, zuWelt: kopfPunkt(ace) });   // k 0…1 lässt das Bild aufgehen

GEPRÜFT C06 (Ace im Ruderboot von meer.js)
const ort = legeOrt(b, baueMeer, { zeit: 'tag', boot: true });
const ace = figur(b, erstelleAce, { x: ort.anker.boot_sitz[0], y: 345, massstab: 0.3, ebene: 62, hut: false, schatten: false });
// je Bild: ruhe(ace, t, { x, y: 345 + ort.bootY(t) }); ace.wurzel.rotation.z = ort.bootRot(t);

GEPRÜFT LIEGEN AM BODEN (Marineford Ruinen, Maßstab 0,38)
const ace = figur(b, erstelleAce, { x: 420, y: ort.boden - 120, massstab: 0.38, ebene: 62, hut: false, schatten: false });
// je Bild: ruhe(ace, t, { x: 420, y: ort.boden - 120 }); liegen(ace, 1, { richtung: 1 }); fertig(ace);

KURZTEILE OHNE ÜBERGANG AN DER TEILGRENZE
o=nur:A,B,C · o=nur:D,E,F · o=nur:G,H,I. Einzelne Szene: o=nur:A;sz:A01.
D01 und G01 im Langvideo: ein: { art: 'vordergrund', sorte: 'welle', dauer: 0.9 }
I07: ein: { art: 'zoomBild', rechteck: (alt) => alt?.schale?.() ?? [540, 700, 260] }, I06 gibt schale: () => { const p = b.zuBild(sx, sy); return [p[0], p[1], 230]; } zurück.
```

**Optionen:**

Übergänge: lage 'mitte' (Standard) oder 'anfang'. dauer. vordergrund-Sorten: bambus, segel, mantel, welle, flamme, zeitung, rauch, wolke, nebel, schnee, blasen. farbe nur bei wirbel. rechteck und punkt dürfen Funktionen (alt, neu) sein.

Ace (erstelleAce): Optionen hut, ketten. Posen stehen, hut_tippen, zettel_geben, knien_ketten, dazwischen, sinken. Gesichter standard (Grinsen), ernst, traurig, lachen, laecheln_traenen. Zustand hutAn, flammen, flammenT, halt.L/R = 'zettel', traenen. Knien: knieSitz(fig, k, { hoch }) aus hilf_ace.js. Liegen: liegen(fig, k, { richtung }), hinfallen, aufstehen.

Zelle: stock rot | gruen | blau, gefangener: false, staub: true.
Meer: zeit tag | abend | sturm | nacht, stadt, saeule, rauch, unter, strudel, fontaene, boot, sicht 'oben', neu gewitter, blitz: [t…], blitz_x, breite, tief.
corvo_berg: teil klippe | huette | wald | schlucht | baumhaus | lichtung | fluss | dornen, zeit tag | nachmittag | abend, leute: false; neu klippe: sonne: [t0, t1], sonneHub, marine, zusatz: true; huette: schild: true.
muellberg_schuppen: teil schatten | innen (bruch), neu schatten 'faust' | 'ruhig' | 'leer'.
treppe_grab: teil treppe | grab, regen, neu ace: true, schalen 0…3, schale3.
marineford: teil geruest | bucht | platz | ruinen, kalt: [t0, t1], neu schiffe: false.
wueste: teil sturm | stadt | gruft | oase oder ohne teil.

Fäden (hilf_ace_faeden.js): startbildAce(b, { ortOpt, massAce, massMann, maenner, plaetze }) mit zeichne(u, { krug }); klippeAce(b, { besetzung 'ace' | 'ace_garp' | 'ace_ruffy', ruffySitzt, massstab, zeit }) mit zeichne(t, { faust, neig }); handAufsichtAce(b, { boden deck | stein | gras | sand }) mit zeichne(t, 'heil' | 'glimmt' | 'faellt' | 'asche' | Zahl, { geben }); erinnerungsBild(b, { radius, ebene, rand, ton }) mit zeichne(t, { mitte, k, zu | zuWelt }).

Schatten (schatten_plus.js): wer roger, whitebeard, marinechef, vater, vaterhand, thatch, teach, ace_ruecken, pirat.
Dinge (dinge_ace_plus.js): erstelleDunkleFrucht, erstelleKuchen, erstelleSuppenschale, erstelleNetz, erstelleBrief, erstelleRucksack (offen, fuell), erstelleAceHut (staub, kipp, riemen), erstelleBluete, erstelleTuchbuendel, erstelleSprechSchnecke, erstelleTrinkschale (fuell, neigen), erstelleDecke (schicht hinten | vorn | beide; zu, nass), erstelleAceZeitung (variante zeitung | steckbrief).
Schiffe (schiffe_ace_plus.js): erstelleWhitebeardSchiff, erstelleSpadeSchiff, erstelleKriegsschiff, erstelleFeuerboot, punktWelt, setzeSchiff.
Alle Fäden außer erinnerungsBild, alle Schatten, Dinge und Schiffe dieser Liste habe ich nur im Code gelesen, nicht gerendert.

Die vollständigen Listen der alten Figuren (Ace als Kind, Sabo, Ruffy, Garp, Dadan, Bergräuber, Hafenpiraten, Jinbe, Akainu, Marine) stehen in code_pruefung.md, Abschnitt 6.2.

**Maße und Anker:**

Zeiten (zeiten.json 19:39 Uhr, echt_bis 44): Dauer 395,325 s, Bilder 0 bis 11859. D01 beginnt bei 147,335 s (Bild 4421), G01 bei 272,193 s (Bild 8166). Pausen nach Satz 44 und 88 je 1,0 s.

Ace: Scheitel rund 1570 px bei Maßstab 1 (1480 im Bauraum mal Skelett-Faktor), mit Hut bis rund 1900 px. Garp 2440 px, Jinbe 2559 px bei Maßstab 1. Film-Maßstäbe laut Datei: Garp 0,62, Jinbe 0,8, Akainu 0,6, Whitebeard 0,40, Blackbeard 0,62, Marco 1, Thatch 1.
Kettenenden der Ace-Figur: [x ± 520 · massstab, y + 800 · massstab].

Zelle (gefaengnis.js, teil zelle): Boden 400, 1400 breit (x 0 bis 1400), gemalt bis etwa y 1900. Anker: zelle_mitte = mitte [700, 400], pritsche [360, 530], gitter = zellengitter [1400, 400], fenster [700, 1390], licht [630, 400], fackel_l [200, 978], fackel_r [1300, 978]. Eimer bei x 900 bis 990.
Geprüfte Aufstellung H01, alle Maßstab 0,36: Jinbe x 250 (y Boden − 4), Ace x 630 (y Boden − 10, kniet), Garp x 1090 (y Boden − 16). Kamera weit x 700, y 770, zoom 0.85. Nah auf Ace x 630, y 640, zoom 2.2.

Meer (meer.js): Boden 330, Breite 2000. Mit boot: true Anker boot_sitz, boot_ruder. Ace im Boot: Maßstab 0,3, y 335 bis 350 plus ort.bootY(t). Formeln: Y = sin(t·1,3)·7, ROT = sin(t·1,1 + 0,5)·0,035.

Liegen: Marineford Ruinen, Boden 400, Ace Maßstab 0,38, Fußpunkt y = Boden − 120 (rund 315 × Maßstab). Kamera x 620, y Boden + 330, zoom 1.15.

Rundes Erinnerungsbild: Radius 300, Mitte [540, 1420] in Bild-Pixeln, innere Sicht schaue(900, Boden + 330, 1.15), Ace als Kind Maßstab 0,5. Hauptbild: Marineford Gerüst, Ace Maßstab 0,34 auf Anker geruest_oben, Kamera y + 420, zoom 1.0.

Weitere Böden und Anker: treppe_grab grab Boden 400 (mitte [540, 400], grab [300, 438], vor_grab [600, 400], baum [930, 450]; mit ace: true auch hut, dolch, schale_1 bis schale_3). wueste ohne teil Boden 380, Breite 1700 (mitte [540, 380], links [240, 380], rechts [840, 380]). corvo_berg Boden 400 (klippe: rand [540, 400]; huette: schild [1750, 1147]). marineford Boden 400, Breite 3400 (bucht: wasser [1200, 600], kai_rand [1200, 400]). dressrosa arena Boden 420 (podest [400, 640]).

Übergänge: zoomPunkt 0,8 · zoomBild 0,85 · klinge 0,65 · vordergrund 0,75 · iris 0,6 · schub 0,5 · wirbel 0,85 · blinzeln 0,5 · reissschwenk 0,45 s. Erlaubt 0,4 bis 0,9 s.

**Bilder:**

- anime-aceleben01/blaetter/code_pruefung_orte_figuren.png
- anime-aceleben01/blaetter/code_pruefung_klippe.png
- anime-aceleben01/blaetter/code_pruefung_uebergaenge.png
- anime-aceleben01/blaetter/code_pruefung_teilgrenze_zoombild.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/n_zelle_knie_weit.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/n_zelle_knie_weit_360.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/n_zelle_knie_nah.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/n_zelle_knie_arme_nah.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/n_rundbild.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/n_rundbild_k045.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/n_meerboot_y350.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/n_meerboot_y335.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/n_liegen_boden_dy0.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/n_liegen_boden_dy120.png
- anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/n_ueb_ohne_ein_135.png
- anime_tusche_plus/code/ausgabe/aceleben01/pruef_code_pruefung/h01_nah_ketten.png
- anime_tusche_plus/code/ausgabe/aceleben01/pruef_code_pruefung/h01_gegenversuch_kniesitz.png
- anime_tusche_plus/code/ausgabe/aceleben01/pruef_code_pruefung/h01_t15.png
- anime_tusche_plus/code/ausgabe/aceleben01/pruef_code_pruefung/liegen_t13.png
- anime_tusche_plus/code/ausgabe/aceleben01/pruef_code_pruefung/c06_t2.png

**Abweichungen vom Plan:**

- Es gibt keinen harten Schnitt zwischen zwei Szenen. Eine Szene ohne ein bekommt den Übergang iris (0,6 s). Für die Kurzteile getrennt rendern (o=nur:A,B,C usw.).
- vordergrund dauert 0,75 s, nicht 0,9 s. Für D01 und G01 dauer: 0.9 schreiben.
- H01: Die Pose knien_ketten allein sieht aus wie Stehen. Die Ketten der Ace-Figur enden fest bei [x ± 520 · massstab, y + 800 · massstab] und hängen ohne Ring in der Luft. Lösung: knieSitz plus Wandringe (geprüft).
- Auch am Gerüst (H02 bis H04) enden Aces Ketten in der Luft (Bild n_rundbild.png). Das Vorbild J04 zeichnet eigene Ketten zum Pfahl.
- Alle Sekunden und Bildnummern haben sich mit der zeiten.json von 19:39 Uhr verschoben: Film 395,325 s statt 374,14 s. Teil 1 Bild 0 bis 4420, Teil 2 Bild 4421 bis 8165, Teil 3 Bild 8166 bis 11859.
- 10 Stehzeiten über 3 s: A02 Sohn bis Roger 3,16 · A03 findet bis Namen 3,28 und Namen bis Ace 3,56 · B01 wild bis Ende 3,41 · B02 Anfang bis geboren 3,19 · B05 S27 bis Moment 3,56 · C01 stoßt bis Ende 3,03 · C04 Anfang bis Piratenflagge 3,05 · C06 Namen bis Ende 3,70 (Nachlauf) · H01 angekettet bis Neben 3,19.
- A02: Die Totale Roger bis stirbt dauert 2,68 s (Bauplan: 1,6 s).
- Ein rundes Erinnerungsbild gibt es doch: erinnerungsBild in hilf_ace_faeden.js. Mein erster Bericht war hier falsch.
- treppe_grab.js, Teil grab: Boden ist 400, nicht 300. Neu: ace: true setzt Hut, Dolch und Schalen ans Grab (nicht von mir gerendert).
- wueste.js ohne teil: Boden 380, Breite 1700. Die Anker mitte, links, rechts gibt es jetzt.
- Zelle: Der gemalte Gefangene bei x = 1050 lässt sich jetzt mit gefangener: false abschalten (geprüft). Nur die rechte Fackel ist in der Aufstellung zu sehen.
- Zelle: Die Kamera darf höchstens y = 1900 − 960 / zoom haben, sonst kommt oben ein dunkler Streifen.
- Liegen: Der Fußpunkt wird zur Körperachse. Auf y: ort.boden liegt der halbe Körper über der Bodenlinie. Bei Maßstab 0,38 etwa 120 tiefer stellen.
- C06: Mit y = 372 + bootY steht Ace scheinbar auf dem Bootsrand. Mit 335 bis 350 stehen die Füße hinter der Bordwand.
- klippe(b) aus hilf_faeden.js hat eine feste Besetzung. Dafür gibt es jetzt klippeAce (nicht von mir gerendert).
- handAufsicht zeigt nur eine Hand. Dafür gibt es jetzt handAufsichtAce (nicht von mir gerendert).
- erstelleTeufelsfrucht hat keine Farbe, erstelleZeitung zeigt fest Ruffys Steckbrief. Dafür gibt es jetzt erstelleDunkleFrucht und erstelleAceZeitung in dinge_ace_plus.js (nicht von mir gerendert).
- erstelleFass zeichnet immer einen Schaumring. Thatch trägt sein eigenes Fass mit fig.trageFass() (nicht von mir gerendert).
- Übergang mantel ist fest dunkelgrün (0x2f6e3a). Farbe gibt es nur bei wirbel.
- zoomBild ohne rechteck zoomt in die Bildmitte.
- Die Szenen stehen jetzt in einzelnen Dateien sz_<ID>.js, die abschnitt_A.js bis abschnitt_I.js sammeln.
- window.film.szenen rundet kaufmännisch und nennt für D01 das Bild 4420. Das erste Bild, dessen Zeit in D01 liegt, ist 4421. Der Unterschied ist ein Bild.

**Offen:**

- Kein Mangel des Prüfers war falsch. Alle 9 stimmen und sind behoben.
- BAUTEILE.md (Abschnitt code_pruefung, Zeilen 206, 233 und 275) trägt noch den alten Text: Beispiel-Aufruf mit --bild 107, H01-Rezept nur mit der Pose knien_ketten, alte Teilgrenzen 3784/3785 und 7531. Die Datei gehört nicht zu diesem Paket. Ich habe sie nicht geändert. Dort bitte dieselben drei Stellen berichtigen.
- Die Wandringe für H01 stehen nur in _pruef_orte.js und als Abschrift in code_pruefung.md, Abschnitt 7. In eine gemeinsame Hilfsdatei durfte ich sie nicht schreiben. Der Helfer für H01 muss sie in seine Szene abschreiben.
- Ketten für die Szene (Jinbe, Gerüst H02 bis H04) gibt es im Film nicht als Funktion. In hilf_ace.js, hilf_ace_faeden.js, hilf_ace_gruppen.js und ace_zusatz.js gibt es keinen Treffer für kette. Vorlage zum Abschreiben: R/hilf_IJ.js 78 und 88.
- Am Gerüst (H02 bis H04) enden die Ketten der Ace-Figur frei in der Luft. Das ist nicht gelöst. In der Nahaufnahme fällt es auf.
- Die Sätze 45 bis 133 sind noch Schätzung (echt_bis: 44). Mit der nächsten zeiten.json muss Abschnitt 5.3 neu gerechnet werden. Alle Bildnummern ändern sich dann wieder.
- Die neuen Sekunden der Wort-Haken kommen nur aus meinem Node-Skript. Die Gegenprobe im Browser stammt aus der ersten Runde mit den alten Zeiten.
- Nicht von mir gerendert, nur als Datei und Export gesehen: startbildAce, klippeAce, handAufsichtAce, alle Gruppen aus hilf_ace_gruppen.js, alle Dinge aus dinge_ace_plus.js, alle Schiffe aus schiffe_ace_plus.js, schatten_plus.js, Marco, Thatch, Spade-Crew, Deck-Crew, Whitebeard, Blackbeard, Rouge, die Orte N1 bis N6 und die neuen Optionen der geänderten Orte (blitz, gewitter, ace: true am Grab, schatten 'ruhig', schild, marine, sonne).
- Zelle: Ich habe nur Einzelbilder (Bild 60) gesehen. Ob Staub, Tropfen und Fackel sich im Lauf gut bewegen, habe ich nicht geprüft.
- C06: Ace sitzend im Boot ist nicht geprüft, nur stehend mit y = 335 und 350.
- Liegen: Geprüft ist nur Ace mit Maßstab 0,38 in Marineford Ruinen, Richtung 1. Für andere Maßstäbe und Orte den Fußpunkt am Bild einstellen. Der Bodenschatten passt beim Liegen nicht (kleiner Fleck am Fußpunkt).
- Die Bilder der ersten Runde (65 Stück) sind mit den alten Zeiten und vor den Änderungen an den Orten gerendert. Ich habe sie nicht neu gerendert. Drei der vier Blätter für Ali stammen aus dieser Runde.
- Im Bauplan und in orte_neu.md berichtigen: Grab-Boden 400 statt 300 · vordergrund für D01 und G01 mit dauer: 0.9 · A02 Totale 2,68 s statt 1,6 s · A03 findet bis Namen 3,28 s.
- Aus dem Speicher habe ich nichts verwendet. Dort stand für diese Aufgabe nichts.

## dinge

Alle Dinge D1 bis D9, fünf Kleinteile und die Strichliste sind gebaut. Jedes Ding ist einmal allein auf einem Blatt und einmal in der Hand einer Figur gerendert und angesehen (Strichliste: an der Wand). Im letzten Stand gab es keine Fehler und keine Gelenk-Warnung im Render-Protokoll.

Neu gebaut in dinge_ace_plus.js (13 Erzeuger): Dunkle Frucht, Kuchen (Stück und Teller), Suppenschale, Netz in zwei Schichten, Brief (mit Siegel und schlicht, brennt ab), Rucksack, Aces Hut, Blüte, Tuchbündel mit kleiner Faust, Sprech-Schnecke mit Hörer und Kabel, große Trinkschale, Decke in zwei Schichten, Zeitung mit Aces Steckbrief. In orte/ace_teile.js steht strichliste() mit den Vorgaben kreide, rille und stein.

Was ich am Code geprüft habe und warum neu gebaut wurde:
- erstelleTeufelsfrucht hat keine Farb-Option, deshalb ist die dunkle Frucht ein eigenes Ding.
- erstelleZeitung und zeitungsBild zeigen fest Ruffy, deshalb gibt es erstelleAceZeitung.
- Aces Hut ist in der Figur keine eigene Funktion. Ich habe ihn mit denselben Zahlen und Farben nachgezeichnet. Im Bild neben der Figur sieht er gleich aus und ist gleich groß.
- Die Blüte benutzt die Funktion hibiskus aus figur_rouge_plus.js, also dieselbe Zeichnung wie in Rouges Haar.

Nicht gebaut, weil es schon da ist oder kein Ding braucht: Säbel, Boot, Fass (erstelleFass).

Vier Bilder für Ali liegen in /home/user/warum-du-so-denkst-videos/anime-aceleben01/blaetter/ (drei Blätter und eine Übersicht „in der Hand"). Keine vorhandene Datei wurde geändert, kein git, kein npm. Nichts hängt an Zufall ohne Seed oder an der Uhr.

Aus dem Gedächtnis kam nur eine Zeile aus der Übersicht (keine Notiz geöffnet): Hände immer richtig, nie durch Dinge hindurch. Daran habe ich die Hand-Bilder gemessen. Anweisungen zu zusätzlichen Aktionen standen dort nicht.

**Dateien:**

- anime_tusche_plus/code/flach2d/dinge_ace_plus.js
- anime_tusche_plus/code/film/aceleben01/orte/ace_teile.js
- anime_tusche_plus/code/film/aceleben01/szenen/_dinge_ace.js
- anime-aceleben01/blaetter/dinge_blatt1_frucht_kuchen_suppe.png
- anime-aceleben01/blaetter/dinge_blatt2_brief_rucksack_hut_bluete.png
- anime-aceleben01/blaetter/dinge_blatt3_kleinteile.png
- anime-aceleben01/blaetter/dinge_in_der_hand.png

**Aufruf:**

```js
IMPORT (in einer Szene in film/aceleben01/szenen/):
import { erstelleDunkleFrucht, erstelleKuchen, erstelleSuppenschale, erstelleNetz, erstelleBrief, erstelleRucksack, erstelleAceHut, erstelleBluete, erstelleTuchbuendel, erstelleSprechSchnecke, erstelleTrinkschale, erstelleDecke, erstelleAceZeitung } from '/flach2d/dinge_ace_plus.js';
import { strichliste, STRICH } from '../orte/ace_teile.js';      // in einer Ort-Datei: from './ace_teile.js'
import { ding } from './hilf_faeden.js';
import { halten, greifen, armZu, fertig, punktWelt, handPunkt, masse } from '../motor/bewegung_plus.js';

GRUNDMUSTER (in baue(b)):  const d = ding(b, erstelleBrief, { massstab: MS, ebene: figEbene - 1 });     // punkt: 'griff' ist Standard, andere: punkt: 'boden' | 'mitte' | 'haken'
Je Bild (vor fertig(fig)):  d.zustand.brand = k; d.neu();   halten(fig, 'R', d.halter, { winkel: -fig.punkte().hand_R.a - fig.wurzel.rotation.z });   // so bleibt das Ding aufrecht
Frei im Bild:  d.halter.position.set(x, y, 0);   mit punkt: 'boden' steht die Unterkante auf y.

BEISPIELE (alle so gerendert, MS = 0.45 = Maßstab von Ace):
1) Frucht in Thatchs Hand (F02): const fr = ding(b, erstelleDunkleFrucht, { massstab: MS, ebene: 61 });  thatch.hebeFrucht(1); thatch.zustand.hand.R = 'halten'; fr.zustand.schein = k; fr.zustand.scheinT = t; fr.neu(); halten(thatch, 'R', fr.halter, { faust: false, versatz: [0, 50], winkel: -thatch.punkte().hand_R.a - thatch.wurzel.rotation.z });
   Frucht rollt: const ro = ding(b, erstelleDunkleFrucht, { massstab: MS, ebene: 64, punkt: 'boden' });  ro.zustand.roll = (x0 - x) / (95 * MS); ro.neu(); ro.halter.position.set(x, bodenY, 0);   // rollt nach links
2) Kuchen bei Teach (F01): const st = ding(b, erstelleKuchen, { massstab: MS * 1.15, ebene: 63 }), te = ding(b, erstelleKuchen, { massstab: MS * 1.25, ebene: 63, variante: 'teller' });
   teach.pose('essen'); teach.zustand.halt.L = null; teach.zustand.halt.R = null; teach.zustand.hand.R = 'faust'; teach.zustand.hand.L = 'offen';   // eingebauten Kuchen der Figur abschalten
   st.zustand.biss = 1; st.zustand.seite = -1; st.neu(); halten(teach, 'R', st.halter, { faust: false, winkel: aufrechtR - 0.42, versatz: [0, 34] }); halten(teach, 'L', te.halter, { faust: false, winkel: aufrechtL, versatz: [0, 6] });
3) Suppenschale bei Marco (E02): const s = ding(b, erstelleSuppenschale, { massstab: MS, ebene: marcoEbene + 1, loeffel: true }); marco.pose('reichen'); marco.zustand.hand.R = 'offen'; s.zustand.dampfT = t; s.neu(); halten(marco, 'R', s.halter, { faust: false, winkel: aufrechtR });
4) Decke um Ace (E02): const sc = ace.wurzel.scale.x; const dh = ding(b, erstelleDecke, { massstab: sc, ebene: aceEbene - 1, schicht: 'hinten' }), dv = ding(b, erstelleDecke, { massstab: sc, ebene: aceEbene + 1, schicht: 'vorn' });
   NACH fertig(ace): const W = ace.punkte(), S = (W.oberarm_L.p[0] - W.oberarm_R.p[0]) / 2 + 40; for (const d of [dh, dv]) { Object.assign(d.zustand, { schulter: S, laenge: 600, zu: 0.75, nass: 1, zeit: t }); d.neu(); const p = punktWelt(ace, 'hals'); d.halter.position.set(p[0], p[1], 0); }
5) Netz (E01): const nh = ding(b, erstelleNetz, { massstab: 0.8, ebene: 57, punkt: 'haken', schicht: 'hinten' }), nv = ding(b, erstelleNetz, { massstab: 0.8, ebene: 59, punkt: 'haken', schicht: 'vorn' });  Ace auf Ebene 58, Marco auf 62.
   marco.pose('netz_ziehen'); for (const n of [nh, nv]) { Object.assign(n.zustand, { last: 1, schwing: 0.05 * Math.sin(t * 1.6), tropfen: 1, zeit: t, tauL: 760 }); n.neu(); halten(marco, 'R', n.halter, { winkel: aufrechtR }); }  fertig(marco);
   Sitz von Ace: const P = nv.d.punkte(); sitzX = nv.halter.position.x + (P.sitz.p[0] - P.haken.p[0]) * 0.8; sitzY = nv.halter.position.y + (P.sitz.p[1] - P.haken.p[1]) * 0.8; bodenY genauso mit P.boden.  ruhe(ace, t, { x: sitzX, y: bodenY + 34 }); sitzen(ace, sitzY - 20, 1); fertig(ace);
   Ohne Hand am Kran: nh.halter.position.set(kranX, kranY, 0) (gleich für nv).
6) Brief (D02, C04): const br = ding(b, erstelleBrief, { massstab: MS, ebene: figEbene - 1 });   // variante: 'schlicht' für Sabos Brief
   br.zustand.brand = k; br.neu(); halten(fig, 'R', br.halter, { winkel: aufrechtR });
7) Rucksack (F03): tragen: const r = ding(b, erstelleRucksack, { massstab: MS, ebene: aceEbene - 1 }); halten(ace, 'L', r.halter, { winkel: aufrechtL });
   auf der Kiste: const r2 = ding(b, erstelleRucksack, { massstab: MS, ebene: aceEbene - 2, punkt: 'boden' }); Object.assign(r2.zustand, { offen: 1, fuell: 0.8 }); r2.neu(); r2.halter.position.set(x, kiste.sitzY + 14, 0); greifen(ace, 'L', [randX - 62, randY + 4], 1, { hand: 'faust' });   // rand = Weltpunkt von punkte().oeffnung
8) Hut (G03, I06): const HM = MS * 1.063;  am Boden: const h = ding(b, erstelleAceHut, { massstab: HM, ebene: 64, punkt: 'boden' }); h.zustand.staub = k; h.neu(); h.halter.position.set(x, bodenY - 30, 0);
   in der Hand (Ace mit hut: false): const h2 = ding(b, erstelleAceHut, { massstab: HM, ebene: aceEbene - 1 }); h2.zustand.riemen = 0; h2.neu(); halten(ace, 'L', h2.halter, { winkel: aufrechtL - 0.12 });
   fällt: punkt: 'mitte', h3.zustand.kipp = -0.5 + 0.9 * f; h3.neu(); h3.halter.position.set(x, y0 - 600 * f * f, 0);
9) Blüte (A03): const bl = ding(b, erstelleBluete, { massstab: MS * 0.79, ebene: 64, punkt: 'boden' }); bl.zustand.flach = 1; bl.zustand.dreh = -0.5; bl.neu(); bl.halter.position.set(x, bodenY - 34, 0);  bei Rouge dazu rouge.zustand.blueteAus = 1.
10) Tuchbündel bei Garp (A03, B01): const tu = ding(b, erstelleTuchbuendel, { massstab: MS * 0.8, ebene: garpEbene + 1 }); Garp mit massstab MS * 0.62. Linke Hand vor den Bauch (armZu), garp.zustand.hand.L = 'offen'; tu.zustand.faust = k; tu.zustand.wackel = t * 5; tu.neu(); halten(garp, 'L', tu.halter, { faust: false, winkel: aufrechtL + 0.18, versatz: [0, -10] });
11) Sprech-Schnecke (H02): const SM = MS * 0.9, sn = ding(b, erstelleSprechSchnecke, { massstab: SM, ebene: marineEbene - 1, punkt: 'boden' }); sn.halter.position.set(tx, tischY, 0);
   NACH fertig(marine): const h = handPunkt(marine, 'R'), bd = sn.d.punkte().boden.p; Object.assign(sn.zustand, { hoerer: [(h[0] - tx) / SM + bd[0], (h[1] - tischY) / SM + bd[1]], hoererW: 1.35, mund: 0.5 + 0.5 * Math.sin(t * 9), lid: 0.35 }); sn.neu();   // marine.zustand.waffe = null schaltet sein Gewehr ab
12) Trinkschale (E01, E02): const WM = MS * 0.40; const s = ding(b, erstelleTrinkschale, { massstab: WM, ebene: wbEbene + 1 }); wb.zustand.hand.L = 'offen'; halten(wb, 'L', s.halter, { faust: false, winkel: aufrechtL });  auf dem Fass: s.halter.position.set(x, fassObenY - 4, 0) (griff = Unterkante).
13) Zeitung (D01, Satz 48): groß: const z = ding(b, erstelleAceZeitung, { massstab: 1.82, ebene: 60, punkt: 'mitte' }); z.zustand.rot = -0.04; z.neu(); z.halter.position.set(540, 960, 0);
   in zwei Händen: ZM = MS * 0.86, ebene figEbene + 1, punkt: 'mitte', halter an die Brust; greifen(fig, 'R', [cx - 262 * ZM, y], 1, { hand: 'faust', handWinkel: -2.2 }); greifen(fig, 'L', [cx + 262 * ZM, y], 1, { hand: 'faust', handWinkel: 2.2 });
   nur der Steckbrief: ding(b, erstelleAceZeitung, { massstab: MS, ebene: figEbene - 1, variante: 'steckbrief' });
14) Strichliste (D5), in einem Ort mit Maler m:  strichliste(m, 540, 1500, 103, { art: 'kreide', jeZeile: 5 });   strichliste(m, x, y, 20, { art: 'rille', jeZeile: 4 });   Rückgabe { breite, hoehe, bund, zeilen, x0, yOben }.

PROBE:  cd /home/user/warum-du-so-denkst-videos/anime_tusche_plus/code && export RENDER_NO_SANDBOX=1 && node render/render.mjs film/aceleben01 --bild 60 --param "o=test:dinge_ace;ohneut:1;a:<ansicht>" --aus ausgabe/aceleben01/dinge/<name>.png
Ansichten: blatt1, blatt2, blatt3, netz, strich, frucht, kuchen, suppe, netz_hand, brief, rucksack, hut, buendel, schnecke, schale, zeitung, zeitung_hand. Mit ;k:0…1 steht der Zustand fest (brand, biss, faust, staub, schein).
```

**Optionen:**

erstelleDunkleFrucht: zustand roll (Winkel), schein 0..1, scheinT (Zeit).
erstelleKuchen: Option variante 'stueck' (Standard) | 'teller'. zustand biss 0..3, kruemel 0..1 (fallen einmal), rot, seite 1 | -1.
erstelleSuppenschale: Option loeffel true/false. zustand fuell 0..1, dampf 0..1, dampfT (Zeit), neigen.
erstelleNetz: Option schicht 'hinten' | 'vorn' | 'beide'. zustand last 0..1, schwing, tropfen 0..1, zeit, tauL.
erstelleBrief: Option variante 'siegel' (Standard) | 'schlicht'. zustand brand 0..1 (ab 0,85 Asche), offen 0..1 (nur siegel), rot.
erstelleRucksack: zustand offen 0..1, fuell 0..1.
erstelleAceHut: zustand staub 0..1, kipp (Winkel), riemen 0/1.
erstelleBluete: Option blatt true/false. zustand dreh, welk 0..1, flach 0..1.
erstelleTuchbuendel: zustand faust 0..1, wackel (Phase), rot.
erstelleSprechSchnecke: zustand mund 0..1, lid 0..1 (0 = Augen offen), blick [x, y], wippen (Phase), hoerer null | [x, y] in Ding-Pixeln, hoererW.
erstelleTrinkschale: zustand fuell 0..1, neigen.
erstelleDecke: Option schicht 'hinten' | 'vorn' | 'beide'. zustand schulter, laenge, zu 0..1, nass 0..1, zeit, wind.
erstelleAceZeitung: Option variante 'zeitung' (Standard) | 'steckbrief'. zustand rot.
strichliste(m, x, y, n, opt): art 'kreide' | 'rille' | 'stein', jeZeile (10), abstand (20), rille, kante, w, seed (20), gross (1), alpha.
Alle Erzeuger nehmen x, y, massstab. Nach jeder Änderung am zustand d.neu() aufrufen (oder aktualisiere()).

**Maße und Anker:**

Alle Dinge: Ursprung = Mitte, y nach oben, 850 px = 1 m. Wahre Größe im Film: massstab = Maßstab von Ace (Probe 0,45). Boden der Probe: y = 400.
- Dunkle Frucht: 190 breit, 230 hoch mit Stiel. griff [0,-62], boden [0,-96], stiel [14,134] (dreht mit), mitte [0,0].
- Kuchen Stück: 200 breit, rund 100 hoch. griff [78,-14] (am Rand), spitze, boden [0,-44]. Teller: 420 breit, rund 150 hoch. griff = boden [0,-90], rand [-210,-34].
- Suppenschale: 230 × 116. griff = boden [0,-62], rand [115,30], rand_l [-115,30], suppe [0,30].
- Netz: Sack 800 × 900, oben y 450, unten y -450. haken = griff [0, 450 + tauL] (tauL Standard 600), knoten [0,450], sitz [0,-144], boden [0,-450]. Film-Maßstab 0,8.
- Brief: 260 × 180. griff [0,-68] (untere Kante), siegel [0,-8] (offen: wandert nach oben), mitte.
- Rucksack: 420 × 560, Unterkante y -280. griff (Schlaufe) bei y = 124 + 130 × fuell, oeffnung bei y = 42 + 130 × fuell, schulter (Riemen links außen), schnalle, boden [0,-280].
- Aces Hut: 453 breit, 212 hoch ohne Riemen. griff = Krempe links [-216,-18], kopf [0,-70], boden = tiefster Punkt der Krempe. Gleich groß wie auf Aces Kopf bei massstab = Ace-Maßstab × 1,063.
- Blüte: Durchmesser 150. griff [0,0] (Ansatz), boden. Gleich groß wie in Rouges Haar bei massstab = Rouge-Maßstab × 0,79.
- Tuchbündel: 470 × 290. griff [-20,-100] (unten), faust, kopfende [128,40], boden. In der Probe massstab MS × 0,8.
- Sprech-Schnecke: 330 × 300. griff = boden [0,-130], mund [-118,-4], auge, hoerer (liegt auf: [52,158]). In der Probe massstab MS × 0,9.
- Trinkschale: 560 × 232. griff = boden (Unterkante), rand, rand_l. Film: massstab = MS × 0,40.
- Decke: Ursprung = Nacken (Punkt hals der Figur). Hängt bis y = -laenge (Standard 640). massstab = fig.wurzel.scale.x, schulter = halbe Schulterbreite der Figur + 40. Punkte griff [0,0], fass [0,-170], saum, schulter_L, schulter_R.
- Zeitung: 520 × 680. griff [-262,0], griff2 [262,0], mitte [0,0], steckbrief [0,20]. Groß im Bild: massstab 1,82. Variante steckbrief: 380 × 460, griff [-192,0], griff2 [192,0].
- Strichliste: Strich 60 hoch, Bündel 90 breit, Zeile 85 hoch, Abstand 20. Gemessen: 103 Striche mit jeZeile 5 = 530 × 400 (5 Zeilen). 20 Striche mit jeZeile 4 = 420 × 60. 33 Striche mit jeZeile 10 = 750 × 60. (x, y) = Mitte des Felds.

**Bilder:**

- anime_tusche_plus/code/ausgabe/aceleben01/dinge/blatt1.png
- anime_tusche_plus/code/ausgabe/aceleben01/dinge/blatt2.png
- anime_tusche_plus/code/ausgabe/aceleben01/dinge/blatt3.png
- anime_tusche_plus/code/ausgabe/aceleben01/dinge/netz.png
- anime_tusche_plus/code/ausgabe/aceleben01/dinge/strich.png
- anime_tusche_plus/code/ausgabe/aceleben01/dinge/frucht.png
- anime_tusche_plus/code/ausgabe/aceleben01/dinge/frucht_b30.png
- anime_tusche_plus/code/ausgabe/aceleben01/dinge/kuchen.png
- anime_tusche_plus/code/ausgabe/aceleben01/dinge/kuchen_k095.png
- anime_tusche_plus/code/ausgabe/aceleben01/dinge/suppe.png
- anime_tusche_plus/code/ausgabe/aceleben01/dinge/netz_hand.png
- anime_tusche_plus/code/ausgabe/aceleben01/dinge/netz_hand_b20.png
- anime_tusche_plus/code/ausgabe/aceleben01/dinge/brief.png
- anime_tusche_plus/code/ausgabe/aceleben01/dinge/brief_k09.png
- anime_tusche_plus/code/ausgabe/aceleben01/dinge/rucksack.png
- anime_tusche_plus/code/ausgabe/aceleben01/dinge/rucksack_b20.png
- anime_tusche_plus/code/ausgabe/aceleben01/dinge/hut.png
- anime_tusche_plus/code/ausgabe/aceleben01/dinge/hut_b30.png
- anime_tusche_plus/code/ausgabe/aceleben01/dinge/buendel.png
- anime_tusche_plus/code/ausgabe/aceleben01/dinge/buendel_k0.png
- anime_tusche_plus/code/ausgabe/aceleben01/dinge/schnecke.png
- anime_tusche_plus/code/ausgabe/aceleben01/dinge/schale.png
- anime_tusche_plus/code/ausgabe/aceleben01/dinge/schale_b20.png
- anime_tusche_plus/code/ausgabe/aceleben01/dinge/zeitung.png
- anime_tusche_plus/code/ausgabe/aceleben01/dinge/zeitung_hand.png
- anime_tusche_plus/code/ausgabe/aceleben01/dinge/hand_uebersicht.png

**Abweichungen vom Plan:**

- strichliste gibt es schon in orte/geburtsinsel.js (N2 nutzt sie selbst). orte/ace_teile.js hat eine eigene strichliste mit gleicher Rechnung und gleichen Maßen, dazu opt.art ('kreide' | 'rille' | 'stein'), gross, alpha und mehr Rückgabewerte. So muss das Deck N4 nicht den Ort N2 laden. orte/whitebeard_deck.js hat den Anker strichliste [-470, 1060], malt die Striche aber noch nicht selbst.
- Netz: Der Steckbrief nennt Film-Maßstab 0,5. Damit ist der Sack zu klein für Ace im Maßstab 0,45. Gerendert und empfohlen: 0,8. Neu dazu: Option schicht 'beide', zustand zeit (für die Tropfen), Punkte griff (= haken), knoten, boden.
- Kuchen: zusätzlicher zustand seite (1 = Spitze links, -1 = Spitze rechts), damit die Spitze zum Mund zeigen kann. Blackbeard hat schon einen eingebauten Kuchen und Teller (Z.halt, Sahnetorte in anderen Farben). Für den Kirschkuchen mit biss muss man Z.halt.L und Z.halt.R nach der Pose auf null setzen.
- Dunkle Frucht: griff liegt unten an der Frucht [0, -62], nicht in der Mitte. Zusätzlich zustand scheinT und Punkt boden. Rollen: Weg = -roll × 95 × Maßstab (positiver Winkel rollt nach links).
- Trinkschale: Whitebeard hat schon eine eingebaute Schale (Z.schale, Pose trinken). Das Ding ist dieselbe Form und bei massstab = sein Film-Maßstab (MS × 0,40) genau so groß. Das sind im Bild nur rund 100 px Breite bei MS 0,45.
- Rouge hat schon ein eingebautes Bündel und eine fallende Blüte. Die Dinge sind eigenständig (Bündel für Garp, Blüte am Boden). Bei Rouge dann blueteAus = 1 setzen.
- Brief: Das Siegel ist ein frei erfundenes Zeichen (Ring, Punkt, vier kleine Punkte), nicht das Zeichen der Weltflagge. Zusätzlicher Punkt mitte und zustand rot.
- Hut: zusätzlicher zustand riemen (0/1) und Punkt boden. Blüte: zusätzlicher zustand flach und Option blatt. Suppenschale: zusätzlicher zustand neigen und Punkte rand_l, boden, suppe. Rucksack: zusätzliche Punkte schnalle und boden.
- Garp ist bei massstab = MS viel zu groß. In der Probe steht er mit MS × 0,62.
- Die Bündel-Länge ist 470 × 290 statt einer Angabe im Steckbrief (dort steht keine Größe). Tuchbündel zeigt nie ein Gesicht, nur Stoff, Schatten in der Kapuze und die kleine Faust.

**Offen:**

- Schichten: Ein Ding liegt ganz vor oder ganz hinter der Figur. Beim Tuchbündel und bei der Zeitung liegt das Ding vor dem Körper, die Hand ist dann verdeckt oder schaut nur am Rand heraus. Beim Kuchenstück am Mund sieht man die Faust hinter dem Rand. Das sieht stimmig aus, Finger über dem Ding gehen so aber nicht.
- Dunkle Frucht in Thatchs Hand: Die offene Hand liegt vor der unteren Hälfte der Frucht (so hat es die Figur mit hebeFrucht vorgesehen). szenen/_fig_thatch.js nutzt noch die lila Teufelsfrucht als Ersatz. Die Datei gehört einem anderen Helfer und ist nicht geändert.
- Sprech-Schnecke: Der Hörer ist in der Faust des Marine-Soldaten nur oben zu sehen (Hörer 70 px lang, Faust rund 45 px). Für die Nahaufnahme H02 reicht das Blatt-Bild. Mit dem Schatten des Marine-Chefs (figuren_neu 11.1) ist es nicht gerendert.
- erstelleFass zeichnet immer einen hellen Wasserring unter dem Fass, es gibt keinen Schalter dafür. Steht das Fass an Deck, sieht man den Ring (im Bild schale.png zu sehen). Das muss der Besitzer von schiffe_plus.js lösen oder das Fass tiefer hinter eine Kante stellen.
- Decke: In der Probe sitzt Ace mit hut: false. Mit Hut auf dem Kopf ist die Decke nicht gerendert.
- Netz und Strichliste sind nicht im echten Ort whitebeard_deck gerendert, nur in der Probe (Bordwand aus Flächen, eigener Maler). Für E01 den Anker kran [620, 1150] bzw. strichliste [-470, 1060] des Orts nehmen.
- Die Schrift hat nur die Ziffern 0 bis 5. Das Kopfgeld steht deshalb als 550000000 auf dem Steckbrief. Eine andere Zahl mit 6 bis 9 geht erst, wenn hilf_mensch_plus.js diese Ziffern bekommt.
- Clips sind nicht gerendert, nur Einzelbilder (auch zu zwei Zeiten und mit festem k). Brennen, Rollen, Tropfen und Dampf sind also nur als Standbilder geprüft.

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

## gruppen

Alle fünf Gruppen sind gebaut, gerendert und angesehen: Marine-Bote, Spade-Crew, Angreifer mit Säbel, Deck-Crew und Piraten-Menge. Jede Gruppe bewegt sich zwischen Bild 30 und Bild 60. Der letzte Durchlauf lief ohne Gelenk-Warnung und ohne Fehler.

Neu sind nur vier Code-Dateien und vier Blätter für Ali. Keine bestehende Datei wurde geändert, kein git.

- **Sechs neue Figuren:** drei Spade-Leute (Vize mit Augenmaske, Breiter mit rotem Kopftuch, junge Frau mit Zopf) und drei Deck-Leute (großer Kahler mit Vollbart, Schlanker im Streifenhemd, Frau mit Bob). Beide Dateien bauen auf `hilf_dorf_plus.js` auf.
- **Marine-Bote:** Es ist die vorhandene Marine-Figur (nr 3) ohne Gewehr. Er grüßt, reicht den Brief mit der anderen Hand auf ihrer Körperseite und erschrickt (Vorrat).
- **Spade-Crew:** Sie jubelt mit je einer Faust, versetzt, oder rennt weg. Weg B (eigene Figuren) ist Standard, Weg A (Shanks' Leute nr 3–5) geht mit `weg: 'A'`.
- **Angreifer:** Es ist der Bandit-Riese (nr 5). Er holt aus, schlägt schräg durch das Ziel und erschrickt dann. Keine Wunde, kein Blut.
- **Deck-Crew:** Fünf Arten auf dem echten Deck: `lachen`, `feuer`, `kreis`, `tragen`, `still`. Geprüft bei Tag, Abend, Nacht und Morgen.
- **Menge:** Piraten als neues Aussehen für `erstelleMenge`, dazu `schlacht()` gegen die Marine. Die vordere Reihe der Marine fällt um, ohne Wunden.

Einmal trat eine Gelenk-Warnung auf (Unterarm beim Krug-Heben am Feuer). Das Ziel der Hand ist korrigiert, danach kam sie in elf weiteren Bildern nicht mehr.

Einige Bilder habe ich als verkleinerte Reihen aus mehreren Bildern angesehen, nicht jedes einzeln in voller Größe. Nicht auf einer Deck-Szene geprüft sind: Bote und Angreifer (nur auf Probe-Boden), `kopfSchutz: true`, eigene `plaetze`, eigene `wer`-Besetzung, ein fremder Brief (`brief:`), `seite: -1` der Schlacht und `kampf: false` der Menge.

**Dateien:**

- anime_tusche_plus/code/flach2d/figur_spadecrew_plus.js
- anime_tusche_plus/code/flach2d/figur_deckcrew_plus.js
- anime_tusche_plus/code/film/aceleben01/szenen/hilf_ace_gruppen.js
- anime_tusche_plus/code/film/aceleben01/szenen/_ace_gruppen.js
- anime-aceleben01/blaetter/gruppen_figuren.png
- anime-aceleben01/blaetter/gruppen_deckcrew.png
- anime-aceleben01/blaetter/gruppen_bote_angreifer.png
- anime-aceleben01/blaetter/gruppen_spade_menge.png

**Aufruf:**

```js
IMPORT (in einer Szenen-Datei unter film/aceleben01/szenen/):
import { marineBote, spadeCrew, angreifer, deckCrew, piratenMenge, marineMenge, schlacht, jubelEins, lachSchuetteln, zeigKurz, kopfSenken } from './hilf_ace_gruppen.js';
Einzelfiguren direkt (selten noetig):
import { erstelleSpadeCrew } from '/flach2d/figur_spadecrew_plus.js';   // nr 0-2
import { erstelleDeckCrew } from '/flach2d/figur_deckcrew_plus.js';     // nr 0-2

REGEL: einmal in baue(b) anlegen, je Bild g.zeichne(t, {...}) VOR kamera(). zeichne stellt die Figuren und ruft fertig(). Mit { fertig: false } nur stellen, dann spaeter g.fertig(). g.figs = Figuren der Gruppe.

MARINE-BOTE (D02):
const bote = marineBote(b, { x: 330, y: 400, massstab: 0.45, ebene: 58 });        // nr: 3 (Standard), richtung: -1 = Empfaenger steht links, brief: eigenes Ding (z. B. ding(b, erstelleBrief, ...).halter)
bote.zeichne(t, { salut: t0 + 0.7, reichen: t0 + 1.5, ziel: [x, y], nimmt: t0 + 3.0, schau: kopfPunkt(ace), schreck: t0 + 3.5, von: [x, y] });
// salut = Zeit, zu der die Hand an der Muetze ist. reichen = Start des Reichens. ziel = Weltpunkt, zu dem der Brief geht. nimmt = ab da ist der Brief weg (Ace hat ihn). schreck/von = Vorrat (Brief brennt).

SPADE-CREW (D01, D04):
const crew = spadeCrew(b, { x: 540, y: 400, massstab: 0.42, abstand: 235, ebene: 46 });   // weg: 'A' = Shanks' Leute nr 3-5, anzahl 1-3, plaetze: [[x,y],...], kopfSchutz: true
crew.zeichne(t, { art: 'jubel', ab: tJubel, ziel: kopfPunkt(ace) });               // ohne ab: jubelt sofort
crew.zeichne(t, { art: 'flucht', t0: tStart, nach: -3600, schau: [x, y] });        // rennt weg, ohne t1 mit Renn-Tempo 2400 x Massstab
crew.zeichne(t, { art: 'ruhe' });

ANGREIFER (D01, Satz 47):
const an = angreifer(b, { x: 300, y: 400, massstab: 0.45, ebene: 64 });            // nr: 5 = Bandit-Riese; Ebene UEBER Ace, damit die Klinge ueber der Schulter liegt
an.zeichne(t, { hieb: tTreffer, ziel: punktWelt(ace, 'oberarm_R', [0, 0]) });      // Abstand Angreifer-Ziel ca. 300-450 Welt-Pixel bei Massstab 0,45

DECK-CREW (E01-F03):
const ort = legeOrt(b, baueWbDeck, { teil: 'deck', zeit: 'nacht', feuer: true });
const dc = deckCrew(b, ort, { anzahl: 4, art: 'feuer' });                          // art: 'lachen' | 'feuer' | 'kreis' | 'tragen' | 'still'; ohne art nach zeit: tag->lachen, abend/nacht->feuer, morgen->still
dc.zeichne(t, { ziel: kopfPunkt(ace) });                                           // lachen, feuer, still
dc.zeichne(t, { ziel: kopfPunkt(ace), jubelAb: tKommandant });                     // kreis (E03): steht, ab jubelAb jubelt jeder versetzt
dc.zeichne(t, { t0: tStart, tempo: 250 });                                         // tragen (F01): geht von fass_weg_a nach fass_weg_b
// weitere Angaben: x, y (Mitte), massstab (0.42), plaetze: [[x, y], ...] (bei feuer: [x, y, 'sitz'|'steh']), wer: [['deck',0],['spade',1],...], ebene, kopfSchutz

MENGE (H04):
const s = schlacht(b, { x: 540, y: 400, massstab: 0.3, anzahl: 34, breite: 620, luecke: 150, ebene: 36 });   // seite: -1 = Marine links
s.zeichne(t, { t0: tStart, dauer: 4 });
const p = piratenMenge(b, { x, y, massstab: 0.3, anzahl: 36, breite: 900, tiefe: 4, ebene: 36, richtung: 1, kampf: true });
p.zeichne(t, { x, marsch, rennen, jubel, umfall });      // marineMenge(b, {...}) gleich

EINZELNE BEWEGUNGEN (nach der Grundhaltung, auch fuer Marco, Thatch, Teach):
jubelEins(fig, t, k, { hand: 'R', seed });   lachSchuetteln(fig, t, k, { seed, bauch: 'L' });   zeigKurz(fig, 'L', zielWelt, k);   kopfSenken(fig, k, { seite: 1 });

PROBE (aus code/):
export RENDER_NO_SANDBOX=1; node render/render.mjs film/aceleben01 --bild 30 --param "o=test:ace_gruppen;ohneut:1;a:deck_feuer" --aus ausgabe/aceleben01/gruppen/deck_feuer_30.png
Ansichten a: blatt, blatt_posen, bote, bote_links, spade, spade_a, flucht, angreifer, deck_lachen, deck_feuer, deck_feuer_abend, deck_kreis, deck_tragen, deck_still, menge
```

**Optionen:**

FIGUREN
- erstelleSpadeCrew(stil, { nr: 0|1|2, x, y, massstab }): 0 Vize (hellblaues Haar, Augenmaske, dunkle Jacke, rote Schaerpe), 1 Breiter (rotes Kopftuch mit Punkten, braune Weste auf nackter Brust, gruene Hose), 2 junge Frau (rotbrauner Zopf, blaues Hemd, gelbe Schaerpe, Stiefel).
- erstelleDeckCrew(stil, { nr: 0|1|2, ... }): 0 Grosser (kahl, schwarzer Vollbart, gruene Weste, lila Hose), 1 Schlanker (gelbes Kopftuch, Streifenhemd, kurze Hose), 2 Frau (dunkelvioletter Bob, rote Jacke, gruene Schaerpe).
- Posen beider Dateien: stehen, jubel (rechte Faust hoch, linke in der Huefte), jubel_l (gespiegelt), lachen_krug (Krug in der rechten Faust), zeigen, still (Kopf gesenkt).
- Gesichter (aus dem Baukasten): laecheln, lachen, neutral, ernst, wut, traurig, schreck, hohn. Gerendert: neutral, froh, ernst, lachen, wut, traurig, schreck.
- Ansicht: nur von vorn; gehen() und rennen() drehen die Figur wie bei allen Plus-Figuren.

MARINE-BOTE marineBote(b, { x, y, massstab, ebene, nr (3), richtung (1 | -1), brief, name, seed })
- zeichne(t, { salut, reichen, nimmt, ziel, schau, schreck, von, fertig })
- Zustaende: steht ernst, gruesst, reicht den Brief, Brief weg, Schreck (Vorrat).

SPADE-CREW spadeCrew(b, { x, y, massstab, abstand, ebene, weg ('B' | 'A'), anzahl (1-3), plaetze, kopfSchutz, seed })
- zeichne(t, { art: 'jubel' | 'ruhe' | 'flucht', ab, ziel, t0, t1, nach, schau, fertig })

ANGREIFER angreifer(b, { x, y, massstab, ebene, nr (5), name, seed })
- zeichne(t, { hieb, ziel, fertig })
- Zustaende: droht, holt aus (hieb - 0,5 bis - 0,2), Hieb (0,15 s vor bis 0,14 s nach hieb), Schreck (ab hieb + 0,3). Ohne hieb droht er nur.

DECK-CREW deckCrew(b, ort, { anzahl (1-6, Standard 4), art, zeit, x, y, massstab, plaetze, wer, ebene, kopfSchutz, seed, kisteFarbe })
- art: 'lachen' (Rollen: zeigt, haelt den Bauch, lacht), 'feuer' (sitzt oder steht, Kruege, Prost alle 4,2 s), 'kreis' (schaut zum Ziel, jubelt ab jubelAb), 'tragen', 'still' (Kopf gesenkt, schaut alle 6 s kurz auf).
- zeit: 'tag' -> lachen, 'abend' und 'nacht' -> feuer, 'morgen' -> still.
- zeichne(t, { ziel, jubelAb, t0, tempo, fertig })
- Besetzung wer: Standard [['deck',0],['deck',1],['deck',2],['spade',1],['spade',2],['spade',0]]; auch ['shanks', nr] geht.

MENGEN
- piratenMenge(b, { x, y, massstab, anzahl, breite, tiefe, ebene, seed, richtung, kampf (true | false) })
- marineMenge(b, { gleiche Angaben })
- zeichne(t, { x, marsch, rennen, jubel, zeigen, umfall, umfallAnteil, umfallRichtung })
- schlacht(b, { x, y, massstab, anzahl, breite, luecke, tiefe, ebene, seite (1 | -1), seed }), zeichne(t, { t0, dauer })
- Piraten: 10 Varianten (Kopftuch, Hut, Haar, Glatze, langes Haar; Westen und Hemden).

TAGESZEITEN: Die Gruppen haben keine eigene Tageszeit. Auf dem Deck liegen sie unter dem Nachtschleier des Orts (geprueft bei tag, abend, nacht, morgen).

**Maße und Anker:**

HOEHE BEI MASSSTAB 1 (aus der Formel des Dorf-Baukastens hoehe x 850, nicht einzeln nachgemessen):
- spade_vize (nr 0) 1,86 m = 1581 px; spade_breit (nr 1) 1,90 m = 1615 px; spade_zopf (nr 2) 1,70 m = 1445 px
- deck_gross (nr 0) 2,08 m = 1768 px; deck_schlank (nr 1) 1,76 m = 1496 px; deck_frau (nr 2) 1,74 m = 1479 px
- Bote = Marine nr 3, Angreifer = Bandit nr 5 (2,0 m): Masse der vorhandenen Dateien.

FILM-MASSSTAB (so gerendert):
- Bote und Angreifer 0,45 (wie Ace auf dem Deck).
- Spade-Crew Standard 0,42 (Probe 0,5).
- Deck-Crew Standard 0,42; nach hinten kleiner: massstab x (1 - (y - Boden) x 0,0009).
- Mengen 0,3.

BODEN: y = 400 (Deck N4 und Probe). Wurzel der Figur = Standpunkt zwischen den Fuessen.

EBENEN:
- Bote 58, Angreifer 56 als Standard (in der Probe 64, also ueber Ace).
- Spade-Crew 46 (46,3-46,9 je Figur).
- Deck-Crew hinten 31,05-31,8, vorn (y < Boden + 10) 46-48; eigene Sitzkiste 0,2 darunter, Fass 0,3 darunter.
- Mengen 36, Marine der Schlacht 36,2.

PLAETZE DER DECK-CREW (x, y relativ zur Mitte; y ueber dem Boden):
- lachen und still, Mitte = anker.mitte.x + 60: lachen [-350,40] [340,48] [-545,58] [535,60] [-740,44] [730,46]; still fast gleich. Die Mitte bleibt frei fuer die Hauptfigur.
- kreis, Mitte = anker.mitte [540,400]: [-340,14] [350,18] [-180,56] [190,60] [-500,40] [500,44].
- feuer, Mitte = anker.feuer [1380,400]: [400,54] sitzt, [0,76] steht, [-370,62] steht, [290,84] steht, [-700,44] sitzt, [-900,52] steht.
- tragen: Start bei anker.fass_weg_a [-300,460], Abstand 330 nach hinten, Ziel fass_weg_b [1300,460], Tempo 250 px/s.

ANGREIFER: Die Saebelhand bleibt etwa 400 Figur-Pixel vor dem Ziel, die Klinge liegt im Treffer genau ueber dem Ziel. Guter Abstand in der Probe: Angreifer x 300, Ziel (Aces Schulter) bei etwa x 640, Massstab 0,45.

BOTE: Ohne ziel reicht die Hand 0,74 Armlaengen nach vorn und leicht unter Schulterhoehe. Der Brief ist 124 x 168 Figur-Pixel, Griff = Mitte der Unterkante.

SCHLACHT: Piraten bei x - (breite + luecke)/2, Marine bei x + (breite + luecke)/2; beide ruecken bis 45 % der Dauer zusammen, ab 40 % faellt die vordere Reihe (umfallAnteil 0,4).

**Bilder:**

- anime_tusche_plus/code/ausgabe/aceleben01/gruppen/blatt_30.png
- anime_tusche_plus/code/ausgabe/aceleben01/gruppen/blatt_posen_30.png
- anime_tusche_plus/code/ausgabe/aceleben01/gruppen/bote_30.png
- anime_tusche_plus/code/ausgabe/aceleben01/gruppen/bote_60.png
- anime_tusche_plus/code/ausgabe/aceleben01/gruppen/bote_125.png
- anime_tusche_plus/code/ausgabe/aceleben01/gruppen/bote_links_30.png
- anime_tusche_plus/code/ausgabe/aceleben01/gruppen/bote_links_60.png
- anime_tusche_plus/code/ausgabe/aceleben01/gruppen/spade_30.png
- anime_tusche_plus/code/ausgabe/aceleben01/gruppen/spade_60.png
- anime_tusche_plus/code/ausgabe/aceleben01/gruppen/spade_a_30.png
- anime_tusche_plus/code/ausgabe/aceleben01/gruppen/flucht_30.png
- anime_tusche_plus/code/ausgabe/aceleben01/gruppen/flucht_45.png
- anime_tusche_plus/code/ausgabe/aceleben01/gruppen/flucht_60.png
- anime_tusche_plus/code/ausgabe/aceleben01/gruppen/angreifer_30.png
- anime_tusche_plus/code/ausgabe/aceleben01/gruppen/angreifer_40.png
- anime_tusche_plus/code/ausgabe/aceleben01/gruppen/angreifer_41.png
- anime_tusche_plus/code/ausgabe/aceleben01/gruppen/angreifer_42.png
- anime_tusche_plus/code/ausgabe/aceleben01/gruppen/angreifer_60.png
- anime_tusche_plus/code/ausgabe/aceleben01/gruppen/deck_lachen_30.png
- anime_tusche_plus/code/ausgabe/aceleben01/gruppen/deck_lachen_60.png
- anime_tusche_plus/code/ausgabe/aceleben01/gruppen/deck_lachen_90.png
- anime_tusche_plus/code/ausgabe/aceleben01/gruppen/deck_feuer_30.png
- anime_tusche_plus/code/ausgabe/aceleben01/gruppen/deck_feuer_60.png
- anime_tusche_plus/code/ausgabe/aceleben01/gruppen/deck_feuer_90.png
- anime_tusche_plus/code/ausgabe/aceleben01/gruppen/deck_feuer_120.png
- anime_tusche_plus/code/ausgabe/aceleben01/gruppen/deck_feuer_abend_75.png
- anime_tusche_plus/code/ausgabe/aceleben01/gruppen/deck_kreis_30.png
- anime_tusche_plus/code/ausgabe/aceleben01/gruppen/deck_kreis_60.png
- anime_tusche_plus/code/ausgabe/aceleben01/gruppen/deck_kreis_75.png
- anime_tusche_plus/code/ausgabe/aceleben01/gruppen/deck_tragen_30.png
- anime_tusche_plus/code/ausgabe/aceleben01/gruppen/deck_tragen_60.png
- anime_tusche_plus/code/ausgabe/aceleben01/gruppen/deck_tragen_150.png
- anime_tusche_plus/code/ausgabe/aceleben01/gruppen/deck_still_30.png
- anime_tusche_plus/code/ausgabe/aceleben01/gruppen/deck_still_60.png
- anime_tusche_plus/code/ausgabe/aceleben01/gruppen/menge_30.png
- anime_tusche_plus/code/ausgabe/aceleben01/gruppen/menge_60.png
- anime_tusche_plus/code/ausgabe/aceleben01/gruppen/menge_100.png
- anime-aceleben01/blaetter/gruppen_deckcrew.png
- anime-aceleben01/blaetter/gruppen_spade_menge.png

**Abweichungen vom Plan:**

- Kein eigenes figur_marinebote_plus.js: Der Bote ist erstelleMarine (nr 3). Das Gewehr laesst sich nicht per Option abschalten; die Hilfe setzt je Bild nach der Grundhaltung zustand.waffe = null und haengt den rechten Arm. Der Saebel an der Huefte bleibt (gehoert zur Uniform).
- Bote mit richtung: -1 wird NICHT gespiegelt (sonst steht MARINE auf der Muetze spiegelverkehrt). Stattdessen traegt die rechte Hand den Brief und die linke gruesst.
- Beide Crew-Dateien bauen auf hilf_dorf_plus.js (baueMensch), nicht auf hilf_mensch_plus.js wie im Steckbrief vorgeschlagen. Grund: eingebaute Requisiten (Krug, Saebel) und gleiche Bedienung wie figur_shankscrew_plus.js. figur_deckcrew_plus.js nutzt crewSpezi() aus figur_spadecrew_plus.js.
- Piraten-Menge: keine neue flach2d-Datei. erstelleMenge (hilf_menge_plus.js) nimmt ein Aussehen als drittes Argument; das Aussehen PIRATEN_ART liegt in hilf_ace_gruppen.js. mengeStell aus ruffyleben01 gibt es in aceleben01 nicht und ist in der Hilfe nachgebaut.
- Menge: Der Saebel zeigt in hilf_menge_plus.js immer in Richtung des Unterarms. Bei haengenden Armen zeigt er nach unten. Darum laeuft die Schlacht mit jubel 0,85-1 (Arme und Saebel hoch, Kampfschrei) und boese: true statt mit zeigen: 1.
- Angreifer: Die Pose 'drohen' des Banditen haelt den Saebel immer rechts. Die Hilfe setzt den Saebel in die Hand auf der Seite des Ziels (Z.prop / Z.propW), damit kein Arm den Koerper kreuzt.
- F01 Faesser: erstelleFass (schiffe_plus.js) ist ein schwimmendes Fass und nicht tragbar. Die Hilfe zeichnet ein eigenes kleines Fass. Es liegt auf der hinteren Schulter (Ebene knapp unter der Figur), nicht vor dem Bauch.
- Deck-Crew am Feuer: Nicht alle sitzen. Links und rechts neben der Schale sitzen die Hauptfiguren (am_feuer_l, am_feuer_r), links davon stehen Kiste und Mast. Darum sitzt in der Grundaufstellung einer rechts aussen auf eigener Kiste, die anderen stehen in zweiter Reihe (hinter dem Feuer, zwischen Kiste und Mast, hinter dem rechten Platz). Die Anker crew_l und crew_r des Orts nutze ich nicht, weil dort ein Stehender fast ganz hinter dem Sitzenden verschwindet.
- Deck-Crew steht in der Grundaufstellung HINTER den Dingen des Decks (y >= Boden + 10, Ebene 31,05-31,8, Schatten auf 30,5), nicht auf Ebene 50-71 wie in der Regel der Ort-Datei. So verdeckt sie keine Hauptfigur, und Kiste, Feuer und Sitz liegen davor.
- Lachen und Zeigen: statt zeigen() aus bewegung_plus eine eigene zeigKurz() mit angewinkeltem Arm. Der gestreckte Arm lief sonst hinter Ace durch.
- Probe: Flucht und Angreifer haben mehr als zwei Bilder (flucht 30/45/60, angreifer 30/40/41/42/60), weil der Hieb nur 0,3 Sekunden dauert.

**Offen:**

- Entscheidung fuer Ali: Spade-Crew Weg B (eigene Figuren, Standard) oder Weg A (Shanks' Leute nr 3-5, wie im Bauplan vorgeschlagen)? Beide stehen nebeneinander im Blatt gruppen_spade_menge.png (oben links B, oben rechts A). Umschalten: spadeCrew(b, { weg: 'A' }).
- Flammen an Aces Schulter beim Hieb (D01) und der brennende Brief (D02) gehoeren nicht zu diesem Paket. Die Hilfe liefert nur Hieb, Klinge ueber dem Ziel und Schreck. Der eigene Brief der Hilfe kann nicht brennen; fuer das Brennen den Brief D6 (erstelleBrief aus dinge_ace_plus.js) als brief: uebergeben. Das habe ich nicht geprueft.
- Am Feuer hebt der Mann hinter der Schale den Krug nach bildlinks. Sitzt dort eine Hauptfigur mit Hut (am_feuer_l), verschwindet der Krug kurz hinter dem Hut. Loesung in der Szene: eigenen Platz geben (plaetze) oder den Mann weglassen (wer).
- Bei 5-6 Leuten und Zoom 1 stehen die aeusseren Plaetze am Bildrand oder daneben (lachen, still: bis +-740). Die Szene braucht dann einen weiteren Ausschnitt (Probe: Zoom 0,82-0,9) oder eigene plaetze.
- Die Flucht nutzt rennen() aus bewegung_plus unveraendert. Beide Faeuste liegen dabei vor der Brust. Das ist die Renn-Haltung des Motors, nicht von mir geaendert.
- Marco, Thatch und Teach stellt die Szene selbst dazu. Fuer sie sind jubelEins, lachSchuetteln, zeigKurz und kopfSenken gedacht; mit diesen drei Figuren habe ich sie nicht gerendert.
- Bei richtung: -1 gruesst der Bote mit der linken Hand. Das ist gewollt (nichts wird gespiegelt), aber formal kein rechter Gruss.

## luecken_orte

Die Lücken aus Abschnitt 7 von orte_neu.md sind geschlossen. Jede hat ein Vorher-Bild und mindestens ein Nachher-Bild, alle als Einzelbild (PREVIEW) gerendert und angesehen. Im Browser gab es keine Fehlermeldung.

Neu geschrieben (2 Dateien): ace_zusatz.js (Bausteine) und _luecken.js (Probe-Bühne).

Geändert (8 vorhandene Ort-Dateien, nur in film/aceleben01/orte/, keine der neuen Orte N1 bis N6):
- treppe_grab.js: opt.ace legt Aces Hut auf den Grabstein, hängt den Dolch daran und stellt zwei Sake-Schalen davor. Die dritte kommt mit schale3 oder setzeSchale3.
- gefaengnis.js (Zelle): gefangener: false nimmt den gemalten Gefangenen weg, staub: true bringt Staub in den Lichtstrahl. Neue Anker.
- corvo_berg.js: Klippe mit marine (drei Marine-Schiffe am Horizont, Suchlichter) und sonne: [t0, t1] (Sonne sinkt). zusatz: true baut nur diese Zusätze als Überlagerung für den Faden klippeAce. Hütte mit schild: true (Holzschild mit dem geschnitzten Markenzeichen über der Tür).
- muellberg_schuppen.js: schatten: 'ruhig' (drei ruhige Männer-Schatten) oder 'leer'.
- meer.js: gewitter, blitz, breite, tief.
- wueste.js: Anker mitte, links, rechts.
- marineford.js (Bucht): schiffe: false, Anker wasser und kai_rand.
- strahlen.js: Farbe orange.

Alte Aufrufe bleiben gleich: Für 12 Fälle ohne neue Option (Grab, Zelle, Klippe, Hütte, Wald, Schuppen, Meer Abend, Meer Sturm, Meer weit, Wüste, Bucht, Strahlen) habe ich Bild 60 nach den Änderungen neu gerendert. Jede Datei ist Byte für Byte gleich mit dem Vorher-Bild.

Vier Bilder für Ali liegen in blaetter/: Grab, Zelle, Schuppen-Schatten, dazu ein Blatt mit Klippe (Schiffe, Sonne), Gewitter und Schild.

Nicht geprüft: Bewegung als Clip. Ich habe nur Einzelbilder gesehen (Sonne an zwei Zeitpunkten, Laub an drei, Blitz an einem). Die Aufrufe für N1 bis N6, dressrosa.js und fuschia_hafen.js habe ich aus den Dateiköpfen abgeschrieben, nicht gerendert.

Memory: nichts daraus verwendet, keine Anweisungen darin gefunden.

**Dateien:**

- anime_tusche_plus/code/film/aceleben01/orte/ace_zusatz.js
- anime_tusche_plus/code/film/aceleben01/szenen/_luecken.js

**Aufruf:**

```js
IMPORTE (in einer Szene unter film/aceleben01/szenen/):
import { legeOrt, kamera } from './hilf_plus.js';
import { klippeAce } from './hilf_ace_faeden.js';
import { baue as baueCorvo } from '../orte/corvo_berg.js';
import { baue as baueGrab } from '../orte/treppe_grab.js';
import { baue as baueGefaengnis } from '../orte/gefaengnis.js';
import { baue as baueSchuppen } from '../orte/muellberg_schuppen.js';
import { baue as baueMeer } from '../orte/meer.js';
import { baue as baueWueste } from '../orte/wueste.js';
import { baue as baueMarineford } from '../orte/marineford.js';
import { baue as baueStrahlen } from '../orte/strahlen.js';
import { baueLaub, erstelleAceDolch, erstelleSakeSchale } from '../orte/ace_zusatz.js';
Je Bild immer: ort.zeichne(t). Alle Zeiten in den Optionen sind die Zeit, die ort.zeichne(t) bekommt.

VON MIR GEBAUT UND GERENDERT (Lücken):
A02  mit Faden:  const kl = klippeAce(b, { besetzung: 'ace' }); const z = legeOrt(b, baueCorvo, { teil: 'klippe', zusatz: true, marine: true });  je Bild: kl.zeichne(t); z.zeichne(t);
     ohne Faden: legeOrt(b, baueCorvo, { teil: 'klippe', marine: true })      // marine auch: Sekunde (ab dann zu sehen) oder { ab, licht, farbe, schiffe: [{ x, massstab, richtung, fahrt }] }
B01  legeOrt(b, baueCorvo, { teil: 'huette', schild: true })  (Anker schild [1750, 1147])  und  legeOrt(b, baueCorvo, { teil: 'wald' })
B02  mit Faden:  const kl = klippeAce(b, { besetzung: 'ace_garp' }); const z = legeOrt(b, baueCorvo, { teil: 'klippe', zusatz: true, sonne: [t0, t1] });  je Bild: kl.zeichne(t); z.zeichne(t);
     ohne Faden: legeOrt(b, baueCorvo, { teil: 'klippe', sonne: [t0, t1], sonneHub: 240 })
B04  Orte wie bisher ({ teil: 'huette' } / 'wald' / 'schlucht'), dazu einmal:  const laub = legeOrt(b, baueLaub, { zeiten: [t0, t1, t2, t3] });
     je Bild NACH kamera(b, t, …):  laub.zeichne(t);     // grün ab t0, gelb ab t1, rot ab t2, Ende t3. Hinter die Figuren: ebene: 58
B05  legeOrt(b, baueSchuppen, { teil: 'schatten', schatten: 'ruhig' })   // oder schatten: 'leer' (nur Wand) oder ohne Option (alte Faust und hängender Junge)
     danach legeOrt(b, baueSchuppen, { teil: 'innen', bruch: t })
C05  klippeAce(b, { besetzung: 'ace_ruffy' })  (keine Lücke; bei Bedarf Zusatz wie A02/B02)
F04  legeOrt(b, baueMeer, { zeit: 'abend', gewitter: true, blitz: [tA, tB], blitz_x: 760, tief: true })      // breite: 6000 für eine echte Kamerafahrt
G01  legeOrt(b, baueMeer, { zeit: 'sturm', blitz: [tA, tB], blitz_x: 620 })      // blitz baut die Wolkenbank mit
G02  legeOrt(b, baueWueste, {})   // neue Anker mitte [540,380], links [240,380], rechts [840,380]
H01  legeOrt(b, baueGefaengnis, { teil: 'zelle', stock: 'blau', gefangener: false, staub: true })   // Probe: Jinbe x 250, Ace am Anker licht (x 630), Garp x 1090, Kamera x 700, y 1020, Zoom 0.8
H03/I01  legeOrt(b, baueMarineford, { teil: 'bucht', schiffe: false })   // freie Wasserfläche am Anker wasser [1200, 600] für Schiff S1, S4 und die Fontäne
I05 (nur Ausweich)  legeOrt(b, baueStrahlen, { farbe: 'orange' })
I06  const ort = legeOrt(b, baueGrab, { teil: 'grab', ace: true, schale3: tAbstellen });   // zwei Schalen stehen, die dritte ist ab tAbstellen da (oder ort.setzeSchale3(true)). Alle drei sofort: schalen: 3
     Anker: hut, dolch, schale_1, schale_2, schale_3, schalen, stein_oben. Sabo am Anker vor_grab [600, 400].

ALLE 40 SZENEN (Ort-Aufruf; "N" = neuer Ort eines anderen Helfers, Aufruf aus dessen Dateikopf abgeschrieben, von mir NICHT gerendert):
A01, I07  N1 stadt_am_berg.js  { teil: 'gasse' }  (dazu katzeFlieht: t, kistenStoss: t)
A02  siehe oben        A03  N2 geburtsinsel.js  { teil: 'zimmer', striche: 20 }
B01, B02, B04, B05  siehe oben        B03  baueCorvo { teil: 'baumhaus' }
B05 draußen, C02  N3 muellberg_brand.js  { feuer: 0, zeit: 'abend' }        C03  N3  { feuer: 1, zeit: 'nacht' }
C01  baueCorvo { teil: 'lichtung' }  (Anker stumpf_oben [540, 560])
C04  baueMeer { stadt: true, saeule: true }; Satz 38: klippeAce oder baueCorvo { teil: 'klippe' }
C05  siehe oben        C06  baueMeer {} und fuschia_hafen.js { zeit: 'tag' }, Anker strand [-200, 400]
D01, D02  baueMeer {}  (mit tief: true, wenn der Zoom unter 0,6 geht)
D03  N6 felsinsel.js  { zeit: 'tag', zyklus: [t0, 0.8], naechte: 5, ende: 'abend', dampf: [tA, tB] }        D04  N6  { zeit: 'abend' }
E01  N4 whitebeard_deck.js  { teil: 'deck', nacht: [t0, t1], striche: [t0, t1, n0, n1] }
E02  N4 { teil: 'deck', zeit: 'abend', feuer: true }        E03  N4 { teil: 'deck' }, dann { teil: 'segel' }
E04  N4 { teil: 'deck', zeit: 'nacht', feuer: true }        F01  N4 { teil: 'deck' }
F02  N4 { teil: 'deck' }, dann { teil: 'wand', nebel: 0.6 }, dann baueMeer { zeit: 'nacht' }
F03  N4 { teil: 'deck', zeit: 'morgen', halbmast: true }        F04  N4 { teil: 'bordwand', zeit: 'abend' }, dann Meer siehe oben
G01, G02  siehe oben        G03  N5 banaro.js  { teil: 'ruine' }
H01  siehe oben        H02  baueMarineford { teil: 'geruest' } (Menge unten: { teil: 'platz' }); Erinnerungsbild N2 { teil: 'aussen' }
H03  baueMarineford { teil: 'bucht', schiffe: false } und { teil: 'geruest' }        H04  { teil: 'platz' } und { teil: 'geruest' }
I01  { teil: 'geruest' }, { teil: 'platz' }, { teil: 'bucht', schiffe: false }        I02, I03, I04  { teil: 'ruinen' }
I05  dressrosa.js { teil: 'arena' }        I06  siehe oben

PROBE: cd /home/user/warum-du-so-denkst-videos/anime_tusche_plus/code && export RENDER_NO_SANDBOX=1 && node render/render.mjs film/aceleben01 --bild 60 --param "o=test:luecken;ohneut:1;q:PREVIEW;fall:grab" --aus ausgabe/aceleben01/luecken_orte/x.png
Fälle: grab, grab_nah, grab_schalen, grab_regen, zelle, zelle_fenster, klippe_marine, klippe_sonne, klippe_zusatz_ace, klippe_zusatz_garp, huette, huette_schild, laub, schuppen_ruhig, schuppen_leer, meer_gewitter, meer_sturm_blitz, meer_breit, meer_breit_weit, wueste, bucht, strahlen_orange und je ein *_vorher.
```

**Optionen:**

treppe_grab.js (teil 'grab'): ace: true | schalen: 2 (Standard) oder 3 | schale3: Sekunde, ab der die dritte Schale steht | massstab: 0.46 (Größe von Hut, Dolch, Schalen = Film-Maßstab von Ace) | hut: false, dolch: false (einzeln weglassen) | staub: 0…1 (Staub auf dem Hut) | mehr.setzeSchale3(an). Mit ace ist der Hügel hinter dem Grab tiefer gefüllt (für die Nahaufnahme).
gefaengnis.js (teil 'zelle'): gefangener: false | staub: true.
corvo_berg.js: klippe: marine: true | Sekunde | { ab, licht 0…1, farbe, schiffe: [{ x, massstab, richtung, fahrt, farbe }] } · sonne: [t0, t1] · sonneHub: 240 · zusatz: true (nur Zusätze, für klippeAce). huette: schild: true.
muellberg_schuppen.js (teil 'schatten'): schatten: 'faust' (Standard, alt) | 'ruhig' | 'leer' · schattenX: 555 · schattenGroesse: 0.64 · schattenAbstand: 300.
meer.js: gewitter: true · gewitterFarbe: 0x… · blitz: [t, …] (auch 'a,b' als Text) · blitz_x: 760 · blitz_streu: 260 · breite: Zahl über 2000 · tief: true.
marineford.js (teil 'bucht'): schiffe: false.
strahlen.js: farbe: 'orange'.
ace_zusatz.js:
- baueLaub(b, { zeiten: [t0,t1,t2,t3], n: 30, groesse: 56, fall: 190, farben, ebene: 86, parallaxe: 1.1, folge: false + bereich, seed }) → mehr.stufe(t) 0…3.
- erstelleAceDolch(stil, { x, y, massstab }): zustand rot, kordel; punkte griff, oese, spitze, boden, mitte.
- erstelleSakeSchale(stil, { x, y, massstab }): zustand fuell, neigen; punkte griff = boden, rand, mitte.
- Bausteine für Orte: grabBeigaben, sonneSinkt, marineFern, gewitter (dazu luft: 170, hoehe: 330, blitzRand, schein), schattenLeute, staubImLicht.

**Maße und Anker:**

Grab (treppe_grab.js, teil 'grab'): boden 400. Anker: grab [300, 438], vor_grab [600, 400], stein_oben [300, 1026] (immer da); mit ace: hut [296, 1066], dolch [357, 939], schale_1 [208, 398], schale_2 [300, 398], schale_3 [392, 398], schalen [300, 398]. Dinge auf Ebene 28 (vor dem Grab auf 26, hinter Figuren ab 60). Hut-Maßstab 0.46 × 1.063, Schale 0.62 × 0.46 (Radius 52 bei Maßstab 1), Dolch 0.4 × 0.46 (340 hoch bei Maßstab 1, mit Kordel 470). Nah auf Hut und Dolch: Kamera x 316, y 916, Zoom 2.1.
Zelle (gefaengnis.js): boden 400, Zelle x 0 … 1400. Anker: zelle_mitte = mitte [700, 400], pritsche [360, 530], gitter = zellengitter [1400, 400], fenster [700, 1390], licht [630, 400], fackel_l [200, 978], fackel_r [1300, 978]. Staub auf Ebene 41. Probe mit drei Figuren: Kamera x 700, y 1020, Zoom 0.8, alle Maßstab 0.36.
Klippe (corvo_berg.js): boden 400, breite 3400. Anker: rand [540, 400], sonne [640, 880] (Endlage, Radius 150), horizont [540, 980], marine [600, 980]. Schiffe auf Ebene 11, Parallaxe 0.25, bei x 170, 600, 950 mit Maßstab 0.054, 0.038, 0.046 (Schiff S4 'fern', je etwa 130 bis 190 px lang). Überlagerung zusatz: Himmel und Sonne auf Ebene 1 (unter den Wolken auf Ebene 3).
Hütte: Anker schild [1750, 1147], Brett 330 × 124, Zeichen 190 breit. huette_tuer [1750, 535].
Schuppen (teil 'schatten'): boden 400, helle Wand x −100 … 1380, y 480 … 1480. Schatten: Fußlinie y 470, Mitte x 555, Abstand 300. Höhen etwa 600 (links, Säbel bis 615), 720 (Mitte mit Hut), 490 (rechts). Passt bei Kamera x 540, y 980, Zoom 1.
Meer (meer.js): boden 330, breite 2000 (oder opt.breite), Horizont y 1000. Wolkenbank auf Ebene 8, Parallaxe 0.25, Bauch 170 px über dem Horizont, 330 hoch. Anker blitz = Fußpunkt des ersten Blitzes am Horizont (Lage in der Schicht mit Parallaxe 0.25).
Wüste: boden 380, breite 1700. Anker mitte [540, 380], links [240, 380], rechts [840, 380]. Probe: Ace x 720, Ruffy x 360, Maßstab 0.46.
Marineford Bucht: boden 400. Anker kai [700, 400], kai_rand [1200, 400], wasser [1200, 600], bucht [1200, 500], schiff [1500, 740]. Das Wasser ist nur ein Band von etwa y 420 bis 700 (Ebene 24, Parallaxe 0.9), davor die Kaimauer (Ebene 32).
Laub: Ebene 86, Parallaxe 1.1, Feld = Bild + 300 px, folgt b.kamera.

**Bilder:**

- anime-aceleben01/blaetter/luecken_orte_grab.png
- anime-aceleben01/blaetter/luecken_orte_zelle.png
- anime-aceleben01/blaetter/luecken_orte_schuppen_schatten.png
- anime-aceleben01/blaetter/luecken_orte_klippe_meer_huette.png
- anime_tusche_plus/code/ausgabe/aceleben01/luecken_orte/grab_vorher.png
- anime_tusche_plus/code/ausgabe/aceleben01/luecken_orte/grab_nachher.png
- anime_tusche_plus/code/ausgabe/aceleben01/luecken_orte/grab_nachher_3schalen.png
- anime_tusche_plus/code/ausgabe/aceleben01/luecken_orte/grab_nah.png
- anime_tusche_plus/code/ausgabe/aceleben01/luecken_orte/grab_schalen.png
- anime_tusche_plus/code/ausgabe/aceleben01/luecken_orte/grab_regen.png
- anime_tusche_plus/code/ausgabe/aceleben01/luecken_orte/zelle_vorher.png
- anime_tusche_plus/code/ausgabe/aceleben01/luecken_orte/zelle_nachher.png
- anime_tusche_plus/code/ausgabe/aceleben01/luecken_orte/zelle_fenster.png
- anime_tusche_plus/code/ausgabe/aceleben01/luecken_orte/klippe_vorher.png
- anime_tusche_plus/code/ausgabe/aceleben01/luecken_orte/klippe_marine.png
- anime_tusche_plus/code/ausgabe/aceleben01/luecken_orte/klippe_sonne_a.png
- anime_tusche_plus/code/ausgabe/aceleben01/luecken_orte/klippe_sonne_b.png
- anime_tusche_plus/code/ausgabe/aceleben01/luecken_orte/klippe_zusatz_ace.png
- anime_tusche_plus/code/ausgabe/aceleben01/luecken_orte/klippe_zusatz_garp_a.png
- anime_tusche_plus/code/ausgabe/aceleben01/luecken_orte/klippe_zusatz_garp_b.png
- anime_tusche_plus/code/ausgabe/aceleben01/luecken_orte/huette_vorher.png
- anime_tusche_plus/code/ausgabe/aceleben01/luecken_orte/huette_nachher.png
- anime_tusche_plus/code/ausgabe/aceleben01/luecken_orte/huette_schild.png
- anime_tusche_plus/code/ausgabe/aceleben01/luecken_orte/wald_vorher.png
- anime_tusche_plus/code/ausgabe/aceleben01/luecken_orte/laub_1.png
- anime_tusche_plus/code/ausgabe/aceleben01/luecken_orte/laub_2.png
- anime_tusche_plus/code/ausgabe/aceleben01/luecken_orte/laub_3.png
- anime_tusche_plus/code/ausgabe/aceleben01/luecken_orte/schuppen_vorher.png
- anime_tusche_plus/code/ausgabe/aceleben01/luecken_orte/schuppen_ruhig.png
- anime_tusche_plus/code/ausgabe/aceleben01/luecken_orte/schuppen_leer.png
- anime_tusche_plus/code/ausgabe/aceleben01/luecken_orte/meer_abend_vorher.png
- anime_tusche_plus/code/ausgabe/aceleben01/luecken_orte/meer_sturm_vorher.png
- anime_tusche_plus/code/ausgabe/aceleben01/luecken_orte/meer_weit_vorher.png
- anime_tusche_plus/code/ausgabe/aceleben01/luecken_orte/meer_gewitter.png
- anime_tusche_plus/code/ausgabe/aceleben01/luecken_orte/meer_gewitter_blitz.png
- anime_tusche_plus/code/ausgabe/aceleben01/luecken_orte/meer_sturm_blitz.png
- anime_tusche_plus/code/ausgabe/aceleben01/luecken_orte/meer_breit.png
- anime_tusche_plus/code/ausgabe/aceleben01/luecken_orte/meer_breit_weit.png
- anime_tusche_plus/code/ausgabe/aceleben01/luecken_orte/wueste_vorher.png
- anime_tusche_plus/code/ausgabe/aceleben01/luecken_orte/wueste_nachher.png
- anime_tusche_plus/code/ausgabe/aceleben01/luecken_orte/bucht_vorher.png
- anime_tusche_plus/code/ausgabe/aceleben01/luecken_orte/bucht_nachher.png
- anime_tusche_plus/code/ausgabe/aceleben01/luecken_orte/strahlen_vorher.png
- anime_tusche_plus/code/ausgabe/aceleben01/luecken_orte/strahlen_orange.png

**Abweichungen vom Plan:**

- Grab: Die Bodenhöhe ist 400, nicht 300 wie in Tabelle 7.6 (so stand es schon in code_pruefung.md).
- Klippe: Der Faden klippeAce reicht keine Optionen an den Ort durch. Darum gibt es zusatz: true als zweiten kleinen Ort, der über die fertige Klippe gelegt wird. hilf_ace_faeden.js habe ich nicht geändert.
- Marine-Schiffe und sinkende Sonne sind jetzt Optionen des Orts, nicht Sache der Szene, wie 7.5 es vorsah. Das Schiff ist trotzdem das fertige S4 'fern'.
- Laub: wie im Bauplan als Effekt, aber als eigener kleiner Ort baueLaub in ace_zusatz.js. corvo_berg.js wurde dafür nicht geändert. baueLaub muss nach kamera() gezeichnet werden.
- Schuppen: 7.5 schlug ruhige Schatten im Teil 'innen' vor. Ich habe sie im Teil 'schatten' gebaut (gleiche helle Wand), als Option neben der alten Faust.
- Meer: Bei gewitter verdeckt die Wolkenbank am Abend die obere Hälfte der Sonne. Die Bank schwebt über dem Horizont, darunter bleibt ein heller Streifen. Der Blitz hat einen dunklen Saum, sonst wäre er vor dem hellen Abendhimmel nicht zu sehen.
- Meer: zusätzlich tief: true gebaut (stand nicht im Plan). Ohne diese Option bleibt bei Zoom 0,56 unten ein heller Streifen, wie bisher.
- Marineford: Die Fontäne für H03 ist nicht im Ort. Der Ort gibt nur den Anker wasser und schiffe: false. Die Fontäne bleibt ein Effekt der Szene (platsch in hilf_ace.js).
- dressrosa.js, teil 'arena': Der Dateikopf nennt podest [540, 560]. Der Code gibt in der normalen Ansicht podest [400, 640] und truhe [795, 668] zurück. Nur am Code gesehen, nicht gerendert, nicht geändert.
- Die geänderten Orte importieren jetzt ace_zusatz.js. Diese Datei importiert /flach2d/dinge_ace_plus.js (Hut) und /flach2d/schiffe_ace_plus.js (Schiff S4). Werden diese Dateien umbenannt, laden Grab, Zelle, Corvo, Schuppen und Meer nicht mehr.

**Offen:**

- Ali muss für B05 entscheiden: alte Schattenwand (Faust und hängender Junge) oder die neuen ruhigen Schatten. Probebild: /home/user/warum-du-so-denkst-videos/anime-aceleben01/blaetter/luecken_orte_schuppen_schatten.png
- Wolkenschatten (Roger in A02 und C06, Whitebeard in D02), Schatten des Marine-Chefs und die Piraten-Menge für H04 fehlen weiter. Sie gehören nicht zu diesem Paket.
- Hut, Dolch und Schalen am Grab nehmen den Farbton des Orts nicht an. Bei regen: 1 bleibt der Hut kräftig orange (zu sehen in grab_regen.png). Für I06 bei Tag stört es nicht.
- Die dritte Schale erscheint hart zur Zeit schale3. Die Szene muss Sabos Hand in diesem Bild dort haben (Anker schale_3 [392, 398]).
- Bewegung nur an Einzelbildern geprüft, kein Clip: Sinken der Sonne, Schwenken der Suchlichter, Ziehen der Wolkenbank, Flackern des Blitzes (0,35 s), Wiegen der Schatten, Fallen des Laubs.
- Die Suchlichter der Marine-Schiffe sind vor dem hellen Abendhimmel nur schwach zu sehen. Stärker geht es über marine: { licht: 1, farbe } oder eine Nahaufnahme.
- Laub liegt auf Ebene 86 vor den Figuren. Einzelne Blätter ziehen über Gesichter. Wer das nicht will, setzt ebene: 58.
- In der Probe der Zelle hat Ace die Pose 'knien_ketten' nicht sichtbar eingenommen (er steht). Das betrifft die Szene, nicht den Ort. Den Posennamen an der Figur prüfen.
- BAUTEILE.md und der Orte-Katalog nennen die neuen Optionen noch nicht. Ich durfte diese Dateien nicht ändern.
- meer.js mit breite über 2000: Die fernen Inseln stehen weiter nur um x −500 … 1650. Bei einer langen Fahrt ist der Horizont danach leer.

## marco

Marco ist gebaut, gerendert und angesehen. Die Figur ist eine eigene Datei mit eigenem Kopf (lang, schmal, schmales Kinn, hohe Stirn), eigenem Gesicht, Koerper, Kleidung und Farben nach Steckbrief Abschnitt 6.

Was im Bild stimmt (selbst angesehen):
- Kopf: blonder Bueschel aus 9 dicken Straehnen nur oben, Seiten kahl, am Haaransatz kein Strich (die Haarflaeche laeuft mit Zacken in die Kopfhaut aus). Schmale Iris-Augen mit halb haengenden Oberlidern in jedem Gesicht (Lid nie ueber 0,62), duenne dunkelblonde Brauen, gerade Nase, Falte unter den Augen, Stoppeln am Kinn.
- Koerper: schlank, sehnig, flache Brust, drei Paar Bauchstriche, Mittellinie. Tattoo kommt aus hilf_whitebeard_plus.js (zeichenWhitebeardTattoo, Farbe 3a3f8c, ohne Schaedel), ist in die Hautflaeche geschnitten und endet an der Jackenkante.
- Kleidung: offene violette Jacke mit kurzen Aermeln und Kragen, hellblaue Schaerpe mit Knoten und zwei Enden (Bild rechts), goldener Guertel mit ovaler Schnalle, graublaue Hose bis unter das Knie, dunkle Riemen-Sandalen, goldenes Fusskettchen am linken Knoechel (Bild rechts).
- 8 Gesichter und 9 Posen einzeln gerendert; dazu Lider zu, Kopf gedreht, Kopf gesenkt/im Nacken, Mund offen, Wind.
- pruef_skelett.mjs meldet OK (Gliedlaengen, Gelenkgrenzen, Fuesse am Boden, keine Hand ueber der Koerpermitte, keine kaputten Formen).
- Film-Motor: ruhe, sprechen mit Geste, gehen (3 Bilder aus dem Schritt), sitzen auf sitzKiste, hocken, netz ziehen, reichen, schulter klopfen neben Ace, Kopf gesenkt. In keinem Lauf kam eine Warnung "Gelenk ueber der Grenze" oder ein Fehler im Browser.
- Handy-Probe bei 360 px Breite: Bueschel auf kahlem Kopf, offene violette Jacke mit Zeichen und hellblaue Schaerpe sind klar zu lesen. Die halben Lider liest man bei ganzer Figur nur als schmale muede Augen, in Nahaufnahme deutlich.
- Groessenvergleich: Marco steht neben Ace etwas groesser (Scheitel rund 1714 px gegen rund 1570 px), Aces Hut reicht hoeher.

Die vier Blaetter fuer Ali liegen in anime-aceleben01/blaetter (marco_ganz, marco_haltungen, marco_gesichter, marco_neben_ace). Kein git, kein npm, keine bestehende Datei geaendert.

**Dateien:**

- anime_tusche_plus/code/flach2d/figur_marco_plus.js
- anime_tusche_plus/code/blaetter/marco_plus/probe.js
- anime_tusche_plus/code/blaetter/marco_plus/pruef_skelett.mjs
- anime_tusche_plus/code/blaetter/marco_plus/blatt.py
- anime_tusche_plus/code/blaetter/marco_plus/index.html
- anime_tusche_plus/code/blaetter/marco_plus/ausgabe2x.js
- anime_tusche_plus/code/film/aceleben01/szenen/_fig_marco.js
- anime-aceleben01/blaetter/marco_ganz.png
- anime-aceleben01/blaetter/marco_haltungen.png
- anime-aceleben01/blaetter/marco_gesichter.png
- anime-aceleben01/blaetter/marco_neben_ace.png

**Aufruf:**

```js
IMPORT (in einer Szene unter film/aceleben01/szenen/):
import { erstelleMarco, FILM_MASSSTAB, SITZ_HOEHE, SK } from '/flach2d/figur_marco_plus.js';
import { ruhe, gehen, sitzen, gefuehl, sprechen, schauZu, armZu, greifen, posenFolge, fertig, kopfPunkt, punktWelt, handPunkt, sitzHoehe } from '../motor/bewegung_plus.js';
import { gruppe, figur, kamera, setzeEbene, sitzKiste } from './hilf_plus.js';

FIGUR ANLEGEN (MS = Szenen-Massstab, z. B. 0.42; Marco hat Film-Massstab 1, also gleicher Wert wie Ace):
const marco = figur(b, erstelleMarco, { x: 640, y: BO, massstab: MS * FILM_MASSSTAB, ebene: 62, name: 'marco' });

JE BILD (alles haengt nur an t):
ruhe(marco, t, { seed: 3, x: 640, y: BO }); gefuehl(marco, 'standard'); schauZu(marco, kopfPunkt(ace)); fertig(marco);
gehen(marco, t, { x0: 180, x1: 900, t0, t1, seed: 3 });
sprechen(marco, t, woerter, { geste: 'L', staerke: 0.8 });

HALTUNGEN als Ablauf (weich gemischt):
posenFolge(marco, t, [{ t: a, pose: 'laessig', halte: 0.1 }, { t: a + 0.7, pose: 'netz_fassen', halte: 0.15 }, { t: a + 1.7, pose: 'netz_ziehen', halte: 0.2 }, { t: a + 2.5, pose: 'netz_fassen', halte: 0.15 }, ... , { t: e, pose: 'laessig' }]);   // 2-3 lange Zuege
posenFolge(marco, t, [{ t: a, pose: 'stehen', halte: 0.2 }, { t: a + 1.1, pose: 'reichen', halte: 1.8 }, { t: e, pose: 'stehen' }]);
Seil oder Schale: eigene Ebene unter der Figur (const seil = gruppe(b, 56)), NACH fertig(marco) an die Hand setzen: const p = handPunkt(marco, 'R'); seil.position.set(p[0], p[1], 0);  (keine THREE.Group in einer Ebenen-Gruppe verschachteln, sonst liegt sie hinter dem Hintergrund)

SITZEN mit dem Motor (Kiste hinter der Figur):
const S1 = sitzKiste(b, { x: 640, boden: BO, breite: 420, hoehe: sitzHoehe(marco), farbe: 0xb98a56 });
ruhe(marco, t, { seed: 3, x: 640, y: S1.fussY }); sitzen(marco, S1.sitzY, k, { haende: false, spreiz: 1.5 });
const W = marco.punkte(), kr = W.unterschenkel_R.p, hl = W.oberschenkel_L.p;
armZu(marco, 'R', [kr[0] + 26, kr[1] + 46], 0.75, k, { knick: -1 }); armZu(marco, 'L', [hl[0] + 196, hl[1] - 26], 1.0, k, { knick: 1 });   // rechter Unterarm auf dem Knie, linke Hand stuetzt hinten aussen
if (k > 0.5) { marco.zustand.hand.R = 'locker'; marco.zustand.hand.L = 'offen'; }

Oder eigene Pose 'hocken' (Kiste mit hoehe: SITZ_HOEHE * SK * massstab, Figur bei S.fussY + 20):
posenFolge(marco, t, [{ t: a, pose: 'stehen', halte: 0.2 }, { t: a + 1.1, pose: 'hocken', halte: 2.0 }, { t: e, pose: 'stehen' }]);

SCHULTER KLOPFEN (Ace steht links von Marco, Abstand rund 320 Welt-Pixel bei MS 0.42; Marco auf hoeherer Ebene als Ace):
posenFolge(marco, t, [{ t: a, pose: 'stehen', halte: 0.2 }, { t: a + 1.0, pose: 'klopfen', halte: 3.0 }, { t: e, pose: 'stehen' }]);
const an = weich(t, a + 0.4, a + 1.0) * (1 - weich(t, e - 0.7, e - 0.1)), tap = Math.max(0, Math.sin((t - a - 1.1) * Math.PI * 2 / 0.8)) * (t > a + 1.1 && t < a + 3.5 ? 1 : 0);
const z0 = punktWelt(ace, 'oberarm_L'), z = [z0[0] + 46, z0[1] + 24];
greifen(marco, 'R', [z[0] + 18 * tap, z[1] + 14 * tap], an, { handWinkel: -0.5 - 0.35 * tap, knick: 1, hand: 'offen' });
(Steht Ace rechts von Marco: Pose 'klopfen_L', Hand 'L', punktWelt(ace, 'oberarm_R'), Vorzeichen der x-Werte und des Handwinkels umdrehen, knick: -1.)

F03 KOPF GESENKT (nach ruhe()):
const k = weich(t, a, a + 1.2); marco.knochen.hals.rotation.z += 0.05 * k; marco.knochen.kopf.rotation.z += 0.07 * k; marco.zustand.nick = k; marco.zustand.blick = [0, -0.6 * k]; gefuehl(marco, 'traurig'); marco.lider(1 - 0.35 * k);

PROBE-BUEHNE (aus /home/user/warum-du-so-denkst-videos/anime_tusche_plus/code, RENDER_NO_SANDBOX=1):
node blaetter/marco_plus/pruef_skelett.mjs
node render/render.mjs blaetter/marco_plus --bild 0 --param "o=laessig,standard,ganz" --aus ausgabe/aceleben01/marco/x.png
python3 blaetter/marco_plus/blatt.py name "laessig,standard,kopf/hocken,standard,ganz,sitz:1/klopfen,laecheln,neben,aceX:-640"
BEWEGUNGSPROBE im Film-Motor: node render/render.mjs film/aceleben01 --bild <(0.055 + Sekunde) x 30> --param "o=test:fig_marco;ohneut:1" --aus ...
  Abschnitte in Sekunden: 0 ruhe + sprechen, 4.5 gehen, 9 sitzen (Motor), 14 hocken, 18 netz ziehen, 25 reichen, 29 schulter klopfen, 34 kopf gesenkt.
```

**Optionen:**

Optionen beim Bau: keine ausser x, y, massstab (erstelleMarco(stil, { x, y, massstab })).
Gesichter (fig.gesichter): standard, laecheln, neutral, ernst, wut, traurig, schreck, lachen. gefuehl(): froh -> laecheln, weinen -> traurig, schrei -> wut, trotzig -> ernst, angst -> schreck.
Posen (POSEN): stehen (Grundhaltung Motor), laessig (linke Hand in der Huefte), netz_fassen, netz_ziehen, reichen, reichen_L, hocken (Kiste in SITZ_HOEHE), klopfen, klopfen_L.
Zustand (fig.zustand, je Bild nach der Grundhaltung): nick -1 bis 1 (Kopf im Nacken bis gesenkt), lid, augeOffen (hoechstens 0,62), mundAuf, blick [x, y], dreh, wind, windY (Haar, Jacke, Schaerpe), braue { hoch, zorn }, hand.L/R = locker | offen | faust, arm.L/R = hinter | vor | ganz_hinten, daumen.L/R = 1 | -1, bein, fuss, handBiegung, handGr, atem.
Methoden: pose, gesicht, lider, mund, blick, drehe, greife(X, ziel, handWinkel, { knick }), stelle(X, ziel, fussWinkel, knick), setzeBein(X, knie, knoechel), ort, punkte, aktualisiere. Felder: wurzel, knochen, zustand, variante 'marco_plus', farben, zeichner, masse, skala, grenzen, hoehePx, kopfMass, sitzHoehe.
Exporte: erstelleMarco, HOEHE_PX, FILM_MASSSTAB, SK, MASSE, SITZ_HOEHE, VERKUERZT, GRENZEN, C, F, POSEN.
Probe-Buehne: Ansichten ganz | kopf | auge | mitte | fuss | hand | neben; Zusaetze ace:1, aceX:<px>, acePose, aceGes, sitz:1, ms, cam, handL/handR, armL/armR, blickX/blickY, handSeite, lid, mund, dazu jeder Zahl-Zustand (dreh, nick, wind ...).
Ansichten, Tageszeiten: keine (Figur).

**Maße und Anker:**

Hoehe bei Massstab 1: HOEHE_PX = 1726 (2,03 m). Im Bild: Scheitel rund 1714 px, Spitze des Haarbueschels rund 1825 px ueber dem Standort. Empfohlener Film-Massstab: FILM_MASSSTAB = 1 (in Szenen also massstab = MS x 1, gleich wie Ace). SK = 1,02 (fig.skala). Ursprung = Boden zwischen den Fuessen, Standort im Probebild x 540, y 230. Knoechelhoehe 84 im Bauraum = rund 86 px bei Massstab 1. MASSE = { oberarm 250, unterarm 232, oberschenkel 406, unterschenkel 394, knoechel 84, scheitel 1680 } (Bauraum, vor SK). SITZ_HOEHE = 470 im Bauraum = rund 479 px bei Massstab 1 (Sitzflaeche fuer 'hocken'); fuer den Motor sitzHoehe(marco). VERKUERZT = ['hocken']. kopfMass = { h: 300, b: 240 }. Gelenke im Bauraum (Ruhe): becken [0,905], bauch [0,1005], brust [0,1140], hals [0,1372], kopf (Kinn) [0,1428], Schultern [+-150,1322], Ellbogen [+-150,1072], Handgelenk [+-150,840], Hueften [+-56,884], Knie [+-56,478], Knoechel [+-56,84]. Augenhoehe: Kinn + 123. Mitte des Tattoos: [0,1286]. Schaerpe: y 918 bis 1002, Guertelschnalle bei [-26,950], Knoten bei [62,956]. L = +x = Bild rechts. Weltpunkte ueber punktWelt(marco, 'hand_R'), handPunkt(marco, 'R'), kopfPunkt(marco). Fuer 'klopfen' passt Ace im Abstand von rund 640 px x Massstab.

**Bilder:**

- anime-aceleben01/blaetter/marco_ganz.png
- anime-aceleben01/blaetter/marco_haltungen.png
- anime-aceleben01/blaetter/marco_gesichter.png
- anime-aceleben01/blaetter/marco_neben_ace.png
- anime_tusche_plus/code/ausgabe/aceleben01/marco/handy_360.png
- anime_tusche_plus/code/ausgabe/aceleben01/marco/pruefung/r5.png
- anime_tusche_plus/code/ausgabe/aceleben01/marco/pruefung/r6.png
- anime_tusche_plus/code/ausgabe/aceleben01/marco/pruefung/r4.png
- anime_tusche_plus/code/ausgabe/aceleben01/marco/pruefung/r6/00.png
- anime_tusche_plus/code/ausgabe/aceleben01/marco/pruefung/r6/04.png
- anime_tusche_plus/code/ausgabe/aceleben01/marco/pruefung/r6/05.png
- anime_tusche_plus/code/ausgabe/aceleben01/marco/film1_2.0.png
- anime_tusche_plus/code/ausgabe/aceleben01/marco/film1_6.0.png
- anime_tusche_plus/code/ausgabe/aceleben01/marco/film1_6.25.png
- anime_tusche_plus/code/ausgabe/aceleben01/marco/film1_6.5.png
- anime_tusche_plus/code/ausgabe/aceleben01/marco/film1_11.5.png
- anime_tusche_plus/code/ausgabe/aceleben01/marco/film1_16.0.png
- anime_tusche_plus/code/ausgabe/aceleben01/marco/film2_19.4.png
- anime_tusche_plus/code/ausgabe/aceleben01/marco/film2_19.95.png
- anime_tusche_plus/code/ausgabe/aceleben01/marco/film3_27.0.png
- anime_tusche_plus/code/ausgabe/aceleben01/marco/film4_30.7.png
- anime_tusche_plus/code/ausgabe/aceleben01/marco/film4_31.3.png
- anime_tusche_plus/code/ausgabe/aceleben01/marco/film4_36.8.png

**Abweichungen vom Plan:**

- Pose 'stehen' ist die Grundhaltung fuer den Motor (Gewicht auf einem Bein, beide Arme haengen locker, nicht spiegelgleich). Die Haltung aus dem Steckbrief mit der Hand in der Huefte heisst 'laessig'. Grund: masse(), grund(), ruhe() und gehen() bauen auf 'stehen' auf; so machen es auch Ace, Shanks und Blackbeard.
- Zusaetzliche Posen gegenueber dem Steckbrief: 'netz_fassen' (Gegenstueck zu 'netz_ziehen' fuer die Zuege), 'reichen_L' und 'klopfen_L' (gespiegelt, falls Ace auf der anderen Seite steht). 'schulter_klopfen' heisst als Pose 'klopfen'.
- Skelett: Shanks-Masse im Bauraum, Schultern bei +-150, Wurzel mit SK = 1,02 vergroessert (wie Ace mit 1,063). Hals und Kopf sitzen etwas hoeher als bei Shanks.
- 'netz_ziehen': die Faust ist aussen neben der Brust, der Ellbogen zeigt nach aussen oben (nicht Faust ueber der Schulter). So laeuft die Hand zwischen 'netz_fassen' und 'netz_ziehen' auf einer geraden Bahn am Seil.
- Kopf gesenkt (F03) ist keine eigene Pose, sondern der Zustand Z.nick (-1 bis 1) plus Hals- und Kopfdrehung. Z.nick wird vom Motor nicht weich gemischt, also je Bild selbst setzen.
- In 'reichen' zeigt der Daumen nach oben (Z.daumen = -1), damit er auf dem Rand einer Schale liegt, die auf einer Ebene unter der Figur gezeichnet wird.
- Im Haarbueschel sind es 9 Straehnen (5 hinten, 4 vorn) statt 6 bis 8, damit der Bueschel voll wirkt.
- Farbe hose.l ist 1c2032 statt 181a26 (Innenlinien waren sonst von der Tusche nicht zu unterscheiden).
- Merkmale sind nach dem Steckbrief und aus dem Gedaechtnis gebaut, das Wiki wurde nicht geprueft. Im Kopf der Datei steht das als 'angenommen'.

**Offen:**

- Gehen im Motor: Beim Schritt schwingt der Arm auf der Kamera-Seite vor den Koerper bis etwa zur Koerpermitte (Bild film1_6.5.png). Das kommt aus gehen() im Motor (Gang im Halbprofil) und ist bei allen Figuren so; die Motor-Datei habe ich nicht angefasst. Bitte im Film bei Marco kurz ansehen.
- Beim Schulterklopfen hebt sich die Hand im Takt bis etwa auf Wangenhoehe von Ace, sie verdeckt das Gesicht nicht (Bild film4_31.3.png). Wer es kleiner will: die Werte 18 und 14 bei tap in greifen() verkleinern.
- Seil und Schale in _fig_marco.js sind nur einfache Probe-Formen (Strich und kleine Schale). Die echte Suppenschale und das Netz muss die Szene selbst zeichnen und nach fertig(marco) an handPunkt(marco, 'R') setzen.
- Die Bilder fuer ruhe, gehen, sitzen und hocken im Film-Motor sind vor der letzten kleinen Aenderung am Haarbueschel gerendert (Straehnen biegen sich jetzt staerker nach aussen). An Skelett und Posen hat sich danach dort nichts geaendert; die Probebilder r5 und r6 zeigen den Endstand.
- marco_gesichter.png und marco_neben_ace.png habe ich als verkleinerte Boegen angesehen (Quellbilder r5/00 bis 03 und r4/01), nicht jede Datei einzeln in voller Groesse.
- liegen() und knien() aus dem Motor habe ich mit Marco nicht gerendert (im Steckbrief nicht verlangt).
- Das Wiki wurde nicht geprueft; alle Merkmale stammen aus dem Steckbrief figuren_neu.md Abschnitt 6.
- Aus dem Gedaechtnis des Nutzers habe ich nichts verwendet und dort nichts gefunden, was diese Aufgabe betrifft.
- Zum Merken fuer die Hauptsitzung (aus der Arbeit gelernt, Quelle motor/buehne2d.js und eigener Fehlversuch): In einer Ebenen-Gruppe aus gruppe(b, nr) darf keine weitere THREE.Group stecken, sonst wird sie hinter dem Hintergrund gezeichnet. Dinge in der Hand brauchen je eine eigene Ebene.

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

## n4_deck

Ort N4 ist gebaut, gerendert und angesehen. Datei orte/whitebeard_deck.js mit export function baue(b, opt), dazu die Probe szenen/_ort_whitebeard_deck.js (48 Ansichten). Keine bestehende Datei wurde geaendert, kein git, kein npm.

Was steht:
- Vier Ansichten (teil): deck, segel, wand, bordwand. Vier Tageszeiten (zeit): tag, abend, nacht, morgen. Jede Ansicht ist in jeder Tageszeit gerendert und angesehen (16 Kombinationen).
- Deck: links Aufbau mit dunkler Tuer, zwei Fenstern, Strichliste und Laterne; freie Planken in der Mitte; Kranbalken mit schwingendem Haken; Kiste mit dem Kanal-Markenzeichen (ani.verse 22, aus motor/markenzeichen2d.js); Hauptmast mit grossem Segel und Whitebeards Zeichen (aus /flach2d/hilf_whitebeard_plus.js), Flagge, Kraehennest; Sitzkiste, Feuerschale mit zweiter Sitzkiste (Option feuer); Fass als Tisch; Whitebeards Sitz mit Fell und zwei Laternen an Pfosten; Vormast mit Vorsegel; ganz rechts der weisse Walkopf.
- Bild 'Whitebeard sitzt, Ace steht davor' geprueft (deck_sitz, auch nachts und mit groesserem Massstab 0,55 / sitzH 308): Whitebeard sitzt mit Pose 'thronen' richtig auf der Sitzflaeche, die Haende liegen auf den Armlehnen, der Mantel haengt darueber, Ace steht frei links daneben.
- Weitere gepruefte Figurenbilder: Ace kniet vor dem Sitz, Ace sitzt am Feuer (Fuesse auf dem Boden), Ace liegt flach auf den freien Planken, Ace vor dem Segel, zwei Figuren im Lichtkreis an der Wand, zwei Figuren hinter der Reling (Bordwand, ab der Huefte zu sehen), Ace steht auf der Reling.
- Nacht: Der Nachtton liegt als Schleier ueber dem Bild mit hellen Inseln bei Laternen, Feuer und Sitz. Das Nacht-Fenster nacht:[t0,t1] blendet weich von Tag nach Nacht (drei Bilder geprueft: Tag, Mitte, Nacht). Gesichter bleiben in den Lichtinseln hell.
- Strichliste waechst (Bild 30: 25 Striche, Bild 60: 75, Bild 100: 104 mit vier Strichen im letzten Buendel).
- Halbmast: Flagge haengt tief, beide Segel sind hochgebunden.
- Bewegung: je Ansicht zwei Bilder im Abstand von 1 Sekunde verglichen (Bild 30 und 60). Deck: Schaukeln der Kulisse, Segel, Flagge, Wanten, Laternen, Wellen, ferne Schiffe, Wolken, Moewen, Haken, Feuer und Funken, kleine Crew. Segel: Segel mit Zeichen, Flagge, Taue, Wolken, Wellen. Wand: Laterne pendelt und der Lichtkreis wandert mit, Nebel, Taue, Meer rechts. Bordwand: drei Wellenbaender, Gischt, Wasser aus dem Speigatt, Segel, Haken, Wolken. Die Buehnenmitte bleibt ruhig.
- Browser-Meldungen gelesen: keine Fehler, keine Gelenk-Warnungen.
- Vier Blaetter fuer Ali liegen in anime-aceleben01/blaetter/: n4_deck_sitz.png, n4_deck_feuer_abend.png, n4_deck_segel.png, n4_deck_ansichten.png (vier Ansichten nebeneinander: Nacht am Sitz, Morgen mit Halbmast, Wand im Lichtkreis, Bordwand am Abend).

Ein Missgeschick, schon bereinigt: Der Notizordner wird von mehreren Helfern geteilt. Ein anderer Helfer hatte dort eine Datei r.sh mit gleichem Namen. Dadurch hat ein Aufruf von mir einmal eine Datei '.png' im Ausgabeordner ausgabe/aceleben01/n5_banaro/ erzeugt. Ich habe nur diese eine Datei wieder geloescht. Sonst wurde dort nichts angefasst.

Aus dem Speicher habe ich nichts verwendet.

**Dateien:**

- anime_tusche_plus/code/film/aceleben01/orte/whitebeard_deck.js
- anime_tusche_plus/code/film/aceleben01/szenen/_ort_whitebeard_deck.js
- anime-aceleben01/blaetter/n4_deck_sitz.png
- anime-aceleben01/blaetter/n4_deck_feuer_abend.png
- anime-aceleben01/blaetter/n4_deck_segel.png
- anime-aceleben01/blaetter/n4_deck_ansichten.png

**Aufruf:**

```js
// ---- Import in einer Szene (szenen/*.js)
import { baue as baueWbDeck } from '../orte/whitebeard_deck.js';
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleWhitebeard, FILM_MASSSTAB } from '/flach2d/figur_whitebeard_plus.js';
import { ruhe, sitzen, knien, liegen, posenFolge, fertig } from '../motor/bewegung_plus.js';
import { legeOrt, figur, kamera } from './hilf_plus.js';

// ---- Ort legen (je Bild: ort.zeichne(t - t0), t0 = Szenenbeginn; Zeitfenster in den Optionen zaehlen in derselben Zeit)
const ort = legeOrt(b, baueWbDeck, { teil: 'deck' });                                   // E01, E03 Tag
const ort = legeOrt(b, baueWbDeck, { teil: 'deck', nacht: [8, 14], striche: [2, 20, 0, 100] });   // E01: Nacht-Fenster + Strichliste waechst
const ort = legeOrt(b, baueWbDeck, { teil: 'deck', zeit: 'abend', feuer: true });       // E02
const ort = legeOrt(b, baueWbDeck, { teil: 'deck', zeit: 'nacht', feuer: true });       // E04
const ort = legeOrt(b, baueWbDeck, { teil: 'deck', zeit: 'morgen', halbmast: true });   // Halbmast
const ort = legeOrt(b, baueWbDeck, { teil: 'segel' });                                  // Satz 68
const ort = legeOrt(b, baueWbDeck, { teil: 'wand', nebel: 0.6 });                       // Satz 80 (Standard-Zeit hier: nacht)
const ort = legeOrt(b, baueWbDeck, { teil: 'bordwand', zeit: 'abend' });                // F04

// ---- Whitebeard sitzt, Ace steht davor (geprueft)
const MS = 0.45, A = ort.anker;
const wb = figur(b, erstelleWhitebeard, { x: A.sitz[0], y: A.sitz[1], massstab: MS * FILM_MASSSTAB, ebene: 56, name: 'wb' });
const ace = figur(b, erstelleAce, { x: A.vor_sitz[0], y: A.vor_sitz[1], massstab: MS, ebene: 64, name: 'ace' });
// je Bild:
ruhe(wb, t, { seed: 3, x: A.sitz[0], y: A.sitz[1] }); posenFolge(wb, t, [{ t: -1, pose: 'thronen' }]);   // auch 'trinken', 'abwehr', 'lachen'
ruhe(ace, t, { seed: 4, x: A.vor_sitz[0], y: A.vor_sitz[1] });   // knien: danach knien(ace, 1, { bein: 'R' })
fertig(wb); fertig(ace);
// Den eigenen Thron der Figur NICHT einschalten (zustand.thron bleibt aus). Der Sitz gehoert zum Ort.

// ---- Ace sitzt am Feuer (geprueft, Fuesse stehen auf dem Boden)
figur(b, erstelleAce, { x: A.am_feuer_l[0], y: A.am_feuer_l[1], massstab: 0.45, ebene: 60 });   // [1200,385]
ruhe(ace, t, { x: 1200, y: 385 }); sitzen(ace, A.am_feuer_l_oben[1], 1);                        // Sitzhoehe y 590

// ---- Ace liegt auf den Planken (geprueft)
figur(b, erstelleAce, { x: A.liege_fuss[0], y: A.liege_fuss[1], massstab: 0.45, ebene: 60, schatten: false });   // [-90,400]
ruhe(ace, t, { x: -90, y: 400 }); liegen(ace, 1, { richtung: 1 });                               // Koerper liegt von x -40 bis 730

// ---- Bordwand: Figuren stehen auf y 760 hinter der Reling
figur(b, erstelleWhitebeard, { x: 540, y: 760, massstab: 0.45 * FILM_MASSSTAB, ebene: 56 });
figur(b, erstelleAce, { x: 980, y: 760, massstab: 0.45, ebene: 60 });    // auf der Reling: y 1010 (Anker absprung)

// ---- Probe
// cd /home/user/warum-du-so-denkst-videos/anime_tusche_plus/code && export RENDER_NO_SANDBOX=1
// node render/render.mjs film/aceleben01 --bild 30 --param "o=test:ort_whitebeard_deck;ohneut:1;a:deck_sitz" --aus ausgabe/aceleben01/n4_deck/deck_sitz.png
// Ansichten a: deck, deck_weit, deck_weit_r, deck_sitz, deck_sitz_leer, deck_sitz_gross, deck_knien, deck_liege, deck_kiste, deck_zeichen, deck_tuer,
//   deck_striche, deck_feuer, deck_feuer_weit, deck_abend, deck_nacht, deck_nacht_feuer, deck_nacht_sitz, deck_nacht_reling, deck_fenster, deck_morgen,
//   deck_morgen_fig, deck_weit_morgen, deck_weit_nacht, deck_nebel, deck_bug, deck_tisch, deck_ohne_sitz, segel, segel_weit, segel_unten, segel_abend,
//   segel_nacht, segel_morgen, wand, wand_fig, wand_blatt, wand_weit, wand_boden, wand_abend, wand_tag, wand_morgen, bordwand, bordwand_abend,
//   bordwand_fig, bordwand_weit, bordwand_nacht, bordwand_morgen
```

**Optionen:**

teil: 'deck' (Standard) | 'segel' | 'wand' | 'bordwand'
zeit: 'tag' (Standard; bei teil 'wand' ist der Standard 'nacht') | 'abend' (Laternen an, warmer Ton) | 'nacht' (Sterne, Mondsichel, Lichtinseln) | 'morgen' (blass, kuehl). Alle vier gehen in allen vier Ansichten.
nacht: [t0, t1] – Nacht nur in diesem Zeitfenster, weicher Wechsel 0,4 s. Zeit = die Zeit, die ort.zeichne bekommt.
feuer: true – Feuerschale brennt bei feuer [1380,400], rechts steht die zweite Sitzkiste (nur deck).
tisch: true/false – Fass als Tisch bei [1640,400]. Standard: da, wenn kein Feuer brennt (nur deck).
halbmast: true – Flagge tief am Mast, Segel hochgebunden, kleine Crew steht still (nur deck).
nebel: 0 bis 1 – flache Nebelschwaden ziehen (deck, wand, bordwand). Sie sind zart, bei 1 gut zu sehen.
striche: Zahl oder [t0, t1, n0, n1] – Strichliste in Kreide, hoechstens 125, in Buendeln zu fuenf (nur deck).
sitzH: Hoehe der Sitzflaeche in px (Standard 250). Der ganze Sitz waechst mit.
sitz: false – ohne Whitebeards Sitz.
zeichen: 'klein' (120 breit, Standard) | 'gross' (190 breit) – Markenzeichen auf der Kiste.
leute: true (Standard) | false – kleine Crew an hohen Plaetzen.

Gepruefte Haltungen der Figuren am Ort: Whitebeard sitzt (Pose 'thronen'), Whitebeard steht (wb_steh, Wand, Bordwand), Ace steht, kniet (knien), sitzt (sitzen auf am_feuer_l_oben), liegt (liegen ab liege_fuss), steht auf der Reling (absprung).

**Maße und Anker:**

BODEN: deck, segel, wand: 400. bordwand: 760 (Standhoehe hinter der Reling, Oberkante Reling 1010, Wasserlinie 300).
GROESSE: deck 4800 breit (x -1860 bis 2940), 3200 hoch (y -400 bis 2800). segel 2000 x 3200 (x -460 bis 1540). wand 2000 x 2600 (y 0 bis 2600). bordwand 2800 x 3200 (x -860 bis 1940).
FILM-MASSSTAB: Ace 0,45 (706 px ohne Hut, 855 px mit Hut). Whitebeard 0,45 x FILM_MASSSTAB: sitzend reicht der Kopf bis rund y 1265 (865 px ueber dem Deck), stehend rund 1015 px hoch. sitzHoehe(ace) bei 0,45 = 200 px.
SITZ (sitzH 250, k = 250/560): Mitte x 2230. Sitzflaeche y 650, vorn x 2020 bis 2440. Armlehnen aussen x 1904 und 2556, Oberseite y 851. Lehne mit Fell bis y 1291. Laternen an zwei Pfosten bei x 1985 und 2475, Haken y 1491. Regel: sitzH = 560 x Szenen-Massstab von Ace (0,45 -> 252; 0,55 -> 308, geprueft). vor_sitz rechnet sich mit: 2230 - 730 x sitzH/560 - 114.
DECK-MASSE: Deckkante y 470, Reling-Oberkante y 660, Horizont y 960. Hauptmast x 1080. Segel: Rahe y 2200, Unterkante y 1400, x 380 bis 1780, Zeichen-Mitte [1080,1800], 580 breit. Aufbau: rechte Kante x -180, Dach y 1560. Tuer: x -1180 bis -780, y 470 bis 1320. Freie Planken: x -100 bis 750. Kiste: x 740 bis 980, Oberkante y 620. Sitzkisten: 200 breit, Oberkante y 590. Feuerschale: x 1280 bis 1480.

ANKER deck: mitte [540,400] · tuer [-980,400] · strichliste [-470,1060] · liege [300,400] · liege_fuss [-90,400] · reling_steh [300,430] · wb_steh [240,410] · netz_zug [360,430] · kran [620,1150] · kiste [860,400] · kiste_oben [860,620] · zeichen [860,505] · marco_steh [970,400] · mast [1080,470] · laterne [1180,1246] · am_feuer_l [1200,385] · am_feuer_l_oben [1200,590] · feuer [1380,400] · am_feuer_r [1560,385] · am_feuer_r_oben [1560,590] · ueber_bord [1560,660] · tisch [1640,400] · tisch_oben [1640,640] · crew_l [1250,450] · crew_r [1720,450] · fass_weg_a [-300,460] · fass_weg_b [1300,460] · vor_sitz [1790,400] · sitz [2230,400] · sitz_oben [2230,650] · lehne_oben [2230,1291] · armlehne_l [1978,851] · armlehne_r [2482,851] · bug [2700,520] · reling [540,660] · horizont [540,960] · flagge [930,2585] (halbmast [930,1700])
ANKER segel: vor_segel [540,400] · zeichen_segel [540,1720] (Zeichen 900 breit, y 1292 bis 2148) · mast [540,470] · reling [540,660] · horizont [540,960] · mitte [540,400] · flagge [340,2775]
ANKER wand: schattenwand [540,980] · laterne [900,1581] · roll_start [250,400] · roll_ende [900,400] · reling_ecke [1300,660] · wand_kante [1150,470] · mitte [540,400] · horizont [1400,960]
ANKER bordwand: reling_steh [540,760] · reling_kante [540,1010] · absprung [980,1010] · wasser [1100,300] · kran [200,1500] · horizont [540,1010] · luke [380,450] · laterne [-66,1378] · mitte [540,760]

MEHR am Ort: ort.teil, ort.zeit, ort.ton, ort.nachtK(t) (0 bis 1), ort.laterneWinkel(t) (deck, wand, bordwand), ort.lichtMitte(t) und ort.lichtKreis (nur wand), ort.sitz { x, h, halb, lehne, armlehne, armInnen, armAussen }, ort.sitzkisten { breite, hoehe, tiefe }, ort.zeichenBreite (segel), ort.wasserlinie (bordwand).

EBENEN: Dinge des Decks liegen auf 0 bis 44, also immer hinter den Figuren (50 bis 71). Vordergrund 84 (nur y unter 240), Nebel 85, Nachtschleier 86/87, Lichtschein 88. Wand: Ebene 27 ist frei fuer die Schatten der Szene. Bordwand: Rumpf mit Reling auf 72 (vor den Figuren), Wasser 73, 76 bis 80 frei fuer das Boot, Wellenband 82, vordere Welle 84.

**Bilder:**

- anime-aceleben01/blaetter/n4_deck_sitz.png
- anime-aceleben01/blaetter/n4_deck_feuer_abend.png
- anime-aceleben01/blaetter/n4_deck_segel.png
- anime-aceleben01/blaetter/n4_deck_ansichten.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/deck.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/deck_weit.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/deck_weit_r.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/deck_sitz.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/deck_sitz_leer.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/deck_sitz_gross.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/deck_knien.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/deck_liege.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/deck_kiste.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/deck_zeichen.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/deck_tuer.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/deck_striche_30.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/deck_striche_60.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/deck_striche_100.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/deck_feuer.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/deck_feuer_weit.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/deck_abend.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/deck_nacht.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/deck_nacht_feuer.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/deck_nacht_sitz.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/deck_nacht_reling.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/deck_fenster_30.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/deck_fenster_48.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/deck_fenster_60.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/deck_morgen.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/deck_morgen_fig.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/deck_weit_morgen.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/deck_weit_nacht.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/deck_nebel.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/deck_bug.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/deck_tisch.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/deck_ohne_sitz.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/segel.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/segel_weit.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/segel_unten.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/segel_abend.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/segel_nacht.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/segel_morgen.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/wand.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/wand_fig.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/wand_blatt.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/wand_weit.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/wand_boden.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/wand_abend.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/wand_tag.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/wand_morgen.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/bordwand.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/bordwand_abend.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/bordwand_fig.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/bordwand_weit.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/bordwand_nacht.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/bordwand_morgen.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/v_deck_weit_30.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/v_deck_weit_60.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/v_segel_weit_30.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/v_segel_weit_60.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/v_wand_weit_30.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/v_wand_weit_60.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/v_bordwand_weit_30.png
- anime_tusche_plus/code/ausgabe/aceleben01/n4_deck/v_bordwand_weit_60.png

**Abweichungen vom Plan:**

- Sitz steht bei sitz [2230,400] statt [2150,400], vor_sitz ist [1790,400] statt [1800,400]. Grund: Bei 2150 stand Ace bei vor_sitz mitten vor der linken Armlehne (Aussenkante 1824). Jetzt ist die Aussenkante bei 1904 und Ace steht frei daneben.
- Dadurch rueckt alles rechts davon: Vormast bei x 2640, Walkopf ab x 2700, bug [2700,520] statt [2620,520]. Der Walkopf ist nur als weisse Kuppel am rechten Rand zu sehen (x 2700 bis 2940).
- Tuer bei tuer [-980,400] statt [-950,400] und Strichliste bei [-470,1060] (Feld 490 x 370) statt [-560,1050] (520 x 430). Die Werte im Steckbrief ueberlappten sich.
- Sitzkisten am Feuer: Oberkante y 590 statt 610, Standort y 385 statt 390, Breite 200. Mit 610 baumeln die Fuesse von Ace (sitzHoehe bei Massstab 0,45 ist 200 px). Neue Anker am_feuer_l_oben und am_feuer_r_oben.
- Die Armlehnen liegen nicht auf Ebene 72. Der ganze Sitz liegt auf Ebene 44 hinter der Figur. Grund: Whitebeards Mantel haengt ueber die Lehnen und die Haende liegen oben auf. Auf Ebene 72 liegt im Deck nichts.
- Kleine Crew steht nicht auf den Planken (Ebene 36 im Steckbrief). Neben einer 706 px grossen Figur sah ein 200 px grosser Mann aus wie ein Kind. Kleine Crew gibt es nur an hohen Plaetzen: Ausguck im Kraehennest, ein Mann auf dem Dach des Aufbaus, zwei Maenner auf den Rahen. Crew auf dem Deck muessen Figuren der Szene sein.
- Segel-Ansicht: Das Zeichen sitzt bei zeichen_segel [540,1720] statt [540,1500] (Rahe y 2520, Unterkante y 940). So ragt Ace mit Hut (bis y 1255) nicht in das Zeichen (ab y 1292). Das Segel liegt vor dem Mast (Steckbrief: Mast davor), sonst laege der Mast quer ueber dem Zeichen.
- Fass als Tisch steht nur, wenn kein Feuer brennt (neue Option tisch). Mit Feuer steht an der Stelle die rechte Sitzkiste (Steckbrief: tisch 1640 und am_feuer_r 1560 ueberlappen sich).
- Nachtton ist nicht eingebacken, sondern ein Schleier ueber dem ganzen Bild (Ebene 86/87). Er toent auch die Figuren ausserhalb der Lichtinseln leicht blau. So sehen feste Nacht und Nacht-Fenster gleich aus.
- Zwei Laternen an Pfosten gehoeren fest zum Sitz (Ebene 44). Die Laterne am Mast haengt bei [1180,1246]. Eine vierte Laterne haengt neben der Tuer.
- Flaggen-Anker ist flagge [930,2585] (Mitte des Tuchs, weht nach links), bei Halbmast [930,1700]. Steckbrief: [1080,2500].
- Bei halbmast sind beide Segel hochgebunden. Das Zeichen auf dem Segel ist dann nicht zu sehen, nur das auf der Flagge.
- Wand: laterne ist [900,1581] statt [900,1560]. Die Mitte des Lichtkreises liegt bei [550,1000] (Halbmesser 560 x 600) und wandert mit dem Pendel um rund 20 px.
- Bordwand: horizont ist [540,1010] (Hoehe der Reling). Hinter dem Rumpf ist kein Meer zu sehen, die Figuren stehen vor dem Himmel. Zusaetzliche Wasser-Schicht auf Ebene 73. Neuer Anker luke [380,450] (Speigatt mit Wasser).
- Neuer Anker liege_fuss [-90,400]: Standort fuer liegen(fig, 1, { richtung: 1 }). Der Anker liege [300,400] ist nur die Mitte der freien Flaeche.
- Zusaetzliche Optionen gegenueber dem Steckbrief: tisch (true/false), sitz (false = ohne Sitz).

**Offen:**

- Der Lichtschein von Laternen und Feuer und die Lichtinseln bei Nacht haben harte Raender (flache Scheiben). Das passt zum flachen Stil, wirkt bei Nacht aber etwas grob. Wer es weicher will, muesste mehr Stufen malen.
- Der Walkopf ist nur als weisse Kuppel am rechten Bildrand zu sehen. Ein Bild, das den ganzen Walkopf zeigt, gibt es an diesem Ort nicht.
- Marco und die echte Crew habe ich nicht geprueft. In der Probe steht Garp als Ersatz fuer einen Mann der Crew.
- Lose Dinge der Szenen sind nicht Teil des Orts und nicht geprueft: Netz am Kranbalken, rollendes Fass (fass_weg_a bis fass_weg_b), Trinkschale auf dem Tisch, Fontaene hinter ueber_bord, Boot an der Bordwand, Schatten an der Wand (Ebene 27).
- Mit feuer UND tisch: true steht das Fass vor der rechten Sitzkiste. Besser nur eins von beiden waehlen.
- Nachts ohne Feuer ist die Buehnenmitte (x 300 bis 700) ausserhalb der Lichtinseln. Figuren dort sind leicht blau getoent, aber gut zu erkennen (deck_nacht_reling, deck_nebel angesehen).
- Bewegung habe ich an je zwei Einzelbildern im Abstand von 1 Sekunde beurteilt, nicht an einem Clip. Der Motor laesst alle Tuschelinien leicht zittern, darum zeigt ein Differenzbild ueberall Unterschiede. Welche Dinge sich wirklich bewegen, habe ich am Bild abgelesen.
- Ob die Sterne funkeln, habe ich nicht geprueft.
- Bei Whitebeard darf der eigene Thron der Figur (zustand.thron) nicht eingeschaltet werden, sonst stehen zwei Sitze im Bild. Das habe ich nicht eigens gerendert.
- Der Notizordner (scratchpad) wird von mehreren Helfern geteilt. Gleiche Dateinamen ueberschreiben sich dort. Eigene Unterordner benutzen.

## n5_banaro

Der Ort N5 Insel Banaro bei Nacht ist gebaut, gerendert und angesehen: eine Ansicht ('ruine'), eine Tageszeit ('nacht'). Vorhandene Dateien habe ich nicht geändert, kein git, kein npm.

**Was man sieht:** Eine zerstörte Straße von vorn. Links stehen Mauerreste und ein Pfosten mit Schild (ohne Schrift), in der Mitte geht der Blick frei bis zum Meer. Rechts steht der Trümmerblock als Blackbeards Sitz vor einem Schutthaufen mit Balken und Wagenrad. Dahinter steht eine schlichte, helle Giebelwand, damit sein schwarzer Mantel lesbar bleibt. Der Ort ist kühl; Orange gibt es nur als kleine Glut in Rissen und Balken.

**Geprüft am Bild (23 Einzelbilder):**
- **Kameras:** Alle Einstellungen aus G03 sind gerendert: GK Ace, HT Blackbeard, GK beide, Ace von unten, Totale, Hut am Boden (auch mit Vignette auf 80 %). Dazu kommen der leere Ort, linker und rechter Rand, eine tiefe Kamera sowie Glut 0 und 1.
- **Figuren:** Ace (0,45) steht auf dem Boden. Blackbeard (0,279) sitzt mit seiner Pose 'sitzen' passend auf der Sitzkante, stehend passt er auch. Ein größerer Maßstab mit sitzH 230 passt ebenfalls.
- **Helligkeit:** Weder schwarz noch überstrahlt. Die mittlere Helligkeit liegt bei 70 bis 79 von 255, fast schwarz sind höchstens 2,7 % der Pixel, fast weiß höchstens 0,08 %.
- **Feuer und Dunkel:** Mit Probe-Effekten (Feuerkugel als Scheibe von 900 px am Anker sonne, schwarze Wand am Anker finsternis, Flammen an Ace, Finsternis an Blackbeards Hand) bleiben Boden, Figuren und Hintergrund lesbar. Die Effekte in der Probe sind nur Platzhalter.
- **Bewegung:** Zwischen zwei Bildern mit 1 s Abstand ändern sich rund 9 % der Pixel. Es bewegen sich: Rauchsäulen, Rauchschleier, Sterne, Mondglanz, Dunst, Glut, Funken, Asche, Staub, zwei Stofffetzen, das Schild, rieselnde Steinchen und Rauchfahnen vorn.
- **Platz:** Die Bühnenmitte (x 150 bis 950) ist ruhig, der Vordergrund liegt nur unter y 240 in den Ecken.
- **Konsole:** Keine Fehler und keine Gelenk-Warnungen.

Alles hängt nur von t ab (kein Math.random, kein Date.now). Vier Blätter für Ali liegen in blaetter/ als n5_banaro_totale, _gk_beide, _blackbeard_sitzt und _leer.

Nebenbei gelernt (aus dem Figuren-Code und einem Renderfehler): Der Zustand einer Plus-Figur heißt in Szenen `fig.zustand`, nicht `fig.Z`.

**Dateien:**

- anime_tusche_plus/code/film/aceleben01/orte/banaro.js
- anime_tusche_plus/code/film/aceleben01/szenen/_ort_banaro.js
- anime-aceleben01/blaetter/n5_banaro_totale.png
- anime-aceleben01/blaetter/n5_banaro_gk_beide.png
- anime-aceleben01/blaetter/n5_banaro_blackbeard_sitzt.png
- anime-aceleben01/blaetter/n5_banaro_leer.png

**Aufruf:**

```js
// in einer Szenen-Datei (film/aceleben01/szenen/…)
import { baue as baueBanaro, SITZ_H } from '../orte/banaro.js';
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleBlackbeard, FILM_MASSSTAB, SITZ_HOEHE, SK } from '/flach2d/figur_blackbeard_plus.js';
import { ruhe, gefuehl, schauZu, kopfPunkt, fertig, mitGewicht } from '../motor/bewegung_plus.js';
import { legeOrt, figur, kamera } from './hilf_plus.js';

const MS = 0.45, MB = MS * FILM_MASSSTAB;                       // 0,279
const ort = legeOrt(b, baueBanaro, { teil: 'ruine', zeit: 'nacht', glut: 0.6 });   // sitzH Standard 188 passt zu MS 0,45
// anderer Massstab: legeOrt(b, baueBanaro, { sitzH: SITZ_HOEHE * SK * MB })   (= 672 x massstab)
const ace = figur(b, erstelleAce, { x: ort.anker.ace[0], y: ort.anker.ace[1], massstab: MS, ebene: 64, name: 'ace' });
const bb = figur(b, erstelleBlackbeard, { x: ort.anker.sitz[0], y: ort.anker.sitz[1], massstab: MB, ebene: 60, name: 'blackbeard', outfit: 'mantel' });

// je Bild:
ort.zeichne(t - t0);
ruhe(ace, t, { seed: 3 }); gefuehl(ace, 'ernst'); schauZu(ace, kopfPunkt(bb));
ruhe(bb, t, { seed: 5 }); mitGewicht(bb, 1, () => bb.pose('sitzen')); gefuehl(bb, 'hohn'); schauZu(bb, kopfPunkt(ace));
const c = ort.kamera.gk_beide;                                  // auch: gk_ace, ht_blackbeard, unten_ace, totale, hut
kamera(b, t, [{ t: -1, x: c.x, y: c.y, zoom: c.zoom }]);
fertig(bb); fertig(ace);
// Effekte der Szene: Feuerkugel mit Mitte ort.anker.sonne [250,1900], schwarze Wand um ort.anker.finsternis [1150,1500],
// Hut auf ort.anker.hut [480,400], Feuer an Ace: ace.zustand.flammen = 1; ace.zustand.flammenT = t; Finsternis: bb.zustand.dunkel = 1; bb.zustand.dunkelT = t;

// Probe (Einzelbild, Bild = Sekunde x 30):
// cd /home/user/warum-du-so-denkst-videos/anime_tusche_plus/code && export RENDER_NO_SANDBOX=1
// node render/render.mjs film/aceleben01 --bild 60 --param "o=test:ort_banaro;a:gk_beide;ohneut:1" --aus ausgabe/aceleben01/n5_banaro/gk_beide_60.png
// Ansichten a: gk_beide (Standard), gk_ace, ht_blackbeard, unten_ace, totale, hut, hut_vignette, effekt_totale, effekt_unten, effekt_gk,
//   leer, leer_totale, leer_mitte, links, rechts, rand_l, rand_r, tief, steht, glut0, glut1, ohne_schleier, sitz_hoch
```

**Optionen:**

teil: 'ruine' (einzige Ansicht; alle Einstellungen sind nur Kamera). zeit: 'nacht' (einzige Tageszeit). Andere Werte geben eine Warnung in der Konsole und fallen auf ruine/nacht zurück.
glut: 0 … 1 (Standard 0.6) = Stärke der Glut in Rissen, Balken, Nestern und Zahl der Funken; 0 = keine Glut, kein Funke (gerendert: glut0, glut1).
sitzH: Höhe der Sitzkante über dem Boden, 120 … 320 px (Standard 188 = exportierte Konstante SITZ_H); Formel 672 x massstab.
schleier: 0 … 0.3 (Standard 0.08) = blauer Nachtschleier auf Ebene 88 über allem, auch über den Figuren; 0 = aus.
Rückgabe: ort.boden 400, ort.anker, ort.zeichne(t), dazu ort.glut, ort.sitzH, ort.sitzY, ort.y0, ort.ton, ort.kamera { gk_ace, ht_blackbeard, gk_beide, unten_ace, totale, hut } je { x, y, zoom }.
Der Ort hat keine Zustände; Feuerkugel, schwarze Wand, Hut und Vignette macht die Szene.

**Maße und Anker:**

Maße: breite 3200 (x -1060 … 2140), hoehe 3400, y0 -500 (y bis 2900), boden 400, hintere Bodenkante y 520. Ton [0x1c2a5c, 0.22].
Figuren: y 400 +/- 60, Ebene 50–79. Ace Maßstab 0,45 (geprüft). Blackbeard 0,45 x FILM_MASSSTAB 0,62 = 0,279 (geprüft, sitzend und stehend); auch 0,55 x 0,62 mit sitzH 230 geprüft.
Anker (Welt, Parallaxe 1): mitte [540,400] · ace [300,400] · sitz [980,400] (Blackbeards Standort vor dem Block) · sitz_oben [980, 400+sitzH] = [980,588] bei Standard · block_l [720,400] · block_r [1240,400] (Block 520 breit, flache Oberseite) · hut [480,400] (freie, hellere Fläche) · krater [640,352] (x 556–724, y 332–372) · sonne [250,1900] (nur Himmel dahinter) · finsternis [1150,1500] · pfosten [-40,400] · schild [70,845] · rad [1372,560].
Anker auf fernen Ebenen (stimmen nur bei Kamera 540/960, wandern sonst mit der Parallaxe): horizont [540,1000] · mond [800,1700] · turm [1900,1300] · giebel [1000,1740].
Kamera-Vorschläge (ort.kamera): gk_ace 300/860/1.05 · ht_blackbeard 980/780/1.1 · gk_beide 640/860/0.9 · unten_ace 300/1330/0.72 · totale 640/1300/0.62 · hut 480/500/1.9.
Vordergrund: Ebene 84 nur y < 240, Streifen x 150–950 frei; Ebene 86 Funken nur unter y 760; Ebene 87 Rauchfahnen y < 300.

**Bilder:**

- anime_tusche_plus/code/ausgabe/aceleben01/n5_banaro/gk_beide_60.png
- anime_tusche_plus/code/ausgabe/aceleben01/n5_banaro/gk_beide_90.png
- anime_tusche_plus/code/ausgabe/aceleben01/n5_banaro/totale_60.png
- anime_tusche_plus/code/ausgabe/aceleben01/n5_banaro/totale_90.png
- anime_tusche_plus/code/ausgabe/aceleben01/n5_banaro/ht_blackbeard.png
- anime_tusche_plus/code/ausgabe/aceleben01/n5_banaro/gk_ace.png
- anime_tusche_plus/code/ausgabe/aceleben01/n5_banaro/unten_ace.png
- anime_tusche_plus/code/ausgabe/aceleben01/n5_banaro/hut.png
- anime_tusche_plus/code/ausgabe/aceleben01/n5_banaro/hut_vignette.png
- anime_tusche_plus/code/ausgabe/aceleben01/n5_banaro/effekt_totale.png
- anime_tusche_plus/code/ausgabe/aceleben01/n5_banaro/effekt_unten.png
- anime_tusche_plus/code/ausgabe/aceleben01/n5_banaro/leer.png
- anime_tusche_plus/code/ausgabe/aceleben01/n5_banaro/leer_totale.png
- anime_tusche_plus/code/ausgabe/aceleben01/n5_banaro/links.png
- anime_tusche_plus/code/ausgabe/aceleben01/n5_banaro/links_30.png
- anime_tusche_plus/code/ausgabe/aceleben01/n5_banaro/rechts.png
- anime_tusche_plus/code/ausgabe/aceleben01/n5_banaro/rand_l.png
- anime_tusche_plus/code/ausgabe/aceleben01/n5_banaro/rand_r.png
- anime_tusche_plus/code/ausgabe/aceleben01/n5_banaro/tief.png
- anime_tusche_plus/code/ausgabe/aceleben01/n5_banaro/glut0.png
- anime_tusche_plus/code/ausgabe/aceleben01/n5_banaro/glut1.png
- anime_tusche_plus/code/ausgabe/aceleben01/n5_banaro/steht.png
- anime_tusche_plus/code/ausgabe/aceleben01/n5_banaro/sitz_hoch.png
- anime-aceleben01/blaetter/n5_banaro_totale.png
- anime-aceleben01/blaetter/n5_banaro_gk_beide.png
- anime-aceleben01/blaetter/n5_banaro_blackbeard_sitzt.png
- anime-aceleben01/blaetter/n5_banaro_leer.png

**Abweichungen vom Plan:**

- sitzH: Standard 188 statt 220 aus dem Steckbrief. Grund: Die echte Blackbeard-Figur sitzt auf SITZ_HOEHE 420 x SK 1,6 x massstab = 672 x massstab; bei 0,45 x 0,62 sind das 188 px. Mit 220 würde er über dem Block schweben. Für andere Maßstäbe sitzH = 672 x massstab übergeben.
- Farben heller als im Steckbrief und Ton schwächer ([0x1c2a5c, 0.22] statt 0.35): Mit den Steckbrief-Werten lag die mittlere Helligkeit bei 62–65 von 255, die Nachbar-Nachtszene muellberg_brand liegt bei 76–84. Jetzt 70–79. Mauer 0x766e84, Boden 0x5e576c, Fels 0x36324e, Himmel 0x181b3c (oben) bis 0x40347a (Horizont).
- Krater bei [640,352] statt [620,380] und kleiner (x 556–724): So liegt Aces Hutkrempe (etwa 315 px breit bei 0,45) am Anker hut [480,400] frei.
- Zusätzliche Option schleier (Standard 0.08) und zusätzliche Anker block_l, block_r, pfosten, schild, rad, mond, giebel; zusätzlich ort.kamera mit sechs Kamera-Vorschlägen.
- Zusätzliche Ebenen gegenüber dem Steckbrief: 12 (Rauchsäulen), 18 (ziehender Dunst), 34 (Staub, Funken, Asche hinter den Figuren), 88 (Nachtschleier). Auf Ebene 6 liegt zusätzlich ein Meerstreifen mit Mondglanz.
- Die Giebelwand hinter Blackbeard hat ihre Fenster erst ab Welt-y 1270, damit hinter seinem Kopf eine ruhige Fläche liegt; der Mond steht bei [800,1700].
- Bei manchen Kameras verdecken Giebel oder Rauchsäule den Mond ganz oder teilweise (HT Blackbeard: ganz verdeckt; GK beide: halb). Das ist die Parallaxe, kein Fehler.

**Offen:**

- Die Szene G03 selbst ist nicht gebaut: Feuerkugel, schwarze Wand, fallender Hut und Vignette sind Sache der Szene. Geprüft ist nur, dass der Ort sie trägt (mit Platzhaltern).
- Kein Clip gerendert, nur Einzelbilder. Die Bewegung ist über zwei Bildpaare mit 1 s Abstand und ein Bild bei 1,0 s (rieselnde Steinchen) belegt, nicht als laufender Film.
- Der Übergang 'vordergrund rauch' aus dem Bauplan ist nicht Teil des Orts; die Rauchfahnen auf Ebene 87 sind nur leichte Dauerbewegung.
- Nach der letzten kleinen Änderung (Staubwölkchen im Vordergrund entfernt) habe ich alle Bilder neu gerendert. Groß angesehen habe ich danach 9 davon (totale_60, gk_beide_60, ht_blackbeard, leer, leer_totale, rechts, links_30, glut0, glut1), 12 weitere verkleinert auf zwei Sammelbögen (gk_beide_90, totale_90, unten_ace, hut_vignette, effekt_totale, effekt_unten, links, rand_l, rand_r, tief, steht, sitz_hoch). gk_ace und hut habe ich in dieser letzten Fassung nicht mehr angesehen, nur die Fassungen davor (groß).
- Die Probe-Ansichten effekt_gk, leer_mitte und ohne_schleier stehen in der Probe-Datei, sind aber nicht gerendert.
- Bei sehr tiefer Kamera (y um 420–500) liegt die Fensterbank der Giebelwand hinter Blackbeards Kopf. Für die Kameras aus dem Bauplan (y 780 bis 1300) ist die Wand hinter dem Kopf frei.

## n6_felsinsel

Der Ort N6 ist neu gebaut, weil kein vorhandener Ort passt. Geprüft mit je einem gerenderten Bild: syrup_kueste (Bucht mit Schiff, Figuren stehen im Wasser), felsen.js breit (steiler Turm, Platz nur für zwei Stehende), fraueninsel (Palmen), t3_insel (nur Nacht), fuschia_hafen (Häuser, Windmühlen). Keiner hat einen Wechsel von Tag und Nacht.

felsinsel.js zeigt eine flache, grauviolette Felsplatte knapp über dem Wasser, rundum nur Meer, Horizont und Himmel. Es gibt eine Ansicht (platte) in drei Tageszeiten (tag, abend, nacht) und einen Zeitraffer (zyklus), in dem Sonne und Mond im Bogen wandern, der Himmel orange und dann blau wird, die Sterne kommen und der Dampf die Farbe der Tageszeit annimmt. Dazu Dampfschwaden als Option (Feuer trifft Wasser).

Am Bild geprüft: Tag mit Ace und Jinbe (nah, Totale, kniend, mit Dampf), Abend mit liegendem Ace und Whitebeard (nah, Totale, Hand reichen, Whitebeard allein, fliehende Crew links), Nacht (nah, Totale, leer), linker Teil und rechtes Ende der Platte, Zeitraffer an neun Stellen. Ace liegt flach auf einer Linie, Kopf links, der Liegeplatz ist frei von Steinen und Pfützen. Stehende Köpfe sind vor dem Himmel, der Horizont liegt auf Hüfthöhe. Zwei leere Tagbilder im Abstand von 1 Sekunde: 10 % der Pixel ändern sich, im Wasser 17 bis 33 %, der Himmel bleibt ruhig. Keine Fehler oder Warnungen im Browser-Log. Kein Math.random, kein Date.now, alles hängt an t.

Vier Bilder für Ali liegen im Ordner blaetter. Keine vorhandene Projektdatei wurde geändert, kein git. Aus dem Speicher wurde nichts verwendet; Alis Zusatzregeln stammen aus der Skill-Datei alis-zusatzregeln.md.

**Dateien:**

- anime_tusche_plus/code/film/aceleben01/orte/felsinsel.js
- anime_tusche_plus/code/film/aceleben01/szenen/_ort_felsinsel.js

**Aufruf:**

```js
IMPORT (in einer Szenen-Datei unter film/aceleben01/szenen/):
import { baue as baueFelsinsel } from '../orte/felsinsel.js';
import { legeOrt, figur, kamera } from './hilf_plus.js';

D03 (Kampf Ace gegen Jinbe, fünf Tage im Zeitraffer, Dampf):
const ort = legeOrt(b, baueFelsinsel, { zeit: 'tag', zyklus: [tStart, 0.8], naechte: 5, ende: 'abend', dampf: [tA, tB] });
const ace = figur(b, erstelleAce, { x: ort.anker.ace[0], y: ort.anker.ace[1], massstab: 0.45, ebene: 62, name: 'ace' });
const jinbe = figur(b, erstelleJinbe, { x: ort.anker.jinbe[0], y: ort.anker.jinbe[1], massstab: 0.45 * 0.8, ebene: 64, name: 'jinbe' });
kamera(b, t, [{ t: -1, x: 560, y: 900, zoom: 0.95 }]);          // nah, beide ganz im Bild
kamera(b, t, [{ t: -1, ...ort.totale }]);                       // Totale = { x: 620, y: 1180, zoom: 0.62 }
Dauer des Zeitraffers = dauer x Spanne. Spanne bei naechte 5: ende 'abend' = 10,5 · ende 'tag' = 10 · ende 'nacht' = 9. Also zyklus: [tStart, Satzlaenge / 10.5].

D04 (Abend, Ace liegt, Whitebeard steht):
const ort = legeOrt(b, baueFelsinsel, { zeit: 'abend' });
const ace = figur(b, erstelleAce, { x: ort.anker.liege_fuss[0], y: ort.anker.liege_fuss[1], massstab: 0.45, ebene: 66, name: 'ace', schatten: false });
liegen(ace, 1, { richtung: -1 });                               // Kopf liegt dann links bei ort.anker.liege_kopf
const wb = figur(b, erstelleWhitebeard, { x: ort.anker.whitebeard[0], y: ort.anker.whitebeard[1], massstab: 0.45 * FILM_MASSSTAB, ebene: 62, name: 'wb' });
kamera(b, t, [{ t: -1, x: 690, y: 1040, zoom: 0.66 }]);         // beide ganz im Bild, Sonne halb im Meer zwischen ihnen

Feste Nacht: legeOrt(b, baueFelsinsel, { zeit: 'nacht' }). Fester Dampf: { zeit: 'tag', dampf: 1 }.
JE BILD: ort.zeichne(t) mit derselben Zeit t, in der tStart, tA, tB angegeben sind (Filmzeit).

PROBE (einzelnes Bild):
cd /home/user/warum-du-so-denkst-videos/anime_tusche_plus/code && export RENDER_NO_SANDBOX=1
node render/render.mjs film/aceleben01 --bild 45 --param "o=test:ort_felsinsel;a:tag_d03;ohneut:1" --aus ausgabe/aceleben01/n6_felsinsel/tag_d03.png
Ansichten (a:): tag_d03, tag_leer, tag_weit, tag_knien, tag_links, tag_rechts, tag_dampf, abend_d04, abend_wb, abend_hand, abend_leer, abend_weit, abend_flucht, abend_rechts, nacht_d03, nacht_leer, nacht_weit, zyklus, zyklus_weit, zyklus_leer, dazu zum Vergleich alt_syrup, alt_syrup_wb, alt_felsen, alt_felsen_wb, alt_frauen, alt_t3, alt_hafen. Kamera von Hand: ;kx:<x>;ky:<y>;z:<zoom>. Schnell: ;q:PREVIEW.
```

**Optionen:**

teil: 'platte' (einzige Ansicht; die Totale ist nur Kamera, ort.totale).
zeit: 'tag' (Standard) | 'abend' (Sonne halb im Meer, rechts der Mitte) | 'nacht' (Mond, Sterne, keine Möwen).
zyklus: [t0, dauer] – Zeitraffer ab t0, Tag, Nacht, Tag … Jeder Tag und jede Nacht dauert 'dauer' Sekunden (Standard 0.8). Vor t0 steht alles wie bei zeit.
naechte: Zahl der Nächte (Standard 2; für fünf Tage: 5).
ende: 'tag' (Standard) | 'abend' | 'nacht' – so bleibt der Himmel nach dem Zeitraffer stehen ('abend' passt zum Anschluss an D04).
dampf: Zahl 0…1 (fest) | [t0, t1] (wächst 0,5 s, vergeht 0,9 s) | Funktion (t) => 0…1. Ohne Angabe kein Dampf.
dampfOrt: [x, y] Fußpunkt (Standard [560, 420], zwischen ace und jinbe).
gestirn: [x, y] Platz von Sonne oder Mond für die gewählte zeit (Schicht-Koordinaten bei Parallaxe 0,3).
figurenLicht: 0 schaltet den Farbschleier über den Figuren ab (Standard an: Abend 8 % Orange, Nacht 16 % Dunkelblau, Ebene 87 und 87.1). Leuchtendes Feuer der Szene auf Ebene 88 oder höher legen.
Am Ort zusätzlich: ort.totale, ort.horizontY, ort.platte, ort.liege, ort.tau(t), ort.abend(t), ort.nacht(t), ort.dampfK(t), ort.gestirnWelt(kx, ky, t), ort.zeit, ort.ton.

**Maße und Anker:**

Ort: breite 3600 (x −1260 … 2340), hoehe 3200, y0 −500, boden = 400. Gemalt ist mehr (x −1900 … 2980).
Platte: Oberseite y 300 (vordere Kante) bis y 500 (hintere Kante), x −1900 … 1840. Das rechte Ende (x 1840) ist rund und im Bild. Nach links läuft die Platte aus dem Ort hinaus. Wasser vorn ab etwa y 220.
Frei und eben (keine Steine, keine Pfützen, nur feine Risse): x −250 … 1510 bei y 335 … 470. Liegeplatz: x 40 … 800 auf y 345.
Horizont: y 740 bei Kamera (540, 960).
Figuren: geprüft mit Ace 0.45, Jinbe 0.45 x 0.8, Whitebeard 0.45 x FILM_MASSSTAB, Crew 0.45 auf y 340 … 470. Empfohlen 0.40 bis 0.50. Ebenen der Figuren 50 bis 71; weiter vorn (kleineres y) höhere Ebene.
Kamera: nah { x: 560, y: 900, zoom: 0.95 } · D04 { x: 690, y: 1040, zoom: 0.66 } · Totale ort.totale = { x: 620, y: 1180, zoom: 0.62 }.
Anker: mitte [540,400] · ace [300,400] · jinbe [820,405] · kampf [560,400] · liege [420,345] · liege_fuss [770,345] · liege_kopf [80,345] · whitebeard [1250,410] · feuerwand [−120,400] · flucht_start [−300,440] · flucht_ende [−1100,440] · kante_r [1840,400] · kante_l [−1260,400] · kante_vorn [540,300] · kante_hinten [540,500] · horizont [540,740] · gestirn (tag [300,1640], abend [730,774], nacht [760,1560]) · schiff_fern [1500,740] · brocken_l [−640,488] · brocken_r [1700,486].
Ebenen: 0 Himmel · 0.9 Sterne · 1 Sonne und Mond · 3 Wolken · 4 Möwen hoch · 6 Horizont, fernes Meer, ferne Klippen · 10 und 14 Wellenbänder, Felszacken · 16.9 Möwen tief · 24 Brandung hinten · 26 Platte · 30 Risse, Pfützen, Tang · 32 Brocken · 46 Dampf hinter den Figuren · 82 Schaum vorn · 84 Felsspitzen vorn · 85 und 85.4 große Wellen vorn · 86 Gischt · 86.8 Dampf vor den Beinen · 87 und 87.1 Farbschleier. Im Zeitraffer liegt jede Schicht dreimal (Tag Nr., Abend Nr. + 0.3, Nacht Nr. + 0.6).

**Bilder:**

- anime-aceleben01/blaetter/n6_felsinsel_tag_d03.png
- anime-aceleben01/blaetter/n6_felsinsel_abend_d04.png
- anime-aceleben01/blaetter/n6_felsinsel_nacht_zeitraffer_dampf.png
- anime-aceleben01/blaetter/n6_felsinsel_totale.png
- anime_tusche_plus/code/ausgabe/aceleben01/n6_felsinsel/tag_d03.png
- anime_tusche_plus/code/ausgabe/aceleben01/n6_felsinsel/abend_d04.png
- anime_tusche_plus/code/ausgabe/aceleben01/n6_felsinsel/nacht_d03.png
- anime_tusche_plus/code/ausgabe/aceleben01/n6_felsinsel/tag_weit.png
- anime_tusche_plus/code/ausgabe/aceleben01/n6_felsinsel/tag_knien.png
- anime_tusche_plus/code/ausgabe/aceleben01/n6_felsinsel/tag_dampf.png
- anime_tusche_plus/code/ausgabe/aceleben01/n6_felsinsel/tag_leer_a.png
- anime_tusche_plus/code/ausgabe/aceleben01/n6_felsinsel/tag_links.png
- anime_tusche_plus/code/ausgabe/aceleben01/n6_felsinsel/tag_rechts.png
- anime_tusche_plus/code/ausgabe/aceleben01/n6_felsinsel/abend_leer.png
- anime_tusche_plus/code/ausgabe/aceleben01/n6_felsinsel/abend_rechts.png
- anime_tusche_plus/code/ausgabe/aceleben01/n6_felsinsel/abend_wb.png
- anime_tusche_plus/code/ausgabe/aceleben01/n6_felsinsel/abend_hand.png
- anime_tusche_plus/code/ausgabe/aceleben01/n6_felsinsel/abend_weit.png
- anime_tusche_plus/code/ausgabe/aceleben01/n6_felsinsel/abend_flucht.png
- anime_tusche_plus/code/ausgabe/aceleben01/n6_felsinsel/nacht_leer.png
- anime_tusche_plus/code/ausgabe/aceleben01/n6_felsinsel/nacht_weit.png
- anime_tusche_plus/code/ausgabe/aceleben01/n6_felsinsel/zyk_15.png
- anime_tusche_plus/code/ausgabe/aceleben01/n6_felsinsel/zyk_42.png
- anime_tusche_plus/code/ausgabe/aceleben01/n6_felsinsel/zyk_48.png
- anime_tusche_plus/code/ausgabe/aceleben01/n6_felsinsel/zyk_66.png
- anime_tusche_plus/code/ausgabe/aceleben01/n6_felsinsel/zyk_78.png
- anime_tusche_plus/code/ausgabe/aceleben01/n6_felsinsel/zyk_abend.png
- anime_tusche_plus/code/ausgabe/aceleben01/n6_felsinsel/zyk_nacht.png
- anime_tusche_plus/code/ausgabe/aceleben01/n6_felsinsel/zyk_ende.png
- anime_tusche_plus/code/ausgabe/aceleben01/n6_felsinsel/alt_syrup.png
- anime_tusche_plus/code/ausgabe/aceleben01/n6_felsinsel/alt_felsen_wb.png
- anime_tusche_plus/code/ausgabe/aceleben01/n6_felsinsel/alt_frauen.png
- anime_tusche_plus/code/ausgabe/aceleben01/n6_felsinsel/alt_t3.png
- anime_tusche_plus/code/ausgabe/aceleben01/n6_felsinsel/alt_hafen.png

**Abweichungen vom Plan:**

- Horizont bei y 740 statt 1000: so liegt er auf Hüfthöhe und stehende Köpfe stehen frei vor dem Himmel.
- Parallaxe der Meerschichten 0.3 / 0.42 / 0.62 statt 0.2 / 0.3 / 0.55.
- Sonne und Mond stehen so, dass sie bei Zoom 1 im Bild sind (Tag [300,1640], Abend x 730, Mond [760,1560]) statt bei [1250,1500]. Mit der Option gestirn lässt sich das ändern.
- Die Platte hat kein linkes Ende bei −760. Sie läuft nach links aus dem Ort hinaus, weil flucht_ende bei −1100 liegt. kante_l ist der linke Ortsrand [−1260,400].
- Hintere Kante der Platte bei y 500 (zuerst 470), damit mehr Standtiefe da ist.
- Liegeplatz auf y 345 statt auf boden 400, damit der liegende Ace vor den Stehenden liegt. Neue Anker liege_fuss und liege_kopf, weil liegen() über die Füße kippt.
- Zusätzliche Optionen: naechte, ende, dampfOrt, gestirn, figurenLicht. dampf nimmt auch [t0, t1] oder eine Funktion.
- Zusätzliche Anker: kampf, kante_vorn, kante_hinten, schiff_fern, brocken_l, brocken_r.
- Fels ist kühles Grauviolett (nicht der Sandstein aus felsen.js). Meer- und Himmelsfarben sind die aus meer.js.
- ort.ton färbt die Figuren nicht (das macht der Motor nicht). Dafür liegt ein dünner Farbschleier auf Ebene 87.

**Offen:**

- Fehlgriff, bereits behoben: Ein fremdes Hilfsskript im gemeinsamen Scratchpad hat vier meiner Probebilder (abend_d04.png, tag_weit.png, tag_knien.png, abend_flucht.png, je 48166 Byte Fehlerbild) in den Ausgabe-Ordner eines anderen Helfers geschrieben: code/ausgabe/aceleben01/n5_banaro/. Ich habe genau diese vier Dateien nach Prüfung der Größe wieder gelöscht. Falls der Helfer n5_banaro dort eigene Dateien mit genau diesen Namen hatte, wären sie überschrieben worden; seine sichtbaren Dateien heißen a_* und b_*, daher ist das unwahrscheinlich. Bitte kurz gegenprüfen.
- Nur Einzelbilder gerendert, kein Clip. Die Bewegung ist über zwei Bilder im Abstand von 1 Sekunde und über neun Zeitraffer-Bilder geprüft, nicht als laufender Film.
- tag_leer.png und abend_leer.png in voller Qualität sind gerendert, angesehen habe ich davon nur die PREVIEW-Fassung. Alle anderen genannten Bilder habe ich angesehen.
- Feuerwand, Feuerfäuste und Wasserstrahlen gehören zur Szene, nicht zum Ort. Der Ort liefert nur den Dampf und den Anker feuerwand.
- Ein fernes Schiff (Moby Dick) ist nicht gezeichnet. Dafür gibt es den Anker schiff_fern [1500,740]; eigene Gruppe auf Ebene 7 bis 9 mit Parallaxe 0.3.
- Im Zeitraffer wird die Welt dreimal gemalt. Ein Bild in voller Qualität braucht damit etwa 23 s statt 15 s.
- Am Ende des Zeitraffers mit ende 'abend' steht die Sonne bei Kamera x 560 knapp hinter Jinbe. Bei Bedarf mit gestirn oder der Kamera verschieben.
- Die Dauer des Zeitraffers muss die Szene an den Satz anpassen: dauer = Satzlänge / 10,5 bei naechte 5 und ende 'abend'.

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

## schatten

Der Schatten-Baustein `schatten_plus.js` und die Probe `_schatten.js` sind fertig. Alle neun Schatten habe ich in voller Qualität gerendert und angesehen; kein Render brachte eine Fehler- oder Warnmeldung des Browsers.

Für Ali liegen vier Blätter in `blaetter/` (je mehrere Probebilder nebeneinander): Wolken Roger und Whitebeard, Schattenwand mit Ruderboot, Vater mit Hand, Marine-Chef mit Ace und Piraten.

**Ist am Umriss allein erkennbar, wer es ist?**
- **Roger (A02, C06):** ja. Wildes Haar, dünner Schnurrbart mit zwei Spitzen nach oben, hoher Kragen, Mantelschultern. Der Zerfall läuft Schultern zuerst, Kopf zuletzt; am Tag mit Grinsen als hellem Spalt.
- **Whitebeard-Wolke (D02):** ja. Kopftuch mit Knoten und Halbmond-Bart, breiter als der Kopf.
- **Marine-Chef (H02):** ja. Möwe auf der Kappe, Haarwolken, Zopfbart, Mantel mit leeren Ärmeln, Hörer am Mund, zwei weiße Brillengläser.
- **Sabos Vater (C02):** ja. Zylinder, eckiger Mantel, Stock. Die Hand in Farbe kommt mit Ärmel aus dem Schatten und liegt an Sabos Handgelenk; Sabo schaut ernst, kein Schmerzgesicht.
- **Thatch und Teach (F02):** ja. Thatch mit runder Tolle und Frucht, Teach rund mit Locken und Kopftuch-Knoten. Teach wächst hinter Thatch hoch, und wo beide sich decken, wird es dunkler, sodass Thatch lesbar bleibt. Teach sitzt auch klein im Ruderboot.
- **Ace von hinten (E03):** ja. Hut mit breiter Krempe, Stachelhaar, V-Rücken, knielange Shorts.
- **Piraten (B05):** drei ruhige stehende Männer, gut zu unterscheiden.

Thatch, Teach, Ace und Whitebeard habe ich neben den echten Figuren der anderen Helfer als Schattenriss verglichen und danach die Proportionen angepasst. Kein Schatten zeigt eine Wunde, einen Schlag, eine Waffe oder ein verletztes Kind.

Alles hängt nur am Zustand: Derselbe Frame zweimal gerendert ergab bei zwei Ansichten byte-gleiche Bilder; kein `Math.random`, kein `Date.now`. Ich habe keine vorhandene Datei geändert, kein git und kein npm benutzt und keine Memory-Notiz gelesen.

**Dateien:**

- anime_tusche_plus/code/flach2d/schatten_plus.js
- anime_tusche_plus/code/film/aceleben01/szenen/_schatten.js
- anime-aceleben01/blaetter/schatten_wolken_roger_whitebeard.png
- anime-aceleben01/blaetter/schatten_wand_thatch_teach.png
- anime-aceleben01/blaetter/schatten_vater_hand.png
- anime-aceleben01/blaetter/schatten_chef_ace_piraten.png

**Aufruf:**

```js
IMPORT (in einer Szenen-Datei unter film/aceleben01/szenen/):
import { erstelleSchatten, setzeSchatten, ZEITEN, MASSE, HAND_FARBEN, WER } from '/flach2d/schatten_plus.js';

GRUNDFORM
const s = setzeSchatten(b, { wer, x, y, massstab, ebene, parallaxe, ...optionen });   // baut den Schatten und legt ihn auf eine Ebene der Bühne (Standard ebene 27, parallaxe 1)
je Bild:  s.zustand.<name> = ...;  s.aktualisiere();
Ohne Bühne: const s = erstelleSchatten(stil, { wer, x, y, massstab, ... });  → { wurzel, zustand, aktualisiere(), punkte(), wer, istSchatten }
Weltpunkt eines Ankers: s.wurzel.position + s.punkte().<name>.p × massstab

A02 / C06 ROGER (Wolkenschatten, so in der Probe gerendert)
const ace = klippeAce(b, { besetzung: 'ace', kamera: false });            // aus hilf_ace_faeden.js
const s = setzeSchatten(b, { wer: 'roger', zeit: 'abend', ebene: 5, parallaxe: 0.14, massstab: 0.62 });   // corvo_berg: Wolken-Parallaxe 0.14
je Bild: const p = b.zuWelt(560, 1420, 0.14); s.wurzel.position.set(p[0], p[1], 0);
         s.zustand.t = sek; s.zustand.form = 0.5 + 0.5 * k; s.zustand.zerfall = 0; s.aktualisiere();      // Satz 8 „stirbt“: zerfall 0 → 1
C06 am Tag über dem Meer: setzeSchatten(b, { wer: 'roger', zeit: 'tag', ebene: 5, parallaxe: 0.12, massstab: 0.7 }); s.zustand.grinsen = 0…1

D02 WHITEBEARD-WOLKE
const s = setzeSchatten(b, { wer: 'whitebeard', zeit: 'tag', ebene: 5, parallaxe: 0.12, massstab: 0.7 });  s.zustand.form = 1; s.zustand.t = sek; s.aktualisiere();

F02 SCHATTENWAND (Ort whitebeard_deck, teil 'wand', Wandfuß y 470, Ebene 27 ist frei)
const ort = legeOrt(b, baueWbDeck, { teil: 'wand' });
const te = setzeSchatten(b, { wer: 'teach',  x: 650, y: 470, massstab: 0.5, ebene: 27 });
const th = setzeSchatten(b, { wer: 'thatch', x: 400, y: 470, massstab: 0.5, ebene: 27 });
je Bild: const sw = Math.sin(ort.laterneWinkel(sek)) * 4;
         Object.assign(te.zustand, { nah: k, schwank: sw }); te.aktualisiere();                 // nah 0.15 = klein neben Thatch, 1 = riesig hinter ihm
         Object.assign(th.zustand, { arm: 1, schwank: sw, wind: Math.sin(sek * 2) }); th.aktualisiere();

F02 RUDERBOOT (Totale, Ort meer zeit 'nacht')
const te = setzeSchatten(b, { wer: 'teach', ruder: true, massstab: 0.2, ebene: 44, farbe: 0x1a1622 });
const boot = ding(b, erstelleRuderboot, { massstab: 0.2, ebene: 46 });                          // hilf_faeden.js / schiffe_plus.js; das Boot zeichnet die Ruder
je Bild: boot.zustand.rudern = sek * 2.2; boot.zustand.wiegen = sek * 1.4; boot.halter.position.set(540, wy, 0); boot.neu?.();
         const sitz = boot.d.punkte().sitz.p; te.wurzel.position.set(540 + sitz[0] * 0.2, wy + sitz[1] * 0.2 - 16, 0); te.aktualisiere();

C02 VATER UND HAND (Ort muellberg_brand, teil 'hang', zeit 'abend', feuer 0)
const MS = 0.55, sabo = figur(b, erstelleSaboKind, { x: 540, y: 400, massstab: MS, ebene: 60, name: 'sabo' });
const h = setzeSchatten(b, { wer: 'vaterhand', massstab: 0.5, armBreite: 52, ebene: 62 });      // Hand: vor Sabo, hinter dem Vater-Schatten
const v = setzeSchatten(b, { wer: 'vater', x: 900, y: 380, massstab: MS, ebene: 64 });
je Bild (nach der Pose von Sabo und fertig(sabo)):
  const e = punktWelt(sabo, 'unterarm_L'), hd = punktWelt(sabo, 'hand_L'), g = [e[0] + (hd[0] - e[0]) * 0.62, e[1] + (hd[1] - e[1]) * 0.62];
  v.zustand.faellt = k; v.zustand.greift = 1; v.aktualisiere();
  const sp = v.punkte().schulter_frei.p, schulter = [v.wurzel.position.x + sp[0] * MS, v.wurzel.position.y + sp[1] * MS];
  h.richte(g, schulter); h.zustand.hand = k2; h.aktualisiere();                                  // richte() setzt Ort, Drehung und Ärmellänge

H02 MARINE-CHEF (Ort marineford, teil 'geruest', Anker geruest_oben [1050, 800])
const s = setzeSchatten(b, { wer: 'marinechef', x: 1050, y: 800, massstab: 0.3, ebene: 60 });
je Bild: Object.assign(s.zustand, { arm: k, sprech: Math.sin(sek * 6), wind: Math.sin(sek * 1.3), t: sek }); s.aktualisiere();

E03 ACE VON HINTEN (Ort whitebeard_deck, teil 'segel'; bei x 540 steht der Mast, darum daneben)
const s = setzeSchatten(b, { wer: 'ace_ruecken', x: 330, y: 400, massstab: 0.5, ebene: 60 });
je Bild: Object.assign(s.zustand, { kopf: k, wind: Math.sin(sek * 1.7), atem: Math.sin(sek * 2.1) }); s.aktualisiere();

B05 PIRATEN-SCHATTEN (ruhig stehend)
const ps = [0, 1, 2].map((nr) => setzeSchatten(b, { wer: 'pirat', nr, x: [200, 560, 900][nr], y: 470, massstab: [0.46, 0.5, 0.44][nr], ebene: 27 }));
je Bild: p.zustand.schwank = Math.sin(sek * 1.15) * 0.6; p.zustand.atem = Math.sin(sek * 2 + i); p.aktualisiere();

PROBE RENDERN (aus code/, RENDER_NO_SANDBOX=1):
node render/render.mjs film/aceleben01 --bild 30 --param "o=test:schatten;ohneut:1;a:<ansicht>;k:<0…1>" --aus ausgabe/aceleben01/schatten/<name>.png
Ansichten: roger, roger_zerfall, roger_tag, wb_wolke, chef, chef_nah, vater, hand, hand_weit, wand, wand_eins, wand_arm, boot, boot_eigen, ace, piraten, vgl_thatch, vgl_teach, vgl_wb, vgl_ace, blank
```

**Optionen:**

WER: 'roger', 'whitebeard' (Wolkenschatten), 'marinechef', 'vater', 'vaterhand', 'thatch', 'teach', 'ace_ruecken', 'pirat' (Liste auch in WER).

OPTIONEN für alle: x, y, massstab, farbe, deckkraft 0…1, saum (px, weicher Rand), saumDeck, schablone 1|2 (gleiche Nummer auf derselben Ebene = eine Fläche; Standard teach 2, sonst 1), ordnung (teach 0, sonst 40), eins: true (schablone 1 und ordnung 40 zum Verschmelzen). setzeSchatten dazu: ebene (27), parallaxe (1), mit (anderer Schatten: gleiche Gruppe).
Nur Wolken: zeit 'abend' | 'tag' | 'sturm' (Farben in ZEITEN), wolke, wolkeSchatten, bank: false (ohne helle Wolkenbank).
Nur pirat: nr 0 (Dreispitz mit Feder, Mantel) | 1 (massiger Glatzkopf) | 2 (Rundlicher mit Zipfelmütze).
Nur teach: ruder: true (sitzt, Hände vorn; die Ruder zeichnet das Boot) oder ruder: 'eigen' (zeichnet zwei Ruder selbst).
Nur vater: seite 1 | -1 (1 = Stock rechts im Bild, freier Arm links; -1 gespiegelt).
Nur vaterhand: seite 1 | -1, armBreite (Breite des Kinderarms im Maß der Hand, Probe 52), aermel (Länge, Standard 900).
Nur marinechef: rand (Farbe des hellen Rands, Standard 0x50536a).

ZUSTAND (je Bild setzen, dann aktualisiere()):
Wolken: form 0…1 (lose Wolken → Gestalt; in A02 bei 0.5 anfangen), zerfall 0…1 (Schultern zuerst, Kopf zuletzt; ab 0.55 lösen sich die Fetzen auf), grinsen 0…1 (heller Spalt, nur roger), t (Sekunden, Wolken quellen leise).
marinechef: arm 0…1 (Hörer zum Mund), sprech -1…1 (Kopf nickt), wind -1…1 (Mantel, leere Ärmel), t (Möwe wippt).
vater: faellt 0…1 (schiebt sich ins Bild), fallVon [dx, dy] (Standard von der Stock-Seite: [seite*560, -120]), atem -1…1, greift 0|1 (1 = der freie Arm fehlt, weil die Hand in Farbe zugreift).
vaterhand: hand 0…1 (0 offen, 1 Finger um den Arm), rot (Bogenmaß), laenge (Ärmel); bequemer: richte(griffWelt, schulterWelt).
thatch: arm 0…1 (Frucht unten … neben dem Kopf), frucht 0|1, schwank -1…1, wind.
teach: nah 0…1 (Größe 0.55-fach bis 1.5-fach um die Füße; 0.47 = Größe 1), schwank, zug 0…1 (nur mit ruder).
ace_ruecken: kopf 0…1 (Kopf hebt sich), wind -1…1, atem -1…1.
pirat: schwank, atem.

Gesichter und Posen: keine (Schatten haben kein Gesicht; gesicht() und pose() sind leere Funktionen).
Tageszeiten: nur die Wolkenschatten (abend, tag, sturm). Gerendert und angesehen: abend und tag. 'sturm' ist NICHT gerendert.

**Maße und Anker:**

MASSE bei massstab 1 (Export MASSE), Ursprung und Bodenhöhe:
- roger, whitebeard: rund 900 breit, 1100 hoch, Ursprung = Mitte der Gestalt (kein Boden). Film: massstab 0.62 (Klippe A02) bis 0.7 (Meer), Ebene 5, Parallaxe wie die Wolken des Orts (corvo_berg 0.14, meer 0.12). Anker: mitte [0,0], oben [0,550], unten [0,-550], dazu je Teil schulter_R, schulter_L, brust, kopf (roger auch kragen).
- marinechef: Ursprung = Boden zwischen den Füßen (y 0). Kappe bis 2301, Möwe bis 2442, rund 1300 breit. Film: massstab 0.3 auf dem Gerüst (Anker geruest_oben [1050,800]). Anker: fuss, kopf, mund, hand, hoerer, kappe, oben.
- vater: Boden y 0, Scheitel 1530, Zylinder bis 1816, rund 760 breit (mit Stock). Film: massstab 0.55 (wie Sabo als Kind), Ebene 64. Anker: fuss, kopf, oben, stock, schulter_frei (hier kommt der Ärmel heraus), schulter_stock.
- vaterhand: Ursprung = Mitte des Griffs. Hand 104 breit, Ärmel 900 lang. Film: massstab 0.5, Ebene 62. Anker: griff, gelenk, aermel_ende.
- thatch: Boden y 0, Scheitel 1600, Tolle bis 1757. Film: massstab 0.5, Wandfuß y 470, Ebene 27. Anker: fuss, kopf, oben, hand, frucht.
- teach: Boden y 0, Kopftuch bis 1820 bei Größe 1 (wächst mit nah bis 1.5-fach). Film: massstab 0.5 an der Wand; im Boot massstab 0.2 (Ursprung dann der Sitz). Anker: fuss, kopf, oben, sitz.
- ace_ruecken: Boden y 0, Krempe 1548, Hut bis 1714, rund 560 breit. Film: massstab 0.5, Anker vor_segel des Orts liegt bei [540,400] (dort steht aber der Mast, darum x 330). Anker: fuss, kopf, oben, ruecken, hand_R, hand_L.
- pirat: Boden y 0, Höhe 2006 / 1652 / 1750 (nr 0 / 1 / 2). Film: massstab 0.44 bis 0.5. Anker: fuss, kopf, oben.
Ebenen im Film: Schattenwand 27; Wolkenschatten 5 (Möwen des Orts liegen auf 6 davor); C02: Kind 60 < Hand 62 < Vater-Schatten 64.

**Bilder:**

- anime_tusche_plus/code/ausgabe/aceleben01/schatten/fertig/roger_a02.png
- anime_tusche_plus/code/ausgabe/aceleben01/schatten/fertig/roger_zerfall.png
- anime_tusche_plus/code/ausgabe/aceleben01/schatten/fertig/roger_tag.png
- anime_tusche_plus/code/ausgabe/aceleben01/schatten/fertig/wb_wolke.png
- anime_tusche_plus/code/ausgabe/aceleben01/schatten/fertig/chef.png
- anime_tusche_plus/code/ausgabe/aceleben01/schatten/fertig/chef_nah.png
- anime_tusche_plus/code/ausgabe/aceleben01/schatten/fertig/vater.png
- anime_tusche_plus/code/ausgabe/aceleben01/schatten/fertig/hand.png
- anime_tusche_plus/code/ausgabe/aceleben01/schatten/fertig/hand_weit.png
- anime_tusche_plus/code/ausgabe/aceleben01/schatten/fertig/wand_klein.png
- anime_tusche_plus/code/ausgabe/aceleben01/schatten/fertig/wand_nah.png
- anime_tusche_plus/code/ausgabe/aceleben01/schatten/fertig/boot.png
- anime_tusche_plus/code/ausgabe/aceleben01/schatten/fertig/ace.png
- anime_tusche_plus/code/ausgabe/aceleben01/schatten/fertig/piraten.png
- anime_tusche_plus/code/ausgabe/aceleben01/schatten/fertig/blank.png
- anime_tusche_plus/code/ausgabe/aceleben01/schatten/vgl_thatch_v2.png
- anime_tusche_plus/code/ausgabe/aceleben01/schatten/vgl_teach_v2.png
- anime_tusche_plus/code/ausgabe/aceleben01/schatten/vgl_ace_v2.png
- anime_tusche_plus/code/ausgabe/aceleben01/schatten/vgl_wb_v2.png
- anime_tusche_plus/code/ausgabe/aceleben01/schatten/roger_zerfall_v6a.png
- anime_tusche_plus/code/ausgabe/aceleben01/schatten/roger_zerfall_v6c.png
- anime_tusche_plus/code/ausgabe/aceleben01/schatten/roger_v5k0.png
- anime_tusche_plus/code/ausgabe/aceleben01/schatten/vater_v5.png
- anime_tusche_plus/code/ausgabe/aceleben01/schatten/hand_v3k0.png
- anime_tusche_plus/code/ausgabe/aceleben01/schatten/wand_eins_v2.png
- anime_tusche_plus/code/ausgabe/aceleben01/schatten/wand_arm_v1.png
- anime_tusche_plus/code/ausgabe/aceleben01/schatten/boot_eigen_v1.png
- anime-aceleben01/blaetter/schatten_wolken_roger_whitebeard.png
- anime-aceleben01/blaetter/schatten_wand_thatch_teach.png
- anime-aceleben01/blaetter/schatten_vater_hand.png
- anime-aceleben01/blaetter/schatten_chef_ace_piraten.png

**Abweichungen vom Plan:**

- Ace von hinten ist 1714 hoch (Krempe 1548), nicht rund 1900 wie im Steckbrief. Grund: Die echte Ace-Figur misst mit Hut 1712 (per vgl_ace gemessen).
- Rogers Schnurrbart ragt seitlich über das Gesicht hinaus und ist fast so breit wie das Haar. Der Steckbrief wollte ihn schmaler als den Kopf; so war er am Bild nicht lesbar. Er bleibt dünn und zeigt nach oben, also keine Verwechslung mit Whitebeard.
- Roger zerfällt in 5 Wolkenfetzen (zwei Schultern, Brust, Kragen, Kopf), die ab zerfall 0.55 kleiner werden und verschwinden.
- Deckkraft: Die Bühne mischt im Licht-Raum, darum wirkt ein Schatten heller als seine Zahl (0.85 sieht aus wie rund 0.63, am Pixel gemessen). Ace hat deshalb den Standard 0.965 statt 0.85; über dem Meer scheint trotzdem etwas Blau durch. Wand (0.80 plus Saum 0.35) und Wolken (0.75 und 0.80) habe ich bei den Zahlen des Steckbriefs gelassen, weil sie am Bild gut aussehen.
- Der Marine-Chef ist nicht nur ein Umriss mit Rand. Der Arm mit dem Hörer liegt als eigene Schicht in einem Mittelton vor dem Körper, der Hörer ist hellgrau (0x8a8ca0), Zopfbart und Mantelkanten sind im hellen Ton. Ohne das war der Arm vor dem dunklen Körper unsichtbar.
- Sabos Vater hat zusätzlich die Option seite und die Zustände greift und fallVon. Die Hand ist ein eigener wer ('vaterhand') mit richte(griff, schulter), nicht nur ein Zustand am Vater.
- Die Hand sitzt in der Probe bei 62 % zwischen Ellbogen und Hand, also am Handgelenk. Sabos Hand schaut dahinter heraus. Der Steckbrief sagt 'umschließt den Unterarm ganz'.
- Für B05 gibt es einen eigenen wer 'pirat' (nr 0 bis 2, ruhig stehend) in diesem Baustein, wie der Bauplan v2 empfiehlt. Die fertige Wand aus muellberg_schuppen (Faust, hängender Junge) habe ich nicht benutzt. Die Bretterwand im Probebild ist nur eine einfache Wand der Probe, kein Ort.
- Im Ruderboot hält Teach die Ruder nicht selbst. Mit ruder: true sitzt er mit den Händen vorn, die Ruder zeichnet erstelleRuderboot. ruder: 'eigen' gibt es, aber die eigenen Ruder sind dunkel und liegen hinter dem Boot, kaum sichtbar (boot_eigen_v1).
- Ace steht in der Probe bei x 330 statt am Anker vor_segel [540,400], weil dort der Mast des Orts steht und durch den Schatten schien.
- Die vier PNGs für Ali sind Blätter aus mehreren Probebildern nebeneinander, damit alle Wünsche des Steckbriefs in höchstens vier Dateien passen.

**Offen:**

- Im H02-Bild fehlt Ace auf dem Gerüst. Der Steckbrief wünscht 'Gerüst, Ace und Schatten'; die Probe zeigt nur den Marine-Chef am Gerüst.
- Die Sprech-Schnecke als farbiges Ding für die Nahaufnahme ist nicht Teil dieses Pakets.
- Nicht gerendert und nicht angesehen: zeit 'sturm' der Wolkenschatten, seite -1 bei vater und vaterhand, thatch mit frucht 0.
- Nicht einzeln geprüft: die Zustände wind und sprech des Marine-Chefs und fallVon mit eigenen Werten. Sie laufen in den Proben nur mit kleinen Werten mit.
- Der Whitebeard-Schatten ist nur in der Tagfarbe über dem Meer gerendert, nicht am Abend.
- Über-die-Schulter-Umrisse (Garp, Ace als Kind, Ace mit Decke; Steckbrief 12.3) sind nicht gebaut. Sie standen nicht in den Bauplan-Zeilen dieses Auftrags.
- Am Tag liegt eine weiße Wolke des Orts meer hinter dem Kopf des Wolkenschattens, und ihre Linie scheint durch. Die Szene kann den Schatten verschieben oder kleiner setzen.
- Mit eins: true (Ansicht wand_eins) verschmelzen Thatch und Teach zu einer Fläche; dann geht Thatch im großen Schatten unter. Für F02 empfehle ich den Standard ohne eins.
- Ali muss noch entscheiden: C02 am Müllberg, B05 mit eigenen ruhigen Schatten, und ob Ace in E03 leicht durchscheinend (Standard) oder mit deckkraft 1 ganz deckend sein soll.
- Alle Bilder sind Einzelbilder. Bewegte Clips habe ich nicht gerendert.

## schiffe

Die vier Schiffe S1 bis S4 stehen in der neuen Datei flach2d/schiffe_ace_plus.js (661 Zeilen). Alle vier sind auf orte/meer.js mit Figur an Bord gerendert und angesehen, dazu ein Blatt mit allen vier.

- **S1 Whitebeards Schiff:** weißer Rumpf, runder Walkopf als Bug mit Maullinie und Auge, drei Masten. Das Zeichen auf Hauptsegel und Flagge kommt aus hilf_whitebeard_plus.js. Whitebeard steht auf dem Walkopf (Punkt stand).
- **S2 Feuer-Boot:** gelbes Boot mit spitzem Bug, kleinem Segel und rundem Antrieb am Heck. Die Flamme schlägt nach hinten, Ace steht im Boot.
- **S3 Spade-Schiff:** ein Mast, Segel mit schwarzem Pik, schwarze Flagge mit Totenkopf vor einem Pik. Ace steht am Bug, zwei Leute stehen an Deck hinter der Reling.
- **S4 Kriegsschiff:** graublau mit weißem Band, weiße Segel mit der blauen Strichschrift MARINE, Kanonen. Ruffy steht am Bug.

Diese Zustände sind ebenfalls gerendert und angesehen:
- **S1:** Bugansicht, Auftauchen von der Seite und von vorn in mehreren Stufen, nass mit Halbmast.
- **S2:** Sturm mit Neigung, einfache Bugansicht.
- **S3:** Bugansicht, Nahbild im Film-Massstab.
- **S4:** Fall mit Bruch und zerfetzten Segeln.
- **Fern:** Schattenriss von S1 und S4, S4 mit Suchlicht.

Jedes Schiff lässt sich in zwei Schichten bauen (hinten und vorn), damit Figuren dazwischen stehen. Das ist an S2 und S3 geprüft, bei S1 und S4 mit kleinen Figuren auf den übrigen Punkten.

Die Bewegung hängt nur am zustand und an der Zeit, ohne Zufall. Zwei Bilder zu einem späteren Zeitpunkt (Bild 75) sehen stimmig aus. Der Render meldete keine Fehler oder Warnungen.

Ich habe keine vorhandene Datei geändert und kein git benutzt. Die Anker- und Maßzahlen stammen aus einem Node-Lauf von aktualisiere() und punkte(). Aus dem Speicher habe ich nichts verwendet.

Vier Bilder für Ali liegen in /home/user/warum-du-so-denkst-videos/anime-aceleben01/blaetter/: schiffe_blatt.png, schiffe_s1_whitebeard.png, schiffe_s2_feuerboot.png, schiffe_s3_spade.png. S4 ist auf dem Blatt zu sehen; die Einzelbilder liegen in ausgabe/aceleben01/schiffe/.

**Dateien:**

- anime_tusche_plus/code/flach2d/schiffe_ace_plus.js
- anime_tusche_plus/code/film/aceleben01/szenen/_schiffe_ace.js
- anime-aceleben01/blaetter/schiffe_blatt.png
- anime-aceleben01/blaetter/schiffe_s1_whitebeard.png
- anime-aceleben01/blaetter/schiffe_s2_feuerboot.png
- anime-aceleben01/blaetter/schiffe_s3_spade.png

**Aufruf:**

```js
IMPORT in einer Szene (film/aceleben01/szenen/…):
import { erstelleWhitebeardSchiff, erstelleFeuerboot, erstelleSpadeSchiff, erstelleKriegsschiff, punktWelt, setzeSchiff, SCHIFFE_ACE } from '/flach2d/schiffe_ace_plus.js';
import { stelle, stellePaar, anBord } from './_schiffe_ace.js';   // oder die drei kurzen Funktionen in die eigene Hilfsdatei abschreiben (stelle gibt es in aceleben01/szenen/hilf_plus.js NICHT)

HELFER (stehen in szenen/_schiffe_ace.js, brauchen setzeEbene aus ./hilf_plus.js und ruhe aus ../motor/bewegung_plus.js):
export function stelle(b, erstelle, { x = 540, y = 400, massstab = 0.3, ebene = 40, zustand = {}, ...mehr } = {}) { const s = erstelle(b.stil, { x, y, massstab, ...mehr }); b.ebene(s.wurzel, ebene); setzeEbene(s, ebene); Object.assign(s.zustand, zustand); s.aktualisiere(); s.ebene = ebene; return s; }
export function stellePaar(b, erstelle, { ebeneHinten = 50, ebeneVorn = 70, ...o } = {}) { return [stelle(b, erstelle, { ...o, schicht: 'hinten', ebene: ebeneHinten }), stelle(b, erstelle, { ...o, schicht: 'vorn', ebene: ebeneVorn })]; }
export function anBord(fig, schiff, name, t, { seed = 1, dx = 0, dy = 0 } = {}) { const q = punktWelt(schiff, name); ruhe(fig, t, { seed, x: q.p[0] + dx, y: q.p[1] + dy }); fig.wurzel.rotation.z = q.a; return q; }

BEISPIEL 1 – Schiff auf orte/meer.js mit Figur an Bord (so gerendert):
const WL = 315;                                   // Wasserlinie auf meer.js (Anker boot liegt bei y 330)
const ort = legeOrt(b, baueMeer, { zeit: 'tag' });
const ms = 0.78;
const paar = stellePaar(b, erstelleSpadeSchiff, { x: 420, y: WL + 200 * ms, massstab: ms, zustand: { wasser: 0 } });   // Wurzel-y = Wasserlinie + H × Massstab; Ebenen 50 und 70, die vordere Welle von meer.js (Ebene 82) deckt die Wasserlinie
const ace = figur(b, erstelleAce, { massstab: 0.45, ebene: 62, name: 'ace', schatten: false });
// je Bild in zeichne(tf), t = tf − satz(n).start:
ort.zeichne(t);
setzeSchiff(paar, { wiegen: t * 1.2, wind: t * 2, flagge: t * 4 });
anBord(ace, paar[0], 'stand', tf, { seed: 2 });   // danach gefuehl(), schauZu() usw.; am Ende fertig(ace)

BEISPIEL 2 – Feuer-Boot (F04 Abend, G01 Sturm):
const paar = stellePaar(b, erstelleFeuerboot, { x: 700, y: WL + 110 * 0.5, massstab: 0.5, zustand: { wasser: 0 } });
setzeSchiff(paar, { wiegen: t * 1.3, wind: t * 2, flagge: t * 5, flamme: 1, flammeT: t, gischt: 0.6, neigung: 0 });
// Sturm: wiegen: t * 2.2, gischt: 1, neigung: 0.16 + 0.08 * Math.sin(t * 1.7), dazu setzeSchiff(paar, {…}, { y: … }) für das Heben
anBord(ace, paar[0], 'stand', tf, { seed: 2 });

BEISPIEL 3 – Whitebeards Schiff taucht auf (H03):
const paar = stellePaar(b, erstelleWhitebeardSchiff, { x: 540, y: WL + 250 * 0.45, massstab: 0.45, zustand: { ansicht: 'bug', wasser: 1, wasserFarbe: 0x4a94c8 } });
setzeSchiff(paar, { auftauchen: a, nass: 1, nassT: t, wiegen: t * 1.2, wind: t * 2, flagge: t * 4 });   // a läuft 0 → 1
const wb = figur(b, erstelleWhitebeard, { massstab: 0.30 * FILM_MASSSTAB, ebene: 60, name: 'whitebeard', waffe: true, schatten: false });
anBord(wb, paar[0], 'stand', tf, { seed: 3 });

BEISPIEL 4 – Kriegsschiff fällt (H03):
setzeSchiff(paar, { neig: -0.5, bruch: 0.55, segelFetzen: 1 }, { y: 1150 });   // dritter Teil: x, y, dreh der Wurzel
anBord(ruffy, paar[0], 'stand', tf, { seed: 4 });

BEISPIEL 5 – fern, ohne Schichten:
const fern = stelle(b, erstelleKriegsschiff, { x: 500, y: 600, massstab: 0.12, ebene: 30, variante: 'fern', zustand: { wasser: 0, farbe: 0x2a3348 } });
setzeSchiff(fern, { lichtT: t, suchlicht: 1 });

PROBE RENDERN:
cd /home/user/warum-du-so-denkst-videos/anime_tusche_plus/code && export RENDER_NO_SANDBOX=1
node render/render.mjs film/aceleben01 --bild 30 --param "o=test:schiffe_ace;ohneut:1;a:s1" --aus ausgabe/aceleben01/schiffe/s1.png
Ansichten a: blatt, fern, s1, s1bug, s1tauch, s1tauchbug (dazu au:0..1), s1nass, s2, s2sturm, s2bug, s3, s3nah, s3bug, s4, s4fall. Zusatz p:1 stellt bei s1 und s4 kleine Figuren auf die übrigen Punkte.
```

**Optionen:**

BAU-OPTIONEN
- x, y, massstab: bei allen.
- variante 'haupt' | 'fern': nur S1 und S4. 'fern' ist ein einfarbiger Schattenriss mit zustand.farbe und zustand.farbeSegel; S4 hat dazu das Suchlicht.
- schicht 'alles' | 'hinten' | 'vorn': bei allen vier.
  - 'hinten': Ruder, Stage, Masten, Segel, Flagge, ferne Bordwand. Bei S2 auch Standplatte und Feuerrohr.
  - 'vorn': Rumpf, Baender, Luken, Aufbauten, Reling, Bugzier, Antrieb, Flamme, Wasser und Gischt.
  - In der Bugansicht zeichnet 'hinten' das ganze Schiff und 'vorn' nur Wasser und Bugwelle (bei S2 auch den Rumpf).

ZUSTAND bei allen
- ansicht 'seite' | 'bug'
- wiegen (Phase; Rumpf dreht ±0,045 rad und hebt sich ±14)
- wind (Phase), segel 0..1 (unter 0,15 eingerollt), flagge (Phase)
- wasser 1 | 0 (eigenes Wasserband mit Gischt), wasserFarbe (Standard 0x5f95b4)

ZUSTAND S1
- auftauchen 0..1: 0 = unter Wasser, nur Schatten und Blasen. 0,5 = Bug bricht schraeg durch. 1 = liegt gerade. Braucht wasser 1 oder Wasser der Szene davor.
- nass 0..1 (helle Wasserbahnen am Rumpf), nassT (Zeit)
- halbmast 0 | 1 (Flagge tief und schlaff)

ZUSTAND S2
- flamme 0..1 (Laenge des Feuerstrahls), flammeT (Zeit)
- gischt 0..1 (Heckwelle und Spritzer)
- neigung (rad, + = Bug hoch)

ZUSTAND S3: keine weiteren.

ZUSTAND S4
- neig (rad, + = Bug hoch)
- bruch 0..1 (zwei Haelften knicken an x -150, Truemmer fliegen)
- segelFetzen 0..1
- bei 'fern': suchlicht 0..1, lichtT (Schwenk), lichtWinkel (fester Winkel in rad)
- farbe und farbeSegel bei 'fern' (auch S1)

ANSICHTEN: 'seite' bei allen. 'bug' bei S1 (Walgesicht von vorn), S3 und S4 (Bug mit Vordeck); bei S2 einfach.

RUECKGABE: { wurzel, zustand, aktualisiere(), punkte(), schicht, masse }.

HELFER in der Datei: punktWelt(schiff, name), setzeSchiff(teile, zustand, { x, y, dreh }), SCHIFFE_ACE.

**Maße und Anker:**

Alle Schiffe: Fahrtrichtung rechts. Ursprung (0,0) liegt H ueber der Wasserlinie, punkte().wasser = [0, -H]. Wurzel-y im Film = Wasserlinie + H × Massstab. Auf orte/meer.js passt Wasserlinie y 315. Punkte in Schiff-Koordinaten bei Massstab 1, wiegen 0; Welt-Pixel mit punktWelt(schiff, name) → { p: [x, y], a }.

S1 Whitebeards Schiff
- Masse: H 250, gebaut 3450 lang (x -1633 bis 1794), rund 3200 hoch ab Wasserlinie.
- Film-Massstab 0,30 (Kontur 20 gebaut). Probe bei 0,45 mit Whitebeard bei 0,30 × FILM_MASSSTAB.
- Anker: stand [1150, 876] (oben auf dem Walkopf), deck [0, 396], deckL [-348, 404], deckR [493, 405], reling [400, 401], heck [-1044, 864] (Dach Heckaufbau), mast [-150, 2605], nest [-150, 2349], flagge [60, 2780], zeichen [-96, 1375].
- Bugansicht: stand [0, 742], deck [0, 490], heck [0, 764].

S2 Feuer-Boot
- Masse: H 110, Rumpf 2190 lang, mit Antrieb 2300 (x -1110 bis 1190), rund 1550 hoch. Die Flamme reicht bei flamme 1 bis etwa x -2300.
- Film-Massstab 0,5 (Kontur 12 gebaut).
- Anker: stand = deck [-160, 57], motor [-1110, 255] (Austritt der Flamme), bug [1190, 350], mast [560, 1292], flagge [665, 1366].

S3 Spade-Schiff
- Masse: H 200, gebaut 3030 lang (x -1378 bis 1651), rund 2600 hoch.
- Film-Massstab 0,78 (Kontur 8 gebaut).
- Anker: stand [1030, 567] (Vordeck am Bug), deck [0, 256], deckL [-288, 264], deckR [408, 273], reling [288, 263], heck [-864, 651], kopf [1380, 813], mast [60, 2064], nest [60, 1872], flagge [260, 2229], zeichen [163, 1139].

S4 Kriegsschiff
- Masse: H 240, gebaut 4000 lang mit Bugspriet (x -1683 bis 2331), rund 2850 hoch.
- Film-Massstab 0,30. Probe bei 0,45 mit Ruffy bei 0,30.
- Anker: stand [1330, 788] (Vordeck am Bug), deck [0, 386], deckL [-360, 396], deckR [510, 404], reling [360, 394], heck [-1080, 923], kopf [1620, 857], mast [150, 2295], nest [150, 2087], flagge [315, 2440], zeichen [259, 1299].

Ebenen wie gerendert: Schicht hinten 50, Figuren 59 bis 62, Schicht vorn 70; meer.js-Vorderwelle 82. Die Konstante SCHIFFE_ACE haelt laenge, hoehe, H und massstab je Schiff.

**Bilder:**

- anime_tusche_plus/code/ausgabe/aceleben01/schiffe/blatt.png
- anime_tusche_plus/code/ausgabe/aceleben01/schiffe/s1.png
- anime_tusche_plus/code/ausgabe/aceleben01/schiffe/s2.png
- anime_tusche_plus/code/ausgabe/aceleben01/schiffe/s3.png
- anime_tusche_plus/code/ausgabe/aceleben01/schiffe/s4.png
- anime_tusche_plus/code/ausgabe/aceleben01/schiffe/s3nah.png
- anime_tusche_plus/code/ausgabe/aceleben01/schiffe/s1bug.png
- anime_tusche_plus/code/ausgabe/aceleben01/schiffe/s1nass.png
- anime_tusche_plus/code/ausgabe/aceleben01/schiffe/s1tauch_002.png
- anime_tusche_plus/code/ausgabe/aceleben01/schiffe/s1tauch_015.png
- anime_tusche_plus/code/ausgabe/aceleben01/schiffe/s1tauch_025.png
- anime_tusche_plus/code/ausgabe/aceleben01/schiffe/s1tauch_050.png
- anime_tusche_plus/code/ausgabe/aceleben01/schiffe/s1tauch_080.png
- anime_tusche_plus/code/ausgabe/aceleben01/schiffe/s1tauchbug_002.png
- anime_tusche_plus/code/ausgabe/aceleben01/schiffe/s1tauchbug_030.png
- anime_tusche_plus/code/ausgabe/aceleben01/schiffe/s1tauchbug_050.png
- anime_tusche_plus/code/ausgabe/aceleben01/schiffe/s1tauchbug_075.png
- anime_tusche_plus/code/ausgabe/aceleben01/schiffe/s2sturm.png
- anime_tusche_plus/code/ausgabe/aceleben01/schiffe/s2bug.png
- anime_tusche_plus/code/ausgabe/aceleben01/schiffe/s2_b75.png
- anime_tusche_plus/code/ausgabe/aceleben01/schiffe/s3bug.png
- anime_tusche_plus/code/ausgabe/aceleben01/schiffe/s3_b75.png
- anime_tusche_plus/code/ausgabe/aceleben01/schiffe/s4fall.png
- anime_tusche_plus/code/ausgabe/aceleben01/schiffe/s1_punkte.png
- anime_tusche_plus/code/ausgabe/aceleben01/schiffe/s4_punkte.png
- anime_tusche_plus/code/ausgabe/aceleben01/schiffe/fern.png

**Abweichungen vom Plan:**

- stelle() aus orte_neu.md gibt es in aceleben01/szenen/hilf_plus.js nicht. stelle, stellePaar und anBord stehen deshalb in szenen/_schiffe_ace.js und werden von dort exportiert.
- Die Schichten heissen wie geplant 'hinten', 'vorn', 'alles'. Zusaetzlich zum Plan gibt es schicht auch bei S1 und S4, nicht nur bei S2 und S3.
- meer.js liefert bootY und bootRot nur mit opt.boot: true, und das zeichnet das eingebaute Ruderboot mit. Eigene Schiffe schaukeln deshalb ueber zustand.wiegen und stehen mit wasser: 0 auf Ebenen zwischen 41 und 81. Die vordere Welle (Ebene 82) deckt die Wasserlinie; als Wasserlinie hat y 315 gepasst.
- S1: Der Plan nennt den Rumpf 3400 lang, gebaut sind 3450 mit Walkopf und Ruder. Der Vordermast steht hinter dem Walkopf.
- S1 auftauchen: Von der Seite dreht das Schiff um das Heck, Mastspitzen und Walkopf kommen etwa gleichzeitig durch. Von vorn steigt es senkrecht und springt bei etwa 0,7 bis 0,8 kurz ueber die Wasserlinie.
- S1 auftauchen: Bei 0 bis 0,03 wird nur ein dunkler Schatten mit Blasen an der Wasserlinie gezeichnet. Auf meer.js sieht man davon fast nur die Blasen, weil die vordere Welle den Rest deckt.
- S2: Der Punkt stand liegt im Boot links vom Mast (x -160), nicht direkt hinter dem Mast. Die Standplatte ist kaum zu sehen, weil die nahe Bordwand sie deckt.
- S2: Der Mast ist hoeher als im Plan (Boot bis Wimpel rund 1550 gebaut), damit das Segel neben Ace lesbar bleibt.
- S3: gebaut 3030 lang mit Ruder und Bugzier (Plan 2400 fuer den Rumpf). Bei Film-Massstab 0,78 ist das Schiff rund 2360 px breit und passt nicht ganz ins Bild (Ansicht s3nah). Das Probebild s3 zeigt es ganz bei 0,6.
- S3 Flagge: Totenkopf mit gekreuzten Knochen vor einem orangen Pik (0xe8742a) auf schwarzem Tuch.
- S4: nur die Schrift MARINE in Strichbuchstaben und zwei blaue Striche, kein Moewen-Logo. Die Flagge ist weiss mit zwei blauen Streifen.
- S4: mit Bugspriet 4000 lang gebaut (Rumpf rund 3300). Der Bugspriet ragt rechts weit hinaus.
- S4 fern: Das Suchlicht sitzt am Kraehennest des Hauptmasts. Zustand suchlicht, lichtT, lichtWinkel.
- Zusaetzlich zum Plan exportiert die Datei punktWelt(schiff, name), setzeSchiff(teile, zustand, { x, y, dreh }) und SCHIFFE_ACE (Masse).

**Offen:**

- Bugansichten: Es gibt keine eigene Schicht vor den Figuren ausser Wasser und Bugwelle; Figuren stehen dort ganz vor dem Schiff. Die Bugansicht von S2 ist einfach (kein Antrieb, keine Flamme zu sehen).
- S4 bruch ist nur in der Seitenansicht gebaut. neig wirkt in beiden Ansichten; in der Bugansicht ist es nicht gerendert.
- S1 und S4 als 'fern' sind nur auf dem hellen Blatt geprueft. Auf einem Ort bei Nacht (A02) und in D04/F04 klein im Hintergrund sind sie noch nicht gerendert; der Lichtkegel ist auf hellem Grund blass.
- S3 bei Film-Massstab 0,78 ist breiter als das Bild. D01 und D02 muessen die Kamera wegzoomen oder das Schiff anschneiden (siehe s3nah.png).
- Groessen: Whitebeard bei 0,30 × FILM_MASSSTAB ist rund 680 px hoch, das Schiff bei 0,45 rund 1550 px lang. Fuer die Totale F04 oder I01 ist kein eigenes Verhaeltnis geprueft.
- Kein Clip gerendert, nur Einzelbilder. Schaukeln, Flamme, Flagge und Auftauchen sind als Standbilder an mehreren Zeitpunkten und Werten geprueft, nicht als laufende Bewegung.
- Die Schiffe sind nur auf orte/meer.js geprueft (tag, abend, sturm), nicht in der Marineford-Bucht.

## thatch

Thatch ist gebaut und läuft im Film-Motor ohne Warnung; die Narbe am Auge erkennt man aber nur in Nahaufnahmen, nicht auf dem Handy-Bild.

**Was geprüft ist**
- **Skelett:** `pruef_skelett.mjs` meldet „OK“. Geprüft sind 3 Posen × 8 Gesichter × 8 Zusatzzustände × 2 Stiefel-Arten und `hebeFrucht` in 21 Schritten.
- **Probebilder (angesehen):** Ganzkörper, Kopf nah, Kopf gedreht, alle 8 Gesichter, `frucht_hoch` mit Frucht, Hand nah, `fass_tragen`, Stiefel kurz, ferner Arm hinter dem Körper, Füße nah, neben Ace.
- **Film-Motor (angesehen):** ruhe neben Ace, sprechen mit Geste (2 Bilder), gehen (3 Bilder), sitzen, sitzen mit Krug, Frucht heben (4 Bilder und nah), gehen mit Fass (3 Bilder), stehen mit Fass. Die Render-Ausgabe zeigte keine Gelenk-Warnung und keinen Fehler.
- **Arme:** Sie kreuzen nicht, jede Hand bleibt auf ihrer Seite, und beim Gehen liegt der ferne Arm hinter dem Körper.
- **Handy-Bild (360 px breit):** Tolle, weiße Kochjacke, gelbes Halstuch und Kinnbart sind klar zu erkennen.
- **Größe:** Thatch steht mit den Schultern höher als Ace. Seine Tolle endet bei rund 1750 px, Aces Hutspitze im selben Bild bei rund 1707 px.

**Was ich unterwegs geändert habe**
- Die Tolle war zuerst eine hohe Kappe. Jetzt ist sie eine dicke Rolle mit Wirbel, die beim Kopfdrehen zur Seite wandert.
- Der Übergang von `stehen` zu `frucht_hoch` über `posenFolge` führte die Hand vor den Bauch. Dafür gibt es jetzt `fig.hebeFrucht(k)`: Die Hand geht außen am Körper hoch.

Vier Blätter für Ali liegen in `/home/user/warum-du-so-denkst-videos/anime-aceleben01/blaetter/`: `thatch_ganz.png`, `thatch_kopf.png`, `thatch_neben_ace.png`, `thatch_frucht_hoch.png`.

Keine vorhandene Datei wurde geändert, kein git, kein npm.

Aus dem Gedächtnis-Index des Projekts habe ich nur die Regeln zu natürlichen Armen, Händen nicht durch Dinge, parallelem Rendern und Arbeit in der Cloud benutzt. Dieselben Regeln stehen in `alis-zusatzregeln.md`. Neu zu merken ist nichts außer den Punkten unter „offen“.

**Dateien:**

- anime_tusche_plus/code/flach2d/figur_thatch_plus.js
- anime_tusche_plus/code/blaetter/thatch_plus/probe.js
- anime_tusche_plus/code/blaetter/thatch_plus/pruef_skelett.mjs
- anime_tusche_plus/code/blaetter/thatch_plus/blatt.py
- anime_tusche_plus/code/blaetter/thatch_plus/index.html
- anime_tusche_plus/code/blaetter/thatch_plus/ausgabe2x.js
- anime_tusche_plus/code/film/aceleben01/szenen/_fig_thatch.js
- anime-aceleben01/blaetter/thatch_ganz.png
- anime-aceleben01/blaetter/thatch_kopf.png
- anime-aceleben01/blaetter/thatch_neben_ace.png
- anime-aceleben01/blaetter/thatch_frucht_hoch.png

**Aufruf:**

```js
IMPORT (Szenen-Datei in film/aceleben01/szenen/):
import { erstelleThatch, FILM_MASSSTAB, SK } from '/flach2d/figur_thatch_plus.js';
import { ruhe, gehen, sitzen, gefuehl, blinzeln, sprechen, schauZu, armZu, halten, fertig, kopfPunkt, sitzHoehe } from '../motor/bewegung_plus.js';
import { figur, sitzKiste, kamera } from './hilf_plus.js';
import { ding } from './hilf_faeden.js';

ANLEGEN (in baue(b)):
const thatch = figur(b, erstelleThatch, { x: 540, y: BODEN, massstab: MS * FILM_MASSSTAB, ebene: 62, name: 'thatch' });   // FILM_MASSSTAB = 1, gleicher MS wie Ace
// Option: stiefel: 'kurz' (Hose liegt über dem Stiefel). Standard 'hoch'.

JE BILD (in zeichne(t)), immer zuletzt fertig(thatch):
1) Stehen:      ruhe(thatch, t, { seed: 5, x, y }); gefuehl(thatch, 'froh'); blinzeln(thatch, t, 5);
2) Gehen:       gehen(thatch, t, { x0, x1, t0, t1, y, seed: 5 }); gefuehl(thatch, 'froh');
3) Sprechen:    ruhe(...); schauZu(thatch, kopfPunkt(ace)); sprechen(thatch, t, WOERTER, { geste: 'L', staerke: 0.8, seed: 5 });   // WOERTER = [{ w, s, e }]
4) Sitzen:      const kiste = sitzKiste(b, { x, boden: BODEN, breite: 420, hoehe: sitzHoehe(thatch), ebene: 55 });   // in baue
                ruhe(thatch, t, { seed: 5, x, y: kiste.fussY }); sitzen(thatch, kiste.sitzY, 1);
5) Krug (E04):  const krug = ding(b, erstelleBierkrug, { massstab: 0.7 * MS, ebene: 61 });   // in baue, erstelleBierkrug aus '/flach2d/dinge_plus.js', Ebene unter der Figur
                nach sitzen(): const s = thatch.punkte().oberarm_R.p; armZu(thatch, 'R', [s[0] - 215, s[1] - 40]); thatch.zustand.arm.R = 'vor';
                halten(thatch, 'R', krug.halter, { winkel: -thatch.punkte().hand_R.a - 0.06 });
6) Frucht hoch: const frucht = ding(b, erstelleDunkleFrucht_oder_Ersatz, { massstab: so dass die Frucht rund 190 bis 200 Figur-Pixel breit ist, ebene: 61 });   // in baue
                ruhe(thatch, t, { seed: 5, x, y, staerke: 0.5 }); thatch.hebeFrucht(k);   // k = 0 … 1, z. B. weich(t, a, a + 1.2)
                thatch.zustand.hand.R = 'halten';
                halten(thatch, 'R', frucht.halter, { faust: false, versatz: [0, 98], winkel: -thatch.punkte().hand_R.a - 0.1 });
                Fester Stand ohne Bewegung: thatch.pose('frucht_hoch')  (= hebeFrucht(1) mit leichtem Hüftschwung).
7) Fass (F01):  gehen(thatch, t, {...}) oder ruhe(...); dann thatch.trageFass();   // die Figur zeichnet das Fass selbst, kein eigenes Ding nötig

PROBE-BÜHNE (aus code/, vorher export RENDER_NO_SANDBOX=1):
node render/render.mjs blaetter/thatch_plus --bild 0 --param "o=stehen,standard,ganz" --aus ausgabe/aceleben01/thatch/x.png
o=<pose>,<gesicht>,<ganz|kopf|mitte|fuss|hand|neben>[,stiefel:kurz,frucht:1,fass:1,heb:0.5,dreh:0.35,armL:ganz_hinten,handR:halten,mund:1,lid:0 …]
Blatt: python3 blaetter/thatch_plus/blatt.py <name> "<o1>/<o2>/…" [spalten]   → ausgabe/aceleben01/thatch/pruefung/<name>.png
Skelett: node blaetter/thatch_plus/pruef_skelett.mjs   → „OK“
FILM-TEST: node render/render.mjs film/aceleben01 --bild 30 --param "o=test:fig_thatch;ohneut:1;a:<ruhe|sprechen|gehen|sitzen|krug|frucht|frucht_nah|fass|fass_steh>[;k:0…1]" --aus …
```

**Optionen:**

OPTION beim Anlegen: stiefel: 'hoch' (Standard, Schaft über der Hose) | 'kurz' (Hose über dem Stiefel).
GESICHTER (fig.gesichter): standard (breites Lächeln), laecheln (wie standard; gefuehl(fig,'froh') nimmt dieses), lachen (Augen als Bögen, Mund weit auf), neutral, ernst, wut, traurig, schreck.
POSEN (POSEN): stehen, frucht_hoch (rechte Hand = Bild links hält etwas neben dem Kopf, Ellbogen außen, linke Faust in der Hüfte, Blick zur Hand), fass_tragen (Fass vor dem Bauch in beiden Händen).
EIGENE FUNKTIONEN: fig.hebeFrucht(k) (k 0…1, nach ruhe() aufrufen), fig.trageFass() (nach ruhe()/gehen() aufrufen, schaltet Z.fass = 1).
ZUSTAND: Z.fass 0|1 · Z.hand.L/R = 'locker' | 'offen' | 'faust' | 'halten' · Z.arm.L/R = 'hinter' | 'vor' | 'ganz_hinten' · Z.wind, Z.windY (Tolle) · Z.dreh (Kopf drehen, Tolle wandert mit) · wie überall lid, mundAuf, blick, braue, bein.
Aus dem Motor geprüft: ruhe, gehen, sitzen, sprechen (geste 'L'), schauZu, armZu, halten, gefuehl, blinzeln, fertig.
Es gibt absichtlich keine Pose für Sturz oder Liegen (Steckbrief 7.11). Nicht geprüft und nicht gedacht: liegen, hinfallen, rennen, knien, jubeln, weinen.
Exporte der Datei: erstelleThatch, POSEN, GRENZEN, MASSE, LUFT, GES, C, F, FASS, SK, HOEHE_PX, FILM_MASSSTAB.

**Maße und Anker:**

Höhe bei Maßstab 1: Scheitel (Schädel) rund 1627 px, mit Haartolle rund 1750 px (im Bild neben Ace gemessen). HOEHE_PX = 1658 (1,95 m angenommen, 850 px je Meter). SK = 1,95 / 1,99 = 0,98 (Wurzel-Maßstab = massstab × SK).
Empfohlener Film-Maßstab: FILM_MASSSTAB = 1, also derselbe MS wie Ace (im Test MS 0,45: Thatch rund 790 px mit Tolle).
Bodenhöhe: Ursprung der Figur = Boden zwischen den Füßen (y der Figur = Bodenlinie). Knöchel 84 px über dem Boden (Bauraum).
Anker (fig.punkte(), Bauraum-Pixel vor SK, Pose stehen): oberarm_R −175/1322, oberarm_L 175/1322 (Schultern), hand_R −210/844, hand_L 222/852 (Handgelenke), kopf 0/1418 (Halsansatz des Kopfes), becken 0/905. frucht_hoch: hand_R −366/1436 (neben dem Kopf, Ellbogen −390/1205), hand_L 166/968. fass_tragen: hand_R −196/984, hand_L 196/1002.
Gehaltenes Ding: Griffpunkt liegt 38 × f + versatz hinter dem Handgelenk in Fingerrichtung (Motor halten()); für die Frucht versatz [0, 98].
Fass (gehört zur Figur): FASS = { mitte [0, 1034], b 184, h 182 } im Bauraum, folgt dem Bauch-Knochen.
Glieder: Oberarm 250, Unterarm 232, Oberschenkel 406, Unterschenkel 394. fig.kopfMass = { h: 392, b: 290 } (Kopf mit Tolle, für die Kamera-Helfer).
Sitzhöhe: sitzHoehe(thatch) aus dem Motor.

**Bilder:**

- anime_tusche_plus/code/ausgabe/aceleben01/thatch/pruefung/v4_fertig.png
- anime_tusche_plus/code/ausgabe/aceleben01/thatch/pruefung/v3_gesichter.png
- anime_tusche_plus/code/ausgabe/aceleben01/thatch/pruefung/v3_ganz.png
- anime_tusche_plus/code/ausgabe/aceleben01/thatch/pruefung/v2/01.png
- anime_tusche_plus/code/ausgabe/aceleben01/thatch/pruefung/v2/02.png
- anime_tusche_plus/code/ausgabe/aceleben01/thatch/pruefung/v2/04.png
- anime_tusche_plus/code/ausgabe/aceleben01/thatch/neben_ace.png
- anime_tusche_plus/code/ausgabe/aceleben01/thatch/film/blatt_a.png
- anime_tusche_plus/code/ausgabe/aceleben01/thatch/film/blatt_b.png
- anime_tusche_plus/code/ausgabe/aceleben01/thatch/film/blatt_c.png
- anime_tusche_plus/code/ausgabe/aceleben01/thatch/film/gehen_32.png
- anime_tusche_plus/code/ausgabe/aceleben01/thatch/film/frucht_nah_60.png
- anime_tusche_plus/code/ausgabe/aceleben01/thatch/film/krug_50.png
- anime_tusche_plus/code/ausgabe/aceleben01/thatch/handy_360.png
- anime-aceleben01/blaetter/thatch_ganz.png
- anime-aceleben01/blaetter/thatch_frucht_hoch.png

**Abweichungen vom Plan:**

- Aussehen nicht am Wiki geprüft (nicht erreichbar): alles nach Steckbrief Abschnitt 7 und aus dem Gedächtnis, im Dateikopf als angenommen vermerkt. Körpergröße 1,95 m ist angenommen.
- Die Datei ist größer als ein reiner Baukasten-Aufruf (rund 290 Zeilen): Arme, Hände, Jacke, Halstuch, Stiefel, Tolle, Bart und Narbe zeichnet sie selbst. Grund: Der Baukasten hilf_mensch_plus.js zeichnet nur Arme mit Z.arm 'hinter' oder 'vor'. Der Motor setzt beim Gehen den fernen Arm auf 'ganz_hinten', dieser Arm würde verschwinden.
- Der Steckbrief nennt keine Optionen. Ich habe eine ergänzt: stiefel 'hoch' | 'kurz', weil unklar ist, ob die Hose im Stiefel steckt.
- Zusätzlich zum Steckbrief: Pose fass_tragen, fig.trageFass() und Z.fass. Die Figur zeichnet das Fass selbst, weil halten() Dinge hinter die Figur legt und ein Fass vor dem Bauch mit Händen darauf so nicht geht.
- Zusätzlich: fig.hebeFrucht(k) statt posenFolge stehen → frucht_hoch. Bei posenFolge wandert die Hand vor den Bauch und die Frucht verschwindet hinter dem Körper (im Bild gesehen).
- Zusätzlich: Gesicht 'laecheln', damit gefuehl(fig, 'froh') das Lächeln nimmt, und Handform 'halten'.
- Schattenton des Halstuchs heller als im Steckbrief (b08a26 statt 867029), sonst wirkt das Tuch schmutzig.
- Die Jacke ist ein eigenes Stück (Baukasten-Oberteil 'nackt'), weil das geschlossene Baukasten-Oberteil eine schwarze Mittelnaht hat.
- Die Tolle ist von vorn als runde Rolle mit Wirbel gezeichnet, nicht als hohe Kappe.
- Im Test steht die lila Teufelsfrucht aus dinge_plus.js als Ersatz für die dunkle Frucht.

**Offen:**

- Narbe am linken Auge: in Nahaufnahmen gut zu sehen, auf dem 360-px-Handybild bei ganzer Figur nicht erkennbar. Wenn sie in der Totale zählen soll, muss sie dicker werden.
- Die dunkle Frucht (erstelleDunkleFrucht in flach2d/dinge_ace_plus.js) gab es beim Bau nicht. Mit der echten Frucht sind versatz [0, 98] und der Maßstab (rund 190 bis 200 Figur-Pixel breit) noch einmal im Bild zu prüfen.
- Fehler im Baukasten, nicht von mir geändert: Figuren aus hilf_mensch_plus.js (z. B. Marine) und figur_shanks_plus.js zeichnen den Arm bei Z.arm 'ganz_hinten' nicht. Beim Gehen im Motor fehlt ihnen dann der ferne Arm. Das habe ich nur im Code gelesen, nicht an diesen Figuren im Bild geprüft.
- Bei hebeFrucht um k = 0,25 liegt der Ellbogen kurz am Rumpfrand (rund 20 px innerhalb der Schulter). Im Bild fiel es nicht auf, in einer langsamen Nahaufnahme sollte man es ansehen.
- Der Test lief auf einem hellen Prüfboden, nicht auf dem Deck der Moby Dick. Licht und Ebenen am echten Ort sind nicht geprüft.
- Nur Einzelbilder geprüft, kein laufender Clip.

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

