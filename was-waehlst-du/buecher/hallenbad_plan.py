"""Plan zu "Licht aus im Hallenbad. Unten am Grund sitzt jemand." Zählt Zeichen und Zeiten und schreibt die Tabellen in hallenbad.md neu.
Aufruf: python3 was-waehlst-du/buecher/hallenbad_plan.py
Zeitplan für den Film: … --json <build>/plan.json
Ohne hallenbad-zeiten.json sind die Satzlängen GESCHÄTZT (14,5 Zeichen je Sekunde + 0,25 s).
Die Anzeige im Bad läuft in echter Zeit: Vom Ende der ersten Durchsage bis zum zweiten Gong vergehen genau 60 s. Die Einstellung DEHN gleicht das aus."""
import json, os, re, sys
TEMPO, LUFT = 14.5, .25
UHR, DEHN, GONG, STILL_MIN = 60., 17, 19, 3.5  # Sekunden auf der Anzeige, Ausgleich, Einstellung mit dem zweiten Gong, kürzeste Dauer des Ausgleichs
MIND = {12:3.5, 14:4.7, 15:5.4, 16:6.3, 18:9.8}  # so lange braucht die Bewegung im Bild. Ist der Satz kürzer, kommt Ruhe dahinter (sonst bräche z. B. das Abtauchen des Bretts mitten drin ab)
DAUER = {}  # nur Längen, falls es keine Wortzeiten gibt: {('du', 0): 1.42, ...}
# Echte Wortzeiten: hallenbad-zeiten.json neben dieser Datei (oder --zeiten <datei>), Aufbau wie gondel-zeiten-beispiel.json.
ZEITEN = {}
# Einstellung: Vorlauf vor dem 1. Satz, Nachlauf, Größe, Zeilen (wer, Text, Regie, Überlappung), Bild, Hände/Körper, Gefühl, Geräusch
E = [
 (.72,.1,'halb',[('du','Da unten sitzt jemand.','flüstert, erschrocken',0)],
  '**Bild 1, halb über, halb unter Wasser:** oben sein Gesicht groß und ganz im Bild, gelbe Badekappe, Schwimmbrille auf der Stirn. Hinter ihm geht das Hallenlicht Reihe für Reihe aus. Der Körper steht quer zur Kamera, das Gesicht ist ihr zugewandt. Unter der Wasserlinie, im Lichtkegel eines Baustrahlers, sitzt weit hinten auf den Fliesen eine blasse Gestalt, die Knie angezogen. Rechts treibt das weiße Schwimmbrett, man sieht nur die Kante.',
  'Er tritt Wasser, eine Hand treibt vor ihm. Er sieht nach unten, erst die Augen, dann der Kopf. Die Gestalt sitzt still, beide Hände flach am Boden.','Er begreift es gerade: Brauen hoch, Mund offen','**1. Schreck:** drei schwere Schalter, Schlag auf Schlag, je Lichtreihe einer. Hall'),
 (.2,.25,'halb',[('du','Schwimm ich? Oder bleib ich still?','gehetzt, leise',0)],
  'Über seine Schulter: vorn seine Kappe von hinten (Wasserzeichen), links am Beckenrand die Leiter, ganz im Bild, dazwischen dunkles Wasser. Bei „still“ sieht er wieder nach vorn, wir sehen sein Gesicht von der Seite.',
  'Er macht einen halben Zug zur Leiter, stockt. Eine Welle läuft von ihm weg.','hin- und hergerissen','Wasser schwappt, sein Atem, Tropfen in der leeren Halle'),
 (4.6,0,'weit',[],
  '**Weltbild, Schnitt durch das Becken:** oben die dunkle Halle, unten das flaschengrüne Wasser. Die Ringe seiner Bewegung laufen oben nach außen, am Boden läuft ein heller Lichtring mit. Er erreicht die Gestalt. **Erst jetzt**, nach gut einer halben Sekunde Ruhe, setzt sie die Hände vor und zieht sich über die Fliesen, drei Meter auf ihn zu **(H6)**. Das Wasser wird glatt, sie sitzt wieder still, genau wie vorher.',
  'Er ist oben klein zu sehen und erstarrt. Sie zieht sich mit langen Armen, die Beine gleiten nach.','oben nackte Angst, unten gar nichts','Ein Ton wie ein nasser Finger auf Glas läuft mit dem Ring mit. Dann Fliese auf Fliese, dumpf unter Wasser'),
 (1.7,.2,'halb',[('du','Heute ist zu, wegen Wartung. Außer mir ist keiner hier.','leise, stockend',0)],
  'Zuerst 1,7 s ruhig und groß: ein altes Foto an der Wand neben der Leiter, „WELLENZEIT 1974“, aufgenommen durch ein Fenster unter Wasser. Dutzende Beine strampeln, und mitten darin sitzt dieselbe Gestalt. Niemand beachtet sie **(H1)**. Dann schwenkt die Kamera weich hinunter zu ihm, sein Gesicht groß, hinter ihm Leiter und Schild „HEUTE GESCHLOSSEN“.',
  'Er zieht sich langsam an die Bahnleine, beide Hände umfassen sie.','sucht einen Ausweg, Blick springt durch die Halle','Baustrahler summt, ferner Tropfen. **Ab hier Herzschlag**'),
 (3.1,.3,'nah',[('du','Ein Tropfen. Nur ein Tropfen.','tonlos',0)],
  'Nah: Am Rand seiner Brille sammelt sich ein Tropfen, wird schwer, fällt. Schnitt mitgezogen nach unten: Ein einzelner feiner Ring, am Boden der dünne Lichtring. Eine lange, gekachelte Hand am Grund. Der Ring läuft über die Finger, ein Finger hebt sich und tippt auf. Dann über seine Schulter hinunter: Unter ihm im Grün sitzt die Gestalt und ist wieder still.',
  'Er hält den Atem an, nur die Augen folgen dem Ring.','ungläubig, dann starr','Tropfen trifft. Alles andere still. Glaston, dann ein leises Klack'),
 (2.7,0,'halb',[],
  'Unter Wasser, die Gestalt halb im Bild, der Baustrahler hinter ihr. Sie hebt langsam den Kopf nach oben. Haut wie kleine cremefarbene Fliesen mit dunklen Fugen, darüber Algen wie ein dunkler Anzug. Wo Augen sein müssten, ist die Fläche glatt **(H2)**. 1,6 s ruhig zu sehen.',
  'Ihre Hände liegen flach und gespreizt am Boden, als würde sie etwas ertasten.','nichts, das macht Angst','Dumpf unter Wasser, Fugen knirschen fein'),
 (1.5,.5,'weit',[('ansage','Achtung. In einer Minute startet der Testlauf der Wellenanlage.','alte Bandansage, freundlich, blechern',0)],
  'Weit über das Becken zur Stirnwand: Auf der alten Tafel springt **„WELLEN IN 1:00“** in roten Ziffern an, sie spiegeln sich im Wasser. Darunter im Becken ein großes schwarzes Loch, das Gitter davor ist abgeschraubt und lehnt neben dem Baustrahler am Rand, vier Schrauben davor **(H3)**. Der Lautsprecher dröhnt, die Gestalt am Grund rührt sich nicht **(H7)**.',
  'Er vorn im Bild, fährt zusammen, klammert sich an die Leine.','Schreck, Blick zur Tafel','Gong aus altem Lautsprecher, langer Hall. Danach tickt die Tafel'),
 (.25,.35,'nah',[('du','Wellen? Nein. Bitte nicht jetzt!','flüstert, Stimme bricht',0)],
  'Sein Gesicht groß von vorn, die roten Ziffern spiegeln sich klein in der Brille auf der Stirn. Die Lippen sind bläulich, das Wasser ist kalt.',
  'Schultern hoch, Kinn knapp über dem Wasser.','Entsetzen baut sich auf','sein Atem, Herzschlag'),
 (1.8,.15,'halb',[('du','Vier Meter. Drei Züge bis zur Leiter.','rechnet, flüstert',0)],
  'Blick zur Leiter, nah heran: Der linke Holm steht frei, seine Schraube liegt daneben auf den Fliesen, die Leiter hängt nur noch an einer Seite **(H4)**. 1,8 s ruhig. Darüber die Schutzwand, achtzig Zentimeter hoch und glatt. Dann sein Gesicht halb von der Seite, er nickt sich zu.',
  'Er lässt die Leine los, Finger für Finger, und holt für den ersten Zug aus.','reißt sich zusammen','Metall tickt gegen Fliese, Herz schneller'),
 (3.05,.2,'weit',[('du','Ein Zug, und es ist schon halb bei mir!','keucht, flüstert',0)],
  '**Gleicher Blick wie in E3:** er oben am Rand, unten im Grün die Gestalt. So erkennt man die Regel sofort wieder. **Ein** Zug. Der Ring geht auf. Als er sie erreicht, schießt sie drei Meter vor. Er erstarrt. Der Ring läuft aus, sie sitzt.',
  'Ein ganzer Brustzug, dann Arme ausgebreitet und starr. Er treibt einen halben Meter zurück zur Leine.','Hoffnung, dann Schreck','**2. Schreck:** Zug im Wasser, Glaston reißt hoch, Fliesen rattern, dann sofort still'),
 (1.7,.6,'halb',[('du','Nicht zittern. Bitte nicht zittern!','durch die Zähne',0)],
  'Er hält wieder die Bahnleine. Seine Hände zittern, die Scheiben der Leine klappern, und auf der ganzen Länge laufen kleine Wellen los. Im Wasser darunter rückt der blasse Schatten näher, Stück für Stück. Er zwingt sich und öffnet die Finger.',
  'Hände umfassen die Leine, lösen sich Finger für Finger. Danach treibt er frei, der Anzug trägt ihn.','Kälte und Angst, Kiefer fest','Plastikscheiben klappern, werden schneller. Mit dem Loslassen Stille'),
 (.5,1.1,'halb',[('du','Na komm. Da drüben.','lockend, zittrig',0)],
  'Das Schwimmbrett treibt neben ihm, das Wasserzeichen groß zu lesen. Er schiebt es mit einem Finger an, weg von der Leiter. Es gleitet davon und zieht einen Keil aus kleinen Wellen hinter sich her.',
  'Ein ausgestreckter Zeigefinger an der Kante des Bretts, Handgelenk gerade.','ein Funken Hoffnung','Brett gleitet, feines Plätschern'),
 (3.6,0,'weit',[],
  '**Von schräg unten:** oben klein seine Beine und der Umriss des Bretts vor den roten Ziffern. Die Gestalt zieht sich **genau unter ihm hindurch**, dem Brett nach. Ihr Rücken ist breiter, als er lang ist.',
  'Er hält die Füße still und zieht sie nicht hoch. Sie setzt eine Hand vor die andere.','er sieht nicht hin, die Augen fest zu','Fliese auf Fliese, ganz nah, zieht von links nach rechts'),
 (1.6,.3,'nah',[('du','Es hält alles fest, bis es still ist.','begreift es, leise',0)],
  'Nah am Brett: Von unten legen sich vier lange, gekachelte Finger über die Kante und halten es. Das Brett zittert noch einmal und steht. Die Finger bleiben. Hinten unscharf sein Gesicht. Es zieht das Brett ohne einen einzigen Ring unter Wasser.',
  'Finger außen um die Kante, Daumen darunter. Nichts geht durch das Brett.','Grauen und eine Idee','**3. Schreck, leise:** ein nasses Klack, noch eins. Danach nichts'),
 (.9,.4,'halb',[('du','Gleich bewegt sich hier alles. Vielleicht findet es mich dann nicht mehr.','flüstert, will es glauben',0)],
  'Er treibt ruhig, hinter ihm die Tafel, die Ziffern gut zu lesen. Ein Stück weiter taucht das Brett lautlos wieder auf, ganz und heil. Es wurde losgelassen **(H5)**.',
  'Arme locker ausgebreitet, Handflächen nach oben, kaum Atem.','Hoffnung gegen Angst','Tafel tickt, tiefer Ton beginnt'),
 (2.2,.4,'weit',[('du','Ganz langsam geht es. Aber dafür reicht die Zeit nicht.','flüstert, dann mutlos',0)],
  'Seitlich, halb über und halb unter Wasser: Er schiebt sich mit einer Hand zur Leiter, so langsam, dass kein Ring entsteht. Unten sitzt die Gestalt und kommt wirklich nicht. Zwischen ihm und der Leiter liegen aber noch fast vier Meter, und hinter ihm läuft die Tafel. Er hält inne.',
  'Er liegt fast waagerecht, ein Arm streckt sich zur Leiter, die Beine sind geschlossen hinter ihm.','erst Hoffnung, dann sieht er zur Tafel','Nur Tafel und Herz. Kein Wasser zu hören'),
 (STILL_MIN,0,'nah',[],
  'Die Oberfläche ist glatt wie Glas, die roten Ziffern stehen gestochen scharf im Spiegel. Sein Gesicht, der Blick geht langsam nach unten aufs Wasser. **Da gehen um seinen Hals winzige Ringe auf. Bei jedem Herzschlag einer.** Die Ziffern im Spiegel zittern im selben Takt.',
  'Er atmet nicht. Nur eine Ader am Hals schlägt.','er zwingt sich zur Ruhe','Alles weg außer dem Herz. Zu jedem Schlag ein leiser Glaston'),
 (.3,8.0,'halb',[('du','Das ist mein Herz.','fast nur Atem',0)],
  'Er begreift. Die Ringe um ihn werden kleiner, das Wasser ist wieder glatt. **Dann laufen Ringe durchs Bild, die nicht von ihm kommen.** Eine Armlänge vor ihm kommt eine lange blasse Hand senkrecht aus dem Wasser, ohne Spritzer. Sie dreht sich, legt sich flach auf die Oberfläche und **streicht das Wasser glatt**, langsam, wie man ein Kind beruhigt. Unter der Hand sterben die Ringe. Sie rückt näher.',
  'Er rührt sich nicht. Die Hand berührt ihn nie. Zwischen Daumen und kleinem Finger liegen vierzig Zentimeter.','Tränen in den Augen, kein Laut','**Fast ganz still.** Nur Herz, immer langsamer, und Haut auf Wasser'),
 (1.5,.35,'weit',[('ansage','Der Testlauf beginnt. Viel Spaß mit den Wellen!','alte Bandansage, freundlich, blechern',0)],
  '**0:00.** Gong. Hinter dem schwarzen Loch schlägt die Maschine an, das ganze Becken bebt. Die Hand schnappt zu einer Faust und ist weg. Ein blasser Schatten schießt am Grund davon, auf das Loch zu, dorthin, wo es am lautesten bebt. Oben läuft eine schnelle Wölbung hinterher.',
  'Er reißt den Kopf hoch, atmet zum ersten Mal wieder.','Schock, dann ungläubig','**4. Schreck:** Gong, Schlag der Maschine, Wasser reißt auf. Dann rumpelt es tief weiter'),
 (.1,.4,'halb',[('du','Es ist weg! Mach ich A und bleib still? Oder B und schwimm zur Leiter? Schreib es, schnell!','flüstert, drängend',0)],
  '**Die Wahl.** Zuerst sein Blick hinunter: Der Boden unter ihm ist leer. Dann sein Gesicht groß, das Wasser um den Hals. Bei „A“ fährt die Kamera nah an ihn, das Wasser um ihn ist fast ruhig. Bei „B“ gleitet sie zur Leiter, der Weg ist frei, der lose Holm wackelt. Dann wieder er, von vorn. Klein im Bild „A still bleiben“ und „B zur Leiter“.',
  'Eine Hand treibt offen auf dem Wasser, die andere zeigt zur Leiter und zieht noch nicht.','er weiß es nicht','Maschine zieht tief Luft, ein Ton steigt an, Herz rast'),
 (1.5,0,'halb',[],
  'Von hinten, dicht über dem Wasser: seine Kappe vorn mit dem Wasserzeichen. **Der Wasserspiegel sinkt.** An der Beckenwand wird ein nasser Streifen frei, alles Wasser zieht lautlos nach vorn zum Loch, und er wird mitgezogen, weg von der Leiter.',
  'Er spreizt die Arme und kann sich nicht halten.','er versteht es zu spät','Der tiefe Ton reißt ab. **1,5 s fast still**, nur Wasser, das abläuft'),
 (3.6,0,'weit',[],
  '**Stärkster Schreck.** Gleiche Kamera, ohne Schnitt. Vorn richtet sich die erste Welle auf, eine Wand aus grünem Glas, höher als er. Sie schiebt sich vor den Baustrahler, das Licht geht durch sie hindurch: **Darin steht aufrecht die ganze Gestalt**, riesig, der Kopf schief, und kommt mit der Welle auf ihn zu. Ein langer Arm greift nach vorn zu ihm, die Hand drückt sich aus dem Wasser. Sie bewegt sich bis zum letzten Bild. Darüber „A oder B?“. Der Kamm steht über Kappe und Kamera, Schluss mitten in der Bewegung, bevor sie ihn erreicht, kein Schwarz.',
  'Er hängt starr im Wasser, die Arme locker unten. Die Gestalt berührt ihn nicht.','offener Mund, kein Schrei zu hören','Welle steigt brüllend auf. Genau wenn die Gestalt aufleuchtet: Schreckschlag, reißende Geigen, verzerrter Schrei, alles zusammen'),
]
NAMEN = {'du':'DU','ansage':'DURCHSAGE'}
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
def fuelle():  # kurze Aufnahmen: Nachlauf so lang, dass die Bewegung fertig wird
    n={}
    for k,(vor,nach,g,Z,*r) in enumerate(E,1):
        d=vor+nach
        for w,s,_r,ueb in Z: i=n.get(w,0); n[w]=i+1; d+=laenge(w,i,s)-ueb
        if k in MIND and d<MIND[k]: E[k-1]=(vor,nach+MIND[k]-d,g,Z,*r)
