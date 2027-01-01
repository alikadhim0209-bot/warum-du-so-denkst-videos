# Geraeusche der Folge kiste, an Woertern festgemacht. Nach der echten Aufnahme: python3 arbeit/kiste/src/kiste_ton.py, dann werkzeug/neue_folge.sh kiste ton
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[3]/'werkzeug'))
from wortton import Ton
T = Ton('kiste'); an, ende, e_, bett, E = T.an, T.ende, T.e, T.bett, T.E
def e(t, name, db, *a, **o):
    if name == 'aufprall': o.setdefault('art', 'dumpf')
    e_(t, name, db, *a, **o)
def reihe(t, n, d, name, db, dauer=.2, h=1, dh=0):
    for i in range(n): e(t+i*d, name, db, dauer, hoehe=h+dh*i)
def ratsch(t, db=-4):
    e(t, 'holzbruch', db, .5, vorn=1); e(t, 'papier', db-3, .6); e(t+.03, 'aufprall', db-3, .5); e(t+.12, 'rascheln', db-7, .9)
def klingel(t, db, n=1, h=1):
    for i in range(n): e(t+i*1.5, 'klingeln', db, 1.0, hoehe=h)
S = dict(regel='Opa wird bald', t1='Tag eins', liest='Tom liest ihn', klebt='Dann klebt er', t3='Tag drei', flug='Sie schiebt sie', nacht='Nachts um drei', opa='Und Opa Der sitzt', t10='Tag zehn', t20='Tag zwanzig', t30='Tag dreißig', wehr='Die Feuerwehr wartet', fest='Tom stellt seine', schade='Schade', tuer='Da geht die Tür', drei='In allen drei', nurpia='Nur Pia hat', brille='Tom nimmt die', lacht='Und Opa Der lacht', drau='Und draußen freut', jahr='Ein Jahr später', rat='Nach einer Sekunde', seit='Und seitdem ist', wer='Und wer wartet')
def v(k):
    try: return an(S[k])-.06
    except KeyError: return 10.0
