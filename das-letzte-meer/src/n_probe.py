import sys,os; from n_figuren import *
import time,cv2; t0=time.time(); H=held_frei(); print('HELD',time.time()-t0,[o.name for o in bpy.data.objects if o.type=='MESH'],flush=True); m=mara(); print('MARA',time.time()-t0,flush=True)
sc=bpy.context.scene; setup((480,720),4,'#4a4a66',.5); sun((52,0,-35),3.,'#ffe0b8'); sun((-60,0,-30),3.,'#9fb4dc',name='Kante')
def bild_(n,loc,ziel,li=50): kamera(V(*loc),V(*ziel),li); sc.render.film_transparent=False; sc.render.image_settings.file_format='PNG'; sc.render.filepath=f'/dev/shm/n_{n}.png'; bpy.ops.render.render(write_still=True)
b=m.rig.data.bones; print('O',{k:tuple(round(x,3) for x in b[k].head_local) for k in('head','neck_01','upperarm_l','hand_l','pelvis','calf_l','foot_l')},flush=True)
p=m.p; p.reset()
for q,s_ in(('r',-1),('l',1)): p.ik('upperarm_'+q,'lowerarm_'+q,(s_*.30,-.16,.95),(0,1,.1)); p.curl(q,(18,24,16),(8,10,10))
m.an(); m.stelle((0,0,0)); m.gesicht(o=.95,blick=(0,0)); held=[o for o in bpy.data.objects if o.type=='MESH' and not o.name.startswith('Mara')]
def zeig(L,ja): [setattr(o,'hide_render',not ja) for o in L]
zeig(held,False); R=[]
bild_('a',(.25,-.75,1.78),(0,0,1.72),50); m.gesicht(o=.95,mundart=dict(offen=.02,zahn=.4,rund=.7),brauehoch=.5); bild_('b',(-.45,-.62,1.70),(0,0,1.64),45); bild_('c',(.9,-2.6,1.5),(0,0,.95),42)
R.append(np.hstack([cv2.imread(f'/dev/shm/n_{n}.png') for n in 'abc'])); zeig(m.alles,False); zeig(held,True)
p=H.p; p.reset()
for q,s_ in(('r',-1),('l',1)): p.ik('upperarm_'+q,'lowerarm_'+q,(s_*.36,-.14,.95),(0,1,.1)); p.curl(q,(18,24,16),(8,10,10))
p.apply(); H.h.rig.matrix_world=Matrix.Identity(4); bild_('a',(.25,-.95,1.74),(0,0,1.62),50); bild_('b',(.5,-1.7,1.45),(0,0,1.32),50); bild_('c',(-.9,-2.6,1.5),(0,0,.95),42)
R.append(np.hstack([cv2.imread(f'/dev/shm/n_{n}.png') for n in 'abc'])); cv2.imwrite('../out/n1.jpg',np.vstack(R)); print('FERTIG',time.time()-t0); quit_()
