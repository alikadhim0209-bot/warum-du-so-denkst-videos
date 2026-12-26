"""20 Waffen: Nunchaku + Riesenschwert + Sense in einem. waffen2.py NR [gross] -> out/s<NR>.jpg
Jede Haelfte: Griff nach unten (Ende bei z=-.66 mit Oese), breite Schwertklinge nach oben, die oben zur Sense (+x) umbiegt; eine Kette verbindet beide Haelften."""
import cv2
from waffen import *
import waffen
GELB=('#7a4a08','#e0a010','#ffe040','#fffbd0'); EIS=('#1a3a7a','#4a9ae0','#a0e4ff','#ffffff')
def form(b=.115,H=1.02,R=.60,D=.46,z0=.0,bauch=0.0,hb=None,kopf=1.0):
    """Schneide (innen) und Ruecken (aussen) der Sensen-Schwertklinge"""
    hb=hb or b; x=lambda k: b+(R-b)*k
    v=kurve([(b*.85,z0),(b*1.0+bauch,H*.26),(b*1.02+bauch*.7,H*.50),(x(.13),H*.68),(x(.42),H*.760),(x(.76),H*.690),(R,H-D)],80)
    h=kurve([(R,H-D),(x(.985),H*.735),(x(.80),H*.90*kopf),(x(.45),H*1.01*kopf),(0,H*1.03*kopf),(-hb*.95,H*.93),(-hb*1.12,H*.70),(-hb*1.0,H*.35),(-hb*.85,z0)],90); return v,h
