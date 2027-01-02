"""IM MAUL: ganzer Film in einer Fahrt.  m_film.py sim | grob ziel T0 T1 dT | test T,T.. [gross] | fein T,.. | render vor|rueck n | plan     (T = Filmsekunden)"""
import sys,os,time
from m_welt import *
import m_tanz as MT, world, post
import mimik as MI, lebendig as LB
wunde=MT.schnitt                                     # alles Wasser kommt aus der Mitte des Schnitts
EX=WD+'/exr_m'; os.makedirs(EX,exist_ok=True); RES=(1080,1920); SMP=2; FPS=30; NAME='M'; STOFF=EX+'/stoff.npz'; TSP=67.25        # Spaltung
def rgb(c): return tuple(hexc(c)[:3])
def misch(t,K):
    if t<=K[0][0]: return K[0][1]
    for a,b in zip(K,K[1:]):
        if t<b[0]: return mix(a[1],b[1],ez((t-a[0])/(b[0]-a[0])))
    return K[-1][1]
def th(t,a,b): return ez((t-a)/(b-a))
def nach(t,m,d): return 0. if t<m else max(0.,1-(t-m)/d)
def drin(T): return T<20.95 or 60.95<T<67.33
def see(T): return 32.22<=T<34.92
# ------------------------------------------------------------- Gesicht des Helden: Brauen, Lider, Mund nach der Handlung
_A=[(0,1.0,0,.10),(1.5,1.15,0,.14),(2.8,.85,0,.04),(8,.6,.05,0),(16.3,.5,.05,0),(17.2,.25,.45,.14),(19.6,.5,.2,.05),(20.4,1.1,0,.12),(24.6,1.05,0,.10),(25.5,.8,0,0),(27.8,.6,.1,0),(28.05,.3,.6,.26),(29.6,.15,.7,.22),(31.6,.25,.55,.16),(35.2,.6,.15,0),(36.4,1.15,0,.12),(38.1,1.05,0,.12),(38.6,.2,.8,.3),(40.3,.3,.7,.3),(40.9,.55,.5,.25),(41.6,.4,.5,.2),(42.05,1.2,0,0),(43.4,1.1,0,0),(45.6,.8,.1,0),(47.4,.65,.1,0),(49.4,.6,.15,.04),(50.6,.5,.25,.06),(51.4,.3,.5,.16),(52.4,.75,.05,.04),(53.5,1.15,0,.12),(58.8,.9,0,.04),(60.6,1.1,0,.12),(62.4,.9,0,.04),(64.2,.35,0,0),(65.8,.45,0,0),(67.0,1.15,0,.14),(69.6,.6,.2,.08),(71.9,.5,.3,.1),(72.8,.5,.45,.2),(73.5,1.0,0,.12),(DF,1.0,0,.10)]
#        Mund: offen, breit, Zaehne zusammen
_MU=[(0,.0125,1.10,1),(2.7,.0120,1.08,1),(3.4,0,1.,0),(17.0,0,1.,0),(17.6,.010,.92,0),(19.3,.004,.95,0),(20.2,.0125,1.1,1),(21.3,.0125,1.1,1),(21.9,0,1,0),(24.35,0,1,0),(24.6,.036,1.,0),(25.1,.038,1.02,0),(25.6,.010,1.05,1),(26.6,0,1,0),(27.9,0,1,0),(28.05,.024,.9,0),(29.0,.012,.9,0),(30.6,.007,.9,0),(31.8,.009,.9,0),(35.4,.004,.95,0),(36.3,.0125,1.1,1),(38.1,.0125,1.1,1),(38.6,.018,.86,0),(40.3,.016,.88,0),(40.7,.022,.9,0),(41.7,.010,.92,0),(42.04,.034,1.02,0),(42.8,.0125,1.12,1),(44.0,.0125,1.1,1),(44.6,.013,.95,0),(47.5,.010,.95,0),(49.,.003,1,0),(51.,.005,.95,0),(52.4,0,1,0),(53.3,.012,1.1,1),(53.5,.038,1.02,0),(53.8,.03,1.,0),(54.6,0,1,0),(59,.008,.95,0),(60.4,.034,1.,0),(61.4,.036,1.,0),(61.8,.0125,1.1,1),(62.8,.006,.95,0),(64.4,0,1,0),(66.8,0,1,0),(67.06,.034,1.,0),(67.5,.038,1.02,0),(70,.018,.95,0),(71.5,.0125,1.1,1),(72.0,.010,.95,0),(72.8,.012,.9,0),(73.4,.0125,1.1,1),(DF,.0125,1.10,1)]
MI.BLINZ['M']=(3.1,5.4,8.9,16.0,18.5,19.4,21.9,23.6,26.3,29.3,30.5,31.5,35.4,36.1,41.3,45.3,46.6,48.1,50.6,52.3,59.2,62.3,64.0,65.1,72.2,73.0)
def linear(K,T): j=max(0,min(len(K)-2,int(np.searchsorted([k[0] for k in K],T))-1)); a,b=K[j],K[j+1]; k=MI.rampe(T,a[0],b[0]); return [a[q]*(1-k)+b[q]*k for q in range(1,len(a))]
def miene(T,a):
    r,ho,au=linear(_A,T); of,br,za=linear(_MU,T); r+=.04*math.sin(T*2.3); atem=(44<T<53) or (61.7<T<64.5); of+=(.0035*math.sin(T*5.2)+.002)*atem; zu=max(a['zu'],MI.lidschlag('M',T)); o=(1-zu)*(1-.45*max(0,a['schlitz']-.1))*(1+au*(1-zu)); P=np.array(MI.S6P,float); P[:,0]*=br; of=max(0.,of); of=0. if of<.0022 else of; P[1:4,1]+=of*np.array([.16,.22,.16]); P[(0,4),1]-=of*.10; d=dict(P=tuple(map(tuple,P)),offen=float(of*1.22) if of else 0,rund=.62,zahn=.34,lippe=.75,d=.0066)
    if za>.5 and of<.02: d['zaehne']='beide'
    return dict(o=max(.02,o),hoch=.35*zu if zu<.9 else .1,runter=r+.12*zu,brauehoch=ho+3*of,blick=MI.blick('M',T),mundart=d),of*MI.KIEFER
def rinnsale(T):
    """Blut am Mund (laeuft, bleibt stehen, das Meer waescht es ab) und Wasser im Gesicht"""
    L=[]; b=MI.rampe(T,43.3,46.8)*(1-MI.rampe(T,69.2,70.4))
    if T>43.2 and b>.01:
        def blut(F):
            P=GES2.weich([(.062,.149),(.070,.130),(.068,.105),(.073,.078),(.070,.050),(.066,.030)],60); n=max(6,int(60*MI.rampe(T,43.3,46.8))); k=1-MI.rampe(T,69.2,70.4); w=[.0052*(1-.35*i/n)+(.0030*math.exp(-((i-n+4)/3.)**2)) for i in range(n)]; F.strich(P[:n],w,'#5e0810',.95*k); F.strich(P[:n]+np.array([.0012,0]),[x*.45 for x in w],'#c02028',.9*k); q=GES2.weich([(.030,.1405),(.050,.143),(.066,.147)],20); F.strich(q,GES2.anschwell(20,.4,.3,.0052),'#8c1018',.9*k); c=GES2.weich([(.150,.470),(.158,.440),(.152,.405),(.160,.370),(.156,.335)],50); m=max(5,int(50*MI.rampe(T,42.6,45.5))); F.strich(c[:m],[.0046*(1-.4*i/m)+.0006 for i in range(m)],'#6c0a12',.9*k)
        L.append(blut)
    nass=MI.rampe(T,28.02,28.2)*(1-MI.rampe(T,33.,36.5))+MI.rampe(T,68.,68.4)*(1-MI.rampe(T,71.5,73.3))
    if nass>.02:
        r=np.random.RandomState(8); T0=28.0 if T<40 else 67.9; W=[(r.uniform(-.27,.27),r.uniform(.24,.62),r.uniform(.10,.30),r.uniform(0,2.2),r.uniform(0,6)) for _ in range(20)]
        def wasser(F):
            for x,z,l,t0,ph in W:
                u=T-T0-t0
                if u<=0: F.poly(GES2.ell(x,z,.0052,.0066),'#e9fffb',.75*nass); continue
                s=min(1.,u/1.5); s=l*(s*.8+.2*s*s); P=GES2.weich([(x+.006*math.sin(ph+q*5),z-s*q) for q in np.linspace(0,1,6)],24); tr=max(.0,1-max(0,u-1.2)/1.1)
                if tr>.02: F.strich(P,[.0008+.0026*(i/23)**1.5 for i in range(24)],'#c9f6f0',.60*nass*tr)
                e=P[-1]; F.poly(GES2.ell(e[0],e[1],.0058,.0080),'#d4faf4',.85*nass*tr); F.poly(GES2.ell(e[0]-.0018,e[1]+.0026,.0018,.0024),'#ffffff',.95*nass*tr)
        L.append(wasser)
    return L
# ------------------------------------------------------------- Boden
_alt=world.ground_z
def bodenZ(x,y): d=math.hypot(max(-17-x,0,x-15),max(-24-y,0,y-50)); return _alt(x,y)*sst(d,2.,26.)+boden(x,y)
world.ground_z=bodenZ
def achse(lo,hi,dicht):
    """Gitterlinien: fein in den Bereichen dicht=[(a,b,schritt)], nach aussen immer groeber"""
    X=[lo]; 
    while X[-1]<hi:
        x=X[-1]; s=.55+.085*max(0,abs(x-5)-22 if x>0 else abs(x)-22)
        for a,b,d in dicht:
            if a-s<x<b: s=min(s,d if x>=a else max(d,a-x))
        X.append(x+s)
    return np.array(X)
