"""Close-up s1 of zwoelf-tassen-niemand-kommt: the finger tips really touch the last cup until it stands, then the hand leaves.
python3 episodes/zwoelf-tassen-niemand-kommt.schieben.py [spp=] [nur=0,20] [out=dir]      -> inserts/zwoelf-tassen-niemand-kommt/s1/NNNN.jpg (the still stays)"""
import os, sys; R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [R, R+'/lib']; os.chdir(R)
import numpy as np, bpy, inserts as N, props as p, props_bewegt as V, props_regie as Q
from mathutils import Matrix, Vector
ID = 'zwoelf-tassen-niemand-kommt/s1'
def hand(x, y, z, wer, yaw):
    """like props_bewegt.schiebehand, but with nearly straight fingers and a lower wrist: the bright finger tips lie against the cup"""
    q = lambda a, b: (x+a, y+b, z+.0072); H, _h = V.neue(lambda: Q.hand({2: q(-.020, -.004), 3: q(.000, .000), 4: q(.019, -.006)}, (x+.012, y-.158, z+.022), (-.08, 1, -.04), (-.10, -.06, -1), Q.WER[wer], curl={1: (.1, 20, 20, 15), 2: (0, 4, 8, 4), 3: (0, 4, 8, 4), 4: (0, 5, 8, 4), 5: (0, 14, 18, 10)}, arm=.30)); V.setze(V.fest(H), V.um((x, y, z), V.dreh(yaw, (0, 0, 1)))); return V.fest(H)
def bewegt(S, d, rec):
    c = [L for k, L in rec if k == 'tasse'][1]; o = c[0]; M = np.array(o.matrix_world); X = p.bounds(o) @ M[:3, :3].T+M[:3, 3]; z1 = X[:, 2].max(); R_ = (X[:, 1].max()-X[:, 1].min())/2; m = Vector((X[:, 0].max()-R_, (X[:, 1].max()+X[:, 1].min())/2, z1*.55)); H = hand(m.x+R_+.0030, m.y-.004, m.z-.006, 'ruth', 78); F = V.fest(c)
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); Y = []
    for q in {c for q, _ in H for c in (q, *q.children_recursive)}:
        if q.type == 'MESH' and q.name != 'aermel': e = q.evaluated_get(dg); me = e.to_mesh(); a = np.empty(len(me.vertices)*3, 'f4'); me.vertices.foreach_get('co', a); W = np.array(e.matrix_world); Y.append(a.reshape(-1, 3) @ W[:3, :3].T+W[:3, 3]); e.to_mesh_clear()
    Y = np.concatenate(Y); Y = Y[(Y[:, 2] > .004) & (Y[:, 2] < z1-.004)]; rm = (np.array(o.get('mitte', (0, 0, 0)))); mitte = o.matrix_world @ Vector(tuple(rm)); r = .0412; best = None
    for win in np.arange(-40, 41, 4):          # turn and place the hand so that as many finger tips as possible touch
        c_, s_ = np.cos(np.radians(win)), np.sin(np.radians(win)); x0, y0 = Y[:, 0]-m.x, Y[:, 1]-m.y; xr, yr = m.x+c_*x0-s_*y0, m.y+s_*x0+c_*y0
        for qy in np.arange(-.032, .033, .004):
            dx, dy = xr-mitte.x, yr+qy-mitte.y; nah = abs(dy) < r*.95; sp = np.full(len(dx), 9.); sp[nah] = dx[nah]-np.sqrt(r*r-dy[nah]**2); l = sp.min()
            if l > 1: continue
            an = dy[sp-l < .0016]; w = len(np.unique(np.round(an/.011)))+.5*float(np.ptp(an)/.05)-.012*abs(win)-6*abs(qy)
            if best is None or w > best[0]: best = (w, win, qy, l, float(np.ptp(an)))
    print('Hand: Drehung, Versatz mm, Luecke mm, Breite der Beruehrung mm', best[1], round(best[2]*1000), round(best[3]*1000, 1), round(best[4]*1000)); HM = Matrix.Translation((-best[3]-.0004, best[2], 0)) @ V.um(m, V.dreh(best[1], (0, 0, 1)))
    def set_(f):
        k = 1-V.aus(f, 0, 22); T = Matrix.Translation((.050*k, -.020*k, 0)) @ V.um(m, V.dreh(14*k, (0, 0, 1))); V.setze(F, T); g = V.ein(f, 25, 47); V.setze(H, Matrix.Translation((.190*g, -.050*g, .012*g)) @ T @ HM)
    return V.schritte((0, 24, 2), *V.weg(25)), set_, None
V.B[ID] = bewegt; O = dict(a.split('=') for a in sys.argv[1:]); e = N.eintraege('zwoelf-tassen-niemand-kommt', ['s1'])[0]; V.film(e, O.get('out', R+'/inserts')+'/'+ID, 720, int(O.get('spp', 16)), [int(q) for q in O['nur'].split(',')] if 'nur' in O else None)
