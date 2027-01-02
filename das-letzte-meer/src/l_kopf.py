"""wo ist das Gesicht des Sprechers im Bild (0..1) und wie gross"""
import l_film as LF; from l_film import *
import bpy_extras
s=LF.Film(welt=False); sc=bpy.context.scene; sc.render.resolution_x,sc.render.resolution_y=1080,1920
G=dict(W='W',F='F',K='K',H='H')
def zeig(T,w):
    s.setze(T); bpy.context.view_layer.update(); m=getattr(s,w); a=m.auge(); P=lambda p: bpy_extras.object_utils.world_to_camera_view(sc,sc.camera,p); u=P(a); o=P(a+V(0,0,.12)); h=P(a-V(0,0,.12)); print('KOPF %5.2f %s auge %s  bild x %.2f y %.2f  kopf %.0f px  Kamera %s lens %.1f'%(T,w,tuple(round(q,2) for q in a),u.x,1-u.y,abs(o.y-h.y)*1920,tuple(round(q,2) for q in sc.camera.matrix_world.translation),sc.camera.data.lens),flush=True)
for w,a,b,x in TEXT:
    for T in(a+.1,(a+b)/2,b-.1): zeig(T,w)
for T in(21.,26.5,28.6,29.2,29.9,33.9,36.2,36.6,49.9,50.6,51.2,54.9,55.4,55.9,56.4): zeig(T,'H')
quit_()
