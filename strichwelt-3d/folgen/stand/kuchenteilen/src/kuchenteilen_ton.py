# Geraeusche der Folge kuchenteilen, an Woertern festgemacht. Nach der echten Aufnahme: python3 arbeit/kuchenteilen/src/kuchenteilen_ton.py, dann neue_folge.sh kuchenteilen ton
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[3]/'werkzeug'))
from wortton import Ton
T = Ton('kuchenteilen'); an, ende, e, bett, E = T.an, T.ende, T.e, T.bett, T.E
S2,S3,S4,S5,S6 = an('Ein Kuchen')-.06, an('Tim weint')-.06, an('Paul hört')-.07, an('Ab jetzt')-.06, an('Dann holt')-.06
S7,S8,S9,S10,S11 = an('Und Tim',2)-.07, an('Nach zwei')-.06, an('Tim guckt links')-.07, an('Denn hinter')-.06, an('Abends')-.07
st, fa = an('hört auf')+.2, an('kauen')+.02
tD, tP, tG, tDe = an('Drama')-.06, an('perfekt')-.07, an('Paul hat gewonnen')-.06, an('Denkt er')-.05
tN, tS, tSt, tU, tH = an('Nein danke')-.05, an('satt')+.05, an('Stand',2)-.04, an('Und Paul')-.07, an('Holt schon')-.06
# Betten je Ort
bett('raumton',0,E,-35); bett('grillen',0,S2,-29); bett('vogelzwitschern',S2,st,-32); bett('vogelzwitschern',S5,S6,-32); bett('grillen',S6,S7,-29); bett('vogelzwitschern',S7,S9,-33); bett('vogelzwitschern',S10,S11,-32); bett('grillen',S11,E,-30)
bett('klangteppich',0,S2,-20,ein=.05,art='spannung'); bett('klangteppich',S2,S3,-22,art='verspielt'); bett('klangteppich',S3,an('Da kommt')-.05,-23,art='traurig'); bett('klangteppich',an('Da kommt')-.05,st,-22,aus=.05,art='treibend')
bett('klangteppich',S5,tD-.05,-20,ein=.03,aus=.05,art='treibend'); bett('klangteppich',S6,S7,-20,art='spannung'); bett('klangteppich',S7,S8,-24,art='verspielt'); bett('klangteppich',S8,tP-.25,-21,aus=.1,art='spannung'); bett('klangteppich',tP+.05,tDe,-20,ein=.03,aus=.05,art='treibend')
bett('klangteppich',S9,an('Und sagt')-.1,-21,aus=.2,art='spannung'); bett('klangteppich',S10,S11,-22,art='verspielt'); bett('klangteppich',S11,tU-.1,-21,aus=.1,art='treibend'); bett('klangteppich',tH+.1,E-.3,-20,ein=.03,art='verspielt')
# 1 Laser
e(0,'klick',-5); e(.02,'vibriert',-10,.9,hoehe=1.5); e(.05,'einschlag',-7,.6,art='tief'); e(.5,'glitzer',-12,.7); e(an('Laser')-.1,'vibriert',-9,.5,hoehe=1.8); e(an('Laser')+.1,'ding',-11); e(an('Und verliert')-.06,'wusch',-10); e(an('trotzdem'),'reel_bumm_witz',-7,1.2); e(an('Gegen')-.06,'wusch',-12); e(an('Gegen')+.2,'kauen',-7,.9); e(an('Bruder')+.1,'plopp',-12,hoehe=1.2)
# 2 Kruemel und Berg
e(S2,'wusch',-10); e(S2+.15,'glitzer',-10,.9); e(an('Brüder'),'kinderlachen',-12,.6); e(an('Paul ist')-.06,'wusch',-12); e(an('teilt'),'metall',-9,.4,hoehe=1.4); e(an('immer'),'lachen',-12,.6,art='mann',hoehe=1.5); e(an('Ein Krümel')-.06,'wusch',-13); k=an('Krümel'); e(k-.02,'plopp',-4,vorn=1,hoehe=1.5); e(k+.15,'tropfen',-9,.3); b=an('Ein Berg')-.1
for i in range(7): e(b+i*.14,'platschen',-8+.4*i,.3,art='kuchen',hoehe=.8+.06*i)
e(an('Berg'),'einschlag',-5,.7,vorn=1,art='tief'); e(an('Paul',2)+.1,'tada',-10,.7)
# 3 Regel
e(S3,'schluchzen',-5,.9); e(an('kaut')-.3,'kauen',-5,.8); o=an('Da kommt')-.06; e(o,'tuer_auf',-8,.5); e(o+.15,'schritte',-6,.5); e(an('Neue Regel')-.05,'holzklotz',-5,vorn=1); e(an('Regel'),'ding',-9); e(an('Paul teilt')-.06,'wusch',-10); e(an('teilt',2),'holzklotz',-6); e(an('Und Tim')-.06,'wusch',-10); e(an('sucht'),'glitzer',-9,.7)
# 4 Stille: kauen hoert auf, Kruemel faellt
e(S4,'kauen',-4,max(.2,st-S4)); e(st,'reel_bass_einschlag',-7,1.0); e(fa,'plopp',-7,hoehe=.8); e(fa+.33,'tropfen',-4,.3,vorn=1)
# 5 Messen
e(S5,'wusch',-8); e(S5+.3,'metall',-9,.3); e(an('gemessen'),'stoppuhr',-9,.7); l=an('Lineal')-.3; e(l,'wusch',-12); e(l+.1,'klick',-6); e(l+.3,'klick',-8,hoehe=1.3); w=an('Mit der Waage')-.06; e(w,'kette',-7,.6); e(w+.25,'metall',-8,.5,hoehe=.8); u=an('Mit der Lupe')-.06; e(u,'wusch',-11); e(an('Lupe'),'glibber',-8,.4,hoehe=1.3); c=an('Eine Kirsche')-.06
for i in range(4): e(c+.1+i*.42,'plopp',-7,hoehe=.9+.25*(i%2))
e(tD,'donner',-3,1.0,vorn=1); e(tD,'einschlag',-2,.8,vorn=1,art='tief'); e(tD+.02,'schreck',-6)
# 6 Laser und Bauhelm
e(S6+.05,'wusch',-10,hoehe=.8); e(S6+.3,'metall',-9,.4); L=an('Laser',2); e(L-.08,'klick',-4); e(L-.05,'vibriert',-7,.8,hoehe=1.6); e(L,'einschlag',-7,.5,art='tief'); h=an('Bauhelm')+.05; e(h-.35,'sturzpfeifen',-12,.35); e(h,'holzklotz',-2,vorn=1,hoehe=.8); e(h+.02,'boing',-9); z=an('Er zählt')-.06; e(z,'wusch',-13)
for i in range(9): e(z+.08+i*.143,'klick',-8,hoehe=1+.05*(i%4))
e(z+.1,'malen',-8,1.2); e(an('Einzeln')-.08,'einschlag',-5,.7,vorn=1,art='tief'); e(an('Einzeln')+.05,'papier',-8,.5)
# 7 Tim
e(S7,'wusch',-13); e(S7+.25,'knarzen',-12,.3,hoehe=1.4); e(an('Wartet')+.1,'knarzen',-13,.3,hoehe=1.2); v=an('verschwindet')-.1; e(v,'schritte',-7,.8); e(v+.45,'tuer_auf',-9,.5); e(an('kurz'),'loeffel',-12,.4); e(an('Und wartet')-.05,'plopp',-11); e(an('wartet',2)+.1,'lecken',-6,.5); e(an('wartet',2)+.4,'knarzen',-13,.25,hoehe=1.4)
# 8 Perfekt
e(S8,'stoppuhr',-6,max(.5,tP-S8-.3)); e(tP-1.05,'reel_metall_anstieg',-11,.85); e(tP+.05,'reel_richtig',-4,1.2,vorn=1); e(tP+.05,'glitzer',-9,1.0); e(an('gleich'),'ding',-8); e(an('Bis auf')-.06,'wusch',-13); q=an('Krümel',3); e(q-.4,'herz',-9,.35); e(q,'klick',-4,vorn=1); e(q+.1,'glitzer',-9,.5); e(tG,'tada',-4,1.1,vorn=1); e(tG+.05,'applaus',-10,1.1); e(tDe,'kassette' if False else 'klick',-7); e(tDe+.1,'oma_hm',-13,hoehe=1.4)
# 9 Nein danke
e(an('links')-.1,'wusch',-13,hoehe=1.2); e(an('links')+.1,'herz',-8,.35); e(an('Tim guckt rechts')+.1,'wusch',-13,hoehe=1.3); e(an('rechts')+.1,'herz',-6,.35); e(tN-.02,'plopp',-9); e(tN+.55,'tropfen',-9,.3); e(tS,'holzklotz',-5,hoehe=.7); e(tS+.02,'einschlag',-3,.8,vorn=1,art='tief'); e(tS+.15,'seufzer',-10,.4)
# 10 Torte
d=an('hinter der')-.05; e(S10,'wusch',-11); e(d,'tuer_auf',-5,.6); e(d+.35,'knarzen',-9,.4); e(an('Torte')-.1,'glitzer',-6,.6)
for i in range(4): e(tSt+i*.09,'schnappen',-5,.15,hoehe=1+.1*i)
e(tSt+.05,'einschlag',-7,.5,art='tief'); m=an('Oma wischt')-.06; e(m,'wusch',-12); e(m+.3,'rascheln',-6,.9); e(an('Mund'),'lachen',-9,.8,art='oma'); e(an('ab')+.05,'kichern',-10,.5)
# 11 Sofa
e(S11,'wusch',-9); e(S11+.1,'knirschen',-8,.5); e(an('Mama'),'schlurf',-6,.6); e(an('Papa'),'knarzen',-7,.5); e(an('Sofa'),'schlurf',-6,.5,hoehe=.8); e(an('Tim bringt')-.07,'schritte',-8,.7); e(an('Säge'),'boing',-7,hoehe=1.3); e(an('Einer teilt')-.06,'wusch',-13); e(an('aus',2)+.05,'ding',-11)
e(tU+.1,'klick',-5); e(tU+.12,'vibriert',-7,.9,hoehe=1.6); e(tU+.14,'einschlag',-7,.5,art='tief'); e(tH,'wusch',-7); e(tH+.25,'metall',-10,.3); e(an('Laser',3),'reel_bumm_witz',-3,1.4,vorn=1); e(an('Laser',3)+.5,'kichern',-7,.7); e(E-.9,'glitzer',-12,.7)
T.fertig()
