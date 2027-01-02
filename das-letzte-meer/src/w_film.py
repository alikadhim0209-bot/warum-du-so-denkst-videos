"""DER WASSERDIEB: ganzer Film in einer Fahrt.  w_film.py sim | grob ziel T,T.. | grobl | test | fein | render vor|rueck n | plan     (T = Skriptsekunden; w_warp.json dehnt sie spaeter auf echte Stimmen)"""
import sys,os,time
from w_welt import *; from w_kalb import Kalb
import w_tanz as WT, mimik as MI, lebendig as LB, gesicht as GZ, narben_an as NA
from w_text import TEXT,st,LANG; from mathutils import Euler
h,DF=WT.h,WT.DF; FPS=30; NB=int(round(LANG*FPS)); VB=45; EX=WD+'/exr_w'; os.makedirs(EX,exist_ok=True); RES=(1080,1920); SMP=2; STOFF=EX+'/stoff.npz'
TT=np.array([st(i/FPS) for i in range(NB)]); FV=np.r_[WT.hv(np.arange(-VB,0)/FPS),WT.hv(TT)]; F=FV[VB:]; KV=V(*WT.KALB); W1=V(*WT.W1)
def rgb(c): return tuple(hexc(c)[:3])
ez=lambda x:(lambda q:q*q*(3-2*q))(min(1.,max(0.,x)))
def th(t,a,b): return ez((t-a)/(b-a))
def nach(t,m,d): return 0. if t<m else max(0.,1-(t-m)/d)
def an_aus(t,a,b,c,d): return th(t,a,b)*(1-th(t,c,d))
def misch(t,K):
    if t<=K[0][0]: return K[0][1]
    for a,b in zip(K,K[1:]):
        if t<b[0]: return mix(a[1],b[1],ez((t-a[0])/(b[0]-a[0])))
    return K[-1][1]
def rund(f):
    """letzte 1.2 s gehen weich in den Anfang ueber"""
    def g(t,*a): q=th(t,DF-1.2,DF); return f(t,*a) if q<=0 else f(t,*a)*(1-q)+f(t-DF,*a)*q
    return g
@rund
def ruhe(t,q): return sum(a*math.sin(t*w+q*p) for a,w,p in((.55,1.35,1.),(.28,2.9,2.3),(.17,5.3,3.7)))
# ------------------------------------------------------------- Mund nach dem Text
MUNDF=dict(a=(.050,1.0),e=(.026,1.05),i=(.016,1.12),o=(.034,.80),u=(.017,.70),y=(.018,.75)); MUNDF.update({'ä':(.040,1.05),'ö':(.026,.78),'ü':(.015,.72)})
def _mund(wer):
    K=[(-1,0.,1.)]
    for w,a,b,s in TEXT:
        if w!=wer: continue
        g=[(c,1.7 if c in MUNDF else .45 if c==' ' else 3.6 if c in '.?!' else 2.2 if c==',' else .8) for c in s.lower()]; g[-1]=(g[-1][0],.2); S=sum(x for _,x in g); t=a; K.append((a-.05,0.,1.))
        for c,x in g:
            d=(b-a)*x/S
            if c in MUNDF: K.append((t+d*.5,)+MUNDF[c])
            elif c in 'mbp': K.append((t+d*.5,0.,1.))
            elif c in '.,?!': K+=[(t+d*.25,0.,1.),(t+d*.85,0.,1.)]
            elif c!=' ' and c.isalpha(): K.append((t+d*.5,.010,1.))
            t+=d
        K.append((b+.08,0.,1.))
    K.append((999,0.,1.)); return np.array(K)
MU={w:_mund(w) for w in 'NH'}
def mund(w,t): z=MU[w]; return tuple(float(sum(np.interp(t+d,z[:,0],z[:,k]) for d in(-.03,0,.03))/3) for k in(1,2))
def lid(t,zeiten,schnell=.23):
    z=0.
    for b in zeiten: u=t-b; z=max(z,0. if u<=0 or u>=schnell else min(1,u/.06) if u<.09 else 1-((u-.09)/(schnell-.09))**.8)
    return z
def tropfen(T,T0,seed=8,n=18,voll=1.):
    """Regentropfen laufen uebers Gesicht und fallen ab"""
    r=np.random.RandomState(seed); W=[(r.uniform(-.27,.27),r.uniform(.26,.62),r.uniform(.10,.30),r.uniform(0,2.0),r.uniform(0,6)) for _ in range(n)]
    def f(Fa):
        for x,z,l,t0,ph in W:
            u=T-T0-t0
            if u<=0: continue
            s=min(1.,u/1.4); s=l*(s*.8+.2*s*s); P=GZ.weich([(x+.006*math.sin(ph+q*5),z-s*q) for q in np.linspace(0,1,6)],24); tr=max(.0,1-max(0,u-1.2)/1.1)*voll
            if tr>.02: Fa.strich(P,[.0008+.0026*(i/23)**1.5 for i in range(24)],'#bfe2ff',.55*tr); e=P[-1]; Fa.poly(GZ.ell(e[0],e[1],.0058,.0080),'#d8f0ff',.85*tr); Fa.poly(GZ.ell(e[0]-.0018,e[1]+.0026,.0018,.0024),'#ffffff',.95*tr)
    return f
def wind(T):
    w=V(.5,1.4,.1)
    if 24.8<T<59.: w=V(.15*math.sin(T*1.3),.3+.3*math.sin(T*.9),0)
    for a,d,v in((2.62,.5,(-4,3,1)),(22.42,1.2,(0,6,1)),(42.76,.7,(-3,4,2)),(49.7,1.1,(-4,3,1)),(51.25,1.8,(-3,6,2)),(57.05,1.0,(0,-3,0))): w=w+V(*v)*nach(T,a,d)
    return w
# ------------------------------------------------------------- Film
def holzsplitter(O):
    """aus den Brocken werden gebrochene Holzstuecke: laenglich, kantig, mit schraegen Bruchkanten"""
    q=random.Random(61)
    for me in {o.data for o in O}:
        m=list(me.materials); b=q.uniform(.16,.34); d=q.uniform(.07,.15); V_=[(x*b*q.uniform(.7,1.),y*d*q.uniform(.7,1.),e*q.uniform(.55,1.45)) for e in(-1,1) for x,y in((-1,-1),(0,-1.1),(1,-1),(1,1),(0,1.1),(-1,1))]
        me.clear_geometry(); me.from_pydata(V_,[],[(i,(i+1)%6,6+(i+1)%6,6+i) for i in range(6)]+[tuple(range(6))[::-1],tuple(range(6,12))]); me.update(); me.shade_flat()
class Rohr:
    """Wassersaeule: Rohr mit wilder Oberflaeche, das Wasser schiesst sichtbar nach oben"""
    def __init__(s,name,mat,nu=90,nv=40):
        s.nu,s.nv=nu,nv; s.o=mesh_ob(name,[(0,0,-90)]*(nu*nv+1),[(i*nv+j,i*nv+(j+1)%nv,(i+1)*nv+(j+1)%nv,(i+1)*nv+j) for i in range(nu-1) for j in range(nv)]+[((nu-1)*nv+j,(nu-1)*nv+(j+1)%nv,nu*nv) for j in range(nv)]); s.o.data.materials.append(mat); s.o.data.shade_smooth(); s.o.color=(0,0,0,1); outline(s.o,.018)
    def setze(s,P,H,r,t):
        weg(s.o,False); u=np.linspace(0,1,s.nu)[:,None]; a=np.linspace(0,2*np.pi,s.nv,endpoint=False)[None]; z=u*H; w=z-11.*t; n=.34*np.sin(2*a+1.9*w+.5*np.sin(1.3*w))+.26*np.sin(3*a-2.7*w+1.3)+.20*np.sin(5*a+4.3*w+2*np.sin(.9*w))+.14*np.sin(7*a-6.1*w+.4)+.10*np.sin(11*a+9.7*w)
        R=r*(.40+.62*u**.55)*(1+.30*n*np.minimum(1,u*5+.25)+.10*np.sin(1.1*w))*np.clip((1-u)/.05,0,1)**.5; mx=(.10*np.sin(.8*w)+.10)*u; my=(.09*np.cos(.7*w+1)+.10)*u
        V_=np.stack([P.x+mx+R*np.cos(a),P.y+my+R*np.sin(a),P.z+z+0*a+.25*r*n*(u>.9)],-1).reshape(-1,3); netz(s.o,np.vstack([V_,[(P.x+float(mx[-1,0]),P.y+float(my[-1,0]),P.z+H)]]))
    def aus(s): weg(s.o,True)