for k in S: globals()[k] = v(k)
ruf, rufe = an('Ruf mich an'), ende('Ruf mich an')
# Betten
k = lambda a,b,d,art,**o: bett('klangteppich',a,b,d,art=art,**o)
bett('raumton',0,ruf-1.6,-38,aus=.2); bett('grillen',nacht,opa,-38); bett('stadtbett',flug,nacht,-27,art='einkauf'); bett('wind',t10,t20,-33); bett('grillen',t20,t30,-37); bett('stadtbett',wehr,fest,-34,art='cafe'); bett('raumton',drei,E,-38,ein=1)
k(0,regel,-19,'treibend',ein=.03); k(regel,t1,-21,'verspielt'); k(t1,an('Er hält genau'),-22,'spannung'); k(an('Er hält genau'),an('Ratsch')-.1,-19,'treibend',aus=.05); k(liest,t3,-22,'verspielt',ein=.3); k(t3,nacht,-21,'verspielt'); k(nacht,opa,-20,'spannung',aus=.4)
k(opa,t10,-25,'ruhig',ein=.6,aus=.5); k(t10,t20,-22,'verspielt'); k(t20,t30,-25,'traurig',ein=.5,aus=.5); k(t30,fest,-20,'treibend'); k(fest,an('Opa guckt Tom'),-22,'verspielt'); k(an('Opa guckt Tom'),an('Opa nickt')-.1,-22,'spannung',aus=.5)
k(tuer+.4,an('Pia guckt auf'),-22,'verspielt',ein=.1,aus=.4); k(nurpia+.4,an('Nein hat')-.1,-26,'ruhig',ein=1); k(an('Seitdem ruft'),brille,-23,'ruhig',ein=.8,aus=.8); k(brille,lacht,-25,'traurig',ein=.8,aus=.4); k(lacht,jahr,-18,'treibend',ein=.05); k(jahr,an('Ratsch',2)-.1,-21,'spannung'); k(rat,seit,-20,'verspielt'); k(seit,E-.05,-21,'ruhig',ein=.3,aus=.3)
# Haken
ratsch(0,-3); reihe(.25,8,.17,'rascheln',-10,.2,1.1); e(.5,'menge_erschrickt',-11,.8); e(1.0,'papier',-7,.5); e(1.5,'kichern',-10,.7); e(an('Darauf steht')-.05,'wusch',-12); e(an('Nicht öffnen'),'stempel',-5); e(an('Und die Jüngste')-.05,'wusch',-12); e(an('Und die Jüngste')+.3,'kichern',-9,.6)
ratsch(an('reißt sie'),-3); e(an('reißt sie')+.3,'kinderlachen',-10,1.0); e(an('sofort auf'),'glitzer',-9,.8); e(an('Ganz ehrlich')-.05,'wusch',-12); reihe(an('Ganz ehrlich')+.5,5,.35,'stoppuhr',-11,.25)
e(regel,'knarzen',-12,.5); e(regel+.5,'oma_hm',-12,.5,hoehe=.6); e(t1-9,'plopp',-9); e(t1-8.4,'wusch',-12); e(t1-7.3,'holzklotz',-7); e(t1-7.2,'aufprall',-6,.4); e(t1-5.6,'loeffel',-12,.3); e(t1-4.6,'ding',-10); e(t1-3.2,'schritte',-10); reihe(t1-2.6,4,.35,'kinderlachen',-13,.4); e(t1-1,'boing',-9)
# Tag 1
e(t1,'papier',-7,.5); e(t1+.12,'stempel',-6); reihe(t1+.4,5,.38,'schritte',-11); e(an('auf den Tisch'),'abstellen',-5); e(an('auf den Tisch')+.02,'aufprall',-9,.3); e(an('Er guckt sie'),'knarzen',-12,.4); reihe(an('Die Kiste guckt')+.72,2,.25,'knarzen',-7,.2,1.5); e(an('Die Kiste guckt'),'plopp',-9)
e(an('Geld drin'),'kasse',-5,.8); e(an('Oder Gold'),'muenzen',-6,.9); e(an('Oder Gold')+.05,'glitzer',-8,.8); e(an('Oder der Schlüssel'),'kette',-8,.5); x=an('Er hält genau'); reihe(x,8,.2,'stoppuhr',-6,.15,1,.04); reihe(x,8,.24,'wusch',-17,.15,1.3)
r=an('Ratsch'); ratsch(r,-3); e(r+.35,'metall',-10,.5); e(r+.75,'kasse',-13,.5); e(an('Und drinnen')-.05,'wusch',-12); e(an('Zettel Tom')-.1,'boing',-9); e(liest+.1,'papier',-8,.4); e(an('knallrot')-.3,'zischen',-9,.9); e(an('knallrot'),'herz',-6,.8)
for i in range(5): e(klebt+.1+i*.45,'klebeband',-5-(i%2)*2,.42,hoehe=1+.05*i)
reihe(an('Mit sehr sehr'),3,.5,'klebeband',-5,.45,1,.1); e(an('Was auf dem Zettel'),'schlurf' if 0 else 'knarzen',-12,.4); e(an('Das verrät'),'plopp',-10)
# Tag 3
e(t3,'papier',-7,.5); e(t3+.12,'stempel',-6); e(t3+2,'ding',-8); reihe(an('Sie schüttelt'),6,.14,'holzklotz',-10,.12,1,.05); e(an('Sie schüttelt'),'rascheln',-7,.8); reihe(an('Sie horcht'),2,.45,'herz',-8,.4); w=an('auf die Küchenwaage'); e(w+.05,'abstellen',-6); reihe(w+.15,4,.11,'klick',-10,.06,1.3); e(w+.65,'ding',-7)
e(flug,'wusch',-12); bett('rad_rollt',flug+.1,an('Der Mann am'),-16); e(an('durch den Scanner'),'motor',-17,.8,art='alt'); e(an('Der Mann am')+.1,'reel_richtig',-10,.6); e(an('zuckt mit'),'boing',-10); e(an('Ein Zettel',2),'plopp',-9); e(an('Ein Zettel Ein Schatzplan')-.05,'luftholen',-8,.4); e(an('Ein Schatzplan'),'tada',-9,1.0)
e(nacht,'kirchenglocke',-13,1.5); reihe(nacht+.6,4,.45,'knarzen',-13,.25); e(an('Pinzette und'),'klick',-8); e(an('Stirnlampe'),'schalter',-5); e(an('macht sie die')+.15,'knarzen',-6,.9,hoehe=.8); e(an('Ohne einen einzigen'),'wischer',-10,.5); e(an('Ohne einen einzigen')+1,'glitzer',-9,.8); e(an('Sie liest'),'papier',-9,.4); e(an('genauso rot')-.3,'zischen',-9,.9); e(an('genauso rot')+.1,'herz',-7,.8); e(ende('nie erfahren')+.15,'schalter',-4)
# Opa abends
e(opa+.3,'knarzen',-13,.5); reihe(opa+.6,7,1.0,'stoppuhr',-15,.25); e(an('Mit Schnur'),'klick',-10); e(an('Mit Schnur')+.3,'kichern',-20,.4,hoehe=.6)
# Tag 10
e(t10,'papier',-7,.5); e(t10+.12,'stempel',-6); reihe(t10+.2,5,.33,'schritte',-11); e(an('Ich Nie'),'plopp',-9); e(an('Ich Niemals'),'plopp',-9,hoehe=1.3); reihe(an('Beide schwitzen'),8,.15,'tropfen',-7,.15,1,.05); e(an('Beide schwitzen')+.6,'platschen',-13,.4); e(an('Es sind vier'),'ding',-8)
# Tag 20
e(t20,'papier',-10,.5); e(t20+.12,'stempel',-9); e(t20+1.2,'seufzer',-13,.8,hoehe=.75)
a,b=an('Dreimal nimmt'),an('Dreimal legt')
for i in range(3): e(a+i*(b-a)/3+.1,'vibriert',-13,.3); e(a+i*(b-a)/3+.15,'klick',-10)
for i in range(3): e(b+.15+i*.55,'abstellen',-13,.2)
e(ende('wieder weg'),'seufzer',-13,.8,hoehe=.75); e(an('Ahnst du schon'),'papier',-13,.4)
# Tag 30
e(t30,'papier',-7,.5); e(t30+.12,'stempel',-6); e(t30+.5,'tada',-9,1.2); e(t30+.9,'applaus',-15,1.0); e(an('brennen achtzig'),'grillen' if 0 else 'zischen',-6,1.4); e(wehr+.1,'sirene',-15,1.3); e(wehr+.5,'funkgeraet',-12,.9); e(wehr+1.7,'motor',-18,1.0,art='lkw')
e(an('hin Zu'),'abstellen',-5); e(an('Wie neu')+.2,'klebeband',-9,.3); e(an('daneben'),'abstellen',-8); e(an('Kein einziger Kratzer'),'wischer',-10,.4); e(an('Kein einziger Kratzer')+.5,'glitzer',-9,.7); e(an('Opa guckt Tom'),'knarzen',-11,.4); e(an('Nein Opa'),'schlurf',-14,.4); e(an('Nein Opa')+.3,'herz',-9,.6); e(an('Er guckt Lea'),'knarzen',-11,.4); e(an('Ehrenwort'),'herz',-9,.6)
e(schade+.9,'seufzer',-13,.9,hoehe=.65); e(tuer+.12,'tuer_auf',-5,.7); e(tuer+.4,'reel_bumm_witz',-13,.7); reihe(tuer+.6,4,.22,'schritte',-9); e(an('Ihre Kiste hat'),'glitzer',-11,.7); e(an('Darin wohnt'),'glibber',-8,.7); e(an('Darin wohnt')+1.0,'glibber',-10,.5); e(an('Günther'),'plopp',-8)
e(an('Die hat sie'),'lachen',-12,.6,art='mann'); e(an('Pia guckt auf'),'knarzen',-15,.3); e(an('Opa doch schon'),'menge_erschrickt',-14,.7); e(an('Und dann holt')+.8,'rascheln',-10,.6); e(an('Ganz zerknittert'),'papier',-9,.8)
e(ruf-1.55,'reel_metall_anstieg',-9,1.35)
# echte Stille: nur Kerzen
import random; R=random.Random(3); t=rufe+.25
while t<drei-.1: e(t,'klick',-25-R.random()*5,.05,hoehe=1.2+R.random()*.6); t+=.07+R.random()*.22
# Wahrheit: leise
e(drei,'papier',-15,.4); e(an('Tom hat ihn'),'seufzer',-15,.8,hoehe=.8); e(an('Lea hat ihn'),'seufzer',-15,.8,hoehe=1.15); reihe(an('Und keiner hat angerufen'),3,.5,'stoppuhr',-15,.25)
e(nurpia+.6,'klick',-9); reihe(nurpia+.75,4,.16,'kette',-15,.13,1.3); klingel(an('Sofort Opa ich')-.05,-9); e(an('Opa ich hab')-.35,'klick',-8); e(an('Bist du böse')+.7,'schluchzen',-17,.6); e(an('Stimme hören')-.15,'reel_klang_klavier_a',-9,3.0)
reihe(an('Seitdem ruft'),8,.28,'papier',-15,.25,1,.03); e(an('Manchmal reden')+.5,'kinderlachen',-13,1.1); e(an('Manchmal reden')+.3,'glibber',-15,.4); e(an('Das geht auch'),'aufatmen',-16,.9)
e(an('ab Zum ersten')-.15,'klick',-10); e(an('ab Zum ersten')+.7,'schluchzen',-16,.7,hoehe=.8); e(an('Ohne einen Anruf')-.05,'wind',-18,1.4)
# Torte brennt
e(lacht+.5,'lachen',-6,1.0,art='mann'); f=an('Jetzt guckt nicht'); e(f,'zischen',-9,1.3); e(an('Die Torte brennt'),'dampf',-6,1.2); e(an('Die Torte brennt'),'menge_erschrickt',-8,.9); e(an('Die Torte brennt')+.1,'hupe',-15,.3); e(drau,'sirene',-13,1.2); w=an('freut sich die')+.45; e(w,'wasserstrahl',-5,1.3,vorn=1); e(w+.15,'platschen',-7,.5); e(w+.3,'zischen',-9,.8)
# Ein Jahr spaeter
e(jahr,'papier',-7,.5); e(jahr+.12,'stempel',-6); reihe(an('Wieder drei'),3,.3,'abstellen',-10); e(an('Wieder steht'),'wusch',-12); reihe(an('Ratsch',2)-.7,3,.22,'stoppuhr',-8,.15)
for n,h in ((2,-4),(3,-3),(4,-2)): ratsch(an('Ratsch',n),h-1)
e(rat,'kinderlachen',-10,1.2); e(rat+.2,'applaus',-13,1.4); z=an('Auf dem Zettel steht Geht'); e(z,'wusch',-13); g=an('Geht doch'); e(g-.4,'papier',-8,.4); e(g,'tada',-7,1.0)
# Schluss: besetzt
klingel(seit+.3,-13); klingel(seit+1.0,-14,1,1.25); klingel(an('besetzt')-.05,-8); klingel(an('besetzt')+.2,-10,1,1.25); e(seit+1.9,'lachen',-10,.8,art='mann'); klingel(wer+1.0,-15); klingel(wer+1.7,-16,1,1.25); klingel(ende('deinen Anruf')+.1,-9); klingel(ende('deinen Anruf')+.45,-11,1,1.25)
T.fertig()
