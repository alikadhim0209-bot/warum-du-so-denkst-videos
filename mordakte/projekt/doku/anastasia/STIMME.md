# Anna Anderson: Stimme aufnehmen und fertig rechnen

Der Text unten ist eine Kopie. Gültig ist immer `anastasia/skript.txt`; `plan_bau.py` schreibt daraus `anastasia/teile_text.json` (die Teile genau so, wie sie aufgenommen werden). Kapitelnamen in Fettschrift werden NICHT gesprochen.

## Aufnahme
- Sprecher Vincent Crowe (18X2yBovneA0q06wd8E9), Eleven v3, 4 Teile, zusammen 11563 Zeichen je Durchgang. Zwei Aufnahmen, die lebendigere nehmen.
- Prüfen: keine Regie-Wörter zu hören, kein Wort fehlt.
- Aussprache anhören: Buxhoeveden, Peuthert, Gilliard (französisch), Jekaterinburg, Ipatjew, Botkin, Rachmaninow, Kleibenzetl, Seeon, Manahan, Schanzkowska, Kaschubei.
- Ruhig und mitfühlend bei Mordnacht, Anstalt und Fabrik.

## Ablage
- `anastasia/stimme/1.mp3` bis `4.mp3`
- `anastasia/stimme/worte.json`: je Teil eine Liste `[["Ein",0.20,0.41], …]`, Wörter genau wie im Text ohne Regie-Angaben. `plan_bau.py` bricht ab und nennt die Stelle, wenn Text und Wörter nicht passen.

## Befehle danach (im Ordner `mordakte/projekt/doku`)
```
# Figuren nur, wenn sie im Container fehlen:
node anastasia/backen_anastasia.mjs a1,a2,a3,a4,a5,a6 && python3 anastasia/figuren_mim.py
# alle alten Abschnitte weg, sonst bleiben Bilder mit alten Zeiten stehen:
rm -rf anastasia/teile
python3 anastasia/plan_bau.py        # OHNE probe: nimmt die echten Wortzeiten
python3 anastasia/ton_bau.py         # mischt die Stimme dazu, Musik wird darunter leiser
sh lauf.sh anastasia 3               # etwa 75 Minuten
sh fertig.sh anastasia anastasia/anna-anderson.mp4 900
ffmpeg -i anastasia/anna-anderson.mp4 -vf freezedetect=n=-60dB:d=0.4 -f null -    # muss ohne Treffer sein
```
Danach: Bögen ansehen, Ton anhören, Kapitelzeiten in `BESCHREIBUNG.txt` aus der Ausgabe von `plan_bau.py` übernehmen (dort in Minuten als Dezimalzahl). Der Text der Szene von 1938 wurde nach der letzten stummen Fassung geändert; `bogen.jpg` zeigt dort noch den alten Satz.

## Teil 1 von 4 (3139 Zeichen) → `anastasia/stimme/1.mp3`

**Anfang**

[urgent whisper] Ein Polizist fragt eine junge Frau nach ihrem Namen. Sie sagt … NICHTS. [low, tense] Er hat sie gerade aus dem Landwehrkanal gerettet, mitten in Berlin. Name? … Wohnung? … Keine Antwort. [mysterious] Das ist sie wirklich. Ein Foto aus der Anstalt, neunzehnhundertzwanzig. [awed] Und zwei Jahre später sagen Menschen: Das ist eine TOCHTER des Zaren. Eine, die eigentlich tot sein müsste. [building] Echte Prinzessinnen streiten sich um sie. Gerichte brauchen zweiunddreißig Jahre. [urgent whisper] Und die Antwort wartet am Ende in einem Krankenhaus.

**Fräulein Unbekannt**

[calm, curious] Die Ärzte bringen sie in die Anstalt Dalldorf, im Norden von Berlin. Auf ihrer Akte steht: Fräulein Unbekannt. [calm] Dort bleibt sie etwa zwei Jahre. Sie hat Narben. Sie spricht Deutsch, aber mit einem Akzent. Das Personal hält ihn für RUSSISCH. [tense] Man fotografiert sie, man fragt überall nach. Und niemand meldet sich. NIEMAND vermisst diese Frau. So sieht es jedenfalls aus. [curious] Anfang neunzehnhundertzweiundzwanzig sitzt eine Mitpatientin an ihrem Bett: Clara Peuthert. In einer Illustrierten sieht sie ein Bild der Zarentöchter. [whispers] Sie schaut auf das Bild. Dann auf die Frau im Bett. [shocked] Und sie ist sicher: Ich kenne dich. Du bist Großfürstin TATJANA.

