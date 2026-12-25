# aceleben01 – Upload-Paket v1

Stand 25.12.2026 · zu `skript_v1.md` (133 Sätze) und `BAUPLAN.md` (40 Szenen) · Kanal Ani.Verse · Stil 3 „Tusche Plus“

Geschrieben ohne Code-Paket und ohne fertigen Film. Es ist nichts gerendert, nichts eingeplant, nichts hochgeladen. Alles, was nur aus den Heften abgeleitet ist, trägt den Vermerk „(am Code prüfen)“.

Grundlage: `alis-zusatzregeln.md` Abschnitt 3, `START_HIER.md`, Heft 03 (Abschnitte 4, 6.3, 9.1, 10.3, 11, 12, 17), Katalog (Heft 02), `tonliste.md`, `stimme_bloecke.md`, `figuren_neu.md`, `orte_neu.md`.

Unabhängig geprüft und berichtigt am 25.12.2026. Was sich geändert hat, steht in Abschnitt 8.

## 0. Was feststeht, was Ali noch entscheidet, was noch fehlt

**Steht fest (Alis Ansage und das abgenommene Skript):**

- Drei Teile, jeder höchstens 3 Minuten. Schnitt nach Satz 44 und nach Satz 88. Der Wortlaut bleibt.
- Die drei Teile am selben Tag, über den Tag verteilt. Danach das lange Video auf TikTok und YouTube.
- Titel als Frage, die das Ende nicht verrät. Beschreibung mit den Hashtags zuerst. Erster Kommentar als Text.
- YouTube bekommt ein eigenes Thumbnail im selben Stil, aus Code gerendert. Ali sieht es vor dem Upload.
- Keine Endfrage und kein Abo-Knopf im Film ohne Alis Ja.
- Nichts einplanen und nichts hochladen ohne Alis Ja.

**Nur Vorschlag, wartet auf Alis Ja (Fragen in Abschnitt 6):**

- Auf welchen Kanälen die drei Teile laufen, die Uhrzeiten, der Tag für das lange Video.
- Die Einblendung „Teil 1/3“.
- Welcher Titel je Upload. In die fertigen Texte ist immer Variante 1 eingesetzt.
- Die Hashtags und der Fan-Hinweis.
- Welcher Thumbnail-Entwurf.
- Die Frage an die Zuschauer im ersten Kommentar.
- Dass Teil 1 und Teil 2 ohne Schleife enden.

**Geprüft (nur gelesen, am 25.12.2026):**

- Metricool: Für die Marke Ani.Verse sind TikTok, Instagram und YouTube eingetragen. Die Zeitzone der Marke ist Europe/Berlin. Die besten Zeiten stehen in 5.1.

**Fehlt noch (geht erst mit Code oder fertigem Film):**

- Echte Längen der Teile und echte Kapitel-Zeiten (kommen aus `daten/zeiten.json` nach der echten Stimme).
- Lage und Länge der Übergänge an den zwei Schnittstellen (siehe 1.3).
- Die gerenderten Thumbnails.
- Was die YouTube-App am Handy bei einem hochkanten langen Video als Thumbnail zeigt (siehe 4.1).

**Wichtigster Hinweis:** Die Länge ist knapp. Nach dem Takt des Vorbilds (ruffyleben01: 204 Sätze in 13:15 min = 3,9 s je Satz) liegt jeder Teil bei etwa 2:52 bis 2:56 min. Das Limit ist 3:00. Siehe 1.2.

---

## 1. Schnittplan

### 1.1 Die drei Teile

| Teil | Sätze | Abschnitte | Szenen | Erster Satz | Letzter Satz |
|---|---|---|---|---|---|
| 1/3 | 1–44 (44 Sätze, 373 Wörter) | A, B, C | A01–C06 | 1 „Du bist zehn Jahre alt und stellst jedem Fremden dieselbe Frage.“ | 44 „Du willst einen Namen, der lauter ist als der deines Vaters.“ |
| 2/3 | 45–88 (44 Sätze, 366 Wörter) | D, E, F | D01–F04 | 45 „Du gründest deine eigene Bande, die Spade-Piraten.“ | 88 „Es ist die Entscheidung, die alles zerstört.“ |
| 3/3 | 89–133 (45 Sätze, 360 Wörter) | G, H, I | G01–I07 | 89 „Du jagst Teach über das halbe Meer.“ | 133 „Und angefangen hat das alles mit einem Jungen, der jedem Fremden dieselbe Frage stellte.“ |

Der Wortlaut bleibt, wie er ist.

### 1.2 Geschätzte Länge

Zwei Rechenwege. Die Wahrheit liegt dazwischen und steht erst nach der echten Stimme fest.

| Teil | Untere Schätzung (3,3 Wörter je Sekunde + 0,5 s Pause je Satz) | Obere Schätzung (Takt des Vorbilds, 3,9 s je Satz) |
|---|---|---|
| 1/3 | ca. 2:15 | ca. 2:52 |
| 2/3 | ca. 2:13 | ca. 2:52 |
| 3/3 | ca. 2:12 | ca. 2:56 (45 Sätze, dazu der Nachlauf am Ende) |
| Langes Video | ca. 6:40 | ca. 8:40 |

- `stimme_bloecke.md` rechnet die untere Schätzung mit 0,35 s Pause je Satz und kommt auf 2:08, 2:06 und 2:05. Die obere Schätzung ist in beiden Dateien gleich.
- **Ziel je Teil: höchstens 2:55.** Harte Grenze 2:59. Alis Regel sagt „maximal 3 Minuten“. Dazu kommt: YouTube führt ein hochkantes Video nur bis 3 Minuten als Short. (Über eine Web-Suche am 25.12.2026 bestätigt. Die Hilfeseite von YouTube war von hier nicht erreichbar. Vor dem Upload noch einmal prüfen.)
- **Teil 3 ist der kritische Teil.** Er hat die meisten Sätze, die stillen Stellen (I03, I04) und den Nachlauf.
- **Sofort nach der echten Stimme messen:** `satz(45).start`, `satz(89).start − satz(45).start`, Filmende − `satz(89).start`.
- **Ist ein Teil zu lang:** zuerst die Pausen zwischen den Blöcken in diesem Teil ans untere Ende legen (0,2 s statt 0,5 s). Dann echte Aussetzer in der Stimme ab ca. 0,75 s kürzen (Heft 03, Abschnitt 9.1). Nie stauchen, nie schneller abspielen, nie den Wortlaut ändern. Reicht das nicht, entscheidet Ali (siehe Frage 7).

### 1.3 Wo genau geschnitten wird

