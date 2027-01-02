"""Film „Dieses Schwert findet jeden Moerder“: Baecker (Riese mit roten Haenden), Richter (weisser Mantel), Lia (das Maedchen), der Tote unter dem Tuch"""
from n_figuren import *
import d_figuren as DF, frisur as FR
from frisur import rand,zug,flecht,reif,cs,sn
from kopf import welt
from held2 import an_knochen
from mathutils.bvhtree import BVHTree
def vv_(*a): return Vector(a)
def f_lia(f):
    """Maedchen: runder Pony bis ueber die Augenbrauen, Haar liegt glatt am Kopf und geht in zwei geflochtene Zoepfe mit roten Baendern"""
    K=lambda q:(q*112,-2)
    for el,n in((6,8),(-8,7)): f.reihe(el,118,242,n,(.02,1,0),.30,.16,(0,.10,-1.0),seg=12,flach=.24,auf=.008,ab=.014,jit=.02,kleb=.8,zacken=0)
    for q in(1,-1):
        for az,el in((178,22),(164,30),(150,38),(136,46),(120,52),(104,54),(90,52),(78,48),(68,42)): zug(f,q*az,el,K(q),.150,hoch=.018,auf=.016,ab=.022,flach=.28,zacken=0,seg=16,tip=5)
        for az,el in((176,52),(158,62),(138,68),(112,70),(90,68),(72,60)): zug(f,q*az,el,K(q),.165,hoch=.030,auf=.026,ab=.030,flach=.28,zacken=0,seg=18,tip=5)
        zug(f,q*12,84,K(q),.17,hoch=.040,auf=.030,ab=.034,flach=.28,zacken=0,seg=20,tip=5,mitte=(q*.70,.25,1.02)); zug(f,q*60,80,K(q),.17,hoch=.040,auf=.030,ab=.034,flach=.28,zacken=0,seg=20,tip=5,mitte=(q*.80,.05,.95))
        p,n=f.str(q*112,-2,(.35,1,0),.74,.1,(q*.10,-.34,-1.3),auf=.055,ab=.085,seg=20,jit=.01,nur=True); flecht(f,p,n,.072,.80); reif(f,p[1],(p[2]-p[0]).normalized(),.066,.034); reif(f,p[-4],(p[-3]-p[-5]).normalized(),.058,.030)
        e=p[-3]; [f.roh([e+vv_(q*.01*k,-.01*k,-.05*j)+vv_(math.cos(k*2.1)*.012*j,math.sin(k*2.1)*.012*j,0) for j in range(6)],[vv_(0,-1,0)]*6,.045,.5,2.2,.8) for k in range(3)]
        for az,L,W in((74,.80,.13),(86,.76,.13),(97,.66,.12)): f.str(q*az,60,(.02,1,0),L,W,(q*.04,-.02,-1.1),auf=.030,ab=.046,seg=17,jit=.01,tip=3,flach=.30,kleb=.75,zacken=0)
        f.str(q*64,62,(.02,1,0),.84,.085,(q*.06,-.02,-1.1),auf=.030,ab=.050,seg=17,jit=.01,tip=3,flach=.30,kleb=.75,zacken=0)
    for i,az in enumerate(np.linspace(-58,58,13)): f.str(az*1.12,80,(.02,1,-.02),.635+.10*(az/58)**2+.022*math.cos(i*2.3),.150,(sn(az)*.10,-.02,-1.0),auf=.034,ab=.050,seg=18,jit=.010,tip=3.4,flach=.30,kleb=.80,zacken=0)
def f_baecker(f):
    """unter der Muetze: nur Seiten und Nacken"""
    for el,n in((-22,8),(-8,10),(6,11),(18,11)): f.reihe(el,80,280,n,(.10,1,0),.20,.14,(0,.2,-.6),flach=.22,auf=.008,ab=.014,zacken=0,jit=.05)
    for q in(1,-1):
        for el in(0,12,24): f.reihe(el,q*62 if el>5 else q*72,q*92,3,(.10,1,0),.16,.11,(0,.3,-.6),flach=.20,auf=.008,ab=.012,zacken=0,jit=.05)
    for az,L in((-26,.20),(-12,.25),(4,.17),(22,.21)): f.str(az,34,vv_(.12*sn(az),-.55,.1),L,.10,(.1,-.1,-1.3),auf=.014,ab=.03,jit=.05,tip=2.2)