def kante(seg,w,d,mat,ziel):
    """silberne Schneide entlang eines Umrissstuecks; ziel: Punkt im Blatt"""
    seg=np.asarray(seg,float); n=len(seg); W=np.interp(np.linspace(0,1,n),np.linspace(0,1,len(w)),w); T=np.gradient(seg,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; N=np.stack([T[:,1],-T[:,0]],1); q=np.asarray(ziel,float)-seg; s=np.sign(np.sum((N*q).sum(1))); inn=seg+N*(W*s)[:,None]; V=[]
    for i in range(n): o_,q=seg[i],inn[i]; h=min(d*.92,W[i]*.55); mi=o_*.42+q*.58; V+=[(o_[0],0,o_[1]),(mi[0],-h*.62,mi[1]),(q[0],-h,q[1]),(q[0],h,q[1]),(mi[0],h*.62,mi[1])]
    F=[(i*5+a,i*5+(a+1)%5,(i+1)*5+(a+1)%5,(i+1)*5+a) for i in range(n-1) for a in range(5)]+[(4,3,2,1,0),tuple((n-1)*5+a for a in range(5))]; o=mesh_ob('Schneide',V,F,False); o.data.materials.append(mat); fix_normals(o); return inn,o
def spitzform(b=.115,H=.92,R=.60,D=.42,sp=.34,hb=None,z0=0.0):
    """Riesenschwert mit gerader Spitze, aus dem seitlich die Sense waechst: vier Umrissstuecke"""
    hb=hb or b; x=lambda k: b+(R-b)*k
    v=kurve([(b*.85,z0),(b*1.0,H*.26),(b*1.02,H*.50),(x(.13),H*.68),(x(.42),H*.755),(x(.76),H*.680),(R,H-D)],80)
    a=kurve([(R,H-D),(x(.985),H*.735),(x(.80),H*.90),(x(.48),H*.985),(x(.18),H*.99),(b*.86,H*1.06)],60)
    t=(-hb*.10,H+sp); c=kurve([(b*.86,H*1.06),(b*.66,H+sp*.48),t],30); e=kurve([t,(-hb*.86,H+sp*.40),(-hb*1.10,H*.86),(-hb*1.04,H*.45),(-hb*.85,z0)],80); return v,a,c,e
def blatt(T,F,d=.028,mat=None,edge=None,loch=(),wv=(.028,.038,.042,.036,.004),ws=(.004,.030,.030,.026,.010)):
    v,a,c,e=F; mat=mat or T.st; edge=edge or T.ka; zv=(v[len(v)//3]+e[-len(e)//3])/2; iv,o1=kante(v,wv,d,edge,(v[len(v)//2]*.5+a[len(a)//2]*.5)); ic,o2=kante(c,(.004,.028,.004),d,edge,e[len(e)//3]); ie,o3=kante(e,ws,d,edge,v[len(v)//4]); return [flaeche('Blatt',[np.concatenate([iv,a[1:-1],ic,ie[1:]])]+[np.array(l) for l in loch],d,.0035,mat),o1,o2,o3]
umriss=lambda F: np.concatenate([F[0],F[1][1:],F[2][1:],F[3][1:]])
def innen(P,k):
    """Polygon um k nach innen versetzen (ueber ein Rasterbild)"""
    P=np.asarray(P,float); s=900; lo=P.min(0)-.1; hi=P.max(0)+.1; w,h=((hi-lo)*s).astype(int); m=np.zeros((h,w),np.uint8); cv2.fillPoly(m,[((P-lo)*s).round().astype(np.int32)],255); d=cv2.distanceTransform(m,cv2.DIST_L2,5); m=(d>k*s).astype(np.uint8); C,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); C=max(C,key=cv2.contourArea)[:,0].astype(float); n=max(60,min(220,len(C)//6)); C=C[np.linspace(0,len(C),n,endpoint=False).astype(int)]
    for _ in range(3): C=(np.roll(C,1,0)+C*2+np.roll(C,-1,0))/4
    return C/s+lo
def unten(P,z): P=np.asarray(P); return np.stack([P[:,0],np.maximum(P[:,1],z)],1)
def fenster(P,k,g,T,d=.030,rand=None):
    """Glasfenster mit Rand; gibt (Loch, Teile) zurueck"""
    L=innen(P,k)
    return L,[flaeche('Glas',[innen_aus(L,.004)],d*.42,.002,g),flaeche('Rand',[innen_aus(L,.010),L[::-1]],d*1.18,.003,rand or T.br)]
def innen_aus(L,k): T=np.roll(L,-1,0)-np.roll(L,1,0); T/=np.linalg.norm(T,axis=1)[:,None]+1e-9; N=np.stack([T[:,1],-T[:,0]],1); a=np.sum(L[:,0]*np.roll(L[:,1],-1)-np.roll(L[:,0],-1)*L[:,1]); return L+N*k*(1 if a>0 else -1)
def griff(T,mat=None,r=.034,knauf=None,L=.50,reif=None):
    g=reif or T.br; return T.griff(-.05-L,-.04,r,mat or T.ro,.005)+[T.reif(-.035,r*1.55,.020,g),T.reif(-.30,r*1.22,.010,g),dreh([(-L-.095,r*.7),(-L-.085,r*1.35),(-L-.055,r*1.5),(-L-.035,r*1.15)],knauf or g),torus('Oe',T_(0,0,-L-.122)@RX,.030,.0105,T.st,1,1,24,8)]
KE=dict(L=.088,W=.060,r=.0125)
def kreuz(T,O,a=24,zp=-.15,dx=0,dy=.055,tief=.26,weit=1.15,e=-.70,mat=None):
    P,o=paar(O,a,zp,dx,0,dy); p,q=o(0,e); return P+[T.kette([p,(p[0]*weit,0,p[2]-tief*.52),(0,0,p[2]-tief),(q[0]*weit,0,q[2]-tief*.52),q],mat=mat,**KE)]
def vform(T,O,a=7,dx=.27,dy=.03,tief=.24):
    """nebeneinander, Sensen nach aussen"""
    P,o=paar(O,a,0,-dx,0,dy); p,q=o(0,-.70); return P+[T.kette([p,(p[0]*1.0+.03,0,p[2]-tief*.62),(0,0,p[2]-tief),(q[0]*1.0-.03,0,q[2]-tief*.62),q],**KE)]
def haengend(X): return bewege(X,Matrix.Rotation(math.pi,4,'Y'))
def gegen(T,O,dx=.30,a=0,dz=0,mat=None,e=-.70,f=None):
    """eine Haelfte zeigt hoch, die andere runter (Yin und Yang), Kette als S dazwischen"""
    A=join(O,'A'); B=A.copy(); B.data=A.data.copy(); bpy.context.scene.collection.objects.link(B); M=T_(-dx,0,-.17+dz)@RY(a)@Matrix.Scale(-1,4,(1,0,0)); D=Matrix.Rotation(math.pi,4,'Y'); bewege([A],M); bewege([B],D@M); p=M@Vector((0,0,e)); q=D@p
    if f:
        for i,m in enumerate(B.data.materials):
            if m.name.split('.')[0] in f: B.data.materials[i]=f[m.name.split('.')[0]]
    return [A,B]+[T.kette([p,(p.x*.72,0,p.z-.10),(p.x*.30,0,p.z+.02),(p.x*.10,0,p.z*.45),(q.x*.10,0,q.z*.45),(q.x*.30,0,q.z-.02),(q.x*.72,0,q.z+.10),q],mat=mat,**KE)]
def stab(T,O,w=45,l=.10,mat=None,e=-.70,spiegel=False):
    """beide Haelften in einer Linie: Doppelsense"""
    A=join(O,'A'); B=A.copy(); B.data=A.data.copy(); bpy.context.scene.collection.objects.link(B); M=RY(w)@T_(0,0,-e+l); D=Matrix.Rotation(math.pi,4,'Y'); bewege([A],M); bewege([B],D@M); p=M@Vector((0,0,e)); q=D@p; u=Vector((p.z,0,-p.x)).normalized()*.05; return [A,B]+[T.kette([p,p*.4+u,q*.4-u,q],mat=mat,**KE)]
def sockel(T,b=.13,mat=None,h=.055): return [flaeche('Sockel',[np.array([(-b,-.012),(-b*1.12,h*.6),(-b*.8,h*1.4),(0,h*1.9),(b*.8,h*1.4),(b*1.12,h*.6),(b,-.012),(0,-.040)])],.044,.008,mat or T.br)]
def rad(T,R=.17,z=.0,mat=None,n=8):
    O=[ring_platte(R,.017,.030,mat or T.ho,(0,z)),ring_platte(R,.006,.034,T.br,(0,z)),dreh([(-.050,.030),(-.044,.040),(.044,.040),(.050,.030)],T.br,T_(0,0,z)@RX)]
    for i in range(n): O.append(dreh([(.03,.010),(R-.02,.011),(R+.03,.011),(R+.045,.017),(R+.075,.014),(R+.088,.006)],mat or T.ho,T_(0,0,z)@RY(360*i/n+180/n),12))
    return O
# ------------------------------------------------------------------ 20 Entwuerfe
def s1(T):
    g=leucht('Glut',TUERKIS,True); F=spitzform(.150,.90,.68,.44,.52); L,G=fenster(umriss(F),.066,g,T); O=griff(T,T.wr)+blatt(T,F,loch=[L])+G+sockel(T,.135)
    for z,k in((.34,.8),(.54,.95),(.74,1.0)): O.append(zacke((-.135,z),(-.245*k,z+.11),.052,.024,T.st,(-.01,.03)))
    return kreuz(T,O,27,-.12)
def s2(T):
    v,h=form(.075,1.06,.60,.56,kopf=.98); g=leucht('Glut',TUERKIS); O=griff(T,T.ro)+klinge(v,h,[.024,.030,.040,.040,.004],.030,T.st,T.ka); v2=kurve([(-.05,.70),(-.18,.80),(-.30,.72),(-.36,.52)],40); h2=kurve([(-.36,.52),(-.385,.74),(-.28,.93),(-.05,1.03)],30); O+=klinge(v2,h2,[.030,.036,.030,.004],.028,T.st,T.ka)
    for x,z,w in((.60,.50,-20),(-.36,.52,14)): O+=bewege(klinge([(-.075,.02),(-.045,-.01),(0,-.13)],[(0,-.13),(.045,-.01),(.075,.02),(0,.075)],[.012,.018,.003],.030,T.st,T.ka),T_(x,0,z+.03)@RY(-w))
    O+=[streifen([(0,.10),(.012,.30),(-.010,.50),(.0,.72),(.05,.88)],[.006,.024,.028,.024,.006],.0325,g),dreh([(-.27,.020),(-.255,.036),(-.03,.029),(.03,.029),(.255,.036),(.27,.020)],T.ho,T_(0,0,.10)@RY(90)),T.reif(-.21,.042,.014,None,T_(0,0,.10)@RY(90)),T.reif(.21,.042,.014,None,T_(0,0,.10)@RY(90)),T.reif(.0,.050,.030,None,T_(0,0,.10)@RY(90))]+sockel(T,.085); return haengend(kreuz(T,O,31,-.34,dy=.06))
def s3(T):
    hai=cloth_mat('Hai','#7f98b0','#3d4f70','#182038',1.0,.5,.7,.4,'#5c7692'); g=leucht('Glut',ROT); v,h=form(.125,1.04,.68,.40,bauch=.0); O=griff(T,T.le)+[flaeche('Leib',[np.concatenate([v,h[1:-1]])],.034,.010,hai)]+sockel(T,.125,T.kn)
    d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(v,axis=0),axis=1))]; N=einwaerts(v,-1.0)-v; N*=np.sign((N[10]*np.array([1,0])).sum())
    for s_ in np.arange(.10,d[-1]*.97,.082): j=int(np.searchsorted(d,s_)); p=v[j]; q=p+N[j]*(.105-.045*s_/d[-1])+np.array([0,.012]); O.append(zacke(p-N[j]*.03,q,.036,.017,T.kn))
    for i,x in enumerate((-.05,.0,.05)): O.append(streifen([(x-.03,.60-.0*i),(x,.52),(x-.012,.42)],[.004,.016,.004],.0365,g))
    O+=[kugel((.20,-.030,.885),.032,g),kugel((.20,.030,.885),.032,g)]; f=kurve([(-.12,.72),(-.22,.80),(-.36,.80)],16); r=kurve([(-.36,.80),(-.26,.66),(-.215,.50),(-.13,.36)],20); O+=[flaeche('Flosse',[np.concatenate([f,r[1:]])],.018,.006,hai)]; return kreuz(T,O,24,-.12)
def s4(T):
    g=leucht('Glut',TUERKIS); g2=leucht('Feuer',ORANGE); F=spitzform(.135,.84,.60,.44,.40); L,G=fenster(umriss(F),.062,g,T); O=griff(T,T.wr)+blatt(T,F,loch=[L])+G+sockel(T,.125)
    for z,k in((.26,.8),(.44,1.0),(.62,1.1)): O.append(zacke((-.125,z),(-.225*k,z+.13*k),.056,.024,T.st,(-.03,.0)))
    return gegen(T,O,.265,0,.08,f={'Glut':g2})
def s5(T):
    g=leucht('Glut',GRUEN); w=[(0,-.02),(-.05,.25),(-.07,.55),(-.02,.82),(.14,1.0),(.36,1.02),(.56,.86),(.64,.60)]; O=griff(T,T.le,reif=T.kn)+[rohr(w,lambda t: .072*(1-t)**.55*(1+.10*np.sin(t*62))+.003,T.kn,18,.75,120)]
    C=kurve(w,200)
    for i,(t,l) in enumerate(((.16,.40),(.27,.44),(.38,.42),(.49,.36))): p=C[int(t*199)]; O.append(rohr([p,(p[0]+l*.55,p[1]+.075),(p[0]+l*.98,p[1]+.015),(p[0]+l*1.08,p[1]-.13)],lambda t: .031*(1-t)**.6+.001,T.kn,12,.8,40))
    v=kurve([(-.09,.0),(-.205,.24),(-.245,.55),(-.19,.86),(-.02,1.09),(.10,1.16)],60); h2=kurve([(.10,1.16),(.03,1.02),(-.07,.82),(-.11,.55),(-.09,.25),(-.04,.0)],50); O+=klinge(v,h2,[.030,.046,.050,.040,.004],.022,T.st,T.ka)
    for t in(.13,.24,.35,.46,.58): p=C[int(t*199)]; O.append(kugel((p[0],-.055,p[1]),.020,g))
    P,o=paar(O,-8,0,.42,0,.03); a,b=o(0,-.70); return P+[T.kette([a,(a[0]*.92,0,a[2]-.16),(0,0,a[2]-.24),(b[0]*.92,0,b[2]-.16),b],**KE)]
def s6(T):
    kr=cloth_mat('Krake','#8a4fb8','#46246e','#1c0c38',.8,.6,.7,.45,'#6a3a9c'); sg=cloth_mat('Saugnapf','#f6c2cc','#b0709a','#5a2c5c',1,.4,.7,.2,'#e8a0b8'); g=leucht('Glut',ROSA); v_=kurve([(.115,.0),(.140,.40),(.105,.84),(-.01,1.16)],60); e_=kurve([(-.01,1.16),(-.125,.84),(-.140,.40),(-.115,.0)],60); iv,o1=kante(v_,(.012,.040,.036,.004),.026,T.ka,(0,.4)); ie,o2=kante(e_,(.004,.036,.040,.012),.026,T.ka,(0,.4)); O=griff(T,T.le)+[flaeche('Blatt',[np.concatenate([iv,ie[1:]])],.026,.0035,T.st),o1,o2]+sockel(T,.13)
    n=170; K=[]; 
    for i in range(n):
        t=i/(n-1); a=t*2*math.pi*1.768+1.2; z=-.02+t*.86; u=max(0,(t-.80)/.20); K.append((math.cos(a)*.170*(1-u*.3),math.sin(a)*.085,z))
    K=K[::6]; e=K[-1]; K+=[(.19,-.03,.99),(.36,.0,1.02),(.54,.0,.94),(.635,.0,.77),(.61,.0,.60)]; r=lambda t: .058*(1-t)**.60+.010; O.append(rohr(K,r,kr,18,1,240,True,(.1,1,.05)))
    C=kurve(np.array(K,float),500); d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]; s_=.12
    while s_<d[-1]*.97:
        j=int(np.searchsorted(d,s_)); rr=float(r(np.array(j/499))); k=max(rr*.50,.007); c=Vector(C[j]); t_=Vector(C[min(j+1,499)]-C[j-1]).normalized(); vorn=Vector((0,-1,0)); n_=(vorn-t_*vorn.dot(t_)).normalized(); 
        if c.x>.20 and c.z>.9 or j>430: n_=(n_*.6+Vector((-t_.z,0,t_.x))*-.8).normalized()
        if c.y<.02: O.append(dreh([(-.004,k),(k*.34,k),(k*.40,k*.80),(k*.20,k*.45)],sg,Matrix.Translation(c+n_*rr*.95)@n_.to_track_quat('Z','Y').to_matrix().to_4x4(),12))
        s_+=k*2.5
    O+=klinge(kurve([(.565,.70),(.52,.52),(.44,.36),(.31,.25)],30),kurve([(.31,.25),(.50,.34),(.62,.50),(.665,.70)],24),[.012,.030,.030,.003],.020,T.st,T.ka)+[T.reif(0,.052,.022,None,T_(.614,0,.695)@RY(8)),kugel((0,-.055,.03),.026,g)]; return kreuz(T,O,27,-.16,dy=.13)
