# Folge 8: Stimmregie

Zu `stimmregie.json` (328 Zeilen, ids wie in `timeline.json`). Vorgabe: gut klingen, zur Emotion passen, nie langweilig.

**Benutzung**
- Reihenfolge je Zeile: `tag`, Leerzeichen, `text`, dann ` [pause]` und Zeilenumbruch. Modell eleven_v4.
- Leerer `tag` gibt es nur beim Erzähler. Er heißt: Stimmung der letzten Anweisung weiterführen. Jedes Kapitel beginnt mit einer Anweisung, weil der Erzähler je Kapitel einzeln aufgenommen wird.
- Muss eine Erzählerzeile mit leerem `tag` einzeln neu aufgenommen werden: die letzte Anweisung davor im selben Kapitel davorsetzen, sonst fällt sie aus der Stimmung.
- Eine Anweisung hat höchstens vier kurze Begriffe, nur Haltung und Tempo, keine Handlung, keine Erklärung, keine Verneinung („no …“). Wörter, die ein Geräusch auslösen können (barking, roaring, sigh, swallowing), kommen nicht vor.
- „then“ steht nur, wo der Umschwung in derselben Zeile liegt. Liegt er in der nächsten Zeile, hat die ihre eigene Anweisung.
- Zwei Anweisungen kommen absichtlich doppelt vor, bitte nicht angleichen oder variieren: `nicken.4` = `oben.8` (Durchsage) und `schleife.2` = `einstieg.12` („Sofort bist du ganz ruhig.“).
- „Leise“ heißt hier nie müde. Die Stimme will immer etwas: beruhigen, verbergen, sich trauen.

## Figuren
**N, Erzähler (Enno)**
1. Trockener Beobachter, der den Witz sieht und ihn nicht erklärt.
2. Zügig, Schwung bis kurz vor die Pointe, dann knapp und ohne Nachdruck. Zählreihen („Acht. Fünf. Zwei.“) haben immer eine Richtung, nie eine Liste vorlesen.
3. In 15, 16 und 22 ernst und nah, aber wach. Nicht feierlich werden, nicht absinken.

**DU (Thomas)**
1. Vierzehn, großzügig, hält sich für nichts Besonderes und überspielt das mit Tatendrang.
2. Schnell und hell, fällt sich selbst ins Wort, will immer schon los. Der größte Stimmungsumfang der Folge.
3. Ab 16 bröckelt es: gekränkt, stolz, verzweifelt, kleinlaut. In 22 zum ersten Mal ganz ohne Hast.

**EDDA (Merle, Stimme JULE)**
1. Dreizehn, genau, mutig auf ihre Art. Sie stellt fest, sie klagt nicht.
2. Tiefer und langsamer als Jule, kein Lächeln in der Stimme bis zum letzten Satz. Klare Satzenden, nie gelangweilt: Hinter jeder Tatsache steht ein Wunsch.
3. Angst hört man an der Enge, nicht am Zittern: Je mehr Finger, desto fester hält sie sich an den Fakten. Klingt sie zu sehr nach Jule, Ausweichstimme ERZIEHERIN, jünger geführt.

**BRANDT (Willy Lübke)**
1. Sportlehrer, der jede Lage für einen Wettkampf hält und unter dem Brüllen schnell gekränkt ist.
2. Zwei Zustände ohne Übergang: volles Brüllen und Samt wie im Urlaub.
3. Der Samt ist echt glücklich, nicht ironisch. Das Brüllen ist verzweifelt, nicht böse.

**MAMA (Sabine)**
1. Herzlich, praktisch, immer schon unterwegs zum nächsten Topf.
2. Schnell und temperamentvoll. Neben deinem Talent ist die Aufregung wie abgeschaltet, dann freundlich und gelöst.
3. Der Witz ist der Sprung, also beide Seiten ganz ausspielen. Nie genervt von dir.

