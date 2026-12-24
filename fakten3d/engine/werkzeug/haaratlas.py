"""Haaratlas für haare.js: daten/haare/haaratlas.png (selbst erzeugt, keine Fremddaten).
8 Spalten zu 256x1024, Wurzel unten (v=0), Spitze oben. R Helligkeit je Haar, G Kennzahl je Haar (Glanzversatz, Tönung), B Tiefe im Büschel, A Deckung.
Kein Büschel hat einen geschlossenen Rand: außen stehen immer weniger einzelne Haare, dadurch keine Pinselstrich- oder Federkanten.
0 dicht glatt, 1 dicht mit ausgefransten Spitzen, 2 sehr dicht (Langhaar, gebunden), 3 locker spitz, 4 einzelne Härchen (Flaum, Abstehendes),
5 Fleck aus engen Kringeln (quadratisch gedacht), 6 Fleck aus weiteren Kringeln, 7 kurzes Büschel (Bart, Stoppeln)"""
import numpy as np,os
from PIL import Image
W,H,SS=256,1024,3
R=np.random.RandomState(23);out=np.zeros((H,W*8,4),np.float32)
def leer():
    w=W*SS;return[np.full((H,w),.55,np.float32),np.full((H,w),.5,np.float32),np.full((H,w),-1.,np.float32),np.zeros((H,w),np.float32)]
def aus(F,k):
    hell,id_,z,a=F;m=a>0
    for s in (1,-1,2,-2,4,-4,8,-8,16,-16,32,-32,64,-64)*2:      # Farbe in die Lücken ziehen, sonst dunkle Säume in den Verkleinerungsstufen
        r=np.roll(m,s,1);n_=~m&r
        for G in (hell,id_,z): G[n_]=np.roll(G,s,1)[n_]
        m|=n_
    red=lambda F:F.reshape(H,W,SS).mean(2);o=np.stack([red(hell),red(id_),np.clip(red(z)*.5+.5,0,1),red(a)],2);o[:,:2,3]=0;o[:,-2:,3]=0;out[:,k*W:(k+1)*W]=o
def malen(F,X,Y,B,zz,he,ii):
    hell,id_,z,a=F;w=W*SS;b=int(np.ceil(B.max()))
    for dx in range(-b,b+1):
        xi=np.round(X).astype(int)+dx;yi=np.round(Y).astype(int);q=np.abs(xi-X)/np.maximum(B,1e-3);g=(q<1)&(B>.35)&(xi>=0)&(xi<w)&(yi>=0)&(yi<H);yy=yi[g];xx=xi[g];v=zz[g];qq=q[g]
        o=np.argsort(v,kind='stable');yy=yy[o];xx=xx[o];v=v[o];qq=qq[o];m=v>z[yy,xx];yy=yy[m];xx=xx[m];z[yy,xx]=v[m];hell[yy,xx]=he*(1-.30*qq[m]**2);id_[yy,xx]=ii;a[yy,xx]=1
def spalte(k,n,breite,laenge,welle,spitz,streu=.40,gerade=.9,schopf=9,rand=.95):
    F=leer();w=W*SS;v=(np.arange(H)+.5)/H;mitten=R.uniform(-.6,.6,schopf)
    for i in range(n):
        x0=R.normal(0,streu)
        while abs(x0)>rand: x0=R.normal(0,streu)
        t=laenge[0]+(laenge[1]-laenge[0])*R.rand()**laenge[2];t*=1-.22*abs(x0)**2;t0=0 if R.rand()<.8 else R.rand()*.3;d=R.rand();he=np.clip(R.normal(.56,.15),.18,.98);b=R.uniform(*breite)*SS*.5
        f1,p1,a1=R.uniform(.4,1.2),R.rand()*6.28,R.uniform(.1,1)*welle;f2,p2=R.uniform(2,5),R.rand()*6.28
        ziel=mitten[np.argmin(np.abs(mitten-x0))];eng=spitz*np.clip((v-.2)/.8,0,1)**1.4
        x=x0*(1-eng)+ziel*.8*eng+a1*(np.sin(v*f1*6.28+p1)-np.sin(p1))*(.3+v)+a1*.18*np.sin(v*f2*6.28+p2)*v
        if R.rand()>gerade: x=x+R.uniform(-1,1)*welle*2.2*v**2
        br=b*np.clip((t-v)/.34,0,1)**.6*np.clip((v-t0)/.05+(t0==0),0,1)
        malen(F,np.clip(x,-.98,.98)*w/2+w/2,np.arange(H).astype(float),br,d+.2*np.sin(v*4+p2)*.5,he,R.rand())
        F[0]  # noqa
    aus(F,k)
