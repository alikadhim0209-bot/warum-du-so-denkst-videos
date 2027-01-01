"""Lebendiges Gesicht des Helden: Lippen nach den echten Lauten (lippen.json), Blinzeln, Blick, Brauen.
werte(shot,t,a) -> Angaben fuer gesicht.male(); maul(shot,t) -> Kieferoeffnung 0..1 fuer das Monster"""
import json,os,math,numpy as np
WD=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); LIP=json.load(open(WD+'/lippen.json'))
#        offen  breit  rund(Lippen vor) Zaehne
FORM={'zu':(0,1.,0,0),'fv':(.0085,.98,0,2),'a':(.040,.98,0,0),'e':(.023,1.06,0,0),'i':(.014,1.13,0,1),'o':(.030,.66,.8,0),'u':(.017,.52,1.,0),'y':(.015,.55,1.,0),'oe':(.024,.68,.8,0),'schwa':(.018,.95,0,0),'s':(.0095,1.03,0,1),'n':(.013,.97,0,0),'k':(.016,.96,0,0),'r':(.015,.94,.1,0)}
LAUT=[('mbp','zu'),('fv','fv'),('aɑɐ','a'),('eɛæ','e'),('iɪjç','i'),('oɔ','o'),('uʊwɣ','u'),('yʏ','y'),('øœ','oe'),('əɜ','schwa'),('szʃʒ','s'),('ntdl','n'),('kɡgŋxh','k'),('rɾʁɹ','r')]
def art(l):
    if l[0]=='t' and len(l)>1: return 's'
    for z,k in LAUT:
        if l[0] in z: return k
    return 'schwa'
_K={}
STAERKE={'F2':.95,'F4':1.45,'F7':1.45,'F9':1.35,'F11':.9}
def kurve(shot):
    """Zeitraster 2 ms: offen, breit, rund, zaehne (0..2)"""
    if shot in _K: return _K[shot]
    dt=.002; n=int((40 if shot[:2]=='K2' else 6)/dt); Z=np.zeros((n,4)); Z[:,1]=1.; zu=np.ones(n); L=LIP.get(shot,[]); g=STAERKE.get(shot,1.)
    for j,(u,v,l) in enumerate(L):
        if shot=='K2': g=.95 if u<3.5 or u>25 else .85 if 8.8<u<9.78 or 19<u<19.95 else 1.42      # geredet / geraunt / gebruellt
        k=art(l); f=list(FORM[k])
        if l[0]=='h' and j+1<len(L): f=list(FORM[art(L[j+1][2])]); f[0]*=.8
        if k not in ('zu','fv'): f[0]*=g
        Z[int(u/dt):int(v/dt)]=f
        if k=='zu':   # Lippen muessen in mindestens einem Bild ganz zu sein
            m=(u+v)/2; b=max(.024,(v-u)*.30); x=np.arange(n)*dt; zu=np.minimum(zu,np.clip((np.abs(x-m)-b)/.030,0,1))
    s=.020/dt; r=int(3*s); w=np.exp(-.5*(np.arange(-r,r+1)/s)**2); w/=w.sum(); Z=np.stack([np.convolve(np.pad(Z[:,i],r,'edge'),w,'valid') for i in range(4)],1); Z[:,0]*=zu; _K[shot]=Z; return Z
def lippen(shot,t): Z=kurve(shot); return Z[min(len(Z)-1,max(0,int(round(t/.002))))]
def maul(shot,t): return float(np.clip(lippen(shot,t)[0]/.040,0,1))
BLINZ={'F2':(.28,1.78),'F9':(1.18,2.62),'F11':(1.62,3.62),'F4':(.15,),'F7':(.2,),'K2':(1.02,3.62,8.62,11.72,18.30,24.12,25.38)}   # Beginn; unregelmaessig
def lidschlag(shot,t):
    z=0.
    for b in BLINZ.get(shot,()):
        u=t-b; z=max(z,0. if u<=0 or u>=.23 else min(1,u/.06) if u<.09 else 1-((u-.09)/.14)**.8)
    return z
def blick(shot,t):
    """kleine Spruenge der Augen, danach ruhig"""
    r=np.random.RandomState(sum(map(ord,shot))); p=np.zeros(2); q=p.copy(); x=0.
    while x<100:
        x+=.28+r.rand()*.75; q=np.array([r.uniform(-.0085,.0085),r.uniform(-.0028,.0032)])
        if t<x: return tuple(p)
        if t<x+.045: k=(t-x)/.045; return tuple(p*(1-k)+q*k)
        p=q
    return tuple(p)
