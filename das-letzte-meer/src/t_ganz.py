"""t_ganz.py NR : ganzen Helden bauen, speichern, A-Pose von vorn/schraeg/hinten"""
import sys,time,os; TAG=os.environ.get('TAG',''); T0=time.time(); from scene import *; from held2 import *; from schwert import *
nr=int(sys.argv[1]); sp=[g for g in figuren.G if g['nr']==nr][0]; clear(); h=baue_held(sp,kleidung=True,schal='schal' in sys.argv); print('BAU',round(time.time()-T0,1),flush=True)
O=build_schwert()
for o in O:
    if 'rest' not in o.data.attributes: store_rest(o)
sw=join(O,'Ankerklinge'); outline(sw,.0022); sw.location=(1.15,.1,.40); wasser((0,1),1.0)
s=render_setup((430,860),3); w=bpy.data.worlds.new('W2'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=hexc('#4a4860'); w.node_tree.nodes['Background'].inputs[1].default_value=.42
bpy.ops.wm.save_as_mainfile(filepath=f'{WD}/blend/held2_{nr}{TAG}.blend')
a0=sun((52,0,-36),2.7,'#fff0dc'); gesichtslicht(a0,(64,0,-30),2.7); sun((-60,0,-32),2.6,'#9fd0ff',name='Kante')
for i,(a,l) in enumerate(((0,80),(40,80),(180,80))):
    a=math.radians(a); c=Vector((.12,-.05,1.0)); cam(c+Vector((math.sin(a)*5.4,-math.cos(a)*5.4,.1)),c,lens=l); frame(f'{WD}/out/g{i}{TAG}.jpg',dict(bg=(.36,.26,.22),bloom=.35,vig=.0,line=.8),1.0)
print('ENDE',round(time.time()-T0,1)); quit_()
