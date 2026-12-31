"""Buch und Einstellungen zu "Sie sucht ihr Kind. Auf dem Plakat bin ich." Daraus entstehen buecher/plakat.md und buecher/plakat-einstellungen.md.
B(groesse, ansicht, bild, zeilen, stumm_s, ton, kamera, griff, technik, fehlernummern, danach_neu)"""
S=[]
def T(n): S.append(('TEIL',n))
def Z(t): S.append(('SZENE',t))
def B(g,an,bild,zeilen=(),stumm=0,ton='',kam='',hand='',tech='4, 12',f='',neu=''): S.append(('B',g,an,bild,list(zeilen),stumm,ton,kam,hand,tech,f,neu))
E,L,W,M,D='Lea (erzählt)','Lea','Die Frau','Der Fahrer','Die zwei (mit Leas Stimme)'

T(1)
Z('1. Auf dem Plakat bin ich')
B('h','Bank','SCHRECK 1: Lea sitzt im Wartehäuschen und schaut auf ihr Handy. Direkt neben ihrem Kopf klatscht ein nasses Plakat an die Holzwand, eine Hand schlägt flach darauf. Kleister spritzt. Lea fährt hoch. Neben ihr auf der Bank steht der Stoffbeutel mit dem Wasserzeichen.',
 [],2.4,'SCHRECK: Nasser Klatscher sehr nah, Schreckschlag, Geigen reißen kurz, Einatmen Frau','Halbnah auf Leas Gesicht, zuckt beim Schlag zurück','Handy rechts, Daumen am Rand, bleibt beim Zucken in der Hand. Hand der Frau flach auf dem Papier, alle Finger zu sehen','4, 5, 12, 13','1, 2, 7, 16, 41, 56, 109')
B('w','Straße','Das Wartehäuschen von der Straße aus: ein Lichtkegel, ringsum schwarzer Wald. Lea steht jetzt, die Frau im hellen Mantel streicht an der Wand das Plakat glatt. An der Haltestellensäule die Anzeige: „22 · LETZTER BUS · 12 MIN“. Weit hinten am Straßenrand, kaum zu sehen, ein dunkles Auto ohne Licht.',
 [(E,'Null Uhr vierzig. Eine Frau sucht ihr Kind. Auf dem Plakat bin ich.')],0,'Nachtwald, Trafo der Lampe summt','Weit, langsam heran','Bürste rechts, Faust um den Griff, Eimer steht am Boden','1, 4, 5, 7, 13, 15','35, 36, 56, 62')
B('n','Plakat groß','Das Plakat, frisch und nass. Oben „GESUCHT:“, in der Mitte Leas Gesicht, unten „TOCHTER, 19“. Kleister läuft in dünnen Bahnen darunter hervor.',
 [],2.8,'Tropfen, sonst fast still','Gerade von vorn, ganz ruhige Fahrt','Keine Hand auf der Schrift, kein Untertitel','4, 5','25, 38, 57')
B('k','Seite Häuschen','Beide von der Seite vor der Plakatwand. Die Frau schaut erst das Plakat an, dann Lea. Sie ist kein bisschen überrascht.',
 [(W,'[softly] Hast du meine Tochter gesehen?'),(L,'[confused] Das … das bin ja ich.')],0,'Bürste tropft','Seitlich. Lea rechts, die Frau links','Lea zeigt mit der linken Hand auf das Plakat, 20 cm Abstand','4, 5, 12','19, 21, 22')
B('h','Über Lea','Die Frau, gepflegt, müde Augen. Nur der Mund lächelt. An ihren Fingern hängt getrockneter Kleister wie dünne Haut.',
 [(W,'[warmly] Ja. Das sieht man sofort.')],.6,'Trockener Kleister zieht sich, ihr eigener Laut, ganz leise','Über Leas Schulter','Finger der linken Hand reiben locker aneinander, ein Hautfetzen aus Kleister löst sich','4, 5, 12','24, 58, 92')
B('k','Seite Häuschen','Lea macht einen Schritt zurück. Die Frau bückt sich ruhig zu ihrem Eimer und taucht die Bürste ein.',
 [(L,'[firmly] Ich kenne Sie nicht.'),(W,'[friendly] Noch nicht.')],.8,'Bürste im Eimer, tiefer Ton leise auf „nicht“','Seitlich, wie zuvor, ein wenig näher','Bücken aus den Knien, Bürste bis zum Metallring im Eimer','4, 5, 12','12, 85, 88')
B('k','Hinter der Bank','Von der Bank aus gesehen: vorn der Stoffbeutel, dahinter die beiden. Die Frau rührt langsam im Eimer.',
 [(L,'[unsure] Ist Ihre Tochter weggelaufen?'),(W,'[wistful] Das tun sie alle. Am Anfang.')],1.2,'Bürste rührt im Eimer, dann Stille','Tief hinter der Bank, Beutel mit Wasserzeichen vorn im Bild','Bürste rechts, linke Hand hält den Eimerrand','4, 5, 12','19, 85, 109','Vor „Am Anfang“ hört sie auf zu rühren und sieht hoch')
B('h','Vor der Wand','Lea sieht genau hin. Auf dem Foto sitzt sie auf dieser Bank, dieselbe hellblaue Jacke, derselbe Beutel.',
 [(L,'[tense] Das Foto ist von gestern. Da saß ich genau hier.')],0,'Herzschlag (Handy), leise','Lea im Halbprofil, das Plakat neben ihr im selben Bild','Arme locker, Handy zeigt nach unten','4, 5, 12','25, 45, 54')
B('h','Über Lea','Die Frau hebt den Finger und zeigt auf den dunklen Leberfleck unter Leas linkem Auge. Sie berührt ihn nicht.',
 [(W,'[admiring] So ein hübsches Muttermal. Genau unterm Auge.')],0,'Kleister zieht sich','Über Leas Schulter. Das Gesicht der Frau groß genug, dass man sieht: Dort ist glatte Haut','Zeigefinger endet 15 cm vor Leas Gesicht','4, 5, 12','1, 4, 58')
B('k','Hinter der Bank','Lea legt die Hand über den Fleck. Die Frau kommt einen halben Schritt näher.',
 [(W,'[gently] Wartet zu Hause jemand auf dich?'),(L,'[lying] Ja. Ganz viele.'),(W,'[softly] Nein.')],1.0,'Kleister zieht sich, nach „Nein“ setzt der Trafo kurz aus','Tief hinter der Bank, langsam seitlich','Leas Finger liegen locker auf der Wange, Daumen am Kiefer','4, 5, 12','1, 12, 85',
 'Nach „Ganz viele“ schaut die Frau nur auf den leeren Weg hinter Lea')
