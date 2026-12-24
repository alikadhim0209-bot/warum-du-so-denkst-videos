#!/usr/bin/env python3
"""Baut die PBR-Stoffe nach engine/daten/stoffe: <name>_f.avif (Farbe, Vertiefungen leicht eingerechnet), <name>_n.avif (R,G = Normale, B = Rauheit), <name>_h.avif (Höhe, 512).
Aufruf: python3 stoffe.py [name …] [--foto ORDNER]   ORDNER = ausgepackte CC0-Kacheln (Poly Haven, 512 px) aus fitout-assets: <teil>_0.webp Farbe, _1 Normale, _2 AO/Rauheit
Alles kachelbar: Rauschen aus dem Fourierraum, Zellen mit periodischem KD-Baum, Striche mit Umlauf."""
import sys,os,numpy as np
from scipy.ndimage import gaussian_filter as gf,map_coordinates as mc,zoom
from scipy.spatial import cKDTree
from PIL import Image,ImageDraw
N=1024;AUS=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../daten/stoffe');os.makedirs(AUS,exist_ok=True)
A=sys.argv[1:];FOTO=None
if '--foto' in A:i=A.index('--foto');FOTO=A[i+1];del A[i:i+2]
Y,X=np.mgrid[0:N,0:N]/N
def fbm(seed,beta=2.,lo=1,hi=512,ax=1.,ay=1.,n=N):
    r=np.random.default_rng(seed);w=np.fft.rfft2(r.standard_normal((n,n)));fy=np.fft.fftfreq(n)*n;fx=np.fft.rfftfreq(n)*n
    f=np.hypot(fx[None]*ax,fy[:,None]*ay);g=np.where((f>=lo)&(f<=hi),np.maximum(f,1e-6)**(-beta/2),0);h=np.fft.irfft2(w*g,s=(n,n));return h/h.std()
def n01(h,s=2.):return np.clip(h/(2*s)+.5,0,1)
def ss(a,b,x):x=np.clip((x-a)/(b-a),0,1);return x*x*(3-2*x)
def warp(h,dx,dy):return mc(h,[(Y*N+dy)%N,(X*N+dx)%N],order=1,mode='grid-wrap')
def zellen(n,seed,k=3,jit=None,dx=0,dy=0,sx=1.):
    r=np.random.default_rng(seed)
    if jit is None:p=r.random((n,2))
    else:
        m=int(round(n**.5));gy,gx=np.mgrid[0:m,0:m];p=np.stack([(gx+.5+(r.random((m,m))-.5)*jit)/m,(gy+.5+(r.random((m,m))-.5)*jit)/m],-1).reshape(-1,2)
    p=p%1.;t=cKDTree(p*[sx,1],boxsize=[sx,1]);q=np.stack([((X+dx)%1.)*sx,(Y+dy)%1.],-1).reshape(-1,2);d,i=t.query(q,k=k,workers=2);return d.reshape(N,N,k),i.reshape(N,N,k),p
def blur(h,s):return gf(h,s,mode='wrap')
def norm(h,st):gx=(np.roll(h,-1,1)-np.roll(h,1,1))*.5;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*.5;v=np.stack([-gx*st,gy*st,np.ones_like(h)],-1);return v/np.linalg.norm(v,axis=-1,keepdims=True)
def rgb(s):s=s.lstrip('#');return np.array([int(s[i:i+2],16) for i in(0,2,4)])/255.
def mix(a,b,t):t=np.asarray(t);return a+(b-a)*(t[...,None] if t.ndim==2 else t)
def verlauf(t,*st):
    o=np.zeros(t.shape+(3,));P=[s[0] for s in st];C=np.array([rgb(s[1]) for s in st])
    for j in range(3):o[...,j]=np.interp(t,P,C[:,j])
    return o
