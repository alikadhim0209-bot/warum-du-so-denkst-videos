# Folge 2 – Regie (gilt für alle Teile)

**Fest:** `script.txt`, `timeline.json` (nach `build/ep02-lautstaerke/` kopieren), Stimmen, Figuren in `cast.js`.
**Stand:** Alle 24 Kapitel liegen als vollständiger Entwurf in `shots3d/01_… bis 24_…` (`check` ohne Fehler, bis auf noch nicht gerechnete Fahrten). Teile B bis E dürfen ihre Kapitel übernehmen, verbessern oder ersetzen; der Entwurf ist der Rückfallstand.

## Figuren (`cast.js`)
du13 (Hauptfigur), dusocke (ein Schuh fehlt), mama, papa, irmi, irmimantel (See), irminass, pelin, quast, quastnacht (Schlafanzug), quastangel (See), wittkamp, sprengmeister, sommer (Frau Sommer), mimi (Mimi Schröder), post, hausmeister, feuer, m1 bis m24 (Menge).

## Schallringe (`shots3d/_ep2.js`)
- `fig(k, name, x, y, blick, { db, ring: { zeiten: [...] } })`: Ringe aus dem Mund, Farbe und Dicke nach Dezibel, bei 0 keine. `knall(...)` für laute Einzelereignisse.
- Leise weiß und dünn, laut dick und rot. Irmis Brüllen: gelb, mittlere Dicke. Nie über Gesichter liegen lassen.
- Nacht mit `nachtlicht(k, 0..1)`, nicht mit `tint`.

## Orte und Haltungen für Rückblicke
- Park: `seetag_a6`, Irmi auf der Bank `(-5.15, -6.12)`, Blick 112, `h .47`
- Radiowecker: `kinderzimmer_e2a6`, Wecker `(-.36, 2.09, .5)`
- Abendbrot, Lampe, Karten: `kueche_e2k1` bis `e2k9`, siehe `05_abendbrot.js` und `16_karten.js`
- Klasse: `klasse_e2k1` bis `e2k6` (Pult DU `(-.42, .66)`, Pelin `(.42, .66)`, Blick -90), zerstört: `klasse_e2x1`
- Nachbarn nachts: `08_schnarchen.js`

## See
Für 10 und 18 bis 24 gilt die Kulisse `e2d_see` von Teil D. Kapitel 1 und 2 zeigen den Park kurz mit `seetag`.

## Wortsuche
`'=Wort'` in `S([zeile, '=Wort'], …)` sucht das ganze Wort mit genauer Groß- und Kleinschreibung.