def gelaende():
    ax=achse(-170,170,[(-2.85,-.55,.13),(.6,12.,.34),(-6,-2.85,.3)]); ay=achse(-170,170,[(-21.5,-14.5,.34),(-13.4,-11.0,.13),(-11,-2,.34),(36.5,48.5,.30)]); nx,ny=len(ax),len(ay); V_=[]
    for y in ay:
        for x in ax:
            z=bodenZ(x,y); w=math.exp(-((abs(x-.2)-4.9-.35*math.sin(y*.5))/1.05)**2)*sst(y,9.,15.)*(1-sst(y,33.,37.5)); z+=w*(1.0+.35*noise.noise(Vector((x*.7,y*.7,0)))); z-=.5*sst(4.6-abs(x-.2),0,1.2)*sst(y,11,16)*(1-sst(y,33,37)); r=math.hypot(x-BRUNNEN.x,y-BRUNNEN.y); z+=.05*math.exp(-((r-1.3)/.3)**2); z+=.05*noise.noise(Vector((x*.9,y*.9,3.)))*sst(abs(y+22)+abs(x)*.1,0,6)*0; V_.append((x,y,z))
    F_=[(j*nx+i,j*nx+i+1,(j+1)*nx+i+1,(j+1)*nx+i) for j in range(ny-1) for i in range(nx-1) if math.hypot((ax[i]+ax[i+1])/2-BRUNNEN.x,(ay[j]+ay[j+1])/2-BRUNNEN.y)>.92]; o=mesh_ob('Boden',V_,F_); o.data.materials.append(sand_mat()); [setattr(k,'image',bpy.data.images.load(WD+'/tex/boden_m.png')) for k in o.data.materials[0].node_tree.nodes if k.type=='TEX_IMAGE' and k.image.name.startswith('boden.')]; store_rest(o); print('Boden',nx,ny,flush=True); return o
def stoffwind(u,v,t,a=.25,k=7.,f=5.,s=0.): return a*(np.sin(k*u-f*t+s+2.2*v)*.6+np.sin(k*1.9*u-f*1.5*t+3*v+s*2)*.28)
class Gespalten:
    """Hals in zwei Haelften: reisst vom Kopf her auf, die Haelften kippen nach aussen, innen Wasserlicht"""
    def __init__(s,G):
        s.G=G; n=G.nk; s.m=wasserstoff('SchnittW','#124a5c','#2aa0a4','#7ae6da','#f4fffc',1.15,(.5,.5,.5),.9); co=s.co(); C=G.C[G.i]; s.lat=co[:,0]-C[:,0]; s.O=[]
        for sd in(-1,1):
            o=n.copy(); o.data=n.data.copy(); bpy.context.scene.collection.objects.link(o); o.name=f'HalsH{sd}'; ms=o.data.materials; ko=ms[len(ms)-1]; ms.pop(index=len(ms)-1); ms.append(s.m); ms.append(ko); k=len(ms)-2; zu=sd*s.lat<=.03
            for p in o.data.polygons:
                if all(zu[v] for v in p.vertices): p.material_index=k
            for m in o.modifiers:
                if m.type=='SOLIDIFY': m.material_offset=len(ms)-1
            s.O.append((sd,o)); weg(o,True)
    def co(s): n=s.G.nk; c=np.zeros(len(n.data.vertices)*3,np.float32); n.data.vertices.foreach_get('co',c); return c.reshape(-1,3).astype(float)
    def setze(s,t,T):
        an=T>=TSP+.03; weg(s.G.nk,an); an=an and T<72.; [weg(o,not an) for _,o in s.O]
        if not an: return
        co=s.co(); C=s.G.C[s.G.i]; u=np.clip((C[:,1]-9.)/27.,0,1); ta=np.maximum(0.,t-h(TSP+.02)-.75*u); S=np.minimum(.06+1.1*ta+3.2*ta*ta,7.5)*(ta>0); W=np.radians(np.minimum(7*ta+34*ta*ta,62.))
        for sd,o in s.O:
            V_=co.copy(); la=sd*np.maximum(0,sd*s.lat); hx=C[:,0]+sd*1.7; hz=np.maximum(-7.*sst_(C[:,1],37.5,43.),C[:,2]-3.4); dx=C[:,0]+la-hx; dz=co[:,2]-hz; c,si=np.cos(W),np.sin(W); V_[:,0]=hx+dx*c+sd*dz*si+sd*S; V_[:,2]=hz+dz*c-sd*dx*si-10.*th(T,69.7,71.9); netz(o,V_)
def grad(x): return np.gradient(x)
class WundeM(Wunde):
    """Schnitt in der Backe: erst Glut, dann leuchtet das Meer heraus"""
    def setze(s,t,T):
        u=t-s.t0; n=len(s.P); k=max(0.,min(1.,u/s.d)); hell=max(.55+.10*math.sin(T*3.1)+.25*th(T,31.,32.2),1.3*math.exp(-max(0,u-s.d)/.35)); g=th(T,25.5,26.4); auf=1+.25*th(T,27.85,27.95)+1.1*th(T,30.6,32.2)
        for j,(a,b) in enumerate((('#3a0a08','#0a2a34'),('#ff8a1c','#27b8b4'),('#fff2b0','#d8fff6'))):
            o=s.O[j]; A,B=rgb(a),rgb(b); em=[x for x in o.data.materials[0].node_tree.nodes if x.type=='EMISSION'][0]; em.inputs[0].default_value=(*[x*(1-g)+y*g for x,y in zip(A,B)],1)
            if u<0: netz(o,[(0,0,0)]*(2*n)); continue
            w=(1.,.66*min(1,.30+hell),.34*min(1.,hell))[j]; V_=[]
            for i in range(n):
                x=i/(n-1); T_d=(s.P[min(i+1,n-1)]-s.P[max(i-1,0)]).normalized(); q=T_d.cross(s.N[i]).normalized(); f=math.sin(math.pi*min(1,max(0,x/max(k,1e-3))))**.7 if x<=k else 0.; z=1+.20*math.sin(i*1.15+j)+.09*math.sin(i*2.9+j*2); c=s.P[i]+s.N[i]*(.035+.02*j); r=s.b*w*f*z*auf; V_+=[tuple(c+q*r),tuple(c-q*r)]
            netz(o,V_)
def frei_seil(H,n,boden,ziel=None):
    """Kette haengt nur noch an der Glut (Ende l); ziel: loses Ende wird dorthin gezogen"""
    b=np.array(H.enden[1]); D=H.D; N=D.N; l=D.LEN/(N-1); x,v=H.seilx.copy(),H.seilv.copy(); b0=x[-1].copy(); a0=x[0].copy(); caps=H.h.caps(); r=.030
    for i in range(n):
        f=(i+1)/n; Q=b0+(b-b0)*f; y=x+v*.975+np.array([0,0,-.0016])
        for _ in range(12):
            y[-1]=Q
            if ziel is not None: y[0]=a0+(np.array(ziel)-a0)*f
            for k in(0,1): d=y[k+1::2]-y[k:-1:2]; e=np.linalg.norm(d,axis=1)[:,None]+1e-9; c=d*(1-l/e)*.5; y[k:-1:2]+=c; y[k+1::2]-=c
        for A,B,ra,rb in caps: ab=B-A; u=np.clip(((y-A)@ab)/(ab@ab),0,1); d=y-(A+u[:,None]*ab); e=np.linalg.norm(d,axis=1); R=ra+(rb-ra)*u+r; m=(e<R)&(np.arange(N)<N-4); y[m]+=d[m]*((R[m]/np.maximum(e[m],1e-6))-1)[:,None]
        y[:,2]=np.maximum(y[:,2],boden); y[-1]=Q; v=np.clip(y-x,-.07,.07); x=y
    H.seilx,H.seilv=x,v; return x
def wind(T):
    w=V(-1.5,-.8,.25)
    if drin(T): w=V(0,-2.2-1.4*math.sin(T*1.25),.2)
    for a,d,v in((1.5,.6,(0,-5,2)),(20.5,1.0,(0,-3,1)),(22.92,.9,(4,-7,2)),(24.92,.6,(5,-2,2)),(27.92,1.5,(6,-1,3.5)),(38.5,1.8,(0,5,1)),(42.05,.7,(5,-6,2)),(53.5,.8,(0,7,1)),(58.8,1.9,(0,-8,2)),(63.,4.,(0,3.,1.)),(67.55,1.9,(0,9,3)),(71.6,2.8,(1,8,1))): w=w+V(*v)*nach(T,a,d)
    return w
