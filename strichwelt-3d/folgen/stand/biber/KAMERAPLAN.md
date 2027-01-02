# Kameraplan „biber“
7 JAHRE planen sie den Damm. Dann kommen die BIBER. Länge 71,8 s (Platzhalter-Stimme). Alles hängt an den Wörtern, mit der echten Stimme verschiebt sich das Bild von selbst.

| Zeit | Bild | Kamera |
|---|---|---|
| 0,0 | Fertiger Damm, zwei Luftblasen, Kurz mit offenem Mund, der Riesenordner rutscht ihm aus der Hand, setzt auf und kippt. Schrift WER WAR DAS? (2 s), kein Biber | halbnah, langsam heran |
| 2,8 | Stausee hoch und still, dahinter flacher Bach, der Trupp dreht sich bei „fertig“ um | weit, Kran nach oben |
| 5,0 | Drei Köpfe tauchen hinter der Krone auf, vorn eine Blase, dann zwei | tief am Wasser |
| 6,5 | Frosch sieht vorwurfsvoll in die Kamera, das Wasser läuft unter ihm weg | tief, heran |
| 9,1 | Drei Frösche hüpfen mit Koffern weg | fährt mit |
| 11,3 / 13,0 | Riesenplan rollt auf „Damm“ herunter, bei „Million“ springt „über 1.000.000 €“ auf den Plan | halbweit, dann näher |
| 14,6 / 16,5 / 19,4 | Jahr 1 Sommer, Jahr 2 Herbst (kleine Sitzung auf dem Tisch), Jahr 3 Winter (Formularkiste leer, Motte fliegt heraus) | jedes Mal näher, andere Seite |
| 21,9 / 23,7 | Kurz streichelt den Ordner, dann „Gründlich geht vor schnell“ mit Finger | halbnah, dann ganz nah |
| 25,5 / 27,3 | Ordner wächst auf vier, fünf, sechs, danach misst Kurz nach und stellt sich auf die Zehen | halbweit, dann tief |
| 29,9 | Stempel saust herab und bleibt 1 cm über dem Papier stehen | heran |
| 33,1 / 35,2 | Alle stöhnen, leere Unterschrift, dann Leiter und Seitenwirbel bis 900 | halbweit, dann hoch |
| 36,7 / 39,1 | Nacht, Kurz schläft auf dem Klappstuhl, beim Knacken geht ein Auge auf | weit, dann ganz nah |
| 39,8 | Angenagter Stamm, Augenpaare im Schilf | nah |
| 40,5 | Der Baum kippt erst langsam, dann schnell, Platsch. Dann 41,4 der Schwanz groß, klatscht bei 42,0 aufs Wasser, ab 42,2 zwei Zähne im Mondlicht | hoch, sinkt mit, dann zweimal nah am Wasser |
| 42,6 / 44,0 / 44,7 / 45,5 | Trupp marschiert, Helm, Spaten, Kapelle | jedes Mal andere Größe |
| 46,2 | Trompete, Tuba, Trommel verstummen nacheinander, Kurz vorn mit Planrolle | halbweit, heran |
| 47,9 | **Stärkster Moment (5 s):** Kurz schräg von hinten hält den Plan unten mit beiden Händen. Er senkt ihn, die weißen Linien stehen Stock für Stock auf dem echten Damm, er dreht den Kopf mit offenem Mund zur Kamera. Dann steigt der Biber auf die Krone und kaut | steht still, fährt dann heran |
| 52,6 / 55,0 | Echt: Brdy, drei Biber mit Ästen, dann Frosch mit Schild 30.000.000 Kronen | weit, dann nah |
| 57,1 | Blumen als Dank, der Biber frisst sie | halbnah |
| 59,4 / 61,3 | Rot, blass, dann der Ordner über dem Kopf | nah, dann tief |
| 65,0 / 66,7 | Biber schaut Kurz an, dann den Ordner | ganz nah, dann über Eck |
| 68,4 | Vier Bisse auf Tausend, Seiten, bestes, Holz: Der Ordner wird zum Nagebaum | halbweit, heran |
| 70,3 | Gleiches Bild wie am Anfang: Kurz mit offenem Mund, leerer Deckel flach am Boden, Damm frei, davor der kauende Biber | wie Bild 1 |

