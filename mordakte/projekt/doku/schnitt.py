# python3 schnitt.py <film> : verbesserte Fassung aus vorhandener Stimme. Liest <film>/schnitt_spec.py, schreibt plan.json + stimme/vo.npz
# Alte Fassung vorher sichern: plan_v1.json + stimme/vo_v1.npz (entstehen beim ersten Lauf aus plan.json).
# Spec: NEU=[('id','sauberer Text'),…] in Reihenfolge der neuen Aufnahme; L=[…] aus
#  V(beat,[bild,…],von='Satzanfang',bis='Satzende')   Stimme aus altem Beat; N('id',[bild,…]) neue Stimme; X(sek,'szene',{…}) ohne Stimme
#  bild = ('3d',{…}) oder ('Wortfolge ab der geschnitten wird','3d',{…}); p['zw']=['Wort',…] setzt die Zeitmarken z; bilder None = altes Bild
#  KAP('Name',m='c',id='x')  neues Kapitel (kleine Einblendung + Beschreibung), O(typ,t,u=…,ab='Wort'|sek,d=3,…) Einblendung, gilt fuer den naechsten Eintrag
import sys,json,os,re,shutil,subprocess,numpy as np
D=sys.argv[1];V0=1.1;SR=48000
import plan as P
if not os.path.exists(D+'/plan_v1.json'):
    shutil.copy(D+'/plan.json',D+'/plan_v1.json');shutil.copy(D+'/stimme/vo.npz',D+'/stimme/vo_v1.npz')
A=json.load(open(D+'/plan_v1.json'));VO=np.load(D+'/stimme/vo_v1.npz');AT=A['T']
nz=lambda s:re.sub(r'[^a-zäöüß0-9]','',s.lower())
def finde(tok,ph,ab=0,wo=''):
    q=[nz(x) for x in ph.split() if nz(x)];t=[nz(x) for x in tok]
    for i in range(ab,len(t)-len(q)+1):
        if t[i:i+len(q)]==q:return i
    raise SystemExit(f'nicht gefunden: "{ph}" in {wo} {" ".join(tok)[:160]}')
L=[]
def V(i,bilder=None,von=None,bis=None):L.append(dict(q='v',i=i,b=bilder,von=von,bis=bis))
def N(k,bilder,von=None,bis=None):L.append(dict(q='n',i=k,b=bilder,von=von,bis=bis))
def X(d,s,p):L.append(dict(q='x',d=d,b=[(s,p)]))
def KAP(t,m=None,id=None):L.append(dict(q='kap',t=t,m=m,id=id))
def O(typ,t,**k):L.append(dict(q='o',o=dict(typ=typ,t=t,**k)))
G=dict(V=V,N=N,X=X,KAP=KAP,O=O,F=25,NEU=[],MUSIK='c');exec(open(D+'/schnitt_spec.py').read(),G);F=G['F']
# neue Aufnahme zerlegen
NW={}
def lade(LI,Q):
    W=[[w,a/V0,b/V0] for w,a,b in json.load(open(Q+'/worte.json'))]
    y=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',Q+'/stimme.mp3','-af',f'atempo={V0}','-ar',str(SR),'-ac','1','-f','f32le','-']),np.float32)
    y=y*(.1/np.sqrt((y[np.abs(y)>.01]**2).mean()));y=(np.tanh(y*1.1)/1.1).astype(np.float32);j=0
    for k,txt in LI:
        tok=txt.replace(' …','…').split(' ');w=W[j:j+len(tok)]
        assert [nz(a) for a in tok]==[nz(q[0]) for q in w],(k,tok,[q[0] for q in w])
        a=max(0,w[0][1]-.06);e=min(len(y)/SR,w[-1][2]+.12);s=y[int(a*SR):int(e*SR)].copy();n=int(.03*SR);s[:n]*=np.linspace(0,1,n);s[-n:]*=np.linspace(1,0,n)
        NW[k]=dict(tok=tok,w=[[q[1]-a,q[2]-a] for q in w],y=s);j+=len(tok)
    assert j==len(W),('uebrig',W[j:])
