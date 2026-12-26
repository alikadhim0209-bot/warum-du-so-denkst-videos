"""Held Version 2: Anime-Kopf, Muskelkoerper, offene Jacke, neue Waffe"""
from outfit import *; from anime_kopf import *; from frisur import *; from koerper2 import *; import figuren
from mathutils.bvhtree import BVHTree
def cut_faces(o,weg):
    bm=bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table(); bmesh.ops.delete(bm,geom=[v for v in bm.verts if weg(v.co)],context='VERTS'); bm.to_mesh(o.data); bm.free()
def koerper_haut(cols):
    def base(n): f=n.add('ShaderNodeAttribute',attribute_name='furche').outputs['Fac']; return n.mix(n.step(f,.25,.60,0,.80),hexc(cols[0]),hexc(cols[1]))
    return toon('Haut',*cols,t1=.34,t2=.05,soft=.018,brush=0,rim=.35,base_fn=base,line_id=.15)
def an_knochen(o,rig,b='head',extra=None):
    g=o.vertex_groups.new(name=b); g.add(range(len(o.data.vertices)),1,'REPLACE'); m=o.modifiers.new('Rig','ARMATURE'); m.object=rig; o.parent=rig
def ohren(src,rig,S,cols):
    vg=src.vertex_groups['ears'].index; ids={v.index for v in src.data.vertices if any(g.group==vg and g.weight>.5 for g in v.groups)}; o=sub_mesh(src,'Ohren',ids); o.vertex_groups.clear()
    for v in o.data.vertices:
        s=1 if v.co.x>0 else -1; p=v.co.copy(); y=(p.y+.052)*1.10; z=(p.z-1.771)*1.10; t=S.b.ray_cast(Vector((s*2,.035,.37)),Vector((-s,0,0)))[0]; x0=t.x*HOCH*s; v.co=(s*(x0+(p.x*s-.0790)*1.05-.001),NULL[1]+.035*HOCH+y,NULL[2]+.365*HOCH+z)
    sb=o.modifiers.new('Glatt','SUBSURF'); sb.levels=sb.render_levels=1; o.data.materials.append(bpy.data.materials.get('Ohrhaut') or toon('Ohrhaut',*cols,t1=.34,t2=.05,soft=.018,brush=0,rim=.3,line_id=.15)); store_rest(o); an_knochen(o,rig); outline(o,.0010); return o
def haar_vom_koerper(hair,body,A,ab=.007):
    """lange Straehnen liegen auf Hals und Schultern auf, statt hindurchzugehen (Ring fuer Ring verschoben)"""
    me=body.data; b=BVHTree.FromPolygons([v.co for v in me.vertices],[p.vertices for p in me.polygons]); co=np.array([v.co for v in hair.data.vertices]).reshape(-1,8,3); t=np.array([a[0] for a in A]).reshape(-1,8)[:,0]; D=np.zeros((len(co),3)); N=0
    start=np.where(np.diff(np.r_[2.0,t])<0)[0]; ende=np.r_[start[1:],len(co)]
    for s0,e0 in zip(start,ende):
        if co[s0:e0,:,2].min()>1.70: continue
        d=np.zeros((e0-s0,3))
        for i in range(s0+1,e0):
            q=co[i]+d[i-s0-1]*.92; m=q.mean(0)
            if m[2]>1.72: continue
            h=np.linalg.norm(q-m,axis=1).min(); c,n,_,di=b.find_nearest(Vector(m))
            if c is None or di>.14: d[i-s0]=d[i-s0-1]*.92; continue
            s=(Vector(m)-c).dot(n); g=max(0,ab+h-s); d[i-s0]=d[i-s0-1]*.92+np.array(n)*g; N+=g>0
        for _ in range(2): d[1:-1]=(d[:-2]+d[1:-1]*2+d[2:])/4
        D[s0:e0]=d
    co+=D[:,None]; hair.data.vertices.foreach_set('co',co.ravel()); hair.data.update(); return N
