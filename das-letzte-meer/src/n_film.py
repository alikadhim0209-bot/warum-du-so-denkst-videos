"""Film „Sie zaehlt seine Narben“: eine Einstellung im Zelt.  grob|grobl|nah|test|fein|render|plan
Alle Zeiten sind Skriptzeit t; n_warp.json macht spaeter aus echter Sprechdauer die Skriptzeit"""
import sys,os,json,time; from scipy.interpolate import PchipInterpolator as PC
from n_figuren import *; from n_zelt import *; import n_schatten as NS, gesicht as GZ, narben_an as NA; from scene import render_setup,cam_info,quit_
from n_text import TEXT,WARP,st,LANG,DAUER
X,Y,Z=Vector((1,0,0)),Vector((0,1,0)),Vector((0,0,1)); FPS=30; NB=int(round(LANG*FPS)); EX=WD+'/exr_n'; os.makedirs(EX,exist_ok=True); RES,SMP=(1080,1920),2
ez=lambda x:(lambda q:q*q*(3-2*q))(min(1.,max(0.,x)))
def th(t,a,b): return ez((t-a)/(b-a))
def nach(t,m,d): return 0. if t<m else max(0.,1-(t-m)/d)
def an_aus(t,a,b,c,d): return th(t,a,b)*(1-th(t,c,d))
class Kurve:
    """weiche Kurve durch Stuetzpunkte (t, Werte...), ohne Ueberschwingen"""
    def __init__(s,K): z=[k[0] for k in K]; s.a,s.b=z[0],z[-1]; s.f=PC(z,np.array([np.r_[tuple(np.atleast_1d(np.array(x,float)).ravel() for x in k[1:])] for k in K]),axis=0)
    def __call__(s,t): return s.f(min(s.b,max(s.a,t)))
def rund(f):
    """macht eine Zeitfunktion nahtlos: die letzte Sekunde geht weich in den Anfang ueber"""
    def g(t,*a): q=th(t,DAUER-1.2,DAUER); return f(t,*a) if q<=0 else f(t,*a)*(1-q)+f(t-DAUER,*a)*q
    return g
@rund
def ruhe(t,q): return sum(a*math.sin(t*w+q*p) for a,w,p in((.55,1.35,1.),(.28,2.9,2.3),(.17,5.3,3.7)))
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
MU={w:_mund(w) for w in 'MH'}
def mund(w,t): z=MU[w]; return tuple(float(sum(np.interp(t+d,z[:,0],z[:,k]) for d in(-.03,0,.03))/3) for k in(1,2))
def lid(t,zeiten,schnell=.23):
    z=0.
    for b in zeiten: u=t-b; z=max(z,0. if u<=0 or u>=schnell else min(1,u/.06) if u<.09 else 1-((u-.09)/(schnell-.09))**.8)
    return z
# ------------------------------------------------------------- Kamera: (t, Ort, Ziel, Brennweite, Rollen)
K0=((-.02,-1.40,1.27),(.015,.10,1.47),27,0.)
KAM=[(0.,*K0),(1.9,(.0,-1.42,1.27),(.015,.10,1.475),27,-.4),(3.3,(.04,-1.62,1.20),(.22,.5,1.66),26,.3),(5.6,(.10,-1.72,1.16),(.30,.6,1.78),25.5,1.2),(6.5,(.06,-1.55,1.16),(.25,.4,1.55),26,-.4),(7.6,(.12,-1.14,1.17),(.27,.05,1.06),29,0),(9.6,(.16,-1.06,1.13),(.24,.05,1.03),30,.5),(10.6,(-.02,-1.45,1.18),(.26,.4,1.50),26,-.3),(12.9,(.05,-1.68,1.20),(.36,.6,1.72),25,.6),(14.1,(.02,-1.58,1.20),(.20,.4,1.56),26,0),(15.1,(.10,-1.20,1.26),(-.16,.05,1.27),29,-.3),(16.1,(.06,-1.02,1.04),(.28,.05,.92),30,.4),(17.6,(-.02,-1.02,1.02),(.28,.05,.94),30,-.3),(19.2,(.08,-1.28,1.24),(-.02,.1,1.20),27,.2),(21.0,(.02,-1.70,1.16),(.06,.3,1.42),25.5,0),
 (23.6,(-.06,-2.12,1.22),(-.02,.7,1.62),23.5,-.5),(26.6,(-.02,-2.06,1.23),(.05,.7,1.62),24,.4),(28.4,(.08,-1.56,1.26),(-.02,.3,1.48),26.5,0),(30.4,(.14,-1.36,1.28),(-.10,.2,1.44),28,.3),(31.6,(.22,-1.14,1.27),(.30,.1,1.26),32,-.3),(33.6,(.28,-1.10,1.27),(.13,.1,1.27),31,0),(35.2,(.34,-.98,1.28),(.20,.05,1.26),33,.5),(37.3,(.30,-1.00,1.28),(.10,.05,1.26),32,0),(38.9,(.18,-1.02,1.30),(-.22,.1,1.27),32,-.5),(40.6,(.22,-1.10,1.22),(-.28,.6,1.50),28,-1.2),(42.2,(.26,-1.46,.98),(-.36,.9,1.92),25,-2.2),(44.6,(.22,-1.52,.96),(-.36,.9,1.98),25,-1.6),(46.3,(.14,-1.34,1.14),(-.26,.4,1.62),26.5,-.6),(47.7,(.04,-1.40,1.22),(-.02,.2,1.36),27,.9),(49.6,(.04,-1.34,1.25),(-.04,.15,1.34),28,0),
 (51.6,(-.06,-1.32,1.26),(.09,.1,1.345),28,.2),(53.6,(-.02,-1.27,1.27),(.07,.1,1.35),28,-.2),(55.4,(.0,-1.27,1.27),(.04,.1,1.355),28,0),(56.8,(.05,-1.28,1.27),(-.03,.2,1.40),28,.3),(59.2,(.03,-1.30,1.27),(-.01,.2,1.40),27.5,0),(61.2,(-.04,-1.32,1.28),(.05,.1,1.36),27.5,0),(DAUER-.25,*K0),(DAUER,*K0)]
_KA=Kurve(KAM)
KAM2=[(28.4,(.08,-1.56,1.26),(-.02,.3,1.48),26.5,0),(30.4,(.06,-1.60,1.25),(.05,.3,1.53),26.5,.3),(32.2,(.10,-1.56,1.25),(.10,.3,1.53),26.5,-.3),(33.8,(.12,-1.50,1.25),(.10,.3,1.53),27,0),(35.2,(.16,-1.38,1.26),(.12,.25,1.49),27.5,.4),(37.4,(.16,-1.34,1.26),(.11,.25,1.48),27.5,0),(38.9,(.14,-1.42,1.24),(.02,.3,1.52),27,-.4),(40.6,(.20,-1.48,1.14),(-.16,.6,1.70),26,-1.2),(42.2,(.26,-1.46,.98),(-.36,.9,1.92),25,-2.2),(44.6,(.22,-1.52,.96),(-.36,.9,1.98),25,-1.6)]
_KN=Kurve(KAM2)
def _KK(t): q=an_aus(t,28.3,29.4,41.4,42.3); return _KA(t) if q<=0 else _KA(t)*(1-q)+_KN(t)*q
from fahrt import fahrt
def stell_kamera(t):
    k=_KK(t); fo,fz=fahrt('n',t,k[:3],k[3:6]); o=Vector(fo)+Vector((.006*ruhe(t,1),.006*ruhe(t,2),.006*ruhe(t*1.,3))); z=Vector(fz)+Vector((.007*ruhe(t,6),0,.007*ruhe(t,8))); r=k[7]+.25*ruhe(t,5)
    for a,f in((5.75,1.),(12.95,1.3),(47.75,.8)):
        u=t-a
        if 0<=u<.6: e=f*math.exp(-u*7); z.z+=.020*e*math.sin(u*46); z.x+=.013*e*math.sin(u*39+1)
    if FREI: o,z,k,r=Vector(FREI[:3]),Vector(FREI[3:6]),[0]*6+[FREI[6]],0
    kamera(o,z,k[6],r); return o
