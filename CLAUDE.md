# Regeln für Alis True-Crime-Dokus (Deutsch, „Kurz. Ehrlich.“)

## Aufbau jeder Doku (Muster aus der Insolito-Analyse, 1:1 übernehmen)
1. **Cold Open, 20–40 s:** der stärkste Moment bzw. das Rätsel des Falls (am liebsten echte Aufnahme), danach Musik und Titel.
2. **Mensch vorstellen:** Herkunft, Familie, Charakter (Opfer bzw. Hauptperson).
3. **Der letzte Tag:** chronologisch, mit Uhrzeiten.
4. **Suche und Fund** bzw. Verschwinden.
5. **Ungereimtheiten.** Danach 2 Sätze: Was wissen wir jetzt, was nicht?
6. **Theorien oder Verdächtige:** jede mit „dafür“ und „dagegen“. Spekulation immer als solche benennen.
7. **Neue Entwicklung:** Zeuge, Interview, Urteil. Früh anteasern (bis zu 3-mal), kurz halten, eigene Einordnung dazwischen.
8. **Fazit, Frage an die Zuschauer, Abo:** kurz, höchstens ca. 30 s.

Außerdem:
- Eine Zuschauerfrage in der Mitte, nicht nur am Ende.
- Nach jedem großen Datenblock eine kurze Zwischen-Zusammenfassung.
- Musik trennt die Kapitel.
- Lange, ruhige, mündliche Sätze, sachlich und mitfühlend.
- Bei Verdächtigungen gegen echte Personen und bei Details zu Kindern zurückhaltend bleiben.
- Nur den Aufbau übernehmen, keine Texte, Bilder oder Formulierungen von Insolito.

## Feste Vorgaben
- Stimme: ElevenLabs „Vincent Crowe“ (voice_id 18X2yBovneA0q06wd8E9), immer mit voller Emotion, nie neutral.
- Musik: nur ruhige Krimi-Musik, keine epische Musik.
- Geräusche: dürfen mit ElevenLabs erzeugt werden und kommen in Alis Sammlung `/home/user/geraeusche/` (Kopie im Repo: `mordakte/geraeusche/`), für alle Videos wiederverwenden. Erst in `LISTE.md` schauen, nur Fehlendes neu erzeugen, dann dort eintragen.
- **Viele echte Fotos in jedem Video (sehr wichtig für Ali, soll realistisch wirken):** in jedem Kapitel mindestens ein echtes Foto oder Dokument (Orte, Akten, Zeitungen, Porträts), nur frei nutzbare Bilder, immer mit Quelle. Echte Aufnahmen, wo möglich.
- **Fehlende Fotos:** alles frei Nutzbare selbst herunterladen (Autos, Gebäude, Orte immer selbst). Was nicht zu finden ist, Ali als kurze Liste pro Video nennen. Das Video erst hochladen oder einplanen, wenn Ali die Bilder geschickt hat.
- Englischer Originalton: deutsche Übersetzung zeitgenau unten einblenden.
- Shorts: im Bild oben „Ganze Doku auf YouTube – auf meinem Kanal“, dasselbe in der Beschreibung. **Keine Werbung am Ende** (Vorgabe von Ali, 28.12.: „das verschlechtert unsere Views“): keine Endkarte, kein gesprochener Hinweis.
- Kanal für Krimi-Dokus: Mordakte (Metricool-Brand 8891949).

