"""Mond und Sonne: die alte runde Form (geschlossener Ring), groesser. Klingen = zwei Mondsicheln, Kern = Sonne.
waffen4.py NR [gross] -> out/ms<NR>[g].jpg"""
from waffen3 import *
import waffen3 as w3
W0,W1=256,64
def sichel(ri=.430,hb=.290,w0=W0,w1=W1,n=170):
    """linke Mondsichel: innen (v) von unten nach oben, Ruecken (a) zurueck; oben und unten spitz"""
    t=np.linspace(0,1,n); w=rad_(w0+(w1-w0)*t); d=hb*(1-t**2.3)**.85*np.sin(np.clip(t/.42,0,1)*np.pi/2)**.62+.003; r=ri+.022*t; P=lambda r: Z0+np.stack([np.cos(w)*r,np.sin(w)*r],1); return P(r),P(r+d)[::-1]
def an(F,t,k=0.):
    """Punkt auf dem Ruecken (t von unten nach oben), Richtung nach aussen; k: nach innen versetzt"""
    a=F[1][::-1]; i=int(t*(len(a)-1)); p=a[i]; n=(p-Z0)/np.linalg.norm(p-Z0); return p-n*k,n
def mitte_(F,t,f=.5): i=int(t*(len(F[0])-1)); return F[0][i]*(1-f)+F[1][::-1][i]*f
def fleck(p,r,mat,d,seed=0,n=26):
    """unregelmaessiger runder Fleck"""
    a=np.linspace(0,2*np.pi,n,endpoint=False); q=r*(1+.07*np.sin(2*a+seed)+.05*np.sin(3*a+seed*2.1)); return flaeche('Fleck',[np.asarray(p)+np.stack([np.cos(a)*q,np.sin(a)*q],1)],d,.0004,mat)
def krater(p,r,rot,tief,i=0): return [fleck(np.asarray(p)+(-r*.05,r*.07),r*1.17,rot,.0330,i),fleck(p,r,tief,.0338,i)]
def zeichen(p,mat,sonne_,d=.052,r=.036):
    """Mond- oder Sonnenzeichen auf dem Sockel"""
    p=np.asarray(p,float)
    if sonne_: return [dreh([(-d,r*.56),(d,r*.56)],mat,T_(p[0],0,p[1])@RX,20)]+[flaeche('Strahl',[p+np.array([[math.cos(a+s_)*k,math.sin(a+s_)*k] for s_,k in((-.24,r*.74),(.24,r*.74),(0,r*1.25))])],d,.001,mat) for a in np.arange(8)*math.pi/4]
    a=np.linspace(-2.2,2.2,30); A=np.stack([-np.cos(a)*r*1.1,np.sin(a)*r*1.1],1); e=A[-1]; c=np.array((r*.42,0.)); w=math.atan2(e[1]-c[1],-(e[0]-c[0])); b_=np.linspace(w,-w,24); B=c+np.stack([-np.cos(b_),np.sin(b_)],1)*np.linalg.norm(e-c); return [flaeche('Mondzeichen',[p+(r*.2,0)+np.concatenate([A,B[1:-1]])],d,.001,mat)]
def halter(T,F,sw,L=.40):
    p=mitte_(F,.105,.52); M=T_(p[0],0,p[1]-.02)@RY(9); return p,M
def kern(T,g,sw,r=.190):
    O=[kugel((0,0,.50),r,g),ring_platte(r+.020,.020,.038,sw,(0,.50)),ring_platte(r+.026,.007,.030,T.br,(0,.50))]
    for i in range(16): k=i%2; O+=bewege([zacke((0,r+.018),(0,r+(.075 if k else .150)),.040 if k else .052,.020 if k else .026,sw if k else T.br)],T_(0,0,.50)@RY(i*22.5))
    return O
