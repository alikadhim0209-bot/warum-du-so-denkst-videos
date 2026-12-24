"""Schneiderei: aus der CC0-Hilfshülle (helper-tights) entstehen Schnittteile, die in der Stehhaltung mit Stoffsimulation fallen.
Aufruf: python schneider.py [name ...]   (Liste der Schnitte: kleid_schnitte.py)   Ergebnis: daten/kleidung/<name>_<m|w>.bin.gz
Vorher einmal: node werkzeug/kleid_dump.mjs $KLEID_ARBEIT"""
import sys,re,time,numpy as np,scipy.sparse as sp,scipy.sparse.linalg as spl
from kleid_basis import *
from kleid_xpbd import simuliere,haut_punkte
from scipy.spatial import cKDTree
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def bump(x,m,b): return np.exp(-((x-m)/b)**2)
# ------------------------------------------------------------ Felder je Hüllpunkt (Ruhemaße in dm, geschlechtsunabhängig)
def felder():
    nm=np.array(KN); A=np.array([bool(re.match('(oa|ua|ha|zei|mit|rin|kle|dau)',x)) for x in nm]); B=np.array([bool(re.match('(os|us|fu|ze_)',x)) for x in nm]); S=np.array([bool(re.match('s[bg]_',x)) for x in nm])
    wa=(SW*A[SI]).sum(1); wb=(SW*B[SI]).sum(1); ws=(SW*S[SI]).sum(1); ta=np.full(N,-.3); tb=np.full(N,-.3)
    for s,vz in(('l',1),('r',-1)):
        J=lambda n:gelenk(f'{s}-{n}'); t=lambda a,b:((REST-a)@(b-a))/((b-a)@(b-a)); m=REST[:,0]*vz>=0
        a,b=t(J('shoulder'),J('elbow')),t(J('elbow'),J('hand')); v=np.where((b>0)&(a>.75),1+b,np.minimum(1,a)); i=m&(wa>.02); ta[i]=v[i]
        a,b=t(J('upper-leg'),J('knee')),t(J('knee'),J('ankle')); v=np.where((b>0)&(a>.75),1+b,np.minimum(1,a)); i=m&(REST[:,1]<1.6); tb[i]=v[i]
    return np.c_[REST,wa,wb,ta,tb,ws]
FELD=felder(); X_,Y_,Z_,WA,WB,TA,TB,WS=range(8)
import igl
def loop(P,F,n=1):
    """Loop-Unterteilung für beliebig viele Spalten"""
    for _ in range(n):
        S,F=igl.loop_subdivision_matrix(len(P),F.astype(np.int64)) if hasattr(igl,'loop_subdivision_matrix') else _loopS(len(P),F); P=S@P
    return P,F
def _loopS(n,F):
    e=np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1); u,inv,z=np.unique(e,axis=0,return_inverse=True,return_counts=True); inv=inv.ravel(); m=len(u); o=np.concatenate([F[:,2],F[:,0],F[:,1]])
    I=[];J=[];W=[]; innen=z[inv]==2; I+=[n+inv[innen]]; J+=[o[innen]]; W+=[np.full(innen.sum(),1/8)]
    a=np.where(z==2,3/8,1/2); I+=[n+np.arange(m)]*2; J+=[u[:,0],u[:,1]]; W+=[a,a]
    rk=u[z==1]; rn=np.zeros(n,bool); rn[rk.ravel()]=1; val=np.bincount(u.ravel(),minlength=n).astype(float); val[val==0]=1; be=np.where(val==3,3/16,3/(8*val))
    for c in (0,1):
        i,j=u[:,c],u[:,1-c]; g=~rn[i]; I.append(i[g]);J.append(j[g]);W.append(be[i[g]])
        i,j=rk[:,c],rk[:,1-c]; I.append(i);J.append(j);W.append(np.full(len(i),1/8))
    I.append(np.arange(n));J.append(np.arange(n));W.append(np.where(rn,3/4,1-val*be)); S=sp.csr_matrix((np.concatenate(W),(np.concatenate(I),np.concatenate(J))),(n+m,n))
    A,B,C=(n+inv[i*len(F):(i+1)*len(F)] for i in range(3)); return S,np.concatenate([np.c_[F[:,0],A,C],np.c_[F[:,1],B,A],np.c_[F[:,2],C,B],np.c_[A,B,C]])
# ------------------------------------------------------------ Umrisstabelle des Rumpfes (Radius über Winkel und Höhe)
class Rumpf:
    n=64
    def __init__(s,k):
        P=k.P; b=np.unique(tri(quads('helper-tights'))); b=b[(FELD[b,WA]<.35)&(REST[b,1]<5.6)]; q,F=loop(np.c_[P,FELD],tri(quads('helper-tights')),1); g=(q[:,3+WA]<.4)&(q[:,3+Y_]<5.7)
        q=q[g]; s.ys=np.linspace(P[:,1].min()+.02,k.u('hals')[1]+.03,70); s.zc=np.interp(s.ys,*s._mitte(q)); s.R=np.zeros((len(s.ys),s.n))
        for i,y in enumerate(s.ys):
            m=abs(q[:,1]-y)<.022; x=q[m,0];z=q[m,2]-s.zc[i]
            if m.sum()<6: s.R[i]=s.R[i-1]; continue
            th=np.arctan2(x,z);r=np.hypot(x,z)
            # Stützfunktion der konvexen Hülle: glatt und robust, auch über zwei Beinen
            w=np.arange(s.n)/s.n*2*np.pi; h=np.max(np.outer(np.sin(w),x)+np.outer(np.cos(w),z),1)
            # Radius der Hülle in Richtung w
            c=np.cos(w[:,None]-w[None]); s.R[i]=np.min(np.where(c>.2,h[None]/np.maximum(c,.2),9),1)
        from scipy.ndimage import gaussian_filter; s.R=gaussian_filter(s.R,(1.2,1),mode=('nearest','wrap'))
    def _mitte(s,q):
        ys=np.linspace(q[:,1].min(),q[:,1].max(),30); z=[]
        for y in ys:
            m=abs(q[:,1]-y)<.05; z.append((q[m,2].min()+q[m,2].max())/2 if m.any() else np.nan)
        z=np.array(z); g=np.isfinite(z); z=np.interp(ys,ys[g],z[g]); return ys,np.convolve(np.r_[[z[0]]*3,z,[z[-1]]*3],np.ones(7)/7,'valid')
    def radius(s,T,th,y):
        a=(th/(2*np.pi)%1)*s.n; i=np.floor(a).astype(int); f=a-i; yy=np.clip((y-s.ys[0])/(s.ys[1]-s.ys[0]),0,len(s.ys)-1.001); j=np.floor(yy).astype(int); g=yy-j
        e=lambda j:T[j,i%s.n]*(1-f)+T[j,(i+1)%s.n]*f; return e(j)*(1-g)+e(j+1)*g
    def mitte(s,y): return np.interp(y,s.ys,s.zc)
# ------------------------------------------------------------ Nähte: Kanten entlang f=0 einfügen
def naht(P,F,A,f,wo=lambda A,P:np.ones(len(P),bool),nummer=1,marken=None):
    """teilt Kanten an f=0 (nur wo(...)), merkt Nahtkanten. marken: Feld (n,) mit Bits je Punkt -> Rückgabe P,F,A,Nahtkanten (Paare)"""
    n=len(P); g=wo(A,P); f=np.where(g,f,np.where(f==0,1e-9,f)); e,_=kanten(F); a,b=e.T; k=(f[a]*f[b]<0)&g[a]&g[b]; t=f[a]/np.where(k,f[a]-f[b],1); P=P.copy();A=A.copy();P0=P.copy();A0=A.copy(); auf=np.zeros(n,bool)|((f==0)&g); rd=np.zeros(n,bool); rd[np.unique(rand(F))]=1
    for i,j,q in zip(a[k],b[k],t[k]):
        for (u,o,r) in ((i,j,q),(j,i,1-q)):
            if r<.28 and not auf[u] and (not rd[u] or rd[o]): P[u]=P0[u]*(1-r)+P0[o]*r; A[u]=A0[u]*(1-r)+A0[o]*r; f[u]=0; auf[u]=1; break
    neu={};pl=[];al=[]
    def m(i,j):
        x=(min(i,j),max(i,j))
        if x not in neu:
            q=f[x[0]]/(f[x[0]]-f[x[1]]); pl.append(P[x[0]]*(1-q)+P[x[1]]*q); al.append(A[x[0]]*(1-q)+A[x[1]]*q); neu[x]=n+len(pl)-1
        return neu[x]
    aus=[]; kr=lambda i,j:f[i]*f[j]<0 and g[i] and g[j]
    for T in F:
        w=[kr(T[c],T[(c+1)%3]) for c in range(3)]
        if not any(w): aus.append(tuple(T)); continue
        poly=[]; 
        for c in range(3):
            poly.append(T[c]); 
            if w[c]: poly.append(m(T[c],T[(c+1)%3]))
        neuI=[i for i,p in enumerate(poly) if p>=n or f[p]==0]
        L=len(poly)
        if len(neuI)>=2:
            i,j=neuI[0],neuI[-1] if len(neuI)==2 else neuI[1]
            for (s,e_) in ((i,j),(j,i+L)):
                q=[poly[x%L] for x in range(s,e_+1)]
                for c in range(1,len(q)-1): aus.append((q[0],q[c],q[c+1]))
        else:
            i=neuI[0]; q=poly[i:]+poly[:i]
            for c in range(1,L-1): aus.append((q[0],q[c],q[c+1]))
    F=np.array(aus); P=np.vstack([P]+([np.array(pl)] if pl else [])); A=np.vstack([A]+([np.array(al)] if al else [])); auf=np.r_[auf,np.ones(len(pl),bool)]
    e,z=kanten(F); return P,F,A,e[auf[e[:,0]]&auf[e[:,1]]&(z==2)]
