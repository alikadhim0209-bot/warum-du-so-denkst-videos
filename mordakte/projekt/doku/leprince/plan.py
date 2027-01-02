# python3 leprince/plan.py : Schnittplan kurz/leprince/plan.json. Ohne Stimme mit GESCHAETZTEN Wortzeiten.
# Liegt kurz/leprince/stimme_worte.json vor ([["Dieser",start,ende],…] in Sekunden, gleiche Woerter), wird alles auf die echte Stimme umgerechnet.
import json,re,os
H=os.path.dirname(os.path.abspath(__file__));D=H+'/../kurz/leprince';os.makedirs(D,exist_ok=True)
T=' '.join(re.sub(r'\[[^\]]*\]','',l).strip() for l in open(H+'/skript.txt').read().split('\n\n',2)[1].split('\n') if l.strip())
roh=[];
for x in T.split():
    if x=='…':roh[-1]+=' …'
    else:roh.append(x)
V=.12;w=[];t=V
F=D+'/stimme_worte.json';echt=os.path.exists(F)
if echt:
    R=json.load(open(F));nk=lambda x:re.sub(r'\W','',x).lower();assert len(R)==len(roh) and all(nk(a)==nk(b[0]) for a,b in zip(roh,R)),'Woerter passen nicht'
    w=[[a,V+b[1],V+b[2]] for a,b in zip(roh,R)]
else:
    SP={'1888.':1.25,'1890 …':1.35,'16.':.72,'SPURLOS.':.72,'GESTIEGEN?':.8,'Lumière.':.62,'Louis':.34}
    for a in roh:
        n=len(re.sub(r'\W','',a));d=SP.get(a,.085+.043*n+(.1 if a.isupper() and n>3 else 0));w.append([a,t,t+d]);t+=d+.025
        t+=.34 if a.endswith('…') else 0 if a=='16.' else .30 if a[-1] in '.?!' else .2 if a[-1]==':' else .12 if a[-1]==',' else 0
total=round(w[-1][2]+.75,2)
def finde(ph,ab=0):
    p=ph.split()
    for i in range(ab,len(roh)-len(p)+1):
        if all(re.sub(r'\W','',roh[i+j])==re.sub(r'\W','',p[j]) for j in range(len(p))):return i
    raise SystemExit('nicht gefunden: '+ph)
D3=lambda ab,ort,m,von,dauer,**k:dict(ab=ab,ort=ort,m=m,von=von,dauer=dauer,o='REKONSTRUKTION',**k)
FO=lambda ab,f,ers=None,**k:dict(ab=ab,foto=f,**k) if os.path.exists(f'{H}/bilder/{f}.jpg') or not ers else (print('FOTO FEHLT, Platzhalter:',f),dict(ab=ab,o='PLATZHALTER · echtes Foto folgt',**ers,**{a:b for a,b in k.items() if a in('t','t2','tz','ty','snd')}))[1]
exec(open(H+'/schnitt.py').read())
sh=[];i=0
for s in SHOTS:
    i=finde(s['ab'],i);a=0 if not sh else round(max(0,w[i][1]-.06),3)
    if sh:sh[-1]['b']=a
    s=dict(s);s.pop('ab')
    if s.pop('nurkarte',0):s['o']='KARTE · Route vereinfacht'
    s=dict(s);s['a']=a;s['snd']=[[q[0],round(q[1] if not isinstance(q[1],str) else w[finde(q[1],i)][1]-a,3),*q[2:]] for q in s.get('snd',[])];sh.append(s)
sh[-1]['b']=total
# Dampf vor der Tür genau auf „JE“, danach Kreis-Schluss mit der echten Aufnahme
sh[-1]['p']['weg']=round(w[finde('JE')][1]+.35-sh[-1]['a']+sh[-1]['von'],3)
e=round(w[-1][2]+.10,3);sh[-1]['b']=e;sh.append(dict(SCHLUSS,a=e,b=total))
# Kamerafahrt (Regel 31): gleichmäßig über die ganze Einstellung, Name je Einstellung auch ans Ende von skript.txt
Z=[]
for s in sh:
    l=round(s['b']-s['a'],3);k=s.pop('kam',None)
    if s.get('foto'):n=s.pop('kn','Dolly In')
    elif s['ort']in('film','platz'):s['von']=0;s['dauer']=max(l,.1);n=s.pop('kn','Dolly In')
    elif s['ort']=='karte':n='Drone'
    else:
        n,r,v=k or('Dolly In',1.5,.6);s['dauer']=max(s['dauer'],round(s.get('von',0)+l+.01,3));s['p']=dict(s.get('p',{}),fahrt=dict(n=n,a=s.get('von',0),l=l,r=r,v=v));s.setdefault('z0',1.02);s.setdefault('z1',1.02)
    Z.append(f"{s['a']:5.1f} s  {n:<17} {'Foto '+s['foto'] if s.get('foto') else s['ort']+' '+s['m']}")
X=open(H+'/skript.txt').read().rstrip().split('\n\n');open(H+'/skript.txt','w').write('\n\n'.join(X[:2])+'\n\nKAMERA (Regel 31, schreibt plan.py)\n'+'\n'.join(Z)+'\n')
g=[];c=[]
an=lambda q:q[0].replace(' …','…')
for q in w:
    if c and (len(' '.join(an(x) for x in c+[q]))>25 or len(c)>=4 or q[1]-c[-1][2]>.33):g.append(c);c=[]
    c.append(q)
    if q[0][-1] in '.?!:…,':g.append(c);c=[]
if c:g.append(c)
G=[]
for i,c in enumerate(g):
    L=[an(q) for q in c];k=len(L)
    if len(' '.join(L))>13 and k>1:k=min(range(1,len(L)),key=lambda j:abs(len(' '.join(L[:j]))-len(' '.join(L[j:]))))
    e=min(c[-1][2]+.35,g[i+1][0][1]-.05 if i+1<len(g) else 99)
    z=lambda a,b:[[L[j],round(c[j][1],3),round(c[j][2],3),round(c[j+1][1] if j+1<len(c) else e,3)] for j in range(a,b)]
    G.append(dict(a=round(c[0][1]-.05,3),b=round(e,3),zeilen=[y for y in(z(0,k),z(k,len(L))) if y]))
q={k:v['kurz'] for k,v in json.load(open(H+'/bilder/quellen.json')).items()} if os.path.exists(H+'/bilder/quellen.json') else {}
json.dump(dict(key='leprince',film='leprince',titel='Der Fall Le Prince, 1890',doku=False,geschaetzt=not echt,haken=['DIESE AUFNAHME','IST VON 1888'],hakenBis=2.0,ende=99,total=total,shots=sh,gruppen=G,quellen=q,worte=w),open(D+'/plan.json','w'),ensure_ascii=False,indent=1)
print('Woerter',len(w),'Laenge',total,'echt' if echt else 'GESCHAETZT')
for s in sh:print(round(s['a'],2),round(s['b']-s['a'],2),s.get('foto') or s['ort']+' '+s['m'])
