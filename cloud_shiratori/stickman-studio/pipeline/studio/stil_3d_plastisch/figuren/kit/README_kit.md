# tunnel01 – Baukasten `kit\` (pycairo, reines 2D)

Fertiges Beispiel: `szenen\sz_s2.py` (Hof mit Baracke, Sprungkasten, 5 Figuren). Prüfbögen: `pruefung\bogen_typen.png`,
`bogen_mimik_posen.png`, `bogen_welt.png`, `bogen_uebergaenge.png`, `vergleich_kopf.png`, `vergleich_s2.png`.

## Alis Regeln (verbindlich für jede Szene)
- **Figuren = Alis abgenommene Figuren.** Kopf kommt 1:1 aus `kit\assets\kopf_neutral.png` / `kopf_leer.png` (erzeugt von
  `kopf_bauen.py` aus den Originalpixeln wie `_zeichnen\neue_wie_eddie.py`), Umriss = `kopfstrich`. Köpfe nie neu zeichnen.
  Aus der Vorlage kommen nur Rolle, Kleidung, Haare/Mützen, Bildaufbau, Handlung. Warmes Licht nur dezent: `licht=(1, .80, .48, .10)`.
- **Kein Standbild:** jede Figur bekommt mindestens `F.stehen(t)`, die Kamera fährt immer (Heranfahren, Schwenk, Mitfahren,
  Wegziehen; notfalls `Kamera.atem(n)`). `render.py` prüft: 30-Bilder-Fenster mit < 0,3 % Änderung = Fehler.
- **Kein harter/komischer Schnitt:** jede Szenengrenze ist ein Übergang aus `render.py` (siehe unten), nie zweimal dieselbe Art.
  `zeichne(cr, n)` wird deshalb auch bis **8 Bilder vor `von` und nach `bis`** aufgerufen: dort muss die Szene weiterlaufen.
- Keine halben Gesichter am Bildrand (Kopf ist 390·s breit), Gegenstände fest in der Hand (`hand_l_w`/`hand_r_w` auf den Griffpunkt),
  kein Fußrutschen (`F.schritt`), Untertitel-Zone y 1300–1480 möglichst ohne Gesichter, keine NS-Symbole, kein Wasserzeichen.

## Szene schreiben
```python
# szenen\sz_s4.py
from kit import figur as F, welt as W, kamera as K
BILDER = (240, 378)                       # global, bis exklusiv
dunkel = F.Figur("dunkel", bein=0.8)      # einmal anlegen
def zeichne(cr, n):                       # cr: 1080x1920; n global (auch 8 Bilder ausserhalb von BILDER!)
    t = n / 30.0
    kam = K.Kamera(x=K.spur(n, [(232, 500), (386, 640)]), y=960, zoom=K.spur(n, [(232, 1.0), (386, 1.12)]))
    with kam.ebene(cr, 0.15):             # ferne Ebene (Parallax)
        K.unscharf(cr, lambda c: (W.himmel(c, -300, -200, 1700, 1300), W.kiefernwald(c, -300, 1400, 1010, 620, 14, 3, dunst=.5)), 5)
    with kam.ebene(cr, 0.6):
        W.kiefernwald(cr, -200, 1300, 1040, 780, 9, 8); W.laubbaum_gelb(cr, 300, 1040, 560, 2)
        W.wachturm(cr, 900, 1040, 520); W.zaun(cr, -200, 1300, 1045, 170)
    with kam.ebene(cr, 1.0):
        W.sandboden(cr, -300, 1040, 1700, 900, 3)
        griffe = W.sprungkasten(cr, 400, 1390, 520, 400, stangen=True)
        gx, gy = griffe["griff_r"]                              # Stangenende = Griffpunkt in Weltkoordinaten
        pose = dict(F.stehen(t), x=gx + 70, y=1420, s=0.5, mimik="angestrengt", schweiss=True,
                    hand_l_w=(gx, gy), vorn="l")                # Hand sitzt fest am Griff (IK)
        # Gehen ohne Fussrutschen: weg = Weltweg in Bildpunkten -> dict(F.schritt(weg / s), x=x0 + weg, ...)
        dunkel.schatten(cr, pose, (1.0, -0.25)); dunkel.zeichne(cr, pose, licht=(1, .8, .48, .1))
```
Prüfen: `python render.py --probe 250,300` · `python render.py --nur s4` (Clip + Standbild-/Sprungprüfung) ·
`python pruefung\vergleich.py s4 250,300,360` (Bogen Original | Nachbau nach `pruefung\vergleich_s4.png`).

