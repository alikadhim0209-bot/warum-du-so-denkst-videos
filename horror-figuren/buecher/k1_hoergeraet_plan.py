"""Plan zu "Das Hörgerät ist aus. Wer flüstert da?" (Horror Stories, Kennwort hoergeraet). Zählt Zeichen und Zeiten und schreibt die Tabellen in k1-hoergeraet.md neu.
Aufruf: python3 horror-figuren/buecher/k1_hoergeraet_plan.py
Zeitplan für den Film: … --json <build>/plan.json
Ohne k1-hoergeraet-zeiten.json sind die Satzlängen GESCHÄTZT (14,5 Zeichen je Sekunde + 0,25 s)."""
import json, os, re, sys
TEMPO, LUFT = 14.5, .25   # geflüstert wird langsamer (FLUEST)
FLUEST = {'a':1.2,'b':1.2}
DAUER = {}
ZEITEN = {}  # echte Wortzeiten: k1-hoergeraet-zeiten.json, Aufbau wie gondel-zeiten-beispiel.json
# Einstellung: Vorlauf, Nachlauf, Größe, Zeilen (wer, Text, Regie, Überlappung; negativ = Pause davor), Tafel, Bild, Hände/Körper, Gefühl, Umgebung im Bild, Geräusch
E = [
 (.10,.55,'nah',[('aydin','Wer flüstert da?','sofort, leise, hellwach, er hebt die Hand',0)],'DAS GERÄT IST AUS',
  '**Bild 1.** Herr Aydın ganz nah. Ihre Finger schieben ihm gerade ein kleines Hörgerät hinter das Ohr. Seine Augen gehen zur Seite, er hebt die Hand: still.',
  'Ihre linke Hand an seinem rechten Ohr, mit Arm im Bild. Seine linke Hand geht hoch.','hellwach','die Lampe pendelt ein wenig','**Regen ganz leise, ein Hauch Flüstern, dann seine Stimme**'),
 (.15,.40,'nah',[('sie','Niemand. Das ist noch gar nicht an.','freundlich, kurzes Lächeln',0)],'–',
  'Die Akustikerin von vorn, kurze blaue Haare, heller Kittel. Sie lächelt ihn an, dann wird das Lächeln kleiner, weil er weiter lauscht.',
  'Ihre Hand kommt von seinem Ohr zurück.','freundlich, dann unsicher','Regen läuft an der Scheibe','Regen'),
 (.20,.55,'nah',[('sie','Die Batterie liegt noch hier.','zeigt darauf, sachlich',0)],'–',
  '**Die Schachtel auf dem Tisch, von oben.** Zwei Mulden: RECHTS ist leer, in LINKS liegt das zweite Gerät. Daneben zwei Batterien, noch eingepackt. **Zwei Geräte, von Anfang an (H1).**',
  'Ihr Zeigefinger tippt neben die Batterien.','–','Wasserzeichen groß auf dem Deckel','Fingernagel auf Pappe'),
 (.50,.55,'weit',[('a','Sie trägt ihre Kette nicht.','geflüstert, ganz nah',0),('b','Seit heute Morgen.','geflüstert, tiefer',-.20),('aydin','Zwei Stimmen. Ganz nah.','leise',-.25)],'–',
  '**Weltbild:** der kleine Laden am Abend. Tisch, zwei Stühle, die Lampe darüber, hinten die Wand voller Ohrmodelle. **Alle Ohren schauen noch zur Seite, weg von den beiden (H2).**',
  'Er hält die Hand noch oben, sie sitzt still.','er lauscht, sie schaut ihn an','Regen am Fenster, Lampe pendelt','**zwei Flüsterstimmen, eine links, eine rechts**'),
 (.20,.45,'nah',[('aydin','Sie sagen: Ihre Kette ist weg. Seit heute Morgen.','er spricht ihr nach, was er hört',0)],'–',
  'Sein Gesicht, näher. Er hört zu und gibt es ihr Stück für Stück weiter.',
  'Zwei Finger tippen an den eigenen Hals.','ernst, genau','Regentropfen hinter ihm','Regen leiser'),
 (.55,.55,'nah',[('sie','Woher wissen Sie das?','ihr bleibt die Luft weg',0)],'–',
  'Ihr Gesicht. Das Lächeln ist weg. **Sie fasst sich an den Hals, genau dort, wo die Kette fehlt (H3).**',
  'Ihre rechte Hand sucht am Hals und findet nichts.','erschrocken','hinter ihr wandern zwei Ohren ein Stück','Regen, Herz setzt leise ein'),
 (.15,.50,'halb',[('aydin','Nicht ich. Die.','ganz ruhig, zeigt neben sich in die Luft',0)],'–',
  'Beide am Tisch, von schräg vorn. Er zeigt langsam zwischen sich und sie. Da ist nichts.',
  'Seine linke Hand zeigt in die leere Luft.','er ruhig, sie schaut hin','Lampe pendelt','tiefer Ton'),
 (.35,.40,'nah',[('b','Und heute schließt sie allein ab.','geflüstert, zufrieden',0),('aydin','Sie schließen heute allein ab.','leise, es tut ihm leid',-.20)],'–',
  'Er hört es, schließt kurz die Augen und sagt es ihr.',
  '–','besorgt','Lampenlicht wandert auf seinem Gesicht','Flüstern von rechts'),
 (.50,.45,'nah',[('sie','Das habe ich keinem gesagt.','fast ohne Stimme',0)],'–',
  '**Der Blick zur Tür:** Sie dreht den Kopf. Hinter ihr die Glastür, das Schild, draußen ist es dunkel. Dann schaut sie wieder zu ihm.',
  'Ihre Hand hält den Kragen zu.','Angst','Regen an der Tür','Regen, Herz'),
 (.60,.70,'nah',[('a','Den Alten oder die Junge?','geflüstert, wie beim Einkaufen',0)],'–',
  '**Nur seine Augen, das ganze Bild breit.** Sie gehen nach links, nach rechts und bleiben stehen. Er hat es verstanden.',
  '–','er begreift','kleine Lampe spiegelt sich im Auge','**alles weg, nur das Flüstern**'),
 (.15,.45,'nah',[('aydin','Die reden nicht mit mir. Die suchen aus.','leise, Wort für Wort',0)],'–',
  'Sein Gesicht. Er beugt sich zu ihr vor und spricht so leise wie möglich.',
  'Seine rechte Hand liegt flach auf dem Tisch.','ernst','hinter ihm haben sich die Ohren weiter gedreht','tiefer Ton steigt'),
 (.15,.45,'nah',[('sie','Was suchen die aus?','sie will es nicht wissen',0),('aydin','Einen von uns.','aus dem Off, ganz ruhig',-.15)],'–',
  'Ihr Gesicht. Sie hört die Antwort, und ihre Augen werden groß.',
  '–','nackte Angst','Lampe flackert einmal','Herz'),
 (.55,1.35,'nah',[('b','Der Alte hört uns.','geflüstert, überrascht',0)],'–',
  '**1. Schreck.** Das Regenfenster, ganz nah. Nichts. Dann wächst innen auf der Scheibe ein Hauch, daneben sofort ein zweiter, auf Kopfhöhe. **Zwei beschlagene Flecken, innen (H4).** Da atmet jemand im Laden.',
  '–','–','der Hauch wächst, zieht sich zurück, wächst','**0,5 s Stille, dann ein tiefer Schlag auf den zweiten Fleck**'),
 (.25,.55,'nah',[('aydin','Meine Oma hat immer gesagt: Sie nehmen nur, wer sie hört.','langsam, **die Regel des Films**',0)],'SIE NEHMEN NUR, WER SIE HÖRT',
  'Sein Gesicht, sehr nah, warm von der Lampe. Der wichtigste Satz, groß zu lesen.',
  '–','er erinnert sich','Lampe wird ruhiger','**kein Geräusch unter dem Satz**'),
 (.20,.45,'halb',[('aydin','Im Dorf haben sie alle geholt. Nur mich nie. Ich höre schlecht.','ohne Stolz',0)],'–',
  'Beide am Tisch. Er tippt an das Gerät hinter seinem Ohr und merkt, was er gerade trägt.',
  'Zeigefinger der rechten Hand tippt an das Gerät.','erst ruhig, dann begreift er','Ohren hinten drehen sich weiter','Ton steigt'),
 (.35,1.95,'halb',[('a','Dann nehmen wir ihn.','geflüstert, entschieden',0)],'–',
  '**2. Schreck.** Ein Ruck: Sein Stuhl fährt mit ihm rückwärts, weg vom Tisch, auf die Wand mit den Ohren zu. Niemand zieht. Die Lampe schlägt aus.',
  'Seine Hände greifen nach der Tischkante und rutschen ab.','Schreck','Lampe schwingt, Licht springt','**Stuhlbeine kreischen, harter Schlag**'),
 (.10,1.25,'nah',[('sie','Raus damit!','ruft',0)],'–',
  'Sein Kopf von der Seite. Er greift hinter das Ohr und zieht das Gerät heraus.',
  'Daumen und Zeigefinger der rechten Hand ziehen das Gerät ab, der Arm ist im Bild.','Zähne zusammen','Licht flackert','ein Klick, **dann ist alles still**'),
 (.45,.40,'nah',[('aydin','Ich versteh Sie nicht, junge Frau!','laut und fröhlich, gespielt',0),('aydin','Sie müssen lauter reden!','noch fröhlicher, in die leere Luft',-.20)],'–',
  'Er sitzt kerzengerade vor der Ohrenwand und strahlt an ihr vorbei ins Leere. Nur an seinen Augen sieht man, dass er spielt.',
  'Er legt die Hand hinter das Ohr. Das Gerät steckt in der anderen Faust.','Strahlen, darunter Angst','Lampe schwingt aus','nur seine Stimme, sonst nichts'),
 (.55,1.1,'weit',[('b','Er hört uns nicht mehr.','geflüstert, enttäuscht',0),('a','Schade.','geflüstert',-.35)],'–',
  'Der ganze Laden. Beide sitzen still und atmen nicht. **Keiner der beiden hört das Flüstern, nur wir lesen es.**',
  'Beide Hände im Schoß, niemand bewegt sich.','sie lauschen ins Leere','Lampe kommt zur Ruhe, das Licht wird wieder warm','Flüstern, dann **1 s nichts**'),
 (.50,.50,'nah',[('aydin','Sehen Sie? Weg sind sie. Schlecht hören kann ich gut.','leise, er zwinkert',0)],'–',
  'Er wartet noch kurz. Dann zwinkert er ihr zu. Er hat gewonnen.',
  '–','Sieg, ein echtes Lächeln','warmes Licht','Regen kommt zurück'),
 (1.05,.45,'nah',[('sie','Die Dinger schicke ich zurück. Alle beide.','atmet aus, lacht fast',0)],'–',
  'Sie atmet aus und lacht zum ersten Mal wieder. Dann geht ihr Blick nach unten auf den Tisch.',
  'Ihre Hand liegt auf der Brust und sinkt dann herunter.','Erleichterung','hinter ihr stehen die Ohren still','Ausatmen, Regen'),
 (2.2,0,'nah',[],'–',
  '**Die Schachtel von oben.** RECHTS leer, LINKS liegt das zweite Gerät. Ihre Finger nehmen es heraus. Jetzt ist die Schachtel leer.',
  'Daumen und Zeigefinger der linken Hand heben das Gerät an.','–','Wasserzeichen auf dem Deckel','Pappe, kleines Klicken'),
 (2.9,0,'halb',[],'–',
  'Herr Aydın schaut auf das Gerät in seiner Hand und putzt es mit einem Tuch. Er hört sie nicht. Hinter seinem Rücken hebt sie das andere ans Ohr.',
  'Er reibt mit dem Tuch, sie hebt die linke Hand.','er zufrieden','die Ohren hinten haben sich fast ganz gedreht','sein Tuch, leises Summen aus alter Gewohnheit'),
 (.35,2.10,'nah',[('sie','Sehen Sie, da ist …','ganz normal, dann bricht es ab',0)],'–',
  'Sie hält das Gerät prüfend an ihr linkes Ohr. Mitten im Satz hört sie auf zu sprechen. Nur ihre Augen bewegen sich noch.',
  'Linke Hand am Ohr, Daumen und Zeigefinger halten das Gerät.','aus dem Lächeln wird Eis','hinter ihr, noch unbewegt, die Ohrenwand','**alles weg, 2 s wirklich nichts**'),
 (1.55,0,'nah',[],'–',
  'Herr Aydın hebt den Kopf und sieht sie. Sein Lächeln fällt. Er schaut auf seine Hand, dann auf ihre.',
  'Das Tuch bleibt stehen.','er begreift es zu spät','–','**immer noch nichts**'),
 (1.8,0,'nah',[],'–',
  '**Stärkster Schreck.** Die Wand. Alle Ohrmodelle drehen sich auf einmal, ein einziger Ruck, und stehen genau auf sie gerichtet.',
  '–','–','alle Ohren drehen sich zugleich, das Licht springt','**der lauteste Schlag des Films**'),
 (.55,1.10,'nah',[('a','Also die Junge.','geflüstert, direkt an ihrem Ohr',0)],'–',
  'Ihr Ohr, riesig. Im Dunkeln dahinter **bewegen sich zwei Lippen**. Die Kamera fährt auf sie zu. Schluss mitten in der Bewegung.',
  'Ihre Hand am Ohr zittert.','sie kann sich nicht rühren','die Lippen sprechen, dann ziehen sie sich zu einem Lächeln','geflüstert, ganz nah, dann hart abgeschnitten'),
]
NAMEN = {'aydin':'HERR AYDIN','sie':'AKUSTIKERIN','a':'FLÜSTERN 1','b':'FLÜSTERN 2'}
def laenge(w,i,t): return ZEITEN[f'{w}{i}']['dauer'] if f'{w}{i}' in ZEITEN else DAUER.get((w,i), len(t)/TEMPO*FLUEST.get(w,1)+LUFT)
def teile(s): return s.replace(' …','\u2060…').split()   # „ist …“ bleibt ein Wort, sonst passt keine Wortzeiten-Datei
def nur(x): return re.sub(r'[^a-zäöüß0-9]','',x.lower())
def lies_zeiten(pfad):  # prüft Wort für Wort gegen das Drehbuch und bricht mit klarer Meldung ab, bevor etwas falsch gerechnet wird
    roh=json.load(open(pfad,encoding='utf8')); n={}; soll={}; F=[]
    for e in E:
        for w,s,*_ in e[3]: i=n.get(w,0); n[w]=i+1; soll[f'{w}{i}']=s
    for k in roh:
        if k not in soll: F.append(f'{k}: diesen Satz gibt es nicht'); continue
        L=[(str(a),float(b),float(c)) for a,b,c in roh[k]['w'] if nur(str(a))]; W=teile(soll[k]); d=float(roh[k]['dauer'])
        if [nur(x[0]) for x in L]!=[nur(x) for x in W]: F.append(f"{k}: Wörter passen nicht. Buch: {' '.join(W)} | Datei: {' '.join(x[0] for x in L)}"); continue
        for (x,a,b),nach in zip(L,L[1:]+[None]):
            if not 0<=a<b<=d+.02: F.append(f'{k}: „{x}“ hat falsche Zeiten {a} bis {b} (Datei {d} s)')
            if nach and nach[1]<b-.02: F.append(f'{k}: „{nach[0]}“ beginnt vor dem Ende von „{x}“')
        ZEITEN[k]=dict(dauer=d,w=[(y,a,b) for y,(_,a,b) in zip(W,L)])   # Schreibweise und Satzzeichen immer aus dem Buch
    if F: sys.exit('FEHLER in '+pfad+':\n'+'\n'.join(F))
    return [k for k in soll if k not in ZEITEN]
