"""Plan zu "Die 110 ruft an: Lass die Polizei nicht rein!" Zählt Zeichen und Zeiten und schreibt die Tabellen in anruf110.md neu.
Aufruf: python3 was-waehlst-du/buecher/anruf110_plan.py
Zeitplan für den Film: … --json <build>/plan.json
Ohne anruf110-zeiten.json sind die Satzlängen GESCHÄTZT (14,5 Zeichen je Sekunde + 0,25 s)."""
import json, os, re, sys
TEMPO, LUFT = 14.5, .25
DAUER = {}
ZEITEN = {}  # echte Wortzeiten: anruf110-zeiten.json, Aufbau wie gondel-zeiten-beispiel.json
# Einstellung: Vorlauf, Nachlauf, Größe, Zeilen (wer, Text, Regie, Überlappung; negativ = Pause davor), Display, Bild, Hände/Körper, Gefühl, Lippen der zwei, Geräusch
E = [
 (.1,.15,'halb',[('stimme','Lass sie nicht rein.','ruhig, freundlich, aus dem Handy',0)],'**110**, eingehend, weiß',
  '**Bild 1, die Wohnungstür von der Seite aufgeschnitten.** Links warm und gelb der Flur der Wohnung, rechts kalt und grünlich der Hausflur, dazwischen nur das Türblatt. Links DU, Gesicht groß und ganz im Bild. Darunter steht ihr Handy in der Ladeschale auf dem Wandbrett, Lautsprecher an, im Display groß **110**. Rechts, eine Handbreit hinter der Tür, zwei in Uniform. An der Wand neben ihnen das Klingelschild (Wasserzeichen). Oben für 1,9 s die Haken-Schrift **„WER VON DENEN LÜGT?“**.',
  'Eine Hand flach an der Tür, die andere am Kragen der Strickjacke. Die zwei stehen ganz gerade, Arme an der Seite.','Augen weit, sie hält die Luft an','gehen schon ganz leicht mit, beide gleich. Wer es nicht weiß, übersieht es','**Schlag aufs Türblatt in Bild 0,** dann nur die Stimme, dünn aus dem Handy'),
 (.15,.3,'halb',[('du','Die sind doch von der Polizei!','flüstert, ungläubig',0)],'110, weiß',
  'Blick durch den Türspion, rund und gebogen: eine Frau und ein Mann in dunkelblauer Uniform, freundlich, gepflegt, völlig still. Auf den Abzeichen steht nichts. Weit hinter ihnen, am anderen Ende des Flurs, genau in der Mitte, die Tür der Nachbarin.',
  'Beide Köpfe gleich hoch, gleich gerade. Nur das Flurlicht summt und zittert ein wenig.','nett, aber die Augen bleiben leer','geschlossen','Neonröhre summt, ihr Atem nah'),
 (2.6,0,'weit',[],'–',
  '**Weltbild:** der lange Hausflur von der Tür der Nachbarin aus. Vorn groß ihre Fußmatte (Wasserzeichen). Elf Meter weiter hinten die zwei von hinten vor deiner Tür. Beide heben im selben Moment den rechten Arm. Der Mann drückt die Klingel. Die Frau drückt mit, in die leere Luft.',
  'Zeigefinger auf dem Klingelknopf, er gibt sichtbar nach. Ihr Finger drückt genauso, ohne Knopf.','–','nicht zu sehen','**1. Schreck:** alte Klingel, schrill, viel zu lang'),
 (.2,.35,'halb',[('du','Er hat mich gewarnt, da war noch keiner da.','flüstert, erklärt es sich selbst',0),('stimme','Vertrau mir. Ich sag dir, wann du aufmachen kannst.','sanft, sicher',-.15)],'110, weiß',
  'DU von vorn, die Tür im Rücken, der Blick beim Handy. Man sieht, dass sie ihm glauben will. Hinter ihr die Tür mit Riegel, Türspion und einem alten Mantelhaken.',
  'Sie lehnt mit den Schultern an der Tür, beide Hände hinter sich am Holz.','Angst, dann ein bisschen Erleichterung','nicht zu sehen','Klingel hallt aus. **Ab hier Herzschlag**'),
 (1.6,.5,'nah',[('stimme','Sie sehen echt aus. Sind sie aber nicht.','ruhig, wie ein guter Freund',0),('du','Die sprechen ja mit.','fast nur Atem',-.7)],'–',
  'Wieder durch den Spion, näher. 1,6 s ruhig: **Beide blinzeln im selben Moment, zweimal (H1).** Dann redet die Stimme im Handy weiter, und **beide Münder bewegen sich genau dazu.** Zwei verschiedene Gesichter, ein Mund. Die Kamera ist dafür schon nah: Beide Münder sind **mindestens 2,5 s groß** zu sehen, erst danach kommt DUs Satz.',
  'Kein Muskel sonst bewegt sich, keine Schulter, kein Atem.','DU hört man nur, sie begreift','**genau auf jedem Laut der Stimme,** bei m, b, p zu, beide auf dem gleichen Bild','Stimme aus dem Handy, darunter ganz leise dieselbe Stimme durchs Holz'),
 (.3,.0,'nah',[('stimme','Bleib ganz ruhig und hör nur auf…','warm, bricht mitten im Satz ab',0)],'110, weiß, dann schwarz',
  'DUs Gesicht groß, von unten vom Display beleuchtet. Sie sieht zur Tür, dann zum Handy. Sie nimmt es aus der Schale und drückt auf Auflegen. Das Licht in ihrem Gesicht geht aus.',
  'Handy in der linken Hand, Daumen an der einen Kante, Finger an der anderen. Der rechte Zeigefinger drückt.','ein Entschluss, Kiefer fest','nicht zu sehen','**Klick. Die Stimme ist weg.** Alles still'),
 (2.4,0,'nah',[],'schwarz',
  'Durch den Spion: **Die beiden Münder sprechen den Satz stumm zu Ende.** „… meine Stimme.“ Kein Ton. Dann schließen sich beide im selben Moment. Und beide sehen zum ersten Mal genau in den Spion.',
  'Erst die Augen, dann die Köpfe, alles doppelt und gleich.','nichts, das macht Angst','**„meine Stimme“, lautlos.** Danach zu','**2. Schreck, ohne Ton:** 2 s nur ihr Herz'),
 (.2,1.3,'nah',[('du','Dann wähl ich selbst.','leise, entschlossen',0)],'Tasten: 1, 1, 0, dann grüner Hörer',
  '**Unten groß das Handy, darüber ihr Gesicht,** nur vom Display beleuchtet. Die Kamera sieht ihr dabei schräg über den Unterarm, das Tastenfeld ist gut zu lesen. Sie tippt **1**, **1**, **0**, jede Ziffer springt groß in die Zeile, dann der grüne Hörer. **Das ganze Display wird grün: „110 · VON DIR GEWÄHLT · 0:00“.** Ab jetzt gilt im Film: weiß ist der falsche Anruf, grün ist der echte.',
  'Der rechte Zeigefinger tippt, die Kuppe liegt auf der Taste, bis sie leuchtet. Die linke Hand hält von außen.','konzentriert, die Hand zittert','–','drei Tastentöne, Freizeichen'),
 (.4,.9,'halb',[('du','Haben Sie mich gerade angerufen?','flüstert schnell',0),('notruf','Nein. Wir rufen nie unter der 110 an.','wach, klar, sachlich',-.7)],'grün, {UHR}',
  '**Der Wendepunkt.** DU von vorn, das grüne Licht im Gesicht. Sie stellt das Handy zurück in die Schale. Eine kleine Pause. Der Satz der echten Polizei steht Wort für Wort groß im Bild, größer als jeder andere: **WIR RUFEN NIE UNTER DER 110 AN.** Die Kamera fährt dabei langsam auf ihre Augen zu.',
  'Beim Abstellen führt die Hand das Handy, bis es steht. Dann lässt sie los.','erst Hoffnung, dann wird ihr kalt','nicht zu sehen','Musik reißt ab, der Satz steht in Stille. Danach ein tiefer Ton'),
 (.9,.2,'halb',[('du','Und wer steht dann vor meiner Tür?','kaum hörbar',0),('notruf','Von uns niemand. Ein Wagen fährt los, acht Minuten.','ruhig, bestimmt',-.35)],'grün, {UHR}',
  '**Gleicher Schnitt wie Bild 1.** Rechts legen beide im selben Moment das Ohr an die Tür. Das Holz biegt sich nach innen, zwei Finger breit, und bleibt so. Der Riegel ächzt, eine Schraube dreht sich ein Stück heraus. Links weicht DU zurück.',
  'Beide lehnen mit dem ganzen Körper, Hände flach am Holz, Füße fest. DU hat die Hände vor der Brust, frei vom Körper.','drinnen Panik, draußen Neugier','zu, sie lauschen','Holz knarrt lang, Riegel ächzt'),
 (1.7,.25,'halb',[('notruf','Heute kommen wir mit Blaulicht. Vorher nicht aufmachen!','deutlich, jedes Wort',0)],'grün, {UHR}',
  'Unten am Boden, 1,7 s ruhig: der helle Spalt unter der Tür. Draußen stehen vier Schuhe, **aber auf dem hellen Holzboden liegt nur ein einziger Schatten, schmal und mittig, wie von einem Menschen (H2).** Links und rechts daneben fällt das Licht frei herein. Dann hoch zu DU, sie nickt ins Leere. Hinter ihr hört das Holz auf zu knarren.',
  'DU hält sich am Wandbrett fest, Finger um die Kante.','hängt an jedem Wort','nicht zu sehen','Holz knarrt und **hört bei „Blaulicht“ auf**. Sie haben es gehört'),
 (1.0,.3,'weit',[('du','Blaulicht! Sind sie das?','hoffnungsvoll, laut geflüstert',0),('notruf','Nein. Noch nicht aufmachen!','schnell, scharf',-1.5)],'grün, {UHR}',
  'Weit durch den Flur der Wohnung: Unter der Tür kommt **blaues Licht** herein und wandert weich über Dielen und Wände. DU macht einen Schritt zur Tür. Dann dreht sie sich um. Am anderen Ende das Fenster zur Straße: **Es ist schwarz. 1,5 s ruhig (H3).**',
  'Ein ganzer Schritt, die Hand geht Richtung Riegel und bleibt vorher stehen.','Freude, die mitten im Schritt stirbt','nicht zu sehen','keine Sirene, kein Motor. Nur ein leises, feuchtes Summen im Takt des Lichts'),
 (3.0,0,'halb',[],'–',
  'Durch den Spion: Die zwei stehen Schulter an Schulter, den Kopf im Nacken, beide Münder weit offen. **Das blaue Licht kommt aus ihren Hälsen.** Es schwillt an und ab, bei beiden gleich, und läuft über Decke und Wände. Dann senken sie die Köpfe, und das Licht scheint in den Spion.',
  'Arme gerade am Körper. Kiefer weit offen, die Haut bleibt glatt und ganz. Innen nur Schatten und Blau, kein Rot, keine Zähne, nichts wie eine Wunde.','ein nachgemachtes Signal, das sie nicht verstehen','weit offen, still','**3. Schreck:** Summen wird laut, dazu ein tiefer Schlag'),
 (.9,.5,'weit',[('nachbarin','Hallo? Ist da wer?','alt, freundlich, verschlafen, durch die Tür',0)],'–',
  '**Gleicher Blick wie in E3,** von der Tür der Nachbarin den Flur hinunter. Vorn unter ihrer Tür geht warmes Licht an und fällt auf die Fußmatte (Wasserzeichen). Hinten klappen beide Münder zu, das Blau ist weg. **Beide Köpfe drehen sich zugleich her, zu uns.** Der Körper bleibt stehen.',
  'Die Köpfe drehen weiter, als ein Kopf es kann, die Schultern kommen erst danach mit.','wach geworden','zu','Lichtschalter, Schritte in Hausschuhen, dann die Köpfe: ein trockenes Knacken, einmal'),
 (.15,.2,'halb',[('du','Meine Nachbarin! Rufen Sie sie an!','flüstert, flehend',0),('notruf','Haben Sie die Nummer?','schnell',-.25),('du','Nein!','erstickt',-.3)],'grün, {UHR}',
  'DU von vorn, dicht am Handy, das Grün im Gesicht. Hinter ihr die Tür: Das Holz geht langsam in seine alte Form zurück. Sie sind nicht mehr an deiner Tür.',
  'Beide Hände am Wandbrett, sie beugt sich zum Handy.','Angst nicht mehr um sich, sondern um jemand anderen','nicht zu sehen','**Von draußen klappert schon die Kette der Nachbarin**'),
 (.15,.3,'weit',[('du','Mach ich A: laut rufen und sie warnen? Dann kommen sie zu mir. Oder B: still bleiben? Dann macht sie auf. Schreib es, schnell!','flüstert, drängend',0)],'grün, {UHR}',
  '**Die Wahl, wieder im Schnitt durch die Tür,** diesmal weiter: links DU, rechts der ganze lange Flur, am Ende das warme Licht unter der Tür der Nachbarin. Die zwei gehen langsam darauf zu, im Gleichschritt. Bei „A“ nah auf DUs Mund und das gebogene Holz mit der losen Schraube. Bei „B“ nah auf die andere Tür, dort bewegt sich der Knauf. Dann wieder weit. Klein im Bild „A warnen“ links, „B still sein“ rechts.',
  'Das grüne Display mit der Uhr steht links unten und bleibt die ganze Zeit lesbar, auch in den nahen Bildern bei „A“. DU holt Luft, eine Hand flach an der Tür, die andere am Hals. Sie ruft noch nicht.','zerrissen','zu','vier Schuhe, ein einziger Schritt. Kette, Herz rast, Geigen steigen'),
 (1.9,0,'halb',[],'grün, {UHR}',
  'Durch den Spion: die zwei von hinten, mitten im Flur, stehen geblieben. Dahinter geht die Tür der Nachbarin einen Spalt auf. Warmes Licht, ihr Gesicht, **davor straff die Kette (H4).** Die Kamera ist dafür nah herangefahren, die Kette ist am Handy gut zu sehen. Sie blinzelt ins Halbdunkel.',
  'Die Finger der Nachbarin liegen außen um die Türkante.','sie freut sich über Besuch, das ist das Schlimme','nicht zu sehen','**Alles weg.** 1,9 s fast still, nur Neonröhre und Atem'),
 (2.3,0,'weit',[],'–',
  '**Stärkster Schreck.** Gleicher Blick, ohne Schnitt. Beide rennen los, aus dem Stand, **vollkommen gleich**, wie eine Figur und ihr Spiegelbild. Jeder Schritt, jeder Arm. Das Flurlicht geht über ihnen Lampe für Lampe aus. Sie prallen zusammen gegen die Tür, **die Kette knallt straff und hält, aber am Beschlag springt Putz weg, und eine Schraube dreht sich halb heraus.** Die Kamera zuckt mit DU zurück.',
  'Sprint mit freiem Weg, sechs bis sieben Meter je Sekunde, Füße im selben Bild am Boden. Zwei Schultern treffen das Holz.','reine Wucht','zu','vier Füße als ein Donnern, wird lauter. **Aufprall:** Kette, Holz, reißende Geigen, verzerrter Schrei zugleich'),
 (.35,.25,'halb',[('nachbarin','Machen Sie bitte auf!','ihre Stimme, aber viel zu ruhig',0)],'–',
  'Vor der Tür der Nachbarin. In der Mitte, hinter der gespannten Kette, **sie selbst: heil, starr, der Mund fest zu.** Zuerst knapp eine halbe Sekunde nah am Beschlag: Die Schraube steht halb heraus und wackelt noch. Dann weiter, Links und rechts davor die zwei, die Köpfe zurück zu deiner Tür gedreht. **Ihre beiden Münder sprechen mit der Stimme der Nachbarin.**',
  'Die Nachbarin hält die Türkante, man sieht beide Hände. Niemand berührt sie.','sie hört sich selbst reden','beide genau auf jedem Laut, die Nachbarin nicht','die Stimme zweimal, leicht versetzt durch den Hall. Kette klirrt nach'),
 (2.5,0,'halb',[],'**110**, eingehend, weiß. Darüber klein und grün: das echte Gespräch läuft weiter',
  '**Gleiches Bild wie Bild 1.** Links DU, das Handy leuchtet weiß auf: **110**. Es klingelt. Rechts donnern Schritte heran, und die zwei stehen wieder da, gerade, eine Handbreit hinter der Tür. Ihre Lippen fangen an, sich zu bewegen. Darüber „A oder B?“. Schluss in der Bewegung, kein Schwarz. Dann passt „Lass sie nicht rein.“ genau an.',
  'DUs Hand liegt wieder flach an der Tür. Sie geht nicht ans Handy.','sie weiß jetzt, wer anruft','beginnen gerade','Schritte, dann Schlag aufs Türblatt, dazu der Klingelton'),
]
NAMEN = {'stimme':'STIMME','du':'DU','notruf':'NOTRUF','nachbarin':'NACHBARIN'}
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
    g=sys.argv; z=g[g.index('--zeiten')+1] if '--zeiten' in g else os.path.join(os.path.dirname(os.path.abspath(__file__)),'anruf110-zeiten.json')
    if '--zeiten' in g or os.path.exists(z): offen=lies_zeiten(z); print(f'Echte Wortzeiten: {len(ZEITEN)} Sätze'+(f', noch geschätzt: {", ".join(offen)}' if offen else ', vollständig'),file=sys.stderr)
    SZ=[]; ZL={}; t=0; n={}; gr={}; voll={}; T=[]; H={}; D=[]; text=[]
    for k,(vor,nach,g,Z,tafel,bild,hand,gef,anl,ton) in enumerate(E,1):
        a=t; t+=vor; sp=[]
        for w,s,regie,ueb in Z:
            i=n.get(w,0); n[w]=i+1; voll.setdefault(w,[]).append((s,regie))
            t-=ueb; b=t; t+=laenge(w,i,s); ZL[f'{w}{i}']=dict(wer=w,text=s,sz=k,a=round(b,3),b=round(t,3),w=[dict(t=x,a=round(b+p,3),b=round(b+q,3)) for x,p,q in ZEITEN[f'{w}{i}']['w']] if f'{w}{i}' in ZEITEN else woerter(s,b+.05,t-.12)); sp.append(f"**{NAMEN[w]}** ({regie}): {s}")
            D.append(f"- {zeit(b)} **{NAMEN[w]}** ({regie}): {s}")
        t+=nach
        if k==8: ruf=t-.4   # hier beginnt der eigene Anruf, die Uhr im Display läuft in echter Zeit
        if '{UHR}' in tafel: u=int(a-ruf); tafel=tafel.replace('{UHR}',f'{u//60}:{u%60:02d}')
        SZ.append([k,round(a,3),round(t,3)]); gr[g]=gr.get(g,0)+t-a
        for h in re.findall(r'\(H(\d)\)',bild): H.setdefault(int(h),[]).append(f"{zeit(a)} (E{k})")
        T.append(f"| {k} | {zeit(a)}–{zeit(t)} | {tafel} | {g} | {bild} | {hand} | {gef} | {anl} | {ton} | {'<br>'.join(sp) or '–'} |")
    if '--json' in sys.argv: json.dump(dict(fps=30,dauer=round(t,3),szenen=SZ,zeilen=ZL),open(sys.argv[sys.argv.index('--json')+1],'w')); return
    tab=["| Nr. | Zeit | Display | Größe | Bild | Hände, Körper | Gefühl | Lippen der zwei | Geräusch | Text |","|---|---|---|---|---|---|---|---|---|---|"]+T
    ges=sum(len(s) for L in voll.values() for s,_ in L)
    z=["| Rolle | Sätze (Einstellungen mit Text) | Zeichen |","|---|---|---|"]+[f"| {NAMEN[w]} | {len(L)} | {sum(len(s) for s,_ in L)} |" for w,L in voll.items()]+[f"| **zusammen** | {sum(map(len,voll.values()))} | **{ges}** |"]
    z+=["",f"Gezählt per Programm, mit Leerzeichen und Satzzeichen, ohne Namen und ohne Regie-Wörter. Dazu kommen beim Aufnehmen kurze Regie-Angaben und Pausen."]
    l=[f"Länge {'mit echten Wortzeiten' if len(ZEITEN)==sum(map(len,voll.values())) else 'geschätzt'}: **{zeit(t)}**. Davon weit {gr['weit']/t:.0%}, halb {gr['halb']/t:.0%}, nah {gr['nah']/t:.0%}.{'' if ZEITEN else ' Satzlängen sind geschätzt (14,5 Zeichen je Sekunde) und werden an die echte Aufnahme angepasst.'}"]
    p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'anruf110.md'); m=open(p,encoding='utf8').read()
    for name,inh in dict(TABELLE=tab,ZEICHEN=z,LAENGE=l,DIALOG=D).items():
        m=re.sub(rf'(<!--{name}-->).*?(<!--/{name}-->)',lambda x:x[1]+'\n'+'\n'.join(inh)+'\n'+x[2],m,flags=re.S)
    for h,L in H.items(): m=re.sub(rf'(<!--H{h}-->).*?(<!--/H{h}-->)',lambda x:x[1]+', '.join(L)+x[2],m)
    open(p,'w',encoding='utf8').write(m); print(l[0]); print('\n'.join(z)); print(H)
if __name__=='__main__': main()
