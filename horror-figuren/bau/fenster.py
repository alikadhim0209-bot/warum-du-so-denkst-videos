"""Figuren fuer "Er zaehlt die Fenster". Aufruf: MH_DATA=<ordner> python3 fenster.py [name ...]  ->  web/modelle/fe-<name>.glb
Grunddaten CC0 (MakeHuman), Bausteine aus alle.py und mama.py."""
import sys, inspect
import mama as _m
from mama import *
FE = {}
def fe(fn): FE[fn.__name__] = fn; return fn
_m.WAPPEN = [(0, .15), (.05, .135), (.13, .15), (.135, .08), (.13, .0), (.105, -.07), (.06, -.13), (0, -.17), (-.06, -.13), (-.105, -.07), (-.13, .0), (-.135, .08), (-.13, .15), (-.05, .135)]   # neutrales Wappenschild statt Stern
exec(inspect.getsource(_m.uniform).replace('POLICE', 'POLIZEI').replace('def uniform', 'def uniform_de').replace('schrift(29)', 'schrift(26)').replace("st = [(np.sin(a)*(.17 if i % 2 else .115), np.cos(a)*(.17 if i % 2 else .115)) for i, a in enumerate(np.linspace(0, 2*np.pi, 15)[:-1])]", 'st = WAPPEN').replace("'#d2b25a'", "'#c9ced6'").replace("'#e9dcae'", "'#2a58a8'"), _m.__dict__); uniform_de = _m.uniform_de

def handtasche(f, farbe='#7a2f3a', dunkel='#521d27'):
    """Umhaengetasche: Riemen von der linken Schulter quer ueber die Brust, Beutel an der rechten Huefte, Klappe, Schnalle, Naht"""
    K = np.vstack([t.V for t in f.teile['kleidung']]); hy, ny = f.g('Hips')[1], f.g('Neck')[1]; sx = f.g('LeftArm')[0]*.52
    def aussen(d, p, br=.22):   # aeusserster Punkt der Kleidung in Richtung d nahe der Ebene durch p
        q = K[(abs(K[:, 1] - p[1]) < br)]; w = (q - p) @ d; s = np.linalg.norm((q - p) - np.outer(w, d), axis=1); w = w[s < .30]; return w.max() if len(w) else .6
    rx = K[(abs(K[:, 1] - hy) < .25)][:, 0].min(); A = np.array([sx, ny + .05, 0.]); uk = K[(K[:, 1] > hy - 1.3) & (K[:, 1] < hy + .2) & (abs(K[:, 2] - .1) < .95)][:, 0].min(); B = np.array([min(rx, uk) - .28, hy + .06, .10]); V = []; T = []; W = []; n = 60
    for i in range(n + 1):
        a = 2*np.pi*i/n; u = (1 - np.cos(a))/2; m = A + (B - A)*u; d = np.array([0, 0, 1.]) if a < np.pi else np.array([0, 0, -1.]); s = np.sin(a if a < np.pi else a - np.pi)
        p = m + d*(aussen(d, np.array([m[0], m[1], 0]))*min(1, s*2.2) + .05); e_ = glattstufe(np.array([u]), .80, 1.0)[0]; p = p*(1 - e_) + np.array([B[0], p[1]*(1 - e_) + B[1]*e_, B[2] + d[2]*.82])*e_; V.append(p); g = glattstufe(m[1:2], hy + .3, ny - 1.2)[0]; W.append(f.nur('Spine2')*g + f.nur('Hips')*(1 - g))
    V = np.array(V)
    for _ in range(6): V[1:-1] = .5*V[1:-1] + .25*(V[2:] + V[:-2])
    top = K[(abs(K[:, 0] - sx) < .2)][:, 1].max(); V[0] = V[-1] = [sx, top + .06, V[1][2]*.2]; tg = np.gradient(V, axis=0); q = np.cross(tg, V - (V.mean(0)*[1, 0, 1] + V*[0, 1, 0])); q /= np.maximum(np.linalg.norm(q, axis=1, keepdims=True), 1e-9); P = np.vstack([V - q*.10, V + q*.10]); T = [t for i in range(n) for t in ((i, i+1, i+n+1), (i+1, i+n+2, i+n+1))]
    f.dazu('riemen', Teil(P, T, hexc(dunkel), np.vstack([W, W]), kante=.8))
    uk = K[(K[:, 1] > hy - 1.3) & (K[:, 1] < hy + .2) & (abs(K[:, 2] - .1) < .95)][:, 0].min(); c = np.array([min(rx, uk) - .30, hy - .55, .10]); w = f.nur('Hips'); tl = lambda b, h, d, p, col, k=1.: f.an('Hips', quader(b, h, d, p, col), name='tasche', kante=k)
    for i, (dx, k) in enumerate(((0, 1), (.10, .94), (-.10, .94))): tl(.24, 1.15*k, 1.75*k, c + [dx, 0, 0], farbe if i == 0 else dunkel, .9)
    tl(.07, .66, 1.80, c + [-.18, .28, 0], '#8d3a46', .9); tl(.05, .05, 1.70, c + [-.22, -.02, 0], dunkel, .3); tl(.07, .20, .26, c + [-.23, .02, 0], '#d3a94a', .8); tl(.08, .08, .12, c + [-.24, .02, 0], '#8a6a24', .3)
    for z in (-.86, .86): f.an('Hips', dreh([(.10, -.03), (.13, 0), (.10, .03), (.07, 0), (.10, -.03)], 12, p=c + [0, .58, z*.95], farbe='#d3a94a', rot=rotz(90)), name='tasche', kante=.5)
    return f

