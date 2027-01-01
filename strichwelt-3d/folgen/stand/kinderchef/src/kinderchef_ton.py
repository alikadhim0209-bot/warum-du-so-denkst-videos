# Geraeusche der Folge kinderchef, an Woertern festgemacht. Nach der echten Aufnahme: python3 arbeit/kinderchef/src/kinderchef_ton.py, dann in arbeit/kinderchef/ton: python3 mischen.py kinderchef --sprache de --bild --ohne_grund (sonst rauscht es bei "Stille")
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[3]/'werkzeug'))
from wortton import Ton
T = Ton('kinderchef'); an, ende, e, bett, E = T.an, T.ende, T.e, T.bett, T.E
_e = e
def e(t, name, db, *a, **o):
    if name == 'aufprall': o.setdefault('art', 'dumpf')
    _e(t, name, db, *a, **o)
def reihe(t, n, d, name, db, dauer=.2, h=1, dh=0):
    for i in range(n): e(t+i*d, name, db, dauer, hoehe=h+dh*i)
sofa, vert, T1, pul, mit, mam, acht = an('Vor zwei')-.06, an('Der Vertrag kommt')-.06, an('Tag eins')-.06, an('Papa will sein')-.06, an('Zum Mittag')-.06, an('Und Mama Darf')-.06, an('Um acht geht')-.06
T2, liegt, T3, rennt, toll, warte, flur, allein = an('Tag zwei')-.06, an('Und da liegt')-.06, an('Tag drei Papa')-.06, an('Er rennt ins')-.06, an('Toll Ganz')-.06, an('Papa bleibt stehen')-.06, an('Und im Flur')-.06, an('Nicht wegen dem')-.06
T4, abend4, nacht, T5a, T5, elf, t6b, T6 = an('Tag vier')-.06, an('Am Abend sind es')-.06, an('In der Nacht')-.06, an('Dann kommt Tag fünf')-.06, an('Der Wäscheberg')-.06, an('Am Abend schläft')-.06, an('Genau so habe')-.06, an('Tag sechs')-.06
bet, kz, stille, di, mi, do, klapp, liest = an('Abends liegt')-.06, an('Keine Zeit Ich')-.06, ende('Keine Zeit Ich muss noch arbeiten')+.15, an('Am Dienstag')-.06, an('Und am Mittwoch')-.06, an('Und am Donnerstag')-.06, an('Nele klappt')-.06, an('Und liest')-.06
T7, tv, kue, sei, ges, erw, sch, links, legt, boden = an('Tag sieben')-.06, an('Das Vogelhaus steht')-.06, an('Und am Kühlschrank')-.06, an('Und wer fragt')-.06, an('Mama erzählt endlich')-.06, an('Und Papa Der ist')-.06, an('Im Supermarkt Die')-.06, an('Papa guckt nach links')-.06, an('Und legt sich')-.06, an('auf den Boden',2)-.06
# Betten
bett('stadtbett',0,sofa,-25,art='einkauf'); bett('raumton',0,stille,-38,aus=.12); bett('raumton',an('Nele hält sich')-.06,E,-38,ein=1.2); bett('vogelzwitschern',sofa,T2,-33); bett('stadtbett',T2,T3,-26,art='einkauf'); bett('grillen',flur,T4,-36); bett('vogelzwitschern',T4,abend4,-33); bett('regen',nacht,T5a,-21); bett('grillen',elf,T6,-32); bett('grillen',bet,kz,-34); bett('grillen',liest,T7,-33); bett('vogelzwitschern',T7,erw+4,-33); bett('stadtbett',sch,E,-25,art='einkauf')
k = lambda a,b,d,art,**o: bett('klangteppich',a,b,d,art=art,**o)
k(0,an('Und sagt')-.1,-20,'treibend',ein=.03,aus=.1); k(sofa,vert,-22,'verspielt'); k(vert,T1,-21,'treibend'); k(T1,acht,-21,'verspielt'); k(acht,T2,-24,'ruhig'); k(T2,an('Papa sieht eine')-.05,-20,'treibend'); k(an('Bitte Bitte'),liegt,-22,'spannung',aus=.1); k(liegt,an('Alle starren')-.05,-19,'treibend',aus=.08); k(an('Bis hier')-.05,an('Dann kommt Tag drei')-.05,-21,'verspielt',aus=.3)
k(T3,toll,-24,'ruhig',ein=.6,aus=.8); k(flur,T4,-24,'traurig',ein=.8,aus=.6); k(T4,an('Mama nimmt einen'),-22,'verspielt'); k(abend4,nacht,-26,'traurig'); k(nacht,T5a,-23,'spannung'); k(T5a,elf,-19,'treibend',ein=.05,aus=.15); k(elf,T6,-25,'ruhig',ein=.5); k(T6,bet,-25,'spannung'); k(bet,an('Nele steht in')-.05,-26,'ruhig',aus=.6)
k(liest,T7,-23,'ruhig',ein=.8); k(T7,ges,-21,'verspielt'); k(ges,erw,-23,'ruhig'); k(erw,sch,-24,'ruhig',aus=.05); k(sch,an('Und dann sagen')-.05,-20,'treibend',aus=.1); k(legt,boden-.05,-21,'spannung',aus=.08); k(boden,E-.1,-18,'treibend',ein=.03)
# 1 Supermarkt
e(0,'aufprall',-4,.7,vorn=1); e(0,'metall',-7,.6); e(.02,'einschlag',-6,.6,art='tief'); reihe(.15,11,.24,'aufprall',-12,.14,1.3)
for t in (.35,.95,1.35,1.9): e(t+.35,'metall',-9,.3,hoehe=1.5)
e(an('Er schreit'),'schreck',-4,.7,vorn=1); e(an('schreit')+.1,'schluchzen',-5,.7); e(an('Er strampelt')-.05,'wusch',-10); reihe(an('Er strampelt'),6,.14,'aufprall',-8,.14,1.1); e(an('Er strampelt')+.1,'rad_rollt',-10,.6); e(an('Er strampelt')+.75,'metall',-10,.4,hoehe=1.3)
e(an('Seine Tochter')-.06,'wusch',-12); reihe(an('Seine Tochter')+.1,4,.33,'stoppuhr',-9,.25); e(an('neun Und'),'ding',-9); e(an('Und sagt')-.05,'wusch',-13); e(an('Dann gehe')+.45,'rad_rollt',-8,1.4); reihe(an('Dann gehe')+.5,4,.3,'schritte',-10); e(ende('ohne dich'),'boing',-11)
# Sofa und Vertrag
e(sofa,'reel_klang_uebergang_am',-11,1.0); reihe(sofa+.3,5,.42,'rascheln',-12,.3); e(an('normal'),'rascheln',-10,.5); e(an('Papa lag')+.1,'knarzen',-9,.5); e(an('Papa lag')+.5,'seufzer',-9,.7); e(an('Kinder müsste'),'boing',-14); e(an('Ihr habt es')-.06,'wusch',-12); e(an('so leicht'),'aufprall',-11,.3); e(an('so leicht')+.35,'seufzer',-10,.5,hoehe=1.4)
e(an('Nele guckt Jonas'),'plopp',-9); e(an('Jonas guckt Nele'),'plopp',-9,hoehe=1.25); e(an('Dann tauschen')-.35,'glitzer',-11,.7); e(an('Dann tauschen')-.06,'wusch',-10); e(an('Sieben Tage Ihr'),'papier',-5,.5,vorn=1); e(an('Sieben Tage Ihr')+.05,'ding',-7); e(an('Und wir sind die Eltern')-.06,'wusch',-9); e(an('die Eltern Der'),'tada',-7,1.0)
e(vert,'papier',-8,.5); e(an('Kühlschrank'),'aufprall',-6,.3); e(an('Kühlschrank')+.02,'klick',-6); e(an('Wer zuerst')-.06,'wusch',-12); e(an('spült'),'glasbruch',-15,.4); e(an('Jahr lang'),'loeffel',-8,.4); e(an('Papa unterschreibt'),'malen',-4,1.2); e(an('Mit Herzchen')-.05,'plopp',-6,hoehe=1.4); e(an('Herzchen'),'kuss',-7)
# 2 Tag eins
e(T1,'papier',-7,.5); e(T1+.1,'stempel',-7); e(T1+.9,'seufzer',-13,.8,hoehe=.7); e(an('Licht geht an')+.1,'schalter',-2,vorn=1); e(an('Licht geht an')+.15,'kamerablitz',-10,.4); e(an('Aufstehen'),'loeffel',-4,.4,vorn=1); reihe(an('Aufstehen')+.2,7,.21,'loeffel',-8,.2,1.2); reihe(an('Sie sagt es noch')+.04,11,.12,'plopp',-9,.12,.8,.06); e(an('Sie sagt es noch')+.3,'schluchzen',-13,.8)
e(pul,'wusch',-11); e(pul+.3,'kuss',-12); e(an('Jonas hält den'),'boing',-10); reihe(an('kratzigen'),4,.16,'malen',-8,.14,1.4); e(an('Der ist warm')-.05,'wusch',-13); e(an('Oma'),'oma_hm',-11); e(an('Papa sieht aus'),'plopp',-9); e(an('Schaf')+.15,'oma_hm',-9,.5,hoehe=.7); e(an('Schaf')+.35,'kichern',-9,.7)
e(mit,'abstellen',-9); reihe(an('Berge')-.25,4,.14,'plopp',-6,.14,.7,.1); e(an('Berge')+.2,'aufprall',-6,.5); e(an('Papa schiebt')+.1,'rascheln',-8,.8); e(an('Serviette'),'rascheln',-8,.4); e(an('Du bleibst')-.03,'holzklotz',-6); e(an('Teller leer'),'abstellen',-8); reihe(an('Um vier Uhr'),6,.36,'stoppuhr',-9,.25); e(an('Um vier Uhr')+1.2,'seufzer',-9,.6)
e(mam,'klick',-9); e(mam+.5,'stoppuhr',-7,1.6); e(an('Sonst bekommst')-.06,'wusch',-12); e(an('viereckige'),'plopp',-5); e(an('viereckige')+.1,'boing',-9); e(acht,'wusch',-14); e(ende('geht das Licht aus')-.25,'schalter',-3,vorn=1); e(an('Draußen ist')+.3,'kinderlachen',-20,1.2); e(ende('Draußen ist es noch hell')+.02,'seufzer',-10,.5)
# Tag zwei
e(T2,'papier',-7,.5); e(T2+.1,'stempel',-7); e(T2+.3,'rad_rollt',-9,2.0); e(an('Papa sieht eine')-.05,'luftholen',-9,.5); e(an('Bohrmaschine'),'herz',-7,.5); e(an('Rot Glänzend')-.06,'reel_klang_anstieg_am',-9,1.2); e(an('Glänzend')+.05,'glitzer',-6,1.2); reihe(an('Bitte Bitte'),5,.28,'plopp',-11,.15,1.1,.07); e(an('Nele guckt nicht')-.05,'wusch',-13); e(an('Nele guckt nicht')+.5,'papier',-11,.4); e(an('schon eine zu')+.35,'glasbruch',-12,.6); e(an('schon eine zu')+.7,'tropfen',-9)
e(liegt,'aufprall',-3,.7,vorn=1); e(liegt,'einschlag',-5,.7,art='tief'); e(liegt+.05,'metall',-8,.5); e(liegt+.1,'schluchzen',-6,1.0); reihe(liegt+.2,6,.2,'aufprall',-10,.14,1.2); e(an('Alle starren'),'menge_erschrickt',-9,.9); e(an('Eine alte')-.06,'wusch',-14); e(an('Der ist bestimmt')-.25,'gemurmel',-13,.4,art='nah'); e(ende('nur müde')+.02,'boing',-10,hoehe=.8); e(an('Bis hier')-.03,'rascheln',-6,1.4); e(an('lustig'),'kichern',-12,.5); e(an('Dann kommt Tag drei'),'rad_rollt',-10,1.2); e(ende('Dann kommt Tag drei'),'metall',-16,.3,hoehe=1.5)
# Tag drei: leise
e(T3,'papier',-13,.5); e(T3+.5,'malen',-11,.9); e(an('ganzen Tag'),'hammer',-14,.3); e(an('ganzen Tag')+.35,'hammer',-14,.3); e(an('Ein Vogelhaus'),'abstellen',-11); e(an('bisschen schief')+.1,'knarzen',-12,.4); e(an('rotem'),'malen',-12,.7)
for i,w in enumerate(('vier kleinen','kleinen Fenstern','Fenstern Für','Für jeden')): e(an(w),'ding',-13,hoehe=.8+.13*i)
reihe(rennt,6,.22,'schritte',-8); e(an('Guckt mal')-.1,'luftholen',-13,.3); e(an('Jonas sitzt am'),'gemurmel',-20,1.6,art='nah'); e(an('da hin')+.2,'rascheln',-17,.3)
t=warte+.6
while t<an('Dann stellt er'): e(t,'stoppuhr',-13 if t<an('Eine Minute')-.1 else -9,.25); t+=.5
e(an('Boden Und im')+.05,'abstellen',-10); e(flur+.5,'schluchzen',-15,.9); e(an('weint er'),'schluchzen',-13,1.0)
# Tag vier
e(T4,'papier',-9,.5); e(T4+.1,'stempel',-9); reihe(T4+.7,4,.3,'schritte',-12); e(an('Aufregendes'),'glitzer',-13,.5); reihe(an('Gleich Schatz')-.35,8,.09,'klick',-16,.06); e(an('Gleich Mama')-.03,'holzklotz',-9); e(an('Gleich Mama')+.3,'seufzer',-13,.5)
for i in range(5): e(an('Für jedes Gleich')+.1+i*.46,'malen',-7,.3,hoehe=1+.04*i)
e(an('vierzehn'),'ding',-14,hoehe=.7); e(an('Und die Geschichte')+.4,'seufzer',-14,.7)
d=an('donnert es'); e(nacht+.05,'donner',-13,1.2); e(d,'donner',-3,1.8,vorn=1); e(d,'einschlag',-6,1.0,art='tief'); e(an('Papa steht im Türrahmen')-.06,'tuer_auf',-10,.5); e(an('Papa steht im Türrahmen')+.5,'donner',-11,1.2); e(an('Mit Kissen'),'rascheln',-12,.4); e(an('Darf ich zu')-.15,'luftholen',-13,.3); e(an('Du bist doch')-.05,'wusch',-15); e(an('Gewinnen die')+.35,'plopp',-7); e(an('Gewinnen die')+.45,'kichern',-10,.6)
# Tag fuenf
e(T5a,'papier',-8,.5); e(T5a+.6,'glibber',-8,.4); e(T5,'wusch',-10); e(T5+.1,'knarzen',-9,.8,hoehe=.7); e(an('Jonas Die'),'boing',-9); e(an('Die Nudeln')-.05,'wusch',-10); e(an('Die Nudeln'),'zischen',-5,1.2); e(an('kochen über'),'platschen',-7,.5); e(an('Der Rauchmelder'),'sirene',-7,1.5,vorn=1); reihe(an('Der Rauchmelder'),5,.28,'klingeln',-10,.2,1.8); e(an('Und im Trockner')-.05,'tuer_auf',-10,.4); e(an('wird Papas'),'plopp',-8,hoehe=1.4); e(an('Pulli so')+.1,'schreck',-9,.5); e(an('so klein dass'),'glitzer',-9,.6); e(an('passt Am'),'kichern',-10,.5,hoehe=1.6)
e(elf+.1,'platschen',-12,.3,hoehe=.8); e(an('Jonas ein')+.3,'seufzer',-13,.9,hoehe=.8); reihe(an('Und Nele sitzt')+.1,5,.5,'stoppuhr',-14,.25); e(an('Sie rechnet'),'malen',-12,.5)
for i,w in enumerate(('Miete','Strom','Milch')): e(an(w)-.06,'papier',-7,.35,hoehe=1-.1*i)
e(an('Es reicht'),'seufzer',-12,.7,hoehe=1.2); e(an('Papa sieht sie')-.03,'knarzen',-13,.5); e(t6b,'kamerablitz',-14,.4); e(t6b+.1,'malen',-14,.7)
# Tag sechs: fast still
e(T6,'papier',-14,.4); e(an('Keiner lacht')+.2,'loeffel',-15,.3); reihe(an('Alle warten nur'),4,.55,'klick',-17,.1); e(bet+.3,'rascheln',-14,.5); e(an('Die Füße'),'knarzen',-13,.4); e(an('hängen raus'),'plopp',-14); e(an('hält ihr das'),'rascheln',-14,.4); e(an('Nele steht in')-.05,'schritte',-13,.3)
e(kz-1.35,'reel_metall_anstieg',-11,1.3); e(an('sich die Hand'),'rascheln',-21,.3); e(an('Den Laptop'),'abstellen',-17)
for i,t in enumerate((di,mi,do)): e(t,'kamerablitz',-12,.4); e(t+.03,'tuer_auf',-14,.4,hoehe=1-.06*i); e(t+.05,'einschlag',-15+i,.5,art='tief')
e(an('zu Sie setzt')-.03,'klick',-6); e(an('zu Sie setzt'),'aufprall',-13,.25); e(an('Sie setzt sich')+.75,'knarzen',-12,.4); e(liest,'reel_klang_klavier_a',-9,3.0); e(liest+.2,'papier',-13,.4); e(an('drei Seiten'),'papier',-13,.4); e(an('einer ein')+.1,'seufzer',-14,.9,hoehe=1.3); e(an('Es ist nicht Papa')+.1,'rascheln',-15,.4)
# Tag sieben
e(T7,'papier',-8,.5); e(T7+.1,'stempel',-8); e(an('Ende Wer'),'plopp',-8); e(an('Ende Wer')+.25,'papier',-7,.5); e(an('Keiner Und'),'kichern',-9,.6); e(an('Und wer hat gewonnen')+.3,'kinderlachen',-10,1.2)
e(tv,'wusch',-14)
for i in range(4): e(tv+.28*(i+1),'ding',-13,hoehe=.8+.13*i)
e(kue+.3,'papier',-9,.4); e(an('Zettel Gleich'),'klick',-7); e(an('zehn Minuten'),'ding',-9); e(sei,'wusch',-14); e(sei+.5,'papier',-12,.4); e(an('Immer Mama'),'ding',-11); e(ges,'wusch',-14); reihe(ges+.5,3,.55,'gemurmel',-19,.5); e(an('langweilig'),'boing',-13,hoehe=.7); e(an('trotzdem zu'),'seufzer',-12,.7); e(erw,'abstellen',-11); e(an('Vernünftig'),'loeffel',-10,.3); e(an('Ruhig Bis'),'schlurf',-9,.7); e(an('Ruhig Bis')+.3,'aufatmen',-11,.5); e(an('Bis Samstag')+.25,'boing',-6,vorn=1)
# Schluss
e(sch,'rad_rollt',-10,1.1); e(an('Die rote')-.06,'glitzer',-6,1.0); e(an('Die rote'),'luftholen',-8,.4); e(an('Nur eine')-.03,'aufprall',-9,.3); e(an('Und dann sagen')-.05,'wusch',-10); reihe(an('drei Stimmen'),3,.16,'plopp',-8,.15,.8,.2); e(an('Du hast schon eine zu Hause Papa')-.04,'einschlag',-7,.6,art='tief')
e(an('links Papa')-.25,'wusch',-12); e(an('links Papa'),'klick',-13); e(an('rechts Und')-.25,'wusch',-12,hoehe=1.2); e(an('rechts Und'),'klick',-13,hoehe=1.2); e(legt+.1,'rascheln',-9,.6); e(legt+.5,'knarzen',-10,.3)
e(boden,'aufprall',-3,.7,vorn=1); e(boden,'einschlag',-4,.7,art='tief'); e(boden+.02,'metall',-6,.6); e(boden+.1,'schluchzen',-5,1.0); reihe(boden+.2,10,.22,'aufprall',-9,.14,1.2)
for t in (.5,.85,1.2,1.7,2.1): e(boden+t,'metall',-9,.3,hoehe=1.5)
T.fertig()
