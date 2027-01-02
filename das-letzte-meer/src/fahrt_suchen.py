"""sucht je ruhiger Stelle die passende Fahrt: python fahrt_suchen.py n s l e d m"""
import os,sys,json,numpy as np, kamera_weg as KW, fahrt as FA
W=KW.W; DA=dict(n=63.5,s=68.,l=61.4,e=67.,d=64.6,m=74.4); ZIEL=.062; K=15
G=np.array([(x,y) for x in(-.2,0,.2) for y in(-.35,0,.35)])
def weg(n,datei=None):
    """Ort, Ziel, Brennweite (Anteil der Hoehe) je Bild, ohne Wackeln"""
    N=int(round(DA[n]*30)); t=np.arange(N)/30; t=np.where(t>=66.62,t-67.,t) if n=='e' else t
    if n in 'dm':
        z=np.load(next(p for p in(f'{W}/{n}_kamera_alt.npz',f'{W}/{n}_kamera.npz') if os.path.exists(p)),allow_pickle=True); return z['p'][:N],z['p'][:N]-z['R'][:N,:,2]*(1.5 if n=='d' else 2.),z['f'][:N]
    k=KW.weg(n,datei or dict(n='n_film.py',s='s_film.py',l='l_tanz.py',e='e_tanz.py')[n]); A=np.array([k[0](x) for x in t])
    if n=='n':
        ez=lambda x:(lambda u:u*u*(3-2*u))(np.clip(x,0,1)); q=(ez((t-28.3)/1.1)*(1-ez((t-41.4)/.9)))[:,None]; A=A*(1-q)+np.array([k[1](x) for x in t])*q
    return A[:,:3],A[:,3:6],A[:,6]/36.
def achsen(o,z):
    f=z-o; f/=np.linalg.norm(f,axis=-1,keepdims=True); r=np.stack([f[...,1],-f[...,0],0*f[...,0]],-1); r/=np.linalg.norm(r,axis=-1,keepdims=True); return r,np.cross(r,f),f
def tempo(o,z,f):
    """Verschiebung des Hintergrunds, Bildbreiten je Sekunde, Mittel ueber K Bilder (im Kreis)"""
    r,u,w=achsen(o,z); j=lambda a: np.roll(a,-K,0); O,F_=j(o),j(f); R_,U,W_=j(r),j(u),j(w); best=None
    for d in(3.,7.):
        M=[]
        for x,y in G:
            P=o+w*d+r*(x/f*d)[:,None]+u*(y/f*d)[:,None]-O; v=np.maximum((P*W_).sum(1),.05); M.append(np.hypot((P*R_).sum(1)/v*F_-x,(P*U).sum(1)/v*F_-y))
        m=np.median(np.array(M),0); best=m if best is None else np.minimum(best,m)
    return best*16/9/(K/30)
def stellen(v,g=ZIEL*.8,lang=.5):
    N=len(v); b=v<g; L=[]; i=0
    while i<N:
        if b[i]:
            j=i
            while j<N and b[j]: j+=1
            L.append([i/30,(j-1+K)/30]); i=j
        else: i+=1
    Q=[]
    for a,e in L:
        if Q and a-Q[-1][1]<.25: Q[-1][1]=e
        else: Q.append([a,e])
    return [q for q in Q if q[1]-q[0]>=lang+K/30]
