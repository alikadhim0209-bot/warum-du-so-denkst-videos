"""Own close-ups of this film. From film3d/:  python3 episodes/viktors-katze-um-fuenf.inserts.py [s2 s5 ..] [w=720] [spp=28] [out=dir]
s2 s13 s19 s21: cat bowls on the kitchen floor of the real flat (set_wohnung); the others in the insert studio."""
import sys, os, math, json, time, traceback
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [R, R+'/lib']; os.chdir(R)
import numpy as np, bpy, cv2
from mathutils import Matrix, Vector
from PIL import Image, ImageDraw
import common, film, props as p, props_gfx as G, props_regie as Q, props_insert as I, inserts
from props import MB, pbr, lay
SL = 'viktors-katze-um-fuenf'; TMP = R+'/cache/work/'+SL+'_gfx'; os.makedirs(TMP, exist_ok=True)
# ------------------------------------------------------------------ cat bowl
def band(name, grund, tinte, font):
    """picture that goes once round the outer wall of the bowl, the name faces -Y"""
    f = f'{TMP}/band_{name}.png'; W, H = 5200, 580; im = Image.new('RGB', (W, H), grund); d = ImageDraw.Draw(im); s = 400
    while d.textlength(name, font=G.F(font, s)) > 1500: s -= 10
    d.text((W*.75, H*.50), name, font=G.F(font, s), fill=tinte, anchor='mm'); im.save(f); return f
def napf(name, x, y, z=0., yaw=0., grund='#e9e2d2', tinte='#27364f', font='inter7', voll=0., seed=1, innen=None):
    """heavy glazed cat bowl: wider at the foot, so that the name looks up to the viewer"""
    b = MB(seed); c = pbr('napf'+grund, innen or grund, .16, coat=.7, var=.05); r0, r1, H = .083, .072, .054
    n = 193; th = np.linspace(0, 2*np.pi, n); t = np.linspace(0, 1, 14); rr = r0+(r1-r0)*t+.0022*np.sin(t*np.pi); zz = .004+(H-.008)*t
    P = np.stack([rr[:, None]*np.cos(th), rr[:, None]*np.sin(th), np.repeat(zz[:, None], n, 1)], -1); U = np.stack(np.broadcast_arrays(th[None]/(2*np.pi), t[:, None]), -1); b.grid(P, p.imgmat(band(name, grund, tinte, font), 'plastik'), U, True, flip=True)
    p.lathe(b, [(0, .001), (r0-.006, .001), (r0-.001, .002), (r0, .004)], (0, 0, 0), c, 192); p.lathe(b, [(r1, H-.004), (r1-.001, H-.001), (r1-.0045, H), (r1-.008, H-.002), (r1-.012, H-.012), (r1-.022, .016), (r1-.040, .010), (0, .009)], (0, 0, 0), c, 192)
    g = np.random.default_rng(seed); cols = ('#8a5a34', '#7a4c2a', '#966841')
    N = int(330*voll) if voll else 4
    for i in range(N):
        if voll: q = i/N; a = i*2.39996; rad = .052*math.sqrt((i*7 % N)/N); h = .019+.022*voll*(i/N)+.006*(1-(rad/.052)**2)
        else: a = g.random()*6.28; rad = g.uniform(.008, .036); h = .0135+max(0, rad-.030)*.4
        R3 = np.array(Matrix.Rotation(g.normal()*(.5 if voll else .1), 3, 'X') @ Matrix.Rotation(g.normal()*(.5 if voll else .1), 3, 'Y')); p.sph(b, (rad*math.cos(a), rad*math.sin(a), h+(g.normal()*.0012 if voll else 0)), .0052*g.uniform(.88, 1.1), pbr('futter%d' % (i % 3), cols[i % 3], .85, var=.25, bump=.8, bscale=900, vscale=200), 14, 8, .10, seed*100+i, R3, (1, 1, .62))
    o = b.obj('napf', p._col()); o.matrix_world = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(yaw), 4, 'Z'); bpy.context.view_layer.update(); return o
