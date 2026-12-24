"""Strähnen-Atlas für haare.js: daten/haare/straehnen.png (selbst erzeugt, keine Fremddaten).
8 Spalten zu 256x1024, Wurzel unten (v=0), Spitze oben. R Helligkeit je Haar, G Versatz fürs Glanzlicht, B Tiefe im Büschel, A Deckung.
Spalten 0-3 dicht, 4 locker, 5 enge Kringel, 6 weite Kringel, 7 kurze Stoppeln/Fell"""
import numpy as np,os
from PIL import Image
W,H,SS=256,1024,3
R=np.random.RandomState(7);out=np.zeros((H,W*8,4),np.float32)
def spalte(k,n,fuell,breite,ende,welle,spitz):
    w=W*SS;v=(np.arange(H)+.5)/H;z=np.full((H,w),-1.,np.float32);hell=np.full((H,w),.5,np.float32);id_=np.full((H,w),.5,np.float32);a=np.zeros((H,w),np.float32);yi=np.arange(H)
    if fuell>0: # dunkler Grund innen, damit nichts durchscheint
        x=(np.arange(w)+.5)/w*2-1;r=.86-.10*np.sin(v*9+k)-spitz*np.clip((v-.25)/.75,0,1)**1.6;gr=fuell-.45*np.interp(np.arange(w),np.arange(0,w+9,9),R.rand(len(np.arange(0,w+9,9))))**1.5;ein=(np.abs(x)[None,:]<r[:,None])&(v[:,None]<gr[None,:]);a[ein]=1;z[ein]=-.5;hell[ein]=.30
        streif=np.interp(np.arange(w),np.arange(0,w,4),R.rand(len(np.arange(0,w,4))));hell+=np.where(ein,(streif-.5)[None,:]*.35,0)
    for i in range(n):
        x0=R.uniform(-.94,.94);t=1-R.rand()**ende[0]*ende[1];t0=0 if R.rand()<.8 else R.rand()*.3;d=R.rand();he=np.clip(R.normal(.58,.17),.15,1);ii=R.rand();b=R.uniform(*breite)*SS
        f1,p1,a1=R.uniform(.5,1.6),R.rand()*6.28,R.uniform(.02,1)*welle;f2,p2=R.uniform(3,7),R.rand()*6.28
        eng=1-spitz*.75*np.clip((v-.15)/.85,0,1)**1.5
        x=(x0*eng+a1*np.sin(v*f1*6.28+p1)*(.25+v)+a1*.25*np.sin(v*f2*6.28+p2)*v)
        x=np.clip(x,-.97,.97)*w/2+w/2
        br=b*np.clip((t-v)/.16,0,1)**.7*np.clip((v-t0)/.02+ (t0==0),0,1)
        zz=d+.25*np.sin(v*5+p2)*.5
        for dx in range(-int(b)-1,int(b)+2):
            xi=np.round(x).astype(int)+dx;q=np.abs(xi+.0-x)/np.maximum(br,1e-3);g=(q<1)&(br>.35)&(xi>=0)&(xi<w);y=yi[g];xx=xi[g];s=zz[g]>z[y,xx];y=y[s];xx=xx[s];z[y,xx]=zz[g][s];hell[y,xx]=(he*(1-.45*q[g]**2))[s]*(.72+.28*d);id_[y,xx]=ii;a[y,xx]=1
    # Farben in den leeren Raum ausbreiten, dann verkleinern
    m=a>0
    for _ in range(3):
        for s in (1,-1,2,-2,4,-4,8,-8):
            r=np.roll(m,s,1);n_=~m&r;
            for F in (hell,id_,z): F[n_]=np.roll(F,s,1)[n_]
            m|=n_
    red=lambda F:F.reshape(H,W,SS).mean(2)
    o=np.stack([red(hell),red(id_),np.clip(red(z)*.5+.5,0,1),red(a)],2);
    o[:,:2,3]=0;o[:,-2:,3]=0;out[:,k*W:(k+1)*W]=o
def kraus(k,n,breite,wellen,ampl):  # Kringel: Haare als Schlaufen (x und y schwingen), für krauses Haar und Flaum
    w=W*SS;z=np.full((H,w),-1.,np.float32);hell=np.full((H,w),.45,np.float32);id_=np.full((H,w),.5,np.float32);a=np.zeros((H,w),np.float32)
    for i in range(n):
        x0=R.uniform(-.72,.72);f=R.uniform(*wellen);p=R.rand()*6.28;am=R.uniform(*ampl);t1=1-R.rand()**1.6*.45;d=R.rand();he=np.clip(R.normal(.58,.15),.2,1);ii=R.rand();b=R.uniform(*breite)*SS;f2,p2=R.uniform(.6,2),R.rand()*6.28
        t=np.linspace(0,t1,9000);ph=t*f*6.283+p;ein=np.clip(t/.05,.15,1);x=(x0*(1-.25*t)+am*np.sin(ph)*ein+.10*np.sin(t*f2*6.28+p2)*t);y=t+am*.10*np.cos(ph)*ein*8/f*.6
        zz=d+.35*np.cos(ph);X=x*w/2+w/2;Y=y*H
        for dx in range(-int(b)-1,int(b)+2):
            xi=np.round(X).astype(int)+dx;yi=np.round(Y).astype(int);q=np.abs(xi-X)/(b*np.clip((t1-t)/.05,.3,1));g=(q<1)&(xi>=0)&(xi<w)&(yi>=0)&(yi<H);yy=yi[g];xx=xi[g];v=zz[g];o=np.argsort(v);yy=yy[o];xx=xx[o];v=v[o];qq=q[g][o];m=v>z[yy,xx];yy=yy[m];xx=xx[m];z[yy,xx]=v[m];hell[yy,xx]=he*(1-.4*qq[m]**2)*(.62+.38*np.clip(v[m],0,1));id_[yy,xx]=ii;a[yy,xx]=1
    red=lambda F:F.reshape(H,W,SS).mean(2);o=np.stack([red(hell),red(id_),np.clip(red(z)*.5+.5,0,1),red(a)],2);o[:,:2,3]=0;o[:,-2:,3]=0;out[:,k*W:(k+1)*W]=o
spalte(0,230,.62,(.9,2.1),(1.6,.55),.05,.55)
spalte(1,200,.56,(.9,2.3),(1.4,.62),.08,.70)
spalte(2,250,.66,(.8,2.0),(1.8,.50),.04,.40)
spalte(3,170,.48,(1.0,2.4),(1.3,.66),.11,.85)
spalte(4,95,0,(.9,1.9),(1.2,.75),.12,.45)
kraus(5,75,(2.0,3.6),(9,15),(.10,.20))
kraus(6,42,(2.0,3.6),(4,7),(.16,.30))
spalte(7,120,.22,(1.0,2.2),(1.0,.80),.05,.45)
out=out[::-1] # Bild oben = v 1
os.makedirs(os.path.join(os.path.dirname(__file__),'../daten/haare'),exist_ok=True)
z=os.path.join(os.path.dirname(__file__),'../daten/haare/straehnen.png');Image.fromarray((np.clip(out,0,1)*255+.5).astype(np.uint8),'RGBA').save(z,optimize=True);print(os.path.getsize(z)//1024,'KB')
