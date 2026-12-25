# Sechs neue Filme nach viralen Clips (Nutzer, 24.12.)

Auftrag des Nutzers, wörtlich: „Kannst du auch virale Clips, Horrorclips angucken und die mal kopieren und weitere Stories machen. Wichtig, virale Dinger.“ Situation, Aufhänger und Tempo folgen Clips mit 1 bis 10 Millionen Aufrufen; **Text, Namen, Figuren und Schluss sind eigene Arbeit.** Reihenfolge = beste Chancen zuerst.

Gebaut wird nach `DREHBUECHER-2.md`, Abschnitt „So wird gebaut“, Punkt 1 sowie 3 bis 9, und nach `FILMREGELN.md`. Schnitt und Titel: `VEROEFFENTLICHEN.md`. *Kursiv* = Bild oder Geräusch, [eckig] = Regie (nicht gesprochen).

## Stand der Stimmen
- **`zopf` und `selfie`: Text und Stimmen sind fertig** (`film/stimme/<name>-<rolle>.mp3/.json`, Gerüst `film/<name>.py`, `python3 film/plan.py <ordner> <name>` läuft). Wortlaut nicht ändern, keine neuen Stimmen. In `zopf` heißt die Rolle der Schwester `mareike`, weil `plan.py` die Rollen nach dem Anfangsbuchstaben benennt. In `selfie` ist `jule` die echte Jule im Raum und `nachricht` ihre Sprachnachricht.
- **`unterbett`, `dachluke`, `familienwort`, `schacht`: ElevenLabs-Stimmen fertig** (25.12., `film/stimme/<name>-<rolle>.mp3/.json`, Gerüst `film/<name>.py`, Besetzung `buecher/besetzung.json`). Wortlaut nicht ändern, nichts neu aufnehmen.
- Keine neuen Geräusche mit ElevenLabs erzeugen, es ist nichts mehr da. Nur `klaenge/` und `klaenge-nutzer/` aus dem privaten Repo.

Besetzung `zopf`: Manuel (Erzähler), Louisa (Frau und Stimme), Lea (Mareike). `selfie`: Leonie (Erzählerin), Ava (Jule), Nadine (Du).

## Frisch geflochten (`zopf`), rund 1:35

Vorlage: Eine Frau, die allein lebt, wacht jeden Morgen mit geflochtenen Haaren auf. Übernommen sind Situation, Steigerung von Tag zu Tag, Handyaufnahme in der Nacht, Zettel mit drei Punkten und Schnitte alle 1 bis 3 Sekunden. Wochentag und Uhrzeit oben als sauberes Overlay. „Du“ = Frau, Ende zwanzig, meistens von außen zu sehen. Altbauwohnung in Leipzig, Winter, morgens noch dunkel. Licht am Anfang warm, von Tag zu Tag kälter.

**Der Trick im ersten Bild:** Man glaubt, einen Hinterkopf zu sehen: schnurgerader weißer Scheitel, zwei straffe Zöpfe. Es ist aber ihre **Vorderseite**, das Haar ist über das Gesicht nach vorn geflochten. Der Hinweis ist von Anfang an da: Unter den Zöpfen läuft die **Knopfleiste** ihres Schlafhemds. Das letzte Bild ist dasselbe Bild.

- *0:00. Sie sitzt aufrecht im Bett, Bildausschnitt vom Scheitel bis zur Brust: zwei makellose Zöpfe, gerader weißer Scheitel, darunter klein, aber scharf die Knöpfe des Schlafhemds. Dahinter ein dunkler Wandspiegel. Bei „allein“ Schnitt: ein Kissen, daneben das leere, glatte Bettende*
- **Erzähler:** Du lebst allein, aber nachts flicht dir jemand die Haare.
- *Overlay MO 6:40. Flurspiegel, sie von vorn mit normalem Gesicht: ein krummer Zopf mit losen Strähnen, wie geübt. Sie zuckt mit den Schultern*
- **Erzähler:** Am Montag ist es ein krummer Zopf. Du hast wohl unruhig geschlafen.
- *Overlay DI 6:40. Diesmal wirklich von hinten: Kamera fährt am Scheitel hinunter, links und rechts davon je ein Haarwirbel auf gleicher Höhe. Schnitt: Türkette liegt in der Schiene, Finger lassen sie gerade los*
- **Erzähler:** Am Dienstag sind es zwei, der Scheitel wie mit dem Lineal gezogen. Du legst die Türkette vor.
- *Overlay MI 6:40. Kette unberührt. Schwenk zu ihr: Im Haargummi steckt ein gerolltes Stück Papier. Schnitt: Der Zettel liegt offen auf dem Küchentisch. Am Kühlschrank hängt ihr Einkaufszettel in derselben Handschrift*
- **Erzähler:** Am Mittwoch hängt die Kette noch. Aber im Haargummi steckt ein Zettel.
- *Erste Zeile groß. Schnitt: Dusche, Schaum läuft über ihren Hinterkopf, unter dem Schaum zuckt etwas*
- **Stimme:** [whispers] Bitte ein anderes Shampoo. Das brennt.
- *Zweite Zeile. Schnitt von oben: Sie schläft auf dem Rücken, der Hinterkopf tief im Kissen. Mitten im Kissen ein feuchter Fleck*
- **Stimme:** [whispers] Schlaf auf dem Bauch.
- *Dritte Zeile. Schnitt: Sie fährt im Flur herum, die Zöpfe fliegen, der Flur ist leer*
- **Stimme:** [whispers] Und dreh dich nicht immer so schnell um.
- *Kamera auf dem Boden: Ihr Gesicht kommt seitlich unter das Bett, Staubflocken, ein Hausschuh. Schnitt: Handy lehnt auf der Kommode, roter Aufnahmepunkt, dahinter geht das Licht aus*
- **Erzähler:** Unter dem Bett liegt nur Staub. In dieser Nacht läuft dein Handy mit.
- *Nachtaufnahme von vorn, grünlich, 03:12. Sie liegt auf dem Bauch, richtet sich gerade auf, der Kopf hängt nach vorn, Augen zu. Beide Arme gehen hinter den Kopf, die Ellbogen arbeiten gleichmäßig, die Hände bleiben verdeckt*
- **Erzähler:** Drei Uhr zwölf. Du setzt dich auf, die Augen zu. Und deine eigenen Hände flechten los.
- *Overlay DO 5:50. Küche, Lampe über dem Tisch. Sie lacht erleichtert. Handy auf dem Tisch, Anruf „Mareike“ mit Lautsprecherzeichen, darunter läuft das Video*
- **Frau:** [relieved] Ich bin das selbst! Ich schlafwandle nur!
- **Schwester:** [laughs] Oh Mann. Und du summst sogar dabei.
- *Video füllt das Bild, Zoom auf ihren Mund: Die Lippen sind fest geschlossen. Schnitt: Ihr Lächeln verschwindet*
- **Frau:** Mein Mund ist doch zu.
- **Schwester:** Dann mach das Video aus. Ich hör es immer noch.
- *Ihr Daumen hebt sich vom Display. Es ist schwarz, darin ihr gespiegeltes Gesicht. Das Summen geht weiter, näher als vorher*
- **Frau:** [whispers] Es ist aus.
- *Sie fährt herum, die Kamera kreist mit. Leere Küche. Das Summen wandert im Raumklang immer hinter sie und bricht ab*
- **Erzähler:** Das Summen ist hinter dir. Du fährst herum. Niemand.
- *Ihr Gesicht nah, Mund geschlossen. Die Stimme kommt aus derselben Entfernung, nur von hinten*
- **Stimme:** [whispers] Nicht so schnell. Mir wird schlecht.
- *Bad, Neonröhre. Spiegelschrank, die Seitentüren stehen schräg: Sie sieht ihren eigenen Hinterkopf, Scheitel, zwei Wirbel. Schnitt: Zwei Haargummis fallen ins Becken. Das offene Haar fällt wie ein Vorhang*
- **Erzähler:** Im Bad drehst du die Spiegeltüren, bis du dich von hinten siehst. Du machst die Zöpfe auf.
- *Stille. Der Haarvorhang bläht sich zweimal. Im vorderen Spiegel ist ihr Mund fest zu*
- **Stimme:** [whispers] Nicht doch. Jetzt seh ich nichts.
- *Ihre Hände heben sich und schieben hinten das Haar auseinander wie einen Vorhang. Der Scheitel geht der Länge nach auf, ein senkrechter Mund. Die beiden Haarwirbel drehen sich auf wie eine Blende, darin zwei nasse Augen. Sie finden im Spiegel die Kamera. Zwei Sekunden, dann reißt das Bild ab, schwarz*
- **Erzähler:** Sie hat nie dich frisiert. Sie hält sich nur die Haare aus dem Gesicht.
- *Overlay FR 6:40, warmes Morgenlicht. Exakt das erste Bild: Scheitel, zwei Zöpfe, sie sitzt im Bett. Man atmet auf*
- **Erzähler:** Am Freitag sitzen die Zöpfe wieder perfekt.
- *Die Kamera fährt langsam an den Zöpfen hinunter: Knopfleiste, die Hände im Schoß. Das Haar über der Stelle, wo die Nase ist, hebt und senkt sich ruhig. Im Wandspiegel dahinter wird es hell: Auf der anderen Seite des Kopfes blickt das zweite Gesicht frei ins Zimmer und summt*
- **Erzähler:** Nur diesmal vorn.
- *Kamera fährt in den ersten Ausschnitt zurück, der Spiegel wird wieder dunkel. Schlusstafel höchstens 3 Sekunden, dann läuft der Film ohne Schnitt von vorn*

