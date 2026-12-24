"""Zubehör, das am Körper liegt: Krawatte, Fliege, Schal, Uhr, Handschuhe, Rucksack, Orden-freie Teile. Kopfteile: zubehoer.js"""
from kleid_schnitte import *
def frei(name,g,blick=1.25,hoehe=.9): s=leerstueck(name,g,(.6,.7)); s.meta.update(art='beiwerk',blick=blick,blickhoehe=hoehe); return Fertig(s)
def vorderlinie(g,y,x=0.): H=tights_fein(g)[0][:,:3]; return np.array([H[(abs(H[:,1]-v)<.012)&(abs(H[:,0]-x)<.03)][:,2].max() for v in y])
def starr(name,n): i=np.zeros((n,4),int); i[:,0]=KI[name]; w=np.zeros((n,4)); w[:,0]=1; return i,w
def ei(cx,r,n=(16,10),ex=(1,1)):
    """Superellipsoid um cx mit Halbachsen r"""
    u=np.arange(n[0])/n[0]*2*np.pi; v=np.linspace(-np.pi/2,np.pi/2,n[1]); p=lambda c,e:np.sign(c)*abs(c)**e; X=np.array([[p(np.cos(b),ex[1])*p(np.cos(a),ex[0]),p(np.sin(b),ex[1]),p(np.cos(b),ex[1])*p(np.sin(a),ex[0])] for b in v for a in u]); F=[]
    for j in range(n[1]-1):
        i=np.arange(n[0]);q=(i+1)%n[0]; F+=[np.c_[j*n[0]+i,(j+1)*n[0]+q,j*n[0]+q],np.c_[j*n[0]+i,(j+1)*n[0]+i,(j+1)*n[0]+q]]
    F=np.vstack(F); U=np.c_[np.tile(u,n[1])*r[0],np.repeat(v,n[0])*r[1]]; P=X*r+cx; a=np.linalg.norm(np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]),axis=1); return P,F[a>1e-12],U
@schnitt('krawatte')
def krawatte(g):
    f=frei('krawatte',g); H=hals(g); y0=zu_m(g,5.12)+.046; y=np.linspace(y0,zu_m(g,1.05),12); z=vorderlinie(g,np.minimum(y,zu_m(g,4.9))); z=np.maximum.accumulate(z[::-1])[::-1]*.35+z*.65; z[0]=z[1]-.012; L=y0-y[-1]
    b=lambda t:np.interp(t,[0,.06,.80,.915,1.],[.030,.034,.082,.088,.002]); X,F,U,D=band3d(g,np.c_[0*y,y,z+.014],b,dicke=.0030,h=.012,quer=11,anlegen=False,norm=[0,0,1.],woelb=.0015); f.netz(X,F,U,0,dr=D)
    X,F,U=ei((0,y0-.004,z[0]+.020),(.019,.0205,.0125),ex=(.8,.6)); X[:,0]*=1+.42*(X[:,1]-y0)/.02; f.netz(X,F,U,0); ph=np.linspace(-np.pi+.2,np.pi-.2,30); f.ausgabe(deck_abst=9); return f
@schnitt('fliege')
def fliege(g):
    f=frei('fliege',g); y0=zu_m(g,5.22)+.034; z=vorderlinie(g,[zu_m(g,4.95)])[0]+.014
    for v in (1,-1):
        n=14; u=np.linspace(0,1,n); rows=[]
        for w in np.linspace(-1,1,9): h=.010+.022*ss(0,.8,u)+.004*np.sin(u*6); rows.append(np.c_[(.006+.056*u)*v,y0+w*h,z+.004+.007*np.sin(np.pi*u)*(1-w*w*.6)+.0016*np.cos(w*9)*(1-u)])
        R=np.array(rows); a,b,_=R.shape; i=(np.arange(a-1)[:,None]*b+np.arange(b-1)[None]).ravel(); F=np.vstack([np.c_[i,i+1,i+b+1],np.c_[i,i+b+1,i+b]]); P=R.reshape(-1,3); F=F if normalen(P,F)[:,2].mean()>0 else F[:,::-1]; A,B,C=dicke_kante(P,F,P[:,:2],.003,.008); f.netz(A,B,C,0)
    X,F,U=ei((0,y0,z+.009),(.0095,.0125,.0085),ex=(.7,.6)); f.netz(X,F,U,0); f.ausgabe(deck_abst=9); return f
