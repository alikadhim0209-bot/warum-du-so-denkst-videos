"""Plan zu "Sie waren doch heute Morgen schon hier." Zählt Zeichen und Zeiten und schreibt die Tabellen in k1-friseur.md neu.
Aufruf: python3 horror-figuren/buecher/k1_friseur_plan.py
Zeitplan für den Film: … --json <build>/plan.json
Ohne k1-friseur-zeiten.json sind die Satzlängen GESCHÄTZT (14,5 Zeichen je Sekunde + 0,25 s)."""
import json, os, re, sys
TEMPO, LUFT = 14.5, .25
DAUER = {}
ZEITEN = {}  # echte Wortzeiten: k1-friseur-zeiten.json, Aufbau wie gondel-zeiten-beispiel.json
# Einstellung: Vorlauf, Nachlauf, Größe, Zeilen (wer, Text, Regie, Überlappung; negativ = Pause davor), Tafel, Bild, Hände/Körper, Gefühl, Umgebung im Bild, Geräusch
E = [
 (.12,.55,'halb',[('fris','Sie waren doch heute Morgen schon hier.','trocken, ohne aufzusehen, stockt beim letzten Wort',0)],'NUR EINER IST ECHT',
  '**Bild 1.** Blick in den Spiegel: sein Gesicht über dem Umhang, hinter ihm die Friseurin, die Schere offen über seinem Haar. Mitten im Satz bleibt die Schere stehen. Hinter beiden Tür und Glocke.',
  'Rechte Hand in den Scherenringen, linke hält den Kamm. Ein Schnitt, dann Stillstand.','sie stutzt, er schaut auf','Haare rieseln auf den Umhang','**Schere schnippt zweimal, dann nicht mehr**, Raum sehr leise'),
 (.30,.45,'nah',[('du','Ich? Nein. Ich war den ganzen Tag im Büro.','lacht kurz',0)],'–',
  'Sein Gesicht von vorn, hinter ihm unscharf ihre Schürze. Er grinst, dann sucht er im Spiegel ihren Blick, und das Grinsen wird kleiner.',
  'Hände liegen unter dem Umhang auf den Lehnen.','belustigt, dann unsicher','ein Haarbüschel rutscht vom Umhang','Umhang raschelt'),
 (.15,.40,'nah',[('fris','Gleicher Name. Gleiches Hemd. Derselbe Platz.','zählt auf, jedes Mal leiser',0)],'Terminblatt',
  'Drei Bilder, je Satz eines: **das Terminblatt auf dem Tresen, sein Name steht zweimal darauf (H2)**, der karierte Hemdkragen am Rand des Umhangs, sein Platz von hinten, im Spiegel sie, am Spiegel der Aufkleber (Wasserzeichen).',
  '–','sie ist sich sicher','Stift rollt auf dem Blatt','Blatt knistert, je Bild ein kurzer tiefer Ton'),
 (.55,.60,'nah',[('fris','Nur die Narbe am Hinterkopf hatte er nicht.','nachdenklich',0)],'–',
  'Ihr Kamm streicht am Hinterkopf langsam nach unten. Dahinter kommt eine kleine, helle, alte Narbe zum Vorschein.',
  'Linke Hand führt den Kamm, der Arm ist mit im Bild.','–','der Kamm gleitet weiter, die Narbe bleibt frei','Kamm streicht durch Haar'),
 (.25,.55,'nah',[('du','Er? Von wem reden Sie?','das Lachen ist weg',0)],'–',
  'Sein Gesicht, näher. Die Augen gehen zuerst zu ihr, dann der Kopf.',
  'Kopf dreht ein kleines Stück.','Unbehagen','Lampe spiegelt sich am Spiegelrand','**ab hier tiefer Ton, kaum hörbar**'),
 (.45,.70,'halb',[('fris','Er wollte genau diesen Schnitt. Er hatte ein Foto dabei.','sachlich, fast entschuldigend',0)],'–',
  'Die Friseurin halb nah. Sie zieht ein Foto aus der Schürzentasche und sieht es noch einmal an, bevor sie es zeigt. Hinter ihr das Fenster und die Nacht.',
  'Rechte Hand mit Daumen und Zeigefinger am Foto.','sie zögert','draußen fährt ein Auto vorbei, Licht wandert','Papier, dann alle Töne weg'),
 (.95,.55,'nah',[('du','Das bin ja ich.','tonlos',0)],'Foto: 03:12',
  '**Das Foto groß.** Blitzlicht, dunkles Schlafzimmer: sein Hinterkopf auf dem Kissen, die Decke bis zur Schulter, die Narbe deutlich. In der Ecke die Uhrzeit 03:12. **Im schwarzen Fenster dahinter spiegelt sich blass, wer fotografiert: sein eigenes Gesicht, zu breites Lächeln.**',
  'Ihre Finger halten den Rand.','–','Foto zittert leicht','**1. Schreck:** Kamerablitz, Schlag, dann Stille'),
 (.20,.55,'nah',[('du','Da schlafe ich. Wer macht so ein Foto?','Stimme bricht',0)],'–',
  'Sein Gesicht ganz nah. Atem geht schneller, der Blick springt vom Foto zum Spiegel.',
  'Schultern ziehen unter dem Umhang hoch.','Angst kommt','Umhang hebt und senkt sich','Atem, Herz setzt ein'),
 (.35,.50,'nah',[('fris','Ich habe ihn nach der Narbe gefragt.','leise, sie will es nicht sagen',0)],'–',
  'Ihr Gesicht nah, müde Augen, unten im Bild sein Haar. Sie schaut nicht ihn an, sondern den leeren Platz nebenan.',
  'Schere sinkt langsam.','sie schämt sich','–','Uhr tickt'),
 (.55,.75,'halb',[('fris','Da hat er gelächelt. Und sich eine gekratzt.','stockt vor dem zweiten Satz',0)],'–',
  '**Der zweite Spiegel:** Darin der Nachbarstuhl, leer. **Das Leder ist noch tief eingedrückt und hebt sich langsam (H3).** Bei „gekratzt“: auf der Ablage ein spitzer Stielkamm, rotbraune Haare in den Zinken.',
  '–','–','Leder hebt sich, Stuhl dreht kaum merklich aus','Leder knarzt leise, dann Metall, das über Holz kratzt'),
 (2.5,0,'nah',[],'–',
  '**Blick in den Abfalleimer neben dem Nachbarstuhl: rotbraune Haare, ein ganzer Schnitt voll (H1).**',
  '–','–','eine Locke rutscht nach','tiefer Ton steigt'),
 (.15,.40,'halb',[('du','Hat er noch was gesagt?','will es nicht wissen',0),('fris','Ja. Über Sie.','kurz',-.45)],'–',
  'Beide im Spiegel, sie jetzt dicht hinter ihm. Keiner bewegt sich.',
  'Sie legt die linke Hand auf die Stuhllehne.','er starr, sie ernst','Licht über dem Spiegel flackert einmal','Lampe summt'),
 (.45,.45,'nah',[('fris','Wenn der andere kommt, lassen Sie sich Zeit.','spricht ihm nach, Wort für Wort',0)],'–',
  'Ihr Gesicht von der Seite, dicht dran. Beim Nachsprechen lächelt sie kurz so, wie er gelächelt hat, dann fällt es ab.',
  'Schere unten, außer Bild.','sie spielt seine Ruhe nach','–','Uhr tickt'),
 (.60,.95,'nah',[('fris','Ich habe heute Abend Familie.','genau so freundlich, wie er es gesagt hat',0)],'–',
  '**Nur sein Gesicht**, während sie den Satz sagt. Man sieht, wie er ihn versteht. **Hinter ihm die Glastür: Der Schlüssel steckt von innen, der Riegel ist zu (H4).**',
  'Hände unter dem Umhang ballen sich.','erst leer, dann Entsetzen','die Lampe wird dunkler','**2. Schreck, leise:** alles weg, ein einziger tiefer Schlag'),
 (.20,.55,'weit',[('du','Das ist meine Familie!','laut',0),('fris','Bleiben Sie sitzen.','bestimmt',-.25)],'–',
  '**Weltbild:** der kleine Salon von der Spiegelseite: er, sie, dahinter die Glastür und die Nacht. Er fährt hoch, sie hält ihn an der Schulter zurück.',
  'Er beugt sich vor, ihre Hand auf seiner Schulter.','Panik gegen Ruhe','Glocke an der Tür zittert','Stuhl knallt zurück, Glocke klirrt leise'),
 (2.3,0,'nah',[],'SVENJA',
  'Auf der Ablage vor dem Spiegel: Sein Handy leuchtet auf und wandert brummend über das Holz. Man sieht es doppelt, auch im Spiegel.',
  '–','–','das Spiegelbild zittert mit','**3. Schreck:** Brummen auf Holz, hart in die Stille'),
 (.55,.35,'nah',[('du','Meine Frau schreibt.','hält die Luft an',0)],'–',
  'Seine Hand kommt unter dem Umhang hervor und nimmt das Handy.',
  'Daumen vorn, vier Finger hinten, der karierte Ärmel mit im Bild.','er hofft','Handylicht auf den Fingern','Hand auf Holz, Atem'),
 (2.9,0,'nah',[],'SCHÖNE FRISUR! KOMMST DU ESSEN?',
  '**Der Bildschirm groß:** Nachricht von Svenja, 18:52. Darunter ein leeres graues Feld: Bild wird geladen.',
  'Seine Hand hält das Handy.','–','Ladekreis dreht sich','ein heller Nachrichtenton, sonst nichts'),
 (.35,.55,'halb',[('du','Aber ich sitze doch hier.','kaum Stimme',0),('fris','Dann ist er schon da.','flüstert',-.55)],'–',
  'Beide Gesichter dicht beieinander, von unten vom Handy beleuchtet. Er sieht auf, sie nicht.',
  'Sie beugt sich über seine Schulter.','er begreift, sie hat Angst um ihn','Licht flackert vom Handy','Herz schnell'),
 (6.6,0,'nah',[],'–',
  '**Stärkster Schreck.** Das Selfie lädt Zeile für Zeile, von oben: warmes Wohnzimmer, ihr lachendes Gesicht. Hinter ihr er. Erst das Haar, der frische Schnitt. Dann die Augen: **Er schaut nicht in die Kamera, sondern aus dem Bild heraus, zu ihm.** Dann das Lächeln, **viel zu breit**. Die Kamera stürzt darauf zu. Schluss in der Bewegung, kein Schwarz.',
  'Das Handy zittert in seiner Hand.','–','Zeilen laden ruckweise, der Ladekreis dreht sich','**0,0 bis 4,2 fast still**, je Zeile ein Tick, **dann der lauteste Schlag des Films**'),
]
NAMEN = {'du':'DU','fris':'FRISEURIN'}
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
    g=sys.argv; z=g[g.index('--zeiten')+1] if '--zeiten' in g else os.path.join(os.path.dirname(os.path.abspath(__file__)),'k1-friseur-zeiten.json')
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
    p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'k1-friseur.md'); m=open(p,encoding='utf8').read()
    for name,inh in dict(TABELLE=tab,ZEICHEN=z,LAENGE=l,DIALOG=D).items():
        m=re.sub(rf'(<!--{name}-->).*?(<!--/{name}-->)',lambda x:x[1]+'\n'+'\n'.join(inh)+'\n'+x[2],m,flags=re.S)
    for h,L in H.items(): m=re.sub(rf'(<!--H{h}-->).*?(<!--/H{h}-->)',lambda x:x[1]+', '.join(L)+x[2],m)
    open(p,'w',encoding='utf8').write(m); print(l[0]); print('\n'.join(z)); print(H)
if __name__=='__main__': main()
