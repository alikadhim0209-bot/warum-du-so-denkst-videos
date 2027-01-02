"""Welt von „Der Wasserdieb“: kieloben liegendes Wrack als Halle, Spantengasse fuer die Jagd, Mast auf dem Kalb, Leute mit Feuereimern"""
from w_figuren import *
import d_raum as DR, world
from world import ship, rocks, sand_mat
import w_tanz as WT
DR.HOLZ.update(nacht=('#7d6e78','#40395a','#1d1a36'),nbalk=('#6a5a62','#352f4c','#181530'),nmast=('#8a6f60','#4a3a4e','#231b34'))
hm,brett,lage,bund=DR.hm,DR.brett,DR.lage,DR.bund
EIN=(1.2,1.28,2.75); AUS=(-4.0,1.22,2.70); LOCH=(5.15,1.25)                       # Eingang (x, halbe Breite, Hoehe) bei +y, Ausgang bei -y, Loch im Dach ueber dem Blasloch
def halb(x): return 4.75*(1-.80*sst(x,6.0,12.))*(1-.12*sst(-x,3,9))
def hoch(x): return 5.7*(1-.30*sst(x,7.,12.))
def profil(u,x,innen=0.):
    """u 0 = Boden bei +y, .5 = Kiel oben, 1 = Boden bei -y"""
    a=math.pi*u; s_=1 if u<.5 else -1; c,si=abs(math.cos(a)),math.sin(a); return s_*(halb(x)-innen)*c**.80,(hoch(x)-innen)*si**1.02
LOCH2=(-.50,2.25,1.45,1.05)                                                    # altes Loch im Dach: dort faellt Mondlicht herein und spaeter der Regen
def offen(x,y,z,rand=0.):
    n=.16*math.sin(z*5.3+x*3.1)+.10*math.sin(z*11.7+1.)
    if z>3.9 and abs(x-LOCH2[0])<LOCH2[2]+rand+.22*math.sin(y*6.+1) and abs(y-LOCH2[1])<LOCH2[3]+rand+.16*math.sin(x*5.): return True
    if y>0 and z<EIN[2]+rand+.25*math.sin(x*4.) and abs(x-EIN[0])<EIN[1]+rand+n: return True
    if y<0 and z<AUS[2]+rand+.25*math.sin(x*4.7) and abs(x-AUS[0])<AUS[1]+rand+n: return True
    return False
