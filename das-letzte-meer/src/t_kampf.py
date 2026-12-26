"""t_kampf.py NR [gross] [hand] : sechs Kampfbilder mit Mond und Sonne -> out/k<NR>[_g].jpg"""
from scene import *
import sys, random; big='gross' in sys.argv; NR=int(sys.argv[1])
bpy.ops.wm.open_mainfile(filepath=WD+'/blend/held2_81_neu.blend')
from held2 import gesichtslicht; from actor import *; from sets import *; from world import *; import waffe_held as wh
for o in list(bpy.data.objects):
    if o.type in ('LIGHT','CAMERA'): bpy.data.objects.remove(o)
s=render_setup((1080,1350) if big else (480,600),8 if big else 3); h=Hero(); h.place((0,0,0.026)); D=wh.MondSonne(h); p=h.p; print('BAU',flush=True); T_=wh.T_
def stand(yaw=-6,br=0,fl=(.30,-.12),fr=(-.29,.09),tief=.055,yl=22,yr=-26,lean=0,kopf=0,y=0,pl=(.25,-1,0),pr=(-.35,-1,0),pitch=(0,0),hl=.082,hr=.082):
    p.reset(); p.loc=V(0.0,y,-tief); p.calc(); p.rot('pelvis',Z,yaw); p.rot('spine_01',X,3+br+lean); p.rot('spine_02',X,-2+lean*.5); p.rot('spine_03',X,-3); p.rot('neck_01',X,3-lean*.6); p.rot('head',X,2-lean*.4); p.rot('head',Z,-yaw*.6+kopf)
    p.foot('l',V(*fl,hl),V(*pl),pitch[0],yl); p.foot('r',V(*fr,hr),V(*pr),pitch[1],yr)
def halte(q,o,ax,fi,po,fl):
    ax=V(*ax).normalized(); M=h.rig.matrix_world@wh.weapon_matrix(V(*o),ax,V(*fl),0.0); D.teil[q].matrix_world=M; p.hold(q,V(*o),ax,V(*fi),V(*po),(70,84,52),(24,34,38)); bpy.context.view_layer.update(); return M@D.oese
def frei(q,o,ax,fl): D.teil[q].matrix_world=wh.weapon_matrix(V(*o),V(*ax).normalized(),V(*fl),0.0); bpy.context.view_layer.update(); return D.teil[q].matrix_world@D.oese
def bahn(q,piv,achse,grad,n=60,t=.66,innen=-.9,aussen=1.25):
    """Punkte (aussen,innen) der Klinge, zurueckgedreht um achse durch piv"""
    M=D.teil[q].matrix_world.copy(); a=M@D.pkt(q,t,aussen); b=M@D.pkt(q,t,innen); O=[]
    for i in range(n): R=T_(*piv)@Matrix.Rotation(math.radians(grad*i/(n-1)),4,V(*achse).normalized())@T_(*(-V(*piv))); O.append((R@a,R@b))
    return O
def dr(q): return D.teil[q].matrix_world.to_3x3().normalized()
def felsen(pts):
    m=toon('FelsF','#5a5660','#2a2940','#0f1020',brush=.25,brush_scale=3,rim=.6,line_id=.12); rs=random.Random(4)
    for i,(P_,r) in enumerate(pts):
        bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=2,radius=r)
        for v in bm.verts: v.co*=1+.55*noise.noise(v.co/r*1.1+Vector((i*7.1,0,0)))
        me=bpy.data.meshes.new('F'); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('Flug',me); bpy.context.scene.collection.objects.link(o); o.data.materials.append(m); o.location=P_; o.rotation_euler=[rs.random()*6 for _ in range(3)]; store_rest(o); outline(o,.006)
import bmesh; from mathutils import noise
wind=(3.2,1.2,.3); kette=True; start=None; sk='gold'; dunkel=False; P_={}; himmel=dict(yaw0=0.0,hspan=1.15,vh=0.60,vspan=1.30); AB=None; look=(0,0,.4); L_=None; ziehen=[]
if NR==1:   # Ring zu, Kern laedt
    stand(0); a,b=[halte(q,(s_*.500,-.27,1.27),(-s_*.150,.15,1),(-s_*.45,-.90,.1),(s_*1,.45,-.55),(0,1,-.15)) for q,s_ in (('r',-1),('l',1))]; D.kern((D.focus('r')+D.focus('l'))/2+V(0,.06,.19),.92); C=((0.45,-5.2,0.55),(0,0,1.76),50)
