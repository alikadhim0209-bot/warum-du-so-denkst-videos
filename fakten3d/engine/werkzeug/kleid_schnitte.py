"""Schnitte. Jede Funktion baut ein Kleidungsstück für g='m'|'w' und schreibt daten/kleidung/<name>_<g>.bin.gz
Stoffarten (art): 0 Hauptstoff, 1 Zweitstoff (Kragen/Bündchen), 2 Drittstoff (Futter/Kontrast), 3 Knopf, 4 Metall, 5 Reflex, 6 Leder, 7 Gummi/Sohle"""
from schneider import *
SCHNITTE={}
def schnitt(name,g='mw'):
    def d(fn): SCHNITTE[name]=(fn,g); return fn
    return d
def halsloch(a=.80,vorn=.78,hinten=.72,zc=.24,yc=5.60,kipp=.42,nacken=-.10,oben=.36):
    """rundes Halsloch: >0 = Stoff; Halbbreite a, Halbtiefe vorn/hinten (dm) in einer nach vorn gekippten Ebene um die Halsachse"""
    def f(A):
        y,z=A[:,Y_]-yc,A[:,Z_]-zc; w=z*np.cos(kipp)-y*np.sin(kipp); t=ss(-.15,.15,w); hh=y*np.cos(kipp)+z*np.sin(kipp); f=np.maximum(np.sqrt((A[:,X_]/a)**2+(w/(hinten*(1-t)+vorn*t))**2)-1,(np.interp(w,[-.55,.1,.6],[nacken,-.45,-.62])-hh)*2); return np.where(A[:,Y_]>4.0,np.minimum(f,(np.interp(w,[-.55,.0],[nacken+.03,oben])-hh)*2),1.)
    return f
oben_rand=lambda g:(lambda P:P[:,1].mean()>zu_m(g,4.9)); arm_rand=lambda g:(lambda P:abs(P[:,0].mean())>.12*1.6 and P[:,1].mean()>zu_m(g,.6)); unten_rand=lambda g:(lambda P:abs(P[:,0].mean())<.05 and P[:,1].mean()<zu_m(g,3.))
def rumpf_radius(s,ease,hang,von=4.3,bis=3.,flare=0.,ab=1.,engtaille=0.):
    """Zielradius des Rumpfteils: Körper + Zugabe, hang: wie weit der Stoff von der Brust frei fällt (0..1), flare: Ausstellen je Meter unterhalb ab (dm)"""
    r,g=s.rum,s.g; B=r.R; cm=np.maximum.accumulate(np.where((r.ys<zu_m(g,4.75))[:,None],B,0)[::-1],0)[::-1]; a,b=zu_m(g,von),zu_m(g,bis); y0=zu_m(g,ab)
    e=ease if callable(ease) else (lambda th,y:ease)
    def R(th,y,r0=None): w=hang*ss(a,b,y); q=r.radius(B,th,y); return q*(1-w)+np.maximum(r.radius(cm,th,y),q)*w+e(th,y)+flare*np.maximum(0,y0-y)
    return R
def oberteil(name,g,hals,aermel=1.93,saum=-.2,ease=.012,hang=.6,flare=0.,armweite=None,h=.0085,von=4.3,armloch=0.,abst=.004,brust=True,offen=None,vorn_schnitt=None,glatt=6,armfrei=False):
    """Grundschnitt für Oberteile. offen(y_dm)->halbe Öffnungsbreite vorn (dm) oder None"""
    s=Stueck(name,g,h); fr=g=='w'; sch=[lambda A:np.where(armseite(A)<.3,A[:,Y_]-1.3,1)]
    if armfrei: sch.append(lambda A:-(armseite(A)-armloch) if True else 0)
    elif aermel is not None: sch.append(lambda A:np.where(armseite(A)>.1,aermel-A[:,TA],1))
    if hals is not None: sch.append(hals)
    s.huelle(lambda A:A[:,Y_]>.8,sch,abst); R=rumpf_radius(s,ease,hang,flare=flare,von=von)
    y1=zu_m(g,saum) if not callable(saum) else (lambda th:zu_m(g,saum(th))); s.verlaengern(y1,R)
    if offen is not None: s.P,s.F,s.A=schneide(s.P,s.F,np.where(s.P[:,2]>s.rum.mitte(s.P[:,1])+.01,abs(s.A[:,X_])-offen(s.A[:,Y_]),1.),s.A)
    s.vernetzen(); s.weite_rumpf(R,*((5.1,4.7) if fr and brust else (4.9,3.9)))
    if armweite and not armfrei: k=.86 if fr else 1; s.rohr('arm',lambda t:np.interp(t,*armweite)*k)
    s.glaetten(glatt); s.abstand_sichern(abst); s.R_=R; return s
def naehte_oberteil(s,armloch=0.,seite=True,arm=True,unterarm=True):
    g=s.g; zs=lambda P:np.interp(P[:,1],[zu_m(g,3.6),zu_m(g,4.8),zu_m(g,5.5)],[0,.35,1])*(s.k.u('oa_l')[2]-.004)+(1-np.interp(P[:,1],[zu_m(g,3.6),zu_m(g,4.8),zu_m(g,5.5)],[0,.35,1]))*s.rum.mitte(P[:,1])
    if arm: s.naht_bei(lambda A,P:armseite(A)-armloch,lambda A,P:A[:,Y_]>3.2)
    if seite: s.naht_bei(lambda A,P:P[:,2]-zs(P),lambda A,P:(armseite(A)<=armloch+1e-6))
    if arm and unterarm:
        def f(A,P):
            o=np.zeros(len(P))
            for v in (1,-1): J=s.achse('arm',v); i=P[:,0]*v>0; t=A[i,TA]; C=np.where((t<1)[:,None],J[0]+(J[1]-J[0])*t[:,None],J[1]+(J[2]-J[1])*(t-1)[:,None]); o[i]=(P[i]-C)[:,2]+.004
            return o
        def unten(A,P):
            o=np.zeros(len(P),bool)
            for v in (1,-1): J=s.achse('arm',v); i=P[:,0]*v>0; t=A[i,TA]; C=np.where((t<1)[:,None],J[0]+(J[1]-J[0])*t[:,None],J[1]+(J[2]-J[1])*(t-1)[:,None]); ax=J[2]-J[0]; ax=ax/np.linalg.norm(ax); up=np.array([0,1.,0]); up=up-ax*(up@ax); o[i]=((P[i]-C)@up)<.02
            return o&(armseite(A)>=armloch-1e-6)
        s.naht_bei(f,unten)
    return s
vorn=lambda s:(lambda A,P:(armseite(A)<0)&(P[:,2]>s.rum.mitte(P[:,1])+.01))
hinten=lambda s:(lambda A,P:(armseite(A)<0)&(P[:,2]<s.rum.mitte(P[:,1])-.01))
unterteil=lambda g:(lambda A,P:(P[:,1]<zu_m(g,1.0))&(armseite(A)<0))
def huefte_statt_bein(anteil=0.):
    """Oberteilsaum folgt eher dem Becken als den Oberschenkeln"""
    b=[KI[n] for n in KN if re.match('os',n)]
    def f(D,s): t=D[:,b].sum(1); D[:,KI['huefte']]+=t*anteil; D[:,b]*=1-anteil; return D
    return f
# ============================================================ T-Shirt
@schnitt('tshirt')
def tshirt(g):
    fr=g=='w'; hl=halsloch(.84,.86,.70) if not fr else halsloch(.86,1.0,.70); s=oberteil('tshirt',g,hl,aermel=.62 if not fr else .46,saum=.2 if not fr else .35,ease=.010 if not fr else .007,hang=.55 if not fr else .4,armweite=([0,.6],[.080,.074]))
    b=s.band(oben_rand(g),.019); naehte_oberteil(s,.12); s.binden(rockteil=unterteil(g),gewicht=huefte_statt_bein()); s.fallen(quer=.01,laengs=.03,dehn=0,bieg=3e-5,pin=lambda A,P:.25*ss(.05,.01,b.d(P))) 
    f=Fertig(s); f.art_nach(b,1); f.saum(); f.ausgabe(); return f
# ============================================================ Hemd
def leiste(f,xs,ys,breite,art=0,hoehe=.0018,versatz=0.):
    """senkrechte Leiste vorn: xs Mittellinie (m, Funktion von y oder Zahl), ys (oben,unten) in m der Schnittform"""
    s=f.s; Y=np.linspace(ys[0],ys[1],24); V=vorn(s); c=[];t=None
    for y in Y:
        x=xs(y) if callable(xs) else xs; z=s.P[(abs(s.P[:,1]-y)<.02)&(abs(s.P[:,0]-x)<.02)&V(s.A,s.P)]; u,t=f.uv_bei(np.array([x,y,z[:,2].max() if len(z) else .1]),V); c.append(u)
    c=np.array(c); p=np.polynomial.Polynomial.fit(c[:,1],c[:,0],3); v=np.linspace(c[:,1].max(),c[:,1].min(),24); m=np.c_[p(v),v]; f.flicken(t,np.vstack([m+[breite/2+versatz,0],(m+[-breite/2+versatz,0])[::-1]]),hoehe=hoehe,art=art); return t,lambda v:np.array([p(v),v])
def knoepfe(f,t,linie,vs,**kw):
    for v in vs: f.knopf(t,linie(v),**kw)
def eck(b,h,r=.008,spitz=0.,oben=0.):
    """Taschenform, Ursprung oben Mitte"""
    q=[(-b/2,0),(b/2,0),(b/2,-h+r),(b/2-r*.3,-h+r*.3),(b/2-r,-h)]+([(0,-h-spitz)] if spitz else [])+[(-b/2+r,-h),(-b/2+r*.3,-h+r*.3),(-b/2,-h+r)]; return np.array(q)
