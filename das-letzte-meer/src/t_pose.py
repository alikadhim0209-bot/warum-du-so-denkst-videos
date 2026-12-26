"""t_pose.py [gross] : Held in Pose mit neuem Schwert in der Welt"""
from scene import *
import sys; big='gross' in sys.argv; nah='nah' in sys.argv
N_=([a[2:] for a in sys.argv if a.startswith('n=')] or ['1'])[0]; TG='' if N_=='1' else '_'+N_
bpy.ops.wm.open_mainfile(filepath=WD+f'/blend/held2_{N_}.blend')
from held2 import gesichtslicht; from schwert import wasser; from actor import *; from sets import *
for o in list(bpy.data.objects):
    if o.type in ('LIGHT','CAMERA'): bpy.data.objects.remove(o)
s=render_setup((1080,1920) if big else (450,800),8 if big else 4); h=Hero(); h.place((0,0,0.026)); M=stand_power(h); h.p.apply(); t=time.time()
for i in range(26): h.sim((3.2,1.2,0.3))
print('sim',round(time.time()-t,1),flush=True); h.cloth_set(h.cloth_state()); h.wind_hair(0.5,0.6,0.25); h.look(0,0,0.4); h.rune(1.3); u=(h.rig.matrix_world@M).to_3x3().inverted()@V(0,0,1); wasser((u.x,u.z),1.0)
if not nah: dead_world()
amb('#3a3c66',0.40); a0=sun((56,0,-40),2.5,'#ffe0b8',name='Haupt'); gesichtslicht(a0,(64,0,-34),2.6,'#ffe6c8'); sun((-62,0,-28),3.0,'#ffb060',name='Kante')
P=dict(sky='gold',skyp=dict(yaw0=0.0,hspan=1.15,vh=0.60,vspan=1.30),fog=55,fog0=6,sun=dict(dir=(-0.05,1,0.33),col=(0.50,0.78,1.0),rays=0.75),bloom=0.7,parts=[dict(wind=(1.4,0.3,0.25),n=260,col=(0.25,0.6,1.0),size=0.004)],grade=dict(sh=(0.035,0.0,0.01),hi=(-0.02,0.01,0.03)))
if nah:
    Q=dict(bg=(.36,.26,.22),bloom=.35,vig=.0,line=.8); s.render.resolution_x,s.render.resolution_y=(600,600)
    for n,(l,z,f) in dict(hand=((-1.1,-1.5,1.35),(-.50,-.28,1.10),75),hand2=((.35,-1.5,1.0),(-.48,-.28,1.10),75),faust=((.9,-1.6,1.0),(.42,-.15,1.0),70),kopf=((.35,-1.6,1.80),(0,-.05,1.76),85),brust=((.2,-2.4,1.45),(0,0,1.40),70)).items(): cam(l,z,f); frame(f'{WD}/out/p_{n}.jpg',Q,1.0)
elif "brust" in sys.argv: cam((.55,-3.0,1.25),(-.02,0,1.50),66); frame(WD+'/out/brust'+TG+('_g' if big else '')+'.jpg',P,1.0)
else: cam((0.42,-4.1,0.42),(-0.23,0,1.62),36); frame(WD+'/out/pose'+TG+('_g' if big else '')+'.jpg',P,1.0)
quit_()