def muetze(m,farben=('#f6efe2','#b3a5ae','#62556c')):
    """weiche Baeckermuetze: Bund um den Kopf, darueber der bauschige Teil"""
    S=m.S; n=64; PR=[(0,.014),(7.5,.018),(9,.040),(13,.105),(22,.165),(36,.190),(52,.185),(68,.165),(80,.150)]; V_=[];F_=[]
    for j,(d,h_) in enumerate(PR):
        for i in range(n):
            az=-180+360*i/n; b=34-10*(1-math.cos(rad(az)))/1-4*math.sin(rad(az))**2; el=b+d*(90-b)/90*1.1 if j>1 else b+d; p,nn=S.at(az,min(el,88)); f=1+(.05*math.sin(7*rad(az)+.5*j)+.035*math.sin(13*rad(az)+2+j*.3))*(j>2); q=p+nn*h_*(f if j>2 else 1)+(Vector((.03,.045,.0))*sst((j-2)/6,0,1)); V_.append(q)
    top=sum(V_[-n:],Vector())/n+Vector((0,0,.02)); V_.append(top); W_=welt(np.array([tuple(v) for v in V_])); F_=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(PR)-1) for i in range(n)]+[((len(PR)-1)*n+i,(len(PR)-1)*n+(i+1)%n,len(V_)-1) for i in range(n)]
    o=mesh_ob(m.name+'_Muetze',[tuple(v) for v in W_],F_); o.data.materials.append(cloth_mat(m.name+'_MuetzeM',*farben,sc=1.3,rim=.5,lid=.63,amt=.30,dirt='#c8b6a8')); md=o.modifiers.new('sub','SUBSURF'); md.levels=md.render_levels=1; store_rest(o); an_knochen(o,m.rig); outline(o,.0020); m.alles.append(o); return o
def f_richter(f):
    """streng gescheitelt, glatt zurueck, hinten schulterlang"""
    for el,n,L in((0,9,.52),(18,10,.66),(36,10,.78),(54,9,.86)): f.reihe(el,108,252,n,(.05,1,0),L,.18,(0,.06,-1.3),seg=17,auf=.008,ab=.026,flach=.26,jit=.012,tip=4)
    for az in range(-74,75,7): zug(f,az,rand(f,az,2),(180-az*.75,2),.10,hoch=.030*max(.25,cs(az*1.1)),auf=.008,ab=.018,flach=.30,bogen=.16,tip=4,seg=18,zacken=0,mitte=(sn(az)*.95,.10,1.05))
    for az in range(-60,61,12): zug(f,az,rand(f,az,18),(180-az*.75,-4),.11,hoch=.032*max(.3,cs(az*1.1)),auf=.018,ab=.024,flach=.30,bogen=.16,tip=4,seg=18,zacken=0,mitte=(sn(az)*.9,.2,1.05))
    for q in(1,-1):
        for az in(80,92,104): f.str(q*az,rand(f,q*az,4) if az<100 else 12,(q*.06,1,-.15),.62,.12,(0,.2,-1.3),auf=.012,ab=.024,seg=17,jit=.01,tip=4,flach=.26)
FR.STIL.update(lia=f_lia,richter=f_richter,baecker=f_baecker); FR.GLANZ.update(lia=.6,richter=.8)
def _eigen(m):
    # haar_mat heisst immer 'Haar' und loescht beim naechsten Kopf den alten Stoff: jede Figur braucht ihren eigenen
    for o in m.alles:
        for q in (o.data.materials if o.type=='MESH' else ()):
            if q and q.name=='Haar': q.name=m.name+'_HaarM'
    return m
# ---------------------------------------------------------------- Steckbriefe
_n=lambda *v: dict(zip((.225,.243,.257,.270,.285,.315,.36,.41,.46,.51,.55),v))
LIA=dict(nr=501,name='Lia',stil='lia',seed=4,haar=('#5a3a34','#33202c','#170d1a','#b07a58','#d0343c'),kappe='#33202c',haut=('#efc19c','#bb7866','#623447'),
 form=dict(w={0:.038,.012:.066,.035:.094,.07:.130,.11:.168,.15:.205,.185:.234,.23:.265,.30:.294,.40:.310,.50:.318,.60:.318,.70:.308},np={.225:0,.243:.012,.257:.024,.270:.029,.285:.024,.315:.014,.36:.008,.41:.004,.46:.001,.51:0,.55:0},braue=.002,hohl=.0,wange=.018,kinn=.002),
 auge=dict(xi=.048,xo=.252,hu=.086,hl=.044,zi=.362,zo=.376,iris=(.056,.076),farbe=('#123a24','#3fa85c','#d6ffcf'),wimper=.0150,ecke=.014,falte=.020,spitzen=3,licht=1.35,iz=-.002,pupille=.36),braue=dict(P=((.060,.496),(.112,.510),(.172,.509),(.232,.486)),d=.0145,farbe='#4a2e30',zacken=0),hoehle=.0,nase=.5,
 mund=dict(P=((-.036,.1460),(-.018,.1485),(0,.1475),(.018,.1485),(.036,.1460)),d=.0046,lippe=.45),
 vorher=[FI.flaechen([[(.140,.322),(.190,.332),(.238,.316),(.236,.284),(.190,.272),(.145,.288)]],'#e27c66',.42,True,None,.009),FI.flaechen([[(-.034,.1470),(-.012,.1570),(0,.1545),(.012,.1570),(.034,.1470),(.015,.1325),(0,.1300),(-.015,.1325)]],'#d47a6c',.55,False,None,.0020)],nachher=[])
