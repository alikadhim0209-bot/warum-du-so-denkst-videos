# (szene, groesse, bild, [(rolle,text)], stumm_s, geraeusche, kamera, griff/anschluss, technik, fehlernummern)
S=[]
def T(n): S.append(('TEIL',n))
def Z(t): S.append(('SZENE',t))
def B(g,bild,zeilen=(),stumm=0,ton='',kam='',hand='',tech='4, 5',f=''): S.append(('B',g,bild,list(zeilen),stumm,ton,kam,hand,tech,f))
E,N,F,R,X='Erzählstimme','Nele','Der Fremde','Ruth','Der Fremde (mit Neles Stimme)'

T(1)
Z('1. Der Ring')
B('h','SCHRECK 1: Nele schreibt, den Kopf gesenkt. Der Platz ihr gegenüber ist leer. Die Tresenglocke knallt. Nele fährt hoch, und da steht ein Mann mit Hut. Die Glocke zittert noch, seine Hände sind nicht zu sehen. Links hinter Nele das Plakat mit dem Wasserzeichen.',
  [],2.2,'SCHRECK: Tresenglocke sehr laut und nah, Schreckschlag, Geigen reißen kurz, Einatmen Frau','Halbnah auf Neles Gesicht, schwenkt mit ihrem Blick auf den Mann','Zucken in Schultern und Kopf, Kuli bleibt in der Hand; Glocke steht vorn in der Mitte','4, 5, 12, 13','16, 35, 41, 56, 101, 109')
B('k','Beide von der Seite, der Tresen zwischen ihnen. Der Mann trägt einen pflaumenfarbenen Reisemantel mit Messingknöpfen. Nele will mitschreiben, dann gefriert ihr Schalterlächeln. An ihrer linken Hand auf der Platte: ein Silberring mit blauem Stein.',
  [(E,'Ein Mann beschreibt einen Ring. Nele trägt ihn noch am Finger.')],0,'Kuli schreibt, hört auf; Raumton Neon',
  'Seitlich über den Tresen, langsam heran. Nele links, der Fremde rechts, so bleibt es den ganzen Film','Kuli rechts im Schreibgriff, linke Hand liegt flach auf dem Formularblock, Ring frei','4, 5, 12, 13','19, 35, 56, 101, 109')
B('h','Der Fremde, höflich, Hut gerade, Kragen hochgeschlossen. Nur der Mund lächelt.',
  [(F,'[politely] Silber, mit einem blauen Stein. Innen ein Kratzer, klein wie ein Reiskorn.')],0,'Papierrascheln, sein eigener Laut, ganz leise','Über Neles Schulter','Seine Hände liegen unter der Tresenkante, noch nicht zu sehen','4, 5, 12','22, 58')
B('n','Neles linke Hand auf dem Block. Der blaue Stein fängt das Licht. Die Kulispitze daneben bleibt stehen.',
  [],1.6,'Kuli stoppt','Von schräg oben, fast still','Fünf Finger, Nägel kurz, Ring sitzt ganz unten am Grundglied','4, 5, 12','7, 92, 93')
B('h','Nele zieht die Hand ein Stück zurück und fragt trotzdem, was im Formular steht.',
  [(N,'[hesitant] Und wann haben Sie ihn verloren?')],0,'Stoff','Halbnah von vorn, Regal hinter ihr unscharf','Hand gleitet auf der Platte, hebt nicht ab','4, 12','21, 22')
B('k','Beide von der Seite, der Tresen zwischen ihnen. Er legt den Kopf ein wenig schief.',
  [(F,'[politely] Ich? Gar nicht.'),(F,'Sie. Morgen früh, um null Uhr zweiundzwanzig.')],1.2,'Vor „Sie“ setzt das Neonsummen aus; danach tiefer Schlag, leise','Ruhig, dann ganz langsam an Nele heran','Keine Berührung','4, 13','35, 85')

Z('2. Nur eine Unterschrift')
B('w','Der ganze Raum von der Halle aus, durch den offenen Schalter: links Nele im warmen Licht, hinter ihr die Regalwand mit offenen Fächern und in der Mitte eine Garderobennische. Über dem Tresen das Schild „HINTER DEN TRESEN NUR PERSONAL UND FUNDSACHEN“. Daneben die Fallblattuhr: 23:57. Vorn läuft leer eine Rolltreppe.',
  [(E,'Nachtschalter im Fundbüro, tief unter dem Hauptbahnhof. In drei Minuten ist morgen.')],0,'Rolltreppe leer, Bahnhof nachts fern, Fallblatt klappt','Weite Fahrt aus der Halle auf den Schalter zu','Schild 3 s klar lesbar, Untertitel darunter','4, 5, 7, 8, 13, 14, 15','35, 36, 57, 62')
B('k','Nele lacht kurz auf und sucht hinter ihm nach einer Kamera.',
  [(N,'[nervous laugh] Das ist ein Scherz, oder?'),(F,'Ich scherze nie. Ich hole nur ab.')],0,'Echo in der Halle','Seitlich, beide ab der Hüfte','Neles Hände auf dem Block','4, 12','21, 74')
B('h','Nele zieht am Ring. Er sitzt fest, der Finger gibt nicht nach.',
  [(N,'Der Ring geht seit elf Jahren nicht ab. Den Kratzer kenne nur ich.')],0,'Stoff, kein Quietschen','Von vorn, Hände in Brusthöhe, Gesicht darüber','Rechter Daumen und Zeigefinger fassen den Ring außen, eine Drehung von 20 Grad, mehr nicht','4, 12','1, 7, 89')
B('h','Er nickt, als hätte sie recht.',
  [(F,'[softly] Noch sitzt er fest.')],.6,'Papierrascheln','Über Neles Schulter','','4, 12','22')
B('w','Tresen von oben: Zwei Finger schieben ein vergilbtes Formular über die Platte bis genau zur Mittellinie. Dort bleibt es liegen, seine Hand geht nie weiter.',
  [(F,'Ich habe alles schon ausgefüllt. Es fehlt nur Ihre Unterschrift.')],0,'Papier gleitet','Senkrecht von oben, der Tresen teilt das Bild wie eine Grenze','Blatt liegt auf, Zeige- und Mittelfinger obenauf, alle Kuppen über der Platte','4, 5, 12','1, 57, 80')
