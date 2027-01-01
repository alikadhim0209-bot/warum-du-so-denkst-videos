"""Plan zu "Ihre Sendung hab ich gestern schon gehört." (Horror Stories, Kennwort radio). Zählt Zeichen und Zeiten und schreibt die Tabellen in k1-radio.md neu.
Aufruf: python3 horror-figuren/buecher/k1_radio_plan.py
Zeitplan für den Film: … --json <build>/plan.json
Ohne k1-radio-zeiten.json sind die Satzlängen GESCHÄTZT (14,5 Zeichen je Sekunde + 0,25 s)."""
import json, os, re, sys
TEMPO, LUFT = 14.5, .25
FLUEST = {'an':1.06}   # sie spricht gemütlich
DAUER = {}
ZEITEN = {}  # echte Wortzeiten: k1-radio-zeiten.json, Aufbau wie gondel-zeiten-beispiel.json
GESPROCHEN = {'2:14':'zwei Uhr vierzehn'}   # im Bild steht die Uhrzeit, gesprochen wird sie ausgeschrieben; die Zeiten-Datei darf beides enthalten
def laut(t):
    for x,y in GESPROCHEN.items(): t=t.replace(x,y)
    return t
# Einstellung: Vorlauf, Nachlauf, Größe, Zeilen (wer, Text, Regie, Überlappung; negativ = Pause davor), Schrift im Bild, Bild, Hände/Körper, Gefühl, Umgebung im Bild, Geräusch
E = [
 (.10,.30,'nah',[('an','Ihre Sendung hab ich gestern schon gehört.','freundlich, aus dem Telefon',0)],'NOCH 5 MINUTEN',
  '**Bild 1.** Rafael ganz nah im roten Licht, er drückt gerade die blinkende Telefontaste und beugt sich zum Mikrofon. Hinter ihm die Uhr 2:09, das rote ON AIR und an der Tür, ganz nebenbei, das Schild „Bei Rot nicht eintreten“ **(H1)**.',
  'Linke Hand drückt die Taste und kommt hoch.','gut gelaunt, dann stutzt er','Uhr 2:09, hinter der Scheibe leere Stühle','**Tastenklick, dann sofort ihre Stimme**'),
 (.10,.35,'nah',[('raf','Gestern? Wir sind live.','lacht, warm',0)],'–',
  'Er lacht und zeigt mit dem Daumen hinter sich auf das rote Licht.',
  'Linker Daumen über die Schulter.','Spaß','rotes Licht an, Uhr 2:09','Studio brummt leise'),
 (.15,.55,'nah',[('an','Sie hört um 2:14 auf.','freundlich, wie eine Fahrplan-Auskunft',0)],'–',
  '**Die Uhr, riesig: 2:09.** Der Kreis aus Sekundenpunkten läuft.',
  '–','–','ein Punkt nach dem anderen geht an','**Uhr tickt**'),
 (.25,.45,'weit',[('raf','Meine Sendung geht bis sechs.','spielt mit',0),('an','Heute nicht, mein Junge.','freundlich',-.20)],'–',
  '**Weltbild:** das kleine warme Studio, Tisch, Mikrofon, Telefon, das Regal mit Bandkisten, hinten die Scheibe zum dunklen Regieraum. **Auf einem der leeren Stühle sitzt jetzt jemand (H2).** Keiner sagt etwas dazu.',
  'Er breitet kurz die Hände aus.','locker','Uhr 2:09, rotes Licht','Studio, ihre Stimme aus dem kleinen Lautsprecher'),
 (.10,.40,'nah',[('raf','Na gut. Was sag ich als Nächstes?','neugierig, fordert sie heraus',0)],'–',
  'Sein Gesicht, er stützt das Kinn auf die Faust und grinst das Telefon an.',
  'Kinn auf der Faust.','er hat Spaß daran','hinter ihm die Scheibe','Studio'),
 (.15,.20,'nah',[('an','Sie sagen: Das hat Ihnen einer verraten.','freundlich, ganz sicher',0)],'–',
  '**Das Telefon, groß.** Die Taste blinkt, kleine Lichter tanzen zu ihrer Stimme. **Das Kabel liegt daneben, der Stecker steckt nirgends (H3).**',
  '–','–','Lichter tanzen mit der Stimme','Telefonknistern'),
 (.10,.95,'nah',[('raf','Das hat Ihnen einer verr…','ohne nachzudenken, bricht ab',0)],'–',
  'Er sagt es schon, während er noch lacht. Mitten im Wort merkt er es.',
  'Die Faust sinkt vom Kinn.','das Lachen bleibt stehen','Uhr 2:10','**Studio weg, ein Herzschlag**'),
 (.15,1.75,'nah',[('an','Jetzt kippt Ihre Tasse.','freundlich, fast besorgt',0)],'–',
  '**1. Schreck.** Die Tasse, groß, dahinter die Uhr 2:10. Sie steht ganz still. Dann schießt seine Hand herein, will sie festhalten und **stößt sie selbst um**.',
  'Rechte Hand mit Arm schießt ins Bild und trifft die Tasse.','–','Kaffee läuft über den Sendeplan','**0,5 s Stille, dann ein harter Schlag, Tasse, Kaffee**'),
 (.35,.45,'nah',[('raf','Das war ich selbst.','leise, schaut auf seine Hand',0),('an','Das machen Sie immer selbst.','freundlich, tröstend',-.25)],'–',
  'Er hält die nasse Hand vor sich und starrt sie an. Dann schaut er zum Telefon. Hinter ihm sitzen jetzt zwei.',
  'Rechte Hand vor dem Gesicht, sie zittert ein wenig.','ertappt','Kaffee tropft von den Fingern','ein Tropfen, sonst fast nichts'),
 (.15,.45,'nah',[('an','Gleich geht hinter Ihnen Licht an.','freundlich',0)],'–',
  'Nur sein Gesicht, sehr nah. Die Augen gehen zur Seite, er will sich nicht umdrehen. Dann wird es hinter ihm hell.',
  '–','Angst, die er nicht zeigen will','hinter ihm springt Licht an','**alles weg**, am Ende ein Schalter'),
 (.55,1.25,'halb',[('raf','Da ist keiner.','atmet aus',0)],'–',
  '**2. Schreck.** Über seine Schulter: Im Regieraum brennt Licht. Die Stühle sind leer, **einer dreht sich noch**. Dann geht das Licht wieder aus, und im Dunkeln sitzen drei.',
  'Er hat sich umgedreht, eine Hand an der Tischkante.','erst Schreck, dann Erleichterung','Licht flackert an, aus','**heller Schlag mit dem Licht**, Klick beim Ausgehen'),
 (.20,.45,'nah',[('raf','Was hört man um 2:14?','leise, aus dem Off',0)],'–',
  'Die Bandkisten im Regal, die Kamera fährt an den Rücken entlang: viele Jahre, viele Namen, **und jede endet mit „2:14“ (H4)**. Am Ende steht groß die Uhr: **2:11**.',
  '–','–','Uhr 2:11','**Uhr tickt, tiefer Ton**'),
 (.35,.70,'nah',[('an','Sie schreien nicht.','freundlich, beruhigend',0),('an','Es klickt nur. Dann wird es still.','sanft, langsam, **der wichtigste Satz**',-.45)],'–',
  '**Nur seine Augen, das ganze Bild breit.** Die Uhr spiegelt sich darin.',
  '–','nackte Angst','Uhr spiegelt sich im Auge','**kein Geräusch unter den Sätzen**'),
 (.45,1.00,'halb',[('raf','Wer ist das alles?','erschrocken',-.45)],'–',
  '**3. Schreck.** Alle Tasten am Telefon blinken auf einmal, alle Leitungen klingeln. Er fährt zurück.',
  'Beide Hände hoch, weg vom Telefon.','Schreck','acht Lichter blinken wild','**schrilles Klingeln, alles auf einmal**'),
 (.15,.55,'nah',[('an','Ach, die hören nur zu.','freundlich, winkt ab',0)],'–',
  'Sein Gesicht, die Lichter laufen darüber. **Hinter ihm ist die Scheibe halb voll.**',
  '–','er rechnet nach','Lichter gehen eins nach dem anderen aus','Klingeln bricht ab, **Stille**'),
 (.55,.40,'nah',[('raf','Und wenn ich vorher abschalte?','langsam, er hat eine Idee',0)],'–',
  '**Die Uhr springt auf 2:12.** Davor er, hinter der Scheibe stehen jetzt welche. Er hat eine Idee und schaut auf den großen roten Schalter.',
  '–','Hoffnung','Uhr 2:12','**Uhr tickt lauter**'),
 (.30,.70,'nah',[('an','Das müssen Sie selbst wissen.','freundlich, sehr ruhig',0)],'–',
  'Die Scheibe, langsam näher. Im Dunkeln stehen sie jetzt, dicht an dicht. **Alle Köpfe schauen in eine Richtung: zum roten Licht.**',
  '–','–','das rote Licht spiegelt sich im Glas','tiefer Ton'),
 (.15,.40,'nah',[('raf','Dann kann um 2:14 nichts mehr aufhören.','fest, fast ein Lächeln',0),('an','Das haben Sie gestern auch gesagt.','freundlich, ohne Spott',-.30)],'–',
  'Sein Gesicht, entschlossen. Er hat den Ausweg gefunden. Bei ihrem Satz zögert er einen Atemzug, dann greift er trotzdem hin.',
  'Die linke Hand geht zum Schalter.','entschlossen','rotes Licht im Gesicht','Ton steigt'),
 (.20,1.05,'nah',[('raf','Gute Nacht, ihr da draußen.','warm, wie jeden Abend',0)],'–',
  '**Der rote Schalter, groß.** Daneben groß die Uhr am Pult: **2:13**, hinter ihm das Schild. Seine Finger legen sich darum und ziehen ihn herunter.',
  'Linke Hand zieht den Schalter nach unten.','–','Uhr 2:13','**ein einziges lautes KLICK**'),
 (1.70,0,'nah',[],'–',
  'Das rote ON AIR, groß. Es flackert und **geht aus**. Darunter bleibt das Schild im Halbdunkel stehen.',
  '–','–','rotes Licht stirbt, das Bild wird kühl','**das Brummen ist weg**'),
 (3.5,0,'weit',[],'–',
  '**Lange Stille.** Das Studio ohne rotes Licht, nur die Lampe am Tisch. Er sitzt da und wartet. Nichts passiert.',
  'Die Hand liegt noch auf dem Schalter.','er hält die Luft an','Staub im Lampenlicht, Uhr 2:13','**3 s wirklich nichts**'),
 (.95,.85,'nah',[('raf','Nichts. Gar nichts.','lacht vor Erleichterung',0)],'–',
  'Er atmet aus, lacht, lässt sich in den Stuhl fallen. Wir atmen mit.',
  'Linke Hand liegt auf der Brust, fällt herunter.','Erleichterung','warmes Licht','Ausatmen, leises Lachen'),
 (2.9,0,'nah',[],'–',
  '**Die Uhr, riesig.** 2:13, die letzten Punkte laufen. Dann springt sie: **2:14.**',
  '–','–','der Kreis wird voll','**drei Ticks, dann nichts**'),
 (.95,.70,'nah',[('raf','Das war ich selbst.','kaum Stimme, derselbe Satz wie bei der Tasse',0)],'–',
  'Das Lachen fällt ihm aus dem Gesicht. Er schaut langsam auf seine Hand, hält sie vor sich wie vorhin mit dem Kaffee.',
  'Linke Hand vor dem Gesicht.','er begreift','Uhr 2:14','**immer noch nichts**'),
 (.35,.75,'nah',[('an','Ja. Danke, mein Junge.','freundlich wie immer, **aber nicht mehr aus dem Telefon**',0)],'–',
  '**Das Telefon.** Die Taste blinkt noch. Ihre Stimme ist da, aber die kleinen Lichter bleiben tot. Dann erlischt auch die Taste. Der Stecker liegt daneben.',
  '–','–','Lichter bewegen sich nicht mehr','Stimme ohne Knistern, von hinten'),
 (.45,.60,'halb',[('an','Solange das rote Licht brennt, darf keiner von uns rein.','freundlich, aus dem Regieraum',0)],'–',
  'Über seine Schulter: Er dreht sich um. Die Scheibe ist von innen beschlagen, dahinter steht es voll. **Ein Finger schreibt von innen ON AIR, für uns spiegelverkehrt.**',
  'Er dreht sich mit dem Stuhl.','er wagt nicht zu atmen','Atem an der Scheibe, Schrift wächst','Finger auf Glas'),
 (2.7,0,'nah',[],'–',
  'Die Tür. Das Schild „Bei Rot nicht eintreten“, darüber das tote Licht. Die Klinke geht langsam nach unten. Die Tür geht auf, dahinter ist es schwarz.',
  '–','–','Klinke, Türspalt','**Klinke, Scharnier, dann Stille**'),
 (1.5,0,'nah',[],'–',
  'Sein Gesicht. Er schaut auf die Tür. Dann gehen seine Augen ganz langsam nach oben, **viel zu nah**.',
  'Beide Hände an den Armlehnen.','er kann nicht weg','ein Schatten legt sich auf ihn','**1 s nichts**'),
 (3.0,0,'nah',[],'–',
  '**Stärkster Schreck.** Eine freundliche ältere Dame, ganz dicht vor der Kamera. Sie lächelt. Dann klappt ihr Mund auf, viel zu weit, und **von innen greifen Finger über ihre Lippen und ziehen ihn weiter auf**. Der Mund füllt das ganze Bild. Schluss mitten in der Bewegung.',
  'Finger aus ihrem Mund, erst vier, dann acht.','ihre Augen bleiben freundlich','–','**0,7 s nichts, dann der lauteste Schlag des Films**, hart abgeschnitten'),
]
NAMEN = {'raf':'RAFAEL','an':'ANRUFERIN'}
def laenge(w,i,t): return ZEITEN[f'{w}{i}']['dauer'] if f'{w}{i}' in ZEITEN else DAUER.get((w,i), len(laut(t))/TEMPO*FLUEST.get(w,1)+LUFT)
def teile(s): return s.replace(' …','\u2060…').split()   # „ist …“ bleibt ein Wort, sonst passt keine Wortzeiten-Datei
def nur(x): return re.sub(r'[^a-zäöüß0-9]','',x.lower())
def zusammen(L,W):   # „zwei Uhr vierzehn“ wird wieder zu einem Wort „2:14“
    o=[]; i=0
    for x in W:
        y=[nur(q) for q in laut(x).split()]
        if laut(x)!=x and [nur(q[0]) for q in L[i:i+len(y)]]==y: o.append((x,L[i][1],L[i+len(y)-1][2])); i+=len(y)
        elif i<len(L): o.append(L[i]); i+=1
    return o+L[i:]
