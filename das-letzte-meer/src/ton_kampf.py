"""Ton des Kampfes: Geraeusche (klang.py) und Stimmen von ElevenLabs, Kriegstrommel ebenso. Errechnete Musik ist aus (MUSIK=1 schaltet sie ein)"""
import numpy as np, sys, os, re, subprocess, math
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import types
# --- Zeitplan aus kampf_film ohne Blender
q=open(os.path.dirname(os.path.abspath(__file__))+'/kampf_film.py').read(); q=q.replace('from kampf_lib import *','from kampf_kurz import *'); g={'__name__':'kf'}; exec(compile(q[:q.index('def sim(name)')],'kf','exec'),g); FOLGE=g['FOLGE']; A=g['ALL']
s={}; _n=0
for f in FOLGE: s[f]=_n/30; _n+=A[f]().nr()
DAUER=_n/30; WD=g['WD']
# --- Klangbausteine aus ton.py (nur die Funktionen)
z=types.ModuleType('zeit'); z.DAUER=DAUER; z.__all__=['DAUER']; sys.modules['zeit']=z
T0={x[0]:0. for x in (('S1',),('S2',),('S3',),('S4',),('S5',),('S6',),('S7',),('S8',),('S9',),('SW',),('S10',))}; ZEIT=dict(s); k=open('ton.py').read(); k=k[:k.index('# =================')]; exec(compile(k,'ton','exec'),globals()); s=ZEIT
def summen(d,f=220,seed=0):
    n=int(d*sr); t=np.arange(n)/sr; y=sum(np.sin(2*np.pi*f*q*t+q)*g_*(1+0.4*np.sin(2*np.pi*(5+q)*t)) for q,g_ in ((1,1),(1.5,.6),(2,.5),(3.01,.35),(4.02,.25),(6.03,.15))); return norm(y+bp(rs.randn(n),2500,6000,1)*0.4*langsam(n,14,0,1,seed))
def feuer(d,seed=0,hell=1.):
    n=int(d*sr); r=np.random.RandomState(seed); x=lp(r.randn(n),420)*2.2*langsam(n,13,.4,1,seed)+bp(r.randn(n),700,4200*hell)*.7*langsam(n,22,.1,1,seed+1); kn=(r.rand(n)>.9993)*r.randn(n)*8; return norm(x+hp(sg.lfilter([1],[1,-.93],kn),900)*.6)
def krach(d=1.4,seed=0,tief=60): n=int(d*sr); r=np.random.RandomState(seed); t=np.arange(n)/sr; return norm(lp(r.randn(n),900)*np.exp(-t*4)*3+hp(r.randn(n),1500)*np.exp(-t*12)+np.sin(2*np.pi*(tief*t+26*(1-np.exp(-t*9))/9))*np.exp(-t*3.2)*2.4)
def sog(d,f0=1400,f1=120,seed=0):   # Mond: rueckwaerts gesogen
    n=int(d*sr); r=np.random.RandomState(seed); u=np.arange(n)/n; x=zisch(d,f0,f1,.4,seed)[:n]; y=np.sin(2*np.pi*np.cumsum(70+60*u)/sr)*u**2; m=min(len(x),n); return norm(x[:m]*u[:m]**1.5+y[:m]*.8)
