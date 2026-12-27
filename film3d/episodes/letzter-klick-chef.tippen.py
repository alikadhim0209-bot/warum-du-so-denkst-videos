"""Shots s4 and s8 of letzter-klick-chef: Lena's right hand types ON the keyboard, her left hand lies on the mouse.
python3 episodes/letzter-klick-chef.tippen.py s4|s8 [frames=a,b res= spp= out= force=1]      instead of  film.py actors letzter-klick-chef s4"""
import os, sys, math; R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [R, R+'/lib']; os.chdir(R)
import numpy as np, bpy, film, actors as AC, motion as M, griffe as gr
from mathutils import Matrix, Vector
SL = 'letzter-klick-chef'; H = {}; _a = AC.actor; _s = film.grade; Z = .7302
def actor(key, *a, **k): h = _a(key, *a, **k); H[key] = h; return h
def lege(h, sd, ort, dir, palm, zeig, boden, ruhe):
    """hand over the point `ort` (rig space, where the pad of the middle finger goes), lowered until skin and `boden(points)` just touch: (matrix, finger vector)"""
    g = gr.Halt(h, sd); D = gr.ph._frame(np.array(dir, float), np.array(palm, float)) @ gr.ph._frame(g.f, g.p).T; A = {k: tuple(ruhe[k])+(() if len(ruhe[k]) == 4 else (0,)) for k in ruhe}; pad = g.haut(3, A[3][:3])[1]; X = np.concatenate([g.haut(k, A[k][:3], A[k][3] if k == 1 else 0.)[0] for k in range(1, 6)]+[g.G.teller]); t = np.array(ort, float)-D @ pad; Y = X @ D.T+t
    t[2] -= (Y[:, 2]-boden(Y)).min()-.0004; print('Hand', sd, 'Luft mm: Daumen bis kleiner Finger', [round(float((lambda Q: (Q[:, 2]-boden(Q)).min())(g.haut(k, A[k][:3], A[k][3] if k == 1 else 0.)[0] @ D.T+t))*1000, 1) for k in range(1, 6)], 'Handteller', round(float((lambda Q: (Q[:, 2]-boden(Q)).min())(g.G.teller @ D.T+t))*1000, 1), flush=True); m = np.eye(4); m[:3, :3] = D; m[:3, 3] = t; return Matrix(m.tolist()), gr.finger(A), g
def bauen():
    h = H['lena']; I = h.rig.matrix_world.inverted(); kb = I @ Vector((.53, 4.62, Z)); ms = I @ Vector((.85, 4.64, Z)); print('Tastatur im Rig', tuple(round(v, 3) for v in kb), 'Maus', tuple(round(v, 3) for v in ms))
    a = .15
    def tasten(Y): q = Y[:, :2]-np.array(kb[:2]); u = q[:, 0]*math.cos(a)+q[:, 1]*math.sin(a); v = -q[:, 0]*math.sin(a)+q[:, 1]*math.cos(a); return np.where((abs(u) < .222) & (abs(v) < .068), kb.z+.0205, kb.z)
    def maus(Y): q = (Y[:, :2]-np.array(ms[:2]))/np.array((.031, .054)); r = np.clip(1-(q**2).sum(1), 0, 1); return ms.z+.034*r**.45
    HR, fR, gR = lege(h, 'R', (kb.x+.085, kb.y+.006, kb.z), (.10, -.96, -.10), (.05, .10, -1), None, tasten, {1: (8, 10, 14, 10), 2: (28, 34, 20), 3: (30, 38, 22), 4: (30, 36, 21), 5: (26, 32, 18)})
    HL, fL, gL = lege(h, 'L', (ms.x-.004, ms.y-.040, ms.z), (.06, -.99, .10), (.05, -.08, -1), None, maus, {1: (22, 10, 12, 20), 2: (12, 16, 10), 3: (13, 18, 11), 4: (17, 24, 14), 5: (22, 30, 18)})
    b = {s: h.rig.data.bones['wrist.'+s].head_local.copy() for s in 'LR'}
    def rechts(f, goal, fi, P):       # keystrokes: one finger after the other goes down, the hand wanders over a few keys
        k = f/3.; x = fR.copy(); dx = .010*math.sin(k*.45); [x.__setitem__(slice(12+i*3, 15+i*3), x[12+i*3:15+i*3]+np.array((-9, 2, 2))*(1-max(0, math.sin(k*(1.7+.31*i)+i*2.1))**2)) for i in range(4)]; return gr.ziel(h, 'R', Matrix.Translation((dx, .004*math.sin(k*.3+1), .0015)) @ HR, (-.8, .55, -.6)), x, True
    def links(f, goal, fi, P):        # the mouse hand lies still, the index finger clicks now and then
        x = fL.copy(); c = max(0, math.sin(f*2*math.pi/26-1.2))**10; x[12:15] += np.array((-5, 0, 0))*c; return gr.ziel(h, 'L', HL, (.8, .55, -.6)), x, True
    gr.fuehre(h, 'R', rechts); gr.fuehre(h, 'L', links); e = h._mo.pose[0]; e['over'] = dict(e['over'], chest=(9, 0, 0)); h._mo.lower = {}
def setup(*a, **k): bauen(); M.bake(H['lena']); return _s(*a, **k)
if __name__ == '__main__':
    A = [a for a in sys.argv[1:] if '=' not in a]; O = dict(a.split('=') for a in sys.argv[1:] if '=' in a); AC.actor = actor; film.grade = setup; film.FORCE = O.pop('force', '0') == '1'; fr = O.pop('frames', None); out = O.pop('out', None)
    film.actors(film.load(SL), [A[0]], fr=[int(v) for v in fr.split(',')] if fr else None, out=out, **{k: int(v) for k, v in O.items()})