Schlusstafel: „Haare ab oder weiterflechten lassen?“

**Faire Hinweise beim zweiten Sehen:** Knopfleiste unter den Zöpfen in Sekunde 0. Der Kopf im ersten Bild hat keine Haarwirbel, der echte Hinterkopf am Dienstag schon. Feuchter Fleck in der Mitte des Kissens. Dieselbe Handschrift am Kühlschrank. Zwei Mal ist ihr Mund zu, während jemand Töne macht.

**Bauen:** Hände beim nächtlichen Flechten verdeckt. Zöpfe öffnen als Schnitt. Groß zu sehen ist nur ein Handgriff: das Auseinanderschieben der Haare. Für „vorn geflochten“ dieselbe Haarkappe um 180 Grad gedreht auf dem Kopf, Gesicht darunter weglassen, nur eine leichte Wölbung der Nase. Sie atmet sichtbar ruhig weiter, nichts daran wirkt wie Ersticken. Kein Blut, kein Riss.

**Ton:** leises Summen, eigene kurze Tonfolge. Vor „Nicht doch“ und vor „Nur diesmal vorn“ je eine Sekunde Stille, keine Musik.

**Erster Kommentar:** „Welche Zeile auf dem Zettel war die schlimmste?“

**Figuren:** 1. Frau („Du“), Ende zwanzig, die einzige Person im Bild. Herzförmiges Gesicht mit breiter Stirn, kleine runde Nase, weit auseinanderstehende graugrüne Augen, voller Mund, abstehende Ohren, kräftige Schultern, eher klein. Langes, dichtes kupferbraunes Haar. Senfgelbes Schlafhemd mit durchgehender Knopfleiste und hellen Knöpfen, karierte Schlafhose, am Donnerstag graue Strickjacke. Gesicht mit `jung=1`, keine Augenringe.

2. Das Gesicht am Hinterkopf (gehört zur selben Figur, neue Monster-Art `scheitel`). Geschlossen: schnurgerader weißer Scheitel vom Wirbel bis zum Nacken, links und rechts je ein Haarwirbel auf gleicher Höhe. Offen: Der Scheitel klafft als senkrechter Mund, die Lippen sind blasse Kopfhaut, aus deren Rand Haare wachsen. Innen zwei Reihen kleiner, schiefer, gelblicher Zähne, die von links und rechts ineinandergreifen, dahinter dunkel, ein paar nasse Haare kleben quer darüber. Die Haarwirbel öffnen sich gedreht wie eine Blende: zwei milchige, nasse Augen ohne Lider, eines etwas größer. Keine Nase, nur zwei schmale Löcher im Nacken, die einzelne Strähnen einsaugen und ausblasen. Haut schrumpelig wie nach zu langem Baden. Sehr ruhig. Kein Blut, kein Riss.

3. Schwester Mareike: nur Stimme am Handy.

Vier Stimmen: Erzähler (ruhig, männlich), Frau, Schwester, Stimme. Frau und Stimme von derselben Sprecherin, die Stimme nur geflüstert.

**Gegenstände und Griffe:** Orte (3): Schlafzimmer mit Flur und Wohnungstür, Küche, Bad.

Groß und klar zu sehen: Zöpfe mit Scheitel und Knopfleiste (0:00 und Schluss); krummer Zopf (Mo); zwei Zöpfe mit Haarwirbeln (Di); Türkette in der Schiene (Di, Mi); Haargummi mit gerolltem Zettel (Mi); Zettel mit drei Zeilen; Einkaufszettel am Kühlschrank in derselben Handschrift; Shampooflasche ohne Marke; Kissen mit feuchtem Fleck; Staub und Hausschuh unter dem Bett; Handy auf der Kommode mit Aufnahmepunkt; Nachtaufnahme 03:12; Anruf „Mareike“; schwarzer Bildschirm mit Spiegelung; Badschrank mit drei Spiegeln; Haargummis im Becken; dunkler Wandspiegel hinter dem Bett.

Geräusche: Kette, Bettzeug, Lichtschalter, leises Frauensummen, Neonröhre, Haargummis im Becken, Atem durch Haar, feuchtes Öffnen des Mundes.

---

## Sie schläft doch neben dir (`selfie`), rund 1:30

Vorlage: nächtliches Schlafzimmer in Blau, Freundin auf dem Boden, Selfie von ihr auf dem Handy, Uhr oben links ab 3:17, ständiger Wechsel zwischen Zimmer, Handy und Selfie. Neu sind Figuren, Text, der Abend davor, die Umkehrung des Beweisfotos und der Schluss. Du = junge Frau, Ende zwanzig, Ich-Kamera; dein Gesicht sieht man nur einmal, im letzten Foto. Beide Frauen sind erwachsen (Weinflasche, Bürotasche über dem Stuhl).

**Was wirklich passiert:** Beide Jules sind die echte Jule. Beim Lackieren hat sie an deiner linken Hand einen sechsten Finger entdeckt. Seitdem stellt sie sich schlafend und schreibt dir heimlich unter der Decke, mit einem alten Selfie. Ihre Matratze liegt in der Ecke, dein Bett steht zwischen ihr und der Tür. „Geh raus“ soll dich weglocken, damit sie fliehen kann. Das Falsche im Zimmer bist du.

**Drei Zeichen, die nie erwähnt werden**
- **Deine linke Hand**, in jeder Einstellung gleich: sechs Finger, fünf Nägel frisch rot, der sechste ohne Lack. Am Handy liegt der Daumen links, rechts liegen fünf Fingerkuppen statt vier. Nie betonen, nie verstecken. Die rechte Hand bleibt außerhalb des Bildes.
- **Licht an der Wand vor Jule:** Kurz bevor dein Handy vibriert, wird die Tapete vor ihrem Gesicht einen Hauch heller. Jedes Mal.
- **Unter deinem Bett:** Im ersten Bild und beim Aufsetzen liegt halb im Dunkeln eine stille Hand auf den Dielen, fünf Finger, kein Lack, derselbe Ärmel wie deiner, unverletzt. Sie gehört der echten Freundin.

