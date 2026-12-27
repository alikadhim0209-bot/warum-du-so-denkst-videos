# python3 rebneu/bau.py : Stimme (3 Teile) + Schnittliste -> plan.json, vo.npz, kapitel_neu.txt
import sys,json,os,re,subprocess,numpy as np
sys.path.insert(0,'.');sys.argv=['plan.py','rebneu'];import plan as P
D='rebneu';V=1.1;SR=48000;F=30;nz=lambda s:re.sub(r'[^a-zäöüß0-9]','',s.lower())
W=[];Y=[]
for i,p in enumerate(json.load(open(D+'/stimme/worte.json'))):
    y=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',f'{D}/stimme/{i+1}.mp3','-af',f'atempo={V}','-ar',str(SR),'-ac','1','-f','f32le','-']),np.float32)
    y=y*(.1/np.sqrt((y[np.abs(y)>.01]**2).mean()));Y.append((np.tanh(y*1.1)/1.1).astype(np.float32));W.append([[w,a/V,b/V] for w,a,b in p])
L=[]
def B(ph,s,p=None,**k):  # Bild ab Wortfolge
    if isinstance(s,tuple):p=dict(f=s[0],m=s[1],**(p or {}),**k);s='3d'
    else:p=dict(p or {},**k)
    L.append(dict(q='b',ph=ph,s=s,p=p))
def FT(ph,f,c,c2,ers,**k):  # echtes Foto, sonst Ersatzszene
    if os.path.exists(f'{D}/bilder/{f}.jpg'):B(ph,'foto',dict(f=f,c=c,c2=c2,**k))
    else:FEHLT.append(f);B(ph,ers)
FEHLT=[]
def KAP(t,m):L.append(dict(q='kap',t=t,m=m))
def O(typ,t,**k):L.append(dict(q='o',o=dict(typ=typ,t=t,**k)))
def TEIL():L.append(dict(q='teil'))
exec(open(D+'/spec.py').read())
T=[];OV=[];KP=[];VN={};t=0.;ti=0;m='a';wart=[];neuk=False;kid='start'
bl=[]  # (teil,wortindex,eintrag)
j=0
for e in L:
    if e['q']=='teil':ti+=1;j=0;continue
    if e['q']!='b':continue
    tk=[nz(w[0]) for w in W[ti]];q=[nz(x) for x in e['ph'].split() if nz(x)]
    h=next((h for h in range(j,len(tk)-len(q)+1) if tk[h:h+len(q)]==q),None);assert h is not None,('nicht gefunden',ti,e['ph'],' '.join(w[0] for w in W[ti][j:j+14]))
    e['t']=ti;e['a']=h;j=h+1;bl.append(e)
for n,e in enumerate(bl):e['z']=bl[n+1]['a'] if n+1<len(bl) and bl[n+1]['t']==e['t'] else len(W[e['t']]);assert n==0 or e['a']==0 or bl[n-1]['t']==e['t']
nk={id(e):0 for e in bl}
for k,e in enumerate(L):
    if e['q']=='kap':
        v=next((x for x in L[k-1::-1] if x['q']=='b'),None)
        if v:nk[id(v)]=1
for e in L:
    if e['q']=='teil':continue
    if e['q']=='kap':m=e['m'];kid=e['t'];KP.append((len(T),e['t']));wart.append(dict(typ='kap',t=e['t'],d=3.4,ab=.3));neuk=True;continue
    if e['q']=='o':wart.append(e['o']);continue
    w=W[e['t']];y=Y[e['t']];g=lambda j:max(0.,w[0][1]-.1) if j<=0 else(min(len(y)/SR,w[-1][2]+.35) if j>=len(w) else w[j][1]-min(.28,max(0,(w[j][1]-w[j-1][2])*.6)))
    a,z=e['a'],e['z'];c0,c1=g(a),g(z);lead=.5 if neuk else .6 if not T else 0;na=.7 if nk[id(e)] else 0;p=e['p']
    if 'zw' in p:
        h=a;Z=[]
        for ph in p.pop('zw'):
            q=[nz(x) for x in ph.split()];h=next(i for i in range(h,z) if [nz(x[0]) for x in w[i:i+len(q)]]==q);Z.append(round(w[h][1]-c0+lead,2));h+=1
        p['z']=Z
    if neuk:p['snd']=p.get('snd',[])+[['treffer',.1,.5]]
    neuk=False;ue=round((t+c1-c0+lead+na)*F)/F-t
    for o in wart:
        o=dict(o);ab=o.pop('ab',.2);dd=o.pop('d',3)
        if isinstance(ab,str):
            q=[nz(x) for x in ab.split()];ab=w[next(i for i in range(a,z) if [nz(x[0]) for x in w[i:i+len(q)]]==q)][1]-c0+lead
        o['a']=round(t+ab,2);o['b']=round(o['a']+dd,2);OV.append(o)
    wart=[];VN[str(len(T))]=y[int(c0*SR):int(c0*SR)+int(min(c1-c0,ue-lead)*SR)]
    T.append(dict(s=e['s'],p=p,t=round(t,4),d=round(ue,4),k=kid,m=m,x=' '.join(x[0] for x in w[a:z]),w=[[round(x[1]-c0+lead,2),round(x[2]-c0+lead,2)] for x in w[a:z]],lead=lead));t+=ue
OV.sort(key=lambda o:o['a'])
for i,o in enumerate(OV):
    for v in OV[:i]:
        if v['b']>o['a']-.1:
            if v['typ']=='kap' and o['typ']=='zeit':o['y']=330
            else:v['b']=round(o['a']-.12,2)
bil=[]
for b in T:
    for q in('f','fb','k'):
        u=b['p'].get(q)
        if isinstance(u,str) and (q!='f' or b['s'] in('foto','akte')) and u not in bil:bil.append(u)
Q=json.load(open(D+'/bilder/quellen.json')) if os.path.exists(D+'/bilder/quellen.json') else {}
E=2.6;T[-1]['d']=round(T[-1]['d']+E,4);t+=E
json.dump(dict(T=T,total=round(t,3),FPS=F,kapitel=len(KP),cues=P.cues([dict(b,x=b['x'].replace('SECHSUNDDREISSIG','sechsunddreißig').replace('SECHSUNDVIERZIG','sechsundvierzig').replace('FÜNFZIG','fünfzig')) for b in T]),bilder=bil,quellen=Q,over=OV,direkt=1),open(D+'/plan.json','w'),ensure_ascii=False);np.savez(D+'/stimme/vo.npz',**VN)
PL=json.load(open(D+'/plan.json'));PL['cues']=[[a,b,c.replace('achtzehnter Februar','18. Februar')] for a,b,c in PL['cues']];json.dump(PL,open(D+'/plan.json','w'),ensure_ascii=False)
K=['0:00 Die Zeugin']+[f"{int(T[i]['t']//60)}:{int(T[i]['t']%60):02d} {q}" for i,q in KP];open(D+'/kapitel_neu.txt','w').write('\n'.join(K)+'\n');print('\n'.join(K))
print(round(t,1),'s',len(T),'Bilder, Schnitt',round(t/len(T),1),'s | Fotos fehlen',FEHLT);print('lang:',[(i,round(b['d'],1),b['p'].get('f'),b['p'].get('m')) for i,b in enumerate(T) if b['d']>7.5]);print('kurz:',[(i,round(b['d'],1)) for i,b in enumerate(T) if b['d']<1.6])
