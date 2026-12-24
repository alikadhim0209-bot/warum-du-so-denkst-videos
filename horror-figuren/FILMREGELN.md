# Feste Regeln für alle Filme

Aus dem Feedback zu „Einmal Hawaii“. Vor jedem neuen Film lesen, vor der Abgabe jeden Punkt prüfen.

## Hände und Gegenstände
- **Taschenlampe gerade halten.** Lampe, Handgelenk und Unterarm bilden eine Linie, die Lampe zeigt dorthin, wo die Figur hinschaut, der Lichtkegel kommt sichtbar vorne heraus. Griff wie im echten Leben: locker neben der Hüfte oder auf Brusthöhe nach vorn, alternativ Obergriff neben der Schulter. Das Handgelenk darf nie abknicken. In „Einmal Hawaii“ (`lichtHand` in `web/film-hawaii.js`) hing sie schief: nicht übernehmen. Von vorn, von der Seite und in jeder Einstellung ansehen.
- Dasselbe gilt für alles, was gehalten wird (Funkgerät, Schlüssel, Becher, Zapfhahn): gerade, mit geschlossenen Fingern, wie ein Mensch es hielte.
- Handy richtig in der Hand, kein Finger geht hindurch (`film/griffpruefe.js`: 0 Bilder). Es geht nie durch Kopf oder Haare.
- Freie Hände weg vom Handy, sonst wirken sie wie zusätzliche Finger. Handwechsel nur außerhalb des Bildes.
- Hände versinken nicht in Schultern, Kleidung, Kartons oder Tischen.

- **Handlungen wirklich zeigen.** Sagt jemand „Der Drucker klemmt“, geht die Figur zum Drucker und fasst ihn an; niemand fuchtelt in der Luft. Hände berühren genau den Gegenstand, um den es geht.
- **Schlüssel, Tür, Zettel:** Greifen, Drehen, Abziehen und Hochhalten sind einzelne, nachvollziehbare Schritte mit Kontakt zwischen Fingern und Gegenstand. Nichts springt in die Hand oder schwebt. Ist das nicht sauber hinzubekommen, Einstellung anders schneiden (Nahaufnahme, Ergebnis zeigen).
- Telefonhörer: Hörmuschel am Ohr, Sprechmuschel zeigt auf den Mund.

- **Gegenstände sind fest (Nutzer, 24.12.).** Eine Hand geht nie durch einen Gegenstand, sie greift richtig hinein oder herum: Daumen auf der einen, Finger auf der anderen Seite, sichtbarer Kontakt, nichts schwebt. Das gilt für alles: Lenkrad, Stift, Geldschein, Papier, Türklinke, Gurt, Tasse, Werkzeug, Lampe, Hörer, Handy. Ebenso gehen Hände, Arme und Beine nicht durch die andere Hand, den Körper, Kleidung, Tisch, Stuhl oder Wand; Füße stehen auf dem Boden, Sitzende sitzen auf der Fläche.
- **Physik prüfen, bevor gerendert und bevor abgegeben wird:** jede Stelle, an der etwas berührt, gehalten, bewegt oder losgelassen wird, einzeln vergrößert ansehen (Anfang, Mitte, Ende der Berührung). Was fällt, liegt oder aufgeht, bewegt sich glaubhaft.

## Figuren
- Jede Figur ist einzigartig: Gesicht, Alter, Haare, Körperbau, Kleidung. Gut und Böse sind sofort zu unterscheiden.
- Mimik passt zu jedem Satz und wechselt innerhalb des Satzes. Augen beim Sprechen offen. Tränen klar als Tränen erkennbar (nicht wie Schminke), sie verschwinden nicht plötzlich.
- Gang mit Gewicht, Armschwung und festem Fuß, kein Rutschen. Keine Figur geht durch Wände, Möbel oder andere Figuren; Abstand lassen.
- Kinder immer vollständig bekleidet.

## Bild
- Kein Loch in der Haarkappe, kein Flackern deckungsgleicher Flächen, kein heller Fleck auf der Stirn, kein Schatten im Gesicht, der wie ein Bart aussieht.
- Nichts Störendes vor den Augen. Niemand taucht plötzlich auf, ohne dass es gewollt ist.
- Untertitel verdecken weder Gesicht noch Aufschriften.

- Kleidung ohne zackige Kanten oder Lücken an Taille, Kragen und Ärmeln.
- Kleidung nie in der Farbe der Haut: In der Nahaufnahme wirkt die Figur sonst unbekleidet.
- Bartstoppeln, Ohrringe und Haare dürfen sich beim Kopfdrehen nicht dehnen oder ineinanderstecken.
- Gehaltene Dinge (Kassette, Foto, Zettel) liegen sichtbar zwischen Daumen und Fingern und schweben nicht über der Faust. Hände verschwinden nicht in Hemd oder Jacke.
- Augen nicht ungewollt halb geschlossen. Requisiten klar erkennbar (Ladenregale dürfen nicht wie Bücherregale aussehen).

## Geschichte und Ton
- Rund 2 Minuten, 9:16, 1080 × 1920, deutsch. Erster Satz fesselt, dann Spannung im Dialog, Wendung ganz am Ende.
- Erfundene Geschichte, nie als echter Fall ausgeben. Keine geschützten Figuren.
- Ton rund −14 bis −16 LUFS, Spitze unter −1 dBTP, Sprache immer gut verständlich.

## Abnahme
1. Testbild jeder Einstellung ansehen, bevor der ganze Film gerendert wird.
2. `film/pruefe.js` und `film/griffpruefe.js`.
3. Fertigen Film als Bildübersicht durchsehen (Hände, Gesichter, Gang, Durchdringungen, Licht, Untertitel), Störendes beheben, geänderte Stellen neu rendern und noch einmal ansehen.