FREI=None
def reich(s,a=0,b=None,d=.1):
    """wie weit ist Maras Fingerspitze vom Ziel weg? nur Stellen ueber 6 mm"""
    R=[]
    for t in np.arange(a,b or DAUER,d):
        s.M_.fehl=0; s.M_.kurz={}; s.H.kurz={}; s.held_rumpf(t); s.mara_(t); s.held_arme(t); L=[('Mspitze',s.M_.fehl)]+[('M'+q,v) for q,v in s.M_.kurz.items()]+[('H'+q,v) for q,v in s.H.kurz.items()]
        for n,f in L:
            if f>.006: R.append((n,round(float(t),1),int(f*1000)))
    return '\n'.join(n+': '+' '.join(f'{t}:{f}' for m_,t,f in R if m_==n) for n in sorted({r[0] for r in R}))
# ------------------------------------------------------------- Figuren
class Fig:
    """gleiche Griffe fuer beide: p Pose, M Weltlage"""
    def __init__(s,rig,p): s.rig,s.p=rig,p; s.M=Matrix.Identity(4)
    def stelle(s,ort,yaw): s.rig.matrix_world=T_(*ort)@Matrix.Rotation(rad(yaw),4,'Z'); s.M=s.rig.matrix_world.copy(); s.Mi=s.M.inverted(); s.Ri=s.Mi.to_3x3(); s.R=s.M.to_3x3()
    def w(s,n): return s.M@s.p.P[n]
    def haut(s,n,x): return s.M@(s.p.P[n]+s.p.D[n]@(Vector(x)-s.p.b[n]['h']))          # Punkt der Ruhelage, am Knochen n mitgefuehrt
    def richt(s,n,v): return s.R@(s.p.D[n]@Vector(v))
def hw(m,q,o,achse,fing,pol,ang=(62,78,48),dau=(24,30,34),each=None):
    m.p.hold(q,m.Mi@Vector(o),m.Ri@Vector(achse),m.Ri@Vector(fing),m.Ri@Vector(pol),ang,dau); m.kurz=getattr(m,'kurz',{}); m.kurz[q]=(m.p.P['hand_'+q]-m.p.wrist_for(q,m.Mi@Vector(o),m.Ri@Vector(achse),m.Ri@Vector(fing))).length
    if each: m.p.curl(q,ang,dau,each=each)
ZEIGE=dict(index=(4,8,6),middle=(52,68,40),ring=(64,80,46),pinky=(68,84,46))
def daumen(p,q,d0):
    """Daumen beim Zeigen an die gekruemmten Finger legen (d0: Daumenwinkel des Griffs, 14 locker .. 52 Zeigehand)"""
    z=min(1.,max(0.,(d0-16)/32.)); z=z*z*(3-2*z)
    if z<=0: return
    g=p.g[q]; D=p.D['hand_'+q]; n=[f'thumb_0{j}_{q}' for j in(1,2,3)]; R0=[(p.tail(k)-p.P[k]).normalized() for k in n]
    for k,a,v in zip(n,R0,((-7,22,21),(8,30,19),(22,15,9))): p.aim(k,a.slerp((D@(g['a']*v[0]+g['f']*v[1]+g['n']*v[2])).normalized(),z,a))
def zeig(m,q,ziel,achse,fing,pol,each=ZEIGE,dau=(52,46,38),spitze='index_03_'):
    """Fingerspitze genau auf ziel (Welt)"""
    p=m.p; A,F,P_=m.Ri@Vector(achse),m.Ri@Vector(fing),m.Ri@Vector(pol); z=m.Mi@Vector(ziel); n=('upperarm_'+q,'lowerarm_'+q); p.ik(*n,z,P_)
    for _ in range(2): p.hand(q,A,F); p.curl(q,(60,75,45),dau,each=each); off=p.tail(spitze+q)-p.P['hand_'+q]; p.ik(*n,z-off,P_)
    p.hand(q,A,F); p.curl(q,(60,75,45),dau,each=each); daumen(p,q,dau[0]); m.fehl=(p.tail(spitze+q)-z).length
def kopfzu(m,ziel,an=1.,neig=0.,mg=70,mn=40,hals=.35):
    """liefert den Restwinkel, den die Augen uebernehmen"""
    p=m.p; d=m.Mi@Vector(ziel)-(p.P['head']+p.D['head']@Vector((0,-.05,.11))); B=p.D[p.b['neck_01']['par']].transposed()@d; y=max(-mg,min(mg,math.degrees(math.atan2(B.x,-B.y)))); s_y=y; y*=an; n=max(-mn,min(mn,math.degrees(math.atan2(-B.z,math.hypot(B.x,B.y)))))*(.5+.5*an); m.aug=(s_y-y)
    for b,f in(('neck_01',hals),('head',1-hals)): p.own[b]=Matrix.Rotation(rad(y*f),3,'Z')@Matrix.Rotation(rad(n*f),3,'X')@Matrix.Rotation(rad(neig*f),3,'Y'); p.upd(b)
def mix3(a,b,q): return Vector(a).lerp(Vector(b),q)
def rot3(a,b,q): a,b=Vector(a).normalized(),Vector(b).normalized(); return a.slerp(b,q,a)
def strahl(o,x,z):
    """Oberflaeche der Ruhelage von vorn: Punkt und Normale"""
    me=o.data; from mathutils.bvhtree import BVHTree; n=len(me.vertices); c=np.empty(n*3,np.float32); (me.attributes['rest'].data.foreach_get('vector',c) if 'rest' in me.attributes else me.vertices.foreach_get('co',c)); b=BVHTree.FromPolygons([Vector(v) for v in c.reshape(-1,3).tolist()],[p.vertices[:] for p in me.polygons]); q=b.ray_cast(Vector((x,-2,z)),Vector((0,1,0))); return q[0],q[1]
def stuetz(t,K,mi):
    """zwischen Griffen weich wechseln: K=[(t,Griff)], Griff=(o,achse,fing,pol,...)"""
    i=max(j for j,h in enumerate(K) if h[0]<=t); j=min(i+1,len(K)-1); q=th(t,K[i][0],K[j][0]) if j>i else 1.; return mi(K[i][1],K[j][1],q)