def aufschneiden(F,n,K):
    """Ecken entlang Nahtkanten K verdoppeln -> F neu, von (neuer Punkt->alter), Teilnummer je Fläche"""
    ks=set(map(tuple,np.sort(K,1).tolist())); m=len(F); el=np.arange(3*m)
    def w(x):
        while el[x]!=x: el[x]=el[el[x]]; x=el[x]
        return x
    d={}; ft=np.arange(m); 
    def wf(x):
        while ft[x]!=x: ft[x]=ft[ft[x]]; x=ft[x]
        return x
    for f in range(m):
        for c in range(3):
            i,j=F[f,c],F[f,(c+1)%3]; k=(i,j) if i<j else (j,i)
            if k in ks: continue
            if k in d:
                g,h=d[k]; # Ecken gleichen Punkts vereinen
                for x in (c,(c+1)%3):
                    for y in (h,(h+1)%3):
                        if F[f,x]==F[g,y]: el[w(3*f+x)]=w(3*g+y)
                ft[wf(f)]=wf(g)
            else: d[k]=(f,c)
    r=np.array([w(x) for x in range(3*m)]); u,i=np.unique(r,return_inverse=True); t=np.array([wf(x) for x in range(m)]); _,t=np.unique(t,return_inverse=True); return i.reshape(-1,3),F.ravel()[u],t
def arap(P,F,U,runden=40):
    """möglichst längentreue Abwicklung, Start U"""
    n=len(P); a,b,c=P[F[:,0]],P[F[:,1]],P[F[:,2]]; e1=b-a; l1=np.linalg.norm(e1,axis=1); x=e1/np.maximum(l1,1e-9)[:,None]; nn=np.cross(e1,c-a); nn/=np.maximum(np.linalg.norm(nn,axis=1),1e-12)[:,None]; y=np.cross(nn,x)
    L=np.zeros((len(F),3,2)); L[:,1,0]=l1; L[:,2,0]=((c-a)*x).sum(1); L[:,2,1]=((c-a)*y).sum(1)
    K=[]; I=[];J=[];W=[]
    for q in range(3):
        i,j,k=q,(q+1)%3,(q+2)%3; u=L[:,i]-L[:,k]; v=L[:,j]-L[:,k]; co=np.clip((u*v).sum(1)/np.maximum(abs(u[:,0]*v[:,1]-u[:,1]*v[:,0]),1e-9),.02,20); K.append((i,j,co)); I+=[F[:,i],F[:,j],F[:,i],F[:,j]];J+=[F[:,j],F[:,i],F[:,i],F[:,j]];W+=[-co,-co,co,co]
    M=sp.csc_matrix((np.concatenate(W),(np.concatenate(I),np.concatenate(J))),(n,n))+sp.eye(n,format='csc')*1e-7; lu=spl.splu(M); U=U.copy()
    for _ in range(runden):
        S=np.zeros((len(F),2,2))
        for i,j,co in K: S+=np.einsum('f,fi,fj->fij',co,U[F[:,i]]-U[F[:,j]],L[:,i]-L[:,j])
        # nächste Drehung (ohne Spiegelung)
        th=np.arctan2(S[:,1,0]-S[:,0,1],S[:,0,0]+S[:,1,1]); R=np.stack([np.stack([np.cos(th),-np.sin(th)],1),np.stack([np.sin(th),np.cos(th)],1)],1); B=U*1e-7
        for i,j,co in K:
            d=np.einsum('fij,fj->fi',R,L[:,i]-L[:,j])*co[:,None]; np.add.at(B,F[:,i],d); np.add.at(B,F[:,j],-d)
        U=lu.solve(B)
    return U
# ------------------------------------------------------------ Körperbezogene Zwischenwerte (gecacht)
_C={}
def merk(k,f):
    if k not in _C: _C[k]=f()
    return _C[k]
TIGHTS=tri(quads('helper-tights')); ROCKH=tri(quads('helper-skirt'))
def koerper(g): return KOERPER[g]
def rumpf(g): return merk(('r',g),lambda:Rumpf(KOERPER[g]))
def folge(g,pose='stehen'): return merk(('f',g,pose),lambda:haut_punkte(KOERPER[g],pose))
def tights_fein(g):
    def f(): V,F=loop(np.c_[KOERPER[g].Pg,FELD],TIGHTS,1)[:2]; F,i=kompakt(F); return V[i],F
    return merk(('tf',g),f)
def armseite(A,schulter=0.): return abs(A[:,X_])-(1.62+schulter+.32*(5.5-A[:,Y_]))      # >0 = Ärmel (dm)
def hoehe(g):
    """Ruhehöhe (dm) <-> Meter dieser Figur"""
    def f():
        P=KOERPER[g].P; b=np.unique(TIGHTS); b=b[abs(REST[b,0])<2.2]; y=REST[b,1]; o=np.argsort(y); q=np.linspace(-8,6,57); m=np.array([np.median(P[b[abs(y-v)<.2],1]) if (abs(y-v)<.2).any() else np.nan for v in q]); w=np.isfinite(m); return q[w],m[w]
    return merk(('h',g),f)
zu_m=lambda g,y:np.interp(y,*hoehe(g)); zu_dm=lambda g,m:np.interp(m,hoehe(g)[1],hoehe(g)[0])
def naechste(P,F,X,teil=50000):
    import igl
    d,f,c=igl.point_mesh_squared_distance(X,P,F.astype(np.int64)); T=P[F[f]]; import trimesh; b=trimesh.triangles.points_to_barycentric(T,c); b=np.clip(np.nan_to_num(b,nan=1/3),0,1); b/=b.sum(1,keepdims=True); return f,b,np.sqrt(d)
