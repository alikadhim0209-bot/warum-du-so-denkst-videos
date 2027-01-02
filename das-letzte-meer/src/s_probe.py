"""Waffe im Sand: Masse und Bild"""
import sys; from s_figuren import *; import time,cv2; t0=time.time(); H=held_arena(); D=H.D; sc=bpy.context.scene
for q in 'rl': o=D.teil[q]; c=np.array([v.co for v in o.data.vertices]); print('TEIL',q,c.min(0).round(3),c.max(0).round(3),'oese',D.oese,'mitte',D.mitte,[tuple(round(x,3) for x in D.pkt(q,t,f)) for t in(0.,.5,.98) for f in(0,1)],flush=True)
b=H.h.rig.data.bones; print('HAND',b['hand_l'].head_local,H.p.g['l'],flush=True)
setup((480,720),4,'#6a6480',.5); sun((52,0,-35),3.,'#ffe0b8'); sun((-60,0,-30),3.,'#9fb4dc',name='Kante')
def bild_(n,loc,ziel,li=50): kamera(V(*loc),V(*ziel),li); sc.render.film_transparent=False; sc.render.image_settings.file_format='PNG'; sc.render.filepath=f'/dev/shm/s_{n}.png'; bpy.ops.render.render(write_still=True); return cv2.imread(f'/dev/shm/s_{n}.png')
D.teil['r'].matrix_world=wh.weapon_matrix((0,-.5,1.),(0,0,-1),(0,1,0),0.); D.teil['l'].matrix_world=wh.weapon_matrix((-1.,-.3,1.),(0,0,-1),(0,1,0),0.); H.p.reset(); H.p.apply(); D.kern(D.focus('l')); bpy.context.view_layer.update(); D.glutlicht()
e=[D.teil[q].matrix_world@D.oese for q in 'rl']; print('OESE',e); k=D.T.kette([(e[0].lerp(e[1],u)+V(0,-.1,-1.2*math.sin(math.pi*u))) for u in np.linspace(0,1,70)],L=.050,W=.034,r=.0070); store_rest(k); outline(k,.0018)
cv2.imwrite('../out/s2.jpg',np.hstack([bild_('a',(.2,-4.4,1.4),(-.3,0,.95),45),bild_('b',(-2.9,-3.,1.3),(-.3,0,.9),45),bild_('c',(0,-2.1,1.3),(0,-.5,1.0),45)])); print('FERTIG',time.time()-t0); os._exit(0)
