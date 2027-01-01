"""Haare aus grossen, spitz zulaufenden Straehnen. Jede Straehne waechst schrittweise ueber den Schaedel (faellt, weht, steht ab)."""
from kopf import *
from mathutils import Matrix
import random
def vv(*a): return Vector(a)
class Frisur:
    def __init__(s,S,seed=1): s.S=S; s.r=random.Random(seed); s.V=[]; s.F=[]; s.A=[]; s.T=[]; s.K=[]; s.n=0; s.kn=0
    def tang(s,az,el):
        p,n=s.S.at(az,el); up=Vector((0,0,1)); dn=-(up-n*up.dot(n)); dn=dn.normalized() if dn.length>.05 else Vector((0,1,0)); se=n.cross(dn).normalized(); return p,n,dn,se
    def str(s,az,el,d,L,W,g=(0,0,-1.0),flach=.42,auf=.012,ab=.02,seg=12,krumm=0.0,tip=2.0,jit=.10,zacken=1,wurzel=.62,ton=0.0,dreh=0.0,bauch=.33,_neben=False,gzeit=1.0,kleb=0.0,nur=False):
        """az/el Wurzel; d: (Normale,abwaerts,seitlich) oder Vector; g: Zug (Schwerkraft/Wind) je Kopfhoehe; auf: Abstand am Ansatz, ab: Abstand an der Spitze"""
        r=s.r; p,n,dn,se=s.tang(az,el); j=lambda k=jit: r.uniform(-k,k)
        D=(n*d[0]+dn*d[1]+se*d[2]) if not isinstance(d,Vector) else d.copy(); D=(D.normalized()+vv(j(),j(),j())).normalized(); L*=r.uniform(.93,1.08); W*=r.uniform(.92,1.08); G=Vector(g); ds=L/seg; pts=[p+n*(auf*.3)]; nn=[n]; q=pts[0]; kr=krumm+j(.3)*jit*3
        for i in range(1,seg+1):
            t=i/seg; D=(D+G*ds*(t**(gzeit-1) if gzeit!=1 else 1)*2.2+D.cross(nn[-1])*kr*ds*4).normalized(); q=q+D*ds; q2=s.S.raus(q,auf+(ab-auf)*t); 
            if t<kleb: c0,n0,_,_=s.S.b.find_nearest(q2); z0=c0+n0*(auf+(ab-auf)*t); q2=q2.lerp(z0,min(1,(1-t/kleb)*3))
            if (q2-q).length>1e-6: D=((q2-pts[-1]).normalized()*.6+D*.4).normalized()
            q=q2; pts.append(q); c,m,_,_=s.S.b.find_nearest(q); m=(nn[-1]*.72+m*.28); m=(m-D*m.dot(D)); nn.append(m.normalized() if m.length>.05 else nn[-1])
        if nur: return pts,nn
        s.roh(pts,nn,W,flach,tip,wurzel,ton,dreh,bauch,L=L)
        if zacken and not _neben:   # Nebenspitzen machen die Straehne lebendig
            for z in range(zacken):
                q=(-1)**(z+s.n)*r.uniform(.7,1.15); dd=(d[0],d[1],d[2]+q*.24) if not isinstance(d,Vector) else d+se*q*.20
                s.str(az+q*W*26/max(.35,math.cos(math.radians(min(80,abs(el))))),el,dd,L*r.uniform(.62,.86),W*.62,g,flach,auf*.8,ab,max(8,seg-2),krumm,tip,jit,0,wurzel,ton,dreh,bauch,True,gzeit,kleb)
        return pts,nn
    def roh(s,pts,nn,W,flach=.4,tip=2.0,wurzel=.62,ton=0.0,dreh=0.0,bauch=.33,L=None,zacken=0):
        r=s.r; seg=len(pts)-1; L=L or sum((b-a).length for a,b in zip(pts,pts[1:])); k=8; ph=r.uniform(0,6.28); o=len(s.V)
        for i in range(seg+1):
            t=i/seg; tan=(pts[min(i+1,seg)]-pts[max(i-1,0)]).normalized(); m=nn[i]-tan*nn[i].dot(tan); m.normalize(); w=tan.cross(m)
            if dreh: R=Matrix.Rotation(dreh*t,3,tan); w=R@w; m=R@m
            pr=(wurzel+(1-wurzel)*math.sin(min(1,t/bauch)*math.pi/2))*max(0,1-max(0,(t-.12)/.88)**tip)*(1+s.kn*math.sin(i*2.2+ph)); wd=max(W*pr,.0006)
            for a in range(k):
                an=2*math.pi*a/k; ca,sa=math.cos(an),math.sin(an); h=(abs(sa)**1.25*math.copysign(1,sa)); s.V.append(pts[i]+w*(wd*.5*ca)+m*(wd*.5*flach*h*(1.25 if sa>0 else .55))); s.A.append((t,ph,L)); s.T.append(ton); s.K.append(min(1,wd/.045))
        for i in range(seg):
            for a in range(k): b=(a+1)%k; s.F.append((o+i*k+a,o+i*k+b,o+(i+1)*k+b,o+(i+1)*k+a))
        s.F.append(tuple(o+a for a in range(k-1,-1,-1))); s.F.append(tuple(o+seg*k+a for a in range(k))); s.n+=1
    def ring(s,K,R,r):
        """Band um den Zopf: eine dicke, kurze Schlinge (dunkler Ton)"""
        p,n=s.S.at(*K); c=p+n*.055; u=n.orthogonal().normalized(); v=n.cross(u); pts=[c+(u*math.cos(a)+v*math.sin(a))*R for a in [2*math.pi*i/20 for i in range(21)]]; s.roh(pts,[(q-c).normalized() for q in pts],r*2.2,.5,60,1.0,ton=1.0,bauch=.01)
    def reihe(s,el,a0,a1,n,d,L,W,g=(0,0,-1.0),**k):
        for i in range(n):
            f=(i+.5)/n if n>1 else .5; az=a0+(a1-a0)*f+s.r.uniform(-1.5,1.5); u=(2*f-1); D=d(az,u) if callable(d) else d; Lg=L(az,u) if callable(L) else L; gg=g(az,u) if callable(g) else g; s.str(az,el+s.r.uniform(-2,2),D,Lg,W(az,u) if callable(W) else W,gg,**k)
    def welt(s): return welt(np.array([tuple(v) for v in s.V])),s.F,[(t,ph,L*HOCH) for t,ph,L in s.A]