# ------------------------------------------------------------- Film
class Film:
    def __init__(s,sim=False):
        s.H=Held(); s.p=s.H.p; s.A=ablauf(s.p); s.B=s.A.film(F); s.B.bein=s.A.bein; s.B.dropd={}; s.K=KameraM(s.A); s.sim_=sim; O=np.array([np.array(Matrix(r.tolist())@V(0,0,1))-np.array((0,0,1.)) for r in s.A.rig]); x=F*HZ; j=np.clip(x.astype(int),0,s.A.n-2); u=np.clip(x-j,0,1)[:,None]; s.O=O[j]*(1-u)+O[j+1]*u; s.OA=O; s.tw,s.tg=h(WURF),h(GRIFF)
        if sim: return
        s.welt(); s.licht(); s.bau()
    def held(s,i,rel=False):
        B,H,p=s.B,s.H,s.p; M,D,A=B.pose(p,i); p.apply(); t=B.t[i]; T=i/FPS; ab_=Matrix.Identity(4)
        if rel: ab_=T_(*(-s.O[i])); M=ab_@M
        H.h.rig.matrix_world=M; H.h.M=M.copy(); R=M.to_3x3(); Mk={}
        for q in 'rl': Mk[q]=wh.weapon_matrix(M@A[q][0],(R@A[q][1]).normalized(),Vector(B.N[q][i]),0.); H.D.teil[q].matrix_world=Mk[q]
        g=lambda n: float(B.C[n][i,0]); u=g('kx'); r_,l_=H.fokus(Mk['r'],'r'),H.fokus(Mk['l'],'l'); K=r_.lerp(l_,u)+V(0,0,g('kz')); H.kern_=K; Q=(Mk['r'] if u<.5 else Mk['l']).to_3x3().normalized()@Matrix.Rotation(T*2.2,3,'Y'); H.D.kern(K,g('kk'),Q); bpy.context.view_layer.update(); H.D.glutlicht(); Mo=dict(Mk)
        if t>s.tw: Mo['r']=ab_@ebbe(s.A,t); H.D.teil['r'].matrix_world=Mo['r']
        H.enden=[Mo[q]@H.D.oese for q in 'rl']; H.M=Mo; return dict(zu=g('zu'),braue=g('braue'),schlitz=g('schlitz'),glow=g('glow'))
    def ort(s,t): x=np.clip(t*HZ,0,s.A.n-1.001); j=int(x); return Vector(s.OA[j]*(1-(x-j))+s.OA[j+1]*(x-j))
    def kl(s,q,t): return ebbe(s.A,t) if q=='r' and t>s.tw else s.A.klinge_t(q,t)
    def spitze(s,q,t,tt=.98,f=1.): return s.kl(q,t)@s.H.D.pkt(q,tt,f)
    # ---- Welt
    def welt(s):
        sc=bpy.context.scene; gelaende(); rk=toon('Fels','#4b4a55','#23243a','#0f1020',brush=0.25,brush_scale=2,rim=0.4,line_id=0.12); W=[]
        for T in np.arange(0,DF,.06):
            P=s.ort(h(T)); o,b,_,_=s.K.film(T)
            if o.z<9: W+=[((o.lerp(b,u)).x,(o.lerp(b,u)).y) for u in(0,.12,.25,.4)]
            W.append((P.x,P.y))
        W=np.array(W); frei=lambda r: (lambda x,y: ((W-np.array((x,y)))**2).sum(1).min()>r*r and not(abs(x)<6.5 and -9<y<38) and math.hypot(x-BRUNNEN.x,y-BRUNNEN.y)>1.7); rocks(rk,120,5,2.,75,.10,1.5,frei(3.0)); rocks(rk,320,8,.5,56,.03,.17,frei(.55))
        # Wrack mit Segel, Masten, Seilen
        w=ship(True); outline(w,.02); w.location=(-7.5,-30.5,2.6); w.rotation_euler=[rad(a) for a in(10,-4,5)]; s.wr=w; fern=[w]
        for loc,rot,k in(((-46,-8,1.),(-20,4,55),1.1),((40,-24,2.),(26,6,140),1.),((-14,60,-5.6),(-24,-6,-38),1.),((30,63,-5.5),(18,8,26),1.1)): q=kopie(w,'SchiffWrack'); q.location=loc; q.rotation_euler=[rad(a) for a in rot]; q.scale=(k,)*3; fern.append(q)
        k=skeleton(toon('Knochen','#b9b1a4','#6a6474','#35324a',brush=0.2,brush_scale=1.5,rim=0.5)); outline(k,.016); k.location=(-24,8,0); k.rotation_euler=(0,0,.9); s.ske=k; k2=kopie(k); k2.location=(25,4,0); k2.rotation_euler=(0,0,-.5); k2.scale=(.8,)*3; k3=kopie(k); k3.location=(12,58,-7.1); k3.rotation_euler=(0,0,-1.1); fern+=[k,k2,k3]
        for o in fern: o.visible_shadow=False
        ho,se=stoff('holz'),stoff('seil'); Mx,My=-4.4,-27.3; mz=bodenZ(Mx,My); O=[rohr([(Mx-.3,My-.25,mz-.4),(Mx,My,mz+3.5),(Mx+.15,My-.05,mz+9.6)],[.20,.17,.10],ho,10),rohr([(Mx+3.75,My+.14,mz+8.05),(Mx,My+.14,mz+7.95),(Mx-3.8,My+.14,mz+7.7)],[.07,.11,.07],ho,8),rohr([(Mx+3.5,My+.14,mz+2.75),(Mx,My+.14,mz+2.6),(Mx-3.6,My+.14,mz+2.65)],[.05,.08,.05],ho,8)]
        for a,b in(((Mx,My,mz+9.3),(Mx+6.5,My-1.2,mz-.1)),((Mx,My,mz+9.3),(Mx-7,My-2,mz+.2)),((Mx+3.7,My+.14,mz+8.05),(Mx+5.6,My+2.2,mz-.1)),((Mx,My,mz+8.6),(Mx+3.7,My+.14,mz+8.08)),((Mx,My,mz+8.6),(Mx-3.7,My+.14,mz+7.75))): a,b=Vector(a),Vector(b); O.append(rohr([a.lerp(b,u)+V(0,0,-.5*math.sin(math.pi*u)*(a-b).length*.06) for u in np.linspace(0,1,9)],.022,se,5))
        s.mast=fertig(O,'Mast',.010); s.segel=Tuch('Segel',zeichentuch('SegelM','#cdb892','#7c6668','#3a2c42','dunkel',(.16,.22,1.24,.77)),lambda u,v,t:np.stack([Mx-(u-.5)*7.2+.10*np.sin(v*9+u*3)*(1-v),My+.30+.95*np.sin(np.pi*np.clip(v,0,1))**.8*(.75+.25*np.sin(np.pi*u))+stoffwind(u,v,t,.17,6.,3.4),mz+2.75+5.05*v+.10*np.sin(u*6.28)*(1-v)+.15*(u-.5)*-1.],1),44,32,2,.33,1.40)
        # Banner des Dorfes: haengt zwischen zwei Stangen
        bx,by=6.1,-22.9; bz=bodenZ(bx,by); s.bst=fertig([rohr([(bx+2.05,by,bz-.3),(bx+1.98,by,bz+4.1)],[.07,.05],ho,8),rohr([(bx-2.0,by,bz-.3),(bx-1.95,by,bz+4.2)],[.07,.05],ho,8),rohr([(bx+2.3,by,bz+3.95),(bx,by,bz+3.84),(bx-2.3,by,bz+4.0)],[.03,.035,.03],ho,7)],'BannerHolz',.006)
        s.banner=Tuch('Banner',zeichentuch('BannerM','#8f2b30','#451428','#200a1a','hell',(.13,.15,1.90,1.05)),lambda u,v,t:np.stack([bx-(u-.5)*3.6,by+.05+(1-v)**1.2*(.25+stoffwind(u,v,t,.20,6.,4.6)),bz+1.95+1.92*v+.05*np.cos(u*25)*(v>.97)-.03*np.sin(np.pi*u)],1),40,22,5,.22,2.0)
        # Flagge an einem gebrochenen Mast im leeren Becken
        fx,fy=8.1,43.2; fz=-7.; s.fst=fertig([rohr([(fx+1.35,fy-.1,fz-.5),(fx+1.15,fy,fz+1.8),(fx+1.05,fy+.05,fz+4.0)],[.16,.14,.10],ho,10),rohr([(fx+1.25,fy,fz+3.62),(fx,fy+.05,fz+3.75),(fx-1.35,fy+.05,fz+3.62)],[.045,.05,.03],ho,7),rohr([(fx+1.1,fy,fz+2.3),(fx-1.3,fy+.05,fz+3.6)],[.014,.014],se,5)]+[box('Planke',Vector((fx+.9-.5*i,fy-.5-.25*(i%2),fz+.10+.05*i)),Matrix.Rotation(.3*i-.5,3,'Z')@Matrix.Rotation(.1*i,3,'X'),(1.9,.20,.05),ho,.2) for i in range(5)],'Flaggenmast',.006)
        s.flagge=Tuch('Flagge',zeichentuch('FlaggeM','#c9b48e','#77626a','#382a42','dunkel',(.14,.12,1.56,.86)),lambda u,v,t:np.stack([fx-(u-.5)*2.5,fy+.12+(1-v)*(.35+stoffwind(u,v,t,.20,6.,6.5))+.0*u,fz+1.95+1.62*v],1),36,24,9,.30,1.56)
        s.dorf(); s.br=brunnen(); [q.__setattr__('location',BRUNNEN) for q in s.br[:-1]]; s.br[-1].location=BRUNNEN+V(0,0,-.30)
        # Ungeheuer
        s.G=Monster(MK); s.haut=Haut(s.G.l['skull']); s.glatt=Haut(s.G.l['skull'],198); s.H2=spalten(s.G); s.G.stelle(*mon_teile(h(TSP)),basis(h(TSP))); s.hals=Gespalten(s.G); s.schw=schwerter(s.G,s.K)
        # Meer im Ungeheuer: Hoehle aus Fleisch und Rippen, Wasser, treibendes Wrack
        fl=toon('SeeFleisch','#3f6f78','#173844','#0a1a26',brush=.35,brush_scale=.35,rim=.5,line_id=.11); V_=[];n,m=64,40
        for j in range(m+1):
            e=math.pi*j/m
            for i in range(n): a=2*math.pi*i/n; x,y,z=math.sin(e)*math.cos(a),math.cos(e),math.sin(e)*math.sin(a); f=1+.07*noise.noise(Vector((x*3,y*6,z*3)))+.035*math.sin(y*34); V_.append((3+30*x*f,16+46*y*f,5+17*z*f))
        ho_=mesh_ob('SeeHoehle',V_,[(j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n) for j in range(m) for i in range(n)]); ho_.data.materials.append(fl); store_rest(ho_); s.st=[ho_]; kn=toon('SeeKnochen','#a8c8bc','#3c6a74','#183442',brush=.25,brush_scale=.8,rim=.8,line_id=.30); R_=[]
        for k in range(8):
            y=-4+7.2*k; q=math.sqrt(max(.05,1-((y-16)/46)**2)); R_.append(rohr([(3+27*q*math.cos(a),y+1.6*math.sin(a),5+15.6*q*math.sin(a)) for a in np.linspace(-.35,math.pi+.35,30)],[1.05-.45*abs(u) for u in np.linspace(-1,1,30)],kn,10,'Rippe'))
        R_.append(rohr([(3+.4*math.sin(y*.3),y,5+17.*math.sqrt(max(.05,1-((y-16)/46)**2))-1.0) for y in np.linspace(-20,54,40)],[1.2+.45*abs(math.sin(i*1.6)) for i in range(40)],kn,10,'Grat')); r_=fertig(R_,'SeeRippen',.03); s.st.append(r_)
        s.seem=wasserstoff('SeeW','#0c3a4c','#187c8a','#45c8c0','#f0fffa',1.0,(1,1,1),.42); s.see=gitter('SeeWasser',110,150,s.seem); x,y=np.meshgrid(np.linspace(-30,36,110),np.linspace(-12,60,150)); s.seexy=(x,y); attr(s.see,'rest',np.stack([x,y,0*x],-1),'FLOAT_VECTOR'); s.st.append(s.see)
        q=kopie(w,'SeeWrack'); s.seew=q; s.st.append(q)
        for k_ in range(5): t_=tube([Vector((math.cos(a)*r,0,math.sin(a)*r)) for a,r in zip(np.linspace(0,3.3,16),np.linspace(.2,.34,16))],[.05*(1-.05*i) for i in range(16)],kn,6,'x') if 0 else None
        s.quall=Baelle('SeeLicht',leuchtstoff('SeeLichtM','#b8fff0',2.2),26,4,.1); r=random.Random(6); s.qd=[(r.uniform(-9,16),r.uniform(3,40),r.uniform(1.5,13),r.uniform(.03,.10),r.uniform(0,6)) for _ in range(26)]
        for o in s.st[:3]+[s.seew]: o.visible_shadow=False
        # Wasser draussen
        s.welle=Welle('Welle'); s.flut=Flut(); pm=wasserstoff('PfuetzeW','#123c4c','#1f7f8c','#52cfc6',st=1.,lang=(2.5,2.5,1),sc=1.); s.pf=[Pfuetze('Pf1',(3.25,-3.9,.03),pm,40,1),Pfuetze('Pf2',(6.55,-14.75,.03),pm,40,2),Pfuetze('Pf3',(EBBE.x-.2,EBBE.y-.1,EBBE.z+.03),pm,40,3)]
        s.L_dorf=[o for a in s.leute for o in a[0]]+s.kind.teile()+s.posten+[s.banner.o,s.bst]; s.L_nord=[s.flagge.o,s.fst]
    def dorf(s):
        s.leib_=leute(5); s.leute=[]; rs=np.random.RandomState(3); P=[(x,DORF_Y-.5-.9*(i%3)-.4*rs.rand()) for i,x in enumerate(np.linspace(-9,8,24)) if abs(x-KIND.x)>.9]; C=np.array([tuple(s.K.film(T)[0]) for T in np.arange(9.5,16,.05)]); C=C[C[:,2]<6.2]; r=random.Random(12); n=0
        for x,y in P:
            if np.hypot(C[:,0]-x,C[:,1]-y).min()<.72: x+=.0; continue
            k=n%5; a,b=self_kopien(s.leib_[k],n); g=r.uniform(.94,1.07); yw=180+r.uniform(-16,16)+ (x*1.4); s.leute.append(((a,b),V(x,y,bodenZ(x,y)-.02),yw,g,r.uniform(0,6),k)); n+=1
        print('Leute',n,flush=True); K_=[np.zeros(len(a.data.vertices)*3,np.float32) for a,_ in s.leib_]; [a.data.vertices.foreach_get('co',c) for (a,_),c in zip(s.leib_,K_)]; s.leibco=[c.reshape(-1,3).copy() for c in K_]; s.kind=Kind((KIND.x,KIND.y,bodenZ(KIND.x,KIND.y)),180.); s.posten=[]
        # Laternen an Stangen, Wimpelleine
        for i,(x,y) in enumerate(((-3.4,-19.9),(-10.4,-21.4),(-7.4,-20.4),(9.3,-21.3))):
            z=bodenZ(x,y); la=[rohr([(x,y,z-.3),(x+.03,y,z+2.35)],[.045,.035],stoff('holz'),8),rohr([(x,y,z+2.25),(x+.18,y,z+2.42),(x+.36,y,z+2.34)],[.022,.022,.016],stoff('eisen'),7),rohr([(x+.36,y,z+2.34),(x+.36,y,z+2.20)],.006,stoff('eisen'),5),bewegt(dreh('Lat',[(.001,.21),(.03,.20),(.085,.15),(.09,.135),(.07,.13),(.07,-.06),(.085,-.07),(.085,-.09),(.001,-.095)],stoff('eisen'),8,rund=False),T_(x+.36,y,z+1.99)),bewegt(dreh('Glas',[(.001,.125),(.076,.12),(.076,-.05),(.001,-.055)],stoff('glas'),8),T_(x+.36,y,z+1.99))]; s.posten.append(fertig(la,f'Laterne{i}',.005))
    def sichtbar(s,T):
        a=T<16. or 38.2<T<40.7 or 41.9<T<54. or 57.3<T<61.6; [weg(o,not a) for o in s.L_dorf if not o.name.startswith('KindSand')]; weg(s.segel.o,not(a)); [weg(o,not(53.5<T)) for o in s.L_nord]; z=see(T); [weg(o,not z) for o in s.st]; weg(s.G.hp,False)
        for o in(s.G.l['skull'],s.G.jaw): o.visible_shadow=not drin(T)
        s.G.nk.visible_shadow=not drin(T); return a
    def licht(s):
        from held2 import gesichtslicht
        s.welt_=amb('#3a3c66',.42); s.so=sun((62,0,180),2.1,'#ffb060',name='Sonne'); s.ha=sun((56,0,-40),2.3,'#ffe0b8',name='Haupt'); s.ge=gesichtslicht(s.ha,(64,0,-34),2.5,'#ffe6c8'); s.ka=sun((-62,0,-28),2.6,'#ffb060',name='Kante'); s.ha.data.use_shadow=True; s.ka.data.use_shadow=False
        t=np.arange(0,DF+.01,.05); a=[]
        for x in t: o,b,_,_=s.K.film(x); d=o-b; a.append(math.degrees(math.atan2(d.x,-d.y)) if d.xy.length>.25 else a[-1])
        a=np.degrees(np.unwrap(np.radians(a))); k=np.exp(-.5*(np.arange(-14,15)/5.)**2); k/=k.sum(); s.az=(t,np.convolve(np.pad(a,14,'edge'),k,'valid')); s.LK=punktlicht('Kernlicht','#ffb060',.4); s.LX=punktlicht('Stosslicht','#ff9a40',2.5); s.LM=punktlicht('Maullicht','#5fe8d8',1.2); s.LB=punktlicht('Brunnenlicht','#5fe8d8',.3)
        for l in(s.LK,s.LX,s.LM,s.LB): l.data.use_shadow=False
    def licht_setzen(s,T):
        az=float(np.interp(T,*s.az))
        for l,(rx,rz) in((s.ha,(56,-40)),(s.ge,(64,-34)),(s.ka,(-62,-28))): l.rotation_euler=(rad(rx),0,rad(rz+az))
        rot=misch(T,[(0,0.),(20,.25),(45,.8),(58,1.)]); fin=misch(T,[(56,0.),(67.4,1.),(74.4,1.)]); m=lambda a,b,c: tuple((1-fin)*((1-rot)*x+rot*y)+fin*z for x,y,z in zip(rgb(a),rgb(b),rgb(c))); d=1. if drin(T) else 0.; d=max(0.,min(1.,d)) 
        if 20.2<T<21.2: d=1-th(T,20.5,21.05)
        if 60.6<T<61.6: d=th(T,60.8,61.5)
        v=sum(1 for a,b in((38.45,40.32),) if a<T<b)*th(T,38.45,38.8)*(1-th(T,40.05,40.32)); z=1. if see(T) else 0.
        ha=mix(mix(2.3,2.0,rot),1.35,fin)*(1-.34*d)*(1-.35*v)*(1-.45*z); ge=mix(mix(2.5,2.2,rot),1.7,fin)*(1-.16*d)*(1-.25*v); ka=mix(mix(2.6,3.6,rot),3.2,fin)*(1+.35*d)
        c1,c2,c3=m('#ffe0b8','#ffb890','#9fb4dc'),m('#ffe6c8','#ffd0b0','#c8d0ea'),m('#ffb060','#ff7a30','#ff7a38'); te=rgb('#8fe8e0'); mi_=lambda c,w: tuple(x*(1-w)+y*w for x,y in zip(c,te))
        s.ha.data.color=mi_(c1,.30*d+.55*v+.6*z); s.ha.data.energy=ha; s.ge.data.color=mi_(c2,.12*d+.35*v); s.ge.data.energy=ge; s.ka.data.color=mi_(c3,.5*v+.8*z); s.ka.data.energy=ka; s.so.data.color=m('#ffb060','#ff7038','#ff6a2a'); s.so.data.energy=mix(2.1,2.0,fin)*(1-.8*d)*(1-.5*v)*(1-z)
        for q in TON: q.default_value=(*[((1-fin)*((1-rot)*x+rot*y)+fin*z_)*(1-.25*v) for x,y,z_ in zip((1,1,1),(1.0,.74,.68),(.62,.52,.60))],1)
        b=bpy.context.scene.world.node_tree.nodes['Background']; am=m('#3a3c66','#4a2440','#1c2040'); am=tuple(x*(1-.7*z-.5*v)+y*(.7*z+.5*v) for x,y in zip(am,rgb('#1f5a66'))); b.inputs[0].default_value=(*am,1); b.inputs[1].default_value=mix(.42,.40,fin)*(1+.5*z)
    # ---- Effekte bauen
    def bau(s):
        D=s.H.D; s.sm=Spur('SpM',MONDF,44); s.ss=Spur('SpS',SONNEF,44); st=staub_stoff('StaubS','#d2b8a8','#9c8088','#665268'); fe=ball_stoff('Feuer',FEUERB); wa=ball_stoff('WasserB',(('#1c7f8e',1.),('#4fd0c6',1.2),('#f2fffc',1.45)),rauch=('#2b7482','#184a5a')); gi=staub_stoff('GischtS','#f6fffd','#b4e2e0','#6aa8b4',.94,1.9); TON.pop().default_value=(.90,.96,1.,1)
        s.st_=Strom('Staub',st,110,-.6,1); s.fe=Strom('Feuerb',fe,70,1.6,2); s.wa=Strom('WasserT',wa,150,-9.,3); s.gi=Strom('Gischt',gi,90,-4.5,4); q=random.Random(5); d=lambda T,*a: s.st_.dazu(h(T),*a); B=lambda x,y,z=0.: V(x,y,boden(x,y)+z)
        for w in 'lr':
            for z in s.A.P[w]:
                if not z.get('lauf'): continue
                P=s.ort(z['a']); v=(s.ort(z['a']+.02)-P)/.02
                for k in range(3): s.st_.dazu(z['a']+.02*k,B(z['xy'][0]+q.uniform(-.1,.1),z['xy'][1]+q.uniform(-.1,.1),.05),V(q.uniform(-.7,.7),q.uniform(-.7,.7),q.uniform(.5,1.4))-v*.10,q.uniform(.10,.22)*(1 if v.length>3 else .4),q.uniform(.35,.6))
        for a,b,g in((TL,21.98,.24),(23.06,23.45,.22),(25.53,25.9,.2),(MT.TF,43.75,.38),(53.55,53.95,.16)):       # Rutschen
            T=a
            while T<b:
                t=h(T); P=s.ort(t); v=(s.ort(t+.02)-s.ort(t-.02))/.04; k=min(1,v.length/8)
                for w in 'lr': f=s.A.fuss[w][min(s.A.n-1,int(t*HZ))]; d(T,V(f[0]+q.uniform(-.15,.15),f[1]+q.uniform(-.15,.15),.06),v*.35+V(q.uniform(-1.6,1.6),q.uniform(-1.6,1.6),q.uniform(.6,2.6)),g*q.uniform(.5,1.1)*k,q.uniform(.45,.9))
                T+=.02
        S=s.st_.stoss; S(h(22.92),(0,-6.8,.2),34,10.,.95,1.0,.55,1.,1.6); S(h(56.26),EBBE+V(0,0,.1),16,4.5,.34,.8,.9); S(h(42.06),s.ort(h(42.06))+V(-.4,.3,1.2),8,4.,.30,.45); S(h(60.50),(0.02,-7.7,.1),12,3.2,.3,.6,.5); S(h(53.62),(7.3,-9.3,.1),10,3.,.24,.5,.5)
        T=58.75                                                                    # Gebruell weht Sand ueber den Platz
        while T<60.4: d(T,V(q.uniform(-4,4),q.uniform(-9,-5),.1),(q.uniform(-2,2),-q.uniform(5,10),q.uniform(.5,2.5)),q.uniform(.25,.6),q.uniform(.6,1.0)); T+=.035
        # Glut der Sonnenklinge
        for a,b,dt,g in((24.0,25.1,.016,1.),(36.5,38.4,.022,1.1),(40.5,41.4,.022,.8),(49.0,50.7,.020,.8),(62.6,64.5,.03,.6),(64.5,67.45,.014,1.1)):
            T=a
            while T<b: t=h(T); tt=q.uniform(.12,.98); s.fe.dazu(t,s.A.klinge_t('l',t)@D.pkt('l',tt,q.uniform(.5,1.05)),(q.uniform(-.25,.25),q.uniform(-.25,.25),q.uniform(.2,.8)),q.uniform(.025,.075)*g,q.uniform(.22,.45)); T+=dt
        U=wunde(h(24.9)); s.fe.stoss(h(24.90),U,18,5.5,.30,.40)
        # Wasser: Strahl, Tropfen, Ausbruch, Landung
        T=27.90
        while T<29.5:
            t=h(T); k=1-.75*th(T,28.9,29.5); M=s.A.klinge_t('r',t)@D.pkt('r',q.uniform(.45,.75),q.uniform(.4,1.1))
            for _ in range(3 if T<28.9 else 1): s.wa.dazu(t,M,V(q.uniform(1.,5.5),q.uniform(-2.6,2.6),q.uniform(.5,4.5))*k,q.uniform(.018,.055)*(.6+.4*k),q.uniform(.5,.9))
            if T<29.2: s.gi.dazu(t,M+V(q.uniform(-.1,.2),q.uniform(-.2,.2),0),V(q.uniform(.5,3.),q.uniform(-1.5,1.5),q.uniform(.3,2.5))*k,q.uniform(.10,.24)*k,q.uniform(.25,.5))
            T+=.016
        T=26.3
        while T<42.: p=wunde(h(T)); p=V(p.x+.12,p.y+q.uniform(-.25,.25),.55); s.wa.dazu(h(T),p,(q.uniform(-.1,.2),q.uniform(-.1,.1),0),q.uniform(.012,.03),.33); T+=.05
        T=57.0
        while T<57.6: T+=.05
        # Ausbruch: das Meer bricht aus dem Ruecken
        T=TSP+.12
        while T<70.6:
            t=h(T); a=T-TSP; y0=9.+min(1.,a/1.0)*26; n=5 if a<1. else 3
            for _ in range(n):
                y=q.uniform(9.,min(y0,24. if a>.9 else 99.)); ho=(9.5 if a<.9 else 6.5)*q.uniform(.45,1.); s.wa.dazu(t,V(.3+q.uniform(-1.2,1.2),y,2.5),(q.uniform(-4,4),q.uniform(-.5,5.),ho),q.uniform(.10,.42),q.uniform(.9,1.5))
            for _ in range(3): y=q.uniform(9.,min(y0,23. if a>.55 else 99.)); s.gi.dazu(t,V(.3+q.uniform(-1.5,1.5),y,2.8),(q.uniform(-3,3),q.uniform(0,4.),q.uniform(2.,8.)),q.uniform(.5,1.25),q.uniform(.7,1.2))
            T+=.022
        T=70.2
        while T<DF+.2:                                                             # Gischt am Kamm und am Boden der Welle
            y,_H=s.welle_ort(T)[:2]; t=h(T)
            for _ in range(2): s.gi.dazu(t,V(9.5+q.uniform(-9,9),y+q.uniform(2.,4.),-7+.1),(q.uniform(-1,1),q.uniform(1,4),q.uniform(1,3.4)),q.uniform(.25,.6),q.uniform(.5,.9))
            T+=.03
        s.wa.stoss(h(TE),s.ort(h(TE))+V(0,0,.05),40,4.2,.06,.55,1.2,1.,.3); s.gi.stoss(h(TE),s.ort(h(TE))+V(0,0,.05),16,3.4,.22,.5,.7,1.,.2); T=71.7
        while T<DF: P=s.ort(h(T)); s.wa.dazu(h(T),P+V(q.uniform(-.5,.5),q.uniform(-.5,.5),.06),(q.uniform(-.5,.5),q.uniform(.2,1.2),q.uniform(.6,2.)),q.uniform(.012,.03),.5); T+=.05
        s.t1=Truemmer('TrA',34,7,groesse=(.10,.45)); s.t2=Truemmer('TrB',16,17,groesse=(.03,.12)); s.rg=[Ring(f'Rg{i}',c,x) for i,(c,x) in enumerate((('#ffe07a',1.7),('#dfe4f5',1.3),('#8ff0e2',1.5)))]; WF=(WASSER[0],WASSER[1],WASSER[2]); s.strahl=Schweif('Strahl',WF,110,(1.,.66,.30)); s.rinne=[Schweif(f'Rinne{i}',WF,50,(1.,.6,.25)) for i in range(3)]; s.faden=[Schweif(f'Faden{i}',(('#8fc8c0',1.),('#e8fffa',1.4)),26,(1.,.45)) for i in range(7)]; s.licht_=Schweif('Lichtschnitt',(('#ff7a14',1.5),('#ffe07a',1.8),('#ffffff',2.1)),70,(1.,.55,.25)); s.sog=Baelle('Sog',wa,70,8,.12); r=random.Random(9); s.sd=[(r.uniform(0,6.28),r.uniform(.5,1.5),r.uniform(0,1.75),r.uniform(.012,.030),r.uniform(-3,3)) for _ in range(70)]; s.zug=[Schweif(f'Zug{i}',MONDF,40,(1.,.6,.28)) for i in range(6)]
        PN=s.schnittlinie(); s.wu=WundeM('Wu',PN,.105,h(24.88),h(25.02)-h(24.88),s.G.hp,'sonne')
        E=[(h(20.98),kiefM(h(20.98))@V(.3,-7.4,.5),4.4,.40,.09),(h(20.99),kiefM(h(20.98))@V(-.9,-6.6,.6),3.0,.35,.07),(h(22.92),V(0,-7.4,.5),4.5,.4,.08),(h(24.90),U,3.6,.40,.075),(h(24.96),U,2.4,.34,.05),(h(42.05),s.ort(h(42.05))+V(-.35,.3,1.2),2.6,.34,.06),(h(56.26),EBBE+V(0,0,.1),2.2,.36,.045)]+[(h(1.50+.02*i),s.spitze(q_,h(1.5),.99,1.),.9,.34,.016) for i,q_ in enumerate('rl')]+[(h(61.46),kiefM(h(61.45))@V(0,-5.2,.5),.01,.1,.01)]
        s.fu=Splitter('Fk','#ffe9a0',E,4,30,1.9)
        for m in bpy.data.materials:
            if m.use_nodes and m.name.startswith(('Fk','Rg','Lichtschnitt','Strahl','Rinne','Faden','Zug')):
                for x in m.node_tree.nodes:
                    if x.bl_idname=='ShaderNodeOutputAOV': x.inputs[1].default_value=1.0
        for k in bpy.data.objects:
            if k.name.startswith(('Strahl','Rinne','Faden','Zug','Rg','Wu','Lichtschnitt','SpM','SpS','Fk','WasserT','Gischt','Staub','Feuerb','Sog')): k.visible_shadow=False
    def backe(s,y,z):
        a=s.haut.b.ray_cast(Vector((9,y,z)),Vector((-1,0,0))); return (a[0] if a[0] else Vector((2.,y,z)))+V(.04,0,0)
    def schnittlinie(s,n=34):
        o=s.G.l['skull']; b=s.haut.b; L=[]
        for u in np.linspace(-1,1,n):
            y=-5.0+1.12*u; z=1.45+.36*u+.07*math.sin(u*4.2); a=b.ray_cast(Vector((9,y,z)),Vector((-1,0,0))); L.append((a[0],Vector((.92,-.05,.1)).normalized()))
        X=glatt(np.array([tuple(p) for p,_ in L]),.045*HZ/HZ*0+1.2/HZ) if 0 else np.array([tuple(p) for p,_ in L]); X[1:-1,0]=(X[:-2,0]+2*X[1:-1,0]+X[2:,0])/4; return [(Vector(x),nn) for x,(_,nn) in zip(X,L)]
    def welle_ort(s,T):
        """grosse Welle am Ende: (y der Mitte, Hoehe, Ueberschlag)"""
        return misch_lin(T,[(69.8,27.,.2),(70.6,30.5,3.2),(71.5,33.8,6.0),(72.5,37.2,7.2),(73.4,40.0,6.9),(DF+.2,42.3,6.0)]),None,None
    # ---- Effekte je Bild
    def fx(s,i):
        t=float(F[i]); T=i/FPS; G,H_=s.G,s.H; c=bpy.context.scene.camera.location; Hk,Rk,j=mon_teile(t); dorf=s.sichtbar(T)
        for z in ZEIT: z.default_value=T
        G.stelle(Hk,Rk,j,basis(t)); G.zahn_tief(j); G.glut(max(0.,misch(T,[(0,6.),(20.4,10.),(22.9,6.),(25.,11.),(26.5,6.),(41.8,12.),(44,7.),(58.6,7.),(59.1,13.),(61.,9.),(67.2,13.),(67.4,0.)])))
        if dorf: s.leute_setzen(T); s.kind.setze(T); s.segel.setze(T); s.banner.setze(T)
        else: s.kind.sand.B.setze([])
        if T>53.5: s.flagge.setze(T)
        # Spaltung
        auf=T>=TSP+.03
        for o in(G.l['skull'],G.jaw): weg(o,auf)
        for o in s.schw: weg(o,auf or (21.5<T<58.) and j<14)
        for sd,(e,L_) in s.H2.items():
            for o in L_: weg(o,not auf)
            if auf:
                g=max(0.,t-h(TSP+.03)); M=mon(t); e.matrix_world=T_(sd*(.04+1.3*g+3.*g*g),0,-.35*g*g)@M@T_(0,0,-1.)@Matrix.Rotation(rad(sd*min(70,9*g+38*g*g)),4,'Y')@T_(0,0,1.); L_[1].rotation_euler=(rad(j),0,0); o_=max(0,(j-4)/27); L_[1].location=(0,.2*o_,-.35*o_)
        s.hals.setze(t,T)
        if T<TSP+.03: s.wu.setze(t,T)
        else: [weg(o,True) for o in s.wu.O]
        for sp,q in((s.sm,'r'),(s.ss,'l')): s.spur(sp,q,t,T)
        # Speichelfaeden zwischen den Kiefern
        mj=kiefM(t); mm=mon(t); on=drin(T)
        for k,x in enumerate(s.faden):
            X,Y=((-1.15,-6.7),(1.3,-6.3),(-.75,-7.2),(.62,-7.35),(1.55,-5.5),(-1.6,-5.1),(.1,-7.5))[k]; a=mm@V(X,Y,karte('gaumen',X,Y)-.55); b=mj@V(X*.96,Y+.1,.95); l=(a-b).length; r=.030*max(0.,min(1.,(2.35-l)/1.2+.25))
            if not on or r<.004: x.aus(); continue
            x.setze([a.lerp(b,u)+V(.05*math.sin(T*1.7+k+u*3),0,-.16*math.sin(math.pi*u)) for u in np.linspace(0,1,14)],r,c,T,.05,.004,(9,13),2.,lambda u:.35+.65*(2*u-1)**2+.35*math.exp(-((u-(.3+.13*k+T*.12)%1.)/.05)**2))
        s.LM.location=mm@V(0,-1.0,1.3); s.LM.data.energy=(90 if on else 0)*(1+.25*math.sin(T*2.1))+(260*th(T,58.2,59.)*(1-th(T,61.,61.6)))
        s.LB.location=BRUNNEN+V(0,0,.05); s.LB.data.energy=14*(6<T<12)
        # Wasserstrahl aus der Wunde, von der Mondklinge gebogen
        U=wunde(t); nr=(mm.to_3x3()@V(1,-.05,-.02)).normalized(); an=th(T,27.88,27.98)*(1-th(T,28.9,29.6))
        if an>.02:
            E=s.A.klinge_t('r',t)@H_.D.pkt('r',.6,.7); w=min(1.,(T-27.88)/.10); P1=U+nr*1.3+V(0,0,-.25); K=[]
            for u in np.linspace(0,1,24)*w: K.append(U*(1-u)**2+P1*2*u*(1-u)+E*u*u+V(0,math.sin(u*9+T*14)*.05*u,math.cos(u*8+T*12)*.05*u))
            s.strahl.setze(K,.24*an*(1+.08*math.sin(T*50)),c,T,.26,.02,(21,33),30.,lambda u:.55+.55*u**2)
        else: s.strahl.aus()
        for k,x in enumerate(s.rinne):        # laeuft an der Backe herunter, tropft
            on=th(T,26.0+.25*k,27.4+.3*k)*(1-th(T,41.9,42.0)); 
            if on<.02: x.aus(); continue
            y0=-5.0+(-.45,.0,.5)[k]; K=[mm@s.backe(y0+.05*math.sin(u*5+k),1.47+.33*(y0+5.0)-.30*u) for u in np.linspace(0,1,14)*on]
            if on>.98: e=K[-1]; K+=[V(e.x+.02*q_,e.y,max(.03,e.z-(e.z)*q_*q_)) for q_ in np.linspace(.2,1.,7)]
            x.setze(K,(.050,.085,.045)[k],c,T,.18,.006,(13,19),16.,lambda u:min(1,.45+u*3)*(1-.35*u))
        s.pf[0].setze(1.9*min(1.,max(0.,(T-27.)/14.))**.5 if 27<T<62 else 0.); s.pf[1].setze(.95*th(T,43.6,46.)*(1-.55*th(T,50.6,52.5)) if 43<T<62 else 0.); s.pf[2].setze(1.5*th(T,56.5,58.5) if 56<T<70 else 0.)
        # die Ebbe zieht Wasser an: Tropfen steigen auf und kreisen zur Klinge
        L_=[]; an=50.35<T<52.9
        if an:
            E=s.A.klinge_t('r',t)@H_.D.pkt('r',.6,.6); P0=s.pf[1].p
            for a,r,t0,g,w in s.sd:
                u=(T-50.35-t0)/.95
                if not 0<=u<1: L_.append((E,0)); continue
                e=u*u*(3-2*u); p=(P0+V(math.cos(a)*r*.6,math.sin(a)*r*.6,.03)).lerp(E,e); f=.38*math.sin(math.pi*u); p+=V(math.cos(a+w*u*2)*f,math.sin(a+w*u*2)*f*.6,.18*math.sin(math.pi*u)); L_.append((p,g*min(1,u/.08)*(1-.5*u),0.))
        s.sog.setze(L_)
        # nach dem Wurf: Sog am Boden zur Mondklinge
        for k,x in enumerate(s.zug):
            u=((T-56.6)*.9+k/6)%1.; on=th(T,56.5,56.8)*(1-th(T,58.,58.5)); a=k*1.047+.4
            if on<.02: x.aus(); continue
            r1=3.4*(1-u); K=[EBBE+V(math.cos(a+v*.8)*(r1*(.35+.65*v)+.15),math.sin(a+v*.8)*(r1*(.35+.65*v)+.15),.06) for v in np.linspace(0,1,14)]; x.setze(K,.07*on*math.sin(math.pi*min(1,u*1.02)),V(c.x,c.y,60),T,.2,.01,(9,13),8.,lambda v:(1-v)**.6*min(1,.2+v*6))
        # Meer im Ungeheuer
        if see(T):
            x,y=s.seexy; z=.55*rausch2(x*.16+T*.25,y*.16-T*.5)+.28*rausch2(x*.42-T*.5,y*.42)+.10*rausch2(x*1.2,y*1.2+T*1.4); netz(s.see,np.stack([x,y,z+400.],-1)); attr(s.see,'schaum',np.clip((z-.34)*1.7,0,.7)); [o.__setattr__('location',(0,0,400)) for o in s.st[:2]]; s.seew.location=(8.5,26,400-.5+.2*math.sin(T*1.3)); s.seew.rotation_euler=(rad(8+4*math.sin(T*1.1)),rad(-7+3*math.sin(T*.9)),rad(112)); s.seew.scale=(.62,)*3; s.quall.setze([(V(a+.5*math.sin(T*.7+p),b,400+z_+.5*math.sin(T*1.1+p*2)),g) for a,b,z_,g,p in s.qd])
        else: s.quall.setze([])
        # Vision: die Flut ueber dem Dorf; Ende: das Meer
        if 38.3<T<40.4: u=(T-38.3)/2.1; s.welle.aus(False); s.welle.setze((0,-36.5+9.5*u,2.6),(0,1),mix(9.,14.5,ez(u)),.42+.42*u,T,1.)
        elif T>69.9: y=s.welle_ort(T)[0]; hh_=misch_lin(T,[(69.8,.2),(70.6,3.2),(71.5,6.0),(72.5,7.2),(73.4,6.9),(DF+.2,6.0)]); cu=misch_lin(T,[(69.8,.1),(71.5,.35),(72.8,.62),(73.6,.92),(DF+.2,1.12)]); s.welle.aus(False); s.welle.setze((8.,y,-7.*sst(y,37.5,43.)-.1),(0,1),hh_,cu,T,th(T,71.4,73.4))
        else: s.welle.aus(True)
        an=T>TSP+.25; weg(s.flut.o,not an)
        if an: s.flut.setze(8.,misch_lin(T,[(67.5,13.),(67.8,21.),(68.6,28.),(69.4,34.5),(70.3,40.),(71.2,45.5),(72.,50.),(DF+.2,58.)]),T,br=mix(4.2,10.,th(T,68.,71.5)),hh=1.,mx=lambda y:.4+8.5*sst(y,33,46),prof=lambda y:np.interp(y,(8,24,29,36,42,46,60),(2.6,2.9,2.4,1.5,.55,.16,.10)))
        # Lichtschnitt beim letzten Hieb
        if TSP-.07<T<TSP+.35:
            f=.10+.22*math.exp(-max(0,T-TSP)/.08); f*=1-th(T,TSP+.15,TSP+.35); K=[mm@V(0,y,karte('gaumen',0,y)-.10) for y in np.linspace(-7.5,-7.5+5.2*th(T,TSP-.07,67.33),12)] if T<67.33 else [V(G.C[k][0],G.C[k][1],G.C[k][2]+3.6) for k in range(2,int(6+26*th(T,67.30,67.6)))]
            s.licht_.setze(K,f*(.38 if T<67.33 else 1.6),c,T,.2,.05,(17,23),20.,lambda v:math.sin(math.pi*min(1,max(.02,v)))**.4)
        else: s.licht_.aus()
        bes=set()
        for a,p,r,b,k,art in((24.90,U,2.6,.5,0,1),(28.0,s.A.klinge_t('r',h(28.))@H_.D.pkt('r',.6,.7),1.15,.13,2,1),(22.92,V(0,-6.6,.08),8.,1.0,1,0),(53.54,s.ort(h(53.54))+V(-.2,.8,1.5),2.2,.3,1,1),(56.28,EBBE+V(0,0,.05),3.4,.5,1,0),(67.52,V(.3,18,4.),17.,2.0,2,1),(71.57,s.ort(h(TE))+V(0,0,.06),3.,.35,2,0)):
            u=(T-a)/.5
            if 0<u<1: Mr=T_(*p)@(Matrix.Rotation(math.pi/2,4,'X') if not art else (p-c).to_track_quat('Y','Z').to_matrix().to_4x4()); s.rg[k].setze(Mr,.2+r*raus(u),b*(1-u)*(1. if art else .20),.05,T); bes.add(k)
        for k,x in enumerate(s.rg): x.aus() if k not in bes else None
        s.t1.setze(V(.3,16.,3.),t-h(67.5),8.,11.,3.); s.t2.setze(V(.2,-7.0,.1),t-h(22.92),5.,6.,1.6); s.fu.setze(t,c)
        for x in(s.st_,s.fe,s.wa,s.gi): x.setze(t)
        K0=H_.kern_; s.LK.location=K0-(K0-c).normalized()*.5; s.LK.data.energy=misch(T,[(0,26.),(20.,26.),(21.,40.),(24.3,60.),(25.4,110.),(27.,40.),(31.,20.),(36.8,95.),(40.,60.),(42.,40.),(45.,18.),(49.4,70.),(51.,26.),(53.5,40.),(60.,45.),(62.,40.),(66.6,150.),(67.3,220.),(67.8,80.),(71.,50.),(74.4,26.)])*(0. if see(T) else 1.); s.LX.data.energy=0
        for a,p,f,e,d in((1.5,s.ort(h(1.5))+V(0,0,2.9),'#ffe0a0',60,.25),(20.98,V(0,-4.,2.5),'#ffe0a0',600,.25),(24.90,U+V(.7,-.5,.2),'#ffb050',700,.35),(27.94,U+V(1.2,-.4,.4),'#7ff0e4',420,.5),(42.05,s.ort(h(42.05))+V(0,-.5,1.5),'#ffe0a0',260,.25),(56.27,EBBE+V(0,.5,.8),'#cdd6ff',160,.3),(67.2,s.ort(h(67.2))+V(0,1.,1.5),'#ffc060',300,.2),(67.5,V(.5,20,7.),'#a8fff0',9000,1.3),(71.56,s.ort(h(TE))+V(.5,1,1.),'#a8fff0',200,.4)):
            if a<=T<a+d: s.LX.location=p; s.LX.data.color=rgb(f); s.LX.data.energy=e*nach(T,a,d)
        if 69.6<T<71.35: P_=s.ort(t)+V(0,0,1.2); s.LX.location=P_+(c-P_).normalized()*2.0+V(0,0,.7); s.LX.data.color=rgb('#ffcf9a'); s.LX.data.energy=190*th(T,69.6,69.9)*(1-th(T,71.1,71.35))      # damit er sich von der schwarzen Sonne abhebt
    def sparen_bau(s):
        """Rechenzeit: Koepfe der Leute gibt es auch grob (fuer die Ferne); was weder selbst noch mit Schatten im Bild ist, wird je Bild ausgeblendet"""
        s.kopf_fein={}; s.kopf_grob={}
        for (a,b),*_ in s.leute:
            n=b.name.split('.')[0]
            if n not in s.kopf_grob:
                q=b.copy(); q.data=b.data.copy(); bpy.context.collection.objects.link(q); q.modifiers.clear(); m=q.modifiers.new('d','DECIMATE'); m.ratio=.10; bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); s.kopf_grob[n]=bpy.data.meshes.new_from_object(q.evaluated_get(dg)); bpy.data.objects.remove(q)
            s.kopf_fein[b.name]=b.data
        s.stein=[(o,o.matrix_world.translation.copy(),max(o.dimensions)*.6+.1) for o in bpy.data.objects if o.type=='MESH' and o.name.startswith('Fels')]; s.weg_=[]
    def sparen(s,c,b,li):
        for o in s.weg_: o.hide_render=False
        s.weg_=[]; M=(b-c).to_track_quat('-Z','Y').to_matrix(); r_,u_,f_=M.col[0],M.col[1],-M.col[2]; th_=18/li*1.10; tw=th_*.60; L=[-(l.matrix_world.to_3x3().col[2]).normalized() for l in(s.ha,s.so)]
        def draussen(p,r):
            P=[p-c]+[p-c+d*k for d in L for k in(6.,18.)]; v=[(q.dot(f_),q.dot(r_),q.dot(u_)) for q in P]
            return all(z<-r for z,_,_ in v) or all(x>tw*max(z,0)+r*1.25 for z,x,_ in v) or all(x<-tw*max(z,0)-r*1.25 for z,x,_ in v) or all(y>th_*max(z,0)+r*1.25 for z,_,y in v) or all(y<-th_*max(z,0)-r*1.25 for z,_,y in v)
        def aus(o):
            if not o.hide_render: o.hide_render=True; s.weg_.append(o)
        for (a,b_),p,*_ in s.leute:
            d=(p+V(0,0,1.5)-c).length; n=b_.name.split('.')[0]; D_=s.kopf_grob[n] if d>5.5 else s.kopf_fein[b_.name]
            if b_.data!=D_: b_.data=D_
            if draussen(p+V(0,0,1.),1.5): aus(a); aus(b_)
        for o,p,r in s.stein:
            if draussen(p,r): aus(o)
        for o in bpy.data.objects:
            if o.name.startswith(('Kind','Brunnen','Gefallen','Gerippe')) and o.type=='MESH' and not o.hide_render:
                q=[o.matrix_world@Vector(x) for x in o.bound_box]; m=sum(q,V(0,0,0))/8
                if draussen(m,max((x-m).length for x in q)+.3): aus(o)
    def leute_setzen(s,T):
        for (a,_),co in zip(s.leib_,s.leibco): z=np.clip(.92-co[:,2],0,1)**1.4; V_=co.copy(); V_[:,0]+=z*(.055*np.sin(T*3.1+co[:,1]*6)+.025*np.sin(T*5.3+co[:,0]*9)); V_[:,1]+=z*(-.05+.055*np.sin(T*2.6+co[:,0]*7)); netz(a,V_)
        angst=th(T,38.3,38.9) if 38<T<41 else 0.
        for (a,b),p,yw,g,ph,k in s.leute:
            M=T_(*p)@Matrix.Rotation(rad(yw+2.*math.sin(T*.6+ph)),4,'Z')@Matrix.Scale(g,4)@T_(0,0,.1)@Matrix.Rotation(rad(.9*math.sin(T*1.15+ph)),4,'Y')@Matrix.Rotation(rad(.6*math.sin(T*.95+ph*2)),4,'X')@T_(0,0,-.1); a.matrix_world=M; w=14*math.sin(.45*T+ph*3)+9*math.sin(.83*T+ph); q=.5+.5*math.sin(.37*T+ph*5); b.matrix_world=M@T_(0,0,1.44)@Matrix.Rotation(rad(w*(1-angst)),4,'Z')@Matrix.Rotation(rad(-3+9*(q**3)-9*angst),4,'X')@T_(0,0,-1.44)
    def spur(s,sp,q,t,T,dauer=.13):
        if see(T) or (q=='r' and (53.5<T<53.7 or T>72.4)): return sp.aus()
        n=sp.n; pk=[]
        for i in range(n): M=s.kl(q,max(0,t-dauer*i/(n-1))); pk.append((M@s.H.D.pkt(q,.64,1.25),M@s.H.D.pkt(q,.60,-1.0)))
        o,o2=(s.ort(t),s.ort(max(0,t-.025))) if not(q=='r' and t>s.tw) else (ebbe_ort(s.A,t),ebbe_ort(s.A,t-.025)); j=int(round(.025/dauer*(n-1))); v=((pk[0][0]-pk[j][0])-(o-o2)*.55).length; k=max(0,min(1,(v-.22)/.30))
        if 67.4<T<68: k=0
        sp.setze(pk,bpy.context.scene.camera.location,k,t=T) if k>.03 else sp.aus()
