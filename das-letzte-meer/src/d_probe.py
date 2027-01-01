import sys; from d_figuren import *
import time; t0=time.time(); was=os.environ.get('WAS','lji')
clear() if 0 else [bpy.data.objects.remove(o) for o in list(bpy.data.objects)]
F_={}
if 'l' in was: F_['l']=Mensch('Lehrer',LEHRER,KL_LEHRER,dict(weight=.45,muscle=.45)); print('L',time.time()-t0,flush=True)
if 'j' in was: F_['j']=Mensch('Joss',JOSS,KL_JOSS,dict(weight=.45,muscle=.55)); print('J',time.time()-t0,flush=True)
if 'i' in was: F_['i']=Mensch('Ich',ICH,KL_ICH,dict(muscle=.55,weight=.5),teile='arme',kopf=False); print('I',time.time()-t0,flush=True)
sc=bpy.context.scene; setup((480,720),4,'#4a4a66',.5); sun((52,0,-35),3.,'#ffe0b8'); sun((-60,0,-30),3.,'#9fb4dc',name='Kante')
def bild_(n,loc,ziel,li=50): kamera(V(*loc),V(*ziel),li); sc.render.film_transparent=False; sc.render.image_settings.file_format='PNG'; sc.render.filepath=f'/dev/shm/d_{n}.png'; bpy.ops.render.render(write_still=True)
import cv2; R=[]
for k,f in F_.items():
    p=f.p; p.reset(); S_=f.p.P['upperarm_r']
    for q,s_ in(('r',-1),('l',1)): p.hold(q,(s_*.16,-.42,1.18),(0,0,1),(0,-1,0) if 0 else (-s_,-.2,0),(s_*.6,.3,-1.)) if k!='l' else (p.ik('upperarm_'+q,'lowerarm_'+q,(s_*.36,-.12,.92),(0,1,.1)),p.curl(q,(18,24,16),(8,10,10)))
    f.an(); f.stelle((0,0,0))
    for g in F_.values(): g.zeigen(g is f)
    if k!='i':
        f.gesicht(o=.95,blick=(0,0)); bild_('a',(.25,-.75,1.78),(0,0,1.72),50); f.gesicht(o=.8,mundart=dict(offen=.03,zahn=.4,rund=.7),runter=.3); bild_('b',(-.3,-.62,1.70),(0,0,1.70),50); bild_('c',(.9,-2.6,1.5),(0,0,.95),42)
    else: bild_('a',(0,.10,1.66),(0,-.5,1.15),22); bild_('b',(.5,-.9,1.4),(0,-.38,1.18),50); bild_('c',(-.45,-.75,1.25),(0,-.40,1.18),50)
    R.append(np.hstack([cv2.imread(f'/dev/shm/d_{n}.png') for n in 'abc']))
cv2.imwrite('../out/d1.jpg',np.vstack(R)); print('FERTIG',time.time()-t0); quit_()
