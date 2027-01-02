# Kameraplan „moewe“ (je Einstellung eine weiche Fahrt, jedes Mal andere Größe)
1 ZACK: Gerdas ganzer Kopf mit der Tüte im Schnabel, Ralf erschrickt daneben, sie zieht sie ihm aus der Hand, Schrift „MÖWE GEGEN OPA“ · 2 Flug vor der Frittenbude (Wasserzeichen) · 3 Flug über den Strand, Tüte im Schnabel · 4 Blickduell-Vorschau: Heinz und Gerda auf der Bank · 5 Heinz nah, Strandball prallt ab
6 Gerda im Nest, nah · 7 Nest von oben: je ein Brötchen auf „erbeutet“, „drei“, „Fischbrötchen“, Eis auf „Eis“, alles hüpft kurz · 8 Glatzkopf unten, Gerda oben
9 Ralf wütend, nah (Wasserzeichen an der Fahne) · 10 Schirm kommt, Schirm geht · 11 Ritter stapft heran, alles scheppert · 12 Visier nah: Schnabel holt die Pommes heraus
13 Heinz setzt sich mit der Riesentüte · 14 Totale, alle ducken sich hinter Tische · 15 Heinz und Tüte nah · 16 Ralf schreit hinter dem Tisch
17 Gerda landet, über Heinz' Schulter · 18 WESTERN: tief durch die Möwenfüße auf Heinz, Strandball rollt durch · 19 langsam auf Heinz
20 Möwengesicht · 21 sie putzt sich · 22 Seitenblick und wieder hin · 23 Heinz ganz nah, Feder landet im Schnurrbart
24 Stranduhr 10/20 Sekunden mit Ralf · 25 Duell von der Seite · 26 drei Gäste halten die Luft an, werden rot · 27 STÄRKSTER MOMENT (rund 5 s): Gerda dreht sich um und watschelt rechts an Heinz vorbei, sein Gesicht bleibt frei, Werbebahn von Anfang an ganz im Bild, Jubel, Ralf auf den Knien
28 England (Schnitt auf „In“), raue Kreidefelsen: Forscherin, Tüte, Möwe · 29 Forscherin nah · 30 Stoppuhr 21, Möwe holt sich die Tüte
31 Heinz isst · 32 Ralf probiert es · 33 Ralf starrt, ganz nah · 34 Gerda weicht zurück · 35 Jubel, Gerda geht beleidigt · 36 Ralf tänzelt, Schatten fällt auf ihn, Gerdas Mann wächst direkt hinter ihm hoch · 37 der Mann ganz nah von unten · 38 ZACK wie Bild 1, sofort Ende

Die Möwe steht in `moewe_tier.js` und ist auch für andere Filme gedacht (Posen: `landung`, `flatter`, `putzt`, `beleidigt`, `ruck`). Gerdas Mann ist dieselbe Möwe, größer. Die dicke schwarze Kontur (`kontur`) folgt derselben Strichregel wie die Figuren.
Untertitel: nach jeder neuen Stimme in src `python3 moewe_untertitel.py` (nur zwei feste Höhen).
Titelbild mit Schrift „KLAUT ALLES!“: `bash werkzeug/titelbild.sh moewe ZIEL.jpg` (in `folgen/`).

## Ton
In arbeit/moewe/ton `python3 moewe_ton.py` aufrufen (statt `neue_folge.sh moewe ton`), danach ablegen. Auch nach `neue_folge.sh moewe enno ...`.
Vorher diese Dateien aus Claude-AI `zentrale/sounds/` nach ton/zusatz/ holen (ElevenLabs, nur mischen, nicht pushen):
raum-meer_moewen · alltag-papagei_fluegel · alltag-schirm_umgeklappt · alltag-schuh_metallstufe · alltag-hand_nasses_blech · alltag-schritte_barfuss · alltag-waesche_flattert · alltag-uhr_tickt · effekt-flap · effekt-fallschirm_auf · effekt-metal · effekt-kette · effekt-blech_durchstossen · effekt-eisenriegel_1 · effekt-munch · effekt-plopp · effekt-wind · monster-zaehne_schnappen · mensch-applaus_menge · mensch-jubel_mann · mensch-klasse_erschrickt · mensch-menge_stoehnt · mensch-erschrecken_mann (auch _2, _3) · mensch-mann_mhm · mensch-aufatmen_mann · mensch-mann_lacht_tief · musik-froehlich_ukulele · musik-verspielt_1 · musik-spannung_2 · musik-schleich · musik-trommelwirbel_stopp · reel-bumm_witz · reel-bass_einschlag · reel-falsch

Neu am 2.1. eingebaut (nur gemessen, beim fertigen Film einmal anhören): alltag-moewe_schrei, alltag-moewe_fuesse.

## Kamera je Einstellung (Regel 31)
Die Kamera steht nie still und nutzt nur die 12 Bewegungen. Zeiten mit Platzhalter-Stimme. Quelle: `src/moewe.kamera12.json`. Wo oben eine andere Bewegung steht, gilt diese Liste.

| Zeit | Einstellung | Bewegung |
|---|---|---|
| 0,0–1,2 | dieb 1 | Dolly In |
| 1,2–3,0 | dieb 2 | Side Tracking |
| 3,0–4,5 | dieb 3 | Side Tracking |
| 4,5–6,6 | dieb 4 | Dolly In |
| 6,6–9,0 | dieb 5 | Dolly In |
| 9,0–10,2 | nest 1 | Side Tracking |
| 10,2–13,9 | nest 2 | Backward Orbit |
| 13,9–14,8 | nest 3 | Crane Down |
| 14,8–15,9 | versuche 1 | Dolly In |
| 15,9–19,2 | versuche 2 | Dolly In |
| 19,2–20,6 | versuche 3 | Dolly In |
| 20,6–23,1 | versuche 4 | Backward Orbit |
| 23,1–25,6 | setzt 1 | Dolly In |
| 25,6–27,9 | setzt 2 | Vertical Arc |
| 27,9–28,8 | setzt 3 | Dolly In |
| 28,8–31,0 | setzt 4 | Side Tracking |
| 31,0–32,0 | western 1 | FPV |
| 32,0–34,3 | western 2 | Dolly In |
| 34,3–36,9 | western 3 | Dolly In |
| 36,9–38,1 | nah 1 | Crane Down |
| 38,1–41,0 | nah 2 | Dolly In |
| 41,0–42,4 | nah 3 | Backward Orbit |
| 42,4–44,0 | nah 4 | Dolly In |
| 44,0–46,0 | geht 1 | Vertical Arc |
| 46,0–46,5 | geht 2 | Dolly In |
| 46,5–49,1 | geht 3 | Dolly In |
| 49,1–53,1 | geht 4 | Backward Orbit |
| 53,1–55,9 | england 1 | Crane Down |
| 55,9–57,6 | england 2 | Dolly In |
| 57,6–59,6 | england 3 | Dolly In |
| 59,6–60,2 | starrt 1 | Dolly In |
| 60,2–61,9 | starrt 2 | Vertical Arc |
| 61,9–63,3 | starrt 3 | Dolly In |
| 63,3–64,3 | starrt 4 | FPV |
| 64,3–65,5 | starrt 5 | Crane Down |
| 65,5–67,8 | starrt 6 | Crane Down |
| 67,8–68,8 | starrt 7 | Dolly In |
| 68,8–70,2 | starrt 8 | Side Tracking |