def s7(T):
    g=leucht('Glut',GELB); v=np.array([(.10,.0),(.150,.34),(.060,.36),(.185,.72),(.345,.70),(.300,.62),(.700,.42)]); h=np.array([(.700,.42),(.480,.80),(.540,.86),(.180,1.06),(.02,1.10),(-.06,.86),(-.155,.88),(-.110,.50),(-.200,.52),(-.105,.0)]); f=lambda P,n: np.concatenate([np.linspace(a,b,n,endpoint=False) for a,b in zip(P[:-1],P[1:])]+[P[-1:]]); v,h=f(v,8),f(h,6); s_=metal('Nacht','#4a4478','#262048','#0e0b20',.0,.3); O=griff(T,T.le)+klinge(v,h,[.026,.030,.030,.030,.004],.028,s_,T.ka)+sockel(T,.115)
    P=np.array([(-.02,.10),(.035,.36),(-.055,.40),(.045,.74),(-.015,.77),(.20,.93),(.42,.80),(.34,.795),(.54,.60)]); q=[]
    for i,(x,z) in enumerate(P): q.append(np.array([x,z]))
    O.append(streifen_eckig(q,[.006,.040,.040,.048,.048,.044,.036,.030,.004],.0305,g)); return kreuz(T,O,23,-.14)