exec(compile(open('klang.py').read(),'klang','exec'),globals())        # ab hier: alle Geraeusche von ElevenLabs
MUSIK=int(os.environ.get('MUSIK','0'))
if not MUSIK: streich=chor=blech=lambda *a,**k: np.zeros(480)       # Regel: nur ElevenLabs; die Musik kommt aus musik()
VO=np.zeros((N,2),np.float32)
def stimme(datei,t,a,b,g_=1.,tempo=1.,tief=1.,hall=.25):
    """Ausschnitt a..b der Aufnahme bei t; tief<1 = tiefer"""
    out=f'/dev/shm/v_{abs(hash((datei,a,b)))}.wav'; f=f'atrim={a}:{b},asetpts=PTS-STARTPTS,aresample=48000'
    if tief!=1: f+=f',asetrate={int(48000*tief)},aresample=48000,atempo={tempo/tief:.4f}'
    elif tempo!=1: f+=f',atempo={tempo:.4f}'
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'{WD}/stimme/{datei}','-af',f,'-ac','1','-ar','48000','-c:a','pcm_f32le',out],check=True); x=wavfile.read(out)[1].astype(np.float32); os.remove(out); m=int(.012*sr); x[:m]*=np.linspace(0,1,m); x[-m:]*=np.linspace(1,0,m); x=norm(x); x=np.tanh(x*1.5)*.8; put(VO,x,t,g_,0,hall); return t,len(x)/sr
SP=[]
B=1/3                                        # Schlag
def musik(a,d,st=1,g=1.,tief=0.,hoch=0.,ab=0,drive=1.6,aus=.05):
    """ElevenLabs-Musik aus der gemeinsamen Sammlung: Hauptschlag genau auf a, alle 1,0 s einer, Puls 1/3 s. st 1 treibend, 2 ruhig; tief/hoch = eine Oktave dazu"""
    def q(name,rate,o): x=KL(name); i=int(max(0,o)*sr); n=int(d*sr); y=np.interp((i+np.arange(n)*rate)%(len(x)-1),np.arange(len(x)),x); e=int(.012*sr); y[:e]*=np.linspace(0,1,e); f=min(n,int(aus*sr)); y[-f:]*=np.linspace(1,0,f); return y
    name=f'spannung_{st}'; ph=(.99 if st==1 else .35)+ab; x=q(name,1.,ph)
    if tief: x=x+tief*lp(q(name,.5,ph),900)
    if hoch: x=x+hoch*hp(q(name,2.,ph),500)
    put(MU,norm(np.tanh(x/np.percentile(np.abs(x),99)*drive)),a,.62*g,0,.16)
def takt(a,d,akk,laut=1.,chor_=True,trom=True,ost=(50,53,57,62,57,53),bl=True):
    """treibendes Stueck: Akkorde ueber d Sekunden, Achtel-Lauf, Trommeln"""
    n=len(akk); L=d/n
    for i,(u,o) in enumerate(akk):
        t=a+i*L
        for m in u: put(MU,streich(m,L,.02,.10,1700),t,.17*laut,0,.25)
        if bl:
            for m in u[1:3]: put(MU,blech(m+12,L*.95),t,.16*laut,.1,.35)
        if chor_:
            for m in o: put(MU,chor(m,L,.06,.15,'a'),t,.20*laut,0,.55)
    for i in range(int(d/(B/2))): put(MU,streich(ost[i%len(ost)],.10,.008,.06,3400,4),a+i*B/2,.15*laut,(-.45,.45)[i%2],.2)
    if trom:
        for i in range(int(d/(B/2))):
            w=(1,0,.5,.62,.8,.55)[i%6]
            if w: put(MU,pauke(60 if i%6 else 46,1.0,.75),a+i*B/2,.44*w*laut,(-.25,.25)[i%2],.28)