### Ablauf
- *0:00, Uhr 3:17. Ich-Kamera im Bett: vorn deine linke Hand mit dem Handy, darauf bildfüllend das Selfie einer lächelnden Frau mit dunklen Locken. Direkt dahinter auf der Matratze am Boden: dieselbe Frau, dieselben Locken, schlafend mit dem Rücken zu dir. Das Handy vibriert*
- **Erzählerin:** Deine beste Freundin schläft neben dir. Und schickt dir gerade ein Selfie.
- *Sperrbildschirm groß: 3:17, „Jule: Foto“. Dann das Selfie bildfüllend: gemustertes Kissen, helles Fenster hinter ihr*
- **Erzählerin:** Drei Uhr siebzehn. Auf dem Bild liegt Jule in ihrem eigenen Bett.
- *An der Wand hinter der Matratze schwaches Licht, aus. Vibration. Die Nachricht erscheint*
- **Jule (Nachricht):** [uneasy] Ich bin längst zu Hause. Wer liegt da bei dir?
- *Kamera schiebt sich über die Bettkante auf die Schlafende zu: Locken, Leberfleck am Hals. Gegenschnitt: derselbe Leberfleck auf dem Selfie. Die Decke hebt und senkt sich hastig*
- **Erzählerin:** Du beugst dich über die Matratze. Jules Locken. Jules Leberfleck. Sie atmet. Nur viel zu schnell für jemanden, der schläft.
- *Rückblick, warmes Lampenlicht, Uhr 23:04: zwei Weingläser, Fotos auf der Decke. Groß: Jule pinselt Rot auf deine Nägel, vom Daumen an der Reihe nach. Nach dem fünften bleibt der Pinsel in der Luft stehen, ein Tropfen Lack fällt. Was daneben liegt, verdeckt ihr Handrücken*
- **Erzählerin:** Dabei war der Abend wie immer. Rotwein, alte Fotos. Sie hat dir die Nägel lackiert. Und mittendrin aufgehört.
- *Jule nah: Sie sieht einen Moment zu lange nach unten, hebt den Blick und lächelt nur mit dem Mund. Sie schraubt das Fläschchen zu*
- **Jule:** [tired] Du, ich bin plötzlich total müde.
- *Zurück ins Blau, 3:18. Licht an der Wand, Vibration, Nachricht*
- **Jule (Nachricht):** [whispers] Das da unten bin ich nicht. Geh raus. Leise.
- *Blick zur Zimmertür hinter deinem Bett, zur Matratze in der Ecke, aufs Handy. Das Selfie wird größer gezogen: grelle Mittagssonne im Fenster. Schnitt auf dein Fenster: tiefe Nacht*
- **Erzählerin:** Du siehst dir das Selfie genauer an. Hinter Jule scheint die Sonne. Um drei Uhr nachts.
- *Handy groß, deine Nachricht steht im Chat, „Gelesen“. An der Wand der schwache Schein, diesmal länger*
- **Du:** [whispers] Beweis mir, dass du echt bist.
- *Drei Punkte tippen. Lange. 3:19. Nachricht*
- **Jule (Nachricht):** [whispers] Erst du. Zeig mir deine Hand.
- *Totale von der Seite: Matratze in der Ecke, dein Bett davor, die Tür dahinter. Du setzt dich auf, nur als Umriss von hinten. Der Lattenrost knarrt. Die Decke auf der Matratze bewegt sich nicht mehr. Im selben Moment zieht sich die Hand unter deinem Bett ins Dunkle zurück*
- **Erzählerin:** Du setzt dich auf. Das Bett knarrt. Und unten hört das Atmen auf.
- *Ich-Kamera: Deine linke Hand hebt sich als dunkler Umriss vor die Linse. Blitz, alles weiß. Das Foto erscheint nur als kleine, unscharfe Kachel im Chat. 3:20*
- **Erzählerin:** Du hebst die Hand. Du lächelst. Senden.
- *Eine Sekunde nichts. Von oben siehst du jetzt über Jules Schulter: Unter der Decke glüht ein helles Rechteck durch den Stoff*
- **Erzählerin:** Und unter Jules Decke geht ein Licht an.
- *Die Kamera sackt erleichtert ein Stück ab. Das Rechteck zittert*
- **Du:** [laughs] Jule! Das warst die ganze Zeit du?
- *Schnelle Folge, je unter einer Sekunde: Jules Daumen unter der Decke, das Selfie in ihrer Galerie mit Datum vom Juli, der Schein an der Wand. Dann schiebt sie die Decke herunter und dreht sich um, je Auge eine dünne Träne. Sie rückt an die Wand*
- **Erzählerin:** Ein altes Selfie. Ein blöder Scherz. Aber Jule lacht nicht. Sie weint.
- *Sie hält dir ihr Handy mit beiden Händen entgegen. Dein Foto füllt das Bild, zuerst nur die Hand. Die Kamera fährt über die Nägel: rot, rot, rot, rot, rot*
- **Jule:** [whispers] Ich hab dir fünf Nägel lackiert. Und dann war da noch ein Finger.
- *Genau auf „noch ein Finger“: der sechste, ohne Lack. Er krümmt sich als einziger nach hinten. Die Kamera rutscht vom Finger auf dein lächelndes Gesicht dahinter, eine Sekunde, ohne Ton. Harter Schnitt*
- *Letztes Bild = erstes Bild: deine Hand am Handy, Jules Selfie, dahinter Jule. Jetzt sieht man die sechs Finger sofort. Schlusstafel höchstens 3 Sekunden, dann Vibration, Schleife*

Schlusstafel: „Und wo ist die echte?“

### Das Wesen (neue `art`: `naegel`)
Eine nette junge Frau mit etwas zu breitem Lächeln. Statt Zähnen sitzen oben und unten Reihen von **Fingernägeln**, leicht gewölbt, mit hellem Halbmond, jeder in einem eigenen rosigen Nagelbett. Wo die Zunge sein müsste, liegen dicht gedrängt blasse Fingerkuppen, eine drückt die linke Wange von innen nach außen. Kein Blut, keine Wunde. Es weiß selbst nicht, dass es falsch ist, und lächelt deshalb ehrlich.

### Faire Hinweise
Sechs Finger und fünf rote Nägel ab Sekunde 0; der Nagel ohne Lack scheint durch „mittendrin aufgehört“ erklärt. Das Licht an der Wand vor jeder Nachricht. Jule schreibt „Wer liegt da bei dir?“, obwohl du ihr nichts davon erzählt hast. Sie atmet zu schnell, weil sie Angst hat. Nachrichten und Jule haben dieselbe Stimme.

### Bauen
Handygriff einmal bauen und wieder nutzen. Beim Lackieren nur Nahaufnahme, deine Hand liegt flach auf einem Buch. Das Fotografieren passiert hinter dem Blitz. Der sechste Finger sitzt mit eigenem Knöchel sauber neben dem kleinen Finger und sieht in jeder Einstellung gleich aus, er muss gewollt wirken. Untertitel nie auf Nachrichten und nie auf der sechsten Fingerkuppe. Eigene Chat-Oberfläche ohne Marke. Ton fast still: Vibration, Atem, Stoff, ein Knarren.

**Erster Kommentar:** „Boden oder Handy: Wem hättest du geglaubt?“

**Figuren:** 1. Jule, Ende zwanzig, echter Mensch: dunkle, dichte Locken bis zum Kinn, rundes Gesicht mit weichem Kiefer, breite Nase, volle Unterlippe, kleiner Leberfleck seitlich am Hals, klein und kräftig; dunkelgrünes Schlafshirt mit schmalem hellem Rand. Dieselbe Figur als Standbild im Selfie (Sonnenlicht).
2. Du, das Wesen: junge Frau, Ende zwanzig, sonst nur Ich-Kamera, linker Arm und einmal Umriss von hinten; Gesicht nur im letzten Foto. Schmales, langes Gesicht, glatte helle Haare, zu breites, ehrliches Lächeln. Linke Hand mit sechs Fingern (fünf Nägel rot, der sechste ohne Lack). Im Mund Fingernägel statt Zähnen, dahinter Fingerkuppen statt Zunge. Senfgelber Schlafanzugärmel mit Knopf.
3. Die echte Freundin: nur eine Hand mit demselben Ärmel unter dem Bett, fünf Finger, kein Nagellack, unverletzt; zieht sich einmal zurück, wird nie erwähnt.

Drei Stimmen: Erzählerin, Jule (Nachrichten dieselbe Sprecherin, leicht nach Telefon gefiltert), Du.

**Gegenstände und Griffe:** Orte (3): dein Schlafzimmer (Nacht, im Rückblick warm beleuchtet), Jules Bett (ein Standbild), unter Jules Decke (kurze Nahaufnahme).

Dein Handy mit Chat, Sperrbildschirm 3:17 und Kamera; Jules Handy mit Galerie und altem Selfie; Bett mit knarrendem Lattenrost; Gästematratze mit Kissen und dicker Decke; roter Nagellack mit Pinsel; zwei Rotweingläser und Flasche; alte Fotos; Buch als Unterlage; Nachttisch mit Lampe; Tapete mit Lichtschein; Fenster mit Nacht; Zimmertür hinter dem Bett; Bürotasche über dem Stuhl; im Selfie gemustertes Kissen und sonniges Fenster.

---

## Er hat meine Schuhe (`unterbett`), rund 1:30

Vorlage: Du liegst unter dem Bett, jemand setzt sich darauf, zu sehen sind nur seine Schuhe. Übernommen sind Erzähler in Du-Form, eine eingeblendete Regel, Handy mit Notruf und der schnelle Wechsel zwischen Schuhen, Gesicht und Handy. Eigene Arbeit sind Text, Regel (Schuhspitzen), Figuren, Ablauf und Schluss.

**Was wirklich passiert:** Der Mann auf dem Bett ist Jonas, dein echter Mann. Er kommt spät von der Schicht, schließt leise auf, findet das Bett leer und ruft dich an. Das unter dem Bett ist nicht Jonas. Es will, dass du still bist, bis er wieder geht.

**Bildregel:** Die Kamera liegt fast immer auf dem Boden, Lattenrost als dunkle Decke, Schuhe im hellen Streifen. Alle drei Hände des Wesens sind **rechte** Hände mit demselben Ring. Bis zum Schluss ist nie mehr als eine im Bild. Bei jeder geflüsterten Zeile liegt irgendwo eine flache Hand auf dem Teppich, deren Rücken im Takt der Silben zuckt. Ein sprechender Mund ist nie zu sehen. Flüstern und Jonas sind dieselbe Stimme.

