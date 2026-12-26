"""Narben, zweiter Entwurf: fuenf Arten (TIEF, KLAR, TUSCHE, SONNE, MOND), je 20 fuer Gesicht und Koerper.
Gemalt ueber ein Abstandsfeld: s = Abstand/halbe Breite (Vorzeichen = Seite), u = Lage auf der Narbe 0..1"""
import numpy as np, math
from scipy.spatial import cKDTree
import gesicht as G
from gesicht import Blatt, weich, ell, rgb
from narben import KBlatt, KX0, KX1, KZ0, KZ1, KPX, KW, KH, normale, AUGEN, ARM, gitter
GL=[None]                                              # Leuchtbild (nur Sonne/Mond)
HAUT='#dca67c'
def neu(F): GL[0]=type(F)(); return GL[0]
def mass(F): return (KPX,KX0,KZ1,KW,KH) if isinstance(F,KBlatt) else (G.PX,G.X0,G.Z1,G.BW,G.BH)
def pfad(P,n=420,eckig=False):
    P=np.asarray(P,float)
    if not eckig: return weich(P,n)
    d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; u=np.linspace(0,d[-1],n); return np.stack([np.interp(u,d,P[:,i]) for i in(0,1)],1)
def zack(n,seed,k,a,scharf=True):
    """ausgefranste Kante: viele kleine und wenige grosse Kerben"""
    R=np.random.RandomState(seed); t=np.linspace(0,1,n); y=np.ones(n)
    for kk,aa in((k,a),(k*2.7,a*.55),(k*6,a*.28)): kk=int(max(4,kk)); y+=aa*np.interp(t,np.sort(np.r_[0,R.rand(kk-2),1]),R.uniform(-1,1,kk))
    return np.maximum(.12,y)
def form(n,a,b,p=.75): t=np.linspace(0,1,n); return np.clip(np.minimum(t/a,(1-t)/b),0,1)**p
def feld(F,C,w,rand):
    """-> Ausschnitt, s, u, Pixelbreite in s-Einheiten; w: halbe Breite je Punkt"""
    px,x0,z1,W,H=mass(F); m=max(w)*rand; a0,a1=int((C[:,0].min()-m-x0)*px),int((C[:,0].max()+m-x0)*px)+2; b0,b1=int((z1-C[:,1].max()-m)*px),int((z1-C[:,1].min()+m)*px)+2; a0,b0=max(0,a0),max(0,b0); a1,b1=min(W,a1),min(H,b1)
    if a1<=a0 or b1<=b0: return None
    X,Y=np.meshgrid((np.arange(a0,a1)+.5)/px+x0,z1-(np.arange(b0,b1)+.5)/px); d,i=cKDTree(C).query(np.stack([X.ravel(),Y.ravel()],1),distance_upper_bound=m*1.5); i=np.minimum(i,len(C)-1); N=normale(C); v=np.stack([X.ravel(),Y.ravel()],1)-C[i]; s=(v*N[i]).sum(1); s=np.sign(s+1e-12)*np.where(np.isfinite(d),d,9)
    f=X.shape; return (slice(b0,b1),slice(a0,a1)),s.reshape(f),i.reshape(f),1./px
def kante(x,a,b): t=np.clip((x-a)/(b-a+1e-9),0,1); return t*t*(3-2*t)
def lichtseite(C):
    """Seite (+1/-1), die unten/rechts liegt: bekommt den hellen Rand"""
    N=normale(C).mean(0); return 1 if N[1]*-.8+N[0]*.35>0 else -1
def misch(a,b,t): return a+(b-a)*t[...,None]
def falten(F,C,w,seed,n,col='#8a4636',al=.70,lang=(.9,1.8)):
    R=np.random.RandomState(seed+99); N=normale(C)
    for _ in range(n):
        i=int(R.uniform(.12,.88)*len(C)); q=R.choice([-1,1]); l=w[i]*R.uniform(*lang); T=np.gradient(C,axis=0)[i]; T/=np.linalg.norm(T)+1e-9; a=C[i]+N[i]*q*w[i]*.85; b=a+N[i]*q*l+T*l*R.uniform(-.55,.55); m=(a+b)/2+T*l*R.uniform(-.15,.15); F.strich(weich([a,m,b],14),w[i]*.42*np.linspace(1,.05,14),col,al)