AMAX=dict(orbit=.24,weg=.24,bogen=.20,dolly=.26,seit=.30,kipp=.14)
RAND=dict(s=.9,d=1.1,n=1.4,m=1.2,l=2.5,e=2.5)
def suche(n,datei=None,arten=None,runden=3):
    global ZIEL; ZIEL=dict(s=.050,d=.055,n=.055).get(n,.062); o,z,f=weg(n,datei); N=len(f); D=N/30; v=tempo(o,z,f); F=[]; oo,zz=o.copy(),z.copy(); tt=np.arange(N)/30
    for runde in range(runden):
        S=stellen(tempo(oo,zz,f),(ZIEL*.8 if n in 'lem' else .037) if runde==0 else ZIEL*.6,.5 if runde==0 else .25); letzte=None
        if len(S)>1 and S[0][0]<.1 and S[-1][1]>=D-.2: S[0][0]=S[-1][0]-D; S.pop()
        print(f'== {n} Runde {runde+1}: {len(S)} Stellen, {sum(b-a for a,b in S):.1f}s:',' '.join(f'{a:.1f}-{b:.1f}' for a,b in S))
        for i,(a,b) in enumerate(S):
            vor=a-(S[i-1][1] if i else S[-1][1]-D); nach=(S[i+1][0] if i+1<len(S) else S[0][0]+D)-b; best=None; L=b-a
            for art in (arten or ['orbit','weg','bogen','dolly','seit']):
                for A in np.linspace(.35,1,6)*min(1.,.25+.22*L):
                    for sg in((1,) if art=='dolly' else (1,-1)):
                        for pv,nv in((.45,.45),(.8,.8),(.45,.9),(.9,.45)):
                            T=(a-max(.5,min(RAND[n],vor*pv)),a-.05,b+.05,b+max(.5,min(RAND[n],nach*nv))); y=FA.kurve(T,D); x=np.interp(tt,np.arange(len(y))*FA.H,y); AA=sg*A*AMAX[art]; p,q=FA.dreh(oo,zz,art,x*AA); m=(np.abs(x)>1e-5)|((tt-a)%D<L); w=tempo(p,q,f); fehl=np.clip(ZIEL-w[m],0,None).sum()/ZIEL/30; zuviel=np.clip(w[m]-np.maximum(.45,1.6*v[m]),0,None).sum()/30
                            c=fehl+.35*zuviel+.16*A+(.10 if art==letzte else 0)
                            if best is None or c<best[0]: best=(c,T,art,AA,p,q,fehl)
            _,T,art,AA,oo,zz,fe=best; letzte=art; F.append(([round(float(x),2) for x in T],art,round(float(AA),4))); print(f'   {a:5.1f}-{b:5.1f}  {art:6s} {AA:+.3f}  hin {T[0]:.1f} zurueck {T[3]:.1f}  Rest {fe:.2f}')
    w=tempo(oo,zz,f); R=stellen(w,.03,.1); n_=sum(((np.linalg.norm(oo-o,axis=1)>2e-4)|(np.linalg.norm(zz-z,axis=1)>2e-4))); print('   nachher',len(R),'Stellen',' '.join(f'{a:.1f}-{b:.1f}' for a,b in R),f'| geaendert {n_} von {N} Bildern, groesster Versatz {np.linalg.norm(oo-o,axis=1).max():.2f} m'); return dict(dauer=D,F=F)
if __name__=='__main__':
    T=dict(FA.TAB)
    for n in sys.argv[1:]: n,_,d=n.partition(':'); T[n]=suche(n,d or None)
    json.dump(T,open('fahrt.json','w')); 
def pruefe(n):
    import sys; o,z,f=weg(n); N=len(f); O=[];Z=[]
    for i in range(N):
        t=i/30; t=t-67. if n=='e' and t>=66.62 else t; a,b=FA.fahrt(n,t,o[i],z[i]); O.append(a); Z.append(b)
    O,Z=np.array(O),np.array(Z); v=tempo(O,Z,f); g=globals(); R=stellen(v,.03,.1); B=FA.bilder(n); L=[]
    for i in B:
        if L and i==L[-1][1]+1: L[-1][1]=i
        else: L.append([i,i])
    print(n,'steht noch:',' '.join(f'{a:.1f}-{b:.1f}' for a,b in R) or 'nirgends','| neu rechnen',len(B),'Bilder:',' '.join(f'{a}-{b}' for a,b in L)); return L
