# python3 christie/plan.py : Text + Schnittliste -> kurz/christie/plan.json. Zeiten sind GESCHÄTZT (Silben), bis Vincents Aufnahme da ist.
# Mit echter Stimme: christie/worte.json = [["Wort",start,ende],…] ablegen (gleiche Wortfolge), dann rechnet das Skript mit den echten Zeiten.
import json,re,os
TEXT=open('christie/text_untertitel.txt').read().split()
ZAHL={'neunzehnhundertsechsundzwanzig':'1926','misses':'Mrs.'}
S=[ # ab, Ort oder Foto
dict(ab='Ihr Auto ist',ort='hang',m='fund',von=2.6,dauer=9,amb='morgen',snd=[['gras',0,.9],['gras',.55,.8]],cam=['Dolly In', 0.4]),
dict(ab='Ihr Mantel',ort='hang',m='mantel',von=0,dauer=1.5,amb='morgen',snd=[['stoff',.15,.7]],cam=['Crane Down', 0.25]),
dict(ab='Nur SIE',ort='hang',m='leer',von=0,dauer=3,amb='morgen',snd=[['kraehe',.7,.4]],cam=['Backward Orbit', 0.5]),
dict(ab='Verschwunden ist',ort='hang',m='front',von=0,dauer=2,amb='morgen',t='DEZEMBER 1926',cam=['Side Tracking', 0.25]),
dict(ab='die Krimi-Autorin',foto='christie1964',t='AGATHA CHRISTIE, 1964',x=[.5],y=[.25,.3],z0=1.02,z1=1.14,cam='Dolly In'),
dict(ab='Am Abend',ort='zimmer',m='kuss',von=.2,dauer=3.4,amb='zimmer',t='3. DEZEMBER 1926',tz=78,snd=[['stoff',.3,.5]],cam=['Crane Down', 0.13]),
dict(ab='und fährt in',ort='strasse',m='vorn',von=0,dauer=2,amb='fahrt',cam=['Backward Tracking', 0.25]),
dict(ab='Am Morgen steht',foto='wagen',x=[.5],y=[.5],z0=1.02,z1=1.1,voll=False,cam='Dolly In'),
dict(ab='LEER am',ort='hang',m='abhang',von=0,dauer=2,amb='morgen',snd=[['kraehe',.3,.4]],cam=['Vertical Arc', 0.35]),
dict(ab='TAUSENDE suchen',ort='suche',m='kette',von=0,dauer=2.6,amb='feld',snd=[['gras',0,.9],['gras',.8,.8]],cam=['Backward Tracking', 0.2]),
dict(ab='In den Hügeln',foto='newlands',voll=False,x=[.5],y=[.5],z0=1.02,z1=1.1,cam='Dolly In'),
dict(ab='Am Teich',foto='silentpool',voll=False,x=[.5],y=[.5],z0=1.02,z1=1.1,snd=[['wasser',.1,.4]],cam='Dolly In'),
dict(ab='Sogar aus',ort='suche',m='luft',von=.1,dauer=2.4,amb='feld',snd=[['flieger',0,1]],cam=['Side Tracking', 0]),
dict(ab='Der Erfinder',foto='doyle',x=[.5],y=[.2,.45],z0=1.1,z1=1.1,cam='Tilt'),
dict(ab='gibt ihren',ort='tisch',m='handschuh',von=0,dauer=2,amb='kerze',snd=[['ablegen',.1,.7]],cam=['Crane Down', 0.3]),
dict(ab='einem MEDIUM',ort='tisch',m='medium',von=0,dauer=1.6,amb='kerze',cam=['Dolly In', 0.3]),
dict(ab='Ihr Mann',ort='salon',m='mann',von=0,dauer=2.6,amb='zimmer',cam=['Backward Orbit', 0.45]),
dict(ab='Wegen einer',ort='salon',m='ring',von=0,dauer=4,amb='zimmer',snd=[['ring',.1,.5]],cam=['Crane Down', 0.3]),
dict(ab='Merkt euch',ort='salon',m='ring',von=2,dauer=4,amb='zimmer',t='NEELE',tz=130,fov=[22,22],snd=[['thud',0,.8]],cam=['Dolly In', 0.25]),
dict(ab='ELF Tage',ort='suche',m='abend',von=.3,dauer=2,amb='feld',t='11 TAGE',snd=[['gras',0,.8]],cam=['Backward Tracking', 0.25]),
dict(ab='Keine Spur',ort='suche',m='feld',von=0,dauer=2,amb='feld',snd=[['kraehe',.2,.35]],cam=['Backward Orbit', 0.5]),
dict(ab='Dabei sitzt',ort='saal',m='zeitung',von=0,dauer=2.2,amb='saal',snd=[['papier',.1,.8]],cam=['Side Tracking', 0.3]),
dict(ab='HOTEL in',foto='hotel',voll=False,x=[.5],y=[.5],z0=1.02,z1=1.08,cam='Dolly In'),
dict(ab='Im Gästebuch',ort='buch',m='schreibt',von=0,dauer=2.1,amb='zimmer',snd=[['stift',.1,.9]],cam=['Vertical Arc', 0.25]),
dict(ab='der Name NEELE',ort='buch',m='name',von=0,dauer=1.5,amb='zimmer',snd=[['stift',0,.8]],cam=['Dolly In', 0.15]),
dict(ab='Gedächtnisverlust',spaet=.55,ort='salon',m='mann2',von=0,dauer=2.4,amb='zimmer',cam=['Side Tracking', 0.2]),
dict(ab='Doch was',ort='zimmer',m='geht',von=0,dauer=2.4,amb='zimmer',snd=[['schritte',0,.5]],cam=['Crane Down', 0.25]),
dict(ab='und dem leeren',ort='hang',m='fund',bis=2.6,dauer=9,amb='morgen',snd=[['gras',.1,.8],['gras',.7,.8]],cam=['Dolly In', 0.4]),
]
nk=lambda x:re.sub(r'[^\wäöüßÄÖÜ]','',x).lower()
W=[];t=.08
if os.path.exists('christie/worte.json'):W=[list(x) for x in json.load(open('christie/worte.json'))];assert[nk(x[0])for x in W]==[nk(x)for x in TEXT if nk(x)];GES=False
else:
    GES=True
    for x in TEXT:
        if x=='…':t+=.32;continue
        n=max(1,len(re.findall(r'[aeiouyäöü]+',nk(x).replace('iu','i-u'))));d=.085+.148*n+(.06 if nk(x).upper()==re.sub(r'\W','',x) else 0);W.append([x,t,t+d]);t+=d+.03+{'.':.3,'?':.32,':':.2,',':.12}.get(x[-1],0)
