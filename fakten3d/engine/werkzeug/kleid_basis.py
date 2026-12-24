"""Grundlage der Schneiderei: Körperdaten, Skinning wie im Shader, Schneiden, Vernetzen, Vorschau."""
import gzip,json,base64,struct,os,numpy as np
HIER=os.path.dirname(os.path.abspath(__file__)); DATEN=os.path.join(HIER,'..','daten'); ARBEIT=os.environ.get('KLEID_ARBEIT','/tmp/claude-0/s/456509403387/scratchpad/kleid')
NT={'Uint8Array':'u1','Int8Array':'i1','Uint16Array':'<u2','Int16Array':'<i2','Uint32Array':'<u4','Float32Array':'<f4'}
def lade(pfad):
    b=gzip.open(pfad).read(); n=struct.unpack('<I',b[:4])[0]; k=json.loads(b[4:4+n]); f={a:np.frombuffer(b,NT[t],l,4+n+o).copy() for a,(t,o,l) in k['felder'].items()}; return k,f
META,K=lade(f'{DATEN}/mensch/koerper.bin.gz')
N=META['punkte']; REST=K['pos'].reshape(-1,3).astype(float); QUADS=K['quads'].reshape(-1,4).astype(int); QG=K['quadGruppe']; GN=META['gruppen']
SI=K['skinIndex'].reshape(-1,4).astype(int); SW=K['skinWeight'].reshape(-1,4)/65535.; KN=[k[0] for k in META['knochen']]; KI={n:i for i,n in enumerate(KN)}; NB=len(KN)
def gelenk(n):
    a,b=META['gelenke'][n]; return REST[a:b+1].mean(0)
def quads(*g): return QUADS[np.isin(QG,[GN.index(x) for x in g])]
def tri(q):
    t=np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]]); return t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2])]
_J=json.load(open(f'{ARBEIT}/koerper.json')); f32=lambda s:np.frombuffer(base64.b64decode(s),'<f4').astype(float)
class Koerper:
    def __init__(s,g):
        j=_J[g]; s.g=g; s.P=f32(j['P']).reshape(-1,3); s.ur=np.array(j['ur']); s.s=j['s']; s.sohle=j['sohle']; s.pose={n:f32(v).reshape(-1,4,4).transpose(0,2,1) for n,v in j['pose'].items()}
    def u(s,n): return s.ur[KI[n]]
KOERPER={g:Koerper(g) for g in 'mw'}
# Unterkleidung: Brustkorb für Hülle und Stoffauflage geglättet (keine abgezeichneten Einzelheiten)
def _glatt(P):
    P=P.copy(); m=(REST[:,1]>3.2)&(REST[:,1]<4.7)&(abs(REST[:,0])>.25)&(abs(REST[:,0])<1.45)&(REST[:,2]>.3)
    for q in (quads('body'),quads('helper-tights')):
        F=tri(q); u=np.unique(F); mm=np.zeros(N,bool); mm[u]=1; mm&=m; L=laplace(F,N); X=P.copy()
        for i in range(24): X=X+(L@X-X)*(.62 if i%2==0 else -.60)
        for i in range(4): X=X+(L@X-X)*.6
        for i in range(0): pass
        P[mm]=X[mm]
    return P
# ---- Skinning wie figur_skelett.js: 15 % Dual-Quaternion + 85 % linear
def _quat(R):
    from scipy.spatial.transform import Rotation; return Rotation.from_matrix(R).as_quat()   # xyzw