**Juli 1918**

[sad, slower] Um zu verstehen, warum das so unglaublich klingt, müssen wir vier Jahre zurück. Das ist die Familie des letzten Zaren von Russland. Vater, Mutter, vier Töchter, ein Sohn. [sad, quiet] In der Nacht zum siebzehnten Juli neunzehnhundertachtzehn werden sie in diesem Haus ermordet. Die ganze Familie, und vier Menschen, die bei ihnen geblieben waren. Anastasia, die Jüngste der Schwestern, war siebzehn. [low] Doch das neue Regime gibt nur den Tod des Zaren zu. Wo die anderen sind, sagt es nicht. Und es gibt kein Grab. [mysterious] Kein Grab. Also gibt es Gerüchte. Vielleicht hat eine überlebt. [whispers] Vielleicht liegt sie ohne Namen in einem Bett in Berlin?

**Zu klein**

[curious] Die Nachricht erreicht russische Flüchtlinge in Berlin. Und dann kommt eine Frau, die es wissen muss: Baronin Buxhoeveden. Sie war Hofdame der Zarin. Sie hat Tatjana jahrelang gesehen. [calm] Hier ist sie auf der Jacht des Zaren, zusammen mit den Mädchen. [tense] Die Unbekannte sagt kein Wort. Die Baronin sieht genau hin, und ihr Urteil ist hart: Für Tatjana ist sie viel ZU KLEIN. [flat] Das ist keine Zarentochter. [building] Damit wäre die Geschichte eigentlich zu Ende. Aber jetzt passiert etwas Seltsames. [surprised] Statt aufzugeben, sagen ihre Unterstützer: Gut, dann ist sie eben eine ANDERE. Die Kleinste der Schwestern. Anastasia. [curious] Ein Berliner Inspektor lädt sie auf sein Landgut ein. Beim Essen sitzt ihr eine Dame gegenüber, die sich unter falschem Namen vorstellt. In Wahrheit ist es Irene von Preußen, die Schwester der Zarin. Anastasias eigene Tante. [low] Irene sagt später: Ich sah SOFORT, dass sie keine meiner Nichten sein konnte. [tense] Ist der Fall damit erledigt? Nein. Denn ihre Anhänger halten dagegen: Irene hat ihre Nichte zuletzt 1913 gesehen, neun Jahre vorher, als Kind. [whispers] Würdet ihr jemanden nach neun Jahren sicher wiedererkennen?

## Teil 2 von 4 (3262 Zeichen) → `anastasia/stimme/2.mp3`

**Die Füße**

[curious] Neunzehnhundertfünfundzwanzig ist sie schwer krank, in einer Berliner Klinik. An ihr Bett kommen zwei Menschen, die Anastasia fast täglich gesehen haben: ihr früherer Lehrer, und ihre Kinderfrau. [calm] Der Lehrer heißt Pierre Gilliard. Er hat die Zarenkinder dreizehn Jahre lang unterrichtet. [whispers] Die Kinderfrau schaut nicht auf das Gesicht. Sie bittet, die Füße zu sehen. [shocked] Und sie sagt: Die sehen aus wie bei Anastasia. Merkt euch diese FÜSSE. Sie sind eines der stärksten Argumente für sie. [warm] Im Herbst kommt noch jemand. Großfürstin Olga, die Schwester des Zaren. Die Lieblingstante. Sie bleibt mehrere Tage, und danach schickt sie ihr einen Schal und liebe Briefe. [tense] Schreibt man so einer Betrügerin? Doch kurz darauf erklärt Olga öffentlich: keine Ähnlichkeit. Die Briefe, sagt sie später, waren Mitleid. [calm] Auch der Lehrer entscheidet sich am Ende gegen sie. Denn bei einem Besuch hält sie die Kinderfrau für jemand ANDEREN: für Olga. Er nennt sie eine Betrügerin. [serious] Also, Zwischenstand. Für sie sprechen die Füße und die Briefe. Gegen sie sprechen die Hofdame, die Tante, der Lehrer und am Ende auch Olga. [whispers] Und jetzt kommt ein Detektiv.

**Der andere Name**

