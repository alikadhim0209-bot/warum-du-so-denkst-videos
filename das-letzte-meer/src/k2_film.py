"""KAMPF 2 in einer einzigen Kamerafahrt.  k2_film.py sim | test 1.0,2.5,.. [gross] | render vor|rueck | plan"""
import sys,os,time
from k2_tanz import *
import k2_tanz as KT, world, post
from k2_wirkung import *
import mimik as MI, lebendig as LB
EX=WD+'/exr_k2'; os.makedirs(EX,exist_ok=True); RES=(1080,1920); SMP=2; FPS=30; NAME='K2'
F,filmzeit,ALT,_=filmplan(); NB=len(F); STOFF=EX+'/stoff.npz'
def th(t,a,b): return ez((t-a)/(b-a))
def nach(t,m,d): return 0. if t<m else max(0.,1-(t-m)/d)
def misch(t,K):
    """Farben/Werte ueber die Zeit"""
    if t<=K[0][0]: return K[0][1]
    for a,b in zip(K,K[1:]):
        if t<b[0]: return mix(a[1],b[1],ez((t-a[0])/(b[0]-a[0])))
    return K[-1][1]
def rgb(h): return tuple(hexc(h)[:3])
# ------------------------------------------------------------- Buehne
_alt=world.ground_z
def bodenZ(x,y):
    d=math.hypot(max(-17-x,0,x-15),max(-9-y,0,y-34)); return _alt(x,y)*sst(d,2.,26.)-(.0 if d>0 else .0)
def sst(x,a,b): t=max(0.,min(1.,(x-a)/(b-a))); return t*t*(3-2*t)
world.ground_z=bodenZ
def wind(t):
    w=V(-2.0,-1.3,.3)
    for a,d,v in((4.60,.9,(-3,-9,3)),(6.36,.8,(-9,-2,1)),(8.24,.5,(-6,-6,1)),(9.15,1.,(4,2,-1)),(12.0,.6,(4,-8,3)),(14.12,.5,(0,-2,7)),(16.86,1.2,(0,-7,3)),(18.82,1.,(0,-6,5)),(20.70,1.8,(-12,-4,2.5))): w=w+V(*v)*nach(t,a,d)
    return w
