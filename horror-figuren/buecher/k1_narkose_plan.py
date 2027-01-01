"""Plan zu "Zähl rückwärts. Aber sag NICHT die Drei!" (Horror Stories, Kennwort narkose). Zählt Zeichen und Zeiten und schreibt die Tabellen in k1-narkose.md neu.
Aufruf: python3 horror-figuren/buecher/k1_narkose_plan.py   |   Zeitplan für den Film: … --json <build>/plan.json
Ohne k1-narkose-zeiten.json sind die Satzlängen GESCHÄTZT (14,5 Zeichen je Sekunde + 0,25 s)."""
import json, os, re, sys
TEMPO, LUFT = 14.5, .25
DAUER = {}
ZEITEN = {}
# Einstellung: Vorlauf, Nachlauf, Größe, Zeilen (wer, Text, Regie, Überlappung; negativ = Pause davor), Bild, Hände/Körper, Gefühl, Geräusch
E = [
 (.10,.40,'nah',[('arzt','Zählen Sie rückwärts von zehn.','ruhig, freundlich, direkt zu dir',0)],
  '**Bild 1.** Deine Augen auf dem OP-Tisch. Der Arzt beugt sich von rechts über dich und schaut dir genau in die Augen. Haube, Mundschutz, buschige Brauen. Unten im Bild der Rand deiner Atemmaske. Schrift 1,9 s: **„Eine Zahl ist verboten.“**',
  'Seine Hand rückt die Lampe zur Seite.','ruhig, fast lieb','Piepen im Takt, seine Stimme sofort'),
 (.20,.50,'nah',[('schwester','Aber sagen Sie nicht die Drei.','flüstert dir ins Ohr, schnell',0)],
  'Von links kommt die Schwester, näher als er, den Finger vor dem Mund. Sie schaut kurz zu ihm, ob er es gehört hat.',
  'Zeigefinger vor den Lippen.','gehetzt','nur ihr Flüstern, das Piepen leiser'),
 (.40,1.95,'weit',[('arzt','Laut, bitte. Ich höre mit.','gelassen',0)],
  'Der ganze Saal aus dem Liegen: blaugrüne Decke, deine Füße unter dem Tuch, die Tür, darüber die große Uhr. **Auf der Uhr fehlt die Drei (H1).** Groß im Bild: **10**. Du zählst mit.',
  'Beide stehen am Tischrand.','–','Uhr tickt, Piepen'),
 (1.35,.40,'nah',[('schwester','Gestern hat sie einer laut gesagt.','schnell, leise',0),('schwester','Da waren wir plötzlich zu dritt.','schluckt',-.35)],
  '**9.** Die Schwester beugt sich wieder zu dir. Beim zweiten Satz geht ihr Blick nach unten, zum Tisch, und sofort wieder hoch.',
  'Sie hält sich am Tischrand fest.','Angst, die sie versteckt','ein Atemzug, der keinem gehört, ganz leise'),
 (.25,.45,'nah',[('arzt','Hören Sie nicht auf sie.','ruhig, ohne sie anzusehen',0),('arzt','Sie arbeitet hier gar nicht.','sachlich',-.35)],
  'Der Arzt schiebt sich ins Bild. In seiner Hand das Klemmbrett mit der Liste von heute: drei Zeilen, **die dritte ist dick durchgestrichen (H4)**. Oben das Wasserzeichen.',
  'Er hält dir das Klemmbrett hin.','beherrscht','Papier'),
 (1.35,.30,'halb',[('schwester','Und er? Sehen Sie auf sein Schild.','faucht über dich hinweg',0)],
  '**8.** Beide im Bild, links und rechts über dir. Sie starren sich an, nicht dich.',
  'Ihr Finger zeigt über dich auf seine Brust.','Wut und Angst','Piepen etwas schneller'),
 (.55,.75,'nah',[('schwester','Da fehlt das Foto.','leise',0)],
  'Sein Namensschild, ganz nah. Da steht nur „ARZT“, kein Name. **Wo das Foto war, ist ein leerer Fleck mit Kleber.**',
  '–','–','Stille unter ihrem Satz'),
 (.35,.30,'nah',[('arzt','Sehen Sie lieber auf ihre Schuhe.','immer noch freundlich',0)],
  'Seine Hand legt sich über das Schild. Er lächelt nur mit den Augen.',
  'Flache Hand auf dem Schild. An seinem Handgelenk ein Band ohne Namen, wie deins **(H5)**.','kalt','Piepen'),
 (.55,1.75,'halb',[('arzt','Nass. Und voller Erde.','genießt es',0)],
  'Dein Blick geht über die linke Tischkante nach unten. Ihre weißen Schuhe sind nass und voller Erde, hinter ihr Spuren von der Tür. Daneben hängt das lange Tuch vom Tisch. **Es hebt und senkt sich, als würde es atmen (H3).**',
  'Ihr Fuß zieht sich zurück.','–','Tropfen, dann ein langsames Atmen unter dir'),
 (1.30,.45,'nah',[('arzt','Fragen Sie sie, was sie vergraben hat.','leise, zu dir',0),('schwester','Weiterzählen.','fällt ihm ins Wort',-.25)],
  '**7.** Erst der Arzt. Dann reißt dein Blick zu ihr: Sie schüttelt ganz leicht den Kopf.',
  'Sie versteckt ihre Hände, unter den Nägeln ist Erde.','ertappt','Herzschlag beginnt'),
 (.30,2.35,'weit',[('schwester','Und schauen Sie nicht auf die Uhr.','gepresst',0)],
  'Natürlich schaust du hin. **Der Zeiger läuft, überspringt die leere Stelle und läuft weiter.** Unter der Uhr, neben der Tür, stehen **drei Paar Schuhe (H2)**. Im Raum sind zwei Leute auf den Beinen, und du.',
  '–','–','Ticken, ein Aussetzer, Ticken'),
 (1.30,.45,'nah',[('arzt','Ihnen passiert hier nichts.','sanft',0),('schwester','Das hat er gestern auch gesagt.','tonlos',-.25)],
  '**6.** Er kommt dir sehr nah. Hinter ihm, unscharf, ihr Gesicht. Sie schaut wieder nach unten.',
  'Seine Hand liegt auf deiner Schulter, nur am Bildrand.','zu sanft','Piepen und Herz'),
 (1.30,1.60,'halb',[('arzt','Ganz ruhig. Augen zu.','wie ein Schlaflied',0)],
  '**5.** Das Bild wird weich, die Lider werden schwer und fallen zu. Dunkel. Ein Ruck geht durch den Tisch.',
  '–','müde','alles wird dumpf, im Dunkeln rollt etwas Schweres, Räder quietschen'),
 (1.55,.45,'weit',[('schwester','Wir haben uns nicht bewegt.','starr',0)],
  '**1. Schreck.** Augen auf. Jetzt steht **er links und sie rechts**. Wo Tür und Uhr waren, ist eine andere Wand. Beide stehen stocksteif.',
  'Hände erhoben, keiner fasst den Tisch an.','eiskalt erschrocken','harter Schlag beim Öffnen, danach kein Piepen mehr'),
 (.45,.95,'nah',[('arzt','Der Tisch hat sich gedreht.','langsam, zum ersten Mal unsicher',0)],
  'Der Arzt schaut auf seine Hände, dann auf den Tisch, dann **langsam nach unten**.',
  'Er nimmt die Hände vom Tischrand.','seine Ruhe ist weg','Stille, nur sein Atem'),
 (.0,4.30,'weit',[],
  '**4.** Beide halten die Luft an. **Sie schauen nicht dich an. Sie schauen unter den Tisch.** Nach der Vier kommt lange nichts.',
  'Sie hat die Hand vor dem Mund.','Todesangst','**fast still: die Vier verklingt, dann 3 Sekunden nichts, nur das fremde Atmen**'),
 (.0,2.60,'halb',[],
  'Dein Blick geht langsam über die Kante. Das Tuch atmet. Dann drückt von innen **eine Hand gegen den Stoff**, fünf lange Finger, und verschwindet wieder.',
  '–','–','Stoff knistert, tiefer Ton wächst'),
 (.25,.40,'nah',[('arzt','Sie sagten, er ist weg.','zischt',0),('schwester','Ich habe ihn vergraben.','bricht fast',-.25),('arzt','Nicht tief genug.','fast ohne Stimme',-.40)],
  'Die beiden dicht über dir, sie flüstern an dir vorbei. Jetzt streiten sie nicht mehr, wer lügt. Sie streiten, wer schuld ist.',
  'Ihre Hände mit der Erde unter den Nägeln.','Panik, ganz leise','nur Flüstern'),
 (2.35,.40,'halb',[('schwester','Nicht antworten.','nur Lippen und Luft',0)],
  'Deine Füße unter dem Tuch. **Von unten klopft es an den Tisch. Einmal. Zweimal.** Deine Füße hüpfen mit. Dann wartet es.',
  'Deine Finger krallen sich ins Tuch.','–','**poch. poch. Dann nichts.**'),
 (.25,.35,'nah',[('arzt','Springen Sie. Gleich zur Zwei.','drängt',0)],
  'Der Arzt von links, ganz nah, die Augen weit.',
  'Zwei Finger hoch.','fleht fast','Herz schnell'),
 (.10,.35,'nah',[('schwester','Nein! Maske ab und runter vom Tisch!','flüstert schreiend',0)],
  'Die Schwester von rechts, noch näher. Sie lässt dich nicht aus den Augen.',
  'Beide Hände am Tischrand.','fleht','Herz schneller, Geigen ziehen an'),
 (.30,3.20,'halb',[('schwester','Was machen Sie?','wartet auf dich',0)],
  'Beide über dir, beide schauen dir genau in die Augen. Schrift **A · Gleich die Zwei**, dann **B · Runter vom Tisch**. Sie warten. Dann klopft es wieder von unten, und beide schauen hin.',
  'Sie halten beide still.','Hoffen','Herz und Geigen leise, zwei Mal Klopfen'),
 (3.20,.45,'halb',[('dritter','Drei.','freundlich, leise, wie ein Kind, das mitspielt, genau unter dir',0)],
  'Du sagst nichts. Die beiden weichen zurück, Schritt für Schritt, ins Dunkle. Dein Blick sinkt auf deine Hand am Tischrand, das Band ohne Namen. Das Tuch daneben hört auf zu atmen. Dann zählt jemand für dich weiter.',
  'Deine Hand liegt offen am Rand.','–','**völlige Stille, dann die Stimme**'),
 (.0,.95,'nah',[],
  '**Schreck.** Lange graue Finger voller Erde schießen unter dem Tuch hoch und **schließen sich um dein Handgelenk**.',
  'Die Finger gehen ganz herum.','–','Schlag, Knochenknacken'),
 (.0,1.20,'nah',[],
  '**Stärkster Schreck.** Es reißt dich über die Kante. Unter dem Tuch: **das Gesicht, grau, voller Erde, und es lächelt dich lieb an.** Dann geht der Mund auf, viel zu weit, und er ist voll Erde. Harter Schnitt.',
  'Seine Hand lässt nicht los.','–','**der lauteste Moment:** Schrei mit Erde im Hals, Schlag, sofort Schluss'),
]
NAMEN = {'arzt':'ARZT','schwester':'SCHWESTER','dritter':'DER DRITTE'}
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
    g=sys.argv; z=g[g.index('--zeiten')+1] if '--zeiten' in g else os.path.join(os.path.dirname(os.path.abspath(__file__)),'k1-narkose-zeiten.json')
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
    p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'k1-narkose.md'); m=open(p,encoding='utf8').read()
    for name,inh in dict(TABELLE=tab,ZEICHEN=z,LAENGE=l,DIALOG=D).items():
        m=re.sub(rf'(<!--{name}-->).*?(<!--/{name}-->)',lambda x:x[1]+'\n'+'\n'.join(inh)+'\n'+x[2],m,flags=re.S)
    for h,L in H.items(): m=re.sub(rf'(<!--H{h}-->).*?(<!--/H{h}-->)',lambda x:x[1]+', '.join(L)+x[2],m)
    open(p,'w',encoding='utf8').write(m); print(l[0]); print('\n'.join(z)); print(H)
if __name__=='__main__': main()