[tense] Neunzehnhundertsiebenundzwanzig. Der Bruder der Zarin, Großherzog Ernst Ludwig von Hessen, bezahlt eine private Untersuchung. Der Detektiv heißt Martin Knopf. [mysterious] Warum er das tut? Die Unbekannte behauptet, er sei mitten im Krieg heimlich in Russland gewesen. Er bestreitet das. Bewiesen wurde es nie. [building] Knopf findet etwas. Kurz nachdem die Unbekannte gerettet wurde, wurde in Berlin eine junge ARBEITERIN als vermisst gemeldet. [urgent whisper] Und eine Zeitung druckt jetzt ihren Namen. Diesen Namen verrate ich euch noch nicht. Aber merkt ihn euch als Lücke. [tense] Denn die Vermisste hat einen Bruder. Felix. Und der fährt hin. In einem Gasthaus in Bayern stehen sich die beiden gegenüber. [low] Er sieht sie lange an. Er sagt, sie sieht meiner Schwester sehr ähnlich. Man legt ihm ein Blatt hin. [shocked] Und dann unterschreibt er. Aber nur: starke ÄHNLICHKEIT. Nicht: Das ist meine Schwester. [whispers] Was stimmt hier nicht? Hat er eine Fremde gesehen? Oder hat er seiner Schwester gerade ein neues Leben geschenkt?

**Die lustigen Tiere**

[curious] Zur selben Zeit wohnt sie hier, in Seeon. Und da taucht Gleb Botkin auf. Sein Vater war der Leibarzt des Zaren und starb mit der Familie. [warm] Als Junge hat Gleb für Anastasia Tiere gezeichnet, in komischen Kleidern. Und so erzählt er es selbst: Sie lässt ihn fragen, ob er seine LUSTIGEN TIERE dabei hat. [awed] Woher kann sie das wissen? Gleb ist überzeugt. Er hält zu ihr, sein Leben lang. [low] Nur: Diese Geschichte haben wir allein von ihm. [building] Er holt Hilfe, und im Februar neunzehnhundertachtundzwanzig steht die Frau aus dem Kanal vor New York. Ein halbes Jahr lang wohnt sie bei Xenia, einer echten Verwandten des Zaren. [excited] Die Reporter wollen nur eins wissen: Ist sie es? [surprised] Sogar der Komponist Rachmaninow hilft ihr und besorgt ein Hotel. Und damit die Presse sie dort nicht findet, trägt sie sich unter einem erfundenen Namen ein. [whispers] Frau ANDERSON. [low] Der Name, unter dem die Welt sie kennt, ist also nur ein Versteck. Aber ein Versteck für wen?

## Teil 3 von 4 (2681 Zeichen) → `anastasia/stimme/3.mp3`

**Vier Geschwister**

[tense] Neunzehnhundertachtunddreißig, sie ist zurück in Deutschland. In einem Amtszimmer sitzen vier Geschwister der vermissten Arbeiterin. Elf Jahre nach dem ersten Treffen sollen sie noch einmal hinsehen. [low] Am Ende UNTERSCHREIBT niemand. Aber eine Schwester, Gertrude, schaut nicht mehr weg. [urgent whisper] Sie ist sich SICHER: Diese Frau ist ihre Schwester. [firm] Und sie bleibt dabei. [sad, slower] Doch ihren Namen setzt auch Gertrude nicht darunter. Denn das Treffen hat das Nazi-Regime angeordnet. Und es heißt: Ist sie die Schwester, droht ihr GEFÄNGNIS. [curious] Jetzt seid ihr dran. Wem glaubt ihr bis hierhin: der Kinderfrau mit den Füßen, oder Gertrude, die sich so sicher ist? Schreibt es jetzt, bevor ihr das Ende kennt.

**32 Jahre vor Gericht**

[serious] Im selben Jahr beginnt ein Verfahren, das bis neunzehnhundertsiebzig dauert. Zweiunddreißig Jahre. Eines der längsten der deutschen Geschichte. [building] Gutachter vergleichen Gesichter, Ohren, Handschriften. Die einen sagen: Das ist Anastasia. Die anderen: ganz sicher nicht. [calm] Verhandelt wird in Hamburg, mit Zeugen aus halb Europa. [mysterious] Und einer davon lässt den Saal still werden. Heinrich Kleibenzetl, ein Schneider. Er sagt, er war neunzehnhundertachtzehn in Jekaterinburg. Und er habe nach der Mordnacht ein verletztes MÄDCHEN gesehen. Lebendig. [whispers] Ganz in der Nähe dieses Hauses. Es war Anastasia, sagt er. [low] Aber einen Beweis dafür gibt es bis heute nicht. [serious] Neunzehnhunderteinundsechzig verliert sie. Siebenundsechzig verliert sie wieder. Und siebzig entscheidet der Bundesgerichtshof. Das Ergebnis, ganz vereinfacht: Sie hat es NICHT bewiesen. Aber widerlegt ist es auch nicht. [shocked] Nach zweiunddreißig Jahren. Kein Ja. Kein Nein. [awed] Und sieben Jahre später kommt ein Gutachter und vergleicht ihr Ohr mit dem auf alten Fotos von Anastasia. Siebzehn Punkte. Alle siebzehn, sagt er, STIMMEN überein. [whispers] War sie es am Ende doch?

