"""Plan zu "Die Souffleuse" (Horror Stories, langer Film quer). Zählt Zeichen und Zeiten, schreibt die Tabellen in k1-souffleuse.md, k1-souffleuse-sprecher.md und die Zeiten in k1-souffleuse-ton.md neu.
Aufruf: python3 horror-figuren/buecher/k1_souffleuse_plan.py            (Tabellen neu)
        python3 horror-figuren/buecher/k1_souffleuse_plan.py --json <build>/plan.json   (Zeitplan für den Film)
Liegt k1-souffleuse-zeiten.json daneben (echte Wortzeiten, Aufbau: {"mara0":{"dauer":2.1,"w":[["Und",0.05,0.2],...]},...}), rechnet der Film damit. Sonst sind die Satzlängen GESCHÄTZT (Zeichen je Sekunde je Rolle).
Anderer Ort für die Zeiten: --zeiten <datei>"""
import json, os, re, sys
TEMPO, LUFT = dict(mara=12.8, bruno=12.5, falsch=12, lenz=9.5), .35   # ruhig und mit Pausen gesprochen, geflüstert ist langsamer
ZEITEN = {}
HIER = os.path.dirname(os.path.abspath(__file__))
# (Vorlauf, Nachlauf, Größe, [(wer, Text, Regie, Überlappung; negativ = Pause davor)], Ort, Bild, Hände und Körper, Gefühl, Geräusch)
E = [
 (.1,.35,'nah',[('mara','Und wenn der Vorhang fällt, dann …','spielt groß, dann weg',0),('lenz','… dann bleibt nur meine Stimme.','flüstert, alt, freundlich',-.7)],'Bühne','Mara im Scheinwerfer, rotes Kleid, spielt ihre Rolle. Mitten im Satz ist der Text weg. Jemand flüstert ihn ihr zu.','Linke Hand hält das Textbuch an der Brust, die rechte spielt mit und bleibt in der Luft stehen','sicher, dann Lücke, Augen suchen','Scheinwerfer summt, ihr Atem, das Flüstern ganz nah'),
 (.15,.3,'halb',[('mara','Danke.','nebenbei',0),('mara','Moment. Wer war das?','stutzt, leiser',-.8)],'Bühne','Tief hinter dem Souffleurkasten: vorn die Haube, dahinter Mara. Sie nickt dankbar, dann friert sie ein und sieht herunter.','Die rechte Hand sinkt','dankbar, dann Verwunderung','Stoff raschelt, Dielen knarren'),
 (.7,.5,'nah',[('mara','Bruno? Sitzt da jemand im Kasten?','ruft nach hinten, unsicher',0)],'Bühne','Langsam auf den Kasten: drei dicke Bretter quer über der Öffnung, rostige Nägel, **an einem Nagel ein roter Faden (G1)**. Dahinter nur Schwarz.','–','–','Holz knackt, leiser Luftzug aus dem Spalt'),
 (.35,.3,'nah',[('bruno','Im Souffleurkasten? Da hat früher eine gesessen und den Text vorgesagt.','gemütlich, über Lautsprecher',0),('bruno','Aber der ist seit dreißig Jahren zugenagelt.','trocken',-.25)],'Technik','Bruno zum ersten Mal: hinter der Scheibe der Technik, über das Mikrofon gebeugt, Gesicht warm von der Pultlampe.','Rechte Hand am Mikrofonfuß, linke auf den Reglern','gutmütig, müde','Mikrofon knackt, Stimme hallt im Saal'),
 (1.1,.35,'nah',[('lenz','Bruno, mach das Licht nicht aus.','flüstert, sachlich',0),('mara','Das steht gar nicht im Stück. Und morgen ist Premiere.','verwirrt, leise',-.5)],'Bühne','Maras Gesicht groß. Hinter ihr das gemalte Zimmer der Kulisse. Das Flüstern kommt von unten, sie blättert im Kopf.','Buch an der Brust, Finger greifen fester','Stirn zieht sich zusammen','Flüstern von unten, Papier'),
 (.3,.5,'weit',[('bruno','So, Feierabend. Ich mach dir das Licht aus.','gähnt fast',0),('mara','Bruno, mach das Licht nicht aus!','ruft erschrocken',-.95)],'Bühne','Der ganze Saal von der Seite: Mara klein auf der Bühne. Ein Licht nach dem anderen geht aus, zuletzt steht sie allein im Kegel.','Sie streckt den Arm hoch zur Technik','Schreck','Schalter: klack, klack, klack, jedes mit Hall'),
 (.5,.3,'nah',[('mara','Genau das hat sie eben geflüstert.','tonlos',0),('bruno','Was? Wer denn?','über Lautsprecher, arglos',-.2)],'Bühne','Sie begreift, was sie gerade gerufen hat. Die Hand geht langsam an den Mund.','Fingerspitzen vor den Lippen, Gesicht bleibt frei','Erkenntnis, Angst fängt an','Licht geht mit Klack wieder an'),
 (1.1,.5,'nah',[('mara','Das steht hier drin. Wort für Wort.','liest, flüstert',0)],'Textbuch','Das Textbuch, groß und lesbar. Unter dem gedruckten Stück steht von Hand: „BRUNO: So, Feierabend. MARA: Bruno, mach das Licht nicht aus! Mara schlägt das Buch auf.“','Beide Daumen halten die Seiten auf','–','Papier, tiefer Ton beginnt'),
 (.3,1.0,'nah',[('mara','Und die Tinte ist noch nass.','schluckt',0)],'Textbuch','Ihr Zeigefinger wischt über das letzte Wort. Die Schrift zieht einen dunkelroten Strich.','Zeigefinger flach auf dem Papier, zieht 4 cm, hebt ab, Kuppe ist rot','Ekel und Angst','Finger schmiert nass über Papier'),
 (1.3,.9,'nah',[('mara','Und der letzte Akt … ist leer.','ungläubig',0)],'Textbuch','Sie blättert weiter nach hinten. „LETZTER AKT“ steht oben auf der Seite, darunter nichts. Nur weißes Papier.','Rechter Daumen schiebt die Seite um, beide Daumen halten sie auf','–','Seiten blättern schnell, dann Stille'),
 (.3,.2,'halb',[('mara','Bruno, hast du in mein Textbuch geschrieben?','will, dass es ein Scherz ist',0),('bruno','Nein. Ich hab heute nur dein Plakat aufgehängt.','über Lautsprecher',-.3)],'Bühne','Mara von der Seite, im Hintergrund leuchtet klein das Fenster der Technik.','Hält das Buch hoch','hofft auf einen Scherz','Lautsprecher knackt'),
 (.5,1.2,'halb',[('bruno','Da fehlt bloß noch dein Gesicht.','über Lautsprecher, hallt nach',0)],'Foyer','Das Foyer, rot und leer. Im Glaskasten **das Plakat: „DIE LETZTE ZEILE“, eine Frau im roten Kleid, wo das Gesicht sein müsste, ist nur Papier (G2)**.','–','–','leerer Raum, Lampe surrt'),
 (.6,1.5,'halb',[('lenz','Die Lampe geht an.','flüstert',0),('mara','Die Lampe geht an?','spricht es aus Gewohnheit nach',-.6)],'Bühne','Mara dreht sich zur Tischlampe der Kulisse. Kaum hat sie den Satz gesagt, springt die Lampe an.','Zuckt mit den Schultern zurück, Buch vor die Brust','fragend, dann erschrocken','Lampe: klick, Glühfaden singt'),
 (.3,.7,'nah',[('mara','Der Stecker liegt auf dem Boden.','langsam',0)],'Bühne','Vom leuchtenden Schirm am Kabel hinunter: Der Stecker liegt frei auf den Dielen.','–','–','Glühfaden singt lauter'),
 (.3,.4,'nah',[('mara','Sie sagt es vor, ich sprech es nach, und dann passiert es.','begreift die Regel',0)],'Bühne','Mara, warm von der Lampe beleuchtet, sieht zwischen Lampe und Kasten hin und her.','Zeigefinger zählt mit','denkt nach, fast begeistert','leiser Puls'),
 (.5,1.9,'weit',[('lenz','Der Stuhl kommt zu dir.','flüstert, lockend',0),('mara','Der Stuhl … kommt zu mir.','probiert es aus',-.6)],'Bühne','Am Rand der Kulisse steht ein Stuhl. Nach ihrem Satz rutscht er quer über die Bühne und hält eine Handbreit vor ihr.','Sie weicht einen Schritt zurück','Neugier, dann Gänsehaut','Stuhlbeine kreischen über Holz, abruptes Ende'),
 (.5,2.0,'halb',[('mara','Es regnet Geld.','frech, zur Decke',0),('mara','Schade.','trocken',-1.3)],'Bühne','Sie setzt sich halb auf die Lehne, sieht nach oben und wartet. Nichts. Nur was vorgesagt wird, zählt.','Offene Hand nach oben','kurz fast lustig','ein Tropfen Stille, ihr kleiner Lacher'),
 (.5,.3,'nah',[('mara','Und wenn ich es nicht nachspreche?','herausfordernd',0)],'Bühne','Sie beugt sich zum Kasten hinunter.','Hand auf der Stuhllehne','trotzig','Herz langsam'),
 (.6,.4,'nah',[('lenz','Mara lässt das Buch fallen.','flüstert, geduldig',0)],'Bühne','Der Kasten ganz nah. Der rote Faden bewegt sich im Atem von innen.','–','–','Atem hinter Holz'),
 (1.9,.5,'nah',[('mara','Nichts. Ich darf es nur nicht sagen.','erleichtert',0)],'Bühne','Sie presst die Lippen zusammen und hält das Buch fest. Es bleibt still. Sie atmet aus.','Beide Hände um das Buch','angespannt, dann erleichtert','Stille, dann ihr Ausatmen'),
 (.6,1.2,'halb',[('lenz','Der Sandsack fällt.','flüstert',0)],'Bühne','Mara sieht langsam nach oben. Über dem Stuhl hängt ein Sandsack an einem alten Seil und dreht sich.','Hand am Mund, damit nichts herausrutscht','weiß genau, was das heißt','Seil ächzt hoch oben'),
 (.4,.15,'nah',[('bruno','Mara? Was hat sie gesagt?','über Lautsprecher, neugierig',0),('mara','Sie sagt, der Sandsack fällt …','antwortet, ohne nachzudenken',-.25)],'Bühne','Mara dreht sich zum Lautsprecher und antwortet ihm einfach. Erst beim letzten Wort hört sie sich selbst.','Hand geht vom Mund weg, zeigt nach oben','Gewohnheit, dann Entsetzen','Lautsprecher, letztes Wort hallt'),
 (2.6,0,'weit',[],'Bühne','Der Sandsack rast herunter und zerschlägt den Stuhl, eine Armlänge neben ihr. Staub.','Reißt die Arme hoch, weicht zurück','Todesangst','**Stille, 1. Schreck:** Seil reißt, Pfeifen, Holz splittert, Nachhall'),
 (.6,.5,'nah',[('mara','Ich darf nicht mal erzählen, was sie sagt.','zittert, flüstert',0)],'Bühne','Staub rieselt durchs Licht. Mara sieht auf die Trümmer.','Buch wie ein Schild vor der Brust','begreift, wie gefährlich es ist','Sand rieselt aus dem Sack'),
 (.8,.9,'nah',[('mara','Mara geht ab … nach unten.','liest, erschrickt über sich selbst',0)],'Textbuch','Sie blättert um. Auf der nächsten Seite steht nur eine Zeile, frisch und glänzend: „Mara geht ab nach unten.“ Sie hat sie laut gelesen.','Rechter Daumen schiebt die Seite um','–','Seite blättert, Tinte tropft'),
 (1.5,.5,'weit',[('mara','Bruno! Was ist unter der Bühne?','erschrocken',0)],'Bühne','Vor ihren Füßen schlägt die Versenkung auf, ein schwarzes Loch mit blauem Licht.','Springt zurück, rudert mit dem Arm','Schreck','**2. Schreck:** Falltür kracht, Kette rasselt'),
 (.3,.3,'nah',[('bruno','Da saß Frau Lenz. Eines Abends kam kein Satz mehr aus dem Kasten.','ernst',0),('bruno','Sie war tot. Mitten im letzten Akt.','leise',-.35)],'Technik','Bruno im Fenster, zweites Mal nah, das Pultlicht von unten.','Nimmt die Hand vom Regler','betroffen','Band rauscht'),
 (2.5,.7,'nah',[('bruno','Seitdem ist da zu.','über Lautsprecher',0)],'Bühne','Vorn der Kasten, hinten unscharf Mara mit dem Rücken zu uns. **Zwischen den Brettern schieben sich lange graue Finger heraus und streichen über den roten Faden.** Sie merkt es nicht.','Vier Finger legen sich um die Brettkante','–','Haut auf trockenem Holz, Nagel kratzt'),
 (.5,.9,'halb',[('lenz','Mara verbeugt sich.','flüstert',0),('mara','Mara verbeugt sich? Nein, ich …','spricht zu schnell, will es zurückholen',-.25)],'Bühne','Sie fährt herum, da ist es schon gesagt. Ihr Oberkörper klappt nach vorn, als zöge jemand an ihr.','Arme fallen nach vorn, Buch bleibt in der linken Hand','Entsetzen über den eigenen Körper','Stoff, Atem wird abgeschnitten'),
 (4.0,0,'nah',[],'Bühne','Von unten in ihr Gesicht, sie kommt nicht hoch. Hinter ihr wird es hell. Ein einzelnes Klatschen. Noch eins.','Haare hängen, Arme hängen','Augen weit','**Stille**, dann Schalter klacken, dann ein Klatschen'),
 (5.2,0,'weit',[],'Saal','**Überraschung Minute 3.** Über ihren Rücken in den Saal: Das Licht ist an. Die ganze erste Reihe ist besetzt. Alle unter weißen Tüchern. Sie applaudieren.','Sie richtet sich langsam auf','erstarrt','**3. Schreck:** Orchesterschlag, Applaus aus allen Ecken'),
 (3.4,0,'nah',[],'Saal','An der Reihe entlang: Tücher mit Schultern und Knien, darunter klatschen Hände. Auf einmal hören alle gleichzeitig auf.','Hände beulen den Stoff','–','Applaus dumpf unter Stoff, reißt ab'),
 (.7,.4,'nah',[('mara','Bruno. Wer sitzt da in der ersten Reihe?','kaum Stimme',0)],'Bühne','Mara von vorn, kaltes Saallicht im Gesicht.','Buch mit beiden Armen umklammert','starr vor Angst','absolute Stille, ihr Atem'),
 (.6,1.3,'weit',[('bruno','Da sitzt keiner. Mara, der Saal ist leer.','besorgt',0)],'Technik','Über Brunos Schulter durch die Scheibe: unten die Bühne mit Mara, davor leere rote Sitze. Kein einziges Tuch.','Hand am Mikrofon','–','dumpf hinter Glas'),
 (.9,1.6,'nah',[('mara','Ein Platz ist noch frei.','tonlos',0)],'Saal','Zwischen zwei Gestalten ein leerer Sitz. Darauf liegt ein Tuch, ordentlich gefaltet, mit einem Zettel: „MARA“.','–','–','Sitz knarrt, tiefer Ton'),
 (1.0,2.6,'weit',[('mara','Ich geh jetzt.','entschlossen',0)],'Bühne','Sie läuft zur linken Tür am Bühnenrand, drückt die Klinke, reißt sie auf und geht hinaus.','Rechte Hand an der Klinke','Flucht','Schritte, Klinke, Tür'),
 (1.9,.4,'weit',[('mara','Nein. Da bin ich doch gerade raus!','außer Atem',0)],'Bühne','Gegenüber geht die rechte Tür auf, und Mara kommt herein. Auf dieselbe Bühne.','Hand noch an der Klinke','ungläubig','Tür fällt ins Schloss, Hall kippt'),
 (3.0,0,'halb',[],'Saal','Die Reihe unter den Tüchern dreht langsam und genau gleichzeitig die Köpfe zu ihr.','–','–','Stoff dreht sich, alle im selben Takt'),
 (.3,.3,'halb',[('bruno','Mara, bleib ruhig. Nimm die Tür hinter dem Vorhang.','über Lautsprecher, drängend',0)],'Bühne','Unter dem Lautsprecher schlägt Mara das Buch auf, schaut hinein, hört zu. Ihre Lippen gehen mit.','Buch offen in der Linken','Hoffnung, dann Grauen','Lautsprecher, Papier'),
 (.9,.3,'nah',[('mara','Das steht schon da. Alles, was du sagst.','Stimme kippt',0)],'Textbuch','Die Seite: „BRUNO: Mara, bleib ruhig. Nimm die Tür hinter dem Vorhang. MARA: Bruno, sag nichts mehr!“','Daumen zittern','–','Herz schneller'),
 (.2,.5,'nah',[('mara','Bruno, sag nichts mehr!','ruft, merkt es zu spät',0)],'Bühne','Sie schaut hoch und ruft. Dann schaut sie wieder ins Buch: Auch das stand da.','Hand schlägt vor den Mund','Falle','Echo ihrer Stimme'),
 (4.4,0,'halb',[],'Garderobe','Die Garderobe: Spiegel mit Glühbirnen, Kostüme an der Stange. Mara stürzt herein, drückt die Tür zu und dreht den Schlüssel um.','Linke Hand gegen das Türblatt, rechte dreht den Schlüssel','gehetzt','Tür knallt, Schlüssel knirscht'),
 (2.6,.7,'nah',[('mara','Da ist noch eine Tür.','Hoffnung, flüstert',0)],'Garderobe','Sie atmet vor dem Spiegel. Im Spiegel, zwischen den Kostümen hinter ihr, steht eine Gestalt unter einem weißen Tuch. Sie sieht nur die Tür daneben.','Hände auf dem Schminktisch','sammelt sich','Birnen summen, ein Kleiderbügel schwingt'),
 (.5,2.6,'nah',[('lenz','Mara dreht sich um.','flüstert, dicht am Ohr',0)],'Garderobe','Nur der Spiegel: Mara schüttelt stumm den Kopf und presst die Lippen zusammen. Die Gestalt unter dem Tuch steht jetzt direkt hinter ihr.','Hände krallen sich um die Tischkante','hält durch','Stille, Stoff atmet'),
 (3.6,.6,'halb',[('mara','Bitte, bitte.','flüstert',0)],'Garderobe','Sie schiebt die Kostüme weg, wo eben noch das Tuch war, ist nichts. Sie drückt die Klinke der zweiten Tür.','Schiebt mit dem Unterarm, greift die Klinke','fleht','Bügel kratzen auf der Stange, Klinke'),
 (1.7,.6,'weit',[('mara','Jede Tür führt auf die Bühne.','gebrochen',0)],'Bühne','Die Tür in der Kulisse geht auf, Mara steht wieder auf der Bühne. Die Tücher sitzen nicht mehr. Sie stehen in einer Reihe direkt vor der Rampe.','Hand rutscht von der Klinke','Verzweiflung','Tür, dann nichts'),
 (.5,.4,'nah',[('lenz','Mara geht ab nach unten.','flüstert, geduldig',0),('mara','Gut. Aber ich geh, weil ich es will.','wütend, leise',-.5)],'Bühne','Mara groß, hinter ihr unscharf die Tücher. Etwas in ihr kippt von Angst zu Wut.','Wischt sich mit dem Handrücken über die Wange','Angst wird Trotz','Herz wird ruhig und schwer'),
 (4.4,0,'weit',[],'Schnürboden','Von ganz oben aus dem Schnürboden, zwischen Seilen und Sandsäcken: klein unten Mara, sie geht zur offenen Versenkung und steigt hinein.','Hält sich am Rand fest','–','Seile ächzen, ihre Schritte weit weg'),
 (1.8,.3,'weit',[('mara','Das ist der Kasten. Von innen.','staunt, flüstert',0)],'Unterbühne','Unter der Bühne: Balken, altes Räderwerk, Staub. Blaue Lichtstreifen fallen durch die Bretter. Sie kommt von der Leiter.','Linke Hand an der Leiter, rechte hält das Handylicht','vorsichtig','Sprossen knarren, Staub rieselt'),
 (1.0,.9,'halb',[('mara','Und hier sitzt keiner.','fast enttäuscht',0)],'Unterbühne','Ein kleiner Stuhl mit Kissen, darüber ein graues Schultertuch, eine erloschene Lampe. Der Sitz ist leer, das Kissen noch eingedrückt.','Licht wandert über den Stuhl','stutzt','Kissen atmet auf'),
 (.6,.4,'nah',[('mara','Hedda Voss: Ich bleibe hier. Ruth Anders: Ich bleibe hier. Ilse Brandt: Ich bleibe hier.','liest, immer leiser',0)],'Unterbühne','Die Wand, von oben bis unten beschrieben. Namen und Jahreszahlen, hinter jedem derselbe Satz. Ihr Licht wandert von Zeile zu Zeile.','Zeigefinger fährt unter den Zeilen mit','–','Finger auf Holz, Flüstern schwillt an'),
 (.4,.3,'nah',[('mara','Alle Hauptdarstellerinnen. Und bei allen derselbe letzte Satz.','begreift',0)],'Unterbühne','Maras Gesicht, von unten vom Handylicht beleuchtet.','Hand sinkt von der Wand','Kälte','ihr Atem'),
 (.5,.6,'halb',[('bruno','Mara? Ich komm jetzt runter und hol dich.','dumpf von oben, über Lautsprecher',0),('mara','Ja. Bitte, beeil dich.','Hoffnung',-.2)],'Unterbühne','Sie sieht durch die Bretter nach oben, Lichtstreifen liegen auf ihrem Gesicht.','Hand am Balken über ihr','Hoffnung','Stimme dumpf durch Holz, Schritte weit oben'),
 (.5,.5,'nah',[('mara','Nur bei Frau Lenz nicht. Ich darf jetzt …','stoppt gerade noch',0),('mara','Ihren Satz hat ihr nie einer vorgesagt.','versteht, traurig',-.5)],'Unterbühne','Ganz unten, kleiner als die anderen: **„Frau Lenz: Ich darf jetzt gehen.“ (G3)**','Finger bleibt unter der Zeile stehen','–','ein einzelner hoher Ton'),
 (4.3,0,'nah',[],'Unterbühne','Darunter ist ein letztes freies Feld. Eine lange graue Hand mit einer Feder schreibt: „MARA: Ich blei…“','Feder zwischen Daumen und zwei Fingern, Spitze führt die Schrift','–','Feder kratzt langsam'),
 (2.9,0,'halb',[],'Unterbühne','Mara sieht die Hand direkt neben ihrem Gesicht, folgt ihr mit den Augen in die Dunkelheit. Dort geht ein altes Gesicht auf, der Mund öffnet sich viel zu weit.','Reißt den Arm hoch','Entsetzen','halbe Sekunde **Stille, 4. Schreck:** Schrei, Geigen'),
 (3.3,0,'nah',[],'Unterbühne','Die Leiter: Maras Schuhe steigen hastig hinauf. Eine graue Hand schließt sich um ihren Knöchel. Sie reißt sich los.','Graue Finger legen sich einzeln um den Knöchel','Panik','Sprossen, Hand klatscht auf Haut, sie keucht'),
 (1.2,1.3,'halb',[('lenz','Das ist mein Buch.','nicht mehr freundlich',0),('mara','Lass los!','presst es heraus',-.1)],'Bühne','Mara ist oben, auf den Knien. Aus der Versenkung greifen lange Finger nach dem Textbuch. Beide ziehen.','Zwei Hände am Buch, gegenüber zwei graue','kämpft','Finger auf Papier, Einband knackt'),
 (.6,.6,'weit',[('lenz','Ich bleibe hier. Ich bleibe hier. Ich bleibe hier.','vielstimmig, im Takt',0)],'Bühne','Sie hat das Buch und kriecht zurück. Alle Tücher beugen sich zur Bühne und sprechen mit, der Stoff saugt sich an den Mündern ein.','Hält sich die Ohren zu, Buch unter dem Arm','überwältigt','Chor von allen Seiten, wächst'),
 (1.2,1.5,'nah',[('mara','Ich … b…','gegen ihren Willen',0)],'Bühne','Ihre Lippen fangen an, sich mitzubewegen. Sie beißt sich in den Handrücken, um den Satz aufzuhalten.','Handrücken am Mund','kämpft gegen sich selbst','Chor, darunter ihr Herz'),
 (1.1,.3,'weit',[('falsch','Mara! Da bist du ja. Komm, ich bring dich raus.','außer Atem, warm',0)],'Bühne','Die Tür links fliegt auf, warmes Licht. Der Chor bricht ab. **Bruno steht auf der Bühne** und streckt die Hand aus.','Rechte Hand offen zu ihr','–','Tür kracht auf, Chor reißt ab'),
 (1.3,.4,'halb',[('mara','Bruno! Gott sei Dank.','weint fast',0)],'Bühne','Sie läuft zu ihm und nimmt seine Hand.','Ihre Hand legt sich in seine','Erleichterung, Tränen','Schritte, Schluchzen'),
 (.5,.5,'nah',[('falsch','Ganz ruhig. Ich hab dich.','warm, zu langsam',0)],'Bühne','Die beiden Hände groß. **Um seinen Zeigefinger ist ein roter Faden gewickelt.** Seine Finger schließen sich eine Spur zu fest.','Seine Finger legen sich nacheinander um ihre','–','Faden knarzt, Haut'),
 (1.4,.6,'nah',[('bruno','Mara? Mit wem redest du da?','über Lautsprecher, verwundert',0)],'Bühne','**Überraschung Minute 6.** Der Lautsprecher an der Wand. Es knackt. Brunos Stimme.','–','–','**erst Stille, dann 5. Schreck:** Lautsprecher knackt, tiefer Schlag'),
 (3.0,0,'nah',[],'Bühne','Mara. Das Lächeln bleibt noch einen Moment stehen, die Augen nicht mehr. Ganz langsam sieht sie zu dem Mann hoch, der ihre Hand hält.','Hand zieht ein Stück, kommt nicht los','Erleichterung stirbt','nur ihr Atem'),
 (.9,.4,'nah',[('lenz','Sprich mir einfach nach. Ich bleibe hier.','aus seinem Mund, freundlich',0)],'Bühne','Brunos Gesicht, Lächeln wie gemalt. Sein Mund bewegt sich, aber es ist ihre Stimme.','–','starr freundlich','Flüstern und Männeratem übereinander'),
 (.3,.5,'halb',[('bruno','Mara, ich bin noch hier oben! Wer ist das?','über Lautsprecher, laut, Angst',0)],'Bühne','Mara und der falsche Bruno im Kegel, die Hände verbunden. Hinten leuchtet das Fenster der Technik, darin winkt klein der echte Bruno.','Sie zieht mit dem ganzen Gewicht, er steht fest wie ein Pfosten','Panik','Lautsprecher übersteuert, Schläge gegen Glas'),
 (1.7,.2,'nah',[('mara','Ich …','zittert',0)],'Textbuch','Die letzte Seite. „MARA: Ich bleibe hier.“ Darunter: „VORHANG.“','Eine Hand am Buch, es zittert','–','Papier zittert, Vorhangseil knarrt'),
 (1.3,.9,'nah',[('mara','Ich … hab meinen Text vergessen.','ruhig, mit Absicht',0)],'Bühne','Ganz nah. Sie schließt kurz die Augen, öffnet sie und sagt absichtlich den falschen Satz.','–','Angst wird Klarheit','alles verstummt auf ihren Satz'),
 (.5,.9,'nah',[('lenz','Nein. Das steht da nicht!','zischt, verliert die Ruhe',0)],'Textbuch','Die Tinte auf der Seite verläuft. Zeile für Zeile rinnt dunkelrot nach unten.','Daumen halten die Seite','–','Tropfen, Papier weicht auf'),
 (.9,.5,'halb',[('mara','Frau Lenz. Jetzt sag ich Ihnen mal was vor.','sanft, fest',0),('mara','Ich darf jetzt gehen.','klar, langsam',-.5)],'Bühne','Mara kniet vor dem Kasten, auf Augenhöhe mit dem Spalt. Hinter ihr steht der falsche Bruno, mitten im Schritt erstarrt.','Hand flach auf dem obersten Brett','Mitleid','fast still'),
 (2.0,1.0,'nah',[('lenz','Ich … darf … jetzt … gehen.','alt, brüchig, echte Stimme',0)],'Bühne','Im Spalt zwischen den Brettern ein altes Gesicht, zum ersten Mal ruhig. Die Augen glänzen.','Zwei Finger liegen auf dem Brett und lassen los','Erlösung','**Stille**, dann nur diese Stimme'),
 (5.4,0,'weit',[],'Bühne','Der falsche Bruno sackt zusammen, übrig bleibt ein Tuch auf den Dielen. Dann fallen an der Rampe die Tücher, eins nach dem anderen, leer in sich zusammen.','Mara dreht sich auf den Knien um','sprachlos','Stoff fällt, weich, neunmal'),
 (1.6,.7,'nah',[('lenz','Danke. Der Platz ist jetzt frei.','weit weg, verklingt',0)],'Bühne','Der Nagel mit dem roten Faden löst sich aus dem Holz, fällt und rollt über die Dielen auf uns zu.','–','–','Nagel klimpert, rollt, bleibt liegen'),
 (.4,.5,'halb',[('bruno','Mara? Alles gut bei dir?','über Lautsprecher, warm',0),('mara','Ja. Ich geh jetzt nach Hause.','lacht müde',-.3)],'Bühne','Normales Arbeitslicht. Sie steht auf, die Tür am Bühnenrand steht offen, dahinter echtes Licht von draußen.','Klopft sich den Staub vom Kleid','erleichtert','Saal klingt wieder normal'),
 (3.9,0,'weit',[],'Straße','Die Straße vor dem Theater, nass und blau. Die Tür geht auf, Mara tritt heraus.','Schiebt die Tür mit der rechten Hand auf','frei','Regen ist vorbei, Tropfen, Stadt weit weg'),
 (2.4,0,'nah',[],'Straße','Sie schließt die Augen und atmet die Nachtluft ein. Dann fällt ihr rechts etwas Helles auf.','Schultern sinken','Ruhe, dann Stutzen','Atem, Leuchtröhre surrt'),
 (1.0,1.0,'halb',[('mara','Das bin ja …','verwundert',0)],'Straße','**Das Plakat (G2).** Jetzt hat es ein Gesicht: ihres. Quer darüber klebt ein Streifen: „LETZTE VORSTELLUNG“.','–','–','Leuchtröhre flackert'),
 (3.1,0,'nah',[],'Straße','Ihr Mund steht offen, aber es kommt kein Wort. Sie sucht. Genau wie im ersten Bild.','Rechte Hand bleibt in der Luft stehen, wie in Bild 1','leer, dann Panik','alles verstummt'),
 (1.0,.5,'nah',[('lenz','… ich.','flüstert, mit Maras eigener Stimme',0)],'Straße','Zu ihren Füßen ein Gully. Aus dem Schwarz darunter flüstert es ihr das fehlende Wort zu.','–','–','Tropfen im Schacht, Flüstern'),
 (2.0,0,'nah',[],'Straße','Halbe Sekunde nichts. Dann schlagen Finger durch das Gitter, und dahinter ist ein Gesicht. **Es ist Maras.**','Finger krallen sich um die Gitterstäbe','Panik','**0,6 s Stille, stärkster Schreck:** Gitter kracht, Schrei, Schnitt'),
]
NAMEN = dict(mara='MARA', bruno='BRUNO', falsch='FALSCHER BRUNO', lenz='FRAU LENZ')
STIMME = dict(mara='Frau, 31, warm, klar, Bühnenstimme, kann sehr leise werden', bruno='Mann, 58, tief, gemütlich, rau. Alles über Lautsprecher: schmaler Klang, Hall vom Saal', falsch='dieselbe Stimme wie BRUNO, aber ohne Lautsprecher, trocken und nah, etwas zu langsam', lenz='Frau, um 70, Flüstern, freundlich und genau wie eine Lehrerin; „Ich … darf … jetzt … gehen.“ mit echter brüchiger Stimme. Der letzte Satz „… ich.“ wird mit der Stimme von MARA geflüstert')
def laenge(w, i, t): return ZEITEN[f'{w}{i}']['dauer'] if f'{w}{i}' in ZEITEN else len(t)/TEMPO[w] + LUFT + .22*t.count('…')
nur = lambda x: re.sub(r'[^a-zäöüß0-9]', '', x.lower())
def lies_zeiten(pfad):   # prueft Wort fuer Wort gegen das Drehbuch. "…" allein ist kein Wort
    roh = json.load(open(pfad, encoding='utf8')); n = {}; soll = {}; F = []
    for e in E:
        for w, s, *_ in e[3]: i = n.get(w, 0); n[w] = i + 1; soll[f'{w}{i}'] = s
    for k in roh:
        if k not in soll: F.append(f'{k}: diesen Satz gibt es nicht'); continue
        L = [(str(a), float(b), float(c)) for a, b, c in roh[k]['w'] if nur(str(a))]; W = worte(soll[k]); d = float(roh[k]['dauer'])
        if [nur(x[0]) for x in L] != [nur(x) for x in W]: F.append(f"{k}: Wörter passen nicht. Buch: {' '.join(W)} | Datei: {' '.join(x[0] for x in L)}"); continue
        for (x, a, b), nach in zip(L, L[1:] + [None]):
            if not 0 <= a < b <= d + .02: F.append(f'{k}: „{x}“ hat falsche Zeiten {a} bis {b} (Datei {d} s)')
            if nach and nach[1] < b - .02: F.append(f'{k}: „{nach[0]}“ beginnt vor dem Ende von „{x}“')
        ZEITEN[k] = dict(dauer=d, w=[(y, a, b) for y, (_, a, b) in zip(W, L)])
    if F: sys.exit('FEHLER in ' + pfad + ':\n' + '\n'.join(F))
    return [k for k in soll if k not in ZEITEN]
