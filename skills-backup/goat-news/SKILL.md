---
name: goat-news
description: /goat-news – Baut für TradingGoat kurze Börsen-News-Shorts (Länge nach Inhalt, A2; 9:16) mit dem Goat-Moderator (gezeichnete Ziege im roten Anzug) im News-Look (weißes Studio, LIVE-Intro, Glas-Karten), Schock-Hook, KonradKlar-Stimme von ElevenLabs (Moderator mit Gefühl), Mundsynchron, Clickbait-Titel, Upload über Metricool. Dazu das Format „Finanz-Story“ (Finanzbegriff als Mini-Geschichte nach dem Stickman-Erzähl-Bauplan, z. B. Ponzi, Bank Run; „erklär Finanzdinge“, „mach solche Videos“). Drei Wege: aktuelle krasse News („/goat-news 2“ = 2 Videos), eine Vorlage nachbauen („/goat-news <Instagram/TikTok/YouTube-Link>“), oder ein Thema („/goat-news Bitcoin“). Nutzen bei „/goat-news“, „mach ein TradingGoat-Video“, „krasse Börsen-News“, „das gleiche in meinem Stil“ mit Finanz-Link.
---

# /goat-news – TradingGoat-Börsen-Short

> Allgemeine Regeln: nur in `~/.claude/CLAUDE.md` Teil A (gelten immer). Hier steht nur, was nur hier gilt.

**Speichern (A8):** `C:\Users\Alika\OneDrive\Desktop\my-video\out\goatnews`

Antworten an Ali: deutsch, **sehr kurz**, Direktlinks mitschicken (er tippt oft per Handy mit Tippfehlern).
Projekt: `C:\Users\Alika\OneDrive\Desktop\my-video`. Vorher dessen `CLAUDE.md` lesen (Ton, Musik, Mitte, Sekunden-Regel, Prüfung).
**Der 3D-Stil aus `my-video/CLAUDE.md` Abschnitt 7 gilt hier NICHT.** TradingGoat hat den **News-Look**:
- Heller Studio-Hintergrund mit grauer Strichzeichnung (Börse/Skyline).
- Erstes Bild = LIVE-Intro-Karte (dunkelblauer Himmel, Börsengebäude, weiße Schlagzeile, Laufband).
- Helle Kopfzeile „Trading.Goat · BÖRSENNEWS Datum“.
- Glas-Karten mit echten Kursen und grün/roten Prozent-Schildern oben.
- Goat unten mittig, wechselnde Größe (klein ↔ nah), Untertitel: A2. Der Goat bleibt (roter Anzug, Sonnenbrille, Mikro).
- Von Vorlagen nur Aufbau/Stil übernehmen, nie Figur, Logo oder Texte.
- Alter Penthouse-Rahmen (`Shell.tsx`) nur, wenn Ali ihn ausdrücklich will.

