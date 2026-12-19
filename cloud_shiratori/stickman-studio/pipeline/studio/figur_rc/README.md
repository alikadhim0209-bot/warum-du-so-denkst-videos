# figur_rc – Figur-Baukasten im Look der sechs Original-Videos

Neu (02.12.2026). Ersetzt `figur45` NICHT, ändert nichts Altes; benutzt nur `bl_utils`, `materials` (Toon/Tusche/Flat),
`lighting`, `camera`, `stage`, `render`. Braucht `bpy` (Blender 5.2). Pilot und Vergleiche: `productions/_figur_rc_test/`.

Look: sehr großer runder weißer Kopf (Mimik als harter Wechsel zwischen fertigen Zeichnungen), kleiner Rumpfblock, dünne sehr
lange schwarze Beine, Strichärmchen mit kleinen Händen, dicke dunkle Umrisse (Umrisshülle), Toon-Schattierung mit Lichtfarbe.

## Module

| Datei | Inhalt |
|---|---|
| `koerper.py` | `bauen(spec)` → Figur (Skelett mit IK, Kopf, Rumpf, Beine, Arme, Hände, Gesicht, Kleidung) und alle Bedienfunktionen |
| `figuren.py` | fertige Specs aller Originalfiguren (`EDDIE`, `HERAUSFORDERER`, …, Wörterbuch `ALLE`) – siehe `FIGURENLISTE.md` |
| `mimik.py` | 22 Gesichtsausdrücke `MIMIK`, feste Merkmale (`fest`: Schnurrbart, Stoppeln, Narbe, Pflaster, Brille, Vollbart …) |
| `hand.py` | Hand-Skelett: Mittelhand, 4 Finger × 3 Glieder, Daumen × 2; Handformen, `greif_loesen` (Griff umschließen) |
| `kleidung.py` | Rumpfteile: Hemd/Jacke, Nieten, Knöpfe, Bänder/Gürtel, Patronengurt, Träger, Fransen, Krawatte, Rock, Umhang |
| `kopf.py` | Frisuren (`kappe schale dutt tolle igel glatze`), Kopfschmuck (`krone basecap polizei schlafmuetze kopfhoerer`), Krawatte |
| `requisit.py` | Hüte (`cowboy breit_flach melone`), Revolver, Halfter, Strohhalm, Gürtelschnalle, Bierkrug, Handy |
| `gang.py` | IK-Gang ohne Fußrutschen: `gehen(...)`, `pruefe_rutschen(...)` |
| `licht.py` | Presets `mittag goldene_stunde innen_warm nacht_blau`, `umriss()`, `lampe()`, `kante()` (Randlicht) |
| `effekte.py` | `aktionslinien`, `staubwolke`, `schweiss`, `muendungsfeuer` |
| `flaeche.py`, `material.py` | Unterbau: 2D-Formen auf Kopf/Rumpf, Farben (Tusche-Material gemeinsam, folgt dem Licht) |
| `kulisse.py` | nur Test-Kulisse (Fassade, Mast, Wolke, Kaktus) – Filme bauen eigene Welten |

## Schnellstart (Blender-Skript)

```python
import sys; sys.path.insert(0, r"C:/Users/Alika/stickman-studio/pipeline")
from studio import stage, camera, render
from studio.figur_rc import koerper, figuren, licht, requisit, gang, effekte

scene, cam = stage.new_stage("SC_x", licht="tag_mittag", qualitaet="vorschau")   # Boden, Kamera, Render
licht.anwenden(scene, "goldene_stunde", kamera_richtung=15)                      # DANACH Figuren bauen (bauen() passt Haut an)

eddie = koerper.bauen(figuren.EDDIE)            # oder eigener Spec (siehe unten)
eddie.setze(ort=(0.4, 0.1), blick=0)            # Welt-XY, Blickrichtung Grad (0 = zur Kamera)
eddie.mimik("stur", frame=1)                    # Gesicht (harter Wechsel, Schlüssel)
eddie.blick(yaw=20, pitch=0, frame=1)           # Gesicht gleitet über den Kopf (Kopfdrehung)
eddie.hand("R", "faust")                        # 'offen entspannt spreizen faust zeigen pistole winken'

camera.set_shot(cam, (0, 0, 1.4), 2.6, richtung=0, hoehe=3, lens=50, fstop=0.8)  # sichtbare Höhe 2.6 m, starke Tiefenschärfe
render.render_still(scene, "out/x.png", frame=1)
```
Blender starten: `blender.exe -b --factory-startup -P mein_skript.py` (ein Prozess, `studio.json` wird automatisch gefunden).

