"""Plan zu „Ihre Begleitung hat schon bezahlt.“ Ich bin allein. (Horror Stories, Kennwort tankstelle). Zählt Zeichen und Zeiten und schreibt die Tabellen in k1-tankstelle.md neu.
Aufruf: python3 horror-figuren/buecher/k1_tankstelle_plan.py   |   Zeitplan für den Film: … --json <build>/plan.json
Ohne k1-tankstelle-zeiten.json sind die Satzlängen GESCHÄTZT (14,5 Zeichen je Sekunde + 0,25 s)."""
import json, os, re, sys
TEMPO, LUFT = 14.5, .25
DAUER = {}
ZEITEN = {}
# Einstellung: Vorlauf, Nachlauf, Größe, Zeilen (wer, Text, Regie, Überlappung; negativ = Pause davor), Bild, Hände/Körper, Gefühl, Geräusch
E = [
 (.10,.55,'nah',[('uwe','Ihre Begleitung hat schon bezahlt.','leise, freundlich, müde; schaut knapp an dir vorbei',0)],
  '**Bild 1.** Deine Augen an der Kasse. Der Kassierer, 45, müde, rostrotes Hemd. Hinter ihm die rote Uhr: **{uhr}**. Vorn auf der Theke deine Hand mit dem Autoschlüssel. **Sein Blick geht knapp an dir vorbei, über deine Schulter (H3).** Schrift 1,9 s: **„Du bist allein gekommen.“**',
  'Deine Hand legt den Schlüssel hin.','leer, höflich','**die Glocke über der Tür klingelt zweimal (H4)**, dann sofort seine Stimme'),
 (.30,.55,'halb',[('uwe','Da. In Ihrem Auto.','ganz ruhig',0)],
  'Er dreht den Kassenbildschirm zu dir. Darauf die Kamera von draußen: dein Auto an der Säule, Regen.',
  'Seine Hand liegt am Rand des Bildschirms und dreht ihn.','sachlich','der Arm vom Bildschirm quietscht'),
 (.60,1.20,'nah',[('uwe','Er winkt Ihnen schon die ganze Zeit.','fast nett',0)],
  'Der Bildschirm, groß. **Auf dem Beifahrersitz sitzt ein Mann und winkt in die Kamera.** Oben läuft dieselbe Uhr mit.',
  'Der Mann winkt langsam.','–','Bildrauschen, Regen'),
 (.25,1.05,'nah',[('uwe','Nicht umdrehen. Tun Sie, als wäre nichts.','fast ohne die Lippen zu bewegen',0)],
  'Sehr nah am Kassierer. Sein Mund bewegt sich kaum. **Seine Augen kleben an etwas über deiner Schulter (H3).** Er schluckt.',
  'Er hält sich an der Theke fest.','Angst hinter dem Gesicht','nur noch die Kühlung, tiefer Ton'),
 (.30,.60,'halb',[('uwe','Nehmen Sie den Kaffee. Ich rufe an.','so laut wie ein normaler Satz',0)],
  'Er schiebt dir einen vollen Becher hin. Die andere Hand liegt schon auf dem Telefon neben der Kasse. An der Kasse das Schild der Tankstelle (Wasserzeichen).',
  'Rechte Hand schiebt den Becher, linke liegt auf dem Hörer.','er spielt normal','Becher schabt über die Theke'),
 (.55,.85,'nah',[('uwe','Kein Ton. Die Leitung ist tot.','hört noch einmal hin',0)],
  'Er hat den Hörer am Ohr und schaut dabei über deine Schulter. Dann lässt er ihn langsam sinken.',
  'Linke Hand hält den Hörer.','er hat damit gerechnet','ein Hörer ohne Ton'),
 (.75,1.45,'nah',[('uwe','Trinken Sie. Ganz normal.','leise',0)],
  'Dein Blick sinkt auf den Kaffee. Die Theke ist ruhig, deine Hände sind ruhig. **Trotzdem laufen Ringe durch den Kaffee, einer nach dem anderen.**',
  'Deine Hand liegt am Becher.','–','**dumpfe Schritte, kaum zu hören, mit jedem Ring einer**'),
 (.30,.55,'halb',[('uwe','Damit hat er bezahlt.','leiser',0)],
  'Neben den Becher legt er einen Geldschein, einen erfundenen: blaugrün, mit einer Eule. Zwei Finger schieben ihn zu dir.',
  'Zwei Finger auf dem Schein, dann lassen sie los.','–','Papier'),
 (.15,3.65,'nah',[],
  'Du nimmst den Schein und drehst ihn um. Auf der Rückseite steht mit dickem Stift: **„Uwe liegt unter der Theke. Komm sofort raus.“** Während du liest, **fällt ein zweiter Schatten über deine Hand (H5)**.',
  'Deine Hand dreht den Schein um.','–','Papier, dann wird alles dumpf'),
 (.35,1.10,'nah',[('uwe','Steht da etwas drauf?','zu freundlich',0)],
  'Auf seiner Brust das Schild **„UWE“. Es liegt schief über einem anderen Schild (H1).** Dein Blick geht hoch zu seinem Gesicht. **Er lächelt zum ersten Mal.**',
  'Er hält still.','falsches Lächeln','Stille nach der Frage'),
 (.55,1.15,'halb',[('uwe','Suchen Sie etwas?','das Lächeln bleibt in der Stimme',0)],
  'Dein Blick sinkt neben die Theke. Hinter der Klapptür liegt **ein nasser Straßenschuh** auf der Seite, daneben die Spitze vom zweiten.',
  '–','–','ein Tropfen, tiefer Ton'),
 (.95,.70,'nah',[('uwe','Jetzt ist er ausgestiegen.','ohne Betonung',0)],
  'Der Bildschirm: Der Beifahrersitz ist **leer**, die Autotür steht offen. Die Uhr im Bild: {uhr}.',
  '–','–','Bildrauschen, dann Stille'),
 (.35,1.30,'halb',[],
  '**1. Schreck.** Es schlägt gegen die Scheibe. Dein Blick reißt nach rechts: Direkt hinter dem Glas steht der Mann im grauen Kittel, die Hand flach auf der Scheibe.',
  'Seine Hand knallt auf das Glas.','–','**harter Schlag auf Glas**'),
 (.10,.50,'nah',[('mann','Ich bin Uwe! Kommen Sie raus!','dumpf durch das Glas, laut',0)],
  'Sein Gesicht dicht am Glas, die Scheibe beschlägt. Auf seinem Kittel ein Schild, gerade angesteckt: **„UWE“**. **Auch er schaut nicht dich an, sondern über deine Schulter (H3).**',
  'Hand flach am Glas.','Panik','Stimme dumpf, Regen'),
 (.30,1.35,'halb',[('uwe','Den Mann kenne ich nicht.','kurz, ohne hinzusehen',0)],
  'Dein Blick rutscht an ihm herunter. Alles ist nass. **Seine Schuhe sind trocken (H2).**',
  'Er tritt von einem Fuß auf den anderen.','–','Regen, lauter'),
 (.20,.45,'nah',[('mann','Der Mann da drin arbeitet hier nicht!','dumpf durch das Glas, schnell',0)],
  'Wieder sein Gesicht am Glas. Er zeigt mit dem Daumen auf den Kassierer und lässt dich dabei nicht aus den Augen. Fast nicht.',
  'Daumen zeigt zur Kasse.','drängt','Regen, dumpfe Stimme'),
 (.55,.80,'nah',[('uwe','Das sagt er jede Nacht.','müde, ohne sich zu ärgern',0)],
  'Der Kassierer schüttelt langsam den Kopf. Uhr: {uhr}.',
  'Er wischt mit einem Lappen über die Theke, immer dieselbe Stelle.','müde','Lappen auf der Theke'),
 (.15,.45,'nah',[('mann','Er hat keinen Schlüssel! Fragen Sie ihn!','laut',0)],
  'Der Mann draußen hebt einen Schlüsselbund ans Glas und rüttelt damit.',
  'Ein dicker Schlüsselbund in der Faust.','fast wütend','Schlüssel klirren am Glas'),
 (1.25,.60,'nah',[('uwe','Ich brauche keinen.','nach einer zu langen Pause',0)],
  'Der Kassierer sagt erst nichts. Der Lappen bleibt stehen. Dann lächelt er wieder.',
  'Der Lappen hält an.','ertappt, dann glatt','eine Lücke, in der nur die Uhr tickt'),
 (.25,.45,'nah',[('uwe','Um Mitternacht geht die Tür von selbst zu.','erklärt es wie eine Regel',0),('uwe','Dann kommt keiner mehr rein.','nickt',-.30),('uwe','Und keiner raus.','das Lächeln ist weg',-.45)],
  'Der Kassierer, hinter ihm groß die Uhr: **{uhr}**, die Sekunden laufen. Erst beim letzten Satz wird er ernst.',
  'Sein Daumen zeigt kurz nach hinten zur Uhr.','ruhig, dann ehrlich','die Uhr tickt jetzt hörbar'),
 (.0,3.20,'halb',[],
  'Der Mann draußen hebt den Arm und zeigt. **Nicht auf den Kassierer. Auf dich.** Dann wandert sein Finger ein Stück höher, über dich hinweg.',
  'Ausgestreckter Arm, Finger am Glas.','Entsetzen','**fast still, nur der Regen**'),
 (.25,.85,'halb',[('uwe','Sehen Sie? Er will nur Sie.','leise',0),('uwe','Er saß in Ihrem Auto. Nicht ich.','eindringlich',-.40)],
  'Der Kassierer beugt sich über die Theke zu dir, näher als je zuvor. Uhr: {uhr}.',
  'Beide Hände flach auf der Theke, neben deinem Schlüssel.','eindringlich','Uhr tickt'),
 (.30,1.20,'nah',[('uwe','Bitte. Nicht umdrehen.','nur noch Luft',0)],
  'Der Kassierer weicht einen Schritt zurück, bis er am Regal steht. Seine Augen gehen langsam höher, **als würde hinter dir etwas wachsen (H3).**',
  'Die Hände halb erhoben.','Todesangst','ein Atmen, das keinem gehört'),
 (.20,.55,'nah',[('mann','Sehen Sie es nicht an!','die Stimme kippt',0)],
  'Der Mann draußen. Er meint nicht den Kassierer. **Sein Blick geht weit über deinen Kopf (H3).**',
  'Er schüttelt den Kopf.','Panik','Regen, hoher Ton beginnt'),
 (.10,.35,'nah',[('mann','Raus da! Jetzt!','schlägt gegen das Glas',0)],
  'Der Mann draußen schlägt gegen die Scheibe, sie zittert.',
  'Zweimal mit der flachen Hand.','fleht','Schläge auf Glas'),
 (.15,.45,'nah',[('uwe','Bleiben Sie bei mir. Hier ist Licht.','fleht, leise',0)],
  'Der Kassierer streckt dir die offene Hand über die Theke hin. Uhr: {uhr}.',
  'Offene Hand, sie zittert.','fleht','Geigen ziehen leise an'),
 (.20,3.30,'halb',[('uwe','Was machen Sie?','wartet auf dich',0)],
  'Beide im Bild: links der Kassierer, rechts hinter dem Glas der Mann. Zwischen ihnen die Uhr. Schrift **A · Raus zum Auto**, dann **B · Hier drin bleiben**. Sie warten. Die letzten Sekunden laufen.',
  'Beide halten still und starren über deine Schulter.','Hoffen','Uhr tickt, Geigen'),
 (.0,1.60,'nah',[],
  '**0:00:00.** Der Riegel in der Tür fährt zu, die Lampe daran springt von Grün auf Rot. Draußen sinkt die Hand des Mannes vom Glas.',
  '–','–','**Klack.** Alles andere reißt ab'),
 (.0,3.60,'nah',[],
  'Der Bildschirm springt um: **Kamera 2, der Laden.** Ein dunkler Umriss von hinten, das bist du. **Dicht hinter dir steht etwas, lang und weiß wie Wachs, und beugt sich über deine Schulter.** Sein Kopf liegt quer auf dem Hals. Langsam dreht er sich zur Kamera.',
  'Lange Finger schweben links und rechts neben deinem Kopf.','–','**völlige Stille**, dann reißt etwas Feuchtes'),
 (.0,1.45,'nah',[],
  '**Stärkster Schreck.** Du drehst dich um. Das Gesicht ist schon da, **quer**, größer als das Bild, zwei schwarze Augen. Wo der Mund war, ist Haut. Sie spannt sich, sie reißt, dahinter Zähne. Hinter ihm die verriegelte Tür mit dem roten Licht. Harter Schnitt.',
  'Seine Finger schließen sich von beiden Seiten.','–','**der lauteste Moment:** Schrei, Schlag, sofort Schluss'),
]
RIEGEL = next(i for i,e in enumerate(E,1) if '**0:00:00.**' in e[4])   # Einstellung, in der es genau 0:00:00 ist; die Uhr im Bild zählt von dort rückwärts (plan.json: null)
NAMEN = {'uwe':'KASSIERER','mann':'MANN DRAUSSEN'}
def laenge(w,i,t): return ZEITEN[f'{w}{i}']['dauer'] if f'{w}{i}' in ZEITEN else DAUER.get((w,i), len(t)/TEMPO+LUFT)
def nur(x): return re.sub(r'[^a-zäöüß0-9]','',x.lower())
def teile(s):  # einzelne Zeichen wie „…“ hängen am Wort davor, denn in der Aufnahme sind sie kein eigenes Wort
    o=[]
    for x in s.split():
        if o and not nur(x): o[-1]+=' '+x
        else: o.append(x)
    return o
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
    W=teile(s); p=[.28 if x[-1] in '.!?…' else .10 if x[-1]==',' else 0 for x in W[:-1]]+[0]; g=[len(x)+1.5 for x in W]; k=max(.4,(b-a-sum(p)))/sum(g); q=(b-a)/(k*sum(g)+sum(p)); o=[]; t=a
    for x,y,z in zip(W,g,p): o.append(dict(t=x,a=round(t,3),b=round(t+y*k*q,3))); t+=(y*k+z)*q
    return o
