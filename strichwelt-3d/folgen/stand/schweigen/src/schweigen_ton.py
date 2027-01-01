# Geraeusche der Folge schweigen, an Woertern festgemacht. Nach der echten Aufnahme neu laufen lassen, dann neue_folge.sh schweigen ton
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[3]/'werkzeug'))
from wortton import Ton
T = Ton('schweigen'); an, ende, e, bett, E = T.an, T.ende, T.e, T.bett, T.E
S2,S3,S4,S5,S6,S7,S8,S9,S10,S11,S12,S13,S14,S15 = [an(x)-.06 for x in ('Würdest','Dann war','Einer davon','Jetzt sitzt','Mila zeigt','Ole malt','Da klingelt','Papa wird','Da klopft','Mitten','Und wer','Mama steigt','Papa fährt','Denn keiner')]
M = an('Mama brüllt')-.04; V = an('Verloren'); SP = an('Schweigespiel')
bett('raumton',0,E,-37); bett('fahrgeraeusch',0,S3,-28); bett('vogelzwitschern',S3,S5,-27); bett('fahrgeraeusch',S5,M-.25,-29); bett('wind',S11,M-.25,-27); bett('fahrgeraeusch',M,S13,-31); bett('vogelzwitschern',S13,S14,-29); bett('fahrgeraeusch',S14,S14+1.1,-25); bett('grillen',S14+1.0,an('Wo ist')-.06,-17); bett('fahrgeraeusch',an('Wo ist')-.06,E,-30)
bett('klangteppich',0,S2,-19,ein=.05,art='treibend'); bett('klangteppich',S2,S3,-22,art='verspielt'); bett('klangteppich',S3,S5,-23,art='ruhig'); bett('klangteppich',S5,S8,-22,art='verspielt'); bett('klangteppich',S8,an('und vorne')+.1,-19,aus=.3,art='spannung'); bett('klangteppich',V,S13,-20,ein=.05,art='treibend'); bett('klangteppich',S13,S14,-22,aus=.4,art='verspielt'); bett('klangteppich',an('der Hund',2),E-.1,-19,ein=.05,art='verspielt')
# 1 Mama rennt
e(0,'einschlag',-5,.6,vorn=1,art='tief'); e(.02,'schreck',-7,hoehe=1.7)
for i in range(11): e(.05+i*.24,'schritte',-6 if i<7 else -9,art='stein')
e(.35,'papier',-10,.5); e(1.0,'papier',-11,.5); e(1.83,'wusch',-11); e(an('darf')-.06,'plopp',-6); e(an('darf')+.05,'wischer',-10); e(an('sagen'),'glibber',-12,.3)
# 2 Schein und Spiel
e(S2,'wusch',-11); e(an('halten'),'holzklotz',-10); z=an('fünfzig'); e(z-.05,'kasse',-6,.9); e(z+.45,'muenze',-8); e(an('Denn')-.06,'gemurmel',-8,1.3,art='nah'); e(an('Denn'),'kinderlachen',-10,1.2); e(SP-.3,'wusch',-10); e(SP+.05,'schnappen',-4,vorn=1); e(SP+.06,'einschlag',-7,.5,art='tief'); e(an('zuerst')-.1,'klebeband',-7,.3); e(an('redet')+.0,'klebeband',-7,.3,hoehe=1.3); e(an('verliert'),'holzklotz',-7); e(an('Auch')+.1,'klebeband',-6,.35,hoehe=.8); e(an('Papa',2)+.35,'oma_hm',-11,hoehe=.6)
# 3 Pause, Koepfe
e(S3,'wusch',-9); e(S3+.05,'tuer_auf',-8,.5); e(an('Pause')-.1,'bremsen',-13,.5); 
for i in range(5): e(an('Mama ging')-.1+i*.25,'schritte',-9,art='stein')
for w in (an('zählte'),an('Köpfe'),an('Drei')): e(w-.05,'malen',-4,.2); e(w-.02,'ding',-9,.5,hoehe=1+.12*(w-an('zählte')))
e(an('Drei')+.15,'reel_richtig',-7); h=an('Hund'); e(S4+.1,'lecken',-9,.7); e(h-.3,'wusch',-10); e(h-.05,'hund',-3,vorn=1); e(h+.05,'reel_bumm_witz',-6)
# 4 Jacke
e(S5,'wusch',-11); e(an('Mamas')-.05,'ding',-13,hoehe=.8); e(an('Mamas Jacke')+.35,'rascheln',-7,.6); e(an('Hut')-.03,'plopp',-5,hoehe=.8); e(an('Hut')+.1,'boing',-12)
# 5 Pantomime
e(S6,'wusch',-9); e(an('zeigt'),'klick',-8); e(an('zeigt')+.2,'klick',-8,hoehe=1.3); e(an('hinten',1)+.05,'schreck',-15,hoehe=1.9); e(an('grinst')+.12,'lachen',-15,.7,art='mann'); e(an('Trick')-.05,'klick',-7); e(an('Trick')+.2,'klick',-8); e(an('denkt'),'boing',-11,hoehe=.9)
e(S7,'papier',-8,.5); e(an('malt'),'malen',-3,.9); e(an('Bild')+.24,'papier',-5,.4); e(an('Mama',3)-.04,'plopp',-5); e(an('klein')-.03,'plopp',-8,hoehe=1.5); e(an('allein')-.03,'tropfen',-6); e(an('allein')+.3,'tropfen',-8,hoehe=.8); e(an('Papa hält')-.06,'wusch',-10); e(an('Daumen')-.03,'ding',-6); e(an('hoch')+.1,'boing',-10,hoehe=.7)
# 6 Handy
for i,t in enumerate((S8+.1,an('In der Jacke')-.05,an('die Jacke',1)-.06,an('geht nicht')+.1)): e(t,'klingeln',-4-(i==0)*2,.5,f=1500); e(t+.16,'klingeln',-5,.45,f=1900); e(t+.05,'vibriert',-7,.55)
e(an('Papa guckt')-.06,'holzklotz',-8); e(an('Die Jacke geht')-.06,'holzklotz',-7); e(S9,'reel_bass_einschlag',-9,1.2); e(an('blass')+.1,'tropfen',-6); e(an('blass')+.35,'tropfen',-7,hoehe=.8); e(an('schreien')-.25,'luftholen',-5,.8)
for i in range(5): e(an('Er will')+i*.52,'herz',-7,.4)
e(an('auch',2)-.1,'glibber',-6,1.0,art='druck')
# 7 Klopfen, Motorrad
k=an('klopft')
for d in (0,.16,.32): e(k+d,'holzklotz',-1,vorn=1); e(k+d,'hammer',-7)
for d in (0,.16,.32): e(an('Fenster')-.05+d,'holzklotz',-4)
e(S11-.05,'vorbeifahrt',-7,1.3); e(S11,'motor',-9,M-.45-S11,art='alt'); e(an('Mama',4)-.05,'tada',-9,.7); e(an('Motorrad')-.05,'hupe',-10,.25,hoehe=1.3); e(an('Lederjacke')-.15,'lachen',-7,.55,art='oma')
e(M-1.35,'reel_metall_anstieg',-5,1.1)
# 8 MAMA!
e(M,'einschlag',0,1.1,vorn=1); e(M,'einschlag',-1,1.0,vorn=1,art='tief'); e(M+.02,'schreck',-1,hoehe=.75,vorn=1); e(M+.04,'hupe',-6,.9,hoehe=.6); e(M+.1,'glasbruch',-14,.4)
e(V-.05,'einschlag',-6,.5,art='tief'); e(V,'tada',-6,1.2); e(V+.05,'kinderlachen',-5,1.7); e(V+.1,'applaus',-12,1.5)
e(S12,'wusch',-10); e(an('bekommt')+.1,'muenze',-8); e(an('fünfzig',2)-.03,'kasse',-9,.6)
# 9 Mama steigt ein
e(S13,'wusch',-10); e(S13+.1,'tuer_auf',-7,.5); e(S13+.35,'hund',-9,hoehe=1.2); e(an('ein',3)+.1 if False else an('steigt ein')+.45,'boing',-9,hoehe=1.3); e(an('nimmt')+.12,'papier',-3,.35); e(an('Schein')-.03,'ding',-7); e(an('längsten')-.03,'einschlag',-8,.6,art='tief'); e(an('längsten')+.35,'rascheln',-7,.5); e(an('gesagt')+.1,'kasse',-7,.6); e(ende('gesagt')-.05,'seufzer',-10,.5)
# 10 still
e(S14-.05,'vorbeifahrt',-11,1.1); e(an('still')+.2,'tropfen',-11,hoehe=1.2); e(an('traut'),'wischer',-14); e(an('fragen')-.1,'holzklotz',-10); e(an('Wo ist')-.06,'motor',-13,1.9,art='alt'); q=an('Hund',2); e(an('Wo ist'),'wusch',-11); e(q-.03,'hund',-4,vorn=1); e(q+.02,'glitzer',-9,.8); e(q+.45,'hupe',-10,.25,hoehe=1.3); e(ende('Hund',2)+.6,'plopp',-5,hoehe=.8); e(ende('Hund',2)+.95,'oma_hm',-10,hoehe=.6); e(E-.55,'reel_bumm_witz',-8,.5)
T.fertig()
