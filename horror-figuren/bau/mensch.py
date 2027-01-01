"""Figuren-Maschine: baut aus dem freien MakeHuman-Grundkoerper (CC0) stilisierte Horror-Figuren als GLB.
Alles in numpy. Datenordner ueber Umgebungsvariable MH_DATA (siehe hol_daten.sh)."""
import gzip, json, os, glob, struct, re
from functools import lru_cache
import numpy as np

MH = os.environ.get('MH_DATA', '/tmp/mhdata')
D = MH + '/mpfb/data'

# ------------------------------------------------------------------ Grundkoerper
def read_obj(path):
    V, T, F, FT, G, g = [], [], [], [], [], ''
    for ln in open(path, encoding='utf8', errors='ignore'):
        p = ln.split()
        if not p: continue
        if p[0] == 'v': V.append([float(x) for x in p[1:4]])
        elif p[0] == 'vt': T.append([float(x) for x in p[1:3]])
        elif p[0] == 'g': g = ' '.join(p[1:])
        elif p[0] == 'f':
            q = [c.split('/') for c in p[1:]]
            F.append([int(c[0]) - 1 for c in q])
            FT.append([int(c[1]) - 1 if len(c) > 1 and c[1] else 0 for c in q]); G.append(g)
    return np.array(V), np.array(T) if T else np.zeros((1, 2)), F, FT, G

@lru_cache(None)
def base(): return read_obj(D + '/3dobjs/base.obj')

@lru_cache(None)
def target(rel):
    out = np.zeros_like(base()[0])
    p = f'{D}/targets/{rel}.target.gz'
    with gzip.open(p, 'rt') as f:
        for ln in f:
            q = ln.split()
            if len(q) == 4 and q[0][0] != '#': out[int(q[0])] = [float(x) for x in q[1:]]
    return out

@lru_cache(None)
def weights():
    w = json.load(open(D + '/rigs/standard/weights.mixamo.json'))['weights']
    names = sorted(w); M = np.zeros((len(base()[0]), len(names)))
    for j, n in enumerate(names):
        for v, x in w[n]: M[v, j] = x
    s = M.sum(1, keepdims=True); M = np.where(s > 0, M / np.maximum(s, 1e-9), 0)
    M[s[:, 0] == 0, names.index('mixamorig:Head')] = 1
    # Die Vorlage ist rechts anders gewichtet als links (Arm, Finger, Schulter, Fuss): rechte Seite = Spiegelbild der linken
    from scipy.spatial import cKDTree
    V = base()[0]; d, ii = cKDTree(V).query(V*[-1, 1, 1]); mir = [names.index(seite(n)) for n in names]; S = M[ii][:, mir]; ok = d < 1e-3
    re_, mi = ok & (V[:, 0] < -1e-4), ok & (abs(V[:, 0]) <= 1e-4); M = M.copy(); M[mi] = (M[mi] + S[mi])/2; M[re_] = S[re_]
    return names, M

def seite(n): return n.replace('Left', '@').replace('Right', 'Left').replace('@', 'Right')

@lru_cache(None)
def spiegel():
    from scipy.spatial import cKDTree
    V = base()[0]; d, ii = cKDTree(V).query(V*[-1, 1, 1]); return np.where(d < 1e-3, ii, np.arange(len(V)))

@lru_cache(None)
def rig():
    r = json.load(open(D + '/rigs/standard/rig.mixamo.json')); return r.get('bones', r)