- *0:00. Boden, ganz nah. Links Neles Gesicht, Augen weit offen. Aus dem Schwarz hinter ihr liegt eine Männerhand mit Ehering fest über ihrem Mund. Rechts hinten im Lichtstreifen zwei Schuhe. Die Latten biegen sich, Staub rieselt*
- **Erzähler:** Du liegst unter deinem Bett. Und oben setzt sich jemand hin.
- *Rückblick, höchstens zwei Sekunden: Wecker 2:51, Nele schläft, ihr Arm hängt über die Bettkante. Seine Betthälfte ist glatt und unbenutzt. Eine Hand mit Ring greift ihren Unterarm, sie kommt von **unten** ins Bild. Ruck, dunkel*
- **Erzähler:** Dein Mann hält dir den Mund zu. Er hat dich gerade noch zu sich heruntergezogen.
- *Nele will den Kopf drehen. Die Hand schiebt ihr Gesicht sanft wieder nach vorn. Neben ihrem Ohr liegt eine flache Hand auf dem Teppich*
- **Flüstern:** [whispers] Ganz still. Behalt seine Schuhe im Auge.
- *Regeltafel, zwei einfache Zeichnungen von oben: Bett, Tür, Schuhabdrücke. Grün: „SPITZEN ZUR TÜR: ER GEHT“. Rot: „SPITZEN ZU DIR: ER WEISS ES“. Danach zwei Sekunden nur die Schuhe, Spitzen zur Tür. Ein Fuß wippt, bleibt stehen*
- **Erzähler:** Zeigen die Spitzen zur Tür, geht er wieder. Zeigen sie zu dir, weiß er, wo du bist.
- *Wohnungstür von außen, nah: Schloss unbeschädigt. Ein Schlüssel dreht sich langsam, eine Hand hält die Tür fest, damit sie nicht zufällt. Der Ring daran glänzt*
- **Erzähler:** Er ist nicht eingebrochen. Er hat aufgeschlossen. Ganz leise, damit keiner aufwacht.
- *Neles Augen, sehr nah*
- **Flüstern:** [whispers] Er hat meinen Schlüssel.
- *Kamera kriecht auf die Schuhe zu: schwarzes Leder, am linken ein offener, leuchtend roter Schnürsenkel. Eine Sekunde Tageslicht: Neles Finger ziehen denselben Schnürsenkel durch dieselbe Öse*
- **Erzähler:** Dann siehst du den roten Schnürsenkel. Den hast du selbst eingefädelt.
- *Die Hand an ihrem Unterarm schließt sich fester*
- **Flüstern:** [whispers] Meine Schuhe hat er auch.
- *Neles freie linke Hand zieht am Ladekabel das Handy von der Bettkante. Wähltasten, der Daumen tippt 1, 1. Bläuliches Licht auf ihrem Gesicht, es reicht fast bis zu den Schuhen*
- **Erzähler:** Du ziehst dein Handy zu dir. Eins, eins …
- **Flüstern:** [whispers] Mach das aus! Er sieht das Licht.
- *Display flach in den Teppich, dunkel. Von oben fällt kaltes Licht an der Matratzenkante herab auf die Schuhe. Leises Freizeichen: tuut*
- **Erzähler:** Du drückst es in den Teppich. Dafür wird es oben hell. Er ruft jemanden an.
- *Tuut von oben, Surren unter ihrer Hand. Noch einmal, genau gleichzeitig*
- **Erzähler:** Und in deiner Hand fängt es an zu vibrieren.
- *Sie dreht das Handy um: „Jonas“, ein Herz, ein Foto seiner Schuhe mit dem roten Schnürsenkel neben ihren*
- **Erzähler:** Auf dem Display steht: Jonas. Dein Mann.
- *Neles Augen wandern vom Display zu den Schuhen und dann, ohne den Kopf zu drehen, nach hinten*
- **Flüstern:** [whispers] Mein Handy hat er auch.
- *Die Latten heben sich. Erst dreht sich der rechte Schuh, dann der linke. Die Spitzen zeigen genau in die Kamera. Unten kurz die rote Tafel*
- **Erzähler:** Er steht auf. Die Schuhspitzen drehen sich zu dir.
- *Ein Knie senkt sich auf den Teppich, dann das zweite. Der Saum der Bettdecke bewegt sich. Kein Gesicht*
- **Jonas:** [worried] Nele? Mit wem flüsterst du da?
- *Nele hat kein Wort gesagt. Sie will antworten. Die Hand drückt zu*
- **Flüstern:** [whispers] Und meine Stimme.
- *Stille. Im hellen Streifen vor dem Bett stützt sich Jonas’ Hand auf den Teppich, der Goldring blitzt. Vorn im selben Bild liegt eine zweite, gleiche Männerhand über Neles Mund, ihr Ring glänzt nicht. Ihre Augen gehen von der einen zur anderen*
- **Erzähler:** Dein echter Mann kniet vor dem Bett. Das hier unten hat drei Hände.
- *Nur Tuten und Surren. Das Display pulsiert, jeder Lichtstoß zeigt etwas Neues. Erster: die rechte Hand mit Ring auf ihrem Mund. Zweiter, Kamera weiter zurück: noch eine rechte Hand mit Ring um ihren Arm. Dritter: Die flache Hand neben ihrem Ohr dreht sich um. In der Handfläche öffnet sich ein Mund*
- **Erzähler:** Eine liegt auf deinem Mund. Eine hält deinen Arm. Und die dritte flüstert.
- *Die Lippen in der Handfläche formen lautlos „Ganz still“. Der Anruf bricht ab, Schwarz. Schlusstafel höchstens 3 Sekunden, dann schließt das erste Bild nahtlos an: eine Hand auf ihrem Mund*

Schlusstafel: „Wem hättest du geglaubt: oben oder unten?“

**Faire Hinweise:** Seine Betthälfte ist unbenutzt. Die Hand im Rückblick kommt von unten. Er schließt leise auf, um dich nicht zu wecken, so handelt kein Einbrecher. „Behalt seine Schuhe im Auge“ heißt: Dreh dich nicht um. Jonas’ Ring im Flur glänzt, die Ringe unter dem Bett nie. Der Notruf darf nicht gewählt werden.

**Heikle Stellen:** Hand auf dem Mund zuerst bauen: beide Lippen bedeckt, Daumen auf der einen Wange, Finger auf der anderen, Nase frei, Schatten dazwischen. Im Rückblick schneiden, sobald die Finger schließen. Handy am Kabel ziehen, Schnitt, liegt in der Hand. Schuhe drehen sich in zwei klaren Schritten mit Gewicht. Aufklappende Handfläche 1 bis 2 Sekunden im Takt der Lichtstöße.

**Ton:** Fast nur Atem durch die Nase, Holz, Stoff. Keine Musik bis zum Freizeichen, danach ein einzelner tiefer Ton, der mit dem Anruf abreißt. Flüstern trocken und sehr nah, Jonas gedämpft.

**Erster Kommentar:** „Ab welcher Stelle hast du gewusst, wer der Falsche ist?“

**Figuren:** 1. Nele („Du“), um die 30, spricht nicht: breites, rundes Gesicht mit Sommersprossen, weiches Kinn, kurze Stupsnase, große, etwas abstehende Ohren, weit auseinanderstehende graugrüne Augen, kurze dunkelblonde Locken, kleiner, kräftiger Körper. Graublau gestreifter Schlafanzug mit Kragen. Keine Augenringe, `jung=1`. Sie spielt fast nur mit den Augen.

2. Jonas, Mitte 30, ihr echter Mann: nur Schuhe, Hosenbeine, Knie und eine Hand (im Flur an Schlüssel und Tür, am Schluss flach auf dem Teppich vor dem Bett). Große, schmale Füße, dunkelgraue Arbeitshose mit hellem Farbfleck am Saum, schwarze Lederschuhe, links ein roter Schnürsenkel. Echter, glänzender Goldring. Gesicht nie zu sehen.

3. Das Wesen unter dem Bett (neue Art `handmund`): Es hat sich flach wie ein feuchtes Laken zwischen die Latten gelegt und trägt keinen Kopf. Aus dem Rand wachsen zu lange, knochenlos gebogene Unterarme, jeder endet in derselben rechten Männerhand, nach Jonas geformt. Der Ehering ist nachgemacht: kein Metall, sondern ein glatter, wachsiger Wulst aus Haut. In der dritten Handfläche sitzt quer entlang der Lebenslinie ein ganzer Menschenmund mit rissigen, nassen Lippen und einem festen Gebiss aus zu kleinen Zähnen. Die Zunge ist dort angewachsen, wo der Puls sitzt, und schiebt beim Sprechen die Haut am Handgelenk hoch. Bis zum Schluss sieht man immer nur eine ganz normale Männerhand.

Zwei Sprecher: Erzähler (ruhig) und Jonas, der auch das Flüstern spricht (warm).

**Gegenstände und Griffe:** Orte: Schlafzimmer mit dem Raum unter dem Bett (Hauptort: Bettgestell mit 25 bis 30 cm Bodenabstand, biegsame Latten, Matratze, Decke mit hängendem Saum, Teppich, Fußleiste, Steckdose, halb offene Tür mit Flurlicht, Staubflusen, eine einzelne Socke); Wohnungstür von außen als Nahaufnahme.

