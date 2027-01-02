"""Schattenspiel auf dem Zeltsegel (2D, reine Rechnung): Lichtdurchlass-Bild T(u,z,3). Masse in Metern auf der Bezugsebene hinter den Figuren.
Aus dem Schatten des Helden werden Schiff, Maul und Menschen, aus Maras Schatten waechst das Ungeheuer."""
import numpy as np,cv2,math
U0,U1,Z0,Z1=-3.3,3.3,-.35,5.75; PX=150; BW,BH=int((U1-U0)*PX),int((Z1-Z0)*PX); SH=5
DUNKEL=np.array((.120,.070,.135),np.float32)                       # so viel Licht kommt durch den tiefsten Schatten
def sst(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def px(P): P=np.asarray(P,np.float64).reshape(-1,2); return np.round(np.stack([(P[:,0]-U0)*PX-.5,(Z1-P[:,1])*PX-.5],1)*(1<<SH)).astype(np.int32)
def leer(): return np.zeros((BH,BW),np.uint8)
def poly(M,P,v=255): cv2.fillPoly(M,[px(P)],int(v),cv2.LINE_AA,SH); return M
def kreis(M,u,z,r,v=255): c=px([(u,z)])[0]; cv2.circle(M,(int(c[0]),int(c[1])),max(1,int(r*PX*(1<<SH))),int(v),-1,cv2.LINE_AA,SH); return M
def glatt(P,n=40):
    """weiche Kurve durch Punkte (Catmull-Rom)"""
    P=np.asarray(P,float); Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]); t=np.linspace(0,len(P)-1-1e-9,n); i=t.astype(int); f=(t-i)[:,None]; a,b,c,d=Q[i],Q[i+1],Q[i+2],Q[i+3]; return .5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f**3)
def zug(M,P,R,v=255,n=40):
    """geschwungener Strich mit wechselnder Dicke"""
    P=glatt(P,n) if len(P)>2 else np.linspace(P[0],P[-1],n); R=np.interp(np.linspace(0,1,n),np.linspace(0,1,len(R)),R); T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]+1e-9; N=np.stack([-T[:,1],T[:,0]],1)*R[:,None]; poly(M,np.vstack([P+N,(P-N)[::-1]]),v); kreis(M,*P[0],R[0],v); kreis(M,*P[-1],R[-1],v) if R[-1]>.004 else 0; return M
