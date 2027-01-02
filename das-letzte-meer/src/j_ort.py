"""Ort „Er toetet das MONSTER jeden Tag“: Stelzenhafen am Rand des Meerauges (rundes Wasserloch im trockenen Meer). Blick meist Richtung +y.
Held am Ursprung, Meerauge bei (0,9) Halbmesser 5, Hafensteg rechts (x>3.5, Deck 1.9 m), offene Seite mit Wracks bei -y (dort bricht der Wurm aus)."""
from s_ort import *; import s_ort as SO
from w_welt import Flammen,flagge; from l_ort import laterne
from world import ship
C0=(0.,9.); R0=5.; DK=1.90; X0,X1,Y0,Y1=3.55,6.9,-1.9,7.9
def rr(x,y):
    dx,dy=x-C0[0],(y-C0[1])*1.02; a=math.atan2(dy,dx); return math.hypot(dx,dy)/(R0*(1+.045*math.sin(3*a+.6)+.03*math.sin(5*a+2)))
def bodenJ(x,y):
    r=rr(x,y); n=lambda s,k: noise.noise(Vector((x*s,y*s,k))); fern=sst(math.hypot(x,y-3),45,130); d=sst(math.hypot(x,y-4)*(1 if x<0 else .8),9.,24.); z=d*(.55+1.3*n(.10,5.)+.5*n(.27,8.))*(1+1.6*fern); z=max(z,-.05) if r>1.15 else 0.
    return z-2.7*(1-sst(r,.50,1.02))+.20*math.exp(-((r-1.09)/.085)**2)*(1-.55*math.exp(-((x/1.3)**2))*(y<9))+.032*n(.9,1.)*sst(r,1.1,1.4)+.010*n(3.1,2.)
def boden():
    def ach(lo,hi,D):
        X_=[lo]
        while X_[-1]<hi: x=X_[-1]; X_.append(x+.20+.12*max(0,max(D[0]-x,x-D[1])))
        return np.array(X_)
    ax,ay=ach(-150,150,(-6.5,6.5)),ach(-150,170,(-7,15)); nx,ny=len(ax),len(ay); V_=[(x,y,bodenJ(x,y)) for y in ay for x in ax]; o=mesh_ob('JBoden',V_,[(j*nx+i,j*nx+i+1,(j+1)*nx+i+1,(j+1)*nx+i) for j in range(ny-1) for i in range(nx-1)]); store_rest(o); attr(o,'nass',[1-sst_(rr(x,y),1.02,1.75) for x,y,_ in V_])
    def fn(n):
        at=n.add('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']; w=n.add('ShaderNodeAttribute',attribute_name='nass').outputs['Fac']; ns=lambda sc,de=3.,di=0.: n.add('ShaderNodeTexNoise',i={'Vector':at,'Scale':sc,'Detail':de,'Distortion':di}).outputs[0]; c=n.mix(n.step(ns(.5,4.,.6),.47,.56,0,.60),hexc('#cfae86'),hexc('#b08f72')); c=n.mix(n.step(ns(1.7,5.,.8),.58,.64,0,.55),c,hexc('#e6cda0'))
        rip=n.math('SINE',n.math('ADD',n.math('MULTIPLY',n.add('ShaderNodeSeparateXYZ',i={0:at}).outputs[1],17.),n.math('MULTIPLY',ns(.8,3.),16.))); c=n.mix(n.math('MULTIPLY',n.step(rip,.55,.75,0,.50),n.step(ns(.45,2.),.47,.55)),c,hexc('#96755e')); c=n.mix(n.step(ns(70.,2.),.64,.70,0,.45),c,hexc('#f0dcb4')); c=n.mix(n.step(ns(38.,2.),.68,.72,0,.55),c,hexc('#7f5c50'))
        q=n.math('ADD',w,n.math('MULTIPLY',n.math('SUBTRACT',ns(1.3,4.,.5),.5),.9)); c=n.mix(n.step(q,.30,.34,0,.75),c,hexc('#6c6a72')); c=n.mix(n.step(q,.55,.58,0,.8),c,hexc('#4c6672')); pf=n.math('MULTIPLY',n.step(ns(.75,2.,.4),.60,.615),n.step(w,-.01,.05)); return n.mix(n.math('MAXIMUM',n.math('MULTIPLY',pf,.85),n.math('MULTIPLY',n.step(n.math('ABSOLUTE',n.math('SUBTRACT',q,.34)),.010,.020,1,0),.7)),c,hexc('#9ec6c8'))
    o.data.materials.append(toon('JBodenM','#cfae86','#7c6480','#3a2e50',brush=.05,brush_scale=5,rim=.05,base_fn=fn,line_id=.2)); return o
