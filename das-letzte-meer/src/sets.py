from world import *
import post
def dead_world(wreck=True,ribs=False,nr=110,seed=5,clear_r=3.0,bones=(0,16,0),wloc=(9,46,0.6),wrot=(24,-5,28)):
    ground(sand_mat()); rk=toon('Fels','#4b4a55','#23243a','#0f1020',brush=0.25,brush_scale=2,rim=0.4,line_id=0.12); rocks(rk,nr,seed,clear_r,75,keep=lambda x,y: not(abs(x)<1.2 and -12<y<14))
    if wreck: o=ship(True); outline(o,0.02); o.rotation_euler=[math.radians(a) for a in wrot]; o.location=wloc
    if ribs: o=skeleton(toon('Knochen','#b9b1a4','#6a6474','#35324a',brush=0.2,brush_scale=1.5,rim=0.5)); outline(o,0.016); o.location=bones
def amb(col='#2a3550',e=0.5):
    w=bpy.context.scene.world; w.use_nodes=True; b=w.node_tree.nodes['Background']; b.inputs[0].default_value=hexc(col); b.inputs[1].default_value=e
