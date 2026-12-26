"""Narben: 20 fuers Gesicht (Kopfhoehen, x>0 = seine linke Seite) und 20 fuer den Koerper (Meter, Ruhehaltung von vorn)."""
import numpy as np, math
import gesicht as G
from gesicht import Blatt, band, weich, anschwell, ell
AUGEN=('#07040c','#2b1048','#5d3494')                 # dunkellila, kurz vor schwarz
HELL_,RAND,ROT,TIEF='#f8d2ba','#7c362f','#b9604f','#4a1c1e'
KX0,KX1,KZ0,KZ1,KPX=-.72,.72,.90,1.72,1500; KW,KH=int((KX1-KX0)*KPX),int((KZ1-KZ0)*KPX)
class KBlatt(Blatt):
    def __init__(s): s.c=np.zeros((KH,KW,3),np.float32); s.a=np.zeros((KH,KW),np.float32)
    @staticmethod
    def maske(P,blur=0):
        cv2=G.cv2; P=np.asarray(P,float); q=np.stack([(P[:,0]-KX0)*KPX,(KZ1-P[:,1])*KPX],1); pad=int(blur*KPX*3)+4
        x0,y0=np.floor(q.min(0)).astype(int)-pad; x1,y1=np.ceil(q.max(0)).astype(int)+pad; x0,y0=max(0,x0),max(0,y0); x1,y1=min(KW,x1),min(KH,y1)
        if x1<=x0 or y1<=y0: return None
        m=np.zeros(((y1-y0)*2,(x1-x0)*2),np.uint8); cv2.fillPoly(m,[np.round((q-[x0,y0])*32).astype(np.int32)],255,cv2.LINE_AA,4); m=cv2.resize(m,(x1-x0,y1-y0),interpolation=cv2.INTER_AREA).astype(np.float32)/255
        if blur: m=cv2.GaussianBlur(m,(0,0),blur*KPX)
        return (slice(y0,y1),slice(x0,x1)),m
def rauh(n,a,seed,k=9): r=np.random.RandomState(seed); return np.interp(np.linspace(0,1,n),np.linspace(0,1,k),1+a*r.uniform(-1,1,k))
def normale(P): T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]+1e-9; return np.stack([-T[:,1],T[:,0]],1)
def schnitt(F,P,w,seed=1,spitz=(.22,.34),tief=1.,eckig=False):
    """verheilter Schnitt: roter Hof, dunkler Rand, helles Narbengewebe, Kerbe"""
    n=90; P=np.asarray(P,float); w=w*(1.32 if type(F) is Blatt else 1.)
    if eckig: d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; u=np.linspace(0,d[-1],n); C=np.stack([np.interp(u,d,P[:,i]) for i in(0,1)],1)
    else: C=weich(P,n)
    b=anschwell(n,*spitz,1.,.06)*rauh(n,.28,seed); N=normale(C); q=N if N[:,1].mean()<0 or abs(N[:,1].mean())<.2 and N[:,0].mean()>0 else -N
    F.strich(C,b*w*2.5,ROT,.42,blur=w*.32); F.strich(C,b*w*1.55,RAND,.96); F.strich(C-q*(b*w*.16)[:,None],b*w*.92,HELL_); F.strich(C[6:-8]+q[6:-8]*(b*w*.30)[6:-8,None],b[6:-8]*w*.24,TIEF,.75*tief); return C
def naht(F,P,w,n,lang=2.6,knoten=True):
    C=weich(P,120); N=normale(C)
    for i in np.linspace(9,110,n).astype(int): a,b=C[i]+N[i]*w*lang,C[i]-N[i]*w*lang; q=np.array([a,(a+b)/2,b]); F.strich(weich(q,12),anschwell(12,.3,.3,w*.62,.5),TIEF,.95); [F.poly(ell(*p,w*.52,w*.52,16),RAND) for p in((a,b) if knoten else ())]
