import json
L=[]
def b(n,von,bis,laut,**o):
    e={"name":n,"von":von,"bis":bis,"laut":laut}; k={x:o.pop(x) for x in ("pan","ein","aus","fern") if x in o}; e.update(k)
    if o: e["optionen"]=o
    L.append(e)
def g(t,n_,dauer=None,laut=None,pan=None,vorn=False,fern=None,**o):
    e={"t":round(t,3),"name":n_}
    if dauer: e["dauer"]=dauer
    if laut is not None: e["laut"]=laut
    if pan is not None: e["pan"]=pan
    if vorn: e["vorn"]=True
    if fern: e["fern"]=fern
    if o: e["optionen"]=o
    L.append(e)
# --- 1 Ampel und Fahrt
b("vogelzwitschern",0,4.1,-26); b("wind",0.9,2.95,-20)
g(0.0,"motor",1.0,-9,art="sport",drehzahl=[[0,1100],[0.16,1500],[0.55,6200],[1.0,7000]])
g(0.17,"reifenquietschen",0.62,-6,hoehe=1.1); g(0.89,"wusch",laut=-4)
g(0.95,"motor",2.0,-11,art="sport",drehzahl=[[0,5200],[0.7,6800],[1.1,5600],[2.0,6900]])
g(1.45,"vorbeifahrt",1.1,-7,v=30,**{"von":-1})
for i in range(8): g(2.09+i*0.106,"aufprall",0.35,-5 if i else -2,(-0.6 if i%2 else 0.6),art="blech" if i%2 else "leicht",glas=0)
b("vogelzwitschern",2.95,4.1,-22); g(2.95,"wasserstrahl",1.15,-17,0.4)
g(3.05,"vorbeifahrt",0.95,-5,v=34,**{"von":1}); g(3.38,"aufprall",0.6,-1,-0.3,True,art="blech",glas=0); g(3.42,"papier",0.9,-10,art="flattern"); g(3.5,"plopp",None,-6,hoehe=1.3); g(3.98,"wusch",laut=-5)
# --- 2 Haustuer
b("vogelzwitschern",4.05,9.65,-25); g(4.09,"aufprall",0.5,-3,art="dumpf",glas=0)
g(4.68,"tuerklingel",None,-7); g(5.1,"tuer_auf",None,-9,0.3)
g(5.44,"klick",None,-8,-0.5)
for i in range(3): g(5.66+i*0.09,"plopp",None,-9,-0.5,hoehe=1.0+0.2*i)
g(6.06,"wusch",0.35,-14)
for i in range(3): g(6.33+i*0.35,"klick",None,-10,0.1)
g(7.88,"papier",0.45,-8,-0.3,art="blatt")