Dm,Bb,Gm,A_,C=((26,38,45,50),(62,65,69)),((22,34,46,50),(62,65,70)),((31,43,46,50),(62,67,70)),((21,33,45,49),(61,64,69)),((24,36,43,48),(60,64,67))
def F(n): return s[n]
F4_,F6_,F7_,F8_,F9_,F10_=[A[x] for x in('F4','F6','F7','F8','F9','F10')]
def wi(a,d,sd,gn): x=wind(d+.2,sd); x*=env(len(x),.06,.2)[:,None]; put(FX,x,a,gn)
def hieb(t,gn=1.,f=6500): put(FX,zisch(.42,320,f,.6),t,1.1*gn,0,.25); put(FX,zisch(.26,1200,11000,.6),t+.05,.6*gn,.2,.2)
def ein(t,gn=1.,sd=0): put(FX,krach(1.5,sd),t,1.25*gn,0,.35); put(FX,boom(2.4,38,3.0),t,1.0*gn,0,.35)
# F1 Erwachen
x=wind(DAUER+.3,1); x*=env(len(x),.5,1.2)[:,None]; put(FX,x,0,.20)        # Sturm die ganze Zeit leise dahinter
a=F('F1'); wi(a,3.0,3,.40); put(FX,kl('monster_faellt',2.1,.62,.2,.3,.25),a,.55); put(FX,boom(3.,34),a,.7,0,.3)
for t,p,sd in((.60,-.4,1),(.78,.4,2),(1.93,0,3)): put(FX,donner(2.6,1.,sd),a+t,.55,p,.35)
for m in Dm[0]: put(MU,streich(m,1.85,.5,.12,1300),a,.18,0,.3)
for m in(50,57,62): put(MU,chor(m,1.85,.8,.12,'o'),a,.20,0,.6)
for i in range(8): put(MU,pauke(50,1.,.4),a+.18+i*.22,.10+.05*i,0,.3)
v=stimme('monster.mp3',a+.10,.15,1.36,1.1,1.22,.80,.55); stimme('monster.mp3',a+.10+v[1]-.02,1.66,2.42,1.1,1.22,.80,.55); stimme('monster.mp3',a+1.42,2.86,3.40,1.25,1.05,.78,.6)
R=gebruell(1.5,46,3); put(FX,R,a+1.93,1.2,-.1,.5); put(FX,np.roll(R,900),a+1.95,.55,.5,.4)
# F2 Ring zu
a=F('F2'); wi(a,2.2,7,.30); stimme('held2.mp3',a+.03,.05,1.56,1.05,1.12,.96,.18)
for m in(50,57): put(MU,streich(m,1.2,.4,.1,2200),a,.13,0,.4)
for i in range(6): put(MU,pauke(46,.6,.3),a+.05+i*.2,.16+.05*i,0,.2)
put(FX,metall(1450,.8,.5,9),a+.80,.14,-.2,.4); put(FX,kette(71,4),a+.9,.14,.2,.3); put(FX,anstieg(.75,90,1300),a+.6,.42,0,.3); put(FX,metall(620,2.4,1.8,4),a+1.34,.55,0,.6); ein(a+1.34,.75,4); put(FX,feuer(.9,5),a+1.34,.40,0,.2); x=summen(.86,196,6); put(FX,x,a+1.34,.20,0,.4)
for m in Dm[0]+(62,65,69): put(MU,streich(m,.8,.02,.12,3400),a+1.36,.13,0,.35)
for m in(50,57,62): put(MU,blech(m,.8),a+1.36,.2,0,.4)
# F3 Schild
a=F('F3'); takt(a,2.3,(Dm,Bb),.85); put(FX,anstieg(.55,120,2400),a,.40,0,.3); x=summen(1.65,110,11); put(FX,x,a+.54,.42,0,.35); put(FX,kl('strahl_schild',1.6,1.,0,.18,.03),a+.54,.85,.1,.25); put(FX,metall(733,2.4,1.6,3),a+.60,.45,0,.6); ein(a+.58,.6,6)
put(FX,kl('funken',1.4,1.1),a+.62,.28,0,.4); put(FX,gebruell(.9,58,14),a+.1,.35,.2,.4)
# F4 Mond
a=F('F4'); takt(a,F4_.HIT,(Gm,Dm),.95,ost=(55,58,62,67,62,58)); stimme('held2.mp3',a+.26,2.10,2.88,1.55,1.,.97,.45); put(FX,sog(.9,1800,90,3),a+.34,.70,0,.5); hieb(a+.18,.6,4200); put(FX,kette(12,8),a+.75,.30,0,.4); put(FX,gebruell(1.0,52,9),a+.95,.65,.1,.5); put(FX,anstieg(.6,70,700),a+1.0,.35)
h=a+F4_.HIT; ein(h,1.25,8); put(FX,donner(2.2,1.,8),h+.02,.65,0,.4); put(FX,krach(1.2,31,38),h+.28,.5,-.2,.3); put(FX,kl('funken'),h+.15,.40,.2,.3)
for m in Dm[0]: put(MU,streich(m,1.0,.02,.3,1500),h,.18,0,.3)
# F5 Sprung
a=F('F5'); takt(a,1.7,(Bb,),1.); put(FX,zisch(1.1,200,2400,.3),a,.55,0,.3); [hieb(a+t,.7,5200) for t in(.42,.68,.92)]; put(FX,feuer(1.6,9),a,.28); put(FX,gebruell(.7,62,17),a+.1,.45,.3,.4); put(FX,krach(.5,12,95),a+.72,.65,.1,.3); wi(a,1.7,13,.5)
# F6 Feuerrad
a=F('F6'); takt(a,2.2,(Gm,A_),1.05,ost=(57,61,64,69,64,61)); put(FX,feuer(2.2,21,1.3),a,.50,0,.2)
W=[F6_.w(F6_(),t/200) for t in range(441)]; um=[t/200 for t in range(1,441) if int((W[0]-W[t])/(2*math.pi)*1.)!=int((W[0]-W[t-1])/(2*math.pi)*1.)] if 'math' in globals() else [.5,1.,1.4,1.8]
for t in [.12]+um: put(FX,zisch(.34,260,2600,.5),a+t-.12,.8,.3,.25)
for i,t in enumerate(F6_.HT): ein(a+t,.62,40+i); put(FX,metall(520+90*i,1.2,1.4,i),a+t,.42,(-.3,.3)[i%2],.4)
put(FX,gebruell(1.4,55,23),a+.7,.60,.1,.5); put(FX,kl('funken',1.4,1.15),a+.5,.30,0,.2); put(FX,kl('held_kraft',None,.94),a+.30,.55,-.05,.2)
# F7 Sonne
a=F('F7'); takt(a,.92,(A_,),1.05); h=a+F7_.HIT; stimme('held2.mp3',a+.62,3.35,4.08,1.6,.98,.97,.45); put(FX,anstieg(.9,120,2600),a+.05,.45,0,.3); hieb(h-.12,1.5,8500); put(FX,feuer(1.1,33,1.5),h-.05,.75,0,.3); ein(h+.09,1.35,51); put(FX,metall(410,2.6,1.6,2),h+.09,.45,0,.6); put(FX,gebruell(1.1,66,29),h+.22,.85,.1,.5)
for m in Dm[0]: put(MU,streich(m,1.0,.02,.12,1700),h+.09,.17,0,.3)
for m in Dm[1]+(74,): put(MU,chor(m,1.0,.03,.15,'a'),h+.09,.22,0,.6)
# F8 Sonnenwurf
a=F('F8'); takt(a,F8_.REIN,(Bb,C),1.05); put(FX,anstieg(.6,90,1500),a,.4,0,.3); hieb(a+F8_.WU-.10,1.2,5200); x=feuer(.95,41,1.2); put(FX,x*np.linspace(1,.5,len(x)),a+F8_.WU,.75,0,.3); put(FX,gebruell(.8,50,33),a+.15,.5,.2,.5); put(FX,krach(.6,60,80),a+F8_.REIN+.05,.7,.1,.3)
dd_=F8_.BUMM-F8_.REIN; put(FX,anstieg(dd_),a+F8_.REIN,.60,0,.3); x=summen(dd_,147,9); put(FX,x*np.linspace(.1,1,len(x)),a+F8_.REIN,.30,0,.3); h=a+F8_.BUMM; ein(h,1.6,61); [put(MU,blech(m,.6),h,.22,0,.4) for m in (48,55,60,64)]; [put(MU,chor(m,.62,.03,.1,'a'),h,.22,0,.6) for m in (60,64,67,72)]; put(FX,feuer(1.,63,1.4),h,.6,0,.4); put(FX,donner(2.,1.,12),h+.05,.6,0,.4); put(FX,gebruell(.8,70,37),h+.08,.55,0,.5)
# F9 Finsternis
a=F('F9'); h=a+F9_.TOT; wi(a,2.8,17,.35); put(FX,boom(3.,30),a,.55,0,.4); stimme('held2.mp3',a+.06,4.72,6.42,1.2,1.16,.95,.35); stimme('held2.mp3',h-.06,6.86,7.92,1.7,1.,.97,.6)
for m in(26,38,45): put(MU,streich(m,1.5,.6,.05,700),a,.24,0,.3)
for i,m in enumerate((62,63,68,69)): put(MU,streich(m,1.5-.2*i,.6,.05,3600),a+.2*i,.10,0,.6)
for i in range(9): put(MU,pauke(42,.7,.25),a+i/6,.16+.045*i,0,.4)
put(FX,sog(1.4,2600,60,7),a+.12,.55,0,.5); ein(h,1.2,71); put(FX,metall(294,3.2,1.8,5),h,.40,0,.8); x=summen(1.2,147,3); put(FX,x,h,.30,0,.4); put(FX,feuer(1.2,73),h,.35,0,.3)
for m in Dm[0]+(62,): put(MU,blech(m+12,1.2),h,.14,0,.45)
for m in Dm[1]+(74,77): put(MU,chor(m,1.25,.03,.08,'a'),h,.24,0,.7)
for m in Dm[0]: put(MU,streich(m,1.25,.02,.08,1700),h,.18,0,.3)
for i in range(6): put(MU,pauke(60,.8,.7),h+.2+i*B/2,.30+.03*i,0,.25)
# F10 Endhieb
a=F('F10'); l=a+F10_.LOS; h=a+F10_.HIT; b=a+F10_.BUMM; put(FX,anstieg(.5,120,3000),a,.5,0,.3); hieb(l-.10,1.7,9500); put(FX,sog(.4,300,2400,4),l,.5,0,.3); put(FX,feuer(.5,81,1.4),l,.7,0,.3)
for m in Dm[0]+(62,65,69): put(MU,streich(m,.46,.02,.05,2600),a,.13,0,.3)
put(FX,metall(880,2.6,2.0,8),h,.70,0,.8); put(FX,kl('treffer'),h,.95,0,.4); put(FX,kl('hieb_schnell',.5),h-.05,.6,0,.4); put(FX,gebruell(.7,40,41)*.7,h+.15,.35,0,.8); n=int(.62*sr); x=summen(.62,110,13); put(FX,x*np.linspace(.05,1,len(x))**2,h+.08,.5,0,.3)
ein(b,1.7,91); put(FX,donner(3.2,1.,14),b,.9,0,.5); x=feuer(2.2,93,1.2); put(FX,x*np.linspace(1,0,len(x))**1.2,b,.75,0,.4); put(FX,krach(1.6,95,34),b+.16,.7,.2,.4)
for m in (22,34,41,46): put(MU,streich(m,1.15,.02,.25,1800),b+.05,.22,0,.35)
for m in (58,62,65,70,74): put(MU,chor(m,1.15,.05,.3,'a'),b+.05,.22,0,.7)
for m in (46,53,58): put(MU,blech(m,1.1),b+.05,.2,0,.4)
for i in range(6): put(MU,pauke(52,1.,.7),b+.18+i*B/2,.40-.03*i,(-.2,.2)[i%2],.3)
# F11 Abgang
a=F('F11'); x=feuer(2.6,97); put(FX,x*np.linspace(1,0,len(x))**1.5,a,.40,.2,.4); wi(a,4.2,19,.30); put(FX,kl('held_atem',1.9,1.,0,.3,.05),a+.35,.30,0,.1); d_=DAUER-a-1.7; x=np.stack([np.tanh(kl('regen_offen',d_,1.,q,.05,.02)*6) for q in(0,2.7)],1); x*=np.minimum(1,np.arange(len(x))/sr/.75)[:,None]; put(FX,x,a+1.7,.17); put(FX,donner(3.,.5,16),a+1.5,.28,-.3,.5); put(FX,metall(392,3.,1.4,2),a+1.85,.12,0,.8)
stimme('held2.mp3',a+2.15,8.52,9.80,1.15,.97,.95,.2)
for k_,(u,o,me) in enumerate((((34,46,53),(62,65,70),77),((36,48,55),(64,67,72),79),((26,38,45,50),(62,66,69),81))):
    t=a+(0,1.05,2.1)[k_]; d=(1.05,1.05,2.0)[k_]
    for m in u: put(MU,streich(m,d,.05,.25 if k_<2 else 1.,1800),t,.16,0,.35)
    for m in o: put(MU,chor(m,d,.10,.25 if k_<2 else 1.,'a'),t,.17-.03*k_,0,.6)
    put(MU,streich(me,d,.10,.3 if k_<2 else 1.,6000),t,.10-.02*k_,-.1,.7); put(MU,pauke(48,1.6,.6),t,.55-.1*k_,0,.4)
