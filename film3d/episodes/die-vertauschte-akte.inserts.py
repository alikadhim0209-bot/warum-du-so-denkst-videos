"""Close-ups of this film, own directions: python3 episodes/die-vertauschte-akte.inserts.py [s1 s2 ..] [spp=24] [w=720] [out=dir]"""
import sys, os, json
H = os.path.dirname(os.path.abspath(__file__)); F = os.path.dirname(H); sys.path[:0] = [F, F+'/lib']
import inserts as N, props_regie as P
from props_regie import *
SL = 'die-vertauschte-akte'; I_ = lambda *a: P.rez(*[SL+'/'+q for q in a])
def schild(t, w, h):
    from PIL import ImageDraw; f = f"{G.R}/cache/gfx/akte_schild_{t.replace(' ', '_')}_{w}.png"; im = G.paper(w, h, (251, 250, 245), 3, .6); d = ImageDraw.Draw(im); q = 40
    while d.textlength(t, font=G.F('kalam', q+8)) < w*.82 and q < h*.86: q += 8
    d.text((w/2, h*.52), t, font=G.F('kalam', q), fill=(24, 40, 104), anchor='mm'); im.save(f); return f
def mappe(S, name, yaw=-3, y=0., offen=True, x=0.):
    """manila folder, lying: back leaf with name tab, front leaf turned to the left when open"""
    b = MB(1); T = rz(yaw); m = p.pbr('mappe', '#d9b779', .75, bump=.25, bscale=700, var=.10); w, h = .235, .315; O = np.array((x, y, 0)); box = lambda c, s: b.box(O+T @ np.array(c), s, m, rot=T, bevel=.0004)
    box((0, 0, .0010), (w, h, .0016)); box((.062, h/2+.009, .0010), (.085, .022, .0016))
    if offen: box((-w-.004, 0, .0010), (w, h, .0016))
    else: box((0, -.004, .0060), (w, h-.008, .0016)); box((0, 0, .0034), (w-.02, h-.02, .0030))
    if name: p.plane_img(b, .074, .0185, .002, p.imgmat(schild(name, 1200, 300), 'karte'), O+T @ np.array((.062, h/2+.009, .0024)), T @ rx(-90))
    if name and not offen: p.plane_img(b, .125, .052, .002, p.imgmat(schild(name, 1250, 520), 'karte'), O+T @ np.array((0, .070, .0074)), T @ rx(-90))
    b.obj('mappe', S.col); return T
def bogen(text, wort=None, w=1240, h=1754):
    """typed form sheet: small head line, grey dummy lines, one big word"""
    from PIL import Image, ImageDraw; f = f"{G.R}/cache/gfx/akte_{__import__('hashlib').md5((text+str(wort)).encode()).hexdigest()[:10]}.png"; os.makedirs(os.path.dirname(f), exist_ok=True)
    im = G.paper(w, h, (250, 249, 244), 4, .8); d = ImageDraw.Draw(im); d.text((110, 120), text, font=G.F('inter7', 74), fill=(60, 66, 80)); d.line([(110, 232), (w-110, 232)], fill=(60, 66, 80), width=5); y = 330
    for t, s in wort: d.text((110, y), t, font=G.F('inter9', s), fill=(22, 26, 36)); y += int(s*1.34)
    y += 70
    for i in range(12):
        if y > h-160: break
        d.line([(110, y), (110+(w-220)*(.97, .91, .99, .62)[i % 4], y)], fill=(196, 199, 206), width=15); y += 62
    im.save(f); return f
HOCH = lambda: bogen('Gutachten', (('hoch-', 300), ('begabt', 300))); SCHW = lambda: bogen('Gutachten  Emil', (('schwach', 222), ('Bitte nicht', 170), ('überfordern', 170)))
def heft(note):
    from PIL import ImageDraw; f = f"{G.R}/cache/gfx/akte_heft{note}.png"; im = G.schulheft(text='Mathe\nEmil', size=235, lineatur='kariert', seed=2).copy()
    G.handwrite(im, (640, 800), note, 'hand7', 560, (205, 30, 34), None, seed=9); G.pen_circle(im, (790, 1160), 290, 275, (205, 30, 34), 17, 9); im.save(f); return f
@I_('s1', 's9', 's10')
def _(S, d):
    o = make('schulheft', img=heft(G.meta(d['img'])['data']['note'])); lay(o, 0, 0, yaw=-3); import props_insert as I; I._deko(S, .145, .15); stift(.03, -.128, yaw=6, farbe='#b02a2a'); kam(S, (.074, .002, .004), .165, 62, 0, 85, .12)
