# Geraeusche der Folge saft, an Woertern festgemacht. Nach der echten Aufnahme: python3 arbeit/saft/src/saft_ton.py, dann neue_folge.sh saft ton
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[3]/'werkzeug'))
from wortton import Ton
T = Ton('saft'); an, ende, e, bett, E = T.an, T.ende, T.e, T.bett, T.E
S3, S4, S5, S6, S7, S8, S9, S10 = an('Am nächsten'), an('Am dritten')-.1, an('Nur Mama')-.08, an('Kleine Kinder')-.1, an('Samstag')-.1, an('Im Film')-.1, an('Im Versuch')-.1, an('Ben hat nur')-.1
tE6 = an('Denkt')-.06; kip = an('kippt')+.16; gT = ende('ganzen Turm')+.1
bett('raumton',0,E,-35); bett('vogelzwitschern',0,S7,-31); bett('stadtbett',S7,S8,-22,art='cafe'); bett('gemurmel',S7,S8,-27); bett('gemurmel',S8,S9,-32); bett('gemurmel',S10,E,-32)
# Musik wechselt mit der Geschichte
bett('klangteppich',0,an('Sein Trick')-.1,-22,ein=.05,art='verspielt'); bett('klangteppich',an('Sein Trick')-.1,S3-.1,-23,art='spannung'); bett('klangteppich',S3-.1,S5,-22,art='verspielt'); bett('klangteppich',S5,S6,-20,aus=.1,art='spannung'); bett('klangteppich',S6,S7,-24,art='ruhig'); bett('klangteppich',S7,S8,-21,ein=.05,art='treibend'); bett('klangteppich',S8,kip-.1,-21,aus=.1,art='spannung'); bett('klangteppich',kip+.25,S9,-20,ein=.1,art='treibend'); bett('klangteppich',S9,S10,-24,art='ruhig'); bett('klangteppich',S10,an('Mia bricht')-.1,-20,aus=.15,art='traurig'); bett('klangteppich',an('Bitte',2),E-.35,-22,art='verspielt')
# 1 Klau
e(0,'schlurf',-5,1.1); e(.05,'glibber',-10,1.6,art='giessen',hoehe=1.3); e(.75,'kichern',-10,.9); e(1.55,'plopp',-9); e(an('Jeden')-.06,'wusch',-9); e(an('Jeden')+.05,'schlurf',-7,.7,hoehe=1.1); e(an('Tag'),'schlurf',-7,.6,hoehe=1.25); e(an('Und Mia'),'abstellen',-9); e(an('Danke'),'ding',-8); e(an('Danke')+.1,'kinderlachen',-10,.9)
# 2 Trick
e(an('Glas')-.1,'loeffel',-8); e(an('dünnes'),'glitzer',-13,.7); e(an('Hoch'),'wusch',-10,hoehe=1.3); e(an('Hoch')+.05,'ding',-9,hoehe=1.25); e(an('viel'),'kinderlachen',-13,.6); e(an('Ben nimmt'),'wusch',-12); e(an('dicke'),'loeffel',-6,hoehe=.8); e(an('Da ist')-.05,'glibber',-7,ende('drin')-an('Da ist')+.1,art='giessen',hoehe=1.25); e(an('doppelt'),'plopp',-9); e(ende('drin')-.05,'ding',-8)
# 3 Keks
e(S3,'wusch',-10); e(an('Keks')-.05,'loeffel',-9); e(an('zwei')-.3,'loeffel',-9,hoehe=.9); e(an('zwei'),'plopp',-9); e(an('Unfair'),'einschlag',-7,.7,art='tief'); e(an('Unfair')+.02,'loeffel',-5,hoehe=.8); e(an('Unfair')+.1,'seufzer',-12,.5); e(an('Da bricht')+.05,'wusch',-11); e(an('einfach'),'knarzen',-11,.5,hoehe=1.4)
d=an('durch')+.04; e(d,'holzbruch',-1,.5,vorn=1,hoehe=1.3); e(d,'knirschen',-4); e(d+.12,'rascheln',-11,.5)
e(an('Bitte')+.05,'loeffel',-9); e(an('Jetzt'),'wusch',-14); e(an('auch zwei'),'plopp',-9); e(an('auch zwei')+.25,'plopp',-9,hoehe=1.25); e(an('Und Mia',2),'tada',-10,1.3); e(an('strahlt'),'kinderlachen',-8,.9); e(an('strahlt')+.1,'glitzer',-12,.8)
# 4 Muenzen
e(S4,'glitzer',-9,1.0); e(S4+.35,'muenze',-9); e(S4+.6,'schritte',-10,.5); e(an('Geld')-.1,'kichern',-8,.8); e(an('Geld'),'kasse',-11)
e(an('Zwei Euro')+.15,'muenze',-7); e(an('Zwei Euro')+.3,'schlurf',-10,.4)
a,b=an('fünf')-.25,an('Münzen')+.2
for i in range(5): e(a+(b-a)*i/4,'muenze',-6,hoehe=1+.09*i)
m,f=an('Mia zählt')-.08,an('fünf',2)
for i in range(5): e(m+(f-m)*i/5+.05,'plopp',-10,hoehe=.9+.14*i)
e(f,'ding',-9); e(an('und fühlt')-.05,'kasse',-9,1.2); e(an('und fühlt'),'muenzen',-7,1.3); e(an('reich'),'tada',-7,1.2); e(an('reich')+.25,'kichern',-11,.6)
# 5 Mama
e(S5,'wusch',-9,hoehe=.6); e(S5+.05,'knarzen',-6,1.0); e(S5+.1,'muenze',-10); e(S5+.72,'muenze',-10); e(an('gesehen')-.1,'schreck',-9,hoehe=.9); e(S5+1.34,'muenze',-10); e(an('Und sie')-.06,'einschlag',-6,1.0,art='tief',vorn=1); e(an('kein')-.1,'oma_hm',-9); e(an('kein')+.1,'herz',-10,.9); e(an('Wort')+.15,'glitzer',-14,.5)
# 6 Erklaerung
e(S6,'loeffel',-10); e(an('schauen'),'wusch',-12,an('Höhe')-an('schauen'),hoehe=1.5); e(an('Höhe'),'ding',-7,hoehe=1.2); t0,t1=an('mit etwa')-.1,an('sieben')
for i,q in enumerate((.1,.5,1)): e(t0+(t1-t0)*q,'boing' if i<2 else 'plopp',-10,hoehe=1+.2*i)
e(an('sieben'),'ding',-8); e(an('merken'),'schlurf',-12,.3); e(an('merken')+.3,'loeffel',-8); e(an('Trick',2)-.05,'kichern',-10,.7); e(an('Ben ist')-.1,'wusch',-11); e(an('zehn'),'tada',-9,1.0); e(an('Ihm')+.1,'lachen',-13,.8,art='mann'); e(an('passieren'),'klick',-12); e(tE6,'papier',-7); e(tE6+.1,'einschlag',-9,.8,art='tief'); e(tE6+.35,'oma_hm',-13)
# 7 Kino
e(S7,'applaus',-15,1.0); e(S7+.1,'klingeln',-13,.5); e(an('Kino'),'tada',-9,1.1); e(an('Kino')+.1,'kinderlachen',-11,.9)
p=an('Ben nimmt',2); e(p,'rascheln',-6,.8); e(p+.05,'wusch',-8,.8,hoehe=1.1); e(an('Popcornturm'),'glitzer',-9,.9); 
for i in range(7): e(p+.25+i*.17,'plopp',-14,hoehe=1.1+.11*((i*3)%5))
e(an('neun'),'kasse',-6); e(an('Mama nur'),'wusch',-12,hoehe=.8); e(an('Schale'),'rascheln',-9,.6); e(an('vier'),'kasse',-9,hoehe=1.2)
v=an('Viel Spaß'); e(v-.05,'wusch',-12); e(v+.5,'kichern',-9,.9); e(an('Tellerchen')+.35,'kichern',-6,1.0,hoehe=.9); e(an('Tellerchen')+.1,'boing',-11)
# 8 Saal
e(S8,'zischen',-15,.8); e(S8+.1,'gemurmel',-20,1.6); e(an('Mamas')-.1,'rascheln',-10,.6); e(an('leer'),'metall',-10,.5,hoehe=1.3); e(an('leer')+.1,'plopp',-9,hoehe=.7)
e(an('Da kippt')-.06,'schnappen',-7); e(an('Da kippt'),'wusch',-5,.5); e(kip+.05,'oma_schreck',-8,hoehe=1.35)
e(kip+.28,'platschen',-5,.8,vorn=1); e(kip+.3,'rascheln',-2,gT-kip-.3,vorn=1); e(kip+.35,'regen',-9,gT-kip-.2); 
for i in range(18): e(kip+.45+i*(gT-kip-.3)/18,'plopp',-12+(i%3),hoehe=.9+.13*((i*5)%6))
e(an('Den ganzen'),'schreck',-8,hoehe=1.3); e(gT+.1,'klick',-8); e(an('Und die Schale'),'rascheln',-10,.4); e(an('nicht mal'),'ding',-10,hoehe=.8); e(an('voll')-.05,'einschlag',-4,.9,vorn=1,art='tief'); e(an('voll')+.1,'seufzer',-8,.6); e(an('voll')+.15,'kichern',-12,.5,hoehe=.8)
# 9 Versuch
e(S9,'wusch',-11); e(S9+.15,'papier',-13,art='blatt'); e(S9+.5,'tropfen',-10); e(an('Erwachsene')-.1,'loeffel',-9); e(an('Erwachsene')+.1,'oma_hm',-12); e(an('hohe')-.1,'ding',-8,hoehe=1.2); e(an('Gläser'),'menge_erschrickt',-16,.8); e(an('rein'),'boing',-8)
# 10 Ende
e(S10,'rascheln',-7,.6); e(S10+.45,'wusch',-10); q=an('ein einziges')
for i in range(3): e(q-.2+i*.22,'rascheln',-7,.2)
e(q-.05,'hammer',-14,.2); e(an('Popcorn')-.02,'plopp',-3,vorn=1,hoehe=.9); e(an('Popcorn')+.25,'seufzer',-9,.7)
e(an('Mia bricht')-.05,'schnappen',-8); e(an('Mia bricht')+.1,'kinderlachen',-12,.6); d=an('durch',2)+.04; e(d-.4,'knarzen',-9,.4,hoehe=1.5); e(d,'holzbruch',0,.5,vorn=1,hoehe=1.5); e(d,'knirschen',-4,hoehe=1.2)
e(an('Bitte',2)+.05,'wusch',-12); e(an('Jetzt hast',2)-.05,'plopp',-8); e(an('Jetzt hast',2)+.15,'plopp',-8,hoehe=1.25); z=an('zwei',4); e(z+.12,'einschlag',-3,1.1,vorn=1,art='tief'); e(z+.35,'kauen',-9,.9); e(z+.6,'kinderlachen',-10,.8)
T.fertig()