B('n','Das Formular: „GEGENSTAND: Ring, Silber, blauer Stein. VERLOREN: 0:22 Uhr. ABGEHOLT VON:“ Das Feld „UNTERSCHRIFT“ ist leer.',
  [],2.4,'Neon tickt','Von schräg oben, Schrift groß, zum Lesenden gedreht','Keine Hand auf dem Text, kein Untertitel','4, 5','16, 38, 57')
B('h','Zum ersten Mal liegen beide Hände des Fremden auf seiner Seite der Platte. Die rechte ist groß, alt und behaart. Die linke ist schmal, jung, mit dunkelgrün lackierten Nägeln.',
  [(N,'[quietly] Ihre Hände. Die passen nicht zusammen.')],0,'Papierrascheln','Halbnah, Hände vorn im Bild, Neles Gesicht dahinter','Beide Hände liegen flach, 0 bis 3 mm Abstand, Schatten darunter','4, 5, 12','3, 7, 8, 92')
B('h','Er betrachtet die linke Hand wie einen neuen Handschuh und dreht sie einmal im Licht.',
  [(F,'[pleased] Nein. Die linke ist noch fast neu.')],.8,'Ein Fingerknöchel knackt','Über Neles Schulter','Unterarm hebt sich aus dem Ellbogen, Handgelenk gerade, aus dem Ärmel hängt kurz ein kleiner Papieranhänger','4, 5, 12','3, 5')

Z('3. Dreiundzwanzig Uhr achtundfünfzig')
B('k','Nele schiebt das Formular mit einem Finger von sich weg. Er nimmt es nicht übel.',
  [(N,'[firmly] Ich habe nichts verloren. Und ich unterschreibe nichts.')],0,'Papier gleitet','Seitlich, beide','Finger obenauf, Kuppe bleibt über der Platte','4, 5, 12','1, 57')
B('h','Er hebt nur leicht die Schultern.',
  [(F,'[politely] Was verloren ist, darf ich nehmen. Den Rest muss man mir geben.')],0,'Papierrascheln','Über Neles Schulter','Beide Schultern gleich hoch, weich hoch und wieder herunter','4, 12','88')
B('k','Er dreht nur den Kopf zur Halle, ein kleines Stück zu weit.',
  [(F,'[calmly] Sie glauben mir nicht. Dort drüben verliert gleich jemand einen Schirm.')],0,'Papierrascheln, ein Halswirbel knackt','Über Neles Schulter in die Halle','Erst die Augen, dann der Kopf; Schultern bleiben','4, 12','74')
B('w','Die leere Halle. Ein später Reisender eilt mit Koffer zur Rolltreppe, von uns weg. Ein roter Schirm rutscht aus dem Kofferriemen und schlägt auf den Stein. Der Mann merkt es nicht und fährt nach oben aus dem Bild. Fallblattuhr am Bildrand: 23:58.',
  [],4.8,'Schnelle Schritte auf Stein, Kofferrollen, Schirm schlägt auf, sehr laut im Hall','Weit aus dem Schalter hinaus, Tresen und Fremder vorn angeschnitten','Schirm fällt aus 0,8 m in 0,4 s, kippelt, bleibt liegen; Füße rutschen nicht','2, 4, 5, 7, 8, 12','12, 18, 36, 42')
B('k','Nele ruft ihm nach. Zu spät.',
  [(N,'[calling] Hallo! Ihr Schirm!')],.6,'Hall','Von der Halle auf Nele, sie lehnt sich vor','Beide Hände flach auf ihrer Seite der Platte','4, 12, 13','8, 21')
B('w','Die Rolltreppe trägt den Mann aus dem Bild. Danach fährt sie leer weiter. Ganz unten, klein, der rote Schirm.',
  [],2.6,'Rolltreppe, Schritte verklingen','Sehr weit durch die ganze Halle, dunkle Kioske links und rechts','Stufen laufen durch, Mann steht fest auf einer Stufe','4, 5, 7, 8, 13, 15','35, 36, 62')
B('n','Der rote Schirm am Boden. Am Griff hängt schon ein Papieranhänger: „VERLOREN 23:58“. Die Tinte ist längst trocken.',
  [],2.4,'Anhänger raschelt, sonst Stille','Nah am Boden, langsam heran','Anhänger liegt auf dem Stein auf','4, 5, 8','16, 31, 38')
B('k','Nele wird blass. Er schaut nicht einmal auf die Uhr.',
  [(F,'[politely] Auf die Sekunde.')],1.0,'Herzschlag (Handy), leise','Seitlich, beide, Schirm hinten in der Halle','','4, 12','21, 40')

Z('4. Guten Abend')
B('w','Nele tritt einen Schritt zurück. Rechts neben ihr auf dem Schreibtisch das alte graue Haustelefon. In der Halle hinter dem Fremden flattert eine Taube auf.',
  [(N,'Ich rufe jetzt den Wachdienst.')],0,'Ein Schritt, Taube fliegt auf','Weit aus der Ecke hinter dem Regal, alle Ebenen im Bild','Schritt mit Gewicht, Kopf zuerst, dann Schultern, dann Fuß','4, 7, 12, 13','12, 35, 74')
B('k','Er streckt ihr die linke Hand hin, höflich, bis genau über die Mitte.',
  [(F,'[politely] Nur zu. Aber man sagt sich doch erst Guten Abend.')],0,'Stoff, Papierrascheln','Seitlich, die Hand im Mittelpunkt','Arm von der Schulter bis zur Hand sichtbar, Daumen oben','4, 12','4, 5, 79')
B('k','Neles rechte Hand hebt sich fast von selbst. Zehn Zentimeter. Fünf.',
  [(E,'Nele ist ein höflicher Mensch. Das ist ihr Problem.')],1.4,'Alles wird still, nur ihr Atem','Seitlich, langsame Fahrt auf den Spalt zwischen den Händen','Hände berühren sich NICHT, sichtbarer Spalt','4, 12','1, 41, 85')
