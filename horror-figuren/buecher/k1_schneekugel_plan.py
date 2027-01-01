"""Plan zu "In der Schneekugel brennt Licht." Zählt Zeichen und Zeiten und schreibt die Tabellen in k1-schneekugel.md neu.
Aufruf: python3 horror-figuren/buecher/k1_schneekugel_plan.py
Zeitplan für den Film: … --json <build>/plan.json
Ohne k1-schneekugel-zeiten.json sind die Satzlängen GESCHÄTZT (14,5 Zeichen je Sekunde + 0,25 s)."""
import json, os, re, sys
TEMPO, LUFT = 14.5, .25
DAUER = {}
ZEITEN = {}  # echte Wortzeiten: k1-schneekugel-zeiten.json, Aufbau wie gondel-zeiten-beispiel.json
# Einstellung: Vorlauf, Nachlauf, Größe, Zeilen (wer, Text, Regie, Überlappung; negativ = Pause davor), Tafel, Bild, Hände/Körper, Gefühl, Umgebung im Bild, Geräusch
E = [
 (.30,.45,'nah',[('du','Das ist unser Haus. Und da ist gerade keiner.','leise, ungläubig, zweiter Satz langsamer',0)],'WIR SIND IM URLAUB',
  '**Bild 1.** Aus der Kugel heraus: vorn das verschneite Stadthaus mit der roten Tür, dahinter am Himmel, hinter dem Glas, ein riesiges braunes Auge. **Im Flur geht das Licht an.**',
  '–','Neugier kippt','Schnee rieselt, das Auge blinzelt','**ein Lichtschalter, trocken und nah**, sonst nur Glasrauschen'),
 (.30,.40,'halb',[('frau','Wer hat dann das Licht angemacht?','halb im Spaß',0)],'–',
  'Die Hütte, warm: Holzwände, rote Lampe, Fenster mit karierten Vorhängen. Beide sitzen am Tisch vor der Kugel, daneben Geschenkpapier und die Tasse (Wasserzeichen).',
  'Er stützt sich auf den Tisch, sie lehnt sich zu ihm.','er ernst, sie belustigt','Schnee vor dem Fenster, Kaminlicht','Kamin knistert'),
 (.55,.60,'nah',[('du','Sogar die rote Tür stimmt. Guck.','zeigt es ihr',0)],'Handyfoto: ZUHAUSE',
  '**Der Beweis:** Er hält das Handy neben die Kugel. Auf dem Foto steht dasselbe Haus bei Tag, darunter „Zuhause“.',
  'Rechte Hand hält das Handy, Bildschirm zur Kamera.','–','Licht in der Kugel bleibt an','Handy tippt auf Holz'),
 (.50,.55,'nah',[('frau','Da klebt was drunter. Zwei von zwei.','liest vor',0)],'2 VON 2',
  '**Die Unterseite der Kugel (H1):** Er kippt sie, auf dem Holzboden klebt ein Schild „2 von 2“. Der Schnee in der Kugel rutscht mit.',
  'Beide Hände am Sockel.','–','Schnee wirbelt auf','Holz schabt, Wasser gluckst'),
 (.15,.70,'halb',[('du','Und die erste?','ahnungslos',0),('frau','Kam zu uns nach Hause. Liegt im Schlafzimmer.','wird beim Reden langsamer',-.35)],'–',
  'Beide Gesichter. Beim Wort Schlafzimmer sehen sie sich an.',
  'Seine Hände stellen die Kugel zurück.','sie merkt es mitten im Satz','Lampe schaukelt kaum merklich','Kamin setzt aus'),
 (.60,.55,'nah',[('du','Da. Am Gartentor steht einer.','fast tonlos',0)],'NOCH 4: GARTENTOR',
  '**Die Kugel groß:** Am Gartentor steht eine dunkle, viel zu lange Gestalt. Im Schlafzimmer oben sieht man das Paket mit der roten Schleife (H2).',
  '–','–','Schnee legt sich auf die Schultern der Gestalt','**tiefer Ton beginnt**'),
 (.20,.40,'nah',[('frau','Ruf die Nachbarin an. Schnell.','drängend',0)],'–',
  'Ihr Gesicht nah, der Blick springt von der Kugel zu ihm. **Für zwei Sekunden sieht keiner in die Kugel.**',
  'Hände im Schoß.','Sorge','–','Freizeichen'),
 (.50,.45,'nah',[('du','Er ist schon drin.','atmet ein',0)],'NOCH 3: FLUR',
  'Wieder die Kugel: Gartentor leer, **Spuren im Schnee bis zur Tür, die rote Tür steht offen.** Im Flurfenster der lange Schatten.',
  '–','–','Spuren im Schnee','**1. Schreck:** kurzer harter Schlag'),
 (.35,.45,'nah',[('du','Frau Kranz? Brennt bei uns Licht?','bemüht ruhig',0),('nach','Ja, im Flur. Ich geh mal rüber.','freundlich, resolut, durchs Telefon',-.30)],'FRAU KRANZ · 00:04',
  'Das Handy liegt auf dem Tisch, Lautsprecher an. Dahinter sein Gesicht. Bei „rüber“ geht sein Blick zur Kugel.',
  'Seine Hand liegt neben dem Handy.','Hoffnung, dann Schreck','Wellen auf dem Bildschirm','Telefonstimme'),
 (.45,.50,'nah',[('nach','Ihre Haustür steht ja offen.','wundert sich',0)],'NOCH 2: TREPPE',
  'Die Kugel: Eine zweite, kleine Figur im roten Mantel läuft durch den Garten, ihre Taschenlampe malt einen hellen Kegel. **Die Gestalt steht jetzt im Treppenfenster.**',
  '–','–','Lichtkegel wandert','kleine Schritte im Schnee, wie durch Glas'),
 (.50,.80,'halb',[('nach','Hallo? Ist da jemand?','ruft ins Haus',0)],'–',
  '**Jetzt sind wir im Haus, in echter Größe:** Die Nachbarin steht im kühlen Flur und leuchtet nach links. **Hinter ihr, oben auf der Treppe, steht die Gestalt, der Kopf schief unter der Decke.**',
  'Rechte Hand an der Taschenlampe.','sie wachsam','Atem als Hauch, offene Tür','Dielen knarren einmal'),
 (.10,.35,'nah',[('frau','Er steht hinter ihr!','presst es heraus',0),('du','Raus da! Sofort raus!','schreit ins Telefon',-.05)],'–',
  'Beide über der Kugel, das kalte Licht im Gesicht.',
  'Er packt die Kugel.','Panik','kaltes Licht flackert auf den Gesichtern','Herz schnell'),
 (.35,.55,'nah',[('nach','Was? Hier ist doch keiner.','dreht sich um, arglos',0)],'–',
  'Ihr Gesicht nah. **Von oben senkt sich hinter ihr langsam das bleiche Gesicht der Gestalt ins Bild, kopfüber.**',
  'Lampe zeigt in die falsche Richtung.','sie ahnt nichts','Lampe flackert','**2. Schreck:** Stille, dann ein einziges Einatmen dicht am Ohr'),
 (1.55,0,'nah',[],'–',
  '**Er schüttelt die Kugel,** um ihn aufzuhalten. Das Haus verschwindet im weißen Wirbel.',
  'Beide Hände fest um das Glas.','verzweifelt','Schnee wirbelt, Tasse wackelt','Glas und Wasser, hart geschüttelt'),
 (.15,.65,'weit',[('nach','Hilfe! Hier fällt alles um!','schreit',0)],'–',
  '**Im Flur kippt die Welt:** Schrank, Schirmständer, Bilder und Schuhe stürzen zur Seite. Die Nachbarin klammert sich an den Treppenpfosten, der Schnee fegt durch die offene Tür.',
  'Beide Arme um den Pfosten.','Todesangst','alles fällt nach echter Schwerkraft','**3. Schreck: Poltern, Glas, ihr Schrei**'),
 (.55,.75,'nah',[('du','Das war ich.','begreift es',0)],'–',
  'Er erstarrt, die Kugel in den Händen. Der Schnee sinkt.',
  'Er stellt die Kugel ganz langsam ab.','Entsetzen über sich selbst','Flocken fallen im Glas','**alles still**'),
 (.35,.40,'nah',[('nach','Ich bin draußen! Ich bin draußen!','außer Atem, erleichtert',0)],'–',
  'Die Kugel: Die kleine rote Figur rennt durch das Gartentor hinaus. Sie ist heil.',
  '–','–','neue Spuren im Schnee','Schritte, Atem, dann legt sie auf'),
 (.10,.50,'halb',[('frau','Und wo ist er?','flüstert',0)],'–',
  'Beide atmen auf. Dann hört sie auf zu lächeln.',
  'Ihre Hand auf seinem Arm.','Erleichterung bricht ab','–','Kamin knackt'),
 (.55,.50,'nah',[('du','Im Schlafzimmer. Er hält was Rundes.','kneift die Augen zusammen',0)],'NOCH 1: SCHLAFZIMMER',
  'Oben geht das Licht an. Die Gestalt steht im Schlafzimmerfenster. **Das Paket auf dem Bett ist offen.**',
  '–','–','Licht geht oben an','Lichtschalter wie am Anfang'),
 (.90,.80,'nah',[('frau','Das ist unsere Hütte. Das sind ja wir.','Stimme bricht weg',0)],'1 VON 2',
  '**Die Wendung (H1):** Die Gestalt hält selbst eine Schneekugel, auf dem Sockel „1 von 2“. Darin die Holzhütte: das Fenster, die rote Lampe, zwei winzige Menschen am Tisch, einer im grünen Pulli.',
  'Zu lange Finger um das Glas.','–','winzige rote Lampe leuchtet','Musik weg, nur ein hoher dünner Ton'),
 (.45,.60,'nah',[('du','Nein. Bitte nicht schütteln.','kaum Stimme',0)],'–',
  'Die Hütte. Beide starren nach oben, die Kugel steht vergessen vor ihnen. **Hinter ihnen zieht etwas Bleiches am Fenster vorbei und bleibt stehen (H3).**',
  'Sie greift nach seinem Arm.','blankes Entsetzen','Lampe beginnt zu pendeln','**Stille**'),
 (1.7,0,'nah',[],'–',
  'Das Gesicht der Gestalt über der Kugel. Der Kopf legt sich schief, **die blassen Augen werden groß, sie lächelt. Die Hände kippen die Kugel.**',
  'Finger schließen sich.','vorfreudig','–','Fingernägel auf Glas'),
 (5.4,0,'weit',[],'–',
  '**Stärkster Schreck.** Alles in der Hütte kippt: Tisch, Sofa und Sessel rutschen, die Lampe hängt schief, Bücher fallen, **Schnee wirbelt IM Zimmer. Am Fenster geht ein riesiges, blasses Auge auf (H4)** und die Kamera stürzt darauf zu. Schluss in der Bewegung, kein Schwarz.',
  'Beide werden zur Seite gedrückt.','Todesangst','Lampe flackert, Papier fliegt','**erst fast still, dann Holz, Glas und der lauteste Schlag des Films, wenn das Auge aufgeht**'),
]
NAMEN = {'du':'DU','frau':'FRAU','nach':'NACHBARIN'}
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
    g=sys.argv; z=g[g.index('--zeiten')+1] if '--zeiten' in g else os.path.join(os.path.dirname(os.path.abspath(__file__)),'k1-schneekugel-zeiten.json')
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
    l=[f"Länge {'mit echten Wortzeiten' if len(ZEITEN)==sum(map(len,voll.values())) else 'geschätzt'}: **{zeit(t)}**. Davon weit {gr['weit']/t:.0%}, halb {gr['halb']/t:.0%}, nah {gr['nah']/t:.0%}.{'' if ZEITEN else ' Satzlängen sind geschätzt (14,5 Zeichen je Sekunde) und werden an die echte Aufnahme angepasst.'}"]
    p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'k1-schneekugel.md'); m=open(p,encoding='utf8').read()
    for name,inh in dict(TABELLE=tab,ZEICHEN=z,LAENGE=l,DIALOG=D).items():
        m=re.sub(rf'(<!--{name}-->).*?(<!--/{name}-->)',lambda x:x[1]+'\n'+'\n'.join(inh)+'\n'+x[2],m,flags=re.S)
    for h,L in H.items(): m=re.sub(rf'(<!--H{h}-->).*?(<!--/H{h}-->)',lambda x:x[1]+', '.join(L)+x[2],m)
    open(p,'w',encoding='utf8').write(m); print(l[0]); print('\n'.join(z)); print(H)
if __name__=='__main__': main()