sn=lambda a: math.sin(math.radians(a)); cs=lambda a: math.cos(math.radians(a))
# Haaransatz: Winkel 0 = Stirnmitte, 180 = Nacken -> Hoehe
ANSATZ={0:.715,18:.725,34:.70,48:.62,60:.52,72:.47,84:.50,100:.44,125:.33,150:.27,180:.25}
def rand(f,az,plus=2,A=ANSATZ):
    """Winkelhoehe des Haaransatzes in dieser Richtung"""
    h=float(curve(A)(min(180,abs((az+180)%360-180)))); 
    for el in range(-60,80,2):
        p,_=f.S.at(az,el)
        if p is not None and p.z>=h: return el+plus
    return 20
def zug(f,az,el,K,W,hoch=.0,auf=.012,ab=.02,flach=.24,seg=14,tip=9,bogen=.35,mitte=None,jit=.0,nur=False,**k):
    """Straehne straff vom Ansatz zu einem Punkt K=(az,el) ziehen (Zopf, zurueckgekaemmt)"""
    C=f.S.C; p,n=f.S.at(az,el); kk,kn=f.S.at(K[0]+f.r.uniform(-jit,jit)*60,K[1]+f.r.uniform(-jit,jit)*40); u=(p-C).normalized(); v=(kk-C).normalized(); om=math.acos(max(-1,min(1,u.dot(v)))) or 1e-3; pts=[];nn=[]
    for i in range(seg+1):
        t=i/seg; d=(u*math.sin((1-t)*om)+v*math.sin(t*om))/math.sin(om) if mitte is None else u*(1-t)**2+Vector(mitte)*(2*t*(1-t))+v*t*t; d.normalize(); h=f.S.b.ray_cast(C+d*2,-d); off=auf+(ab-auf)*t+hoch*math.sin(math.pi*min(1,t/bogen)/2 if t<bogen else math.pi/2*(1-(t-bogen)/(1-bogen))**.8); q=h[0]+h[1]*off*.4+d*off*.6 if i else p+n*auf*.2; pts.append(q); nn.append(h[1])
    if nur: return pts,nn
    f.roh(pts,nn,W,flach,tip,**k); return pts,nn
def f_wild(f):
    """1: wilde, nach hinten wehende Zacken; alles entspringt am Wirbel"""
    f.reihe(-22,112,248,9,(.25,1,0),.42,.18,(0,.35,-.5)); f.reihe(-6,100,260,10,(.35,1,0),.48,.20,(0,.5,-.4)); f.reihe(12,92,268,11,(.5,.85,0),.54,.21,(0,.6,-.3)); f.reihe(30,86,274,11,(.6,.75,0),.58,.21,(0,.7,-.25)); f.reihe(48,80,280,10,(.65,.7,0),.62,.22,(0,.8,-.15)); f.reihe(66,70,290,9,(.7,.6,0),.66,.22,(0,.8,-.1)); f.reihe(39,110,250,8,(.42,.9,0),.40,.20,(0,.4,-.6)); f.reihe(57,100,260,7,(.45,.85,0),.44,.21,(0,.5,-.4))
    for q in(1,-1): f.str(q*70,44,(.45,.9,0),.60,.14,(0,.05,-1.1),auf=.03); f.str(q*84,42,(.6,.8,0),.56,.16,(0,.45,-.6),auf=.03); f.str(q*60,24,(.30,1,0),.36,.10,(0,0,-1.2),auf=.02); f.str(q*98,34,(.5,.85,0),.50,.17,(0,.6,-.5))
    f.reihe(80,-75,75,9,(.05,1,0),.52,.20,(0,0,-.3),auf=.012,ab=.02,kleb=1,flach=.2,zacken=0,jit=.02,tip=5)
    for az,d,L,W in((-64,.10,.98,.15),(-50,.08,1.00,.16),(-36,.04,.96,.17),(-22,0,1.06,.16),(-9,-.10,.94,.155),(4,-.08,.86,.15),(17,-.08,.92,.16),(31,-.12,1.02,.17),(45,-.12,1.0,.16),(60,-.12,.96,.15)): f.str(az*1.35,80,(.10,1,d),L,W,(sn(az)*.10,.05,-.75),auf=.035,ab=.075,jit=.035,seg=16,kleb=.62)
    for az,L,h in((-84,.50,.5),(-58,.48,.7),(-32,.50,.85),(-6,.46,.95),(20,.52,.9),(46,.48,.75),(74,.50,.55)): f.str(az*1.2,62,vv(sn(az)*.72,.0,h),L,.17,(sn(az)*.3,1.05,-.45),auf=.05,ab=.06)
    for az in(-44,-16,14,42): f.str(az*1.1,46,vv(sn(az)*.6,-.15,.95),.40,.15,(sn(az)*.3,1.35,-.4),auf=.05,ab=.06)
    f.reihe(84,0,360,6,(1,.5,0),.50,.19,(0,1.0,-.1),auf=.05)
def f_samurai(f):
    """2: streng nach hinten, langer Zopf, zwei lose Straehnen"""
    K=(180,46)
    for az in range(-174,180,10): zug(f,az,rand(f,az,3),K,.115,hoch=.018 if abs(az)<70 else 0,zacken=0)
    for az in range(-170,180,20): zug(f,az,min(66,rand(f,az,24)),K,.12,hoch=.022,auf=.016,ab=.03,zacken=0)
    for i in range(20): a=i*2*math.pi/20; f.str(180+math.cos(a)*7,46+math.sin(a)*7,vv(math.cos(a)*.32,.75,.62+math.sin(a)*.25),1.25+.14*math.sin(i*2.1),.13,(.18,.40,-1.05),auf=.05,ab=.20,seg=18,jit=.05,tip=2.6)
    f.ring((180,47),.055,.030)
    for q,L in((1,.80),(-1,.70)): f.str(q*17,24,vv(q*.45,-.75,.45),L,.070,(q*.42,-.05,-1.9),auf=.03,ab=.05,seg=16,jit=.02); f.str(q*10,24,vv(q*.35,-.8,.5),L*.55,.045,(q*.55,-.05,-1.9),auf=.03,ab=.045,seg=14,jit=.02)