## Figur-Spec (alle Maße in Metern, Figur blickt nach −y, steht auf z = 0)

```python
dict(id="figur", kopf_r=0.26, kopf_x=1.0, kopf_z=1.03,        # Kopfgröße/-form
     haut="#FFFAF0",
     rumpf_h=0.46, rumpf_rb=0.185, rumpf_rt=0.165, rumpf_tiefe=0.85, rumpf_farbe="#D8362B",
     bein=1.00, bein_r=0.012, bein_farbe="tusche", fuss_laenge=0.11,     # Beinlänge = Hüfthöhe
     arm_laenge=0.50, arm_r=0.0095, schulter_x=0.175, hueft_x=0.085,
     hand=dict(stil="haut"|"handschuh", farbe=None, groesse=0.78),
     face=dict(augen_x=0.34, augen_y=0.10, augen_r=0.185, brauen_y=0.40, mund_y=-0.46),   # Anteile des Kopfradius
     fest=["schnurrbart", ("stoppeln", dict(farbe="#C9A268")), "narbe", "pflaster", "brille", "spitzbart", ("vollbart", dict(farbe="#F2F2F4"))],
     bart_farbe="#2E2218",
     haare=dict(typ="schale", farbe="#3A2216"),
     hut=dict(typ="cowboy", farbe="#F3E8C6", band="#B58A4E", kippen=(0, 0)),
     kleidung=[dict(typ="hemd_streifen", farbe="#35BFAE", breite=0.21), dict(typ="fransen"), dict(typ="band", farbe="#2E2016"),
               dict(typ="schnalle"), dict(typ="holster", seite="R"), dict(typ="krawatte", farbe="#7A3A22"),
               dict(typ="rock", farbe="#C8312B", laenge=0.55), dict(typ="umhang"), dict(typ="patronen"), dict(typ="gurte"),
               dict(typ="nieten"), dict(typ="knoepfe"), dict(typ="taschen")],
     zubehoer=["strohhalm"], start_mimik="stur")
```
Fehlende Schlüssel nehmen `FIGUR_STANDARD`. Eigene Variante einer Originalfigur: `koerper.bauen({**figuren.EDDIE, "id": "eddie2", "kopf_r": 0.3})`
(jede Figur braucht eine eigene `id`).

## Gesichter (Mimik)
Namen: `stur stur_blick grinsen wuetend cool schock schweiss schweiss_blick entsetzt schrei wirbel zunge lachen staunen zittern
schmerz ruhe schlaf kreis ernst frech blitz`. `fig.mimik(name, frame=None)`. Neuer Ausdruck: Eintrag in `mimik.MIMIK`
(`augen`, `brauen`, `mund`, `extra`, optional `blick=(x,y)`); neue Augen/Brauen/Münder: Zweig in `augen()/brauen()/mund()`.
Mehrere Figuren: jede hat ihren eigenen Zähler (`pose.bones["face"]["mimik"]`).

## Hände und Gegenstände (wirklich gehalten)
```python
gun = requisit.revolver(fig, groesse=1.0, griff="#2A1C16")           # riesiger Cartoon-Revolver; Lauf ~0.6 m
sh = ...                                                              # Schulter in Welt (rig.location + (±schulter_x, 0, z1-0.10))
fig.hand_ziel("L", sh + Vector((0.38, -0.22, 0.02)), finger=(1,0,0), handflaeche=(0,1,0))   # IK: Handposition + Handlage
fig.hand_farbe("L", "#1A1626")                                        # Handschuh an (None = aus)
abstand = fig.halte("L", gun)                                         # Gegenstand in die Handfläche, Finger umschließen den Griff
assert abstand < 0.01                                                 # Messwert: max. Abstand Gelenk ↔ Griffoberfläche (m); Pilot: 0,004
```
`halte` hängt den Gegenstand an den Handknochen (folgt jeder Armbewegung, wird nie neben der Hand schweben) und löst die Fingerwinkel
(`hand.greif_loesen`) so, dass alle drei Glieder jedes Fingers auf dem Griffzylinder liegen. Gegenstände liefern `{"objekte","wurzel","griff"}`
mit `griff = dict(radius, mitte, achse, lauf)` – eigene Gegenstände genauso anlegen (Bierkrug, Handy sind Beispiele). Mündung: `requisit.muendungsfeuer_ort(gun)` im Gegenstandsraum.
Handziel-Orientierung: `finger` = Richtung der Fingerspitzen (Welt), `handflaeche` = Normale der Handfläche (der Griff liegt auf dieser Seite).
Holster: `dict(typ="holster", seite="R")` in `kleidung` (Revolver-Griff steckt sichtbar).