## 3D-Stil (Pflicht für alle Dokus, Vorbild: Anfang der Lars-Mittank-Doku)
- Nachgestellte Szenen immer als echte 3D-Szene mit realistischen Menschen, groß im Bild, mit filmischer Kamera: verfolgen, seitlich mitlaufen, Froschperspektive, Umkreisen, Luftaufnahme.
- Keine flachen 2D-Figuren oder Draufsichten mit Menschen mehr. Karten, Schrift, Fotos und Grafiken ohne Figuren bleiben erlaubt.
- Mehrere solche Szenen über das ganze Video verteilen, nicht nur am Anfang.
- Rennen: immer der berechnete Sprint aus `sprint.js` (Körper nach vorn, Knie hoch, Arme angewinkelt, Fäuste), nie der steife Standard-Lauf.
- Gesichter allgemein halten, nie das echte Gesicht nachbauen. Immer „REKONSTRUKTION“ einblenden. Gewalt nur andeuten.
- Vor dem Rendern prüfen: Kamera fährt durch keine Figur, Füße rutschen nicht, Köpfe nicht angeschnitten.
- Baukasten: `/home/user/lars/` (halle.js, welt.js, sprint.js, mensch/backen.mjs).

## Shorts (Pflicht-Format ab 24.12., Ali: „Es muss viral gehen“)
- **Pro Folge 3 bis 4 eigene Shorts, keine Clips aus der Doku** (Vorgabe von Ali, 25.12.): Vincent erzählt jeweils ein anderes Rätsel des Falls, so spannend, dass man die ganze Doku sehen will. Texte in `kurz_flows.py`, Schnittlisten in `kurz_spec2.py`, Titel/Beschreibung/Kommentar in `kurz/meta.py`.
- Echtes Vollbild 9:16 (1080×1920), nie ein kleiner Streifen mit Balken und nie ein bloßer Ausschnitt aus der Doku. Baukasten: `/home/user/doku/kurz.js`, `kurz.mjs`, `kurz_spec.py`, `kurz_plan.py`, `kurz_ton.py`, `kurz_bau.sh`.
- 35 bis 45 Sekunden, eigener Text, eigene Stimme. Der stärkste Satz zuerst, ab dem ersten Bild steht der Aufhänger groß da. Kein Intro.
- Schnitt alle 1 bis 4 Sekunden, 3D-Szenen und echte Fotos im Wechsel, Fotos beschriften.
- Große Wort-Untertitel in der Mitte, das gesprochene Wort gelb. Oben immer „Ganze Doku auf YouTube – auf meinem Kanal“. Keine Endkarte und kein Werbesatz am Ende: Der Short endet direkt nach der letzten Frage.
- Mit einer offenen Frage enden, die erst die lange Doku beantwortet. Nichts behaupten, was die Doku nicht belegt.
- Short erst nach der langen Doku veröffentlichen.

## Stimme (Pflicht für alles Neue)
- Nie langweilig: lebendig und passend zum Gefühl der Stelle. In ElevenLabs v3 pro Satz eine passende Regie-Angabe (z. B. [urgent whisper], [shocked], [sad, slower]), wichtige Wörter in GROSSBUCHSTABEN, Pausen mit „…“.
- Zwei Aufnahmen machen und die lebendigere nehmen (`kurz_stimme.py`). Prüfen, dass keine Regie-Wörter mitgesprochen werden.
- Bei Opfern ruhig und mitfühlend statt reißerisch.
- Schon fertige Videos bleiben, wie sie sind.

## Erster Kommentar (Pflicht bei jedem Video, alle Kanäle und Themen)
- Unter jedes Video kommt ein erster Kommentar von Ali. Bei Metricool ins Feld `firstCommentText`, zusätzlich in die Beschreibungsdatei schreiben.
- Inhalt: bitte liken, teilen, kommentieren, abonnieren (Glocke). Kurz sagen, warum: Es hilft wirklich, YouTube sieht, dass Mühe in den Videos steckt, und die Projekte können weiterlaufen. Ali freut sich darüber und bedankt sich.
- Jedes Mal neu formulieren und an Thema, Ton, Sprache und Plattform des Videos anpassen (auf TikTok/Instagram nicht „YouTube“ schreiben). Mit einer passenden Frage zum Video verbinden.
- Persönlich in Ich-Form, 3 bis 5 kurze Sätze, ehrlich, kein Druck, keine Versprechen oder Gewinnspiele.
- Bei echten Fällen mit Opfern oder Vermissten: zuerst der Mensch, dann die Bitte. Ruhiger Ton, höchstens ein Emoji.
- Nach dem Posten Ali erinnern, den Kommentar anzupinnen.