def ball(x, y, r=.021):
    """knitted toy ball with a loose thread"""
    b = MB(5); g = np.random.default_rng(5); m = pbr('wolle', '#a3423a', .95, var=.2, bump=.6, bscale=1500)
    for k in range(26):
        q = np.linalg.qr(g.normal(size=(3, 3)))[0]; t = np.linspace(0, 2*np.pi, 70); w = g.uniform(-.35, .35); P = np.stack([np.cos(t)*math.cos(w), np.sin(t)*math.cos(w), 0*t+math.sin(w)], -1)*(r*g.uniform(.95, 1.0)) @ q.T; b.tube(P+[x, y, r+.001], .0013, m, 7, caps=False)
    p.sph(b, (x, y, r+.001), r*.95, m, 24, 16); t = np.linspace(0, 1, 60); b.tube(np.stack([x+.018*np.sin(t*5)+t*.10, y-.02-t*.055+.008*np.sin(t*9), .0015+0*t], -1), .0011, m, 6); return b.obj('ball', p._col())
KX = 1.70; GR = dict(grund='#e9e2d2', tinte='#27364f'); MI = dict(grund='#a8443c', tinte='#f6ead8', font='hand7'); TI = dict(grund='#e0a53a', tinte='#2b2320', font='hand7')
# variant, camera, target, frame height, fstop, extra stops
B = dict(s2=('nacht', (1.50, 2.12, .56), (KX, 2.98, .045), .42, 4.5, -.85), s13=('tag', (1.62, 2.02, .66), (KX, 2.98, .055), .74, 6.3, .25), s19=('tag', (1.62, 1.75, .85), (KX, 2.96, .070), 1.02, 7., .25), s21=('nacht', (1.56, 2.02, .60), (KX+.03, 2.98, .050), .52, 4.5, -1.0))
def flat(i):
    v, l, t, h, fs, ex = B[i]; s = dict(id=i, set='wohnung', variant=v, type='totale', weg=['theke', 'theke_dinge'], dinge=[]); common.reset(); m, S = film.build_set(s); sc = bpy.context.scene; exp = film.grade(sc, s, S.get('exposure', 0))+ex; film.post_off(sc)
    for o in list(bpy.data.objects):
        if o.name.startswith('theke'): o.hide_render = True
    if i in ('s2', 's21'): napf('GRÄFIN', KX, 2.98, yaw=-8, **GR)
    if i == 's21': ball(KX+.10, 2.90)
    if i == 's13': napf('GRÄFIN', KX-.096, 3.0, yaw=-4, voll=1., seed=2, **GR); napf('MIMI', KX+.096, 2.97, yaw=-6, voll=1., seed=3, **MI)
    if i == 's19': napf('GRÄFIN', KX-.182, 3.01, yaw=0, voll=1., seed=2, **GR); napf('MIMI', KX, 2.98, yaw=-4, voll=1., seed=3, **MI); napf('TIGER', KX+.182, 2.94, yaw=-9, voll=1., seed=4, **TI)
    l, t = Vector(l), Vector(t); 
    if v == 'tag': m.light_actor(Vector((KX, 2.95, .25)), 0, l, v)
    else:          # moonlight through the kitchen window, no lamp
        for o in list(bpy.data.objects):
            if o.name.startswith('tischlampe'): o.hide_render = True
        o = common.area((KX-.75, 2.35, 1.15), (KX, 2.98, 0), .35, 5., (.42, .62, 1.), 'mond'); o.visible_camera = False
    film.cam_obj((l, t, 36*(t-l).length/h, fs, Vector((KX, 2.92, .04))), 1.); return sc, exp