class Film:
    def __init__(s):
        t0=time.time(); H=held_frei(); s.H=Fig(H.h.rig,H.p); s.held=H; s.m=mara(); s.M_=Fig(s.m.rig,s.m.p); s.R=zelt(); s.S=Segel(); O=bpy.data.objects; print('FIGUREN',round(time.time()-t0),flush=True)
        s.punkte_bau()
        s.li={}; 
        def li(n,art,ort,e,c,weich=.03,schatten=True): l=bpy.data.objects.new(n,bpy.data.lights.new(n,art)); bpy.context.scene.collection.objects.link(l); l.location=ort; l.data.energy=e; l.data.color=hexc(c)[:3]; l.data.use_shadow=schatten; l.data.shadow_maximum_resolution=.002; (setattr(l.data,'shadow_soft_size',weich) if art!='AREA' else setattr(l.data,'size',weich)); s.li[n]=l; return l
        li('lampe','POINT',LAMPE,26,'#ffb468',.02); li('segel','AREA',(0,1.15,2.5),42,'#ff9a50',1.8,False); s.li['segel'].rotation_euler=(rad(-58),0,0); li('mond','AREA',(1.5,-1.2,2.9),9,'#9c8cd8',1.2,False); s.li['mond'].rotation_euler=(rad(-25),rad(38),0)
        s.rol=rolle(0,0,0,(0,0,1)); bm=O['Mara_Haare']; n=len(bm.data.vertices); c=np.empty(n*3,np.float32); bm.data.vertices.foreach_get('co',c); s.hk=c.reshape(-1,3).astype(np.float64); s.ho=bm; s.hw_=np.clip((1.80-s.hk[:,2])/.34,0,1)**1.5; s.dreh_=None
        s.umr=None; s.zipfel()
    def zipfel(s):
        """Hemdsaum unter Maras Guertel ausblendbar"""
        o=bpy.data.objects['Mara_Aermel']
        if 'Zipfel' in o.modifiers: return
        g=o.vertex_groups.new(name='Zipfel'); g.add([v.index for v in o.data.vertices if v.co.z<1.066],1.,'REPLACE'); m=o.modifiers.new('Zipfel','MASK'); m.vertex_group='Zipfel'; m.invert_vertex_group=True; o.modifiers.move(len(o.modifiers)-1,0)
    def punkte_bau(s):
        O=bpy.data.objects; k_,c_=O['Kopf'],O['Koerper']; P=s.P={}
        for n,o,x,z,b in(('stirn',k_,-.006,1.812,'head'),('stirn2',k_,.030,1.812,'head'),('auge0',k_,.044,1.801,'head'),('auge1',k_,.010,1.768,'head'),('auge2',k_,.047,1.740,'head'),('wange',k_,.064,1.718,'head'),('n0',c_,.125,1.429,'spine_03'),('n1',c_,.03,1.335,'spine_03'),('n2',c_,-.095,1.206,'spine_02'),('k3',c_,.030,1.198,'spine_02'),('k4',c_,-.136,1.276,'spine_02'),('k5',c_,-.130,1.341,'spine_03')): a,nn=strahl(o,x,z); P[n]=(b,a,nn); print('P',n,a,nn,flush=True) if a is None else 0
        print('PUNKTE',{k:tuple(round(q,3) for q in v[1]) for k,v in P.items() if v[1]},flush=True)
        from mathutils.bvhtree import BVHTree; me=k_.data; c=np.empty(len(me.vertices)*3,np.float32); (me.attributes['rest'].data.foreach_get('vector',c) if 'rest' in me.attributes else me.vertices.foreach_get('co',c)); b_=BVHTree.FromPolygons([Vector(v) for v in c.reshape(-1,3).tolist()],[q.vertices[:] for q in me.polygons]); h_=b_.ray_cast(Vector((1,-.066,1.694)),Vector((-1,0,0))); P['wangs']=('head',h_[0]+Vector((.040,.050,-.012)),h_[1]); print('WANGS',h_[0],h_[1],flush=True)
    # ---- Umrisse fuer das Schattenspiel
    def netze(s,namen,ziel=2600):
        import schattig; R=[]
        for o in list(bpy.data.objects):
            if o.type!='MESH' or not any(o.name.startswith(x) for x in namen) or o.name.startswith('Schatten_'): continue
            q=schattig.doppel(o,ziel if 'Haare' not in o.name else 10**9,0.); v=o.visible_shadow; q.visible_shadow=False; o.visible_shadow=True; q.hide_render=True; q.name='Umriss_'+o.name; q.data.calc_loop_triangles(); F=np.empty(len(q.data.loop_triangles)*3,np.int32); q.data.loop_triangles.foreach_get('vertices',F); R.append((q,F.reshape(-1,3)))
        print('UMRISS',namen,len(R),sum(len(f) for _,f in R),flush=True); return R
    def punkte(s,R):
        dg=bpy.context.evaluated_depsgraph_get(); out=[]
        for q,F in R:
            e=q.evaluated_get(dg); me=e.data; n=len(me.vertices); c=np.empty(n*3,np.float32); me.vertices.foreach_get('co',c); M=np.array(e.matrix_world); c=c.reshape(-1,3)@M[:3,:3].T+M[:3,3]
            if F.max()>=n: F=np.array([t.vertices[:] for t in (me.calc_loop_triangles() or me.loop_triangles)]) 
            out.append((c,F))
        return out
    # ---- Ablauf
    def setze(s,T):
        t=st(T); s.t=t; s.kam=stell_kamera(t); s.licht(t); s.held_rumpf(t); s.mara_(t); s.held_arme(t); s.held_gesicht(t); s.mara_gesicht(t); bpy.context.view_layer.update(); s.schatten(t); s.dinge(t)
    def licht(s,t):
        f=1+rund(lambda u: .045*math.sin(u*11.3)+.035*math.sin(u*23.1+1)+.03*math.sin(u*37.))(t); fl=0
        for a,d,k in((1.72,.30,.75),(28.25,.34,.85),(37.55,.22,.45),(41.3,.25,.5)): u=abs(t-a)/d; fl=max(fl,k*max(0,1-u*u))        # die Flamme duckt sich
        s.fl=f*(1-fl); s.duck=fl; s.li['lampe'].data.energy=36*s.fl; s.li['segel'].data.energy=42*s.fl*(1-.35*an_aus(t,38,42,46,49)); w=rund(lambda u: math.sin(u*7.)*.5+math.sin(u*12.7)*.3)(t); F=s.R['flamme']; F.location=s.R['docht']; F.scale=(1-.3*fl,1-.3*fl,(1+.14*w)*(1-.62*fl)); F.rotation_euler=(.10*w,.12*rund(lambda u: math.sin(u*5.1))(t)+.5*fl,0); s.li['lampe'].location=LAMPE+Vector((-.03+.006*w,-.30,.36+.008*w))
    def held_rumpf(s,t):
        m=s.H; p=m.p; p.reset(); at=rund(lambda u: math.sin(u*1.45))(t); zuck=nach(t,.32,.55)*th(t,.30,.36)+.6*nach(t,7.75,.5)*th(t,7.72,7.80); weg_=an_aus(t,30.9,32.0,35.6,37.0); vor=an_aus(t,59.9,61.2,62.6,DAUER); gr_=an_aus(t,46.9,47.7,50.9,52.2)+.15*an_aus(t,51.2,52.4,59.6,61.0); m.stelle((.345,.13,-.548),-36)
        p.rot('pelvis',X,-7); p.rot('spine_01',X,8+2*weg_+5*vor-2*zuck); p.rot('spine_02',X,6+.9*at+4*vor-2*zuck); p.rot('spine_03',X,2+.9*at+4*vor); p.rot('pelvis',X,6*gr_); p.rot('spine_01',X,5*gr_); p.rot('spine_02',X,5*gr_); p.rot('spine_02',Z,-9*gr_); p.rot('spine_03',Z,-3*weg_-11*gr_)
        for q,s_ in(('l',1),('r',-1)): p.rot('clavicle_'+q,Y,s_*(-1.5*at-2)); p.foot(q,V(s_*.20,-.40+(.05 if q=='r' else 0),.628),(s_*.45,-1,.5),0,s_*16)
        g=s.M_.M@Vector((0,-.05,1.78)) if hasattr(s.M_,'Mi') else Vector((-.3,0,1.25)); segel=Vector((-.95,1.5,2.0)); runter=Vector((.10,-1.1,.55)); z=mix3(g,runter,weg_*(1-th(t,32.9,33.9))); z=mix3(z,segel,.55*an_aus(t,33.0,34.0,35.0,35.8)+.75*an_aus(t,36.6,37.4,41.5,46.5)); z=mix3(z,g+Vector((0,0,.05)),0); kopfzu(m,z,an=.60,neig=-4*math.sin(t*.35)*(t<62)+3*an_aus(t,52.4,53.2,59,60)); p.rot('head',X,-(-11*zuck)*-1+9*vor)
        p.apply(); m.rig.matrix_world=m.M; s.held.h.M=m.M.copy()
    def pkt(s,n,ab=.0045): b,a,nn=s.P[n]; return s.H.haut(b,a)+s.H.richt(b,nn)*ab
    def nor(s,n): b,a,nn=s.P[n]; return s.H.richt(b,nn).normalized()
    def mara_(s,t):
        m=s.M_; p=m.p; p.reset(); at=rund(lambda u: math.sin(u*1.7+.6))(t); lach=an_aus(t,14.2,14.6,15.3,15.9); zur=an_aus(t,46.9,47.5,51.2,52.3); drehn=an_aus(t,38.6,41.0,45.9,47.1); vor=.72*an_aus(t,6.5,7.6,10.0,11.2)+.85*an_aus(t,14.3,15.3,19.6,21.0)+.10*an_aus(t,28.4,29.4,30.6,31.4)+.35*an_aus(t,33.4,35,37.6,38.8)+.10*an_aus(t,51.6,52.5,59.2,60.3); ho=.02*an_aus(t,0,.01,2.2,3)
        m.stelle((-.315-.025*zur,.085+.03*zur,-.512-.02*zur),36); p.rot('pelvis',X,-4-7*zur+11*vor); p.rot('spine_01',X,5+6*vor-5*zur); p.rot('spine_02',X,4+1.1*at+6*vor-4*zur+3*lach*math.sin(t*19)*.5); p.rot('spine_03',X,1+1.1*at+3*vor-3*zur); p.rot('spine_02',Z,18*drehn+7*vor); p.rot('spine_03',Z,16*drehn+9*vor)
        for q,s_ in(('l',1),('r',-1)): p.rot('clavicle_'+q,Y,s_*(-1.4*at-2.5*lach*(1+math.sin(t*19))-4*zur)); p.foot(q,V(s_*.115,.43+.03*s_,.512+.03*zur+.085),(s_*.16,-1,-.9),-62,s_*4)
        ha=s.H; aug=ha.M@(ha.p.P['head']+ha.p.D['head']@Vector((0,-.10,.02))); stirn=s.pkt('stirn'); ziel=mix3(aug,stirn,.6*(t<2.2)+.6*th(t,62.2,63)); brust=s.pkt('n1'); ziel=mix3(ziel,brust,.75*an_aus(t,7.2,8.0,9.3,9.9)); ziel=mix3(ziel,s.pkt('k4'),.75*an_aus(t,15.5,16.1,17.6,18.3)); ziel=mix3(ziel,s.pkt('auge1'),.5*an_aus(t,33.8,34.8,37.4,38.2)); handh=Vector((.02,-.42,1.0)); ziel=mix3(ziel,handh,.45*an_aus(t,21.8,22.8,26.8,27.8)); monster=Vector((-1.35,1.45,2.35)); ziel=mix3(ziel,monster,drehn)
        kopfzu(m,ziel,an=.60+.40*drehn,neig=7*math.sin(t*.55)*(1-drehn)*(1-th(t,61.5,DAUER))*th(t,1,3)+9*an_aus(t,18,18.8,20,21)+8*an_aus(t,28.5,29.2,30.6,31.5),mg=78); p.rot('head',X,-7*lach+5*lach*math.sin(t*19)*.4)
        # rechte Hand: zeigt, beruehrt, faehrt Narben nach
        R=m.R; auf=Vector((0,0,1)); zu=(aug-m.w('upperarm_r')).normalized(); pol=Vector((-.35,-.75,-.9)); sch=Vector((-.06,-.34,.93))+Vector((.006*ruhe(t,11),.006*ruhe(t,12),.008*ruhe(t,13))); locker=dict(index=(24,30,18),middle=(32,40,24),ring=(38,46,28),pinky=(42,48,30)); zb=Vector((.80,.30,.10)); G={}
        def gz(ziel,f=(.86,.30,.20),a=(-.30,.62,.66),e=ZEIGE,d=(52,46,38)): return (Vector(ziel),Vector(a),Vector(f),pol,e,d)
        halt=gz(sch,(.62,.42,.66),(-.55,-.35,.70),locker,(14,16,14)); pu=lambda n,ab=.0045: s.pkt(n,ab); ab_=.055
        tip=pu('stirn',.0040-.002*an_aus(t,.1,.3,.5,.9)); na=lambda u: (pu('n0').lerp(pu('n1'),u*2) if u<.5 else pu('n1').lerp(pu('n2'),u*2-1)); spur=na(th(t,8.0,9.7)*.96); e0,e1,e2=pu('auge0',.003),pu('auge1',.022),pu('auge2',.003); v=.5*th(t,35.55,36.05)+.5*th(t,36.0,36.5); ag=(e0.lerp(e1,v*2) if v<.5 else e1.lerp(e2,v*2-1))
        flach=dict(index=(10,12,8),middle=(8,12,8),ring=(10,14,8),pinky=(14,16,10)); K=[(-9,gz(tip)),(2.0,gz(tip)),(2.9,halt),(6.9,halt),(7.7,gz(spur,(.92,.30,-.02))),(9.9,gz(spur,(.92,.30,-.16))),(10.9,halt),(15.0,halt),(15.55,gz(pu('k3'),(.90,.28,-.28))),(15.95,gz(pu('k3'),(.90,.28,-.28))),(16.12,gz((pu('k3',ab_)+pu('k4',ab_))/2,(.90,.28,-.24))),(16.32,gz(pu('k4'),(.92,.28,-.14))),(16.62,gz(pu('k4'),(.92,.28,-.14))),(16.80,gz((pu('k4',ab_)+pu('k5',ab_))/2,(.92,.28,-.08))),(17.02,gz(pu('k5'),(.93,.28,.0))),(18.0,gz(pu('k5'),(.93,.28,.0))),(19.6,gz(pu('k5',.02),(.93,.28,.05))),(20.7,halt),(28.0,halt),(28.9,gz(pu('auge0',.075),(.80,.34,.20))),(30.6,gz(pu('auge0',.085),(.80,.34,.20))),(31.5,halt),(33.3,halt),(34.5,gz(ag,(.90,.34,.14))),(35.6,gz(ag,(.90,.34,.10))),(36.5,gz(ag,(.88,.34,.30))),(38.0,gz(ag,(.88,.34,.30))),(38.8,gz(pu('auge2',.022),(.88,.34,.30))),(41.4,gz(pu('auge2',.07),(.80,.36,.34))),(43.0,'seh'),(46.6,'seh'),(47.45,'rueck'),(50.9,'rueck'),(52.2,'wange'),(59.9,'wange'),(61.2,gz(pu('stirn',.16),(.70,.36,.50))),(62.9,gz(pu('stirn',.03),(.80,.34,.24))),(DAUER-.05,gz(tip)),(DAUER+9,gz(tip))]
        seh=(Vector((.05,-.28,1.28))+Vector((.006*math.sin(t*9),0,.006*math.sin(t*8)))*th(t,43,44),Vector((-.62,-.70,.30)),Vector((-.05,-.12,1.)),Vector((-.2,-.5,-1)),dict(index=(16,18,10),middle=(14,18,10),ring=(18,20,12),pinky=(22,22,14)),(6,8,6)); rue=(Vector((-.035,-.33,1.09)),Vector((-.55,-.40,.75)),Vector((.45,.15,.85)),Vector((-.3,-.6,-1)),dict(index=(30,36,20),middle=(34,40,24),ring=(38,44,26),pinky=(40,46,28)),(16,18,14))
        hv=lambda *v: s.H.richt('head',v).normalized(); wan=(s.pkt('wangs',0.),hv(.0,-.72,.69),hv(.10,.69,.72),Vector((-.2,-.6,-1)),dict(index=(2,5,4),middle=(3,6,4),ring=(4,7,5),pinky=(5,8,6)),(2,6,5)); W={'seh':seh,'rueck':rue,'wange':wan}
        i=max(j for j,h in enumerate(K) if h[0]<=t); j=min(i+1,len(K)-1); q=th(t,K[i][0],K[j][0]) if j>i else 1.; A,B=K[i][1],K[j][1]; s.griffart=A if isinstance(A,str) else '-'
        def setz(g):
            if isinstance(g,str): o,a,f,po,e,d=W[g]; hw(m,'r',o,a,f,po,(40,50,30),d,each=e)
            else: o,a,f,po,e,d=g; zeig(m,'r',o,a,f,po,e,d)
            return p.P['hand_r'].copy(),a,f,po,e,d
        if isinstance(A,str) or isinstance(B,str):                  # Handgelenk und Richtung zwischen zwei verschiedenen Griffen mischen
            a,b=setz(A),setz(B); w=a[0].lerp(b[0],q)+m.Ri@(Vector((-.035,-.07,-.12)) if B=='wange' else Vector((-.03,-.05,.03)))*math.sin(math.pi*q)*(A!=B); ax,f_=rot3(a[1],b[1],q),rot3(a[2],b[2],q); po=mix3(a[3],b[3],q); e={k:mix(a[4][k],b[4][k],q) for k in a[4]}; d=mix(a[5],b[5],q); p.ik('upperarm_r','lowerarm_r',w,m.Ri@po); p.hand('r',m.Ri@ax,m.Ri@f_); p.curl('r',(40,50,30),d,each=e,spread=6*((A=='wange')*(1-q)+(B=='wange')*q)); daumen(p,'r',d[0])
        else: setz((A[0].lerp(B[0],q),rot3(A[1],B[1],q),rot3(A[2],B[2],q),A[3],{k:mix(A[4][k],B[4][k],q) for k in A[4]},mix(A[5],B[5],q)))
        # linke Hand haelt die Verbandsrolle im Schoss
        lo=m.M@Vector((.10+.01*at*.3,-.255,1.10)); la=m.R@Vector((.15,-.25,.95)); hw(m,'l',lo,la,m.R@Vector((-.75,-.55,.05)),m.R@Vector((.9,.3,-.6)),(50,62,38),(26,30,26)); m.p.apply(); m.rig.matrix_world=m.M; RM=(Vector((0,0,1)).rotation_difference(la)).to_matrix().to_4x4(); RM.translation=lo; s.rol.matrix_world=RM
        # Haare schwingen dem Kopf nach
        D=np.array(p.D['head']); s.dh=D; jet=T=None
    def held_arme(s,t):
        m=s.H; p=m.p; M=s.M_; knie_l=m.M@(p.P['calf_l'].lerp(p.P['thigh_l'],.22)); knie_r=m.M@(p.P['calf_r'].lerp(p.P['thigh_r'],.25)); R=m.R; f=R@Vector((0,-1,0)); seit=R@Vector((1,0,0)); faust=an_aus(t,31,31.8,34.5,36)
        offen=((10,14,10),(6,8,8)); ob=lambda k,s_: (k+Vector((0,0,.078+.036))-f*.0,-s_*seit*.75+f*.35*0+Vector((0,0,.0))+f*.25,f*.85+Vector((0,0,-.42))+s_*seit*.10,s_*seit*.9-f*.2+Vector((0,0,-.3)),(26,32,20),(10,12,10))
        r=ob(knie_r,-1); hw(m,'r',*r[:4],tuple(mix(r[4],(66,80,50),faust)),tuple(mix(r[5],(30,34,36),faust)))
        l=ob(knie_l,1); hoch=an_aus(t,20.5,21.7,27.4,28.6); pa=(Vector((.145,-.40,1.02+.012*math.sin(t*1.3))),Vector((.55,-.80,.10)),Vector((-.93,-.28,.20)),Vector((.3,-.6,-1.)),(8+14*th(t,27.,27.6),12+16*th(t,27.,27.6),8),(4,6,4)); pa=(Vector((.155,-.42,1.00+.010*math.sin(t*1.3))),Vector((-.02,-.83,-.56)),Vector((-.985,-.08,.14)),pa[3],pa[4],pa[5])
        hm_=M.w('hand_r'); el=M.w('lowerarm_r'); ua=(hm_-el).normalized(); gr=an_aus(t,47.35,47.8,59.4,60.1); o=hm_-ua*(.040+.030*th(t,51,52.2)); gf=(o,ua*1.,Vector((-.35,-.90,.20)),Vector((.5,.1,-1)),(54,62,36),(30,30,26))
        g=l
        for q,z in((hoch,pa),(gr,gf)):
            if q>0: g=(mix3(g[0],z[0],q)+Vector((0,-.05,.05))*math.sin(math.pi*q),rot3(g[1],z[1],q),rot3(g[2],z[2],q),mix3(g[3],z[3],q),tuple(mix(tuple(g[4]),z[4],q)),tuple(mix(tuple(g[5]),z[5],q)))
        hw(m,'l',*g); p.apply(); m.rig.matrix_world=m.M
    def held_gesicht(s,t):
        of,br=mund('H',t); sanft=an_aus(t,51.8,52.8,DAUER-1.5,DAUER)+.5*an_aus(t,21,22,27,28.3); weh=an_aus(t,31,32,37.5,38.5); zuck=nach(t,.32,.45)*(t>.30); zu=max(lid(t,(2.7,6.8,10.4,14.2,20.9,25.9,29.8,32.6,33.05,37.9,42.0,46.8,50.6,56.0,58.6)),.55*zuck); streich=an_aus(t,35.5,35.9,37.2,37.7); palme=th(t,51.7,52.2)*(1-th(t,60.,60.6)); schl=an_aus(t,59.7,60.5,62.7,63.3); au_=max(-.030,min(.030,s.H.aug*.00082)); b_=(round(au_+.004*ruhe(t*1.6,21)+.012*weh*(1-th(t,32.8,33.6)),3),round(-.006*weh*(1-th(t,32.8,33.6)),3)); ol=max(.03,min(1-zu,1-.25*streich,1-.22*palme,1-.97*schl)); or_=max(.03,min(1-zu-.15*sanft,1-.97*schl))
        P=np.array([(-.050,.149),(-.026,.1510),(0,.1498),(.026,.1510),(.050,.149)]); P[:,0]*=br; P[[0,-1],1]+=.005*sanft-.003*weh; bl=max(0.,min(1,(t-47.9)/2.2))
        if bl>0 and t<DAUER-.9:
            a_=1-th(t,61.8,62.6)
            def blut(F):
                W=GZ.weich([(.146,.398),(.132,.360),(.136,.315),(.122,.258),(.120,.225)],48); m_=max(4,int(48*bl)); w_=[.0085*(1-.30*i/48)*(1+.18*math.sin(i*.55))+(.0050*math.exp(-((i-m_+5)/3.6)**2)) for i in range(m_)]; F.strich(W[:m_],[q*1.45 for q in w_],'#3a0610',.9*a_); F.strich(W[:m_],w_,'#c9141f',a_); F.strich([(p[0]-.0025,p[1]) for p in W[:m_]],[q*.28 for q in w_],'#ff7a63',.8*a_)
            NA.EXTRA[:]=[blut]
        else: NA.EXTRA[:]=[]
        k=dict(o=(round(ol,2),round(or_,2)),runter=round(.10+.25*zuck-.45*sanft-.35*weh,2),brauehoch=round(.10+.35*weh+.3*sanft,2),hoch=round(.35*sanft,2),blick=b_,mundart=dict(P=tuple(map(tuple,P.round(4))),offen=round(of*.95,3) if of>.004 else 0,rund=.62,zahn=.35)); q=repr(sorted(k.items()))+f'{round(bl,2)}'
        if q!=getattr(s,'hg_',None): s.hg_=q; NA.gesicht(s.held.wahl['g'],luecke=False,**k)
    def mara_gesicht(s,t):
        of,br=mund('M',t); frech=1-th(t,2.3,3.2)+an_aus(t,7.0,7.8,10.2,11.)+an_aus(t,15.5,16.2,20,21)+th(t,DAUER-1.3,DAUER); frech=min(1,frech); lach=an_aus(t,14.2,14.6,15.2,15.6); stau=an_aus(t,11.4,12.2,13.8,14.3)+.6*an_aus(t,21.8,23,27,28); angst=an_aus(t,38.0,39.4,51.6,53.5); wein=an_aus(t,48.,50.5,61.5,62.9); tod=an_aus(t,37.7,38.5,61,62.8); sanft=an_aus(t,55.5,56.6,62.4,63.3)
        zu=max(lid(t,(1.35,4.4,6.1,9.9,12.9,18.3,20.9,24.3,27.3,30.5,33.4,38.1,46.3,49.3,51.2,55.9,58.9,61.6)),.9*lach); auf=.94+.10*stau+.12*angst*(1-th(t,50,52))-.10*frech-.14*wein*(1-angst)-.06*sanft; of=max(of,.040*lach,.016*stau,.020*angst*(1-th(t,46,47))*th(t,40,41.5)); br*=1+.12*lach+.06*frech
        P=np.array([(-.040,.1490),(-.020,.1525),(0,.1508),(.020,.1525),(.040,.1490)]); P[:,0]*=br*(1+.10*frech+.15*lach); e=.0075*frech+.010*lach-.0055*tod; P[[0,-1],1]+=e; P[[1,3],1]+=e*.25; zi=.0016*math.sin(t*21)*wein; P[[0,-1],1]+=zi
        ex=[]; L1=max(0.,min(1,(t-48.6)/2.0)); L2=max(0.,min(1,(t-55.7)/2.2)); nass=an_aus(t,45.5,48,62.0,62.9)
        if nass>.02:
            def traene(F):
                for a_ in(1,-1): F.strich(GZ.weich([(a_*.085,.376),(a_*.145,.364),(a_*.205,.380)],24),GZ.anschwell(24,.3,.3,.0090),'#e6f5ff',.9*nass)
                for a_,L_ in((-1,L1),(1,L2)):
                    if L_>0 and nass>.5:
                        W=GZ.weich([(a_*.140,.362),(a_*.146,.315),(a_*.138,.262),(a_*.120,.205),(a_*.100,.160)],60); n_=max(4,int(60*L_)); F.strich(W[:n_],[.0048*(1-.45*i/n_)+.0046*math.exp(-((i-n_+4)/3.)**2) for i in range(n_)],'#d6ecfc',.95*nass)
            ex=[traene]
        au_=max(-.030,min(.030,s.M_.aug*.00082)); bl=(round(au_+.0035*ruhe(t*1.7,31),3),round(.010*(t<2.2)*(1-th(t,1.8,2.2))+.010*th(t,62.3,63.2)-.008*an_aus(t,7.6,8.1,9.4,9.9)-.008*an_aus(t,15.6,16.2,17.6,18.2),3))
        s.m.gesicht(o=round(max(.04,(1-zu)*auf),2),brauehoch=round(.30+.35*stau+.55*angst+.25*frech+.3*sanft-.1*lach,2),runter=round(-.25-.35*tod-.25*sanft+.10*frech,2),hoch=round(.45*lach+.20*frech+.1*sanft,2),blick=bl,mundart=dict(P=tuple(map(tuple,P.round(4))),offen=round(of*1.05,3) if of>.004 else 0,rund=.62,zahn=.42),**({'extra':ex} if ex else {}))
    def gelenke(s):
        m=s.M_; p=m.p; W=lambda v: NS.wurf(np.array(m.M@v),np.array(LAMPE),RY); ko=p.P['head']+p.D['head']@Vector((0,-.01,.10)); F=[(W(p.P[f'{n}_02_r']),W(p.tail(f'{n}_03_r'))) for n in('thumb','index','middle','ring','pinky')]; k=(RY-LAMPE.y)/((m.M@ko).y-LAMPE.y); return dict(kopf=W(ko),r=.112*k,schulter_r=W(p.P['upperarm_r']),schulter_l=W(p.P['upperarm_l']),ell_r=W(p.P['lowerarm_r']),hand_r=W(p.P['hand_r']),finger_r=F,becken=W(p.P['pelvis']))
    def schatten(s,t):
        L=np.array(LAMPE); 
        if s.umr is None: s.umr=(s.netze(('Koerper','Kopf','Haare','Bart','Ohren','Hose','Stiefel')),s.netze(('Mara_',))); bpy.context.view_layer.update()
        H=NS.umriss(s.punkte(s.umr[0]),L,RY); fr_=an_aus(t,41.6,42.6,46.2,47.2); Q_=s.punkte(s.umr[1])
        if fr_>0:                                                   # das Ungeheuer bekommt einen eigenen Arm: Maras echter Arm verschwindet von den Fingern her aus dem Schatten
            p_=s.M_.p; A_=[np.array(s.M_.M@v) for v in(p_.P['upperarm_r'],p_.P['lowerarm_r'],p_.P['hand_r'],p_.tail('middle_03_r'))]; l_=np.r_[0,np.cumsum([np.linalg.norm(A_[i+1]-A_[i]) for i in range(3)])]; gr_=l_[-1]*(1-.80*fr_); N_=[]
            for (P_,F_),(o_,_) in zip(Q_,s.umr[1]):
                if 'Haare' not in o_.name:
                    c_=P_[F_].mean(1); w_=np.zeros(len(c_),bool)
                    for i in range(3): a_,d_=A_[i],A_[i+1]-A_[i]; u_=np.clip(((c_-a_)@d_)/(d_@d_),0,1.25 if i==2 else 1); w_|=(np.linalg.norm(c_-a_-u_[:,None]*d_,axis=1)<(.105 if i==0 else .09))&(l_[i]+u_*(l_[i+1]-l_[i])>gr_)
                    F_=F_[~w_]
                N_.append((P_,F_))
            Q_=N_
        M=NS.umriss(Q_,L,RY); J=s.gelenke(); Ls=[]; bl=0; B=None
        gh=an_aus(t,28.15,28.75,41.25,42.35)
        if gh>0: Mg=s.greif(s.punkte(s.umr[1]),J,L,t)
        # Ungeheuer
        K=float(s.kurve_m(t)[0]); horn=float(s.kurve_h(t)[0]); mo=mund('M',t)[0]*an_aus(t,42.5,43.3,46,47)/.05; M,au=NS.ungeheuer(M,J,K,horn,t,min(1,mo)+.25*an_aus(t,41.5,42.3,46.,47.5),None,fr_)
        if gh>0: M=NS.morph(M,Mg,gh); au=None if gh>.4 else au
        k1=an_aus(t,2.75,3.45,6.55,7.15)
        if k1>0: hi,mi,vo,fr,bl=NS.sturm(t-3.0); V_=np.maximum(vo,fr); Ls+=[(hi,(.66,.60,.66),.8*k1),(mi,(.36,.30,.42),k1)]; H=NS.morph(H,V_,k1); B=NS.blitz(NS.leer(),t) if bl>.03 else None
        k2=an_aus(t,10.25,11.0,14.35,15.1)
        if k2>0:
            T_,R_,ma=NS.maul(t-10.6); H=NS.morph(H,T_,k2); Ls.append((R_,(.85,.20,.12),.85*k2)); q=(t-13.15)/1.25
            if q>0: a,b=[NS.wurf(np.array(s.pkt(n)),L,RY) for n in('n0','n2')]; N=NS.naht(NS.leer(),b,a,q); nk=min(1,q*3)*(1-th(t,15.2,15.8))
        k3=an_aus(t,21.3,21.9,28.0,28.35)
        if k3>0: s.leute(H,M,t,k3)
        Ls+=[(M,NS.DUNKEL,1),(H,NS.DUNKEL,1)]
        if k2>0 and t<12.98: Ls.append((ma,NS.DUNKEL,k2))
        if (k2>0 or 14<t<15.9) and t>13.15: a,b=[NS.wurf(np.array(s.pkt(n)),L,RY) for n in('n0','n2')]; Ls.append((NS.naht(NS.leer(),b,a,(t-13.15)/1.25),(1.35,1.1,.75),1-th(t,15.1,15.8)))
        if au is not None: Ls.append((au,(1.9,1.0,.45),1.))
        T=NS.licht(Ls); 
        if B is not None: bw=min(1.,bl*2.5); T=T*(1-(B/255.*bw)[...,None])+np.float32((6.,15.,24.))*(B/255.*bw)[...,None]
        s.T_=T.astype(np.float32)*(1+.55*bl); s.S.setze(t if t<DAUER-1.2 else t,s.T_,.98*s.fl)
        if t>DAUER-1.2: a=segelform(s.S.U,s.S.V,t); b=segelform(s.S.U,s.S.V,t-DAUER); q=th(t,DAUER-1.2,DAUER); netz(s.S.o,np.stack([a[i]*(1-q)+b[i]*q for i in range(3)],1))
    def greif(s,Q,J,L,t):
        """Maras Schatten ohne ihren echten Arm, etwas zurueckgelehnt; dafuer greift eine zu lange Hand nach dem Schattengesicht"""
        p=s.M_.p; A=[np.array(s.M_.M@v) for v in(p.P['upperarm_r'],p.P['lowerarm_r'],p.P['hand_r'],p.tail('middle_03_r'))]; N_=[]
        for (P,F),(o,_) in zip(Q,s.umr[1]):
            if 'Haare' not in o.name:
                c=P[F].mean(1); w=np.zeros(len(c),bool)
                for i in range(3): a,d=A[i],A[i+1]-A[i]; u=((c-a)@d)/(d@d); uc=np.clip(u,0,1.25 if i==2 else 1); w|=(np.linalg.norm(c-a-uc[:,None]*d,axis=1)<(.115 if i==0 else .09))&((i>0)|(u>.25))
                F=F[~w]
            N_.append((P,F))
        import cv2; du=-.30*(1-th(t,39.3,41.2)); f=lambda q: np.array((q[0]+du,q[1])); M=NS.umriss(N_,L,RY); M=cv2.warpAffine(M,np.float32([[1,0,du*NS.PX],[0,1,0]]),(NS.BW,NS.BH)); J={k:(v if k in('r','finger_r') else f(v)) for k,v in J.items()}
        K=float(s.kurve_m(t)[0]); M,_=NS.ungeheuer(M,J,K,0.,t,0.,None,0.,arm=False)
        ge=NS.wurf(np.array(s.H.haut('head',(0,-.15,1.79))),L,RY); ge[0]=min(ge[0],.44); nah=float(s.kurve_g(t)[0]); return NS.greifhand(M,J['kopf']+np.array((-.10,-.62)),ge,nah,t,J['r'])
    kurve_g=staticmethod(Kurve([(28,0.),(29,.25),(31,.45),(34,.62),(35.2,.75),(37.5,.95),(39,1.),(41.2,.9),(43,.9)]))
    kurve_m=staticmethod(Kurve([(0,0.),(6.8,.0),(7.8,.06),(15,.08),(17,.10),(27.9,.12),(28.5,.24),(31,.30),(34.5,.42),(37.6,.55),(40.,.80),(42.2,1.),(54.8,1.),(56.6,.72),(58.3,.24),(59.6,.0),(DAUER,.0)]))
    kurve_h=staticmethod(Kurve([(0,.34),(1.55,.34),(1.9,.0),(56,0.),(57.5,.34),(DAUER,.34)]))
    def leute(s,H,M,t,k):
        """kleine Menschen laufen ueber seine Hand den Arm hinauf"""
        p=s.H.p; W=lambda v: NS.wurf(np.array(s.H.M@v),np.array(LAMPE),RY); a=W(p.tail('middle_03_l')); b=W(p.P['hand_l']); c=W(p.P['lowerarm_l']); d=W(p.P['upperarm_l']); oben=np.argmax(H>127,0); da=(H>127).any(0)
        for i in range(8):
            g=.37*(.62 if i==2 else .92+.1*math.sin(i*2.1)); u=a[0]-1.55+.34*(t-21.5)-i*.30+.9; u=a[0]-.25-i*.33+.36*(t-22.0)
            if u<NS.U0+.1 or u>max(c[0],d[0])+.12: continue
            sp=[int((x-NS.U0)*NS.PX) for x in np.linspace(u-.05,u+.05,5)]; zz=[NS.Z1-oben[x]/NS.PX for x in sp if 0<=x<NS.BW and da[x]]
            if u<a[0]-.04 or not zz: z=a[1]+.02-.0*(a[0]-u)
            else: z=float(np.median(zz))-.012
            if u<a[0]-.04: q=min(1,(a[0]-u)/.5); z=a[1]+.03-.16*q
            NS.mensch(H,u,z,g*min(1,k*1.2),t*6.2+i*1.3,1,[0,1,0,2,4,3,0,1][i])
        # Steg aus Licht: ein Seil fuehrt von links zur Hand
        x=np.linspace(0,1,24); P=np.stack([a[0]-x*2.6,a[1]+.03-.16*np.minimum(1,x*2.6/.5)-.0*x],1); NS.zug(H,P,[.014,.012],int(255*k),40)
    def haartafel(s):
        R=[]
        for k in range(int(DAUER*30)+2): t=min(k/30.,DAUER); s.held_rumpf(t); s.mara_(t); R.append(np.array(s.dh))
        np.save(WD+'/n_haare.npy',np.array(R)); s.DT=np.array(R); return len(R)
    def dinge(s,t):
        s.zipfel(); m_=bpy.data.objects['Mara_Aermel'].modifiers['Zipfel']; m_.show_render=m_.show_viewport=t>28.2
        for i,e in enumerate(s.R['haeng']): e.rotation_euler=(.05*rund(lambda u: math.sin(u*1.3+i*1.7))(t),.06*rund(lambda u: math.sin(u*1.05+i))(t),0)
        # Haare
        D=s.dh; n=np.array(s.m.rig.data.bones['head'].head_local); 
        if not hasattr(s,'DT'): s.DT=np.load(WD+'/n_haare.npy') if os.path.exists(WD+'/n_haare.npy') else None
        if s.DT is None: E=D.copy()
        else: u_=np.arange(1,22)/30.; z_=((t-u_)%DAUER)*30; j_=np.minimum(z_.astype(int),len(s.DT)-2); f_=(z_-j_)[:,None,None]; Q=s.DT[j_]*(1-f_)+s.DT[j_+1]*f_; w_=np.exp(-9.*u_); E=(D*.5+(Q*w_[:,None,None]).sum(0))/(.5+w_.sum())          # Nachlauf aus der festen Tafel: jedes Bild ist fuer sich rechenbar
        u,_,v=np.linalg.svd(E); E=u@v; X_=s.hk-n; Y_=X_@(D.T@E).T; c=s.hk+(Y_-X_)*(s.hw_*.55)[:,None]; c[:,0]+=s.hw_*.006*ruhe(t,41); c[:,1]+=s.hw_*.006*ruhe(t,42); s.ho.data.vertices.foreach_set('co',c.astype(np.float32).ravel()); s.ho.data.update()