def worte(s):   # "…" haengt am Wort davor, am Satzanfang am Wort danach
    o = []
    for x in s.split():
        if x == '…' and o: o[-1] += ' …'
        else: o.append(x)
    if o and o[0] == '…' and len(o) > 1: o[0:2] = ['… ' + o[1]]
    return o
def woerter(s, a, b):
    W = worte(s); p = [.45 if '…' in x[1:] else .28 if x[-1] in '.!?' else .10 if x[-1] in ',:' else 0 for x in W[:-1]] + [0]; g = [len(nur(x)) + 1.5 for x in W]; k = max(.4, (b - a - sum(p)))/sum(g); q = (b - a)/(k*sum(g) + sum(p)); o = []; t = a
    for x, y, z in zip(W, g, p): o.append(dict(t=x, a=round(t, 3), b=round(t + y*k*q, 3))); t += (y*k + z)*q
    return o
def zeit(s): s = round(s + 1e-6, 1); return f"{int(s//60)}:{s % 60:04.1f}".replace('.', ',')
def rechne():
    SZ = []; ZL = {}; t = 0; n = {}; T = []; D = []; gr = {}; voll = {}
    for k, (vor, nach, g, Z, ort, bild, hand, gef, ton) in enumerate(E, 1):
        a = t; t += vor; sp = []
        for w, s, regie, ueb in Z:
            i = n.get(w, 0); n[w] = i + 1; t -= ueb; b = t; t += laenge(w, i, s); key = f'{w}{i}'
            ZL[key] = dict(wer=w, text=s, sz=k, a=round(b, 3), b=round(t, 3), w=[dict(t=x, a=round(b + p, 3), b=round(b + q, 3)) for x, p, q in ZEITEN[key]['w']] if key in ZEITEN else woerter(s, b + .05, t - .12))
            sp.append(f"**{NAMEN[w]}:** {s}"); D.append((key, k, b, t - b, w, s, regie)); voll.setdefault(w, []).append(s)
        t += nach; SZ.append([k, round(a, 3), round(t, 3)]); gr[g] = gr.get(g, 0) + t - a
        T.append((k, a, t, g, ort, bild, hand, gef, ton, '<br>'.join(sp) or '–'))
    return SZ, ZL, t, T, D, gr, voll