class Film:
    def __init__(s,sim=False):
        s.H=Held(); s.p=s.H.p; s.A=WT.ablauf(s.p,'h'); s.B=s.A.film(FV); s.B.bein=s.A.bein; s.B.dropd={}; s.sim_=sim
        O=np.array([np.array(Matrix(r.tolist())@V(0,0,1))-np.array((0,0,1.)) for r in s.A.rig]); x=FV*HZ; j=np.clip(x.astype(int),0,s.A.n-2); u=np.clip(x-j,0,1)[:,None]; s.O=O[j]*(1-u)+O[j+1]*u; s.OA=O
        if sim: return
        s.m=nio(); s.AN=WT.ablauf(s.m.p,'n'); s.BN=s.AN.film(FV); s.BN.bein=s.AN.bein; s.BN.dropd={}; s.BN.ziel=WT.blickziel; s.ON=np.array([np.array(Matrix(r.tolist())@V(0,0,1))-np.array((0,0,.88)) for r in s.AN.rig]); s.E=Eimer(); s.K=WT.KameraW(s.A,s.AN); s.welt(); s.licht(); s.bau()
    def held(s,i,rel=False):
        """i: Bild, zaehlt ab -45 (Vorlauf)"""
        B,H,p=s.B,s.H,s.p; k=i+VB; M,D,A=B.pose(p,k); p.apply(); T=TT[i] if i>=0 else i/FPS
        if rel: M=T_(*(-s.O[k]))@M
        H.h.rig.matrix_world=M; H.h.M=M.copy(); R=M.to_3x3(); Mk={}
        for q in 'rl': Mk[q]=wh.weapon_matrix(M@A[q][0],(R@A[q][1]).normalized(),Vector(B.N[q][k]),0.); H.D.teil[q].matrix_world=Mk[q]
        g=lambda n: float(B.C[n][k,0]); u=g('kx'); K=H.fokus(Mk['r'],'r').lerp(H.fokus(Mk['l'],'l'),u)+V(0,0,g('kz')); H.kern_=K; w=T*2.2+th(T,DF-3,DF)*(math.ceil(DF*2.2/(2*math.pi))*2*math.pi-DF*2.2); Q=(Mk['r'] if u<.5 else Mk['l']).to_3x3().normalized()@Matrix.Rotation(w,3,'Y'); H.D.kern(K,g('kk'),Q); bpy.context.view_layer.update(); H.D.glutlicht()
        H.enden=[Mk[q]@H.D.oese for q in 'rl']; H.M=Mk; return dict(zu=g('zu'),braue=g('braue'),schlitz=g('schlitz'),glow=g('glow'))
    def dieb(s,i):
        k=i+VB; p=s.m.p; M,D,A=s.BN.pose(p,k); s.m.rig.matrix_world=M; s.m.M=M; p.apply(); o,R=s.BN.E_; s.EM=T_(*o)@R.to_4x4(); s.ER=R; return M
    def _ort(s,OA,t): x=np.clip(t*HZ,0,len(OA)-1.001); j=int(x); return Vector(OA[j]*(1-(x-j))+OA[j+1]*(x-j))
    def ort(s,t): return s._ort(s.OA,t)
    def ortn(s,t): return s._ort(s.ON,t)
    def spitze(s,q,t,tt=.98,f=1.): return s.A.klinge_t(q,t)@s.H.D.pkt(q,tt,f)
    def eimer_t(s,T):
        """Eimerlage zu beliebiger Zeit (nur aus dem Ablauf, ohne die Figur zu veraendern)"""
        i=int(np.argmin(np.abs(TT-T))); i=max(0,min(NB-1,i)); s.BN.pose(s.m.p,i+VB); return T_(*s.BN.E_[0])@s.BN.E_[1].to_4x4()
    # ---- Welt
    def welt(s):
        gelaende(); ru,sp_,L=wrack(); s.rumpf=[ru,sp_]; s.dach=L; [setattr(o,'location',m) for o,m in L]; s.kopie=[]
        for o in [ru,sp_]+[o for o,_ in L]: q=o.copy(); bpy.context.scene.collection.objects.link(q); q.location=Vector(o.location)+W1; q.name='KopieW_'+o.name; s.kopie.append(q)
        s.gasse=gasse(); s.kalb=Kalb(); s.kw=leer('KalbWurzel'); s.kw.location=KV; s.KT=[o for o in s.kalb.alle if o.parent is None]+[s.kalb.ab,s.kalb.LL]; s.kalb.heben=-.07; s.kalb.form(); s.mast=Mast(); s.mast.neu(s.kalb,KV); s.kalb.heben=0.; s.kalb.form(); s.mast.setze(0)
        P=s.spitze('r',h(2.58),.85); s.pfahl=Pfahl(P.x,P.y,max(1.0,min(1.9,P.z))); print('PFAHL',P,flush=True)
        s.segel=[(segel_gasse(61.),lambda T:T<9.),(segel_aussen(),lambda T:9.5<T<56),(segel_wand('WSegelI',1.2,lambda z:-profil(.5,2)[0]-3.55+.28*z,2.0,2.3,1.25,'dunkel',1),lambda T:22<T<59.9)]; s.fl=flagge(); s.segel.append((s.fl,lambda T:50<T<56.5))
        rk=toon('Fels','#4b4a5f','#23243f','#0f1026',brush=.25,brush_scale=2,rim=.4,line_id=.12); r=random.Random(4);
        rocks(rk,60,5,0,70,keep=lambda x,y: abs(x)>5.5 and -8<y<82 and not(-12<x<16 and (-7<y<7 or 65<y<79)))
        # Leute mit Feuer im Eimer
        L_=leute(5); s.leib_=L_; s.leute=[]; P_=[(-3.3,10.2),(-2.1,9.4),(-1.0,10.9),(.2,9.9),(1.35,10.8),(2.4,9.5),(3.5,10.4),(-2.7,12.0),(-.3,12.4),(1.9,12.3),(4.3,11.9),(.9,13.6),(-1.7,13.7),(3.2,13.5)]
        for n,(x,y) in enumerate(P_): k=n%5; a,b=L_[k] if n<5 else (kopie(L_[k][0]),kopie(L_[k][1])); s.leute.append(((a,b),V(x,y,0),r.uniform(-14,14)-x*2.2,r.uniform(.94,1.07),r.uniform(0,6),k))
        K_=[np.zeros(len(a.data.vertices)*3,np.float32) for a,_ in L_]; [a.data.vertices.foreach_get('co',c) for (a,_),c in zip(L_,K_)]; s.leibco=[c.reshape(-1,3).copy() for c in K_]; s.flammen=Flammen('WFlamme',len(P_))
        # Lichtbahnen durch die Ritzen kommen in w_post.py dazu (als durchsichtige Flaechen kosten sie hier das Dreifache an Rechenzeit)
    def licht(s):
        from held2 import gesichtslicht
        setup(RES,2,'#2c3460',.40); s.so=sun((50,0,192),2.7,'#b4c8ff',name='Mond'); s.ha=sun((56,0,-40),1.9,'#aeb8ea',name='Haupt'); s.ge=gesichtslicht(s.ha,(64,0,-34),2.3,'#ffe2d0'); s.ka=sun((-62,0,-28),2.6,'#a8c4ff',name='Kante'); s.ka.data.use_shadow=False
        C=s.ge.light_linking.receiver_collection; A=s.ha.light_linking.receiver_collection                # auch Nios Gesicht bekommt das Gesichtslicht
        for o in bpy.data.objects:
            if o.name in('Nio_Kopf','Nio_Auge_l','Nio_Auge_r'): 
                for Q in(C,A):
                    if o.name not in Q.objects: Q.objects.link(o); Q.collection_objects[-1].light_linking.link_state=Q.collection_objects[0].light_linking.link_state
        t=np.arange(0,DF+.01,.05); a=[]
        for x in t: o,b,_,_=s.K.film(x); d=o-b; a.append(math.degrees(math.atan2(d.x,-d.y)) if d.xy.length>.25 else a[-1])
        a=np.degrees(np.unwrap(np.radians(a))); n=round((a[-1]-a[0])/360)*360; k=np.exp(-.5*(np.arange(-14,15)/5.)**2); k/=k.sum(); s.az=(t,np.convolve(np.r_[a[-15:-1]-n,a,a[1:15]+n],k,'valid'))
        s.LK=punktlicht('Kernlicht','#ffb060',.4); s.LX=punktlicht('Stosslicht','#ffd9a0',2.5); s.LF=punktlicht('Fackeln','#ff8a3a',.5); s.LW=punktlicht('Sternlicht','#7fe0ff',1.2)
        for l in(s.LK,s.LX,s.LW): l.data.use_shadow=False
    def drin(s,T): return an_aus(T,24.6,25.5,59.0,60.0)
    def licht_setzen(s,T):
        az=float(np.interp(T,*s.az))
        for l,(rx,rz) in((s.ha,(56,-40)),(s.ge,(64,-34)),(s.ka,(-62,-28))): l.rotation_euler=(rad(rx),0,rad(rz+az))
        d=s.drin(T); aus=an_aus(T,51.6,52.2,55.0,55.7); d_=d*(1-aus); f=an_aus(T,36.6,38.5,52.,54.); w=an_aus(T,47.4,50.2,57.8,59.8); M_=lambda a,b,k: tuple(x*(1-k)+y*k for x,y in zip(rgb(a),rgb(b)))
        s.ha.data.energy=1.9*(1-.45*d_)+.35*w*d_; s.ha.data.color=M_('#aeb8ea','#8fc4e8',.8*w); s.ge.data.energy=2.3*(1-.30*d_)+.35*w*d_; s.ge.data.color=M_('#ffe2d0','#cfeeff',.65*w); s.ka.data.energy=2.6*(1-.25*d_)+.5*w; s.ka.data.color=tuple(x*(1-.55*f)+y*.55*f for x,y in zip(M_('#a8c4ff','#8ff0ff',.7*w),rgb('#ff9a50'))); s.so.data.energy=2.7
        b=bpy.context.scene.world.node_tree.nodes['Background']; b.inputs[0].default_value=(*M_('#2c3460','#1f5a78',.7*w),1); b.inputs[1].default_value=.40*(1+.35*d_)+.16*w
    # ---- Effekte bauen
    def bau(s):
        D=s.H.D; s.sm=Spur('SpM',MONDF,44); s.ss=Spur('SpS',SONNEF,44); stm=staub_stoff('StaubS','#a8a6c4','#6c6c96','#3e4070'); wa=ball_stoff('WasserB',(('#1f6fa8',1.),('#56c4e8',1.2),('#f2ffff',1.45)),rauch=('#2b6482','#183a5a')); gi=staub_stoff('GischtS','#eefaff','#a8d0ee','#6090c0',.94,1.9)
        s.st_=Strom('Staub',stm,120,-.6,1); s.wa=Strom('WasserT',wa,210,-9.81,3); s.gi=Strom('Gischt',gi,80,-4.,4); q=random.Random(5); d=lambda T,*a: s.st_.dazu(h(T),*a); S=s.st_.stoss
        for A,OA,g_ in((s.A,s.ort,1.),(s.AN,s.ortn,.85)):
            for w in 'lr':
                for z in A.P[w]:
                    if not z.get('lauf'): continue
                    Tz=WT.film(z['a']); r=random.Random(f'{g_}{w}{round((Tz%DF)*20)}'); P=OA(z['a']); v=(OA(z['a']+.02)-P)/.02
                    for k in range(3): s.st_.dazu(z['a']+.02*k,V(z['xy'][0]+r.uniform(-.1,.1),z['xy'][1]+r.uniform(-.1,.1),.05),V(r.uniform(-.7,.7),r.uniform(-.7,.7),r.uniform(.5,1.4))-v*.10,r.uniform(.10,.22)*g_*(1 if v.length>3 else .35),r.uniform(.35,.6))
        T=10.98                                                                     # Nio rutscht auf dem Hosenboden, Sand spritzt vor und neben ihm
        while T<12.3:
            t=h(T); P=s.ortn(t); v=(s.ortn(t+.02)-s.ortn(t-.02))/.04; k=min(1,v.length/4.)
            for _ in range(2): sx=q.choice((-1,1)); d(T,P+V(sx*q.uniform(.15,.35),q.uniform(-.8,-.1),.05),v*.45+V(sx*q.uniform(.4,1.9),q.uniform(-1.2,.2),q.uniform(.5,2.2)),q.uniform(.10,.27)*k,q.uniform(.4,.8))
            T+=.02
        S(h(11.47),WT.HL+V(0,0,.1),24,4.6,.42,.8,.6,1.,.5); S(h(11.68),s.spitze('r',h(11.68),.95)+V(0,0,-.3),6,1.6,.16,.5,.5); S(h(43.0),s.ort(h(43.0))+V(0,0,.1),12,3.,.28,.6,.5); S(h(9.93),s.ort(h(9.9))+V(0,0,.1),8,2.4,.22,.5,.6)
        T=22.42
        while T<23.4: d(T,V(1.2+q.uniform(-1.15,1.15),4.6,q.uniform(.05,.30)),(q.uniform(-.8,.8),q.uniform(2.,5.)*(1-.6*th(T,22.5,23.4)),q.uniform(.0,.55)),q.uniform(.07,.20),q.uniform(.4,.8)); T+=.016          # der Ruf blaest Staub aus dem Eingang
        for T0,n,g in((22.45,20,.06),(30.0,16,.05),(42.8,26,.07),(49.7,14,.05),(51.2,34,.08)):                                                  # Staub rieselt aus den Planken
            for _ in range(n): x=q.uniform(-5,7.5); u=q.uniform(.12,.88); y,z=profil(u,x,.3); s.st_.dazu(h(T0+q.uniform(0,.5)),V(x,y,z),(0,0,-q.uniform(.4,1.4)),g*q.uniform(.7,1.6),q.uniform(.8,1.5))
        S(h(43.60),V(-.95,-.6,.1),16,2.6,.30,.8,.5,1.,1.2); S(h(43.28),V(1.5,1.6,.1),8,1.6,.2,.6,.5)
        # Atem des Kalbs
        s.kalb.setze(0.); BL=KV+s.kalb.ort(.195,0.); s.BL=BL
        T=49.55
        while T<50.5: s.gi.dazu(h(T),BL+V(0,0,.05),(q.uniform(-.5,.5),q.uniform(-.5,.5),q.uniform(1.2,2.8)),q.uniform(.07,.20),q.uniform(.5,.9)); T+=.035
        # Fontaene durch das Dach
        T=51.20
        while T<54.6:
            t=h(T); k=1-.9*th(T,53.0,54.6); v0=13.5*k
            for _ in range(4): s.wa.dazu(t,BL+V(q.uniform(-.1,.1),q.uniform(-.1,.1),.05),(q.uniform(-1.5,1.5),q.uniform(-1.3,1.6),v0*q.uniform(.72,1.05)),q.uniform(.05,.19)*(.5+.5*k),q.uniform(1.1,2.0))
            if k>.2: s.gi.dazu(t,V(5.1+q.uniform(-.8,.8),-.9+q.uniform(-.6,.6),q.uniform(5.2,5.8)),(q.uniform(-2,2),q.uniform(-2,2),q.uniform(1.,5.)*k),q.uniform(.3,.8)*k,q.uniform(.5,.9)); s.gi.dazu(t,BL+V(q.uniform(-.2,.2),q.uniform(-.2,.2),.1),(q.uniform(-1.5,1.5),q.uniform(-1.5,1.5),q.uniform(1.,4.)),q.uniform(.14,.34)*k,q.uniform(.3,.6))
            T+=.022
        # Giessen: Tropfen springen von der Stirn
        T=46.95
        while T<49.1: e=s.giess_ziel(); s.wa.dazu(h(T),e+V(q.uniform(-.08,.08),q.uniform(-.05,.08),.02),(q.uniform(-.7,.7),q.uniform(.1,1.2),q.uniform(.4,1.5)),q.uniform(.008,.020),q.uniform(.3,.5)); T+=.018
        # Wasser, das beim Ruck aus dem Eimer springt
        s.KL0,s.KL1=6.44,7.10; r=random.Random(3); s.kl=[(r.uniform(-.13,.13),r.uniform(-.13,.13),r.uniform(-.10,.22),r.uniform(.012,.042)) for _ in range(26)]
        for T0,n in((.3,3),(2.6,7),(4.1,3),(7.12,9),(8.9,4),(10.96,7)):
            E=s.eimer_t(T0); v=(s.ortn(h(T0)+.02)-s.ortn(h(T0)-.02))/.04
            for _ in range(n): a=r.uniform(0,6.28); s.wa.dazu(h(T0)+r.uniform(0,.06),E@V(math.cos(a)*.12,math.sin(a)*.12,.27),v+V(math.cos(a)*.5,math.sin(a)*.5,r.uniform(.8,1.9)),r.uniform(.008,.018),.5)
        s.blase=mesh_ob('WBlase',*s._kugel()); s.blase.data.materials.append(s.E.wm); store_rest(s.blase); attr(s.blase,'schaum',np.zeros(len(s.blase.data.vertices)))
        s.tr1=Truemmer('TrA',26,7,hm('nacht'),(.10,.36)); s.tr2=Truemmer('TrB',14,17,bpy.data.materials['PfahlFrisch'],(.03,.10)); s.tr3=Truemmer('TrC',18,27,bpy.data.materials['PfahlFrisch'],(.05,.17)); [holzsplitter(x.B.O) for x in(s.tr1,s.tr2,s.tr3)]; s.rg=[Ring(f'Rg{i}',c,x) for i,(c,x) in enumerate((('#dfe4f5',1.3),('#ffe07a',1.7),('#a8f4ff',1.5)))]
        WF=(('#1d5a92',1.),('#4fb4e0',1.2),('#ecfbff',1.5)); s.guss=Schweif('Guss',WF,70,(1.,.66,.30)); s.saeule=Rohr('Saeule',wa); s.hieb=Schweif('Lichtschnitt',(('#8f96d8',1.5),('#dfe4ff',1.8),('#ffffff',2.1)),60,(1.,.55,.25))
        M_=WT.MASTP; PF=s.pfahl.p+V(0,0,s.pfahl.zs); E=[(h(2.58),PF,1.5,.35,.035),(h(42.745),M_,2.8,.40,.06),(h(42.76),M_,1.8,.34,.04),(h(11.72),s.spitze('r',h(11.72),.97),.5,.25,.012)]; s.fu=Splitter('Fk','#ffe9c0',E,3,26,1.9)
        # Regen kommt in w_post.py dazu (in der Welt fest, mit Tiefe)
        q2=random.Random(8); s.flug=[(V(q2.uniform(-3.2,3.2)+(m.x-5.1)*2.,q2.uniform(-5.5,-1.2),q2.uniform(6.,10.5)),Vector((q2.uniform(-1,1),q2.uniform(-1,1),q2.uniform(-1,1))).normalized(),q2.uniform(3,9)*q2.choice((-1,1))) for _,m in s.dach]
        for m in bpy.data.materials:
            if m.use_nodes and m.name.startswith(('Fk','Rg','Lichtschnitt','Guss','Saeule','RegenM')):
                for x in m.node_tree.nodes:
                    if x.bl_idname=='ShaderNodeOutputAOV': x.inputs[1].default_value=1.0
        for k in bpy.data.objects:
            if k.name.startswith(('Guss','Saeule','Lichtschnitt','SpM','SpS','Fk','Rg','WasserT','Gischt','Staub','Regen','WBlase')): k.visible_shadow=False
        s.w0=(None,0.)
    def _kugel(s,n=28,m=18):
        V_=[(0,0,1.)]; 
        for i in range(1,m): a=math.pi*i/m; V_+=[(math.sin(a)*math.cos(2*math.pi*j/n),math.sin(a)*math.sin(2*math.pi*j/n),math.cos(a)) for j in range(n)]
        V_.append((0,0,-1.)); F_=[(0,1+j,1+(j+1)%n) for j in range(n)]+[(1+i*n+j,1+(i+1)*n+j,1+(i+1)*n+(j+1)%n,1+i*n+(j+1)%n) for i in range(m-2) for j in range(n)]; k=1+(m-2)*n; F_+=[(len(V_)-1,k+(j+1)%n,k+j) for j in range(n)]; s.ku=np.array(V_); return V_,F_
    def giess_ziel(s): return KV+s.kalb.ort(*s.kalb.G0)
    def regenpunkt(s,x,y):
        """faellt dort Regen? im Wrack nur unter den beiden Loechern"""
        if abs(x)<9.2 and abs(y)<halb(x): return (abs(x-LOCH2[0])<LOCH2[2]*.95 and abs(y-LOCH2[1])<LOCH2[3]*.95) or (abs(x-LOCH[0])<1.1 and -1.9<y<-.1)
        return True
    def kalb_setzen(s,T):
        atem=math.sin(T*1.35)*(.55+.3*th(T,47,50)); atem=atem+1.9*math.exp(-((T-49.5)/.45)**2)-1.2*math.exp(-((T-50.3)/.35)**2)+2.2*math.exp(-((T-51.1)/.25)**2)-1.5*nach(T,51.35,1.); auf=misch(T,[(30.85,0.),(31.15,.55),(31.3,.45),(31.75,.86),(33.,.80),(36.,.55),(37.6,.72),(41.,.66),(42.3,.95),(43.6,.90),(45.5,.62),(46.9,.55),(47.6,.20),(48.8,.35),(49.8,1.),(61,1.)])
        auf*=1-max(lid(T,(33.9,38.6),.5),lid(T,(44.2,50.6,53.9),.35)); bl=misch(T,[(30.8,(4.,-4.)),(31.6,(-6.,6.)),(33.2,(-10.,8.)),(37.,(6.,4.)),(41.,(16.,10.)),(43.,(20.,8.)),(44.5,(-4.,10.)),(47.,(0.,16.)),(50.,(-6.,12.)),(51.2,(0.,22.)),(56.,(26.,8.)),(57.4,(34.,4.)),(61.,(34.,4.))]) if 0 else None
        K=[(30.8,4.,-4.),(31.6,-6.,6.),(33.2,-10.,8.),(37.,6.,4.),(41.,16.,10.),(43.,20.,8.),(44.5,-4.,10.),(47.,0.,14.),(50.,-6.,12.),(51.2,0.,20.),(56.,24.,8.),(61.,28.,4.)]; z=[k[0] for k in K]; bl=(float(np.interp(T,z,[k[1] for k in K]))+1.5*ruhe(T*1.3,11),float(np.interp(T,z,[k[2] for k in K]))+1.2*ruhe(T*1.1,12))
        front=-1.+misch(T,[(46.85,0.),(47.4,1.0),(48.6,2.4),(49.6,4.6),(50.6,8.8),(61,8.8)]); hell=1.+1.3*math.exp(-((T-49.7)/.5)**2)+1.6*nach(T,51.15,1.2)+.15*math.sin(T*2.2); li=.22+.06*math.sin(T*1.1)+.55*an_aus(T,30.8,31.6,37,39)+1.3*th(T,48.,50.5)*(1+.1*math.sin(T*2.6)); li*=1-.8*th(T,58.6,60.)
        mu=.05*max(0,math.sin(T*1.35))*th(T,31,32)+.10*an_aus(T,31.2,31.5,32.1,32.6)+.20*math.exp(-((T-49.65)/.3)**2)+.12*an_aus(T,50.9,51.1,52.,52.6)+.06*an_aus(T,56.7,57.,58.2,58.8); kopf=2.5*an_aus(T,31.1,31.7,35,37)+9.*an_aus(T,50.7,51.3,57.,58.6)+6.*th(T,49.2,50.)+.5*ruhe(T,13); knick=6.*an_aus(T,44.5,46,50,51)+7*th(T,53,55); froh=.8*an_aus(T,47.2,48.,49.,49.6)+.55*th(T,53.,54.5)
        zu=math.exp(-((T-41.15)/.10)**2)+.8*math.exp(-((T-41.42)/.08)**2)+1.1*math.exp(-((T-41.85)/.13)**2); frei_=max(0.,T-42.745); s.kalb.stiel=float(T>37.)
        s.kalb.heben=(-.07+.022*zu*math.sin(T*47) if T<42.745 else misch(T,[(42.745,-.07),(42.95,-.10),(43.55,.09),(44.1,.05),(45.2,0.)])) if T>40.35 else 0.
        s.kalb.druck=(*s.mast.achse(KV),1.-min(1.,frei_/.35)) if 40.35<T<43.2 else None; kopf+=3.*zu*math.sin(T*31)*(T>40.35)+7.*an_aus(T,42.9,43.6,44.2,45.2); mu+=.09*an_aus(T,43.1,43.5,43.9,44.6); atem+=2.2*math.exp(-((T-43.55)/.35)**2)-1.0*math.exp(-((T-44.5)/.40)**2)
        s.kalb.setze(T,atem=atem,kopf=kopf,mund=mu,knick=knick,auf=auf,blick=bl,front=front,hell=hell,licht=li,flosse=.5+.5*math.sin(T*.9)+1.5*an_aus(T,50.8,51.2,52,53),pupille=misch(T,[(31.,1.15),(32.,.70),(34.,.95),(42.,.72),(44.,1.05),(50.,1.25),(61.,1.2)]),froh=froh)
        for o in s.KT:                                                             # Kalb liegt an seinem Platz im Wrack
            if o.type=='MESH' and o.name.startswith(('KalbLid','KalbStiel')) or o is s.kalb.o: o.matrix_world=T_(*KV)
            else: o.matrix_world=T_(*KV)@o.matrix_world
        s.kalb.LL.data.energy*=.9
    # ---- Effekte je Bild
    def fx(s,i):
        t=float(F[i]); T=float(TT[i]); c=bpy.context.scene.camera.location
        for z in ZEIT: z.default_value=T
        sicht=lambda o,ja: weg(o,not ja)
        for o in s.kopie: sicht(o,T<12.)
        for o in s.rumpf: sicht(o,T>9.3)
        innen=21.5<T<59.95
        for o in s.kalb.alle: sicht(o,innen)
        s.kalb.LL.hide_render=not innen; [sicht(o,innen) for o in s.mast.teile]
        if innen: s.kalb_setzen(T)
        for tu,f in s.segel: sicht(tu.o,f(T)); f(T) and tu.setze(T)
        sicht(s.fl.st,50<T<56.5); s.pfahl.setze(t-h(2.58)); sicht(s.pfahl.u,T<9); sicht(s.pfahl.o,T<9); s.mast.setze(t-h(42.745),auf=s.kalb.P,KV=KV,hub=0.) if T>40.35 else s.mast.setze(t-h(42.745),.012*math.sin(T*1.35)*(T<42.7)+.03*an_aus(T,41.7,42.,42.5,42.7)*math.sin(T*30))
        # Dachbretter fliegen weg
        for k,((o,m),(v,ax,w)) in enumerate(zip(s.dach,s.flug)):
            u=t-h(51.27)-.004*k; sicht(o,T>9.3)
            if u<=0: o.matrix_world=T_(*m); continue
            ta=(v.z+math.sqrt(v.z**2+2*9.81*max(.1,m.z-.1)))/9.81; z_=min(u,ta); p=m+v*z_+V(0,0,-4.905*z_*z_); o.matrix_world=T_(p.x,p.y,max(.08,p.z))@Matrix.Rotation(w*z_ if u<ta else w*ta,4,ax)
        for sp,q in((s.sm,'r'),(s.ss,'l')): s.spur(sp,q,t,T)
        s.eimer_wasser(i,T,t); s.leute_setzen(T)
        # Wasser aus dem Eimer auf die Stirn
        s.gj=None
        an=an_aus(T,46.72,46.95,48.95,49.35)
        if an>.02:
            lip=s.EM@V(0,-ER+.01,EH-.005) if 1 else None; L4=[s.EM@V(math.cos(a)*(ER-.012),math.sin(a)*(ER-.012),EH-.004) for a in np.linspace(0,2*math.pi,32,endpoint=False)]; lip=min(L4,key=lambda p:p.z); z=s.giess_ziel(); tf=math.sqrt(max(.02,2*(lip.z-z.z+.02)/9.81)); u_=min(1.,(T-46.72)/.28); K=[]
            for u in np.linspace(0,1,18)*u_: K.append(V(lip.x+(z.x-lip.x)*u,lip.y+(z.y-lip.y)*u,lip.z-(lip.z-z.z)*u*u))
            s.gj=dict(an=an,u=u_,K=[list(q) for q in K],haut=[list(KV+s.kalb.ort(.208+.012*math.sin(j*.9),a)+s.kalb.normal(.208,a)*.02) for j,a in enumerate(np.linspace(1.40,2.25,10))],n=list(s.kalb.normal(*s.kalb.G0))); s.guss.aus()
            if not weich(T): s.guss.setze(K,.055*an*(1+.06*math.sin(T*40)),c,T,.16,.006,(9,14),26.,lambda u:.9+.35*u-.45*math.sin(math.pi*u))
        else: s.guss.aus()
        # Fontaene
        an=an_aus(T,51.18,51.24,53.3,54.5)
        if an>.02 and not weich(T):
            H_=11.5*min(1.,(t-h(51.18))/.55)**.8*(1-.72*th(T,52.8,54.5)); s.saeule.setze(s.BL,H_,.60*an,t)
        else: s.saeule.aus()
        # Lichtschnitt am Mast
        if 42.70<T<42.98: u=(T-42.70)/.28; M_=WT.MASTP; s.hieb.setze([M_+V(.25,.15,1.0).lerp(V(-.15,-.1,-.9),x) for x in np.linspace(0,min(1,u*4),10)],.10*(1-u)**1.5,c,T,.2,.04,(17,23),20.,lambda v:math.sin(math.pi*min(1,max(.02,v)))**.4)
        else: s.hieb.aus()
        bes=set()
        for a,p,r,b,k,art in((2.58,s.pfahl.p+V(0,0,s.pfahl.zs),.9,.10,0,1),(42.745,WT.MASTP,1.9,.22,0,1),(49.66,s.BL+V(0,0,.1),1.0,.10,2,0),(51.24,V(5.1,-.95,5.4),3.6,.5,2,0)):
            u=(T-a)/.45
            if 0<u<1: Mr=T_(*p)@(Matrix.Rotation(math.pi/2,4,'X') if not art else (p-c).to_track_quat('Y','Z').to_matrix().to_4x4()); s.rg[k].setze(Mr,.12+r*raus(u),b*(1-u)*(1. if art else .25),.05,T); bes.add(k)
        for k,x in enumerate(s.rg): x.aus() if k not in bes else None
        s.tr1.setze(V(5.1,-.95,5.3),t-h(51.25),5.,8.,1.2); s.tr2.setze(s.pfahl.p+V(0,0,s.pfahl.zs),t-h(2.58),2.2,2.6,.12) if T<8 else None; s.tr3.setze(WT.MASTP,t-h(42.745),3.,3.4,.16) if 42<T<59 else None; s.fu.setze(t,c)
        for x in(s.st_,s.wa,s.gi): x.setze(t if not weich(T) or (x is s.wa and not 46.<T<55.) else -99.)
        K0=s.H.kern_; s.LK.location=K0-(K0-c).normalized()*.5; s.LK.data.energy=misch(T,[(0,20.),(2.4,34.),(4.,18.),(10.,30.),(11.5,46.),(13.5,22.),(15.5,14.),(24,14.),(26.8,30.),(30.,32.),(31.9,46.),(34.,26.),(36.,12.),(42.,30.),(42.7,70.),(44.,14.),(47.,7.),(56.,10.),(61,20.)]); s.LX.data.energy=0
        for a,p,f,e,d in((2.58,s.pfahl.p+V(.2,-.4,s.pfahl.zs+.2),'#cdd8ff',90,.25),(11.47,WT.HL+V(0,.6,1.2),'#ffd9a0',90,.25),(42.74,WT.MASTP+V(.3,.3,.3),'#dfe6ff',260,.3),(49.6,KV+V(1.6,1.2,2.2),'#8fe8ff',260,1.0),(51.2,V(5.1,.2,4.2),'#a8f0ff',900,1.2)):
            if a<=T<a+d: s.LX.location=p; s.LX.data.color=rgb(f); s.LX.data.energy=e*nach(T,a,d)
        y=misch(T,[(36.5,24.),(51.,8.6),(56.,8.6)]); s.LF.location=V(.8+.25*math.sin(T*3.1),y,1.7+.1*math.sin(T*5.3)); s.LF.data.energy=an_aus(T,36.5,37.6,53.2,54.6)*mix(1500,420,th(T,37,51))*(1+.16*math.sin(T*17)+.12*math.sin(T*27+1)); s.LF.hide_render=s.LF.data.energy<1
        s.LW.location=V(5.2,1.3,2.3); s.LW.data.energy=(150*an_aus(T,47.3,50.4,57.4,59.2)+40*an_aus(T,31,31.8,46,47))*(1+.06*math.sin(T*2.2)); s.LW.data.color=rgb('#7fe0ff')
    def eimer_wasser(s,i,T,t):
        """Fuellung, Neigung durch Beschleunigung, Blase in der Luft"""
        k=i+VB; M=s.EM; a=max(0,min(1,(T-s.KL0)/(s.KL1-s.KL0))); luft=s.KL0<T<s.KL1; voll=.72
        if luft: voll=.16
        voll=voll*misch(T,[(46.7,1.),(47.6,.55),(49.0,0.),(61,0.)]) if T<55. else misch(T,[(55.1,0.),(56.8,.60),(58.3,.97),(58.8,.95),(59.6,.74),(61,.74)])
        f=lambda q: s.BN.B[q] if 0 else None; R=M.to_3x3(); lot=R.transposed()@V(0,0,1)                       # Wasser bleibt waagrecht, auch wenn der Eimer kippt
        b=s._ort(s.ON,t+.06)-2*s._ort(s.ON,t)+s._ort(s.ON,t-.06); b=b/(.06**2); g=R.transposed()@(V(0,0,9.81)+V(b.x,b.y,0)*.35); n=(lot*.5+g.normalized()*.5); gx,gy=-n.x/max(.15,n.z),-n.y/max(.15,n.z); w=.28*min(1.,Vector((b.x,b.y,0)).length/25)+.9*nach(T,2.5,.7)+1.2*nach(T,7.1,.8)+.8*nach(T,11.,.9)+.6*an_aus(T,55.2,55.6,57.,57.6); gx+=.10*w*math.sin(T*9); gy+=.10*w*math.cos(T*8)
        s.voll=voll; s.E.setze(M,(max(-2.,min(2.,gx)),max(-2.,min(2.,gy))),voll,T,min(1.,w))
        weg(s.blase,not luft); L_=[]
        if luft:
            if not hasattr(s,'kb'): s.kb=(s.eimer_t(s.KL0)@V(0,0,EH),s.eimer_t(s.KL1)@V(0,0,EH-.05)); s.BN.pose(s.m.p,k); s.m.p.apply()
            p0,p1=s.kb; tg=h(s.KL1)-h(s.KL0); u=t-h(s.KL0); p=p0.lerp(p1,u/tg)+V(0,0,4.905*u*(tg-u)); q=s.ku; ph=T*11; r=.118*(1+.16*np.sin(q[:,2]*5+ph)+.12*np.sin(q[:,0]*6-ph*1.3)+.10*np.sin(q[:,1]*7+ph*.8)); st_=np.array((1-.16*math.cos(ph),1-.10*math.sin(ph),1+.28*math.cos(ph*.9))); netz(s.blase,q*r[:,None]*st_+np.array(p)); attr(s.blase,'schaum',np.clip((r/.118-1.18)*5,0,.9)); s.bp=p
            j=s.ON; 
            L_=[(p+V(x,y,z*(1+.6*math.sin(math.pi*u/tg)))*(.5+1.3*math.sin(math.pi*u/tg)),g_) for x,y,z,g_ in s.kl]
        if not hasattr(s,'tb'): s.tb=Baelle('WasserK',bpy.data.materials['WasserB'],26,5,.12); [setattr(o,'visible_shadow',False) for o in s.tb.O]
        s.tb.setze(L_)
    def leute_setzen(s,T):
        da=36.3<T<56.6; L_=[]
        for (a,b),p,yw,g,ph,k in s.leute:
            for o in(a,b): weg(o,not da)
        if not da: s.flammen.setze([],T); return
        for (a,_),co in zip(s.leib_,s.leibco): z=np.clip(.92-co[:,2],0,1)**1.4; V_=co.copy(); gg=1+1.6*(T<51.); V_[:,0]+=z*gg*(.045*np.sin(T*3.1*gg**.5+co[:,1]*6)+.020*np.sin(T*5.3+co[:,0]*9)); V_[:,1]+=z*gg*(-.02+.045*np.sin(T*2.6*gg**.5+co[:,0]*7)); netz(a,V_)
        geh=max(0.,51.-T); stau=th(T,51.3,51.8)*(1-.6*th(T,53.6,55))
        for n,((a,b),p,yw,g,ph,k) in enumerate(s.leute):
            lauf=min(1.,geh*3); P=p+V(.25*math.sin(geh*.7+ph)*lauf,geh*1.28,.035*abs(math.sin(geh*3.6+ph))*lauf); M=T_(*P)@Matrix.Rotation(rad(yw*(1-.6*lauf)+(2.*math.sin(T*.6+ph))),4,'Z')@Matrix.Scale(g,4)@T_(0,0,.1)@Matrix.Rotation(rad((.9+1.6*lauf)*math.sin(T*1.15*(1+2*lauf)+ph)),4,'Y')@Matrix.Rotation(rad(3*lauf-4*stau),4,'X')@T_(0,0,-.1); a.matrix_world=M
            b.matrix_world=M@T_(0,0,1.44)@Matrix.Rotation(rad(9*math.sin(.45*T+ph*3)*(1-stau)),4,'Z')@Matrix.Rotation(rad(-3-26*stau*(.7+.3*math.sin(ph))),4,'X')@T_(0,0,-1.44)
            e=52.9+.11*n; le=1-th(T,e,e+.9); f=M@V(0,-.34,1.02); L_.append((tuple(f),.115*g*(.4+.6*le),.62*g*le,.12*math.sin(T*1.3+ph),.25*lauf+.1) if le>.03 else None)
        s.flammen.setze(L_,T)
    def spur(s,sp,q,t,T,dauer=.13):
        n=sp.n; pk=[]
        for i in range(n): M=s.A.klinge_t(q,max(0,t-dauer*i/(n-1))); pk.append((M@s.H.D.pkt(q,.64,1.25),M@s.H.D.pkt(q,.60,-1.0)))
        o,o2=s.ort(t),s.ort(max(0,t-.025)); j=int(round(.025/dauer*(n-1))); v=((pk[0][0]-pk[j][0])-(o-o2)*.95).length; k=max(0,min(1,(v-.22)/.30)); sp.setze(pk,bpy.context.scene.camera.location,k,t=T) if k>.03 else sp.aus()
    # ---- Gesichter
    def held_gesicht(s,T,a):
        of,br=mund('H',T); wut=(1-th(T,11.6,13.5))*.9+.9*an_aus(T,30.9,31.6,33.6,35.)+1.1*an_aus(T,41.3,42.,42.9,43.8)+th(T,59.,DF-.3)*.9; weich=.55*an_aus(T,15.2,16.5,22.,22.4)+an_aus(T,34.9,36.4,37.,37.4)+.5*an_aus(T,38.3,39.5,41,41.4)+an_aus(T,43.8,45.,57.,57.5); stau=an_aus(T,17.6,18.4,20,21)*.3+.9*an_aus(T,22.42,22.6,23.4,24.5)+.8*an_aus(T,30.9,31.1,31.5,31.8)+1.*an_aus(T,49.5,50.,53.,55.)+.8*an_aus(T,57.05,57.3,58.3,58.9)
        zu=max(a['zu'],lid(T,(1.9,4.6,7.8,9.3,12.9,15.0,17.2,19.3,21.0,23.9,26.3,29.4,33.2,35.6,38.5,41.0,44.1,46.6,48.8,51.9,54.4,56.3,58.8)),.0); auf=1+.10*stau-.16*weich; P=np.array([(-.050,.149),(-.026,.1510),(0,.1498),(.026,.1510),(.050,.149)]); P[:,0]*=br; P[[0,-1],1]+=.005*weich-.004*wut*(of<.006); zae=wut>.8 and of<.006 and (T<2.9 or 41.8<T<43.2 or T>60.)
        of=max(of,.030*an_aus(T,42.3,42.5,42.78,43.1),.010*stau); m=dict(P=tuple(map(tuple,P.round(4))),offen=round(of*.95,3) if of>.004 else (.010 if zae else 0),rund=.62,zahn=.35)
        if zae: m['zaehne']='beide'
        rg=.95*an_aus(T,55.,56.,58.5,59.8); NA.EXTRA[:]=[tropfen(T,55.0,5,16,rg)] if rg>.02 else []
        NA.gesicht(s.H.wahl['g'],luecke=False,o=round(max(.03,(1-zu)*auf),2),runter=round(.25+.85*wut-.30*weich-.25*stau+.04*math.sin(T*2.3),2),brauehoch=round(.05+.40*stau+.25*weich-.05*wut,2),hoch=round(.30*weich+.2*zu,2),blick=(round(.004*ruhe(T*1.6,21),3),round(.003*ruhe(T*1.3,22)+(-.008*an_aus(T,12.6,13.,20.,21.)),3)),mundart=m); return of*MI.KIEFER
    def nio_gesicht(s,T):
        of,br=mund('N',T); frech=.75*(1-th(T,2.25,2.4))+.9*an_aus(T,3.6,4.2,6.2,6.35)+.9*an_aus(T,7.25,7.6,9.9,10.2)+.55*th(T,59.2,60.6); schreck=an_aus(T,2.32,2.5,2.9,3.3)+an_aus(T,6.35,6.5,7.0,7.3)+1.*an_aus(T,10.1,10.5,12.6,13.6)+.8*an_aus(T,31.9,32.5,33.2,33.6)+1.*an_aus(T,41.0,41.8,43.4,44.6)+.5*an_aus(T,51.1,51.25,52.,52.6); trotz=an_aus(T,12.9,13.6,15.,15.6)+.8*an_aus(T,33.1,33.6,36.4,37.2); leid=.7*an_aus(T,15.4,16.5,22.3,23.2)+.55*an_aus(T,26.6,27.4,30,31.)+1.*an_aus(T,37.2,38.2,44.,46.); froh=.9*an_aus(T,48.9,49.8,56.8,57.2)+.3*an_aus(T,45.6,46.,48,49)
        zu=max(lid(T,(1.25,3.6,5.3,8.0,9.5,11.9,14.2,16.1,18.2,19.9,21.7,24.4,26.9,28.4,30.3,34.3,36.1,38.9,40.7,44.4,46.2,48.1,50.2,52.3,54.6,56.9,58.2,60.1)),.35*an_aus(T,16.,16.5,18.2,18.6)); auf=.92+.14*schreck-.10*frech-.08*leid; of=max(of,.030*schreck*(.8+.2*math.sin(T*23)),.018*froh,.010+.006*math.sin(T*7.5) if T<12.3 or T>59.3 else 0.); br*=1+.12*frech+.14*froh-.06*leid
        P=np.array([(-.052,.1490),(-.026,.1530),(0,.1508),(.026,.1530),(.052,.1490)]); P[:,0]*=br; e=.0080*frech+.0085*froh-.0055*leid-.003*trotz-.002*schreck; P[[0,-1],1]+=e; P[[1,3],1]+=e*.25; P[[0,-1],1]+=.0014*math.sin(T*21)*leid*(T>36); ex=[]
        L1=max(0.,min(1,(T-38.9)/1.8)); L2=max(0.,min(1,(T-43.5)/1.6)); nass=an_aus(T,38.,39.5,46.5,48.5)
        if nass>.02:
            def traene(Fa):
                for a_ in(1,-1): Fa.strich(GZ.weich([(a_*.075,.400),(a_*.145,.392),(a_*.215,.404)],24),GZ.anschwell(24,.3,.3,.0085),'#e6f5ff',.9*nass)
                for a_,L_ in((1,L1),(-1,L2)):
                    if L_>0:
                        W=GZ.weich([(a_*.145,.390),(a_*.150,.335),(a_*.140,.272),(a_*.120,.208),(a_*.100,.160)],60); n_=max(4,int(60*L_)); Fa.strich(W[:n_],[.0050*(1-.45*i/n_)+.0048*math.exp(-((i-n_+4)/3.)**2) for i in range(n_)],'#d6ecfc',.95*nass)
            ex.append(traene)
        nl=1-.75*th(T,55.2,57.)                                                     # trockene, rissige Lippen; im Regen werden sie besser
        def lippen(Fa,of=of,br=br):
            q=br*1.28; S=lambda L: GZ.weich([(x*q,z) for x,z in L],24)
            for L_,w_ in(([(-.036,.1545),(-.017,.1625),(0,.1595),(.017,.1625),(.036,.1545)],.0098),([(-.028,.1415-of),(0,.1375-of),(.028,.1415-of)],.0135)): Fa.strich(S(L_),GZ.anschwell(24,.3,.3,w_),'#f3d8c8',.80*nl)
            for L_ in([(-.026,.1645),(-.022,.1585),(-.025,.1525)],[(-.010,.1680),(-.013,.1610),(-.009,.1530)],[(.007,.1675),(.004,.1600),(.008,.1528)],[(.024,.1650),(.020,.1580),(.022,.1530)],[(-.019,.1470-of),(-.015,.1400-of),(-.018,.1315-of)],[(-.002,.1465-of),(.002,.1380-of),(-.002,.1285-of)],[(.017,.1468-of),(.014,.1395-of),(.017,.1320-of)]): Fa.strich(S(L_),GZ.anschwell(24,.25,.5,.0042),'#7a1f24',.95*nl)
        ex.append(lippen)
        rg=.95*an_aus(T,54.9,55.8,58.5,59.8)
        if rg>.02: ex.append(tropfen(T,54.8,9,18,rg))
        au=(0.,0.); bl=(round(.004*ruhe(T*1.7,31)+.012*an_aus(T,26.9,27.1,28.9,29.2)*0,3),round(.004*ruhe(T*1.4,32)+.010*an_aus(T,12.5,12.9,18,19)-.006*an_aus(T,46.2,46.6,49,49.5),3))
        s.m.gesicht(o=round(max(.04,(1-zu)*auf),2),brauehoch=round(.10+.75*schreck+.25*frech+.35*leid+.45*froh-.15*trotz,2),runter=round(.05+.55*trotz+.20*frech-.55*leid-.30*schreck,2),hoch=round(.25*frech+.45*froh+.05*leid,2),blick=bl,mundart=dict(P=tuple(map(tuple,P.round(4))),offen=round(of*1.05,3) if of>.004 else 0,rund=.62,zahn=.42),**({'extra':ex} if ex else {}))
    # ---- ein ganzes Bild stellen
    def setze(s,i,C=None,sc=None,gesicht=True):
        T=float(TT[i]); o,b,li,ro=s.K.film(T)
        if FREI: o,b,li,ro=Vector(FREI[:3]),Vector(FREI[3:6]),FREI[6],0
        kamera(o,b,li,ro); bpy.context.view_layer.update(); a=s.held(i); s.dieb(i); p=s.O[i+VB]
        if C is not None:
            X={k:v[i]+p for k,v in C.items() if k[0]!='_'}; s.H.h.cloth_set(X); bpy.context.view_layer.update()
            if sc and (o-(Vector(p)+V(0,0,1.5))).length<7: X['Schalenden']=LB.schal_frei(s.H,X['Schalenden'],sc); s.H.h.cloth_set(X)
            s.H.seil_zeigen(C['_seil'][i]+p)
        s.fx(i)
        if gesicht:
            s.H.gesicht(a,T,.7,.35); kf=s.held_gesicht(T,a)
            for nm in('Kopf','Bart'):
                if bpy.data.objects[nm].data.shape_keys and 'Kiefer' in bpy.data.objects[nm].data.shape_keys.key_blocks: bpy.data.objects[nm].data.shape_keys.key_blocks['Kiefer'].value=kf
            s.nio_gesicht(T)
        s.licht_setzen(T); bpy.context.view_layer.update(); return o,b,li