def misch_lin(t,K):
    z=[k[0] for k in K]; r=[np.interp(t,z,[k[q] for k in K]) for q in range(1,len(K[0]))]; return float(r[0])
def self_kopien(ab_,n):
    a,b=ab_; return (a,b) if n<5 else (kopie(a),kopie(b))
def sim(T0=0.,TN=0.):
    """Stoff und Kette fuer alle Bilder; sim(66.3,67.4): nur das Ende neu, ab TN eingesetzt (dort sieht ihn niemand)"""
    i0=int(round(T0*FPS)); iN=int(round(TN*FPS))
    s=Film(True); H,hh=s.H,s.H.h; st=[]; se=[]; t0=time.time(); v=np.gradient(s.O,axis=0)/np.maximum(np.gradient(F),1e-4)[:,None]; fang=None
    def schritt(i,dt,sub,erst=False,k=1.):
        T=i/FPS; s.held(i,True); w=np.array(wind(T))-np.clip(v[i]*.75,-11,11)*k*(0. if 67.4<T<67.75 else 1.); o=s.O[i]; g=boden(o[0],o[1])-o[2]
        if float(s.B.C['anker'][i,0])>.5: g=-.04
        elif o[2]-boden(o[0],o[1])>2.: g=-90.
        hh.sim(tuple(w),dt,sub=sub,it=9,ground=g+.036); return g
    def kette(i,g,erst=False):
        nonlocal fang
        T=i/FPS; n=300 if erst else 30
        if WURF+.02<T<72.60: return frei_seil(H,n,g+.05)
        if 72.60<=T<73.25:
            a=np.array(H.enden[0]); u=ez((T-72.60)/.62)
            if fang is None: fang=H.seilx[0].copy()
            return frei_seil(H,n,g+.05,fang*(1-u)+a*u+np.array((0,0,.35*math.sin(math.pi*u))))
        return H.seil_schritt(n,erst,False,g+.05)
    g=schritt(i0,1/20,4,True); i0 and H.seil_schritt(300,True,False,g+.05); kette(i0,g,True)
    for _ in range(20): kette(i0,schritt(i0,1/20,4))
    for i in range(i0,NB):
        dt=max(.006,float(F[i]-F[max(0,i-1)])) if i>i0 else 1/30; g=schritt(i,dt,max(3,int(round(dt*180)))); x=kette(i,g); st.append(hh.cloth_state()); se.append(x.copy())
        if i%100==0: print('SIM',i,f'{time.time()-t0:.0f}s',flush=True)
    if i0: A=dict(np.load(STOFF)); A['_F']=F; A['_seil'][iN:]=np.stack(se)[iN-i0:]; [A[k].__setitem__(slice(iN,None),np.stack([x[k] for x in st])[iN-i0:]) for k in st[0]]; os.replace(STOFF,STOFF[:-4]+'_alt.npz'); np.savez(STOFF,**A); print('SIM fertig ab',T0,f'{time.time()-t0:.0f}s',flush=True); return
    np.savez(STOFF,_seil=np.stack(se).astype(np.float32),_F=F,**{k:np.stack([x[k] for x in st]).astype(np.float32) for k in st[0]}); print('SIM fertig',NB,f'{time.time()-t0:.0f}s',flush=True)
