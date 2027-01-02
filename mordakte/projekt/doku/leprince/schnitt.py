ECHT='ECHTE AUFNAHME · Louis Le Prince, 1888 · gemeinfrei' if os.path.exists(H+'/bilder/film_garten_00.jpg') else 'PLATZHALTER · echter Film folgt'
PL=lambda z,g,**k:dict(ort='platz',m='',von=0,dauer=4,p=dict(z=z,g=g,**k))
FI=lambda ab,m,dauer,t=None,**p:dict(ab=ab,ort='film',m=m,von=0,dauer=dauer,o=ECHT,amb='projektor',hell=1.0,z0=1,z1=1,p=p,**({'t':t,'tz':84} if t else {}))
SHOTS=[
 FI('Der Mann','garten',2.4,rahmen=1,z0=1.0,z1=1.03,br=820,cy=962),
 FI('verschwand','garten',1.6,start=.6,x=[.45,.5],y=[.5,.5],z0=1.0,z1=1.14),
 FO('Leeds','leprince',ers=PL(['PLATZHALTER: PORTRÄT','Louis Le Prince, um 1889'],[3,4]),t='LOUIS LE PRINCE',tz=84,ty=1150),
 FI('filmt seine','garten',2,start=.2,x=[.62,.5],z0=1.15,z1=1.0),
 FI('VOR Edison','bruecke',3.2,t='LEEDS BRIDGE, 1888',rahmen=1,z0=1,z1=1.05,br=950),
 D3('Zwei Jahre','bahnsteig','gehen',1.0,7,amb='bahnhof',snd=[['schritte',0,.5]],kam=('Vertical Arc',3,0.9)),
 FO('Vorher besucht','dijon',ers=PL(['PLATZHALTER: FOTO','Bahnhof Dijon, alte Postkarte'],[3,2],rahmen=1),voll=False,t='DIJON, FRANKREICH',tz=84),
 D3('Am 16.','bahnsteig','seite',1,6,amb='bahnhof',snd=[['schritte',0,.6]],t='16. SEPTEMBER 1890',tz=88,kam=('Side Tracking',2.3,.45)),
 D3('will er nach','bahnsteig','abfahrt',.6,4,amb='bahnhof',snd=[['anfahrt',0,.7]],kam=('Crane Down',5,0.8)),
 D3('Dort warten','bahnsteig','ankunft',.5,4,amb='bahnhof',snd=[['vorbei',0,.5]],t='PARIS',tz=92,kam=('Dolly In',3.6,1)),
 D3('er NICHT','bahnsteig','warten',.5,4,amb='bahnhof',snd=[['schlag',.02,.45]],kam=('Backward Orbit',2.7,.45)),
 D3('Kein Koffer','abteil','netz',0,3,amb='zug',kam=('Tilt',1.5,1)),
 D3('Keine Leiche','abteil','blick',.5,4,amb='zug',kam=('Dolly In',2,1)),
 D3('Der Letzte','bahnsteig','bruder',.25,4,amb='bahnhof',snd=[['anfahrt',0,.5]],t='DER BRUDER',t2='letzter bekannter Zeuge',tz=84,ty=330,kam=('Side Tracking',2.3,.45)),
 FO('Seine Frau','edison',ers=PL(['PLATZHALTER: FOTO','Thomas Edison, 1888'],[3,4]),t='THOMAS EDISON',t2='nur ein Verdacht, nie belegt',tz=80,ty=1120),
 D3('Ein Polizeifoto','archiv','gang',0,4,amb='keller',snd=[['papier',.1,.4]],kam=('FPV',2,.32)),
 FO('zeigt einen','seine',ers=PL(['PLATZHALTER: FOTO','Paris, Seine, um 1890 bis 1900'],[3,2],rahmen=1),voll=False,t='DIE SEINE IN PARIS',tz=84),
 D3('Er sieht','archiv','mappe',.3,4,amb='keller',t='NICHT BESTÄTIGT',tz=84,kam=('Crane Down',0.9,1)),
 D3('Ist Louis','bahnsteig','frage',.2,4.6,amb='bahnhof',p=dict(weg=2.55),snd=[['herz',0,.7],['zisch','JE',.8],['schlag','JE',.5]],kam=('Dolly In',3.3,1)),
]
# Kreis: die letzten 0,75 s zeigen wieder die echte Aufnahme, sie gehen in das erste Bild über
SCHLUSS=dict(ort='film',m='garten',von=0,dauer=2.4,o=ECHT,amb='projektor',hell=1.0,z0=1,z1=1,p=dict(rahmen=1,z0=.97,z1=1.0,br=820,cy=962),snd=[])