B('w','Säule','Lea weicht aus dem Häuschen bis zur Haltestellensäule zurück. Sie hält das Handy hoch, der Bildschirm zeigt „Kein Netz“. Anzeige über ihr: 11 MIN.',
 [(E,'Der letzte Bus kommt in elf Minuten. Netz gibt es hier keins.')],0,'Schritte auf Kies, Anzeige klickt','Weit von der Säule aus, die leere Straße läuft ins Schwarze','Füße setzen rückwärts Ballen, dann Ferse. Handy aufrecht','4, 5, 7, 12, 13, 15','12, 35, 57')
B('w','Laterne','Zwanzig Meter weiter klebt die Frau schon das nächste Plakat an einen Holzmast. Wieder Lea. Dabei summt sie.',
 [],2.8,'Bürste streicht auf Holz, leises Summen','Sehr weit am Rand der Straße entlang, Lea angeschnitten vorn','Bürste zieht von oben nach unten, freie Hand hält das Blatt oben fest','4, 5, 7, 12, 15','35, 42, 52')

Z('2. Steig ein')
B('w','Straße lang','SCHRECK 2: Zwei Scheinwerfer flammen auf. Das dunkle Auto, das die ganze Zeit dort stand, hupt, rollt heran und bremst genau vor Lea. Sie reißt den Arm vor die Augen.',
 [],4.0,'SCHRECK: Hupe, Motor springt an, Schreckschlag, Reifen auf Kies, Bremse','Weit die Straße entlang, Lea als Umriss vor dem Licht','Räder drehen passend zum Weg, Nase taucht beim Bremsen ein, Unterarm vor der Stirn, berührt das Gesicht nicht','2, 4, 5, 12, 15','16, 30, 41, 53, 114')
B('k','Auto Beifahrerseite','Das Fenster auf ihrer Seite ist offen. Ein Mann um die fünfzig beugt sich herüber, angeschnallt, besorgt, freundlich.',
 [(M,'[urgent, low] Steig ein. Die Frau ist gefährlich.'),(L,'[wary] Und Sie nicht?')],0,'Motor im Leerlauf','Von außen, Lea ab Knie rechts, das Auto füllt das Bild','Rechte Hand am Lenkrad, Finger ganz herum, linke auf dem Knie','4, 5, 12','9, 28, 49, 54')
B('k','Säule nah','Lea bleibt an der Säule. Sie schaut die Straße hinunter zu der Frau, dann wieder zu ihm.',
 [(L,'[tense] Woher wissen Sie das?'),(M,'[heavily] Ich sehe ihr seit Jahren dabei zu.')],.6,'Motor im Leerlauf, Bürste auf Holz weit weg','Von hinten an Lea vorbei, das Auto im Lichtkegel, die Frau klein am Bildrand','Linke Hand greift um die Säule','4, 5, 12, 15','8, 19, 74')
B('h','Fahrer durchs Fenster','Er nimmt es ihr nicht übel und nickt zur Plakatwand.',
 [(M,'[calmly] Kluges Mädchen. Dann guck nach, was unter deinem Plakat klebt.')],0,'Motor geht aus, plötzlich ganz still','Durch das offene Fenster auf ihn','Finger drehen den Zündschlüssel, Schlüssel dreht sich mit','4, 5, 12','10, 32, 58')
B('k','Vor der Wand','Lea steckt das Handy ein und geht zur Wand. Die Frau klebt weit hinten, mit dem Rücken zu ihr. Lea fasst die nasse Ecke und zieht.',
 [],3.4,'Schritte, Papier löst sich nass','Von der Seite, die Frau unscharf hinten','Handy gleitet ganz sichtbar in die Jackentasche. Ecke zwischen Daumen und Zeigefinger, erst Widerstand, dann löst sie sich','4, 5, 6, 12','11, 42, 74, 80')
B('n','Plakat groß','Unter Leas Gesicht kommt ein anderes hervor. Dunkle Haare, ein Lächeln. Darunter noch eins. Und noch eins. Bei jedem steht unten dasselbe: „TOCHTER, 19“.',
 [],3.4,'Papier reißt, dreimal, jedes Mal tiefer','Gerade von vorn, näher als beim ersten Mal','Nur Daumen und zwei Finger am Rand, nie über einem Gesicht','4, 5, 6, 12','25, 38, 57')
B('w','Wand gesamt','Die ganze Rückwand. Jetzt sieht man, wie dick die Schicht ist: daumendick Papier, Rand an Rand. Lea steht klein davor.',
 [(E,'Darunter klebt ein anderes Mädchen. Und darunter noch eins.')],0,'Wind bewegt lose Ecken','Langsame Rückfahrt','Lose Ecken flattern alle in eine Richtung','4, 5, 6, 7','8, 35, 57')
B('h','Vor der Wand','Lea spricht leise zur Wand. Hinter ihr das Auto, dunkel, das Fenster offen.',
 [(L,'[whispers] Alle neunzehn. Wo sind die?'),(M,'[quietly, from the car] Weg. Jede, die sie aussucht, ist danach weg.')],.8,'Stimme aus dem Auto, ein Stück entfernt','Lea vorn, das Auto unscharf dahinter','Arme locker, Atmen, Blinzeln','4, 12','19, 43, 111','Bei seiner Antwort geht die Schärfe auf das Auto, hinter dem Auto ist der Holzmast leer, die Frau ist weg')
B('k','Wand schräg','Lea streicht das obere Plakat wieder glatt, als könnte sie es damit ungeschehen machen.',
 [(L,'[whispers] Und keiner sucht sie?'),(M,'[quietly] Nein. Die vermisst ja keiner.')],1.6,'Papier, dann ganz still, nur ein Tropfen','Schräg an der Wand entlang, hinter Lea nur Dunkel, dort bewegt sich etwas Helles','Handfläche flach auf dem Papier, Finger geschlossen','4, 5, 12','8, 41, 85','Bei seiner Antwort löst sich hinter Lea ein heller Mantel aus dem Dunkel')
B('n','Frau nah','SCHRECK 3: Lea dreht sich um. Die Frau steht direkt hinter ihr, das Gesicht im Licht. Unter ihrem linken Auge sitzt jetzt ein dunkler Leberfleck. Genau wie bei Lea.',
 [],2.4,'SCHRECK: Schreckschlag, verzerrter Schrei, Geigen reißen, Kleister schmatzt','Schwenk mit Leas Drehung, endet nah auf der Frau','Kopf zuerst, dann Schultern. Abstand 40 cm, keine Berührung','4, 5, 12','16, 41, 58, 92')
