"""IM MAUL, der Ablauf: eine einzige Fahrt. Alle Zeiten sind Filmsekunden (echte Uhr: Sonne schwarz bei 67.5); h() macht daraus Handlungszeit (Zeitlupe)."""
import k2_tanz as KT
from k2_tanz import *
from k2_kern import *
DF=74.4; MK=1.5; SCHWARZ=67.5
# ---------------------------------------------------------------- Uhr: Geschwindigkeit ueber die Filmzeit
RATE=Kanal([(0,1.),(20.40,1.),(20.52,.60),(21.15,.60),(21.30,1.),(24.66,1.),(24.78,.42),(25.05,.42),(25.25,1.),(27.84,1.),(27.92,.6),(28.15,.6),(28.4,1.),(41.9,1.),(41.98,.5),(42.15,.5),(42.35,1.),(60.55,1.),(60.7,.62),(61.35,.62),(61.5,1.),(66.9,1.),(67.02,.35),(67.30,.35),(67.45,1.),(DF,1.)])
_T=np.arange(int(DF*1000)+400)/1000.; _tau=np.concatenate([[0],np.cumsum(RATE(_T)[:-1,0])/1000.])
def h(T): return float(np.interp(T,_T,_tau))
def hv(T): return np.interp(T,_T,_tau)
def film(t): return float(np.interp(t,_tau,_T))
NB=int(round(DF*30)); F=hv(np.arange(NB)/30.); DAUER=h(DF)
# ---------------------------------------------------------------- Buehne
BRUNNEN=V(-1.7,-12.2,0); DORF_Y=-20.5; EBBE=V(10.06,46.95,-7.); KIND=V(1.1,-20.9,0)
def sst(x,a,b): t=max(0.,min(1.,(x-a)/(b-a))); return t*t*(3-2*t)
def duene(x,y): return 3.1*sst(-y,15.5,19.8)*(1-.25*sst(abs(x),18,40))
def becken(x,y): return -7.*sst(y,37.5,43.)
def boden(x,y): return duene(x,y)+becken(x,y)
# ---------------------------------------------------------------- Ungeheuer
HZ0=1.85
M_=dict(H=[(0,(0,7.8,HZ0)),(1.42,(0,7.8,HZ0)),(1.56,(0,7.75,HZ0-.12)),(2.4,(0,7.8,HZ0)),(19.9,(0,7.8,HZ0)),(20.45,(0,7.9,HZ0+.25)),(20.98,(0,7.7,HZ0-.1)),(21.25,(0,7.8,HZ0)),(21.7,(.2,10.6,5.2)),(22.25,(.1,11.8,8.2)),(22.60,(0,11.0,8.8)),(22.92,(0,3.5,2.15),'i'),(23.05,(.05,3.7,1.65)),(24.90,(0,3.7,1.62)),(25.02,(-.55,3.9,1.85)),(25.4,(-.25,3.8,1.7)),(26.5,(-.05,3.7,1.62)),(41.5,(0,3.7,1.62)),(41.90,(-1.7,7.6,2.9)),(42.03,(-.45,4.55,2.24),'i'),(42.14,(-.50,4.4,2.35)),(42.30,(.05,4.4,2.6)),(42.5,(.45,4.7,3.0)),(43.4,(1.2,6.0,4.2)),(44.6,(-.2,7.0,3.4)),(47.5,(-.6,6.2,2.6)),(52.5,(-1.4,5.4,2.4)),(54.6,(-1.2,5.6,2.4)),(57.0,(-.3,7.2,2.3)),(58.0,(0,7.7,HZ0)),(58.9,(0,7.9,HZ0+.25)),(60.2,(0,7.8,HZ0)),(61.3,(0,7.8,HZ0)),(61.42,(0,7.8,HZ0-.14)),(61.8,(0,7.8,HZ0)),(DF,(0,7.8,HZ0))],
 R=[(0,(-19,0,0)),(1.42,(-19.6,0,0)),(1.56,(-15.8,1.2,0)),(2.4,(-17.6,0,0)),(19.9,(-18,0,0)),(20.45,(-22,0,0)),(20.98,(-3,0,0),'i'),(21.25,(-5,0,0)),(21.7,(-14,3,4)),(22.25,(-8,-2,0)),(22.60,(20,0,0)),(22.92,(7,0,0),'i'),(23.05,(5,0,0)),(24.90,(5,0,0)),(25.02,(3,-9,7)),(25.4,(4,-3,3)),(26.5,(5,0,0)),(41.5,(5,0,0)),(41.90,(4,6,-12)),(42.03,(4.4,-2,5.5),'i'),(42.20,(4,-5,9)),(42.5,(3,-4,12)),(43.4,(-3,0,16)),(44.6,(4,0,16)),(47.5,(8,0,20)),(52.5,(9,0,21)),(54.6,(8,3,15)),(57.0,(2,0,2)),(58.0,(-8,0,0)),(58.9,(-27,0,0)),(60.2,(-26,0,0)),(61.3,(-25,0,0)),(63.5,(-22,0,0)),(66.3,(-14,0,0)),(DF,(-13,0,0))],
 J=[(0,19.5),(1.42,20.),(1.56,15.6),(2.4,17.8),(3.4,17.2),(6.,18.),(19.9,18.),(20.45,24.),(20.98,1.5,'i'),(21.25,5.),(21.7,14.),(22.05,34.),(22.60,36.),(22.92,5.,'i'),(23.05,8.),(24.90,7.),(25.04,20.),(25.5,9.),(41.5,7.),(41.92,14.),(42.5,10.),(43.4,26.),(44.6,12.),(52.5,9.),(57.0,12.),(58.0,14.),(58.9,32.),(60.2,30.),(61.3,27.),(63.5,23.),(64.5,20.5),(65.6,17.),(66.5,14.),(DF,13.)])
KM={k:Kanal([(h(q[0]),)+tuple(q[1:]) for q in v]) for k,v in M_.items()}
WOB=Kanal([(h(a),b) for a,b in((0,.12),(20.,.2),(21.5,.9),(22.9,.15),(24.9,.6),(26.,.18),(41.5,.2),(42.5,.9),(44,.7),(58,.5),(61.2,.14),(67.2,.10),(67.5,0.),(DF,0.))])
ZIT=Kanal([(h(a),b) for a,b in((0,1.),(1.5,1.6),(2.6,.9),(4.2,.35),(6,.25),(18.5,.25),(19.6,.8),(20.4,1.8),(21.,0.),(22.0,1.4),(22.5,.3),(23,0),(24.9,1.5),(25.6,.3),(27.5,.3),(28,1.),(29.5,.25),(41.2,.5),(42,0),(43.3,.9),(44.3,.1),(58.3,.2),(58.9,1.5),(60.2,.9),(61.5,.9),(64.5,1.2),(66.5,1.9),(67.3,.6),(67.5,0),(DF,0))])
def mon_teile(t):
    z=lambda k:KM[k](t)[0]; H_,R_,j=z('H'),z('R'),float(z('J')[0]); w=float(WOB(t)[0,0]); q=float(ZIT(t)[0,0]); at=(.22*w*math.sin(t*2.1),.16*w*math.sin(t*1.7+1),.28*w*math.sin(t*1.9+2)); return tuple(H_[i]+at[i] for i in range(3)),tuple(R_[i]+(.8*w*math.sin(t*1.3+i))+.28*q*math.sin(t*47+i*2)*(i<2) for i in range(3)),max(1.,j+.35*q*math.sin(t*39+1))