def dreh(p,w): c,s=np.cos(w),np.sin(w); return p@np.array([[c,s],[-s,c]])
def hemd_bau(name,g,aermel=1.93,saum=-.35,ease=.011,hang=.5,rund=True,auf=.0,kragenart=1,tasche=True,vneck=0.,manschette=.055,armweite=None,kragen={},steck=False,h=.0085,knopfzahl=7,falten=.05):
    fr=g=='w'; hl0=halsloch(.66,.60,.62,yc=5.72,oben=.12); V=(lambda A:np.where((A[:,Z_]>.2)&(A[:,Y_]>5.55-vneck),abs(A[:,X_])-.30*np.clip((A[:,Y_]-(5.42-vneck))/max(vneck,.1),0,1.6),1.)) if vneck else None
    hl=(lambda A:np.minimum(hl0(A),V(A))) if V else hl0
    sf=(lambda th:saum+.42*np.sin(th)**2*1.0) if rund else saum
    s=oberteil(name,g,hl,aermel=aermel,saum=sf,ease=ease,hang=hang,armweite=armweite or (([0,.6,1,1.5,1.93],[.078,.069,.061,.052,.043]) if aermel>1 else ([0,.6,1],[.084,.080,.078])),h=h)
    m=s.band(arm_rand(g),manschette) if aermel>1.5 else None; naehte_oberteil(s,.10); s.binden(rockteil=unterteil(g),gewicht=huefte_statt_bein())
    q=lambda A,M:np.where((m.d(M)<manschette) if m else np.zeros(len(M),bool),-.10,.015); l=lambda A,M:np.where((A[:,TA]>.2)&(armseite(A)>0),falten,.03); 
    s.fallen(quer=q,laengs=l,dehn=0,bieg=5e-5,pin=lambda A,P:.6*ss(.10,.0,hl0(A)))
    f=Fertig(s); 
    if m: f.art_nach(m,0)
    f.saum(.008); f.kragen(**{'auf':.03 if not vneck else .30,'art':kragenart,**kragen})
    yo=s.P[vorn(s)(s.A,s.P)&(abs(s.P[:,0])<.012)][:,1].max(); yu=s.P[vorn(s)(s.A,s.P)&(abs(s.P[:,0])<.01)][:,1].min(); t,li=leiste(f,0,(yo-.004,yu+.004),.032); vs=li(0); 
    u0=f.U[f.fu[f.teil==t].ravel()]; mi=u0[abs(u0[:,0]-li(np.median(u0[:,1]))[0])<.02]; vo,vu=mi[:,1].max(),mi[:,1].min(); knoepfe(f,t,li,np.linspace(vo-(.012 if not vneck else .02),vu+.09,knopfzahl),grund=.0030)
    if tasche:
        u,t2=f.uv_bei(np.array([.078*(1 if not fr else .95),zu_m(g,4.35),.2]),vorn(s)); f.flicken(t2,eck(.105,.115,.012,.012)+u,hoehe=.0016); f.flicken(t2,eck(.107,.026,.002)+u+[0,.001],hoehe=.0030)
    if m:
        for v in (1,-1):
            J=s.achse('arm',v); z=J[2]+np.array([0,.02,-.05]); u,t3=f.uv_bei(z,lambda A,P:(P[:,0]*v>0)&(armseite(A)>0)); f.knopf(t3,u,r=.005)
    return f
@schnitt('hemd')
def hemd(g): f=hemd_bau('hemd',g,vneck=.55); f.ausgabe(); return f
# ============================================================ Hosen
bund_rand=lambda g:(lambda P:P[:,1].mean()>zu_m(g,.45))
bein_rand=lambda g:(lambda P:abs(P[:,0].mean())>.05 and P[:,1].mean()<zu_m(g,.2))
def hose_bau(name,g,bund=.98,laenge=1.94,R=None,ease=.006,laengs=.035,quer=.0,sitz=.004,h=.0095,bundbreite=.036,passe=True,mittelnaht=True,seitennaht=True,bieg=7e-5,saum=.014,innen=True,becken=0.,weich=1.,bundzug=0.,oberkante=None,ymax=2.,fuss=0.,bundhoehe=None):
    """R(t,phi)->Mindestradius des Beins (m) bei t (0 Hüfte, 1 Knie, 2 Knöchel)"""
    fr=g=='w'; k=.90 if fr else 1; s=Stueck(name,g,h); s.meta['art']='hose'; s.meta.update(blick=.55,blickhoehe=1.25)
    s.huelle(lambda A:(A[:,Y_]<ymax)&(armseite(A)<0),[(lambda A:bund-A[:,Y_]) if oberkante is None else oberkante,lambda A:np.where(A[:,Y_]<-.6,laenge-A[:,TB],1)],sitz); s.vernetzen()
    if becken: RR=rumpf_radius(s,becken,.3,von=1.2,bis=0.); c=s.rum.mitte(s.P[:,1]); r=np.hypot(s.P[:,0],s.P[:,2]-c); w=ss(bund,bund-.7,s.A[:,Y_])*ss(-.9,-.2,s.A[:,Y_]); rn=r+(np.maximum(r,s.rum.radius(s.rum.R,np.arctan2(s.P[:,0],s.P[:,2]-c),s.P[:,1])+becken)-r)*w; s.P=np.c_[s.P[:,0]/r*rn,s.P[:,1],(s.P[:,2]-c)/r*rn+c]
    # Beinachse unten etwas nach hinten (Wade), Fuß ragt vor
    s.rohr('bein',(lambda t,ph:R(t)*k) if R.__code__.co_argcount==1 else (lambda t,ph:R(t,ph)*k),ein=(.05,.35),verschieb=lambda u,v:np.c_[0*u,0*u,-.012*ss(.6,1.4,u)])
    s.glaetten(8); s.abstand_sichern(sitz); b=s.band(bund_rand(g),bundbreite)
    vz=lambda P:np.interp(P[:,1],[zu_m(g,-3.5),zu_m(g,-1.)],[s.k.u('us_l')[2]-.006,(s.rum.mitte(zu_m(g,.3))+s.k.u('os_l')[2])/2])+0
    if seitennaht: s.naht_bei(lambda A,P:P[:,2]-vz(P),lambda A,P:(abs(P[:,0])>.012))
    if mittelnaht: s.naht_bei(lambda A,P:P[:,0],lambda A,P:P[:,1]>zu_m(g,-1.1))
    if passe: s.naht_bei(lambda A,P:P[:,1]-(b.d(P)*0+zu_m(g,bund)-.078-.030*np.clip(1-abs(P[:,0])/.13,0,1)),lambda A,P:(P[:,2]<vz(P)+1e-6)&(b.d(P)>bundbreite*1.2)&(P[:,1]>zu_m(g,-.5)))
    fb=s.band(bein_rand(g),fuss) if fuss else None; s.fb=fb; s.binden(runden=14); s.b=b
    if R is not None: s.fallen(quer=lambda A,M:np.where(b.d(M)<bundbreite+.004,bundzug,np.where(fb.d(M)<fuss,-.16,quer) if fb else quer),laengs=lambda A,M:np.where(A[:,TB]>.05,laengs*(.4+.6*ss(.3,1.3,A[:,TB])),.0)*weich,dehn=0,bieg=bieg,pin=lambda A,P:np.where(b.d(P)<bundbreite,.9,0.)+.05*ss(.10,.03,b.d(P)),reib=.35,zeit=(.8,1.6))
    f=Fertig(s); f.art_nach(b,0); f.saum(saum); return f
