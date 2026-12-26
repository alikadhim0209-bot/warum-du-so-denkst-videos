"""t_narben.py ges|kor 1,2,3 [fein] : Narben am Helden zeigen -> out/ng<nr>.jpg / out/nk<nr>.jpg"""
import sys; ART=sys.argv[1]; NR=[int(x) for x in sys.argv[2].split(',')]; FEIN='fein' in sys.argv; sys.argv=['x']
from kampf_lib import *
import narben2 as N, narben_an as NA, time
from held2 import gesichtslicht
vor=set(o.name for o in bpy.data.objects); H=Held(); basis={'Armschiene','Auge_l','Auge_r','Bandagen','Bart','Haare','Hose','KetteArm','Koerper','Kopf','Mantel','Mantelschoesse','Ohren','Riemenzeug','Schal','Schalenden','Schulterpanzer','Stiefel'}
a=dict(RUHE,**UNTEN); a.update(yaw=0.,byaw=-5. if ART=='kor' else 0.,drop=.0,lean=0.,glow=0.,schlitz=.05); H.stelle(a); H.gesicht(a,.3,.3,.1)
for o in bpy.data.objects:
    if o.type=='MESH' and o.name not in basis: o.hide_render=True
if ART=='ges':
    for n in('Schal','Schalenden','Riemenzeug','Schulterpanzer'): bpy.data.objects[n].hide_render=True
bpy.data.objects['Schalenden'].hide_render=True
RES_=((900,900) if ART=='ges' else (900,1000)) if FEIN else ((450,450) if ART=='ges' else (450,500)); s=render_setup((900,1000) if NR==[99] else RES_,4 if FEIN else 2)
w=s.world or bpy.data.worlds.new('W'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=hexc('#4a4860'); w.node_tree.nodes['Background'].inputs[1].default_value=.46
a0=sun((52,0,-36),2.7,'#fff0dc'); gesichtslicht(a0,(64,0,-30),2.7); sun((-60,0,-32),2.6,'#9fd0ff',name='Kante')
kopf=H.h.rig.matrix_world@H.h.rig.pose.bones['head'].matrix@H.h.rig.data.bones['head'].matrix_local.inverted()
for nr in NR:
    if FEIN and os.path.exists(f"{WD}/out/n{ART[0]}{nr}g.jpg"): continue
    if ART=='ges': NA.gesicht(nr); NA.koerper(0); q=[x for x in N.GES if x[0]==nr]; rechts=nr in(5,12,18,19); W_=(-9 if rechts else 13) if nr not in(2,4,7,10,11,16,20,21,22) else 2; c=kopf@Vector((0,-.05,1.772)); g=math.radians(W_); cam(c+Vector((math.sin(g)*2.1,-math.cos(g)*2.1,-.02)),c,lens=262)
    else: NA.gesicht(0); NA.koerper(nr); c=Vector((-.055,0,1.325)); g=math.radians(-9); cam(c+Vector((math.sin(g)*3.2,-math.cos(g)*3.2,.05)),c,lens=140)
    frame(f'{WD}/out/n{ART[0]}{nr}{"g" if FEIN else ""}.jpg',dict(bg=tuple((int(('2b2140','1f3a4c','4a2430','33402c','4c3420')[nr%5][i:i+2],16)/255)**1. for i in(4,2,0)),bloom=.25,vig=.0,line=.8),1.0)
quit_()
