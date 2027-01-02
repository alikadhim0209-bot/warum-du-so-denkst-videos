# Anime-Szene -> Bloodshot-Rohdaten. exp2.py <ausgabe> <i0> <n> : Bilder i0+round(k*1.25)
import sys,os,time,struct,json,pickle; t0=time.time()
import numpy as np, w_film as N, bpy
from mathutils import Vector
aus=sys.argv[1]; L=[int(x) for x in sys.argv[2].split(',')]; os.makedirs(aus,exist_ok=True)
s=N.Film(); C=N.stoff(); sc=N.render_setup((1080,1920),1); N.sparen_bau(s); s.setze(L[0],C,sc); sc=bpy.context.scene; log=lambda *a: print('##',*a,round(time.time()-t0,1),flush=True); log('bau')
def sichtbar(): return [o for o in sc.objects if o.type in('MESH','CURVE','FONT') and not o.hide_render and o.visible_get(view_layer=bpy.context.view_layer) is not None]
# ---- Stoffe lesen: Grundfarbe, zwei Schattentoene, Schwellen
PAR={}
def lies(m):
    n=m.node_tree.nodes; mix=[x for x in n if x.type=='MIX' and not x.inputs[0].is_linked and abs(x.inputs[0].default_value-.55)<1e-3]; mr=[x for x in n if x.type=='MAP_RANGE' and x.interpolation_type=='SMOOTHSTEP']
    aov=[x for x in n if x.type=='OUTPUT_AOV']; lid=aov[0].inputs[1].default_value if aov else .5
    if not mix: 
        e=[x for x in n if x.type=='EMISSION']; return dict(art='flach',id=lid)
    lit,mid=mr[0],mr[1]; t=lambda x:((x.inputs[1].default_value+x.inputs[2].default_value)/2,(x.inputs[2].default_value-x.inputs[1].default_value)/2)
    c=[l.to_node for l in mid.outputs[0].links if l.to_node.type=='MIX'][0]
    def ton(k):
        if not k.is_linked: return ('fest',tuple(k.default_value[:3]))
        q=k.links[0].from_node; w=q.inputs[7] if not q.inputs[7].is_linked else q.inputs[6]; return ('mal',tuple(w.default_value[:3]))
    lw=[x for x in n if x.type=='LAYER_WEIGHT']; rim=0
    if lw:
        for x in mr[2:]:
            if abs(x.inputs[1].default_value-(t(mid)[0]+.02))<.002: rim=x.inputs[4].default_value
    no=[x for x in n if x.type=='TEX_NOISE'][0]; q=no.outputs[0].links[0].to_node; q=q.outputs[0].links[0].to_node; bru=q.inputs[1].default_value
    return dict(art='toon',id=lid,t1=t(lit)[0],s1=t(lit)[1],t2=t(mid)[0],s2=t(mid)[1],deep=ton(c.inputs[6]),schatten=ton(c.inputs[7]),rim=rim,brush=bru,basis=mix[0].inputs[6])
BI={}
def bildaus(im):
    a=np.empty(im.size[0]*im.size[1]*im.channels,np.float32); im.pixels.foreach_get(a); return (a.reshape(im.size[1],im.size[0],im.channels)[::-1],im.colorspace_settings.name,im.name)
for k in('Sand','Nio_Gesichtshaut','Nio_Auge','Gesichtshaut','Auge'):
    BI[k]=[(x.name,)+bildaus(x.image) for x in bpy.data.materials[k].node_tree.nodes if x.type=='TEX_IMAGE']; print('##',k,[(x[0],x[1].shape,x[2],x[3],float(x[1].min()),float(x[1].max())) for x in BI[k]])
pickle.dump(BI,open(aus+'/bilder.pkl','wb'),4)
# ---- Grundfarben einmal auf die Ecken backen (Cycles, nur Eigenfarbe)
sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=1
us={}
alle=[o for o in sc.objects if o.type=='MESH' and len(o.data.materials)]
for o in alle:
    for m in o.data.materials:
        if m and m.name not in PAR: PAR[m.name]=lies(m)
