---
name: goat-news
description: /goat-news – Baut für TradingGoat kurze Börsen-News-Shorts (≤25 s, 9:16) mit dem Goat-Moderator (gezeichnete Ziege im roten Anzug) im News-Look (weißes Studio, LIVE-Intro, Glas-Karten), Schock-Hook, Jones-Stimme von ElevenLabs (Moderator mit Gefühl), Mundsynchron, Thumbnail als erstes Bild, Clickbait-Titel, Upload über Metricool. Drei Wege: aktuelle krasse News („/goat-news 2“ = 2 Videos), eine Vorlage nachbauen („/goat-news <Instagram/TikTok/YouTube-Link>“), oder ein Thema („/goat-news Bitcoin“). Nutzen bei „/goat-news“, „mach ein TradingGoat-Video“, „krasse Börsen-News“, „das gleiche in meinem Stil“ mit Finanz-Link.
---


# /goat-news – TradingGoat-Börsen-Short

Antworten an Ali: deutsch, **sehr kurz**, Direktlinks mitschicken. Er schreibt oft per Handy mit Tippfehlern.
Projekt: `C:\Users\Alika\OneDrive\Desktop\my-video`. Vorher `my-video/CLAUDE.md` lesen (Ton, Musik, Mitte, Sekunden-Regel, Prüfung).
**Der feste 3D-Stil aus CLAUDE.md Abschnitt 7 gilt hier NICHT.** Für TradingGoat gilt seit 29.11.2026 der **News-Look** (Ali hat Börsennews-Reels als Vorlage geschickt): heller Studio-Hintergrund mit grauer Strichzeichnung (Börse/Skyline), LIVE-Intro-Karte (dunkelblauer Himmel, Börsengebäude, weiße Schlagzeile, Laufband) = erstes Bild/Thumbnail, helle Kopfzeile „Trading.Goat · BÖRSENNEWS Datum“, Glas-Karten mit echten Kursen und grün/roten Prozent-Schildern oben, Goat unten mittig mit wechselnder Größe (klein ↔ nah), ein gelbes Wort über dem Kopf. Der Goat selbst bleibt (roter Anzug, Sonnenbrille, Mikro). Nur Aufbau/Stil der Vorlage übernehmen, nie deren Figur, Logo oder Texte. Der alte Penthouse-Rahmen (`Shell.tsx`) nur noch, wenn Ali ihn ausdrücklich will.

