"""Film j: kommt die Kamera Felsen, Steg, Kiste zu nah oder steht etwas zwischen ihr und dem Ziel?   s.sh jn j_naehe.py"""
import sys,os,math; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy,numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
import j_ort as JO, j_tanz as T
Kurve=T.Kurve
JO.bauen(False); bpy.context.view_layer.update(); B={}
for n in('JFels','JStein','JKorallen','JSteg','JNadeln','JTang','JBruecken','JStelzen'):
    for o in bpy.data.objects:
        if o.type=='MESH' and o.name.startswith(n): M=o.matrix_world; B[o.name]=BVHTree.FromPolygons([M@v.co for v in o.data.vertices],[tuple(p.vertices) for p in o.data.polygons])
print(sorted(B)); kk=Kurve(T.KAM); R=[]
for i in range(0,1980,3):
    t=i/30; k=kk(t); o,z=Vector(k[:3]),Vector(k[3:6]); f=k[6]; d=(z-o); L=d.length; d.normalize(); r=d.cross(Vector((0,0,1))).normalized(); u=r.cross(d); m=(9,'')
    for n,b in B.items():
        h=b.find_nearest(o)
        if h[0] is not None and h[3]<m[0]: m=(h[3],n)
    zu=0; wo=''
    for a in np.linspace(-.9,.9,7):
        for c in np.linspace(-.9,.9,11):
            w=(d+r*(a*10.1/f)+u*(c*18/f)).normalized()
            for n,b in B.items():
                h=b.ray_cast(o,w,min(1.5,L*.6))
                if h[0] is not None: zu+=1; wo=n; break
    R.append((t,m,zu/77,wo))
    if m[0]<.22 or zu/77>.12: print(f'{t:.1f} naechst {m[0]:.2f} {m[1]}  verdeckt {zu/77:.0%} {wo}')
