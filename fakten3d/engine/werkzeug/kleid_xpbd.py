"""Eigene Stoffsimulation (XPBD, numba): Kantenlängen, Biegung, Körper- und Selbstkollision, Heftpunkte."""
import numpy as np, numba as nb, time
from kleid_basis import *
from scipy.spatial import cKDTree
@nb.njit(cache=True,fastmath=True)
def _schritt(x,v,w,xz,pinw,ed,L0,al,cp,dt,sub,g,damp,nbr,B0,B1,BN0,BN1,dick,mu,sp,sd,luft):
    n=len(x);h=dt/sub;p=np.empty_like(x)
    for s in range(sub):
        f0=s/sub;f1=(s+1)/sub
        for i in range(n):
            p[i]=x[i]
            if w[i]==0: continue
            v[i,1]-=g*h
            for c in range(3): v[i,c]*=damp; x[i,c]+=v[i,c]*h
        for e in range(len(ed)):
            i=ed[e,0];j=ed[e,1];a=x[i,0]-x[j,0];b=x[i,1]-x[j,1];c=x[i,2]-x[j,2];l=np.sqrt(a*a+b*b+c*c)+1e-12;C=l-L0[e]
            if cp[e]==2 and C>0: continue
            if cp[e]==1 and C<0: C*=.35
            W=w[i]+w[j]
            if W==0: continue
            k=-C/(W+al[e]/(h*h))/l
            x[i,0]+=w[i]*k*a;x[i,1]+=w[i]*k*b;x[i,2]+=w[i]*k*c;x[j,0]-=w[j]*k*a;x[j,1]-=w[j]*k*b;x[j,2]-=w[j]*k*c
        for i in range(n):
            if pinw[i]>0:
                q=pinw[i]
                for c in range(3): x[i,c]+=(xz[0,i,c]*(1-f1)+xz[1,i,c]*f1-x[i,c])*q
        for e in range(len(sp)):
            i=sp[e,0];j=sp[e,1];a=x[i,0]-x[j,0];b=x[i,1]-x[j,1];c=x[i,2]-x[j,2];l=np.sqrt(a*a+b*b+c*c)+1e-12
            if l<sd:
                k=(sd-l)/l*.5; W=w[i]+w[j]
                if W==0: continue
                x[i,0]+=k*a*w[i]/W*2*.5;x[i,1]+=k*b*w[i]/W;x[i,2]+=k*c*w[i]/W;x[j,0]-=k*a*w[j]/W;x[j,1]-=k*b*w[j]/W;x[j,2]-=k*c*w[j]/W
        for i in range(n):
            if w[i]==0 or nbr[i,0]<0: continue
            sw=0.;d=0.;nx=ny=nz=0.;ux=uy=uz=0.
            for k in range(nbr.shape[1]):
                q=nbr[i,k]
                bx=B0[q,0]*(1-f1)+B1[q,0]*f1;by=B0[q,1]*(1-f1)+B1[q,1]*f1;bz=B0[q,2]*(1-f1)+B1[q,2]*f1
                mx=BN0[q,0]*(1-f1)+BN1[q,0]*f1;my=BN0[q,1]*(1-f1)+BN1[q,1]*f1;mz=BN0[q,2]*(1-f1)+BN1[q,2]*f1
                a=x[i,0]-bx;b=x[i,1]-by;c=x[i,2]-bz;r=a*a+b*b+c*c;W=1/(r*r+1e-10);sw+=W;d+=W*(a*mx+b*my+c*mz);nx+=W*mx;ny+=W*my;nz+=W*mz
                ux+=W*(B1[q,0]-B0[q,0]);uy+=W*(B1[q,1]-B0[q,1]);uz+=W*(B1[q,2]-B0[q,2])
            d/=sw;l=np.sqrt(nx*nx+ny*ny+nz*nz)+1e-12;nx/=l;ny/=l;nz/=l
            t=dick[i]
            if d<t and d>-.05:
                k=t-d;x[i,0]+=nx*k;x[i,1]+=ny*k;x[i,2]+=nz*k
                # Reibung gegen die Körperbewegung
                a=x[i,0]-p[i,0]-ux/sw/sub;b=x[i,1]-p[i,1]-uy/sw/sub;c=x[i,2]-p[i,2]-uz/sw/sub;q=a*nx+b*ny+c*nz;a-=q*nx;b-=q*ny;c-=q*nz;l=np.sqrt(a*a+b*b+c*c)+1e-12;f=min(1.,mu*k/l);x[i,0]-=a*f;x[i,1]-=b*f;x[i,2]-=c*f
        for i in range(n):
            m=0.
            for c in range(3): v[i,c]=(x[i,c]-p[i,c])/h; m+=v[i,c]**2
            m=np.sqrt(m)
            if m>luft:
                for c in range(3): v[i,c]*=luft/m
    return x,v
def nachbar_paare(F):
    """gegenüberliegende Ecken je Innenkante"""
    e=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); o=np.concatenate([F[:,2],F[:,0],F[:,1]]); s=np.sort(e,1); k=s[:,0]*(F.max()+1)+s[:,1]; i=np.argsort(k,kind='stable'); k=k[i];o=o[i]; g=np.flatnonzero(k[1:]==k[:-1]); return np.stack([o[g],o[g+1]],1)