FREI=None
def sim():
    """Stoff und Kette des Helden fuer alle Bilder, mit Vorlauf; die letzte halbe Sekunde geht in den Vorlauf ueber, damit Ende und Anfang zusammenpassen"""
    s=Film(True); H,hh=s.H,s.H.h; S_=[]; se=[]; t0=time.time(); v=np.gradient(s.O,axis=0)/np.maximum(np.gradient(FV),1e-4)[:,None]
    def schritt(i,dt,sub,k=1.):
        T=TT[i] if i>=0 else i/FPS; s.held(i,True); vv=v[i+VB]; w=np.array(wind(T))-np.clip(vv*.75,-11,11)*k; o=s.O[i+VB]; g=-o[2]; g=-90. if o[2]>2. else g; hh.sim(tuple(w),dt,sub=sub,it=9,ground=g+.036); return g
    g=schritt(-VB,1/20,4); H.seil_schritt(300,True,False,g+.05)
    for _ in range(24): H.seil_schritt(30,False,False,schritt(-VB,1/20,4)+.05)
    for i in range(-VB,NB):
        dt=max(.006,float(FV[i+VB]-FV[max(0,i+VB-1)])) if i>-VB else 1/30; g=schritt(i,dt,max(3,int(round(dt*180)))); x=H.seil_schritt(30,False,False,g+.05); x=H.seilx if x is None else x; S_.append(hh.cloth_state()); se.append(np.array(x).copy())
        if i%150==0: print('SIM',i,f'{time.time()-t0:.0f}s',flush=True)
    A={k:np.stack([x[k] for x in S_]).astype(np.float32) for k in S_[0]}; A['_seil']=np.stack(se).astype(np.float32); n=18
    for k in A:
        for j in range(n): q=ez((j+1)/(n+1)); A[k][VB+NB-n+j]=A[k][VB+NB-n+j]*(1-q)+A[k][VB-n+j]*q
        A[k]=A[k][VB:]
    np.savez(STOFF,_F=F,**A); print('SIM fertig',NB,f'{time.time()-t0:.0f}s',flush=True)
