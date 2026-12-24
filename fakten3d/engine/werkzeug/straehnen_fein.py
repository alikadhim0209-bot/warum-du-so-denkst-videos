"""Feiner Strähnen-Atlas für haare.js/brauen.js: daten/haare/straehnen_fein.png (selbst erzeugt, keine Fremddaten).
8 Spalten zu 128x1024, Wurzel unten (v=0), Spitze oben. R Helligkeit je Haar, G Versatz fürs Glanzlicht, B Tiefe im Büschel, A Deckung.
0 dicht glatt, 1 dicht ausgefranst, 2 dicht lang (gebunden, Langhaar), 3 locker spitz, 4 einzelne Härchen (Flaum, Abstehendes), 5 enge feine Kringel, 6 weite feine Kringel, 7 kurzes Büschel (Brauen, Bart, Stoppeln)"""
import numpy as np,os
from PIL import Image
W,H,SS=128,1024,4
R=np.random.RandomState(11);out=np.zeros((H,W*8,4),np.float32)
def aus(F,k):
    hell,id_,z,a=F;m=a>0
    for _ in range(3):
        for s in (1,-1,2,-2,4,-4,8,-8,16,-16):
            r=np.roll(m,s,1);n_=~m&r
            for G in (hell,id_,z): G[n_]=np.roll(G,s,1)[n_]
            m|=n_
    red=lambda F:F.reshape(H,W,SS).mean(2);o=np.stack([red(hell),red(id_),np.clip(red(z)*.5+.5,0,1),red(a)],2);o[:,:2,3]=0;o[:,-2:,3]=0;out[:,k*W:(k+1)*W]=o
def leer():
    w=W*SS;return[np.full((H,w),.55,np.float32),np.full((H,w),.5,np.float32),np.full((H,w),-1.,np.float32),np.zeros((H,w),np.float32)]
def spalte(k,n,grund,breite,laenge,welle,spitz,streu=.42,gerade=.9,schopf=9):
    """grund: Deckhöhe des dunklen Kerns; laenge (min,max,Exponent); spitz: Zusammenlaufen; streu: Breite der Haarverteilung"""
    F=leer();hell,id_,z,a=F;w=W*SS;v=(np.arange(H)+.5)/H;yi=np.arange(H)
    if grund>0:
        xs=(np.arange(w)+.5)/w*2-1;ra=np.interp(np.arange(w),np.arange(0,w+5,5),R.rand(len(np.arange(0,w+5,5))))
        gr=grund*(1-np.abs(xs)**2.2*1.35)*(.55+.45*ra);ein=v[:,None]<gr[None,:];a[ein]=1;z[ein]=-.6;hell[ein]=.42
        st=np.interp(np.arange(w),np.arange(0,w,3),R.rand(len(np.arange(0,w,3))));hell+=np.where(ein,(st-.5)[None,:]*.22,0)
    mitten=R.uniform(-.7,.7,schopf)
    for i in range(n):
        x0=np.clip(R.normal(0,streu),-.93,.93);t=laenge[0]+(laenge[1]-laenge[0])*R.rand()**laenge[2];t*=1-.25*abs(x0)**2;t0=0 if R.rand()<.85 else R.rand()*.25;d=R.rand();he=np.clip(R.normal(.58,.12),.25,.95);ii=R.rand();b=R.uniform(*breite)*SS*.5
        f1,p1,a1=R.uniform(.4,1.2),R.rand()*6.28,R.uniform(.1,1)*welle;f2,p2=R.uniform(2,5),R.rand()*6.28
        ziel=mitten[np.argmin(np.abs(mitten-x0))];eng=spitz*np.clip((v-.2)/.8,0,1)**1.4
        x=(x0*(1-eng)+ziel*.8*eng+a1*(np.sin(v*f1*6.28+p1)-np.sin(p1))*(.3+v)+a1*.18*np.sin(v*f2*6.28+p2)*v)
        ab=R.uniform(-1,1)*welle*2.2 if R.rand()>gerade else 0;x=x+ab*v**2
        x=np.clip(x,-.97,.97)*w/2+w/2
        br=b*np.clip((t-v)/.30,0,1)**.55*np.clip((v-t0)/.05+(t0==0),0,1)
        zz=d+.2*np.sin(v*4+p2)*.5
        for dx in range(-int(b)-1,int(b)+2):
            xi=np.round(x).astype(int)+dx;q=np.abs(xi+.0-x)/np.maximum(br,1e-3);g=(q<1)&(br>.30)&(xi>=0)&(xi<w);y=yi[g];xx=xi[g];s=zz[g]>z[y,xx];y=y[s];xx=xx[s];z[y,xx]=zz[g][s];hell[y,xx]=(he*(1-.25*q[g]**2))[s]*(.80+.20*d);id_[y,xx]=ii;a[y,xx]=1
    aus(F,k)
