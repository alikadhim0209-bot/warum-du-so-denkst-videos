"""Schuhe: Leisten aus dem Fuß (geglättetes Abstandsfeld), Schaft mit Kappen, Zunge, Schnürung; Sohle aus dem Umriss.
Stoffarten: 0 Schaft, 1 Kappen/Besatz, 2 Futter/Zunge, 3 Schnürsenkel, 4 Ösen/Schnalle, 7 Laufsohle, 5 Zwischensohle/Rahmen"""
from kleid_schnitte import *
from scipy.ndimage import gaussian_filter
from skimage import measure
RAST=.003
def feld(g):
    def f():
        k=KOERPER[g]; F=tri(quads('body')); F=F[(REST[F][:,:,0]>0).all(1)&(REST[F][:,:,1]<-3.2).all(1)]; F,b=kompakt(F); V,F=loop(k.P[b],F,1); lo=np.array([.055,-.03,-.10]); hi=np.array([.33,.40,.285]); n=np.ceil((hi-lo)/RAST).astype(int); X=np.stack(np.meshgrid(*[lo[c]+np.arange(n[c])*RAST for c in range(3)],indexing='ij'),-1); q=X.reshape(-1,3); import igl
        d=igl.signed_distance(q,V.astype(float),F.astype(np.int64))[0].reshape(n); w=igl.fast_winding_number(V.astype(float),F.astype(np.int64),q).reshape(n); d=abs(d)*np.where(w>.5,-1,1); return lo,X,d
    return merk(('fussfeld',g),f)
glmin=lambda a,b,k:(lambda h:b*(1-h)+a*h-k*h*(1-h))(np.clip(.5+.5*(b-a)/k,0,1))
def leisten(g,zugabe=.004,spitze=.010,zehen_h=.034,spitz=0.,schaft_weit=0.):
    lo,X,d=feld(g); k=KOERPER[g]; ze=k.u('ze_l'); fu=k.u('fu_l'); vorn_=X[d<0][:,2].max(); e=glmin(gaussian_filter(d,2.4),d+.0002,.004)-zugabe-schaft_weit*ss(.09,.20,X[...,1]); xm=lambda z:np.interp(z,[-.04,ze[2],vorn_],[fu[0]-.002,ze[0]+.012,ze[0]+(.006 if not spitz else -.002)]); c=np.array([xm(vorn_),.012,ze[2]+.018]); L=vorn_+spitze-c[2]; w=(.046 if g=='m' else .042); x=(X-c); hz=zehen_h-.012
    ex=2.5-spitz; r=(abs(x[...,0]/w)**ex+abs(x[...,2]/np.where(x[...,2]>0,L,.05))**ex)**(1/ex); ell=(np.sqrt(r*r+(x[...,1]/np.where(x[...,1]>0,hz+.004,.05))**2)-1)*.030
    f=glmin(e,ell,.012); return lo,X,f,xm,vorn_+spitze
def netz_aus(f,lo,F_=None):
    v,t,_,_=measure.marching_cubes(f,0.,spacing=(RAST,)*3); v=v+lo; t=t[:,::-1]; return v,t
def umriss(f,X,lo,aus,y0=.004,y1=.024,n=110):
    m=(X[0,:,0,1]>y0)&(X[0,:,0,1]<y1); p=gaussian_filter(f[:,m].min(1),1.2); K=max(measure.find_contours(p,aus),key=len)*RAST+lo[[0,2]]; K=K[:-1]; l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.vstack([K,K[:1]]),axis=0),axis=1))]; u=np.linspace(0,l[-1],n,endpoint=False); Z=np.vstack([K,K[:1]]); Q=np.c_[np.interp(u,l,Z[:,0]),np.interp(u,l,Z[:,1])]; from scipy.ndimage import gaussian_filter1d; Q=gaussian_filter1d(Q,1.6,axis=0,mode='wrap'); a=(Q[:,0]*np.roll(Q[:,1],-1)-np.roll(Q[:,0],-1)*Q[:,1]).sum(); return Q if a>0 else Q[::-1]