FA={'NSegel':(.85,.6,.35),'Koerper':(.85,.6,.45),'Kopf':(.85,.6,.45),'Haare':(.1,.1,.12),'Bart':(.1,.1,.12),'Hose':(.3,.28,.32),'Mara_Haut':(.95,.78,.66),'Mara_Kopf':(.95,.78,.66),'Mara_Haare':(.35,.2,.3),'Mara_Weste':(.2,.5,.5),'Mara_Aermel':(.9,.85,.75),'NTeppich':(.5,.2,.2),'NKiste':(.6,.42,.3)}
def grob(ts,ziel,res=(216,384),s=None):
    """Workbench mit dem Schattenbild auf dem Segel"""
    s=s or Film(); sc=render_setup(res,1); sc.render.engine='BLENDER_WORKBENCH'; sc.render.image_settings.file_format='JPEG'; sc.render.film_transparent=False; sh=sc.display.shading; sh.light='STUDIO'; sh.color_type='OBJECT'; sh.show_object_outline=True; sh.show_cavity=False; sc.display.render_aa='FXAA'; sc.world.color=(.32,.36,.5); sh.background_type='WORLD'; sc.use_nodes=False; import cv2; t0=time.time(); R=[]; print('GEBAUT',flush=True); s.S.o.hide_render=True
    for T in ts:
        s.setze(T); cam=sc.camera
        for q in bpy.data.objects:
            if q.name.startswith(('Schatten_','Umriss_')): q.hide_render=True
        for q in sc.objects:
            if q.type!='MESH': continue
            for k,v in FA.items():
                if q.name.startswith(k): q.color=(*v,1)
            for mm_ in q.modifiers:
                if mm_.name=='Kontur': mm_.show_render=mm_.show_viewport=False
        f=f'/dev/shm/ng{T:.3f}_{os.getpid()}.png'; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; sc.render.film_transparent=True; sc.render.filepath=f; bpy.context.view_layer.update(); bpy.ops.render.render(write_still=True); q=cv2.imread(f,-1); os.remove(f)
        (Rm,fo),cp=cam_info(cam,sc); h,w=q.shape[:2]; Rm=np.array(Rm); cp=np.array(cp); Y_,X_=np.mgrid[0:h,0:w].astype(np.float32); d=np.stack([(X_-w/2)/fo,-(Y_-h/2)/fo,-np.ones_like(X_)],-1)@Rm.T; yy=RY+.1; k=(yy-cp[1])/np.maximum(d[...,1],1e-3); px_=cp[0]+d[...,0]*k; pz=cp[2]+d[...,2]*k; kk=(RY-LAMPE.y)/(yy-LAMPE.y); u=(LAMPE.x+(px_-LAMPE.x)*kk-NS.U0)*NS.PX; v=(NS.Z1-(LAMPE.z+(pz-LAMPE.z)*kk))*NS.PX; bg=cv2.remap((np.clip(s.T_,0,1.6)*np.array((.35,.58,.90))[None,None][...,::1]*255).clip(0,255).astype(np.uint8),u.astype(np.float32),v.astype(np.float32),cv2.INTER_LINEAR); a=q[...,3:].astype(np.float32)/255; q=(q[...,:3]*a+bg*(1-a)).astype(np.uint8); cv2.putText(q,f'{T:.2f}',(4,16),0,.5,(255,255,255),1); R.append(q)
    k=min(3 if res[0]>550 else 4 if res[0]>400 else 8 if res[0]>250 else 10,len(R)); R+=[np.zeros_like(R[0])]*((-len(R))%k); cv2.imwrite(ziel,np.vstack([np.hstack(R[j:j+k]) for j in range(0,len(R),k)]),[1,88]); print('GROB',len(ts),f'{time.time()-t0:.0f}s',flush=True)
