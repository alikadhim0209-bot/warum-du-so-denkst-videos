"""Film „Bei jeder Luege wird es groesser“: Kneipe in einem umgedrehten Schiff. Blick nach +y, rechts = +x. Das Schiffsdach (Gruppe „huelle“) kann sich als Ganzes heben, Leuchter und Laternen haengen daran"""
from n_zelt import *
import s_ort as SO, d_raum as DR
DR.HOLZ.update(rumpf=('#7f5b48','#48314a','#251a38'),spant=('#936848','#543650','#2a1c38'),theke=('#a8703e','#5f3a42','#301d30'),tisch=('#b58250','#6b4448','#352236'),diele=('#77604f','#453748','#261c34'),lwand=('#86664c','#4b374c','#271d36'))
BW,KIEL,SO_,Y0,Y1=3.55,4.15,.90,-4.4,5.0          # halbe Breite, Kiel, Sockel, vorn, hinten
TISCH=dict(x=0.,y=.60,B=1.70,T=.85,h=.76); HTISCH=(2.34,-.15,.70); LEUCHTER=V(0.,1.25,2.98); THEKE=(-2.45,.9,4.3,1.02); TUER_X=2.15
def bogen(p):
    """p 0..1 von links unten ueber den Kiel nach rechts unten -> x,z"""
    a=math.pi*(1-p); c,s=math.cos(a),math.sin(a); return BW*math.copysign(abs(c)**.90,c),SO_+(KIEL-SO_)*max(s,0)**.82
def hoehe(x):
    x=min(abs(x)/BW,1); c=x**(1/.90); return SO_+(KIEL-SO_)*(1-c*c)**.41
def klotz(g,p,m):
    a,b,c=[q/2 for q in g]; o=mesh_ob('Klotz',[(p[0]+x*a,p[1]+y*b,p[2]+z*c) for x in(-1,1) for y in(-1,1) for z in(-1,1)],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],False); o.data.materials.append(m); return o
def leg(o,M): o.data.transform(M); return o
def ob_(O,name,kontur=.0032,eltern=None):
    for o in O:
        if 'rest' not in o.data.attributes: store_rest(o)
        if 'ton' not in o.data.attributes: o.data.attributes.new('ton','FLOAT','POINT')
    o=bund(O,name,kontur); o.parent=eltern; return o
def rumpf(H):
    q=random.Random(3); W=[]; n=44; D=.05; mat=hm('rumpf'); K=[bogen(p) for p in np.linspace(0,1,801)]; s_=np.r_[0,np.cumsum([math.dist(a,b) for a,b in zip(K,K[1:])])]; ort=lambda u: tuple(np.interp(u*s_[-1],s_,[k[j] for k in K]) for j in(0,1))
    for i in range(n):
        u=(i+.5)/n; (x,z),(xa,za),(xb,zb)=ort(u),ort(u-.3/n),ort(u+.3/n); b=s_[-1]/n-.010; br=V(xb-xa,0,zb-za).normalized(); nn=V(br.z,0,-br.x); nn=nn if nn.z*1+(-x)*0>-9 and nn.dot(V(x,0,z-1.6))>0 else -nn; y=Y0; k=0
        while y<Y1+.35: L=min(q.uniform(2.2,4.4),Y1+.4-y); L=L if Y1+.4-y-L>.7 else Y1+.4-y; W.append(brett(L-.012,b,D,mat,lage(x+nn.x*(.05+q.uniform(0,.010)),y+L/2,z+nn.z*.055,(0,1,0),tuple(br)),n=max(3,int(L*3)),m=3,krumm=.006)); y+=L
    R=ob_(W,'LRumpf',.0036,H); W=[]; sp=hm('spant')
    for y in np.arange(Y0+.35,Y1+.1,1.02):        # Spanten aus mehreren Stuecken, Kielknie oben
        for k in range(18):
            a,b=ort(k/18),ort((k+1)/18); A,B=V(a[0],y,a[1]),V(b[0],y,b[1]); m_=(A+B)/2; nn=V(-(B-A).z,0,(B-A).x).normalized(); nn=nn if nn.dot(V(0,y,1.6)-m_)>0 else -nn; W.append(brett((B-A).length+.045,.13,.13,sp,lage(*(m_+nn*.035),tuple(B-A),(0,1,0)),n=2,m=3,krumm=.004))
        for s in(-1,1): a,b=ort(.5+s*.09),ort(.5+s*.01); A,B=V(a[0],y,a[1]-.10),V(b[0],y,b[1]-.30); W.append(brett((B-A).length+.1,.10,.10,sp,lage(*((A+B)/2),tuple(B-A),(0,1,0)),n=2,m=3))
    W.append(brett(Y1-Y0+.3,.26,.22,sp,lage(0,(Y0+Y1)/2,KIEL-.13,(0,1,0),(1,0,0)),n=20,m=4,krumm=.012))
    for u in(.14,.30,.70,.86): x,z=ort(u); nn=(V(0,0,1.6)-V(x,0,z)).normalized(); W.append(brett(Y1-Y0+.2,.14,.06,sp,lage(x+nn.x*.13,(Y0+Y1)/2,z+nn.z*.13,(0,1,0),(nn.z,0,-nn.x)),n=18,m=3,krumm=.008))
    S_=ob_(W,'LSpanten',.0036,H); return [R,S_]