def mass_w(F,w): return w
def tief(F,P,w,seed=1,sp=(.16,.22),eckig=False,fal=9,**_):
    """echte alte Wunde: eingesunken, dunkler Grund, Lichtkante unten, Falten zieht die Haut mit"""
    C=pfad(P,eckig=eckig); n=len(C); f=form(n,*sp); a=w*f*zack(n,seed,9,.34); b=w*f*zack(n,seed+1,11,.34); q=lichtseite(C); falten(F,C,w*f,seed,fal); r=feld(F,C,np.full(n,w*1.),4.2)
    if r is None: return
    R,s,i,p=r; s=s*q; br=np.where(s>0,b[i],a[i])+1e-6; z=np.abs(s)/br; aa=p*.8/br
    hof=np.clip(1-(z-1)/1.5,0,1)*(z>1)*(br>w*.10); F.auf(R,hof*.34,'#a85a44')
    li=(1-kante(z,1.42-aa,1.42+aa))*(s>0)*kante(z,.9,1.0)*(br>w*.12); F.auf(R,li*.95,'#f3c49b'); du=(1-kante(z,1.24-aa,1.24+aa))*(s<=0)*kante(z,.9,1.); F.auf(R,du*.9,'#9a4a3a')
    k=1-kante(z,1-aa,1+aa); x=np.clip((s/br+1)/2,0,1); col=np.where((x<.46)[...,None],rgb('#43161a'),np.where((x<.74)[...,None],rgb('#74302b'),rgb('#a65443'))); F.auf(R,k,col.astype(np.float32))
def klar(F,P,w,seed=1,sp=(.10,.30),eckig=True,**_):
    """Anime: eine scharfe dunkle Form, wenige Kerben, feine Lichtlinie"""
    C=pfad(P,eckig=eckig); n=len(C); f=form(n,*sp,1.); a=w*f*zack(n,seed,5,.22); b=w*f*zack(n,seed+1,6,.22); q=lichtseite(C); r=feld(F,C,np.full(n,w),3.)
    if r is None: return
    R,s,i,p=r; s=s*q; br=np.where(s>0,b[i],a[i])+1e-6; z=np.abs(s)/br; aa=p*.8/br; li=(1-kante(z,1.55-aa,1.55+aa))*(s>0)*(br>w*.10); F.auf(R,li,'#f7cfa9'); F.auf(R,1-kante(z,1-aa,1+aa),'#8d3f33'); F.auf(R,(1-kante(np.abs(s/br+.25),.30-aa,.30+aa))*(br>w*.25),'#4f1b1e')
def tusche(F,P,w,seed=1,sp=(.12,.25),eckig=False,n_=None,**_):
    """Manga: Tuschelinie mit Querstrichen"""
    C=pfad(P,eckig=eckig); n=len(C); f=form(n,*sp); R=np.random.RandomState(seed); N=normale(C); T=np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]+1e-9; L=np.linalg.norm(np.diff(C,axis=0),axis=1).sum(); k=n_ or max(4,int(L/(w*1.55))); F.strich(C,w*2.4*f,'#b9654d',.30)
    F.strich(C[::6]+N[::6]*(w*.10*R.uniform(-1,1,len(C[::6])))[:,None],(w*.62*f*zack(n,seed,12,.35))[::6],'#1a0b10')
    for j in range(k):
        u=(j+.5+R.uniform(-.28,.28))/k; i=int(np.clip(u,.04,.96)*(n-1)); 
        for q in(-1,1):
            if R.rand()<.14: continue
            l=w*R.uniform(.9,2.3)*(.45+.55*f[i]); a=C[i]+T[i]*w*R.uniform(-.2,.2); b=a+N[i]*q*l+T[i]*l*R.uniform(-.1,.35); F.strich(weich([a,(a+b)/2+T[i]*l*.06*q,b],12),w*.40*np.linspace(1,.05,12),'#1a0b10')
