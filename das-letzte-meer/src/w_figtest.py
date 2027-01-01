import sys; from w_figuren import *; import w_tanz as WT, cv2; from scene import render_setup
[bpy.data.objects.remove(o) for o in list(bpy.data.objects)]
m=nio(sys.argv[1] if len(sys.argv)>1 and sys.argv[1]!='-' else None); E=Eimer(); setup((360,480),3,'#3a4470',.5); render_setup((360,480),2); A=WT.ablauf(m.p,'n'); sc=bpy.context.scene; sc.render.film_transparent=False; sc.use_nodes=False; sc.render.image_settings.file_format='PNG'; B=[]
sun((55,0,200),2.2,'#cfdcff',name='Mond'); sun((60,0,-30),2.2,'#ffe0c0',name='Haupt')
gp=mesh_ob('Boden',[(-90,-90,0),(90,-90,0),(90,90,0),(-90,90,0)],[(0,1,2,3)]); gp.data.materials.append(toon('B','#57506a','#2a2746','#14132b',line_id=.1)); store_rest(gp)
for T,az,d,z0,li in ((0.,8,1.35,1.30,40),(0.,8,2.6,.85,32),(2.6,-40,2.6,.8,32),(12.35,60,2.4,.6,32),(14.5,90,2.2,.6,34),(20.,160,1.2,.85,40),(33.6,-120,1.5,1.25,38),(47.5,-60,2.4,.9,32)):
    t=WT.h(T); j=int(round(t*120)); M,D,a=A.pose(m.p,j); m.rig.matrix_world=M; m.an(); o,R=A.E_; E.setze(T_(*o)@R.to_4x4(),t=T); m.gesicht(); c=M@V(0,0,1.)-V(0,0,.9); yw=rad(float(A.C['yaw'][j,0])) if T<12 else 0.; a_=rad(az)+yw; kamera(c+V(math.sin(a_)*d,-math.cos(a_)*d,z0+.1),c+V(0,0,z0),li); sc.render.filepath='/dev/shm/wf.png'; bpy.ops.render.render(write_still=True); q=cv2.imread('/dev/shm/wf.png'); cv2.putText(q,f'{T:.2f}',(5,18),0,.55,(255,255,255),1); B.append(q)
cv2.imwrite('../out/wf1.jpg',np.vstack([np.hstack(B[i:i+4]) for i in(0,4)])); print('FERTIG'); quit_()
