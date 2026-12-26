import bpy, math
from mathutils import Vector
def clear():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
def hexc(h,a=1.0):
    h=h.lstrip('#'); r=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(((c/12.92) if c<=0.04045 else ((c+0.055)/1.055)**2.4) for c in r)+(a,)
class NT:
    """kleiner Helfer, um Shader-Nodes kurz zu schreiben"""
    def __init__(s,tree): s.t=tree; s.n=tree.nodes; s.l=tree.links
    def add(s,typ,**kw):
        nd=s.n.new(typ)
        ins=kw.pop('i',{})
        for k,v in kw.items(): setattr(nd,k,v)
        for k,v in ins.items():
            sock=nd.inputs[k]
            if hasattr(v,'is_output') or isinstance(v,bpy.types.NodeSocket): s.l.new(v,sock)
            else: sock.default_value=v
        return nd
    def math(s,op,a,b=0.0,clamp=False):
        nd=s.add('ShaderNodeMath',operation=op,use_clamp=clamp)
        for i,v in enumerate((a,b)):
            if isinstance(v,bpy.types.NodeSocket): s.l.new(v,nd.inputs[i])
            else: nd.inputs[i].default_value=v
        return nd.outputs[0]
    def step(s,val,lo,hi,a=0.0,b=1.0):
        nd=s.add('ShaderNodeMapRange',interpolation_type='SMOOTHSTEP')
        s.l.new(val,nd.inputs[0]); nd.inputs[1].default_value=lo; nd.inputs[2].default_value=hi; nd.inputs[3].default_value=a; nd.inputs[4].default_value=b
        return nd.outputs[0]
    def mix(s,f,a,b,blend='MIX'):
        nd=s.add('ShaderNodeMix',data_type='RGBA',blend_type=blend,clamp_factor=True)
        for sock,v in ((nd.inputs[0],f),(nd.inputs[6],a),(nd.inputs[7],b)):
            if isinstance(v,bpy.types.NodeSocket): s.l.new(v,sock)
            else: sock.default_value=v
        return nd.outputs[2]
def mat_new(name):
    m=bpy.data.materials.get(name)
    if m: bpy.data.materials.remove(m)
    m=bpy.data.materials.new(name); m.use_nodes=True; m.node_tree.nodes.clear(); return m
def toon(name, base, shadow=None, deep=None, t1=0.32, soft=0.03, t2=0.06, rough=0.35, spec=0.0, rim=0.5, brush=0.10, brush_scale=14.0, base_fn=None, line_id=0.5, emit=None, emit_strength=0.0, normal_fn=None):
    """Drei-Ton-Cel-Shader mit leicht gemalter Schattenkante, Glanz und Streiflicht"""
    m=mat_new(name); n=NT(m.node_tree)
    base=hexc(base) if isinstance(base,str) else base
    shadow=hexc(shadow) if isinstance(shadow,str) else (shadow or tuple(c*f for c,f in zip(base,(0.42,0.38,0.52)))+(1,))
    deep=hexc(deep) if isinstance(deep,str) else (deep or tuple(c*f for c,f in zip(shadow,(0.42,0.42,0.52)))+(1,))
    if len(shadow)>4: shadow=shadow[:4]
    if len(deep)>4: deep=deep[:4]
    dif=n.add('ShaderNodeBsdfDiffuse',i={'Color':(1,1,1,1)})
    if normal_fn: n.l.new(normal_fn(n),dif.inputs['Normal'])
    s2r=n.add('ShaderNodeShaderToRGB',i={0:dif.outputs[0]})
    sep=n.add('ShaderNodeSeparateColor',mode='HSV',i={0:s2r.outputs[0]})
    val=sep.outputs[2]
    geo=n.add('ShaderNodeAttribute',attribute_name='rest')
    nz=n.add('ShaderNodeTexNoise',i={'Vector':geo.outputs['Vector'],'Scale':brush_scale,'Detail':3.0,'Roughness':0.6})
    v=n.math('ADD',val,n.math('MULTIPLY',n.math('SUBTRACT',nz.outputs[0],0.5),brush))
    lit=n.step(v,t1-soft,t1+soft); mid=n.step(v,t2-soft,t2+soft)
    basecol=base
    if base_fn: basecol=base_fn(n)
    def scaled(ref):   # Schattenfarbe folgt der Textur
        if not base_fn: return ref
        ratio=tuple(min(4.0,r/max(b,1e-4)) for r,b in zip(ref[:3],base[:3]))+(1,)
        return n.mix(1.0,basecol,ratio,'MULTIPLY')
    c=n.mix(mid,scaled(deep),scaled(shadow))
    # Lichtfarbe einfliessen lassen
    norm=n.add('ShaderNodeCombineColor',mode='HSV',i={0:sep.outputs[0],1:sep.outputs[1],2:1.0})
    litcol=n.mix(0.55,basecol,n.mix(1.0,basecol,norm.outputs[0],'MULTIPLY'))
    c=n.mix(lit,c,litcol)
    hi=n.step(v,1.15,1.5,0,0.35); c=n.mix(hi,c,(1,1,1,1),'SOFT_LIGHT')
    if spec>0:
        gl=n.add('ShaderNodeBsdfGlossy',i={'Roughness':rough})
        if normal_fn: n.l.new(normal_fn(n),gl.inputs['Normal'])
        g2=n.add('ShaderNodeShaderToRGB',i={0:gl.outputs[0]})
        gv=n.add('ShaderNodeSeparateColor',mode='HSV',i={0:g2.outputs[0]})
        gs=n.step(n.math('ADD',gv.outputs[2],n.math('MULTIPLY',n.math('SUBTRACT',nz.outputs[0],0.5),brush*2)),0.75,0.95,0,spec)
        c=n.mix(gs,c,n.mix(0.5,(1,1,1,1),g2.outputs[0]),'MIX')
    if rim>0:
        lw=n.add('ShaderNodeLayerWeight',i={'Blend':0.32})
        r=n.step(lw.outputs['Facing'],0.56,0.66)
        r=n.math('MULTIPLY',r,n.step(v,t2+0.02,t1+0.2,0,rim))
        c=n.mix(r,c,n.mix(0.5,(1,1,1,1),norm.outputs[0]),'SCREEN')
    em=n.add('ShaderNodeEmission',i={'Color':c,'Strength':1.0})
    out=n.add('ShaderNodeOutputMaterial')
    sh=em.outputs[0]
    if emit is not None:
        e2=n.add('ShaderNodeEmission',i={'Color':hexc(emit) if isinstance(emit,str) else emit,'Strength':emit_strength})
        ad=n.add('ShaderNodeAddShader',i={0:sh,1:e2.outputs[0]}); sh=ad.outputs[0]
    n.l.new(sh,out.inputs[0])
    aov=n.add('ShaderNodeOutputAOV'); aov.aov_name='ID'; aov.inputs[1].default_value=line_id
    return m