def f_kurz(f):
    """3: Seiten kurz, oben dick nach oben-hinten gestellt"""
    for el,n in((-20,9),(-6,10),(8,11),(20,11)): f.reihe(el,84,276,n,(.10,1,0),.18,.13,(0,.2,-.6),flach=.18,auf=.006,ab=.010,zacken=0,jit=.05)
    for q in(1,-1):
        for el in(-4,8,20,30): f.reihe(el,q*62 if el>5 else q*72,q*92,3,(.10,1,0),.15,.10,(0,.3,-.6),flach=.18,auf=.006,ab=.010,zacken=0,jit=.05)
    f.reihe(34,78,282,10,(.55,.45,0),.22,.16,(0,.5,-.1)); f.reihe(48,66,294,9,(.75,.0,0),.28,.17,(0,.6,0)); f.reihe(64,40,320,8,(.85,-.1,0),.30,.18,(.05,.7,0)); f.reihe(80,0,360,6,(1,0,0),.30,.18,(.05,.8,0))
    for az in(-54,-41,-28,-15,-2,11,24,37,51): f.str(az,21+.12*abs(az),vv(sn(az)*.45+.10,-.60,.80),.34-.0016*abs(az)+.05*math.sin(az*1.7),.135,(.10,1.9,.10),auf=.010,jit=.10,tip=2.6)
    for az in(-46,-23,0,23,46): f.str(az,38,vv(sn(az)*.45+.10,-.30,.9),.33,.16,(.08,1.5,.05),auf=.02,jit=.10)
    for az,L in((-20,.15),(8,.12)): f.str(az,23,vv(.25,-.8,.45),L,.05,(.6,-.2,-1.5),auf=.012,zacken=0)
def f_maehne(f):
    """4: Loewenmaehne, lang und feurig"""
    for el,n,L in((-26,8,.80),(-10,9,.90),(8,10,.92),(26,9,.90),(44,8,.82)): f.reihe(el,96,264,n,(.70,.6,0),L,.21,lambda az,u:(sn(az)*.3,.55,-.75),seg=14,zacken=2)
    f.reihe(62,60,300,8,(1,.0,0),.74,.21,(0,.9,-.35),zacken=2); f.reihe(80,0,360,5,(1,0,0),.66,.20,(0,1.0,-.3),zacken=2)
    for az in(-60,-45,-30,-15,0,15,30,45,60): f.str(az,22+.12*abs(az),vv(sn(az)*.85,-.55,.95),.66,.135,(sn(az)*.8,1.35,-.55),auf=.015,ab=.06,seg=14,zacken=1)
    for az in(-58,-34,-12,12,34,58): f.str(az,42,vv(sn(az)*.9,-.3,1),.74,.18,(sn(az)*.7,1.2,-.8),auf=.03,ab=.06,seg=14,zacken=2)
    for q in(1,-1):
        for el,L,o in((38,.66,.9),(26,.74,.8),(12,.72,.7)): f.str(q*78,el,vv(q*o,.05,.1),L,.16,(q*.2,.35,-1.1),seg=14,zacken=2)
        f.str(q*62,24,vv(q*.8,-.30,.30),.60,.12,(q*.12,.05,-1.5),auf=.03,ab=.06,seg=14)
    for az,L in((-24,.34),(-9,.40),(8,.30)): f.str(az,34,(.6,.8,-sn(az)*.3),L,.085,(sn(az)*.4,-.1,-1.2),auf=.03,ab=.035,jit=.05)
def scheitel(f,L0,W=.15,seg=18,tip=2.8,weit=1.0,seiten=(1,-1)):
    R_=((180,50,.60),(180,63,.52),(180,76,.42),(180,88,.35),(0,79,.27),(0,70,.18),(0,61,.09),(0,53,.02),(0,46,-.05),(0,39,-.12),(0,33,-.18),(0,27,-.24),(0,21,-.30))
    for q in seiten:
        for i,(az,el,dy) in enumerate(R_):
            for m,(sx,dz) in enumerate(((1.0,.20),(.85,.36))):
                if m and i%2: continue
                w=(-.4+m*1.2)/max(.12,cs(el)); f.str((az-q*w if az else q*w),el-m*2*(1 if az==0 else -1),vv(q*sx,dy-(.06 if m else 0),dz),L0*(1.06-.012*i)*(1 if m==0 else .92),W*(1 if i<11 else .8)*.92,(q*(.06 if i<10 else .20*weit),.04-.007*i,-2.0),auf=.028+.010*m,ab=.045+.015*m,seg=seg,jit=.020,tip=tip,flach=.34,wurzel=.42,bauch=.20)
def f_scheitel(f):
    """5: Mittelscheitel, weich fallend bis zum Kiefer"""
    for el,n,L in((-22,8,.26),(-6,9,.38),(12,10,.50),(30,10,.62),(48,9,.72)): f.reihe(el,95,265,n,(.18,1,0),L,.19,(0,.12,-1.2),auf=.012,ab=.03,flach=.32,jit=.04)
    for q in(1,-1): f.reihe(16,q*70,q*98,3,(.2,1,0),.36,.13,(0,0,-1.2),flach=.3,jit=.03); f.reihe(34,q*62,q*98,3,(.25,1,0),.50,.15,(0,0,-1.2),flach=.3,jit=.03)
    scheitel(f,.98,.135)
def f_dreads(f):
    """6: dicke Zoepfe, nach hinten gebunden, einige fallen vor"""
    K=(180,40); kw=dict(flach=.95,zacken=0,tip=9,wurzel=.85,jit=.05,seg=16)
    for az in range(-172,180,12): zug(f,az,rand(f,az,3),K,.085,hoch=.02 if abs(az)<70 else .005,auf=.02,ab=.03,flach=.85,zacken=0)
    for az in range(-166,180,18): zug(f,az,min(64,rand(f,az,22)),K,.09,hoch=.03,auf=.03,ab=.04,flach=.85,zacken=0)
    for i in range(22): a=i*2*math.pi/22; r=1 if i%2 else .55; f.str(180+math.cos(a)*11*r,40+math.sin(a)*9*r,vv(math.cos(a)*.7,.8,.35+math.sin(a)*.4),.98+.18*math.sin(i*1.9),.085,(.1,.25,-1.35),auf=.06,ab=.18,**kw)
    f.ring((180,41),.085,.034)
    for az,L in((-40,.62),(-50,.78),(44,.70)): f.str(az,26,(.55,.9,0),L,.075,(sn(az)*.35,-.05,-2.2),auf=.05,ab=.07,**kw)
def f_zurueck(f,lose=True):
    """7: grau meliert, streng zurueck, volle Tolle"""
    for az in range(-70,71,7): zug(f,az,rand(f,az,2),(180-az*.8,-4),.105,hoch=.10*max(.22,cs(az*1.15)),auf=.012,ab=.025,flach=.36,bogen=.20,tip=4,seg=18,zacken=0,mitte=(sn(az)*.95,.10,1.05))
    for az in range(-60,61,15): zug(f,az,rand(f,az,18),(180-az*.8,-12),.13,hoch=.085*max(.3,cs(az*1.1)),auf=.035,ab=.03,flach=.36,bogen=.2,tip=3.5,seg=18,zacken=0,mitte=(sn(az)*.9,.2,1.05))
    for q in(1,-1):
        for az in(78,90,104,120,138,158): zug(f,q*az,rand(f,q*az,3),(q*(150+az*.18),-24),.11,auf=.010,ab=.018,flach=.24,tip=4,zacken=0); zug(f,q*az,rand(f,q*az,20),(q*(150+az*.18),-22),.13,auf=.016,ab=.022,flach=.26,tip=4,zacken=0)
    f.reihe(-22,140,220,6,(.2,1,0),.16,.12,(0,.2,-.7),flach=.25,auf=.012)
    if lose: f.str(12,24,vv(-.05,-.85,.45),.38,.050,(-.50,0,-1.7),auf=.07,ab=.05,jit=.02); f.str(18,24,vv(.05,-.85,.45),.26,.035,(-.40,0,-1.7),auf=.07,ab=.05,jit=.02)