B('h','SCHRECK 2: Das Telefon schrillt. Nele fährt zusammen, reißt die Hand zurück, dreht sich um. Hinter ihr zuckt der Fremde nicht einmal.',
  [],1.8,'SCHRECK: Telefon schrillt nah, Schreckschlag, Geigen reißen, Einatmen Frau','Ruckartig weg vom Tresen aufs Telefon, Nele groß dahinter','Zucken: Schultern, Kopf, dann Hand; Arm mindestens 0,4 s','4, 12','16, 41, 53')
B('k','Sie hebt ab. Auf dem Telefon leuchtet das Lämpchen „LAGER“. Hinten steht der Fremde und wartet, die Hand noch immer ausgestreckt.',
  [(R,'[whispers] Nele. Gib ihm nicht die Hand.')],.6,'Hörer ab, Telefonklang','Nele ab der Hüfte links, der Fremde hinten rechts unscharf','Rechte Hand umschließt den Hörer, Hörmuschel am Ohr, Sprechmuschel am Mund; Kabel hängt frei nach unten','4, 12, 13','2, 22, 26, 75')
B('h','Nele dreht dem Fremden den Rücken zu und flüstert. An der Wand neben ihr das Teamfoto: Ruth, blaue Augen hinter einer Brille, eine Tasse in der Hand, dunkelgrüne Nägel.',
  [(N,'[whispers] Ruth? Ich dachte, du bist krank.'),(R,'[urgent] Ich bin nicht krank. Ich bin hinten im Lager.')],0,'Telefonklang','Halbnah, Foto deutlich im Bild, nicht betont','Hörer bleibt im selben Griff','4, 5, 12','2, 25, 32')
B('h','Nele dreht den Ring am Finger.',
  [(N,'[whispers] Er kennt meinen Ring. Sogar den Kratzer.'),(R,'Er weiß immer vorher, was wir verlieren.')],0,'Telefonklang','Von vorn, Hörer am Ohr, Ringhand vor der Brust','Daumen derselben Hand schiebt den Ring, er sitzt fest','4, 12','2, 7')
B('h','Neles Blick geht zu der ausgestreckten Hand.',
  [(R,'Er bittet nur. Aber was du ihm gibst, das behält er.')],0,'Herzschlag (Handy) beginnt','Über Neles Schulter auf den Fremden','','4, 12','40, 52')
B('w','Er lässt die Hand sinken und zeigt damit auf sich, dann auf die leere Halle neben sich. Die Tür zum Lager liegt dunkel hinter Nele.',
  [(F,'Da hinten steht niemand. Frau Adler ist hier vorn.')],0,'Papierrascheln, Echo','Weit von der Seite, links Lagertür, rechts Halle, Nele dazwischen','','4, 7, 13','35, 111')
B('k','Nele beugt sich vor. Kein Mensch in der Halle. Sie sieht den Hörer an, dann ihn.',
  [(N,'Wo? Hier ist doch keiner.'),(E,'Einer von beiden lügt, denkt Nele.')],0,'Herzschlag','Von vorn, langsam heran','Freie linke Hand stützt sich flach auf die Tischkante','4, 12','8, 21')

Z('5. Jetzt ist morgen')
B('w','Die Fallblattuhr über beiden: 23:59. Die Blättchen zittern.',
  [],2.4,'Spannung steigt, Rolltreppe bleibt stehen','Von unten, Uhr und beide Köpfe','Uhr groß genug zum Lesen','4, 5, 13','57')
B('w','Die Blättchen fallen: 0:00. Im selben Moment geht das Licht aus. Nur das grüne Notausgangsschild in der Halle glimmt. Der Platz vor dem Tresen ist leer.',
  [],1.8,'Fallblatt rattert, Strom aus, dann fast still, nur Atem','Weit aus der Halle, dieselbe Kamera wie beim ersten Blick auf den ganzen Raum','Dunkel, aber Umrisse erkennbar, ein einziges Ausgehen','4, 13, 15','39, 53, 68')
B('n','SCHRECK 3: Licht an. Er lehnt weit über den Tresen, das Gesicht dicht vor ihrem. Ein Auge ist braun, das andere hellblau. Sie blinzeln nacheinander.',
  [],2.2,'SCHRECK: Schreckschlag, verzerrter Schrei, Geigen reißen, Papierrascheln laut','Nah, über Neles Schulter, sein Gesicht füllt das Bild','Seine Hände enden genau an der Mittellinie, nichts ragt auf Neles Seite','4, 5, 12','41, 58, 68, 77')
B('h','Er bleibt so stehen und lächelt.',
  [(F,'[softly] Jetzt ist morgen.')],2.2,'Neon summt wieder, Herzrasen (Handy)','Seitlich, beide Gesichter, die Fallblattuhr zeigt 0:00','Nele atmet sichtbar, keine Haltung friert ein','4, 12, 13','21, 39, 46')

T(2)
Z('6. Es klopft von hinten')
B('w','SCHRECK 4: Drei harte Schläge von innen gegen Metall, hinter der Stahltür zum Lager. Nele fährt herum, den Hörer noch am Ohr. Hinter ihr richtet sich der Fremde langsam vom Tresen auf, zieht die Hände zurück und rückt den Hut gerade.',
  [],3.0,'SCHRECK: Schläge auf Stahl, Schreckschlag, Schrei verzerrt kurz','Weit, Stahltür groß in der Mitte, Nele klein davor','Hörer im selben Griff wie am Ende von Teil 1. Der Fremde beginnt genau in der Haltung von Bild 36: Hände von der Platte, Rücken hoch, dann der Kopf','4, 5, 12','16, 41, 54, 91')
B('k','Nele zwischen Tresen und Stahltür.',
  [(E,'Vorn wartet ein Fremder auf einen Ring, den Nele noch trägt. Hinten klopft ihre Kollegin.')],0,'Herzrasen (Handy), zweimal leiser Schlag','Fahrt im Halbkreis um Nele, erst der Fremde, dann die Tür hinter ihr','','4, 12','21, 40')