@I_('s2')
def _(S, d): T = mappe(S, 'Emil'); o = blatt(S, HOCH(), .200, d, yaw=-3, z=.0022, deko=False, breite=.245, fokus=(.5, .27), y=-.006, blur=.08)
@I_('s13')
def _(S, d): T = mappe(S, 'Emil'); o = blatt(S, SCHW(), .200, d, yaw=-4, z=.0022, deko=False, breite=.236, fokus=(.5, .32), y=-.006, blur=.08)
# ---- s15 / s16b: the sheet is turned over, then the task is written stroke by stroke; ink exists only where the pen tip has been
ZIFFERN = {'9': (.62, [[(.62, .24), (.46, .03), (.17, .05), (.02, .28), (.18, .49), (.46, .43), (.62, .22), (.63, .52), (.56, .80), (.40, 1.02)]]), '×': (.50, [[(0, .36), (.25, .60), (.50, .86)], [(.50, .34), (.26, .60), (.01, .88)]]), '(': (.28, [[(.28, -.10), (.08, .18), (0, .50), (.06, .84), (.27, 1.12)]]), ')': (.28, [[(0, -.10), (.20, .18), (.28, .50), (.22, .84), (.01, 1.12)]]),
    '8': (.54, [[(.50, .16), (.28, 0), (.06, .14), (.13, .36), (.40, .54), (.53, .78), (.28, 1.01), (.03, .80), (.14, .56), (.41, .37), (.50, .16)]]), '+': (.55, [[(0, .56), (.28, .55), (.55, .54)], [(.28, .28), (.28, .55), (.27, .84)]]), '5': (.52, [[(.10, .04), (.06, .42), (.30, .36), (.52, .58), (.43, .89), (.20, 1.01), (0, .90)], [(.10, .04), (.30, .02), (.54, 0)]]), '=': (.50, [[(0, .46), (.25, .45), (.50, .44)], [(0, .70), (.25, .69), (.50, .68)]])}
BW, BH, HZ = 1240, 1754, 140       # sheet in px, height of a digit
def zuege(text='9×(8+5)=', x=96, y=235):
    """-> strokes in px, in writing order: [(character number, points)]"""
    import numpy as np; from scipy.interpolate import CubicSpline; Z = []; lu = dict(zip('9×(8+5)=', (.40, .38, .17, .32, .32, .17, .38, 0)))
    for i, c in enumerate(text):
        b, L = ZIFFERN[c]
        for q in L: q = np.array(q, float); u = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]; k = CubicSpline(u, q)(np.linspace(0, u[-1], 80)); Z.append((i, np.c_[x+(k[:, 0]+(.5-k[:, 1])*.10)*HZ, y+k[:, 1]*HZ]))
        x += (b+lu[c])*HZ
    return Z
def plan(Z, a, b, ab=.055):
    """time table for the strokes between second a and b: [(start, end, points)]"""
    import numpy as np; L = [np.linalg.norm(np.diff(q, axis=0), axis=1).sum()**.7 for _, q in Z]; k = (b-a-ab*(len(Z)-1))/sum(L); P = []
    for (_, q), l in zip(Z, L): P.append((a, a+k*l, q)); a += k*l+ab
    return P
def tinte(fest, P, t):
    """picture of the back at second t, and the pen tip (px, height above the paper 0..1)"""
    import numpy as np, cv2; os.makedirs(f'{G.R}/cache/gfx', exist_ok=True); leer = leeres(); im = cv2.imread(leer).astype('f4'); m = np.zeros((BH*2, BW*2), 'u1'); q = P[0][2][0]; h = 1.
    def zug(p): cv2.polylines(m, [(p*2*16).round().astype(int)], False, 255, 26, cv2.LINE_AA, 4)
    [zug(p) for p in fest]; n = 0
    for i, (a, b, p) in enumerate(P):
        if t >= b: zug(p); q = p[-1]; h = 0.; n = i+1; e = b
        elif t >= a: u = (t-a)/(b-a); u = u*.6+u*u*(3-2*u)*.4; k = u*(len(p)-1); j = int(k); q = p[j]+(p[min(j+1, len(p)-1)]-p[j])*(k-j); zug(np.r_[p[:j+1], [q]]); h = 0.; n = -1; break
        else:
            if i: u = (t-e)/(a-e); u = u*u*(3-2*u); q = P[i-1][2][-1]*(1-u)+p[0]*u; h = .30*np.sin(np.pi*u)
            break
    m = cv2.GaussianBlur(cv2.resize(m, (BW, BH), interpolation=cv2.INTER_AREA), (0, 0), .8).astype('f4')[..., None]/255*.94; f = f"{G.R}/cache/gfx/akte_tinte_{__import__('hashlib').md5(m.tobytes()).hexdigest()[:10]}.png"
    if not os.path.exists(f): cv2.imwrite(f, (im*(1-m)+np.float32([140, 56, 36])*m).clip(0, 255).astype('u1'))
    return f, q, h