def f_grau(f):
    """alter Lehrer: streng zurueck, viele feine Straehnen in zwei Grautoenen, spitzer Ansatz"""
    r=f.r
    for az in range(-72,73,8): zug(f,az,rand(f,az,3),(180-az*.8,-4),.125,hoch=.075*max(.22,cs(az*1.15)),auf=.004,ab=.018,flach=.30,bogen=.20,tip=4,seg=18,zacken=0,mitte=(sn(az)*.95,.10,1.05),ton=.55,wurzel=.45)
    for i,az in enumerate(np.arange(-74,74.1,4.6)): a=az+r.uniform(-1.2,1.2); zug(f,a,rand(f,a,2+r.uniform(-1.2,2.2)),(180-a*.8+r.uniform(-9,9),-6+r.uniform(-6,6)),.050+.016*r.random(),hoch=(.094+.020*r.random())*max(.22,cs(a*1.15)),auf=.008,ab=.026,flach=.55,bogen=.20+.05*r.random(),tip=3,seg=20,zacken=0,mitte=(sn(a)*.95,.10+r.uniform(-.05,.05),1.05),ton=(0.,.12,.0,.38,.05,.22)[i%6],wurzel=.18,bauch=.20)
    for i,az in enumerate(np.arange(-62,62.1,9.)): zug(f,az,rand(f,az,16),(180-az*.8+r.uniform(-8,8),-12),.060,hoch=.098*max(.3,cs(az*1.1)),auf=.03,ab=.036,flach=.5,bogen=.2,tip=3,seg=18,zacken=0,mitte=(sn(az)*.9,.2,1.05),ton=(.0,.25,.08)[i%3],wurzel=.2)
    for q in(1,-1):
        for az in(78,90,104,120,138,158): zug(f,q*az,rand(f,q*az,3),(q*(150+az*.18),-24),.11,auf=.006,ab=.014,flach=.22,tip=4,zacken=0,ton=.5); zug(f,q*az,rand(f,q*az,20),(q*(150+az*.18),-22),.13,auf=.010,ab=.018,flach=.24,tip=4,zacken=0,ton=.4)
        for i,az in enumerate(np.arange(76,160,7.)):
            for el in(3,13,24): a=az+r.uniform(-2,2); zug(f,q*a,rand(f,q*a,el+r.uniform(-2,2)),(q*(150+a*.18),-24+el*.2+r.uniform(-3,3)),.050+.012*r.random(),auf=.012,ab=.024,flach=.5,tip=3,zacken=0,ton=(0.,.3,.1,.0,.2)[(i+el)%5],wurzel=.2)
    f.reihe(-22,140,220,6,(.2,1,0),.16,.12,(0,.2,-.7),flach=.25,auf=.012)
def f_lang(f):
    """8: glatt und sehr lang"""
    for el,n,L in((2,10,1.30),(16,10,1.42),(32,10,1.50),(50,9,1.58)): f.reihe(el,92,268,n,(.15,1,0),L,.19,(0,.16,-1.4),seg=20,auf=.012,ab=.05,flach=.28,jit=.03,tip=4)
    for q in(1,-1): f.reihe(14,q*68,q*96,3,(.2,1,0),1.35,.14,(q*.05,0,-1.4),seg=20,flach=.28,jit=.02,tip=4)
    scheitel(f,1.70,.135,22,4,.6)
    f.str(5,30,vv(-.12,-.85,.42),.66,.050,(-.10,-.05,-2.0),auf=.03,ab=.045,seg=16,jit=.02); f.str(-3,28,vv(.10,-.85,.42),.46,.035,(.10,-.05,-2.0),auf=.03,ab=.045,seg=14,jit=.02)
def f_mara(f):
    """lange weiche Wellen, Scheitel; links offen ueber die Schulter, rechts hinter das Ohr gestrichen, darin die weisse Straehne"""
    for el,n,L in((2,9,1.02),(16,10,1.16),(32,10,1.26),(50,9,1.34)): f.reihe(el,104,264,n,(.15,1,0),L,.20,(0,.14,-1.4),seg=22,auf=.012,ab=.06,flach=.30,jit=.03,tip=3,krumm=.0)
    f.reihe(14,70,100,3,(.2,1,0),1.04,.15,(.05,0,-1.4),seg=20,flach=.30,jit=.02,tip=3); f.reihe(34,62,100,3,(.25,1,0),1.16,.16,(.04,0,-1.4),seg=20,flach=.30,jit=.03,tip=3)
    scheitel(f,1.28,.140,22,3,.75,seiten=(1,))
    H=[(a_,rand(f,a_,1.5)) for a_ in(-3,-11,-19,-27,-35,-43,-51,-59,-67,-76,-86)]      # rechts: vom Haaransatz nach hinten ueber das Ohr
    for lage_ in(0,1,2,3):
        for i,(az,el) in enumerate(H):
            a=az-4*lage_; e=el+12*lage_; w=False; f.str(a,e,vv(-.34,1.0,.20-.02*i),1.30-.045*i,.135 if not w else .105,(-.10,.62-.02*i,-.95),auf=.020+.012*lage_,ab=.060,seg=24,jit=.012,tip=3,flach=.32,wurzel=.5,bauch=.22,kleb=.34,ton=1.0 if w else 0.)
    for az,el in((180,58),(200,66),(222,70),(180,74)): f.str(az,el,vv(-.3,1,.1),1.30,.16,(0,.25,-1.4),auf=.030,ab=.07,seg=22,jit=.03,tip=3,flach=.32,wurzel=.5)
    for az,W,L in((-19,.062,1.52),(-25,.050,1.46)): f.str(az,rand(f,az,4),vv(-.42,.95,.45),L,W,(-.16,.50,-1.05),auf=.078,ab=.105,seg=26,jit=.004,tip=3.2,flach=.34,wurzel=.5,bauch=.2,kleb=.30,ton=1.0)      # die weisse Straehne
    f.str(9,50,vv(.55,-.60,.25),.72,.050,(.30,-.10,-1.9),auf=.03,ab=.05,seg=16,jit=.02,tip=3); f.str(-60,16,vv(-.2,-.5,-.6),.42,.022,(-.02,-.05,-1.6),auf=.012,ab=.03,seg=14,jit=.02)