class Meerauge:
    """Wasserflaeche des Lochs: Ringwellen um alles, was ein- oder auftaucht; Schaum am Rand und um die Stellen"""
    NR,NA=64,120
    def __init__(s):
        s.r=np.linspace(0.02,1.035,s.NR); s.a=np.arange(s.NA)*2*np.pi/s.NA; k=(1+.045*np.sin(3*s.a+.6)+.03*np.sin(5*s.a+2))*R0; s.x=C0[0]+np.outer(s.r,np.cos(s.a)*k); s.y=C0[1]+np.outer(s.r,np.sin(s.a)*k)/1.02; n,m=s.NR,s.NA; s.m=wasserstoff('JWasser','#0c3a52','#1a7488','#46c4c0',lang=(1.,1.,1.),sc=.62); s.o=mesh_ob('JWasser',np.stack([s.x,s.y,0*s.x-.05],-1).reshape(-1,3),[(j*m+i,j*m+(i+1)%m,(j+1)*m+(i+1)%m,(j+1)*m+i) for j in range(n-1) for i in range(m)]+[tuple(range(m))[::-1]]); s.o.data.materials.append(s.m); store_rest(s.o); attr(s.o,'schaum',np.zeros(n*m)); s.o.visible_shadow=False
    def hoehe(s,x,y,t,L=()):
        z=-.05+.018*np.sin(x*1.7+t*1.9)+.014*np.sin(y*2.3-t*2.3+x)+.010*np.sin(x*3.9-y*2.9+t*3.1)
        for px,py,r,st in L: d=np.hypot(x-px,y-py); z=z+st*.16*np.sin(np.maximum(0,d-r)*5.2-t*9.)*np.exp(-np.maximum(0,d-r)*.75)+st*.20*np.exp(-((d-r)/.22)**2)
        return z
    def setze(s,t,L=()):
        """L: (x,y,Halbmesser,Staerke) je Stelle, an der etwas durch die Flaeche geht"""
        z=s.hoehe(s.x,s.y,t,L); f=sst_(np.broadcast_to(s.r[:,None],z.shape),.93,1.02)*.62
        for px,py,r,st in L: d=np.hypot(s.x-px,s.y-py); f=np.maximum(f,np.exp(-(np.maximum(0,d-r*.9)/(.30+.5*st))**2)*min(1,.35+.9*st))
        z=np.where(s.r[:,None]>1.0,np.minimum(z,.02),z); netz(s.o,np.stack([s.x,s.y,z],-1).reshape(-1,3)); attr(s.o,'schaum',f.ravel()); s.o.data.update()
def steine(mat,L,name='JFels',seed=5):
    """Felsen aus 7 Grundformen an festen Orten: (x,y,z,gr,hoch)"""
    rnd=random.Random(seed); B=[]
    for k in range(7):
        bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=4,radius=1)
        for v in bm.verts: c=v.co.copy(); q=1+.42*noise.noise(c*1.1+Vector((k*9,0,0)))+.17*noise.noise(c*3+Vector((k*5,3,0)))+.05*noise.noise(c*9); cel=noise.cell(c*1.9+Vector((k,k,k))); v.co=c*(q*(.92+.16*cel))
        me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(mat); me.shade_smooth(); o=bpy.data.objects.new('t',me); store_rest(o); bpy.data.objects.remove(o); B.append(me)
    O=[]
    for x,y,z,g,h in L: o=bpy.data.objects.new(name,rnd.choice(B)); bpy.context.scene.collection.objects.link(o); o.location=(x,y,z); o.rotation_euler=(rnd.uniform(-.25,.25),rnd.uniform(-.25,.25),rnd.uniform(0,6.3)); o.scale=(g*rnd.uniform(.85,1.15),g*rnd.uniform(.85,1.15),g*h); outline(o,.010/g); O.append(o)
    return O