- Eine Szene läuft von `satz(von).start` bis `satz(bis + 1).start` (Heft 03, Abschnitt 4). Die Pause nach Satz 44 gehört also noch zu C06, die Pause nach Satz 88 noch zu F04.
- **Schnitt 1:** am Startbild von D01 (= `satz(45).start`). **Schnitt 2:** am Startbild von G01 (= `satz(89).start`). Die Bildnummern stehen in `window.film` (Szenen mit Start- und Endbild). (am Code prüfen)
- Beide Stellen sind Satzpause und Szenengrenze zugleich. So verlangt es Alis Regel.
- **Achtung Übergang:** An beiden Schnittstellen liegt im langen Film ein Übergang. D01 kommt mit `vordergrund welle`, G01 mit `vordergrund blasen`. Der Motor mischt dafür die Nachbarszene mit hinein (Heft 03, Abschnitt 4). Ein Kurzteil darf nicht mitten in so einem Wisch enden oder anfangen. Die Kurzteile laufen darum ohne diesen Übergang.
- **Das Problem am Ende von Teil 1 und Teil 2:** `tonliste.md` rechnet mit einem Übergang von 0,9 s, der 0,45 s vor der Szenengrenze beginnt. `stimme_bloecke.md` plant nach Satz 44 und nach Satz 88 eine Pause von 0,5 s. Endet der Kurzteil vor dem Übergang, bleiben nach dem letzten Wort nur etwa 0,05 s. Der Ausklang braucht aber 0,5 s (0,1 s für das Wort, 0,4 s für Musik und Geräusche). Alle drei Zahlen sind abgeleitet. (am Code prüfen)
- **Das Problem am Anfang von Teil 2 und Teil 3:** Satz 45 und Satz 89 beginnen genau an der Szenengrenze. Reicht der Übergang in die neue Szene hinein, darf der Kurzteil nicht erst nach dem Übergang beginnen. Sonst fehlt der Anfang des ersten Satzes. Der Kurzteil beginnt immer genau bei `satz(45).start` und bei `satz(89).start`.
- **Lösung (Empfehlung):** vier kurze Stücke eigens für die Kurzteile rendern, ohne Übergang: das Ende von C06, das Ende von F04, den Anfang von D01, den Anfang von G01. Dann läuft C06 rein bis `satz(45).start` und F04 rein bis `satz(89).start`. Teil 2 und Teil 3 beginnen mit einem reinen Bild der neuen Szene. Wie man den Übergang beim Rendern weglässt, steht nur im Code. Vielleicht reicht `o=nur:C` und `o=nur:D`, weil dann die Nachbarszene fehlt. Dabei darf kein Schwarzbild entstehen. (am Code prüfen)
- **Dazu die Pause:** Nach Satz 44 und nach Satz 88 bleiben mindestens 0,5 s Pause, besser etwa 1,0 s. So schlägt es `tonliste.md` vor (Offene Punkte, Nr. 5). `stimme_bloecke.md` nennt bisher 0,5 s. Stimme, Schnitt und Ton legen den Wert gemeinsam fest, bevor die echte Stimme aufgenommen wird. Die halbe Sekunde mehr zählt zur Länge von Teil 1 und Teil 2.
- **Notweg, wenn die Enden nicht neu gerendert werden:** Teil 1 und Teil 2 enden ein Bild, bevor der Übergang beginnt. Das geht nur mit der langen Pause (etwa 1,0 s). Sonst wird der Ausklang abgeschnitten. Für die Anfänge von Teil 2 und Teil 3 gibt es keinen Notweg.
- Wie lang ein Übergang ist und ob er vor, auf oder nach der Szenengrenze liegt, steht nur im Code. (am Code prüfen)
- **Stückgrenzen passend legen:** Gerendert wird in Stücken von ca. 600 Bildern (Heft 03, Abschnitt 11). Zwei Stückgrenzen genau auf die beiden Schnittbilder legen. Dann lassen sich die Teile ohne neues Kodieren aus den Stücken zusammenhängen (`ffmpeg -f concat … -c copy`). Die vier Stücke ohne Übergang bekommen eigene Namen und ersetzen im Kurzteil das Stück des langen Films.
- **Erstes Bild jedes Teils:** zeigt sofort Inhalt, gesprochen wird ab Sekunde 0. Kein Schwarzbild (Heft 03, Abschnitt 12).
- **Ton:** Jeder Teil bekommt einen eigenen Anfang und ein eigenes Ende (so auch `tonliste.md`, „Für die drei geschnittenen Teile“). Die Musik beginnt bei Sekunde 0, weil an jeder Aktgrenze ein neues Stück anfängt. Der Übergangs-Ton von D01 und G01 entfällt in den Kurzteilen. Teil 1 und Teil 2: Das letzte Wort klingt mindestens 0,1 s nach, Musik und Geräusche klingen in 0,4 s aus. Teil 3 endet wie der lange Film: Nachlauf, Atmo und Schlusston laufen durch, es wird nicht auf null ausgeblendet. Blenden mindestens 30 ms. Jeder Teil für sich auf −14 LUFS, Spitzen höchstens −1 dBFS. Gemischt wird auf dem PC.
- **Format je Datei:** 1080 × 1920, 30 Bilder je Sekunde, mindestens 16 Mbit/s.

### 1.4 Einblendung „Teil 1/3“

Die Hefte kennen keine Einblendung für Teile. Sie regeln nur: Schrift im sicheren Bereich (y 300–1400, x 105–885, rechts 195 px frei), nie auf einem Gesicht, das Markenzeichen nie als Einblendung. Daraus dieser Vorschlag:

- Text: „Teil 1/3“, „Teil 2/3“, „Teil 3/3“.
- Nur in den drei Kurzteilen. Das lange Video bleibt ohne.
- Ort: oben links, x ab 105, y 300–372. Schrift wie die Untertitel: weiß, dicke schwarze Kontur, die Ziffer vor dem Schrägstrich rot. Höhe ca. 60 px, also kleiner als die Untertitel (86 px).
- Dauer: die ersten 3 Sekunden jedes Teils, dann weg. Kommt mit kleinem Ruck wie ein Untertitel-Wort, kein Gleiten.
- Darf in diesen 3 Sekunden nicht mit dem Untertitel zusammenstoßen. Die Untertitel-Lage „oben“ reicht von y 300 bis 550. A01, D01 und G01 haben `ut: 'auto'`. Liegt der Untertitel dort oben, rutscht die Einblendung auf y 570–640. (am Code prüfen)
- Darf auf keinem Gesicht liegen. Am Einzelbild prüfen.
- Die Einblendung wird erst beim Schneiden über den Teil gelegt. Der Film-Render bleibt unverändert. Schrift möglichst aus dem Code der Untertitel erzeugen, damit sie gleich aussieht. (am Code prüfen)

### 1.5 Was am Ende jedes Teils zu sehen ist

| Teil | Letzte Szene | Letztes Bild | Letzter Satz (macht neugierig) |
|---|---|---|---|
| 1/3 | C06, Offenes Meer, Tag | Ace (17, ohne Hut) im kleinen Boot, Blick zum Horizont, am Himmel Rogers Wolkenschatten | „Du willst einen Namen, der lauter ist als der deines Vaters.“ |
| 2/3 | F04, Offenes Meer, Abend | Aces Feuer-Boot klein auf dem Meer, vorn Sturmwolken, ferne Blitze | „Es ist die Entscheidung, die alles zerstört.“ |
| 3/3 | I07, Stadt am Berg, Abend | Startbild wie A01: Ace als Kind vor den Fremden, das Rohr über der Schulter. Danach der Nachlauf. | „Und angefangen hat das alles mit einem Jungen, der jedem Fremden dieselbe Frage stellte.“ |