def mon(t):
    H_,R_,j=mon_teile(t); return T_(*H_)@Matrix.Rotation(rad(R_[2]),4,'Z')@Matrix.Rotation(rad(R_[0]),4,'X')@Matrix.Rotation(rad(R_[1]),4,'Y')@Matrix.Scale(MK,4)
def kiefer_an(M,j): o=max(0,(j-4)/27); return M@T_(0,.2*o,-.35*o)@Matrix.Rotation(rad(j),4,'X')
def kiefM(t): return kiefer_an(mon(t),mon_teile(t)[2])
def basis(t): return (.5,36.,-14.)
_Z=np.load(WD+'/m_maul.npz'); _X,_Y=_Z['X'],_Z['Y']
def karte(n,x,y):
    a=_Z[n]; i=np.clip((x-_X[0])/(_X[1]-_X[0]),0,len(_X)-1.001); j=np.clip((y-_Y[0])/(_Y[1]-_Y[0]),0,len(_Y)-1.001); i0,j0=int(i),int(j); u,v=i-i0,j-j0; q=a[j0:j0+2,i0:i0+2]; q=np.where(np.isnan(q),np.nanmean(q) if not np.isnan(q).all() else .5,q); return float((q[0,0]*(1-u)+q[0,1]*u)*(1-v)+(q[1,0]*(1-u)+q[1,1]*u)*v)
MO=(0.,-5.2)                                       # Standplatz auf der Zunge (Kieferraum)
def zunge(t,x,y): return kiefM(t)@V(x,y,karte('boden',x,y))
def gaumen(t,x,y): return mon(t)@V(x,y,karte('gaumen',x,y))
WUNDE=V(2.05,-5.0,1.08)                            # Wunde auf seiner linken Backe (Kopfraum, +x)
def wunde(t): return mon(t)@WUNDE
SCHNITT=V(2.04,-5.0,1.45)                          # Mitte des Schnitts auf der glatten Backe
def schnitt(t): return mon(t)@SCHNITT
def ziel(t):
    T=film(t)
    if T<20.6 or T>60.9: return kiefM(t)@V(0,-1.6,1.1)
    if 24.95<T<42: return wunde(t)
    return mon(t)@V(0,-3.2,1.6)
# ---------------------------------------------------------------- Ablauf mit Stand auf der Zunge, Haenden am Gaumen, beiden Haenden am Griff
class AblaufM(Ablauf):
    def __init__(s,*a,**k):
        super().__init__(*a,**k); t0,t1=h(TR),h(TE); i=np.flatnonzero((s.t>=t0)&(s.t<=t1)); u=(s.t[i]-t0)/(t1-t0); C=s.C; e=.05; w=(u-e*(1-np.exp(-u/e)))/(1-e*(1-math.exp(-1/e)))      # letzter Sprung: freier Flug ueber die Kante, waagrecht gleich schnell, senkrecht nur Schwerkraft
        for n,z in(('x',9.46),('y',46.0)): C[n][i,0]=C[n][i[0],0]+(z-C[n][i[0],0])*w
        z0,z1=3.026,boden(9.46,46.0)+.026; C['z'][i,0]=z0+(z1-z0)*u+9.81*(t1-t0)**2/2*u*(1-u)
    def wurzel(s,j):
        g=lambda n: float(s.C[n][j,0]); c=T_(0,0,1.); R=Matrix.Rotation(rad(g('yaw')),4,'Z')@Matrix.Rotation(rad(g('roll')),4,'Y')@Matrix.Rotation(rad(g('flip')),4,'X'); w=g('anker'); P=V(g('x'),g('y'),g('z'))
        if w>.001: P=P.lerp(zunge(s.t[j],*s.C['mo'][j][:2]),w)
        return T_(*P)@c@R@c.inverted()
    def rumpf(s,p,j):
        w=float(s.C['hoch'][j,0])
        if w>.001 and j not in s.dropd:      # so tief in die Knie, dass die Klingen genau zwischen Zunge und Gaumen passen
            t=s.t[j]; x,y=s.C['mo'][j][:2]; L=gaumen(t,x+.38,y).z-zunge(t,x,y).z; s.dropd[j]=max(.03,1.90-(L-1.44))
        if w>.001: a=s.C['drop'][j,0]; s.C['drop'][j,0]=a*(1-w)+s.dropd[j]*w; o=super().rumpf(p,j); s.C['drop'][j,0]=a; return o
        return super().rumpf(p,j)
    def beine(s,p,j,M):
        w=float(s.C['anker'][j,0])
        if w<=.001 or float(s.C['luft'][j,0])>.999: return super().beine(p,j,M)
        alt={q:s.fuss[q][j].copy() for q in 'lr'}; t=s.t[j]
        for q in 'lr':
            f=s.C['m'+q][j]; W=zunge(t,f[0],f[1]); W.z+=f[2]; a=s.fuss[q][j]; yw=float(s.C['yaw'][j,0]); n=np.array((W.x,W.y,W.z-s.boden(W.x,W.y)-.026,yw+float(s.C[f'f{q}y'][j,0]),0.)); s.fuss[q][j]=a*(1-w)+n*w if w<.999 else n
        super().beine(p,j,M)
        for q in 'lr': s.fuss[q][j]=alt[q]
    def griff_gaumen(s,q,j):
        """Griff und Achse in der Welt, wenn die Klinge gegen den Gaumen drueckt"""
        t=s.t[j]; sx=1 if q=='l' else -1; x,y=s.C['mo'][j][:2]; yw=rad(float(s.C['yaw'][j,0])); qx=sx*math.cos(yw); c=gaumen(t,x+qx*.40,y-.04); ax=V(qx*.07,-.10,1).normalized(); return c-ax*1.40+V(0,0,.03),ax
    def arm(s,p,q,o,ax,voll,pol=None):
        j=s.j_; w=float(s.C['hoch'][j,0])
        if w>.001: G,a=s.griff_gaumen(q,j); Mi=s.M_.inverted(); R=s.M_.to_3x3().normalized().transposed(); o=Vector(o).lerp(Mi@G,w); ax=(Vector(ax).normalized()*(1-w)+(R@a)*w).normalized()
        z=float(s.C['zwei'][j,0])
        if q=='r' and z>.001 and s.L_ is not None: G,a=s.L_; o=Vector(o).lerp(G-a*.215,z); ax=(Vector(ax).normalized()*(1-z)+a*z).normalized()
        e=float(s.C['greif'][j,0]) if q=='r' else 0.
        if e>.001: E=steckt(s); Mi=s.M_.inverted(); R=s.M_.to_3x3().normalized().transposed(); o=Vector(o).lerp(Mi@E.translation,e); ax=(Vector(ax).normalized()*(1-e)+(R@E.to_3x3().col[2])*e).normalized()
        g=super().arm(p,q,o,ax,voll,pol)
        if q=='l': s.L_=g
        if q=='r' and voll and float(s.C['frei'][j,0])>.5 and z<.5 and e<.6: p.curl('r',(26,34,26),(14,18,18))
        return g
    def pose(s,p,j,voll=True):
        s.j_=j; s.L_=None; s.M_=s.wurzel(j); M=s.M_; Tc,D=s.rumpf(p,j); s.beine(p,j,M); Tc,D=(lambda v,o=p.P['spine_03'],D=p.D['spine_03'],r=p.b['spine_03']['h']:o+D@(Vector(v)-r)),p.D['spine_03']; s.kopf(p,j,M); A={}
        for q in 'lr': o=Tc(s.C[q+'o'][j]); A[q]=s.arm(p,q,o,D@Vector(s.C[q+'a'][j]),voll,s.C[q+'e'][j])
        return M,D,A
    def rechne(s,p):
        super().rechne(p); j0,j1=int(h(73.5)*HZ),int(h(74.2)*HZ)
        for q in 'rl':
            n=s.N[q]; A=s.A[q]; w=V(0,-1,0)*-1. if (n[5]@np.array((0,1.,0)))>0 else V(0,-1,0); d=float(n[j1]@np.array(w))
            print('KLINGE',q,'dreht am Ende' if d<0 else 'passt',flush=True)
            if d<0:
                for j in range(int(h(72.72)*HZ),s.n): n[j]=np.array(Matrix.Rotation(math.pi*sst(film(s.t[j]),72.72,73.32),3,Vector(A[j]))@Vector(n[j]))
    dropd={}