log('Stoffe',len(PAR))
zurueck=[]
def umbau(m):
    p=PAR[m.name]; 
    if p['art']!='toon' or m.get('um'): return
    n=m.node_tree; b=p['basis']; e=n.nodes.new('ShaderNodeEmission')
    if b.is_linked: n.links.new(b.links[0].from_socket,e.inputs[0])
    else: e.inputs[0].default_value=b.default_value
    o=[x for x in n.nodes if x.type=='OUTPUT_MATERIAL'][0]; n.links.new(e.outputs[0],o.inputs[0]); m['um']=1
for k in list(PAR): umbau(bpy.data.materials[k])
gebacken=set()
def backe(o,nam='BF'):
    if (o.data.name,nam) in gebacken or o.data.users==0: return
    gebacken.add((o.data.name,nam)); me=o.data
    if not me.polygons: return
    if 'Auge' in o.name or o.name=='Boden': pass
    ca=me.color_attributes.get(nam) or me.color_attributes.new(nam,'FLOAT_COLOR','CORNER'); me.color_attributes.active_color=ca
    mods=[(q,q.show_render) for q in o.modifiers]; 
    for q,_ in mods: q.show_render=False
    hr=o.hide_render; o.hide_render=False; hv=o.hide_get(); o.hide_set(False); hvp=o.hide_viewport; o.hide_viewport=False
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
    try: bpy.ops.object.bake(type='EMIT',target='VERTEX_COLORS',use_clear=False)
    except Exception as e: log('BACKFEHLER',o.name,str(e)[:160])
    for q,a in mods: q.show_render=a
    o.hide_render=hr; o.hide_set(hv); o.hide_viewport=hvp
# Augen und Boden feiner teilen, damit die Zeichnung auf die Ecken passt
import bmesh
for o in alle:
    if 'Auge' in o.name or o.name=='WSegelA':
        bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.subdivide_edges(bm,edges=bm.edges[:],cuts=1,use_grid_fill=True); bm.to_mesh(o.data); bm.free()
HR={o.name:o.hide_render for o in sc.objects}; fx=[(c_,c_.hide_render) for c_ in bpy.data.collections]
for o in sc.objects: o.hide_render=True
for o in alle:
    if HR[o.name]: continue
    t=time.time(); backe(o)
    if time.time()-t>4: log('gebacken',o.name,round(time.time()-t,1))
log('Farben gebacken')
for k in PAR:
    m=bpy.data.materials[k]
    if PAR[k]['art']!='toon': continue
    n=m.node_tree; no=[x for x in n.nodes if x.type=='TEX_NOISE'][0]; e=[x for x in n.nodes if x.type=='OUTPUT_MATERIAL'][0].inputs[0].links[0].from_node; n.links.new(no.outputs[0],e.inputs[0])
for o in alle:
    if not HR[o.name] and any(m and PAR[m.name].get('brush') for m in o.data.materials): backe(o,'BN')
