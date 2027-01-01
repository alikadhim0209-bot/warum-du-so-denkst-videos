# Geraeusche der Folge schwester, an Woertern festgemacht. Nach der echten Aufnahme: python3 arbeit/schwester/src/schwester_ton.py, dann neue_folge.sh schwester ton
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[3]/'werkzeug'))
from wortton import Ton
T = Ton('schwester'); an, ende, e, bett, E = T.an, T.ende, T.e, T.bett, T.E
S2,S3,S4,S5,S6,S7,S8,S9,S10,S11,S12 = an('Max hat genug')-.08, an('Also malt')-.08, an('Oma prüft')-.06, an('Max kauft')-.06, an('Um drei')-.06, an('Abends')-.08, an('Da rennt')-.08, an('Max holt')-.06, an('Verkauft',2)-.06, an('Und Emma')-.06, an('Am nächsten')-.06
t4, t5, tU, t50 = an('Um vier')-.06, an('Um fünf')-.06, an('Und singt')-.08, an('Fünfzig')
bett('vogelzwitschern',0,S2,-29); bett('raumton',S2,S4,-35); bett('vogelzwitschern',S4,S6,-28); bett('raumton',S6,S7,-32); bett('grillen',S7,S8,-28); bett('grillen',S8,S12,-31); bett('vogelzwitschern',S12,E,-27)
bett('klangteppich',0,S2,-21,ein=.05,art='verspielt'); bett('klangteppich',S2,S3,-20,art='treibend'); bett('klangteppich',S3,S4,-22,art='verspielt'); bett('klangteppich',S4,an('Nehm')-.1,-23,art='spannung'); bett('klangteppich',an('Nehm'),t4,-21,art='verspielt'); bett('klangteppich',t4,an('Keiner')-.1,-23,art='verspielt',aus=.1)
bett('klangteppich',t5,S7,-27,art='ruhig'); bett('klangteppich',S7,S8,-25,art='traurig'); bett('klangteppich',S8,t50-.35,-18,ein=.05,aus=.1,art='treibend'); bett('klangteppich',S9,S10-.15,-20,art='treibend'); bett('klangteppich',S10,S11,-22,art='ruhig'); bett('klangteppich',S11,S12,-23,art='spannung'); bett('klangteppich',S12,an('Bruder')-.2,-21,aus=.1,art='verspielt'); bett('klangteppich',an('Ein Euro')+.1,E-.3,-20,ein=.05,art='verspielt')
# 1 Flohmarkt
e(0,'tada',-9,.9); e(.1,'kinderlachen',-10,.9); e(.95,'glitzer',-12,.6); e(an('Schwester')-.02,'ding',-9); e(an('Für zwei')-.06,'wusch',-11); e(an('zwei')-.02,'kasse',-5,.8,vorn=1); e(an('Euro')+.25,'kichern',-10,.6); e(an('Und Oma')-.06,'wusch',-13); g=an('Geldbeutel'); e(g-.06,'schnappen',-4,vorn=1); e(g+.14,'muenze',-6); e(g+.42,'glitzer',-9,.5)
# 2 Emma singt: nur kurze Klaenge, kein Lied
e(S2,'wusch',-9); e(S2+.15,'knirschen',-10,.35)
for i,h in enumerate((1,1.26,1.5,1.26,1.0)): e(an('Emma singt')-.1+i*.17,'ding',-10,.25,hoehe=h)
q=an('Beim Essen'); e(q-.05,'loeffel',-5,.3)
for i,h in enumerate((1.12,1.5,1.34)): e(q+.2+i*.19,'loeffel',-7,.2,hoehe=h)
q=an('Beim Zähneputzen'); e(q-.05,'platschen',-9,.4); e(q+.1,'glibber',-9,.5)
for i,h in enumerate((1.5,1.26,1.68,1.5)): e(q+.3+i*.2,'ding',-11,.2,hoehe=h)
q=an('Sogar'); e(q-.06,'wusch',-10)
for i,h in enumerate((1,1.26,1.5,1.68)): e(q+.1+i*.2,'ding',-12,.25,hoehe=h)
k=an('Klo'); e(k-.02,'einschlag',-6,.6,vorn=1,art='tief'); e(k+.05,'boing',-8,hoehe=.8)
# 3 Schild
e(S3,'wusch',-12); e(S3+.1,'malen',-7,.9); z=an('Schwester',2); e(z-.1,'malen',-4,.7); z=an('Zwei',2); e(z-.02,'malen',-4,.55,hoehe=1.1); e(an('Euro',2)+.1,'kasse',-10,.5); z=an('Fast'); e(z-.05,'malen',-4,.5,hoehe=.95); e(an('neu')+.05,'reel_richtig',-7,.9)
# 4 Oma prueft
e(S4,'wusch',-11); e(an('prüft')+.05,'oma_hm',-7,hoehe=.95); e(an('Sie guckt')-.06,'wusch',-13); e(an('Ohren')-.05,'plopp',-7,hoehe=.8); e(an('Ohren')+.2,'kichern',-8,.6); e(an('Sie prüft')-.06,'wusch',-13); z=an('Zähne'); e(z+.02,'glitzer',-5,.8,vorn=1); e(z-.25,'holzklotz',-9,hoehe=1.5); e(z-.08,'holzklotz',-8,hoehe=1.7); n=an('Nehm'); e(n,'stempel',-3,vorn=1); z=an('Zwei Euro',3); e(z-.05,'muenzwurf',-5,.6); e(an('Euro',3)+.05,'muenze',-3,vorn=1); e(an('Euro',3)+.2,'kasse',-8,.6)
# 5 Eisturm
for i in range(10): e(S5-.1+i*.145,'plopp',-8+i*.25,hoehe=.75+.07*i)
e(an('Eis')+.08,'tada',-6,1.1,vorn=1); e(an('Endlich')-.06,'wusch',-14,hoehe=.8); e(an('Endlich')+.1,'lecken',-6,.6); e(an('Ruhe')+.1,'aufatmen',-9,.6)
# 6 Drei, vier, fuenf
e(an('drei')-.15,'klick',-7); e(an('drei'),'ding',-7); e(an('herrlich'),'aufatmen',-10,.7); e(an('vier')-.15,'klick',-7); e(an('vier'),'ding',-7,hoehe=.94); e(an('Sein Turm')-.05,'holzklotz',-9); f=an('fällt'); e(f-.15,'knarzen',-9,.3); e(f+.02,'wusch',-10,.4,hoehe=.7)
u=an('um',2); e(u-.06,'aufprall',-2,.6,vorn=1,art='dumpf'); e(u-.06,'holzbruch',-7,.5); e(u-.02,'einschlag',-7,.6,art='tief')
for i,d in enumerate((.02,.09,.17,.28,.4)): e(u+d,'holzklotz',-5-i,hoehe=.9+.1*i)
e(an('lacht')+.05,'grillen',-9,.5); e(an('fünf')-.15,'klick',-7); e(an('fünf'),'ding',-7,hoehe=.89); e(an('Witz')+.02,'lachen',-9,.5,art='mann',hoehe=1.5); g=an('Goldfisch')+.3; e(an('Dem Goldfisch')-.06,'wusch',-14); e(g,'tropfen',-4,vorn=1); e(g+.42,'tropfen',-6,hoehe=1.2)
# 7 leeres Bett: fast still
e(S7,'reel_klang_klavier_a',-11,2.6); e(an('leerem')+.1,'seufzer',-13,.6); 
for d,h in ((.1,1),(.7,1.26),(1.35,1.12)): e(an('singt ganz')+d,'ding',-17,.4,hoehe=h*.75)
# 8 Rennen, Tuer, fuenfzig
e(S8,'tuer_auf',-5,.5,vorn=1)
for i in range(13): e(S8+.1+i*.17,'schritte',-8+(i%2),.14)
e(S8+.1,'wusch',-8); e(an('Schlafanzug'),'boing',-9); e(an('Oma Ich')-.06,'tuerklingel',-8,.7); e(an('Ich',2)+.1,'schritte',-12,.3); z=an('Oma guckt'); e(z-.06,'wusch',-12); e(z+.3,'oma_hm',-9,hoehe=.9); e(an('aufs')-.1,'reel_metall_anstieg',-9,1.15); e(t50-.08,'papier',-3,.3); e(t50+.05,'reel_bass_einschlag',-2,1.4,vorn=1); e(t50+.15,'kasse',-4,.9); e(an('Euro',4)+.15,'kichern',-9,.5)
# 9 alles
e(S9,'wusch',-9)
for i in range(6): e(S9+.05+i*.17,'schritte',-8,.14)
e(S9+.3,'metall',-12,.3,hoehe=1.5); z=an('Sparschwein')+.05; e(z,'aufprall',-5,.5,vorn=1,art='dumpf'); e(z+.02,'muenzen',-4,.7); z=an('Autos')+.02
for i in range(3): e(z+i*.14,'holzklotz',-5,hoehe=1.1+.15*i); e(z+i*.14,'metall',-12,.2,hoehe=1.7)
z=an('Den Goldfisch'); e(z+.1,'platschen',-5,.5,vorn=1); e(an('Goldfisch',2)+.02,'schreck',-6,.5,hoehe=1.5); e(an('Mehr')-.06,'wusch',-13); e(an('nicht')+.05,'seufzer',-8,.5,hoehe=1.3)
# 10 verkauft, Umarmung
e(S10+.06,'stempel',-1,vorn=1); e(S10+.08,'einschlag',-5,.7,art='tief'); z=an('Emma springt'); e(z,'kinderlachen',-7,.9); e(z+.15,'wusch',-7,.6); e(an('Hals')-.1,'aufprall',-10,.3,art='dumpf'); e(an('Hals')+.05,'reel_klang_uebergang_am',-10,2.2); e(an('fest')-.1,'aufatmen',-11,.6)
# 11 der Plan
z=an('Flüstert'); e(z-.3,'boing',-12,hoehe=.7); e(an('Halbe-halbe')-.1,'wusch',-13)
for i in range(6): e(an('Halbe-halbe')+.05+i*.16,'papier',-7,.13,hoehe=1.1+.04*i)
e(an('Oma',6)+.05,'kichern',-6,.6); e(an('Oma',6)+.3,'glitzer',-9,.4)
# 12 Bruder
e(S12,'wusch',-12); e(S12+.15,'luftholen',-9,.6); e(an('steht',2)-.06,'schritte',-9,.8); e(an('neues')-.06,'wusch',-13); b=an('Bruder'); e(b-.15,'rascheln',-5,.35); e(b+.03,'einschlag',-4,.8,vorn=1,art='tief'); z=an('Ein Euro'); e(z-.03,'malen',-7,.25); e(z+.12,'kasse',-3,.8,vorn=1); z=ende('Ein Euro')+.12; e(z+.3,'reel_bumm_witz',-3,1.4,vorn=1); e(z+.35,'schreck',-7,hoehe=1.3); e(z+.95,'oma_hm',-10,hoehe=1.1); e(z+1.05,'schnappen',-5); e(z+1.2,'kichern',-7,.6)
T.fertig()
