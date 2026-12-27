"""Warum Druckertinte so teuer ist. Models: teile.py (unit 1 dm); rooms in metres, printer scaled by .1"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from teile import *
import teile
E_ = Vector
def ruckweise(P, takt=3):             # paper feed: moves two frames, rests one
    def fn(f): k = math.floor(f/takt)*takt; return kurve(P, k+min(1, (f-k)/(takt-1))*takt)
    return fn
# ================================================================= room
def zimmer():
    studio('#cfe9f4', '#f3fafc', s=1., mitte=(0, .2, 1.0), key=.40, fuell=.62, kante=.6)
    wa = mat('wand', '#9fd3e6', .85, relief=.04, korn=20); box((5, .1, 3), (0, 1.75, 1.5), wa, 0); ho = mat('tischholz', '#d79a5b', .42, relief=.12, korn=7, fleck=.35, lack=.15)
    box((1.7, .80, .04), (0, .10, .72), ho, .012); [box((.05, .05, .70), (x, y, .35), mat('tischbein', '#f4f5f6', .5), .008) for x in (-.8, .8) for y in (-.24, .44)]
    box((1.58, .02, .52), (0, -.20, .44), mat('blende', '#6fb3cc', .6), .006)
    box((.62, .035, .46), (.42, 1.68, 1.52), mat('rahmen', '#ffffff', .4), .01); box((.52, .02, .36), (.42, 1.66, 1.52), mat('bild', '#ffcf4a', .7), 0); kugel(.09, (.50, 1.645, 1.56), mat('sonne', '#f0643c', .7), (1, .08, 1)); kugel(.24, (.34, 1.645, 1.33), mat('huegel', '#2f8f86', .7), (1, .04, .42))
    box((1.0, .24, .03), (-.75, 1.60, 1.46), ho, .006)
    for i, (f, h) in enumerate((('#e0483e', .24), ('#2f6fd0', .21), ('#f4f1e6', .25), ('#2f9c74', .22), ('#f2b632', .20))): box((.045, .17, h), (-1.05+.05*i, 1.60, 1.475+h/2), mat(f'buch{i}', f, .6), .004)
    dreh([(0, 0), (.055, 0), (.075, .13), (.067, .13), (.05, .10), (0, .10)], mat('topf', '#f4f5f6', .4), 40, loc=(-.52, 1.58, 1.476)); rg = random.Random(3)
    for i in range(13): a = i*2.4; l = rg.uniform(.12, .22); schlauch([(-.52, 1.58, 1.58), (-.52+.03*math.cos(a), 1.58+.03*math.sin(a), 1.58+l*.7), (-.52+l*.6*math.cos(a), 1.58+l*.35*math.sin(a), 1.58+l)], .010, mat('blattgruen', '#3aa552', .5), [.6, 1.3, .1])
def karim_sitzt(t, y=.50, dr=0):
    import motion as Mo; from actors import eyes
    h = mensch('karim', None, 'sitzt', loc=(0, y), dreh=dr); Mo.idle(h, 0, t.N, seed=4); e = eyes(h); gesichtslicht(e, .8); return h, e, Mo
def tischdrucker(zustaende, aus, **k):
    D = drucker(zustaende, **k); p = papier(aus); p.parent = D['g']; p.matrix_parent_inverse = Matrix(); D['g'].scale = (.1,)*3; D['g'].location = (0, -.02, .741); return D
def ruetteln(g, bis, loc, st=.0012, N=80):
    for f in range(1, N+1): s = st*bis(f); g.location = E_(loc)+E_((s*math.sin(f*2.6), s*.5*math.sin(f*3.9), abs(s)*.8*math.sin(f*5.1))); g.keyframe_insert('location', frame=f)
def s1(t):          # the sheet rattles out, jams on "Schwarz"; the display asks for blue
    zimmer(); sw, bl, dk = t.wort('Schwarz'), t.wort('Blau'), t.wort('drucken')+6; h, e, Mo = karim_sitzt(t)
    aus = ruckweise([(1, .45), (sw, 1.62), (sw+3, 1.62), (sw+5, 1.50), (sw+8, 1.66), (sw+11, 1.52), (sw+15, 1.60), (dk, 1.60), (dk+3, 1.72), (dk+6, 1.58), (dk+9, 1.70), (dk+12, 1.60), (200, 1.60)]); D = tischdrucker([(1, 'druckt'), (bl, 'blau')], aus)
    ruetteln(D['g'], lambda f: 1 if f < sw else 1.8*math.exp(-abs(f-sw-6)/6)+1.6*math.exp(-abs(f-dk-5)/5), (0, -.02, .741), N=t.N)
    for f in range(1, t.N+1): D['walzen'].rotation_euler = (min(f, sw+12)*.35, 0, 0); D['walzen'].keyframe_insert('rotation_euler', frame=f)
    Mo.set_pose(h, 'haende_tisch', 0, table=.74); Mo.set_pose(h, 'haende_tisch', bl-6, 8, table=.74, lean=9); Mo.emotion(h, 'neutral', 0); Mo.emotion(h, 'misstrauisch', sw+4); Mo.emotion(h, 'geschockt', bl+1, 1.6); Mo.look(h, (0, -.17, .84), 0); Mo.look(h, (.03, -3, e[2]), bl+7)
    kamera([(1, (.15, -.80, 1.10), (.0, -.17, .800)), (sw+4, (.12, -.72, 1.07), (.0, -.17, .810)), (dk, (.09, -.74, 1.07), (0, -.15, .835)), (bl-2, (.04, -1.33, 1.12), (0, .01, .895)), (t.N, (.02, -1.23, 1.12), (0, .02, .908))], 50)
# ================================================================= money
def muenzen_(n, r=.30, h=.075): return teilt(muenze_netz(r, h), n, 'muenze')
def s2(t):          # scales: four cartridges with coins outweigh the printer
    studio(s=2.6, mitte=(0, 0, 1.6), key=.72, fuell=.7); pa, me = t.wort('Patronen'), t.wort('mehr'); w = mat('waage', '#f4f6f8', .32, lack=.3); mt = mat('waage2', '#ff5a36', .35, lack=.3); H = 3.05; A = 1.12
    dreh([(0, -.55), (.95, -.55), (1.0, -.50), (.95, -.40), (.35, -.30), (.13, -.05), (.10, .4), (.10, H-.15), (.16, H-.05), (.16, H+.10), (0, H+.18)], w, 64, 'fuss'); zyl(.13, .34, (0, -.02, H), mt, 'y')
    b = prisma(rund([(-A-.10, -.05), (0, -.12), (A+.10, -.05), (A+.10, .05), (0, .13), (-A-.10, .05)], .05), -.06, .06, w, 'y', .02); bg = gruppe([b], (0, 0, H), 'balken'); b.location = (0, 0, 0); b.matrix_parent_inverse = Matrix()
    def schale(x):
        s = dreh([(0, 0), (.80, .0), (.90, .05), (.94, .13), (.89, .13), (.86, .08), (.78, .045), (0, .045)], w, 72, 'schale'); q = [schlauch([(0, 0, 1.92), (.90*math.cos(a), .90*math.sin(a), .12)], .014, stahl()) for a in (pi/2, pi/2+2.094, pi/2+4.189)]; k = [kugel(.06, (0, 0, 1.94), mt, sub=3)]; return gruppe([s]+q+k, name='schale')
    L, R = schale(-1), schale(1); D = drucker(ablage=False); D['g'].scale = (.37,)*3; D['g'].location = (0, .0, .05); D['g'].rotation_euler.z = math.radians(14); D['g'].parent = L
    W = [(1, 14), (pa, 13), (pa+4, 11.5), (pa+10, 9), (pa+16, 6), (pa+22, 4), (me-1, 3)]
    def neig(f): return kurve(W, f)+.6*sum(math.sin((f-q)*1.1)*math.exp(-(f-q)/4) for q in (pa+3, pa+9, pa+15, pa+21) if f > q) if f < me else 3-19*rampe(f, me, me+5)+5.5*feder(f, me+5, 6, .62)-5.5*rampe(f, me+3, me+5)*(f < me+5)
    def bew(f):
        a = math.radians(neig(f)); bg.rotation_euler = (0, -a, 0); c, s = math.cos(a)*A, math.sin(a)*A
        for q, sg in ((L, -1), (R, 1)): q.location = (sg*c, 0, H-1.94+sg*s)
        for q, sg in ((L, -1), (R, 1)): v = (neig(f+1)-neig(f-1))*.002; q.rotation_euler = (0, -v, 0); q.location = (sg*c+1.94*math.sin(v), 0, H+sg*s-1.94*math.cos(v))
        D['g'].location.z = .05+.22*max(0, math.sin((f-me-4)/9*pi) if me+4 < f < me+13 else 0)
    jedesbild(bew); M_ = muenzen_(12, .19, .05); C = []; PL = [(-.50, .16), (-.17, .02), (.17, .16), (.50, .02)]
    for i, fa in enumerate(('schwarz', 'blau', 'rot', 'gelb')):
        p = patrone(fa); p.scale = (.86,)*3; p.parent = R; f = pa+i*6-2; x, y = PL[i]; z = math.radians((8, -10, 6, -7)[i]); key(p, 'location', [(1, (x, y, 6)), (f-8, (x, y, 6)), (f+3, (x, y, .05)), (f+5, (x, y, .12)), (f+7, (x, y, .05))], 'rein'); key(p, 'rotation_euler', [(f-3, (.5, .4, z+.6)), (f+3, (0, 0, z))], 'linear')
        for k in range(3): c = M_[i*3+k]; c.parent = R; q = f+3+k; cx, cy = x*1.05+(.02 if k % 2 else -.02), -.42-(i % 2)*.12; zz = .05+.05*k; key(c, 'location', [(1, (cx, cy, 6)), (q-8, (cx, cy, 6)), (q+3, (cx, cy, zz)), (q+4, (cx, cy, zz+.05)), (q+6, (cx, cy, zz))], 'rein'); c.rotation_euler = (0, 0, random.uniform(-.7, .7))
    kamera([(1, (.5, -9.6, 3.5), (0, 0, 1.14)), (me-1, (.2, -9.3, 3.3), (0, 0, 1.16)), (me+6, (-.1, -9.3, 3.0), (0, 0, 1.20)), (t.N, (-.2, -9.0, 2.9), (0, 0, 1.22))], 44)
# ================================================================= the cartridge
def patronenlicht(m=(0, 0, .3)): return studio(s=.55, mitte=m, key=1.0, fuell=.95, kante=1.2)
def s3(t):          # cut open: shell, sponge
    patronenlicht(); inn, vi, pl, di, sc = (t.wort(w) for w in ('Innen', 'viel', 'Plastik', 'dicker', 'Schwamm')); P = patrone_schnitt(); P['g'].location.z = .02
    li = box((.47, .012, .012), (0, -.19, .74), mat('schnittlinie', '#ffffff', leucht=6.), 0); lj = box((.012, .40, .012), (.215, 0, .74), mat('schnittlinie'), 0); key(li, 'location', [(1, (0, -.19, .72)), (inn+7, (0, -.19, -.02))], 'linear'); zeigen([li, lj], [(1, True), (inn+7, False)]); key(lj, 'location', [(1, (.211, 0, .72)), (inn+7, (.211, 0, -.02))], 'linear')
    key(P['vorn'], 'location', [(1, (0, 0, 0)), (inn+6, (0, 0, 0)), (inn+10, (-.06, -.16, 0)), (inn+17, (-.62, -.42, -.10))], 'rein'); key(P['vorn'], 'rotation_euler', [(1, (0, 0, 0)), (inn+6, (0, 0, 0)), (inn+17, (.15, -.25, 1.5))], 'rein')
    leuchten(P['sf'], [(1, 0), (vi-2, 0), (vi+3, .95), (vi+8, .25), (pl+3, .95), (pl+10, .2), (di, 0)])
    def sw(f): P['schwamm'](druck=.95*rampe(f, sc-2, sc+4)*(1-.0*f)-.12*feder(f, sc+4, 3, 1.3), dreh=0, fuell=.42, dick=1.4*rampe(f, di-6, di+3)*(1-rampe(f, sc-2, sc+2))+.25*math.sin(f*.35)*(f > vi))
    jedesbild(sw); kamera([(1, (.62, -2.05, .52), (0, 0, .33)), (inn+8, (.50, -1.95, .50), (0, 0, .32)), (t.N, (.34, -1.52, .42), (.0, 0, .325))], 58)
def s4(t):          # the sponge wrings itself out: 4 ml do not fill a teaspoon
    patronenlicht((0, 0, -.1)); vi, ml, ti, mal, te = t.wort('vier'), t.wort('Milliliter'), t.wort('Tinte'), t.wort('mal'), t.wort('Teelöffel'); P = patrone_schnitt(); P['g'].location.z = .02; bpy.data.objects.remove(P['vorn'].children[0]); [setattr(o, 'hide_render', True) for o in P['vorn'].children]
    Z = -.62; lf = loeffel(); see, pegel = loeffelsee(); [setattr(o, 'visible_glossy', False) for o in P['g'].children_recursive]; G = gruppe([lf, see], (0, 0, 0)); G.location = (0, .021, Z); G.rotation_euler = (0, 0, math.radians(-14)); a, z = ml-3, ti+17                      # thread from a to z
    fad = dreh([(0, 0), (.0150, 0), (.0105, -.05), (.0085, -.3), (.0095, -.85), (.012, -1.), (0, -1.)][::-1], tinte(), 20, 'faden'); fad.location = (0, .021, .02)
    tr = teilt(kugel(1, m=tinte(), sub=3).data, 3, 'tropfen'); kug = [o for o in bpy.data.objects if o.name.startswith('kugel')]; [bpy.data.objects.remove(o) for o in kug]; fall = (te-7, te+2)
    def bew(f):
        dr = rampe(f, vi-6, ml+5)*.95+.05*math.sin(f*.7)*(ml < f < z+10); P['schwamm'](druck=.95*(1-rampe(f, 1, 9)) if f < 12 else 0, dreh=dr*(1-.35*rampe(f, z+8, z+22)), fuell=.42-.75*rampe(f, ml, z))
        L = .60+.075; q = (min(1, max(0, (f-a)/5))**1.6)*L; o = min(L, max(0, (f-z)/5)**2*L); fad.scale = (1+.12*math.sin(f*1.9), 1+.12*math.sin(f*1.3), max(1e-4, q-o)); fad.location.z = .02-o; fad.hide_render = f < a or o >= L-.01
        v = .8*min(1, max(0, (f-a-5)/(z-a))); pegel(max(.02, .74*math.sqrt(v/.8)), math.sin(f*1.7)*(1 if a+5 < f < z+6 else 0)+1.5*sum(feder(f, d+5, 3, 1.6) for d in fall))
        for i, o_ in enumerate(tr):
            if i < 2:                      # two last drops swell under the nozzle and fall
                d = fall[i]; g_ = max(0, min(1, (f-d+7)/6)); s = .019*g_; zz = .012-.004*g_ if f < d else .008-.02*(f-d)**2*1.05
                if zz < Z-.02: s = 0
                o_.location = (0, .021, zz); o_.scale = (s, s, s*(1.15 if f < d else 1.35)) if s > 0 else (1e-5,)*3
            else: o_.scale = (1e-5,)*3
    from common import area; q = area(E_((.1, 1.5, .55)), E_((0, 0, Z)), 1.0, 1.6, (.9, .96, 1), 'glanz'); q.visible_camera = False
    jedesbild(bew); kamera([(1, (.34, -1.52, .42), (.0, 0, .325)), (vi-2, (.30, -1.50, .40), (0, 0, .30)), (ti-4, (.22, -2.0, .22), (.02, 0, -.30)), (ti+16, (.18, -1.75, .16), (.05, 0, -.56)), (t.N, (.14, -1.36, .20), (.02, 0, -.66))], 58)
def s5(t):          # one litre against a tower of coins
    studio(s=1.9, mitte=(.4, 0, 1.2)); ho, li, mh, ta = (t.wort(w) for w in ('Hochgerechnet', 'Liter', 'mehrere', 'tausend')); X = -.52; J = becher(); J.location = (X, 0, 0); J.rotation_euler.z = math.radians(180); sp = 1.55; z0 = .10
    ink = dreh([(0, 0), (.505, 0), (.53, .03), (.548, 1.0), (0, 1.0)], tinte(), 72, 'fuellung'); ink.location = (X, 0, z0); st = zyl(.085, 1, (X, 0, 0), tinte(), n=32); sg = li+1
    zyl(1.75, .36, (.05, 0, -.185), mat('sockel', '#58b4ea', .5, lack=.1), kante=.05)
    def bew(f):
        h = .07+(sp-z0-.07)*rampe(f, ho-2, sg+3); ink.scale = (1, 1, h); q = 0 if f < sg else ((f-sg)/5)**2*3.4; o = 4.6; u = z0+h-.02; st.scale = (1+.15*math.sin(f*1.4), 1+.15*math.sin(f*2.1), max(1e-4, o-q-u)); st.location.z = (o-q+u)/2; st.hide_render = o-q-u < .02
    jedesbild(bew); n = 44; r = .33; hc = .094; C = muenzen_(n, r, hc-.006); rg = random.Random(5); f0, f1 = mh-14, t.N-8
    ph = [rg.uniform(0, 6.3) for _ in C]; ox = [rg.uniform(-.02, .02) for _ in C]; oy = [rg.uniform(-.02, .02) for _ in C]; ank = [f0+(f1-f0)*(i/(n-1))**.75 for i in range(n)]
    def turm(f):
        am = .07*rampe(f, ta, ta+14)
        for i, c in enumerate(C):
            z = i*hc; q = ank[i]-f; w = am*(z/3)**1.6*math.sin((f-ta)*.33)
            if q > 0: z += .055*q*q+.1*q
            c.location = (.62+ox[i]+w, oy[i], z); c.rotation_euler = (.0, am*1.2*(i*hc/3)*math.sin((f-ta)*.33)*.5, ph[i]); c.hide_render = q > 8
    jedesbild(turm)
    kamera([(1, (.3, -5.9, 2.4), (X+.10, 0, .52)), (li, (.45, -7.2, 2.6), (-.12, 0, .72)), (ta, (.45, -8.2, 2.9), (.02, 0, .95)), (t.N, (.40, -9.6, 3.2), (.05, 0, 1.55))], 58)
def s6(t):          # the printer is the bait
    CL = eval(os.environ.get('CL', '(0, -14, 0)')); AZ = float(os.environ.get('AZ', '.13'))      # height of the reaching hands
    studio(s=1.1, mitte=(0, -.1, 1.75), key=.85, fuell=.8); tr, ko = t.wort('Trick'), t.wort('Köder'); import motion as Mo; from actors import eyes
    D = drucker(ablage=False); g = D['g']; bpy.context.view_layer.update(); H = angelhaken(); a = Matrix.Translation((0, 0, 0)); K = math.radians(9)
    g.rotation_euler = (K, 0, 0); S = Matrix.Rotation(K, 3, 'X') @ E_((0, -1.72, .52)); H.location = (0, 0, 0); g.location = E_((0, .36, -.02))-S; sn = schlauch([(0, 0, 2.42), (0, 0, 14)], .018, mat('schnur', '#ffffff', .4, leucht=.3)); G = gruppe([H, g, sn], (0, 0, 0), 'angel'); G.scale = (.1,)*3
    h = mensch('karim', None, loc=(-.065, .16)); Mo.idle(h, 0, t.N, seed=4); e = eyes(h); gesichtslicht(e, .9); zi = E_((0, -.10, 2.05))
    def bew(f):
        z = 1.885+.55*(1-rampe(f, -8, 13))+.05*feder(f, 13, 6, .6)+.03*math.sin(f*.21); 
        if f > ko+2: z += .150*rampe(f, ko, ko+4)+.030*feder(f, ko+4, 4, 1.5)
        P_ = E_((0, -.12, z)); sw = math.radians(7)*math.sin(f*.24)*(1-.6*rampe(f, ko, ko+4)); G.rotation_euler = (0, sw, math.radians(12)*math.sin(f*.13+.6)); G.location = P_
    kr = h.parts['shirtcollar']; kr.hide_render = kr.hide_viewport = True      # raised arms push the shirt collar into the neck: pullover only in this shot
    jedesbild(bew); sp = lambda q, z: dict(space='sh', at=(q, -.30, z), dir=(-.10, -.38, 1), palm=(-1, -.1, .1), pole=(.8, -.2, -.6), curl=(20, 26, 32, 38), thumb=(8, 14, 16), thumb_in=10, joints=(1., 1.1, .8), spread=1)
    Mo.set_pose(h, 'steht', 0, head=(-16, 0, 0)); Mo.set_pose(h, 'steht', ko-3, 6, head=(-20, 0, 0), clav=CL, arm_L=sp(.02, AZ), arm_R=sp(.02, AZ-.012)); Mo.emotion(h, 'freundlich', 0); Mo.emotion(h, 'strahlt', tr+8, 1.3); Mo.look(h, (0, -.25, 1.95), 0)
    z0 = h.rig.location.z; key(h.rig, 'location', [(1, z0), (ko-4, z0), (ko-1, z0-.03), (ko+4, z0+.06), (t.N, z0+.05)], 'weich', 2)
    kamera([(1, (.10, -2.05, 1.72), (0, 0, 1.70)), (ko-2, (.06, -1.95, 1.72), (0, 0, 1.70)), (t.N, (-.04, -1.98, 1.74), (0, 0, 1.735))], 62)
def s7(t):          # cheap, sometimes at a loss: it spits out coins
    studio(s=2.6, mitte=(0, -.5, .6), key=.7, fuell=.7); bi, ve = t.wort('billig'), t.wort('Verlust'); ho = mat('regal', '#e7b273', .45, relief=.12, korn=1.2, fleck=.3, lack=.1); box((9, 3.7, .22), (0, -.15, -.11), ho, .03); box((9, .12, 9), (0, 1.75, 1.), mat('regalwand', '#8fd0ee', .8), 0); box((9, 3.7, .22), (0, -.15, 3.6), ho, .03)
    D = drucker(ablage=False); g = D['g']; g.location = (0, .15, 0); ro = mat('schildrot', '#e3182d', .45); ws = mat('schildweiss', '#ffffff', .5); sz = -1.12; sy = -2.09
    tafel = lambda n: prisma(rund([(-1.45, -.80), (1.45, -.80), (1.45, .80), (-1.45, .80)], .12), -.025, .025, n, 'y', .01)
    a = tafel(ws); a.location = (0, sy, sz); ta = schrift('49 €', 1.12, ro, (0, sy-.03, sz-.02), .01); b = tafel(ws); b.location = (0, -.055, -.80); tb = schrift('79 €', 1.12, mat('schildgrau', '#2b2f36', .5), (0, -.085, -.82), .01); ob = E_((0, sy, sz+.80)); kl = gruppe([], tuple(ob), 'klappschild'); [setattr(o, 'parent', kl) for o in (b, tb)]
    for x in (-.6, .6): bpy.ops.mesh.primitive_torus_add(major_radius=.10, minor_radius=.022, location=(x, sy-.02, sz+.82), rotation=(0, pi/2, 0)); bpy.context.object.data.materials.append(stahl())
    for x in (-.6, .6): box((.10, .04, .30), (x, sy+.02, sz+.96), stahl(), .01)
    SW = gruppe([o for o in bpy.data.objects if o.name.startswith('Torus')]+[a, ta, kl], tuple(ob), 'schild')
    def bew(f):
        w = 0 if f < bi-1 else 178*rampe(f, bi-1, bi+5)+0; kl.rotation_euler = (-math.radians(w), 0, 0); zu = f > bi+5; b.hide_render = tb.hide_render = zu; SW.rotation_euler = (math.radians(5)*feder(f, bi+3, 9, .5)+math.radians(3.)*math.sin(f*.3), 0, math.radians(0))
        k = 1.0*(feder(f, ve-1, 7, 2.2)); g.rotation_euler = (math.radians(5)*rampe(f, ve-6, ve-1)*(1-rampe(f, ve+12, ve+18))-math.radians(1.4)*k, 0, math.radians(.8)*math.sin(f*.33)); D['walzen'].rotation_euler.x = -.5*max(0, f-ve+3)
    jedesbild(bew); n = 20; C = muenzen_(n, .22, .06); rg = random.Random(8); B = []
    for i in range(n):                                     # small bounce simulation: board top z = 0 up to y = -2.0
        s = ve-4+int(i*.95); p = E_((rg.uniform(-.85, .85), -1.45, .46)); v = E_((rg.uniform(-.045, .045), -rg.uniform(.085, .15), rg.uniform(.01, .07))); w = E_((rg.uniform(.25, .5), rg.uniform(-.2, .2), rg.uniform(-.2, .2))); r = E_((rg.uniform(0, 3), 0, 0)); T = {}
        for f in range(1, t.N+1):
            if f >= s:
                p = p+v; v.z -= .021; r = r+w
                if p.z < .10 and p.y > -2.02 and v.z < 0: v.z *= -.42; p.z = .10; w = w*.8
            T[f] = (p.copy(), r.copy(), f >= s)
        B.append(T)
    def mz(f):
        for c, T in zip(C, B): p, r, da = T[min(t.N, max(1, f))]; c.location = p; c.rotation_euler = r; c.hide_render = not da
    jedesbild(mz); kamera([(1, (-2.0, -11.6, 2.6), (0, -.4, -.70)), (bi+8, (-.8, -11.0, 2.2), (0, -.4, -.70)), (t.N, (1.8, -10.6, 2.3), (0, -.4, -.70))], 42)
def s8(t):          # conveyor feeds the printer, every bite pays
    studio(s=3., mitte=(0, -1, .4), key=.7, fuell=.7); da, p1, p2 = t.wort('danach'), t.wort('Patrone'), t.wort('Patrone', 1); D = drucker(ablage=False, hohl=True); D['g'].location = (0, 0, 0); X = -.62; zb = 1.02; y0, y1 = -7.2, -1.98
    so = mat('sockel', '#58b4ea', .5, lack=.1); box((5.4, 4.2, .5), (0, .15, -.26), so, .08); box((3.2, 2.3, .5), (1.6, -2.9, -1.35), so, .08)
    gm = mat('band', '#30353d', .7, relief=.1, korn=30); al = mat('bandrahmen', '#ff8a1e', .35, lack=.3); L = y1-y0; box((1.42, L, .05), (X, (y0+y1)/2, zb-.03), gm, .01); [zyl(.13, 1.44, (X, y, zb-.13), gm, 'x', n=40) for y in (y0, y1)]; box((1.42, L, .05), (X, (y0+y1)/2, zb-.235), gm, .01); [box((.09, L+.12, .24), (X+s*.77, (y0+y1)/2, zb-.10), al, .03) for s in (-1, 1)]; [box((.10, .10, 1.4), (X+s*.77, -2.4, .25), stahl(), .01) for s in (-1, 1)]
    ns = 16; lst = teilt(box((1.36, .05, .035), (0, 0, 0), mat('steg', '#4a525d', .6), .01).data, ns, 'steg'); [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.name.startswith('box') and o.data == lst[0].data]
    A = 1.45; v = (1.55*1.0)/(p2-p1)                       # one cartridge spacing per bite
    bis = [p1-(p2-p1), p1, p2]; ank = lambda k: p1+(k-1)*(p2-p1); fa = ['rot', 'blau', 'gelb', 'schwarz', 'rot']; K = [patrone(q) for q in fa]
    for p in K: p.scale = (1.55,)*3
    weg = lambda f: v*(f-p1)
    def bew(f):
        s = weg(f)
        for i, o in enumerate(lst): o.location = (X, y0+((s+i*L/ns) % L), zb+.01)
        for k, p in enumerate(K):
            fb = ank(k)+2; y = y1+.10+v*(f-fb)+0; q = f-(fb-3)
            if q <= 0: p.location = (X, y, zb+.02); p.rotation_euler = (.02*math.sin(f*.9+k), .025*math.sin(f*.7+k), math.radians(10*(-1)**k)); p.hide_render = False
            else: u = q/6; p.location = (X, y1-.0+u*1.9, zb+.02+.32*math.sin(pi*min(1, u*1.05))-.5*u*u); p.rotation_euler = (-1.3*u, 0, 0); p.hide_render = u > 1
        o = 0.
        for k in range(-1, 6): fb = ank(k)+2; o = max(o, rampe(f, fb-9, fb-3)*(1-rampe(f, fb+3, fb+5)))
        D['deckel'].rotation_euler = (-math.radians(34*o+4), 0, 0); sq = sum(feder(f, ank(k)+7, 4, 1.4) for k in range(-1, 5) if f >= ank(k)+7 and f < ank(k)+17); D['g'].scale = (1+.012*sq, 1+.012*sq, 1-.028*sq)
    jedesbild(bew); gx, gy, gz = 1.55, -2.95, -1.09; gl = dreh([(0, 0), (.62, 0), (.68, .06), (.68, 1.05), (.60, 1.18), (.60, 1.32), (.65, 1.36), (.60, 1.38), (.55, 1.32), (.55, 1.16), (.63, 1.03), (.63, .08), (0, .06)], klar('glas', '#fdfeff', .03, .9, '#cfe3ee'), 72, loc=(gx, gy, gz))
    C = muenzen_(17, .25, .07); rg = random.Random(4); R = [(gx+rg.uniform(-.3, .3), gy+rg.uniform(-.3, .3), gz+.08+.052*i, rg.uniform(-.35, .35), rg.uniform(-.35, .35), rg.uniform(0, 6)) for i in range(17)]; st = [-1]*11+[p1-4, p1+4, p1+7, p2+3, p2+5, p2+7]
    def mz(f):
        for c, q, s in zip(C, R, st):
            z = E_(q[:3]); a = E_((.75, -1.72, .48)); u = min(1, max(0, (f-s)/9)) if s > 0 else 1; c.location = a.lerp(z, u)+E_((0, 0, 1.15*4*u*(1-u)*.75+.3*u*(1-u))); c.rotation_euler = (q[3]+(1-u)*9, q[4], q[5]); c.hide_render = f < s
    jedesbild(mz); kamera([(1, (3.4, -12.6, 6.0), (.10, -1.7, -.30)), (t.N, (2.2, -11.6, 5.2), (.10, -1.6, -.30))], 44)
def s9(t):          # the chip is checked and the foreign cartridge thrown out
    studio(s=.55, mitte=(.1, 0, .36), key=.62, fuell=.6, kante=.9); ch, fr, au = t.wort('Chip'), t.wort('Fremdtinte'), t.wort('aussperren'); p = patrone('weiss', kontakte=False, etikett=False); y = -KT/2; cx, cz = .055, .40; gm = mat('platine', '#12a150', .35, lack=.7); O = [p, box((.205, .010, .165), (cx, y-.005, cz), gm, .004)]; pads = []
    for j in range(5): m = mat(f'chipgold{j}', '#ffc44a', .22, 1., leucht=.001); O.append(box((.150, .006, .017), (cx+.012, y-.012, cz-.058+.029*j), m, .002)); pads.append(m)
    O += [box((.034, .008, .10), (cx-.082, y-.012, cz), mat('chipkern', '#14171b', .3), .003)]; P = gruppe(O, name='fremd'); X0, X1 = -.10, .345
    S = [];
    gh = mat('schacht', '#3a424e', .4, lack=.2); S += [box((.55, .52, .10), (.62, 0, .80), gh, .02), box((.55, .52, .10), (.62, 0, -.07), gh, .02), box((.55, .05, .96), (.62, .235, .365), gh, .02), box((.06, .52, .96), (.87, 0, .365), gh, .02)]; lm = selbst('schachtlicht', '#ff0000', .001); wl = mat('schachtlicht2', '#ff1f1a', .5)
    for z in (.742, -.012): S.append(box((.50, .03, .018), (.62, -.262, z), lm, .005))
    S.append(box((.030, .03, .78), (.838, -.262, .365), lm, .005)); S.append(box((.30, .035, .30), (.70, -.235, cz), gh, .012)); fe = []
    for j in range(5):                                       # leaf springs reach out of the comb and slide on the pads
        z = cz-.058+.029*j; q = [(.56, -.225), (.50, -.232), (.44, -.226), (.40, -.206), (.375, -.196), (.355, -.204)]; o = prisma([(a, b) for a, b in q]+[(a, b-.007) for a, b in q[::-1]], z-.0075, z+.0075, gold(), 'z', name='feder'); fe.append(o)
    for i in range(6): S.append(box((.004, .02, .16), (.60+.045*i, -.256, cz), mat('rippe', '#566070', .5), 0))
    def bew(f):
        a = fr+9; x = X0+.0*f; 
        if f < fr-2: x = -.30+.06*rampe(f, 1, fr-2)
        else: x = -.24+(X1+.24)*rampe(f, fr-2, a)
        raus = au+4; w = 0
        if f >= raus: u = f-raus; x = X1-.50*(1-math.exp(-u/5)); w = -.10*(1-math.exp(-u/5))
        P.location = (x, 0, .02+0); P.rotation_euler = (0, w, math.radians(26)*(1-rampe(f, fr-6, fr+1))-0)
        b = 1 if a-4 < f < raus+2 else 0
        for j, o in enumerate(fe): o.location.y = -.006*b+.002*math.sin(f*2+j)*b
        if f >= au: P.location.x += .006*math.sin(f*3.1)*(f < raus)
    jedesbild(bew)
    for j, m in enumerate(pads): leuchten(m, [(1, 0), (ch-1+2*j, 0), (ch+2+2*j, 1.5), (ch+7+2*j, .5), (fr, .3), (fr+9, .3), (fr+10+j, 1.5), (au, .3)])
    leuchten(lm, [(1, .0), (au-1, .0), (au, .95), (au+4, .95), (au+6, .12), (au+8, .95), (au+12, .95), (au+14, .12), (au+16, .95)]); L = bpy.data.lights.new('rot', 'POINT'); L.color = (1, .06, .04); L.shadow_soft_size = .1; lo = bpy.data.objects.new('rot', L); bpy.context.scene.collection.objects.link(lo); lo.location = (.66, -.08, .66); lo2 = bpy.data.objects.new('rot2', L); bpy.context.scene.collection.objects.link(lo2); lo2.location = (.66, -.08, .08)
    for f, v in ((1, 0), (au-1, 0), (au, 3.2), (t.N, 3.2)): L.energy = v; L.keyframe_insert('energy', frame=f)
    kamera([(1, (-.40, -1.42, .54), (-.25, -.1, .32)), (ch+7, (-.32, -1.25, .50), (-.225, -.1, .33)), (fr+8, (.10, -2.15, .60), (.38, 0, .25)), (au+3, (.16, -2.05, .56), (.40, 0, .26)), (t.N, (.10, -2.95, .60), (.22, 0, .20))], 44)
def s10(t):         # open printer: the carriage runs, then refuses because blue is empty
    studio(s=2.6, mitte=(0, -.3, .9), key=.75, fuell=.8); D = offener_drucker(); st, ei, fb, le = t.wort('streiken'), t.wort('eine'), t.wort('Farbe'), t.wort('leer'); w1 = 10.; q = kern.sys and __import__('common').area(E_((0, -3.6, 2.2)), E_((0, .3, .9)), 2.4, 48, (1, .98, .95), 'innenlicht'); q.visible_camera = False
    pap = papier(lambda f: .85+.012*min(f, st), breit=2.6, z0=.395, ziel=.12, y0=-.62, rand=.50); pap.location.y = 0
    def xc(f): return 1.05*math.cos((f-st)*pi/w1*.98+1.75) if f <= st else 1.05*math.cos(1.75)+.05*feder(f, st, 4, 1.7)
    xs = xc(st)
    def bew(f):
        D['fahre'](xc(f)); a = (xc(f+1)-2*xc(f)+xc(f-1)); k = max(-.16, min(.16, a*1.6)) if f < st else .15*feder(f, st, 11, .55)
        for q, (p, neu) in D['tinten'].items():
            neu(k, .012*(1 if f < st else feder(f, st, 10, .9)), f); i = list(D['tinten']).index(q); p.rotation_euler = (0, 0, 0); h = 0; r = 0
            if q == 'blau' and f >= ei: h = .10*rampe(f, ei, ei+4)
            elif f >= fb: h = .045*abs(math.sin((f-fb)*.42+i*.9))*rampe(f, fb, fb+3); r = .07*math.sin((f-fb)*.42+i*.9)*rampe(f, fb, fb+3)
            p.location.z = .60+h; p.rotation_euler = (0, r, 0)
    jedesbild(bew); p = D['tinten']['blau'][0]; w = prisma([(x, y+.33) for x, y in tropfenform(.112)], -KT/2-.02, -KT/2-.008, mat('leer_tr', '#0f49e0', .5, leucht=.35), 'y'); w.parent = p; w2 = verbinde([box((.036, .012, .42), (0, 0, 0), mat('leer_x', '#ff1208', .5, leucht=.45), 0)]); w2.parent = p; w2.location = (0, -KT/2-.026, .345); w2.rotation_euler = (0, math.radians(42), 0)
    zeigen([w, w2], [(1, False)]+[(f, i % 2 == 0) for i, f in enumerate(range(ei, t.N, 5))]+[(t.N-4, True)])
    K = [(f, (xc(f)*.55+.25, -6.2, 2.1), (xc(f)*.62, 0, .50)) for f in range(1, st, 4)]+[(st+2, (xs+.25, -5.8, 2.0), (xs*.9, 0, .52)), (t.N, (xs-.05, -4.9, 1.80), (xs-.02, 0, .60))]; cam = kamera(K, 45)
def griffhand(x, y, z):       # Karim's right index finger pushes the cartridge down from above; z = top of the lid
    import props_hand as ph; vor = set(bpy.data.objects)
    ph.hand({2: (x, y-.010, z+.0060)}, (x-.012, y+.071, z+.150), (.06, -.46, -.88), (.12, .86, -.46), side='R', curl={1: (0, 22, 30, 22), 2: (0, 4, 14, 8), 3: (0, 66, 88, 48), 4: (0, 72, 90, 50), 5: (0, 74, 90, 50)}, who='mann', sleeve='#3b3634', wander=True, skin_kw=dict(tone='olive', redness=.3, oiliness=.4, seed=4, brightness=1.))
    return gruppe([o for o in bpy.data.objects if o not in vor and o.parent is None], (0, 0, 0), 'hand')
def s11(t):         # blue goes in, now yellow is missing; last picture leads back to the first one
    import motion as Mo; from _poses import POSES
    bl, je, ge = t.wort('Blau'), t.wort('Jetzt'), t.wort('Gelb'); C = bl-1; Z = ge-1; dr = bl+7; OHNE = os.environ.get('OHNE'); OF = eval(os.environ.get('OF', '(-.004, -.0150, 0)')); AT = eval(os.environ.get('AT', '(-.055, -.330, .015)')); LE = eval(os.environ.get('LE', '(37, 4, -7)')); zimmer(); raum = set(bpy.data.objects)
    aus = ruckweise([(1, 1.55), (dr+3, 1.55), (dr+10, 1.85), (200, 1.85)]); D = tischdrucker([(1, 'blau'), (dr+1, 'druckt'), (ge, 'gelb')], aus, schacht=True); L0 = E_((0, -.02, .741))
    kl = [box((.270, .190, .0012), (0, .006, .9013), hell(), .002), box((.06, .005, .003), (0, -.082, .9015), hell(), .0012)]; zeigen(kl, [(1, True), (C, False), (Z, True)])
    kp = [box((.270, .190, .004), (0, .108, .996), hell(), .002)]; kp[0].rotation_euler = (math.radians(82), 0, 0); X = [-.078, -.026, .026, .078]; py = L0.y-.040; zt = .741+.171
    for fa, x in zip(('schwarz', 'rot', 'gelb'), (X[0], X[2], X[3])): q = patrone(fa); q.scale = (.115,)*3; q.location = (x, py, zt-.0805); kp.append(q)
    b = patrone('blau'); b.scale = (.115,)*3; b.location = (X[1], py, zt-.0805); kp.append(b); hd = griffhand(X[1], py, zt); B = gruppe([b, hd], (0, 0, 0), 'schub'); hs = [o for o in hd.children_recursive if not o.hide_render]
    key(B, 'location', [(1, (0, 0, .046)), (C, (0, 0, .046)), (dr-3, (0, 0, .034)), (dr, (0, 0, -.004)), (dr+2, (0, 0, 0)), (Z, (0, 0, 0))], 'rein'); hz = 14; key(hd, 'location', [(1, (0, 0, 0)), (dr+5, (0, 0, 0)), (dr+hz, (-.02, .06, .15)), (Z, (-.02, .07, .17))], 'weich')
    zeigen(kp+hs, [(1, False), (C, True), (Z, False)])
    for l in gesichtslicht((X[1], py, zt+.09), .45):          # the hand gets the same light as his face in the pictures before
        w_ = l.data.energy
        for f, v in ((1, 0), (C, w_), (Z, 0)): l.data.energy = v; l.data.keyframe_insert('energy', frame=f)
        kurve = l.data.animation_data.action; [setattr(k_, 'interpolation', 'CONSTANT') for c_ in kurve.layers[0].strips[0].channelbags[0].fcurves for k_ in c_.keyframe_points]
    ruetteln(D['g'], lambda f: 1. if dr+3 < f < dr+10 else 2.2*feder(f, ge+10, 3, 1.) if f >= ge+10 else 0, L0, .0016, t.N)
    if not OHNE:
        vor = set(bpy.data.objects); h, e, Mo = karim_sitzt(t, .42); p = patrone('blau'); p.data.transform(Matrix.Translation((0, 0, -min(v.co.z for v in p.data.vertices)))); p.scale = (.125,)*3; Mo.attach(h, p, 'R', 'offen', fingers=False, offset=OF); a = {**POSES['hand_offen']['arm_R'], 'at': AT, 'dir': (.10, -.97, .06), 'palm': (0, .06, 1), 'curl': (6, 7, 9, 12), 'spread': 2}      # stands on the open palm
        Mo.set_pose(h, 'haelt_hoch', 0, arm_R=a, head=(-3, 0, 5)); Mo.set_pose(h, 'haende_tisch', C+2, 4, table=.74); Mo.set_pose(h, 'haende_tisch', ge+3, 8, table=.74, lean=LE[0], neck=(LE[1], 0, 0), head=(LE[2], 0, 0)); Mo.emotion(h, 'strahlt', 0, 1.25); Mo.emotion(h, 'geschockt', Z-3, 1.2); Mo.emotion(h, 'traurig', ge+6, 1.2); Mo.look(h, (0, -3, e[2]), 0); Mo.look(h, (0, -.2, .86), Z-4); Mo.look(h, None, ge+4)
        k = [o for o in bpy.data.objects if o not in vor and o.type != 'EMPTY' and not o.hide_render]; zeigen(k, [(1, True), (C, False), (Z, True)]); zeigen(p, [(1, True), (C, False)])
    cam = kamera([(1, (.05, -.98, 1.20), (-.035, .02, 1.10)), (C-1, (.03, -.86, 1.19), (-.035, .02, 1.11))], 50, hand=.3); sprung(cam, C, Z-1, ((.13, -.62, 1.22), (-.012, -.075, .885)), 50, ((.09, -.56, 1.16), (-.005, -.09, .865))); sprung(cam, Z, t.N, ((.05, -1.05, 1.02), (0, .0, .955)), 50, ((.10, -.94, .930), (0, -.08, .885)))