BAECKER=dict(nr=502,name='Bruno',stil='baecker',seed=6,haar=('#8a5236','#4c2828','#220f18','#c98a5a'),kappe='#4c2828',haut=('#d99a72','#95564c','#482638'),
 form=dict(w=FI.kin(1.20,1.10),hohl=.004,wange=.016,np=_n(0,.022,.050,.064,.064,.050,.034,.022,.010,.003,0),ns={.225:.058,.255:.057,.275:.048,.30:.036,.36:.028,.44:.026,.55:.032},lip=.012,kinn=.008),
 bart=.62,wange=True,vorher=[BARTW('#5c3230')],
 auge=dict(xi=.064,xo=.226,hu=.042,hl=.020,zi=.412,zo=.420,iris=(.030,.036),farbe=('#3a1c0c','#a8642c','#ffd89a'),wimper=.0125,ecke=.012,spitzen=0,licht=1.3,iz=0,pupille=.40),braue=dict(P=((.040,.480),(.100,.500),(.178,.502),(.260,.472)),d=.040,farbe='#5a3030',zacken=5),tief=.55,hoehle=.45,
 mund=dict(P=((-.060,.148),(-.03,.1515),(0,.1500),(.03,.1515),(.060,.148)),d=.0062,lippe=.45),
 nachher=[FI.narbe([(-.168,.560),(-.140,.500),(-.150,.430),(-.168,.330),(-.150,.270)],.0095),FI.narbe([(.085,.600),(.120,.560),(.170,.545)],.0080),FI.narbe([(.205,.330),(.190,.285),(.205,.245)],.0070)])
RICHTER=dict(nr=503,name='Der Richter',stil='richter',seed=5,haar=('#efe6d2','#b6a79e','#6a5b6c','#ffffff'),kappe='#c9bba8',haut=('#f2d6c4','#bb8a86','#5e4058'),
 form=dict(w=FI.kin(.92,.94),hohl=.018,wange=.010,np=_n(0,.014,.040,.058,.063,.054,.041,.028,.014,.004,0),kinn=.006),
 auge=dict(xi=.060,xo=.238,hu=.030,hl=.012,zi=.410,zo=.446,iris=(.0265,.0315),farbe=('#24384a','#8fb8c8','#f2fdff'),wimper=.0115,ecke=.020,spitzen=0,licht=1.,iz=.001,schatten=.35,pupille=.30),braue=dict(P=((.044,.462),(.110,.486),(.185,.512),(.268,.524)),d=.016,farbe='#a8988a',zacken=0),tief=.55,hoehle=.65,
 mund=dict(P=((-.056,.1545),(-.024,.1500),(0,.1490),(.024,.1500),(.058,.1570)),d=.0050,lippe=.30),
 # Augenringe, schmale Lippen
 vorher=[FI.flaechen([[(.070,.392),(.110,.374),(.170,.372),(.222,.392),(.212,.352),(.160,.338),(.100,.346)]],'#8a5a78',.55,True,None,.007)],
 nachher=[FI.linien([[(.080,.366),(.130,.352),(.190,.360)],[(.078,.256),(.106,.216),(.112,.178)],[(.018,.500),(.020,.462)]],.0030)])
KL_LIA=dict(aermel=('#f0e2c8','#b0968c','#5f4a5c'),weste=('#d09a3a','#7a4a38','#341c2a'),hose=('#5a4f58','#302a3e','#181322'),stiefel=('#7a4f36','#3c2630','#1a111a'),binde=('#f0e2c8','#b0968c','#5f4a5c'),saum=.40)
KL_BAECKER=dict(aermel=('#8f6a4a','#4f3138','#241522'),weste=('#8f6a4a','#4f3138','#241522'),hose=('#4f4a58','#2a263a','#141020'),stiefel=('#5a4032','#2d1e26','#140d16'),binde=('#8f6a4a','#4f3138','#241522'),saum=.22)
KL_RICHTER=dict(aermel=('#f4efe6','#b3a9b8','#645a78'),weste=('#f4efe6','#b3a9b8','#645a78'),hose=('#2e2c3c','#191726','#0c0a14'),stiefel=('#2a2230','#16111e','#0a0710'),binde=('#f4efe6','#b3a9b8','#645a78'),saum=.93)
GOLD=('#e0ad48','#8a5630','#3a2024')
def weg_teile(m,*namen):
    for o in [o for o in m.alles if o.name.startswith(tuple(f'{m.name}_{n}' for n in namen))]: m.alles.remove(o); bpy.data.objects.remove(o)