class Stueck:
    """Ein Schnittteil: P (Ruhe/Schnittform), F, A (Felder), refs/bary (Bindung), D (Knochengewichte dicht)"""
    def __init__(s,name,g,h=.0085):
        s.name,s.g,s.k,s.h=name,g,KOERPER[g],h; s.naht=np.zeros((0,2),int); s.rum=rumpf(g); s.auf=[]; s.kap=[]; s.meta={}
    # --- Hüllen
    def huelle(s,behalten,schnitte=(),abst=.004):
        q,F=tights_fein(s.g); P=q[:,:3]+normalen(q[:,:3],F)*abst; A=q[:,3:]; g=behalten(A); F=F[g[F].all(1)]; F,b,P,A=kompakt(F,P,A); s.P,s.F,s.A=P,F,A
        for f in schnitte: s.P,s.F,s.A=schneide(s.P,s.F,f(s.A),s.A)
        return s
    def verlaengern(s,y1,radius,schritt=.02,wo=None):
        """unterer Rand (y0) wird als Rock bis Höhe y1 (m) fortgesetzt; radius(th,y,r0)->r"""
        K=[k for k,z in ketten(rand(s.F))]; K=max(K,key=lambda k:(-s.P[k][:,1].mean(),len(k)) if wo is None else wo(s.P[k])); K=np.array(K); P=s.P; y0=P[K,1].mean(); th=np.arctan2(P[K,0],P[K,2]-s.rum.mitte(P[K,1])); r0=np.hypot(P[K,0],P[K,2]-s.rum.mitte(P[K,1])); n=len(K); zu=(rand(s.F)[:,0]==K[-1]).any() and any(z and k[0]==K[0] for k,z in ketten(rand(s.F)))
        Y=lambda t:P[K,1]*(1-t)+(y1(th) if callable(y1) else y1)*t; m=max(2,int(abs(y0-np.min(y1(th) if callable(y1) else y1))/schritt)); NP=[];NA=[];F=[]; alt=K
        for j in range(1,m+1):
            y=Y(j/m); r=radius(th,y,r0); p=np.c_[np.sin(th)*r,y,np.cos(th)*r+s.rum.mitte(y)]; a=np.zeros((n,A_:=s.A.shape[1])); ydm=zu_dm(s.g,y); a[:,X_]=p[:,0]/s.k.s;a[:,Y_]=ydm;a[:,Z_]=p[:,2]/s.k.s; a[:,TA]=-.3; a[:,TB]=(.49-ydm)/4.18; a[:,WB]=ss(.8,-.5,ydm); neu=len(P)+len(NP)*n+np.arange(n); NP.append(p);NA.append(a)
            for i in range(n if zu else n-1):
                q=(i+1)%n; F+=[(alt[i],neu[i],neu[q]),(alt[i],neu[q],alt[q])]
            alt=neu
        Fz=np.array(F); 
        # Umlaufsinn an vorhandenes Netz angleichen
        e=set(map(tuple,rand(s.F).tolist())); 
        if (Fz[0,0],Fz[1,2]) in e or (K[0],K[1]) in e and Fz[1,0]==K[0] and Fz[1,2]==K[1] and False: Fz=Fz[:,::-1]
        s.P=np.vstack([P]+NP); s.A=np.vstack([s.A]+NA); s.F=np.vstack([s.F,Fz]); s.ext=y0; return s.richten()
    def richten(s):
        import igl; r=igl.bfs_orient(s.F.astype(np.int64)); s.F=np.asarray(r[0] if isinstance(r,tuple) else r).astype(int); n=normalen(s.P,s.F); m=armseite(s.A)<0; c=np.c_[s.P[:,0],0*s.P[:,0],s.P[:,2]-s.rum.mitte(s.P[:,1])]
        if (n*c)[m].sum()<0: s.F=s.F[:,::-1].copy()
        return s
    def vernetzen(s,h=None):
        P0,F0,A0=s.P,s.F,s.A; s.P,s.F=neu_vernetzen(P0,F0,h or s.h); f,b,_=naechste(P0,F0,s.P); s.A=np.einsum('nk,nkj->nj',b,A0[F0[f]]); return s
    # --- Weite
    def weite_rumpf(s,R,von=4.9,bis=3.9,staerke=1.):
        """Rumpfpunkte auf Zielradius R(th,y,r) aufweiten; oberhalb von->bis (dm) einblenden"""
        c=s.rum.mitte(s.P[:,1]); x,z=s.P[:,0],s.P[:,2]-c; r=np.hypot(x,z); th=np.arctan2(x,z); w=ss(von,bis,s.A[:,Y_])*ss(.05,-.25,armseite(s.A))*staerke; rn=r+(np.maximum(r,R(th,s.P[:,1],r))-r)*w; s.P=np.c_[x/r*rn,s.P[:,1],z/r*rn+c]; return s
    def achse(s,art,seite):
        n='l' if seite>0 else 'r'; k=s.k; return [k.u(f'{a}_{n}') for a in (('oa','ua','ha') if art=='arm' else ('os','us','fu'))]
    def rohr(s,art,R,ein=(.05,.45),verschieb=None):
        """Ärmel/Hosenbeine auf Mindestradius R(t) bringen"""
        t=s.A[:,TA if art=='arm' else TB]; drin=(armseite(s.A)>0) if art=='arm' else (t>0)
        for v in (1,-1):
            i=np.flatnonzero(drin&(s.P[:,0]*v>0)); J=s.achse(art,v); u=t[i]; C=np.where((u<1)[:,None],J[0]+(J[1]-J[0])*u[:,None],J[1]+(J[2]-J[1])*(u-1)[:,None])
            if verschieb: C=C+verschieb(u,v)
            ax=np.where((u<1)[:,None],J[1]-J[0],J[2]-J[1]); ax/=np.linalg.norm(ax,axis=1,keepdims=True); d=s.P[i]-C; al=(d*ax).sum(1,keepdims=True)*ax; d=d-al; r=np.linalg.norm(d,axis=1); w=ss(*ein,u); ph=np.arctan2(d[:,2],d[:,0]*v); rz=R(u,ph) if R.__code__.co_argcount>1 else R(u); rn=np.maximum(r,r+(rz-r)*w); s.P[i]=C+al+d/np.maximum(r,1e-6)[:,None]*rn[:,None]
        return s
    def glaetten(s,n=8,l=.5,fest=None):
        L=laplace(s.F,len(s.P)); rn=np.unique(rand(s.F)); e=rand(s.F); R=sp.csr_matrix((np.ones(2*len(e)),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),L.shape); d=np.asarray(R.sum(1)).ravel(); R=sp.diags(1/np.maximum(d,1))@R; m=np.zeros(len(s.P),bool); m[rn]=1
        for _ in range(n):
            Q=np.where(m[:,None],R@s.P,L@s.P); s.P=s.P+(Q-s.P)*l*(1 if fest is None else (1-fest)[:,None])
        return s
    def abstand_sichern(s,mind=.004):
        """nicht in den Körper hinein"""
        P,No=folge(s.g)[0][0][:2]; d,i=cKDTree(P).query(s.P,4); w=1/(d**4+1e-10); w/=w.sum(1,keepdims=True); h=((s.P[:,None]-P[i])*No[i]).sum(2); h=(h*w).sum(1); n=(No[i]*w[:,:,None]).sum(1); n/=np.linalg.norm(n,axis=1,keepdims=True); m=(h<mind)&(d[:,0]<.06); s.P[m]+=n[m]*(mind-h[m])[:,None]; return s
    # --- Nähte
    def naht_bei(s,f,wo=lambda A,P:np.ones(len(P),bool)):
        alt=s.naht; s.P,s.F,s.A,K=naht(s.P,s.F,s.A,f(s.A,s.P),wo)
        # ältere Nahtkanten können geteilt worden sein: über Markierungen neu finden
        if len(alt):
            e,_=kanten(s.F); es=set(map(tuple,e.tolist())); neu=[]; nb={}
            for a,b in e: nb.setdefault(a,set()).add(b); nb.setdefault(b,set()).add(a)
            for a,b in alt:
                k=(min(a,b),max(a,b))
                if k in es: neu.append(k)
                else:
                    g=[x for x in nb[a]&nb[b] if abs(np.linalg.norm(s.P[a]-s.P[x])+np.linalg.norm(s.P[b]-s.P[x])-np.linalg.norm(s.P[a]-s.P[b]))<1e-6]
                    for x in g[:1]: neu+=[(min(a,x),max(a,x)),(min(b,x),max(b,x))]
            K=np.unique(np.vstack([K,np.array(neu)]),axis=0) if neu else K
        s.naht=K; return s
    def band(s,wahl,breite):
        """Naht im festen Abstand zum Rand (Bündchen, Bund, Manschette). Rückgabe: Abstandsfunktion für art_nach"""
        d=randabstand(s.P,s.F,wahl); s.weich_naht(lambda A,P:d(P)-breite,lambda A,P:d(P)<breite*1.7); f=lambda A,P:d(P)<breite; f.d=d; return f
    def weich_naht(s,f,wo=lambda A,P:np.ones(len(P),bool)):
        """sichtbare Naht, die den Zuschnitt (UV) nicht trennt"""
        s.naht_bei(f,wo); s.weich=getattr(s,'weich',[])+[(f,wo)]
    # --- Bindung an die Hülle und Gewichte
    def binden(s,runden=18,rockteil=None,gewicht=None):
        k=s.k; f,b,_=naechste(k.P,TIGHTS,s.P0 if hasattr(s,'P0') else s.P); s.refs=TIGHTS[f]; s.bary=b
        ar=armseite(s.A); 
        # Ärmel nur an Arm, Rumpf nur an Rumpf, Beine seitenrein
        D=mische_skin(s.refs,s.bary)
        if rockteil is not None: m=rockteil(s.A,s.P); f,b,_=naechste(k.P,ROCKH,s.P[m]); s.refs[m]=ROCKH[f]; s.bary[m]=b
        if gewicht is not None: D=gewicht(D,s)
        L=laplace(s.F,len(s.P))
        for _ in range(runden): D=D+(L@D-D)*.5
        s.si,s.sw=vier(D); return s
    def folge_punkte(s,pose='stehen'): return [skin(s.P,s.si,s.sw,q[3]) for q in folge(s.g,pose)[0]]
    # --- Simulation
    def fallen(s,quer=.02,laengs=.03,pin=None,pose='stehen',schicht=None,**kw):
        e,_=kanten(s.F); d=s.P[e[:,1]]-s.P[e[:,0]]; d/=np.linalg.norm(d,axis=1,keepdims=True); M=(s.P[e[:,0]]+s.P[e[:,1]])/2; A=(s.A[e[:,0]]+s.A[e[:,1]])/2; ax=np.tile([0,-1.,0],(len(e),1)); ar=armseite(A)>0; be=(A[:,TB]>0)&~ar&(s.meta.get('art')=='hose')
        for v in (1,-1):
            for (m,art,sp_) in ((ar,'arm',TA),(be,'bein',TB)):
                J=s.achse(art,v); i=m&(M[:,0]*v>0); a=np.where((A[i,sp_]<1)[:,None],J[1]-J[0],J[2]-J[1]); ax[i]=a/np.linalg.norm(a,axis=1,keepdims=True)
        c=(d*ax).sum(1)**2; q=quer(A,M) if callable(quer) else quer; l=laengs(A,M) if callable(laengs) else laengs; w=q*(1-c)+l*c
        pp=None if pin is None else (pin(s.A,s.P),s.folge_punkte(pose)); sch=None
        if schicht is not None: sch=[(lambda P:(P,normalen(P,z.F)))(skin(z.R,z.si,z.sw,q[3])) for z in [schicht] for q in folge(s.g,pose)[0]]
        s.posen=pose; s.S=simuliere(s.P,s.F,folge(s.g,pose)[0],wachs=w,pin=pp,schicht=sch,**kw); M=folge(s.g,pose)[0][-1][3]; s.R=skin_zurueck(s.S,s.si,s.sw,M,s.P); return s
    def rand_ketten(s): return [(np.array(k),z) for k,z in ketten(rand(s.F))]
