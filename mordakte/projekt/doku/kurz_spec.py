D3=lambda ab,ort,m,von=0,dauer=12,**k:dict(ab=ab,ort=ort,m=m,von=von,dauer=dauer,**k)
FO=lambda ab,foto,**k:dict(ab=ab,foto=foto,**k)
Z={'zweihunderttausend':'200.000','einundfünfzig':'51','Neunzehnhundertzweiundzwanzig,':'1922,'}
Z.update({'neunzehnhundertneunundfünfzig': '1959', 'sechsundzwanzigsten': '26.', 'sechste': '6.', 'siebenundsechzig': '67', 'dreiundzwanzig': '23', 'zweitausendzwanzig': '2020', 'zweitausendsechsundzwanzig': '2026', 'neunzehnhundert': '1900', 'neunundzwanzig': '29', 'dreißig': '30', 'neunzehnhundertachtundvierzig': '1948', 'neunzehnhundertneunundvierzig': '1949', 'siebzig': '70', 'viertausend': '4.000', 'hundert': '100', 'neunzehnhundertneunundsechzig': '1969', 'sechshundertfünfzigtausend': '650.000', 'neunzehnhundertsiebzig': '1970', 'zweitausendfünfundzwanzig': '2025', 'zweiundzwanzig': '22', 'achtzehnhundertdreiunddreißig': '1833', 'achtzehnhundertachtundzwanzig': '1828', 'achtzehnhundertneunundzwanzig': '1829', 'neunzehnhundertsechsundneunzig': '1996', 'zweitausendzwei': '2002', 'zweitausendvierundzwanzig': '2024', 'zweihundert': '200', 'zehntausend': '10.000', 'dreiundzwanzigster': '23.', 'fünfeinhalb': '5½', 'vierter': '4.', 'neunzehnhundertzweiundzwanzig': '1922', 'viereinhalb': '4½', 'einunddreißigster': '31.', 'hunderttausend': '100.000', 'elfter': '11.', 'neunzehnhundertzweiundsechzig': '1962', 'zweitausendvierzehn': '2014', 'neunzehnhundertdreiundsiebzig': '1973', 'neunzehnhunderteinundsiebzig': '1971', 'zweihunderttausend': '200.000', 'dreihundertfünf': '305', 'sechzehn': '16', 'fünfzehn': '15'})
S=dict(
alcatraz=dict(film='alca',v=0,mus='a',titel='Alcatraz 1962',haken=['DIESER MANN','LEBT NICHT.'],shots=[
 D3('Dieser Mann','zelle','attrappe',3),
 FO('Er war auch','kopf1',voll=False,z0=1.0,z1=1.08,cy=880,t='Der echte Kopf',t2='fotografiert vom FBI'),
 D3('Ein Wärter','zelle','zaehlung',3.6,12.5,dreh=[.32,0,.2,0],amb='raum',snd=[['schritte_holz',0,.35,2]]),
 D3('greift durch','zelle','kopf',0,10,p={'z':[5]},anker=['rollt',5.0],snd=[['thud','rollt',.7,.6]]),
 FO('Selbst gebaut','koepfe',voll=False),
 FO('Mit echten','kopf1',z0=1.6,z1=1.9),
 FO('Drei Gefangene','morris',voll=False,z1=1.06,t='Frank Morris'),FO('sind weg','john',voll=False,z1=1.06,t='John Anglin'),FO('weg.','clarence',voll=False,z1=1.06,t='Clarence Anglin'),
 D3('Monatelang','zelle','loeffel',4,16,dreh=[-.03,.08],snd=[['type',0,.25,1.5]]),
 FO('durch die Wand','loch',z0=1.02,z1=1.2,t='Das Loch in der Wand'),
 D3('Dann aufs','dach','laufen',2.5,16,dreh=[.1,0,.16,0],amb='wind'),D3('hinunter ans','ufer','pumpen',5,11,dreh=[-.08,0],amb='see'),D3('und auf ein','bucht','nacht',3,12,dreh=[.1,0],amb='see'),
 FO('Gefunden hat','plakat',voll=False,t='Gesucht vom FBI'),
 D3('Aber einundfünfzig','brief','brief',2,12,snd=[['papier',0,.4]]),FO('Darin steht','luft',z0=1.05,z1=1.2),
 D3('Ist der','brief','brief',7,12),D3('Die ganze','zelle','attrappe',0,12)]),
cooper=dict(film='cooper',v=0,mus='b',titel='D. B. Cooper, 1971',haken=['ER SPRANG AUS','DEM FLUGZEUG.'],shots=[
 FO('Dieser Mann','skizze_a',voll=False,z0=1.05,z1=1.2,cy=850),D3('ein Flugzeug','flug','schleife',4,14,amb='jet'),
 D3('Und ist','flug','sprung',0,16,p={'z':[8]},anker=['rausgesprungen',7.75],tempo=.55,dreh=[0,0,.2,-.14],amb='sturm',snd=[['whoosh','rausgesprungen',.6]]),
 D3('Er gibt','kabine','zettel',2,16,dreh=[-.03,-.04],fov=[64,58],amb='jet'),FO('Sie denkt','ticket',z0=1.02,z1=1.15,t='Sein echtes Ticket',voll=False),D3('und steckt','kabine','zettel',12,16,dreh=[.12,0],amb='jet'),
 D3('Da beugt','kabine','warte',5,16,dreh=[.1,0,.05,0],amb='jet'),D3('Ich habe','kabine','koffer',0,14,amb='jet',snd=[['boom','Bombe',.6]]),
 D3('Er bekommt','kabine','geld',6,14,dreh=[0,.05,0,.08]),D3('und vier','kabine','schirm',3,14,dreh=[-.08,.1]),
 D3('Drei Kilometer','flug','treppe',6,15,amb='sturm'),D3('Als die','bahn','reno',2,9),D3('ist die Kabine','kabine','leer',4,10),
 D3('Acht Jahre','ufer','kind',6,15,amb='see'),FO('und findet sein','geld',voll=False,t='Das echte Geld',t2='gefunden 1980'),FO('Halb','geld',z0=1.1,z1=1.3),
 FO('Nur ihn','skizze_a',z0=1.0,z1=1.12,x=[.08]),FO('Wer war','skizze_a',z0=1.05,z1=1.25,x=[.92]),D3('Die ganze','flug','treppe',11,15)]),
djatlow=dict(film='djatlow',v=0,mus='c',titel='Djatlow-Pass, 1959',haken=['AUFGESCHNITTEN.','VON INNEN.'],shots=[
 D3('Dieses Zelt','hang','zeltnah',6,12,hell=.88,amb='sturm'),D3('Von innen','hang','zeltnah',8.5,12,hell=.88,dreh=[-.08,0,-.15,0],amb='sturm',snd=[['swipe',0,.6]]),
 D3('Neun Menschen','hang','gehen',3,20,amb='sturm'),D3('in den eisigen','hang','nacht',8,16,dreh=[-.3,0,-.25,0],amb='sturm'),D3('Manche nur','hang','spuren',2,8,hell=.85,amb='sturm',snd=[['schritte_schnee',0,.5,2]]),
 FO('Keiner von','djatlow',voll=False,t='Igor Djatlow, 23',t2='Leiter der Gruppe'),
 D3('Sechs erfrieren','baum','feuer',4,12,dreh=[-.12,0],amb='wind'),D3('Drei sterben','schlucht','bau',4,14,dreh=[-.06,0],amb='wind'),FO('und von außen','akte1',voll=False,t='Die Akte von 1959'),
 D3('Und jetzt','baum','zurueck',4,12,amb='wind'),D3('Ihre Spuren','hang','spuren',4,8,hell=.85,amb='wind'),D3('Sie sind nicht','hang','gehen',12,20,amb='sturm',snd=[['schritte_schnee',0,.45,3]]),D3('dicht beieinander','hang','gehen',16,20),
 FO('Was bringt','zelt58',z0=1.02,z1=1.15,t='Ein echtes Foto',t2='von einer Tour 1958'),D3('ihr eigenes','hang','fund',4,12,hell=.9,amb='wind'),
 D3('Es gibt','hang','brett',10,17,amb='wind'),D3('Die ganze','hang','zeltnah',5,12,hell=.88)]),
hinterkaifeck=dict(film='hk',v=1,mus='a',titel='Hinterkaifeck, 1922',haken=['KEINE SPUR','FÜHRT ZURÜCK.'],shots=[
 D3('Diese Spuren','hof','spur',3,16,hell=.95,amb='wind',snd=[['schritte_schnee',.3,.4,2.6]]),D3('Aber keine','hof','spurmann',4,12,hell=.95,amb='wind'),
 FO('Neunzehnhundertzweiundzwanzig,','hof',z0=1.05,z1=1.25,x=[.35,.65],t='Das ist der echte Hof'),
 D3('Nachts soll','boden','schritte',2,16,hell=2,snd=[['schritte_holz',0,.9,4]]),D3('Er geht','boden','leer',2,10,hell=2,snd=[['tuer_knarrt',0,.5,2.5]]),D3('und findet','boden','lager',4,12,hell=1.6),
 D3('Zur Polizei','stube','alter',4,12,amb='raum'),D3('Wenige Tage','hof','luftnacht',4,14,amb='nacht'),FO('sechs Menschen','plakat',voll=False,t='Das echte Fahndungsplakat',t2='April 1922'),
 D3('Und am Abend','hof','ofen',2,17,p={'z':[14]},amb='wind'),D3('noch Feuer','hof','ofen',9,17,p={'z':[14]},fov=[24,18],amb='wind'),D3('War der','hof','fremdersteht',4,13,dreh=[-.3,0,-.25,0],amb='nacht'),
 D3('Ein Ermittler','amt','steht',4,12),D3('Neun Seiten','amt','akten',4,12,dreh=[-.1,-.08],snd=[['papier',0,.5]]),D3('Die ganze','hof','spur',1,16)]),
somerton=dict(film='somerton',v=1,mus='d',titel='Der Somerton-Mann, 1948',haken=['ZETTEL IN DER','HOSE EINES TOTEN'],shots=[
 FO('Dieser Zettel','zettel',voll=False,z0=1.05,z1=1.2,cy=850),D3('Darauf stehen','tisch','zettel',5,14,snd=[['papier',0,.4]]),FO('Tamám','zettel',voll=False,z0=1.0,z1=1.06,cy=820),D3('Es ist zu','tisch','zettel',9,14),
 D3('Der Mann lag','strand','abend',4,19,dreh=[.3,0],amb='see'),D3('Im Anzug','strand','morgen',2,8,amb='see'),FO('Kein Ausweis','ort',voll=False,t='Der echte Fundort'),
 D3('Die Ärzte','tisch','labor',4,16),D3('Dann taucht','tisch','buch',3,14,dreh=[-.08,0],snd=[['papier',0,.5]]),D3('aus dem','tisch','buch',9,14,dreh=[-.15,0]),
 FO('Und hinten','code',voll=False,t='Die echten Buchstaben'),FO('Bis heute','code',z0=1.3,z1=1.6),
 FO('Über siebzig','grab',voll=False,t='Sein Grab'),D3('Jetzt sagt','tisch','haar',4,20,dreh=[.2,.07]),D3('Ich weiß','strand','schatten',5,14,dreh=[-.2,0],hell=1.4,amb='nacht'),FO('Die ganze','zettel',voll=False,z0=1.1,z1=1.2,cy=850)]))

from kurz_spec2 import S2
S.update(S2)
from kurz_spec3 import S3
S.update(S3)
from kurz_spec4 import S4
S.update(S4)