def streifen_eckig(K,w,d,mat):
    K=np.array(K,float); T_n=np.zeros_like(K); D=np.diff(K,axis=0); D/=np.linalg.norm(D,axis=1)[:,None]; n=np.stack([-D[:,1],D[:,0]],1); M=np.concatenate([n[:1],(n[:-1]+n[1:]),n[-1:]]); M/=np.maximum(np.linalg.norm(M,axis=1),.75)[:,None]; w=np.array(w)[:,None]/2; return flaeche('Blitz',[np.concatenate([K+M*w,(K-M*w)[::-1]])],d,.002,mat)
def s8(T):
    g=leucht('Glut',VIOLETT); v,h=form(.110,1.06,.62,.72,kopf=1.0); O=griff(T,T.ro)+klinge(v,h,[.026,.034,.040,.038,.004],.028,T.st,T.ka)+sockel(T,.115); N=einwaerts(h,1.0)-h; N*=np.sign(N[60]@np.array([-1,0])) ; d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(h,axis=0),axis=1))]
    for s_ in np.arange(.10,d[-1]*.93,.098): j=int(np.searchsorted(d,s_)); p=h[j]; t=(h[min(j+1,len(h)-1)]-h[j-1]); t/=np.linalg.norm(t); O.append(flaeche('Zahn',[np.array([p-t*.052-N[j]*.03,p-t*.060+N[j]*.088,p+t*.050-N[j]*.03])],.018,.005,T.ka))
    L=innen(np.concatenate([v,h[1:]]),.066); O.append(flaeche('Glut',[L],.0305,.002,g)); return kreuz(T,O,27,-.14)