def outline_mat(name='Kontur',col='#0a0710'):
    m=mat_new(name); n=NT(m.node_tree)
    em=n.add('ShaderNodeEmission',i={'Color':hexc(col)}); tr=n.add('ShaderNodeBsdfTransparent')
    g=n.add('ShaderNodeNewGeometry'); mx=n.add('ShaderNodeMixShader',i={0:g.outputs['Backfacing'],1:em.outputs[0],2:tr.outputs[0]})
    out=n.add('ShaderNodeOutputMaterial',i={0:mx.outputs[0]})
    m.use_backface_culling=True; m.surface_render_method='DITHERED'; m.use_backface_culling_shadow=True
    return m
def outline(ob,th=0.0025,mat=None,vg=None):
    mat=mat or bpy.data.materials.get('Kontur') or outline_mat()
    if mat.name not in [m.name for m in ob.data.materials if m]: ob.data.materials.append(mat)
    md=ob.modifiers.new('Kontur','SOLIDIFY'); md.thickness=th; md.offset=1.0; md.use_flip_normals=True; md.use_rim=False
    md.material_offset=len(ob.data.materials)-1 ; md.use_quality_normals=True
    if vg: md.vertex_group=vg
    return md
def sun(rot,energy,color='#ffffff',angle=0.15,name='Sonne'):
    d=bpy.data.lights.new(name,'SUN'); d.energy=energy; d.color=hexc(color)[:3]; d.angle=math.radians(angle); d.shadow_maximum_resolution=0.0006
    o=bpy.data.objects.new(name,d); bpy.context.scene.collection.objects.link(o); o.rotation_euler=[math.radians(a) for a in rot]; return o
def cam(loc,target,lens=50,name='Kamera'):
    d=bpy.data.cameras.new(name); d.lens=lens; d.clip_end=5000; d.clip_start=0.02
    o=bpy.data.objects.new(name,d); bpy.context.scene.collection.objects.link(o); o.location=loc
    o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); bpy.context.scene.camera=o; return o
def setup(res=(540,960),samples=8,world='#2a3140',wstr=0.35):
    s=bpy.context.scene; s.render.engine='BLENDER_EEVEE_NEXT'; s.render.resolution_x,s.render.resolution_y=res; s.render.resolution_percentage=100
    s.eevee.taa_render_samples=samples; s.eevee.use_raytracing=False; s.eevee.use_shadows=True
    s.view_settings.view_transform='Standard'; s.render.film_transparent=False
    w=bpy.data.worlds.new('W'); s.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background']; bg.inputs[0].default_value=hexc(world); bg.inputs[1].default_value=wstr
    vl=s.view_layers[0]
    if 'ID' not in [a.name for a in vl.aovs]:
        a=vl.aovs.add(); a.name='ID'; a.type='VALUE'
    return s
def shot(path):
    bpy.context.scene.render.filepath=path; bpy.ops.render.render(write_still=True)

def store_rest(ob):
    me=ob.data
    if 'rest' in me.attributes: me.attributes.remove(me.attributes['rest'])
    a=me.attributes.new('rest','FLOAT_VECTOR','POINT'); import numpy as np
    c=np.empty(len(me.vertices)*3); me.vertices.foreach_get('co',c); a.data.foreach_set('vector',c)
