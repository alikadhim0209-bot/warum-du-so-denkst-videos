"""Plan zu "Dieser Zahn gehört nicht Ihnen." Zählt Zeichen und Zeiten und schreibt die Tabellen in k1-zahnarzt.md neu.
Aufruf: python3 horror-figuren/buecher/k1_zahnarzt_plan.py
Zeitplan für den Film: … --json <build>/plan.json
Ohne k1-zahnarzt-zeiten.json sind die Satzlängen GESCHÄTZT (14,5 Zeichen je Sekunde + 0,25 s)."""
import json, os, re, sys
TEMPO, LUFT = 14.5, .25
DAUER = {}
ZEITEN = {}  # echte Wortzeiten: k1-zahnarzt-zeiten.json, Aufbau wie gondel-zeiten-beispiel.json
# Einstellung: Vorlauf, Nachlauf, Größe, Zeilen (wer, Text, Regie, Überlappung; negativ = Pause davor), Tafel, Bild, Hände/Körper, Gefühl, Umgebung im Bild, Geräusch
E = [
 (.15,.55,'nah',[('arzt','Dieser Zahn gehört nicht Ihnen.','ruhig, sie versteht es selbst noch nicht',0)],'ER KANN NUR BLINZELN',
  '**Bild 1.** Die Zange hält einen sauberen Zahn ins Licht der runden Lampe. Dahinter, noch unscharf, sein Gesicht: Er schielt auf den Zahn und reißt die Augen auf.',
  'Rechte Hand im blauen Handschuh umfasst die Zange, der Arm ist mit im Bild. Die Zange dreht den Zahn langsam.','er versteht nichts','Licht wandert über den Zahn','**ein heller Metallton, sonst Stille**'),
 (.25,.45,'nah',[('mann','Wa… wa’ hei’n da’?','lallt, die linke Gesichtshälfte ist taub',0)],'–',
  'Sein Gesicht von vorn. Nur die rechte Mundhälfte bewegt sich, die linke hängt. Er erschrickt über die eigene Stimme.',
  'Die Finger drücken sich in die Lehnen.','verwirrt, es ist ihm peinlich','der Latz hebt sich nicht beim Atmen','Leder knarzt'),
 (.30,.45,'nah',[('arzt','Das sind Sie. Letztes Jahr.','sachlich',0),('arzt','Und das ist von heute.','leiser',-.60)],'RÖNTGEN: BERGER · LETZTES JAHR / HEUTE',
  'Der Bildschirm groß, zwei Röntgenbilder nebeneinander. Erst leuchtet das linke auf: ein normales Gebiss. Dann das rechte: ein anderer Bogen, lange Wurzeln, und dahinter schimmert noch etwas.',
  'Ihr Zeigefinger zeigt erst links, dann rechts.','–','das rechte Bild flackert beim Laden','Klick, tiefer Ton'),
 (.20,.50,'weit',[('arzt','Gleicher Name. Anderer Kiefer.','stellt es fest, kein Vorwurf',0)],'–',
  '**Weltbild:** das ganze Zimmer. Er liegt im Stuhl unter der runden Lampe, sie sitzt daneben, hinter beiden das Fenster und die Nacht. **Auf der Ablage steht der volle Becher Mundwasser, unberührt (H2).**',
  'Sie legt die Zange auf das Tablett.','er schaut zu ihr, sie auf den Bildschirm','Vorhang aus Lamellen wippt','Zange klirrt auf Metall'),
 (.20,.45,'nah',[('arzt','Blinzeln Sie. Einmal heißt ja, zweimal heißt nein.','freundlich, langsam',0)],'–',
  'Ihr Gesicht über ihm, grüne Haube, der Mundschutz hängt unter dem Kinn. Sie zeigt es mit den eigenen Augen vor: einmal blinzeln.',
  'Ein Finger hebt sich, dann zwei.','zugewandt, hellwach','Lampenlicht im Auge','Raum leise'),
 (.15,2.0,'nah',[('arzt','Sind Sie Martin Berger?','–',0)],'JA',
  '**Nur seine Augen, das ganze Bild breit.** Er überlegt keine Sekunde: einmal blinzeln, deutlich und lang.',
  '–','sicher','kleine Lampe spiegelt sich im Auge','ein kurzer tiefer Ton auf das Blinzeln'),
 (.15,2.9,'nah',[('arzt','Wissen Sie, wo Sie vor drei Wochen waren?','vorsichtig',0)],'NEIN',
  'Seine Augen wandern zur Decke, nach links, nach rechts und suchen. Nichts. Sie kommen zu ihr zurück. Zweimal blinzeln.',
  '–','sucht, findet nichts, erschrickt','–','Uhr tickt, zwei tiefe Töne auf das Blinzeln'),
 (.20,.85,'nah',[('arzt','Haben Sie seitdem etwas gegessen?','sie ahnt etwas',0)],'–',
  'Seine linke Hand auf der Lehne. **Der Ehering sitzt am Zeigefinger und ist viel zu weit: Er rutscht bis zum Fingernagel vor (H1).** Die Hand krallt sich fest.',
  'Fünf Finger umfassen die Lehne und drücken zu.','–','der Ring schlackert und klackt auf das Metall','Ring klackt'),
 (2.9,0,'nah',[],'NEIN',
  'Sein Gesicht, näher. Lange nichts. Dann zweimal blinzeln. In seinem Gesicht steht, dass ihm das gerade erst auffällt.',
  '–','nackte Angst','–','Herz setzt ein, zwei tiefe Töne'),
 (.20,.70,'halb',[('arzt','Machen Sie mal ganz weit auf.','betont normal',0)],'–',
  'Sie beugt sich vor und hält ihm den kleinen Spiegel an die Lippen. Er öffnet den Mund. **Der Spiegel berührt fast seine Lippen und bleibt glasklar: kein Atem (H3).**',
  'Ihre rechte Hand hält den Spiegelstiel wie einen Stift.','sie konzentriert, er folgsam','Lampe wird näher gezogen','der Ton steigt'),
 (2.7,0,'nah',[],'–',
  '**Blick in den Mund.** Oben die vordere Zahnreihe, sauber und hell. Das Licht wandert nach hinten. Dahinter steht eine zweite Reihe. Dahinter eine dritte.',
  'Der kleine Spiegel liegt am Rand im Bild.','–','das Licht wandert von Reihe zu Reihe','**0,6 s Stille, dann 1. Schreck** auf die zweite Reihe'),
 (.55,.70,'nah',[('arzt','Alles in Ordnung. Ich notiere nur kurz was.','eine Spur zu freundlich',0)],'–',
  'Ihr Gesicht. Eine halbe Sekunde steht alles darin. Dann lächelt sie, aber nur mit dem Mund. Sie dreht den Bildschirm weg, das Licht auf ihrem Gesicht verschwindet.',
  'Linke Hand schiebt den Bildschirm am Rand zur Seite.','Entsetzen, dann Maske','Bildschirmlicht wandert weg','alle Töne weg, Gelenk quietscht'),
 (2.3,0,'nah',[],'POLIZEI',
  'Unter dem Tablett: Auf ihrem Schoß leuchtet ein Handy. Ein Finger im Handschuh tippt schnell und lautlos: **Bitte kommen Sie leise.**',
  'Linke Hand hält das Handy, der rechte Zeigefinger tippt.','–','Handylicht auf dem grünen Kasack','ganz leises Tippen, Herz'),
 (4.3,0,'nah',[],'HERR BERGER WIRD SEIT DREI WOCHEN VERMISST.',
  'Sein Blick nach oben in die Lampe: **In der spiegelnden Mitte steht groß ihr Handy. Er liest Wort für Wort mit.** Groß, richtig herum.',
  'Ihr Finger am Rand der Spiegelung.','–','die Wörter erscheinen nacheinander','je Wort ein leises Ticken, tiefer Ton steigt'),
 (1.7,0,'nah',[],'–',
  'Nur seine Augen. Sie gehen von Wort zu Wort mit, werden groß und springen dann zu ihr.',
  '–','vermisst? Ich bin doch hier','–','Herz, dann alles weg'),
 (4.9,0,'nah',[],'ETWAS SITZT IN SEINEM GESICHT AUF MEINEM STUHL.',
  'Wieder die Lampe, näher. Der zweite Satz erscheint. Nach „Gesicht“ stockt sie, dann kommt der Rest. Dann noch eine Zeile: **Er weiß es nicht.**',
  'Ihr Finger zittert.','–','Lampenring flackert','**2. Schreck** auf „Gesicht“: tiefer Schlag, danach nichts'),
 (.60,.65,'nah',[('arzt','Ganz ruhig bleiben, Herr Berger.','flüstert fast, rückt dabei weg',0)],'–',
  'Sein Kopf von der Seite. **Vor dem Ohr läuft ein feiner Rand die Wange hinunter, wie bei einer Maske (H4).** Dahinter rollt sie auf dem Hocker lautlos zurück.',
  'Ihre Hand tastet hinter sich nach der Türklinke.','er rührt sich nicht, seine Augen werden nass','–','Rollen auf dem Boden, Uhr'),
 (.45,.75,'nah',[('mann','I… ich ha’ A…','er will sagen, dass er Angst hat',0)],'–',
  'Sein Gesicht von vorn. Er will „Ich habe Angst“ sagen. Bei „A“ geht der Mund auf und bleibt offen. Die Augen merken es zuerst.',
  'Die Hände krallen sich in die Lehnen.','er fleht, dann stutzt er über sich selbst','–','**alles still**, nur seine Stimme bricht ab'),
 (5.4,0,'nah',[],'–',
  '**Stärkster Schreck.** Die Lampe spiegelt sein Gesicht. Der Mund ist offen wie beim Zahnarzt, mehr nicht. Ein Knacken. Dann geht der Kiefer weiter auf, immer weiter, **bis hinter die Ohren, Zahnreihe hinter Zahnreihe**. Seine Augen darüber bleiben die eines Menschen, der Angst vor sich selbst hat. Die Kamera stürzt in den Spiegel. Schluss in der Bewegung.',
  '–','Entsetzen über sich selbst','der Lampenring flackert, das Bild zittert','**1,5 s Stille, ein Knacken, dann der lauteste Schlag des Films**'),
]
NAMEN = {'mann':'HERR BERGER','arzt':'ZAHNÄRZTIN'}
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
    g=sys.argv; z=g[g.index('--zeiten')+1] if '--zeiten' in g else os.path.join(os.path.dirname(os.path.abspath(__file__)),'k1-zahnarzt-zeiten.json')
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
    p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'k1-zahnarzt.md'); m=open(p,encoding='utf8').read()
    for name,inh in dict(TABELLE=tab,ZEICHEN=z,LAENGE=l,DIALOG=D).items():
        m=re.sub(rf'(<!--{name}-->).*?(<!--/{name}-->)',lambda x:x[1]+'\n'+'\n'.join(inh)+'\n'+x[2],m,flags=re.S)
    for h,L in H.items(): m=re.sub(rf'(<!--H{h}-->).*?(<!--/H{h}-->)',lambda x:x[1]+', '.join(L)+x[2],m)
    open(p,'w',encoding='utf8').write(m); print(l[0]); print('\n'.join(z)); print(H)
if __name__=='__main__': main()
