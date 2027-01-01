# Geraeusche der Folge finder, an Woertern festgemacht. Nach der echten Aufnahme: python3 arbeit/finder/src/finder_ton.py, dann neue_folge.sh finder ton
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[3]/'werkzeug'))
from wortton import Ton
T = Ton('finder'); an, ende, e, bett, E = T.an, T.ende, T.e, T.bett, T.E
W,F,G,P,B,R,M,S,K,N,C = an('Und du')-.02, an('Feind')+.1, an('Gestern')-.05, an('Vorgestern')-.05, an('Und jetzt')-.05, an('Fünfhundert',2)-.05, an('Da drehst')-.05, an('Du guckst')-.02, an('Geschieht')-.08, an('Niklas sieht')-.06, an('Er kommt')-.1
X,Q = an('was er')-.05, an('Was würdest')-.1
# Betten: Regen an der Scheibe, Busbrummen
for a,b in ((0,F),(B,S),(K,N),(C,X),(Q,E)): bett('regen',a,b,-24,ein=.05,aus=.05); bett('motor',a,b,-29,ein=.05,aus=.05,art='lkw')
for a,b in ((S,K),(N,C)): bett('regen',a,b,-17,ein=.05,aus=.05); bett('wasserstrahl',a,b,-27,ein=.05,aus=.05)
bett('vogelzwitschern',G,B,-30); bett('wind',F,G,-22)
bett('klangteppich',.05,F-.25,-21,ein=.03,aus=.05,art='treibend'); bett('klangteppich',F+.3,G,-20,art='spannung'); bett('klangteppich',G,B-.05,-22,art='verspielt'); bett('klangteppich',B,an('Keiner')-.05,-22,art='spannung'); bett('klangteppich',R,M,-21,art='treibend')
bett('klangteppich',an('In schöner'),S+.3,-22,ein=.5,art='ruhig'); bett('klangteppich',an('Da steht')-.1,K,-19,ein=.3,art='traurig'); bett('klangteppich',N,an('Hast du')-.1,-21,art='traurig'); bett('klangteppich',an('Der Umschlag')-.1,an('Gibst')-.1,-20,art='spannung'); bett('klangteppich',an('Gibst'),X,-20,art='traurig'); bett('klangteppich',Q,E,-18,ein=.1,art='spannung')
# 1 Scheine, Blick hoch, Name
e(0,'papier',-2,.6,vorn=1); e(.05,'wusch',-8,.3); e(.5,'papier',-5,.5,hoehe=1.3); e(an('Euro'),'kasse',-6,1.3,vorn=1); g=an('gefunden')-.5; e(g,'wusch',-10); e(g+.25,'luftholen',-10,.6); e(W,'wusch',-10); w=an('wem'); e(w-.1,'papier',-8,.4); e(w,'einschlag',-9,.6,art='tief'); e(an('gehören'),'herz',-7,1.0)
# 2 Feind: Donner
e(F-.16,'wusch',-6,.25); e(F,'donner',0,2.2,vorn=1); e(F+.02,'einschlag',-5,.8,art='tief'); e(an('Niklas')+.1,'donner',-10,1.2,hoehe=.8)
# 3 Rueckblenden
e(G,'kamerablitz',-9); r=an('Rucksack'); e(r-.3,'rascheln',-8,.5); m=an('Mülltonne')+.02; e(m,'sturzpfeifen',-13,.35); e(m+.44,'aufprall',-1,.6,vorn=1,art='blech'); e(m+.45,'eimer',-4,.5); e(m+.46,'aufprall',-5,.4,art='dumpf'); e(m+.7,'lachen',-8,.9,art='mann',hoehe=1.5)
e(P,'kamerablitz',-9); e(an('Pausenbrot')+.05,'kauen',-5,.9); e(an('gegessen')+.2,'kauen',-4,.9,hoehe=.95); e(an('Vor deinen')-.1,'holzklotz',-11); e(an('Augen'),'schlurf',-13,.4,hoehe=.7); e(an('Ganz langsam')+.3,'kauen',-3,.9,hoehe=.7)
# 4 Umschlag vor den Fuessen
e(B,'wusch',-8); e(an('sein'),'tropfen',-9,.3); e(an('Direkt'),'herz',-7,1.1); f=an('Füßen')-.15; e(f-.05,'rascheln',-9,.3); e(f+.1,'papier',-5,.5); k=an('Keiner')-.05; e(k,'wusch',-9); e(k+.25,'stoppuhr',-12,1.3); e(an('gesehen'),'stuhl',-13,.5)
# 5 Handy
e(R,'papier',-6,.5,hoehe=1.2); e(an('Euro',2),'kasse',-8,1.0); h=an('Dein Handy'); e(h-.05,'wusch',-9,.3); e(an('seit'),'plopp',-8); e(an('seit')+.1,'glitzer',-10,.8); e(an('Riss'),'glasbruch',-9,.5,hoehe=1.4)
# 6 Umdrehen: Ansteigen, still, Klavier
u=an('um',1) if False else an('Umschlag',2)+.5; e(M,'papier',-9,.3); e(u-2.1,'reel_metall_anstieg',-5,2.1); e(u-.25,'papier',-4,.5,hoehe=.9); e(an('steht etwas'),'herz',-9,1.1); e(an('Schrift')+.1,'reel_klang_klavier_a',-3,4.0,vorn=1)
for q in ('Bitte','aufpassen'): e(an(q),'malen',-15,.5)
e(an('Großer'),'herz',-9,1.0); e(an('Mama'),'klavier',-8,.9); e(an('Mama')+.35,'tropfen',-9,.3)
# 7 Scheibe
e(S,'wusch',-7); e(S+.2,'wischer',-9,.4,hoehe=.8); e(S+.55,'wischer',-10,.4,hoehe=.95); e(S+.9,'wischer',-11,.35,hoehe=.85); k=an('kippt'); e(k-.1,'rascheln',-6,.6); z=an('Tasche')+.05
for d,l in ((.29,-3),(.45,-2),(.59,-5),(.71,-6),(.81,-7),(.91,-8)): e(z+d,'platschen',l,.6,hoehe=.9+d*.4)
e(an('Mitten')+.25,'aufprall',-10,.3,art='dumpf'); w=an('weint'); e(an('Der große'),'luftholen',-13,.5,hoehe=1.3); e(w-.1,'schluchzen',-5,.6,hoehe=1.35); e(w+.45,'schluchzen',-8,.5,hoehe=1.35)
j=an('Da kommen')
for i in range(5): e(j+i*.15,'platschen',-12,.2,hoehe=1.4)
e(an('Sie lachen'),'kinderlachen',-3,1.8,vorn=1); e(an('filmt'),'kameraverschluss',-4); e(an('filmt')+.3,'ding',-14,.4); e(an('sogar'),'kinderlachen',-8,.6,hoehe=1.1)
# 8 Freundin
e(K,'wusch',-8); e(K+.15,'stuhl',-9,.5); e(an('recht')+.05,'einschlag',-9,.6,art='tief'); e(an('Freundin'),'kichern',-9,.8,hoehe=1.2)
# 9 Niklas kommt
e(N,'wusch',-8); e(an('sieht'),'reel_bass_einschlag',-5,1.6); e(C,'wusch',-9); e(C+.05,'tuer_auf',-11,.5)
for i in range(4): e(C+.25+i*.3,'schritte',-7+i,.3,art='stein')
e(an('Hast du')-.25,'tropfen',-9,.3); e(an('vielleicht'),'tropfen',-11,.3); e(an('gesehen',2),'schluchzen',-13,.4,hoehe=1.35)
i=an('ist hinter')-.05; e(an('Der Umschlag')-.1,'papier',-7,.4); e(i-.2,'wusch',-8,.3); e(i,'rascheln',-8,.4); e(i+.3,'wusch',-11,.3); e(an('deinem'),'herz',-5,1.3)
# 10 zwei Griffe
g=an('Gibst'); e(g+.04,'kette',-7,.5); e(g+.06,'holzklotz',-8); e(an('zurück'),'klingeln',-15,.4); e(an('so')+.0,'seufzer',-14,.5,hoehe=1.3); o=an('Oder')-.1; e(o,'kette',-7,.5,hoehe=1.1); e(o+.02,'holzklotz',-8,hoehe=1.2); e(X,'kamerablitz',-7); e(X+.1,'lachen',-7,1.0,art='mann',hoehe=1.5); e(an('angetan')+.3,'aufprall',-6,.5,art='blech')
e(Q-.02,'reel_klang_uebergang_am',-6,3.2); e(Q+.1,'herz',-6,1.2); m=an('machen'); e(m-.05,'wusch',-10,.3)
for n in range(4): e(m+.35+n*.667,'ding',-9-n%2,.4,hoehe=1.2)
e(E-.9,'herz',-4,.9)
T.fertig()