def randabstand(P,F,wahl,h=5):
    """Funktion P->Abstand (m) zu den Rändern, deren Kette wahl(Punkte) erfüllt"""
    Q=[]
    for k,z in ketten(rand(F)):
        k=np.array(k)
        if not wahl(P[k]): continue
        a=P[k]; b=np.roll(a,-1,0) if z else np.r_[a[1:],a[-1:]]; Q+=[a*(1-t)+b*t for t in np.linspace(0,1,h)[:-1]]
    t=cKDTree(np.vstack(Q)); return lambda X:t.query(X)[0]
def dicke_kante(P,F,uv,dicke=.002,breite=.006,oben=lambda p:True):
    """freies Netz mit sichtbarer Kantendicke: Rand um dicke nach innen (gegen Normale) gezogen"""
    n=normalen(P,F); NP=[P];NU=[uv];NF=[F];z=len(P); L=laplace(F,len(P)); inn=L@P-P
    for k,zu in ketten(rand(F)):
        k=np.array(k)
        if not oben(P[k]): continue
        t=np.roll(P[k],-1,0)-np.roll(P[k],1,0)
        if not zu: t[0]=P[k[1]]-P[k[0]];t[-1]=P[k[-1]]-P[k[-2]]
        t/=np.linalg.norm(t,axis=1,keepdims=True)+1e-12; c=np.cross(n[k],t); c*=np.sign((c*inn[k]).sum(1).mean() or 1); m=len(k); NP+=[P[k]-n[k]*dicke,P[k]+c*breite-n[k]*dicke]; NU+=[uv[k],uv[k]]; j=np.arange(m if zu else m-1); q=(j+1)%m; NF+=[np.c_[k[q],k[j],z+j],np.c_[k[q],z+j,z+q],np.c_[z+q,z+j,z+m+j],np.c_[z+q,z+m+j,z+m+q]]; z+=2*m
    return np.vstack(NP),np.vstack(NF),np.vstack(NU)
def rock_gewichte(s,D,breite=.075,knie=.55,ab=0.,wo=None):
    """Rockartige Teile: Beinanteil nach Höhe, links/rechts weich über x, unterhalb des Knies gemischt"""
    k=s.k; P=s.P; h=k.u('os_l')[1]; kn=k.u('us_l')[1]; y=P[:,1]; wl=ss(h+.045,h-.11,y); sx=ss(-breite,breite,P[:,0]); wu=ss(kn+.09,kn-.16,y)*knie; E=np.zeros_like(D); E[:,KI['huefte']]=1-wl
    for n,q in (('l',sx),('r',1-sx)): E[:,KI['os_'+n]]=wl*q*(1-wu); E[:,KI['us_'+n]]=wl*q*wu
    m=ss(h+.02,h-.06,y)*(armseite(s.A)<0); m=m if wo is None else m*wo(s.A,P); return D*(1-m)[:,None]+E*m[:,None]
class Hals:
    """Halsachse und glatter Halsradius (Winkel 0 = vorn, + = links)"""
    n=48
    def __init__(s,g):
        k=KOERPER[g]; P=k.P; s.a=np.array([0,.965,.262]); s.e=np.cross([1.,0,0],s.a); s.C=k.u('hals')+np.array([0,-.02,.014]); b=np.unique(quads('body')); b=b[(REST[b,1]>5.2)&(REST[b,1]<6.75)&(abs(REST[b,0])<.95)]
        F=tri(quads('body')); F=F[np.isin(F,b).all(1)]; F,i=kompakt(F); Q,_=loop(P[i],F,1); d=Q-s.C; s.h=np.linspace(-.04,.10,29); s.R=np.zeros((29,s.n)); w=np.arange(s.n)/s.n*2*np.pi; H=d@s.a; x=d[:,0]; z=d@s.e
        for j,h in enumerate(s.h):
            m=(abs(H-h)<.008)&(np.hypot(x,z)<.10); u=np.max(np.outer(np.sin(w),x[m])+np.outer(np.cos(w),z[m]),1); c=np.cos(w[:,None]-w[None]); s.R[j]=np.min(np.where(c>.25,u[None]/np.maximum(c,.25),9),1)
        from scipy.ndimage import gaussian_filter; s.R=gaussian_filter(s.R,(1.,1),mode=('nearest','wrap'))
    def radius(s,ph,h):
        a=(ph/(2*np.pi)%1)*s.n;i=np.floor(a).astype(int);f=a-i;y=np.clip((h-s.h[0])/(s.h[1]-s.h[0]),0,27.999);j=np.floor(y).astype(int);g=y-j; e=lambda j:s.R[j,i%s.n]*(1-f)+s.R[j,(i+1)%s.n]*f; return e(j)*(1-g)+e(j+1)*g
    def punkt(s,ph,h,r): return s.C+np.multiply.outer(h,s.a)+np.multiply.outer(r*np.sin(ph),[1.,0,0])+np.multiply.outer(r*np.cos(ph),s.e)
    def koord(s,P): d=P-s.C; return np.arctan2(d[:,0],d@s.e),d@s.a,np.hypot(d[:,0],d@s.e)
def s_punkte(H,ph,h,r): return H.C+h[:,None]*H.a+(r*np.sin(ph))[:,None]*np.array([1.,0,0])+(r*np.cos(ph))[:,None]*H.e
def hals(g): return merk(('hals',g),lambda:Hals(g))
# ------------------------------------------------------------ Zuschnitt (UV in Metern), Aufsätze, Säume, Ausgabe
STEHEN={}
def achsel(zu,art=None,unten=None):
    """Teile mit Ärmeln: ganze Achselgegend als verdeckt führen (die Haut stieße dort bei bewegtem Arm durch)"""
    if art=='hose': return zu|((REST[:,1]<.95)&(REST[:,1]>(max(-1.4,unten) if unten is not None else -1.4))&(abs(REST[:,0])<2.4)&(FELD[:,TA]<.05))
    arm=(FELD[:,TA]>.38)&(FELD[:,TA]<.55); b=np.unique(quads('body')); m=np.zeros(N,bool); m[b]=1
    if zu[arm&m].mean()<.8: return zu
    x,y=abs(REST[:,0]),REST[:,1]; return zu|((x>1.05)&(y>3.2)&(y<5.15)&(FELD[:,TA]<.5))
