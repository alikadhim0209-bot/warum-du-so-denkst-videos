import sys; from d_raum import *
import time,cv2; t0=time.time(); [bpy.data.objects.remove(o) for o in list(bpy.data.objects)]
R=raum(); print('RAUM',time.time()-t0,flush=True); T=tuer(); g,b=riegel(); g.location=(RIEGEL['griff'],RIEGEL['y'],RIEGEL['z']); A=aussen(); F=fass(-.86,-2.18); fass_zeichen(F,-.86,-2.18,az=72.)
for o,p in T['stuecke']: o.location=p
print('GEBAUT',time.time()-t0,sum(len(o.data.polygons) for o in bpy.data.objects if o.type=='MESH'),flush=True)
sc=bpy.context.scene; setup((432,768),4,'#3a4470',.42)
def pl(n,loc,f,e,r=.05): li=bpy.data.lights.new(n,'POINT'); li.energy=e; li.color=hexc(f)[:3]; li.shadow_soft_size=r; o=bpy.data.objects.new(n,li); sc.collection.objects.link(o); o.location=loc; return o
pl('Lampe',(-1.1,-.95,.55),'#ffb060',26); pl('Fackel',(.25,-4.6,1.9),'#ff9a48',120); pl('Unten',(.1,-5.1,.28),'#ffa050',60,.03); s=sun((50,-38,20),1.1,'#8fb4ff')
V5=[(((-.35,-.55,1.62)),(0,-2.6,1.42),24),((-.40,-1.2,1.64),(-1.5,-1.22,1.55),24),((0,-1.72,.66),(0,-2.6,.05),24),((0,-1.98,1.62),(0,-2.6,1.52),30),((1.5,1.4,1.7),(-.6,-2.3,.9),18)]
IM=[]
for i,(a,b_,l) in enumerate(V5): kamera(V(*a),V(*b_),l); sc.render.film_transparent=False; sc.render.image_settings.file_format='PNG'; sc.render.filepath=f'/dev/shm/r{i}.png'; t1=time.time(); bpy.ops.render.render(write_still=True); print('BILD',i,time.time()-t1,flush=True); IM.append(cv2.imread(f'/dev/shm/r{i}.png'))
cv2.imwrite('../out/r1.jpg',np.hstack(IM)); print('FERTIG',time.time()-t0); quit_()