def s9(T):
    g=leucht('Glut',GRUEN); v,h=form(.140,1.05,.66,.46); P=np.concatenate([v,h[1:]]); O=griff(T,T.wr)+klinge(v,h,[.032,.044,.050,.040,.004],.026,T.ho,T.ka); I=innen(P,.050)
    for z in(.27,.47,.67): xs=[-.150,.150]; O.append(streifen([(-.152,z),(0,z+.006),(.128,z)],[.030,.030,.030],.034,T.br)); O+=[dreh([(-.040,.010),(.040,.010)],T.st,T_(x,0,z)@RX,10) for x in(-.115,-.04,.04,.10)]
    for K in([(-.05,.10),(-.05,.45),(-.05,.80),(.04,.93)],[(.045,.10),(.050,.50),(.075,.72),(.22,.86),(.42,.84)]): O.append(streifen(K,[.004,.008,.008,.004],.0275,cloth_mat('Fuge','#3a1c1c','#200e14','#100610')))
    O+=[torus('Bull',T_(.12,0,.865)@RX,.050,.014,T.br,1,1,28,8),dreh([(-.036,.048),(.036,.048)],g,T_(.12,0,.865)@RX)]+rad(T,.165,.02)+[streifen([(-.13,.95),(-.24,1.00),(-.33,.93),(-.36,.80)],[.060,.052,.036,.004],.022,T.br)]; return kreuz(T,O,25,-.10,dy=.075)
def s10(T):
    g=leucht('Glut',EIS); horn=T.kn; Z=lambda t: .062*(1-t)**.9+.004; H=[(0,-.02),(0,.6),(0,1.30)]; O=griff(T,T.ro)+[rohr(H,Z,g,18,1,60)]; n=260; K=[(math.cos(t*30)*(Z(t)+.002),math.sin(t*30)*(Z(t)+.002),-.02+1.30*t) for t in np.linspace(0,.985,n)]; P=[Vector(p) for p in K]; O.append(rohr_frei(K,lambda t: .020*(1-t)**.7+.002,horn))
    v=kurve([(.05,.42),(.22,.60),(.42,.62),(.60,.48),(.68,.26)],50); h=kurve([(.68,.26),(.70,.52),(.56,.78),(.30,.88),(.05,.80)],40); O+=klinge(v,h,[.030,.044,.046,.036,.004],.024,T.st,T.ka); v2=kurve([(-.05,.06),(-.200,.16),(-.215,.50),(-.17,.80),(-.05,1.02)],50); h2=kurve([(-.05,1.02),(-.055,.7),(-.050,.4),(-.05,.06)],30); O+=klinge(v2,h2,[.020,.050,.056,.044,.006],.022,T.st,T.ka)
    O+=[T.reif(.08,.082,.030),T.reif(.42,.066,.020),T.reif(.80,.050,.018),kugel((.0,-.075,.08),.024,g)]; return vform(T,O,7,.30)
def rohr_frei(K,r,mat): return rohr(K,r,mat,8,1,len(K)*2,True,(.13,.31,.94))
def s11(T):
    sch=cloth_mat('Panzer','#dd4a30','#8a1f2a','#36101e',.7,.6,.7,.45,'#b0342a'); g=leucht('Glut',ORANGE); O=griff(T,T.le); arm=[(0,-.01),(.0,.20),(-.02,.42)]; O.append(rohr(arm,lambda t: .085+.055*np.sin(np.pi*t),sch,20,.6,40)); O.append(rohr([(-.02,.40),(-.10,.62),(-.03,.86),(.18,1.02),(.42,.98),(.60,.78),(.64,.52)],lambda t: (.125*np.sin(np.pi*np.clip(t*.86+.14,0,1))**.7+.002),sch,20,.55,90)); O.append(rohr([(.04,.40),(.18,.44),(.32,.54),(.38,.70)],lambda t: .080*(1-t)**.7+.001,sch,18,.6,50))
    for K,rr,t0,t1,n_,l in(([(-.02,.40),(-.10,.62),(-.03,.86),(.18,1.02),(.42,.98),(.60,.78),(.64,.52)],lambda t: .125*np.sin(np.pi*np.clip(t*.86+.14,0,1))**.7,.30,.86,8,.085),([(.04,.40),(.18,.44),(.32,.54),(.38,.70)],lambda t: .080*(1-t)**.7,.42,.86,4,.055)):
        C=kurve(K,200); M=np.array((.24,.72)); N=einwaerts(C,1.0)-C
        for t in np.linspace(t0,t1,n_): j=int(t*199); q=N[j]*np.sign(N[j]@(M-C[j])); p=C[j]+q*rr(t)*.80; O.append(zacke(p,p+q*(l*(1.15-.5*t)+.03),.030,.018,T.kn))
    for p,q in(((-.12,.55),(-.255,.62)),((-.125,.75),(-.255,.88)),((-.02,.96),(-.09,1.10)),((.18,1.06),(.16,1.20)),((.40,1.04),(.44,1.17)),((-.11,.25),(-.22,.27))): O.append(zacke(p,q,.044,.030,sch))
    v=kurve([(-.115,.02),(-.24,.20),(-.29,.45),(-.25,.68)],36); 
    v=kurve([(.665,.80),(.72,.55),(.66,.32),(.50,.16)],36); h=kurve([(.50,.16),(.58,.36),(.61,.56),(.57,.80)],26); O+=klinge(v[::-1][::-1],h,[.010,.034,.036,.003],.022,T.st,T.ka); O+=[dreh([(-.095,.036),(-.088,.054),(.088,.054),(.095,.036)],T.br,T_(.0,0,.43)@RX),kugel((0,-.095,.43),.032,g),T.reif(.02,.100,.026),T.reif(.13,.112,.016)]; return haengend(kreuz(T,O,17,-.42,dy=.075))
