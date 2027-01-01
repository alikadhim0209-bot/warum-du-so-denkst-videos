import sys,time; t0=time.time(); from w_welt import *; from w_kalb import Kalb; import cv2; from scene import render_setup; B=[]
[bpy.data.objects.remove(o) for o in list(bpy.data.objects)]
gelaende(); ru,sp_,L=wrack(); [setattr(o,'location',m) for o,m in L]; gasse(); K=Kalb(); [setattr(o,'matrix_world',T_(*WT.KALB)@o.matrix_world) for o in K.alle+[K.ab,K.LL] if o.parent is None]; Ma=Mast(); Ma.setze(0); S1=segel_gasse(); S2=segel_wand('WSegelI',1.2,lambda z:-profil(.5+.5*0,2)[0]-3.55+.28*z,2.0,2.3,1.25,'dunkel',1); pf=Pfahl(-.9,52.); print('GEBAUT',time.time()-t0,flush=True)
setup((432,768),4,'#3a4470',.34); render_setup((432,768),2); sc=bpy.context.scene; sc.render.film_transparent=False; sc.use_nodes=False; sc.render.image_settings.file_format='PNG'
sun((50,0,180+12),2.6,'#b8ccff',name='Mond'); l=punktlicht('T','#9fc4ff',.3); l.location=(3.6,2.4,2.4); l.data.energy=60
for o,zi,li in (((.35,9.9,1.7),(1.0,3.2,1.6),22),((2.4,3.6,1.6),(3.6,-1.4,1.3),21),((5.9,1.9,1.5),(1.5,2.4,1.7),22),((.2,56.5,1.4),(.3,66,1.9),25)):
    kamera(V(*o),V(*zi),li); sc.render.filepath='/dev/shm/ww.png'; bpy.ops.render.render(write_still=True); B.append(cv2.imread('/dev/shm/ww.png'))
cv2.imwrite('../out/ww1.jpg',np.hstack(B)); print('FERTIG',time.time()-t0); quit_()
