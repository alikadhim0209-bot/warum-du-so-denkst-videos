import numpy as np, math
class Cloth:
    """Kleiner Stoff-Loeser (positionsbasiert) fuer Gitterbahnen: Mantelschoesse und Schalenden"""
    def __init__(s,co,edges_s,edges_b,pinw,stiff_b=0.25,seed=1):
        s.x=co.copy(); s.v=np.zeros_like(co); s.pin=pinw; s.E=edges_s; s.B=edges_b; s.L=np.linalg.norm(co[edges_s[:,0]]-co[edges_s[:,1]],axis=1); s.LB=np.linalg.norm(co[edges_b[:,0]]-co[edges_b[:,1]],axis=1); s.kb=stiff_b
        n=len(co); s.dE=np.bincount(s.E.ravel(),minlength=n)[:,None].clip(1); s.dB=np.bincount(s.B.ravel(),minlength=n)[:,None].clip(1); s.t=0
        s.ph=np.random.RandomState(seed).rand(3)*6
    def proj(s,x,E,L,deg,k):
        d=x[E[:,1]]-x[E[:,0]]; l=np.linalg.norm(d,axis=1)[:,None]+1e-9; c=d*((l-L[:,None])/l)*0.5*k; a=np.zeros_like(x); w=s.w; np.add.at(a,E[:,0],c*(2*w[E[:,0]]/(w[E[:,0]]+w[E[:,1]]+1e-9))); np.add.at(a,E[:,1],-c*(2*w[E[:,1]]/(w[E[:,0]]+w[E[:,1]]+1e-9))); return x+a/deg*1.6
    def step(s,target,wind,caps,dt=1/24,sub=6,it=14,g=-9.8,drag=2.2,ground=0.01,faces=None):
        s.w=(1-s.pin)[:,None].clip(0,1); x0=s.x.copy(); h=dt/sub; p0=getattr(s,'last',target)
        for k in range(sub):
            tg=p0+(target-p0)*((k+1)/sub); s.t+=h; x=s.x; q=x*2.3+np.array([s.t*3.1,s.t*2.3,s.t*1.7])
            gust=1+0.55*np.sin(q[:,0]+s.ph[0])*np.sin(q[:,2]*1.3+s.ph[1]+s.t*2)+0.35*np.sin(q[:,1]*2.1+s.t*5+s.ph[2])
            turb=np.stack([np.sin(q[:,1]*3+s.t*6),np.sin(q[:,0]*3.3+s.t*7+1),np.sin(q[:,0]*2.7+q[:,1]*2+s.t*8+2)],1)
            w=np.asarray(wind)[None]*gust[:,None]+turb*np.linalg.norm(wind)*0.42
            rel=w-s.v
            if faces is not None:   # Winddruck senkrecht zur Flaeche
                a,b,c=x[faces[:,0]],x[faces[:,1]],x[faces[:,3]]; n=np.cross(b-a,c-a); n/=np.linalg.norm(n,axis=1)[:,None]+1e-9; N=np.zeros_like(x)
                for j in range(4): np.add.at(N,faces[:,j],n)
                N/=np.linalg.norm(N,axis=1)[:,None]+1e-9; f=N*(rel*N).sum(1)[:,None]*drag*2.2+rel*drag*0.35
            else: f=rel*drag
            s.v+=h*(f+np.array([0,0,g])); xn=x+s.v*h*s.w
            for _ in range(it):
                xn=s.proj(xn,s.E,s.L,s.dE,1.0); xn=s.proj(xn,s.B,s.LB,s.dB,s.kb)
                xn=xn*(1-s.pin[:,None])+tg*s.pin[:,None]
                for (A,B,ra,rb) in caps:
                    ab=B-A; t=(((xn-A)@ab)/(ab@ab)).clip(0,1)[:,None]; c=A+ab*t; r=ra+(rb-ra)*t; d=xn-c; l=np.linalg.norm(d,axis=1)[:,None]+1e-9; m=((l<r)&(s.w>0.3)); xn=np.where(m,c+d/l*r,xn)
                xn[:,2]=np.maximum(xn[:,2],ground)
            s.v=(xn-x)/h*0.992; sp=np.linalg.norm(s.v,axis=1)[:,None]; s.v*=np.minimum(1,14/(sp+1e-9)); s.x=xn
        s.last=target.copy(); return s.x
def grid_edges(faces,n):
    """Kanten + Diagonalen + Biegekanten aus Vierecksgitter"""
    E=set();D=set(); nb={i:set() for i in range(n)}
    for f in faces:
        for i in range(4): a,b=f[i],f[(i+1)%4]; E.add((min(a,b),max(a,b))); nb[a].add(b); nb[b].add(a)
        D.add((min(f[0],f[2]),max(f[0],f[2]))); D.add((min(f[1],f[3]),max(f[1],f[3])))
    fs={}
    for i,f in enumerate(faces):
        for v in f: fs.setdefault(v,set()).add(i)
    B=set()
    for v in range(n):
        for a in nb[v]:
            for b in nb[v]:
                if a<b and not (fs[a]&fs[b]): B.add((a,b))
    return np.array(sorted(E|D)),np.array(sorted(B))