Tanz.GRUND=dict(Tanz.GRUND,hoch=0.,zwei=0.,frei=0.,greif=0.,ml=(.20,-5.45,0),mr=(-.20,-4.95,0))
T=Tanz()
class Zeit:                                        # gleiche Befehle wie Tanz, aber in Filmzeit
    def s(s,t,*a,**k): T.s(h(t),*a,**k)
    def tritt(s,q,a,b,*r,**k): T.tritt(q,h(a),h(b),*r,**k)
    def mit(s,q,a,b,*r,**k): T.mit(q,h(a),h(b),*r,**k)
    def sprung(s,a,b,z0,z1,g=9.81): d=h(b)-h(a); T.sprung(h(a),h(b),z0,z1,g*d*d/8.)           # echter Wurfbogen: Hoehe folgt aus der Flugzeit
    def lauf(s,a,b,*r): T.lauf(h(a),h(b),*r)
Q=Zeit(); ab=lambda t,**k: Q.s(t,**k)
# ================================================================ 1: im Maul, stemmt die Kiefer auf (0 bis 20.4)
Q.s(0,x=0.,y=0.,yaw=180.,flip=0.,anker=1.,hoch=1.,mo=(0.,-5.2,0),ml=(-.20,-4.92,0),mr=(.20,-5.45,0),lean=3.,drop=.1,blick=0.,bhoch=-4.,bseit=0.,braue=1.,schlitz=.12,kx=.5,kz=-.05,kk=.72,glow=1.,re=(0,0,0),le=(0,0,0),fly=10.,fry=-14.,zu=0.)
Q.s(0,ro=(-.50,-.12,1.95),lo=(.50,-.12,1.95),ra=(0,0,1),la=(0,0,1),rn=(0,1,0),ln=(0,1,0))
Q.s(1.35,lean=3.,bhoch=-2.,byaw=0.,seit=0.); Q.s(1.60,lean=13.,bhoch=8.,seit=4.); Q.s(2.5,lean=6.,bhoch=-6.,seit=-2.); Q.s(4.,lean=5.,bhoch=-4.,seit=1.); Q.s(8.,lean=4.); Q.s(14.5,lean=5.,bhoch=-2.,bseit=0.); Q.s(16.2,bhoch=4.,bseit=0.); Q.s(17.0,bhoch=26.,bseit=14.); Q.s(18.2,bhoch=30.,bseit=-12.); Q.s(19.3,bhoch=14.,bseit=0.); Q.s(20.1,bhoch=2.,lean=7.)
Q.s(20.30,anker=1.,hoch=1.,lean=9.,luft=0.,flip=0.,mo=(0.,-5.2,0)); Q.s(20.42,hoch=0.,luft=0.); Q.s(20.46,anker=1.); Q.s(20.50,anker=0.,luft=1.)
P0=zunge(h(20.46),*MO); TL=21.62
Q.s(20.46,x=P0.x,y=P0.y); Q.s(TL,x=.0,y=-8.0); T.sprung(h(20.46),h(TL),P0.z-.026,0.,9.81*(h(TL)-h(20.46))**2/8)
Q.s(20.52,flip=0.,ro=(-.42,-.42,1.50),ra=(-.55,-.25,.80),lo=(.42,-.42,1.50),la=(.55,-.25,.80)); Q.s(20.75,fl=(.18,-.34,.50),fr=(-.18,-.20,.46),flp=24,frp=30,lean=16.,drop=.05,ro=(-.46,-.30,1.20),ra=(-.60,.45,.66),lo=(.46,-.30,1.20),la=(.60,.45,.66)); Q.s(21.25,fl=(.18,-.34,.50),fr=(-.18,-.20,.46)); Q.s(21.45,flip=-360.,fl=(.22,-.14,.10),fr=(-.22,.16,.12),flp=0,frp=10)
# ================================================================ 2: gelandet, rutscht, das Ungeheuer baeumt sich auf und beisst zu, er ist schon weg
Q.s(TL-.03,luft=1.); Q.s(TL+.04,luft=0.); Q.s(21.98,'x',x=.15,y=-9.7); Q.s(21.74,drop=.34,lean=32.,blick=1.,bhoch=0.); Q.s(22.1,drop=.22,lean=18.); Q.mit('l',TL-.04,21.98,.32,-.42,14); Q.mit('r',TL-.04,21.98,-.34,.44,-34); Q.s(21.75,WACHE); Q.s(22.45,WACHE,drop=.26,lean=20.)
Q.s(22.50,x=.15,y=-9.7,yaw=180.); Q.s(22.62,drop=.32,lean=26.,yaw=186.); Q.s(23.18,'s',x=6.1,y=-5.6); Q.s(23.05,yaw=252.); Q.s(23.45,yaw=262.,x=6.35,y=-5.0,drop=.30,lean=24.)
Q.tritt('l',21.98,22.60,.50,-10.1,186); Q.tritt('r',22.0,22.56,-.22,-9.25,150); Q.s(22.64,luft=0.); Q.s(22.72,luft=1.,fl=(.22,-.34,.34),fr=(-.18,.40,.44),flp=10,frp=50); Q.s(22.98,luft=1.); Q.s(23.08,luft=0.); Q.sprung(22.64,23.06,0,0); Q.s(22.85,drop=.08,lean=26.)
Q.mit('l',23.04,23.45,.28,-.46,10); Q.mit('r',23.04,23.45,-.26,.50,-36)
# ================================================================ 3: die Glut flammt auf, Sprunghieb auf die Backe (Treffer 24.90)
Q.s(23.6,lo=(.44,.16,1.02),la=(.50,.76,-.42),ln=(0,.2,1),ro=(-.36,-.36,1.24),ra=(-.55,-.30,.78)); Q.s(24.20,lo=(.46,.20,.96),la=(.50,.76,-.46),yaw=266.,byaw=26.,dreh=24.,drop=.42,lean=28.,x=6.35,y=-4.95,glow=3.)
Q.s(24.26,drop=.44); Q.s(24.36,drop=.04,luft=0.); Q.s(24.42,luft=1.); Q.sprung(24.36,25.52,0,0); Q.s(24.36,x=6.3,y=-4.9); Q.s(24.90,x=4.15,y=-4.05); Q.s(25.52,x=5.45,y=-4.55); Q.s(25.9,'x',x=6.05,y=-4.65)
KT.hieb(T,'l',h(24.90),'auf',1.15); Q.s(24.80,lean=0.,fl=(.20,-.30,.44),fr=(-.20,.34,.40),flp=18,frp=50); Q.s(25.30,lean=10.,fl=(.24,-.20,.14),fr=(-.24,.22,.16),flp=2,frp=16)
Q.s(25.48,luft=1.); Q.s(25.55,luft=0.); Q.s(25.64,drop=.34,lean=24.,yaw=270.); Q.mit('l',25.50,25.9,.30,-.38,12); Q.mit('r',25.50,25.9,-.30,.42,-34)
Q.s(25.75,WACHE,byaw=0.,dreh=0.); Q.s(26.3,WACHE,drop=.20,lean=13.,yaw=272.,x=6.05,y=-4.65); Q.s(27.5,drop=.17,lean=9.,blick=1.,glow=1.)
# der Strahl: er reisst die Mondklinge hoch
Q.s(27.86,ro=(-.30,-.46,1.20),ra=(-.45,-.45,.80)); Q.s(28.06,ro=(-.20,-.58,1.50),ra=(-.20,-.30,.94),rn=(0,1,.2),lean=-4.,drop=.20,seit=0.); Q.s(28.06,x=6.05,y=-4.65); Q.s(28.5,'o',x=6.52,y=-4.9); Q.s(28.5,lean=20.,drop=.28); Q.mit('l',27.95,28.55,.32,-.44,12); Q.mit('r',27.95,28.55,-.30,.48,-34)
Q.s(29.5,ro=(-.22,-.56,1.44),ra=(-.24,-.34,.91),lean=12.,drop=.18,lo=(.47,.10,1.0),la=(.30,.92,-.22),ln=(0,.3,1)); Q.s(35.0,lo=(.46,.06,1.0),la=(.34,.90,-.20),ln=(0,.3,1)); Q.s(30.6,ro=(-.36,-.50,1.16),ra=(-.55,-.40,.74),lean=5.,drop=.10,blick=.55,bhoch=-8.,bseit=-10.); Q.s(31.4,blick=1.,bhoch=0.,bseit=0.); Q.s(34.9,ro=(-.38,-.46,1.14),ra=(-.55,-.40,.74),lean=3.,drop=.08)
# ================================================================ 4: er hebt beide Klingen, sieht die Flut, haelt inne
Q.s(35.6,x=6.52,y=-4.9,yaw=272.); Q.s(36.35,x=7.0,y=-4.95); Q.tritt('r',35.75,36.10,7.52,-4.55,242); Q.tritt('l',36.10,36.42,6.52,-5.35,276)
Q.s(36.2,WACHE); Q.s(36.95,ro=(-.30,-.08,1.94),ra=(-.16,.50,.84),rn=(1,0,0),lo=(.30,-.08,1.94),la=(.16,.50,.84),ln=(-1,0,0),lean=-12.,drop=.14,kz=.1,glow=3.); Q.s(38.5,ro=(-.28,-.02,1.96),ra=(-.14,.60,.78),lo=(.28,-.02,1.96),la=(.14,.60,.78),lean=-15.,drop=.17)
Q.s(40.50,ro=(-.28,-.02,1.96),ra=(-.14,.60,.78),lo=(.28,-.02,1.96),la=(.14,.60,.78),lean=-16.,drop=.20,x=7.0,y=-4.95); Q.s(40.84,'i',ro=(-.24,-.52,1.72),ra=(-.06,-.60,.80),lo=(.24,-.52,1.72),la=(.06,-.60,.80)); Q.s(40.84,lean=14.,drop=.24,x=4.55,y=-4.45); Q.s(40.96,'x',ro=(-.24,-.50,1.74),ra=(-.06,-.58,.81),lo=(.24,-.50,1.74),la=(.06,-.58,.81)); Q.s(41.8,ro=(-.24,-.50,1.72),ra=(-.07,-.56,.83),lo=(.24,-.50,1.72),la=(.07,-.56,.83),lean=12.,drop=.22,x=4.55,y=-4.45,glow=.8)
Q.tritt('l',40.60,40.86,4.05,-4.8,272); Q.s(41.3,blick=1.,bhoch=0.)
# ================================================================ 5: der Schaedel trifft ihn, er fliegt, schlittert in die Knie, Blut
Q.s(41.98,zu=0.); Q.s(42.02,x=4.55,y=-4.45,yaw=272.,flip=-360.,luft=0.); Q.s(42.08,luft=1.); TF=43.16; Q.s(TF,x=7.3,y=-12.0); T.sprung(h(42.04),h(TF),.0,0.,9.81*(h(TF)-h(42.04))**2/8); Q.s(42.12,lean=-24.,seit=-12.,ro=(-.60,-.30,1.45),ra=(-.70,-.40,.55),lo=(.60,-.30,1.45),la=(.70,-.40,.55),fl=(.28,-.34,.22),fr=(-.26,-.10,.20),flp=-20,frp=-10,zu=.8); Q.s(42.45,lean=14.,fl=(.20,-.30,.52),fr=(-.20,-.10,.50),flp=24,frp=34,zu=0.); Q.s(42.95,lean=26.,fl=(.24,-.26,.16),fr=(-.24,.26,.14),flp=0,frp=24)
Q.s(42.16,yaw=268.,flip=-360.); Q.s(43.02,yaw=182.,flip=-720.)
Q.s(TF-.03,luft=1.); Q.s(TF+.04,luft=0.); Q.s(43.75,'x',x=7.0,y=-13.9); Q.s(43.28,drop=.42,lean=38.,ro=(-.60,-.02,1.10),ra=(-.72,.50,-.10),lo=(.42,-.34,.86),la=(.34,-.52,-.78)); Q.mit('l',TF-.04,43.75,.30,-.44,12); Q.mit('r',TF-.04,43.75,-.28,.50,-30)
Q.s(43.8,luft=0.,drop=.44,lean=30.); Q.s(44.15,luft=1.,fl=(.19,-.40,.108),fr=(-.17,.44,.135),flp=0,frp=58,fly=8.,fry=-8.,drop=.505,lean=34.,blick=0.,bhoch=-26.,bseit=0.,lo=(.44,-.36,.90),la=(.30,-.50,-.80),ro=(-.52,-.18,.86),ra=(-.66,-.34,.10),rn=(0,0,1),seit=0.)
Q.s(44.9,lean=37.,bhoch=-30.); Q.s(45.5,lean=31.,bhoch=-8.); Q.s(46.3,lean=24.,bhoch=4.,zu=0.); Q.s(47.4,lean=18.,bhoch=6.,bseit=0.)
# ================================================================ 6: zwei Klingen: die Glut schneidet, die Ebbe zieht
Q.s(47.3,lo=(.44,-.36,.90),la=(.30,-.50,-.80),ro=(-.52,-.18,.86),ra=(-.66,-.34,.10),rn=(0,0,1)); Q.s(48.2,lo=(.58,-.10,1.02),la=(.93,.05,.36),ln=(0,1,-.1),ro=(-.64,-.22,1.0),ra=(-.62,.0,.78),rn=(0,1,-.1),lean=10.); Q.s(49.0,bseit=0.,bhoch=2.); Q.s(49.5,bseit=50.,bhoch=6.,lo=(.58,-.16,1.16),la=(.90,.12,.42),glow=4.); Q.s(50.35,bseit=50.,bhoch=6.,glow=3.); Q.s(50.9,bseit=-26.,bhoch=6.,ro=(-.70,-.24,1.22),ra=(-.26,.10,.96),glow=1.2,lo=(.56,-.10,1.0),la=(.93,.10,.30),rn=(-.55,.84,-.1),ln=(-.3,.95,-.1)); Q.s(49.4,rn=(-.45,.89,-.1),ln=(-.3,.95,-.1)); Q.s(52.3,rn=(-.55,.84,-.1),ln=(-.2,1,-.1)); Q.s(52.1,bseit=-24.,bhoch=8.); Q.s(52.45,bseit=4.,bhoch=6.,lean=12.)
Q.s(52.5,drop=.505,luft=1.,lean=16.); Q.s(52.72,luft=0.,drop=.26,lean=22.,blick=.6,bseit=0.,bhoch=0.)
# ================================================================ 7: Anlauf, Drehung, Wurf (53.50)
WURF=53.52; GRIFF_=72.52; Q.s(52.6,x=7.0,y=-13.9,yaw=182.); Q.s(52.9,x=7.05,y=-13.0); Q.s(53.30,x=7.2,y=-10.3); Q.s(53.55,x=7.3,y=-9.3); Q.s(53.95,'x',x=7.35,y=-8.6)
Q.tritt('l',43.8,52.70,6.80,-13.35,182); Q.tritt('r',43.8,52.60,7.20,-14.35,160); Q.tritt('r',52.86,53.02,7.20,-12.4,176); Q.tritt('l',53.16,53.30,7.08,-10.8,150); Q.tritt('r',53.42,53.60,7.44,-9.3,190); Q.tritt('l',53.74,54.6,7.13,-8.25,176)
Q.s(52.95,yaw=182.,ro=(-.50,.10,1.10),ra=(-.55,.70,-.35),lo=(.48,-.20,1.06),la=(.60,.50,.10),drop=.12,lean=22.); Q.s(53.20,yaw=176.,byaw=-26.,dreh=-38.,ro=(-.60,.24,1.24),ra=(-.70,.66,.10),rn=(0,.2,1),lean=10.); Q.s(53.46,yaw=180.,byaw=6.,dreh=6.,ro=(-.50,-.34,1.56),ra=(-.45,-.70,.55)); Q.s(WURF,ro=(-.30,-.58,1.62),ra=(-.15,-.90,.42)); Q.s(53.60,byaw=22.,dreh=34.,ro=(-.06,-.62,1.40),ra=(.35,-.85,-.2),lean=24.,drop=.16); Q.s(53.9,byaw=20.,dreh=30.,ro=(.10,-.48,1.06),ra=(.45,-.60,-.6),lean=26.,drop=.20); Q.s(54.6,byaw=0.,dreh=0.,ro=(-.34,-.18,.98),ra=(-.1,-.5,-.85),lo=(.46,-.16,1.06),la=(.55,.40,.55),lean=8.,drop=.08)
Q.s(WURF-.001,frei=0.); Q.s(WURF+.001,frei=1.); Q.s(WURF,kx=.5,kk=.72); Q.s(54.1,kx=1.,kk=.62); Q.s(GRIFF_-.02,frei=1.); Q.s(GRIFF_,frei=0.)
# laeuft zurueck fuer den Anlauf (niemand sieht es, die Kamera ist bei der Klinge)
Q.s(55.0,x=7.35,y=-8.6,yaw=180.); Q.s(55.3,yaw=90.); Q.s(57.4,x=.3,y=-17.2); Q.s(57.3,yaw=20.); Q.s(57.8,yaw=180.); Q.lauf(55.1,57.5,.27,'r',.55,.10)
Q.s(58.9,x=.3,y=-17.0,blick=1.,drop=.18,lean=18.); Q.s(59.0,x=.3,y=-16.9); Q.s(59.5,x=.2,y=-14.6); Q.s(60.48,x=.02,y=-7.7); Q.lauf(58.95,60.35,.235,'l',.52,.09); Q.s(59.3,lean=24.,drop=.07,flip=-713.); Q.s(58.9,flip=-720.); Q.s(60.3,flip=-714.,lean=22.,drop=.10)
for k in range(8):
    t=58.95+.235*k; z=.13*(1 if k%2 else -1); Q.s(t,lo=(.46,.20-z,1.08),la=(.34,.80,-.55),ln=(0,.3,1),ro=(-.34,-.06+2.2*z,1.08+.5*max(0,-z)),ra=(.1,-.4,-.9),byaw=8*(1 if k%2 else -1))
