# Veröffentlichen: feste Regeln (Nutzer, 24.12., gelten immer)

> **WICHTIG, geht allem hier vor (Nutzer, 26.12.):** „Alle Videos bei ungeplant legen, bis ich es auf geplant erlaube.“ Kein Termin und kein Austausch im Sendeplan ohne ausdrückliches Ja für genau dieses Video. Fertiges geht in die Liste „Nicht geplant“ an die Zentrale. Schon Geplantes nicht anfassen.

> **Teile aus langen Filmen (Nutzer über die Zentrale, 26.12.):** „Teil 1“, „Teil 2“ … steht im Titel UND im Text unter dem Video. Dazu im Text eine eigene Zeile, NICHT im Bild: `▶️ Das ganze Video findest du auf YouTube: @horror.storys_22`. Ist der lange Film noch nicht online, „ab TT.MM.“ dahinter. Fertig geschnittene Teile nicht neu rechnen, nur Titel und Text ergänzen. Schon geplante Beiträge nicht anfassen.

Kanal in Metricool: **Dunkle.Akte** (`blogId` 8356396), Zeitzone Europe/Berlin. Ziel bis 15.01.: **3 Videos am Tag um 10, 16 und 22 Uhr** (Nutzer, 25.12.; vorher 14 und 18 Uhr), Belegung in `SENDEPLAN.md`. Vor jedem Einplanen in Metricool nachsehen, damit nichts doppelt läuft.

Der Nutzer wörtlich: „Bei langen Videos, weil TikTok und Insta und YouTube Shorts es nicht annehmen, machst du bitte das als teilig, also 3 Teile am besten immer. Dann schreibst du auch Teil 1, 2 und 3. YouTube lädt Longformat hoch mit Thumbnail, aber richtig Clickbait-Thumbnail und richtig geile Titel jedes Mal. Die gute Beschreibung, Tags und alles drum und dran. In der Beschreibung oben Tags, die wichtig sind, bei YouTube Longformat nur. TikTok: wenn das Video passt, 3 Teile plus ein komplettes Video.“ – „Diese Regeln bitte auch für die Zukunft merken, das machst du immer so.“

> **Uhrzeiten (Ali über die Zentrale, 28.12., geht älteren Zeiten vor):** tagsüber in Minute :05 (10:05, 16:05), abends 21:55. Nie zwei Videos in derselben Minute. Schon Geplantes verschiebt Büro 3, wir nicht.

## Welcher Film kommt wohin
| Film | TikTok | Instagram | YouTube |
|---|---|---|---|
| **Kurz** (bis 3 Minuten) | ganzer Film | ganzer Film (Reel) | ganzer Film als Short |
| **Lang** (über 3 Minuten) | Teil 1, 2, 3 **und** der ganze Film, wenn er unter 10 Minuten bleibt | Teil 1, 2, 3 (Reels) | Teil 1, 2, 3 als Shorts **und** der ganze Film als normales Video |

## Die drei Teile
- **Nutzer, 26.12. (über die Zentrale, gilt für alle Kanäle): „Immer 3 min, nicht 40 Sekunden, und Teil für Teil nacheinander hochladen. Es können aber dazwischen andere Videos sein.“**
- Den ganzen Film **lückenlos** in Teile von etwa **2:30 bis 2:58** schneiden, nie über 3:00. Nur der letzte Teil darf kürzer sein. So viele Teile, wie es dafür braucht (meist 3, bei rund 10 Minuten 4).
- In Metricool streng der Reihe nach, Teil 2 nie vor Teil 1. Andere Videos dürfen dazwischen liegen. Schon eingeplante Teile bleiben, wie sie sind.
- Schneiden mit `film/teile.py`, dort `"laeuft":1` (Tafel „TEIL n FOLGT“ auf dem laufenden Film, kein Standbild) und bei neuen Filmen `"fps":30`.
- Schnitt an der spannendsten Stelle, nie mitten im Satz. Teil 1 beginnt mit dem Anfang des Films, Teil 2 und 3 beginnen mit einem Satz, der sofort packt.
- „TEIL 1“, „TEIL 2“, „TEIL 3“ gut lesbar im Bild, dazu im Titel und im Text. Am Ende von Teil 1 und 2: „Teil 2 folgt“ bzw. „Teil 3 folgt“. Nichts verdeckt Gesicht oder Untertitel.
- Reihenfolge einhalten: Teil 1 vor Teil 2 vor Teil 3, der ganze Film danach.

