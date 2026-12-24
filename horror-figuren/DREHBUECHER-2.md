# Fünf neue Filme nach TikTok-Vorlagen (Nutzer, 24.12.)

Auftrag des Nutzers, wörtlich: „weitere Horrorvideos auf TikTok, die du bitte gleich machen sollst, mit aber meinem Stil.“ Situation, Ablauf, Tempo und Bildsprache folgen den Vorlagen. **Text, Namen, Figuren, Aufschriften und Schluss sind eigene Arbeit**: nichts wörtlich oder im Aussehen aus den Vorlagen übernehmen, keine fremden Namen, Marken oder Wasserzeichen.

Machart: unser gezeichneter 3D-Stil (`FILMREGELN.md`), 9:16, 1080 × 1920, 24 Bilder/s. *Kursiv* = Bild oder Geräusch, [eckig] = Regie (nicht gesprochen). „Du“ ist die Zuschauerin oder der Zuschauer: **Ich-Kamera mit eigenen Händen**, wo es dasteht. Große Untertitel, 1 bis 3 Wörter, das wichtige Wort farbig. Kein Blut, keine Wunden: Gewalt nur als Schatten, Geräusch oder Schnitt.

> **Neu und verbindlich (Nutzer, 24.12.):** Jede Figur einzigartig in Kopf, Gesicht und Körper und nie in zwei Filmen, Monster extrem verstörend, Zähne als festes Gebiss, alles Erzählte ist zu sehen. Einzelheiten und Pflichtprüfungen stehen in `FILMREGELN.md`, Abschnitt „Figuren“ (`bau/koepfe.py`, `bau/monster.py`, `film/vergleich.py`, `film/mundtest.py`).

## So wird gebaut (gilt für alle fünf)

1. **Zuerst lesen:** `FILMREGELN.md` (verbindlich), dann `FILMAUFTRAG.md` ab „Ablauf“, Punkt 3 bis 6. Vorlage im Code: `film/schaffner.py`, `film/ton-schaffner.py`, `web/film-schaffner.js`, `web/bewegung.js`.
2. **Text und Stimmen sind fertig.** `film/stimme/<name>-<rolle>.mp3` und `.json` (mit Zeilengrenzen), dazu das Gerüst `film/<name>.py` in richtiger Reihenfolge. `python3 film/plan.py <ordner> <name>` läuft schon, jeder Schnitt ist geprüft. Wortlaut nicht ändern, **keine neuen Stimmen**. Im Gerüst nur Pausen, `EXTRA` (stumme Bildstellen), `LAUT` und Filter setzen. Laufzeit durch Bilder füllen, nicht durch Leerlauf: Stille nur dort, wo sie gruselt.
3. **Bild:** jede Einstellung nach den *kursiven* Regieangaben. Kamera wechselt alle 2 bis 5 Sekunden, in Verfolgungen schneller. Große Untertitel mit einem farbigen Wort, Uhren und Countdowns als sauberes Overlay. Die Schlusstafel steht höchstens 3 Sekunden.
4. **Figuren neu bauen** (`bau/<name>.py`), damit der rechte Arm stimmt und die Nägel da sind. Jede einzigartig und keine Kopie der Vorlage. Gang, Mund und Arme nur über `web/gang.js`, `web/lippen.js`, `web/bewegung.js`. Beim Sprechen darauf achten, dass die Zunge nicht den ganzen Mund füllt.
5. **Ich-Kamera:** Hände mit echter Armlänge und Ärmel aus dem unteren Bildrand, Handy nach den Griffregeln, leichtes Atmen und Schritte in der Kamera, aber kein Dauerwackeln.
6. **Ton:** nur `klaenge/` und `klaenge-nutzer/` aus dem privaten Repo. Hintergrund leise, kein Dauerrauschen. Fehlt etwas: höchstens 4 neue Geräusche je Film mit ElevenLabs. Auf dem Konto sind nur noch rund 4.800 Credits für alles, es wird mit anderen Projekten geteilt.
7. **Wiederverwenden, was es schon gibt** (einzelne Dateien mit `git show origin/<zweig>:<datei>` holen, nie einen ganzen fremden Zweig auschecken, das Repo ist riesig): Auto innen und außen `web/taxi-bau.js` (`claude/horrorfilm-taxi`); Wald, Landstraße, Streifenwagen (`claude/langfilm-mama-strasse`); Treppenhaus (`claude/horrorfilm-schluesseldienst`); Laden mit Kasse `web/film-kasse.js`; Zugabteil `web/film-schaffner.js`; weitere Räume (`claude/langfilm-station4-orte`, `claude/langfilm-klassentreffen-orte`); freie Texturen `web/cc0/` (`claude/langfilm-leuchtturm`); Prüfhilfen `film/armpruefe.js`, `film/kamerapruefe.js` (`claude/langfilm-station4`), `film/rumpfpruefe.js` (`claude/langfilm-klassentreffen`).
8. **Prüfen vor dem Rendern:** ein Übersichtsblatt mit einem Bild je Einstellung, dazu jede Berührung groß. Dann rendern, Übersicht des fertigen Films ansehen, Ton mitschreiben lassen, Fehler beheben.
9. **Abgabe:** `<name>.mp4` (unter 80 MB) auf den eigenen Zweig, dann `@parent` Bescheid geben: Commit, Länge, was nicht perfekt ist, Titel, erster Kommentar. Der zentrale Chat prüft und schickt den Film dem Nutzer. **Nichts hochladen oder einplanen.**

