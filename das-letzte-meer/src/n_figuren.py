"""Film „Sie zaehlt seine Narben“: Mara (Heilerin) und der Held ohne Mantel"""
from d_figuren import *
from kampf_lib import Held
MARA=dict(nr=301,name='Mara',stil='mara',seed=5,haar=('#4b3346','#2b1c2e','#140c1a','#8a6478','#f4eff4'),kappe='#2b1c2e',haut=('#f3cbab','#c5846f','#6b3a4c'),
 form=dict(w=FI.kin(.80,.92),np={.225:0,.243:.010,.257:.026,.270:.038,.285:.039,.315:.029,.36:.018,.41:.010,.46:.004,.51:.001,.55:0},ns={.225:.032,.255:.031,.275:.026,.30:.022,.36:.019,.44:.021,.55:.030},lip=.012,hohl=.007,wange=.007,kinn=.006),
 auge=dict(xi=.052,xo=.236,hu=.060,hl=.030,zi=.402,zo=.430,iris=(.044,.054),farbe=('#56200c','#e08a34','#ffe9ae'),wimper=.0170,ecke=.024,spitzen=3,licht=1.3,iz=.001,pupille=.36),braue=dict(P=((.052,.516),(.110,.533),(.178,.534),(.242,.508)),d=.015,farbe='#3a2434',zacken=0),hoehle=.16,nase=.62,
 mund=dict(P=((-.040,.1490),(-.020,.1525),(0,.1508),(.020,.1525),(.040,.1490)),d=.0046,lippe=.8),
 vorher=[FI.flaechen([[(.150,.345),(.190,.352),(.232,.338),(.236,.312),(.195,.300),(.155,.312)]],'#e58a76',.34,True,None,.008),FI.flaechen([[(-.036,.1500),(-.014,.1615),(0,.1580),(.014,.1615),(.036,.1500),(.016,.1330),(0,.1300),(-.016,.1330)]],'#cf6a66',.62,False,None,.0022)],nachher=[])
import frisur as _fr
def straehnen(o,seed=7):
    """gegeltes Haar im Lampenlicht: jede Straehne leicht anders im Ton und ein ruhiges, festes Glanzband (kein Glitzern), sonst wirkt es wie eine Muetze"""
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    me=o.data; n=len(me.vertices); E=np.empty(len(me.edges)*2,np.int32); me.edges.foreach_get('vertices',E); E=E.reshape(-1,2); k,L=connected_components(coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),shape=(n,n)),directed=False); r=np.random.default_rng(seed); c=np.empty(n*3,np.float32); me.vertices.foreach_get('co',c); c=c.reshape(-1,3); T=np.empty(n,np.float32); me.attributes['haarton'].data.foreach_get('value',T)
    T=np.maximum(T*.9,(r.random(k)**1.6*.50)[L]); me.attributes['haarton'].data.foreach_set('value',T.astype(np.float32)); m=(c.min(0)+c.max(0))/2; q=c-(m[0],m[1],c[:,2].max()-.125); el=np.degrees(np.arctan2(q[:,2],np.hypot(q[:,0],q[:,1]))); g=np.clip(1-np.abs(el-46-r.uniform(-7,7,k)[L])/11,0,1); me.attributes['haarglanz'].data.foreach_set('value',g.astype(np.float32))
    me.materials.clear(); me.materials.append(_fr.haar_mat('HaarN',('#26222f','#15111b','#0a080e','#67617f','#4a4459'),.10,glanz=.50)); print('STRAEHNEN',k,flush=True)
KL_MARA=dict(aermel=('#e6d8c2','#a58f92','#574558'),weste=('#2f6670','#1c3348','#0f1826'),hose=('#5b4650','#33263a','#191222'),stiefel=('#6a4430','#33202a','#170e16'),binde=('#e9dcc6','#a08c90','#574658'),saum=.34)
class Beiseite:
    """Namen des Helden beiseitelegen, damit ein zweiter Kopf nicht seine Bilder und Stoffe ueberschreibt"""
    def __enter__(s): s.L=[(x,x.name) for D in(bpy.data.images,bpy.data.materials,bpy.data.meshes,bpy.data.objects) for x in D if x.name!='Kontur']; [setattr(x,'name','~'+n) for x,n in s.L]; return s
    def __exit__(s,*a):
        for x,n in s.L: x.name=n
def mara():
  with Beiseite():
    Mensch.vorher=kleid; m=Mensch('Mara',MARA,KL_MARA,dict(gender=0.,weight=.42,muscle=.42,height=HOEHE,cupsize=.42,firmness=.7),{'hands/*-hand-scale-incr':.0001})
    Mensch.vorher=None
    for o in [o for o in m.alles if o.name.startswith(('Mara_Binde','Mara_Wickel','Mara_Weste','Mara_Gurt'))]: m.alles.remove(o); bpy.data.objects.remove(o)
    schal(m,('#a8433a','#571f33','#260d20'),1.600,(.098,.100),.022,2,4); m.mass=.95; return m