FA=dict(Koerper=(.85,.6,.45),Kopf=(.9,.65,.5),Haare=(.05,.05,.06),Bart=(.05,.05,.06),Schal=(.8,.05,.05),Mond=(.75,.8,1.),Sonne=(1.,.45,.05),LevZ=(.9,.85,.7),Lev=(.12,.16,.30),HalsH=(.12,.16,.30),Haelfte=(.12,.16,.30),Boden=(.42,.36,.34),Fels=(.3,.28,.36),SchiffW=(.28,.2,.2),Spur=(1,1,1),Mantel=(.1,.12,.3),Hose=(.25,.22,.3),Stiefel=(.3,.18,.1),Licht=(1,.9,.4),Sp=(1,.95,.8),Wu=(.3,1.,.9),Feuer=(1.,.6,.1),LeuteK=(.75,.5,.4),Leute=(.35,.3,.4),KindKopf=(.9,.65,.5),Kind=(.5,.33,.2),Segel=(.85,.75,.58),Banner=(.6,.15,.18),Flagge=(.85,.75,.58),Mast=(.35,.25,.2),Brunnenw=(.3,.9,.85),Brunnen=(.5,.5,.55),Gefallen=(.7,.7,.8),Welle=(.15,.6,.65),Flut=(.15,.6,.65),Pf=(.15,.6,.65),Strahl=(.4,1,.95),Rinne=(.4,1,.95),Wasser=(.3,.85,.85),SeeW=(.1,.5,.55),See=(.25,.45,.5),Laterne=(1,.8,.3),Rg=(1,1,.8),Zug=(.8,.85,1.),Sog=(.4,1,.95))
def grob(ts,ziel,res=(216,384)):
    s=Film(); sc=render_setup(res,1); sc.render.engine='BLENDER_WORKBENCH'; sc.render.image_settings.file_format='JPEG'; sc.render.film_transparent=False; sh=sc.display.shading; sh.light='STUDIO'; sh.color_type='OBJECT'; sh.show_object_outline=True; sh.show_cavity=False; sc.display.render_aa='FXAA'; sc.world.color=(.32,.36,.5); sh.background_type='WORLD'; sc.use_nodes=False; import cv2; t0=time.time(); R=[]; print('GEBAUT',flush=True)
    for T in ts:
        i=min(NB-1,int(round(T*FPS))); o,b,li,ro=faehrt(i/FPS,*s.K.film(i/FPS)); kamera(o,b,li,ro); bpy.context.view_layer.update(); s.held(i); s.fx(i); s.licht_setzen(i/FPS)
        for q in sc.objects:
            if q.type!='MESH': continue
            if q.name.startswith(('Schalenden','Seil')): q.hide_render=True; continue
            for k,v in FA.items():
                if q.name.startswith(k): q.color=(*v,1); break
            if q.name.startswith(('Staub','Gischt')): q.hide_render=True
        f=f'/dev/shm/mg{T:.3f}_{os.getpid()}.jpg'; sc.render.filepath=f; bpy.context.view_layer.update(); bpy.ops.render.render(write_still=True); q=cv2.imread(f); os.remove(f); cv2.putText(q,f'{T:.2f}',(4,16),0,.5,(255,255,255),1); R.append(q)
    k=min(10,len(R)); R+=[np.zeros_like(R[0])]*((-len(R))%k); cv2.imwrite(ziel,np.vstack([np.hstack(R[j:j+k]) for j in range(0,len(R),k)]),[1,88]); print('GROB',len(ts),f'{time.time()-t0:.0f}s',flush=True)
