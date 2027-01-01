# Geraeusche der Folge dreimal, an Woertern festgemacht. Nach der echten Aufnahme: python3 arbeit/dreimal/src/dreimal_ton.py, dann werkzeug/neue_folge.sh dreimal ton
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[3]/'werkzeug'))
from wortton import Ton
T = Ton('dreimal'); an, ende, e_, bett, E = T.an, T.ende, T.e, T.bett, T.E
def e(t, name, db, *a, **o):
    if name == 'aufprall': o.setdefault('art', 'dumpf')
    if name == 'schritte': o.setdefault('art', 'stein')
    e_(t, name, db, *a, **o)
def reihe(t, n, d, name, db, dauer=.2, h=1, dh=0):
    for i in range(n): e(t+i*d, name, db, dauer, hoehe=h+dh*i)
def rot(t, db=-13): reihe(t, 3, .33, 'stoppuhr', db, .2, .8)      # Welt Rot: strenge Uhr
def blau(t, db=-11): e(t, 'muenzen', db, .7); e(t+.15, 'glitzer', db-3, .6)   # Welt Blau: Geld und Glanz
def gruen(t, db=-13): e(t, 'vogelzwitschern', db, 1.3); e(t+.1, 'knarzen', db-4, .3)   # Welt Gruen: Voegel, altes Holz
def drei(t): rot(t, -12); e(t+.45, 'muenzen', -13, .4); e(t+.9, 'vogelzwitschern', -13, .8)
def knie(t): reihe(t, 9, .13, 'holzklotz', -11, .1, 1.5, .03); e(t, 'rascheln', -15, 1.0)
def atem(t, db=-9): e(t, 'luftholen', db, 1.5)
def fegen(t, n=3, d=.5, db=-10): reihe(t, n, d, 'wischer', db, .4); e(t+.3, 'kette', db-6, .4, hoehe=1.5)
k = lambda a,b,d,art,**o: bett('klangteppich',a,b,d,art=art,**o)
kl, kl2 = an('Klirr'), an('Klirr',2)
t1, t2, t3 = an('Tür eins')-.06, an('Tür zwei')-.06, an('Tür drei')-.06
z10, z18, warte, z36 = an('Vier Jahre später')-.06, an('Mo ist achtzehn')-.06, an('Warte')-.06, an('Mo ist sechsunddreißig')-.06
oh3, ruhe = an('Oh sagt er')-.06, an('Und dann sieht')-.06
mont, fr = an('Am Montag')-.06, an('Und was hat man')-.06
# Betten
bett('vogelzwitschern', 0, t1, -30); bett('raumton', t1, t2, -38); bett('raumton', t2, t3, -38); bett('vogelzwitschern', t3, z10, -28)
bett('raumton', z10, kl2-1.5, -38); bett('wind', an('Und setzt sich')-.06, an('Dann kommt dieser')-.06, -27, ein=.4, aus=.4); bett('wasserstrahl', an('Der Keller ist')-.06, an('Und der rote Mo')-.06, -25)
bett('vogelzwitschern', an('Die Sonne scheint')-.06, kl2-.2, -25); bett('vogelzwitschern', an('Ida lässt'), E, -30, ein=1)
k(0,kl-.1,-24,'spannung',aus=.05); k(kl+1.2,t1,-22,'verspielt',ein=.5); k(t1,an('Mo lernt an')-.06,-20,'treibend'); k(an('Mo lernt an'),t2,-23,'spannung'); k(t2,t3,-21,'verspielt')
k(t3,an('Er atmet ganz')-.1,-24,'spannung',aus=.3); k(an('Oh Und jetzt',1)+.9,z10,-23,'ruhig',ein=.5)
k(z10,an('Papa atmet tief')-.1,-21,'verspielt',aus=.3); k(an('Oh Und jetzt',2)+.6,z18,-24,'ruhig',ein=.2); k(z18,an('Der rote Mo parkt'),-22,'spannung'); k(an('Der rote Mo parkt'),an('Der blaue Mo ruft'),-23,'spannung'); k(an('Der blaue Mo ruft'),an('Der grüne Mo steht'),-21,'verspielt'); k(an('Der grüne Mo steht'),an('Jetzt denkst du')-.06,-24,'spannung')
k(an('Jetzt denkst du'),warte,-17,'treibend',ein=.05,aus=.04); k(z36,an('Und der rote Mo')-.06,-22,'verspielt'); k(an('Und der rote Mo'),an('Keiner weiß')-.06,-22,'treibend',aus=.3)
k(an('Keiner weiß')+.5,an('Dann kommt dieser'),-25,'traurig',ein=1,aus=.6); k(an('Die Sonne scheint'),kl2-.5,-24,'ruhig',ein=.5,aus=.2); k(an('Im Garten steht')+.3,ruhe-1.6,-23,'spannung',ein=.5,aus=.2)
k(an('Ida lässt'),an('Ida Papa hat'),-25,'ruhig',ein=1.2,aus=.6); k(an('Ida Papa hat')+.3,an('Dann nimmt sie'),-27,'traurig',ein=.8,aus=.8); k(mont,an('Die zwei gucken')-.06,-22,'verspielt',ein=.3); k(an('Irgendwoher kennen'),fr,-24,'verspielt',ein=.2); k(fr,E,-25,'ruhig',ein=.4,aus=.05)
# Haken
e(.02,'aufprall',-5,.3); e(.1,'wusch',-7,.5); e(an('Eine Scheibe')-.05,'wusch',-10,.5,hoehe=.8); e(kl,'glasbruch',-1,1.4,vorn=1); e(kl+.02,'aufprall',-6,.4); e(kl+.5,'kette',-12,.6,hoehe=1.5)
for i,x in enumerate((6.6,7.1,7.6)): e(x,'holzklotz',-10,.2,hoehe=.9+.15*i)
e(4.2,'schreck',-12,.5); e(9.5,'tuer_auf',-11,.6); e(11.4,'boing',-12,.5); e(13.4,'wusch',-13,.4); e(15.8,'plopp',-11); e(18.3,'oma_schreck',-10,.5); e(20.6,'kette',-13,.5,hoehe=1.5); e(22.4,'oma_hm',-9,.6)
# Rot
rot(t1+.1); e(an('Papa kommt raus'),'tuer_auf',-5,.6); reihe(an('Papa kommt raus')+.5,3,.3,'schritte',-9); e(an('wird er laut'),'aufprall',-8,.3); e(an('sehr laut'),'donner',-7,1.4); e(an('Ab in dein')+.3,'aufprall',-7,.4); reihe(an('Ab in dein')+.8,3,.3,'schritte',-12)
rot(an('Mo lernt an')); e(an('Pass auf mit'),'papier',-12,.4); e(an('Sondern'),'rad_rollt',-10,.8); e(an('Lass dich nicht'),'aufprall',-13,.2); e(an('erwischen'),'kichern',-12,.5)
# Blau
blau(t2+.1); e(an('Papa guckt nicht'),'tuer_auf',-9,.5); reihe(an('Papa guckt nicht')+.6,8,.17,'klick',-14,.08,1.5); e(an('Bezahl ich'),'kasse',-7,.8); e(an('Er wirft'),'wusch',-9,.4); reihe(an('durchs Loch')-.6,4,.2,'papier',-10,.2,1.2); e(an('durchs Loch')+.3,'oma_hm',-10,.6); e(an('regelt das'),'ding',-9,.9); blau(an('regelt das')+.6,-14)
# Gruen
gruen(t3+.1); e(t3+.8,'tuer_auf',-9,.6); e(an('Papa guckt auf'),'schritte',-12,.3); e(an('Er guckt auf'),'knarzen',-15,.3); atem(an('Er atmet ganz')+.25); e(an('Oh Und jetzt',1)-.95,'aufatmen',-13,.8); e(an('Mo heult'),'schluchzen',-5,1.0); e(an('den Besen'),'holzklotz',-10,.3)
fegen(an('Sie fegen Sie')-.06,2,.48); e(an('Sie klingeln')+.4,'tuerklingel',-7,1.0); e(an('Mo muss es')+.1,'tuer_auf',-12,.5); knie(an('Seine Knie',1)); s=an('Und vier Samstage')
for i in range(4): e(s+i*.72,'stempel',-9,.25,hoehe=1+.08*i); e(s+i*.72+.2,'wasserstrahl',-16,.45)
# Zehn
drei(z10); e(an('Mo ist zehn'),'boing',-8,.5); e(an('eine Fünf in'),'papier',-6,.5); e(an('eine Fünf in')+.1,'menge_erschrickt',-13,.7)
r=an('Der rote Mo vergräbt'); rot(r,-16); reihe(r+.3,3,.55,'stein',-9,.4); e(an('sie im Garten'),'papier',-9,.4); reihe(an('Da liegen schon'),11,.07,'plopp',-11,.1,.9,.05); e(an('Da liegen schon')+1,'kirchenglocke',-14,1.2)
blau(an('Der blaue Mo sagt')); e(an('der Lehrer ist')+.9,'seufzer',-13,.7,hoehe=1.4); e(an('Papa kauft ihm'),'klick',-9); e(an('neuen Lehrer')-.5,'wusch',-10,.5); e(an('neuen Lehrer'),'tada',-9,.9); p=an('Und ein Pony'); reihe(p,6,.13,'holzklotz',-8,.1,.8); e(p+.75,'kinderlachen',-11,.8)
e(an('Der grüne Mo legt'),'vogelzwitschern',-16,1.3); e(an('auf den Küchentisch'),'papier',-7,.5); atem(an('Papa atmet tief')+.05); e(an('Oh Und jetzt',2)-.42,'aufatmen',-14,.5)
# Achtzehn
drei(z18); e(an('achtzehn'),'boing',-9,.5); e(an('Papas Auto hat'),'motor',-15,.8,art='alt'); e(an('eine Beule'),'metall',-6,.6); e(an('Eine große'),'aufprall',-5,.6,art='blech'); e(an('Eine große')+.5,'metall',-12,.5)
r=an('Der rote Mo parkt'); e(r,'motor',-9,1.6,art='alt'); e(r+2.0,'bremsen',-13,.4); w=an('Drei Wochen lang'); reihe(w,3,.42,'stempel',-9,.25,1,.08); e(an('Er schläft keine'),'grillen',-16,2.0); rot(an('Er schläft keine')+.3,-14); e(an('Er schläft keine')+1.3,'seufzer',-14,.8)
b=an('Der blaue Mo ruft'); reihe(b+.2,2,.7,'vibriert',-13,.4); e(an('Kaputt'),'metall',-10,.4); blau(an('das andere')-.3,-12)
g=an('Der grüne Mo steht'); e(g+.2,'tuer_auf',-12,.5); reihe(an('Schlüssel')-.2,4,.16,'kette',-9,.13,1.4); e(an('Er sagt es selbst'),'luftholen',-13,.8); knie(an('Seine Knie',2))
j=an('Jetzt denkst du'); e(j,'applaus',-12,2.6); e(an('Klar'),'glitzer',-8,.6); e(an('Grün gewinnt'),'tada',-6,1.0); e(an('Ende Warte'),'menge_erschrickt',-16,.5); e(warte,'reel_falsch',-8,.7); e(warte+.25,'sturzpfeifen',-15,.7)
# Sechsunddreissig
drei(z36); e(an('sechsunddreißig'),'boing',-9,.5,hoehe=.85); e(an('Der grüne Mo hat'),'motor',-13,1.2,art='lkw'); e(an('eigene Firma'),'hupe',-12,.3); e(an('Er repariert'),'hammer',-11,.5); e(an('Er repariert')+.8,'klick',-9); q=an('Frau Krause ist'); e(q+.15,'wusch',-10,.4); e(q+.62,'glasbruch',-7,.8); e(q+1.2,'kichern',-10,.7,hoehe=.8)
h=an('Der blaue Mo steht'); reihe(h+.1,6,.5,'tropfen',-9,.3); v=an('Papa geht nicht'); reihe(v,3,.75,'vibriert',-11,.4); e(an('Zum ersten Mal'),'herz',-8,1.4); e(an('Der Keller ist'),'platschen',-10,.7); e(an('ein Schwimmbad'),'quietsch' if 0 else 'boing',-9,.4,hoehe=1.6); blau(an('Der Keller ist')+.8,-18)
r=an('Und der rote Mo'); reihe(r,2,.35,'schritte',-11); e(an('sieht perfekt'),'glitzer',-8,.7); e(an('Anzug'),'rascheln',-9,.4); e(an('Haus Lächeln'),'tuer_auf',-11,.4); e(an('Lächeln'),'ding',-9,.6)
e(an('dass er vor'),'papier',-9,.6); e(an('Arbeit verloren'),'schritte',-14,.3); e(an('Arbeit verloren')+.4,'schritte',-14,.3); e(an('Nicht mal seine'),'tuer_auf',-15,.4); reihe(an('Jeden Morgen'),5,.45,'schritte',-12,.3); e(an('Und setzt sich')+.1,'knarzen',-10,.5); e(an('acht Stunden')+.6,'seufzer',-10,1.1)
# Ida
d=an('Die Sonne scheint'); reihe(d,3,.45,'aufprall',-16,.15,1.5); e(an('Ein Ball fliegt'),'aufprall',-8,.3); e(an('Ein Ball fliegt')+.1,'wusch',-9,.6); e(kl2,'glasbruch',-2,1.3,vorn=1); e(kl2+.03,'aufprall',-7,.4); e(an('Im Garten steht')+.4,'kette',-15,.5,hoehe=1.5)
e(an('Ida Sechs'),'schreck',-15,.4,hoehe=1.5); e(an('Den Ball versteckt'),'rascheln',-10,.6); e(an('Genau wie er'),'klavier',-12,1.2)
atem(an('Der rote Mo holt')+.5,-7); e(an('Ganz viel Luft')+.3,'luftholen',-9,1.3,hoehe=.85); reihe(an('Er spürt schon'),3,.8,'herz',-7,.7); e(ruhe-1.45,'reel_metall_anstieg',-8,1.4)
# ab hier echte Stille: nur die Knie, ganz leise
reihe(an('Knie Sie')+.05,8,.15,'holzklotz',-21,.08,1.6,.02)
e(an('Er atmet aus')+.2,'aufatmen',-9,1.0); e(oh3,'reel_klang_klavier_a',-8,3.0)
f=an('Ball fallen')+.24; e(f,'aufprall',-9,.3,hoehe=1.3); e(f+.35,'aufprall',-15,.2,hoehe=1.4); e(an('Und fällt ihm')+.45,'rascheln',-7,.6); e(an('Hals'),'aufatmen',-14,.9)
fegen(an('Sie fegen zusammen'),3,.5,-11); e(an('mitten zwischen')+.2,'kette',-12,.5,hoehe=1.5); e(an('sagt Mo plötzlich'),'knarzen',-17,.3); e(an('Ich hab keine')+1.4,'seufzer',-15,.8); e(an('Dann nimmt sie')+1.0,'rascheln',-15,.4); e(an('Hand Oh'),'klavier',-13,1.5)
# Montag
e(mont,'motor',-10,1.4,art='lkw'); e(mont+1.5,'tuer_zu',-10,.4,art='auto'); e(an('Scheibe Grüne'),'klick',-9); e(an('Grüne Jacke'),'rascheln',-10,.4); gruen(an('Freundliches Gesicht'),-15); e(an('Freundliches Gesicht')+.2,'ding',-12,.6); fegen(an('Sagen Sie mal'),6,.5,-13)
e(an('Ich suche noch'),'plopp',-11); g=an('Die zwei gucken'); reihe(g+.3,3,.9,'stoppuhr',-13,.25); e(an('Ganz lange',2),'grillen',-14,1.0); reihe(an('Irgendwoher kennen')+.5,7,.17,'knirschen',-15,.1,1.5); e(an('kennen sie sich'),'boing',-12,.4)
e(fr,'wusch',-13,.4); reihe(fr+.1,3,.14,'tuer_auf',-17,.3,1,.1); x=ende('kaputtging'); bett('rad_rollt',x+.1,x+1.6,-11); e(x+1.55,'plopp',-10)
T.fertig()
