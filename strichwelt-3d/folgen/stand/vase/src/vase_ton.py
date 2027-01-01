# Geraeusche der Folge vase, an Woertern festgemacht. Nach der echten Aufnahme: python3 arbeit/vase/src/vase_ton.py, dann neue_folge.sh vase ton
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[3]/'werkzeug'))
from wortton import Ton
T = Ton('vase'); an, ende, e, bett, E = T.an, T.ende, T.e, T.bett, T.E
B,V,M,W,N,R,Z = an('Auf dem')-.1, an('Vase'), an('Mama schreit')-.05, an('Warst',2), an('Du sagst')-.05, an('Vor zehn')-.06, an('Du machst')-.06
P,O,J,A,S,L,K,C = an('Papa streckt')-.06, an('Oma')-.08, an('Jetzt')-.08, an('Du sagst alles'), an('Da schiebt')-.06, an('Ich wollte')-.06, an('Du guckst')-.02, an('Ich zähle')-.1
SA,SW,F,Q = an('Sagst du es')-.06, an('Schweigst')-.06, an('Verraten')-.06, an('Was machst')
fall = an('Dann')-.3; klirr = fall+(2*.5/9.8)**.5
# Betten und Musik
bett('raumton',0,E,-34); bett('gemurmel:nah' if False else 'gemurmel',0,.12,-20,ein=.01,aus=.05)
bett('klangteppich',.05,B,-20,ein=.03,art='treibend'); bett('klangteppich',B,M-.1,-22,art='traurig'); bett('klangteppich',N,R-.05,-21,art='spannung'); bett('vogelzwitschern',R,fall,-28); bett('klangteppich',R,fall-.05,-22,ein=.05,aus=.05,art='verspielt')
bett('klangteppich',Z,an('tritt')-.1,-21,aus=.05,art='spannung'); bett('klangteppich',an('Er schüttelt'),P,-24,art='traurig'); bett('klangteppich',P,O,-20,art='treibend'); bett('klangteppich',O,J,-22,art='verspielt'); bett('klangteppich',J,S-.5,-19,aus=.1,art='spannung')
bett('klangteppich',L+.1,K,-24,art='ruhig'); bett('klangteppich',C,an('Deinem')-.05,-21,art='spannung'); bett('klangteppich',an('Deinem'),an('Zwei')-.1,-22,art='traurig'); bett('klangteppich',SA,Q-.45,-19,aus=.1,art='spannung')
# 1 Der Finger, die Koepfe
e(0,'wusch',-3,.3,vorn=1); e(.14,'einschlag',-4,.7,vorn=1,art='tief'); e(.14,'aufprall',-8,.4,art='dumpf'); e(.5,'loeffel',-10,.4); z=an('zeigt'); e(z-.03,'wusch',-7,.3); e(z+.1,'einschlag',-9,.4,art='tief'); x=an('Und die'); e(x-.05,'stuhl',-8,.5); e(an('die ganze'),'knarzen',-10,.3,hoehe=1.3); e(an('Familie')-.05,'knarzen',-10,.3); d=an('dreht'); e(d-.15,'wusch',-10); e(d+.15,'oma_schreck',-7,.6); e(d+.5,'hund',-13,.4,hoehe=1.2)
# 2 Scherben
e(B,'wusch',-7); e(B+.35,'glasbruch',-11,.5,hoehe=1.5); e(an('liegt'),'klingeln',-14,.4); e(V,'schreck',-7); e(V,'klavier',-9,1.2); h=an('hundert')
for i in range(4): e(h+i*.16,'muenze',-12-i%2,.2,hoehe=1.3+.15*i)
u=an('Die von')+.05; e(u,'wusch',-10); e(an('Uroma'),'glitzer',-9,.7); e(an('Uroma')+.05,'ding',-9)
# 3 Mama fluestert, die Uhr tickt
e(M,'wusch',-11); e(an('Sie fragt'),'knarzen',-9,.9,hoehe=.8); e(an('ganz leise'),'stoppuhr',-9,3.4); e(an('ganz leise'),'herz',-10,1.2); e(W+.8,'herz',-6,1.2); e(W+1.9,'herz',-5,.9); e(an('Leise'),'einschlag',-9,.7,art='tief'); e(an('viel'),'luftholen',-9,.5)
# 4 Gabel, Blick, Rueckblende
e(N,'wusch',-12); e(N+.3,'loeffel',-7,.3); e(N+.68,'glibber',-4,.35); a=an('Aber du')-.05; e(a,'wusch',-12); e(a+.2,'schlurf',-11,.3,hoehe=.7); e(an('doch'),'herz',-8,.5)
e(R,'kamerablitz',-5,.6); e(R+.02,'reel_kamerablitz',-7,1.2); b=an('Dein Bruder',2)
for i in range(5): e(b-.45+i*.3,'wischer',-11,.2,hoehe=1.5+.1*(i%2))
e(an('Mit Vase')+.1,'schreck',-3,vorn=1); e(fall,'sturzpfeifen',-12,.28); e(klirr,'glasbruch',0,1.0,vorn=1); e(klirr,'einschlag',-3,.7,vorn=1,art='tief'); e(klirr+.01,'aufprall',-5,.5,art='dumpf'); e(klirr+.3,'klingeln',-10,.5)
for i in range(3): e(klirr+.45+i*.17,'muenze',-11-i,.2,hoehe=1.5+.1*i)
e(an('ohne'),'boing',-9,.5,hoehe=.75); e(an('ohne')+.35,'tropfen',-9,.3)
# 5 Tritt
e(Z,'kamerablitz',-12,.3); m=an('Mund')-.1; e(m,'luftholen',-5,.6); t=an('tritt'); e(t,'aufprall',-1,.5,vorn=1,art='dumpf'); e(t+.01,'holzklotz',-5); e(t+.02,'loeffel',-8,.3); e(t+.28,'wusch',-9); j=an('jemand'); e(j,'aufprall',-4,.4,art='dumpf'); e(an('unterm')+.1,'aufprall',-5,.4,art='dumpf'); k=an('Er schüttelt')-.06; e(k,'wusch',-11); e(k+.3,'rascheln',-14,.3); e(an('Ganz klein'),'tropfen',-8,.3); e(an('klein')+.1,'schluchzen',-14,.5)
# 6 Papa
e(P,'wusch',-10); h=an('Hand')-.15; e(h,'wusch',-6,.3); e(h+.2,'einschlag',-7,.7,art='tief'); e(an('Eine Woche'),'holzklotz',-9); e(an('kein'),'holzklotz',-9); y=an('Handy'); e(y,'reel_falsch',-8,.9); g=an('Dein Handy')-.1; e(g,'wusch',-10); e(g+.2,'rascheln',-7,.3); e(g+.35,'knarzen',-10,.3,hoehe=1.5); e(an('Für seine'),'wusch',-11); e(an('Vase',4),'glasbruch',-13,.4,hoehe=1.3)
# 7 Oma, Hund
e(O,'wusch',-11); e(an('schüttelt',2),'oma_hm',-4,.9); e(an('Kopf',2),'seufzer',-10,.5); g=an('Sogar')-.06; e(g,'wusch',-11); e(an('Hund')-.1,'hund',-9,.5,hoehe=.85); e(an('guckt weg'),'boing',-10,.4,hoehe=.8); e(an('weg',1)+.05,'seufzer',-10,.5,hoehe=.7)
# 8 Zettel: Ansteigen, dann still
e(J,'wusch',-9); e(J+.1,'stuhl',-7,.5); e(an('reicht'),'einschlag',-7,.6,art='tief'); e(A-.1,'luftholen',-2,.8,vorn=1); e(S-2.3+.1,'reel_metall_anstieg',-6,2.3); e(S+.02,'wusch',-11); e(S+.3,'papier',-3,.8,vorn=1); e(an('einen Zettel'),'papier',-7,.4,hoehe=1.3); e(an('zu',1) if False else L-.35,'herz',-8,.6)
e(L,'papier',-5,.6,hoehe=1.1)
for w in ('wollte','putzen','Für Mamas','Geburtstag'): e(an(w),'malen',-13,.35)
g=an('Guck'); e(g,'plopp',-9); e(an('hinter'),'knarzen',-9,.6,hoehe=1.2)
# 9 Kuchen
e(K,'wusch',-8); e(K+.1,'tuer_auf',-11,.5); e(an('Da steht')+.1,'reel_klang_klavier_a',-3,4.0,vorn=1); e(an('Kuchen'),'glitzer',-9,1.0); s=an('Ganz schief'); e(s,'knarzen',-12,.4,hoehe=1.6); e(an('gebacken'),'aufatmen',-11,.6); e(an('morgen'),'glitzer',-12,.7)
# 10 zaehlen
e(C,'wusch',-9); e(C+.3,'einschlag',-10,.5,art='tief'); o=an('Eins'); e(o,'holzklotz',-3,vorn=1); e(o+.01,'einschlag',-6,.7,art='tief'); d=an('Deinem')-.08; e(d,'wusch',-12); e(d+.1,'stoppuhr',-11,2.2); e(an('läuft')+.1,'tropfen',-4,.3); e(an('Träne'),'schluchzen',-10,.7); z=an('Zwei'); e(z,'holzklotz',-2,vorn=1); e(z+.01,'einschlag',-5,.7,art='tief')
# 11 Kuchen oder Handy
e(SA,'wusch',-8); e(an('Überraschung',2),'glitzer',-10,.6); e(an('kaputt')-.25,'knarzen',-8,.4,hoehe=1.2); e(an('kaputt'),'schreck',-7); e(SW,'wusch',-7); e(SW+.3,'herz',-8,1.2); w=an('weg',2); e(w,'schnappen',-4); e(w+.05,'wusch',-8,.3); e(w+.1,'rascheln',-9,.3)
# 12 die Frage
e(F,'wusch',-10); e(an('Verraten'),'papier',-4,.3); e(an('Verraten')+.02,'holzklotz',-6); e(an('schweigen'),'papier',-4,.3); e(an('schweigen')+.02,'holzklotz',-6,hoehe=1.2); e(an('Oder'),'luftholen',-9,.5); e(Q-.22,'reel_bass_einschlag',-1,2.2,vorn=1); e(Q+.35,'herz',-5,1.3); e(E-.95,'tropfen',-7,.3)
T.fertig()