def kringel(k,buendel,haare,radius,schlaufen,breite,innen=.74):
    """Kleine Korkenzieher in alle Richtungen auf einem runden Fleck; gerechnet in Fleckmaß -1..1 in beiden Achsen"""
    F=leer();w=W*SS
    for i in range(buendel):
        r0=np.sqrt(R.rand())*innen;w0=R.rand()*6.28;mx,my=r0*np.cos(w0),r0*np.sin(w0);dr=R.rand()*6.28;ra=R.uniform(*radius);ls=R.uniform(*schlaufen);st=R.uniform(.7,1.25)*ra;kr=R.uniform(-.5,.5);d=R.rand()*(1-r0*.3);hb=np.clip(R.normal(.56,.17),.2,.95);dreh=1 if R.rand()>.5 else -1;p0=R.rand()*6.28
        for j in range(haare):
            t=np.linspace(0,1,2600);ph=(t*ls*6.283)*dreh+p0+R.normal(0,.16);q=dr+kr*t;lx=(t-.5)*ls*st*1.0;rr=ra*(1+R.normal(0,.20))*np.clip(np.minimum(t,1-t)/.10,.25,1);vx=R.normal(0,.10)*ra;vy=R.normal(0,.10)*ra
            ax=lx+rr*np.cos(ph)*.45+vx;ay=rr*np.sin(ph)+vy;x=mx+ax*np.cos(q)-ay*np.sin(q);y=my+ax*np.sin(q)+ay*np.cos(q);zz=d+.30*np.cos(ph)+R.rand()*.05
            g=(x*x+y*y)<.93;B=np.where(g,R.uniform(*breite)*SS*.5*np.clip(np.minimum(t,1-t)/.06,.4,1),0)
            X=x*w/2+w/2;Y=y*H/2+H/2
            he=np.clip(hb+R.normal(0,.09),.15,.95);b0=np.maximum(B,1e-3);hell,id_,z,a=F
            for dx in range(-int(B.max())-1,int(B.max())+2):
              for dy in range(-6,7):
                xi=np.round(X).astype(int)+dx;yi=np.round(Y).astype(int)+dy;s=np.sqrt((xi-X)**2+((yi-Y)*SS/4)**2)/b0;m=(s<1)&g&(xi>=0)&(xi<w)&(yi>=0)&(yi<H);yy=yi[m];xx=xi[m];v=zz[m];o=np.argsort(v,kind='stable');yy=yy[o];xx=xx[o];v=v[o];n_=v>z[yy,xx];yy=yy[n_];xx=xx[n_];v=v[n_];z[yy,xx]=v;hell[yy,xx]=he*(.62+.38*np.clip((v-d)/.3*.5+.5,0,1));id_[yy,xx]=(i*.37+j*.03)%1;a[yy,xx]=1
    aus(F,k)
spalte(0,300,(1.2,2.3),(.45,1.0,.8),.045,.30)
spalte(1,270,(1.2,2.3),(.30,1.0,1.0),.08,.55,schopf=7)
spalte(2,400,(1.2,2.3),(.60,1.0,.6),.028,.16,streu=.46)
spalte(3,150,(1.2,2.3),(.30,1.0,1.1),.11,.72,streu=.34,gerade=.75,schopf=4)
spalte(4,15,(1.5,2.3),(.35,1.0,1.0),.26,.0,streu=.5,gerade=.4)
kringel(5,30,5,(.13,.20),(1.3,2.6),(3.2,5.4))
kringel(6,20,6,(.19,.28),(1.2,2.2),(3.2,5.4))
spalte(7,34,(2.0,3.6),(.45,1.0,.9),.13,.22,streu=.50,gerade=.5,schopf=4)
out=out[::-1]
z=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../daten/haare/haaratlas.png');Image.fromarray((np.clip(out,0,1)*255+.5).astype(np.uint8),'RGBA').save(z,optimize=True);print(os.path.getsize(z)//1024,'KB')
for k in range(8): print(k,'Deckung Mitte %.2f, ganz %.2f'%(out[H//3:H*2//3,k*W+W*3//8:k*W+W*5//8,3].mean(),out[:,k*W:(k+1)*W,3].mean()))