def bart(S,farben,l=1.0,voll=False,wange=False):
    f=Frisur(S,5); wo=lambda p: (math.degrees(math.atan2(p.x,-p.y)),math.degrees(math.atan2(p.z,math.hypot(p.x,p.y))))
    def an(x,z): p=S.vorn(x,z); return None if p is None else wo(p-S.C)
    for z,xs,L,W in((.205,(.215,.185),.17,.085),(.150,(.185,.150,.115),.17,.085),(.108,(.150,.112,.074,.036),.19,.085),(.066,(.110,.072,.034),.22,.085),(.030,(.060,.022),.24,.085)):
        L*=l
        for x in xs:
            for q in(1,-1):
                w=an(q*x,z)
                if w: f.str(*w,Vector((-q*x*1.1,-.10,-1)),L,W,(-q*x*.9,-.03,-.9),auf=.010,ab=.030,seg=10,jit=.045,flach=.38,zacken=0,tip=2.3,kleb=.30 if z>.12 else 0,wurzel=.8)
    if voll:
        def hoehe(az,z): return min(((abs(S.at(az,e)[0].z-z),e) for e in range(-70,40,2) if S.at(az,e)[0] is not None),default=(9,None))[1]
        for z,azs,L,W in((.470,(74,80),.13,.050),(.420,(73,79),.13,.055),(.370,(70,76,81),.13,.055),(.325,(64,71,78),.13,.058),(.285,(57,64,72,80),.13,.060),(.245,(50,58,66,74,81),.13,.062),(.205,(46,54,62,70,78),.13,.062),(.165,(50,58,66,74),.12,.062)):   # Koteletten bis zum Ohr und Wangen, dicht anliegend
            for az in azs:
                for q in(1,-1): f.str(q*az,hoehe(q*az,z),Vector((-q*.10,-.30,-1)),L*(.8+.2*l),W,(-q*.15,-.10,-.9),auf=.006,ab=.016,seg=9,jit=.03,flach=.32,zacken=0,tip=2.4,kleb=.8,wurzel=.6)
        for x,z,L,W in((.172,.222,.13,.058),(.140,.196,.15,.060),(.118,.172,.15,.060)):
            for q in(1,-1):
                w=an(q*x,z)
                if w: f.str(*w,Vector((-q*.30,-.12,-1)),L,W,(-q*.25,-.02,-.9),auf=.006,ab=.018,seg=9,jit=.03,flach=.34,zacken=0,tip=2.4,kleb=.7,wurzel=.7)
    if wange:   # dichter Wangenbart: Reihen vom Mundwinkel bis zur Kotelette, flach anliegend
        hh=lambda az,z: min(((abs(S.at(az,e)[0].z-z),e) for e in range(-70,40,2) if S.at(az,e)[0] is not None),default=(9,None))[1]
        for z,azs in((.420,(66,70)),(.385,(60,65,69)),(.350,(55,60,65,69)),(.315,(50,55,60,65)),(.280,(46,51,56,61))):
            for az in azs:
                for q in(1,-1): f.str(q*az,hh(q*az,z),Vector((-q*.14,-.25,-1)),.12,.056,(-q*.15,-.08,-.9),auf=.006,ab=.014,seg=9,jit=.04,flach=.30,zacken=0,tip=2.5,kleb=.85,wurzel=.55)
        for x,z,L,W in((.268,.395,.12,.050),(.250,.352,.12,.054),(.272,.340,.12,.054),(.228,.318,.12,.056),(.252,.305,.12,.056),(.202,.288,.12,.056),(.230,.272,.12,.058),(.174,.262,.12,.056),(.204,.245,.12,.058),(.146,.242,.12,.054),(.176,.222,.12,.056),(.118,.226,.12,.050),(.150,.204,.12,.054),(.098,.212,.11,.046)):
            for q in(1,-1):
                w=an(q*x,z)
                if w: f.str(*w,Vector((-q*.28,-.14,-1)),L,W,(-q*.25,-.03,-.9),auf=.006,ab=.014,seg=9,jit=.05,flach=.30,zacken=0,tip=2.6,kleb=.85,wurzel=.55)
    for q in(1,-1):   # Schnurrbart
        for x,z,L,W in((.012,.205,.150,.050),(.030,.207,.150,.048),(.050,.200,.135,.044)): f.str(*an(q*x,z),Vector((q*.95,-.10,-.35)),L,W,(q*-.05,0,-2.6),auf=.012,ab=.016,seg=10,jit=.02,flach=.5,zacken=0,tip=2.3,wurzel=.7,kleb=.9)
    V,F,A=f.welt(); o=mesh_ob('Bart',V,F); store_rest(o); strichstaerke(o,f.K); at=o.data.attributes.new('haart','FLOAT','POINT'); at.data.foreach_set('value',np.array([a[0] for a in A],np.float32)); o.data.attributes.new('haarton','FLOAT','POINT'); o.data.materials.append(bpy.data.materials['Haar']); return o
