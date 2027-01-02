import sys; sys.path.insert(0,'.')
import bpy,math,numpy as np
from mathutils import Vector
import j_tanz as T
kk=T.Kurve(T.KAM)
def im(t,p):
    k=kk(t); o,z=Vector(k[:3]),Vector(k[3:6]); f=k[6]; d=(z-o).normalized(); r=d.cross(Vector((0,0,1))).normalized(); u=r.cross(d); q=Vector(p)-o; w=q.dot(d); return round(q.dot(r)/w*f/10.1,2),round(q.dot(u)/w*f/18,2),round(w,2)
for a,b,s in((5.,9.6,.2),(23.4,28.6,.4),(40.3,46,.2)):
    for t in np.arange(a,b,s):
        t=float(t); H=T.kopf_M(t); g=T.GR(t)[0]; hx,hy,_=T.GH.wurzel(t); print(f'{t:.1f}','Drache',im(t,H.translation),'g',round(float(g),2),'Held',im(t,(hx,hy,1.5)),[round(v,2) for v in H.translation])
