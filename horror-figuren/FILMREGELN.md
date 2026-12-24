# Feste Regeln für alle Filme

Aus dem Feedback zu „Einmal Hawaii“. Vor jedem neuen Film lesen, vor der Abgabe jeden Punkt prüfen.

## Hände und Gegenstände
- **Taschenlampe gerade halten.** Lampe, Handgelenk und Unterarm bilden eine Linie, die Lampe zeigt dorthin, wo die Figur hinschaut, der Lichtkegel kommt sichtbar vorne heraus. Griff wie im echten Leben: locker neben der Hüfte oder auf Brusthöhe nach vorn, alternativ Obergriff neben der Schulter. Das Handgelenk darf nie abknicken. In „Einmal Hawaii“ (`lichtHand` in `web/film-hawaii.js`) hing sie schief: nicht übernehmen. Von vorn, von der Seite und in jeder Einstellung ansehen.
- Dasselbe gilt für alles, was gehalten wird (Funkgerät, Schlüssel, Becher, Zapfhahn): gerade, mit geschlossenen Fingern, wie ein Mensch es hielte.
- Handy richtig in der Hand, kein Finger geht hindurch (`film/griffpruefe.js`: 0 Bilder). Es geht nie durch Kopf oder Haare.
- Freie Hände weg vom Handy, sonst wirken sie wie zusätzliche Finger. Handwechsel nur außerhalb des Bildes.
- Wer ein Gerät bedient (Drucker, Kasse, Schloss), geht wirklich hin und fasst es sichtbar an. Kein Herumwedeln in der Luft.
- Schlüssel: Finger greifen den Schlüsselkopf, Hand und Schlüssel drehen gemeinsam, erst gerade herausziehen, dann heben. Danach hängt er am Ring nach unten.
- Hände versinken nicht in Schultern, Kleidung, Kartons oder Tischen.

## Figuren
- Jede Figur ist einzigartig: Gesicht, Alter, Haare, Körperbau, Kleidung. Gut und Böse sind sofort zu unterscheiden.
- Mimik passt zu jedem Satz und wechselt innerhalb des Satzes. Augen beim Sprechen offen. Tränen klar als Tränen erkennbar (nicht wie Schminke), sie verschwinden nicht plötzlich.
- Gang mit Gewicht, Armschwung und festem Fuß, kein Rutschen. Keine Figur geht durch Wände, Möbel oder andere Figuren; Abstand lassen.
- Kinder immer vollständig bekleidet.

## Bild
- Kein Loch in der Haarkappe, kein Flackern deckungsgleicher Flächen, kein heller Fleck auf der Stirn, kein Schatten im Gesicht, der wie ein Bart aussieht.
- Nichts Störendes vor den Augen. Niemand taucht plötzlich auf, ohne dass es gewollt ist.
- Untertitel verdecken weder Gesicht noch Aufschriften.

## Geschichte und Ton
- Rund 2 Minuten, 9:16, 1080 × 1920, deutsch. Erster Satz fesselt, dann Spannung im Dialog, Wendung ganz am Ende.
- Erfundene Geschichte, nie als echter Fall ausgeben. Keine geschützten Figuren.
- Ton rund −14 bis −16 LUFS, Spitze unter −1 dBTP, Sprache immer gut verständlich.

## Abnahme
1. Testbild jeder Einstellung ansehen, bevor der ganze Film gerendert wird.
2. `film/pruefe.js` und `film/griffpruefe.js`.
3. Fertigen Film als Bildübersicht durchsehen (Hände, Gesichter, Gang, Durchdringungen, Licht, Untertitel), Störendes beheben, geänderte Stellen neu rendern und noch einmal ansehen.