def klappe(S,q):
    """Augenklappe mit Band rund um den Kopf"""
    leder=cloth_mat('KlappenLeder','#2a2026','#150e16','#08060c',2.0,.5,.72,.4,'#120c10'); V=[];F=[]; nx,nz=16,14
    for j in range(nz+1):
        for i in range(nx+1):
            a=i/nx*2-1; b=j/nz*2-1; x,z=a*math.sqrt(1-b*b/2),b*math.sqrt(1-a*a/2); x*= .098*(1-.22*max(0,-z)); z*=.070; p=S.vorn(q*(.150+x),.432+z); V.append((p.x,p.y-.012-.012*(1-min(1,a*a+b*b)),p.z))
    for j in range(nz):
        for i in range(nx): k=j*(nx+1)+i; f=(k,k+1,k+nx+2,k+nx+1); F.append(f if q>0 else f[::-1])
    o=mesh_ob('Klappe',welt(V),F); o.data.materials.append(leder); m=o.modifiers.new('d','SOLIDIFY'); m.thickness=.002; m.offset=1; fix=[]
    n=80; P=[];N=[]; ax=Vector((q*.62,0,1)).normalized(); u=Vector((0,-1,0)); v=ax.cross(u); c=Vector((0,0,.432+.15*.62))
    for i in range(n): a=2*math.pi*i/n; d=u*math.cos(a)+v*math.sin(a); h=S.b.ray_cast(c+d*2,-d); P.append(Vector(welt(tuple(h[0]+d*.006)).tolist())); N.append(d)
    b=band('Band',P,N,ax,.0085,.0016,True,leder); return [o,b]
def _gruppe(name,obs,state):
    c=bpy.data.collections.get(name) or bpy.data.collections.new(name)
    for o in obs:
        if o.name not in c.objects: c.objects.link(o)
    for q in c.collection_objects: q.light_linking.link_state=state
    return c
def gesichtslicht(haupt,rot,energie,farbe='#fff0dc'):
    """Gesicht bekommt ein eigenes, schoenes Licht ohne Haarschatten (wie im Anime); der Rest das Hauptlicht"""
    ge=[bpy.data.objects[n] for n in('Kopf','Auge_l','Auge_r')]; ha=[bpy.data.objects[n] for n in('Haare','Bart') if n in bpy.data.objects]
    haupt.light_linking.receiver_collection=_gruppe('OhneGesicht',ge,'EXCLUDE'); l=sun(rot,energie,farbe,name='Gesichtslicht'); l.light_linking.receiver_collection=_gruppe('NurGesicht',ge,'INCLUDE'); l.light_linking.blocker_collection=_gruppe('OhneHaarschatten',ha,'EXCLUDE'); return l
