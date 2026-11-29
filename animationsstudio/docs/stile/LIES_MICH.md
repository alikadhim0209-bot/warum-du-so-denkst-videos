# Stile – eine Style-Bible je Referenz

| Kennung | Referenz | Datei | in einem Satz (g = gemessen) |
|---|---|---|---|
| STYLE_001 | Ref 3 „Teke Teke“ | `STYLE_001_TekeTeke.md` | schnellster Schnitt, viele statische Einstellungen, kalte Schneenacht, lautester Ton (g) |
| STYLE_002 | Ref 1 „Pocong“ | `STYLE_002_Pocong.md` | dunkelster Stil, die meisten und größten Kamerasprünge, Schattenspiel-Legende (g/s) |
| STYLE_003 | Ref 2 „Hachishakusama“ | `STYLE_003_Hachishakusama.md` | hellster Stil, Kamera fast immer in Fahrt, wenige langsame Sprünge, viele Stille-Löcher (g) |

Die Nummerierung STYLE_001–003 folgt Auftrag 09; die Referenznummern 1–3 stammen aus der ersten Analyse (`docs/01_referenzanalyse.md`).

**Bisheriger Mangel (dokumentiert in Auftrag 09):** Bis 29.11.2026 gab es nur die gemeinsame Style-Bible `docs/02_style_bible.md`. Sie wurde im ursprünglichen Auftrag (Teil 2: „Gemeinsame Style-Bible – entwickle aus allen Referenzen eine gemeinsame visuelle Identität“) so verlangt. Die Referenzanalyse `01` enthält zwar Werte je Referenz, ist aber nach Themen gegliedert; einige Tabellen der gemeinsamen Bibel mischen Werte verschiedener Referenzen. Die drei Dateien hier trennen die Stile wieder. Sie enthalten nur, was in den vorhandenen Messdaten steht oder auf den Übersichtsbögen zu sehen ist – keine neuen Messungen der Referenzvideos.

**Noch nicht umgesetzt:** Die Endabnahme (`qa/stilvergleich.py`) vergleicht weiterhin mit dem gemeinsamen Bereich aus allen drei Referenzen. Ein Vergleich gegen einen einzelnen Stil (z. B. `--stil STYLE_001`) ist ein Vorschlag in `docs/09_QUALITAETSPRUEFUNG_UND_VERBESSERUNGEN_ZUSAMMENFASSUNG.md`.

## Auftrag 10: maschinenlesbare Stilprofile und Stilwahl je Projekt

- Je Stil eine eigene Datei `studio/stile/STYLE_001_TekeTeke.json`, `STYLE_002_Pocong.json`, `STYLE_003_Hachishakusama.json`, erzeugt aus den
  Messdaten genau einer Referenz (`werkzeuge/stilprofile_erzeugen.py`; legt nur fehlende Profile an, `--pruefen` vergleicht mit den Messdaten).
  Inhalt: alle Merkmale der Endabnahme als Einzelwert, Schnitt- und Kamerakennzahlen, Paletten, Untertitelfarben, Ton, Eigenbewegungen.
- **Untertitel-Akzentfarbe jetzt gemessen** (bisher hier als offen vermerkt): Pocong `#ffd05a` (Gold), Hachishakusama `#ff6449` (Rotorange),
  Teke Teke `#ff797b` (Lachsrot), Schrift jeweils weiß (`docs/messdaten/untertitel_farben.json`, Werkzeug `qa/untertitel_akzentfarbe.py`).
- Stilwahl je Projekt: Feld `"stil"` im Drehbuch (`studio/stilprofil.fuer_projekt`); ohne Feld gibt es einen Fehler statt eines stillen Standardstils.
- Endabnahme gegen einen Einzelstil: `python qa/stilvergleich.py qa/berichte/NAME --stil STYLE_001` (Bericht mit Endung `_STYLE_001`).
- Unabhängigkeit geprüft: `python qa/stile_selbsttest.py` (18 Tests; Änderung an einem Profil wirkt nur auf dieses, Prüfsummen bleiben gleich).
- Das gemeinsame Profil `studio/stile/folklore_horror.json` und diese Style-Bibles bleiben unverändert.
