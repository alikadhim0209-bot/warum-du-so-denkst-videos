# Teil 2: Schluss gekürzt. Filmzeit 265.75–274.6 fällt weg, Musik läuft durch, Ende bei Filmzeit 279.1
import numpy as np,subprocess,soundfile as sf,re
SR=48000;db=lambda d:10**(d/20)
A,B,E=265.75,274.6,279.1;O2=156.0+23/30-192/30
def load(p,af='anull'):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-af',af,'-ar','48000','-ac','2','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
raw=load('../work/mix_raw_el.wav');mix=load('../work/mix_el.wav');fx=load('../work/stem_fx_el.wav');N=len(raw)
v=load('../el/voice_el.wav',"highpass=f=75,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=140:makeup=2,equalizer=f=3200:t=q:w=1.2:g=2,loudnorm=I=-15:TP=-2:LRA=7:linear=false")
vo=np.zeros((N,2));n=min(N,len(v));vo[:n]=v[:n]
m=load('../work/music.wav');L=int(172*SR);cf=int(5*SR);mu=np.zeros((N,2));w=np.linspace(0,np.pi/2,cf)[:,None]
a=m[:L].copy();a[-cf:]*=np.cos(w);mu[:L]=a;s=L-cf;b=m[:N-s].copy();b[:cf]*=np.sin(w);mu[s:]+=b[:N-s]
def duck(vo):
    hop=480;M=len(vo);e=np.sqrt(np.add.reduceat((vo**2).mean(1),np.arange(0,M,hop))/hop);act=(e>.012).astype(float);g=np.zeros_like(act);x=0
    for i in range(len(act)):
        t=act[i:i+12].max();x+=(t-x)*(.12 if t>x else .02);g[i]=x
    return np.interp(np.arange(M),np.arange(len(g))*hop,g)
def bau(vo,mu,fx):
    g=duck(vo);return vo+mu*db(-11-9*g)[:,None]+fx*db(1)*(1-.35*g)[:,None]
i0,i1=int(200*SR),int(265*SR);voll=bau(vo,mu,fx);print('Nachbau-Fehler dB',20*np.log10(np.sqrt(((voll-raw)[i0:i1]**2).mean())/np.sqrt((raw[i0:i1]**2).mean())))
ia,ib,ie=(int(x*SR) for x in(A,B,E));k=int(.12*SR)
def naht(x):
    y=np.concatenate([x[:ia],x[ib:ie]]);r=np.linspace(0,np.pi/2,k)[:,None];y[ia:ia+k]=y[ia:ia+k]*np.sin(r)+x[ia:ia+k]*np.cos(r);return y
V=np.concatenate([vo[:ia],vo[ib:ie]]);neu=bau(V,mu[:len(V)],naht(fx))
# gleiches Mastering wie beim Film
L0=float(re.findall(r'I:\s+(-?[\d.]+)',subprocess.run(['ffmpeg','-hide_banner','-nostats','-i','../work/mix_raw_el.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr)[-1])
T0=250;sf.write('t2.wav',neu[T0*SR:].astype(np.float32),SR,subtype='FLOAT')
best=None
for off in(.05,.1):
    y=load('t2.wav',f"volume={-14-L0+off}dB,aresample=192000,alimiter=limit=0.79:attack=3:release=60:level=disabled,aresample=48000");p=mix[T0*SR+4*SR:T0*SR+12*SR]
    r=20*np.log10(np.sqrt(((y[4*SR:12*SR]-p)**2).mean())/np.sqrt((p**2).mean()));print(L0,off,'Abweichung dB',r)
    if best is None or r<best[0]:best=(r,y)
neu=np.concatenate([np.zeros((T0*SR,2)),best[1]])
alt=load('ton2_alt.wav');u=int((262.9-O2)*SR);F=neu[int(O2*SR):];Z=min(len(F),int((A+E-B-O2)*SR));aus=F[:Z].copy();r=np.linspace(0,1,k)[:,None]
aus[:u]=alt[:u];aus[u:u+k]=alt[u:u+k]*(1-r)+F[u:u+k]*r
f=int(1.0*SR);aus[-f:]*=np.cos(np.linspace(0,np.pi/2,f))[:,None]
sf.write('ton2.wav',aus.astype(np.float32),SR,subtype='FLOAT');print('Länge',len(aus)/SR,'Bilder',len(aus)/SR*30,'Spitze',20*np.log10(np.abs(aus).max()))
for x in np.arange(int((264-O2)*SR),len(aus),SR//2):print('%.1f'%(x/SR),'%.1f'%(20*np.log10(np.sqrt((aus[x:x+SR//2]**2).mean())+1e-9)),end=' | ')
print();print(subprocess.run(['ffmpeg','-hide_banner','-nostats','-i','ton2.wav','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr[-420:])
