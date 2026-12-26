# Bildausschnitte festlegen (16:9 -> Hochformat)
Bögen: `bg<F>_00.jpg`, `bg<F>_01.jpg`, … (F = Folge). Je Zeile zwei Einstellungen, je Einstellung zwei Bilder (Anfang, Ende), unten links die Nummer `#n` und die Dauer. Oben ein Lineal: `.1` bis `.9` der Bildbreite, die weiße senkrechte Linie ist 0.5. Untertitel des Films: `f<F>.srt`, Zeiten der Einstellungen: `E<F>.json` (Liste [von, bis], Index = Nummer).

Für JEDE Einstellung eine Zeile in `A<F>.txt` schreiben, Nummern lückenlos ab 0:
- `n s x`     schmal: sichtbar ist x-0.19 bis x+0.19. Standard, eine Figur, füllt das ganze Hochformat.
- `n f x1 x2` schmal, Fahrt von x1 nach x2 (Figur läuft durchs Bild). Zur Position im ersten und letzten Bild passend.
- `n w x`     weit: sichtbar x-0.28 bis x+0.28. Zwei Figuren nah beieinander, Figur mit wichtiger Requisite.
- `n g x`     ganz weit: sichtbar x-0.375 bis x+0.375. Totalen, Gruppen, breite Witze.
- `n z x1 x2` zwei Hälften übereinander (oben x1, unten x2, je etwa 0.6 breit zu halber Höhe: sichtbar x-0.33 bis x+0.33). Sparsam, nur wenn zwei weit entfernte Figuren gleichzeitig wichtig sind.

Regeln:
1. Kein Gesicht und kein Kopf (mit Haar oder Hut) angeschnitten, wenn die Figur wichtig ist. Bei Großaufnahmen Kopfmitte = x; passt der Kopf nicht in 0.38, nimm `w`.
2. Schrift, die zum Witz gehört (Schild, Heft, Anzeige), muss ganz drin sein.
3. So schmal wie möglich, aber der Witz muss verständlich bleiben. Figuren am Rand nicht halb zeigen: entweder ganz drin oder ganz draußen.
4. Anfang UND Ende prüfen: Bewegt sich die Figur aus dem Ausschnitt, `f` oder weiter.
5. Im Zweifel hilft der Untertitel zur Zeit der Einstellung: Wer spricht oder worum geht es?
x auf 0.01 genau, sinnvoller Bereich: s/f 0.19 bis 0.81, w 0.28 bis 0.72, g 0.375 bis 0.625.

Danach prüfen: `python3 pruef.py <F>` baut aus deinen Angaben Bögen `pr<F>_NN.jpg` mit den fertigen Ausschnitten (je Einstellung Anfang und Ende). ALLE ansehen, Fehler in `A<F>.txt` verbessern, die verbesserten Einstellungen noch einmal ansehen (`python3 pruef.py <F> 12 45 101` nur für einzelne Nummern -> `pr<F>_nach.jpg`).
Nur Dateien deiner Folge schreiben, keine Unteragenten, nichts pushen. Bericht am Ende: Zahl der Einstellungen, wie viele nachgebessert, verbliebene Zweifelsfälle mit Nummer, dazu auffällige Fehler im Film selbst. Höchstens 10 Zeilen.