B('h','Seite Häuschen','Beide Gesichter im selben Licht, derselbe Fleck an derselben Stelle. Niemand sagt etwas dazu.',
 [(W,'[tenderly] Frierst du, mein Schatz?')],1.4,'Herzrasen (Handy) setzt ein','Seitlich, beide Gesichter auf gleicher Höhe, still genug zum Vergleichen','Eimer in der linken Hand, Henkel in der Faust, Arm hängt','4, 5, 12','21, 40, 85')

Z('3. Nur bis der Bus kommt')
B('k','Säule nah','Lea stolpert rückwärts zwischen Bank und Säule hinaus. Die Frau folgt langsam, die tropfende Bürste in der Hand.',
 [(L,'[scared] Bleiben Sie weg von mir!'),(W,'[worried] Du erkältest dich noch.')],.8,'Schritte auf Kies, Tropfen, Herzrasen (Handy)','Von hinten an Lea vorbei auf die Frau','Lea streckt die flache linke Hand vor, Ellbogen gebeugt. Abstand bleibt 1,5 m','4, 5, 12, 15','5, 12, 40, 74')
B('w','Straße','Lea rennt die wenigen Schritte zum Auto. Der Beutel bleibt auf der Bank. Die Frau geht ihr nicht nach. Anzeige: 9 MIN.',
 [],2.4,'Schnelle Schritte auf Kies, Herzrasen (Handy)','Weit wie am Anfang, jetzt steht das Auto vorn','Echter Sprint über 8 m, bremst mit zwei kurzen Schritten vor der Tür','4, 5, 7, 12, 13, 15','12, 35, 95')
B('k','Auto Beifahrerseite','Lea bleibt eine Armlänge vor dem Auto stehen.',
 [(L,'[breathless] Fahren Sie mich weg?'),(M,'[gently] Nein. Der Motor bleibt aus. Du wartest nur hier drin auf deinen Bus.')],0,'Atem Frau','Von außen, beide im Bild. Die Frau steht hinten im Licht','Hände offen am Körper','4, 5, 12','19, 54, 74',
 'Bei „Motor“ hebt er den Schlüssel hoch und legt ihn aufs Armaturenbrett')
B('h','Fahrer durchs Fenster','Er schaut sie einen Moment zu lange an. Seine eigenen Augen sind braun.',
 [(M,'[friendly] Hinten ist offen. Schöne grüne Augen hast du.')],.5,'Fast still','Durch das Fenster, seine braunen Augen klar zu sehen','Kopf neigt sich, Hand bleibt am Lenkrad','4, 12','22, 58')
B('k','Auto Hintertür','Lea sieht noch einmal zur Frau. Der Weg zur Straße ist schwarz. Dann öffnet sie die hintere Tür, setzt sich, zieht die Beine nach und schlägt die Tür zu.',
 [],4.4,'Türgriff, Autotür auf, Sitz, Autotür zu, sehr dumpf, danach ist der Wald weg','Von schräg hinten, ohne Schnitt','Vier Finger im Griff, Tür schwingt mit der Hand. Setzen, Kopf unter der Dachkante, Beine nach, Zug am Innengriff','4, 5, 12','13, 14, 17, 86, 98')
B('h','Rückbank','Lea auf der Rückbank. Sie zieht den Gurt herüber, er klickt.',
 [(M,'[kindly] Schnall dich bitte an. Falls sie kommt, fahre ich doch.')],.6,'Gurt zieht, Gurt klickt','Vom Beifahrersitz nach hinten, draußen hinter ihr der Lichtkegel','Zunge zwischen Daumen und Zeigefinger, Gurt über Schulter, Brust und Becken','4, 5, 12','7, 26, 28')
B('k','Durch die Seitenscheibe','Von draußen durch die Scheibe: Lea sinkt in den Sitz und schließt kurz die Augen. Er sieht geradeaus.',
 [(L,'[exhales] Danke.'),(M,'[warmly] Dafür sind wir doch da.')],1.0,'Ausatmen, gedämpfter Innenraum','Seitlich am Auto entlang, die Lampe spiegelt sich im Glas','Hände liegen im Schoß, Gurt auf der Jacke','4, 5, 8, 12','28, 29, 85')
B('w','Durch die Frontscheibe','Blick aus dem Auto nach draußen: Die Frau steht reglos unter der Lampe. Dann hebt sie die Hand und winkt, wie man jemandem zum Abschied winkt.',
 [(E,'Einer von den beiden ist gefährlich, denke ich.')],.8,'Innenraum dumpf, Uhr im Auto tickt','Von der Rückbank zwischen den Sitzen hindurch','Winken aus dem Ellbogen, drei ruhige Bewegungen','4, 5, 7, 13','19, 35, 74')
B('h','Rückbank','Lea rümpft die Nase. Sie beugt sich im Gurt ein Stück vor.',
 [(L,'[uneasy] Wonach riecht das hier?')],.4,'Schnuppern, Gurt spannt','Wie zuvor, langsam tiefer','Gurt gibt nach und liegt weiter auf der Jacke','4, 12','28, 74')
B('n','Beifahrersitz','Auf dem Beifahrersitz: ein Stapel Plakate. Auf jedem Leas Gesicht. Obenauf eine nasse Bürste.',
 [],2.6,'Ein Tropfen fällt, tiefer Ton','Von Leas Platz aus zwischen den Sitzen hinunter','Bürste liegt auf, Kleister läuft in die Sitznaht','4, 5','25, 31, 57')
B('h','Fahrer dreht sich','Er dreht sich im Gurt ganz zu ihr um. Unter seinem linken Auge sitzt der Leberfleck. Er lächelt nur mit dem Mund. Alle vier Türknöpfe gehen nach unten.',
 [(M,'[softly] Nach Kleister.')],2.2,'Vier Knöpfe klacken, sehr laut, Geigen steigen und reißen ab, Herzrasen (Handy)','Von der Rückbank auf ihn, Deckenlicht von oben','Erst Augen, dann Kopf, dann Schulter. Fleck unverdeckt','4, 5, 12','22, 41, 58, 103')

T(2)
Z('4. War sie brav?')
B('h','Rückbank','SCHRECK 4: Direkt neben Leas Kopf klatscht ein nasses Plakat von außen an die Scheibe. Lea schreit auf, reißt am Türgriff. Die Tür geht nicht auf.',
 [],2.8,'SCHRECK: Nasser Schlag auf Glas, Schreckschlag, Schrei Frau kurz, Türgriff klappert dreimal','Von vorn auf Lea, das Papier füllt die Scheibe hinter ihr','Durch das Papier sieht man nur einen hellen Fleck, keine Schrift. Finger im Innengriff, Griff geht mit, Tür nicht','4, 5, 8, 12','1, 14, 16, 41, 91, 99')