**KOSCHEL (Hobbs, Stimme WAERTER)**
1. Liebt sein Riesenrad mehr als alles und kennt jede Schraube.
2. Spricht jeden Satz als Durchsage: breit, rollend, mit Betonung auf dem letzten Wort.
3. Ohne Talent (19) höflich und verloren wie ein Gast im Restaurant, danach (23) gerührt und wieder würdevoll.

**PAPA (Christian)**
1. Lieb, gemütlich und mit dem Kopf woanders.
2. Warm und rund, das richtige Gefühl zum falschen Thema.
3. Nie spöttisch: Er merkt selbst nicht, dass er nicht zuhört. „Ziemlich oft sogar.“ meint er als Lob.

**BECKER (Maria)**
1. Fröhliche Nachbarin mit einem Leben voller aufgebrochener Schlösser, das sie für normal hält.
2. Resolut, leicht empört, wach. Keine zittrige Alte.
3. „Mit welchem Schlüssel?“ ist eine ehrliche Frage, kein Scherz.

**OPA (Cornelius)**
1. Gemütlicher Erzähler, stolz auf die Familie, beleidigt vom Rheuma.
2. In 02 behaglich, mit trockenem Abwinken am Ende.
3. In 18 das Gegenteil: hellwach und empört, weil er zum ersten Mal einen ganzen Nachmittag erlebt hat.

**POLIZIST (Volker)**
1. Korrekter Beamter mit dem Herzen eines Dirigenten.
2. In 13 erst höflich verzweifelt, die Würde rutscht hörbar weg.
3. Danach tief bewegt. Seine Frage „Und was ist deins?“ ist freundlich und ahnungslos, gerade darum trifft sie.

## Die zwölf wichtigsten Zeilen
| id | Zeile | Absicht |
|---|---|---|
| `hook.9` | PAPA: „Auf jeden Fall.“ | Warm, freundlich, völlig abwesend, Blick aufs Spielfeld. Erster Lacher der Folge. Er antwortet auf den Ton, nicht auf die Worte. |
| `gabel.10` | MAMA: „Tauschen? Dann hat Frau Becker jetzt dein Talent!“ | „Tauschen?“ denkt noch, dann ehrliche Begeisterung. Je größer die Freude, desto härter die leere Hand danach. |
| `hochzeit.6` | MAMA: „Seit der Hochzeit?!“ | Der ganze aufgesparte Ärger auf einmal. Wortgleich mit Papas Satz, nur explodiert. Betonung auf „Hochzeit“. |
| `nicken.10` | DU: „Auf jeden Fall!“ | Papas Satz mit Papas Wärme, nur lauter. Begeistert, und es ist keiner zu Hause. |
| `zaun.3` | DU: „Edda! Du zitterst ja! Das sieht doch jeder!“ | Es ist Sorge, kein Spott. Laut über dreißig Meter. Auf „jeder“ merkst du, was du getan hast. |
| `zaun.5` | N: „Gesehen hatte es keiner.“ | Betonung auf „Gesehen“. Beschämt und fest, ohne Mitleid in der Stimme. Danach Stille, keine Musik. |
| `bank.6` | EDDA: „Danebensitzen.“ | Ein Geschenk, kein Urteil. Ganz ernst, tief, ohne Pointe. Danach 1,4 Sekunden nichts. |
| `oben.8` | DU: „Festhalten, meine Damen und Herren! Es geht hoch hinaus!“ | Genau Koschels Durchsage aus `nicken.4`: Tempo, Melodie, Stolz. Keine Angst in der Stimme, sonst fehlt der Witz. Beim Abhören beide Zeilen direkt nacheinander spielen. |
| `oben.13` | DU: „Ich kann gar nichts! Ich leih mir das immer nur!“ | Der Tiefpunkt. Bricht heraus, laut und beschämt, die Stimme kippt. Kein Jammern: ein Geständnis. |
| `kreis.7` | EDDA: „Deins.“ | Die Auflösung der Folge, fast nebenbei. Kein Triumph, keine Pause vor dem Wort. |
| `zehn.30` | EDDA: „Ich.“ | Die wärmste Zeile der Folge. Tief, nah, ganz sicher. Nicht hauchen: Sie sitzt neben dir und weiß es. |
| `epilog.17` | EDDA: „Das kann doch jeder.“ | Dein eigener Satz zurück. Trocken und liebevoll. Hier darf man das Lächeln zum ersten Mal hören. |