if G['NEU']:lade(G['NEU'],D+'/neu')
if os.path.exists('haken/worte.json'):exec(open('haken/texte.py').read());lade(HAKEN,'haken')  # Spannungssaetze fuer alle Filme
T=[];OV=[];KP=[];VN={};t=0.;m=G['MUSIK'];kid='start';wart=[];ueber=0.
def neu(s,p,d,x='',w=[],lead=0):
    global t,ueber
    e=t+d;d2=max(1,round((e+ueber)*F)-round((t+ueber)*F))/F if 0 else round((e+ueber)*F)/F-round((t+ueber)*F)/F
    T.append(dict(s=s,p=p,t=0,d=round(d2,4),k=kid,m=m,x=x,w=w,lead=lead));t=e
hat=False
for n,e in enumerate(L):
    if e['q']=='kap':
        m=e['m'] or m;kid=e['id'] or e['t'][:6].lower();KP.append((len(T),e['t']));wart.append(dict(typ='kap',t=e['t'],d=3.4,ab=.25));hat=True;continue
    if e['q']=='o':wart.append(e['o']);continue
    i0=len(T);t0=t
    if e['q']=='x':
        s,p=e['b'][0];p=dict(p)
        if hat:p['snd']=p.get('snd',[])+[['boom',.1,.28]]
        neu(s,p,e['d']);W=[];tok=[];lead=0
    else:
        if e['q']=='v':
            b=AT[e['i']];Y=VO[str(e['i'])];q=b.get('lead',0);alle=b['x'].split();a=finde(alle,e['von'],0,e['i']) if e['von'] else 0;z=len(alle)
            if e['bis']:z=finde(alle,e['bis'],a,e['i'])+len([1 for u in e['bis'].split() if nz(u)])
            wz=[[u-q,v-q] for u,v in b['w']]
        else:
            b=None;r=NW[e['i']];Y=r['y'];alle=r['tok'];wz=r['w'];a=finde(alle,e['von']) if e['von'] else 0;z=finde(alle,e['bis'],a)+len([1 for u in e['bis'].split() if nz(u)]) if e['bis'] else len(alle)
        g=lambda j:0. if j<=0 else(len(Y)/SR if j>=len(wz) else wz[j][0]-min(.28,max(0,(wz[j][0]-wz[j-1][1])*.6)))
        cut=lambda j:g(j)
        lead=.0 if not T else (.35 if hat else .12 if e['q']=='n' else 0)
        naechst=next((f for f in L[n+1:] if f['q']!='o'),None);nach=.55 if naechst and naechst['q']=='kap' else .16 if e['q']=='n' else 0
        B=e['b'] or [(b['s'],dict(b['p']))]
        st=[a];
        for u in B[1:]:st.append(finde(alle,u[0],st[-1]+(1 if 1 else 0),str(e['i'])))
        st.append(z)
        for h,u in enumerate(B):
            s,p=u[-2:];p=dict(p);c0=cut(st[h]);c1=cut(st[h+1]);le=lead if h==0 else 0;na=nach if h==len(B)-1 else 0
            if e['b'] is None and 'z' in p and a:p['z']=[round(v-(b['w'][a][0]-(wz[a][0]-c0)),2) for v in p['z']]
            if 'zw' in p:
                j=st[h];Z=[]
                for ph in p.pop('zw'):j=finde(alle,ph,j,str(e['i']));Z.append(round(wz[j][0]-c0+le,2));j+=1
                p['z']=p.pop('zv',[])+Z
            if hat and h==0:p['snd']=p.get('snd',[])+[['boom',.1,.28]]
            VN[str(len(T))]=Y[int(c0*SR):int(c1*SR)]
            neu(s,p,c1-c0+le+na,' '.join(alle[st[h]:st[h+1]]),[[round(v[0]-c0+le,2),round(v[1]-c0+le,2)] for v in wz[st[h]:st[h+1]]],le)
        W=wz;tok=alle
    for o in wart:
        o=dict(o);ab=o.pop('ab',.2);dd=o.pop('d',3)
        if isinstance(ab,str):ab=wz[finde(alle,ab,a,str(e['i']))][0]-cut(a)+lead
        o['_i']=i0;o['_ab']=ab;o['_d']=dd;OV.append(o)
    wart=[];hat=False