def render(idx,res=RES,smp=SMP,out=None,s=None):
    s=s or Film(); s.setze(0.); import schattig; dop=s.dop=getattr(s,'dop',None) or schattig.Doppel(ausser=('Umriss_','NSegel')); s.S.o.hide_render=False; [setattr(q,'visible_shadow',False) for q in bpy.data.objects if q.name.startswith('Umriss_')]; sc=render_setup(res,smp); sc.eevee.shadow_step_count=2; sc.eevee.shadow_pool_size=os.environ.get('POOL','256'); sc.world.use_nodes=True; bg=sc.world.node_tree.nodes['Background']; bg.inputs[0].default_value=hexc('#5c4458'); bg.inputs[1].default_value=.42; print('BAU',flush=True)
    for i in idx:
        dst=f'{out or EX}/{i:04d}'
        if os.path.exists(dst+'.json') and not out: continue
        T=i/FPS; t0=time.time(); s.setze(T); dop.folgen(); t1=time.time(); bpy.context.view_layer.update()
        if i==idx[0]: pr=f'/dev/shm/probe_{os.getpid()}.exr'; sc.render.filepath=pr; bpy.ops.render.render(write_still=True); os.remove(pr)   # nach dem Start fehlt im ersten Bild das Lampenlicht
        sc.render.filepath=dst+'.exr'; bpy.ops.render.render(write_still=True); (R,f),cp=cam_info(sc.camera,sc)
        json.dump(dict(R=R.tolist(),f=f/res[1],p=cp.tolist(),t=T,tau=T,i=i,held=[0,0,-50]),open(dst+'.json','w')); sp=int(open("/proc/self/statm").read().split()[1])*4096/1e9; print(f'R {i} T{T:.2f} {time.time()-t0:.1f}s bau {t1-t0:.1f} speicher {sp:.2f}',flush=True)
        if not out and sp>5.6: print('NEUSTART wegen Speicher',flush=True); break