def _riss(F,P,w,seed,sp,innen,rand,hof,hofa,glut,dunkelrand=1.9):
    C=pfad(P,eckig=True); n=len(C); f=form(n,*sp,.8); a=w*f*zack(n,seed,10,.30); r=feld(F,C,np.full(n,w),6.)
    if r is None: return
    R,s,i,p=r; br=a[i]+1e-6; z=np.abs(s)/br; aa=p*.8/br; F.auf(R,np.clip(1-(z-1.2)/3.4,0,1)*(z>1.)*hofa*(br>w*.05),hof); F.auf(R,1-kante(z,dunkelrand-aa,dunkelrand+aa),rand); k=1-kante(z,1-aa,1+aa); x=np.clip(z,0,1); col=np.where((x<.34)[...,None],rgb(innen[0]),np.where((x<.70)[...,None],rgb(innen[1]),rgb(innen[2]))).astype(np.float32)
    if glut: F.auf(R,k,'#2a0d0e' if glut==1 else '#1a1430'); GL[0].auf(R,k,col)
    else: F.auf(R,k,col)
def sonne(F,P,w,seed=1,sp=(.10,.22),**_): _riss(F,P,w,seed,sp,('#ffc24a','#ff7d14','#d9340a'),'#33100f','#d4501f',.46,1)
def mond(F,P,w,seed=1,sp=(.10,.22),**_): _riss(F,P,w*1.05,seed,sp,('#06040c','#0a0714','#0f0a1c'),'#7a63b8','#6b3f5e',.20,0,1.22)
def silber(F,P,w,seed=1,sp=(.10,.22),**_): _riss(F,P,w,seed,sp,('#ffffff','#dfe6ff','#8f86d8'),'#241a44','#5a4a86',.46,2)
def netz(F,art,p,w,l,d,seed,t=0,tiefe=2,knick=.62,sp0=.10):
    """Riss wie in Stein: kantig, lange klare Aeste"""
    R=np.random.RandomState(seed); p=np.array(p,float); q=[p]; n=6; v=1
    for i in range(n): v=-v; ww=w+v*R.uniform(.12,knick); q.append(q[-1]+np.array([math.cos(ww),math.sin(ww)])*l/n*R.uniform(.7,1.35))
    if t<tiefe:
        ids=R.permutation(range(1,n))[:(3 if t==0 else 2)]; v=R.choice([-1,1])
        for i in ids: v=-v; netz(F,art,q[i],w+v*R.uniform(.55,.95),l*R.uniform(.42,.66),d*.58,seed*5+int(i)*7+t,t+1,tiefe,knick,.02)
    art(F,q,d,seed,(sp0 if t==0 else .015,.62))
def luecke(F,P,w): F.strich(weich(P,30),np.full(30,w),HAUT)             # Luecke in der Braue
# ------------------------------------------------ Gesicht
def auge(F,art,x,w,seed=1,q=1,oben=.628,unten=.262,**k):
    o=[(x+q*.040,oben),(x+q*.016,.560),(x+q*.010,.505),(x+q*.002,.458)]; u=[(x-q*.001,.402),(x-q*.014,.360),(x-q*.010,.315),(x-q*.022,unten)]; luecke(F,[(x+q*.016,.548),(x+q*.010,.505),(x+q*.006,.484)],w*2.6); art(F,o,w,seed,(.50,.26),**k); art(F,u,w*.92,seed+7,(.20,.50),**k)
def schraeg(F,art,w,seed=3,**k): P=[(-.205,.622),(-.128,.540),(-.052,.440),(.012,.362),(.100,.318),(.196,.262)]; luecke(F,[(-.150,.560),(-.100,.505),(-.062,.455)],w*3.0); art(F,P,w,seed,(.14,.20),**k)
def krallen(F,art,w,seed=5,**k):
    for i,(x,o,u) in enumerate(((.070,.590,.300),(.138,.632,.252),(.204,.615,.272))):
        luecke(F,[(x+.020,.545),(x+.010,.505),(x+.004,.474)],w*2.3); art(F,[(x+.050,o),(x+.024,(o+.474)/2),(x+.008,.474)],w*(.85,1.,.85)[i],seed+i,(.45,.22),**k); art(F,[(x-.006,.396),(x-.022,(u+.392)/2),(x-.044,u)],w*(.85,1.,.85)[i],seed+i+5,(.18,.50),**k)