## Feste Regeln (von Ali, alle verbindlich)
- **Länge:** fertiges Video **höchstens 25 s**, Skript 50–58 Wörter. „Alles muss kurz sein.“
- **Hook:** erster Satz ist Schock mit Zahl oder Ereignis („Bitcoin hat die Hälfte verloren!“, „Rund sechs Prozent minus. An einem einzigen Tag!“, „Panik bei KI-Aktien! Und dann das.“).
- **Themen:** wirklich krasse aktuelle Börsen- und Länder-News (Crash, Rekord, Lieferstopp, Stellenabbau, Zinsen, Zölle, Krypto). Höchstens 3 Punkte pro Video.
- **Schluss (Ali 29.11.):** Das Video endet mit der Frage an die Zuschauer („Rekord oder Falle? Schreib's in die Kommentare.“). Der Goat sagt **nicht** mehr „Keine Anlageberatung“, das steht nur als Text (Fußzeile, Endkarte, Caption). Die Endkarte zeigt „Keine Anlageberatung / Trading.Goat“ **ohne „+ FOLGEN“-Knopf** und ohne „Folge N“ in der Kopfzeile. In `TN.tsx` `disc: endAt(WJ)` (aus `NewsParts`), in `audio_news.py` statt `("Keine", n)` den Wechsel `("__END__", 0)`.
- **Stimme (ab 29.11.2026):** ElevenLabs **Jones – News Anchor** (Ali nennt sie „Jonas“), `voice_id ixLmwctSy5pm2K22a9tV`, Modell `eleven_v4`, `generations_count: 1`. Moderator, der über Trading redet: sachlich, aber **mit etwas Gefühl**. Tags: `[excited]` vor Hook und guten Zahlen, `[confident]` für Überleitungen, `[serious]` bei Verlusten, `[surprised]` bei Rekorden, `[curious]` bei der Schlussfrage, `[calm]` vor „Keine Anlageberatung“. Danach Pausen kürzen und `atempo` 1.12, bis die Stimme ≤ 24 s ist (~470 Credits pro Video). Leo (`iQ5dS7juUUF7zgIVf8ET`) nur noch, wenn Ali ihn ausdrücklich will.
- **Gratis-Stimme zuerst** (edge-tts) und das Video zeigen. Ausnahme: Ali sagt „sofort hochladen“ oder nennt eine feste Uhrzeit. Dann direkt Jones und das im Abschluss sagen. Gratis-Stimme: `GOAT_VOICE=de-DE-ConradNeural GOAT_RATE=+18% python scripts/goatnews/vo.py tN`.
- **Erstes Bild = Thumbnail** (Prop `thumb` in Shell): Schlagzeile, riesige Zahl, Chip, Goat mit offenem Mund, ohne Untertitel. In Metricool `videoCoverMilliseconds: 0` setzen.
- **Titel sehr clickbait-lastig** (YouTube, TikTok, erste Caption-Zeile): ein Wort in GROSSBUCHSTABEN, ein Emoji, Schock oder Neugier-Lücke, z. B. „Das hat KEINER kommen sehen 😳 …“, „Bitcoin HALBIERT – …?!“. **Inhaltlich wahr:** „erwägt“ bleibt „will wohl …?!“, nie als Fakt.
- **Fakten nur mit Quelle.** Zwei Quellen sind besser als eine. Was sich nicht prüfen lässt, fliegt raus. Die Fußzeile im Video nennt die Quellen und den Stand. Kurven sind „schematisch“, wenn sie keine echten Daten zeigen.
- **Compliance:** „Keine Anlageberatung“ als Text im Video (Fußzeile + Endkarte) und in der Caption, aber nicht gesprochen. Keine Kauf- oder Verkaufsempfehlung.
- **Ton:** Stimme vorn, Effekte −4,3 dB, Ding −10 dB, Ducking, −14 LUFS. Musik nur Mixkit oder Pixabay, mit Hochpass 130 Hz (Bass ist auf dem Handy unhörbar). Abstand Musik zu Stimme **10–16 dB**. **Nie YevhenAstafiev** (Content-ID-Sperre).
- **Jede Sekunde ein Ereignis** (Geräusch oder Einblendung). Erledigt das Ton-Skript automatisch über `extra.json` (Lücken > 0,9 s werden gefüllt).
- **Goat exakt mittig** (x = 540), nichts abgeschnitten, Texte nicht über die Kopfzeile.
- **Intro-Schrift (Ali 30.11.):** nichts darf aus dem Bild ragen und **nie gelb auf dem gelb-orangen Intro**. `Yel` ist deshalb weiß (Akzentzeile hellblau `#8ef0ff`), einzeilig und passt die Größe selbst an (`fitSize`). Kein Rot, kein Gelb im Intro. **Intro-Hintergrund ist dunkelblau** (Verlauf `#0a1a3f` → `#14387f` → `#2f6fc7`, Wolken weiß durchscheinend), nicht mehr gelb-orange (Ali 30.11.). In Finanz-Fragen passt `FF.tsx` Titel und `ttl` ebenfalls automatisch ein. Nach dem Rendern Bild 0 und ~Sekunde 2 ansehen: Rand links/rechts frei?
- **Upload:** Metricool, Marke **Trading.Goat `8356271`**, Europe/Berlin, Instagram REEL + TikTok + YouTube short, `autoPublish: true`. Vorher `getScheduledPosts` prüfen, nichts doppelt.

## Ablauf
1. **Thema finden**
   - *Aktuell:* TradingView-MCP dd8e70ea (`mcp-tv-get-news` XETR:DAX lang de, `mcp-tv-get-symbol-data-batch` für Kurse). Achtung: Tageslimit ist klein, also wenige gezielte Abrufe. Sonst WebSearch (extended) und den `web-fetch`-Agenten für Details/Zahlen aus 2–3 Artikeln.
   - *Vorlage (Link):* `yt-dlp -o reel.%(ext)s --write-info-json <link>` nach `out/goat_ref/<name>/`. Dann Whisper-Transkript (faster_whisper small, Audio als numpy) und Bogen `ffmpeg -vf fps=1,scale=180:320,tile=8x4`. **Nur die Themen übernehmen**, eigener Text, eigene Bilder, die 3 stärksten Punkte, ≤ 25 s. Fakten der Vorlage selbst gegenprüfen.
2. **Skript** nach `scripts/goatnews/tN.txt` (N = nächste freie Nummer, zuletzt t11). Zahlen als Wörter („zehntausend“), damit Lippensync und Untertitel passen.
3. **Stimme**
   - Gratis: `GOAT_VOICE=de-DE-ConradNeural GOAT_RATE=+18% python scripts/goatnews/vo.py tN`
   - Jones: `creative_generate_speech` (Text mit Tags), dann `creative_get_flow_run_status`, MP3 per curl nach `out/goatnews/tN/jones_raw.mp3` und
     `ffmpeg -i jones_raw.mp3 -af "silenceremove=start_periods=1:start_threshold=-40dB:stop_periods=-1:stop_duration=0.22:stop_threshold=-40dB,atempo=1.12,adelay=150:all=1" -ar 48000 -ac 1 vo.wav`
     (atempo 1.16, wenn die Rohdatei über 25 s ist). Mehrere Videos: alle Generierungen gleichzeitig starten, Flow `hBlxN87TwPWlSW671x9r` mitgeben.
     (alte Gratis-Datei vorher in `vo_edge.wav` umbenennen).
   - Danach immer `python scripts/goatnews/lipsync.py tN` (schreibt `tN_words.json` und `tN_vis.json`).
4. **Video:** `src/videos/goatnews/TN.tsx` nach Vorlage **T9.tsx / T10.tsx / T11.tsx** (beste Beispiele; T8 = Wochenrückblick mit echter Kurskurve). Rahmen `ShellNews.tsx`: Studio, LIVE-Intro mit `introLines`/`ticker`/`introDate`, `bg(t)`, Glas-Karten `Card`, `Ttl`, `Tag`, `Yel`, Endkarte. Bausteine in `NewsParts.tsx`: `vis`, `grow`, `Emo` (Emoji), `Frage` (Schlussfrage grün/oder/rot + Kommentar-Chip), `BigNum` (Karte mit großer Zahl).
   - **Hintergründe** (`bg(t)` gibt je Zeit einen zurück, Wechsel am Themenwechsel, 2 pro Video): `boerse`, `skyline` (in ShellNews), `notenbank` (Zinsen/Fed/EZB), `parkett` (Bulle & Bär, Dax), `handelssaal` (Kursbildschirme, Tagesüberblick), `bankenviertel` (Banken/Deutschland/Deals), `strasse` (Börsenstraße), `krypto` (Bitcoin). Zeichnungen in `NewsBgs.tsx`, Vorschau `src/entries/goatnews_bgtest.tsx` (Bild `out/goatnews/bgs/alle.jpg`). `introEnd` = erstes Wort nach dem Hook-Satz. Zahlen in Karten nur echte Kurse, sonst „schematisch“.
   - Wortanker mit `at("Wort", n)`. **Doppelte Wörter beachten:** „Der/der“, „Und/und“, „Wegen/wegen“ zählen gemeinsam, dann den richtigen Index n nehmen. Der häufigste Fehler: falscher Anker, dann überlappen Szenen.
   - Pro Szene `vis(f, a, b)` mit 2–3 Elementen (Head, Chip, Glass + Kurve, Emoji). Gesamthöhe ≤ 480 px, Überschriften ≤ ~9 Zeichen bei Größe 110.
   - **Keine Flaggen-Emojis** (Chrome zeigt nur „US“/„KR“). Stattdessen 🌏 🦅 🏛️ oder Text-Chips.
   - Das Thumbnail ist die LIVE-Intro-Karte im ersten Bild (`introLines` mit `f < 2 ? 1 : pop(...)`, große Zahl). Dazu `dateLabel`, kurze Fußzeile mit Quellen, `nums` für Untertitel-Zahlen. Keine „…“-Platzhalter in Karten.
   - Einstieg `src/entries/goatnews_tN.tsx` (von t8 kopieren, T8 → TN, t8 → tN).
5. **Ton:** gemeinsames Skript `python scripts/goatnews/audio_news.py tN`. Dafür im `CFG`-Block einen Eintrag `"tN"` anlegen: `cuts` (Wortanker der Szenenwechsel → Whoosh), `hits` (Wort, Index, Sound, Länge, dB, Ding ja/nein), `t1` (Musikwechsel-Wort), `order` (`hell` = erst hell dann gespannt, `dunkel` = umgekehrt). Schreibt auch `tN_extra.json` (vor dem Rendern ausführen!). Musikpegel steht seit 29.11. auf `db(-11.5)` (Ali: leiser); Abstand-Ziel 13–16 dB.
   - Ein schon eingeplantes Video ersetzen: neu muxen, pushen und in `updateScheduledPost` die **Commit-URL** (`raw.githubusercontent.com/…/<commit>/tradinggoat/…`) nehmen, nicht `main` – die `main`-Adresse ist ein paar Minuten zwischengespeichert, dann holt Metricool die alte Datei. Musik: „mixkit-72-stripped-bare“ (gespannt) bis zum Wendepunkt, dann „mixkit-79-the-journey“ (hell).
6. **Rendern**
   - `export TEMP=C:/Users/Alika/AppData/Local/Temp/remotion-tmp TMP=…`
   - `node scripts/goatnews/r.mjs src/entries/goatnews_tN.tsx GoatTN render out/goatnews/tN/stumm.mp4`
   - `ffmpeg -i stumm.mp4 -i mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -shortest goat_tN_jones.mp4`
   - Standbilder zum Testen: `r.mjs … still out/goatnews/tN/s_ 20,80,140 0.4`
7. **Prüfen (Pflicht), alle Werte Ali nennen und sagen „gemessen, nicht angehört“**
   - `python scripts/sfxlib/ton_check.py mix.wav vo.wav`: Abstand 10–16 dB, sonst Musikpegel in `audio_news.py` anpassen (`db(-9)` → `db(-7)` usw.) und neu muxen.
   - `python scripts/sfxlib/sprach_check.py mix.wav src/videos/goatnews/tN_words.json`: ≥ 85 %, es fehlen meist nur Zahlwörter.
   - `ffmpeg -af ebur128`: −14 LUFS. `ffprobe`: ≤ 25 s, 30 fps, 1080×1920.
   - Sekundenbogen `fps=1,scale=180:320,tile=8x4` **ansehen**: Szenen überlappen? Text abgeschnitten? Goat mittig? Erstes Bild = Thumbnail?
8. **Schicken:** `SendUserFile` (Video, bei Upload auch `frame0.jpg`).
9. **Hochladen**
   - `C:\Users\Alika\repos\warum-du-so-denkst-videos`: `git pull --rebase`, Datei nach `tradinggoat/<slug>/video.mp4`, `git add --sparse …`, Commit, Push.
   - Prüfen, dass die Raw-URL HTTP 200 liefert: `https://raw.githubusercontent.com/alikadhim0209-bot/warum-du-so-denkst-videos/main/tradinggoat/<slug>/video.mp4`
   - `createScheduledPost` mit Clickbait-Titeln, `videoCoverMilliseconds: 0`, Caption mit Quellen, „Keine Anlageberatung“ und 5 Hashtags (#tradinggoat …), `isAigc: true` bei TikTok.
   - Uhrzeit: was Ali sagt. „Jetzt“ = in ~10 min, mehrere Videos = 2 Std. Abstand (Ali 29.11.). Ohne Uhrzeit: `getBestTimeToPostByNetwork` (TikTok) und die stärksten Stunden nehmen; Montag stark: 10, 12, 18 Uhr. YouTube: `type short`, Kategorie `NEWS_POLITICS`, Titel mit `#shorts`; Instagram `REEL`. Nach Mitternacht heißt „morgen 9 Uhr“ der heutige Morgen; das kurz sagen.
10. **Abschluss:** kurz melden, was gemacht ist, mit Metricool-Link (`plannerUrl`), Kosten in Credits und was nicht geprüft ist.

## Stimmen testen (wenn Ali „andere Stimmen“ will)
`creative_list_voices` (languages de, gender male, passende descriptives). Je Stimme denselben Satz mit 1 Generation (~83 Credits). MP3s nach `out/goatnews/stimmen/NN_Name_art.mp3`, mit `SendUserFile` (display attach) schicken. Bisher getestet: 1–15 (Fiete, Timon, Christian, Stefan, Toni, Clemens, DiMario, Wayne, Markus, Albert, Zayn, Alexandro, Leo, Jonas, Helmut); 16–22 nur ElevenLabs-Hörproben (0 Credits): Jones ✅, Andreas, Marcus, Martin, Maximilian, Lars, Leander.

## Bekannte Fallen
- Wortanker: „der“ in „an der Börse“ zählt bei `at("Der")` mit, also Index prüfen (t8-Fehler).
- Fehlt beim Rendern eine Programmdatei (rspack `.node`, `esbuild.exe`, Remotion `avcodec-*.dll`), mit `npm pack <paket>@<version>` im Scratchpad holen und nur die fehlende Datei zurückkopieren (passiert am 28.11.).
- TradingView-Tageslimit ist schnell weg, dann gibt es 10 min Sperre. Alpha-Vantage-News sind Premium. Also WebSearch plus web-fetch.
- `faster_whisper` mit Dateipfad ist kaputt, Audio als numpy übergeben (steht so in den Skripten).
- Bash-Heredocs mit Apostroph brechen. Längere Patches als eigene `.py`-Datei schreiben.
- Musik aus „Complicated“ oder „Sweet September“ ist fast nur Bass und auf dem Handy unhörbar.

## Prüfen macht Ali selbst (ab 28.11.2026, geht allen anderen Prüf-Regeln vor)
- Messbare Prüfungen macht Claude **nicht mehr selbst** (keine eigenen ebur128-, ffprobe-, Stille- oder Standbild-Messungen). Ali prüft mit `C:\Users\Alika\OneDrive\Desktop\Vor-Versand-Check.bat` (Lautheit, Spitzen, Stille, Standbild, Format, fps, Größe).
- Nach dem Rendern das Video schicken mit dem Satz: „Bitte mit Vor-Versand-Check prüfen.“
- Schickt Ali eine Zeile „Check … -> …“, **nur genau diese Fehler** reparieren, neu rendern, wieder schicken.
- Bleibt bei Claude: Inhalt, Bild, Text, Figur-Mitte, Story.

## Sicherung
- Kopie dieser Anleitung liegt im Repo `warum-du-so-denkst-videos` unter `skills-backup/goat-news/SKILL.md`. Nach jeder Änderung an dieser Datei dorthin kopieren, committen und pushen. Das Repo ist ein Sparse-Checkout: Ordner vorher mit `mkdir -p skills-backup/goat-news` anlegen und mit `git add --sparse` hinzufügen.

## Format „Finanz-Frage“ (zwei Goats, ab 29.11.2026)
- Weißer Frage-Goat links (Look `weiss`, ohne Brille, blauer Anzug, ohne Mikro, Stimme ElevenLabs **Lars – Content Creator** `raYPS0b2ZPlIzZWkcD0G`), Trading Goat rechts erklärt (Jonas/Jones). Kurz: 3 Fragen, 3 Antworten, ≤ 58 Wörter, 16–21 s. Ende ohne gesprochenen Disclaimer.
- **Baukasten (so bauen, nicht von Hand):**
  1. Folge in `scripts/goatnews/ff_specs.py` als Daten eintragen (`hook`, `caption`, `tags`, `lines` Q/A, `title`, `emo`, `bg`, `footer`, `nums`, `scenes` mit `ttl/tag/card/big/emo/kurs/row` und Wortankern `"Wort"`/`"Wort#n"`). `python scripts/goatnews/ff_specs.py` prüft alle Anker und schreibt `tN.json` + `ff/tN.json`.
  2. Stimmen: je Folge **eine** Lars-Aufnahme (die 3 Fragen) und **eine** Jones-Aufnahme (die 3 Antworten), Zeilen mit `[long pause]` getrennt, Tags Q `[curious]`/`[surprised]`, A `[confident]`/`[serious]`. Alle Folgen gleichzeitig starten (Flow `hBlxN87TwPWlSW671x9r`). MP3s nach `out/goatnews/tN/q_raw.mp3` und `a_raw.mp3`, dann `python scripts/goatnews/split_takes.py tN q_raw.mp3 a_raw.mp3` (prüfen: Sekunden pro Wort ähnlich).
  3. Einstieg `src/entries/goatnews_tN.tsx` (Vorlage: t14, nutzt `FF.tsx` `makeFF`).
  4. `bash scripts/goatnews/ff_build.sh tN …` baut alles (vo_duo, lipsync, Ton aus der Beschreibung, Render, Mux, Bogen) und meldet Länge, Musikabstand, Spracherkennung. Danach Bögen ansehen.
- Folgen t12 (Leerverkauf), t14–t27 (ETF, Dividende, Zinseszins, Inflation, Crash/Bärenmarkt, Stop-Loss, Dax, Hebel, Börsenwert, Aktiensplit, KGV, Zinsen & Aktien, Börsengang, Cost-Average) gibt es schon – Themen nicht doppeln.
- Hochladen: YouTube-Kategorie `EDUCATION`, Titel = `hook` + ` #shorts`, Caption = `caption` + „Keine Anlageberatung.“ + Hashtags aus `tags`. Ali 29.11.: Finanzfragen **2 pro Tag, 18 und 20 Uhr**.

## Disclaimer nie sprechen (Ali 30.11.2026, gilt für alle Videos)
- „Keine Anlageberatung“ (und jeder ähnliche Hinweis wie „keine Finanzberatung“, „nur Unterhaltung“) wird in **keinem** Video **gesprochen** – weder vom Erzähler noch von einer Figur, auch nicht als letzter Satz.
- Er darf und soll **geschrieben** stehen: als Text im Bild (Fußzeile/Endkarte) und in der Caption.
- Vor dem Vertonen das Skript prüfen: kommt der Satz im gesprochenen Text vor, rausnehmen.
