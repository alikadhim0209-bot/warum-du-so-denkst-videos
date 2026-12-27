"""Shots s5 and s7 of vier-kekse-tisch-acht: the hand goes into the tin from above, takes ONE biscuit and lifts it out, the others stay.
python3 episodes/vier-kekse-tisch-acht.kekse.py s5|s7 [frames=a,b res= spp= out= force=1]      instead of  film.py actors vier-kekse-tisch-acht s5"""
import os, sys, math; R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [R, R+'/lib']; os.chdir(R)
import numpy as np, bpy, film, hair, actors as AC, motion as M, griffe as gr, props as p, props_dinge as D
from mathutils import Matrix, Vector
SL = 'vier-kekse-tisch-acht'; H = {}; ALT = {}; SID = ''; PROBE = False
# frames: hand leaves the table, is above the tin, on the biscuit, closed, out of the tin, end of the way
PLAN = dict(s5=dict(wer='karim', nr=0, t=(20, 33, 38, 41, 50, 58), ende=(.15, .20, .15), vor=25, naeher=.03), s7=dict(wer='viktor', nr=0, t=(6, 26, 34, 39, 60, 84), ende=(.13, .22, .16), vor=25, naeher=.06, dreh=0, pol=(-.9, .3, -.5)))
_k = D.keks; _a = AC.actor; _s = film.grade; _n = [0]
def keks(b, c, *a, **k):
    i = _n[0]; _n[0] += 1
    if i == ALT['nr']: ALT['c'] = np.array(c, float); ALT['k'] = (a, k); return
    return _k(b, c, *a, **k)