def sockel():
    """Feldsteinmauer, auf der das Schiff liegt"""
    st=toon('LStein','#8c8290','#4a4462','#242038',brush=.30,brush_scale=5,rim=.35,line_id=.24); mo=toon('LMoertel','#55495a','#2f2840','#191428',brush=.3,line_id=.22); W=[]; q=random.Random(8)
    def reihe(a,b,innen):
        d=(b-a).normalized(); L=(b-a).length
        for r in range(4):
            u=-q.uniform(0,.25); z=.01+r*.222
            while u<L: l=q.uniform(.28,.56); c=a+d*(u+l/2)+innen*q.uniform(-.02,.03); W.append(brett(l-.022,.205,.20,st,lage(c.x,c.y,z+.11+q.uniform(-.006,.006),tuple(d),(0,0,1)),n=4,m=4,krumm=.055)); u+=l
    reihe(V(-BW+.02,Y0,0),V(-BW+.02,Y1+.1,0),V(1,0,0)); reihe(V(BW-.02,Y0,0),V(BW-.02,Y1+.1,0),V(-1,0,0)); reihe(V(-BW,Y1+.06,0),V(TUER_X-.56,Y1+.06,0),V(0,-1,0)); reihe(V(TUER_X+.56,Y1+.06,0),V(BW,Y1+.06,0),V(0,-1,0)); reihe(V(-BW,Y0,0),V(BW,Y0,0),V(0,1,0))
    for s in(-1,1): W.append(klotz((.18,Y1-Y0,.9),(s*(BW+.03),(Y0+Y1)/2,.45),mo))
    W.append(klotz((TUER_X-.5+BW,.16,.9),((-BW+TUER_X-.5)/2,Y1+.10,.45),mo)); W.append(klotz((BW-TUER_X-.5,.16,.9),((BW+TUER_X+.5)/2,Y1+.10,.45),mo)); W.append(klotz((2*BW,.16,.9),(0,Y0-.04,.45),mo))
    for s in(-1,1): W.append(brett(Y1-Y0+.2,.26,.07,hm('balken'),lage(s*(BW-.02),(Y0+Y1)/2,SO_+.030,(0,1,0),(1,0,0)),n=20,m=3,krumm=.01))
    return ob_(W,'LSockel',.0034)
FENSTER=((-1.62,.80),(-.50,.96),(.66,.80)); FZ=(1.42,2.50)
def rueckwand():
    """Heck des Schiffs: senkrechte Bretter, drei Fenster, Tuerrahmen"""
    w=hm('lwand'); q=random.Random(5); W=[]; x=-BW+.02
    while x<BW-.05:
        b=q.uniform(.17,.24); b=min(b,BW-x); xm=x+b/2; zo=max(hoehe(x),hoehe(x+b))-.02; lo=SO_+.04; teile=[(lo,zo)]
        f=[F for F in FENSTER if abs(xm-F[0])<F[1]/2+b*.35]
        if f: teile=[(lo,FZ[0]-.03),(FZ[1]+.03,zo)]
        if abs(xm-TUER_X)<.48+b*.35: teile=[(2.06,zo)]
        for a,o in teile:
            if o-a>.05: W.append(brett(o-a,b-.008,.05,w,lage(xm,Y1+.04,(a+o)/2,(0,0,1),(1,0,0)),n=max(3,int((o-a)*4)),m=4,krumm=.006))
        x+=b
    WA=ob_(W,'LRueckwand',.0034); W=[]; ba=hm('spant')
    for s in(-1,1): W.append(brett(2.06,.12,.14,ba,lage(TUER_X+s*.535,Y1,1.03,(0,0,1),(1,0,0)),n=8))
    W.append(brett(1.25,.13,.15,ba,lage(TUER_X,Y1,2.085,(1,0,0),(0,0,1)),n=6)); W.append(brett(1.1,.20,.03,ba,lage(TUER_X,Y1+.02,.0,(1,0,0),(0,1,0)),n=6)); z0,z1=FZ; e=stoff('messing')
    for fx,fb in FENSTER:
        for s in(-1,1): W.append(brett(z1-z0+.10,.07,.12,ba,lage(fx+s*(fb/2+.01),Y1-.01,(z0+z1)/2,(0,0,1),(1,0,0)),n=5))
        for z in(z0,z1): W.append(brett(fb+.16,.085,.15 if z==z0 else .12,ba,lage(fx,Y1-.01,z,(1,0,0),(0,0,1)),n=5))
        for u in(-1/6,1/6): W.append(brett(z1-z0,.022,.03,ba,lage(fx+u*fb,Y1+.01,(z0+z1)/2,(0,0,1),(1,0,0)),n=4,m=2,krumm=.001))
        for v in(.25,.5,.75): W.append(brett(fb,.022,.03,ba,lage(fx,Y1+.01,z0+(z1-z0)*v,(1,0,0),(0,0,1)),n=4,m=2,krumm=.001))
    for z in(1.22,2.72): W.append(brett(2*BW*(.93 if z<2 else .80),.12,.05,ba,lage((-.35 if z<2 else 0),Y1-.01,z,(1,0,0),(0,0,1)),n=14)) if z>2 else W.append(brett(TUER_X-.6+BW-.15,.10,.05,ba,lage((TUER_X-.6-BW+.05)/2,Y1-.01,z,(1,0,0),(0,0,1)),n=14))
    RA=ob_(W,'LRahmen',.0032); gl=mat_new('LGlasM'); n=NT(gl.node_tree); uv=n.add('ShaderNodeTexCoord').outputs['Object']; d=n.add('ShaderNodeMapping',i={'Vector':uv,'Rotation':(0,.6,0),'Scale':(1.,1.,.25)}).outputs[0]; a=n.add('ShaderNodeTexNoise',i={'Vector':d,'Scale':5.,'Detail':2.}).outputs[0]; em=n.add('ShaderNodeEmission',i={'Color':hexc('#7f9ccc'),'Strength':.9}); tr=n.add('ShaderNodeBsdfTransparent'); mx=n.add('ShaderNodeMixShader',i={0:n.step(a,.52,.60,.10,.42),1:tr.outputs[0],2:em.outputs[0]}); n.add('ShaderNodeOutputMaterial',i={0:mx.outputs[0]}); gl.surface_render_method='BLENDED'
    V_=[];F=[]
    for fx,fb in FENSTER: a=len(V_); V_+=[(fx-fb/2,Y1+.03,z0),(fx+fb/2,Y1+.03,z0),(fx+fb/2,Y1+.03,z1),(fx-fb/2,Y1+.03,z1)]; F.append((a,a+1,a+2,a+3))
    g=mesh_ob('LGlas',V_,F,False); g.data.materials.append(gl); g.visible_shadow=False; return [WA,RA,g]
def tuerblatt():
    """Tuer, Ursprung an der Angel (rechts), oeffnet nach innen"""
    O=[]; t=hm('tuer')
    for k in range(5): O.append(brett(1.98,.186,.045,t,lage(-.095-k*.19,0,1.01,(0,0,1),(1,0,0)),n=9))
    for z in(.35,1.0,1.72): O.append(brett(.92,.11,.035,t,lage(-.475,-.038,z,(1,0,0),(0,0,1)),n=6)); O.append(brett(.52,.05,.010,stoff('eisen'),lage(-.27,-.060,z,(1,0,0),(0,0,1)),n=3))
    O.append(rohr([(-.86,-.055,1.06),(-.86,-.10,1.07),(-.86,-.115,1.0),(-.86,-.10,.93),(-.86,-.055,.94)],.011,stoff('eisen'),8)); o=ob_(O,'LTuer'); o.location=(TUER_X+.475,Y1-.03,0); return o