- Das Bild bleibt nach dem letzten Wort noch mindestens 0,5 s stehen und lebt weiter (Wellen, Segel, Blitze). Kein Standbild, kein Schwarzbild. Das geht nur mit der Lösung aus 1.3.
- Kein gesprochener Aufruf, keine Endfrage, kein Abo-Knopf.
- **Loop:** Nur das lange Video läuft sauber im Kreis (I07 = A01). Teil 1 und Teil 2 enden offen und springen am Ende hart auf ihr erstes Bild zurück. Teil 3 endet auf dem ersten Bild von Teil 1. Das passt gut, es schickt den Zuschauer zurück zu Teil 1.
- Heft 03 sagt „Loop immer“. Bei Teil 1 und Teil 2 geht das nicht, ohne den Film zu ändern. Darum ist das eine Frage an Ali (Frage 9). `tonliste.md` stellt dieselbe Frage.

### 1.6 Dateinamen (Vorschlag)

- `aceleben01_lang_v1.mp4`
- `aceleben01_teil1_v1.mp4`, `aceleben01_teil2_v1.mp4`, `aceleben01_teil3_v1.mp4`
- `aceleben01_thumb_yt_1_quer_v1.png` und `aceleben01_thumb_yt_1_hoch_v1.png` (und `_2_`, `_3_`)

Neue Fassung = neuer Name (`_v2`). Nichts überschreiben.

---

## 2. Texte für die drei Teile

Allgemein:

- Uhrzeiten in den Kommentaren folgen dem Tagesplan in Abschnitt 5. Wählt Ali andere Zeiten, hier anpassen. Das gilt auch für „kommt morgen“ beim langen Video (Frage 3).
- Die Frage an die Zuschauer am Ende des Kommentars zu Teil 3 und zum langen Video hängt an Frage 6. Sagt Ali nein, den letzten Satz streichen.
- **Länge der Titel:** Die Frage hat höchstens etwa 60 Zeichen. Sie steht vorn. Der Zusatz hinter dem Strich steht hinten. Wird der Titel am Handy abgeschnitten, fehlt nur der Zusatz. YouTube erlaubt 100 Zeichen, zeigt am Handy aber nur etwa zwei Zeilen. (Richtwert, nicht nachgemessen.)
- TikTok und Instagram haben kein eigenes Titelfeld. Dort steht die Titel-Frage als erste Zeile nach den Hashtags.
- Je Upload höchstens fünf Hashtags. So bleibt die Frage in der Vorschau sichtbar.
- Kein Hashtag, kein Titel, kein Text und kein Kapitelname verrät das Ende: kein Wort zu Aces Tod, kein Sabo am Schluss, kein Marineford, kein Gerüst.
- Titelbild der Kurzteile: Bei TikTok und Instagram wählt man ein Bild aus dem Video. Ob YouTube Shorts über Metricool ein eigenes Titelbild annimmt, ist nicht geprüft. (am Konto prüfen)
- Die Hashtags sind ein Vorschlag. Mit den Hashtags der Ruffy-Uploads abgleichen (die liegen hier nicht vor).
- Der Fan-Hinweis in der YouTube-Beschreibung ist ein Vorschlag. Hat Ali einen festen Text, den nehmen.
- Erster Kommentar: Wo Metricool ihn nicht selbst setzt, direkt nach dem Upload von Hand schreiben und anheften.

### 2.1 Teil 1/3 (Sätze 1–44)

**Titel-Varianten (beste zuerst):**

1. Warum stellt ein Zehnjähriger jedem Fremden dieselbe Frage?
2. Warum trägt eine Mutter ihr Kind zwanzig Monate im Bauch?
3. Darf der Sohn des Piratenkönigs überhaupt leben?

Variante 1 ist der zweite Titelvorschlag aus dem Skript. Der erste Titelvorschlag aus dem Skript („Was passiert, wenn du als Sohn des Piratenkönigs geboren wirst?“) bleibt für das lange Video frei, damit nicht zwei Uploads gleich heißen.

**TikTok**

```
#onepiece #ace #portgasdace #ruffy #anime
Warum stellt ein Zehnjähriger jedem Fremden dieselbe Frage?
Aces Leben der Reihe nach, Teil 1 von 3. Teil 2 und Teil 3 kommen heute.
```

Erster Kommentar:

```
Merk dir drei Dinge: den Namen seiner Mutter, Garps Antwort und das Versprechen an Ruffy. In Teil 3 brauchst du alle drei. Teil 2 kommt heute um 12 Uhr.
```

**YouTube Shorts**

Titel:

```
Warum stellt ein Zehnjähriger jedem Fremden dieselbe Frage? | Aces Leben 1/3
```

Beschreibung:

```
#onepiece #ace #anime #portgasdace #ruffy
Aces Leben der Reihe nach, Teil 1 von 3: die Frage, der Berg, drei Brüder.
Teil 2 und Teil 3 kommen heute auf diesem Kanal.
Fan-Video. Alle Figuren sind selbst gezeichnet. One Piece gehört Eiichiro Oda, Shueisha und Toei Animation.
```

Erster Kommentar:

```
Merk dir drei Dinge: den Namen seiner Mutter, Garps Antwort und das Versprechen an Ruffy. In Teil 3 brauchst du alle drei. Teil 2 kommt heute um 12 Uhr.
```

**Instagram Reels**

```
#onepiece #ace #portgasdace #ruffy #anime
Warum stellt ein Zehnjähriger jedem Fremden dieselbe Frage?
Aces Leben der Reihe nach, Teil 1 von 3. Teil 2 und Teil 3 kommen heute.
```

Erster Kommentar:

```
Merk dir drei Dinge: den Namen seiner Mutter, Garps Antwort und das Versprechen an Ruffy. In Teil 3 brauchst du alle drei. Teil 2 kommt heute um 12 Uhr.
```

**Titelbild für den Kurzteil (Cover):** A01, Satz 1, Wort „Fremden“: Ace als Kind vor den drei Männern, das Rohr über der Schulter.

### 2.2 Teil 2/3 (Sätze 45–88)

**Titel-Varianten (beste zuerst):**

1. Warum greift Ace denselben Mann über hundert Mal an?
2. Warum nennt Ace den größten Feind seines Vaters „Vater“?
3. Was passiert, wenn Ace nicht auf Whitebeard hört?

Die frühere Variante 1 („Wie wird der Sohn des Piratenkönigs zum Sohn seines größten Feindes?“) war mit 68 Zeichen zu lang für das Handy und schwer zu lesen. An ihrer Stelle steht jetzt Variante 2. Die neue Variante 1 ist die gekürzte frühere Variante 2.

**TikTok**

```
#onepiece #ace #feuerfaust #whitebeard #anime
Warum greift Ace denselben Mann über hundert Mal an?
Aces Leben der Reihe nach, Teil 2 von 3. Teil 1 ist auf dem Profil, Teil 3 kommt heute Abend.
```