Die Blaupause wird aus der echten Dammgeometrie durch genau diese Kamera gezeichnet. Wer Kamera oder Damm in der Einstellung 47,9 ändert, muss nichts nachziehen.

## Wasserzeichen `@alis.clips_22` / `22`
Ordner nur in Bild 1 (Rücken und Deckel), Blaupause groß bei 11 bis 14 s, große Trommel (46 s). Später steht auf dem Ordner nur „DER DAMM“. Schilder spiegeln sich nicht im Wasser.

## Geräusche
Ton mischen: in `arbeit/biber/ton` `python3 biber_ton.py` (statt `neue_folge.sh biber ton`). Die Dateien liegen in `ton/zusatz/` und kommen nicht ins Repo. Aus Claude-AI `zentrale/sounds` (Quelle überall ElevenLabs), Namen und Ausschnitte stehen oben in `biber_ton.py`.
`reel-*`: metall_anstieg, bass_einschlag, bumm_witz, falsch, richtig.
Neu am 2.1. eingebaut (nur gemessen, beim fertigen Film einmal anhören): alltag-froesche_quaken, alltag-biber_laut, alltag-trompete_bricht_ab.

## Kamera je Einstellung (Regel 31)
Die Kamera steht nie still und nutzt nur die 12 Bewegungen. Zeiten mit Platzhalter-Stimme. Quelle: `src/biber.kamera12.json`. Wo oben eine andere Bewegung steht, gilt diese Liste.

| Zeit | Einstellung | Bewegung |
|---|---|---|
| 0,0–2,8 | wer 1 | Dolly In |
| 2,8–5,0 | wer 2 | Vertical Arc |
| 5,0–6,5 | wer 3 | Dolly In |
| 6,5–9,1 | trocken 1 | Vertical Arc |
| 9,1–11,3 | trocken 2 | Side Tracking |
| 11,3–12,8 | trocken 3 | Dolly In |
| 12,8–14,6 | trocken 4 | Dolly In |
| 14,6–16,5 | jahre 1 | Dolly In |
| 16,5–19,4 | jahre 2 | Dolly In |
| 19,4–21,9 | jahre 3 | Dolly In |
| 21,9–23,7 | stolz 1 | Dolly In |
| 23,7–25,5 | stolz 2 | Dolly In |
| 25,5–27,3 | stolz 3 | Backward Orbit |
| 27,3–29,9 | stolz 4 | Crane Down |
| 29,9–33,0 | amt 1 | Dolly In |
| 33,0–35,1 | amt 2 | Dolly In |
| 35,1–36,9 | amt 3 | Backward Orbit |
| 36,9–38,9 | nacht 1 | FPV |
| 38,9–39,8 | nacht 2 | Dolly In |
| 39,8–40,5 | nacht 3 | Side Tracking |
| 40,5–41,4 | nacht 4 | Side Tracking |
| 41,4–42,2 | nacht 5 | Dolly In |
| 42,2–42,7 | nacht 6 | Crane Down |
| 42,7–43,7 | morgen 1 | Dolly In |
| 43,7–44,4 | morgen 2 | Backward Orbit |
| 44,4–45,2 | morgen 3 | Dolly In |
| 45,2–46,1 | morgen 4 | Backward Orbit |
| 46,1–47,9 | morgen 5 | Dolly In |
| 47,9–52,6 | morgen 6 | Vertical Arc |
| 52,6–55,0 | echt 1 | Dolly In |
| 55,0–57,1 | echt 2 | Dolly In |
| 57,1–59,4 | echt 3 | FPV |
| 59,4–61,3 | duell 1 | Dolly In |
| 61,3–65,0 | duell 2 | Crane Down |
| 65,0–66,7 | duell 3 | Dolly In |
| 66,7–68,4 | duell 4 | Backward Orbit |
| 68,4–70,3 | duell 5 | Dolly In |
| 70,3–71,8 | duell 6 | Vertical Arc |