def hoehle(h,s=6,k=1.):d=h-blur(h,s);return np.clip(1+k*d/(d.std()*3+1e-9)*.5,.35,1.12)
def raus(name,farbe,h,st,rau,cav=.6,cs=6,nz=None):
    """farbe sRGB 0..1, h Höhe (beliebig), st = Normalenstärke in Texeln, rau 0..1"""
    f=np.clip(farbe*(1-cav+cav*hoehle(h,cs))[...,None],0,1);n=norm(h,st) if nz is None else nz
    Image.fromarray((f*255+.5).astype('u1')).save(f'{AUS}/{name}_f.avif',quality=60,subsampling='4:4:4',speed=5)
    p=np.stack([n[...,0]*.5+.5,n[...,1]*.5+.5,np.clip(np.broadcast_to(rau,h.shape),.02,1)],-1);Image.fromarray((p*255+.5).astype('u1')).save(f'{AUS}/{name}_n.avif',quality=66,subsampling='4:4:4',speed=5)
    q=(h-h.min())/(np.ptp(h)+1e-9);Image.fromarray((q*255+.5).astype('u1')).resize((512,512),Image.LANCZOS).save(f'{AUS}/{name}_h.avif',quality=62,speed=5)
    print(name,f.reshape(-1,3).mean(0).round(2),sum(os.path.getsize(f'{AUS}/{name}_{k}.avif') for k in 'fnh')//1024,'KB',flush=True)
def foto(teil,tint=None,kontrast=1.,grau=False,dreh=False,koerner=.03,seed=5,hell=1.):
    """512er Fotokachel -> 1024 mit feinem Zusatzdetail"""
    def L(k):
        i=Image.open(f'{FOTO}/{teil}_{k}.webp').convert('RGB');a=np.asarray(i).astype(float)/255
        if dreh:
            a=np.rot90(a).copy()
            if k==1:a=np.stack([1-a[...,1],a[...,0],a[...,2]],-1)
        return np.stack([np.clip(zoom(np.pad(a[...,j],8,mode='wrap'),(1056/ (a.shape[0]+16)*0+ (N+ 16*N/a.shape[0])/(a.shape[0]+16),(N+16*N/a.shape[1])/(a.shape[1]+16)),order=3)[int(8*N/a.shape[0]):][:N][:,int(8*N/a.shape[1]):][:,:N],0,1) for j in range(3)],-1)
    f,n,o=L(0),L(1),L(2);m=f.mean((0,1));f=m+(f-m)*kontrast
    if grau:g=f@[.3,.59,.11];g=g/g.mean()*.72;f=np.repeat(g[...,None],3,2)
    if tint is not None:f=f/f.mean((0,1))*rgb(tint)
    f=f*hell*(1+koerner*fbm(seed,.6,120,512))[...,None];v=n*2-1;v[...,2]=np.sqrt(np.clip(1-v[...,0]**2-v[...,1]**2,.05,1))
    d=norm(fbm(seed+1,.8,100,512),.10);v=v+d*[1,1,0];v/=np.linalg.norm(v,axis=-1,keepdims=True);return np.clip(f,0,1),v,o[...,1],o[...,0]
def fraus(name,t,rk=1.,rp=0.):
    f,v,r,ao=t;h=blur(f@[.3,.59,.11],1.5);f=f*(.55+.45*ao)[...,None];raus(name,f,h,0,np.clip(r*rk+rp,.05,1),cav=0,nz=v)
def striche(n,seed,laenge,breite,winkel,wsig,krumm=.3,S=2,farben=None):
    """Halme/Haare von oben: liefert Höhe (spätere liegen oben), Zufallszahl je Strich, Lage längs"""
    r=np.random.default_rng(seed);M=N*S;H=Image.new('F',(M,M),0.);I=Image.new('F',(M,M),0.);Lz=Image.new('F',(M,M),0.);dh,di,dl=ImageDraw.Draw(H),ImageDraw.Draw(I),ImageDraw.Draw(Lz)
    for k in range(n):
        x,y=r.random(2)*M;w=winkel+r.normal()*wsig;l=laenge*S*(.6+.8*r.random());b=breite*S*(.7+.6*r.random());c=r.normal()*krumm;z=k/n;rid=r.random();T_=7;P=[]
        for j in range(T_):
            u=j/(T_-1);P.append((x,y));a=w+c*u;x+=np.cos(a)*l/(T_-1);y+=np.sin(a)*l/(T_-1)
        xs=[p[0] for p in P];ys=[p[1] for p in P]
        for ox in(-M,0,M):
            if max(xs)+ox<-b or min(xs)+ox>M+b:continue
            for oy in(-M,0,M):
                if max(ys)+oy<-b or min(ys)+oy>M+b:continue
                for j in range(T_-1):
                    u=j/(T_-1);q=max(1,b*(1-u*.8));s=[(P[j][0]+ox,P[j][1]+oy),(P[j+1][0]+ox,P[j+1][1]+oy)];wd=int(round(q));dh.line(s,fill=.25*u+z,width=wd);di.line(s,fill=rid,width=wd);dl.line(s,fill=.05+u*.95,width=wd)
    f=lambda im:np.asarray(im).reshape(N,S,N,S).mean((1,3));return f(H),f(I),f(Lz)
S={}
def stoff(f):S[f.__name__]=f;return f
@stoff
def asphalt():
    d,i,p=zellen(16000,1,2);r=np.random.default_rng(2);e=d[...,1]-d[...,0];gr=r.random(16000);auf=(gr>.38)[i[...,0]];st=ss(.0004,.0032,e)*auf
    d2,i2,_=zellen(60000,3,2);e2=d2[...,1]-d2[...,0];r2=r.random(60000);fein=ss(.0002,.0016,e2)*(r2[i2[...,0]]>.45)
    h=blur(st*(.6+.5*gr[i[...,0]])+fein*.35*(1-st*.7)+fbm(4,2,2,40)*.04,.7);v=gr[i[...,0]];warm=r.random(16000)[i[...,0]]
    f=mix(rgb('#3a3a3c'),verlauf(v,(0,'#454547'),(.4,'#59595c'),(.8,'#727173'),(.97,'#8d8a85'),(1,'#aaa69c')),st*.8);f=f*(1+.10*(warm-.5)[...,None]*np.array([1,.2,-1])*st[...,None]);f=mix(f,rgb('#5b5b5e'),fein*(1-st)*.5)*(1+.05*fbm(6,2.4,1,16))[...,None]
    raus('asphalt',f,h,4.2,.86-.16*st+.03*fbm(5,2,2,60),.75,4)
@stoff
def kies():
    d,i,p=zellen(1500,11,2,jit=1.);e=d[...,1]-d[...,0];r=np.random.default_rng(3);v=r.random(1600)[i[...,0]%1600];w=r.random(1600)[i[...,0]%1600]
    ku=np.clip(e*26,0,1);h=np.sqrt(1-(1-ku)**2)*(.65+.5*v)+.05*fbm(4,1.6,6,300)*ku;h=blur(h,1.);f=verlauf(v,(0,'#6d675f'),(.3,'#8c8579'),(.6,'#a89f90'),(.85,'#c2b8a6'),(1,'#ddd6c8'));f=f*(1+.14*(w-.5)[...,None]*np.array([1,.1,-1.1]))*(1+.06*fbm(5,1.2,20,400))[...,None];f=mix(rgb('#3b352d'),f,ss(.02,.3,ku));raus('kies',f,h,9,.82-.1*v,.8,10)
@stoff
def beton():
    d,i,_=zellen(900,21,1);r=np.random.default_rng(4);rad=(r.random(900)**4*.0075+.0006)[i[...,0]];po=1-ss(.55,1.,d[...,0]/rad);g=fbm(7,2.3,1,60);fe=fbm(8,1.1,40,512);h=blur(-po*1.0+.10*g+.05*fe,.6)
    fl=fbm(9,2.8,1,24);f=verlauf(n01(fl*.8+g*.35+fe*.25,2.6),(0,'#8f8b84'),(.4,'#aaa69e'),(.7,'#b9b5ac'),(1,'#cbc8c0'));f=mix(f,rgb('#5f5b55'),po*.75);raus('beton',f,h,3.2,.80+.05*fl-.03*fe,.5,8)
@stoff
def putz():
    a=fbm(31,1.5,14,260);b=fbm(32,2.2,3,30);h=blur(np.abs(a)*.8+a*.5+b*.35,.9);f=np.ones((N,N,3))*rgb('#ece8df')*(1+.022*fbm(33,2.4,1,20)+.018*a)[...,None];raus('putz',f,h,1.5,.90,.45,7)
@stoff
def erde():
    d,i,_=zellen(5000,41,2);e=d[...,1]-d[...,0];r=np.random.default_rng(5);v=r.random(5000)[i[...,0]];kl=np.sqrt(np.clip(e*52,0,1))*(v>.35)*(.3+v);g=fbm(42,2.1,2,200);fe=fbm(43,1.,60,512);h=blur(g*.35+kl*.55+fe*.07,1.)
    f=verlauf(n01(g*.8+fe*.35,2.4),(0,'#3f2a1b'),(.45,'#5f422b'),(.75,'#7a5839'),(1,'#96704b'));st=ss(.55,.9,kl)*(v>.93);f=mix(f,rgb('#a59783'),st);f=f*(1+.12*(v-.5)*np.clip(e*60,0,1))[...,None];raus('erde',f,h,5,.94-.2*st,.75,9)
@stoff
def sand():
    w=fbm(51,2.6,1,12);ri=np.sin((Y*22+.55*w+.25*np.sin(X*6.2832*2))*6.2832);ri=ri*.5+.5;ri=ri**1.4;k=fbm(52,.3,150,512);g=fbm(53,2,2,60);h=blur(ri*1.6+g*.25,2)+k*.06
    f=verlauf(n01(g*.5+k*.75+(ri-.5)*1.1,2.6),(0,'#b48d5b'),(.4,'#cfab76'),(.7,'#e0c08d'),(1,'#f2dcb2'));raus('sand',f,h,2.4,.93,.35,8)
@stoff
def gras():
    H,I,L=striche(26000,61,46,3.0,0,3.2,.7);g=fbm(62,2.4,1,14);h=blur(H,.6);t=np.clip(I*.55+L*.42+.04*g,0,1);f=verlauf(t,(0,'#22361a'),(.3,'#41602a'),(.6,'#64843b'),(.85,'#8ba655'),(1,'#b3c177'));tr=(I>.955);f=mix(f,rgb('#b7a566'),tr*.8);f=mix(rgb('#1c2a10'),f,ss(0,.35,L+H*.4));f=f*(.86+.3*ss(.2,1,H))[...,None]*(1+.05*g)[...,None];raus('gras',f,h,3.4,.74-.1*L,.6,9)
@stoff
def moos():
    d,i,_=zellen(520,71,2,dx=.012*fbm(72,2.2,2,20),dy=.012*fbm(73,2.2,2,20));e=d[...,1]-d[...,0];ku=np.sqrt(np.clip(e*17,0,1));k=fbm(74,.5,90,512);m=fbm(75,1.6,20,200);h=blur(ku*2.2+m*.28+k*.22,.8);r=np.random.default_rng(6).random(520)[i[...,0]]
    f=verlauf(n01(k*.7+m*.5+(ku-.6)*2+(r-.5)*1.4,2.5),(0,'#1f2d12'),(.35,'#3f5520'),(.65,'#64792e'),(.9,'#90a047'),(1,'#b9c06c'));raus('moos',f,h,4.5,.95,.7,14)
@stoff
def schnee():
    g=fbm(81,3.2,1,20);k=fbm(82,.9,60,512);h=blur(g*5.,3)+k*.13;f=np.ones((N,N,3))*rgb('#eef3f8')*(1+.010*g+.012*k)[...,None];gl=(np.random.default_rng(1).random((N,N))>.994);raus('schnee',np.clip(f,0,1),h,1.5,.62-.05*k-.45*gl,.06,12)
@stoff
def fels():
    g=fbm(91,2.4,2,300);w1,w2=fbm(92,2.4,1,24)*26,fbm(93,2.4,1,24)*26;d,i,_=zellen(70,94,2,dx=w1/N,dy=w2/N,sx=1.);e=d[...,1]-d[...,0];r=np.random.default_rng(7);pl=r.random(70)[i[...,0]];ri=1-ss(0,.012,e);la=warp(np.sin((Y*14+X*3)*6.2832),w1*2.4,w2*2.4);fe=fbm(95,1.4,30,512);h=blur(pl*2.6+g*.9+la*.22+fe*.16-ri*1.6,.8)
    t=n01(g*.8+fe*.45+(pl-.5)*2+la*.22,2.6);f=verlauf(t,(0,'#4b4843'),(.35,'#6f6b64'),(.65,'#8f8a80'),(.9,'#aaa498'),(1,'#c4bfb2'));f=mix(f,rgb('#7e6a4c'),ss(.6,2.,fbm(96,2.2,2,40))*.4);f=mix(f,rgb('#2b2824'),ri*.7);fl=ss(1.5,2.,fbm(97,1.7,6,120));f=mix(f,rgb('#a9ab8b'),fl*.5);raus('fels',f,h,6,.86-.05*fe,.75,10)
@stoff
def rinde():
    # senkrechte Borkenplatten: gestreckte Zellen, tiefe Furchen, feine Längsrisse
    w=fbm(101,2.6,1,10);w2=fbm(106,2.2,3,40);K=5.;r=np.random.default_rng(4);n=210;p=r.random((n,2))*[1,1/K];t=cKDTree(p,boxsize=[1,1/K]);q=np.stack([(X+.016*w+.007*w2+.004*np.sin(Y*25.13+X*12.566))%1.,((Y+.03*w2)%1.)/K],-1).reshape(-1,2);d,i=t.query(q,k=2,workers=2);d=d.reshape(N,N,2);i=i.reshape(N,N,2);e=d[...,1]-d[...,0]
    pl=np.clip(e/.016,0,1);ri=fbm(102,1.7,3,300,ax=1.,ay=6.);fe=fbm(103,1.2,20,512,ay=3.);v=r.random(n)[i[...,0]];h=blur(np.sqrt(1-(1-pl)**2)*(1.5+.7*v)+ri*.30*pl+fe*.10,1.)
    f=verlauf(n01((pl-.6)*2.6+ri*.55+fe*.45+(v-.5)*.8,2.5),(0,'#1d140e'),(.3,'#45352a'),(.6,'#6d5846'),(.85,'#8d7760'),(1,'#a89680'));f=mix(f,rgb('#6b7550'),ss(1.,2.2,fbm(105,2.2,2,50))*.4*pl);raus('rinde',f,h,7,.93,.75,9)
@stoff
def pflaster():
    R,C=10,10;r=np.random.default_rng(8);w1,w2=fbm(111,2.6,4,44)*4.,fbm(112,2.6,4,44)*4.;y=(Y*N+w2)%N/N*R;ry=np.floor(y).astype(int)%R;x=((X*N+w1)%N/N*C+.5*(ry%2))%C;rx=np.floor(x).astype(int)%C;fx,fy=x%1-.5,y%1-.5;id_=ry*C+rx;b=r.random(100)[id_];jx=(r.random(100)[id_]-.5)*.05;s=.455-.03*r.random(100)[id_];ec=.15
    qx,qy=np.abs(fx+jx)-s+ec,np.abs(fy)-s+ec;sd=np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-ec;ku=np.clip(-sd/.16,0,1);k=np.sqrt(1-(1-ku)**2);g=fbm(113,1.8,10,300);sa=fbm(114,.6,80,512);neig=(r.random(100)[id_]-.5)*fx*.5+(r.random(100)[id_]-.5)*fy*.5
    st=ss(0,.12,ku);h=blur(k*(1.+.18*b)+(g*.045+neig)*st+(1-st)*sa*.05,.9);f=verlauf(np.clip(b*.75+n01(g,2.6)*.35-.05,0,1),(0,'#55524f'),(.35,'#716d69'),(.65,'#8b857d'),(1,'#a8a093'));f=mix(f,rgb('#8a6f5a'),(r.random(100)[id_]>.86)*.35);fu=verlauf(n01(sa+fbm(115,2,2,60)*.7,2.5),(0,'#3d3429'),(1,'#7b6b55'));f=mix(fu,f*(1+.05*sa)[...,None],st);raus('pflaster',f,h,14,np.where(st>.5,.62+.08*g,.95),.75,10)
@stoff
def fliesen():
    R=4;r=np.random.default_rng(9);x,y=X*R,Y*R;id_=(np.floor(y).astype(int)*R+np.floor(x).astype(int))%16;fx,fy=np.abs(x%1-.5),np.abs(y%1-.5);sd=np.hypot(np.maximum(fx-.462,0),np.maximum(fy-.462,0))+np.minimum(np.maximum(fx,fy)-.462,0)-.018;st=ss(0,.006,-sd);ku=np.clip(-sd/.022,0,1);g=fbm(121,2.6,2,14);sa=fbm(122,.8,60,512);h=blur(np.sqrt(1-(1-ku)**2)*1.2+g*.02+(1-st)*sa*.05,.8)
    f=mix(rgb('#a9aca9')*(1+.05*sa)[...,None],np.ones((N,N,3))*rgb('#eff2f0')*(1+.03*(r.random(16)[id_]-.5)+.008*g)[...,None],st);raus('fliesen',f,h,9,mix(np.full((N,N,1),.9),np.full((N,N,1),.10),st)[...,0]+.02*g*st,.5,8)
@stoff
def metall():
    q=fbm(131,.7,1,512,ax=60.);q2=fbm(132,1.4,1,120,ax=30.);g=fbm(133,2.4,1,20);kr=ss(2.6,3.4,fbm(134,.9,4,512,ax=26.,ay=1.));f=np.ones((N,N,3))*rgb('#b4b8bc')*(1+.014*q+.008*q2+.03*g)[...,None];f=mix(f,rgb('#dfe3e6'),kr*.22);raus('metall',f,q*.22+q2*.10-kr*.4,.40,np.clip(.36+.03*q+.015*q2+.06*g,.15,.8),.15,4)
@stoff
def gusseisen():
    a=fbm(135,1.2,90,420);b=fbm(136,2.2,6,60);g=fbm(137,2.6,1,8);p=ss(1.7,2.6,fbm(138,1.4,40,200));h=blur(a*.5+b*.35-p*1.2,.7);f=np.ones((N,N,3))*rgb('#8d8f92')*(1+.05*a+.05*b+.05*g)[...,None];f=mix(f,rgb('#5d4a3c'),np.clip(ss(.9,2.2,b+g*.5)*.35+p*.3,0,1));raus('gusseisen',f,h,1.6,np.clip(.52+.05*a+.06*g+.2*p,.3,.95),.3,6)
@stoff
def blech():
    d,i,_=zellen(520,141,2,dx=fbm(142,2,2,40)*.006,dy=fbm(143,2,2,40)*.006);r=np.random.default_rng(10);v=r.random(520)[i[...,0]];e=d[...,1]-d[...,0];w=r.random(520)[i[...,0]]*6.28;st=np.sin((X*np.cos(w)+Y*np.sin(w))*900);g=fbm(144,2.4,1,16);f=np.ones((N,N,3))*rgb('#a7adb1')*(.95+.09*v+.012*st+.03*g)[...,None];h=blur(v*.12+g*.8,1.);raus('blech',f,h,.8,.31+.15*v+.02*st,.1,4)
@stoff
def riffelblech():
    R=8;h=np.zeros((N,N));
    for dx,dy,w in((0,0,.785),(.5,.5,.785),(.5,0,-.785),(0,.5,-.785)):
        x,y=((X*R+dx)%1-.5),((Y*R+dy)%1-.5);a=x*np.cos(w)+y*np.sin(w);b=-x*np.sin(w)+y*np.cos(w);s=1-np.sqrt((a/.27)**2+(b/.075)**2);h=np.maximum(h,ss(0,.55,s))
    g=fbm(151,2.2,1,40);q=fbm(152,.8,30,512);kr=ss(2.3,3.2,fbm(153,1.,4,512,ax=9.));f=np.ones((N,N,3))*rgb('#9aa0a5')*(1+.05*g+.03*q)[...,None]*(.86+.2*h)[...,None];f=mix(f,rgb('#5a4a3c'),ss(1.2,2.6,fbm(154,2,3,120))*.35*(1-h));raus('riffelblech',f,blur(h,1.2)*5+q*.04-kr*.1,1.9,.46-.16*h+.05*q+.04*g,.45,9)
@stoff
def rost():
    g=fbm(161,2.,2,200);m=fbm(162,1.6,8,300);k=fbm(163,.7,80,512);t=n01(g*.8+m*.5+k*.35,2.7);bl=ss(.5,1.2,g+m*.5);h=blur(m*.35+bl*.7+k*.12,.8);f=verlauf(t,(0,'#2e1a13'),(.25,'#54281a'),(.5,'#86401f'),(.72,'#b0602a'),(.9,'#cf8743'),(1,'#e3aa68'));raus('rost',f,h,4,.88+.05*m,.7,7)
@stoff
def marmor():
    w1,w2=fbm(171,3.2,1,40),fbm(172,3.2,1,40);v=np.zeros((N,N));fein=fbm(177,2.,6,120)
    for s,k,b,am,o in((173,70,.030,.9,.1),(174,110,.016,.6,-.5),(175,90,.012,.45,.8),(178,60,.055,.25,.45)):
        q=warp(np.sin((X*2+Y*1*(1 if s%2 else -1))*6.2832+1.3*fbm(s,3.6,1,6)),w1*k,w2*k)+.02*fein;gr=np.hypot(*np.gradient(q))*N/12+.15;v=np.maximum(v,np.exp(-(np.abs(q-o)/(b*gr*(.5+1.2*n01(w1,1.5))))**1.2)*am*(.25+.75*n01(w2*1.2+fein*.3,1.4)))
    w=fbm(176,3.,1,30);f=mix(np.ones((N,N,3))*rgb('#efece7')*(1+.02*w)[...,None],rgb('#6f7178'),np.clip(v+.16*ss(.2,2.5,w),0,1));raus('marmor',f,w*.02,.5,.10+.05*v,0)
@stoff
def leder():
    if FOTO:f,v,r,ao=foto('fabric.leather',grau=True,kontrast=1.1);f=f*(.6+.4*ao)[...,None]
    d,i,_=zellen(9000,181,2,dx=.004*fbm(182,2,3,60),dy=.004*fbm(183,2,3,60));e=d[...,1]-d[...,0];ku=np.sqrt(np.clip(e*95,0,1));fa=fbm(184,2.2,2,30);h=blur(ku*1.+fa*.35,1.);g=np.ones((N,N,3))*.80*(1+.05*fa+.05*(ku-.7))[...,None];
    if FOTO:g=g*(f/f.mean())**.8
    raus('leder',np.clip(g,0,1),h,2.6,.52-.12*ku+.05*fa,.6,5)
@stoff
def textil():
    F=96;x,y=X*F,Y*F;ix,iy=np.floor(x).astype(int),np.floor(y).astype(int);ob=(ix+iy)%2==0;fx,fy=x%1-.5,y%1-.5;r=np.random.default_rng(11);dk=1+.35*(r.random(F)-.5);ds=1+.35*(r.random(F)-.5)
    kx=np.sqrt(np.clip(1-(fx*2/dk[ix%F])**2,0,1))*(.55+.45*np.cos(fy*np.pi*1.));ky=np.sqrt(np.clip(1-(fy*2/ds[iy%F])**2,0,1))*(.55+.45*np.cos(fx*np.pi*1.));h=np.where(ob,kx,ky);fa=np.where(ob,np.sin((y*3+x*2.)*6.28),np.sin((x*3+y*2.)*6.28));g=fbm(191,2.4,1,30);t=np.where(ob,r.random(F)[ix%F],r.random(F)[iy%F]);f=np.ones((N,N,3))*.86*(1+.07*(t-.5)+.03*fa*h+.02*g)[...,None]*(.62+.38*h)[...,None];raus('textil',f,blur(h+.05*fa,.6),2.6,.92,.35,5)
@stoff
def papier():
    k=fbm(201,.9,60,512);g=fbm(202,2.2,2,60);H,I,L=striche(2600,203,34,1.,0,3.2,1.2);h=blur(k*.5+g*.4+(L>0)*.4,.8);f=np.ones((N,N,3))*rgb('#f4f0e6')*(1+.008*k+.010*g)[...,None];f=mix(f,rgb('#d9cfb8'),(L>0)*(I>.6)*.22);raus('papier',f,h,.8,.94,.12,4)
@stoff
def karton():
    k=fbm(211,.8,40,512,ay=2.2);g=fbm(212,2.2,1,40);we=np.sin(X*6.2832*36);H,I,L=striche(4200,213,30,1.2,0,3.2,1.);h=blur(k*.35+we*.45+(L>0)*.3,.9);f=np.ones((N,N,3))*rgb('#b98d5c')*(1+.030*k+.03*g+.012*we)[...,None];f=mix(f,rgb('#8e683f'),(L>0)*(I>.55)*.35);f=mix(f,rgb('#d3ad7d'),(L>0)*(I<.2)*.35);raus('karton',f,h,.9,.93,.15,5)
@stoff
def haut():
    d,i,_=zellen(26000,221,3,dx=.0022*fbm(222,1.8,8,120),dy=.0022*fbm(223,1.8,8,120));e=d[...,1]-d[...,0];ku=np.clip(e*190,0,1)**.6;d2,i2,_=zellen(5200,224,1);po=1-ss(.0012,.0034,d2[...,0]);g=fbm(225,2.2,2,60);h=blur(ku*.8-po*1.1+g*.25,.9);r=fbm(226,1.9,4,90);f=np.ones((N,N,3))*np.array([.93,.86,.82]);f=f*(1+np.stack([.010*g,-.012*r+.008*g,-.013*r+.008*g],-1));f=f*(1-.10*po)[...,None];raus('haut',np.clip(f,0,1),h,1.7,.52-.06*ku+.08*po+.03*g,.25,5)
@stoff
def fell():
    H,I,L=striche(42000,231,74,2.0,1.5708,.20,.5);g=fbm(232,2.3,1,16);h=blur(H*1.+L*.12,.5);f=np.ones((N,N,3))*(.36+.42*L+.26*(I-.5)+.10*H+.03*g)[...,None];raus('fell',np.clip(f,0,1),h,2.2,.72,.5,8)
@stoff
def laub():
    r=np.random.default_rng(12);M=N*2;C=Image.new('RGB',(M,M),(38,26,17));H=Image.new('F',(M,M),0.);dc,dh=ImageDraw.Draw(C),ImageDraw.Draw(H);pal=['#8a4b1f','#b8692a','#d08a35','#7a3a1c','#a35522','#c9a044','#5f3a20','#93652f','#b3421f','#7d7a35'];n=1500
    for k in range(n):
        cx,cy=r.random(2)*M;w=r.random()*6.283;l=(46+r.random()*44)*2;b=l*(.26+r.random()*.16);za=r.integers(2,5);t=np.linspace(0,1,34);prof=np.sin(np.pi*t**.85)*(1+.16*np.abs(np.sin(t*np.pi*za*2)))*b;cu=(r.random()-.5)*l*.35*np.sin(np.pi*t);xs=np.r_[t*l-l/2,(t*l-l/2)[::-1]];ys=np.r_[cu+prof,(cu-prof)[::-1]];ca,sa=np.cos(w),np.sin(w);px,py=xs*ca-ys*sa,xs*sa+ys*ca;c=rgb(pal[r.integers(len(pal))])*(.72+.45*r.random())*(.55+.5*k/n);
        mx,my=(t*l-l/2)*ca-cu*sa,(t*l-l/2)*sa+cu*ca
        for ox in(-M,0,M):
            for oy in(-M,0,M):
                x0,y0=cx+ox,cy+oy
                if not(-l<x0<M+l and -l<y0<M+l):continue
                P=list(zip(px+x0,py+y0));dc.polygon([(a+5,b_+6) for a,b_ in P],fill=(24,16,11));m=len(t);up=P[:m]+list(zip(mx+x0,my+y0))[::-1];un=P[m:][::-1]+list(zip(mx+x0,my+y0))[::-1];q=lambda z:tuple(int(v) for v in np.clip(c*z*255,0,255));dc.polygon(up,fill=q(1.08));dc.polygon(un,fill=q(.90));dh.polygon(up,fill=k/n*3+.10);dh.polygon(un,fill=k/n*3)
                hl=q(1.38);dc.line(list(zip(mx+x0,my+y0)),fill=hl,width=4)
                for j in range(5,30,5):
                    for s in(j,2*m-1-j):dc.line([(mx[j]+x0,my[j]+y0),(P[min(s+(3 if s<m else -3),2*m-1)])],fill=q(1.2),width=2)
                dh.line(list(zip(mx+x0,my+y0)),fill=k/n*3+.22,width=4)
    f=np.asarray(C).reshape(N,2,N,2,3).mean((1,3))/255.;h=np.asarray(H).reshape(N,2,N,2).mean((1,3));fe=fbm(241,1.,20,400);f=f*(1+.07*fe)[...,None];raus('laub',np.clip(f*1.12,0,1),blur(h,.7)+fe*.02,3.2,.70,.55,12)
@stoff
def wasser():
    h=fbm(251,3.4,2,64)*2.2+np.sin((X*3+Y*2+.18*fbm(252,2.8,1,8))*6.2832)*.8+fbm(253,2.6,12,60)*.10;h=blur(h,3);n=norm(h,9.);Image.fromarray(((np.stack([n[...,0],n[...,1],n[...,2]],-1)*.5+.5)*255+.5).astype('u1')).resize((512,512),Image.LANCZOS).save(f'{AUS}/wasser_n.avif',quality=75,subsampling='4:4:4');print('wasser')
if FOTO:
    @stoff
    def ziegel():fraus('ziegel',foto('wall.brick-red',kontrast=1.06,koerner=.035))
    @stoff
    def klinker():fraus('klinker',foto('wall.brick-white',koerner=.03))
    @stoff
    def dielen():fraus('dielen',foto('floor.oak',kontrast=1.15,koerner=.02),.8)
    @stoff
    def altholz():fraus('altholz',foto('floor.walnut',kontrast=1.2,hell=1.25,koerner=.03))
    @stoff
    def holz():fraus('holz',foto('wall.oak',tint='#a9764a',kontrast=1.35,dreh=True,koerner=.02),.85)
    @stoff
    def nussbaum():fraus('nussbaum',foto('wall.walnut',tint='#6d4630',kontrast=2.1,dreh=True,koerner=.02),.75)
    @stoff
    def holzparkett():fraus('holzparkett',foto('floor.oak-herringbone',kontrast=1.1,koerner=.015),.7)
    @stoff
    def steinfliesen():fraus('steinfliesen',foto('floor.tile',koerner=.02),.8)
    @stoff
    def mauerstein():fraus('mauerstein',foto('wall.stone',kontrast=1.15,koerner=.03))
    @stoff
    def sichtbeton():fraus('sichtbeton',foto('wall.concrete',koerner=.025))
    @stoff
    def teppich():fraus('teppich',foto('floor.carpet-wool',grau=True,koerner=.05))
    @stoff
    def samt():fraus('samt',foto('fabric.velvet',grau=True,koerner=.02))
    @stoff
    def leinen():fraus('leinen',foto('fabric.linen',grau=True,koerner=.03))
    @stoff
    def karo():fraus('karo',foto('fabric.boucle',koerner=.03))
for n in (A or S):S[n]()
