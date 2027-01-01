import sys; from n_figuren import *; import cv2
[bpy.data.objects.remove(o) for o in list(bpy.data.objects)]
sp=MARA; k,aug,S=baue_kopf({**sp,'haaransatz':sp.get('ansatz',ANSATZ),'kappe':sp['kappe']}); h,A=baue_haare(S,sp['stil'],sp['haar'],sp['seed'],name='Mara_Haare'); outline(h,.0015,vg='strich'); outline(k,.0012)
c,a,e,ir,l=GZ_.male(sp,o=.92,brauehoch=.3,hoch=.2,blick=(.010,0),mundart=dict(P=((-.040,.156),(-.020,.1540),(0,.1508),(.020,.1540),(.040,.156)))) if False else __import__('gesicht').male(sp,o=.92,brauehoch=.3,hoch=.2,blick=(.010,0)); bild('GesichtBild',c,a,False); bild('AugenBild',e,ir,False); lochbild('LochBild',l,False)
setup((480,640),4,'#6a5a5a',.5); sun((52,0,-35),3.,'#ffe0b8'); sun((-60,0,-30),2.,'#9fb4dc',name='Kante'); sc=bpy.context.scene; sc.render.film_transparent=False; R=[]
for loc in((-.45,-.85,1.80),(0,-.95,1.78),(-.95,-.15,1.78),(.5,-.8,1.8)): kamera(V(*loc),V(0,.02,1.70),58); sc.render.image_settings.file_format='PNG'; sc.render.filepath='/dev/shm/nk.png'; bpy.ops.render.render(write_still=True); R.append(cv2.imread('/dev/shm/nk.png'))
cv2.imwrite('../out/nk.jpg',np.hstack(R)); print('FERTIG'); quit_()