I_=lambda x:[min(NB-1,int(round(float(q)*FPS))) for q in x.split(',')]
if __name__=='__main__':
    m=sys.argv[1]
    if m=='grob': grob([float(x) for x in sys.argv[3].split(',')],sys.argv[2])
    if m=='grobl': grob([float(x) for x in sys.argv[3].split(',')],sys.argv[2],(324,576))
    if m=='nah': grob([float(x) for x in sys.argv[3].split(',')],sys.argv[2],(594,1056))
    if m=='test': os.makedirs(EX+'/t',exist_ok=True); render(I_(sys.argv[2]),(540,960),3,EX+'/t')
    if m=='fein': os.makedirs(EX+'/g',exist_ok=True); render(I_(sys.argv[2]),RES,SMP,EX+'/g')
    if m=='render':
        I=[i for i in range(NB) if not os.path.exists(f'{EX}/{i:04d}.json')]; kl=lambda i: 0 if i%6==0 else 1 if i%6==3 else 2; I.sort(key=(lambda i:(kl(i),-i)) if sys.argv[2]=='rueck' else (lambda i:(kl(i),i)))
        if I: render(I[:int(sys.argv[3]) if len(sys.argv)>3 else 28])
    if m=='haare': print('TAFEL',Film().haartafel())
    if m=='plan':
        R_=[];p_=[];f_=[]; bpy.context.scene.render.resolution_y=1920
        for i in range(NB): stell_kamera(st(i/FPS)); (R,f),cp=cam_info(bpy.context.scene.camera,bpy.context.scene); R_.append(np.array(R)); p_.append(np.array(cp)); f_.append(f/1920)
        np.savez(WD+'/n_kamera.npz',R=np.array(R_),p=np.array(p_),f=np.array(f_),held=np.zeros((NB,3))+(0,0,-50),tau=np.arange(NB)/FPS)
    quit_()
