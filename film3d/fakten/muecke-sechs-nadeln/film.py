"""Eine Mücke sticht dich mit sechs Nadeln. Masse: 1 Einheit = 1 mm (ausser Schlafzimmer: Meter). Geometrie ist eine Funktion des Bildes (lebt), kein Rig."""
from kern import *
import math, random
import bpy; from mathutils import Vector, Matrix
A = np.asarray; PI = math.pi
# ================================================================= Werkzeug
def ez(f, a, b): x = min(1., max(0., (f-a)/max(1e-6, b-a))); return x*x*(3-2*x)                     # weicher Uebergang 0..1
def raus(f, a, b): x = min(1., max(0., (f-a)/max(1e-6, b-a))); return 1-(1-x)**3
def feder(f, a, tau=5., per=9.): x = max(0., f-a); return 0. if f < a else 1-math.exp(-x/tau)*math.cos(2*PI*x/per)
def nachwippen(f, a, tau=6., per=8.): x = f-a; return 0. if x < 0 else math.exp(-x/tau)*math.sin(2*PI*x/per)
def anfang():
    import bpy; bpy.app.handlers.frame_change_pre.clear()
def lebt(o, fn):
    """fn(f) -> Punkte des Netzes in Bild f"""
    import bpy
    def h(sc, dg=None):
        V = np.asarray(fn(sc.frame_current), 'f4'); o.data.vertices.foreach_set('co', V.ravel()); o.data.update()
    bpy.app.handlers.frame_change_pre.append(h); return o
def takt(fn):
    """fn(f) wird vor jedem Bild gerufen (Lage von Gruppen)"""
    import bpy; bpy.app.handlers.frame_change_pre.append(lambda sc, dg=None: fn(sc.frame_current))
def netz(name, V, F, m, farbe=None, idx=None, glatt=True):
    import bpy; me = bpy.data.meshes.new(name); me.from_pydata(A(V, 'f8').tolist(), [], [tuple(map(int, q)) for q in F]); me.update(); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    g = np.ones(len(me.polygons), bool) if glatt is True else A(glatt); me.polygons.foreach_set('use_smooth', g)
    for q in (m if isinstance(m, (list, tuple)) else [m]): me.materials.append(M(q) if isinstance(q, str) else q)
    if idx is not None: me.polygons.foreach_set('material_index', A(idx, 'i4'))
    if farbe is not None:
        c = me.color_attributes.new('farbe', 'FLOAT_COLOR', 'POINT'); C = np.ones((len(V), 4), 'f4'); C[:, :3] = farbe; c.data.foreach_set('color', C.ravel())
    return o
def vmat(name, **k):
    """Material, dessen Farbe aus dem Punktattribut 'farbe' kommt"""
    neu = name not in __import__('kern')._M; m = mat(name, **k)
    if neu: nt = m.node_tree; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'farbe'; nt.links.new(a.outputs['Color'], p.inputs['Base Color'])
    return m
def rahmen(P, ref=(0, 0, 1)):
    P = A(P, 'f8'); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]+1e-12; N = np.zeros_like(P); n = A(ref, 'f8')
    for i in range(len(P)): n = n-T[i]*(n@T[i]); n = n/(np.linalg.norm(n)+1e-12); N[i] = n
    return T, N, np.cross(T, N)
def zugV(P, prof, ref=(0, 0, 1)):
    """Querschnitt (n,2) oder (m,n,2) entlang P: Koordinate 0 entlang ref, 1 quer dazu -> (m,n,3)"""
    T, N, B = rahmen(P, ref); prof = A(prof, 'f8'); prof = np.broadcast_to(prof, (len(P),)+prof.shape[-2:]); return A(P)[:, None]+prof[..., :1]*N[:, None]+prof[..., 1:]*B[:, None]
def zugF(m, n, zu=True): 
    I = np.arange(m*n).reshape(m, n); a = I[:-1]; b = I[1:]; r = -1; k = slice(None) if zu else slice(0, n-1); s = lambda q: np.roll(q, r, 1)[:, k]; return np.stack([a[:, k], b[:, k], s(b), s(a)], -1).reshape(-1, 4).tolist()
def zug(name, fn, m, farbe=None, deckel=True, deckel_mat=None, ref=(0, 0, 1)):
    """fn(f) -> (Pfad, Profil); Rohr mit eigenen, flachen Deckeln. m Material, deckel_mat Material der Schnittflaeche"""
    def bau(f): V = zugV(*fn(f), ref) if not callable(ref) else zugV(*fn(f), ref(f)); return V
    V = bau(1); M_, n = V.shape[:2]; F = zugF(M_, n); k = len(F); voll = lambda V: np.concatenate([V.reshape(-1, 3), V[0], V[-1]]) if deckel else V.reshape(-1, 3)
    if deckel: F = F+[tuple(range(M_*n+n-1, M_*n-1, -1))]+[tuple(range(M_*n+n, M_*n+2*n))]
    if farbe is not None and deckel: farbe = np.concatenate([farbe, farbe[:n], farbe[-n:]])
    o = netz(name, voll(V), F, [m, deckel_mat or m], farbe, [0]*k+[1]*(len(F)-k), [True]*k+[False]*(len(F)-k)); return lebt(o, lambda f: voll(bau(f)))
def kreis(n=12): a = np.arange(n)*2*PI/n; return np.stack([np.cos(a), np.sin(a)], 1)
def roehre(P, R, n=12): R = np.broadcast_to(A(R, 'f8'), (len(P),)); return zugV(P, kreis(n)[None]*R[:, None, None])
def glattweg(P, m=48):
    """Catmull-Rom durch die Punkte, gleichmaessig in m Punkte geteilt"""
    P = A(P, 'f8'); Q = np.vstack([2*P[0]-P[1], P, 2*P[-1]-P[-2]]); t = np.linspace(0, 1, 14, endpoint=False)[:, None]; o = []
    for i in range(1, len(Q)-2): a, b, c, d = Q[i-1:i+3]; o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t**2+(3*b-a-3*c+d)*t**3))
    o = np.vstack(o+[P[-1:]]); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(o, axis=0), axis=1))]; u = np.linspace(0, L[-1], m); return np.stack([np.interp(u, L, o[:, k]) for k in range(3)], 1)
def haarV(W, D, r):
    """feine Haare: Wurzel W, Vektor D (mit Laenge), Dicke r -> 4 Punkte je Haar"""
    W = A(W, 'f8'); D = A(D, 'f8'); h = np.where(np.abs(D[:, 2:]) < .8*np.linalg.norm(D, axis=1)[:, None], [[0, 0, 1.]], [[1., 0, 0]]); a = np.cross(D, h); a /= np.linalg.norm(a, axis=1)[:, None]+1e-12; b = np.cross(D, a); b /= np.linalg.norm(b, axis=1)[:, None]+1e-12; r = np.broadcast_to(A(r, 'f8'), (len(W),))[:, None]
    return np.stack([W+a*r, W+(-.5*a+.87*b)*r, W+(-.5*a-.87*b)*r, W+D], 1).reshape(-1, 3)
def haarF(k): b = np.arange(k)*4; return np.concatenate([np.stack([b, b+1, b+3], 1), np.stack([b+1, b+2, b+3], 1), np.stack([b+2, b, b+3], 1)]).tolist()
def lerp(a, b, t): return A(a, 'f8')+(A(b, 'f8')-A(a, 'f8'))*t
F_ = lambda h: A(rgb(h))
def ico(sub=2):
    import bmesh; b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=sub, radius=1.); b.verts.ensure_lookup_table(); V = A([v.co[:] for v in b.verts]); F = A([[v.index for v in q.verts] for q in b.faces]); b.free(); return V, F
def viele(name, Vp, Fp, k, m, fn=None, V=None, farbe=None):
    """k Kopien eines Netzes als ein Objekt; fn(f) -> (k*len(Vp),3)"""
    F = (A(Fp)[None]+np.arange(k)[:, None, None]*len(Vp)).reshape(-1, A(Fp).shape[1]).tolist(); o = netz(name, V if V is not None else fn(1), F, m, farbe)
    return lebt(o, fn) if fn else o
# ================================================================= Mücke (Weibchen), 1 = 1 mm, schaut nach +x, Ursprung Mitte Brust, Haut bei z = -2.45
BODEN = -2.45
def aug_mat():
    return mat('facetten', '#1d0f12', .16, lack=1., metall=.35)
def fluegel_umriss(u):
    """vordere und hintere Kante des Fluegels (Laenge 1)"""
    v = .085*np.sin(PI*u**.5)**.8*(1-u**6)**.5+.010; h = -.165*np.sin(PI*np.clip(u, 0, 1)**.80)**.85*(1-u**8)**.5-.012*(1-u); return v, h
def fluegel(name, lage, seite):
    """lage(f) -> 4x4 Matrix im Muecken-Raum. Netz aus Haut, Adern, Fransen"""
    L = 3.9; u = np.linspace(0, 1, 70); nv = 9; vo, hi = fluegel_umriss(u); t = np.linspace(0, 1, nv); X = np.repeat(u[:, None], nv, 1); Y = hi[:, None]+(vo-hi)[:, None]*t[None]; rng = np.random.default_rng(3)
    Z = .010*np.sin(PI*t)[None]*np.sin(PI*u)[:, None]+.0025*np.cos(t*PI*7)[None]; V = np.stack([X, Y*seite, Z], -1).reshape(-1, 3)*L; I = np.arange(70*nv).reshape(70, nv); Fc = np.stack([I[:-1, :-1], I[1:, :-1], I[1:, 1:], I[:-1, 1:]], -1).reshape(-1, 4).tolist()
    haut = mat('fluegelhaut', '#dfe6ea', .10, lack=1., alpha=.36, ior=1.6); ader = mat('fluegelader', '#4a3322', .45); O = []
    def in_y(uu, q): v, h = fluegel_umriss(np.clip(uu, 0, 1)); return h+(v-h)*q
    Vn = [(0, 1, 1, 1, .010), (0, .58, .86, .95, .006), (0, 1, .70, .80, .008), (.30, .52, .70, .56, .006), (.52, .98, .575, .68, .005), (.52, .97, .57, .55, .005), (.25, .99, .62, .42, .0065), (0, .62, .55, .33, .008), (.62, .95, .33, .30, .005), (.62, .90, .33, .20, .005), (0, .45, .40, .14, .007), (.45, .74, .14, .12, .005), (.45, .60, .14, .03, .005), (0, .42, .25, .02, .006), (.02, .98, .012, .012, .004)]
    VV = []; FF = []; k = 0
    for a, b, qa, qb, r in Vn:
        uu = np.linspace(a, b, 26); q = qa+(qb-qa)*np.linspace(0, 1, 26); P = np.stack([uu, in_y(uu, q)*seite, .010*np.sin(PI*q)*np.sin(PI*uu)+.001], 1)*L; W = roehre(P, r*L*.42, 5).reshape(-1, 3); VV.append(W); FF += (A(zugF(26, 5))+k).tolist(); k += len(W)
    VA = np.vstack(VV); uf = np.linspace(.04, .995, 210); hf = fluegel_umriss(uf)[1]; W = np.stack([uf, hf*seite, 0*uf], 1)*L; D = np.stack([.018+.03*uf**4, -.034*seite+0*uf, 0*uf], 1)*L*rng.uniform(.7, 1.1, (210, 1)); VH = haarV(W, D, .006)
    def an(V):
        def g(f): m = A(lage(f)); return V@m[:3, :3].T+m[:3, 3]
        return g
    for n, V, F, m in ((name, V, Fc, haut), (name+'_a', VA, FF, ader), (name+'_f', VH, haarF(210), ader)): o = netz(n, an(V)(1), F, m); lebt(o, an(V)); O.append(o)
    return O
def kopf_teile(taster=True, fein=1.):
    """Kopf im eigenen Raum: Ursprung Kopfmitte, Ruessel zeigt nach -z leicht vor (+x). Augen, Fuehler, Taster"""
    rng = np.random.default_rng(5); O = []; V, F = ico(4); W = V*A([.33, .37, .37]); W[:, 0] += .05*np.clip(-V[:, 2], 0, 1); c = np.where((V[:, 2:] > .15)*(np.abs(V[:, 1:2]) < .30), F_('#c9a874'), F_('#4b3323')); O.append(netz('kopf', W, F, vmat('kopf_m', rau=.5, relief=.5, korn=38), c))
    # Facettenaugen: zwei grosse Kappen aus kleinen Linsen
    nk = int(900*fein); i = np.arange(nk)+.5; z = 1-2*i/nk; a = i*PI*(1+5**.5); K = np.stack([np.sqrt(1-z*z)*np.cos(a), np.sqrt(1-z*z)*np.sin(a), z], 1); Vk, Fk = ico(2)
    for s in (1, -1):
        d = K@A([.42, .90*s, .02]); Q = K[d > .10]; Gr = A([.375, .335, .420]); mi = A([.035, .125*s, .015]); P = Q*Gr+mi; r = .031*math.sqrt(900/nk)
        O.append(viele('auge', Vk, Fk, len(P), aug_mat(), V=(P[:, None]+Vk[None]*r*A([1, 1, 1])-Q[:, None]*r*.45).reshape(-1, 3))); W = V*(Gr-.012)+mi; O.append(netz('auge_kern', W, F, mat('auge_kern', '#070405', .3)))
        # Fuehler: Grundkugel, 13 Glieder, Haarquirle
        b = A([.31, .10*s, .16]); Ve = V*A([.085, .085, .075])+b; O.append(netz('fuehlergrund', Ve, F, mat('fuehlergrund', '#6b482c', .35, lack=.4)))
        G = glattweg([b, b+[.28, .10*s, .10], b+[.75, .30*s, .05], b+[1.25, .52*s, -.22]], 79); R = .017*np.interp(np.linspace(0, 1, 79), [0, 1], [1.25, .6])*(1+.25*(np.arange(79) % 6 == 0)); O.append(netz('fuehler', roehre(G, R, 7).reshape(-1, 3), zugF(79, 7), mat('fuehler', '#3a281b', .5)))
        T = rahmen(G); w = []; dd = []
        for j in range(5, 78, 6):
            for q in range(7): an = q*2*PI/7+j; n = T[1][j]*math.cos(an)+T[2][j]*math.sin(an); w.append(G[j]); dd.append((n*.92+T[0][j]*.55)*rng.uniform(.20, .30)*(1-j/200))
        O.append(netz('fuehlerhaar', haarV(w, dd, .0045), haarF(len(w)), mat('fuehler', '')))
        if taster: G = glattweg([A([.22, .10*s, -.24]), A([.31, .15*s, -.45]), A([.34, .16*s, -.70])], 24); R = .042*np.interp(np.linspace(0, 1, 24), [0, .5, .9, 1], [.8, 1, 1.15, .3]); O.append(netz('taster', roehre(G, R, 10).reshape(-1, 3), zugF(24, 10), mat('taster', '#4a3222', .6, relief=.6, korn=60)))
    n = 260; Q = rng.normal(size=(n, 3)); Q /= np.linalg.norm(Q, axis=1)[:, None]; Q = Q[(Q[:, 2] > .2)*(np.abs(Q[:, 1]) < .45)]; O.append(netz('kopfhaar', haarV(Q*A([.33, .37, .37]), (Q+[.5, 0, .1])*.14, .008), haarF(len(Q)), mat('kopfhaar', '#b08a50', .5)))
    V2 = V*A([.13, .13, .15])+A([.24, 0, -.29]); O.append(netz('clypeus', V2, F, mat('clypeus', '#3d291c', .4, lack=.3))); return O
