# 03 · Blender-Produktionsarchitektur

Stand: 29.11.2026 · geprüft mit **Blender 5.2.5 LTS** (Python 3.13) im Hintergrundmodus

---

## 1. Grundsatzentscheidung

**Flache Papierformen auf einer echten 3D-Bühne.**

Die Referenzen sind flach gezeichnet, verhalten sich aber räumlich (Parallaxe, eine Bühne mit Kamera – siehe `01_referenzanalyse.md`). Deshalb:

| Was | Wie | Warum |
|---|---|---|
| Figuren, Kulissen, Gegenstände | flache Formen, aufrecht zur Kamera | genau der Look der Referenzen |
| Raum | echte Tiefe in Metern, echter Boden | Parallaxe, Größen und Verdeckung stimmen von selbst |
| Kamera | echte Blender-Kamera | Fahrten und Sprünge wie gemessen, ohne Tricks |
| Licht | eine Szenenlicht-Farbe plus echte Lampen ohne Schatten | Figuren nehmen die Stimmung an; Lichtinseln entstehen von selbst |

So arbeiten auch Studios, die diesen Look professionell herstellen: flache Papierformen in einem 3D-Programm.

**Was das nicht ist:** plastische 3D-Figuren mit Volumen (wie in Kinofilmen). Das wäre ein anderer Stil als die drei Referenzen. Das Paket schließt echte 3D-Körper nicht aus – Fahrzeuge oder Gebäude können später als einfache Körper gebaut werden –, aber Standard ist die Papierform.

---

## 2. Die Bühne

```
        Z (oben)
        │        Himmel  Y = +90 m
        │      Berge     Y = +24 m
        │    Hintergrund Y = +8 m
        │   Mittelgrund  Y = +3 m      ← Häuser, Bäume
        │  ─────────────────────────── Spielebene Y = 0   ← Figuren
        │ Vordergrund    Y = −2 … −4 m ← Gräser, Pfosten
        │
   Kamera  Y = −12 m, blickt waagerecht entlang +Y      X (rechts) →
```

| Größe | Wert | Datei |
|---|---|---|
| Maßstab | 1 Einheit = 1 Meter | `studio/konfig.py` |
| Kameraabstand zur Spielebene | 12 m | `KAMERA_ABSTAND` |
| Sensor | 36 mm, hochkant an der Bildhöhe ausgerichtet | `SENSOR_HOEHE` |
| Standard-Totale | 8 m sichtbare Höhe (Brennweite 54 mm) | `BILDHOEHE_STANDARD` |
| Hauptfigur | 1,30 m | `KOERPERHOEHE_KIND` |
| Tiefenebenen | Tabelle `TIEFE`; Parallaxe = 12 / (12 + Y) | `konfig.parallaxe()` |

Die Ebene „Hintergrund“ (Y = 8 m) hat Parallaxe 0,60 und liegt damit im gemessenen Bereich der Referenzen (0,57–0,81).

**Eine Einstellung** wird nie über Brennweiten beschrieben, sondern über drei Zahlen: Bildmitte `x`, `z` auf der Spielebene und sichtbare `bildhoehe` in Metern.

---

## 3. Die zehn Bibliotheken

Alle liegen unter `bibliothek/` und erscheinen im Asset-Browser von Blender, sobald der Ordner eingetragen ist (`studio.bibliothek.registriere()`).
`bibliothek/manifest.json` listet den Inhalt samt Fingerabdruck jeder Figur.

