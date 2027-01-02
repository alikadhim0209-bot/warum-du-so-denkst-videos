# Kameraplan „ziegen“ (kurze Einstellungen, je eine weiche Bewegung, jedes Mal andere Größe)
1 Mira lachend in der Herde, Laster (Wasserzeichen an der Klappe), Schrift „500 ZIEGEN?!“, Ziegen springen vorbei · 2 Herde frisst, tief am Boden · 3 Blume ganz nah, schnapp, weg
4 Bodo rudert am Poolrand, lacht · 5 Bodo spricht, halbnah · 6 Mira ruhig, Ziege kaut daneben
7 Zeitraffer von oben: Streifen werden kahl, Schatten wandern · 8 Gras von oben nah · 9 Busch ganz nah wird leer · 10 Wäscheleine von der Seite: Ziege zieht die Herzchen-Unterhose mit dem Maul aus zwei Klammern, Leine schnalzt nach, Hose landet auf den Hörnern
11 letzter Halm, Boden, Kiste mit Wasserzeichen · 12 Grenze von oben: links kahl, rechts hoch · 13 Bodo auf der Liege, nah
14 Wetterhahn dreht, Licht kippt · 15 Mira von hinten, alle Ziegen heben den Kopf, Glut am Kamm
16 Feuer springt von Busch zu Busch · 17 Feuerwand rollt auf die Kamera zu · 18 Bodo von hinten vor der Wand · 19 Bodo von vorn, beide Hände um Schlauch und Düse · 20 drei Tropfen, Blick in die Düse
21 Kran über dem Haus, Flammen kommen · 22 Schild „10 m“ · 23 STÄRKSTER MOMENT: Schild „5 m“ (Wasserzeichen), Welle bricht an der Kante, Zeit hält an, Kamera fährt an der Kante entlang zu Mira und den Ziegen
24 dicht am Boden: Flamme frisst sich durch die Halme auf eine kauende Ziege zu und geht vor ihrer Nase aus (Mira schaut zu), letzte Zungen an der Kante erlöschen · (25 entfällt: Text gekürzt)
26 Museum von oben: grün, kahler Ring, schwarz · 27 Ziegen als Wachposten vor dem Museum
28 Bodo bis zum Hals im Pool, langsam heran, wenige Rußflecken, Rauch aus dem Schnurrbart · 29 Ziege mit der Unterhose am Rand, Kamera zur Ziege: letztes Bild

Ton: in arbeit/ziegen/ton `python3 ziegen_ton.py` aufrufen (statt `neue_folge.sh ziegen ton`), danach ablegen. Auch nach `neue_folge.sh ziegen enno ...`.

## Beim Mischen mit der echten Stimme (Boss, 1.1.2027)
- Feuerbett: statt `strom_knistern` die Datei `effekt-feuer_gross.mp3` aus Claude-AI `zentrale/sounds/` nehmen (ElevenLabs, nur mischen, nicht pushen).
- Ziegen-Meckern: `ziege_meckert.mp3`, kommt von der Zentrale in denselben Ordner.

## Kamera je Einstellung (Regel 31)
Die Kamera steht nie still und nutzt nur die 12 Bewegungen. Zeiten mit Platzhalter-Stimme. Quelle: `src/ziegen.kamera12.json`. Wo oben eine andere Bewegung steht, gilt diese Liste.

| Zeit | Einstellung | Bewegung |
|---|---|---|
| 0,0–2,5 | auftakt 1 | Dolly In |
| 2,5–4,1 | auftakt 2 | Backward Tracking |
| 4,1–5,4 | auftakt 3 | Dolly In |
| 5,4–8,8 | auftakt 4 | Side Tracking |
| 8,8–11,3 | auftakt 5 | Dolly In |
| 11,3–14,4 | auftakt 6 | Dolly In |
| 14,4–16,6 | wochen 1 | Backward Orbit |
| 16,6–18,2 | wochen 2 | Dolly In |
| 18,2–19,4 | wochen 3 | Backward Orbit |
| 19,4–22,5 | wochen 4 | Dolly In |
| 22,5–24,9 | wochen 5 | Crane Down |
| 24,9–27,1 | wochen 6 | Backward Orbit |
| 27,1–29,3 | wochen 7 | Crane Down |
| 29,3–30,8 | wind 1 | Backward Orbit |
| 30,8–33,5 | wind 2 | Dolly In |
| 33,5–36,0 | feuer 1 | Dolly In |
| 36,0–37,3 | feuer 2 | Backward Tracking |
| 37,3–38,6 | feuer 3 | Dolly In |
| 38,6–39,7 | feuer 4 | Dolly In |
| 39,7–41,7 | feuer 5 | Vertical Arc |
| 41,7–44,4 | feuer 6 | Dolly In |
| 44,4–45,3 | feuer 7 | Dolly In |
| 45,3–50,5 | feuer 8 | Backward Orbit |
| 50,5–53,6 | feuer 9 | Side Tracking |
| 53,6–56,4 | museum 1 | Backward Orbit |
| 56,4–57,5 | museum 2 | Dolly In |
| 57,5–62,5 | pool 1 | Dolly In |
| 62,5–66,9 | pool 2 | Dolly In |