def krug(x,y,z,gr=1.,farbe=None,bier=True,name='LKrug',dr=0.):
    """Holzkrug mit Eisenreifen, Henkel und Schaum"""
    O=[dreh('K',[(.001,0),(.056,0),(.060,.012),(.055,.075),(.051,.140),(.046,.140),(.046,.118),(.001,.118)],hm('fass'),18)]+[dreh('R',[(r-.001,h-.007),(r+.0035,h-.006),(r+.0035,h+.006),(r-.001,h+.007)],stoff('messing'),22) for r,h in((.0595,.022),(.0535,.108))]+[rohr([(.050,0,.116),(.084,0,.118),(.098,0,.095),(.096,0,.055),(.078,0,.034),(.056,0,.036)],.0095,hm('fass'),8)]
    if bier: q=random.Random(int(x*90+y*31)); sm=bpy.data.materials.get('LSchaum') or toon('LSchaum','#fff4dc','#d8b49a','#8a6470',rim=.4,brush=.05,line_id=.61); O+=[dreh('S',[(.001,.118),(.045,.120),(.050,.140),(.044,.157),(.020,.166),(.001,.167)],sm,14)]+[bewegt(dreh('S',[(.001,-.014),(.012,-.008),(.014,.002),(.009,.012),(.001,.014)],sm,8),T_(.038*math.cos(a),.038*math.sin(a),.152+q.uniform(-.006,.008))) for a in np.arange(0,6.2,.9)]
    o=ob_(O,name,.0020); o.matrix_world=T_(x,y,z)@Matrix.Rotation(rad(dr),4,'Z')@Matrix.Scale(gr,4); return o
def tischplatte():
    T=TISCH; O=[]; t=hm('tisch'); n=5
    for k in range(n): O.append(brett(T['B'],T['T']/n-.006,.05,t,lage(T['x'],T['y']-T['T']/2+T['T']*(k+.5)/n,T['h']-.025,(1,0,0),(0,1,0)),n=12,krumm=.007))
    for s in(-1,1): O.append(brett(T['B']-.16,.10,.03,t,lage(T['x'],T['y']+s*(T['T']/2-.07),T['h']-.10,(1,0,0),(0,0,1)),n=8)); O.append(brett(T['T']-.16,.10,.03,t,lage(T['x']+s*(T['B']/2-.09),T['y'],T['h']-.10,(0,1,0),(0,0,1)),n=6))
    for sx in(-1,1):
        for sy in(-1,1): O.append(brett(T['h']-.05,.085,.085,t,lage(T['x']+sx*(T['B']/2-.10),T['y']+sy*(T['T']/2-.09),(T['h']-.05)/2,(0,0,1),(1,0,0)),n=5))
    return ob_(O,'LTisch')
def hocker(x,y,z=0.,rot=(0,0,0),r=.17,h=.46,name='LHocker'):
    O=[dreh('S',[(.001,h-.045),(r-.01,h-.045),(r,h-.030),(r,h-.008),(r-.012,h),(.001,h)],hm('tisch'),22)]; 
    for k in range(3): a=2.1*k+.4; c,s=math.cos(a),math.sin(a); O.append(rohr([(c*r*.62,s*r*.62,h-.04),(c*r*1.05,s*r*1.05,0)],[.021,.017],hm('tisch'),9))
    O.append(rohr([(math.cos(2.1*k+.4)*r*.86,math.sin(2.1*k+.4)*r*.86,.17) for k in(0,1,2,3)],.011,hm('tisch'),7)); o=ob_(O,name,.0026); o.matrix_world=T_(x,y,z)@Matrix.Rotation(rad(rot[2]),4,'Z')@Matrix.Rotation(rad(rot[0]),4,'X')@Matrix.Rotation(rad(rot[1]),4,'Y'); return o
def kerze(h=.11,r=.019,name='LKerze',unten=True):
    w=bpy.data.materials.get('LWachs') or toon('LWachs','#fbe7c0','#c98f72','#6e4258',rim=.5,brush=.06,line_id=.58); O=[dreh('K',[(.001,0),(r*1.15,0),(r,h*.3),(r*.97,h*.94),(r*.80,h),(.001,h*.985)],w,14)]+[rohr([(math.cos(a)*r*1.0,math.sin(a)*r*1.0,h*.96),(math.cos(a)*r*1.12,math.sin(a)*r*1.12,h*l),(math.cos(a)*r*1.14,math.sin(a)*r*1.14,h*l*.9)],[.0035,.0045,.006],w,7) for a,l in((.4,.55),(2.3,.35),(4.2,.68))]+[rohr([(0,0,h*.98),(.001,0,h+.012)],.0016,toon('NDocht','#33221e','#1a1016','#0a060c',rim=0),5)]
    if unten: O.append(dreh('T',[(.001,-.002),(r*2.1,-.002),(r*2.4,.010),(r*2.2,.010),(r*1.9,.003),(.001,.003)],stoff('messing'),20))
    o=ob_(O,name,.0016); return o
class Lichter:
    """alle Kerzen- und Laternenflammen: (Elternteil oder None, Ort); flackern, koennen wehen oder ausgehen"""
    def __init__(s): s.L=[]; s.f0=None
    def dazu(s,ort,eltern=None,gr=1.):
        f=flamme() if s.f0 is None else kopie(s.f0); s.f0=s.f0 or f; f.parent=None; s.L.append((f,Vector(ort),eltern,gr)); return f
    def setze(s,t,wind=(0,0,0),an=1.):
        bpy.context.view_layer.update(); w=Vector(wind)
        for i,(f,p,e,g) in enumerate(s.L):
            o=(e.matrix_world@p) if e else p; z=1+.10*math.sin(t*11+i*2.1)+.07*math.sin(t*19.3+i*5); ax=w+Vector((.10*math.sin(t*5+i*1.7),.08*math.sin(t*6.1+i),1)); R=Vector((0,0,1)).rotation_difference(ax.normalized()).to_matrix().to_4x4(); a=an(i) if callable(an) else an; f.matrix_world=T_(*o)@R@Matrix.Diagonal((g*a,g*a,g*a*z*min(1.6,ax.length),1)) if a>.02 else Matrix.Scale(.0001,4)
