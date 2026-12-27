"""Tür löscht Gedanken: Jonas wants the scissors, loses the thought in the kitchen door and ends with cheese at the fridge, the scissors behind him.
One connected flat (lib/set_wohnung.py) with a dividing wall and a real door frame: living room y < .75, kitchen y > .88. Metres.
techniques (AUFTRAG list): s1: 3, 4, 5, 8 | s2: 4, 5, 12 | s3: 4, 5, 12 | s4: 4, 5 | s5: 4, 5 | s6: 4, 5, 7 | s7: 4, 5, 7 | s8: 4, 5, 12 | s9: 4, 5, 8, 12 | s10: 4, 5, 8, 12"""
from kern import *
import kern, os, sys, math, random
import numpy as np
UNSCHAERFE = 0
HIER_ = os.path.dirname(os.path.abspath(__file__)); ZW = kern.ROOT+'/cache/fakten/tuer-loescht-gedanken/_zw'; os.makedirs(ZW, exist_ok=True)
TX = .72; TY0, TY1 = .75, .88                       # door axis, living room side and kitchen side of the dividing wall
SX = .68; SY = 3.868; SZ = 1.60                     # hook of the scissors over the stove
FX = 1.60                                           # fridge
PK = (2.015, -.60, .751)                             # parcel on the table
JK = (1.27, 2.24); JW = (2.56, -.60)               # Jonas in the kitchen / at the parcel
def st(a, b, x): u = min(1, max(0, (x-a)/(b-a))); return u*u*(3-2*u)
def V(*a):
    from mathutils import Vector; return Vector(a if len(a) > 1 else a[0])
# ================================================================= things
def platte(P, d, m, name='platte', r=.0008):
    """flat outline P [(x, z)] with thickness d along y"""
    n = len(P); v = [(x, -d/2, z) for x, z in P]+[(x, d/2, z) for x, z in P]; f = [tuple(range(n)), tuple(range(n, 2*n))[::-1]]+[(i, i+n, (i+1) % n+n, (i+1) % n) for i in range(n)]
    o = kern._mesh(name, v, f, m, False); import bmesh; b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free(); return fase(o, r, 2) if r else o
def schere(auf=9., leucht=0., k=1.):
    """kitchen scissors, 25 cm, tips down, origin = pivot. Returns (group, [half, half]); half.rotation_euler.y opens it"""
    st_ = mat('scherenstahl', '#e2e7eb', .30, metall=.75); gr = mat('scherengriff'+str(leucht), '#e0211b', .28, lack=.6, leucht=leucht); H = []
    for s in (1, -1):
        B = platte([(s*x, z) for x, z in ((-.0085, .024), (.0085, .020), (.0095, 0), (.0072, -.05), (.0035, -.105), (-.0012, -.128), (-.0030, -.122), (-.0045, -.05), (-.0085, -.004))], .0022, st_, 'klinge', .0006); B.location.y = -s*.0013
        a = np.linspace(0, 2*math.pi, 14, endpoint=False); hoch = 1.18 if s > 0 else 1.; oh = schlauch([(-s*.0275-s*.0185*math.cos(q)*(1+.12*math.sin(q)), 0, .076+.0265*hoch*math.sin(q)+.004*math.cos(q)) for q in a], .0062, gr, zyklisch=True, name='oehr')
        hals = schlauch([(s*.001, 0, .012), (-s*.004, 0, .030), (-s*.0125, 0, .050)], .0072, gr, [.8, 1.05, .95], 'hals'); h = gruppe([B, oh, hals], name='haelfte'); h.rotation_euler.y = -math.radians(auf/2)*s; H.append(h)
    G = gruppe(H+[zyl(.0058, .0085, (0, 0, 0), mat('niete', '#9aa2a8', .3, metall=1.), 'y', n=32)], name='schere'); G.scale = (k,)*3; return G, H