def felsstoff(name='JFelsM',c=('#8c7f8c','#4a4466','#221f3e'),tang=True):
    """Fels mit dunkler Wasserlinie, Algenbart oben und Seepocken"""
    def fn(n):
        ge=n.add('ShaderNodeNewGeometry'); P=ge.outputs['Position']; N=ge.outputs['Normal']; z=n.add('ShaderNodeSeparateXYZ',i={0:P}).outputs[2]; nz_=n.add('ShaderNodeSeparateXYZ',i={0:N}).outputs[2]; ns=lambda sc,de=3.,di=0.: n.add('ShaderNodeTexNoise',i={'Vector':P,'Scale':sc,'Detail':de,'Distortion':di}).outputs[0]; k=n.mix(n.step(ns(2.2,4.,.5),.50,.56,0,.6),hexc(c[0]),hexc('#6d6178')); k=n.mix(n.step(ns(6.,4.),.60,.64,0,.5),k,hexc('#b3a4a4'))
        if tang: a=n.math('ADD',nz_,n.math('MULTIPLY',n.math('SUBTRACT',ns(3.,3.),.5),1.3)); k=n.mix(n.step(a,.62,.68,0,.85),k,hexc('#5f8a58')); k=n.mix(n.math('MULTIPLY',n.step(a,.62,.68),n.step(ns(9.,3.),.55,.60,0,.8)),k,hexc('#8fb85e')); v=n.add('ShaderNodeTexVoronoi',i={'Vector':P,'Scale':13.}).outputs['Distance']; k=n.mix(n.math('MULTIPLY',n.step(v,.22,.26,1,0),n.step(ns(1.6,2.),.56,.60,0,.9)),k,hexc('#e8dcc8'))
        return n.mix(n.step(n.math('ADD',z,n.math('MULTIPLY',n.math('SUBTRACT',ns(4.),.5),.12)),.02,.05,.7,0),k,hexc('#2c3048'))
    return toon(name,*c,brush=.22,brush_scale=3,rim=.3,line_id=.25,base_fn=fn)
def koralle(x,y,z,g,mat,seed):
    """verzweigte Hirschkoralle"""
    q=random.Random(seed); O=[]
    def ast(p,d,l,r,n):
        e=p+d*l+V(q.uniform(-.1,.1),q.uniform(-.1,.1),.05)*l; O.append(rohr([tuple(p),tuple(p.lerp(e,.5)+V(0,0,.03*l)),tuple(e)],[r,r*.86,r*.72 if n else r*.5],mat,8))
        for _ in range((3 if n>1 else 2) if n else 0): ast(e,(d+V(q.uniform(-.8,.8),q.uniform(-.8,.8),q.uniform(.0,.5))).normalized(),l*q.uniform(.62,.85),r*.70,n-1)
    for _ in range(3): ast(V(x,y,z),V(q.uniform(-.6,.6),q.uniform(-.6,.6),1).normalized(),.20*g,.040*g,3)
    return O
def tang(L,mat,name='JTang'):
    """Tangblaetter: schmale gewellte Baender, als ein Netz; schwingt(t) bewegt die Spitzen"""
    q=random.Random(8); V_=[];F=[];W_=[];n=9
    for x,y,z,h in L:
        for _ in range(q.randint(5,8)):
            a=q.uniform(0,6.28); b=q.uniform(.03,.055)*h/.5; ph=q.uniform(0,6.28); hh=h*q.uniform(.7,1.2); g=len(V_); dx,dy=math.cos(a),math.sin(a); nei=q.uniform(.15,.55); xx,yy=x+q.uniform(-.1,.1),y+q.uniform(-.1,.1)
            for j in range(n):
                u=j/(n-1); w=b*math.sin(math.pi*min(1,u*.9+.12))**.6; r=nei*hh*u**1.7
                for s_ in(-1,0,1): V_.append((xx+dx*r-dy*w*s_,yy+dy*r+dx*w*s_,z+hh*u*(1-.25*nei*u)+.02*math.sin(u*14+ph)*abs(s_))); W_.append((u**1.5*hh*.20,ph))
            F+=[(g+j*3+i,g+j*3+i+1,g+j*3+4+i,g+j*3+3+i) for j in range(n-1) for i in range(2)]
    o=mesh_ob(name,V_,F); o.data.materials.append(mat); store_rest(o); m=o.modifiers.new('d','SOLIDIFY'); m.thickness=.008; outline(o,.004); B=np.array(V_,np.float32); A=np.array(W_,np.float32)
    def setze(t): k=A[:,0]*np.sin(t*1.9+A[:,1]); l=A[:,0]*np.sin(t*1.4+A[:,1]*1.7); netz(o,B+np.stack([k,l,0*k],1))
    return setze
