# Einen Fakten-Short bauen (ein Chat = ein Film)

1. `git pull`, `bash setup.sh`, dann `fakten/FORMAT.md`, `fakten/kern.py` (ganz lesen, das ist der Baukasten) und `fakten/beispiel/film.py` lesen. Beispiel ansehen: `fakten/beispiel/bogen1.jpg`.
2. Dein Drehbuch: `fakten/<slug>/skript.json`. Stimme: `python3 fakten/kern.py ton <slug>` macht `timing.json` und `voice.wav` (braucht `voices.json` + `erzaehler.mp3`; fehlen sie noch, erst die Modelle bauen und später `git pull`).
3. `fakten/<slug>/film.py`: `from kern import *`, eine Funktion je Einstellung (`def s1(t):`), Bewegungen hängen an Wörtern (`t.wort('loch')`). Modelle als eigene Funktionen oben in der Datei, von mehreren Einstellungen benutzt.
4. Probe: `python3 fakten/kern.py bogen <slug>` (Bogen mit Anfang, Mitte, Ende jeder Einstellung; mit `s3 s4` nur diese). Bogen wirklich ansehen und verbessern, mindestens drei Runden, bevor voll gerendert wird. Einzelbild groß: `bild <slug> s3 f=mid`.
5. Voll: `python3 fakten/kern.py bild <slug>` im Hintergrund (vorhandene Bilder werden übersprungen, `neu=1` rendert neu). Ziel höchstens 12 s je Bild bei den Voreinstellungen `res=.7 spp=6` (geprüft: sieht aus wie 14); sonst Szene vereinfachen (weniger Glas und Streuung `sss`, weniger Teilchen, Menschen `detail='mid'`), nicht die Auflösung.
6. `python3 fakten/kern.py schnitt <slug>` -> `fakten/fertig/<slug>.mp4` + `.jpg` (Kontaktbogen). Kontaktbogen ansehen, Fehler beheben, Werte prüfen: 28-40 s, 1080x1920, -14 LUFS +-0,7, Spitze unter -1.
7. Nur eigene Dateien (`fakten/<slug>/`, `fakten/fertig/<slug>.*`) committen und auf den Arbeitszweig pushen. `kern.py` nur bei echten Fehlern ändern, klein, und nichts am Verhalten für andere Filme. Einzelbilder und `out/` nicht committen.

## Woran der Film gemessen wird
- **Erstes Bild** ohne Ton verständlich und stark: groß, nah, sofort Bewegung (kein leerer Vorlauf, keine Totale).
- In jeder Einstellung passiert genau das Gesagte, auf das Wort genau. Nie länger als etwa 1 s ohne sichtbare Bewegung. Kamera bewegt sich immer leicht.
- Motiv füllt 60 bis 85 % der Bildbreite, liegt in den oberen drei Vierteln; Untertitel stehen bei y 1345-1545 von 1920, dort nichts Wichtiges zeigen.
- Formen glaubwürdig: abgerundete Kanten, echte Dicke der Schnittflächen, richtige Anatomie und Mechanik (Drehbuch und Quellen), Reflexe, Relief, Unregelmäßigkeit. Keine nackten Würfel und Kugeln, keine Durchdringungen, keine schwebenden Teile. Bei Zweifel Referenzbilder im Kopf mit Maßen abgleichen (Feld `modelle`).
- Farben kräftig und sauber, Hintergrund hellblauer Verlauf (`studio()`), bei Räumen hell und einfach. Rot = Gefahr/Blut, Hellblau = Luft, Weiß = Pfeile. Höchstens zwei Pfeile im Bild.
- Menschen (`mensch(...)`, `docs/API_motion.md`) reagieren deutlich: übertriebene Miene, große Geste. Für aufgeschnittene Köpfe und Körper eigene, glatte Modelle bauen (Profil als Fläche mit Dicke), nicht die Personen zerschneiden. Gesichter brauchen `gesichtslicht(eyes(h))`. Hände, die etwas halten: `lib/props_hand.py` oder die Person nah.
- Letztes Bild passt an das erste (Schleife), der Witz sitzt im Bild.
- Nichts Blutiges, keine Marken, keine Schrift im Bild außer wo sie zum Ding gehört (dann Deutsch und fehlerfrei).

