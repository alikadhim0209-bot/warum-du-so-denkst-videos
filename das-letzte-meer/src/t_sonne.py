"""t_flut.py POSE [gross] [hand] : Held mit der Flutsense -> out/flut_<POSE>.jpg"""
from scene import *
import sys; big='gross' in sys.argv; P_=sys.argv[1]
bpy.ops.wm.open_mainfile(filepath=WD+'/blend/held2_81_neu.blend')
from held2 import gesichtslicht; from actor import *; from sets import *; import waffe_held as wh
for o in list(bpy.data.objects):
    if o.type in ('LIGHT','CAMERA'): bpy.data.objects.remove(o)
s=render_setup((1080,1920) if big else (450,800),8 if big else 3); h=Hero(); h.place((0,0,0.026)); D=wh.Sonnenfresser(h,int(([a[2:] for a in sys.argv if a.startswith('w=')] or ['1'])[0])) if P_[0]=='S' else wh.Doppel(h); p=h.p; print('BAU',flush=True)
def stand(yaw=-6,br=0):
    p.reset(); p.loc=V(0.0,0,-.055); p.calc(); p.rot('pelvis',Z,yaw); p.rot('spine_01',X,3+br); p.rot('spine_02',X,-2); p.rot('spine_03',X,-3); p.rot('neck_01',X,3); p.rot('head',X,2); p.rot('head',Z,-yaw*.6)
    p.foot('l',V(.30,-.12,.082),V(.25,-1,0),0,22); p.foot('r',V(-.29,.09,.082),V(-.35,-1,0),0,-26)
def halte(q,o,ax,fi,po,fl):
    ax=V(*ax).normalized(); e=D.setze(q,V(*o),ax,V(*fl)); p.hold(q,V(*o),ax,V(*fi),V(*po),(70,84,52),(24,34,38)); return e
C=((0.42,-4.6,0.42),(0.0,0,1.45),32)
if P_=='A':   # rechte Klinge hoch, linke tief
    stand(); p.rot('clavicle_r',Y,14); p.rot('clavicle_l',Y,-3); a=halte('r',(-.50,-.30,1.62),(-.20,.05,1),(.45,-.90,0),(-1,.2,-.5),(-.15,-1,0)); b=halte('l',(.50,-.34,1.02),(.85,-.20,-.50),(.1,-1,.1),(1,.7,-.1),(.1,-1,0)); C=((0.35,-5.4,0.5),(.12,0,1.42),32)
if P_=='B':   # V: beide hoch
    stand(0); a=halte('r',(-.44,-.36,1.12),(-.26,-.02,1),(.35,-.93,0),(-1,.55,-.35),(-.25,-1,0)); b=halte('l',(.44,-.36,1.12),(.26,-.02,1),(-.35,-.93,0),(1,.55,-.35),(.25,-1,0)); C=((0.25,-5.6,0.45),(0,0,1.42),32)
if P_=='C':   # rechte Klinge auf der Schulter, linke haengt
    stand(); a=halte('r',(-.30,-.36,1.42),(-.35,.95,.62),(.5,-.3,.8),(-1,-.1,-.8),(-1,-.3,.1)); b=halte('l',(.47,-.16,.96),(.62,-.55,-.62),(.1,-.75,-.6),(.8,.8,0),(-.4,-.9,.2))
if P_=='S1':   # beide Schwerter aufrecht, Ring mit Sonne hinter dem Kopf
    stand(0); [halte(q,(s_*.500,-.27,1.27),(-s_*.150,.15,1),(-s_*.45,-.90,.1),(s_*1,.45,-.55),(0,1,-.15)) for q,s_ in (('r',-1),('l',1))]; a,b=[D.teil[q].matrix_world@D.oese for q in 'rl']; D.sonne.location+=V(0,.10,.17); C=((0.30,-5.9,0.50),(0,0,1.86),48)
h.p.apply(); bpy.context.view_layer.update()
for i in range(26 if big else 14): h.sim((3.2,1.2,0.3))
h.cloth_set(h.cloth_state()); h.wind_hair(0.5,0.6,0.25); h.look(0,0,0.4); D.seil(a,b); print('SEIL',flush=True)
dead_world(); amb('#3a3c66',0.40); a0=sun((56,0,-40),2.5,'#ffe0b8',name='Haupt'); gesichtslicht(a0,(64,0,-34),2.6,'#ffe6c8'); sun((-62,0,-28),3.0,'#ffb060',name='Kante')
Pp=dict(sky='gold',skyp=dict(yaw0=0.0,hspan=1.15,vh=0.60,vspan=1.30),fog=55,fog0=6,sun=dict(dir=(-0.05,1,0.33),col=(0.50,0.78,1.0),rays=0.75),bloom=0.7,parts=[dict(wind=(1.4,0.3,0.25),n=260,col=(0.25,0.6,1.0),size=0.004)],grade=dict(sh=(0.035,0.0,0.01),hi=(-0.02,0.01,0.03)))
if 'hand' in sys.argv:
    s.render.resolution_x,s.render.resolution_y=(600,600); Q=dict(bg=(.36,.26,.22),bloom=.35,vig=.0,line=.8)
    for q in 'rl':
        g=h.rig.matrix_world@p.grip(q)[0]
        for n,d in(('v',V(.15,-1.2,.25)),('s',V(-.9 if q=='r' else .9,-.8,.3)),('i',V(.8 if q=='r' else -.8,-.9,-.1))): cam(g+d,g,75); frame(f'{WD}/out/fh_{P_}_{q}{n}.jpg',Q,1.0)
else: cam(*C); frame(f'{WD}/out/pose_{P_}{"_g" if big else ""}.jpg',Pp,1.0)
print('ENDE'); quit_()