def nase(F,art,w,seed=4,**k): art(F,[(-.222,.345),(-.130,.322),(-.040,.336),(.040,.330),(.135,.350),(.226,.392)],w,seed,(.20,.22),**k)
def a8(F,art,w,**k): luecke(F,[(.056,.225),(.050,.205),(.060,.160),(.046,.100),(.056,.010)],w*3.6); art(F,[(.058,.275),(.050,.215),(.060,.160),(.046,.100),(.056,.020)],w,8,(.22,.15),**k)
B8=([(.058,.275),(.050,.215),(.060,.160),(.046,.100),(.056,-.02)],)
def zwei(F,art,w,**k): art(F,[(.092,.366),(.160,.352),(.232,.312)],w,61,(.14,.40),**k); art(F,[(.110,.326),(.170,.306),(.224,.262)],w*.85,62,(.14,.40),**k); luecke(F,[(.188,.550),(.176,.505),(.168,.468)],w*2.4); art(F,[(.196,.560),(.180,.510),(.170,.470)],w*.8,63,(.3,.1),**k)
def stirn(F,art,w,**k): art(F,[(-.070,.640),(-.030,.585),(-.034,.545),(.014,.480),(.004,.430)],w,11,(.22,.30),**k); art(F,[(-.034,.548),(-.082,.520)],w*.6,12,(.08,.6),**k); art(F,[(.012,.482),(.050,.462)],w*.5,13,(.08,.6),**k)
def xwange(F,art,w,**k): art(F,[(-.110,.386),(-.160,.340),(-.228,.286)],w,12,(.14,.30),**k); art(F,[(-.228,.372),(-.172,.330),(-.112,.292)],w,13,(.14,.30),**k)
def g_sonnenauge(F): auge(F,sonne,.146,.0072,13); [netz(F,sonne,p,a,l,.0044,s,1,2) for p,a,l,s in (((.136,.345),3.6,.075,131),((.152,.560),.9,.070,132),((.140,.372),5.7,.085,133))]
def seite(F,art,q,seed,d=.0066):
    """drei lange Risse vom Auge weg: Stirn, Wange, Schlaefe"""
    M=lambda x,z: (q*x,z); W=lambda a: math.radians(a if q>0 else 180-a); luecke(F,[M(.172,.548),M(.162,.505),M(.152,.476)],.020)
    netz(F,art,M(.148,.458),W(74),.175,d,seed,knick=.42); netz(F,art,M(.142,.402),W(-96),.150,d,seed+1,knick=.42); netz(F,art,M(.236,.440),W(30),.080,d*.7,seed+2,1,knick=.42); netz(F,art,M(.205,.398),W(-58),.085,d*.66,seed+3,1,knick=.42)
def g_silber(F): auge(F,silber,-.146,.0076,19,-1,.625,.272)
def g_beide(F): seite(F,mond,-1,340); seite(F,sonne,1,350)
GES=[(1,'Tiefer Hieb übers Auge','Alte Wunde, richtig eingesunken',lambda F: auge(F,tief,.146,.0108),()),(2,'Tiefer Hieb schräg','Stirn, Nase, Wange',lambda F: schraeg(F,tief,.0125,fal=16),()),(3,'Tiefe Krallen','Drei Risse übers Auge',lambda F: krallen(F,tief,.0092,fal=5),()),(4,'Tief über die Nase','Von Wange zu Wange',lambda F: nase(F,tief,.0115,fal=15),()),
 (5,'Scharfer Schnitt übers Auge','Klare Anime-Form',lambda F: auge(F,klar,-.146,.0100,51,-1),()),(6,'Drei scharfe Schnitte','Braue und Wange',lambda F: zwei(F,klar,.0095),()),(7,'Scharfer Schnitt quer','Über die Nase',lambda F: nase(F,klar,.0088,seed=71),()),(8,'Durch Lippe und Bart','Dort wächst kein Bart',lambda F: a8(F,klar,.0115),B8),
 (9,'Tusche übers Auge','Schwarze Striche wie im Manga',lambda F: auge(F,tusche,.146,.0125,9),()),(10,'Tusche schräg','Durchs ganze Gesicht',lambda F: schraeg(F,tusche,.0125),()),(11,'Tusche auf der Stirn','Läuft bis zur Nase',lambda F: stirn(F,tusche,.0120),()),(12,'Tusche-Kreuz','Auf der Wange',lambda F: xwange(F,tusche,.0115),()),
 (13,'Sonnenriss übers Auge','Glüht von innen',g_sonnenauge,()),(14,'Halbes Gesicht Sonne','Glühende Risse',lambda F: seite(F,sonne,1,350),()),(15,'Glühende Krallen','Drei Risse übers Auge',lambda F: krallen(F,sonne,.0068),()),(16,'Glühende Stirn','Riss bis zur Nase',lambda F: stirn(F,sonne,.0075),()),
 (17,'Schwarzer Mondriss','Vom Auge nach unten',lambda F: (auge(F,mond,.146,.0078,17),netz(F,mond,(.136,.352),-2.45,.105,.0050,172,1),netz(F,mond,(.134,.325),-.55,.095,.0046,173,1),netz(F,mond,(.158,.562),2.2,.080,.0042,174,1)),()),(18,'Halbes Gesicht Mond','Schwarze Risse',lambda F: seite(F,mond,-1,340),()),(19,'Mondlicht übers Auge','Leuchtet silbern',g_silber,()),(20,'Mond und Sonne','Eine Seite schwarz, eine glüht',g_beide,())]