# ------------------------------------------------------------------ studio
def welle(d, x0, x1, y, amp, farbe, w=9, gap=17, seed=1, fort=1.):
    g = np.random.default_rng(seed)
    for k, x in enumerate(np.arange(x0, x1, gap)): a = amp*(.35+.65*abs(math.sin(k*.42)))*g.uniform(.6, 1.); d.rounded_rectangle((x, y-a, x+w, y+a), w//2, fill=farbe if (x-x0)/(x1-x0) < fort else (70, 72, 78))
def schirm(kind):
    f = f'{TMP}/{kind}.png'; W, H = 1170, 2432; im = Image.new('RGB', (W, H), (14, 15, 18)); d = ImageDraw.Draw(im); F = G.F; c = W//2
    d.text((90, 60), '5:00' if kind == 'aufnahme' else '10:24', font=F('inter7', 52), fill=(235, 235, 238))
    if kind == 'aufnahme':
        d.text((c, 420), 'AUFNAHME', font=F('inter7', 64), fill=(160, 163, 170), anchor='mm'); d.text((c, 580), 'Gräfin', font=F('inter7', 190), fill=(250, 250, 250), anchor='mm'); d.text((c, 760), '5 Uhr früh', font=F('inter', 96), fill=(205, 207, 214), anchor='mm')
        welle(d, 90, W-90, 1190, 190, (240, 82, 70), 14, 26); d.text((c, 1560), '00:12', font=F('inter7', 150), fill=(250, 250, 250), anchor='mm'); d.ellipse((c-120, 1790, c+120, 2030), outline=(235, 235, 238), width=12); d.rounded_rectangle((c-54, 1856, c+54, 1964), 18, fill=(240, 82, 70))
    else:
        d.text((c, 420), 'HOHER TON', font=F('inter7', 130), fill=(255, 178, 60), anchor='mm'); x = np.linspace(90, W-90, 500); y = 760+95*np.sin(x*.030)*(.55+.45*np.sin(x*.006+.5)); pts = list(zip(x, y))
        for w, col in ((44, (74, 48, 18)), (18, (255, 178, 60))): d.line(pts, fill=col, width=w, joint='curve')
        welle(d, 90, W-90, 1290, 210, (120, 150, 190), 14, 26, 3); d.text((c, 1680), 'SCHNURREN', font=F('inter7', 130), fill=(150, 178, 214), anchor='mm')
    im.save(f); return f
def handy(S, d, kind): Q.handy_liegt(S, dict(d, img=schirm(kind)), breite=.092, pitch=66)
def stoepsel(S, d):
    """two foam ear plugs on the bedside table, one standing, one lying"""
    m = pbr('schaumstoff', '#e8b12c', .92, var=.10, bump=.7, bscale=2600, vscale=120, sss=.12); prof = [(0, 0), (.0062, .0002), (.0066, .0010), (.0064, .008), (.0058, .016), (.0046, .0215), (.0026, .0242), (0, .0250)]
    b = MB(1); p.lathe(b, prof, (0, 0, 0), m, 64); o = b.obj('stoepsel', S.col); o.matrix_world = Matrix.Translation((-.013, .008, 0)); b = MB(2); p.lathe(b, prof, (0, 0, 0), m, 64); o = b.obj('stoepsel', S.col); o.matrix_world = Matrix.Translation((.004, -.013, .0064)) @ Matrix.Rotation(math.radians(38), 4, 'Z') @ Matrix.Rotation(math.radians(91), 4, 'Y'); bpy.context.view_layer.update()
    I._deko(S, .12, .10); Q.kam(S, (.002, 0, .009), .072, 27, 6, 85, .16)
EIGEN = dict(s5=stoepsel, s8=lambda S, d: handy(S, d, 'aufnahme'), s16=lambda S, d: handy(S, d, 'tonspur'))
if __name__ == '__main__':
    A = [a for a in sys.argv[1:] if '=' not in a]; O = dict(a.split('=') for a in sys.argv[1:] if '=' in a); e = json.load(open(f'episodes/{SL}.json')); w = int(O.get('w', 720)); od = f"{O.get('out') or R+'/inserts'}/{SL}"; os.makedirs(od, exist_ok=True)
    for k, f in EIGEN.items(): Q.R[f'{SL}/{k}'] = f
    for s in e['shots']:
        if s['type'] != 'insert' or (A and s['id'] not in A): continue
        t = time.time(); f = f"{od}/{s['id']}.jpg"
        try:
            if s['id'] in B: sc, ex = flat(s['id']); common.render(f+'.png', w, w*16//9, int(O.get('spp', 28))*2, 0, exposure=ex); cv2.imwrite(f, cv2.imread(f+'.png'), [1, 93]); os.remove(f+'.png')
            else: inserts.eins(dict(slug=SL, shot=s['id'], insert=s['insert']), f, w, int(O.get('spp', 28)))
            print('OK', s['id'], round(time.time()-t), 's', flush=True)
        except Exception: traceback.print_exc(); print('FEHLER', s['id'], flush=True)