Erster Kommentar:

```
Über hundert Angriffe. Und jedes Mal fischen sie ihn wieder aus dem Meer. Teil 1 ist auf dem Profil. Teil 3 kommt heute um 18 Uhr.
```

**YouTube Shorts**

Titel:

```
Warum greift Ace denselben Mann über hundert Mal an? | Aces Leben 2/3
```

Beschreibung:

```
#onepiece #ace #anime #feuerfaust #whitebeard
Aces Leben der Reihe nach, Teil 2 von 3: Feuerfaust, ein Vater, der Verräter.
Teil 1 ist schon auf diesem Kanal. Teil 3 kommt heute Abend.
Fan-Video. Alle Figuren sind selbst gezeichnet. One Piece gehört Eiichiro Oda, Shueisha und Toei Animation.
```

Erster Kommentar:

```
Über hundert Angriffe. Und jedes Mal fischen sie ihn wieder aus dem Meer. Teil 1 ist auf dem Kanal. Teil 3 kommt heute um 18 Uhr.
```

**Instagram Reels**

```
#onepiece #ace #feuerfaust #whitebeard #anime
Warum greift Ace denselben Mann über hundert Mal an?
Aces Leben der Reihe nach, Teil 2 von 3. Teil 1 ist auf dem Profil, Teil 3 kommt heute Abend.
```

Erster Kommentar:

```
Über hundert Angriffe. Und jedes Mal fischen sie ihn wieder aus dem Meer. Teil 1 ist auf dem Profil. Teil 3 kommt heute um 18 Uhr.
```

**Titelbild für den Kurzteil (Cover):** D01, Satz 46, nach dem Wort „Frucht“: Ace groß im Bild, seine Hand wird zur Flamme. Nicht die Totale mit der Feuersäule bei „Faust“, dort ist Ace zu klein.

### 2.3 Teil 3/3 (Sätze 89–133)

**Titel-Varianten (beste zuerst):**

1. Wohin führt der weiße Zettel, den Ace seinem Bruder gibt?
2. Findet Ace die Antwort auf die Frage seines Lebens?
3. Was kostet die eine Entscheidung, die Ace allein trifft?

Keiner der drei Titel nennt den Ort, den Gegner oder den Ausgang.

**TikTok**

```
#onepiece #ace #feuerfaust #ruffy #anime
Wohin führt der weiße Zettel, den Ace seinem Bruder gibt?
Aces Leben der Reihe nach, Teil 3 von 3. Teil 1 und Teil 2 sind auf dem Profil.
```

Erster Kommentar:

```
Teil 1 und Teil 2 findest du auf dem Profil. Das ganze Video am Stück kommt morgen. Wessen Leben sollen wir als Nächstes erzählen?
```

**YouTube Shorts**

Titel:

```
Wohin führt der weiße Zettel, den Ace seinem Bruder gibt? | Aces Leben 3/3
```

Beschreibung:

```
#onepiece #ace #anime #feuerfaust #ruffy
Aces Leben der Reihe nach, Teil 3 von 3: der Zettel, der Name, die Antwort.
Teil 1 und Teil 2 sind schon auf diesem Kanal. Das ganze Video am Stück kommt morgen.
Fan-Video. Alle Figuren sind selbst gezeichnet. One Piece gehört Eiichiro Oda, Shueisha und Toei Animation.
```

Erster Kommentar:

```
Teil 1 und Teil 2 findest du auf dem Kanal. Das ganze Video am Stück kommt morgen. Wessen Leben sollen wir als Nächstes erzählen?
```

**Instagram Reels**

```
#onepiece #ace #feuerfaust #ruffy #anime
Wohin führt der weiße Zettel, den Ace seinem Bruder gibt?
Aces Leben der Reihe nach, Teil 3 von 3. Teil 1 und Teil 2 sind auf dem Profil.
```

Erster Kommentar:

```
Teil 1 und Teil 2 findest du auf dem Profil. Wessen Leben sollen wir als Nächstes erzählen?
```

(Instagram ohne den Satz zum langen Video. Das lange Video läuft laut Ali nur auf TikTok und YouTube.)

**Titelbild für den Kurzteil (Cover):** G02, Satz 90, Wort „Bruder“: Ace und Ruffy grinsen, Faust an Faust. Kein Bild aus H oder I.

---

## 3. Langes Video (TikTok und YouTube)

### 3.1 Titel-Varianten

**YouTube (beste zuerst, alle unter 100 Zeichen):**

1. Was passiert, wenn du als Sohn des Piratenkönigs geboren wirst? | Aces ganzes Leben
2. Hätte Ace überhaupt geboren werden sollen? | Sein ganzes Leben der Reihe nach
3. Warum stellt ein Zehnjähriger jedem Fremden dieselbe Frage? | Aces Leben der Reihe nach

Variante 1 passt am besten zum empfohlenen Thumbnail („Das verbotene Kind“). Titel und Bild sagen dann nicht dasselbe, sie ergänzen sich.

- Variante 1 ist der erste Titelvorschlag aus dem abgenommenen Skript. Die Frage hat 63 Zeichen. Am Handy wird wohl nur der Zusatz hinter dem Strich abgeschnitten.
- Variante 3 nur nehmen, wenn Teil 1 nicht dieselbe Frage trägt.

**TikTok (beste zuerst):**

1. Was passiert, wenn du als Sohn des Piratenkönigs geboren wirst?
2. Hätte Ace überhaupt geboren werden sollen?
3. Was wird aus dem Jungen mit der einen Frage?

(Die frühere Variante 3 fragte „Wie endet der Junge …?“. Das Wort „endet“ deutet auf das Ende hin. Darum ist sie ersetzt.)

### 3.2 Beschreibung YouTube

```
#onepiece #ace #anime #portgasdace #feuerfaust
Du bist zehn Jahre alt und stellst jedem Fremden dieselbe Frage. Das ist Aces ganzes Leben, streng der Reihe nach, vom Berg Corvo bis zu der Antwort, die er sein Leben lang sucht.

Kapitel:
0:00 Die Frage
[Zeit] Der Berg
[Zeit] Drei Brüder
[Zeit] Feuerfaust
[Zeit] Ein Vater
[Zeit] Der Verräter
[Zeit] Der Zettel
[Zeit] Der Name
[Zeit] Die Antwort

Fan-Video. Alle Figuren und Orte sind selbst gezeichnet. One Piece gehört Eiichiro Oda, Shueisha und Toei Animation.
```

### 3.3 Kapitel (Abschnitte A bis I)

Die echte Zeit ist `satz(n).start` aus `daten/zeiten.json`, auf die Sekunde abgerundet. Die Zeiten unten sind nur Schätzungen.