class Film:
    def __init__(s,sim=False):
        s.H=Held(); s.p=s.H.p; s.A=ablauf(s.p); s.B=s.A.film(F); s.B.bein=s.A.bein; s.K=Kamera2(s.A); s.sim_=sim; O=np.array([np.array(Matrix(r.tolist())@V(0,0,1))-np.array((0,0,1.)) for r in s.A.rig]); x=F*HZ; j=np.clip(x.astype(int),0,s.A.n-2); u=np.clip(x-j,0,1)[:,None]; s.O=O[j]*(1-u)+O[j+1]*u; s.OA=O
        if sim: return
        s.welt(); s.licht(); s.bau()
    # ---- Held
    def held(s,i,rel=False):
        B,H,p=s.B,s.H,s.p; M,D,A=B.pose(p,i); p.apply(); 
        if rel: M=T_(*(-s.O[i]))@M
        H.h.rig.matrix_world=M; H.h.M=M.copy(); R=M.to_3x3(); Mk={}
        for q in 'rl': Mk[q]=wh.weapon_matrix(M@A[q][0],(R@A[q][1]).normalized(),Vector(B.N[q][i]),0.); H.D.teil[q].matrix_world=Mk[q]
        g=lambda n: float(B.C[n][i,0]); u=g('kx'); r_,l_=H.fokus(Mk['r'],'r'),H.fokus(Mk['l'],'l'); K=r_.lerp(l_,u)+V(0,0,g('kz')); t=B.t[i]; H.kern_=K; Q=(Mk['r'] if u<.5 else Mk['l']).to_3x3().normalized()@Matrix.Rotation(filmzeit(t)*2.2,3,'Y'); w=sst(t,14.86,15.40)*(1-sst(t,16.95,17.36)); gr=g('kk')
        if w>0:      # vor dem letzten Hieb steht die Sonne wie ein Heiligenschein hinter seinem Kopf, nie davor
            hk=M@(p.P['head']+V(0,-.02,.10)); K=K.lerp(hk+R@V(0,.40,0)+V(0,0,.05),w)+R@V(0,0,2.*w*(1-w)); H.kern_=K; Q=Q.to_quaternion().slerp((R@Matrix.Rotation(filmzeit(t)*2.2,3,'Y')).to_quaternion(),w).to_matrix(); gr*=1+.38*w
        H.D.kern(K,gr,Q); bpy.context.view_layer.update(); H.D.glutlicht(); H.enden=[Mk[q]@H.D.oese for q in 'rl']; H.M=Mk; return dict(zu=g('zu'),braue=g('braue'),schlitz=g('schlitz'),glow=g('glow'))
    def ort(s,t):
        x=np.clip(t*HZ,0,s.A.n-1.001); j=int(x); return Vector(s.OA[j]*(1-(x-j))+s.OA[j+1]*(x-j))
    def spitze(s,q,t,tt=.98,f=1.): return s.A.klinge_t(q,t)@s.H.D.pkt(q,tt,f)
    # ---- Welt
    def welt(s):
        ground(sand_mat()); rk=toon('Fels','#4b4a55','#23243a','#0f1020',brush=0.25,brush_scale=2,rim=0.4,line_id=0.12); t=np.arange(0,DAUER,.06); W=[]
        for x in t:
            P=s.ort(x); o,b,_,_=s.K(x)
            if o.z<7: W+=[((o.lerp(P,u)).x,(o.lerp(P,u)).y) for u in(0,.25,.5,.75,1.)]
            if P.z<4: W.append((P.x,P.y))
        W=np.array(W); Bs=np.array([basis(x)[:2] for x in t]+[mon(x).translation[:2] for x in t if mon(x).translation.z<7]); frei=lambda r: (lambda x,y: ((W-np.array((x,y)))**2).sum(1).min()>r*r and ((Bs-np.array((x,y)))**2).sum(1).min()>9)
        rocks(rk,130,5,2.,75,.10,1.5,frei(3.0)); rocks(rk,300,8,.5,34,.03,.16,frei(.55)); 
        o=rocks(rk,1,3,1.,2.,1.,1.)[0]; o.location=(7.6,.35,.12); o.scale=(1.45,1.35,1.12); o.rotation_euler=(0,0,.6); s.fels=o   # Absprungfels
        bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); z=max((o.matrix_world@v.co).z for v in o.data.vertices if ((o.matrix_world@v.co).xy-V(7.6,.35,0).xy).length<.45); o.scale.z*=(1.05-.12)/(z-.12)
        w=ship(True); outline(w,.02); w.location=(17,58,1.); w.rotation_euler=[rad(a) for a in(22,-5,-24)]
        for loc,rot,k in(((-40,34,1.2),(-20,4,55),1.1),((-34,-20,.8),(26,6,140),1.),((44,30,1.),(-18,-6,-70),1.2),((-12,74,2.),(12,8,20),1.35)): q=w.copy(); bpy.context.scene.collection.objects.link(q); q.location=loc; q.rotation_euler=[rad(a) for a in rot]; q.scale=(k,)*3
        k=skeleton(toon('Knochen','#b9b1a4','#6a6474','#35324a',brush=0.2,brush_scale=1.5,rim=0.5)); outline(k,.016); k.location=(-24,14,0); k.rotation_euler=(0,0,.9); k2=k.copy(); bpy.context.scene.collection.objects.link(k2); k2.location=(26,8,0); k2.rotation_euler=(0,0,-.5); k2.scale=(.8,)*3
        for o in(w,k,k2): 
            for q in bpy.context.scene.objects:
                if q.type=='MESH' and q.data==o.data: q.visible_shadow=False
        s.G=Monster(MK); s.teile=abtrennen(s.G); s.haut=Haut(s.G.l['skull']); s.glatt=Haut(s.G.l['skull'],198); s.kief=Haut(s.G.jaw); s.H2=spalten(s.G)
        # Sandwulst um den Hals, wandert mit
        n,m=44,9; V_=[];F_=[]
        for j in range(m):
            r=1.6+4.2*(j/(m-1))**1.3; h=1.9*math.exp(-((r-3.0)/1.25)**2)
            for i in range(n): a=2*math.pi*i/n; x=noise.noise(Vector((math.cos(a)*2.2,math.sin(a)*2.2,j*.5))); V_.append((math.cos(a)*r*(1+.16*x),math.sin(a)*r*(1+.16*x),h*(1+.5*x)-.12-(.5 if j==m-1 else 0)))
        for j in range(m-1): F_+=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for i in range(n)]
        s.wulst=mesh_ob('Wulst',V_,F_); s.wulst.data.materials.append(bpy.data.materials['Sand']); store_rest(s.wulst)
    def licht(s):
        from held2 import gesichtslicht
        amb('#3a3c66',.42); s.so=sun((62,0,180),2.1,'#ffb060',name='Sonne'); s.ha=sun((56,0,-40),2.3,'#ffe0b8',name='Haupt'); s.ge=gesichtslicht(s.ha,(64,0,-34),2.5,'#ffe6c8'); s.ka=sun((-62,0,-28),2.6,'#ffb060',name='Kante'); s.ha.data.use_shadow=True; s.ka.data.use_shadow=False
        t=np.arange(0,DAUER+.01,.05); a=[]
        for x in t: o,b,_,_=s.K(x); d=o-(s.ort(x)+V(0,0,1)); a.append(math.degrees(math.atan2(d.x,-d.y)))
        a=np.degrees(np.unwrap(np.radians(a))); k=np.exp(-.5*(np.arange(-12,13)/4.)**2); k/=k.sum(); s.az=(t,np.convolve(np.pad(a,12,'edge'),k,'valid')); s.LK=punktlicht('Kernlicht','#ffb060',.4); s.LX=punktlicht('Stosslicht','#ff9a40',2.5); s.LM=punktlicht('Maullicht','#7dffe0',1.6)
        for l in(s.LK,s.LX,s.LM): l.data.use_shadow=False
    def licht_setzen(s,t):
        az=float(np.interp(t,*s.az)); 
        for l,(rx,rz) in((s.ha,(56,-40)),(s.ge,(64,-34)),(s.ka,(-62,-28))): l.rotation_euler=(rad(rx),0,rad(rz+az))
        rot=misch(t,[(11.4,0.),(12.6,1.),(19.6,1.),(21.0,.35)]); fin=misch(t,[(15.0,0.),(16.6,1.),(18.7,1.),(19.4,.45),(21.0,0.)]); m=lambda a,b,c: tuple((1-fin)*((1-rot)*x+rot*y)+fin*z for x,y,z in zip(rgb(a),rgb(b),rgb(c)))
        s.ha.data.color=m('#ffe0b8','#ffb890','#ff9a70'); s.ha.data.energy=mix(mix(2.3,2.0,rot),1.45,fin); s.ge.data.color=m('#ffe6c8','#ffd0b0','#ffb890'); s.ge.data.energy=mix(mix(2.5,2.2,rot),1.7,fin); s.ka.data.color=m('#ffb060','#ff7a30','#ff8a40'); s.ka.data.energy=mix(2.6,4.4,max(fin,.4*rot)); s.so.data.color=m('#ffb060','#ff7038','#ff6a2a'); s.so.data.energy=mix(2.1,2.6,fin)
        for q in TON: q.default_value=(*[(1-fin)*((1-rot)*x+rot*y)+fin*z for x,y,z in zip((1,1,1),(1.02,.66,.62),(.72,.42,.44))],1)
        b=bpy.context.scene.world.node_tree.nodes['Background']; b.inputs[0].default_value=(*m('#3a3c66','#4a2440','#2a1230'),1); b.inputs[1].default_value=mix(.42,.36,fin)
    # ---- Effekte bauen
    def bau(s):
        D=s.H.D; s.sm=Spur('SpM',MONDF,44); s.ss=Spur('SpS',SONNEF,44); s.rm=[Spur('RadM',MONDF,60,(1.,.6,.3),.22,.8),Spur('RadS',SONNEF,60,(1.,.6,.3),.30,.8)]
        st=staub_stoff('StaubS','#d2b8a8','#9c8088','#665268'); fe=ball_stoff('Feuer',FEUERB); du=ball_stoff('Dunkel',MONDF); tf=ball_stoff('TiefB',(('#0d6a68',1.),('#2fd0b8',1.3),('#eafff2',1.7)),rauch=('#1a3a48','#101a2c'))
        s.st=Strom('Staub',st,110,-.6,1); s.fe=Strom('Feuerb',fe,80,-1.2,2); s.du=Strom('Dunkelb',du,46,-.5,3); s.tf=Strom('Tiefb',tf,46,-2.,4); q=random.Random(5); d=s.st.dazu
        # Lauf: Staub an jedem Tritt
        for w in 'lr':
            for z in s.A.P[w]:
                if not z.get('lauf'): continue
                P=s.ort(z['a']); v=(s.ort(z['a']+.02)-P)/.02
                for k in range(3): d(z['a']+.02*k,V(z['xy'][0]+q.uniform(-.1,.1),z['xy'][1]+q.uniform(-.1,.1),.05),V(q.uniform(-.7,.7),q.uniform(-.7,.7),q.uniform(.5,1.4))-v*.10,q.uniform(.10,.22)*(1 if v.length>3 else .4),q.uniform(.35,.6))
        # Rutschen
        for a,b,g in((3.46,4.05,.30),(6.38,7.14,.42),(8.48,8.80,.22),(18.84,19.55,.55)):
            t=a
            while t<b:
                P=s.ort(t); v=(s.ort(t+.02)-s.ort(t-.02))/.04; k=min(1,v.length/9)
                for w in 'lr': f=s.A.fuss[w][min(s.A.n-1,int(t*HZ))]; d(t,V(f[0]+q.uniform(-.15,.15),f[1]+q.uniform(-.15,.15),.06),v*.35+V(q.uniform(-1.6,1.6),q.uniform(-1.6,1.6),q.uniform(.6,2.6)),g*q.uniform(.5,1.1)*k,q.uniform(.45,.9))
                t+=.018
        # Ungeheuer pfluegt durch den Sand
        t=0.
        while t<9.7:
            B0,B1=V(*basis(t)),V(*basis(t+.03)); v=(B1-B0).length/.03
            if v>.8 or q.random()<.12: a=q.uniform(0,6.283); d(t,V(B0.x+math.cos(a)*3.2,B0.y+math.sin(a)*3.2,.4),(math.cos(a)*3.5,math.sin(a)*3.5,q.uniform(2,7)*min(1,v/8+.2)),q.uniform(.8,2.0),q.uniform(.7,1.3))
            t+=.022
        s.st.stoss(4.60,(.4,2.2,.3),34,9.,1.25,1.0,.55,1.,1.5); s.st.stoss(6.36,s.ort(6.36)+V(.6,0,.2),12,6.,.5,.6); s.st.stoss(8.24,s.ort(8.22)+V(0,0,.1),26,8.,.75,.8,.35); s.st.stoss(11.56,s.ort(11.5)+V(0,0,.9),14,4.5,.40,.6,.3); s.st.stoss(18.82,s.ort(18.82)+V(0,0,.2),44,13.,1.3,1.1,.45,1.,1.); s.st.stoss(20.75,V(0,17,1.),30,16.,3.0,1.7,.6,1.,4.)
        # Strahl des Ungeheuers: reisst hinter ihm den Boden auf
        t=9.92
        while t<11.42:
            I=s.einschlag(t); s.tf.dazu(t,I+V(q.uniform(-.4,.4),q.uniform(-.4,.4),.1),(q.uniform(-2,2),q.uniform(-2,2),q.uniform(4,9)),q.uniform(.45,1.0),q.uniform(.35,.6)); d(t+.05,I+V(0,0,.2),(q.uniform(-2.5,2.5),q.uniform(-2.5,2.5),q.uniform(2,6)),q.uniform(.7,1.4),q.uniform(.6,1.0)); t+=.035
        # Mondnebel beim Oboro Issen
        t=7.35
        while t<8.24: a=q.uniform(0,6.283); r=q.uniform(.5,1.5); P=s.ort(t); s.du.dazu(t,P+V(math.cos(a)*r,math.sin(a)*r,.05),(-math.sin(a)*1.6,math.cos(a)*1.6,.5),q.uniform(.12,.30),q.uniform(.5,.8)); t+=.022
        # Feuer am Rad und an den Treffern
        for x,P,g in((5.93,s.treff('r',5.93),.55),(5.30,s.treff('l',5.30),.38)): s.fe.stoss(x,P,14,6.,g,.5)
        s.du.stoss(5.0,s.treff('r',5.0),10,5.,.32,.45); s.du.stoss(8.26,s.ort(8.24)+V(0,0,.8),18,7.,.42,.6)
        t=12.46
        while t<13.36: P=s.ort(t)+V(0,0,-.35); s.fe.dazu(t,P+V(q.uniform(-.5,.5),0,0),(q.uniform(-4,4),-q.uniform(3,8),q.uniform(1,6)),q.uniform(.25,.6),q.uniform(.25,.5)); t+=.022
        P=s.ort(14.12); s.fe.stoss(14.12,P,20,5.,.42,.38,.5); s.du.stoss(14.14,P,12,6.,.5,.6,.8); s.fe.stoss(18.40,V(0,5.0,19.),26,9.,1.0,.5,.8); s.fe.stoss(18.80,V(0,6.6,1.),20,9.,.8,.6,.5)
        s.xf=Explosion('Ex',fe,78,51,(3,20),(1.6,4.6),(0,-.15,.35),1.,(.7,1.35),-1.5); s.xd=Explosion('Em',du,30,52,(4,20),(1.,3.0),(0,0,.4),1.,(.8,1.4),-1.)
        s.t1=Truemmer('TrA',30,7,groesse=(.05,.22)); s.t2=Truemmer('TrB',40,17,groesse=(.25,1.1)); s.t3=Truemmer('TrC',26,27,groesse=(.08,.35))
        s.rg=[Ring(f'Rg{i}',c,x) for i,(c,x) in enumerate((('#ffe07a',1.7),('#dfe4f5',1.3),('#ffb040',1.6)))]; s.stz=Schweif('Strich',MONDF,110,(1.,.74,.42)); s.sturz=[Schweif('SturzM',MONDF,60,(1.,.7,.36)),Schweif('SturzS',SONNEF,60,(1.,.7,.36))]; s.strahl=Schweif('Tief',GEIST,110,(1.,.62,.30)); s.teil=[Schweif(f'Teil{i}',GEIST,40,(1.,.55,.20)) for i in range(7)]; s.furche=Schweif('Furche',GEIST,120,(1.,.55,.22)); s.licht_=Schweif('Lichtschnitt',(('#ff7a14',1.5),('#ffe07a',1.8),('#ffffff',2.1)),70,(1.,.55,.25)); s.kraft=[Schweif(f'Kraft{i}',(MONDF if i%2 else SONNEF),40,(1.,.6,.28)) for i in range(8)]
        s.si=[Sichelwelle(f'Is{i}',MONDF,46) for i in range(7)]; s.rad=Ring('Feuerrad','#ff8a1c',1.5); s.rad2=Ring('Feuerrad2','#ffe07a',1.8)
        # LICHTKLAR: duenne Lichtteile bekommen keine schwarze Kontur
        for q in bpy.data.materials:
            if q.use_nodes and q.name.startswith(('Fk','Strich','Teil','Kraft','Lichtschnitt','Rg','Feuerrad')):
                for x in q.node_tree.nodes:
                    if x.bl_idname=='ShaderNodeOutputAOV': x.inputs[1].default_value=1.0
        # Wunden: aus der wirklichen Klingenbahn auf die Haut gelegt
        s.wu=[]; hp=s.G.hp
        for k,(x,q_,c) in enumerate(((5.0,'r','mond'),(5.30,'l','sonne'),(5.93,'r','sonne'),(5.94,'l','mond'))):
            # Hiebrichtung im Kopfraum: rauf oder runter, nach vorn oder hinten; der Schnitt liegt auf der glatten Wange, nicht auf Zaehnen
            Q=[mon(x+u).inverted()@s.A.klinge_t(q_,x+u)@D.pkt(q_,.6,1.1) for u in(-.04,.04)]; v=Q[1]-Q[0]; hz=1 if v.z>=0 else -1; hy=1 if v.y>=0 else -1; yc,wc,ly,lw=((-5.1,15,.95,15),(-4.7,17,1.05,-15),(-3.4,12,1.25,16),(-3.1,13,1.20,-14))[k]
            PN=[s.glatt.rund(yc+hy*ly*u,math.pi-rad(wc+hz*abs(lw)*u*(1 if k!=3 else -1)+5*math.sin(u*2.4))) for u in np.linspace(-1,1,26)]
            print('WUNDE',k,[round(c,2) for c in v],[tuple(round(c,1) for c in q[0]) for q in PN[::6]]); s.wu.append(Wunde(f'Wu{k}',PN,.17,x-.02,.07,hp,c))
        for k,(y,a,b,e) in enumerate(((-6.8,-60,55,.6),(-5.0,-30,95,.9),(-3.3,-50,60,-.8),(-2.,-20,110,1.0),(-.7,-60,50,-.6),(-5.8,20,120,-.9),(-1.4,10,150,.8))):
            a=max(a,-14); b=max(b,-14)
            for sd in(0,1): PN=[s.glatt.rund(y+e*(u-.5)*2,rad(a+(b-a)*u) if not sd else math.pi-rad(a+(b-a)*u)) for u in np.linspace(0,1,20)]; s.wu.append(Wunde(f'Is{k}{sd}',PN,.20,9.02+.035*k,.05,hp,'mond'))
        PN=[s.haut.rund(y,math.pi/2+.10*math.sin(y*3)) for y in np.linspace(-8.0,-4.3,40)]; s.wu.append(Wunde('Rad',PN,.42,12.46,.88,hp,'sonne'))
        E=[(4.60,V(.4,2.0,.6),6.,.4,.09),(5.0,s.treff('r',5.0),3.4,.34,.07),(5.30,s.treff('l',5.30),3.6,.34,.07),(5.93,s.treff('r',5.93),5.,.42,.09),(6.36,s.ort(6.36)+V(.9,0,1.25),4.6,.45,.09),(12.02,s.ort(12.02)+V(0,1.5,1.),5.,.4,.08),(14.12,s.ort(14.12),5.,.45,.09),(16.86,s.ort(16.86)+V(0,0,2.),6.5,.6,.08),(18.40,V(0,4.6,19.),9.,.45,.12),(18.82,s.ort(18.82)+V(0,0,.3),7.,.45,.1),(20.70,V(0,16.,9.),24.,.8,.11)]+[(9.02+.05*i,mon(9.05+.05*i)@V((-1)**i*1.2,-7+1.6*i,1.6),5.,.35,.08) for i in range(5)]
        t=3.50
        while t<4.02: P=s.spitze('l',t); P.z=max(.05,P.z); E.append((t,P,1.1,.22,.035)); t+=.05
        t=.05
        while t<3.1:
            for w in 'rl': 
                P=s.spitze(w,t)
                if P.z<.28: E.append((t,V(P.x,P.y,.04),.9,.2,.03))
            t+=.055
        t=12.5
        while t<13.3: E.append((t,s.ort(t)+V(0,0,-.3),3.2,.25,.06)); t+=.06
        s.fu=Splitter('Fk','#ffe9a0',E,5,30,1.9)
        for q in bpy.data.materials:
            if q.name.startswith('Fk'):
                for x in q.node_tree.nodes:
                    if x.bl_idname=='ShaderNodeOutputAOV': x.inputs[1].default_value=1.0
    def treff(s,q,t): return s.A.klinge_t(q,t)@s.H.D.pkt(q,.62,1.)
    def einschlag(s,t):
        """wohin der Tiefenstrahl trifft: dicht hinter dem Rennenden, dann von vorn auf ihn"""
        a=s.ort(t-.30 if t>9.85 else 9.55); a=V(a.x+.7*math.sin(t*7),a.y+1.0,.03); k=th(t,11.30,11.72); return a.lerp(s.ort(t)+V(0,.3,1.1),k)
    # ---- Effekte je Bild
    def fx(s,i):
        t=float(F[i]); ft=float(ALT[i])/FPS; G,H_=s.G,s.H; c=bpy.context.scene.camera.location; Hk,Rk,j=mon_teile(t); 
        if t<2.6: j+=17*MI.maul('K2M',ft)
        z=.45*(th(t,1.7,1.95)*(1-th(t,2.0,2.2))+th(t,9.1,9.2)*(1-th(t,9.4,9.6))+th(t,14.2,14.3)*(1-th(t,14.8,15.2))+.7*th(t,9.7,9.85)*(1-th(t,12.3,12.5))+th(t,18.4,18.5)*(1-th(t,19.2,19.4))); Rk=(Rk[0]+z*math.sin(ft*61),Rk[1]+z*math.sin(ft*53+1),Rk[2]); j=3.5+1.2*float(np.log1p(np.exp(min(60.,(j-3.5)/1.2)))) if j<14 else j; fall=max(0.,t-20.35); Hn=V(*Hk)-V(0,-1.5,9.5)*min(1,(fall/1.3)**2) if fall>0 else V(*Hk); G.stelle(tuple(Hn),Rk,j,basis(t)); G.zahn_tief(j); bb=basis(t); s.wulst.location=(bb[0]+(Hk[0]-bb[0])*.10,bb[1]+(Hk[1]-bb[1])*.12,0)
        G.glut(max(0.,misch(t,[(0,6.),(4.2,8.),(4.7,5.),(9.1,5.),(9.7,13.),(12.4,12.),(12.8,5.),(17.4,12.),(18.5,14.),(19.2,3.),(20.0,0.)])))
        # Spaltung
        auf=t>18.44; ex=20.70
        for o in(G.l['skull'],G.jaw): weg(o,auf)
        for w in s.wu:
            for o in w.O: weg(o,auf)
            if not auf: w.setze(t)
        for sd,(e,L_) in s.H2.items():
            for o in L_: weg(o,not auf or t>ex+.10)
            if auf:
                M=T_(*Hk)@Matrix.Rotation(rad(Rk[2]),4,'Z')@Matrix.Rotation(rad(Rk[0]),4,'X')@Matrix.Rotation(rad(Rk[1]),4,'Y')@Matrix.Scale(MK,4); g=max(0.,t-19.75); sp=.035+.05*th(t,18.9,19.7)+.55*g+2.6*g*g; e.matrix_world=T_(sd*sp*1.1,0,-1.6*g*g)@M@Matrix.Rotation(rad(sd*(3*g+13*g*g)),4,'Y')@T_(sd*.004,0,0); L_[1].rotation_euler=(rad(j),0,0); o_=max(0,(j-4)/27); L_[1].location=(0,.2*o_,-.35*o_)
        weg(G.nk,t>21.6)
        # Klingenspuren
        for sp,q in((s.sm,'r'),(s.ss,'l')): s.spur(sp,q,t)
        w=th(t,11.9,12.05)*(1-th(t,13.3,13.5))
        if w>.02:
            for x,q in zip(s.rm,'rl'): x.setze([(s.A.klinge_t(q,t-.30*k/59)@H_.D.pkt(q,.6,1.35),s.A.klinge_t(q,t-.30*k/59)@H_.D.pkt(q,.5,-1.2)) for k in range(60)],c,w,t=ft)
            M=H_.h.rig.matrix_world; m=M@V(0,0,1.02); R=T_(*m)@(M.to_3x3().normalized()).to_4x4()@Matrix.Rotation(math.pi/2,4,'Z'); s.rad.setze(R,2.75+.12*math.sin(ft*31),.34*w,.13,ft*2); s.rad2.setze(R,2.62+.12*math.sin(ft*31),.13*w,.10,ft*2+.4)
        else: [x.aus() for x in s.rm]; s.rad.aus(); s.rad2.aus()
        # Oboro Issen: der Strich
        n=t-8.235
        if 0<n<.95: a=s.ort(8.235)+V(0,0,.95); K=[s.ort(8.235+min(n,.40)*u)+V(0,0,.95) for u in np.linspace(1,0,40)]; f=max(0,1-max(0,n-.32)/.60); s.stz.setze(K,(.10+.42*min(1,n/.05))*f**1.4,c,ft,.30,.02,(23,37),26.,lambda u: math.sin(math.pi*min(1,.06+u*.94))**.45)
        else: s.stz.aus()
        for k,x in enumerate(s.si):
            u=(t-(9.02+.035*k))/.24
            if 0<=u<1: p=mon(t)@V((-1)**k*.6,-7.2+1.25*k,1.2); Q=(p-c).to_track_quat('Y','Z').to_matrix().to_4x4(); g=(3.6+.35*k)*(.55+.6*raus(u*2)); x.setze(T_(*(p-(p-c).normalized()*3.4))@Q@Matrix.Rotation(rad((-62,40,-20,75,-95,15,110)[k]),4,'Y')@Matrix.Diagonal((g,1,g*(1-.82*u),1))@T_(0,0,-.80))
            else: x.aus()
        # Tiefenstrahl
        on=th(t,9.80,9.90)*(1-th(t,12.34,12.46)); mu=G.pkt(0,-4.9,-.2)
        if on>.02:
            I=s.einschlag(t); q=min(1,(t-9.80)/.10); e=mu.lerp(I,q); s.strahl.setze(s.pfad(e,mu,30,.12,ft),.85*on*(1+.12*math.sin(ft*57)),c,ft,.20,.05,(27,41),34.,lambda u:.75+.45*(1-u)**3+.5*u**4); vo=th(t,11.55,11.75); d=(mu-I).normalized(); a1=d.cross(V(0,0,1)).normalized(); a2=a1.cross(d)
            for k,x in enumerate(s.teil):
                f=2*math.pi*k/7+.3+.25*math.sin(ft*9+k); dr=a1*math.cos(f)+a2*math.sin(f); K=[I+dr*(.25+1.35*u**.8*(1+.2*math.sin(ft*23+k)))*(1.+1.1*vo)-d*(.1+(5.*vo+.6)*u**1.4)+V(0,0,1.2*(1-vo)*u) for u in np.linspace(0,1,18)]; x.setze(K,(.13+.07*vo)*on*th(t,9.9,10.),c,ft,.35,.02,(17,29),26.,lambda u:(1-u)**.6*min(1,.25+u*6))
        else: s.strahl.aus(); [x.aus() for x in s.teil]
        if 9.95<t<12.6: T1=min(t,11.40); K=[s.einschlag(9.92+(T1-9.92)*u)*1. for u in np.linspace(1,0,60)]; K=[V(p.x,p.y,.05) for p in K]; s.furche.setze(K,.40*(1-th(t,11.6,12.6)),V(c.x,c.y,60),ft,.35,-.012,(31,47),6.,lambda u:(1-u)**.5*min(1,.4+u*8))
        else: s.furche.aus()
        s.LM.location=mu+(I-mu).normalized()*1.5 if on>.02 else mu; s.LM.data.energy=3500*max(on,.35*th(t,9.55,9.8)*(t<9.9),.12*th(t,1.6,1.9)*(t<2.2))
        # Kraft sammelt sich im Himmel
        k_=th(t,16.95,17.4)*(1-th(t,17.95,18.1)); K0=H_.kern_
        for m,x in enumerate(s.kraft):
            if k_<.03: x.aus(); continue
            a=2*math.pi*m/8+ft*1.7; K=[K0+V(math.cos(a+u*2.6)*(.35+3.4*u),(.5-u)*.6,math.sin(a+u*2.6)*(.35+3.4*u)) for u in np.linspace(0,1,26)]; x.setze(K,.13*k_,c,ft,.25,.01,(13,21),22.,lambda u:(1-u)**.7*min(1,.2+u*5))
        # Sturz
        for m,(x,q) in enumerate(zip(s.sturz,'rl')):
            if 18.06<t<19.0: T0=18.02; Te=min(t,18.82); f=1-th(t,18.80,19.0); K=[s.A.klinge_t(q,Te-(Te-T0)*min(1.,u*1.)*.8)@H_.D.pkt(q,.55,.6) for u in np.linspace(0,1,40)]; x.setze(K,.34*f,c,ft,.22,.02,(19,29),30.,lambda u:(1-u)**.6*min(1,.35+u*7))
            else: x.aus()
        for o,tc,m,v,w in s.teile:   # Leuchtrute und Kaemme: vom Feuerrad abgeschnitten, fliegen im Bogen davon
            weg(o,(t>=tc+1.6) or auf)
            if t<tc: o.matrix_world=mon(t); continue
            n=t-tc; M=mon(tc); c_=M@m; o.matrix_world=T_(*(v*n+V(0,0,-4.9*n*n)))@T_(*c_)@Matrix.Rotation(w*n,4,V(1,.3,.2).normalized())@T_(*(-c_))@M
        if 18.36<t<20.2:   # gluehender Schnitt vorn auf dem Kopf, waechst mit dem Fallenden nach unten
            zu=min(23.5,s.ort(min(t,18.82)).z+1.6); f=.12+.34*math.exp(-max(0,t-18.80)/.10)+.04*math.sin(ft*50); f*=1-th(t,19.4,20.2); K=[]
            for z in np.linspace(24.5,max(zu,5.),34):
                y=s.front(t,z,Hn,Rk,j)
                if y is not None: K.append(V(0,y-.12,z))
            if len(K)>3: s.licht_.setze(K,f,c,ft,.2,.06,(17,23),20.,lambda v:math.sin(math.pi*min(1,max(.02,v)))**.4)
            else: s.licht_.aus()
        else: s.licht_.aus()
        # Stossringe
        R_=[(4.60,V(.4,2.2,.10),9.,1.2,1,0),(8.24,s.ort(8.22)+V(0,0,.08),5.,.7,1,0),(11.55,s.ort(11.5)+V(0,0,.1),3.,.4,2,0),(16.86,s.ort(16.86)+V(0,.4,1.6),8.,1.0,0,1),(18.82,s.ort(18.82)+V(0,0,.10),13.,2.2,0,0),(20.72,V(0,16,9.),26.,3.0,0,1),(20.80,V(0,16,.3),30.,3.0,1,0)]; bes=set()
        for a,p,r,b,k,art in R_:
            u=(t-a)/.55
            if 0<u<1: s.rg[k].setze(T_(*p)@(Matrix.Rotation(math.pi/2,4,'X') if not art else Matrix.Rotation(-.15,4,'X')),.3+r*raus(u),b*(1-u)*(1. if art else .20),.06 if art else .02,ft); bes.add(k)
        for k,x in enumerate(s.rg): 
            if k not in bes: x.aus()
        s.t1.setze(V(.4,2.4,0),t-4.60,8.,8.,2.5); s.t3.setze(V(0,5.6,0),t-18.82,8.,9.,1.2); s.t2.setze(V(0,16.,6.),t-20.70,11.,10.,2.5)
        m=V(0,15.5,8.5); s.xf.setze(m,t-20.66,1.15); s.xd.setze(m,t-20.74,1.15); s.fu.setze(t,c)
        for x in(s.st,s.fe,s.du,s.tf): x.setze(t)
        s.LK.location=K0-(K0-c).normalized()*.5; s.LK.data.energy=misch(t,[(0,45.),(7.3,20.),(9.4,45.),(11.7,60.),(12.0,220.),(13.4,120.),(16.8,60.),(17.3,190.),(18.8,120.),(20.,60.)])
        E=[(4.60,V(.4,2.,2.),'#ffd9a0',900,.3),(5.0,s.treff('r',5.),'#cdd6ff',500,.22),(5.3,s.treff('l',5.3),'#ffa040',500,.22),(5.93,s.treff('r',5.93),'#ffb050',900,.3),(6.36,s.ort(6.36)+V(.8,0,1.2),'#ffe0a0',500,.3),(9.05,mon(9.1)@V(0,-4,5.),'#cdd6ff',4000,.45),(14.12,s.ort(14.12)+V(0,-1,1.),'#ffb050',900,.35),(18.4,V(0,0,19.),'#ffb050',5000,.4),(18.82,s.ort(18.82)+V(0,-1.,1.),'#ffc060',1500,.5),(20.70,V(0,9,9.),'#ff9a40',46000,1.6)]; s.LX.data.energy=0
        for a,p,f,e,d in E:
            if a<=t<a+d: s.LX.location=p; s.LX.data.color=rgb(f); s.LX.data.energy=e*nach(t,a,d)
    def front(s,t,z,H,Rk,j):
        "vorderste Stelle des Kopfes in der Mitte auf Hoehe z"
        Mi=(T_(*H)@Matrix.Rotation(rad(Rk[2]),4,'Z')@Matrix.Rotation(rad(Rk[0]),4,'X')@Matrix.Rotation(rad(Rk[1]),4,'Y')@Matrix.Scale(MK,4)).inverted(); o_=max(0,(j-4)/27); Ki=(T_(0,.2*o_,-.35*o_)@Matrix.Rotation(rad(j),4,'X')).inverted(); r=[]
        for B,M in((s.haut.b,Mi),(s.kief.b,Ki@Mi)): p=M@V(.06,-20,z); q=B.ray_cast(p,(M.to_3x3()@V(0,1,0)).normalized()); r+=[(M.inverted()@q[0]).y] if q[0] else []
        return min(r) if r else None
    def pfad(s,a,b,n,w,t):
        d=b-a; q=d.cross(V(0,0,1)).normalized(); r=q.cross(d).normalized(); return [a+d*u+(q*math.sin(u*9+t*13)+r*math.cos(u*7+t*11))*w*math.sin(math.pi*u) for u in np.linspace(0,1,n)]
    def spur(s,sp,q,t,dauer=.13):
        if 11.9<t<13.45: return sp.aus()
        n=sp.n; pk=[]
        for i in range(n): M=s.A.klinge_t(q,max(0,t-dauer*i/(n-1))); pk.append((M@s.H.D.pkt(q,.64,1.25),M@s.H.D.pkt(q,.60,-1.0)))
        o,o2=s.ort(t),s.ort(max(0,t-.025)); j=int(round(.025/dauer*(n-1))); v=((pk[0][0]-pk[j][0])-(o-o2)*.55).length; k=max(0,min(1,(v-.22)/.30))
        sp.setze(pk,bpy.context.scene.camera.location,k,t=t) if k>.03 else sp.aus()