def s12(T):
    gr=cloth_mat('Drache','#3f9a72','#1f4a4a','#0a1c26',.8,.6,.7,.45,'#2c7458'); g=leucht('Glut',GELB); O=griff(T,T.ro); C=kurve([(0,.02),(-.03,.30),(-.03,.60),(.06,.86),(.26,1.00),(.46,.92),(.60,.70)],300); O.append(rohr(C[::12],lambda t: .030*(1-t)+.008,g,10,1,80)); d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]; n=9
    for i in range(n):
        a=d[-1]*(.02+.90*i/n); b=a+d[-1]*.082; ja,jb=int(np.searchsorted(d,a)),int(np.searchsorted(d,b)); A,B=C[ja],C[jb]; t=(B-A)/np.linalg.norm(B-A); N=np.array([-t[1],t[0]]); w=.150*(1-.55*(i/n)**1.4); O.append(flaeche('Wirbel',[np.array([A+N*w*.80,A+N*w*1.25-t*.045,B+N*w*.92,B-N*w*.80,A-N*w*.95-t*.012])],.032,.008,gr if i%2==0 else T.st)); q=(A+B)/2; O+=[zacke(q+N*w*.8,q+N*(w+.085)-t*.045,.036,.022,T.kn),flaeche('Kante',[np.array([B-N*w*.76,A-N*w*.90-t*.010,A-N*(w*.95+.040)-t*.020,B-N*(w*.80+.036)])],.016,.005,T.ka)]
    v=kurve([(.50,.80),(.58,.62),(.55,.40),(.42,.22)],36); h=kurve([(.42,.22),(.60,.36),(.70,.58),(.68,.80),(.60,.90)],30); O+=klinge(v,h,[.016,.036,.034,.003],.022,T.st,T.ka)+sockel(T,.10); return gegen(T,O,.27,0,.10)
def s13(T):
    g=leucht('Glut',VIOLETT); O=blatt(T,spitzform(.110,.90,.60,.46,.56),.022)+[streifen([(-.02,.12),(.0,.40),(-.01,.62),(.09,.77),(.30,.81),(.48,.70)],[.004,.020,.024,.024,.018,.003],.0245,g)]+sockel(T,.095)+T.griff(-.42,-.02,.028,T.wr,.005)+[T.reif(-.02,.042,.016),T.reif(-.42,.040,.016),torus('Auge',T_(0,0,-.545)@RX,.105,.024,T.st,1,1,36,10)]
    P,o=paar(O,20,.10,dy=.030); a,b=o(0,-.66); s_=o(0,.10)[0]; return P+[dreh([(-.085,.040),(-.075,.062),(.075,.062),(.085,.040)],T.br,T_(0,0,s_[2])@RX),kugel((0,-.085,s_[2]),.036,g),T.kette([a,(a[0]*.95,0,a[2]-.13),(0,0,a[2]-.22),(b[0]*.95,0,b[2]-.13),b],**KE)]
def s14(T):
    g=leucht('Glut',TUERKIS); hell=metal('Hellgold','#f4d27a','#a8703a','#3a2018',.0,.6); O=griff(T,T.ro); O+=[flaeche('NadelL',[np.array([(0,1.26),(-.125,.40),(-.030,-.02),(0,-.02)])],.026,.006,T.br),flaeche('NadelR',[np.array([(0,1.26),(.125,.40),(.030,-.02),(0,-.02)])],.026,.006,hell)]
    O+=[ring_platte(.225,.020,.024,T.st,(0,.40)),ring_platte(.225,.006,.028,T.br,(0,.40)),dreh([(-.045,.050),(-.038,.066),(.038,.066),(.045,.050)],T.st,T_(0,0,.40)@RX),kugel((0,-.040,.40),.040,g)]
    for w in(90,270): O.append(bewege([flaeche('Z',[np.array([(-.042,.05),(0,.31),(.042,.05)])],.022,.005,hell)],T_(0,0,.40)@RY(w))[0])
    for w in(45,135,225,315): O.append(bewege([flaeche('Z',[np.array([(-.030,.05),(0,.19),(.030,.05)])],.020,.005,T.st)],T_(0,0,.40)@RY(w))[0])
    v=kurve([(.05,.76),(.24,.86),(.44,.80),(.60,.62),(.66,.38)],50); h=kurve([(.66,.38),(.72,.66),(.60,.92),(.36,1.08),(.04,1.06)],40); O+=klinge(v,h,[.026,.042,.044,.034,.004],.020,T.st,T.ka)+[streifen([(.10,.93),(.30,.96),(.48,.87),(.61,.68)],[.004,.018,.018,.004],.022,g)]+sockel(T,.085); return vform(T,O,8,.27)
