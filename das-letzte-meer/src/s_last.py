"""Wie viele Dreiecke hat welches Teil (Bild / Schatten)? s_last.py T"""
import sys; TT=float(sys.argv[1]); sys.argv=['x']
from s_film import *
import collections,schattig
s=Film(); s.setze(TT); dop=schattig.Doppel(ausser=('SGeist','SWolke','SSand')); dop.folgen(); dg=bpy.context.evaluated_depsgraph_get(); dg.update(); A=collections.Counter(); B=collections.Counter(); N_=collections.Counter(); import re
for o in bpy.context.scene.objects:
    if o.type not in('MESH','CURVE') or (o.hide_render): continue
    e=o.evaluated_get(dg); m=e.to_mesh(); n=sum(len(p.vertices)-2 for p in m.polygons) if len(m.polygons)<200000 else len(m.polygons)*2; e.to_mesh_clear(); k=re.sub(r'[\d.]+$','',o.name); N_[k]+=1
    if o.visible_camera: A[k]+=n
    if o.visible_shadow: B[k]+=n
print('BILD',sum(A.values()),'SCHATTEN',sum(B.values()))
for k,n in (A+B).most_common(45): print(f'{k:28s} x{N_[k]:3d} bild {A[k]:8d} schatten {B[k]:8d}')
quit_()
