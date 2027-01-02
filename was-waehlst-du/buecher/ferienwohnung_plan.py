"""Plan zu "Ferienwohnung, 2:10 Uhr: Jemand schließt dich ein." Zählt Zeichen und Zeiten und schreibt die Tabellen in ferienwohnung.md neu.
Aufruf: python3 was-waehlst-du/buecher/ferienwohnung_plan.py
Zeitplan für den Film: … --json <build>/plan.json
Ohne ferienwohnung-zeiten.json sind die Satzlängen GESCHÄTZT (14,5 Zeichen je Sekunde + 0,25 s)."""
import json, os, re, sys
TEMPO, LUFT = 14.5, .25
DAUER = {}
ZEITEN = {}  # echte Wortzeiten: ferienwohnung-zeiten.json, Aufbau wie gondel-zeiten-beispiel.json
# Einstellung: Vorlauf, Nachlauf, Größe, Zeilen (wer, Text, Regie, Überlappung; negativ = Pause davor), Fliesen und Stühle, Bild, Hände/Körper, Gefühl, Geräusch
E = [
 (.25,.0,'halb',[('du','Da kommt jemand rein!','erschrocken, gepresst',0)],'0 Reihen · 2 Stühle, nicht im Bild',
  '**Bild 1.** Vorn groß das Türschloss von innen, daneben DUs Gesicht, ab der Brust, ganz im Bild. **Sie trägt eine kräftig lila Jacke, die größte Farbe im Bild.** Der Schlüssel dreht sich von außen, innen dreht sich der Knauf des Riegels mit. Am Türblatt leuchtet eine kleine Klebeuhr: **2:10**, über dem Schloss sitzt das Türschild (Wasserzeichen). Der Riegel fährt gut sichtbar in den Rahmen. Oben für 1,6 s die Haken-Schrift **„WER HAT NOCH EINEN SCHLÜSSEL?“**.',
  'Sie steht barfuß an der Tür, eine Hand flach am Türblatt, die andere vor der Brust.','Augen weit, sie hält die Luft an','**Schlüssel dreht in Bild 0,** Riegel schlägt um'),
 (.1,.2,'nah',[('du','Der schließt mich ein!','leise, begreift es',0),('du','Hallo? Ich bin noch hier drin!','ruft durch die Tür, hält es für ein Versehen',-.3)],'0',
  'Nah: Der Riegel steht jetzt quer im Rahmen. Ihre Hand drückt die Klinke, die Tür bewegt sich nicht. Bei „ein“ ihr Gesicht. Innen steckt kein Schlüssel, der Knauf lässt sich nicht zurückdrehen.',
  'Finger um die Klinke, Daumen oben. Sie drückt zweimal, die Klinke gibt nach, die Tür nicht.','Schreck kippt in Unglauben','Klinke, Tür rüttelt im Rahmen, draußen gehen Schritte weg'),
 (.3,.2,'halb',[('handy','Ich hab abgeschlossen. Hier sind nachts zwei Gäste verschwunden.','freundlich, ohne Gefühl, liest vor',0),('du','Das schreibt mein Vermieter?','ungläubig',-.15)],'0',
  'Ihr Handy leuchtet auf. Erst groß die **Nachricht 1** im Buchungs-Chat, riesig, darüber nur „VERMIETER“, dann ihr Gesicht im Licht des Displays. Ein kleines Lautsprecher-Zeichen zeigt: Das Handy liest vor.',
  'Handy in der linken Hand, Daumen an der einen Kante, Finger an der anderen. Bildschirm zu ihr.','liest, die Brauen gehen zusammen','Nachrichtenton, dann die Vorlesestimme. Ab hier leise Brandung'),
 (1.9,.3,'weit',[('du','Hier wohnt sonst keiner.','leise, zu sich selbst',0)],'0 · **2 Stühle, groß und harmlos**',
  '**Weltbild.** DU dreht sich um: das ganze Zimmer der Länge nach, weiße Wände, grüngrauer Teppich, Bett, Lampe. An der Wand über dem Bett hängt ruhig **ein liegengebliebenes cremeweißes Hemd mit blauem Band**. Am Ende groß die Glastür, dahinter der Balkon wie auf einer Postkarte: rosa Lichterkette, weiße Fliesen, drei Stufen zum Strand. **An der linken Seite stehen zwei Klappstühle nebeneinander, ein roter und ein cremeweißer.** Daneben ist noch Platz. Die Kamera fährt 1,6 s auf die Stühle zu.',
  'Man sieht DU von der Seite, sie atmet aus. Die Schultern sinken. Beim Satz ihr Gesicht, auf dem Tisch neben ihr Fernglas, Strichliste und ihr kleiner silberner Zähler.','Erleichterung: Da geht es hinaus','Brandung, die Lichterkette klickert im Wind'),
 (.15,.15,'halb',[('du','Notruf? Ich bin eingesperrt!','schnell, leise',0),('notruf','Die Straße ist überflutet. Wir schicken ein Boot, das dauert.','wach, ruhig, aus dem Handy',-.2)],'0',
  'DU am zweiten Fenster, dem kleinen neben der Tür. Sie zieht es auf: Davor ist ein Winterladen, von außen verschraubt. Das Handy am Ohr. Ihr Gesicht ist groß im Bild, sonst nichts Neues. Bei „das dauert“ sieht sie über die Schulter zum Balkon.',
  'Rechte Hand am Fenstergriff, linke Hand hält das Handy ans Ohr, Haare dahinter.','Hoffnung, dann ein Entschluss','Freizeichen kurz, Fenster, dumpfer Schlag gegen Holz'),
 (.5,.3,'weit',[('du','Egal. Dann geh ich über den Balkon.','trotzig, tippt es gleichzeitig',0)],'0 · 2',
  'Sie zieht den lila Rollkoffer (Aufkleber mit Wasserzeichen) vom Bett zur Glastür. Er hat dieselbe Farbe wie ihre Jacke. Obenauf liegt ihre Wasserflasche, am Griff hängt am Band ihr **kleiner silberner Zähler**. Sie schiebt die Glastür auf. Der Weg liegt ganz offen da: Fliesen, drei Stufen, heller Sand, Meer.',
  'Rechte Hand am Koffergriff, Finger darum. Dann lässt sie los und schiebt mit derselben Hand die Tür. Handy links.','sie hat einen Plan','Kofferrollen auf Teppich, Schiebetür, das Meer wird laut'),
 (.6,.35,'nah',[('du','Ist das kalt!','zieht die Luft ein',0)],'**1 Reihe** innen, ganz am Rand',
  'Nah am Boden: Ihr nackter Fuß tritt über die Schiene auf die erste Fliese. Die Fliese hält. Die Zehen ziehen sich zusammen, der Fuß geht zurück. Dann ihr Gesicht. Die Fliese ist nass, am Fuß des Geländers sitzen ein paar kleine Muscheln. Wer hinsieht: Eine Reihe Fliesen liegt schon diesseits der Schiene.',
  'Fuß setzt mit dem Ballen auf und zieht sich zurück. Hand am Türrahmen.','sie denkt an Zugluft','nackter Fuß auf Fliese, scharfer Atem'),
 (2.4,0,'halb',[],'1 · 2',
  'Ihre Wasserflasche kippt vom Koffer auf den Teppich. **Sie rollt von allein los, zum Balkon hin, und wird dabei schneller (H1).** An der Schiene bleibt sie liegen. DU sieht ihr nach, Gesicht im Bild.',
  'DU bückt sich, die Hand greift ins Leere, sie bleibt in der Hocke.','wundert sich, noch keine Angst','Plastikflasche fällt, rollt, schlägt gegen die Schiene. Danach kurz nichts'),
 (.95,.5,'weit',[('handy','Zähl erst die Stühle.','freundlich, ohne Gefühl',0)],'1 · **2 lange Schatten**',
  '**Zwei Scheinwerfer gehen draußen an.** Warmes gelbes Licht schießt durch die Glastür. **Die Schatten der zwei Stühle liegen riesig an der Wand, einer links, einer rechts von DU.** Dann groß **Nachricht 2: „ZÄHL ERST DIE STÜHLE.“**',
  'Sie reißt den Unterarm vor die Augen, richtet sich auf, blinzelt.','geblendet, ertappt','**2. Schreck:** harter Schlag und Autolicht-Klacken, dann Nachrichtenton'),
 (.4,1.5,'halb',[('du','Eins. Zwei.','flüstert, zählt wie bei der Arbeit',0)],'1 · **Schal und Hut**',
  'Bei „Eins“ füllt der rote Stuhl das Bild: Über der Lehne hängt **ein roter Schal**. Bei „Zwei“ ebenso groß der weiße: An der Ecke hängt **ein Strohhut mit blauem Band (H2)**. Beide bewegen sich im Wind. 1,5 s ruhig, nichts wird gesagt. Dann beide zusammen, ganz ruhig. Der Zähler in ihrer Hand ist erst in E11 zu sehen, er steht auf **2**.',
  'Sie ist nicht im Bild, man hört nur ihre Stimme und zweimal den Zähler.','ruhig wie im Beruf, dann stutzt sie','Zähler klickt zweimal, Stoff im Wind'),
 (.25,2.0,'nah',[('handy','Gestern stand da einer.','genau gleich freundlich',0)],'1 · 2',
  '**Die Mitte des Films.** Groß **Nachricht 3: „GESTERN STAND DA EINER.“** Dann nur ihr Gesicht. 2 s passiert nichts. Ihre Augen gehen langsam vom Handy zum Balkon.',
  'Das Handy sinkt ein Stück, die Finger bleiben fest daran.','es läuft ihr kalt über den Rücken','**Alles weg.** 2 s nur Atem und das Meer, ganz fern'),
 (1.9,0,'halb',[],'2 · auf dem Foto **0 Stühle**',
  'Sie hängt den Zähler zurück an den Koffergriff und wischt im Chat nach oben zum Foto der Anzeige: „Wohnung 4 · Balkon mit Meerblick“. Gleiche Tür, gleiches Geländer, **der Balkon ist leer (H3).** Das Foto füllt das Bild 1,6 s ruhig, ihr Gesicht spiegelt sich schwach darin.',
  'Der rechte Daumen wischt, die linke Hand hält.','sucht nach einer Erklärung','ein Wischen. **Ab hier Herzschlag**'),
 (1.6,.4,'nah',[('du','Er liest es. Er schreibt nicht.','flüstert',0)],'2',
  'Ihr Gesicht im Licht des Displays, sie tippt. Dann das Display: Unter ihrer Frage „Warum?“ steht groß **„GELESEN“**. Kein Punkt bewegt sich, keine Antwort kommt.',
  'Handy in der linken Hand, der rechte Zeigefinger tippt, die Kuppe liegt auf der Taste.','erst Wut, dann wird sie kleiner','Tippen, dann nichts. Herzschlag'),
 (1.2,.15,'halb',[('du','Die geht nicht mehr zu!','ächzt, erschrocken',0)],'**3 Reihen,** die Kante liegt in der Schiene',
  'Sie zieht die Glastür zu. Nach einem kurzen Stück schlägt sie an: Eine Fliese steht hoch in der Schiene. Das Bild zeigt erst ihr Gesicht und den Arm, dann kurz unten die Stelle.',
  'Beide Hände am Griff, sie lehnt sich mit dem Körper dagegen, Füße fest.','erste echte Angst','Glastür schlägt gegen Stein, zweimal'),
 (1.7,.45,'weit',[('du','Was macht der mit den Koffern?','flüstert',0),('du','Hat ER die Stühle hingestellt?','kaum hörbar, sehr schnell',-.1)],'3',
  'Blick hinaus: Das Auto steht auf dem Strandweg, die Lichter zeigen zu uns. Davor ein Mann als dunkler Umriss. **Neben ihm stehen zwei fremde Koffer, an einem hängt ein roter Schal, am anderen ein blaues Hutband (H4).** 1,7 s ruhig. Dann geht er schnell aus dem Licht, nach links, Richtung Haustür. Beim zweiten Satz ihr Gesicht groß im Autolicht, sie geht rückwärts ins Zimmer.',
  'Er stellt den zweiten Koffer ab, richtet sich auf, sieht her und geht los.','jetzt fürchtet sie ihn','Kofferraum fällt zu, Schritte im Sand, werden schneller'),
 (1.3,.3,'weit',[('du','Das Haus sackt ab! Ich muss hier raus!','erschrocken, laut geflüstert',0)],'6',
  '**Das Bett rutscht.** Mit einem Ruck zieht es einen Meter zum Balkon hin und lässt eine dunkle Spur im Teppich. Der Nachttisch rutscht mit, die Lampe fällt und rollt. Der ganze Boden neigt sich. Dann ihr Gesicht.',
  'Sie taumelt zur Seite, dann steht sie schräg, eine Hand an der Wand, das Gewicht auf einem Bein.','sie glaubt, die Flut spült das Haus weg','**3. Schreck:** langes Knirschen, Bettfüße kreischen, die Lampe fällt'),
 (.15,.25,'weit',[('du','A: über den Balkon, bevor alles absackt? Fünf Schritte bis zum Strand. Oder B: hier an der Tür warten? Da kommt er. Schreib A oder B, schnell!','flüstert, drängend, direkt zu uns',0)],'8, bis an ihre Zehen',
  '**Die Wahl, und man sieht beide Wege.** Zuerst DU genau in der Mitte zwischen beiden Türen. Bei „A“ der Balkon aus ihrer Sicht: rechts neben den Stühlen ist der Weg frei, Stufen, Sand, kein Mensch. Bei „B“ die Haustür, unter ihr wandert ein Schatten. Dann **0,7 s nah und groß ihre nackten Zehen: Die Fliesen reichen bis genau davor.** Dann wieder ihr Gesicht. Klein im Bild „A Balkon“ links, „B Tür“ rechts.',
  'Der lila Koffer steht vor der Schiene. Sie hält das Handy vor der Brust. Bei A und B dreht sie Kopf und Schultern mit.','zerrissen','Herz rast, Geigen steigen, Schritte ums Haus'),
 (1.9,0,'halb',[],'8',
  'Still. Vorn der lila Koffer, dahinter sie in der lila Jacke, Gesicht im Bild. **Der Koffer rollt von allein an,** langsam über die Schiene, hinaus, auf die Mitte zu. Der kleine Zähler am Griff schaukelt, darauf steht 2.',
  'Zuerst steckt sie das Handy hinten in die Hosentasche. Dann streckt sie die Hand nach dem Koffer aus und lässt sie sinken. Sie geht nicht hinterher.','sieht zu und wagt nicht zu atmen','**Alles weg.** 1,9 s nur die kleinen Rollen auf Fliesen'),
 (1.6,0,'weit',[],'8 · 2',
  '**Stärkster Schreck.** Die Kamera steht im Zimmer etwas erhöht, **Geländer, Koffer und beide Stühle sind ganz im Bild.** Der Koffer rollt genau in die Mitte, einen Moment steht er frei. Nach 0,5 s **schlägt das ganze Geländer zusammen wie eine Fliegenfalle:** Der hintere Bogen klappt als Oberkiefer über den Balkon nach vorn, auf uns zu. Aus der Schwelle kommen ihm spitze, verschieden lange Zähne entgegen. Beim Biss glänzt alles hell wie Muschelschale, die Lichterkette wird hineingezogen. **Es ist ein einziger Biss, und er schließt ganz.** Man sieht große spitze Zähne, die im Zickzack ineinandergreifen, dazwischen ist es dunkel. Der Koffer bekommt Risse und splittert, danach springt **ein kleines lila Rad** heraus und rollt auf uns zu. Danach nur noch ein Schlucken: Eine Beule läuft über den Bogen nach hinten, die Lichterkette wird zwischen die Zähne gezogen. Die Fliesen springen. Sand spritzt, der Koffer ist nicht mehr zu sehen. Der Sog zieht Papier und Staub aus dem Zimmer. DU wirft sich am Bildrand herum und rennt los, zur Haustür.',
  'Der Schlag dauert 0,2 s, danach zittern die Stäbe nach. DU zuckt erst zusammen, dann dreht sie sich und stößt sich ab. Gut zwei Meter bis zur Tür.','reine Wucht','**Einschlag:** Eisen auf Eisen, darunter ein riesiges nasses Zuklappen, reißende Geigen'),
 (.9,0,'halb',[],'**laufen unter ihr durch, bis knapp vor die Tür**',
  'Dieselbe Bewegung läuft ins Zimmer weiter: Die Fliesen klappern Reihe für Reihe unter ihr durch. **Zwischen ihr und der Haustür schießen spitze Stäbe aus dem Boden, von beiden Seiten her, der letzte knapp vor ihr,** gleiche Farbe, gleiche Form wie das Geländer. Sie bremst direkt davor. Kein Stab berührt sie. Hinter ihr geht draußen das Geländer schon wieder auf, die Lichter gehen an.',
  'Sie bremst mit gebeugten Knien, das Gewicht nach hinten, die Hände offen vor sich. Zwischen ihr und den Stäben bleibt ein halber Meter.','Schreck im ganzen Körper','Fliesen wie Dominosteine, sechs Eisenschläge sehr schnell'),
 (1.25,.1,'weit',[('du','Drei.','flüstert, nur ein Hauch',0)],'· **3 Stühle**',
  'Das Geländer steht schon halb offen, die Lichter leuchten wieder freundlich. In der freien Lücke neben den zweien **klappt ein dritter Stuhl auf. Er ist lila, groß und allein der Blickfang.** An der Lehne pendelt ihr kleiner Zähler, er steht auf **3**. Sonst bewegt sich nichts.',
  'Sie steht heil an den Stäben und sieht über die Schulter zurück.','sie versteht, für wen er ist','Holz klappt auf: klack, klack. Der Zähler schlägt leise ans Holz'),
 (1.35,0,'halb',[],'**3 Schatten**',
  '**Gleiches Bild wie Bild 1,** nur stehen jetzt Stäbe zwischen ihr und dem Schloss. Im Autolicht liegen **drei Stuhlschatten** an der Tür, der dritte genau neben ihr. Der Schlüssel dreht sich, der Riegel geht auf. Darüber „A oder B?“. Schluss in der Drehung, dann passt „Da kommt jemand rein!“ genau an.',
  'Beide Fäuste um einen Stab, Gesicht frei. Sie sieht zum Schloss, dann kurz über die Schulter.','hofft und fürchtet zugleich','**Schlüssel wie in Bild 0,** Herz, bricht mitten in der Drehung ab'),
]
NAMEN = {'du':'DU','handy':'HANDY','notruf':'NOTRUF'}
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
    g=sys.argv; z=g[g.index('--zeiten')+1] if '--zeiten' in g else os.path.join(os.path.dirname(os.path.abspath(__file__)),'ferienwohnung-zeiten.json')
    if '--zeiten' in g or os.path.exists(z): offen=lies_zeiten(z); print(f'Echte Wortzeiten: {len(ZEITEN)} Sätze'+(f', noch geschätzt: {", ".join(offen)}' if offen else ', vollständig'),file=sys.stderr)
    SZ=[]; ZL={}; t=0; n={}; gr={}; voll={}; T=[]; H={}; D=[]; text=[]
    for k,(vor,nach,g,Z,tafel,bild,hand,gef,ton) in enumerate(E,1):
        a=t; t+=vor; sp=[]
        for w,s,regie,ueb in Z:
            i=n.get(w,0); n[w]=i+1; voll.setdefault(w,[]).append((s,regie))
            t-=ueb; b=t; t+=laenge(w,i,s); ZL[f'{w}{i}']=dict(wer=w,text=s,sz=k,a=round(b,3),b=round(t,3),w=[dict(t=x,a=round(b+p,3),b=round(b+q,3)) for x,p,q in ZEITEN[f'{w}{i}']['w']] if f'{w}{i}' in ZEITEN else woerter(s,b+.05,t-.12)); sp.append(f"**{NAMEN[w]}** ({regie}): {s}")
            D.append(f"- {zeit(b)} **{NAMEN[w]}** ({regie}): {s}")
        t+=nach
        SZ.append([k,round(a,3),round(t,3)]); gr[g]=gr.get(g,0)+t-a
        for h in re.findall(r'\(H(\d)\)',bild): H.setdefault(int(h),[]).append(f"{zeit(a)} (E{k})")
        T.append(f"| {k} | {zeit(a)}–{zeit(t)} | {tafel} | {g} | {bild} | {hand} | {gef} | {ton} | {'<br>'.join(sp) or '–'} |")
    if '--json' in sys.argv: json.dump(dict(fps=30,dauer=round(t,3),szenen=SZ,zeilen=ZL),open(sys.argv[sys.argv.index('--json')+1],'w')); return
    tab=["| Nr. | Zeit | Fliesen und Stühle | Größe | Bild | Hände, Körper | Gefühl | Geräusch | Text |","|---|---|---|---|---|---|---|---|---|"]+T
    ges=sum(len(s) for L in voll.values() for s,_ in L)
    z=["| Rolle | Sätze (Einstellungen mit Text) | Zeichen |","|---|---|---|"]+[f"| {NAMEN[w]} | {len(L)} | {sum(len(s) for s,_ in L)} |" for w,L in voll.items()]+[f"| **zusammen** | {sum(map(len,voll.values()))} | **{ges}** |"]
    z+=["",f"Gezählt per Programm, mit Leerzeichen und Satzzeichen, ohne Namen und ohne Regie-Wörter. Dazu kommen beim Aufnehmen kurze Regie-Angaben und Pausen."]
    l=[f"Länge {'mit echten Wortzeiten' if len(ZEITEN)==sum(map(len,voll.values())) else 'geschätzt'}: **{zeit(t)}**. Davon weit {gr['weit']/t:.0%}, halb {gr['halb']/t:.0%}, nah {gr['nah']/t:.0%}.{'' if ZEITEN else ' Satzlängen sind geschätzt (14,5 Zeichen je Sekunde) und werden an die echte Aufnahme angepasst.'}"]
    k=SZ[18][1]+.5; ende=['',f"**Vom Zuschnappen bis zum Schluss sind es {t-k:.1f} s:**".replace('.',','),'','| Nach dem Schlag | Was man sieht | Was man versteht |','|---|---|---|']
    for i,(x,y) in enumerate([('Balkon ist zu, der Koffer ist weg, sie rennt zur Haustür','Der Balkon war die Falle'),('Stäbe zwischen ihr und der Haustür','Die Tür ist auch nicht mehr frei'),('Geländer geht halb auf, dritter Stuhl, lila, mit ihrem Zähler. „Drei.“','Der ist für sie'),('Bild 1 kommt wieder, drei Schatten, der Schlüssel dreht sich','Beide Wege sind noch offen')]): ende.append(f"| {max(0,SZ[18+i][1]-k):.1f} bis {SZ[18+i][2]-k:.1f} s | ".replace('.',',')+f"{x} | {y} |")
    ende.append('')
    p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'ferienwohnung.md'); m=open(p,encoding='utf8').read()
    for name,inh in dict(TABELLE=tab,ZEICHEN=z,LAENGE=l,DIALOG=D,ENDE=ende).items():
        m=re.sub(rf'(<!--{name}-->).*?(<!--/{name}-->)',lambda x:x[1]+'\n'+'\n'.join(inh)+'\n'+x[2],m,flags=re.S)
    for h,L in H.items(): m=re.sub(rf'(<!--H{h}-->).*?(<!--/H{h}-->)',lambda x:x[1]+', '.join(L)+x[2],m)
    open(p,'w',encoding='utf8').write(m); print(l[0]); print('\n'.join(z)); print(H)
if __name__=='__main__': main()
