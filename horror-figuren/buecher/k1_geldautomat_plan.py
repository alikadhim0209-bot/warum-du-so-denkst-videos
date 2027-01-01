"""Plan zu "Der Geldautomat schreibt: Drehen Sie sich nicht um." Zählt Zeichen und Zeiten und schreibt die Tabellen in k1-geldautomat.md neu.
Aufruf: python3 horror-figuren/buecher/k1_geldautomat_plan.py
Zeitplan für den Film: … --json <build>/plan.json
Ohne k1-geldautomat-zeiten.json sind die Satzlängen GESCHÄTZT (14,5 Zeichen je Sekunde + 0,25 s)."""
import json, os, re, sys
TEMPO, LUFT = 14.5, .25
DAUER = {}
ZEITEN = {}  # echte Wortzeiten: k1-geldautomat-zeiten.json, Aufbau wie gondel-zeiten-beispiel.json
# Einstellung: Vorlauf, Nachlauf, Größe, Zeilen (wer, Text, Regie, Überlappung; negativ = Pause davor), Tafel, Bild, Hände/Körper, Gefühl, Umgebung im Bild, Geräusch
E = [
 (.20,.45,'nah',[('du','Das hat der Automat geschrieben.','flüstert, ungläubig',0)],'DREHEN SIE SICH NICHT UM.',
  '**Bild 1.** Der Bildschirm füllt das Bild: das Live-Bild seiner Kamera, ihr nasses Gesicht groß unter der gelben Kapuze, blaues Licht. Darüber liegt die Schrift, fertig ab dem ersten Bild, der Zeiger blinkt. Hinter ihr ist die Ecke zu dunkel.',
  'Kopf still, nur die Augen lesen die Zeile.','stutzt, Brauen ziehen hoch','Regentropfen laufen am Kinn und an der Kapuze','ein tiefer Bestätigungston, dann Regen dumpf hinter Glas'),
 (.60,.75,'weit',[('du','Ich bin doch ganz allein hier.','sehr leise',0)],'klein',
  '**Weltbild, von draußen durch die nasse Scheibe:** kleiner Vorraum, kaltes Licht, sie klein und gelb am Automaten, Uhr 23:47. Eine einzige nasse Fußspur führt zu ihr. **Am linken Rand der Glasscheibe ragen zwei trockene Schuhspitzen hinter der Wand vor (H1).**',
  'Sie steht mit dem Rücken zu uns, die Schultern gehen hoch.','allein','Regen auf der Straße und auf der Scheibe','Regen laut, eine Lampe brummt'),
 (2.9,0,'nah',[],'DER MANN HINTER IHNEN HAT KEINE KARTE.',
  'Nur der Bildschirm, groß. Die Schrift tippt sich Zeile für Zeile. Rand des Gehäuses, Schrauben, der Aufkleber (Wasserzeichen) darüber.',
  '–','–','Regentropfen auf dem Rahmen','Tippen je Buchstabe, nach „KARTE“ ein Ton zu tief'),
 (.25,.55,'nah',[('du','Die Tür geht nur mit Karte auf.','tonlos, begreift',0)],'–',
  'Ihr Gesicht von vorn, blau angeleuchtet. Die Augen springen zur Seite, der Kopf darf nicht mit. Dann gehen sie langsam nach oben.',
  'Kopf bleibt stehen, nur die Augen.','Angst kommt','Tropfen fällt vom Kapuzenrand','**ab hier Herzschlag**'),
 (1.25,.75,'halb',[('du','Da sitzt einer.','haucht',0)],'–',
  '**Die Spiegelkugel oben in der Ecke.** Der ganze Raum gebogen darin: sie gelb am Automaten, hinten in der dunklen Ecke ein Mann auf dem Boden, Knie angezogen. **Sein Gesicht zeigt zum Automaten, nicht zu ihr (H3).**',
  'Er sitzt still, Arme um die Knie.','–','Lampe spiegelt sich als heller Streifen','Regen wird dumpf, ein hoher Ton setzt ein'),
 (2.5,0,'nah',[],'TUN SIE SO, ALS OB SIE TIPPEN.',
  'Der Bildschirm wieder. Unten im Bild die Kante der Tastenhaube.','–','–','Tropfen läuft über den Rahmen','Tippen, schneller'),
 (.50,.60,'halb',[('du','Ich tippe. Ich tippe ja.','zittrig',0)],'klein im Gesicht',
  'Von der Seite: ihre Finger tippen unter der Blechhaube, die Tasten sieht man nicht. Ihr Gesicht darüber im blauen Licht. Hinter ihr, unscharf im Dunkeln, richtet sich etwas auf.',
  'Zeige- und Mittelfinger drücken abwechselnd, die andere Hand hält den Rand.','zwingt sich zur Ruhe','Wasser tropft vom Ärmel','Tasten klicken, dahinter reibt Stoff an der Wand'),
 (1.55,.50,'halb',[('du','Eben saß er noch.','Atem stockt',0)],'–',
  '**Wieder die Spiegelkugel, gleicher Ausschnitt.** Das Licht flackert zweimal. Dunkel, hell: Der Platz in der Ecke ist leer. **Er steht in der Mitte des Raums.** Er starrt auf den Automaten.',
  'Arme hängen, Schultern hoch.','er hat Angst','Lampe flackert','**1. Schreck:** Lampe knallt aus und an, Schlag, Geigen reißen'),
 (3.3,0,'nah',[],'–',
  'Ganz unten am Boden: ihre nassen Stiefel in einer Pfütze, es tropft. Dahinter kommen **graue Halbschuhe aus dem Dunkeln, trocken, kein einziger nasser Abdruck (H1).** Ein Schritt. Noch einer.',
  'Fersen setzen auf, rollen ab, bleiben stehen.','–','Tropfen in der Pfütze machen Ringe','zwei trockene Schritte, dazwischen nur Tropfen'),
 (3.3,0,'halb',[],'KAMERA 1',
  'Der Bildschirm zeigt sein Kamerabild: sie von vorn, hinter ihr leer. Das Bild rauscht. **Dann steht er direkt hinter ihrer Schulter**, das Gesicht grau, die Augen weit, er schaut genau in die Linse.',
  'Ihre Augen springen nach unten auf den Bildschirm.','Schreck','Bildstörung in Streifen','**2. Schreck:** Rauschen, dann Schlag genau auf das Gesicht'),
 (.55,.35,'halb',[('mann','Lesen Sie nicht weiter.','flüstert, heiser',0)],'–',
  'Beide Gesichter von vorn: sie groß, er dicht hinter ihrer Schulter. Er sieht an ihr vorbei auf die Schrift.',
  'Er beugt sich vor, berührt sie nicht.','sie erstarrt, er fleht','blaues Licht auf beiden','sein Atem nah am Ohr'),
 (.25,.55,'nah',[('mann','Mir hat er auch geschrieben. Am Dienstag.','flüstert',0),('du','Heute ist Freitag.','kaum hörbar',-.45)],'–',
  'Näher an beide heran. Müde Ringe unter seinen Augen, Bart von Tagen. Bei „Freitag“ sieht sie zum ersten Mal zur Seite, zu ihm.',
  'Kopf dreht sich nur ein kleines Stück.','sie rechnet nach','Lampe summt','Herz schneller, sonst Ruhe'),
 (2.0,0,'nah',[],'ER LÜGT.',
  'Die Schrift springt auf einmal da, doppelt so groß, der Grund wird rot.','–','–','Bildschirm flackert','**kurzer harter Ton**'),
 (1.55,.55,'nah',[('du','Da steht mein Name.','erschrocken, leise',0)],'–',
  'Ein Beleg schiebt sich ruckweise aus dem schmalen Schlitz, ihre Hand hält ihn. Groß lesbar: **MIRA SANDER · ABHEBUNG: 1 PERSON**.',
  'Daumen und Zeigefinger am unteren Rand, die Schrift bleibt frei.','–','Papier zittert','Drucker rattert, Papier reißt'),
 (2.7,0,'nah',[],'–',
  '**Blick in den Papierkorb:** voll mit Belegen, andere Namen, **überall dieselbe Zeile: ABHEBUNG: 1 PERSON (H2).** Kamera fährt langsam darüber.',
  '–','–','oberster Beleg rutscht nach','Papier raschelt, tiefer Ton steigt'),
 (2.6,0,'nah',[],'NEHMEN SIE IHR GELD.',
  'Bildschirm und Geldschlitz zusammen im Bild. Die Klappe geht einen Finger breit auf, ein Schein schaut heraus.','–','–','Schein zittert, als würde ihn jemand halten','Klappe surrt freundlich'),
 (1.15,.70,'nah',[('mann','Nicht anfassen!','scharf geflüstert',0),('du','Der Schein ist warm.','verstört',-.55)],'–',
  'Nah: ihre Fingerspitzen am Schein. Er gibt nach wie etwas Weiches. **Er zieht sich langsam zurück in den Schlitz. Dahinter bewegt sich etwas Feuchtes (H4).**',
  'Zeigefinger und Daumen berühren den Rand, zucken zurück.','Ekel','nasser Glanz im Schlitz','feuchtes Schlucken, ganz leise'),
 (1.5,.6,'weit',[('du','Er sperrt uns ein!','laut',0)],'klein, rot',
  '**Weltbild von schräg oben:** Die Riegel schlagen in die Tür, draußen rasselt das Rollgitter herunter, das Licht wird rot. Zwei kleine Menschen, ein leuchtender Automat.',
  'Beide fahren zur Tür herum.','Panik','Rollgitter fällt vor den Regen','**3. Schreck:** Riegel, Gitter, Brummen der Lampe stirbt'),
 (2.5,0,'nah',[],'VORGANG ENDET IN 30 SEKUNDEN',
  'Der Bildschirm: die Zahl riesig, sie zählt. Ein roter Balken läuft leer.','–','–','Zahl springt 30, 29, 28','jede Sekunde ein Schlag'),
 (.55,.55,'halb',[('du','Zu! Das Gitter ist zu!','schreit',0)],'–',
  'Sie reißt am Türgriff, hinter dem Glas das Gitter und der Regen. Er steht im Hintergrund am Automaten und sieht nicht zur Tür, nur auf den Schlitz.',
  'Beide Hände um den Griffbügel, sie zieht mit dem ganzen Körper.','Panik','Tür ruckt im Rahmen','Tür schlägt gegen Riegel'),
 (.55,.75,'nah',[('du','Notruf! Hier ist ein Notruf!','hofft',0)],'zählt',
  'Am Gehäuse neben dem Bildschirm sitzt ein roter Knopf unter einer Klarsichtklappe, Schild NOTRUF. Ihr Finger drückt ihn, er leuchtet auf.',
  'Zeigefinger drückt den Knopf ganz durch, der Knopf geht mit.','kurze, echte Hoffnung','Knopf leuchtet','Klick, dann ein Freizeichen, zweimal'),
 (2.5,0,'nah',[],'ICH BIN SCHON DA.',
  'Der Bildschirm antwortet auf den Notruf. Die Zahl läuft weiter.','–','–','Zahl läuft','Freizeichen bricht ab, ein Ton zu tief'),
 (.40,.85,'weit',[('du','Was will er von uns?','außer Atem',0),('mann','Einen. Er will immer nur einen.','tonlos',-.45)],'klein, zählt',
  'Zum ersten Mal Gesicht zu Gesicht, der Automat leuchtet zwischen ihnen. Er sieht sie endlich an.',
  'Er hebt einen Finger und lässt ihn sinken.','sie begreift nicht, er schämt sich','Schrift zählt zwischen ihnen','Herz, Ticken'),
 (2.3,0,'nah',[],'AM DIENSTAG WAREN SIE ZU ZWEIT.',
  'Der Bildschirm antwortet, die Uhr läuft oben rechts weiter.','–','–','Zahl läuft','Tippen, langsam, genüsslich'),
 (.35,.50,'nah',[('du','Wo ist der Zweite?','weicht zurück',0),('mann','Es ging so schnell.','bricht ab',-.50)],'–',
  'Sie weicht einen Schritt zurück. Sein Gesicht groß, er kann sie nicht mehr ansehen.',
  'Er sieht auf seine leeren Hände.','Misstrauen, Scham','rotes Licht pulst','Ticken lauter'),
 (3.0,0,'nah',[],'SOLL ICH DIE TÜR ÖFFNEN? JA · NEIN',
  'Bildschirm und Geldschlitz zusammen. Links geht die grüne Taste JA an, rechts die rote Taste NEIN. Der Schlitz liegt genau dazwischen.',
  '–','–','Tasten pulsieren, Zahl läuft','zwei Töne, hell und dunkel'),
 (.15,.35,'nah',[('mann','Drück Nein!','schreit',0)],'–',
  'Sein Gesicht plötzlich ganz groß, die Augen auf der Taste.','Hand vorgestreckt, hält Abstand.','Panik','rotes Licht','Schrei in die Stille, kurz'),
 (.20,.40,'halb',[('du','Drück ich A: Ja, dann geht die Tür auf? Oder B: Nein, und bleib mit ihm hier drin? Schreib es, schnell!','gehetzt, direkt zu uns',0)],'zählt',
  '**Die Wahl.** Ihr Gesicht. Bei „A“ die grüne Taste, davor ihre Hand. Bei „B“ er, im roten Licht dicht hinter ihr. Dann wieder sie.',
  'Hand schwebt zwischen den Tasten.','zerrissen','Zahl, Tasten, rotes Licht','Herz rast, Geigen steigen'),
 (2.5,0,'nah',[],'zählt 3, 2, 1',
  '**Stille.** Ihre Hand geht zur grünen Taste, direkt neben dem Schlitz. Sie hat noch nicht gedrückt. **Die Klappe daneben hebt sich lautlos einen Finger breit.**',
  'Zeigefinger voran, zwei Zentimeter vor der Taste bleibt er stehen.','–','im Schlitz ein nasser Glanz','**fast still**, nur ein Tropfen'),
 (3.0,0,'nah',[],'JA ODER NEIN?',
  '**Stärkster Schreck.** Die Klappe schlägt auf. Lange Finger aus Papier und Haut schießen heraus, alte Belege wachsen in die Haut, und schnappen nach ihrer Hand. Sie reißt sie zurück, **die Finger schließen sich davor, ohne sie zu berühren**, und strecken sich weiter auf uns zu. Darüber „JA ODER NEIN?“. Schluss mitten in der Bewegung, kein Schwarz.',
  'Ihre Hand ist noch davor.','–','Belege wirbeln aus dem Schlitz','**lautester Schlag**, Papier reißt, Knochen knacken, verzerrter Schrei'),
]
NAMEN = {'du':'DU','mann':'MANN'}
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
    g=sys.argv; z=g[g.index('--zeiten')+1] if '--zeiten' in g else os.path.join(os.path.dirname(os.path.abspath(__file__)),'k1-geldautomat-zeiten.json')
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
    tab=["| Nr. | Zeit | Schrift am Automaten | Größe | Bild | Hände, Körper | Gefühl | Umgebung im Bild | Geräusch | Text |","|---|---|---|---|---|---|---|---|---|---|"]+T
    ges=sum(len(s) for L in voll.values() for s,_ in L)
    z=["| Rolle | Sätze (Einstellungen mit Text) | Zeichen |","|---|---|---|"]+[f"| {NAMEN[w]} | {len(L)} | {sum(len(s) for s,_ in L)} |" for w,L in voll.items()]+[f"| **zusammen** | {sum(map(len,voll.values()))} | **{ges}** |"]
    z+=["",f"Gezählt per Programm, mit Leerzeichen und Satzzeichen, ohne Namen und ohne Regie-Wörter. Dazu kommen beim Aufnehmen kurze Regie-Angaben und Pausen."]
    l=[f"Länge {'mit echten Wortzeiten' if len(ZEITEN)==sum(map(len,voll.values())) else 'geschätzt'}: **{zeit(t)}**. Davon weit {gr['weit']/t:.0%}, halb {gr['halb']/t:.0%}, nah {gr['nah']/t:.0%}.{'' if ZEITEN else ' Satzlängen sind geschätzt (14,5 Zeichen je Sekunde) und werden an die echte Aufnahme angepasst.'}"]
    p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'k1-geldautomat.md'); m=open(p,encoding='utf8').read()
    for name,inh in dict(TABELLE=tab,ZEICHEN=z,LAENGE=l,DIALOG=D).items():
        m=re.sub(rf'(<!--{name}-->).*?(<!--/{name}-->)',lambda x:x[1]+'\n'+'\n'.join(inh)+'\n'+x[2],m,flags=re.S)
    for h,L in H.items(): m=re.sub(rf'(<!--H{h}-->).*?(<!--/H{h}-->)',lambda x:x[1]+', '.join(L)+x[2],m)
    open(p,'w',encoding='utf8').write(m); print(l[0]); print('\n'.join(z)); print(H)
if __name__=='__main__': main()