import os
KRAFT=float(os.environ.get('KRAFT',.85)); EXTRA=float(os.environ.get('EXTRA',-.5)); ARM=float(os.environ.get('ARM',.2))
def baue_held(sp,kleidung=True,schal=True,waffe=True):
    src=muskel_koerper(EXTRA,ARM); rig=HumanService.add_builtin_rig(src,'game_engine'); rig.name='Rig'; bones={b.name:tuple(b.head_local) for b in rig.data.bones}
    vg={g.name:g.index for g in src.vertex_groups}; ids=[v.index for v in src.data.vertices if any(x.group==vg['body'] and x.weight>.5 for x in v.groups)]; lo=sub_mesh(src,'Koerper',ids); hals_formen(lo); cut_faces(lo,lambda c:c.z>1.762); brust_glatt(lo); roh=lo.copy(); roh.data=lo.data.copy(); bpy.context.scene.collection.objects.link(roh)
    aufsetzen(lo,bones,KRAFT,2); cols=sp.get('haut',HAUT); h=dict(rig=rig,parts=dict(body=lo),nackt=True,schulter=1.13); hm=koerper_haut(cols); lo.data.materials.append(hm); C={}
    if kleidung: C=h['C']=build_outfit(h)
    else:
        lo.data.materials.append(cloth_mat('LederDunkel','#38292a','#1d1420','#0d0912',1.6,0.55,0.66,0.5,'#1b1217'))
    mats=list(lo.data.materials); names={g.index:g.name for g in roh.vertex_groups}; bs=set(bones); D=[max(((g.weight,names[g.group]) for g in v.groups if names[g.group] in bs),default=(0,''))[1] for v in roh.data.vertices]
    for m in mats: roh.data.materials.append(m)
    for p in roh.data.polygons:
        ds=[D[v] for v in p.vertices]
        if all(d.startswith('hand_') or '_01_' in d and not d.startswith('upper') or (kleidung and d.startswith('lowerarm_l')) for d in ds) and all('spine' not in d and 'clav' not in d for d in ds): p.material_index=len(mats)-1
    bein={i for i,d in enumerate(D) if d.startswith(('thigh','calf','foot','ball'))} if kleidung else set()
    bm=bmesh.new(); bm.from_mesh(roh.data); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm,geom=[f for f in bm.faces if all(v.index in bein for v in f.verts)],context='FACES'); bm.to_mesh(roh.data); bm.free()
    for g in list(roh.vertex_groups):
        if g.name not in bs: roh.vertex_groups.remove(g)
    dichter(roh,2); aufsetzen(roh,bones,KRAFT,5); roh.data.shade_smooth(); store_rest(roh); bpy.data.objects.remove(lo); roh.name='Koerper'; m=roh.modifiers.new('Rig','ARMATURE'); m.object=rig; roh.parent=rig; outline(roh,.0019); h['parts']=dict(body=roh)
    # Kopf
    sk=sp.get('stoppel_kopf'); kopf,augen,S=baue_kopf({**sp,'haaransatz':sp.get('ansatz',ANSATZ),'kappe':sp.get('kappe',sp['haar'][1])}); an_knochen(kopf,rig); outline(kopf,.0012)
    for o in augen: an_knochen(o,rig)
    ohren(src,rig,S,cols); hair,A=baue_haare(S,sp['stil'],sp['haar'],sp.get('seed',3)); haar_vom_koerper(hair,roh,A); wave_keys(hair,[(t,ph,L,None) for t,ph,L in A],.022); an_knochen(hair,rig); outline(hair,.0015,vg='strich')
    if sp.get('bart'): b=bart(S,sp['haar'],float(sp['bart']),sp['bart'] is not True,sp.get('wange',False)); an_knochen(b,rig); outline(b,.0012,vg='strich')
    if sp.get('klappe'):
        for o in klappe(S,sp['klappe']): store_rest(o); an_knochen(o,rig); outline(o,.0012)
    for k,o in C.items():
        if k in('tails','scarftails'): continue
        if k=='coat': thick(o,.006)
        if 'rest' not in o.data.attributes: store_rest(o)
        outline(o,.0022 if k in('coat','pants','scarf','boots') else .0014)
    if not schal:
        for n in('Schal','Schalenden'):
            if n in bpy.data.objects: bpy.data.objects.remove(bpy.data.objects[n])
    bpy.data.objects.remove(src); h['S']=S; h['kopf']=kopf; h['haar']=hair; return h
from head import wave_keys