def makro(gender=.5, age=.5, muscle=.5, weight=.5, height=.5, prop=.5, asian=0, african=0):
    def tri(v, a, b, c): return {a: max(0, 1 - 2*v), c: max(0, 2*v - 1), b: 1 - abs(2*v - 1)}
    ge = {'female': 1 - gender, 'male': gender}
    if age < .1875: ag = {'baby': 1 - age/.1875, 'child': age/.1875}
    elif age < .5: k = (age - .1875)/.3125; ag = {'child': 1 - k, 'young': k}
    else: k = (age - .5)*2; ag = {'young': 1 - k, 'old': k}
    mu = tri(muscle, 'minmuscle', 'averagemuscle', 'maxmuscle')
    we = tri(weight, 'minweight', 'averageweight', 'maxweight')
    he = {'minheight': max(0, 1 - 2*height), 'maxheight': max(0, 2*height - 1)}
    pr = {'uncommonproportions': max(0, 1 - 2*prop), 'idealproportions': max(0, 2*prop - 1)}
    ra = {'caucasian': 1 - asian - african, 'asian': asian, 'african': african}
    out = np.zeros_like(base()[0]); m = 'macrodetails/'
    def add(rel, w):
        nonlocal out
        if w > 1e-4 and os.path.exists(f'{D}/targets/{rel}.target.gz'): out = out + w*target(rel)
    for g, gw in ge.items():
        for a, aw in ag.items():
            for r, rw in ra.items(): add(f'{m}{r}-{g}-{a}', gw*aw*rw)
            for u, uw in mu.items():
                for e, ew in we.items():
                    x = gw*aw*uw*ew
                    add(f'{m}universal-{g}-{a}-{u}-{e}', x)
                    for h, hw in he.items(): add(f'{m}height/{g}-{a}-{u}-{e}-{h}', x*hw)
                    for p, pw in pr.items(): add(f'{m}proportions/{g}-{a}-{u}-{e}-{p}', x*pw)
    return out

def _roh(V):
    """Gelenkpunkte (Kopf/Ende jedes Knochens) aus den aktuellen Koerperpunkten."""
    J = {}
    vg = None
    for n, b in rig().items():
        r = []
        for k in ('head', 'tail'):
            s = b[k]; st = s['strategy']
            if st == 'MEAN': r.append(V[s['vertex_indices']].mean(0))
            elif st == 'VERTEX': r.append(V[s['vertex_index']])
            elif st == 'CUBE':
                if vg is None: vg = cubes()
                r.append(V[vg[s['cube_name']]].mean(0))
            else: raise ValueError(st)
        J[n] = r
    return J

def gelenke(V):
    """Gelenkpunkte. Rechts werden dieselben Koerperpunkte benutzt wie links (gespiegelt): das rechte Schultergelenk der Vorlage sitzt 2 cm falsch."""
    J = _roh(V); L = _roh(V[spiegel()]*[-1, 1, 1])
    for n in J:
        if 'Right' in n: J[n] = [q*[-1, 1, 1] for q in L[seite(n)]]
    return J

@lru_cache(None)
def nagelflaechen():
    """Fingernaegel im Grundkoerper: [(Dreiecke, Punkte, Lage 0=Nagelbett..1=Spitze)] je Finger, rechts = Spiegelbild von links."""
    from PIL import Image
    V, UV, F, FT, G = base(); names, W = weights(); J = gelenke(V); sp = spiegel(); a = np.asarray(Image.open(D + '/textures/mpfb_fingernails.jpg').convert('L'))/255.; h, w = a.shape; out = []
    for fi in ('Thumb', 'Index', 'Middle', 'Ring', 'Pinky'):
        b = names.index(f'mixamorig:LeftHand{fi}3'); A, B = J[f'mixamorig:LeftHand{fi}3']; d = (B - A)/np.linalg.norm(B - A); L = []
        for f, t, g in zip(F, FT, G):
            if g != 'body' or W[list(f)][:, b].mean() < .5: continue
            u = UV[list(t)]; u = np.vstack([u, np.tile(u.mean(0), (4, 1))]); k = a[np.clip(((1 - u[:, 1])*h).astype(int), 0, h-1), np.clip((u[:, 0]*w).astype(int), 0, w-1)].mean()
            P = V[list(f)]; n = np.cross(P[1] - P[0], P[2] - P[0]) + np.cross(P[2] - P[0], P[-1] - P[0]); L.append((f, k, np.linalg.norm(n), n/np.linalg.norm(n)))
        gr = max(l[2] for l in L if l[1] > .8); nn = sum(l[3] for l in L if l[1] > .8); nn = nn/np.linalg.norm(nn)
        T = dreiecke([f for f, k, ar, n in L if (k > .8 or (k > .22 and ar > .35*gr)) and n @ nn > .3]); I = np.unique(T); q = (V[I] - A) @ d; q = (q - q.min())/np.ptp(q)
        out += [(T, I, q), (sp[T][:, ::-1], sp[I], q)]
    return out