## Was es schon gibt (anschauen, übernehmen, nicht neu erfinden)
Teile aus fertigen Filmen in die eigene `film.py` kopieren oder importieren; fremde Dateien nicht ändern. Die Kontaktbögen `fakten/fertig/*.jpg` zeigen, wie gut es aussehen soll.
- **Aufgeschnittener Kopf** mit Gehirn, Nase, Gaumen, Zunge, Hals, Nerven: `fakten/hirnfrost/kopf.py` (Netze über scikit-image) und `kopfschnitt`, `augen`, `nerv`, `bahn`, `impuls` in `hirnfrost/film.py`. Kinderkopf, Luftröhre, Lunge: `kappe-mit-loch/film.py`.
- **Haut-Blockschnitt**, Blutgefäße, Blutzellen, Haare in der Haut: `muecke-sechs-nadeln/film.py` (`haut_mat`, `xgitter`, `kanal`, `blutstrom`), `hirnfrost/film.py` (`ader`, `zellstrom`, `block3`).
- **Hände groß im Bild**, Glashaut mit Knochen: `finger-knacken/film.py` (`haende_paar`, `glashand`, `skelett`), Hand am Ding: `airbag…/film.py` (`hand_auf`), `schluessel-schloss/film.py` (`hand_am_schluessel`), `lib/props_hand.py`.
- **Körper als Glashülle** mit Organen: `kaugummi-verschluckt/film.py` (`huelle`, `rumpf`, `magen`), `kappe-mit-loch/film.py` (`geist`, `lungen`).
- **Mechanik**: Federn, Schrauben, Rohre, Netze, Funken: `aufzug-seil-reisst/film.py`; Kabel, Zünder, Stoffsimulation, Auto, Puppe, Uhr: `airbag…/film.py`; Schnittmodelle mit Dicke: `schluessel-schloss/film.py`.
- **Flüssigkeit, Tropfen, Dampf, Splitter, Feuer**: `sprinkler-glasroehrchen/film.py`.
- **Spielsteine als Statistik** (100 Figuren): `hirnfrost/film.py` (`brett`, `figur`).
- **Geld**: `lib/props_gfx.py` `geldschein(betrag=…)` (frei erfundener Entwurf, erlaubt), `lib/props_dinge.py` `muenze`, `muenzen`, `scheine`, `geldstapel`, `geldbuendel`, `kasse`, `geldboerse`. Nie echte Banknoten oder Münzbilder nachbauen.

## Fehler, die schon passiert sind
- Augen schließen: `lib/motion.py` schließt sie nur beim Blinzeln. Für geschlossene Augen (Schlaf, langsames Blinzeln) `lider()` aus `muecke-sechs-nadeln/film.py` kopieren und im fertigen mp4 nachsehen, dass sie wirklich zu sind.
- Sagt der Text eine Handlung einer Person (blinzeln, zucken, schwitzen, lachen), muss man sie im fertigen mp4 sehen. Eigene Einzelbilder an genau dem Wort ansehen.
- `mensch(..., 'sitzt')`: Sitzhöhe ist z = 0,46 m; Kamera und Möbel an `eyes(h)` ausrichten.
- Große Gesichter: Haaransatz ohne kahle Stellen, Miene nicht steif (Brauen, Lider, Mund zusammen bewegen, Kopf leicht mit).
- Die erste Einstellung und Übergänge zwischen zwei Kamerawegen haben gern eine Sekunde Leerlauf: Jede Einstellung beginnt schon in Bewegung.
- Am Schluss mehrerer Filme stand das untere Bilddrittel leer, weil die Kamera zu weit zurückfuhr: nah bleiben.
- Bild hinter dem Untertitel nicht zu hell und unruhig.