if NR==2:   # Mond zieht
    stand(-34,0,fl=(.22,-.34),fr=(-.20,.46),tief=.13,yl=-10,yr=-60,lean=-3,kopf=0); a=halte('r',(-.16,-.62,1.36),(0,-.10,1),(.35,-1,.05),(-.6,.2,-1),(1,0,0)); b=halte('l',(.47,.14,1.52),(.22,.80,.60),(.10,-.55,.80),(.5,.9,-1),(1,0,0)); D.kern(D.focus('r'),1.,dr('r')); C=((-5.3,-3.2,0.70),(0,-.86,1.50),48); wind=(.6,-4.2,.4); himmel['yaw0']=math.pi/2-.5
if NR==3:   # Sonne schlaegt: ueber Kopf nach vorn
    stand(24,2,fl=(.20,-.62),fr=(-.22,.50),tief=.20,yl=6,yr=-40,lean=6,kopf=6,pitch=(0,14),hr=.12); b=halte('l',(.20,-.70,1.34),(-.08,-.72,.70),(.02,-.72,-.68),(1,.1,-.35),(1,-.11,0)); a=halte('r',(-.66,.30,1.30),(-.22,.34,1),(-.80,.50,-.35),(-.2,.6,-1),(.62,.80,.0)); D.kern(D.focus('l'),1.,dr('l')); C=((-3.5,-4.6,0.50),(0,-.55,1.62),44); wind=(-.5,4.6,1.2); himmel=dict(yaw0=.62,hspan=1.7,vh=.55,vspan=1.6); sk='rot'
if NR==4:   # Kettenwirbel: Mond in der Hand, die Sonnenklinge fliegt an der Kette
    stand(4,0,tief=.10,kopf=-4); n_=V(.12,-.80,.62).normalized(); e1=V(1,0,0); e1=(e1-n_*e1.dot(n_)).normalized(); e2=n_.cross(e1); w=math.radians(40); u=(e1*math.cos(w)+e2*math.sin(w)).normalized(); a=halte('r',(-.24,-.26,1.96),tuple(-u),(.35,-.5,1),(-1,.1,-.2),tuple(n_)); e=V(*a)+u*.95; b=frei('l',e-u*D.oese.z,tuple(u),tuple(n_)); C=((0.3,-7.2,0.50),(.42,0,2.02),46); wind=(-3.5,1.0,.6)
    arm_hang(p,'l',.46,.12,.50,(72,88,56)); D.kern(D.focus('l'),1.,dr('l'))
if NR==5:   # Sonnenwurf auf das Ungeheuer, von hinten
    h.place((0,0,.026),180); stand(0,0,tief=.10,fl=(.34,-.20),fr=(-.30,.22)); a=halte('r',(-.66,-.26,1.40),(-.34,-.10,1),(-.9,-.45,-.2),(-.2,.7,-1),(0,1,.1)); b=halte('l',(.66,-.26,1.40),(.34,-.10,1),(.9,-.45,-.2),(.2,.7,-1),(0,1,.1)); SP=V(-3.7,13.4,11.3); D.kern(SP,4.2); C=((-.55,-5.6,.45),(.55,6,4.6),30); wind=(-3.6,-1.8,.5); sk='rot'; himmel=dict(yaw0=.02,hspan=1.3,vh=.66,vspan=1.30); P_=dict(fog=62,fog0=9,fogmax=.80,fogmul=.72,bloom=.95,mist=dict(h=3.4,amt=.8,d=22,near=6,v=-6,mul=1.15,add=(0.0,0.02,0.05)),grade=dict(sh=(.03,0.,.015),sat=1.1),sun=dict(dir=(0.0,1,.22),col=(.30,.55,1.0),rays=.5,halo=.12))
