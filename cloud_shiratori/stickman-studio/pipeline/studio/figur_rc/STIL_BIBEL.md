# STIL-BIBEL – so sehen Figuren in den sechs Original-Videos aus (und wie man neue baut)

Stand 02.12.2026. Maschinenlesbar: `stil.json` (gleicher Ordner, vom Generator gelesen). Messung: `productions/_figur_rc_test/stil/messen.py`
(27–42 Frames je Video, `messung.json`) + Sichtung der Bögen `productions/<video>/original/bogen_alle.png` und Einzelbilder.
Videos: eddie01 (Western, 720x1280), zahlen02, speer02, teleport02, rubbel02, zeitlupe02 (je 1080x1920).
Ehrlich vorweg: Kopfform und Palette wurden an Pixeln gemessen, aber die Kopfmaske ist grob (Hut/Gesicht/Kulisse fließen ein); die
Zahlen unten sind Messung + Augenmaß, nicht Vektor-Genauigkeit.

## 1. Proportionen
| Maß | Bereich (Original) |
|---|---|
| Kopfradius | 0,26–0,285 m (Kopf-Durchmesser ≈ Rumpfhöhe) |
| Kopf Breite : Höhe | 1,00–1,15 (Mittel 1,11; gemessen 0,98–1,24) – nie höher als breit |
| Rumpf | Höhe 0,48–0,55 m, Radius unten 0,20–0,235, oben 0,165–0,20; weicher Block/Bohne, Tiefe ~0,85 |
| Beine | 0,80–1,05 m, Radius 0,012, **immer schwarze Tusche-Striche**, kein Schuh (Fuß = Strich 0,11 m nach vorn), keine Hose |
| Arme | 0,50 m, Radius 0,0095, schwarze Strichärmchen mit leichtem Ellbogenknick, kleine helle Hände (0,78–0,95 x) |
| Verhältnis | Kopf : Rumpf : Beine ≈ 1 : 1 : 2 |

## 2. Kopfform (Ali: „komische organische Form")
- Kein Kreis. Ei/Kartoffel: **breiter als hoch**, Kinn weit und leicht flach, Scheitel/Hinterkopf enger, weiche Wangen, dazu 3–9 sanfte
  Wellen (±3–6 %). Das wirkt handgezeichnet. Je Gesichtsausdruck ändert sich die Form um ±3 mm (hartes Umschalten).
- Fourier-Messung (Radius je Winkel, normiert): Harmonische k=2 = 0,15–0,23 (Breite/Ei), k=3 = 0,06–0,12, k=4 = 0,04–0,10, ab k=5 < 0,06.
  Rundheit rmin/rmax = 0,57–0,74/1,31–1,47 (Hut/Kinn stören).
- Kontur: ≈ 0,0125 m am Kopf (im Bild ~2 % der Kopfbreite), **Strichstärke schwankt** (0,65–1,0 des Maximums, Vertexgruppe `kontur_zittern`).
- Generator-Parameter (`stil.json → kopfform.parameter`): `ei` 0,012–0,045 · `wangen` 0,006–0,016 · `lappen` Faktor 0,8–1,6 · `kinn` (flaches Kinn) 0–0,035
  · `kopf_organisch` (Stärke) 1,2–1,8. `kopfform_seed` → gleicher Seed = gleicher Kopf. Umsetzung: `haut.form_funktion(..., form=dict)`.
- Ohren: keine. Nase: keine. Hinterkopf nie gezeichnet. Charakter entsteht durch Haare, Hut, Bart, Brille.

## 3. Gesicht
- **Augen:** runde weiße Augen mit schwarzem Ring + Pupille (Radius ≈ 0,185·R, Abstand ±0,34·R, Höhe +0,10·R) ODER schwere Lider (stur/cool).
  **Brauen:** dicke schwarze Striche (hoch = Staunen, innen schräg = Wut). **Mund:** kleine Linie/Bogen bei −0,44…−0,52·R; Zähne-Gitter (Wut/Schock),
  Kreis (Schrei), Zunge (Spott), Zickzack (Zittern).
- Ausdrucks-Vokabular (22): stur, stur_blick, grinsen, wuetend, cool, schock, schweiss, schweiss_blick, entsetzt, schrei, wirbel, zunge, lachen, staunen, zittern,
  schmerz, ruhe, schlaf, kreis, ernst, frech, blitz. Wechsel = **harter Schnitt zwischen fertigen Zeichnungen**, nie Morphing.
- Feste Merkmale: Hufeisen-Schnurrbart, dünner Schnurrbart, Spitzbart, weißer Vollbart, Stoppeln (Punkte), Sommersprossen, Narbe, Pflaster, Brille (runde Ringe), Falten, Stirnband.
- Die Gesichtszeichnung bleibt flach und hart (kein Verlauf), der Kopf darunter verläuft weich.