# ================================================================ 8: springt hinein, beide Haende an die Glut, ein Schnitt (67.25)
TS=61.42; P1=zunge(h(TS),*MO); Q.tritt('r',60.34,60.50,.05,-7.75,180); Q.s(60.48,luft=0.); Q.s(60.56,luft=1.); Q.s(60.44,drop=.26,lean=26.); Q.s(60.52,drop=.02); T.sprung(h(60.48),h(TS),0,P1.z-.026,9.81*(h(TS)-h(60.48))**2/8); Q.s(TS,x=P1.x,y=P1.y,anker=0.); Q.s(TS+.02,anker=1.); Q.s(TS-.05,mo=(0.,-5.2,0)); Q.s(TS+.02,ml=(-.20,-4.90,0),mr=(.22,-5.50,0))
Q.s(60.8,flip=-710.,lean=6.,fl=(.18,-.46,.48),fr=(-.18,.26,.40),flp=10,frp=54,lo=(.42,-.16,1.66),la=(.30,.50,.80),ro=(-.50,-.20,1.40),ra=(-.5,-.3,.8),byaw=0.); Q.s(61.3,flip=-720.,lean=22.,fl=(.22,-.24,.14),fr=(-.22,.26,.16),flp=4,frp=20); Q.s(TS-.01,luft=1.); Q.s(TS+.05,luft=0.); Q.s(61.58,drop=.40,lean=32.,blick=0.,bhoch=6.); Q.s(62.2,drop=.16,lean=10.,bhoch=-2.)
Q.s(61.7,zwei=0.,lo=(.36,-.40,1.10),la=(.35,-.20,.90),ln=(0,1,-.1),ro=(-.40,-.34,1.10),ra=(0,-.2,1)); Q.s(62.5,zwei=1.,lo=(.33,-.26,1.34),la=(.40,.50,.77),ln=(-.3,1,0),glow=2.); Q.s(64.3,lo=(.33,-.25,1.38),la=(.36,.50,.79),lean=6.,glow=4.,kk=.72,bhoch=-2.); Q.s(65.3,lo=(.33,-.22,1.36),la=(.40,.58,.71),lean=9.,drop=.24,bhoch=-2.)
Q.s(66.3,lo=(.34,-.12,1.30),la=(.46,.78,.42),ln=(.3,.3,.8),dreh=26.,byaw=18.,lean=16.,drop=.40,glow=6.,kk=.8,bhoch=0.,bseit=6.); Q.s(67.0,lo=(.36,-.06,1.30),la=(.50,.82,.28),dreh=32.,byaw=22.,lean=18.,drop=.44); Q.s(67.17,lo=(.20,-.50,1.36),la=(.45,-.62,.64),dreh=4.,byaw=0.); Q.s(67.27,lo=(-.06,-.58,1.24),la=(-.60,-.78,.10),dreh=-22.,byaw=-18.); Q.s(67.40,lo=(-.26,-.42,1.12),la=(-.92,.05,-.30),dreh=-34.,byaw=-24.,drop=.30)
Q.s(67.45,anker=1.); Q.s(67.47,anker=0.)
# ================================================================ 9: bricht mit dem Meer aus dem Ruecken, landet unten bei der Mondklinge
Q.s(67.47,x=P1.x,y=P1.y,yaw=180.,luft=0.); TR=69.55; TE=71.55; Q.s(67.6,x=.5,y=20.,zwei=1.,dreh=0.,byaw=0.); Q.s(TR,x=.9,y=25.5); Q.s(TE,x=9.46,y=46.0); T.flug([(h(67.47),0.),(h(67.6),3.),(h(TR)-.02,3.)]); T.sprung(h(TR),h(TE),3.,-.0,9.81*(h(TE)-h(TR))**2/8)
Q.s(67.7,luft=1.,flip=-720.,yaw=150.); Q.s(TR,fl=(.18,.10,.24),fr=(-.18,.34,.40),flp=44,frp=54,lean=-6.,lo=(.26,-.20,1.86),la=(.20,.10,.97),ln=(0,1,0),yaw=150.,drop=.02); Q.s(70.5,fl=(.20,-.28,.46),fr=(-.20,.14,.48),flp=20,frp=46,lean=10.,lo=(.44,-.24,1.50),la=(.60,.30,.74),zwei=0.,ro=(-.56,-.20,1.44),ra=(-.5,-.4,.7),yaw=158.,blick=0.); Q.s(71.35,fl=(.22,-.18,.10),fr=(-.22,.22,.12),flp=0,frp=16,lean=20.)
Q.s(TE-.02,luft=1.); Q.s(TE+.05,luft=0.); Q.s(71.72,drop=.44,lean=36.,yaw=176.,lo=(.58,-.06,1.0),la=(.84,.20,-.28),ro=(-.44,-.30,.80),ra=(-.3,-.5,-.8)); Q.mit('l',TE-.04,72.0,.26,-.36,12); Q.mit('r',TE-.04,72.0,-.26,.40,-32); Q.s(72.0,'x',x=9.50,y=46.62); GRIFF=72.52
Q.s(72.38,drop=.16,lean=14.,lo=(.56,-.10,1.04),la=(.66,.20,.70),greif=0.,ro=(-.46,-.34,1.24),ra=(0.,-.1,-1.),yaw=180.,bhoch=2.,bseit=-14.); Q.s(GRIFF-.02,greif=1.); Q.s(GRIFF+.04,greif=1.); Q.s(GRIFF+.05,drop=.18,lean=16.); Q.s(72.85,greif=0.,ro=(-.50,-.46,1.46),ra=(-.72,-.30,-.20),rn=(0,1,0),lean=4.,drop=.06,bseit=0.); Q.s(73.12,ro=(-.56,-.30,1.72),ra=(-.55,-.10,.82),lo=(.56,-.28,1.70),la=(.50,-.10,.85),ln=(0,1,0),drop=.10,lean=-2.,bhoch=-10.)
Q.s(73.42,ro=(-.50,-.12,1.95),ra=(0,0,1),lo=(.50,-.12,1.95),la=(0,0,1),drop=.16,lean=4.,bhoch=-4.); Q.s(73.85,drop=.20,lean=6.,bhoch=-4.,ro=(-.50,-.12,1.94),lo=(.50,-.12,1.94),byaw=0.,dreh=0.); Q.s(DF,drop=.095,lean=3.,bhoch=-4.,bseit=0.,seit=0.,ro=(-.50,-.12,1.95),lo=(.50,-.12,1.95)); Q.s(DF+.3,drop=.095,lean=3.,bhoch=-4.,ro=(-.50,-.12,1.95),lo=(.50,-.12,1.95)); Q.tritt('r',72.62,72.90,9.28,46.25,166)
for a,k in((0,.5),(28.8,.5),(29.5,1.),(35.4,1.),(36.2,.5),(47.5,.5),(48.3,1.),(52.5,1.),(53.1,.5),(WURF,.5),(54.1,1.),(72.9,1.),(73.5,.5)): Q.s(a,kx=k)
# ---------------------------------------------------------------- die Mondklinge fliegt
W0=[None]
def ebbe_flug(A,t):
    """Lage der geworfenen Mondklinge (Welt): echter Wurf, dreht sich, steckt am Ende mit der Schneide im Boden"""
    t0,t1=h(WURF),h(56.26)
    if W0[0] is None: M=A.klinge_t('r',t0); W0[0]=(M.copy(),)
    M0=W0[0][0]; m=V(.30,0,.79); c0=M0@m; c1=EBBE+V(0,0,.42); d=t1-t0; u=min(max(t-t0,0),d); g=V(0,0,-9.81); v=(c1-c0)/d-g*d/2; c=c0+v*u+g*u*u/2
    E1=Matrix(((.20,-.98,0),(.0,.0,1.),(-.98,-.20,0))).transposed()   # x,y,z der Klinge am Ende: Griff schraeg nach oben, Schneide unten
    E=(Matrix.Rotation(rad(200),3,'Y')); N=Matrix(((0,1,0),(1,0,0),(0,0,-1))); R1=Matrix.Rotation(rad(90),3,'Z')@Matrix.Rotation(rad(162),3,'Y'); q0=M0.to_3x3().to_quaternion(); q1=R1.to_quaternion(); k=sst(u/d,0,.28); q=q0.slerp((Matrix.Rotation(rad(-360*4*(1-u/d)),3,'X')@R1).to_quaternion(),k) if u<d else q1
    if t>t1: n=t-t1; w=6*math.exp(-n*6)*math.sin(n*38); q=(Matrix.Rotation(rad(w),3,'X')).to_quaternion()@q1
    R=q.to_matrix(); return T_(*(c-R@m))@R.to_4x4()