def baum(o): me=o.data; return BVHTree.FromPolygons([v.co.copy() for v in me.vertices],[p.vertices[:] for p in me.polygons])
def rock(m,name,farben,z0,z1,weit,falten=9,tief=.10,offen=0.,knie=.0,saumfarbe=None,nz=26,n=96,dreck=None,ab=.022):
    """Rock oder Mantelschoss ab der Huefte: liegt ueberall ausserhalb von Hose und Hemd, haengt an Becken und Beinen. offen: halber Winkel der Oeffnung vorn in Grad"""
    B=[baum(o) for o in bpy.data.objects if o.type=='MESH' and o.name in(m.name+'_Hose',m.name+'_Aermel',m.name+'_Stiefel')]; V_=[];UV=[]; c=Vector((0,-.01,0)); na=n if offen else n
    W=[2*math.pi*i/n for i in range(n)] if not offen else [rad(offen)+(2*math.pi-2*rad(offen))*i/(n-1) for i in range(n)]
    RR=np.zeros((nz,n)); 
    for j in range(nz):
        z=z0+(z1-z0)*j/(nz-1)
        for i,a in enumerate(W):
            d=Vector((math.sin(a),-math.cos(a),0)); r=0.
            for b in B:
                h_=b.ray_cast(Vector((c.x,c.y,z))+d*1.2,-d,1.25)
                if h_[0]: r=max(r,(Vector((h_[0].x,h_[0].y,0))-c).length)
            RR[j,i]=r
    from scipy.ndimage import gaussian_filter1d as g1,maximum_filter1d as m1
    md='wrap' if not offen else 'nearest'; RR=m1(RR,9,axis=1,mode=md); RR=g1(RR,3.,axis=1,mode=md); RR=np.maximum.accumulate(RR,axis=0)
    for j in range(nz):
        u=j/(nz-1); z=z0+(z1-z0)*u
        for i,a in enumerate(W): r=RR[j,i]+ab+weit*u**1.15; f=1+tief*u**.8*(math.sin(falten*a+1.3*math.sin(2*a)+.6)+.4*math.sin(falten*2.1*a+u*3)); r=max(r*f,RR[j,i]+ab*.8); V_.append((c.x+math.sin(a)*r,c.y-math.cos(a)*r,z+.010*math.sin(3*a)*u)); UV.append((i/n,u))
    F_=[(j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n) for j in range(nz-1) for i in range(n if not offen else n-1)]; o=mesh_ob(f'{m.name}_{name}',V_,F_); mt=cloth_mat(f'{m.name}_{name}M',*farben,sc=1.,rim=.5,lid=.53,amt=.45,dirt=dreck or farben[1]); o.data.materials.append(mt); store_rest(o)
    at=o.data.attributes.new('uv','FLOAT_VECTOR','POINT'); at.data.foreach_set('vector',np.array([(u,v,0) for u,v in UV],np.float32).ravel())
    if saumfarbe: borte(mt,*saumfarbe)
    zk=m.rig.data.bones['calf_l'].head_local.z; hg={q:o.vertex_groups.new(name=q) for q in('pelvis','thigh_l','thigh_r','calf_l','calf_r')}
    for v in o.data.vertices:
        u=(z0-v.co.z)/(z0-z1); s_=sst(u,.02,.55)*.86; l=sst(v.co.x,-.11,.11); k=knie*sst(zk-v.co.z,-.08,.16); 
        for g,w in(('pelvis',1-s_),('thigh_l',s_*l*(1-k)),('thigh_r',s_*(1-l)*(1-k)),('calf_l',s_*l*k),('calf_r',s_*(1-l)*k)):
            if w>.002: hg[g].add([v.index],w,'REPLACE')
    md=o.modifiers.new('Rig','ARMATURE'); md.object=m.rig; o.parent=m.rig; thick(o,.008); outline(o,.0024); m.alles.append(o); return o
def borte(mt,farbe,b0=.90,b1=.97,schatten=None):
    """farbige Borte nahe am Saum (v ueber 'uv')"""
    n=NT(mt.node_tree); at=n.add('ShaderNodeAttribute',attribute_name='uv').outputs['Vector']; y=n.add('ShaderNodeSeparateXYZ',i={0:at}).outputs[1]; k=n.math('MULTIPLY',n.step(y,b0,b0+.005,0,1),n.step(y,b1,b1+.005,1,0))
    for e in [q for q in n.n if q.type=='EMISSION']:
        c=e.inputs[0]
        if c.links: a=c.links[0].from_socket; n.l.new(n.mix(k,a,n.mix(.80,a,hexc(farbe),'MIX')),c)
def vorn_auf(B,x,z,ab): 
    q=[h[0].y for b in B for h in(b.ray_cast(Vector((x,-2,z)),Vector((0,1,0))),) if h[0]]; return (min(q) if q else -.10)-ab