def sohle(Q,prof,boden,arten,n_oben=0):
    """prof: [(Versatz nach außen, y, folgt dem Boden 0..1)] von oben nach unten; boden(z)->Anhebung"""
    t=np.roll(Q,-1,0)-np.roll(Q,1,0); no=np.c_[t[:,1],-t[:,0]]; no/=np.linalg.norm(no,axis=1,keepdims=True); n=len(Q); X=[];U=[]; s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))]; h=0; alt=None
    for (o,y,b) in prof: q=Q+no*o; p=np.c_[q[:,0],np.broadcast_to(y,n)+b*boden(q[:,1]),q[:,1]]; h+=0 if alt is None else np.linalg.norm(p-alt,axis=1).mean(); alt=p; X.append(p);U.append(np.c_[s,np.full(n,-h)])
    F=[];A=[]
    for j in range(len(prof)-1):
        i=np.arange(n);q=(i+1)%n; F+=[np.c_[j*n+i,j*n+q,(j+1)*n+q],np.c_[j*n+i,(j+1)*n+q,(j+1)*n+i]]; A+=[arten[j]]*(2*n)
    X=np.vstack(X);U=np.vstack(U); r=X[-n:][:,[0,2]]; from matplotlib.path import Path; from scipy.spatial import Delaunay; pf=Path(np.vstack([r,r[:1]])); g=np.array([(x,z) for x in np.arange(r[:,0].min(),r[:,0].max(),.014) for z in np.arange(r[:,1].min(),r[:,1].max(),.014)]); g=g[pf.contains_points(g)]; g=g[cKDTree(r).query(g)[0]>.006]; al=np.vstack([r,g]); T=Delaunay(al).simplices; T=T[pf.contains_points(al[T].mean(1))]; m=len(X); y=prof[-1][1]; G=np.c_[g[:,0],y+prof[-1][2]*boden(g[:,1]),g[:,1]]; X=np.vstack([X,G]); U=np.vstack([U,g]); T=np.where(T<n,T+m-n,T-n+m); no2=np.cross(X[T[:,1]]-X[T[:,0]],X[T[:,2]]-X[T[:,0]]); T[no2[:,1]>0]=T[no2[:,1]>0][:,::-1]; F.append(T);A+=[7]*len(T); F=np.vstack(F)
    c=X-X.mean(0); 
    if (normalen(X,F)[:n*(len(prof)-1)]*np.tile(np.c_[no[:,0],0*no[:,0],no[:,1]],(len(prof)-1,1))).sum()<0: F[:2*n*(len(prof)-1)]=F[:2*n*(len(prof)-1)][:,::-1]
    return X,F,U,np.array(A)