Regel des Nutzers, wörtlich: „kein Video wird hochgeladen ohne Level Labs“ (ElevenLabs). Die Stimmen hier sind von ElevenLabs.

Besetzung: Manuel (Erzähler `fenster`, `nachtflug`), Christian Plasa (Erzähler `klopfen`, Polizist, Kumpel), Leonie (Erzählerin `nadel`, Polizeinotruf), Sabrina (Mutter), Otto (Täter, Sanitäter), Ben (Nachbar, Milo), Ela (Frau `nadel`), Lea (Notruf), Ava (Frau `spielmit`), Julius (Du), Alexander (Mann), Nadine (Stewardess), Katja (Mädchen).

## 1. Er zählt die Fenster (`fenster`), rund 4 Minuten

Vorlage: Erzähler, nächtlicher Hochhausblock im Schnee, rote Uhr oben links (3:00, 3:01 …), eine Minute lang ein Countdown oben rechts, schnelle Schnitte, Wettlauf Treppe gegen Aufzug mit geteiltem Bild. Du = erwachsen, nie von vorn zu sehen, Ich-Kamera im Wechsel mit Außenbildern. Wiederkehrendes Zeichen: sein zählender Finger.

- *Nacht, Hochhaus gegenüber, ein einziges helles Fenster. Darin ein Mann als Umriss. Er dreht den Kopf genau in die Kamera*
- **Erzähler:** Was machst du, wenn ein Mörder dich gesehen hat?
- *Wohnzimmer, zwei Tassen Tee, Mutter am Fenster, Türkette*
- **Erzähler:** Drei Uhr nachts. Du und deine Mutter, ihr könnt nicht schlafen. Zwölfter Stock. Die Tür ist zu, die Kette liegt vor. Hier oben seid ihr sicher.
- *Fenster gegenüber, zwei Umrisse hinter dem Vorhang. Einer hebt den Arm. Schnitt auf die Tasse. Zurück: nur noch ein Umriss*
- **Erzähler:** Gegenüber brennt ein einziges Licht. Ein Mann. Eine Frau. Er hebt den Arm. Dann steht nur noch er da.
- **Erzähler:** Und er sieht zu euch herüber.
- *Tasse fällt und zerspringt*
- **Mutter:** [whispers] Licht aus! Weg vom Fenster!
- *Durch den Spalt im Vorhang: sein Finger wandert Stockwerk für Stockwerk nach oben*
- **Erzähler:** Zu spät. Sein Finger wandert an eurem Haus hinauf. Er zählt die Stockwerke.
- **Mutter:** [whispers] Zwölf. Er hat bei zwölf aufgehört.
- *Drüben geht das Licht aus. Countdown 1:00 erscheint*
- **Erzähler:** Dann geht drüben das Licht aus. Über den Hof braucht man eine Minute.
- **Mutter:** [whispers] Ruf die Polizei. Leise.
- *Handy: Notruf, Text auf dem Display „Streife unterwegs, 8 Min.“*
- **Erzähler:** Acht Minuten, sagt der Notruf. Unten fällt die Haustür ins Schloss.
- *Countdown bei 0:12. Drei höfliche Klopfer. Unter der Tür zwei Schatten*
- **Mann:** [friendly] Guten Abend. Ich glaube, Sie haben da eben etwas gesehen.
- **Erzähler:** Er klingt wie ein Nachbar, der Zucker braucht. Dann splittert das Holz.
- **Mutter:** Die Kette hält nicht. Wir müssen raus. Durchs Fenster!
- *Fenster auf, Schnee weht herein, Blick nach unten: Sims, Tiefe, winzige Autos*
- **Erzähler:** Unter dem Fenster läuft ein Sims um das Haus. Dreißig Zentimeter Beton. Darunter zwölf Stockwerke nichts.
- **Mutter:** Sieh nicht nach unten. Gib mir deine Hand.
- *Beide auf dem Sims, Rücken an der Wand. Hinter ihnen fliegt die Tür auf*
- **Erzähler:** Der Wind zerrt an euch. Und dann hörst du Schritte. Auf dem Sims. Er kommt euch nach. Langsam. Als hätte er Zeit.
- *Um die Hausecke ein offenes Fenster mit warmem Licht. Beide klettern hinein*
- **Nachbar:** Was zum … Wie kommen Sie hier rein?
- **Mutter:** Über den Sims. Bitte, machen Sie das Fenster zu!
- **Nachbar:** Welcher Sims? Das ist der zwölfte Stock!
- **Mutter:** Da draußen ist ein Mann. Er hat eine Frau getötet!
- **Nachbar:** Jetzt mal ganz langsam. Wo soll da draußen ein Mann sein?
- *Hinter ihm steigt lautlos ein Umriss durch das Fenster. Die Lampe geht aus*
- **Mutter:** Lauf!
- *Hausflur, Aufzug, Treppenhaustür. Durch den Spalt der zufallenden Tür: er steigt in den Aufzug und lächelt*
- **Erzähler:** Der Aufzug ist zu langsam. Ihr nehmt die Treppe. Er nimmt den Aufzug. Und er lächelt dabei.
- *Geteiltes Bild: links Treppe, rechts Stockwerkanzeige*
- **Erzähler:** Zwölf Stockwerke. Elf. Zehn. Neben euch summt es in der Wand. Er ist schneller.
- **Erzähler:** Bei sieben hält er an. Jemand will mitfahren. Du hörst einen Schrei. Dann summt es weiter.
- **Mutter:** [out of breath] Nicht stehen bleiben!
- *Eingangshalle, Mutter drückt den Türöffner, rotes Lämpchen*
- **Erzähler:** Erdgeschoss. Die Haustür klemmt. Und hinter euch geht der Aufzug auf.
- *Aufzugtüren gleiten auf, grelles Licht, leer, beschlagener Spiegel mit einem Handabdruck*
- **Erzähler:** Er ist leer.
- **Mutter:** [whispers] Wo ist er?
- *Kamera hebt sich langsam in den Treppenschacht. Eine Hand auf dem Geländer*
- **Erzähler:** Dann hörst du ihn. Über euch, auf der Treppe. Er ist bei sieben ausgestiegen. Er war die ganze Zeit hinter euch.
- *Tür springt auf, Schnee. Seine Hand bekommt den Mantel der Mutter zu fassen*
- **Erzähler:** Die Tür springt auf. Er bekommt ihren Mantel zu fassen.
- *Handtasche, Dose, Sprühstoß in sein Gesicht*
- **Erzähler:** Deine Mutter arbeitet nachts im Pflegeheim. Ohne Haarspray geht sie nie aus dem Haus. Er schreit nicht einmal. Er geht nur in die Knie.
- **Mutter:** Da vorn! Die Polizei!
- **Polizist:** [shouting] Stehen bleiben! Messer fallen lassen! Auf den Boden!
- *Knall des Elektroschockers, er fällt in den Schnee, Blaulicht*
- **Erzähler:** Ein Knall. Er fällt in den Schnee und bewegt sich nicht mehr.
- **Polizist:** Es ist vorbei. Er tut Ihnen nichts mehr.
- *Krankenhauszimmer, Mutter schläft, Uhr 5:12. Funkgerät eines Polizisten vor der Tür*
- **Erzähler:** Kurz nach fünf. Krankenhaus, vierter Stock. Deine Mutter schläft. Zum ersten Mal in dieser Nacht ist es still.
- **Polizist:** Zentrale? Der Krankenwagen mit dem Mann ist angekommen. Er ist leer.
- *Du trittst ans Fenster. Im Haus gegenüber ein einziges helles Fenster. Ein Umriss*
- **Erzähler:** Du gehst ans Fenster. Gegenüber brennt ein einziges Licht.
- *Der Umriss hebt den Finger und tippt sich durch die Stockwerke: eins, zwei, drei, vier. Er hält an*
- **Erzähler:** Ein Mann hebt den Finger. Und fängt an zu zählen.

