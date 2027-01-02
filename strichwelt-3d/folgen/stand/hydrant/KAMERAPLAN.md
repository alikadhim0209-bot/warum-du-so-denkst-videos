# Kameraplan „hydrant“
Er parkt vor dem HYDRANTEN. Die Feuerwehr fährt nicht drumherum. Länge 71 s (Platzhalter-Stimme). Alles hängt an den Wörtern, mit der echten Stimme verschiebt sich das Bild von selbst.

| Zeit | Bild | Kamera |
|---|---|---|
| 0,0 | Aus dem Auto: Jule schlägt zu, die Scheibe fliegt auf uns zu, Marko schreit | steht fast, kleiner Stoß beim Schlag |
| 1,8 | Marko rauft sich die Haare, Löschwagen dahinter | langsam heran |
| 3,0 | Jule mit Hammer, ganz ruhig | seitlich |
| 4,3 | Marko: „bedanken?“ | nah |
| 5,4 | Am Morgen davor: Marko und sein Wagen | nah, dann Wagen außen, dann weißes Leder innen |
| 9,0 | Der Wagen rollt neben den Hydranten | vom Gehweg, tief |
| 11,0 | Marko steigt aus, sieht den Hydranten, zuckt grinsend mit den Schultern | nah vom Gehweg, Hydrant vorn |
| 13,4 | Jule klopft, Jule redet, Marko grinst und kurbelt hoch | halbnah, nah, nah |
| 19,9 | Küche: Pommes, Handy, Gerede, hinten wird es hell | vier Größen |
| 26,9 | Flammen bis zur Decke | zurück |
| 28,4 | Balkon, Blick hinunter, Löschwagen von vorn | Höhe 5 m, 7 m, 0,7 m |
| 33,7 | Jule rennt herbei, sieht den Hydranten hinter dem Wagen | nah, weit, Blick hoch zum Feuer |
| 38,7 | Drüber (knickt), drunter (passt nicht): gelbe Linie mit Kreuz | von vorn, hoch und tief |
| 43,0 | **Klirr 1**: Treffer genau auf dem Wort, die Zeit steht, Kamera fährt herum | 1,2 m Fahrt |
| 44,7 | **Klirr 2**: vom Gehweg über den Hydranten | fest mit Stoß |
| 46,8 | Der Schlauch kommt durch beide Fenster, Jule zieht ihn | zwei Seiten |
| 49,3 | Wasser marsch: Welle läuft durch, der Schlauch wird rund und straff | am Hydranten |
| 50,7 | Kupplung sprüht, Jule schaut durchs Fenster und bekommt einen Spritzer ab, Leder nass, der Duftbaum treibt | durch Front- und Fahrerfenster |
| 53,9 | Dicker Strahl auf den Balkon, Feuer aus | hinter Jule |
| 55,8 | Jule: nicht erfunden | nah |
| 57,5 | Amerika (3 s): gelber Hydrant, Schlauch durchs Auto, Besitzer lässt den Kaffee fallen | vom Gehweg |
| 60,6 | Marko klatschnass, „Danke“ | weit, dann ganz nah |
| 64,7 | Jules Hand mit dem Zettel geht durch die fehlende Scheibe, dann klebt sie ihn an den Rahmen | halbnah |
| 69,7 | Markos Gesicht, Schluss | nah |

Wasserzeichen: `22` am Helm (ab Bild 1), `@alis.clips_22` auf dem Löschwagen und auf dem Schlauch (47 bis 50 s und 65 s).