## figur.py
`Figur(typ, bein=1.0, **extra)` – Typen: `dunkel` (Streifen), `rot`, `glatze` (Schnurrbart), `dunkel2`, `braun`, `wache`,
`horcher` (Kopfhörer), `posten` (helle Mütze, Riemen), `graeber`. `bein` = Beinlängenfaktor (1.0 = abgenommen; 0.75–0.8 bei
Aufsicht/kleinen Figuren wie in der Vorlage). Eigene Figur: `Figur("x", haar="rot", kleid=("uniform", dict(f="#7a5a3c", dunkel="#553d28")), bart=True)`.
Haare/Mützen: `dunkel, dunkel2, rot, braun, wild, glatze, schiffchen, muetze_hell`. Kleid: `("sport", dict(streifen=True))`,
`("uniform", dict(f, dunkel, guertel, knopf, riemen, taschen))`.

**Maße:** Figurenraum F = 800x1420 der abgenommenen Figuren. Bei `s=1` ist der Kopf 390 breit, die Figur `715 + 470*bein` hoch.
Posen-Längen in F-Einheiten relativ zum **Bodenpunkt zwischen den Füßen**, `dy` negativ = nach oben (Hüfte −470, Schulter −765,
Kopfmitte −993, Scheitel −1185). „l/r“ = im Bild links/rechts (bei `spiegel=True` vertauscht).

`figur.zeichne(cr, pose, licht=None)` → Haltepunkte (Weltkoordinaten): `hand_l, hand_r, ell_l, ell_r, sch_l, sch_r, fuss_l, fuss_r,
knie_l, knie_r, kopf, kopf_oben, mund, huefte, brust, kopf_r`. `figur.punkte(pose)` dasselbe ohne Zeichnen.
`figur.schatten(cr, pose, vektor=(0.9, -0.35), a=0.32)` – langer Schlagschatten (Silhouette), vor der Figur zeichnen.

| Pose-Schlüssel | Bedeutung |
|---|---|
| `x, y, s` | Bodenpunkt im Bild/in der Ebene, Maßstab |
| `spiegel` | True = ganze Figur gespiegelt (Blick/Gang nach links) |
| `rot` | Drehung der ganzen Figur um den Bodenpunkt in Grad (`F.liegen()` = 90: Kopf nach rechts) |
| `hueft=(dx, dy)` | Becken verschieben (dy > 0 = tiefer: Hocke, Federn) |
| `neig`, `kopf_neig` | Rumpf-/Kopfneigung in Grad |
| `kopf_dreh` | −1..1: Gesicht wandert im Kopf zur Seite (leichtes 3/4), `blick=(x, y)` für große Augen |
| `hand_l`, `hand_r` | Handziel relativ zum Bodenpunkt (F-Einheiten); `hand_l_w`, `hand_r_w` = Ziel in Weltkoordinaten (Griffpunkte!) |
| `ell_l`, `ell_r` | Ellbogenlage: `aussen` (Standard), `innen`, `oben`, `unten`, `links`, `rechts` |
| `fuss_l`, `fuss_r` (`_w`) | Fußziele; `knie_l`, `knie_r`: `aussen`, `innen`, `links`, `rechts`; `fuss` = Fußlänge/-richtung (Zahl, Paar, None = nach außen) |
| `vorn="lr"` | diese Arme vor Rumpf und Kopf zeichnen (Tragen, Zeigen); sonst hinter dem Rumpf wie abgenommen |
| `mimik` | `neutral` (Originalpixel), `laecheln`, `schief`, `grimmig`, `lachen`, `zufrieden`, `angestrengt` (Zähne), `erschrocken`, `staunen`, `schlafen`, `geschlossen`, `ohne` |
| `mund` | überschreibt den Mund: `gerade, laecheln, schief, traurig, klein, o, offen, zaehne` |
| `blinzeln`, `schweiss`, `alpha` | Lidschlag (True), Schweißtropfen, Durchsichtigkeit |
| `ansicht="hinten"` | Rückenansicht (Haar/Mütze von hinten, kein Gesicht) |
| `schwung` | Armpendel −1..1, wenn keine Handziele gesetzt sind |

