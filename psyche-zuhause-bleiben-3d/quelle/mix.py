import numpy as np, subprocess, soundfile as sf
SR=48000; END=283.5; N=int(END*SR); rng=np.random.default_rng(3)
def load(p,af='anull'):
    b=subprocess.run(['ffmpeg','-v','error','-i',p,'-af',af,'-ar',str(SR),'-ac','2','-f','f32le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(b,np.float32).reshape(-1,2).astype(np.float64)
db=lambda d:10**(d/20)
T=lambda s:np.arange(int(s*SR))/SR
def fade(x,a=.01,b=.05):
    x=x.copy();n=int(a*SR);m=int(b*SR)
    if n:x[:n]*=np.linspace(0,1,n)[:,None]
    if m:x[-m:]*=np.linspace(1,0,m)[:,None]
    return x
def bp(x,lo,hi):
    F=np.fft.rfft(x,axis=0);f=np.fft.rfftfreq(len(x),1/SR);F*=((f>lo)&(f<hi)).reshape(-1,*[1]*(x.ndim-1)) ;return np.fft.irfft(F,len(x),axis=0)
fx=np.zeros((N,2))
def put(x,t,g=0,pan=0):
    if x.ndim==1:x=np.stack([x*(1-max(pan,0)),x*(1+min(pan,0))],1)
    i=int(t*SR);n=min(len(x),N-i)
    if n>0:fx[i:i+n]+=x[:n]*db(g)
def whoosh(d=.45):
    t=T(d);n=rng.standard_normal(len(t));o=np.zeros_like(t)
    for k,(lo,hi) in enumerate([(200,700),(700,1800),(1800,4500)]):
        c=.25+.22*k;o+=bp(n,lo,hi)*np.exp(-((t/d-c)/.2)**2)*[1,.9,.6][k]
    return o/np.abs(o).max()*np.sin(np.pi*t/d)
def popS(f=420):
    t=T(.13);return np.sin(2*np.pi*(f*t+900*t*t*2))*np.exp(-t*34)*np.minimum(1,t*600)
def ding():
    t=T(1.3);o=0
    for f,a,dl in[(1318.5,1,0),(1975.5,.8,.09)]:
        tt=np.clip(t-dl,0,None);o=o+a*(t>=dl)*(np.sin(2*np.pi*f*tt)+.3*np.sin(4*np.pi*f*tt))*np.exp(-tt*4.5)*np.minimum(1,tt*400)
    return o/np.abs(o).max()
def knock():
    t=T(.16);return (np.sin(2*np.pi*(150*t-180*t*t))+.4*bp(rng.standard_normal(len(t)),300,1500))*np.exp(-t*38)*np.minimum(1,t*900)
def thud():
    t=T(.5);return (np.sin(2*np.pi*(95*t-50*t*t))+.3*bp(rng.standard_normal(len(t)),100,900))*np.exp(-t*12)
def creak(d=.7):
    t=T(d);ph=np.cumsum(38+30*np.sin(np.pi*t/d))/SR;s=np.sign(np.sin(2*np.pi*ph))*np.exp(-((ph%1)*9));return bp(s,350,2600)*np.sin(np.pi*t/d)
def tock():
    t=T(.05);return np.sin(2*np.pi*1900*t)*np.exp(-t*130)
def beat(d,lp=0):
    n=int(d*SR);o=np.zeros(n);b=60/124
    for i in range(int(d/b)+1):
        t=T(.3);k=np.sin(2*np.pi*(48*t+22*(1-np.exp(-t*25))/2.5))*np.exp(-t*11);a=int(i*b*SR);m=min(len(k),n-a)
        if m>0:o[a:a+m]+=k[:m]
        t=T(b*.45);nt=[55,55,65.4,49][i//4%4]*2;bs=.45*np.sign(np.sin(2*np.pi*nt*t))*np.minimum(1,t*200)*np.exp(-t*4);a=int((i+.5)*b*SR);m=min(len(bs),n-a)
        if m>0:o[a:a+m]+=bs[:m]
    if lp:o=bp(o,25,lp)
    return o/np.abs(o).max()
# --- Party
crowd=load('sfx/crowd.wav');fw=load('sfx/fw.wav')
for a,b,o in[(0,2.0,3),(64.6,69.0,12)]:
    put(fade(crowd[int(o*SR):int((o+b-a)*SR)],.02,.12),a,-13);d=fade(beat(b-a,900)[:,None].repeat(2,1),.005,.12);put(d,a,-18)
vib=load('sfx/vib.wav');[put(vib,t,-13) for t in(3.68,5.65)]
zap=load('sfx/zap.wav');put(zap,47.3,-3);put(zap,47.75,-7)
for i in range(12):put(zap[:int(.22*SR)]*np.linspace(1,0,int(.22*SR))[:,None],49.4+.17*i,-15)
for i in range(6):put(zap[:int(.22*SR)]*np.linspace(1,0,int(.22*SR))[:,None],53.2+.16*i,-15)
ring=load('sfx/ring.wav');put(fade(ring[:int(1.6*SR)],.005,.08),90.35,-15)
# Tuer / Klopfen
for t0 in(150.2,151.2,152.2):
    for k in range(3):put(knock(),t0+k*.19,-11,.4)
put(creak(.5),188.1,-20,.3);put(thud(),188.35,-10,.3);put(creak(.9),239.9,-22);put(creak(.8),251.7,-22)
for i in range(3):put(knock(),248.15+.4*i,-14)
# Feuerwerk (leise)
def seg(a,b,o,g,fi=.5,fo=.8):put(fade(fw[int(o*SR):int((o+b-a)*SR)],fi,fo),a,g)
i0=60
seg(254.5,258.2,i0,-6,.2,.5);seg(258.0,265.75,i0+4,-15,.4,.6);seg(274.6,283.5,i0+30,-15,.6,1.5)
# Uhr im Labor
for i in range(9):put(tock(),36+i*.6,-22,.3)
# Haken
for t in[85.74,104.84,130.75,155.43,179.08,203.28,225.69]:put(ding(),t,-13)
# Schnitte
cuts=[2.0,18.95,33.0,61.0,72.35,87.05,106.25,132.3,156.75,180.3,204.85,227.6,239.85,254.5,265.75,270.5,274.6]
for c in cuts:put(whoosh(),c-.2,-19)
import re
for m in re.finditer(r"^sh\(([\d.]+),([\d.]+),(.*)$",open('r/film.js').read(),re.M):
    a=float(m[1])
    if a>=283:continue
    for q in re.finditer(r"(?:tx|bubble)\([^;]*?pop\(u,([\d.]+)",m[3]):put(popS(380+rng.integers(0,120)),a+float(q[1]),-20)
# --- Stimme
v=load('voice.wav',"highpass=f=75,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=140:makeup=2,equalizer=f=3200:t=q:w=1.2:g=2,loudnorm=I=-15:TP=-2:LRA=7:linear=false")
vo=np.zeros((N,2));n=min(N,len(v));vo[:n]=v[:n]
# --- Musik Schleife + Ducking
m=load('music.wav');L=int(172*SR);cf=int(5*SR);mu=np.zeros((N,2));w=np.linspace(0,np.pi/2,cf)[:,None]
A=m[:L].copy();A[-cf:]*=np.cos(w);mu[:L]=A
s=L-cf;Bm=m[:N-s].copy();Bm[:cf]*=np.sin(w);mu[s:]+=Bm[:N-s]
hop=480;e=np.sqrt(np.add.reduceat((vo**2).mean(1),np.arange(0,N,hop))/hop)
act=(e>.012).astype(float);g=np.zeros_like(act);x=0
for i in range(len(act)):
    tgt=act[i:i+12].max();x+=(tgt-x)*(.12 if tgt>x else .02);g[i]=x
g=np.interp(np.arange(N),np.arange(len(g))*hop,g)
mu*=db(-11-9*g)[:,None]
party=np.ones(N)
for a,b in[(0,2.0),(64.6,69.0)]:
    i,j=int(a*SR),int(b*SR);party[i:j]=.0
k=int(.15*SR);party=np.convolve(party,np.ones(k)/k,'same');party[:int(1.9*SR)]=0
mu*=party[:,None];mu[-int(2.2*SR):]*=np.linspace(1,0,int(2.2*SR))[:,None]
vo_db=0
mix=vo+mu+fx*db(1)*(1-.35*g)[:,None]
sf.write('stem_fx.wav',fx.astype(np.float32),SR,subtype='FLOAT')
sf.write('mix_raw.wav',mix.astype(np.float32),SR,subtype='FLOAT')
def r(x):return 20*np.log10(np.sqrt((x**2).mean())+1e-9)
sp=np.repeat(act,hop)[:N]>0
print('Stimme',r(vo[sp]),'Musik unter Stimme',r(mu[sp]),'FX',r(fx),'fxpeak',np.abs(fx).max())
for a,b in[(0,2),(3.6,4.7),(47.2,48),(64.6,69),(90.3,92),(150,153),(254.5,258)]:
    i,j=int(a*SR),int(b*SR);print(a,b,'vo %.1f mu %.1f fx %.1f'%(r(vo[i:j]),r(mu[i:j]),r(fx[i:j])))