FA=dict(Koerper=(.85,.6,.45),Kopf=(.9,.65,.5),Haare=(.05,.05,.06),Bart=(.05,.05,.06),Schal=(.8,.05,.05),Mond=(.75,.8,1.),Sonne=(1.,.45,.05),Boden=(.34,.33,.42),Fels=(.3,.28,.36),Spur=(1,1,1),Mantel=(.1,.12,.3),Hose=(.25,.22,.3),Stiefel=(.3,.18,.1),Sp=(1,.95,.8),Leute=(.35,.3,.4),LeuteK=(.75,.5,.4),Nio_Haare=(.65,.35,.2),Nio_Haut=(.9,.65,.5),Nio_Kopf=(.9,.65,.5),Nio_Weste=(.2,.4,.45),Nio_Aermel=(.55,.47,.38),Nio_Hose=(.35,.27,.25),Nio_Stiefel=(.4,.28,.2),Nio_Schal=(.8,.25,.18),NioEimer=(.55,.36,.22),NioWasser=(.2,.75,.9),Rumpf=(.42,.34,.42),KopieW=(.42,.34,.42),Dachbrett=(.5,.42,.45),Gasse=(.36,.3,.38),Pfahl=(.6,.45,.35),Mast=(.6,.42,.3),WSegel=(.85,.78,.66),WFlagge=(.9,.82,.7),WFlamme=(1.,.6,.15),Kalb=(.30,.36,.62),KalbAug=(.85,.9,1.),KalbLaterne=(.6,1.,.95),KalbLid=(.24,.28,.5),WasserT=(.3,.8,1.),WasserK=(.3,.8,1.),WBlase=(.3,.8,1.),Guss=(.3,.8,1.),Saeule=(.3,.8,1.),Regen=(.6,.85,1.),Rg=(1,1,.8),Tr=(.7,.55,.4))
def grob(ts,ziel,res=(216,384),s=None):
    s=s or Film(); sc=render_setup(res,1); sc.render.engine='BLENDER_WORKBENCH'; sc.render.image_settings.file_format='JPEG'; sc.render.film_transparent=False; sh=sc.display.shading; sh.light='STUDIO'; sh.color_type='OBJECT'; sh.show_object_outline=True; sh.show_cavity=False; sc.display.render_aa='FXAA'; sc.world.color=(.30,.34,.52); sh.background_type='WORLD'; sc.use_nodes=False; import cv2; t0=time.time(); R=[]; C=stoff()
    for q in sc.objects:
        if q.type!='MESH': continue
        for k in sorted(FA,key=len):
            if q.name.startswith(k): q.color=(*FA[k],1)
    for T in ts:
        i=int(np.argmin(np.abs(TT-T))); s.setze(i,C,None,False)
        for q in sc.objects:
            if q.type=='MESH' and q.name.startswith(('Staub','Gischt','MondStrahl','Schatten_')): q.hide_render=True
        f=f'/dev/shm/wg{T:.3f}_{os.getpid()}.jpg'; sc.render.filepath=f; bpy.context.view_layer.update(); bpy.ops.render.render(write_still=True); q=cv2.imread(f); os.remove(f); cv2.putText(q,f'{T:.2f}',(4,16),0,.5,(255,255,255),1); R.append(q)
    k=min(4 if res[0]>400 else 6 if res[0]>300 else 10,len(R)); R+=[np.zeros_like(R[0])]*((-len(R))%k); cv2.imwrite(ziel,np.vstack([np.hstack(R[j:j+k]) for j in range(0,len(R),k)]),[1,88]); print('GROB',len(ts),f'{time.time()-t0:.0f}s',flush=True)
