import os,sys,json,subprocess,wave,numpy as np
OHNE=os.environ.get('OHNE')=='1'  # OHNE=1: nur Musik und Geraeusche -> ton_ohne.wav
D=sys.argv[1];SR=48000;TL=json.load(open(D+'/plan.json'));T=TL['T'];N=int(TL['total']*SR)+SR
def ld(f):
    return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',f,'-ar',str(SR),'-ac','2','-f','f32le','-']),np.float32).reshape(-1,2).copy()
A='/home/user/newnan-doku/app/audio/';rng=np.random.default_rng(3)
def nrm(x,r): return x*(r/ (np.sqrt((x**2).mean())+1e-9))
def pk(x,p): return x*(p/(np.abs(x).max()+1e-9))
def noise(d,lo,hi):
    n=int(d*SR);F=np.fft.rfft(rng.standard_normal((n,2)),axis=0);q=np.fft.rfftfreq(n,1/SR);F*=(((q>lo)&(q<hi))/np.maximum(q,lo)**.5)[:,None];return pk(np.fft.irfft(F,n,axis=0),1)
def fade(x,a,b):
    x=x.copy();a=min(len(x)//2,int(a*SR));b=min(len(x)//2,int(b*SR))
    if a:x[:a]*=np.linspace(0,1,a)[:,None]
    if b:x[-b:]*=np.linspace(1,0,b)[:,None]
    return x
O=np.zeros((N,2),np.float32)
def put(x,t,v=1):
    i=int(t*SR)
    if i<0 or i>=N:return
    x=x[:N-i];O[i:i+len(x)]+=(x*v).astype(np.float32)
# Musik je Kapitel, zwischen den Kapiteln Pause
M={k:nrm(ld(f),.1) for k,f in dict(a='/home/user/rebecca/musik/krimi_v3.wav',b='/home/user/lars/musik/m1.wav',c='/home/user/lars/musik/m2.wav',d='/home/user/lars/musik/m3.wav').items()}
seg=[]
for b in T:
    if seg and seg[-1][0]==b['m'] and b['s']!='card': seg[-1][2]=b['t']+b['d']
    else: seg.append([b['m'],b['t'],b['t']+b['d'],b['s']=='card'])
for k,a,e,c in seg:
    if k not in M:continue
    a2=a+(1.2 if c else 0);n=int((e-a2)*SR);m=M[k];x=np.tile(m,(n//len(m)+1,1))[:n];put(fade(x,1.5,2.2),a2,1)
S={k:pk(ld(A+k+'.wav'),1) for k in 'boom boomtail heart riser tick whoosh thud door car ping type shutter wind swipe'.split()}
def feuer(d=20):
    x=noise(d,60,500)*.25
    for t in rng.uniform(0,d-.1,int(d*9)):
        n=int(rng.uniform(.004,.02)*SR);i0=int(t*SR);x[i0:i0+n]+=rng.standard_normal((n,1))*np.exp(-np.linspace(0,6,n))[:,None]*rng.uniform(.1,.6)
    return pk(x,1)
S['fire']=feuer()
w=lambda k,t,v,d=None: put(fade(S[k][:int(d*SR)],.02,.4) if d else S[k],t,v)
GER='/home/user/geraeusche/'  # Alis Geraeusche-Sammlung, siehe LISTE.md
for _k in 'schritte_kies schritte_schnee schritte_holz tuer_knarrt papier telefon_alt kirchenglocke'.split():
    if os.path.exists(GER+_k+'.mp3'):S[_k]=pk(ld(GER+_k+'.mp3'),1)
AMB=dict(wind=(250,2200,.13),nacht=(120,900,.1),raum=(90,450,.06),see=(60,700,.2),jet=(40,420,.24),sturm=(150,3000,.22),motor=(40,180,.2))
for b in T:
    s,p,t,d=b['s'],b.get('p') or {},b['t'],b['d'];z=p.get('z') or []
    if p.get('amb'):
        lo,hi,v=AMB[p['amb']];y=noise(d,lo,hi);f=f"{GER}{p['amb']}.mp3"
        if os.path.exists(f):  # echte Atmosphaere aus der Sammlung, gleich laut wie bisher
            x=ld(f);y=nrm(np.tile(x,(len(y)//len(x)+1,1))[:len(y)],np.sqrt((y**2).mean()))
        put(fade(y,.6,.6),t,v)
    for q in p.get('snd',[]):
        k,at,v=q[0],q[1],q[2];at=z[at[0]] if isinstance(at,list) else at
        if k=='geh':[w('thud',t+u,v,.18) for u in np.arange(at,min(d-.2,q[3]),.56)]
        else:w(k,t+at,v,q[3] if len(q)>3 else None)
    if s=='sicht': w('boom',t+.35,.3)
    elif s=='karte': w('whoosh',t,.14)
    elif s=='card': w('boom',t+.15,.42)
    elif s=='title': w('riser',max(0,t-1.5),.18,3);w('boomtail',t+.6,.5)
    elif s=='words': [w('tick',t+(z[i] if i<len(z) else .35+i*min(1.6,d*.28)),.14) for i in range(len(p['t']))]
    elif s=='waage': [w('thud',t+q+.4,.2,.4) for q in z]
    elif s in('liste','punkt','zeit','summary','akte','gegen','pc'): [w('tick',t+max(0,q-.2),.13) for q in z]
    elif s=='zahl': w('thud',t+(z[0] if z else .4),.3)
    elif s in('foto','video'): w('swipe',t+.05,.08)
    if s=='video' and p.get('ton'):
        a=int(t*SR);n=int(d*SR);O[a:a+n]*=.25;put(fade(nrm(ld(p['ton']),.12)[:n],.1,.3),t)
# Stimme: Musik und Geraeusche unter der Stimme absenken
VO=np.load(D+'/stimme/vo.npz') if os.path.exists(D+'/stimme/vo.npz') else {};X=np.zeros(N,np.float32);G=np.zeros(N//480+1);cnt={}
for i,b in enumerate(T):
    if str(i) not in VO: assert OHNE or not b.get('w'),i;continue
    y=VO[str(i)];q=b.get('lead',0)
    a=int((b['t']+q)*SR);assert len(y)/SR+q<=b['d']+.03,(i,len(y)/SR,b['d']);X[a:a+len(y)]+=y;G[max(0,int((b['t']+q-.1)*100)):int((b['t']+q+len(y)/SR+.2)*100)]=1
k=np.hanning(61);G=np.convolve(np.pad(G,30,mode='edge'),k/k.sum(),'valid')[:len(G)]
g=np.interp(np.arange(N)/480,np.arange(len(G)),G).astype(np.float32)
if OHNE: O*=1.0;X[:]=0
else: O*=(1.35-1.11*g)[:,None]
if not OHNE: print('Musik/Stimme dB',20*np.log10(np.sqrt((O[g>.98]**2).mean())/np.sqrt((X[g>.98]**2).mean())))
O+=X[:,None]
O=np.tanh(O*1.15)
with wave.open(D+('/ton_ohne.wav' if OHNE else '/ton.wav'),'wb') as f: f.setnchannels(2);f.setsampwidth(2);f.setframerate(SR);f.writeframes((np.clip(O[:int(TL['total']*SR)],-1,1)*32000).astype('<i2').tobytes())
print(TL['total'],np.abs(O).max())
c=json.dumps([[round(b['t'],1),b['p']['t']] for b in T if b['s']=='card'],ensure_ascii=False);print(c)