@schnitt('halstuch')
def halstuch(g):
    """kleines Seidentuch, seitlich geknotet"""
    f=frei('halstuch',g); H=hals(g); n=60; ph=np.linspace(-np.pi,np.pi,n)+.45; h=.012-.026*np.cos(ph); r=H.radius(ph,h)+.0085; P=s_punkte(H,ph,h,r); P[-1]=P[0]; X,F,U=roehre(P,.0105,14); m=len(X); c=np.vstack([np.repeat(P,14,0),X])[:m]; e=X-c; ax=(e@H.a)[:,None]*H.a; X=c+ax*1.25+(e-ax)*.55*(1+.25*np.sin(np.tile(np.arange(14)/14*2*np.pi*3,n+1)[:m]))[:,None]; f.netz(X,F,U,0)
    k=s_punkte(H,np.array([.45]),np.array([-.012]),H.radius(np.array([.45]),np.array([-.012]))+.016)[0]; X,F,U=ei(k,(.0115,.0125,.0095),ex=(.8,.7)); f.netz(X,F,U,0)
    for v,l,w0 in ((1,.075,.35),(-1,.062,-.55)):
        t=np.linspace(0,1,11); R=[]
        for q in np.linspace(-1,1,9): b=.005+.021*ss(0,.9,t); d=np.array([np.sin(w0),-np.cos(w0),0]); s_=np.array([np.cos(w0),np.sin(w0),0]); R.append(k+np.outer(t*l*(1-.18*abs(q)*t),d)+np.outer(q*b,s_)+np.outer(-.010*t+.0035*np.sin(q*5+1)*t+.002,[0,0,1.]))
        R=np.array(R); a,b,_=R.shape; i=(np.arange(a-1)[:,None]*b+np.arange(b-1)[None]).ravel(); F=np.vstack([np.c_[i,i+1,i+b+1],np.c_[i,i+b+1,i+b]]); P2=R.reshape(-1,3); F=F if normalen(P2,F)[:,2].mean()>0 else F[:,::-1]; A,B,C=dicke_kante(P2,F,P2[:,:2],.0016,.006); f.netz(A,B,C,0)
    f.ausgabe(deck_abst=9); return f
@schnitt('schal')
def schal(g):
    f=frei('schal',g); H=hals(g); n=72; ph=np.linspace(-np.pi,np.pi,n)
    for (h0,r0,rr,ph0) in ((.004,.022,.027,0.),(.034,.019,.023,2.)):
        h=h0+.012*np.cos(ph+ph0)-.020*np.cos(ph); r=H.radius(ph,h)+r0; P=s_punkte(H,ph,h,r); P[-1]=P[0]; X,F,U=roehre(P,rr*(1+.10*np.sin(ph*5+ph0)*np.sin(ph/2)**2),14); 
        c=np.repeat(P,14,0); m=len(c); e=X[:m]-c; w=np.arctan2((e*H.a).sum(1),np.linalg.norm(e-((e@H.a)[:,None])*H.a,axis=1)); X[:m]=c+e*(1+.10*np.sin(np.tile(np.arange(14)/14*2*np.pi,n)*3+np.repeat(ph,14)*2))[:,None]*np.array([1,1.15,1]); f.netz(X,F,U*[1,1],0)
    y0=zu_m(g,5.0)+.075; 
    for v,l in ((1,.42),(-1,.34)):
        y=np.linspace(y0,y0-l,10); z=vorderlinie(g,np.minimum(y,zu_m(g,4.95)),.05*v); z=np.maximum.accumulate(z[::-1])[::-1]; X,F,U,D=band3d(g,np.c_[(.030+.045*np.linspace(0,1,10))*v,y,z+.016+.010*(v>0)],lambda t:.085+.040*t,dicke=.011,h=.012,quer=13,anlegen=False,norm=[.12*v,0,1.],woelb=.006); X[:,2]+=.004*np.sin(X[:,0]*170); f.netz(X,F,U,0,dr=D)
        for i in range(12): x=X[-15:][1+i]; k=np.array([x,x-[0,.022,-.002],x-[.002*(i%3-1),.045,0]]); A,B,C=roehre(k,.0022,5); f.netz(A,B,C,1)
    f.ausgabe(deck_abst=9); return f