RL = 2.15                                                             # Laenge des Ruessels
def ruessel_farbe(m, n, band=True): 
    u = np.linspace(0, 1, m); d = F_('#3b2719'); h = F_('#c9a673'); w = (np.exp(-((u-.52)/.10)**4) if band else 0*u)[:, None, None]; c = d+(h-d)*w; g = 1+.25*np.sin(np.arange(m)*1.9)[:, None, None]*np.sin(np.arange(n)*2.4)[None, :, None]; return (np.broadcast_to(c, (m, n, 3))*g).reshape(-1, 3).clip(0, 1)
def huelle(weg, r=.062, m=90, haare=420):
    """Unterlippe als Rohr entlang weg(f) (m Punkte), mit anliegenden Schuppen und den zwei Endlappen"""
    n = 14; u = np.linspace(0, 1, m); R = r*np.interp(u, [0, .04, .5, .90, .95, 1], [1.25, 1.05, 1, .92, 1.0, .75]); rng = np.random.default_rng(8); mt = vmat('ruessel_m', rau=.5, lack=.25, relief=.5, korn=45)
    o = netz('huelle', roehre(weg(1), R, n).reshape(-1, 3), zugF(m, n), mt, ruessel_farbe(m, n)); lebt(o, lambda f: roehre(weg(f), R, n).reshape(-1, 3)); jj = rng.integers(2, m-8, haare); qq = rng.integers(0, n, haare); ln = rng.uniform(.06, .10, haare)[:, None]
    def hf(f): P = weg(f); V = roehre(P, R, n); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; N = V-P[:, None]; N /= np.linalg.norm(N, axis=2)[..., None]; return haarV(V[jj, qq], (T[jj]+N[jj, qq]*.38)*ln, .0075)
    c = np.repeat(ruessel_farbe(m, n)[jj*n+qq]*1.5, 4, 0).clip(0, 1); h = netz('schuppen', hf(1), haarF(haare), vmat('schuppen_m', rau=.45), c); lebt(h, hf)
    V, F = ico(3); L = []
    for s in (1, -1):
        def lf(f, s=s): P = weg(f); t = P[-1]-P[-4]; t = t/np.linalg.norm(t); b = np.cross(t, [0, 1, 0]); b /= np.linalg.norm(b); y = np.cross(b, t); B = np.stack([b, y, t], 1); return (V*A([.052, .038, .115])*r/.062+A([0, .030*s, -.02])*r/.062)@B.T+P[-1]
        q = netz('lappen', lf(1), F, mat('lappen', '#7a5232', .45, lack=.3, relief=.4, korn=50)); lebt(q, lf); L.append(q)
    return [o, h]+L
def muecke(pose, kopf=True, ruessel=True):
    """pose(f) -> dict(d=(x,y,z) Versatz des Koerpers, nick=Grad, flug=0..1 (1 = Beine haengen, Fluegel schlagen), schlag=Phase, kopf=Grad, bein={i: Versatz}). Gibt die Wurzel zurueck"""
    rng = np.random.default_rng(11); koerper = []; V, F = ico(5)
    # Brust: hoher Buckel, Laengsstreifen, helle Flecken an der Seite
    W = V*A([.78, .52, .60]); W[:, 2] += .12*np.exp(-((V[:, 0]-.15)/.5)**2)*np.clip(V[:, 2], 0, 1); W[:, 2] -= .10*np.clip(-V[:, 2], 0, 1)*np.exp(-(V[:, 0]/.6)**2)
    c = np.tile(F_('#5a3d28'), (len(V), 1)); st = (np.cos(V[:, 1]*17) > .25)*(V[:, 2] > .25); c[st] = F_('#b98a4e'); se = np.sin(V[:, 0]*9+1)*np.sin(V[:, 2]*8+.5) > .35; c[(V[:, 2] < .1)] = F_('#6d4c33'); c[(V[:, 2] < .12)*se*(np.abs(V[:, 1]) > .35)] = F_('#efe4cf'); koerper.append(netz('brust', W, F, vmat('brust_m', rau=.42, lack=.35, relief=.55, korn=26), c))
    n = 900; Q = rng.normal(size=(n, 3)); Q /= np.linalg.norm(Q, axis=1)[:, None]; Q = Q[Q[:, 2] > -.1]; B = Q*A([.78, .52, .60]); B[:, 2] += .12*np.exp(-((Q[:, 0]-.15)/.5)**2)*np.clip(Q[:, 2], 0, 1); lg = np.where(np.cos(Q[:, 1]*17) > .25, .11, .16)*rng.uniform(.7, 1.3, len(Q)); D = (Q*.75+A([-.75, 0, 0]))*lg[:, None]; hc = np.repeat(np.where((np.cos(Q[:, 1]*17) > .25)[:, None], F_('#d8aa62'), F_('#4b3322')), 4, 0); koerper.append(netz('brusthaar', haarV(B, D, .009), haarF(len(Q)), vmat('haar_m', rau=.4), hc))
    koerper.append(netz('hals', V*A([.24, .17, .17])+A([.72, 0, -.10]), F, mat('hals', '#4d3422', .5))); koerper.append(netz('schildchen', V*A([.16, .26, .09])+A([-.68, 0, .30]), F, mat('schildchen', '#7a5434', .4, lack=.3)))
    # Hinterleib: 8 Ringe mit hellen Binden, Bauchseite hell
    m = 160; k = 40; u = np.linspace(0, 1, m); P = glattweg([(-.50, 0, .02), (-1.5, 0, .10), (-2.6, 0, .04), (-3.75, 0, -.16)], m); s = u*8; r = .36*np.interp(u, [0, .06, .2, .55, .85, .96, 1], [.45, .80, .98, 1.02, .78, .42, .02])*(1+.07*(s % 1)**2-.05*((s % 1) < .10)); a = np.arange(k)*2*PI/k; pr = np.stack([np.cos(a)*.92, np.sin(a)], 1)[None]*r[:, None, None]; W = zugV(P, pr)
    oben = np.cos(a)[None] > -.25; bi = (s % 1)[:, None] < .30+.10*np.cos(2*a)[None]; c = np.where(oben[..., None], np.where(bi[..., None], F_('#ecdcbd'), F_('#4a2f20')), np.where(((s % 1)[:, None] > .8)[..., None], F_('#8b6444'), F_('#dcc39a'))); c = np.broadcast_to(c, (m, k, 3)).reshape(-1, 3); koerper.append(netz('hinterleib', W.reshape(-1, 3), zugF(m, k), vmat('leib_m', rau=.38, lack=.4, relief=.35, korn=30), c))
    j = rng.integers(8, m-4, 900); q = rng.integers(0, k, 900); N = W[j, q]-P[j]; N /= np.linalg.norm(N, axis=1)[:, None]+1e-9; D = (N*.45+A([-.9, 0, 0]))*rng.uniform(.08, .16, (900, 1)); koerper.append(netz('leibhaar', haarV(W[j, q], D, .007), haarF(900), vmat('haar_m'), np.repeat(c[j*k+q]*.8, 4, 0)))
    for s_ in (1, -1):         # Schwingkoelbchen und Hinterleibsanhaenge
        koerper.append(netz('halter', V*A([.06, .06, .09])+A([-.62, .46*s_, .12]), F, mat('halter', '#e8d3a4', .4))); G = glattweg([(-.52, .36*s_, .10), (-.60, .44*s_, .13), (-.62, .46*s_, .13)], 8); koerper.append(netz('halterstiel', roehre(G, .015, 6).reshape(-1, 3), zugF(8, 6), mat('halter', '')))
        G = glattweg([(-3.70, .05*s_, -.13), (-3.85, .07*s_, -.17), (-3.98, .07*s_, -.20)], 10); koerper.append(netz('cercus', roehre(G, np.linspace(.05, .012, 10), 8).reshape(-1, 3), zugF(10, 8), mat('hals', '')))
    G = gruppe(koerper, name='koerper'); K = None
    # Fluegel
    def lage(s_):
        ruh = Matrix(((-.985, .17*1., 0), (.17*s_, .985*s_, 0), (0, 0, 1))).transposed().transposed()
        def g(f):
            p = pose(f); fl = p.get('flug', 0.); ph = p.get('schlag', 0.); el = Vector((-1, .13*s_, .16)).normalized(); vo = Vector((.13, 1*s_, -.22)).normalized(); no = el.cross(vo)*s_; vo = no.cross(el)*s_*-1 if False else vo-el*vo.dot(el); vo.normalize(); no = el.cross(vo)
            R0 = Matrix((el, vo*s_, no)).transposed(); w = math.radians(62*math.cos(ph)+8); el2 = Vector((-.12, s_*math.cos(w), math.sin(w))).normalized(); vo2 = Vector((1, 0, .45*math.sin(ph))); vo2 = (vo2-el2*vo2.dot(el2)).normalized(); no2 = el2.cross(vo2); R1 = Matrix((el2, vo2*s_, no2)).transposed()
            R = R0 if fl <= 0 else (R1 if fl >= 1 else None)
            if R is None: q0 = (R0 if s_ > 0 else R0@Matrix.Diagonal((1, 1, -1))).to_quaternion() if R0.determinant()*1 < 0 and False else None
            if R is None:
                a = [lerp(R0.col[i], R1.col[i], fl) for i in (0, 1)]; e1 = Vector(a[0]).normalized(); e2 = Vector(a[1]); e2 = (e2-e1*e2.dot(e1)).normalized(); e3 = Vector(lerp(R0.col[2], R1.col[2], fl)); e3 = e1.cross(e2)*(1 if e1.cross(e2).dot(e3) >= 0 else -1); R = Matrix((e1, e2, e3)).transposed()
            Tm = Matrix.Translation(Vector((-.12, .34*s_, .44+(.035 if s_ > 0 else 0)*(1-fl))))@R.to_4x4(); return KM(f)@Tm
        return g
    def KM(f): p = pose(f); return Matrix.Translation(Vector(p.get('d', (0, 0, 0))))@Matrix.Rotation(math.radians(-p.get('nick', 0.)), 4, 'Y')
    FL = fluegel('fluegel_l', lage(1), 1)+fluegel('fluegel_r', lage(-1), -1)
    # Beine: Huefte, Knie, Fessel, Fuss; Stand und Flug, Fuesse bleiben stehen
    b = BODEN+.05; stand = [[(.42, .22, -.42), (.60, .55, -.62), (1.35, 1.25, .75), (1.75, 1.75, b+.55), (2.0, 1.95, b+.06), (2.75, 2.1, b)], [(.05, .26, -.50), (-.05, .60, -.70), (-.35, 2.05, .95), (-.35, 2.75, b+.60), (-.32, 2.95, b+.05), (-.15, 3.75, b)], [(-.32, .24, -.46), (-.55, .55, -.62), (-1.75, 1.45, .95), (-3.1, 1.75, -.85), (-3.55, 1.8, -1.05), (-5.15, 1.75, .55)]]
    flug = [[(.42, .22, -.42), (.60, .50, -.70), (1.25, .95, -.55), (1.05, 1.15, -2.0), (1.0, 1.2, -2.4), (.65, 1.2, -3.1)], [(.05, .26, -.50), (-.05, .60, -.80), (-.35, 1.75, -.60), (-.55, 1.95, -2.1), (-.6, 1.95, -2.5), (-1.0, 1.9, -3.3)], [(-.32, .24, -.46), (-.55, .55, -.72), (-1.7, 1.25, -.35), (-2.7, 1.35, -1.7), (-3.05, 1.35, -1.95), (-4.4, 1.3, -1.9)]]
    ge = A([1, 1, .80, .22, .04, 0]); BE = []; m = 100; n = 9
    for i in range(3):
        for s_ in (1, -1):
            sp = A([1, s_, 1])
            def weg(f, i=i, s_=s_, sp=sp):
                p = pose(f); fl = p.get('beine', p.get('flug', 0.)); d = A(p.get('d', (0, 0, 0)), 'f8'); g = ge if i < 2 else A([1, 1, .95, .9, .88, .8]); Q = lerp(A(stand[i])*sp+d*g[:, None], A(flug[i])*sp+d, fl); Q = Q+A((p.get('bein') or {}).get((i, s_), np.zeros((6, 3)))); km = Q.copy()
                P = [km[0]*(1-t)+km[1]*t for t in np.linspace(0, 1, 5)[:-1]]
                def bogen(a, c, h, k): t = np.linspace(0, 1, k, endpoint=False)[:, None]; return a+(c-a)*t+A([0, 0, 1])*h*np.sin(PI*t)
                return np.vstack([P, bogen(km[1], km[2], .10, 28), bogen(km[2], km[3], -.05, 30), bogen(km[3], km[4], 0, 6), bogen(km[4], km[5], .16 if i == 2 else -.0, 31), km[5:]])
            def rad(): return np.concatenate([np.linspace(.13, .10, 4), .085*np.interp(np.linspace(0, 1, 28), [0, .1, .35, .9, 1], [.8, .85, 1, .75, .95]), .058*np.interp(np.linspace(0, 1, 30), [0, .06, .9, 1], [1.25, .85, .8, 1.05]), np.full(6, .044), .040*np.linspace(1, .62, 31), [.016]])
            R = rad(); mm = len(R); dk = F_('#3a2619'); he = F_('#ead9b8'); c = np.tile(dk, (mm, 1)); c[:4] = F_('#8a6340'); c[4:16] = F_('#a87f52'); c[30:34] = he; c[60:64] = he
            for q in range(68, mm, 7): c[q:q+3] = he
            C = np.repeat(c, n, 0); o = netz('bein', roehre(weg(1), R, n).reshape(-1, 3), zugF(mm, n), vmat('bein_m', rau=.42, lack=.25, relief=.4, korn=40), C); lebt(o, lambda f, weg=weg, R=R: roehre(weg(f), R, n).reshape(-1, 3)); BE.append(o)
            nh = 260; jj = rng.integers(5, mm-2, nh); qq = rng.integers(0, n, nh); ln = rng.uniform(.07, .15, nh)[:, None]
            def hf(f, weg=weg, R=R, jj=jj, qq=qq, ln=ln): P = weg(f); W = roehre(P, R, n); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]+1e-9; N = W-P[:, None]; N /= np.linalg.norm(N, axis=2)[..., None]+1e-9; return haarV(W[jj, qq], (T[jj]+N[jj, qq]*.6)*ln, .0065)
            h = netz('beinhaar', hf(1), haarF(nh), vmat('haar_m'), np.repeat(C[jj*n+qq]*.9, 4, 0)); lebt(h, hf); BE.append(h)
    H = None
    if kopf:
        H = gruppe(kopf_teile()+(huelle(lambda f: np.stack([np.linspace(.24, .24+.10*RL, 90), np.zeros(90), np.linspace(-.36, -.36-RL, 90)], 1)) if ruessel else []), name='kopf')
    def setz(f):
        G.matrix_basis = KM(f)
        if H: H.matrix_basis = KM(f)@Matrix.Translation(Vector((1.02, 0, -.16)))@Matrix.Rotation(math.radians(-pose(f).get('kopf', 0.)), 4, 'Y')
    takt(setz); import bpy; root = bpy.data.objects.new('muecke', None); bpy.context.scene.collection.objects.link(root)
    for o in [G]+([H] if H else [])+FL+BE: o.parent = root
    setz(1); return root