def haut_punkte(k,pose=None,zw=8,ohne=()):
    """Körperfolge als dichte Punkte mit Normalen: Ruhe -> pose"""
    from scipy.spatial.transform import Rotation,Slerp
    F=tri(quads('body')); y=REST[:,1]; F=F[(y[F].min(1)<7.0)&(abs(REST[F][:,:,0]).max(1)<4.6)]; F,b=kompakt(F); A=k.pose['ruhe']; aus=[]
    for i in range(zw+1 if pose else 1):
        if pose:
            B=k.pose[pose]; t=i/zw; M=np.tile(np.eye(4),(NB,1,1)); ur=k.ur
            for j in range(NB):
                R=Slerp([0,1],Rotation.from_matrix([A[j,:3,:3],B[j,:3,:3]]))(t).as_matrix(); g=(A[j,:3,:3]@ur[j]+A[j,:3,3])*(1-t)+(B[j,:3,:3]@ur[j]+B[j,:3,3])*t; M[j,:3,:3]=R; M[j,:3,3]=g-R@ur[j]
            P=skin(k.Pg[b],SI[b],SW[b],M)
        else: M=A; P=k.Pg[b]
        n=normalen(P,F); c=P[F].mean(1); fn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); fn/=np.linalg.norm(fn,axis=1,keepdims=True)+1e-12; aus.append((np.vstack([P,c]),np.vstack([n,fn]),P,M))
    return aus,F
def simuliere(P,F,koerper,L=None,wachs=0.,dehn=2e-7,bieg=2e-5,bieg_nur_druck=False,pin=None,zeit=(.8,1.4),dt=1/60,sub=14,reib=.5,abstand=.003,selbst=.0,g=9.81,daempf=.35,masse=None,rand_fest=None,schicht=None,saat=1,leise=False,kraft=None):
    """L: Ruhelängen-Punkte (Form, an der die Stofflängen gemessen werden) oder None=P. wachs: Zahl je Kante/skalar. pin=(gewicht je Punkt, [Zielpunkte je Zwischenpose]). schicht: [(Punkte,Normalen) je Zwischenpose] zusätzlicher Kollisionskörper."""
    t0=time.time(); L=P if L is None else L; e,_=kanten(F); l=np.linalg.norm(L[e[:,0]]-L[e[:,1]],axis=1)*(1+(wachs if np.ndim(wachs) else wachs)); b=nachbar_paare(F); lb=np.linalg.norm(L[b[:,0]]-L[b[:,1]],axis=1)*(1+(np.mean(wachs)))
    ed=np.vstack([e,b]); L0=np.r_[l,lb]; al=np.r_[np.full(len(e),dehn),np.broadcast_to(bieg,len(b))].astype(float); cp=np.r_[np.zeros(len(e),int),np.full(len(b),2 if bieg_nur_druck else 0)]
    r=np.random.default_rng(saat).permutation(len(ed)); ed=ed[r].astype(np.int32);L0=L0[r];al=al[r];cp=cp[r].astype(np.int32)
    x=P.copy();v=np.zeros_like(x);w=np.ones(len(x)); 
    n1=max(1,int(zeit[0]/dt)) if len(koerper)>1 else 0;n2=int(zeit[1]/dt);z=len(koerper)-1; pinw=np.zeros(len(x)) if pin is None else pin[0].astype(float)
    dick=np.broadcast_to(abstand,len(x)).astype(float); dämpf=np.exp(-daempf*dt/sub*6)
    if selbst:
        A=laplace(F,len(P)); 
    def bei(L,t):
        q=t*z; i=min(int(q),z-1) if z else 0; f=q-i
        return (L[i]*(1-f)+L[i+1]*f) if z else L[0]
    KP=[k[0] for k in koerper];KNo=[k[1] for k in koerper]
    if schicht: KP=[np.vstack([a,s[0]]) for a,s in zip(KP,schicht)];KNo=[np.vstack([a,s[1]]) for a,s in zip(KNo,schicht)]
    PZ=pin[1] if pin is not None else [x]*(z+1)
    sp=np.zeros((0,2),np.int32); st=lambda u:u*u*(3-2*u)
    for f in range(n1+n2):
        t0_=st(min(1,f/n1)) if n1 else 0;t1=st(min(1,(f+1)/n1)) if n1 else 0; B0,B1=bei(KP,t0_),bei(KP,t1); N0,N1=bei(KNo,t0_),bei(KNo,t1)
        d,nbr=cKDTree(B1).query(x,6,distance_upper_bound=.12,workers=4); nbr=np.where(np.isfinite(d).all(1)[:,None],nbr,-1).astype(np.int64)
        if selbst and f%2==0:
            q=cKDTree(x).query_pairs(selbst*1.6,output_type='ndarray'); r0=np.linalg.norm(L[q[:,0]]-L[q[:,1]],axis=1); sp=q[r0>selbst*2.2].astype(np.int32)
        da=dämpf if f<n1+n2-25 else dämpf*.97
        x,v=_schritt(x,v,w,np.stack([bei(PZ,t0_),bei(PZ,t1)]),pinw,ed,L0,al,cp,dt,sub,g,da,nbr,B0,B1,N0,N1,dick,reib,sp,selbst or 0.,2.5)
    if not np.isfinite(x).all(): raise RuntimeError('explodiert')
    if not leise: print('   sim',len(P),'Pkt',f'{time.time()-t0:.1f}s  Restgeschw. {np.linalg.norm(v,axis=1).mean()*1000:.1f} mm/s  Dehnung {np.mean(np.linalg.norm(x[e[:,0]]-x[e[:,1]],axis=1)/l)-1:+.3f}')
    return x