def steuerrad(H,LI):
    """Kronleuchter aus einem Steuerrad an einer Kette; Ursprung am Haken im Kiel, Rad haengt darunter"""
    e=leer('LLeuchter'); e.parent=H; haken=V(LEUCHTER.x,LEUCHTER.y,KIEL-.22); e.location=haken; d=haken.z-LEUCHTER.z; h=hm('spant'); m=stoff('messing'); ei=stoff('eisen'); O=[]; R=.56
    O.append(rohr([(math.cos(a)*R,math.sin(a)*R,-d) for a in np.linspace(0,2*math.pi,49)],.040,h,10,'Rad',1.1)); O.append(dreh('N',[(.001,-d-.07),(.07,-d-.06),(.10,-d),(.07,-d+.06),(.001,-d+.07)],h,20)); [O.append(rohr([(math.cos(a)*(R+b),math.sin(a)*(R+b),-d+z) for a in np.linspace(0,2*math.pi,49)],.006,m,6)) for b,z in((0,.042),(0,-.042))]
    for k in range(8): a=k*math.pi/4; c,s=math.cos(a),math.sin(a); O.append(rohr([(c*.08,s*.08,-d),(c*.30,s*.30,-d),(c*.53,s*.53,-d)],[.022,.028,.020],h,9)); O.append(rohr([(c*.58,s*.58,-d),(c*.63,s*.63,-d),(c*.70,s*.70,-d),(c*.76,s*.76,-d),(c*.78,s*.78,-d)],[.017,.021,.029,.024,.008],h,10))
    for k in range(3): a=k*2.094+.3; O.append(rohr([(0,0,-.34),(math.cos(a)*R*.98,math.sin(a)*R*.98,-d+.04)],.008,ei,6))
    z=.0; k=0
    while z>-.33: O.append(rohr([tuple(Matrix.Rotation(k*math.pi/2,3,'Z')@V(math.cos(a)*.020,0,z-.030+math.sin(a)*.034)) for a in np.linspace(0,2*math.pi,13)],.006,ei,6)); z-=.050; k+=1
    o=ob_(O,'LLeuchterRad',.0030,e); 
    for k in range(8): a=k*math.pi/4+math.pi/8; c=kerze(.13,.022) if k==0 else kopie(bpy.data.objects['LKerze0']); c.name=f'LKerze{k}'; c.parent=e; c.location=(math.cos(a)*R,math.sin(a)*R,-d+.046); LI.dazu((math.cos(a)*R,math.sin(a)*R,-d+.046+.142),e,1.25)
    return e
def laterne(eltern,ort,LI,name):
    e=leer(name); e.parent=eltern; e.location=ort; m=stoff('messing'); O=[dreh('D',[(.001,-.10),(.018,-.105),(.030,-.13),(.075,-.165),(.080,-.18),(.001,-.18)],m,18),dreh('B',[(.001,-.40),(.070,-.40),(.078,-.385),(.066,-.37),(.001,-.37)],m,18),rohr([(0,0,0),(0,0,-.06)],.006,stoff('eisen'),6),rohr([(.028*math.cos(a),0,-.085+.028*math.sin(a)) for a in np.linspace(0,6.283,13)],.005,m,6)]
    for k in range(6): a=k*1.0472; O.append(rohr([(math.cos(a)*.066,math.sin(a)*.066,-.375),(math.cos(a)*.066,math.sin(a)*.066,-.175)],.0055,m,6))
    o=ob_(O,name+'M',.0022,e); g=bpy.data.materials.get('LLatGlas')
    if not g: g=mat_new('LLatGlas'); n=NT(g.node_tree); lw=n.add('ShaderNodeLayerWeight',i={'Blend':.35}).outputs['Facing']; em=n.add('ShaderNodeEmission',i={'Color':n.mix(n.step(lw,.2,.9),hexc('#fff0b0'),hexc('#ff9a3c')),'Strength':1.5}); n.add('ShaderNodeOutputMaterial',i={0:em.outputs[0]}); a=n.add('ShaderNodeOutputAOV'); a.aov_name='ID'; a.inputs[1].default_value=.59
    z=dreh(name+'Glas',[(.060,-.37),(.063,-.30),(.063,-.24),(.058,-.18)],g,18); z.parent=e; z.visible_shadow=False; e['licht']=1; return e
def schild(name,M,B,bild='hell',rand=True,mat='balken',dicke=.05,deck=.95,eltern=None):
    """Brett oder Tafel mit gemaltem Zeichen; M: Mitte, x rechts, y hoch, z zum Betrachter"""
    im=bpy.data.images.load(f'{WD}/wz/{bild}.png',check_existing=True); H=B*im.size[1]/im.size[0]; b_=B*1.14; h_=H*1.34; O=[brett(b_,h_/3-.004,dicke,hm(mat),lage(0,(k-1)*h_/3,0),n=10,krumm=.008) for k in range(3)]
    if rand: O+=[brett(b_+.05,.045,dicke+.02,hm('spant'),lage(0,s*(h_/2+.010),0),n=8,m=3) for s in(-1,1)]+[brett(h_+.05,.045,dicke+.02,hm('spant'),lage(s*(b_/2+.010),0,0,(0,1,0),(1,0,0)),n=5,m=3) for s in(-1,1)]
    for o in O: o.data.transform(M)
    t=ob_(O,name,.0030,eltern); z=dicke/2+.007; p=mesh_ob(name+'Bild',[tuple(M@V(x,y,z)) for x,y in((-B/2,-H/2),(B/2,-H/2),(B/2,H/2),(-B/2,H/2))],[(0,1,2,3)],False); m=bpy.data.materials.get('LSchildM'+bild)
    if not m:
        m=mat_new('LSchildM'+bild); n=NT(m.node_tree); at=n.add('ShaderNodeAttribute',attribute_name='uv').outputs['Vector']; ti=n.add('ShaderNodeTexImage',image=im,extension='CLIP',interpolation='Cubic'); n.l.new(at,ti.inputs[0]); w=n.add('ShaderNodeTexNoise',i={'Vector':n.add('ShaderNodeTexCoord').outputs['Object'],'Scale':30.,'Detail':3.}).outputs[0]
        dif=n.add('ShaderNodeBsdfDiffuse',i={'Color':(1,1,1,1)}); s2=n.add('ShaderNodeShaderToRGB',i={0:dif.outputs[0]}); bw=n.add('ShaderNodeRGBToBW',i={0:s2.outputs[0]}).outputs[0]; e=n.add('ShaderNodeEmission',i={'Color':ti.outputs[0]}); n.l.new(n.step(bw,.02,.30,.45,1.),e.inputs[1]); tr=n.add('ShaderNodeBsdfTransparent'); mx=n.add('ShaderNodeMixShader',i={0:n.math('MULTIPLY',ti.outputs[1],n.step(w,.28,.34,.45,deck)),1:tr.outputs[0],2:e.outputs[0]}); n.add('ShaderNodeOutputMaterial',i={0:mx.outputs[0]}); m.surface_render_method='DITHERED'; av=n.add('ShaderNodeOutputAOV'); av.aov_name='ID'; av.inputs[1].default_value=.30
    p.data.materials.append(m); at=p.data.attributes.new('uv','FLOAT_VECTOR','POINT'); at.data.foreach_set('vector',np.array([(0,0,0),(1,0,0),(1,1,0),(0,1,0)],np.float32).ravel()); p.parent=eltern; p.visible_shadow=False; return [t,p]