def buendchen(f, farbe, rand=None, lang=.62, ueber=.10, ab=.045):
    """runde Manschette am Aermelende: schliesst den gezackten Netzrand ein, folgt nur dem Unterarm"""
    for s in ('Left', 'Right'):
        h, e = f.g(s + 'Hand'), f.g(s + 'ForeArm'); d = (h - e)/np.linalg.norm(h - e); K = [t for t in f.teile['kleidung'] if len(t.V) > 200]; P = np.vstack([t.V for t in K]); r = P - h; w = r @ d; q = np.linalg.norm(r - np.outer(w, d), axis=1); ok = (q < 1.3) & (w > -1.6) & (w < .9); P = P[ok]; w = w[ok]; ende = np.percentile(w, 99.5)
        u = np.cross(d, [0, 0, 1.]); u /= np.linalg.norm(u); v_ = np.cross(d, u); N = 28; t0, t1 = ende - lang, ende + ueber; Z = P[(w > ende - lang*1.1)]; H = f.V[(np.linalg.norm(f.V - h, axis=1) < 1.6)]; wh = (H - h) @ d; H = H[(wh > t0) & (wh < t1 + .05)]; Q = np.vstack([Z, H]) - h; m = np.median(Q @ np.array([u, v_]).T, axis=0); X = Q @ np.array([u, v_]).T - m; an = np.arctan2(X[:, 1], X[:, 0]); rr = np.hypot(*X.T); R = []
        for i in range(N): a = 2*np.pi*i/N; k = np.abs((an - a + np.pi) % (2*np.pi) - np.pi) < .32; R.append(rr[k].max() if k.any() else np.nan)
        R = np.array(R); R = np.where(np.isnan(R), np.nanmean(R), R)
        for _ in range(4): R = .5*R + .25*(np.roll(R, 1) + np.roll(R, -1))
        R += ab; prof = [(t0, -.02), (t0 + .02, .03), ((t0 + t1)/2, .045), (t1 - .05, .04), (t1, .0), (t1 - .01, -.07), (t1 - .22, -.16)]; V = []; T = []
        for (z, dr) in prof:
            for i in range(N): a = 2*np.pi*i/N; k = R[i] + dr; V.append(h + d*z + u*(m[0] + k*np.cos(a)) + v_*(m[1] + k*np.sin(a)))
        for j in range(len(prof) - 1):
            for i in range(N): a, b = j*N + i, j*N + (i + 1) % N; T += [(a, a + N, b), (b, a + N, b + N)]
        V = np.array(V); T = np.array(T); n = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); c = V[T].mean(1) - (h + d*((t0 + t1)/2)); c -= np.outer(c @ d, d); 
        if (n[:N*4]*c[:N*4]).sum() < 0: T = T[:, ::-1]
        f.dazu('kleidung', Teil(V, T, np.tile(hexc(farbe), (len(V), 1)), np.tile(f.nur(s + 'ForeArm'), (len(V), 1)), kante=.8))
    return f

def rolli(f, farbe, hoch=.42, ab=.07):
    ny = f.g('Neck')[1]; f.huelle(lambda V: region(f, 'Spine2', 'Neck', 'Shoulder', ab=.5) & (V[:, 1] > ny - 1.1) & (V[:, 1] < ny + hoch), ab, farbe, glatt=2, weg=False); borte(f, f.teile['kleidung'][-1], hexc(ton(farbe, .85)), .035); return f