def stern(F,c,r,seed=1,n=6):
    R=np.random.RandomState(seed); c=np.array(c,float); a=np.linspace(0,2*np.pi,26,endpoint=False); k=1+.22*R.uniform(-1,1,26); F.poly(c+np.stack([np.cos(a),np.sin(a)],1)*(r*1.5*k)[:,None],ROT,.45,r*.22); F.poly(c+np.stack([np.cos(a),np.sin(a)],1)*(r*k)[:,None],RAND); F.poly(c+np.stack([np.cos(a),np.sin(a)],1)*(r*.78*k)[:,None],HELL_)
    for i in range(n): w=2*np.pi*(i+R.uniform(-.25,.25))/n; d=np.array([math.cos(w),math.sin(w)]); F.strich(np.array([c+d*r*.18,c+d*r*.7,c+d*r*R.uniform(1.25,1.9)]),[r*.20,r*.20,r*.02],RAND,.95)
    F.poly(ell(*c,r*.22,r*.26,18),TIEF)
def brand(F,P,s,seed=1,dicht=1.):
    """Brandnarbe: unruhiger Fleck, glattes helles Gewebe mit feinen Falten; s = Koernung"""
    R=np.random.RandomState(seed); P=weich(np.concatenate([P,P[:1]]),140); N=normale(P); z=np.convolve(np.r_[R.uniform(-1,1,140)]*1.,np.ones(3)/3,'same'); K=P+N*(s*.75*z)[:,None]; F.poly(P+N*(s*1.0*z)[:,None]+(P-P.mean(0))*.05,ROT,.50,s*.35); F.poly(K,'#c9735c',1.); lo,hi=P.min(0),P.max(0); m=F.maske(K); cl=np.zeros(F.a.shape,np.float32); cl[m[0]]=m[1]; fl=(hi-lo).prod()/s**2
    zufall=lambda: np.array([R.uniform(lo[0],hi[0]),R.uniform(lo[1],hi[1])])
    def fleck(r,col,al): p=zufall(); a=np.linspace(0,2*np.pi,11,endpoint=False); q=p+np.stack([np.cos(a)*1.3,np.sin(a)*.8],1)*(r*R.uniform(.45,1.,11))[:,None]; F.poly(weich(np.concatenate([q,q[:1]]),30),col,al,0,cl)
    for i in range(int(fl*.55*dicht)): fleck(s*.75,'#a8503f',.55)
    for i in range(int(fl*.75*dicht)): fleck(s*.55,HELL_,.72)
    for i in range(int(fl*.55*dicht)):
        p=zufall(); w=R.uniform(0,6.3); q=[p]
        for _ in range(4): w+=R.uniform(-.8,.8); q.append(q[-1]+np.array([math.cos(w),math.sin(w)])*s*.62)
        F.strich(weich(q,20),anschwell(20,.4,.4,s*.13),TIEF,.62,cl)
    F.strich(np.concatenate([K,K[:1]]),s*.13,RAND,.85)
def baum(F,p,w,l,d,seed=1,t=0,tiefe=5):
    """Blitzfigur: verzweigt sich wie ein Farn"""
    R=np.random.RandomState(seed); p=np.array(p,float); q=[p]; n=5; ww=w
    for i in range(n): ww+=R.uniform(-.34,.34); q.append(q[-1]+np.array([math.cos(ww),math.sin(ww)])*l/n)
    C=weich(q,30); F.strich(C,np.linspace(d*1.9,d*1.2,30),ROT,.45,blur=d*.3); F.strich(C,np.linspace(d,d*.55,30),RAND); F.strich(C,np.linspace(d*.45,d*.2,30),HELL_)
    if t<tiefe:
        for i in range(1,n+1):
            for s in((-1,1) if i==n else (R.choice([-1,1]),)): baum(F,q[i],ww+s*R.uniform(.45,.95),l*R.uniform(.48,.66),d*.62,seed*7+i*3+s+t*31,t+1+(i<n),tiefe)