## Feste Regeln (von Ali, alle verbindlich)
- **Länge:** nach Inhalt (A0, A2), kurz und dicht. Wortzahl = Länge × 3,3 (A2).
- **Hook:** erster Satz ist Schock mit Zahl oder Ereignis („Bitcoin hat die Hälfte verloren!“, „Rund sechs Prozent minus. An einem einzigen Tag!“, „Panik bei KI-Aktien! Und dann das.“).
- **Themen:** wirklich krasse aktuelle Börsen- und Länder-News (Crash, Rekord, Lieferstopp, Stellenabbau, Zinsen, Zölle, Krypto). Höchstens 3 Punkte pro Video.
- **Schluss:** Loop immer (A5). Endfrage und Abo-Knopf nur nach Alis Ja (A5); wenn ja, z. B. „Rekord oder Falle?“ → „DAS IST EIN REKORD.“ / „DAS IST EINE FALLE.“. Der Goat sagt „Keine Anlageberatung“ nie (A3); es steht nur als Text (Fußzeile, Endkarte, Caption). Die Endkarte zeigt „Keine Anlageberatung / Trading.Goat“ und ohne „Folge N“ in der Kopfzeile. In `TN.tsx` `disc: endAt(WJ)` (aus `NewsParts`), in `audio_news.py` statt `("Keine", n)` den Wechsel `("__END__", 0)`.
- **Stimme (ab 08.12.2026):** KonradKlar (A3, `NlRO8ABjJNJNYaRaLiPJ`), Modell `eleven_v4`, `generations_count: 1`. Gefühl: A3. Tags hier z. B. `[excited]` vor Hook und guten Zahlen, `[confident]` für Überleitungen, `[serious]` bei Verlusten, `[surprised]` bei Rekorden, `[curious]` bei der Schlussfrage. Danach unnötige Pausen kürzen (A3) und `atempo` 1.12 (Credits nach Länge). Jones (`ixLmwctSy5pm2K22a9tV`, bis 07.12.) und Leo (`iQ5dS7juUUF7zgIVf8ET`) nur, wenn Ali sie ausdrücklich will.
- **Gratis-Stimme zuerst** (edge-tts) und das Video zeigen. Ausnahme: Ali sagt „sofort hochladen“ oder nennt eine feste Uhrzeit. Dann direkt KonradKlar und das im Abschluss sagen. Gratis-Stimme: `GOAT_VOICE=de-DE-ConradNeural GOAT_RATE=+18% python scripts/goatnews/vo.py tN`.
- **Titel sehr clickbait-lastig** (YouTube, TikTok, erste Caption-Zeile): ein Wort in GROSSBUCHSTABEN, ein Emoji, Schock oder Neugier-Lücke, z. B. „Das hat KEINER kommen sehen 😳 …“, „Bitcoin HALBIERT – …?!“. **Inhaltlich wahr:** „erwägt“ bleibt „will wohl …?!“, nie als Fakt.
- **Fakten nur mit Quelle.** Zwei Quellen sind besser als eine. Was sich nicht prüfen lässt, fliegt raus. Die Fußzeile im Video nennt die Quellen und den Stand. Kurven sind „schematisch“, wenn sie keine echten Daten zeigen.
- **Compliance:** Keine Kauf- oder Verkaufsempfehlung.
- **Ton:** Stimme vorn, Effekte −4,3 dB, Ding −10 dB, Ducking, −14 LUFS. Musik und Sounds: Quellen und Soundbibliothek nach A3, Musik mit Hochpass 130 Hz (Bass ist auf dem Handy unhörbar). Abstand Musik zu Stimme **10–16 dB**. **Nie YevhenAstafiev** (Content-ID-Sperre).
- **Jede Sekunde ein Ereignis** (Geräusch oder Einblendung). Erledigt das Ton-Skript automatisch über `extra.json` (Lücken > 0,9 s werden gefüllt).
- **Goat exakt mittig** (x = 540), nichts abgeschnitten, Texte nicht über die Kopfzeile.
- **Intro-Schrift (Ali 30.11.):** nichts ragt aus dem Bild.
  - `Yel` ist weiß, Akzentzeile hellblau `#8ef0ff`, einzeilig, Größe passt sich an (`fitSize`). Kein Rot, kein Gelb im Intro.
  - Intro-Hintergrund dunkelblau (Verlauf `#0a1a3f` → `#14387f` → `#2f6fc7`, Wolken weiß durchscheinend).
  - In Finanz-Fragen passt `FF.tsx` Titel und `ttl` selbst ein.
  - Nach dem Rendern Bild 0 und ~Sekunde 2 ansehen: Rand links/rechts frei?
- **Upload:** Metricool, Marke **Trading.Goat `8356271`**, Europe/Berlin, Instagram REEL + TikTok + YouTube short, `autoPublish: true`. Vorher `getScheduledPosts` prüfen, nichts doppelt.