## 4. Umriss
Nie reines Schwarz: gemessen dunkelste Pixel #181322 … #2D1E20 (Aubergine/Blauviolett); Tag `#1A1626`, Nacht `#0E1236`. Dicke: Kopf/Rumpf 0,0125–0,0135 m,
Haare/Hut 0,010–0,011, Kleidungsteile 0,006–0,012, Requisiten 0,006–0,010; `licht.umriss(1.6)` ≈ Originalstärke im 1080p-Bild.

## 5. Schattierung (je Lichtstimmung)
| Licht | Haut hell | Mitte | Schatten | Rand | Eindruck |
|---|---|---|---|---|---|
| mittag | #FFFDF9 | #FAF6F1 | #DDD9E6 | #BDB9D3 | warmes Weiß, lavendelgrauer Schatten, kräftig blauer Himmel |
| goldene_stunde | #FFF0D2 | #FFDFB6 | #E3B392 | #BE8870 | Creme-Pfirsich, Schatten rosa-tan, orange Randlicht, lange blaue Schatten |
| innen_warm | #FFE8CE | #FBD6BA | #E2A894 | #C58B7F | Pfirsich/rosa, Lampenlicht oben |
| nacht_blau | #E4EAFA | #C4CEEC | #8E99CE | #626DA4 | blaugraues Weiß, dunkelblauer Umriss |
- **Kopf:** Kugelverlauf (Rand dunkler, auf der Lichtseite schwächer), Kinn/Unterseite dunkler, weicher Hutschatten oben (Lavendel bei Mittag), zwei rosa Wangenflecken (nur frontal),
  kleines Glanzlicht, Körnung 0,045. Umsetzung: Shader `NG_rc_haut` (`haut.py`).
- **Kleidung:** flache Grundfarbe, weicher Verlauf zur Schattenseite (Rand 0,42×, Schatten 0,55× + Lichttönung, Licht 1,10×), Kinnschatten auf dem Rumpf, sanfte Stofffalten, kein Glanz.
  Zier (Nieten, Knöpfe, Fransen, Streifen) flach mit dunklem Rand. Hut: Glanz 0,05, Schatten auf dem Kopf.
- Post (`varianten.nachbearbeiten(…, "D")`): Vignette 0,45, gemalter Verlauf 0,85, Korn 0,007, Sättigung 1,08.