def faesschen(M,r=.135,L=.30,bild='hell',B=.195):
    """kleines Bierfass auf einem Bock, liegt quer (Achse x); Zeichen auf dem Bauch nach vorn"""
    n=14; pr=lambda x: r*(1-.16*(2*x/L)**2); O=[]
    for k in range(n):
        a0,a1=2*math.pi*(k+.04)/n,2*math.pi*(k+.96)/n; V_=[];RE=[]; nz=8
        for j in range(nz+1):
            x=-L/2+L*j/nz
            for a,t in((a0,0),((a0+a1)/2,0),(a1,0),(a1,.02),(a0,.02)): q=pr(x)-t; V_.append((x,math.cos(a)*q,math.sin(a)*q)); RE.append((x+k*3.1,(a-a0)*r+k,t))
        o=mesh_ob('D',V_,[(j*5+i,j*5+(i+1)%5,(j+1)*5+(i+1)%5,(j+1)*5+i) for j in range(nz) for i in range(5)]+[(4,3,2,1,0),tuple(nz*5+i for i in range(5))],False); o.data.materials.append(hm('fass')); at=o.data.attributes.new('rest','FLOAT_VECTOR','POINT'); at.data.foreach_set('vector',np.array(RE,np.float32).ravel()); at=o.data.attributes.new('ton','FLOAT','POINT'); at.data.foreach_set('value',np.full(len(V_),(k*.37)%1,np.float32)); O.append(o)
    Rx=Matrix.Rotation(rad(90),4,'Y'); O+=[leg(dreh('R',[(pr(x-.008)+.001,x-.010),(pr(x)+.005,x-.009),(pr(x)+.005,x+.009),(pr(x+.008)+.001,x+.010)],stoff('messing'),30),Rx) for x in(-L*.47,-L*.36,L*.36,L*.47)]+[leg(dreh('S',[(.001,s*(L/2-.02)),(pr(L/2)-.01,s*(L/2-.02))],hm('fass'),20),Rx) for s in(-1,1)]
    O+=[brett(.24,.045,.05,hm('balken'),lage(s*L*.28,0,-r-.005,(0,1,0),(1,0,0)),n=3,m=3) for s in(-1,1)]; O+=[brett(.05,.045,.045,hm('balken'),lage(s*L*.28,q*.09,-r+.030,(0,1,0),(1,0,0)),n=2,m=3) for s in(-1,1) for q in(-1,1)]
    O.append(rohr([(0,0,r-.01),(0,0,r+.022)],[.018,.013],hm('balken'),10)); o=ob_(O,'LFaesschen',.0022); o.matrix_world=M
    if not bild: return o,None
    im=bpy.data.images.load(f'{WD}/wz/{bild}.png',check_existing=True); H=B*im.size[1]/im.size[0]; nu,nv=16,12; V_=[];U=[]
    for j in range(nv+1):
        for i in range(nu+1): u,v=i/nu,j/nv; x=(u-.5)*B; q=pr(x)+.0065; a=rad(180)-(rad(14)+(v-.5)*H/r); V_.append((x,math.cos(a)*q,math.sin(a)*q)); U.append((u,v,0))
    p=mesh_ob('LFassBild',V_,[(j*(nu+1)+i,j*(nu+1)+i+1,(j+1)*(nu+1)+i+1,(j+1)*(nu+1)+i) for j in range(nv) for i in range(nu)]); p.data.materials.append(bpy.data.materials['LSchildM'+bild]); at=p.data.attributes.new('uv','FLOAT_VECTOR','POINT'); at.data.foreach_set('vector',np.array(U,np.float32).ravel()); p.visible_shadow=False
    o.matrix_world=M; p.matrix_world=M; return o,p