Ton: `ton/hydrant_ton.py`. Geräusche aus Claude-AI `zentrale/sounds` (alle ElevenLabs, nur im Mix, nicht im Repo):
alltag-vase_bricht, alltag-gluehbirnen_klirren, alltag-klopf_innen, alltag-fensterkurbel, alltag-klingelton, alltag-sportwagen_kommt, alltag-feuer_glimmt, alltag-schlauchboot_quetscht, alltag-klebeband, alltag-tropfen_blecheimer, alltag-tuer_auf, effekt-feuer_gross, effekt-feuerstoss, eigene-feuersturm, effekt-sirene_kurz, effekt-seil_ziehen, effekt-wasserstrahl, effekt-fluessig_gurgelt, effekt-fluessig_schwappt, effekt-hiss, effekt-luftbremse, mensch-erschrecken_mann, mensch-erschrecken_mann_2, mensch-mann_lacht_tief, mensch-mann_schluchzer, raum-brunnen_plaetschert, musik-spannung_2, musik-froehlich_ukulele, musik-kampf_trommeln, musik-schleich, reel-bass_einschlag, reel-metall_anstieg, reel-bumm_witz, reel-falsch. Die übrigen kommen aus `ton/sounds`.

Neu am 2.1. eingebaut (nur gemessen, beim fertigen Film einmal anhören): alltag-autoscheibe_bricht, alltag-loeschwagen_bremst, alltag-feuerwehrschlauch_prall, alltag-fett_brutzelt.

## Kamera je Einstellung (Regel 31)
Die Kamera steht nie still und nutzt nur die 12 Bewegungen. Zeiten mit Platzhalter-Stimme. Quelle: `src/hydrant.kamera12.json`. Wo oben eine andere Bewegung steht, gilt diese Liste.

| Zeit | Einstellung | Bewegung |
|---|---|---|
| 0,0–1,8 | haken 1 | Backward Orbit |
| 1,8–3,0 | haken 2 | Dolly In |
| 3,0–4,3 | haken 3 | Side Tracking |
| 4,3–5,4 | haken 4 | Dolly In |
| 5,4–7,0 | tag 1 | Crane Down |
| 7,0–7,9 | tag 2 | Backward Orbit |
| 7,9–8,9 | tag 3 | Vertical Arc |
| 8,9–11,0 | tag 4 | Dolly In |
| 11,0–13,3 | tag 5 | Dolly In |
| 13,3–14,9 | tag 6 | Side Tracking |
| 14,9–16,8 | tag 7 | Dolly In |
| 16,8–19,8 | tag 8 | Crane Down |
| 19,8–21,8 | kueche 1 | Dolly In |
| 21,8–23,1 | kueche 2 | Backward Orbit |
| 23,1–24,6 | kueche 3 | Dolly In |
| 24,6–26,9 | kueche 4 | Backward Orbit |
| 26,9–28,4 | kueche 5 | Vertical Arc |
| 28,4–30,6 | brand 1 | Dolly In |
| 30,6–32,7 | brand 2 | Side Tracking |
| 32,7–33,7 | brand 3 | Backward Tracking |
| 33,7–35,8 | drei 1 | Dolly In |
| 35,8–37,1 | drei 2 | Side Tracking |
| 37,1–38,7 | drei 3 | Crane Down |
| 38,7–41,0 | drei 4 | Backward Orbit |
| 41,0–43,0 | drei 5 | Vertical Arc |
| 43,0–44,6 | drei 6 | Backward Orbit |
| 44,6–46,8 | drei 7 | Side Tracking |
| 46,8–48,2 | drei 8 | Vertical Arc |
| 48,2–49,3 | drei 9 | Backward Orbit |
| 49,3–50,6 | drei 10 | Dolly In |
| 50,6–53,0 | drei 11 | Crane Down |
| 53,0–53,8 | drei 12 | Dolly In |
| 53,8–55,8 | drei 13 | FPV |
| 55,8–57,5 | drei 14 | Dolly In |
| 57,5–58,8 | amerika 1 | Backward Orbit |
| 58,8–60,5 | amerika 2 | Dolly In |
| 60,5–63,2 | danke 1 | FPV |
| 63,2–64,7 | danke 2 | Dolly In |
| 64,7–67,2 | danke 3 | Side Tracking |
| 67,2–69,7 | danke 4 | Dolly In |
| 69,7–71,0 | danke 5 | Side Tracking |