def woerter(s,a,b):  # Pause nach Satzende .28 s, Rest nach Buchstaben
    W=teile(s); p=[.28 if x[-1] in '.!?' else .10 if x[-1]==',' else 0 for x in W[:-1]]+[0]; g=[len(x)+1.5 for x in W]; k=max(.4,(b-a-sum(p)))/sum(g); q=(b-a)/(k*sum(g)+sum(p)); o=[]; t=a
    for x,y,z in zip(W,g,p): o.append(dict(t=x,a=round(t,3),b=round(t+y*k*q,3))); t+=(y*k+z)*q
    return o
def zeit(s): s=round(s+1e-6,1); return f"{int(s//60)}:{s%60:04.1f}".replace('.',',')
def main():
    g=sys.argv; z=g[g.index('--zeiten')+1] if '--zeiten' in g else os.path.join(os.path.dirname(os.path.abspath(__file__)),'k1-hoergeraet-zeiten.json')
    if '--zeiten' in g or os.path.exists(z): offen=lies_zeiten(z); print(f'Echte Wortzeiten: {len(ZEITEN)} Sätze'+(f', noch geschätzt: {", ".join(offen)}' if offen else ', vollständig'),file=sys.stderr)
    SZ=[]; ZL={}; t=0; n={}; gr={}; voll={}; T=[]; H={}; D=[]; text=[]
    for k,(vor,nach,g,Z,tafel,bild,hand,gef,anl,ton) in enumerate(E,1):
        a=t; t+=vor; sp=[]
        for w,s,regie,ueb in Z:
            i=n.get(w,0); n[w]=i+1; voll.setdefault(w,[]).append((s,regie))
            t-=ueb; b=t; t+=laenge(w,i,s); ZL[f'{w}{i}']=dict(wer=w,text=s,sz=k,a=round(b,3),b=round(t,3),w=[dict(t=x,a=round(b+p,3),b=round(b+q,3)) for x,p,q in ZEITEN[f'{w}{i}']['w']] if f'{w}{i}' in ZEITEN else woerter(s,b+.05,t-.12)); sp.append(f"**{NAMEN[w]}** ({regie}): {s}")
            D.append(f"- {zeit(b)} **{NAMEN[w]}** ({regie}): {s}")
        t+=nach; SZ.append([k,round(a,3),round(t,3)]); gr[g]=gr.get(g,0)+t-a
        for h in re.findall(r'\(H(\d)\)',bild): H.setdefault(int(h),[]).append(f"{zeit(a)} (E{k})")
        T.append(f"| {k} | {zeit(a)}–{zeit(t)} | {tafel} | {g} | {bild} | {hand} | {gef} | {anl} | {ton} | {'<br>'.join(sp) or '–'} |")
    if '--json' in sys.argv: json.dump(dict(fps=30,dauer=round(t,3),szenen=SZ,zeilen=ZL),open(sys.argv[sys.argv.index('--json')+1],'w')); return
    tab=["| Nr. | Zeit | Schrift im Bild | Größe | Bild | Hände, Körper | Gefühl | Umgebung im Bild | Geräusch | Text |","|---|---|---|---|---|---|---|---|---|---|"]+T
    ges=sum(len(s) for L in voll.values() for s,_ in L)
    z=["| Rolle | Sätze (Einstellungen mit Text) | Zeichen |","|---|---|---|"]+[f"| {NAMEN[w]} | {len(L)} | {sum(len(s) for s,_ in L)} |" for w,L in voll.items()]+[f"| **zusammen** | {sum(map(len,voll.values()))} | **{ges}** |"]
    z+=["",f"Gezählt per Programm, mit Leerzeichen und Satzzeichen, ohne Namen und ohne Regie-Wörter. Dazu kommen beim Aufnehmen kurze Regie-Angaben und Pausen."]
    l=[f"Länge {'mit echten Wortzeiten' if len(ZEITEN)==sum(map(len,voll.values())) else 'geschätzt'}: **{zeit(t)}**. Davon weit {gr.get('weit',0)/t:.0%}, halb {gr['halb']/t:.0%}, nah {gr['nah']/t:.0%}.{'' if ZEITEN else ' Satzlängen sind geschätzt (14,5 Zeichen je Sekunde) und werden an die echte Aufnahme angepasst.'}"]
    p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'k1-hoergeraet.md'); m=open(p,encoding='utf8').read()
    for name,inh in dict(TABELLE=tab,ZEICHEN=z,LAENGE=l,DIALOG=D).items():
        m=re.sub(rf'(<!--{name}-->).*?(<!--/{name}-->)',lambda x:x[1]+'\n'+'\n'.join(inh)+'\n'+x[2],m,flags=re.S)
    for h,L in H.items(): m=re.sub(rf'(<!--H{h}-->).*?(<!--/H{h}-->)',lambda x:x[1]+', '.join(L)+x[2],m)
    open(p,'w',encoding='utf8').write(m); print(l[0]); print('\n'.join(z)); print(H)
if __name__=='__main__': main()