B('w','Straße','Das Auto allein im Lichtkegel. Die Frau geht mit dem Eimer in aller Ruhe an Leas Tür vorbei nach vorn zur Beifahrertür. Anzeige: 8 MIN.',
 [(E,'Eine Fremde klebt Plakate mit meinem Gesicht. Der Mann im Auto wollte mich vor ihr retten.')],0,'Dumpfe Schritte, Eimerhenkel quietscht','Weit wie am Anfang, langsam heran','Eimer hängt mit Gewicht, Schulter zieht nach unten','4, 5, 7, 12, 13, 15','12, 35, 36',
 'Nach 4 s bleibt sie an der Beifahrertür stehen und klopft zweimal ans Dach')
B('k','Auto Beifahrerseite','Er öffnet ihr von innen. Sie nimmt den Stapel vom Sitz, setzt sich, stellt den Eimer zwischen die Füße und schnallt sich an. Wie jemand, der von der Arbeit kommt.',
 [(W,'[sighs] War sie brav?'),(M,'[warmly] Ganz lieb.')],2.6,'Autotür, Sitz, Eimer, Gurt klickt, Autotür zu','Von außen durch die offene Tür, alle drei im Bild','Stapel auf den Schoß, Eimer am Henkel, Gurt zuletzt. Tür am Innengriff','4, 5, 12','14, 28, 65, 98')
B('h','Rückbank von der Seite','Lea sieht von einem Hinterkopf zum anderen.',
 [(L,'[shocked] Sie gehören zusammen.'),(W,'[happily] Sechsundzwanzig Jahre.')],1.0,'Stille, Kleister tropft in den Eimer','Zwischen den Vordersitzen auf Lea, beide Köpfe angeschnitten','Gurt liegt auf, Hände auf den Knien','4, 12','21, 28, 85')
B('n','Beide drehen sich','Beide drehen sich im selben Moment zu ihr um. Derselbe Leberfleck. Und beide haben jetzt grüne Augen.',
 [],3.0,'Zwei Hälse knacken leise zugleich, tiefer Schlag','Von Leas Platz, beide Gesichter nebeneinander, Deckenlicht','Schultern drehen mit, Gurte ziehen über die Kleidung','4, 5, 12','20, 22, 58, 77')
B('k','Durch die Seitenscheibe','Von draußen durch die Scheiben: vorn zwei Köpfe, hinten Lea, gegen die Tür gedrückt.',
 [(L,'[scared] Lassen Sie mich raus.'),(M,'[kindly] Gleich. Man sieht es noch nicht genug.')],0,'Stimmen klar, Wald leise davor','Seitlich am Auto entlang, Spiegelung der Lampe auf dem Glas','Hand flach am Türpolster','4, 5, 8, 12','8, 29, 113')
B('h','Rückbank von der Seite','Lea versteht nicht. Das Licht im Auto ist kälter geworden.',
 [(L,'[whispers] Was sieht man nicht?'),(W,'[lovingly] Dass du unsere bist.')],1.2,'Geigen steigen kurz','Wie zuvor, langsam auf Lea','Arme eng am Körper','4, 12','21, 85')
B('h','Vordersitze','Die Frau klappt die Sonnenblende herunter. Ein langer Streifen Fotos faltet sich auf und pendelt.',
 [(W,'[proud] Guck mal. Das waren wir.')],.6,'Blende klappt, Fotostreifen raschelt','Von Leas Platz nach vorn','Zeigefinger zieht die Blende an der Kante, Streifen hängt an einer Klammer','4, 5, 12','11, 31, 32')
B('n','Fotostreifen','Fünf Fotos untereinander. Immer derselbe helle Mantel, dieselbe grüne Jacke, dasselbe Auto. Immer ein anderes Mädchen in der Mitte. Und immer haben die Eltern ihr Gesicht. Das sechste Feld ganz unten ist leer.',
 [],5.0,'Fast still, nur der Streifen pendelt gegen das Glas','Fährt langsam von oben nach unten, jedes Foto 0,8 s ganz im Bild, zuletzt das leere Feld','Fotos aus echten 3D-Figuren gerechnet, keine Hand davor, kein Untertitel','4, 5','20, 25, 38, 57')
B('h','Durch das Heckfenster','Lea starrt auf den Streifen.',
 [(L,'[whispers] Das sind jedes Mal andere Eltern.'),(M,'[amused] Nein. Das sind immer wir.')],1.2,'Tiefer Ton','Von hinten durch die Heckscheibe: Leas Hinterkopf, davor der Streifen und beide Gesichter, Lea dreht das Gesicht ins Profil','Hände umklammern den Gurt, Daumen oben','4, 8, 12','28, 83, 85','Bei seiner Antwort legt die Frau den Kopf an seine Schulter, wie auf jedem Foto')
B('w','Von oben','Senkrecht von oben: endloser schwarzer Wald, ein dünner Strich Straße, ein einziger Lichtkegel, darin das Auto.',
 [(L,'[quietly] Und wo sind die Mädchen jetzt?'),(W,'[lightly] Die sind zwanzig geworden.')],2.0,'Stimmen nah, nach der Antwort nur Wind','Steigt langsam höher (Weltbild)','Bäume bewegen sich versetzt, Wind aus einer Richtung','1, 4, 7, 13, 15','35, 36, 113','Nach der Antwort geht das Licht im Auto aus und wieder an')

B('h','Rückbank von der Seite','Lea hat Tränen in den Augen, aber sie rechnet.',
 [(L,'[trembling] Ich werde im März zwanzig.'),(W,'[tenderly] Dann haben wir ja noch bis März.')],1.4,'Herzschlag (Handy), langsam','Von der Seite, die Hand der Frau kommt um die Kopfstütze herum ins Bild und bleibt dort liegen','Arm der Frau sichtbar neben der Kopfstütze, nie durch den Sitz','4, 5, 12','23, 66, 85','Bei „März“ tippt ein Finger mit getrocknetem Kleister zweimal auf das leere Feld')
Z('5. Lach mal')
B('h','Vordersitze','Die Frau legt das Kinn auf die Lehne.',
 [(W,'[sweetly] Lach mal für uns, Lea.')],.8,'Kleister zieht sich','Von Leas Platz, beide warten','Hand liegt sichtbar auf der Kopfstütze, greift um sie herum','4, 5, 12','58, 66')
B('h','Lea nah am Fenster','Leas Augen werden groß.',
 [(E,'Meinen Namen habe ich nie gesagt.')],1.0,'Herzrasen (Handy) laut','Lea von vorn, Deckenlicht flackert einmal weich','Atmen, Blinzeln','4, 12','21, 40')