_E=[None]; _R=[None]
def steckt(A):
    "Lage der im Boden steckenden Mondklinge"
    if _E[0] is None: R1=Matrix.Rotation(rad(90),3,'Z')@Matrix.Rotation(rad(162),3,'Y'); m=V(.30,0,.79); _E[0]=T_(*(EBBE+V(0,0,.42)-R1@m))@R1.to_4x4()
    return _E[0]
def ebbe(A,t):
    "Mondklinge, seit sie geworfen wurde: Flug, steckt, wird wieder gepackt"
    if t<h(GRIFF): return ebbe_flug(A,t)
    M=A.klinge_t('r',t)
    if _R[0] is None: a=A.klinge_t('r',h(GRIFF)).to_3x3().normalized().inverted()@steckt(A).to_3x3(); _R[0]=math.atan2(a[1][0],a[0][0])
    return M@Matrix.Rotation(_R[0]*(1-sst(film(t),GRIFF+.02,GRIFF+.50)),4,'Z')
def ebbe_ort(A,t): return ebbe(A,t)@V(.30,0,.79)
# ================================================================ Kamera: (Zeit, Ort, Blick, Brennweite, Rollen); Bezug w=Welt h=Held (geglaettet) o=Winkel um ihn (az,el,d) e=Mondklinge m=Kopf
SONNE=V(.10,-1,.25).normalized()
CAM=[(0,('o',172,-7,1.32),('h',.06,0,1.66),29,3),(1.45,('o',171,-5,1.38),('h',.04,0,1.64),29,2),(1.75,('o',166,-3,1.62),('h',0,0,1.5),27,-4),(2.7,('o',146,2,2.05),('h',0,-.5,1.5),24,-2),(3.7,('w',1.02,.55,4.5),('w',.3,-8,5.2),22,2),(4.5,('w',.35,-3.1,4.7),('w',-.4,-20,6.0),23,0),(5.4,('w',0,-6.0,5.0),('w',.6,-26,8.6),27,-1),(6.9,('w',-.2,-7.2,4.6),('w',2.0,-26,9.4),40,0),(7.7,('w',-.6,-7.6,4.2),('w',1.6,-26,8.4),38,0),(8.7,('w',-1.3,-8.6,3.1),('w',-1.7,-12.2,.7),27,2),(9.7,('w',-1.9,-10.1,2.7),('w',-1.7,-12.3,.2),25,-3),(10.6,('w',-.9,-11.4,2.6),('w',-.6,-19,3.6),24,0),(11.6,('w',-.1,-15.0,4.3),('w',-1.4,-21,4.7),25,2),(12.5,('w',.55,-18.2,4.35),('w',1.1,-20.9,4.05),32,0),(13.4,('w',1.62,-19.45,4.02),('w',1.1,-20.85,3.90),35,-2),(14.2,('w',3.1,-21.0,4.75),('w',.2,-17.0,3.9),26,3),(14.8,('w',1.7,-22.6,5.0),('w',.1,0,4.2),29,0),(15.35,('w',.7,-14.,4.2),('w',0,0,4.4),25,0),(15.9,('w',.25,-5.2,3.8),('w',0,1.5,5.0),21,0),(16.6,('w',.70,-1.9,3.2),('w',0,2.4,5.6),20,-4),(17.7,('w',1.02,.35,3.3),('w',-.5,2.6,5.55),21,5),(18.6,('w',.92,1.35,3.55),('w',-.1,.2,4.55),22,3),(19.3,('w',.98,.25,3.75),('h',0,.1,1.75),23,-2),(19.85,('w',.35,-2.7,3.9),('h',0,0,1.5),24,0),(20.5,('w',.5,-6.9,3.6),('h',0,0,1.3),24,0),(21.2,('w',1.9,-11.6,2.1),('h',0,1.5,1.2),22,-6),
 (21.75,('w',2.9,-13.4,1.3),('h',-.3,3.0,1.9),21,-3),(22.35,('w',2.0,-14.6,1.0),('h',0,5.0,3.6),20,4),(22.85,('w',.6,-14.4,1.7),('h',-.3,2.5,1.4),21,-3),(23.5,('w',7.5,-10.6,1.8),('h',-.6,1.0,1.6),24,2),(24.3,('w',9.4,-7.6,1.15),('h',-.6,.3,1.5),26,-2),(24.9,('w',8.6,-6.9,2.2),('h',-.9,.2,1.5),25,5),(25.7,('w',7.7,-7.3,2.7),('u',.6,0,0),26,-3),(26.9,('w',5.9,-6.0,3.2),('u',.2,0,0),31,0),(27.8,('w',8.3,-7.6,2.4),('u',1.4,-.3,-.5),26,2),(28.7,('w',7.4,-7.9,1.9),('h',-.75,.2,1.75),26,-4),(29.9,('o',-62,4,1.7),('h',0,0,1.62),34,0),(31.0,('o',-72,2,1.42),('h',.04,0,1.64),37,2),(31.7,('w',6.0,-6.4,2.8),('u',.2,0,0),29,0),(32.22,('u',.75,-.15,.05),('u',-1.4,.2,.0),22,0)]
