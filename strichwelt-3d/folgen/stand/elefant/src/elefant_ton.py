# Geraeusche der Folge elefant, an Woertern festgemacht. Nach der echten Aufnahme: python3 arbeit/elefant/src/elefant_ton.py, dann cd arbeit/elefant/ton; python3 mischen.py elefant --sprache de --bild --ohne_grund
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[3]/'werkzeug'))
from wortton import Ton
T = Ton('elefant'); an, ende, e, bett, E = T.an, T.ende, T.e, T.bett, T.E
def tritt(t, l=0, d=1):  # schwerer Schritt: drei Schichten
    e(t,'aufprall',-4+l,.6*d,vorn=1,art='dumpf',hoehe=.7); e(t,'einschlag',-7+l,.9*d,art='tief'); e(t+.03,'donner',-17+l,.8*d,hoehe=.7)
PA,DA,AL,FI,N2,SC,DR,N3 = an('Papa')-.06, an('Dabei')-.08, an('Alles')-.08, an('Finn',2)-.07, an('Nein',2)-.07, an('Finn',3)-.07, an('Drei')-.07, an('Nein',3)-.07
EI,GE,IC,N5 = an('Lotte',2)-.07, an('Dann')-.07, an('Ich')-.07, an('Nein',5)-.07
KR,N6,GI,WI,N7,N8,N9 = an('Ein Krokodil')-.07, an('Nein',6)-.07, an('Eine')-.07, an('Wir')-.06, an('Nein',7)-.07, an('Nein',8)-.06, an('Nein',9)-.06
KA,PI,AM,NA,SP,JA,J2,ZW = an('Jeden')-.07, an('Er')-.07, an('Am')-.07, an('Na')-.07, an('ein kleiner Hund')-.07, an('Ja')-.07, an('Ja',2)-.07, an('Er kauft')-.07
FM,LO,DU,EN = an('Finns')-.07, an('Lotte',4)-.07, an('Du musst')-.05, an('Ende')-.07
B = [an('Fast')+.42, an('bebt')+.02, an('Boden')+.1, an('Tassen')-.05, an('klirren')+.05]; TT = an('Die Tassen')-.07; HA = an('Vor')-.28; TU = an('steht')-.25; GR = an('Graues')-.1; GS = an('Großes'); OM = an('Lotte hat')-.07; UM = an('sagt Oma')-.05; IK = an('ich kann')-.05; SS = ende('sagen')+.02; FE = ende('sagen')+.86
# Betten: ab dem Beben ist Stille, nach der Tuer Voegel
bett('klangteppich',0,PA-.02,-19,ein=.03,aus=.05,art='treibend'); bett('klangteppich',PA+.35,AL,-22,ein=.2,art='verspielt'); bett('klangteppich',AL,SC,-21,art='verspielt'); bett('klangteppich',SC,EI-.1,-21,ein=.05,art='treibend'); bett('klangteppich',EI,N5,-22,ein=.2,aus=.05,art='ruhig')
bett('klangteppich',KR,GI,-21,art='verspielt'); bett('klangteppich',GI,N7,-21,art='verspielt'); bett('klangteppich',KA,PI,-20,ein=.05,art='treibend'); bett('klangteppich',PI,AM,-22,art='spannung'); bett('klangteppich',AM,JA-.05,-22,ein=.3,aus=.1,art='traurig')
bett('klangteppich',JA,FM,-17,ein=.03,aus=.1,art='treibend'); bett('klangteppich',LO,EN,-21,art='verspielt'); bett('klangteppich',EN,B[0]-.12,-21,aus=.04,art='ruhig'); bett('vogelzwitschern',ZW,EN,-29); bett('vogelzwitschern',TU+.3,FE,-30); bett('klangteppich',OM,SS,-22,art='verspielt',aus=.1); bett('raumton',AL,EI,-36)
# 1 Vorstellung: Wand bricht
e(0,'holzbruch',-3,1.0,vorn=1); e(0,'einschlag',-4,1.5); e(.12,'stein',-9,1.2); e(.35,'wischer',-9,.4,hoehe=.8); e(.55,'kinderlachen',-9,1.3); e(1.2,'wischer',-12,.4,hoehe=.7); e(1.75,'knarzen',-10,.6)
e(PA-.5,'reel_klang_anstieg_am',-14,.5); e(PA,'plopp',-1,vorn=1,hoehe=.8); e(PA+.03,'glitzer',-9,.8); e(an('hundertsten'),'seufzer',-10,1.0); e(an('Nein')-.05,'stempel',-8)
# 2 Plan
e(DA,'papier',-10,.4); e(an('gar')-.02,'papier',-4,.4,vorn=1); e(an('gar')+.12,'rascheln',-7,.4); e(an('Elefanten',2)+.03,'wusch',-9,.4); e(an('Elefanten',2)+.7,'abstellen',-10); e(an('du')-.03,'ding',-8,.7); e(an('rein')+.05,'kichern',-8,.7)
# 3 Finn
for i in range(4): e(AL+.12+i*.39,'aufprall',-11,.18,art='dumpf',hoehe=1.5)
e(FI,'wusch',-13); e(FI+.1,'papier',-7,.4); e(an('Hund')+.02,'hund',-8,hoehe=1.3); e(N2,'stempel',-4,vorn=1); e(N2+.02,'reel_falsch',-11,.6)
# 4 Geschrei
for i in range(3): e(SC+.08+i*.33,'aufprall',-9,.2,art='dumpf',hoehe=1.3); e(SC+.1+i*.33,'glasbruch',-20,.1,hoehe=1.6)
e(SC+.05,'schluchzen',-8,.6,hoehe=1.5); e(DR,'stoppuhr',-6,N3-DR,hoehe=2); e(DR+.15,'papier:zeitung',-8,.8); e(DR+.6,'wusch',-13,.5); e(N3,'schluchzen',-9,.6,hoehe=1.5,seed=1) ; e(N3+.5,'papier',-9,.4,seed=1); e(an('Nein',4),'stempel',-9)
# 5 Eis, zu Papa
e(EI+.1,'lecken',-9,.7); e(EI+.85,'kichern',-13,.5)
for i in range(4): e(GE+.05+i*.3,'schritte',-8,hoehe=1.3)
e(IC,'glitzer',-9,.9); e(an('Elefanten',3)+.05,'ding',-10,.6,hoehe=1.2); e(N5,'schreck',-3,vorn=1); e(N5+.02,'papier:zeitung',-7,.5); e(N5+.03,'boing',-12)
# 6 Krokodil, Giraffe, dreimal Nein
e(KR,'reel_bumm_witz',-9,1.0); e(KR+.1,'platschen',-7,.8); e(an('Nur'),'platschen',-11,.5,seed=1)
for i in range(4): e(KR+.55+i*.42,'schnappen',-7)
e(an('Badewanne'),'wischer',-9,.3,hoehe=1.5); e(N6,'schreck',-4,vorn=1); e(N6+.1,'schnappen',-5)
z=an('Giraffe')-.12; e(z-.02,'holzbruch',-2,.8,vorn=1); e(z+.05,'boing',-8)
for i in range(5): e(z+.35+i*.14,'stein:hart',-11,.2,hoehe=1.3+.1*i)
e(WI,'wusch',-13); e(an('Loch'),'kauen',-8,.8); e(an('Dach')+.05,'stein:hart',-9,.2,hoehe=1.5)
for i,q in enumerate([N7,N8,N9]): e(q,'aufprall',-5+i,.4,vorn=1,art='dumpf',hoehe=1.1-.1*i); e(q,'schreck',-9+i,hoehe=1+.08*i)
# 7 Kalender
d=(PI-KA-.1)/7
for i in range(7): e(KA+i*d,'stempel',-7+.4*i,hoehe=.9+.06*i); e(KA+i*d+.03,'malen',-13,.25)
e(an('mehr')+.02,'seufzer',-9,.8,hoehe=.9)
# 8 Pinguine
z=an('träumt')-.05; e(z,'knarzen',-7,.5); e(z+.1,'dampf',-13,1.0); e(an('Pinguinen')-.02,'schreck',-8); e(an('Pinguinen')+.05,'plopp',-9,hoehe=1.3); z=an('Kühlschrank')-.05
for i in range(5): e(z+i*.15,'schirm',-11,.13,hoehe=1.5)
e(z,'boing',-10,.5,hoehe=1.3)
# 9 Seufzer, Spiegel
e(an('seufzt')-.05,'luftholen',-10,.7,hoehe=1.2); e(an('tief')-.05,'aufatmen',-7,.8,hoehe=1.35); e(NA+.05,'glitzer',-9,1.1); e(SP,'wusch',-13); e(SP+.5,'knarzen',-9,.3,hoehe=1.5); e(an('Hund',2)+.02,'ding',-7,.8,hoehe=1.4)
# 10 Jubel
e(JA,'tada',-5,1.3,vorn=1); e(JA+.1,'applaus',-15,1.2)
for i in range(3): e(JA+.43+i*.42,'aufprall',-9,.25,art='dumpf')
e(J2,'rascheln',-9,.4); e(J2+.12,'aufprall',-9,.3,art='dumpf'); e(an('Bitte'),'schluchzen',-10,.4); e(an('Ein Hund')+.05,'kichern',-9,.6); e(ZW,'hund',-7,hoehe=1.35); e(an('kauft')+.1,'kasse',-9,.7); e(an('zwei'),'hund',-5,hoehe=1.5,n=2)
# 11 Finn, der Rat
e(FM,'oma_schreck',-9,hoehe=1.2); e(FM+.35,'sturzpfeifen',-11,.8,hoehe=.8); e(FM+1.3,'platschen',-3,.4,vorn=1,art='kuchen'); z=an('zwinkert'); e(z+.02,'ding',-7,.6,hoehe=1.5); e(z+.06,'glitzer',-12,.5); e(an('größer')-.03,'reel_richtig',-8,.9); e(an('anfangen')+.1,'kichern',-10,.5)
# 12 Beben: Musik weg, schwere Schritte
e(EN+.1,'schlurf',-8,.8); e(EN+.7,'aufatmen',-10,.7)
for i,q in enumerate(B): tritt(q,-5+1.3*i,[1,1,.8,.6,.25][i])
e(B[1]+.05,'tropfen',-9,.5); e(B[2]+.05,'tropfen',-9,.5,seed=1)
for i in range(6): e(B[3]+.03+i*.1,'glasbruch',-10-.5*i,.11,hoehe=1.3+.12*(i%4))
e(B[3]+.05,'knarzen',-9,.5); e(B[4]+.05,'knarzen',-10,.15,hoehe=.8); tritt(HA+.42,1,.5)  # davor echte Stille, das Haus steht im Schatten
# 13 Tuer, Oma, Kamera hoch
e(TU+.06,'tuer_auf',-3,vorn=1); e(TU+.15,'knarzen',-7,.6,hoehe=.8); e(an('Oma')+.02,'reel_bumm_witz',-9,1.0); e(an('hinter'),'kette',-11,.5); e(GS-1.95,'reel_metall_anstieg',-6,1.85); e(GS,'reel_bass_einschlag',-2,1.3,vorn=1); tritt(GS,0); e(GS+.25,'schirm',-8,.6,hoehe=.6)
e(OM,'wusch',-13); e(OM+.35,'lachen:oma',-12,.9); e(OM+.9,'glibber',-13,.3)
# 14 Papa faellt
e(UM+.05,'schreck',-9,hoehe=.9); e(UM+.2,'sturzpfeifen',-10,.45); e(UM+.7,'aufprall',-1,.8,vorn=1,art='dumpf'); e(UM+.7,'holzklotz',-3,hoehe=.6); e(UM+.72,'einschlag',-9,.5,art='tief'); e(IK+.1,'rascheln',-7,.8); e(an('doch'),'hund',-9,hoehe=1.5); e(IK+1.0,'schirm',-11,.4)
e(SS,'oma_schreck',-4,vorn=1,hoehe=1.35)
e(FE,'tada',-7,1.0); e(FE+.05,'boing',-11,.5,hoehe=.7); e(FE+.42,'ding',-7,.6,hoehe=1.3); tritt(FE+.02,-8)
T.fertig()
