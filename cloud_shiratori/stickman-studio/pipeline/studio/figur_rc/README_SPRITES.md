# Sprite-Modus – Original-Teile ausschneiden und im Kit benutzen (02.12.2026)

Statt Figuren nachzubauen werden Köpfe (je Ausdruck), Hüte, Rümpfe und Einzel-Elemente **direkt aus `original.mp4` ausgeschnitten**
(PNG mit Alpha) und im Kit als Bildebenen auf dem vorhandenen Skelett benutzt. Beine, Arme, Hände bleiben Geometrie (Laufen, Greifen, IK).

## 1. Werkzeug `ausschnitt.py` (cv2/numpy, ohne bpy, ohne Modell)
| Funktion | Zweck |
|---|---|
| `kopf_ring(im)` | findet Köpfe: Hough-Kreise + Feinsuche über den dunklen Umrissring (unterer Bogen, hutfest) + Hautanteil; Aussenband darf nicht Haut sein (sonst Auge) |
| `kopf_aus_kreis(im, c)` | Hautmaske (V>200, S<55, Löcher gefüllt) im Kreis |
| `kopf_sprite(im, k)` | Kopf-Sprite: Alpha = Haut + Umriss; unter dem Hut verdeckte Kappe mit Hautfarbe ergänzt (`k["hut"]`) |
| `hut_sprite(im, k)` | Hut: (A) vom Umriss umschlossen ∪ (B) Farbflut ab der Krone + dunkler Umriss, Kopfhaut unterhalb der Krempe abgezogen |
| `rumpf_sprite(im, k)` | Rumpf per GrabCut mit Ellipsen-Vorgabe, Umriss zurückgeholt, konvexe Hülle (Halfter-Buchten), ohne Kopfscheibe/Beine/Arme |
| `grabcut(im, bbox, vorn, hinten)` | beliebiges Element im Rechteck (Revolver, Handy, Pferd …) |
| `untertitel_weg(im)` | weisse Wort-Untertitel (Text + Rand) per Inpainting entfernen (unten Mitte, Band 66–80 % Höhe); `untertitel_weg_zeit` holt Text aus Nachbarbildern (nur bei ruhiger Kamera sinnvoll) |
| `lies_frame`, `video_frames`, `raster_ansicht`, `speichere_sprite` | Hilfen (Frame lesen, Gitter zum Ablesen von Rechtecken) |

Bauskripte (reproduzierbar): `productions/_sprites/eddie/bauen_figuren.py` (Frame-Liste je Ausdruck → `figuren/<figur>/`) und `bauen_elemente.py`.
Neue Figur/Ausdruck = Frame-Nummer in `FIG` eintragen, `python bauen_figuren.py final`.

## 2. Bibliothek `productions/_sprites/<film>/`
- `figuren/<figur>/kopf_<ausdruck>.png` + `hut.png` + `rumpf.png` + `meta.json` (Kreismittelpunkt `cx,cy`, Radius `r`, Umrissdicke `t` in Sprite-Pixeln,
  Hut/Rumpf: Versatz `ox,oy` der linken oberen Ecke zum Kopfmittelpunkt, `alias`: Kit-Mimiknamen → Sprite-Name).
- `elemente/props_*.png`, `elemente/effekte_*.png` (Gegenstände, Flammen).

## 3. Sprite-Modus im Kit (`sprites.py`, braucht bpy)
```python
from studio.figur_rc import koerper, figuren, sprites
fig = koerper.bauen(figuren.EDDIE)           # Skelett, Arme, Hände, Beine wie immer
sprites.sprite_modus(fig, "eddie")           # film="eddie" ist Standard; kopf=, hut=, rumpf= einzeln abschaltbar
fig.mimik("stur")                            # tauscht das Kopf-Sprite (harter Wechsel); Kit-Namen werden über alias abgebildet
fig.blick(yaw=10)                            # Gesichtskarte dreht mit dem face-Knochen; Hut bleibt am head-Knochen
```
- **Gesichts-Karte**: je Ausdruck eine Bildebene (Emission + Alpha, `BLENDED`), Sichtbarkeit per Treiber am Wert `face["mimik"]`
  (wie bisher). Die nachgebaute Kopfkugel, die Gesichtsflächen, Hüte/Haare (Knochen `head`) und der Rumpf samt Kleidung (Knochen `torso`) werden
  für das Rendern versteckt.
- Massstab: ein Faktor je Bild `s = (Kopfradius_m + 0.006) / (r_px + t_px/2)`; Hut und Rumpf werden relativ zum Kopfmittelpunkt aus
  dem Quellbild platziert -> Original-Proportionen.
- Die Ebenen leuchten (Emission, kein Licht): das Licht der Szene steckt im Sprite. Schatten werfen sie nicht.
- **Kamera**: Pilot mit `fstop=5` (nicht 0.8) – bei sehr offener Blende werden die Ebenen unscharf, weil sie vor der Schärfeebene liegen.
- Pilot: `productions/_figur_rc_test/bau_sprite_pilot.py` -> `sprite_bogen.png` (Original links, Sprite-Modus rechts).

## 4. Grenzen
- Ausdrücke sind nur die, die im Video vorkommen (Herausforderer 11, Eddie 7, Gast 4, Telegrafist 3); Zunge/Mund-Varianten fehlen teils.
- Hautton und Hutschatten stecken im Sprite (blau-weisser Streifen auf der Stirn bei Eddie, warme Töne bei Gästen): passt nur zu ähnlichem Licht.
- Verdeckte Kopfkappe unter dem Hut ist ergänzt (flach); Hut-Krempe von Eddie ist nur Umriss (Füllung hell, wird nicht erkannt).
- Rumpf nur für Herausforderer und Eddie sauber; Gast/Telegrafist stehen hinter Tisch -> kein Rumpf. Untertitel auf dem Rumpf sind inpaintet (leicht verschmiert).
- Kein Seitenansicht-Sprite: Gesicht dreht nur flach mit; für Profil Sprite mit gedrehtem Kopf (z. B. `schweiss`) nehmen.
- Kopf nur ab Radius ≥ 55 px (kleine Köpfe in Weitaufnahmen fehlen), nicht bei abgeschnittenem Kopf oder Untertitel auf dem Gesicht.
