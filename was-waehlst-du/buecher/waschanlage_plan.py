"""Plan zu "Waschanlage: Der Handabdruck geht nicht ab. Er ist innen." Zählt Zeichen und Zeiten und schreibt die Tabellen in waschanlage.md neu.
Aufruf: python3 was-waehlst-du/buecher/waschanlage_plan.py
Zeitplan für den Film: … --json <build>/plan.json
Ohne waschanlage-zeiten.json sind die Satzlängen GESCHÄTZT (14,5 Zeichen je Sekunde + 0,25 s)."""
import json, os, re, sys
TEMPO, LUFT = 14.5, .25
DAUER = {}
MIND = {1:1.86, 8:3.4, 20:3.6}  # so lange braucht das Bild mindestens (Hakenschrift, drei Wischzüge, Blick nach oben), auch wenn der Satz kürzer ist
ZEITEN = {}  # echte Wortzeiten: waschanlage-zeiten.json, Aufbau wie gondel-zeiten-beispiel.json
# Einstellung: Vorlauf, Nachlauf, Größe, Zeilen (wer, Text, Regie, Überlappung; negativ = Pause davor), Tafel, Bild, Hände/Körper, Gefühl, Anlage im Bild, Geräusch
E = [
 (.08,.0,'nah',[('du','Die Hand geht nicht ab.','leise, verwundert',0)],'–',
  '**Bild 1.** Kamera über der Motorhaube, Blick durch die Frontscheibe: ihr Gesicht groß und ganz im Bild. Davor auf dem Glas ein weißer, nasser Handabdruck, **die Finger zeigen nach unten (H1)**. Himbeerroter Schaum läuft über die Scheibe, eine rote Bürste wischt einmal durch. Der Schaum ist weg, die Hand ist noch da. Am Spiegel schaukelt der Duftbaum (Wasserzeichen). Oben für 1,9 s die Haken-Schrift **„SIE SITZT ALLEIN IM AUTO“**.',
  'Beide Hände locker am Lenkrad, angeschnallt. Erst sehen die Augen die Hand, dann kommt der Kopf nach vorn.','stutzt, Brauen ziehen sich zusammen','Schaum, Bürste, Wasser auf der Scheibe','Bürste schlägt weich über Glas, Schaum rutscht'),
 (.0,1.35,'nah',[('du','Die ist innen.','tonlos',0)],'–',
  'Gleiche Richtung, näher: Sie legt von innen eine Fingerkuppe an den Rand des Abdrucks und zieht. Das Weiß verschmiert unter ihrem Finger. Draußen läuft ungerührt das Wasser. Man sieht die Falten im Abdruck, wie bei Haut, die zu lange im Bad war.',
  'Zeigefinger der rechten Hand liegt flach am Glas, zieht 5 cm, bleibt stehen.','begreift, Mund öffnet sich leicht','Wasser läuft über Glas und Finger-Schmierspur, rotes Licht im Gesicht','Finger quietscht auf nassem Glas. Sonst nichts, für einen Moment'),
 (1.2,.3,'weit',[('anlage','Bandstopp. Bitte nehmen Sie die Hand aus dem Fenster.','freundlich, vom Band',0)],'geht an, alle vier dunkel',
  '**Weltbild:** der ganze Tunnel. Ein kleines altes Auto auf dem Förderband, vorn eine rote Dachwalze dicht vor der Haube, links und rechts mannshohe Bürsten, hinten hängen Lappen von der Decke. Das Band bleibt stehen, das Auto nickt kurz, die Bürsten schwingen aus und tropfen. Vorn über dem geschlossenen Rolltor springt eine Tafel an: **1 SCHAUM, 2 WASSER, 3 BÜRSTEN, 4 HEISSLUFT**. Daneben eine grüne Notausgangstür.',
  'Sie sitzt klein hinter der Scheibe und fährt zusammen.','klein und eingesperrt','alles: Band, Walze, Bürsten, Lappen, Dampf','**1. Schreck:** Band kracht und steht, Metall schlägt nach, die Bürsten laufen aus. Dann Lautsprecher mit Hall'),
 (.35,.35,'halb',[('du','Meine Hände sind hier. Alle beide.','sehr leise',0)],'–',
  'Von vorn durch die Scheibe, der weiße Abdruck am Rand. Sie sieht auf ihre Hände am Lenkrad, dann langsam in den Rückspiegel.',
  'Zehn Finger gut zu sehen, sie heben sich ein Stück vom Lenkrad.','Angst kommt, Schultern hoch','Schaumreste und Tropfen auf der Scheibe, rote Walze davor','Tropfen auf Blech, ihr Atem. **Ab hier Herzschlag**'),
 (2.7,0,'halb',[],'–',
  '**Von außen auf das hintere Seitenfenster:** Es steht zwei Finger breit offen. Oben aus dem Spalt schauen drei lange, weiße, nasse Finger und tasten an den roten Bürstenfasern entlang, fast zärtlich. Dann strecken sie sich und ziehen sich zurück, **unter den Rand des Daches, über den Stoff**. Vorn, unscharf, ihr Hinterkopf.',
  'Die Finger biegen sich um die Glaskante, sie gehen nicht hindurch.','–','Bürste direkt am Fenster, Wasser läuft in den Spalt','nasse Haut auf Glas, ein Lappen wird ausgedrückt'),
 (1.75,.25,'halb',[('du','Das Auto hab ich erst seit heute. Die Karte lag noch drin.','gehetzt',0),('du','Und nachts ist hier keiner.','leiser',-.25)],'–',
  'Sie klappt die Sonnenblende herunter, dort steckt eine Stempelkarte. 1,75 s ruhig und groß: **„10. WÄSCHE GRATIS“, neun Stempel, darüber MO DI MI DO FR SA SO MO DI (H2)**, unten „AB 22 UHR OHNE PERSONAL“. Dann ihr Gesicht. **Hinter ihr am hinteren Fenster kommen die Finger wieder, erst drei, dann vier.** Sie merkt es nicht.',
  'Karte zwischen Daumen und Zeigefinger am Rand, Schrift frei. Die andere Hand hält die Blende.','sucht Hilfe, findet keine','hinter der Karte und neben ihr nasse Scheiben, rote Bürste am Fenster','Blende klappt, Karte schabt aus dem Schlitz'),
 (.5,1.5,'weit',[('anlage','Ich prüfe alle Stationen. Eins: Schaum.','freundlich, vom Band',0)],'1 leuchtet',
  'Von schräg oben: Auf der Tafel geht die Eins an. Aus dem Bogen über dem Auto fällt himbeerroter Schaum in dicken Bahnen und deckt ein Fenster nach dem anderen zu, zuletzt die Frontscheibe. Ihr Gesicht ist bis zum Schluss zu sehen, dann nur noch als Umriss im warmen Licht.',
  'Sie dreht den Kopf von Fenster zu Fenster, eine Hand am Gurt.','eingeschlossen','Schaum fällt und rutscht, Tafel leuchtet','Ventile zischen, Schaum klatscht schwer aufs Dach'),
 (.5,.7,'halb',[('du','Dann wisch ich dich eben weg.','trotzig, zittrig',0)],'1',
  'Innen, rosiges Licht durch den Schaum auf allen Scheiben. Oben im Bild erscheinen klein drei leere Felder. **Weg 1:** Sie nimmt das Putztuch (Wasserzeichen) und wischt den Abdruck fort. Drei Züge, das Glas ist sauber.',
  'Tuch flach unter vier Fingern, Daumen am Rand. Der Arm kommt aus der Schulter.','wird mutig','Schaum rutscht außen über jede Scheibe','Tuch quietscht über Glas, Schaum knistert dumpf'),
 (2.4,.4,'nah',[('du','Sie kommt mit meinem Atem!','flüstert, erschrocken',0)],'1 abgehakt',
  'Sie atmet erleichtert aus. Ihr Atem beschlägt die Scheibe, und **im Beschlag steht die Hand wieder da, genau an derselben Stelle.** Daneben eine zweite. Dann eine dritte, dicht neben ihrem Kopf an der Fahrertür. Feld 1 bekommt ein X.',
  'Sie hält sich die Hand vor den Mund, ohne das Gesicht zu verdecken.','Erleichterung kippt in Angst','Schaum läuft außen ab, dahinter rotes Licht','ihr Atem, dann dreimal leise nasse Haut auf Glas'),
 (4.1,0,'weit',[],'–',
  '**Weltbild, das Auto der Länge nach aufgeschnitten:** außen Schaum und Wasser, innen sie, die über die Schulter auf die leere Rückbank sieht. **Zwischen Blechdach und Stoffhimmel liegt etwas Langes, flach zusammengefaltet wie ein nasses Tuch.** Durch den Fensterspalt läuft Wasser in den Stoff. Der dunkle Fleck wächst, und mit ihm werden Arm, Schulter und Rücken voll und rund **(H4)**.',
  'Sie sieht nach hinten, nie nach oben. Es dreht sich langsam nach vorn.','oben Leben, unten Nichtsahnen','Schaum und Wasser rund um das aufgeschnittene Auto','Ein Lappen saugt sich voll, Stoff dehnt sich, tiefer Ton beginnt'),
 (1.5,.3,'halb',[('anlage','Zwei: Wasser.','freundlich, vom Band',0),('du','Da hinten sitzt keiner. Und die Kurbel dreht sich!','flüstert, stockt',-.45)],'2 leuchtet',
  'Harte Wasserstrahlen reißen den Schaum von den Scheiben. **Im Rückspiegel groß:** die leere Rückbank, im Fußraum ihre Tasche mit dem leuchtenden Handy. An der hinteren Tür **dreht sich die Fensterkurbel**, ruckweise, ein Viertel nach dem anderen. Von oben tropft es weiß auf den Griff.',
  'Ihre Augen im Spiegel, der Kopf bleibt vorn. Den dünnen Arm, der hinter der Türsäule herunterkommt, sieht nur, wer genau hinschaut.','ungläubig, starr','Strahlen auf allen Scheiben, Wasser läuft innen an der Tür herunter','**2. Schreck:** Hochdruck trifft Blech. Dann die Kurbel: knirsch, Pause, knirsch'),
 (.4,.9,'halb',[('du','Es kommt mit dem Wasser! Heizung, volle Kraft!','entschlossen, schnell',0)],'2',
  '**Weg 2:** Sie dreht den Regler der Heizung bis zum Anschlag. Warme Luft bläst an die Scheibe, von unten nach oben wird das Glas klar. Die weißen Hände trocknen, werden zu Staub und rieseln aufs Armaturenbrett.',
  'Daumen und zwei Finger am Drehknopf, er dreht mit der Hand. Ihre Haare bewegen sich im Luftzug.','kämpft','Wasser prasselt auf die Scheibe, dahinter die rote Walze','Gebläse fährt hoch, Regler klickt'),
 (1.5,.5,'weit',[('du','Es trocknet. Es hört auf!','hoffnungsvoll',0)],'2',
  'Von vorn, ihr Gesicht im Bild: Über der Rückbank war der Stoffhimmel tief durchgebogen, jetzt zieht er sich glatt nach hinten zurück, wie Ebbe. Die Kurbel steht. Sie sieht es im Spiegel und lacht fast. Feld 2 beginnt sich grün zu füllen.',
  'Sie sinkt in den Sitz zurück, die Schultern fallen.','kurze, echte Hoffnung','Wasser auf Seiten- und Heckscheibe, Tunnel dahinter','Gebläse läuft rund, Herz wird langsamer'),
 (1.7,.35,'halb',[('du','Nein! Die Lüftung saugt das Wasser rein!','laut, verzweifelt',0)],'2 abgehakt',
  'Kurz außen, ganz nah: Vor der Frontscheibe saugt das Gitter der Lüftung Schaum und Wasser ein. Schnitt nach innen: Die Düsen gurgeln, husten und **spucken Schaum und nassen Nebel** ins Auto. Bei „Nein!“ kurz ihr Gesicht. Alle Scheiben beschlagen auf einen Schlag. Feld 2 bekommt ein X.',
  'Sie zuckt in den Sitz zurück, die Hände bleiben am Lenkrad.','Panik','Wasser steht im Gitter, Schaum jetzt auch innen','**3. Schreck:** Gurgeln, dann platzt es aus allen Düsen'),
 (2.4,0,'weit',[],'2 abgehakt',
  'Die Kamera schwenkt ruhig eine halbe Runde durchs Auto. Auf **jeder** beschlagenen Scheibe erscheinen weiße Hände, eine nach der anderen, am Ende zwölf oder mehr. **Alle Finger zeigen nach unten (H1).** Alle drängen sich an Türen, Griffen und Fensterkanten, keine einzige ist auf ihrem Sitz.',
  'Sie dreht sich mit, der Gurt hält sie.','klein in der Mitte','hinter dem Beschlag läuft Wasser, rote Bürsten als Schatten','rundum nasse Haut auf Glas, eine nach der anderen, wandert um den Kopf'),
 (3.6,0,'halb',[],'2 abgehakt',
  '**Von vorn, ihr Gesicht groß.** Dicht über ihrem Haar drückt sich eine Hand flach und gespreizt von oben in den Stoff, jeder Finger einzeln im Streiflicht, dahinter der Unterarm. Sie gleitet über ihren Kopf hinweg. **Schnitt auf die Tür (H3):** Dort wölbt sich der Stoff, und weiße Finger kommen über dem Fenster heraus. Sie wird nicht berührt.',
  'Sie sitzt ganz still, nur die Augen gehen zur Seite. Zehn Zentimeter Luft zwischen Stoff und Haar.','spürt etwas, wagt nicht zu schauen','Wasser läuft über die Seitenscheibe hinter ihr, Bürste davor','**Fast still.** Nasser Stoff schleift, eine Naht knackt, Herz'),
 (.5,.4,'halb',[('du','Alle Hände sind an den Türen. Will es nur raus?','flüstert, denkt nach',0)],'2 abgehakt',
  'Ihr Gesicht halb von der Seite, sie folgt den Abdrücken mit den Augen: Frontscheibe, Tür, Griff. Hinter ihr läuft Wasser durch den Spalt, er ist jetzt eine Hand breit. Der Himmel hängt über der ganzen Rückbank.',
  'Sie legt die linke Hand an den Türgriff, zieht noch nicht.','Angst und ein Gedanke','nasse Seitenscheibe, Bürste, Wasser im Spalt','die Kurbel fängt wieder an, schneller'),
 (.7,.3,'weit',[('anlage','Gleich drei: Bürsten. Danach Heißluft.','freundlich, vom Band',0),('du','Heißluft! Da trocknet es aus.','flüstert schnell',-.15)],'3 blinkt, 4 dunkel',
  'Aus ihrem Blick durch die Scheibe: Auf der Tafel blinkt die Drei. Ein paar Meter weiter vorn glühen hinter der roten Walze die Heizstäbe der Heißluft orange auf. Links zwischen den Bürsten ist der Weg zur grünen Tür frei. Im Vordergrund ihr Umriss.',
  'Ihr Kopf geht von der Tafel zur grünen Tür.','rechnet','Tunnel mit tropfenden Bürsten, Dampf, Tafel, Heizstäbe','Bürstenmotoren laufen warm, ein Ton steigt an'),
 (.15,.35,'halb',[('du','Mach ich A: raus, bevor die Bürsten kommen? Oder B: Türen zu, umdrehen und das Fenster zukurbeln? Schreib es, schnell!','flüstert, drängend',0)],'3 blinkt',
  '**Die Wahl.** Zuerst ihr Gesicht groß. Bei „A“ ihre Hand am Türgriff, dann der Weg draußen: nasser Boden, grüne Tür mit Leuchtschild, zwei Bürsten, die schon anlaufen. Bei „B“ Blick zwischen den Sitzen nach hinten: die Kurbel dreht sich, darüber hängt schwer der volle Stoff. Dann wieder sie. In Feld 3 steht „A raus“ und „B Fenster zu“.',
  'Linke Hand am Türgriff, die rechte am Gurtschloss. Beides noch nicht gedrückt.','zerrissen','bei A der nasse Tunnel, bei B Wasser im Fensterspalt','Herz rast, Kurbel, Bürstenmotoren, Geigen steigen'),
 (.3,2.1,'nah',[('navi','Bitte wenden.','ruhig, höflich, wie immer',0)],'3 blinkt',
  'Das alte Navi an der Scheibe leuchtet auf. Dann hört alles auf: die Kurbel, das Tropfen, der Atem. Nah: ihre Hand am Türgriff, dahinter die nasse Scheibe mit Bürste. **Ein weißer Tropfen fällt von oben genau auf ihren Handrücken.** Dann ihr Gesicht. Zum ersten Mal gehen ihre Augen nach oben.',
  'Die Hand zuckt nicht. Nur die Augen bewegen sich, der Kopf noch nicht.','sie weiß es jetzt','nasse Seitenscheibe, rotes Licht, Bürste davor','Navi-Ton. Dann **1,9 s fast still**, ein einziger Tropfen'),
 (3.8,0,'weit',[],'3 leuchtet',
  '**Stärkster Schreck. Gleiche Kamera wie in Bild 1.** Hinten reißt der Himmel, und der Riss **rast von hinten nach vorn** auf uns zu. Auf der Beifahrerseite kommt der ganze Stoff herunter, und daraus rollt es sich aus, neben ihr nach vorn: endlos lang, weiß, nass, gefaltet wie Wäsche. Die Hand schlägt innen an die Frontscheibe, **genau in den Abdruck vom Anfang, Finger nach unten.** Der Schlag reißt den Duftbaum weg. Eine halbe Sekunde später schlägt die zweite Hand daneben. Beide drücken, die Scheibe beult sich, die Finger rutschen und ziehen weiße Streifen. Kein Gesicht, nur Falten. Im selben Moment schießen von beiden Seiten die roten Bürsten zu. Darüber „A oder B?“. Schluss mitten in der Bewegung, kein Schwarz.',
  'Sie weicht mit dem Kopf zurück, die Hand bleibt am Griff. Es berührt sie nicht.','reiner Schreck, kein breiter Mund','Bürsten, Wasser, Schaum, alles läuft an','Reißen von hinten nach vorn, **Schlag aufs Glas**, Geigen und verzerrter Schrei zugleich, Bürsten brüllen los'),
]
NAMEN = {'du':'DU','anlage':'ANLAGE','navi':'NAVI'}
def laenge(w,i,t): return ZEITEN[f'{w}{i}']['dauer'] if f'{w}{i}' in ZEITEN else DAUER.get((w,i), len(t)/TEMPO+LUFT)
def nur(x): return re.sub(r'[^a-zäöüß0-9]','',x.lower())
def lies_zeiten(pfad):  # prüft Wort für Wort gegen das Drehbuch und bricht mit klarer Meldung ab, bevor etwas falsch gerechnet wird
    roh=json.load(open(pfad,encoding='utf8')); n={}; soll={}; F=[]
    for e in E:
        for w,s,*_ in e[3]: i=n.get(w,0); n[w]=i+1; soll[f'{w}{i}']=s
    for k in roh:
        if k not in soll: F.append(f'{k}: diesen Satz gibt es nicht'); continue
        L=[(str(a),float(b),float(c)) for a,b,c in roh[k]['w'] if nur(str(a))]; W=soll[k].split(); d=float(roh[k]['dauer'])
        if [nur(x[0]) for x in L]!=[nur(x) for x in W]: F.append(f"{k}: Wörter passen nicht. Buch: {' '.join(W)} | Datei: {' '.join(x[0] for x in L)}"); continue
        for (x,a,b),nach in zip(L,L[1:]+[None]):
            if not 0<=a<b<=d+.02: F.append(f'{k}: „{x}“ hat falsche Zeiten {a} bis {b} (Datei {d} s)')
            if nach and nach[1]<b-.02: F.append(f'{k}: „{nach[0]}“ beginnt vor dem Ende von „{x}“')
        ZEITEN[k]=dict(dauer=d,w=[(y,a,b) for y,(_,a,b) in zip(W,L)])   # Schreibweise und Satzzeichen immer aus dem Buch
    if F: sys.exit('FEHLER in '+pfad+':\n'+'\n'.join(F))
    return [k for k in soll if k not in ZEITEN]
