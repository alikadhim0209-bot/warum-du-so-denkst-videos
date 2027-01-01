"""Plan zu "Ihr Opa wartet noch hier." Zählt Zeichen und Zeiten und schreibt die Tabellen in k1-opa.md neu.
Aufruf: python3 horror-figuren/buecher/k1_opa_plan.py
Zeitplan für den Film: … --json <build>/plan.json
Ohne k1-opa-zeiten.json sind die Satzlängen GESCHÄTZT (14,5 Zeichen je Sekunde + 0,25 s)."""
import json, os, re, sys
TEMPO, LUFT = 14.5, .25
DAUER = {}
ZEITEN = {}  # echte Wortzeiten: k1-opa-zeiten.json, Aufbau wie gondel-zeiten-beispiel.json
# Einstellung: Vorlauf, Nachlauf, Größe, Zeilen (wer, Text, Regie, Überlappung; negativ = Pause davor), Tafel, Bild, Hände/Körper, Gefühl, Umgebung im Bild, Geräusch
E = [
 (.10,.50,'halb',[('pfl','Ihr Opa wartet noch hier. Wann holen Sie ihn ab?','freundlich, Lautsprecher im Auto',0)],'ER SITZT NEBEN MIR',
  '**Bild 1.** Von ihrem Platz aus: Opa auf dem Beifahrersitz schiebt sich gerade ein Bonbon in den Mund. Vor ihm leuchtet das Handy in der Halterung, der Anruf vom HEIM läuft. Unten ihre Hand im gelben Mantel am Lenkrad. In der Mitte baumelt der Duftbaum (Wasserzeichen), ganz unten sieht man schon einen karierten Hausschuh (H3).',
  'Seine rechte Hand schiebt das Bonbon in den Mund und sinkt dann zum Schoß, in der linken liegt das Papier.','er zufrieden','Duftbaum pendelt, Bäume bewegen sich','**Der Satz steht sofort da**, Bonbonpapier'),
 (.20,.40,'nah',[('du','Quatsch! Der sitzt doch neben mir!','lacht laut los',0)],'–',
  'Ihr Gesicht, der Zopf über der Schulter, hinter ihr Seitenfenster und Abend. Sie lacht und nickt zu ihm hinüber.',
  'Eine Hand bleibt am Lenkrad.','belustigt','ein Auto fährt vorbei, Licht wandert','Auto zieht vorbei'),
 (.15,.55,'nah',[('du','Er stand schon draußen vor der Tür.','noch im Lachen',0)],'–',
  'Opa von vorn: Schiebermütze, Bonbon in der Backe. Er hebt den Kopf, lächelt sie an. Dann hört er die Stille am Telefon, und das Lächeln geht weg.',
  'Er faltet das Bonbonpapier.','liebevoll, dann wach','Bonbon wandert in der Backe','Papier knistert, hört auf'),
 (1.15,.35,'nah',[('pfl','Dann bleiben Sie jetzt ganz ruhig.','gleich freundlich, aber langsamer',0)],'HEIM · 030 23125 0411',
  '**Das Handy groß in der Halterung.** Erst eine Sekunde nichts, die Tonlinie ist flach. Dann zuckt sie mit jedem Wort. **Die Nummer hat hinten eine Ziffer zu viel (H1).**',
  '–','–','Sekunden zählen weiter, Tonlinie','**eine Sekunde wirklich nichts**, dann ihre Stimme'),
 (.20,.55,'nah',[('pfl','Und sehen Sie ihn nicht an.','fast geflüstert',0)],'–',
  'Nur ihr Gesicht. Der Kopf bleibt nach vorn. Die Augen rutschen trotzdem zur Seite.',
  'Finger schließen sich fester ums Lenkrad.','das Lachen friert ein','Licht wandert langsam weg','**ab hier tiefer Ton, kaum hörbar**'),
 (.25,.45,'weit',[('du','Warum denn nicht?','leise',0),('pfl','Weil Ihr Opa neben mir sitzt.','so, als wäre es das Normalste der Welt',-.35)],'–',
  '**Weltbild:** das Auto von außen, ganz allein am Straßenrand unter einer Laterne. Hinter den Scheiben zwei kleine Köpfe und das Licht vom Handy. Dahinter Felder und der letzte helle Streifen am Himmel.',
  '–','allein','Blätter wehen über die Straße, Laterne zittert','Wind, auf „sitzt“ ein tiefer Schlag'),
 (.35,.45,'nah',[('opa','Frag ihn, wie er dich früher genannt hat.','flüstert, ganz klar',0)],'–',
  'Opa beugt sich zu ihr, den Finger auf den Lippen. **Am Handgelenk blitzt kurz ein weißes Band (H2).** Dann nimmt er den Finger weg und flüstert.',
  'Zeigefinger an den Lippen.','hellwach','sein Atem beschlägt nichts, das Handylicht flackert auf der Wange','Stoff, Flüstern'),
 (.20,.40,'halb',[('du','Opa? Wie hast du mich früher genannt?','zum Handy, tastend',0)],'–',
  'Durch die Frontscheibe: Sie beugt sich vor zum Handy. Hinter ihr sitzt Opa und wartet mit.',
  'Linke Hand hält das Lenkrad.','sie hofft auf eine falsche Antwort','Duftbaum dreht sich','Sitz knarrt'),
 (.75,.50,'nah',[('heim','Motte. Du bist immer zum Licht gelaufen.','Opas Stimme, warm und müde',0)],'–',
  'Das Handy, noch näher. Die Tonlinie schlägt anders aus als vorher: weich und tief. Eine kleine Motte krabbelt über das Licht.',
  '–','–','die Motte krabbelt','**alle Töne weg**, nur diese Stimme'),
 (1.60,.10,'nah',[],'–',
  'Ihr Gesicht. Es stimmt. Langsam dreht sie den Kopf zu dem Mann neben sich und rutscht dabei von ihm weg, bis an die Tür.',
  'Eine Hand löst sich vom Lenkrad.','Angst vor ihm','ihr Atem geht schneller','Herz setzt ein'),
 (.20,.50,'nah',[('opa','Das hab ich ihm erzählt. Er fragt jede Nacht.','traurig, nickt',0)],'–',
  'Opa, von ihrem Platz aus gesehen. Er hat damit gerechnet. Er nickt nur.',
  'Hände liegen im Schoß, das Papier dazwischen.','traurig, nicht verwirrt','hinter ihm ziehen Blätter am Fenster vorbei','Herz weiter'),
 (.15,.60,'halb',[('du','Wer?','kaum hörbar',0),('opa','Der in meinem Bett.','ohne sie anzusehen',-.40)],'–',
  'Durch die Frontscheibe, jetzt von seiner Seite: Opa vorn im Bild, sie dahinter am Steuer. Zwischen beiden die leere Rückbank.',
  '–','sie starr zu ihm, er schaut aufs Handy','Zweige bewegen sich vor der Laterne','nach „Bett“ **ein einziger tiefer Schlag**'),
 (.45,.45,'nah',[('du','Du hast ja Hausschuhe an.','sie begreift langsam',0)],'–',
  'Blick nach unten in den Fußraum: rot karierte Hausschuhe mit Fellrand, voller Laub.',
  '–','–','ein Blatt löst sich und fällt','tiefer Ton steigt'),
 (.25,.55,'nah',[('opa','Ich bin weggelaufen, Motte.','zärtlich',0)],'–',
  'Zuerst nur sein Handgelenk: das Heimband, **durchgeschnitten**. Darauf steht die richtige Nummer, mit einer Ziffer weniger. Dann zieht das Bild auf zu seinem Gesicht.',
  'Er hält ihr das Handgelenk hin.','liebevoll, ernst','das lose Ende des Bandes wippt','Musik wird für einen Satz warm'),
 (.90,.55,'nah',[('dop','Komm, Opa, wir fahren.','**ihre eigene Stimme**, fröhlich, weiter weg vom Telefon',0)],'–',
  '**Das Handy.** Die Tonlinie ist klein, die Stimme ist weiter hinten im Raum.',
  '–','–','Sekunden zählen','**1. Schreck:** alles weg, dann diese Stimme, darunter ein harter Schlag'),
 (.35,.50,'nah',[('du','Das ist meine Stimme.','tonlos',0)],'–',
  'Ihr Gesicht ganz nah, vom Handy beleuchtet. Sie blinzelt nicht.',
  '–','Entsetzen','Zopf hebt und senkt sich mit dem Atem','Atem, Herz schneller'),
 (.35,.55,'nah',[('opa','Jetzt brauchen sie nur noch dich.','leise, sicher',0)],'–',
  'Opa sieht sie an. Zum ersten Mal hat er Angst, aber um sie.',
  'Seine Hand kommt ins Bild und legt sich auf ihren gelben Ärmel.','Angst um sie','Laterne zittert, Licht auf seinem Gesicht','Herz bricht ab'),
 (1.90,0,'nah',[],'Gurt-Lampe HINTEN',
  '**Das Armaturenbrett:** Mitten in der Stille springt eine rote Gurt-Lampe an. Daneben steht HINTEN. **Dort sitzt niemand (H4).**',
  '–','–','Lampe blinkt','**2. Schreck:** ein heller Gurt-Ton, hart in die Stille'),
 (.40,.75,'nah',[('pfl','Hat sich erledigt. Sie sind ja schon da.','genauso freundlich wie am Anfang',0)],'ANRUF BEENDET',
  'Das Handy ein letztes Mal. Nach dem Satz springt die Anzeige um: Anruf beendet. Das Licht geht aus.',
  '–','–','Bildschirm wird dunkel','ihre Stimme, Auflegen, **nichts mehr**'),
 (3.55,1.25,'nah',[('dop','Ich hole ihn jetzt ab.','**ihre eigene Stimme**, freundlich',0)],'–',
  '**Stärkster Schreck.** Der Rückspiegel: dunkle, leere Rückbank. Die hintere Tür geht auf, das Innenlicht springt an. Jemand steigt ein: **gleicher gelber Mantel, gleicher Zopf.** Sie setzt sich, hebt den Kopf und schaut in den Spiegel. Es ist sie selbst. Sie lächelt, sagt den Satz und schießt nach vorn. Schluss in der Bewegung, kein Schwarz.',
  'Ihre Hand hält den Türrahmen, dann greifen beide Hände nach vorn.','freundlich, zu freundlich','Innenlicht, Laub weht herein','**erst nur Tür und Gurt-Ton, dann der lauteste Schlag des Films**'),
]
NAMEN = {'pfl':'PFLEGERIN','du':'DU','opa':'OPA','heim':'OPA IM HEIM','dop':'STIMME WIE DU'}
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
    g=sys.argv; z=g[g.index('--zeiten')+1] if '--zeiten' in g else os.path.join(os.path.dirname(os.path.abspath(__file__)),'k1-opa-zeiten.json')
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
    p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'k1-opa.md'); m=open(p,encoding='utf8').read()
    for name,inh in dict(TABELLE=tab,ZEICHEN=z,LAENGE=l,DIALOG=D).items():
        m=re.sub(rf'(<!--{name}-->).*?(<!--/{name}-->)',lambda x:x[1]+'\n'+'\n'.join(inh)+'\n'+x[2],m,flags=re.S)
    for h,L in H.items(): m=re.sub(rf'(<!--H{h}-->).*?(<!--/H{h}-->)',lambda x:x[1]+', '.join(L)+x[2],m)
    open(p,'w',encoding='utf8').write(m); print(l[0]); print('\n'.join(z)); print(H)
if __name__=='__main__': main()