def im_loch(x,u): return .505<u<.625+.02*math.sin(x*7) and abs(x-LOCH[0])<LOCH[1]+.15*math.sin(u*90)
def planken(seed=4):
    q=random.Random(seed); V_=[];F_=[];RE=[];TO=[]; n=46; dx=.45; X0,X1=-9.3,11.2; lose=[]
    def strip(u0,u1,xs,z0,z1,ziel):
        """eine Planke: 4 Punkte je Querschnitt, ausgefranste Enden"""
        g=len(ziel[0]); off=(q.uniform(0,40),q.uniform(0,9)); ton=q.random(); du=(u1-u0)*.035; he=q.uniform(-.02,.03)
        for k,x in enumerate(xs):
            for a,(u,i) in enumerate(((u0+du,0.+he),(u1-du,0.+he),(u1-du,.055+he),(u0+du,.055+he))):
                xx=x; 
                if k==0: xx+=z0[a%2 if a<2 else 3-a]
                if k==len(xs)-1: xx-=z1[a%2 if a<2 else 3-a]
                y,z=profil(u,xx,i); ziel[0].append((xx,y,max(-.3,z))); ziel[2].append((xx+off[0],u*15.+off[1],i+off[1])); ziel[3].append(ton)
        m=len(xs)
        for k in range(m-1):
            for a in range(4): ziel[1].append((g+k*4+a,g+k*4+(a+1)%4,g+(k+1)*4+(a+1)%4,g+(k+1)*4+a))
        ziel[1].append((g+3,g+2,g+1,g)); ziel[1].append(tuple(g+(m-1)*4+a for a in range(4)))
    for r in range(n):
        u0,u1=r/n,(r+1)/n; um=(u0+u1)/2; x=X0+q.uniform(0,.8); naechst=x+q.uniform(1.5,4.5); lauf=[]; fehl=q.uniform(-9,40) 
        def ab():
            if len(lauf)>=2: z=lambda: (q.uniform(0,.20),q.uniform(0,.20)); strip(u0,u1,list(lauf),z(),z(),(V_,F_,RE,TO))
            lauf.clear()
        while x<X1:
            y,z=profil(um,x); lo=im_loch(x,um); weg_=offen(x,y,z) or (fehl<x<fehl+1.3 and z>1.2) or (x>9.6 and q.random()<.12) or (x<-8.2+1.4*math.sin(r*2.7))
            if lo or weg_: ab()
            else: lauf.append(x)
            if x>naechst and lauf: ab(); lauf.append(x+.02); naechst=x+q.uniform(2.2,4.8)
            x+=dx
        ab()
        for xa,xb in((LOCH[0]-LOCH[1],LOCH[0]-.1),(LOCH[0]-.05,LOCH[0]+LOCH[1])):           # lose Dachbretter ueber dem Blasloch
            if .505<um<.625: Z_=([],[],[],[]); strip(u0,u1,[xa+(xb-xa)*k/3 for k in range(4)],(q.uniform(-.1,.1),q.uniform(-.1,.1)),(q.uniform(-.1,.1),q.uniform(-.1,.1)),Z_); lose.append(Z_)
    def netzob(name,Z_,kontur=.007):
        o=mesh_ob(name,Z_[0],Z_[1],False); o.data.materials.append(hm('nacht')); at=o.data.attributes.new('rest','FLOAT_VECTOR','POINT'); at.data.foreach_set('vector',np.array(Z_[2],np.float32).ravel()); at=o.data.attributes.new('ton','FLOAT','POINT'); at.data.foreach_set('value',np.array(Z_[3],np.float32)); fix_normals(o); outline(o,kontur); return o
    o=netzob('Rumpf',(V_,F_,RE,TO)); L=[]
    for i,Z_ in enumerate(lose):
        m=np.mean(Z_[0],0); Z_[0][:]=[tuple(np.array(v)-m) for v in Z_[0]]; d=netzob(f'Dachbrett{i}',Z_,.006); L.append((d,Vector(m)))
    return o,L
def spant(x,mat,r=.095):
    """gebogener Spant innen an den Planken, an den Oeffnungen abgebrochen"""
    O=[]; P=[]
    def ab():
        if len(P)>3: O.append(rohr(list(P),[r*(1+.05*math.sin(i*1.3)) for i in range(len(P))],mat,7,'Spant',1.25))
        P.clear()
    for u in np.linspace(.004,.996,54):
        y,z=profil(u,x,.16)
        if offen(x,y,z,.12) or (im_loch(x,u) and .52<u<.60): ab()
        else: P.append((x+.02*math.sin(z*3),y,z-.05))
    ab(); return O
def wrack():
    o,L=planken(); ba=hm('nbalk'); O=[]
    for x in np.arange(-8.7,10.4,1.25): O+=spant(x,ba)
    O.append(rohr([(x,0.,hoch(x)-.16) for x in np.linspace(-9.6,11.6,24)],.17,ba,8,'Kiel'))
    for s_,u in((1,.20),(-1,.80),(1,.36),(-1,.64)):                                     # Laengsbalken
        P=[(x,)+profil(u,x,.28) for x in np.linspace(-8.9,10.6,30)]; O.append(rohr(P,.075,ba,7,'Stringer'))
    for q in O:
        if 'ton' not in q.data.attributes: at=q.data.attributes.new('ton','FLOAT','POINT'); at.data.foreach_set('value',np.full(len(q.data.vertices),.5,np.float32))
        if 'rest' not in q.data.attributes: store_rest(q)
    b=bund(O,'RumpfSpanten',.007); return o,b,L