| Abschnitt | Kapitel-Name | beginnt mit Satz | untere Schätzung | obere Schätzung |
|---|---|---|---|---|
| A | Die Frage | 1 | 0:00 | 0:00 |
| B | Der Berg | 13 | 0:33 | 0:46 |
| C | Drei Brüder | 29 | 1:25 | 1:49 |
| D | Feuerfaust | 45 | 2:15 | 2:51 |
| E | Ein Vater | 60 | 2:58 | 3:50 |
| F | Der Verräter | 76 | 3:48 | 4:52 |
| G | Der Zettel | 89 | 4:27 | 5:43 |
| H | Der Name (im Skript: „Das Gerüst“) | 102 | 5:03 | 6:33 |
| I | Die Antwort | 117 | 5:48 | 7:32 |

- Die Schätzungen sind neu gerechnet, mit denselben zwei Rechenwegen wie in 1.2 (untere: 3,3 Wörter je Sekunde + 0,5 s je Satz, obere: 3,9 s je Satz).
- YouTube braucht 0:00 als erstes Kapitel, mindestens drei Kapitel, jedes mindestens 10 Sekunden lang. Das ist erfüllt.
- Die Kapitel-Namen sind die Namen aus dem Skript. **Eine Ausnahme: Abschnitt H.** Im Skript heißt er „Das Gerüst“. Das Wort zeigt Fans sofort, wohin die Geschichte führt (Marineford). Kapitel-Namen sieht man schon vor dem Ansehen. Darum heißt das Kapitel in den Upload-Texten „Der Name“ (Satz 106 bis 109: wessen Sohn er ist und warum er den Namen der Mutter trägt). Am Skript ändert das nichts.
- Kein Kapitel-Name verrät das Ende.

### 3.4 Beschreibung TikTok

```
#onepiece #ace #portgasdace #feuerfaust #anime
Was passiert, wenn du als Sohn des Piratenkönigs geboren wirst?
Aces ganzes Leben der Reihe nach, am Stück.
```

Erster Kommentar (TikTok und YouTube):

```
Hier ist alles am Stück. Welche Stelle hat dich am meisten erwischt? Und wessen Leben kommt als Nächstes?
```

### 3.5 Schlagwörter (YouTube, unsichtbar, 264 Zeichen)

```
one piece, ace, portgas d ace, feuerfaust ace, aces leben, ace lebensgeschichte, ace vergangenheit, ace kindheit, one piece deutsch, one piece erklärt, ruffy, sabo, whitebeard, gol d roger, garp, asl brüder, spade piraten, anime deutsch, one piece story, ani.verse
```

„sabo“ darf bleiben: Schlagwörter sieht der Zuschauer nicht, und Sabo kommt schon in Teil 1 als Kind vor. Kein Schlagwort nennt Marineford oder den Ausgang.

### 3.6 Einstellungen (Vorschlag, wie bei den Ruffy-Uploads halten)

- Sprache Deutsch, Kategorie „Film & Animation“, nicht „speziell für Kinder“.
- Das lange Video ist Hochformat (1080 × 1920). YouTube führt es wegen der Länge als normales Video, nicht als Short. Das Thumbnail braucht darum zwei Fassungen, quer und hoch (siehe 4.1).
- TikTok-Titelbild für das lange Video: die Hoch-Fassung des Thumbnails (siehe 4.1), sonst das Startbild aus A01.
- Das lange Video wird etwa 6:40 bis 8:40 lang. Ob das TikTok-Konto über Metricool ein Video dieser Länge annimmt, ist nicht geprüft. (am Konto prüfen)

---

## 4. Thumbnail für YouTube

### 4.1 Format und Regeln

- **Achtung, hochkantes Video:** Das lange Video ist 1080 × 1920 und länger als 3 Minuten. YouTube führt es als normales Video, nicht als Short. Für so ein Video gilt laut YouTube-Hilfe: Die Handy-App zeigt auf der Startseite, bei „Entdecken“ und bei den Abos **nicht** das eigene 16:9-Thumbnail, sondern ein automatisch erzeugtes Bild im Format 4:5. Das eigene 16:9-Thumbnail erscheint weiter neben dem laufenden Video, im Verlauf und am PC und Fernseher. (Über eine Web-Suche am 25.12.2026 gefunden. Die Hilfeseite selbst war von hier nicht erreichbar. Vor dem Upload am Konto prüfen.)
- **Schnellste Prüfung:** Ist das lange Ruffy-Video schon auf YouTube, am Handy nachsehen, welches Bild die Startseite und die Kanalseite dort zeigen.
- **Darum zwei Fassungen von jedem Entwurf:**
  - **Quer:** 1280 × 720 px, 16:9, mindestens 640 px breit. Das ist das Thumbnail-Feld in YouTube Studio. Für PC, Fernseher, Suche am PC und die Liste neben dem Video.
  - **Hoch:** 1080 × 1350 px, 4:5. Dieselben Figuren und derselbe Text, aber neu angeordnet (Figuren gestaffelt, Text oben). Für das Handy und als TikTok-Titelbild. Ob YouTube Studio bei einem hochkanten Video ein 4:5-Bild annimmt und am Handy zeigt, ist nicht geprüft. (am Konto prüfen) Nimmt YouTube es nicht, wählt die App am Handy selbst ein Bild aus dem Film. Das lässt sich dann nicht steuern.
- **Datei:** JPG oder PNG, unter 2 MB. Das ist die sichere Grenze. Am PC erlaubt YouTube inzwischen wohl mehr (nicht geprüft).
- **Rendern, Hoch-Fassung:** im normalen Film-Format 1080 × 1920 rendern und oben und unten beschneiden (y 285 bis 1635). Dafür braucht der Renderer kein anderes Format.
- **Rendern, Quer-Fassung:** größer rendern (2560 × 1440) und sauber verkleinern. Ob `render/render.mjs` ein anderes Bildformat als 1080 × 1920 annimmt, steht nur im Code. (am Code prüfen) Ausweg: Das Motiv in ein Querband in der Bildmitte bauen, in voller Qualität rendern (intern doppelte Größe) und das Band ausschneiden. Das Band ist dann 1080 × 608 px, intern 2160 × 1216. Das reicht für 1280 × 720.
- **Bau:** eigene Testszene, zum Beispiel `szenen/_thumb_yt_1.js`, geladen mit `o=test:thumb_yt_1;ohneut:1`, als Einzelbild mit `--bild N … --aus …png` (Muster aus Heft 03, Abschnitte 4 und 8). (am Code prüfen) Keine vorhandene Datei ändern.
- **Figuren:** nur die vorhandenen Code-Figuren. Kein Bild aus dem Anime, kein One-Piece-Schriftzug, kein Logo.
- **Text:** höchstens drei Wörter, in ein bis zwei Zeilen. Schrift wie die Untertitel: dicke schwarze Kontur, ein Wort farbig betont. Buchstabenhöhe mindestens 110 px bei 720 px Bildhöhe (Quer) und mindestens 130 px bei 1350 px Bildhöhe (Hoch). Schrift möglichst aus dem Code. (am Code prüfen)
- **Frei lassen:** die Ecke unten rechts (dort liegt bei YouTube die Zeitangabe). Kein Gesicht und kein Text in den rechten 20 % der unteren 18 %.
- **Gesicht:** nicht angeschnitten, höchstens ein Drittel der Bildbreite (Quer ca. 420 px, Hoch ca. 360 px). Starkes Gefühl im Gesicht der größten Figur (Alis Regel).
- **Arme natürlich:** jede Hand auf ihrer Körperseite, nichts überkreuzt.
- **Licht nie überstrahlt.** Kräftige Farben, aber keine weißen Flächen.
- **Probe:** die Quer-Fassung auf 320 × 180 und auf 168 × 94 verkleinern, die Hoch-Fassung auf 216 × 270. Sind Gesicht und Wörter noch klar, passt es.
- **Kein Bild von Aces Tod.** Auch nicht: Ace in Ruffys Armen, der verbrennende Zettel, Ace auf dem Gerüst, das Grab, das Gesicht `laecheln_traenen` (das ist das Gesicht aus I04).
- Ali zeigen und auf „passt“ warten.