## Hände, Haare, Ohren (Rückmeldung des Kanalbesitzers vom 25.12., Pflicht für jeden Film)
"Die Hände machst du oft falsch. Sie sollen immer in der richtigen Position sein, nicht durch Gegenstände durchgehen oder komisch in Gegenständen stecken, sondern normal aussehen. Die Haare der Charaktere glitzern ein bisschen, und die Ohren sind komisch."
- **Jede Einstellung mit einer Hand** groß ansehen (Ausschnitt um die Hand, mindestens 700 px breit), am Anfang, in der Mitte, am Ende und bei jeder Berührung. Fragen: Berühren die Finger das Ding wirklich (kein Spalt, kein Schweben)? Steckt kein Finger und kein Handballen im Ding, im Tisch, im Körper, in der Kleidung? Liegt der Daumen gegenüber den Fingern? Ist es die richtige Hand (links/rechts), Handfläche auf der richtigen Seite, Handgelenk nicht geknickt oder verdreht? Bewegt sich das Ding zusammen mit der Hand?
- Eine Hand, die nichts hält, hängt oder liegt entspannt und leicht gekrümmt da, sie schwebt nicht mit gespreizten Fingern in der Luft.
- Passt ein Griff nicht: Ding oder Griff ändern (Ding dünner, Hand von der anderen Seite, flach darunter, zwei Finger statt fünf), Hand aus dem Bild nehmen oder die Einstellung ohne Hand erzählen. Lieber keine Hand als eine falsche.
- **Haare und Ohren** sind seit dem 25.12. abends im Baukasten verbessert. `bild` rendert halbfertige Einstellungen mit Personen von selbst neu, `schnitt` beruhigt die Haare (etwa 2 bis 3 Minuten länger); `ruhe=0` bei Filmen mit Personen nicht benutzen. Vor dem 25.12. abends gerenderte Einstellungen mit Personen ganz neu rendern (`neu=1`). Flimmern im geschnittenen mp4 beurteilen, nicht in Einzelbildern: sechs aufeinanderfolgende Bilder nebeneinander ansehen. Ohren: keine Punkte, kein rotes Leuchten, nicht abstehend.
- Karims Grundhaltung ist ein Bechergriff. Ist der Becher ausgeblendet, auch die Haltung ändern: `Mo.set_pose(h, 'steht_frei', 0)`, sonst hält er Luft fest.
- Zu wenig Platz zum Greifen (Teil steckt zwischen Nachbarn): mit einem gestreckten Finger drücken oder schieben statt mit der Hand umfassen.
- Schachtelförmiges Ding in der Hand (Handy, Dose, Buch): `ph.hand(..., box=kiste(o))` (`kiste` aus `lib/props_regie.py`) legt die Finger außen an. Nicht für Hände, die auf dem Tisch liegen.
- `gehalten_schild`: Daumen steckt 6 bis 7 mm im Brett. Nicht verwenden; Schild hinstellen oder mit beiden Händen an den Kanten halten.
- Person greift Kasten oder Zylinder mit der rechten Hand: `greife()` aus `fakten/goldbarren-kern/film.py`.
- **Neue Filme ab 26.12.:** oben in `film.py` `Mo.GRIFF_NEU = True` setzen. Dann legt `Mo.attach` die Finger selbst auf die Oberfläche (Ding vorher fertig bauen, kein `offset=` nötig). Einzelne Hände: nach `ph.hand(...)` `ph.greifen(h, ding)` aufrufen; Werte über 2 mm heißen Handgelenk versetzen. Tassengriff wirkt gespreizt: nicht als Großaufnahme. Filme vom 25.12. behalten die alten Griffe.
- **Prüfen vor dem Rendern:** `python3 fakten/haende.py <slug> [s3 s4]`, dann `out/haende/<slug>.jpg` ansehen. Nur reparieren, was im Bild zu sehen ist (tiefer als 4 mm, oder Gehaltenes schwebt).
- `Mo.attach` überschreibt die Fingerhaltung mit der des Griffs; bei sehr dünnen Dingen `fingers=False` und eigene Haltung. `Mo.set_pose(h, .., frame, blend)` ist erst bei frame+blend angekommen: um einen Blend früher setzen.
- Höchstens zwei Blender-Prozesse gleichzeitig (eine Person in Straßenkleidung braucht beim Bauen bis 5 GB).
- Bündchen steht am abgeknickten Handgelenk offen: `buendchen()` aus `fakten/gummihand/film.py`.
- Karim (Pullover mit Hemd) mit beiden Armen über Schulterhöhe: der weiße Hemdkragen versinkt im Hals. Arme niedriger halten oder Kragen in dieser Einstellung ausblenden; Bild mit der höchsten Armstellung groß ansehen.
