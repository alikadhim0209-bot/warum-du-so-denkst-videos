"""Film „Er toetet das MONSTER jeden Tag, aber es wird JUENGER“: eine Kamerafahrt am Meerauge.  Aufrufe siehe kern.start()"""
import sys,os
from j_figuren import *; from j_ort import *; import j_ort as JO, gesicht as GZ, narben_an as NA, e_ort as EO
from j_drache import Drache
from k2_wirkung import Strom,Splitter,staub_stoff; import kampf_lib as KLB; from kampf_lib import ball_stoff,MONDF,SONNEF
import kern; from kern import *; from kern import _gr,_trim; from j_tanz import *
_d=os.path.dirname(os.path.abspath(__file__)); _s=open(_d+'/s_film.py').read(); _a=_s.index('class Kettenteil'); exec(_s[_a:_s.index('class Sand',_a)].replace("'SKette'","'JKette'"))
_s=open(_d+'/l_film.py').read(); _a=_s.index('class Stern_'); exec(_s[_a:_s.index('class Film',_a)]); _a=_s.index('def schau('); exec(_s[_a:_s.index('def spur_',_a)]); _a=_s.index('def kern_baelle'); exec(_s[_a:_s.index('FA={',_a)])
_a=_s.index('    def P_('); _b=_s.index('    def _blick('); _e=open(_d+'/e_film.py').read(); _c=_e.index('    def unter('); _g=_e.index('    def traene('); exec('class Gesten:\n'+_s[_a:_s.index('    # ---',_a)]+_s[_b:_s.index('    def wirtin_gesicht',_b)]+_e[_c:_e.index('    def zupf(',_c)]+_e[_g:_e.index('    def vater_gesicht(',_g)])
FREI=eval(os.environ.get('FREI','None')); _KA=Kurve(KAM); TIERF=(('#1fa8c8',1.3),('#5cf0e0',1.8),('#f0ffff',2.3))
from fahrt import fahrt
def stell_kamera(t):
    k=_KA(t); fo,fz=fahrt('j',t,k[:3],k[3:6]); nah=1-.97*an_aus(t,16.4,17.8,20.4,20.9); o=Vector(fo)+Vector((.010*ruhe(t,1),.008*ruhe(t,2),.008*ruhe(t,3)))*nah; z=Vector(fz)+Vector((.012*ruhe(t,6),0,.012*ruhe(t,8)))*nah; r=k[7]+.3*ruhe(t,5)
    for a,f in STOSS:
        u=t-a
        if 0<=u<.9: e=f*math.exp(-u*6.); z.z+=.030*e*math.sin(u*44); z.x+=.019*e*math.sin(u*37+1); r+=.5*e*math.sin(u*31)
    f=k[6]
    if FREI: o,z,f,r=Vector(FREI[:3]),Vector(FREI[3:6]),FREI[6],0
    kamera(o,z,f,r).data.clip_start=.008 if 16<t<21 else .05; return o
# ---------------------------------------------------------------- Glas mit Qualle
class QGlas(EO.Glas):
    """Glas voll Meerwasser"""
    def _inhalt(s,name,farbe):
        m=mat_new(name+'WasserM'); n=NT(m.node_tree); at=n.add('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']; ze=n.add('ShaderNodeValue'); kr=n.add('ShaderNodeValue'); s.v.update(zeit=ze,kraft=kr); x,y,z=n.add('ShaderNodeSeparateXYZ',i={0:at}).outputs; lw=n.add('ShaderNodeLayerWeight',i={'Blend':.5}).outputs['Facing']; nz=n.add('ShaderNodeTexNoise',i={'Vector':n.add('ShaderNodeCombineXYZ',i={0:x,1:y,2:n.math('SUBTRACT',z,n.math('MULTIPLY',ze.outputs[0],.02))}).outputs[0],'Scale':26.,'Detail':3.,'Distortion':1.}).outputs[0]
        c=n.mix(n.step(n.math('ADD',lw,n.math('MULTIPLY',n.math('SUBTRACT',nz,.5),.6)),.58,.62,0,1),hexc('#2f8fb0'),hexc('#c8f6ff')); e=n.add('ShaderNodeEmission',i={'Color':c,'Strength':.95}); t=n.add('ShaderNodeBsdfTransparent',i={0:(.66,.90,.98,1)}); mx=n.add('ShaderNodeMixShader',i={0:n.math('MAXIMUM',n.step(lw,.70,.76,.10,.60),n.step(z,.158,.160,0,.5)),1:t.outputs[0],2:e.outputs[0]}); n.add('ShaderNodeOutputMaterial',i={0:mx.outputs[0]}); m.surface_render_method='BLENDED'; m.use_backface_culling=True
        R=s.R*.95; o=dreh(name+'Wasser',[(.001,0),(R*.9,.002),(R,.012)]+[(R,.012+.148*u) for u in(.25,.5,.75)]+[(R,.160),(R*.9,.161),(.001,.161)],m,30); store_rest(o); o.visible_shadow=False; return o
def klarhaut(name,innen,rand,st=1.,lo=.45,hi=.80,a0=.10,a1=.85):
    """Gallerte: in der Mitte durchsichtig, am Rand hell"""
    m=mat_new(name); n=NT(m.node_tree); lw=n.add('ShaderNodeLayerWeight',i={'Blend':.5}).outputs['Facing']; e=n.add('ShaderNodeEmission',i={'Color':n.mix(n.step(lw,lo,hi,0,1),hexc(innen),hexc(rand)),'Strength':st}); t=n.add('ShaderNodeBsdfTransparent'); mx=n.add('ShaderNodeMixShader',i={0:n.step(lw,lo,hi,a0,a1),1:t.outputs[0],2:e.outputs[0]}); n.add('ShaderNodeOutputMaterial',i={0:mx.outputs[0]}); m.surface_render_method='BLENDED'; return m
class Qualle:
    """die unsterbliche Qualle (Turritopsis): Schirm knapp 5 mm, roter Magen, rund 80 feine Fangarme. Gebaut in Schirmhalbmessern"""
    NT=80
    def __init__(s):
        s.e=leer('QualleE'); pr=[(.001,1.12),(.30,1.09),(.58,.97),(.80,.74),(.93,.42),(.985,.10),(1.0,-.12),(.95,-.22)]; s.g=dreh('QualleSchirm',pr,klarhaut('QualleM','#9fe4f4','#f4feff',1.15),48); s.g2=dreh('QualleInnen',[(.001,.92),(.34,.86),(.58,.68),(.74,.40),(.80,.06),(.78,-.16)],klarhaut('QualleM2','#7fd0ea','#d8f6ff',1.0,.5,.85,.06,.55),40)
        rot=toon('QualleRotM','#ff5a34','#c02038','#5c0e2c',rim=.9,spec=.6,brush=.1,brush_scale=6,line_id=.60,emit='#ff3a1c',emit_strength=.55); O=[dreh('M',[(.001,.84),(.16,.80),(.25,.62),(.22,.40),(.28,.22),(.17,.08),(.05,.02),(.001,.01)],rot,26,lambda a,z: .22*math.cos(4*a))]; O+=[rohr([(math.cos(a)*r,math.sin(a)*r,z) for r,z in((.16,.72),(.42,.80),(.70,.60),(.86,.25),(.92,-.05))],.020,leuchtstoff('QualleAderM','#ffc0a0',1.0),6) for a in np.arange(4)*math.pi/2+.4]; s.m=join(O,'QualleMagen'); store_rest(s.m)
        s.ring=rohr([(math.cos(a)*.97,math.sin(a)*.97,-.14) for a in np.linspace(0,6.2832,61)],.030,leuchtstoff('QualleRandM','#ffe8d8',1.1),8,'QualleRand'); pk=leuchtstoff('QuallePunktM','#ff6a3a',1.3); s.pk=join([dreh('p',[(.001,-.04),(.04,0),(.001,.04)],pk,8) for _ in range(40)],'QuallePunkte') ; 
        n=s.NT; me=s.pk.data; c=np.zeros(len(me.vertices)*3); me.vertices.foreach_get('co',c); c=c.reshape(40,-1,3); a=np.arange(40)*2*np.pi/40; c[:,:,0]+=(np.cos(a)*.985)[:,None]; c[:,:,1]+=(np.sin(a)*.985)[:,None]; c[:,:,2]-=.15; me.vertices.foreach_set('co',c.ravel())
        k=14; s.ft=mesh_ob('QualleArme',[(0,0,0)]*(n*k*3),[(i*k*3+j*3+q,i*k*3+j*3+(q+1)%3,i*k*3+(j+1)*3+(q+1)%3,i*k*3+(j+1)*3+q) for i in range(n) for j in range(k-1) for q in range(3)]); s.ft.data.materials.append(leuchtstoff('QualleArmM','#f4fbff',1.05)); s.T=[s.g,s.g2,s.m,s.ring,s.pk,s.ft]
        for q in('QualleAderM','QualleRandM','QuallePunktM','QualleArmM'):
            for n_ in bpy.data.materials[q].node_tree.nodes:
                if n_.bl_idname=='ShaderNodeOutputAOV': n_.inputs[1].default_value=.99
        for o in s.T: o.parent=s.e; o.visible_shadow=False
    def setze(s,M,t,an=True):
        for o in s.T: weg(o,not an)
        if not an: return
        u=(t*1.15)%1; p=(math.sin(math.pi*min(1,u/.34)) if u<.34 else 0)*.9+.10*math.sin(t*2); s.e.matrix_world=M
        for o in s.T[:5]: o.matrix_local=Matrix.Diagonal((1-.20*p,1-.20*p,1+.16*p,1))
        n,k=s.NT,14; a=np.arange(n)*2*np.pi/n; q=np.linspace(0,1,k); L=(1.5+.5*np.sin(np.arange(n)*2.4))[:,None]; w=.26*np.sin(q[None]*5.5-t*5.2+np.sin(np.arange(n)*1.7)[:,None]*1.2)*q[None]; r=.97*(1-.20*p)+(.55*q**.8*(1-.9*p)-.18*q*q)[None]+.35*w; z=-.16-L*q[None]**1.15*(1+.25*p); b=a[:,None]+.22*w; C=np.stack([r*np.cos(b),r*np.sin(b),z+0*b],-1); h=(.017*(1-q)**.5+.008); V_=np.stack([C+np.stack([np.cos(b+x)*h,np.sin(b+x)*h,0*b],-1) for x in(0,2.1,4.2)],2); netz(s.ft,V_.reshape(-1,3))
