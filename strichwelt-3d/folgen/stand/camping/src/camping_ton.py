# Geraeusche der Folge camping, an Woertern festgemacht. Nach der echten Aufnahme: python3 arbeit/camping/src/camping_ton.py, dann neue_folge.sh camping ton
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[3]/'werkzeug'))
from wortton import Ton
T = Ton('camping'); an, ende, e, bett, E = T.an, T.ende, T.e, T.bett, T.E
S2,S3,S4,S5,S6,S7,S8,S9,SB,S11 = an('Bens Papa baut')-.06, an('Leas Papa')-.06, an('Papa spielst')-.07, an('Ben guckt')-.06, an('Papa drückt')-.06, an('Sturm',2)-.07, an('Platsch')-.04, an('Leas Papa',2)-.06, an('Und Ben')-.06, an('Nächster Sommer')-.06
tH,tU,tT,tE = an('Und heute')-.05, an('Und dann fällt')-.06, an('Tropfen')+.12, an('Kronleuchter',3)+.05
# Betten je Ort
bett('vogelzwitschern',0,tH,-29); bett('wind',tH,S2,-20,ein=.1); bett('vogelzwitschern',S2,S4+4.5,-31); bett('grillen',an('Drei Stunden'),S6,-28); bett('grillen',S5,an('Endlich'),-27); bett('raumton',S6,S7,-38)
bett('regen',S7,S9,-11.5,ein=.02); bett('wind',S7,S9,-7.5,ein=.02); bett('regen',S9,S11,-27); bett('vogelzwitschern',S11,E,-28)
# Musik
bett('klangteppich',0,tH,-21,ein=.03,art='treibend'); bett('klangteppich',tH,S2,-18,art='spannung'); bett('klangteppich',S2,S3,-21,art='verspielt'); bett('klangteppich',S3,S4,-23,art='ruhig'); bett('klangteppich',S4,S5,-22,art='verspielt'); bett('klangteppich',S5,an('Endlich')-.05,-24,art='traurig'); bett('klangteppich',an('Endlich'),S6,-21,art='treibend')
bett('klangteppich',S6,an('leuchtet')-.1,-22,art='spannung'); bett('klangteppich',an('leuchtet'),tU,-21,ein=.03,aus=.1,art='verspielt'); bett('klangteppich',S7,S8-.15,-17,ein=.02,aus=.08,art='treibend'); bett('klangteppich',S9,S11,-24,ein=.5,art='ruhig'); bett('klangteppich',S11,tE-.35,-22,aus=.1,art='verspielt'); bett('klangteppich',tE+.15,E,-20,ein=.05,art='treibend')
# 1 Zum Zelten
e(0,'metall',-8,.5); e(.02,'glitzer',-8,1.0); e(.35,'knarzen',-10,.3); e(an('Kronleuchter')-.03,'tada',-7,.9); e(an('Zelten')+.05,'boing',-11); e(an('Der daneben')-.06,'plopp',-8); e(an('Plane')-.05,'rascheln',-7,.4); e(tH,'donner',-9,1.3); e(an('Sturm')-.03,'donner',-2,1.3,vorn=1); e(an('Sturm')-.02,'einschlag',-4,.9,art='tief'); e(an('Sturm')+.1,'schreck',-9,hoehe=1.4)
# 2 Vier Zimmer
e(S2,'wusch',-9); e(S2+.15,'hammer',-9,.5); v=an('Vier Zimmer')-.05
for i in range(4): e(v+.05+i*.16,'plopp',-6,hoehe=.8+.13*i)
e(v+.1,'schirm',-8,.5); b=an('Beamer')-.05; e(b,'abstellen',-6); e(b+.1,'klick',-8); k=an('Kühlschrank')-.05; e(k,'einschlag',-7,.4,art='tief'); e(k+.02,'metall',-9,.3); e(k+.27,'tuer_auf',-9,.35); c=an('Ein Klo')-.06; e(c,'wusch',-10); e(an('Klo')+.02,'wasserstrahl',-9,.5); e(an('Sitzheizung'),'zischen',-10,.6); e(an('Sitzheizung')+.35,'aufatmen',-8,.5)
n=an('Die Anleitung')
for i in range(8): e(n+.1+i*.11,'papier',-8+.3*i,.14,hoehe=1.2-.05*i)
e(an('achtzig')-.02,'stempel',-5,vorn=1); e(an('Seiten')+.1,'seufzer',-9,.5)
# 3 Eine Plane
e(S3,'wusch',-12); e(an('Zwei Stöcke')+.12,'holzklotz',-3,vorn=1); e(an('Zwei Stöcke')+.13,'einschlag',-9,.3,art='tief'); e(an('Stöcke')+.2,'holzklotz',-3,hoehe=.9,vorn=1); e(an('Stöcke')+.21,'einschlag',-9,.3,art='tief'); p=an('Plane',2); e(p-.36,'wusch',-8); e(p-.25,'rascheln',-5,.5); e(an('Fertig'),'ding',-7); e(an('Fertig')+.15,'kinderlachen',-10,.5); q=an('Nach zwei'); e(q,'zischen',-11,.9); e(an('Würstchen'),'zischen',-7,.6,hoehe=1.3); e(an('Würstchen')+.3,'aufatmen',-10,.4,hoehe=.8)
# 4 Gleich
e(S4,'boing',-11); e(S4+.45,'boing',-13,hoehe=1.1); e(an('Gleich')-.03,'metall',-7,.4); e(an('Gleich')+.3,'seufzer',-10,.5,hoehe=1.5); a=an('Eine Stunde'); e(a-.06,'wusch',-11); e(a+.05,'stoppuhr',-6,1.1); e(an('Gleich',2)-.02,'klingeln',-8,.35); e(an('Gleich',2),'metall',-9,.4); d=an('Drei Stunden'); e(d-.06,'kette',-6,.9); e(d,'metall',-7,.6); e(an('Teil siebzehn')-.02,'stempel',-6,vorn=1); e(an('fehlt'),'schreck',-8); e(an('fehlt')+.25,'boing',-12,hoehe=.7)
# 5 Feuer nebenan
e(S5+.3,'seufzer',-10,.6,hoehe=1.5); e(an('Da lachen')-.05,'lachen',-7,.9,art='mann'); e(an('Da lachen')+.05,'kinderlachen',-8,.9); e(an('singen'),'glitzer',-14,.6); e(an('singen')+.1,'ding',-11); e(an('brennt')-.03,'zischen',-5,.8,vorn=1); e(an('brennt'),'dampf',-8,.5); e(an('Wurst')+.1,'kichern',-9,.5); e(an('Endlich')-.04,'tada',-8,.8); e(an('Endlich')+.5,'applaus',-15,.7)
# 6 Kronleuchter: dann fast still
e(an('Knopf')-.02,'klick',-3,vorn=1); e(an('Knopf'),'einschlag',-9,.3,art='tief'); e(an('leuchtet')-.04,'schalter',-4); e(an('leuchtet'),'glitzer',-5,1.0); e(an('leuchtet')+.05,'ding',-9); e(an('fällt')+.05,'tropfen',-19); e(tT,'tropfen',-4,vorn=1)
# 7 Sturm, lautester Teil
e(S7,'donner',0,1.8,vorn=1); e(S7,'einschlag',-1,1.1,vorn=1,art='tief'); e(S7+.03,'wusch',-1,.8,hoehe=.7); e(S7+.15,'schreck',-5); z=an('Das Riesenzelt'); e(z,'knarzen',-2,.5); e(z+.1,'rascheln',-2,.7); e(an('bläht')-.05,'luftholen',-3,.6,hoehe=.6)
for i in range(4): e(z+.6+i*.28,'plopp',-2,hoehe=1.3+.1*i); e(z+.61+i*.28,'metall',-6,.2,hoehe=1.3)
e(an('bläht')+.25,'knarzen',-2,.6,hoehe=.8); h=an('Es hebt'); e(h+.15,'donner',-2,1.1); e(h+.2,'wusch',-1,.9,vorn=1,hoehe=.6); e(h+.2,'einschlag',-1,.7,art='tief'); e(an('Beamer',2)-.05,'plopp',-3); e(an('Beamer',2),'metall',-4,.4); e(an('Klo',2)-.05,'plopp',-3,hoehe=.8); e(an('Klo',2)+.02,'wasserstrahl',-4,.5); e(an('Und mit Papa'),'wusch',-1,.6); e(an('Papa',6),'schreck',-1); e(an('Papa',6)+.1,'sturzpfeifen',-2,.5)
# 8 Platsch
e(S8+.1,'platschen',-1,1.0,vorn=1); e(S8+.1,'einschlag',-1,1.0,vorn=1,art='tief'); e(S8+.12,'glibber',-3,.9); e(S8+.5,'schlurf',-5,.9); e(an('Matsch'),'glibber',-6,.5,art='druck'); e(an('Genau')+.3,'glibber',-8,.4); e(an('Plane',3),'boing',-10,hoehe=.8); e(an('Und die')+.3,'donner',-10,1.2); e(an('Steht noch')-.02,'holzklotz',-5); e(an('noch')+.02,'holzklotz',-6,hoehe=1.15)
# 9 Decke und Wurst
e(an('rückt'),'schlurf',-8,.5); e(an('Seite'),'plopp',-13,hoehe=.7); e(an('Vier Leute')+.1,'abstellen',-13); e(an('Eine Decke')-.05,'wusch',-10); e(an('Decke'),'rascheln',-8,.6); e(an('Wurst',2),'kauen',-9,.5); e(an('alle'),'kauen',-11,.4); e(an('alle')+.05,'aufatmen',-11,.5)
# 10 Bens Satz: ganz leise
e(an('Strahlt'),'glitzer',-13,.8); e(an('schönste'),'herz',-13,.35); e(an('arm')+.02,'einschlag',-12,.6,art='tief'); e(an('sein')+.15,'seufzer',-9,.5)
# 11 Naechster Sommer
e(S11,'wusch',-8); e(S11+.1,'schritte',-9,.9); e(an('Plane',4)-.4,'rascheln',-6,.5); e(an('Plane',4)-.05,'tada',-8,.8); e(an('Und Leas Papa')-.06,'wusch',-8,.5); e(an('Und Leas Papa')+.5,'glitzer',-12,.6); e(tE-.3,'kette',-10,.25); e(tE,'schalter',-1,vorn=1); e(tE+.02,'einschlag',-4,.8,vorn=1,art='tief'); e(tE+.05,'glitzer',-4,1.3); g=an('gefunden')+.48; e(g,'schreck',-5); e(g+.03,'plopp',-7,hoehe=.6); e(g+.45,'kichern',-8,.6,hoehe=.7); e(g+1.1,'boing',-9,hoehe=.8)
T.fertig()
