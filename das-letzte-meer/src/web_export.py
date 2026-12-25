"""Figur und Welt fuer den Three.js-Betrachter ausgeben (Farben je Ecke mit Cycles gebacken)"""
from scene import *
bpy.ops.wm.open_mainfile(filepath=WD+'/blend/hero_raw.blend')
from sets import *; from actor import *; import base64, json
for o in list(bpy.data.objects):
    if o.type in ('LIGHT','CAMERA'): bpy.data.objects.remove(o)
h=Hero(); h.place((0,0,0.026),0); stand_cover(h,0,(3,2,0)); h.p.apply(); h.wind_hair(0,0,0.26); h.wind_hair(0,0,0.26)
k=h.hair.data.shape_keys.key_blocks; k['wSin'].value=0; k['wCos'].value=0
h.expr(eyebrows_left_down=0.6,eyebrows_right_down=0.6,eye_left_slit=0.15,eye_right_slit=0.15); h.look(0,0,0.0)
C=dict(np.load(WD+'/exr/S10_stoff.npz')); FR=list(range(14,62)); h.cloth_set({a:b[FR[0]] for a,b in C.items()})
HELD=[o for o in bpy.data.objects if o.type=='MESH']
dead_world(True,True,120,5,3.0,bones=(1.5,-46,-0.6),wloc=(9,46,0.6)); lev=leviathan(); lev['root'].location=(-9.5,36,14.5); lev['root'].scale=(1.75,)*3; lev['root'].rotation_euler=(0,0,math.radians(12)); lev['head'].rotation_euler=(math.radians(10),0,math.radians(-4)); lev['jaw'].rotation_euler=(math.radians(26),0,0); lev['jaw'].location=(0,0.15,-0.28)
bpy.context.view_layer.update(); MATS=[]; MI={}
def basis(m):
    """Grundfarbe (Knoten-Ausgang oder fest) und Schattenverhaeltnisse eines Toon-Materials finden"""
    nt=m.node_tree; mix=[n for n in nt.nodes if n.type=='MIX' and n.data_type=='RGBA']; ein=lambda n,q:[s for s in n.inputs if s.type=='RGBA'][q]; fest=lambda s: tuple(s.default_value)[:3]
    for n in mix:   # MULTIPLY(basecol, Lichtfarbe): B kommt aus Kombinieren HSV
        a,b=ein(n,0),ein(n,1)
        if n.blend_type=='MULTIPLY' and b.is_linked and b.links[0].from_node.type=='COMBINE_COLOR':
            quelle=a.links[0].from_socket if a.is_linked else fest(a); break
    else: return None
    if isinstance(quelle,tuple):
        for q in mix:
            if q.blend_type=='MIX' and not ein(q,0).is_linked and not ein(q,1).is_linked: dp,sh=fest(ein(q,0)),fest(ein(q,1)); break
        r=lambda c: [c[i]/max(quelle[i],1e-4) for i in range(3)]; return quelle,r(sh),r(dp)
    M=[q for q in mix if q.blend_type=='MULTIPLY' and ein(q,0).is_linked and ein(q,0).links[0].from_socket==quelle and not ein(q,1).is_linked]; return quelle,list(fest(ein(M[1],1))),list(fest(ein(M[0],1)))
DICKE=dict(Haut=1.7,Haar=1.8,HaarKappe=1.0,Auge=0,BraueM=0,Wimper=0,WimperU=0,Zahn=0,Zunge=0,Sand=0,Fels=16,Knochen=16,LevHaut=40,LevBauch=40,LevZahn=30,LevMaul=0,LevAuge=0,LevLicht=0)
GL=('Klinge','Eisen','Messing','Schneide','LevHaut')
def mat(m):
    n=m.name.split('.')[0]
    if n in MI: return MI[n]
    b=basis(m) if n not in('Sand',) else None; nt=m.node_tree; art=0; em=nt.nodes.new('ShaderNodeEmission'); out=[q for q in nt.nodes if q.type=='OUTPUT_MATERIAL'][0]; sh=dp=[1,1,1]
    if b:
        q,sh,dp=b
        if isinstance(q,tuple): em.inputs[0].default_value=q+(1,)
        else: nt.links.new(q,em.inputs[0])
        nt.links.new(em.outputs[0],out.inputs[0])
    else:
        art=1; e=[q for q in nt.nodes if q.type=='EMISSION' and q!=em]
        if e: 
            for l in list(e[0].inputs[1].links): nt.links.remove(l)
            e[0].inputs[1].default_value=1
    if n=='Rune': art=2
    MI[n]=len(MATS); MATS.append(dict(n=n,sh=[round(x,3) for x in sh],dp=[round(x,3) for x in dp],art=art,gl=1 if n in GL else 0,d=DICKE.get(n,2.2 if m.name not in('Klinge','Schneide') else 2.6))); print('M',MATS[-1],flush=True); return MI[n]
sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=1; sc.cycles.device='CPU'
def echt(o,extra=None):
    """ausgewertetes Netz ohne Kontur als eigenes Objekt"""
    for q in o.modifiers:
        if q.name=='Kontur' or q.type=='SOLIDIFY' and q.name=='Kontur': q.show_viewport=q.show_render=False
    if o.name.startswith('Auge_'): q=o.modifiers.new('f','SUBSURF'); q.subdivision_type='SIMPLE'; q.levels=q.render_levels=3
    if extra: extra()
    dg=bpy.context.evaluated_depsgraph_get(); dg.update(); e=o.evaluated_get(dg); return bpy.data.meshes.new_from_object(e,preserve_all_data_layers=True,depsgraph=dg),e.matrix_world.copy()
def ecken(me,M,farbe=True):
    me.calc_loop_triangles(); T=np.empty(len(me.loop_triangles)*3,np.int32); me.loop_triangles.foreach_get('loops',T); mi=np.empty(len(me.loop_triangles),np.int32); me.loop_triangles.foreach_get('material_index',mi)
    v=np.empty(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',v); v=v.reshape(-1,3); R=np.array(M); v=v@R[:3,:3].T+R[:3,3]; lv=np.empty(len(me.loops),np.int32); me.loops.foreach_get('vertex_index',lv); nn=np.empty(len(me.loops)*3,np.float32); me.corner_normals.foreach_get('vector',nn); nn=nn.reshape(-1,3)@np.linalg.inv(R[:3,:3]); nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9
    c=None
    if farbe: a=me.color_attributes['Farbe'].data; c=np.empty(len(a)*4,np.float32); a.foreach_get('color_srgb',c); c=c.reshape(-1,4)[:,:3]
    return T,mi,v,lv,nn,c
def feiner(me,lang,wo=None,runden=6):
    """lange Kanten teilen, damit Rost und Narben in die Eckenfarben passen"""
    import bmesh; bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.triangulate(bm,faces=bm.faces)
    for _ in range(runden):
        E=[q for q in bm.edges if q.calc_length()>lang and (wo is None or wo((q.verts[0].co+q.verts[1].co)/2))]
        if not E: break
        bmesh.ops.subdivide_edges(bm,edges=E,cuts=1); bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>3])
    bm.to_mesh(me); bm.free()
def backen(me,M):
    ob=bpy.data.objects.new('Back',me); sc.collection.objects.link(ob); ob.matrix_world=M; a=me.color_attributes.new('Farbe','BYTE_COLOR','CORNER'); me.color_attributes.active_color=a
    for o in bpy.context.selected_objects: o.select_set(False)
    ob.select_set(True); bpy.context.view_layer.objects.active=ob; bpy.ops.object.bake(type='EMIT',target='VERTEX_COLORS',margin=0); return ob
