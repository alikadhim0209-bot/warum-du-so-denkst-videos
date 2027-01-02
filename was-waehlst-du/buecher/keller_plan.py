"""Plan zu "Zwei Gefesselte im Keller". Zählt Zeichen und Zeiten und schreibt die Tabellen in keller.md neu.
Aufruf: python3 was-waehlst-du/buecher/keller_plan.py
Zeitplan für den Film: … --json <build>/plan.json
Ohne keller-zeiten.json sind die Satzlängen GESCHÄTZT (14,5 Zeichen je Sekunde + 0,25 s)."""
import json, os, re, sys
TEMPO, LUFT = 14.5, .25
DAUER = {}  # nur Längen, falls es keine Wortzeiten gibt: {('mann', 0): 1.42, ...}
# Echte Wortzeiten: keller-zeiten.json neben dieser Datei (oder --zeiten <datei>). Je Satz { "dauer": Sekunden der Tondatei, "w": [[Wort, Anfang, Ende], ...] },
# Zeiten ab Beginn der Tondatei. Fehlende Sätze bleiben geschätzt. Aufbau und Prüfung: lies_zeiten().
ZEITEN = {}
# Einstellung: Vorlauf vor dem 1. Satz, Nachlauf, Größe, Zeilen (wer, Text, Regie, Überlappung), Bild, Hände/Körper, Gefühl, Geräusch
E = [
 (.4,.1,'halb',[('mann','Hilfe! Hier unten!','ruft, heiser',0)],
  'Bild 1 (bis „Hilfe!“): beide Gefesselten im Halbdunkel bei Schneelicht, nah, er ruft. Ihre Hände sieht man nicht. Dann Kellertreppe von unten: DU kommt mitten im Schritt herunter, Gesicht ganz im Bild. Der Lichtkegel läuft über die Stufen, darauf schmale nasse Tritte **(H1)**. Auf dem Latz der Aufdruck, in der Hosenschlaufe eine schwere Rohrzange.',
  'Rechts Taschenlampe in der Faust, links am Handlauf. Am Gürtel Schlüssel mit rotem Anhänger.','DU: wachsam, stockt beim Ruf','Holzstufen knarren je Tritt, Wind draußen, Kellerraum'),
 (.05,.6,'weit',[('mann','Die hat mich entführt!','drängend',0),('frau','Nein! Er war’s! Bind mich los!','verzweifelt',.12)],
  'Von vorn, alle drei Gesichter im Bild: links die FRAU, rechts der MANN, gleich groß, beide mit Seil um Oberkörper und Lehne. DU steht rechts neben dem Bild, ihr Lichtkegel trifft erst ihn, dann sie. In der Mitte ein Pfeiler mit altem Kirmesplakat.',
  'Beide: Hände hinter der Lehne. Er zerrt, der Stuhl ruckt mit. Sie beugt sich vor.','Er wütend und heiser, sie in Tränen','Stuhl ruckt auf Stein, Seil spannt'),
 (.55,.35,'weit',[('du','Das Haus steht seit vier Monaten leer. Ich soll hier nur das Wasser abstellen.','erschrocken, leise',0)],
  'Ganzer Raum von vorn: Gewölbe, Rohre, Hauptwasserhahn, Regal, hinten rechts die Treppe. Die Birne flackert an und pendelt leicht. Die Kamera fährt auf DU zu, sobald sie spricht.',
  'DU drückt mit links den Schalter neben der Treppenöffnung (Zeigefinger, Kontakt), schaltet rechts die Lampe aus, steckt sie in die Hosentasche.','DU: Schrecksekunde, einen halben Schritt zurück','Schalter, Lampenklick, Tropfen'),
 (.6,.7,'halb',[('frau','Bitte! Ich sitze seit gestern hier. Ich kann kaum noch stehen.','weint, schwach',0)],
  'FRAU von vorn bis zu den Füßen: gefütterte Stiefel mit Schneeresten im Profil **(H2)**. Am Kragen ein kurzes Stück rotes Band **(H7)**. Neben dem Ofen ein sauberes Viereck im Staub, von dort vier frische Striche bis zu ihrem Stuhl **(H3)**.',
  'Hände hinter der Lehne, Schultern hoch, Knie zusammen.','Trauer, eine Träne läuft und fällt','leises Schluchzen, Stoff'),
 (.7,.9,'halb',[('mann','Seit gestern? Die war vorhin noch oben!','fassungslos',0)],
  'MANN von vorn bis zu den Füßen: staubige, trockene Halbschuhe **(H2)**, Tuch lose um den Hals **(H6)**. Neben ihm eine Decke, ein Blechbecher, ein Teller **(H4)**.',
  'Zerrt einmal, sackt zurück. Füße fest am Boden.','Wut, dann Erschöpfung','Seil spannt, Becher klirrt am Stuhlbein'),
 (.7,.6,'weit',[('du','Und warum seid ihr dann beide gefesselt?','misstrauisch',0)],
  'Von der Seite, alle drei im Raum: DU steht in der Mitte, dreht den Kopf von einem zum anderen. Das Plakat genau zwischen den beiden.',
  'DU: Hände offen am Körper, hält Abstand.','DU: Misstrauen','Schritte auf Stein, Stoff'),
 (.15,.15,'nah',[('frau','Er hat sich selbst gefesselt! Als er dein Auto gehört hat.','schnell, flehend',0)],
  'FRAU nah und schräg, dahinter unscharf der Ofen.','Kopf nickt zu ihm hinüber.','Angst, Blick springt zwischen DU und MANN','Atem'),
 (.1,.4,'halb',[('mann','Lüge! Das war sie! Eben gerade!','laut',0)],
  'MANN halb von vorn, hinter ihm Wasseruhr und Treppe.','Ruckt nach vorn, der Stuhl kippelt und fällt zurück auf alle vier Beine.','Wut','Stuhl schlägt auf Stein'),
 (1.0,.9,'halb',[('du','Kein Netz. Ich hole oben Hilfe.','entschlossen',0)],
  'DU halb: Handy hoch, das Display beleuchtet ihr Gesicht, man liest „Kein Netz“. Sie dreht sich zur Treppe.',
  'Links Handy mit dem Bildschirm zu ihr, Daumen am Rand. Steckt es in die Jacke, geht zwei Schritte.','DU: Anspannung','Stoff, zwei Schritte'),
 (2.9,.1,'weit',[],
  '**Weltbild:** Haus von außen im Schnee, Kellerfenster glimmt. DUs Wagen, dahinter hält ein zweites Auto. Erst weit, dann nah an der Tür. Zwei alte Spuren zur Tür: DUs Stiefel und eine schmale, halb zugeschneit **(H9)**. Ein Mann mit Schirmmütze steht an der Tür.',
  'Er dreht den Schlüssel, die Hand bleibt daran.','ruhig, ohne Eile','Motor geht aus, Schnee knirscht, Schlüssel dreht'),
 (1.5,.6,'halb',[('du','Ich hab doch abgeschlossen.','flüstert',0)],
  'Wieder im Keller, von vorn, DU hinten an der Treppe: Alle drei erstarren. Der MANN reißt den Kopf nach oben. Die FRAU sieht zuerst DU an, ihre Schultern sinken **(H8)**.',
  'DU: Hand an ihrem Schlüssel am Gürtel, ein Fuß schon auf der ersten Stufe, zieht ihn zurück.','Angst bei DU und MANN','Haustür knarrt oben, dumpf. **Ab hier Herzrasen**'),
 (1.5,1.0,'weit',[('fremder','Wem gehört das Auto da draußen?','freundlich, von oben, gedämpft',0)],
  '**Weltbild, Haus aufgeschnitten:** oben im Flur gehen Schneestiefel über Dielen, unten im Keller schauen drei Gesichter hoch. Staub rieselt aus der Decke.',
  'Oben stellt er einen Kanister ab. Unten steht DU still, Schultern hoch.','oben ruhig, unten Angst','Dielen dumpf von oben, Putz rieselt'),
 (.2,.15,'nah',[('mann','Das ist ihr Mann.','flüstert',0)],
  'MANN nah: Gesicht im Halbschatten, Augen weit.','Kinn zeigt zu ihr.','nackte Angst','Atem zittert, Herz'),
 (.15,.3,'halb',[('frau','Nein. Das ist sein Bruder.','flüstert',0)],
  'FRAU halb, unter ihren Stiefeln jetzt kleine Pfützen **(H2)**.','Schüttelt den Kopf, Hände bleiben hinten.','flehend, Augen ohne neue Tränen','ein Tropfen, Herz'),
 (.4,.8,'weit',[('mann','Die Kohlenluke! Allein kommst du nicht hoch. Ich hebe dich.','drängend, leise',0)],
  'Weit von unten: hinten über dem Ofen die schwere Eisenluke im Schacht, durch den Spalt fällt Schneelicht. DU läuft hin und reckt sich, ihre Finger kommen nur bis an den Rand.',
  'DU: beide Handflächen flach auf dem Schachtrand, auf Zehenspitzen, sinkt zurück.','Hoffnung, dann Schreck','Schritte schnell, Hände auf Stein, Wind durch den Spalt'),
 (.1,.15,'nah',[('frau','Woher weiß er das? Weil das sein Keller ist!','zischt',0)],
  'FRAU nah, im Hintergrund DU am Schacht.','Beugt sich vor.','Angst mit Schärfe','Stuhl knarrt'),
 (.1,.3,'halb',[('mann','Weil ich seit gestern draufstarre!','gepresst',0)],
  'MANN halb von der Seite, sein Blick geht genau zum Schacht. DU läuft zu ihm, hinter seinen Stuhl.','DU geht um den Stuhl herum, nicht hindurch.','Verzweiflung','Schritte, oben weiter Dielen'),
 (2.0,.5,'halb',[('du','Was hast du da in der Hand?','erschrocken',0)],
  'Hinter den Stühlen: vorn **seine Hände**, viele feste Windungen um Gelenk und Lehne, gerötete Haut **(H6)**, in der Faust blitzt eine Scherbe. Hinten im selben Bild, im Halbdunkel, **ihre Hände**: ein Seil liegt lose darum, das Ende verschwindet in ihrer Faust **(H5)**.',
  'Aus DUs Augen: Ihre Hand kommt ins Bild, zuckt zurück und verschwindet. Ihr Blick bleibt auf der Scherbe, nach hinten sieht sie nicht.','DU: Misstrauen, erschrickt','Scherbe schabt am Seil, hört auf'),
 (.2,.1,'halb',[('mann','Eine Scherbe. Für das Seil.','leise',0),('frau','Für mich!','schreit geflüstert',.1)],
  'Von vorn: beide Gesichter, dazwischen DU, die langsam aufsteht und zurückweicht.','DU: Hände vor der Brust, frei vom Körper.','MANN ertappt, FRAU voller Angst','Stoff, Herz schneller'),
 (3.1,.2,'weit',[],
  'Kellertreppe von der Seite: Stiefel kommen herunter, Stufe für Stufe, die Hand am Handlauf. Man sieht nur Mantel und Hand, kein Gesicht.',
  'Jeder Fuß setzt ganz auf.','ruhig, das macht Angst','schwere Schritte, jede Stufe knarrt anders'),
 (1.3,.8,'weit',[('fremder','Drei Schatten? Da unten sollten nur zwei sein.','freundlich, nah hinter der Wand',0)],
  'Blick von der Treppe: gegenüber der Öffnung liegen drei lange Schatten an der Ziegelwand, zwei sitzen, einer steht. Der stehende duckt sich.',
  'Er selbst ist nicht im Bild, nur sein Blick. DU geht in die Knie, ihr Schatten schrumpft.','fast vergnügt','Schritte halten an, Musik reißt ab'),
 (.35,.3,'nah',[('du','Einer von euch gehört zu ihm.','flüstert',0)],
  'DU nah, Rücken am Pfeiler, Augen springen nach links, dann rechts.','Holt mit rechts die Taschenlampe aus der Hosentasche, Finger ganz herum.','Begreifen, Angst','Atem, Herz sehr laut'),
 (.15,.1,'halb',[('mann','Bind mich los!','flüstert',0),('frau','Nein, mich!','flüstert',.15)],
  'Beide halb, von DU aus gesehen, beide beugen sich ihr entgegen. Kamera schwenkt weich von ihm zu ihr.','Seile bleiben, wie sie waren.','beide flehen','Seile spannen, Stühle knarren'),
 (.2,.45,'halb',[('du','Sie ist zu schwach für die Luke. Und er hat eine Scherbe.','flüstert, hastig',0)],
  'DU halb zwischen den beiden, Blick zum Schacht, dann zur Scherbe. Hinten auf der Treppe rückt der Schatten eine Stufe tiefer.','Lampe in der rechten Hand, noch aus, links am Pfeiler.','Panik, die sie unterdrückt','eine Stufe knarrt'),
 (.3,1.6,'weit',[('du','Für beide reicht die Zeit nicht. A, die Frau losbinden? Oder B, den Mann? Schreib es, schnell!','flüstert, drängend',0)],
  '**Die Wahl.** Weit von vorn: links FRAU, rechts MANN, Mitte DU, darüber das Plakat, hinten in der Treppenöffnung schwach der Mantel des FREMDEN. Bei „A, die Frau“ kurz nah auf sie, bei „B, den Mann“ kurz nah auf ihn, dann wieder weit. Kleine Schrift „A die Frau“ über ihrer Seite, „B den Mann“ über seiner. Hände, Füße und Gesichter bleiben frei.',
  'DU: ein Schritt nach links, ein Schritt nach rechts, bleibt stehen.','Zerrissen','Herz rast, Geigen steigen'),
 (1.7,.1,'halb',[],
  'Neben der Treppenöffnung schiebt sich eine Hand um die Ecke und tastet zum Schalter. Am kleinen Finger hängt ein Schlüssel mit rotem Anhänger, gleiches Haus-Zeichen wie bei DU **(H7)**.',
  'Zeigefinger tastet vor und drückt, die anderen Finger sind angelegt.','–','Finger tasten über Putz, Schalter klickt. **Alles bricht ab**'),
 (1.8,0,'halb',[],
  'Fast dunkel, nur Schneelicht aus dem Lukenspalt: Umrisse von DU und dem Pfeiler. Sie hebt die Lampe.','Daumen sucht den Knopf.','Atem stockt','1,8 s fast still: nur ihr Atem und eine Stufe'),
 (1.5,.15,'nah',[],
  '**Stärkster Schreck.** Lampe an: Der Lichtkegel streift das Plakat und trifft den FREMDEN, eine Armlänge vor ihr, gepflegt, Lächeln nur mit dem Mund, Schnee auf der Mütze. Er legt den Kopf schief.',
  'DUs Lampenhand zittert, der Kegel zittert mit.','DU schreit kurz auf','Schreckschlag, Geigen, verzerrter Schrei übereinander'),
 (.35,.9,'nah',[('fremder','Na? Für wen hast du dich entschieden?','sehr leise, freundlich, ganz nah',0)],
  'Gleiche Einstellung läuft weiter, Kamera fährt langsam heran. Hinter ihm im Dunkeln knarrt ein Stuhl, man sieht nicht, wessen. Nach dem Satz verschwindet sein Lächeln langsam, nur die Augen bleiben. Unter dem Kinn „A oder B?“. Schluss im Bild, kein Schwarz.',
  'Er blinzelt nicht.','freundlich, falsch','sein Satz, ein Stuhl knarrt, Seil fällt auf Stein'),
]
NAMEN = {'du':'DU','frau':'FRAU','mann':'MANN','fremder':'FREMDER'}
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
def zeit(s): return f"{int(s//60)}:{s%60:04.1f}".replace('.',',')
def main():
    g=sys.argv; z=g[g.index('--zeiten')+1] if '--zeiten' in g else os.path.join(os.path.dirname(os.path.abspath(__file__)),'keller-zeiten.json')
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
    p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'keller.md'); m=open(p,encoding='utf8').read()
    for name,inh in dict(TABELLE=tab,ZEICHEN=z,LAENGE=l,DIALOG=D).items():
        m=re.sub(rf'(<!--{name}-->).*?(<!--/{name}-->)',lambda x:x[1]+'\n'+'\n'.join(inh)+'\n'+x[2],m,flags=re.S)
    for h,L in H.items(): m=re.sub(rf'(<!--H{h}-->).*?(<!--/H{h}-->)',lambda x:x[1]+', '.join(L)+x[2],m)
    open(p,'w',encoding='utf8').write(m); print(l[0]); print('\n'.join(z)); print(H)
if __name__=='__main__': main()
