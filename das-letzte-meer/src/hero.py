import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from body import *; from look import *; from head import *
HD=os.path.dirname(os.path.abspath(__file__))
def build_head_body():
    P={}; exec(open(HD+'/hero_params.py').read(),P)
    src=make_body(P['MACRO'],P['TARGETS']); TargetService.bake_targets(src)
    rig=HumanService.add_builtin_rig(src,'game_engine'); rig.name='Rig'
    vg={g.name:g.index for g in src.vertex_groups}
    def idx(*ns):
        ids={vg[n] for n in ns}; return [v.index for v in src.data.vertices if any(x.group in ids and x.weight>0.5 for x in v.groups)]
    # Mimik als Shape Keys (am ganzen Netz laden, dann uebertragen)
    EX=P['EXPR']; ed=TD+'/expression/units/caucasian/'
    for nm,_ in EX: TargetService.load_target(src,ed+nm+'.target.gz',weight=0,name=nm)
    kb=src.data.shape_keys.key_blocks; b0=np.array([k.co for k in kb[0].data])
    deltas={nm:np.array([k.co for k in kb[nm].data])-b0 for nm,_ in EX}
    P0={}
    def part(name,ids):
        o=sub_mesh(src,name,ids); vs=sorted(ids); base=np.array([v.co for v in o.data.vertices])
        P0[name]=vs; use=[n for n in deltas if np.abs(deltas[n][vs]).max()>1e-4]
        if use:
            o.shape_key_add(name='Basis')
            for n in use:
                k=o.shape_key_add(name=n); k.slider_min=-1; k.slider_max=2; k.data.foreach_set('co',(base+deltas[n][vs]).ravel())
        store_rest(o); return o
    body=part('Koerper',idx('body'))
    lashU=part('WimpernOben',idx('helper-l-eyelashes-2','helper-r-eyelashes-2')); lashD=part('WimpernUnten',idx('helper-l-eyelashes-1','helper-r-eyelashes-1'))
    teeth=part('Zaehne',idx('helper-upper-teeth','helper-lower-teeth')); tongue=part('Zunge',idx('helper-tongue'))
    eyes=[]
    for sd,x in (('l',1),('r',-1)):
        ids=idx(f'helper-{sd}-eye'); o=sub_mesh(src,'Auge_'+sd,ids); c=sum((v.co for v in o.data.vertices),Vector())/len(o.data.vertices)
        o.vertex_groups.clear()
        co=np.array([v.co for v in o.data.vertices]); c=Vector(((co.min(0)+co.max(0))/2).tolist())
        R=float((co.max(0)-co.min(0)).max()/2)
        for v in o.data.vertices: v.co-=c
        o.location=c; eyes.append((o,R))
    bvh=BVHTree.FromObject(body,bpy.context.evaluated_depsgraph_get()); H=Head(bvh,(0,-0.035,1.815))
    helper={'src':src,'idx':idx,'H':H}
    body.data.materials.append(skin_mat())
    dark=flat('Wimper','#120c14'); 
    lashU.data.materials.append(dark); lashD.data.materials.append(flat('WimperU','#5a3236'))
    teeth.data.materials.append(flat('Zahn','#e6ddd3')); tongue.data.materials.append(flat('Zunge','#8a3a3e'))
    em=eye_mat(eyes[0][1])
    for o,R in eyes: o.data.materials.append(em); 
    # Haare
    V,F,A=build_hair(H); hair=mesh_ob('Haare',V,F); store_rest(hair); wave_keys(hair,A)
    hair.data.materials.append(toon('Haar','#e6eaf0','#97a1c0','#565d86',t1=0.40,t2=0.12,soft=0.02,brush=0.05,rim=0.6,line_id=0.35))
    vgk={g.name:g.index for g in src.vertex_groups}
    sc=set(idx('scalp')); cap=sub_mesh(src,'Kappe',list(sc)); 
    for v in cap.data.vertices:
        d=(v.co-H.C).normalized(); v.co+=d*0.004
    store_rest(cap); cap.data.materials.append(toon('HaarKappe','#565d82','#414668','#2c3050',brush=0.0,rim=0,line_id=0.35))
    bm=toon('BraueM','#2a2732','#15131c','#0c0a12',brush=0,rim=0,line_id=0.5)
    brows=[brow(H,s,bm) for s in (1,-1)]
    parts=dict(body=body,lashU=lashU,lashD=lashD,teeth=teeth,tongue=tongue,hair=hair,cap=cap,browL=brows[0],browR=brows[1],eyeL=eyes[0][0],eyeR=eyes[1][0])
    # Rig
    for k in ('body','lashU','lashD','teeth','tongue','cap'):
        o=parts[k]; m=o.modifiers.new('Rig','ARMATURE'); m.object=rig; o.parent=rig
    for k in ('hair','browL','browR'):
        o=parts[k]; g=o.vertex_groups.new(name='head'); g.add(range(len(o.data.vertices)),1,'REPLACE'); m=o.modifiers.new('Rig','ARMATURE'); m.object=rig; o.parent=rig
    for k in ('eyeL','eyeR'):
        o=parts[k]; mw=o.matrix_world.copy(); o.parent=rig; o.parent_type='BONE'; o.parent_bone='head'; bpy.context.view_layer.update(); o.matrix_world=Matrix.Translation(o.location) if False else mw
    for k in ('body','cap'):
        sb=parts[k].modifiers.new('Glatt','SUBSURF'); sb.levels=1; sb.render_levels=1
    helper.update(rig=rig,parts=parts); return helper
from outfit import *
def build_all():
    h=build_head_body(); h['C']=build_outfit(h); bpy.data.objects.remove(h['src']); del h['src']
    p=h['parts']; C=h['C']
    for k,t in (('body',0.0017),('hair',0.0018),('cap',0.001),('lashU',0.0022)): outline(p[k],t)
    for k,o in C.items():
        if k in ('tails','scarftails'): 
            continue
        if k=='coat': thick(o,0.006)
        if 'rest' not in o.data.attributes: store_rest(o)
        outline(o,0.0022 if k in ('coat','pants','scarf','boots','shirt') else 0.0014)
    A=build_anchor(); store_rest(A); outline(A,0.0026); h['anchor']=A
    return h