def schuerze(m,farben,zo=1.42,zu=.58,bo=.145,bu=.30):
    """Baeckerschuerze: Latz und Rockteil aus einem Stueck, straff ueber dem Bauch, Traeger ueber die Schultern, Mehlstaub"""
    B=[baum(o) for o in bpy.data.objects if o.type=='MESH' and o.name in(m.name+'_Hose',m.name+'_Aermel',m.name+'_Stiefel',m.name+'_Gurt')]; nu,nv=34,48; Y_=np.zeros((nv,nu)); X_=np.zeros((nv,nu)); Z_=np.zeros((nv,nu))
    for j in range(nv):
        v=j/(nv-1); z=zo+(zu-zo)*v; b=float(np.interp(z,(zu,1.00,1.12,1.20,zo),(bu,bu*.97,.270,.185,bo)))
        for i in range(nu): u=2*i/(nu-1)-1; X_[j,i]=u*b; Z_[j,i]=z; Y_[j,i]=vorn_auf(B,u*b,z,.026)
    from scipy.ndimage import gaussian_filter as gf,minimum_filter as mf
    Y_=gf(mf(Y_,(3,5),mode='nearest'),(1.6,2.2),mode='nearest')
    for j in range(1,nv):
        if Z_[j,0]<1.02: Y_[j]=np.minimum(Y_[j],Y_[j-1]+.004)
    U=np.linspace(-1,1,nu); W_=np.linspace(0,1,nv)[:,None]; Y_=Y_-.010*sst_(W_,.5,1.)*(1+np.sin(U*9+1.)+.5*np.sin(U*17)); Y_+=.035*np.abs(U)**3
    o=mesh_ob(m.name+'_Schuerze',[(X_[j,i],Y_[j,i],Z_[j,i]) for j in range(nv) for i in range(nu)],[(j*nu+i,(j+1)*nu+i,(j+1)*nu+i+1,j*nu+i+1) for j in range(nv-1) for i in range(nu-1)]); mt=cloth_mat(m.name+'_SchuerzeM',*farben,sc=1.2,rim=.45,lid=.60,amt=.35,dirt='#fffaf0'); o.data.materials.append(mt); store_rest(o); at=o.data.attributes.new('uv','FLOAT_VECTOR','POINT'); at.data.foreach_set('vector',np.stack([np.tile((U+1)/2,nv),np.repeat(1-W_[:,0],nu),np.zeros(nu*nv)],1).astype(np.float32).ravel())
    hg={q:o.vertex_groups.new(name=q) for q in('spine_03','spine_02','spine_01','pelvis','thigh_l','thigh_r')}
    for v in o.data.vertices:
        z=v.co.z; l=sst(v.co.x,-.10,.10); s_=.90*sst(1.02-z,.0,.20); w=dict(spine_03=sst(z,1.26,1.40),spine_02=sst(z,1.14,1.26)*(1-sst(z,1.26,1.40)),spine_01=sst(z,1.03,1.12)*(1-sst(z,1.14,1.26))); w['pelvis']=max(0,1-sum(w.values()))*(1-s_); r_=max(0,1-w['spine_03']-w['spine_02']-w['spine_01'])*s_; w['thigh_l']=r_*l; w['thigh_r']=r_*(1-l)
        for g,x in w.items():
            if x>.002: hg[g].add([v.index],x,'REPLACE')
    md=o.modifiers.new('Rig','ARMATURE'); md.object=m.rig; o.parent=m.rig; thick(o,.006); outline(o,.0022); m.alles.append(o); O=[]
    BA=[baum(bpy.data.objects[m.name+'_Aermel'])]
    for s_ in(1,-1):      # Traeger
        P=[]
        for a in np.linspace(0,1,16):
            an=rad(-8+150*a); d=Vector((0,-math.cos(an),math.sin(an))); c=Vector((s_*(bo-.005+.030*math.sin(math.pi*min(1,a*1.1))),.0,1.42)); h_=BA[0].ray_cast(c+d*.6,-d); P.append((h_[0] if h_[0] else c+d*.12)+d*.012)
        O.append(rohr([tuple(p) for p in P],.0165,mt,8,'Traeger',.30))
    P,N_,ax=ring_path(m.sk,(0,-.01,1.135),(.02,0,1),56,.040,.6); O.append(band('Schuerzenband',P,N_,ax,.030,.006,True,mt)); [store_rest(q) for q in O if 'rest' not in q.data.attributes]; q=join(O,m.name+'_Traeger'); q.vertex_groups.clear(); m.sk.bind(q,5,('spine_01','spine_02','spine_03','clavicle_l','clavicle_r')); outline(q,.0015); m.alles.append(q); return o