def fisch():
    """gebratener Fisch am Stock"""
    hn=toon('JFischM','#d89a54','#8e4a34','#3c1a24',rim=.5,spec=.5,brush=.25,brush_scale=9,line_id=.48,base_fn=lambda n: (lambda x: n.mix(n.step(n.math('SINE',n.math('MULTIPLY',x,120.)),.55,.75,0,.8),hexc('#d89a54'),hexc('#5a2c20')))(n.add('ShaderNodeSeparateXYZ',i={0:n.add('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']}).outputs[0]))
    V_=[];F=[]; k=18; n=12
    for j in range(k):
        u=j/(k-1); h=.030*math.sin(math.pi*min(1,u*1.05+.03))**.7+.003; h=h if u<.84 else .010+.10*(u-.84)**.9; b=.014*math.sin(math.pi*min(1,u+.02))**.6+.0015
        for i in range(n): a=2*math.pi*i/n; V_.append((-.105+.21*u,math.cos(a)*b,math.sin(a)*h*(1 if abs(u-.97)>.001 else 1)))
    F=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(k-1) for i in range(n)]+[tuple(range(n)),tuple((k-1)*n+i for i in range(n))]; o=mesh_ob('JFisch',V_,F); fix_normals(o); o.data.materials.append(hn); store_rest(o); outline(o,.0016); w=rohr([(0,0,-.20),(0,0,.045)],.0050,hm('nbalk'),8,'JStock'); store_rest(w); outline(w,.001); return o,w
# Licht je Tag: Sonne Welt (Nicken, Drehung, Kraft, Farbe), Figur (Kraft, Farbe), Kante (Kraft, Farbe), Himmelslicht (Farbe, Staerke)
LICHT=dict(rot=(64,40,2.9,'#ffa468',2.7,'#ffcca2',2.7,'#ff7a5a','#7a4a7c',.52),mittag=(36,-24,3.3,'#fff2d8',2.8,'#fff0dc',1.9,'#a8d0ff','#6a86b4',.56),sturm=(46,-48,1.8,'#a8d4c4',2.15,'#cfe8dc',2.6,'#7af0d8','#3e5c62',.52),rosa=(66,-56,2.6,'#ffb4b4',2.6,'#ffdccf',2.4,'#ffa0c8','#8a6a9c',.55),glas=(60,-40,2.2,'#bfe8ff',2.3,'#dff4ff',2.2,'#9fe0ff','#4a7a98',.60),nebel=(50,30,1.9,'#dfe2ec',2.35,'#f2f0ea',1.9,'#c8d8f8','#8a90a6',.60),hell=(44,-36,3.2,'#ffeecb',2.8,'#fff0d8',2.1,'#ffdca0','#7a8ab2',.56),regen=(38,22,1.35,'#9ab0cc',2.05,'#ccd8ea',2.4,'#88a8e8','#465070',.56))
def licht_wert(t):
    """gemischte Werte; zwischen zwei Tagen wandert die Sonne einmal tief herum"""
    T=tag(t); A=[LICHT[n] for n,_ in T]; g=[w for _,w in T]; f=lambda i: sum(w*a[i] for a,w in zip(A,g)); c=lambda i: np.array(sum(w*np.array(hexc(a[i])[:3]) for a,w in zip(A,g))); d=math.sin(math.pi*g[0]) if len(g)>1 else 0.; return f(0)+22*d,f(1)+70*d,f(2)*(1-.55*d),c(3),f(4)*(1-.45*d),c(5),f(6),c(7),c(8),f(9)*(1-.35*d),d