def steg():
    """Hafensteg auf Pfaehlen mit Gelaender aus Tau, Leiter, Kisten, Faessern, Netz, Laternen"""
    q=random.Random(6); ba,h,ma=hm('nbalk'),hm('nacht'),hm('nmast'); O=[]
    for y in np.arange(Y0,Y1,.235): O.append(brett(X1-X0+q.uniform(-.10,.16),.222,.05,h,lage((X0+X1)/2+q.uniform(-.06,.06),y,DK-.025,(1,0,0),(0,1,0)),(.06,.06)))
    for x in(X0+.16,(X0+X1)/2,X1-.16): O.append(rohr([(x,Y0-.15,DK-.14),(x,Y1+.15,DK-.14)],.085,ba,8,'Traeger'))
    PF=[]
    for i,y in enumerate(np.arange(Y0+.15,Y1+.1,1.92)):
        for x in(X0+.14,X1-.14): hh=DK+1.02 if x<5 else DK+.5; b=bodenJ(x,y)-.4; PF.append((x,y)); O.append(rohr([(x+.03*math.sin(z*2+i),y+.02*math.sin(z*3),z) for z in np.linspace(b,hh,9)],[.105,.100,.096,.094,.092,.090,.088,.086,.092],ma,12,'Pfahl')); O.append(rohr([(x-.11,y,.55),(x+.11,y,.55)],.02,ba,6) if 0 else rohr([(x+.115*math.cos(a),y+.115*math.sin(a),DK+.28+.014*a) for a in np.linspace(0,12.5,40)],.014,stoff('seil'),5))
        if i<5: O.append(brett(2.7,.12,.05,ba,lage(X0+.14,y+.96,.95,(0,1,.62*(-1)**i),(0,-.62*(-1)**i,1)),(.02,.02)))
    ys=[y for x,y in PF if x<5]
    for a,b in zip(ys[:-1],ys[1:]):
        for z,d in((DK+.92,.10),(DK+.52,.13)): O.append(rohr([(X0+.14,a+(b-a)*u,z-d*4*u*(1-u)) for u in np.linspace(0,1,12)],.016,stoff('seil'),6,'Tau'))
    for sx in(-.24,.24): O.append(rohr([(X0-.05,-1.1+sx,DK+.55),(X0-.14,-1.1+sx,DK),(X0-.62,-1.1+sx,-.05)],.034,ba,8,'Holm'))
    for k in range(7): u=(k+.6)/7; O.append(rohr([(X0-.14-.48*u,-1.38,DK*(1-u)),(X0-.14-.48*u,-.82,DK*(1-u))],.022,ba,7,'Sprosse'))
    for o in O: ton_(o,.25+.5*q.random())
    bund(O,'JSteg',.006); f=DR.fass(X0+.55,-1.35); f.location.z=DK; z_=DR.fass_zeichen(f,X0+.55,-1.35,az=215,bild='hell',B=.46); z_.location.z=DK; f2=DR.fass(X0+.95,-1.62,.27,.76); f2.location.z=DK
    for x,y,dr in((6.35,.1,8),(6.3,5.2,-14)): k=kiste(0,0); k.location=(x,y,DK); k.rotation_euler=(0,0,rad(dr))
    LI=None; L=[laterne(None,(X0+.14,y,DK+1.0),LI,f'JLaterne{i}') for i,y in enumerate(ys[::2])]; return dict(laternen=L,pfosten=ys)
def stelzenhaus(x,y,zd,dr,farbe,k):
    """Huette auf hohen Pfaehlen im Hintergrund"""
    alt=SO.bodenS; SO.bodenS=lambda a,b: zd+.05; t=SO.huette(x,y,dr,farbe,k); SO.bodenS=alt; M=T_(x,y,0)@Matrix.Rotation(rad(dr),4,'Z'); O=[]; ma=hm('nmast'); b=bodenJ(x,y)-.5; q=random.Random(k)
    for i in range(13): O.append(brett(2.5+q.uniform(-.1,.2),.235,.05,hm('nacht'),M@lage(-1.44+.24*i,-.35,zd-.03,(0,1,0),(1,0,0)),(.05,.05)))
    for sx in(-1.3,1.3):
        for sy in(-1.35,.65): O.append(rohr([tuple(M@V(sx*(1+.10*(1-u)),sy*(1+.10*(1-u)),b+(zd-b)*u)) for u in np.linspace(0,1,6)],.085,ma,8,'Stelze'))
        O.append(rohr([tuple(M@V(sx*1.05,-1.35,b+.9)),tuple(M@V(sx,.65,zd-.2))],.04,ma,6,'Kreuz'))
    O.append(rohr([tuple(M@V(-1.3,-1.4,b+.7)),tuple(M@V(1.3,-1.4,zd-.2))],.04,ma,6,'Kreuz'))
    for o in O: ton_(o,.5)
    bund(O,'JStelzen',.008); return t
