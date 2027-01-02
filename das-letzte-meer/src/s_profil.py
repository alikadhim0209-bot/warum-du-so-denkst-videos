from s_film import *
import schattig
s=Film(); s.setze(3.4); s.dop=schattig.Doppel(ausser=('SGeist','SWolke','SSand')); sc=render_setup((540,960),2); sc.eevee.shadow_step_count=2; sc.eevee.shadow_pool_size='512'
dg=bpy.context.evaluated_depsgraph_get(); from collections import Counter; C=Counter(); N=Counter()
for o in bpy.data.objects:
    if o.type=='MESH' and not o.hide_render:
        n=len(o.evaluated_get(dg).data.polygons); k=''.join(c for c in o.name.split('.')[0] if not c.isdigit()); C[k]+=n; N[k]+=1
print('PROFIL Flaechen',sum(C.values()),[(k,v,N[k]) for k,v in C.most_common(22)],flush=True)
T=[3.4]
def mess(name):
    T[0]+=1/30; t00=time.time(); s.setze(T[0]); s.dop.folgen(); t2=time.time(); bpy.context.view_layer.update(); t0=time.time(); sc.render.filepath='/dev/shm/pr.exr'; c0=time.process_time(); bpy.ops.render.render(write_still=True); t1=time.time()-t0; sp=int(open("/proc/self/statm").read().split()[1])*4096/1e9; print(f'PROFIL {name}: setze {t2-t00:.1f} update {t0-t2:.1f} bild {t1:.1f}s cpu {time.process_time()-c0:.1f} speicher {sp:.1f}',flush=True)
mess('warm'); T[0]-=1/30; mess('nochmal gleich')
def weg(*pre): [setattr(o,'hide_render',True) for o in bpy.data.objects if o.type=='MESH' and any(q in o.name for q in pre)]
import sys
if sys.argv[1:]==['a']:
    T[0]-=1/30; weg('Koerper'); mess('ohne Koerper Held'); T[0]-=1/30; weg('Kopf'); mess('ohne Koepfe'); T[0]-=1/30; weg('Haar','Bart'); mess('ohne Haare')
else:
    T[0]-=1/30; weg('SBoden'); mess('ohne Boden'); T[0]-=1/30; weg('Lia_','Richter_','Baecker_'); mess('ohne drei Figuren')
    T[0]-=1/30; weg(''); mess('ganz leer')
quit_()
