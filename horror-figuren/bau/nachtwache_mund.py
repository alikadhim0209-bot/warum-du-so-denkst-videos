"""Radke hat eine schmale, tief sitzende Mundspalte: Die Mundhoehle stiess bei geschlossenem Mund neben der Nase durch die Haut.
Nach jedem Neubau einmal laufen lassen:  python3 bau/nachtwache_mund.py   (zieht den oberen Teil der Mundhoehle nach unten und hinten)"""
import json, os, struct, numpy as np
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/nw-radke.glb'); b = bytearray(open(p, 'rb').read()); n = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20+n]); T = {5126: '<f4', 5123: '<u2', 5121: 'u1'}
def ort(i, c):
    a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; o = 28 + n + v.get('byteOffset', 0) + a.get('byteOffset', 0); return np.frombuffer(b, T[a['componentType']], a['count']*c, o).reshape(-1, c).copy(), o
A = next(m for m in J['meshes'] if m['name'] == 'kopf')['primitives'][0]['attributes']; P, o = ort(A['POSITION'], 3); ca = J['accessors'][A['COLOR_0']]['type']; C, _ = ort(A['COLOR_0'], int(ca[-1])); C = C[:, :3]/(C.max() if C.max() > 1 else 1)
d = (C.sum(1) < .35) & (P[:, 1] > 1.893); h = P[d, 1] - 1.893; P[d, 1] = 1.893 + h*.2; P[d, 2] -= np.minimum(h/.02, 1)*.014
b[o:o+P.nbytes] = P.astype('<f4').tobytes(); open(p, 'wb').write(b); print('Punkte verschoben:', d.sum())