g(9.12,"papier",0.4,-9,-0.3,art="knuellen"); g(9.63,"wusch",laut=-4)
# --- 3 verkauft
b("vogelzwitschern",9.6,13.25,-24)
for i in range(8): g(9.77+i*0.115,"stempel",0.35,-4 if i%2 else -2,-0.5+i*0.14)
g(9.8,"schritte",0.95,-13,n=6,tempo=6,boden="asphalt"); g(9.95,"geldrascheln",0.9,-12,art="schwall"); g(10.72,"kasse",None,-6)
g(10.85,"dampf",1.3,-19); g(11.98,"plopp",None,-5,0.4,hoehe=0.7); g(12.12,"papier",0.35,-14,0.4,art="knuellen"); g(12.62,"geldrascheln",0.6,-9,art="schwall")
# --- 4 Beute
b("grillen",13.2,17.38,-27); g(13.15,"motor",4.2,-13,art="sport",drehzahl=[[0,3200],[1.0,3600],[1.1,3000],[2.2,3800],[3.2,4300],[4.2,4600]])
g(14.17,"blechtonne",0.9,-2,0.2,n=3); g(14.28,"plopp",None,-8,0.3,hoehe=0.8); g(14.6,"blechtonne",0.9,-8,-0.4,n=3)
g(15.34,"aufprall",0.45,-3,0.1,art="leicht",glas=0.6)
g(15.42,"boing",None,-7,0.3,hoehe=1.2); g(15.5,"aufprall",0.35,-8,-0.3,art="leicht",glas=0.5); g(15.62,"plopp",None,-8,hoehe=1.1)
for i in range(7): g(16.3+i*0.145,"holzbruch",0.35,-6 if i else -3,0.5-0.12*i)
g(16.62,"plopp",None,-10,-0.2,hoehe=1.0); g(17.33,"aufprall",0.45,-7,art="dumpf",glas=0)
# --- 5 ruhige Woche
b("grillen",17.35,22.5,-21); g(17.4,"tuer_auf",None,-8); g(17.95,"plopp",None,-10,hoehe=0.9)
g(19.62,"wusch",0.4,-15); g(19.82,"wusch",0.4,-16)
for t,v in ((20.42,1),(21.1,-1),(21.86,1)): g(t,"vorbeifahrt",0.85,-3,v=26,**{"von":v}); g(t+0.12,"reifenquietschen",0.4,-11,0.6*v)
g(21.92,"geldrascheln",0.4,-9,0.2,art="zaehlen"); g(22.3,"papier",0.5,-10,0.2,art="flattern"); g(22.47,"wusch",laut=-12)
# --- 6 Garage
b("grillen",22.5,26.45,-27); b("motor",22.55,24.6,-19,art="sport"); b("geldrascheln",22.7,24.2,-19,art="zaehlen")
g(23.75,"schritte",0.35,-14,n=1,boden="asphalt"); g(24.18,"kette",0.4,-8,-0.2); g(24.32,"metallklaue",0.4,-7,-0.2); g(24.64,"wusch",0.4,-10)
for i in range(5): g(24.68+i*0.06,"plopp",None,-9,-0.5+0.1*i,hoehe=0.6+0.16*i)
for i,t in enumerate((24.97,25.37,25.77)): g(t,"motor",0.5,-3,art="sport",drehzahl=[[0,2000+800*i],[0.2,6200+500*i],[0.5,2600]]); g(t+0.03,"feuerstoss",0.4,-7,-0.4); g(t+0.08,"klick",None,-6,0.5)
g(25.5,"aufprall",0.5,-9,0.3,art="blech",glas=0); g(25.95,"hund",1.0,-14,0.5,n=2) ; g(26.02,"geldrascheln",0.35,-8,-0.5,art="zaehlen")
# --- 7 Schilder
b("vogelzwitschern",26.4,29.62,-23); g(26.95,"wusch",0.35,-13); g(27.22,"hammer",0.3,-3,-0.3,n=1); g(27.5,"hammer",0.3,-5,-0.3,n=1)
g(27.99,"aufprall",0.9,0,0,True,art="schwer",glas=0); g(28.2,"holzbruch",0.4,-14); 
for i in range(4): g(28.35+i*0.07,"klick",None,-12,0.3-0.2*i)
g(28.97,"plopp",None,-2,hoehe=0.6); g(29.05,"aufprall",0.35,-7,art="dumpf",glas=0); g(29.2,"wasserstrahl",0.4,-15,0.5)
# --- 8 zwanzig
g(29.63,"wusch",laut=-5); g(29.7,"motor",1.2,-9,art="sport",drehzahl=[[0,2500],[0.4,3400],[1.2,1700]]); 
for i in range(5): g(29.9+i*0.17,"klick",None,-15,0.3)
g(30.33,"boing",None,-11,hoehe=1.5)
# --- 9 Adresse
b("raumton",30.9,32.5,-20); b("motor",30.9,32.5,-22,art="sport"); g(31.0,"klick",None,-8,-0.3); g(31.22,"plopp",None,-10,0.2,hoehe=1.3); g(32.24,"klick",None,-12)
# --- 10 Rechnung
b("grillen",32.45,36.45,-26); g(32.49,"wusch",laut=-5); g(32.76,"papier",0.35,-3,-0.2,art="auf_tisch"); g(34.0,"kasse",None,-5,0.3); g(34.32,"geldrascheln",0.4,-9,0.3,art="zaehlen")
g(35.25,"geige",0.4,-19,-0.2,f=1500,kratz=1.0); g(35.62,"geige",0.3,-20,0.1,f=1750,kratz=1.0); g(35.92,"plopp",None,-10,0.2,hoehe=1.5)
g(35.98,"holzbruch",0.4,-8,-0.6,fern=0.4); g(36.25,"aufprall",0.8,-5,-0.6,fern=0.4,art="schwer",glas=0.3)
# --- 11/12 letzte Tuer
b("grillen",36.38,44.55,-25); b("wind",36.38,44.55,-27)
g(36.5,"schritte",0.75,-9,n=3,tempo=3.6,boden="wiese"); g(37.2,"schritte",0.5,-7,n=2,tempo=3.8,boden="holz")
g(38.1,"tuerklingel",None,-3); g(38.78,"tuerklingel",None,-6); g(38.9,"tuer_auf",None,-6,0.2)
g(39.94,"plopp",None,-6,0.1,hoehe=1.1); g(40.43,"plopp",None,-6,0.1,hoehe=1.3); g(40.86,"plopp",None,-6,0.1,hoehe=0.9)
g(41.92,"wusch",0.35,-14); g(42.95,"wusch",laut=-9); g(43.0,"motor",0.9,-13,art="sport",drehzahl=[[0,900],[0.45,1000],[0.6,2600],[0.9,1100]])
g(43.86,"wusch",0.3,-13); g(44.44,"tuer_zu",None,-1,0,True,art="haus")
# --- 13 Arbeitszimmer
b("raumton",44.5,48.95,-18); g(44.63,"klick",None,-2); 
for i,(t,d) in enumerate(((44.92,0.22),(45.17,0.18),(45.42,0.16))): g(t,"papier",d,-9,0.1,art="blatt")
g(45.72,"klick",None,-13); g(47.4,"klingeln",0.9,-6,n=1,f=2100); g(48.1,"aufprall",0.25,-8,art="dumpf",glas=0); g(48.12,"klingeln",0.8,-9,n=1,f=2600)
# --- 14 Huegelbau
b("vogelzwitschern",48.9,52.65,-22); g(48.95,"kette",0.55,-13,-0.4); g(49.3,"wusch",0.35,-14); g(49.55,"aufprall",0.6,-5,-0.2,art="dumpf",glas=0); g(49.6,"dampf",0.6,-15)
g(49.85,"hubbrummen",0.55,-9,[-0.4,0.4]) ; g(50.65,"papier",0.5,-13,[0.4,-0.1],art="blatt"); g(51.4,"klick",None,-5,-0.4); g(51.42,"klingeln",0.4,-14,-0.4,n=1,f=1700)
# --- 15 Kombi
b("motor",52.68,55.8,-15,art="alt"); b("fahrgeraeusch",52.68,55.8,-24); g(53.76,"aufprall",0.35,-6,art="dumpf",glas=0); g(54.12,"aufprall",0.35,-8,art="dumpf",glas=0); g(53.86,"platschen",0.35,-14,0.2,gross=0.2)
g(54.0,"klingeln",0.3,-17,0.4,n=2,f=1900); g(55.08,"tropfen",0.4,-9); g(55.3,"zischen",0.3,-17)
# --- 16 Notizbuch
b("raumton",55.78,58.95,-18); g(55.85,"papier",0.35,-11,art="blatt"); g(56.25,"papier",0.22,-7,-0.2,art="blatt"); g(56.45,"papier",0.2,-8,-0.2,art="blatt")
g(56.6,"motor",1.35,-13,art="alt",drehzahl=[[0,2600],[1.35,5200]]); g(57.99,"boing",None,-3,hoehe=1.3); g(58.05,"wusch",0.7,-9); g(58.55,"papier",0.4,-8,art="flattern"); g(58.93,"wusch",laut=-4)
# --- 17 neunzig
b("wind",58.9,60.0,-22); g(58.95,"motor",1.02,-1,art="sport",drehzahl=[[0,3800],[1.02,7400]]); g(59.15,"hubbrummen",0.8,-8); g(59.3,"klingeln",0.6,-13,-0.6,n=4,f=2300); g(59.4,"klingeln",0.5,-14,0.6,n=4,f=2700)
g(59.955,"aufprall",0.8,2,0,True,art="schwer",glas=0)
# --- 18 Flug
b("wind",60.0,62.4,-13,ein=0.12); g(61.0,"vogelzwitschern",0.9,-19); g(61.66,"wusch",0.5,-13); g(61.8,"geldrascheln",0.6,-13,art="zaehlen"); g(62.05,"klingeln",0.4,-17,n=1,f=1500)
g(62.36,"vorbeifahrt",0.7,-3,v=36,**{"von":1}); g(62.81,"aufprall",1.1,3,0,True,art="schwer",glas=0.6); g(62.83,"blechtonne",0.9,-1,-0.2,True,n=5); g(62.85,"holzbruch",0.5,-3,0.3); g(62.95,"papier",0.9,-11,art="flattern")
g(63.11,"aufprall",0.4,-1,0.1,True,art="blech",glas=0); g(63.29,"klingeln",0.6,-3,0.2,True,n=1,f=2400)
# --- 19 Ende
b("vogelzwitschern",63.3,"ende",-19,aus=0.2); b("motor",63.3,64.9,-16,art="alt",pan=[-0.2,-0.7]); g(63.4,"aufprall",0.3,-8,art="dumpf",glas=0); g(63.7,"aufprall",0.3,-9,art="dumpf",glas=0)
g(63.92,"wusch",0.3,-14); g(64.1,"klick",None,-3,0.4); g(64.12,"papier",0.25,-10,0.4,art="blatt")
for i in range(6): g(64.48+i*0.12,"plopp",None,-3-1.6*i,-0.2+0.1*i,hoehe=0.8+0.14*i)
g(65.28,"klick",None,-14)
json.dump(L,open("src/schwelle.ton.json","w"),indent=0,ensure_ascii=False); print(len(L))