def hosen_teile(f,schlaufen=True,vtasche='rund',gtasche='jeans',schlitz=True,knopf=4,art=0):
    s=f.s; g=s.g; b=s.b; yb=s.P[:,1].max()-.036; front=lambda v:(lambda A,P:(P[:,0]*v>.002)&(P[:,2]>s.rum.mitte(P[:,1]))&(b.d(P)>.038)); rueck=lambda v:(lambda A,P:(P[:,0]*v>.002)&(P[:,2]<s.rum.mitte(P[:,1]))&(b.d(P)>.038)); band=lambda A,P:b.d(P)<.035
    zf=lambda x,y:np.sqrt(np.maximum(0,s.rum.radius(s.rum.R,np.array([np.arctan2(x,.09)]),np.array([y]))[0]**2-x*x))
    if schlitz:
        u,t=f.uv_bei(np.array([.004,yb-.002,.12]),front(1)); q=[(0,0),(.040,0),(.040,-.085),(.034,-.112),(.016,-.135),(0,-.142)]; f.flicken(t,np.array(q)+u-[.003,0],hoehe=.0012,art=art)
    if knopf is not None: 
        u,t=f.uv_bei(np.array([.012,yb+.018,.2]),lambda A,P:band(A,P)&(P[:,2]>0)&(P[:,0]>.001)); f.knopf(t,u,r=.0085,hoehe=.0035,art=knopf)
    for v in (1,-1):
        if vtasche:
            a,t=f.uv_bei(np.array([.088*v,yb-.001,.2]),front(v)); c,_=f.uv_bei(np.array([.20*v,yb-.080 if vtasche=='rund' else yb-.145,.02]),front(v)); 
            if vtasche=='rund': w=np.linspace(0,1,14); m=a+(c-a)*np.c_[w**1.5*.97,1-(1-w)**1.5*1.] if False else np.c_[a[0]+(c[0]-a[0])*(1-np.cos(w*np.pi/2)),a[1]+(c[1]-a[1])*np.sin(w*np.pi/2)]
            else: w=np.linspace(0,1,10)[:,None]; m=a+(c-a)*w*[.92,1]
            n=np.gradient(m,axis=0); n=np.c_[-n[:,1],n[:,0]]; n/=np.linalg.norm(n,axis=1,keepdims=True); n*=np.sign(((c-a)[0])*n[len(n)//2,0]*1.0 or 1)*-1; f.flicken(t,np.vstack([m,(m+n*.011)[::-1]]),hoehe=.0020,art=art)
        if gtasche=='jeans':
            u,t=f.uv_bei(np.array([.085*v,yb-.085,-.2]),rueck(v)); f.flicken(t,dreh(eck(.135,.120,.006,.022),0.)*[1,1]+u,hoehe=.0020,art=art)
        elif gtasche=='paspel':
            u,t=f.uv_bei(np.array([.085*v,yb-.085,-.2]),rueck(v)); f.flicken(t,eck(.13,.011,.002)+u,hoehe=.0016,art=art); f.knopf(t,u-[0,.022],r=.0055,art=3)
        elif gtasche=='aufgesetzt':
            u,t=f.uv_bei(np.array([.085*v,yb-.080,-.2]),rueck(v)); f.flicken(t,eck(.140,.150,.006)+u,hoehe=.0022,art=art); f.flicken(t,eck(.144,.045,.006)+u+[0,.004],hoehe=.0040,art=art)
    if schlaufen:
        for w in (.55,1.45,2.55,np.pi-.02,-.55,-1.45,-2.55):
            y=yb+.018; u,t=f.uv_bei(np.array([np.sin(w)*.25,y,np.cos(w)*.25+s.rum.mitte(y)]),band); f.flicken(t,np.array([(-.005,-.0165),(.005,-.0165),(.005,.0165),(-.005,.0165)])+u,hoehe=.0045,art=art,h=.006)
    return f
@schnitt('jeans')
def jeans(g):
    R=(lambda t:np.interp(t,[0,.3,1,1.5,2],[.10,.094,.076,.069,.068])) if g=='m' else (lambda t:np.interp(t,[0,.3,1,1.5,2],[.095,.09,.066,.059,.055])); f=hose_bau('jeans',g,R=R,laengs=.045); hosen_teile(f); f.ausgabe(); return f
@schnitt('stoffhose')
def stoffhose(g):
    R=lambda t:np.interp(t,[0,.3,1,1.5,2],[.108,.102,.088,.082,.078]); f=hose_bau('stoffhose',g,R=R,laengs=.03,passe=False,bieg=1.2e-4,becken=.004); hosen_teile(f,vtasche='schraeg',gtasche='paspel',knopf=3); f.ausgabe(); return f
@schnitt('shorts')
def shorts(g):
    R=lambda t:np.interp(t,[0,.3,.85],[.108,.108,.106]); f=hose_bau('shorts',g,laenge=.84 if g=='m' else .55,R=R,laengs=.02); hosen_teile(f); f.ausgabe(); return f
@schnitt('arbeitshose')
def arbeitshose(g):
    R=lambda t:np.interp(t,[0,.3,1,1.5,2],[.112,.108,.096,.092,.090]); f=hose_bau('arbeitshose',g,R=R,laengs=.05,bieg=1.1e-4,becken=.006); hosen_teile(f,vtasche='schraeg',gtasche='aufgesetzt'); s=f.s
    for v in (1,-1):
        J=s.achse('bein',v); p=J[0]*.42+J[1]*.58; u,t=f.uv_bei(p+np.array([.12*v,0,.012]),lambda A,P:(P[:,0]*v>0)&(P[:,2]>p[2]-.02)&(A[:,TB]>.2)); f.flicken(t,np.array([(-.085,0),(-.004,0),(-.004,-.17),(-.085,-.17)])*[v,1]+u,hoehe=.0035,art=0); f.flicken(t,np.array([(-.088,.004),(-.001,.004),(-.001,-.05),(-.088,-.05)])*[v,1]+u,hoehe=.0055,art=0)
        p=J[1]; u,t=f.uv_bei(p+np.array([0,.0,.15]),lambda A,P:(P[:,0]*v>0)&(P[:,2]>p[2])); f.flicken(t,eck(.135,.20,.01)+u+[0,.09],hoehe=.0022,art=1)
    f.ausgabe(); return f
# ============================================================ weitere Oberteile
def strick_bau(name,g,ease,hang,hl,saum,bund=.055,manschette=.06,armweite=None,halsband=.026,bieg=8e-5,h=.0095,laengs=.06,abst=.006,v_=0.,aermel=1.97):
    s=oberteil(name,g,hl,aermel=aermel,saum=saum,ease=ease,hang=hang,armweite=armweite or ([0,.6,1,1.6,1.97],[.086,.076,.067,.057,.047]),h=h,abst=abst)
    b=s.band(oben_rand(g),halsband) if halsband else None; m=s.band(arm_rand(g),manschette) if aermel>1.5 else None; u=s.band(unten_rand(g),bund); naehte_oberteil(s,.06); s.binden(rockteil=unterteil(g),gewicht=huefte_statt_bein())
    nm=lambda M:np.zeros(len(M),bool) if m is None else m.d(M)<manschette
    s.fallen(quer=lambda A,M:np.where(nm(M),-.22,np.where(u.d(M)<bund,-.13,.015)),laengs=lambda A,M:np.where(nm(M)|(u.d(M)<bund),.0,np.where(armseite(A)>0,laengs,.045)),dehn=0,bieg=bieg,pin=lambda A,P:(.5*ss(.05,.01,b.d(P)) if b else .5*ss(.1,0,hl(A))),abstand=np.full(len(s.P),abst))
    f=Fertig(s); 
    if b: f.art_nach(b,1)
    if m: f.art_nach(m,1)
    f.art_nach(u,1); f.saum(.012,.0035); return f
@schnitt('pullover')
def pullover(g):
    fr=g=='w'; f=strick_bau('pullover',g,.014 if not fr else .011,.5 if not fr else .5,halsloch(.76,.78,.68) if not fr else halsloch(.82,.90,.70),-.05 if not fr else .1); f.ausgabe(); return f
def kapuze(f,art=0,laenge=.30):
    """Kapuze, liegt im Rücken: gerechnete Form (Steg, Beutel, umgeschlagener Rand), vom Körper weggeschoben und geglättet"""
    s=f.s; H=hals(s.g); K=[k for k,z in f.kett if s.P[k][:,1].mean()>zu_m(s.g,4.9)]; k=np.array(max(K,key=len)); ph,hh,r=H.koord(f.P[k]); o=np.argsort(ph); ph,hh,r,k=ph[o],hh[o],r[o],k[o]; per=lambda y:(lambda q:np.interp(q,np.r_[ph-2*np.pi,ph,ph+2*np.pi],np.r_[y,y,y]))
    n=88; auf=.17; v=np.linspace(-1,1,n); q=v*(np.pi-auf); th=np.pi+q; ab=abs(v); phi=((th+np.pi)%(2*np.pi))-np.pi; h0,r0=per(hh)(phi),per(r)(phi)
    w=ss(.80,.10,ab); e=.42+.58*ss(1.,.72,ab); m=32
    sp=[(0*w,-.004+0*w),(.008+0*w,.012+.004*w),(.030+.018*w,-.012-.055*w),(.046+.022*w,-.026-.125*w),(.062+.030*w,-.016-.085*w),(.060+.022*w,.012-.010*w),(.044+.012*w,.027+.018*w),(.027+.006*w,.016+.012*w)]
    A_=np.array([[a*e,(b+.004)*e-.004] for a,b in sp]) # 8,2,n
    from scipy.interpolate import CubicSpline
    d_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(A_,axis=0),axis=1).mean(1)**.5)]; t_=np.linspace(0,d_[-1],m+1); Q=CubicSpline(d_,A_,axis=0)(t_); tt=t_/d_[-1]
    falt=.0032*np.sin(q*5.3+.7)*w+.0022*np.sin(q*9.1+2.1)*w+.0025*np.sin(q*3.1)*(1-w)*ss(1,.8,ab)
    R=[s_punkte(H,th,h0+Q[j,1],r0+Q[j,0]+falt*np.sin(np.clip((tt[j]-.35)/.6,0,1)*np.pi)) for j in range(m+1)]
    P=np.array(R); a,b_,_=P.shape; i=(np.arange(a-1)[:,None]*b_+np.arange(b_-1)[None]).ravel(); F=np.vstack([np.c_[i,i+1,i+b_+1],np.c_[i,i+b_+1,i+b_]]); X=P.reshape(-1,3).copy()
    from scipy.spatial import cKDTree as KT
    K0=folge(s.g)[0][0]; kopf=(K0[0][:,1]<zu_m(s.g,6.3))&(K0[0][:,1]>zu_m(s.g,4.0)); BP=np.vstack([K0[0][kopf],f.P]); BN=np.vstack([K0[1][kopf],normalen(f.P,s.F)]); gt=KT(BP); LK=laplace(F,len(X)); reihe=np.repeat(tt,b_)
    soll=.0045+.013*ss(.36,.62,reihe)*np.tile(.45+.55*w,a); fest=np.arange(len(X))<2*b_
    for w_ in range(60):
        d,i=gt.query(X,3); e_=((X[:,None]-BP[i])*BN[i]).sum(2); e_=np.where(d<.06,e_,9.); k_=e_.argmin(1); z=np.arange(len(X)); g=BN[i[z,k_]]; X[~fest]+=(g*np.clip(soll-e_[z,k_],0,.004)[:,None])[~fest]
        if w_<52: X[~fest]+=((LK@X)-X)[~fest]*(.5 if w_%2 else .3)*.6; X[-b_:]+=(P[-1]-X[-b_:])*.04
    c=X-(H.C-[0,0,.06])
    if (normalen(X,F)*c)[b_*(m*5//8):b_*(m*3//4)].sum()<0: F=F[:,::-1]
    U=np.c_[np.tile(q*.085,a),np.repeat(tt*.34,b_)]; gi=np.argmin(abs(((ph[None]-th[:,None])+np.pi)%(2*np.pi)-np.pi),1); si,sw=s.si[k[gi]],s.sw[k[gi]]; rk=np.tile(np.arange(b_),a); A,B,C=dicke_kante(X,F,U,.004,.012); i=cKDTree(X).query(A)[1]; rim=cKDTree(X[-b_:]).query(X)[0]; f.netz(A,B,C,art,si=si[rk[i]],sw=sw[rk[i]],dr=np.r_[rim,np.full(len(A)-len(X),9.)]); return f
def roehre(P,r,seg=8,uvm=1.,zu=False):
    """Schlauch entlang der Punkte P mit Radius r (Zahl oder je Punkt)"""
    P=np.asarray(P,float); n=len(P); r=np.broadcast_to(r,n); t=np.gradient(P,axis=0); t/=np.linalg.norm(t,axis=1,keepdims=True); u=np.cross(t[0],[0,0,1.] if abs(t[0][2])<.9 else [0,1.,0]); u/=np.linalg.norm(u); X=[];s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; U=[]
    for i in range(n):
        u=u-t[i]*(u@t[i]); u/=np.linalg.norm(u); w=np.cross(t[i],u); a=np.arange(seg)/seg*2*np.pi; X.append(P[i]+r[i]*(np.cos(a)[:,None]*u+np.sin(a)[:,None]*w)); U.append(np.c_[a*r[i],np.full(seg,s[i])])
    F=[]
    for i in range(n-1):
        j=np.arange(seg); q=(j+1)%seg; F+=[np.c_[i*seg+j,i*seg+q,(i+1)*seg+q],np.c_[i*seg+j,(i+1)*seg+q,(i+1)*seg+j]]
    X=np.vstack(X+[P[:1],P[-1:]]); U=np.vstack(U+[[[0,0]],[[0,s[-1]]]]); j=np.arange(seg); q=(j+1)%seg; F+=[np.c_[np.full(seg,n*seg),q,j],np.c_[np.full(seg,n*seg+1),(n-1)*seg+j,(n-1)*seg+q]]; F=np.vstack(F)
    if ((P[F[:1,0]//seg if False else 0]*0).sum())!=0: pass
    c=X[:n*seg]-np.repeat(P,seg,0); 
    if (normalen(X,F)[:n*seg]*c).sum()<0: F=F[:,::-1]
    return X,F,U
def grund_gewichte(f,P):
    i=cKDTree(f.P).query(P)[1]; return f.s.si[i],f.s.sw[i]
@schnitt('hoodie')
def hoodie(g):
    fr=g=='w'; f=strick_bau('hoodie',g,.020 if not fr else .015,.6,halsloch(.80,.70,.70),-.1 if not fr else .05,armweite=([0,.6,1,1.6,1.97],[.098,.090,.080,.068,.054]),halsband=0,bieg=1.2e-4,laengs=.07); s=f.s; f.saumF=f.saumF; kapuze(f)
    y=zu_m(g,-.1 if not fr else .05)+.055+.165+.018; u,t=f.uv_bei(np.array([0,y,.2]),lambda A,P:vorn(s)(A,P)&(abs(P[:,0])<.01)); q=np.array([(-.085,.0),(.085,.0),(.135,-.115),(.135,-.165),(-.135,-.165),(-.135,-.115)]); f.flicken(t,q*(.92 if fr else 1)+u,hoehe=.0035,art=0,bauch=lambda X:.006*np.clip(1-((X-u-[0,-.085])**2/[.12**2,.09**2]).sum(1),0,1))
    # Kordeln
    n=normalen(f.P,s.F)
    for v in (1,-1):
        V=vorn(s)(s.A,s.P); P0=[]; ytop=f.P[V&(abs(s.P[:,0]-.028*v)<.008)][:,1].max()+.006; ys=np.linspace(ytop,ytop-.17-.015*v,18)
        for i,yy in enumerate(ys):
            x=.028*v+.006*np.sin(i*.35)*v; j=np.flatnonzero(V&(f.P[:,2]>0)); d=((f.P[j][:,[0,1]]-[x,yy])**2).sum(1); o=np.argsort(d)[:4]; P0.append((f.P[j[o]]+n[j[o]]*.0055).mean(0)*[0,0,1]+[x,yy,0])
        A,B,C=roehre(P0,.0026,7); si,sw=grund_gewichte(f,A); f.netz(A,B,C,1,si=si,sw=sw); A,B,C=roehre(np.array(P0[-3:])-[0,.004,0],.0034,8); si,sw=grund_gewichte(f,A); f.netz(A,B,C,4,si=si,sw=sw)
    f.ausgabe(); return f
def revers(f,yk,breite=.085,laenge_oben=None,kerbe=.80,art=0,bauch=.004,hoehe=.0035,steigend=0.):
    """Revers beidseits auf die Vorderteile legen. yk: Höhe (m, Schnittform) des obersten Knopfs"""
    s=f.s; g=s.g
    for v in (1,-1):
        P=s.P; k=max([k for k,_ in f.kett if P[k][:,1].max()>zu_m(g,5.2)],key=len); w=vorn(s)(s.A,P); lin=[i for i in k if P[i][0]*v>.004 and w[i] and P[i][1]>yk-.01]; lin=np.array(sorted(lin,key=lambda i:P[i][1])); _,t=f.uv_bei(P[lin[len(lin)//2]],lambda A,Q:vorn(s)(A,Q)&(Q[:,0]*v>.004)); uvv={}; 
        for j in np.unique(f.fu[f.teil==t]): uvv[f.von[j]]=f.U[j]
        U=np.array([uvv[i] for i in lin if i in uvv]); l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(U,axis=0),axis=1))]; l/=l[-1]; T=np.linspace(0,1,40); C=np.c_[np.interp(T,l,U[:,0]),np.interp(T,l,U[:,1])]; from scipy.ndimage import gaussian_filter1d; C=gaussian_filter1d(C,2,axis=0,mode='nearest'); d=C[-1]-C[0]; d/=np.linalg.norm(d); n=np.array([d[1],-d[0]]); n*=np.sign(n[0]*v) or 1
        W=np.interp(T,[0,.12,.45,kerbe-.03,kerbe],[.004,.022,.060,.97,1.0],right=1)*1.; W=np.where(T<=kerbe,breite*np.interp(T,[0,.10,.4,kerbe-.02,kerbe],[.05,.28,.68,1.0,.97]),0); ob=T<=kerbe; aussen=(C+n*W[:,None])[ob]; aussen[-1]+=d*steigend; spitz=C[ob][-1]+n*breite*.52-d*.006; ende=C[ob][-1]+d*.012
        q=np.vstack([C[ob]-n*.0015,[ende-n*.0015],[spitz+d*.004],aussen[::-1]]); m0=C.copy(); tr=cKDTree(C); f.flicken(t,q,hoehe=hoehe,art=art,bauch=lambda X:bauch*np.exp(-(tr.query(X)[0]/.018)**2)+.001*ss(.03,.08,tr.query(X)[0]))
    return f
def klappe(f,x,y,b,h,art=0,hoehe=.004,rueck=False,ecke=.018,knopf=None):
    s=f.s; W=hinten(s) if rueck else vorn(s); u,t=f.uv_bei(np.array([x,y,-.2 if rueck else .2]),lambda A,P:W(A,P)&(P[:,0]*x>0)); f.flicken(t,eck(b,h,ecke)+u,hoehe=hoehe,art=art); 
    if knopf is not None: f.knopf(t,u-[0,h-.018],grund=hoehe+.001,art=knopf)
    return u,t
def sakko_bau(name,g,knopf_y=1.75,saum=-.55,knoepfe_n=2,abstand_k=.105,zwei=0.,revers_b=.085,ease=.013,hang=.25,aermel=1.86,halsw=.66,ausschnitt=.62,taschen=True,brusttasche=True,ausstellen=0.05,h=.0095,abst=.012,armweite=None,cut=.55,kerbe=.80,kragen_steg=(.024,.012),kragen_blatt=(.050,.052),hoch=False,bieg=2e-4,offen_unten=True,schulter=.16):
    """Sakko/Mantel/Uniformjacke: vorn bis knopf_y (dm) geschlossen, darüber V-Ausschnitt mit Revers"""
    fr=g=='w'; hl0=halsloch(halsw+.10,.66,.70,yc=5.70,oben=.14); top=5.45
    of=lambda y:np.where(y>knopf_y,ausschnitt*np.clip((y-knopf_y)/(top-knopf_y),0,1.25)**.92,np.where((y<saum+1.6)&offen_unten,cut*np.clip((saum+1.5-y)/1.5,0,1.4)**2.2,-1)-1e-3)
    s=oberteil(name,g,hl0,aermel=aermel,saum=saum,ease=ease,hang=hang,armweite=armweite or ([0,.3,.6,1,1.5,1.90],[.086,.081,.074,.068,.062,.058]),h=h,offen=of,abst=abst,flare=ausstellen,glatt=10)
    naehte_oberteil(s,schulter); s.naht_bei(lambda A,P:P[:,0],lambda A,P:(P[:,2]<0)&(armseite(A)<0)&(P[:,2]<s.rum.mitte(P[:,1])-.03)); s.binden(rockteil=unterteil(g),gewicht=(lambda D,s: rock_gewichte(s,D) if saum<-1.5 else D),runden=26)
    s.fallen(quer=.0,laengs=lambda A,M:np.where(armseite(A)>0,.030,.006),dehn=0,bieg=bieg,pin=lambda A,P:.6*ss(.16,.0,hl0(A)),abstand=np.where(armseite(s.A)>0,.008,abst*.8),reib=.6,schicht=None); f=Fertig(s); f.saum(.02,.0035)
    yk=zu_m(g,knopf_y); revers(f,yk-.004,revers_b,art=1 if hoch else 0,kerbe=kerbe); f.kragen(steg=kragen_steg,blatt=kragen_blatt,auf=.92 if not hoch else .5,art=0,luft=.012,dicke=.003,spitze=.25,bieg=2e-4,fall=.01,nah=lambda A,P:(abs(hl0(A))<.03)&(A[:,Y_]>4.9))
    # Vorderkante und Knöpfe
    yu=max(zu_m(g,saum+1.3) if offen_unten else zu_m(g,saum)+.01,zu_m(g,saum)+.01); V=vorn(s); t,li=leiste(f,.0,(yk-.004,yu),.004+.028*0+.030+zwei,hoehe=.0028,versatz=0); vo=f.uv_bei(np.array([0,yk,.2]),V)[0][1]
    for i in range(knoepfe_n):
        for sx in ((0,) if not zwei else (-.5,.5)): f.knopf(t,li(vo-.012-i*abstand_k)+[sx*(zwei+.02),0],r=.0095 if not fr else .009,hoehe=.004,grund=.0036)
    if taschen:
        for v in (1,-1): klappe(f,.128*v*(1 if not fr else .92),zu_m(g,.95),.145,.055)
    if brusttasche: u,t=f.uv_bei(np.array([.095,zu_m(g,4.0),.2]),lambda A,P:V(A,P)&(P[:,0]>0)); f.flicken(t,dreh(np.array([(-.048,0),(.048,0),(.048,-.022),(-.048,-.022)]),.12)+u,hoehe=.0024,art=0)
    for v in (1,-1):
        J=s.achse('arm',v); d=(J[2]-J[1])/np.linalg.norm(J[2]-J[1]); 
        for i in range(3): u,t=f.uv_bei(J[2]-d*(.012+.016*i)*1.+np.array([.02*v,.0,-.08]),lambda A,P:(P[:,0]*v>0)&(armseite(A)>0)); f.knopf(t,u,r=.006,hoehe=.003)
    return f
@schnitt('sakko')
def sakko(g): f=sakko_bau('sakko',g) if g=='m' else sakko_bau('sakko',g,knopf_y=2.1,saum=-.25,knoepfe_n=1,ease=.012,hang=.1,revers_b=.078); f.ausgabe(deck_abst=.045); return f
@schnitt('mantel')
def mantel(g): f=sakko_bau('mantel',g,knopf_y=2.9,saum=-3.1,knoepfe_n=4,abstand_k=.135,zwei=.075,revers_b=.105,ease=.022,hang=.35,ausstellen=.12,abst=.016,brusttasche=False,armweite=([0,.3,.6,1,1.5,1.93],[.096,.092,.085,.079,.073,.070]),aermel=1.94,offen_unten=False,bieg=3e-4,kragen_steg=(.030,.016),kragen_blatt=(.065,.062),h=.0115); f.s.meta.update(blick=.95,blickhoehe=1.4); f.ausgabe(deck_abst=.045); return f
# ============================================================ Hosen, zweiter Teil
def tunnel(f,art=1):
    """Gummibund mit Kordel"""
    s=f.s; b=s.b; f.art_nach(b,art); y=s.P[:,1].max()-.02
    for v in (1,-1): schnur(f,[(.012*v,y,.3),(.016*v,y-.03,.3),(.022*v,y-.07,.3),(.026*v,y-.11-.01*v,.3)],.0024,2)
def schnur(f,pf,r,art,n=16):
    pf=np.array(pf,float); t=np.linspace(0,1,len(pf)); q=np.linspace(0,1,n); P=np.c_[[np.interp(q,t,pf[:,k]) for k in range(3)]].T; no=normalen(f.P,f.s.F); T=cKDTree(f.P[:,:2]); vv=np.flatnonzero(f.P[:,2]>0); T=cKDTree(f.P[vv][:,:2]); d,i=T.query(P[:,:2],3); Z=f.P[vv][i,2].max(1)+r*1.4; A,B,C=roehre(np.c_[P[:,:2],Z],r,7); si,sw=grund_gewichte(f,A); f.netz(A,B,C,art,si=si,sw=sw)
@schnitt('jogginghose')
def jogginghose(g):
    R=lambda t:np.interp(t,[0,.3,1,1.6,1.9],[.108,.102,.086,.072,.060]); f=hose_bau('jogginghose',g,R=R,laenge=1.90,laengs=.07,passe=False,becken=.006,fuss=.045,bieg=8e-5,bundbreite=.032,bundzug=-.02); f.art_nach(f.s.fb,1); tunnel(f); 
    for v in (1,-1): seitentasche(f,v)
    f.ausgabe(); return f
def seitentasche(f,v,laenge=.15,h=.0022,art=0):
    s=f.s; yb=s.P[:,1].max()-.05; w=lambda A,P:(P[:,0]*v>.05)&(P[:,2]>s.rum.mitte(P[:,1])+.01)&(s.b.d(P)>.034); a,t=f.uv_bei(np.array([.115*v,yb,.1]),w); c,_=f.uv_bei(np.array([.17*v,yb-laenge,.04]),w); r=np.linspace(0,1,12)[:,None]; m=a+(c-a)*r; n=c-a; n=np.array([-n[1],n[0]])/np.linalg.norm(n); f.flicken(t,np.vstack([m,(m+n*.010)[::-1]]),hoehe=h,art=art)
@schnitt('schlafhose')
def schlafhose(g):
    R=lambda t:np.interp(t,[0,.3,1,1.5,2],[.118,.114,.108,.106,.104]); f=hose_bau('schlafhose',g,R=R,laengs=.03,passe=False,becken=.010,bieg=4e-5,bundbreite=.028); tunnel(f,0); f.ausgabe(); return f
@schnitt('schlaghose')
def schlaghose(g):
    k=1 if g=='m' else 1.05; R=lambda t:np.interp(t,[0,.3,.9,1.3,2],[.092,.086,.070,.092,.150*k]); f=hose_bau('schlaghose',g,R=R,laengs=.015,bieg=1.2e-4,laenge=1.98); hosen_teile(f,vtasche='rund'); f.ausgabe(); return f
@schnitt('badehose','m')
def badehose(g):
    R=lambda t:np.interp(t,[0,.3,.85],[.112,.114,.116]); f=hose_bau('badehose',g,laenge=.55,R=R,laengs=.02,passe=False,becken=.006,bieg=4e-5,bundbreite=.034); tunnel(f,0); 
    for v in (1,-1): seitentasche(f,v)
    f.ausgabe(); return f
# ---- freie Bänder auf dem Körper (Träger, Krawatte, Gurte)
def auflegen(g,P,luft,runden=3):
    k=KOERPER[g]; F=tights_fein(g)[1]; H=tights_fein(g)[0][:,:3]; n=normalen(H,F); 
    for _ in range(runden): i=cKDTree(H).query(P,4)[1]; w=1/(((H[i]-P[:,None])**2).sum(2)+1e-6); w/=w.sum(1,keepdims=True); N_=(n[i]*w[:,:,None]).sum(1); L_=np.linalg.norm(N_,axis=1,keepdims=True)+1e-9; N_/=L_; h=((P[:,None]-H[i])*n[i]).sum(2); h=(h*w).sum(1); P=P+N_*np.clip(luft-h,-.012,.012)[:,None]*np.clip(L_*1.6-.6,0,1)
    return P,N_
def glattpfad(P,n,zu=False):
    from scipy.interpolate import splprep,splev; P=np.asarray(P,float); P=np.vstack([P,P[:1]]) if zu else P; t,_=splprep(P.T,s=0,k=min(3,len(P)-1),per=zu); q=np.array(splev(np.linspace(0,1,400),t)).T; l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]; u=np.linspace(0,l[-1],n); return np.c_[[np.interp(u,l,q[:,k]) for k in range(3)]].T
def band3d(g,pfad,breite,dicke=.0025,luft=.007,h=.012,frei=None,n=None,quer=7,woelb=0.,anlegen=True,norm=None,kipp=None):
    """flaches Band entlang pfad; breite(t). Rückgabe P,F,uv,randabstand"""
    P=np.asarray(pfad,float); 
    l=np.linalg.norm(np.diff(glattpfad(P,60),axis=0),axis=1).sum(); n=n or max(4,int(l/h)); P=glattpfad(P,n)
    if anlegen: P,N_=auflegen(g,P,luft)
    else: N_=np.asarray(norm(P) if callable(norm) else np.tile(norm,(n,1)),float)
    from scipy.ndimage import gaussian_filter1d
    if anlegen: P=gaussian_filter1d(P,1.2,axis=0,mode='nearest'); N_=gaussian_filter1d(N_,2,axis=0,mode='nearest')
    t=np.gradient(P,axis=0); t/=np.linalg.norm(t,axis=1,keepdims=True)+1e-9; N_-=t*(N_*t).sum(1,keepdims=True); N_/=np.linalg.norm(N_,axis=1,keepdims=True)+1e-9; S_=np.cross(t,N_); w=np.array([breite(x) for x in np.linspace(0,1,n)]) if callable(breite) else np.full(n,breite); sl=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]
    q=np.linspace(-.5,.5,quer); prof=[(-.5,-.3)]+[(x,1. if abs(x)<.49 else .55) for x in q]+[(.5,-.3)]; X=[];U=[];D=[]
    for (x,z) in prof: X.append(P+S_*(w*x)[:,None]+N_*(dicke*z+woelb*(1-4*x*x))); U.append(np.c_[w*x,-sl]); D.append(w*(.5-abs(x)))
    if anlegen:
        X=[auflegen_min(g,x,luft*.75) for x in X]
    m=len(prof); X=np.array(X).transpose(1,0,2).reshape(-1,3); U=np.array(U).transpose(1,0,2).reshape(-1,2); D=np.array(D).T.ravel(); i=(np.arange(n-1)[:,None]*m+np.arange(m-1)[None]).ravel(); F=np.vstack([np.c_[i,i+1,i+m+1],np.c_[i,i+m+1,i+m]]); no=normalen(X,F)
    if (no*np.repeat(N_,m,0)).sum()<0: F=F[:,::-1]
    # Enden schließen
    return X,F,U,D
def auflegen_min(g,P,luft):
    H,F=tights_fein(g); H=H[:,:3]; n=normalen(H,F); i=cKDTree(H).query(P,4)[1]; w=1/(((H[i]-P[:,None])**2).sum(2)+1e-6); w/=w.sum(1,keepdims=True); N_=(n[i]*w[:,:,None]).sum(1); h=(((P[:,None]-H[i])*n[i]).sum(2)*w).sum(1); return P+N_*np.maximum(0,luft-h)[:,None]
def bandnetz(f,art,*a,**kw): X,F,U,D=band3d(f.s.g,*a,**kw); f.netz(X,F,U,art,dr=D); return X
def traeger_pfad(g,v,vx,vy,hx,hy,sx=.098):
    k=KOERPER[g]; H=tights_fein(g)[0][:,:3]; ys=H[(abs(H[:,0]-sx*v)<.012)][:,1].max(); zs=H[(abs(H[:,0]-sx*v)<.012)&(H[:,1]>ys-.006)][:,2].mean(); a=lambda x,y,z:(x*v,y,z); ft=lambda x,y,s:(lambda m:H[m][:,2].max() if s>0 else H[m][:,2].min())((abs(H[:,0]-x*v)<.02)&(abs(H[:,1]-y)<.02)); L=lambda p,q,t:p+(q-p)*t; pf=[]
    for t in (0,.35,.7): x,y=L(vx,sx,t),L(vy,ys-.03,t); pf.append(a(x,y,ft(x,y,1)))
    pf.append(a(sx,ys+.004,zs)); 
    for t in (.3,.65,1.): x,y=L(sx,hx,t),L(ys-.03,hy,t); pf.append(a(x,y,ft(x,y,-1)))
    return pf
def leerstueck(name,g,y=(0.,.3)):
    """winziger unsichtbarer Grund (für Teile, die nur aus freien Netzen bestehen)"""
    s=Stueck(name,g,.012); s.meta['leer']=1; s.huelle(lambda A:(A[:,Y_]>y[0]-.6)&(A[:,Y_]<y[1]+.6)&(armseite(A)<-.2),[lambda A:A[:,Y_]-y[0],lambda A:y[1]-A[:,Y_],lambda A:A[:,Z_],lambda A:.12-abs(A[:,X_])],-.006); s.vernetzen(); s.binden(); s.R=s.P.copy(); s.S=s.P.copy(); return s
@schnitt('latzhose')
def latzhose(g):
    fr=g=='w'; R=lambda t:np.interp(t,[0,.3,1,1.5,2],[.114,.110,.096,.092,.090]); 
    def ok(A):
        th=np.arctan2(A[:,X_],A[:,Z_]-.1); a=abs(th); H=np.where(a<1.7,1.45+(3.62-1.45)*ss(.98,.60,a),1.45+(2.55-1.45)*ss(2.05,2.75,a)); return (H-A[:,Y_])*.8
    f=hose_bau('latzhose',g,R=R,laengs=.05,bieg=1.1e-4,becken=.010,oberkante=ok,ymax=4.4,bundbreite=.018,passe=False,bundzug=0.,quer=.005); s=f.s; s.b_alt=s.b
    hosen_teile_latz(f)
    f.ausgabe(); return f
def hosen_teile_latz(f):
    s=f.s; g=s.g; yb=zu_m(g,3.62); V=lambda A,P:(armseite(A)<0)&(P[:,2]>s.rum.mitte(P[:,1])); W=lambda v:(lambda A,P:(P[:,0]*v>.002)&(P[:,2]>s.rum.mitte(P[:,1]))); H=lambda v:(lambda A,P:(P[:,0]*v>.002)&(P[:,2]<s.rum.mitte(P[:,1])))
    u,t=f.uv_bei(np.array([.0,yb-.055,.2]),W(1)); 
    for v in (1,-1): u,t=f.uv_bei(np.array([.003*v,yb-.060,.2]),W(v)); q=np.array([(0,0),(.075,0),(.075,-.105),(.065,-.115),(0,-.115)])*[v,1]; f.flicken(t,q+u,hoehe=.0024,art=0)
    yt=zu_m(g,1.25)
    for v in (1,-1):
        u,t=f.uv_bei(np.array([.002*v,yt+.018,.2]),W(v)); u2,_=f.uv_bei(np.array([.15*v,yt+.018,.05]),W(v)); f.flicken(t,np.array([u+[0,.017],u2+[0,.017],u2-[0,.017],u-[0,.017]]),hoehe=.0024,art=0)
        a,t=f.uv_bei(np.array([.085*v,yt-.005,.2]),W(v)); c,_=f.uv_bei(np.array([.155*v,yt-.145,.05]),W(v)); r=np.linspace(0,1,10)[:,None]; m=a+(c-a)*r; f.flicken(t,np.vstack([m,(m+[.013*v,0])[::-1]]),hoehe=.0026,art=0)
        u,t=f.uv_bei(np.array([.085*v,yt-.09,-.2]),H(v)); f.flicken(t,eck(.140,.145,.006)+u,hoehe=.0024,art=0)
        # Träger mit Schnalle
        pf=traeger_pfad(g,v,.078,yb-.045,.030,zu_m(g,2.35)); bandnetz(f,0,pf,.036,luft=.0085,dicke=.0030)
        bandnetz(f,4,[pf[0],tuple(np.array(pf[0])*.8+np.array(pf[1])*.2)],.030,luft=.0125,dicke=.0025,n=4)
        u,t=f.uv_bei(np.array([.078*v,yb-.030,.2]),W(v)); f.knopf(t,u,r=.009,hoehe=.004,art=4,grund=.0075)
    # Kniebesatz
    for v in (1,-1): p=s.achse('bein',v)[1]; u,t=f.uv_bei(p+np.array([0,.0,.15]),lambda A,P:(P[:,0]*v>0)&(P[:,2]>p[2])); f.flicken(t,eck(.135,.20,.01)+u+[0,.09],hoehe=.0022,art=1)
@schnitt('hosentraeger')
def hosentraeger(g):
    s=leerstueck('hosentraeger',g,(.8,.9)); f=Fertig(s)
    for v in (1,-1):
        pf=traeger_pfad(g,v,.075,zu_m(g,1.0),.040,zu_m(g,1.1)); bandnetz(f,0,pf,.028,luft=.010,dicke=.0022); bandnetz(f,4,[pf[0],tuple(np.array(pf[0])*.93+np.array(pf[1])*.07)],.024,luft=.0125,dicke=.003,n=4); bandnetz(f,4,[tuple(np.array(pf[0])*.72+np.array(pf[1])*.28),tuple(np.array(pf[0])*.66+np.array(pf[1])*.34)],.034,luft=.0135,dicke=.002,n=4)
    f.ausgabe(deck_abst=9); return f
@schnitt('guertel')
def guertel(g):
    s=leerstueck('guertel',g,(.6,.7)); f=Fertig(s); y=zu_m(g,.98)-.018; w=np.linspace(0,2*np.pi,40); R=s.rum; pf=[(np.sin(a)*r,y,np.cos(a)*r+R.mitte(y)) for a in w for r in [R.radius(R.R,np.array([a]),np.array([y]))[0]]]; bandnetz(f,6,pf,.031,luft=.011,dicke=.0030,h=.010)
    z=pf[0][2]; n=24; a=np.arange(n)/n*2*np.pi; eck_=lambda c:np.sign(c)*abs(c)**.35; q=np.c_[.026*eck_(np.cos(a)),y+.022*eck_(np.sin(a)),np.full(n,z+.016)-.0]; A,B,C=roehre(np.vstack([q,q[:1]]),.0026,8); f.netz(A,B,C,4); A,B,C=roehre(np.array([[-.026,y,z+.017],[.0,y,z+.019],[.024,y,z+.018]]),.0018,7); f.netz(A,B,C,4); f.ausgabe(deck_abst=9); return f
# ============================================================ Röcke und Kleider
def rock_bau(name,g,y1,bund=1.62,ausstellen=.12,falten=.0,quer=.02,sitz=.004,h=.0105,bundbreite=.034,bieg=5e-5,knie=.55,hueft=.006,wellen=0,saum_s=.02):
    s=Stueck(name,g,h); s.meta.update(art='rock',blick=.7,blickhoehe=1.3); s.huelle(lambda A:(A[:,Y_]>.9)&(A[:,Y_]<2.4)&(armseite(A)<0),[lambda A:A[:,Y_]-1.25,lambda A:bund-A[:,Y_]],sitz); B=np.maximum.accumulate(s.rum.R[::-1],0)[::-1]; hy=zu_m(g,.35); ih=np.argmin(abs(s.rum.ys-hy)); Bh=np.maximum.accumulate(np.where((s.rum.ys<=s.rum.ys[-1])[:,None],s.rum.R,0)[::-1],0)[::-1]
    def R(th,y,r0=None): u=np.maximum(0,zu_m(g,.9)-y); ym=np.maximum(y,s.rum.ys[ih]*0+zu_m(g,-.2)); return np.maximum(s.rum.radius(s.rum.R,th,ym),s.rum.radius(s.rum.R,th,np.maximum(y,hy)))+hueft+u*ausstellen*(1+.0*np.cos(2*th))+wellen*np.sin(th*18)*ss(0,.12,u)*np.minimum(u*.05,.012)
    s.verlaengern(zu_m(g,y1),R,schritt=.018); s.vernetzen(); s.glaetten(4); s.abstand_sichern(sitz); b=s.band(lambda P:P[:,1].mean()>zu_m(g,1.2),bundbreite); s.b=b
    s.naht_bei(lambda A,P:P[:,2]-s.rum.mitte(P[:,1])+.005); s.binden(rockteil=lambda A,P:P[:,1]<zu_m(g,.6),gewicht=lambda D,s:rock_gewichte(s,D,knie=knie),runden=16)
    s.fallen(quer=lambda A,M:np.where(b.d(M)<bundbreite,0,quer*ss(0,.15,b.d(M))),laengs=falten,dehn=0,bieg=bieg,pin=lambda A,P:np.where(b.d(P)<bundbreite,.9,0),zeit=(.6,1.8),reib=.3); f=Fertig(s); f.saum(saum_s); return f
@schnitt('rock','w')
def rock(g): f=rock_bau('rock',g,-3.4,ausstellen=.20,quer=.03); f.ausgabe(); return f
@schnitt('minirock','w')
def minirock(g): f=rock_bau('minirock',g,-1.9,ausstellen=.10,quer=.0,bieg=1.2e-4,hueft=.005); hose_deko_rock(f); f.ausgabe(); return f
def hose_deko_rock(f):
    s=f.s; g=s.g; yb=s.P[:,1].max()-.036; V=lambda A,P:(P[:,2]>s.rum.mitte(P[:,1]))&(s.b.d(P)>.036); t,li=leiste(f,0,(yb-.004,s.P[:,1].min()+.01),.030,hoehe=.002); u,_=f.uv_bei(np.array([0,yb,.2]),V); knoepfe(f,t,li,u[1]-.02-np.arange(6)*.055,art=4,grund=.0026,r=.0075)
    for v in (1,-1): u,t=f.uv_bei(np.array([.10*v,yb-.05,.2]),V); f.flicken(t,eck(.105,.115,.012)+u,hoehe=.0024,art=0)
@schnitt('langrock','w')
def langrock(g): f=rock_bau('langrock',g,-7.9,ausstellen=.26,quer=.04,h=.0125,bieg=6e-5,knie=.7,wellen=1,saum_s=.03); f.ausgabe(); return f
def kleid_bau(name,g,y1,hl,aermel,ausstellen=.18,ease=.007,hang=.2,quer=.02,armfrei=False,armloch=0.,knie=.55,h=.0105,armweite=None,taille=True,halsband=.012,laengs=.02,bieg=5e-5):
    """Kleid: Oberteil bis zur Taille, darunter ausgestellter Rock"""
    fr=g=='w'; s=Stueck(name,g,h); s.meta.update(art='kleid',blick=.95,blickhoehe=1.5); sch=[lambda A:np.where(armseite(A)<.3,A[:,Y_]-1.3,1)]; sch+= [lambda A:-(armseite(A)-armloch)] if armfrei else [lambda A:np.where(armseite(A)>.1,aermel-A[:,TA],1)]; sch.append(hl); s.huelle(lambda A:A[:,Y_]>.8,sch,.004); R0=rumpf_radius(s,ease,hang); hy=zu_m(g,.35)
    def R(th,y,r0=None): u=np.maximum(0,zu_m(g,1.3)-y); return np.where(y>hy,R0(th,y),np.maximum(R0(th,np.full_like(y,hy)),0))+u*ausstellen
    s.verlaengern(zu_m(g,y1),R,schritt=.018); s.vernetzen(); s.weite_rumpf(R0,5.1,4.7) 
    if armweite and not armfrei: s.rohr('arm',lambda t:np.interp(t,*armweite)*.86)
    s.glaetten(6); s.abstand_sichern(.004); b=s.band(oben_rand(g),halsband) if halsband else None; naehte_oberteil(s,.10 if not armfrei else armloch+.03,arm=not armfrei,unterarm=not armfrei); yt=zu_m(g,2.05); s.yt=yt
    if taille: s.naht_bei(lambda A,P:P[:,1]-yt,lambda A,P:armseite(A)<0)
    s.binden(rockteil=lambda A,P:(P[:,1]<zu_m(g,.6))&(armseite(A)<0),gewicht=lambda D,s:rock_gewichte(s,D,knie=knie),runden=16)
    s.fallen(quer=lambda A,M:np.where(armseite(A)>0,.0,quer*ss(yt+.02,yt-.12,M[:,1])-.015*bump(M[:,1],yt,.05)),laengs=laengs,dehn=0,bieg=bieg,pin=lambda A,P:.35*ss(.06,.0,hl(A)),zeit=(.8,1.8)); f=Fertig(s)
    if b: f.art_nach(b,1)
    f.saum(.016); return f
@schnitt('kleid','w')
def kleid(g): f=kleid_bau('kleid',g,-3.3,halsloch(.92,1.15,.72),.50,armweite=([0,.5],[.080,.078])); f.ausgabe(); return f
@schnitt('abendkleid','w')
def abendkleid(g): f=kleid_bau('abendkleid',g,-7.7,halsloch(.98,1.45,.85),.5,armfrei=True,armloch=-.10,ausstellen=.16,ease=.005,hang=.05,quer=.03,h=.0125,knie=.7); f.ausgabe(); return f
@schnitt('kittelschuerze','w')
def kittelschuerze(g):
    f=kleid_bau('kittelschuerze',g,-3.4,halsloch(.86,1.0,.72),.5,armfrei=True,armloch=.05,ausstellen=.12,ease=.012,hang=.35,quer=.012,taille=False); s=f.s; V=vorn(s)(s.A,s.P)&(abs(s.P[:,0])<.012); yo=s.P[V][:,1].max(); t,li=leiste(f,0,(yo-.004,s.P[:,1].min()+.006),.034,art=0); u,_=f.uv_bei(np.array([0,yo,.2]),vorn(s)); knoepfe(f,t,li,u[1]-.025-np.arange(8)*.095,r=.0085,hoehe=.0035,grund=.0026)
    for v in (1,-1): u,t=f.uv_bei(np.array([.115*v,zu_m(g,.55),.2]),lambda A,P:(P[:,2]>s.rum.mitte(P[:,1]))&(P[:,0]*v>0)); f.flicken(t,eck(.135,.15,.02)+u,hoehe=.0022,art=0); f.flicken(t,eck(.137,.020,.002)+u+[0,.002],hoehe=.0034,art=1)
    f.ausgabe(); return f
# ============================================================ Oberteile, zweiter Teil
@schnitt('tanktop')
def tanktop(g):
    fr=g=='w'; s=oberteil('tanktop',g,halsloch(.90,1.35,.95),saum=.2 if not fr else .35,ease=.004,hang=.35 if not fr else .2,armfrei=True,armloch=-.22); b=s.band(lambda P:P[:,1].mean()>zu_m(g,3.2),.011); naehte_oberteil(s,0,arm=False,unterarm=False); s.binden(rockteil=unterteil(g)); s.fallen(quer=.0,laengs=.02,dehn=0,bieg=3e-5,pin=lambda A,P:.3*ss(.05,.01,b.d(P))); f=Fertig(s); f.art_nach(b,1); f.saum(); f.ausgabe(); return f
@schnitt('polo')
def polo(g):
    fr=g=='w'; s=oberteil('polo',g,halsloch(.68,.66,.62,yc=5.70,oben=.13),aermel=.66 if not fr else .5,saum=.2 if not fr else .35,ease=.010 if not fr else .007,hang=.5 if not fr else .35,armweite=([0,.6],[.079,.070])); m=s.band(arm_rand2(g),.022); naehte_oberteil(s,.10); s.binden(rockteil=unterteil(g)); s.fallen(quer=lambda A,M:np.where(m.d(M)<.022,-.04,.01),laengs=.03,dehn=0,bieg=4e-5,pin=lambda A,P:.4*ss(4.9,5.4,A[:,Y_])); f=Fertig(s); f.art_nach(m,1); f.saum(); f.kragen(auf=.10,art=1,steg=(.020,.016),blatt=(.036,.056)); V=vorn(s)(s.A,s.P)&(abs(s.P[:,0])<.012); yo=s.P[V][:,1].max(); t,li=leiste(f,0,(yo-.004,yo-.15),.030); u,_=f.uv_bei(np.array([0,yo,.2]),vorn(s)); knoepfe(f,t,li,u[1]-.022-np.arange(3)*.045,grund=.0026); f.ausgabe(); return f
arm_rand2=lambda g:(lambda P:abs(P[:,0].mean())>.14 and P[:,1].mean()>zu_m(g,2.5))
@schnitt('hemdkurz')
def hemdkurz(g): f=hemd_bau('hemdkurz',g,vneck=.55,aermel=.78 if g=='m' else .6,rund=False,saum=-.05,armweite=([0,.8],[.086,.086])); f.ausgabe(); return f
@schnitt('hemdzu')
def hemdzu(g): f=hemd_bau('hemdzu',g,tasche=False,ease=.008,hang=.35,kragen=dict(auf=.05,spitze=-.55,blatt=(.040,.072))); f.ausgabe(); return f
@schnitt('hemdarbeit')
def hemdarbeit(g):
    f=hemd_bau('hemdarbeit',g,vneck=.55,ease=.014,hang=.6,tasche=False,rund=True); s=f.s
    for v in (1,-1): u,t=f.uv_bei(np.array([.080*v,zu_m(g,4.35),.2]),lambda A,P:vorn(s)(A,P)&(P[:,0]*v>0)); f.flicken(t,eck(.115,.125,.014)+u,hoehe=.0018); f.flicken(t,eck(.119,.045,.004,.014)+u+[0,.004],hoehe=.0036); f.knopf(t,u-[0,.044],grund=.0045)
    f.ausgabe(); return f
@schnitt('hemdstehkragen')
def hemdstehkragen(g): f=hemd_bau('hemdstehkragen',g,tasche=False,ease=.014,hang=.55,vneck=.25 if g=='m' else 0.,kragen=dict(umlege=False,steg=(.030,.024),art=1,auf=.12) if g=='m' else dict(umlege=False,steg=(.050,.046),art=1,auf=.02)); f.ausgabe(); return f
@schnitt('bluse','w')
def bluse(g): f=hemd_bau('bluse',g,tasche=False,ease=.009,hang=.3,vneck=.75,falten=.09,armweite=([0,.4,1,1.7,1.93],[.082,.080,.076,.078,.050]),manschette=.045,kragen=dict(blatt=(.038,.055),spitze=.2),saum=-.1); f.ausgabe(); return f
@schnitt('schlafhemd')
def schlafhemd(g):
    f=hemd_bau('schlafhemd',g,ease=.020,hang=.6,rund=False,saum=-.4,vneck=1.1,aermel=1.86,manschette=.05,armweite=([0,.6,1,1.5,1.93],[.092,.086,.080,.076,.074]),kragen=dict(blatt=(.050,.075),steg=(.014,.010),auf=.42,spitze=-.1),knopfzahl=4); f.ausgabe(); return f
@schnitt('rolli')
def rolli(g):
    fr=g=='w'; hl=halsloch(.66,.60,.62,yc=5.72,oben=.12); f=strick_bau('rolli',g,.008 if not fr else .006,.35 if not fr else .2,hl,-.05 if not fr else .1,halsband=0,armweite=([0,.6,1,1.6,1.97],[.078,.068,.060,.052,.044])); f.kragen(steg=(.052,.046),blatt=(.046,.042),auf=.002,art=1,spitze=0,luft=.004,dicke=.003,blattform=lambda v:np.full_like(v,.044)); f.ausgabe(); return f
@schnitt('strickjacke')
def strickjacke(g):
    f=vorn_offen_bau('strickjacke',g,knopf_y=3.4,saum=-.2,ease=.014,hang=.4,ausschnitt=.48,band=.03,knoepfe_n=5); f.ausgabe(deck_abst=.042); return f
def vorn_offen_bau(name,g,knopf_y,saum,ease,hang,ausschnitt,band=0.,knoepfe_n=5,armfrei=False,armloch=0.,aermel=1.95,abst=.008,h=.0095,bieg=1e-4,flare=0.,halsw=.72,taschen=True,armweite=None,bund=.045,schulter=.06,spitz=None):
    """V-Ausschnitt ohne Kragen, vorn geknöpft (Strickjacke, Weste)"""
    fr=g=='w'; hl0=halsloch(halsw+.08,.70,.72,yc=5.68,oben=.18); top=5.45; of=lambda y:np.where(y>knopf_y,ausschnitt*np.clip((y-knopf_y)/(top-knopf_y),0,1.2)**.95,-1e-3)
    sm=saum if spitz is None else (lambda th:saum-spitz*np.exp(-((abs(np.where(th>np.pi,th-2*np.pi,th))-.42)/.22)**2))
    s=oberteil(name,g,hl0,aermel=aermel,saum=sm,ease=ease,hang=hang,armweite=armweite or ([0,.6,1,1.6,1.97],[.086,.077,.069,.060,.050]),h=h,offen=of,abst=abst,flare=flare,armfrei=armfrei,armloch=armloch)
    ob=lambda P:P[:,1].max()>zu_m(g,5.0); b=s.band(ob,band) if band else None; m=s.band(arm_rand(g),.055) if (bund and not armfrei) else None; u=s.band(unten_rand(g),bund) if bund else None; naehte_oberteil(s,schulter,arm=not armfrei,unterarm=not armfrei); s.binden(rockteil=unterteil(g))
    nm=lambda M:np.zeros(len(M),bool) if m is None else m.d(M)<.055
    s.fallen(quer=lambda A,M:np.where(nm(M),-.2,np.where(u.d(M)<bund,-.08,.005) if u else .0),laengs=lambda A,M:np.where(armseite(A)>0,.05,.02),dehn=0,bieg=bieg,pin=lambda A,P:.5*ss(.1,0,hl0(A)),abstand=np.full(len(s.P),abst*.8)); f=Fertig(s)
    if b: f.art_nach(b,1)
    if m: f.art_nach(m,1)
    if u: f.art_nach(u,1)
    f.saum(.012,.003); yk=zu_m(g,knopf_y); V=vorn(s)(s.A,s.P)&(abs(s.P[:,0])<.015); yu=s.P[V][:,1].min(); t,li=leiste(f,0,(yk-.002,yu+.003),.034,art=1 if band else 0,hoehe=.0026); u0,_=f.uv_bei(np.array([0,yk,.2]),vorn(s)); knoepfe(f,t,li,np.linspace(u0[1]-.014,u0[1]-(yk-yu)+.035,knoepfe_n),r=.008,hoehe=.0035,grund=.0032)
    if taschen:
        for v in (1,-1): u,t=f.uv_bei(np.array([.092*v,zu_m(g,1.45),.2]),lambda A,P:vorn(s)(A,P)&(P[:,0]*v>0)); f.flicken(t,dreh(eck(.095,.014,.002),-.10*v)+u,hoehe=.0026,art=0)
    return f
@schnitt('weste')
def weste(g):
    f=vorn_offen_bau('weste',g,knopf_y=3.5,saum=.75,ease=.006,hang=.12,ausschnitt=.62,armfrei=True,armloch=-.12,bund=0,abst=.008,bieg=2e-4,spitz=.55,knoepfe_n=5); f.ausgabe(deck_abst=.042); return f
def streifen_art(f,art,fn): f.art_nach(fn,art)
@schnitt('warnweste')
def warnweste(g):
    s=oberteil('warnweste',g,(lambda A:np.minimum(halsloch(.98,.9,.72)(A),np.where((A[:,Z_]>.2)&(A[:,Y_]>3.9),abs(A[:,X_])-.85*np.clip((A[:,Y_]-3.95)/1.5,0,1.3),1.))),saum=-.35,ease=.026,hang=.75,armfrei=True,armloch=.10,abst=.014,h=.0095); g_=g; b=s.band(lambda P:True,.010)
    y=[zu_m(g,2.55),zu_m(g,.95)]; br=.050
    for yy in y:
        for d_ in (-br/2,br/2): s.weich_naht(lambda A,P,d_=d_,yy=yy:P[:,1]-(yy+d_),lambda A,P:P[:,1]<zu_m(g,3.4))
    xs=lambda P:abs(P[:,0])-.118; o=lambda A,P:P[:,1]>y[0]+br/2
    for d_ in (-br/2,br/2): s.weich_naht(lambda A,P,d_=d_:xs(P)-d_,o)
    naehte_oberteil(s,.13,arm=False,unterarm=False); s.binden(rockteil=unterteil(g)); s.fallen(quer=.008,laengs=.015,dehn=0,bieg=6e-5,pin=lambda A,P:.2*ss(4.9,5.3,A[:,Y_]),abstand=np.full(len(s.P),.010)); f=Fertig(s); f.art_nach(lambda A,P:(o(A,P))&(abs(xs(P))<br/2),5)
    for yy in y: f.art_nach(lambda A,P:abs(P[:,1]-yy)<br/2,5)
    f.art_nach(b,1); f.saum(.012); V=vorn(s)(s.A,s.P)&(abs(s.P[:,0])<.012); yo=s.P[V][:,1].max(); t,li=leiste(f,0,(yo-.002,s.P[V][:,1].min()+.003),.006,art=2,hoehe=.0016); f.ausgabe(deck_weit=.11); return f
def jacke_bau(name,g,saum=-.25,ease=.022,hang=.55,kragenart=1,bund=.055,kapuz=False,abst=.012,h=.0100,reiss=True,bieg=1.6e-4,armweite=None,polster=0,laenge=1.97,flare=0.):
    fr=g=='w'; hl=halsloch(.76,.70,.70,yc=5.70,oben=.16); s=oberteil(name,g,hl,aermel=laenge,saum=saum,ease=ease,hang=hang,armweite=armweite or ([0,.6,1,1.6,1.97],[.100,.090,.080,.070,.058]),h=h,abst=abst,flare=flare); m=s.band(arm_rand(g),bund or .03); u=s.band(unten_rand(g),bund) if bund else None; naehte_oberteil(s,.08)
    if polster:
        for i in range(1,9): yy=zu_m(g,saum)+.05+i*polster; s.weich_naht(lambda A,P,yy=yy:P[:,1]-yy,lambda A,P:(armseite(A)<.08)&(P[:,1]<zu_m(g,5.0)))
    s.binden(rockteil=unterteil(g),**(dict(gewicht=lambda D,s:rock_gewichte(s,D),runden=26) if saum<-1.5 else {})); s.fallen(quer=lambda A,M:np.where(m.d(M)<(bund or .03),-.18 if bund else 0,np.where(u.d(M)<bund,-.10,.01) if u else .01),laengs=lambda A,M:np.where(armseite(A)>0,.06,.035),dehn=0,bieg=bieg,pin=lambda A,P:.5*ss(.1,0,hl(A)),abstand=np.where(m.d(s.P)<.05,.006,abst*.8)); f=Fertig(s)
    if bund: f.art_nach(m,1); f.art_nach(u,1)
    f.saum(.014,.0035)
    if kapuz: kapuze(f)
    else: f.kragen(umlege=False,steg=(.050,.050),auf=.06,art=kragenart,dicke=.0045,luft=.010)
    V=vorn(s)(s.A,s.P)&(abs(s.P[:,0])<.012); yo,yu=s.P[V][:,1].max(),s.P[V][:,1].min()
    if reiss:
        t,li=leiste(f,0,(yo-.002,yu+.002),.030,art=0,hoehe=.0016); leiste(f,0,(yo-.002,yu+.002),.0085,art=4,hoehe=.0034); u0,_=f.uv_bei(np.array([0,yo,.2]),vorn(s)); f.flicken(t,eck(.007,.026,.002)+li(u0[1]-.015),hoehe=.0075,art=4,h=.004)
    for v in (1,-1): a,t=f.uv_bei(np.array([.105*v,zu_m(g,1.75),.2]),lambda A,P:vorn(s)(A,P)&(P[:,0]*v>.02)); f.flicken(t,dreh(eck(.016,.150,.003),.32*v)+a,hoehe=.0034,art=0)
    return f
@schnitt('jacke')
def jacke(g): f=jacke_bau('jacke',g); f.ausgabe(deck_abst=.042); return f
@schnitt('parka')
def parka(g):
    f=jacke_bau('parka',g,saum=-2.0,ease=.026,hang=.6,bund=0,kapuz=True,abst=.014,flare=.05,h=.0110); s=f.s; s.meta.update(blick=1.05,blickhoehe=1.25)
    for v in (1,-1): W=lambda A,P:(P[:,2]>s.rum.mitte(P[:,1]))&(P[:,0]*v>.02)&(armseite(A)<0); u,t=f.uv_bei(np.array([.135*v,zu_m(g,.5),.2]),W); f.flicken(t,eck(.165,.175,.012)+u,hoehe=.0040,art=0); f.flicken(t,eck(.170,.060,.010)+u+[0,.006],hoehe=.0065,art=0); f.knopf(t,u+[0,-.040],r=.008,hoehe=.003,grund=.0075,art=4)
    f.ausgabe(); return f
@schnitt('daunenjacke')
def daunenjacke(g): f=jacke_bau('daunenjacke',g,polster=.062,ease=.032,hang=.5,abst=.016,bieg=8e-5,armweite=([0,.6,1,1.6,1.97],[.112,.104,.094,.082,.060])); f.ausgabe(); return f
@schnitt('arbeitsjacke')
def arbeitsjacke(g):
    f=jacke_bau('arbeitsjacke',g,saum=-.55,ease=.022,hang=.6,bund=0,reiss=False,kragenart=0); s=f.s; V=vorn(s)(s.A,s.P)&(abs(s.P[:,0])<.012); yo,yu=s.P[V][:,1].max(),s.P[V][:,1].min(); t,li=leiste(f,0,(yo-.002,yu+.004),.036,hoehe=.0026); u0,_=f.uv_bei(np.array([0,yo,.2]),vorn(s)); knoepfe(f,t,li,np.linspace(u0[1]-.02,u0[1]-(yo-yu)+.09,6),r=.008,art=4,grund=.0032)
    for v in (1,-1):
        W=lambda A,P:vorn(s)(A,P)&(P[:,0]*v>0); u,t=f.uv_bei(np.array([.085*v,zu_m(g,4.25),.2]),W); f.flicken(t,eck(.12,.13,.012)+u,hoehe=.0026); f.flicken(t,eck(.124,.045,.006,.012)+u+[0,.004],hoehe=.0046); f.knopf(t,u-[0,.043],grund=.0055,art=4)
    f.ausgabe(); return f
@schnitt('zweireiher')
def zweireiher(g): f=sakko_bau('zweireiher',g,knopf_y=2.7 if g=='m' else 2.9,saum=-.6 if g=='m' else -.35,knoepfe_n=3,abstand_k=.088,zwei=.085,cut=0.,offen_unten=False,ease=.014 if g=='m' else .012,hang=.22 if g=='m' else .1,brusttasche=False,ausschnitt=.55); aermelringe(f); f.ausgabe(deck_abst=.045); return f
def aermelringe(f,anzahl=3):
    """Zierstreifen am Ärmel (art 2; gleiche Farbe wie art 0 = unsichtbar)"""
    s=f.s; g=s.g
    for v in (1,-1):
        J=s.achse('arm',v); d=(J[2]-J[1])/np.linalg.norm(J[2]-J[1])
        for i in range(anzahl):
            m=(s.P[:,0]*v>0)&(armseite(s.A)>0); lage=(s.P-J[2])@d; tt=-.045-.021*i; b=f.fu; j=f.von; w=(s.P[j][:,0]*v>0)&(armseite(s.A[j])>0)&(abs(lage[j]-tt)<.02)
            for t in np.unique(f.teil):
                q=np.unique(f.fu[f.teil==t]); q=q[w[q]]
                if len(q)<12: continue
                U=f.U[q]; L=lage[j[q]]; M=np.c_[U,np.ones(len(U))]; c=np.linalg.lstsq(M,L,rcond=None)[0]; r=c[:2]/np.linalg.norm(c[:2]); quer=np.array([-r[1],r[0]]); x=(U@quer); o=np.linspace(x.min()+.0015,x.max()-.0015,24); base=((tt-c[2])/np.linalg.norm(c[:2])); P=np.outer(o,quer)+base*r; f.flicken(t,np.vstack([P+r*.0055,(P-r*.0055)[::-1]]),hoehe=.0014,art=2,h=.008)
@schnitt('laborkittel')
def laborkittel(g): f=sakko_bau('laborkittel',g,knopf_y=3.3,saum=-3.2,knoepfe_n=5,abstand_k=.125,revers_b=.070,ease=.018,hang=.4,ausstellen=.10,brusttasche=False,ausschnitt=.50,offen_unten=False,bieg=7e-5,armweite=([0,.3,.6,1,1.5,1.93],[.094,.090,.082,.074,.068,.064]),aermel=1.93,kragen_steg=(.022,.012),kragen_blatt=(.044,.046),h=.0110,taschen=False,abst=.012); s=f.s; s.meta.update(blick=.95,blickhoehe=1.4); kitteltaschen(f); f.ausgabe(deck_abst=.045); return f
def kitteltaschen(f):
    s=f.s; g=s.g; u,t=f.uv_bei(np.array([.095,zu_m(g,4.1),.2]),lambda A,P:vorn(s)(A,P)&(P[:,0]>0)); f.flicken(t,eck(.10,.12,.008)+u,hoehe=.0018); f.flicken(t,eck(.102,.02,.002)+u,hoehe=.003)
    for v in (1,-1): u,t=f.uv_bei(np.array([.135*v,zu_m(g,.55),.2]),lambda A,P:(P[:,2]>s.rum.mitte(P[:,1]))&(P[:,0]*v>.02)&(armseite(A)<0)); f.flicken(t,eck(.155,.19,.012)+u,hoehe=.0020); f.flicken(t,eck(.157,.028,.002)+u,hoehe=.0034)
@schnitt('gehrock','m')
def gehrock(g): f=sakko_bau('gehrock',g,knopf_y=2.6,saum=-3.0,knoepfe_n=3,abstand_k=.085,revers_b=.080,ease=.012,hang=.2,ausstellen=.14,brusttasche=False,taschen=False,cut=.9,offen_unten=True,h=.0110); f.s.meta.update(blick=.95,blickhoehe=1.4); f.ausgabe(deck_abst=.045); return f
# ============================================================ eng anliegend, ohne Simulation
def eng_bau(name,g,behalten,schnitte,abst,h=.010,bandw=.0,bandart=1,art=None):
    s=Stueck(name,g,h); s.meta.update(blick=.9,blickhoehe=1.6); 
    if art: s.meta['art']=art
    s.huelle(behalten,schnitte,abst); s.vernetzen(); s.glaetten(5); s.abstand_sichern(abst); b=s.band(lambda P:True,bandw) if bandw else None; s.binden(runden=6); s.R=s.P.copy(); s.S=s.folge_punkte()[-1]; f=Fertig(s)
    if b: f.art_nach(b,bandart)
    f.saum(.008,.0014); return f
@schnitt('badeanzug','w')
def badeanzug(g):
    def bein(A): t=abs(A[:,X_])-.12; return A[:,Y_]-(-.55+1.05*np.clip(t/1.25,0,1)**.8+.35*(A[:,Z_]<-.1)*0)
    f=eng_bau('badeanzug',g,lambda A:(A[:,Y_]>-1.4)&(armseite(A)<.4),[bein,lambda A:-(armseite(A)+.30),halsloch(.98,1.75,1.5,nacken=-.9)],.003,bandw=.008); f.ausgabe(); return f
@schnitt('strumpfhose','w')
def strumpfhose(g): f=eng_bau('strumpfhose',g,lambda A:(A[:,Y_]<2.)&(armseite(A)<0),[lambda A:1.5-A[:,Y_]],.0016,art='hose',h=.012); f.ausgabe(); return f
@schnitt('leggings')
def leggings(g): f=eng_bau('leggings',g,lambda A:(A[:,Y_]<2.4)&(armseite(A)<0),[lambda A:1.35-A[:,Y_],lambda A:np.where(A[:,Y_]<-.6,1.88-A[:,TB],1)],.0028,art='hose',bandw=.02); f.ausgabe(); return f
@schnitt('socken')
def socken(g): f=eng_bau('socken',g,lambda A:A[:,TB]>1.2,[lambda A:A[:,TB]-1.62],.0022,bandw=.03,h=.009); f.ausgabe(); return f
@schnitt('kniestruempfe')
def kniestruempfe(g): f=eng_bau('kniestruempfe',g,lambda A:A[:,TB]>.9,[lambda A:A[:,TB]-1.16],.0022,bandw=.03,h=.011); f.ausgabe(); return f
def haupt():
    import kleid_sim as ks,os; import __main__; SCHNITTE=getattr(__main__,"SCHNITTE")
    arg=sys.argv[1:]; bild=os.environ.get('BILD')
    for n in (arg or list(SCHNITTE)):
        n,_,g0=n.partition(':'); fn,gs=SCHNITTE[n]
        for g in (g0 or gs):
            t=time.time(); f=fn(g); print(n,g,f'{time.time()-t:.0f}s',flush=True)
            if bild: C=np.array([[.12,.3,.62],[.8,.8,.75],[.5,.1,.1],[.9,.9,.85],[.7,.7,.72],[.9,.9,.9],[.2,.1,.05],[.05,.05,.05]]); ks.vorschau(f'{bild}/{n}_{g}.jpg',[(f.S,f.weldF[f.art==a],tuple(C[a])) for a in np.unique(f.art)]+[(folge(g)[0][-1][2],folge(g)[1],(.45,.45,.47))],mitte=(0,float(os.environ.get('MITTE',f.s.meta.get('blick',1.15))),0),hoehe=float(os.environ.get('HOEHE',f.s.meta.get('blickhoehe',1.0))),px=(600,700),ansichten=((0,0),(50,0),(180,0)))
if __name__=='__main__': haupt()