from fahrt import fahrt
def faehrt(T,o,b,li,ro):
    """kleine Fahrten, damit die Kamera nie steht (Zeit = Filmzeit)"""
    L=(b-o).length; fo,fz=fahrt('m',T,o,o+(b-o)/L*2); fo,fz=Vector(fo),Vector(fz); return fo,fo+(fz-fo)*(L/2),li,ro
def render(idx,res=RES,smp=SMP,out=None):
    s=Film(); s.sparen_bau(); import schattig; dop=schattig.Doppel(ausser=('Mantelschoesse','Schalenden'),nur=('Koerper','KindKopf','Kopf','Haare','Bart','Stiefel','LeuteKopf','Mantel','Hose'),ziel=4500); sc=render_setup(res,smp); sc.eevee.shadow_step_count=2; sc.eevee.shadow_pool_size=os.environ.get('POOL','256'); C=dict(np.load(STOFF)) if os.path.exists(STOFF) else None; LB.kiefer_bauen(); bpy.data.objects['Boden'].visible_shadow=False; s.ge.data.use_shadow=False; import narben_an as NA; print('BAU',flush=True)
    if C is not None and (len(C['_F'])!=NB or abs(C['_F']-F).max()>.02): print('STOFF PASST NICHT',flush=True)
    for i in idx:
        dst=f'{out or EX}/{i:04d}'
        if os.path.exists(dst+'.json') and not out: continue
        t=float(F[i]); T=i/FPS; t0=time.time(); o,b,li,ro=faehrt(T,*s.K.film(T)); kamera(o,b,li,ro); bpy.context.view_layer.update(); a=s.held(i); p=s.O[i]
        if C is not None:
            X={k:v[i]+p for k,v in C.items() if k[0]!='_'}; s.H.h.cloth_set(X); bpy.context.view_layer.update()
            if (o-(Vector(p)+V(0,0,1.5))).length<7: X['Schalenden']=LB.schal_frei(s.H,X['Schalenden'],sc); s.H.h.cloth_set(X)
            s.H.seil_zeigen(C['_seil'][i]+p)
        w,kf=miene(T,a); s.H.gesicht(a,T,.7,.35); NA.EXTRA=rinnsale(T); NA.gesicht(s.H.wahl['g'],luecke=False,**w)
        for nm in('Kopf','Bart'): bpy.data.objects[nm].data.shape_keys.key_blocks['Kiefer'].value=kf
        s.licht_setzen(T); s.fx(i); bpy.context.view_layer.update(); s.sparen(o,b,li); dop.folgen(); t1=time.time(); sc.render.filepath=dst+'.exr'; bpy.context.view_layer.update(); bpy.ops.render.render(write_still=True); (R,f),cp=cam_info(sc.camera,sc)
        json.dump(dict(R=R.tolist(),f=f/res[1],p=cp.tolist(),t=T,tau=t,i=i,held=list(p)),open(dst+'.json','w')); print(f'R {i} T{T:.2f} {time.time()-t0:.1f}s bau {t1-t0:.1f} speicher {int(open("/proc/self/statm").read().split()[1])*4096/1e9:.2f}',flush=True)
        if not out and int(open('/proc/self/statm').read().split()[1])*4096>4.7e9: print('NEUSTART wegen Speicher',flush=True); break