def gasse(Y0=13.,Y1=64.):
    """Rippen versunkener Schiffe links und rechts der Jagd"""
    ba=hm('nbalk'); O=[]; q=random.Random(9)
    for k,y in enumerate(np.arange(Y0,Y1,5.6)):
        for s_ in(1,-1):
            if k==0 and s_<0: continue                                    # stuende hinter Nios Kopf
            hh=q.uniform(3.6,5.6); w=q.uniform(2.9,3.5); nn=q.uniform(-.5,.5); P=[]; R=[]
            for u in np.linspace(0,1,15): P.append((s_*(w+.55*math.sin(u*2.0)-1.9*u**2.2),y+nn*u+.10*math.sin(u*5+k),-.25+hh*u)); R.append(.19*(1-.62*u)+.012*math.sin(u*17+k))
            O.append(rohr(P,R,ba,8,'Rippe',1.3))
        if k%2==0: O.append(brett(q.uniform(4.,5.4),.30,.06,hm('nacht'),lage(3.05 if k%4 else -3.05,y+2.4,q.uniform(.5,1.7),(.04,1,q.uniform(-.1,.1)),(0,.1,1)),(.3,.4)))
    for s_,y,z in((-2.5,18.,.04),(2.3,33.,.05),(-2.2,47.,.05),(2.6,55.,.04)): O.append(brett(2.1,.28,.06,hm('nacht'),lage(s_,y,z,(.5,1,.03),(1,-.5,.1)),(.3,.3)))
    for o in O:
        if 'ton' not in o.data.attributes: at=o.data.attributes.new('ton','FLOAT','POINT'); at.data.foreach_set('value',np.full(len(o.data.vertices),.55,np.float32))
        if 'rest' not in o.data.attributes: store_rest(o)
    return bund(O,'Gasse',.008)
class Pfahl:
    """Pfahl am Weg, den die Mondklinge durchschlaegt; oben haengt ein Tau. Schnitt bei zs"""
    def __init__(s,x,y,zs=1.38,r=.085,H=3.3):
        s.p=V(x,y,0); s.zs=zs; m=hm('nmast'); ho=hm('nacht')
        def rund_(z0,z1,n0,n1,name):
            V_=[];F=[]; k=14
            for j,z in enumerate(np.linspace(z0,z1,9)):
                for i in range(k): a=2*math.pi*i/k; rr=r*(1+.05*math.sin(3*a+z*4)); sch=(.55*math.cos(a)*r if (j==0 and n0) or (j==8 and n1) else 0); V_.append((math.cos(a)*rr+.02*math.sin(z*2),math.sin(a)*rr,z+sch))
            F=[(j*k+i,j*k+(i+1)%k,(j+1)*k+(i+1)%k,(j+1)*k+i) for j in range(8) for i in range(k)]; o=mesh_ob(name,V_,F); o.data.materials.append(m); store_rest(o); q=mesh_ob(name+'Schnitt',[V_[i] for i in range(k)]+[V_[8*k+i] for i in range(k)],[tuple(range(k))[::-1],tuple(k+i for i in range(k))],False); q.data.materials.append(toon('PfahlFrisch','#e6bc8a','#8a5c50','#3c2838',brush=.2,brush_scale=30,line_id=.47) if 'PfahlFrisch' not in bpy.data.materials else bpy.data.materials['PfahlFrisch']); store_rest(q); o=join([o,q],name); at=o.data.attributes.new('ton','FLOAT','POINT'); at.data.foreach_set('value',np.full(len(o.data.vertices),.7,np.float32)); outline(o,.006); return o
        s.u=rund_(-.3,zs,0,1,'PfahlU'); s.o=rund_(zs,H,1,0,'PfahlO'); s.u.matrix_world=T_(*s.p); s.o.matrix_world=T_(*s.p); s.H=H
    def setze(s,t):
        """t Sekunden seit dem Hieb: das obere Stueck fliegt zur Seite, dreht sich und faellt"""
        if t<=0: s.o.matrix_world=T_(*s.p); return
        m=V(0,0,(s.zs+s.H)/2); v=V(-1.5,.5,1.3); tl=.88; u=min(t,tl); c=m+v*u+V(0,0,-4.905*u*u); w=rad(-118)*min(1.,u/tl); k=max(0,t-tl); w+=rad(4*math.exp(-k*5)*math.sin(k*22)) if t>tl else 0; c.z=max(c.z,.12+abs(math.cos(w))*(s.H-s.zs)/2*.0 if t>tl else .12); 
        if t>tl: w=rad(-90)+(w-rad(-118))*.0+rad(5*math.exp(-k*6)*math.sin(k*20)); c.z=.11
        else: w=rad(-90)*(u/tl)
        s.o.matrix_world=T_(*(s.p+c))@Matrix.Rotation(w,4,'Y')@T_(*(-m))