def riss(F,P,w,seed=1,aeste=5,l=.05):
    R=np.random.RandomState(seed); P=np.asarray(P,float); d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; u=np.linspace(0,d[-1],11); C=np.stack([np.interp(u,d,P[:,i]) for i in(0,1)],1); N=normale(C); C[1:-1]+=N[1:-1]*(R.uniform(-1,1,9)*w*2.2)[:,None]; schnitt(F,C,w,seed,(.12,.2),1,True)
    for i in R.choice(range(2,10),aeste,replace=False): s=R.choice([-1,1]); a=C[i]; T=N[i]*s+np.array([0,R.uniform(-.6,.6)]); T/=np.linalg.norm(T); k=l*R.uniform(.6,1.2); schnitt(F,[a,a+T*k*.5+N[i]*0+R.uniform(-1,1,2)*k*.13,a+T*k],w*.55,seed+i,(.05,.4),.6,True)
def sichel(F,c,r,dick,w,oeff=.62):
    """Mondsichel als Narbe; w = Richtung der offenen Seite in Grad"""
    a=np.linspace(-np.pi*oeff,np.pi*oeff,60)+math.radians(w+180); A=np.stack([np.cos(a),np.sin(a)],1)*r; t=np.linspace(0,1,60); b=dick*np.sin(np.pi*t)**.75; B=A*(1-b/r)[:,None]; c=np.array(c,float); K=np.concatenate([A,B[::-1]])+c; m=(A+B)/2+c; F.strich(m,b*1.7+dick*.1,ROT,.42,blur=dick*.16); F.strich(m,b*1.28+dick*.12,RAND); F.poly(K,HELL_); F.strich(((A*.35+B*.65)+c)[6:-6],b[6:-6]*.16,TIEF,.7)
def strahlen(F,c,r0,r1,n,w,von=0,bis=360,seed=1):
    R=np.random.RandomState(seed); c=np.array(c,float)
    for i in range(n): a=math.radians(von+(bis-von)*(i+.5)/n); d=np.array([math.cos(a),math.sin(a)]); schnitt(F,[c+d*r0,c+d*(r0+r1*(1 if i%2 else .66))*1.],w,seed+i,(.05,.55),.7)
def biss(F,c,r,von,bis,n,g,seed=1,rx=1.):
    """Zahnreihe: Dreiecke im Bogen"""
    R=np.random.RandomState(seed); c=np.array(c,float)
    for i in range(n): a=math.radians(von+(bis-von)*i/(n-1)); d=np.array([math.cos(a)*rx,math.sin(a)]); p=c+d*r; k=g*R.uniform(.75,1.2); t=np.array([-d[1],d[0]]); schnitt(F,[p+d*k*.9,p,p-d*k*1.1],k*.62,seed+i,(.35,.5))
def braue_weg(F,p,w,h,haut='#dca67c'): p=np.array(p,float); F.poly(np.array([p+[-w,-h],p+[w*.8,-h],p+[w,h],p+[-w*.7,h]]),haut)
B_=lambda F,x,z=.500,w=.013: braue_weg(F,(x,z),w,.036)
# ---------------------------------------------------------------- Gesicht: (Nr, Name, Zeichnung, Schneisen im Bart)
def auge_lang(F,x,oben=.600,unten=.300,w=.0135,s=1,dx=.02):
    B_(F,x+dx*.25); schnitt(F,[(x+dx,oben),(x+dx*.6,(oben+.47)/2),(x+dx*.12,.472)],w,s,(.4,.12)); schnitt(F,[(x-dx*.15,.394),(x-dx*.45,(unten+.394)/2),(x-dx,unten)],w,s+3,(.10,.45))
def g1(F): auge_lang(F,.146)
def g2(F): schnitt(F,[(-.215,.352),(-.10,.338),(0,.330),(.11,.342),(.222,.372)],.0135,2,(.18,.22))
def g3(F): B_(F,-.088,.482); schnitt(F,[(-.190,.610),(-.115,.520),(-.040,.420),(.020,.345),(.120,.300),(.200,.278)],.0150,3,(.18,.25))
def g4(F): schnitt(F,[(.105,.372),(.165,.335),(.232,.290)],.0135,4); schnitt(F,[(.222,.378),(.170,.330),(.118,.284)],.0135,5)
def g5(F):
    for i,(x,o,u) in enumerate(((.096,.590,.318),(.146,.612,.292),(.198,.588,.300))): auge_lang(F,x,o,u,.0112,5+i,.026)