TREFFER=[(1.345,'l',.9),(6.63,'l',.7),(8.815,'r',.45),(11.11,'r',.25)]      # Zeit, Klinge, Groesse
class Film(Gesten):
    def __init__(s,welt=True):
        t0=time.time(); H=held_arena(); s.held=H; O=bpy.data.objects; s.H=Fig(H.h.rig,H.p,1.,GH); m=fischerin(); s.a=m; s.A=Fig(m.rig,m.p,m.mass,GA); m=chef(); s.c=m; s.C=Fig(m.rig,m.p,m.mass,GC); print('FIGUREN',round(time.time()-t0),flush=True)
        for m in(s.H,s.A,s.C): m.hs=m.p.b['head']['h'].z/1.75
        s.welt=welt; s.O=JO.bauen() if welt else {}; s.W=Drache(); s.wu=KLB.Monster(.50) if welt else None; s.G=QGlas('JGlas'); s.Q=Qualle(); s.fi,s.st_=fisch()
        D=H.D; D.teil['l'].matrix_world=klinge('l',0.); D.teil['r'].matrix_world=klinge('r',0.); D.kern(V(0,0,-50),1.); D.glutlicht(); s.kt=Kettenteil(D.T.st); s.wirkung(); s.licht(); s.arm_=None
        for o in s.W.teile: o.visible_shadow=True
        if welt: festigen(('JSteg','JFels','JKorallen','JNadeln','JFackeln','JStelzen','JBruecken','SLeute','SHuette','NKiste','LLatern','Fass','JRippen','JStein'),{'SLeuteKopf':.16,'SLeuteHaar':.45})
        print('GEBAUT',round(time.time()-t0),len(O),sum(len(o.data.polygons) for o in O if o.type=='MESH'),flush=True)
    # ---------------------------------------------------------------- Licht
    def licht(s):
        O=bpy.data.objects; setup(RES,2,'#6a5a86',.52); s.bg=bpy.context.scene.world.node_tree.nodes['Background']; rig=(s.held.h.rig,s.a.rig,s.c.rig); fg=[o for o in O if o.type=='MESH' and (o.parent in rig or o.name.startswith(('Alte_','Chef_','Mondklinge','Sonnenklinge','JKette','JFisch','JStock','JGlasRing','JGlasDeckel')))]; ge=[o for o in fg if o.name in('Kopf','Auge_l','Auge_r') or o.name.endswith(('_Kopf','_Auge_l','_Auge_r'))]; hr=[o for o in fg if any(w in o.name for w in('Haar','Bart'))]; wn=[o for o in O if o.type=='MESH' and o not in fg]
        s.li={}; of=_gr('JOhneFig',fg,'EXCLUDE'); L0=sun((60,0,40),2.9,name='JSonneWelt'); L0.light_linking.receiver_collection=of; L1=sun((52,0,36),2.7,name='JFigur'); L1.light_linking.receiver_collection=_gr('JNurFig',[o for o in fg if o not in ge],'INCLUDE'); L1.light_linking.blocker_collection=_gr('JOhneWand',wn,'EXCLUDE'); L2=sun((58,0,24),2.5,name='JGesicht'); L2.light_linking.receiver_collection=_gr('JNurGesicht',ge,'INCLUDE'); L2.light_linking.blocker_collection=_gr('JOhneHaar',wn+hr,'EXCLUDE'); L3=sun((-62,0,-24),2.2,name='JKante'); L3.data.use_shadow=False
        L0.data.shadow_maximum_resolution=.005; L1.data.shadow_maximum_resolution=.0016; L2.data.shadow_maximum_resolution=.0012; g=punktlicht('JGlutLicht','#5cf0e0',.5); g.data.use_shadow=False; fa=punktlicht('JFackelLicht','#ff9a3a',.3); fa.data.use_shadow=False; s.li.update(welt=L0,fig=L1,ges=L2,kante=L3,glut=g,fackel=fa)
        if 'JBoden' in O: O['JBoden'].visible_shadow=False
        for n in('JNadeln','JBruecken'):
            if n in O: O[n].visible_shadow=False
    def licht_setzen(s,t,tf,cam):
        nx,dz,e0,c0,e1,c1,e3,c3,cw,ew,d=licht_wert(tf); L=s.li; a=_KA(tf); az=math.degrees(math.atan2(a[3]-a[0],a[4]-a[1]))           # Blickrichtung der Kamera: Figurenlicht kommt schraeg von vorn
        L['welt'].rotation_euler=(rad(nx),0,rad(dz)); L['welt'].data.energy=e0; L['welt'].data.color=c0; L['fig'].rotation_euler=(rad(52),0,rad(-az+38)); L['ges'].rotation_euler=(rad(60),0,rad(-az+26)); L['fig'].data.energy=e1; L['ges'].data.energy=e1*.90; L['fig'].data.color=L['ges'].data.color=c1; L['kante'].rotation_euler=(rad(-62),0,rad(-az-24)); L['kante'].data.energy=e3; L['kante'].data.color=c3
        s.bg.inputs[0].default_value=(*cw,1); s.bg.inputs[1].default_value=ew; g=GLUT(t); K=kopf_M(t); gr=float(GR(t)[0]); L['glut'].location=K@V(0,-.4*gr,-.2*gr); L['glut'].data.energy=900*g*(gr/3.6)**2+8*g; L['fackel'].location=(3.3,2.4,3.5); L['fackel'].data.energy=(90 if tf>46 or tf<4.5 else 60)*(1+.10*math.sin(t*13)+.07*math.sin(t*23))
    # ---------------------------------------------------------------- Drache
    def kopf_mitte(s,t): g=float(GR(t)[0]); return kopf_M(t)@V(0,-.42*g,.10*g)
    def arm_bahn(s):
        """Weg des Kleinen: Boden, linke Hand, Unterarm, Oberarm, Schulter, Nacken, rechte Schulter"""
        m=s.H; h,e,u=m.w('hand_l'),m.w('lowerarm_l'),m.w('upperarm_l'); n=m.w('neck_01'); R=m.R; f=h+(h-e).normalized()*.10
        def ab(a,b,q,r,w):                       # aussen auf dem Glied, r = gemessene Dicke samt Schiene + Leib des Kleinen
            x=(b-a).normalized(); w=R@V(*w); w=(w-x*w.dot(x)).normalized(); return a.lerp(b,q)+w*r
        v=(.25,-1,.45)
        return [f+V(0,0,-.02)+(f-m.w('spine_02')).to_3d().normalized()*.16,ab(f,h,.10,.088,v),ab(f,h,.75,.122,v),ab(h,e,.12,.140,v),ab(h,e,.35,.155,v),ab(h,e,.8,.160,v),ab(e,u,.18,.150,v),ab(e,u,.46,.196,v),ab(e,u,.80,.206,(.2,-.9,.6)),ab(e,u,1.02,.195,(.05,-.45,1)),n+R@V(.120,.020,.095),n+R@V(.085,.095,.075),n+R@V(.0,.135,.065),n+R@V(-.100,.065,.085),n+R@V(-.165,-.045,.060),n+R@V(-.155,-.130,.045)]
    def drache_(s,t,tf):
        g,a=GR(t); H=kopf_M(t); P=leib(t,tf); an=an_aus; an_arm=0.
        if 36.2<t<40.1 and hasattr(s.H,'M'):
            b=s.arm_bahn(); C=np.array([tuple(q) for q in b]); d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]; f=PC(d,C,axis=0); S_=d[-1]*ez((t-36.35)/2.15)**.9; L=leiblaenge(g,a); u=S_-np.linspace(0,L,46); start=np.array(leib(36.3,36.3)); ds=np.r_[0,np.cumsum(np.linalg.norm(np.diff(start,axis=0),axis=1))]
            Q=np.array([f(x) if x>=0 else np.array([np.interp(-x,ds,start[:,j]) for j in range(3)])+(C[0]-start[0])*max(0,1+x/.30) for x in u]); T=V(*(f(min(S_+.02,d[-1]))-f(max(0,S_-.04)))).normalized(); en=th(t,37.9,38.5); z_=s.H.R@V(.10,-1,-.05); vx=T.lerp(z_,en).normalized(); up=V(0,0,1)-vx*vx.z; up=(up.normalized() if up.length>.2 else s.H.R@V(0,1,0)); x_=(-vx).cross(up)*-1; x_=up.cross(-vx)*-1; x_=(vx).cross(up); x_.normalize(); up=x_.cross(vx).normalized(); N=Matrix((x_,-vx,up)).transposed().to_4x4(); N.translation=V(*f(min(S_,d[-1]))); q=.9*math.sin(t*1.7); N=N@Matrix.Rotation(rad(10*en*math.sin(t*1.3)),4,'Z')@Matrix.Rotation(rad(6*en*q-8*en),4,'X')
            an_arm=th(t,36.3,36.5)*(1-th(t,39.62,39.95)); M=H.to_quaternion().slerp(N.to_quaternion(),an_arm).to_matrix().to_4x4(); M.translation=H.translation.lerp(N.translation,an_arm); H=M; P=P[np.linspace(0,len(P)-1,46).astype(int)]*(1-an_arm)+Q*an_arm
        ko=an(t,-9,-8,1.30,1.345)+an(t,65,65.1,70,71); au=.96*an(t,-9,-8,1.16,1.335)+.30*an(t,1.3,1.335,1.5,1.7)+.95*an(t,1.65,1.95,3.0,3.5)+.85*an(t,5.1,5.35,6.1,6.4)+.25*an(t,6.1,6.4,6.66,6.72)+.95*an(t,6.66,6.78,7.1,7.3)+.35*an(t,7.5,7.7,8.2,8.3)+.95*an(t,8.25,8.5,8.79,8.83)+.9*an(t,8.84,8.93,9.3,9.6)+.3*an(t,9.7,9.9,10.6,10.7)+.9*an(t,10.68,10.85,11.1,11.14)+.8*an(t,11.14,11.22,11.5,11.7)+.16*an(t,22.0,22.2,22.5,22.7)+.14*an(t,24.3,24.5,24.8,25.1)+.20*an(t,27.3,27.5,28.0,28.2)+.55*an(t,31.15,31.35,31.9,32.2)+.22*an(t,34.9,35.1,35.5,35.8)+.16*an(t,38.5,38.8,39.3,39.6)+.85*an(t,41.05,41.35,41.50,41.56)+.12*an(t,41.6,41.7,42.4,42.5)+.35*max(0,math.sin(t*21))*an(t,42.4,42.5,42.9,43.0)+.06*an(t,44,44.3,45.5,45.8)+.9*an(t,46.1,46.5,47.1,47.5)+.28*an(t,47.3,47.6,50.3,50.5)*(1+.3*math.sin(t*2.1))+1.*an(t,50.35,50.66,51.36,51.43)+.36*an(t,51.36,51.43,53.5,53.8)+.9*an(t,54.3,54.6,55.3,55.8)+.07*an(t,55.5,56,61.3,61.5)+.95*an(t,61.9,62.5,64.0,64.3)+.96*an(t,64.3,64.75,70,71); au=min(1.,au)
        boe=.85*an(t,-9,-8,7.1,7.4)+.75*an(t,7.4,7.6,9.0,9.3)+.45*an(t,9.6,9.9,11.1,11.2)+.55*an(t,46.2,46.8,49.5,50)+.9*an(t,50.3,50.6,54.5,55)+.85*an(t,61.6,61.9,70,71); st_=an(t,24.2,24.5,25.2,25.6)+an(t,26.9,27.1,28,28.5)+.8*an(t,34.3,34.6,35.5,36); trau=.7*an(t,33.05,33.15,34.1,34.5)+.3*an(t,11.15,11.3,12,12.3); weit=.15+.75*(1-min(1,a*1.3))+.25*st_+.5*an(t,56.5,57.5,61.3,61.6); lid_=max(blinzeln(t,77,((-1,1.4),(50,54.5),(33,34.6))),.95*an(t,33.0,33.06,33.9,34.15),.92*an(t,27.35,27.5,27.85,28.0),.9*an(t,38.95,39.1,39.45,39.6),.35*an(t,1.36,1.45,2.6,3.0),.85*an(t,60.25,60.45,61.15,61.3),.30*an(t,44,44.5,45.6,45.9),.75*an(t,42.45,42.55,42.9,43.1))
        fa=.95*an(t,-9,-8,2.9,3.6)+.9*an(t,5.2,5.6,7.0,7.3)+.8*an(t,7.5,7.9,9.0,9.3)+.6*an(t,10.5,10.8,11.3,11.6)+.35*an(t,21.5,21.9,32.95,33.02)+.5*an(t,24.2,24.4,25,25.3)+.6*an(t,31.0,31.3,32.0,32.3)+.55*an(t,34.3,34.8,39.5,40)+.3*an(t,40.3,40.5,43,43.3)+1.*an(t,43.35,44.0,45.9,46.3)+.95*an(t,46.6,47.2,51.25,51.42)+.10*an(t,51.25,51.42,54.3,54.7)+.85*an(t,54.5,55.2,61.4,61.9)+.95*an(t,61.8,62.3,70,71); wk=math.sin(t*6.)*6
        heb=an(t,31.1,31.4,32.2,32.5); fl=dict(l=(20+wk+95*heb+14*math.sin(t*9)*heb,.2+.6*heb,0),r=(20-wk+20*heb,.2,0)); gl=.66*GLUT(t)**2.1*(.8+.2*math.sin(t*31)) if GLUT(t)>.01 else 0.
        ax,ay=0.,0.
        if 21<t<46 or t>55.5: d=H.inverted()@(s.H.auge() if hasattr(s.H,'M') else V(0,0,1.7)); ax=max(-.8,min(.8,math.atan2(d.x,-d.y)*.9)); ay=max(-.5,min(.5,math.atan2(d.z,math.hypot(d.x,d.y))*.6))
        s.LEIB=P; s.W.setze(P,H,dict(alter=float(a),gross=float(g),auf=au,zunge=.55*an(t,1.7,2.,2.9,3.4)+.5*an(t,27.45,27.6,27.9,28.0)+.5*an(t,42.4,42.5,42.9,43)+.4*an(t,62.2,62.6,63.8,64.2),lid=min(1,lid_),boese=min(1,boe),auge=(ax,ay),weit=min(1,weit),staun=min(1,st_),traurig=trau,faecher=min(1,fa),flosse=fl,puls=.25+.35*max(0,math.sin(t*2.6))*(1-float(a))+.5*gl,glut=min(1.,gl)),t); s.kH=H
    # ---------------------------------------------------------------- Held
    def spitz(s,m,q,P,d,auf=(0,0,1),finger=None):
        """Zeigefinger beruehrt den Punkt P, kommt aus Richtung -d"""
        def f(): z=Vector(P() if callable(P) else P); v=Vector(d() if callable(d) else d).normalized(); k=1 if q=='l' else -1; return (z-v*.118*m.S+V(0,0,-.018),Vector(auf),v,m.R@V(k*.8,.3,-.8),finger if finger is not None else F4((10,14,10),(40,56,34),(54,70,40),(60,74,42)),(40,40,34))
        return f
    def held_(s,t): s.H.loese(s._held_,t)
    def _held_(s,t):
        m=s.H; an=an_aus; G=s.gesten(m,t); P=s.P_; lo=lambda q:(lambda: m.lose(q)); flug=an(t,-.98,-.72,.28,.46)+an(t,65.02,65.28,66.28,66.46); gl=an(t,6.10,6.28,6.86,7.05); k1=an(t,21.6,22.45,29.5,30.15); k2=an(t,35.65,36.25,37.75,38.4); kn=max(k1,k2); si=an(t,40.1,40.72,46.05,46.5); fz={}
        if flug>0: fz={'l':((.15,-.44,.50),(.25,-1,.25),-18,6,flug),'r':((-.15,.42,.36),(-.25,-1,-.35),-52,-8,flug)}
        elif gl>0: fz={'l':((.13,-.66,.60+.06),(.3,-1,.5),24,4,gl),'r':((-.16,.30,.60+.10),(-.6,-1,-.5),-66,-14,gl)}
        elif kn>0: fz={'l':((.14,-.33,m.az+.47),(.18,-1,.2),0,6,kn),'r':((-.13,.40,.16+.47),(-.12,-1,-.55),-64,-4,kn)}
        pelvis=V(1.52,1.62)-V(*GH.wurzel(t)[:2]) if si>0 else V(0,0); hl=an(t,1.2,1.33,1.6,2.0); ld=an(t,.40,.52,.66,.92); tr=an(t,32.74,32.98,33.5,34.1); wu=an(t,7.55,7.75,9.3,9.7); duc=an(t,61.5,61.8,62.3,62.7)
        m.zb=zb(t); m.gang(t,hock=.34*ld+.10*hl+.60*gl+.47*kn+.415*si+.16*tr+.07*wu+.10*duc+.04*an(t,10.9,11.05,11.3,11.6),vor=10*flug+26*ld-4*hl+30*an(t,1.2,1.28,1.34,1.5)-34*gl+7*k1+25*k2+18*an(t,4.7,5.0,5.9,6.15)-12*an(t,30.3,30.8,32.72,32.8)+34*tr+5*si+12*an(t,64.0,64.3,65.0,65.2)+7*wu-5*an(t,50.5,50.8,54,54.5)+4*an(t,59.3,59.9,61.3,61.6),dreh=-26*an(t,1.05,1.18,1.24,1.36)+22*an(t,1.3,1.4,1.7,2.2)-24*wu*.5-30*an(t,10.95,11.1,11.25,11.6)+14*an(t,26.,26.8,28.1,28.5)+6*an(t,40.9,41.1,41.5,41.8),seit=4*an(t,38.4,38.9,39.5,40),pel=-6*si,verl=(pelvis.x*si,pelvis.y*si,0),fuss=fz or None); m.atmen(t,0.,1+.6*an(t,1.5,2,4,4.6)+.4*an(t,31,32,34,35))
        Kd=lambda: s.kopf_mitte(t); Al=lambda: s.A.auge() if hasattr(s.A,'M') else V(-1.3,-1.6,1.5); Ch=lambda: s.C.auge(); cam=V(0,-6,2.0); fern=V(0,-14,2.5)
        z=schau(t,[(-9,cam),(.55,Kd),(3.9,V(0,8,.6)),(5.05,Kd),(7.2,Kd),(9.45,V(.2,-5,1.4)),(11.9,V(0,-5,1.2)),(12.35,Al),(16.5,V(0,0,1)),(20.6,V(0,4,.3)),(21.2,Kd),(28.45,Ch),(29.35,Kd),(30.6,Ch),(31.25,Kd),(35.0,Ch),(35.95,Kd),(38.55,Ch),(39.25,Kd),(40.0,V(1.2,.6,.6)),(40.6,lambda: s.H.M@V(-.3,-.6,1.2)),(41.15,Kd),(41.55,V(1.05,1.2,1.0)),(41.95,Kd),(43.3,V(.4,-2,2.6)),(44.1,Kd),(44.7,V(.7,-1.5,1.1)),(45.7,Kd),(46.8,cam),(49.3,Ch),(50.25,cam),(51.0,fern),(54.3,V(.8,-7,1.)),(55.35,Ch),(57.1,Kd),(58.2,Ch),(59.35,Kd),(61.5,fern),(66,cam)],.34); m.kopf(z,an=.78,neig=3*ruhe(t,41)*.6+6*k1*an(t,24,24.5,27,28)-7*an(t,38.6,39,39.5,40)-5*an(t,58.3,58.8,60.2,61),nick=-6*flug-4*an(t,51,51.3,53.8,54.5))
        gr=lambda q,a=.02:(lambda: m.griff(q,t,a,um=True)); 
        def zweit(a): 
            def f(): alt=m.klinge; m.klinge=lambda q,t_: alt('l',t_); r=m.griff('r',t,a,um=True); m.klinge=alt; return r
            return f
        knf=P(m,'r',(-.24,-.44,.96+.47*0),(.1,-.4,1),(.15,-.9,-.5),F4((18,26,16)),(12,14,12)); nase=lambda: (kopf_M(t)@V(0,-(.74*(1-float(GR(t)[1]))+1.*float(GR(t)[1]))*float(GR(t)[0]),.05*float(GR(t)[0]))); war=lambda: V(.135+.02*math.sin(t*1.3),2.10+.015*math.sin(t*1.9),.315+.01*math.sin(t*1.5)); fi=lambda: mix3(war(),nase(),an(t,26.6,26.98,27.3,27.9)); fing=s.spitz(m,'r',fi,lambda: V(.02,1,-.08)); n2=s.spitz(m,'r',lambda: mix3(V(.42,1.50,1.38),nase(),an(t,59.3,60.1,61.4,61.7)),lambda: V(.5,.87,.05)); greif=P(m,'r',(-.215+.006*math.sin(t*9),-.285,1.475+.008*math.sin(t*9)),(0,-1,.15),(.12,.25,1),F4((16,24,14)),(12,14,12),(-.7,-.1,-1.))
        hand_ab=lambda: m.punkt('l',V(.05+.03*math.sin(t*2),1.90,.17),(-.3,.2,1),(-.45,1,-.25),F4((6,8,6)),(4,4,4),(.8,.2,-.3),True); arm_v=P(m,'l',(.34,-.42,1.12),(-.5,.1,1),(.10,-1,-.05),F4((14,18,12)),(8,8,8)); arm_h=P(m,'l',(.48,-.30,1.38),(-.2,.3,1),(.55,-.80,.15),F4((14,18,12)),(8,8,8))
        stock=P(m,'r',(-.24,-.46+.02*math.sin(t*1.4),1.24),(.05,-.35,1),(.45,-.85,0),FAUST,(28,34,34)); stn=P(m,'r',(-.20,-.40,1.34),(.0,-.2,1),(.45,-.85,0),FAUST,(28,34,34)); kl_=P(m,'l',(.22,-.44,1.02),(-.2,-.5,1),(-.1,-.9,-.35),F4((20,28,18)),(12,14,12)); kr_=P(m,'r',(-.22,-.44,1.02),(.2,-.5,1),(.1,-.9,-.35),F4((20,28,18)),(12,14,12)); reg=P(m,'r',(-.36,-.66,1.42+.01*math.sin(t*2)),(-1.,.1,.2),(-.15,-1,.08),OFFEN,(6,8,8))
        m.arm('l',t,[(-9,gr('l')),(33.24,gr('l',.06)),(33.8,lo('l')),(35.8,lo('l')),(36.3,hand_ab),(36.75,hand_ab),(37.5,arm_v),(38.2,arm_h),(38.5,arm_h),(39.2,lo('l')),(40.2,lo('l')),(40.8,kl_),(45.95,kl_),(46.5,lo('l')),(47.0,gr('l')),(70,gr('l'))]) if t<33.24 or t>33.0 else None
        m.arm('r',t,[(-9,gr('r')),(7.86,gr('r')),(8.02,lambda: m.zeigt('r',klinge('r',t).translation,.90)),(9.48,lambda: m.zeigt('r',klinge('r',t).translation,.86)),(9.68,gr('r')),(18.9,gr('r')),(19.35,lo('r')),(21.9,lo('r')),(22.7,knf),(23.6,knf),(24.3,fing),(28.2,fing),(28.9,knf),(29.5,knf),(30.25,zweit(-.12)),(33.24,zweit(-.12)),(33.75,lo('r')),(38.45,lo('r')),(38.8,greif),(39.35,greif),(39.85,lo('r')),(40.2,lo('r')),(40.75,stock),(41.2,stock),(41.6,stn),(42.5,stn),(43.1,kr_),(43.9,kr_),(44.4,reg),(45.3,reg),(45.9,kr_),(46.4,lo('r')),(47.0,gr('r')),(57.65,gr('r')),(58.1,lo('r')),(58.9,lo('r')),(59.7,n2),(61.35,n2),(61.85,gr('r')),(70,gr('r'))]); m.fertig(); s.held.h.M=m.M.copy()
    # ---------------------------------------------------------------- alte Fischerin
    def glas_M(s,t):
        """Ort des Glases: vor der Brust, dann hoch zwischen beiden, dann wieder an der Brust"""
        m=s.A; M=m.M if hasattr(m,'M') else Matrix(); h=m.hs; b=M@V(.02*h,-.30*h,1.08*h); z=V(GLAS.x,GLAS.y,GLAS.z-.118); u=th(t,12.9,13.6)*(1-th(t,21.0,21.8)); return T_(*b.lerp(z,u))@Matrix.Rotation(rad(3*math.sin(t*1.9)*(1-th(t,16,17))*(1-u*.5)),4,'X')
    def alte_(s,t): s.A.loese(s._alte_,t)
    def _alte_(s,t):
        m=s.A; an=an_aus; duck=an(t,1.0,1.3,2.2,3)+an(t,50.5,50.8,53.9,54.8)+.8*an(t,61.6,62,66,67); zeig=an(t,12.8,13.5,20.9,21.6); m.gang(t,hock=.02+.16*duck,vor=5+5*zeig+16*duck+4*an(t,26,27,29,30),dreh=0); s.G.M=s.glas_M(t); m.atmen(t,1.3)
        He=lambda: s.H.auge() if hasattr(s.H,'M') else V(0,-1.5,1.7); gl=lambda: s.G.M@V(0,0,.12); z=schau(t,[(-9,lambda: s.kopf_mitte(t)),(11.9,He),(13.0,gl),(13.9,He),(15.2,gl),(16.0,He),(17.0,gl),(21.2,V(0,3.8,.4)),(28.5,V(3.9,1.6,3.3)),(29.6,He),(33.1,lambda: s.kopf_mitte(t)),(50.6,lambda: s.kopf_mitte(t))],.4); m.kopf(z,an=.8,neig=3*ruhe(t,17)*.6+4*zeig,nick=3*zeig)
        fin=s.spitz(m,'l',lambda: s.G.M@V(.012+.004*math.sin(t*3),s.G.R*1.0+.004,.118),lambda: V(.80,-.60,.05),(0,0,1)); haelt=s.seit(m,'l',s.G,.085); dk=s.deckel(m,'l',s.G,lambda: 0.); un=s.unter(m,'r',s.G); hoch=s.gesten(m,t)['schirml']; auf_=s.P_(m,'l',(.44,-.12,1.60),(-.2,.1,1),(.35,-.45,.85),OFFEN,(6,8,8))
        m.arm('r',t,[(-9,un),(99,un)]); m.arm('l',t,[(-9,haelt),(12.9,haelt),(13.5,dk),(14.1,dk),(14.9,fin),(19.5,fin),(20.05,auf_),(20.9,auf_),(21.6,haelt),(50.5,haelt),(50.8,hoch),(54,hoch),(54.8,haelt),(99,haelt)]); m.fertig()
    # ---------------------------------------------------------------- Dorfchef
    def chef_(s,t): s.C.loese(s._chef_,t)
    def _chef_(s,t):
        m=s.C; an=an_aus; G=s.gesten(m,t); P=s.P_; duck=an(t,50.55,50.8,53.9,54.9); m.zb=JO.DK; los=an(t,28.15,28.4,29.3,30)+an(t,30.5,30.7,32,32.6)+an(t,36.4,36.6,38.3,38.8)+an(t,49.1,49.25,50.5,50.7); m.gang(t,hock=.02+.20*duck,vor=4+9*los+22*duck-6*an(t,50.5,50.62,50.7,50.9)+6*an(t,55,55.4,58,59),dreh=6*math.sin(t*2.3)*los); m.atmen(t,2.1,1+.6*los)
        He=lambda: s.H.auge(); Kd=lambda: s.kopf_mitte(t); z=schau(t,[(-9,Kd),(12.2,He),(21,Kd),(28.2,He),(30.0,Kd),(30.5,He),(33.0,Kd),(35.1,He),(36.2,Kd),(38.2,He),(39.6,Kd),(48.9,He),(50.45,Kd),(54.9,Kd),(55.6,He),(56.6,Kd),(58.2,He),(59.6,Kd),(61.5,V(0,-10,3))],.34); m.kopf(z,an=.78,neig=3*ruhe(t,23)*.6+5*los*math.sin(t*3),nick=4*los*abs(math.sin(t*5)))
        daum=lambda: m.punkt('r',(-.20,-.60,1.42-.05*an(t,28.9,29.0,29.1,29.3)),(0,-.1,-1),(.35,-1,0),FAUST,(-4,0,0),(-.9,.2,.3)); hoch_=P(m,'r',(-.36,-.34,1.70),(-.3,.1,1),(.2,-.5,1),FAUST,(24,30,34)); gel=lambda q: m.punkt(q,V(3.69,1.60+(-.24 if q=='l' else .24)*1.,JO.DK+.90),(0,1 if q=='l' else -1,.15),(-.75,0,-.65),F4((50,60,40)),(24,28,30),((.7 if q=='l' else -.7),.5,-.6),True); deu=lambda: m.zeigt('r',s.H.auge(),.93); arg=lambda: m.zeigt('r',Kd(),.93); bt=lambda q:P(m,q,((.44 if q=='l' else -.44),-.44,1.30+.03*math.sin(t*9)),((.5 if q=='l' else -.5),.1,.85),((.45 if q=='l' else -.45),-.85,.3),OFFEN,(8,10,10)); gl=lambda q:(lambda: gel(q))
        for q in 'lr': m.arm(q,t,[(-9,gl(q)),(28.05,gl(q)),(28.4,hoch_ if q=='r' else gl(q)),(28.65,daum if q=='r' else gl(q)),(29.6,daum if q=='r' else gl(q)),(30.2,gl(q)),(30.45,gl(q)),(30.75,bt(q)),(31.8,bt(q)),(32.3,gl(q)),(36.35,gl(q)),(36.7,arg if q=='r' else gl(q)),(37.9,arg if q=='r' else gl(q)),(38.5,gl(q)),(49.05,gl(q)),(49.3,G['auf'+q]),(49.7,deu if q=='r' else bt(q)),(50.35,deu if q=='r' else bt(q)),(50.65,G['auf'+q]),(50.9,G['schirm'+q]),(53.9,G['schirm'+q]),(54.9,gl(q)),(56.0,gl(q)),(56.3,bt(q) if q=='r' else gl(q)),(57.2,bt(q) if q=='r' else gl(q)),(57.8,gl(q)),(99,gl(q))])
        m.fertig()
    # ---------------------------------------------------------------- Gesichter
    def held_gesicht(s,t,tf):
        an=an_aus; of,br=mund('H',tf); wild=an(t,-9,-8,2.0,2.6)+.8*an(t,4.9,5.3,7.0,7.4)+.8*an(t,7.5,7.8,9.3,9.7)+.5*an(t,61.6,61.9,70,71); hart=.5*an(t,2.4,2.8,4.8,5.1)+.5*an(t,9.8,10.2,12.2,12.5)+.7*an(t,30.0,30.5,33.2,33.9)+.4*an(t,46.8,47.2,50,50.4); staun=an(t,13.4,13.8,15,15.6)+.7*an(t,21.1,21.5,23.2,24)+.9*an(t,31.2,31.5,32.3,32.7)+.9*an(t,41.48,41.58,42.1,42.5); weich=an(t,24.5,25.4,29.3,29.8)+.8*an(t,33.6,34.3,46.3,46.8)+.9*an(t,50.2,50.6,55,56)+an(t,58,58.5,61.4,61.6); kampf=an(t,1.2,1.3,1.5,1.8)+an(t,32.72,32.85,33.1,33.4)+an(t,6.5,6.6,6.75,6.9)+an(t,8.7,8.8,8.95,9.1)+an(t,64.9,65.2,70,71)+an(t,-9,-8,.35,.6); lach=an(t,27.05,27.3,28.1,28.4)+an(t,38.6,38.9,39.8,40.3)+an(t,42.0,42.4,43.1,43.5)+.6*an(t,50.45,50.7,51.5,53); zu=max(blinzeln(t,24,((-1,2),)),.85*an(t,50.55,50.75,51.0,51.2),.55*lach*an(t,42.1,42.4,42.9,43.2)); w=min(1.,wild+hart); of=max(of,.034*kampf,.014*staun*(tf<41 or tf>43)); e=-.006*min(1,w)+.006*weich+.010*lach
        k=dict(o=round(max(.03,(1-zu)*(.90-.10*w+.14*staun-.05*lach)),2),runter=round(.10+.75*w-.35*weich-.25*staun,2),brauehoch=round(.10+.50*staun+.25*weich-.05*w,2),hoch=round(.5*weich+.2*staun,2),blick=s._blick(s.H,t,61),mundart=dict(P=s._mundform(1.,br*(1+.10*lach),e),offen=round(of*.95,3) if of>.004 else 0,rund=.72,zahn=.85 if kampf>.3 else .4)); NA.EXTRA[:]=[]; q=repr(sorted(k.items()))
        if q!=getattr(s,'hg_',None): s.hg_=q; NA.gesicht(s.held.wahl['g'],luecke=False,**k)
    def alte_gesicht(s,t,tf):
        an=an_aus; of,br=mund('A',tf); warm=an(t,13,13.5,21,22)+.8*an(t,26.5,27.2,29,30)+an(t,38.5,39.,46,46.5)+an(t,55,56,61.5,62); ernst=an(t,24,24.3,26,26.5)+an(t,30,30.5,33.5,34.5); schreck=an(t,.8,1.1,2,2.6)+an(t,50.45,50.6,54,54.6)+an(t,32.7,32.9,33.5,34.2)+an(t,61.6,61.8,67,68); zu=max(blinzeln(t,31),.4*an(t,15.9,16.1,16.5,16.8)); of=max(of,.035*schreck); e=.009*warm-.006*ernst-.004*schreck
        s._ges(s.a.gesicht,'g1',dict(o=round(max(.03,(1-zu)*(.95+.22*min(1,schreck)-.08*warm)),2),runter=round(.3*ernst-.25*warm,2),brauehoch=round(.12+.7*min(1,schreck)+.3*warm,2),hoch=round(.8*min(1,schreck)+.35*warm,2),blick=s._blick(s.A,t,33),mundart=dict(P=s._mundform(1.,br*(1+.10*warm),e),offen=round(of,3) if of>.004 else 0,rund=.8,zahn=.45)))
    def chef_gesicht(s,t,tf):
        an=an_aus; of,br=mund('C',tf); wut=.5+.5*an(t,28,28.3,32.5,33)+.4*an(t,36.3,36.6,38.5,39)+.5*an(t,48.9,49.2,50.4,50.6); schreck=an(t,33.9,34.1,34.6,35.)*.4+.7*an(t,35.5,35.8,36.3,36.5)+1.2*an(t,50.5,50.65,55.0,55.8)+.5*an(t,55.4,55.8,58,59)+an(t,61.6,61.9,67,68); weich=an(t,58.8,59.8,61.5,61.8); w=max(0,wut*(1-min(1,schreck))-.5*weich); zu=blinzeln(t,41); of=max(of,.048*an(t,50.5,50.65,51.4,53)+.02*min(1,schreck)); e=-.009*w-.004*min(1,schreck)+.004*weich
        s._ges(s.c.gesicht,'g2',dict(o=round(max(.03,(1-zu)*(.92-.10*w+.40*min(1,schreck))),2),runter=round(1.0*min(1,w)-.1*schreck,2),brauehoch=round(.05+.8*min(1,schreck)+.3*weich,2),hoch=round(.9*min(1,schreck)+.4*weich,2),blick=s._blick(s.C,t,43),mundart=dict(P=s._mundform(1.05,br,e,.0015*math.sin(t*23)*min(1,schreck)),offen=round(of,3) if of>.004 else 0,rund=.72,zahn=.7)))
    # ---------------------------------------------------------------- Wirkung
    def wirkung(s):
        s.sm=KLB.Spur('JSpurM',MONDF,44); s.ss=KLB.Spur('JSpurS',SONNEF,44); gi=staub_stoff('JGischtM','#f0fbff','#a8d4ee','#5a8cc0',.94,1.9); wa=ball_stoff('JWasserB',(('#1f6fa8',1.),('#56c4e8',1.2),('#f2ffff',1.45)),rauch=('#2b6482','#183a5a')); sta=staub_stoff('JStaubM','#e8cfa8','#ab8a7c','#5f4862',.95,1.7); s.gi=Strom('JGischt',gi,110,-4.5,4); s.wa=Strom('JTropfen',wa,200,-9.81,3); s.sa=Strom('JStaub',sta,130,-.7,1); gl=ball_stoff('JGlutB',(('#1fa8c8',1.2),('#5cf0e0',1.6),('#f0ffff',2.0)),rauch=('#2b8aa0','#184a68')); s.gl=Strom('JGlut',gl,150,1.2,6)
        s.fk=Splitter('JFunkT','#b8fff4',[],3,34); s.fs=Splitter('JFunkS','#ffe9a0',[],2,26); [setattr(n_.inputs[1],'default_value',.99) for S_ in(s.fk,s.fs) for o_ in S_.O for n_ in o_.o.data.materials[0].node_tree.nodes if n_.bl_idname=='ShaderNodeOutputAOV']; s.ri=[KLB.Ring('JRingT','#b8fff4',1.4),KLB.Ring('JRingS','#ffe0a0',1.3)]; s.s1=Stern_('JStern',TIERF); s.s2=Stern_('JSternS',(('#ff9a2a',1.3),('#ffd25a',1.8),('#fffbe6',2.4))); s.tr=KLB.Truemmer('JTruemmer',46,9,None,(.10,.55)); s.tr2=KLB.Truemmer('JTruemmerB',46,12,None,(.10,.5)); q=random.Random(8); G,W_,S=s.gi,s.wa,s.sa
        def platsch(t,x,y,k,n=14): G.stoss(t,(x,y,.1),n,3.2*k,.62*k,1.1,1.5,.8,.6*k); [W_.dazu(t+q.uniform(0,.12),(x+q.uniform(-.7,.7)*k,y+q.uniform(-.7,.7)*k,.1),(q.gauss(0,1.5*k),q.gauss(0,1.5*k),q.uniform(3.5,7.5)*k**.5),q.uniform(.05,.13)*k**.6,q.uniform(.9,1.5)) for _ in range(int(40*min(1.4,k)))]
        platsch(4.33,0,7.3,1.25,18); platsch(5.03,-.1,7.0,1.3,20); platsch(12.62,.15,5.1,.30,6); platsch(21.0,0,4.75,.28,6); platsch(46.55,.3,7.6,1.1,16)
        for t_ in np.arange(-.9,2.6,.16): W_.dazu(t_,(q.uniform(-1.2,1.2),q.uniform(3,7.5),q.uniform(2,4.6)),(q.gauss(0,.5),q.gauss(0,.5),0),q.uniform(.05,.10),1.1)
        for t_ in np.arange(5.1,6.6,.07): W_.dazu(t_,tuple(np.array(kopf_M(float(t_)).translation)+np.array((q.uniform(-.8,.8),q.uniform(0,1.5),-.4))),(q.gauss(0,.6),q.gauss(0,.6),.3),q.uniform(.05,.11),1.0)
        for t_ in np.arange(64.9,70,.16): W_.dazu(t_,(q.uniform(-1.2,1.2),q.uniform(3,7.5),q.uniform(2,4.6)),(q.gauss(0,.5),q.gauss(0,.5),0),q.uniform(.05,.10),1.1)
        for z,x,y,n,v,g in((.46,0,-2.25,16,2.2,.20),(1.36,.1,-1.6,8,1.6,.16),(6.2,.05,1.1,8,1.3,.14),(6.4,.1,1.6,8,1.3,.14),(6.6,.15,2.1,8,1.2,.13),(8.0,.1,1.6,6,1.2,.10),(8.8,.1,1.6,6,1.2,.10),(33.01,-.08,2.55,16,2.0,.17),(33.01,.38,2.2,10,1.4,.12),(51.42,0,-6.5,16,4.,.45),(65.06,0,-.35,10,1.6,.14),(40.18,1.3,.3,5,.7,.07),(9.3,-2.3,-.9,6,1.,.10)): S.stoss(z,(x,y,.06),n,v,g,1.0,.25,1.,.25)
        for z,x,y,k in((50.60,0,-9.6,1.),(61.72,0,-11.3,1.1)): S.stoss(z,(x,y,.2),26,6.*k,1.15*k,1.8,1.3,1.,1.2); S.stoss(z+.15,(x,y,1.),14,4.*k,.9*k,1.6,1.9,.7,.8)
        for z in(53.85,54.45): S.stoss(z,(2.2,-8.,.2),18,4.2,.8,1.6,.5,1.,1.6)
        for z,w,g in TREFFER:
            p=klinge(w,z)@V(.10,0,1.15); g=g if g>.3 else .3
            for _ in range(34): d=V(q.gauss(0,1),q.gauss(0,1),q.gauss(.3,1)).normalized(); s.gl.dazu(z+q.uniform(0,.05),p,d*q.uniform(1.5,6.)*g,q.uniform(.05,.16)*g**.7,q.uniform(.5,1.1))
        for a_,b_ in((1.6,4.3),(6.75,7.35),(8.9,9.5),(11.2,11.8)):      # Licht rieselt beim Schrumpfen ab
            for t_ in np.arange(a_,b_,.030): g,_=GR(float(t_)); P=leib(float(t_),float(t_)) if a_<4 else None; p=np.array(kopf_M(float(t_))@V(q.uniform(-.3,.3)*g,-.3*g,q.uniform(-.1,.3)*g)) if P is None or q.random()<.3 else P[q.randrange(0,int(len(P)*.45))]; s.gl.dazu(float(t_),tuple(p+np.array([q.uniform(-.25,.25)*g for _ in range(3)])),(q.gauss(0,.5),q.gauss(0,.5),q.uniform(.2,1.2)),q.uniform(.03,.085)*g**.6,q.uniform(.5,1.0))
        for o in bpy.data.objects:
            if o.name.startswith(('JGischt','JTropfen','JStaub','JGlut','JFunk','JStern','JRing','JSpur')) and o.type=='MESH': o.visible_shadow=False
    def spur(s,sp,q,t,dauer=.13):
        n=sp.n; pk=[]
        for i in range(n): M=klinge(q,t-dauer*i/(n-1)); pk.append((M@s.held.D.pkt(q,.64,1.25),M@s.held.D.pkt(q,.60,-1.0)))
        j=int(round(.025/dauer*(n-1))); k0,k1=koerper(t).translation,koerper(t-.025).translation; v=((pk[0][0]-pk[j][0])-(k0-k1)*.95).length; k=max(0,min(1,(v-.16)/.28)); sp.setze(pk,s.cam,k,t=t) if k>.03 else sp.aus()
    def wirkung_setzen(s,t,tf,cam):
        for sp,q in((s.sm,'r'),(s.ss,'l')): s.spur(sp,q,t) if t<12 or 32<t<33.4 or t>65 else sp.aus()
        for S in(s.gi,s.wa,s.sa,s.gl): S.setze(t,cam)
        s.fk.E=[(z,klinge(w,z)@V(.1,0,1.15),3.2*g+.5,.5,.075*g+.012) for z,w,g in TREFFER]+[(27.0,V(.092,2.172,.337),.26,.45,.11),(60.1,V(.45,1.55,1.36),.7,.5,.055)]; s.fk.setze(t,cam); s.fs.E=[(33.005,V(-.1,2.5,.1),1.1,.4,.035),(51.42,V(0,-6.3,3.3),4.,.5,.10)]; s.fs.setze(t,cam)
        for r in s.ri: r.aus()
        for z,w,g in TREFFER:
            u=(tf-z)/.42
            if 0<u<1: p=klinge(w,z)@V(.1,0,1.15); bl=(Vector(cam)-p).normalized(); s.ri[0].setze(T_(*(p+bl*.2))@bl.to_track_quat('Y','Z').to_matrix().to_4x4(),2.6*g*(.15+.85*(1-(1-u)**2.5)),.26*g*(1-u)**1.3,.05,t)
        for z,x,y,g in((.455,0,-2.25,1.1),(33.01,-.05,2.5,1.0),(51.425,0,-6.3,4.5)):
            u=(tf-z)/.45
            if 0<u<1: s.ri[1].setze(T_(x,y,.05 if g<4 else 3.2)@(Matrix.Rotation(rad(90),4,'X') if g<4 else Matrix()),g*(.2+.8*(1-(1-u)**2.5)),.12*g*(1-u)**1.3,.08,t)
        st1=None
        for z,w,g in TREFFER:
            u=(tf-z)/.24
            if 0<=u<1: st1=(klinge(w,z)@V(.1,0,1.15),(1.9*g+.25)*math.sin(math.pi*min(1,u*.85+.15))**.8,t*40)
        for z,P,g,d in((27.0,V(.092,2.172,.337),.10,.5),(60.1,V(.45,1.55,1.36),.22,.6)):
            u=(tf-z)/d
            if 0<=u<1: st1=(P,g*math.sin(math.pi*u)**.7,t*30)
        s.s1.setze(Vector(st1[0]),st1[1],cam,st1[2]) if st1 else s.s1.aus(); u=(tf-33.0)/.18; s.s2.setze(klinge('l',33.0)@V(0,0,1.45),.5*math.sin(math.pi*min(1,u*.85+.15)),cam,t*40) if 0<=u<1 else s.s2.aus()
        s.tr.setze((0,-9.7,0),t-50.58,5.,7.5,1.6) if 50<t<56 else s.tr.B.setze([]); s.tr2.setze((0,-11.4,0),t-61.70,5.,8.,1.8) if 61<t<67 else s.tr2.B.setze([])
        if s.wu:
            an=50.5<t<58. or t>61.3; [weg(o,not an) for o in(s.wu.nk,s.wu.jaw,*[c for c in s.wu.hp.children_recursive if c.type=='MESH' and c is not s.wu.jaw])]
            if an: k=WU(t); s.wu.stelle(tuple(k[:3]),(float(k[4]),float(k[5]),float(k[3])),float(k[6]),WF,(5.,9.)); s.wu.glut(9. if t<53.9 or t>61 else max(0,9*(1-(t-53.9)*3)))
    # ---------------------------------------------------------------- alles
    def dinge(s,t,cam):
        in_=(Vector(cam)-GLAS).length<.085; da=11.5<t<24 or t>46 or True; s.G.setze(s.G.M,0.,1.,t,cam,sicht=True); u=an_aus(t,14.5,16.5,20.9,21.5); M=s.G.M@T_(.004*math.sin(t*1.1)*(1-u*.9),.004*math.cos(t*.9)*(1-u*.9),.118+.006*math.sin(t*1.15*math.pi)*(1-.75*u))@Matrix.Rotation(rad(14+5*math.sin(t*1.1)),4,'Y')@Matrix.Rotation(rad(12+4*math.sin(t*.8)),4,'X')@Matrix.Scale(.00275,4); s.Q.setze(M,t,11.5<t<22.5)
        for o in(s.G.g,s.G.c): weg(o,in_)
        an=40.3<t<43.05; weg(s.fi,not (an and t<42.95)); weg(s.st_,not an)
        if an:
            o,ac,f=s.H.halt['r']; ac=Vector(ac).normalized(); f=Vector(f); f=(f-ac*f.dot(ac)).normalized(); R=Matrix((f.cross(ac)*-1,f,ac)).transposed().to_4x4(); R=Matrix((ac.cross(f)*-1,f,ac)).transposed().to_4x4(); R.translation=Vector(o)+ac*.19; s.st_.matrix_world=R; F=R@T_(0,0,.030)@Matrix.Scale(1.55,4)
            if t>41.50: N=s.W.M@V(0,-.70,-.05); q=s.kH.to_quaternion().to_matrix().to_4x4(); q.translation=N; F=q@Matrix.Rotation(rad(8*math.sin(t*30)*(t>42.4)),4,'Z')@Matrix.Scale(1.55-1.4*th(t,42.6,42.95),4)
            s.fi.matrix_world=F
    def wellen(s,t):
        L=[]; w=teich(t); g=float(GR(t)[0])
        if w>.3 and (t<4.45 or 5.0<t): H=kopf_M(t); B=bogen(t,H,g); i=int(np.argmin(np.abs(B[2:,2]+.05)))+2; L.append((float(B[i,0]),float(B[i,1]),.30*g,.55+.25*w))
        for a,x,y,f in((4.33,0,7.3,1.5),(5.03,-.1,7.,1.5),(12.62,.15,5.1,.6),(20.95,0,4.8,.6),(46.5,.3,7.6,1.2)):
            u=t-a
            if 0<u<3: L.append((x,y,.3+2.4*u*min(1,f),f*math.exp(-u*1.3)))
        return L
    def setze(s,T):
        tf=min(st(T),DAUER-1e-4); s.cam=stell_kamera(tf); t=lupe(tf); s.t,s.tf=t,tf; D=s.held.D; s.H.klinge=klinge
        for q in 'lr': D.teil[q].matrix_world=klinge(q,t)
        for f in(s.H,s.A,s.C):
            if not hasattr(f,'M'): f.zb=JO.DK if f is s.C else 0.; f.gang(t)
        s.alte_(t); s.chef_(t); s.held_(t); s.drache_(t,tf); s.held_gesicht(t,tf); s.alte_gesicht(t,tf); s.chef_gesicht(t,tf); s.kt.setze(kette(T)); s.dinge(t,s.cam)
        if s.welt:
            an=an_aus; ru=an(t,.9,1.3,2.4,3.2)+.8*an(t,5.1,5.4,6.8,7.4)+1.2*an(t,50.5,50.7,54.5,55.8)+.9*an(t,61.6,61.9,67,68)+.5*an(t,33.,33.1,33.6,34.2); wu=.35+.5*an(t,1.5,2.,4.3,4.8)+.5*an(t,28.2,28.6,32.6,33.)-.5*an(t,38.8,39.5,46.5,47)-.3*an(t,55,56,61.5,62); K=s.kopf_mitte(t); JO.setze(s.O,t,s.wellen(t),dict(ruck=min(1.25,ru),blick=tuple(K),wut=max(0,wu)*(1-min(1,ru)),duck=an(t,50.6,50.9,54,55)),feuer=1-.55*an(t,43.2,43.6,45.9,46.4),wind=.10+.18*an(t,43,43.5,46,46.5)+.12*an(t,7.4,7.8,9.5,10))
        s.licht_setzen(t,tf,s.cam); s.wirkung_setzen(t,tf,s.cam)
    def reich(s,a=0,b=None,d=.1):
        R=[]; s.H.klinge=klinge; s.cam=V(0,-5,1)
        for t in np.arange(a,b or DAUER-.05,d):
            t=float(t); s.alte_(t); s.chef_(t); s.held_(t)
            for n,f in(('H',s.H),('A',s.A),('C',s.C)):
                for q,v in f.kurz.items():
                    if v>.014: R.append((n+q,round(t,1),int(v*1000)))
        return '\n'.join(n+': '+' '.join(f'{t}:{f}' for m_,t,f in R if m_==n) for n in sorted({r[0] for r in R}))