def woerter(s,a,b):  # Pause nach Satzende .28 s, Rest nach Buchstaben
    W=s.split(); p=[.28 if x[-1] in '.!?' else .10 if x[-1]==',' else 0 for x in W[:-1]]+[0]; g=[len(x)+1.5 for x in W]; k=max(.4,(b-a-sum(p)))/sum(g); q=(b-a)/(k*sum(g)+sum(p)); o=[]; t=a
    for x,y,z in zip(W,g,p): o.append(dict(t=x,a=round(t,3),b=round(t+y*k*q,3))); t+=(y*k+z)*q
    return o
def zeit(s): s=round(s+1e-6,1); return f"{int(s//60)}:{s%60:04.1f}".replace('.',',')
def schnitte(SZ,ZL):  # Umschnitte INNERHALB einer Einstellung, immer in der Pause zwischen zwei Sätzen: kein Satz läuft über einen Schnitt. Film und Ton lesen sie aus plan.json
    A={k:a for k,a,_ in SZ}; w=lambda k,n: next(x['a'] for x in ZL[k]['w'] if nur(x['t'])==n)-.05
    o={6:[1.75],7:[w('anlage1','eins')-A[7]],11:[ZL['anlage2']['a']-.05-A[11],w('du7','und')-A[11]],12:[max(1.3,w('du8','heizung')-A[12])],14:[.95,ZL['du10']['a']-.08-A[14],w('du10','die')-A[14]],16:[2.3],18:[w('anlage3','danach')-A[18]],20:[max(1.3,ZL['navi0']['b']+.05-A[20]),max(1.3,ZL['navi0']['b']+.05-A[20])+1.25]}
    return {k:[round(x,3) for x in v] for k,v in o.items()}