# ================================================================= Haut von aussen
def haut_mat(name='armhaut', farbe='#e6ae8c', dunkel='#dc9e7e', felder=4.6, tiefe=.016, sss=.35, sss_r=.35):
    """Hautfelderung (Furchen zwischen kleinen Rauten) + feine Poren; felder = Felder je mm"""
    m = mat(name, farbe, .46, sss=sss, sss_r=sss_r, lack=.18); nt = m.node_tree; n = nt.nodes; L = nt.links.new
    if n.get('fertig'): return m
    p = next(q for q in n if q.type == 'BSDF_PRINCIPLED'); p.inputs['Coat Roughness'].default_value = .35; tc = n.new('ShaderNodeTexCoord'); tc.name = 'fertig'; nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = .9; mv = n.new('ShaderNodeVectorMath'); mv.operation = 'MULTIPLY_ADD'; mv.inputs[1].default_value = (.5, .5, .5); L(tc.outputs['Object'], nz.inputs['Vector']); L(nz.outputs['Color'], mv.inputs[0]); sk = n.new('ShaderNodeVectorMath'); sk.operation = 'MULTIPLY'; sk.inputs[1].default_value = (1., .62, 1.); L(tc.outputs['Object'], sk.inputs[0]); L(sk.outputs[0], mv.inputs[2])
    def vor(sc): v = n.new('ShaderNodeTexVoronoi'); v.feature = 'DISTANCE_TO_EDGE'; v.voronoi_dimensions = '2D'; v.inputs['Scale'].default_value = sc; L(mv.outputs[0], v.inputs['Vector']); r = n.new('ShaderNodeMapRange'); r.interpolation_type = 'SMOOTHSTEP'; r.inputs['From Max'].default_value = .24; L(v.outputs['Distance'], r.inputs['Value']); return r.outputs[0]
    a = vor(felder); b = vor(felder*2.7); f = n.new('ShaderNodeTexNoise'); f.inputs['Scale'].default_value = felder*9; L(tc.outputs['Object'], f.inputs['Vector']); s = n.new('ShaderNodeMath'); s.operation = 'MULTIPLY_ADD'; s.inputs[1].default_value = .45; L(b, s.inputs[0]); L(a, s.inputs[2]); s2 = n.new('ShaderNodeMath'); s2.operation = 'MULTIPLY_ADD'; s2.inputs[1].default_value = .25; L(f.outputs[0], s2.inputs[0]); L(s.outputs[0], s2.inputs[2])
    bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .75; bp.inputs['Distance'].default_value = tiefe; L(s2.outputs[0], bp.inputs['Height']); L(bp.outputs[0], p.inputs['Normal']); r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (*rgb(dunkel), 1); r.color_ramp.elements[1].color = (*rgb(farbe), 1); r.color_ramp.elements[0].position = .15; r.color_ramp.elements[1].position = 1.; g = n.new('ShaderNodeTexNoise'); g.inputs['Scale'].default_value = .5; L(tc.outputs['Object'], g.inputs['Vector']); q = n.new('ShaderNodeMath'); q.operation = 'MULTIPLY_ADD'; q.inputs[1].default_value = .9; q.inputs[2].default_value = .10; L(a, q.inputs[0]); mm = n.new('ShaderNodeMath'); mm.operation = 'MULTIPLY'; L(q.outputs[0], mm.inputs[0]); w = n.new('ShaderNodeMapRange'); w.inputs['From Min'].default_value = .3; w.inputs['From Max'].default_value = .7; w.inputs['To Min'].default_value = .45; w.inputs['To Max'].default_value = 1.1; L(g.outputs[0], w.inputs['Value']); L(w.outputs[0], mm.inputs[1]); L(mm.outputs[0], r.inputs[0]); L(r.outputs[0], p.inputs['Base Color']); return m
def arm(z=BODEN, R=26., b=22., n=160, dellen=None, haare=26, seed=4, felder=4.6, frei=()):
    """Unterarm: gewoelbte Flaeche entlang x; dellen(f) -> [(x, y, tiefe, breite)]"""
    X, Y = np.meshgrid(np.linspace(-b, b, n), np.linspace(-b*.75, b*.9, n)); H = z+np.sqrt(np.maximum(R*R-Y*Y, 1))-R+.10*np.sin(X*.5+1)*np.sin(Y*.4)+.03*np.sin(X*1.7)*np.sin(Y*1.9+1); I = np.arange(n*n).reshape(n, n); Fc = np.stack([I[:-1, :-1], I[:-1, 1:], I[1:, 1:], I[1:, :-1]], -1).reshape(-1, 4).tolist(); V = np.stack([X, Y, H], -1).reshape(-1, 3); o = netz('arm', V, Fc, haut_mat(felder=felder))
    if dellen:
        def g(f):
            W = V.copy()
            for x, y, t, w in dellen(f): W[:, 2] -= t*np.exp(-((V[:, 0]-x)**2+(V[:, 1]-y)**2)/w**2)
            return W
        lebt(o, g)
    rng = np.random.default_rng(seed); VV = []; FF = []; k = 0; P = []
    while len(P) < haare:
        x, y = rng.uniform(-13, 13), rng.uniform(-6, 15)
        if all((x-a)**2+(y-c)**2 > r*r for a, c, r in frei): P.append((x, y))
    for x, y in P:
        h = z+math.sqrt(R*R-y*y)-R; l = rng.uniform(4.5, 8); w = rng.uniform(-.4, .4); Q = glattweg([(x, y, h-.2), (x+.35*l*.5, y+w*.3, h+l*.42), (x+l*.85, y+w*l*.3, h+l*.62)], 22); W = roehre(Q, np.linspace(.055, .008, 22), 7).reshape(-1, 3); VV.append(W); FF += (A(zugF(22, 7))+k).tolist(); k += len(W)
    if P: netz('haerchen', np.vstack(VV), FF, mat('haerchen', '#4a3020', .35, lack=.3))
    return o
# ================================================================= Stechborsten
FARBE = dict(saege='#ff8412', spreiz='#7fdc4e', trink='#e3222b', spuck='#12c7c4')
def bmat(art, **k): return mat('borste_'+art, FARBE[art], .24, sss=.12, sss_r=.02, lack=.7, **k)
def borste(art, weg, r, m=None, ref=(0, -1, 0), seite=1, zaehne=12, name=None):
    """weg(f, u) -> Punkte fuer u 0 (Kopf) .. 1 (Spitze); r halbe Breite. saege: Zaehne aussen vor der Spitze; trink: schraege Spitze; spuck: flach mit Mittelgrat und Kanal; spreiz: duenne glatte Klinge"""
    m = m or {'saege': 330, 'trink': 110}.get(art, 90); u = 1-(1-np.linspace(0, 1, m))**(1.9 if art != 'saege' else 1.55); n = 18; a = np.arange(n)*2*PI/n; e = 1-u
    if art == 'saege':
        w = r*.50*np.clip(e/.13, 0, 1)**.62; z0 = .045; z1 = .36; k = np.clip((e-z0)/(z1-z0), 0, 1); ph = (k*zaehne) % 1; zahn = np.where((e > z0)*(e < z1), (1-ph)**1.15*.52*r*np.clip((e-z0)/.05, .45, 1), 0); wl = w; wr = w+zahn; d = r*.30*np.clip(e/.10, .03, 1)**.7
        if seite < 0: wl, wr = wr, wl
    elif art == 'trink': wl = r*np.clip(e/.075, 0, 1)**.8*1.; wr = r*np.clip(e/.012, 0, 1)**.5*np.where(e < .075, 1-0*e, 1); d = r*np.clip(e/.05, .06, 1)**.7
    elif art == 'spreiz': w = r*.42*np.clip(e/.10, 0, 1)**.6*(1+.45*np.exp(-((e-.09)/.05)**2)); wl = wr = w; d = r*.20*np.clip(e/.06, .05, 1)
    else: w = r*.72*np.clip(e/.05, .0, 1)**.55; wl = wr = w; d = r*.34*np.clip(e/.05, .05, 1)
    c, s = np.cos(a), np.sin(a); q = np.where(c[None] > 0, c[None]*wr[:, None], c[None]*wl[:, None]); t = np.sign(s)[None]*np.abs(s)[None]**(1. if art in ('trink',) else 1.5)*d[:, None]
    if art == 'spuck': t = t+np.where(s[None] > 0, .30*r*np.exp(-(c/.32)**2)[None]*np.clip(e/.05, 0, 1)[:, None], 0)
    pr = np.stack([t, q], -1); f_ = lambda f: zugV(weg(f, u), pr, ref).reshape(-1, 3); return lebt(netz(name or art, f_(1), zugF(m, n), bmat(art)), f_)
def gerade(a, b): a, b = A(a, 'f8'), A(b, 'f8'); return lambda u: a+(b-a)*u[:, None]
# ================================================================= Gewebe im Schnitt (z = 0 Hautoberflaeche, Schnitt bei y = 0, Blick aus -y)
def rauschen(seed, n=9, lo=2., hi=14.):
    q = np.random.default_rng(seed); k = q.uniform(lo, hi, n); p = q.uniform(0, 6.28, n); a = 1/np.sqrt(k); a /= a.sum(); return lambda x: sum(b*np.sin(c*x+d) for b, c, d in zip(a, k, p))