def wolkenmat(name='gedanke', rand='#ffe9a8', innen='#fff6dc', k=1.):
    """glowing skin of a thought: bright rim, clear middle"""
    import bpy
    if name in kern._M: return kern._M[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N = nt.nodes.new; L = nt.links.new; out = N('ShaderNodeOutputMaterial'); lw = N('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = .42; r = N('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .30; e[0].color = (.012,)*3+(1,); e[1].position = .93; e[1].color = (.95,)*3+(1,)
    tr = N('ShaderNodeBsdfTransparent'); em = N('ShaderNodeEmission'); cr = N('ShaderNodeValToRGB'); q = cr.color_ramp.elements; q[0].color = (*rgb(innen), 1); q[1].color = (*rgb(rand), 1); em.inputs['Strength'].default_value = 1.5*k; gl = N('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = .06; mx = N('ShaderNodeMixShader'); m2 = N('ShaderNodeMixShader'); m2.inputs[0].default_value = .10
    st_ = N('ShaderNodeValue'); st_.name = 'da'; st_.outputs[0].default_value = 1.; mu = N('ShaderNodeMath'); mu.operation = 'MULTIPLY'; L(lw.outputs['Facing'], r.inputs[0]); L(lw.outputs['Facing'], cr.inputs[0]); L(cr.outputs[0], em.inputs[0]); L(r.outputs[0], mu.inputs[0]); L(st_.outputs[0], mu.inputs[1]); L(mu.outputs[0], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(em.outputs[0], mx.inputs[2]); L(mx.outputs[0], m2.inputs[1]); L(gl.outputs[0], m2.inputs[2]); L(m2.outputs[0], out.inputs[0]); kern._M[name] = m; return m
WOLKE = [(0, 0, 0, .78), (-.62, 0, -.12, .52), (.62, 0, -.10, .54), (-.34, .05, .42, .52), (.32, -.05, .46, .56), (0, 0, -.40, .56), (-.86, 0, .10, .34), (.88, 0, .16, .34), (0, 0, .62, .40)]
def wolke(r=.3, m=None, name='wolke', flach=.72):
    """cloud-shaped thought bubble, half width about 1.15 r"""
    import bpy; B = [kugel(q[3], q[:3], None, sub=4) for q in WOLKE]
    with bpy.context.temp_override(active_object=B[0], object=B[0], selected_objects=B, selected_editable_objects=B): bpy.ops.object.join()
    o = B[0]; o.name = name; x = o.modifiers.new('r', 'REMESH'); x.mode = 'VOXEL'; x.voxel_size = .055; x.use_smooth_shade = True; s = o.modifiers.new('s', 'SMOOTH'); s.iterations = 9; s.factor = .5; o = mesh(o); o.data.materials.clear(); o.data.materials.append(m or wolkenmat()); g = gruppe([o], name=name); o.scale = (r, r*flach, r); o.visible_shadow = False; g['haut'] = o.name; return g
def zeigen(o, paare):
    from kern import kurven
    for q in [o]+list(o.children_recursive):
        for f, v in paare: q.hide_render = not v; q.keyframe_insert('hide_render', frame=f)
        for c in kurven(q):
            if c.data_path == 'hide_render':
                for k in c.keyframe_points: k.interpolation = 'CONSTANT'
def platzen(f0, ort, r, n=70, seed=3, breit=1.):
    """the skin tears into glowing drops that fly off and fall (9.81), gone after half a second"""
    import bpy; rng = random.Random(seed); m = mat('funke', '#ffe7a0', leucht=5.); me = kugel(1, (0, 0, 0), m, sub=2); d = me.data; bpy.data.objects.remove(me)
    for i in range(n):
        a = rng.uniform(0, 2*math.pi); a = abs((a+math.pi/2) % (2*math.pi)-math.pi)-math.pi/2+math.pi if rng.random() < .8 else a; z = rng.uniform(-1, 1); c = math.sqrt(1-z*z); u = V(c*math.cos(a)*breit, c*math.sin(a)*.6, z); p = V(ort)+u*r*rng.uniform(.75, 1.05); v = u*rng.uniform(.7, 2.4); g = rng.uniform(.002, .0062); o = bpy.data.objects.new('funke', d); bpy.context.scene.collection.objects.link(o); L = rng.uniform(.28, .6)
        for f in range(0, 20):
            s = f/30; o.location = p+v*(1-math.exp(-3.5*s))/3.5+V(0, 0, -4.905*s*s*.6); q = g*max(0, 1-s/L); o.scale = (q,)*3; o.keyframe_insert('location', frame=f0+f); o.keyframe_insert('scale', frame=f0+f)
        o.scale = (0,)*3; o.keyframe_insert('scale', frame=f0-1)
def fridge(b0):
    """fridge against the dividing wall, opens into the kitchen (+Y), handle on the door side (-X). Returns the hinge of the big door (rotation_euler.z = -angle opens)"""
    import bpy; w = mat('kuehl_innen', '#eef4f6', .32, lack=.3); a = mat('kuehl_aussen', '#edc66b', .24, lack=.8, relief=.03, korn=30); gl = mat('kuehl_glas', '#d6eef5', .05, lack=1., alpha=.40); al = mat('alu_leiste', '#d5dade', .28, metall=1.); y0, y1 = TY1+.012, TY1+.57; O = []
    for g, l in (((.60, .55, .035), (0, .285, 1.843)), ((.60, .55, .05), (0, .285, .66)), ((.035, .55, 1.80), (-.2825, .285, .93)), ((.035, .55, 1.80), (.2825, .285, .93)), ((.60, .03, 1.80), (0, .025, .93)), ((.56, .52, .02), (0, .28, .05))): o = box(g, (FX+l[0], y0-.012+l[1]+.01, l[2]), a if l[0] else w, .006); O.append(o)
    for s in (-1, 1): O.append(box((.006, .50, 1.13), (FX+s*.262, y0+.27, 1.255), w, .002))
    O.append(box((.52, .006, 1.13), (FX, y0+.035, 1.255), w, .002))
    for z in (.93, 1.385, 1.715): O.append(box((.515, .44, .006), (FX, y0+.26, z), gl, .002)); O.append(box((.515, .012, .018), (FX, y0+.482, z), al, .003))
    O.append(box((.50, .42, .17), (FX, y0+.26, .785), mat('schublade', '#e6f3f6', .12, lack=.8, alpha=.55), .012))
    O.append(box((.594, .055, .60), (FX, y1+.048, .345), a, .016)); O.append(box((.022, .022, .20), (FX-.245, y1+.115, .50), al, .008)); [O.append(box((.016, .04, .016), (FX-.245, y1+.09, z), al, .003)) for z in (.42, .58)]
    [O.append(box((.05, .05, .04), (FX+s*.25, y0+t, .02), M('plastik_schwarz'), .004)) for s in (-1, 1) for t in (.05, .5)]
    T = [box((.594, .040, 1.20), (FX, y1+.055, 1.26), a, .016), box((.54, .022, 1.14), (FX, y1+.026, 1.26), w, .008)]      # door leaf
    T += [box((.024, .024, .42), (FX-.245, y1+.128, 1.16), al, .0085, 'griffstange')]+[box((.018, .05, .018), (FX-.245, y1+.098, z), al, .003) for z in (.99, 1.33)]
    for z in (.76, 1.10, 1.45): T += [box((.50, .085, .010), (FX, y1-.028, z), w, .003), box((.50, .006, .075), (FX, y1-.069, z+.035), gl, .002)]
    def flasche(x, z, h, r, c, d): return [dreh([(0, 0), (r, 0), (r, h*.55), (r*.42, h*.78), (r*.38, h*.95), (0, h*.95)], mat('fl'+c, c, .1, lack=.8), 32, 'flasche', (x, y1-.030, z)), zyl(r*.46, .022, (x, y1-.030, z+h*.96), mat('de'+d, d, .35, lack=.3), n=32)]
    T += flasche(FX-.17, .766, .27, .034, '#f3efe2', '#2f7fd6')+flasche(FX-.08, .766, .25, .032, '#e58a1c', '#ffffff')+flasche(FX+.12, .766, .28, .035, '#35633a', '#c8a13a')+flasche(FX-.10, 1.106, .16, .026, '#a3221a', '#ffffff')+flasche(FX+.02, 1.106, .15, .026, '#e8b92a', '#6b3f1c')
    T += [kugel(.022, (FX-.16+i*.05, y1-.03, 1.476), mat('ei', '#e2b48c', .5), (1, 1, 1.25), 4) for i in range(6)]
    # contents
    y = y0+.40; k = []
    for x, dy, c in ((.088, .03, '#ef7c9d'), (.018, .035, '#8fce6a'), (.16, .0, '#ffc64a')): k += [dreh([(0, 0), (.025, 0), (.031, .068), (.033, .070), (0, .071)], mat('becher', '#ffffff', .35, lack=.3), 40, 'becher', (FX+x, y+dy, 1.388)), dreh([(.0268, .016), (.0308, .058), (.0300, .058), (.0260, .016)], mat('band'+c, c, .4, lack=.3), 40, 'band', (FX+x, y+dy, 1.388))]
    k += [zyl(.036, .085, (FX-.125, y+.02, 1.4315), mat('gurkenglas', '#7f9a3a', .08, lack=1.), n=40), zyl(.037, .016, (FX-.125, y+.02, 1.482), mat('glasdeckel', '#c23b2e', .35, lack=.5), n=40), kugel(.033, (FX-.048, y+.035, 1.421), mat('zitrone', '#ffd92e', .35, sss=.1, lack=.3, relief=.3, korn=220), (1.25, 1, 1), 4)]
    k += [kugel(.034, (FX+x, y-.03*i, 1.753), mat('tomate', '#d92b1c', .15, lack=.9), (1, 1, .88), 4) for i, x in enumerate((-.18, -.11, -.145))]+[box((.13, .09, .055), (FX+.13, y-.02, 1.746), mat('dose', '#dfeef2', .15, lack=.7, alpha=.6), .012), box((.135, .095, .014), (FX+.13, y-.02, 1.779), mat('dosendeckel', '#3f8fc4', .3, lack=.4), .006)]
    k += [box((.16, .11, .05), (FX+.08, y-.06, .963), mat('kaeseblock', '#f6c23c', .4, sss=.1, lack=.2), .006), zyl(.11, .012, (FX-.12, y-.10, .942), mat('teller', '#ffffff', .12, lack=.9), n=48), kugel(.07, (FX-.12, y-.10, .985), mat('salat', '#6fa63a', .5, relief=.9, korn=30, fleck=.5, fleck_farbe='#b7d873'), (1, 1, .7), 5)]
    from innen import pil_picture, picmat; from world import MB; b = MB(77); yv = y1+.0765                                          # drawing and notes on the door
    for x, z, w_, h_, art, n_, k_ in ((.05, 1.56, .17, .23, 'kind', 1, -.04), (-.10, 1.60, .10, .10, 'notiz', 0, .06), (.18, 1.50, .10, .13, 'foto_meer', 4, .05), (.02, 1.32, .11, .11, 'notiz', 2, -.05)):
        cs, sn = math.cos(k_), math.sin(k_); q = lambda u, v: (FX+x-(u*cs-v*sn), yv, z+u*sn+v*cs); b.quad([q(-w_/2, -h_/2), q(w_/2, -h_/2), q(w_/2, h_/2), q(-w_/2, h_/2)], picmat(pil_picture(art, n_, 400, int(400*h_/w_))), [(0, 0), (1, 0), (1, 1), (0, 1)])
        T.append(zyl(.011, .008, (FX+x, yv+.004, z+h_*.43), mat('magnet%d' % n_, ['#2f7fd6', '#d8382c', '#3c9a58', '', '#7b4fc0'][n_], .3, lack=.6), 'y', n=28))
    T.append(b.obj('zettel', bpy.context.scene.collection))
    s = gruppe(T, (FX+.297, y1+.035, 0), 'kuehltuer'); from common import area; q = area(V(FX, y0+.25, 1.80), V(FX, y0+.27, 1.0), .34, .9, (.90, .97, 1), 'kuehllicht'); q.visible_camera = False; q.name = 'kuehllicht'; return s
def paket_da():
    import props as p; o = p.make('paket', w=.36, h=.235, d=.25, an='Jonas Weber', strasse='Lindenweg 4', ort='12345 Lindental'); o.location = PK; o.rotation_euler.z = math.radians(90+4); return o
# ================================================================= the flat
WEG = ('theke', 'kraeuter', 'stuhl_', 'bilder_hinten', 'kuehlschrank', 'i_light.pendant', 'kabel', 'tisch_', 'i_plant.floor-tall.004', 'i_plant.floor-tall.005', 'i_plant.floor-tall.006', 'i_plant.floor-tall.007')
class Fund(dict):
    def __missing__(s, k): import bpy; s[k] = bpy.data.materials['i_'+k]; return s[k]          # materials made inside set_wohnung.build
def wohnung(hell=0., schere_da=True, paket=True):
    import bpy, set_wohnung as W; from innen import F, wall, skirting, door, switch, framed, pil_picture, base_materials, lacquer, painted, mug, bowl, fruit; from world import MB; import world
    S = W.build('tag'); col = S['col']; S['M'] = Mm = Fund()
    for o in list(col.objects):
        if o.name.startswith(WEG) and not o.name.startswith('esstisch'): bpy.data.objects.remove(o)
    kw = painted('wand_kueche', '#cfe0d8', dirt=.08); ww = painted('wand_warm', '#d9a271', dirt=.12); dx = TX-.0; ops = [(dx-.45-.1, dx+.45-.1, 0, 2.05)]                 # dividing wall x .1 .. 3.5, door 90 cm
    b = MB(51); wall(b, 3.4, W.H, ops, ww, .001, Mm['weiss']); skirting(b, 3.4, [(ops[0][0]-.08, ops[0][1]+.08, 0, 1)], Mm['weiss']); switch(b, Mm, ops[0][1]+.20, 1.06); framed(b, Mm, 1.85, 1.58, .62, .80, pil_picture('abstrakt', 2), 'eiche', .06); framed(b, Mm, 2.62, 1.62, .40, .52, pil_picture('botanik', 3), 'schwarz', .04); o1 = b.obj('trennwand_wohn', col, F(.1, TY0))
    b = MB(52); ops2 = [(3.4-ops[0][1], 3.4-ops[0][0], 0, 2.05)]; wall(b, 3.4, W.H, ops2, kw, .001, Mm['weiss']); skirting(b, 3.4, [(ops2[0][0]-.08, ops2[0][1]+.08, 0, 1)], Mm['weiss']); framed(b, Mm, .62, 1.62, .46, .58, pil_picture('botanik', 2), 'eiche', .05); o2 = b.obj('trennwand_kueche', col, F(3.5, TY1, 0, 180))
    b = MB(53); [b.box((s*(.45-.012), (TY1-TY0)/2, 1.013), (.024, TY1-TY0-.002, 2.026), Mm['weiss'], bevel=.001) for s in (-1, 1)]; b.box((0, (TY1-TY0)/2, 2.038), (.899, TY1-TY0-.002, .024), Mm['weiss'], bevel=.001); [b.box((s*.485, -.012, 1.025), (.09, .024, 2.05), Mm['weiss'], bevel=.003) for s in (-1, 1)]; b.box((0, -.0125, 2.095), (1.08, .027, .092), Mm['weiss'], bevel=.005); b.obj('tuerrahmen', col, F(TX, TY0))
    b = MB(54); [b.box((s*(.45+.035), TY1-TY0+.012, 1.025), (.09, .024, 2.05), Mm['weiss'], bevel=.003) for s in (-1, 1)]; b.box((0, TY1-TY0+.0125, 2.05+.045), (1.08, .027, .092), Mm['weiss'], bevel=.005); b.box((0, (TY1-TY0)/2, .004), (.90, TY1-TY0+.01, .010), Mm['eiche'], bevel=.003); b.obj('tuerrahmen2', col, F(TX, TY0))
    b = MB(55); L = W.Y1-TY1; b.quad([(0, 0, 0), (L, 0, 0), (L, 0, W.H), (0, 0, W.H)], kw, [(0, 0), (L, 0), (L, W.H), (0, W.H)]); b.quad([(L, .10, 0), (0, .10, 0), (0, .10, W.H), (L, .10, W.H)], Mm['wand'], [(0, 0), (L, 0), (L, W.H), (0, W.H)]); b.quad([(0, 0, 0), (0, .10, 0), (0, .10, W.H), (0, 0, W.H)], Mm['wand']); framed(b, Mm, 1.55, 1.55, .36, .46, pil_picture('foto_meer', 2, 420, 560), 'eiche', .04); b.obj('seitenwand', col, F(.10, TY1, 0, 90))
    # corner by the window: worktop goes on to the right wall
    b = MB(56); lk, ap = Mm['kfront'], Mm['arbeitsplatte']; b.box((3.18, W.Y1-.29, .43), (.63, .54, .70), lk); W.kitchen_front(b, Mm, 2.87, 3.49, .10, .87, W.Y1-.60, drawers=2); b.box((3.185, W.Y1-.305, .888), (.64, .62, .036), ap, bevel=.004); b.box((3.18, W.Y1-.27, .05), (.63, .50, .10), Mm['schwarz']); bowl(b, Mm, (3.16, W.Y1-.30, .906), .14, .08, 'keramik_ocker'); fruit(b, Mm, (3.16, W.Y1-.30, .914), np.random.default_rng(3), 7, .12); b.obj('ecke', col)
    b = MB(57); mug(b, Mm, (1.93, -.10, .751), 'keramik_blau', 1.0); b.obj('tasse_tisch', col)
    b = MB(58); X_, Y_ = np.meshgrid(np.linspace(-.85, .85, 40), np.linspace(-.36, .36, 20), indexing='ij'); b.grid(np.stack([X_+.004*np.sin(Y_*14), Y_+.006*np.sin(X_*5), .010+.003*np.sin(X_*7)*np.sin(Y_*9)], -1), Mm['handtuch'], np.stack([X_, Y_], -1)); b.obj('laeufer', col, F(1.75, 2.62, 0, 2))
    b = MB(59); b.box((2.35, -.09, 1.52), (.62, .17, .026), Mm['eiche']); [b.box((2.35+q*.22, -.07, 1.49), (.02, .13, .05), Mm['messing']) for q in (-1, 1)]; bowl(b, Mm, (2.18, -.09, 1.534), .07, .05, 'keramik_ocker'); mug(b, Mm, (2.36, -.09, 1.534), 'keramik_blau', .5); b.lathe([(.001, 0), (.045, .001), (.055, .09), (.05, .09), (.001, .07)], (2.53, -.09, 1.534), Mm['terrakotta'], 24)
    from innen import leaf_plant; leaf_plant(b, (2.53, -.09, 1.62), Mm['blatt'], np.random.default_rng(8), 26, .17, .02); framed(b, Mm, 2.35, 1.86, .30, .22, pil_picture('foto_platz', 5, 600, 440), 'nuss', .02); b.obj('wandbrett', col, F(.10, TY1, 0, 90))
    # rail over the stove: ladle, whisk, scissors, slotted spoon
    al = mat('reling', '#c4a15a', .28, metall=1.); zyl(.006, .52, (SX, SY-.012, SZ+.028), al, 'x', n=24); [zyl(.009, .034, (SX+s*.24, SY+.010, SZ+.028), al, 'y', n=24) for s in (-1, 1)]
    hk = lambda x: schlauch([(x, SY-.004, SZ+.030), (x, SY-.012, SZ+.038), (x, SY-.022, SZ+.028), (x, SY-.022, SZ+.004), (x, SY-.030, SZ-.006), (x, SY-.040, SZ+.004)], .0022, al, name='haken')
    [hk(SX+q) for q in (-.20, -.115, 0, .115, .20)]; ho = mat('loeffelholz', '#a9713c', .55, relief=.2, korn=60); sm = mat('kellenstahl', '#b9c0c5', .25, metall=1.)
    for x, a in ((-.20, 0), (.20, 1)): schlauch([(SX+x, SY-.030, SZ), (SX+x, SY-.030, SZ-.20)], .0052, ho if a else sm); kugel(.030, (SX+x, SY-.034, SZ-.225), ho if a else sm, (1, .28, 1.25), 4)
    for i in range(6): a = i*math.pi/6; schlauch([(SX-.115, SY-.030, SZ-.10)]+[(SX-.115+.021*math.sin(u)*math.cos(a), SY-.032+.021*math.sin(u)*math.sin(a), SZ-.10-.12*(1-math.cos(u))/2) for u in np.linspace(.35, 2*math.pi-.35, 9)], .0010, sm)
    zyl(.007, .10, (SX-.115, SY-.030, SZ-.052), sm, n=24); box((.05, .004, .10), (SX+.115, SY-.030, SZ-.17), sm, .006); zyl(.0045, .13, (SX+.115, SY-.030, SZ-.062), sm, n=24)
    if schere_da: g, _ = schere(7., k=1.32); g.location = (SX+.035, SY-.030, SZ-.128); g.rotation_euler.y = math.radians(3); S['schere'] = g
    S['kuehl'] = fridge(b); S['paket'] = paket_da() if paket else None
    k1 = world.area(col, (1.9, 2.3, W.H-.08), (1.9, 2.3, 0), 2.4, 2.0, 46, 4300, 'kuechenlicht', False)
    l = bpy.data.lights.new('morgensonne', 'SPOT'); l.energy = 5200; l.color = (1, .80, .55); l.spot_size = math.radians(34); l.shadow_soft_size = .06; so = bpy.data.objects.new('morgensonne', l); col.objects.link(so); so.location = (4.3, 6.6, 3.7); so.rotation_euler = (V(1.0, 2.0, .9)-V(4.3, 6.6, 3.7)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.view_settings.exposure = S['exposure']+.42+hell; return S
import motion as Mo, _poses
Mo.GRIFF_NEU = True
_poses.EMO['leer'] = _poses._e(up=(.95, .65), inn=(.45, .2), wide=.6, op=.13, pa=.35, _keep=.1, _brow=.25); _poses.EMO['gruebelt'] = _poses._e(up=(.15, .70), inn=(.35, .1), down=(.35, 0), slit=(.25, .05), pu=.35, _keep=.05, _brow=.2)
for n in ('leer', 'gruebelt'): _poses.EMO_BODY[n] = _poses.EMO_BODY.get('misstrauisch', (0,)*12)
def gesicht_plus():
    """extra face channels per person: h.extra = {channel: [(frame, value), ..]} (chewing)"""
    if hasattr(Mo, '_face0'): return
    Mo._face0 = Mo._face
    def face(h, frames, sp, gz):
        ch = Mo._face0(h, frames, sp, gz)
        for u, k in getattr(h, 'extra', {}).items(): ch[u] = ch[u]+np.interp(frames, [q[0] for q in k], [q[1] for q in k])
        return ch
    Mo._face = face
def jonas(t, ort, dreh_, S, cam, seed=2, amount=1.):
    from actors import eyes; import set_wohnung as W; h = mensch('jonas', 'buero', loc=ort, dreh=dreh_); e = V(eyes(h)); W.light_actor(e, dreh_, V(cam), 'tag'); Mo.idle(h, 0, t.N+2, seed=seed, amount=amount); return h, e
# ================================================================= shots
def s1(t):          # one take: the thought leaves the head, sticks in the door frame, bursts; the scissors hang straight ahead
    global UNSCHAERFE; UNSCHAERFE = .3
    S = wohnung(); w = t.wort('weg'); fest = w-13; ys = lambda f: np.interp(f, [1, w, t.N], [-1.30, .02, 1.72])
    import bpy
    # walk: speed runs out softly at the end, two steps per second
    P = []; y = -2.38; T = []
    for f in range(1, t.N+2):
        v = 1.14*(1+.22*st(w, w+12, f)-.45*st(t.N-14, t.N+4, f)); y += v/30; s = (f-1)/30*1.95; P.append((f, y, .030*abs(math.sin(math.pi*s))-.015, .016*math.sin(math.pi*s)))
    Y = {q[0]: q[1] for q in P}; wk = []
    for f, y, b, l in P:
        x = .60+(TX-.60)*st(-1.2, .4, y)+l; d = st(w+2, t.N, f); g_ = 1-st(4, 34, f); wk.append((f, (x, y, 1.62+b), (x*(1-d)+.70*d+.4*l+.80*g_, y+2.2, 1.56+b*.55-.16*g_)))
    kamera(wk, 25, hand=.2)
    g = wolke(.30); sc, _ = schere(16., .25, 1.15); sc.parent = g; sc.location = (0, -.13, .02); sc.rotation_euler = (0, math.radians(24), 0); kl = [kugel(r, (0, 0, 0), wolkenmat(), sub=4) for r in (.032, .055, .085)]
    for f in range(1, w+1):
        a = st(-6, 16, f); fl = min(Y[f]+.50+.42*a, .80); s_ = .62+.55*a+.42*st(fest-6, fest+3, f); z = 1.50+.13*a+.012*math.sin(f*.21); zi = math.exp(-max(0, f-fest)*.16)*math.sin(max(0, f-fest)*.95) if f > fest else 0
        g.location = (.60+(TX-.60)*st(-1., .3, fl)+.01*math.sin(f*.17)+.13*(1-st(4, 34, f)), fl, z+.02*zi); g.scale = (s_*(1-.09*zi), s_*(1+.18*zi), s_*(1+.10*zi+.10*st(w-4, w, f))); g.rotation_euler = (0, .05*math.sin(f*.19), .06*math.sin(f*.13)); [g.keyframe_insert(q, frame=f) for q in ('location', 'scale', 'rotation_euler')]
        for i, k in enumerate(kl): u = (i+1)/4; p = V(.60, Y[f]+.30, 1.36).lerp(g.location-V(0, .02, .30*s_), u); k.location = p+V(.012*math.sin(f*.3+i), 0, .010*math.sin(f*.25+i*2)); q = st(-4+i*3, 6+i*3, f)*(1-st(fest-2, fest+8, f)*.9); k.scale = (q,)*3; k.keyframe_insert('location', frame=f); k.keyframe_insert('scale', frame=f)
    zeigen(g, [(1, True), (w+1, False)]); [zeigen(k, [(1, True), (w+1, False)]) for k in kl]; platzen(w+1, (TX, .80, 1.62), .42, 190, breit=1.15)
    from common import area; q = area(V(TX, .3, 1.7), V(TX, 1.2, 1.5), .5, 9, (1, .86, .55), 'gedankenlicht'); q.visible_camera = q.visible_glossy = False; key(q.data, 'energy', [(1, 1.5), (w, 1.5), (w+2, 9), (w+9, 0)], 'linear')
def s2(t):
    S = wohnung(); c = (1.06, .98, 1.60); h, e = jonas(t, JK, 0, S, c, 4)
    with Mo.batch(h):
        Mo.set_pose(h, 'steht_frei', 0); Mo.set_pose(h, 'hand_offen', 4, blend=11); Mo.set_pose(h, 'steht_frei', 23, blend=12); Mo.emotion(h, 'leer', 0); Mo.emotion(h, 'gruebelt', 16, blend=7)
        for f, p in ((0, (e.x-.9, .9, 1.35)), (8, (e.x+1.3, 1.1, 1.45)), (19, (e.x+.35, .9, 2.35)), (31, (e.x-.6, .9, 1.55))): Mo.look(h, p, f, head=.45, blend=5)
    gesichtslicht(e, .12, 1) if False else None
    kamera([(1, (1.10, 1.02, 1.60), (e.x-.105, e.y, e.z-.115)), (t.N, (1.11, 1.13, 1.61), (e.x-.09, e.y, e.z-.10))], 41, 5., tuple(e))
RUECK = [(1, (.80, 1.42, 1.60), (1.05, 2.8, 1.55)), (3, (.76, 1.20, 1.60), (2.4, 1.0, 1.50)), (7, (.74, .62, 1.60), (1.3, -1.0, 1.40))]      # whip back through the door
def s3(t):
    global UNSCHAERFE; UNSCHAERFE = .3
    S = wohnung(); c = (1.02, -.30, 1.62); sw = t.wort('Schere'); h, e = jonas(t, JW, -90, S, c, 12); top = PK[2]+.238
    with Mo.batch(h):
        Mo.set_pose(h, 'haende_tisch', 0, table=top+.004); [Mo.set_pose(h, 'haende_tisch', f, blend=6, table=top+.004, lean=q) for f, q in ((14, 5), (24, 0), (33, 6), (45, 0))]; Mo.emotion(h, 'gruebelt', 0); Mo.emotion(h, 'strahlt', sw-2, blend=6); Mo.look(h, (PK[0]+.02, PK[1]+.03, top), 0, head=.6); Mo.look(h, (PK[0]-.02, PK[1]-.10, top), 30, head=.6, blend=5); Mo.look(h, (e.x-.45, e.y+.20, e.z+.22), sw-5, head=.5, blend=5); Mo.look(h, (.75, .75, 1.6), sw+13, blend=6)
    g = wolke(.165); sc, _ = schere(14., .25, .72); sc.parent = g; sc.location = (0, -.075, 0); sc.rotation_euler = (0, math.radians(22), 0); g.rotation_euler.z = math.radians(-80); g.location = (e.x-.08, e.y+.17, e.z+.30); key(g, 'scale', [(1, (0,)*3), (sw-3, (0,)*3), (sw+6, (1,)*3)], 'federnd'); wackeln(g, 'location', .008, 1.2, 4)
    kamera(RUECK+[(13, (.98, -.22, 1.62), (e.x, e.y+.03, e.z-.30)), (sw-8, (1.10, -.32, 1.62), (e.x, e.y+.02, e.z-.28)), (sw+4, (1.16, -.36, 1.60), (e.x, e.y+.05, e.z-.08)), (t.N, (1.24, -.40, 1.60), (e.x, e.y+.05, e.z-.06))], 30)
def s8(t):
    global UNSCHAERFE; UNSCHAERFE = .3
    S = wohnung(); c = (1.02, -.30, 1.62); im, gn = t.wort('Versuch'), t.wort('genau'); h, e = jonas(t, JW, -90, S, c, 9); top = PK[2]+.238
    with Mo.batch(h):
        Mo.set_pose(h, 'haende_tisch', 0, table=top+.004); Mo.set_pose(h, 'achselzucken', gn-4, blend=12); Mo.emotion(h, 'leer', 0); Mo.emotion(h, 'gruebelt', 34, blend=8); Mo.emotion(h, 'verlegen', gn-3, blend=8)
        for f, p in ((0, (PK[0], PK[1], top)), (26, (PK[0]+.02, PK[1]+.12, top)), (44, (e.x-1.0, e.y-.7, e.z+.30)), (im+4, (PK[0], PK[1], top)), (gn-2, (1.22, -.38, 1.60))): Mo.look(h, p, f, head=.55, blend=5)
    kamera(RUECK+[(13, (1.0, -.24, 1.63), (e.x, e.y+.02, e.z-.30)), (im, (1.08, -.32, 1.62), (e.x, e.y+.01, e.z-.24)), (t.N, (1.30, -.40, 1.61), (e.x, e.y, e.z-.09))], 31)
# ----------------------------------------------------------------- the day as a strip of film, cut by the very scissors he forgot
def stehbild(name, von, nach, lens=26, **kw):
    """still of the flat for the film strip"""
    import bpy; p = f'{ZW}/{name}.png'
    if os.path.exists(p): return p
    kern.reset(); wohnung(**kw); c = kamera([(1, von, nach)], lens, hand=0); kern.einstellen(1, 24); r = bpy.context.scene.render; r.resolution_x, r.resolution_y = 640, 480; bpy.context.scene.camera.data.sensor_fit = 'HORIZONTAL'; r.filepath = p; bpy.ops.render.render(write_still=True); kern.reset(); return p
def vorrat():
    A = [stehbild('w_sofa', (.6, -2.9, 1.5), (-1.5, .3, .9)), stehbild('w_paket', (.75, -1.9, 1.5), (1.95, -.5, .85)), stehbild('w_tuer', (.62, -1.5, 1.55), (.74, 1.5, 1.35), 24), stehbild('k_herd', (.9, 1.5, 1.6), (1.15, 3.8, 1.25), 22), stehbild('k_fenster', (.9, 1.7, 1.6), (2.3, 3.8, 1.3), 24), stehbild('k_kuehl', (1.35, 3.1, 1.5), (1.6, 1.0, 1.05), 24)]; return A
def streifen_tex(teil):
    """film strip texture: dark band, perforation as alpha, three pictures"""
    import cv2; p = f'{ZW}/streifen_{teil}.png'; A = vorrat()[:3] if teil == 'a' else vorrat()[3:]
    fw, fh, r = 640, 480, 100; im = np.zeros((fh+2*r, 3*(fw+40), 4), 'u1'); im[:] = (26, 34, 52, 255)
    for i, q in enumerate(A): z = cv2.imread(q); im[r:r+fh, 20+i*(fw+40):20+i*(fw+40)+fw, :3] = z
    for x in range(12, im.shape[1], 85):
        for y in (24, fh+r+24): cv2.rectangle(im, (x+8, y), (x+44, y+52), (0, 0, 0, 0), -1); cv2.rectangle(im, (x+2, y+6), (x+50, y+46), (0, 0, 0, 0), -1); [cv2.circle(im, (x+8+a*36, y+6+b*40), 6, (0, 0, 0, 0), -1) for a in (0, 1) for b in (0, 1)]
    cv2.imwrite(p, im); return p
def filmmat(teil):
    import bpy; m = mat('film_'+teil, '#ffffff', .22, lack=.7); nt = m.node_tree; q = next(z for z in nt.nodes if z.type == 'BSDF_PRINCIPLED'); t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(streifen_tex(teil)); uv = nt.nodes.new('ShaderNodeUVMap'); nt.links.new(uv.outputs[0], t.inputs[0]); nt.links.new(t.outputs[0], q.inputs['Base Color']); nt.links.new(t.outputs['Alpha'], q.inputs['Alpha']); nt.links.new(t.outputs[0], q.inputs['Emission Color']); q.inputs['Emission Strength'].default_value = .55; return m
def streifen(teil, L, B, roll):
    """half of the strip, cut end at x = 0, runs to -x (a) or +x (b); shape key 'rolle' curls the cut end up"""
    n, k = 160, 6; s = -1 if teil == 'a' else 1; P = []; Q = []; F = []; UV = []
    for i in range(n+1):
        u = i/n*L; w = .012*math.sin(u*9)
        R0 = roll; cu = min(1, max(0, (R0*5.2-u)/(R0*5.2)))                          # curled part: first R0*5.2 of the length
        for j in range(k+1): z = (j/k-.5)*B; P.append((s*u, w, z)); UV.append((1-u/L if teil == 'a' else u/L, j/k))
    a = 0.; x, y = L, 0.; pos = [(0, 0)]*(n+1); du = L/n; pos[n] = (L, .012*math.sin(L*9))
    for i in range(n-1, -1, -1):
        u = i*du; g = max(0, 1-u/.62); a += du*g*12.5; r = pos[i+1]; pos[i] = (r[0]-math.cos(a)*du, r[1]-math.sin(a)*du)
    for i in range(n+1):
        for j in range(k+1): z = (j/k-.5)*B; Q.append((s*pos[i][0], pos[i][1], z))
    for i in range(n):
        for j in range(k): q = i*(k+1)+j; F.append((q, q+k+1, q+k+2, q+1) if s > 0 else (q, q+1, q+k+2, q+k+1))
    o = kern._mesh('streifen_'+teil, P, F, filmmat(teil)); me = o.data; uv = me.uv_layers.new(name='uv')
    for l in me.loops: uv.data[l.index].uv = UV[l.vertex_index]
    o.shape_key_add(name='flach'); r = o.shape_key_add(name='rolle')
    for i, q in enumerate(Q): r.data[i].co = q
    return o
def kopfteil():
    import importlib.util; f = kern.HIER+'/hirnfrost/film.py'; sp = importlib.util.spec_from_file_location('hf_film', f); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m
def s4(t):
    vorrat(); streifen_tex('a'); streifen_tex('b'); import bpy
    HF = kopfteil(); studio(s=1.7, mitte=(.65, 0, 0), key=.95); K_ = HF.kopfschnitt(); sn, sz = t.wort('schneidet'), t.wort('Szenen'); B = .74; z0 = .47; y0 = -.62
    a, b = streifen('a', 3.6, B, .17), streifen('b', 3.6, B, .17); X0 = .62                              # cut place in front of the brain
    for o, s in ((a, -1), (b, 1)):
        lauf = 1.15; key(o, 'location', [(1, (X0+lauf, y0, z0)), (sn-6, (X0, y0, z0))], 'linear'); key(o, 'location', [(sn+5, (X0, y0, z0)), (sn+22, (X0-s*.10, y0-.03, z0)), (t.N, (X0-s*.07, y0-.05, z0-.02))]) ; r = o.data.shape_keys.key_blocks['rolle']; key(r, 'value', [(1, 0.), (sn+5, 0.), (sn+17, .82), (sn+27, .56), (sn+39, .72), (sn+54, .60), (t.N, .74)])
        key(o, 'rotation_euler', [(1, (0, 0, 0)), (sn+5, (0, 0, 0)), (sn+20, (0, s*.07, 0)), (t.N, (0, s*.10, 0))])
    g, H = schere(0., 0., 5.4); g.rotation_euler = (0, 0, 0); g.rotation_euler = (math.pi, 0, 0)
    for i, h in enumerate(H): s = -1 if i == 0 else 1; key(h, 'rotation_euler', [(1, (0, math.radians(21)*s, 0)), (sn-3, (0, math.radians(23)*s, 0)), (sn+4, (0, 0, 0)), (sn+16, (0, 0, 0)), (sn+26, (0, math.radians(10)*s, 0))])
    key(g, 'location', [(1, (X0, y0-.02, -1.75)), (sn-24, (X0, y0-.02, -1.75)), (sn-4, (X0, y0-.02, -.02)), (sn+4, (X0, y0-.02, .10)), (sn+12, (X0, y0-.02, .06)), (sn+32, (X0, y0-.25, -1.9))])
    kamera([(1, (-.9, -5.6, .55), (.45, 0, .02)), (34, (.1, -4.6, .60), (.60, -.2, .16)), (sn-8, (.45, -3.9, .62), (.62, -.4, .20)), (sn+22, (.62, -4.5, .60), (.62, -.4, .24)), (t.N, (.80, -4.9, .62), (.62, -.4, .22))], 52)
# ----------------------------------------------------------------- the flat as an open doll's house
def s5(t):
    import bpy; from common import area; S = wohnung(); col = S['col']; O = bpy.data.objects; ne, sch, alt = t.wort('neue'), t.wort('Schere'), t.wort('liegt')
    for o in list(O):
        if o.name.startswith(('wand_rechts', 'tuer.', 'diele', 'bilder_wand', 'bilder_rechts', 'i_decor.vase-brass', 'aussen', 'decke')) or o.name == 'tuer' or o.name.startswith('i_plant.table.00') and o.location.x > 2: O.remove(o)
    ka = mat('schnittkante', '#fbf4e6', .55, relief=.05); [box(g, l, ka, .008) for g, l in (((7.3, 7.9, .16), (.05, .2, -.085)), ((.05, TY1-TY0+.03, 2.74), (3.505, (TY0+TY1)/2, 1.37)), ((3.44, TY1-TY0+.03, .05), (1.79, (TY0+TY1)/2, 2.735)), ((7., .36, .05), (0, 4.06, 2.735)), ((.36, 7.9, .05), (-3.66, .2, 2.735)))]
    [zyl(.10, .22, (x, y, -.27), M('holz'), n=32) for x in (3.2, -3.2) for y in (-3.2, .8, 3.8)]
    wohn = [O[n] for n in ('fenster0', 'fenster1', 'fenster2', 'sonne', 'aufheller', 'dielenlicht') if n in O]; kue = [O[n] for n in ('fenster_kueche', 'kuechenlicht', 'morgensonne', 'kuehllicht') if n in O]
    zus = area(V(2.6, -.9, 2.9), V(1.8, -.6, .8), 1.6, 60, (1, .82, .60), 'wohnlampe'); zk = area(V(2.9, 2.3, 2.9), V(1.8, 2.3, .8), 1.6, 34, (1, .93, .82), 'kuechenlampe'); zus.visible_camera = zk.visible_camera = False
    for L_, an, aus in ((wohn+[zus], [(1, 1), (ne+1, 1), (ne+4, .035), (t.N, .035)], 0), (kue+[zk], [(1, .03), (ne-1, .03), (ne+2, 1), (t.N, 1)], 0)):
        for l in L_: e0 = l.data.energy; key(l.data, 'energy', [(f, e0*v) for f, v in an], 'linear')
    g, _ = schere(16., .55, 1.7); g.rotation_euler = (0, math.radians(20), math.pi/2); w = wolke(.33); g.parent = w; g.rotation_euler = (0, math.radians(20), 0); g.location = (0, -.15, .0); w.rotation_euler.z = math.pi/2; w.location = (PK[0], PK[1], 1.42); key(w, 'scale', [(1, (.85,)*3), (sch-2, (.85,)*3), (sch+7, (1.12,)*3), (t.N, (1.05,)*3)]); wackeln(w, 'location', .012, .8, 2)
    lp = bpy.data.lights.new('denklicht', 'POINT'); lp.color = (1, .72, .35); lp.shadow_soft_size = .15; lo = O.new('denklicht', lp); bpy.context.scene.collection.objects.link(lo); lo.location = (PK[0]+.3, PK[1], 1.36); key(lp, 'energy', [(1, 1.), (ne+2, 5.), (sch, 9.), (t.N, 9.)])
    ex = bpy.context.scene.view_settings.exposure; studio(oben='#3a9fe0', unten='#a9e0fa', key=0.001, kante=0.001, fuell=.22, s=3.)
    kamera([(1, (9.4, -1.1, 4.5), (2.0, -.55, 1.05)), (ne-6, (9.3, .1, 4.4), (2.0, .55, 1.05)), (ne+16, (9.3, 2.3, 4.2), (2.0, 2.25, 1.10)), (sch-8, (9.2, 2.1, 4.1), (2.0, 1.95, 1.10)), (alt+4, (8.6, -.1, 3.9), (2.0, -.12, 1.10)), (t.N, (8.3, -.5, 3.7), (2.0, -.42, 1.12), 82)], 70)
# ----------------------------------------------------------------- the experiment as a wooden game on the living room table (cm, scaled)
def s6(t):
    import bpy; S = wohnung(paket=False); O = bpy.data.objects; tu = t.wort('Tür'); f0, f1 = 6, 126; n = 7; GF = 1.6
    [O.remove(o) for o in list(O) if o.name.startswith('tasse_tisch')]
    hell = mat('brettholz', '#e3bd84', .42, lack=.25, relief=.10, korn=.9, fleck=.08); weg_ = mat('wegfeld', '#f5e6c8', .45, lack=.2, relief=.08, korn=1.2, fleck=.2); wd = mat('wandholz', '#5f9c92', .4, lack=.35, relief=.06, korn=1.5); ra = mat('rahmenholz', '#fbf6ea', .4, lack=.3); kh = mat('kistenholz', '#c98f4e', .5, relief=.15, korn=2, fleck=.3)
    A = [box((54, 82, 1.6), (0, 0, .8), hell, .35)]; X = 12.8; Y0, Y1 = -31., 31.; sch = (Y1-Y0)/n
    for s in (-1, 1):
        for i in range(n+1): A.append(box((8.6, sch*.86, .22), (s*X, Y0+i*sch, 1.68), weg_, .10))
    H = 5.; Z = 1.6
    for g, l in (((54, 1.3, H), (0, 40.3, 0)), ((1.3, 82, H), (-26.3, 0, 0)), ((1.3, 82, H), (26.3, 0, 0)), ((1.3, 80, H), (0, 0, 0))): A.append(box(g, (l[0], l[1], Z+H/2), wd, .3))
    for x0, x1 in ((.6, X-6.2), (X+6.2, 25.7)): A.append(box((x1-x0, 1.4, 18.5), ((x0+x1)/2, 0, Z+9.25), wd, .3))
    A += [box((1.2, 2.2, 20.), (X+s*6.2, 0, Z+10.), ra, .25) for s in (-1, 1)]+[box((13.8, 2.2, 1.4), (X, 0, Z+20.4), ra, .25)]
    F = []
    for s, c in ((-1, '#e8a32c'), (1, '#e8a32c')):
        m = mat('figur'+c, c, .3, lack=.6, relief=.03, korn=2); k = [dreh([(0, 0), (2.3, 0), (2.45, .25), (2.4, .7), (1.7, 1.3), (1.15, 2.4), (.95, 3.7), (1.0, 4.1), (0, 4.1)], m, 64), kugel(1.35, (0, 0, 4.9), m, sub=5)]
        k += [box((4.4, 4.4, .3), (0, 0, 6.35), kh, .06)]+[box((4.4, .32, 1.9), (0, q*2.05, 7.4), kh, .08) for q in (-1, 1)]+[box((.32, 4.4, 1.9), (q*2.05, 0, 7.4), kh, .08) for q in (-1, 1)]
        sm = mat('scherengriff_f'+str(s), '#e0211b', .28, lack=.6, leucht=.3); ss = mat('scherenstahl_f'+str(s), '#e3e8ec', .22, metall=.7); g, H_ = schere(20., 0., 34.)
        for o in g.children_recursive:
            if o.type in ('MESH', 'CURVE'):
                q = [z.name for z in o.data.materials]; o.data.materials.clear(); o.data.materials.append(sm if any('griff' in z for z in q) else ss)
        g.rotation_euler = (math.radians(-24), math.radians(8), 0); g.location = (0, -.3, 9.0); G = gruppe(k, name='figur'); g.parent = G; F.append(G); G.rotation_euler.z = 0
        for f in range(1, t.N+2):                                                           # hops: same distance, same time for both
            u = min(n, max(0, (f-f0)/(f1-f0)*n)); i = int(min(n-1e-6, u)); v = u-i; w = min(1, max(0, (v-.18)/.64)); h = 4*w*(1-w)*2.1; sq = .10*math.exp(-((v-.06)/.07)**2)+.08*math.exp(-((v-.97)/.05)**2) if 0 < u < n else 0
            G.location = (s*X, Y0+(i+w)*sch, Z+.2+h); G.scale = (GF*(1+sq*.6), GF*(1+sq*.6), GF*(1-sq)); G.rotation_euler.x = -.10*math.sin(w*2*math.pi); [G.keyframe_insert(q, frame=f) for q in ('location', 'scale', 'rotation_euler')]
        if s > 0:
            for m_ in (sm, ss):
                q = next(z for z in m_.node_tree.nodes if z.type == 'BSDF_PRINCIPLED').inputs['Alpha']
                for f, a in ((1, 1.), (tu+3, 1.), (tu+24, .0), (t.N, .0)): q.default_value = a; q.keyframe_insert('default_value', frame=f)
            zeigen(g, [(1, True), (tu+25, False)])
    G = gruppe(A, name='spiel'); [setattr(q, 'parent', G) for q in F]; G.scale = (.01,)*3; G.location = (1.75, -.42, .752); C_ = lambda x, y, z: (1.75+x, -.42+y, .752+z)
    from common import area; q = area(V(C_(-.7, -.1, .9)), V(C_(0, 0, 0)), .45, 9, (1, .90, .76), 'spiellicht'); q.visible_camera = False
    kamera([(1, C_(-.10, -.98, .62), C_(0, -.17, .0)), (tu, C_(.0, -.78, .66), C_(.0, -.01, .02)), (t.N, C_(.05, -.40, .62), C_(.01, .27, .03))], 38, 8.)
# ----------------------------------------------------------------- too many thoughts
def sinnding(art):
    """small things that Jonas also has in his head, about 10 cm, face to -Y"""
    if art == 'handy': k = [box((.052, .007, .104), (0, 0, 0), mat('handy', '#22262e', .25, lack=.8), .003), box((.046, .001, .096), (0, -.0038, 0), mat('schirm', '#63c7ff', .2, leucht=.8), .0004), box((.022, .0012, .022), (0, -.0045, .012), mat('schirm2', '#ffffff', leucht=1.), .0005)]
    elif art == 'schluessel':
        me = mat('schluessel', '#e0ad3f', .22, metall=1.); a = np.linspace(0, 2*math.pi, 12, endpoint=False); k = [schlauch([(.019*math.cos(q), 0, .034+.019*math.sin(q)) for q in a], .0055, me, zyklisch=True), box((.009, .006, .075), (0, 0, -.022), me, .002), box((.018, .005, .010), (.010, 0, -.052), me, .0015), box((.014, .005, .008), (.009, 0, -.036), me, .0015)]
    elif art == 'waesche':
        k = [platte([(-.024, .05), (.018, .05), (.018, -.010), (.046, -.030), (.052, -.046), (.040, -.056), (.010, -.052), (-.020, -.034), (-.024, -.010)], .014, mat('socke', '#3b7fd0', .9, relief=.5, korn=500), 'socke', .005)]+[box((.045, .0155, .008), (-.003, 0, z), mat('sockenstreif', '#ffffff', .9), .003) for z in (.042, .026)]
    else: k = [box((.110, .004, .074), (0, 0, 0), mat('brief', '#efd596', .7), .0015), platte([(-.054, .036), (0, -.008), (.054, .036)], .0015, mat('lasche', '#dcbc74', .7), 'lasche', .0004), kugel(.0085, (0, -.003, -.006), mat('siegel', '#c62d28', .4), (1, .4, 1), 4)]; k[1].location.y = -.003
    return gruppe(k, name=art)
def s7(t):
    S = wohnung(); c = (.80, 2.02, 1.66); vo = t.wort('voll'); h, e = jonas(t, (TX, .80), 180, S, c, 11); import bpy
    with Mo.batch(h):
        Mo.set_pose(h, 'steht', 0); Mo.set_pose(h, 'achselzucken', vo+2, blend=9); Mo.emotion(h, 'gruebelt', 0); Mo.emotion(h, 'besorgt', t.wort('passiert'), blend=8); Mo.emotion(h, 'geschockt', vo, strength=.8, blend=5)
        for f, x, z in ((0, .3, .28), (16, -.30, .32), (34, .25, .20), (50, 0, .36), (66, -.32, .26), (84, .28, .30), (vo+3, .26, .05), (vo+10, .30, -.45)): Mo.look(h, (e.x-x, e.y+.6, e.z+z), f, head=.45, blend=5)
    D = [('handy', -.215, .17, .02, .094), ('schluessel', .215, .13, .05, .090), ('waesche', -.12, .335, .06, .094), ('brief', .125, .325, .0, .100), ('handy', .255, .345, -.04, .066), ('brief', -.27, .335, .04, .066), ('schluessel', -.225, -.01, .02, .060), ('waesche', .235, -.045, .03, .060)]      # image side, height over the eyes, depth, radius
    for i, (a, x, z, y, r) in enumerate(D):
        g = wolke(r, name='g%d' % i); s = sinnding(a); s.parent = g; s.location = (0, -r*.5, 0); s.scale = (r/.105,)*3; s.rotation_euler = (0, [.2, .5, -.15, -.2, .3, .15, -.4, .2][i], 0); g.rotation_euler.z = math.pi; f0 = -8+i*9 if i < 4 else 4+i*10
        p = V(e.x-x, e.y+.12+y, e.z+z); m_ = V(e.x, e.y+.12, e.z+.24); q = p.lerp(m_, .20 if i < 4 else .30); up = V(0, 0, .10)
        key(g, 'scale', [(1, (1,)*3 if f0+8 <= 1 else (0,)*3)]+([(f0, (0,)*3), (f0+9, (1,)*3)] if f0+8 > 1 else [])+[(vo-6, (1.02,)*3), (vo+3, (1.26,)*3), (vo+9, (1.17,)*3), (t.N, (1.2,)*3)]); key(g, 'location', [(1, p-up*.4), (vo-6, p+up*.2), (vo+3, q), (t.N, q+V(0, 0, .012))]); wackeln(g, 'location', .006, 1.6, i); wackeln(g, 'rotation_euler', .05, 1.2, i+9)
    # the scissors sit in the middle and are pressed out in front, then fall freely
    g = wolke(.085, name='gs'); s, _ = schere(14., .25, .62); s0 = V(e.x-.01, e.y+.19, e.z+.235); lo = V(e.x-.080, e.y+.36, e.z+.15); fa = vo+5
    key(g, 'location', [(1, s0), (vo-4, s0+V(0, 0, .02)), (fa, lo)], 'weich'); g.rotation_euler.z = math.pi; key(g, 'scale', [(1, (1.1,)*3), (vo-4, (1.1,)*3), (fa, (.72, .72, .80))]); zeigen(g, [(1, True), (fa, False)]); platzen(fa, tuple(lo), .075, 40, 5)
    s.rotation_euler = (0, 0, math.pi)
    for f in range(1, t.N+2):
        if f <= fa: u = st(vo-4, fa, f); s.location = (s0+V(0, 0, .02*st(1, vo-4, f))).lerp(lo, u)+V(0, .045, 0); s.rotation_euler = (0, .35+.5*u, math.pi)
        else: T = (f-fa)/30; s.location = lo+V(-.02*T, .045+.10*T, .25*T-4.905*T*T); s.rotation_euler = (1.2*T, .85+6.5*T, math.pi)
        s.keyframe_insert('location', frame=f); s.keyframe_insert('rotation_euler', frame=f)
    vorn = [(kugel(r, p, wolkenmat(), sub=5), k_) for k_, (r, p) in enumerate(((.055, (.98, 1.62, 1.50)), (.035, (.60, 1.60, 1.84)), (.028, (.955, 1.66, 1.90))))]
    for q, k_ in vorn: key(q, 'location', [(1, tuple(q.location)), (t.N, tuple(q.location+V(0, 0, .10)))], 'linear'); wackeln(q, 'location', .008, 1., k_)
    kamera([(1, c, (e.x+.0, e.y, e.z+.05)), (vo-8, (.78, 1.90, 1.68), (e.x, e.y, e.z+.06)), (t.N, (.76, 1.86, 1.66), (e.x, e.y, e.z+.03))], 32, 4., (e.x, e.y+.10, e.z+.05))
# ----------------------------------------------------------------- the fridge
GRIFF = (FX-.245, TY1+.57+.128, 1.17)
def s9(t):
    import bpy, props_hand as ph; S = wohnung(); vor = set(bpy.data.objects); ma = t.wort('machen'); bx, by, bz = GRIFF
    h = ph.hand({}, (bx-.050, by+.088, bz-.006), (.20, -.97, .10), (.97, .20, .0), side='R', curl={1: (0, 26, 30, 20), 2: (0, 62, 74, 40), 3: (0, 64, 76, 42), 4: (0, 66, 78, 42), 5: (0, 68, 78, 42)}, who='mann', sleeve='#9dbbe0', arm=.34, wander=False); print('GRIFF', ph.greifen(h, bpy.data.objects['griffstange']))
    H = gruppe([o for o in bpy.data.objects if o not in vor and o.parent is None], name='handgruppe'); K_ = S['kuehl']; bpy.context.view_layer.update(); H.parent = K_; H.matrix_parent_inverse = K_.matrix_world.inverted()
    key(K_, 'rotation_euler', [(1, (0, 0, 0)), (ma-1, (0, 0, 0)), (t.N+10, (0, 0, -math.radians(24)))], 'rein')
    P = []
    for f in range(1, t.N+2): u = st(-12, 40, f); s = (f-1)/30*1.8; d = 1-st(20, 42, f); P.append((f, (1.46+.012*math.sin(math.pi*s)*d, 2.66-.30*u, 1.62+.020*abs(math.sin(math.pi*s))*d), (1.485, 1.40, 1.36-.03*u)))
    kamera(P, 29, hand=.3)
def kaese(biss):
    m = mat('kaese', '#ffc638', .38, sss=.12, sss_farbe=(1, .6, .2), sss_r=.01, lack=.25, relief=.06, korn=90); o = kern._mesh('kaese', [(-.012, -.034, -.052), (.012, -.034, -.052), (.012, .034, -.056), (-.012, .034, -.056), (-.012, -.036, .016), (.012, -.036, .016), (.012, .036, .030), (-.012, .036, .030)], [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], m, False); fase(o, .002)
    w = [kugel(r, p, m, sub=4) for r, p in ((.0068, (.012, -.012, .004)), (.0050, (.012, .012, -.012)), (.0060, (-.012, .004, .008)), (.0060, (.012, -.004, -.036)), (.0045, (.012, .020, .012)))]
    if biss: w += [kugel(.0115, (0, -.036+q, .024+k), m, (1.4, 1, 1), 4) for q, k in ((0, 0), (.012, .004), (.022, .010), (0, -.012))]
    bohren(o, *w); o = mesh(o); [__import__('bpy').data.objects.remove(q) for q in w]; o['prop'] = 'klein'; o.name = 'kaese'; return o
_poses.GRIPS['klein'] = dict(_poses.GRIPS['klein'], curl=(34, 60, 68, 72))
_poses.EMO['kaut'] = _poses._e(puller=.75, cp=.42, slit=.25, up=.30, ur=.12, pa=.05, _keep=.2); _poses.EMO['biss_auf'] = _poses._e(op=.50, pa=.25, up=.40, inn=.15, wide=.2, _keep=0, _brow=.1, _blink=.3); _poses.EMO['biss_zu'] = _poses._e(op=.10, pu=.15, slit=.3, inn=.1, _keep=0, _blink=.3)
for n in ('kaut', 'biss_auf', 'biss_zu'): _poses.EMO_BODY[n] = _poses.EMO_BODY.get('freundlich', (0,)*12)
def s10(t):         # out of the fridge: the light falls on him, he eats cheese; the focus goes to the scissors behind him
    import bpy; from common import area; S = wohnung(); kk, un, iss, kae = t.wort('Kühlschrank'), t.wort('und'), t.wort('isst'), t.wort('Käse'); c = (1.605, 1.01, 1.56); h, e = jonas(t, (1.64, 2.12), 0, S, c, 5); gesicht_plus(); K_ = S['kuehl']
    key(K_, 'rotation_euler', [(1, (0, 0, -math.radians(20))), (kk, (0, 0, -math.radians(112))), (kk+9, (0, 0, -math.radians(108))), (t.N, (0, 0, -math.radians(109)))], 'raus')
    ganz, an = kaese(False), kaese(True); arm = lambda at: dict(space='head', at=at, dir=(-.52, -.62, .58), palm=(-.70, .55, .25), pole=(.70, .10, -1), **{k: v for k, v in _poses.GRIPS['klein'].items() if k in ('curl', 'thumb', 'thumb_in', 'joints', 'spread')})
    tief = dict(space='sh', at=(.02, -.34, -.33), dir=(-.10, -.95, -.25), palm=(-.5, .1, -.8), pole=(.5, .6, -1), **{k: v for k, v in _poses.GRIPS['klein'].items() if k in ('curl', 'thumb', 'thumb_in', 'joints', 'spread')}); at = np.array([.045, -.185, -.150]); biss = iss+3
    h.extra = {'mouth-open': [(biss+9, 0.)]+[(biss+12+i*4, .13 if i % 2 == 0 else .0) for i in range(14)]}
    [Mo.attach(h, q, 'R', 'klein', fingers=os.environ.get('KG', 'neu')) for q in (ganz, an)]; [z['fi'].__setitem__(slice(18, 24), 0.) for z in Mo._mo(h).att if z['fi'] is not None]; Mo._changed(h); sc = bpy.context.scene
    for _ in range(4):                                                                       # the corner of the cheese really reaches the lips
        Mo.clear(h, 'pose'); Mo.set_pose(h, 'steht', 0, arm_R=arm(at)); sc.frame_set(2); bpy.context.view_layer.update(); r = h.rig; m = r.matrix_world @ ((r.pose.bones['oris05'].tail+r.pose.bones['oris01'].tail)/2)+V(0, -.008, 0); d = m-ganz.matrix_world @ V(0, -.030, .018); print('MUND Fehler mm', [round(q*1000) for q in d]); at = at+np.array([-d.x, d.y, d.z])*.9
    Mo.clear(h, 'pose'); MUND = arm(at); AB = arm(at+[.05, -.055, -.115])
    with Mo.batch(h):
        Mo.set_pose(h, 'steht', 0, arm_R=tief); Mo.set_pose(h, 'steht', un-15, blend=12, arm_R=AB); Mo.set_pose(h, 'steht', iss-9, blend=8, arm_R=MUND); Mo.set_pose(h, 'steht', biss+5, blend=12, arm_R=AB)
        Mo.emotion(h, 'leer', 0); Mo.emotion(h, 'schmunzelt', kk-2, blend=7); Mo.emotion(h, 'biss_auf', iss-4, blend=5); Mo.emotion(h, 'biss_zu', biss, blend=3); Mo.emotion(h, 'kaut', biss+6, blend=6)
        for f, p in ((0, (1.55, 1.30, 1.50)), (9, (1.72, 1.25, 1.32)), (kk-2, (1.50, 1.30, 1.12)), (un-2, (e.x-.05, e.y-.3, e.z-.26)), (biss+7, (1.75, 1.0, 1.62)), (kae+8, (1.42, 1.0, 1.72)), (kae+22, (1.60, 1.1, 1.56))): Mo.look(h, p, f, head=.45, blend=5)
    zeigen(ganz, [(1, True), (biss+2, False)]); zeigen(an, [(1, False), (biss+2, True)])
    l = bpy.data.objects['kuehllicht']; key(l.data, 'energy', [(1, .9), (t.N, .9)]); q = area(V(1.60, 1.30, 1.80), V(e), .45, 7, (.86, .94, 1), 'kaltlicht'); q.visible_camera = q.visible_glossy = False; key(q.data, 'energy', [(1, 1.5), (kk-4, 7.)])
    ziel = lambda a, z: (1.605+a, e.y, z); cm_ = kamera([(1, c, ziel(-.02, e.z-.13)), (un, c, ziel(-.045, e.z-.13)), (kae-4, (1.605, 1.03, 1.56), ziel(-.09, e.z-.125)), (kae+12, (1.61, 1.06, 1.56), ziel(-.17, e.z-.115)), (t.N, (1.62, 1.10, 1.56), ziel(-.20, e.z-.11))], 33, 4., tuple(e), hand=.3)
    d = cm_.data; key(d, 'lens', [(1, 34), (un, 38), (kae, 39), (kae+14, 45), (t.N, 47)]); key(d.dof.focus_object, 'location', [(1, (e.x, e.y-.03, e.z)), (kae-1, (e.x, e.y-.03, e.z)), (kae+11, (SX, SY-.05, SZ-.1)), (t.N, (SX, SY-.05, SZ-.1))])
