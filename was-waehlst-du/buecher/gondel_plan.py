"""Plan zu "40 Meter hoch: Der Retter klopft. Mach nicht auf!". Zählt Zeichen und Zeiten und schreibt die Tabellen in gondel.md neu.
Aufruf: python3 was-waehlst-du/buecher/gondel_plan.py
Zeitplan für den Film: … --json <build>/plan.json
Ohne gondel-zeiten.json sind die Satzlängen GESCHÄTZT (14,5 Zeichen je Sekunde + 0,25 s)."""
import json, os, re, sys
TEMPO, LUFT = 14.5, .25
DAUER = {}  # nur Längen, falls es keine Wortzeiten gibt: {('retter', 0): 1.42, ...}
# Echte Wortzeiten: gondel-zeiten.json neben dieser Datei (oder --zeiten <datei>). Je Satz { "dauer": Sekunden der Tondatei, "w": [[Wort, Anfang, Ende], ...] },
# Zeiten ab Beginn der Tondatei. Fehlende Sätze bleiben geschätzt. Aufbau und Prüfung: lies_zeiten().
ZEITEN = {}
# Einstellung: Vorlauf vor dem 1. Satz, Nachlauf, Größe, Zeilen (wer, Text, Regie, Überlappung), Bild, Hände/Körper, Gefühl, Geräusch
E = [
 (.35,.30,'halb',[('retter','Bergrettung! Mach die Tür auf!','ruft, gedämpft durchs Glas',0)],
  '**Bild 1:** beide Gesichter groß und ganz im Bild, dazwischen nur die Türscheibe. Links DU von der Seite, vor ihrem Mund eine deutliche Atemwolke, die unter seinem Gesicht bleibt. Rechts draußen der RETTER halb von vorn, Helm, Schnee im Bart. Vor seinem Mund ist nichts, das Glas bleibt klar **(H1)**.',
  'Er klopft mit den Knöcheln der linken Hand, sie ist der Kamera näher. Die rechte hält sich hinten an der Fensterkante fest. DU zuckt zurück, eine Hand an der gelben Haltestange, dort hängt der rote Türhebel.','DU erschrickt. Er freundlich und dringend','Drei harte Schläge auf Glas, Sturm draußen dumpf'),
 (.7,.5,'halb',[('du','Nicht aufmachen? Das ist doch die Bergrettung!','erschrocken, liest vor',0)],
  'Kamera schwenkt mit ihrem Blick zum Fenster gegenüber. Vier Meter weiter steht die andere Gondel, Licht an. Die FRAU drückt einen Zettel an ihr Fenster: **NICHT AUFMACHEN**. Über dem Zettel nur ihre Augen, neben ihr ist die Scheibe beschlagen **(H2)**. Unter dem Fenster auf der Gondelwand das Wasserzeichen, wie eine Gondelnummer. DUs Kopf steht am Anfang rechts vorn im Bild, dann fährt die Kamera an ihr vorbei zum Zettel.',
  'FRAU: beide Hände flach auf den Zettelrändern, Daumen vorn. DU dreht erst Augen, dann Kopf, dann Schultern.','DU verwirrt. Die FRAU starrt an DU vorbei zur Tür','Papier klatscht dumpf an Glas, Klopfen läuft weiter'),
 (1.2,1.0,'weit',[('du','Wir hängen vierzig Meter hoch. Seit zwanzig Minuten steht alles still.','leise, angespannt',0)],
'**Weltbild:** 1,9 s ruhig nah am Holzkreuz im Schnee: roter Helm, weißer Streifen, die 7 am Handy gut zu lesen **(H3)**. Dann die vereiste Leiter der Stütze hinauf und um sie herum. Die Stütze bleibt im Bild, bis die Gondeln auftauchen: Berge, Dorflichter im Tal, zwei kleine Gondeln über dem Abgrund. Der RETTER steht außen auf der Türschwelle, von ihm führt kein Seil nach oben **(H4)**.',
  'Beide Gondeln pendeln träge in derselben Bö. Seine Stiefel stehen ganz auf der schmalen Schwelle.','klein und verloren','Sturm voll und offen, Stahlseil singt, Kabine ächzt'),
 (.5,.3,'halb',[('du','Jonas? Nicht einschlafen!','liebevoll, drängend',0),('jonas','Mir ist gar nicht mehr kalt.','schläfrig, kaum hörbar',-.25)],
  'Innen: JONAS sitzt zusammengesunken auf der Bank, nasse Mütze, Reif an der Jacke, ihre Winterjacke liegt über ihm. Schwache kleine Atemwolken. Die Kamera sieht ihm ins Gesicht: blaue Lippen, Schatten unter den müden Augen. DU hockt links neben ihm, sie selbst nur in Pulli und Schürze.',
  'DU reibt mit beiden Händen seinen Oberarm. Seine Hände liegen schlaff im Schoß.','DU voller Sorge. JONAS lächelt bei „nicht mehr kalt“ klein und müde, das macht Angst','Stoff reibt, Zähneklappern nur bei DU. **Ab hier Herzrasen**'),
 (.35,.5,'nah',[('retter','Dein Bruder muss hier raus. Sofort.','ruhig, bestimmt',0)],
  'RETTER nah hinter der Scheibe, Helm rot mit weißem Streifen und einer **7 (H3)**. Schneeflocken liegen auf Wange und Wimpern und schmelzen nicht **(H5)**. Wo seine nackte Hand das Glas berührt, wachsen Eisblumen **(H6)**.',
  'Rechte Handfläche flach auf dem Glas, fünf Finger, Kuppen aufgedrückt. Kein Handschuh.','besorgt, aber die Augen bleiben ruhig','Eis knistert ganz fein'),
 (.9,.5,'weit',[('du','Der Notruf ist tot. Mein Handy auch.','gehetzt',0)],
  'Kabine von der vorderen Bank aus: DU steht an der hinteren Wand, rechts sitzt JONAS. Der RETTER ist hier nicht im Bild. An der Wand das alte Plakat „Hüttenabend“, darunter die Notruf-Taste, dunkel. Auf dem Boden Schneeschaufel, Thermosflasche, eine Pfütze mit Eisrand.',
  'DU drückt die Taste mit dem Daumen, zweimal, nichts. Dann dreht sie sich um und hält in der linken Hand das Handy mit schwarzem Bildschirm hoch.','DU hektisch, sucht einen Ausweg','Taste klickt leer, Kabine knarrt'),
 (.5,.35,'halb',[('du','Warum hält die Frau dann den Zettel hoch?','misstrauisch',0)],
  'DU steht, von vorn. Die Tür ist links außerhalb des Bildes, das Fenster rechts. Hinter ihr JONAS auf der Bank. An der Wand ein altes Plakat „Hüttenabend“.',
  'Eine Hand liegt auf der Brust, mit der anderen zeigt sie offen zum Fenster.','DU schwankt zwischen beiden','Schritte auf Metallboden, Gondel knarrt'),
 (.15,.2,'nah',[('retter','Frag sie doch, wer die Bahn angehalten hat.','leise, fast freundlich',0)],
  'RETTER schräg durchs Glas, sein Blick geht an DU vorbei zur anderen Gondel. Sein Mund ist nah an der Scheibe, sie bleibt klar **(H1)**.',
  'Er nickt langsam hinüber. Die linke Hand bleibt an der Halterung.','sicher, ein Lächeln nur mit dem Mund','sein Satz, Sturm dahinter'),
 (1.0,.4,'halb',[('du','Waren Sie das? Haben Sie uns angehalten?','laut, ungläubig',0)],
  'Blick durchs Fenster auf die FRAU, halb. Der Zettel ist unten. In ihrer Hand ein **Funkgerät**, der Daumen auf der Taste. An ihrer Gondel hängt ein Schild **GESPERRT**. Auf ihrer Jacke dasselbe Bergbahn-Zeichen wie an der Wand deiner Gondel **(H7)**.',
  'Aus DUs Augen gesehen. Die FRAU schaut her und lässt das Funkgerät schnell sinken.','DU wütend und ängstlich','Funk rauscht ganz fern'),
 (1.8,.7,'nah',[('du','Sie nickt.','tonlos',0)],
  'FRAU nah: Sie sieht DU zum ersten Mal an, die Augen glänzen. Dann nickt sie, langsam. Ihr Atem beschlägt das Glas **(H2)**.',
  'Eine Hand liegt auf der Brust.','Schuld, keine Erklärung','Alles wird leiser, nur Herz und Wind'),
 (.5,.8,'weit',[('retter','Vor zwölf Jahren ist hier einer abgestürzt. Wegen ihr.','leise, bitter',0)],
  'Blick an seiner Schulter vorbei steil nach unten: seine Stiefel auf der Schwelle, darunter vierzig Meter Schneetreiben, ganz unten am Fuß der Stütze ein roter Lichtfleck, das Grablicht am Kreuz. Dann fliegt die Kamera vorn um die Gondel zur FRAU: Sie presst die Hand vor den Mund.',
  'Er schaut nicht hinunter. Er schaut nur zu ihr.','zum ersten Mal ist etwas Echtes in seinem Gesicht','Wind zieht nach unten weg, tiefer Ton beginnt'),
 (2.4,1.2,'weit',[],
  '**Außen, weit von der Seite:** Der RETTER hängt an der Tür, unter ihm vierzig Meter Luft. Er verlagert sein Gewicht nach hinten. Genau dabei rutscht die Gondel rund einen Meter das Seil hinunter und stoppt hart **(H8)**. Kamera, Leuchte und Kabine schwingen nach, Schnee fällt vom Dach. An seinem Gurt baumelt ein leerer Karabiner **(H4)**. Tief im Tal zwei winzige Lichter, die den Hang heraufkriechen.',
  'Seine Knie federn mit, die Hand lässt nicht los. Drinnen fällt DU gegen die Bank.','–','**Ruck:** Metall kreischt, dumpfer Schlag, Scheiben klirren'),
 (.3,.3,'halb',[('retter','Die Klemme rutscht! Zieh den roten Hebel!','laut, drängend',0)],
  'Innen, von vorn: DU rappelt sich hoch. Neben der Tür an der gelben Stange der rote Hebel, darauf „TÜR, NUR AUF ANWEISUNG“. Gegenüber steht die andere Gondel jetzt ein Stück höher.',
  'DU zieht sich an der Haltestange hoch, schaut zuerst zu JONAS, dann zum Hebel.','Panik','Kabine schwingt nach, Hebel klappert'),
 (.2,.7,'halb',[('du','Machen Sie doch von außen auf!','fordernd',0),('retter','Das geht nur von innen.','einen Tick zu schnell',-.3)],
'Von innen durch die Scheibe, von vorn: sein Gesicht, seine Hand und links daneben außen der Griff **ÖFFNEN**, blank und ohne Eis, alles zusammen im Bild. Er sieht rund eine Sekunde zum Griff, nimmt die Hand weg und fasst ihn nicht an **(H9)**. Der Griff bleibt die ganze Einstellung groß im Bild, der Untertitel liegt tief darunter.',
  'Seine rechte Hand rückt ein Stück vom Griff weg.','Er wird kurz nervös, dann lächelt er weiter','Klopfen setzt wieder ein, langsamer'),
 (1.8,.7,'halb',[('du','Kommt in zehn Minuten? Wer denn?','verzweifelt',0)],
  'Beide Fäuste schlagen gegen das Fenster gegenüber, dann hält die FRAU einen zweiten Zettel hoch: **HILFE KOMMT IN 10 MINUTEN**. Auf deinem Fenster wächst das Eis von den Rändern nach innen und liegt genau über dem ersten Wort. Zu lesen ist nur „… KOMMT IN 10 MINUTEN“. Unter dem Eis ahnt man das **H**, den Rest kaum.',
  'DU wischt mit dem Ärmel über das Glas. Das Eis ist innen, sie reibt es nur dünner.','DU den Tränen nah','Fäuste auf Glas, weit weg. Ärmel reibt auf Eis'),
 (.2,.4,'nah',[('retter','So lange hält er nicht durch. Lass mich rein, und in fünf Minuten liegt er im Warmen.','sanft',0)],
  'RETTER nah, sein Blick geht hinunter zu JONAS. Die Eisblumen reichen jetzt über die halbe Türscheibe **(H6)**.',
  'Er klopft nur noch mit einem Finger, im Takt ihres Herzschlags.','sanft, das macht Angst','ein Finger tippt auf Glas, Herz im selben Takt'),
 (.8,1.6,'halb',[('du','Jonas? Jonas! Mach die Augen auf!','Stimme bricht',0)],
  'DU hockt neben JONAS, die Kamera sieht sein Gesicht von vorn. Seine Augen fallen zu, sein Kopf rutscht zur Seite. Seine Atemwolke ist winzig, aber noch da.',
  'DU fängt seinen Kopf mit der flachen Hand an der Wange, die andere hält seinen Arm.','nackte Angst, eine Träne löst sich und fällt','Herz sehr laut, sein flacher Atem'),
 (2.6,.8,'weit',[],
  '**Außen, schräg von vorn:** links groß deine Gondel mit dem RETTER auf der Schwelle, rechts dahinter die andere, dort schlägt die FRAU gegen ihr Fenster. Darunter Tannen und Abgrund. Die zweite Rutschbewegung: ein kurzer Ruck.',
  'DU steht auf und geht zwei Schritte zur Tür.','–','Sturm heult auf, Metall ruckt, Geigen steigen'),
 (.3,.3,'halb',[('du','Jonas erfriert mir hier. Und einer von den beiden lügt.','flüstert, hastig',0)],
  'Von außen durch die Türscheibe: vorn links der RETTER im Profil, sein Blick hängt an ihrer Hand. Drinnen DU von vorn, verzweifelt, ihre Atemwolke im Licht, hinter ihr JONAS. Rechts die Hand am roten Hebel. Der Untertitel steht oben, damit Hand, Hebel und Wasserzeichen frei bleiben. Die FRAU ist hier nicht zu sehen, sie kommt in E20 wieder.',
  'Sie legt die Finger um den roten Hebel. Sie zieht noch nicht.','zerrissen','Metall klickt am Hebel, Herz, Geigen'),
 (.25,1.7,'weit',[('du','Mach ich A und öffne die Tür? Oder B, und wir warten und frieren weiter? Schreib es, schnell!','flüstert, drängend',0)],
'**Die Wahl.** Blick quer durch die Kabine, von der Fensterseite: links DU mit der Hand am Hebel, hinter ihr an der Tür der RETTER, rechts JONAS. Bei „A“ näher zu Hebel und Tür, bei „B“ Schnitt auf JONAS, hinter ihm am Fenster die FRAU mit dem Zettel. Dann wieder weit. Kleine Schrift „A Tür auf“ links, „B Tür zu“ rechts.',
  'Sie hat sich zur Kabine umgedreht und umgegriffen: Hier liegt die rechte Hand am Hebel, in E19 und E21 die linke. Er bewegt sich einen Fingerbreit, dann hält sie inne.','sie weiß es nicht','Herz rast, Klopfen wird schneller, ein Ton steigt an'),
 (2.6,0,'halb',[],
  'Das Licht bleibt an. Eine Böe drückt Schnee gegen alle Scheiben, alles draußen wird weiß, auch sein Gesicht verschwindet darin. Das Klopfen hört auf. Der Schnee rutscht an der Türscheibe herunter: **Dort steht niemand mehr.** Nur der Abdruck seiner Hand im Eis.',
  'DU beugt sich langsam zur Türscheibe vor, die Hand noch am Hebel. Die Gondel schwingt aus.','hofft kurz, atmet aus. Ihre Wolke steht im Licht','Böe wie eine Wand, dann Klopfen **weg**. 1,5 s fast still: nur ihr Atem, Schnee rutscht über Glas'),
 (1.4,.1,'nah',[],
  '**Stärkster Schreck.** Schlag hinter ihr. Aus DUs Augen, sie fährt herum: Zuerst schlagen nur seine Hände aus dem Dunkel ans andere Fenster, die Scheibe bebt, Eissplitter springen weg. In fünf Bildern ist sein Gesicht da, die Stirn fast am Glas, die Augen weit und still, Licht von unten. Er lächelt nur mit dem Mund. Links hinter ihm hängt hell die andere Gondel, die FRAU hält sich dort die Hand vor den Mund. Drumherum ist es dunkel.',
  'Beide Hände flach am Glas, unten nur angeschnitten. Das Bild zuckt mit DU zurück, danach ist alles still.','DU schreit kurz auf. Er ist ganz ruhig','Faustschlag aufs Glas, Schreckschlag, Geigen, verzerrter Schrei übereinander'),
 (.4,.9,'nah',[('retter','Dir ist doch auch kalt. Mach die Tür auf.','sehr leise, freundlich, ganz nah',0)],
  'Gleiche Einstellung läuft weiter, Kamera fährt langsam heran. Eis wächst unter seinen Händen zu, Schnee liegt auf seinen offenen Augenlidern **(H5)**. Er blinzelt nicht, das Lächeln geht langsam weg. Unter dem Kinn „A oder B?“. Schluss im Bild, kein Schwarz.',
  'Er blinzelt nicht.','freundlich, falsch','Eis knistert, sein Satz. Dann ein einzelnes Klopfen, wie am Anfang'),
]
NAMEN = {'du':'DU','retter':'RETTER','jonas':'JONAS'}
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
def zeit(s): return f"{int(s//60)}:{s%60:04.1f}".replace('.',',')
def main():
    g=sys.argv; z=g[g.index('--zeiten')+1] if '--zeiten' in g else os.path.join(os.path.dirname(os.path.abspath(__file__)),'gondel-zeiten.json')
    if '--zeiten' in g or os.path.exists(z): offen=lies_zeiten(z); print(f'Echte Wortzeiten: {len(ZEITEN)} Sätze'+(f', noch geschätzt: {", ".join(offen)}' if offen else ', vollständig'),file=sys.stderr)
    SZ=[]; ZL={}; t=0; n={}; gr={}; voll={}; T=[]; H={}; D=[]; text=[]
    for k,(vor,nach,g,Z,bild,hand,gef,ton) in enumerate(E,1):
        a=t; t+=vor; sp=[]
        for w,s,regie,ueb in Z:
            i=n.get(w,0); n[w]=i+1; voll.setdefault(w,[]).append((s,regie))
            t-=ueb; b=t; t+=laenge(w,i,s); ZL[f'{w}{i}']=dict(wer=w,text=s,sz=k,a=round(b,3),b=round(t,3),w=[dict(t=x,a=round(b+p,3),b=round(b+q,3)) for x,p,q in ZEITEN[f'{w}{i}']['w']] if f'{w}{i}' in ZEITEN else woerter(s,b+.05,t-.12)); sp.append(f"**{NAMEN[w]}** ({regie}): {s}")
            D.append(f"- {zeit(b)} **{NAMEN[w]}** ({regie}): {s}")
        t+=nach; SZ.append([k,round(a,3),round(t,3)]); gr[g]=gr.get(g,0)+t-a
        for h in re.findall(r'\(H(\d)\)',bild): H.setdefault(int(h),[]).append(f"{zeit(a)} (E{k})")
        T.append(f"| {k} | {zeit(a)}–{zeit(t)} | {g} | {bild} | {hand} | {gef} | {ton} | {'<br>'.join(sp) or '–'} |")
    if '--json' in sys.argv: json.dump(dict(fps=30,dauer=round(t,3),szenen=SZ,zeilen=ZL),open(sys.argv[sys.argv.index('--json')+1],'w')); return
    tab=["| Nr. | Zeit | Größe | Bild | Hände, Körper | Gefühl | Geräusch | Text |","|---|---|---|---|---|---|---|---|"]+T
    ges=sum(len(s) for L in voll.values() for s,_ in L)
    z=["| Rolle | Sätze (Einstellungen mit Text) | Zeichen |","|---|---|---|"]+[f"| {NAMEN[w]} | {len(L)} | {sum(len(s) for s,_ in L)} |" for w,L in voll.items()]+[f"| **zusammen** | {sum(map(len,voll.values()))} | **{ges}** |"]
    z+=["",f"Gezählt per Programm, mit Leerzeichen und Satzzeichen, ohne Namen und ohne Regie-Wörter. Dazu kommen beim Aufnehmen kurze Regie-Angaben und Pausen."]
    l=[f"Länge {'mit echten Wortzeiten' if len(ZEITEN)==sum(map(len,voll.values())) else 'geschätzt'}: **{zeit(t)}**. Davon weit {gr['weit']/t:.0%}, halb {gr['halb']/t:.0%}, nah {gr['nah']/t:.0%}.{'' if ZEITEN else ' Satzlängen sind geschätzt (14,5 Zeichen je Sekunde) und werden an die echte Aufnahme angepasst.'}"]
    p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'gondel.md'); m=open(p,encoding='utf8').read()
    for name,inh in dict(TABELLE=tab,ZEICHEN=z,LAENGE=l,DIALOG=D).items():
        m=re.sub(rf'(<!--{name}-->).*?(<!--/{name}-->)',lambda x:x[1]+'\n'+'\n'.join(inh)+'\n'+x[2],m,flags=re.S)
    for h,L in H.items(): m=re.sub(rf'(<!--H{h}-->).*?(<!--/H{h}-->)',lambda x:x[1]+', '.join(L)+x[2],m)
    open(p,'w',encoding='utf8').write(m); print(l[0]); print('\n'.join(z)); print(H)
if __name__=='__main__': main()
