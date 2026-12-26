import sys,time; T0=time.time(); from scene import *; from held2 import *
nr=int(sys.argv[1]); big='gross' in sys.argv; sp=[g for g in figuren.G if g['nr']==nr][0]; clear(); h=baue_held(sp,kleidung='kleid' in sys.argv,schal=False); print('BAU',round(time.time()-T0,1),flush=True); s=render_setup((1080,1080) if big else (540,540),6 if big else 3)
w=s.world or bpy.data.worlds.new('W'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=hexc('#4a4860'); w.node_tree.nodes['Background'].inputs[1].default_value=.42
if 'Mantelschoesse' in bpy.data.objects: bpy.data.objects['Mantelschoesse'].hide_render=True
a0=sun((52,0,-36),2.7,'#fff0dc'); gesichtslicht(a0,(64,0,-30),2.7); sun((-60,0,-32),2.6,'#9fd0ff',name='Kante')
v=[q for q in sys.argv if q.startswith('w=')]; W_=float(v[0][2:]) if v else 14; c=Vector((.0,-.03,1.822)); a=math.radians(W_); cam(c+Vector((math.sin(a)*2.1,-math.cos(a)*2.1,-.06)),c,lens=147)
frame(f'{WD}/out/f{nr}{"g" if big else ""}{"_"+v[0][2:] if v else ""}.jpg',dict(bg=sp.get('bg',(.36,.26,.22)),bloom=.35,vig=.0,line=.8),1.0); print('ENDE',round(time.time()-T0,1)); quit_()