def f_iro(f):
    """9: rasierte Seiten, hoher wehender Kamm"""
    for el,a in((22,0),(32,0),(44,0),(58,0),(72,0),(86,0),(74,180),(60,180),(46,180),(32,180),(18,180),(4,180),(-10,180)):
        for dx in(-10,0,10): w=dx/max(.3,cs(el)); f.str(a+w,el,vv(dx*.030,(-.62+.006*el if a==0 else .5),.90 if a==0 else .35+.008*el),(.46+.0012*el) if a==0 else .44,.17,(.30,1.0 if a==0 else .5,-.15),auf=.02,seg=13,zacken=1,jit=.07)
def f_jung(f):
    """10: wuschelig, langer Pony ueber einem Auge; alles entspringt am Wirbel"""
    f.reihe(-22,112,248,8,(.35,1,0),.30,.17,(0,.2,-.7)); f.reihe(-6,100,260,9,(.40,.95,0),.40,.19,(0,.3,-.7)); f.reihe(12,92,268,10,(.45,.9,0),.48,.20,(0,.3,-.7)); f.reihe(30,86,274,10,(.5,.85,0),.54,.21,(0,.35,-.7)); f.reihe(50,80,280,9,(.55,.8,0),.60,.21,(0,.35,-.6)); f.reihe(70,75,285,8,(.6,.75,0),.62,.21,(0,.3,-.6))
    for q in(1,-1): f.str(q*88,40,(.40,1,0),.56,.16,(0,.1,-1.2)); f.str(q*76,42,(.40,1,0),.62,.14,(0,0,-1.3)); f.str(q*64,36,(.32,1,0),.56,.12,(q*.05,0,-1.3)); f.str(q*100,34,(.5,.9,0),.46,.17,(0,.3,-.9))
    f.reihe(80,-80,80,9,(.05,1,0),.52,.20,(0,0,-.3),auf=.012,ab=.02,kleb=1,flach=.2,zacken=0,jit=.02,tip=5)
    for az,L,W,d in((-68,1.06,.155,.06),(-55,1.12,.16,.04),(-42,1.18,.17,.0),(-29,1.20,.17,-.03),(-16,1.10,.165,-.07),(-3,.98,.155,-.10),(10,.92,.15,-.12),(23,.94,.155,-.14),(37,.98,.16,-.14),(51,1.0,.16,-.10),(65,1.02,.155,-.06)): f.str(az*1.3,81,(.10,1,d),L,W,(sn(az)*.05-.05,0,-.9),auf=.035,ab=.06,jit=.03,seg=17,kleb=.68)
    for az,L in((-130,.38),(-70,.34),(-20,.32),(25,.36),(75,.34),(140,.40),(200,.36)): f.str(az,74,vv(sn(az)*.8,-cs(az)*.35+.25,.60),L,.15,(sn(az)*.3,.3,-1.1),auf=.045,ab=.06)
    for q in(1,-1): f.str(q*58,40,(.6,.7,q*.1),.42,.14,(q*.2,.2,-1.1),auf=.045,ab=.07); f.str(q*30,50,(.55,.8,q*.1),.40,.14,(q*.15,.1,-1.0),auf=.05,ab=.07)
    f.str(8,86,vv(.35,-.1,1),.22,.055,(.7,.3,-.9),zacken=0,auf=.05); f.str(-20,84,vv(-.3,.1,1),.18,.05,(-.6,.3,-.9),zacken=0,auf=.05)
# ---- Frisuren fuer die Gesichtsform von Nummer 6 ----
def reif(f,p,tan,R,r):
    """Goldring um eine Straehne (Farbe 5)"""
    u=tan.orthogonal().normalized(); v=tan.cross(u); q=[p+(u*math.cos(a)+v*math.sin(a))*R for a in [2*math.pi*i/14 for i in range(15)]]; f.roh(q,[(c-p).normalized() for c in q],r*2.2,.6,60,1.0,ton=1.0,bauch=.01)
def flecht(f,pts,nn,R,ende=.55,ton=0.0):
    """geflochtener Zopf entlang einer Bahn: abwechselnd links und rechts liegende Glieder"""
    P=np.array([tuple(p) for p in pts]); M=np.array([tuple(n) for n in nn]); d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; L=d[-1]; at=lambda A,s: Vector([float(np.interp(s,d,A[:,k])) for k in range(3)]); s=0;i=0
    while s<L-R:
        Rr=R*(1-(1-ende)*s/L); st=Rr*.80; q=1 if i%2 else -1; e=min(L,s+st*2.7); T=(at(P,min(L,s+.01))-at(P,max(0,s-.01))).normalized(); m=at(M,s).normalized(); w=T.cross(m).normalized(); K=[]
        for u in np.linspace(0,1,7): x=s+(e-s)*u; K.append(at(P,x)+w*q*Rr*(.10+.62*math.sin(math.pi*min(1,u*1.25)*.8)-.55*max(0,u-.55))+m*Rr*(.30*math.sin(math.pi*u)))
        f.roh(K,[m]*7,Rr*1.25,.80,3.2,.55,ton=ton,bauch=.3); s+=st; i+=1
def f_dreadslang(f):
    """offene, schulterlange Dreads mit Goldringen"""
    f.kn=.13
    kw=dict(flach=.92,zacken=0,tip=11,wurzel=.80,seg=18,jit=.05,bauch=.15); B=[]
    for el,n,L in((-14,7,.58),(2,8,.74),(18,9,.90),(34,9,1.02),(50,8,1.10)):
        for i in range(n): az=88+184*(i+.5)/n; B.append(f.str(az+f.r.uniform(-3,3),el,(.30,1,0),L,.092,(sn(az)*.10,.12,-1.5),auf=.030,ab=.07,**kw))
    for q in(1,-1):
        for az,el,dy,L,g in((180,62,.45,1.16,.02),(180,76,.35,1.16,.02),(0,80,.22,1.14,.03),(0,70,.10,1.10,.03),(0,60,.0,1.06,.04),(0,51,-.08,1.0,.05),(0,43,-.15,.92,.07),(0,35,-.22,.80,.10)):
            w=2.6/max(.14,cs(el)); B.append(f.str((az-q*w if az else q*w),el,vv(q*1.0,dy,.34),L,.104,(q*g,.02,-2.0),auf=.045,ab=.085,**{**kw,'jit':.04}))
    for i,(p,n) in enumerate(B):
        if i%3==0: k=13 if i%2 else 11; reif(f,p[k],(p[k+1]-p[k-1]).normalized(),.050,.020)