def qdreh(q,v): return v+2*np.cross(q[:,:3],np.cross(q[:,:3],v)+q[:,3:]*v)
def skin(P,si,sw,M):
    R=M[:,:3,:3];t=M[:,:3,3]; l=np.einsum('nk,nkij,nj->ni',sw,R[si],P)+np.einsum('nk,nki->ni',sw,t[si])
    q=_quat(R); d=np.empty((len(q),4)); p=t
    d[:,0]=.5*(p[:,0]*q[:,3]+p[:,1]*q[:,2]-p[:,2]*q[:,1]); d[:,1]=.5*(-p[:,0]*q[:,2]+p[:,1]*q[:,3]+p[:,2]*q[:,0]); d[:,2]=.5*(p[:,0]*q[:,1]-p[:,1]*q[:,0]+p[:,2]*q[:,3]); d[:,3]=-.5*(p[:,0]*q[:,0]+p[:,1]*q[:,1]+p[:,2]*q[:,2])
    r0=q[si[:,0]]; Q=0;D=0
    for c in range(4):
        r=q[si[:,c]]; w=sw[:,c:c+1]*np.where((r*r0).sum(1,keepdims=True)<0,-1,1); Q=Q+r*w; D=D+d[si[:,c]]*w
    n=np.linalg.norm(Q,axis=1,keepdims=True); Q/=n;D/=n
    w=2*(Q[:,3:]*D[:,:3]-D[:,3:]*Q[:,:3]+np.cross(Q[:,:3],D[:,:3])); dq=qdreh(Q,P)+w
    return np.where(sw[:,1:2]>.002,.15*dq+.85*l,dq)
def skin_zurueck(X,si,sw,M,start,runden=12):
    A=np.einsum('nk,nkij->nij',sw,M[si][:,:,:3,:3]); Ai=np.linalg.inv(A); P=start.copy()
    for _ in range(runden): P+=np.einsum('nij,nj->ni',Ai,X-skin(P,si,sw,M))
    return P
def mische_skin(refs,bary,si=SI,sw=SW):
    D=np.zeros((len(refs),NB)); r=np.arange(len(refs))
    for k in range(refs.shape[1]):
        for c in range(4): np.add.at(D,(r,si[refs[:,k],c]),sw[refs[:,k],c]*bary[:,k])
    return D
def vier(D):
    o=np.argsort(-D,1)[:,:4]; w=np.take_along_axis(D,o,1); w/=w.sum(1,keepdims=True); o=np.where(w>0,o,0); return o,w
# ---- Netz-Helfer
def normalen(P,F):
    n=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); o=np.zeros_like(P)
    for c in range(3): np.add.at(o,F[:,c],n)
    return o/np.maximum(np.linalg.norm(o,axis=1,keepdims=True),1e-12)
def kanten(F):
    e=np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1); u,z=np.unique(e,axis=0,return_counts=True); return u,z
def rand(F):
    """gerichtete Randkanten"""
    e=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); s=np.sort(e,1); u,i,z=np.unique(s,axis=0,return_inverse=True,return_counts=True); return e[z[i.ravel()]==1]
def ketten(e):
    nx={a:b for a,b in e}; aus=[]; offen=set(nx); starts=[a for a in nx if a not in set(nx.values())]
    for s in starts+list(nx):
        if s not in offen: continue
        k=[s]; offen.discard(s); v=nx[s]
        while v in offen: k.append(v); offen.discard(v); v=nx[v]
        zu=v==s
        if not zu: k.append(v)
        aus.append((k,zu))
    return aus
def laplace(F,n):
    import scipy.sparse as sp
    e,_=kanten(F); i=np.r_[e[:,0],e[:,1]]; j=np.r_[e[:,1],e[:,0]]; A=sp.csr_matrix((np.ones(len(i)),(i,j)),(n,n)); d=np.asarray(A.sum(1)).ravel(); d[d==0]=1; return sp.diags(1/d)@A
def kompakt(F,*felder):
    b=np.unique(F); neu=np.full(int(F.max())+1,-1); neu[b]=np.arange(len(b)); return (neu[F],b,*[f[b] for f in felder])