## Ablauf
0. **Renderverfahren: wie bisher (Remotion/React), keine Frage (A0-Ausnahme).**
1. **Thema finden**
   - *Aktuell:* TradingView-MCP dd8e70ea (`mcp-tv-get-news` XETR:DAX lang de, `mcp-tv-get-symbol-data-batch` für Kurse). Achtung: Tageslimit ist klein, also wenige gezielte Abrufe. Sonst WebSearch (extended) und den `web-fetch`-Agenten für Details/Zahlen aus 2–3 Artikeln.
   - *Vorlage (Link):* `yt-dlp -o reel.%(ext)s --write-info-json <link>` nach `out/goat_ref/<name>/`. Dann Whisper-Transkript (faster_whisper small, Audio als numpy) und Bogen `ffmpeg -vf fps=1,scale=180:320,tile=8x4`. **Nur die Themen übernehmen**, eigener Text, eigene Bilder, die 3 stärksten Punkte, Länge nach Inhalt (A2). Fakten der Vorlage selbst gegenprüfen.
2. **Skript** nach `scripts/goatnews/tN.txt` (N = nächste freie Nummer, zuletzt t11). Zahlen als Wörter („zehntausend“), damit Lippensync und Untertitel passen.
3. **Stimme**
   - Gratis: `GOAT_VOICE=de-DE-ConradNeural GOAT_RATE=+18% python scripts/goatnews/vo.py tN`
   - ElevenLabs (KonradKlar): `creative_generate_speech` (Text mit Tags), dann `creative_get_flow_run_status`, MP3 per curl nach `out/goatnews/tN/jones_raw.mp3` und
     `ffmpeg -i jones_raw.mp3 -af "silenceremove=start_periods=1:start_threshold=-40dB:stop_periods=-1:stop_duration=0.22:stop_threshold=-40dB,atempo=1.12,adelay=150:all=1" -ar 48000 -ac 1 vo.wav`
     (höchstens atempo 1.16, wenn es noch zu langsam klingt). Mehrere Videos: alle Generierungen gleichzeitig starten, Flow `hBlxN87TwPWlSW671x9r` mitgeben.
     (alte Gratis-Datei vorher in `vo_edge.wav` umbenennen).
   - Danach immer `python scripts/goatnews/lipsync.py tN` (schreibt `tN_words.json` und `tN_vis.json`).
4. **Video:** `src/videos/goatnews/TN.tsx` nach Vorlage **T9.tsx / T10.tsx / T11.tsx** (beste Beispiele; T8 = Wochenrückblick mit echter Kurskurve). Rahmen `ShellNews.tsx`: Studio, LIVE-Intro mit `introLines`/`ticker`/`introDate`, `bg(t)`, Glas-Karten `Card`, `Ttl`, `Tag`, `Yel`, Endkarte. Bausteine in `NewsParts.tsx`: `vis`, `grow`, `Emo` (Emoji), `Frage` (Schlussfrage; Look: A5), `BigNum` (Karte mit großer Zahl).
   - **Hintergründe** (`bg(t)` gibt je Zeit einen zurück, Wechsel am Themenwechsel, 2 pro Video): `boerse`, `skyline` (in ShellNews), `notenbank` (Zinsen/Fed/EZB), `parkett` (Bulle & Bär, Dax), `handelssaal` (Kursbildschirme, Tagesüberblick), `bankenviertel` (Banken/Deutschland/Deals), `strasse` (Börsenstraße), `krypto` (Bitcoin). Zeichnungen in `NewsBgs.tsx`, Vorschau `src/entries/goatnews_bgtest.tsx` (Bild `out/goatnews/bgs/alle.jpg`). `introEnd` = erstes Wort nach dem Hook-Satz. Zahlen in Karten nur echte Kurse, sonst „schematisch“.
   - Wortanker mit `at("Wort", n)`. **Doppelte Wörter beachten:** „Der/der“, „Und/und“, „Wegen/wegen“ zählen gemeinsam, dann den richtigen Index n nehmen. Der häufigste Fehler: falscher Anker, dann überlappen Szenen.
   - Pro Szene `vis(f, a, b)` mit 2–3 Elementen (Head, Chip, Glass + Kurve, Emoji). Gesamthöhe ≤ 480 px, Überschriften ≤ ~9 Zeichen bei Größe 110.
   - **Keine Flaggen-Emojis** (Chrome zeigt nur „US“/„KR“). Stattdessen 🌏 🦅 🏛️ oder Text-Chips.
   - Das erste Bild ist die LIVE-Intro-Karte (`introLines` mit `f < 2 ? 1 : pop(...)`, große Zahl). Dazu `dateLabel`, kurze Fußzeile mit Quellen, `nums` für Untertitel-Zahlen. Keine „…“-Platzhalter in Karten.
   - Einstieg `src/entries/goatnews_tN.tsx` (von t8 kopieren, T8 → TN, t8 → tN).