def sim():
    s=Film(True); H,h=s.H,s.H.h; st=[]; se=[]; t0=time.time(); v=np.gradient(s.O,axis=0)/np.maximum(np.gradient(F),1e-4)[:,None]
    def schritt(i,dt,sub,erst=False,k=1.):
        s.held(i,True); w=np.array(wind(float(F[i])))-np.clip(v[i]*.75,-11,11)*k; o=s.O[i]; g=bodenF(o[0],o[1])-o[2]
        if float(s.B.C['anker'][i,0])>.5 or o[2]>3: g=-90.
        h.sim(tuple(w),dt,sub=sub,it=9,ground=g+.036); return H.seil_schritt(300 if erst else 30,erst,False,g+.05)
    schritt(0,1/20,4,True)
    for _ in range(20): schritt(0,1/20,4)
    for i in range(NB):
        dt=max(.006,float(F[i]-F[max(0,i-1)])) if i else 1/30; x=schritt(i,dt,max(3,int(round(dt*180)))); st.append(h.cloth_state()); se.append(x.copy())
        if i%100==0: print('SIM',i,f'{time.time()-t0:.0f}s',flush=True)
    np.savez(STOFF,_seil=np.stack(se).astype(np.float32),_F=F,**{k:np.stack([x[k] for x in st]).astype(np.float32) for k in st[0]}); print('SIM fertig',NB,f'{time.time()-t0:.0f}s',flush=True)