def main():
    g=sys.argv; z=g[g.index('--zeiten')+1] if '--zeiten' in g else os.path.join(os.path.dirname(os.path.abspath(__file__)),'waschanlage-zeiten.json')
    if '--zeiten' in g or os.path.exists(z): offen=lies_zeiten(z); print(f'Echte Wortzeiten: {len(ZEITEN)} Sätze'+(f', noch geschätzt: {", ".join(offen)}' if offen else ', vollständig'),file=sys.stderr)
    SZ=[]; ZL={}; t=0; n={}; gr={}; voll={}; T=[]; H={}; D=[]; text=[]
    for k,(vor,nach,g,Z,tafel,bild,hand,gef,anl,ton) in enumerate(E,1):
        a=t; t+=vor; sp=[]
        for w,s,regie,ueb in Z:
            i=n.get(w,0); n[w]=i+1; voll.setdefault(w,[]).append((s,regie))
            t-=ueb; b=t; t+=laenge(w,i,s); ZL[f'{w}{i}']=dict(wer=w,text=s,sz=k,a=round(b,3),b=round(t,3),w=[dict(t=x,a=round(b+p,3),b=round(b+q,3)) for x,p,q in ZEITEN[f'{w}{i}']['w']] if f'{w}{i}' in ZEITEN else woerter(s,b+.05,t-.12)); sp.append(f"**{NAMEN[w]}** ({regie}): {s}")
            D.append(f"- {zeit(b)} **{NAMEN[w]}** ({regie}): {s}")
        t=max(t+nach,a+MIND.get(k,0)); SZ.append([k,round(a,3),round(t,3)]); gr[g]=gr.get(g,0)+t-a
        for h in re.findall(r'\(H(\d)\)',bild): H.setdefault(int(h),[]).append(f"{zeit(a)} (E{k})")
        T.append(f"| {k} | {zeit(a)}–{zeit(t)} | {tafel} | {g} | {bild} | {hand} | {gef} | {anl} | {ton} | {'<br>'.join(sp) or '–'} |")
    if '--json' in sys.argv: json.dump(dict(fps=30,dauer=round(t,3),szenen=SZ,zeilen=ZL,schnitte=schnitte(SZ,ZL)),open(sys.argv[sys.argv.index('--json')+1],'w')); return
    tab=["| Nr. | Zeit | Tafel | Größe | Bild | Hände, Körper | Gefühl | Anlage im Bild | Geräusch | Text |","|---|---|---|---|---|---|---|---|---|---|"]+T
    ges=sum(len(s) for L in voll.values() for s,_ in L)
    z=["| Rolle | Sätze (Einstellungen mit Text) | Zeichen |","|---|---|---|"]+[f"| {NAMEN[w]} | {len(L)} | {sum(len(s) for s,_ in L)} |" for w,L in voll.items()]+[f"| **zusammen** | {sum(map(len,voll.values()))} | **{ges}** |"]
    z+=["",f"Gezählt per Programm, mit Leerzeichen und Satzzeichen, ohne Namen und ohne Regie-Wörter. Dazu kommen beim Aufnehmen kurze Regie-Angaben und Pausen."]
    l=[f"Länge {'mit echten Wortzeiten' if len(ZEITEN)==sum(map(len,voll.values())) else 'geschätzt'}: **{zeit(t)}**. Davon weit {gr['weit']/t:.0%}, halb {gr['halb']/t:.0%}, nah {gr['nah']/t:.0%}.{'' if ZEITEN else ' Satzlängen sind geschätzt (14,5 Zeichen je Sekunde) und werden an die echte Aufnahme angepasst.'}"]
    p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'waschanlage.md'); m=open(p,encoding='utf8').read()
    for name,inh in dict(TABELLE=tab,ZEICHEN=z,LAENGE=l,DIALOG=D).items():
        m=re.sub(rf'(<!--{name}-->).*?(<!--/{name}-->)',lambda x:x[1]+'\n'+'\n'.join(inh)+'\n'+x[2],m,flags=re.S)
    for h,L in H.items(): m=re.sub(rf'(<!--H{h}-->).*?(<!--/H{h}-->)',lambda x:x[1]+', '.join(L)+x[2],m)
    open(p,'w',encoding='utf8').write(m); print(l[0]); print('\n'.join(z)); print(H)
if __name__=='__main__': main()