## Gang (IK, Fuß rutscht nie)
```python
info = gang.gehen(fig, start=(-2, 0), ziel=(2, 0), f0=1, f1=73, stil="gehen")   # 'gehen' | 'schlendern' | 'rennen'
print(gang.pruefe_rutschen(fig, 1, 73))   # {'rutschen_max_m': 2e-5, 'erreichbar_max_m': 4e-5, 'ok': True}
```
Gleichbleibendes Tempo, Fußpunkte fest im Boden während der Standphase, Hüfte sinkt genau passend, Arme pendeln gegengleich,
`rennen` mit Flugphase und Vorlage. Beim Seitwärtslaufen dreht sich das Gesicht zur Kamera (`gesicht_zur_kamera=0.7`).
Einzelne Pose: `fig.fuss_ziel("L", weltpos, frame)`, `fig.hand_ziel(...)`. Hüftknochen: `koerper._bone_welt(rig, "hips", weltpos, frame)`.
Nach `gehen` ist die Figur animiert (Schlüssel auf Rig/Knochen); `scene.frame_start/end` selbst setzen.

## Licht und Umriss
```python
licht.anwenden(scene, "mittag")           # 'mittag' | 'goldene_stunde' | 'innen_warm' | 'nacht_blau'
licht.kante("LGT_kante", "#FFB060", 2.0, 20, 160)    # Randlicht von hinten (goldene Stunde/Nacht)
licht.lampe("LGT_lampe", (0, .6, 3.2), "#FFB765", 2500, 0.4)   # Innen: Lampenlicht
licht.umriss("dick")                      # 'duenn' 0.6 | 'normal' | 'dick' 1.5 – skaliert alle MOD_kontur-Hüllen
```
Ein Preset setzt Sonne/Aufhellung/Himmel, Umrissfarbe (Nacht dunkelblau), Haut-Schatten (Köpfe fast weiß) und Licht-Tönung der Figuren.
Reihenfolge: erst `licht.anwenden`, dann Figuren bauen (oder danach `licht.haut_anpassen()`). Tiefenschärfe: `camera.set_shot(..., fstop=0.8)`.

## Effekte (alle mit Schlüsseln, bildgenau)
```python
effekte.aktionslinien((x, y, z_unten), hoehe=1.8, f0=1, f1=20, breite=0.9)      # goldene Flammen/Speedlinien
effekte.staubwolke((x, y, 0), f0=5, dauer=20, groesse=1.1)                       # Aufprall
effekte.schweiss((x, y, z), f0=3, richtung=1.0, dauer=14)                        # Tropfen spritzt (auch als Mimik-Extra 'schweiss' am Kopf)
effekte.muendungsfeuer((x, y, z), f0=8, richtung=(1, 0, 0), groesse=0.5)         # Stern + Lichtblitz
```

## Prüfen
- `pruefe_rutschen` (Gang), `halte()`-Rückgabe (Griff) – beide Werte im Pilot im Millimeter-Bereich.
- Vor Versand: Hände/Waffen in Nahaufnahmen auf Hand-zu-Griff-Abstand prüfen; Schrift nie auf Gesichtern (Alis Regel).
- Tests: `productions/_figur_rc_test/bau_tests.py -- besetzung|mimik|licht|gang|effekte`, Pilot: `bau_pilot.py`, Vergleich: `vergleich.py`.

## Bekannte Grenzen (Stand Pilot)
Siehe Bericht in `productions/_figur_rc_test/README.md`; kurz: kein gemalter Farbverlauf/AO wie im Original, Rumpfform ohne Kragen/Revers-Klappen,
Gesichts-Profil (90°) nur über das Gleiten der Gesichtsflächen, Pferde/Gehirn/Kleinfiguren nicht enthalten, Kopfhörer ohne Mikrofon.


## RC-Haut und organische Kopfform (`haut.py`, 02.12.2026)

Anlass (Ali): Die Figuren waren "plump weiss" und die Koepfe perfekte Kreise. Messung an den Originalen (eddie01 u. a., Gesichter bei
Mittag, goldener Stunde, innen, nachts): Koepfe sind nie reinweiss, sondern Creme/Pfirsich bis Grau, mit weichem Verlauf, und leicht eifoermig/wellig (handgezeichnet).

