"""Lebendiges Gesicht im laufenden Bild: Lippen, Blinzeln, Blick, Kiefer des Helden; in F1 spricht das Maul des Ungeheuers.
an(s,name) einmal nach dem Bau, setze(s,name,t,a) je Bild nach H.gesicht; kasten(...) = Bildausschnitt um Kopf und Narben"""
import bpy,numpy as np,math
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view as wcv
import mimik as MI, anime_kopf as AK, narben_an as NA, narben2 as N2
MZ=.1535
def _ez(x): x=min(1,max(0,x)); return x*x*(3-2*x)
def kiefer_bauen():
    """Kopf und Bart: Punkte unter der Mundlinie sinken weich mit"""
    for nm in('Kopf','Bart'):
        o=bpy.data.objects[nm]; n=len(o.data.vertices); r=np.empty(n*3,np.float32); o.data.attributes['rest'].data.foreach_get('vector',r); r=r.reshape(-1,3); L=(r-np.array(AK.NULL))/AK.HOCH; w=np.clip((MZ-.006-L[:,2])/.07,0,1); w=w*w*(3-2*w)*np.clip((.10-L[:,1])/.16,0,1)
        co=np.empty(n*3,np.float32); o.data.vertices.foreach_get('co',co); co=co.reshape(-1,3); d=np.zeros_like(co); d[:,2]=-w*AK.HOCH; d[:,1]=w*AK.HOCH*.22
        if not o.data.shape_keys: o.shape_key_add(name='Basis')
        k=o.shape_key_add(name='Kiefer'); k.slider_max=1; k.data.foreach_set('co',(co+d).ravel()); k.value=0
def an(s,name):
    s.lebt=name!='F1'
    if s.lebt: return kiefer_bauen()
    st=s.G.stelle
    def neu(H,R,jaw,*r,**k): return st(H,R,jaw+19*MI.maul('F1',s.t_)*(1-_ez((s.t_-1.80)/.10)),*r,**k)
    s.G.stelle=neu
def setze(s,name,t,a):
    if not s.lebt: return
    NA.gesicht(s.H.wahl['g'],luecke=False,**MI.werte(name,t,a)); v=MI.kiefer(name,t)
    for nm in('Kopf','Bart'): bpy.data.objects[nm].data.shape_keys.key_blocks['Kiefer'].value=v
def schal_frei(H,C,sc,staerke=1.,r0=.60,seite=1,mass=False):
    """Schalenden, die im Wind vor das Gesicht schlagen, aus Sicht der Kamera weich nach rechts neben den Kopf schieben (nur ueber dem Kinn). -> neue Weltkoordinaten"""
    rig=H.h.rig; kn=rig.matrix_world@rig.pose.bones['head'].matrix@rig.data.bones['head'].matrix_local.inverted(); m=np.array(kn@Vector(np.array([0,-.30,.42])*AK.HOCH+np.array(AK.NULL)))   # Gesichtsmitte in der Welt
    K=np.array(sc.camera.matrix_world); re,ho,zu=K[:3,0],K[:3,1],K[:3,2]; D=np.array(C)-K[:3,3]; tm=-(m-K[:3,3])@zu; tc=-D@zu; f=tm/np.maximum(tc,1e-3)
    x=(D@re*f-(m-K[:3,3])@re)/AK.HOCH; y=(D@ho*f-(m-K[:3,3])@ho)/AK.HOCH                                  # Lage im Bild, in Kopfhoehen um die Gesichtsmitte
    w=_g((tm+.10*AK.HOCH*3-tc)/(.10*AK.HOCH*3))*_g((y+.46)/.20)*(1-_g((np.abs(y)-.62)/.35))*staerke; b=np.sqrt(np.clip(r0**2-(y*.80)**2,.02,None))*.86; t=.10; xs=x*seite; u=np.clip((b-xs)/t,-30,30); dx=np.log1p(np.exp(u))*t*.92*w*(xs>-2.2)
    if mass: x2=x+dx*seite; return int(((np.abs(x2)<.36)&(np.abs(y)<.42)&(tc<tm)).sum()),float(dx.max())
    dx=dx*seite; print('SCHAL',round(float(np.abs(dx).max()),2),int(((np.abs(x)<.35)&(np.abs(y)<.4)&(tc<tm)).sum()),flush=True); return (np.array(C)+(dx*AK.HOCH/f)[:,None]*re).astype(np.float32)
def _g(x): x=np.clip(x,0,1); return x*x*(3-2*x)
_P={}
def narbenpunkte(nr):
    """Punkte des Koerpers, auf denen Narben liegen"""
    if nr in _P: return _P[nr]
    im=[bpy.data.images[q] for q in('NarbenBild','NarbenGlut')]; A=0
    for q in im: w,h=q.size; p=np.empty(w*h*4,np.float32); q.pixels.foreach_get(p); A=np.maximum(A,p.reshape(h,w,4)[...,3])
    o=bpy.data.objects['Koerper']; n=len(o.data.vertices); r=np.empty(n*3,np.float32); o.data.attributes['rest'].data.foreach_get('vector',r); r=r.reshape(-1,3); f=np.empty(n,np.float32); o.data.attributes['narbvorn'].data.foreach_get('value',f)
    u=(r[:,0]-N2.KX0)/(N2.KX1-N2.KX0); v=(r[:,2]-N2.KZ0)/(N2.KZ1-N2.KZ0); g=(u>0)&(u<1)&(v>0)&(v<1)&(f>.05); I=np.where(g)[0]; x=(u[I]*w).astype(int).clip(0,w-1); y=(v[I]*h).astype(int).clip(0,h-1); k=8
    m=np.zeros(len(I),bool)
    for dx in range(-k,k+1,4):
        for dy in range(-k,k+1,4): m|=A[(y+dy).clip(0,h-1),(x+dx).clip(0,w-1)]>.03
    _P[nr]=I[m]; print('NARBENPUNKTE',m.sum(),'von',n,flush=True); return _P[nr]
def kasten(sc,obs,rand,nurpunkte=None,extra=()):
    """Rechteck im Bild (von unten gezaehlt) um die Objekte; nurpunkte = {Name: Punktnummern}"""
    dg=bpy.context.evaluated_depsgraph_get(); P=list(extra)
    for o in obs:
        e=o.evaluated_get(dg); m=e.data; n=len(m.vertices); c=np.empty(n*3,np.float32); m.vertices.foreach_get('co',c); c=c.reshape(-1,3); I=(nurpunkte or {}).get(o.name)
        if I is not None and len(o.data.vertices)==n: c=c[I]
        if len(c): c=c[::max(1,len(c)//1500)]; P.append(c@np.array(e.matrix_world)[:3,:3].T+np.array(e.matrix_world)[:3,3])
    Q=np.array([tuple(wcv(sc,sc.camera,Vector(p))) for p in np.concatenate(P)]); W,H=sc.render.resolution_x,sc.render.resolution_y; vor=Q[:,2]>0
    if not vor.any(): return None
    q=Q[vor]; x0,x1,y0,y1=q[:,0].min()*W-rand,q[:,0].max()*W+rand,q[:,1].min()*H-rand,q[:,1].max()*H+rand
    if (~vor).any() and vor.mean()>.02: x0,x1,y0,y1=0,W,0,H           # Teile hinter der Kamera: lieber alles
    x0,y0=max(0,int(x0)),max(0,int(y0)); x1,y1=min(W,int(x1)+1),min(H,int(y1)+1); return (x0,x1,y0,y1) if x1-x0>4 and y1-y0>4 else None