class Schuh:
    def __init__(s,name,g): s.s=leerstueck(name,g,(.6,.7)); s.s.meta.update(art='schuh',blick=.08,blickhoehe=.42); s.g=g; s.f=Fertig(s.s)
    def dazu(s,X,F,U,art,dr=None,dn=None,glatt=8):
        k=KOERPER[s.g]; fi,b,_=naechste(k.P,TIGHTS,X); D=mische_skin(TIGHTS[fi],b); w=np.zeros(N,bool)
        L=laplace(F,len(X))
        for _ in range(glatt): D=D+(L@D-D)*.5
        si,sw=vier(D); art=np.broadcast_to(art,len(F)); s.f.netz(X,F,U,art,si=si,sw=sw,dr=dr,dn=dn); tausch=np.arange(NB)
        for i,n in enumerate(KN):
            if n.endswith('_l'): tausch[i]=KI[n[:-2]+'_r']
            elif n.endswith('_r'): tausch[i]=KI[n[:-2]+'_l']
        s.f.netz(X*[-1,1,1],F[:,::-1],U*[-1,1],art,si=tausch[si],sw=sw,dr=dr,dn=dn)
    def schaft(s,f,lo,offnung,zonen,linien,hoehe,dicke=.003,glatt=3,umschlag=.016):
        s.auf_=offnung
        """offnung(P)>0 behalten; linien: Nahtfelder [(f,wo)]; zonen(P_mitte)->Art"""
        v,t=netz_aus(np.where(True,f,f),lo); v,t,_=schneide(v,t,v[:,1]-.003,v)[:3]; v,t,_=schneide(v,t,offnung(v),v)[:3]
        v,t=neu_vernetzen(v,t,.0062); K=np.zeros((0,2),int); A=np.zeros((len(v),8)); L=laplace(t,len(v)); r=np.zeros(len(v),bool); r[np.unique(rand(t))]=1
        for _ in range(glatt): v=np.where(r[:,None],v,v+(L@v-v)*.5)
        for (fn,wo) in linien: v,t,A,k_=naht(v,t,A,fn(v),lambda A,P,wo=wo:wo(P)); K=k_ if not len(K) else np.vstack([K,k_])
        art=np.array([0]*len(t)) if zonen is None else zonen(v[t].mean(1))
        def abst(E):
            if not len(E): return np.full(len(v),9.)
            q=np.linspace(0,1,6)[:,None,None]; Q=(v[E[:,0]]*(1-q)+v[E[:,1]]*q).reshape(-1,3); return cKDTree(Q).query(v)[0]
        # Nahtkanten über Lage bestimmen (nachträgliche Teilung)
        dn=np.full(len(v),9.)
        for (fn,wo) in linien: w=wo(v); x=abs(fn(v)); z=w&(x<1e-7); dn=np.minimum(dn,cKDTree(v[z]).query(v)[0]) if z.any() else dn
        no=normalen(v,t); 
        if (no*(v-v.mean(0))).sum()<0: t=t[:,::-1]
        rr=rand(t); ob=v[rr].mean(1)[:,1]>.012; dr=abst(rr[ob]); U=np.c_[v[:,2],np.where(abs(no[:,1])>.7,v[:,0],v[:,1])]; X,F,UU=dicke_kante(v,t,U,dicke,umschlag,oben=lambda q:q[:,1].mean()>.012); extra=len(F)-len(t); s.dazu(X,F,UU,np.r_[art,np.full(extra,2)],dr=np.r_[dr,np.full(len(X)-len(v),9.)],dn=np.r_[dn,np.full(len(X)-len(v),9.)]); s.V,s.T=v,t; s.no=normalen(v,t); return s
    def first(s,z,seit=0.,hoch=.0):
        """Punkt auf dem Spann bei z, seit = seitlicher Abstand vom Kamm"""
        V=s.V; b=V[(abs(V[:,2]-z)<.006)]; x0=np.median(b[b[:,1]>b[:,1].max()-.004][:,0]); m=(abs(V[:,2]-z)<.008)&(s.no[:,1]>.05); W=V[m]; i=np.argsort(abs(W[:,0]-(x0+seit)))[:5]; p=W[i].mean(0); n=s.no[m][i].mean(0); n/=np.linalg.norm(n); return np.array([x0+seit,p[1],z])+n*hoch,n
    def schnuerung(s,zs,halb=.013,r=.0017,schleife=True,oesen=True,art=3):
        A_=[];
        for z in zs:
            for v in (1,-1):
                p,n=s.first(z,halb*v,.0010); A_.append(p)
                if oesen: ring=np.cross(n,[0,0,1.]); ring/=np.linalg.norm(ring); q=np.cross(n,ring); a=np.arange(12)/12*2*np.pi; X,F,U=roehre(np.vstack([p+(np.cos(a)[:,None]*ring+np.sin(a)[:,None]*q)*.0030,p+ring*.0030]),.0009,6); s.dazu(X,F,U,4,glatt=0)
        def zug(a,b,hoch): t=np.linspace(0,1,9)[:,None]; m=a+(b-a)*t; m[:,1]+=np.sin(t[:,0]*np.pi)*hoch; X,F,U=roehre(m,r,7); s.dazu(X*1.,F,U,art,glatt=0)
        n=len(zs)
        zug(A_[0],A_[1],.0035)
        for i in range(n-1): zug(A_[2*i],A_[2*i+3],.0035); zug(A_[2*i+1],A_[2*i+2],.0050)
        if schleife:
            c,nn=s.first(zs[-1]-.004,0,.0045)
            for v in (1,-1):
                q=np.array([(0,0,0),(.014,.006,.004),(.030,.002,.010),(.034,-.006,.016),(.026,-.004,.018),(.010,.001,.008),(0,0,0)])*[v,1,1]; X,F,U=roehre(glattpfad(c+q,26),r,7); s.dazu(X,F,U,art,glatt=0)
                q=np.array([(0,0,0),(.008,.002,.010),(.016,-.004,.024),(.022,-.012,.036)])*[v,1,1]; X,F,U=roehre(glattpfad(c+q,14),r,7); s.dazu(X,F,U,art,glatt=0)
            X,F,U=roehre(c+np.array([[-.004,.0,0],[0,.0015,0],[.004,.0,0]]),.0035,8); s.dazu(X,F,U,art,glatt=0)
    def fertig(s,tb):
        PM=KOERPER[s.g].P; Q=PM*[1,1,1]; Q[:,0]=abs(Q[:,0]); unter=(FELD[:,TB]>1.2)&(s.auf_(Q)>.0045); s.f.ausgabe(deck_extra=lambda z,P,n:unter|((REST[:,1]<-7.9)&(FELD[:,TB]>1.2)&unter)); return s.f