Schlusstafel: „Hättest du dem Nachbarn geöffnet?“

## 2. Sein Klopfen (`klopfen`), rund 1:50

Vorlage: nächtliche Landstraße im Wald, Fahrer im Auto, Wechsel zwischen Ich-Kamera, Fahrergesicht und Blick von oben, fünf dürre Gestalten umringen den Wagen. Fahrer: junger Mann, Anfang zwanzig, eigene Kleidung und Frisur. Die Gestalten: zu groß, zu lange Arme, graue Haut wie nasses Holz, Reste von Kleidung. Der Fünfte trägt ein verwittertes Freundschaftsband, dasselbe wie der Fahrer.

- *Ich-Kamera: die rechte Hand kriecht von allein zum Türknopf, die linke umklammert sie*
- **Erzähler:** Deine Hand will die Autotür öffnen. Aber du bewegst sie nicht.
- *Wagen schlingert, Leitplanke, Funken. Etwas rutscht vom Dach*
- **Erzähler:** Du packst dein eigenes Handgelenk. Der Wagen bricht aus. Und etwas fällt vom Dach.
- *Rückspiegel: leere Straße im roten Rücklicht*
- **Erzähler:** Vor einem Jahr ist Milo auf dieser Straße verschwunden. Dein bester Freund. Gefunden haben sie nur sein Auto. Abgeschlossen. Von innen.
- *Tankanzeige auf null, Motor stottert, Stille*
- **Erzähler:** Dann geht der Motor aus.
- *Rückspiegel, dann Scheinwerferlicht*
- **Erzähler:** Zwei im Rückspiegel. Zwei im Scheinwerferlicht. Zu groß. Zu dünn. Viel zu lange Arme.
- *Lange Hände legen sich auf alle Scheiben*
- **Erzähler:** Sie rennen nicht. Sie legen die Hände an deine Scheiben. Und dann klopfen sie.
- *Klopfen von allen Seiten gleichzeitig: kurz, kurz, lang*
- **Erzähler:** Zweimal kurz, einmal lang. So hat nur einer geklopft. An deine Zimmertür. Jeden Tag, zehn Jahre lang.
- *Vier Münder bewegen sich gleich*
- **Milo:** [friendly] Mach auf. Ich bin’s. Milo.
- **Erzähler:** Vier Münder. Eine Stimme.
- *Der Fünfte klettert auf die Motorhaube, Gesicht dicht vor der Scheibe, hebt die Faust*
- **Erzähler:** Dann kommt der Fünfte. Er kriecht auf die Motorhaube. Er hebt die Faust.
- *Seine andere Hand schießt vor und hält sie fest. Das Freundschaftsband*
- **Erzähler:** Und packt sein eigenes Handgelenk. Genau wie du.
- **Milo:** [whispers] Nicht aufmachen.
- *Das Klopfen hört auf. Vier Köpfe drehen sich zu ihm. Sie ziehen ihn von der Haube in den Wald*
- **Erzähler:** Die anderen hören auf zu klopfen. Sie drehen sich zu ihm um. Und ziehen ihn in den Wald.
- *Dein Atem an der Scheibe, deine Faust dicht vor dem Glas*
- **Erzähler:** Wenn das Milo ist, hat er dich gerade gerettet. Ein Klopfen, und er weiß, dass du ihn erkannt hast. Aber dann wissen sie es auch.
- *Zwei Schilder: KLOPFEN | STILL BLEIBEN. Das zweite leuchtet auf*
- **Erzähler:** Du bleibst still. Ganz still.
- *Stille. Dann, sehr nah: kurz, kurz, lang*
- **Erzähler:** Und dann siehst du nach unten.
- *Deine rechte Hand liegt mit den Knöcheln an der Scheibe*
- **Erzähler:** Deine Hand hat schon geklopft.