class Mast:
    """Mastbaum auf dem Ruecken des Kalbs; wird bei t=0 durchgeschlagen"""
    A,B=V(2.05,-4.35,3.05),V(1.42,2.25,.02)
    def __init__(s):
        m=hm('nmast'); s.L=(s.A-s.B).length; s.k=.205; s.teile=[]
        for nm,a,b in(('MastU',0.,s.k),('MastO',s.k,1.)):
            r=.135; P=[(0,0,(a+(b-a)*i/14)*s.L) for i in range(15)]; o=rohr(P,[r*(1-.16*(a+(b-a)*i/14)) for i in range(15)],m,16,nm); store_rest(o); E=[]
            z=s.k*s.L; c=dreh(nm+'Schnitt',[(.001,z),(r*.97,z)],bpy.data.materials.get('PfahlFrisch') or toon('PfahlFrisch','#e6bc8a','#8a5c50','#3c2838',brush=.2,brush_scale=30,line_id=.47),16); store_rest(c); E.append(c); ei=toon('MastEisen','#70768c','#31344c','#12142a',brush=.2,brush_scale=10,rim=.7,line_id=.36) if 'MastEisen' not in bpy.data.materials else bpy.data.materials['MastEisen']
            for zz in([.09] if a==0 else [.42,.70]): e=dreh('MastReif',[(r*.93,zz*s.L-.05),(r*1.06,zz*s.L-.05),(r*1.06,zz*s.L+.05),(r*.93,zz*s.L+.05)],ei,18); store_rest(e); E.append(e)
            o=join([o]+E,nm); at=o.data.attributes.new('ton','FLOAT','POINT'); at.data.foreach_set('value',np.full(len(o.data.vertices),.6,np.float32)); fix_normals(o); outline(o,.007); s.teile.append(o)
        s.M0=T_(*s.B)@V(0,0,1).rotation_difference((s.A-s.B).normalized()).to_matrix().to_4x4(); s.C=s.B.lerp(s.A,s.k)
    def neu(s,kalb,KV):
        """ab 40.35: Mast liegt wirklich quer auf dem Ruecken (Kalb dabei in seiner niedergedrueckten Form)"""
        W=kalb.P+np.array(KV); s.Q=V(2.3,-1.25,0); m=(np.abs(W[...,0]-2.3)<.12)&(np.abs(W[...,1]+1.25)<.12); s.Q.z=float(W[...,2][m].max())+s.R_(.5)-.10; s.d=(s.Q-s.B).normalized(); s.M1=T_(*s.B)@V(0,0,1).rotation_difference(s.d).to_matrix().to_4x4(); s.sc=(s.Q-s.B).length-s.k*s.L
    def R_(s,u): return .135*(1-.16*u)
    def achse(s,KV): return np.array(s.Q-KV),np.array(s.d),s.R_(.5)
    def rollen(s,t,P,KV):
        """oberes Stueck rollt ueber den Schwanz vom Ruecken, faellt auf den Boden und wippt aus"""
        u=max(0.,min(1.,(t-.05)/0.655)); e=.35*u*u+.65*u**3 if u<1 else 1.; xc=2.3-3.25*e; m0=-s.d.z/s.d.y; m=m0*(1-min(1.,e*1.25))**1.0; nx=(s.d.x/s.d.y)*(1-min(1.,e*1.5))-.05*e; dy=-1.; d=V(-nx,-1.,m).normalized(); r=s.R_(.5); W=P.reshape(-1,3)+np.array(KV); g=(W[:,1]+1.25)/d.y; dh=(W[:,0]-(xc+d.x*g))*abs(d.y); w=(np.abs(dh)<r)&(g>-s.sc)&(g<s.L*(1-s.k)-s.sc)
        z=max(r+.0+max(0.,d.z*s.sc),float((W[w,2]+np.sqrt(r*r-dh[w]**2)-d.z*g[w]).max())-.10*max(0.,1-e*9) if w.any() else 0.); k=t-0.705; z+=.09*math.exp(-k*5)*abs(math.sin(k*8.5)) if k>0 else 0.
        c=V(xc,-1.25,z)-d*s.sc; q=V(0,0,1).rotation_difference(d).to_matrix().to_4x4(); return T_(*c)@q@Matrix.Rotation((2.3-xc)/r,4,'Z')@T_(0,0,-s.k*s.L)
    def setze(s,t,hub=0.,auf=None,KV=None):
        u,o=s.teile
        if auf is not None:
            if t<=0: M=T_(0,0,hub)@s.M1; u.matrix_world=M; o.matrix_world=M; return
            a=min(1,t/.55); w=a*a; el=math.asin(s.d.z); u.matrix_world=T_(*(s.B+V(0,0,.10*w)))@Matrix.Rotation(el*w*.93,4,s.d.cross(V(0,0,1)).normalized()*-1)@T_(*(-s.B))@s.M1; o.matrix_world=s.rollen(t,auf,KV); return
        if t<=0: M=T_(0,0,hub)@s.M0; u.matrix_world=s.M0; o.matrix_world=s.M0; return
        # unteres Stueck kippt nach vorn um, oberes schwingt am oberen Ende zur Seite und rutscht vom Ruecken
        a=min(1,t/.55); w=a*a; d=(s.A-s.B).normalized(); ax=V(0,0,1).cross(d).normalized(); el=math.asin(d.z); u.matrix_world=T_(*(s.B+V(0,0,.10*w)))@Matrix.Rotation(el*w*.93,4,d.cross(V(0,0,1)).normalized()*-1)@T_(*(-s.B))@s.M0
        b=max(0,min(1,(t-.10)/1.05)); e=b*b*(3-2*b); z=V(-2.1,-.15,.14); d0=(s.C-s.A).normalized(); d1=(z-s.A).normalized(); q=d0.rotation_difference(d1); bo=.10*math.sin(math.pi*b)
        if t>1.15: k=t-1.15; bo=.05*math.exp(-k*6)*abs(math.sin(k*14))
        o.matrix_world=T_(0,0,bo)@T_(*s.A)@Quaternion().slerp(q,e).to_matrix().to_4x4()@T_(*(-s.A))@s.M0
