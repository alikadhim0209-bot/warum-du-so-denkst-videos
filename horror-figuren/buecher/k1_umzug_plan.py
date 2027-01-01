"""Plan zu "Das Zimmer hinterm Schrank, soll das mit?" (Horror Stories, Kennwort umzug). Zählt Zeichen und Zeiten und schreibt die Tabellen in k1-umzug.md neu.
Aufruf: python3 horror-figuren/buecher/k1_umzug_plan.py
Zeitplan für den Film: … --json <build>/plan.json
Ohne k1-umzug-zeiten.json sind die Satzlängen GESCHÄTZT (14,5 Zeichen je Sekunde + 0,25 s)."""
import json, os, re, sys
TEMPO, LUFT = 14.5, .25
FLUEST = {}
DAUER = {}
ZEITEN = {}  # echte Wortzeiten: k1-umzug-zeiten.json, Aufbau wie gondel-zeiten-beispiel.json
# Einstellung: Vorlauf, Nachlauf, Größe, Zeilen (wer, Text, Regie, Überlappung; negativ = Pause davor), Tafel, Bild, Hände/Körper, Gefühl, Umgebung im Bild, Geräusch
E = [
 (.45,.40,'halb',[('rolf','Das Zimmer hier hinten, soll das auch mit?','trocken, nebenbei, er hat noch Luft vom Schieben',0)],'EIN ZIMMER ZU VIEL',
  '**Bild 1.** Der Möbelpacker schiebt den großen Schrank das letzte Stück zur Seite. Dahinter kommt eine schmale Tür zum Vorschein. Er zeigt mit dem Daumen darauf.',
  'Beide Hände am Schrank, dann Daumen zur Tür.','gutmütig, Alltag','Nachmittagssonne, helle Flecken an der Wand, wo Bilder hingen','**Holz schabt über Holz, dann seine Stimme**'),
 (.20,.50,'nah',[('nele','Zweiundzwanzig. Das war der letzte.','zufrieden, müde, zu sich selbst',0),('nele','Moment. Welches Zimmer?','sie erstarrt',-.25)],'–',
  '**Nele klebt den letzten Aufkleber auf einen Karton: KARTON 22, groß im Bild.** Sie streicht ihn glatt, lächelt, dann hört sie erst, was er gesagt hat. **Hinter ihr steht ein Karton ohne Nummer mit Luftlöchern (H1).**',
  'Flache Hand streicht den Aufkleber fest.','froh, dann verwirrt','Staub im Sonnenlicht','Hand auf Pappe'),
 (.25,.45,'weit',[('nele','Da war nie eine Tür. Ich wohne hier seit sechs Jahren.','ungläubig',0),('rolf','Glückwunsch. Drei Zimmer zum Preis von zwei.','todernst',-.15)],'–',
  '**Weltbild:** die leere Wohnung. Links stand das Sofa, in der Mitte die schmale Tür, rechts der Schrank. Beide stehen davor. Auf dem Boden läuft ihr Radio.',
  'Sie geht einen Schritt vor, er wischt die Hände an der Hose ab.','sie fassungslos, er gelassen','Sonne wandert, Radio leuchtet','**ihr Radio, ein leises Lied**'),
 (.30,.35,'nah',[('rolf','Ging ganz leicht. Der hat ja Rollen.','klopft auf das Holz',0)],'–',
  'Ganz unten am Schrank: vier kleine Rollen. Im Parkett davor **ein Bogen aus vielen alten Kratzern**. Er ist sehr oft bewegt worden. Ein Arbeitsschuh stößt den Schrank an, er rollt.',
  'Seine Schuhspitze tippt an den Schrank.','–','der Schrank rollt ein Stück und bleibt stehen','Rollen auf Parkett'),
 (.35,.55,'nah',[('nele','Mein Schrank hat keine Rollen.','leise, langsam',0)],'–',
  'Ihr Gesicht. Sie schaut vom Boden hoch zur Tür. **Am Türrahmen neben ihr sind feine Striche mit Datum, der oberste ist von heute (H2).**',
  'Sie nimmt die Hand vor den Mund.','es wird ihr unheimlich','Licht flimmert am Türrahmen','Radio weit weg, tiefer Ton'),
 (.75,.40,'halb',[('rolf','Nach Ihnen.','höflich',0),('nele','Ganz bestimmt nicht.','sofort',-.10)],'–',
  '**Von innen gesehen:** Alles schwarz. Die Tür geht auf, ein Streifen Sonne, zwei Gesichter. **Drinnen läuft das gleiche Radio wie draußen (H3).**',
  'Seine Hand drückt die Tür auf, sie steht hinter ihm.','Neugier und Angst','Sonnenstreifen wird breiter','Tür, **dann spielt drinnen dasselbe Lied**'),
 (1.10,.90,'weit',[('nele','Hier wohnt jemand.','geflüstert',0)],'–',
  '**Das Zimmer, so breit wie das Bett.** Sauber. Links und rechts Wand, ein Bett, darüber ein Regal, am Ende ein Kalender. Eine kleine Lampe brennt. **Im Regal stehen zwei Becher mit zwei Zahnbürsten (H4).**',
  '–','sie hält den Atem an','Lampe schwingt ganz leicht, Radio leuchtet','dasselbe Lied, blechern'),
 (.25,.45,'nah',[('nele','Mein Ohrring. Mein Schlüssel. Meine Socke.','erkennt Stück für Stück',0),('rolf','Nach Jahren sortiert. Ordentlich ist er ja.','trocken, aber leiser',-.15)],'–',
  'Das Regal, die Kamera fährt daran entlang: Jahreszahlen, darunter je ein Ding. **2021 Ohrring, 2022 Schlüssel, 2023 Socke, 2024 Haarspange, 2025 Tasse.**',
  'Ihr Finger zeigt und berührt nichts.','Erkennen, Ekel','Staub, Lampenlicht wandert','Lied, Herz ganz leise'),
 (.35,.70,'nah',[('rolf','Und die Mütze fehlt.','liest es ab',0)],'–',
  '**Das letzte Fach, 2026.** Ein Foto: Nele im Winter mit gelber Bommelmütze. Davor ein Schild „Mütze“ und **eine leere Stelle**.',
  '–','–','das Foto wackelt ein wenig','Lied bricht kurz ab'),
 (.45,.35,'nah',[('nele','Da ist ein Loch.','beugt sich vor',0)],'–',
  'Nele an der Wand über dem Bett. Ein rundes Loch, Sonne fällt hindurch auf ihr Auge.',
  'Ihre Hand stützt sich an der Wand ab.','sie will nicht und schaut doch','Staub im Lichtstrahl','Herz'),
 (.25,1.55,'nah',[('nele','Genau da stand mein Sofa.','dumpf, durch die Wand',0)],'–',
  '**Von der anderen Seite:** die leere Wand, der helle Fleck, wo das Sofa stand, das Loch. Darin ihr Auge. Das Auge geht weg. **Dann gleitet ein Schatten über die Wand: eine Bommelmütze, eine Sackkarre, ein Karton (H5).** Die beiden merken nichts.',
  '–','–','ein Schatten zieht vorbei','**Rollen auf Parkett, ganz leise, sonst nichts**'),
 (.45,.45,'nah',[('rolf','Kalt.','prüfend',0)],'–',
  'Die Hand des Möbelpackers liegt flach auf der nackten Matratze. Die Decke liegt zusammengelegt am Ende.',
  'Rechte Hand mit Arm, drückt in die Matratze.','–','Lampe','Matratze federt'),
 (.30,.55,'nah',[('nele','Dann ist er weg. Gott sei Dank.','atmet aus, lächelt fast',0)],'–',
  'Ihr Gesicht, zum ersten Mal wieder weich. Sie lehnt sich an die Wand.',
  'Hand auf der Brust.','Erleichterung','hinter ihr Sonne in der Tür','Ausatmen, Lied freundlicher'),
 (.50,.75,'nah',[('rolf','Nee. Das Bett ist abgezogen.','langsam, er denkt beim Reden',0),('rolf','Der ist nicht weg. Der ist ausgezogen.','**der Satz des Films**',-.45)],'–',
  'Sein Gesicht. Er schaut auf die leere Matratze, dann auf sie. Der Humor ist weg.',
  '–','er begreift es vor ihr','Lampe hört auf zu schwingen','**das Lied hört mitten im Takt auf**'),
 (.85,.30,'nah',[('rolf','Das sind meine Aufkleber.','leise',0)],'–',
  'Am Boden neben dem Bett: ein Abreißblock mit Umzugsaufklebern. Alle abgerissen bis auf einen. Neles Hand hebt ihn auf.',
  'Daumen und Finger greifen den Block.','–','Papierreste zittern','Papier'),
 (.30,.45,'nah',[('nele','Lindenweg vier. Da ziehe ich heute hin.','liest, bricht fast ab',0)],'–',
  '**Der Aufkleber groß:** WOHIN: LINDENWEG 4, 3. STOCK. Saubere Schrift.',
  'Ihre Daumen halten den Block.','–','Hände zittern','Herz'),
 (.20,.55,'nah',[('rolf','Karton dreiundzwanzig. Oben offen lassen.','Wort für Wort',0)],'–',
  'Derselbe Aufkleber, tiefer: **KARTON 23. OBEN OFFEN LASSEN.**',
  'Sein Zeigefinger fährt unter die Zeile.','–','–','tiefer Ton steigt'),
 (.30,.75,'halb',[('rolf','Wie viele haben Sie gepackt?','ohne sie anzusehen',0),('nele','Zweiundzwanzig.','tonlos',-.35)],'–',
  'Beide im engen Zimmer, Kopf an Kopf über dem Block. Sie schauen sich an.',
  'Der Block zwischen ihnen.','beide rechnen','–','**alles weg, 0,7 s Stille**'),
 (.10,.45,'nah',[('timo2','Dreiundzwanzig! Passt genau!','ruft fröhlich von unten, durchs Fenster',0)],'–',
  '**1. Schreck.** Beide fahren herum, zur Tür, zum Licht. Die Stimme kommt von der Straße.',
  'Ihre Hand krallt sich in seinen Ärmel.','Schreck','Sonne blendet','**Ruf von draußen, hallt**'),
 (.35,1.05,'weit',[('rolf','Timo! Warte mal!','ruft hinunter',0)],'–',
  '**Steil von oben:** die Straße, der Umzugswagen, hinten offen, voll Kartons. Ganz außen der mit den Luftlöchern, darauf 23. Ein Mann in der orangen Firmenjacke, gelbe Bommelmütze, wirft die Klappe zu. Er schaut nicht hoch.',
  'Seine Arme ziehen die Klappe herunter.','–','Baumschatten, Sackkarre am Rand','**die Klappe knallt**'),
 (.25,.65,'nah',[('nele','Das ist meine Mütze.','kaum Stimme',0),('rolf','Timo trägt keine Mütze.','starrt hinunter',-.20)],'–',
  'Beide am offenen Fenster, von draußen gesehen, die Köpfe nebeneinander.',
  'Ihre Hände auf dem Fensterbrett.','das Blut weicht aus den Gesichtern','Wind in ihrem Haar','Straße, Motor springt an'),
 (2.4,0,'weit',[],'–',
  'Von oben: Der Wagen fährt los. Aus dem Fahrerfenster kommt ein Arm und **winkt freundlich**. Die Mütze hat nie hochgeschaut.',
  '–','–','Wagen rollt aus dem Bild, die Sackkarre bleibt stehen','Motor, Reifen'),
 (.45,.55,'nah',[('rolf','Geh ran, Junge. Geh ran.','presst es heraus',0)],'–',
  'Sein Handy in der Hand: ANRUF … TIMO. Er hält es ans Ohr.',
  'Linke Hand hält das Handy, Daumen drückt.','Angst um den Kollegen','Bildschirm leuchtet','Freizeichen'),
 (.95,.60,'halb',[('nele','Das klingelt hier.','geflüstert',0)],'–',
  'Beide am Fenster. Hinter ihnen die schmale Tür, schwarz. **Da klingelt es.** Ganz langsam drehen sie die Köpfe.',
  'Er nimmt das Handy vom Ohr.','sie wissen es schon','im schwarzen Türspalt blinkt es blau','**Handyklingeln, dumpf, hinter ihnen**'),
 (2.2,0,'nah',[],'–',
  '**Das leere Bett.** Aus dem Spalt unter der Matratze kommt blaues Licht, an, aus, an, aus.',
  '–','–','blaues Licht blinkt im Spalt','Klingeln, näher'),
 (.50,1.70,'nah',[('rolf','Timo?','geflüstert',0)],'–',
  'Er beugt sich tief über die Matratze, das Ohr fast am Stoff. Das Klingeln hört auf. Das Licht geht aus. Nichts.',
  'Seine Hand liegt auf der Matratze.','er hält den Atem an','Licht geht aus','**Klingeln bricht ab, 1,5 s wirklich nichts**'),
 (1.25,.35,'nah',[('timo','Die sind zu zweit!','reißt sich das Klebeband ab und schreit es heraus',0)],'–',
  '**Stärkster Schreck.** Die Matratze fliegt hoch. Timo schießt darunter hervor, ganz nah, Klebeband über dem Mund, die Augen aufgerissen. Seine gefesselten Hände reißen das Band ab. Ein Satz. Schluss.',
  'Beide Hände zusammengebunden, greifen ans Klebeband.','nackte Angst, aber heil und wach','Lampe schlägt aus','**der lauteste Schlag des Films, dann sein Satz, hart abgeschnitten**'),
]
NAMEN = {'rolf':'MÖBELPACKER','nele':'NELE','timo2':'„KOLLEGE“ UNTEN','timo':'TIMO'}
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
    g=sys.argv; z=g[g.index('--zeiten')+1] if '--zeiten' in g else os.path.join(os.path.dirname(os.path.abspath(__file__)),'k1-umzug-zeiten.json')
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
    p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'k1-umzug.md'); m=open(p,encoding='utf8').read()
    for name,inh in dict(TABELLE=tab,ZEICHEN=z,LAENGE=l,DIALOG=D).items():
        m=re.sub(rf'(<!--{name}-->).*?(<!--/{name}-->)',lambda x:x[1]+'\n'+'\n'.join(inh)+'\n'+x[2],m,flags=re.S)
    for h,L in H.items(): m=re.sub(rf'(<!--H{h}-->).*?(<!--/H{h}-->)',lambda x:x[1]+', '.join(L)+x[2],m)
    open(p,'w',encoding='utf8').write(m); print(l[0]); print('\n'.join(z)); print(H)
if __name__=='__main__': main()