# Musik: ruhig, wo gesprochen wird, treibend im Kampf, Stille vor den grossen Treffern
S_={k:F(k) for k in s}; hF4,hF7,hF8,hF9,hF10,bF10=F('F4')+F4_.HIT,F('F7')+F7_.HIT+.09,F('F8')+F8_.BUMM,F('F9')+F9_.TOT,F('F10')+F10_.HIT,F('F10')+F10_.BUMM
musik(0,F('F2')+1.34,2,.60,aus=.03); musik(F('F2')+1.34,F('F3')-F('F2')-1.34,1,.85,.5)
musik(F('F3'),F('F4')-F('F3'),1,.90,.5); musik(F('F4'),F4_.HIT-.06,1,1.,.5,.35); musik(hF4,F('F5')-hF4,1,.55,.8)
musik(F('F5'),F('F6')-F('F5'),1,1.,.5,.4); musik(F('F6'),F('F7')-F('F6'),1,1.05,.5,.55); musik(F('F7'),hF7-F('F7')-.10,1,1.1,.5,.65); musik(hF7,F('F8')-hF7,1,.6,.8)
musik(F('F8'),hF8-F('F8')-.05,1,1.1,.5,.65); musik(hF8,F('F9')-hF8,1,.7,.8); musik(F('F9'),hF9-F('F9')-.05,2,.75,.6); musik(hF9,F('F10')-hF9,1,1.15,.6,.7)
musik(F('F10'),hF10-F('F10')-.02,1,1.15,.6,.8); musik(bF10,F('F11')-bF10,1,.65,.9,aus=.4); musik(F('F11')+.35,DAUER-F('F11')-.35,2,.50,aus=1.2)
# Hall und Mischung: Musik weicht Stimme und Treffern
nh=int(2.2*sr); th_=np.arange(nh)/sr; IR=np.stack([lp(rs.randn(nh),6500,1)*np.exp(-th_*2.9)*np.minimum(1,th_/.012) for _ in range(2)],1); IR=hp(IR.T,140,1).T; IR/=np.sqrt((IR**2).sum(0)); na=np.stack([sg.fftconvolve(HALL[:,c],IR[:,c])[:N] for c in range(2)],1)*.50
e=np.abs(VO).max(1); w=int(.02*sr); e=np.convolve(e,np.ones(w)/w,'same'); e=sg.sosfiltfilt(sg.butter(2,6,'low',fs=sr,output='sos'),e).clip(0); e=np.minimum(1,e/.12); du=1-.62*e; dm=np.ones(N)
for t,tief,dd in((F('F1')+1.93,.5,.8),(F('F4')+F4_.HIT,.35,.6),(F('F7')+F7_.HIT+.09,.45,.4),(F('F8')+F8_.BUMM,.4,.5),(F('F10')+F10_.HIT,.05,.65),(F('F10')+F10_.BUMM,.3,.8)): i=int(t*sr); m=int(dd*sr); dm[i:i+m]=np.minimum(dm[i:i+m],tief+(1-tief)*np.linspace(0,1,m)**2)
P_=lambda x: round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1); print('Musik zu Geraeuschen je Einstellung (dB):',{k:(P_(MU[int(v*sr):int(v*sr)+int(1.6*sr)]),P_(FX[int(v*sr):int(v*sr)+int(1.6*sr)])) for k,v in s.items()})
st=np.ones(N); i0,i1=int((F('F10')+F10_.HIT+.16)*sr),int((F('F10')+F10_.BUMM)*sr); st[i0:i1]=.42
M=(FX*.92*(1-.45*e)[:,None]+MU*(du*dm)[:,None]*.95+na*(1-.3*e)[:,None])*st[:,None]; M=hp(M.T,28,2).T; M=M-.38*lp(M.T,95,1).T+.45*hp(M.T,1500,1).T; M=M/np.percentile(np.abs(M),99.7)*.60
V_=hp(VO.T,85,2).T; V_=V_+.35*hp(V_.T,2200,1).T; V_=V_/np.percentile(np.abs(V_[np.abs(V_).max(1)>.02]),99)*.80; 
def band(x): return sg.sosfiltfilt(sg.butter(3,(300,4000),'band',fs=sr,output='sos'),x.mean(1))
ve=np.convolve(np.abs(V_).max(1),np.ones(2880)/2880,'same'); an=np.convolve((ve>.018).astype(float),np.ones(4800),'same')>.5; gr=np.flatnonzero(np.diff(np.r_[0,an.astype(int),0])); vb,mb=band(V_),band(M); gv=np.ones(N); gm=np.ones(N); R=lambda x: 20*np.log10(np.sqrt((x**2).mean())+1e-9)
q9=int((hF9-.06)*sr); GR=[w for i,j in zip(gr[::2],gr[1::2]) for w in ([(i,q9),(q9,j)] if i<q9<j else [(i,j)])]
for i,j in GR:                 # jeder Satz liegt mindestens 9 dB ueber dem Rest (Sprachbereich)
    if j-i<.2*sr: continue
    ab=R(vb[i:j][np.abs(ve[i:j])>.018])-R(mb[i:j]); fehlt=max(0,9-ab); hv=min(5.,fehlt*.6,max(0,20*np.log10(.85/np.abs(V_[i:j]).max()))+2); hm=min(7.,fehlt-hv); gv[i:j]=10**(hv/20); gm[max(0,i-1500):j+1500]=10**(-hm/20); print(f'Satz {i/sr:.2f}-{j/sr:.2f}: Abstand {ab:.1f} dB, Stimme +{hv:.1f}, Rest -{hm:.1f}')
gl=lambda g: np.convolve(np.pad(g,2400,mode='edge'),np.hanning(4801)/np.hanning(4801).sum(),'valid'); V_=V_*gl(gv)[:,None]; M=M*gl(gm)[:,None]
M=np.tanh((M+V_)*1.12)*.93; f=np.ones(N); j=int(.05*sr); e_=int(DAUER*sr); f[e_-j:e_]=np.linspace(1,0,j)**1.3; f[e_:]=0; M=(M*f[:,None])[:e_]
wavfile.write('/dev/shm/tk.wav',sr,M.astype(np.float32)); r_=subprocess.run(['ffmpeg','-hide_banner','-i','/dev/shm/tk.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr; L_=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',r_)[-1]); gq=10**((-14-L_)/20); M=np.where(np.abs(M*gq)>.70,np.sign(M)*(.70+.19*np.tanh((np.abs(M*gq)-.70)/.19)),M*gq); print('LUFS vorher',L_,'Spitze',np.abs(M).max())
wavfile.write('../ton_kampf.wav',sr,(np.clip(M,-1,1)*32767).astype(np.int16)); np.save('/dev/shm/vo.npy',V_[:e_:48]); print('Dauer',round(e_/sr,2),{k:round(v,2) for k,v in s.items()})