def lies_zeiten(pfad):  # prüft Wort für Wort gegen das Drehbuch und bricht mit klarer Meldung ab, bevor etwas falsch gerechnet wird
    roh=json.load(open(pfad,encoding='utf8')); n={}; soll={}; F=[]
    for e in E:
        for w,s,*_ in e[3]: i=n.get(w,0); n[w]=i+1; soll[f'{w}{i}']=s
    for k in roh:
        if k not in soll: F.append(f'{k}: diesen Satz gibt es nicht'); continue
        L=[(str(a),float(b),float(c)) for a,b,c in roh[k]['w'] if nur(str(a))]; W=teile(soll[k]); L=zusammen(L,W); d=float(roh[k]['dauer'])
        if [nur(x[0]) for x in L]!=[nur(x) for x in W]: F.append(f"{k}: Wörter passen nicht. Buch: {' '.join(W)} | Datei: {' '.join(x[0] for x in L)}"); continue
        for (x,a,b),nach in zip(L,L[1:]+[None]):
            if not 0<=a<b<=d+.02: F.append(f'{k}: „{x}“ hat falsche Zeiten {a} bis {b} (Datei {d} s)')
            if nach and nach[1]<b-.02: F.append(f'{k}: „{nach[0]}“ beginnt vor dem Ende von „{x}“')
        ZEITEN[k]=dict(dauer=d,w=[(y,a,b) for y,(_,a,b) in zip(W,L)])   # Schreibweise und Satzzeichen immer aus dem Buch
    if F: sys.exit('FEHLER in '+pfad+':\n'+'\n'.join(F))
    return [k for k in soll if k not in ZEITEN]