class Fertig:
    """Aus dem gefallenen Stück das Ausgabenetz bauen. Punkte: Grund (an Hülle gebunden) + Aufsätze (an Grund gebunden)."""
    def __init__(f,s,achsen=None,extra_naht=None):
        f.s=s; K=s.naht if extra_naht is None else np.vstack([s.naht,extra_naht]); f.nG=len(s.P); H=np.ones(len(K),bool)
        for (fn,wo) in getattr(s,'weich',[]): z=(abs(fn(s.A,s.P))<2e-5)&wo(s.A,s.P); H&=~(z[K[:,0]]&z[K[:,1]]) if len(K) else H
        fu,von,teil=aufschneiden(s.F,f.nG,K[H]); f.teil=teil; f.fu=fu; f.von=von
        # Startabwicklung: Zylinderkoordinaten um die Teilachse, Winkel über das Netz fortgeschrieben
        P=s.P[von]; U=np.zeros((len(P),2)); f.mitteT=[]
        for t in range(teil.max()+1):
            F=fu[teil==t]; b=np.unique(F); Q=P[b]; a=s.A[von[b]]; ar=np.median(armseite(a))>0; be=s.meta.get('art')=='hose' and np.median(a[:,Y_])<.2 and not ar; v=1 if Q[:,0].mean()>0 else -1
            if ar or be:
                J=s.achse('arm' if ar else 'bein',v); tt=a[:,TA if ar else TB]; C=np.where((tt<1)[:,None],J[0]+(J[1]-J[0])*tt[:,None],J[1]+(J[2]-J[1])*(tt-1)[:,None]); up=J[0]-J[2]; up/=np.linalg.norm(up); l1=np.linalg.norm(J[1]-J[0]);l2=np.linalg.norm(J[2]-J[1]); V=-np.where(tt<1,tt*l1,l1+(tt-1)*l2)
            else: C=np.c_[0*Q[:,1],Q[:,1],s.rum.mitte(Q[:,1])]; up=np.array([0,1.,0]); V=Q[:,1]
            e1=np.cross(up,[0,0,1.]); e1/=np.linalg.norm(e1); e2=np.cross(e1,up); d=Q-C; th=np.arctan2(d@e1,d@e2); r=np.median(np.hypot(d@e1,d@e2)); neu=np.full(len(P),-1); neu[b]=np.arange(len(b)); Fl=neu[F]; e,_=kanten(Fl); G=sp.csr_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(len(b),)*2); start=int(np.argmin(abs(Q[:,1]-np.median(Q[:,1]))+0*th)); o,pr=sp.csgraph.breadth_first_order(G+G.T,start,directed=False); T=th.copy()
            for i in o[1:]: dt=th[i]-th[pr[i]]; T[i]=T[pr[i]]+(dt+np.pi)%(2*np.pi)-np.pi
            m=np.round(np.median(T)/(2*np.pi))*2*np.pi; u0=np.c_[(T-m)*r,V]; U[b]=arap(Q,Fl,u0,60)
        f.U=U; f.P=s.R; f.D=None; f.si,f.sw=s.si,s.sw; f.artG=np.zeros(len(fu),int)
        nb=np.zeros(len(U)); n2=np.zeros(len(U)); ks=np.unique(np.sort(K,1),axis=0) if len(K) else np.zeros((0,2),int)
        # Abstand zu Naht und Rand (in der Schnittform, Meter)
        def abst(E,h=.0015):
            if not len(E): return np.full(f.nG,9.)
            a,b=s.P[E[:,0]],s.P[E[:,1]]; t=np.linspace(0,1,7)[:,None,None]; Q=(a*(1-t)+b*t).reshape(-1,3); d=cKDTree(Q).query(s.P)[0]; d[np.unique(E)]=0; return d
        f.dn=abst(ks); f.dr=abst(rand(s.F)); f.kett=s.rand_ketten(); f.auf=[]; f.haken=[]; f.dn_r=f.dn[von]; f.dr_r=f.dr[von]
    def art_nach(f,fn,art):
        """Flächen des Grundnetzes einer Stoffart zuordnen: fn(A_mitte,P_mitte)->bool"""
        s=f.s; A=s.A[s.F].mean(1); P=s.P[s.F].mean(1); f.artG[fn(A,P)]=art; return f
    def uv_bei(f,ziel,wo=None):
        """UV-Koordinate des Punktes der Schnittform, der ziel (m) am nächsten liegt; wo(A,P)->bool grenzt ein"""
        P=f.s.P[f.von]; m=np.ones(len(P),bool) if wo is None else wo(f.s.A[f.von],P); i=np.flatnonzero(m); j=i[np.argmin(((P[i]-ziel)**2).sum(1))]; t=f.teil[np.flatnonzero((f.fu==j).any(1))[0]]; return f.U[j].copy(),t
    def _finde(f,t,X):
        F=f.fu[f.teil==t]; U3=np.c_[f.U,0*f.U[:,0]]; import igl; d,i,c=igl.point_mesh_squared_distance(np.c_[X,0*X[:,0]],U3,F.astype(np.int64)); T=F[i]; a,b,g=f.U[T[:,0]],f.U[T[:,1]],f.U[T[:,2]]; q=((b-a)[:,0]*(g-a)[:,1]-(b-a)[:,1]*(g-a)[:,0]); w1=((X-a)[:,0]*(g-a)[:,1]-(X-a)[:,1]*(g-a)[:,0])/q; w2=((b-a)[:,0]*(X-a)[:,1]-(b-a)[:,1]*(X-a)[:,0])/q; aus=np.sqrt(d)>.002; return f.von[T],np.c_[1-w1-w2,w1,w2],np.sqrt(d)
    def flicken(f,t,umriss,hoehe=.0018,art=0,h=.007,dicke=None,bauch=None,kante=1.,uvdreh=0.,loecher=()):
        """aufgesetztes Stoffteil: umriss (n,2) in UV-Metern des Teils t. bauch(X)->zusätzliche Höhe"""
        um=np.asarray(umriss,float); P=[]
        for i in range(len(um)):
            a,b=um[i],um[(i+1)%len(um)]; m=max(1,int(np.ceil(np.linalg.norm(b-a)/h))); P+= [a+(b-a)*j/m for j in range(m)]
        rd=np.array(P); n=len(rd); fl=((rd[:,0]*np.roll(rd[:,1],-1)-np.roll(rd[:,0],-1)*rd[:,1]).sum())
        if fl<0: rd=rd[::-1]
        lo,hi=rd.min(0),rd.max(0); gx,gy=np.arange(lo[0],hi[0],h),np.arange(lo[1],hi[1],h*.87); G=np.array([(x+(h/2 if j%2 else 0),y) for j,y in enumerate(gy) for x in gx]).reshape(-1,2)
        from matplotlib.path import Path; pf=Path(np.vstack([rd,rd[:1]]),closed=True); 
        if len(G): G=G[pf.contains_points(G)]; 
        if len(G): G=G[cKDTree(rd).query(G)[0]>h*.55]
        X=np.vstack([rd,G]); from scipy.spatial import Delaunay; T=Delaunay(X).simplices; mi=X[T].mean(1); g=pf.contains_points(mi); T=T[g]; v1,v2=X[T[:,1]]-X[T[:,0]],X[T[:,2]]-X[T[:,0]]; cr=v1[:,0]*v2[:,1]-v1[:,1]*v2[:,0]; T=T[abs(cr)>1e-9]; cr=cr[abs(cr)>1e-9]; T[cr<0]=T[cr<0][:,::-1]
        rr=np.arange(n); inn=X[rr]; 
        # Kante: oben zurückgesetzt gerundet, dann Fuß auf dem Grund
        ra=np.roll(inn,-1,0)-np.roll(inn,1,0); no=np.c_[ra[:,1],-ra[:,0]]; no/=np.linalg.norm(no,axis=1,keepdims=True)+1e-12
        dr=cKDTree(np.vstack([rd*(1-q)+np.roll(rd,-1,0)*q for q in (0,.25,.5,.75)])).query(X)[0]; dr[:n]=0; d0=hoehe; h0=np.full(len(X),d0); h0[:n]*=.82
        if bauch is not None: h0=h0+bauch(X)
        fuss=inn+no*min(.0012,hoehe*.8); X2=np.vstack([X,fuss]); hh=np.r_[h0,np.full(n,-.0009)]; q=(rr+1)%n; T2=np.vstack([T,np.c_[len(X)+rr,len(X)+q,q],np.c_[len(X)+rr,q,rr]])
        ref,ba,_=f._finde(t,X2); c,si=np.cos(uvdreh),np.sin(uvdreh); uv=X2@np.array([[c,-si],[si,c]]).T
        f.auf.append(dict(ref=ref,bary=ba,hoch=hh,F=T2,uv=uv,art=np.full(len(T2),art),dn=np.full(len(X2),9.),dr=np.r_[dr,np.zeros(n)])); return f
    def knopf(f,t,uv,r=.0055,hoehe=.0028,art=3,seg=14,grund=.0018,loecher=True,flach=False):
        """starrer Knopf: alle Punkte an EIN Dreieck gebunden"""
        prof=[(1.0,0),(1.0,.62),(.93,.95),(.80,1.),(.68,.78),(.0,.70)] if not flach else [(1.,0),(1.,.8),(.8,1.),(0,1.)]; w=np.arange(seg)/seg*2*np.pi; X=[];H=[];F=[];j0=0
        for j,(q,z) in enumerate(prof[:-1]): X+=[(q*r*np.cos(a),q*r*np.sin(a)) for a in w]; H+=[grund+z*hoehe]*seg
        X.append((0,0));H.append(grund+prof[-1][1]*hoehe); m=len(prof)-1
        for j in range(m-1):
            for i in range(seg): a,b=j*seg+i,j*seg+(i+1)%seg; F+=[(a,b,b+seg),(a,b+seg,a+seg)]
        for i in range(seg): F.append(((m-1)*seg+i,(m-1)*seg+(i+1)%seg,m*seg))
        X=np.array(X)+uv; ref,ba,_=f._finde(t,np.array([uv])); T=ref[0]; fz=np.flatnonzero((f.von[f.fu]==T).all(1)&(f.teil==t))[0]; a,b,g=f.U[f.fu[fz]]; q=((b-a)[0]*(g-a)[1]-(b-a)[1]*(g-a)[0]); w1=((X-a)[:,0]*(g-a)[1]-(X-a)[:,1]*(g-a)[0])/q; w2=((b-a)[0]*(X-a)[:,1]-(b-a)[1]*(X-a)[:,0])/q
        f.auf.append(dict(ref=np.tile(T,(len(X),1)),bary=np.c_[1-w1-w2,w1,w2],hoch=np.array(H),F=np.array(F),uv=X,art=np.full(len(F),art),dn=np.full(len(X),9.),dr=np.full(len(X),9.),starr=True)); return f
    def netz(f,P,F,uv,art,binde='huelle',dr=None,glatt=0,si=None,sw=None,dn=None,tri_=None):
        """freies Zusatznetz in Ruhelage (Kragen, Kapuze ...), an die Hülle gebunden"""
        f.haken.append(dict(P=P,F=F,uv=uv,art=np.broadcast_to(art,len(F)),dr=np.full(len(P),9.) if dr is None else dr,si=si,sw=sw,dn=dn,tri=tri_)); return f
    def saum(f,breite=.014,dicke=.0022,welche=lambda P:True):
        """Ränder umschlagen: sichtbare Stoffdicke"""
        P=f.P; s=f.s; n=normalen(P,s.F); nP=[];nR=[];F=[];zahl=f.nG; src=[]; L=laplace(s.F,f.nG)
        inn=(L@P)-P
        for k,zu in f.kett:
            if not welche(s.P[k]): continue
            # Richtung ins Stoffinnere: quer zu Rand und Normale
            t=np.roll(P[k],-1,0)-np.roll(P[k],1,0)
            if not zu: t[0]=P[k[1]]-P[k[0]];t[-1]=P[k[-1]]-P[k[-2]]
            t/=np.linalg.norm(t,axis=1,keepdims=True)+1e-12; c=np.cross(n[k],t); c*=np.sign((c*inn[k]).sum(1).mean() or 1); m=len(k); A1=P[k]-n[k]*dicke; A2=P[k]+c*breite-n[k]*dicke*1.1; b=zahl; nP+=[A1,A2]; src+=[k,k]; zahl+=2*m; j=np.arange(m if zu else m-1); q=(j+1)%m
            F+=[np.c_[k[q],k[j],b+j],np.c_[k[q],b+j,b+q],np.c_[b+q,b+j,b+m+j],np.c_[b+q,b+m+j,b+m+q]]
        if not nP: return f
        f.saumP=np.vstack(nP); f.saumV=np.concatenate(src); f.saumF=np.vstack(F); return f
    def kragen(f,steg=(.024,.020),blatt=(.040,.064),auf=.10,art=1,blattform=None,luft=.005,umlege=True,dicke=.0022,spitze=.6,fall=.012,h=.0065,bieg=6e-5,stand_art=None,rand_wahl=None,zeit=.8,nah=None):
        """Kragen auf das Halsloch setzen. steg/blatt = (hinten, vorn) in m, auf = halber Öffnungswinkel vorn (rad). blattform(s 0 hinten..1 vorn)->Länge"""
        s=f.s; H=hals(s.g); K=[k for k,z in f.kett if (rand_wahl(s.P[k]) if rand_wahl else s.P[k][:,1].mean()>zu_m(s.g,5.0))]; k=max(K,key=len) if nah is None else np.unique(np.concatenate([k for k,_ in f.kett])); k=np.array(k); k=k if nah is None else k[nah(s.A[k],s.P[k])]; X=f.P[k]; ph,hh,r=H.koord(X); o=np.argsort(ph); ph,hh,r,k=ph[o],hh[o],r[o],np.array(k)[o]; per=lambda y:(lambda q:np.interp(q,np.r_[ph-2*np.pi,ph,ph+2*np.pi],np.r_[y,y,y]))
        n=int(2*np.pi*.075/h); q=np.linspace(auf,2*np.pi-auf,n); q=(q+np.pi)%(2*np.pi)-np.pi; q=np.where(np.arange(n)<n/2,abs(q),-abs(q)); v=abs(np.linspace(-1,1,n)); u=np.r_[0,np.cumsum(np.full(n-1,1.))]/(n-1); 
        h0,r0=per(hh)(q),per(r)(q); print('   Hals h',np.round(h0[::12]*1000),'r',np.round(r0[::12]*1000)); st=steg[0]+(steg[1]-steg[0])*v**2; m=max(3,int(st.max()/h)); rows=[]; 
        for j in range(m+1):
            t=j/m; hj=h0+st*t; rj=np.maximum(H.radius(q,hj)+luft,r0*(1-t)+t*np.maximum(H.radius(q,hj)+luft,r0-st*.35)) if True else 0; rows.append(H.punkt(q,hj,rj) if False else s_punkte(H,q,hj,rj))
        P=np.array(rows); V_=[np.full(n,0.)]+[st*(j+1)/m for j in range(m)]; bogen=lambda R:np.r_[0,np.cumsum(np.linalg.norm(np.diff(R,axis=0),axis=1))]; ub=bogen(P[m//2]); ub-=ub.mean()
        def gitter(P,V_):
            a,b,_=P.shape; i=np.arange(a-1)[:,None]*b+np.arange(b-1)[None]; i=i.ravel(); F=np.vstack([np.c_[i,i+1,i+b+1],np.c_[i,i+b+1,i+b]]); return P.reshape(-1,3),F,np.c_[np.tile(ub,a),np.concatenate(V_)]
        SP,SF,SU=gitter(P,V_); 
        # Umlaufsinn: Normale nach außen
        if (normalen(SP,SF)*(SP-H.C-((SP-H.C)@H.a)[:,None]*H.a)).sum()<0: SF=SF[:,::-1]
        gew=lambda q_:(s.si[k[np.argmin(abs(((ph[None]-q_[:,None])+np.pi)%(2*np.pi)-np.pi),1)]],s.sw[k[np.argmin(abs(((ph[None]-q_[:,None])+np.pi)%(2*np.pi)-np.pi),1)]])
        gi,gw=gew(q); teile=[]
        A,B,C_=dicke_kante(SP,SF,SU,dicke*.8,.004); fz=lambda P_:(lambda i:(gi[i],gw[i]))(np.argmin(np.linalg.norm(P_[:,None]-P[0][None],axis=2)*0+abs(((H.koord(P_)[0][:,None]-q[None])+np.pi)%(2*np.pi)-np.pi),1)); si,sw=fz(A); f.netz(A,B,C_,stand_art if stand_art is not None else art,si=si,sw=sw,dr=np.full(len(A),9.))
        if umlege:
            L=blattform(v) if blattform else blatt[0]+(blatt[1]-blatt[0])*ss(.45,1,v)*v; mb=max(5,int(L.max()/h)); top=P[-1]; hj=h0+st; rad=np.maximum(np.linalg.norm(top-H.C-((top-H.C)@H.a)[:,None]*H.a,axis=1),.01); R=[top]
            # Bruch: kleiner Bogen nach außen, dann schräg abwärts; Spitze zieht nach vorn
            rr=.0035; vz=np.sign(q)
            for j in range(1,mb+1):
                l=L*j/mb; w=np.minimum(l/rr,np.pi*.80); ueb=np.maximum(0,l-w*rr); dr_=rr*(1-np.cos(w))+ueb*np.sin(.62); dh=rr*np.sin(w)-ueb*np.cos(.62); zug=-vz*spitze*ss(.75,1,v)*l/np.maximum(rad+dr_,.03)*.5
                R.append(s_punkte(H,q+zug,hj+dh,rad+dr_))
            BP,BF,BU=gitter(np.array(R),[L*j/mb for j in range(mb+1)]); BU[:,1]*=-1
            K0=folge(s.g)[0][0]; no=normalen(f.P,s.F); tief=np.vstack([f.P,SP]); tn=np.vstack([no,normalen(SP,SF)]); pin=np.zeros(len(BP)); pin[:n]=1; pin[n:2*n]=.5; 
            X=simuliere(BP,BF,[(np.vstack([K0[0],tief]),np.vstack([K0[1],tn]))],pin=(pin,[BP]),zeit=(0,zeit),bieg=bieg,dehn=0,abstand=np.where(pin>0,-.02,.0042),reib=.4,daempf=1.,leise=True)
            if (normalen(X,BF)[len(X)//2:]*(X-H.C-((X-H.C)@H.a)[:,None]*H.a)[len(X)//2:]).sum()<0: BF=BF[:,::-1]
            rk=np.r_[np.arange(n)[None].repeat(mb+1,0).ravel()]; db=np.minimum(np.concatenate([L-L*j/mb for j in range(mb+1)]),cKDTree(X.reshape(mb+1,n,3)[:,[0,-1]].reshape(-1,3)).query(X)[0]); m0=len(X)
            A,B,C_=dicke_kante(X,BF,BU,dicke,.004); si,sw=gi[np.r_[rk,rk]][:len(A)],None; i=cKDTree(X).query(A)[1]; f.netz(A,B,C_,art,si=gi[rk[i]],sw=gw[rk[i]],dr=np.r_[db,np.full(len(A)-m0,9.)]); f.blattnetz=(X,BF)
        return f
    # ---- Ausgabe
    def ausgabe(f,ziel=None,deck_abst=.034,deck_weit=.16,grob=.3,deck_extra=None,rand_deck=lambda P:True,ohne_ao=False):
        s=f.s; k=s.k; sm=hasattr(f,'saumP'); HP=[f.P];HR=[s.refs];HB=[s.bary];HI=[f.si];HW=[f.sw]
        if sm: HP.append(f.saumP);HR.append(s.refs[f.saumV]);HB.append(s.bary[f.saumV]);HI.append(f.si[f.saumV]);HW.append(f.sw[f.saumV])
        for z in f.haken:
            TR=TIGHTS if z.get('tri') is None else z['tri']; fi,b,_=naechste(k.P,TR,z['P']); r=TR[fi]; si,sw=(z['si'],z['sw']) if z['si'] is not None else vier(mische_skin(r,b)); HP.append(z['P']);HR.append(r);HB.append(b);HI.append(si);HW.append(sw)
        ab=np.cumsum([0]+[len(x) for x in HP]); P,R,B,I,W=map(np.vstack,(HP,HR,HB,HI,HW)); nb=len(P); gF=s.F; allF=[gF]+([f.saumF] if sm else [])+[z['F']+ab[1+sm+i] for i,z in enumerate(f.haken)]
        # Aufsätze auswerten
        n0=normalen(P,np.vstack(allF)); AR=[];AB=[];AH=[];AI=[];AW=[];AF=[]; z0=nb
        for a in f.auf:
            AR.append(a['ref']);AB.append(a['bary']);AH.append(a['hoch']); D=np.zeros((len(a['ref']),NB)); r=np.arange(len(D)); ba=np.clip(a['bary'],0,1); ba=ba/ba.sum(1,keepdims=True)
            if a.get('starr'): ba=np.full_like(ba,1/3)
            for q in range(3):
                for c in range(4): np.add.at(D,(r,I[a['ref'][:,q],c]),W[a['ref'][:,q],c]*ba[:,q])
            i,w=vier(D); AI.append(i);AW.append(w);AF.append(a['F']+z0); z0+=len(D)
        if f.auf:
            AR,AB,AH=np.vstack(AR),np.vstack(AB),np.concatenate(AH); AP=(P[AR]*AB[:,:,None]).sum(1); nn=(n0[AR]*np.clip(AB,0,1)[:,:,None]).sum(1); nn/=np.linalg.norm(nn,axis=1,keepdims=True); AP=AP+nn*AH[:,None]
        else: AR=np.zeros((0,3),int);AB=np.zeros((0,3));AH=np.zeros(0);AP=np.zeros((0,3));AI=[np.zeros((0,4),int)];AW=[np.zeros((0,4))]
        WP=np.vstack([P,AP]); WI=np.vstack([I]+AI); WW=np.vstack([W]+AW)
        # Zeichenpunkte: (Schweißpunkt, UV, Art)
        zv=[];zu=[];zn=[];zr=[];zt=[];zF=[];n=0
        def dazu(F,v,U,dn,dr,art):
            nonlocal n
            for t in np.unique(art):
                g=F[art==t]; b=np.unique(g); neu=np.full(len(v),-1); neu[b]=np.arange(len(b))+n; zv.append(v[b]);zu.append(U[b]);zn.append(dn[b]);zr.append(dr[b]);zt.append(np.full(len(b),t));zF.append(neu[g]); n+=len(b)
        dazu(f.fu,f.von,f.U,f.dn_r,f.dr_r,f.artG); nGrundF=len(f.fu)
        if sm:
            # Saumflächen: Oberkante teilt den Randpunkt (UV vom Grund), innen eigene UV
            uvg=np.zeros((f.nG,2)); uvg[f.von]=f.U; artV=np.zeros(f.nG,int); 
            for t in np.unique(f.artG): artV[np.unique(s.F[f.artG==t])]=t
            m=ab[2]; U=np.vstack([uvg,uvg[f.saumV]]); art=artV[f.saumV[f.saumF.max(1)-f.nG]]; dazu(f.saumF,np.arange(m),U,np.full(m,9.),np.r_[f.dr,np.full(m-f.nG,9.)],art)
        for i,z in enumerate(f.haken): dazu(z['F'],np.arange(len(z['P']))+ab[1+sm+i],z['uv'],np.full(len(z['P']),9.) if z.get('dn') is None else z['dn'],z['dr'],z['art'])
        z0=nb
        for a in f.auf: dazu(a['F'],np.arange(len(a['ref']))+z0,a['uv'],a['dn'],a['dr'],a['art']); z0+=len(a['ref'])
        F=np.vstack(zF); v=np.concatenate(zv).astype(int); U=np.vstack(zu); dn=np.concatenate(zn); dr=np.concatenate(zr); art=np.concatenate(zt)
        weldF=v[F]
        # Umgebungsverdeckung in der Stehhaltung
        ao=np.ones(len(WP))
        M=folge(s.g,'stehen')[0][-1][3]; S=skin(WP,WI,WW,M)
        if not ohne_ao:
            import trimesh; bF=tri(quads('body')); BP=skin(k.P,SI,SW,M); 
            m=trimesh.Trimesh(np.vstack([S,BP]),np.vstack([weldF,bF+len(S)]),process=False); no=normalen(S,weldF); rs=np.random.default_rng(3); q=48; u=(np.arange(q)+.5)/q; ph=np.arange(q)*2.399963; dz=np.sqrt(1-u); dx=np.sqrt(u)*np.cos(ph); dy=np.sqrt(u)*np.sin(ph); h=np.where(abs(no[:,1:2])<.9,[[0,1.,0]],[[1.,0,0]]); t1=np.cross(h,no); t1/=np.linalg.norm(t1,axis=1,keepdims=True)+1e-9; t2=np.cross(no,t1); d=(t1[:,None]*dx[:,None]+t2[:,None]*dy[:,None]+no[:,None]*dz[:,None]).reshape(-1,3); o=np.repeat(S+no*.0025,q,0); hit=np.zeros(len(o),bool)
            from trimesh.ray.ray_pyembree import RayMeshIntersector; r=RayMeshIntersector(m)
            hit=r.intersects_any(o,d); ao=1-hit.reshape(-1,q).mean(1); L=laplace(weldF,len(WP)); 
            for _ in range(2): ao=ao+(L@ao-ao)*.5
        # verdeckte Körper-/Hüllpunkte (Ruhe)
        weiter_rock=s.meta.get('art') in ('rock','kleid'); deck_weit=.45 if weiter_rock else deck_weit
        BP=k.Pg; nB=normalen(BP,np.vstack([tri(quads('body')),TIGHTS])); from trimesh.ray.ray_pyembree import RayMeshIntersector; import trimesh
        gm=trimesh.Trimesh(WP,weldF,process=False); r=RayMeshIntersector(gm); kand=np.unique(np.r_[quads('body').ravel(),quads('helper-tights').ravel()]); treffer=np.zeros(N,int); h=np.where(abs(nB[kand][:,1:2])<.9,[[0,1.,0]],[[1.,0,0]]); t1=np.cross(h,nB[kand]); t1/=np.linalg.norm(t1,axis=1,keepdims=True)+1e-9; t2=np.cross(nB[kand],t1); R3=[(0,0),(.45,0),(-.45,0),(0,.45),(0,-.45)]
        for (a,b) in R3:
            d=nB[kand]+t1*a+t2*b; d/=np.linalg.norm(d,axis=1,keepdims=True); loc,ir,_=r.intersects_location(BP[kand]-nB[kand]*.004,d,multiple_hits=False); w=np.linalg.norm(loc-BP[kand][ir],axis=1)<deck_weit; treffer[kand[ir[w]]]+=1
        zu_=treffer>=5; RP=np.vstack([f.P[ke] for ke,_ in f.kett if rand_deck(s.P[ke])] or [np.full((1,3),99.)]); zu_[kand]&=cKDTree(RP).query(BP[kand])[0]>deck_abst
        if weiter_rock: zu_&=(BP[:,1]>f.P[:,1].min()+.075)|(REST[:,1]>1.)|(abs(REST[:,0])>2.6)
        if not s.meta.get('art'):
            rumpf=WP[(abs(WP[:,0])<.24)]; zu_&=(BP[:,1]>rumpf[:,1].min()+.05)|(abs(REST[:,0])>2.6) if len(rumpf) else True
        if deck_extra is not None: zu_=deck_extra(zu_,BP,nB)
        unt=REST[np.argmin(abs(BP[:,1]-WP[:,1].min())),1]+.5; zu_=achsel(zu_,s.meta.get('art'),unt)
        # grobe Fassung
        import pymeshlab as ml; q=ml.MeshSet(verbose=False); fest=np.zeros(f.nG,bool); fest[np.unique(np.sort(s.naht,1))]=1 if len(s.naht) else 0; fest[np.unique(rand(s.F))]=1
        for (a_,b_) in ((f.artG,s.F),):
            e3=np.sort(np.concatenate([b_[:,[0,1]],b_[:,[1,2]],b_[:,[2,0]]]),1); 
        fz=fest[s.F].any(1); q.add_mesh(ml.Mesh(P[:f.nG],s.F,f_scalar_array=np.where(fz,0.,1.))); q.compute_selection_by_condition_per_face(condselect='fq>0.5'); q.meshing_decimation_quadric_edge_collapse(selected=True,targetfacenum=int(fz.sum()*0+(~fz).sum()*grob),preserveboundary=True,boundaryweight=3,optimalplacement=False,preservenormal=True,planarquadric=True,planarweight=.0003); c=q.current_mesh(); _,idx=cKDTree(P[:f.nG]).query(c.vertex_matrix()); gc=idx[c.face_matrix()]
        # grobe Ecken auf Zeichenpunkte: gleiches Teil/Art wie die nächste feine Fläche
        FM=P[s.F].mean(1); _,nf=cKDTree(FM).query(P[gc].mean(1)); zx={}; Fg=F[:0]; ng=len(f.fu); 
        Fgr=np.vstack(zF[:len(np.unique(f.artG))]); vz=v; tz={}; fart=f.artG
        komp=np.empty(len(v),int); komp[:]=-1
        # Teil je Zeichenpunkt des Grundnetzes
        o=0
        for t in np.unique(f.artG):
            sel=np.flatnonzero(f.artG==t); g=zF[o]; o+=1
            for c_ in range(3): komp[g[:,c_]]=f.teil[sel]*16+t
        for i in range(len(np.concatenate(zv[:o]))): zx.setdefault((v[i],komp[i]),i); tz.setdefault(v[i],i)
        ziel_k=f.teil[nf]*16+f.artG[nf]; je={}
        for (p_,k_) in zx: je.setdefault(p_,set()).add(k_)
        def waehle(t,kk):
            g_=je[t[0]]&je[t[1]]&je[t[2]]
            if kk in g_ or not g_: return kk
            return min(g_,key=lambda q:(q%16!=kk%16,q))
        ziel_k=[waehle(t,kk) for t,kk in zip(gc.tolist(),ziel_k.tolist())]; alle_={}
        for i in range(len(np.concatenate(zv[:o]))): alle_.setdefault((v[i],komp[i]),[]).append(i)
        def ecken(t,kk):
            # Nahtpunkte haben je Seite ein eigenes Zeichen: die Kombination nehmen, deren Schnittmaße zum Dreieck im Raum passen
            K_=[alle_.get((p,kk)) or [tz[p]] for p in t]
            if all(len(k_)==1 for k_ in K_): return [k_[0] for k_ in K_]
            L_=[np.linalg.norm(P[t[a_]]-P[t[(a_+1)%3]]) for a_ in range(3)]
            import itertools
            return min(itertools.product(*K_),key=lambda c_:sum(abs(np.linalg.norm(U[c_[a_]]-U[c_[(a_+1)%3]])-L_[a_]) for a_ in range(3)))
        G=np.array([ecken(t,kk) for t,kk in zip(gc.tolist(),ziel_k)]); rest=np.vstack(zF[o:]) if len(zF)>o else np.zeros((0,3),int); G=np.vstack([G,rest])
        if s.meta.get('leer'): F=rest.copy(); G=rest.copy()
        def entfleck(T,F_):
            nonlocal v,U,dn,dr,art
            T=T.copy()
            for z_ in (0,1):
                d_=(dn,dr)[z_]; i_=np.flatnonzero((d_[T]<.0004).all(1))
                if len(i_):
                    b_=T[i_,0]; k0=len(v); v=np.r_[v,v[b_]]; U=np.vstack([U,U[b_]]); x_=np.full(len(b_),9.); dn=np.r_[dn,x_ if z_==0 else dn[b_]]; dr=np.r_[dr,dr[b_] if z_==0 else x_]; art=np.r_[art,art[b_]]; T[i_,0]=k0+np.arange(len(b_))
            return T
        F=entfleck(F,0); G=entfleck(G,0)
        # schreiben: räumlich sortieren, dann spaltenweise Differenzen (kleidung.js entpackt)
        import gemeinsam; Pk=gemeinsam.Paket(name=s.name,geschlecht=s.g,punkte=len(WP),huelle=nb,zeichen=0,teil=[int(F.size),int(G.size)],**s.meta)
        def ordne(T,X):
            c=X[T].mean(1); q=np.clip((c-c.min(0))/np.ptp(c,0).max()*1023,0,1023).astype(np.int64); m=np.zeros(len(T),np.int64)
            for i in range(10):
                for d_ in range(3): m|=((q[:,d_]>>i)&1)<<(3*i+d_)
            return T[np.argsort(m,kind='stable')]
        F=ordne(F,WP[v]); G=ordne(G,WP[v]); alle=np.r_[F.ravel(),G.ravel()]; u_,erst=np.unique(alle,return_index=True); folge_=u_[np.argsort(erst)]; neu=np.full(len(v),-1); neu[folge_]=np.arange(len(folge_)); F=neu[F];G=neu[G]; v=v[folge_];U=U[folge_];dn=dn[folge_];dr=dr[folge_];art=art[folge_]
        rang=np.full(len(WP),1<<40); u_,erst=np.unique(v,return_index=True); rang[u_]=erst; o_=np.r_[np.argsort(rang[:nb],kind='stable'),nb+np.arange(len(WP)-nb)]; wn=np.empty(len(WP),int); wn[o_]=np.arange(len(o_)); v=wn[v]; WP=WP[o_];WI=WI[o_];WW=WW[o_];ao=ao[o_];S=S[o_];R=R[o_[:nb]];B=B[o_[:nb]];P=P[o_[:nb]]; AR=wn[AR]; weldF=v[F]
        b8=np.round(np.clip(B[:,:2],0,1)*255); b8[:,1]=np.minimum(b8[:,1],255-b8[:,0]); Bq=np.c_[b8/255,1-b8.sum(1)/255]; off=P-(k.P[R]*Bq[:,:,None]).sum(1); pal,pi=np.unique(R,axis=0,return_inverse=True)
        q16=lambda x,m:np.clip(np.round(x*m),-32767,32767).astype(int)
        def d16(name,a,sp=1): a=np.asarray(a,int).reshape(-1,sp); d=np.diff(a,axis=0,prepend=np.zeros((1,sp),int)); d=((d+32768)%65536)-32768; z=np.where(d>=0,2*d,-2*d-1).T.ravel(); Pk.feld(name,np.r_[z&255,z>>8].astype(np.uint8))
        def d8(name,a,sp=1): a=np.asarray(a,int).reshape(-1,sp); d=np.diff(a,axis=0,prepend=np.zeros((1,sp),int)); Pk.feld(name,(d%256).astype(np.uint8).T.ravel())
        d16('pal',pal,3);d16('pi',pi.ravel());Pk.feld('b8',b8.astype(np.uint8).T.ravel());d16('versatz',q16(off,10000),3);d16('aRefs',AR,3);d16('aBary',q16(AB[:,:2],2000),2);d16('aHoch',q16(AH,20000))
        w=np.floor(WW*127).astype(int); w[:,0]+=127-w.sum(1); w=w*2; w[:,0]+=1; ordn=np.argsort(np.where(w>0,WI,999),1,kind='stable'); wi=np.where(w>0,WI,0); wi=np.take_along_axis(wi,ordn,1); w=np.take_along_axis(w,ordn,1); d8('si',wi,4);d8('sw',w,4);d8('ao',np.round(np.clip(ao,0,1)*63),1)
        d16('von',v); U0=U-np.round(U.mean(0)); d16('uv',q16(U0,5000),2); a8=lambda x:np.round(np.clip(x*4000,0,255)).astype(int); d8('naht',np.stack([a8(dn),a8(dr),art.astype(int)],1),3)
        ix=np.r_[F.ravel(),G.ravel()]; hw=np.maximum.accumulate(np.r_[-1,ix])[:-1]+1; dd=hw-ix; Pk.meta['zeichen']=len(v); Pk.feld('index',np.r_[dd&255,dd>>8].astype(np.uint8)); Pk.feld('deckt',np.packbits(zu_.astype(np.uint8),bitorder='little'))
        Pk.schreiben(ziel or f'{DATEN}/kleidung/{s.name}_{s.g}.bin.gz'); print(f'   {s.name}_{s.g}: Punkte {len(WP)} Zeichen {len(v)} Flächen {len(F)} grob {len(G)} deckt {zu_.sum()}'); f.S=S; f.weldF=weldF; f.WP=WP; f.art=art[F[:,0]]; f.ao=ao; return f