CAM_S=[(32.22,('w',-4,-2,2.6),('w',6,8,2.0),22,0),(33.2,('w',-1,4,2.1),('w',7,18,3.2),21,4),(34.2,('w',1.8,9.5,1.9),('w',5,26,4.6),21,-3),(34.92,('w',4.2,14.0,2.4),('w',7,30,3.4),22,0)]      # das Meer im Ungeheuer (eigene Buehne, Nullpunkt MEER)
MEER=V(0,0,400.)
CAM2=[(34.92,('u',.9,-.2,.1),('h',0,0,1.55),30,0),(35.7,('w',4.3,-5.6,2.7),('h',0,0,1.6),30,0),(36.9,('w',4.5,-7.4,1.0),('h',-.1,0,1.85),25,4),(37.8,('w',4.9,-8.2,.9),('h',-.1,0,1.95),25,-3),(38.45,('w',4.6,-9.2,1.8),('w',3.5,-16,3.6),23,0),(38.95,('w',2.6,-10.4,3.0),('w',-.6,-24,7.5),22,-3),(39.9,('w',1.4,-12.4,3.1),('w',-1.2,-24,8.6),22,3),(40.32,('w',3.6,-11.0,2.5),('w',9.6,-11.5,3.0),22,0),(40.78,('w',6.9,-8.7,2.1),('w',5.0,-4.2,2.5),25,2),(41.5,('w',6.6,-8.3,2.0),('w',4.6,-4.3,2.6),29,-2),(42.05,('w',7.9,-10.6,1.7),('h',-.6,.6,1.3),27,4),(42.7,('w',9.4,-13.9,1.2),('h',0,0,1.0),26,-6),(43.3,('w',9.5,-15.2,.9),('h',0,0,.9),24,-2),(44.1,('w',8.4,-12.0,.75),('h',0,0,.95),25,2),(45.0,('o',165,-6,1.95),('h',.05,0,1.12),30,0),(46.2,('o',172,-8,1.62),('h',.02,0,1.18),31,-2),(47.3,('o',183,-5,1.75),('h',0,0,1.15),29,0),(48.4,('o',181,-3,2.25),('h',0,0,1.35),25,0),(49.6,('o',186,0,2.0),('h',-.30,0,1.45),26,2),(50.5,('o',182,-1,2.0),('h',-.06,0,1.42),26,0),(51.2,('o',172,1,2.0),('h',.30,0,1.45),26,-2),(52.2,('o',168,0,1.7),('h',.1,0,1.3),30,0),(52.8,('w',9.8,-11.6,1.5),('h',0,0,1.25),26,0),(53.3,('w',10.2,-12.6,1.5),('h',0,.3,1.4),24,3),(53.62,('w',8.7,-13.3,2.0),('e',0,0,0),23,0),(54.3,('e',.6,-4.6,1.0),('e',0,1.0,0),23,-5),(55.2,('e',1.2,-4.0,1.6),('e',0,2.2,-.5),22,5),(55.9,('e',1.9,-3.7,2.1),('e',0,.6,-.4),24,-4),(56.35,('w',12.2,43.9,-4.9),('w',10.,47,-6.3),25,2),(57.0,('w',12.8,47.6,-5.0),('w',8.5,43.,-3.5),24,0),(57.6,('w',10.5,49.0,-1.5),('w',3.,24,2.),23,0),(58.2,('w',6.0,32.,9.5),('w',0,4,7.),22,3),(58.8,('w',2.0,10.,13.5),('w',.2,-9,2.),22,0),(59.45,('w',.5,-5.4,8.2),('h',0,0,1.0),23,-2),(60.1,('w',.35,-3.0,4.9),('h',0,0,1.1),24,0),(60.75,('w',.45,.95,4.25),('h',0,0,1.3),23,2),(61.45,('o',174,3,2.35),('h',0,0,1.25),24,-4),(62.4,('o',168,-4,1.85),('h',0,0,1.55),27,0),(63.6,('o',186,-8,1.65),('h',0,0,1.6),28,3),(64.9,('o',180,-5,1.40),('h',0,0,1.5),30,0),(66.2,('o',171,-3,1.32),('h',-.16,0,1.26),32,-3),(67.1,('o',178,-3,1.75),('h',-.05,0,1.30),28,0),(67.33,('o',180,-2,2.1),('h',0,0,1.35),27,0)]
CAM3=[(67.33,('w',.5,36.5,10.0),('w',.2,6,4.2),25,0),(67.8,('w',.7,40.5,9.6),('w',.3,10,4.6),25,2),(68.5,('w',1.2,44.5,7.2),('w',.5,17,4.6),24,0),(69.3,('w',1.5,40.5,4.6),('w',.9,25,4.6),24,-3),(69.9,('w',1.5,37.2,3.7),('h',.15,0,1.1),28,-2),(70.45,('w',3.7,41.4,2.5),('h',.25,0,1.05),30,2),(70.95,('w',7.6,49.2,-2.4),('h',0,0,1.5),24,2),(71.35,('w',10.9,50.3,-5.3),('h',0,0,1.5),23,0),(71.7,('w',11.0,50.2,-5.75),('h',0,-.2,1.3),25,0),(72.5,('o',160,-6,2.5),('h',-.1,0,1.5),25,-2),(73.3,('o',168,-9,1.9),('h',.03,0,1.72),26,0),(DF,('o',172,-7,1.32),('h',.06,0,1.66),29,3)]
TEILE=((CAM,0.,32.22),(CAM_S,32.22,34.92),(CAM2,34.92,67.33),(CAM3,67.33,99.))
class KameraM:
    def __init__(s,A):
        s.A=A; W=np.zeros((A.n,3))
        for j in range(A.n): M=np.array(A.rig[j]); W[j]=(M@np.array((0,0,1.,1)))[:3]-np.array((0,0,1.))
        s.P=glatt(W,.07)
    def held(s,t): x=np.clip(t*HZ,0,s.A.n-1.001); j=int(x); return Vector(s.P[j]*(1-(x-j))+s.P[j+1]*(x-j))
    def ort(s,r,t,P,m):
        k=r[0]; v=r[1:]
        if k=='w': return V(*v)
        if k=='h': return P+V(*v)
        if k=='e': return ebbe_ort(s.A,t)+V(*v)
        if k=='u': return schnitt(t)+V(*v)
        a,e,d=rad(v[0]),rad(v[1]),v[2]; return P+V(0,0,m)+V(math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e))*d
    def film(s,Tf):
        for C,a,b in TEILE:
            if Tf<b: break
        t=h(Tf); P=s.held(t); i=max(0,min(len(C)-2,int(np.searchsorted([c[0] for c in C],Tf,side='right'))-1)); J=[k for k in(i-1,i,i+1,i+2) if 0<=k<len(C)]; Y=[]
        for k in J: c=C[k]; z=c[2][3] if c[2][0]=='h' else 1.5; Y.append((c[0],tuple(s.ort(c[1],t,P,z))+tuple(s.ort(c[2],t,P,0))+(c[3],c[4])))
        q=fahrt(Y,Tf,a); o,b_,li,ro=V(*q[:3]),V(*q[3:6]),q[6],q[7]; d=(b_-o).length; w=.010*min(3.,d); o=o+V(w*math.sin(Tf*1.9),w*math.sin(Tf*2.3+1),w*math.sin(Tf*1.6+2)); 
        if C is not CAM_S: o.z=max(o.z,boden(o.x,o.y)+.22)
        else: o+=MEER; b_+=MEER
        return o,b_,li,ro
    def __call__(s,t): return s.film(film(t))
