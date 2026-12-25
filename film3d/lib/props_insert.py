"""Finished macro stills: insert(kind, variant, out, w, h, spp, **data) -> png.  variant = 'tag' (window light) | 'abend' (lamp light).
Extra options of every insert: ort = holz|nuss|schreibtisch|kueche|kasse|cafe|wand (background), zoom (1 = default, >1 closer), winkel (camera pitch in degrees), dreh (camera yaw),
unschaerfe (blur of the far background as a fraction of the frame width), belichtung (stops), korn (grain 0..1), sonne=True|False (sun patch through the window),
hand = 'frau'|'mann'|'oma' (a hand holds the phone / receipt / note or presses the bell; kinds: phones, bon, geld, klingel).
A room is painted as an environment (window, lamps, furniture) and lights the still; objects, table and paper are real geometry."""
import os, math, time, hashlib, json
import numpy as np, cv2, bpy
from mathutils import Vector, Matrix
import common, props as p, props_gfx as G
from props import MB, lay, onpt, make, graphic, rx, ry, rz
from world import srgb, kelvin, MB as _MB
from props_gfx import euro
OUT = p.OUT
# ------------------------------------------------------------------ painted room (equirect radiance)
def _lin(h): return np.array(srgb(h)[:3], 'f4')
_SRC = open(os.path.abspath(__file__)).read(); _SRC = _SRC[_SRC.index('\ndef room(')+1:_SRC.index('\n# -- end room')]        # read at import: the name must belong to the code that is running
def room(ort, variant, w=1536):
    """equirect HDR of a room around the table, table top centre = origin, camera looks to +Y"""
    f = os.path.join(OUT, f'raum_{ort}_{variant}_'+hashlib.md5(_SRC.encode()).hexdigest()[:8]+'.hdr')
    if (ort, variant) == ('wand', 'abend'): return os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets', 'props', 'raum_wand_abend.hdr')       # fixed picture: warm lamp light, the pictures of Kuckuck and Miete were made with it
    if os.path.exists(f): return f
    os.makedirs(OUT, exist_ok=True); h = w//2; tag = variant != 'abend'; v, u = np.mgrid[0:h, 0:w].astype('f4'); az = -((u+.5)/w-.5)*2*math.pi; el = (.5-(v+.5)/h)*math.pi; D = np.stack([np.cos(el)*np.cos(az), np.cos(el)*np.sin(az), np.sin(el)], -1)
    B = np.array([[-1.9, 2.6], [-2.4, 3.4], [-.75, 1.8]]); t = np.full((h, w), 1e9, 'f4'); I = np.zeros((h, w), int)
    for a in range(3):
        for s in (0, 1):
            with np.errstate(divide='ignore', invalid='ignore'): q = B[a, s]/D[..., a]
            m = (q > 0) & (q < t); t[m] = q[m]; I[m] = a*2+s
    X = D*t[..., None]; wall = _lin(dict(kueche='#d9d4c8', cafe='#8a6a50', kasse='#c9ccd0', schreibtisch='#cfd2d4').get(ort, '#d4c8b6')); floor = _lin(dict(kasse='#9a9a98', schreibtisch='#6f7276').get(ort, '#6b4a30')); L = np.ones((h, w, 3), 'f4')*wall; L[I == 4] = floor; L[I == 5] = _lin('#e6e3dc'); g = np.random.default_rng(3)
    amb = .50 if tag else .13; tint = np.array((.96, 1., 1.06) if tag else (1.04, .94, .83), 'f4'); L = L*amb*tint*(.62+.38*np.clip((X[..., 2:3]+.75)/2.5, 0, 1))
    def rect(face, a0, a1, b0, b1, col, k=1., soft=.02):
        ax = [i for i in range(3) if i != face//2]; A, C = X[..., ax[0]], X[..., ax[1]]; e = lambda x, l, r: np.clip((x-l)/soft+.5, 0, 1)*np.clip((r-x)/soft+.5, 0, 1); m = (e(A, a0, a1)*e(C, b0, b1)*(I == face))[..., None]; c = np.asarray(col if not isinstance(col, str) else _lin(col), 'f4')*k; L[:] = L*(1-m)+c*m
    def disc(c, r, col, k): c = np.array(c, float); n = np.linalg.norm(c); a = np.arccos(np.clip(D @ (c/n), -1, 1)); m = np.clip((r/n-a)/(.12*r/n)+.5, 0, 1)[..., None]; L[:] = L*(1-m)+np.array(col, 'f4')*k*m
    warm = np.array((1., .80, .58)); sky = np.array((.80, .93, 1.12))
    # window on the left (key), second window / door far right behind
    def fenster(face, a0, a1, b0, b1, k, n=2, mm=2):
        rect(face, a0-.07, a1+.07, b0-.07, b1+.07, '#efece4', amb*1.3 if tag else .10)
        for i in range(n):
            for j in range(mm):
                da, db = (a1-a0)/n, (b1-b0)/mm; z0 = b0+j*db; c = sky*k*(.75+.35*(j+.5)/mm) if tag else np.array((.10, .16, .34))*k; rect(face, a0+i*da+.028, a0+(i+1)*da-.028, z0+.028, z0+db-.028, c)
        if tag: rect(face, a0+.03, a1-.03, b0+.03, b0+.34*(b1-b0), np.array((.42, .55, .36)), k*.42, .10)
    if ort != 'kasse': fenster(0, *((-1.75, -.15) if ort == 'wand' else (.0, 1.7)), .05, 1.45, 15 if tag else .55); fenster(3, 1.25, 2.15, .0, 1.35, 7 if tag else .40, 2, 2)
    hang = [(-1.5, '#5d4632', -.75, .45, 1.0), (-.35, '#e8e2d4', .35, .95, .55)]
    if ort in ('holz', 'nuss', 'wand'):
        rect(3, -1.75, -.55, -.75, .10, '#4d3a2b', amb*.8); rect(3, -.45, .95, -.75, -.25, '#51636b', amb*.8, .1); rect(3, -.2, .55, .55, 1.15, '#2e2a26', amb*.8); rect(3, -.15, .5, .60, 1.10, '#9fb0ac', amb*.8)
        for i in range(11): rect(3, -1.68+i*.095, -1.60+i*.095, .10, .32+.09*g.random(), ('#7a3b2e', '#2f4a5c', '#c0a878', '#3f5a44', '#b8b0a0')[i % 5], amb*.8, .012)
    if ort == 'kueche':
        for i in range(24): rect(3, -1.9+i*.19, -1.9+i*.19+.004, -.1, .55, '#a8a49a', amb, .008)
        for j in range(5): rect(3, -1.9, 1.2, -.05+j*.13, -.046+j*.13, '#a8a49a', amb, .008)
        rect(3, -1.9, 1.1, .75, 1.5, '#55705f', amb*.9); [rect(3, -1.9+i*.6, -1.885+i*.6, .75, 1.5, '#33443a', amb, .008) for i in range(6)]; rect(3, -1.3, -.9, -.1, .22, '#c9c4ba', amb); rect(3, .1, .32, -.1, .16, '#a5482f', amb); rect(3, .45, .60, -.1, .25, '#c9a765', amb)
    if ort == 'schreibtisch': rect(3, -1.8, -.8, -.75, 1.2, '#b9b6ae', amb*.8); [rect(3, -1.75+i*.12, -1.65+i*.12, j, j+.32, ('#27425f', '#8b2f2c', '#3b3d40', '#d9d4c6')[(i*3+int(j*7)) % 4], amb*.8, .012) for i in range(7) for j in (-.6, -.1, .4)]; rect(3, -.4, .7, .2, 1.0, '#e9e9e6', amb)
    if ort == 'kasse':
        for j in range(4):
            for i in range(60): rect(3, -1.9+i*.076, -1.9+i*.076+.066, -.6+j*.5, -.6+j*.5+.24+.07*math.sin(i//4*2.1+j), ('#b5342b', '#e0b13a', '#2f6d9a', '#4d8a47', '#e8e4da', '#c96f2c', '#6a3c78')[g.integers(7)], amb*(.55+.4*g.random()), .02); rect(3, -1.9+i*.076+.01, -1.9+i*.076+.056, -.6+j*.5+.06, -.6+j*.5+.15, ('#efe9da', '#d8b45a', '#ffffff')[g.integers(3)], amb*.8, .02)
            rect(3, -1.9, 2.6, -.66+j*.5, -.61+j*.5, '#e9e9ea', amb*1.2)
        for i in range(3): rect(5, -1.6+i*1.6, -1.35+i*1.6, -2.2, 3.2, (1., 1.02, 1.0), 13 if tag else 9)
    if ort == 'cafe':
        rect(3, -1.9, .9, -.75, .1, '#33241a', amb*.8); rect(3, -1.7, .7, .5, .56, '#2c1e14', amb); rect(3, -1.7, .7, .95, 1.01, '#2c1e14', amb)
        for i in range(20): rect(3, -1.65+i*.118, -1.60+i*.118, .56 if i % 2 else 1.01, (.56 if i % 2 else 1.01)+.16+.12*g.random(), ('#c98b3c', '#4c6a3a', '#7a2e22', '#c9c2b0')[i % 4], amb, .012)
    # lamps
    if not tag or ort == 'cafe':
        k = 1. if not tag else .35
        if ort != 'kasse': disc((-1.05, .95, 1.35), .27, warm, 42*k); disc((1.7, 3.0, .75), .13, warm, 22*k); disc((-1.2, -1.5, 1.15) if ort == 'wand' else (1.5, -1.6, 1.45), .20 if ort != 'wand' else .27, warm, 14*k if ort != 'wand' else 60*k)
        if ort == 'cafe': [disc((-1.6+i*.42+.1*g.random(), 3.1, 1.12+.12*math.sin(i*1.3)), .050, warm, 9*k+1.5) for i in range(9)]
        else: disc((-1.35, 3.1, .62), .10, warm, 10*k)
    else:
        for c, r, k in (((-1.45, 3.2, .55), .09, 3.),): disc(c, r, warm, k)
    # glow of lamps on walls
    bl = cv2.GaussianBlur(np.minimum(L, 12), (0, 0), w*.045, borderType=cv2.BORDER_REPLICATE); L = L+bl*(.05 if tag else .16)
    s = np.cos(el)*np.maximum(np.sin(el), 0); E = (L.mean(-1)*s).sum()*(math.pi/h)*(2*math.pi/w); L *= math.pi*(1.0 if tag else .62)/E; L = cv2.GaussianBlur(L, (0, 0), 1.0); cv2.imwrite(f, L[..., ::-1].astype('f4')); print('room', ort, variant, 'E', round(float(E), 2)); return f
# -- end room
def _world(f, rot=0.):
    w = bpy.data.worlds.new('raum'); bpy.context.scene.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes['Background']; e = nt.nodes.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(f, check_existing=False); c = nt.nodes.new('ShaderNodeTexCoord'); m = nt.nodes.new('ShaderNodeMapping'); m.inputs['Rotation'].default_value[2] = math.radians(rot); nt.links.new(c.outputs['Generated'], m.inputs['Vector']); nt.links.new(m.outputs['Vector'], e.inputs['Vector']); nt.links.new(e.outputs['Color'], bg.inputs['Color']); w.cycles.sampling_method = 'MANUAL'; w.cycles.sample_map_resolution = 1024
# ------------------------------------------------------------------ stage
class Stage:
    def __init__(s, variant, ort, sun=None, tief=.42):
        s.variant = variant; s.tag = variant != 'abend'; s.ort = ort; s.exp = 0. if ort != 'wand' else .15 if s.tag else 1.15; s.col = p._col(); _world(room(ort, variant)); getattr(s, 'o_'+ort, s.o_holz)(tief)
        if sun is None: sun = ort in ('holz', 'nuss', 'cafe', 'kueche')
        if sun and s.tag: s.sun(az=-125, el=30) if ort == 'wand' else s.sun(); s.exp -= .15
    def plate(s, mat, d=.42, w=1.8, th=.032, y0=-.8, r=.004, c=0.):
        b = MB(1); W = w; b.grid(np.array([[(x, y, 0.) for y in (y0, d-r)] for x in (c-W/2, c+W/2)]), mat, None, False); t = np.linspace(0, math.pi/2, 6); q = [(d-r+r*math.sin(a), -r+r*math.cos(a)) for a in t]+[(d, -th)]; b.grid(np.array([[(x, y, z) for y, z in q] for x in (c-W/2, c+W/2)]), mat, np.array([[(x, d+i*.004) for i in range(len(q))] for x in (c-W/2, c+W/2)]), True); o = b.obj('tisch', s.col); return o
    def o_holz(s, d): s.plate(p.wood('eiche'), d)
    def o_nuss(s, d): s.plate(p.wood('nuss'), d)
    def o_schreibtisch(s, d): s.plate(p.pbr('weisslack', '#c4c4c0', .32, coat=.15, var=.03, bump=.12, bscale=700, vscale=6), d, th=.025)
    def o_kueche(s, d): s.plate(p.texmat('platte', 'Marble012_1K-JPG_Color.jpg', 'Marble012_1K-JPG_NormalGL.jpg', .8, '#e6e2dc', (.14, .32), .15, .5, 1.15, .8, coat=.4), d, th=.03)
    def o_cafe(s, d):
        b = MB(1); r = .36; c = (0, d-r, 0); p.lathe(b, [(0, -.028), (r-.006, -.028), (r, -.022), (r, -.006), (r-.006, 0), (0, 0)], c, p.wood('dunkel'), 160, 0)
        o = b.obj('tisch', s.col); u = o.data.uv_layers[0].data; V = p.bounds(o); ix = np.empty(len(o.data.loops), 'i4'); o.data.loops.foreach_get('vertex_index', ix); u.foreach_set('uv', V[ix][:, :2].astype('f4').ravel())
    def o_kasse(s, d):
        b = MB(1); ru = p.texmat('band', 'Rubber004_1K-JPG_Color.jpg', 'Rubber004_1K-JPG_NormalGL.jpg', .25, '#8f9198', (.38, .55), .8, .6, 1.); s.plate(ru, d, y0=-.30, r=.002); m = p.pbr('leiste', '#b4b5b7', .3, 1., var=.12, rvar=.1, bump=.1); b.box((0, d+.030, .006), (1.9, .055, .035), m, bevel=.004); b.box((0, d+.40, -.03), (1.9, .66, .03), p.pbr('kassentisch', '#c9cbcc', .35), bevel=.004); b.obj('leiste', s.col)
    def o_wand(s, d):
        b = MB(1); b.quad([(-1.5, 0, -1.6), (1.5, 0, -1.6), (1.5, 0, 1.6), (-1.5, 0, 1.6)], p.texmat('putz', 'plaster-white_col.png', 'plaster-white_nor.png', .9, s.__dict__.get('wandfarbe', '#ddd3c0'), (.75, .9), .9, .0, 1.25, .8)); b.obj('wand', s.col)
    def sun(s, k=5., az=-62, el=33):
        l = bpy.data.lights.new('sonne', 'SUN'); l.energy = k; l.angle = math.radians(1.6); l.color = kelvin(5000); o = bpy.data.objects.new('sonne', l); s.col.objects.link(o); a, e = math.radians(az), math.radians(el); d = Vector((math.sin(a)*math.cos(e), math.cos(a)*math.cos(e), math.sin(e))); o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
        b = MB(1); m = p.black(); c = d*1.5; Rz = np.array((d.to_track_quat('Z', 'Y')).to_matrix()); S = 3.
        for x0, x1, y0, y1 in ((-S, -.24, -S, S), (.24, S, -S, S), (-.24, .24, .26, S), (-.24, .24, -S, -.30), (-.012, .012, -S, S), (-S, S, -.012, .012)): b.box(np.array(c)+Rz @ np.array(((x0+x1)/2, (y0+y1)/2, 0)), (x1-x0, y1-y0, .01), m, rot=Rz)
        g = b.obj('fensterkreuz', s.col); g.visible_camera = g.visible_diffuse = g.visible_glossy = False
    def key(s, loc, target, size, power, k=None, spec=1.):
        o = common.area(loc, target, size, power, kelvin(k or (5600 if s.tag else 3700)), 'key'); o.visible_camera = False; o.data.specular_factor = spec; return o
    def cam(s, target, width, pitch=55, yaw=0, lens=85, blur=.16, roll=0., aspect=(720, 1280)):
        """width = metres across the frame at the target; pitch 90 = straight down; blur = background blur (fraction of the frame width)"""
        w, h = aspect; sw = 36*min(1, w/h); dist = width*lens/sw; a, e = math.radians(yaw), math.radians(pitch); t = Vector(target); loc = t+dist*Vector((-math.sin(a)*math.cos(e), -math.cos(a)*math.cos(e), math.sin(e))); c = common.camera(loc, t, lens, 4); c.data.clip_start = .005; c.data.sensor_width = 36; c.data.dof.aperture_fstop = lens/1000/max(1e-5, blur*width); c.data.dof.aperture_blades = 9; c.data.dof.focus_distance = dist
        if roll: c.rotation_euler = (c.rotation_euler.to_matrix() @ Matrix.Rotation(math.radians(roll), 3, 'Z')).to_euler()
        s.c = c; s.width = width; return c
def _render(path, w, h, spp, exposure, warm=False):
    """like common.render, tuned for these small scenes: coarse adaptive threshold (OIDN cleans the rest), no light tree"""
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .09; c.adaptive_min_samples = min(8, spp); c.use_light_tree = False; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; c.denoising_prefilter = 'ACCURATE'
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = w, h, 100; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = exposure; s.view_settings.use_white_balance = warm; s.view_settings.white_balance_temperature = 5200; s.view_settings.white_balance_tint = -8; s.render.image_settings.file_format = 'PNG'; s.render.filepath = path; bpy.ops.render.render(write_still=True)
def _post(path, korn=1., bloom=1., vig=1.):
    im = cv2.imread(path).astype('f4')/255; h, w = im.shape[:2]; k = w/720
    if bloom: lu = im @ np.array((.114, .587, .299), 'f4'); hi = im*(np.clip(lu-.80, 0, None)*2/np.maximum(lu, .01))[..., None]; im = im+cv2.GaussianBlur(hi, (0, 0), 14*k)*.35*bloom+cv2.GaussianBlur(hi, (0, 0), 3*k)*.10*bloom
    yy, xx = np.mgrid[-1:1:h*1j, -1:1:w*1j]; r = xx**2*.55+yy**2; im *= (1-.17*vig*np.clip(r, 0, 1.6)**1.3)[..., None]
    if korn: g = np.random.default_rng(7).standard_normal((h, w)).astype('f4'); g = cv2.GaussianBlur(g, (0, 0), max(.3, .65*k)); g /= g.std(); c = cv2.GaussianBlur(np.random.default_rng(8).standard_normal((h, w, 3)).astype('f4'), (0, 0), max(.3, .9*k)); lum = im.mean(-1); im += ((g*.011*korn)*(1-.55*lum))[..., None]+c*.006*korn
    cv2.imwrite(path, (im.clip(0, 1)*255+np.random.default_rng(1).random(im.shape)-.5).clip(0, 255).astype('u1'))
# ------------------------------------------------------------------ hands
def _hold_phone(S, o, who):
    """right hand round the phone: finger pads on the left edge, thumb along the right one, no skin inside the phone (props_hand._anlegen)"""
    from props_hand import hand
    M = o.matrix_world @ Matrix.Translation(Vector(o['mitte'])); q = lambda x, y, z: tuple(M @ Vector((x, y, z))); R3 = M.to_3x3(); v = lambda *a: tuple(R3 @ Vector(a))
    b = np.array([tuple(c.co) for c in o.data.vertices])-np.array(o['mitte']); lo, hi = b.min(0), b.max(0); l, r = lo[0], hi[0]
    return hand({1: q(r, -.001, .016), 2: q(l, .001, .030), 3: q(l, .000, .008), 4: q(l, .000, -.014), 5: q(l, .001, -.034)}, q(.048, .038, -.082), v(-.62, -.02, .78), v(-.30, -1, .0), box=(M, lo, hi), **(dict(who=who) if isinstance(who, str) else dict(who=who[0], sleeve=who[1])))
def _press(S, t, who):
    from props_hand import hand
    return hand({2: t}, (t[0]+.060, t[1]-.150, t[2]-.072), (-.42, .86, .30), (-.35, .15, -.92), curl={2: (0, 14, 16, 8), 1: (.0, 25, 35, 30), 3: (0, 62, 88, 45), 4: (0, 68, 90, 48), 5: (0, 70, 88, 48)}, who=who)
def _pinch(S, t, n, up, who):
    """thumb in front, index and middle finger behind a sheet; t = point on the sheet, n = front normal, up = up direction in the sheet"""
    from props_hand import hand
    t, n, up = Vector(t), Vector(n).normalized(), Vector(up).normalized(); r = up.cross(n).normalized()*1.; q = lambda a, b, c: tuple(t+r*a+up*b+n*c)
    return hand({1: q(.0, .0, .0080), 2: q(-.004, .010, -.0100), 3: q(.002, -.009, -.0105)}, q(.105, -.075, -.045), tuple(-r*.80+up*.58+n*.18), tuple(r*.15+n*1.), curl={4: (0, 40, 58, 30), 5: (0, 48, 60, 34)}, who=who)
# ------------------------------------------------------------------ inserts: function(S, d) builds the shot; d = data (dict)
def _take(d, **defs): return {k: d.pop(k) if k in d else v for k, v in defs.items()}
def _deko(S, y, w, sets=None):
    """out-of-focus things behind the subject; y = table depth where they stand, w = frame width"""
    if S.ort in ('holz', 'nuss'): lay(make('tasse', farbe='#3f5f73' if S.tag else '#a04a34'), -.10, y+.05, flat=False, yaw=25); lay(make('pflanze'), .16, y+.16, flat=False)
    elif S.ort == 'schreibtisch': lay(make('tasse', farbe='#d9d5cb'), .12, y+.06, flat=False, yaw=160); lay(make('buch', farbe='#27425f'), -.13, y+.10, yaw=20); lay(make('buch', farbe='#a5482f', w=.12, h=.18, d=.02), -.13, y+.10, .028, yaw=8)
    elif S.ort == 'kueche': lay(make('glas'), .10, y+.07, flat=False); lay(make('ware', farbe='#c98b3c', w=.09, h=.15), -.12, y+.10, flat=False, yaw=20); lay(make('pflanze', seed=4, h=.17), .20, y+.15, flat=False)
    elif S.ort == 'cafe': lay(make('tasse', untertasse=True), -.10, y+.07, flat=False, yaw=200); lay(make('glas'), .09, y+.08, flat=False)
    elif S.ort == 'kasse':
        for x, dy, c, w_, h_ in ((-.16, .07, '#c7452f', .07, .13), (-.07, .11, '#e4bd49', .09, .09), (.05, .08, '#3c7a4c', .06, .15), (.15, .12, '#d9d4c6', .08, .11)): lay(make('ware', farbe=c, w=w_, h=h_), x, y+dy, flat=False, yaw=x*150)
def _phone(S, img, d):
    if S.hand:      # held in the hand, room behind it
        o = make('handy', screen=img, strength=.62 if S.tag else .52); o.matrix_world = Matrix.Translation((0, -.05, .16)) @ Matrix.Rotation(math.radians(-24), 4, 'X') @ Matrix.Rotation(math.radians(4), 4, 'Y'); bpy.context.view_layer.update(); _hold_phone(S, o, S.hand); _deko(S, .12, .1); S.cam(o.matrix_world @ (Vector(o['mitte'])+Vector((0, 0, -.004))), .108/S.z, S.o['winkel'] or 24, S.o['dreh'], 70, S.o['unsch'] or .16); return
    o = lay(make('handy', screen=img, strength=.62 if S.tag else .52), 0, 0, yaw=-7); _deko(S, .115, .08); S.cam((.001, .020, .008), .079/S.z, d['winkel'] or 62, d['dreh'], 85, d['unsch'] or .30)
def i_handy(S, d):
    a = _take(d, screen=None, bild='anruf'); _phone(S, a['screen'] or graphic(a['bild'], **d), S.o)
def _ph(kind): return lambda S, d: _phone(S, graphic(kind, **d), S.o)
def _doc(S, d, img, size, width, fold=None, focus=None, pitch=58, yaw=5, crumple=0., curl=.002, wave=.0014, corner=None, marks=True, deko=True, blur=.22, roll=0., back=None):
    """paper on the table, camera on the first marked line (or focus = (u, v))"""
    o = p.papier(img, size, fold=fold, crumple=crumple, curl=curl, wave=wave, corner=corner, roll=roll); w, h = o['w'], o['h']; lay(o, 0, 0, .0002, yaw=yaw); m = G.meta(img).get('marks') if marks else None; u, v = focus or ((((m[0][0]+m[0][2])/2), (m[0][1]+m[0][3])/2) if m else (.5, .4)); t = onpt(o, u, v, w, h); t.z = .002
    if deko: _deko(S, onpt(o, .5, 0, w, h).y, width)
    S.cam(t, width/S.z, S.o['winkel'] or pitch, S.o['dreh'], 85, S.o['unsch'] or blur); return o
def _held(S, img, size, width, uv, focus=None):
    """sheet held up in front of the room"""
    o = p.papier(img, size, curl=.004, wave=.0016, roll=8 if size == 'bon' else 0); w, h = o['w'], o['h']; o.matrix_world = Matrix.Translation((0, -.06, .20)) @ Matrix.Rotation(math.radians(-16), 4, 'X') @ Matrix.Rotation(math.radians(3), 4, 'Y'); bpy.context.view_layer.update(); R3 = o.matrix_world.to_3x3(); _pinch(S, onpt(o, *uv, w, h), R3 @ Vector((0, -1, 0)), R3 @ Vector((0, 0, 1)), S.hand); m = G.meta(img).get('marks'); f = focus or ((.5, (m[0][1]+m[0][3])/2) if m else (.5, .5)); _deko(S, .12, .1); S.cam(onpt(o, *f, w, h), width/S.z, S.o['winkel'] or 17, S.o['dreh'], 80, S.o['unsch'] or .16)
def i_bon(S, d):
    if S.hand: _held(S, graphic('bon', **{**dict(markiert=[1]), **d}), 'bon', .082, (.86, .80)); return
    img = graphic('bon', **{**dict(markiert=[1]), **d}); o = _doc(S, d, img, 'bon', .062, yaw=4, pitch=60, wave=.0012)
def i_rechnung(S, d): img = graphic('rechnung', **d); _doc(S, d, img, 'a4', .196, fold=[(.34, 7), (.67, 7)], yaw=4, pitch=60)
def i_kontoauszug(S, d): img = graphic('kontoauszug', **d); _doc(S, d, img, 'a4', .19, fold=[(.34, 6), (.67, 6)], yaw=-4, pitch=60)
def i_brief(S, d):
    a = _take(d, auf=1.); d = {**dict(format='a5'), **d}; img = graphic('brief', **d); k = (1-a['auf']); sz = dict(a4='a4', quer='quer').get(d['format'], 'a5'); f = [(.34, 13+75*k), (.67, 10+60*k)] if sz != 'quer' else [(.5, 16+80*k)]; W = p.SIZES[sz][0]
    o = _doc(S, d, img, sz, W*1.02, fold=f, focus=(.5, .42), yaw=-6, pitch=56, wave=.0016, deko=False); u = make('umschlag'); lay(u, .02, onpt(o, .5, 0, o['w'], o['h']).y+.035, yaw=14); lay(make('stift'), o['w']/2+.012, .0, flat=False, yaw=-20, lift=88); _deko(S, onpt(o, .5, 0, o['w'], o['h']).y+.05, W)
def i_zettel(S, d):
    a = _take(d, an='tisch'); img = graphic('zettel', **d)
    if a['an'] == 'monitor': o = make('monitor'); o.location = (0, 0, 0); z = p.zettel(img); z.location = (-.19, -.016, .20); S.cam((-.19, -.012, .235), .105/S.z, 4, -12, 85, .2); return
    o = _doc(S, d, img, 'zettel', .088, yaw=-6, pitch=60, marks=False, focus=(.5, .5), corner=.007); lay(make('stift'), .052, -.004, yaw=-28, flat=False, lift=88)
def i_vertrag(S, d):
    a = _take(d, fokus=None); img = graphic('vertrag', **d); sg = a['fokus'] == 'unterschrift' or (a['fokus'] is None and d.get('unterschrift')); s = G.meta(img).get('sign', [.6, .85]); o = _doc(S, d, img, 'a4', .128 if sg else .192, focus=(s[0]+.21, s[1]-.045) if sg else None, yaw=-5, pitch=56, deko=not sg); st = make('stift')
    if sg: t = onpt(o, min(.93, s[0]+.36)+.03, s[1]+.105, o['w'], o['h']); lay(st, t.x+.01, t.y-.005, flat=False, yaw=-35, lift=88); _deko(S, onpt(o, .5, .45, o['w'], o['h']).y+.10, .2)
    else: lay(st, .085, -.07, .001, flat=False, yaw=-25, lift=88)
def i_schulheft(S, d):
    img = graphic('schulheft', **d); o = make('schulheft', img=img); lay(o, 0, 0, yaw=-5); S.cam((.066, .022, .004), .150/S.z, S.o['winkel'] or 57, S.o['dreh'], 85, S.o['unsch'] or .2); _deko(S, .13, .15); st = lay(make('stift', farbe='#c9a028'), .150, -.02, .002, flat=False, yaw=-15, lift=88)
def i_geld(S, d):
    if S.hand: v = max(d.get('scheine') or [d.get('betrag', 50) if d.get('betrag', 50) in G.NOTE else 50]); _held(S, graphic('geldschein', betrag=v), tuple(x/1000 for x in G.NOTE[v][2:]), .180, (.90, .62), (.58, .5)); return
    a = _take(d, betrag=50, scheine=None, hinlegen=False); sch = a['scheine'] or p.geld(a['betrag'])
    if not a['scheine']:
        bpy.data.objects.remove(sch); sch = []; r = int(a['betrag'])
        for v in (200, 100, 50, 20, 10, 5):
            while r >= v and len(sch) < 8: sch.append(v); r -= v
    n = len(sch); g = np.random.default_rng(3); W = G.NOTE[max(sch)][2]/1000
    for i, v in enumerate(sorted(sch, reverse=True)):
        b = MB(i); w, h = [x/1000 for x in G.NOTE[v][2:]]; m = p.imgmat(graphic('geldschein', betrag=v, seed=i+1)); p.sheet(b, w, h, m, m, curl=.0035, wave=.003, crumple=.0014, seed=i+4, fold=[(.5, 5)] if n == 1 else None, n=60); o = p.done(b, 'schein'); lay(o, .002+(i-(n-1)/2)*.012+g.normal(0, .003), -(i-(n-1)/2)*min(.052, .16/n), .0008*i, yaw=-8+i*5+g.normal(0, 3))
    if d.get('muenzen', True):
        b = MB(2); 
        for i, (x, y, r, m) in enumerate(((-.030, -.060, .0129, 0), (-.052, -.052, .0116, 1), (-.012, -.066, .0098, 1))):
            z = .0002; p.lathe(b, [(0, 0), (r-.0005, 0), (r, .0005), (r, .0017), (r-.0005, .0022), (r-.0016, .0022), (r-.0019, .0017), (r*.70, .0017), (0, .0018)], (x, y-(n-1)*.022, z), p.brass() if m else p.pbr('nickel', '#c4c2bc', .25, 1., var=.2), 72, 0)
            if not m: p.lathe(b, [(0, .0019), (r*.66, .0019), (r*.68, .0016)], (x, y-(n-1)*.022, z), p.brass(), 72, 0)
        b.obj('muenzen', S.col)
    _deko(S, .085+(n-1)*.02, W); S.cam((0, -.002, .002), W*(1.10 if n == 1 else 1.18)/S.z, S.o['winkel'] or 55, S.o['dreh'], 85, S.o['unsch'] or .22)
def i_schluessel(S, d): lay(make('schluessel', **{**dict(anhaenger='Wohnung'), **d}), 0, 0, .0, yaw=38); _deko(S, .07, .09); S.cam((.006, .0, .003), .098/S.z, S.o['winkel'] or 44, S.o['dreh'], 100, S.o['unsch'] or .22)
def i_paket(S, d): o = make('paket', **d); lay(o, 0, .02, yaw=-9, flat=False); e = Vector(o['etik']); t = o.matrix_world @ e; _deko(S, .20, .3); S.cam(t+Vector((0, .012, 0)), .205/S.z, S.o['winkel'] or 50, S.o['dreh'], 70, S.o['unsch'] or .16)
def i_papiertuete(S, d): lay(make('papiertuete', **d), 0, .03, flat=False, yaw=-16); lay(make('ware', farbe='#3c7a4c'), .19, .0, flat=False); S.cam((0, .0, .20), .36/S.z, S.o['winkel'] or 9, S.o['dreh'], 70, S.o['unsch'] or .10)
def i_monitor(S, d):
    a = _take(d, bild='monitor_depot', screen=None); o = make('monitor', screen=a['screen'] or graphic(a['bild'], **d), strength=.66 if S.tag else .5); lay(o, 0, .1, yaw=-9, flat=False); lay(make('tasse', farbe='#c96f2c'), .20, -.14, flat=False, yaw=200); t = o.matrix_world @ Vector(o['mitte']); S.cam(t+Vector((-.085, 0, .01)), .40/S.z, S.o['winkel'] or 3, S.o['dreh'] or 4, 60, S.o['unsch'] or .05)
def i_laptop(S, d):
    a = _take(d, bild='folie', screen=None); o = make('laptop', screen=a['screen'] or graphic(a['bild'], **d), strength=.66 if S.tag else .5); lay(o, 0, .06, yaw=-7, flat=False); t = o.matrix_world @ Vector(o['mitte']); lay(make('tasse', farbe='#e8e4da'), .215, .05, flat=False, yaw=200); _deko(S, .30, .3); S.cam(t+Vector((-.0, -.02, -.035)), .345/S.z, S.o['winkel'] or 17, S.o['dreh'], 60, S.o['unsch'] or .07)
def i_kalender(S, d):
    a = _take(d, ganz=False); img = graphic('kalenderblatt', **d); o = make('kalender', img=img); o.location = (0, -.002, 0); pos = G.meta(img)['pos']; m = d.get('markiert', 12); m = m if isinstance(m, int) else (list(m) or [12])[0]; u, v = pos[str(m)]; b = MB(1); b.box((.01, .17, .3), (.01, .01, .01), p.black())
    if a['ganz']: S.cam((0, -.004, .0), .36/S.z, S.o['winkel'] or 2, S.o['dreh'] or -8, 85, S.o['unsch'] or .05)
    else: S.cam((min(.055, max(-.055, (u-.5)*.297)), -.004, (.5-v)*.42+.012), .175/S.z, S.o['winkel'] or 5, S.o['dreh'] or -17, 85, S.o['unsch'] or .20)
def i_uhr(S, d): o = make('uhr', **d); o.location = (0, -.001, 0); S.cam((0, -.01, 0), .375/S.z, S.o['winkel'] or -7, S.o['dreh'] or -13, 85, S.o['unsch'] or .10)
def i_kuckucksuhr(S, d): o = make('kuckucksuhr', **d); o.location = (0, -.001, 0); S.cam((0, -.08, -.012), .315/S.z, S.o['winkel'] or -6, S.o['dreh'] or -19, 85, S.o['unsch'] or .10)
def i_klingel(S, d):
    a = _take(d, fokus=d.get('gedrueckt') or 0); d = {**d, **(dict(gedrueckt=a['fokus']) if S.hand else {})}; o = make('klingel', **d); o.location = (0, -.0005, 0)
    if S.hand: _press(S, (.042, -.0125, o['H']/2-.056-a['fokus']*o['p']), S.hand); S.cam((.012, -.01, o['H']/2-.075-a['fokus']*o['p']), .135/S.z, S.o['winkel'] or 8, S.o['dreh'] or -20, 85, S.o['unsch'] or .18); return
    S.cam((-.002, -.008, o['H']/2-.058-a['fokus']*o['p']), .108/S.z, S.o['winkel'] or 2, S.o['dreh'] or -16, 100, S.o['unsch'] or .24)
def i_teller_steak(S, d):
    lay(make('teller_steak', **d), 0, 0, flat=False); _besteck(S, .165); _deko(S, .15, .25); hr = bool(d.get('haar')); S.cam((-.034, -.058, .018) if hr else (.0, .008, .018), (.120 if hr else .235)/S.z, S.o['winkel'] or 38, S.o['dreh'], 85, S.o['unsch'] or .12)
def i_teller_salat(S, d): lay(make('teller_salat', **d), 0, 0, flat=False); _besteck(S, .145); _deko(S, .14, .2); hr = bool(d.get('haar')); S.cam((.008, -.055, .066) if hr else (.0, .0, .058), (.115 if hr else .195)/S.z, S.o['winkel'] or 40, S.o['dreh'], 85, S.o['unsch'] or .13)
def _besteck(S, x):
    """fork left, knife right"""
    b = MB(1); m = p.steel(); y = np.linspace(-.095, .02, 20); b.grid(np.array([[(x+s*(.0045+.0035*np.clip((-q-.02)/.075, 0, 1)), q, .0035) for q in y] for s in (-1, 1)]), m); b.box((x, -.035, .0024), (.012, .12, .0030), m, bevel=.0012); K = np.array([[(x+dx*(1-.55*max(0, (t-.75)/.25)**2), .025+t*.10, zz) for t in np.linspace(0, 1, 14)] for dx, zz in ((-.0085, .0018), (-.006, .0036), (.0078, .0036), (.0085, .0018))]); b.grid(K, m, None, True)
    X = -x; b.box((X, -.035, .0024), (.012, .12, .0030), m, bevel=.0012); b.tube([(X, .02, .003), (X, .035, .004), (X, .045, .005)], [.004, .0032, .006], m, 16)
    for i in range(4): u = X+(i-1.5)*.0062; b.tube([(X+(i-1.5)*.003, .043, .005), (u, .055, .0045), (u, .085, .0070), (u, .096, .0090)], [.0018, .0015, .0012, .0007], m, 10)
    b.obj('besteck', S.col); s = MB(2); p.slab(s, .052, .20, .003, .002, .0014, p.pbr('serviette', '#7b8a74' if S.tag else '#8a3b30', .9, bump=.8, bscale=900), c=(X, -.01, -.0008), rot=rx(-90) , uv='m'); s.obj('serviette', S.col)
def i_tassen(S, d):
    a = _take(d, anzahl=4, drink='kaffee', farbe='#e9e4d8'); n = a['anzahl']; f = a['farbe'] if isinstance(a['farbe'], (list, tuple)) else [a['farbe']]
    for i in range(n): lay(make('tasse', farbe=f[i % len(f)], drink=a['drink'], untertasse=S.ort == 'cafe'), (i-(n-1)/2)*.050-.0, i*.105-.02, flat=False, yaw=205+i*6)
    S.cam(((-(n-1)/2)*.050+.030, .015, .052), .185/S.z, S.o['winkel'] or 23, S.o['dreh'] or 13, 85, S.o['unsch'] or .13)
def i_tasse(S, d): lay(make('tasse', **{**dict(untertasse=S.ort == 'cafe'), **d}), 0, 0, flat=False, yaw=210); _deko(S, .13, .2); S.cam((.01, 0, .048), .155/S.z, S.o['winkel'] or 28, S.o['dreh'], 85, S.o['unsch'] or .16)
def i_keksdose(S, d): lay(make('keksdose', **d), .0, .02, flat=False); g = make('tasse', farbe='#e9e4d8', drink='tee'); lay(g, .14, -.12, flat=False, yaw=190); S.cam((.012, -.005, .055), .255/S.z, S.o['winkel'] or 36, S.o['dreh'], 85, S.o['unsch'] or .12)
def i_bilderrahmen(S, d): S.exp += .45 if S.tag else 1.; o = make('bilderrahmen', **d); lay(o, 0, .03, flat=False, yaw=-12, lift=-9); lay(make('pflanze'), -.19, .20, flat=False); lay(make('buch'), .15, .16, yaw=70); S.cam((0, .02, .115), .215/S.z, S.o['winkel'] or 9, S.o['dreh'], 85, S.o['unsch'] or .16)
def i_preisschild(S, d):
    b = MB(1); k = p.texmat('strick', 'Fabric031_1K-JPG_Color.jpg', 'Fabric031_1K-JPG_NormalGL.jpg', .16, d.pop('stoff', '#b98a72'), (.8, .95), 1.6, .3, 1.5); n = 90; x = np.linspace(-.22, .22, n); y = np.linspace(-.22, .30, n); X, Y = np.meshgrid(x, y, indexing='ij'); Z = .012*np.sin(X*26+Y*9)+.007*np.sin(Y*41-X*17+1)+.006*np.sin(X*63+1.3*np.sin(Y*20)); b.grid(np.stack([X, Y, Z+.0215+.030*np.clip((Y-.05)/.2, 0, 1)], -1), k, None, True); b.obj('stoff', S.col); o = make('preisschild', **d); lay(o, 0, 0, .0390, yaw=-9, lift=3); S.cam((-.0, -.012, .040), .072/S.z, S.o['winkel'] or 58, S.o['dreh'], 85, S.o['unsch'] or .12)
def i_schild(S, d): o = make('schild', **d); lay(o, 0, .06, flat=False, yaw=-6, lift=-11); _deko(S, .16, .4); S.cam((0, .05, .145), .46/S.z, S.o['winkel'] or 8, S.o['dreh'], 70, S.o['unsch'] or .10)
def i_ausweis(S, d): lay(make('ausweis', **d), 0, 0, yaw=-8); _deko(S, .06, .1); S.cam((0, .0, .001), .100/S.z, S.o['winkel'] or 56, S.o['dreh'], 85, S.o['unsch'] or .22)
def i_umschlag(S, d): lay(make('umschlag', **d), 0, 0, yaw=-7); lay(make('stift'), .06, -.085, flat=False, yaw=-62, lift=88); _deko(S, .09, .2); S.cam((.012, -.004, .002), .215/S.z, S.o['winkel'] or 55, S.o['dreh'], 85, S.o['unsch'] or .2)
def i_ordner(S, d): 
    for i, (t, c) in enumerate(((d.get('text', 'Rechnungen'), d.get('farbe', '#27425f')), ('Steuer', '#7a2e2a'), ('Versicherung', '#3b3d40'))): lay(make('ordner', text=t, farbe=c), (i-.0)*.079-.03, .06, flat=False, yaw=-14 if False else 0)
    S.cam((-.01, -.08, .175), .19/S.z, S.o['winkel'] or 9, S.o['dreh'] or 12, 70, S.o['unsch'] or .1)
I = dict(handy=(i_handy, 'holz'), anruf=(_ph('anruf'), 'holz'), chat=(_ph('chat'), 'holz'), nachricht=(_ph('sperrbildschirm'), 'holz'), handyfoto=(_ph('foto'), 'holz'), app_depot=(_ph('app_depot'), 'schreibtisch'), app_bank=(_ph('app_bank'), 'holz'), bon=(i_bon, 'kasse'), rechnung=(i_rechnung, 'cafe'), kontoauszug=(i_kontoauszug, 'holz'), brief=(i_brief, 'nuss'), zettel=(i_zettel, 'kueche'),
         vertrag=(i_vertrag, 'schreibtisch'), schulheft=(i_schulheft, 'holz'), geld=(i_geld, 'kasse'), schluessel=(i_schluessel, 'holz'), paket=(i_paket, 'holz'), papiertuete=(i_papiertuete, 'kueche'), monitor=(i_monitor, 'schreibtisch'), laptop=(i_laptop, 'schreibtisch'), kalender=(i_kalender, 'wand'), uhr=(i_uhr, 'wand'), kuckucksuhr=(i_kuckucksuhr, 'wand'), klingel=(i_klingel, 'wand'),
         teller_steak=(i_teller_steak, 'cafe'), teller_salat=(i_teller_salat, 'cafe'), tassen=(i_tassen, 'schreibtisch'), tasse=(i_tasse, 'cafe'), keksdose=(i_keksdose, 'kueche'), bilderrahmen=(i_bilderrahmen, 'nuss'), preisschild=(i_preisschild, 'holz'), schild=(i_schild, 'holz'), ausweis=(i_ausweis, 'schreibtisch'), umschlag=(i_umschlag, 'nuss'), ordner=(i_ordner, 'schreibtisch'))
ALIAS = dict(steak='teller_steak', salat='teller_salat', pappschild='schild', quittung='bon', depot='app_depot', foto='bilderrahmen', heft='schulheft', folie='laptop', sperrbildschirm='nachricht')
def _regie(kind, variant, out, w, h, spp, d):
    """script inserts (surface=, img=, free keys): see props_regie.py"""
    import props_regie as Q; t = time.time(); id = d.pop('_id', None) or Q.finde(kind, d); common.reset(); p._mc.clear(); S = Stage.__new__(Stage); S.wandfarbe = '#c4b8a4' if kind == 'klingel' else '#b9c4bd' if kind == 'kuckucksuhr' else '#e9e8e4' if (id or '').endswith(('klo/s19', 'klo/s20')) else '#ddd3c0'; S.z = 1.; S.hand = None; S.variante = variant; S.o = dict(winkel=None, dreh=0., unsch=None); hoch = d.pop('hoch', 0.); hell = d.pop('hell', 0.); S.z = d.pop('zoom', 1.)      # hoch: picture up by this part of its height (keeps text above the subtitles), hell: stops
    Stage.__init__(S, 'abend' if variant == 'abend' else 'tag', Q.ORT.get(d.get('surface'), 'holz'), None, .42); Q.bau(S, kind, d, id); S.c.data.shift_y = -hoch; return _fertig(S, bpy.context.scene, kind, id or variant, out, w, h, spp, hell, 1., t)
def insert(kind, variant='tag', out='insert.png', w=720, h=1280, spp=24, **data):
    if 'surface' in data: return _regie(kind, variant, out, w, h, spp, dict(data))
    kind = ALIAS.get(kind, kind)
    if kind not in I: raise KeyError(f'insert {kind!r}: unknown, use one of {sorted(I)}')
    fn, ort = I[kind]; d = dict(data); o = _take(d, ort=ort, zoom=1., winkel=None, dreh=0., unschaerfe=None, belichtung=0., korn=1., sonne=None, wandfarbe=None, hand=None); t = time.time(); common.reset(); p._mc.clear()
    if o['ort'] not in ('holz', 'nuss', 'schreibtisch', 'kueche', 'kasse', 'cafe', 'wand'):       # paket: ort may also be the town on the label
        if kind != 'paket': raise ValueError(f"ort {o['ort']!r}: unknown room")
        d['ort'] = o['ort']; o['ort'] = ort
    if isinstance(o['hand'], (list, tuple)): d['hand'] = o['hand']; o['hand'] = None      # klingel: indices of handwritten name plates
    if 'handschrift' in d and kind == 'klingel': d['hand'] = d.pop('handschrift')
    if o['wandfarbe']: Stage.wandfarbe = o['wandfarbe']
    S = Stage.__new__(Stage); S.wandfarbe = o['wandfarbe'] or ('#ddd3c0' if kind != 'klingel' else '#c9b79c'); S.z = o['zoom']; S.hand = 'frau' if o['hand'] is True else o['hand']; S.o = dict(winkel=o['winkel'], dreh=o['dreh'], unsch=o['unschaerfe']); Stage.__init__(S, variant, o['ort'], o['sonne']); fn(S, d); sc = bpy.context.scene
    return _fertig(S, sc, kind, variant, out, w, h, spp, o['belichtung'], o['korn'], t)
def _fertig(S, sc, kind, variant, out, w, h, spp, bel, korn, t):
    if h/w != 1280/720: a = sc.camera; k = min(1, w/h)/(720/1280); f = a.data.lens; a.data.lens = f*k if w <= h else f*(1/.5625)*.72
    c = sc.cycles; c.max_bounces = 6; c.diffuse_bounces = 2; c.glossy_bounces = 3; c.transmission_bounces = 6; c.transparent_max_bounces = 10; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4; c.sample_clamp_direct = 30; c.blur_glossy = .5
    sc.render.use_persistent_data = False; os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True); out = os.path.abspath(out); tb = time.time(); _render(out, w, h, spp, .95+S.exp+bel, warm=not S.tag and S.ort in ('holz', 'nuss', 'cafe', 'wand')); _post(out, korn); print(f'insert {kind} {variant}: build {tb-t:.0f} s, render {time.time()-tb:.0f} s -> {out}', flush=True); return out
