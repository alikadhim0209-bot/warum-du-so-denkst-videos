# Geraeusche der Folge abwasch, an Woertern festgemacht. Nach der echten Aufnahme: python3 arbeit/abwasch/src/abwasch_ton.py, dann neue_folge.sh abwasch ton
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[3]/'werkzeug'))
from wortton import Ton
T = Ton('abwasch'); an, ende, e, bett, E = T.an, T.ende, T.e, T.bett, T.E
W,S2,S3,G,D1,D2,D3,D4,D5 = an('Weil')-.06, an('Fünf Tage')-.06, an('Mama lächelt')-.07, an('Und geht'), an('Tag eins')-.06, an('Tag zwei')-.06, an('Tag drei')-.06, an('Tag vier')-.06, an('Tag fünf')-.06
N,U,H,TU,K,O,SE,V,P,M = an('Nur eins')-.06, an('Und jeden')-.06, an('Heute')-.06, an('Tür')+.08, an('Kerzen')-.06, an('Oma')-.04, an('Setz')-.06, an('Dein Vater')-.06, an('Papa spült')-.06, an('Am nächsten')-.06
hin, hin2 = an('hin'), an('hin',2); L = hin2+.42
# Betten und Musik
bett('raumton',0,E,-35); bett('vogelzwitschern',S2,D1,-32); bett('vogelzwitschern',M,E,-31); bett('grillen',U,K,-28); bett('grillen',P,M,-28)
bett('klangteppich',0,S2,-21,ein=.05,art='treibend'); bett('klangteppich',S2,S3,-23,art='ruhig'); bett('klangteppich',S3,G+.3,-20,aus=.1,art='spannung'); bett('klangteppich',D1,N,-21,ein=.05,art='verspielt'); bett('klangteppich',N,TU-.35,-20,aus=.08,art='spannung')
bett('klangteppich',K,an('Und wer')-.06,-19,ein=.03,art='ruhig'); bett('klangteppich',an('Und wer')-.06,O-.15,-20,aus=.1,art='spannung'); bett('klangteppich',O+.1,P,-22,art='verspielt'); bett('klangteppich',P,M,-20,art='treibend'); bett('klangteppich',M,an('Mama und')-.06,-23,art='ruhig'); bett('klangteppich',an('Mama und')-.06,L+.5,-19,aus=.1,art='spannung'); bett('klangteppich',L+1.0,E-.05,-21,ein=.03,aus=.1,art='verspielt')
# 1 Giesskanne
e(0,'glibber',-4,2.3,art='giessen',vorn=1); e(.1,'plopp',-9); e(.45,'schlurf',-7,.9); e(1.35,'schlurf',-8,.8,hoehe=1.2); e(an('Gießkanne'),'ding',-10); e(W,'wusch',-12); e(an('einen Satz'),'holzklotz',-10); x=an('Einen',2); e(x-.36,'sturzpfeifen',-10,.34); e(x,'glasbruch',-5,.45,hoehe=.9); e(x,'aufprall',-3,.6,vorn=1,art='dumpf'); e(x+.02,'loeffel',-7,.4); e(x+.2,'seufzer',-10,.4)
# 2 Der Satz
e(S2,'wusch',-8)
for i in range(5): e(S2+.12+i*.19,'papier',-7,.16,hoehe=1+.07*i)
b=an('Der Geschirrberg')-.1; e(b,'wusch',-13); e(b+.15,'loeffel',-9,.4,hoehe=.8); w=an('wackelt')
for i in range(4): e(w-.05+i*.17,'loeffel',-7+i%2,.3,hoehe=.75+.12*(i%3))
e(w-.05,'knarzen',-7,.7); p=an('Papa sagt')-.08; e(p,'wusch',-12); e(p+.1,'schlurf',-11,.5); a=an('Ach'); e(a+.1,'wusch',-10,.3); e(a+.65,'wusch',-11,.3); e(a+1.2,'wusch',-12,.3); e(an('Abwasch')+.1,'lachen',-13,.5,art='mann')
# 3 Mama
e(S3+.02,'herz',-9,.8); e(an('lächelt')+.1,'knarzen',-15,.5,hoehe=1.3); e(an('Sie legt')-.06,'wusch',-15); e(hin,'plopp',-1,vorn=1); e(hin+.01,'glibber',-8,.3); e(hin+.02,'einschlag',-10,.5,art='tief')
for i in range(3): e(G+i*.2,'schritte',-7)
# 4 Tage
e(D1,'papier',-6,.35); e(an('eins')-.1,'stempel',-7); e(D1+.35,'loeffel',-9,.3); e(an('Keiner'),'kauen',-10,.9); e(an('merkt')+.1,'loeffel',-10,.3,hoehe=1.3); e(D2,'papier',-6,.35); e(an('zwei')-.1,'stempel',-6); k=an('keine Gabeln'); e(k-.03,'wusch',-13); e(k+.1,'holzklotz',-8); e(k+.35,'schirm',-13,.5,hoehe=1.8); e(k+.75,'schirm',-15,.4,hoehe=1.9); q=an('Papa isst')-.06; e(q,'wusch',-12); e(q+.05,'glibber',-8,.5); e(q+.5,'schlurf',-5,.5); e(an('Schraubenzieher')-.05,'metall',-7,.4,hoehe=1.5); e(q+1.4,'schlurf',-5,.5,hoehe=1.1); e(an('Schraubenzieher')+.55,'kauen',-9,.5)
e(D3,'papier',-6,.35); e(an('drei')-.1,'stempel',-6); k=an('keine Teller'); e(k-.1,'knarzen',-7,.5); e(k+.45,'boing',-13,hoehe=1.5); z=an('Also')-.06; e(z,'wusch',-12); e(z+.05,'zischen',-13,.8); f=an('Frisbee')+.02; e(f-.4,'wusch',-13,.3); e(f,'platschen',-4,.5,art='kuchen'); l=an('fliegt')-.05; e(l-.1,'wusch',-5,.5,vorn=1); e(l+.1,'hubschrauber',-15,.35); g=an('weg'); e(g,'platschen',-1,.5,vorn=1,art='kuchen'); e(g,'einschlag',-6,.5,art='tief'); e(g+.12,'kinderlachen',-8,.45)
e(D4,'papier',-6,.35); e(an('vier')-.1,'stempel',-6); e(an('Der Topf'),'dampf',-15,.6); h=an('Haare')-.05; e(h-.3,'metall',-11,.25,hoehe=.8); e(h,'boing',-4,vorn=1); e(h+.05,'rascheln',-8,.5); e(h+.35,'metall',-9,.4); u=an('Und er hat')-.06; e(u,'wusch',-15); e(u+.1,'glibber',-11,.3); j=an('geblinzelt'); e(j,'plopp',-4,vorn=1); e(j+.28,'plopp',-6,hoehe=1.2); e(j+.1,'schreck',-3); e(j+.15,'einschlag',-7,.6,art='tief')
e(D5,'papier',-6,.35); e(an('fünf',2)-.1,'stempel',-6); g=an('Gießkanne',2); e(g,'eimer',-3,.5,vorn=1); e(g,'aufprall',-7,.5,art='dumpf'); e(g+.2,'seufzer',-10,.5)
# 5 komisch, sieben Uhr
e(N,'wusch',-13); e(an('komisch'),'oma_hm',-12,hoehe=.75); e(an('Mama hat'),'lecken',-15,.3); e(an('nie'),'glitzer',-10,.7); e(an('nie')+.1,'plopp',-9,hoehe=.6); e(U,'stoppuhr',-6,1.0); s=an('sieben'); e(s,'ding',-4,vorn=1); e(s,'kirchenglocke',-10,1.2); t=an('geht sie')-.1; e(t,'wusch',-13)
for i in range(3): e(t+.1+i*.22,'schritte',-9)
e(an('in die Garage'),'tuer_auf',-6,.5); e(an('Garage')+.1,'glitzer',-13,.6)
# 6 Tuer: leise, metallisches Ansteigen, Knall
for i in range(4): e(H+.15+i*.47,'knarzen' if i%2 else 'schritte',-12+i%2,.25)
e(H+.3,'herz',-10,1.5); r=an('reißt'); e(r-.1,'kette',-13,.3); e(r,'metall',-14,.3,hoehe=.8); e(r+.17,'metall',-11,.3,hoehe=1.1); e(r+.34,'metall',-9,.25,hoehe=1.5)
e(TU,'tuer_auf',-2,.6,vorn=1); e(TU,'einschlag',0,1.0,vorn=1); e(TU+.01,'aufprall',-3,.8,art='dumpf'); e(TU+.15,'luftholen',-9,.35)
for i in range(3): e(K+.02+i*.11,'streichholz' if False else 'zischen',-11,.15,hoehe=1.4+.2*i)
e(K+.05,'ding',-9); br=an('Braten'); e(br-.06,'metall',-6,.5,hoehe=1.4); e(br+.05,'dampf',-11,.9); e(br+.1,'glitzer',-9,.8); te=an('sauberer')+.1; e(te-.45,'wusch',-10); e(te,'tada',-3,1.3,vorn=1); e(te+.05,'glitzer',-6,1.3); e(an('Teller',2),'klingeln',-10)
q=an('Und wer')-.06; e(q,'wusch',-14); e(an('sitzt'),'kauen',-12,.6); e(an('daneben'),'herz',-9,.6); e(O,'rascheln',-7,.3); e(O+.02,'einschlag',-3,.9,vorn=1,art='tief'); e(an('eigene'),'lachen',-8,1.0,art='oma'); e(SE,'wusch',-13); e(SE+.12,'stuhl',-5,.6); e(SE+.55,'abstellen',-7)
e(V,'wusch',-12); e(V+.05,'rascheln',-12,.3); g=an('genauso'); e(g-.04,'kameraverschluss',-5); e(g,'einschlag',-7,.6,art='tief'); e(an('geguckt'),'boing',-12,hoehe=.8); x=an('Auch an')-.05; e(x,'wusch',-13); e(an('fünf',3),'stempel',-5,vorn=1); e(an('fünf',3),'einschlag',-8,.5,art='tief')
# 7 Nacht
e(P,'platschen',-7,.5); b=an('spült')
for i in range(4): e(b+i*.33,'wischer',-10,.25,hoehe=.9+.1*(i%2))
e(an('Nacht')+.05,'seufzer',-8,.5); x=an('Auch den')-.06; e(x,'wusch',-13); e(x+.15,'glibber',-8,.4); e(an('Topf',2),'wischer',-9,.25); e(an('mit den Haaren'),'rascheln',-7,.5); e(an('Haaren')+.1,'plopp',-9); d=an('Der wehrt')-.06; e(d,'schnappen',-1,vorn=1); e(d+.02,'knirschen',-5,.3); w=an('wehrt'); e(w,'platschen',-3,.7,vorn=1)
for i in range(3): e(w+.15+i*.28,'knarzen' if i%2 else 'schlurf',-7,.25,hoehe=1.3); e(w+.25+i*.28,'schnappen',-5,hoehe=.9+.1*i)
# 8 Morgen
e(M,'wusch',-12); e(M+.1,'glitzer',-7,1.0); e(M+.5,'ding',-8); x=an('Sohn')-.1; e(x,'wusch',-12); a=an('Ach',2); e(a+.1,'wusch',-10,.3,hoehe=1.3); e(a+.65,'wusch',-11,.3,hoehe=1.3); e(a+1.2,'wusch',-12,.3,hoehe=1.3); e(an('Wäsche'),'boing',-12,hoehe=1.4)
x=an('Mama und')-.06; e(x,'einschlag',-7,.8,art='tief'); e(an('gucken'),'knarzen',-13,.5,hoehe=1.3); e(an('gucken')+.2,'herz',-8,.9); e(an('Und legen')-.04,'wusch',-14); e(hin2,'plopp',-1,vorn=1); e(hin2+.07,'plopp',-3,hoehe=.85); e(hin2+.01,'einschlag',-9,.5,art='tief')
for i in range(3): e(hin2+.15+i*.13,'schritte',-8)
e(L,'wusch',-14); e(L+.3,'knarzen',-6,.6); e(L+.55,'knarzen',-6,.4,hoehe=.8); e(L+.65,'sturzpfeifen',-12,.3); e(L+.95,'glibber',-5,.3); e(L+.95,'plopp',-3,vorn=1); e(L+1.3,'boing',-6,.45,hoehe=.75)
T.fertig()