B('h','Der Hörer, dicht an ihrem Ohr.',
  [(R,'[urgent] Das bin ich! Komm nach hinten, Nele!')],0,'Telefonklang, Schlag im selben Moment auch durch die Tür','Halbnah von vorn','','4, 12','2, 52')
B('h','Der Fremde legt die Fingerspitzen an die Mittellinie und zieht sie zurück. Über ihm gut lesbar das Schild „NUR PERSONAL UND FUNDSACHEN“.',
  [(F,'[politely] Gehen Sie ruhig. Ich darf ja nicht hinter den Tresen.')],0,'Papierrascheln','Leicht von unten, er und das Schild','Finger flach auf der Platte','4, 5, 12','8, 57')
B('w','Nele legt den Hörer neben das Telefon, geht rückwärts zur Stahltür, drückt die Klinke und zieht die Tür auf. Dahinter Dunkelheit.',
  [],3.2,'Hörer abgelegt, vier Schritte, Klinke, Stahltür','Weit, seitliche Mitfahrt','Hand bleibt an der Klinke, solange sich die Tür bewegt; Finger weg von der Kante','4, 5, 12','12, 14, 42, 69, 95')

Z('7. Mehr ist nicht übrig')
B('w','Das Lager: ein Gang aus Stahlregalen, so lang, dass man das Ende nicht sieht. Schirme, Koffer, Kinderwagen, Gebisse, Geigen, Holzbeine. Lampe für Lampe geht an. Nele winzig vorn. An einem Koffer ein großer Anhänger mit dem Wasserzeichen.',
  [(E,'Vierzigtausend Dinge liegen hier unten. Jedes hat jemand verloren.')],1.2,'Neonröhren zünden nacheinander, Kellerraum, Schritte mit Hall','Sehr weit, langsam mit ihr hinein (Weltbild)','Licht geht der Reihe nach an, kein Flackern','4, 5, 7, 12, 13, 14, 15','35, 36, 62, 109')
B('k','Die Schläge kommen näher. Nele geht schneller, eine Hand streift an den Anhängern entlang, die leise rascheln.',
  [],2.6,'Schläge auf Metall, lauter; Schritte; Anhänger rascheln; Herzrasen (Handy)','Vor ihr her','Hand streift nur Papier, nicht das Regal','4, 5, 7, 12','1, 12, 42')
B('w','Um die Ecke: An der Wand ein zweites Haustelefon. Der Hörer hängt am Kabel herunter, pendelt und schlägt bei jedem Schwung gegen das Regal. Niemand ist da.',
  [],2.6,'Schlag, Schlag, langsamer','Weit über Neles Schulter in die Nische','Pendel rund 1,8 s je Schwung, wird kleiner, Kabel frei','4, 5, 12','26, 31, 74')
B('k','Nele fängt den Hörer auf und hebt ihn ans Ohr.',
  [(N,'[whispers] Ruth? Hier ist ja niemand.')],1.0,'Kabel knarzt, dann ganz still','Halbnah von der Seite, der leere Gang hinter ihr','Hand kommt von der Seite, Finger schließen sich, Hörer hängt noch einen Moment nach, erst dann hebt sie ihn','4, 5, 12','2, 11, 26, 75')
B('h','Neles Gesicht, dahinter der Gang. Eine Lampe weit hinten geht aus.',
  [(R,'[softly] Doch. Mehr ist von mir nicht übrig.')],1.4,'Stille, ein Tropfen; danach tiefer Ton','Langsam heran, bis kurz vor nah','Hörer unverändert','4, 12, 13','52, 83')
B('w','Neben dem Telefon ein offenes Fach, Schild „R. ADLER“. Darin ordentlich nebeneinander: Brille, ein Paar Handschuhe, Halstuch, Schuhe, ein Fläschchen dunkelgrüner Nagellack. An jedem Stück ein Anhänger mit Stempel „ABGEHOLT“.',
  [(R,'Erst wollte er nur meine Brille. Ich war höflich.')],0,'Anhänger rascheln','Weite Kante des Regals, Fahrt am Fach entlang','Alles liegt auf, jedes Ding mit Schatten','4, 5, 7','31, 32, 57')
B('h','Neles Finger drehen den Anhänger an der Brille um. Das Datum ist vier Nächte alt.',
  [(R,'Am nächsten Abend sah er mich mit meinem eigenen Auge an.')],0,'Papier','Halbnah, Fach und Neles Gesicht','Anhänger zwischen Daumen und Zeigefinger, der Faden bleibt an der Brille','4, 5, 12','1, 89')
B('h','Nele sieht den grünen Nagellack, dann ihre eigene rechte Hand.',
  [(R,'Dann gab ich ihm die Handschuhe. Er behält nur, was dazugehört.')],0,'Herzschlag (Handy)','Seitlich, Fach vorn, Nele dahinter','Fläschchen bleibt stehen, wird nicht berührt','4, 5, 12','32, 83')
B('w','Weit vorn am hellen Ende des Gangs, hinter der offenen Stahltür, steht der Fremde und wartet. Seine linke Hand liegt auf dem Tresen, man erkennt sie bis hierher.',
  [(N,'[whispers] Seine linke Hand. Das ist deine.')],.8,'Ein tiefer Ton','Sehr weit durch den ganzen Gang, Nele vorn angeschnitten','Die Stahltür ist seit Neles Eintreten offen','4, 7, 12, 13, 15','32, 35, 83')
B('h','Nele hält die linke Faust mit dem Ring vor die Brust.',
  [(N,'Und was will er mit meinem Ring?'),(R,'Deine Hand.')],1.2,'Ein tiefer Schlag auf „Hand“, danach still','Von vorn, langsam heran','Hand locker geschlossen, liegt am Pullover an','4, 12','3, 41, 89')
B('w','Das Fach daneben ist leer und frisch ausgewischt. Das Schild ist schon fertig: „N. WINTER“. Drei Anhänger liegen bereit: „RING 0:22“, „HAND“, „STIMME“.',
  [(N,'[horrified] Da steht mein Name.')],1.6,'Anhänger rascheln, Geigen steigen kurz','Fahrt vom Fach Adler zum Fach Winter, Nele kommt dahinter ins Bild','Schrift groß, Untertitel darunter','4, 5, 7','16, 32, 57')