@lru_cache(None)
def cubes():
    _, _, F, _, G = base(); d = {}
    for f, g in zip(F, G):
        if g.startswith('joint'): d.setdefault(g, set()).update(f)
    return {k: sorted(v) for k, v in d.items()}

@lru_cache(None)
def gruppe(name):
    _, _, F, _, G = base(); return sorted({i for f, g in zip(F, G) if g == name for i in f})

def strecken(V, J, faktor):
    """Knochen verlaengern: faktor = {'Neck':1.8,...}. Verschiebt Koerperpunkte weich entlang der Knochen."""
    names, W = weights(); R = rig(); full = lambda n: 'mixamorig:' + n
    f = {}
    for k, v in faktor.items():
        for n in ([k] if full(k) in R else ['Left' + k, 'Right' + k]): f[full(n)] = v
    Dh = {}
    def dh(n):
        if n in Dh: return Dh[n]
        p = R[n]['parent']
        if not p: Dh[n] = np.zeros(3)
        else:
            h, t = J[p]; ax = t - h
            u = np.clip(np.dot(J[n][0] - h, ax)/max(np.dot(ax, ax), 1e-9), 0, 1)
            Dh[n] = dh(p) + u*(f.get(p, 1) - 1)*ax
        return Dh[n]
    out = V.copy()
    for j, n in enumerate(names):
        h, t = J[n]; ax = t - h
        u = np.clip(((V - h) @ ax)/max(ax @ ax, 1e-9), 0, 1)[:, None]
        out += W[:, j:j+1]*(dh(n) + u*(f.get(n, 1) - 1)*ax)
    J2 = {n: [J[n][0] + dh(n), J[n][1] + dh(n) + (f.get(n, 1) - 1)*(J[n][1] - J[n][0])] for n in J}
    return out, J2

# ------------------------------------------------------------------ Kleidung (mhclo)
class Clo:
    def __init__(s, path):
        s.dir = os.path.dirname(path); s.scale = {}; s.delete = set(); L = []; mode = None; obj = None; s.mat = None
        for ln in open(path, encoding='utf8', errors='ignore'):
            p = ln.split()
            if not p or p[0][0] == '#': continue
            if p[0] == 'vertexboneweights_file' or p[0] in ('verts', 'vertices'): mode = 'v'; continue
            if p[0] == 'delete_verts': mode = 'd'; continue
            if p[0] in ('x_scale', 'y_scale', 'z_scale'): s.scale['xyz'.index(p[0][0])] = (int(p[1]), int(p[2]), float(p[3])); continue
            if p[0] == 'obj_file': obj = p[1]; continue
            if p[0] == 'material': s.mat = p[1]; continue
            if mode == 'v' and re.match(r'^\d+$', p[0]):
                if len(p) == 1: L.append((int(p[0]), 0, 1, 1, 0, 0, 0, 0, 0))
                elif len(p) >= 6: L.append((*map(int, p[:3]), *map(float, p[3:6]), *([float(x) for x in p[6:9]] if len(p) >= 9 else (0, 0, 0))))
                continue
            if mode == 'd':
                q = ' '.join(p).replace(' - ', '-').split()
                for x in q:
                    if '-' in x: a, b = x.split('-'); s.delete.update(range(int(a), int(b) + 1))
                    elif x.isdigit(): s.delete.add(int(x))
                continue
            if mode == 'v' and not p[0][0].isdigit(): mode = None
        A = np.array(L, float); s.i = A[:, :3].astype(int); s.w = A[:, 3:6]; s.o = A[:, 6:9]
        s.V0, s.T, s.F, s.FT, _ = read_obj(os.path.join(s.dir, obj))
    def fit(s, V):
        sc = np.ones(3)
        for k, (a, b, d) in s.scale.items(): sc[k] = abs(V[a, k] - V[b, k])/d
        return (V[s.i]*s.w[..., None]).sum(1) + s.o*sc
    def skin(s, W):
        w = (W[s.i]*np.abs(s.w[..., None])).sum(1); return w/np.maximum(w.sum(1, keepdims=True), 1e-9)