## 6. Farbpaletten
**Haut (Kopf und Hände):** helle Creme-/Elfenbein-Töne, nie realistisch: `creme_weiss #FFFAF0`, `elfenbein #FBF3E4`, `pfirsich_hell #FBE9D2`, `rosa_hell #F8E4DC`, `sand #F4E6CC`, `kuehl_weiss #F3EEE8`,
`gruenlich_krank #DDEBC8` (Geister/„Garbage"), `gebraeunt #F1D5AE`. Gemessene Hautcluster je Video: siehe `stil.json → haut.messung_pro_video`.
**Haare:** schwarz #15151C · dunkelbraun #2A1A12 · braun #3A2216 · kastanie #6A3A24 · rotbraun #9A4A2A · blond #D9B25A · grau #B8B8C4 · weiß #F2F2F4.
**Kleidung (16 Paletten, je haupt/zweit/akzent/metall/hut/hut_band/haare)** – aus den Originalfiguren abgeleitet:
western_rot (Herausforderer: #E3372E + Gelb #F3D36B), wildleder (Eddie: #8B5A33 + Türkis #35BFAE), buero_gelb (#EBA524 + Krawatte #7A3A22), uniform_blau (#26397A),
lila_modern (#6B3FB4), kittel_weiss (#F4F4F8 + Stifte #2A4AA0), overall_orange (#F08A2A + Gurt #2A4AA0), gruene_weste (#3E9A4A), koenig_gold (#C8312B + #E8B830),
tuerkis_kuehl (#1F8C93), rosa_kleid (#EC8A9A), ocker_schmied (#C98A2E), violett_gelb (#8A5AB0 + #E8B82A), himmelblau (#5A8AD0 + #F2C230), bordeaux_creme, smaragd_senf.
**Regeln:** Rumpf = EINE kräftige, leicht gesättigte Hauptfarbe; 1–2 Akzentfarben (Hemd, Krawatte, Gurt, Zier); Hut/Kappe/Haare als Kontrast
(dunkles Kleid → helle Kappe, helles Kleid → dunkler Hut); Metall (Schnalle, Knöpfe, Patronen) Silber #C9CED6 oder Messing #D8A93A; Beine/Arme immer Tusche;
Hauptfarbe und Himmel/Kulisse sind Komplementärpaare (rot/orange vor blau, gelb vor Violett).
Gemessen (gesättigte Pixel, enthält Kulisse): Rot #C4312C, Gelb-Orange #E9A241/#E9AE61, Orange #F69021, Blau #2186F6/#2F83D7, Braun #905135/#C6864F, Navy #162C5F.

## 7. Kleidung – Vielfalt und Schnitt
Alle Kleidungsteile sind **flache Zeichnungen auf dem Rumpfblock** (kein eigenes 3D außer Rock/Umhang/Gürtelringe) mit dunklem Rand.
| Typ | Merkmale (wie im Original) | Baustein |
|---|---|---|
| Jacke + Hemd | Hemd-Streifen zwischen offener Jacke, Zierstiche an der Kante, Fransen unten (Eddie) | `hemd_streifen`, `jackenkante`, `fransen` |
| Western-Hemd | senkrechte Nieten-Stiche quer über der Brust, gelbe Knöpfe, Patronengurt, runde Schnalle, Halfter (Herausforderer) | `nieten`, `knoepfe`, `patronen`, `schnalle`, `holster` |
| Sakko/Blazer | Revers, Hemd-V, Krawatte (gestreift), Brusttasche mit Stift, Knopf (zahlen02) | **NEU `blazer`** |
| Kittel | weiß, Kragen, Knopfleiste, Brusttasche mit 2–3 Stiften (zeitlupe02) | **NEU `kittel`** |
| Overall/Weste | orange Jumpsuit + blaue Gurte + Nieten (zeitlupe02 Tester) | **NEU `overall`**, `gurte` |
| Schürze | Latz, Halsband, Bund, Tasche (Schmied) | **NEU `schuerze`** |
| Mantel/Gewand | lang, Glocke, Revers, Gürtel, Knöpfe (Könige, Oma, Kapitän) | **NEU `mantel`**, `rock`, `umhang` |
| Pullover | Rollkragen, Träger | **NEU `rollkragen`**, `gurte` |
| Uniform | Knöpfe, Gürtel, Krawatte, Mütze mit Stern (Polizist/Hotline) | `knoepfe`, `band`, `krawatte`, Hut `polizei`/`kopfhoerer` |
| Falten | kurze, verjüngte, dunkler getönte Bögen an Taille/Brust/Rand | **NEU `falten`** |
Hüte: cowboy (hohe Krone, Seiten hoch), breit_flach (schwarz + goldenes Band), melone, polizei, basecap, krone, schlafmuetze (Bommel), kopfhoerer. Frisuren: schale (dunkle Kappe mit
Scheitel), kappe, dutt, tolle, igel, glatze.

## 8. Requisiten
Siehe `REQUISITEN.md`/`requisiten.py` (anderer Baustein). Stil: dicke dunkle Umrisshülle 0,006–0,010 m, flache Farben + kleiner weißer Glanzstreifen (ohne Umriss), Metall bläulich
(#2C345C/#4A5A8E/#B3B7D2), Messing #D8A93A, Perlmutt-Griff #F6F1E8 mit Rillen #E9CBDB; Waffen **riesig** (Cartoon-Revolver Lauf ≈ 0,65 m). Gegenstände liegen mit Fingern um den Griff in der Hand.

## 9. Regeln für NEUE Figuren (so baut der Generator)
1. **Rolle wählen** (`generator.ROLLEN`) → bestimmt passende Paletten, Kleidungssätze, Hut-/Haartypen, Bart/Brille, Start-Ausdruck.
2. **Palette:** Name aus `stil.json → paletten` oder eigenes dict; Hauptfarbe = Rumpf, zweit/akzent in Hemd/Krawatte/Gurt, Hut kontrastiert (`hut`, `hut_band`), `haare` aus der Haar-Liste.
3. **Proportionen** zufällig im Bibel-Bereich (Abschnitt 1) – gleiche Rolle sieht dank Seed nie gleich aus.
4. **Kopfform:** `kopfform_seed` → Ei/Wangen/Kinn/Wellen; Haut aus den Creme-Basen; Haut-Shader und Kopfverformung aus `haut.py`.
5. **Kleidung:** Satz aus `KLEIDUNGSSAETZE` (blazer, kittel, overall, schuerze, mantel, weste, western, wildleder, uniform, rollkragen, kleid) oder eigene Liste; Falten immer dazu.
6. Hut nie auf dem Gesicht, Haare unter dem Hut als Schale; Brille/Bart nur wenn die Rolle es hergibt; maximal 1 Gegenstand pro Hand, mit `requisiten.halte` greifen.
7. **Licht zuerst** (`licht.anwenden`/`varianten.licht`), dann Figuren bauen, dann `varianten.anwenden` und `licht.umriss(1.6)`.
8. Vor dem Versand prüfen: Hand-zu-Griff-Abstand < 0,01 m (`requisiten.pruefe`), Fußrutschen (`gang.pruefe_rutschen`), kein Standbild-Fenster, Schrift nie auf Gesichtern.