Groß zu sehen: schwarze Lederschuhe mit rotem, offenem Schnürsenkel links; Wecker 2:51; glatte, unbenutzte Betthälfte; Regeltafel als Einblendung; Türschloss mit Schlüssel; Neles Handy am Ladekabel, erst Wähltasten „11“, dann Anruf „Jonas“ mit Foto; Lichtschein von Jonas’ Handy (das Handy selbst nie im Bild); echter Goldring im Flur und am Schluss vor dem Bett, falsche Ringe aus Haut unter dem Bett; Mund in der Handfläche.

Geräusche: Latten knarren, Stoff, Schlüssel im Schloss, gedämpftes Freizeichen, Handy surrt auf Teppich, Knie auf Teppich, Atem durch die Nase.

---

## Wenn der Regen über dir verstummt (`dachluke`), rund 1:35

Vorlage: Querschnitt mit Regen oben und Bett unten, Rückblende zum gemütlichen Einschlafen, Geräusch weg, Blick nach oben, Enthüllung auf der Luke, Schluss als Spiegel des Anfangs. Neu: Wohnmobil statt Bunker, ein einzelnes Wesen statt einer Menge, eine Stimme am Telefon und eine Wendung, die das Einschlafen vom Anfang umdeutet. „Du“ = junge Frau, Ich-Kamera im Wechsel mit Querschnitt und Außenbildern. Uhr oben links.

**Grundregel:** Abends ist draußen alles trocken und sternenklar. Das wird nie gesagt, aber ehrlich gezeigt. Das Trommeln am Abend und das Trommeln am Schluss sind **dieselbe Aufnahme**. Der echte Regen ab 3 Uhr klingt anders: breiter, gleichmäßiger.

**Was wirklich passiert:** Das Wesen trommelt mit den Fingern wie Regen, damit du einschläfst. Mit dem Ohr an der Scheibe hört es, wann du schläfst. Dann hört es auf und öffnet die Riegel. Der echte Regen verrät es, weil er seinen Rücken trifft statt der Luke.

### 1. Aufhänger, Uhr 3:12
- *Querschnitt durch das Wohnmobil bei Nacht. Oben peitscht Regen, auf Boden und Motorhaube springen die Tropfen. Auf dem Dach über dem Bett ein langer, nasser, dunkler Buckel, an dem das Wasser seitlich abläuft. Direkt darunter du im Bett, Augen offen. Ton: draußen Regen, innen abrupt still*
- **Erzähler:** Draußen gießt es. Nur auf deiner Dachluke ist es still.

### 2. Vier Stunden vorher, Uhr 23:04
- *Leerer Campingplatz unter Kiefern, trockener Sandweg, Sterne. Das Wohnmobil rollt aus, Scheinwerfer aus. Hinten auf dem Dach liegt etwas wie eine zusammengerollte graue Plane. Schnitt: Deine Hand drückt den vierten Riegel zu, Klack. Alle vier zu, dahinter Sterne*
- **Erzähler:** Vier Stunden vorher. Du parkst dein Wohnmobil auf einem leeren Campingplatz. Luke zu, vier Riegel.
- *Handy auf der Decke, eine Sekunde lesbar, nicht vorgelesen: „23:06, trocken. Regen ab 3 Uhr“. Lampe aus. Die Luke jetzt ganz schwarz, keine Sterne mehr. Es trommelt, sanft und unregelmäßig. Seitenfenster im Anschnitt: trocken. Du ziehst die Decke hoch, die Augen fallen zu*
- **Erzähler:** Dann trommelt es, genau über deinem Bett. Tock. Tock, tock. Das schönste Geräusch zum Einschlafen.

### 3. Das Klacken, Uhr 3:10
- *Schwarz. Klack, dasselbe Geräusch wie beim Zumachen. Deine Augen groß, sie gehen auf*
- **Erzähler:** Kurz nach drei macht es Klack. Du bist wach.
- *Blick nach vorn durchs Fahrerhaus: Wasser strömt über die Windschutzscheibe, Tropfen springen auf der Motorhaube. Langsamer Schwenk nach oben zur dunklen Luke, dabei wird der Ton leer*
- **Erzähler:** Vorn auf der Motorhaube prasselt es. Über dir: nichts.

### 4. Falten
- *Deine Hand hält das Handy mit Lampe gerade nach oben. Der Lichtkegel wandert auf die Luke. Hinter dem klaren Kunststoff liegt etwas Weißes flach an, von Rand zu Rand, tief gerunzelt*
- **Erzähler:** Du leuchtest hoch. Wo sonst der Himmel ist, sind Falten. Weiß und schrumpelig, wie Finger nach dem Baden.
- *Blitz. Schnitt nach außen aufs Dach: das Wesen in ganzer Länge, flach wie ein nasser Lappen. Zweiter Blitz, von innen: der Bauch voller Finger, dicht an dicht, alle reglos*
- **Erzähler:** Dann blitzt es. Es sind Finger. Dutzende, an einem einzigen Bauch.
- *Der Lichtkegel findet die Mitte der Luke: eine große, nasse Ohrmuschel, platt an die Scheibe gedrückt. Dein Atem stockt. Die Muschel dreht sich ein kleines Stück nach*
- **Erzähler:** Und mittendrin ein Ohr, groß wie ein Teller. Es horcht.
- *Lichtkegel zum Rand: Aus dem Lüftungsschlitz hängt ein viel zu langer, aufgeweichter Finger und tastet am dritten Riegel. Zwei Riegel stehen offen*
- **Erzähler:** Zwei Riegel sind schon offen.
- *Gang, Fahrersitz, Zündschlüssel mit Anhänger. Zurück zum Finger. Dann dein Daumen auf dem Display: „Platzwart Krüger, Tag und Nacht“*
- **Erzähler:** Drei Schritte bis zum Fahrersitz. Du traust dich nicht mal aus dem Bett. Du rufst den Platzwart an.

### 5. Der Anruf, Uhr 3:12
- *Häuschen an der Schranke. Krüger im Unterhemd am Tisch, Hörer am Ohr, Wanduhr 3:12, hinter ihm das Fenster*
- **Krüger:** [sleepy] Ja? Krüger.
- *Du unter der Decke, das Display beleuchtet dein Gesicht, die Lippen bewegen sich kaum*
- **Du:** [whispers] Auf meinem Dach liegt was.
- *Krüger reibt sich das Auge*
- **Krüger:** Bei dem Wetter? Das ist ein Ast.
- *Groß: Der Finger am Schlitz bleibt stehen, als höre er zu*
- **Du:** [whispers] Der Ast hat Finger.
- *Krüger richtet sich auf und ist wach*
- **Krüger:** [serious] Licht aus. Seit wann liegt es da?
- *Klick, dunkel. Nur noch Handylicht auf deiner Wange*
- **Du:** [whispers] Keine Ahnung. Beim Einschlafen hab ich nur den Regen gehört.
- *Krüger dreht den Kopf zum Fenster. Draußen Regen, aber unter seinem Auto ist der Asphalt noch hell und trocken. Er sieht zur Uhr*
- **Krüger:** [confused] Welchen Regen? Es regnet erst seit zehn Minuten.

### 6. Schluss
- *Zwei Sekunden nichts. Dein Gesicht: Du verstehst es. Dann: Tock. Tock, tock. Genau das Geräusch vom Abend. Hinter dem Kunststoff heben und senken sich die Fingerspitzen, eine nach der anderen, wie Tropfen. Das Ohr liegt still und wartet*
- **Erzähler:** [softly] Da trommelt es wieder, genau über deinem Bett. Es war nie Regen.
- *Der lange Finger am Schlitz dreht den dritten Riegel, er klappt lautlos auf. Das Ohr rückt dichter an die Scheibe*
- **Erzähler:** Das Ding trommelt dich in den Schlaf. Dann macht es die Luke auf.
- *Dein Gesicht nah: Die Augen sind voller Angst, und die Lider werden schwer. Sie fallen zu, gehen auf, fallen zu. Kamera fährt zurück in den Querschnitt vom ersten Bild*
- **Erzähler:** Und das Schlimmste: Du wirst müde.
- *Schlusstafel höchstens 3 Sekunden über dem Querschnitt, das Trommeln läuft weiter. Auf dem letzten Bild reißt es ab, deine Augen gehen auf: Schleife. „Draußen gießt es. Nur auf deiner Dachluke ist es still“ ist jetzt die Fortsetzung*

Schlusstafel: „Losfahren oder schlafend stellen?“

**Faire Hinweise:** „graue Plane“ auf dem Dach; Sterne in der Luke, dann plötzlich keine mehr; trockener Weg, trockenes Seitenfenster, Wetteranzeige; Trommeln nur „genau über deinem Bett“; das Klack ist derselbe Riegel wie am Abend.