B('h','Vordersitze','Er sieht nach vorn auf die dunkle Straße und lächelt, als erzähle er von einem schönen Urlaub.',
 [(M,'[gently] Du wohnst allein. Dritter Stock.'),(W,'[lovingly] Das ist jetzt vorbei.')],1.2,'Uhr im Auto tickt, bleibt stehen','Von Leas Platz, beide Profile gegen den Lichtkegel','Hände ruhig auf den Knien, Gurte liegen auf','4, 12','28, 58, 85','Nach „Dritter Stock“ dreht sich die Frau um und zupft Leas Ärmel gerade')
B('k','Durch die Frontscheibe von außen','Lea lacht. Kurz und falsch, eine kleine Zahnlücke, ein Grübchen rechts. Vorn formen zwei Münder ihr Lachen stumm mit.',
 [(L,'[forced short laugh] Haha.'),(E,'Ich lache nur, damit sie nicht merken, dass ich nachdenke.')],1.2,'Lachen, danach fast still','Von der Motorhaube durch die Scheibe, alle drei hintereinander','Lippen der beiden folgen eine halbe Sekunde später','4, 5, 8, 12','21, 22, 29','Beim Erzählsatz gleitet Leas rechte Hand langsam zum Gurtschloss')
B('h','Rückbank','Lea hält sich den Bauch. Unter der Jacke liegt ihr Daumen schon am roten Knopf des Gurtes.',
 [(L,'[weakly] Mama? Mir ist schlecht.')],1.6,'Alles still, sogar der Kleister','Von vorn, Hand am Gurtschloss unten klar im Bild','Linke Hand flach auf dem Bauch, rechter Daumen auf dem Gurtknopf','4, 5, 12','32, 74, 85')
B('h','Beide drehen sich weit','Beide erstarren. Der Frau steigt eine Träne ins Auge. Er sieht nur seine Polster.',
 [(W,'[moved, whispers] Sie hat Mama gesagt.'),(M,'[alarmed] Nicht ins Auto! Mach ihr auf!')],0,'Zwei Gurte klicken hastig, Leas Gurt klickt darunter unbemerkt mit','Von Leas Platz','Träne löst sich und läuft, eine einzige. Beide lösen ihre Gurte','4, 5, 12','23, 28, 74')
B('k','Auto Hintertür','Die Frau springt aus dem Auto und reißt von außen die hintere Tür auf. Lea schießt an ihr vorbei ins Freie.',
 [],4.0,'Autotür, Autotür, schnelle Schritte, Herzrasen (Handy)','Von schräg hinten wie beim Einsteigen, ohne Schnitt','Griff ziehen, Tür auf, Frau steht hinter dem Türblatt. Lea: Bein raus, aufstehen, los','4, 5, 12','13, 14, 95, 98, 99, 104')

Z('6. Gesucht')
B('w','Hinter dem Häuschen','Lea rennt am Häuschen vorbei und wirft sich dahinter in die Hocke. Hinter ihr die ersten Bäume.',
 [],3.0,'Sprint auf Kies, dann Laub, Atem Frau','Weit vom Waldrand aus, die Rückseite der Bretterwand groß im Bild','Rennt 6 m je Sekunde, bremst mit Hand flach an der Wand','1, 4, 5, 7, 12, 15','8, 12, 15, 36, 95')
B('w','Straße lang','Die zwei laufen ihr nicht nach. Sie stehen im Scheinwerferlicht und rufen in den Wald, wie man Kinder zum Essen ruft.',
 [(W,'[calling, singsong] Lea! Es wird kalt!'),(M,'[calling, warm] Komm nach Hause!')],.6,'Rufe mit Echo aus dem Wald','Weit die Straße entlang, zwei lange Schatten laufen auf uns zu','Hände am Mund als Trichter, Finger geschlossen','1, 4, 5, 7, 12, 15','35, 37, 52')
B('h','Ritze Blick','Leas Blick durch die Ritze zwischen zwei Brettern. Die beiden trennen sich, einer geht links in den Wald, eine rechts. Lea zieht dabei das Handy aus der Jackentasche. Im Auto brennt noch Licht, die Türen stehen offen.',
 [(W,'[calling, tender] Wir sind dir nicht böse!')],1.6,'Laubschritte links und rechts, Herzrasen (Handy)','Durch den Spalt, Bretter unscharf links und rechts, langsamer Schwenk','Füße heben sich über Wurzeln, Schatten passen. Handy ganz sichtbar aus der Tasche','1, 4, 5, 12, 15','12, 35, 40, 52')
B('k','Lea in der Hocke','Lea presst sich mit dem Rücken an die Bretter und hält die Hand vor den Mund. Durch die Ritzen fällt Licht in Streifen auf ihr Gesicht.',
 [(E,'Sie haben meinen Leberfleck und meine Augen. Und sie wissen, was ich weiß.')],0,'Herzrasen (Handy) laut, Atem durch die Nase','Halbhoch von vorn, Wald hinter der Kante','Linke Hand liegt außen auf den Lippen, Daumen an der Wange, rechts das Handy. Hocke mit Gewicht auf den Fersen','4, 5, 12, 15','1, 15, 40, 69','Bei „Augen“ wandert ein Schatten von links nach rechts über die Lichtstreifen')
B('h','Lea mit Handylicht','Lea zählt mit den Lippen stumm die Schritte. Das Handy in ihrer Faust zeigt 0:48, der Bildschirm ist fast dunkel.',
 [(E,'Noch vier Minuten. Zur Straße komme ich nur an ihnen vorbei.')],0,'Laubschritte, einmal links, einmal rechts','Halbnah, Lichtstreifen aus den Ritzen auf ihrer Jacke','Handy in der Faust, Bildschirm zum Gesicht','4, 5, 12, 13','2, 14, 57, 74')
B('w','Waldrand','Zwischen den Stämmen, links, lacht jemand. Es ist Leas Lachen. Dann kommt dasselbe Lachen von rechts.',
 [],3.6,'Leas Lachen von links, 1 s nichts, dasselbe Lachen von rechts','Weit in den Wald, langsamer Schwenk von links nach rechts, nur Nebel und Stämme','Zweige wippen dort, wo gelacht wurde','1, 4, 5, 7, 9, 15','35, 42, 52')
B('n','Ritze','SCHRECK 5: Leas Kopf an der Bretterwand. In der Ritze direkt neben ihr geht ein grünes Auge auf.',
 [],2.2,'SCHRECK: Schreckschlag, verzerrter Schrei, Geigen reißen, Holz knarrt','Nah, Lea und die Ritze nebeneinander','Auge bleibt hinter dem Brett, blinzelt einmal','4, 5, 12','16, 41, 77')