def stoff():
    if not os.path.exists(STOFF): return None
    C=dict(np.load(STOFF))
    if len(C['_F'])!=NB or abs(C['_F']-F).max()>.02: print('STOFF PASST NICHT',flush=True)
    return C
WEICH=((10.,13.),(24.,27.),(37.,60.2))                                            # dort malt w_post.py Staub, Gischt, Guss und Fontaene (weich, mit Tiefe)
weich=lambda T: any(a<=T<b for a,b in WEICH)
def sparen_bau(s):
    """Koepfe der Leute grob fuer die Ferne; was nicht im Bild ist, wird je Bild ausgeblendet"""
    s.stein=[(o,o.matrix_world.translation.copy(),max(o.dimensions)*.6+.1) for o in bpy.data.objects if o.type=='MESH' and o.name.startswith('Fels')]; s.weg_=[]
def sparen(s,c,b,li):
    for o in s.weg_: o.hide_render=False
    s.weg_=[]; M=(b-c).to_track_quat('-Z','Y').to_matrix(); r_,u_,f_=M.col[0],M.col[1],-M.col[2]; t_=18/li*1.10; w=t_*.60; d=-(s.so.matrix_world.to_3x3().col[2]).normalized()
    def draussen(p,r):
        P=[p-c]+[p-c+d*k for k in(4.,12.)]; v=[(q.dot(f_),q.dot(r_),q.dot(u_)) for q in P]; return all(z<-r for z,_,_ in v) or all(x>w*max(z,0)+r*1.25 for z,x,_ in v) or all(x<-w*max(z,0)-r*1.25 for z,x,_ in v)
    for (a,b_),p,*_ in s.leute:
        if not a.hide_render and draussen(a.matrix_world.translation+V(0,0,1.),1.4): [(setattr(o,'hide_render',True),s.weg_.append(o)) for o in(a,b_)]
    for o,p,r in s.stein:
        if not o.hide_render and draussen(p,r): o.hide_render=True; s.weg_.append(o)