def dreh(P,a,um=(0,0)): c,s=math.cos(a),math.sin(a); P=np.asarray(P,float)-um; return P@np.array([[c,s],[-s,c]])+um
def sdf(M): m=M>127; return cv2.distanceTransform((~m).astype(np.uint8),cv2.DIST_L2,5)-cv2.distanceTransform(m.astype(np.uint8),cv2.DIST_L2,5)
def morph(A,B,k):
    """Umriss A wird weich zu Umriss B"""
    if k<=.001: return A
    if k>=.999: return B
    kl=lambda M: cv2.resize(M,(BW//2,BH//2),interpolation=cv2.INTER_AREA); D=sdf(kl(A))*(1-k)+sdf(kl(B))*k; D=cv2.resize(D,(BW,BH),interpolation=cv2.INTER_CUBIC)*2; return (np.clip(.5-D*.5,0,1)*255).astype(np.uint8)
def weich(M,r): return cv2.GaussianBlur(M,(0,0),r)
def schmelze(M,r=6.,s=.5):
    """Teile wachsen organisch ineinander"""
    q=cv2.resize(M,(BW//2,BH//2),interpolation=cv2.INTER_AREA); b=cv2.GaussianBlur(q.astype(np.float32)/255,(0,0),r/2); b=cv2.resize(b,(BW,BH),interpolation=cv2.INTER_CUBIC); return (np.clip((b-s)*r*1.1+.5,0,1)*255).astype(np.uint8)
# ------------------------------------------------------------------ Umriss der echten Figuren
def umriss(T_,L,R):
    """T_: Liste von (Punkte Nx3, Flaechen als Liste/Array), L: Lampe, R: Lage der Bezugsebene (y)"""
    M=leer()
    for P,F in T_:
        k=(R-L[1])/np.maximum(P[:,1]-L[1],.06); q=np.stack([L[0]+(P[:,0]-L[0])*k,L[2]+(P[:,2]-L[2])*k],1); q=px(q)
        for f in F: cv2.fillConvexPoly(M,q[f],255,cv2.LINE_8,SH)
    M=cv2.morphologyEx(M,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7))); return (np.clip((cv2.GaussianBlur(M.astype(np.float32)/255,(0,0),1.7)-.5)*1.9+.5,0,1)*255).astype(np.uint8)          # glatter Rand ohne Treppen
def wurf(p,L,R): k=(R-L[1])/max(p[1]-L[1],.06); return np.array((L[0]+(p[0]-L[0])*k,L[2]+(p[2]-L[2])*k))
# ------------------------------------------------------------------ kleine Leute
def mensch(M,u,z,h,ph,ri=1,art=0,arm=None,sitz=False,v=255):
    """Laeufer im Profil, Fuss bei (u,z), Groesse h, Schrittphase ph (Bogenmass), ri: Blickrichtung"""
    f=lambda x,y: (u+ri*x*h,z+y*h); b=.5; wi=abs(math.sin(ph))*.012; hu=(0,.50-wi)
    for s_ in(0,1):
        a=math.sin(ph+s_*math.pi)*.42; kn=max(0,math.cos(ph+s_*math.pi))*.55; k=(hu[0]+.24*math.sin(a),hu[1]-.24*math.cos(a)); e=(k[0]+.25*math.sin(a-kn),k[1]-.25*math.cos(a-kn)); zug(M,[f(*hu),f(*k),f(*e)],[.048*h,.040*h,.028*h],v,14); zug(M,[f(*e),f(e[0]+.075,e[1]+.002)],[.026*h,.018*h],v,6)
    bue=.10 if art==2 else .03; sch=(bue,.80-wi); rock=art in(1,4)
    poly(M,[f(-.10 if not rock else -.15,.47 if not rock else .22),f(.10 if not rock else .16,.47 if not rock else .22),f(sch[0]+.085,sch[1]),f(sch[0]+.03,sch[1]+.045),f(sch[0]-.06,sch[1]+.035),f(sch[0]-.10,sch[1]-.03)],v); kreis(M,*f(sch[0]+.03,sch[1]+.125),.078*h,v); zug(M,[f(sch[0]+.01,sch[1]+.0),f(sch[0]+.02,sch[1]+.10)],[.035*h,.035*h],v,5)
    if art in(1,4): zug(M,[f(sch[0]+.0,sch[1]+.19),f(sch[0]-.08,sch[1]+.12),f(sch[0]-.10,sch[1]-.06)],[.03*h,.05*h,.012*h],v,12)     # langes Haar
    if art==2: zug(M,[f(.20+.03*math.sin(ph),.0),f(.22,.56)],[.014*h,.014*h],v,6); zug(M,[f(sch[0],sch[1]-.03),f(.14,.60),f(.22,.55)],[.032*h,.026*h,.02*h],v,10)            # Stock
    if art==3: poly(M,[f(-.13,.52),f(-.26,.60),f(-.25,.84),f(-.08,.86)],v)                                                              # Buendel auf dem Ruecken
    if art==4: kreis(M,*f(.13,.66),.075*h,v); kreis(M,*f(.17,.745),.05*h,v)                                                             # Kind im Arm
    if arm is not None: zug(M,[f(sch[0],sch[1]-.03),((f(sch[0],sch[1])[0]+arm[0])/2,(f(sch[0],sch[1])[1]+arm[1])/2-.05*h),arm],[.030*h,.026*h,.018*h],v,12)
    elif art!=2:
        for s_ in(0,1): a=math.sin(ph+s_*math.pi)*-.55; k=(sch[0]+.15*math.sin(a),sch[1]-.04-.15*math.cos(a)); zug(M,[f(sch[0],sch[1]-.04),f(*k),f(k[0]+.14*math.sin(a+.5),k[1]-.14*math.cos(a+.5))],[.032*h,.027*h,.018*h],v,10)
    return M
# ------------------------------------------------------------------ Szene 1: Sturm
def welle(t,z,a,l,v,ph,spitz=.55):
    u=np.linspace(U0-.1,U1+.1,420); x=(u-v*t)*2*math.pi/l+ph; y=z+a*(np.sin(x)+.34*np.sin(2*x-.9)+.18*np.sin(3.3*x+t*1.7+ph))+a*spitz*np.maximum(0,np.sin(x))**4; return u,y
def sturm(t,bruch=2.75):
    """t ab Beginn der Szene. -> (Masken: hinten, mitte, vorn/Schiff), Blitz"""
    hi,mi,vo=leer(),leer(),leer(); cu=.55; u,y=welle(t,1.34,.10,2.1,.75,0.); zs=float(np.interp(cu,u,y)); st_=float(np.interp(cu+.5,u,y)-np.interp(cu-.5,u,y)); ro=math.atan(st_)*.9+.05*math.sin(t*2.3)
    u2,y2=welle(t,1.62,.09,1.7,.45,1.3); poly(hi,np.vstack([np.stack([u2,y2],1),[(U1+.1,Z0),(U0-.1,Z0)]]))
    S=lambda P: dreh(np.asarray(P,float)+(cu,zs),ro,(cu,zs)); c0=np.array((cu,zs))
    rumpf=[(-1.02,.44),(-.98,.34),(-.80,.02),(-.45,-.26),(.45,-.28),(.84,-.02),(1.12,.40),(1.34,.60),(1.30,.64),(1.02,.47),(.60,.30),(-.42,.27),(-.52,.44)]; poly(vo,S(glatt(rumpf+[rumpf[0]],90)))
    poly(vo,S([(-1.0,.42),(-.54,.42),(-.56,.62),(-.98,.62)])); [poly(vo,S([(-.94+k*.14,.47),(-.86+k*.14,.47),(-.86+k*.14,.57),(-.94+k*.14,.57)]),0) for k in range(3)]       # Heck mit Fenstern
    zug(vo,S([(1.1,.50),(1.62,.86)]),[.03,.012],255,6)
    b=max(0,t-bruch); kn=.95; w=-min(1.75,.9*b*b*2.1) if b else 0.; zug(vo,S([(.06,.2),(.07,kn)]),[.046,.036],255,6)
    obe=lambda P: S(dreh(np.asarray(P,float)+(.0,0),w,(.07,kn))+(0.,-.25*b*b if b else 0))
    zug(vo,obe([(.07,kn),(.08,2.02)]),[.036,.018],255,6)
    bau=.16*math.sin(t*3.1)+.30; segel=glatt([(-.52,1.84),(.10,1.86),(.66,1.82),(.60+bau*.9,1.52),(.52+bau,1.22),(.44,1.00),(.05,1.05),(-.40,1.00),(-.44+bau*.35,1.40),(-.52,1.84)],80); SM=leer(); poly(SM,obe(segel))
    for a,b_,c in(((-.20,1.52),(.12,1.62),(.06,1.28)),((.34,1.30),(.52,1.44),(.46,1.14)),((-.36,1.16),(-.18,1.20),(-.24,1.02))): poly(SM,obe([a,b_,c]),0)                 # Risse
    zug(SM,obe([(-.56,1.86),(.70,1.85)]),[.022,.022],255,6); vo=np.maximum(vo,SM)
    for p,q in(((.08,2.0),(1.55,.82)),((.08,2.0),(-.90,.60))): zug(vo,[obe([p])[0],S([q])[0]] if not b else [obe([p])[0],(obe([p])[0]+S([q])[0])/2+(0,-.25),S([q])[0]],[.007,.007],255,16)
    fa=max(0,t-bruch-.15)                                            # der Mann am Ruder: haelt sich fest, fliegt beim Bruch im Bogen ins Wasser
    if fa==0: p=S([(-.34,.27)])[0]; mensch(vo,p[0],p[1],.46,.5+.2*math.sin(t*5),1,0,tuple(S([(-.12,.58)])[0])); zug(vo,S([(-.10,.30),(-.10,.56)]),[.016,.016],255,5); q=S([(-.10,.58)])[0]; r_=leer(); kreis(r_,*q,.085); kreis(r_,*q,.058,0); vo=np.maximum(vo,r_)
    else:
        p0=S([(-.34,.50)])[0]; p=p0+np.array((-.95*fa,1.9*fa-4.9*.55*fa*fa)); m_=leer(); mensch(m_,0,0,.46,1.2+fa*7,1,0); a=math.degrees(fa*4.2); c=px([(0,.23)])[0]/(1<<SH); z=px([p])[0]/(1<<SH); A=cv2.getRotationMatrix2D((float(c[0]),float(c[1])),a,1.); A[:,2]+=z-c; vo=np.maximum(vo,cv2.warpAffine(m_,A,(BW,BH)))
    poly(mi,np.vstack([np.stack([u,y],1),[(U1+.1,Z0),(U0-.1,Z0)]])); u3,y3=welle(t,.98,.12,2.7,1.15,2.1); fr=leer(); poly(fr,np.vstack([np.stack([u3,y3],1),[(U1+.1,Z0),(U0-.1,Z0)]]))
    bl=max(0,1-abs(t-bruch)/.09)+.7*max(0,1-abs(t-bruch-.17)/.07)+.55*max(0,1-abs(t-.75)/.08); return hi,mi,vo,fr,bl
def blitz(M,t,seed=4,u=.75,z0=4.5,z1=2.9,v=255):
    r=np.random.default_rng(seed); P=[(u+.5,z0)]; n=9
    for i in range(1,n+1): P.append((u+.5*(1-i/n)+r.uniform(-.16,.16)*(1 if i<n else 0),z0+(z1-z0)*i/n))
    for a,b in zip(P,P[1:]): zug(M,[a,b],[.030,.022],v,4)
    for k in(3,5): q=np.array(P[k]); zug(M,[q,q+(-.28,-.22),q+(-.36,-.50)],[.016,.010,.003],v,10)
    return M
# ------------------------------------------------------------------ Szene 2: das Maul (Seitenansicht, kommt von rechts, schnappt nach links)
def maul(t,zu=2.35):
    """offen ab 0, zu bei t=zu. -> Maske Tier, Maske Rachen (rot), kleiner Mann"""
    T_,R_=leer(),leer(); auf=(sst(0,.9,t)*.62+.06*math.sin(t*2.6)) if t<zu-.20 else .62*max(0.,1-((t-zu+.20)/.20)**2) if t<zu else 0.; auf=max(0.,float(auf)); ruck=math.exp(-max(0,t-zu)*7)*math.sin((t-zu)*46)*.03 if t>zu else 0; g=np.array((1.95+.25*(1-sst(0,1.1,t)),1.95+ruck)); k=1.0
    ob=[(1.6,.85),(.7,1.02),(.10,.86),(-.55,.74),(-1.15,.58),(-1.72,.52),(-2.02,.34),(-2.05,.12),(-1.9,.02),(-1.2,-.01),(-.5,.02),(.1,-.04),(.35,-.10)]; un=[(.35,-.10),(.0,-.16),(-.6,-.12),(-1.2,-.12),(-1.78,-.06),(-1.98,-.16),(-1.9,-.36),(-1.3,-.56),(-.5,-.72),(.4,-.90),(1.6,-1.02)]
    O=lambda P: dreh(np.asarray(P,float)*k,-auf*.62,(.35,-.05))+g; N=lambda P: dreh(np.asarray(P,float)*k,auf*.80,(.35,-.05))+g
    poly(T_,np.vstack([O(glatt(ob,90)),N(glatt(un,90)),g+(3.,-1.3),g+(3.,1.1)]))
    poly(R_,np.vstack([O([(-1.5,.06),(-.6,.06),(.2,.0)]),N([(.2,-.14),(-.6,-.1),(-1.4,-.08)])])) if auf>.05 else 0
    for i in range(11):                                              # Zaehne oben und unten, greifen ineinander
        x=-1.86+i*.19; h=(.34-.012*i)*(1.25 if i in(1,4) else 1); poly(T_,O(glatt([(x-.075,.10),(x-.035,-h*.5),(x-.01,-h),(x+.045,-h*.45),(x+.085,.10)],20)))
        x+=.095; h*=.86; poly(T_,N(glatt([(x-.07,-.22),(x-.04,h*.45-.10),(x-.01,h-.10),(x+.04,h*.4-.10),(x+.08,-.22)],20)))
    for i in range(9): x=-.9+i*.30; q=.60+.22*math.sin(1.1+i*.5); poly(T_,O([(x-.16,q),(x+.10,q+.34+.07*(i%3)),(x+.20,q)]))                # Kamm
    zug(T_,O([(-1.95,.35),(-2.2,.72),(-2.05,1.02)]),[.06,.035,.006]); zug(T_,N([(-1.9,-.3),(-2.15,-.62),(-1.95,-.95)]),[.05,.03,.006])      # Bartfaeden
    au=leer(); poly(au,O(glatt([(-1.02,.40),(-.86,.50),(-.66,.47),(-.58,.40),(-.72,.34),(-.90,.33),(-1.02,.40)],24))); T_=np.where(au>90,0,T_).astype(np.uint8); poly(T_,O([(-.83,.48),(-.79,.48),(-.77,.34),(-.81,.34)]))
    ma=leer()
    if t<zu+.02: p=N([(-1.02,-.06)])[0]; q=O([(-.98,.0)])[0]; mensch(ma,p[0],p[1],min(.52,max(.12,(q[1]-p[1])*.70)),.9,-1,0,(p[0]-.03,p[1]+max(.1,(q[1]-p[1])*.72))); zug(ma,[(p[0]-.05,p[1]+.05),(q[0]-.02,q[1]+.02)],[.020,.011],255,6)
    return T_,R_,ma
def naht(M,a,b,k,n=13,v=255):
    """Lichtnaht von a nach b, Stich fuer Stich (k 0..1)"""
    a,b=np.array(a,float),np.array(b,float); d=(b-a)/np.linalg.norm(b-a); nn=np.array((-d[1],d[0])); e=a+(b-a)*min(1,k); zug(M,[a,(a+e)/2+nn*.015,e],[.006,.013,.007],v,20)
    for i in range(n):
        f=(i+.5)/n
        if f<k: c=a+(b-a)*f; w=.085*min(1,(k-f)*n); zug(M,[c-nn*w+d*.018,c+nn*w-d*.018],[.008,.008],v,5)
    return M
# ------------------------------------------------------------------ Mara -> Ungeheuer
def hoerner(M,k,kopf,r,gr=1.,v=255):
    """k 0..1; kopf: Mitte des Kopfschattens, r: Halbmesser"""
    if k<=.01: return M
    for s in(-1,1): h=r*(.5+2.5*k)*gr; b=np.array((kopf[0]+s*r*.52,kopf[1]+r*.66)); P=[b-(s*.02,.10*r),b+(s*h*.30,h*.24),b+(s*h*.46,h*.62),b+(s*h*.30,h*1.0)]; zug(M,P,[r*(.16+.16*k),r*(.13+.13*k),r*.09*(.6+k*.6),.002],v,30)
    return M
def greifhand(M,schulter,ziel,nah,t,r,v=255):
    """zu lange Hand mit spitzen, gespreizten Fingern, die sich zum Schattengesicht streckt (nah 0..1)"""
    z=np.asarray(ziel,float); h=z+np.array((-.80+.22*nah,.17+.02*math.sin(t*1.3))); s_=np.asarray(schulter,float); el=(s_+h)/2+np.array((.02,-.10)); zug(M,[s_,el,h],[r*.50,r*.34,r*.17],v)
    d=z+np.array((0,-.02))-h; d/=np.linalg.norm(d); n=np.array((-d[1],d[0])); pm=h+d*.10; poly(M,glatt([h+n*r*.17,pm+n*.085,h+d*.19+n*.088,h+d*.215,h+d*.19-n*.088,pm-n*.085,h-n*r*.17,h+n*r*.17],40),v)
    for i,(q,w,L_) in enumerate(((.078,27,.42),(.028,10,.49),(-.026,-7,.47),(-.076,-25,.38))):        # vier Finger, oben beginnend
        w=math.radians(w+2.5*math.sin(t*1.9+i*1.3)); a=h+d*.17+n*q; kr=math.radians(-20+6*math.sin(t*1.5+i)); u0=dreh(d[None],w)[0]; u1=dreh(d[None],w+kr*.8)[0]; u2=dreh(d[None],w+kr*2.0)[0]; b=a+u0*L_*.42; c=b+u1*L_*.32; e=c+u2*L_*.34; zug(M,[a,b,c,e],[.031,.027,.029,.021,.022,.012,.001],v,46)
    w=math.radians(-62); a=h+d*.05-n*.055; u0=dreh(d[None],w)[0]; u1=dreh(d[None],w+.75)[0]; zug(M,[a,a+u0*.15,a+u0*.17+u1*.17],[.036,.028,.022,.001],v,30); return M
def ungeheuer(H,J,k,horn,t,maulauf=0.,gross=None,frei=0.,arm=True):
    """H: Umriss von Mara, J: Gelenke (Schattenebene) kopf,hals,schulter_r,schulter_l,ell_r,hand_r,finger_r[4..5x(grund,spitze)],becken; k 0..1"""
    if k<=.004 and horn<=.01: return H,None
    g=gross if gross is not None else 1+.52*sst(.35,1.,k); ba=np.array(J['becken'])+(0,-.5); f=lambda p: ba+(np.asarray(p,float)-ba)*g
    if g>1.001:
        c=px([ba])[0]/(1<<SH); A=np.float32([[g,0,c[0]*(1-g)],[0,g,c[1]*(1-g)]]); H=cv2.warpAffine(H,A,(BW,BH),flags=cv2.INTER_LINEAR)
    M=H.copy(); ko=f(J['kopf']); r=J['r']*g; sr,sl=f(J['schulter_r']),f(J['schulter_l']); s_=sst(.30,.85,k); at=1+.03*math.sin(t*2.0)
    if s_>0:                                                         # Schultern, Buckel, Mahne
        for p,q in((sr,1.),(sl,1.05)): kreis(M,p[0],p[1]+.05*s_,r*(.45+1.00*s_*q)*at)
        mi=(sr+sl)/2; zug(M,[sl+(-.25*s_,.05),mi+(0,.34*s_*at),sr+(.05,.08)],[r*.6*s_+.01,r*1.0*s_+.01,r*.6*s_+.01]); zug(M,[mi+(0,.1),mi+(0,-.7),f(J['becken'])],[r*1.15*s_+.01,r*1.25*s_+.01,r*1.1*s_+.01])
        for i in range(9): a=math.radians(205-i*22+4*math.sin(t*1.3+i)); q=mi+np.array((math.cos(a)*.52,math.sin(a)*.42+.06))*(.6+.5*s_); d=np.array((math.cos(a),math.sin(a)+.35)); zug(M,[q*1.,q+d*.16*s_,q+d*(.34+.08*(i%2))*s_+(0,.05*s_)],[.09*s_+.004,.05*s_+.003,.002],255,14)      # Stacheln
    e,ha=f(J['ell_r']),f(J['hand_r']); h0=ha.copy(); e=e*(1-frei)+(sr+r*np.array((1.60,-.10)))*frei; ha=ha*(1-frei)+(ko+r*np.array((2.85,.42+.06*math.sin(t*1.9))))*frei; vs=ha-h0; ar=(ha-e)/(np.linalg.norm(ha-e)+1e-6)
    zug(M,[sr,e,ha],[r*(.25+.35*s_),r*(.2+.22*s_),r*(.16+.16*s_)]) if k>.25 and arm else 0
    l_=sst(.02,1.,k)
    for i,(a,b) in enumerate(J['finger_r'] if arm else ()):                         # Krallen wachsen aus den Fingerspitzen weiter
        a,b=f(a)+vs,f(b)+vs; d=(b-a); n=np.linalg.norm(d)+1e-6; d/=n
        if frei>0: fa=dreh(ar[None],math.radians((-58,-26,-5,16,36)[i]+5*math.sin(t*1.7+i)))[0]; d=d*(1-frei)+fa*frei; d/=np.linalg.norm(d)+1e-6; a=a*(1-frei)+(ha+fa*.05)*frei; b=b*(1-frei)+(ha+fa*(.17 if i else .12))*frei
        w=np.array((d[1],-d[0]))*(1 if d[0]>0 else -1); L_=(.10+.62*l_)*l_*(1. if i not in(0,4) else .8)*g*(1-.12*frei); zug(M,[a,b,b+d*L_*.5+(0,.02*l_),b+d*L_+w*L_*.16],[.030+.035*s_,.026+.030*s_,.017+.016*l_,.002],255,22)
    sn=sst(.48,.95,k); au=None
    if sn>0:                                                         # Schnauze mit Zaehnen, Blick nach rechts zum Helden
        o=maulauf*.55; kreis(M,ko[0]-.02,ko[1],r*(1+.25*sn)); O=lambda P: dreh(np.asarray(P)*r*1.25,o*.35)*np.array((1.,1.))+ko; N=lambda P: dreh(np.asarray(P)*r*1.25,-o*.85-.05)+ko
        ob=[(-.5,.55),(.25,.62),(.80,.36*1.),(1.30,.20),(1.42,.02),(1.28,-.10),(.2,-.12)]; un=[(.1,-.14),(.9,-.20),(1.22,-.24),(1.18,-.42),(.5,-.62),(-.4,-.60)]; sc=np.array((sn*.9+.1,1.)); poly(M,O(glatt(np.array(ob)*sc,40))); poly(M,N(glatt(np.array(un)*sc,40)))
        for i in range(6): x=(.42+i*.155)*(sn*.9+.1); poly(M,O([(x-.06,-.08),(x+.01,-.34-.05*(i==5)),(x+.07,-.08)])); poly(M,N([(x-.10,-.22),(x-.04,.02),(x+.03,-.22)]))
        au=leer(); poly(au,O(glatt(np.array([(.10,.22),(.34,.34),(.58,.26),(.36,.20),(.10,.22)])*(1,1),24)))
    hoerner(M,max(horn,sst(.25,1.,k)),ko,r,1.); M=schmelze(M,7.,.47) if k>.25 else M; return M,au
# ------------------------------------------------------------------ zusammensetzen
def licht(Ls):
    """Ls: Liste (Maske, Farbe (Durchlass rgb), Staerke). -> T float32"""
    T=np.ones((BH,BW,3),np.float32)
    for M,c,s in Ls:
        if M is None or s<=0: continue
        M=np.clip((cv2.GaussianBlur(M.astype(np.float32)/255,(0,0),1.5)-.5)*1.7+.5,0,1)*(1 if M.max()>127 else 0) if M.max()>127 else M.astype(np.float32)/255          # keine Treppen an den Raendern
        a=(M*s)[...,None]; T=T*(1-a)+np.array(c,np.float32)*a
    return T