@schnitt('uhr')
def uhr(g):
    f=frei('uhr',g,.95,.35); k=KOERPER[g]; a,b=k.u('ua_l'),k.u('ha_l'); d=(b-a)/np.linalg.norm(b-a); c=b-d*.030; H=tights_fein(g)[0][:,:3]; q=H-c; l=q@d; m=(abs(l)<.012)&(np.linalg.norm(q,axis=1)<.07); Q=q[m]-np.outer(l[m],d); hand=k.P[np.unique(quads('body'))]; 
    # Handrücken: Normale der Handfläche aus Fingergrundgelenken
    z2,z5=k.u('zei1_l'),k.u('kle1_l'); no=np.cross(z2-b,z5-b); no-=d*(no@d); no/=np.linalg.norm(no); no*=1 if no[0]+no[1]>0 else -1; e=np.cross(d,no); w=np.linspace(0,2*np.pi,33); rad=[max(((Q@(np.cos(x)*no+np.sin(x)*e))).max(),.018) for x in w]; from scipy.ndimage import gaussian_filter1d; rad=gaussian_filter1d(rad,1.2,mode='wrap')+.0025
    P=c+np.outer(rad*np.cos(w),no)+np.outer(rad*np.sin(w),e); N_=np.outer(np.cos(w),no)+np.outer(np.sin(w),e); X,F,U,D=band3d(g,P,.018,dicke=.0024,h=.006,anlegen=False,norm=lambda p:(lambda i:N_[i])(cKDTree(P).query(p)[1]))
    si,sw=starr('ua_l',len(X)); i2=np.full(4,0); W=lambda n:(np.tile([KI['ua_l'],KI['ha_l'],0,0],(n,1)),np.tile([.55,.45,0,0],(n,1))); i,s_=W(len(X)); f.netz(X,F,U,6,dr=D,si=i,sw=s_)
    m0=c+no*(rad[0]+.0015); 
    def scheibe(r,h0,h1,art,seg=36,prof=None):
        pr=prof or [(r,h0),(r,h1*.8+h0*.2),(r*.95,h1),(0,h1)]; t=np.arange(seg)/seg*2*np.pi; X=np.vstack([m0+no*h+q*(np.cos(t)[:,None]*d+np.sin(t)[:,None]*e) for q,h in pr[:-1]]+[(m0+no*pr[-1][1])[None]]); F=[]; j=np.arange(seg);q=(j+1)%seg
        for z in range(len(pr)-2): F+=[np.c_[z*seg+j,z*seg+q,(z+1)*seg+q],np.c_[z*seg+j,(z+1)*seg+q,(z+1)*seg+j]]
        F.append(np.c_[(len(pr)-2)*seg+j,(len(pr)-2)*seg+q,np.full(seg,len(X)-1)]); F=np.vstack(F); F=F if ((normalen(X,F)[-1])@no)>0 else F[:,::-1]; i,s_=W(len(X)); f.netz(X,F,X[:,:2],art,si=i,sw=s_)
    scheibe(.0195,-.002,.0075,4,prof=[(.0195,-.002),(.0200,.004),(.0185,.0078),(.0168,.0080),(.0165,.0066),(0,.0066)]); scheibe(.0164,.0060,.0069,1)
    for (wi,l,b_) in ((.9,.009,.0011),(3.6,.0135,.0008)): r=np.cos(wi)*d+np.sin(wi)*e; X,F,U=roehre(np.array([m0+no*.0073-r*.002,m0+no*.0073+r*l]),b_,5); i,s_=W(len(X)); f.netz(X,F,U,2,si=i,sw=s_)
    for z in range(12): r=np.cos(z*np.pi/6)*d+np.sin(z*np.pi/6)*e; X,F,U=roehre(np.array([m0+no*.0070+r*.0135,m0+no*.0070+r*.0155]),.0005,4); i,s_=W(len(X)); f.netz(X,F,U,2,si=i,sw=s_)
    f.ausgabe(deck_abst=9); return f
def handschuh_bau(name,g,dicke,stulpe,rippe=True,weit=0.):
    f=frei(name,g,.95,.5); k=KOERPER[g]; Fb=tri(quads('body')); m=(FELD[Fb][:,:,TA]>1.55).all(1); F0=Fb[m]; F,b=kompakt(F0); V,F1=loop(np.c_[k.P[b],FELD[b]],F,1); no=normalen(V[:,:3],F1); ta=V[:,3+TA]; P=V[:,:3]+no*(dicke+weit*ss(2.0,1.8,ta))[:,None]; P,F1,A=schneide(P,F1,ta-stulpe,np.c_[V,no]); L=laplace(F1,len(P))
    for _ in range(3): P=P+(L@P-P)*.4+0
    n2=normalen(P,F1); P=P+n2*.0008; ta=A[:,3+TA]; vz=P[:,0]>0; 
    r=rand(F1); d=cKDTree(P[r].mean(1)).query(P)[0]; fm=P[F1].mean(1); dm=cKDTree(P[r].mean(1)).query(fm)[0]; art=np.where((dm<.020)&rippe,1,0); U=np.where((abs(n2[:,1])>.6)[:,None],P[:,[0,2]],P[:,[1,2]]); X,F,UU=dicke_kante(P,F1,U,.0016,.010); fi,ba,_=naechste(k.P,F0,X); D=mische_skin(F0[fi],ba); L=laplace(F,len(X))
    for _ in range(2): D=D+(L@D-D)*.5
    si,sw=vier(D); f.netz(X,F,UU,np.r_[art,np.full(len(F)-len(F1),1)],dr=np.r_[d,np.full(len(X)-len(P),9.)],si=si,sw=sw,tri_=F0); f.ausgabe(deck_extra=lambda z,P,n:z|(FELD[:,TA]>stulpe+.05)); return f
