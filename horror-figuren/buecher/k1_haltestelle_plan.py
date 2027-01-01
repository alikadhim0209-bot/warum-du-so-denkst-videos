"""Plan zu "Die Blinde grüßt jemanden neben mir. Da sitzt keiner." (Horror Stories, Kennwort haltestelle). Zählt Zeichen und Zeiten und schreibt die Tabellen in k1-haltestelle.md neu.
Aufruf: python3 horror-figuren/buecher/k1_haltestelle_plan.py   |   Zeitplan für den Film: … --json <build>/plan.json
Ohne k1-haltestelle-zeiten.json sind die Satzlängen GESCHÄTZT (14,5 Zeichen je Sekunde + 0,25 s)."""
import json, os, re, sys
TEMPO, LUFT = 14.5, .25
DAUER = {}
ZEITEN = {}
# Einstellung: Vorlauf, Nachlauf, Größe, Zeilen (wer, Text, Regie, Überlappung; negativ = Pause davor), Bild, Hände/Körper, Gefühl, Geräusch
E = [
 (.10,.35,'nah',[('hedda','Guten Abend, Sie beide.','freundlich, mit einem kleinen Nicken',0)],
  '**Bild 1.** Deine Augen auf der Bank im Wartehaus. Hedda sitzt links neben dir, ganz nah, und nickt erst zu dir und dann **an dir vorbei, auf den Platz rechts von dir**. Schrift 1,9 s: **„Neben dir sitzt keiner.“**',
  'Ihre linke Hand liegt auf dem weißen Stock.','warm, höflich','Regen auf dem Glasdach, ihre Stimme sofort'),
 (.45,.45,'halb',[('hedda','Sie sehen keinen. Ich auch nicht.','trocken, mit einem Lächeln',0)],
  'Dein Blick geht nach rechts. **Die Bank ist leer.** Das Regenwasser läuft in dünnen Bahnen über den Sitz, aber **um eine Stelle läuft es herum (H1)**. Dahinter leuchtet das Plakat (Wasserzeichen).',
  'Dein rechtes Knie, deine Hand darauf.','–','Regen, ein Tropfen auf Blech'),
 (.15,.40,'nah',[('hedda','Aber ich höre drei atmen.','ruhig, sicher',0),('hedda','Sie. Mich. Und noch einen.','zählt ab',-.20)],
  'Hedda wendet dir das Ohr zu und lauscht. Dann zeigt ihre Hand auf dich, auf sich selbst und **an dir vorbei**.',
  'Offene Hand: zu dir, an die eigene Brust, an dir vorbei.','aufmerksam, noch freundlich','Regen wird leiser, man hört Atem'),
 (.15,.35,'halb',[('hedda','Halten Sie mal die Luft an.','leise, neugierig',0)],
  'Dein Blick geht hoch zur Anzeige: **NACHTBUS 3 MIN**. Dahinter nasse Landstraße, eine Laterne, sonst nichts. Vor dir steht dein Atem als Wolke in der Kälte.',
  '–','–','Summen der Anzeige'),
 (.10,5.75,'nah',[('hedda','Ich auch.','holt Luft',0)],
  '**Mitmachen, 5 Sekunden gezählt.** Hedda holt Luft und macht den Mund zu. Ihre Finger zählen herunter, groß im Bild 5, 4, 3, 2, 1. Dein Atem ist weg, ihrer auch. Bei 2 geht dein Blick nach rechts: **Über dem leeren Platz steht eine Atemwolke.** Noch eine.',
  'Ihre Hand oben, ein Finger nach dem anderen klappt ein.','Sie lauscht, das Lächeln verschwindet','**fast still, nur ein fremder Atemzug**'),
 (.20,.40,'nah',[('hedda','Einer atmet weiter.','flüstert',0)],
  'Hedda, ganz nah. Sie schaut nicht zu dir, sie hält dir das Ohr hin. Die Augen werden groß.',
  'Ihre Hand sinkt.','Sie begreift, es stimmt','ein langes Ausatmen von rechts'),
 (.0,2.35,'weit',[],
  '**1. Schreck.** Die nasse Scheibe vor euch. Darin die Bank wie im Spiegel: links Hedda, in der Mitte hängt der Fahrplan genau vor dir, und **rechts sitzt einer**. Groß, tropfnass, Hut, der Kopf gesenkt. Die Brust hebt sich.',
  '–','–','Stille, dann tiefer Schlag'),
 (.0,2.30,'halb',[],
  'Dein Blick reißt nach rechts. **Leer.** Vom Dach tropft es auf den Platz, aber **die Tropfen zerplatzen in der Luft**, in Schulterhöhe, und laufen an etwas herunter, das du nicht siehst.',
  'Deine Hand zuckt vom Knie weg.','–','Tropfen auf nassem Stoff, kein Blech'),
 (.15,.30,'nah',[('hedda','Ab jetzt sag ich du. Sonst denkt er, ich meine ihn.','ganz leise, schnell',0)],
  'Hedda greift nach deinem Arm und beugt sich zu dir. Ihr Gesicht ist fest, sie lässt dich nicht allein.',
  'Ihre rechte Hand hält deinen linken Unterarm.','Angst, aber sie führt dich','Regen dumpf, Herzschlag beginnt'),
 (.05,.35,'nah',[('hedda','Sprich nicht mit ihm.','befiehlt',0),('hedda','Und sag nie, dass er da ist.','jedes Wort einzeln',-.20)],
  'Noch näher. Ein Finger an ihren Lippen, dann hebt sie ihn: die zweite Regel.',
  'Zeigefinger vor dem Mund.','sehr ernst','nur ihr Flüstern'),
 (.25,1.55,'halb',[('hedda','Wie lange noch?','fragt dich, sie sieht die Anzeige ja nicht',0)],
  'Die Anzeige: **1 MIN**. Sie flackert. **2 MIN.** Die Zeit geht rückwärts.',
  '–','–','Klack der Anzeige, danach tiefes Brummen'),
 (1.25,.45,'weit',[('hedda','Warum atmest du so schnell?','besorgt',0)],
  'Wieder die Scheibe. Rechts ist der Platz jetzt leer. **Er sitzt auf der anderen Seite, direkt neben IHR (H2)**, den Mund an ihrem Ohr. Sie merkt es nicht. Und du darfst es ihr nicht sagen.',
  '–','Sie lächelt dir Mut zu','feuchtes Atmen, ganz nah'),
 (.20,1.35,'halb',[('hedda','Was tropft da vor deinen Füßen?','horcht nach unten',0)],
  'Dein Blick geht nach unten: deine Knie, deine Schuhe. Ihr Stock zeigt auf den Boden vor dir. Dort stehen **zwei nasse Fußabdrücke, der dritte entsteht gerade (H3)**, barfuß, viel zu lang, die Zehen zu dir.',
  'Die Stockspitze tippt auf den Boden.','–','tock, tock, dann ein nasses Klatschen'),
 (.0,2.70,'weit',[],
  'Licht von links. **Der Nachtbus kommt** durch den Regen, Scheinwerfer, Wischer, Wasser spritzt. Er bremst weich und nickt.',
  '–','–','Motor, Reifen im Wasser, Bremse'),
 (.55,.45,'halb',[('hedda','Steig nicht ein.','hält dich fest',0),('hedda','Ich höre darin niemanden atmen.','lauscht, flüstert',-.30)],
  'Die Tür geht auf, warmes Licht fällt heraus. Leere Sitze. **Der Platz am Lenkrad ist leer (H4).**',
  'Ihre Hand an deinem Ärmel.','–','Zischen der Tür, sonst nichts, auch kein Motor'),
 (.85,1.05,'halb',[('er','Einsteigen.','gehaucht, genau am rechten Ohr',0)],
  'Dein Blick geht langsam nach rechts. Leer. Nur **eine Atemwolke, direkt vor deinem Gesicht**.',
  'Deine Hand krallt sich in dein Knie.','–','**erstes Flüstern von rechts, ganz nah**'),
 (.15,2.95,'nah',[('hedda','Was machst du?','fleht, wartet auf dich',0)],
  'Hedda, so nah wie noch nie, und hinter dir steht die Tür offen. Schrift **A · Einsteigen**, dann **B · Sitzen bleiben**. Sie wartet auf deine Antwort.',
  'Sie hält deinen Arm mit beiden Händen.','Flehen','alles weg, auch das Herz'),
 (.0,2.25,'weit',[],
  'Im Bus geht das Licht aus, und **die Scheibe wird zum Spiegel**. Hedda sitzt links. In der Mitte, hinter dem Fahrplan, wo du sitzt, **wächst ein nasser Kopf mit Hut hoch. Er sitzt auf deinem Schoß.** Er schaut zu Hedda. Dann dreht er das Gesicht zu dir.',
  'Lange Finger links und rechts neben dem Fahrplan.','–','ein Klacken, dann gar nichts'),
 (.0,1.15,'nah',[],
  '**Stärkster Schreck.** Er ist nicht mehr in der Scheibe. Er ist vor dir. Ein Auge schaut nach links, eins nach rechts, dann springen beide auf dich. Der Mund geht viel zu weit auf, und **im Mund sitzt noch ein Gesicht, das Luft holt**. Harter Schnitt.',
  'Seine langen Finger greifen nach dir.','–','**der lauteste Moment:** Einatmen wie ein Schrei, Schlag, sofort Schluss'),
]
NAMEN = {'hedda':'HEDDA','er':'ER'}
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
    g=sys.argv; z=g[g.index('--zeiten')+1] if '--zeiten' in g else os.path.join(os.path.dirname(os.path.abspath(__file__)),'k1-haltestelle-zeiten.json')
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
    p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'k1-haltestelle.md'); m=open(p,encoding='utf8').read()
    for name,inh in dict(TABELLE=tab,ZEICHEN=z,LAENGE=l,DIALOG=D).items():
        m=re.sub(rf'(<!--{name}-->).*?(<!--/{name}-->)',lambda x:x[1]+'\n'+'\n'.join(inh)+'\n'+x[2],m,flags=re.S)
    for h,L in H.items(): m=re.sub(rf'(<!--H{h}-->).*?(<!--/H{h}-->)',lambda x:x[1]+', '.join(L)+x[2],m)
    open(p,'w',encoding='utf8').write(m); print(l[0]); print('\n'.join(z)); print(H)
if __name__=='__main__': main()