## Wiederkehrende Sätze
| Satz | Zeilen | Regie |
|---|---|---|
| „Auf jeden Fall.“ | `hook.9`, `nicken.10`, `einstieg.16` | Papa und DU **gleich** warm und leer. Edda **anders**: zitiert trocken, Wort für Wort. |
| Koschels Durchsage | `nicken.4`, `oben.8` | **Gleich.** |
| „Sofort bist du ganz ruhig.“ | `schleife.2`, `einstieg.12` | **Gleich**, damit man sich erinnert. |
| „Einen nehm ich dir ab.“ | `treppe.7`, `nummern.4`, `oben.11`, `epilog.11` | **Vier verschiedene:** warm und etwas schüchtern, im Vorbeigehen, hoffend mit wackliger Stimme, Edda geschäftsmäßig hilfsbereit. |
| „Das kann doch jeder.“ | `platz.17`, `bank.9`, `epilog.17` | **Anders:** abgewinkt, gekränkt und zu laut, liebevoll. |
| „Danebensitzen.“ | `platz.16`, `bank.6`, `epilog.16` | **Anders:** schlicht erklärt, ernst geschenkt, scheinheilig gefragt. |
| „Einer steht, alle stehen.“ | `nicken.7`, `oben.3`, `zehn.26` | **Anders:** feierliche Regel, dämmernder Schreck, sanfter Hinweis („Einer steht noch.“). |
| „Zwei Meter vierzig.“ | `schleife.10`, `kreis.11` | **Anders:** Messwert, dann Beweis. |
| „Gut.“ | `einstieg.5`, `zehn.14` | Beide erleichtert, das zweite einladend. |
| „Den auch?“ „Den auch.“ | `zehn.22`, `zehn.23` | Frage leicht, Antwort entschlossen. |
| „Hände zu.“ | `orgel.5`, `zehn.11` | Erst Staunen, dann nur der Befehl. Danach völlige Stille. |
| „Das bleibt unter uns!“ | `schleife.6`, `epilog.7` | **Anders:** panisch gebrüllt, dann verschwörerisch und stolz. |
| „Renate“ | `nicken.4`, `nicken.5`, `wasserturm.14` | Stolz, leere Begeisterung, zärtlich. |
| „Zehn.“ (Erzähler) | `oben.12`, `epilog.12`, `epilog.14` | Erst Rückschlag, am Ende zweimal trockener Witz, das zweite noch knapper. |