### 4.2 Entwurf 1 – „Das verbotene Kind“ (Empfehlung)

| | |
|---|---|
| **Bildaufbau quer** | Zwei Alter in einem Bild. Rechts groß der erwachsene Ace, Kopf bis Hüfte, etwa 85 % der Bildhöhe. Links davor, kleiner und weiter vorn, Ace als Kind, Kopf bis Hüfte, etwa 60 % der Bildhöhe. Text oben links über dem Kind. |
| **Bildaufbau hoch** | Der erwachsene Ace groß in der oberen Bildhälfte, Kopf bis Hüfte. Das Kind unten links davor, Kopf bis Hüfte. Text in zwei Zeilen ganz oben, über dem Hut. |
| **Figur 1** | `erstelleAceKind` (`flach2d/figur_acekind_plus.js`), Option `rohr: true`, Gesicht `finster`, Blick zum Zuschauer. Pose wie das Startbild aus A01 (Satz 1): Rohr über der Schulter, die Hand bleibt auf ihrer Seite. |
| **Figur 2** | `erstelleAce` (`flach2d/figur_ace_plus.js`), mit Hut, Gesicht `wut`, `Z.flammen` etwa 0,8: Feuer an Schultern und an einer Faust auf Brusthöhe. Die Faust bleibt auf ihrer Körperseite, nicht vor der Körpermitte. Grund für `wut`: Alis Regel will ein starkes Gefühl im Gesicht. `ernst` ist klein am Handy zu ruhig. Als zweite Probe `ernst` rendern, wenn `wut` zu hart wirkt. |
| **Hintergrund** | Strahlen-Hintergrund O48 (`orte/strahlen.js`, `farbe: 'rot'`). Ruhig, kräftig, lenkt nicht ab. Der Mittelglanz darf nicht überstrahlen. |
| **Farben** | Dunkles Rot hinten, Orange vom Hut (`#f0892b`) und vom Feuer, Hauttöne warm, Haare und Hose fast schwarz. Text weiß, das Wort „KIND“ gelb, schwarze Kontur. |
| **Text** | DAS VERBOTENE KIND (zwei Zeilen: „DAS VERBOTENE“ / „KIND“) |
| **Warum man klickt** | Kind und Erwachsener nebeneinander sagen ohne Worte: das ganze Leben. Den erwachsenen Ace mit Hut und Feuer erkennt jeder Fan sofort. „Verboten“ wirft die Frage auf, warum. Der Titel gibt die halbe Antwort (Sohn des Piratenkönigs), der Rest steht im Video. |
| **Braucht** | Nur vorhandene Figuren und einen vorhandenen Ort. Figuren, Gesichter (`finster`, `wut`, `ernst`), `rohr`, `Z.flammen`, die Hutfarbe und O48 mit `farbe: 'rot'` stehen so im Katalog. Sofort baubar, sobald das Code-Paket da ist. |

### 4.3 Entwurf 2 – „Darf ich leben?“

| | |
|---|---|
| **Bildaufbau quer** | Eine Figur. Ace als Kind groß rechts, Kopf bis Hüfte, etwa 90 % der Bildhöhe. Links der Text. Hinten oben im Himmel groß der Schatten des Vaters. |
| **Bildaufbau hoch** | Das Kind groß in der unteren Bildhälfte, Kopf bis Hüfte. Darüber im Himmel der Schatten. Text in zwei Zeilen ganz oben. |
| **Figur** | `erstelleAceKind`, Gesicht `finster`, Fäuste geballt neben dem Körper (die Geste aus A02, Satz 6, hier von vorn), Blick zum Zuschauer. Ohne Rohr, damit das Gesicht frei bleibt. |
| **Hintergrund** | Abendhimmel der Klippe (`orte/corvo_berg.js`, `teil: 'klippe'`, `zeit: 'abend'`). Am Himmel Rogers Wolkenschatten aus A02 (Satz 7). Der Schatten wird für den Film ohnehin neu gebaut (`figuren_neu.md`, Abschnitt 10; der Ort hat ihn nicht, die Szene setzt ihn dazu). (am Code prüfen) |
| **Farben** | Orange-roter Abendhimmel, dunkelvioletter Wolkenschatten, das Kind vorn warm beleuchtet. Text weiß, „LEBEN?“ rot, schwarze Kontur. |
| **Text** | DARF ICH LEBEN? (zwei Zeilen: „DARF ICH“ / „LEBEN?“) |
| **Warum man klickt** | Ein Kind, das diese Frage stellt, lässt keinen kalt. Der Riesenschatten dahinter zeigt, woher die Frage kommt. Passt genau zu Satz 15 und zur Botschaft. |
| **Verrät es das Ende?** | Nein. Die Frage ist das Thema des Films und fällt schon in der ersten Minute (Satz 4 und Satz 15). Sie sagt nicht, wie es ausgeht. Sie rückt das Thema Leben und Tod aber nach vorn. Stört das Ali, Entwurf 1 nehmen. |
| **Schwäche** | Ace als Kind ist weniger bekannt als der erwachsene Ace. Der Name muss dann im Titel stehen. |
| **Braucht** | Rogers Wolkenschatten (neu, kommt mit A02). |

### 4.4 Entwurf 3 – „Werde mein Sohn“