def schneide(P,F,f,attr):
    """Netz an f=0 exakt teilen, f>=0 behalten. attr: Feld (n,k), wird mitgemischt."""
    f=f.copy(); e,_=kanten(F); L=np.zeros(len(P)); 
    # nahe Punkte auf die Schnittlinie schieben (keine Splitter)
    a,b=e.T; kreuz=(f[a]*f[b]<0); t=np.where(kreuz,f[a]/np.where(kreuz,f[a]-f[b],1),0); P=P.copy(); attr=attr.copy(); P0=P.copy(); A0=attr.copy(); schon=np.zeros(len(P),bool)
    for (i,j,q) in [(x,y,z) for x,y,z in zip(a[kreuz],b[kreuz],t[kreuz])]:
        if q<.22 and not schon[i]: P[i]=P0[i]*(1-q)+P0[j]*q; attr[i]=A0[i]*(1-q)+A0[j]*q; f[i]=0; schon[i]=1
        elif q>.78 and not schon[j]: P[j]=P0[i]*(1-q)+P0[j]*q; attr[j]=A0[i]*(1-q)+A0[j]*q; f[j]=0; schon[j]=1
    neu={}; NP=[P];NA=[attr]; pl=[];al=[]; n=len(P); aus=[]
    def mitte(i,j):
        k=(i,j) if i<j else (j,i)
        if k not in neu:
            q=f[k[0]]/(f[k[0]]-f[k[1]]); pl.append(P[k[0]]*(1-q)+P[k[1]]*q); al.append(attr[k[0]]*(1-q)+attr[k[1]]*q); neu[k]=n+len(pl)-1
        return neu[k]
    v=f[F]; drin=(v>=0).all(1)&(v>0).any(1); gem=(v>0).any(1)&(v<0).any(1); aus=list(map(tuple,F[drin]))
    for T in F[gem]:
        poly=[]
        for c in range(3):
            i,j=T[c],T[(c+1)%3]
            if f[i]>=0: poly.append(i)
            if f[i]*f[j]<0: poly.append(mitte(i,j))
        for k in range(1,len(poly)-1): aus.append((poly[0],poly[k],poly[k+1]))
    P=np.vstack([P]+([np.array(pl)] if pl else [])); attr=np.vstack([attr]+([np.array(al)] if al else [])); F=np.array(aus); F,b=kompakt(F); return P[b],F,attr[b]
def neu_vernetzen(P,F,h,runden=8,randfest=False):
    import pymeshlab as ml
    m=ml.MeshSet(verbose=False); m.add_mesh(ml.Mesh(P,F)); m.meshing_isotropic_explicit_remeshing(iterations=runden,targetlen=ml.PureValue(h),featuredeg=75,checksurfdist=False,reprojectflag=True)
    m.meshing_remove_duplicate_faces(); m.meshing_repair_non_manifold_edges(); m.meshing_remove_unreferenced_vertices(); q=m.current_mesh(); return q.vertex_matrix(),q.face_matrix().astype(int)
def naechstes(P,F,X):
    """nächster Punkt auf Netz -> (Dreieck, baryzentrisch, Abstand)"""
    import igl
def dichteste(P,F,X):
    import trimesh
    m=trimesh.Trimesh(P,F,process=False); q,d,f=trimesh.proximity.closest_point(m,X); b=trimesh.triangles.points_to_barycentric(P[F[f]],q); b=np.clip(b,0,1); b/=b.sum(1,keepdims=True); return f,b,d
def _runden(P):
    """Brust als glatte Kugelkappe (wie mit Unterwäsche), damit der Stoff weich fällt"""
    P=P.copy(); t=np.unique(quads('helper-tights'))
    for v in (1,-1):
        c=t[(REST[t,0]*v>.3)&(REST[t,0]*v<1.6)&(REST[t,1]>3.2)&(REST[t,1]<4.9)&(REST[t,2]>.5)]; a=P[c[np.argmax(P[c,2]+.25*P[c,0]*v)]]
        for q,h in ((np.unique(quads('body')),0.),(t,.0055)):
            q=q[(REST[q,1]>2.6)&(REST[q,1]<5.4)&(REST[q,2]>.2)&(abs(REST[q,0])<2.)]; d=np.linalg.norm(P[q]-a,axis=1); r=(d>.028)&(d<.072); X=P[q][r]; M=np.c_[2*X,np.ones(len(X))]; z=np.linalg.lstsq(np.vstack([M,.02*np.r_[a-[0,0,.07],0][None]*0+0]),np.r_[(X**2).sum(1),0],rcond=None)[0]; C=z[:3]; R=np.sqrt(z[3]+C@C)
            if not .04<R<.16: print('Brustkugel',R); R=.085; C=a-[0,0,R-.004]
            e=P[q]-C; l=np.linalg.norm(e,axis=1,keepdims=True); w=np.clip((.062-d)/.030,0,1)[:,None]; w=w*w*(3-2*w); P[q]=P[q]*(1-w)+(C+e/l*R)*w
    return P
for _k in KOERPER.values(): _k.Pg=_glatt(_k.P)
KOERPER['w'].Pg=_glatt(_runden(KOERPER['w'].P))