def grob(ts,ziel,res=(216,384)):
    s=Film(); sc=render_setup(res,1); sc.render.engine='BLENDER_WORKBENCH'; sc.render.image_settings.file_format='JPEG'; sc.render.film_transparent=False; sh=sc.display.shading; sh.light='STUDIO'; sh.color_type='OBJECT'; sh.show_object_outline=True; sh.show_cavity=False; sc.display.render_aa='FXAA'; sc.world.color=(.32,.36,.5); sh.background_type='WORLD'; sc.use_nodes=False
    FA=dict(Koerper=(.85,.6,.45),Kopf=(.9,.65,.5),Haare=(.05,.05,.06),Bart=(.05,.05,.06),Schal=(.8,.05,.05),Mond=(.75,.8,1.),Sonne=(1.,.45,.05),Lev=(.12,.16,.30),Boden=(.42,.36,.34),Fels=(.3,.28,.36),SchiffW=(.28,.2,.2),Spur=(1,1,1),Mantel=(.1,.12,.3),Hose=(.25,.22,.3),Stiefel=(.3,.18,.1),Tief=(.2,1.,.85),Teil=(.2,1.,.85),Licht=(1,.9,.4),Strich=(.9,.95,1.),Rad=(1.,.6,.1),Sp=(1,.95,.8),Wu=(1.,.8,.2),Is=(.9,.95,1.),Feuer=(1.,.6,.1),Ex=(1.,.6,.1),Kraft=(1.,.8,.4),Sturz=(1.,.85,.6))
    t0=time.time(); B_=[]
    for t in ts:
        i=int(np.argmin(abs(F-t))); o,b,li,ro=s.K(t); kamera(o,b,li,ro); bpy.context.view_layer.update(); s.held(i); s.fx(i)
        for q in sc.objects:
            if q.type!='MESH': continue
            if q.name.startswith(('Schalenden','Seil')): q.hide_render=True; continue
            for k,v in FA.items():
                if q.name.startswith(k): q.color=(*v,1); break
            if q.name.startswith(('Staub','Tiefb','Dunkel')): q.hide_render=True
        sc.render.filepath=f'/dev/shm/g{t:.3f}.jpg'; bpy.context.view_layer.update(); bpy.ops.render.render(write_still=True); B_.append((sc.render.filepath,t))
    import cv2
    R=[]
    for f,t in B_: q=cv2.imread(f); cv2.putText(q,f'{t:.2f}',(4,16),0,.5,(255,255,255),1); R.append(q)
    k=min(10,len(R)); R+=[np.zeros_like(R[0])]*((-len(R))%k); cv2.imwrite(ziel,np.vstack([np.hstack(R[j:j+k]) for j in range(0,len(R),k)]),[1,88]); print('GROB',len(ts),f'{time.time()-t0:.0f}s',flush=True)
