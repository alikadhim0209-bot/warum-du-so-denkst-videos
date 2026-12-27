"""Close-up s1 of zwoelf-tassen-niemand-kommt: the finger tips really touch the last cup until it stands, then the hand leaves.
python3 episodes/zwoelf-tassen-niemand-kommt.schieben.py [spp=] [nur=0,20] [out=dir]      -> inserts/zwoelf-tassen-niemand-kommt/s1/NNNN.jpg (the still stays)"""
import os, sys; R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [R, R+'/lib']; os.chdir(R)
import numpy as np, bpy, inserts as N, props as p, props_bewegt as V
from mathutils import Matrix, Vector
ID = 'zwoelf-tassen-niemand-kommt/s1'
def bewegt(S, d, rec):
    c = [L for k, L in rec if k == 'tasse'][1]; o = c[0]; M = np.array(o.matrix_world); X = p.bounds(o) @ M[:3, :3].T+M[:3, 3]; z1 = X[:, 2].max(); R_ = (X[:, 1].max()-X[:, 1].min())/2; m = Vector((X[:, 0].max()-R_, (X[:, 1].max()+X[:, 1].min())/2, z1*.55)); H = V.schiebehand(m.x+R_+.0030, m.y-.004, m.z, 'ruth', 78); F = V.fest(c)
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); Y = []
    for q, _ in H:
        if q.type == 'MESH': e = q.evaluated_get(dg); me = e.to_mesh(); a = np.empty(len(me.vertices)*3, 'f4'); me.vertices.foreach_get('co', a); W = np.array(e.matrix_world); Y.append(a.reshape(-1, 3) @ W[:3, :3].T+W[:3, 3]); e.to_mesh_clear()
    Y = np.concatenate(Y); Y = Y[(Y[:, 2] > .004) & (Y[:, 2] < z1-.004)]; rm = (np.array(o.get('mitte', (0, 0, 0)))); mitte = o.matrix_world @ Vector(tuple(rm)); dx = Y[:, 0]-mitte.x; dy = Y[:, 1]-mitte.y; r = .0412; nah = abs(dy) < r*.9; lauf = (dx[nah]-np.sqrt(np.maximum(r*r-dy[nah]**2, 0))).min(); print('Luecke Finger - Tasse mm', round(float(lauf)*1000, 1)); weg = -float(lauf)-.0006
    def set_(f):
        k = 1-V.aus(f, 0, 22); T = Matrix.Translation((.050*k, -.020*k, 0)) @ V.um(m, V.dreh(14*k, (0, 0, 1))); V.setze(F, T); g = V.ein(f, 25, 47); V.setze(H, Matrix.Translation((.190*g, -.050*g, .012*g)) @ T @ Matrix.Translation((weg, 0, 0)))
    return V.schritte((0, 24, 2), *V.weg(25)), set_, None
V.B[ID] = bewegt; O = dict(a.split('=') for a in sys.argv[1:]); e = N.eintraege('zwoelf-tassen-niemand-kommt', ['s1'])[0]; V.film(e, O.get('out', R+'/inserts')+'/'+ID, 720, int(O.get('spp', 16)), [int(q) for q in O['nur'].split(',')] if 'nur' in O else None)