## Der ganze Film auf YouTube
- **Titelbild** 1280 × 720, unter 2 MB: ein einziges starkes Motiv aus dem Film, großes erschrockenes Gesicht oder das Wesen, höchstens 4 Wörter, riesige Schrift, starker Hell-Dunkel-Kontrast. Auf dem Handy in Daumengröße ansehen. Neugierig machen, aber nur zeigen, was im Film wirklich vorkommt. Kein Blut.
- **Titel:** höchstens 70 Zeichen, das Unheimliche zuerst, Widerspruch oder offene Frage, verrät das Ende nicht.
- **Beschreibung:** ganz oben die 3 wichtigsten Hashtags, dann 2 packende Sätze, die Geschichte ohne Ende, eine Frage an die Zuschauer, Bitte um ein Abo, „Erfundene Geschichte, mit KI-Hilfe erstellt.“
- **Tags:** 10 bis 15, vom genauen Thema zum allgemeinen (Horrorgeschichte, Gruselgeschichte, Creepypasta deutsch, Dunkle Akte).
- YouTube bekommt dafür einen eigenen Eintrag in Metricool, weil Beschreibung und Titelbild nur dort gelten.

## Neue feste Regeln (Nutzer über die Videozentrale, 26.12., gehen älteren Anleitungen vor)
- **Stimme belegen:** Vor jedem Einplanen prüfen, woher die Stimme kommt (Aufnahmen in `film/stimme/` bzw. `stimmen/` im privaten Repo). Ist ElevenLabs nicht belegt: nicht einplanen und nachfragen.
- **Jedes lange Video wird zusätzlich in Clips von höchstens 3 Minuten im Hochformat geschnitten**, an sinnvollen Stellen, **jeder mit eigenem Aufhänger** in den ersten Sekunden. Bei uns sind das die Teile 1, 2, 3.
- **Erster Kommentar** jedes Mal neu geschrieben, mit Bitte um Like, Teilen, Kommentar und Abo.
- **Bestellungen aus der Videozentrale mit „zeigen“:** fertigen Film nur zeigen, nichts einplanen, bis der Nutzer Ja sagt.
- **Höchstens 3 Videos am Tag je Kanal, nur ein langer Film darf als viertes dazu** („Mach bitte nur 3. Außer es ist so ein Long Video, dann darf das als 4. Video sein.“). Vor jedem Einplanen den Tag in Metricool ansehen, auch was schon online ist. Sind es schon 3, nächster freier Tag. Der ganze Film auf YouTube und TikTok zusammen zählt als ein langer Film, Entwürfe zählen nicht.
- **Zwischen zwei Shorts 6 Stunden Abstand, das letzte spätestens um 22 Uhr.**
- Jede ausgetauschte Fassung im Sendeplan der Zentrale melden.

## Gilt für alles
- **Kein Video geht ohne ElevenLabs-Stimmen online.** Reicht das Guthaben nicht: fertig bauen, warten, bis der Nutzer nachgefüllt hat.
- Kennzeichnung als KI-Inhalt überall einschalten, „nicht für Kinder“, öffentlich.
- Erster Kommentar kurz, mit einer echten Frage zur Geschichte.
- Jeden fertigen Film vorher im zentralen Chat schicken.

## Speicher für fertige Videos (seit 28.12.)
- Alle neuen fertigen Videos und Titelbilder kommen in `alikadhim0209-bot/fertige-videos`, Ordner `horror-stories` (öffentlich, vorher `add_repo` mit push).
- Jeder Chat auf eigenem Zweig, nur geprüfte Endfassungen, höchstens 95 MB je Datei. Nichts löschen, nichts umschreiben.
- Link immer mit ganzem Commit: `https://raw.githubusercontent.com/alikadhim0209-bot/fertige-videos/<ganzer Commit>/horror-stories/<Datei>`, danach die Größe prüfen.
- Alte Videos und Links bleiben, wo sie sind. Programm, Texte und Proben bleiben in diesem Repo.