def ausserhalb(o,unter,ab,runden=5):
    """Stoff o ueberall mindestens ab weit vor den Stoff unter schieben, dabei glatt halten"""
    from mathutils.bvhtree import BVHTree
    u=unter.data; b=BVHTree.FromPolygons([v.co.copy() for v in u.vertices],[p.vertices[:] for p in u.polygons]); me=o.data; bm=bmesh.new(); bm.from_mesh(me); inn=[v for v in bm.verts if not v.is_boundary]; rd=[v for v in bm.verts if v.is_boundary]; nb={v:[e.other_vert(v) for e in v.link_edges if e.is_boundary] for v in rd}
    for _ in range(14):                                 # Saum glaetten, ohne dass er schrumpft
        for la in(.5,-.52):
            n_={v:sum((w.co for w in nb[v]),Vector())/max(1,len(nb[v])) for v in rd}
            for v in rd: v.co+=(n_[v]-v.co)*la
    for r in range(runden):
        for v in bm.verts:
            q,n,_,_=b.find_nearest(v.co); s=(v.co-q).dot(n)
            if s<ab: v.co+=n*(ab-s)
        if r<runden-1: bmesh.ops.smooth_vert(bm,verts=inn,factor=.5,use_axis_x=True,use_axis_y=True,use_axis_z=True); bmesh.ops.smooth_vert(bm,verts=inn,factor=.5,use_axis_x=True,use_axis_y=True,use_axis_z=True)
    bm.to_mesh(me); bm.free(); me.update()
def kleid(m):
    """Mieder mit Schnuerung, Schaerpe mit Beutel, loser Schal"""
    from mathutils.bvhtree import BVHTree
    sk=m.sk; D=sk.dom; k=KL_MARA; RU=('spine_01','spine_02','spine_03','clavicle_l','clavicle_r','pelvis'); aus=lambda c: c.y<-.0 and abs(c.x)<.016+.60*max(0,c.z-1.375)
    we=shell(sk,'Mara_Mieder',lambda i,c: D[i] in RU and 1.05<c.z<1.392+.085*min(1,max(0,(.158-abs(c.x))/.055)) and abs(c.x)<.19 and not aus(c),lambda c:.030,2,.004,5.); we.data.materials.append(cloth_mat('Mara_MiederM',*k['weste'],sc=.9,rim=.6,lid=.56,amt=.45,dirt=k['weste'][1])); ausserhalb(we,m.aer,.013); store_rest(we); thick(we,.007); outline(we,.0022)
    dg=bpy.context.evaluated_depsgraph_get(); me=we.data; b=BVHTree.FromPolygons([v.co.copy() for v in me.vertices],[p.vertices[:] for p in me.polygons]); au=m.aer.data; b2=BVHTree.FromPolygons([v.co.copy() for v in au.vertices],[p.vertices[:] for p in au.polygons])
    def auf(x,z,ab=.006):
        q=[h[0].y-e for B_,e in((b,0),(b2,.006)) for h in(B_.ray_cast(Vector((x+s_,-2,z)),Vector((0,1,0))) for s_ in(0,.012,-.012,.024,-.024)) if h[0]]; return Vector((x,(min(q) if q else -.15)-ab,z))
    le=stoff('leder') if False else cloth_mat('Mara_SchnurM','#e6cf9c','#8a6a5a','#3e2a38',sc=3.,rim=.4,lid=.69,amt=.2); O=[]; Zs=np.linspace(1.10,1.335,7)
    for a,z_ in zip(Zs,Zs[1:]):
        for s_ in(1,-1): O.append(rohr([auf(s_*.034,a),auf(0,(a+z_)/2,.011),auf(-s_*.034,z_)],.0032,le,6))
    for s_ in(1,-1): O.append(rohr([auf(s_*.034,1.335),auf(s_*.050,1.325,.012),auf(s_*.062,1.290,.012),auf(s_*.050,1.262,.010)],[.0032,.0030,.0028,.0022],le,6))
    [store_rest(o) for o in O if 'rest' not in o.data.attributes]; o=join(O,'Mara_Schnur'); sk.bind(o,5,('spine_01','spine_02','spine_03')); outline(o,.0009)
    P,N_,ax=ring_path(sk,(0,-.01,1.085),(.03,0,1),64,.034,.5); g=band('Mara_Schaerpe',P,N_,ax,.085,.010,True,cloth_mat('Mara_SchaerpeM','#c9853a','#6a3a35','#2c1828',sc=1.6,rim=.5,lid=.74,amt=.5,dirt='#8a5030')); sk.bind(g,6,('pelvis','spine_01')); store_rest(g) if 'rest' not in g.data.attributes else 0; outline(g,.0018)
HOEHE=.757
WEG=('Mantel','Mantelschoesse','Schal','Schalenden','Schulterpanzer','Riemenzeug','Armschiene','Bandagen','KetteArm','Ankerklinge')
def held_frei():
    """Held mit freiem Oberkoerper: nur Haut, Hose, Stiefel"""
    H=Held(); K=bpy.data.objects['Koerper']; straehnen(bpy.data.objects['Haare'])
    for n in WEG:
        if n in bpy.data.objects: bpy.data.objects.remove(bpy.data.objects[n])
    for o in list(bpy.data.objects):
        if o.type=='MESH' and o.parent is None and o.name not in('Koerper','Kopf','Haare','Bart','Ohren','Hose','Stiefel','Auge_l','Auge_r'): bpy.data.objects.remove(o)
    bm=bmesh.new(); bm.from_mesh(K.data); bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.calc_center_median().z<1.015 and abs(f.calc_center_median().x)<.24],context='FACES'); bm.to_mesh(K.data); bm.free()                # unter der Hose keine Haut
    n=len(K.data.polygons); q=np.zeros(n,np.int32); K.data.polygons.foreach_set('material_index',q); K.data.update(); return H
