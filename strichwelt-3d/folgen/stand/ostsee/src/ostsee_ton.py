# Geraeusche der Folge ostsee, an Woertern festgemacht. Nach der echten Aufnahme neu laufen lassen, dann neue_folge.sh ostsee ton
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[3]/'werkzeug'))
from wortton import Ton
T = Ton('ostsee'); an, ende, e, bett, E = T.an, T.ende, T.e, T.bett, T.E
S2,S2b,S3,S4,S4b,S5,S6,S6b,S7,S8,S9,S10,S11 = [an(x)-.06 for x in ('Sechs','Mama hält','Erste','Stunde drei','Mia fragt','Stunde fünf','Stunde neun','Mia flüstert','Dann Wasser','Stille','Und Mama','Mia reißt','Nächstes')]
tJ,tG = an('Papa jubelt')-.06, an('Da fährt')-.06
bett('raumton',0,E,-36); bett('gemurmel',0,S2,-31); bett('vogelzwitschern',S2,S3,-28); bett('fahrgeraeusch',S3,S4,-30); bett('fahrgeraeusch',S4,S5,-25); bett('wind',S4,S5,-32); bett('vogelzwitschern',S5,S6,-27); bett('grillen',S6,S7,-27); bett('wind',S7,S8,-29); bett('wind',S8,S9,-33); bett('gemurmel',S9,E,-32); bett('vogelzwitschern',S9,E,-32)
bett('klangteppich',0,S2,-21,ein=.05,art='treibend'); bett('klangteppich',S2,S3,-23,art='ruhig'); bett('klangteppich',S3,S5,-21,art='verspielt'); bett('klangteppich',S5,S6,-21,art='verspielt'); bett('klangteppich',S6,S7,-20,aus=.1,art='spannung'); bett('klangteppich',S7,tG,-18,ein=.05,aus=.08,art='treibend')
bett('klangteppich',S9,an('Kofferraum'),-23,art='ruhig'); bett('klangteppich',an('Kofferraum'),S10,-19,art='spannung'); bett('klangteppich',S10,S11,-21,art='verspielt'); bett('klangteppich',S11,an('Und Mama',2),-22,art='ruhig'); bett('klangteppich',an('Und Mama',2),E-.2,-19,art='verspielt')
# 1 Falsches Meer
e(0,'einschlag',-4,.6,vorn=1,art='tief'); e(.02,'holzklotz',-3); e(.2,'platschen',-9,.6); e(.45,'boing',-11); e(an('Ostsee'),'plopp',-9); e(an('Das hier')-.05,'wusch',-10); e(an('Venedig'),'tada',-8,.9); e(an('Venedig')+.05,'platschen',-10,.7); e(an('Papa')+.1,'oma_hm',-12,hoehe=.7); e(an('Nie',2)-.02,'einschlag',-4,.6,vorn=1,art='tief'); e(an('Nie',2)+.15,'kichern',-11,.5)
# 2 Navi
e(S2,'wusch',-11); e(an('Sechs')+.05,'stoppuhr',-9,.5); e(S2+.62,'einschlag',-7,.5,art='tief'); e(S2+.65,'knarzen',-9,.4); e(S2b+.1,'klick',-8); e(an('Navi'),'ding',-8); e(an('Papa',2)+.15,'schnappen',-7); w=an('wirft')+.12; e(w-.05,'wusch',-4,.6); e(w+.15,'sturzpfeifen',-10,.7); f=an('hinten')+.12; e(f,'schnappen',-3,vorn=1); e(f+.03,'plopp',-7); e(f+.18,'hupe',-15,.25,hoehe=1.5); e(an('Gefühl')-.05,'holzklotz',-9); e(an('Gefühl')+.3,'seufzer',-12,.5)
# 3 Kreuzung
e(S3,'wusch',-9); e(S3+.05,'vorbeifahrt',-10,1.1); e(an('Kreuzung')+.15,'bremsen',-13,.4); e(an('Links')-.02,'ding',-8); e(an('Ostsee',2),'plopp',-9)
for i in range(5): e(an('Papa fährt')-.1+i*.3,'klick',-10,hoehe=1.2 if i%2 else .9)
e(an('rechts')-.25,'reifenquietschen',-6,.7,vorn=1); e(an('rechts')+.1,'motorstart',-12,.6); e(an('Abkürzung')-.05,'tada',-9,.7); e(an('Abkürzung')+.35,'hupe',-10,.3)
# 4 Berge
e(S4,'wusch',-8); e(an('Stunde drei')+.05,'stoppuhr',-8,.5); e(an('drei'),'ding',-8); e(an('drei')+.2,'vorbeifahrt',-11,.8); e(an('Berge')-.03,'einschlag',-7,.7,art='tief'); e(an('Dünen')-.03,'holzklotz',-7); e(an('Dünen')+.3,'oma_hm',-11,hoehe=1.5)
# 5 Kuh
e(S5,'wusch',-9); e(an('Stunde fünf')+.05,'stoppuhr',-8,.5); e(an('fünf'),'ding',-9); k=an('Eine Kuh')
for i in range(5): e(k+i*.35,'kirchenglocke',-8-i,.5,hoehe=2.0)
e(k+.15,'hupe',-14,.6,hoehe=.45); e(k+.1,'bremsen',-13,.4); e(an('Ein Mann')-.05,'schlurf',-10,.4); e(an('Lederhose'),'boing',-9,hoehe=.8); e(an('Fischer')-.03,'tada',-9,.6); e(an('Fischer')+.3,'tropfen',-8); e(an('sagt',1)+.1,'kichern',-13,.5)
# 6 Tankstelle
e(S6,'wusch',-9); e(an('Stunde neun')+.05,'stoppuhr',-8,.5); e(an('neun'),'ding',-8); e(an('Tankstelle')-.2,'bremsen',-10,.5); b=an('Buongiorno'); e(b-.05,'einschlag',-8,.5,art='tief'); e(b,'tada',-6,.9,vorn=1); e(b+.3,'klingeln',-12,.4); e(an('Frag')-.1,'luftholen',-11,.4); e(an('schwitzt')-.1,'tropfen',-5); e(an('schwitzt')+.2,'tropfen',-7,hoehe=.8)
for i in range(4): e(an('Papa schwitzt')+i*.24,'herz',-8,.3)
p=an('Eher'); e(p-.05,'papier',-5,.4); i0=an('isst')
for i in range(5): e(i0+i*.26,'kauen',-4,.2); e(i0+i*.26,'papier',-6,.2,hoehe=1+.1*i)
e(ende('Landkarte')+.05,'glibber',-9,.3)
# 7 Wasser
e(S7,'wusch',-7); e(S7+.1,'platschen',-7,.9); w=an('Wasser'); e(w-.05,'glitzer',-6,1.1); e(w,'platschen',-8,.7); e(tJ,'einschlag',-5,.7,vorn=1,art='tief'); e(tJ+.02,'applaus',-9,1.6); e(tJ+.05,'tada',-5,1.0)
for i in range(4): e(tJ+.43+i*.449,'schritte',-8,.15)
e(an('recht',1)-.03 if True else 0,'ding',-8); g=an('Da fährt'); e(g-.05,'wusch',-13,hoehe=.7); e(g+.15,'platschen',-10,.6); e(an('Gondel')-.03,'kirchenglocke',-9,1.2); e(an('Gondel')+.1,'platschen',-10,.5); e(an('vorbei'),'sturzpfeifen',-9,.7); e(an('vorbei')+.5,'plopp',-9,hoehe=.6)
# 8 Stille
e(S8+.35,'tropfen',-13); e(an('ganz klein'),'herz',-13,.35); e(an('ganz klein')+.55,'luftholen',-11,.5); e(an('verfahren')+.5,'seufzer',-10,.6); e(an('Zum ersten')-.06,'einschlag',-7,.7,art='tief'); e(an('ersten'),'schreck',-10,hoehe=1.3)
# 9 Kofferraum
e(S9,'wusch',-13); e(an('Schimpft'),'oma_hm',-12); e(an('Sie macht')-.06,'schritte',-10,.5); k=an('Kofferraum'); e(k-.55,'metall',-15,.6,hoehe=1.2); e(k-.02,'klick',-5); e(k+.05,'tuer_auf',-4,.6,vorn=1); e(k+.5,'einschlag',-10,.4,art='tief'); s=an('Sonnenhut'); e(s-.06,'plopp',-4); e(s+.1,'glitzer',-10,.6); b=an('Italienischbuch'); e(b-.06,'papier',-4,.3); e(b,'ding',-7); h=an('Und das Hotel'); e(h-.05,'papier',-6,.3); e(h+.05,'metall',-14,.45,hoehe=1.5); q=an('Gebucht'); e(q-.03,'stempel',0,vorn=1); e(q-.03,'einschlag',-2,.9,vorn=1,art='tief'); e(q+.08,'kasse',-7,.7); e(an('drei',2)-.02,'malen',-7,.35); e(an('Monaten')+.05,'schreck',-8,hoehe=.8)
# 10 Mia
e(S10,'wusch',-12); e(an('reißt'),'boing',-8,hoehe=1.2); e(an('Augen'),'plopp',-7); e(an('Mama Du')-.05,'schreck',-9,hoehe=1.5); e(an('wusstest'),'ding',-10); e(an('nicht',2),'glitzer',-9,.5); e(an('fragt',3)+.2,'kichern',-10,.5)
# 11 Paris
e(S11,'glitzer',-12,.7); e(an('Nordsee')-.03,'ding',-9); e(an('Nordsee')+.25,'aufatmen',-11,.5); e(an('Papa strahlt')-.06,'tada',-10,.7); e(an('Den Weg'),'schritte',-10,.6); e(an('Und Mama',2)-.08,'wusch',-12); e(an('Und Mama',2)+.05,'vibriert',-11,.3); b=an('Bucht'); e(b+.06,'klick',-3); p=an('Paris'); e(p-.03,'kasse',-3,.8,vorn=1); e(p-.03,'einschlag',-6,.6,art='tief'); e(p+.1,'tada',-7,.9); e(ende('Paris')+.15,'kichern',-6,.9); e(ende('Paris')+1.0,'ding',-8,hoehe=1.4)
T.fertig()