5. **Ton:** gemeinsames Skript `python scripts/goatnews/audio_news.py tN`. Dafür im `CFG`-Block einen Eintrag `"tN"` anlegen: `cuts` (Wortanker der Szenenwechsel → Whoosh), `hits` (Wort, Index, Sound, Länge, dB, Ding ja/nein), `t1` (Musikwechsel-Wort), `order` (`hell` = erst hell dann gespannt, `dunkel` = umgekehrt). Schreibt auch `tN_extra.json` (vor dem Rendern ausführen!). Musikpegel steht seit 29.11. auf `db(-11.5)` (Ali: leiser); Abstand-Ziel 13–16 dB.
   - Ein schon eingeplantes Video ersetzen: neu muxen, pushen und in `updateScheduledPost` die **Commit-URL** (`raw.githubusercontent.com/…/<commit>/tradinggoat/…`) nehmen, nicht `main` – die `main`-Adresse ist ein paar Minuten zwischengespeichert, dann holt Metricool die alte Datei. Musik (A3; bisher Mixkit 72/79): gespannt bis zum Wendepunkt, dann aufbauend (hell).
6. **Rendern**
   - `export TEMP=C:/Users/Alika/AppData/Local/Temp/remotion-tmp TMP=…`
   - `node scripts/goatnews/r.mjs src/entries/goatnews_tN.tsx GoatTN render out/goatnews/tN/stumm.mp4`
   - `ffmpeg -i stumm.mp4 -i mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -shortest goat_tN_jones.mp4`
   - Standbilder zum Testen: `r.mjs … still out/goatnews/tN/s_ 20,80,140 0.4`
7. **Prüfen:** Messwerte prüft Ali (A1; Lautheit, Musikabstand, Sprach-Erkennung, Länge, fps, Format).
   - Sekundenbogen `fps=1,scale=180:320,tile=8x4` **ansehen**: Szenen überlappen? Text abgeschnitten? Goat mittig?