| # | Bibliothek | Datei | Inhalt heute | Stand |
|---|---|---|---|---|
| 1 | Charaktere | `figuren/figuren.blend`, `figuren/monster.blend`, `figuren/kleiderschrank.json` | Hauptfigur `CH_Erzaehler` (41 Teile, Skelett `RG_Erzaehler`) mit 5 Outfits; 3 Monster mit Skelett `RG_<Name>`: Mittagsfrau (67 Teile, 7 Knochen), Krampus (74, 10), Nachtkrapp (62, 9) – jedes mit Knochen für Kopf, Glieder und den Blick der Augen | Grundstein gelegt |
| 2 | Gesichtsanimation | `gesichter/gesichter.json` (+ in der Figur) | 7 Ausdrücke aus 19 Gesichtselementen | Grundstein gelegt |
| 3 | Bewegungen | `bewegungen/bewegungen.blend` | Hauptfigur: `AN_Stehen`, `AN_Gehen`, `AN_Rennen`, `AN_Zeigen`, `AN_Erschrecken`. Monster (13): Schweben, Kopfneigen, Sichelheben · Stehen, Stampfen, Drohen, Zungenschlag · Stehen, Hüpfen, Kopfruck, Kopfzucken (für Großaufnahmen), Picken, Schwingen | Grundstein gelegt |
| 4 | Objekte | `objekte/objekte.blend` | `PR_Laterne_Kalt`, `PR_Zaun_Holz` | Anfang |
| 5 | Fahrzeuge | `fahrzeuge/` | **leer** | geplant (Stufe 3) |
| 6 | Umgebungen | `kulissen/kulissen.blend`, `studio/schauplatz.py` | Haus (Tag, Nacht), Baum, Grasbüschel; im Code: Boden, Himmel, Sterne, Mond, Silhouetten, Kornfeld. Fünf fertige Schauplätze mit Licht und Eigenbewegung: Dorfstraße, Kornfeld, Winterhof, Gasse, Kinderzimmer | Grundstein gelegt |
| 7 | Materialien | `materialien/materialien.blend` | 67 Materialien, Knotengruppen `NG_Szenenlicht`, `NG_Papier` | Grundstein gelegt |
| 8 | Kamerapresets | `kamera/kamerapresets.json` | 10 Presets mit Messwerten, Bühnenmaße | Grundstein gelegt |
| 9 | Beleuchtungspresets | `licht/licht.blend` + Stilprofil | 6 Lichtstimmungen, 2 Lampen, Schein, Kegel, Lichtinsel, Nebelband, Bodenschatten | Grundstein gelegt |
| 10 | Sound | `ton/tonbibliothek.json`, `werkzeuge/tonmischung.py` | Mischung nach Referenzwerten; 16 Effekte, 5 Atmos, Musikbett. Die Klangerzeuger kommen weiter aus dem `/horror`-Skill (`sfx.py`), berechnet statt aufgenommen | Anfang |

„Grundstein gelegt“ heißt: gebaut, gespeichert, aus der Bibliothek wieder geladen und gerendert (Stilprobe). Es heißt nicht: vollständig oder endgültig gestaltet.

---

## 4. Ordnerstruktur

```
animationsstudio/
├── README.md                     Einstieg und Kurzanleitung
├── docs/                         diese Dokumentation
│   ├── bilder/                   eigene Bilder (Farbskript, Figurenblatt, Stilprobe)
│   ├── bilder_referenz/          Standbilder der Referenzen – nur lokal, nicht im Repository
│   └── messdaten/                Messwerte als JSON
├── studio/                       Python-Paket, läuft in Blender
│   ├── konfig.py  naming.py  stil.py  stile/folklore_horror.json
│   ├── formen.py  material.py  szene.py
│   ├── figur.py  bewegung.py  monster.py  monsterbewegung.py
│   ├── kamera.py  licht.py  kulisse.py  schauplatz.py  leben.py
│   └── bibliothek.py  render.py  pruefung.py
├── skripte/                      Einstiegspunkte: blender -b -P skripte/NN_name.py
│   ├── 00_umgebung_pruefen.py
│   ├── 01_bibliothek_bauen.py
│   ├── 02_figurenblatt.py
│   ├── 03_stilprobe.py
│   ├── 04_szene_pruefen.py
│   ├── 05_pruefung_selbsttest.py
│   ├── 06_kleiderschrank.py
│   └── 07_monsterblatt.py
├── bibliothek/                   die zehn Bibliotheken (erzeugt von Skript 01)
├── qa/                           Messwerkzeuge und Berichte
│   ├── videometrik.py  audiometrik.py  stilvergleich.py  referenzbereiche.json
│   └── berichte/
├── werkzeuge/                    laufen ohne Blender
│   ├── blender_installieren.sh
│   ├── stimme_piper.py           kostenlose Erzählstimme + Wortzeiten
│   ├── tonmischung.py            Stimme + Musikbett + Atmo + Effekte -> ton.wav
│   └── zusammenbau.py            Bilder + Abblenden + Untertitel + Ton -> video.mp4
└── projekte/                     je Video ein Ordner
    ├── _vorlage/                 geplantes Format für Drehbuch und Projektordner
    ├── _stilprobe/               die Testszene dieses Fundaments
    └── drei_wesen/               erster Kurzfilm (30 s): Mittagsfrau, Krampus, Nachtkrapp
```

**So entsteht ein Film heute** (Beispiel `projekte/drei_wesen/`, alle Schritte ausgeführt):