def steinplatte(x,y,B=1.25,H=1.15,dr=0.,bild='hell'):
    """aufrechter flacher Stein am Ufer mit gemeisseltem Zeichen"""
    n,m=30,24; V_=[]
    for s_ in(1,-1):
        for j in range(m+1):
            for i in range(n+1): u,v=i/n*2-1,j/m; w=(1-.10*v-.16*max(0,v-.55)**1.2*abs(u)); rd=(1-abs(u)**7)*(1-max(0,v-.80)**2*9*(.35+.65*u*u)); xx=u*B/2*w; zz=-.25+(H+.25)*v*(1-.10*u*u)+.03*noise.noise(Vector((u*2,7.,0))); V_.append((xx,-s_*.13*max(.02,rd)**.4+.012*noise.noise(Vector((u*3,v*3,s_*4.))),zz))
    k=(n+1)*(m+1); F=[(a*k+j*(n+1)+i,a*k+j*(n+1)+i+1,a*k+(j+1)*(n+1)+i+1,a*k+(j+1)*(n+1)+i) for a in(0,1) for j in range(m) for i in range(n)]; rd=[j*(n+1) for j in range(m+1)]+[m*(n+1)+i for i in range(1,n+1)]+[j*(n+1)+n for j in range(m-1,-1,-1)]; F+=[(a,b,b+k,a+k) for a,b in zip(rd[:-1],rd[1:])]
    o=mesh_ob('JStein',V_,F); fix_normals(o); o.data.materials.append(felsstoff('JSteinM',('#b0a2a0','#6a5c7a','#2f2848'),False)); store_rest(o); p=SO.sackzeichen(o,(0,0,H*.52),0,.3,0,bild,B*.78); outline(o,.005); M=T_(x,y,bodenJ(x,y))@Matrix.Rotation(rad(dr),4,'Z')@Matrix.Rotation(rad(-6),4,'X')
    for w in(o,p): w.matrix_world=M
    return o
class Leute:
    """Dorfleute auf dem Steg: stehen, atmen, wiegen, heben Faeuste, weichen zurueck"""
    ORT=[(4.05,.15,-96),(4.12,2.85,-84),(4.05,3.95,-80),(4.20,5.05,-72),(4.75,.55,-100),(4.95,2.3,-92),(4.85,3.45,-85),(4.9,4.55,-80),(5.05,5.7,-70),(5.55,1.3,-95),(5.7,3.0,-90),(5.75,4.2,-82),(4.45,6.5,-62)]
    def __init__(s):
        L=dorfleute(); s.P=[]; q=random.Random(21)
        for i,(x,y,w) in enumerate(s.ORT):
            a,b=L[i%5]; a2=a if i<5 else kopie(a); b2=b
            if i>=5: b2=kopie(b); [setattr(kopie(c),'parent',b2) for c in b.children]
            s.P.append((a2,b2,V(x,y,DK),w,q.uniform(.94,1.05),q.uniform(0,6.28)))
    def setze(s,t,ruck=0.,blick=None,wut=0.,duck=0.):
        """ruck 0..1 Schreck nach hinten; blick: Punkt, dem alle mit dem Kopf folgen; wut: wippen und vorbeugen"""
        for i,(a,b,p,w,g,ph) in enumerate(s.P):
            r=ruck*(.8+.3*math.sin(ph*3)); W_=w+1.8*math.sin(t*.55+ph); D=Matrix.Rotation(rad(W_),4,'Z'); v=D@V(0,-1,0); u=wut*(.6+.4*math.sin(ph*5)); hop=.035*u*abs(math.sin(t*6.2+ph)); M=T_(*(p-v*.30*r+V(0,0,hop)))@D@Matrix.Scale(g,4)@T_(0,0,.1)@Matrix.Rotation(rad(.9*math.sin(t*1.1+ph)+1.5*u*math.sin(t*6.2+ph)),4,'Y')@Matrix.Rotation(rad(-6*r+5*u+16*duck),4,'X')@T_(0,0,-.1); a.matrix_world=M; z=3*math.sin(.43*t+ph*3)*(1-r); n=3+2*math.sin(.7*t+ph)-5*r
            if blick is not None: d=Matrix.Rotation(rad(-W_),4,'Z')@(Vector(blick)-p-V(0,0,1.5*g)); z+=max(-58,min(58,math.degrees(math.atan2(d.x,-d.y)))); n+=max(-22,min(30,-math.degrees(math.atan2(d.z,math.hypot(d.x,d.y)))))*.8
            b.matrix_world=M@T_(0,0,1.44)@Matrix.Rotation(rad(z),4,'Z')@Matrix.Rotation(rad(n),4,'X')@T_(0,0,-1.44)