# ---------------------------------------------------------------- Tuecher mit Zeichen
def segel_gasse(y=61.0):
    """zerrissenes Segel zwischen zwei Rippen, man sieht es ueber den beiden Laeufern"""
    B,Hh=2.5,1.55; m=zeichentuch('WSegelG','#cdbfa6','#6d6078','#2c2742','dunkel',(.16,.20,.84,.84),.95)
    def fn(u,v,t): u=np.asarray(u);v=np.asarray(v); w=.16*np.sin(3.2*u-t*3.1+1.1*v)*(1-.35*v)+.06*np.sin(7*u-t*5.3+2*v); return np.stack([.10+u*B,y+w*(1.1-v)+.1*(1-v),2.30+v*Hh-.16*np.sin(np.pi*u)*(1-v*.2)+.03*np.sin(u*9+t*2)],1)
    return Tuch('WSegelG',m,fn,40,24,5,.16,B/Hh*.0+1.)
def segel_aussen():
    """bemalte Plane aussen am Rumpf, links neben dem Eingang (lesbar fuer Blick Richtung -y)"""
    B,Hh=2.3,1.25; m=zeichentuch('WSegelA','#c4b6a0','#63587a','#2a2544','dunkel',(.12,.20,.88,.86),.95)
    def fn(u,v,t): u=np.asarray(u);v=np.asarray(v); z=2.18+v*Hh-.10*np.sin(np.pi*u); y=np.array([profil(math.asin(min(1,q/5.7))/math.pi,-2.6)[0] for q in np.atleast_1d(z)]); return np.stack([-1.35-u*B,y+.10+.05*np.sin(4*u-t*1.9+2*v)*(1.1-v)+.02*np.sin(9*u+t*2.6),z],1)
    return Tuch('WSegelA',m,fn,30,20,3,.14,1.)