TEIL={}
def dazu(gr,o,dyn=None):
    me,M=echt(o)
    if o.name=='Ankerklinge': feiner(me,0.016)
    if o.name=='Koerper': feiner(me,0.0014,lambda c: c.z>1.735 and c.z<1.86 and c.y<-0.06 and (0.034<c.x<0.062 or -0.064<c.x<-0.026 and c.z<1.76))
    if o.name=='Schulterpanzer': feiner(me,0.02)
    idx=[mat(m) if m and m.name!='Kontur' else -1 for m in me.materials] or [0]; ob=backen(me,M); T,mi,v,lv,nn,c=ecken(me,M); ls=T; m_=np.array(idx)[np.repeat(mi,3)]; ok=m_>=0; D=np.zeros((len(v),0),np.float32)
    if dyn is not None: D=dyn(v)
    row=dict(p=v[lv[ls]][ok],n=nn[ls][ok],c=c[ls][ok],m=m_[ok],vi=lv[ls][ok],D=D[lv[ls]][ok]); TEIL.setdefault(gr,[]).append(row); bpy.data.objects.remove(ob); print('E',o.name,len(v),ok.sum()//3,flush=True)
def haar_dyn(v0):
    out=[]
    for a in ('wSin','wCos'):
        def f(): k['wSin'].value=0; k['wCos'].value=0; k[a].value=1; h.hair.data.update()
        me,M=echt(h.hair,f); q=np.empty(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',q); R=np.array(M); out.append(q.reshape(-1,3)@R[:3,:3].T+R[:3,3]-v0)
    k['wSin'].value=0; k['wCos'].value=0; return np.concatenate(out,1)
b64=lambda a: base64.b64encode(a.tobytes()).decode()
def packen(gr):
    R=TEIL[gr]; off=0; P=np.concatenate([r['p'] for r in R]); N_=np.concatenate([r['n'] for r in R]); Cc=np.concatenate([r['c'] for r in R]); Mm=np.concatenate([r['m'] for r in R]); DD=np.concatenate([r['D'] for r in R]) if R[0]['D'].shape[1] else None
    lo,hi=P.min(0),P.max(0); s=float((hi-lo).max()); q=np.round((P-lo)/s*65535).astype(np.uint16); nq=np.round(N_*127).astype(np.int8); cq=np.round(np.clip(Cc,0,1)*255).astype(np.uint8); K=np.concatenate([q.astype(np.int32),nq.astype(np.int32),cq.astype(np.int32),Mm[:,None].astype(np.int32)],1); u,first,inv=np.unique(K,axis=0,return_index=True,return_inverse=True); inv=inv.ravel()
    d=dict(n=len(u),lo=lo.tolist(),s=s,p=b64(q[first]),nn=b64(np.concatenate([nq[first],np.zeros((len(u),1),np.int8)],1)),c=b64(np.concatenate([cq[first],Mm[first,None].astype(np.uint8)],1)),i=b64(inv.astype(np.uint32)),t=len(inv)//3)
    if DD is not None: g=float(np.abs(DD).max()); d.update(ds=g,d=b64(np.round(DD[first]/g*32767).astype(np.int16)))
    print('G',gr,len(u),d['t'],round(sum(len(x) for x in d.values() if isinstance(x,str))/1e6,2),'MB',flush=True); return d
t0=time.time(); OUT=dict(teile={})
for o in HELD:
    if o.name in ('Mantelschoesse','Schalenden'): continue
    dazu('haar' if o.name=='Haare' else 'held',o,haar_dyn if o.name=='Haare' else None)
for q in bpy.context.selected_objects: q.select_set(False)
FEL=[q for q in bpy.data.objects if q.name.startswith('Fels')]
for q in FEL: q.select_set(True)
bpy.context.view_layer.objects.active=FEL[0]; bpy.ops.object.join()
for o in [q for q in bpy.data.objects if q.type=='MESH' and q not in HELD]:
    if o.name.startswith('Lev'): dazu('lev',o)
    elif o.name!='Boden': dazu('welt',o)
OUT['teile']={g:packen(g) for g in TEIL}
# Stoff: Bilder der Simulation
OUT['stoff']=[]
for nm,c in h.cl.items():
    A=np.stack([C[nm][i] for i in FR]).astype(np.float32); lo=A.min((0,1)); s=float((A.max((0,1))-lo).max()); F=np.array([(a,b_,c_,a,c_,d) for a,b_,c_,d in c['F']],np.uint16)
    me=c['o'].data; m=[x for x in me.materials if x and x.name!='Kontur'][0]; ob2=backen(me.copy(),Matrix.Identity(4)); q=ob2.data.color_attributes['Farbe'].data; cc=np.empty(len(q)*4,np.float32); q.foreach_get('color_srgb',cc); cc=cc.reshape(-1,4)[:,:3]; lv=np.empty(len(ob2.data.loops),np.int32); ob2.data.loops.foreach_get('vertex_index',lv); vc=np.zeros((A.shape[1],3)); cnt=np.zeros(A.shape[1]); np.add.at(vc,lv,cc); np.add.at(cnt,lv,1); vc/=np.maximum(cnt,1)[:,None]
    OUT['stoff'].append(dict(n=A.shape[1],b=len(FR),lo=lo.tolist(),s=s,p=b64(np.round((A-lo)/s*65535).astype(np.uint16)),c=b64(np.concatenate([np.round(vc*255),np.full((len(vc),1),mat(m))],1).astype(np.uint8)),i=b64(F.ravel())))
OUT['mats']=MATS; W_=80; t=np.linspace(-1,1,W_); ax=np.sign(t)*(np.abs(t)**2.4)*170+t*6; OUT['boden']=dict(k=W_,ax=[round(float(x),3) for x in ax],z=b64(np.array([[ground_z(x,y) for x in ax] for y in ax],np.float32)))
json.dump(OUT,open(WD+'/web/welt.json','w')); print('FERTIG',round(os.path.getsize(WD+'/web/welt.json')/1e6,2),'MB',round(time.time()-t0),'s')
import cv2
for n in ('gold','tot','rot'): cv2.imwrite(f'{WD}/web/{n}.jpg',cv2.resize(cv2.imread(f'{WD}/sky/{n}.png'),(1024,1643),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_JPEG_QUALITY,84])
cv2.imwrite(WD+'/web/boden.jpg',cv2.resize(cv2.imread(WD+'/tex/boden.png'),(2048,2048),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_JPEG_QUALITY,80])
quit_()