def hat_clo(name): return bool(glob.glob(f'{MH}/packs/*/*/*{name}/*{name}.mhclo'))

@lru_cache(None)
def clo(name):
    p = glob.glob(f'{MH}/packs/*/*/*{name}/*{name}.mhclo'); assert p, name
    return Clo(p[0])

def textur(c):
    """Diffuse-Textur eines Kleidungsstuecks, wenn vorhanden."""
    from PIL import Image
    m = os.path.join(c.dir, c.mat) if c.mat else ''
    if os.path.exists(m):
        for ln in open(m, errors='ignore'):
            p = ln.split(None, 1)
            if p and p[0] == 'diffuseTexture':
                f = os.path.join(c.dir, p[1].strip())
                if os.path.exists(f): return np.asarray(Image.open(f).convert('RGB').resize((512, 512)))/255.
    return None

# ------------------------------------------------------------------ Netze
def dreiecke(F):
    out = []
    for f in F:
        for k in range(1, len(f) - 1): out.append((f[0], f[k], f[k + 1]))
    return np.array(out, int).reshape(-1, 3)

def normalen(V, T):
    n = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); N = np.zeros_like(V)
    for k in range(3): np.add.at(N, T[:, k], n)
    return N/np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)

def hexc(c):
    """#rrggbb -> lineare Farbe"""
    if not isinstance(c, str): return np.array(c, float)
    c = c.lstrip('#'); s = np.array([int(c[i:i+2], 16) for i in (0, 2, 4)])/255.
    return np.where(s <= .04045, s/12.92, ((s + .055)/1.055)**2.4)

class Teil:
    """Ein Stueck Netz: Punkte, Dreiecke, Farben, Knochengewichte, Mimik-Verschiebungen."""
    def __init__(s, V, T, C, W, M=None, N=None, art='stoff', kante=0.):
        s.V, s.T, s.art = np.asarray(V, float), np.asarray(T, int), art
        C = np.asarray(C, float); s.C = np.tile(C, (len(s.V), 1)) if C.ndim == 1 else C
        s.W, s.M = W, M or {}; s.N = N if N is not None else normalen(s.V, s.T); s.kante = kante

def zusammen(teile):
    keys = sorted({k for t in teile for k in t.M}); o = 0; V = []; T = []; C = []; W = []; N = []; M = {k: [] for k in keys}; K = []
    for t in teile:
        V.append(t.V); N.append(t.N); C.append(t.C); W.append(t.W); T.append(t.T + o); o += len(t.V); K.append(np.full(len(t.V), t.kante))
        for k in keys: M[k].append(t.M.get(k, np.zeros_like(t.V)))
    r = Teil(np.vstack(V), np.vstack(T), np.vstack(C), np.vstack(W), {k: np.vstack(v) for k, v in M.items()}, np.vstack(N), teile[0].art)
    r.K = np.concatenate(K); return r