def theke(LI):
    x,y0,y1,h=THEKE; O=[]; t=hm('theke')
    k=y0
    while k<y1-.05: O.append(brett(h-.10,.19,.04,t,lage(x+.26,k+.10,(h-.1)/2,(0,0,1),(0,1,0)),n=5)); k+=.20
    for s in range(3): O.append(brett(y1-y0+.16,.20,.055,hm('tisch'),lage(x-.17+s*.205,(y0+y1)/2,h-.025,(0,1,0),(1,0,0)),n=14,krumm=.008))
    O.append(brett(.56,h-.10,.04,t,lage(x,y0+.02,(h-.1)/2,(1,0,0),(0,0,1)),n=5)); O+=[brett(y1-y0,.06,.05,hm('spant'),lage(x+.295,(y0+y1)/2,z,(0,1,0),(0,0,1)),n=12,m=3) for z in(.10,.55,h-.11)]; ob_(O,'LTheke')
    W=[]; rx=-3.08          # Regal mit Flaschen, Kruegen, Kaese
    for z in(.35,.95,1.35,1.72): W.append(brett(3.3,.28,.035,hm('theke'),lage(rx,2.65,z,(0,1,0),(1,0,0)),n=12))
    for y in(1.02,2.12,3.22,4.28): W.append(brett(1.85,.28,.035,hm('theke'),lage(rx,y,.93,(0,0,1),(1,0,0)),n=7))
    ob_(W,'LRegal'); q=random.Random(7); F=[]; C=['#3f7a5a','#b0662c','#6a4a9a','#2f6a86','#a83a3a','#c79a3a','#4a8a4a']
    for z in(.968,1.368,1.738):
        y=1.12
        while y<4.2:
            if abs((y-1.02)%1.10)<.07 or abs((y-1.02)%1.10)>1.04: y+=.08; continue
            r=q.uniform(.030,.045); f=flasche(rx+q.uniform(-.04,.05),y,z,q.choice(C),q.uniform(.17,.27),r); F.append(f); y+=r*2+q.uniform(.015,.06)
    ob_(F,'LFlaschen',.0018)
    for z,y in((.385,1.45),(.385,2.6),(.385,3.7)):
        f,_=faesschen(T_(rx+.02,y,z+.15)@Matrix.Rotation(rad(90),4,'Z'),.13,.32,None); 
    K=[krug(x+.10,y_,h,1.,dr=a,name='LThekenkrug') for y_,a in((1.35,20),(1.52,-60),(3.0,140),(3.85,10))]
    # grosser Suppentopf auf einem Dreibein ueber Glut, steht auf der Theke
    ei=toon('LTopf','#565a70','#2a2c44','#12131f',rim=.8,spec=.25,brush=.2,line_id=.56); tx,ty=x+.02,2.15; P=[dreh('T',[(.001,.05),(.10,.055),(.165,.10),(.190,.17),(.180,.25),(.160,.285),(.172,.300),(.160,.306),(.148,.285),(.001,.262)],ei,34)]+[rohr([(math.cos(a)*.12,math.sin(a)*.12,.08),(math.cos(a)*.15,math.sin(a)*.15,0)],.012,ei,7) for a in(.5,2.6,4.7)]+[rohr([(0,s*.168,.27),(0,s*.215,.285),(0,s*.215,.245),(0,s*.180,.235)],.010,ei,7) for s in(-1,1)]; sp=toon('LSuppe','#c9823a','#7a3f34','#3a1c28',rim=.3,spec=.4,brush=.25,brush_scale=30,line_id=.57); P.append(dreh('S',[(.001,.266),(.150,.266)],sp,30)); P+=[bewegt(dreh('B',[(.001,-.02),(.020,-.008),(.018,.010),(.001,.018)],toon('LMoehre','#e8702c','#8a3430','#40182c',line_id=.58),8),T_(a,b,.268)) for a,b in((.05,.03),(-.06,.05),(-.02,-.07),(.08,-.05))]; s=ob_(P,'LSuppentopf',.0024); s.location=(tx,ty,h)
    k=kerze(.16,.024,'LThekenkerze'); k.location=(x+.05,1.12,h); LI.dazu((x+.05,1.12,h+.172)); return dict(topf=V(tx,ty,h+.27),kruege=K)
def netz_(ecken,nu,nv,durch,name,eltern=None):
    """Fischernetz zwischen vier Ecken, haengt durch, mit Korken"""
    a,b,c,d=[Vector(e) for e in ecken]; P=lambda u,v: a.lerp(b,u).lerp(d.lerp(c,u),v)+V(0,0,-durch*math.sin(math.pi*u)*math.sin(math.pi*(.15+.7*v))); O=[]; m=toon('LNetz','#b9a184','#6a5260','#33263c',brush=.3,rim=.2,line_id=.32)
    for i in range(nu+1): O.append(rohr([tuple(P(min(1,max(0,(i+ (j%2)*.5)/nu)),j/nv)) for j in range(nv+1)],.0042,m,4)); O.append(rohr([tuple(P(min(1,max(0,(i- (j%2)*.5)/nu)),j/nv)) for j in range(nv+1)],.0042,m,4))
    k=toon('LKork','#d08a4a','#7a4838','#3a2030',brush=.3,line_id=.33); O.append(rohr([tuple(P(u,0)) for u in np.linspace(0,1,14)],.009,stoff('seil'),6)); O+=[bewegt(dreh('K',[(.001,-.025),(.026,-.018),(.030,0),(.026,.018),(.001,.025)],k,10),T_(*P(u,0))) for u in np.linspace(.08,.92,7)]; return ob_(O,name,.0016,eltern)
def spuren():
    """nasse kleine Pfotenspuren von der Tuer zum Tisch und Pfuetzen"""
    m=mat_new('LNassM'); n=NT(m.node_tree); gl=n.add('ShaderNodeBsdfGlossy',i={'Color':(.55,.62,.85,1),'Roughness':.12}); g2=n.add('ShaderNodeShaderToRGB',i={0:gl.outputs[0]}); gv=n.add('ShaderNodeRGBToBW',i={0:g2.outputs[0]}).outputs[0]; c=n.mix(n.step(gv,.25,.5,0,.8),hexc('#2a2038'),hexc('#c8b8d8')); e=n.add('ShaderNodeEmission',i={'Color':c}); tr=n.add('ShaderNodeBsdfTransparent'); mx=n.add('ShaderNodeMixShader',i={0:.62,1:tr.outputs[0],2:e.outputs[0]}); n.add('ShaderNodeOutputMaterial',i={0:mx.outputs[0]}); m.surface_render_method='BLENDED'; V_=[];F=[]
    def fl(x,y,a,b,w,k=16):
        i0=len(V_); c,s=math.cos(w),math.sin(w); V_.append((x,y,.0115)); q=random.Random(int(x*999))
        for j in range(k): t=2*math.pi*j/k; f=1+.10*q.uniform(-1,1); u,v=math.cos(t)*a*f,math.sin(t)*b*f; V_.append((x+u*c-v*s,y+u*s+v*c,.0115))
        F.extend((i0,i0+1+j,i0+1+(j+1)%k) for j in range(k))
    A,B=V(TUER_X-.05,Y1-.25,0),V(.35,1.25,0); N=17
    for i in range(N):
        p=A.lerp(B,i/(N-1))+V(.16*math.sin(i*.5),0,0); d=(B-A).normalized(); w=math.atan2(d.y,d.x); s=(-1)**i; c=p+V(-d.y,d.x,0)*.06*s; fl(c.x,c.y,.042,.034,w); [fl(c.x+math.cos(w+r)*.058,c.y+math.sin(w+r)*.058,.015,.013,w,9) for r in(-.5,0,.5)]
    fl(TUER_X-.05,Y1-.45,.42,.24,0,30); fl(TUER_X-.45,Y1-.9,.16,.10,.5,20); o=mesh_ob('LSpuren',V_,F,False); o.data.materials.append(m); o.visible_shadow=False; return o
