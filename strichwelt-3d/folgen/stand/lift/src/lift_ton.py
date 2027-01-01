# Geraeusche der Folge lift, an Woertern festgemacht. Nach der echten Aufnahme neu laufen lassen, dann (cd arbeit/lift/ton; python3 mischen.py lift --sprache de --bild --ohne_grund)
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[3]/'werkzeug'))
from wortton import Ton
T = Ton('lift'); an, ende, e, bett, E = T.an, T.ende, T.e, T.bett, T.E
def klimper(t, l, d=.55, h=1.15): e(t,'muenzen',l,d,hoehe=h); e(t+.02,'kette',l-5,d,hoehe=1.5)
AUS = an('Heute')-.06; WI = an('Mama winkt')-.06; NO = an('Nö'); STILL = ende('Nö')+.03; PF = an('Sie winkt nicht')-.06; WU = an('Würdest')-.06; R = an('Rums'); SCH = ende('Aufzug')-.14; DU = an('Licht aus')-.06; DI = an('Der Direktor drückt')-.06; HA = an('Der Hausmeister')-.06; TE = an('Der Techniker')-.06; KL = an('Da klimpert')-.06; M = an('Mama',4)-.05; DR = an('dreht'); AU = an('Die Tür geht')-.06; AT = an('Der Direktor atmet')-.06; AP = an('Alle klatschen')-.06; LE = an('Levin guckt')-.06; MA = an('Mama',5); MO = an('Dann nimmt')+.64; RU = an('Ich hab')-.06; C1 = an('Chefin'); C2 = an('Chefin',2)
# Betten
bett('klangteppich',0,an('Dabei')-.06,-20,ein=.03,art='treibend'); bett('gemurmel',0,an('Dabei')-.06,-27); bett('klangteppich',an('Dabei')-.06,WI,-21,art='verspielt'); bett('vogelzwitschern',AUS,WI,-25); bett('klangteppich',WI,STILL,-22,ein=.05,aus=.03,art='ruhig')
bett('klangteppich',PF+.1,SCH,-20,ein=.3,aus=.05,art='traurig'); bett('klangteppich',R+.9,KL-.1,-20,ein=.3,aus=.1,art='spannung'); bett('raumton',DU,DI,-27); bett('vogelzwitschern',HA,TE,-23); bett('wind',HA,TE,-20); bett('autobahnbett',TE,KL-.1,-18)
bett('klangteppich',M,AU,-19,ein=.03,art='treibend'); bett('klangteppich',AU,LE,-22,art='ruhig'); bett('klangteppich',LE,MO,-24,ein=.3,art='ruhig'); bett('klangteppich',MO,E-.05,-18,ein=.05,aus=.15,art='treibend')
# 1 Mama auf dem Mopp
e(0,'wusch',-4,.9,vorn=1); e(.03,'wischer',-6); e(.02,'kinderlachen',-5,2.3); klimper(.35,-9); e(.75,'rad_rollt',-10,1.6); e(1.1,'glibber',-11,.4); e(1.95,'wusch',-10,.5); e(an('Und nur')-.06,'einschlag',-9,.5,art='tief'); e(an('weiß')+.1,'boing',-12,hoehe=.7); e(an('Das')-.06,'wischer',-8,hoehe=.9); klimper(an('Das')+.3,-9,.45); e(an('Mama'),'ding',-9,hoehe=.8)
# 2 Chefin
e(an('Dabei')-.06,'wusch',-11); e(an('allen'),'menge_erschrickt',-13,.8); e(an('sie ist hier')-.08,'glitzer',-9,1.0); e(C1-.05,'tada',-6,1.0); e(C1-.02,'plopp',-7)
# 3 Ausflug
e(AUS,'wusch',-9); e(AUS+.1,'kinderlachen',-9,1.1); e(an('Ins')-.05,'wind',-9,1.7); e(an('höchste'),'sturzpfeifen',-15,.8,hoehe=.6); e(an('Ganz')-.06,'reel_kamerablitz',-11); e(an('Eis')-.05,'reel_richtig',-8)
# 4 Winken, Noe, Stille
e(WI,'wischer',-12); klimper(WI+.12,-9); e(WI+.15,'rascheln',-11,.5); e(an('Kennst')-.1,'plopp',-9); e(NO-.03,'einschlag',-4,.55,vorn=1,art='tief')
klimper(an('gehört')-.15,-17,.3,.9); e(an('mehr')-.1,'tropfen',-4); e(an('mehr')+.25,'tropfen',-12,hoehe=.8)
# 5 Einsteigen
e(WU+.5,'seufzer',-13,.6); e(an('Levin steigt')-.06,'schritte',-8,art='stein'); e(an('Levin steigt')+.25,'schritte',-8,art='stein'); e(an('Levin steigt')+.55,'schritte',-9,art='stein'); e(an('in',1)+.1,'ding',-8,hoehe=1.2); e(an('den')-.05,'rad_rollt',-8,.7); e(SCH-.12,'abstellen',-5)
e(R-.85,'reel_metall_anstieg',-5,.8)
e(R,'einschlag',0,.9,vorn=1); e(R,'einschlag',-1,.9,vorn=1,art='tief'); e(R+.03,'metall',-4,.8); e(R+.12,'menge_erschrickt',-5,1.0); e(R+.3,'zischen',-13,.4); e(an('Zwischen')+.1,'knarzen',-7); e(an('neun')-.03,'ding',-7,hoehe=.9); e(an('zehn')-.03,'ding',-7,hoehe=1.1); e(an('bleibt'),'knarzen',-9,hoehe=.8); e(an('stehen')-.05,'kette',-9,.5)
e(an('aus')+.02,'schalter',-2,vorn=1); e(an('aus')+.05,'einschlag',-9,.5,art='tief')
for i in range(6): e(an('Zwölf')-.5+i*.16,'plopp',-12+i*.4,.2,hoehe=.9+i*.12)
e(an('Und ein Lehrer')-.06,'klick',-7); e(an('Und ein Lehrer')+.1,'glibber',-12,.6,art='druck'); e(an('Höhenangst')-.25,'luftholen',-7,.6); e(an('Höhenangst')+.25,'schreck',-10,hoehe=1.3)
# 6 Direktor, Strand, Stau
t=DI
while t<an('Nichts')-.1: e(t,'klick',-7); e(t+.07,'schalter',-10); t+=1/6
e(an('Knöpfe')+.1,'zischen',-9,.9); e(an('Nichts')-.02,'reel_falsch',-5)
e(HA,'wusch',-9); e(HA+.08,'platschen',-13,.9); 
for d in (.15,.55,.95,1.35): e(HA+d,'vibriert',-9,.3)
e(an('Urlaub')-.02,'schlurf',-8,.5); e(TE,'wusch',-10); e(TE+.12,'hupe',-6,.35); e(TE+.75,'hupe',-8,.3,hoehe=1.25); e(an('Stau')-.05,'hupe',-5,.45,hoehe=.8)
# 7 Schluessel: erst nur Schatten und Klang
for d,l in ((.1,-8),(.5,-6),(.9,-4)): klimper(KL+d,l,.38)
klimper(an('Ein Schlüsselbund')-.04,-2,.8,1.0); e(an('Schlüsselbund')-.05,'ding',-8,hoehe=1.3); klimper(an('Groß'),-5,.5); e(an('Fußball')-.03,'boing',-9,hoehe=.8)
e(M-.02,'reel_bass_einschlag',-5,1.8); e(M,'tada',-5,1.5); e(M+.02,'wind',-11,2.2); klimper(M+.2,-7); klimper(an('jeden')-.1,-4,.6); e(an('Schlüssel')-.03,'glitzer',-10,.8)
e(DR-.3,'metall',-10,.3,hoehe=1.5); e(DR,'schalter',-2,vorn=1); e(DR+.3,'klick',-3,vorn=1); klimper(DR+.02,-7,.5); e(an('einmal')+.05,'ding',-6)
e(AU,'tuer_auf',-4); e(AU+.1,'rad_rollt',-8,.9); e(AU+.15,'glitzer',-9,1.3); e(an('an')-.05,'schalter',-5); e(an('an')+.02,'kinderlachen',-6,.9)
# 8 Dank
e(AT+.45,'aufatmen',-4); e(an('Ohne diese')+.1,'rascheln',-8,.6); e(an('gar')-.05,'einschlag',-9,.5,art='tief'); e(AP,'applaus',-3,1.7); e(AP+.05,'kinderlachen',-10,1.1); e(an('Wer')-.1,'plopp',-11)
# 9 Meine Mama
e(an('laut')-.1,'luftholen',-9,.5); e(an('meine',1)-.05,'reel_klang_klavier_a',-5); e(MA-.05,'schritte',-7,art='stein'); e(MA+.13,'schritte',-7,art='stein'); e(MA+.33,'rascheln',-6,.6); e(MA+.75,'schluchzen',-15,.5)
# 10 zusammen
klimper(MO+.02,-10,.4); e(an('Wischmopp')+.0,'holzklotz',-7); e(RU,'wusch',-4,.9); e(RU+.03,'wischer',-7); e(RU+.1,'rad_rollt',-9,1.6); e(RU+.2,'applaus',-12,2.0); klimper(RU+.5,-9); e(C2-.3,'wusch',-11,.3); e(C2,'plopp',-3); e(C2+.05,'tada',-5,1.5); e(C2+.35,'kinderlachen',-6,1.7); klimper(C2+1.0,-8,.7); e(E-.5,'ding',-9,hoehe=1.5)
T.fertig()
