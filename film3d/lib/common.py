import bpy, os, math
from mathutils import Vector
HDR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'hdr')
def reset(): bpy.ops.wm.read_factory_settings(use_empty=True)
def simple_mat(name, image=None, color=(.8,.8,.8,1), rough=.5, alpha=False, normal=None, sss=0):
    m = bpy.data.materials.new(name); nt = m.node_tree
    if nt is None: m.use_nodes = True; nt = m.node_tree
    p = next((n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'), None)
    p.inputs['Base Color'].default_value = color; p.inputs['Roughness'].default_value = rough
    if image:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(image, check_existing=True); nt.links.new(t.outputs['Color'], p.inputs['Base Color'])
        if alpha: nt.links.new(t.outputs['Alpha'], p.inputs['Alpha'])
    if normal:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(normal, check_existing=True); t.image.colorspace_settings.name = 'Non-Color'
        q = nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(t.outputs['Color'], q.inputs['Color']); nt.links.new(q.outputs['Normal'], p.inputs['Normal'])
    return m
def hdri(file, strength=1, rot=0):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes['Background']
    e = nt.nodes.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(os.path.join(HDR, file), check_existing=True)
    c = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value[2] = math.radians(rot)
    nt.links.new(c.outputs['Generated'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], e.inputs['Vector']); nt.links.new(e.outputs['Color'], bg.inputs['Color']); bg.inputs['Strength'].default_value = strength; return w
def camera(loc, target, lens=85, fstop=None, name='cam'):
    c = bpy.data.cameras.new(name); o = bpy.data.objects.new(name, c); bpy.context.scene.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); c.lens = lens; c.sensor_fit = 'AUTO'
    if fstop: c.dof.use_dof = True; c.dof.aperture_fstop = fstop; c.dof.focus_distance = (Vector(target)-Vector(loc)).length
    bpy.context.scene.camera = o; return o
def area(loc, target, size, power, color=(1,1,1), name='key'):
    l = bpy.data.lights.new(name, 'AREA'); l.size = size; l.energy = power; l.color = color; o = bpy.data.objects.new(name, l); bpy.context.scene.collection.objects.link(o)
    o.location = loc; o.rotation_euler = (Vector(target)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
def render(path, w=720, h=1280, samples=64, threads=0, look='AgX - Medium High Contrast', exposure=0):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = samples; s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .02
    s.cycles.use_denoising = True; s.cycles.denoiser = 'OPENIMAGEDENOISE'; s.render.resolution_x = w; s.render.resolution_y = h; s.render.resolution_percentage = 100
    s.view_settings.view_transform = 'AgX'; s.view_settings.exposure = exposure
    try: s.view_settings.look = look
    except Exception: pass
    if threads: s.render.threads_mode = 'FIXED'; s.render.threads = threads
    s.render.filepath = os.path.abspath(path); bpy.ops.render.render(write_still=True)