def g6(F):
    for i,z in enumerate((.392,.350,.308)): schnitt(F,[(-.255,z+.028),(-.150,z+.004),(-.045,z-.018)] if i else [(-.262,z+.012),(-.18,z-.006),(-.055,z-.020)],.0115,6+i,(.12,.45))
def g7(F): B_(F,-.140); schnitt(F,[(-.150,.625),(-.108,.565),(-.146,.548),(-.118,.476)],.0125,7,(.25,.10),1,True); schnitt(F,[(-.150,.394),(-.122,.358),(-.166,.340),(-.140,.284)],.0135,8,(.08,.4),1,True)
def g8(F): riss(F,[(.012,.632),(-.006,.560),(.008,.500),(-.004,.430),(.010,.350)],.0115,8,6,.055)
def g9(F): brand(F,[(-.275,.585),(-.215,.600),(-.165,.570),(-.180,.528),(-.232,.500),(-.246,.452),(-.236,.405),(-.150,.388),(-.092,.362),(-.085,.318),(-.140,.285),(-.215,.290),(-.275,.330),(-.300,.420),(-.300,.520)],.020,9)
def g10(F): P=[(.075,.372),(.140,.352),(.200,.322),(.240,.275)]; schnitt(F,P,.0125,10); naht(F,P,.0060,6,3.4)
def g11(F): B_(F,.168,.506,.010); B_(F,.205,.500,.010); schnitt(F,[(.180,.560),(.166,.505),(.156,.468)],.0110,11); schnitt(F,[(.216,.548),(.204,.498),(.198,.462)],.0100,12); schnitt(F,[(.130,.370),(.205,.352)],.0110,13); schnitt(F,[(.140,.340),(.210,.324)],.0100,14)
def g12(F): schnitt(F,[(-.030,.262),(-.040,.205),(-.036,.150),(-.052,.090),(-.050,.030)],.0150,12,(.2,.2))
def g13(F): B_(F,.066,.480,.012); B_(F,.236,.510,.014); sichel(F,(.150,.440),.128,.024,20,.60)
def g14(F): B_(F,.066,.480,.012); B_(F,.236,.510,.014); sichel(F,(.150,.440),.128,.024,20,.60); strahlen(F,(-.148,.432),.092,.058,11,.0100,95,445-180+90,14)
def g15(F): auge_lang(F,.146,.585,.305,.0125,15,.012); auge_lang(F,-.146,.585,.305,.0125,16,-.012)
def g16(F):
    for i,x in enumerate((-.120,-.045,.030,.108)): schnitt(F,[(x+.020,.632),(x+.004,.590),(x-.012,.536)],.0125,16+i,(.2,.4))
def g17(F): schnitt(F,[(.052,.166),(.115,.196),(.185,.250),(.245,.330),(.268,.392)],.0165,17,(.14,.25)); naht(F,[(.080,.176),(.150,.220),(.215,.285),(.258,.370)],.0062,7,3.2)
def g18(F):
    c=np.array((.176,.356)); R=np.random.RandomState(18)
    for i,(a,l) in enumerate(((100,.10),(62,.15),(150,.12),(195,.13),(250,.07),(300,.10),(20,.10))): d=np.array([math.cos(math.radians(a)),math.sin(math.radians(a))]); schnitt(F,[c,c+d*l*.5+R.uniform(-.010,.010,2),c+d*l],.0105,18+i,(.04,.6),1,True)
    stern(F,c,.013,18,5)
