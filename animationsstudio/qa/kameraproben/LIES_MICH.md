# Kameraproben (Auftrag 12)

Kurze Clips (2,5 bis 3,5 s, halbe Auflösung, ohne Ton) mit GENAU BEKANNTER Kamerabewegung – Prüfmaterial für die Kameramessung in
`qa/videometrik.py`, keine Filmszenen.

- erzeugt von `skripte/18_kameraproben.py` (echte Schauplätze, die Kamerafunktionen aus `studio/kamera.py`);
  `soll.json` enthält je Clip die gebaute Bewegung (Zoom, Verschiebung je Tiefenebene, erwartete Art)
- geprüft von `qa/kameramessung_selbsttest.py` → `qa/berichte/kameramessung_auftrag12.md`
- die Einzelbilder (`_bilder/`) liegen nicht im Repository und lassen sich neu erzeugen:

```bash
blender -b --factory-startup -P skripte/18_kameraproben.py -- --ziel qa/kameraproben
python qa/kameramessung_selbsttest.py
```
