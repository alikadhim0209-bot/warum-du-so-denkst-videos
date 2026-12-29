# e17_kueche (Teil F, für 02, 03, 12)
Meter: x rechts, y nach hinten, z hoch. Ansicht `g` = Morgen 7:40, neutral. Wetter färbt die Engine: `H.fenster(k, art)` vor den Figuren, `H.laune(k, art, { innen: 1 })` danach.

| Teil | Maße |
|---|---|
| Tisch | Mitte (−0,6, 0,2), Radius 0,56, Platte z 0,745 |
| Stühle, Sitz z 0,5 | links (−1,36, 0,22) schaut nach +x · rechts (0,16, 0,18) nach −x · hinten (−0,7, 0,94) nach −y |
| Körbchen (Requisite `koerbchen17`) | welt [2.95, 1.75]; `decke: 'karo'` (bis 02), `0` ab 03, `'blau'` in 12. Napf im Set (3,3, 2,22) |
| Gartentür | Mitte (1,9, 2,5), Blatt steht innen offen |
| Fenster | Mitte (0,1, 2,5), z 1,14 bis 2,24 |
| Uhr ohne Zeiger | Mitte (1,27, 2,4, 2,42), Radius 0,112 |
| Draußen | Rasen z −0,12, Zaun y 8,4, Apfelbaum (−3, 13,5). Frau Sommer hinter dem Zaun: [0.35, 9.0, −0.12] |

**Fahrten:** `g_tisch g_du g_blank g_karte g_koerb g_mama g_zaun g_zwei g_dunah g_mamanah g_weit`. Neue Fahrt: Zeile in `sets/fahrten/e17_kueche.py` unten anhängen.