def richte():  # macht die Einstellung DEHN so lang, dass die Anzeige in echter Zeit läuft
    n={}; t=0; start=gong=None; F=[]
    for k,(vor,nach,g,Z,*_) in enumerate(E,1):
        if k==GONG: gong=t
        t+=vor
        for w,s,_r,ueb in Z:
            i=n.get(w,0); n[w]=i+1; t+=laenge(w,i,s)-ueb
            if w=='ansage' and i==0: start=t
        t+=nach
    fehlt=UHR-(gong-start); e=list(E[DEHN-1]); e[0]+=fehlt
    if e[0]<STILL_MIN-.001: sys.exit(f'FEHLER: Zwischen Durchsage und Gong ist {STILL_MIN-e[0]:.2f} s zu viel. Andere Einstellung kürzen.')
    E[DEHN-1]=tuple(e); NULL.append(start+UHR)
NULL=[]
def anzeige(t): r=NULL[0]-t; return '–' if r>UHR else '0:00' if r<=0 else f"{int(-(-r//1)//60)}:{int(-(-r//1)%60):02d}"
def zeit(s): return f"{int(s//60)}:{s%60:04.1f}".replace('.',',')
def main():
    g=sys.argv; z=g[g.index('--zeiten')+1] if '--zeiten' in g else os.path.join(os.path.dirname(os.path.abspath(__file__)),'hallenbad-zeiten.json')
    if '--zeiten' in g or os.path.exists(z): offen=lies_zeiten(z); print(f'Echte Wortzeiten: {len(ZEITEN)} Sätze'+(f', noch geschätzt: {", ".join(offen)}' if offen else ', vollständig'),file=sys.stderr)
    fuelle(); richte(); SZ=[]; ZL={}; t=0; n={}; gr={}; voll={}; T=[]; H={}; D=[]; text=[]
    for k,(vor,nach,g,Z,bild,hand,gef,ton) in enumerate(E,1):
        a=t; t+=vor; sp=[]
        for w,s,regie,ueb in Z:
            i=n.get(w,0); n[w]=i+1; voll.setdefault(w,[]).append((s,regie))
            t-=ueb; b=t; t+=laenge(w,i,s); ZL[f'{w}{i}']=dict(wer=w,text=s,sz=k,a=round(b,3),b=round(t,3),w=[dict(t=x,a=round(b+p,3),b=round(b+q,3)) for x,p,q in ZEITEN[f'{w}{i}']['w']] if f'{w}{i}' in ZEITEN else woerter(s,b+.05,t-.12)); sp.append(f"**{NAMEN[w]}** ({regie}): {s}")
            D.append(f"- {zeit(b)} **{NAMEN[w]}** ({regie}): {s}")
        t+=nach; SZ.append([k,round(a,3),round(t,3)]); gr[g]=gr.get(g,0)+t-a
        for h in re.findall(r'\(H(\d)\)',bild): H.setdefault(int(h),[]).append(f"{zeit(a)} (E{k})")
        T.append(f"| {k} | {zeit(a)}–{zeit(t)} | {anzeige(a)} | {g} | {bild} | {hand} | {gef} | {ton} | {'<br>'.join(sp) or '–'} |")
    if '--json' in sys.argv: json.dump(dict(fps=30,null=round(NULL[0],3),dauer=round(t,3),szenen=SZ,zeilen=ZL),open(sys.argv[sys.argv.index('--json')+1],'w')); return
    tab=["| Nr. | Zeit | Anzeige | Größe | Bild | Hände, Körper | Gefühl | Geräusch | Text |","|---|---|---|---|---|---|---|---|---|"]+T
    ges=sum(len(s) for L in voll.values() for s,_ in L)
    z=["| Rolle | Sätze (Einstellungen mit Text) | Zeichen |","|---|---|---|"]+[f"| {NAMEN[w]} | {len(L)} | {sum(len(s) for s,_ in L)} |" for w,L in voll.items()]+[f"| **zusammen** | {sum(map(len,voll.values()))} | **{ges}** |"]
    z+=["",f"Gezählt per Programm, mit Leerzeichen und Satzzeichen, ohne Namen und ohne Regie-Wörter. Dazu kommen beim Aufnehmen kurze Regie-Angaben und Pausen."]
    l=[f"Länge {'mit echten Wortzeiten' if len(ZEITEN)==sum(map(len,voll.values())) else 'geschätzt'}: **{zeit(t)}**. Davon weit {gr['weit']/t:.0%}, halb {gr['halb']/t:.0%}, nah {gr['nah']/t:.0%}.{'' if ZEITEN else ' Satzlängen sind geschätzt (14,5 Zeichen je Sekunde) und werden an die echte Aufnahme angepasst.'}"]
    p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'hallenbad.md'); m=open(p,encoding='utf8').read()
    for name,inh in dict(TABELLE=tab,ZEICHEN=z,LAENGE=l,DIALOG=D).items():
        m=re.sub(rf'(<!--{name}-->).*?(<!--/{name}-->)',lambda x:x[1]+'\n'+'\n'.join(inh)+'\n'+x[2],m,flags=re.S)
    for h,L in H.items(): m=re.sub(rf'(<!--H{h}-->).*?(<!--/H{h}-->)',lambda x:x[1]+', '.join(L)+x[2],m)
    open(p,'w',encoding='utf8').write(m); print(l[0]); print('\n'.join(z)); print(H)
if __name__=='__main__': main()
