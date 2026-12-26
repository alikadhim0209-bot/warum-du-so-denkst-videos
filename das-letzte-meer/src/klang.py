"""Geraeusche des Kampfes: alle von ElevenLabs (sounds/*.mp3), hier nur gestimmt, geschnitten und gesetzt. Ersetzt die errechneten Klaenge aus ton.py"""
_K={}
def KL(name):
    if name not in _K:
        o=f'/dev/shm/kl_{name}.wav'; subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'{WD}/sounds/{name}.mp3','-ac','1','-ar','48000','-c:a','pcm_f32le',o],check=True); x=wavfile.read(o)[1].astype(np.float64); os.remove(o); y=np.abs(x); i=np.argmax(y>y.max()*.02); j=len(y)-np.argmax(y[::-1]>y.max()*.015); x=x[max(0,i-240):j]       # Stille vorn und hinten weg
        if name=='mond_sog': e=np.convolve(np.abs(x),np.ones(4800)/4800,'same'); x=x[:len(e)-np.argmax(e[::-1]>e.max()*.75)]                # endet auf dem Hoehepunkt
        _K[name]=norm(x)
    return _K[name]
def kl(name,d=None,rate=1.,start=0.,aus=.12,ein_=.004,ende=False):
    """rate>1 = hoeher und kuerzer; ende=True: das letzte Stueck nehmen (Anstiege)"""
    x=KL(name); n=int(len(x)/rate); y=np.interp(np.arange(n)*rate,np.arange(len(x)),x) if abs(rate-1)>.004 else x.copy(); y=y[int(start*sr):]
    if d:
        m=int(d*sr)
        if ende: y=y[-m:]
        while len(y)<m:                                 # verlaengern mit weicher Naht
            c=min(int(.25*sr),len(y)//3); a=y[-c:]*np.cos(np.linspace(0,np.pi/2,c)); b=y[:c]*np.sin(np.linspace(0,np.pi/2,c)); y=np.r_[y[:-c],a+b,y[c:]]
        y=y[:m]
    a=min(len(y),int(ein_*sr)); y[:a]*=np.linspace(0,1,a); r=min(len(y),int(aus*sr)); y[-r:]*=np.linspace(1,0,r); return norm(y)
def _z(seed,a,b): return np.random.RandomState(int(abs(seed)*13)%99991).uniform(a,b)
def wind(d,seed=0,hell=1.): x=[kl('sturmwind',d,_z(seed+c,.94,1.06),_z(seed+c+5,0,6),.1,.05) for c in(0,1)]; n=min(map(len,x)); return np.stack([q[:n] for q in x],1)*.55
def zisch(d,f0,f1,p=.55,seed=0): x=KL('hieb_schwer' if d>.3 else 'hieb_schnell'); return kl('hieb_schwer' if d>.3 else 'hieb_schnell',d,float(np.clip(len(x)/sr/d*.8,.7,1.7))*_z(f0+f1,.95,1.05))
def hieb(t,gn=1.,f=6500): q=float(np.clip((f/6500)**.35,.82,1.18)); put(FX,kl('hieb_schwer',None,q),t-.06,1.15*gn,0,.25); put(FX,kl('hieb_schnell',.55,q),t,.55*gn,.2,.2)
def boom(d=3.2,f=38,dr=2.2): return norm(lp(kl('monster_faellt',d,float(np.clip(f/44,.6,1.)),aus=.8),900))
def krach(d=1.4,seed=0,tief=60): return kl('einschlag',d,float(np.clip((tief/60)**.4,.78,1.2))*_z(seed,.94,1.06),aus=.4*d)
def ein(t,gn=1.,sd=0): put(FX,krach(2.0,sd),t,1.25*gn,0,.35); put(FX,boom(2.4,36),t,.85*gn,0,.35); put(FX,kl('treffer',None,_z(sd,.82,1.)),t,.55*gn,(-.15,.15)[int(sd)%2],.25)
def feuer(d,seed=0,hell=1.): return kl('feuerstoss',d,float(np.clip(hell**.4,.9,1.2)),_z(seed,0,.5) if d>1 else 0,min(.5,d*.35),.02)
def metall(f=520,d=3,hart=1.,seed=1): return kl('ring_klang',min(d,2.4),float(np.clip((f/520)**.45,.72,1.6)),aus=.6)
def kette(seed=0,k=5): return kl('kette',.9,_z(seed,.92,1.12),_z(seed+1,0,.25),.3)
def gebruell(d=2.6,tief=46,seed=3): lang=d>=.95; return kl('monster_bruellt' if lang else 'monster_schmerz',max(d,1.1),float(np.clip((tief/54)**.5,.84,1.14))*_z(seed,.97,1.03),0,.3,.01)
def donner(d=4.,nah=1.,seed=0): x=kl('donner',min(d,3.),_z(seed,.86,1.06),0 if nah>.7 else .5,.7,.004 if nah>.7 else .2); return x if nah>.7 else norm(lp(x,900))
def _steig(name,d,p=1.6): x=KL(name); y=kl(name,None,float(np.clip(len(x)/sr/d,.75,1.8)),aus=.02,ein_=.03); m=int(d*sr); y=y[-m:]; y=np.r_[np.zeros(m-len(y)),y]; return y*np.linspace(.03,1,m)**p
def sog(d,f0=1400,f1=120,seed=0): return norm(lp(_steig('mond_sog',d,1.),5200)+.25*_steig('mond_sog',d,1.))
def anstieg(d,f0=80,f1=900): return norm(lp(_steig('mond_sog',d,2.2),4200)+.35*lp(_steig('aufladen',d),5000))
def summen(d,f=220,seed=0): return kl('summen',d,float(np.clip((f/170)**.35,.85,1.35)),_z(seed,0,1.5),.1,.04)
def pauke(f=58,d=1.6,kl_=.6,h=1.): return kl('trommel',min(2.2,d*1.5),float(np.clip((f/52)**.6,.8,1.25)),aus=.4*d)*.9
