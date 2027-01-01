"""Plan zu "Dein Handy zeigt dich. Schlafend. Gerade eben." (Horror Stories, Kennwort schlaffoto). Zählt Zeichen und Zeiten und schreibt die Tabellen in k1-schlaffoto.md neu.
Aufruf: python3 horror-figuren/buecher/k1_schlaffoto_plan.py   |   Zeitplan für den Film: … --json <build>/plan.json
Ohne k1-schlaffoto-zeiten.json sind die Satzlängen GESCHÄTZT (14,5 Zeichen je Sekunde + 0,25 s)."""
import json, os, re, sys
TEMPO, LUFT = 14.5, .25
DAUER = {}
ZEITEN = {}
# Einstellung: Vorlauf, Nachlauf, Größe, Zeilen (wer, Text, Regie, Überlappung; negativ = Pause davor), Bild, Hände/Körper, Gefühl, Geräusch
E = [
 (.10,.30,'nah',[('lea','Warum läufst du seit einer Stunde hin und her?','flüstert, genervt, müde',0)],
  '**Bild 1.** Deine Augen im Bett: Das Handy in deiner Hand, darauf groß ein Foto. **Ein Bett von oben, darin du, schlafend**, nur Decke, Umriss und ein Arm. Darüber „FOTO 1 · 3:12 UHR · GERADE EBEN“ und „ABSTAND 2,40 m“. Oben rechts Lea im Videoanruf. Haken-Schrift 1,9 s: **„DAS BIST DU. GERADE EBEN.“** Am Handy die Ladestation mit dem Wasserzeichen.',
  'Deine rechte Hand hält das Handy, langer Ärmel.','–','Setzt sofort ein: ihre Stimme aus dem Handy, darunter Schritte durch die Decke'),
 (.10,.25,'nah',[('lea','Ich hör dich durch die Decke.','flüstert, zeigt nach oben',0)],
  'Lea groß auf dem Handy, sie schaut dir genau in die Augen. Küche, eine Hängelampe über ihr. **Die Lampe schwingt leicht (H3)**, sie merkt es nicht.',
  'Ein Finger zeigt nach oben.','genervt, dann fragend','tock, tock, tock, Schritte über ihr'),
 (.15,.55,'weit',[('lea','Warte mal. Du liegst ja im Bett.','stockt',0)],
  'Am Handy vorbei: deine Knie unter der Decke, das Zimmer im blauen Mondlicht, **die Hausschuhe stehen ordentlich vor dem Bett**. Keiner läuft hier herum.',
  'Deine Hand sinkt mit dem Handy ein Stück.','–','Schritte hören auf'),
 (.10,.35,'nah',[('lea','Wer läuft dann bei dir rum?','ganz leise',0),('lea','Du sagst nichts?','wartet auf dich',-1.35),('lea','Dann bist das nicht du.','begreift',-.30)],
  'Lea ganz nah. Nach der Frage **wartet sie und schaut dich an**, über eine Sekunde, ohne ein Wort.',
  '–','Angst, sie hält die Luft an','Stille, nur ihr Atem'),
 (.0,1.35,'halb',[],
  'Im Handylicht **rieselt Staub von oben auf die Decke (H2)**. Dann ein Blitz, von oben, das ganze Zimmer einmal weiß.',
  'Dein Ellbogen zuckt, das Handy wackelt.','–','Putz rieselt, **Klick eines Fotos, von oben, nicht aus dem Handy**'),
 (.10,.25,'nah',[('lea','Was blitzt da bei dir?','erschrocken',0)],
  '**FOTO 2**: dasselbe Bett von oben, viel näher. Du bist wach, das Handy leuchtet in deiner Hand. „ABSTAND 1,60 m“.',
  '–','–','tiefer Ton beginnt'),
 (.05,.45,'halb',[('lea','Zeig mal her.','drängt',0)],
  'Dein Daumen wischt zurück und vor: Foto 1, Foto 2. Man sieht, wie es näher kommt. Dann tippt er auf den Knopf „LEA ZEIGEN“.',
  'Linker Zeigefinger wischt und tippt, er trifft den Knopf genau.','–','Wischen, leises Tippen'),
 (.35,.95,'nah',[('lea','Das bist ja du.','liest, runzelt die Stirn',0),('lea','Wer macht die Fotos?','sieht dich wieder an',-.20)],
  'Lea liest, die Augen wandern über das Bild, das Fotolicht liegt auf ihrem Gesicht. Dann schaut sie zu dir und wartet.',
  '–','Die Stirn zieht sich zusammen','Stille'),
 (.65,.35,'nah',[('lea','Das bin ja ich.','erschrickt',0),('lea','Auf deinem Handy.','haucht',-.15)],
  'Staub im Bild, Blitz: **FOTO 3 knallt hinein.** So nah, dass man deine Hand sieht, das Handy darin, und auf dem Handy ganz klein Lea. „ABSTAND 0,80 m“.',
  'Dein Griff wird fester.','–','**1. Schreck:** Klick von oben, harter Schlag, sofort still'),
 (.10,.45,'nah',[('lea','Halt das Handy still.','befiehlt, flüstert',0),('lea','Guck mal, von wo das Foto ist.','langsam',-.25)],
  'Lea ganz nah. Beim letzten Wort wandern ihre Augen nach oben.',
  'Flache Hand: still!','zwingt sich ruhig zu bleiben','Herzschlag'),
 (.55,1.55,'weit',[('lea','Was ist über dir?','kaum hörbar',0)],
  'Dein Blick geht am Handy vorbei nach oben. **Die Zimmerdecke. Quer darüber Abdrücke von Händen, viele, mit viel zu langen Fingern. Keine Füße (H1).** In der Mitte eine Holzluke, zu **(H4)**.',
  'Das Handy bleibt unten im Bild und leuchtet hoch.','–','metallisches Ansteigen, dann Stille'),
 (.15,.35,'nah',[('lea','Es läuft nicht mehr.','lauscht',0),('lea','Es steht genau über mir.','ohne Stimme',-.25)],
  'Lea lauscht nach oben. Hinter ihr **schwingt die Lampe jetzt stark (H3)**, ihr Schatten wandert über die Wand.',
  '–','Sie atmet nicht','Lampe knarrt, sonst nichts'),
 (.0,1.75,'nah',[],
  '**Die Wendung: FOTO 4 lädt Zeile für Zeile.** Fliesen. Eine Hängelampe von oben. Ein Tisch. Eine Frau in roter Strickjacke, die auf ihr Handy schaut. **Das ist nicht dein Zimmer.** „ABSTAND 1,90 m“.',
  'Dein Daumen zittert am Rand.','–','Klick, diesmal weit weg und dumpf, dann tiefer Schlag'),
 (.20,.45,'nah',[('lea','Das … ist meine Küche.','bricht ab',0)],
  'Lea sieht das Bild. **Auf ihrer Schulter und im Haar liegt weißer Staub.** Langsam hebt sie die Augen.',
  'Ihre Hand geht zum Mund und bleibt stehen.','pures Begreifen','Staub rieselt, jetzt aus dem Handy'),
 (.20,.45,'weit',[('lea','Es läuft in der Decke.','flüstert',0),('lea','Zwischen uns.','haucht',-.20)],
  'Deine Zimmerdecke noch einmal, ganz ruhig. **Die Luke steht jetzt einen Spalt offen (H4).** Dahinter ist es schwarz.',
  '–','–','Holz knarrt, ganz kurz'),
 (.10,.30,'halb',[('lea','Machst du Licht an, siehst du es.','schnell, leise',0),('lea','Und es sieht dich.','langsam',-.15)],
  'Deine linke Hand über dem Schalter der Nachttischlampe, daneben die Ladestation (Wasserzeichen). Schrift **A · LICHT AN**.',
  'Zeigefinger dicht über dem Schalter, er drückt nicht.','–','Herzschlag schneller'),
 (.10,.30,'nah',[('lea','Bleibst du still liegen, holt es mich.','Tränen in der Stimme',0)],
  'Lea von vorn, über ihr sieht man **ihre Luke, und die ist offen (H4)**. Schrift **B · STILL LIEGEN**.',
  'Sie drückt sich die freie Hand an die Brust.','Angst um ihr Leben, sie bittet nicht laut','ihr Atem, Holz schabt'),
 (.15,.25,'nah',[('lea','Was machst du?','sieht dich an',0),('lea','A oder B?','fleht',-1.15)],
  'Lea so nah wie noch nie, genau in die Kamera. Sie wartet auf dich.',
  '–','Flehen','**alles weg, auch das Herz**'),
 (.0,1.05,'nah',[],
  '**FOTO 5 lädt Zeile für Zeile.** Deine eigene Hand, von ganz nah. Davor, schon im Bild: **lange, graue Finger.** „ABSTAND 0,05 m“.',
  'Deine Hand steht still.','–','nur das Rieseln von Staub, dann nichts'),
 (.0,1.75,'halb',[],
  '**Stärkster Schreck.** Dunkel. Blitz: Von oben hängen die langen Finger vor deiner Hand. Dunkel. Blitz: Sie liegen um das Handy. Dunkel. Blitz: **das Gesicht kopfüber, direkt vor dir, im offenen Mund eine Kameralinse.** Ende mitten im Klick, das nächste Bild ist wieder Foto 1.',
  'Seine Finger schließen sich um das Handy.','–','**der lauteste Moment:** drei Klicks wie Schläge, verzerrter Schrei, harter Schnitt'),
]
NAMEN = {'lea':'LEA'}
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
    g=sys.argv; z=g[g.index('--zeiten')+1] if '--zeiten' in g else os.path.join(os.path.dirname(os.path.abspath(__file__)),'k1-schlaffoto-zeiten.json')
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
    p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'k1-schlaffoto.md'); m=open(p,encoding='utf8').read()
    for name,inh in dict(TABELLE=tab,ZEICHEN=z,LAENGE=l,DIALOG=D).items():
        m=re.sub(rf'(<!--{name}-->).*?(<!--/{name}-->)',lambda x:x[1]+'\n'+'\n'.join(inh)+'\n'+x[2],m,flags=re.S)
    for h,L in H.items(): m=re.sub(rf'(<!--H{h}-->).*?(<!--/H{h}-->)',lambda x:x[1]+', '.join(L)+x[2],m)
    open(p,'w',encoding='utf8').write(m); print(l[0]); print('\n'.join(z)); print(H)
if __name__=='__main__': main()