def mutter_kopf():
    f = Figur(dict(name='Mutter', makro=dict(gender=0, age=.68, muscle=.42, weight=.52, height=.46), form={**GROSS, 'head/head-round': .5, 'nose/nose-width2-incr': .3, 'nose/nose-point-up': .2, 'chin/chin-width-decr': .2, 'lr:cheek/cheek-volume-incr': .3, 'mouth/mouth-lowerlip-volume-incr': .5, 'mouth/mouth-upperlip-volume-incr': .3}, strecken=dict(Neck=1.1), farben=dict(haut='#deb294', lippe='#ad5a56', wange='#cc8069', ringstark=.5, ring='#8f6262')))
    f.striche_gesicht(ringe=2, wimpern=3, brauen=.058, braue='#2e2321', falten=1).augen(rp=.13, ri=.40, iris='#4c6b52').mund(zahn='#f2ebda')
    f.haar(dict(pony=23, seite=-2, hinten=-12, farbe='#3a2c2c', breite=18, wild=.8, dicke=.14, scheitel=-22, stirn=40)); feinhaar(f, '#3a2c2c', 8); knoten(f, '#4a3a38', 5); return f
@fe
def mutter():      # zu Hause: senfgelber Strickpulli, graue Hose, Hausschuhe
    f = mutter_kopf(); f.kleid('toigo_wool_pants', ['#4c5566']).kleid('toigo_flats', ['#8a3b46']).kleid('toigo_fisherman_sweater', ['#d49a2e'], lift=.12, falten=.05); hy = f.g('Hips')[1]; t = f.teile['kleidung'][-1]; t.T = t.T[t.V[t.T][:, :, 1].min(1) > hy - .16]; f.huelle(lambda V: region(f, 'Spine', 'Hips', 'UpLeg', ab=.5) & (V[:, 1] > hy - .62) & (V[:, 1] < hy + .40), .42, '#b9811f', glatt=10, weg=False); borte(f, f.teile['kleidung'][-1], hexc('#a87318'), .05); kragenring(f, '#b9811f', .30, 0, .46, .62); return buendchen(f, '#b9811f')
@fe
def mutterm():     # auf der Flucht: roter Wollmantel mit Manschetten ueber dem Pulli (Haarspray steckt in der Manteltasche), feste Schuhe
    f = mutter_kopf(); f.kleid('toigo_wool_pants', ['#4c5566']).kleid('toigo_ankle_boots_female', ['#3a2a26']); rolli(f, '#d49a2e', .07); mantel(f, '#b5323a', .19, 4.0, .18); knoepfe(f, '#3a1418', 4, .22, True); return buendchen(f, '#9c2a32')
@fe
def taeter():      # gross, hager, sauber gescheitelt, wachsblass, freundliches Laecheln, langer schwarzer Mantel, grauer Rollkragen
    f = Figur(dict(name='Der Mann von gegenüber', makro=dict(gender=1, age=.66, muscle=.45, weight=.24, height=.60), form={**GROSS, 'head/head-rectangular': .7, 'head/head-fat-decr': .8, 'head/head-scale-vert-incr': .4, 'nose/nose-scale-vert-incr': .5, 'nose/nose-hump-incr': .4, 'nose/nose-scale-horiz-decr': .5, 'lr:cheek/cheek-volume-decr': 1.1, 'lr:cheek/cheek-bones-incr': 1.1, 'chin/chin-prominent-incr': .5, 'mouth/mouth-scale-horiz-incr': 1.3}, strecken=dict(Neck=1.22, ForeArm=1.05), farben=dict(haut='#d3cdbd', lippe='#b49f96', ringstark=1.15, ring='#4b4056'), mimikstaerke=dict(grinsen=1.45)))
    f.striche_gesicht(falten=0, ringe=3, stirn=0, form='duenn', brauen=.036, braue='#26232a', mund=0)
    f.augen(weiss='#f1ede0', rp=.07, ri=.26, iris='#a8b8b4').mund(zahn='#d9d2bb', fleisch='#4a1f24', zunge='#4f2429', gross=1.35)
    f.haar(dict(pony=46, seite=2, hinten=-32, farbe='#5c5a62', wild=.12, dicke=.07, reihen=2, stirn=50, scheitel=26))
    f.kleid('toigo_wool_pants', ['#1d1d24']).kleid('shoes03', ['#0e0d11']); rolli(f, '#6b707c'); mantel(f, '#1a1b24', .17, 2.6, .14); return buendchen(f, '#22232e')