def s15(T):
    sw=metal('Schwarz','#3a3546','#1c1722','#09070d',.0,.35); g=leucht('Glut',ROT); w=np.radians(np.linspace(246,66,110)); t=np.linspace(0,1,110); Z=np.array((0,.52)); ri=.415+.03*t; ro=ri+.235*(1-t**2.4)**.8+.004; P=lambda r: Z+np.stack([np.cos(w)*r,np.sin(w)*r],1); v,h=P(ri),P(ro)[::-1]; L=innen(np.concatenate([v,h[1:]]),.070)
    O=klinge(v,h,[.020,.040,.044,.036,.004],.028,sw,T.ka)+[flaeche('Glut',[L],.0305,.002,g)]
    for k,l in((14,.13),(30,.16),(46,.18),(62,.16),(78,.13),(92,.09)): p=P(ro)[k]; n=(p-Z)/np.linalg.norm(p-Z); O.append(zacke(p-n*.03,p+n*l+np.array([.0,.04]),.052,.024,sw))
    p0=(v[2]+h[-3])/2; O+=bewege(griff(T,T.ro,reif=sw,knauf=sw)+sockel(T,.12,sw),T_(p0[0],0,p0[1]-.02)@RY(9)); M=T_(p0[0],0,p0[1]-.02)@RY(9); P_,o=paar(O,0,0,0,0,.03); e=M@Vector((0,0,-.70)); a,b=o(e.x,e.z)
    return P_+[T.kette([a,(a[0]*.95,0,a[2]-.15),(0,0,a[2]-.23),(b[0]*.95,0,b[2]-.15),b],**KE),kugel((0,0,.52),.165,g),ring_platte(.180,.016,.034,sw,(0,.52))]+[bewege([zacke((0,.18),(0,.30 if i%2 else .26),.046,.022,T.br if i%2 else sw)],T_(0,0,.52)@RY(i*30))[0] for i in range(12)]
def s16(T):
    g=leucht('Glut',GRUEN); O=griff(T,T.le)+blatt(T,spitzform(.125,.94,.72,.28,.50),.024)+sockel(T,.115); L=[(-.045,.20),(-.045,.38),(-.045,.56)]
    for z in(.20,.36,.52,.68): O.append(flaeche('Rune',[np.array([(-.010,z+.062),(.030,z),(-.010,z-.062),(-.050,z)])],.0265,.003,g))
    X=[T.kette([(.708,.72),(.708,.60),(.708,.50)],.052,.036,.0075),dreh([(.425,.030),(.445,.075),(.462,.070),(.505,.012)],T.br,T_(.708,0,0)),dreh([(.235,.062),(.330,.076),(.425,.062)],g,T_(.708,0,0)),dreh([(.195,.040),(.212,.082),(.235,.078)],T.br,T_(.708,0,0)),dreh([(.135,.004),(.195,.026)],T.br,T_(.708,0,0))]+[rohr([(.708+math.cos(a)*.066,math.sin(a)*.066,.230),(.708+math.cos(a)*.086,math.sin(a)*.086,.330),(.708+math.cos(a)*.066,math.sin(a)*.066,.430)],.0070,T.st,6,1,8) for a in np.arange(6)*math.pi/3+.3]; O+=bewege(X,T_(.708,0,.70)@RY(-20)@T_(-.708,0,-.70))
    return kreuz(T,O,20,-.16)
def s17(T):
    ro=cloth_mat('Rochen','#2f5f96','#1a2f5e','#0a1230',.8,.6,.7,.45,'#244a7c'); ba=cloth_mat('Bauch','#eef2f4','#9aa8c4','#4a5480',.8,.5,.7,.3,'#cdd8e4'); g=leucht('Glut',TUERKIS); v=kurve([(.085,.0),(.105,.24),(.18,.44),(.36,.52),(.56,.46),(.70,.26)],70); h=kurve([(.70,.26),(.66,.56),(.50,.82),(.24,1.00),(-.02,1.06),(-.20,.96),(-.265,.74),(-.215,.45),(-.12,.24),(-.085,.0)],80); O=griff(T,T.wr)+klinge(v,h,[.020,.030,.044,.040,.004],.024,ro,T.ka)+sockel(T,.095)
    for p,k in(((-.02,.84),.036),((.13,.80),.030),((.27,.73),.026),((.40,.65),.020),((.51,.55),.015),((-.10,.68),.028),((.03,.64),.026),((.17,.60),.018),((-.03,.48),.020),((-.0,.33),.015)): O.append(dreh([(-.0275,k),(.0275,k)],g,T_(p[0],0,p[1])@RX,18))
    O+=[rohr([(.02,1.03),(.06,1.13),(.13,1.17)],lambda t:.034*(1-t)**.6+.002,ro,12,.7,20),rohr([(-.10,1.02),(-.12,1.13),(-.09,1.20)],lambda t:.034*(1-t)**.6+.002,ro,12,.7,20)]; return gegen(T,O,.25,0,.09)