| Licht | Hell (Lichtseite) | Mitte | Schatten | Rand | Eindruck im Original |
|---|---|---|---|---|---|
| mittag | #FFFDF9 | #FAF6F1 | #DDD9E6 | #BDB9D3 | warmes Weiss, kuehles Lavendelgrau unter Hut/links/unten |
| goldene_stunde | #FFF0D2 | #FFDFB6 | #E3B392 | #BE8870 | Creme-Pfirsich (gemessen ~#FDD8B0), Schattenseite rosa-tan (~#C9A895) |
| innen_warm | #FFE8CE | #FBD6BA | #E2A894 | #C58B7F | Pfirsich/rosa (~#FCD6B3 / #F6C8B0) |
| nacht_blau | #E4EAFA | #C4CEEC | #8E99CE | #626DA4 | blaugraues Weiss |

Shader `NG_rc_haut` (Emission aus Licht-Verlauf, kein Toon-Block): Licht `t` (Diffuse inkl. echtem Hutschatten) -> weicher Verlauf
Schatten-Mitte-Hell; Kugelschatten (Rand dunkler, auf der Lichtseite schwaecher); Unterseite/Kinn dunkler; Oberseite
(weicher Zusatz-Hutschatten am Kopf, Kinnschatten am Rumpf); Wangenton (zwei rosa Flecken, nur frontal); Glanzlicht; feine Koernung;
Kleidung/Hut: dasselbe mit Stofffalten-Schatten (Rauschstreifen). Gesichtszeichnung (`FC_*`) bleibt flach und hart wie im Original.

```python
koerper.bauen(figuren.EDDIE)                                   # Standard: RC-Haut AN + organischer Kopf AN (nach licht.anwenden bauen)
koerper.bauen({**figuren.EDDIE, "rc_haut": False})            # altes weisses Toon-Material
koerper.bauen({**figuren.EDDIE, "kopf_organisch": 0})         # perfekte Ellipse; 1.0 = normal, 2.0 = stark
haut.auf_figur(fig, kugel=..)  # Staerken je Figur: Kugel, Unten, Oben, WangeSt, Korn, Falten, Glanz (Gruppen-Eingaenge)
haut.STANDARD = dict(shading=False, kopfform=False)           # Modulstandard (vor dem Bauen)
haut.preset_setzen()                                           # nach Wechsel des Licht-Presets (licht.anwenden ruft es selbst)
```
Kopfform: Radius je Winkel `s(th)` = Ei (Kinn etwas weiter, Hinterkopf enger) + Wangen + Lappen k=2..9 (je Figur-`id` anders, ca. +-3 %)
und je Ausdruck minimal anders (Formschluessel `ausdruck_<name>`, +-3 mm, von `fig.mimik()` mitgeschaltet, harter Wechsel);
Gesichtszeichnung folgt derselben Form. Kontur: Strichstaerke schwankt (Vertexgruppe `kontur_zittern` am Solidify, 0.65-1.0).
Bei `bauen` wird beim Kopf `kopf_organisch` gebraucht; eigene Hautfarbe (`haut="#..."`) faerbt die Presets relativ zu #FFFAF0.
Test/Beleg: `productions/_figur_rc_test/bau_haut.py` + `haut_bogen.py` -> `haut_bogen.png`, `haut_bogen_kopf.png`; Funktionstest `pruefe_haut.py`
(Mimik-Wechsel, Greifen, Gang ohne Rutschen: ok).


## Stil-Bibel und Figuren-Generator (02.12.2026)
- `STIL_BIBEL.md` / `stil.json`: gemessene Proportionen, Kopfform, Umriss, Schattierung je Licht, 16 Farbpaletten, Kleidungsbausteine, Regeln fuer neue Figuren.
- `generator.py`: `from studio.figur_rc import neue_figur, spec_bauen`
  `fig = neue_figur("bankier", palette="bordeaux_creme", kleidung="blazer", kopfform_seed=101, seed=11)` (nach Licht bauen; danach `varianten.anwenden` + `licht.umriss(1.6)`).
  `spec_bauen(...)` liefert nur das Spec-dict (ohne Blender). Rollen: `generator.ROLLEN`, Kleidungssaetze: `KLEIDUNGSSAETZE`.
- `kleidung_neu.py`: neue Bausteine `blazer kittel overall schuerze mantel rollkragen falten` (registrieren sich in `kleidung.TEILE`).
- Kleine Aenderungen am Bestand (abwaertskompatibel): `haut.form_funktion(form=)`, `kleidung.hemd_streifen(ringe=)`, `koerper.rumpf_flaeche` liest `kleid_eps` (Z-Fighting-Fleck-Fix, Generator setzt 0,006).
- Beleg: `productions/_figur_rc_test/neue_figuren_bogen.png`, Testfilm `stiltest_10s.mp4` (+ `_handy.mp4`), Bau: `bau_neue_figuren.py`, `bau_stiltest.py`, `post_stiltest.py`.