def render(idx,res=RES,smp=SMP,out=None):
    s=Film(); sc=render_setup(res,smp); sc.eevee.shadow_step_count=2; C=dict(np.load(STOFF)) if os.path.exists(STOFF) else None; s.G_=1; LB.kiefer_bauen(); bpy.data.objects['Boden'].visible_shadow=False; s.ge.data.use_shadow=False; import narben_an as NA; print('BAU',flush=True)
    if C is not None:
        q=np.clip(np.searchsorted(C['_F'],F)-1,0,len(C['_F'])-2); u=np.clip((F-C['_F'][q])/np.maximum(1e-9,C['_F'][q+1]-C['_F'][q]),0,1); STJ=(q,u)      # Stoff liegt je Bild der Berechnung vor, dazwischen gemischt
        if F[-1]>C['_F'][-1]+.05: print('STOFF PASST NICHT',flush=True)
    for i in idx:
        dst=f'{out or EX}/{i:04d}'
        if os.path.exists(dst+'.json') and not out: continue
        t=float(F[i]); ft=float(ALT[i])/FPS; t0=time.time(); o,b,li,ro=s.K(t); kamera(o,b,li,ro); bpy.context.view_layer.update(); a=s.held(i); p=s.O[i]
        if C is not None:
            j,u_=int(STJ[0][i]),float(STJ[1][i]); mi=lambda v: v[j]*(1-u_)+v[j+1]*u_; X={k:mi(v)+p for k,v in C.items() if k[0]!='_'}
            s.H.h.cloth_set(X); bpy.context.view_layer.update()
            nah=(o-(Vector(p)+V(0,0,1.5))).length<7
            if nah: X['Schalenden']=LB.schal_frei(s.H,X['Schalenden'],sc,**(dict(seite=-1,r0=.80) if t>15.2 else {})); s.H.h.cloth_set(X)
            s.H.seil_zeigen(mi(C['_seil'])+p)
        s.H.gesicht(a,ft,.7,.35); NA.gesicht(s.H.wahl['g'],luecke=False,**MI.werte(NAME,ft,a)); v=MI.kiefer(NAME,ft)
        for nm in('Kopf','Bart'): bpy.data.objects[nm].data.shape_keys.key_blocks['Kiefer'].value=v
        s.licht_setzen(t); s.fx(i); t1=time.time(); sc.render.filepath=dst+'.exr'; bpy.context.view_layer.update(); bpy.ops.render.render(write_still=True); (R,f),cp=cam_info(sc.camera,sc); kl=[tuple(world_xy(sc,q)) for q in(Vector(p)+V(0,0,1.),)]
        json.dump(dict(R=R.tolist(),f=f/res[1],p=cp.tolist(),t=ft,tau=t,i=i,held=list(p),neu=s.H.wahl),open(dst+'.json','w')); print(f'R {i} t{t:.2f} {time.time()-t0:.1f}s bau {t1-t0:.1f}',flush=True)
