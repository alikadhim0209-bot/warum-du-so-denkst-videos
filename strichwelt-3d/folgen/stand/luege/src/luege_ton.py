# Geraeusche der Folge luege, an Woertern festgemacht. Nach der echten Aufnahme: python3 arbeit/luege/src/luege_ton.py, dann neue_folge.sh luege ton
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[3]/'werkzeug'))
from wortton import Ton
T = Ton('luege'); an, ende, e, bett, E = T.an, T.ende, T.e, T.bett, T.E
S2, S3, S4, S5 = an('Eine Stunde')-.1, an('Nach drei')-.1, an('Jetzt hat')-.1, an('Papa kommt')-.1
S6, S7, tK, S8, S9, S10 = an('Da knallt')-.1, ende('verrückt')+.28, an('kleiner Kopf')+.25, an('Im Versuch')-.1, an('Nur das')-.1, an('Da kommt')-.1
kn = an('knallt')+.1
bett('raumton',0,E,-35); bett('vogelzwitschern',0,S8,-32); bett('gemurmel',S8,S9,-30); bett('vogelzwitschern',S9,E,-32)
bett('klangteppich',0,S2,-22,ein=.05,art='treibend'); bett('klangteppich',S2,S3,-23,art='ruhig'); bett('klangteppich',S3,S4,-22,art='verspielt'); bett('klangteppich',S4,S5,-20,aus=.1,art='spannung'); bett('klangteppich',S5,kn-.35,-21,aus=.15,art='spannung'); bett('klangteppich',kn+.25,S7,-19,ein=.05,art='treibend'); bett('klangteppich',S7,an('Die Wahrheit')-.1,-23,art='ruhig'); bett('klangteppich',an('Die Wahrheit')-.1,S8,-22,art='verspielt'); bett('klangteppich',S8,S9,-23,art='ruhig'); bett('klangteppich',S9,S10,-21,aus=.1,art='verspielt'); bett('klangteppich',S10,an('Papa hat')-.1,-19,ein=.03,aus=.1,art='spannung'); bett('klangteppich',an('Papa hat')-.1,E-.35,-22,art='verspielt')
# 1 Beweis
e(0,'glibber',-7,.6); e(.1,'kinderlachen',-12,.7); e(.3,'boing',-10); e(an('ins'),'oma_hm',-12,hoehe=.75); u=an('Und Papa'); e(u-.1,'rad_rollt',-8,.9); e(u+.25,'einschlag',-5,.8,vorn=1,art='tief'); e(u+.3,'metall',-10,.5); e(an('Konfettikanone')-.05,'tada',-8,1.1); e(an('Konfettikanone')+.3,'lachen',-10,.8,art='mann')
# 2 Verbot
e(S2,'wusch',-10); e(S2+.1,'stoppuhr',-9,1.2); e(an('Omas')-.2,'wusch',-11,hoehe=1.2); e(an('Omas'),'glitzer',-9,1.0); e(an('Nicht')-.05,'einschlag',-9,.6,art='tief'); e(an('Nicht')+.1,'oma_hm',-14,hoehe=.7); e(an('Nicht mal'),'wusch',-11); e(an('gucken'),'schreck',-13,hoehe=1.2); e(an('Tür')-.05,'knarzen',-8,.4); z=an('zu'); e(z+.12,'abstellen',-2,vorn=1,hoehe=.8); e(z+.14,'einschlag',-7,.6,art='tief')
# 3 Naschen
e(S3,'stoppuhr',-8,.95); e(an('guckt')-.05,'plopp',-9,hoehe=1.3); e(an('guckt')+.2,'oma_hm',-13,hoehe=1.4); e(an('Dann ein')-.05,'wusch',-13); e(an('Finger'),'glibber',-5,.45); e(an('Finger')+.35,'kauen',-9,.5); e(an('Dann das')-.05,'kichern',-10,.5); e(an('ganze')-.15,'wusch',-7,hoehe=1.2); g=an('Gesicht')-.1; e(g,'platschen',-2,.6,vorn=1); e(g+.02,'glibber',-4,.7); e(g+.05,'einschlag',-8,.6,art='tief')
# 4 Loch
e(S4,'wusch',-11); e(an('Loch')-.1,'einschlag',-6,1.0,art='tief',vorn=1); e(an('Loch')+.1,'glibber',-11,.5); e(an('In der')-.05,'wusch',-12); e(an('Form'),'boing',-10); e(an('Lilli',2),'ding',-9); e(an('Lilli',2)+.2,'kichern',-10,.6)
# 5 Verhoer
e(S5,'tuer_auf',-5,.7); e(S5+.3,'schritte',-8,.7); e(an('rein')+.1,'schreck',-8,hoehe=.9); e(an('Warst')-.05,'wusch',-12); e(an('Warst')+.1,'oma_hm',-14,hoehe=.75); n=an('Nein'); e(n,'rascheln',-12,.5); e(n+.05,'boing',-12); e(an('Mit einer')-.05,'wusch',-12); e(an('Kirsche'),'plopp',-7,hoehe=1.3); e(an('Kirsche')+.25,'ding',-10,hoehe=1.3); e(an('Das war'),'wusch',-11); e(an('Hund'),'hund',-9,.5); e(an('Hund')+.1,'schreck',-13,hoehe=1.2); e(an('Der Hund',2),'klavier',-60) if 0 else None; e(an('Der Hund',2)+.2,'stoppuhr',-13,.6); e(an('Plüsch')-.02,'knirschen',-16,.3); e(an('Plüsch')+.1,'einschlag',-9,.5,art='tief'); e(an('Plüsch')+.12,'boing',-9,hoehe=.8)
# 6 Konfetti: vorher fast still, dann drei Schichten
e(kn,'donner',-4,1.1,vorn=1); e(kn,'einschlag',0,1.2,vorn=1,art='tief'); e(kn+.01,'holzbruch',-5,.4); e(kn+.1,'rascheln',-7,1.4); e(an('Konfetti'),'tada',-5,1.2); e(an('Konfetti')+.2,'applaus',-14,1.2); tz=an('Papa tanzt')
for i in range(8): e(tz+i*.42,'schritte',-9,.25) if tz+i*.42<S7-.2 else None
e(tz,'lachen',-8,1.2,art='mann'); e(tz+.7,'wusch',-11); e(an('Ist der')-.05,'wusch',-12); e(an('verrückt'),'plopp',-11,hoehe=1.4); e(an('verrückt')+.18,'plopp',-11,hoehe=1.4); e(an('verrückt')+.36,'plopp',-11,hoehe=1.4)
# 7 Kopf
e(S7,'wusch',-11,hoehe=.8); e(S7+.2,'ding',-12); e(tK-.7,'wusch',-7,.8,hoehe=1.3); e(tK,'plopp',-6,hoehe=.7); e(tK+.1,'glitzer',-11,1.0)
for i in range(3): e(an('drei Sachen')+.2*i,'klick',-9,hoehe=1+.2*i)
w=an('Die Wahrheit'); [e(w-.05+i*.28,'loeffel' if i%2 else 'knarzen',-9,.3,hoehe=.8) for i in range(3)]; e(w+.2,'knarzen',-9,.5); e(an('festhalten')-.05,'wusch',-11); e(an('festhalten')+.05,'einschlag',-4,.7,vorn=1,art='tief'); e(an('festhalten')+.1,'abstellen',-7)
a=an('Etwas'); e(a-.05,'wusch',-11); e(a,'malen',-5,1.1); e(a+.35,'plopp',-11); e(a+.65,'plopp',-11,hoehe=1.2); e(an('erfinden')+.1,'hund',-13,.4,hoehe=1.5); e(an('erfinden')+.35,'kichern',-11,.5)
b=an('Und wissen'); e(b-.05,'wusch',-11); e(b+.05,'metall',-12,.4,hoehe=1.5); e(b+.3,'klick',-9); e(an('Papa war'),'schritte',-13,.5); e(an('nicht dabei'),'ding',-8); e(an('dabei'),'kichern',-10,.5)
# 8 Versuch
e(S8,'wusch',-11); e(S8+.4,'kichern',-14,.6); e(an('Kinder nicht')-.05,'plopp',-12); e(an('Spielzeug'),'loeffel',-8,hoehe=1.3); e(an('Spielzeug')+.15,'schlurf',-12,.5); v=an('Vier von'); e(v-.08,'wusch',-7); e(v+.1,'schreck',-10,hoehe=1.3)
for i in range(4): e(v+.1+i*.13,'plopp',-9,hoehe=1+.15*i)
e(an('fünf')-.05,'ding',-8); e(an('guckten'),'kinderlachen',-12,.7); e(an('Und wer')-.06,'wusch',-12); e(an('log'),'boing',-10); t0,t1=an('war bei')+.13,an('besser')-.05
for i in range(6): e(t0+(t1-t0)*i/5+.16,'holzklotz',-6,hoehe=.9+.08*i)
e(an('besser')-.02,'ding',-5,hoehe=1.2); e(an('besser')+.1,'tada',-9,.9)
# 9 Lecker
e(S9,'wusch',-12); e(S9+.3,'glibber',-13,.4); e(an('Durchhalten'),'klick',-11); e(an('Und Wie')-.05,'wusch',-12); e(an('Und Wie')+.2,'oma_hm',-14,hoehe=.75); e(an('Torte geschmeckt')+.05,'glitzer',-13,.6); l=an('Lecker'); e(l-.04,'ding',-7); e(l+.1,'kauen',-11,.3); e(ende('Lecker')-.07,'schnappen',-7); e(ende('Lecker')-.02,'schreck',-9,hoehe=1.3)
# 10 Oma
e(S10+.05,'tuer_auf',-2,.6,vorn=1); e(S10+.27,'einschlag',-4,.8,art='tief',vorn=1); e(S10+.35,'schritte',-7,.6); r=an('Wer war'); e(r-.06,'wusch',-9); e(r,'donner',-15,1.2); e(r+.35,'wusch',-11,hoehe=.8); e(r+.75,'wusch',-11,hoehe=.9); e(an('Torte',4),'metall',-60) if 0 else None; e(ende('meiner Torte')-.1,'klick',-10)
p=an('Papa hat'); e(p-.08,'schreck',-9,hoehe=.8); e(p+.1,'herz',-9,1.3); e(an('Sahne'),'glibber',-7,.5); e(an('Finger',2),'wusch',-9); e(an('Und er')-.06,'luftholen',-9,.5); e(an('zeigt')-.05,'wusch',-10); h=an('Hund',3); e(h,'boing',-6,vorn=1); e(h+.25,'hund',-9,.4,hoehe=1.3); e(h+.6,'seufzer',-10,.7); e(h+1.0,'kichern',-8,.7)
T.fertig()