**Die alte Frau am Fenster**

[calm, sad] Sie selbst lebt da längst zurückgezogen. Erst im Schwarzwald, in einer alten Baracke mit verwildertem Garten. Am Zaun stehen Neugierige, die eine Zarentochter sehen wollen. [sad, slower] Und hinter der Gardine steht eine Frau, die oft krank ist und Angst vor ihnen hat. [surprised] Dann, neunzehnhundertachtundsechzig, der nächste Sprung: zurück nach Amerika. [warm] Sie heiratet Jack Manahan, einen Historiker. Er nennt sich gern: Schwiegersohn des Zaren. [sad] Als man sie einmal fragt, wer sie wirklich ist, gibt sie eine Antwort, die ich euch ganz am Schluss sage. [low] Im Februar neunzehnhundertvierundachtzig stirbt sie. Sie hat es nie zurückgenommen. Und niemand hat ihr das Gegenteil bewiesen. [whispers] Noch nicht.

## Teil 4 von 4 (2481 Zeichen) → `anastasia/stimme/4.mp3`

**Zwei fehlen**

[mysterious] Sieben Jahre später, neunzehnhunderteinundneunzig, wird in einem Wald bei Jekaterinburg ein Grab geöffnet. Es ist das Grab der Zarenfamilie. [tense, slow] Elf Menschen wurden ermordet. Im Grab liegen neun. [shocked] Zwei FEHLEN. Der Sohn. Und eine der Töchter. [urgent whisper] Maria oder Anastasia, darüber streiten sogar die Forscher. Für alle, die an Anna Anderson glauben, ist das die größte Hoffnung überhaupt. [building] Sechzehn Jahre bleibt diese Lücke offen. Bis zum Sommer zweitausendsieben. Nur etwa siebzig Meter weiter wird eine zweite Stelle gefunden. [sad, slower] Es sind die beiden fehlenden Kinder. Die Gentests sind eindeutig. Niemand hat diese Nacht überlebt. Auch Anastasia nicht.

**Der Name**

[urgent whisper] Dann war die Frau aus dem Kanal nicht Anastasia. Aber wer war sie DANN? [tense] Die Antwort lag in einem Krankenhaus. Neunzehnhundertneunundsiebzig war Anna Anderson in Virginia operiert worden. Und dort hatte man eine winzige Gewebeprobe aufgehoben. [building] Zehn Jahre nach ihrem Tod bekommt der britische Forscher Peter Gill diese Probe. Erste Frage: Ist sie mit der Zarin verwandt? [flat] Die Muster liegen nebeneinander. Sie passen NICHT. [whispers] Zweite Frage. Erinnert ihr euch an den Namen, den der Detektiv gefunden hatte? Neunzehnhundertsiebenundzwanzig, siebenundsechzig Jahre vorher? [tense] Ein Großneffe der vermissten Arbeiterin gibt eine Probe ab. Und diesmal … PASST es. [awed, slow] Das ist Franziska Schanzkowska. Geboren achtzehnhundertsechsundneunzig, in einem Dorf in der Kaschubei. Keine Prinzessin. Eine Arbeiterin. [shocked] Gertrude hatte recht. Sie saß wirklich vor ihrer Schwester. [sad, slower] Und Felix? Seine Familie sagt Jahre später: Er hat es gewusst. Er wollte ihr das neue Leben lassen. [sad] Vielleicht erklärt das auch ihr Schweigen. Franziska arbeitete im Krieg in einer Munitionsfabrik. [low, tense] Neunzehnhundertsechzehn rutscht ihr eine Granate aus der Hand. [very quiet, sad] Ein Vorarbeiter stirbt vor ihren Augen. Sie erholt sich davon nie mehr richtig. Anstalten. Dann ist sie weg. [sad] Und im Februar neunzehnhundertzwanzig fragt ein Polizist eine junge Frau nach ihrem Namen. [compassionate] Hat sie gelogen? Oder hat sie irgendwann selbst daran geglaubt? Das weiß bis heute NIEMAND. [low] In Seeon steht auf ihrem Grab noch immer der Name Anastasia. [whispers] Und das war ihre Antwort, als man sie fragte: Wie soll ich Ihnen sagen, wer ich bin? … Können Sie mir denn beweisen, wer SIE sind?