if __name__=='__main__':
    m=sys.argv[1]; I_=lambda x:[min(NB-1,int(round(float(q)*FPS))) for q in x.split(',')]
    if m=='sim': sim(*[float(x) for x in sys.argv[2:4]])
    if m=='grob': a,b,d=[float(x) for x in sys.argv[3:6]]; grob(list(np.arange(a,b+1e-6,d)),sys.argv[2])
    if m=='grobl': grob([float(x) for x in sys.argv[3].split(',')],sys.argv[2],(324,576))
    if m=='test': os.makedirs(EX+'/t',exist_ok=True); g='gross' in sys.argv; render(I_(sys.argv[2]),(540,960) if g else (270,480),3 if g else 1,EX+'/t')
    if m=='fein': os.makedirs(EX+'/g',exist_ok=True); render(I_(sys.argv[2]),RES,SMP,EX+'/g')
    if m=='render':
        I=[i for i in range(NB) if not os.path.exists(f'{EX}/{i:04d}.json')]
        kl=lambda i: 0 if i%6==0 else 1 if i%6==3 else 2      # erst jedes 6. Bild, dann jedes 3., dann der Rest: so gibt es frueh eine Vorschau aus fertigen Bildern
        I.sort(key=(lambda i:(kl(i),-i)) if sys.argv[2]=='rueck' else (lambda i:(kl(i),i)))
        if I: render(I[:int(sys.argv[3]) if len(sys.argv)>3 else 28])
    if m=='plan':
        s=Film(True); R_=[];p_=[];f_=[]
        for i in range(NB): o,b,li,ro=faehrt(i/FPS,*s.K.film(i/FPS)); q=(b-o).to_track_quat('-Z','Y')@Quaternion((0,0,1),math.radians(ro)); R_.append(np.array(q.to_matrix())); p_.append(tuple(o)); f_.append(li/36)
        np.savez(WD+'/m_kamera.npz',R=np.array(R_),p=np.array(p_),f=np.array(f_),held=s.O,tau=F)
    quit_()
