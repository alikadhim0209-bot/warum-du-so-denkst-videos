# Geraeusche der Folge falschrum, an Woertern festgemacht. Nach der echten Aufnahme: python3 arbeit/falschrum/src/falschrum_ton.py, dann im Ordner arbeit/falschrum/ton: mischen.py falschrum --sprache de --bild --ohne_grund
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[3]/'werkzeug'))
from wortton import Ton
T = Ton('falschrum'); an, ende, e, bett, E = T.an, T.ende, T.e, T.bett, T.E
B=an('Bisher')-.06; A=an('Abends im')-.06; RE=an('Im Restaurant')-.05; EL=an('Sogar beim')-.05; SP=an('Also spart')-.06; DW=an('Drei Wochen')-.06; LA=an('Dann kauft')-.06; AU=an('Papa schluckt')-.06; LI=an('Und er liest')-.06; NU=an('Nur')-.06; DR=an('Emil dreht')-.06; ST=an('Papa wird')-.06; WA=an('Was würdest')-.06; RU=an('Emil rutscht')-.06; MN=an('Macht'); SC=an('Ab da')-.06; GE=an('Geburtstag')-.06; AB=an('Und abends liest')-.06; WI=an('Papa Das Buch')-.06; WE=an('Weiß ich')-.08; PR=an('Profi')
# Orte
bett('grillen',0,B,-30); bett('raumton',B,A,-34); bett('grillen',A,RE,-30); bett('stadtbett',RE,EL,-22,ein=.03,aus=.05,art='cafe'); bett('gemurmel',EL,SP,-25,ein=.03,aus=.1); bett('vogelzwitschern',SP,LA,-30); bett('raumton',LA,AU,-34); bett('grillen',AU,ST-.3,-31,aus=.5); bett('grillen',RU+.4,SC,-33); bett('raumton',SC,GE,-34); bett('vogelzwitschern',GE,AB,-26); bett('grillen',AB,E,-30)
# Musik: lustig, treibend, Spannung, Loch, warm, lustig
bett('klangteppich',0,an('Und er merkt')-.1,-21,ein=.05,art='verspielt'); bett('klangteppich',B,SP,-21,ein=.05,aus=.15,art='treibend'); bett('klangteppich',SP,AU,-20,art='verspielt'); bett('klangteppich',AU,LI,-24,art='spannung'); bett('klangteppich',LI,NU,-19,ein=.05,aus=.06,art='treibend'); bett('klangteppich',DR,ST-.5,-26,aus=.9,art='ruhig')
bett('klangteppich',MN+.5,SC,-25,ein=1.2,art='ruhig'); bett('klangteppich',SC,GE,-20,art='verspielt'); bett('klangteppich',GE,AB,-23,art='ruhig'); bett('klangteppich',AB,an('falsch')-.1,-25,aus=.15,art='ruhig'); bett('klangteppich',WE,E-.2,-20,ein=.05,art='verspielt')
# 1 Buch falsch herum
e(0,'papier',-5,.5,vorn=1); e(.05,'tada',-11,.8); e(an('stimmt')+.15,'boing',-11,hoehe=.75); e(an('Papa liest')-.05,'wusch',-12); e(an('Papa liest')+.25,'papier',-7,.4); k=an('Kopf'); e(k-.02,'reel_bumm_witz',-5,1.2,vorn=1); e(an('Emil ist sieben')-.06,'wusch',-14); e(an('sieben')-.1,'knarzen',-13,.4,hoehe=1.5); e(an('Und er merkt')+.25,'ding',-8); e(an('Einziger')+.1,'grillen',-10,.4)
# 2 Ausreden
e(B,'wusch',-9); [e(B+.35+i*.24,'rascheln',-7,.16,hoehe=1+.08*i) for i in range(4)]; e(an('Ich habe')-.08,'wusch',-13); z=an('Brille vergessen'); e(z-.05,'plopp',-5); e(z+.2,'reel_falsch',-8,.7)
for q,h in ((A,1),(RE,1.12),(EL,1.26)): e(q,'wusch',-8,hoehe=h); e(q+.16,'plopp',-6,hoehe=h)
e(RE+.35,'loeffel',-9,.3); e(an('Restaurant')+.1,'reel_falsch',-11,.5); e(EL+.2,'papier',-6,.5,art='zeitung'); e(EL+.45,'stuhl',-9,.4); e(an('Elternabend')+.15,'boing',-10,hoehe=.8)
# 3 sparen, kaufen
e(SP,'wusch',-12); e(an('Emil Drei')-.02,'muenze',-3,vorn=1)
n=int((LA-DW-.1)/.13)
for i in range(n): e(DW+.03+i*.13,'muenze' if i%2 else 'klick',-8,.14,hoehe=1+.03*i)
e(LA,'tuer_auf',-10,.4); e(LA+.25,'muenzen',-5,.7); e(an('Brille',2),'kasse',-7,.7); z=an('Eine riesige'); e(z-.06,'wusch',-9); e(an('rote')-.05,'reel_richtig',-6,.9); e(an('rote'),'glitzer',-6,.7,vorn=1)
# 4 Brille auf, Drache, Hase
e(an('schluckt')+.12,'glibber',-8,.35); z=an('auf',2); e(an('Er setzt')+.1,'rascheln',-11,.4); e(z+.02,'klick',-6,vorn=1); e(z+.05,'glitzer',-10,.4); e(LI+.1,'plopp',-7,hoehe=.7); e(LI+.15,'dampf',-10,.6); e(an('gefährlichen')-.1,'donner',-7,1.2); z=an('Drachen'); e(z-.15,'zischen',-5,.7); e(z-.05,'reel_bass_einschlag',-7,.7,vorn=1)
e(NU,'papier',-5,.35); e(NU+.36,'plopp',-3,vorn=1,hoehe=.8); e(an('einen Hasen')-.05,'kauen',-6,.6); e(an('Hasen')+.1,'ding',-10,hoehe=1.3)
# 5 stiller Moment: nur das Buch, dann Stille
e(DR+.35,'papier',-9,.7); e(an('Ganz langsam')+.05,'papier',-10,.7,hoehe=.9); e(an('Ich kann')-.12,'klick',-17,hoehe=.8)
e(RU+.25,'rascheln',-9,.5); e(MN-.05,'reel_klang_klavier_a',-9,3.2); z=an('beim M'); e(z-.1,'glitzer',-8,.8); e(an('zeigen')+.1,'aufatmen',-13,.6)
# 6 Schule
e(SC,'wusch',-11); e(SC+.3,'klingeln',-11,.5); z=an('Tisch'); e(z-.1,'malen',-9,.5); z=an('Emil ist streng'); e(z-.06,'wusch',-13)
for i in range(2): e(an('streng')-.02+i*.2,'holzklotz',-5,hoehe=1.5)
e(an('Papa bekommt')+.05,'malen',-5,1.1); z=an('Stern'); e(z+.02,'stempel',-3,vorn=1); e(z+.08,'glitzer',-5,.6); e(an('Heft')-.1,'applaus',-10,.7); e(an('Heft')+.05,'tada',-8,.7)
# 7 Brief
e(GE,'wusch',-12); e(GE+.15,'kinderlachen',-11,.6); z=an('ein Zettel'); e(z-.05,'papier',-5,.5); e(an('Krumm'),'ding',-12,hoehe=.94); 
for i in range(3): e(an('drei Fehlern')+i*.17,'klick',-9,hoehe=1+.12*i)
e(an('Es ist der')-.06,'wusch',-15); e(an('Brief')+.1,'herz',-10,.7); e(an('Papa je')+.2,'aufatmen',-12,.6,hoehe=1.3); z=an('Danke Herr'); e(z-.3,'schritte',-10,.3); e(z-.02,'aufprall',-11,.3,art='dumpf'); e(z+.02,'reel_klang_uebergang_am',-12,2)
# 8 Vorlesen, falsch herum
e(AB+.1,'papier',-10,.5); e(an('Langsam',2)-.06,'papier',-9,.3); [e(an(w),'ding',-14,.25,hoehe=h) for w,h in (('Aber',1),('jedes',1.12),('Wort',1.26))]
e(WI,'wusch',-13); z=an('falsch'); e(z-.08,'boing',-9,hoehe=.8); e(WE+.1,'papier',-9,.3); e(PR+.35,'kinderlachen',-8,1.2); e(PR+1.29,'glitzer',-6,.4,vorn=1); e(PR+1.3,'ding',-6,hoehe=1.5); e(PR+1.6,'kichern',-9,.6)
T.fertig()