| | |
|---|---|
| **Bildaufbau** | Klein gegen riesig. Links vorn Ace auf einem Knie, aufgestützt (nicht liegend), Kopf bis Knie im Bild. Rechts hinten Whitebeard als Riese, von oben reicht seine offene Hand ins Bild. |
| **Figur 1** | `erstelleAce`, `hut: false`, Gesicht `wut`, `Z.flammen` 1, Feuer an den Fäusten. Moment aus D04, Satz 57–58. Der Hut liegt neben ihm, wenn es den losen Hut als Ding gibt. (am Code prüfen) Sonst ohne Hut im Bild. |
| **Figur 2** | Whitebeard, lachend, die Hand ausgestreckt (D04, Satz 58). **Neue Figur.** Erst nach Alis „passt“ zum Figurenblatt. |
| **Hintergrund** | Der Ort von D04. Laut `orte_neu.md` ist das die neue flache Felsinsel (N6, `orte/felsinsel.js`), weil der vorhandene Ort „Felsen im Meer“ (O14, `orte/felsen.js`) für D04 zu eng ist. Auch dieser Ort ist also **neu**. Hinter Ace die Feuerwand, hinter Whitebeard kaltes Blau von Meer und Himmel. |
| **Farben** | Orange gegen Blau. Whitebeards Bart und Mantel hell als Blickfang. Text weiß, „SOHN“ gelb, schwarze Kontur. |
| **Text** | WERDE MEIN SOHN |
| **Warum man klickt** | Der stärkste Mann der Welt sagt das zu dem, der ihn töten will. Fans kennen den Satz, Neue wundern sich. Der Größenunterschied wirkt auch ganz klein. |
| **Schwäche** | Verrät die Wende aus Teil 2 (nicht das Ende). Hängt an einer Figur und an einem Ort, die es noch nicht gibt. Zwei Figuren und eine Hand machen das Bild voller. Im Hochformat schwer zu bauen. |

### 4.5 Empfehlung

- **Entwurf 1 nehmen.** Er hat den Wiedererkennungswert (Hut, Feuer), zeigt das Format auf einen Blick (ein ganzes Leben) und macht mit drei Wörtern neugierig. Er braucht keine neue Figur.
- **Entwurf 2 als zweites Bild mitrendern.** Bietet der Kanal bei YouTube „Testen und vergleichen“ für Thumbnails, Entwurf 1 gegen Entwurf 2 laufen lassen. (am Konto prüfen)
- **Jeden gewählten Entwurf quer und hoch rendern** (siehe 4.1).
- **Entwurf 3 erst bauen, wenn Whitebeard abgenommen ist.** Nur, wenn Ali ihn sehen will.
- Keiner der drei Entwürfe zeigt Aces Tod, das Gerüst, Marineford, den erwachsenen Sabo oder das Grab.

---

## 5. Tagesplan

### 5.1 Was Metricool sagt

**Geprüft (nur gelesen, nichts geplant, nichts angelegt):**

- **Verbundene Konten:** In den Marken-Einstellungen von Metricool sind für die Marke Ani.Verse (blogId 8363310) drei Konten eingetragen: TikTok (`aniverse022`), Instagram (`ani.verse022`) und YouTube. Abgefragt am 25.12.2026. Ob jede Verbindung beim Einplanen noch gültig ist, zeigt sich erst dort. Vor dem Einplanen noch einmal nachsehen.
- **Zeitzone:** Europe/Berlin. So steht es in den Marken-Einstellungen.
- **Beste Zeiten:** abgefragt am 25.12.2026 für den Zeitraum 26.12.2026 bis 01.01.2027. Bei der Prüfung ein zweites Mal abgefragt, alle Werte in der Tabelle stimmen. Die Werte haben keine Einheit. Höher ist besser.

**Nicht geprüft:** ob Metricool den ersten Kommentar selbst setzt, ob es bei YouTube das Thumbnail mitschickt und ob TikTok über Metricool das lange Video annimmt.

| Kanal | Beste Stunden | Werte Mi / Do / Fr | Wochenende |
|---|---|---|---|
| TikTok | 10 Uhr, 18 Uhr, 12 Uhr. Danach 16 Uhr. | 10 Uhr: 1432 / 1471 / 1379 · 12 Uhr: 1359 / 1299 / 1251 · 16 Uhr: 1122 / 1118 / 1079 · 18 Uhr: 1386 / 1378 / 1222 | Sa / So 10 Uhr: 852 / 816 |
| Instagram | 10 bis 12 Uhr, am besten 10 Uhr. Am Abend 18 Uhr. | 10 Uhr: 6506 / 6275 / 6734 · 12 Uhr: 5774 / 5730 / 5909 · 18 Uhr: 4869 / 5078 / 4418 | Sa / So 10 Uhr: 3409 / 2582 |
| YouTube | 16 Uhr, dann 15 Uhr. Am Vormittag 10 Uhr. | 10 Uhr: 9951 / 10723 / 10537 · 12 Uhr: 9039 / 9133 / 9297 · 16 Uhr: 12033 / 11979 / 10698 · 18 Uhr: 9587 / 9656 / 8178 | Sa / So 16 Uhr: 5880 / 5648 |

- **Beste Tage auf allen drei Kanälen: Mittwoch und Donnerstag, dann Freitag.** Dienstag und Montag liegen darunter. Samstag und Sonntag bringen nur etwa 40 bis 60 % der Werte vom Mittwoch.
- Vor dem Einplanen neu abfragen. Die Werte können sich ändern.

### 5.2 Vorschlag für die drei Teile (ein Tag, alle drei Kanäle gleich)

| Teil | Uhrzeit | Begründung |
|---|---|---|
| 1/3 | 10:00 | Beste Stunde auf TikTok und Instagram, beste Vormittagsstunde auf YouTube. |
| 2/3 | 12:00 | Zweite Spitze des Tages auf TikTok, auf Instagram noch fast so stark wie 10 Uhr. Wer Teil 1 am Vormittag sieht, bekommt schnell Nachschub. |
| 3/3 | 18:00 | Abendspitze auf TikTok und Instagram. Dann sind alle drei Teile da, der Abend gehört dem Finale. |

- Tag für Ace: ein Mittwoch oder Donnerstag.
- Bei „jeden Tag ein Charakter“ gilt derselbe Takt jeden Tag. Am Wochenende sind die Werte schwächer. Starke Figuren darum unter der Woche bringen.
- YouTube wäre für Teil 3 um 16:00 etwas stärker als um 18:00. Ein Takt für alle Kanäle ist aber einfacher, und 16:00 bleibt so frei für das lange Video.

### 5.3 Vorschlag für das lange Video

- **Am Tag nach den drei Teilen, 16:00 Uhr, auf YouTube und auf TikTok.**
- Begründung: 16 Uhr ist die beste Stunde auf YouTube und die viertbeste auf TikTok. Die Stunde ist frei, auch wenn am selben Tag schon die Teile der nächsten Figur um 10, 12 und 18 Uhr laufen. Die drei Teile haben einen Tag Vorlauf und machen Lust auf das Ganze.
- Fällt der Folgetag auf Samstag oder Sonntag: besser auf den nächsten Montag schieben oder die Teile schon am Mittwoch bringen.

---

## 6. Offene Fragen an Ali

Nur das, was Ali selbst entscheiden muss. Jede Frage mit Empfehlung.