def g19(F): schnitt(F,[(-.095,.408),(0,.345),(.100,.288)],.0135,19); schnitt(F,[(.098,.402),(.010,.350),(-.095,.292)],.0135,20)
def g20(F): g3(F); auge_lang(F,.172,.590,.312,.0120,21,.016); schnitt(F,[(.030,.625),(.055,.585),(.100,.556)],.0100,22); schnitt(F,[(-.250,.372),(-.190,.350),(-.130,.352)],.0105,23); stern(F,(-.150,.318),.011,24,5); schnitt(F,[(.040,.262),(.050,.200),(.046,.140),(.060,.070)],.0130,25)
GES=[(1,'Der Klassiker','Senkrecht übers Auge',g1,()),(2,'Quer über die Nase','Von Wange zu Wange',g2,()),(3,'Der lange Hieb','Schräg durchs ganze Gesicht',g3,()),(4,'Das Kreuz','X auf der Wange',g4,()),(5,'Drei Krallen','Übers Auge gerissen',g5,()),(6,'Krallen quer','Drei Risse auf der Wange',g6,()),(7,'Der Blitz','Zickzack übers Auge',g7,()),(8,'Der Riss','Mitten durch die Stirn',g8,()),(9,'Verbrannt','Brandnarbe an der Seite',g9,()),(10,'Zugenäht','Schnitt mit Naht',g10,()),
 (11,'Vier Kerben','Kurze Schnitte an Braue und Wange',g11,()),(12,'Durch die Lippe','Der Bart hat dort eine Lücke',g12,([(-.030,.262),(-.040,.205),(-.036,.150),(-.052,.090),(-.050,-.02)],)),(13,'Der Mond','Sichel ums Auge',g13,()),(14,'Mond und Sonne','Links Sichel, rechts Strahlen',g14,()),(15,'Beide Augen','Zwei gerade Schnitte',g15,()),(16,'Die Stirn','Vier Risse nebeneinander',g16,()),(17,'Mund bis Ohr','Tief, mit Naht, durch den Bart',g17,([(.052,.166),(.115,.196),(.185,.250),(.245,.330)],)),(18,'Zersplittert','Wie gesprungenes Glas',g18,()),(19,'Kreuz auf der Nase','X zwischen den Augen',g19,()),(20,'Voller Narben','Alles zusammen',g20,([(.040,.262),(.050,.200),(.046,.140),(.060,.070)],))]

def gitter(F):
    cv2=G.cv2; R=np.zeros((KH,KW),np.uint8)
    for i in range(-14,15): x=i*.05; u=int((x-KX0)*KPX); cv2.line(R,(u,0),(u,KH),255,5 if i%2==0 else 2)
    for i in range(0,17): z=.90+i*.05; v=int((KZ1-z)*KPX); cv2.line(R,(0,v),(KW,v),255,5 if i%2==0 else 2)
    for i in range(-7,8):
        for j in range(0,9): cv2.putText(R,f"{i}/{90+j*10}",(int((i*.1-KX0)*KPX)+8,int((KZ1-.9-j*.1)*KPX)-8),0,.62,255,2)
    F.a=R.astype(np.float32)/255; F.c[:]=(0,0,1)
ARM=lambda u,v=0.: np.array((-.30,1.57))+np.array((-.14,-.24))*u+np.array((.86,-.50))*v      # u 0 Schulter .. 1 Ellbogen, v quer (Meter)
def armschnitt(F,u,schr=.015,w=.0095,seed=1,l=.042): schnitt(F,[ARM(u+schr*4,-l),ARM(u,0),ARM(u-schr*4,l)],w,seed,(.2,.3))
def larm(F,u,w=.009,seed=1): m=lambda P: [(-p[0],p[1]) for p in P]; schnitt(F,m([ARM(u+.06,-.04),ARM(u,0),ARM(u-.06,.04)]),w,seed)
def k1(F): schnitt(F,[(.195,1.475),(.10,1.405),(-.02,1.290),(-.145,1.150)],.0165,1,(.12,.2))
def k2(F): schnitt(F,[(.185,1.465),(.06,1.375),(-.06,1.265),(-.150,1.165)],.0145,2,(.12,.2)); schnitt(F,[(-.190,1.440),(-.09,1.350),(.03,1.262),(.150,1.200)],.0145,3,(.12,.2))
def k3(F):
    for i,(x,z) in enumerate(((.075,1.452),(.125,1.440),(.172,1.412))): schnitt(F,[(x,z),(x-.045,z-.075),(x-.065,z-.155),(x-.072,z-.235)],.0125,3+i,(.12,.45))
def k4(F):
    for i,z in enumerate((1.345,1.300,1.255,1.210)): schnitt(F,[(-.152,z+.022-.004*i),(-.06,z+.004),(.04,z-.012),(.140,z-.040)],.0115,14+i,(.10,.40))