def leeres():
    f = f"{G.R}/cache/gfx/akte_rueckseite.png"
    if not os.path.exists(f): os.makedirs(os.path.dirname(f), exist_ok=True); G.paper(BW, BH, (250, 249, 244), 4, .8).save(f)
    return f
@I_('s15', 's16b')
def _(S, d):
    import bpy, numpy as np, props_bewegt as V; from mathutils import Vector, Matrix
    mappe(S, 'Emil'); o = blatt(S, leeres(), .19, d, yaw=-3, z=.0022, deko=False, breite=.232, fokus=(.52, .36), blur=.08); S.lage = o; o.hide_render = True; b, h = o['bw'], o['bh']; nx, ny = 64, 12
    me = bpy.data.meshes.new('wendeblatt'); q = [(i*(ny+1)+j, (i+1)*(ny+1)+j, (i+1)*(ny+1)+j+1, i*(ny+1)+j+1) for i in range(nx) for j in range(ny)]; n = (nx+1)*(ny+1); me.from_pydata([(0, 0, 0)]*2*n, [], q+[tuple(n+k for k in reversed(f)) for f in q]); uv = me.uv_layers.new(name='UVMap')
    me.materials.append(p.imgmat(SCHW(), 'papier')); me.materials.append(p.imgmat(leeres(), 'papier'))
    for f in me.polygons:
        f.use_smooth = True; f.material_index = int(f.index >= len(q))
        for l in f.loop_indices: v = me.loops[l].vertex_index; i, j = divmod(v % n, ny+1); uv.data[l].uv = (i/nx if v < n else 1-i/nx, j/ny)
    w = bpy.data.objects.new('wendeblatt', me); S.col.objects.link(w); M0 = o.matrix_world.to_3x3(); c = (ecke(o, 0, 0)+ecke(o, 1, 1))/2; Z0 = Matrix.Translation((c.x, c.y, .0022)) @ Matrix.Rotation(math.radians(-3), 4, 'Z')
    def form(t):
        """sheet at second t: tangent angles along the width, the left edge slides to the right while the right edge goes over"""
        wt = 58+44*V.weich(t, .40, 1.00)+78*V.weich(t, .98, 1.52); wr = 180*V.weich(t, .58, 1.30); g0 = .50*(1-V.weich(t, .42, .85)); s = np.linspace(0, 1, nx+1); g = np.clip((s-g0)/(1-g0), 0, 1); g = g*g*(3-2*g) if t < .42 else g*g*(3-2*g)*(1-V.weich(t, .42, .85))+g*V.weich(t, .42, .85); wt = max(wt, 0); a = np.radians(np.clip(wr+(wt-wr)*g, 0, 180)); am = (a[1:]+a[:-1])/2
        X = -b/2+b*V.weich(t, .52, 1.32)+np.r_[0, np.cumsum(np.cos(am))]*b/nx; Z = np.r_[0, np.cumsum(np.sin(am))]*b/nx; return X, Z, a
    def setze(t):
        X, Z, a = form(t); y = np.linspace(-h/2, h/2, ny+1); P = np.stack([np.repeat(X, ny+1), np.tile(y, nx+1), np.repeat(Z, ny+1)], 1); N = np.repeat(np.stack([-np.sin(a), 0*a, np.cos(a)], 1), ny+1, 0); P[:, 2] += .0004; me.vertices.foreach_set('co', np.r_[P+N*.00012, P-N*.00012].astype('f4').ravel()); me.update()
        k = -4; A = a[k]; return Matrix.Translation((X[k], -h/2+.020, Z[k]+.0004)) @ Matrix.Rotation(-A, 4, 'Y')       # frame at the grip: x along the sheet, z = front side
    w.matrix_world = Z0; S.wenden = setze; S.Z0 = Z0; g0 = Z0 @ setze(0); S.griff0 = g0; R = g0.to_3x3(); q = lambda *v: tuple(g0 @ Vector(v))
    S.dreher = V.neue(lambda: hand({1: q(.002, .004, .0095), 2: q(-.004, .012, -.0115), 3: q(-.024, .014, -.0125), 4: q(-.043, .006, -.0130)}, q(.004, -.125, -.020), tuple(R @ Vector((-.10, 1, .12))), tuple(R @ Vector((-.1, 0, 1))), wer(S, d, 'ruth'), curl={5: (0, 34, 44, 26)}))[0]
    for x in S.dreher:          # the second hand would throw the skin of the first one away (same names)
        for m in x.data.materials if x.type == 'MESH' else ():
            if m and not m.name.startswith('dreher_'): m.name = 'dreher_'+m.name
        x.name = 'dreher_'+x.name
    t = ecke(o, .40, .60); S.schreibhand = V.neue(lambda: schreiben(S, (t.x, t.y, .0042), wer(S, d, 'ruth')))[0]