1. **Auf welchen Kanälen laufen die drei Teile?** Empfehlung: auf allen drei (TikTok, YouTube Shorts, Instagram Reels).
2. **Passen die Uhrzeiten 10:00, 12:00 und 18:00?** Empfehlung: ja, an einem Mittwoch oder Donnerstag.
3. **Wann kommt das lange Video?** Empfehlung: am Folgetag um 16:00 auf YouTube und TikTok. (Andere Möglichkeit: noch am selben Abend um 20 Uhr, dort sind die Werte aber schwach.)
4. **Soll „Teil 1/3“ in den Kurzteilen eingeblendet werden?** Empfehlung: ja, klein oben links, nur die ersten 3 Sekunden. Kein Hinweis „Weiter in Teil 2“ am Ende. Der letzte Satz macht schon neugierig, der Rest steht im ersten Kommentar.
5. **Welches Thumbnail?** Empfehlung: Entwurf 1 („Das verbotene Kind“) und Entwurf 2 („Darf ich leben?“) rendern, jeden quer und hoch. Ali wählt am Bild. Entwurf 3 nur auf Wunsch.
6. **Darf der erste Kommentar eine Frage stellen („Wessen Leben als Nächstes?“)?** Empfehlung: ja. Das ist nur Text unter dem Video, keine Endfrage im Film.
7. **Was tun, wenn ein Teil mit echter Stimme länger als 2:59 wird?** Empfehlung: erst die Pausen kürzen (siehe 1.2). Reicht das nicht, die Schnittstelle um eine Szene verschieben. Der Wortlaut bleibt dann, aber der Teil endet mit einem anderen Satz. Einen Satz streichen nur als letzter Weg, denn das ändert das abgenommene Skript.
8. **Gibt es feste Hashtags und einen festen Hinweistext von den Ruffy-Uploads?** Empfehlung: wenn ja, die übernehmen. Sonst die Vorschläge aus Abschnitt 2 und 3.
9. **Dürfen Teil 1 und Teil 2 ohne Schleife enden?** Empfehlung: ja. Sie enden offen mit dem Satz, der neugierig macht. Nur das lange Video und Teil 3 enden auf dem Startbild.

Keine Frage an Ali, aber gut zu wissen: Am Handy zeigt YouTube bei einem hochkanten langen Video vielleicht nicht das eigene Thumbnail (siehe 4.1). Das wird am Konto geprüft, bevor das lange Video hochgeht.

Nach Alis Antworten: Uhrzeiten und Kanäle in `alis-zusatzregeln.md` Abschnitt 3 eintragen (macht der Hauptchat).

---

## 7. Prüfliste vor dem Einplanen

1. Jeder Teil höchstens 2:59, gemessen an der fertigen Datei.
2. Kein Teil beginnt oder endet mitten in einem Übergang. Erstes Bild zeigt sofort Inhalt, kein Schwarzbild. Teil 2 beginnt genau mit Satz 45, Teil 3 genau mit Satz 89. Kein Wort ist angeschnitten.
3. Letztes Wort jedes Teils klingt aus. Bei Teil 1 und Teil 2 ist nach dem letzten Wort noch mindestens 0,5 s Bild und Ton da. Ton endet weich. Kein Übergangs-Ton am Anfang von Teil 2 und Teil 3.
4. „Teil n/3“ liegt auf keinem Gesicht und nicht auf dem Untertitel (nur, wenn Ali die Einblendung will).
5. Format je Datei: 1080 × 1920, 30 Bilder je Sekunde, mindestens 16 Mbit/s, −14 LUFS.
6. Kapitel-Zeiten aus `zeiten.json` eingesetzt, erstes Kapitel 0:00.
7. Titel ist eine Frage und verrät das Ende nicht. Beschreibung beginnt mit den Hashtags. Erster Kommentar liegt als Text bereit. In keinem Text steht ein Wort zu Aces Tod, zu Sabo am Schluss, zu Marineford oder zum Gerüst.
8. Thumbnail quer 1280 × 720 und hoch 1080 × 1350, jede Datei unter 2 MB, klein lesbar, von Ali abgenommen. Am Konto geprüft, welches Bild die Handy-App zeigt.
9. In Metricool noch einmal nachgesehen, ob TikTok, Instagram und YouTube verbunden sind (am 25.12.2026 waren alle drei eingetragen). Ist eines nicht verbunden: Dateien und Texte fertig liefern und sagen, dass der Upload offen ist.
10. Beste Zeiten neu abgefragt.
11. Nichts einplanen ohne Alis Ja zu Kanälen und Uhrzeiten.

---

## 8. Was die Prüfung am 25.12.2026 geändert hat

Geprüft gegen `skript_v1.md`, `BAUPLAN.md`, `alis-zusatzregeln.md`, `START_HIER.md`, Heft 03, den Katalog, `tonliste.md`, `stimme_bloecke.md`, `figuren_neu.md` und `orte_neu.md`.

**Stimmt und blieb:** Satzbereiche, erste und letzte Sätze (wörtlich), Wortzahlen, Szenenbereiche, die Längen-Schätzung in 1.2, Hashtags zuerst, kein Hashtag mit Hinweis auf das Ende, Schlagwörter (264 Zeichen), die Metricool-Werte.

**Geändert:**

1. Abschnitt 0 trennt jetzt: steht fest, wartet auf Alis Ja, geprüft, fehlt noch.
2. Abschnitt 1.3: Der alte Plan ließ nach dem letzten Wort von Teil 1 und Teil 2 nur etwa 0,05 s (Widerspruch zu `tonliste.md`, Offene Punkte Nr. 5). Und Teil 2 und Teil 3 hätten erst nach dem Übergang begonnen, also mitten im ersten Satz. Jetzt: vier Stücke ohne Übergang rendern, Pause nach Satz 44 und 88 gemeinsam festlegen.
3. Abschnitt 1.3, Ton: Teil 3 wird am Ende nicht ausgeblendet (wie `tonliste.md`). Der Übergangs-Ton entfällt in den Kurzteilen.
4. Titel: kürzer für das Handy. Teil 2 hat eine neue Variante 1 (52 statt 68 Zeichen). Teil 3 ohne „kleine“. Zusatz jetzt „Aces Leben 1/3“. Teil 1 und das lange Video tragen nicht mehr dieselbe Frage. „Dürfte“ ist jetzt „Darf“.
5. TikTok-Titel 3 des langen Videos: „Wie endet der Junge …?“ ersetzt.
6. Kapitel H heißt in den Upload-Texten „Der Name“ statt „Das Gerüst“. Auch in der Beschreibung von Teil 3.
7. Kapitel-Schätzungen neu gerechnet (sie passten nicht ganz zu 1.2).
8. Thumbnail: zwei Fassungen, quer und hoch, wegen der Handy-App bei hochkanten Videos. Entwurf 1: Gesicht `wut` statt `ernst`. Entwurf 3: Der Ort ist die neue Felsinsel N6, nicht O14.
9. Titelbild von Teil 2: Bild mit Ace groß, nicht die Totale.
10. Metricool: Konten und Zeitzone sind jetzt aus den Marken-Einstellungen gelesen. Wochenende „40 bis 60 %“ statt „50 bis 60 %“.
11. Neue Frage 9 (Teil 1 und Teil 2 ohne Schleife). Frage 7 genauer.

**Nicht geprüft, weil von hier nicht möglich:** alles mit dem Vermerk „(am Code prüfen)“ und „(am Konto prüfen)“. Die YouTube-Hilfeseite war nicht erreichbar, die Aussagen zu Shorts bis 3 Minuten und zum Thumbnail bei hochkanten Videos stammen aus einer Web-Suche.