8. **Schicken:** `SendUserFile` (Video).
9. **Hochladen**
   - `C:\Users\Alika\repos\warum-du-so-denkst-videos`: `git pull --rebase`, Datei nach `tradinggoat/<slug>/video.mp4`, `git add --sparse …`, Commit, Push.
   - Prüfen, dass die Raw-URL HTTP 200 liefert: `https://raw.githubusercontent.com/alikadhim0209-bot/warum-du-so-denkst-videos/main/tradinggoat/<slug>/video.mp4`
   - `createScheduledPost` mit Clickbait-Titeln, Caption mit Quellen, „Keine Anlageberatung“ und 5 Hashtags (#tradinggoat …).
   - Uhrzeit: was Ali sagt. „Jetzt“ = in ~10 min, mehrere Videos = 3 Std. Abstand. Ohne Uhrzeit: `getBestTimeToPostByNetwork` (TikTok) und die stärksten Stunden nehmen; Trading.Goat nur 12 / 17 / 20 Uhr. YouTube: `type short`, Kategorie `NEWS_POLITICS`, Titel mit `#shorts`; Instagram `REEL`. Nach Mitternacht heißt „morgen 9 Uhr“ der heutige Morgen; das kurz sagen.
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

## Sicherung
- Kopie dieser Anleitung liegt im Repo `warum-du-so-denkst-videos` unter `skills-backup/goat-news/SKILL.md`. Nach jeder Änderung an dieser Datei dorthin kopieren, committen und pushen. Das Repo ist ein Sparse-Checkout: Ordner vorher mit `mkdir -p skills-backup/goat-news` anlegen und mit `git add --sparse` hinzufügen.

## Format „Finanz-Frage“ (zwei Goats, ab 29.11.2026)
- Weißer Frage-Goat links (Look `weiss`, ohne Brille, blauer Anzug, ohne Mikro, Stimme ElevenLabs **Lars – Content Creator** `raYPS0b2ZPlIzZWkcD0G`), Trading Goat rechts erklärt (KonradKlar, A3). Kurz: 3 Fragen, 3 Antworten, Länge nach Inhalt (A2).
- **Baukasten (so bauen, nicht von Hand):**
  1. Folge in `scripts/goatnews/ff_specs.py` als Daten eintragen (`hook`, `caption`, `tags`, `lines` Q/A, `title`, `emo`, `bg`, `footer`, `nums`, `scenes` mit `ttl/tag/card/big/emo/kurs/row` und Wortankern `"Wort"`/`"Wort#n"`). `python scripts/goatnews/ff_specs.py` prüft alle Anker und schreibt `tN.json` + `ff/tN.json`.
  2. Stimmen: je Folge **eine** Lars-Aufnahme (die 3 Fragen) und **eine** KonradKlar-Aufnahme (die 3 Antworten), Zeilen mit `[long pause]` getrennt, Tags Q `[curious]`/`[surprised]`, A `[confident]`/`[serious]`. Alle Folgen gleichzeitig starten (Flow `hBlxN87TwPWlSW671x9r`). MP3s nach `out/goatnews/tN/q_raw.mp3` und `a_raw.mp3`, dann `python scripts/goatnews/split_takes.py tN q_raw.mp3 a_raw.mp3` (prüfen: Sekunden pro Wort ähnlich).
  3. Einstieg `src/entries/goatnews_tN.tsx` (Vorlage: t14, nutzt `FF.tsx` `makeFF`).
  4. `bash scripts/goatnews/ff_build.sh tN …` baut alles (vo_duo, lipsync, Ton aus der Beschreibung, Render, Mux, Bogen) und meldet Länge, Musikabstand, Spracherkennung. Danach Bögen ansehen.
- Folgen t12 (Leerverkauf), t14–t27 (ETF, Dividende, Zinseszins, Inflation, Crash/Bärenmarkt, Stop-Loss, Dax, Hebel, Börsenwert, Aktiensplit, KGV, Zinsen & Aktien, Börsengang, Cost-Average) gibt es schon – Themen nicht doppeln.
- Hochladen: YouTube-Kategorie `EDUCATION`, Titel = `hook` + ` #shorts`, Caption = `caption` + „Keine Anlageberatung.“ + Hashtags aus `tags`. Uhrzeiten: nur **12 / 17 / 20 Uhr**.

## Format „Finanz-Story“ (ein Goat erzählt eine Mini-Geschichte, ab 06.12.2026)

Ali 06.12.2026: Finanzdinge erklären, Aufbau wie bei /stickman-story, Stil wie beim Goat (nur Text und Videoaufbau neu), mit Hook, damit niemand skippt.

**Auslöser:** „erklär Finanzdinge“, „Finanz-Story“, „so wie das Ponzi-Video“, „mach N solche Videos“.

### Regeln
- **Stil bleibt Goat-News-Look** (ShellNews: LIVE-Intro, Studio, Glas-Karten, Goat mittig, Untertitel A2). Nur Text und Aufbau sind neu. Kopfzeile zeigt „BÖRSENNEWS Finanz-Story“.
- **Länge:** nach Geschichte (A2). Dazu ca. 3 s Nachlauf mit Endkarte; spricht der Goat dort eine Endfrage, nur nach Alis Ja (A5). Kein stummer Abspann.
- **Ein echtes Ereignis erklärt einen Finanzbegriff.** Der Begriff oder der Name fällt erst im letzten Satz.
- **Text-Aufbau (Erzähl-Bauplan aus stickman-story, `references/30_erzaehl_bauplan_dashcam_bruecke.md`, verkürzt):**
  1. Hook = die Tat oder das absurde Ergebnis mit Zahl, Präsens, 2–3 kurze Sätze (≤ 5 s). Kein „Wusstest du“.
  2. Die eine Regel, die alles erklärt (ein Satz).
  3. Steigerung, mit „Denn / Deshalb / Aber / Also“ verbunden, nie „und dann“. Genau ein Mal „du/dein/dir“ in der Mitte.
  4. Wende mit „Dann …“ (Hintergrund und Musik wechseln dort, Feld `turn`).
  5. Auflösung in 2–3 immer kürzeren Sätzen.
  6. Schlusssatz nennt Namen/Begriff („Das nennt man einen Bank Run.“). Endfrage danach nur nach Alis Ja (A5).
- **Nachlauf:** Endkarte „Keine Anlageberatung / Trading.Goat“ (nur Schrift, A3). Nur nach Alis Ja (A5): Goat spricht die Endfrage, zugleich als Schrift mit „💬 Schreib's in die Kommentare“.
- **Abo-Knopf nur nach Alis Ja (A5)**, dann am Ende im Nachlauf, nie in der Steigerung. Feld `abo` auf den Nachlauf legen; ohne Ja leer lassen.
- **Stimme:** KonradKlar (A3, `eleven_v4`, 1 Take). Tags: Hook `[excited]`/`[surprised]`, Regel `[confident]`, Wende `[serious]`, Schluss `[calm]`. Die ersten 6 Videos direkt mit ElevenLabs (Ali); sonst beim ersten Video eines neuen Themas erst Gratis-Stimme zeigen.
- **Fakten:** jede Zahl mit Quelle prüfen (WebSearch), bei Streit die vorsichtige Fassung nehmen (Ponzi: Quellen nennen 45 oder 90 Tage, genommen 90). Tageskurse mit Stand in Karte und Fußzeile. Schwierige Namen für die Stimme lautschriftlich ins Skript („Laslo Hanjetz“) und über `nums` richtig anzeigen.
- **Einplanen:** 3 pro Tag um **12, 17, 20 Uhr**, YouTube `EDUCATION`, Titel + ` #shorts`, Caption = Titel + Erklärung + „Vereinfachte Erklärung. Keine Anlageberatung.“ + 5 Hashtags, erster Kommentar (`pin`) als `firstCommentText`.

### Baukasten (so bauen, nicht von Hand)
1. Skript nach `scripts/goatnews/tN.txt` (ohne Tags, Zahlen als Wörter).
2. Folge in `scripts/goatnews/story_specs.py` eintragen: `slug, title, caption, pin, tags, label, introDate, ticker, intro` (2–3 Zeilen, erste ohne Anker), `introEnd` (erstes Wort nach dem Hook = Anker der ersten Szene), `bg` (zwei Hintergründe), `turn`, `footer`, `nums`, `abo`, `frage`, `scenes`. Je Szene `S(Anker, Pose, Zoom, …)` mit `E(Emoji)`, `T(Titel, Anker, size, col)`, `G(Schild, Anker, up=True grün / False rot / "ink" schwarz)`, `BIG(Titel, Zahl, Unterzeile, Anker)`, `CARD(Titel, Text, Anker)`. Anker = `"Wort"` oder `"Wort#n"` (n-tes Vorkommen; „Das/das“, „Die/die“, „Der/der“ zählen zusammen).
3. Stimme: `creative_generate_speech` (erste ohne `flow_id`, die übrigen mit der zurückgegebenen; der alte Flow `hBlxN87TwPWlSW671x9r` meldet „no access“), `creative_get_flow_run_status`, MP3 per curl nach `out/goatnews/tN/jones_raw.mp3`, dann
   `ffmpeg -i jones_raw.mp3 -af "silenceremove=start_periods=1:start_threshold=-40dB:stop_periods=-1:stop_duration=0.22:stop_threshold=-40dB,atempo=1.12,adelay=150:all=1" -ar 48000 -ac 1 vo.wav` und `python scripts/goatnews/lipsync.py tN`.
4. `python scripts/goatnews/story_specs.py` schreibt `src/videos/goatnews/story/tN.json` + Einstieg `src/entries/goatnews_tN.tsx`, setzt den 3-s-Nachlauf und prüft alle Anker (Reihenfolge, Anker in der richtigen Szene).
5. `bash scripts/goatnews/story_build.sh tN …` (Ton aus der Beschreibung über `audio_news.py`/`from_story`, Render, Mux, Sekundenbogen `bogen_jones.jpg`). Ergebnis `out/goatnews/tN/goat_tN_jones.mp4`. Sechs Videos dauern zusammen einige Minuten: im Hintergrund starten.
6. Bögen ansehen. Rahmen: `src/videos/goatnews/Story.tsx` (passt Schriftgrößen selbst an die Breite an).
7. Hochladen wie sonst (`tradinggoat/<slug>/video.mp4`, Commit-URL), `createScheduledPost`.

### Lehren (06.12.2026)
- Eine Intro-Zeile, deren Anker kurz vor `introEnd` liegt, ist nur eine halbe Sekunde zu sehen: Hook auf 2 Zeilen verteilen.
- Hintergrund `handelssaal` hat oben eine Kursleiste; kleine graue Titel sind dort schlecht lesbar. Für Schluss-Szenen `strasse`, `parkett` oder `notenbank` nehmen.
- Ohne Nachlauf bleibt die Endkarte unter 1 s; deshalb `duration` = letztes Wort + 3 s (macht `story_specs.py`). Seit 07.12. ist die Endfrage Teil der Stimme: Nachlauf beim nächsten Video so kürzen, dass sie bis zum Ende läuft.

### Schon gemacht (Themen nicht doppeln)
| Folge | Thema | Begriff | Titel | geplant |
|---|---|---|---|---|
| t28 | Charles Ponzi, Boston 1920 | Ponzi-/Schneeballsystem | Er zahlte WIRKLICH 50 % Gewinn 😳 … bis einer nachrechnete | Mo 07.12. 12:00 |
| t33 | Laszlo Hanyecz, 10.000 BTC für 2 Pizzen | Preis = was der Nächste zahlt | 2 Pizzen für 10.000 BITCOIN 🍕 Was sie heute wert wären | Mo 07.12. 17:00 |
| t30 | Silicon Valley Bank 2023 | Bank Run | 42 Milliarden an EINEM Tag weg 😳 So stirbt eine Bank | Mo 07.12. 20:00 |
| t31 | GameStop Januar 2021 | Short Squeeze | Von 20 auf 483 Dollar in 3 WOCHEN 🚀 Wer dafür zahlen musste | Di 08.12. 12:00 |
| t32 | Jordan Belfort, Stratton Oakmont | Pump and Dump | Er versprach die CHANCE deines Lebens 📞 Die Masche dahinter | Di 08.12. 17:00 |
| t29 | Tulpenmanie 1637 | Spekulationsblase | Eine Zwiebel so TEUER wie ein Haus 🌷 … dann kam kein Käufer | Di 08.12. 20:00 |

Kosten: rund 400–460 Credits je Video (06.12.: 2.620 für sechs).
Ideen für weitere Folgen: Nick Leeson/Barings (ein Händler, eine Bank), LTCM, Soros und das Pfund 1992, Schwarzer Donnerstag 1929, Wirecard, FTX, Hyperinflation 1923.