**Ton:** Fingertrommeln auf Kunststoff, eine Aufnahme, Schläge am Schluss genau auf den Fingerspitzen. Regen nur, wenn das Bild ihn zeigt. Unter der Luke echte Stille. Telefonfilter jeweils auf der Seite, die man nicht sieht.

**Erster Kommentar:** „Könntest du heute Nacht noch bei Regen einschlafen?“

**Figuren:** 1. Du: Frau, Mitte zwanzig. Breites Gesicht mit kleinem runden Kinn, große, leicht schräge Augen, schmaler Nasenrücken, kleiner Mund, winzige anliegende Ohren, zierlich. Kurze schwarze Haare mit Pony, blaugrauer Schlafpulli. Meist Ich-Kamera, im Querschnitt und in Nahaufnahmen im Bett zu sehen. Keine Augenringe.

2. Krüger, Platzwart: um 60, schwer und breitschultrig, kurzer Hals. Quadratischer Kopf, breiter Kiefer mit leichtem Doppelkinn, kleine tief liegende Augen, knollige Nase, breiter schmaler Mund, lange fleischige Ohren. Glatze mit grauem Haarkranz, geripptes Unterhemd in Olivgrün, Hosenträger. Sitzt nur.

3. Der Trommler (neue Art `fingerbauch`): rund vier Meter lang und nur handhoch, liegt wie ein nasser Lappen über dem hinteren Dach. Haut kreideweiß, aufgeweicht und tief gerunzelt wie Finger nach Stunden im Wasser, an den Rändern wellig. Der ganze Bauch ist voller Finger, in krummen Reihen, verschieden lang, mit weich gewordenen Nägeln; sie trommeln einzeln wie Tropfen. Es hat keinen Kopf und kein Gesicht. An seiner Stelle sitzt mitten im Bauch ein einziges, tellergroßes Ohr mit schlaffer, nasser Muschel, aus dem Gehörgang wächst ein dünner Finger, der sich beim Horchen langsam krümmt. Vier dünne, zu lange Arme liegen gestreckt an der Dachkante, einer endet am Lüftungsschlitz. Fast reglos, dann nur die Fingerspitzen. Kein Blut, keine Wunden.

Drei Stimmen: Erzähler, Du (junge Frau), Krüger (Mann um 60).

**Gegenstände und Griffe:** Orte (3): Wohnmobil innen (Heckbett, Dachluke, Gang, Fahrerhaus), zugleich als Querschnitt; Campingplatz außen (einmal trocken mit Sternen, einmal im Regen); Platzwart-Häuschen (Tisch, Wanduhr, Fenster mit Blick auf Auto und Schranke).

Dachluke aus klarem, leicht zerkratztem Acryl mit Rahmen, Dichtung, Lüftungsschlitz und vier Drehriegeln (abends alle zu, 3:10 zwei offen, am Schluss drei); „graue Plane“ auf dem Dach; Handy mit drei Anzeigen (Wetter „23:06, trocken. Regen ab 3 Uhr“, Lampe, Anruf „Platzwart Krüger, Tag und Nacht“); Leselampe; Bettdecke; Zündschlüssel mit Anhänger; Krügers Telefon mit Hörer; Wanduhr 3:12; Krügers Auto mit trockenem Asphalt darunter; Kaffeetasse.

Heikle Griffe (3): vierten Riegel zudrücken; Handy mit Lampe gerade nach oben; Hörer am Ohr. Finger des Wesens und Riegel gemeinsam bewegen, das dritte Aufklappen halb im Dunkeln.

Neue Geräusche: Fingerkuppen trommeln auf Kunststoff; Drehriegel klackt.

---

## An beiden Türen (`familienwort`), rund 1:25

Vorlage: dieselbe Frau an zwei Türen, ein geheimes Wort als Prüfung, die Ruhige kennt es, die Weinende nicht, Warten bis zum Morgen. Hier alles mit Erwachsenen: ein Backsteinhaus am Moor in Friesland, ein Flur mit einer Tür an jedem Ende. Du = der Ehemann, Ich-Kamera im Wechsel mit Außenbildern. Beide Frauen tragen denselben roten Regenmantel. Kein Name fällt.

**Was wirklich passiert:** Vor drei Wochen hat sich deine Frau im Moor verlaufen. Was nach Hause kam, war nicht sie. Es hat seitdem bei dir gelebt, dir von falschen Gesichtern erzählt und das geheime Wort eingeführt, für genau die Nacht, in der die echte zurückfindet. **Jede Regel in diesem Film stammt von ihr.** Die Frau hinten ist die echte, die vorn ist das Böse. Das wird am Schluss ausgesprochen.

- *0:00. Geteiltes Bild, Regennacht: links die Haustür mit kleinem Rautenfenster, rechts die Küchentür mit großer Scheibe. Hinter beiden dieselbe Frau im roten Regenmantel. Beide heben in derselben Sekunde den Kopf*
- **Erzähler:** Deine Frau steht zweimal vor dem Haus.
- *Blick von schräg oben: Reetdach, ein roter Mantel vorn, einer hinten. Die Kamera steigt, dahinter liegt schwarz das Moor. Vom Moor führen nasse Fußspuren nur zur Hintertür*
- **Erzähler:** Eine vorn, eine hinten. Und eine von beiden kommt aus dem Moor.
- *Flur, Ich-Kamera. Am Kühlschrank im Hintergrund ein Kalenderblatt, ein Tag vor drei Wochen eingekringelt. An der Wand das gerahmte Hochzeitsfoto*
- **Erzähler:** Zum Glück habt ihr für solche Nächte ein geheimes Wort.
- *Du gehst auf die Haustür zu, die Hand flach neben dem Rautenfenster*
- **Du:** Das Wort?
- *Durch die Raute, sehr nah: Sie lächelt, Regentropfen auf der Kapuze. Hinter ihr nur Dunkelheit*
- **Frau vorn:** [warmly] Holunder. Mach auf, Schatz, ich bin klatschnass.
- *Deine Hand geht zum Riegel. Da ruckt am anderen Ende des Flurs die Klinke der Küchentür, einmal, zweimal. Du fährst herum*
- **Erzähler:** Richtig. Da rüttelt es hinten an der Küchentür.
- *Durch die Küche auf die Scheibe zu: beide Hände flach am Glas, ihr Atem beschlägt es*
- **Du:** Erst das Wort!
- *Ihr Gesicht nah, je Auge eine Träne. Sie schüttelt den Kopf*
- **Frau hinten:** [crying] Welches Wort? Wir hatten nie eins!
- *Schnitt durch den ganzen Flur zur Raute: Sie lächelt noch immer, geduldig*
- **Frau vorn:** Hör nicht hin. Genau davor hab ich dich gewarnt.
- *Mitte des Flurs, du stehst genau zwischen beiden Türen*
- **Du:** Wo haben wir geheiratet?
- *Raute: sofort, ohne nachzudenken*
- **Frau vorn:** Auf Amrum. Im Regen.
- *Küchentür: Sie schlägt mit der flachen Hand ans Glas*
- **Frau hinten:** [crying] Auf Amrum! Dir ist der Ring ins Watt gefallen!
- *Schwenk auf das Hochzeitsfoto: Braut und Bräutigam knien lachend im Watt und suchen. Von der Küchentür aus ist es gut zu sehen*
- **Frau vorn:** Das sieht sie auf dem Foto im Flur, Schatz.
- *Du lehnst dich an die Flurwand. Rückblick, eine Sekunde: deine Frau abends am Küchentisch, sie legt dir die Hand auf den Arm und redet leise. Wanduhr, die Zeiger laufen von zwei auf sieben*
- **Erzähler:** Bei Tageslicht zerfällt das falsche Gesicht, hat deine Frau gesagt. Also wartest du.
- *Graues Licht wandert über Moor, Hof und Türen. Es trifft beide Gesichter voll. Nichts zerfällt*
- **Erzähler:** Sieben Uhr. Es wird hell. Und beide stehen noch da.
- *Nah: die Finger am Küchenglas, unter jedem Nagel schwarzer Schlamm. Schnitt: das saubere, freundliche Gesicht in der Raute. Dein Daumen schiebt den Riegel der Haustür zurück, sie tritt ein, das Gesicht dir zugewandt*
- **Erzähler:** Die hinten hat Schlamm unter den Nägeln. Die vorn kennt das Wort. Du machst vorn auf.
- *Die Haustür fällt ins Schloss. Stille. Du siehst zur Küchentür: Sie weint nicht mehr. Sie starrt an dir vorbei*
- **Erzähler:** Da hört hinten das Weinen auf.
- *Ganz nah am Glas, müde, klar*
- **Frau hinten:** Seit wann habt ihr dieses Wort?
- *Dein Blick geht zum Kalenderblatt mit dem Kringel*
- **Du:** Seit drei Wochen. Seit du aus dem Moor zurück bist.
- *Ihre Hand rutscht am Glas herunter und zieht eine Spur aus Moorwasser*
- **Frau hinten:** [whispers] Ich bin erst heute zurück.
- *Vollkommene Stille. Hinter dir raschelt Stoff: Sie hängt den nassen Mantel an den Haken. Du drehst dich um. Sie lächelt dich an, makellos*
- **Erzähler:** Drei Wochen lang hast du mit der Falschen gelebt.
- *Im Flurspiegel hinter ihr siehst du zum ersten Mal ihren Rücken. Es gibt keinen. Sie ist hinten offen und hohl wie ein morscher Baumstamm. Innen ziehen blasse Wurzeln an der Rückseite des Gesichts, und das Lächeln wird breiter*
- **Frau vorn:** [warmly] Das Wort war meine Idee, Schatz. Damit du sie draußen lässt.
- *Kamera weicht zur Küchentür zurück. In der Scheibe liegen beide Gesichter nebeneinander: die eine draußen, die andere als Spiegelung hinter dir. Beide heben in derselben Sekunde den Kopf. Das ist wieder das erste Bild. Schlusstafel höchstens 3 Sekunden, Schleife*