def k5(F): brand(F,[(-.205,1.475),(-.155,1.490),(-.095,1.465),(-.075,1.415),(-.100,1.380),(-.085,1.330),(-.115,1.285),(-.155,1.300),(-.170,1.350),(-.200,1.390)],.016,5); brand(F,[ARM(.12,-.05),ARM(.05,.0),ARM(.15,.045),ARM(.42,.050),ARM(.62,.03),ARM(.70,-.02),ARM(.45,-.05)],.016,6)
def k6(F): P=[(-.050,1.372),(-.058,1.300),(-.046,1.220),(-.054,1.135)]; schnitt(F,P,.0135,6,(.12,.15)); naht(F,P,.0056,10,3.8)
def k7(F): P=[(.035,1.372),(.095,1.398),(.150,1.445),(.200,1.500)]; schnitt(F,P,.0140,7,(.12,.15)); naht(F,P,.0056,8,3.8); Q=[(-.155,1.235),(-.095,1.215),(-.020,1.222)]; schnitt(F,Q,.0125,8,(.12,.15)); naht(F,Q,.0052,6,3.6); R=[ARM(.45,-.045),ARM(.38,0),ARM(.28,.045)]; schnitt(F,R,.0120,9); naht(F,R,.0050,5,3.4)
def k8(F):
    for i,(x,z,r) in enumerate(((-.150,1.425,.013),(-.085,1.345,.015),(-.120,1.255,.012),(-.030,1.275,.013),(-.065,1.180,.014),(.060,1.385,.012),(.130,1.420,.015),(.105,1.300,.013),(.010,1.165,.011),(.130,1.235,.012))): stern(F,(x,z),r,20+i)
    stern(F,ARM(.25,.01),.013,40); stern(F,ARM(.58,-.01),.012,41)
def k9(F): baum(F,(.195,1.490),math.radians(222),.155,.0085,5); baum(F,ARM(.02,.0),math.radians(238),.10,.0065,8,1)
def k10(F): sichel(F,(-.030,1.275),.105,.030,28,.66)
def k11(F): c=(-.040,1.270); sichel(F,c,.050,.0095,90,.985); strahlen(F,c,.063,.052,16,.0115,0,360,11)
def k12(F): sichel(F,(-.118,1.405),.062,.020,30,.66); c=(.105,1.420); sichel(F,c,.030,.0070,90,.985); strahlen(F,c,.039,.034,13,.0085,0,360,12); 
def k13(F): biss(F,(-.055,1.285),.115,118,242,8,.024,13,.85); biss(F,(-.045,1.285),.098,-62,58,7,.022,14,.85)
def k14(F):
    for i,u in enumerate((.10,.24,.36,.50,.62,.76)): armschnitt(F,u,(.016,-.006,.020,.012,-.010,.014)[i],.0110,30+i,.046)
    for i,u in enumerate((.55,.68,.80)): larm(F,u,.0105,40+i)
def k15(F):
    for i in range(4): z=1.350-.046*i; schnitt(F,[(-.168+.006*i,z+.020),(-.125,z),(-.080,z-.030)],.0110,50+i,(.15,.4)); schnitt(F,[(.165-.006*i,z+.020),(.125,z),(.085,z-.030)],.0110,60+i,(.15,.4))
def k16(F):
    c=np.array((-.055,1.300)); R=np.random.RandomState(4)
    for i,a in enumerate((18,62,104,150,196,232,275,322)): d=np.array([math.cos(math.radians(a)),math.sin(math.radians(a))]); l=(.17,.13,.12,.10,.11,.14,.15,.15)[i]; riss(F,[c,c+d*l*.5+R.uniform(-.012,.012,2),c+d*l],.0095,70+i,3,.036)
