from l_film import *
import bpy_extras
sc=bpy.context.scene; sc.render.resolution_x,sc.render.resolution_y=1080,1920
def pr(t,p): stell_kamera(t); bpy.context.view_layer.update(); u=bpy_extras.object_utils.world_to_camera_view(sc,sc.camera,Vector(p)); return round(u.x,2),round(1-u.y,2),round(u.z,2)
for t in np.arange(56.,58.1,.1):
    a=HAND; x,y,w=GH.wurzel(t); b=V(x-.16,y+.46,1.20); c=TI+V(0,-.07,.045); u=th(t,56.25,56.8); v=th(t,56.95,57.28); p=a.lerp(b,u).lerp(c,v); print('HND',round(t,2),[round(q,2) for q in p],'Bild',pr(t,p),'Held',pr(t,(x,y,1.5)))
os._exit(0)