total=round(W[-1][2]+.25,2);roh=[nk(x[0]) for x in W]
def finde(p,ab):
    p=[nk(x) for x in p.split()]
    for i in range(ab,len(roh)-len(p)+1):
        if roh[i:i+len(p)]==p:return i
    raise SystemExit('nicht gefunden '+' '.join(p))
sh=[];i=0
for s in S:
    i=finde(s.pop('ab'),i);s['a']=0 if not sh else round(max(W[i][1]-.06,W[i-1][2]+s.pop('spaet',-9)),3) # spaet: Bild davor nach dem letzten Wort so lange halten
    if sh:sh[-1]['b']=s['a']
    if 'ort' in s:s['o']='REKONSTRUKTION'
    sh.append(s)
sh[-1]['b']=total
for s in sh:
    if 'bis' in s:s['von']=round(s.pop('bis')-(s['b']-s['a']),3)
# Regel 31: je Einstellung eine benannte Kamerabewegung ohne Zoom; erstes und letztes Bild zeigen dieselbe Szene, dort läuft die Fahrt durch
for s in sh:
    if 'ort' in s:
        c=s.pop('cam');L=(s['b']-s['a'])*s.get('tempo',1);s.update(z0=1.02,z1=1.02,p=dict(cam=c,c0=s.get('von',0),c1=s.get('von',0)+L),cam=c[0])
sh[0]['p']['c0']=sh[-1]['p']['c0']=sh[-1]['von'];sh[-1]['p']['c1']=sh[0]['p']['c1']
open('christie/KAMERA.txt','w').write('Zeit, Dauer, Bewegung (Regel 31), Motiv\n'+''.join(f"{s['a']:6.1f} s {s['b']-s['a']:5.1f} s  {s['cam']:<18}{'Foto '+s['foto'] if 'foto' in s else s['ort']+' '+s['m']}\n" for s in sh))
for k in range(len(sh)):assert sh[k]['b']-sh[k]['a']>=.7,(k,sh[k])
w=[[ZAHL.get(nk(x[0]),None) and x[0].replace(x[0].rstrip('.,'),ZAHL[nk(x[0])]) or x[0],x[1],x[2]] for x in W]
g=[];c=[]
for q in w:
    L=len(' '.join(x[0] for x in c+[q]))
    if c and(L>24 or len(c)>=4 or q[1]-c[-1][2]>.3):g.append(c);c=[]
    c.append(q)
if c:g.append(c)
G=[]
for i,c in enumerate(g):
    b=g[i+1][0][1]-.03 if i+1<len(g) else total;b=min(b,c[-1][2]+.5);c=[[x[0],round(x[1],3),round(x[2],3),round(c[j+1][1]-.03 if j+1<len(c) else x[2]+.15,3)] for j,x in enumerate(c)];z=[c]
    if len(' '.join(x[0] for x in c))>14 and len(c)>1:
        k=min(range(1,len(c)),key=lambda k:abs(len(' '.join(x[0] for x in c[:k]))-len(' '.join(x[0] for x in c[k:]))));z=[c[:k],c[k:]]
    G.append(dict(a=round(max(0,c[0][1]-.05),3),b=round(b,3),zeilen=z))
json.dump(dict(key='christie',film='christie',doku=False,geschaetzt=GES,titel='Ganz England sucht sie',haken=['AUTO DA.','SIE IST WEG'],hakenBis=2.0,ende=total+1,total=total,shots=sh,gruppen=G,quellen=json.load(open('christie/bilder/quellen.json')),worte=w),open('kurz/christie/plan.json','w'),ensure_ascii=False)
d=[s['b']-s['a'] for s in sh];print(len(W),'Wörter',total,'s',len(sh),'Schnitte',round(min(d),2),round(max(d),2),'geschätzt' if GES else 'echt');print(' '.join(f"{i}:{s['a']:.1f}" for i,s in enumerate(sh)))