tt=0
for b in T:b['t']=round(tt,4);tt+=b['d']
for k,b in enumerate(T):
    if str(k) in VN:
        mx=int((b['d']-b['lead'])*SR);VN[str(k)]=VN[str(k)][:mx]
for o in OV:o['a']=round(T[o.pop('_i')]['t']+o.pop('_ab'),2);o['b']=round(o['a']+o.pop('_d'),2)
# Einblendungen oben links duerfen sich nie ueberdecken: spaetere rueckt nach unten, gleiche Art wird vorher beendet
OV.sort(key=lambda o:o['a'])
for i,o in enumerate(OV):
    for v in OV[:i]:
        if v['b']>o['a']-.1:
            if v['typ']=='kap' and o['typ']=='zeit' and not o.get('y'):o['y']=330
            elif v['typ'] in('zeit','gross','titel') and o['typ'] in('zeit','gross','titel','kap'):v['b']=round(o['a']-.12,2)
for b in T:
    if b['s']=='pc':
        for o in OV:
            if o['a']<b['t']<o['b'] and o['typ']!='klein':o['b']=round(b['t']+.05,2)
OV=[o for o in OV if o['b']-o['a']>.6]
bil=[]
for b in T:
    p=b['p']
    for q in('f','fb','k'):
        for u in (p[q] if isinstance(p.get(q),list) else [p.get(q)]):
            if (q!='f' or b['s'] in('foto','akte') or (b['s']=='pc' and not p.get('bg'))) and isinstance(u,str) and u not in bil:bil.append(u)
    for q in p.get('bilder',[]):
        if q not in bil:bil.append(q)
fe=[q for q in bil if not os.path.exists(f'{D}/bilder/{q}.jpg')];assert not fe,('Bilder fehlen',fe)
json.dump(dict(T=T,total=round(tt,3),FPS=F,kapitel=len(KP),cues=P.cues(T),bilder=bil,quellen=A['quellen'],over=OV,direkt=1),open(D+'/plan.json','w'),ensure_ascii=False)
np.savez(D+'/stimme/vo.npz',**VN)
# Beschreibung: Kapitelzeiten
K=['0:00 '+G.get('START','Der Fall')]+[f"{int(T[i]['t']//60)}:{int(T[i]['t']%60):02d} {t}" for i,t in KP];open(D+'/kapitel_neu.txt','w').write('\n'.join(K)+'\n')
fig=sum(b['d'] for b in T if b['s']=='3d' or 'bg' in b['p']);print(round(tt,1),'s =',f'{int(tt//60)}:{int(tt%60):02d}','| vorher',round(A['total'],1),'|',len(T),'Bilder | 3D %.0f%%'%(100*fig/tt));print('\n'.join(K))
lauf=0;mx=[]
for b in T:
    if b['s']=='3d' or 'bg' in b['p']:
        if lauf>12:mx.append((round(b['t']-lauf,1),round(lauf,1)))
        lauf=0
    else:lauf+=b['d']
print('ueber 12 s ohne 3D ab (Start,Dauer):',mx);print('Bilder laenger als 14 s:',[(i,round(b['t'],1),round(b['d'],1),b['p'].get('f'),b['p'].get('m')) for i,b in enumerate(T) if b['d']>14])