Schlusstafel: „Hättest du dem Wort geglaubt?“

**Das Wesen (neue Art `hohl`).** Von vorn eine vollkommen normale, freundliche Frau. Von hinten fehlt alles: Vom Hinterkopf bis zur Hüfte ist sie offen wie ein ausgehöhlter, morscher Baum, die Ränder eingerollt und weich wie nasse Rinde. Man sieht das Gesicht von innen, dünn wie eine Maske, die Augäpfel als zwei helle Kugeln von hinten. Dutzende blasse Wurzeln mit feinen Härchen haken in Mundwinkel, Lider und Zunge und ziehen daran wie an Fäden. Unten steht schwarzes Moorwasser, darin sitzt etwas Kleines, Zusammengerolltes mit zu vielen Gelenken und zieht. Kein Blut, keine Wunde, kein Fleisch, nur Torf, Rinde und Wurzeln. Sie bewegt sich ruhig, nur kommt jede Miene einen Moment nach dem Ruck an der Wurzel.

**Faire Hinweise beim zweiten Sehen:** „Genau davor hab ich dich gewarnt“ und „hat deine Frau gesagt“: Alle Regeln stammen von ihr. Eingekringelter Tag vor drei Wochen. Fußspuren aus dem Moor nur nach hinten, denn die andere war schon hier. Kein Gesicht zerfällt bei Tageslicht, also stimmte schon diese Regel nicht. Sie tritt ein, ohne dir je den Rücken zu zeigen.

**Bauen:** Beide Frauen sind dasselbe Modell, nur Mimik und Schlamm verschieden, eine Sprecherin in zwei Aufnahmen. Diese Ähnlichkeit ist gewollt. Die hohle Rückseite ist ein eigenes Teil und nur im Spiegel zu sehen, rund zwei Sekunden, die Wurzeln bewegen sich kurz vor dem Mund. Griffe: Riegel zurückschieben (Nahaufnahme), sonst nur flache Hände am Glas. Den Mantel aufhängen nur hören, dann hängt er.

**Ton:** Regen nur in den Außenbildern, Uhrticken nur beim Zeitsprung. Nach „Ich bin erst heute zurück“ zwei Sekunden ganz still, bis auf den Stoff.

**Erster Kommentar:** „Welche Tür hättest du aufgemacht?“

**Figuren:** 1. Die Frau (einmal vorn, einmal hinten, dasselbe Modell), Mitte dreißig: langes, schmales Gesicht mit hohen Wangenknochen, kräftige gerade Nase, breiter Mund mit schmaler Oberlippe, hellgraue Augen, kurze anliegende Ohren, groß und sehnig. Weizenblondes, nasses Haar unter der Kapuze, roter Regenmantel. Vorn: sauber, trocken-freundliches, zu geduldiges Lächeln. Hinten: verweint, Haar mit Moorresten, Mantel verblichen und schmutzig, schwarzer Schlamm unter den Nägeln.
1b. Die Frau vorn ohne Mantel: von vorn unverändert, von hinten hohl (neue Art `hohl`), nur im Flurspiegel zu sehen.
2. Du, der Ehemann, Ende dreißig: nur Hände und dunkelblauer Strickärmel in der Ich-Kamera, dazu auf dem Hochzeitsfoto: rundes, breites Gesicht, weiches Kinn mit Grübchen, kleine Knubbelnase, große abstehende Ohren, rotblonder Haarkranz, gedrungen.

Vier Rollen, drei Sprecher: Erzähler, Du, beide Frauen von derselben Sprecherin in zwei Aufnahmen.

**Gegenstände und Griffe:** Orte (2): Flur mit Haustür, Küchenende und Küchentür; Backsteinhaus mit Reetdach und Moor von außen und oben.

Haustür mit kleinem Rautenfenster und Riegel; Küchentür mit großer Scheibe und Klinke; zwei rote Regenmäntel (einer sauber, einer verblichen); nasse Fußspuren vom Moor zur Hintertür; Kalenderblatt mit eingekringeltem Tag vor drei Wochen; gerahmtes Hochzeitsfoto (beide knien lachend im Watt und suchen den Ring); Wanduhr von zwei bis sieben; Flurspiegel gegenüber den Kleiderhaken; beschlagener Fleck und Schlammspur an der Küchenscheibe; Küchentisch im Rückblick.

Geräusche: Regen (nur außen), Klinke, flache Hand am Glas, Riegel, Tür ins Schloss, nasser Stoff, leises Knacken wie morsches Holz.

---

## Der Schacht hinter deinem Haus (`schacht`), rund 1:40

Vorlage: ein Schacht, der alles verschwinden lässt, Wiederholung mit steigendem Einsatz, und einmal bleibt etwas liegen. Übernommen sind Aufhänger, Tempo, der Blick von oben hinein und von unten hinauf und die eine Signalfarbe. Ort, Grund, Figuren, Regel und Schluss sind eigene Arbeit.

**Du** = Mitarbeiter eines Sägewerks im Harz, nur Ich-Kamera, Hände und Ärmel. Kein Held: Du hast gestohlen und willst es vertuschen. Gewalt nur als Schatten, Schnitt und Stille, kein Blut, keine Verletzung. Alles entsättigt, nur der Schacht hat Farbe: **krankes, feuchtes Rosagrau in den Fugen**, von Szene zu Szene stärker.

**Die Regel:** Der Schacht nimmt nur, was keiner vermisst. Der Chef verschwand, weil niemand fragte. Jonas bleibt, weil ihn das halbe Dorf sucht. Du hast den Einzigen hinuntergestoßen, der an dich gedacht hat.

