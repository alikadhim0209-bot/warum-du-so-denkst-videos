# python3 diesel/plan.py : Text + Schnittliste -> kurz/diesel/plan.json. Zeiten sind GESCHÄTZT (Silben), bis Vincents Aufnahme da ist.
# Mit echter Stimme: diesel/worte.json = [["Wort",start,ende],…] ablegen (gleiche Wortfolge), dann rechnet das Skript mit den echten Zeiten.
import json,re,os
TEXT=open('diesel/text_untertitel.txt').read().split()
ZAHL={'neunzehnhundertdreizehn':'1913'}
S=[ # ab, Ort oder Foto
dict(ab='Um Viertel nach sechs will',ort='gang',m='steward',von=3.02,dauer=8,dreh=[0,.135],snd=[['klopf',.79,.9],['klopf',1.19,.8],['klopf',1.59,1]],amb='innen',cam=['Dolly In', 0.3]),
dict(ab='Aber die Kabine',ort='gang',m='oeffnen',von=.1,tempo=1.15,dauer=3,snd=[['klinke',.0,.5],['tuer',.15,.55]],amb='innen',cam=['Side Tracking', 0.25]),
dict(ab='Das Bett',ort='gang',m='bett',von=.3,dauer=3.2,amb='innen',snd=[['uhr',.1,.5]],cam=['Crane Down', 0.3]),
dict(ab='Der Mann heißt',foto='diesel1',x=[.5],y=[.25,.3],z0=1.0,z1=1.1,cam='Dolly In'),
dict(ab='Erfinder des',foto='motor',x=[.5],y=[.6,.3],z0=1.1,z1=1.1,cam='Tilt'),
dict(ab='September neunzehnhundertdreizehn',foto='schiff2',x=[.35,.65],y=[.5],z0=1.1,z1=1.1,t='SEPTEMBER 1913',t2='von Antwerpen nach England',cam='Side Tracking'),
dict(ab='isst er zu',ort='saal',m='essen',von=.4,dauer=4,snd=[['geschirr',.3,.4]],amb='saal',cam=['Backward Orbit', 0.45]),
dict(ab='Gegen zehn geht',ort='gang',m='abends',dreh=[0,.07],von=0,dauer=3.4,snd=[['klinke',.1,.5],['tuerzu',1.9,.5]],amb='innen',cam=['Side Tracking', 0]),
dict(ab='An Deck liegen',ort='deck',m='hut',von=0,dauer=3.2,t='ACHTERDECK',amb='see',cam=['Crane Down', 0.25]),
dict(ab='sein Mantel',ort='deck',m='hutnah',von=0,dauer=3,amb='see',cam=['Side Tracking', 0.4, -1]),
dict(ab='Tage später',ort='boot',m='weit',von=0,dauer=3,amb='moewen',t='ETWA ZEHN TAGE SPÄTER',cam=['Drone', 0.35]),
dict(ab='Seeleute',ort='boot',m='nah',von=.6,dauer=3.4,amb='moewen',cam=['Backward Orbit', 0.4]),
dict(ab='Diesels Sohn',ort='tisch',m='sohn',von=.15,dauer=3.2,amb='innen',snd=[['stoff',.2,.4]],cam=['Dolly In', 0.2]),
dict(ab='die Sachen aus',ort='tisch',m='sachen',von=0,dauer=3,snd=[['ablegen',.1,.6]],amb='innen',cam=['Side Tracking', 0.35]),
dict(ab='Aber der Tote',ort='meer',m='tag',von=0,dauer=4,amb='see',cam=['Drone', 0.3]),
dict(ab='Und es heißt',t='ÜBERLIEFERT',t2='nicht sicher belegt',tz=74,ty=330,fov=[54.5,54.5],dreh=[0,.12],ort='tisch',m='tasche',von=0,dauer=3.2,amb='zimmer',snd=[['ablegen',.15,.7]],cam=['Vertical Arc', 0.3]),
dict(ab='Erst nächste Woche',foto='diesel2',x=[.5],y=[.35],z0=1.02,z1=1.12,cam='Dolly In'),
dict(ab='Darin',ort='tisch',m='geld',von=0,dauer=2.4,amb='zimmer',snd=[['tasche',.0,.6]],cam=['Crane Down', 0.45]),
dict(ab='Unfall',ort='deck',m='leer',von=0,dauer=2.5,amb='nacht',t='UNFALL?',cam=['POV', 0.25]),
dict(ab='Selbsttötung',foto='diesel1913',x=[.5],y=[.1,.35],z0=1.1,z1=1.1,t='SELBSTTÖTUNG?',cam='Tilt'),
dict(ab='Ein Verbrechen',ort='schiff',m='fahrt',von=0,dauer=3,amb='nacht',t='VERBRECHEN?',cam=['Backward Orbit', 0.35]),
dict(ab='Nichts ist bewiesen',foto='diesel3',x=[.3,.7],y=[.3],z0=1.1,z1=1.1,cam='Side Tracking'),
dict(ab='Was geschah',ort='deck',m='geht',von=.1,dauer=4,amb='nacht',snd=[['schritte',0,.5]],cam=['Crane Down', 0.12]),
dict(ab='und Viertel nach',ort='gang',m='steward',bis=3.02,dauer=8,dreh=[0,.135],amb='innen',snd=[['teppich',0,.6]],cam=['Dolly In', 0.3]),
]
nk=lambda x:re.sub(r'[^\wäöüßÄÖÜ]','',x).lower()
W=[];t=.1
if os.path.exists('diesel/worte.json'):W=[list(x) for x in json.load(open('diesel/worte.json'))];assert[nk(x[0])for x in W]==[nk(x)for x in TEXT if nk(x)];GES=False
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
    i=finde(s.pop('ab'),i);s['a']=0 if not sh else round(W[i][1]-.06,3)
    if sh:sh[-1]['b']=s['a']
    if 'ort' in s:s['o']='REKONSTRUKTION'
    s.get('ort') in('gang','saal') and s.setdefault('hell',.94 if s['ort']=='saal' else .9);sh.append(s)