def s18(T):
    ko=cloth_mat('Koralle','#f0607a','#9a2a5a','#42122e',.7,.6,.7,.4,'#d84a6c'); pe=cloth_mat('Perle','#f8e8ee','#c08bb0','#5a3468',.8,.6,.7,.35,'#ecc4d4'); g=leucht('Glut',ROSA); v,h=form(.110,1.04,.62,.50); O=griff(T,T.wr)+klinge(v,h,[.028,.036,.042,.036,.004],.024,pe,T.ka)+sockel(T,.11,ko)
    def ast(p,w,l,r,n): 
        q=(p[0]+math.cos(w)*l,p[1]+math.sin(w)*l); m=((p[0]+q[0])/2+.012*math.sin(w*7),(p[1]+q[1])/2); O.append(rohr([p,m,q],lambda t: r*(1-.45*t),ko,10,.9,14)); O.append(kugel((q[0],0,q[1]),r*.62,ko))
        if n: ast(q,w+.55,l*.72,r*.62,n-1); ast(q,w-.50,l*.78,r*.62,n-1)
    ast((-.09,.20),2.75,.12,.030,1); ast((-.10,.46),2.60,.15,.036,2); ast((-.10,.76),2.35,.16,.038,2); ast((.04,1.00),1.75,.12,.032,2); ast((.30,.98),1.15,.10,.026,1)
    O+=[kugel((x,-.018,z),r,ko) for x,z,r in((.0,.24,.030),(.0,.42,.036),(-.005,.61,.042),(.045,.80,.046),(.19,.89,.038),(.33,.87,.030),(.44,.79,.022))]; return kreuz(T,O,24,-.14,dy=.06)
def zahnrad(R,n,d,mat,M,loch=.35): a=np.linspace(0,2*np.pi,n*8,endpoint=False); r=R*(1+.13*np.clip(np.sin(a*n)*3,-1,1)); P=np.stack([M[0]+np.cos(a)*r,M[1]+np.sin(a)*r],1); b=np.linspace(0,2*np.pi,40,endpoint=False); return flaeche('Zahnrad',[P,np.stack([M[0]+np.cos(b)*R*loch,M[1]+np.sin(b)*R*loch],1)[::-1]],d,.005,mat)
def s19(T):
    g=leucht('Glut',ORANGE); v,h=form(.120,1.06,.64,.50); du=cloth_mat('Tiefe','#33202a','#1c1018','#0c060c'); L,F=fenster(np.concatenate([v,h[1:]]),.050,du,T,.028,T.st); O=griff(T,T.le)+klinge(v,h,[.026,.032,.038,.034,.004],.028,T.br,T.ka,[L])+F
    for (x,z),R,n,m in(((-.005,.17),.090,10,T.st),((.020,.350),.080,9,T.br),((-.020,.52),.075,9,T.st),((.005,.70),.088,10,T.br),((.13,.855),.080,9,T.st),((.30,.885),.070,8,T.br),((.435,.815),.055,8,T.st)): O+=[zahnrad(R,n,.022,m,(x,z)),dreh([(-.030,R*.30),(.030,R*.30)],g,T_(x,0,z)@RX,16)]
    O+=[zahnrad(.165,14,.034,T.br,(0,.0),.62),zahnrad(.095,10,.030,T.st,(0,0),.3),kugel((0,-.034,.0),.028,g)]; return kreuz(T,O,24,-.10,dy=.07)
def s20(T):
    g=leucht('Glut',TUERKIS,True); F=spitzform(.215,1.02,.94,.52,.42); L,G=fenster(umriss(F),.076,g,T,.034); O=T.griff(-.31,-.04,.046,T.wr,.006)+[T.reif(-.31,.062,.018),dreh([(-.375,.026),(-.36,.056),(-.325,.058)],T.br),torus('Oe',T_(0,0,-.405)@RX,.034,.012,T.st,1,1,24,8)]+blatt(T,F,.030,loch=[L],wv=(.034,.046,.052,.042,.004),ws=(.004,.036,.038,.034,.012))+G
    for z,k in((.34,1.1),(.56,1.35),(.80,1.5)): O.append(flaeche('Welle',[hk(z,1.35*k,.0,.12)*[-1,1]-[.205,0]],.026,.006,T.st))
    O+=rad(T,.225,.0); return stab(T,O,45,.07,e=-.44)
W=[(s1,'Flutsense','Im Fenster schwappt das Meer','#7a2f3c'),(s2,'Ankersense','Zwei Riesenanker mit Klingen','#2b5672'),(s3,'Haisense','Der Kopf ist ein Hai mit Zähnen','#3f5a4a'),(s4,'Feuer und Flut','Eine Hälfte Feuer, eine Wasser','#4a4468'),(s5,'Walrippe','Aus dem Skelett eines Wals','#6a3a30'),
 (s6,'Krakensense','Ein Arm umschlingt das Schwert','#2a6458'),(s7,'Gewittersense','Zackenklinge voller Blitze','#6a2f58'),(s8,'Sägemond','Sense mit Sägezähnen','#a05a2a'),(s9,'Geisterschiff','Schiffsplanken mit Steuerrad','#31506e'),(s10,'Narwalsense','Mit gedrehtem Horn','#3a3f80'),
 (s11,'Krabbensense','Riesige Schere mit Sensenklinge','#1f6470'),(s12,'Drachenwirbel','Klinge aus neun Wirbeln','#7a3a4a'),(s13,'Schicksalssense','Zusammen eine Riesenschere','#7a5a22'),(s14,'Kompasssense','Schwert als Kompassnadel','#7a2f3c'),(s15,'Schwarze Sonne','Zwei Sicheln um eine Sonne','#8a7060'),
 (s16,'Irrlicht','Mit Geisterlaternen','#5b3d6c'),(s17,'Rochensense','Flügel wie ein Mantarochen','#a4552e'),(s18,'Korallensense','Perlenklinge mit Koralle','#285a74'),(s19,'Uhrwerksense','Zahnräder in der Klinge','#2c5a50'),(s20,'Letzte Flut 2.0','Die große Doppelsense','#6a3030')]
if __name__=='__main__': zeige(W,int(sys.argv[1]),'gross' in sys.argv,'s')
