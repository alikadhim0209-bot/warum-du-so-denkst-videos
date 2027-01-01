"""Plan zu "Fuß NICHT auf den Boden!" (Horror Stories, Kennwort supermarkt). Zählt Zeichen und Zeiten und schreibt die Tabellen in k1-supermarkt.md neu.
Aufruf: python3 horror-figuren/buecher/k1_supermarkt_plan.py   |   Zeitplan für den Film: … --json <build>/plan.json
Ohne k1-supermarkt-zeiten.json sind die Satzlängen GESCHÄTZT (14,5 Zeichen je Sekunde + 0,25 s)."""
import json, os, re, sys
TEMPO, LUFT = 14.5, .25
DAUER = {}
ZEITEN = {}
# Einstellung: Vorlauf, Nachlauf, Größe, Zeilen (wer, Text, Regie, Überlappung; negativ = Pause davor), Bild, Hände/Körper, Gefühl, Geräusch
E = [
 (.05,.15,'halb',[('birte','Fuß hoch! Nicht auf den Boden!','gepresst, panisch',0)],
  '**Bild 1.** Deine Augen: Du rutschst gerade von der Info-Theke, dein Schuh hängt eine Handbreit über den Fliesen. Gegenüber auf dem Kassenband sitzt Birte, ihr Gesicht groß, und streckt dir die flache Hand entgegen. Nacht, nur Kasse 4 hat Licht. Haken-Schrift 1,9 s: **„ES SPÜRT DEINE SCHRITTE“**.',
  'Birtes rechte Hand gespreizt: Halt! Dein Fuß stoppt in der Luft und zittert.','Panik, aber sie schreit nicht, sie presst es heraus','Setzt sofort ein: ihr Ruf, Folie knistert irgendwo'),
 (.05,.35,'halb',[('birte','Rauf auf die Theke, sofort!','zischt',0)],
  'Blick an dir herunter: Du ziehst das Bein hoch, der Schuh landet auf der Theke, direkt hinter dem Preisschild (Wasserzeichen). Unten auf den Fliesen stehen **einzelne Schuhe, sieben Stück, keiner passt zum anderen (H1)**.',
  'Beide Hände unter dem Knie, sie heben das Bein mit.','hastig','Schuh auf Holz, dein Atem'),
 (.55,.15,'weit',[('du','Da hinten kriecht etwas.','flüstert',0)],
  'Gang 4, lang und dunkel, eine Röhre flackert. **Etwas kriecht auf allen vieren auf uns zu: viel zu lange Arme, der ganze Körper in Folie eingeschweißt**, über dem Kopf zusammengedreht wie ein Beutel, hinten schleift ein Rest Folie über die Fliesen.',
  'Hände und Füße setzen flach auf, kein Rutschen.','–','nasse Handflächen auf Fliesen, Folie knistert bei jedem Schritt'),
 (.1,.5,'nah',[('birte','Es ist blind. Aber es spürt jeden Schritt.','leise, schnell',0)],
  'Ganz unten am Boden: Eine Hand legt sich flach neben einen einzelnen Schuh. Dann kommt der Kopf herunter und legt die Wange an die Fliesen. **Keine Augen, nur glatte Haut unter Folie.** Wo der Mund ist, saugt sich die Folie ein und bläht sich wieder.',
  'Finger spreizen sich und drücken sich platt.','lauernd','Folie saugt sich an, pfft, saugt sich an. Tiefer Ton'),
 (.1,.2,'halb',[('birte','Ich sitz auf dem Kassenband fest. Pass auf.','flüstert, atemlos',0)],
  'Birte auf dem Band, neben ihr die Einkaufstüte (Wasserzeichen). Sie greift eine Dose und holt aus. Hinter ihr leuchtet die Kassennummer 4.',
  'Dose richtig umgriffen, Daumen gegenüber.','hellwach, müde Augen','Blech schabt auf dem Band'),
 (.1,.35,'nah',[('birte','Dosen hält es für Schritte.','fast stolz',0)],
  'Kamera rollt dicht über den Fliesen mit der Dose mit. Dahinter, unscharf und groß, hebt das Wesen den Kopf.',
  '–','–','Dose rollt, jede Fuge klackt wie ein Schritt'),
 (.0,1.35,'weit',[],
  '**1. Schreck:** Es schießt los. Viel zu schnell, vier Griffe, dann liegt es auf der Dose und drückt sie platt.',
  'Beide Hände schlagen übereinander auf die Dose.','–','kurz Stille, dann Klatschen auf Fliesen, **Blech kracht zusammen**'),
 (.1,.2,'nah',[('birte','Jetzt hast du fünf Sekunden. Zähl mit!','schnell, sicher',0)],
  'Birtes Gesicht groß, daneben ihre fünf Finger. Tiefe Ringe unter den Augen. Sie zeigt auf den Boden vor dir.',
  'Fünf Finger gespreizt, neben dem Gesicht, nicht davor.','Hoffnung, zu sicher','Dose knirscht weiter weg'),
 (.1,.3,'halb',[('du','Eins.','leise, zittrig',0),('du','Zwei.','leise',-.45),('du','Drei.','leiser',-.45)],
  'Deine Augen: Der Schuh geht langsam nach unten, zwanzig, zehn, fünf Zentimeter. Weiter hinten kniet es seitlich über der Dose, das Gesicht von uns weg. Große Zahl im Bild zählt mit.',
  'Linke Hand hält sich an der Thekenkante.','Mut, der kippt','Herzschlag im Takt der Zahlen'),
 (.1,.3,'nah',[('du','Vier.','haucht',0)],
  'Die Sohle über der Fliese, nur noch zwei Finger breit. Dahinter hört es auf zu kauen. Es wird ganz still.',
  'Der Fuß steht in der Luft still.','–','**alles weg, auch das Herz**'),
 (.25,.85,'weit',[('du','Fünf.','ohne Stimme',0)],
  'Von schräg oben hinter der Schulter: Der Körper bleibt liegen. **Nur der Kopf dreht sich um, ganz herum, bis das Gesicht unter der Folie zu uns zeigt.** Der Mund geht auf, die Folie spannt sich darüber.',
  '–','–','Folie dreht sich zu, knirscht wie beim Auswringen'),
 (.0,.95,'nah',[],
  '**2. Schreck, das Titelbild:** Seitlich am Boden. Der Schuh zuckt hoch, und genau dort **klatscht die lange Hand auf die Fliesen**. Die Finger schließen sich um Luft.',
  'Hand flach, dann Faust. Eine Handbreit unter der Sohle.','–','**Schlag auf Fliesen**, Folie reißt an der Kante, dein Keuchen'),
 (.15,.15,'nah',[('du','Das waren keine fünf!','außer Atem',0),('birte','Es wird jeden Tag schneller.','tonlos',-.15)],
  'Birte, klein und ganz ruhig. Sie schaut nicht überrascht.',
  'Hände liegen auf dem Knie.','sie wusste es','Folie schleift unter der Theke vorbei'),
 (.05,.1,'halb',[('du','Wie lange sitzt du schon hier?','flüstert',0),('birte','Seit Dienstag.','müde',-.1)],
  'Blick auf die Kasse neben ihr: An der Blende sind Striche eingeritzt, **sieben Stück (H2)**. Die Anzeige zeigt **FREITAG 21:47**.',
  '–','schämt sich','Kassenanzeige summt'),
 (.1,.25,'nah',[('du','Heute ist Freitag.','begreift',0)],
  'Ihr Gesicht, ganz nah. Augenringe, rissige Lippen, das Namensschild.',
  '–','Tränen stehen, fallen nicht','ihr Atem'),
 (.05,.35,'nah',[('birte','Mein Fuß klemmt.','beißt die Zähne zusammen',0)],
  'Am Ende des Bandes steckt ihre Schuhspitze unter der Haube der Rolle fest. **Um ihren Knöchel liegt schon eine Lage Folie (H3)**, glatt und frisch.',
  'Sie ruckt mit dem Bein. Es gibt nicht nach.','Schmerz','Gummi quietscht'),
 (.15,.3,'halb',[('birte','Unter deiner Theke ist ein roter Hebel.','zeigt hin',0)],
  'Du beugst dich über die Kante. Unten an der Theke ein roter Hebel, darüber ein kleines Schild: **BAND + TÜR · 5 SEK.** Direkt darunter liegt es auf dem Rücken, der Arm tastet am Sockel entlang. **Unter der Folie klemmt ein Namensschild: MARKTLEITER (H4).**',
  'Deine Hand geht hin und zuckt zurück.','–','es atmet durch Folie, direkt unter dir'),
 (.05,.35,'nah',[('birte','Er löst das Band und die Tür. Aber die Zeit reicht nur für einen.','flüstert, sieht weg',0)],
  'Birtes Gesicht. Beim letzten Wort schaut sie nicht mehr zu dir.',
  'Ein Finger.','gibt sich selbst auf','tiefer Ton steigt'),
 (.95,.25,'weit',[('lotte','Mama?','dumpf hinter Glas',0)],
  '**Klopf, klopf, klopf.** Der Kopf des Wesens fährt hoch. Hinter ihm die Glastür, draußen Regen und Laternenlicht: **ein kleines Mädchen im gelben Regenmantel**, die Hand an der Scheibe.',
  'Kleine Faust klopft, der Knöchel berührt das Glas.','neugierig, allein','**drei Schläge auf Glas** in die Stille, Regen'),
 (.0,.15,'nah',[('birte','Lotte! Nicht reinkommen!','bricht auf, schreit',0)],
  'Birte reißt die Augen auf und wirft sich nach vorn, der Fuß hält sie fest.',
  'Ein Arm ausgestreckt zur Tür.','reine Panik','Band quietscht, ihre Stimme bricht'),
 (.1,.2,'halb',[('du','Ihre Tochter. Sie kennt die Regel nicht.','entsetzt',0)],
  'Durch die nasse Scheibe: Lotte, gelbe Kapuze, sucht uns mit den Augen. Sie versteht nichts und legt die Hand an den Türgriff. Ihr passiert nichts.',
  'Hand liegt am Griff, zieht nicht.','freut sich, weil sie Mama sieht','Regen dicht, drinnen dumpf'),
 (.1,.2,'weit',[('du','A: Ich lauf zur Tür und halte die Kleine auf.','gehetzt',0)],
  'Der Weg von der Theke zur Glastür, fünf Meter Fliesen. Vorn rechts kriecht es flach, von der Schulter aus gesehen, Kopf zur Tür. Lotte bleibt klar zu sehen. Schrift **A · ZUR TÜR**.',
  '–','–','Hände auf Fliesen, langsam'),
 (.05,.2,'halb',[('du','B: Ich zieh den Hebel und befreie ihre Mutter.','gehetzt',0)],
  'Deine Hand über dem roten Hebel, davor der lange Arm auf den Fliesen. Schrift **B · HEBEL**.',
  'Finger gehen auf, berühren den Hebel noch nicht.','–','Folie spannt sich'),
 (.1,.35,'nah',[('birte','Entscheide dich! Fünf.','zählt, weint fast',0)],
  'Birtes Gesicht groß. Oben steht „A oder B?“, darunter die große Zahl. Ab hier bei jeder Zahl ein neues Bild.',
  'Beide Hände vor der Brust verkrampft.','Tränen laufen','Herz schlägt auf jede Zahl'),
 (.05,.45,'nah',[('birte','Vier.','flüstert',0)],
  'Lottes Hand am Türgriff, Regen läuft über die Scheibe. Der Griff bewegt sich nicht.','Kleine Finger um den Griff.','–','Regen dumpf'),
 (.05,.45,'nah',[('birte','Drei.','flüstert',0)],
  'Dein Schuh über den Fliesen, dahinter ganz klein die Glastür mit dem gelben Mantel.','Der Fuß zittert.','–','Herz schneller'),
 (.05,.6,'nah',[('birte','Zwei.','nur noch Atem',0)],
  '**Das Gesicht unter der Folie**, ganz nah, Kopf schief. Es lauscht. Der Mund saugt die Folie langsam ein.','–','–','**alles still**, nur die Folie'),
 (.0,1.7,'nah',[],
  '**Eins. Stärkster Schreck:** Es steht vor der Theke, auf einmal hoch aufgerichtet, das Gesicht direkt vor deinem. Der Mund geht weit auf, die Folie spannt, weiß, **und reißt**. Beide Hände schlagen links und rechts auf die Theke. Ende mitten in der Bewegung.',
  'Hände schlagen auf die Kante, Finger krallen sich fest.','–','**der lauteste Moment:** Folie reißt, Schlag, verzerrter Schrei, harter Schnitt'),
]
NAMEN = {'du':'DU','birte':'BIRTE','lotte':'LOTTE'}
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
def main():
    g=sys.argv; z=g[g.index('--zeiten')+1] if '--zeiten' in g else os.path.join(os.path.dirname(os.path.abspath(__file__)),'k1-supermarkt-zeiten.json')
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
    p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'k1-supermarkt.md'); m=open(p,encoding='utf8').read()
    for name,inh in dict(TABELLE=tab,ZEICHEN=z,LAENGE=l,DIALOG=D).items():
        m=re.sub(rf'(<!--{name}-->).*?(<!--/{name}-->)',lambda x:x[1]+'\n'+'\n'.join(inh)+'\n'+x[2],m,flags=re.S)
    for h,L in H.items(): m=re.sub(rf'(<!--H{h}-->).*?(<!--/H{h}-->)',lambda x:x[1]+', '.join(L)+x[2],m)
    open(p,'w',encoding='utf8').write(m); print(l[0]); print('\n'.join(z)); print(H)
if __name__=='__main__': main()