def sst_(x,a,b): q=np.clip((x-a)/(b-a),0,1); return q*q*(3-2*q)
class KopfGroesse:
    """Kopf groesser als beim Erwachsenen (Kind): wird bei jedem apply auf den Kopfknochen gelegt"""
    def __init__(s,p,k): s.p,s.k=p,k; s.alt=p.apply; p.apply=s
    def __call__(s): s.alt(); b=s.p.rig.pose.bones['head']; b.matrix_basis=b.matrix_basis@Matrix.Scale(s.k,4)
def kindkoerper(macro,ziele):
    """Kinderkoerper auf die Hoehe des Baukastens gebracht (der Kopf sitzt dort fest)"""
    src=_mb(macro,ziele); TargetService.bake_targets(src); rig=HumanService.add_builtin_rig(src,'game_engine'); z=rig.data.bones['head'].head_local.copy(); bpy.data.objects.remove(rig); k=1.753/z.z; src.data.transform(T_(0,-.048-z.y*k,0)@Matrix.Scale(k,4)); src.data.update(); return src
_mb=DF.make_body
def riesenkoerper(macro,ziele):
    src=_mb(macro,ziele); TargetService.bake_targets(src); src.data.transform(T_(0,.010,0)@Matrix.Diagonal((1.14,1.20,1.,1.))); src.data.update(); return src
def lia():
  with Beiseite():
    DF.make_body=kindkoerper
    try: m=_eigen(Mensch('Lia',LIA,KL_LIA,dict(gender=0.,weight=.47,muscle=.30,height=.6,age=.17,cupsize=.05,firmness=.5),{'hands/*-hand-scale-incr':.0001}))
    finally: DF.make_body=_mb
    weg_teile(m,'Binde','Wickel','Ohren'); rock(m,'Kleid',KL_LIA['weste'],1.12,.60,.085,8,.085,saumfarbe=('#b8303a',.86,.93),dreck='#8a5a34'); schal(m,('#c23a34','#651f30','#2a0d20'),1.580,(.098,.096),.024,2,8); m.mass=.64; KopfGroesse(m.p,1.34); return m
def baecker():
  with Beiseite():
    DF.make_body=riesenkoerper
    try: m=_eigen(Mensch('Baecker',BAECKER,KL_BAECKER,dict(weight=.95,muscle=.92,height=.66),{'hands/*-hand-scale-incr':.55}))
    finally: DF.make_body=_mb
    weg_teile(m,'Binde','Wickel','Weste'); schuerze(m,('#efe6d6','#a99aa4','#5a4c62'))
    b=m.rig.data.bones; L=[]
    for q in 'lr': h=b['hand_'+q].head_local; t=b['middle_01_'+q].head_local; f=b['middle_03_'+q].tail_local; L+=[(*h.lerp(t,.45),.085),(*t.lerp(f,.35),.080),(*t.lerp(f,.85),.060),(*b['thumb_02_'+q].head_local,.055)]
    mit_blut(m.haut.data.materials[0],L,'#9c0f26'); mit_blut(bpy.data.objects['Baecker_Schuerze'].data.materials[0],[(.10,-.20,1.00,.075),(-.13,-.20,.88,.065),(.02,-.20,.80,.05)],'#a8162c'); m.mass=1.22; muetze(m); o=bpy.data.objects['Baecker_Schuerze']; o.shape_key_add(name='Basis'); k=o.shape_key_add(name='Sitz')      # im Sitzen haengt das Tuch zwischen den Beinen durch
    for v in k.data: x,y,z=v.co; l_=float(sst_(1.01-z,.0,.20)); v.co.y=y+l_*(-.058+.030*max(0.,1-(x/.12)**2))
    k2=o.shape_key_add(name='Bueck')      # beim Gehen und Buecken schieben die Schenkel das Tuch nach vorn
    for v in k2.data: x,y,z=v.co; v.co.y=y-.094*float(sst_(1.15-z,.0,.14)*(1-.50*sst_(.86-z,0,.22)))
    m.bueck=k2
    m.sitz=k; return m
def mantel(m):
    W=KL_RICHTER['weste']; sk=m.sk; D=sk.dom
    we=shell(sk,'Richter_Mantel',lambda i,c: D[i] in RUMPF and 1.04<c.z<1.60 and abs(c.x)<.19 and not(c.y<-.02 and abs(c.x)<.010+.075*sst(c.z,1.28,1.56)),lambda c:.040,7,.006,5.); we.data.materials.append(cloth_mat('Richter_MantelM',*W,sc=.9,rim=.55,lid=.56,amt=.28,dirt=W[1])); thick(we,.010); store_rest(we); outline(we,.0024)
