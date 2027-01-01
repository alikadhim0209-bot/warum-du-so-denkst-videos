# Geraeusche der Folge versteck, an Woertern festgemacht. Nach der echten Aufnahme: python3 arbeit/versteck/src/versteck_ton.py, dann cd arbeit/versteck/ton; python3 mischen.py versteck --sprache de --bild --ohne_grund
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[3]/'werkzeug'))
from wortton import Ton
T = Ton('versteck'); an, ende, e, bett, E = T.an, T.ende, T.e, T.bett, T.E
def schnarch(t, l=-9):  # kein Schnarchklang in der Sammlung: sehr tiefes Brummen ein, Seufzer aus
    e(t, 'oma_hm', l, .55, hoehe=.5); e(t+.55, 'aufatmen', l-7, .5, hoehe=.7)
RU, RO, SU, NI, PO = an('Schau genau')-.06, an('Romy will')-.06, an('Er guckt')-.06, an('Nichts')-.06, an('Dann kommt')-.06
ST = an('Es ist still')-.06
SP, SE, HE, LI, WE, JE, UP, BE, UN, F1, F2, EN = an('Der schnüffelt')-.06, an('Und setzt')-.06, an('Papa hebt')-.06, an('Da liegt')-.06, an('Papa weint')-.06, an('„Jetzt zähle')-.06, an('Und Papa')-.06, an('sofort')+.3, an('Und', 4)-.06, an('Fuß')-.06, an('Er war')-.02, ende('Bild')+.28
# Untergrund: ab "Viel zu still" bis zum Schrank wirklich Stille
bett('raumton',0,ST+.5,-36); bett('raumton',SU,E,-36)
bett('klangteppich',0,RU,-18,ein=.05,art='treibend'); bett('klangteppich',RU,RO,-22,art='spannung'); bett('klangteppich',RO,an('Drei')+.3,-20,art='verspielt',aus=.5)
bett('klangteppich',SU,NI-.05,-18,ein=.05,aus=.15,art='treibend'); bett('klangteppich',an('Mama sucht')-.06,PO-.1,-19,ein=.1,art='verspielt'); bett('klangteppich',PO,SP,-22,ein=.3,art='traurig'); bett('klangteppich',SP,HE-.6,-21,art='spannung',aus=.3)
bett('klangteppich',LI,WE-.2,-21,art='verspielt',aus=.3); bett('klangteppich',WE,JE,-24,ein=.3,art='ruhig'); bett('klangteppich',JE,E-.2,-19,ein=.1,art='verspielt')
# 1 Papa reisst Kissen hoch, die Zahl rast
e(0,'rascheln',-3,.5,vorn=1); e(0,'schreck',-7); e(.02,'wusch',-6); e(.15,'wind',-16,.9)
for i in range(3): e(.04+i*.16,'schritte',-7,.14)
for i in range(11): e(.1+i*.09,'klick',-12+.3*i,hoehe=.8+.05*i)
e(an('tausend')-.02,'stempel',-6); e(an('tausend')+.15,'rascheln',-5,.4); e(1.5,'wusch',-11); e(an('danach')+.45,'luftholen',-10,.5); e(an('weg!')-.03,'einschlag',-9,.6,art='tief')
# 2 Schau genau hin
e(RU,'wusch',-13); e(RU+.9,'holzklotz',-15,hoehe=1.9); e(RU+2.0,'holzklotz',-15,hoehe=1.9); e(an('Vielleicht'),'oma_hm',-15,.5,hoehe=.62); e(an('findest')+.02,'glitzer',-15,.6)
# 3 Romy, Papa
for i in range(4): e(RO+.05+i*.42,'boing',-15,.2,hoehe=1.3)
e(an('Verstecken'),'kichern',-8,.8); e(an('schlafen')-.35,'luftholen',-7,.7,hoehe=.75); e(an('Ich',1)-.05,'wusch',-14); e(an('tausend',2),'kinderlachen',-10,.7); e(an('Schlau'),'ding',-10,hoehe=1.3); e(an('oder?')+.02,'reel_bumm_witz',-12,.8)
# 4 Zaehlen, einschlafen
for i,z in enumerate(['Eins','Zwei','Drei']): e(an(z)-.02,'abstellen',-7,hoehe=1.15-.12*i)
e(an('Schnarch')-.06,'aufprall',-7,.4,art='dumpf'); e(an('Schnarch')+.0,'knarzen',-8,.4); e(an('Schnarch')+.14,'seufzer',-9,.7,hoehe=1.5); schnarch(an('Schnarch')+.3,-7)
# 5 Eine Stunde spaeter
schnarch(an('Eine Stunde')-.02,-8); e(an('wacht')-.04,'plopp',-3,hoehe=1.3,vorn=1); e(an('wacht')+.08,'knarzen',-8,.3); e(an('wacht')+.15,'luftholen',-9,.4)
# 6 Suche
e(SU,'tuer_auf',-5,.4,vorn=1)
for i in range(9): e(SU+.3+i*.09,['holzklotz','aufprall','rascheln'][i%3],-7+(i%2)*2,.25,hoehe=.8+.08*(i*5%7),**({'art':'dumpf'} if i%3==1 else {}))
e(SU+.45,'eimer',-8,.4); z=an('Unter')-.06; e(z,'wusch',-10); e(an('Bett',1),'glibber',-7,.5); e(an('Bett',1)+.05,'schreck',-9); z=an('In die')-.06; e(z,'wusch',-10); e(z+.15,'metall',-9,.6,hoehe=.6); e(an('Waschmaschine')+.1,'eimer',-12,.4,hoehe=.7)
z=an('Du hast',1)-.05; e(z,'schritte',-8,.3); e(an('Komm')-.03,'wusch',-13); e(NI+.05,'grillen',-12,.62); e(NI+.15,'holzklotz',-14,hoehe=1.9)
z=an('Mama')-.06; e(z,'schalter',-5); e(z+.35,'tropfen',-8,.5); e(an('Keller')+.02,'oma_schreck',-12,.4,hoehe=1.3); z=an('Oma')-.06; e(z,'tuer_auf',-8,.3); e(z+.3,'glasbruch',-17,.2); e(z+.15,'rascheln',-7,.5); e(an('Kühlschrank')+.15,'lachen',-9,.6,art='oma'); z=an('Der Nachbar')-.06; e(z,'wind',-8,1.9); e(an('sucht',3),'klick',-7); e(an('Dach')-.05,'knirschen',-10,.3)
# 7 Polizei, Hund
e(PO-.05,'sirene',-15,1.2); e(PO+.25,'funkgeraet',-11,.7); e(PO+.5,'schluchzen',-9,.8,hoehe=.8); z=an('Mit Spürhund')-.06; e(z,'wusch',-12); e(z+.3,'kette',-9,.3); e(z+.35,'hund',-11,n=1,hoehe=.8)
for i in range(12): e(SP+.05+i*.17,'luftholen',-9+(i%2)*-3,.12,hoehe=1.7); e(SP+.1+i*.17,'schritte',-15,.1,hoehe=1.6)
for i in range(3): e(SE+.03+i*.17,'luftholen',-10,.12,hoehe=1.7)
e(an('setzt')+.25,'aufprall',-12,.25,art='dumpf'); e(ende('Sofa',1)-.04,'hund',-2,n=1,vorn=1,hoehe=.85)
# 8 Polster hoch
ho=an('hoch')-.1; e(ho-1.35,'reel_metall_anstieg',-8,1.35); e(ho,'reel_bass_einschlag',-5,.9,vorn=1); e(ho,'knarzen',-5,.5); e(ho+.05,'wusch',-7)
e(LI,'glitzer',-8,1); e(an('Im Sofa')-.05,'papier',-8,.4); e(an('Keksen')-.03,'kauen',-3,.8,vorn=1); z=an('geschnarcht')-.05; e(z,'boing',-9,hoehe=.8); e(z+.5,'oma_hm',-14,.4,hoehe=.55); e(an('Eine Stunde',2)-.03,'stempel',-5); e(ende('Stunde',2)+.02,'reel_falsch',-13,.5)
# 9 Umarmung
e(WE,'reel_klang_klavier_a',-8,3.4); e(WE+.15,'rascheln',-10,.5); e(an('weint')+.05,'schluchzen',-7,.8,hoehe=.85); e(an('lacht'),'lachen',-8,.9,art='mann'); e(an('lacht')+.35,'kinderlachen',-10,1); e(an('Beides')+.1,'aufatmen',-9,.7)
# 10 Romy zaehlt
e(JE,'wusch',-12)
for i in range(5): e(an('ich',2)+.28+i*.28,'klick',-9,hoehe=1+.06*i)
z=an('Million')-.04
for i in range(6): e(z-.48+i*.08,'klick',-9,hoehe=1+.1*i)
e(z,'tada',-7,1); e(z+.1,'kichern',-10,.7)
for i in range(11): e(UP+.02+i*.19,'schritte',-7+.2*i,.13,hoehe=1.1)
e(BE-.02,'aufprall',-3,.5,vorn=1,art='dumpf'); e(BE+.02,'knarzen',-7,.5); e(BE+.12,'rascheln',-6,.5); e(an('Bett',2)+.1,'aufatmen',-9,.6)
# 11 Aufloesung: drei Kreise
e(UN,'wusch',-13); e(UN+.62,'ding',-9,.4,hoehe=1.5); m=(F2+EN)/2
for i,z in enumerate([F1,F2,m]): e(z,'kameraverschluss',-7); e(z+.13,'malen',-6,.3); e(z+.38,'ding',-7,.5,hoehe=1+.12*i)
schnarch(F2+.15,-14); e(EN,'wusch',-12); e(EN+.1,'kinderlachen',-7,1.1); schnarch(EN+.15,-12); e(EN+.95,'plopp',-8,hoehe=1.4)
T.fertig()
