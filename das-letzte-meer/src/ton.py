"""Ton des Teasers: alles selbst errechnet (Meer, Wind, Schritte, Donner, Bruellen, Musik)."""
import numpy as np, sys, time
from scipy import signal as sg
from scipy.io import wavfile
from zeit import *
sr=48000; N=int((DAUER+0.6)*sr); rs=np.random.RandomState(7)
FX=np.zeros((N,2),np.float32); MU=np.zeros((N,2),np.float32); HALL=np.zeros((N,2),np.float32); TROCKEN=np.zeros((N,2),np.float32)
T=lambda d: np.arange(int(d*sr))/sr
rau=lambda d: rs.randn(int(d*sr)).astype(np.float32)
def bp(x,a,b,o=2): return sg.sosfilt(sg.butter(o,[a,b],'band',fs=sr,output='sos'),x)
def lp(x,a,o=2): return sg.sosfilt(sg.butter(o,a,'low',fs=sr,output='sos'),x)
def hp(x,a,o=2): return sg.sosfilt(sg.butter(o,a,'high',fs=sr,output='sos'),x)
def env(n,a,r,p=1.0):
    e=np.ones(n); na=min(n,max(1,int(a*sr))); nr=min(n,max(1,int(r*sr))); e[:na]*=np.linspace(0,1,na)**p; e[-nr:]*=np.linspace(1,0,nr)**1.4; return e
def norm(x,p=1.0): return x*(p/(np.abs(x).max()+1e-9))
def put(bus,x,t,g=1.0,pan=0.0,hall=0.0):
    i=int(t*sr); 
    if i<0: x=x[-i:]; i=0
    m=min(len(x),N-i); 
    if m<=0: return
    x=x[:m]
    if x.ndim==1: a=(pan+1)*np.pi/4; x=np.stack([x*np.cos(a),x*np.sin(a)],1)*1.2
    bus[i:i+m]+=x*g
    if hall: HALL[i:i+m]+=x*g*hall
def langsam(n,f,lo=0,hi=1,seed=None):
    """weich wandernder Zufallswert"""
    r=np.random.RandomState(seed); k=max(4,int(n/sr*f)+4); y=r.rand(k); x=np.linspace(0,k-1.001,n); i=x.astype(int); u=x-i; u=u*u*(3-2*u); return lo+(hi-lo)*(y[i]*(1-u)+y[np.minimum(i+1,k-1)]*u)
def saw(f,n,ph=0):
    f=np.broadcast_to(np.asarray(f,float),(n,)); dt=f/sr; p=(np.cumsum(dt)+ph)%1; y=2*p-1; a=p<dt; u=p/dt; y=y-np.where(a,2*u-u*u-1,0); b=p>1-dt; u=(p-1)/dt; y=y-np.where(b,u*u+2*u+1,0); return y
def hz(m): return 440*2**((m-69)/12)
def streich(m,d,a=0.25,r=0.5,hell=2200,st=6,breit=0.7):
    n=int((d+r)*sr); L=np.zeros(n); R=np.zeros(n); t=np.arange(n)/sr; f0=hz(m)
    for k in range(st):
        vib=1+0.0035*np.sin(2*np.pi*(4.9+0.35*k)*t+k*1.7)*np.minimum(1,t/0.5); s=saw(f0*2**(((k-(st-1)/2)*5.5)/1200)*vib,n,rs.rand()); q=(k/(st-1)*2-1)*breit; L+=s*(1-q)/2; R+=s*(1+q)/2
    e=env(n,a,r); return np.stack([lp(L,min(hell,f0*9),2)*e,lp(R,min(hell,f0*9),2)*e],1)/st*2