def rippenwald(L):
    """Spanten alter Schiffe: (x,y,h,Richtung)"""
    ba=hm('nbalk'); O=[]; q=random.Random(9)
    for k,(x,y,hh,s_) in enumerate(L): O.append(rohr([(x+s_*(.55*math.sin(u*2.)-1.9*u**2.2),y+.10*math.sin(u*5+k),bodenJ(x,y)-.4+hh*u) for u in np.linspace(0,1,15)],[.19*(1-.62*u)+.012*math.sin(u*17+k) for u in np.linspace(0,1,15)],ba,8,'Rippe',1.3))
    for o in O: ton_(o,.55)
    return bund(O,'JRippen',.008)
def nadeln(mat):
    """hohe Felsnadeln am Horizont, rundherum"""
    q=random.Random(14); V_=[]; F=[]; nr,na=26,18
    for k in range(26):
        a=2*math.pi*(k+q.uniform(-.3,.3))/26; r=q.uniform(48,105); x,y=r*math.cos(a),4+r*math.sin(a); h=q.uniform(7,24)*(r/70); b=h*q.uniform(.17,.30); n=lambda s_,z_,w_: noise.noise(Vector((math.cos(w_)*s_+k*3.7,math.sin(w_)*s_,z_*s_*2.2+k))); nx,ny=q.uniform(-.14,.14)*h,q.uniform(-.14,.14)*h; g=len(V_)
        for j in range(nr):
            u=j/(nr-1); R=b*(1.35*(1-u)**1.5+.42*(1-u)**.45)*(1 if j<nr-1 else .0)
            for i in range(na): w=2*math.pi*i/na; rr_=R*(1+.34*n(1.1,u,w)+.16*n(2.9,u,w)+.07*abs(math.sin(w*3+k))); V_.append((x+nx*u*u+rr_*math.cos(w),y+ny*u*u+rr_*math.sin(w),-2+(h+2)*u+.05*h*n(2.,u,w)*(j<nr-1)))
        F+=[(g+j*na+i,g+j*na+(i+1)%na,g+(j+1)*na+(i+1)%na,g+(j+1)*na+i) for j in range(nr-1) for i in range(na)]
    o=mesh_ob('JNadeln',V_,F); o.data.materials.append(mat); store_rest(o); outline(o,.03); return o