B('h','Nele sieht den Hörer an, als säße Ruth darin.',
  [(R,'[ashamed] Das Schild hab ich geschrieben. Er hat so nett gefragt.')],1.0,'Telefonklang, ein Schlucken','Halbnah von der Seite, beide Fächer vorn','Hörer bleibt im Griff','4, 12','2, 83')
B('w','Von oben in den Gang: Nele allein zwischen zwei endlosen Regalwänden, der Hörer am Kabel.',
  [(R,'Er holt uns ab, Nele. Stück für Stück. Nur meine Stimme hab ich ihm nicht gegeben.')],0,'Drone dunkel, leise','Kran senkrecht nach oben','','4, 7, 13, 15','35')
B('k','Nele sucht mit den Augen den Gang ab.',
  [(N,'Wo komm ich hier raus?'),(R,'Nur vorn. An ihm vorbei.')],0,'Atem','Halbnah, Gang in beide Richtungen','','4, 12','74')
B('h','Ruths Stimme wird langsamer, sie betont jedes Wort.',
  [(R,'[slowly] Vor dem Tresen muss er bitten. Dahinter nicht mehr. Lass ihn niemals rein.')],0,'Telefonklang, darunter nichts','Halbnah, Neles Gesicht im Licht, vorn unscharf das Fach','','4, 12','43, 113')
B('w','Ganz vorn, am hellen Ende des Gangs, die Umrisse des Fremden hinter dem Tresen. Er schlägt einmal auf die Tresenglocke. Dann noch einmal.',
  [(F,'[calling politely] Frau Winter? Ich hätte noch eine Bitte.')],1.4,'Tresenglocke zweimal, Hall','Sehr weit durch den ganzen Gang, Nele angeschnitten vorn','Flache Hand von oben auf den Knopf der Glocke, Glocke steht auf seiner Seite','4, 7, 13, 15','35, 42, 74')

Z('8. Ihre Stimme')
B('w','Nele tritt durch die Stahltür zurück ins Licht und zieht sie hinter sich zu. Der Fremde steht genau da wie vorher. Fallblattuhr: 0:09.',
  [],2.4,'Stahltür zu, Schritte, Fallblatt','Weit, dieselbe Seite wie immer','Hand an der Klinke bis die Tür zu ist','4, 5, 12, 13','14, 54, 95')
B('h','Er räuspert sich. Die Stimme bricht, knistert, setzt kurz aus.',
  [(F,'[hoarse] Verzeihung. Diese Stimme ist fast aufgebraucht. Sie hat einem Schaffner gehört.')],0,'Papierrascheln im Atem','Über Neles Schulter, sein Kragen bewegt sich beim Sprechen','Knistern nur in den Pausen, jedes Wort bleibt klar','4, 5, 12','43, 67, 113')
B('k','Nele bleibt zwei Schritte vor dem Tresen stehen, die Hände hinter dem Rücken.',
  [(N,'[quietly] Was wollen Sie noch von mir?')],2.0,'Neon wird leiser und hört auf','Von vorn, Regal und Garderobennische hinter ihr','Hände wirklich hinter dem Rücken, Ellbogen sichtbar','4, 12','5, 6')
B('n','Sein Mund. Er lässt sich Zeit.',
  [(F,'[softly] Ihre Stimme.')],1.3,'Fast völlige Stille, leiser Raumton','Nah auf Mund und Kinn, kaum Bewegung','Nur die Lippen bewegen sich','4, 5, 12','14, 22, 41')
B('w','Beide im ganzen Raum. Keiner bewegt sich außer dem Atem. Hinten läuft leer die Rolltreppe wieder an.',
  [],2.6,'Stille, Rolltreppe ruckt an','Weit, sehr langsame Rückfahrt','Atmen, Blinzeln, Gewicht verlagern','4, 7, 13','19, 35, 39')
B('k','Neles Hand geht an ihren Hals.',
  [(N,'[whispers] Meine Stimme?'),(F,'Einen Ring kann man verlieren. Eine Stimme muss man mir geben.')],0,'Herzschlag (Handy), langsam','Halbnah, Nele, er unscharf vorn','Finger liegen locker außen am Kragen','4, 12','1, 3, 40')
B('k','Nele weicht nicht zurück, aber ihre Stimme wird klein.',
  [(N,'Und was wird dann aus mir?'),(F,'[gently] Sie werden ruhiger.')],1.4,'Neon tickt einmal','Seitlich, beide, viel leerer Raum zwischen ihnen','','4, 12','21, 58')
B('h','Er beugt sich bis zur Mittellinie, die Augen halb geschlossen, als höre er Musik.',
  [(F,'[admiring] Ihre ist so freundlich. Damit macht mir jeder die Tür auf.')],0,'Papierrascheln','Über Neles Schulter, langsam heran','Oberkörper endet genau an der Mittellinie','4, 5, 12','22, 58, 103')
B('h','Er legt beide verschiedenen Hände übereinander auf den Tresen.',
  [(F,'[friendly] Sagen Sie einfach: Bitte schön. Das sagen Sie doch hundertmal am Tag.')],0,'Papierrascheln','Über Neles Schulter, Tasse mit Wasserzeichen vorn am Rand der Platte','Untere Hand fest, obere senkt sich flach darauf','4, 5, 12','8, 109')
B('h','Nele presst die Lippen zusammen und schüttelt den Kopf.',
  [],2.2,'Atem durch die Nase, Uhr tickt','Von vorn','','4, 12','21, 39')
B('k','Er seufzt, richtet den Hut und wendet sich halb zum Gehen. Nele atmet aus.',
  [(F,'[warmly] Nun gut. Dann danke für Ihre Geduld.')],0,'Stoff, ein Schritt','Seitlich, er dreht sich nach rechts weg','Hutkrempe zwischen Daumen und Zeigefinger der rechten Hand','4, 12','12, 74, 89')
B('h','Es rutscht ihr heraus, freundlich, wie immer. Dann reißt sie die Augen auf und schlägt die Hand vor den Mund.',
  [(N,'[automatic, friendly] Bitte …')],1.5,'Alles still','Von vorn, halbnah','Hand liegt außen auf den Lippen, Daumen an der Wange, Kontaktschatten','4, 12','1, 16, 41, 85')