# ------------------------------------------------ Koerper
def k_hieb(F,art,w,seed=1,**k): art(F,[(.196,1.478),(.120,1.425),(.030,1.335),(-.050,1.262),(-.146,1.142)],w,seed,(.12,.18),**k)
def k_x(F,art,w,**k): k_hieb(F,art,w,2,**k); art(F,[(-.196,1.452),(-.115,1.385),(-.040,1.312),(.050,1.262),(.150,1.185)],w,3,(.12,.18),**k)
def k_krallen(F,art,w,**k):
    for i,(x,z,l) in enumerate(((.060,1.440,.86),(.108,1.462,1.),(.158,1.458,1.),(.196,1.430,.8))): art(F,[(x,z),(x-.036,z-.085*l),(x-.074,z-.165*l),(x-.090,z-.270*l)],w*(.85,1,1,.8)[i],30+i,(.12,.40),**k)
def arme(F,art,w,U=(.12,.34,.52,.74),seed=70,**k):
    for i,u in enumerate(U): t=(.05,-.05,.07,.02,-.06)[i%5]; art(F,[ARM(u+t,-.045),ARM(u+t*.2,.0),ARM(u-t,.045)],w*(1,.8,1,.85)[i%4],seed+i,(.18,.25),**k)
def k_alt(F,art,w,**k):
    k_hieb(F,art,w,4,**k); arme(F,art,w*.80,(.16,.44,.72),**k); art(F,[(-.180,1.425),(-.130,1.408),(-.078,1.420)],w*.75,41,(.2,.3),**k); art(F,[(-.150,1.352),(-.112,1.330),(-.080,1.296)],w*.7,42,(.2,.3),**k); art(F,[(.190,1.398),(.140,1.376),(.082,1.392)],w*.75,43,(.2,.3),**k); art(F,[(-.150,1.238),(-.118,1.262),(-.098,1.292)],w*.55,44,(.2,.3),**k); art(F,[(.010,1.222),(.028,1.180),(.018,1.138)],w*.7,45,(.2,.3),**k); art(F,[(.148,1.332),(.122,1.292),(.126,1.252)],w*.65,46,(.2,.3),**k)
def k_rippen(F,art,w,**k):
    for i in range(3): z=1.345-.056*i; art(F,[(-.172,z+.026),(-.128,z+.002),(-.076,z-.030)],w*(1,.85,.95)[i],50+i,(.15,.4),**k); art(F,[(.170,z+.026),(.132,z+.004),(.096,z-.022)],w*(.9,1,.8)[i],55+i,(.15,.4),**k)
    arme(F,art,w*.9,(.25,.60),**k)
def k_netz(F,art,c,d,l,seed,W): [netz(F,art,c,math.radians(a),l*(1 if i%2 else .78),d,seed+i,0) for i,a in enumerate(W)]
def k_schwarzarm(F): 
    for i,(u,v,a) in enumerate(((.0,.0,238),(.25,-.03,250),(.3,.03,225),(.62,.0,240))): netz(F,mond,ARM(u,v),math.radians(a),.13,.0062,180+i,0)
    netz(F,mond,(-.200,1.478),math.radians(-48),.17,.0068,186,0); netz(F,mond,(-.196,1.420),math.radians(-75),.17,.0062,187,0)