B('k','Lea in der Hocke','Lea kippt rückwärts ins Laub und hält den Atem an. Das Auge geht wieder zu. Schritte entfernen sich. Sie schaltet am Handy das Licht ein.',
 [],4.4,'Laub, Schritte auf Kies werden leiser, Herzrasen (Handy) wird langsamer','Halbhoch, folgt ihr nach unten','Linke Hand fängt den Sturz flach ab. Handy bleibt in der rechten Faust, Daumen schaltet das Licht ein','1, 4, 5, 12','2, 15, 18, 74')
B('w','Rückseite der Wand','Das Handylicht wandert über die Rückseite. Auch hier Plakate, alt und ausgeblichen, von unten bis unters Dach. Dazwischen ein alter Konzertzettel mit dem Wasserzeichen. Auf allen Plakaten steht oben dasselbe Wort.',
 [],3.2,'Papier raschelt leise','Weit, das Licht läuft von links nach rechts über die Reihe','Handy aufrecht, Licht nach vorn','4, 5, 7, 13, 15','35, 57, 109')
B('n','Gesucht groß','Ein altes Plakat füllt das Bild. Das Licht bleibt auf einem einzigen Wort stehen: „GESUCHT“.',
 [(E,'Da steht nirgends vermisst.')],1.8,'Alles still','Ruhige Fahrt auf das Wort, Untertitel darunter','Keine Hand im Bild','4, 5, 13','38, 57, 83')
B('h','Lea mit Handylicht','Lea lässt das Handy sinken. Jetzt versteht sie es.',
 [(L,'[whispers] Sie hat kein Kind verloren. Sie sucht sich eins aus.')],1.6,'Tiefer Schlag nach dem Satz','Halbnah, kaltes Licht von unten, Wald dunkel dahinter','Handy sinkt aus dem Ellbogen, bleibt umschlossen','4, 5, 12','2, 45, 83, 85','Zwischen den Sätzen dreht sie den Kopf vom Plakat zum Licht der Straße')
B('k','Lea in der Hocke','Lea schaut durch die Ritze. Die beiden stehen wieder zusammen am Auto und beraten sich leise. Ihr Gesicht wird ruhig. Sie wischt sich den Mund ab und steht auf.',
 [(E,'Ein einziges Mal Mama, und beide haben alles vergessen. Das will ich noch mal sehen.')],0,'Atem wird ruhig','Fährt mit ihr nach oben','Hand an der Kante, Gewicht über die Füße, aufrichten','4, 5, 12','18, 74, 111',
 'Nach „vergessen“ steht sie ganz und steckt das Handy ein')
B('w','Säule','Lea tritt mitten in den Lichtkegel. Die beiden stehen zehn Meter weiter mit dem Rücken zu ihr. Anzeige: 3 MIN.',
 [(L,'[calling, clear] Mama? Papa? Ich bin hier.')],2.6,'Hall, dann hört der Wind auf','Weit von der Säule aus, Lea vorn, die zwei hinten','Schritte mit Gewicht, dann steht sie fest','4, 5, 7, 12, 13, 15','35, 57, 85, 91')

T(3)
Z('7. Wem sehe ich ähnlich?')
B('k','Zwei Rücken','SCHRECK 6: Zwei Köpfe reißen herum. Nur die Köpfe. Die Rücken bleiben stehen. Beide lächeln mit Leas Zahnlücke.',
 [],2.4,'SCHRECK: Halsknochen krachen zweimal, Schreckschlag, verzerrter Schrei, Geigen reißen','Beide Rücken ab Knie, ruckt heran, ganze Körper bleiben im Bild','Kopf dreht genau auf dem Knacken, Kragen dreht nicht mit','4, 5, 12','41, 76, 91')
B('w','Straße','Die Körper drehen sich hinterher, Fuß für Fuß. Dann kommen sie auf Lea zu, bis an den Rand des Lichts.',
 [(E,'Diese zwei haben mich als Tochter ausgesucht. In drei Minuten kommt mein Bus.')],0,'Knacken bei jedem Schritt, Kies, Herzschlag (Handy)','Weit wie am Anfang, Lea in der Mitte, das Auto steht offen','Füße drehen sich zuerst, dann Knie, Hüfte. Zügig, kein Rutschen','4, 5, 7, 12, 13, 15','12, 35, 90, 102','Nach 3 s sitzen die Körper wieder richtig unter den Köpfen, beide gehen im selben Schritt los')
B('k','Zwei gegen eine','Lea weicht nicht zurück. Sie verschränkt die Arme, wie eine Tochter, die etwas will.',
 [(W,'[tenderly] Kommst du jetzt nach Hause?'),(L,'[steady] Erst will ich was wissen. Wem sehe ich ähnlicher?')],0,'Wind setzt aus','Seitlich, zwei gegen eine','Unterarme liegen aufeinander, beide Hände zu sehen','4, 5, 12','7, 74, 89','Vor Leas Antwort streckt die Frau die Hand aus, Lea schaut nur darauf')
B('h','Beide von vorn','Beide antworten zugleich. Dann sehen sie sich an. Zum ersten Mal ohne Lächeln.',
 [(W,'[instantly] Mir.'),(M,'[instantly] Mir.')],1.4,'Beide Stimmen fast zugleich, danach Stille','Halbnah, beide nebeneinander','Köpfe drehen langsam zueinander','4, 12','19, 21, 85')
B('k','Über die Zwei','Lea legt den Kopf schief und betrachtet beide, als wäre es ein Spiel.',
 [(L,'[thoughtful] Mama hat meine Augen. Aber Papa hat mein Kinn.')],0,'Tiefer Ton beginnt','Zwischen den beiden hindurch auf Lea','Zeigefinger erst auf sie, dann auf ihn, Ellbogen gebeugt','4, 5, 12','4, 74, 111')
B('h','Fahrer Gesicht','Er fasst sich ans Kinn. Unter seinen Fingern wird es schmal und spitz. Leas Kinn.',
 [(M,'[proud] Siehst du?')],1.4,'Knochen knacken, Haut spannt sich nass','Halbnah, ohne Schnitt','Finger liegen außen am Kiefer, geben mit der Bewegung nach','4, 5, 12','1, 76, 96')
B('h','Frau Gesicht','Die Frau reißt sich den Kragen auf. Ihr glattes dunkles Haar wird von der Wurzel her hellblond und kringelt sich.',
 [(W,'[sharp] Ein Kinn? Sie hat meine Haare!')],1.6,'Haare knistern, Kleister schmatzt','Halbnah, ohne Schnitt','Haar bleibt an der Kopfhaut fest und liegt auf dem Kragen','4, 5, 6, 12','76, 87, 96')