def zeit(s): s=round(s+1e-6,1); return f"{int(s//60)}:{s%60:04.1f}".replace('.',',')
def main():
    g=sys.argv; z=g[g.index('--zeiten')+1] if '--zeiten' in g else os.path.join(os.path.dirname(os.path.abspath(__file__)),'k1-tankstelle-zeiten.json')
    if '--zeiten' in g or os.path.exists(z): offen=lies_zeiten(z); print(f'Echte Wortzeiten: {len(ZEITEN)} Sätze'+(f', noch geschätzt: {", ".join(offen)}' if offen else ', vollständig'),file=sys.stderr)
    SZ=[]; ZL={}; t=0; n={}; gr={}; voll={}; T=[]; H={}; D=[]; text=[]
    for k,(vor,nach,g,Z,bild,hand,gef,ton) in enumerate(E,1):
        a=t; t+=vor; sp=[]
        for w,s,regie,ueb in Z:
            i=n.get(w,0); n[w]=i+1; voll.setdefault(w,[]).append((s,regie))
            t-=ueb; b=t; t+=laenge(w,i,s); ZL[f'{w}{i}']=dict(wer=w,text=s,sz=k,a=round(b,3),b=round(t,3),w=[dict(t=x,a=round(b+p,3),b=round(b+q,3)) for x,p,q in ZEITEN[f'{w}{i}']['w']] if f'{w}{i}' in ZEITEN else woerter(s,b+.05,t-.12)); sp.append(f"**{NAMEN[w]}** ({regie}): {s}")
            D.append(f"- {zeit(b)} **{NAMEN[w]}** ({regie}): {s}")
        t+=nach; SZ.append([k,round(a,3),round(t,3)]); gr[g]=gr.get(g,0)+t-a
        for h in re.findall(r'\(H(\d)\)',bild+ton): H.setdefault(int(h),[]).append(f"{zeit(a)} (E{k})")
        T.append(f"| {k} | {zeit(a)}–{zeit(t)} | {g} | {bild} | {hand} | {gef} | {ton} | {'<br>'.join(sp) or '–'} |")
    if '--json' in sys.argv: json.dump(dict(fps=30,dauer=round(t,3),null=SZ[RIEGEL-1][1],szenen=SZ,zeilen=ZL),open(sys.argv[sys.argv.index('--json')+1],'w')); return
    NUL=SZ[RIEGEL-1][1]; uhr=lambda a:(lambda s:f"{int(s//3600)}:{int(s%3600//60):02d}:{int(s%60):02d}")(86400-NUL+a+.5)
    T=[x.replace('{uhr}',uhr(SZ[i][1])) for i,x in enumerate(T)]
    tab=["| Nr. | Zeit | Größe | Bild | Hände, Körper | Gefühl | Geräusch | Text |","|---|---|---|---|---|---|---|---|"]+T
    ges=sum(len(s) for L in voll.values() for s,_ in L)
    z=["| Rolle | Sätze (Einstellungen mit Text) | Zeichen |","|---|---|---|"]+[f"| {NAMEN[w]} | {len(L)} | {sum(len(s) for s,_ in L)} |" for w,L in voll.items()]+[f"| **zusammen** | {sum(map(len,voll.values()))} | **{ges}** |"]
    z+=["",f"Gezählt per Programm, mit Leerzeichen und Satzzeichen, ohne Namen und ohne Regie-Wörter. Dazu kommen beim Aufnehmen kurze Regie-Angaben und Pausen."]
    l=[f"Länge {'mit echten Wortzeiten' if len(ZEITEN)==sum(map(len,voll.values())) else 'geschätzt'}: **{zeit(t)}**. Davon weit {gr.get('weit',0)/t:.0%}, halb {gr['halb']/t:.0%}, nah {gr['nah']/t:.0%}.{'' if ZEITEN else ' Satzlängen sind geschätzt (14,5 Zeichen je Sekunde) und werden an die echte Aufnahme angepasst.'}"]
    p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'k1-tankstelle.md'); m=open(p,encoding='utf8').read()
    for name,inh in dict(TABELLE=tab,ZEICHEN=z,LAENGE=l,DIALOG=D).items():
        m=re.sub(rf'(<!--{name}-->).*?(<!--/{name}-->)',lambda x:x[1]+'\n'+'\n'.join(inh)+'\n'+x[2],m,flags=re.S)
    for h,L in H.items(): m=re.sub(rf'(<!--H{h}-->).*?(<!--/H{h}-->)',lambda x:x[1]+', '.join(L)+x[2],m)
    open(p,'w',encoding='utf8').write(m); print(l[0]); print('\n'.join(z)); print(H)
if __name__=='__main__': main()