def k_beide(F): [netz(F,mond,p,math.radians(a),l,.0062,s,0) for p,a,l,s in (((-.196,1.480),-60,.19,201),((-.175,1.380),-70,.20,202),((-.060,1.330),-110,.17,203),(ARM(.05),240,.15,204),(ARM(.45,.01),236,.12,205))]; [netz(F,sonne,p,math.radians(a),l,.0060,s,0) for p,a,l,s in (((.200,1.482),-125,.19,211),((.178,1.390),-108,.20,212),((.040,1.330),-75,.17,213),((.150,1.260),-100,.12,214))]
KOE=[(1,'Tiefer Hieb','Von der Schulter bis zur Hüfte',lambda F: k_hieb(F,tief,.0098,fal=26)),(2,'Tiefes Kreuz','Zwei Hiebe über Brust und Bauch',lambda F: k_x(F,tief,.0090,fal=20)),(3,'Tiefe Krallen','Vier Risse vom Monster',lambda F: k_krallen(F,tief,.0078,fal=9)),(4,'Viele alte Wunden','Brust, Bauch und Arme',lambda F: k_alt(F,tief,.0086,fal=8)),
 (5,'Scharfer Hieb','Klare Anime-Form',lambda F: k_hieb(F,klar,.0076,5)),(6,'Scharfe Krallen','Vier Schnitte',lambda F: k_krallen(F,klar,.0064)),(7,'Rippen und Arm','Viele scharfe Schnitte',lambda F: k_rippen(F,klar,.0068)),(8,'Alles zerschnitten','Brust, Bauch und Arme',lambda F: k_alt(F,klar,.0070)),
 (9,'Tusche-Hieb','Schwarze Striche wie im Manga',lambda F: k_hieb(F,tusche,.0100,9)),(10,'Tusche-Kreuz','Über Brust und Bauch',lambda F: k_x(F,tusche,.0092)),(11,'Tusche-Krallen','Vier Risse',lambda F: k_krallen(F,tusche,.0076)),(12,'Tusche überall','Brust, Bauch und Arme',lambda F: k_alt(F,tusche,.0088)),
 (13,'Glühender Hieb','Wie ein Sonnenstrahl',lambda F: k_hieb(F,sonne,.0062,13)),(14,'Sonnenherz','Glühende Risse aus der Brust',lambda F: k_netz(F,sonne,(.085,1.400),.0058,.19,140,(-100,-150,-60,-190,20,-125,150))),(15,'Glühende Krallen','Vier Risse',lambda F: k_krallen(F,sonne,.0054)),(16,'Glühende Haut','Risse über Brust und Arm',lambda F: ([netz(F,sonne,p,math.radians(a),l,.0058,s,0) for p,a,l,s in ((ARM(.0),240,.16,161),(ARM(.3,.02),232,.14,162),((-.196,1.480),-50,.18,163),((-.170,1.400),-78,.20,164),((-.060,1.320),-95,.17,165))])),
 (17,'Mondherz','Schwarze Risse aus der Brust',lambda F: k_netz(F,mond,(.085,1.400),.0064,.19,170,(-100,-150,-60,-190,20,-125,150))),(18,'Schwarzer Arm','Zieht sich bis zur Brust',k_schwarzarm),(19,'Mondlicht-Hieb','Leuchtet silbern',lambda F: k_hieb(F,silber,.0064,19)),(20,'Mond und Sonne','Eine Seite schwarz, eine glüht',k_beide),(99,'Gitter','',gitter)]
# ------------------------------------------------ Alis Wahl: Gesicht 9 mit Stirnstrich, Koerper 4 mit Schwarz gemischt
def g_wahl(F,q=1,w=.0135):
    """Tusche: ein Strich quer ueber die ganze Stirn, einer ueber das Auge (q=1: sein linkes)"""
    luecke(F,[(q*.166,.548),(q*.158,.505),(q*.152,.484)],w*2.4)
    tusche(F,[(-q*.236,.570),(-q*.120,.601),(-q*.055,.604),(q*.060,.634),(q*.128,.638),(q*.232,.668)],w*1.12,23,(.10,.10))
    tusche(F,[(q*.178,.592),(q*.163,.535),(q*.155,.498),(q*.149,.458)],w,9,(.40,.20)); tusche(F,[(q*.146,.402),(q*.132,.360),(q*.136,.315),(q*.122,.258)],w*.95,16,(.16,.50))