B('h','Beide von vorn','Beide lachen Leas Lachen. Jeder ein bisschen lauter als der andere. Keiner hört auf. Lea lacht nicht mit.',
 [(M,'[laughing] So lacht sie! Wie ich!'),(W,'[laughing louder] Wie ich!')],2.0,'Leas Lachen doppelt, immer schneller, bricht genau zugleich ab','Halbnah, weicht langsam zurück, Lea kommt vorn angeschnitten ins Bild','Schultern und Bauch lachen mit, Zähne fest am Schädel','4, 5, 12','21, 22, 102')
B('w','Drei im Licht','Von schräg oben: drei Menschen im Lichtkreis. Die Schatten der beiden werden schmaler. Anzeige: 2 MIN.',
 [(L,'[calm] Stimmt. Papa? Mehr hast du nicht von mir?')],0,'Anzeige klickt, Geigen steigen','Schräg von oben, dreht sich langsam um die drei','Schatten genau in der Form der Figuren','4, 5, 7, 13, 15','35, 37, 57')
B('h','Fahrer Gesicht','Auch bei ihm schießen Locken aus der Kopfhaut. Die Nase schiebt sich zurecht. Mitten im Satz kippt seine Stimme in Leas Stimme.',
 [(M,'[strained] Die Nase! Die Locken!'),(D,'[strained] Und die Stimme!')],1.0,'Knochen knacken, Haut spannt sich, Stimme bricht zwischen den Sätzen','Wie zuvor, langsam näher','Hände greifen in die eigenen Haare, Finger bleiben sichtbar','4, 5, 6, 12','43, 76, 87, 96')
B('n','Frau verwandelt sich','Die Falten der Frau gleiten nach hinten, als würde jemand die Haut am Hinterkopf festziehen. Ein Auge rutscht erst zu tief, dann an seinen Platz.',
 [],3.0,'Haut spannt sich nass, Kiefer kracht, verzerrtes Einatmen','Nah, Licht von der Seite','Kein Blut, keine Wunde. Zähne fest am Schädel','4, 5, 12','24, 76, 77, 93')
B('k','Beide von der Seite','Zwei junge Gesichter schreien sich an. Mantel und Jacke hängen viel zu groß an ihnen.',
 [(D,'[hissing] Ich habe sie zuerst ausgesucht!')],.8,'Leas Stimme, doppelt und verzerrt','Seitlich, Lea unscharf dazwischen','Ärmel hängen über die Hände, Abstand bleibt 30 cm','4, 5, 6, 12','15, 22, 113')
B('w','Straße lang','Weit hinten auf der Straße gehen zwei Lichter an. Der Bus. Anzeige vorn: 1 MIN. Im Lichtkegel stehen drei Leas.',
 [(E,'Jeder will mir ähnlicher sein. So sehr, dass sie jetzt selbst neunzehn sind.')],0,'Bus fern, Herzschlag (Handy)','Weit die Straße entlang, drei gleiche Umrisse, zwei davon in zu großer Kleidung','Alle drei gleich groß, Füße auf dem Boden','4, 5, 7, 13, 15','20, 35, 45, 57','Nach 3 s hört das Streiten auf, die Lichter des Busses streifen alle drei Gesichter')
B('k','Zwei gegen eine','Lea geht rückwärts aus dem Licht. Einen Schritt. Noch einen. Jetzt stehen nur noch die zwei vor dem Plakat.',
 [(L,'[quietly] Fertig. Und jetzt guckt euch mal an.')],1.0,'Zwei Schritte auf Kies, sonst nichts','Seitlich, Lea verlässt das Bild nach rechts','Ballen, dann Ferse','4, 5, 12','12, 74, 85')
B('k','Zwei vor dem Plakat','Zwei Leas sehen sich an. Zwischen ihnen hängt das Plakat: dasselbe Gesicht, dreimal nebeneinander. Darunter „TOCHTER, 19“.',
 [],3.6,'Alles still, nur Trafo','Gerade von vorn, beide ab Knie, unverdeckt, sehr langsame Fahrt','Abstand 50 cm, Hände hängen in den Ärmeln','4, 5, 12','25, 38, 45, 57')
B('h','Zwei vor dem Plakat','Beide Gesichter werden weich. Jede hat gefunden, was sie gesucht hat.',
 [(D,'[moved] Da bist du ja, mein Kind.'),(D,'[whispers] Ich lasse dich nie wieder los.')],.8,'Zweimal Leas Stimme, erst links, dann rechts','Wie zuvor, noch näher','Arme heben sich gleichzeitig aus der Schulter','4, 5, 12','22, 44, 83','Beim zweiten Satz streicht jede der anderen eine Locke hinters Ohr')
B('w','Drei im Licht','Sie fallen sich in die Arme. Fest. Noch fester. Etwas knackt.',
 [(E,'Jetzt haben beide eine Tochter. Nur bin es nicht ich.')],1.0,'Stoff, dumpfes Knacken wie nasses Holz, Kleister zieht sich','Schräg von oben wie zuvor','Arme um Rücken und Schultern, alle vier Hände liegen auf, voll bekleidet','4, 5, 6, 12, 15','1, 35, 83, 85')

Z('8. Der letzte Bus')
B('k','Hinter der Bank','Leas Beutel steht noch auf der Bank, gleich neben den beiden. Lea schleicht hin, Schritt für Schritt, und streckt die Hand nach dem Henkel aus.',
 [],4.2,'Schritt, Pause, Schritt, Bus kommt näher, sonst fast still','Tief hinter der Bank, Beutel vorn, die Umarmung dahinter','Finger schließen sich um den Henkel, Beutel hebt sich erst danach','4, 5, 12','11, 12, 41, 109','Nach 2 s hört das Knacken hinter ihr auf')
B('h','Ärmel','SCHRECK 7: Aus der Umarmung schießt eine Hand und packt Leas Ärmel. Die beiden Köpfe bewegen sich nicht.',
 [],2.2,'SCHRECK: Stoff reißt straff, Schreckschlag, Geigen reißen, Einatmen Frau','Halbnah, Kamera wird mitgerissen','Vier Finger und Daumen um den Ärmel, Stoff wirft Falten, Lea stemmt sich dagegen','4, 5, 6, 12','8, 16, 41, 99')