def f_flamme(f):
    """Haare wie eine Flamme: alles lodert nach oben"""
    for el,n,L in((-16,8,.30),(-2,9,.36),(12,10,.42)): f.reihe(el,86,274,n,(.35,-.75,0),L,.17,(0,.35,.9),flach=.35,auf=.012,ab=.05,zacken=1,jit=.06)
    for q in(1,-1):
        for el,L in((14,.34),(26,.42),(38,.52)): f.str(q*76,el,vv(q*.42,.15,1),L,.15,(q*-.10,.25,.9),auf=.012,ab=.05,zacken=1,jit=.06)
    for el,n,L in((28,11,.44),(42,10,.54),(58,9,.62),(74,7,.66)): f.reihe(el,0,360,n,lambda az,u: vv(sn(az)*.72,-cs(az)*.40+.12,1),L,.20,lambda az,u:(-sn(az)*.95,.45+cs(az)*.35,.8),flach=.42,auf=.02,ab=.05,zacken=2,jit=.09,seg=14)
    for az in(-60,-46,-32,-18,-5,8,21,35,48,61): f.str(az,22+.12*abs(az),vv(sn(az)*.80+.05*math.sin(az),-.55,.92),.44+.09*math.sin(az*2.3),.135,(-sn(az)*.75,1.15,.55),auf=.012,ab=.05,zacken=1,jit=.06,seg=14)
    for az,L in((-26,.20),(14,.24)): f.str(az,25,vv(sn(az)*.5,-.8,.55),L,.045,(sn(az)*.2,-.2,-1.6),auf=.015,zacken=0)
def f_dutt(f):
    """streng nach oben gebunden, dicker Knoten, Seiten kurz"""
    K=(180,64); 
    for az in range(-176,180,9): zug(f,az,max(rand(f,az,3),16 if abs(az)>64 else -90),K,.115,hoch=.016 if abs(az)<70 else .004,zacken=0)
    for az in range(-170,180,20): zug(f,az,min(56,max(24,rand(f,az,22))),K,.12,hoch=.020,auf=.018,ab=.03,zacken=0)
    p,n=f.S.at(*K); c=p+n*.150; u=n.orthogonal().normalized(); v=n.cross(u)
    for k in range(9):
        a=k*2*math.pi/9; ax=(u*math.cos(a)+v*math.sin(a)); q=[c+(ax*math.cos(b)*.140+n*math.sin(b)*.120) for b in np.linspace(-1.35,1.75,12)]; f.roh(q,[(x-c).normalized() for x in q],.125,.42,4,.7,bauch=.2)
    f.ring((180,64),.078,.030)
    for a in(.3,2.2,4.1): f.roh([c+(u*math.cos(a)+v*math.sin(a))*(.10+.13*t)+n*(.03+.13*t-.12*t*t) for t in np.linspace(0,1,8)],[n]*8,.05,.4,1.6,.6)
    for q,L in((1,.44),(-1,.36)): f.str(q*15,24,vv(q*.45,-.75,.45),L,.045,(q*.42,-.05,-1.9),auf=.03,ab=.05,seg=14,jit=.02,zacken=0)
def f_zoepfe(f):
    """eng am Kopf geflochten (Cornrows), lange Zopfenden mit Goldringen"""
    for az in(-66,-52,-39,-26,-13,0,13,26,39,52,66):
        p,n=zug(f,az,rand(f,az,1),(180-az*.92,-8),.1,auf=.020,ab=.024,seg=30,mitte=(sn(az)*.98,.10,1.05),nur=True); flecht(f,p,n,.052,1.0)
    for q in(1,-1):
        for az in(82,98): p,n=zug(f,q*az,rand(f,q*az,2),(q*(150+az*.12),-20),.1,auf=.018,ab=.022,seg=20,nur=True); flecht(f,p,n,.046,1.0)
    for i in range(12):
        az=112+136*(i+.5)/12; p,n=f.str(az,-10,(.35,1,0),.44+.05*math.sin(i*2.3),.1,(sn(az)*.25,-.05,-1.3),auf=.04,ab=.10,seg=18,jit=.04,nur=True); flecht(f,p,n,.050,.62); reif(f,p[-3],(p[-2]-p[-4]).normalized(),.044,.022)
    for q,az in((1,74),(-1,74)): p,n=f.str(q*az,30,(.5,.9,0),.60,.1,(q*.02,-.10,-1.7),auf=.05,ab=.08,seg=18,jit=.02,nur=True); flecht(f,p,n,.048,.62); reif(f,p[-3],(p[-2]-p[-4]).normalized(),.044,.022); reif(f,p[8],(p[9]-p[7]).normalized(),.052,.020)
def f_seite(f):
    """Seiten kurz, oben lang und schwer zu einer Seite geworfen"""
    for el,n in((-20,9),(-6,10),(8,10)): f.reihe(el,86,274,n,(.10,1,0),.17,.12,(0,.2,-.6),flach=.18,auf=.006,ab=.010,zacken=0,jit=.05)
    for el,n,L in((24,9,.34),(40,8,.46),(56,7,.58)): f.reihe(el,96,264,n,(.35,.9,0),L,.18,(-.12,.15,-.9),flach=.34,jit=.05)
    for i,(az,el) in enumerate(((180,62),(180,78),(90,82),(60,76),(50,68),(45,60),(42,52),(40,44),(38,37),(36,30))):
        t=i/9; f.str(az,el,vv(-1.0,.30-.62*t,.46),1.10-.16*t,.175,(-.10,.10-.16*t,-1.35),auf=.045,ab=.075,seg=18,jit=.03,flach=.36,wurzel=.5,zacken=2)
        if i>2: f.str(az-16,el+1,vv(-1.0,.18-.62*t,.36),.98-.14*t,.150,(-.04,.06-.14*t,-1.45),auf=.030,ab=.055,seg=18,jit=.03,flach=.36,wurzel=.5)
    for az,el in((50,52),(54,40),(56,30)): f.str(az,el,vv(.45,.8,-.1),.20,.10,(.0,.4,-.8),auf=.008,ab=.012,jit=.03,flach=.2,zacken=0)
    f.str(26,30,vv(-.30,-.80,.52),.52,.050,(-.18,-.05,-1.7),auf=.05,ab=.06,seg=14,jit=.02,zacken=0)