| Schritt | Befehl | Ergebnis |
|---|---|---|
| 1 Text sprechen | `python werkzeuge/stimme_piper.py projekte/drei_wesen/sprechtext.json` | `stimme.wav`, `sprechzeiten.json` (jedes Wort mit Zeit) |
| 2 Szenen bauen und prüfen | `blender -b --factory-startup -P projekte/drei_wesen/bauen.py` | `szenen/*.blend`, Prüfbericht je Szene, Tonereignisse `szenen/*_ton.json` |
| 3 Kontrollbilder | `… bauen.py -- --standbilder` | je Einstellung ein Bild in Endqualität |
| 4 Rendern | `… bauen.py -- --render sendung` | `bilder_sendung/b00001.png …` (fortsetzbar) |
| 5 Ton mischen | `python werkzeuge/tonmischung.py projekte/drei_wesen` | `ton.wav`, `ton_bericht.json` |
| 6 Zusammenbauen | `python werkzeuge/zusammenbau.py projekte/drei_wesen` | `untertitel.ass`, `video.mp4` |
| 7 Endabnahme | `videometrik.py`, `audiometrik.py`, `stilvergleich.py --soll-dauer 29.5 30.5` | `qa/berichte/drei_wesen_endabnahme.md` |

Das Bild folgt dem Ton: Schnitte, Gesten und Kamerasprünge im Bauskript hängen an den gemessenen Wortzeiten. Wird der Text neu gesprochen, verschiebt sich alles von selbst. Umgekehrt meldet das Bauskript jeden Schritt, jedes Klopfen und jeden Kamerasprung als Tonereignis – daraus setzt die Tonmischung die Effekte.

**Noch Handarbeit:** Das Bauskript eines Films (`bauen.py`) ist von Hand geschrieben. Die Automatik vom Drehbuch zur Szene ist Stufe 4.

**Projektordner (ab Stufe 4):** `projekte/JJJJ-MM-TT_kurzname/` mit `skript.txt`, `drehbuch.json`, `ton/`, `szenen/szNNN_ort.blend`, `render/szNNN/`, `schnitt/`, `qa/`.

---

## 5. Namenssystem

Muster: `<PRÄFIX>_<Name>[_<Variante>][.<Teil>]` – nur Buchstaben, Ziffern, Unterstrich; keine Umlaute, keine Leerzeichen.
Geprüft von `studio/naming.py` und in jeder Szenenprüfung.

| Präfix | Bedeutung | Beispiel |
|---|---|---|
| `CH_` | Figur und ihre Teile | `CH_Erzaehler`, `CH_Erzaehler.Mantel` |
| `RG_` | Skelett | `RG_Erzaehler` |
| `FA_` | Gesichtselement | `FA_Erzaehler.Mund_O` |
| `AN_` | Bewegung | `AN_Gehen` |
| `PR_` | Gegenstand | `PR_Laterne_Kalt.Mast` |
| `VH_` | Fahrzeug | `VH_Kleinbus` |
| `EN_` | Kulisse | `EN_Haus_Nacht.Dach` |
| `MA_` | Material | `MA_Papier_Erzaehler_Mantel` |
| `NG_` | Knotengruppe | `NG_Szenenlicht` |
| `LT_` | Licht | `LT_Lampe_Warm` |
| `CA_` | Kamera | `CA_Haupt` |
| `FX_` | Effekt (Schein, Kegel, Nebel, Schatten) | `FX_Kegel_Strasse` |
| `SN_` | Ton | `SN_Klopfen_Holz` |
| `COL_` | Sammlung | `COL_Figuren` |

**Feste Sammlungen jeder Szene:** `COL_Kulisse`, `COL_Objekte`, `COL_Fahrzeuge`, `COL_Figuren`, `COL_Licht`, `COL_Effekte`, `COL_Kamera`.

**Szenen und Einstellungen:** `sz010_dorfstrasse_nacht` (Zehnerschritte lassen Platz für Einschübe); Einstellungen `sz010_e020`.

**Namen mit `.001`** sind Blender-Kopien und gelten als Fehler (doppelte Daten).

---

## 6. Wie der Papier-Look technisch entsteht

```
NG_Szenenlicht  (eine Gruppe je Szene: Umgebungsfarbe, Stärke, Dunstfarbe, Dunstbereich)
        │
        ▼
NG_Papier       Eigenfarbe × Umgebung   → leuchtet nur in die Kamera (schattenfrei, rauschfrei)
                + Eigenfarbe diffus      → reagiert auf echte Lampen
                + Dunst nach Kameraabstand
                + Eigenleuchten (Fenster)
```

- **Umfärben der ganzen Szene** = Werte in `NG_Szenenlicht` ändern (`licht.stimmung("nacht")`), auch als Animation (Dämmerung zu Nacht).
- **Schein und Lichtkegel** sind additive Flächen, **Bodenschatten** eine multiplizierende Fläche.
- **Keine Glanz-Shader.** Die Prüfung lehnt sie ab.
- **EEVEE und Cycles liefern dasselbe Bild** (gemessene mittlere Abweichung 0,5–0,7 von 255 Stufen).