def k17(F):
    for i,(a,b) in enumerate((((-.18,1.44),(.12,1.34)),((-.17,1.39),(.15,1.30)),((-.16,1.30),(.15,1.38)),((-.16,1.25),(.14,1.18)),((-.13,1.36),(.02,1.13)),((.18,1.44),(.03,1.20)),((-.02,1.38),(-.14,1.16)))): a,b=np.array(a),np.array(b); m=(a+b)/2+np.array((.0,.014 if i%2 else -.014)); schnitt(F,[a,m,b],.0078,80+i,(.25,.35),.6)
    armschnitt(F,.3,.03,.0075,90); armschnitt(F,.5,.028,.0075,91)
def k18(F):
    c=np.array((-.060,1.255)); R=np.random.RandomState(18)
    for i in range(9): a=2*np.pi*(i+.3)/9; d=np.array([math.cos(a),math.sin(a)]); schnitt(F,[c+d*.018,c+d*.045+R.uniform(-.006,.006,2),c+d*R.uniform(.07,.105)],.0095,100+i,(.04,.6),1,True)
    stern(F,c,.031,18,8)
def k19(F):
    def kette(a,b,n,g):
        a,b=np.array(a),np.array(b); d=(b-a)/np.linalg.norm(b-a); q=np.array([-d[1],d[0]]); l=np.linalg.norm(b-a)/n
        for i in range(n):
            m=a+(b-a)*(i+.5)/n; t=np.linspace(0,2*np.pi,40); x,y=(l*.62,g) if i%2==0 else (l*.50,g*.30); E=m+np.outer(np.cos(t)*x,d)+np.outer(np.sin(t)*y,q); F.strich(E,.0115,ROT,.40,blur=.002); F.strich(E,.0072,RAND); F.strich(E,.0040,HELL_)
    kette((.19,1.395),(-.175,1.310),9,.015); kette((.155,1.235),(-.150,1.190),8,.015); kette(ARM(.33,-.055),ARM(.18,.055),3,.013)
def k20(F): k1(F); stern(F,(-.150,1.430),.013,21); stern(F,(.115,1.300),.013,22); schnitt(F,[(-.165,1.365),(-.110,1.350),(-.060,1.362)],.0105,23); schnitt(F,[(.180,1.402),(.120,1.375),(.070,1.392)],.0105,24); P=[(.050,1.255),(.085,1.215),(.120,1.190)]; schnitt(F,P,.0105,25); naht(F,P,.0046,5,3.4); schnitt(F,[(-.035,1.215),(.000,1.180),(.030,1.140)],.0100,26); schnitt(F,[(-.150,1.270),(-.110,1.255),(-.075,1.262)],.0095,27); armschnitt(F,.18,.016,.0105,28); armschnitt(F,.46,-.012,.0105,29); armschnitt(F,.68,.016,.0100,30); larm(F,.62,.010,31); larm(F,.78,.010,32); stern(F,ARM(.33,.015),.010,33)
KOE=[(1,'Der große Hieb','Von der Schulter bis zur Hüfte',k1),(2,'Das große X','Zwei Hiebe über Brust und Bauch',k2),(3,'Drei Krallen','Von der Brust nach unten',k3),(4,'Vier Krallen','Quer über den Bauch',k4),(5,'Verbrannt','Brandnarbe an Brust und Arm',k5),(6,'Zugenäht','Lange Naht am Bauch',k6),(7,'Drei Nähte','Brust, Bauch und Arm',k7),(8,'Durchstochen','Zwölf alte Stiche',k8),(9,'Vom Blitz getroffen','Verzweigt sich wie ein Ast',k9),(10,'Der Mond','Große Sichel',k10),
 (11,'Die Sonne','Kreis mit Strahlen',k11),(12,'Mond und Sonne','Auf jeder Brustseite eins',k12),(13,'Der Biss','Zähne vom Monster',k13),(14,'Zerschnittene Arme','Viele Hiebe an den Armen',k14),(15,'Die Rippen','Vier Schnitte auf jeder Seite',k15),(16,'Zersprungen','Risse wie im Stein',k16),(17,'Peitschenhiebe','Viele dünne Streifen',k17),(18,'Durchbohrt','Ein tiefes Loch mit Rissen',k18),(19,'Kettenabdruck','Eingebrannte Kette',k19),(20,'Voller Narben','Alles gemischt',k20),(99,'Gitter','',gitter)]
