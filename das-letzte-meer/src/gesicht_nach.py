"""Lebendiges Gesicht nachtraeglich rendern: nur der Ausschnitt um Kopf und Narben (Held) oder das Maul (Monster in F1).
gesicht_nach.py F2 k n          alle Bilder (i%n==k), fehlende
gesicht_nach.py F2 test 5,12    nach exr_k/mt"""
import sys,os,json,time
NM=sys.argv[1]; MODE=sys.argv[2]; REST=sys.argv[3] if len(sys.argv)>3 else ''; sys.argv=['x','plan_']
exec(open('kampf_film.py').read().split("if __name__=='__main__':")[0])
import lebendig as LB
def lauf(name,idx,out):
    s=ALL[name](); s.start(); sc=render_setup(RES,SMP); sc.eevee.shadow_step_count=2; C=dict(np.load(f'{EX}/{name}_stoff.npz')); held=name!='F1'; os.makedirs(out,exist_ok=True)
    LB.an(s,name); NP={'Koerper':LB.narbenpunkte(s.H.wahl['k'])}
    print('BAU',name,flush=True)
    for i in idx:
        dst=f'{out}/{name}_{i:04d}'
        if os.path.exists(dst+'.json'): continue
        t=i/FPS; s.t_=t; t0=time.time(); s.kam(t); a=s.held(t); p=np.array(a['pos']); j=min(i,len(C['_seil'])-1); s.H.h.cloth_set({k:v[j]+p for k,v in C.items() if k!='_seil'}); s.H.seil_zeigen(C['_seil'][j]+p); s.H.gesicht(a,t); s.fx(t)
        LB.setze(s,name,t,a); bpy.context.view_layer.update(); ex=[]
        if name=='F11' and i<17:   # Schal schlaegt im Druckwind vor das Gesicht: weich zur Seite
            alt=C['Schalenden'][j]+p; neu_=LB.schal_frei(s.H,alt,sc,1-LB._g((i-11)/5)); s.H.h.cloth_set({'Schalenden':neu_}); ex=[alt,neu_]; bpy.context.view_layer.update()
        obs=[bpy.data.objects[n] for n in('Kopf','Bart','Koerper')] if held else [o for o in [s.G.jaw]+list(s.G.jaw.children_recursive) if o.type=='MESH']
        k=LB.kasten(sc,obs,10 if held else 46,NP,ex); W,H=RES
        if k is None: json.dump(dict(leer=True),open(dst+'.json','w')); continue
        r=sc.render; r.use_border=True; r.use_crop_to_border=False; r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=k[0]/W,k[1]/W,k[2]/H,k[3]/H; t1=time.time(); r.filepath=dst+'.exr'; bpy.ops.render.render(write_still=True); json.dump(dict(x0=k[0],x1=k[1],y0=H-k[3],y1=H-k[2]),open(dst+'.json','w')); print(f'N {name} {i} {time.time()-t0:.1f}s bau {t1-t0:.1f} {k}',flush=True)
if __name__=='__main__':
    N=ALL[NM]().nr()
    if MODE=='test': lauf(NM,[int(x) for x in REST.split(',')],EX+'/mt')
    else:
        w=json.load(open(WD+'/narben_wahl.json')); neu=lambda i: not os.path.exists(f'{EX}/{NM}_{i:04d}.json') or json.load(open(f'{EX}/{NM}_{i:04d}.json')).get('neu')==w
        I=[i for i in range(N) if i%int(REST)==int(MODE) and not neu(i) and not os.path.exists(f'{EX}/m/{NM}_{i:04d}.json')]
        if I: lauf(NM,I[:30],EX+'/m')
    quit_()