def kraus(k,n,breite,wellen,ampl,x_=.72):
    F=leer();hell,id_,z,a=F;w=W*SS
    for i in range(n):
        x0=np.clip(R.normal(0,x_*.55),-x_,x_);f=R.uniform(*wellen);p=R.rand()*6.28;am=R.uniform(*ampl);t1=1-R.rand()**1.3*.6;d=R.rand();he=np.clip(R.normal(.58,.12),.25,.95);ii=R.rand();b=R.uniform(*breite)*SS*.5;f2,p2=R.uniform(.6,2),R.rand()*6.28
        t=np.linspace(0,t1,9000);ph=t*f*6.283+p;ein=np.clip(t/.05,.15,1);x=(x0*(1-.25*t)+am*np.sin(ph)*ein+.12*np.sin(t*f2*6.28+p2)*t);y=t+am*.10*np.cos(ph)*ein*8/f*.7
        zz=d+.35*np.cos(ph);X=np.clip(x,-.96,.96)*w/2+w/2;Y=y*H
        for dx in range(-int(b)-1,int(b)+2):
            xi=np.round(X).astype(int)+dx;yi=np.round(Y).astype(int);q=np.abs(xi-X)/(b*np.clip((t1-t)/.10,.3,1));g=(q<1)&(xi>=0)&(xi<w)&(yi>=0)&(yi<H);yy=yi[g];xx=xi[g];v=zz[g];o=np.argsort(v);yy=yy[o];xx=xx[o];v=v[o];qq=q[g][o];m=v>z[yy,xx];yy=yy[m];xx=xx[m];z[yy,xx]=v[m];hell[yy,xx]=he*(1-.3*qq[m]**2)*(.70+.30*np.clip(v[m],0,1));id_[yy,xx]=ii;a[yy,xx]=1
    aus(F,k)
spalte(0,120,.50,(1.1,2.2),(.40,1.0,.8),.05,.35)
spalte(1,105,.42,(1.1,2.3),(.30,1.0,1.0),.09,.60,schopf=6)
spalte(2,135,.72,(1.1,2.2),(.55,1.0,.6),.03,.20,streu=.46)
spalte(3,70,.24,(1.1,2.3),(.30,1.0,1.2),.12,.75,streu=.36,gerade=.75,schopf=4)
spalte(4,9,0,(1.4,2.2),(.35,1.0,1.0),.30,.0,streu=.5,gerade=.4)
kraus(5,46,(1.5,2.5),(9,16),(.10,.22))
kraus(6,26,(1.5,2.5),(4,7),(.18,.34))
spalte(7,15,0,(2.2,4.2),(.45,1.0,.9),.16,.25,streu=.55,gerade=.5,schopf=3)
out=out[::-1]
z=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../daten/haare/straehnen_fein.png');Image.fromarray((np.clip(out,0,1)*255+.5).astype(np.uint8),'RGBA').save(z,optimize=True);print(os.path.getsize(z)//1024,'KB')