def f_dreadshoch(f):
    """Dreads hoch gebunden, fallen wie eine Krone ueber den Kopf; Seiten kurz"""
    f.kn=.13
    K=(180,74); kw=dict(flach=.95,zacken=0,tip=10,wurzel=.85,jit=.05,seg=16,bauch=.12)
    for az in range(-174,180,13): zug(f,az,max(rand(f,az,3),24 if abs(az)>62 else -90),K,.085,hoch=.02 if abs(az)<70 else .008,auf=.02,ab=.03,flach=.85,zacken=0)
    for az in range(-168,180,24): zug(f,az,46,K,.088,hoch=.02,auf=.03,ab=.04,flach=.85,zacken=0)
    B=[]
    for i in range(30):
        a=i*2.399; r=.35+.65*((i%5)/4); B.append(f.str(180+math.cos(a)*22*r,74+math.sin(a)*6*r,vv(math.cos(a)*.85*r,math.sin(a)*.80*r+.05,.80),.72+.16*math.sin(i*1.9),.088,(math.cos(a)*.25,math.sin(a)*.20,-2.3),auf=.10,ab=.14,**kw))
    f.ring((180,74),.098,.036)
    for i in(2,7,11,16,21,26): p=B[i][0]; reif(f,p[12],(p[13]-p[11]).normalized(),.048,.019)
def f_wiking(f):
    """breiter Streifen nach hinten, ein dicker Zopf faellt nach vorn ueber die Schulter"""
    K=(118,6)
    for az in range(-46,47,8): zug(f,az,rand(f,az,3),K,.120,hoch=.055*max(.3,cs(az*1.3)),auf=.016,ab=.05,flach=.42,bogen=.25,zacken=0,seg=20,mitte=(sn(az)*.55+.15,.55,1.0))
    for az in range(-40,41,16): zug(f,az,rand(f,az,20),K,.130,hoch=.05,auf=.035,ab=.055,flach=.42,bogen=.25,zacken=0,seg=20,mitte=(sn(az)*.5+.15,.6,1.0))
    p,n=f.S.at(*K); P=[p+n*.05,p+n*.10+vv(.03,-.10,-.10),p+n*.09+vv(.05,-.24,-.26),p+n*.06+vv(.05,-.36,-.46),p+n*.03+vv(.03,-.45,-.68),p+n*.0+vv(-.01,-.50,-.90)]; from gesicht import weich
    C=np.stack([np.interp(np.linspace(0,1,40),np.linspace(0,1,6),[q[k] for q in P]) for k in range(3)],1); 
    for _ in range(12): C[1:-1]=(C[:-2]+2*C[1:-1]+C[2:])/4
    C=[Vector(c) for c in C]; flecht(f,C,[vv(.55,-.83,.1).normalized()]*40,.108,.62); reif(f,C[2],(C[3]-C[1]).normalized(),.090,.030); reif(f,C[-4],(C[-3]-C[-5]).normalized(),.072,.028)
    for a in range(5): f.roh([C[-4]+vv((a-2)*.012*t*3,-.01*t,-.16*t) for t in np.linspace(0,1,8)],[vv(0,-1,0)]*8,.055,.5,1.8,.8)
    f.str(-14,24,vv(-.30,-.80,.45),.40,.045,(-.35,-.05,-1.8),auf=.03,ab=.05,seg=14,jit=.02,zacken=0)
def f_locken(f):
    """dichte Locken oben, Seiten kurz"""
    def locke(az,el,R,h,W,neig=.0):
        p,n=f.S.at(az,el); u=n.orthogonal().normalized(); v=n.cross(u); a0=f.r.uniform(0,6.28); q=[];m=[]
        for t in np.linspace(0,1,16): a=a0+t*2*math.pi*1.45; r=R*(1-.35*t); c=p+n*(.01+h*t)+vv(0,-neig*t,-neig*.8*t); d=u*math.cos(a)+v*math.sin(a); q.append(c+d*r); m.append((d+n*.4).normalized())
        f.roh(q,m,W,.62,3.0,.6,bauch=.2)
    for el,n in((26,17),(38,15),(50,12),(62,9),(74,6),(86,3)):
        for i in range(n): az=360*i/n+el; e=el-(6 if 100<az%360<260 else 0); locke(az+f.r.uniform(-5,5),e+f.r.uniform(-3,3),.056,.15+.05*sn(el),.066)
    for az in(-58,-44,-30,-17,-4,9,22,36,50): 
        for k in range(2): locke(az+k*6,24+.12*abs(az)+k*7,.054,.13+.03*k,.062,.05)
    for az,L in((-20,.11),(3,.13),(26,.10)): locke(az,25,.040,.10,.048,.13)
def f_glatze(f):
    """kurz geschoren: die Haare sind nur aufgemalt"""
    f.roh([f.S.C+vv(0,0,.01*i) for i in range(4)],[vv(0,-1,0)]*4,.01)
def f_halb(f):
    """oben zum Knoten gebunden, unten lang und offen; innen zweite Farbe"""
    for el,n,L,t in((-10,9,1.10,1.0),(4,10,1.25,0),(17,10,1.35,0)): f.reihe(el,84,276,n,(.15,1,0),L,.17,(0,.14,-1.4),seg=20,auf=.014+.012*(el>-5),ab=.05+.02*(el>-5),flach=.30,jit=.03,tip=4,ton=t)
    K=(180,58)
    for az in range(-174,180,10): zug(f,az,max(rand(f,az,3),24 if abs(az)>70 else -90),K,.118,hoch=.022,auf=.020,ab=.03,flach=.30,zacken=0)
    for az in range(-168,180,22): zug(f,az,44,K,.12,hoch=.022,auf=.028,ab=.035,flach=.30,zacken=0)
    for i in range(16): a=i*2*math.pi/16; f.str(180+math.cos(a)*9,58+math.sin(a)*8,vv(math.cos(a)*.62,.55+math.sin(a)*.30,.95),.80+.14*math.sin(i*2.1),.125,(math.cos(a)*.30,.45,-1.3),auf=.06,ab=.16,seg=16,jit=.06,tip=2.4,ton=1.0 if i%4==0 else 0)
    f.ring((180,59),.066,.030)
    for q in(1,-1): f.str(q*70,20,(.25,1,0),1.18,.12,(q*.04,-.03,-1.7),auf=.035,ab=.055,seg=20,jit=.02,tip=3.4,flach=.34); f.str(q*64,21,vv(q*.24,-.16,-.75),1.00,.080,(q*.01,-.02,-1.9),auf=.040,ab=.050,seg=18,jit=.02,ton=1.0,tip=3)
    f.str(12,24,vv(.35,-.8,.5),.62,.055,(.42,-.05,-1.8),auf=.03,ab=.05,seg=15,jit=.02); f.str(-9,24,vv(-.35,-.8,.5),.46,.045,(-.50,-.05,-1.8),auf=.03,ab=.05,seg=14,jit=.02)