## Aussprache
- **Edda:** kurzes E, hörbares Doppel-D, „ED-da“. Nicht „Ehda“, nicht „Emma“.
- **Koschel:** „KOSCH-el“, kurzes O wie in „Groschen“.
- **Renate:** „Re-NAH-te“, drei Silben, deutsch. **Doris:** „DOH-ris“. **Jule:** „JUH-le“, deutsches J.
- **Brandt:** „Brannt“, das D ist stumm. **Becker, Ben:** kurzes E.
- **weg** hat überall ein kurzes E, außer in `schleife.5`. Falle: `stuehle.5` „**Weg** von dir“ steht groß am Satzanfang und ist trotzdem das kurze „weg“. `schleife.5` „im **Weg**“ hat das lange E.
- **orangen** (`hook.13`): „o-RANG-schen“, weiches sch. **Chip:** „Tschipp“. **jongliert:** „schong-LIERT“, weiches sch am Anfang.
- **Bö** (`kreis.23`): ein Wort mit langem Ö, keine Abkürzung.
- **Rheuma:** „ROI-ma“. **Bazillen:** „Ba-TSIL-len“. **Kakao:** „Ka-KAU“. **Gondel:** „GON-del“, deutsch.
- **passt's, würd's, hab's:** eine Silbe, nicht auflösen. **nehm, leih, hab, krieg** so lassen, nicht zu „nehme“ ergänzen.
- **Zahlen** stehen ausgeschrieben und werden so gelesen. „Null zu sieben“ wie ein Reporter, Betonung auf der letzten Zahl.
- **Betonungen, die den Sinn tragen:** `hook.5` „Sein Talent hast ja **du**.“ · `schleife.8` „Das ist nur die **Liege**! Wo ist die **Stütze**?“ · `bank.3` „Du hattest heute **meins**.“ · `kreis.13` „**Der** hatte es doch.“ · `kreis.14` „Man sitzt ja nicht neben **sich**.“ · `kreis.16` „**Hat** einer.“ · `zehn.27` „Alles **deine**.“ · `zehn.28` „Ich sitz ja nicht neben **mir**.“
- **Abgebrochene Sätze:** `einstieg.9` „Nicht die...“ wird abgeschnitten, nicht ausgeblendet. `opa.2` „ob du...“ schläft weg. `wasserturm.10` verliert mitten im Satz den Ärger. `links.6` sucht das Wort.
- **Lautwörter** wie Zupp, Flutsch oder Pock kommen in dieser Folge in keiner gesprochenen Zeile vor. Kommt später eines dazu: kurzer Vokal, eine Silbe, knapp wie ein Geräusch, nicht buchstabieren.

## Hörprobe (10 Zeilen, rund 40 Sekunden)
In dieser Reihenfolge, je Zeile mit ihrem `tag`:

`hook.6`, `hook.8`, `hook.9`, `gabel.10`, `schleife.6`, `nicken.4`, `orgel.5`, `heft.6`, `zaun.3`, `bank.11`

- **Stimmungen:** Tempo, Verlegenheit, warme Abwesenheit, Begeisterung, Panik, Stolz, Staunen, Übermut, Schreck, Verletztheit.
- **Stimmen:** N, DU, PAPA, MAMA, BRANDT, KOSCHEL und EDDA.
- **Verrät nicht:** was dein Talent ist, den Kreis, das Finale. Deshalb fehlen `bank.6` und alles ab Kapitel 19.
- **Darauf hören:** Ist Edda deutlich tiefer und langsamer als Jule? Ist Papa abwesend statt müde? Klingt Koschel nach Rummel statt nach Nachrichten? Fällt `zaun.3` am Ende hörbar um?

## Beim Abhören
- Brandt und Koschel sind beide laut, dürfen aber nicht gleich klingen: Brandt kurz und gestoßen wie eine Trillerpfeife, Koschel breit und rollend. Direkt nacheinander hören: `schleife.6` und `nicken.4`.
- DU und der Erzähler sind beide Männerstimmen: DU muss heller und schneller sein, sonst verschwimmt `treppe.6` mit `treppe.7`.
- Pointen müssen knapp bleiben: `kreis.3` „Er kauft Mandeln.“, `oben.9`, `einstieg.24`, `epilog.12`. Zieht die Stimme sie in die Länge, neu aufnehmen.
- Eine Anweisung wird mitgesprochen: `tag` auf die ersten zwei Begriffe kürzen und nur diese Zeile neu aufnehmen.
- Sehr kurze Zeilen („Ja.“, „Gut.“, „Ich.“, „Zehn.“) einzeln prüfen, dort rutscht die Stimmung am leichtesten weg.
- Danach `engine/betonung.py`. Zuerst die Kapitel 15, 16, 21 und 22 ansehen: Dort liegen die leisen Stellen, und genau solche wurden in den Folgen 5 bis 7 flach.
- `plan.md` nennt in der Regie für DU noch „Ich war so laut.“ (21). Die Zeile ist gestrichen. Der kleinlaute Moment liegt jetzt in `kreis.17` und `wasserturm.6`.