def chor(m,d,a=0.4,r=0.8,vokal='a',st=6):
    n=int((d+r)*sr); t=np.arange(n)/sr; f0=hz(m); F={'a':((730,90,1),(1090,110,.55),(2500,160,.25),(3400,220,.12)),'o':((430,70,1),(800,90,.45),(2500,160,.10)),'u':((330,60,1),(700,90,.25),(2300,160,.05))}[vokal]; out=[]
    for c in range(2):
        s=np.zeros(n)
        for k in range(st//2): s+=saw(f0*(1+0.006*np.sin(2*np.pi*(5.1+0.4*k+0.2*c)*t+k*2+c)*np.minimum(1,t/0.4))*2**(rs.uniform(-9,9)/1200),n,rs.rand())
        s+=rs.randn(n)*0.10; y=sum(bp(s,fc-bw,fc+bw,1)*g for fc,bw,g in F); out.append(y*env(n,a,r))
    return np.stack(out,1)*0.9
def blech(m,d,a=0.06,r=0.35):
    n=int((d+r)*sr); t=np.arange(n)/sr; f0=hz(m); s=sum(saw(f0*2**(c/1200)*(1-0.02*np.exp(-t*18)),n,rs.rand()) for c in (-7,0,6))/3; e=np.minimum(1,t/a)*(0.72+0.28*np.exp(-t*3)); h=np.clip(e,0,1)**2; y=lp(s,f0*2.2)*(1-h)+lp(s,min(6000,f0*9))*h; return np.tanh(y*1.8)*e*env(n,0.005,r)*0.7
def zupf(m,d=2.5,hell=0.6):
    n=int(d*sr); t=np.arange(n)/sr; f0=hz(m); y=np.zeros(n)
    for k in range(1,14): 
        fk=f0*k*np.sqrt(1+0.0004*k*k)
        if fk<12000: y+=np.sin(2*np.pi*fk*t+k)*np.exp(-t*(1.4+0.9*k*(1.3-hell)))*hell**(k-1)*(1 if k%5 else 0.4)
    return y*np.minimum(1,t/0.003)*0.5
def pauke(f=58,d=1.6,kl=0.6,h=1.0):
    n=int(d*sr); t=np.arange(n)/sr; ph=2*np.pi*np.cumsum(f*(1+1.3*np.exp(-t*34)))/sr; y=np.sin(ph)*np.exp(-t*3.6)+0.35*np.sin(ph*1.59)*np.exp(-t*8)+0.2*np.sin(ph*2.3)*np.exp(-t*13); c=lp(rs.randn(n),2600)*np.exp(-t*70)*kl+lp(rs.randn(n),500)*np.exp(-t*16)*0.6; y=np.tanh((y+c)*1.5*h); return (y+0.5*bp(np.tanh(4*y),140,1400,1)*np.exp(-t*7))*0.8
def boom(d=3.2,f=38,dr=2.2):
    n=int(d*sr); t=np.arange(n)/sr; ph=2*np.pi*np.cumsum(f*(1+2.2*np.exp(-t*9)))/sr; y=np.sin(ph)*np.exp(-t*1.4); y=np.tanh(y*dr); y+=lp(rs.randn(n),700)*np.exp(-t*12)*1.2+lp(rs.randn(n),160)*np.exp(-t*2.2)*1.5; y=y/np.abs(y).max(); ob=bp(np.tanh(7*y),110,1100,1)*np.exp(-t*2.6)*0.55+bp(rs.randn(n),250,2200,1)*np.exp(-t*7)*0.9; return norm(0.8*y+ob)*1.0
def metall(f=520,d=3,hart=1.0,seed=1):
    r=np.random.RandomState(seed); n=int(d*sr); t=np.arange(n)/sr; y=np.zeros(n)
    for q in (1,1.483,2.09,2.77,3.41,4.23,5.39,6.71,8.17,9.8): fk=f*q*(1+r.uniform(-.012,.012)); y+=np.sin(2*np.pi*fk*t+r.rand()*6)*np.exp(-t*(1.0+q*0.55)*(1.6/hart))*r.uniform(.4,1)*(1+0.3*np.sin(2*np.pi*r.uniform(2,7)*t))
    return norm(y*np.minimum(1,t/0.001)+hp(rs.randn(n),3000)*np.exp(-t*60)*2)
def zisch(d,f0,f1,p=0.55,seed=0):
    """Luftzug: Rauschen, dessen Tonhoehe wandert"""
    n=int(d*sr); x=rs.randn(n); u=np.arange(n)/n; e=np.where(u<p,(u/p)**2.6,((1-u)/(1-p))**1.6); fs_=np.geomspace(f0,f1,7); y=np.zeros(n)
    for k,fc in enumerate(fs_): w=np.clip(1-np.abs(u*6-k),0,1); y+=bp(x,fc*0.7,min(20000,fc*1.4),1)*w
    return norm(y*e)
def wind(d,seed=0,hell=1.0):
    n=int(d*sr); out=[]
    for c in range(2):
        x=rs.randn(n); y=lp(x,220)*2.2*langsam(n,0.6,0.3,1,seed+c)
        for k,fc in enumerate((330,520,800,1250)): y+=bp(x,fc*0.86,fc*1.16,1)*langsam(n,0.9,0,1,seed*7+k*3+c)**2*(1.1-0.18*k)*hell
        out.append(y)
    return np.stack(out,1)*0.35
def donner(d=4.0,nah=1.0,seed=0):
    r=np.random.RandomState(seed); n=int(d*sr); t=np.arange(n)/sr; x=rs.randn(n); g=langsam(n,7,0.15,1,seed)**1.6*np.exp(-t*0.95); y=lp(x,140,2)*5*g+lp(x,420,1)*1.6*g*np.exp(-t*1.2); kr=np.zeros(n)
    for _ in range(int(26*nah)): i=int(r.rand()**2*0.35*sr); L_=int(r.uniform(.004,.03)*sr); kr[i:i+L_]+=r.randn(L_)*np.exp(-np.linspace(0,5,L_))*r.uniform(.3,1)
    y+=lp(hp(kr,400),4800,2)*1.9*nah; return norm(np.tanh(y*1.3))
def gebruell(d=2.6,tief=46,seed=3):
    n=int(d*sr); t=np.arange(n)/sr; u=t/d; e=np.minimum(1,t/0.16)*np.clip((1-u)/0.45,0,1)**0.8; j=langsam(n,22,-1,1,seed); f=tief*(1+0.55*np.sin(np.pi*np.minimum(1,u*1.25))**1.0)*(1+0.10*j); s=sum(saw(f*q,n,rs.rand())*g for q,g in ((1,1),(1.503,.7),(2.01,.6),(0.5,.9),(2.98,.3))); kn=0.55+0.45*sg.square(2*np.pi*np.cumsum(f*0.5)/sr,0.4); x=rs.randn(n); s=s*0.55*kn+bp(x,300,2600,1)*1.3*(0.4+0.6*langsam(n,40,0,1,seed+1))*kn; auf=np.sin(np.pi*np.clip(u*1.15,0,1))
    y=bp(s,150,420,1)*1.5+bp(s,480,900,1)*1.4*auf+bp(s,1100,1900,1)*1.0*auf**2+bp(s,2600,4200,1)*0.35*auf**2+lp(s,120)*1.6; y=np.tanh(y*2.2)*e; return norm(y)
def schritt(seed=0,schwer=1.0):
    r=np.random.RandomState(seed); n=int(0.6*sr); t=np.arange(n)/sr; y=np.sin(2*np.pi*np.cumsum(62*(1+1.2*np.exp(-t*45)))/sr)*np.exp(-t*15)*0.9*schwer+lp(r.randn(n),340)*np.exp(-t*22)*1.4
    for _ in range(34): i=int(r.gamma(2.0,0.035)*sr); L_=int(r.uniform(.002,.012)*sr); y[i:i+L_]+=(hp(r.randn(L_),900)*np.exp(-np.linspace(0,5,L_))*r.uniform(.1,.5))[:max(0,n-i)]
    return norm(y)
def kette(seed=0,k=5):
    r=np.random.RandomState(seed); n=int(0.7*sr); y=np.zeros(n)
    for _ in range(k):
        i=int(r.uniform(0,.28)*sr); m=n-i; t=np.arange(m)/sr; f=r.uniform(2100,3900); a=r.uniform(.3,1)
        for q in (1,1.41,2.23,2.9): y[i:]+=np.sin(2*np.pi*f*q*t)*np.exp(-t*r.uniform(26,60))*a/q
    return norm(y)
def moewe(seed=0):
    r=np.random.RandomState(seed); teile=[]
    for k in range(r.randint(2,5)):
        d=r.uniform(.22,.42); n=int(d*sr); u=np.arange(n)/n; f=r.uniform(1150,1400)*(1+0.55*np.sin(np.pi*u**0.6)-0.25*u); ph=2*np.pi*np.cumsum(f)/sr; y=(np.sin(ph)+0.5*np.sin(2*ph)+0.3*np.sin(3*ph)+0.18*np.sin(4*ph))*(1+0.35*np.sin(2*np.pi*38*u*d))*np.sin(np.pi*u)**0.7; teile+=[y,np.zeros(int(r.uniform(.05,.14)*sr))]
    return norm(np.concatenate(teile))
def anstieg(d,f0=80,f1=900):
    n=int(d*sr); u=np.arange(n)/n; f=f0*(f1/f0)**(u**1.4); y=saw(f,n)*0.3+saw(f*1.006,n)*0.3; y=lp(y,3000)*u**2+zisch(d,300,7000,0.97)*0.8*u; return y*np.where(u>0.985,(1-u)/0.015,1)
s=T0
# ================= S1 helles Meer
def meer(d):
    n=int(d*sr); o=[]
    for c in range(2): x=rs.randn(n); w=(0.5+0.5*np.sin(2*np.pi*np.arange(n)/sr/3.1+c*0.9-0.6)); o.append(lp(x,500,1)*(0.5+0.8*w)+bp(x,900,5200,1)*(0.15+0.75*w**3))
    return np.stack(o,1)*0.5
x=meer(4.15); x*=env(len(x),0.35,0.10)[:,None]; put(FX,x,0,0.52)
put(FX,moewe(2),0.35,0.10,-0.5,0.5); put(FX,moewe(5),1.7,0.13,0.5,0.5); put(FX,moewe(9),2.9,0.09,-0.1,0.6)
def knarz(d,f,seed): r=np.random.RandomState(seed); n=int(d*sr); u=np.arange(n)/n; g=f*(1+0.35*np.sin(np.pi*u)+0.08*langsam(n,18,-1,1,seed)); y=saw(g,n); return norm((bp(y,350,900,1)+0.6*bp(y,1300,2100,1))*np.sin(np.pi*u)**1.2)
put(FX,knarz(0.9,38,4),1.2,0.10,-0.3,0.3); put(FX,knarz(0.7,46,6),2.75,0.08,0.3,0.3)
for m in (50,57,62,66,69): put(MU,streich(m,2.0,0.5,0.35,3000),0.0,0.17,0,0.5)
for m in (49,57,64,69,73): put(MU,streich(m,1.85,0.12,0.22,3400),2.05,0.17,0,0.5)
for k,m in enumerate((62,66,69,74,78,74,69,66, 61,64,69,73,76,81,85)): put(MU,zupf(m,2.2,0.62),0.10+k*0.257,0.34,(-0.5,0.5,-0.2,0.3)[k%4],0.5)
for t,m,d in ((0.1,78,1.1),(1.2,81,0.75),(2.05,85,1.1),(3.2,88,0.75)): put(MU,streich(m,d,0.15,0.3,5200),t,0.13,0.1,0.8)
put(FX,anstieg(0.9,60,300)[::1],s['S2']-0.9,0.12,0,0.2)
# ================= S2 Meer ist weg
a=s['S2']; put(FX,boom(3.6,34),a,0.85,0,0.35); x=wind(s['S5']-a+0.5,11); x*=env(len(x),0.05,0.8)[:,None]; put(FX,x,a,0.55)
x=streich(26,3.4,0.8,0.8,500); put(MU,x,a+0.1,0.55); put(MU,chor(50,2.7,1.2,0.8,'u'),a+0.4,0.20,0,0.6)
for t,m in ((0.75,69),(1.45,65),(2.15,64),(2.85,57)): put(MU,zupf(m,3.0,0.45),a+t,0.26,0.15,0.9)
put(FX,knarz(1.3,27,8),a+1.5,0.16,0.35,0.5); put(FX,knarz(0.9,33,12),a+2.75,0.10,-0.35,0.5)
# ================= S3/S4 Marsch
a=s['S3']; b=s['S4']; SCH=[a+0.496+0.62*k for k in range(6)]+[b+0.558+0.62*k for k in range(4)]
for k,t in enumerate(SCH):
    put(FX,schritt(k),t,0.42+0.02*k,(-0.12,0.12)[k%2],0.18); put(FX,kette(k+20),t+0.05,0.075,0.25,0.35)
    if t>=a+0.4: put(MU,pauke(52 if k%2 else 58,1.7,0.35),t,0.30+0.035*k,0,0.35)
T_=0.62; m0=SCH[0]
for k,(gr,ob) in enumerate((((38,45,50),(62,65)),((34,46,50),(62,65)),((36,43,52),(64,67)))):
    t=m0+k*4*T_; d=4*T_ if k<2 else s['S5']-t-0.05
    for m in gr: put(MU,streich(m,d,0.35,0.35,1200),t,0.17+0.03*k,0,0.35)
    for m in ob: put(MU,chor(m,d,0.6,0.5,'o' if k<2 else 'a'),t,0.16+0.05*k,0,0.6)
ost=(50,50,53,50,57,53,50,53); g8=int((s['S5']-m0)/(T_/2))
for k in range(4,g8): put(MU,streich(ost[k%8]+(-4 if 8<=k<16 and k%8 in(4,5) else 0),0.17,0.02,0.12,2600,4),m0+k*T_/2,0.10+0.010*k,(-0.4,0.4)[k%2],0.25)
put(FX,anstieg(1.6,70,500),s['S5']-1.6,0.22,0,0.3)
# ================= S5 Augen
a=s['S5']
for t in (0.06,0.62): put(FX,pauke(44,0.5,0.1),a+t,0.60); put(FX,pauke(40,0.5,0.05),a+t+0.17,0.38)
x=wind(2.6,31,0.5); x*=env(len(x),0.1,0.4)[:,None]; put(FX,x,a,0.30)
e=a+1.0; put(FX,boom(3.0,42,3.0),e,0.80,0,0.4); put(FX,metall(880,2.6,1.2,5),e,0.30,0,0.8)
def summen(d,f=220,seed=0):
    n=int(d*sr); t=np.arange(n)/sr; y=sum(np.sin(2*np.pi*f*q*t+q)*g*(1+0.4*np.sin(2*np.pi*(5+q)*t)) for q,g in ((1,1),(1.5,.6),(2,.5),(3.01,.35),(4.02,.25),(6.03,.15))); return norm(y+bp(rs.randn(n),2500,6000,1)*0.4*langsam(n,14,0,1,seed))
x=summen(1.4,293,2); put(FX,x*env(len(x),0.02,0.6),e,0.30,0,0.6)
for m in (74,75,81,82): put(MU,streich(m,1.3,0.5,0.15,6000)*(0.6+0.4*np.sin(2*np.pi*13*T(1.45)[:int(1.45*sr)]))[:,None],e,0.15,0,0.5)
for m in (26,38): put(MU,streich(m,1.3,0.02,0.2,700),e,0.42)
# ================= S6 Ungeheuer
a=s['S6']; d=s['S7']-a; n=int((d+0.2)*sr); gr=lp(rs.randn(n),75,2)*6*langsam(n,9,0.5,1,2)*np.minimum(1,np.arange(n)/sr/1.2); put(FX,norm(gr)*env(n,0.3,0.1),a,0.42,0,0.1)
x=wind(d+0.2,51); x*=env(len(x),0.1,0.1)[:,None]; put(FX,x,a,0.45)
for t,nah,g,sd,p in ((1.50,1.0,0.70,1,-0.4),(1.80,0.7,0.45,2,0.4),(3.00,1.0,0.60,3,0.0)): put(FX,donner(3.0,nah,sd),a+t,g,p,0.35)
put(FX,gebruell(1.5,34,8)*0.8,a+0.35,0.28,-0.2,0.7); R=gebruell(2.3,48,3); put(FX,R,a+2.15,0.95,-0.1,0.55); put(FX,np.roll(R,900),a+2.17,0.45,0.5,0.4)
V=0.31; ak=(((26,38,45,50),(50,57,62)),((22,34,46,50),(53,58,62)),((24,36,43,48),(55,60,64)),((21,33,45,49),(57,61,64)))
for k,(gr_,ob) in enumerate(ak):
    t=a+0.05+k*V*3.35; dd=V*3.35 if k<3 else s['S7']-t-0.02
    for m in gr_: put(MU,streich(m,dd,0.05,0.12,1500),t,0.16,0,0.25)
    for m in gr_[1:3]: put(MU,blech(m+12 if k==3 else m,dd*0.9),t,0.17+0.03*k,0.1,0.35)
    for m in ob: put(MU,chor(m,dd,0.10,0.2,'a'),t,0.20+0.05*k,0,0.55)
mu=(1,0,.5,1,0,.5,.7,0,1,.4,.7,1,.5,1)
for k in range(int(d/(V/1))): 
    if mu[k%14]: put(MU,pauke(60 if k%3 else 48,1.3,0.7),a+0.05+k*V,0.42*mu[k%14],(-0.25,0.25)[k%2],0.3)
for k in range(int(d/(V/2))-1): put(MU,streich((50,53,57,62,57,53)[k%6],0.09,0.01,0.07,3200,4),a+0.05+k*V/2,0.13,(-0.5,0.5)[k%2],0.2)
# ================= S7 Griff
a=s['S7']; n=int(0.35*sr); le=bp(rs.randn(n),500,1800,1)*langsam(n,60,0,1,4)**3; put(FX,norm(le)*env(n,0.05,0.1),a+0.22,0.30,-0.2,0.2); put(FX,metall(1450,0.9,0.5,9),a+0.40,0.18,-0.2,0.5); put(FX,kette(71,4),a+0.36,0.10,-0.2,0.4)
put(FX,pauke(42,0.6,0.2),a+0.02,0.7,0,0.4); x=summen(0.85,196,6); put(FX,x*np.linspace(0.1,1,len(x))**1.5,a+0.5,0.24,0,0.4); put(FX,anstieg(0.80,90,1100),a+0.49,0.40,0,0.3)
x=wind(1.5,61); x*=env(len(x),0.1,0.2)[:,None]; put(FX,x,a,0.25)
# ================= S8 Sprung
a=s['S8']; put(FX,boom(2.2,40,2.6),a,0.70,0,0.3); put(FX,zisch(0.8,240,1600,0.25),a,0.45,0,0.3)
for m in (38,45,50,57): put(MU,streich(m,1.15,0.02,0.12,2400),a,0.17,0,0.3)
for m in (62,65,69,74): put(MU,chor(m,1.15,0.05,0.20,'a'),a,0.24,0,0.6)
for m in (50,57,62): put(MU,blech(m,1.1),a,0.17,0,0.4)
for k in range(15): put(MU,pauke(62,0.7,0.7),a+0.16+k*0.0775,0.10+0.022*k,(-0.3,0.3)[k%2],0.2)
x=wind(2.1,71); x*=env(len(x),0.05,0.05)[:,None]; put(FX,x,a,0.40); x=summen(2.0,220,9); put(FX,x*np.linspace(0.3,1,len(x)),a,0.10,0,0.3)
put(FX,gebruell(1.2,58,14),a+0.45,0.40,0.45,0.5)
put(FX,zisch(0.70,300,7500,0.62),a+1.22,1.70,0,0.3); put(FX,zisch(0.45,900,12000,0.6),a+1.42,1.10,0.2,0.3)
# ================= S9 Treffer
a=s['S9']; put(FX,boom(3.6,32,4.0),a,1.25,0,0.45); put(FX,metall(410,3.6,2.0,2),a,0.80,-0.1,0.8); put(FX,metall(733,2.8,1.5,3),a+0.01,0.48,0.2,0.8); x=hp(rs.randn(int(.5*sr)),1200)*np.exp(-T(.5)*11); put(FX,norm(x),a,0.95,0,0.4); put(FX,donner(2.6,1.0,8),a+0.05,0.45,0,0.4)
# ================= S10 Titel
a=s['S10']; TI=a+2.48; x=wind(6.4,81,0.7); x*=env(len(x),0.5,1.2)[:,None]; put(FX,x,a,0.32)
put(FX,boom(2.6,40),a,0.65,0,0.35)
for k,(gr_,ob,me) in enumerate((((34,46,53),(62,65,70),77),((36,48,55),(64,67,72),79),((26,38,45,50),(62,66,69),81))):
    t=a+k*1.24; dd=1.24 if k<2 else 2.7; rl=0.25 if k<2 else 1.2
    for m in gr_: put(MU,streich(m,dd,0.04,rl,1800),t,0.17,0,0.35)
    for m in ob: put(MU,chor(m,dd,0.08,rl,'a'),t,0.23 if k<2 else 0.27,0,0.6); put(MU,streich(m,dd,0.06,rl,4200),t,0.085,0,0.5)
    for m in gr_[1:3]: put(MU,blech(m+12,dd*0.95),t,0.15,0.15,0.4)
    put(MU,streich(me,dd,0.10,rl,6500),t,0.12,-0.1,0.7); put(MU,blech(me-12,dd*0.8),t,0.10,-0.2,0.5); put(MU,pauke(50,1.8,0.7),t,0.62,0,0.4)
    if k<2:
        for q,g in ((0.62,.3),(0.93,.34),(1.085,.4)): put(MU,pauke(62,1.0,0.6),t+q,g,0.2,0.3)
put(FX,boom(3.8,33,3.0),TI,0.95,0,0.5); put(FX,metall(392,3.6,1.6,2),TI,0.13,0,0.9)
for k,m in enumerate((74,78,81,86)): put(MU,zupf(m,2.6,0.6),TI+0.62+k*0.31,0.16,(-0.4,0.4)[k%2],0.8)
put(FX,pauke(44,1.8,0.3),a+4.35,0.70,0,0.6); put(FX,pauke(40,1.8,0.2),a+4.35+0.18,0.40,0,0.6)
# ================= Hall und Mischung
nh=int(2.6*sr); th=np.arange(nh)/sr; IR=np.stack([lp(rs.randn(nh),6500,1)*np.exp(-th*2.5)*np.minimum(1,th/0.012) for _ in range(2)],1); IR=hp(IR.T,140,1).T; IR/=np.sqrt((IR**2).sum(0))
na=np.stack([sg.fftconvolve(HALL[:,c],IR[:,c])[:N] for c in range(2)],1)*0.55
# Musik weicht den grossen Treffern kurz aus; Stille im Haengen vor dem Hieb
duck=np.ones(N); 
for t,tief,dd in ((s['S2'],0.0,0.5),(s['S6']+2.15,0.55,1.5),(s['S9'],0.3,0.6)): i=int(t*sr); m=int(dd*sr); duck[i:i+m]=np.minimum(duck[i:i+m],tief+(1-tief)*np.linspace(0,1,m)**2)
st=np.ones(N); i0,i1,i2=[int((s['S8']+q)*sr) for q in (1.16,1.24,1.50)]; st[i0:i1]=np.linspace(1,0.16,i1-i0); st[i1:i2]=0.16; j=int(0.12*sr); st[i2:i2+j]=np.linspace(0.16,1,j)
i=int((s['S9']+0.62)*sr); j=int((s['S10'])*sr); st[i:j]*=np.linspace(1,0.10,j-i)
M=(FX*0.95+MU*duck[:,None]*0.95+na*duck[:,None]**0.5)*st[:,None]; M=hp(M.T,28,2).T; M=M-0.42*lp(M.T,95,1).T+0.55*hp(M.T,1500,1).T
M=M/np.percentile(np.abs(M),99.7)*0.62; M=np.tanh(M*1.15)*0.93; f=np.ones(N); j=int(0.9*sr); e_=int(DAUER*sr); f[e_-j:e_]=np.linspace(1,0,j)**1.3; f[e_:]=0; M=(M*f[:,None])[:e_]
wavfile.write('../ton_roh.wav',sr,(np.clip(M,-1,1)*32767).astype(np.int16)); print('Dauer',e_/sr,{k:round(v,2) for k,v in s.items()})
