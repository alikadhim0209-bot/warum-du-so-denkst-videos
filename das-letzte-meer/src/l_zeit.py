import l_film as LF, sys,time; from l_film import *
import schattig
s=LF.Film(); s.setze(0.); dop=schatten_doppel(); sc=render_setup((1080,1920),2); sc.eevee.shadow_step_count=2; sc.eevee.shadow_pool_size='512'; sc.render.filepath='/dev/shm/lz'
def R(n):
    bpy.context.view_layer.update(); t0=time.time(); bpy.ops.render.render(write_still=False); print('ZEIT',n,round(time.time()-t0,1),flush=True)
for T in(31.5,2.9):
    s.setze(T); dop.folgen(); R(f'{T} erst'); R(f'{T} alles')
    for n in(('theke','ecke'),('leuchte',),('mond',),('ges',),('fig',)):
        for q in n: s.li[q].data.use_shadow=False
        R(f'{T} ohne {n}')
    for n in('theke','ecke','leuchte','mond','ges','fig'): s.li[n].data.use_shadow=True
    L=[o for o in bpy.data.objects if o.type=='MESH' and o.name.startswith(('LRumpf','LNetz','LDach'))]; [setattr(o,'visible_shadow',False) for o in L]; R(f'{T} Rumpf ohne Schatten {len(L)}'); [setattr(o,'visible_shadow',True) for o in L]
D=sorted([(len(o.data.polygons),o.name,o.visible_shadow) for o in bpy.data.objects if o.type=='MESH' and not o.hide_render],reverse=True)[:40]; print('NETZE',D); quit_()
