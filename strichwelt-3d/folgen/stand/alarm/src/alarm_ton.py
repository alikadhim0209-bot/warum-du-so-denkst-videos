# Geraeusche der Folge alarm, an Woertern festgemacht. Nach der echten Aufnahme: python3 arbeit/alarm/src/alarm_ton.py, dann neue_folge.sh alarm ton
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[3]/'werkzeug'))
from wortton import Ton
T = Ton('alarm'); an, ende, e, bett, E = T.an, T.ende, T.e, T.bett, T.E
S2,S3,S4,sE,sB,sT,S5 = an('Das ist Papas')-.1, an('Wehe')-.1, an('Ab jetzt')-.1, an('Beim Essen')-.05, an('Beim Baden')-.05, an('Sogar')-.05, an('Am dritten')-.06
tA,S6,S7,tH,tL,S8,tL2,S9,S10 = an('Alarm')-.05, an('Dann kommt')-.06, an('Warum')-.06, an('Dann muss')-.05, an('Beim leisen')-.06, an('Im Versuch')-.06, an('Wer nur')-.08, an('Abends')-.06, an('Und wer hängt')-.06
tE = ende('der Decke',2)+.05
bett('raumton',0,E,-35); bett('vogelzwitschern',0,sT,-32); bett('grillen',sT,S6,-27); bett('vogelzwitschern',S6,S8,-32); bett('gemurmel',S8,S9,-30); bett('grillen',S9,E,-29)
bett('klangteppich',0,S2,-22,ein=.05,art='treibend'); bett('klangteppich',S2,S3,-22,art='verspielt'); bett('klangteppich',S3,S4,-20,art='treibend'); bett('klangteppich',S4,S5,-21,art='verspielt'); bett('klangteppich',S5,tA-.3,-19,aus=.1,art='spannung'); bett('klangteppich',tA+.1,S6,-19,ein=.03,aus=.15,art='treibend')
bett('klangteppich',S6,S7,-24,art='ruhig'); bett('klangteppich',S7,tH,-22,art='spannung'); bett('klangteppich',tH,tL,-20,art='treibend'); bett('klangteppich',tL,S8,-24,art='ruhig'); bett('klangteppich',S8,S9,-22,art='verspielt'); bett('klangteppich',S9,S10,-22,art='ruhig'); bett('klangteppich',S10,tE-.25,-19,aus=.1,art='spannung'); bett('klangteppich',tE+.1,E-.3,-21,ein=.03,art='verspielt')
# 1 Beweis
e(0,'klebeband',-5,.7); e(.1,'schritte',-9,.5); e(.45,'metall',-10,.4); e(an('Spielzeug'),'ding',-9); e(an('Alarmanlage')-.05,'sirene',-10,.7); e(an('Alarmanlage'),'einschlag',-6,.6,vorn=1,art='tief'); e(an('Gegen')-.06,'wusch',-8); e(an('Gegen')+.15,'lecken',-8,.5); e(an('Fünfjährigen')+.1,'boing',-10); e(an('Und Oma')-.06,'wusch',-12); e(an('Flüstert'),'glitzer',-13,.6)
# 2 Der Roboter
e(S2,'wusch',-10); e(S2+.1,'metall',-11,.3,hoehe=1.5); e(an('Papas'),'kuss',-10); e(an('Sauteuer')-.04,'kasse',-6,.8,vorn=1); e(an('Sauteuer')+.15,'glitzer',-10,.9); e(an('Tom hat')-.06,'wusch',-11); e(an('Tom hat')+.3,'holzklotz',-9); e(an('beachtet')-.1,'holzklotz',-9,hoehe=1.2); e(an('Bis heute')-.05,'wusch',-12); e(an('heute'),'oma_hm',-12,hoehe=1.5)
# 3 Drohung
e(S3,'donner',-9,1.2,vorn=1); e(S3+.02,'einschlag',-5,.8,art='tief'); e(an('fasst'),'schreck',-11,hoehe=1.3); e(an('Sonst')-.05,'wusch',-10); e(an('Hausarrest')-.03,'einschlag',-3,1.0,vorn=1,art='tief'); e(an('Hausarrest'),'metall',-5,.9); e(an('bis du'),'ding',-9); e(an('bist')+.05,'seufzer',-9,.5); b=an('Absperrband'); e(b-.05,'klebeband',-3,.7,vorn=1); e(b+.35,'klebeband',-6,.4,hoehe=1.2); k=an('Kamera'); e(k-.02,'hammer',-6,.3); e(k+.15,'kameraverschluss',-6); s=an('Sirene'); e(s-.03,'sirene',-4,.7,vorn=1); e(s,'einschlag',-7,.5,art='tief')
# 4 Ueberall Roboter
e(S4,'wusch',-10)
for i in range(7): e(an('sieht')+i*.16,'plopp',-9,hoehe=.8+.1*i)
e(an('Roboter',2)+.1,'metall',-11,.3,hoehe=1.6); e(sE,'loeffel',-5,.4); e(sE+.3,'loeffel',-7,.3,hoehe=1.3); e(an('Essen'),'ding',-10); e(sB,'platschen',-7,.5); e(an('Baden'),'glibber',-9,.5); e(an('Baden')+.15,'kinderlachen',-11,.6); e(sT,'wusch',-13,hoehe=.7); e(sT+.1,'glitzer',-10,1.0); e(an('Traum'),'schnappen',-16); e(an('Traum')+.05,'seufzer',-12,.5)
# 5 Einbruch: leise, dann Knall
e(S5,'wusch',-13,hoehe=.7); e(S5+.3,'knarzen',-12,.4); e(an('kommt er'),'wusch',-7,.5,hoehe=.8); e(an('kommt er')+.35,'einschlag',-13,.4,art='tief'); d=an('Von der'); e(d-.05,'kette',-9,1.0); e(d+.1,'schlurf',-8,.7); e(an('Decke'),'boing',-8,hoehe=.8); n=an('Nur noch',2)
for i in range(4): e(n+.05+i*.36,'herz',-7+i,.35)
e(n+.1,'luftholen',-12,.5); e(an('Zentimeter')+.1,'knarzen',-13,.3,hoehe=1.4)
e(tA,'sirene',0,1.5,vorn=1); e(tA,'einschlag',-1,1.0,vorn=1,art='tief'); e(tA+.02,'schreck',-5); r=an('Papa rennt')
for i in range(5): e(r-.05+i*.14,'schritte',-5,.2)
e(r+.1,'sirene',-9,1.0); h=an('Und hängt'); e(h-.08,'wusch',-7); e(h,'klebeband',-3,.8,vorn=1); e(h+.05,'einschlag',-5,.7,art='tief'); e(an('selbst'),'klebeband',-5,.6,hoehe=.8); e(an('Absperrband',2),'boing',-8); e(an('Absperrband',2)+.35,'seufzer',-7,.5)
# 6 Oma
e(S6,'tuer_auf',-9,.5); e(S6+.3,'schritte',-9,.6); q=an('Kein Band'); e(q-.05,'klebeband',-5,.5); e(q+.3,'rascheln',-9,.3); q=an('Keine Kamera'); e(q-.06,'wusch',-11); e(q+.22,'schnappen',-6); e(q+.45,'klick',-9); e(an('Sie sagt')-.08,'wusch',-14); e(an('leise'),'glitzer',-15,.6); e(an('stehen')+.1,'ding',-13); e(an('Und Tom')-.08,'wusch',-13); e(an('Zuckt'),'boing',-11,hoehe=1.3); e(an('Schultern')+.1,'oma_hm',-13,hoehe=1.5); e(an('Und malt')-.08,'wusch',-13); e(an('malt')-.1,'malen',-4,.8)
# 7 Warum
e(S7,'plopp',-9); e(S7+.25,'ding',-12); z=an('Bei der'); e(z-.06,'wusch',-8); e(z+.05,'donner',-10,1.2); e(an('Riesendrohung'),'einschlag',-4,.9,vorn=1,art='tief'); e(an('So viel')-.06,'wusch',-11); e(an('So viel')+.35,'oma_hm',-12,hoehe=1.4); e(tH,'wusch',-7,.6); m=an('Hammer'); e(m-.05,'tada',-4,1.1,vorn=1); e(m-.05,'einschlag',-6,.8,art='tief'); e(m+.1,'glitzer',-7,1.0); e(tL,'wusch',-13); e(tL+.3,'schritte',-14,.4); e(an('fehlt'),'plopp',-9,hoehe=.8); e(an('Grund')+.05,'holzklotz',-11); e(an('Also denkt')-.06,'wusch',-13); e(an('So toll'),'sturzpfeifen',-15,.9); e(an('gar nicht')-.05,'seufzer',-5,.7); e(an('gar nicht')+.3,'plopp',-11,hoehe=.6)
# 8 Versuch
e(S8,'wusch',-11); e(an('Roboter',3),'ding',-9); e(an('verboten')-.03,'stempel',-4,vorn=1); w=an('Wochen')-.06; e(w,'wusch',-12)
for i in range(6): e(w+i*.13,'papier',-7,.15,hoehe=1+.06*i)
e(an('passte'),'schritte',-9,.7); e(an('keiner')+.1,'kichern',-8,.7); e(tL2,'wusch',-11); e(tL2+.15,'kinderlachen',-10,.9); e(tL2+.3,'metall',-13,.4); e(an('leise',2),'ding',-10)
for i in range(4): e(an('ließ')-.5+i*.45,'boing',-12,.3,hoehe=.8+.1*(i%2))
e(an('stehen',2),'tada',-10,.8)
# 9 Schild
e(S9,'wusch',-13); e(S9+.3,'oma_hm',-13,hoehe=.8); x=an('Schild'); e(x-.15,'klebeband',-6,.35); e(x+.15,'abstellen',-5); e(an('Kekse'),'loeffel',-11,hoehe=.8); y=an('Papa Finger'); e(y-.06,'wusch',-9); e(y,'einschlag',-7,.5,art='tief'); e(an('weg')+.05,'kichern',-10,.5,hoehe=.7)
# 10 Nacht
e(S10,'wusch',-14,hoehe=.7); e(S10+.05,'kette',-10,.8); e(an('hängt nachts'),'schlurf',-10,.5); e(an('hängt nachts')+.35,'knirschen',-8,.3); e(an('der Decke',2)-.08,'wusch',-9); e(tE,'schalter',-1,vorn=1); e(tE+.02,'sirene',-3,.8,vorn=1); e(tE+.03,'einschlag',-5,.8,art='tief'); e(tE+.45,'schreck',-7,hoehe=.8); e(tE+.8,'kichern',-7,.6); e(tE+1.0,'oma_hm',-11,hoehe=.75); e(tE+1.35,'knirschen',-9,.25); e(tE+1.45,'boing',-8,hoehe=.8)
T.fertig()