**Stolperstein, den das Paket abfängt:** Aus einer Bibliothek geladene Teile bringen eine eigene Kopie von `NG_Szenenlicht` mit und blieben nachts taghell. `bibliothek.lade()` hängt solche Kopien automatisch auf das Original um; die Prüfung meldet, falls doch zwei existieren.

---

## 7. Produktionsablauf (Zielbild)

| Stufe | Eingang | Ausgang | Prüfbericht |
|---|---|---|---|
| 0 Umgebung | Rechner | lauffähiges Blender | `umgebung.md` ✅ |
| 1 Bibliothek | Stilprofil | Bibliotheksdateien, Figurenblatt | `selbsttest.md` ✅ |
| 2 Skript und Drehbuch | Geschichte | `skript.txt`, `drehbuch.json` | Drehbuch (geplant) |
| 3 Stimme | Skript | Sprachaufnahme, Wortzeiten | Ton-Vorprüfung (geplant) |
| 4 Layout | Drehbuch, Bibliothek | eine `.blend` je Szene, Storyboard-Blatt | Layout ✅ (`04_szene_pruefen.py`) |
| 5 Animation | Layout, Wortzeiten | bewegte Szenen | Animation ✅ |
| 6 Render | Szenen | PNG-Bildfolgen | Bild (geplant) |
| 7 Ton | Skript-Marken, Wortzeiten | Mischung | Ton ✅ teilweise (`audiometrik.py`) |
| 8 Schnitt | Bildfolgen, Ton | fertiges MP4 | Endabnahme ✅ (`stilvergleich.py`) |

✅ = Werkzeug vorhanden und ausgeführt. Die Automatik für die Stufen 2–8 (aus einer Geschichte wird ohne Handarbeit ein Video) existiert noch nicht; siehe `06_implementierungsplan.md`.

**Was Blender macht und was nicht:** Blender baut und rendert die Szenen. Abblenden, Untertitel, Titelkarte und Lautheit entstehen im Schnitt mit ffmpeg. So bleiben Szenen einzeln neu renderbar.

---

## 8. Rendern

Gemessen an der Stilprobe (Nachtszene mit Laterne, zwei Häusern, Nebel, Figur) auf dem Cloud-Rechner dieser Sitzung: **4 Prozessorkerne, keine Grafikkarte.**

| Engine | Entwurf 540 × 960 | Endqualität 1080 × 1920 | Hochrechnung für ein Video von 175 s |
|---|---|---|---|
| EEVEE | 1,7 s je Bild | 7,5–11,4 s je Bild | etwa 11–14 Stunden |
| Cycles | 2,5 s je Bild | 23–30 s je Bild | etwa 36–40 Stunden |
| Workbench | 0,2 s je Bild | – | nur für Layout-Vorschau (ohne Licht und Schein) |

- **Standard-Engine ist EEVEE.** Ohne Grafikkarte rechnet sie hier über eine Software-Grafikbibliothek, deshalb die langen Zeiten.
- **Mit Grafikkarte** ist EEVEE um ein Vielfaches schneller. Wie schnell auf deinem Gerät, ist nicht gemessen; `skripte/00_umgebung_pruefen.py` misst es in einer Minute.
- **Bildfolgen sind fortsetzbar:** `render.bildfolge()` überspringt vorhandene Bilder. Ein abgebrochener Lauf verliert nichts.
- **Entwurf zuerst:** Ein ganzes Video in Entwurfsqualität dauert hier etwa 2,5 Stunden und reicht für alle Prüfungen außer der Schärfe.

---

## 9. Mehrere Stile, ein Studio

Alles Stilabhängige steht im Stilprofil `studio/stile/<name>.json`: Farben, Figurenmaße, Lichtstimmungen, Kamera-, Schnitt- und Tonwerte.
Ein weiterer Stil (zum Beispiel aus den drei fehlenden Referenzvideos) ist ein weiteres Profil plus eigene Figuren – Bühne, Kamera, Bibliotheksverwaltung, Render und Prüfung bleiben dieselben.

---

## 10. Hinweise für die Wartung (Blender 5.x)

- Aktionen sind „geschichtet“: Kurven liegen in `action.layers[].strips[].channelbag(slot).fcurves`, nicht mehr in `action.fcurves`.
- Der Compositor hängt an `scene.compositing_node_group`. Das Paket benutzt ihn bewusst nicht.
- `material.use_nodes` ist überholt (Materialien haben immer Knoten).
- EEVEE heißt `BLENDER_EEVEE` (in 4.2–4.5 `BLENDER_EEVEE_NEXT`); `render.einstellen()` probiert beide.
- Durchsichtige Materialien brauchen `surface_render_method = "BLENDED"`.
