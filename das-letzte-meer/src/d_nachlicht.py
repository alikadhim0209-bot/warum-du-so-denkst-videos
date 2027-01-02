# d_nachlicht.py K N : rechnet verdaechtige Bilder (nachlicht.json) je zweimal direkt nach ihrem Nachbarbild, Ergebnis in exr_p/a und exr_p/b
import sys; K_,N_=int(sys.argv[1]),int(sys.argv[2]); sys.argv=['x']
from d_film import *
import schattig,shutil
P=WD+'/exr_p'; [os.makedirs(P+'/'+q,exist_ok=True) for q in 'ab']; L=sorted(json.load(open(WD+'/nachlicht.json'))); k=-(-len(L)//N_); L=[n for n in L[K_*k:(K_+1)*k] if not os.path.exists(f'{P}/b/{n:04d}.json')]
if not L: print('NICHTS MEHR'); quit_()
s=Film(); dop=schattig.Doppel(ausser=('DTuch','DSchnur')); sc=render_setup(RES,SMP); sc.eevee.shadow_step_count=2; sc.eevee.shadow_pool_size='256'; sc.world.use_nodes=True; bg=sc.world.node_tree.nodes['Background']; bg.inputs[0].default_value=hexc('#3a4470'); bg.inputs[1].default_value=.40
def r(i,ziel):
    s.setze(i/FPS); dop.folgen(); bpy.context.view_layer.update(); sc.render.filepath=ziel; bpy.ops.render.render(write_still=True)
muell=f'/dev/shm/probe_{os.getpid()}.exr'; r(max(0,L[0]-1),muell)
for n in L:
    r(n-1 if n else 1,muell)
    for q in 'ab':
        r(n,f'{P}/{q}/{n:04d}.exr'); (R,f),cp=cam_info(sc.camera,sc); json.dump(dict(R=R.tolist(),f=f/RES[1],p=cp.tolist(),t=n/FPS,tau=n/FPS,i=n,held=[0,0,-50]),open(f'{P}/{q}/{n:04d}.json','w'))
    print('N',n,flush=True)
    if int(open('/proc/self/statm').read().split()[1])*4096>5.5e9: break
os.path.exists(muell) and os.remove(muell); quit_()