**Bewegungen** (liefern Posen-Teile, mit `dict(F.x(...), x=..., y=..., s=...)` ergänzen):
- `F.stehen(t)` Atmen/Wiegen · `F.jubeln(t)` Arme hoch · `F.hocken(tief)` · `F.liegen(kopf_rechts=True)`
- `F.schritt(strecke, schrittlaenge=150, hub=60, lauf=False, tiefe=False)` – Gang/Lauf **ohne Fußrutschen**: `strecke` = bisheriger
  Weg in F-Einheiten = Weltweg in Bildpunkten / s (bei Proj3D: Meter · `(715+470*bein)/Größe_m`). Nach links: `spiegel=True` und Weg positiv.
  `tiefe=True` für Gehen auf die Kamera zu/weg.
- `F.sprung(u, hoehe=420, hocke=0.5)` – Absprung, Flug, Landung (u 0..1); enthält `dy` (Höhe): `y = boden + pose.pop("dy") * s`.
- Mischen zweier Posenwerte: `K.misch(a, b, u)`.

## kamera.py
- Kurven: `weich, weicher, ein, aus, linear`; `spur(n, [(bild, wert), ...], kurve)` für Zahlen und Tupel.
- `Kamera(x, y, zoom, dreh)`; `with kam.ebene(cr, parallax):` (0 = fern/steht, 1 = Hauptebene, > 1 = Vordergrund);
  `kam.atem(n)` kleine Dauerbewegung; `kam.welt_zu_bild(x, y, parallax)`.
- `unscharf(cr, zeichne_fn, radius, teiler=4)` – Tiefenunschärfe für eine Ebene (zeichne_fn bekommt einen Context mit derselben Matrix).
- `ebene_cache(key, w, h, zeichne_fn)` – statische Ebene einmal je Prozess malen.
- `Proj3D(ort=(X,Y,Z), neigung, gier, brennweite)` – Lochkamera für Szenen mit Tiefe (X rechts, Y Tiefe, Z hoch, Meter):
  `p(X,Y,Z)`, `skala(X,Y)`, `tiefe(X,Y)`, `figur_s(X, Y, groesse_m, bein)`. Kamerafahrt = `ort`/`brennweite` je Bild ändern (siehe S2).

## welt.py
2D (Ebenenkoordinaten, y = Bodenlinie): `himmel(cr,x,y,w,h,zeit)` (`tag, abend, daemmerung, nacht`), `wolke`, `sterne`,
`kiefer(cr,x,y,h,seed,dunst,wind)`, `kiefernwald(cr,x0,x1,y,h,n,seed,dunst,wind)`, `laubbaum_gelb(cr,x,y,h,seed,wind)`,
`zaun(cr,x0,x1,y,h)` (Stacheldraht + Rollen), `wachturm(cr,x,y,h,scheinwerfer=(zx,zy,a))`,
`sandboden(cr,x,y,w,h,seed)`, `koernung`, `schatten_flaeche(cr,punkte,a)`, `schatten_ellipse`, `sandklumpen(cr,x,y,g,seed,t)` (t 0..1 quillt auf, 1..2 verfliegt),
`sprungkasten(cr,x,y,b,h,text="PARCEL",neig,stangen)` → Griffpunkte `griff_l, griff_r, oben, links, rechts`,
`sprungkasten_schnitt(cr,x,y,b,h,beutel,t)` → Innenrechteck, `sandbeutel`, `stange(cr,p0,p1)`, `gewehr(cr,griff,winkel,laenge)`,
`erdschnitt(cr,x,y0,w,h,seed,zeit)`, `schacht(cr,x,y0,b,tiefe)`, `tunnel(cr,x0,x1,y,hoehe)`, `sandhaufen`, `lampenschein(cr,x,y,r,a,flackern)`,
`schallringe(cr,x,y,phase,n,r0,abstand,bogen)`, `mikrofon(cr,x,y,g,kabel_bis)`, `schild(cr,x,y,text)`,
`dunkelheit(cr,a,licht=[(x,y,r)])`, `vignette(cr,a)`, `sonnenlicht(cr,a,von,nach)`. Wind/Flackern/Phase je Bild ändern = lebender Hintergrund.

3D (mit `Proj3D`): `boden_3d(cr,proj,seed,n,bereich)`, `baracke_3d(cr,proj,x0,x1,y,z0,z1,fenster=[(xm,b,zu,zo)],tuer=(xm,b,h),stelzen)`
(für S3 „entlang der Baracke“ dieselbe Funktion mit `gier` ≈ 55–65 und tiefer Kamera), `quader`, `sprungkasten_3d(cr,proj,mitte,gier,...)`,
`schatten_3d(cr,proj,punkte,sonne)`, `figurschatten_vektor(proj,X,Y,groesse_m,px_hoehe,sonne)`,
`Wand(ecken)` (beliebiges Viereck in Perspektive: `fuellen, planken, fenster, tuer, nieten, linie, pt(u,v)`).
Reihenfolge je Tiefe: erst alle Schlagschatten, dann Figuren von hinten nach vorn (siehe `gruppe()` in `sz_s2.py`).