for o in sc.objects: o.hide_render=HR[o.name]
log('gebacken alle')
NAMEN=list(PAR); FEST=('Boden','Rumpf','Dachbrett','KopieW','Gasse','Fels')
def netz(o,dg,cam):
    e=o.evaluated_get(dg); m=e.to_mesh(); 
    if m is None or not len(m.polygons): e.to_mesh_clear(); return []
    m.calc_loop_triangles(); nt=len(m.loop_triangles); li=np.empty(nt*3,np.int32); m.loop_triangles.foreach_get('loops',li); vi=np.empty(len(m.loops),np.int32); m.loops.foreach_get('vertex_index',vi); co=np.empty(len(m.vertices)*3,np.float32); m.vertices.foreach_get('co',co); co=co.reshape(-1,3)
    mw=np.array(o.matrix_world,np.float32); co=co@mw[:3,:3].T+mw[:3,3]; no=np.empty(len(m.loops)*3,np.float32); m.corner_normals.foreach_get('vector',no); nm=np.linalg.inv(mw[:3,:3]); no=no.reshape(-1,3)@nm; no/=np.linalg.norm(no,axis=1,keepdims=True)+1e-9
    mi=np.empty(nt,np.int32); m.loop_triangles.foreach_get('material_index',mi); bf=m.color_attributes.get('BF')
    if bf: f=np.empty(len(bf.data)*4,np.float32); bf.data.foreach_get('color',f); f=f.reshape(-1,4)[:,:3]; f=f if bf.domain=='CORNER' else f[vi]
    else: f=np.full((len(m.loops),3),.5,np.float32)
    bn=m.color_attributes.get('BN')
    if bn: r_=np.empty(len(bn.data)*4,np.float32); bn.data.foreach_get('color',r_); r_=r_.reshape(-1,4)[:,:1]; r_=r_ if bn.domain=='CORNER' else r_[vi]
    else: r_=np.full((len(m.loops),1),.5,np.float32)
    re=m.attributes.get('rest'); 
    if re: q_=np.empty(len(re.data)*3,np.float32); re.data.foreach_get('vector',q_); q_=q_.reshape(-1,3); q_=q_[vi] if re.domain=='POINT' else q_
    else: q_=np.zeros((len(m.loops),3),np.float32)
    f=np.hstack([f,r_,q_]); out=[]; P=co[vi[li]].reshape(-1,3,3); fn=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]); neg=np.linalg.det(mw[:3,:3])<0
    for k in np.unique(mi):
        mt=m.materials[min(k,len(m.materials)-1)]
        if mt is None: continue
        q=mi==k; nam=mt.name
        if nam=='Kontur': # nur die der Kamera zugewandten Dreiecke der umgestuelpten Huelle
            d=((cam-P[:,0])*fn).sum(1); q&=(d<0 if neg else d>0)
        if not q.any(): continue
        l=li.reshape(-1,3)[q].ravel(); out.append((nam,np.hstack([co[vi[l]],no[l],f[l]]).astype(np.float32)))
    e.to_mesh_clear(); return out
farbflach={}
for k,p in PAR.items():
    if p['art']=='flach':
        e=[x for x in bpy.data.materials[k].node_tree.nodes if x.type=='EMISSION']; farbflach[k]=(tuple(e[0].inputs[0].default_value[:3]),e[0].inputs[1].default_value) if e else ((0,0,0),1)
pickle.dump(dict(namen=NAMEN,par={k:{a:b for a,b in p.items() if a!='basis'} for k,p in PAR.items()},flach=farbflach),open(aus+'/stoffe.pkl','wb'))
for z,i in enumerate(L):
    while len([x for x in os.listdir(aus) if x[:1].isdigit() and x.endswith('.pkl')])>9: time.sleep(1)
    s.setze(i,C,sc); dg=bpy.context.evaluated_depsgraph_get(); ci,cp=N.cam_info(sc.camera,sc); cam=np.array(cp,np.float32); T=[]; F=[]; sz=[]
    for o in sc.objects:
        if o.hide_render or o.type not in('MESH','CURVE'): continue
        if o.type=='MESH' and 'BF' not in o.data.color_attributes: backe(o); dg=bpy.context.evaluated_depsgraph_get()
        fest=o.name.startswith(FEST)
        for nam,a in netz(o,dg,cam):
            if fest and nam!='Kontur':
                if z==0: F.append((o.name,nam,a))
            else: T.append((o.name,nam,a))
    li=[(l.name,l.data.type,float(l.data.energy),tuple(l.data.color),tuple(l.matrix_world.to_quaternion()@Vector((0,0,-1))),tuple(l.matrix_world.translation)) for l in sc.objects if l.type=='LIGHT' and not l.hide_render]
    b=sc.world.node_tree.nodes['Background']; welt=(tuple(b.inputs[0].default_value[:3]),b.inputs[1].default_value)
    pickle.dump(dict(i=i,netze=T,R=np.array(ci[0]),f=float(ci[1]),p=np.array(cp),licht=li,welt=welt,held=[float(x) for x in s.O[i+N.VB]]),open(f'{aus}/tmp','wb'),4); os.rename(f'{aus}/tmp',f'{aus}/{i:04d}.pk_')
    if z==0: pickle.dump(F,open(f'{aus}/fest.pkl','wb'),4)
    os.rename(f'{aus}/{i:04d}.pk_',f'{aus}/{i:04d}.pkl')
    log(i,'Dreiecke',sum(len(a[2]) for a in T)//3,'fest',sum(len(a[2]) for a in F)//3)
sys.stdout.flush(); os._exit(0)