Schlusstafel: „Klopfen oder still bleiben?“

## 3. Sechs Minuten (`nadel`), rund 1:30

Vorlage: Altstadtgasse im Regen, Kopfsteinpflaster, junge Frau in auffälliger Jacke, Verfolger mit Kapuze, Handy mit 112, laufende Uhr oben, Kiosk schließt, am Ende eine Entscheidung. Frau: Anfang dreißig, eigene Kleidung (keine orange Jacke). Uhr mit Rettungswagen-Zeichen zählt ab 6:00. **Blaue Handschuhe** beim ersten Bild deutlich zeigen.

- *Gedränge unter Regenschirmen, eine Hand im blauen Handschuh streift ihren Arm*
- **Erzähler:** Jemand rempelt dich an. Ein Stich im Arm. Du siehst nur noch einen blauen Handschuh.
- **Frau:** [shocked] Au! Hey!
- *Umriss mit Kapuze geht ruhig davon. Ihre Hand am Oberarm*
- **Erzähler:** Du willst rennen. Tu es nicht. Je schneller dein Herz schlägt, desto schneller wirkt das Zeug.
- *Handy, 112*
- **Notruf:** Notruf. Was ist passiert?
- **Frau:** Mich hat jemand gestochen. Mit einer Nadel. Mir wird ganz schwindelig.
- **Notruf:** Bleiben Sie dran. Gehen Sie langsam dorthin, wo Licht ist. Der Rettungswagen braucht sechs Minuten.
- *Uhr 6:00 startet*
- **Erzähler:** Sechs Minuten. Deine Finger spürst du schon jetzt nicht mehr.
- *Hinter ihr, unscharf: die Kapuze ist umgekehrt*
- **Erzähler:** Und hinter dir sind Schritte. Er rennt nicht. Er wartet, bis du fällst.
- *Handy rutscht aus den Fingern, Pfütze, Display leuchtet weiter. Sie hebt es mit beiden Händen auf*
- **Notruf:** Hallo? Sind Sie noch da? Reden Sie mit mir!
- **Frau:** [weakly] Da vorn ist ein Kiosk. Da ist Licht.
- *Bild verschwimmt an den Rändern. Kiosk, Verkäufer mit Kopfhörern, Gitter*
- **Erzähler:** Zwanzig Meter. Zehn. Dann rasselt das Gitter herunter. Mitternacht. Feierabend.
- **Frau:** Hallo! Bitte!
- *Verkäufer dreht sich nicht um, Licht geht aus*
- **Erzähler:** Er trägt Kopfhörer. Und die Schritte hinter dir bleiben stehen.
- *Blaulicht wandert über die nassen Wände*
- **Erzähler:** Dann, endlich, Blaulicht.
- *Rettungswagen, hintere Tür offen, freundlicher Sanitäter streckt die Hand aus*
- **Sanitäter:** [warmly] Ganz ruhig. Wir haben Sie. Kommen Sie, steigen Sie ein.
- **Frau:** [relieved] Er ist da. Der Rettungswagen ist da.
- *Uhr oben groß: 4:06*
- **Notruf:** [confused] Das kann nicht sein. Unser Wagen braucht noch vier Minuten.
- *Ihr Lächeln gefriert*
- **Notruf:** [urgent] Hören Sie mich? Steigen Sie da nicht ein!
- *Kamera fährt von der ausgestreckten Hand (blauer Handschuh) zur Kapuze hinter ihr (blauer Handschuh)*
- **Erzähler:** Vor dir die offene Tür. Hinter dir der Mann. Und beide tragen blaue Handschuhe.