ansteig=lambda z0,z1,h:(lambda z:h*ss(z0,z1,z)**1.4)
def boden_art(g,vo,hacke=.0,spitze=.008,steg=(.045,.085)):
    ze=KOERPER[g].u('ze_l')[2]; return lambda z:spitze*np.clip((z-ze+.01)/(vo-ze+.01),0,1)**2+(hacke*ss(steg[0]-.012,steg[0]-.008,z)*(1-ss(steg[1],steg[1]+.035,z)) if hacke else 0)
def kragenlinie(z,pkt): return np.interp(z,[p[0] for p in pkt],[p[1] for p in pkt])
@schnitt('sneaker')
def sneaker(g):
    s=Schuh('sneaker',g); lo,X,f,xm,vo=leisten(g,.0055,.012,.040); kz=lambda P:kragenlinie(P[:,2],[(-.06,.083),(-.03,.076),(.0,.064),(.03,.066),(.06,.090),(.075,.105),(.085,.2)])-P[:,1]; ze=KOERPER[g].u('ze_l')[2]
    kap=lambda P:P[:,2]-(ze+.012-.9*np.maximum(0,P[:,1]-.02)*0)-1.2*(P[:,0]-xm(P[:,2]))**2/.05; fer=lambda P:P[:,2]-(-.008-.35*(P[:,1]-.02)); zu=lambda P:abs(P[:,0]-(xm(P[:,2])-.004))-.0135; oben_=lambda P:(P[:,1]>.040)&(P[:,2]>.048)&(P[:,2]<ze-.012)
    zon=lambda P:np.where((zu(P)<0)&(P[:,1]>.040)&(P[:,2]>.048)&(P[:,2]<ze-.012),2,np.where((kap(P)>0),1,np.where(fer(P)<0,1,0)))
    s.schaft(f,lo,kz,zon,[(kap,lambda P:P[:,2]>ze-.03),(fer,lambda P:P[:,2]<.03),(zu,oben_),(lambda P:P[:,2]-(ze-.012),lambda P:zu(P)<.001)],.1)
    s.schnuerung(np.linspace(ze-.024,.075,5),halb=.0155); Q=umriss(f,X,lo,.0015); b=boden_art(g,vo,0,.010); _sohle(s,Q,[(-.004,.0145,0),(.0012,.0140,0),(.0030,.011,0),(.0038,.004,.2),(.0050,-.006,.6),(.0050,-.015,1),(.0044,-.0155,1),(.0044,-.0195,1),(.002,-.0215,1)],b,[5,5,5,5,5,7,7,7]); return s.fertig(1.80)
