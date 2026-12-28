"""Jemand zieht im Flug an der Flugzeugtür.
# s1: 4 5 6 12 | s2: 4 5 6 12 | s3: 1 3 4 5 7 9 | s4: 3 4 5 7 | s5: 4 5 12 | s6: 3 4 5 7 | s7: 4 5 12 | s8: 1 3 4 5 6 7 | s9: 2 3 4 5 9 | s10: 4 5 6 12 | s11: 4 5 6 12"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from leute import *
from elefant import *
from flugzeug import *
KRAFT = -14                                                              # Kopf leicht zur Kamera
# ================================================================= Kabine
def s1(t):
    kabine(t, 0); nachtlicht(); z = t.wort('zieht'); h = jonas(t, lambda f: haltung(zug(f, (6, 44, z)), dreh=KRAFT))
    with Mo.batch(h): Mo.emotion(h, 'wuetend', 0, .9); Mo.emotion(h, 'aengstlich', z+4, .8, blend=8); Mo.look(h, (GX, 0, GZ), 0, head=.3)
    kamera([(1, (-.74, -1.10, 1.36), (-.46, 0, 1.20)), (t.sek(1.5), (-.82, -1.45, 1.36), (-.48, 0, 1.03)), (t.N, (-.90, -1.62, 1.30), (-.48, 0, .97))], 25)
def s2(t):
    kabine(t, 2); nachtlicht(); licht((-1.1, -.9, 1.9), (RX, RY+.1, 1.15), .5, 10, (1, .88, .72), 'ruthlicht'); r, e, b = ruth(t); h = jonas(t, lambda f: haltung(zug(f, (4, 38)), rutsch=.05*st(36, 42, f)))
    with Mo.batch(r): Mo.emotion(r, 'neutral', 0); Mo.emotion(r, 'ueberheblich', t.wort('Er'), .9, blend=9); Mo.look(r, (-.75, 0, 1.45), 0, head=.6)
    kamera([(1, (-1.02, 1.12, 1.30), (-1.10, -1.0, 1.12), 40), (t.N, (-1.12, .55, 1.27), (-1.32, -1.6, 1.12), 46)], 40, 5.6, tuple(e))
# ================================================================= Flugzeug bei Nacht
def s3(t):
    nachthimmel(.9); wolkenmeer(t); sonne((-.5, -.35, -.55), 1.5, (.72, .83, 1.)); sonne((.6, .6, -.5), .5, (.5, .62, 1.)); g, auf = flugzeug(t, blick=True, innen_=True); a, p, b = t.wort('Darum'), t.wort('aufgepumpt'), t.wort('Ballon'); key(auf, 'outputs[0].default_value', [(a-16, 0.), (a+12, 1.)]) if False else None
    for f, v in ((a-14, 0.), (a+12, 1.)): auf.outputs[0].default_value = v; auf.outputs[0].keyframe_insert('default_value', frame=f)
    n = 620; A = gas(3, n, (CX-1.45, -8.2, .05), (CX+1.45, 3.0, 2.25), .9); rg = np.random.RandomState(5); st0 = rg.uniform(0, 1, n); q0 = np.stack([CX+rg.uniform(-.4, .4, n), np.full(n, -9.5), rg.uniform(1.9, 2.3, n)], 1); dicht = rg.uniform(0, 1, n) < .16
    def fn(T):
        f = T*FPS+1; u = np.clip((f-(p-10)-st0*34)/16, 0, 1); u = np.where(dicht, 1, u*u*(3-2*u)); P = A(T); return q0*(1-u)[:, None]+P*u[:, None], .034*np.where(dicht, 1, np.minimum(1, u*4))*st(a-16, a, f)
    schwarm(t, n, fn, luftstoff()); B = gas(8, 26, (1.2, -9, -1.5), (6, 7, 4), 1.2); schwarm(t, 26, lambda T: (B(T), np.full(26, .034)), luftstoff(), 'duenn'); licht((CX, -3, 2.6), (CX, -3, 0), 1.1, 90, (1, .84, .6), 'innen')
    key(g, 'scale', [(p, (1, 1, 1)), (b+8, (1.018, 1, 1.018))]); key(g, 'location', [(p, (0, 0, 0)), (b+8, (.031, 0, -.017))])
    kamera([(1, (19.5, 17.5, 5.6), (-.4, -5.0, -.3), 34), (a, (10.5, 7.8, 3.0), (-1.2, -2.8, 1.0), 34), (p+6, (7.4, 3.6, 2.0), (-1.6, -2.3, 1.05), 34), (t.N, (4.0, .9, 1.5), (-1.6, -2.2, 1.05), 32)], 34, hand=.3)
# ================================================================= Schnitt durch Tür und Rahmen
DS, KS = .27, .075
def haelfte(obs):
    """alles vor der Ebene y = 0 fehlt, Schnittfläche geschlossen (gleicher Stoff)"""
    O = []
    for o in obs:
        for k in list(o.children): bpy.data.objects.remove(k)
        q = mesh(o); b = bmesh.new(); b.from_mesh(q.data); b.transform(q.matrix_world); q.matrix_world = Matrix.Identity(4); r = bmesh.ops.bisect_plane(b, geom=b.verts[:]+b.edges[:]+b.faces[:], plane_co=(0, .0004, 0), plane_no=(0, -1, 0), clear_outer=True); e = [x for x in r['geom_cut'] if isinstance(x, bmesh.types.BMEdge)]
        if e: bmesh.ops.triangle_fill(b, edges=e, use_beauty=True, normal=(0, -1, 0))
        for f in b.faces:
            if all(abs(v.co.y-.0004) < 1e-5 for v in f.verts): f.smooth = False
        b.to_mesh(q.data); b.free(); O.append(q)
    return O
def tuerschnitt(t, weg, platt):
    """weg(f) = Verschiebung der Tür nach aussen in m, platt(f) = 0..1 gedrückte Dichtung"""
    kabine(t, 0, tuer_=False, offen=True); nachthimmel(1.0); rumpfwand(DS, KS, spalt=.022, nur=True); spant_ = True; g = lambda x: KS*(1-2*x/DS); T = []
    zi = mat('zarge', '#8f979c', .35, .8); haelfte([rand(g(.05)+.026, .05, .010, zi, 'zarge'), rand(g(DS-.03)+.020, DS-.03, .010, zi, 'zarge')])
    L_ = lambda S, m, nm: T.append(glaetten(loft(S, m, nm, nur=True))); ke = mat('kernrahmen', '#a9b1b6', .32, .9)
    L_([(0, g(0)-.012), (.006, g(.006)), (.028, g(.028))], tuerlack(), 'innenhaut'); L_([(DS-.022, g(DS-.022)), (DS, g(DS))], mat('aussenhaut', '#cfd6da', .3, .6, lack=.3), 'aussenhaut'); L_([(.028, g(.028)-.001), (DS-.022, g(DS-.022)-.001)], ke, 'kernrahmen')
    dm = glaetten(loft([(.031, g(.031)-.026), (DS-.025, g(DS-.025)-.026)], mat('daemmung', '#e0b557', .92, relief=1., korn=26, fleck=.45, fleck_farbe='#b88f3a'), 'daemmung', nur=True)); dm.location.y = -.004; T.append(dm)
    for z in (.42, .80, 1.18, 1.56): T.append(box((DS-.050, .03, .032), (DS/2+bow(z), .003, z), ke, .004, 'rippe'))
    spant(); e = gruppe(T, name='tuergruppe'); di = haelfte([rand(g(DS*.42)+.010, DS*.42, .021, dichtgummi(), 'dichtung')])[0]; di.shape_key_add(name='B'); s = di.shape_key_add(name='platt'); c = {}
    for p in s.data:
        z = p.co.z; m_ = g(DS*.42)+.010; zz = min(max(z, Z0-m_+.02), Z1+m_-.02); mx = DS*.42+bow(zz); h = halb(zz, m_); ist = np.array((0 if h < .02 else max(-1, min(1, p.co.y/h)), 0)); p.co.x = mx+(p.co.x-mx)*1.30
        if z > Z1+m_-.05: p.co.z = Z1+m_+(z-Z1-m_)*.60
        elif z < Z0-m_+.05: p.co.z = Z0-m_+(z-Z0+m_)*.60
    for f in range(1, t.N+2): e.location.x = weg(f); e.keyframe_insert('location', index=0, frame=f); di.location.x = weg(f)*.6; di.keyframe_insert('location', index=0, frame=f); s.value = platt(f); s.keyframe_insert('value', frame=f)
    licht((-.9, -1.6, 2.0), (0, 0, 1.0), .7, 60, (1, .90, .76), 'schnittlicht'); licht((1.6, -1.6, 1.7), (.1, 0, 1.0), .6, 20, (.66, .80, 1), 'mond'); return e
def luft_an_tuer(t, n, stark):
    """dicht in der Kabine, draussen fast nichts; Teilchen prallen an der Innenseite ab"""
    A = gas(2, n, (-1.5, -.30, .04), (-.02, 1.15, 1.98), 1.); g_ = np.random.RandomState(1); r = .0125*g_.uniform(.75, 1.2, n)
    def fn(T): p = A(T*stark); p[:, 0] += np.array([bow(z) for z in p[:, 2]])-.004; return p, r
    schwarm(t, n, fn, luftstoff(), sub=2); B = gas(6, 7, (.42, -.2, .2), (1.6, 1., 2.0), .5); schwarm(t, 7, lambda T: (B(T), np.full(7, .0125)), luftstoff(), 'duenn')
def feinpfeile(t, f0, zs, y=-.02, lang=.20):
    for i, z in enumerate(zs):
        p = pfeil((-.045-lang+bow(z), y, z), (-.045+bow(z), y, z), .0085, 'licht_weiss', 3.); f = f0+i*2; key(p, 'scale', [(f-1, (0, 0, 0)), (f, (.01,)*3), (f+7, (1, 1, 1))], 'federnd')
        for k in range(f+10, t.N, 14): p.scale = (1, 1, 1); p.keyframe_insert('scale', frame=k); p.scale = (1.1, 1.1, 1.0); p.keyframe_insert('scale', frame=k+5)
def s4(t):
    d, z = t.wort('drückt'), t.wort('Zentimeter'); W = lambda f: -.012+.012*st(d-2, d+6, f)+.0015*math.sin(f*.9)*st(d, d+8, f); tuerschnitt(t, W, lambda f: st(d-2, d+7, f)*(.93+.07*math.sin(f*.8))); luft_an_tuer(t, 900, 1.5); feinpfeile(t, d, (.25, .50, .75, 1.0, 1.25, 1.50, 1.72))
    kamera([(1, (-.65, -2.45, 1.20), (-.06, 0, 1.10), 40), (d+8, (-.45, -1.85, 1.35), (-.04, 0, 1.28), 40), (t.N, (-.28, -.80, 1.93), (.05, 0, 1.80), 40)], 40, hand=.4)
def s6(t):
    ra, na, inn = t.wort('Rahmen'), t.wort('nach'), t.wort('innen')
    def W(f):
        if f < ra: return -.10*(1-(max(0, f-(ra-9))/9)**2) if f > ra-9 else -.10-.0*f
        x = .004*math.exp(-(f-ra)/3)*math.cos((f-ra)*1.5); u = -.055*st(na-6, inn-1, f) if f < inn+2 else -.055*max(0, 1-((f-inn-2)/3)**2) if f < inn+5 else .004*math.exp(-(f-inn-5)/3)*math.cos((f-inn-5)*1.5); return x+u
    tuerschnitt(t, W, lambda f: 1-min(1, max(0, -W(f)/.02))); luft_an_tuer(t, 620, 1.1)
    kamera([(1, (-1.35, -2.85, 1.55), (-.03, .05, .98), 38), (ra, (-.62, -3.05, 1.42), (.02, .05, .97), 38), (na, (-.25, -2.95, 1.30), (.0, .05, .97), 38), (t.N, (.15, -2.80, 1.25), (-.02, .05, .97), 38)], 38, hand=.4)
# ================================================================= Elefanten
def rumpfschale(y0=-5.):
    """Aussenhaut über und unter dem durchsichtigen Türfeld"""
    m, _ = lackierung(); a0, a1 = math.asin((ZO-CZ)/RU), math.asin((-.02-CZ)/RU)
    for a, b in ((a0, 1.75), (a1, -1.75)): o = flaeche(lambda u, v, a=a, b=b: (CX+RU*math.cos(a+(b-a)*v), y0+(5-y0)*u, CZ+RU*math.sin(a+(b-a)*v)), 2, 20, m, 'schale'); q = o.modifiers.new('dicke', 'SOLIDIFY'); q.thickness = .07
def spant():
    """Schnittflächen über und unter der Tür: Rumpf zwischen Decke bzw. Boden und Aussenhaut"""
    P = [(bow(ZO), ZO), (-.30, 2.12), (-.75, 2.21), (-1.2, 2.25), (-1.7, 2.26), (-2.6, 2.26)]; ke = mat('kernrahmen', '#a9b1b6', .32, .9); da = mat('daemmung'); au = mat('aussenhaut2', '#dfe5e8', .3, .3, lack=.4); xo = bow(ZO)+DS
    def prisma(a, b, m, y0, nm): n = len(a); v = [(x, y, z) for y in (y0, 1.28) for x, z in a+b[::-1]]; k = 2*n; return glaetten(normal(K._mesh(nm, v, [(i, i+1, k-2-i, k-1-i) for i in range(n-1)]+[(k+i, k+i+1, 2*k-2-i, 2*k-1-i) for i in range(n-1)]+[(i, (i+1) % k, (i+1) % k+k, i+k) for i in range(k)], m), 1e-6))
    for o, un in ((1, P), (0, [(bow(0), -.02), (-.4, -.02), (-.9, -.02), (-1.4, -.02), (-1.9, -.02), (-2.6, -.02)])):
        n = len(un); z0 = ZO if o else 0.; x0 = xo if o else bow(0)+DS; hz = .80 if o else -.75; A = [(x0-(x0+2.6)*math.sin(u*math.pi/2*.92)/math.sin(math.pi/2*.92) if False else x0-(x0+2.6)*u, z0+hz*math.sqrt(1-(1-u)**2)) for u in np.linspace(0, 1, n)]
        q = lambda k: [(x*(1-k)+a*k, z*(1-k)+b*k) for (x, z), (a, b) in zip(un, A)]; prisma(q(0), q(.93), ke, .0, 'spant'); prisma(q(.10), q(.84), da, -.004, 'spantdaemmung'); prisma(q(.93), q(1.0), au, -.001, 'spanthaut')
EY, EW, EG = .53, math.radians(9), .88
def zwei_elefanten(t, druck, zurueck=lambda f: 0., drehung=lambda f: 0., formen=(None, None), ohrtakt=1.):
    E = []
    for i, s in enumerate((-1, 1)):
        e = elefant(f'E{s}', formen[i]); w = e['w']; w.scale = (EG,)*3; E.append(e)
        for f in range(1, t.N+2):
            d = druck(f)*(1 if i else .85); w.location = (-.115-.035*(1-d)-zurueck(f), s*EY, -.012*d); wi = math.sin(f/FPS*2.1+i*2.2)+.4*math.sin(f/FPS*3.4+i); w.rotation_euler = (math.radians(.55)*wi*(.5+.5*d), math.radians(1.3)*d+math.radians(.25)*wi, -s*(EW+drehung(f))); w.keyframe_insert('location', frame=f); w.keyframe_insert('rotation_euler', frame=f)
            for j, o in enumerate(e['ohren']): q = (-1, 1)[j]; innen_ = (q != s); o.rotation_euler = (0, 0, q*((1.32 if innen_ else .12)+(.05 if innen_ else .34)*ohrtakt*math.sin(f/FPS*(3.1+i*.5)+i*1.4)*(.35+.65*d))); o.keyframe_insert('rotation_euler', frame=f)
    return E
def fronthalle(t):
    kabine(t, 0, wandweg=True); gebraucht(); nachthimmel(.8); rumpfschale(); tuer(glas=True, fenster=False)
    licht((1.9, -1.2, 1.7), (-.4, 0, 1.2), .8, 85, (1, .90, .76), 'front'); licht((1.6, 1.5, 1.2), (-.4, 0, 1.2), .8, 45, (.72, .83, 1), 'front2'); licht((-1.0, 0, 2.17), (-.6, 0, 1.0), .5, 26, (1, .82, .58), 'oben'); licht((-1.7, -1.4, 2.15), (-1.0, .3, .9), .8, 10, (1, .84, .64), 'decke')
def s5(t):
    fronthalle(t); w, e, d = t.wort('Wie'), t.wort('Elefanten'), t.wort('dagegenstemmen'); druck = lambda f: .25+.55*st(e-4, e+5, f)+.35*st(d-3, d+5, f)*(.75+.25*math.sin((f-d)*.21)); zwei_elefanten(t, druck)
    h = jonas(t, lambda f: haltung(zug(f, (3, t.wort('zehn'), d)), nacken=-4), seed=4, ab=.095, daumen=(40, 30, 60, 20, 5, 10, 35))
    with Mo.batch(h): Mo.emotion(h, 'wuetend', 0, .9); Mo.emotion(h, 'geschockt', e+6, .7, blend=8); Mo.look(h, (.6, 0, 1.3), 0, head=.4)
    kamera([(1, (1.05, .08, 1.38), (-.5, 0, 1.19), 44), (w-3, (1.15, .02, 1.37), (-.5, 0, 1.17), 44), (e+2, (2.62, -.98, 1.48), (-.5, -.05, 1.12), 34), (t.N, (2.62, -1.22, 1.48), (-.5, -.06, 1.11), 34)], 32, hand=.6)
def s7(t):
    fronthalle(t); w, e = t.wort('dahin'), t.wort('Elefanten'); h = jonas(t, lambda f: haltung(.78-.35*st(4, 22, f)+.02*math.sin(f*.2), nacken=-4), seed=6)
    h.koerper_ = h.koerper; Mo.bake(h); P = Mo._solve(h, e); S = h.rig.matrix_world @ P.pos('upperarm01.L'); wr = Matrix.Translation((-.115-.035-.10, EY, 0)) @ Matrix.Rotation(-(EW+math.radians(7)), 4, 'Z') @ Matrix.Scale(EG, 4); L = wr.inverted() @ (S+V(.0, -.01, .085)); R0 = [(-.13, 0, 1.14), (-.045, 0, 1.00), (.03, 0, .90), (.09, -.06, .86), (.12, -.16, .92), (.10, -.24, 1.02), (.04, -.30, 1.12)]
    ziel = [(-.13, 0, 1.14), (-.035, -.02, 1.02), (.045, -.08, .99)]; q = np.array(L); a = np.array((.045, -.08, .99)); ziel += [tuple(a+(q-a)*.35+np.array((.04, 0, .06))), tuple(a+(q-a)*.72+np.array((.02, 0, .10))), tuple(q+np.array((.0, 0, .035))), tuple(q+np.array((-.10, -.03, .015)))]
    E = zwei_elefanten(t, lambda f: .2, lambda f: .10*st(1, 12, f), lambda f: math.radians(7)*st(1, 14, f), (None, [HAENGT, R0, ziel]), .8); k1, k2 = E[1]['form']
    for k, w_ in ((k1, [(e-14, 0), (e-2, 1), (e+9, 0)]), (k2, [(e-2, 0), (e+9, 1), (e+16, .97), (t.N, 1)])): key(k, 'value', w_)
    with Mo.batch(h): Mo.emotion(h, 'besorgt', 0); Mo.emotion(h, 'verlegen', e+10, 1., blend=8); Mo.look(h, (-.25, EY-.05, 1.42), 3, head=.85, blend=7); Mo.look(h, (-.25, -EY+.05, 1.42), w+3, head=.85, blend=9); Mo.look(h, (1.6, .0, 1.45), e+12, head=.7, blend=8)
    kamera([(1, (2.35, -.72, 1.50), (-.45, -.05, 1.24), 37), (t.N, (2.12, -.62, 1.50), (-.45, -.02, 1.28), 37)], 34, hand=.6)
# ================================================================= tief unten, bei Tag
def s8(t):
    """erst aussen neben dem Rumpf (innen und aussen gleich dicht), ab 'ging' der Gang mit Sturm"""
    c = t.wort('ging')-1; a = set(); tageshimmel(); L = land(t); g, auf = flugzeug(t, blick=True, innen_=True, tag=True); auf.outputs[0].default_value = .62; n = 520; A = gas(3, n, (CX-1.45, -8.2, .05), (CX+1.45, 3.0, 2.25), .9); schwarm(t, n, lambda T: (A(T), np.full(n, .032 if T*FPS+1 < c else 0)), mat('luftteilchen', '#5fd0ff', .35, leucht=.7)); m = 900; B = gas(8, m, (CX-4.5, -9.5, -2.6), (3.0, 5.5, 4.6), .9)
    def fn(T): p = B(T); r = np.hypot(p[:, 0]-CX, p[:, 2]-CZ); return p, np.where(r < 2.05, 0, .032) if T*FPS+1 < c else np.zeros(m)
    schwarm(t, m, fn, luftstoff(), 'aussenluft'); aussen = [o for o in bpy.data.objects if o.type != 'LIGHT']
    A_ = kabine(t, 5, tuer_=False, nacht=False); gebraucht(.45); innen_ = [o for o in bpy.data.objects if o not in aussen and o.type != 'LIGHT']
    for O, zu in ((aussen, True), (innen_, False)):
        for o in O:
            if o.type in ('MESH', 'CURVE'): key(o, 'hide_render', [(1, not zu), (c-1, not zu), (c, zu)], 'ruck')
    for o in L.children: key(o, 'hide_render', [(1, False)], 'ruck')
    lo = licht((1.2, .0, 1.4), (-1.4, -1.5, 1.0), 1.0, 0, (.95, .98, 1), 'tuerhelle'); lo2 = licht((-1.7, -2.5, 2.2), (-1.7, -2.5, 0), 1.6, 0, (1, .97, .92), 'tagkabine'); [key(q.data, 'energy', [(1, 0), (c-1, 0), (c, k)], 'ruck') for q, k in ((lo, 260), (lo2, 60))]
    rg = np.random.RandomState(2)
    for i, q in enumerate(A_['tuecher']):          # Kopfstützentücher knattern
        q.shape_key_add(name='B'); K_ = [q.shape_key_add(name=f'w{j}') for j in (0, 1)]
        for j, k in enumerate(K_):
            k.slider_min = -1
            for p in k.data: h_ = max(0, -p.co.z)/.23; hinten = p.co.y < 0; p.co.y += (-.13 if hinten else .035)*h_*(1 if j == 0 else math.sin(p.co.z*30)); p.co.z += (.09*h_*h_ if j == 0 else .02*h_*math.sin(p.co.x*40))
        for f in range(c-3, t.N+2, 2): T = f/FPS; K_[0].value = .55+.35*math.sin(T*17+i*1.9)+.15*math.sin(T*31+i); K_[1].value = math.sin(T*27+i*2.3); [k.keyframe_insert('value', frame=f) for k in K_]
    for i in range(16):           # Papier fliegt mit dem Wind durch die Kabine zur Tür hin
        b = flaeche(lambda u, v, i=i: ((u-.5)*.148, (v-.5)*.21, .022*math.sin(u*3+i)+.018*math.sin(v*4+i*2)), 8, 10, M('papier'), 'blatt'); f0 = c-20+i*7; x0, z0, y0 = rg.uniform(-2.3, -1.1), rg.uniform(1.25, 1.85), rg.uniform(-4.6, -3.0); ax = rg.uniform(-1, 1, 3)
        for f in range(f0, f0+46, 2): u = (f-f0)/40; b.location = (x0+(-.9-x0)*u**2+.10*math.sin(u*9+i), y0+(1.0-y0)*u, z0+.12*math.sin(u*11+i*2)+.05*u); b.rotation_euler = tuple(ax*u*9+i); b.keyframe_insert('location', frame=f); b.keyframe_insert('rotation_euler', frame=f)
        key(b, 'hide_render', [(1, True), (max(2, max(f0, c)), False), (f0+40, True)], 'ruck')
    cam = kamera([(1, (7.6, 5.0, 2.6), (-1.6, -2.4, .9), 32), (c-1, (6.2, 2.2, 1.9), (-1.6, -2.2, 1.0), 32)], 32, hand=.3); c2 = bpy.data.objects.new('cam2', bpy.data.cameras.new('cam2')); z2 = bpy.data.objects.new('ziel2', None); [bpy.context.scene.collection.objects.link(q) for q in (c2, z2)]; d = c2.data; d.sensor_fit = 'VERTICAL'; d.sensor_height = 36; d.lens = 27; d.clip_start = .02; d.clip_end = 2000; cam.data.clip_end = 3000
    key(c2, 'location', [(c, (-1.72, -4.35, 1.62)), (t.N, (-1.72, -2.9, 1.60))]); key(z2, 'location', [(c, (-1.0, .5, 1.05)), (t.N, (-.75, .6, 1.02))]); q = c2.constraints.new('TRACK_TO'); q.target = z2; q.track_axis = 'TRACK_NEGATIVE_Z'; q.up_axis = 'UP_Y'; wackeln(z2, 'location', .028, 4.5, 5)
    for f, k in ((1, cam), (c, c2)): bpy.context.scene.timeline_markers.new(k.name, frame=f).camera = k
def s9(t):
    tageshimmel((-.75, -.25, -.38), 4.2); T0 = t.wort('überlebten')/FPS-.03; v = 62.; as_ = mat('bahn', '#5b5f63', .88, relief=1., korn=45, fleck=.35, fleck_farbe='#4a4e52'); T = [box((46, 420, .2), (-6, 60, -.1), as_, 0, 'bahn'), box((700, 900, .1), (0, 100, -.16), mat('gras', '#6b7f4c', .95, relief=1., korn=2., fleck=.6, fleck_farbe='#8b9160'), 0, 'gras')]
    for i in range(18): T.append(box((.9, 30, .012), (-6, -120+i*50, .004), mat('markierung', '#f2f2ee', .7, relief=.2, korn=20), 0, 'strich'))
    T.append(box((.9, 420, .012), (3.4+2.2, 60, .004), mat('markierung'), 0, 'rand')); T += [zyl(.10, .30, (7.2, -100+i*15, .15), leuchte('bahnlicht', '#fff0c8', 3.), 'z', .02, 20, 'lampe') for i in range(26)]; rg = np.random.RandomState(4); vv, ff = K._mesh, None
    T.append(baeume([(-75-abs(rg.normal(0, 22)), rg.uniform(-120, 380)) for i in range(520)], 0, 1.35, 22)); mat('gras', '#6b7f4c', .95, relief=1., korn=2., fleck=.6, fleck_farbe='#8b9160'); dunst('gras', weit=900.); dunst('laub2', weit=900.)
    b = gruppe(T, name='bahn'); key(b, 'location', [(1, (0, 0, 0)), (t.N, (0, -v*t.T, 0))], 'linear')
    r = .56; R, A, O = fahrwerk((0, 0, r)); G_ = gruppe(R+A, name='ungefedert'); hoehe = lambda s: .34*max(0, 1-s/T0) if s < T0 else 0.; ein = lambda s: 0 if s < T0 else .20*(1-math.exp(-(s-T0)*9))*(1+.22*math.exp(-(s-T0)*4)*math.cos((s-T0)*16))
    fl = fluegel((-7, 2.6, 2.05), (9, -2.2, 3.1), 6.0, 3.6, .75, .4, mat('fluegelgrau', '#c5ccd1', .35, .2, lack=.3)); kl = [box((3.2, .9, .05), (x, -.55, 2.75+.06*(x+2)), mat('fluegelgrau'), .02, 'klappe') for x in (-3.4, 0., 3.4)]; W = gruppe([fl]+O, name='gefedert'); [setattr(q, 'parent', W) for q in kl]
    for f in range(1, t.N+2):
        s = (f-1)/FPS; G_.location.z = hoehe(s); W.location.z = hoehe(s)-ein(s); w = v/r*max(0, s-T0)*min(1, (s-T0)/.12+.25)
        for q in R: q.rotation_euler.x = -w; q.keyframe_insert('rotation_euler', frame=f)
        [q.keyframe_insert('location', frame=f) for q in (G_, W)]
        for q in kl: q.rotation_euler.x = -.95*st(T0*FPS+4, T0*FPS+16, f); q.keyframe_insert('rotation_euler', frame=f)
    n = 230; g = rg.uniform(0, 1, (n, 5))
    def fn(s): a = s-T0-g[:, 0]*.60; o = a > 0; a = np.maximum(a, 0); p = np.stack([(g[:, 1]-.5)*.75+(g[:, 1]-.5)*2.2*a, -.30-11*a*(.55+.45*g[:, 2]), .12+.6*g[:, 3]*np.sqrt(a)*1.9], 1); return p, np.where(o, .10+(.75+.6*g[:, 4])*np.sqrt(a), 0)*np.clip(1.6-a*1.2, 0, 1)
    schwarm(t, n, fn, rauchstoff(), 'reifenrauch', 2); bpy.context.scene.cycles.transparent_max_bounces = 24
    kamera([(1, (4.3, .9, .70), (-.1, -.15, 1.02), 30), (t.N, (4.0, -.3, .62), (-.1, -.65, .90), 30)], 30, hand=1.2); bpy.context.scene.camera.data.clip_end = 2000
# ================================================================= Schluss
def aufrichten(f, a, b):
    """nach dem Loslassen: vorgebeugt, Hände auf den Knien, dann aufrecht. a = gebeugt da, b = beginnt aufzustehen"""
    vor = haltung(.72); u = st(a-15, a, f); w = st(b, b+15, f); K1 = dict(neig=20, huefte=(0, .33, .79), ruecken=9, nacken=-12); K2 = dict(neig=0, huefte=(0, .11, .945), ruecken=0, nacken=0); at = .5+.5*math.sin(f/FPS*7.5); m = lambda i, j, k: (i*(1-u)+j*u)*(1-w)+k*w
    return dict(neig=m(vor['neig'], K1['neig']+1.5*at, 0), huefte=tuple(m(p, q, r) for p, q, r in zip(vor['huefte'], K1['huefte'], K2['huefte'])), ruecken=m(4, 9+2.5*at, 0), nacken=m(vor['nacken'], -12, 0), dreh=0, fuss_L=(.12, vor['fuss_L'][1]+.09*w, 10), fuss_R=vor['fuss_R'], schulter=m(vor['schulter'], -3, 0))
KNIE = dict(space='thigh', at=(.004, .055, .062), dir=(-.12, -.96, -.25), palm=(.05, .10, -1), pole=(.9, .3, .1), **Q._h((16, 18, 20, 24), (10, 12, 12), 14))
def s10(t):
    kabine(t, 2); nachtlicht(); licht((-1.1, -.9, 1.9), (RX, RY+.1, 1.15), .5, 9, (1, .88, .72), 'ruthlicht'); licht((-1.5, .95, 1.75), (-.65, 0, 1.1), .4, 9, (1, .90, .78), 'jonaslicht'); g = t.wort('gewinnt'); r, e, b = ruth(t); h = jonas(t, lambda f: aufrichten(f, 21, g+14), los=5, amount=.8)
    with Mo.batch(h): Mo.set_pose(h, 'steht_frei', 0, arm_L=KNIE, arm_R=KNIE); Mo.set_pose(h, 'steht_frei', g+16, blend=16); Mo.emotion(h, 'wuetend', 0, .7); Mo.emotion(h, 'erleichtert', 8, .9); Mo.emotion(h, 'genervt', g+16, .8); Mo.look(h, (-.05, -.1, .5), 0, head=.4); Mo.look(h, (0, 0, 1.5), g+18, head=.7)
    with Mo.batch(r): Mo.set_pose(r, 'sitzt', 0); Mo.set_pose(r, 'trinkt', 14, blend=14); Mo.emotion(r, 'schmunzelt', 0, .8); Mo.look(r, (-.75, 0, 1.3), 0, head=.6)
    kamera([(1, (-.86, 2.05, 1.34), (-.60, -.30, 1.05), 32), (t.N, (-.92, 1.95, 1.38), (-.62, -.30, 1.12), 32)], 32); bpy.context.scene.camera.data.clip_start = .95
def s11(t):
    kabine(t, 0); nachtlicht(); licht((-1.3, -.8, 1.85), (-.55, 0, 1.5), .5, 6, (1, .90, .78), 'jonaslicht'); k, w, d, a = t.wort('Klo'), t.wort('wolltest'), t.wort('Das'), t.wort('andere'); h = jonas(t, lambda f: aufrichten(f, -40, -40), haende=False, amount=.9, seed=8); from actors import eyes; e = eyes(h); cx = (-1.05-.36)/2-.17; KA = V(-.80, -1.14, 1.55)
    with Mo.batch(h):
        Mo.set_pose(h, 'steht_frei', 0); Mo.emotion(h, 'genervt', 0, .8); Mo.emotion(h, 'neutral', k-12); Mo.emotion(h, 'geschockt', w+4, .8, blend=5); Mo.emotion(h, 'verlegen', d+10, 1., blend=9)
        Mo.look(h, (0, 0, 1.5), 0, head=.6); Mo.look(h, (cx, YV, 1.60), k-10, head=.95, blend=8); R = h.rig; F = w+11; r0, l0 = R.rotation_euler.z, R.location.copy()      # während die Kamera auf dem Schild ist, dreht er sich zu uns
        def dreh_(neu):
            R.rotation_euler.z = math.radians(4) if neu else r0; R.location = l0+V(-.10, -.02, 0) if neu else l0; bpy.context.view_layer.update()
        dreh_(1); Mo.look(h, (-.02, -.06, 1.50), F, head=.85, blend=1); Mo.look(h, tuple(KA), a-6, head=.8, blend=8); dreh_(0)
    for f, neu in ((F-1, 0), (F, 1)):
        dreh_(neu); R.keyframe_insert('rotation_euler', frame=f); R.keyframe_insert('location', frame=f)
    kamera([(1, (-1.10, -1.35, 1.52), (-.52, 0, 1.38), 33), (k-6, (-1.08, -1.25, 1.52), (-.56, .1, 1.42), 33), (w+7, (-1.02, -.72, 1.55), (cx+.04, YV, 1.52), 33), (d-6, (-1.02, -.74, 1.55), (cx+.04, YV, 1.50), 33), (d+13, (-.82, -1.24, 1.55), (-.63, .02, 1.58), 43), (t.N, tuple(KA), (-.63, .02, 1.59), 43)], 33)