def schrift(S, fest, P, an, weg):
    """moves the writing hand; an = (start, end) of the way in, weg = second from which it relaxes"""
    import props_bewegt as V; from mathutils import Matrix, Vector; F = V.fest(S.schreibhand); t0 = ecke(S.lage, .40, .60); leer = leeres()
    def f(t):
        if t < an[0]: V.setze(F, Matrix.Translation((0, -2, 0))); V.bild(leer, leer); return
        bi, q, h = tinte(fest, P, t); V.bild(leer, bi); g = 1-V.weich(t, *an); h = h if t >= P[0][0] else 0; r = V.weich(t, weg, weg+.3)
        V.setze(F, Matrix.Translation(ecke(S.lage, q[0]/BW, q[1]/BH)-t0+Vector((.13*g+.010*r, -.20*g-.012*r, .0105*h+.022*min(1, g*3)+.007*r))))
    return f
def zeit(l, w): T = json.load(open(f'{H}/{SL}.timing.json')); return T['lines'][l]['words'][w]
def b15(S, d, rec):
    """hand lifts the right edge, sheet goes over (blank back), pen writes 9 × on 'schreibt'"""
    import props_bewegt as V; from mathutils import Matrix
    T = json.load(open(f'{H}/{SL}.timing.json'))['shots']['s15']; a, b = T; Z = zuege(); P = plan([z for z in Z if z[0] < 2], zeit('l16', -1)['start']-a-.05, b-a-.12); st = schrift(S, [], P, (1.58, P[0][0]), 99); F = V.fest(S.dreher); i0 = S.griff0.inverted()
    def set_(n):
        t = n/24; g = S.Z0 @ S.wenden(min(t, 1.02)); S.wenden(t); r = V.ein(t, .98, 1.45); st(t); V.setze(F, Matrix.Translation((.05*r, -.42*r, -.02*r)) @ g @ i0 if t < 1.5 else Matrix.Translation((0, -2, 0))); return 'vorher' if t <= .40 else 'liegt' if 1.53 < t < 1.58 else None
    return list(range(round((b-a)*24)+1)), set_, None
def b16(S, d, rec):
    """the pen goes on: (8 + 5) ="""
    import props_bewegt as V; from mathutils import Matrix; V.setze(V.fest(S.dreher), Matrix.Translation((0, -2, 0))); S.wenden(9)
    T = json.load(open(f'{H}/{SL}.timing.json'))['shots']['s16']; a, b = T; Z = zuege(); st = schrift(S, [q for i, q in Z if i < 2], plan([z for z in Z if z[0] > 1], .86, b-a-.22), (-2, -1), b-a-.20); return list(range(19, round((b-a)*24)+1)), lambda n: st(n/24), (0, 1, .36, 1)
@I_('s18')
def _(S, d):
    a = blatt(S, HOCH(), .125, d, yaw=2, x=-.069, kamera=False); b = blatt(S, SCHW(), .125, d, yaw=-3, x=.069, kamera=False); kam(S, (0, .022, .002), .280, 66, 0, 85, .08)
@I_('s19')
def _(S, d): mappe(S, 'Mia', offen=False); flach(S, (.030, -.045), wer(S, d, 'ruth'), z=.0068); kam(S, (.01, .035, .008), .285, 55, 0, 85, .10); import props_insert as I; I._deko(S, .20, .24)
if __name__ == '__main__':
    A = [a for a in sys.argv[1:] if '=' not in a]; O = dict(a.split('=') for a in sys.argv[1:] if '=' in a); e = json.load(open(f'{H}/{SL}.json'))
    if O.get('film'):       # moving close-ups: s15 | s16b film=1 [nur=0,40]   (numbers = pictures, 24 per second)
        import props_bewegt as V; V.B[SL+'/s15'] = b15; V.B[SL+'/s16b'] = b16; i = next(q for q in e['shots'] if q['id'] == 's15')['insert']
        for q in A: V.film(dict(slug=SL, shot=q, insert=i), f"{O.get('out', F+'/inserts')}/{SL}/{q}", int(O.get('w', 720)), int(O.get('spp', 16)), [int(x) for x in O['nur'].split(',')] if 'nur' in O else None)
        sys.exit()
    for s in e['shots']:
        if s['type'] == 'insert' and (not A or s['id'] in A):
            try: N.eins(dict(slug=SL, shot=s['id'], insert=s['insert']), f"{O.get('out', F+'/inserts')}/{SL}/{s['id']}.jpg", int(O.get('w', 720)), int(O.get('spp', 24))); print('OK', s['id'], flush=True)
            except Exception: import traceback; traceback.print_exc(); print('FEHLER', s['id'], flush=True)