if NR==6:   # Finsternis: Ring zu, der Mond schiebt sich vor die Sonne
    stand(0,0,tief=.07,fl=(.33,-.10),fr=(-.31,.08)); a,b=[halte(q,(s_*.500,-.25,1.34),(-s_*.150,.10,1),(-s_*.45,-.90,.1),(s_*1,.45,-.55),(0,1,-.10)) for q,s_ in (('r',-1),('l',1))]; D.kern((D.focus('r')+D.focus('l'))/2+V(0,.06,.16),.94); C=((0.0,-6.6,0.32),(0,0,2.12),46); sk='rot'; himmel=dict(yaw0=.02,hspan=1.5,vh=.62,vspan=1.45); P_=dict(fog=300,fog0=14,bloom=1.0,vig=.75,grade=dict(sh=(.02,0.,.02),sat=1.15,br=-.03),sun=dict(dir=(0,1,.42),col=(.35,.65,1.0),rays=.35,halo=.22),parts=[dict(wind=(.2,.1,2.6),n=420,col=(.15,.5,1.0),size=.005)])
if 1:
    h.p.apply(); bpy.context.view_layer.update()
    for i in range(26 if big else 14): h.sim(wind,1/20) if 0 else h.sim(wind)
    h.cloth_set(h.cloth_state()); h.wind_hair(0.5,0.6,0.25); h.look(*look); D.glutlicht()
    if NR==4: st=np.array(a)*(1-np.linspace(0,1,D.N)[:,None])+np.array(b)*np.linspace(0,1,D.N)[:,None]; D.LEN=float(np.linalg.norm(np.array(a)-np.array(b)))*1.001; D.seil(a,b,n=3,start=st)
    else: D.seil(a,b)
if NR==5:   # Risse auf dem grossen Kern mitvergroessern
    for i_,m_ in enumerate(D.sonne.data.materials):
        if m_ and m_ in D.glut:
            q_=m_.copy(); D.sonne.data.materials[i_]=q_
            for n__ in q_.node_tree.nodes:
                if n__.type in('TEX_VORONOI','TEX_NOISE'): n__.inputs['Scale'].default_value/=4.2
                if n__.type=='VECT_MATH' and n__.operation=='SCALE': n__.inputs[3].default_value*=4.2
print('POSE',flush=True)
if NR==2:
    F_=D.focus('r'); rs=random.Random(3); felsen([(F_+V(rs.uniform(-.8,.6),-.62-.17*i,rs.uniform(-1.1,.75)),.05+.04*rs.random()+.012*i) for i in range(15)])
    for j,(x,z,w,ph) in enumerate(((.30,-1.15,.20,0.),(-.35,.55,.15,2.),(.2,-.25,.11,4.))):   # Wasserstraenge winden sich in den Mond
        K=[F_+V(x*u_**.8+.30*math.cos(u_*7+ph)*(1-u_)*min(1,u_*5),-.10-3.6*u_,z*u_**1.1+.42*math.sin(u_*7+ph)*(.35+u_)*min(1,u_*4)) for u_ in [i/89 for i in range(90)]]; wh.komet(f'Zug{j}',K[::-1],w*1.35,wh.MONDF,blick=C[0],hub=.012,ende=.55,zacken=.16,wel=(23,31))
if NR==3: wh.schweif('Hieb',bahn('l',(.18,-.05,1.45),(1,0,0),-190),blick=C[0])
if NR==4: wh.schweif('Wirbel',bahn('l',tuple(a),tuple(n_),205,110,.62,-1.7,1.3),ende=.75,blick=C[0])
if NR==5:
    l=leviathan(); [outline(l[k],.04) for k in ('skull','jaw','neck')]; l['root'].location=(4.6,33,14.0); l['root'].scale=(1.75,)*3; l['root'].rotation_euler=(0,0,math.radians(-18)); l['head'].rotation_euler=(math.radians(12),0,math.radians(-6)); l['jaw'].rotation_euler=(math.radians(33),0,0); l['jaw'].location=(0,.2,-.35)
    B0,B1,B2=SP+V(.2,.9,.1),V(-4.6,7.5,5.6),V(.05,1.2,1.75); wh.komet('Wurf',[B0*(1-u_)**2+B1*2*u_*(1-u_)+B2*u_**2 for u_ in [i/119 for i in range(120)]],1.55,blick=C[0],hub=.05,ende=.95,zacken=.30)
    li=bpy.data.lights.new('Glut','POINT'); li.energy=9000; li.color=(1.,.35,.12); li.shadow_soft_size=1.; lo=bpy.data.objects.new('Glut',li); bpy.context.scene.collection.objects.link(lo); lo.location=SP+V(0,3,-1)