- *0:00. Blick senkrecht in den runden, gemauerten Schacht. Unten im Lichtkegel liegt ein Mann im hellen Mantel, wie schlafend. Einblendung GESTERN. Harter Schnitt, dasselbe Bild: leer, nur ein Abdruck im Laub. HEUTE. Das Laub hebt und senkt sich ganz leicht*
- **Erzähler:** Gestern lag dein Chef da unten. Jetzt ist er weg.
- *Rückblende: Büro bei Nacht, Geldkassette, deine Hand auf Scheinen, in der Tür blitzt eine runde gelbe Brille. Schnitt: bemooster Steinrand hinter einem kleinen dunklen Haus, Tannen, Nebel. Nur Schatten auf den Steinen: zwei Umrisse, einer kippt. Die gelbe Brille fällt ins Gras. Die Kamera wartet auf ein Geräusch, das nicht kommt*
- **Erzähler:** Er hatte gemerkt, dass du in die Kasse greifst. Hinter deinem Haus ist ein alter Schacht. Ein Stoß. Und kein Aufprall.
- *Blick von unten: runder Himmel, eine fleckige Matratze kippt über den Rand auf die Kamera zu. Gleiche Einstellung: ein alter Kühlschrank von der Sackkarre, die Tür klappt auf. Schwarz. Morgenlicht, Blick hinunter: nichts als Laub*
- **Erzähler:** Du willst es genau wissen. Du wirfst eine alte Matratze hinein. Dann den kaputten Kühlschrank. Am nächsten Morgen: alles weg.
- *Büro am Tag: leerer Chefsessel, kalter Kaffee mit Haut, Telefon ohne Lämpchen, ein Bilderrahmen mit dem Gesicht nach unten. Hinter der Glasscheibe laufen Umrisse vorbei, keiner schaut herein*
- **Erzähler:** Im Sägewerk bleibt sein Stuhl leer. Keiner fragt nach ihm. Nicht mal seine Frau.
- *Dämmerung, Garten. Jonas von der Brust aufwärts, warmes Kerzenlicht von unten auf dem Gesicht, er strahlt*
- **Erzähler:** Am Abend steht Jonas mit Kuchen in deinem Garten.
- **Jonas:** [warmly] Du hast doch morgen Geburtstag. Weiß ja sonst keiner.
- *Sein Blick wandert ins Gras. Nah: die gelbe Brille zwischen den Halmen. Schnitt: Er hält sie am Bügel zwischen Daumen und Zeigefinger ins Licht*
- **Erzähler:** Dann sieht er etwas im Gras. Die Brille vom Chef.
- *Er lächelt noch, sieht von der Brille zum Schacht und von dort zu dir*
- **Jonas:** Wieso liegt die hier?
- *Dein Schatten fällt über sein Gesicht. Harter Schnitt: Der Kuchen liegt im Gras, die Kerze brennt noch zwei Sekunden und geht aus. Ein dünner Rauchfaden. Wieder kein Aufprall*
- **Erzähler:** Kurz darauf liegt nur noch der Kuchen da.
- *Morgen. Genau das erste Bild, senkrecht hinunter. Man erwartet den leeren Boden, aber Jonas liegt da, auf dem Rücken, Augen geschlossen. Eine Sekunde ohne jeden Ton*
- **Erzähler:** Am Morgen schaust du hinunter. Jonas ist noch da.
- *Dein Handy auf dem Küchentisch neben dem zerdrückten Kuchen: keine Nachrichten, das Licht im Fenster wandert von hell nach dunkel. Dahinter gehen zwischen den Tannen Lichter an, erst eins, dann fünf, dann zwanzig*
- **Erzähler:** Den ganzen Tag ruft dich keiner an. Dann gehen im Wald Lampen an. Das halbe Dorf sucht Jonas.
- *Lichtstreifen wandern durch den Nebel*
- **Rufer:** [shouting] Jonas! Jonas!
- *Ein fertiger Knoten um eine Tanne, das Seil spannt sich. Schnitt: Die Kamera sinkt am Seil entlang. Die Steine sind gelblich und oben abgenutzt, in den Fugen glänzt es feucht. Dazwischen klemmt ein Fetzen Matratzenstoff, darunter die gestreifte Krawatte vom Chef. Deine Stiefel setzen auf und sinken ein, der Boden federt*
- **Erzähler:** Er muss da weg, bevor sie hier sind. Du kletterst am Seil hinunter. Der Boden ist warm. Und weich.
- *Deine Lampe findet Jonas. Seine Augen gehen auf, ganz ruhig, als hätte er gewartet. Er ist unverletzt*
- **Jonas:** [whispers] Mein Opa war hier Bergmann. Der hat immer gesagt: Der Schacht nimmt nur, was keiner vermisst.
- *Ein nasses Schmatzen. Deine Lampe wandert die Wand hinauf: Die Fugen ziehen sich zurück, es ist Zahnfleisch. Jeder Stein ist ein Backenzahn, Ring über Ring bis nach oben. Zähe Fäden spannen sich*
- **Erzähler:** Da bewegen sich die Steine. Es waren nie Steine. Es sind Zähne.
- *Von oben wieder „Jonas!“ (gleiche Aufnahme, dumpf mit Hall). Lampenlicht streift den Rand. Der Boden wölbt sich, eine riesige Zunge schiebt Jonas sanft zur Seite, weg von dir. Er sieht nach oben und lächelt*
- **Jonas:** [whispers] Hörst du? Mich suchen sie.
- *Er senkt den Blick zu dir, freundlich. Schnitt nach oben: Ein Lichtstreifen findet Jonas’ Gesicht, deine Hände daneben bleiben im Dunkeln*
- **Jonas:** [whispers] Dich vermisst keiner.
- *Oben ist es still. Niemand ruft einen anderen Namen. Zwei Sekunden. Die Ringe schließen sich von oben nach unten, der runde Himmel wird zum Punkt. Jonas sieht genau in die Kamera, dasselbe warme Lächeln wie im Garten*
- **Jonas:** [warmly] Alles Gute zum Geburtstag.
- *Schwarz. Ein einziges, tiefes Schlucken. Schnitt auf das erste Bild: senkrecht in den Schacht, leerer Boden, ein frischer Abdruck im Laub, das Laub atmet. Am Rand hängt ein Seil, das keinem gehört. Schlusstafel höchstens 3 Sekunden, dann springt der Film in den Anfang*

Schlusstafel: „Wer ist schlimmer: du oder Jonas?“

**Faire Hinweise:** Zweimal ein Sturz ohne Aufprall, der Boden ist weich. Der Schacht dampft stoßweise, das Laub atmet mit. Das Familienbild des Chefs liegt umgelegt auf dem Tisch. „Weiß ja sonst keiner“ und das stumme Handy: Dich vermisst niemand. Jonas ist das Erste im Schacht, wonach jemand ruft.

**Bauen:** Schacht innen als ein Modell mit zwei Zuständen (Mauer, Zahnringe). Kein Stoß im Bild. Aufheben der Brille als Schnitt. Der Kuchenteller bleibt unter dem Bildrand, bis er im Gras liegt. Beim Abstieg keine Hände am Seil zeigen, der Knoten ist schon fertig. Taschenlampe gerade, Handgelenk und Unterarm in einer Linie. Der Suchtrupp ist nur Licht.

**Ton:** Fast keine Musik. Der Schacht hat ein eigenes, sehr leises Ausatmen, bei jedem Blick hinein etwas näher. Bei „Jonas ist noch da“ und vor dem letzten Satz völlige Stille. Lautester Moment ist das Schlucken.

**Erster Kommentar:** „Hat Jonas die ganze Nacht auf dich gewartet?“

**Figuren:** Zwei Figuren, dazu deine Hände.

1. Jonas, Mitte zwanzig, Kollege (Hinweis: So heißt auch der Mann in `unterbett`; bei Wunsch hier in Bastian umbenennen, das kostet 6 Zeichen mehr je drei Nennungen zu je zwei Buchstaben und bleibt weit unter der Grenze). Lang und schmal, hängende Schultern, eiförmiger Kopf mit hoher Stirn, weiches, fliehendes Kinn, kleine Stupsnase, abstehende runde Ohren, breiter Mund mit leichter Zahnlücke, helle Augen, kaum Brauen. Kurzes rotblondes, wirbeliges Haar, Sommersprossen, keine Augenringe. Senfgelber Strickpullover, Arbeitshose. Sein Lächeln ist am Anfang und am Ende genau dasselbe. Unten im Schacht blinzelt er nicht.

2. Der Chef, um die 60, stumm, nur wenige Sekunden. Gedrungen, kurzer dicker Hals, breiter kastenförmiger Kopf, Doppelkinn, schmale Lippen, Knollennase, lange Ohrläppchen, Halbglatze. Heller Mantel, gestreifte Krawatte, runde knallgelbe Brille.

Du: nur Hände und Unterarme mit Nägeln, graue Arbeitsjacke, abgewetzte Bündchen, Arbeitsstiefel. Suchtrupp: nur Lichtpunkte und ein Ruf.

Das Wesen ist der Schacht selbst (neue Art `schlund`): Die Steine sind gelbbraune, oben flach geschliffene Backenzähne in rund vierzig Ringen übereinander, jeder etwas anders schief. Die Fugen sind rosagraues, nasses Zahnfleisch, das sich zurückzieht und die Zahnhälse freilegt, dazwischen zähe Fäden. Zwischen den Zähnen klemmen Reste wie nach dem Essen: Matratzenstoff, der Griff vom Kühlschrank, die Krawatte. Der Boden ist eine breite, warme Zunge mit festgeklebtem Laub, dahinter der Schlund. Der bemooste Rand oben ist eine rissige Lippe. Er beißt nie, er schluckt nur.

Drei Stimmen: Erzähler (Mann, ruhig, nah), Jonas (junger Mann, am Ende genauso warm wie am Anfang), Rufer.

**Gegenstände und Griffe:** Orte (3): Schacht oben mit Garten, kleinem Haus, Tannen und Nebel; Schacht innen (zwölf Meter, zwei Zustände, Laubboden, der sich hebt); Büro im Sägewerk. Dazu eine Nahaufnahme deines Küchentischs am Fenster.

Groß zu sehen: Geldkassette mit Scheinen; gelbe runde Brille (beim Chef, im Fall, im Gras, in Jonas’ Hand); fleckige Matratze; alter Kühlschrank auf Sackkarre; leerer Chefsessel, Kaffeetasse, Telefon, umgelegter Bilderrahmen; Kuchen mit einer Kerze; Handy ohne Nachrichten neben dem zerdrückten Kuchen; Lampen im Wald; Seil mit Knoten an der Tanne; Matratzenfetzen und gestreifte Krawatte zwischen den Steinen; deine Taschenlampe.

Geräusche: leises Ausatmen des Schachts, Rufe mit Hall, Seil spannt sich, Kerze verlischt, nasses Schmatzen, ein tiefes Schlucken.

---

