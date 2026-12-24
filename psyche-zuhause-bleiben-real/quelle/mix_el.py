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
# --- Geraeusche passend zum Realfilm
E='../el/sfx/';S='../el/samml/'
def rms(x):return np.sqrt((x**2).mean())+1e-9
def laut(x,ref,w=.1):   # gleiche Lautheit (lautestes 0,1-s-Fenster) wie der vorherige, geprüfte Klang
    h=int(w*SR);f=lambda y:max(rms(y[i:i+h]) for i in range(0,max(1,len(y)-h+1),h//4));return x*f(ref)/f(x)
def ab(x,vor=.004,db_=-26):   # Stille am Anfang weg: Anschlag liegt auf dem Zeitpunkt
    e=np.abs(x).max(1);i=int(np.argmax(e>e.max()*10**(db_/20)));return x[max(0,i-int(vor*SR)):]
def kurz_(x,d,b=.06):return fade(x[:int(d*SR)],.001,b)
alt=lambda n:load(f'sfx/{n}.wav')
def loop(x,n,cf=1.5):   # nahtlos verlaengern
    c=int(cf*SR);o=x.copy();w=np.linspace(0,np.pi/2,c)[:,None]
    while len(o)<n:o=np.concatenate([o[:-c],o[-c:]*np.cos(w)+x[:c]*np.sin(w),x[c:]])
    return o[:n]
crowd=load(E+'silvester_party.mp3');crowd=loop(crowd*rms(alt('crowd'))/rms(crowd),60*SR)
fw=load(E+'silvester_feuerwerk.mp3');fw=laut(fw,alt('fw')[60*SR:85*SR],.4)
for a,b,o in[(0,2.0,3),(64.6,69.0,12)]:
    put(fade(crowd[int(o*SR):int((o+b-a)*SR)],.02,.12),a,-13);d=fade(beat(b-a,900)[:,None].repeat(2,1),.005,.12);put(d,a,-18)
for a,b,o in[(28.9,33.0,20),(61.0,64.6,26),(156.75,164.95,32)]:   # Party unter dem Text, dumpf
    put(fade(crowd[int(o*SR):int((o+b-a)*SR)],.15,.25),a,-25)
vib=kurz_(laut(load(S+'handy_vibriert.ogg'),alt('vib'),.3),1.1);[put(vib,t,-13) for t in(3.75,150.25)]
kl=kurz_(laut(ab(load(E+'druckknopf_gross.mp3')),alt('klick')),.4);zap=laut(ab(load(E+'stromschlag_kurz.mp3')),alt('zap'));kurz=zap[:int(.3*SR)]*np.linspace(1,0,int(.3*SR))[:,None]
put(kl,47.40,-10);put(zap,47.43,-4)
for t in(50.0,51.0):put(kl,t-.02,-14);put(kurz,t,-16)
put(kl,53.93,-14);put(kurz,53.95,-15)
ring=laut(ab(load(S+'telefon_klingelt.ogg')),alt('ring'),.3);put(fade(ring[:int(1.6*SR)],.005,.08),90.35,-15)
tu=laut(load(S+'klinke_1.ogg'),alt('tuer'));put(tu,187.95,-9,.3);put(tu,243.85,-9,.2)
_k=bp(knock(),90,3000);_kz=kurz_(laut(ab(load(E+'holzklotz_auf_holzklotz.mp3')),np.stack([_k,_k],1),.05),.3);klotz=lambda:_kz
put(klotz(),185.38,-13,.1);put(klotz(),186.98,-19,.1)
be=kurz_(laut(ab(load(S+'tasse_1.ogg')[int(4.3*SR):]),alt('becher')),.5);put(be,139.95,-15,.2)
_s=load(E+'buchseite_umblaettern.mp3');se=laut(fade(_s[int(1.45*SR):int(1.85*SR)],.03,.06),alt('seite'));[put(se,t,-13,.1) for t in(24.0,148.6)]
st=load(E+'einkaufsstrasse_abend.mp3');st*=rms(alt('strasse'))/rms(st);zu=load(S+'zug_innen_4.ogg');zu*=rms(alt('zug'))/rms(zu)
def bett(x,a,b,o,g,fi=.25,fo=.35):
    seg_=x[int(o*SR):int((o+b-a)*SR)];put(fade(seg_,fi,fo),a,g)
bett(st,110.9,112.95,3,-11);bett(st,142.55,148.2,6,-11);bett(st,220.5,225.3,13,-12);bett(zu,230.45,239.85,10,-10)
# Schritte (weich): Zeiten aus Gang: Zyklus = L/0,6, zwei Auftritte je Zyklus
def tritt(hart=1):
    t=T(.12);return (np.sin(2*np.pi*(85*t-120*t*t))*.8+hart*.5*bp(rng.standard_normal(len(t)),400 if hart<1 else 700,1800 if hart<1 else 4500)/2.5)*np.exp(-t*42)*np.minimum(1,t*700)
_t=lambda h:np.stack([tritt(h)]*2,1)
HOLZ=[kurz_(laut(ab(load(S+f'schritt_holz_{k}.ogg')),_t(.4),.05),.22) for k in(3,4)]
STEIN=[kurz_(laut(ab(load(S+f'schritt_stein_{k}.ogg')),_t(1),.05),.28) for k in(1,2,3,4)]
def auf(h):q=STEIN if h>=1 else HOLZ;return q[rng.integers(len(q))]*(1 if h>=1 else .9)
def schritte(a,b,v,L,ph0,g,hart):
    # Auftritt, wenn Phase ganzzahlig (l) bzw. +0,5 (r)
    f=v*.6/L;k=int(np.ceil(ph0*2))
    while True:
        t=a+(k/2-ph0)/f
        if t>b-.1:break
        if t>=a:put(auf(hart),t,g+rng.uniform(-1.5,1.5),rng.uniform(-.1,.1))
        k+=1
schritte(69.0,71.0,.62,.46,.2,-16,.4);schritte(96.2,99.1,.62,.54,0,-16,.4)
schritte(142.55,148.2,.62,.62,0,-17,1);schritte(220.5,225.3,.60,.62,0,-17,1);schritte(244.2,247.0,.74,.62,.45,-17,.5)
for t in(209.7,210.2,210.65):put(auf(.4),t,-17)
def seg(a,b,o,g,fi=.5,fo=.8):put(fade(fw[int(o*SR):int((o+b-a)*SR)],fi,fo),a,g)
seg(254.5,258.2,4.0,-6,.2,.5);seg(258.0,265.75,7.5,-15,.4,.6);seg(274.6,283.5,15.5,-15,.6,1.5)
_d=ding();dg=laut(ab(load(E+'ding_zwei_toene.mp3')),np.stack([_d,_d],1));_w=whoosh();ww=load(E+'whoosh_sanft.mp3');ww=laut(fade(ww[int(.17*SR):int(1.2*SR)],.05,.2),np.stack([_w,_w],1))
for i in range(9):put(tock(),36+i*.6,-22,.3)
for t in[85.74,104.84,130.75,155.43,179.08,203.28,225.69]:put(dg,t,-15)
for c in [2.0,33.0,61.0,87.05,106.25,132.3,156.75,180.3,204.85]:put(ww,c-.38,-22)
# --- Stimme
v=load('../el/voice_el.wav',"highpass=f=75,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=140:makeup=2,equalizer=f=3200:t=q:w=1.2:g=2,loudnorm=I=-15:TP=-2:LRA=7:linear=false")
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
sf.write('stem_fx_el.wav',fx.astype(np.float32),SR,subtype='FLOAT')
sf.write('mix_raw_el.wav',mix.astype(np.float32),SR,subtype='FLOAT')
def r(x):return 20*np.log10(np.sqrt((x**2).mean())+1e-9)
sp=np.repeat(act,hop)[:N]>0
print('Stimme',r(vo[sp]),'Musik unter Stimme',r(mu[sp]),'FX',r(fx),'fxpeak',np.abs(fx).max())
for a,b in[(0,2),(3.6,4.7),(47.2,48),(64.6,69),(90.3,92),(142.6,148),(150,153),(231,239),(254.5,258)]:
    i,j=int(a*SR),int(b*SR);print(a,b,'vo %.1f mu %.1f fx %.1f'%(r(vo[i:j]),r(mu[i:j]),r(fx[i:j])))
