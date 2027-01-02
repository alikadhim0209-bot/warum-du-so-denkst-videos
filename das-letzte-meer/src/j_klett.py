"""misst, wie weit Arm, Schiene und Schulterstueck nach aussen reichen: mess | pruef (Leib des Kleinen gegen den Helden, Strahl von der Achse)"""
import sys; sys.path.insert(0,'.')
from j_film import *
import j_film as J
from mathutils.bvhtree import BVHTree
s=J.Film(False); print('BEREIT',[o.name for o in bpy.data.objects if o.type=='MESH' and o.name.startswith(('S','P'))][:40],flush=True)
NE=('Armschiene','Schulter','Schulterpanzer','Schulterplatte','Bandagen','KetteArm','Koerper','Riemenzeug','Kopf','Bart','Haare','Hose')
def netze():
    dg=bpy.context.evaluated_depsgraph_get(); B=[]
    for n_ in NE:
        o=bpy.data.objects.get(n_); 
        if o is None: continue
        e=o.evaluated_get(dg); m=e.to_mesh(); n=len(m.vertices); c=np.zeros(n*3); m.vertices.foreach_get('co',c); M=np.array(e.matrix_world); c=c.reshape(-1,3)@M[:3,:3].T+M[:3,3]; B.append((n_,BVHTree.FromPolygons([tuple(q) for q in c],[tuple(p.vertices) for p in m.polygons]))); e.to_mesh_clear()
    return B
def aussen(B,c,w,weit=.5):
    r=(0,'')
    for n_,b in B:
        h=b.ray_cast(c+w*weit,-w,weit)
        if h[0] is not None and weit-h[3]>r[0]: r=(weit-h[3],n_)
    return r
if sys.argv[1]=='mess':
    for t in map(float,sys.argv[2].split(',')):
        s.setze(t); B=netze(); m=s.H; R=m.R; h,e,u,n=m.w('hand_l'),m.w('lowerarm_l'),m.w('upperarm_l'),m.w('neck_01'); print('T',t,'Arm',[round(x,2) for x in (e-h).normalized()],[round(x,2) for x in (u-e).normalized()])
        for na,a,b,fs in(('unter',h,e,(-.3,0,.25,.5,.75,1.)),('ober',e,u,(.2,.4,.6,.8,1.,1.2))):
            ax=(b-a).normalized()
            for nw,w in(('vorn',R@V(.25,-1,.3)),('aussen',R@V(1,-.3,.3)),('hinten',R@V(.25,1,.3))):
                w=(w-ax*w.dot(ax)).normalized(); print(na,nw,' '.join(f'{f}:{aussen(B,a.lerp(b,f),w)[0]*100:.1f}{aussen(B,a.lerp(b,f),w)[1][:5]}' for f in fs),flush=True)
        for q in((.14,0),(.10,0),(.06,.02),(.085,.06),(0,.1),(-.095,.05),(-.16,-.045),(-.15,-.13)):
            c=n+R@V(q[0],q[1],0); r=aussen(B,c-V(0,0,.1),V(0,0,1)); print('schulter',q,f'{(r[0]-.1)*100:.1f}{r[1][:5]}')
else:
    for t in map(float,sys.argv[2].split(',')):
        s.setze(t); B=netze(); m=s.H; P=s.LEIB; g=float(GR(t)[0]); R=np.interp(np.linspace(0,1,len(P)),(0,.1,.3,.55,.8,1),(.20,.25,.28,.2,.1,.02))*g*.95; A=[m.w('hand_l'),m.w('lowerarm_l'),m.w('upperarm_l'),m.w('neck_01'),m.w('upperarm_r')]; aus=[]
        A=[A[0]+(A[0]-A[1]).normalized()*.1]+A
        for i in range(0,len(P),3):
            p=V(*P[i]); best=None
            for a,b in zip(A[:-1],A[1:]):
                f=max(0,min(1,(p-a).dot(b-a)/(b-a).length_squared)); c=a.lerp(b,f); d=(p-c).length
                if best is None or d<best[0]: best=(d,c)
            if best[0]>.35: continue
            w=(p-best[1]).normalized(); r=aussen(B,best[1],w,.4); aus.append(f'{i}:{(best[0]-r[0]-R[i])*100:.1f}{r[1][:4]}')
        print(f'KL {t:.1f}',' '.join(aus),flush=True)
os._exit(0)
