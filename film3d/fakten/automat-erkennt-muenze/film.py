"""Warum Reiben der Münze nichts bringt: a coin validator opened. Models in modelle.py (1 = 1 cm); scenes with Emil are in metres."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kern import *
from modelle import *
import kern, bpy, math, random
from mathutils import Vector, Euler
W50 = .405                                          # visible width / distance at lens 50
def kam(wege, lens=50, **k):
    """wege = [(frame, target, azimuth deg (0 = front, negative = from the left), elevation deg, visible width)]"""
    P = []
    for f, z, az, el, b in wege: d = b/(W50*50/lens); a, e = math.radians(az), math.radians(el); P.append((f, (z[0]+d*math.sin(a)*math.cos(e), z[1]-d*math.cos(a)*math.cos(e), z[2]+d*math.sin(e)), tuple(z)))
    return kamera(P, lens, **k)
def sprung(cam, f, N, K0, K1, lens=50):             # hard cut inside the shot at frame f
    z = cam.constraints[0].target
    for o, was, v0, v1 in ((cam, 'location', K0[0], K1[0]), (z, 'location', K0[1], K1[1]), (cam.data, 'lens', lens, lens)):
        setattr(o, was, v0); o.keyframe_insert(was, frame=f); setattr(o, was, v1); o.keyframe_insert(was, frame=N)
        for c in kurven(o):
            if c.data_path == was:
                for q in c.keyframe_points: q.interpolation = 'CONSTANT' if abs(q.co.x-(f-1)) < .5 else 'SINE'
def zeigen(obs, f0, f1=None):                       # visible only from f0 to f1
    for o in obs:
        for q in [o]+list(o.children_recursive):
            for f, v in ((1, f0 > 1), (f0, False))+(((f1, True),) if f1 else ()): q.hide_render = v; q.keyframe_insert('hide_render', frame=f)
def wachsen(g, f, d=7, art='federnd'): key(g, 'scale', [(1, (.001,)*3), (f, (.001,)*3), (f+d, (1, 1, 1))], art)
def pulsieren(O, N, seed=1):                        # field lines breathe
    for i, o in enumerate(O):
        for f in range(1, N+3, 3): s = 1+.030*math.sin(f*.42+i*1.9); o.scale = (s, 1+.03*math.sin(f*.33+i), s); o.keyframe_insert('scale', frame=f)
def dunkel(m, f0, f1, u=.24):                      # metal turns dark and glassy so that the currents inside stand out
    nt = m.node_tree; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); i = p.inputs['Base Color']; x = nt.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MIX'; x.inputs[6].default_value = i.default_value; x.inputs[7].default_value = (.035, .07, .15, 1)
    if i.links: nt.links.new(i.links[0].from_socket, x.inputs[6])
    nt.links.new(x.outputs[2], i)
    for f, v in ((f0, 0), (f1, 1-u)): x.inputs[0].default_value = v; x.inputs[0].keyframe_insert('default_value', frame=f)
def lampe(loc, name, r=.28):
    """status lamp in a steel ring, off = grey; returns material"""
    m = mat(name, '#5b6470', .25, lack=.6); kugel(r, loc, m, (1, .6, 1)); dreh([(r, -.05), (r+.10, -.05), (r+.10, .10), (r, .10)], 'stahl', 64, 'fassung', (loc[0], loc[1]+.05, loc[2]), 'y'); return m
def schalten(m, f, farbe):
    key_mat(m, 'Emission Color', [(1, (*rgb(farbe), 1))]); key_mat(m, 'Emission Strength', [(1, 0), (f-1, 0), (f+2, 1.5), (f+7, .7)]); key_mat(m, 'Base Color', [(f-1, (*rgb('#5b6470'), 1)), (f+1, (*rgb(farbe), 1))])
S_ = 5.
# ================================================================= inside
def s3(t):          # the coin comes through the slot and rolls down the rail
    N = t.N; studio(s=S_, mitte=(-4, 0, 1)); pruefer(); tuer(); m = muenze(); W = weg(); r = t.wort('rollt'); T = lambda x: zeitpunkt(W, 'x', x)
    P = fahre(m, W, [(1, T(-8.3)), (r, T(-7.3)), (t.wort('Rampe'), T(-5.0)), (N, T(-2.9))], N)
    kam([(1, (-7.4, -.3, 2.0), -34, 10, 6.6), (N//2, (-5.6, -.3, 1.7), -24, 9, 6.2), (N, (-3.4, -.3, 1.3), -16, 8, 6.2)])
def s4(t):          # both coils light up, the field spans the way, the coin rolls into it and pushes the lines aside
    N = t.N; studio(s=S_, mitte=(-2, 0, 1)); sp, mf, vb = t.wort('Spulen'), t.wort('Magnetfeld'), t.wort('vorbei'); g = glut('glutA'); pruefer(ga=g); tuer(); m = muenze(); W = weg(); T = lambda x: zeitpunkt(W, 'x', x)
    key_mat(g, 'Emission Strength', [(1, 0), (sp-1, 0), (sp+5, 1.3), (sp+14, .45), (N, .6)])
    F, O = feld((SA, -.24, zm(SA)), 9, ((1.5, 1.05), (2.5, 1.6))); wachsen(F, mf-3, 8); pulsieren(O, N); fahre(m, W, [(1, T(-4.9)), (sp, T(-4.6)), (mf, T(-3.7)), (vb, T(SA-.2)), (N, T(-.4))], N); biege(O, [(1, 0), (mf+4, 0), (vb-2, 1), (vb+4, 1), (N, .15)])
    kam([(1, (-3.3, -.4, 1.5), -26, 9, 7.6), (sp+8, (-2.6, -.4, 1.5), -40, 12, 5.6), (mf, (-2.4, -.4, 1.6), -50, 13, 6.2), (N, (-2.0, -.4, 1.5), -36, 10, 6.4)])
def s5(t):          # macro: the field reaches into the metal, little currents start to circle
    N = t.N; studio(s=1.9, mitte=(0, 0, 0), key=.8); lo, mu, st = t.wort('löst'), t.wort('Münze'), t.wort('Ströme'); m = muenze(); W = kern.box((8, .3, 12), (0, 1.35, 0), MM('wand'), .05); g = glut('glut5'); key_mat(g, 'Emission Strength', [(1, .5), (N, .9)]); spule((0, .55, 0), 1.45, .6, False, m=g)
    F, O = feld((0, .1, 0), 7, ((1.5, 1.25), (2.7, 2.0)), .022, r0=.34); pulsieren(O, N); key(F, 'scale', [(1, (.8, .55, .8)), (lo, (.9, .75, .9)), (lo+7, (1.08, 1.1, 1.08)), (N, (1, 1, 1))], 'weich')
    G, R = strudel(r=.044, y=-.135); kreisen(R, N, lo+4, .20, st-lo); key(G, 'scale', [(1, (.001,)*3), (lo+3, (.001,)*3), (lo+10, (1, .7, 1)), (st, (1, .8, 1)), (st+6, (1, 1.15, 1))], 'raus')
    for q in m.data.materials:                      # the metal gets glassy
        dunkel(q, lo, mu)
    key(m, 'rotation_euler', [(1, (0, -.10, 0)), (N, (0, .06, 0))])
    kam([(1, (0, 0, -.35), -34, 10, 4.4), (st, (0, 0, -.28), -14, 6, 3.6), (N, (0, 0, -.25), 6, 3, 3.3)])
def s6(t):          # three metals, three strengths
    N = t.N; studio(s=4.5, mitte=(0, 0, 1)); me, an = t.wort('Metall'), t.wort('anders'); X = (-2.75, 0, 2.75); H = (6.0, 3.5, 1.3)
    box((9.2, 3.2, .5), (0, .3, -1.75), MM('gehaeuse'), .12); box((9.2, .35, 11.0), (0, 1.6, 3.5), MM('wand'), .10)
    glas = mat('rohrglas', '#e8f6ff', .05, alpha=.16, lack=1.)
    for i, (x, f, h) in enumerate(zip(X, ('kupfer', 'gold', 'silber'), H)):
        fr = me+i*2; box((1.5, .7, .30), (x, .1, -1.36), MM('schiene'), .08); m = glatt(f, 'g'+f); m.location = (x, 0, 0); g = glut(f'g6{i}'); key_mat(g, 'Emission Strength', [(1, .15), (fr, .15), (fr+4, .8), (N, .5)]); spule((x, .75, 0), 1.33, .5, False, m=g)
        G, R = strudel(((.34, 2), (.62, 3), (.92, 4)), (.062, .046, .026)[i], -.135, name=f's{i}', m=mat(f'str{i}', '#fff07a', .5, leucht=(3., 1.8, .8)[i])); G.location = (x, 0, 0); kreisen(R, N, fr-2, (.42, .22, .08)[i], 8); key(G, 'scale', [(1, (.001,)*3), (fr, (.001,)*3), (fr+5, (1, 1, 1))], 'raus')
        zyl(.62, 6.8, (x, .9, 5.25), glas, kante=.06); 
        for z in (1.80, 8.7): zyl(.72, .22, (x, .9, z), 'stahl', kante=.05)
        s = zyl(.50, 1., (0, 0, .5), mat(f'saeule{i}', '#ffc400', .4, leucht=1.5), kante=.04); s.data.transform(__import__('mathutils').Matrix.Translation((0, 0, .5))); s.location = (x, .9, 1.92); fa = an-1+i*3
        key(s, 'scale', [(1, (1, 1, .06)), (fa, (1, 1, .06)), (fa+7, (1, 1, h)), (fa+10, (1, 1, h*.97)), (N, (1, 1, h*1.01))], 'federnd')
        for k in range(11): box((.24, .04, .05), (x+.86, .85, 2.15+k*.58), 'plastik_weiss', 0)
    kam([(1, (-1.6, .3, .2), -22, 7, 6.2), (me+6, (-.7, .3, .9), -12, 6, 7.4), (N, (.1, .3, 1.7), 5, 4, 8.9)])
def s7(t):          # height, then thickness
    N = t.N; studio(s=3., mitte=(0, 0, 1)); gr, di, pr = t.wort('Größe'), t.wort('Dicke'), t.wort('prüft'); W = weg(); T = lambda x: zeitpunkt(W, 'x', x); xm = -.75
    top = lambda x: zm(x)+RM+.22; platte([(-5.2, -2.2), (3.2, -2.2), (3.2, top(3.2)), (-5.2, top(-5.2))], 0, .22, MM('wand'), .05); schiene(-5.2, X1); m = muenze(); [spule((x, -.004, zm(x)+dz), flansch=False) for x, dz in ((SA-1.2, 0), (SB+.95, .25))]
    P = fahre(m, W, [(1, T(xm-1.1)), (gr, T(xm-.45)), (di, T(xm-.05)), (N, T(xm+.30))], N); a = math.radians(12); ax = np.array((math.cos(a), 0, -math.sin(a))); up = np.array((math.sin(a), 0, math.cos(a)))
    ws = {k: mat('mass'+k, '#ffffff', .5, leucht=1.6) for k in 'ab'}; gruen = rgb('#1fe05a')
    for k, f in (('a', gr+9), ('b', di+13)): key_mat(ws[k], 'Emission Color', [(1, (1, 1, 1, 1)), (f, (1, 1, 1, 1)), (f+3, (*gruen, 1))]); key_mat(ws[k], 'Base Color', [(1, (1, 1, 1, 1)), (f, (1, 1, 1, 1)), (f+3, (*gruen, 1))])
    def linie(p, q, k, r=.030): p, q = np.array(p, float), np.array(q, float); return rohrnetz([p+(q-p)*u for u in np.linspace(0, 1, 5)], r, ws[k])
    y = -.62; A = [linie(ax*-1.45+up*z+(0, y, 0), ax*1.75+up*z+(0, y, 0), 'a') for z in (RM+.03, -RM+.03)]; b = [pfeil(ax*1.5+(0, y, 0), ax*1.5+up*s*RM*.98+(0, y, 0), .032, ws['a'], 3.) for s in (1, -1)]
    G = gruppe(A+b); wachsen(G, gr-2, 7, 'raus'); 
    z0 = .0; c = [pfeil((0, s*(DM/2+.75), RM+.62), (0, s*(DM/2+.04), RM+.62), .032, ws['b'], 3.) for s in (1, -1)]; B = [linie((0, yy, RM-.35), (0, yy, RM+.95), 'b') for yy in (-DM/2-.03, DM/2+.03)]
    H = gruppe(B+c); wachsen(H, di-1, 7, 'raus')
    for f, (x, z) in enumerate(P, 1):
        for g, y_ in ((G, 0), (H, YM)): g.location = (x, y_, z); g.keyframe_insert('location', frame=f)
    zeigen([G], 1, di+6)
    kam([(1, (xm-.9, -.2, 1.1), -18, 6, 4.4), (di-2, (xm+.1, -.2, 1.2), -8, 8, 4.4), (di+11, (xm+.1, -.15, 1.55), 76, 14, 3.4), (N, (xm+.25, -.15, 1.6), 84, 12, 3.0)])
def unten(kasse=True):
    r = pruefer(); tuer(); rueckgabe(); rolle_kasse(); r['H'] = haufen(); return r
def s8(t):          # the flap swings, the coin drops into the cash box
    N = t.N; studio(s=S_*1.3, mitte=(2, 0, -5), dreh=30); al, kl, ka = t.wort('alles'), t.wort('klappt'), t.wort('Kasse'); r = unten(); W = weg('kasse'); T = lambda x: zeitpunkt(W, 'x', x); lm = lampe((3.6, -.2, 3.1), 'lampe'); schalten(lm, al, '#25e35a')
    tf = zeitpunkt(W, 'z', -1.15, .3); xl = float(np.interp(tf+.3, W[:, 0], W[:, 1])); H = sorted(r['H'], key=lambda o: -o.matrix_world.translation.z); boden = oberkante(r['H'], 4.1)+.75; tl = zeitpunkt(W, 'z', boden+RM*.6, .4); print('Haufen bei', boden)
    m = muenze(); P = fahre(m, W, [(1, T(-.9)), (al, T(.4)), (kl+3, T(2.05)), (kl+11, tf), (ka-4, zeitpunkt(W, 'z', -7., .4)), (ka+1, tl), (N, tl)], N)
    f0 = ka+1; p0 = m.location.copy()              # it hits the pile, tips over and stays
    bpy.context.scene.frame_set(f0); p0 = m.location.copy(); a0 = m.rotation_euler.y
    dg = bpy.context.evaluated_depsgraph_get(); nah_ = [o for o in r['H'] if (o.matrix_world.translation-p0).length < 4.5]; from mathutils.bvhtree import BVHTree; BV = []
    for o in nah_: q = o.evaluated_get(dg); me = q.to_mesh(); BV.append(BVHTree.FromPolygons([o.matrix_world @ v.co for v in me.vertices], [tuple(p.vertices) for p in me.polygons])); q.to_mesh_clear()
    def ruht(x, y, kx, a):          # height of the middle at which the tilted coin just touches the pile
        R = Euler((kx, a, 0), 'YXZ').to_matrix(); z = -99
        for rr in (.35, .7, 1.):
            for w in np.linspace(0, 2*math.pi, 28, endpoint=False):
                for s_ in (-1, 1):
                    q = R @ Vector((RM*rr*math.cos(w), s_*DM/2, RM*rr*math.sin(w)))
                    for b in BV:
                        h_ = b.ray_cast(Vector((x+q.x, y+q.y, 20)), Vector((0, 0, -1)))[0]
                        if h_ is not None: z = max(z, h_.z-q.z)
        return z
    xe, ye = p0.x-.15, p0.y-.75; kipp = [0, -.10, -.30, -.62, -1.02, -1.30, -1.20, -1.28, -1.26]          # tips over faster and faster, claps down, one small bounce, lies
    for f in range(f0, N+1):
        i = min(f-f0, len(kipp)-1); u = i/(len(kipp)-1); kx = kipp[i]; a = a0+.10*(1-(1-u)**2); x, y = p0.x+(xe-p0.x)*u, p0.y+(ye-p0.y)*u; m.location = (x, y, ruht(x, y, kx, a)-.03+(.07 if i == 6 else 0)); m.rotation_euler = (kx, a, 0); m.keyframe_insert('location', frame=f); m.keyframe_insert('rotation_euler', frame=f)
    for j, o in enumerate(sorted(nah_, key=lambda o: (o.matrix_world.translation-p0).length)[:5]):          # the neighbours slip a little
        l0, d = o.location.copy(), o.matrix_world.translation-p0; d.z = 0; d = d.normalized()*(.13-.02*j); r0 = o.rotation_quaternion.copy() if o.rotation_mode == 'QUATERNION' else o.rotation_euler.copy(); pf = 'rotation_quaternion' if o.rotation_mode == 'QUATERNION' else 'rotation_euler'
        for f, w in ((f0-1, 0), (f0+2, .8), (f0+5, .95), (f0+8, 1.)):
            o.location = l0+Vector((d.x, d.y, -.05))*w; q = r0.copy(); q[1] += .05*w*(-1)**j; setattr(o, pf, q); o.keyframe_insert('location', frame=f); o.keyframe_insert(pf, frame=f)
    k = r['klappe']
    for f, u in ((1, 0), (kl-1, 0), (kl+2, .55), (kl+5, 1.03), (kl+7, .985), (kl+9, 1), (kl+11, 1.0), (kl+12, 1.015), (kl+14, 1)): klappe_stellen(k, u); k.keyframe_insert('rotation_euler', frame=f)
    kam([(1, (1.6, -.3, -.9), -14, 7, 8.6), (kl+4, (2.3, -.3, -2.0), -8, 9, 8.6), (ka-3, (3.4, -.3, -7.6), -2, 14, 8.6), (ka+4, (4.1, -.3, -12.6), 2, 22, 8.2), (N, (4.1, -.3, -12.7), 4, 24, 7.2)])
def ausrollen(P, fa, N, xe, g=.10):
    """from frame fa on the coin rolls down the ramp by itself, over its end xe and falls (same slow motion as the rest). returns way and added turn"""
    P = list(P); W = [0.]*len(P); x, z = P[fa-1]; v = max(.05, x-P[fa-2][0]); vz = 0.; w = 0.
    for f in range(fa+1, N+1):
        if x < xe: v += g*math.sin(math.radians(12))*.667; x += v; z = zm(x); vz = -v*STEIG
        else:
            vz -= g; x += v; z += vz; d = x-xe
            if d < RM and z < zr(xe)+math.sqrt(RM*RM-d*d): z1 = zr(xe)+math.sqrt(RM*RM-d*d); vz += z1-z; z = z1
        w += v/RM; P[f-1] = (x, z); W[f-1] = w
    return P, W
def s11(t):         # first try wobbles, second runs straight
    N = t.N; studio(s=S_, mitte=(-1.5, 0, 0)); zw, ve, do = t.wort('zweiten'), t.wort('Versuch'), t.wort('doch'); W = weg(); T = lambda x: zeitpunkt(W, 'x', x); dz = (2.6, -3.0); x0, x1 = -5.4, 2.6
    for i, z in enumerate(dz):
        g = glut(f'g11{i}'); vor = set(bpy.data.objects); xs = -1.1; box((x1-x0, .22, 4.75), ((x0+x1)/2, .11, 1.95), MM('wand'), .06); f = lambda x: zr(x); schiene(x0+.05, x1-.05); spulenpaar(xs, zm(xs), 3.9, g); box((x1-x0, 1.1, .2), ((x0+x1)/2, -.45, 4.25), MM('gehaeuse'), .05); lm = lampe((1.75, -.16, 3.25), f'l11{i}', .36)
        F, O = feld((xs, -.24, zm(xs)), 8, ((1.35, 1.0), (2.2, 1.4)), .024); pulsieren(O, N); m = muenze(name=f'm{i}')
        neu = [o for o in bpy.data.objects if o not in vor and o.parent is None and o is not m]; G = gruppe(neu); G.location = (0, 0, z)
        if i == 0:
            ruhe = lambda f: min(1, max(0, 1-(f-46)/16)); eng = lambda f: 1-.72*math.exp(-((f-do+4)/7)**2); wob = lambda f: (.17*(1+math.sin(f*.75))*ruhe(f)*eng(f), .16*math.sin(f*.75+1.)*ruhe(f)*eng(f)); P = fahre(m, W, [(1, T(-3.7)), (do-4, T(xs-.2)), (do+16, T(.9)), (N, T(1.35))], N, YM, wob); fa_ = do+13; a_ = [float(np.interp(p[0], W[:, 1][:int(np.argmax(W[:, 1] > 1.4))], W[:, 3][:int(np.argmax(W[:, 1] > 1.4))])) for p in P]; P, W2 = ausrollen(P, fa_, N, x1-.05); schalten(lm, do+1, '#ff1206'); biege(O, [(1, 0), (do-12, .1), (do-7, 1), (do-3, .5), (do+1, 1), (do+6, .4), (do+12, 0)])
            for f in range(fa_+1, N+1): m.rotation_mode = 'YXZ'; m.rotation_euler = (wob(f)[0], a_[fa_-1]+W2[f-1], wob(f)[1]); m.keyframe_insert('rotation_euler', frame=f)
            for f in range(do-6, do+10):                # the field flickers with the wobble
                for o in O: o.rotation_euler = (.10*math.sin(f*1.1), 0, .10*math.cos(f*.9)); o.keyframe_insert('rotation_euler', frame=f)
        else: P = fahre(m, W, [(1, T(-4.5)), (zw-22, T(-4.3)), (zw+2, T(xs-.6)), (ve, T(xs+.35)), (N, T(1.3))], N); schalten(lm, ve, '#25e35a'); biege(O, [(1, 0), (zw-10, 0), (zw+1, 1), (ve+2, 1), (ve+8, 0)])
        for f, (x, zz) in enumerate(P, 1): th = wob(f)[0] if i == 0 else 0; hop = .16*abs(math.sin(f*.375+.4))*ruhe(f)*eng(f) if i == 0 else 0; m.location = (x, YM-(.05*ruhe(f) if i == 0 else 0)-RM*math.sin(th), zz+z-RM*(1-math.cos(th))+hop); m.keyframe_insert('location', frame=f)
    kam([(1, (-2.0, -.3, 3.0), -30, 9, 6.0), (do+4, (-1.2, -.3, 2.3), -27, 8, 6.8), (zw-8, (-1.45, -.3, .95), -22, 7, 8.3), (N, (-1.3, -.3, .8), -14, 6, 7.9)])

# ================================================================= outside, metres: machine front = plane y = 0, looks to -y
SL = Vector((.0, 0, 1.262)); RUB = Vector((-.052, 0, 1.205))       # slot, place where everybody rubs
def kratzbild():
    """mask of the worn paint round RUB, 22 x 22 cm: white = bare metal"""
    import cv2; p = f'{ROOT}/cache/fakten/automat_kratzer.png'; os.makedirs(os.path.dirname(p), exist_ok=True); n = 2048; g = np.random.default_rng(7); im = np.zeros((n, n), 'f4'); px = n/.22
    for i in range(900):
        big = i < 330; a = g.normal(math.pi/2, .10 if big else .20); L = abs(g.normal(.030, .014))*px; s = (.010, .017) if big else (.022, .034); c = np.array((n/2+g.normal(0, s[0])*px, n/2+g.normal(0, s[1])*px)); d = np.array((math.cos(a), math.sin(a)))*L/2; k = g.normal(0, .10)*L; m = c+np.array((-d[1], d[0]))/L*k*2
        P = np.array([(1-u)**2*(c-d)+2*u*(1-u)*m+u*u*(c+d) for u in np.linspace(0, 1, 14)]); cv2.polylines(im, [np.round(P*8).astype(int)], False, float(g.uniform(.5, 1)), int(g.choice((2, 3, 4, 7, 11), p=(.45, .3, .15, .08, .02))), cv2.LINE_AA, 3)
    y, x = np.mgrid[:n, :n]/n-.5; q = cv2.GaussianBlur(g.normal(0, 1, (n, n)).astype('f4'), (0, 0), 14); q /= q.std(); q2 = cv2.GaussianBlur(g.normal(0, 1, (n, n)).astype('f4'), (0, 0), 3); q2 /= q2.std(); b = 1-np.hypot(x/.070, y/.135)+.20*q+.10*q2; im = np.maximum(im, np.clip(b*5, 0, 1)); cv2.imwrite(p, (np.clip(im, 0, 1)*255).astype('u1')); return p
def lack():
    if 'lack' in kern._M: return kern._M['lack']
    m = mat('lack', '#0b62dc', .30, lack=.6); nt = m.node_tree; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); L = nt.links.new; tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.vector_type = 'POINT'; k = 1/.22
    sx = nt.nodes.new('ShaderNodeSeparateXYZ'); cx = nt.nodes.new('ShaderNodeCombineXYZ'); geo = nt.nodes.new('ShaderNodeNewGeometry'); L(geo.outputs['Position'], sx.inputs[0]); L(sx.outputs[0], cx.inputs[0]); L(sx.outputs[2], cx.inputs[1]); mp.inputs['Scale'].default_value = (k, k, 1); mp.inputs['Location'].default_value = (.5-RUB.x*k, .5-RUB.z*k, 0); L(cx.outputs[0], mp.inputs[0])
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(kratzbild(), check_existing=True); t.image.colorspace_settings.name = 'Non-Color'; t.extension = 'CLIP'; L(mp.outputs[0], t.inputs[0])
    x = nt.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.inputs[6].default_value = (*rgb('#0b62dc'), 1); x.inputs[7].default_value = (*rgb('#d3d8dc'), 1); L(t.outputs[0], x.inputs[0]); L(x.outputs[2], p.inputs['Base Color']); mm = nt.nodes.new('ShaderNodeMath'); mm.operation = 'MULTIPLY'; mm.inputs[1].default_value = .45; L(t.outputs[0], mm.inputs[0]); L(mm.outputs[0], p.inputs['Metallic']); mr = nt.nodes.new('ShaderNodeMapRange'); L(t.outputs[0], mr.inputs[0]); mr.inputs[3].default_value = .30; mr.inputs[4].default_value = .48; L(mr.outputs[0], p.inputs['Roughness'])
    inv = nt.nodes.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1; L(t.outputs[0], inv.inputs[1]); c = nt.nodes.new('ShaderNodeMath'); c.operation = 'MULTIPLY'; c.inputs[1].default_value = .6; L(inv.outputs[0], c.inputs[0]); L(c.outputs[0], p.inputs['Coat Weight']); b = nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .6; b.inputs['Distance'].default_value = .0004; L(inv.outputs[0], b.inputs['Height']); L(b.outputs[0], p.inputs['Normal']); return m
def dm(farbe, loc, dreh_=0., s=.01): o = dose(farbe); o.scale = (s,)*3; o.location = loc; o.rotation_euler.z = dreh_; return o
def automat(fenster=True):
    """front of the vending machine: window with cans, coin panel with slot, worn paint"""
    la = lack(); O = [box((.42, .05, 1.83), (.105, .025, .915), la, .006, 'tafel')]
    if fenster: O += [box((.62, .05, .30), (-.415, .025, .15), la, .006), box((.62, .05, .16), (-.415, .025, 1.75), la, .006), box((.05, .05, 1.83), (-.70, .025, .915), la, .006), box((.90, .02, 1.83), (-.26, .78, .915), 'plastik_weiss', 0), box((.02, .74, 1.83), (-.72, .42, .915), 'plastik_weiss', 0), box((.02, .74, 1.83), (-.10, .42, .915), 'plastik_weiss', 0)]
    r = random.Random(3); F = ('#e23a2e', '#ffb400', '#1fa64a', '#f25c9a', '#ff7a12', '#7a3fd0')
    for j in range(5 if fenster else 0):
        z = .36+j*.265; O.append(box((.60, .30, .012), (-.41, .22, z-.007), 'plastik_grau', .003))
        for i in range(7): O.append(dm(F[(i//2+j*2) % 6], (-.665+i*.080, .115, z), r.uniform(-.4, .4)))
    if fenster: O.append(box((.58, .004, 1.36), (-.41, .012, .985), mat('scheibe', '#e9f7ff', .03, alpha=.10, lack=1.), .001))
    sp = dreh([(.0, 0), (.0, 0)], None) if False else None; x, z = SL.x, SL.z; pl = box((.034, .006, .058), (x, -.003, z), 'stahl', .0022); c = box((.0036, .05, .031), (x, -.003, z), MM('kern'), .001); bohren(pl, c); O += [pl, box((.012, .012, .036), (x, .0085, z), MM('kern'), 0)]
    for a in (-1, 1): O.append(zyl(.0022, .002, (x, -.0065, z+a*.0225), 'dunkelstahl', 'y'))
    O += [rohr(.013, .0100, .006, (x+.055, -.003, z), 'stahl', 'y'), zyl(.0095, .010, (x+.055, -.004, z), 'plastik_rot', 'y'), box((.105, .008, .040), (x+.030, -.003, z+.085), MM('kern'), .004)]
    q = text('1,00', .030, .0004, mat('ziffer', '#3dff7a', .5, leucht=1.8)); q.rotation_euler = (math.pi/2, 0, 0); q.location = (x+.030, -.0078, z+.085); O.append(q)
    for i in range(6): O += [box((.075, .012, .026), (x+.040, -.004, z+.150+i*.036), 'plastik_weiss', .005), box((.030, .003, .016), (x+.020, -.011, z+.150+i*.036), mat('knopf'+F[i], F[i], .3, lack=.5), .001)]
    O += [box((3.2, .1, 3.2), (.0, .86, 1.5), mat('hauswand', '#f3ead9', .8, relief=.25, korn=30), 0)]; return O
def punkte(obs):                                    # world points of the skin that is really visible
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); k = max((o for o in obs if o.type == 'MESH'), key=lambda o: len(o.data.vertices)).evaluated_get(dg); me = k.data; V = np.empty(len(me.vertices)*3, 'f4'); me.vertices.foreach_get('co', V); M = np.array(k.matrix_world); return V.reshape(-1, 3) @ M[:3, :3].T+M[:3, 3]
def hand_reibt(m, C=RUB, who='kind', sleeve='#c8452f'):
    """straight index finger presses the coin flat on the plate; finger tip and coin are fitted by measuring the skin. Returns group with origin C"""
    import props_hand as ph; vor = set(bpy.data.objects); C = Vector(C)
    ph.hand({}, (C.x+.03, C.y-.13, C.z-.09), (-.16, .78, .60), (-.05, .60, -.79), side='R', curl={1: (0, 34, 46, 40), 2: (0, 4, 18, 14), 3: (0, 66, 88, 50), 4: (0, 72, 90, 50), 5: (0, 76, 90, 50)}, who=who, sleeve=sleeve, wander=False)
    neu = [o for o in bpy.data.objects if o not in vor and o.parent is None]; V = punkte([o for o in bpy.data.objects if o not in vor]); t = V[V[:, 1].argmax()]; d = Vector((C.x+.0015, -.0023+.0004, C.z-.0050))-Vector(t)
    for o in neu: o.location += d
    V = V+np.array(d); r = np.hypot(V[:, 0]-C.x, V[:, 2]-C.z); print('Hand reibt: Haut hinter dem Blech', int((V[:, 1] > 0).sum()), ' in der Muenze', round(float((V[r < .0116][:, 1]+.0023).max()*1000), 2), 'mm, uebrige Hand bis y =', round(float(V[r > .013][:, 1].max()*1000), 1), 'mm')
    m.scale = (.01,)*3; m.location = (C.x, -.00125, C.z); m.rotation_euler = (0, math.radians(-14), 0); return gruppe(neu+[m], C, 'reibhand')
KAM1 = ((-.150, -.205, 1.262), (-.036, -.020, 1.194)); L1 = 50
def reiben(H, f0, f1, hub=.017, takt=8., ph=0.):
    for f in range(f0, f1+1): w = 2*math.pi*(f-f0)/takt+ph; H.location = RUB+Vector((.0035*math.sin(w), 0, hub*math.sin(w))); H.keyframe_insert('location', frame=f)
def licht_aussen(): studio(s=.16, mitte=(-.03, -.03, 1.21), key=1.2, fuell=1.0)

def emil(t, loc, dr, seed=3, **k):
    import motion as Mo; from actors import eyes; h = mensch('emil', 'drinnen', loc=loc, dreh=dr, **k); Mo.idle(h, 0, t.N, seed=seed); Mo.set_pose(h, 'steht_frei', 0); bpy.context.view_layer.update(); kopfhaut(); return h, eyes(h), Mo
def kopfhaut():
    """scalp between the roots matt and dark like the hair (it shone through at the crown); only where hair grows on all sides, the hairline stays as it is"""
    from scipy.spatial import cKDTree
    b, c = bpy.data.objects['emil_body'], bpy.data.objects['emil_hair']; n = len(b.data.vertices); V = np.empty(n*3, 'f4'); b.data.vertices.foreach_get('co', V); V = V.reshape(-1, 3); P = np.empty(len(c.data.points)*3, 'f4'); c.data.points.foreach_get('position', P); P = P.reshape(-1, 3)
    R = P[[q.first_point_index for q in c.data.curves]]; T = cKDTree(R); w = np.zeros(n)
    for i, ix in enumerate(T.query_ball_point(V, .014)):
        if len(ix) > 25: w[i] = np.clip((.0062-np.linalg.norm(R[ix].mean(0)-V[i]))/.0025, 0, 1)
    a = b.data.attributes.new('kopfhaut', 'FLOAT', 'POINT'); a.data.foreach_set('value', w.astype('f4')); print('Kopfhaut: Punkte', int((w > .5).sum()))
    t = b.data.materials[0].node_tree; L = t.links; s = next(q for q in t.nodes if q.type == 'BSDF_PRINCIPLED'); at = t.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'kopfhaut'
    for name, ziel in (('Base Color', (.030, .019, .010, 1)), ('Roughness', 1.), ('Specular IOR Level', 0.), ('Coat Weight', 0.), ('Subsurface Weight', 0.)):
        e = s.inputs[name]; m = t.nodes.new('ShaderNodeMix'); m.data_type = 'RGBA' if name == 'Base Color' else 'FLOAT'; A, B = [q for q in m.inputs if q.enabled and q.name in 'AB']; O = next(q for q in m.outputs if q.enabled); A.default_value = e.default_value; B.default_value = ziel
        if e.is_linked: L.new(e.links[0].from_socket, A)
        L.new(at.outputs['Fac'], next(q for q in m.inputs if q.enabled and q.name == 'Factor')); L.new(O, e)
def flocken(c, n, f0, N, seed=1, weit=.10, richtung=(-.5, -.6, .3), r=.0011, dauer=20):
    """crumbs of paint that fly off"""
    g = random.Random(seed); ms = [mat('flocke0', '#0b62dc', .4), mat('flocke1', '#d7dce0', .3, 1.), mat('flocke2', '#2f86f5', .4)]
    for i in range(n):
        s = g.uniform(.5, 1.3)*r; o = box((2.2*s, 1.6*s, .5*s), (0, 0, 0), ms[i % 3], 0, 'flocke'); a = Vector(c)+Vector((g.uniform(-.008, .008), -.001, g.uniform(-.014, .014))); v = Vector([richtung[k]+g.uniform(-.7, .7) for k in range(3)])*weit*g.uniform(.5, 1.2); s0 = f0+g.uniform(0, .5)*dauer*.4; w = [g.uniform(-.5, .5) for _ in range(3)]
        for f in range(max(1, int(f0)-1), min(N, int(f0+dauer*1.6))+1, 2):
            u = max(0, (f-s0)/dauer); o.location = a+v*(1-math.exp(-2.2*u))+Vector((0, 0, -.05*u*u)); o.rotation_euler = [q*f for q in w]; e = 1. if f >= s0 else .001; o.scale = (e,)*3; o.keyframe_insert('location', frame=f); o.keyframe_insert('rotation_euler', frame=f); o.keyframe_insert('scale', frame=f)
def nur(obs, f0, f1, N):                            # render only in frames f0..f1
    for o in obs:
        h = o.hide_render
        if h: continue
        for f, v in ((1, f0 > 1), (f0, False), (f1+1, True)):
            if f <= N+1: o.hide_render = v; o.keyframe_insert('hide_render', frame=f)
        for c in kurven(o):
            if c.data_path == 'hide_render':
                for k in c.keyframe_points: k.interpolation = 'CONSTANT'
def neue(fn):
    vor = set(bpy.data.objects); r = fn(); return r, [o for o in bpy.data.objects if o not in vor]
def s1(t):          # rubbing from the first picture on; on 'Rubbellos' Emil blows the crumbs away
    N = t.N; cut = t.wort('ein'); lo = t.wort('Rubbellos'); L, l1 = neue(licht_aussen); automat(False); m = muenze(); H, h1 = neue(lambda: hand_reibt(m)); H = H; reiben(H, 1, cut); h1.append(m); [flocken(RUB, 7, 1+i*8, cut, i, .05, (-.3, -.6, -.6), .0008, 14) for i in range(6)]
    import common; l2 = neue(lambda: (common.area((-.9, -1.0, 1.9), (-.03, -.2, 1.22), .7, 16, (1, .96, .9)), common.area((-.8, -.05, 1.1), (-.03, -.25, 1.22), .4, 4, (.9, .96, 1))))[1]
    for o in l2: o.visible_camera = False
    (h, e, Mo), h2 = neue(lambda: emil(t, (-.02, -.295), 180)); print('Augen', e); Mo.EMO['pustet'] = dict(_keep=0, _brow=.1, _blink=.5, **{'mouth-pursing': 1., 'mouth-protusion': .7, 'mouth-open': .06, 'eyebrows-left-down': .5, 'eyebrows-right-down': .5, 'eye-left-slit': .35, 'eye-right-slit': .35})
    Mo.emotion(h, 'pustet', 0); Mo.emotion(h, 'strahlt', lo+13, 1., 5); Mo.look(h, tuple(RUB), 0, head=.8); flocken(RUB, 60, lo-1, N, 9, .16, (-.3, -.5, .25), .0016, 16)
    feinrelief(); nur(h1+l1, 1, cut-1, N); nur(h2+l2, cut, N, N)
    c = kamera([(1, *KAM1), (cut-1, (-.128, -.178, 1.250), (-.040, -.016, 1.198))], L1); sprung(c, cut, N, ((-.74, -.215, 1.270), (-.02, -.148, 1.190)), ((-.62, -.205, 1.265), (-.02, -.138, 1.195)), 50)
def s12(t):         # he wins a can and sees the scratch; then the next coin: first picture of s1
    N = t.N; ge, kr, cut = t.wort('Gewonnen'), t.wort('Kratzer'), t.wort('Automaten')+1; import motion as Mo_, common
    l1 = neue(lambda: studio(s=1.1, mitte=(0, -.2, 1.25), key=.42, fuell=.55))[1]; automat()
    (h, e, Mo), h2 = neue(lambda: emil(t, (.105, -.24), 8)); l1 += list(neue(lambda: gesichtslicht(e, .28))[1]); d = dose('#e23a2e'); d.scale = (.01,)*3; g = gruppe([d]); d.location = (0, 0, -.060); h2 += [d, g]
    # grip fitted by measurement: every finger segment and the palm lie on the can (radius 3.33 cm), thumb opposite
    G = lambda x, z: dict(space='sh', at=(x, -.290, z), dir=(-.48, -.87, .12), palm=(-.87, .48, .04), pole=(.45, .35, -1), curl=(33.9, 42.8, 31., 3.), thumb=(-35.4, 38.3, 41.5), thumb_in=70.6, joints=(.38, .52, .62), spread=0)
    for f, x, z, b in ((0, -.075, -.02, 0), (6, -.095, .09, 6), (15, -.092, .068, 6), (22, -.095, .092, 5), (30, -.092, .072, 6), (40, -.095, .085, 7)): Mo.set_pose(h, 'haelt_hoch', f, mirror=True, arm_R=G(x, z), **(dict(blend=b) if b else {}))
    Mo.attach(h, g, 'L', 'becher', offset=(-.0055, .0043, 0), fingers=False); Mo.emotion(h, 'strahlt', 0); Mo.look(h, (.0, -2, 1.3), 0); Mo.look(h, tuple(RUB+Vector((0, -.03, 0))), kr-3, head=.9, blend=6); Mo.emotion(h, 'verlegen', kr+4, 1., 6)
    l2 = neue(licht_aussen)[1]; m = muenze(); H, h1 = neue(lambda: hand_reibt(m)); h1.append(m)
    reiben(H, cut, N, ph=-2*math.pi*(N+1-cut)/8.)         # ends in the phase in which s1 begins
    feinrelief(); nur(h2+l1, 1, cut-1, N); nur(h1+l2, cut, N, N)
    c = kamera([(1, (-.04, -1.30, 1.31), (.085, -.18, 1.215)), (kr, (-.07, -1.24, 1.30), (.070, -.18, 1.215)), (cut-1, (-.14, -1.00, 1.27), (.015, -.12, 1.215))], 50); sprung(c, cut, N, ((-.132, -.182, 1.252), (-.040, -.016, 1.198)), KAM1, L1)
def feinrelief(s=.01):                              # bump depth of the cm materials for scenes in metres
    for n, m in kern._M.items():
        if n != 'lack' and m.node_tree:
            for b in m.node_tree.nodes:
                if b.type == 'BUMP' and b.inputs['Distance'].default_value > .001: b.inputs['Distance'].default_value *= s
def wurzel(obs, s=.01, loc=(0, 0, 0)):              # cm models into a scene in metres
    e = bpy.data.objects.new('wurzel', None); bpy.context.scene.collection.objects.link(e); e.scale = (s,)*3; e.location = loc
    for o in obs:
        if o.parent is None: o.parent = e
    return e
def s2(t):          # side wall opens, the camera dives to the little box, its lid opens
    N = t.N; studio(s=52, mitte=(20, 0, 0), key=1.1); dr, ni = t.wort('Drinnen'), t.wort('niemanden'); B = MM('blech'); pruefer(); tuer(); r = random.Random(4)
    z0, z1, x1, yb = -124., 60., 72., 45.
    T_ = __import__('mathutils').Matrix.Translation; hl = 47.5     # door, roof and floor are cut at y = -3; the near half swings away with the side wall
    for a, b in ((11, z1), (z0, -9.0)): box((.8, 48.5, b-a), (-8.0, 21, (a+b)/2), B, .1)
    box((.8, 41.5, 20.2), (-8.0, 24.4, 1), B, .1)
    box((x1+8, 1.2, z1-z0), ((x1-8)/2, yb, (z1+z0)/2), 'plastik_weiss', .3); box((x1+8, 48, 1.6), ((x1-8)/2, 21, z1), B, .5); box((x1+8, 48, 3), ((x1-8)/2, 21, z0), B, .5); box((1.2, 48, z1-z0), (x1, 21, (z1+z0)/2), 'plastik_weiss', .4)
    F = ('#e23a2e', '#ffb400', '#1fa64a', '#f25c9a', '#ff7a12', '#7a3fd0'); D = [dose(q) for q in F]
    for j in range(6):
        z = 40-j*17.; box((46, 60, .8), (46, 14, z-.5), 'plastik_grau', .15)
        for i in range(6):
            for k in range(2): o = bpy.data.objects.new('d', D[(j+i//2) % 6].data); bpy.context.scene.collection.objects.link(o); o.location = (28+i*7.3, -9+k*8, z)
    for d in D: d.location = (0, 300, 0)
    box((14, 24, 40), (4, 22, 32), 'plastik_grau', .6); [box((10, 26, .8), (3, 6, 12+8*i), 'stahl_matt', .1) for i in range(3)]
    w = [box((x1+8.6, .8, z1-z0+1), ((x1-8.4)/2, -yb, (z1+z0)/2), B, .4), box((.8, 42, z1-z0+1), (-8.05, -24, (z1+z0)/2), B, .4), box((x1+8, 42, 1.6), ((x1-8)/2, -24, z1), B, .4)]+[box((.8, 6, 3.4), (-8.6, -16, 14+5*i), 'plastik_weiss', .3) for i in range(6)]
    for o in w: o.location -= Vector((x1, -yb, 0))
    G = gruppe(w); G.location = (x1, -yb, 0); key(G, 'rotation_euler', [(1, (0, 0, math.radians(5))), (dr+14, (0, 0, math.radians(125)))], 'raus')
    from common import area; a = area((-34, -75, 40), (0, 0, 0), 36, 90000, (1, .97, .92)); a.visible_camera = False
    dk = box((10.9, .25, 10.9), (0, 0, 0), MM('gehaeuse'), .08, 'deckel'); dk.data.transform(__import__('mathutils').Matrix.Translation((5.45, 0, 0))); g = [box((.25, .10, 7.), (2.2+q*2.1, -.16, 0), MM('kern'), .04) for q in range(4)]+[zyl(.28, .10, (x, -.16, z), 'stahl', 'y') for x in (.6, 10.3) for z in (-4.8, 4.8)]; G = gruppe([dk]+g); G.location = (-5.3, -2.15, -.45)
    key(G, 'rotation_euler', [(1, (0, 0, 0)), (ni-2, (0, 0, 0)), (ni+8, (0, 0, math.radians(-128)))], 'federnd'); m = muenze(); key(m, 'location', [(1, (-10.2, YM, zm(-10.2))), (6, (-6.4, YM, zm(-6.4))), (ni, (-6.4, YM, zm(-6.4))), (N, (-4.3, YM, zm(-4.3)))], 'weich'); key(m, 'rotation_euler', [(1, (0, 0, 0)), (6, (0, 3, 0)), (ni, (0, 3, 0)), (N, (0, 4.8, 0))], 'weich')
    kam([(1, (8, -10, -6), -42, 9, 84), (dr+12, (10, -2, -5), -30, 8, 66), (ni-1, (.2, -1, -1.6), -16, 7, 17), (N, (-.2, -1, -1.4), -12, 6, 12.8)], hand=.3)
def s9(t):          # flap stays: the holiday coin slides back out, Emil waits at the tray
    N = t.N; ni, un, cut, ra = t.wort('nicht'), t.wort('unten'), t.wort('wieder'), t.wort('raus'); s = .01; l1 = neue(lambda: studio(s=S_*1.3*s, mitte=(0, 0, -.05)))[1]
    def innen():
        pruefer(); tuer(); rueckgabe(); lm = lampe((3.6, -.2, 3.1), 'lampe9'); schalten(lm, ni, '#ff1206'); W = weg('rueck', 1.1); m = fremd(); T = lambda x: zeitpunkt(W, 'x', x); tf = zeitpunkt(W, 'z', -1.2, .3); tu = zeitpunkt(W, 'z', -7.4, .4); ta = float(W[(W[:, 0] > tu) & (W[:, 1] < -7.4), 0][0]); fahre(m, W, [(1, T(1.2)), (ni+2, tf), (t.wort('sie')-1, zeitpunkt(W, 'z', -4., .4)), (un, tu), (cut, ta), (N, ta+.05)], N)
    i1 = neue(innen)[1]; wurzel(i1)
    X = 4.; import common; ez = 1.255; w, hh, r_ = .064, .058, .012
    def mulde():
        P = [(sx*(w-r_)+r_*math.cos(a), sz*(hh-r_)+r_*math.sin(a)) for sx, sz, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)) for a in np.radians(np.linspace(a0, a0+90, 9))]
        def ring(P, k1, k2, y0, y1, m):         # rounded frame
            n = len(P); V = [(x*a, y, z*b) for a, b, y in ((k1, k1, y0), (k2, k2, y0), (k2, k2, y1), (k1, k1, y1)) for x, z in P]; F = [(i*n+j, i*n+(j+1) % n, ((i+1) % 4)*n+(j+1) % n, ((i+1) % 4)*n+j) for i in range(4) for j in range(n)]; o = kern._mesh('rahmen', V, F, m); b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free(); e = o.modifiers.new('e', 'EDGE_SPLIT'); e.split_angle = .7; o.location = (X, 0, ez+.012); return o
        ring(P, 1., 1.05, -.006, .150, 'stahl_matt'); ring(P, 1.0, 1.14, -.010, .004, 'stahl'); m = fremd(); m.scale = (s,)*3; m.rotation_mode = 'YXZ'; zb = ez+.012-hh
        for f, p, q in ((cut, (X-.02, .075, zb+.075), (.4, .8, .3)), (ra-1, (X-.004, .055, zb+.012), (.2, 1.5, .5)), (ra+2, (X+.004, .052, zb+.024), (.6, 2.1, .4)), (ra+5, (X+.006, .050, zb+.0085), (.95, 2.5, .3)), (ra+7, (X+.007, .049, zb+.0100), (1.0, 2.6, .28)), (ra+9, (X+.007, .049, zb+.0040), (1.40, 2.65, .28)), (N, (X+.007, .049, zb+.0040), (1.40, 2.65, .28))): m.location = p; m.rotation_euler = q; m.keyframe_insert('location', frame=f); m.keyframe_insert('rotation_euler', frame=f)
        L = [common.area((X-.5, -.35, 1.75), (X, -.25, 1.24), .5, 9, (1, .96, .9)), common.area((X+.10, .12, 1.36), (X, -.25, 1.22), .10, 1.1, (1, .97, .93)), common.area((X+.6, -.9, 1.6), (X, -.2, 1.25), .5, 7, (.88, .95, 1))]
        for l in L: l.visible_camera = False
        h, e, Mo = emil(t, (X, -.36), 180); print('Augen', e); Mo.emotion(h, 'freundlich', 0); Mo.look(h, (X, .03, zb), 0, head=.35); Mo.emotion(h, 'genervt', ra+2, 1.25, 5); Mo.EMO_BODY['genervt'] = (3, -6, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0); Mo.look(h, (X, .16, ez), ra+8, head=.4)
    i2 = neue(mulde)[1]; feinrelief(); nur(i1+l1, 1, cut-1, N); nur(i2, cut, N, N); K = lambda z, az, el, b: (lambda d, a, e: (tuple(q*s for q in (z[0]+d*math.sin(a)*math.cos(e), z[1]-d*math.cos(a)*math.cos(e), z[2]+d*math.sin(e))), tuple(q*s for q in z)))(b/W50, math.radians(az), math.radians(el))
    c = kamera([(1, *K((2.2, -.3, -2.2), -8, 7, 8.4)), (t.wort('fällt'), *K((1.5, -.3, -4.4), -10, 8, 8.2)), (un, *K((-.6, -.3, -8.6), -14, 9, 8.6)), (cut-1, *K((-5.6, -.3, -11.0), -22, 9, 8.6))], 50); sprung(c, cut, N, ((X, .235, ez+.040), (X, -.02, ez-.022)), ((X+.004, .200, ez+.036), (X, -.02, ez-.026)), 34)
def s10(t):         # coin cut in half: rubbing only touches the skin of the metal
    N = t.N; ru, ke, an, me = t.wort('Rubbeln'), t.wort('kein'), t.wort('anderes'), t.wort('Metall'); s = .01; studio(s=.030, mitte=(0, 0, 0), key=1.2); d = .48; h = d/2; q = RM*.70; O = []; M_ = {}
    for k, c in (('a', '#eef1f3'), ('b', '#8794a3'), ('c', '#eef1f3'), ('r', '#f4bd3a')): M_[k] = mat('schicht'+k, c, .42, .55, relief=.08, korn=9); next(p for p in M_[k].node_tree.nodes if p.type == 'BSDF_PRINCIPLED').inputs['Emission Color'].default_value = (*rgb(c), 1)
    ring = dreh([(q, -h+.035), (RM-.13, -h+.035), (RM-.10, -h), (RM-.03, -h), (RM, -h+.03), (RM, h-.03), (RM-.03, h), (RM-.10, h), (RM-.13, h-.035), (q, h-.035)], MM('gold'), 192); schnitt(ring, (0, 0, 0), (0, -1, 0), M_['r'], 8); O.append(ring); z = (-h+.035, -.075, .075, h-.035)
    for k, a, b in zip('abc', z, z[1:]): o = dreh([(0, a+.002), (q-.004, a+.002), (q-.004, b-.002), (0, b-.002)], MM('silber'), 192); schnitt(o, (0, 0, 0), (0, -1, 0), M_[k], 8); O.append(o)
    tx = text('1', 1.38*RM, .02, MM('gravur')); tx.location = (0, 0, h-.028); tx = mesh(tx); schnitt(tx, (0, 0, 0), (0, -1, 0), MM('gravur'), 8); O.append(tx)
    for i in range(28):
        w = 2*math.pi*(i+.5)/28; R = (q+RM-.13)/2
        if math.sin(w) > .06: O.append(kugel(.034, (R*math.cos(w), R*math.sin(w), h-.035), MM('gold'), sub=2))
    alle = [o for o in bpy.data.objects if o.type in ('MESH', 'FONT', 'CURVE') and o.parent is None]; wurzel(alle)
    import props_hand as ph; p = Vector((.0015, .0065, h*s+.0058)); (_, H_) = neue(lambda: ph.hand({}, (.02, .07, .16), (-.10, -.50, -.86), (.10, .85, -.50), side='R', curl={1: (0, 10, 25, 25), 2: (0, -4, 14, 8), 3: (0, 72, 92, 50), 4: (0, 76, 92, 50), 5: (0, 78, 92, 50)}, who='kind', sleeve='#c8452f')); G = gruppe([o for o in H_ if o.parent is None]); bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); k_ = max((o for o in H_ if o.type == 'MESH'), key=lambda o: len(o.data.vertices)).evaluated_get(dg); V = np.array([k_.matrix_world @ v.co for v in k_.data.vertices]); tief = V[V[:, 2].argmin()]; print('Finger', tief, len(V)); G0 = Vector((.001-tief[0], .0058-tief[1], h*s-.0002-tief[2]))
    for f in range(1, N+1): w = 2*math.pi*(f-1)/8.; a = 1. if f < ke+4 else max(.55, 1-(f-ke-4)/20); G.location = G0+Vector((.0042*math.sin(w)*a, .0012*math.sin(w)*a, 0)); G.keyframe_insert('location', frame=f)
    [flocken((.001, .004, h*s+.0008), 8, 2+i*9, N, 20+i, .012, (0, -.5, .5), .00022, 14) for i in range(5)]
    for k, f in (('c', ke), ('b', an), ('a', me), ('r', me+6)): key_mat(M_[k], 'Emission Strength', [(1, 0), (f-1, 0), (f+3, .75), (f+10, .12), (N, .10)])
    feinrelief(); c = kamera([(1, (-.016, -.066, .042), (.001, .002, .0045)), (ke, (-.008, -.062, .030), (0, .001, .0040)), (N, (.004, -.057, .0195), (0, 0, .0032))], 50, hand=.3); c.data.clip_start = .001