B('h','Ärmel','Lea reißt nicht. Sie beugt sich vor und spricht ganz ruhig, wie mit einem Kind.',
 [(L,'[softly] Ihr habt sie doch gefunden.')],2.0,'Herzrasen (Handy), dann geht ein Finger nach dem anderen auf, Kleister zieht sich','Wie zuvor, still','Finger lösen sich einzeln, die Hand gleitet zurück auf den hellen Mantel','4, 5, 6, 12','40, 74, 85')
B('w','Säule','Der Bus hält mit einem Zischen. Lea rennt mit dem Beutel los und springt hinein. Die Türen schließen sich. Anzeige: „JETZT“.',
 [],4.6,'Bremse, Druckluft, Bustür, Schritte, Bustür, Anfahren','Weit von der Säule aus, ohne Schnitt','Henkel in der Faust, Beutel schwingt nach, Fuß auf die Stufe, Hand an die Stange','2, 4, 5, 8, 12, 13','11, 13, 30, 86, 109')
B('w','Rückblick zur Haltestelle','Der Bus fährt weg. Im Lichtkegel bleibt die Umarmung zurück. Auf der Straße liegt nur ein einziger Schatten. Er hat vier Arme und zwei Köpfe.',
 [],2.9,'Bus wird leiser, dann ganz fern ein gemeinsames Einatmen','Von hinten am Bus, der Lichtkegel wird kleiner (Weltbild)','Schatten genau aus der Figur gerechnet','4, 5, 7, 13, 15','35, 37, 110')
B('h','Busfenster','Lea am Fenster, von außen. Sie atmet auf, zum ersten Mal seit dem Anfang. Das Handy zeigt wieder Balken. Draußen überholt ein dunkles Auto ohne Licht den Bus. Sie sieht es nicht.',
 [(E,'Im Bus habe ich wieder Netz. Die Polizei fährt zur Haltestelle.')],.6,'Bus innen gedämpft, Aufatmen','Neben dem Bus her, Lichter ziehen über die Scheibe','Handy rechts, Bildschirm zum Gesicht','4, 5, 8, 12','2, 29, 71, 114')

Z('9. Gefunden')
B('w','Treppenhaus','Altes Mietshaus, Steintreppe, Holzgeländer, kaltes Licht mit Zeitschalter. Lea kommt herauf. Unten am Brett hängt ein Zettel mit dem Wasserzeichen.',
 [(E,'Kurz nach halb zwei bin ich zu Hause.')],1.2,'Schritte auf Stein, Zeitschalter tickt','Weit von oben in das Treppenauge','Hand gleitet am Geländer, jeder Fuß ganz auf der Stufe','4, 5, 12, 13','35, 57, 90, 109')
B('h','Letzte Stufe','Lea bleibt auf der letzten Stufe stehen. Sie riecht etwas.',
 [(L,'[whispers] Kleister.')],1.6,'Schnuppern, Zeitschalter tickt lauter','Von vorn, die Tür noch nicht im Bild','Hand schließt sich um das Geländer','4, 5, 12','74, 85, 101')
B('k','Wohnungstür','Lea vor ihrer Wohnungstür. Daran klebt ein Plakat, ganz frisch. Kleister läuft über das Holz bis auf die Matte.',
 [],2.6,'Tropfen auf Stein, langsam','Über Leas Schulter, der Flur links und rechts leer','Abstand 1,5 m, Arme hängen','4, 5, 12','35, 57')
B('n','Türplakat oben','Ihr Gesicht. Darüber steht diesmal nicht „GESUCHT“. Darüber steht „GEFUNDEN“. Das Untere liegt im Schatten.',
 [],3.2,'Herzschlag (Handy), langsam','Gerade von vorn, ruhig','Keine Hand, kein Untertitel','4, 5','25, 38, 57')
B('h','Vor der Tür','Lea sieht nach unten. Die Fußmatte ist zur Seite geschoben. Im Staub ist noch der Umriss eines Schlüssels.',
 [(E,'Sie wissen, was ich weiß. Auch, wo mein Schlüssel liegt.')],1.0,'Herzrasen (Handy) beginnt','Von schräg oben, Lea und die Matte zusammen','Füße bleiben neben der Matte','4, 5, 12','32, 45, 83')
B('w','Flur gesamt','Klick. Das Treppenlicht geht aus. Nur Leas Handy leuchtet.',
 [],1.8,'Zeitschalter springt, danach fast still','Weit vom Treppenabsatz, Lea klein vor der Tür','Handy schon in der Hand, Licht nach vorn','4, 13, 15','39, 53, 68')
B('n','Türplakat unten','Der Lichtkreis wandert am Plakat nach unten. Unter ihrem Gesicht steht nicht „TOCHTER“. Da steht: „MUTTER, 19“.',
 [],3.8,'Nur Atem, Herzrasen (Handy) reißt ab','Folgt dem Licht vom Gesicht nach unten, bleibt 2,5 s auf der Schrift stehen','Licht ruhig, Schrift groß, kein Untertitel','4, 5, 13','38, 45, 57, 83')
B('h','Vor der Tür','Leas Gesicht im Widerschein. Sie begreift, was sie getan hat. Hinter ihr geht leise die Wohnungstür auf, zwei Hände liegen übereinander an der Klinke.',
 [(E,'Ich habe aus ihnen Töchter gemacht. Und Töchter brauchen eine Mutter.'),(D,'[softly, childlike] Mama?')],1.6,'Klinke, Tür knarrt, die Stimme ganz nah, dann Stille','Lea von vorn, die Tür dunkel hinter ihr','Lea hat sich zur Treppe gedreht, darum liegt die Tür in ihrem Rücken. Hände bleiben an der Klinke, solange sich die Tür bewegt','4, 5, 12, 13','14, 41, 83, 85',
 'Bei „Mutter“ öffnet sich hinter ihr der dunkle Spalt')
B('n','Letztes Bild','SCHRECK 8, der stärkste: Das Licht springt an. In der Tür steht die Umarmung, zusammengewachsen. Zwei Köpfe mit Leas Gesicht teilen sich eine Wange, vier Arme, eine Hand liegt noch am Lichtschalter, eine hält die Bürste. Beide Münder schreien dasselbe Wort. Der Film endet, während sie auf uns zukommen.',
 [(D,'[screaming] Mama!')],3.0,'SCHRECK: Leas Schrei doppelt und verzerrt, Geigen reißen, Kiefer kracht, Schreckschlag, nasse Schritte. Klingt voll aus','Nah, weicht zurück, sie kommen schneller. Bewegt sich bis zum letzten Bild','Haut geht weich ineinander über, kein Blut. Köpfe passen durch die Türöffnung. Mantel links, Jacke rechts, zwei Hände greifen nach vorn','4, 5, 6, 12','24, 39, 41, 46, 56, 77, 86, 100')
