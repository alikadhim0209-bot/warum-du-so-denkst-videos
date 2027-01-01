# Geraeusche der Folge fallen, an Woertern festgemacht. Nach der echten Aufnahme: python3 arbeit/fallen/src/fallen_ton.py, dann cd arbeit/fallen/ton; python3 mischen.py fallen --sprache de --bild --ohne_grund
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[3]/'werkzeug'))
from wortton import Ton
T = Ton('fallen'); an, ende, e, bett, E = T.an, T.ende, T.e, T.bett, T.E
def piep(a, d, l=-13):  # Zensur-Ton: erster Ton der Tuerklingel, in einer Hoehe rund 1000 Hz, Koerner im 1-ms-Raster
    for i in range(max(1, round(d/.06))): e(round(a,3)+i*.06, 'tuerklingel', l, .2, hoehe=1.3, seed=0)
S2,S3,S4,S6 = an('Wie teuer')-.08, an('Im Regal')-.08, an('Fahrrad')-.8, an('Na gut')-.08
F1,F2,F3,Z,SO,VE,KO,TR,SL,DU,MA,SC = an('Die Fernbedienung')-.08, an('Der Autoschlüssel')-.08, an('Das Glas wird')-.08, an('Das Glas wird')-.08, an('Sonntag')-.08, an('Theo legt')-.08, an('Papa kommt',2)-.08, an('Und dann')-.08, an('Socken')-.1, an('Du hast')-.06, an('Da kommt')-.08, an('Am Montag')-.08
LI, re = an('Er guckt')-.06, ende('rechts'); dr = an('drauf')+.04; pp = an('Piiiep')
# Untergrund: vor dem Tritt ist wirklich Stille
bett('raumton',0,LI,-35); bett('raumton',dr+.4,MA,-35); bett('vogelzwitschern',SC,E,-27)
bett('klangteppich',0,an('Falle')+.7,-20,ein=.05,art='verspielt'); bett('klangteppich',an('Falle')+.7,S3,-25,art='verspielt'); bett('klangteppich',S3,S6,-22,art='verspielt'); bett('klangteppich',S6,F1,-22,art='spannung'); bett('klangteppich',F1,SO-.1,-18,ein=.05,aus=.1,art='treibend'); bett('klangteppich',SO,VE,-24,art='spannung'); bett('klangteppich',VE,KO,-22,art='verspielt',aus=.3); bett('klangteppich',KO,LI,-27,art='spannung',aus=.4)
bett('klangteppich',an('Da sieht')-.1,an('dicke')-.3,-20,ein=.05,aus=.15,art='verspielt'); bett('klangteppich',an('Seit drei'),MA-.1,-21,ein=.3,art='ruhig'); bett('klangteppich',MA,an('Ohne'),-22,art='verspielt',aus=.15); bett('klangteppich',SC,E-.3,-18,ein=.05,art='verspielt')
# 1 Theo schiebt den Stein
e(0,'tada',-9,.9); e(.05,'holzklotz',-5,hoehe=1.3); e(.2,'rascheln',-9,.5); e(.75,'holzklotz',-7,hoehe=1.5); e(an('Papa')-.05,'schritte',-7); e(an('Papa')+.45,'schritte',-7); e(an('Euro')-.02,'kasse',-7,.7); e(an('Sohn')-.1,'wusch',-12); e(an('Sohn')+.2,'kichern',-9,.6); e(an('gerade')-.1,'reel_klang_anstieg_am',-12,.7); z=an('Falle'); e(z+.05,'reel_falsch',-7,.8,vorn=1)
# 2 Frage, Regal, Hammer
e(S2,'wusch',-13); e(an('teuer'),'muenze',-7); e(an('Hause')+.05,'kichern',-11,.6); e(S3,'wusch',-13); e(an('Glas')-.05,'abstellen',-6)
for i in range(3): e(S3+.3+i*.33,'hammer',-7)
p=an('Piep'); e(p-.12,'hammer',-2,vorn=1); piep(p,.42); e(p+.05,'schreck',-9); e(an('Ein Euro',1)-.02,'muenze',-4); e(an('Euro',2)+.05,'muenzen',-7,.4)
p=an('Piep',2); e(p-.1,'aufprall',-4,.5,vorn=1,art='dumpf'); piep(p,.3); piep(an('Piep',3),.4); z=an('Zwei Euro'); e(z-.06,'wusch',-13); e(z+.05,'muenze',-4); e(z+.36,'muenze',-4,hoehe=1.1); e(z+.45,'kasse',-9,.5)
# 3 Das rote Rad
z=an('Fahrrad'); e(z-.8,'wusch',-12); e(an('rotes')-.05,'glitzer',-8,.9); e(an('rotes')+.1,'klingeln',-10,f=1200,n=2); z=an('Zweihundert'); e(z-.03,'stempel',-3,vorn=1); e(z+.02,'einschlag',-8,.6,art='tief'); e(an('Zweihundert Euro')+.7,'kasse',-9,.5)
e(an('selbst')-.9,'wusch',-13); e(an('verdienen')+.05,'oma_hm',-10)
# 4 Falle eins
e(S6,'holzklotz',-7,hoehe=1.2); e(an('gut')+.1,'kichern',-10,.5); z=an('Bausteine')-.15
for i in range(9): e(z+i*.085,'holzklotz',-9+(i%3),hoehe=1.0+.07*(i*5%7))
for i in range(4): e(an('kommt')-.3+i*.3,'schritte',-7)
p=an('Piep',4); e(p-.1,'knirschen',-5,.3,vorn=1); e(p-.1,'holzklotz',-3,hoehe=1.1); piep(p,.5); e(p+.03,'schreck',-7,hoehe=.9)
for i in range(3): e(p+.3+i*.33,'aufprall',-11,.25,art='dumpf')
e(an('Euro',5)-.05,'muenze',-3); e(an('Euro',5)+.1,'kasse',-9,.5)
# 5 Fernbedienung
e(F1,'klebeband',-4,.4,vorn=1); e(an('klebt')-.05,'wusch',-12); e(an('klebt')+.1,'knarzen',-6,.6); e(an('Decke')-.1,'knarzen',-5,.5,hoehe=1.2); z=an('Zwei',2)-.3; e(z-.12,'sturzpfeifen',-10,.3); e(z+.1,'aufprall',-1,.8,vorn=1,art='dumpf'); e(z+.13,'stuhl',-7,.5); piep(z+.16,.4); e(an('Euro',6)-.12,'muenze',-4); e(an('Euro',6)+.14,'muenze',-4,hoehe=1.1)
# 6 Pudding
e(F2,'glibber',-5,.5); e(F2+.45,'boing',-10,hoehe=.8); e(an('steckt'),'glibber',-4,.6,vorn=1,seed=1); e(an('Pudding')-.1,'glibber',-5,.6,seed=2); z=an('Fünf')-.28; e(z,'plopp',-3,hoehe=.7,vorn=1); e(z+.05,'platschen',-2,.5,vorn=1,art='kuchen'); piep(z+.06,.4)
for i in range(5): e(an('Euro',7)-.24+i*.12,'muenze',-5,hoehe=1+.06*i)
# 7 Zeitraffer
for i in range(11): e(Z+.1+i*.11,'muenze',-9+.2*i,hoehe=.9+.04*i)
e(an('voll'),'muenzen',-5,.7); e(an('Theo braucht')-.06,'wusch',-12); e(an('Theo braucht')+.25,'aufprall',-12,.2,art='dumpf'); z=an('zweites'); e(z+.02,'abstellen',-3,vorn=1); e(z+.15,'muenzen',-6,.6); z=an('Eimer'); e(z-.3,'wusch',-9,.4); e(z,'eimer',-1,.5,vorn=1); e(z+.1,'muenzen',-5,.6)
# 8 Sonntag
e(SO,'papier',-5,.4); e(SO+.1,'ding',-8); z=an('Hundertneunundneunzig'); e(z-.08,'wusch',-13); e(z+.05,'muenze',-5); e(z+.9,'metall',-13,.3,hoehe=1.4); z=an('einziger'); e(z-.05,'plopp',-7,hoehe=1.2); e(an('Euro',8)+.1,'ding',-9,.5,hoehe=1.3)
# 9 letzter Stein, verstecken
e(VE,'rascheln',-10,.5); e(an('hin')-.08,'holzklotz',-3,vorn=1); z=an('Und versteckt')-.06
for i in range(4): e(z+.03+i*.14,'schritte',-10,.13,hoehe=1.3)
e(an('sich')-.16,'knarzen',-8,.45); e(an('sich')+.25,'kichern',-11,.4)
# 10 Papa kommt: Schritte mit dicken Socken, dann bleibt er stehen
for i in range(3): e(KO+.1+i*.28,'aufprall',-11,.2,art='dumpf')
e(an('Er sieht')+.26,'aufprall',-8,.25,art='dumpf'); e(an('Er sieht')+.62,'aufprall',-8,.25,art='dumpf'); e(an('stehen')+.15,'oma_hm',-15,hoehe=.62)
e(re-1.95,'reel_metall_anstieg',-7,1.9); e(an('links')-.1,'wusch',-17,.3); e(an('Er guckt',2)+.02,'wusch',-17,.3); e(an('rechts')-.02,'knarzen',-13,.3)
# 11 Der Tritt: davor Stille
e(dr,'reel_bass_einschlag',-3,1.0,vorn=1); e(dr,'aufprall',-2,.6,vorn=1,art='dumpf'); e(dr+.01,'holzklotz',-5,hoehe=.8); p=an('Piep',5); piep(p-.02,.6,-12); e(p+.02,'schreck',-7)
for i in range(3): e(p+.1+i*.2,'boing',-12,.2,hoehe=1+.1*i)
e(SL-.66,'kinderlachen',-7,.7); e(SL-.6,'tada',-11,.7)
# 12 Sohlen
e(SL,'wusch',-13); e(an('dicke')-.28,'klebeband',-9,.3); e(an('dicke')-.2,'rascheln',-4,.5,vorn=1); e(an('Sohlen')-.05,'plopp',-4,hoehe=.8,vorn=1); e(an('Seit drei')+.05,'reel_klang_uebergang_am',-12,2.2); e(an('Wochen')+.1,'luftholen',-12,.6)
z=an('zwinkert'); e(z+.02,'ding',-8,.6,hoehe=1.5); e(z+.1,'glitzer',-12,.5); z=an('verdient',2); e(z-.2,'muenzwurf',-7); e(z+.12,'muenze',-2,vorn=1); e(z+.16,'reel_richtig',-8,.8)
# 13 Mama
for i in range(4): e(MA+.1+i*.36,'schritte',-8)
e(an('Ohne')-.06,'wusch',-14); z=pp-.26; e(z,'knirschen',-3,.3,vorn=1); e(z+.02,'oma_schreck',-5,vorn=1); piep(pp,SC-pp-.06,-9); e(pp,'einschlag',-8,.5,art='tief')
# 14 Zwei rote Raeder
e(SC,'wusch',-10); e(SC+.1,'klingeln',-8,n=2); e(SC+.1,'rad_rollt',-13,1.2); z=an('auch ein')-.06; e(z,'wusch',-13); piep(z+.16,.3,-19)
for i in range(4): e(z+.42+i*.16,'muenze',-5,hoehe=.95+.05*i)
z=ende('Fahrrad',2)-.05; e(z,'rad_rollt',-10,E-z); e(z+.05,'klingeln',-8,n=2); e(z+.4,'kinderlachen',-9,.9); e(E-.62,'schreck',-5,vorn=1); e(E-.4,'bremsen',-16,.3)
T.fertig()