FA={'Alte_Binde':(.85,.25,.2),'Alte_Rock':(.3,.5,.3),'Alte_Weste':(.24,.40,.70),'Alte_Aermel':(.95,.9,.8),'JBoden':(.72,.60,.46),'JWasser':(.16,.50,.60),'JFels':(.42,.38,.46),'JStein':(.66,.60,.62),'JKorallen':(.85,.45,.42),'JTang':(.38,.58,.34),'JNadeln':(.45,.42,.52),'JSteg':(.50,.36,.28),'JStelzen':(.48,.35,.28),'JBruecken':(.48,.35,.28),'SHuette':(.55,.35,.35),'SLeute':(.55,.44,.50),'Alte_':(.24,.40,.70),'Alte_Haut':(.92,.72,.58),'Alte_Kopf':(.92,.72,.58),'Alte_Haare':(.97,.93,.90),'Alte_Schal':(.90,.70,.30),'Chef_':(.32,.20,.42),'Chef_Haut':(.86,.68,.58),'Chef_Kopf':(.86,.68,.58),'Chef_Haare':(.52,.55,.62),'Koerper':(.85,.66,.5),'Kopf':(.85,.66,.5),'Haare':(.12,.11,.16),'Bart':(.12,.11,.16),'Mondklinge':(.55,.6,.8),'Sonnenklinge':(.95,.5,.15),'JKette':(.45,.48,.55),'JD':(.18,.52,.58),'JDFaecher':(.90,.48,.42),'JDZaehne':(1,.96,.86),'JDZunge':(.90,.40,.52),'JDRachen':(.50,.10,.28),'JDAuge':(1.,.85,.35),'Lev':(.40,.34,.50),'JGischt':(.92,.97,1.),'JTropfen':(.45,.80,.95),'JStaub':(.85,.76,.62),'JGlut':(.45,1.,.92),'JFunk':(.8,1.,.95),'JStern':(.9,1.,1.),'JSpurM':(.9,.92,1.),'JSpurS':(1.,.70,.30),'Qualle':(.95,.90,.95),'QualleMagen':(1.,.35,.25),'JGlas':(.75,.90,1.),'JFisch':(.85,.60,.35),'JFeuer':(1.,.65,.2)}
kern.ein('j',TEXT,DAUER,st,LANG,Film,stell_kamera,FA,(.30,.30,.42),('JGischt','JTropfen','JStaub','JGlut','JFunk','JStern','JRing','JSpur','Qualle','JGlas','JWasser'),('SLeute','SHuette'),('JOhneWand','JOhneHaar'))
if __name__=='__main__': kern.start()