@fe
def nachbar():     # Anfang 60, rundlich, Glatze mit weissem Kranz, Schnauzer, Brille, gestreifter Schlafanzug, gruener Morgenmantel
    f = Figur(dict(name='Der Nachbar', makro=dict(gender=1, age=.80, muscle=.4, weight=.84, height=.42), form={**GROSS, 'head/head-round': 1.0, 'nose/nose-volume-incr': 1.0, 'nose/nose-width2-incr': .6, 'neck/neck-double-incr': .7, 'lr:cheek/cheek-volume-incr': .8, 'lr:ears/ear-scale-incr': .6}, farben=dict(haut='#e9b79c', lippe='#ad665c', wange='#db8270', ringstark=.45, ring='#9a6a68')))
    f.striche_gesicht(falten=2, stirn=2, ringe=2, brauen=.10, braue='#cfc9c0').augen(rp=.12, ri=.36, iris='#5a7fa0').mund(zahn='#efe6d2'); halbglatze(f, '#d9d4cb'); schnauzer(f, '#e3ded4'); brille(f, '#6b3f22')
    f.huelle(lambda V: region(f, 'Leg', 'UpLeg', 'Hips', ab=.6), .15, '#a9c0da', falten=.05, glatt=4, mu=['streifen', '#5f7fa8', 3.2]).kleid('shoes05', ['#6b4a38', '#d8cbb4']); rolli(f, '#a9c0da', .10); mantel(f, '#3d6b4a', .34, 4.2, .30); return f
@fe
def polizist():    # Mitte 30, kraeftig, kurzer rotblonder Vollbart, dunkelblaue Uniform, Weste POLIZEI
    f = Figur(dict(name='Polizist', makro=dict(gender=1, age=.52, muscle=.78, weight=.55, height=.60), form={**GROSS, 'head/head-square': .8, 'chin/chin-width-incr': .7, 'nose/nose-volume-incr': .3, 'lr:cheek/cheek-bones-incr': .4}, farben=dict(haut='#e2b698', lippe='#a8645a', wange='#cf8570', ringstark=.4, ring='#8d6466')))
    f.striche_gesicht(ringe=1, brauen=.08, braue='#7a4520').augen(rp=.12, ri=.37, iris='#4a7a9a').mund(zahn='#f2ebda'); stoppeln(f)
    f.haar(dict(pony=34, seite=-4, hinten=-28, farbe='#8f5427', wild=.4, dicke=.08, reihen=2, stirn=44, breite=11)); uniform_de(f); return f
@fe
def frau():        # die Frau hinter dem Vorhang: nur als Umriss zu sehen, langes offenes Haar, Rock
    f = Figur(dict(name='Frau', makro=dict(gender=0, age=.48, muscle=.4, weight=.34, height=.46), form={**GROSS}, farben=dict(haut='#d9b49c')))
    f.striche_gesicht().augen().mund(); f.haar(dict(pony=18, seite=-26, hinten=-44, langvorn=1.8, lang=2.2, farbe='#3a2620', breite=17, wild=.8, dicke=.13, scheitel=0)); f.kleid('toigo_flats', ['#333333']).kleid('toigo_fisherman_sweater', ['#5a4a6a'], lift=.08); rock(f, 3.4, .35, '#3a3446', falten=1); return f
@fe
def du():          # nur Haende und Aermel: petrolfarbener Kapuzenpulli
    f = Figur(dict(name='Du', makro=dict(gender=.5, age=.45, muscle=.45, weight=.36, height=.5), form={**GROSS}, farben=dict(haut='#e0b69b', nagel='#eec4b4', nagelrand='#f6e6da')))
    f.striche_gesicht().augen().mund(); f.haar(dict(pony=30, seite=0, hinten=-30, farbe='#333333')); f.kleid('toigo_wool_pants', ['#333333']).kleid('shoes05', ['#222222', '#eeeeee'])
    f.huelle(lambda V: (armmaske(f, V, 1.93) | region(f, 'Spine', 'Spine1', 'Spine2', 'Hips', ab=.5)) & (V[:, 1] < f.g('Neck')[1]), .16, '#1f6b70', glatt=6, falten=.06); borte(f, f.teile['kleidung'][-1], hexc('#17545a'), .075); return f

def baum(n): p = AUS + 'fe-' + n + '.glb'; FE[n]().fertig(p); return n, os.path.getsize(p)//1024
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(4) as ex:
        for n, q in [(n, ex.submit(baum, n)) for n in (sys.argv[1:] or list(FE))]:
            try: print(*q.result(), 'KB', flush=True)
            except Exception as e:
                import traceback; print('FEHLER', n, ''.join(traceback.format_exception(e))[-1500:])