def woerter(s,a,b):  # Pause nach Satzende .28 s, Rest nach Buchstaben
    W=teile(s); p=[.28 if x[-1] in '.!?' else .10 if x[-1]==',' else 0 for x in W[:-1]]+[0]; g=[len(laut(x))+1.5 for x in W]; k=max(.4,(b-a-sum(p)))/sum(g); q=(b-a)/(k*sum(g)+sum(p)); o=[]; t=a
    for x,y,z in zip(W,g,p): o.append(dict(t=x,a=round(t,3),b=round(t+y*k*q,3))); t+=(y*k+z)*q
    return o
def zeit(s): s=round(s+1e-6,1); return f"{int(s//60)}:{s%60:04.1f}".replace('.',',')
def main():
    g=sys.argv; z=g[g.index('--zeiten')+1] if '--zeiten' in g else os.path.join(os.path.dirname(os.path.abspath(__file__)),'k1-radio-zeiten.json')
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
    p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'k1-radio.md'); m=open(p,encoding='utf8').read()
    for name,inh in dict(TABELLE=tab,ZEICHEN=z,LAENGE=l,DIALOG=D).items():
        m=re.sub(rf'(<!--{name}-->).*?(<!--/{name}-->)',lambda x:x[1]+'\n'+'\n'.join(inh)+'\n'+x[2],m,flags=re.S)
    for h,L in H.items(): m=re.sub(rf'(<!--H{h}-->).*?(<!--/H{h}-->)',lambda x:x[1]+', '.join(L)+x[2],m)
    open(p,'w',encoding='utf8').write(m); print(l[0]); print('\n'.join(z)); print(H)
if __name__=='__main__': main()