def flagge(x=.3,y=15.2,z0=2.3):
    """Flagge der Leute: haengt zwischen zwei Stangen hinter ihnen (lesbar fuer Blick Richtung +y)"""
    B,Hh=2.9,1.6; m=zeichentuch('WFlagge','#d8c9ae','#75678a','#322c50','dunkel',(.14,.18,.86,.86),.95)
    def fn(u,v,t): u=np.asarray(u);v=np.asarray(v); w=.12*np.sin(3.5*u-t*2.6+1.2*v)*(1.05-v)+.05*np.sin(8*u-t*4.9+2*v); return np.stack([x-B/2+u*B,y+w,z0+v*Hh-.14*np.sin(np.pi*u)*(1-v*.3)],1)
    f=Tuch('WFlagge',m,fn,36,22,9,.10,1.); ba=hm('nbalk'); O=[rohr([(x+sx*(B/2+.05),y+.04,z) for z in np.linspace(-.3,z0+Hh+.25,8)],.045,ba,8,'Stange') for sx in(1,-1)]
    for o in O: store_rest(o); at=o.data.attributes.new('ton','FLOAT','POINT'); at.data.foreach_set('value',np.full(len(o.data.vertices),.6,np.float32))
    f.st=bund(O,'WStange',.006); return f
def segel_wand(name,x0,y_,z0,B,Hh,bild,nach,farb=('#b9ab98','#5d536c','#272240')):
    """Segel an der Innenwand; nach=+1: lesbar fuer Blick Richtung -y, -1: Blick Richtung +y"""
    m=zeichentuch(name,*farb,bild,(.12,.20,.88,.86),.95)
    def fn(u,v,t): u=np.asarray(u);v=np.asarray(v); w=.05*np.sin(4*u-t*1.5+2*v)*(1.1-v)+.02*np.sin(9*u+t*2.2); z=z0+v*Hh-.10*np.sin(np.pi*u); X_=x0+(1-u)*B if nach>0 else x0+u*B; return np.stack([X_,y_(z)+w,z],1)
    return Tuch(name,m,fn,30,20,7,.14,1.)
# ---------------------------------------------------------------- Feuer
class Flammen:
    """viele kleine Feuer: je drei Lagen, Zungen laufen nach oben"""
    def __init__(s,name,n,k=9,m=12): 
        s.n,s.k,s.m=n,k,m; s.O=[]; s.hz=[] 
        for j,(c,st) in enumerate((('#e8401a',1.3),('#ff9a24',1.7),('#ffe9a0',2.2))):
            F=[(q*k*m+i*m+a,q*k*m+i*m+(a+1)%m,q*k*m+(i+1)*m+(a+1)%m,q*k*m+(i+1)*m+a) for q in range(n) for i in range(k-1) for a in range(m)]; o=mesh_ob(f'{name}{j}',[(0,0,-90)]*(n*k*m),F); o.data.materials.append(leuchtstoff(f'{name}M{j}',c,st)); o.visible_shadow=False; s.O.append(o)
    def setze(s,L,t):
        """L: je Feuer (Ort, Halbmesser, Hoehe, Wind x, Wind y) oder None"""
        a=np.arange(s.m)*2*np.pi/s.m; u=np.linspace(0,1,s.k)
        for j,(o,g,hh) in enumerate(zip(s.O,(1.,.72,.42),(1.,.74,.46))):
            V_=np.full((s.n,s.k,s.m,3),(0.,0.,-90.))
            for q,f in enumerate(L[:s.n]):
                if f is None: continue
                p,r,h_,wx,wy=f; fl=1+.16*math.sin(t*17+q*3)+.10*math.sin(t*29+q*7+j); H=h_*hh*fl; R=r*g*(np.sin(np.pi*np.clip(u*.86+.14,0,1))**.7)*(1-.55*u); ph=q*2.1+j
                X_=R[:,None]*np.cos(a)*(1+.20*np.sin(3*a[None]-t*12+u[:,None]*9+ph))+((.20*np.sin(t*9+u*5+ph)*u*r*1.6)+wx*u**1.6*H)[:,None]; Y_=R[:,None]*np.sin(a)*(1+.20*np.sin(2*a[None]+t*10+u[:,None]*7+ph))+((.20*np.cos(t*8+u*6+ph)*u*r*1.6)+wy*u**1.6*H)[:,None]; V_[q]=np.stack([p[0]+X_,p[1]+Y_,np.broadcast_to(p[2]+u[:,None]*H,X_.shape)],-1)
            netz(o,V_.reshape(-1,3))
