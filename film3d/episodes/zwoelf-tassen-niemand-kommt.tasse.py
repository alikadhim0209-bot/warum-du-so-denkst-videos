"""Shot s9 of zwoelf-tassen-niemand-kommt: Ruth holds the cup round its body, thumb on one side, four fingers on the other.
python3 episodes/zwoelf-tassen-niemand-kommt.tasse.py [frames=a,b res= spp= out= force=1]      instead of  film.py actors zwoelf-tassen-niemand-kommt s9"""
import os, sys, math; R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [R, R+'/lib']; os.chdir(R)
import numpy as np, bpy, film, actors as AC, motion as M, griffe as gr
from mathutils import Matrix, Vector
SL = 'zwoelf-tassen-niemand-kommt'; H = {}; _a = AC.actor; _s = film.grade; ob_ = {}
def actor(key, *a, **k): h = _a(key, *a, **k); H[key] = h; return h
def bauen():
    h = H['ruth']; sd = 'R'; ob = next(o for o in bpy.data.objects if o.get('prop') == 'tasse' and any(c.type == 'COPY_TRANSFORMS' for c in o.constraints)); g = gr.Halt(h, sd); r = .041; hh = .092
    # frame of the cup: middle of the mug, z up; the fingers go round it, palm at -x
    P = lambda a, z: ((r*math.cos(math.radians(a)), r*math.sin(math.radians(a))*g_, z), (math.cos(math.radians(a)), math.sin(math.radians(a))*g_, 0)); f, p, a_ = g.f, g.p, g.a
    x = p; z = a_; y = np.cross(z, x); g_ = float(np.sign(y @ f)); O0 = np.eye(4); O0[:3, 0], O0[:3, 1], O0[:3, 2] = x, y, z; O0[:3, 3] = g.wr+(f*.088+p*.056-a_*.004)*g.k
    d = gr.scheibe_d(r, hh/2); D = lambda Z, k: d(np.c_[Z[:, :2], np.abs(Z[:, 2])], k)
    O, A = g.loese({1: P(-115, .020), 2: P(85, .024), 3: P(89, .004), 4: P(87, -.016), 5: P(79, -.034)}, D, O0, {1: (14, 14, 16, 34), 2: (30, 34, 18), 3: (32, 36, 20), 4: (34, 38, 22), 5: (36, 40, 22)}, wo=.8, reg=.35)
    Oi = Matrix(O.tolist()).inverted(); x = gr.finger(A); PO = M._solve(h, 0); W0 = gr.hand_m(h, PO, sd); up = h.rig.matrix_world.inverted().to_3x3() @ Vector((0, 0, 1)); c0 = W0 @ (g.h.rig.data.bones['wrist.'+sd].head_local+Vector((g.f*.10+g.p*.04).tolist()))
    print('Mitte der Tasse im Rig', tuple(round(v, 3) for v in c0)); el = PO.pos('lowerarm01.'+sd); f_in = Vector(O[:3, :3].T @ g.f); al = math.atan2(f_in.y, f_in.x); ri = c0-el; yaw = math.atan2(ri.y, ri.x)+math.radians(-10)
    S0 = Matrix.Translation(c0+Vector((.03, -.01, .02))) @ Matrix.Rotation(yaw-al, 4, 'Z'); b = h.rig.data.bones['wrist.'+sd].head_local; ref = {}
    def fn(fr, goal, fi, P_):
        ref.setdefault('g', goal[0].copy()); return gr.ziel(h, sd, Matrix.Translation(goal[0]-ref['g']) @ S0 @ Matrix.Rotation(math.radians(4), 4, 'X') @ Oi, goal[2]), x, True
    gr.fuehre(h, sd, fn); M.bake(h); griff = Vector(((-.062)*1., 0, .048)); Q = np.array(O) @ np.array(Matrix.Rotation(math.radians(O_ANG), 4, 'Z') @ Matrix.Translation((0, 0, -hh/2)) @ Matrix.Translation(griff)); gr.folge(h, sd, ob, Q, list(range(0, 80)))
O_ANG = 0       # where the handle points
def setup(*a, **k): bauen(); return _s(*a, **k)
if __name__ == '__main__':
    O_ = dict(a.split('=') for a in sys.argv[1:] if '=' in a); O_ANG = float(O_.pop('henkel', 180)); AC.actor = actor; film.grade = setup; film.FORCE = O_.pop('force', '0') == '1'; fr = O_.pop('frames', None); out = O_.pop('out', None)
    film.actors(film.load(SL), ['s9'], fr=[int(v) for v in fr.split(',')] if fr else None, out=out, **{k: int(v) for k, v in O_.items()})