def _sohle(s,Q,prof,b,arten): X,F,U,A=sohle(Q,prof,b,arten); s.dazu(X,F,U,A,glatt=4); return s
LEDERSOHLE=[(-.004,.007,0),(.0030,.0065,0),(.0040,.0050,0),(.0040,.0010,.1),(.0030,.0,.2),(.0030,-.006,.6),(.0028,-.016,1),(.0010,-.0175,1)]
@schnitt('halbschuh')
def halbschuh(g):
    s=Schuh('halbschuh',g); lo,X,f,xm,vo=leisten(g,.0040,.022,.033,spitz=.55); kz=lambda P:kragenlinie(P[:,2],[(-.06,.076),(-.03,.068),(.0,.056),(.03,.058),(.06,.082),(.072,.100),(.082,.2)])-P[:,1]; ze=KOERPER[g].u('ze_l')[2]
    kap=lambda P:P[:,2]-(ze+.016); bl=lambda P:P[:,2]-(ze-.030-1.9*np.maximum(0,.055-P[:,1])**1.0*.9); zu=lambda P:abs(P[:,0]-(xm(P[:,2])-.004))-.0085; o=lambda P:(P[:,1]>.040)&(P[:,2]>.048)&(P[:,2]<ze-.024)
    zon=lambda P:np.where((zu(P)<0)&o(P),2,np.where(kap(P)>0,1,0)); s.schaft(f,lo,kz,zon,[(kap,lambda P:P[:,2]>ze-.03),(bl,lambda P:(P[:,2]>.03)&(P[:,2]<ze+.01)&(P[:,1]<.075)),(zu,o)],.1); s.schnuerung(np.linspace(ze-.036,.070,4),halb=.0105,r=.0012); _sohle(s,umriss(f,X,lo,.0008),LEDERSOHLE,boden_art(g,vo,.007,.006),[5,5,5,5,7,7,7]); return s.fertig(1.80)
def stiefel_bau(name,g,hoehe,weit=.004,schnuer=True,sohle_=None,arten=None,kappe=True,spitze=.014,hacke=.008,luft=.0055,tb=1.7,zeh=.042):
    s=Schuh(name,g); s.s.meta.update(blick=.15,blickhoehe=.6); lo,X,f,xm,vo=leisten(g,luft,spitze,zeh,schaft_weit=weit); ze=KOERPER[g].u('ze_l')[2]; kz=lambda P:hoehe+.012*ss(-.05,.06,P[:,2])-P[:,1]; vorn_z=lambda P:P[:,2]>.030
    kap=lambda P:P[:,2]-(ze+.008); zu=lambda P:abs(P[:,0]-(np.where(P[:,1]>.09,KOERPER[g].u('fu_l')[0]-.004,xm(P[:,2])-.004)))-.0125; o=lambda P:vorn_z(P)&(P[:,1]>.045)&(P[:,2]<ze-.012); fer=lambda P:P[:,2]-(-.006-.25*(P[:,1]-.02))
    zon=lambda P:np.where((zu(P)<0)&o(P)&schnuer,2,np.where((kap(P)>0)&kappe,1,np.where((fer(P)<0)&(P[:,1]<.085)&kappe,1,0))); li=[]
    if kappe: li+=[(kap,lambda P:P[:,2]>ze-.03),(fer,lambda P:(P[:,2]<.03)&(P[:,1]<.085)),(lambda P:P[:,1]-.085,lambda P:fer(P)<.001)]
    if schnuer: li+=[(zu,o)]
    else: li+=[(lambda P:P[:,1]-(hoehe-.028),lambda P:P[:,1]>.1)]
    s.schaft(f,lo,kz,zon if kappe or schnuer else None,li,hoehe)
    if schnuer: vordere_schnuerung(s,hoehe,ze)
    _sohle(s,umriss(f,X,lo,.0012),sohle_ or [(-.004,.012,0),(.0035,.0115,0),(.0050,.0095,0),(.0050,.0040,0),(.0035,.0030,.2),(.0045,-.004,.6),(.0050,-.020,1),(.0045,-.027,1),(.002,-.0285,1)],boden_art(g,vo,hacke,.009),arten or [5,5,5,5,7,7,7,7]); return s.fertig(tb)
