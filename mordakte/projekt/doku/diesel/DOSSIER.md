# Rudolf Diesel, 29./30. September 1913 · Dossier

**Stand 2.1.2027:** Im Volltext gelesen: Wikipedia englisch „Rudolf Diesel“ (Abschnitt Disappearance and death) und „SS Dresden (1896)“, Wikipedia deutsch „Rudolf Diesel“ (Abschnitt Tod). Die dort genannten Einzelquellen (Times 1913, Pahl, Time, Tagesspiegel) sind hier gesperrt und nicht selbst gelesen.

## Was der Film sagt
| Aussage | Beleg im Volltext | Sicherheit |
|---|---|---|
| Abend des 29.9.1913, Dampfer Dresden ab Antwerpen, nach England | en: „boarded … SS Dresden in Antwerp“ (Ziel London). de: „um nach Harwich überzusetzen“ | fest |
| Abendessen an Bord, gegen 22 Uhr in die Kabine | en Diesel, en SS Dresden (dort nach The Times, 14.10.1913, S. 8) | fest |
| Weckzeit 6:15 Uhr bestellt | en Diesel: „leaving word to be called the next morning at 6:15 a.m.“, ebenso SS Dresden nach The Times | fest. **Wer** weckte, steht nirgends. Der Text sagt darum „will er geweckt werden“, der Steward ist nur im Bild |
| Kabine leer, Bett unberührt | en: „had not been slept in“, Nachthemd bereitgelegt, Uhr vom Bett aus sichtbar. de: „unbenutzt“ | fest |
| Hut und gefalteter Mantel unter der Reling am Achterdeck | en: „His hat and neatly folded overcoat were discovered beneath the afterdeck railing“ (nach Pahl) | belegt, nur englische Seite. Wer sie fand, steht nicht da |
| Seeleute finden einen Toten, etwa zehn Tage später | en: „Ten days after he was last seen“, niederländisches Lotsenboot Coertsen. de: 10. Oktober, Regierungslotsenboot | fest |
| Der Tote kam nie an Land | en: wegen schweren Wetters nicht an Bord behalten, dem Meer zurückgegeben. de: „nicht geborgen“ | fest. Vorher hieß es „nie untersucht“: das steht so auf keiner der Seiten und ist gestrichen |
| Sohn Eugen erkennt die Sachen | en und de: 13. Oktober (de: in Vlissingen). Pillendose, Börse, Taschenmesser, Brillenetui, Ausweis nur en | fest |
| Tasche für seine Frau, erst in der folgenden Woche öffnen, darin Geld | en: 20.000 Mark bar (nach Time 2015), leere Konten. de: nicht erwähnt | **unsicher**, darum „es heißt“ und im Bild „überliefert, nicht sicher belegt“, keine Summe |
| Nichts bewiesen | en: „his disappearance and death remain unsolved“. de: „Die genauen Todesumstände konnten nicht geklärt werden“ | fest |
| Selbsttötung? Verbrechen? Unfall? | en nennt Selbsttötung und Mord als Theorien, de nur Selbsttötung. Unfall steht auf keiner der beiden Seiten, nur in Suchauszügen (Smithsonian) | nur als offene Fragen gesprochen |

## Bewusst weggelassen
Kreuz im Kalender und leere Konten (würden mit der Tasche zusammen zu stark in eine Richtung zeigen), Namen der Mitreisenden (nicht doppelt bestätigt), Verdächtige (Ölkonzern, Kaiser), Theorie vom vorgetäuschten Tod.

## Was frei gestaltet ist
Kabinennummer 14, Aussehen von Gang, Kabine, Saal und Lotsenboot, alle Gesichter. Diesel nur von hinten. Kein Toter im Bild. Die Übergabe an den Sohn und das Öffnen der Tasche sind vereinfacht, Geldscheine und Tasche sind erfunden gestaltet. Alle Szenen tragen „REKONSTRUKTION“.

## Links
en.wikipedia.org/wiki/Rudolf_Diesel · en.wikipedia.org/wiki/SS_Dresden_(1896) · history.com/this-day-in-history/inventor-rudolf-diesel-vanishes · smithsonianmag.com/smart-news/when-inventor-diesel-engine-disappeared-180960635 · tagesspiegel.de/gesellschaft/der-antrieb-des-herrn-diesel-6644767.html · automotivehistory.org/rudolf-diesel-death-mystery · time.com/4049401/diesel-disappearance

## Fotos noch einsetzen

Im Film stehen an diesen Stellen graue Platzhalter. Ohne echte Fotos wird er nicht freigegeben. Lizenzen stammen aus den Commons-Daten zur jeweiligen Datei (Abfrage am 1.1.2027), die Dateiseite selbst ist noch nicht gelesen. Zeiten gelten für die geschätzte Fassung und verschieben sich mit der echten Stimme.

| Datei in `diesel/bilder/` | Commons | Lizenz | Stelle |
|---|---|---|---|
| `diesel1.jpg` | File:Rudolf Diesel2.jpg | Public domain, Urheber: unbekannt | 7.0–8.9 s |
| `diesel2.jpg` | File:Portret van Rudolf Diesel, uitvinder van de dieselmotor, SFA007001969.jpg | Public domain, Urheber: unbekannt | 33.9–35.7 s |
| `diesel3.jpg` | File:Portret van dr, SFA007001970.jpg | Public domain, Urheber: unbekannt | 39.8–41.1 s |
| `diesel1913.jpg` | File:Doctor R.Diesel (5774953779).jpg | CC BY-SA 2.0, Urheber: Harwich & Dovercourt from Dovercourt, United Kingdom | 37.7–38.6 s |
| `motor.jpg` | File:First Diesel motor.jpg | CC BY-SA 3.0, Urheber: Vitold Muratov | 8.9–10.8 s |
| `schiff1.jpg` | File:Great Eastern Railway Company's S.S. Dresden GER Dresden-01 700.jpg | Public domain, Urheber: unbekannt | Reserve, zurzeit nicht im Film |
| `schiff2.jpg` | File:A. J. Jansen - SS 'Dresden' ESX COM COLEM 1963 614 4-001.jpg | Public domain, Urheber: Harry J. Jansen | 10.8–14.0 s |

Alle 7 Bilder ansehen, unter 3 MB als `diesel/bilder/<name>.jpg` ablegen, Ausschnitt (`x`, `y`, `z0`, `z1`) in `diesel/plan.py` prüfen, dann in `mordakte/projekt/doku`:

    python3 diesel/plan.py && python3 diesel/ton.py && sh kurz_bau.sh diesel

Mit echter Stimme vorher `diesel/stimme.wav` und `diesel/worte.json` ablegen (Form siehe `skript.txt`). Ergebnis: `kurz/diesel/diesel.mp4`, dauert etwa 4 Minuten.

## Prüfer (1.1.2027, eine Runde)

Watchtime 6 von 6. Behoben: Hinweis lag über dem Gesicht, Gang in die Kabine war unklar, Hände zu hell, „Etwa zehn Tage später“ zu kurz lesbar. Gemerkt (klein): Mantel wirkt wie gestapelte Tücher, Hut rutscht bei „GEFALTET“ an den Rand, Hand am Türgriff ist vom Körper verdeckt.