Schlusstafel: „Was machst du?“

## 4. Spiel mit (`spielmit`), rund 2 Minuten

Vorlage: durchgehend Ich-Kamera, nur Dialog, kein Erzähler. Straße bei Nacht, Gasse, verlassenes Treppenhaus, dann Lagerhalle durch halb offene Augen (schwarze Ränder wie Lider). Frau: Mitte zwanzig, eigenes Aussehen (keine roten Haare, keine grüne Jacke). Du = junger Mann, zu sehen sind nur Hände, Ärmel, Beine.

- *Nachts vor der Haltestelle. Eine Fremde kommt direkt auf dich zu und hakt sich ein*
- **Frau:** [brightly] Da bist du ja endlich, Schatz!
- **Du:** Äh. Kennen wir uns?
- *Sie lächelt weiter, die Augen sind nass*
- **Frau:** [whispers] Bitte, spiel mit. Der Mann an der Laterne läuft mir seit der Bahn nach.
- *Blick schwenkt, dunkler Umriss unter der Laterne, sie dreht dein Kinn zurück*
- **Frau:** [whispers] Nicht hinsehen! Lach. Als hätte ich was Lustiges gesagt.
- **Du:** [nervous laugh] Ja. Sehr witzig. Ist er weg?
- *Schaufenster spiegelt die Straße: er ist näher*
- **Frau:** [whispers] Nein. Er ist jetzt auf unserer Seite.
- **Du:** [whispers] Ich rufe die Polizei.
- **Frau:** [whispers] Nicht hier, das sieht er. Ich wohne gleich da hinten. Komm.
- *Schmale, dunkle Gasse, eine grüne Tür am Ende*
- **Du:** Durch die Gasse? Da ist ja gar kein Licht.
- **Frau:** Dir passiert nichts. Versprochen.
- *Schritte hinter euch werden schneller*
- **Frau:** Lauf!
- *Tür, Treppenhaus, deine Hände tasten die Innenseite ab: glattes Blech, kein Schloss, keine Klinke*
- **Du:** [out of breath] Wo ist hier das Schloss? Da ist keine Klinke dran.
- *Durch das vergitterte Türfenster: er steht davor und rührt sich nicht*
- **Du:** Und warum bleibt er da draußen stehen?
- *Handy am Ohr, Freizeichen*
- **Polizei:** Polizeinotruf. Wo sind Sie?
- **Du:** Moment. Wie heißt die Straße hier?
- *Sie steht ganz ruhig im Halbdunkel und weint nicht mehr*
- **Frau:** [calmly] Leg auf, Schatz.
- **Du:** Was?
- **Frau:** [calmly] Er bleibt draußen, damit du drinnen bleibst.
- *Schlag, Schwarz. „20 MINUTEN SPÄTER“. Lider gehen einen Spalt auf: Lagerhalle, Plane auf dem Boden, Kabelbinder am Handgelenk*
- **Mann:** Zwölf Minuten. Neuer Rekord.
- **Kumpel:** [chuckles] Der hat ihr sogar den Arm hingehalten.
- **Frau:** Nett sind sie alle. Darum klappt es ja.
- **Mann:** Ist er wach?
- **Frau:** Ich seh mal nach.
- *Sie kommt näher, kniet sich hin, Gesicht groß. Lider zu, dann wieder ein Spalt*
- **Frau:** [whispers] Ich weiß, dass du wach bist. Nicht bewegen.
- **Du:** [whispers] Warum machst du das?
- *Ihr Ärmel rutscht hoch: alte Druckspuren von Kabelbindern am Handgelenk*
- **Frau:** [whispers] Weil ich letztes Jahr auch jemandem geholfen habe.
- *Leises Knacken, der Kabelbinder fällt. Sie schiebt dir einen Autoschlüssel in die Hand*
- **Mann:** Und? Schläft er noch?
- **Frau:** [calmly] Wie ein Baby. Kommt mal beide ganz nah ran.
- *Zwei Schatten kommen näher. Sie sieht dich an*
- **Frau:** [whispers] Spiel mit.
- *Schwarz*