def vordere_schnuerung(s,hoehe,ze):
    V=s.V; no=s.no; pk=[]; lauf=[(z,None) for z in np.linspace(ze-.026,.078,4)]+[(None,y) for y in np.arange(.112,hoehe-.004,.026)]; A_=[]
    for z,y in lauf:
        for v in (1,-1):
            if y is None: p,n=s.first(z,.015*v,.001)
            else: m=(abs(V[:,1]-y)<.008)&(V[:,2]>.02); W=V[m]; x0=KOERPER[s.g].u('fu_l')[0]-.004; i=np.argsort(abs(W[:,0]-(x0+.015*v)))[:5]; p=np.array([x0+.015*v,y,W[i][:,2].mean()]); n=no[m][i].mean(0); n/=np.linalg.norm(n); p=p+n*.001
            A_.append((p,n)); ring=np.cross(n,[1.,0,0]); ring/=np.linalg.norm(ring); q=np.cross(n,ring); a=np.arange(10)/10*2*np.pi; X,F,U=roehre(np.vstack([p+(np.cos(a)[:,None]*ring+np.sin(a)[:,None]*q)*.0032,p+ring*.0032]),.0010,6); s.dazu(X,F,U,4,glatt=0)
    def zug(a,b,h): t=np.linspace(0,1,9)[:,None]; n=(a[1]+b[1]); n/=np.linalg.norm(n); m=a[0]+(b[0]-a[0])*t+n*np.sin(t*np.pi)*h; X,F,U=roehre(m,.0018,7); s.dazu(X,F,U,3,glatt=0)
    zug(A_[0],A_[1],.0035)
    for i in range(len(A_)//2-1): zug(A_[2*i],A_[2*i+3],.0035); zug(A_[2*i+1],A_[2*i+2],.0052)
    c=(A_[-1][0]+A_[-2][0])/2+[0,.0,.006]
    for v in (1,-1):
        q=np.array([(0,0,0),(.014,.004,.004),(.030,-.008,.006),(.030,-.018,.006),(.018,-.012,.007),(0,0,0)])*[v,1,1]; X,F,U=roehre(glattpfad(c+q,24),.0018,7); s.dazu(X,F,U,3,glatt=0); q=np.array([(0,0,0),(.007,-.014,.005),(.010,-.034,.007),(.012,-.050,.012)])*[v,1,1]; X,F,U=roehre(glattpfad(c+q,14),.0018,7); s.dazu(X,F,U,3,glatt=0)
@schnitt('stiefel')
def stiefel(g): return stiefel_bau('stiefel',g,.185)
@schnitt('schnuerstiefel')
def schnuerstiefel(g): return stiefel_bau('schnuerstiefel',g,.150,weit=.001,spitze=.018,zeh=.034,luft=.0042,sohle_=LEDERSOHLE,arten=[5,5,5,5,7,7,7],hacke=.007,kappe=True)
@schnitt('gummistiefel')
def gummistiefel(g): return stiefel_bau('gummistiefel',g,.330,weit=.016,schnuer=False,kappe=False,luft=.0075,tb=1.35,zeh=.044)
def fussbett(s,g,vo_plus=.008,dick=.020,arten=(5,5,5,7,7)):
    lo,X,f,xm,vo=leisten(g,.0035,vo_plus,.03); Q=umriss(np.where(X[...,1]<.02,f,9.),X,lo,.002,y0=-.002,y1=.016); b=boden_art(g,vo,.0,.006); X_,F,U,A=sohle(Q,[(-.001,-.0010,0),(.002,-.0020,0),(.003,-.006,.2),(.003,-dick*.6,.8),(.003,-dick,1),(.001,-dick-.002,1)],b,arten); s.dazu(X_,F,U,A,glatt=4); X2,F2,U2,A2=sohle(Q,[(-.0008,-.0011,0),(-.0009,-.0012,0)],lambda z:0*z,[2]); 
    F2=F2[A2==7][:,::-1]; s.dazu(X2+[0,.0004,0],F2,U2,2,glatt=4); return Q,vo,xm
def riemen(s,pf,breite,art=0,luft=.0035,**kw):
    X,F,U,D=band3d(s.g,pf,breite,luft=luft,dicke=.0022,h=.008,**kw); s.dazu(X,F,U,art,dr=D,glatt=2); return X
def strahl(Q,w):
    """straffer (konvexer) Radius um 0 für Winkel w; Q Punkte (n,2), w=0 entlang erster Achse"""
    v=np.linspace(-np.pi,np.pi,96,endpoint=False); u=np.max(np.outer(np.cos(v),Q[:,0])+np.outer(np.sin(v),Q[:,1]),1); c=np.cos(np.asarray(w)[:,None]-v[None]); return np.min(np.where((c>.2)&(u[None]>0),u[None]/np.maximum(c,.2),9),1)
def flaechenband(s,Pf,n,breite,laenge,art=0,quer=7,dicke=.0022,aus=None):
    """Band auf einer Fläche: Pf(t,w) -> Punkte (Längslage t 0..1, Querlage w in m); aus(P)->grobe Außenrichtung"""
    t=np.linspace(0,1,n); b=np.array([breite(x) for x in t]) if callable(breite) else np.full(n,breite); q=np.linspace(-.5,.5,quer); G=np.stack([Pf(t,b*x) for x in q],1); from scipy.ndimage import gaussian_filter1d; G=gaussian_filter1d(G,1.,axis=0,mode='nearest'); N_=np.cross(np.gradient(G,axis=0),np.gradient(G,axis=1)); N_/=np.linalg.norm(N_,axis=2,keepdims=True)+1e-9; o=aus(G); N_*=np.sign((N_*o).sum())
    prof=[(0,-.2)]+[(j,1. if 0<j<quer-1 else .6) for j in range(quer)]+[(quer-1,-.2)]; X=np.stack([G[:,j]+N_[:,j]*dicke*h for j,h in prof],1); m=len(prof); U=np.stack([np.c_[b*q[j],-t*laenge] for j,_ in prof],1).reshape(-1,2); D=np.stack([b*(.5-abs(q[j])) for j,_ in prof],1).ravel(); X=X.reshape(-1,3); i=(np.arange(n-1)[:,None]*m+np.arange(m-1)[None]).ravel(); F=np.vstack([np.c_[i,i+1,i+m+1],np.c_[i,i+m+1,i+m]])
    if (normalen(X,F)*np.repeat(N_[:,quer//2],m,0)).sum()<0: F=F[:,::-1]
    s.dazu(X,F,U,art,dr=D,glatt=2); return G,N_
def spannriemen(s,z0,schraeg,breite,luft=.0035,art=0,quer=7):
    """Riemen über den Spann von Sohle zu Sohle"""
    H=tights_fein(s.g)[0][:,:3]; H=H[(H[:,0]>0)&(H[:,1]<.13)]; W=H[abs(H[:,2]-z0)<.012]; cx=(W[:,0].min()+W[:,0].max())/2; y0=.006; hb=np.ptp(W[:,0])/2
    def Pf(t,w):
        a=-np.pi*.5+np.pi*t*1.; o=[]
        for ai,wi in zip(t,w):
            q=(ai-.5)*2; z=z0+schraeg*q+wi; m=abs(H[:,2]-z)<.007; Q=np.c_[H[m][:,1]-y0,H[m][:,0]-cx]; Q=np.vstack([Q,Q*[0,1]-[.012,0]]); r=strahl(Q,[(ai-.5)*np.pi*1.08])[0]+luft; v=(ai-.5)*np.pi*1.08; o.append((cx+r*np.sin(v),y0+r*np.cos(v),z))
        return np.array(o)
    return flaechenband(s,Pf,28,breite,.16,art,quer,aus=lambda G:G-np.array([cx,y0,z0]))
@schnitt('sandalen')
def sandalen(g):
    s=Schuh('sandalen',g); fussbett(s,g); ze=KOERPER[g].u('ze_l')[2]
    spannriemen(s,ze-.004,-.010,.026); spannriemen(s,ze-.058,-.008,.024)
    fu=KOERPER[g].u('fu_l'); y=.084; H=tights_fein(g)[0][:,:3]; H=H[(H[:,0]>0)&(H[:,1]<.2)&(np.hypot(H[:,0]-fu[0],H[:,2]-fu[2])<.078)]; c=fu[[0,2]]-[0,.008]
    def Pt(w,yy):
        o=[]
        for a,h in zip(w,yy): m=abs(H[:,1]-h)<.007; Q=H[m][:,[2,0]]-c[::-1]; r=strahl(Q,[a])[0]+.0035; o.append((c[0]+r*np.sin(a),h,c[1]+r*np.cos(a)))
        return np.array(o)
    aus=lambda G:(G-np.array([c[0],0,c[1]]))*[1,0,1]; G,N_=flaechenband(s,lambda t,w:Pt((t-.5)*2*np.pi*1.02,y+.012*np.cos((t-.5)*2*np.pi)+w),44,.018,.26,aus=aus)
    for v in (1,-1): flaechenband(s,lambda t,w:Pt(v*1.75+w/.036,-.002+t*(y-.004)),12,.018,.09,aus=aus,dicke=.0016)
    i=44//2+8; p=G[i,3]; n=N_[i,3]; q=G[i+1,3]-G[i-1,3]; q/=np.linalg.norm(q); h=np.array([0,1.,0]); K=np.array([p+n*.004+q*a_+h*b_ for a_,b_ in ((-.008,.011),(.008,.011),(.008,-.011),(-.008,-.011))]); X,F,U=roehre(glattpfad(K,18,zu=True),.0015,6); s.dazu(X,F,U,4,glatt=0); X,F,U=roehre(np.array([p+n*.0045-q*.007,p+n*.005+q*.009]),.0010,5); s.dazu(X,F,U,4,glatt=0); return _offen(s)
def _offen(s): s.f.ausgabe(deck_extra=lambda z,P,n:np.zeros_like(z)); return s.f
@schnitt('badelatschen')
def badelatschen(g):
    s=Schuh('badelatschen',g); fussbett(s,g,dick=.022); ze=KOERPER[g].u('ze_l')[2]; spannriemen(s,ze-.028,-.010,lambda t:.060+.014*np.sin(t*np.pi),quer=11); return _offen(s)
@schnitt('ballerinas','w')
def ballerinas(g):
    s=Schuh('ballerinas',g); lo,X,f,xm,vo=leisten(g,.0038,.012,.028,spitz=.3); ze=KOERPER[g].u('ze_l')[2]; kz=lambda P:np.maximum(kragenlinie(P[:,2],[(-.06,.062),(-.03,.054),(.0,.034),(.05,.030),(ze-.01,.030),(ze+.004,.030)])-P[:,1],(P[:,2]-(ze+.004))*1.); s.schaft(f,lo,kz,None,[],.06,dicke=.0010,umschlag=.005); p,n=s.first(ze+.010,0,.003)
    for v in (1,-1): X_,F,U=roehre(glattpfad(p+np.array([(0,0,0),(.010,.003,-.004),(.016,.0,.0),(.010,.001,.005),(0,0,0)])*[v,1,1],18),.0016,6); s.dazu(X_,F,U,1,glatt=0)
    _sohle(s,umriss(f,X,lo,.0002),[(-.004,.004,0),(.0015,.003,0),(.002,-.001,0),(.002,-.009,1),(.001,-.0105,1)],boden_art(g,vo,.003,.004),[7,7,7,7]); return s.fertig(1.86)
if __name__=='__main__': haupt()