def actor(key, *a, **k): h = _a(key, *a, **k); H[key] = h; return h
def bauen():
    q = PLAN[SID]; h = H[q['wer']]; sd = 'R'; t = q['t']; sc = bpy.context.scene; dose = next(o for o in bpy.data.objects if o.get('prop') == 'blechdose'); dose.matrix_world = Matrix.Translation(h.rig.matrix_world.to_3x3() @ Vector((0, q.get('naeher', 0), 0))) @ dose.matrix_world; bpy.context.view_layer.update()
    b = p.MB(1); _k(b, (0, 0, 0), *ALT['k'][0], **dict(ALT['k'][1], rot=p.rz(20))); kk = p.done(b, 'einzelkeks'); K0 = dose.matrix_world @ Matrix.Translation(Vector(ALT['c'])-Vector((0, 0, dose['h']*.5)))
    I = h.rig.matrix_world.inverted(); KR = I @ K0; c = KR.translation; print('Keks im Rig', tuple(round(v, 3) for v in c), 'Tisch', round((I @ dose.matrix_world.translation).z-.025, 3))
    g = gr.Halt(h, sd); f, pn, a = map(np.array, (g.f, g.p, g.a)); th = math.radians(48); z = -(pn*math.cos(th)+f*math.sin(th)); x = f*math.cos(th)-pn*math.sin(th); y = np.cross(z, x); O0 = np.eye(4); O0[:3, 0], O0[:3, 1], O0[:3, 2] = x, y, z; O0[:3, 3] = g.wr+(f*.128+pn*.062+a*.012)*g.k
    r = .029; m = .0036; s_ = float(np.sign(y @ a)); w = lambda d: np.array((math.cos(math.radians(d)), math.sin(math.radians(d))*s_, 0)); P = lambda d: (tuple(w(d)*r+np.array((0, 0, m))), tuple(w(d)))
    O, A = g.loese({1: P(172), 2: P(20), 3: P(-20)}, gr.scheibe_d(r-.0008, .0068), O0, {1: (12, 18, 18, 24), 2: (34, 44, 26), 3: (38, 46, 28), 4: (46, 54, 32), 5: (50, 56, 34)}, wo=1.2)
    zu = gr.finger(A); B = {k: np.array(v, float) for k, v in A.items()}; B[1] = B[1]-(10, 6, 4, 0); [B.__setitem__(k, B[k]-(12, 8, 4, 0)) for k in (2, 3, 4, 5)]; auf = gr.finger(B); Oi = Matrix(O.tolist()).inverted()
    Q = Matrix(O[:3, :3].tolist()); fw = Q.transposed() @ Vector(g.f); al = math.atan2(fw.y, fw.x); sh = h.rig.data.bones['upperarm01.'+sd].head_local; d = c-sh; yaw = lambda: math.atan2(d.y, d.x)+math.radians(q.get('dreh', 14))      # forearm comes from his shoulder, a little across
    KT = lambda v, kipp=0.: Matrix.Translation(v) @ Matrix.Rotation(yaw()-al, 4, 'Z') @ Matrix.Rotation(math.radians(kipp), 4, 'Y')
    e = q['ende']; oben = c+Vector((0, 0, .062)); raus = c+Vector((0, .015, .092)); ende = c+Vector((-e[0], e[1], e[2])); po = q.get('pol', (-.55, .55, -.75))
    def weg(fr):      # place of the biscuit centre in the hand
        w = gr.weich
        if fr <= t[3]: return oben.lerp(c, w(fr, t[1]-3, t[2])), 0.
        u = w(fr, t[3], t[4]); v = w(fr, t[4]-6, t[5]); return c.lerp(raus, u).lerp(ende, v), 14*v
    def fn(fr, goal, fi, P_):
        u = gr.weich(fr, t[0], t[1]); v, kp = weg(fr); g1 = gr.ziel(h, sd, KT(v, kp) @ Oi, q.get('pol', po)); g2 = gr.misch(goal, g1, u); g2[0].z += .05*4*u*(1-u); s = gr.weich(fr, t[2]-1, t[3]); x = auf*(1-s)+zu*s; return g2, fi*(1-u)+x*u
    gr.fuehre(h, sd, fn); f1 = sum(1 for _ in ()) or t[5]+40; fr = list(range(0, f1))
    vor = dict(chest=(4, 0, 0)); M.set_pose(h, 'haende_tisch', 0, blend=0); M.set_pose(h, 'haende_tisch', t[0]-2, blend=t[1]-t[0]+2, chest=(q.get('vor', 15), 0, 7)); M.set_pose(h, 'haende_tisch', t[3]+3, blend=max(10, t[5]-t[3]-4), chest=(5, 0, 2)); M.bake(h)
    if PROBE:
        for v in (15, 25, 32):
            M.set_pose(h, 'haende_tisch', t[0]-2, blend=t[1]-t[0]+2, chest=(v, 0, 7))
            for dr in (-30, -10, 14, 40, 65):
                for pl in ((-.55, .55, -.75), (-.3, .2, -1), (-.9, .3, -.5)):
                    q['dreh'], q['pol'] = dr, pl; Pz = M._solve(h, t[3]); W = gr.hand_m(h, Pz, sd); g1 = gr.ziel(h, sd, KT(c) @ Oi, pl); e_ = Pz.pos('lowerarm01.'+sd); print('PROBE vor', v, 'dreh', dr, 'pol', pl, 'Fehler mm', round(((W @ Matrix(O.tolist())).translation-c).length*1000), 'Drehung Unterarm', round(math.degrees(M._hand_rel(h, Pz, sd, g1)[0])), 'Ellbogen', tuple(round(x_, 2) for x_ in e_), flush=True)
        os._exit(0)
    gr.folge(h, sd, kk, O, fr, ruhe=K0, ab=t[3])
    for k in (t[2], t[3], t[5]):
        Pz = M._solve(h, k); W = gr.hand_m(h, Pz, sd); ist = (W @ Matrix(O.tolist())).translation; print('Bild', k, 'Fehler Hand mm', round((ist-weg(k)[0]).length*1000, 1))
    for o in H.values(): pass
def setup(*a, **k): bauen(); return _s(*a, **k)
if __name__ == '__main__':
    A = [a for a in sys.argv[1:] if '=' not in a]; O = dict(a.split('=') for a in sys.argv[1:] if '=' in a); SID = A[0]; PROBE = O.pop('probe', '0') == '1'; ALT['nr'] = PLAN[SID]['nr']; D.keks = keks; AC.actor = actor; film.grade = setup; film.FORCE = O.pop('force', '0') == '1'; fr = O.pop('frames', None); out = O.pop('out', None)
    film.actors(film.load(SL), [SID], fr=[int(v) for v in fr.split(',')] if fr else None, out=out, **{k: int(v) for k, v in O.items()})
