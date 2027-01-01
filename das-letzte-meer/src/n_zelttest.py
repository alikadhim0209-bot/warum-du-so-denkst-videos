import sys; from n_figuren import *; from n_zelt import *; import cv2; from scene import render_setup; import n_schattentest as NT_
[bpy.data.objects.remove(o) for o in list(bpy.data.objects)]
R=zelt(); S=Segel(); S.setze(0.,NT_.bild('maul',1.6)); R['flamme'].location=R['docht']; setup((432,768),4,'#3a4470',.35); render_setup((432,768),3)
l=bpy.data.objects.new('Lampe',bpy.data.lights.new('Lampe','POINT')); bpy.context.scene.collection.objects.link(l); l.location=LAMPE+Vector((0,0,.0)); l.data.energy=32; l.data.color=(1,.66,.34); l.data.shadow_soft_size=.02
sun((60,0,150),.5,'#8fa8e0',name='Mond'); sc=bpy.context.scene; sc.render.film_transparent=False; sc.use_nodes=False; sc.render.image_settings.file_format='PNG'; B=[]
for i,(loc,zi,li) in enumerate((((-.05,-1.25,1.28),(.02,.1,1.42),27),((0,-2.9,1.35),(0,.6,1.55),24),((.0,-2.2,1.0),(0,.0,.5),30))): kamera(V(*loc),V(*zi),li); sc.render.filepath='/dev/shm/nz.png'; bpy.ops.render.render(write_still=True); B.append(cv2.imread('/dev/shm/nz.png'))
cv2.imwrite('../out/nz1.jpg',np.hstack(B)); print('FERTIG'); quit_()