def richter():
  with Beiseite():
    Mensch.vorher=mantel
    try: m=_eigen(Mensch('Richter',RICHTER,KL_RICHTER,dict(weight=.42,muscle=.45)))
    finally: Mensch.vorher=None
    weg_teile(m,'Binde','Wickel','Weste'); W=KL_RICHTER['weste']; sk=m.sk; we=bpy.data.objects['Richter_Mantel']
    rock(m,'Schoss',W,1.10,.30,.10,7,.055,offen=9,knie=.55,saumfarbe=(GOLD[0],.93,.985))
    # goldene Kette mit Waage: daran erkennt man ihn
    go=toon('RichterGold',*GOLD,rim=.9,spec=.35,brush=.12,line_id=.77); BB=[baum(we),baum(m.aer)]; O=[]; P=[]
    for a in np.linspace(0,1,25): x=.118*math.cos(math.pi*a); z=1.505-.190*math.sin(math.pi*a)**1.1; P.append((x,vorn_auf(BB,x,z,.010),z))
    for p,q in zip(P,P[1:]): p,q=Vector(p),Vector(q); O.append(rohr([tuple(p.lerp(q,.08)),tuple((p+q)/2+Vector((0,-.004,0))),tuple(p.lerp(q,.92))],[.0052,.0078,.0052],go,7,'Glied'))
    y=vorn_auf(BB,0,1.285,.016); S_=lambda x,z: (x,y,1.285+z)
    O+=[rohr([S_(0,.030),S_(0,-.050)],.0052,go,7),rohr([S_(-.046,.014),S_(0,.022),S_(.046,.014)],.0046,go,7),rohr([S_(-.022,-.052),S_(.022,-.052)],.0058,go,7)]
    for s_ in(1,-1): O+=[rohr([S_(s_*.046,.014),S_(s_*.028,-.018)],.0018,go,5),rohr([S_(s_*.046,.014),S_(s_*.064,-.018)],.0018,go,5),rohr([S_(s_*.026,-.017),S_(s_*.046,-.030),S_(s_*.066,-.017)],[.003,.0075,.003],go,7)]
    R_=[(math.cos(a)*.076,y+.004,1.283+math.sin(a)*.066) for a in np.linspace(0,2*math.pi,40)]; O.append(rohr(R_,.0052,go,7)); [store_rest(o) for o in O if 'rest' not in o.data.attributes]; k=join(O,'Richter_Kette'); sk.bind(k,5,('spine_02','spine_03')); outline(k,.0012); m.alles.append(k)
    # weisser Kragen
    schal(m,('#fffdf6','#c2b8c6','#6e6484'),1.585,(.104,.102),.024,2,9); m.mass=1.03; return m
# ---------------------------------------------------------------- der Tote unter dem Tuch
class Toter:
    """liegt auf dem Ruecken, Kopf bei +x; ein Tuch liegt ueber ihm (Hoehenfeld ueber den Koerperformen), Blutfleck, die Stiefel schauen heraus"""
    def __init__(s,ort,yaw,stiefel=None):
        K=[(.80,0,.11,.120,.095,.145),(.70,0,.20,.05,.03,.075),(.42,0,.12,.27,.20,.165),(.05,0,.10,.24,.18,.135),(-.40,.10,.07,.34,.080,.110),(-.40,-.10,.07,.34,.080,.110),(.30,.26,.05,.32,.055,.085),(.30,-.26,.05,.32,.055,.085)]; nx,ny=84,52; X_=np.linspace(-.66,1.02,nx); Y_=np.linspace(-.44,.44,ny); A,B=np.meshgrid(X_,Y_); H=np.zeros_like(A)
        for x,y,z,a,b,c in K: q=1-((A-x)/a)**2-((B-y)/b)**2; H=np.maximum(H,np.where(q>0,z+c*np.sqrt(np.clip(q,0,1)),0))
        from scipy.ndimage import gaussian_filter as gf
        for _ in range(22): H=np.maximum(H,gf(H,1.5)*.962)
        H=gf(H,1.1); r=np.random.RandomState(3); fa=.010*np.sin(A*21+5*np.sin(B*5)+2)*np.clip(np.abs(B)*4,0,1)+.006*np.sin(A*9-B*31+1); H=H+.020+fa*np.clip(H*9,.15,1); s.k=[]; m=cloth_mat('STotTuchM','#efe7da','#a79cae','#57506e',sc=1.1,rim=.35,lid=.49,amt=.30,dirt='#b8a79a'); o=mesh_ob('STotTuch',np.stack([A+.012*np.sin(B*23),B+.014*np.sin(A*19),H],-1).reshape(-1,3),[(j*nx+i,j*nx+i+1,(j+1)*nx+i+1,(j+1)*nx+i) for j in range(ny-1) for i in range(nx-1)]); o.data.materials.append(m); store_rest(o); mit_blut(m,[(.44,-.02,.24,.17),(.30,-.17,.20,.10),(.52,.12,.20,.08)],'#a30d1e'); md=o.modifiers.new('d','SOLIDIFY'); md.thickness=.010; outline(o,.003); s.k.append(o)
        M=T_(*ort)@Matrix.Rotation(rad(yaw),4,'Z')
        for q,nm in((1,'STotStiefelL'),(-1,'STotStiefelR')):
            sm=stoff('leder'); O=[rohr([(-.58,q*.10,.085),(-.74,q*.105,.082),(-.86,q*.108,.080)],[.070,.062,.058],sm,14,'Schaft'),rohr([(-.84,q*.108,.050),(-.875,q*.112,.120),(-.880,q*.120,.200),(-.865,q*.130,.265)],[.052,.056,.050,.026],sm,14,'Fuss',.84),rohr([(-.915,q*.108,.030),(-.935,q*.112,.120),(-.928,q*.122,.205),(-.905,q*.131,.272)],[.034,.046,.046,.022],stoff('holz'),12,'Sohle',.38)]; b=fertig(O,nm,.003); s.k.append(b)
        bl=[]; r=random.Random(5); n=40
        for i in range(n): a=2*math.pi*i/n; f=1+.18*math.sin(3*a+1)+.10*math.sin(7*a)+.07*math.sin(11*a+2); bl.append((.36+math.cos(a)*.34*f,-.34+math.sin(a)*.20*f,.012))
        bm_=toon('SBlut','#a5101f','#5c0a1c','#300612',rim=.5,spec=.35,brush=.08,line_id=.30); P=mesh_ob('SBlutlache',[(.36,-.34,.016)]+bl,[(0,1+i,1+(i+1)%n) for i in range(n)]); P.data.materials.append(bm_); store_rest(P); s.k.append(P)
        for o in s.k: o.matrix_world=M