GAST=[]
def _last(art):
    """was die Gaeste in beiden Haenden halten (Handabstand .32): Tablett mit Kruegen, Faesschen, Brot"""
    if art in(0,3): O=[dreh('T',[(.001,.135),(.150,.135),(.162,.160),(.155,.160),(.145,.146),(.001,.146)],hm('tisch'),26)]; K=[krug(0,0,0,.92,name='LGastkrug',bier=True) for _ in range(3)]; [[k.modifiers.clear(),k.data.transform(T_(a,b,.147)@Matrix.Rotation(c,4,'Z')@Matrix.Scale(.92,4))] for k,(a,b,c) in zip(K,((-.07,.03,2),(.07,.03,.4),(0,-.07,4)))]; O+=K
    elif art==1:
        f,p=faesschen(Matrix(),.115,.28,None); f.modifiers.clear(); f.data.transform(T_(0,0,.16)); O=[f]
    else: O=[dreh('T',[(.001,.10),(.10,.10),(.150,.15),(.160,.175),(.150,.178),(.135,.155),(.001,.13)],hm('fass'),26)]+[SO.ton_(q) for q in SO.brot(-.02,.02,.14,20,'laib',bpy.data.materials.get('SKruste') or toon('SKruste','#c9803c','#7a4230','#35182a',brush=.16,brush_scale=14,rim=.5,line_id=.58),bpy.data.materials.get('SKrume') or toon('SKrume','#f0c98a','#a8704a','#5a3438',rim=.3,line_id=.60))]
    for o in O: o.matrix_world=Matrix(); SO.ton_(o)
    return O
def gaeste():
    SO.korb=_last; return SO.dorfleute()
def bauen(leute=True):
    s={}; LI=Lichter(); s['licht']=LI; H=leer('LHuelle'); s['huelle']=H; q=random.Random(1); W=[]; x=-BW-.05
    while x<BW: b=q.uniform(.17,.23); W.append(brett(Y1-Y0+.3,b-.008,.05,hm('diele'),lage(x+b/2,(Y0+Y1)/2,-.018+q.uniform(-.002,.002),(0,1,0),(1,0,0)),n=26,m=4,krumm=.006)); x+=b
    ob_(W,'LBoden'); rumpf(H); sockel(); rueckwand(); s['tuer']=tuerblatt(); tischplatte(); im=Matrix(((1,0,0,-.50),(0,0,-1,Y1-.10),(0,1,0,3.16),(0,0,0,1))); s['schild']=schild('LSchild',im,1.45); s['theke']=theke(LI); s['leuchter']=steuerrad(H,LI); spuren()
    s['laternen']=[laterne(H,p,LI,f'LLaterne{i}') for i,p in enumerate((V(-2.35,-.02,2.72),V(2.30,2.02,2.75),V(-1.55,4.10,3.05),V(1.9,-2.1,2.95)))]
    # Namensschild des Schiffs ueber den Fenstern, grosses Zeichen
    s['fass1'],s['fass1b']=faesschen(T_(-.50,.80,TISCH['h']+.165)@Matrix.Rotation(rad(10),4,'Z'))
    for x,y,a,g in((3.05,1.55,-130,1.),(3.12,2.25,0,1.)): f=DR.fass(x,y,.30*g,.84*g)
    f=DR.fass(3.08,1.9,.28,.80); f.location.z=.86; DR.fass_zeichen(None,3.08,1.9,.28,.80,az=-142,bild='hell',B=.44); bpy.data.objects['FassZeichen'].location.z=.86
    DR.fass(-3.0,-1.55,.31,.86); DR.fass(-3.02,-2.35,.31,.86); DR.fass(-.95,4.45,.30,.84); DR.fass(.95,4.55,.29,.80); kiste(-1.72,4.55); k=kiste(0,0,.5,.36,.36); k.matrix_world=T_(-1.70,4.52,.445)@Matrix.Rotation(rad(14),4,'Z')
    # Ecke des Helden: Fass als Tisch, Suppe, Kerze
    hx,hy,hh=HTISCH; f=DR.fass(hx,hy,.33,hh); bb=[dreh('P',[(.001,0),(.40,0),(.41,.012),(.41,.03),(.40,.040),(.001,.040)],hm('tisch'),36)]; o=ob_(bb,'LHeldplatte',.003); o.location=(hx,hy,hh-.005); s['hplatte']=hh+.035; z=s['hplatte']; to=toon('LSchale','#b0603e','#5a2c34','#281524',rim=.7,spec=.2,brush=.12,line_id=.57); S_=ob_([dreh('S',[(.001,0),(.045,0),(.050,.012),(.088,.045),(.098,.072),(.092,.074),(.080,.050),(.001,.042)],to,30),dreh('I',[(.001,.060),(.086,.060)],bpy.data.materials['LSuppe'],28)],'LHeldschale',.0020); S_.location=(hx-.06,hy-.13,z); s['schale']=S_
    k=kerze(.14,.022,'LHeldkerze'); k.location=(hx+.17,hy+.13,z); LI.dazu((hx+.17,hy+.13,z+.152)); s["hocker"]=hocker(hx+.76,hy-.05); k=kerze(.12,.022,'LTischkerze'); k.location=(.58,.86,TISCH['h']); LI.dazu((.58,.86,TISCH['h']+.132))
    # Unordnung: umgefallene Hocker, Krug mit auslaufendem Bier, Becher
    hocker(-1.15,1.35,.165,(88,0,35)); hocker(1.28,1.55,.168,(-90,0,-60)); hocker(-1.45,-.55,0,(0,0,15)); hocker(1.10,-.95,.165,(90,0,140)); s['krug']=krug(.40,.42,TISCH['h'],1.,name='LKrugKipp',bier=False); s['krug'].matrix_world=T_(.44,.36,TISCH['h']+.060)@Matrix.Rotation(rad(205),4,'Z')@Matrix.Rotation(rad(88),4,'X')@Matrix.Rotation(rad(-100),4,'Z'); krug(-.68,.40,TISCH['h'],1.,dr=150)
    # Netze, Anker, Rettungsringe, Ruder, Bilder
    netz_(((3.05,3.0,2.35),(3.05,-.6,2.35),(1.6,-.6,3.55),(1.6,3.0,3.55)),12,7,.28,'LNetz1',H); netz_(((-3.0,-.4,2.30),(-2.95,-3.6,2.35),(-1.5,-3.6,3.6),(-1.5,-.4,3.6)),11,7,.25,'LNetz2',H)
    ei=stoff('rost'); A=[rohr([(0,0,.55),(0,0,-.55)],[.032,.042],ei,10),rohr([(.055*math.cos(a),0,.62+.055*math.sin(a)) for a in np.linspace(0,6.283,15)],.014,ei,7),rohr([(-.20,0,.42),(.20,0,.42)],.022,ei,8),rohr([(.40*math.sin(a),0,-.10-.45*math.cos(a)) for a in np.linspace(-1.25,1.25,17)],[.012+.030*(1-abs(a)/1.25) for a in np.linspace(-1.25,1.25,17)],ei,9)]+[rohr([(s*.42,0,-.20),(s*.34,0,-.10),(s*.31,0,-.02)],[.045,.040,.006],ei,8,'F',.5) for s in(-1,1)]; a=ob_(A,'LAnker',.003); a.matrix_world=T_(1.28,Y1-.10,2.05)@Matrix.Rotation(rad(12),4,'Y')@Matrix.Scale(.62,4)
    [ob_([rohr([(-1.0,0,0),(.55,0,0)],.019,hm('tisch'),8),brett(.46,.13,.022,hm('tisch'),lage(.76,0,0),n=4)],f'LRuder{i}',.0026).__setattr__('matrix_world',T_(*p)@Matrix.Rotation(rad(w),4,'Y')) for i,(p,w) in enumerate((((-2.65,Y1-.12,1.95),-62),((-2.35,Y1-.14,1.98),-118)))]
    for i,(x,z,f) in enumerate(((2.15,2.62,'#c2383a'),)):       # Rettungsring ueber der Tuer
        rm=toon('LRing',f,'#5c1a34','#2a0c20',line_id=.44,brush=.2); wm=toon('LRingW','#f2e6d2','#a08c9a','#50425e',line_id=.45,brush=.2); O=[rohr([(.20*math.cos(t),0,.20*math.sin(t)) for t in np.linspace(a,a+math.pi/4,9)],.052,(rm if k%2 else wm),12) for k,a in enumerate(np.arange(0,6.28,math.pi/4))]; o=ob_(O,'LRettung',.003); o.location=(x,Y1-.08,z)
    t=SO.ton_; seil=[tube([Vector(p) for p in [(x_,y_,3.45-.35*math.sin(math.pi*u)) for u in np.linspace(0,1,15) for x_,y_ in[(-2.1+4.2*u,-1.1)]]],[.012]*15,stoff('seil'),6,'S')]; ob_(seil,'LSeil',.002,H)
    f=blatt('LKarte',bildstoff('LKarteM',karte_bild()),T_(0,0,0),.95,.68); f.matrix_world=T_(1.5,Y0+.10,1.8)@Matrix.Rotation(rad(180),4,'Z')@Matrix.Rotation(rad(90),4,'X')
    W=[]; x=-BW+.02           # Vorderwand
    while x<BW-.05: b=min(q.uniform(.17,.24),BW-x); zo=max(hoehe(x),hoehe(x+b))-.02; W.append(brett(zo-.93,b-.008,.05,hm('lwand'),lage(x+b/2,Y0+.02,(.93+zo)/2,(0,0,1),(1,0,0)),n=max(3,int((zo-.9)*3)),m=4)); x+=b
    ob_(W,'LVorderwand',.0034)
    if leute: s['gast']=gaeste()
    return s