def bauen(leute=True):
    s={}; s['boden']=boden(); s['wasser']=Meerauge(); fe=felsstoff(); q=random.Random(3); L=[]
    for k in range(64):
        a=2*math.pi*(k+q.uniform(-.35,.35))/64; f=q.uniform(1.03,1.20); kk=(1+.045*math.sin(3*a+.6)+.03*math.sin(5*a+2))*R0*f; x,y=C0[0]+kk*math.cos(a),C0[1]+kk*math.sin(a)/1.02; vorn=abs(x)<1.35 and y<9; 
        if vorn: 
            if k%2: continue
            g=q.uniform(.09,.15)
        else: g=q.uniform(.20,.52)*(1.35 if y>10 else 1.)*(.75 if x>2.5 and y<8 else 1)
        L.append((x,y,bodenJ(x,y)+.02,g,q.uniform(.55,1.05)))
    L=[k for k in L if math.hypot(k[0]+1.25,k[1]-2.85)>.45+k[3]*1.3]          # hier faehrt die Kamera (24 bis 37 s)
    L+=[(-3.3,3.1,.05,.42,.9),(-3.9,2.3,.0,.62,.95),(-4.6,1.1,.0,.50,.7),(-5.2,-.6,.0,.85,.9),(-4.9,4.4,.1,.9,1.25),(-6.4,6.4,.2,1.3,1.5),(-6.9,2.8,.1,1.1,1.1)]
    L+=[(x,y,bodenJ(x,y),g,h) for x,y,g,h in((-4.6,-5.4,.7,.9),(5.2,-5.0,.8,.8),(-6.8,-9.5,1.5,1.4),(7.2,-10.,1.6,1.5),(-9.5,-16,2.4,1.6),(9.8,-17,2.2,1.9),(3.6,-4.,.28,.7),(-3.2,-3.8,.30,.6),(2.9,-6.6,.35,.7),(-2.7,-7.4,.30,.8))]; s['steine']=steine(fe,L)
    ck=[toon(f'JKoralle{i}',*c,rim=.7,brush=.10,brush_scale=8,line_id=.52+.02*i) for i,c in enumerate((('#e8604e','#8c2a48','#3c1030'),('#f0a04a','#a0523c','#48203a'),('#d06aa8','#7a3478','#331548'),('#f2dca8','#a88a86','#54415e')))]; O=[]
    for i,(x,y,g) in enumerate(((-2.35,3.85,1.0),(-3.05,4.35,1.3),(2.55,4.15,.9),(3.1,4.9,1.1),(-4.3,6.1,1.5),(-1.75,4.02,.6),(1.9,3.95,.55),(-4.0,1.75,.8),(4.6,10.5,1.6),(-3.6,13.2,1.7),(1.2,14.2,1.5),(-5.4,-.2,1.0),(2.75,-6.2,.9))): O+=koralle(x,y,bodenJ(x,y)+.02,g,ck[i%4],i+2)
    fertig(O,'JKorallen',.005); s['tang']=tang([(x,y,bodenJ(x,y)-.02,h) for x,y,h in((-1.2,4.05,.34),(-2.95,4.0,.55),(2.2,4.0,.40),(2.9,4.5,.5),(-3.6,2.7,.45),(-4.4,5.3,.7),(-4.2,1.5,.35),(4.9,8.6,.7),(-4.95,10.5,.8),(2.2,14.1,.8),(-2.2,14.3,.8),(-3.0,-3.9,.4),(3.3,-4.1,.4),(-4.9,-5.1,.5))],toon('JTangM','#6f9a4a','#2f5a52','#173248',rim=.5,brush=.15,brush_scale=7,line_id=.50))
    s['steg']=steg(); s['haus']=[]
    for a in((7.9,.9,DK,-92,('#7c3a4a','#3f2036','#1e1024'),1),(7.8,5.4,DK,-84,('#2f6f7a','#1f3a54','#121f3a'),2),(-8.3,15.5,2.7,24,('#a87a34','#5e3c36','#2a1a2c'),3),(-3.4,20.5,3.4,8,('#7c3a4a','#3f2036','#1e1024'),4),(3.9,19.0,2.9,-10,('#2f6f7a','#1f3a54','#121f3a'),5),(9.6,13.6,3.3,-38,('#a87a34','#5e3c36','#2a1a2c'),6)): s['haus'].append(stelzenhaus(*a))
    sb=[]; h=hm('nacht')
    for A,B in(((-6.9,16.3,2.65),(-4.8,19.7,3.3)),((-2.0,20.4,3.35),(2.5,19.3,2.85)),((5.4,18.6,2.85),(8.4,14.6,3.2)),((9.3,11.9,3.1),(6.9,7.9,DK-.05))):
        A,B=V(*A),V(*B); n=int((B-A).length/.26); d=(B-A).normalized()
        for i in range(n): u=(i+.5)/n; p=A.lerp(B,u)-V(0,0,1.3*u*(1-u)); sb.append(ton_(brett(.85,.22,.04,h,lage(*p,(-d.y,d.x,0),tuple(d)),(.03,.03),n=4,m=3),.4+.3*(i%3)/3))
        for s_ in(-1,1): w=V(-d.y,d.x,0).normalized()*.42*s_; sb+=[ton_(rohr([tuple(A.lerp(B,u)+w+V(0,0,zz-1.3*u*(1-u))) for u in np.linspace(0,1,16)],.018,stoff('seil'),5,'Tau')) for zz in(.0,.75)]
    bund(sb,'JBruecken',.005)
    s['wimpel']=Wimpel([((X0+.14,Y0+.15,DK+1.0),(7.1,1.,DK+2.5),.35,8),((6.8,1.2,DK+2.4),(6.8,5.0,DK+2.4),.5,9),((-8.0,14.3,5.2),(-3.6,19.2,5.9),.7,11),((-2.6,19.6,5.9),(3.2,18.,5.4),.7,12)])
    s['flagge']=flagge(-2.55,11.9 if 0 else 14.6,1.55); s['stein']=steinplatte(-2.10,3.42,1.30,1.10,16.,'hell'); s['kiste']=kiste(0,0); s['kiste'].location=(1.55,1.62,bodenJ(1.55,1.62)); s['kiste'].rotation_euler=(0,0,rad(24))
    s['rippen']=rippenwald([(-5.9,8.5,4.6,-1),(-6.3,11.5,5.2,-1),(-6.8,14.,4.2,-1)]+[(sx*(6.2+.35*k),-4.5-3.4*k,4.4+.5*(k%3),sx) for k in range(6) for sx in(-1,1)])
    w=ship(True); outline(w,.02); w.location=(-15.5,-31,2.4); w.rotation_euler=[rad(a) for a in(14,-5,62)]; s['wrack']=w; w2=kopie(w); w2.location=(24,38,2.2); w2.rotation_euler=[rad(a) for a in(-12,4,-28)]; s['nadeln']=nadeln(toon('JNadelM','#8d7f92','#544c74','#2b2850',brush=.3,rim=.2,line_id=.10))
    # Fackeln am Gelaender
    O=[]; s['fackeln']=[]
    for y in(.05,2.50,4.35,6.05): x=X0+.02; O+=[rohr([(x+.10,y,DK+.62),(x-.02,y,DK+1.12),(x-.08,y,DK+1.42)],[.020,.022,.026],hm('nbalk'),8),dreh('Korb',[(.03,0),(.062,.03),(.070,.10),(.055,.11)],stoff('eisen'),12)]; bewegt(O[-1],T_(x-.08,y,DK+1.38)); s['fackeln'].append((x-.08,y,DK+1.46))
    for o in O: ton_(o)
    fertig(O,'JFackeln',.004); s['feuer']=Flammen('JFeuer',4)
    if leute: s['leute']=Leute()
    return s