## render.py
`python render.py` (Film → `out\tunnel01_stumm.mp4`, 6 Prozesse, Pipe an ffmpeg, danach Prüfung) · `--nur s2` · `--probe 100,112` ·
`--bilder` (PNG nach `bilder\`) · `--plan` (Szenen + Übergänge, prüft Regeln) · `--pruefe datei.mp4` (Standbild + Sprünge).

**Übergänge** in `szenen\uebergaenge.py`:
```python
UEBERGAENGE = {
    87:  dict(art="zoom",  laenge=12, mitte=(540, 900)),        # in ein Motiv hinein, daraus entsteht die nächste Szene
    141: dict(art="fahrt", laenge=14, richtung=(1, 0)),         # Kamerafahrt in derselben Welt: (0,1) nach unten, (1,0) nach rechts
    240: dict(art="wisch", laenge=10, richtung=(-1, 0)),        # schneller Wisch mit der Bewegung
    378: dict(art="blende", laenge=12, mitte=(540, 1100)),      # weiche Überblendung mit Heranfahren
}
```
Schlüssel = erstes Bild der neuen Szene; Länge 8–16; nie zweimal dieselbe Art hintereinander (sonst Abbruch). Fehlt ein Eintrag,
wird abwechselnd ergänzt. Damit ein Übergang „verbindet“: in beiden Szenen dasselbe Motiv an `mitte` legen (z. B. Kasten) bzw. die
Kamerabewegung beider Szenen in `richtung` weiterführen.

## Bekannte Grenzen
- Figuren sind frontal; „3/4“ nur über `kopf_dreh`, Profil gibt es nicht. Rückenansicht ist schlicht.
- `Proj3D`-Szenen zeigen Figuren als aufrechte 2D-Figuren (keine echte Aufsicht-Verkürzung, nur `bein` kürzen).
- `baracke_3d` hat nur die Vorderwand (kein Giebel/Seitenwand), Dach nur als Fläche.
- Landkarte (S13) und Flugzeug sind nicht im Baukasten: in der Szene mit `W.poly`, `F.strich`, cairo-Text zeichnen.

## licht.py (Sonnen-Schattierung, 02.12.2026)
`from kit import licht as LI` · `LI.zeichne(figur, cr, pose, L)` statt `figur.zeichne(cr, pose)`; `L = LI.LAGEN["mittag" | "nachmittag" | "tief_links" |
"tief_rechts" | "gegenlicht" | "daemmerung" | "nacht" | "nacht_scheinwerfer"]` oder `LI.aus_sonne(sonne_im_kameraraum, basis=...)`;
Schlagschatten passend: `figur.schatten(cr, pose, LI.schatten_vektor(L))`. Kopfform, Strich, Augen bleiben; Bogen: `welt3d\licht_bogen.png`.
3D-Orte: `welt3d\orte.py` (Kamera, Sonne, Figuren) → `python welt3d\figuren.py` → `blender -b --factory-startup --python welt3d\bau.py -- [ort]` → `python welt3d\fertig.py`.

## meinung01 – Erweiterung `figur_m.py` (03.12.2026)
`figur.py`/`licht.py` unverändert. `figur_m.Figur2` = gleiche Figur (Kopf aus Original-Assets, bein=1.0) plus:
Haare `lang`, `zopf`, `dutt`, `grau`, `kurz` (`haarfarbe=FM.SCHWARZ|GRAU|GRAUSCHWARZ|BRAUN|DUNKELBRAUN`), Kleider `tshirt`, `anzug`,
`pulli`, `kleid`, `bluse_rock` (Rock über den Beinen), `aermel=(f, dunkel)`, `beinfarbe` (Jeans), `schuhe`, `bartfarbe`,
Mimik `weinen`, `trauer`, `angst`, Pose `traenen=True`, `arme_spaeter=True` + `zeichne_arme()` (Arme über einer Tisch-Platte).
Welt: `welt/geom.py` (Kameras, Sonne, Requisiten – gemeinsam für Blender und 2D), `welt/bau.py` (Platten), `welt/bl.py` (Sperre).
Szenen: `szenen/szenen.py` (zeichne_beerdigung/grab_nah/kueche/erde), `szenen/besetzung.py`, `szenen/gemeinsam.py`; `standbilder.py`.
