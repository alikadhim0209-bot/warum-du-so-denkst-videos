"""Plan zu "Bitte keine Post mehr. Es lernt gerade lesen." Zählt Zeichen und Zeiten und schreibt die Tabellen in k1-briefschlitz.md neu.
Aufruf: python3 horror-figuren/buecher/k1_briefschlitz_plan.py
Zeitplan für den Film: … --json <build>/plan.json
Ohne k1-briefschlitz-zeiten.json sind die Satzlängen GESCHÄTZT (14,5 Zeichen je Sekunde + 0,25 s)."""
import json, os, re, sys
TEMPO, LUFT = 14.5, .25
DAUER = {('sie',6):1.9, ('sie',9):4.2, ('er',4):1.0, ('sie',12):.75}   # bewusst langsam gesprochene Sätze (Sekunden)
ZEITEN = {}  # echte Wortzeiten: k1-briefschlitz-zeiten.json, Aufbau wie gondel-zeiten-beispiel.json
# Einstellung: Vorlauf, Nachlauf, Größe, Zeilen (wer, Text, Regie, Überlappung; negativ = Pause davor), Tafel, Bild, Hände/Körper, Gefühl, Umgebung im Bild, Geräusch
E = [
 (.25,.95,'halb',[('sie','Bitte keine Post mehr. Es lernt gerade lesen.','freundlich, ganz selbstverständlich',0)],'DAS HAUS IST LEER',
  '**Bild 1.** Morgensonne. Jonas schiebt einen bunten Prospekt in den Briefschlitz einer zugewachsenen Haustür. Links am Zaun steht die Nachbarin und lächelt. Beim Wort „lesen“ wird der Prospekt von innen weggerissen.',
  'Er hält den Prospekt zwischen Daumen und Fingern, dann ist die Hand leer.','sie nett, er überrumpelt','Gras wippt, Efeu zittert','**Messingklappe schlägt zu**, Vögel hören auf'),
 (1.5,0,'nah',[],'–',
  'Der Briefschlitz ganz groß. Der letzte Zipfel Prospekt ruckt nach innen und ist weg. Die Klappe wippt und steht still.',
  'Seine Finger zucken zurück.','–','Klappe wippt aus','Papier ratscht, Klappe tickt'),
 (.30,.45,'nah',[('er','Der war gut. Ich bin neu hier. Wer lernt denn da lesen?','lacht, hält es für einen Scherz',0)],'–',
  'Jonas dreht sich zu ihr, Sommersprossen, rote Jacke. Er lacht. **Auf der Posttasche steht klein @horror.storys_22.**',
  'Hand am Taschengurt.','belustigt','Sonne im Haar','Vögel wieder da'),
 (.35,.60,'nah',[('sie','Das Haus steht seit zwölf Jahren leer.','lächelt weiter, lacht aber nicht mit',0)],'–',
  'Ihr Gesicht über dem Zaun, graue Locken, rosa Strickjacke. Sie lächelt und blinzelt dabei nicht. **Neben ihr auf ihrem Briefkasten klebt ein Zettel: Bitte laut vorlesen (H2).**',
  'Beide Gartenhandschuhe liegen auf dem Zaun.','freundlich, eine Spur zu lange','Blätter im Wind','leises Summen von Bienen'),
 (.25,.70,'halb',[('er','Dann war das bestimmt ein Hund.','überzeugt sich selbst',0),('sie','Den gibt es auch nicht mehr.','genauso freundlich',-.45)],'–',
  '**Neben der Tür steht eine Hundehütte. Sie ist leer, die Kette endet im Gras (H4).** Die Kamera fährt hinein.',
  '–','–','Kette wippt','tiefer Ton, ganz leise'),
 (.30,.55,'halb',[('sie','Das kam am Montag aus dem Schlitz. Was steht da?','hält ihm das Blatt hin, schaut nur ihn an',0)],'–',
  'Sie reicht ein Blatt über den Zaun. **Sechs Finger im Gartenhandschuh, ganz nebenbei (H3). Unter dem anderen Handschuh liegt die Zeitung, verkehrt herum (H1).**',
  'Rechter Handschuh hält das Blatt am Rand.','neugierig wie ein Kind','Blatt zittert im Wind','Papier'),
 (.25,.70,'nah',[('er','Da steht nichts. Das sind nur Striche.','zählt leise mit',0)],'–',
  'Das Blatt groß in seinen Händen: sieben Striche, der letzte rutscht ab. **Wer genau hinschaut: Jemand zählt Tage.**',
  'Zwei Daumen halten das Blatt.','–','Schatten von Blättern wandern','Papier, tiefer Ton'),
 (.20,.55,'nah',[('sie','Und am Dienstag?','ungeduldig, leise',0),('er','Einzelne Buchstaben. E, F, H, I, L.','liest langsam ab',-.25)],'–',
  'Das zweite Blatt: fünf ausgeschnittene Buchstaben, wild durcheinander aufgeklebt.',
  'Er zieht das erste Blatt weg, das zweite liegt darunter.','–','eine Ecke klappt im Wind hoch','bei jedem Buchstaben ein leises Ticken'),
 (.25,.50,'nah',[('sie','Lesen Sie ruhig laut. Ich höre das so gern. Und gestern?','genießt es',0)],'–',
  'Ihr Gesicht, näher. Sie schaut auf seinen Mund, nie auf das Blatt.',
  'Handschuhe ziehen sich am Zaun ein Stück näher heran.','hungrig, aber höflich','Sonne blendet','Bienen hören auf'),
 (.45,.70,'nah',[('er','Hunger.','liest es, dann hört er sich selbst',0)],'HUNGER',
  'Das dritte Blatt: HUNGER, aus Werbung geschnitten. **Auf den Schnipseln sieht man Napf, Knochen und eine Hundepfote (H4).**',
  'Sein Daumen rutscht vom Wort weg.','–','Wolke zieht vor die Sonne','**tiefer Schlag auf das Wort**'),
 (.45,.55,'nah',[('sie','Hun… ger.','spricht es nach, langsam wie ein Kind, genau auf seine Art',0)],'–',
  'Nur ihr Mund und ihre Augen. Sie probiert das Wort. Dann freut sie sich.',
  '–','stolz','–','alles andere still'),
 (.25,.60,'halb',[('er','Haben Sie da etwa aufgemacht?','halb Scherz, halb nicht mehr',0),('sie','Nein. Ich habe nur zugehört.','als wäre das die normale Antwort',-.45)],'–',
  'Beide am Zaun, er mit den Blättern, sie mit den Händen auf dem Holz. Zwischen ihnen die zugewachsene Tür. Sie ist ein Stück näher gekommen, er ein Stück zurück.',
  'Er hält die Blätter vor der Brust wie ein Schild.','er unsicher, sie strahlt','Schatten sind kürzer geworden','tiefer Ton, kaum hörbar'),
 (.35,.55,'nah',[('er','Moment. Ich habe gestern eine Karte eingeworfen. Mit meinem Vornamen drauf.','wird beim Sprechen langsamer',0)],'–',
  'Jonas. Das Lachen verschwindet Wort für Wort. Er dreht den Kopf langsam zur Tür.',
  'Er lässt die Blätter sinken.','es kommt an','Haare im Wind','Herzschlag setzt ein'),
 (2.7,0,'nah',[],'–',
  '**Klapp!** Der Schlitz springt auf, ein neues Blatt schießt heraus und bleibt stecken. Es wackelt.',
  '–','–','Staub fliegt in die Sonne','**1 s Stille, dann 1. Schreck: Klappe, Metall, Schrei**'),
 (.30,.55,'nah',[('sie','Und was steht da?','sofort, zu schnell',0),('er','Da steht… Lieber Jonas.','liest tonlos',-.35)],'LIEBER JONAS',
  'Das Blatt in seinen Händen: LIEBER JONAS. Die untere Hälfte ist umgeknickt.',
  'Die Daumen zittern.','–','Schatten der Blätter','tiefer Ton steigt'),
 (.40,.55,'nah',[('sie','Lie… ber… Jo… nas.','kostet jede Silbe',0)],'–',
  'Ihr Gesicht, ganz nah am Zaun. Sie spricht seinen Namen nach. Beim letzten Mal sitzt er perfekt.',
  'Sechs Finger tippen im Takt auf den Zaun (H3).','glücklich','kein Wind mehr','keine Vögel mehr'),
 (4.6,0,'nah',[],'SIE KANN NICHT LESEN. ICH BIN DIE NACHBARIN.',
  'Er klappt die untere Hälfte auf und liest nur mit den Augen: **SIE KANN NICHT LESEN.** Darunter: **ICH BIN DIE NACHBARIN.**',
  'Ein Daumen schiebt den Knick auf.','–','eine Träne oder ein Wassertropfen auf dem Papier','**alles weg, nur Herz, dann ein tiefer Schlag je Zeile**'),
 (3.0,0,'nah',[],'–',
  'Sein Blick wandert über den Zaun: **Die Zeitung steht auf dem Kopf (H1).** Weiter zum Handschuh: **Daumen und fünf Finger (H3).**',
  'Ein Finger nach dem anderen hebt sich und legt sich wieder hin.','–','–','sechs leise Tipper'),
 (3.4,0,'nah',[],'HILFE',
  'Noch einmal das zweite Blatt. In seinem Kopf leuchten die Buchstaben in der richtigen Reihenfolge auf: **H, I, L, F, E.**',
  'Das Blatt zittert.','–','–','fünf Töne, jeder höher'),
 (.45,.65,'nah',[('sie','Da steht doch noch etwas. Ich sehe es Ihnen an.','legt den Kopf schief',0)],'–',
  'Sie. Dasselbe Lächeln, aber die Augen lächeln nicht mehr mit.',
  'Die Handschuhe greifen über den Zaun.','prüfend','ihr Schatten liegt auf ihm','tiefer Ton, Geigen ganz leise'),
 (.55,.60,'nah',[('er','Nein. Nur mein Name.','lügt schlecht, flüstert',0)],'–',
  'Jonas, ganz nah. Er versucht zu lächeln. Hinter ihm die Tür.',
  'Er faltet das Blatt hinter seinem Rücken weg.','nackte Angst, die keiner sehen darf','–','Herz'),
 (.35,.55,'nah',[('sie','Jetzt kann ich Ihren Namen. Wie schreibt man den anderen?','freundlich wie am Anfang',0)],'–',
  'Sie schaut an ihm vorbei zur Tür. Dann wieder zu ihm.',
  '–','Vorfreude','–','ein heller Ton steigt'),
 (3.9,0,'nah',[],'LAUF',
  'Der Schlitz geht ganz langsam auf. **Alte, zitternde Finger, es sind fünf**, schieben ein letztes Blatt heraus: LAUF.',
  'Die Finger lassen das Papier los und winken ihn weg.','–','Klappe zittert','**alles still bis auf das Papier**'),
 (2.0,0,'nah',[],'–',
  'Jonas liest. Hinter seiner Schulter steht sie noch immer am Zaun, beide Hände darauf. Nur ihr Hals ist zu lang. **Ihr Gesicht schiebt sich neben seins.**',
  'Er wagt nicht, sich umzudrehen.','er hält die Luft an','ihr Schatten gleitet über seine Wange','**1,5 s völlige Stille**'),
 (1.3,0,'weit',[],'–',
  '**Weltbild.** Jetzt sieht man es von der Seite: Ihr Körper steht noch immer am Zaun, beide Hände auf dem Holz. Der Hals reicht quer über den Vorgarten bis zu seiner Schulter.',
  'Die Handschuhe liegen ganz ruhig da.','–','die Sonne scheint, das Gras steht still','**weiter völlige Stille**, nur ein leises Knarren'),
 (.10,2.2,'nah',[('sie','Lauf.','seine eigene Betonung, die Stimme kommt VOR dem Mund',0)],'–',
  '**Stärkster Schreck.** Ihr Gesicht füllt das Bild. Der Ton sagt „Lauf“, ihr Mund steht still. Eine Sekunde später formt der Mund das Wort nach, geht weiter auf und immer weiter. Schluss mitten in der Bewegung.',
  '–','nichts Menschliches mehr','die Sonne scheint weiter','**lautester Schlag des Films auf das Aufreißen**'),
]
NAMEN = {'er':'JONAS','sie':'NACHBARIN'}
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
    g=sys.argv; z=g[g.index('--zeiten')+1] if '--zeiten' in g else os.path.join(os.path.dirname(os.path.abspath(__file__)),'k1-briefschlitz-zeiten.json')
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
    p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'k1-briefschlitz.md'); m=open(p,encoding='utf8').read()
    for name,inh in dict(TABELLE=tab,ZEICHEN=z,LAENGE=l,DIALOG=D).items():
        m=re.sub(rf'(<!--{name}-->).*?(<!--/{name}-->)',lambda x:x[1]+'\n'+'\n'.join(inh)+'\n'+x[2],m,flags=re.S)
    for h,L in H.items(): m=re.sub(rf'(<!--H{h}-->).*?(<!--/H{h}-->)',lambda x:x[1]+', '.join(L)+x[2],m)
    open(p,'w',encoding='utf8').write(m); print(l[0]); print('\n'.join(z)); print(H)
if __name__=='__main__': main()