def setze(S,t,wellen=(),leute={},feuer=1.,wind=.10):
    S['wasser'].setze(t,wellen); S['tang'](t); S['wimpel'].setze(t); S['flagge'].setze(t); [h['t'].setze(t) for h in S['haus']]; S['feuer'].setze([(p,.085,.42*feuer,wind*(1+.5*math.sin(t*2+i)),.03) if feuer>.02 else None for i,p in enumerate(S['fackeln'])],t)
    for i,l in enumerate(S['steg']['laternen']): l.rotation_euler=(rad(4*math.sin(t*1.6+i)),rad(5*math.sin(t*1.3+i*2)),0)
    if 'leute' in S: S['leute'].setze(t,**leute)
    for z in ZEIT: z.default_value=t
if __name__=='__main__':
    import cv2,time; t0=time.time(); sc=bpy.context.scene
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    setup((540,960),2,'#6a6080',.50); S=bauen('ohne' not in sys.argv); print('GEBAUT',round(time.time()-t0),len(bpy.data.objects),sum(len(o.data.polygons) for o in bpy.data.objects if o.type=='MESH'),flush=True); so=sun((52,0,-38),3.2,'#ffcf9a'); ka=sun((-62,0,20),2.2,'#9fb4f0',name='Kante'); ka.data.use_shadow=False; bpy.data.objects['JBoden'].visible_shadow=False; sc.eevee.shadow_step_count=2; sc.eevee.shadow_pool_size='256'; R=[]
    setze(S,1.,[(0,7.5,.9,.8)],dict(blick=(0,2,2.5),wut=.5))
    for n,(loc,ziel,li) in enumerate([((.3,-5.2,1.3),(.3,4,1.9),26),((-1.5,-2.5,.8),(3.5,2.5,2.2),26),((.0,4.5,1.9),(0,-6,1.6),24),((-.5,.5,1.2),(-1.9,5.,.6),30)]):
        kamera(V(*loc),V(*ziel),li); sc.render.film_transparent=False; sc.render.image_settings.file_format='PNG'; sc.render.filepath=f'/dev/shm/jo{n}.png'; bpy.ops.render.render(write_still=True); R.append(cv2.imread(f'/dev/shm/jo{n}.png')); print('BILD',n,round(time.time()-t0),flush=True)
    cv2.imwrite(sys.argv[1],np.hstack(R)); print('FERTIG',round(time.time()-t0)); os._exit(0)
