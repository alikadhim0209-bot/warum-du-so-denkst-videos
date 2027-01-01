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
Fehlt: ein einzelner frecher Möwenschrei und Möwen-Watscheln auf Stein (bisher Ausschnitte aus raum-meer_moewen und alltag-schritte_barfuss).