sh[-1]['b']=total
for s in sh:
    if 'bis' in s:s['von']=round(s.pop('bis')-(s['b']-s['a']),3)
# Regel 31: je Einstellung eine benannte Kamerabewegung ohne Zoom; erstes und letztes Bild zeigen dieselbe Szene, dort läuft die Fahrt durch
for s in sh:
    if 'ort' in s:
        c=s.pop('cam');L=(s['b']-s['a'])*s.get('tempo',1);s.update(z0=1.02,z1=1.02,p=dict(cam=c,c0=s.get('von',0),c1=s.get('von',0)+L),cam=c[0])
sh[0]['p']['c0']=sh[-1]['p']['c0']=sh[-1]['von'];sh[-1]['p']['c1']=sh[0]['p']['c1']
open('diesel/KAMERA.txt','w').write('Zeit, Dauer, Bewegung (Regel 31), Motiv\n'+''.join(f"{s['a']:6.1f} s {s['b']-s['a']:5.1f} s  {s['cam']:<18}{'Foto '+s['foto'] if 'foto' in s else s['ort']+' '+s['m']}\n" for s in sh))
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
json.dump(dict(key='diesel',film='diesel',doku=False,geschaetzt=GES,titel='Abends im Speisesaal, morgens WEG',haken=['ER MACHT','NICHT AUF'],hakenBis=2.0,ende=total+1,total=total,shots=sh,gruppen=G,quellen=json.load(open('diesel/bilder/quellen.json')),worte=w),open('kurz/diesel/plan.json','w'),ensure_ascii=False)
d=[s['b']-s['a'] for s in sh];print(len(W),'Wörter',total,'s',len(sh),'Schnitte',round(min(d),2),round(max(d),2),'geschätzt' if GES else 'echt');print(' '.join(f"{i}:{s['a']:.1f}" for i,s in enumerate(sh)))