## Thumbnails (Pflicht bei jedem langen Video, immer im Stil von Alis eigenen Thumbnails)
- Vorbild: Lars Mittank, Hinterkaifeck, Alcatraz, D. B. Cooper, Der Jäger. Baukasten: `/home/user/doku/thumb/` (`liste.mjs` = Texte und Bilder, `node bau.mjs <name>`), 1280×720.
- **Nur echte Fotos und Dokumente** (Vorgabe von Ali): keine KI-Bilder und keine 3D-Szenen im Thumbnail, auch nicht als Hintergrund. Symbolbilder oder Fotos von einem anderen Zeitpunkt klein beschriften, Fotograf in die Beschreibung.
- Gelb immer hell (`#fff75a`).
- Aufbau: echtes Foto als dunkler, bläulicher Hintergrund. Rotes Pinselfeld mit dem Fall-Namen, große weiße Schrift, gelbes Pinselfeld mit schwarzer Schrift. Roter Pfeil mit weißem Rand, roter Kreis um das Rätsel, echtes Foto mit rauem Rand und Büroklammer.
- Höchstens etwa 8 Wörter, ohne Fehler, nur was der Film belegt. Schrift nie über Gesichtern.
- Echte Personen nur auf echten Fotos, nie ein erfundenes Gesicht als echt zeigen. Bei Krieg und Opfern ruhig: kein Blut, keine Gewalt.
- Bei Metricool ins Feld `videoThumbnailUrl` und Ali das Bild schicken.

## Titel und Thumbnail als Clickbait (Pflicht bei jedem Video, Ali: „sehr wichtig, damit Leute draufklicken“)
- Titel und Thumbnail müssen neugierig machen: das Rätsel oder den stärksten Moment nach vorn, eine Lücke offen lassen, höchstens ein bis zwei Wörter in GROSSBUCHSTABEN.
- Etwa 50 bis 65 Zeichen, das Wichtigste in den ersten 40. Fall-Name in Titel oder Thumbnail. Kein „| Doku“ am Ende.
- Titel und Thumbnail ergänzen sich, nicht zweimal derselbe Satz.
- Nur versprechen, was der Film zeigt. Nichts erfinden, keine offene Schuldfrage als geklärt hinstellen.
- Bei Krieg und Opfern spannend, aber würdig.
- Beispiel: „9 Tote im Schnee: Warum schnitten sie ihr Zelt von INNEN auf?“

## Gelernt von INCOGNITO CRIME (Auftrag von Ali, 27.12.: „verbessere diese Sachen in deinen Videos“)
- Fälle bevorzugt aus unserer Zeit, mit einer klaren Hauptperson und frei nutzbaren echten Aufnahmen (Notruf, Bodycam, Verhör). Aktuelle Neuigkeiten zu einem Fall schnell nutzen. Alte Rätsel nur dazwischen.
- Wenn es eine echte Aufnahme gibt: ab Sekunde 0 damit anfangen und sie später immer wieder einsetzen.
- Vorschaubild: Alis Stil, aber nur EIN großes Motiv plus höchstens ein zweites Element, 2 bis 4 Wörter und der Fall-Name.
- Titel: kurzes Rätsel, dann `| Der Fall NAME`.
- Erzählen: „Merkt euch …“, eine Zahl als roter Faden, jedes Kapitel endet mit einer Frage.
- Länge 20 bis 30 Minuten, wenn der Stoff es trägt. Nie strecken.
- Rund 20 Schlagwörter, erster Kommentar mit einer konkreten Frage zum Fall. Ali an Antworten auf Kommentare erinnern.
- Details: `/home/user/doku/BAUKASTEN.md`, Titel: `TITEL_NEU.md`.