# ------------------------------------------------------------------ GLB schreiben
def glb(pfad, meshes, bones, extras):
    """meshes: [(name, Teil, material-extras)], bones: [(name, parent-index, pos)] in Metern."""
    buf = bytearray(); views = []; acc = []
    def add(a, ctype, typ, target=None, mm=False, norm=False):
        while len(buf) % 4: buf.append(0)
        v = {'buffer': 0, 'byteOffset': len(buf), 'byteLength': a.nbytes}
        if target: v['target'] = target
        buf.extend(a.tobytes()); views.append(v)
        x = {'bufferView': len(views) - 1, 'componentType': ctype, 'count': len(a), 'type': typ}
        if norm: x['normalized'] = True
        if mm: x['min'] = a.min(0).tolist(); x['max'] = a.max(0).tolist()
        acc.append(x); return len(acc) - 1
    def sparse(a):
        idx = np.where(np.abs(a).max(1) > 1e-5)[0]
        if len(idx) == 0: idx = np.array([0])
        while len(buf) % 4: buf.append(0)
        i = idx.astype('<u4'); d = a[idx].astype('<f4')
        views.append({'buffer': 0, 'byteOffset': len(buf), 'byteLength': i.nbytes}); buf.extend(i.tobytes())
        views.append({'buffer': 0, 'byteOffset': len(buf), 'byteLength': d.nbytes}); buf.extend(d.tobytes())
        acc.append({'componentType': 5126, 'count': len(a), 'type': 'VEC3', 'min': np.minimum(d.min(0), 0).tolist(), 'max': np.maximum(d.max(0), 0).tolist(),
                    'sparse': {'count': len(idx), 'indices': {'bufferView': len(views) - 2, 'componentType': 5125}, 'values': {'bufferView': len(views) - 1}}})
        return len(acc) - 1
    nodes = [{'name': n, 'translation': (p - (bones[q][2] if q >= 0 else 0)).tolist()} for n, q, p in bones]
    for i, (n, q, p) in enumerate(bones):
        if q >= 0: nodes[q].setdefault('children', []).append(i)
    ib = np.zeros((len(bones), 16), '<f4')
    for i, (_, _, p) in enumerate(bones): m = np.eye(4); m[:3, 3] = -p; ib[i] = m.T.ravel()
    skin = {'joints': list(range(len(bones))), 'inverseBindMatrices': add(ib, 5126, 'MAT4'), 'skeleton': 0}
    G = {'asset': {'version': '2.0', 'generator': 'horror-figuren'}, 'scene': 0, 'skins': [skin], 'meshes': [], 'materials': [], 'extras': extras}
    root = [0]
    for name, t, mx in meshes:
        W = t.W; k = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, k, 1); w = w/np.maximum(w.sum(1, keepdims=True), 1e-9)
        k = np.where(w > 0, k, 0)
        wb = np.round(w*255).astype(int); wb[:, 0] += 255 - wb.sum(1)
        a = {'POSITION': add(t.V.astype('<f4'), 5126, 'VEC3', 34962, True), 'NORMAL': add(t.N.astype('<f4'), 5126, 'VEC3', 34962),
             'COLOR_0': add(np.hstack([np.clip(t.C, 0, 1), np.ones((len(t.V), 1))]).__mul__(65535).round().astype('<u2'), 5123, 'VEC4', 34962, norm=True),
             'JOINTS_0': add(k.astype('u1'), 5121, 'VEC4', 34962), 'WEIGHTS_0': add(wb.astype('u1'), 5121, 'VEC4', 34962, norm=True)}
        pr = {'attributes': a, 'indices': add(t.T.ravel().astype('<u4'), 5125, 'SCALAR', 34963), 'material': len(G['materials'])}
        me = {'name': name, 'primitives': [pr], 'extras': dict(mx)}
        if t.M:
            ks = sorted(t.M); pr['targets'] = [{'POSITION': sparse(t.M[q]), 'NORMAL': sparse(np.where(np.abs(t.M[q]).max(1, keepdims=True) > 1e-5, normalen(t.V + t.M[q], t.T) - normalen(t.V, t.T), 0)*(.22 if name == 'kopf' else 1))} for q in ks]
            me['extras']['targetNames'] = ks; me['weights'] = [0]*len(ks)
        G['materials'].append({'name': mx.get('art', name), 'pbrMetallicRoughness': {'metallicFactor': 0, 'roughnessFactor': 1}, 'doubleSided': True})
        nodes.append({'name': name, 'mesh': len(G['meshes']), 'skin': 0, 'extras': dict(mx)}); root.append(len(nodes) - 1); G['meshes'].append(me)
    G['nodes'] = nodes; G['scenes'] = [{'nodes': root}]
    while len(buf) % 4: buf.append(0)
    G['bufferViews'] = views; G['accessors'] = acc; G['buffers'] = [{'byteLength': len(buf)}]
    js = json.dumps(G, separators=(',', ':')).encode(); js += b' '*(-len(js) % 4)
    with open(pfad, 'wb') as f:
        f.write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(buf))); f.write(struct.pack('<II', len(js), 0x4E4F534A)); f.write(js)
        f.write(struct.pack('<II', len(buf), 0x004E4942)); f.write(buf)
