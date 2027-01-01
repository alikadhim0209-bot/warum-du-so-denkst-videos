from w_figuren import *; import cv2; from scene import render_setup; B=[]
for st in('locken','seite','kurz','jung'):
    [bpy.data.objects.remove(o) for o in list(bpy.data.objects)]; m=nio(st); setup((360,440),3,'#3a4470',.5); render_setup((360,440),2); sc=bpy.context.scene; sc.render.film_transparent=False; sc.use_nodes=False; sc.render.image_settings.file_format='PNG'; sun((55,0,200),2.2,'#cfdcff',name='Mond'); sun((60,0,-30),2.2,'#ffe0c0',name='Haupt'); m.stelle((0,0,0)); m.p.reset(); m.p.rot('upperarm_l',Y,55); m.p.rot('upperarm_r',Y,-55); m.an(); m.gesicht()
    for a,d in((12,1.5),(-50,1.5)): a_=rad(a); kamera(V(math.sin(a_)*d,-math.cos(a_)*d,1.74),V(0,0,1.66),46); sc.render.filepath='/dev/shm/wh.png'; bpy.ops.render.render(write_still=True); B.append(cv2.imread('/dev/shm/wh.png'))
cv2.imwrite('../out/wh1.jpg',np.vstack([np.hstack(B[i:i+4]) for i in(0,4)])); print('FERTIG'); quit_()