def rampe(t,a,b): x=min(1,max(0,(t-a)/(b-a))); return x*x*(3-2*x)
_AK=[(0,.45,0,.04,0),(1.9,.55,.0,.0,.0),(3.2,.80,0,.0,.30),(3.45,.75,0,.12,0),(5.0,.80,0,.10,0),(5.5,1.0,0,.10,0),(7.6,1.0,0,.10,0),(8.3,.9,0,.02,0),(8.9,.62,0,0,0),(9.7,.72,0,0,0),(9.82,1.05,0,.12,0),(10.6,.8,0,0,0),(11.4,.45,.05,.0,0),(12.2,.75,.0,.08,0),(13.0,1.05,0,.12,0),(15.7,1.05,0,.12,0),(16.2,1.1,0,.14,0),(17.1,1.0,0,.10,0),(18.0,.5,.1,0,0),(19.1,.22,.05,0,0),(20.0,.30,0,0,0),(20.4,.95,0,.10,0),(23.1,1.1,0,.14,0),(23.7,.75,0,0,0),(24.6,.40,0,0,0),(25.7,.42,.12,0,.1),(26.7,.50,.06,0,.35),(27.15,.42,.05,0,.95)]
def ausdruck(shot,t):
    if shot=='K2':   # Entschlossen, wuetend beim Zuschlagen, ganz ruhig vor der letzten Technik, am Ende ein kleines Laecheln
        z=[k[0] for k in _AK]; j=max(0,min(len(z)-2,int(np.searchsorted(z,t))-1)); k=rampe(t,z[j],z[j+1]); w=[_AK[j][q]*(1-k)+_AK[j+1][q]*k for q in (1,2,3,4)]; w[0]+=.04*math.sin(t*2.3); return tuple(w)
    """runter (Brauen zusammen), hoch (Brauen hoch), auf (Augen weiter), laecheln"""
    if shot=='F2': k=rampe(t,.0,.35); e=rampe(t,1.34,1.55); return .15+.55*k+.35*e,.10*math.sin(t*5.)*k,.0+.06*e,.35*rampe(t,.98,1.28)*(1-e)
    if shot=='F9': k=rampe(t,1.38,1.60); return .35+.75*k,.0,.10*k,0.
    if shot=='F11': k=rampe(t,2.05,2.35); e=rampe(t,3.35,3.75); return .25+.35*k-.25*e,.25*rampe(t,1.0,1.3)*(1-k)+.12*k,0.,.9*e
    if shot in ('F4','F7'): return .95,0.,.10,0.
    return .35+.12*math.sin(t*1.9),.0,0.,0.
S6P=((-.066,.150),(-.03,.1560),(0,.1530),(.03,.1560),(.066,.150))
def mundart(shot,t,lach=0.):
    of,br,ru,za=lippen(shot,t); P=np.array(S6P,float); P[:,0]*=br; m=P[:,1].mean(); P[:,1]=m+(P[:,1]-m)*(1-.5*ru)
    if of<.0022: of=0.
    P[1:4,1]+=of*np.array([.16,.22,.16]); P[(0,4),1]+=.0085*lach-of*.10; P[(0,4),0]*=1+.07*lach; P[(1,3),1]-=.0012*lach
    d=dict(P=tuple(map(tuple,P)),offen=float(of*1.22) if of else 0,rund=float(.62-.16*ru),zahn=.34,lippe=.75,d=.0066-.0008*ru)
    if za>1.35: d['zahn']=.80
    elif za>.5 and of<.02: d['zaehne']='beide'
    return d
def werte(shot,t,a):
    r,h,auf,la=ausdruck(shot,t); zu=max(a['zu'],lidschlag(shot,t)); o=(1-zu)*(1-.45*max(0,a['schlitz']-.1))*(1+auf*(1-zu)); of=lippen(shot,t)[0]
    return dict(o=max(.02,o),hoch=.35*zu if zu<.9 else .1,runter=r+.4*zu*.3,brauehoch=h+3.*of,blick=blick(shot,t),mundart=mundart(shot,t,la))
KIEFER=1.05                                     # Kiefer senkt sich mit der Mundoeffnung
def kiefer(shot,t): return float(lippen(shot,t)[0])*KIEFER