def licht_probe():
    sc=bpy.context.scene; sun((38,0,-28),.9,'#7f9be0'); P=[punktlicht('LLeuchte','#ffb060',.25),punktlicht('LThekL','#ff9a50',.15),punktlicht('LHeldL','#ffa050',.12)]; P[0].location=LEUCHTER+V(0,-.1,-.15); P[0].data.energy=95; P[1].location=(-2.2,1.0,1.9); P[1].data.energy=40; P[2].location=(2.6,-.3,1.55); P[2].data.energy=28; k=sun((-62,0,-20),1.1,'#8fa8f0',name='Kante'); k.data.use_shadow=False; k2=sun((70,0,25),.55,'#ffb880',name='Auf'); k2.data.use_shadow=False
if __name__=='__main__':
    import cv2,time; t0=time.time(); sc=bpy.context.scene
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    setup((540,960),2,'#4a4468',.50); S=bauen('leute' in sys.argv); print('GEBAUT',time.time()-t0,len(bpy.data.objects),flush=True); licht_probe(); S['tuer'].rotation_euler=(0,0,rad(38)); R=[]; HUB=Matrix()
    BL=[((.10,-1.05,1.12),(0,.7,1.12),25,0),((1.2,-3.6,1.7),(-.5,2.,1.6),20,0),((-1.2,.2,1.5),(2.7,-.5,1.15),25,0),((0,-3.9,1.5),(0,2.5,2.9),19,1)]
    for n,(loc,ziel,li,h) in enumerate(BL):
        S['huelle'].matrix_world=T_(0,1.2*h,1.15*h)@T_(0,Y1,SO_)@Matrix.Rotation(rad(-9*h),4,'X')@T_(0,-Y1,-SO_); S['licht'].setze(0.); kamera(V(*loc),V(*ziel),li); sc.render.film_transparent=False; sc.render.image_settings.file_format='PNG'; sc.render.filepath=f'/dev/shm/lo{n}.png'; bpy.ops.render.render(write_still=True); (bpy.ops.render.render(write_still=True) if n==0 else 0); R.append(cv2.imread(f'/dev/shm/lo{n}.png')); print('BILD',n,time.time()-t0,flush=True)
    cv2.imwrite(sys.argv[1],np.hstack(R)); print('FERTIG',time.time()-t0); os._exit(0)