Schlusstafel: „Vertraust du ihr?“

## 5. Ankunft in 47 Minuten (`nachtflug`), rund 1:50

Vorlage: dunkle Flugzeugkabine, Erzähler, Stewardess mit Taschenlampe geht Reihe für Reihe, am Ende geht das Licht an, und das Kind neben dir flüstert. Alle Passagiere mit Schlafmaske. Eigene Fluglinie ohne echtes Vorbild, eigenes Zeichen. Stewardess: tadellos, Lächeln ein wenig zu breit, Augen immer im Schatten. Mädchen, etwa acht, normal angezogen, sitzt die ganze Zeit angeschnallt mit Maske neben dir und wird nie angefasst. Wechsel aus Ich-Kamera und Blick auf dich.

- *Du schreckst hoch. Kamera fährt an schlafenden Reihen entlang: Maske, Maske, Maske*
- **Erzähler:** Du wachst im Flugzeug auf. Und alle anderen tragen eine Schlafmaske.
- **Erzähler:** Alle. Auch das Mädchen neben dir. Deine sitzt oben auf der Stirn. Du hast sie nicht aufgesetzt.
- *Fensterplatz: leer, Gurt geschlossen, ein Männerschuh darunter*
- **Erzähler:** Der Platz neben ihr ist leer. Der Gurt ist trotzdem zu.
- *Bildschirm: kleines Flugzeug über dem Meer, 47 Min.*
- **Erzähler:** Auf dem Bildschirm steht: Ankunft in siebenundvierzig Minuten.
- *Karte in der Sitztasche, leere Kästchen, ein Satz*
- **Erzähler:** In der Sitztasche steckt eine Karte. Keine Notausgänge. Nur ein Satz: Solange es dunkel ist, schlafen alle.
- *Ganz vorn geht eine Taschenlampe an*
- **Erzähler:** Vorn geht eine Taschenlampe an. Eine Stewardess. Sie hebt jede Maske an und leuchtet darunter. Reihe für Reihe.
- *Reihe neun, der Strahl bleibt stehen. Dunkel. Klick. Hell: Sitz leer, Gurt zu*
- **Erzähler:** In Reihe neun bleibt sie stehen. Die Lampe geht aus. Als sie wieder angeht, ist der Platz leer. Und der Gurt ist zu.
- *Deine Hände ziehen die Maske herunter. Schwarz, nur Geräusche*
- **Erzähler:** Maske runter. Sofort.
- *Weiche Schritte, Klick, Gummiband, Schritte*
- **Erzähler:** Drei Reihen. Zwei. Dann riechst du ihr Parfüm.
- *Rotes Glühen durch geschlossene Lider*
- **Erzähler:** Hinter deinen Lidern wird alles rot. Nicht atmen. Nicht blinzeln. Sie geht nicht weiter.
- *Gong. Alles wird hell, immer noch durch geschlossene Lider*
- **Stewardess:** [brightly] Guten Morgen! Sie können die Augen jetzt öffnen. Wir landen.
- *Gurte klicken, Gemurmel*
- **Erzähler:** Es ist hell. Du hörst Gurte klicken. Endlich.
- **Mädchen:** [whispers] Nicht.
- *Von außen: Kabine hell, das Mädchen sitzt still mit Maske, bewegt kaum die Lippen*
- **Mädchen:** [whispers] Wenn man landet, gehen einem die Ohren zu.
- **Erzähler:** Sie hat recht. Du spürst nichts. Ihr sinkt gar nicht.
- **Mädchen:** [whispers] Papa hat die Augen aufgemacht.
- *Der leere Fensterplatz, der geschlossene Gurt, der Schuh*
- **Stewardess:** [softly] Ich sehe doch, dass Sie wach sind.
- *Letztes Bild: Kabine von hinten, alle Plätze außer euren beiden sind leer, alle Gurte zu. Auf dem Bildschirm: 47 Min.*

Schlusstafel: „Augen auf oder zu?“