WEG_H=('Mantel','Mantelschoesse','Schal','Schalenden','Ankerklinge')
def held_arena(weg=WEG_H):
    """Held ohne Mantel: Narben, Riemen, Binden und die Waffe bleiben"""
    H=Held(); straehnen(bpy.data.objects['Haare'])
    for o in bpy.data.objects:
        for m_ in (o.data.materials if o.type=='MESH' else ()):
            if m_ and m_.name=='Haar': m_.name='Held_HaarM'
    for n in weg:
        if n in bpy.data.objects: bpy.data.objects.remove(bpy.data.objects[n])
    K=bpy.data.objects['Koerper']; bm=bmesh.new(); bm.from_mesh(K.data); bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.calc_center_median().z<1.015 and abs(f.calc_center_median().x)<.24],context='FACES'); bm.to_mesh(K.data); bm.free(); n=len(K.data.polygons); K.data.polygons.foreach_set('material_index',np.zeros(n,np.int32)); K.data.update(); return H
if __name__=='__main__':
    import time,cv2,sys; t0=time.time(); sc=bpy.context.scene; W=sys.argv[1].split(','); F=dict(lia=lia,baecker=baecker,richter=richter); M_=[]
    bpy.ops.wm.read_factory_settings(use_empty=True) if 0 else None
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    setup((480,720),4,'#6a6480',.5); sun((52,0,-35),3.,'#ffe0b8'); sun((-60,0,-30),3.,'#9fb4dc',name='Kante'); R=[]
    def bild_(n,loc,ziel,li=50): kamera(V(*loc),V(*ziel),li); sc.render.film_transparent=False; sc.render.image_settings.file_format='PNG'; sc.render.filepath=f'/dev/shm/s_{n}.png'; bpy.ops.render.render(write_still=True); return cv2.imread(f'/dev/shm/s_{n}.png')
    for w in W:
        if w=='toter': T=Toter((0,0,0),0); R.append(np.hstack([bild_('a',(1.4,-2.2,1.3),(0,0,.1),35),bild_('b',(-2.2,-1.,.8),(0,0,.1),35),bild_('c',(0,-1.8,1.6),(.1,0,.1),35)])); continue
        m=F[w](); print(w,time.time()-t0,flush=True); p=m.p; p.reset()
        for q,s_ in(('r',-1),('l',1)): p.ik('upperarm_'+q,'lowerarm_'+q,(s_*.38,-.14,.95),(0,1,.1)); p.curl(q,(18,24,16),(8,10,10))
        m.an(); m.stelle((0,0,0)); k=1.34 if w=='lia' else 1.; m.gesicht(o=.95,blick=(0,0)); a=bild_('a',(.25*k,-.80*k,1.80),(0,0,1.72+.05*(k>1)),50); m.gesicht(o=.95,mundart=dict(offen=.03,zahn=.4,rund=.7),brauehoch=.5); R.append(np.hstack([a,bild_('b',(-.9*k,-.65*k,1.74),(0,0,1.60),42),bild_('c',(.9,-3.1,1.3),(0,0,.95),42)])); [setattr(o,'hide_render',True) for o in m.alles]
    cv2.imwrite(sys.argv[2],np.vstack(R)); print('FERTIG',time.time()-t0,flush=True); os._exit(0)