def world_xy(sc,p):
    from bpy_extras.object_utils import world_to_camera_view as wcv; q=wcv(sc,sc.camera,p); return q.x,1-q.y
if __name__=='__main__':
    m=sys.argv[1]
    if m=='sim': sim()
    if m=='grob': a,b,d=[float(x) for x in sys.argv[3:6]]; grob(list(np.arange(a,b+1e-6,d)),sys.argv[2])
    if m=='test': os.makedirs(EX+'/t',exist_ok=True); g='gross' in sys.argv; render([int(np.argmin(abs(F-float(x)))) for x in sys.argv[2].split(',')],(540,960) if g else (270,480),3 if g else 1,EX+'/t')
    if m=='fein': os.makedirs(EX+'/g',exist_ok=True); render([int(np.argmin(abs(F-float(x)))) for x in sys.argv[2].split(',')],RES,SMP,EX+'/g')
    if m=='render':
        I=[i for i in range(NB) if not os.path.exists(f'{EX}/{i:04d}.json')]
        if I: render((I[::-1] if sys.argv[2]=='rueck' else I)[:int(sys.argv[3]) if len(sys.argv)>3 else 28])
    if m=='plan':   # Kamera, Heldenort und Zeiten fuer die Nachbearbeitung und den Ton
        s=Film(True); R_=[];p_=[];f_=[]
        for i in range(NB): o,b,li,ro=s.K(float(F[i])); q=(b-o).to_track_quat('-Z','Y')@Quaternion((0,0,1),math.radians(ro)); R_.append(np.array(q.to_matrix())); p_.append(tuple(o)); f_.append(li/36)
        x=np.arange(0,DAUER+.001,.01); np.savez(WD+'/k2_kamera.npz',R=np.array(R_),p=np.array(p_),f=np.array(f_),held=s.O,tau=F,x=x,film=zeit(TEMPO,DAUER)[1](x),alt=ALT)     # film und alt: Zeiten des ersten Schnitts, damit Himmel und Regen durchlaufen; print(NB,NB/30)
    quit_()