# ---------------------------------------------------------------- Boden
KW=V(4.0,71.91,0)                                                                    # Versatz der Kopie (wie WT.W1): dort sieht der Boden genauso aus wie hier, damit Ende und Anfang zusammenpassen
def schub(y): return sst(y,15,50)
def bodenH(x,y):
    q=schub(y); u,v=x-KW.x*q,y-KW.y*q; inn=3.6+5.4*(sst(-y,-16,-11)+sst(y,47,54)); a=sst(abs(u if y>50 or y<12 else x),inn,inn+6.5)*(.55+.75*noise.noise(Vector((u*.11,v*.11,3.)))+.25*noise.noise(Vector((u*.35,v*.35,7.)))); f=sst(math.hypot(x,y-35),60,140); return max(-.02,a)*(1+1.4*f)+.012*noise.noise(Vector((u*1.3,v*1.3,1.)))
def gelaende():
    def ach(lo,hi,D):
        X_=[lo]
        while X_[-1]<hi:
            x=X_[-1]; s_=.45+.09*max(0,max(D[0]-x,x-D[1])); X_.append(x+s_)
        return np.array(X_)
    ax,ay=ach(-170,170,(-9,13)),ach(-120,210,(-9,80)); nx,ny=len(ax),len(ay); V_=[(x,y,bodenH(x,y)) for y in ay for x in ax]; o=mesh_ob('Boden',V_,[(j*nx+i,j*nx+i+1,(j+1)*nx+i+1,(j+1)*nx+i) for j in range(ny-1) for i in range(nx-1)]); o.data.materials.append(sand_mat('#7b7690','#30345a','#14173a')); store_rest(o)
    attr(o,'rest',np.array([(x-KW.x*schub(y),y-(KW.y%14.)*schub(y),z) for x,y,z in V_]),'FLOAT_VECTOR')
    for k in o.data.materials[0].node_tree.nodes:
        if k.type=='TEX_IMAGE' and k.image.filepath.endswith('boden.png'): k.image=bpy.data.images.load(WD+'/tex/boden_m.png',check_existing=True)          # trockener Boden ohne Pfuetzen
    return o
def mondstrahlen(L):
    """Lichtbahnen durch die Ritzen: (Ort oben, Ort unten, Breite oben, unten)"""
    m=mat_new('MondStrahl'); n=NT(m.node_tree); a=n.add('ShaderNodeAttribute',attribute_name='a').outputs['Fac']; k=n.add('ShaderNodeValue'); k.name='Stark'; k.outputs[0].default_value=.12; e=n.add('ShaderNodeEmission',i={'Color':hexc('#a8c6ff'),'Strength':1.}); t=n.add('ShaderNodeBsdfTransparent'); mx=n.add('ShaderNodeMixShader',i={0:n.math('MULTIPLY',a,k.outputs[0]),1:t.outputs[0],2:e.outputs[0]}); n.add('ShaderNodeOutputMaterial',i={0:mx.outputs[0]}); m.surface_render_method='BLENDED'; V_=[];F=[];A=[]
    for P,Q_,b0,b1 in L:
        d=(Vector(Q_)-Vector(P)).normalized(); s1=d.cross(V(0,1,0)); s1=(s1 if s1.length>.2 else V(1,0,0)).normalized(); s2=d.cross(s1)
        for s_ in(s1,s2):
            g=len(V_); nn=7; mm=10
            for i in range(mm):
                u=i/(mm-1); c=Vector(P).lerp(Vector(Q_),u); b=b0+(b1-b0)*u
                for j in range(nn): w=-1+2*j/(nn-1); V_.append(c+s_*(w*b)); A.append((1-w*w)**1.2*(1-.72*u)*min(1,u*9+.25))
            F+=[(g+i*nn+j,g+i*nn+j+1,g+(i+1)*nn+j+1,g+(i+1)*nn+j) for i in range(mm-1) for j in range(nn-1)]
    o=mesh_ob('MondStrahl',V_,F); o.data.materials.append(m); attr(o,'a',A); o.visible_shadow=False; return o,k