if NR==6:
    c0=V(*C[0]); ri=(((D.focus('r')+D.focus('l'))/2+V(0,.06,.16))-c0).normalized(); hi_=ri.to_track_quat('-Z','Y').to_matrix(); R_=11.5; mm=c0+ri*44
    def scheibe(name,r,zack,off,col,st,n=1800,sd=0): 
        pt=[]
        for i in range(n):
            w_=2*math.pi*i/n; f_=lambda k,e,ph: abs(math.sin(w_*k/2+ph+.35*math.sin(w_*3+ph)))**e
            q_=r*(1+zack*(.42*f_(23,5,sd)+.34*f_(41,4,sd*2.3)+.30*f_(11,9,sd*1.7)*(1+.6*math.sin(w_*2+sd))+.10*f_(67,3,sd))); pt.append(tuple(mm+ri*off+hi_@V(math.cos(w_)*q_,math.sin(w_)*q_,0)))
        o=mesh_ob(name,[tuple(mm+ri*off)]+pt,[(0,1+i,1+(i+1)%n) for i in range(n)]); o.data.materials.append(wh.leuchtstoff(name,col,st))
    scheibe('Neumond',R_,0,0,'#0a0610',1.); scheibe('Kor1',R_*1.012,.05,.3,'#fff3cf',1.8,sd=1); scheibe('Kor2',R_*1.035,.17,.6,'#ff8a2e',1.4,sd=2); scheibe('Kor3',R_*1.06,.42,.9,'#c81c12',1.1,sd=3)
dunkel=NR==6; dead_world(wreck=NR!=5,wloc=(9,46,.6) if NR!=6 else (17,40,.6)); amb('#3a3c66',0.40) if NR<5 else amb('#4a2434',.42) if NR==5 else amb('#3a1a34',.34)
if NR==5: sun((-64,0,8),3.2,'#ff7a45',name='Kante'); sun((55,0,-35),.9,'#ff9a80',name='Front')
elif dunkel: a0=sun((52,0,-30),1.6,'#ffb08a',name='Haupt'); gesichtslicht(a0,(60,0,-28),2.0,'#ffd0b0'); sun((-66,0,-26),3.6,'#ff6a30',name='Kante'); sun((-66,0,26),3.0,'#ff8a40',name='Kante2')
else: a0=sun((56,0,-40),2.5,'#ffe0b8',name='Haupt'); gesichtslicht(a0,(64,0,-34),2.6,'#ffe6c8'); sun((-62,0,-28),3.0,'#ffb060',name='Kante')
Pp=dict(sky=sk,skyp=himmel,fog=55,fog0=6,sun=dict(dir=(-0.05,1,0.33),col=(0.50,0.78,1.0),rays=0.75),bloom=0.7,parts=[dict(wind=(1.4,0.3,0.25),n=260,col=(0.25,0.6,1.0),size=0.004)],grade=dict(sh=(0.035,0.0,0.01),hi=(-0.02,0.01,0.03))); Pp.update(P_)
if 'hand' in sys.argv:
    s.render.resolution_x,s.render.resolution_y=(600,600); Q=dict(bg=(.36,.26,.22),bloom=.35,vig=.0,line=.8)
    for q in 'rl':
        g=h.rig.matrix_world@p.grip(q)[0]
        for n,d in(('v',V(.15,-1.2,.25)),('s',V(-.9 if q=='r' else .9,-.8,.3))): cam(g+d,g,75); frame(f'{WD}/out/kh_{NR}_{q}{n}.jpg',Q,1.0)
else: cam(*C); frame(f'{WD}/out/k{NR}{"_g" if big else ""}.jpg',Pp,1.0)
print('ENDE'); quit_()