def basis(T): return schwarz(T),leucht('Glut',ROT),cloth_mat('Kraterrand','#ff6a4a','#d8302a','#8a1414',.4),cloth_mat('Krater','#6d1015','#430a10','#22050a',.4)
def blattm(T,F,sw,g,aus,rand=.030,innen_=.036,wa=.024):
    """Sichel mit silberner Schneide innen und Rand (aus) aussen, dazwischen Glut"""
    v,h=F; k=len(v)//2; iv,o1=schn(v,(.002,innen_*.8,innen_,innen_,innen_*.8,.002),.030,T.ka,v[k]+(v[k]-Z0)*.2); ih,o2=schn(h,(.002,wa*.8,wa,wa,wa*.8,.002),.030,aus,h[k]+(Z0-h[k])*.2); L=innen(np.concatenate([iv[8:-8],ih[8:-8]]),rand)
    return [flaeche('Blatt',[np.concatenate([iv,ih[1:-1]])],.030,.003,sw),o1,o2,flaeche('Glut',[L],.0320,.002,g)]
def stielm(T,F,sw,sonne_):
    p=mitte_(F,.13,.45); q=np.array([p,p]); O,e=w3.stiel(T,(q,q,q,q),T.ro,sw,.110,9,.40); return O+zeichen(p+(.004,.018),T.br,sonne_),e
def krater_auf(F,kr,kt): return [o for i,(t,f,r) in enumerate(((.285,.60,.034),(.365,.47,.019),(.445,.55,.043),(.535,.42,.020),(.585,.62,.028),(.675,.52,.023),(.755,.56,.013))) for o in krater(mitte_(F,t,f),r,kr,kt,i)]
def strahlen(F,mat,ts=(.20,.30,.41,.52,.63,.74,.85),ls=(.11,.16,.19,.20,.18,.15,.11),b=.056):
    O=[]
    for i,(t,l) in enumerate(zip(ts,ls)): p,n=an(F,t); O.append(zacke(p-n*.03,p+n*l+np.array([.0,.035]),b if i%len(mat)==0 else b*.8,.026,mat[i%len(mat)]))
    return O
TS,LS=(.17,.245,.325,.405,.485,.565,.645,.725,.805,.88),(.15,.10,.22,.12,.26,.13,.25,.12,.20,.08)
def haelfte(T,F,m,mond_,zacken): sw,g,kr,kt=m; O,e=stielm(T,F,sw,not mond_); O+=blattm(T,F,sw,g,T.ka if mond_ else T.br); O+=(krater_auf(F,kr,kt) if mond_ else [])+zacken; return O,e
def m1(T):
    m=basis(T); F=sichel(); O,e=haelfte(T,F,m,True,strahlen(F,(m[0],))); return w3.zwei(T,O,e,tief=.17)+kern(T,m[1],m[0])
def m2(T):
    """linke Klinge Mond (glatt, Krater, Silberrand), rechte Klinge Sonne (goldene Strahlen)"""
    m=basis(T); F=sichel(); A,e=haelfte(T,F,m,True,[]); B,e=haelfte(T,F,m,False,strahlen(F,(T.br,m[0]),TS,LS)); return zusammen(T,A,B,e)+kern(T,m[1],m[0])
def zusammen(T,A,B,e,tief=.17,dy=.034):
    B=bewege(B,T_(0,dy,0)@Matrix.Scale(-1,4,(1,0,0))); A=bewege(A,T_(0,-dy,0)); a,b=(e.x,-dy,e.z),(-e.x,dy,e.z)
    return A+B+[T.kette([a,(a[0]*.95,0,a[2]-tief*.62),(0,0,a[2]-tief),(b[0]*.95,0,b[2]-tief*.62),b],**KE3)]
W=[(m1,'Mond und Sonne','Zwei Monde halten die Sonne','#8a7060'),(m2,'Mondhand und Sonnenhand','Eine Klinge Mond, eine Klinge Sonne','#4a4468')]
if __name__=='__main__': zeige(W,int(sys.argv[1]),'gross' in sys.argv,'ms')
