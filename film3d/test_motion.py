"""python3 test_motion.py <who> <mode> <out.jpg> [names|sentence] [w=360 h=640 spp=8 cols=6 emo=.. outfit=drinnen sit=1]
modes: posen (contact sheet of poses), sitzen (same, seated), emotion, reden (one sentence, every 2nd frame, mouth close-up), film (pose + talk + look + idle, every 6th frame).
No world, three soft lights.  python3 test_motion.py lena posen out/p.jpg telefon_ohr,zeigt"""
import sys, os, time; ROOT = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [ROOT, ROOT+'/lib']
import bpy; from mathutils import Vector
from common import reset, camera, area, render
A = [a for a in sys.argv[1:] if '=' not in a]; O = dict(a.split('=', 1) for a in sys.argv[1:] if '=' in a); who, mode, out = A[:3]; arg = A[3] if len(A) > 3 else ''
W, HH, SP = int(O.get('w', 360)), int(O.get('h', 640)), int(O.get('spp', 8)); reset(); import motion as M, _speech
def person():
    try:
        import actors; return actors.actor(who, O.get('outfit', 'drinnen'), pose='sitzt' if mode == 'sitzen' or O.get('sit') == '1' else 'steht')
    except ImportError: import shot; return shot.person(who, dens=float(O.get('dens', .35)), res=2048, subdiv=1)
h = person(); e = M.eye_point(h)
for k in [k for k in h.parts if k.endswith('_fuzz')]: h.parts[k].hide_render = True             # wool fibres cost most of the time
if mode in ('emotion', 'reden'):
    for k, o in h.parts.items():
        if k in ('coat', 'lapels', 'trousers', 'shoes') or k.startswith(('pocket', 'bag', 'button', 'cup')): o.hide_render = True
w = bpy.data.worlds.new('g'); bpy.context.scene.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.75, .82, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .35
area(e+Vector((-.8, -1.4, .55)), e, .8, 26, (1, .93, .85)); area(e+Vector((1.1, -1.1, .1)), e, 1.2, 7, (.8, .9, 1)); area(e+Vector((.7, 1., .7)), e, .5, 18); area((-1.5, -2.6, 2.2), (0, 0, .8), 1.6, 60)
def words(txt, t=.25, rate=.062):
    o = []
    for q in txt.split(): d = max(.13, len(_speech.phonemes(q))*rate); o.append(dict(word=q, start=t, end=t+d)); t += d+(.32 if q[-1] in '.?!' else .16 if q[-1] == ',' else .015)
    return o
def sheet(P, L, cols):
    from PIL import Image, ImageDraw
    I = [Image.open(p).convert('RGB') for p in P]; a, b = I[0].size; S = Image.new('RGB', (a*cols, b*((len(I)+cols-1)//cols)))
    for i, im in enumerate(I): ImageDraw.Draw(im).text((6, 4), L[i], fill=(255, 255, 0), stroke_width=1, stroke_fill=(0, 0, 0)); S.paste(im, (i % cols*a, i//cols*b))
    S.save(out, quality=88); [os.remove(p) for p in P]; print('->', out)
P, L = [], []; tmp = os.path.splitext(os.path.abspath(out))[0]; os.makedirs(os.path.dirname(tmp), exist_ok=True)
def snap(label, f=1): bpy.context.scene.frame_set(f); p = f'{tmp}_{len(P)}.png'; t = time.time(); render(p, W, HH, SP, 0, exposure=.4); P.append(p); L.append(label); print(label, round(time.time()-t, 1), 's', flush=True)
bpy.context.scene.render.use_persistent_data = True; cols = int(O.get('cols', 6))
if mode in ('posen', 'sitzen'):
    sit = mode == 'sitzen'; camera((.9, -4.4, 1.2), (0, -.1, .72 if sit else .86), 62)
    if sit:
        import bmesh; me = bpy.data.meshes.new('seat'); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.); bm.to_mesh(me); s = bpy.data.objects.new('seat', me); bpy.context.scene.collection.objects.link(s); s.scale = (.42, .42, .46); s.location = (0, .03, .23)
    for n in (arg.split(',') if arg else [k for k in M.POSES if not (sit and k.startswith('steht'))]): M.clear(h); M.set_pose(h, n, 1, sit=True if sit and not getattr(h, 'sit', None) else None); snap(n)
elif mode == 'emotion':
    camera(e+Vector((.10, -1.25, 0)), e+Vector((0, 0, -.04)), 85)
    for n in (arg.split(',') if arg else M.EMO):
        M.clear(h)
        with M.batch(h): M.set_pose(h, 'steht', 1); M.look(h, e+Vector((0, -2, 0)), 1); M.emotion(h, n, 1)
        snap(n)
else:
    S = words(arg or 'Ich habe Ihnen einen Fünfziger gegeben, wissen Sie das nicht mehr?'); end = int(S[-1]['end']*24)+14; close = mode == 'reden'
    with M.batch(h):
        M.idle(h, 1, end, seed=3); M.set_pose(h, 'steht', 1); M.look(h, e+Vector((0, -2, 0)), 1); M.talk(h, S); M.emotion(h, O.get('emo', 'neutral'), 1)
        if not close: M.set_pose(h, 'hand_offen', 12); M.emotion(h, 'misstrauisch', end//2); M.look(h, e+Vector((1.2, -2, -.1)), end//2)
    c = camera(e+Vector((.12, -1.25, -.03)), e+Vector((0, 0, -.06)), 200) if close else camera(e+Vector((.3, -2.6, -.1)), e-Vector((0, 0, .28)), 70)
    for f in range(3, end, 2 if close else 6):
        if close: bpy.context.scene.frame_set(f); c.location = M.eye_point(h, f)+Vector((.12, -1.25, -.03))
        snap(str(f), f)
sheet(P, L, min(cols, len(P)))