def render(idx,res=RES,smp=SMP,out=None,s=None):
    import schattig
    s=s or Film()
    if not hasattr(s,'stein'): sparen_bau(s); s.dop=schattig.Doppel(ab=2500,ziel=4500,ausser=('Mantelschoesse','Schalenden','Kalb','WSegel','WFlagge','WasserT','WasserK','Gischt','Staub','Tr','Rg','Regen','WBlase','WFlamme','NioWasser','MondStrahl'),haar=('Haare','Bart','Rumpf','Gasse','Dachbrett')); LB.kiefer_bauen()
    sc=render_setup(res,smp); sc.render.engine='BLENDER_EEVEE_NEXT'; sc.eevee.shadow_step_count=2; sc.eevee.shadow_pool_size=os.environ.get('POOL','256'); C=stoff(); bpy.data.objects['Boden'].visible_shadow=False; s.ge.data.use_shadow=False; print('BAU',flush=True)
    for i in idx:
        dst=f'{out or EX}/{i:04d}'
        if os.path.exists(dst+'.json') and not out: continue
        t0=time.time(); [setattr(x,'hide_render',False) for x in s.weg_]; s.weg_=[]; o,b,li=s.setze(i,C,sc); sparen(s,o,b,li); s.dop.folgen(); t1=time.time(); sc.render.filepath=dst+'.exr'; bpy.context.view_layer.update(); bpy.ops.render.render(write_still=True); (R,f),cp=cam_info(sc.camera,sc); T=float(TT[i])
        json.dump(dict(R=R.tolist(),f=f/res[1],p=cp.tolist(),t=T,tau=float(F[i]),i=i,held=list(s.O[i+VB]),nio=list(s.ortn(float(F[i]))),guss=s.gj,bl=list(s.BL),eimer=[list(r) for r in s.EM],voll=s.voll),open(dst+'.json','w')); sp=int(open('/proc/self/statm').read().split()[1])*4096/1e9; print(f'R {i} T{T:.2f} {time.time()-t0:.1f}s bau {t1-t0:.1f} speicher {sp:.2f}',flush=True)
        if not out and sp>6.3: print('NEUSTART wegen Speicher',flush=True); break