def main():
    g = sys.argv; z = g[g.index('--zeiten') + 1] if '--zeiten' in g else os.path.join(HIER, 'k1-souffleuse-zeiten.json')
    if '--zeiten' in g or os.path.exists(z): offen = lies_zeiten(z); print(f'Echte Wortzeiten: {len(ZEITEN)} Sätze' + (f', noch geschätzt: {", ".join(offen)}' if offen else ', vollständig'), file=sys.stderr)
    SZ, ZL, t, T, D, gr, voll = rechne()
    if '--json' in g: p = dict(fps=30, dauer=round(t, 3), szenen=SZ, zeilen=ZL); [p.update(klein=float(g[g.index('--klein') + 1])) if '--klein' in g else 0]; json.dump(p, open(g[g.index('--json') + 1], 'w'), ensure_ascii=False); print(zeit(t)); return
    def setz(datei, **teile):
        p = os.path.join(HIER, datei)
        if not os.path.exists(p): return print('fehlt noch:', datei)
        m = open(p, encoding='utf8').read()
        for name, L in teile.items(): m = re.sub(rf'(<!--{name}-->).*?(<!--/{name}-->)', lambda x: x[1] + '\n' + '\n'.join(L) + '\n' + x[2], m, flags=re.S)
        open(p, 'w', encoding='utf8').write(m)
    geprueft = len(ZEITEN) == len(D)
    lang = [f"Länge {'mit echten Wortzeiten' if geprueft else 'geschätzt'}: **{zeit(t)}**, {len(E)} Einstellungen. Davon weit {gr['weit']/t:.0%}, halb {gr['halb']/t:.0%}, nah {gr['nah']/t:.0%}."]
    zz = ['| Rolle | Sätze | Zeichen |', '|---|---|---|'] + [f"| {NAMEN[w]} | {len(L)} | {sum(map(len, L))} |" for w, L in voll.items()] + [f"| **zusammen** | {len(D)} | **{sum(len(s) for L in voll.values() for s in L)}** |"]
    setz('k1-souffleuse.md', LAENGE=lang, ZEICHEN=zz, TABELLE=['| Nr. | Zeit | Größe | Ort | Bild | Hände, Körper | Gefühl | Geräusch | Text |', '|---|---|---|---|---|---|---|---|---|'] + [f'| {k} | {zeit(a)}–{zeit(b)} | {g_} | {o} | {bi} | {h} | {ge} | {to} | {tx} |' for k, a, b, g_, o, bi, h, ge, to, tx in T])
    R = []
    for w in NAMEN:
        L = [d for d in D if d[4] == w]; R += ['', f'## {NAMEN[w]} ({len(L)} Sätze, {sum(len(d[5]) for d in L)} Zeichen)', STIMME[w] + '.', '', '| Datei | Zeit | Länge | So klingt es | Text |', '|---|---|---|---|---|'] + [f'| `{k}` | {zeit(b)} | {l:.1f} s | {r} | {s} |' for k, _, b, l, _, s, r in L]
    setz('k1-souffleuse-sprecher.md', ZEICHEN=zz, SAETZE=R)
    setz('k1-souffleuse-ton.md', BILDER=['| Nr. | ab | Geräusch im Bild |', '|---|---|---|'] + [f'| {x[0]} | {zeit(x[1])} | {x[8]} |' for x in T])
    print(lang[0]); print('\n'.join(zz)); [print(n, 'Einstellung', k, 'ab', zeit(SZ[k - 1][1])) for n in ('Minute 3', 'Minute 6') for k, e in enumerate(E, 1) if 'Überraschung ' + n in e[5]]
if __name__ == '__main__': main()
