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
    T[0]+=1/30; s.setze(T[0]); s.dop.folgen(); sc.render.filepath='/dev/shm/pr.exr'; t0=time.time(); bpy.ops.render.render(write_still=True); t1=time.time()-t0; sp=int(open("/proc/self/statm").read().split()[1])*4096/1e9; print(f'PROFIL {name}: {t1:.1f}s speicher {sp:.1f}',flush=True)
mess('warm'); mess('alles'); mess('alles2')
def aus(pre,w=True): [setattr(o,'hide_render',w) for o in bpy.data.objects if o.name.startswith(pre) or o.name.startswith(tuple('Schatten_'+p for p in (pre if isinstance(pre,tuple) else (pre,))))]
L=bpy.data.objects
for n in('SonneWelt','SonneFig','SonneGesicht'): L[n].data.use_shadow=False; mess('ohne Schatten '+n)
for n in('SonneWelt','SonneFig','SonneGesicht'): L[n].data.use_shadow=True
aus('SLeut'); mess('ohne Leute'); aus(('SHuett','SStand','SDach','SBrote','SGlaes','SBrunn','SFass','SKiste','SMehl','SFels')); mess('ohne Dinge'); aus('SRippen'); mess('ohne Rippen'); aus('SKette'); mess('ohne Kette')
sc.render.resolution_x,sc.render.resolution_y=1080,1920; mess('gross ohne alles'); 
quit_()