def fahrt(Y,x,a):
    """Kurve durch die Stellungen: Catmull-Rom mit echten Zeitabstaenden, Steigung begrenzt (kein Ueberschwingen), am Rand ausrollend"""
    t=np.array([y[0] for y in Y]); v=np.array([y[1] for y in Y],float); n=len(t); k=int(np.clip(np.searchsorted(t,x,side='right')-1,0,n-2)); m=[]
    for q in(k,k+1):
        if 0<q<n-1:
            h0,h1=t[q]-t[q-1],t[q+1]-t[q]; d0,d1=(v[q]-v[q-1])/h0,(v[q+1]-v[q])/h1; z=(d0*h1+d1*h0)/(h0+h1); l=3*np.minimum(np.abs(d0),np.abs(d1))+.15*np.maximum(np.abs(d0),np.abs(d1)); m.append(np.clip(z,-l,l))
        elif q==0: m.append((v[1]-v[0])/(t[1]-t[0])*(0. if t[0]<=0 else .8))
        else: m.append((v[-1]-v[-2])/(t[-1]-t[-2])*.8)
    H=t[k+1]-t[k]; u=min(1.,max(0.,(x-t[k])/H)); return (2*u**3-3*u*u+1)*v[k]+(u**3-2*u*u+u)*H*m[0]+(-2*u**3+3*u*u)*v[k+1]+(u**3-u*u)*H*m[1]
PK='/dev/shm/m.pkl'
def ablauf(p,neu=False):
    import os; A=AblaufM(T,DAUER+.4,mon,boden); A.ziel=ziel
    if neu or not os.path.exists(PK) or any(os.path.getmtime(f)>os.path.getmtime(PK) for f in('m_tanz.py','k2_kern.py')): A.rechne(p); A.sichern(PK)
    else: A.laden(PK)
    return A