B('n','SCHRECK 5: Sein Kopf schnellt herum. Der Mund bewegt sich, und heraus kommt Neles Stimme.',
  [(X,'[friendly] … schön.')],1.2,'SCHRECK: Knochenknacken auf der Kopfdrehung, Schreckschlag, Geigen reißen; Stimme trocken und nah direkt danach','Nah auf sein Gesicht, braunes und blaues Auge','Kopf dreht sich zuerst, Schultern folgen. Schlag endet, bevor das Wort beginnt','4, 5, 12','22, 41, 83, 113')
B('h','Er fasst sich an die Kehle, kostet nach. Nele hält sich weiter den Mund zu.',
  [(F,'[hoarse, delighted] Fast.')],1.0,'Herzrasen (Handy)','Seitlich, beide','','4, 12','21, 40')
B('h','Neles linke Hand sinkt auf die Platte. Der Ring gleitet von selbst bis zum Fingerknöchel.',
  [(E,'Seit elf Jahren sitzt dieser Ring fest. Jetzt rutscht er.')],0,'Feines Metallgeräusch','Halbnah von der Seite, Hand vorn, Uhr 0:12 hinten','Ring bleibt außen am Finger, stoppt am Gelenk','4, 5, 12','1, 57, 111')
B('w','Nele sieht das Schild. Dann den Stempel. Dann ihn. Sie richtet sich auf und zieht die Weste gerade.',
  [(N,'[calmly] Gelten Ihre Regeln auch für Sie?'),(F,'Selbstverständlich. Regeln gelten für alle.')],0,'Stoff','Weit, Schild oben, Stempel vorn, beide Figuren','Ihr Blick führt die Augen: Schild, Stempel, Fremder','4, 5, 12','35, 74')
B('k','Sie lächelt ihr freundlichstes Schalterlächeln und streckt ihm die rechte Hand hin. Sein Lächeln verschwindet zum ersten Mal.',
  [(N,'[politely] Dann geben Sie mir bitte Ihre Hand.')],1.8,'Geigen steigen, reißen ab','Seitlich, ihre Hand in der Mitte des Bildes','Handfläche schräg nach oben, Daumen offen, über der Mittellinie','4, 12','4, 46, 91')

T(3)
Z('9. Die Hand')
B('h','Zwei Hände über dem Tresen, dahinter beide Gesichter. Er legt seine linke in ihre rechte.',
  [],1.8,'Papierrascheln, dann Stille','Seitlich, langsam auf die Hände','Neles Finger schließen sich um den Handteller, Daumen auf dem Handrücken, seine Finger liegen locker um ihre','4, 5, 12','1, 2, 91')
B('n','SCHRECK 6: Er tritt zurück. Die Hand bleibt in ihrer. Kein Blut, der Rand ist glatt und hohl wie bei einem Handschuh, ein Papieranhänger baumelt am Faden.',
  [],2.2,'SCHRECK: Nasses Lösen, Knochenknacken, Schreckschlag, verzerrter Schrei, Einatmen Frau','Nah auf die Hände, Kamera zuckt zurück','Kein Schnitt auf der Trennung. Neles Griff bleibt genau gleich, die Hand hängt mit echtem Gewicht','4, 5, 12','2, 24, 41, 96, 108')
B('w','Nele lässt die Hand fallen. Sie schlägt auf der Platte auf. Die grünen Nägel klopfen noch zweimal, dann liegt sie still. Der Fremde steht mit leerem Ärmel da und wartet höflich.',
  [(E,'Vor dem Tresen muss er höflich bitten. Dahinter nicht. Diesmal hat Nele zuerst gebeten.')],1.4,'Dumpfer Aufprall, zwei Nagelklopfer, Atem Frau, Herzrasen (Handy)','Weit von der Seite, ganzer Tresen','Fall aus 25 cm in 0,23 s, kein Hüpfen','4, 5, 12','11, 33, 35')
B('k','Nele zieht einen leeren Anhänger von der Rolle. Ihre Stimme zittert, ihre Augen nicht.',
  [(N,'[shaky] Gehört die Ihnen?'),(F,'Nein. Die gehört Frau Adler.')],0,'Papier','Über seine Schulter auf Nele','Anhänger zwischen Daumen und Zeigefinger','4, 5, 12','21, 89')
B('h','Sie hebt den schweren Stempel und schlägt ihn auf den Anhänger: „FUNDSACHE“.',
  [(N,'[firmly] Dann ist sie eine Fundsache.')],.8,'Stempel, sehr trocken und laut','Leicht von unten, Nele groß hinter dem Stempel','Faust um den Holzgriff, Schlag aus dem Ellbogen, Wort und Schlag getrennt','4, 5, 12','2, 57, 107')
B('k','Er sieht auf den Stempel, dann auf seine rechte Hand.',
  [(N,'Und die andere?'),(F,'Die gehörte einem Uhrmacher.')],0,'Uhr tickt','Seitlich, beide','','4, 12','21')
B('w','Er legt den rechten Unterarm auf den Tresen und tritt zurück. Die alte Hand bleibt liegen, der Ärmel rutscht leer herunter.',
  [],2.4,'Nasses Lösen, leiser als vorher; Stempel','Von oben, wieder die Grenze des Tresens. Zwei Hände liegen jetzt auf Neles Seite','Hand liegt schon auf, nur der Ärmel geht weg','4, 5, 12','8, 35, 100')

B('k','Nele zeigt mit dem Kuli auf sein Gesicht. Sie hat keine Angst mehr, sie arbeitet.',
  [(N,'Das braune Auge?'),(F,'Einem Lokführer.'),(N,'Das blaue?'),(F,'Auch Frau Adler.')],0,'Kuli klickt, Papier','Seitlich, beide, schneller Wechsel ohne Schnitt','Kuli im Schreibgriff, Abstand zu ihm mindestens 50 cm','4, 5, 12','2, 17, 21')
