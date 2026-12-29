import json
L=[]
def e(t,nm,l,d=None,vorn=0,seed=None,pan=None,**o):
    x=dict(t=round(t,3),name=nm,laut=l)
    if d: x['dauer']=round(d,3)
    if o: x['optionen']=o
    if vorn: x['vorn']=True
    if seed is not None: x['seed']=seed
    if pan is not None: x['pan']=pan
    L.append(x)
def bett(n,a,b,l,ein=None,aus=None,**o):
    x=dict(name=n,von=a,bis=b,laut=l)
    if ein is not None: x['ein']=ein
    if aus is not None: x['aus']=aus
    if o: x['optionen']=o
    L.append(x)
E=71.27
bett('raumton',0,E,-34); bett('vogelzwitschern',0,45.2,-31); bett('vogelzwitschern',47.9,50.6,-30); bett('vogelzwitschern',59,E,-30)
bett('klangteppich',0,4.75,-22,ein=.05,art='verspielt'); bett('klangteppich',4.8,13.55,-20,ein=.05,aus=.15,art='treibend'); bett('klangteppich',13.6,25.4,-23,art='verspielt'); bett('klangteppich',28,33,-26,art='verspielt')
bett('klangteppich',33.1,39.8,-23,art='ruhig'); bett('klangteppich',39.8,45.2,-17,ein=.1,aus=.12,art='treibend'); bett('klangteppich',50.65,58.95,-23,art='ruhig'); bett('klangteppich',59,E-.4,-22,art='verspielt')
# 1 kippen
e(0,'glibber',-6,seed=0); e(.12,'glibber',-9,2.2,art='giessen'); e(1.95,'glibber',-6,seed=2); e(2.3,'glibber',-10,1.0,art='giessen',hoehe=1.2); e(3.2,'glibber',-8,seed=1); e(3.5,'eimer',-12); e(4.2,'ding',-15,hoehe=1.3)
# 2 rasen
e(4.8,'motor',-9,1.5,art='sport'); e(6.0,'vorbeifahrt',-5,1.2); e(6.25,'motor',-14,1.2,art='sport',hoehe=1.15); e(6.5,'lachen',-11,.8,art='mann',seed=0); e(7.52,'klingeln',-12,.4); e(8.05,'vorbeifahrt',-6,1.6); e(8.5,'klingeln',-14,.4,f=900); e(9.4,'klingeln',-15,.4,f=900)
e(10.5,'motor',-10,.9,art='sport'); e(11.36,'holzbruch',-3,vorn=1); e(11.38,'metall',-5); e(11.4,'einschlag',-9,.8,art='tief'); e(11.6,'papier',-11,art='zeitung'); e(11.95,'metall',-12,hoehe=1.3)
e(12.2,'motor',-11,.75,art='sport'); e(12.9,'einschlag',-6,.7,art='tief'); e(12.92,'holzbruch',-8,.5,hoehe=1.4); e(13.0,'schreck',-11,hoehe=.9); e(13.35,'wusch',-7,hoehe=.8)
# 3 harte Schwelle
for i in range(3): e(14.2+i*.285,'stein',-9,art='hart')
e(15.5,'motor',-9,3.4,art='sport'); e(16.7,'reifenquietschen',-7,1.1); e(17.42,'rascheln',-6,1.0); e(17.5,'glibber',-11,seed=1); e(17.82,'schreck',-13); e(18.6,'reifenquietschen',-9,.8,hoehe=1.1)
e(19.2,'emobil',-11,.9,hoehe=1.4); e(20.07,'aufprall',-4,.7,vorn=1,art='dumpf'); e(20.08,'metall',-8); e(20.15,'oma_schreck',-9); e(20.3,'wusch',-11,hoehe=1.2); e(20.35,'sturzpfeifen',-15,.7); e(21.2,'platschen',-2,vorn=1,art='kuchen'); e(21.22,'glibber',-9,seed=0); e(21.75,'plopp',-13); e(22.0,'tropfen',-14)
# 4 Glibber
e(22.3,'glibber',-8,2.2,art='giessen'); e(22.75,'glibber',-8,seed=0); e(24.2,'glibber',-9,1.1,art='giessen',hoehe=1.15); e(25.05,'glibber',-9,seed=1); e(25.46,'eimer',-9)
e(25.75,'lachen',-7,1.25,art='mann',seed=0); e(26.85,'lachen',-7,1.0,art='mann',seed=1); e(27.95,'schritte',-14,.3,art='stein'); e(29.95,'lachen',-13,.5,art='mann',seed=2); e(30.45,'wusch',-17,hoehe=.8); e(30.5,'rascheln',-14,.4); e(32.75,'ding',-16)
# 5 Morgen
e(33.15,'emobil',-13,2.1,hoehe=1.3); e(33.2,'glitzer',-17,1.2); e(35.2,'emobil',-15,2.0,hoehe=1.1); e(35.85,'glibber',-6,2.5,art='druck',hoehe=.8); e(37.2,'glibber',-10,seed=1); e(37.75,'glibber',-6,seed=2); e(38.6,'oma_schreck',-14); e(39.02,'ding',-9); e(39.1,'oma_hm',-12); e(39.3,'glitzer',-13,.6)
# 6 Aufprall: ansteigen, fast still, Knall
e(39.85,'motor',-6,2.45,art='sport'); e(41.7,'vorbeifahrt',-9,.8); e(42.35,'motor',-13,1.4,art='sport',hoehe=1.2); e(42.5,'lachen',-7,1.2,art='mann',seed=0)
e(43.72,'wusch',-8,hoehe=.5); e(43.9,'herz',-9,1.3); e(44.75,'glibber',-11,seed=1,hoehe=.6)
e(45.18,'stein',-4,vorn=1,art='hart'); e(45.22,'stein',-7,1.0); e(45.5,'knirschen',-9); e(45.85,'stein',-7,art='hart',hoehe=.8)
B=46.28
e(B,'einschlag',5,2.1,vorn=1); e(B,'aufprall',4,1.3,vorn=1,art='blech'); e(B,'einschlag',3,1.4,vorn=1,art='tief'); e(B+.03,'stein',0,.7,art='bricht'); e(B+.1,'glasbruch',-6)
e(B+.35,'metall',-6); e(B+.6,'metall',-8,hoehe=1.2); e(46.98,'wusch',-7,hoehe=.6); e(47.0,'schlurf',-5,.85); e(47.35,'aufprall',-14,.3,art='dumpf',hoehe=1.3)
A=47.83
e(A,'aufprall',2,1.2,vorn=1,art='blech',hoehe=.85); e(A,'einschlag',1,1.3,vorn=1,art='tief'); e(A+.08,'funkgeraet',-5,.7); e(A+.1,'reifenquietschen',-6,1.0,hoehe=.7); e(A+.55,'funkgeraet',-8,.5); e(49.05,'zischen',-10,1.4); e(49.1,'metall',-7,hoehe=.9); e(49.35,'metall',-12,hoehe=1.3); e(49.55,'tropfen',-13); e(50.05,'seufzer',-10,.6)
# 7 Koerner
e(50.7,'wusch',-12,hoehe=.7); e(51.35,'platschen',-8,.9); e(51.6,'glibber',-14,2.0,art='giessen',hoehe=.8); 
for i,t in enumerate((52.4,52.62,52.8,53.05)): e(t,'plopp',-13,hoehe=1.1+.12*i)
e(53.9,'glibber',-8,2.1,art='druck'); e(54.9,'plopp',-13,hoehe=1.4); e(55.1,'plopp',-13,hoehe=1.2); e(55.4,'plopp',-14,hoehe=1.5); e(56.1,'glibber',-10,seed=1); e(56.75,'wusch',-10)
e(57.0,'einschlag',-1,1.2,vorn=1,art='tief'); e(57.0,'stein',-1,vorn=1,art='hart',hoehe=.8); e(57.12,'knirschen',-7); e(57.5,'stein',-6,art='hart'); e(57.55,'stein',-9,1.1); e(57.8,'stein',-8,art='hart',hoehe=1.1); e(58.3,'knirschen',-10)
# 8 Spanien
e(59.0,'papier',-7,art='zeitung'); e(59.2,'rad_rollt',-13,2.4); e(60.75,'papier',-9); e(61.65,'ding',-15)
# 9 Ende
e(61.95,'knarzen',-7); e(62.45,'metall',-11); e(62.7,'schritte',-10,.3,art='stein'); e(62.95,'schritte',-10,.3,art='stein'); e(63.15,'klingeln',-17,.4,f=1500); e(63.3,'rad_rollt',-10,1.1); e(64.32,'aufprall',-6,.5,art='dumpf'); e(64.35,'metall',-10); e(64.75,'schreck',-13)
e(65.35,'schritte',-13,.3,art='stein'); e(65.55,'wusch',-16); e(66.45,'loeffel',-7); e(66.8,'ding',-15,hoehe=1.2); e(68.35,'plopp',-14)
for i in range(4): e(68.62+i*.24,'schritte',-10,.3,art='stein')
e(69.35,'schreck',-12); e(69.62,'wusch',-8); e(69.82,'platschen',0,vorn=1,art='kuchen'); e(69.83,'glibber',-6,seed=0); e(70.05,'lachen',-9,1.1,art='oma'); e(70.33,'plopp',-9); e(70.35,'plopp',-11,hoehe=1.2); e(70.72,'lecken',-6,.5)
L.sort(key=lambda x:x.get('t',x.get('von')))
json.dump(L,open('arbeit/pudding/src/pudding.ton.json','w'),ensure_ascii=False,indent=0)