def ruhe(o, V): o.data.attributes.new('ruhe', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', A(V, 'f4').ravel()); return o
def _knoten(name, **k):
    m = mat(name, **k); nt = m.node_tree; n = nt.nodes
    if n.get('ruhe'): return m, None, None, None, None
    a = n.new('ShaderNodeAttribute'); a.attribute_name = 'ruhe'; a.name = 'ruhe'; t = n.new('ShaderNodeAttribute'); t.attribute_name = 'tief'; return m, n, nt.links.new, a, t
def _rampe(n, stufen):
    r = n.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
    while len(e) < len(stufen): e.new(.5)
    for q, (p, c) in zip(e, stufen): q.position = p; q.color = (*rgb(c), 1)
    return r
def zell_mat(k=62.):
    """lebende Oberhaut: Zellen mit Kern, unten eine dunkle Keimschicht"""
    m, n, L, a, t = _knoten('zellen', farbe='#f0b8a4', rau=.33, sss=.25, sss_r=.03, lack=.35)
    if n is None: return m
    p = next(q for q in n if q.type == 'BSDF_PRINCIPLED'); v = n.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = k; v.inputs['Randomness'].default_value = .8; mv = n.new('ShaderNodeVectorMath'); mv.operation = 'MULTIPLY'; mv.inputs[1].default_value = (1, .7, 1.12); L(a.outputs['Vector'], mv.inputs[0]); L(mv.outputs[0], v.inputs['Vector']); r = _rampe(n, [(.0, '#8a4d8e'), (.22, '#9c5a94'), (.30, '#f2b39f'), (.62, '#f7c9b6'), (.80, '#fff0e4')]); L(v.outputs['Distance'], r.inputs[0])
    r2 = _rampe(n, [(0, '#ffffff'), (.55, '#ffffff'), (.86, '#c98aa6'), (1, '#a8668f')]); L(t.outputs['Fac'], r2.inputs[0]); mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs['Factor'].default_value = 1; L(r.outputs[0], mx.inputs[6]); L(r2.outputs[0], mx.inputs[7]); L(mx.outputs[2], p.inputs['Base Color'])
    b = n.new('ShaderNodeBump'); b.invert = True; b.inputs['Strength'].default_value = .6; b.inputs['Distance'].default_value = .35/k; L(v.outputs['Distance'], b.inputs['Height']); L(b.outputs[0], p.inputs['Normal']); return m
def horn_mat():
    """Hornschicht: viele duenne, blasse Lagen"""
    m, n, L, a, t = _knoten('horn', farbe='#f6dcb8', rau=.4, sss=.2, sss_r=.02, lack=.3)
    if n is None: return m
    p = next(q for q in n if q.type == 'BSDF_PRINCIPLED'); z = n.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value = 1.; mv = n.new('ShaderNodeVectorMath'); mv.operation = 'MULTIPLY'; mv.inputs[1].default_value = (9, 9, 330); L(a.outputs['Vector'], mv.inputs[0]); L(mv.outputs[0], z.inputs['Vector']); r = _rampe(n, [(.35, '#d9a877'), (.5, '#f3d3a8'), (.65, '#fff1d8')]); L(z.outputs[0], r.inputs[0]); L(r.outputs[0], p.inputs['Base Color']); b = n.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .5; b.inputs['Distance'].default_value = .008; L(z.outputs[0], b.inputs['Height']); L(b.outputs[0], p.inputs['Normal']); return m
def leder_mat():
    m, n, L, a, t = _knoten('leder', farbe='#e07a78', rau=.38, sss=.25, sss_r=.05, lack=.3)
    if n is None: return m
    p = next(q for q in n if q.type == 'BSDF_PRINCIPLED'); z = n.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value = 1.; z.inputs['Detail'].default_value = 4; mv = n.new('ShaderNodeVectorMath'); mv.operation = 'MULTIPLY'; mv.inputs[1].default_value = (8, 8, 42); L(a.outputs['Vector'], mv.inputs[0]); L(mv.outputs[0], z.inputs['Vector']); r = _rampe(n, [(.30, '#b8414c'), (.5, '#dd6f6f'), (.70, '#f0a197')]); L(z.outputs[0], r.inputs[0]); L(r.outputs[0], p.inputs['Base Color']); b = n.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .6; b.inputs['Distance'].default_value = .02; L(z.outputs[0], b.inputs['Height']); L(b.outputs[0], p.inputs['Normal']); return m
def xgitter(a, b, n, dicht=()):
    x = np.linspace(a, b, 4000); d = np.ones_like(x)
    for c, w, k in dicht: d += k*np.exp(-((x-c)/w)**2)
    s = np.cumsum(d); s = (s-s[0])/(s[-1]-s[0]); return np.interp(np.linspace(0, 1, n), s, x)
class Gewebe:
    """Block aus Hornschicht, Oberhaut (Papillen), Lederhaut mit Fasern, Fett. feld(P, f) verformt alles gemeinsam (Nadelkanal, Delle, Quaddel)"""
    def __init__(s, x=(-2, 2), unten=-2., hinten=1.2, feld=None, dicht=(), nx=260, horn=.028, haut=.115, pap=.035, welle=26., fett=-1.55, fasern=170, faser_r=(.010, .024), faser_l=(.25, .8), felder=7., seed=1, zf=None, weg=None, nz=60, fett_r=(.09, .17), spalt=False, haut_name='blockhaut'):
        s.feld = feld or (lambda P, f: P); s.x = x; h1 = rauschen(seed, 9, 4, 30); h2 = rauschen(seed+1, 7, welle*.6, welle*1.5); h3 = rauschen(seed+2, 6, 2, 9); s.oben = lambda X: .016*h1(X); s.basal = lambda X: s.oben(X)*.6-haut-pap*(2.1*h2(X)); X = xgitter(*x, nx, dicht); s.hornz = lambda X: s.oben(X)-horn*(1+.35*h1(X*3+2))
        s.fettz = lambda X: fett+.07*h3(X); lag = [('horn', s.oben, s.hornz, 7, horn_mat()), ('zellen', s.hornz, s.basal, 16, zell_mat()), ('leder', s.basal, (s.fettz if fett > unten else (lambda X: 0*X+unten)), nz, leder_mat())]+([('fettgrund', s.fettz, lambda X: 0*X+unten, 14, M('fett'))] if fett > unten else [])
        for nm, zo, zu, k, m in lag:
            t = np.linspace(0, 1, k); Z = zo(X)[None]*(1-t[:, None])+zu(X)[None]*t[:, None]; V = np.stack([np.broadcast_to(X, Z.shape), 0*Z-(.004 if nm == 'horn' else 0), Z], -1).reshape(-1, 3); I = np.arange(k*nx).reshape(k, nx); F = np.stack([I[:-1, :-1], I[1:, :-1], I[1:, 1:], I[:-1, 1:]], -1); F = (F[:, X[:-1]*X[1:] > 0] if spalt else F).reshape(-1, 4).tolist(); o = s.teil(nm, V, F, m); o.data.attributes.new('tief', 'FLOAT', 'POINT').data.foreach_set('value', np.repeat(t, nx).astype('f4'))
        Y = np.r_[-.004, np.linspace(0, 1, 40)[1:]**1.5*hinten]; ff = rauschen(seed+5, 6, 3, 14); H = s.oben(X)[None]+.010*ff(Y)[:, None]*np.clip(Y/.1, 0, 1)[:, None]; V = np.stack([np.broadcast_to(X, H.shape), np.broadcast_to(Y[:, None], H.shape), H], -1).reshape(-1, 3); I = np.arange(len(Y)*nx).reshape(len(Y), nx); s.teil('oberseite', V, np.stack([I[:-1, :-1], I[:-1, 1:], I[1:, 1:], I[1:, :-1]], -1).reshape(-1, 4).tolist(), haut_mat(haut_name, felder=felder, tiefe=.05/felder, sss_r=.05))
        if spalt:          # offene Wunde bei x = 0: Seitenwaende und Rueckwand mit eigenen Fasern
            zz = np.linspace(-.02, unten, 70); yy = np.r_[0, .01, .03, .06, .10, .15]; I = np.arange(70*6).reshape(70, 6); F = np.stack([I[:-1, :-1], I[1:, :-1], I[1:, 1:], I[:-1, 1:]], -1).reshape(-1, 4).tolist()
            for e in (-1, 1): Yg, Zg = np.meshgrid(yy, zz); s.teil('wandung', np.stack([0*Yg+e*2e-4, Yg, Zg], -1).reshape(-1, 3), F, leder_mat())
            rg = np.random.default_rng(21); VV = []; FF = []; k = 0
            for i in range(90): zm = rg.uniform(unten, -.02); w = np.linspace(-.24, .24, 24); rr = rg.uniform(.010, .022); nk = rauschen(2000+i, 4, 12, 30); V = roehre(np.stack([w, np.full(24, rg.uniform(.17, .20)), zm+rg.uniform(-.4, .4)*w+.02*nk(w)], 1), rr, 7).reshape(-1, 3); VV.append(V); FF += (A(zugF(24, 7))+k).tolist(); k += len(V)
            netz('rueckfasern', np.vstack(VV), FF, mat('rueckfasern', '#b93a48', .4, lack=.3, fleck=.6, korn=60)); netz('rueckwand', [(-.3, .21, 0), (.3, .21, 0), (.3, .21, unten), (-.3, .21, unten)], [(0, 1, 2, 3)], mat('rueckwand', '#7c1f2c', .6))
        for xx in x:        # Seiten
            Yq = np.array([0, hinten]); V = np.array([(xx, y, z) for z in (0, unten) for y in Yq]); s.teil('seite', V, [(0, 1, 3, 2)], leder_mat())
        rng = np.random.default_rng(seed+7); VV = []; CC = []; FF = []; k = 0; pal = [F_(q) for q in ('#f3b4a8', '#e98d86', '#d9616a', '#f8cfc2', '#e47c7c', '#c94b58')]
        zlo = fett if fett > unten else unten
        for i in range(fasern):
            xm = rng.uniform(*x); L_ = rng.uniform(*faser_l); zt = -haut-pap*1.6-.03; zm = rng.uniform(zlo+.02, zt) if zf is None else rng.uniform(*zf); nk = rauschen(1000+i, 4, 6/L_*.6, 14/L_); w = np.linspace(-.5, .5, 22); rr = rng.uniform(*faser_r); P = np.stack([xm+w*L_, np.full(22, rng.uniform(-.3, .7)*rr), zm+rng.uniform(-.35, .35)*w*L_+nk(w*L_)*L_*.10], 1); ok = (P[:, 0] > x[0])*(P[:, 0] < x[1]); P[:, 2] = np.minimum(P[:, 2], s.basal(P[:, 0])-rr*1.2); P[:, 0] = P[:, 0].clip(*x)
            if spalt and rng.random() < .9: P[:, 0] = np.where(np.sign(P[:, 0]) == np.sign(xm), P[:, 0], np.sign(xm)*.003)
            V = roehre(P, rr*np.sin(PI*np.linspace(.04, .96, 22))**.45, 7).reshape(-1, 3); VV.append(V); FF += (A(zugF(22, 7))+k).tolist(); k += len(V); CC.append(np.tile(pal[rng.integers(len(pal))]*rng.uniform(.9, 1.1), (len(V), 1)))
        if fasern: s.teil('fasern', np.vstack(VV), FF, vmat('fasern_m', rau=.32, sss=.2, sss_r=.03, lack=.45), np.vstack(CC).clip(0, 1))
        if fett > unten:
            Vk, Fk = ico(3); P = []; 
            for i in range(int((x[1]-x[0])*(fett-unten)*70)): q = rng.uniform(*fett_r); xx = rng.uniform(*x); P.append((xx, rng.uniform(-.02, .05), rng.uniform(unten, s.fettz(np.array([xx]))[0]-q*.75), q))
            P = A(P); V = (P[:, None, :3]+Vk[None]*P[:, None, 3:]*A([1, .55, .92])).reshape(-1, 3); s.teil('fettzellen', V, (A(Fk)[None]+np.arange(len(P))[:, None, None]*len(Vk)).reshape(-1, 3).tolist(), M('fett', korn=6, sss_r=.08))
    def teil(s, name, V, F, m, farbe=None, extra=None):
        """V: Ruhelage (Feld wird je Bild angewandt)"""
        V = A(V, 'f8'); o = ruhe(netz(name, V, F, m, farbe), V); return lebt(o, lambda f: s.feld(V.copy(), f))
    def rohr(s, name, P, R, m, n=12, k=60, roh=False): P = glattweg(P, k) if not roh else A(P); R = np.interp(np.linspace(0, 1, len(P)), np.linspace(0, 1, len(np.atleast_1d(R))), np.atleast_1d(R)); return s.teil(name, roehre(P, R, n).reshape(-1, 3), zugF(len(P), n), m)
    def kapillaren(s, xs, z0, r=.010, tief=.0):
        for i, xx in enumerate(xs):
            zt = float(s.basal(np.array([xx]))[0])-.028; 
            for nm, d, m in (('a', -1, 'ader_rot'), ('v', 1, 'ader_blau')): s.rohr('kap'+nm, [(xx+d*.06+.05*math.sin(xx*9), -.004, z0), (xx+d*.03-.045*math.sin(xx*7+d), -.010, z0*.72+zt*.28), (xx+d*.04+.03*math.sin(xx*11), -.010, z0*.4+zt*.6), (xx+d*.026, -.012, zt-.03), (xx+d*.010, -.012, zt), (xx, -.012, zt+.006)], [r*1.2, r, r*.85, r*.8, r*.75], m, 8, 30)
    def haar(s, xx, tief=1.35, r=.035, neig=.35, oben=1.1):
        """Haarbalg mit Zwiebel, Talgdruese und Haar"""
        P = lambda z: (xx+neig*z, -.02, z); s.rohr('balg', [P(.0), P(-.15), P(-tief*.5), P(-tief*.85), P(-tief)], [r*1.9, r*1.8, r*1.9, r*2.6, r*1.2], zell_mat(), 14, 60); s.rohr('haar', [(xx+neig*z+(.12*z*z if z > 0 else 0), -.05 if z < .05 else -.03, z) for z in (-tief*.92, -tief*.5, 0, oben*.5, oben)], [r*1.1, r, r, r*.8, r*.15], mat('haerchen', '#4a3020', .35, lack=.3), 10, 60); V, F = ico(3); rng = np.random.default_rng(3)
        for i in range(9): a = rng.uniform(0, 6.28); q = P(-tief*.42); s.teil('talg', V*rng.uniform(.045, .07)+A([q[0]+.12+.075*math.cos(a), -.01+.02*math.sin(a*3), q[2]+.09*math.sin(a)]), F, M('fett', farbe='#f7d98a', korn=9, sss_r=.05))
def kanal(P, a, r_, D, r, weit=1.):
    """macht Platz fuer eine Borste: Rinne entlang a + s*r_ (Einheitsvektor in xz) bis Tiefe D"""
    if D <= 0: return P
    a = A(a); d = A(r_); X = P-a; s = X@d; qn = A([d[2], 0, -d[0]])*-1; q = X@qn; k = np.clip((D-s)/(r*3), 0, 1)*np.clip((s+r*2)/(r*2), 0, 1); vorn = np.exp(-np.clip(P[:, 1], 0, None)/(r*4)); P = P+(np.sign(q)*r*.75*weit*np.exp(-np.abs(q)/(r*1.6))*k*vorn)[:, None]*qn; P[:, 1] += r*1.25*np.exp(-(q/(r*.95))**4)*k*(P[:, 1] < r*2); return P
def delle(P, x0, t, w): P[:, 2] -= t*np.exp(-np.abs(P[:, 0]-x0)/w)*np.exp(-np.clip(P[:, 1], 0, None)/w)*np.exp(np.clip(P[:, 2], None, 0)/(w*1.6)); return P
RBK = None
def blutzelle():
    """Netz einer roten Blutzelle, Radius 1, beidseits eingedellt"""
    pr = np.array([(0, -.13), (.25, -.14), (.5, -.22), (.72, -.29), (.9, -.24), (1., -.0), (.9, .24), (.72, .29), (.5, .22), (.25, .14), (0, .13)]); n = 18; a = np.arange(n)*2*PI/n; V = np.stack([pr[:, :1]*np.cos(a), pr[:, :1]*np.sin(a), np.repeat(pr[:, 1:], n, 1)], -1).reshape(-1, 3); return V, zugF(len(pr), n)
def drehungen(k, seed): 
    q = np.random.default_rng(seed); ax = q.normal(size=(k, 3)); ax /= np.linalg.norm(ax, axis=1)[:, None]; return ax, q.uniform(0, 6.28, k), q.uniform(.03, .10, k)*q.choice([-1, 1], k)
def drehmat(ax, w): c = np.cos(w)[:, None, None]; s = np.sin(w)[:, None, None]; K = np.zeros((len(ax), 3, 3)); K[:, 0, 1] = -ax[:, 2]; K[:, 0, 2] = ax[:, 1]; K[:, 1, 0] = ax[:, 2]; K[:, 1, 2] = -ax[:, 0]; K[:, 2, 0] = -ax[:, 1]; K[:, 2, 1] = ax[:, 0]; return np.eye(3)[None]*c+s*K+(1-c)*ax[:, :, None]*ax[:, None, :]
def blutstrom(name, k, ort, r, seed=1):
    """ort(f) -> (k,3) Mittelpunkte und (k,) Groesse"""
    V, F = blutzelle(); ax, w0, dw = drehungen(k, seed); g = np.random.default_rng(seed).uniform(.85, 1.1, k)*r
    def fn(f): P, S = ort(f); R = drehmat(ax, w0+dw*f); return (np.einsum('kij,nj->kni', R, V)*(g*S)[:, None, None]+P[:, None]).reshape(-1, 3)
    return viele(name, V, F, k, M('blut', farbe='#d3121f', sss_r=.01), fn)
# ================================================================= Einstellungen
def s2(t):
    anfang(); studio(s=5, mitte=(0, 0, -.5)); f0 = t.wort('sitzt'); 
    def pose(f):
        a = (1-min(1, max(0, (f+3)/(f0+3))))**1.25; fl = 1-ez(f, f0+1, f0+11); w = nachwippen(f, f0, 5.5, 8); atm = .03*math.sin(f*.35)
        return dict(d=(-3.2*a, -.5*a, 4.2*a-.42*w+atm*(f > f0+20)), nick=-10*a+4*w, flug=min(1, fl+.0), beine=1-ez(f, f0-6, f0+.5), schlag=f*2.55, kopf=34-15*ez(f, f0+20, f0+32)+5*w, bein={(2, 1): [(0, 0, 0)]*3+[(0, 0, .10*math.sin(f*.33)), (0, 0, .14*math.sin(f*.33)), (0, 0, .35*math.sin(f*.33))], (2, -1): [(0, 0, 0)]*4+[(0, 0, .1*math.sin(f*.29+2)), (0, 0, .30*math.sin(f*.29+2))]})
    muecke(pose); arm(frei=((0, 0, 5.2), (0, -6, 4)))
    kamera([(1, (11.5, -13.5, 3.6), (-.1, 0, -.55)), (t.N, (10.6, -10.2, 2.2), (-.1, 0, -.95))], 50)

def s3(t):
    anfang(); a, b = t.wort('Rüssel'), t.wort('Nadel'); studio(s=2.2, mitte=(1.2, 0, -1), fuell=.9)
    def hoch(f): return 13*(1-ez(f, a-4, a+1))+11*ez(f, a+5, a+12)*(1-ez(f, b-6, b))+4*nachwippen(f, b, 5, 7)*.6
    vb = [(0, 0, 0), (0, 0, 0), (-1.3, .1, .1), (-2.1, .1, 0), (-2.3, .1, 0), (-2.6, .1, 0)]; pose = lambda f: dict(d=(0, 0, .02*math.sin(f*.3)), kopf=19+hoch(f), schlag=0, bein={(0, -1): vb})
    muecke(pose); arm(n=220, b=14, haare=9, frei=((1.2, 0, 2.6), (1, -5, 5)), dellen=lambda f: [(2.31, 0, .10*max(0, 1-hoch(f)/5), .22)])
    kamera([(1, (3.6, -4.3, .55), (1.12, -.1, -.28)), (round(t.N*.35), (3.7, -4.3, .2), (1.40, 0, -.85)), (t.N, (4.1, -3.7, -1.35), (2.02, 0, -1.92))], 62, fstop=None)
def s4(t):
    anfang(); h = t.wort('Hülle'); studio(s=2.6, mitte=(0, 1, 0)); m = 60; y = np.linspace(0, 1, m)**1.3*13; W = np.stack([.012*y**2, y, .016*y**2], 1)
    auf = lambda f: .16+.86*(1-math.exp(-max(0, f-h+3)/4.5)*math.cos(max(0, f-h+3)*.55))
    def rinne(ri, ra, n=34):
        def g(f):
            al = auf(f); S = 2*PI-.32; R = S/(2*PI-2*al); w = np.linspace(-(PI-al), PI-al, n); mitte = (ri+ra)/2; d = (ra-ri)/2; e = np.linspace(-PI/2, PI/2, 7)[1:-1]; c0 = R*1.-1.
            P = lambda q, r: np.stack([-(r+(R-1)*1.)*np.cos(q)+c0, (r+(R-1))*np.sin(q)], -1); ende = lambda q, s_: np.stack([-(mitte+R-1+d*np.sin(e*s_))*np.cos(q+s_*0+d*np.cos(e)/R*np.sign(q))+c0, (mitte+R-1+d*np.sin(e*s_))*np.sin(q+d*np.cos(e)/R*np.sign(q))], -1)
            return W, np.concatenate([P(w, ri), ende(w[-1], 1), P(w[::-1], ra), ende(w[0], -1)])
        return g
    rk = mat('rinne_kante', '#5b3a22', .4, lack=.4); zug('chitin', rinne(.94, 1.06), mat('chitin', '#6a4024', .34, lack=.55, relief=.5, korn=9), deckel_mat=rk); zug('wand', rinne(.70, .945), mat('wand_innen', '#c79a68', .3, lack=.5, relief=.3, korn=6), deckel_mat=mat('wand_schnitt', '#f1d9b4', .45, sss=.3, sss_r=.1, relief=.5, korn=9, fleck=.5, fleck_farbe='#dcb184'))
    def scheibe(z, x, rz, rx, n=26, kr=0.): a = np.arange(n)*2*PI/n; p = np.stack([np.cos(a)*rz, np.sin(a)*rx], 1); p[:, 0] += kr*p[:, 1]**2; return p+A([z, x])
    vor = lambda f: ez(f, h-2, h+10); Wv = lambda f, k=0.: W-A([0, .42*vor(f)+.10*k, 0])
    # Trinkrohr (oben, unten offene Rinne), Spreizer, Speichelborste, Saegen
    def trink(f): a = np.linspace(-PI*.86, PI*.86, 30); o = np.stack([np.cos(a)*.40, np.sin(a)*.40], 1); i = np.stack([np.cos(a[::-1])*.255, np.sin(a[::-1])*.255], 1); return Wv(f, 2), np.concatenate([o, i])+A([.20+.05*vor(f), 0])
    hell = dict(trink='#ff7a78', spuck='#8ff2ec', spreiz='#c9f7a8', saege='#ffa440'); dk = lambda q: mat('schnitt_'+q, hell[q], .4, sss=.2, sss_r=.05, lack=.3)
    zug('trink', trink, bmat('trink'), deckel_mat=dk('trink'))
    for s_ in (1, -1):
        zug('spreiz', lambda f, s_=s_: (Wv(f, 1), scheibe(-.235, s_*.155, .035, .135, kr=0)), bmat('spreiz'), deckel_mat=dk('spreiz'))
        def saege(f, s_=s_): a = np.linspace(-1.25, .25, 14); sp = .05*vor(f); o = np.stack([np.sin(a)*.66, s_*np.cos(a)*.66], 1); i = np.stack([np.sin(a[::-1])*.50, s_*np.cos(a[::-1])*(.50)], 1); return Wv(f, .5), np.concatenate([o, i])[::(1 if s_ < 0 else -1)]+A([-.02, s_*sp-.0])
        zug('saege', saege, bmat('saege'), deckel_mat=dk('saege'))
        zug('luftrohr', lambda f, s_=s_: (W-A([0, .012, 0]), (lambda R, q: scheibe(-(.822+R-1)*math.cos(q)+R-1, s_*(.822+R-1)*math.sin(q), .07, .07))((2*PI-.32)/(2*PI-2*auf(f)), 1.15*(PI-auf(f))/2.98)), mat('luftrohr', '#dff3fb', .3), deckel_mat=mat('luftrohr', ''))
    zug('spuck', lambda f: (Wv(f, 1.5), scheibe(-.375, 0, .085, .30)), bmat('spuck'), deckel_mat=dk('spuck')); zug('kanal', lambda f: (Wv(f, 1.5)-A([0, .01, 0]), scheibe(-.375, 0, .035, .045)), mat('kanal', '#0b5a60', .4))
    rng = np.random.default_rng(2); nh = 700; w = rng.uniform(-2.7, 2.7, nh); yy = rng.uniform(.1, 11, nh); ln = rng.uniform(.35, .6, nh)
    def haar(f): al = auf(f); R = (2*PI-.32)/(2*PI-2*al); q = w*(PI-al)/2.9; r = 1.05+R-1; N = np.stack([np.sin(q), 0*q, -np.cos(q)], 1); B = np.stack([r*np.sin(q)+.012*yy**2, yy, -r*np.cos(q)+R-1+.016*yy**2], 1); return haarV(B, (N*.42+A([0, .9, 0]))*ln[:, None], .035)
    lebt(netz('schuppen4', haar(1), haarF(nh), mat('schuppen4', '#c29a62', .45)), haar)
    kamera([(1, (2.0, -6.6, 3.0), (.25, .6, -.15)), (t.N, (1.2, -7.4, 4.2), (.12, .5, -.34))], 57)
NEIG = 19.
def stich(t, tief, k=NEIG):
    """Muecke im Schnittraum (Haut z = 0, Einstich 0,0): Pose, Kopfansatz H(f) und Richtung der Borsten"""
    w = math.radians(k); H0 = A([1.02+.24*math.cos(w)+.36*math.sin(w), 0, -.16+.24*math.sin(w)-.36*math.cos(w)]); r = A([.10*math.cos(w)+math.sin(w), 0, .10*math.sin(w)-math.cos(w)]); r /= np.linalg.norm(r); T0 = H0+r*RL*1.005; return dict(H=lambda f: H0-T0+r*tief(f), r=r, pose=lambda f: dict(d=tuple(r*tief(f)), kopf=k), root=-T0)
def schlaufe(H, r, T, L=RL, m=90):
    """Huelle fester Laenge L zwischen Kopf H und Haut T, weicht nach hinten (-x) aus"""
    q = A([-r[2], 0, r[0]]); q = q if q[0] < 0 else -q; D = np.linalg.norm(T-H); t = np.linspace(0, 1, m)[:, None]
    def k(a): c1 = H+r*(.18+.10*a)+q*a*.55; c2 = T-r*.05+q*a*1.25-r*a*.10; return (1-t)**3*H+3*(1-t)**2*t*c1+3*(1-t)*t*t*c2+t**3*T
    lo, hi = 0., 4.
    for _ in range(26):
        a = (lo+hi)/2; l = np.linalg.norm(np.diff(k(a), axis=0), axis=1).sum(); lo, hi = (a, hi) if l < L else (lo, a)
    return glattweg(k(a)[::4 if m > 60 else 2].tolist()+[T.tolist()], m) if a > 1e-3 else H+(T-H)*t
def buendel(weg, r, f0=0):
    """sechs Borsten dicht beisammen, von der Seite gesehen (Trinkrohr vorn)"""
    for art, dx, dy, k, s_ in (('spuck', -.75, .2, .75, 1), ('spreiz', .05, -.62, .9, 1), ('trink', .30, 0, .72, 1), ('saege', -.55, -.70, .95, -1)): borste(art, lambda f, u, dx=dx, dy=dy, s_=s_: weg(f, u*(1 if art != 'saege' else 1))+A([dx*r, dy*r, 0]), r*k, seite=s_)
def s5(t):
    anfang(); a, b = t.wort('biegt'), t.wort('zurück'); studio(s=2.4, mitte=(0, 0, .2)); tief = lambda f: .02+.93*ez(f, a, b+4)+.035*math.sin(f*1.4)*ez(f, a, a+5)*(1-ez(f, b, b+8)); S = stich(t, tief); r = S['r']; O = np.zeros(3)
    vb = [(0, 0, 0), (0, .05, 0), (-1.25, .15, 0), (-1.9, 1.75, 0), (-2.0, 1.95, 0), (-2.3, 2.1, 0)]; muecke(lambda f: dict(S['pose'](f), bein={(0, -1): vb}), ruessel=False).location = S['root']; huelle(lambda f: schlaufe(S['H'](f), r, O+A([0, 0, .04])), r=.070)
    buendel(lambda f, u: S['H'](f)+(r*(RL+.02))*u[:, None]+A([0, -.03, 0]), .050)
    g = Gewebe((-2.6, 2.6), -2.4, 1.6, feld=lambda P, f: kanal(delle(P, 0, .05*ez(f, a-3, a+3), .20), O, r, tief(f), .046), dicht=((.15, .28, 9),), nx=420, fasern=260); g.kapillaren([-1.62, -1.25, -.86, -.44, .52, 1.42, 1.9], -1.02, .013); g.haar(1.05, neig=.28, oben=1.3); g.haar(-1.95, neig=.28, oben=.8)
    g.rohr('vene', [(-2.6, -.02, -1.12), (-1.4, -.03, -1.02), (-.3, -.03, -1.14), (.7, -.03, -1.05), (1.7, -.03, -1.16), (2.6, -.02, -1.06)], .05, 'ader_blau', 14, 90); g.rohr('arterie', [(-2.6, -.03, -1.0), (-1.3, -.04, -1.14), (-.2, -.04, -1.0), (.8, -.04, -1.17), (1.8, -.04, -1.02), (2.6, -.03, -1.14)], .042, 'ader_rot', 14, 90)
    kamera([(1, (.9, -8.4, 1.5), (-.25, 0, .85)), (t.N, (.5, -7.6, .75), (-.18, 0, .28))], 64)
def s6(t):
    anfang(); a = t.wort('sechs'); studio(s=3, mitte=(0, 0, -1)); 
    muecke(lambda f: dict(flug=1., schlag=f*2.55, d=(-.0, .05*math.sin(f*.21), .06*math.sin(f*.3)), nick=0, kopf=-6+2*math.sin(f*.3)), ruessel=False)
    M0 = lambda f: A([1.30, .05*math.sin(f*.21), -.56+.06*math.sin(f*.3)]); huelle(lambda f: glattweg([M0(f)+q for q in A([(0, 0, .05), (-.10, 0, -.25), (-.55, 0, -.52), (-1.1, 0, -.55), (-1.7, 0, -.75)])], 90), r=.085)
    for i, (art, w, k, s_) in enumerate((('saege', -52, .15, -1), ('spreiz', -31, .15, 1), ('trink', -10, .085, 1), ('spuck', 11, .12, 1), ('spreiz', 31, .15, 1), ('saege', 52, .15, 1))):
        def weg(f, u, i=i, w=w):
            z = a-3+[2, 1, 0, 0, 1, 2][i]*3; q = feder(f, z, 3.6, 9)*w+1.6*math.sin(f*.28+i)*ez(f, a+10, a+20); q = math.radians(q); d = A([.10-.02*abs(i-2.5), math.sin(q), -math.cos(q)]); return M0(f)+A([.02*(i % 3), .0, .02])+d*u[:, None]*2.2
        borste(art, weg, k, ref=(1, 0, 0), seite=s_)
    kamera([(1, (9.0, -1.6, -.9), (.6, 0, -1.2)), (t.N, (11.8, -.6, -.3), (.6, 0, -1.72))], 58)

MITTE = A([0, 0, -1.])
def s7(t):
    """zwei Saegen im Wechsel durch die Oberhaut; Blick von vorn, Bildbreite etwa 0,4 mm"""
    anfang(); a = t.wort('sägen'); studio(s=.34, mitte=(0, 0, -.05)); O = np.zeros(3); r = A([0, 0, -1.]); ph = lambda f: 2*PI*max(0, f-a)/9.
    hub = lambda f, s_: .024*s_*math.sin(ph(f))*ez(f, a, a+4); tief = lambda f: -.030-.10*(1-raus(f, -2, a-3))+.27*max(0, min(1, (f-a)/(t.N-a+2)))+.006*math.sin(2*ph(f))*ez(f, a, a+4)
    for s_ in (1, -1): borste('saege', lambda f, u, s_=s_: np.stack([0*u+s_*(.024+.0015*math.sin(f*1.1)), 0*u-.012, .9-u*(.9+tief(f)+hub(f, s_)+.020)], 1), .036, seite=-s_, zaehne=12, ref=(0, -1, 0))
    borste('trink', lambda f, u: np.stack([0*u, 0*u-.004, .9-u*(.9+tief(f)-.045)], 1), .019)
    def feld(P, f):
        T = tief(f); q = P[:, 0]; z = P[:, 2]; vorn = np.exp(-np.clip(P[:, 1], 0, None)/.12); k = np.clip((T-(-z)+.0)/.05, 0, 1); auf = .040*k*np.exp(-np.abs(q)/.055)*vorn; zug_ = (hub(f, 1)*np.exp(-np.abs(q-.05)/.03)+hub(f, -1)*np.exp(-np.abs(q+.05)/.03))*.35*np.clip((T+.02+z)/.03, 0, 1)*vorn; dz = -.022*ez(f, 1, a)*np.exp(-np.abs(q)/.05)*vorn*np.exp(np.clip(z, None, 0)/.10)
        P[:, 0] += np.tanh(q/.009)*auf; P[:, 1] += .045*k*np.exp(-(q/.016)**4)*np.exp(-np.clip(P[:, 1], 0, None)/.10); P[:, 2] += -zug_+dz; return P
    g = Gewebe((-.42, .42), -.75, .55, feld=feld, dicht=((0, .05, 5),), nx=420, horn=.022, haut=.135, pap=.028, welle=34, fett=-2, fasern=230, faser_r=(.004, .010), faser_l=(.08, .30), felder=16., nz=50)
    g.kapillaren([-.27, .24], -.60, .011); g.haar(-.36, tief=.6, r=.012, neig=.12, oben=.32) if False else None
    k = 34; rng = np.random.default_rng(4); V, F = ico(1); fo = rng.uniform(V.min(1)[:, None]*0+.7, 1.3); st = a+rng.uniform(0, t.N-a, k); vx = rng.uniform(-1, 1, k); vx = np.sign(vx)*(.35+.65*np.abs(vx)); vz = rng.uniform(.5, 1., k); g_ = rng.uniform(.004, .009, k); ax, w0, dw = drehungen(k, 2)       # winzige Hornschueppchen
    def fl(f): x = (f-st)/24.; S = g_*np.clip(x*12, 0, 1)*np.clip((.75-x)*6, 0, 1)*(x > 0); x = np.clip(x, 0, 1); C = np.stack([np.sign(vx)*.055+vx*.22*x, -.03-.10*x, .008+vz*.30*x-.42*x*x], 1); R = drehmat(ax, w0+dw*5*f); return (np.einsum('kij,nj->kni', R, V*fo*A([1, .75, .25]))*S[:, None, None]+C[:, None]).reshape(-1, 3)
    viele('schueppchen', V, F, k, mat('schueppchen', '#fbe3c0', .5), fl)
    kamera([(1, (.10, -1.20, .13), (0, 0, -.035)), (t.N, (-.05, -1.10, -.04), (0, 0, -.165))], 62)
def s8(t):
    """zwei Spreizer druecken die Lederhaut auseinander"""
    anfang(); a = t.wort('auseinander'); h = t.wort('halten'); studio(s=.42, mitte=(0, 0, -.62), key=1.1); w = lambda f: .010+.022*ez(f, h, h+7)+.066*(feder(f, a+1, 6, 13) if f > a+1 else 0)+.0025*math.sin(f*.8)
    zS = -.86; form = lambda z: np.clip((z-zS)/.36, 0, 1)**.65
    def feld(P, f): q = P[:, 0]; P[:, 0] += np.sign(q)*(w(f)-.004)*form(P[:, 2])*np.exp(-np.abs(q)/.13)*np.exp(-(np.clip(P[:, 1], 0, None)/.16)**2); return P
    g = Gewebe((-.55, .55), -1.6, .7, feld=feld, dicht=((0, .04, 9),), nx=420, horn=.022, haut=.125, pap=.03, welle=30, fett=-3, fasern=330, faser_r=(.007, .017), faser_l=(.12, .42), nz=120, zf=(-1.25, -.19), spalt=True); g.kapillaren([-.40, .37], -1.2, .012)
    for s_ in (1, -1): borste('spreiz', lambda f, u, s_=s_: (lambda z: np.stack([s_*((w(f)+.004)*form(z)+.004), 0*u-.012, z], 1))(.45-u*(.45-zS)), .060, seite=s_)
    # Faeden, die sich zwischen den Klingen dehnen
    rng = np.random.default_rng(6); Z = np.concatenate([np.linspace(-.72, -.24, 11)+rng.uniform(-.012, .012, 11), [-.208, -.172, -.139, -.103, -.070, -.034, .0]])
    for i, z in enumerate(Z):
        riss = a+5+rng.uniform(0, 9); rr = rng.uniform(.0035, .006); y = rng.uniform(.06, .13)
        if i > 10: riss = 1e4; rr = (.017, .012, .019, .013, .018, .014, .018)[i-11]; y = (.075, .055, .08, .06, .078, .056, .07)[i-11]
        def fa(f, z=z, riss=riss, rr=rr, y=y, i=i):
            G = (w(f)+.012)*form(np.array([z]))[0]; q = np.linspace(-1, 1, 26); auf = ez(f, riss, riss+5); x = np.where(q < 0, -1+(1+q)*(1-.8*auf), 1-(1-q)*(1-.8*auf))*G; return roehre(np.stack([x, y+0*q, z-.03*(1-(x/G)**2)*(1+auf)+.01*math.sin(i)*q], 1), rr*(1-(.62 if i < 11 else .25)*(1-q*q)*min(1, G/.09))*np.where(np.abs(q) < .08, 1-.98*auf, 1), 7).reshape(-1, 3)
        lebt(netz('faden', fa(1), zugF(26, 7), mat('faden' if i < 11 else 'faden%d' % (i % 3), '#f6b9ae' if i < 11 else ('#e0506a', '#f3a79c', '#e87684')[i % 3], .3, lack=.6, sss=.2, sss_r=.02)), fa)
    borste('trink', lambda f, u: np.stack([0*u+.004*math.sin(f*.4), 0*u+.0, .45-u*(.45+.02+.62*ez(f, a+2, t.N+2))], 1), .036)
    for s_ in (1, -1): p = pfeil((s_*.132, -.05, -.40), (s_*.205, -.05, -.40), .0085); key(p, 'scale', [(1, (0, 0, 0)), (a, (0, 0, 0)), (a+6, (1, 1, 1))], 'federnd')
    kamera([(1, (.08, -1.75, -.42), (0, 0, -.52)), (t.N, (-.04, -1.50, -.44), (0, 0, -.56))], 62)

def offen(ra, ri, auf=52, n=26):
    """Querschnitt eines laengs aufgeschnittenen Rohrs, Oeffnung nach ref"""
    a = np.radians(np.linspace(auf, 360-auf, n)); e = np.linspace(0, PI, 6)[1:-1]; m = (ra+ri)/2; d = (ra-ri)/2; P = lambda q, r: np.stack([r*np.cos(q), r*np.sin(q)], -1); z = lambda q, v: P(q+v*np.sin(e)*d/m, 1)*(m+d*np.cos(e))[:, None]; return np.concatenate([P(a, ra), z(a[-1], 1), P(a[::-1], ri), z(a[0], -1)[::-1]])
ADER = lambda x: -.585+.022*np.sin(x*7+.6)
def gefaess_bild(t, spitze, ab, spuckt=None):
    """Lederhaut mit offener Ader und dem Trinkrohr, das hineinsticht. spitze(f) -> (x, z); ab = Bild, ab dem Blut im Rohr steigt"""
    RA = .098; RI = .080; kopf = lambda f: A([.0, 0, .42]); r0 = .046
    def weg(f, u): T = spitze(f); a = kopf(f); b = A([.02, 0, -.12]); c = A([T[0]-.35*(T[0]-.02), 0, T[1]+.16]); e = A([T[0], 0, T[1]]); u = u[:, None]; P = (1-u)**3*a+3*(1-u)**2*u*b+3*(1-u)*u*u*c+u**3*e; P[:, 1] = -.035; return P
    pr = offen(r0, .031, 56); pi_ = offen(.0312, .0285, 58); m = 90
    def rohrV(p):
        def g(f): P = weg(f, np.linspace(0, 1, m)); V = zugV(P, p, (0, -1, 0)); T = rahmen(P, (0, -1, 0))[0]; k = np.clip((np.linspace(0, 1, m)-.93)/.07, 0, 1)**1.5; V = V+(p[None, :, 1:]/r0*.055*k[:, None, None]-.0*k[:, None, None])*T[-1]; return np.concatenate([V.reshape(-1, 3), V[0], V[-1]])
        return g
    for nm, p, mt in (('trinkrohr', pr, bmat('trink')), ('innen', pi_, mat('rohr_innen', '#ffe2da', .3, leucht=.12, lack=.5, sss=.2, sss_r=.02))):
        n = len(p); F = zugF(m, n)+[tuple(range(m*n+n-1, m*n-1, -1)), tuple(range(m*n+n, m*n+2*n))]; lebt(netz(nm, rohrV(p)(1), F, mt), rohrV(p))
    def feld(P, f):
        T = spitze(f); u = np.linspace(0, 1, 50); W = weg(f, u); q = P[:, 0]-np.interp(-P[:, 2], -W[:, 2], W[:, 0]); k = np.clip((P[:, 2]-T[1]+.01)/.04, 0, 1); vorn = np.exp(-np.clip(P[:, 1], 0, None)/.12); P[:, 1] += .065*k*np.exp(-(q/.060)**4)*vorn; P[:, 0] += q*np.exp(-(q/.075)**2)*.35*k*vorn
        dz = P[:, 2]-ADER(P[:, 0]); P[:, 1] += .16*np.clip((RA*.96-np.abs(dz))/.012, 0, 1)*(P[:, 1] < .05); return P
    g = Gewebe((-.62, .62), -1.35, .7, feld=feld, dicht=((0, .15, 1.5),), nx=330, horn=.022, haut=.125, pap=.03, welle=30, fett=-3, fasern=300, faser_r=(.007, .016), faser_l=(.12, .42), nz=130, zf=(-1.2, -.19))
    x = np.linspace(-.62, .62, 120); W = np.stack([x, 0*x+.0, ADER(x)], 1); druck = lambda f: 0.
    zug('ader', lambda f: (W, offen(RA, RI, 62)), M('ader_rot', farbe='#e8443f', sss_r=.02), ref=(0, -1, 0)); zug('ader_innen', lambda f: (W, offen(RI+.001, RI-.004, 63)), mat('ader_innen', '#8e1420', .35, lack=.5), ref=(0, -1, 0))
    g.kapillaren([-.44, .40], -.47, .012); x2 = np.linspace(0, 1, 40); g.rohr('ast', [(-.64, -.004, -.30), (-.40, -.010, -.33), (-.24, -.012, -.385), (-.16, -.010, -.47), (-.13, .01, -.52)], [.020, .019, .018, .020, .028], 'ader_rot', 12, 50); g.rohr('ast2', [(.64, -.004, -.86), (.35, -.008, -.80), (.10, -.010, -.86), (-.25, -.008, -.80), (-.64, -.004, -.88)], .024, 'ader_blau', 12, 60)
    rng = np.random.default_rng(3); k = 64; u0 = (np.arange(k)+rng.uniform(-.35, .35, k))/k; rad = rng.uniform(0, .050, k); wi = rng.uniform(0, 6.28, k)
    def fluss(f):
        if spuckt is None: s_ = f*.0085
        else: a, b = spuckt; s_ = f*.0020+.0095*(max(0, f-b+8)-6*(1-math.exp(-max(0, f-b+8)/6)))
        u = (u0+s_) % 1; x = -.62+1.24*u; y = np.cos(wi)*rad-.012; z = ADER(x)+np.sin(wi)*rad
        if spuckt is not None: kl = 1-ez(f, spuckt[1]-10, spuckt[1]+4); x = x+(-.045*np.sin(x*36)*.55)*kl
        return np.stack([x, y, z], 1), np.ones(k)
    blutstrom('blut', k, fluss, .021, 1); q = 38; v = .021; vers = rng.uniform(-.006, .006, (q, 2))
    def steig(f): n_ = f-ab-np.arange(q)*1.35; u = 1.02-np.where(n_ > 0, n_ % (q*1.35), n_)*v; P = weg(f, u.clip(0, 1)); P[:, 0] += vers[:, 0]; P[:, 1] += .002+vers[:, 1]; return P, ((u < 1.0)*(u > 0)).astype(float)*np.clip((1.02-u)/.03, 0, 1)
    blutstrom('blut_im_rohr', q, steig, .0195, 2); return weg
def s9(t):
    anfang(); a, b, c = t.wort('tastet'), t.wort('Blutgefäß'), t.wort('trinkt'); studio(s=.42, mitte=(0, 0, -.5), key=1.1); K = [(1, .0, -.20), (a, .0, -.26), (a+7, -.17, -.355), (a+10, -.165, -.375), (a+16, .15, -.36), (b-1, .13, -.40), (b+3, .055, -.60), (b+7, .055, -.575), (200, .055, -.58)]
    def spitze(f):
        for p, q in zip(K, K[1:]):
            if f <= q[0]: e = ez(f, p[0], q[0]); return (p[1]+(q[1]-p[1])*e, p[2]+(q[2]-p[2])*e+.006*math.sin(f*1.3)*(f < b))
        return K[-1][1:]
    gefaess_bild(t, spitze, b+11); kamera([(1, (.10, -1.80, -.34), (0, 0, -.46)), (b+4, (.02, -1.50, -.44), (.02, 0, -.56)), (t.N, (-.05, -1.62, -.34), (.01, 0, -.48))], 62)
def s10(t):
    anfang(); a, h, b, e = t.wort('spuckt'), t.wort('hinein'), t.wort('flüssig'), t.wort('bleibt'); studio(s=.36, mitte=(0, 0, -.55), key=1.1); weg = gefaess_bild(t, lambda f: (.055, -.580+.002*math.sin(f*.4)), -60, (a, b))
    puls = lambda f: sum(math.exp(-((f-a-d)/2.2)**2) for d in (0, 7, 14)); sp = A([-.052, -.05, -.548])
    def hy(f, u): P = weg(f, u*.93); k = 1+.0*u; P[:, 0] -= .064*k; P[:, 1] -= .012; P[-1] += [0, 0, 0]; return P
    borste('spuck', hy, .046); end = hy(1, np.linspace(0, 1, 5))[-1]; V, F = ico(3); tm = mat('tropfen', '#19d8d0', .08, lack=1., sss=.3, sss_r=.02, leucht=.25)
    kn = mat('speichelkanal', '#066e72', .3); lebt(netz('rinne', roehre(hy(1, np.linspace(0, .975, 40))-A([0, .017, 0]), .0075, 8).reshape(-1, 3), zugF(40, 8), kn), lambda f: roehre(hy(f, np.linspace(0, .975, 40))-A([0, .017, 0]), .0075, 8).reshape(-1, 3))
    def perl(f): u = ((np.arange(9)/9+f*.018) % 1)*.97; P = hy(f, u)-A([0, .022, 0]); return (P[:, None]+V[None]*.0072*(.8+.6*puls(f))*A([1, 1, 1.7])).reshape(-1, 3)
    viele('perlen', V, F, 9, tm, perl)
    def gross(f):       # drei Tropfen: wachsen an der Spitze, loesen sich, treiben mit dem Blut
        o = []
        for i, d in enumerate((0, 7, 14)):
            x = f-a-d; w = np.clip(x/4., 0, 1); fl = max(0, x-3); s_ = .025*w**.6*math.exp(-max(0, x-20)/16.); z = end[2]-.018*w-.075*(1-math.exp(-fl/6.))*(1-.2*i); X = end[0]+(.16-.13*i)*(1-math.exp(-fl/7.))*.8+.0016*fl*(1-.3*i); o.append(A([X, -.062, max(z, ADER(X)-.050)])+V*s_*A([1+.10*math.sin(x), 1, 1.25-.25*min(1, fl/6)-.1*math.sin(x)]))
        return np.concatenate(o)
    lebt(netz('tropfen', gross(1), (A(F)[None]+np.arange(3)[:, None, None]*len(V)).reshape(-1, 3).tolist(), tm), gross); k = 80; rng = np.random.default_rng(9); V1, F1 = ico(2); st = a+4+rng.uniform(0, 26, k); zi = np.stack([rng.uniform(-.26, .34, k), rng.uniform(-.075, -.03, k), rng.uniform(-.065, .065, k)], 1); g = rng.uniform(.0045, .0105, k)
    def fein(f): x = np.clip((f-st)/30, 0, 1); w = 1-(1-x)**2.4; X = end[0]+(zi[:, 0]-end[0])*w+.0011*np.clip(f-st, 0, None); P = np.stack([X, zi[:, 1], end[2]-.02+(ADER(X)+zi[:, 2]-end[2]+.02)*w], 1); return (P[:, None]+V1[None]*(g*np.clip(x*9, 0, 1))[:, None, None]).reshape(-1, 3)
    viele('troepfchen', V1, F1, k, tm, fein)
    # helle Gerinnselfaeden wachsen von den Raendern der Einstichstelle und hoeren auf, sobald Tuerkis kommt
    for i in range(15):
        s_ = 1 if i % 2 else -1; x0 = (.125 if s_ > 0 else -.075)+s_*rng.uniform(0, .06); L_ = rng.uniform(.09, .16); wn = rng.uniform(-1.35, -.35); nk = rauschen(300+i, 4, 20, 60); w = np.linspace(0, 1, 24)
        def fd(f, x0=x0, L_=L_, wn=wn, nk=nk, s_=s_): gr = .25+.75*ez(f, 1, a+6)-.72*ez(f, h-2, b+2); q = w*L_*gr; return roehre(np.stack([x0+s_*q*math.cos(wn)+.010*nk(q), -.055-.02*w, ADER(x0)+.080+q*math.sin(wn)+.010*nk(q+3)], 1), .0050*np.linspace(1.2, .5, 24), 7).reshape(-1, 3)
        lebt(netz('gerinnsel', fd(1), zugF(24, 7), mat('gerinnsel', '#fff0c2', .35, lack=.4, sss=.2, sss_r=.01)), fd)
    kamera([(1, (-.22, -1.28, -.36), (.0, 0, -.51)), (t.N, (.20, -1.12, -.42), (.02, 0, -.55))], 62)
def s11(t):
    anfang(); a, sw, ju = t.wort('reagiert'), t.wort('schwillt'), t.wort('juckt'); L1, L2 = studio(s=3.4, mitte=(0, 0, 0)); H = lambda f: .95*(1-math.exp(-max(0, f-sw+2)/5.)*math.cos(max(0, f-sw+2)*.42))+.02*math.sin(f*1.7)*ez(f, ju, ju+3)
    def feld(P, f): h = H(f); k = np.exp(-(np.abs(P[:, 0])/1.45)**3.2)*np.exp(-(np.abs(P[:, 1])/1.45)**3.2); P[:, 2] += h*k*np.clip((P[:, 2]+1.55)/1.45, 0, 1)**1.2; return P
    g = Gewebe((-3.4, 3.4), -3.2, 4.2, feld=feld, dicht=((0, .9, 1.5),), nx=520, fasern=620, faser_r=(.010, .026), faser_l=(.25, .8), felder=6., nz=60, haut_name='quaddelhaut'); g.kapillaren([-2.7, -2.2, -1.75, -1.3, -.85, .95, 1.4, 1.85, 2.3, 2.75], -1.12, .014); g.haar(-1.95, neig=.25, oben=1.2); g.haar(2.05, neig=.25, oben=1.2)
    g.rohr('vene', [(-3.4, -.02, -1.22), (-1.8, -.03, -1.12), (-.4, -.03, -1.25), (.9, -.03, -1.14), (2.2, -.03, -1.26), (3.4, -.02, -1.16)], .055, 'ader_blau', 14, 90); g.rohr('arterie', [(-3.4, -.03, -1.10), (-1.7, -.04, -1.25), (-.3, -.04, -1.11), (1.0, -.04, -1.27), (2.3, -.04, -1.12), (3.4, -.03, -1.24)], .046, 'ader_rot', 14, 90)
    # Quaddel: blasse Mitte, roter Hof
    m = haut_mat('quaddelhaut'); nt = m.node_tree; n = nt.nodes; p = next(q for q in n if q.type == 'BSDF_PRINCIPLED'); alt = p.inputs['Base Color'].links[0].from_socket; at = n.new('ShaderNodeAttribute'); at.attribute_name = 'ruhe'; sx = n.new('ShaderNodeVectorMath'); sx.operation = 'MULTIPLY'; sx.inputs[1].default_value = (1, 1, 0); le = n.new('ShaderNodeVectorMath'); le.operation = 'LENGTH'; rp = _rampe(n, [(0, '#f7cdb6'), (.26, '#f3b8a2'), (.40, '#da3f30'), (.62, '#e0523f'), (.95, '#e6ae8c')]); sk = n.new('ShaderNodeMath'); sk.operation = 'MULTIPLY'; sk.inputs[1].default_value = 1/3.; mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs['Factor'].default_value = 0; Ln = nt.links.new
    Ln(at.outputs['Vector'], sx.inputs[0]); Ln(sx.outputs[0], le.inputs[0]); Ln(le.outputs['Value'], sk.inputs[0]); Ln(sk.outputs[0], rp.inputs[0]); Ln(alt, mx.inputs[6]); Ln(rp.outputs[0], mx.inputs[7]); Ln(mx.outputs[2], p.inputs['Base Color']); fk = mx.inputs['Factor']
    for f, v in ((1, 0.), (sw-4, .1), (sw+10, .85)): fk.default_value = v; fk.keyframe_insert('default_value', frame=f)
    # Abwehrzellen mit gelben Koernchen
    rng = np.random.default_rng(12); V, F = ico(4); V2, F2 = ico(1); Z = A([(-.42, -.42), (.30, -.36), (-.02, -.62), (-.50, -.88), (.46, -.74), (.06, -.98), (-.80, -.60), (.80, -.50)]); buck = 1+.07*np.sin(V[:, 0]*7+1)*np.sin(V[:, 1]*6)*np.sin(V[:, 2]*8+2)+.05*np.sin(V[:, 2]*13); nk = 44
    for i, (x, z) in enumerate(Z):
        z0 = a-1+[0, 2, 1, 4, 3, 5, 6, 7][i]; rr = .115*rng.uniform(.9, 1.1); Mi = A([x, -.09, z]); dr = drehmat(rng.normal(size=(1, 3))/1.7, np.array([i*1.3]))[0]
        def zelle(f, z0=z0, rr=rr, Mi=Mi, dr=dr, i=i): x = f-z0; s_ = 1+.10*ez(f, z0-5, z0)*(x < 0)+(0 if x < 0 else .22*math.exp(-x/3.5)-.24*(1-math.exp(-x/5.)))+.015*math.sin(f*.5+i); return feld((V*buck[:, None]*rr*s_)@dr.T*A([1, .8, 1])+Mi, f)
        lebt(netz('mastzelle', zelle(1), F, mat('mastzelle', '#f1ecff', .12, lack=1., alpha=.42)), zelle); lebt(netz('zellkern', V*.04+Mi, F, mat('zellkern', '#8b6fd0', .3, sss=.3, sss_r=.03, lack=.4)), lambda f, zelle=zelle, Mi=Mi, dr=dr, z0=z0: feld((V*A([.048, .035, .040]))@dr.T+Mi+A([.02, .01, .01]), f))
        Q = rng.normal(size=(nk, 3)); Q /= np.linalg.norm(Q, axis=1)[:, None]; ri = rng.uniform(.45, .85, nk)[:, None]*rr; ziel_ = rng.uniform(.16, .50, nk)[:, None]; gr = rng.uniform(.011, .019, nk)
        def korn(f, Q=Q, ri=ri, ziel_=ziel_, z0=z0, Mi=Mi, gr=gr): x = max(0, f-z0); w = 1-math.exp(-x/7.); P = Mi+Q*A([1, .45, 1])*(ri+ziel_*w); P[:, 1] = np.minimum(P[:, 1], -.035); return feld((P[:, None]+V2[None]*(gr*(1-.25*w))[:, None, None]).reshape(-1, 3), f)
        viele('koernchen', V2, F2, nk, mat('koernchen', '#ffc41c', .25, lack=.6, leucht=.25), korn)
    V3, F3 = ico(3); tm = mat('tropfen', '#19d8d0', .08, lack=1., sss=.3, sss_r=.02, leucht=.2); k = 26; P0 = np.stack([rng.uniform(-.75, .75, k), rng.uniform(-.06, -.03, k), rng.uniform(-1.02, -.28, k)], 1); gg = rng.uniform(.012, .034, k); viele('speichelrest', V3, F3, k, tm, lambda f: feld((P0[:, None]+A([0, 0, .008])*np.sin(f*.2+np.arange(k))[:, None, None]+V3[None]*(gg*(1-.35*ez(f, a, a+25)))[:, None, None]).reshape(-1, 3), f))
    # Nerv mit Blitz auf "juckt"
    St = [(.62, -.13, -3.2), (.58, -.13, -2.2), (.66, -.11, -1.45), (.62, -.07, -1.0), (.60, -.06, -.62)]; A1 = [St[-1], (.50, -.06, -.40), (.30, -.05, -.24), (.22, -.03, -.13)]; A2 = [St[-1], (.66, -.06, -.40), (.62, -.05, -.24), (.66, -.03, -.13)]; A3 = [St[-1], (.80, -.06, -.42), (.98, -.05, -.26), (1.02, -.03, -.13)]; gl = mat('blitz', '#fff27a', .3, leucht=5.)
    for i, (Q, r1) in enumerate(((St, (.034, .026)), (A1, (.020, .010)), (A2, (.020, .010)), (A3, (.020, .010)))):
        G = glattweg(Q, 60); g.teil('nerv', roehre(G, np.linspace(*r1, 60), 10).reshape(-1, 3), zugF(60, 10), M('nerv', sss_r=.02))
        def blitz(f, G=G, r1=r1, i=i):
            x = ((f-ju+2)%9)/9*1.0 if f >= ju-2 else -9; c = .58+x*1.1 if i == 0 else (x-.40)*1.8; u = np.linspace(0, 1, 60); w = np.exp(-((u-c)/.16)**2); return feld(roehre(G-A([0, .004, 0]), np.linspace(*r1, 60)*(.6+2.4*w)*(f >= ju-2)+1e-5, 8).reshape(-1, 3), f)
        lebt(netz('blitz', blitz(1), zugF(60, 8), gl), blitz)
    kamera([(1, (-.25, -4.0, -.45), (0, 0, -.72)), (a+9, (-.1, -4.3, -.35), (0, 0, -.68)), (sw+3, (.3, -10.2, 4.4), (0, .2, -.35)), (t.N, (.8, -9.9, 5.6), (0, .3, -.42))], 62)
# ================================================================= Schlafzimmer (Meter): die stehende Figur liegt, die Kamera schaut von oben; -y ist "oben"
def bett(t, rechts_oben):
    import motion as Mo, actors, _poses as Po; from common import area; from mathutils.bvhtree import BVHTree
    studio('#1d3f7a', '#2f5fa5', s=1.4, mitte=(0, 0, 1.4), key=.0, kante=.0, fuell=.10)
    for ort, gr, st, fa in (((-1.5, -2.3, 2.7), 1.3, 34, (.26, .46, 1.)), ((1.7, -.75, 1.75), .40, 27, (1., .55, .22)), ((.3, -2.6, 1.6), 1.8, 9, (.50, .68, 1.))): q = area(Vector(ort), Vector((0, 0, 1.45)), gr, st, fa, 'nacht'); q.visible_camera = False
    Po.EMO['schlaeft'] = Po._e(clo=1.08, inn=.06, puller=.10, _blink=0, _keep=0, _brow=0); Po.EMO_BODY['schlaeft'] = (0,)*12; Po.EMO['zukneifen'] = Po._e(clo=1.1, down=.95, slit=.5, nel=.55, cp=.4, rt=.35, depr=.15, _blink=0, _keep=0, _brow=0); Po.EMO_BODY['zukneifen'] = (4, 0, 4, 4, 0, 2, 2, 4, 1, 0, 0, 0)
    h = actors.actor('karim', None, pose='steht', seed=1, detail='mid', clothes=False); b = h.body; ob = h.rig.data.bones
    # T-Shirt: glatte Huelle um den Oberkoerper, laeuft mit dem Skelett
    V = A([v.co[:] for v in b.data.vertices]); s1_, e1 = A(ob['upperarm01.L'].head_local), A(ob['lowerarm01.L'].head_local); ax = e1-s1_; W = V*A([1, 1, 1]); W[:, 0] = np.abs(V[:, 0]); arm_ = ((W-s1_)@ax)/(ax@ax); halt = np.zeros(len(V))
    for i in {g.index for g in b.vertex_groups if g.name.split('.')[0].rstrip('0123456789-') in ('lowerarm', 'wrist', 'metacarpal', 'finger')}:
        for v in b.data.vertices:
            for g in v.groups:
                if g.group == i: halt[v.index] += g.weight
    hals = A(ob['neck01'].head_local); hd = np.linalg.norm((V-(hals+A([0, -.012, .0])))*A([1, .95, 1.1]), axis=1); drin = (V[:, 2] > 1.08)*(V[:, 2] < 1.53)*(halt < .2)*((arm_ < .62)|(W[:, 0] < .17))*(hd > .088)*((V[:, 2] < hals[2]-.035)|(W[:, 0] > .075))
    me = b.data.copy(); o = bpy.data.objects.new('hemd', me); bpy.context.scene.collection.objects.link(o); import bmesh; bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not drin[v.index]], context='VERTS')
    bm.verts.ensure_lookup_table(); rest = set(bm.verts); teile = []
    while rest:
        st_ = [rest.pop()]; te = list(st_)
        while st_:
            for e_ in st_.pop().link_edges:
                for w_ in e_.verts:
                    if w_ in rest: rest.remove(w_); st_.append(w_); te.append(w_)
        teile.append(te)
    bmesh.ops.delete(bm, geom=[v for te in sorted(teile, key=len)[:-1] for v in te], context='VERTS')
    for _ in range(14): bmesh.ops.smooth_vert(bm, verts=[v for v in bm.verts if not v.is_boundary], factor=.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    for _ in range(170):                # Ausschnitt, Aermel und Saum glatt ziehen
        N_ = {v: sum((e_.other_vert(v).co for e_ in v.link_edges if e_.is_boundary), Vector())/max(1, sum(e_.is_boundary for e_ in v.link_edges)) for v in bm.verts if v.is_boundary}
        for v, c_ in N_.items(): v.co = v.co.lerp(c_, .5)
    for _ in range(4): bmesh.ops.smooth_vert(bm, verts=[v for v in bm.verts if not v.is_boundary], factor=.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    bm.normal_update(); T = BVHTree.FromPolygons([tuple(q) for q in V], [tuple(p.vertices) for p in b.data.polygons])
    for i_ in range(22):                # Stoff spannt ueber die Mulden: glaetten, dann nur aus dem Koerper herausschieben
        for _ in range(4): bmesh.ops.smooth_vert(bm, verts=[v for v in bm.verts if not v.is_boundary], factor=.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
        for v in bm.verts:
            p, n, _, d = T.find_nearest(v.co); k_ = (v.co-p).dot(n)
            if k_ < .013: v.co += n*(.013-k_)
    bm.normal_update()
    for v in [v for v in bm.verts if not v.is_boundary]: v.co += v.normal*(.0035+.0035*math.sin(v.co.z*46+v.co.x*30+2*math.sin(v.co.x*12))*min(1, abs(v.co.x)*4+.3))
    bm.to_mesh(me); bm.free(); me.materials.clear(); me.materials.append(mat('hemd', '#f0b63c', .9, relief=.35, korn=260))
    for g in b.vertex_groups: o.vertex_groups.new(name=g.name) if g.name not in o.vertex_groups else None
    a = o.modifiers.new('rig', 'ARMATURE'); a.object = h.rig; so = o.modifiers.new('d', 'SOLIDIFY'); so.thickness = .004; so.offset = 1; su = o.modifiers.new('s', 'SUBSURF'); su.levels = su.render_levels = 1; o.parent = b.parent
    return h, Mo, V
def bettzeug(h, frame, ohne=('L',), oben=1.27):
    """Matratze mit Laken, Kissen mit Kuhle, Decke, die sich ueber den Koerper legt (Arme in `ohne` liegen obenauf)"""
    bpy.context.scene.frame_set(frame); dg = bpy.context.evaluated_depsgraph_get(); b = h.body; ev = b.evaluated_get(dg); me = ev.to_mesh(); P = A([v.co[:] for v in me.vertices]); weg = np.zeros(len(P)); gi = {g.index for g in b.vertex_groups if g.name.split('.')[0].rstrip('0123456789-') in ('upperarm', 'lowerarm', 'wrist', 'metacarpal', 'finger') and g.name[-1] in ohne}
    for v in me.vertices: weg[v.index] = sum(g.weight for g in v.groups if g.group in gi)
    Q = P[(weg < .3)]; ev.to_mesh_clear(); nx, nz = 150, 170; X = np.linspace(-.95, .95, nx); Z = np.linspace(.15, oben, nz); H = np.full((nz, nx), .115); ix = np.round((Q[:, 0]+.95)/1.9*(nx-1)).astype(int); iz = np.round((Q[:, 2]-.15)/(oben-.15)*(nz-1)).astype(int); g = (ix >= 0)*(ix < nx)*(iz >= 0)*(iz < nz+4); np.minimum.at(H, (iz[g].clip(0, nz-1), ix[g]), Q[g, 1]-.022)
    from scipy.ndimage import minimum_filter, gaussian_filter; H = gaussian_filter(minimum_filter(H, 13), (6, 5)); r1, r2 = rauschen(61, 6, 5, 16), rauschen(62, 6, 6, 22); XX, ZZ = np.meshgrid(X, Z); H = H-.012+.016*r1(XX*1.3+ZZ*.9)*1.6+.012*r2(ZZ*1.7-XX*.8)*1.6; k = np.clip((oben-ZZ)/.05, 0, 1); 
    def stoff(name, Zf, Yf, m, dick): V = np.stack([XX, Yf, Zf], -1).reshape(-1, 3); o = netz(name, V, zugF(nz, nx, False), m); s = o.modifiers.new('d', 'SOLIDIFY'); s.thickness = dick; s.offset = 0; s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = 1; return o
    stoff('decke', ZZ, H, mat('decke', '#6d92cf', .85, relief=.12, korn=60), .022)
    t2 = np.linspace(0, 1, nz)[:, None]; zu = oben+.004-.17*t2; Hj = np.stack([np.interp(zu[:, 0], Z, H[:, q]) for q in range(nx)], 1); rund = .016*np.sqrt(np.clip(1-(1-np.clip(t2/.10, 0, 1))**2, 0, 1)); stoff('umschlag', zu+.006*r1(XX*2)*(t2 > .02), Hj-.014-rund-.006*r2(XX*3+t2*2), mat('umschlag', '#c3d5f2', .85, relief=.12, korn=60), .014)
    zg = np.linspace(.1, 2.6, 120); xg = np.linspace(-1.3, 1.3, 120); XG, ZG = np.meshgrid(xg, zg); netz('laken', np.stack([XG, .135-.010*r1(XG*1.4+ZG*2)-.007*r2(ZG*2.5-XG*1.5), ZG], -1).reshape(-1, 3), zugF(120, 120, False), mat('laken', '#7f9fd6', .85))
    n = 130; u = np.linspace(-1, 1, n); U, Vv = np.meshgrid(u, u); cx, cz = .03, 1.70; f = (1-np.abs(U)**3.2).clip(0)**.5*(1-np.abs(Vv)**3.2).clip(0)**.5; xk = cx+.40*U*(1-.05*Vv**2); zk = cz+.285*Vv*(1-.06*U**2); d = np.exp(-(((xk-.04)/.13)**2+((zk-1.66)/.15)**2)**1.3); w = np.arctan2(zk-1.66, xk-.04); ra = np.hypot(zk-1.66, xk-.04); fal = .010*np.sin(w*13+2*np.sin(w*3))*np.exp(-((ra-.22)/.09)**2); y = .15-.155*f+.12*d-fal*f+.006*r2(XG[:1, :1]*0+xk*2+zk); netz('kissen', np.stack([xk, y, zk], -1).reshape(-1, 3), zugF(n, n, False), mat('kissen', '#c9d9f4', .85, relief=.12, korn=60))
ARM_L = dict(space='chest', at=(-.045, -.255, -.205), dir=(-.96, .02, -.16), palm=(.05, 1, .05), pole=(1., -.1, -.55), still=1)
def lider(Mo, zu):
    """Augen ganz geschlossen nach zu(f) 0..1 (motion.py laesst sonst nur Blinzeln zu)"""
    alt = Mo._face
    def neu(h, frames, sp, gz):
        ch = alt(h, frames, sp, gz); z = A([zu(f) for f in frames])
        for s_ in ('left', 'right'): ch[f'eye-{s_}-closure'] = np.maximum(ch[f'eye-{s_}-closure'], .97*z); ch[f'eye-{s_}-slit'] *= 1-z; ch[f'eye-{s_}-opened-up'] *= 1-z
        return ch
    if not hasattr(Mo, '_face0'): Mo._face0 = alt
    alt = Mo._face0; Mo._face = neu
def _finger(c): import _poses as Po; return Po._h(c, (8, 12, 14), 10)
def s1(t):
    anfang(); auf = t.wort('auf'); h, Mo, V = bett(t, False); e = A(__import__('actors').eyes(h)); L = dict(ARM_L, **_finger((14, 18, 22, 28))); lider(Mo, lambda f: 1-ez(f, auf, auf+4))
    with Mo.batch(h): Mo.idle(h, 0, t.N, seed=2, blinks=False); Mo.set_pose(h, 'steht', 0, arm_L=L, arm_R='haengt'); Mo.emotion(h, 'schlaeft', 0); Mo.emotion(h, 'misstrauisch', auf+1, blend=3); Mo.emotion(h, 'geschockt', auf+5, blend=4); Mo.look(h, (.05, -1.3, 1.1), auf+4, head=.5)
    bettzeug(h, 2); kam = [(1, A([-.07, -2.10, 1.50]), A([-.07, 0, 1.45])), (t.N, A([.055, -1.50, 1.385]), A([.06, 0, 1.345]))]
    kamera(kam, 50); ziel_ = A([.10, -.31, 1.250])
    def ort(f):
        K = kam[0][1]+(kam[1][1]-kam[0][1])*ez(f, 1, t.N); nah = K+A([-.0014+.0009*math.sin((f-1)*.55), .031+.002*math.sin((f-1)*.23), .0032+.0010*math.sin((f-1)*.8)]); w = ez(f, 16, auf); w = w**1.7; p = nah+(ziel_-nah)*w; p[0] += -.20*math.sin(PI*2*w)*w*(1-w)*2; p[2] += .16*math.sin(PI*w)*(1-w); return p, w
    m = muecke(lambda f: dict(flug=1., schlag=(f-1)*2.55, d=(0, 0, 0), kopf=12, nick=8)); m.rotation_mode = 'XYZ'
    def setz(f): p, w = ort(f); m.location = Vector(p); m.scale = (.0013*(1+8*w),)*3; m.rotation_euler = (0, .1*math.sin(f*.5), math.radians(-52+25*math.sin(f*.12)*1-150*ez(f, 14, 40)))
    takt(setz); setz(1); bpy.context.scene.frame_set(1)
def s12(t):
    anfang(); kr, su, na = t.wort('kratzt'), t.wort('summt'), t.wort('Nächste'); h, Mo, V = bett(t, True); e = A(__import__('actors').eyes(h)); L = dict(ARM_L, **_finger((14, 18, 22, 28)))
    lider(Mo, lambda f: ez(f, na+3, na+7))
    def R(x, z, c=1.): return dict(space='chest', at=(-.050-x, -.345, -.158+z), dir=(-.93, .30, -.18), palm=(.02, 1, .10), pole=(.9, -.1, -.7), still=1, **_finger((30*c, 38*c, 42*c, 46*c)))
    with Mo.batch(h):
        Mo.idle(h, 0, t.N, seed=4, blinks=False); Mo.set_pose(h, 'steht', 0, arm_L=L, arm_R=R(0, 0)); z = 1
        while z < su-3: Mo.set_pose(h, 'steht', z, blend=4, arm_L=L, arm_R=R(.050 if (z//4) % 2 else -.004, .006 if (z//4) % 2 else -.004, .8 if (z//4) % 2 else 1.15)); z += 4
        Mo.set_pose(h, 'steht', z, blend=6, arm_L=L, arm_R=R(-.045, .02)); Mo.emotion(h, 'genervt', 0); Mo.look(h, (.12, -1.0, 1.0), 0, head=.4); Mo.emotion(h, 'besorgt', su, blend=4); Mo.look(h, (.9, -1.1, 1.72), su, head=.12, blend=4); Mo.emotion(h, 'zukneifen', na+4, blend=4)
    bettzeug(h, 2, ohne=('L', 'R')); K1 = (A([-.07, -2.10, 1.50]), A([-.07, 0, 1.45])); kamera([(1, (.05, -1.50, 1.36), (.05, 0, 1.34)), (su-2, (.05, -1.62, 1.42), (.05, 0, 1.40)), (t.N, K1[0], K1[1])], 50)
    # Quaddel auf dem Unterarm: haftet am Netz
    b = h.body; gi = {g.index for g in b.vertex_groups if g.name in ('lowerarm01.L', 'lowerarm02.L')}; W = A([sum(g.weight for g in v.groups if g.group in gi) for v in b.data.vertices]); Vk, Fk = ico(4); kn = 1+0*Vk[:, 0]; rp = np.linalg.norm(Vk[:, :2], axis=1); C = np.stack([np.interp(rp, [0, .35, .62, .85, 1], [F_(q_)[i] for q_ in ('#eebba0', '#e9a78c', '#d8614c', '#cf7a60', '#c08a6c')]) for i in range(3)], 1); q = netz('quaddel', Vk*.01, Fk, vmat('quaddel_m', rau=.4, sss=.3, sss_r=.004, lack=.2), C); q.visible_shadow = False; idx = [None]
    def haften(f):
        ev = b.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = ev.data
        if idx[0] is None: P = A([me.vertices[i].co[:] for i in range(len(W))]); k = np.where(W > .8)[0]; idx[0] = int(k[np.argmin(np.abs(P[k, 0]-.215)*2+P[k, 1]*1.)])
        v = me.vertices[idx[0]]; n = v.normal; q.matrix_world = Matrix.Translation(v.co-n*.001)@n.to_track_quat('Z', 'Y').to_matrix().to_4x4()@Matrix.Diagonal((1.5, 1.5, .5, 1))
    bpy.app.handlers.frame_change_post.clear(); bpy.app.handlers.frame_change_post.append(lambda sc, dg=None: haften(sc.frame_current))
    ohr = A([.19, -.20, 1.66]); Ke = K1[0]
    def ort(f):
        w = ez(f, na-2, t.N)**1.6; p0 = ohr+A([.27*(1-raus(f, su-10, su+10)), 0, .10*(1-raus(f, su-10, su+10))])+A([.018*math.sin(f*.5), .01*math.sin(f*.7), .014*math.cos(f*.43)]); nah = Ke+A([-.0014+.0009*math.sin((f-t.N)*.55), .031, .0032+.001*math.sin((f-t.N)*.8)]); p = p0+(nah-p0)*w; p[0] += .10*math.sin(PI*w)*(1-w); return p, w
    m = muecke(lambda f: dict(flug=1., schlag=(f-t.N)*2.55, d=(0, 0, 0), kopf=12, nick=8))
    def setz(f): p, w = ort(f); m.location = Vector(p); m.scale = (.0013*(1+7*(1-w)),)*3; m.rotation_euler = (0, .1*math.sin(f*.5), math.radians(-160+108*w+16*math.sin(f*.2)*(1-w)))
    takt(setz); setz(1); bpy.context.scene.frame_set(1)
