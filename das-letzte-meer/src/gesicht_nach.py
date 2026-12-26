"""Lebendiges Gesicht nachtraeglich rendern: nur der Ausschnitt um den Kopf (Held) oder das Maul (Monster in F1).
gesicht_nach.py F2 k n          alle Bilder (i%n==k), fehlende
gesicht_nach.py F2 test 5,12    nach exr_k/mt"""
import sys,os,json,time
NM=sys.argv[1]; MODE=sys.argv[2]; REST=sys.argv[3] if len(sys.argv)>3 else ''; sys.argv=['x','plan_']
exec(open('kampf_film.py').read().split("if __name__=='__main__':")[0])
import mimik as MI, anime_kopf as AK, narben_an as NA
from bpy_extras.object_utils import world_to_camera_view as wcv
MZ=.1535; WAHL=dict(g=0)
def kiefer_bauen():
    """Kopf und Bart: Punkte unter der Mundlinie sinken weich mit"""
    for nm in('Kopf','Bart'):
        o=bpy.data.objects[nm]; n=len(o.data.vertices); r=np.empty(n*3,np.float32); o.data.attributes['rest'].data.foreach_get('vector',r); r=r.reshape(-1,3); L=(r-np.array(AK.NULL))/AK.HOCH; w=np.clip((MZ-.006-L[:,2])/.07,0,1); w=w*w*(3-2*w)*np.clip((.10-L[:,1])/.16,0,1)
        if nm=='Bart': w=np.maximum(w,0)
        co=np.empty(n*3,np.float32); o.data.vertices.foreach_get('co',co); co=co.reshape(-1,3); d=np.zeros_like(co); d[:,2]=-w*AK.HOCH; d[:,1]=w*AK.HOCH*.22
        if not o.data.shape_keys: o.shape_key_add(name='Basis')
        k=o.shape_key_add(name='Kiefer'); k.slider_max=1; k.data.foreach_set('co',(co+d).ravel()); k.value=0
def lebendig(shot,t,a):
    NA.gesicht(WAHL['g'],luecke=False,**MI.werte(shot,t,a)); v=MI.kiefer(shot,t)
    for nm in('Kopf','Bart'): bpy.data.objects[nm].data.shape_keys.key_blocks['Kiefer'].value=v
def kasten(obs,sc,rand):
    dg=bpy.context.evaluated_depsgraph_get(); P=[]
    for o in obs:
        e=o.evaluated_get(dg); m=e.data; n=len(m.vertices); c=np.empty(n*3,np.float32); m.vertices.foreach_get('co',c); c=c.reshape(-1,3)[::max(1,n//800)]; P.append(c@np.array(e.matrix_world)[:3,:3].T+np.array(e.matrix_world)[:3,3])
    Q=np.array([tuple(wcv(sc,sc.camera,Vector(p))) for p in np.concatenate(P)]); W,H=sc.render.resolution_x,sc.render.resolution_y
    if Q[:,2].max()<0: return None
    x0,x1,y0,y1=Q[:,0].min()*W-rand,Q[:,0].max()*W+rand,Q[:,1].min()*H-rand,Q[:,1].max()*H+rand; x0,y0=max(0,int(x0)),max(0,int(y0)); x1,y1=min(W,int(x1)+1),min(H,int(y1)+1); return (x0,x1,y0,y1) if x1-x0>4 and y1-y0>4 else None
def lauf(name,idx,out):
    s=ALL[name](); s.start(); sc=render_setup(RES,SMP); sc.eevee.shadow_step_count=2; C=dict(np.load(f'{EX}/{name}_stoff.npz')); held=name!='F1'; os.makedirs(out,exist_ok=True)
    WAHL.update(s.H.wahl)
    if held: kiefer_bauen()
    else:   # Maul des Ungeheuers spricht
        st=s.G.stelle
        def neu(H,R,jaw,*r,**k): return st(H,R,jaw+19*MI.maul('F1',s.t_)*(1-th(s.t_,1.80,1.90)),*r,**k)
        s.G.stelle=neu
    print('BAU',name,flush=True)
    for i in idx:
        dst=f'{out}/{name}_{i:04d}'
        if os.path.exists(dst+'.json'): continue
        t=i/FPS; s.t_=t; t0=time.time(); s.kam(t); a=s.held(t); p=np.array(a['pos']); j=min(i,len(C['_seil'])-1); s.H.h.cloth_set({k:v[j]+p for k,v in C.items() if k!='_seil'}); s.H.seil_zeigen(C['_seil'][j]+p); s.H.gesicht(a,t); s.fx(t)
        if held: lebendig(name,t,a)
        bpy.context.view_layer.update(); obs=[bpy.data.objects[n] for n in('Kopf','Bart')] if held else [o for o in [s.G.jaw]+list(s.G.jaw.children_recursive) if o.type=='MESH']
        k=kasten(obs,sc,10 if held else 46); W,H=RES
        if k is None: json.dump(dict(leer=True),open(dst+'.json','w')); continue
        r=sc.render; r.use_border=True; r.use_crop_to_border=False; r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=k[0]/W,k[1]/W,k[2]/H,k[3]/H; t1=time.time(); r.filepath=dst+'.exr'; bpy.ops.render.render(write_still=True); json.dump(dict(x0=k[0],x1=k[1],y0=H-k[3],y1=H-k[2]),open(dst+'.json','w')); print(f'N {name} {i} {time.time()-t0:.1f}s bau {t1-t0:.1f} {k}',flush=True)
if __name__=='__main__':
    N=ALL[NM]().nr()
    if MODE=='test': lauf(NM,[int(x) for x in REST.split(',')],EX+'/mt')
    else:
        I=[i for i in range(N) if i%int(REST)==int(MODE) and not os.path.exists(f'{EX}/m/{NM}_{i:04d}.json')]
        if I: lauf(NM,I[:30],EX+'/m')
    quit_()
