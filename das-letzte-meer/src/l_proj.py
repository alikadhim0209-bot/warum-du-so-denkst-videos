from l_film import *
import bpy_extras
sc=bpy.context.scene; sc.render.resolution_x,sc.render.resolution_y=1080,1920
def pr(t,p): c=stell_kamera(t); bpy.context.view_layer.update(); u=bpy_extras.object_utils.world_to_camera_view(sc,sc.camera,V(*p)); return round(u.x,2),round(1-u.y,2),round(u.z,2)
for t in(53.,):
    for q in 'rl': M=klinge_M(q,t); print('PROJ',q,[pr(t,M@V(0,0,z)) for z in(-.45,0,.5,1.,1.3)],[tuple(round(a,2) for a in M@V(0,0,z)) for z in(0,1.2)])
for t in np.arange(55.,56.2,.1): p=wesen_ort(t)[0]; print('WES',round(t,2),[round(a,2) for a in p],pr(t,p),'hand',[round(a,2) for a in HAND],pr(t,HAND))
import os; os._exit(0)
