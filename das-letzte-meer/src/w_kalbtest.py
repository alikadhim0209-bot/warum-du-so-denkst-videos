import sys; from w_kalb import *; import cv2; from scene import render_setup
[bpy.data.objects.remove(o) for o in list(bpy.data.objects)]
K=Kalb(); setup((400,300),2,'#3a4470',.45); render_setup((400,300),2); gp=mesh_ob('Boden',[(-20,-20,0),(20,-20,0),(20,20,0),(-20,20,0)],[(0,1,2,3)]); gp.data.materials.append(toon('B','#57506a','#2a2746','#14132b',line_id=.1)); store_rest(gp)
sun((55,0,200),2.2,'#cfdcff',name='Mond'); sc=bpy.context.scene; sc.render.film_transparent=False; sc.use_nodes=False; sc.render.image_settings.file_format='PNG'; B=[]
L_=punktlicht('T','#ffb36a',.2); L_.location=(1.2,3.2,1.5); L_.data.energy=120
for loc,zi,li,kw in (((1.5,7.5,2.2),(-.2,0,.8),30,dict(auf=0.,front=-3.)),((1.5,7.5,2.2),(-.2,0,.8),30,dict(auf=1.,front=2.6,blick=(0,0),licht=1.)),((2.3,3.0,1.5),(1.75,0,1.15),38,dict(auf=1.,front=-3.,blick=(6,2))),((2.3,3.0,1.5),(1.75,0,1.15),38,dict(auf=.55,front=1.,froh=.7,mund=.10)),((3.6,3.4,1.2),(1.6,0,1.0),30,dict(auf=.9,front=6.,mund=.22,kopf=8)),((-.5,5.5,2.4),(-.2,0,.9),24,dict(auf=.9,front=9.,mund=.0,kopf=0,atem=1.))):
    K.setze(1.,**kw); kamera(V(*loc),V(*zi),li); sc.render.filepath='/dev/shm/wk.png'; bpy.ops.render.render(write_still=True); B.append(cv2.imread('/dev/shm/wk.png'))
cv2.imwrite('../out/wk1.jpg',np.vstack([np.hstack(B[i:i+2]) for i in(0,2,4)])); print('FERTIG'); quit_()