B('h','Neben der Hand liegen jetzt vier fertige Anhänger in einer Reihe. Der Fremde sieht zu, wie sie sauber die Zeilen füllt.',
  [(F,'[politely] Sie sind sehr gründlich.'),(N,'[coldly] Das ist mein Beruf.')],0,'Kuli schreibt, Stempel','Halbnah über den Tresen, Hände vorn','Handballen liegt auf, Schrift entsteht nur unter der Spitze, linke Hand hält das Papier','4, 5, 12','5, 57')

Z('10. Was gehört Ihnen?')
B('h','Nele beugt sich vor, zum ersten Mal ist sie die Größere im Bild.',
  [(N,'[quietly] Was an Ihnen gehört eigentlich Ihnen?')],2.0,'Neon aus, Stille','Leicht von unten auf Nele','Beide Hände flach auf der Platte, Ring am Knöchel','4, 5, 12','7, 8, 41')
B('h','Er denkt nach. Unter dem Kragen raschelt es, als blättere jemand in tausend Zetteln.',
  [(F,'[very quietly] Nichts.')],.8,'Viele Anhänger rascheln','Über Neles Schulter','','4, 5, 12','22, 24')
B('h','Nele schiebt ihm den Stempelbogen hin.',
  [(N,'Dann sind Sie eine Fundsache. Geben Sie sich bitte ab.')],0,'Papier gleitet','Seitlich, beide','Blatt liegt auf, Finger obenauf','4, 12','57, 80')
B('n','Er sieht auf das Schild über dem Tresen. Und lächelt wieder. Diesmal auch mit den Augen.',
  [(F,'[warmly] Sehr gern.')],1.9,'Riser, ganz leise','Nah, das Schild spiegelt sich in beiden Augen','Spiegelung seitenrichtig gerechnet: im Auge verkehrt und unlesbar, nur Form und Licht','4, 5, 8, 12','22, 29')
B('w','Er verbeugt sich tief über den Tresen. Und sinkt in sich zusammen. Der Mantel wird flach, aus Kragen und Ärmeln rieseln hunderte feuchte Papieranhänger. Der Hut rollt über die Platte auf Neles Seite und bleibt mit der Öffnung nach oben liegen.',
  [],4.6,'Stoff sackt, Papierregen, dumpfer Fall, Hut rollt aus','Weit von der Seite, ohne Schnitt','Erst Schultern, dann Brust, dann Ärmel. Nach dem Aufliegen rutscht nichts mehr von selbst','3, 4, 5, 6, 12','13, 18, 24, 76, 96')
B('k','Stille. Nele tritt an den Tresen und schaut in den Hut.',
  [],2.6,'Fast still, ein Schritt, Atem','Über ihre Schulter, die Öffnung noch verdeckt','Hände bleiben weg vom Hut','4, 12','41, 74')
B('n','SCHRECK 7: Im Hut liegt sein Gesicht, flach wie ein nasses Tuch. Das braune Auge blinzelt. Dann das blaue. Dann lächelt es.',
  [],2.4,'SCHRECK: Verzerrter Schrei, Geigen reißen, Schreckschlag, nasses Schmatzen','Von oben in den Hut, die Kamera fällt hinein','Rand liegt innen am Hut an, keine Wunde, Haut hat Poren und Falten','4, 5, 12','24, 41, 77, 100')
B('w','Nele reißt sich los. Sie packt den Mantel mit beiden Händen und zieht ihn zu sich. Über ihr leuchtet das Schild „NUR PERSONAL UND FUNDSACHEN“. Der Mantel gleitet über die blanke Messingleiste in der Mitte, erst die Ärmel, dann der Kragen, dann der Rest. Jeder Anhänger klackt einzeln über die Kante. Dann poltern die Schuhe auf ihrer Seite zu Boden.',
  [(E,'Nele stempelt alles ab. Die Hände, den Hut, den Mantel, die Schuhe.')],2.6,'Stoff schleift, Anhänger klacken einzeln über Messing, zwei Schuhe fallen, vier Stempelschläge im Takt','Weit und leicht von oben, das Schild oben im Bild, die Messingleiste quer in der Mitte. Fährt langsam auf die Leiste zu, Schild bleibt bis zum Schluss lesbar. Untertitel zwischen Schild und Leiste frei halten','Beide Fäuste im Stoff, Körper lehnt sich zurück, Mantel hat Gewicht','4, 5, 6, 12','1, 12, 32, 72')
B('w','Sie räumt ihn weg: Der Mantel kommt an den Haken der Garderobennische, die Schuhe hängen darunter knapp über dem Boden. Der Hut kommt ins Fach darüber, die alte Hand ins Fach rechts daneben. Auf dem Tresen die Tasse mit dem Wasserzeichen.',
  [],7.0,'Kleiderhaken, Hut, Papieranhänger, Schritte','Weit, feste Kamera, drei ruhige Handgriffe ohne Sprung','Haken im Kragenaufhänger, Hand löst sich erst, wenn etwas liegt; jedes Teil trägt einen Anhänger','4, 5, 6, 12','11, 13, 31, 65, 96, 109')

B('k','Als Letztes legt sie Ruths Hand ins Fach links und streicht den Anhänger glatt. Als sie zur Seite tritt, hängt da genau die Form eines Mannes: Hut, Mantel, Schuhe, eine Hand auf jeder Seite. Sie merkt es nicht.',
  [(N,'[softly] Die kriegst du zurück, Ruth.')],2.2,'Papier','Beginnt halbnah an der Hand, fährt zurück, bis die ganze Nische zu sehen ist','Hand liegt auf dem Fachboden, Neles Finger berühren nur den Anhänger','4, 5, 12','65, 89')

Z('11. Auf welcher Seite?')
B('k','Nele lehnt am Tresen, atmet aus, lacht fast. Sie nimmt die Umhängetasche. Fallblattuhr hinter ihr: 0:21.',
  [(E,'Null Uhr einundzwanzig. Der Ring ist noch da.'),(N,'[exhales, relieved] So. Abgegeben.')],0,'Ausatmen, Stoff, Fallblatt','Von vorn, Nische unscharf hinter ihr','Tasche am Riemen über die rechte Schulter, Riemen liegt auf','4, 5, 6, 12','15, 26, 57')