def beides(F,P,w,seed=1,sp=(.12,.18),fal=9,k=3,kern=(.16,.80),**_):
    """tiefe Wunde, die innen schwarz wird; aus dem Rand wachsen schwarze Risse"""
    C=pfad(P); n=len(C); R=np.random.RandomState(seed*7+3); T=np.gradient(C,axis=0); v=R.choice([-1,1])
    for j in range(k):
        u=(j+.55+R.uniform(-.2,.2))/k; i=int(np.clip(u,.10,.90)*(n-1)); v=-v; a=math.atan2(T[i,1],T[i,0])+v*R.uniform(.75,1.25); netz(F,mond,C[i],a,w*R.uniform(6.5,10.5),w*.50,seed*31+j*5,1,2,.55,.02)
    tief(F,P,w,seed,sp,fal=fal); a,b=[int(x*(n-1)) for x in kern]; mond(F,C[a:b:18],w*.50,seed+5,(.22,.30))
def k_wahl(F,art1,art2,w=.0092,arm=True):
    """alle Wunden aus Nummer 4, ein Teil davon in der zweiten Art"""
    W=[([(.196,1.478),(.120,1.425),(.030,1.335),(-.050,1.262),(-.146,1.142)],1.,4,(.12,.18),1,dict(fal=24,k=6)),([(-.180,1.425),(-.130,1.408),(-.078,1.420)],.75,41,(.2,.3),0,{}),([(-.150,1.352),(-.112,1.330),(-.080,1.296)],.7,42,(.2,.3),1,dict(k=2)),([(.190,1.398),(.140,1.376),(.082,1.392)],.7,43,(.2,.3),0,{}),([(-.150,1.262),(-.122,1.288),(-.084,1.300)],.6,44,(.2,.3),0,{}),([(.150,1.330),(.140,1.290),(.146,1.250)],.65,45,(.2,.3),1,dict(k=2)),([(.012,1.236),(.030,1.200),(.022,1.160)],.65,46,(.2,.3),0,{})]
    W=[q for q in W if q[2] not in(41,43)]              # Wunsch: die zwei Querschnitte unter der Brust sind weg
    for P,g,sd,sp,zwei_,x in W: (art2 if zwei_ else art1)(F,P,w*g,sd,sp,**({'fal':9,**x}))
    if arm:
        for i,u in enumerate((.16,.44,.72)): t=(.05,-.05,.07)[i]; (art2 if i!=1 else art1)(F,[ARM(u+t,-.045),ARM(u+t*.2,.0),ARM(u-t,.045)],w*.80*(1,.8,1)[i],70+i,(.18,.25),fal=9,k=2)
GES+=[(21,'Deine 9','Stirn und linkes Auge',lambda F: g_wahl(F,1),()),(22,'Deine 9','Stirn und anderes Auge',lambda F: g_wahl(F,-1),())]
KOE+=[(21,'Schwarz aus den Wunden','Risse wachsen heraus',lambda F: k_wahl(F,tief,beides)),(22,'Halb Wunde, halb Tusche','Schwarze Striche dazwischen',lambda F: k_wahl(F,tief,lambda F,P,w,sd,sp,**k: tusche(F,P,w*1.12,sd,sp))),(23,'Wunden und schwarzer Arm','Arm und Schulter schwarz',lambda F: (k_schwarzarm(F),k_wahl(F,tief,tief,arm=False)))]
def kratzer(F,P,w,seed=1,sp=(.2,.3),**_):
    """schwarzer Kratzer ohne Naht: spitz auslaufender Strich, daneben ein kurzer duenner"""
    C=pfad(P); n=len(C); f=form(n,*sp); N=normale(C); R=np.random.RandomState(seed+50); F.strich(C,w*2.3*f,'#b9654d',.28); F.strich(C[::6],(w*.86*f*zack(n,seed,9,.30))[::6],'#1a0b10')
    q=R.choice([-1,1]); a,b=(int(x*n) for x in((.10,.52) if R.rand()<.5 else (.46,.90))); m=b-a; F.strich((C[a:b]+N[a:b]*q*w*1.45)[::6],(w*.34*form(m,.4,.5))[::6],'#1a0b10')
def k_ende(F):
    """Wahl des Nutzers: langer Strich genaeht, alle anderen Kratzer schwarz ohne Naht"""
    def lang_oder_kurz(F,P,w,sd,sp,**_): (tusche(F,P,w*1.12,sd,sp) if len(P)==5 else kratzer(F,P,w*1.05,sd,sp))
    k_wahl(F,lang_oder_kurz,lang_oder_kurz)
KOE+=[(24,'Deine Wahl','lange Naht, schwarze Kratzer',k_ende)]