def f_gelt(f,kurz=False,v=1.0,nk=1.0):
    """schwarz, mit Gel nach hinten gekaemmt: Laengsrillen, Spitzen im Nacken; kurz: Seiten rasiert; v: Fuelle (Hoehe), nk: Laenge im Nacken"""
    an=lambda az: rand(f,az,2)-1.0*math.exp(-abs(az)/9)+5*math.exp(-((abs(az)-34)/13)**2); fl=v<.8
    for az in np.arange(-66,67,4.4): zug(f,az,an(az),(180-az*.55,-8),.088 if not fl else .074,hoch=.092*v*max(.30,cs(az*1.12))+f.r.uniform(-.006,.006)*(.6 if fl else 1),auf=.010,ab=.020,flach=.40,bogen=.24*(1 if not fl else .6),tip=3.5,seg=22,zacken=0,mitte=(sn(az)*.92,.05,1.05),wurzel=.40)
    for az in np.arange(-58,59,10.5): zug(f,az+f.r.uniform(-2,2),an(az)+13,(180-az*.55,-12),.105 if not fl else .080,hoch=.088*v*max(.34,cs(az*1.1)),auf=.036 if not fl else .017,ab=.030 if not fl else .022,flach=.42,bogen=.22*(1 if not fl else .6),tip=3,seg=20,zacken=0,mitte=(sn(az)*.88,.18,1.05))
    for az in(-47,-29,-13,6,21,38,52): zug(f,az,an(az)+7,(180-az*.55,-6),.020 if not fl else .015,hoch=.112*v*max(.32,cs(az*1.12)),auf=.034 if not fl else .022,ab=.03 if not fl else .022,flach=.6,bogen=.24*(1 if not fl else .6),tip=2.2,seg=22,zacken=0,mitte=(sn(az)*.92,.05,1.05),ton=1.0)
    if not kurz:
        for q in(1,-1):
            for az in(71,78,86,94,103,113,124,137,152):
                for k in((2,13,25) if not fl else (2,11,20,30,40,51)): zug(f,q*az,rand(f,q*az,k),(q*(158+az*.10),-30+k*.4),.088 if not fl else .070,hoch=.010 if not fl else .004,auf=.010+k*.0005,ab=.022 if not fl else .014,flach=.34 if not fl else .28,tip=3.5,zacken=0,seg=16)
    f.reihe(-18,118,242,11,(.30,1,0),(.40 if not kurz else .20)*nk,.13 if not fl else .105,(0,.42,-.95) if not fl else (0,.12,-1),flach=.32,auf=.018 if not fl else .012,ab=.045 if not fl else .022,jit=.04,tip=2.2,seg=14)
    if not kurz and nk>.6: f.reihe(-6,126,234,9,(.35,1,0),.44*nk,.13,(0,.55,-.9),flach=.32,auf=.030,ab=.06,jit=.05,tip=2.2,seg=14)
def f_geltflach(f): f_gelt(f,False,.13,.42)
def f_geltflachkurz(f): f_gelt(f,True,.13,.70)
def f_geltmittel(f): f_gelt(f,False,.38,.55)
def f_geltkurz(f): f_gelt(f,True)
STIL=dict(geltflach=f_geltflach,geltflachkurz=f_geltflachkurz,geltmittel=f_geltmittel,gelt=f_gelt,geltkurz=f_geltkurz,wild=f_wild,samurai=f_samurai,kurz=f_kurz,maehne=f_maehne,scheitel=f_scheitel,dreads=f_dreads,zurueck=f_zurueck,zurueckglatt=lambda f:f_zurueck(f,False),grau=f_grau,mara=f_mara,lang=f_lang,iro=f_iro,jung=f_jung,dreadslang=f_dreadslang,flamme=f_flamme,dutt=f_dutt,zoepfe=f_zoepfe,seite=f_seite,dreadshoch=f_dreadshoch,wiking=f_wiking,locken=f_locken,glatze=f_glatze,halb=f_halb)
def haar_mat(name,c,st=.35,glanz=0.0):
    """grosse ruhige Flaechen, ein weicher Glanzbogen in fester Hoehe, kein Glitzern"""
    def fn(n):
        t=n.add('ShaderNodeAttribute',attribute_name='haart').outputs['Fac']; b=n.mix(n.step(t,.55,.0,0,.45),hexc(c[0]),hexc(c[1])); b=n.mix(n.add('ShaderNodeAttribute',attribute_name='haarton').outputs['Fac'],b,hexc(c[4] if len(c)>4 else c[2]))
        if not glanz: return b
        g=n.add('ShaderNodeAttribute',attribute_name='haarglanz').outputs['Fac']; return n.mix(n.math('MULTIPLY',n.step(g,.35,.45),glanz),b,hexc(c[3]))
    return toon(name,c[0],c[1],c[2],t1=.40,t2=.10,soft=.02,brush=0,rim=st,base_fn=fn,line_id=.35)
GLANZ=dict(gelt=0,geltkurz=0,samurai=.9,scheitel=.7,lang=.7,jung=.8,zurueck=.6,seite=.7,halb=.8,dutt=.6,mara=.55)
def strichstaerke(o,K):
    g=o.vertex_groups.new(name='strich'); K=np.round(np.array(K),2)
    for k in np.unique(K): g.add(np.where(K==k)[0].tolist(),float(k),'REPLACE')
def baue_haare(S,stil,farben,seed=3,name='Haare'):
    f=Frisur(S,seed); STIL[stil](f); V,F,A=f.welt(); o=mesh_ob(name,V,F); store_rest(o); strichstaerke(o,f.K); at=o.data.attributes.new('haart','FLOAT','POINT'); at.data.foreach_set('value',np.array([a[0] for a in A],np.float32)); at=o.data.attributes.new('haarton','FLOAT','POINT'); at.data.foreach_set('value',np.array(f.T,np.float32))
    P=np.array([tuple(v) for v in f.V]); ph=np.array([a[1] for a in A]); zb=.845+.022*np.sin(ph*3); at=o.data.attributes.new('haarglanz','FLOAT','POINT'); at.data.foreach_set('value',(np.clip(1-np.abs(P[:,2]-zb)/.055,0,1)*np.clip(1-np.abs(P[:,1]+.2)/.45,0,1)**.5).astype(np.float32)); o.data.materials.append(haar_mat('Haar',farben,.35 if not stil.startswith('geltf') and stil!='geltmittel' else .10,glanz=GLANZ.get(stil,0))); return o,A