@schnitt('handschuhe')
def handschuhe(g): return handschuh_bau('handschuhe',g,.0022,1.86)
@schnitt('arbeitshandschuhe')
def arbeitshandschuhe(g): return handschuh_bau('arbeitshandschuhe',g,.0034,1.72,weit=.010)
@schnitt('rucksack')
def rucksack(g):
    f=frei('rucksack',g); H=tights_fein(g)[0][:,:3]; y0,y1=zu_m(g,1.35),zu_m(g,5.25); ym=(y0+y1)/2; zb=H[(abs(H[:,1]-ym)<.12)&(abs(H[:,0])<.12)][:,2].min(); B=(lambda P,F,U,art,dr=None:(lambda q:f.netz(P,F,U,art,dr=dr,si=q[0],sw=q[1]))(starr('brust',len(P))))
    kiste=lambda c,r,ex=(.42,.36),n=(44,26):ei(c,r,n,ex); hh=(y1-y0)/2; X,F,U=kiste((0,ym,zb-.078),(.150,hh,.078)); t=(X[:,1]-ym)/hh; X[:,2]+=.016*ss(.3,1,t)*(X[:,2]<zb-.05); X[:,0]*=1-.10*ss(.2,1,t); U=np.where((abs(normalen(X,F)[:,2])>.5)[:,None],X[:,[0,1]],X[:,[2,1]]); B(X,F,U,0)
    X,F,U=kiste((0,ym-hh*.34,zb-.158),(.118,hh*.46,.034),n=(36,18)); B(X,F,X[:,:2],1)
    # Reißverschlüsse und Griff
    w=np.linspace(-.35,np.pi+.35,40); p=lambda c,e:np.sign(c)*abs(c)**e; Z=np.c_[.1405*p(np.cos(w),.42)*(1-.05*ss(0,1,np.sin(w))),ym+hh*.955*p(np.sin(w),.42),np.full(40,zb-.112)]; Z=Z[Z[:,1]>ym-hh*.45]; Xz,Fz,Uz=roehre(Z*[1.012,1.012,1]-[0,ym*.012,0],.0038,7); B(Xz,Fz,Uz,4)
    X,F,U=roehre(np.array([(-.085,ym-hh*.02,zb-.186),(0,ym+hh*.01,zb-.190),(.085,ym-hh*.02,zb-.186)]),.0034,7); B(X,F,U,4)
    X,F,U=roehre(glattpfad(np.array([(-.035,y1-.012,zb-.05),(-.028,y1+.022,zb-.048),(.028,y1+.022,zb-.048),(.035,y1-.012,zb-.05)]),18),.0055,8); B(X,F,U,2)
    for v in (1,-1):
        sx=.100; ys=H[(abs(H[:,0]-sx*v)<.012)][:,1].max(); zs=H[(abs(H[:,0]-sx*v)<.012)&(H[:,1]>ys-.006)][:,2].mean(); fr=lambda x,y:H[(abs(H[:,0]-x*v)<.02)&(abs(H[:,1]-y)<.02)][:,2].max(); ru=lambda x,y:H[(abs(H[:,0]-x*v)<.02)&(abs(H[:,1]-y)<.02)][:,2].min(); ya=zu_m(g,3.1); rx=H[(abs(H[:,1]-ya)<.015)&(H[:,0]>0)&(H[:,0]<.24)&(armseite(tights_fein(g)[0][:,3:])<-.05)][:,0].max()
        pf=[(.060*v,ys-.050,ru(.06,ys-.05)),(sx*.97*v,ys+.002,zs),(.112*v,ys-.075,fr(.112,ys-.075)),(.122*v,ys-.16,fr(.118,ys-.16)),(rx*v,ya+.012,.02),(.135*v,ya-.05,ru(.13,ya-.05)),(.10*v,y0+.05,ru(.10,y0+.05)-.012)]; bandnetz(f,2,pf,lambda t:np.interp(t,[0,.1,.52,.60,1],[.045,.058,.056,.026,.026]),luft=.013,dicke=.0085,h=.012,quer=9)
    f.ausgabe(deck_abst=9); return f
if __name__=='__main__': haupt()