B('k','Das Telefon klingelt, diesmal ganz normal. Lämpchen „LAGER“. Sie nimmt ab.',
  [(R,'[whispers] Ist er weg?'),(N,'[relieved] Besser. Er hängt hier im Regal. Alles beschriftet.')],0,'Telefon leise, Hörer ab, Telefonklang','Nele links vorn, die Nische rechts hinten im Bild','Derselbe Hörergriff wie in Teil 1','4, 5, 12','2, 26, 75')
B('w','Nele telefoniert im Vordergrund. Hinter ihr füllt sich langsam der Mantel. Erst die Schultern. Dann die Brust.',
  [],3.4,'Ruth schweigt, nur Leitung; dahinter ganz leises Papierrascheln','Weit, fest. Kein Ton verrät es, der Zuschauer sieht es zuerst','Stoff wölbt sich von innen, Hut senkt sich, die Hände gleiten aus den Fächern in die Ärmel','4, 5, 6, 12','35, 76, 96')
B('n','Neles Gesicht. Das Lächeln bleibt noch einen Moment stehen, dann fällt es.',
  [(R,'[very quietly] Nele.')],.8,'Leitung, sonst nichts','Nah, langsam heran','','4, 12','21, 85')
B('w','Senkrecht von oben, wie am Anfang: der Tresen als Grenze. Auf der einen Seite die leere Halle. Auf der anderen Nele. Und dicht hinter ihr ein Hut.',
  [(R,'Auf welcher Seite vom Tresen?')],2.0,'Leitung bricht ab, Freizeichen tot, dann Stille','Von oben, genau dieselbe Kamera wie beim Formular in Teil 1','Hut und Schultern klar zu erkennen, 1 m hinter ihr','4, 5, 12, 13','35, 45, 86')
B('h','Die blanke Tresenglocke vor Nele. Darin gekrümmt der ganze Raum: ihr Gesicht, dahinter ein Hut, der sich langsam zur Seite neigt.',
  [],2.8,'Papierrascheln, jetzt ganz nah','Halbnah am Tresen entlang auf die Glocke zu, Nele angeschnitten','Spiegelung aus der echten Szene gerechnet, beide bewegen sich mit','4, 5, 8, 12','29, 41')
B('k','Nele dreht sich nicht um. Nur ihre Augen gehen zur Klappe im Tresen. Drei Schritte. Sie hebt den Fuß.',
  [],2.8,'Herzrasen (Handy) sehr laut, reißt ab','Von vorn, er unscharf dicht hinter ihr','Gewicht verlagern, Fuß heben','4, 12','40, 74')
B('h','Der Ring rutscht vom Finger. Er fällt, tanzt auf dem Steinboden, rollt an Nele vorbei nach hinten und kippt gegen eine Schuhspitze.',
  [],3.4,'Ring klingt auf, rollt, trudelt aus, ganz allein in der Stille','Am Boden, mit dem Ring mit, ohne Schnitt','Fall aus 0,9 m in 0,43 s, Sprünge werden kleiner, Rolle wird langsamer','2, 4, 5, 8','18, 41, 42, 96')
B('k','Neles Rücken, die Fallblattuhr klappt auf 0:22. Seine Stimme ist direkt hinter ihr.',
  [(F,'[politely] Null Uhr zweiundzwanzig. Sie haben da etwas verloren.')],1.0,'Fallblatt, danach nur die Stimme','Von vorn auf Nele, er als dunkler Umriss hinter ihr','Hörer sinkt in ihrer Hand, bleibt umschlossen','4, 12, 13','14, 57, 101')

Z('12. Die neue Stimme')
B('k','Nele dreht sich um und schreit. Der Mund ist weit offen, der Hals gespannt, aber es kommt nichts. Sie versucht es noch einmal. Nichts. Ihre Hand geht an den Hals. Erst jetzt kommt hinter ihr der Fremde ins Bild.',
  [],4.0,'Ihr Einatmen, dann von einem Bild zum anderen ganz still, nur leiser Raumton','Nele allein und groß in der Mitte. Erst in der letzten Sekunde weicht die Kamera zurück und zeigt ihn','Mund weit offen, Zähne fest am Schädel, Hand liegt außen am Hals','4, 12','16, 21, 52, 99')
B('k','Hinter Nele hängt das Plakat mit dem Wasserzeichen, gut lesbar. Der Fremde rückt den Kragen zurecht. Dann sieht er an Nele vorbei direkt in die Kamera. Er spricht mit ihrer Stimme, der Stimme, die den ganzen Film erzählt hat.',
  [(X,'[calm, friendly] Meine neue Stimme kennen Sie schon. Sie hat Ihnen alles erzählt.')],0,'Nur die Stimme, trocken und nah, derselbe Klang wie die Erzählstimme','Halbnah, langsam auf ihn zu, Nele stumm am Bildrand','Lippen genau auf dem Ton; Nele schreit lautlos weiter und wird schwächer','4, 5, 12','14, 22, 45, 83')
B('h','Er lächelt. Hinter ihm schwingen alle leeren Anhänger im Regal zugleich zur Seite.',
  [(X,'[softly] Nur geschrien habe ich damit noch nicht.')],1.4,'Stimme, danach fast völlige Stille','Weiter auf ihn zu, ohne Halt','','4, 5, 6, 12','41, 85')
B('n','SCHRECK 8, der stärkste: Sein Mund klappt auf, weiter als ein Mund aufgeht, bis unter den Kragen. Innen nur Zettel, dicht an dicht wie nasse Schuppen, dazwischen bewegen sich fremde Zungen. Und heraus kommt Neles Schrei. Der Film endet, während er noch schreit und auf uns zukommt.',
  [],3.6,'SCHRECK: Neles eigener Schrei ganz vorn, dazu verzerrter Schrei, Geigen reißen, Kiefer kracht, Schreckschlag, Papiersturm. Klingt voll aus','Nah, er kommt auf die Kamera zu, das Bild bewegt sich bis zum letzten Bild','Zunge und Zettel aus einem Guss, keine Wunde, kein Blut, nichts Anstößiges in der Form','3, 4, 5, 12','24, 39, 41, 46, 56, 77')