I_=lambda x:[int(np.argmin(np.abs(TT-float(q)))) for q in x.split(',')]
if __name__=='__main__':
    m=sys.argv[1]
    if m=='sim': sim()
    if m in('grob','grobl'): grob([float(x) for x in sys.argv[3].split(',')],sys.argv[2],(216,384) if m=='grob' else (324,576))
    if m=='test': os.makedirs(EX+'/t',exist_ok=True); render(I_(sys.argv[2]),(540,960),3,EX+'/t')
    if m=='fein': os.makedirs(EX+'/g',exist_ok=True); render(I_(sys.argv[2]),RES,SMP,EX+'/g')
    if m=='render':
        frei=[tuple(map(float,z.split())) for z in open(EX+'/FREI')] if os.path.exists(EX+'/FREI') else [(0,99)]; I=[i for i in range(NB) if not os.path.exists(f'{EX}/{i:04d}.json') and any(a<=i/30<b for a,b in frei)]; kl=lambda i: 0 if i%6==0 else 1 if i%6==3 else 2; I.sort(key=(lambda i:(kl(i),-i)) if sys.argv[2]=='rueck' else (lambda i:(kl(i),i)))
        if I: render(I[:int(sys.argv[3]) if len(sys.argv)>3 else 28])
    if m=='plan':
        A=WT.ablauf(Held().p,'h'); AN=WT.ablauf(nio().p,'n'); K=WT.KameraW(A,AN); ob=lambda A_,k: np.array([np.array(Matrix(A_.rig[min(A_.n-1,int(round(f*HZ)))].tolist())@V(0,0,1))-np.array((0,0,k)) for f in F]); R_=[];p_=[];f_=[]; render_setup(RES,1)
        for i in range(NB): kamera(*K.film(float(TT[i]))); bpy.context.view_layer.update(); (R,f),cp=cam_info(bpy.context.scene.camera,bpy.context.scene); R_.append(np.array(R)); p_.append(np.array(cp)); f_.append(f/1920)
        np.savez(WD+'/w_kamera.npz',R=np.array(R_),p=np.array(p_),f=np.array(f_),held=ob(A,1.),nio=ob(AN,.88),tau=F,alt=np.arange(NB),**{k:np.array(sorted((WT.film(z['a']),z['xy'][0],z['xy'][1]) for w in 'lr' for z in Q.P[w] if 'xy' in z and 0<WT.film(z['a'])<DF)) for k,Q in(('sh',A),('sn',AN))}); print('PLAN',NB,flush=True)
    quit_()
