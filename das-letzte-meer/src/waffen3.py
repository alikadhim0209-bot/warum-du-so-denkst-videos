"""20 Sonnenfresser: zwei Riesenschwerter mit echter Spitze, die sich innen als Sichel um eine Sonne schliessen, Griffe mit Kette (Nunchaku).
waffen3.py NR [gross] -> out/x<NR>[g].jpg"""
from waffen2 import *
import waffen2
Z0=np.array((0.,.50)); KE3=dict(L=.080,W=.055,r=.0115)
rad_=np.radians
def bogen(r,w0,w1,n=70,Z=Z0):
    w=rad_(np.linspace(w0,w1,n)); r=np.interp(np.linspace(0,1,n),np.linspace(0,1,len(np.atleast_1d(r))),np.atleast_1d(r)); return Z+np.stack([np.cos(w)*r,np.sin(w)*r],1)
def welle_(P,amp,n,rein=0.0):
    P=np.asarray(P,float); T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; t=np.linspace(0,1,len(P)); return P+np.stack([T[:,1],-T[:,0]],1)*(amp*np.sin(t*2*np.pi*n)*np.clip(np.minimum(t,1-t)*7,0,1))[:,None]
def mond(ri=.43,w0=240,we=70,hb=.17,nk=122,tip=(-.585,1.90),aus=((-.715,1.50),(-.750,1.05),(-.745,.60),(-.63,.21)),b0=.17,cs=((-.415,1.09),(-.430,1.48)),grad=False,wl=None):
    """linke Haelfte: Sichel innen (v), Sichelruecken (a), Kerbe bis Schwertspitze (c), Schwertruecken (e)"""
    v=bogen(ri,w0,we,110); t=np.linspace(0,1,60); a=Z0+((ri+.002+hb*np.sin(t*np.pi/2)**.75)[:,None])*np.stack([np.cos(rad_(we+(nk-we)*t)),np.sin(rad_(we+(nk-we)*t))],1)
    st=lambda P,n: (lambda P,q: np.stack([np.interp(np.linspace(0,q[-1],n),q,P[:,0]),np.interp(np.linspace(0,q[-1],n),q,P[:,1])],1))(np.array(P,float),np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.array(P,float),axis=0),axis=1))])
    if not grad: m1=lambda p,q,k: ((p[0]+q[0])/2+k,(p[1]+q[1])/2); aus=(m1(tip,aus[0],-.030),*aus); cs=(*cs,m1(tip,cs[-1],.026))   # gerade, scharfe Spitze
    K=st if grad else (lambda P,n: kurve(P,n)); u=bogen(ri+b0,w0,w0,2)[0]; c=K([tuple(a[-1]),*cs,tip],50); e=K([tip,*aus,tuple(u)],110)
    if wl: c=welle_(c,wl[0],wl[1]*.5); e=welle_(e,wl[0],wl[1])
    return v,a,c,e
def schn(seg,w,d,mat,innen_pkt):
    """silberne Schneide; Richtung wird in der Mitte des Stuecks bestimmt"""
    seg=np.asarray(seg,float); n=len(seg); W=np.interp(np.linspace(0,1,n),np.linspace(0,1,len(w)),w); T=np.gradient(seg,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]+1e-9; N=np.stack([T[:,1],-T[:,0]],1); k=n//2; s=np.sign(np.dot(N[k],np.asarray(innen_pkt)-seg[k])) or 1; inn=seg+N*(W*s)[:,None]; V=[]
    for i in range(n): o_,q=seg[i],inn[i]; h=min(d*.92,W[i]*.55); mi=o_*.42+q*.58; V+=[(o_[0],0,o_[1]),(mi[0],-h*.62,mi[1]),(q[0],-h,q[1]),(q[0],h,q[1]),(mi[0],h*.62,mi[1])]
    F=[(i*5+a,i*5+(a+1)%5,(i+1)*5+(a+1)%5,(i+1)*5+a) for i in range(n-1) for a in range(5)]+[(4,3,2,1,0),tuple((n-1)*5+a for a in range(5))]; o=mesh_ob('Schneide',V,F,False); o.data.materials.append(mat); fix_normals(o); return inn,o
def mblatt(T,F,mat,edge=None,loch=(),d=.030,wv=(.010,.034,.040,.034,.003),wc=(.006,.032,.038,.004),we=(.004,.036,.038,.034,.026,.008)):
    v,a,c,e=F; edge=edge or T.ka; k=len(v)//2; iv,o1=schn(v,wv,d,edge,v[k]+(v[k]-Z0)*.2); ic,o2=schn(c,wc,d,edge,c[len(c)//2]+np.array((-.06,-.03))); j=len(e)//2; ie,o3=schn(e,we,d,edge,e[j]+(Z0-e[j])*.1)
    return [flaeche('Blatt',[np.concatenate([iv,a[1:-1],ic,ie[1:]])]+[np.array(l) for l in loch],d,.0035,mat),o1,o2,o3]
def aussen(F,ts,welche=3):
    """Punkte auf dem Ruecken mit Richtung nach aussen"""
    e=F[welche]; d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(e,axis=0),axis=1))]; T=np.gradient(e,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; o=[]
    for t in ts:
        i=int(np.searchsorted(d,t*d[-1])); i=min(i,len(e)-1); n=np.array((T[i][1],-T[i][0])); n*=np.sign(np.dot(n,e[i]-Z0)) or 1; o.append((e[i],n))
    return o
def stiel(T,F,mat,g,b=.115,w=9,L=.38,so=None,r=.034):
    """Griff unten an der Klinge; gibt Teile und Oesenpunkt"""
    p=(F[0][1]+F[3][-2])/2; M=T_(p[0],0,p[1]-.015)@RY(w); return bewege(griff(T,mat,r=r,L=L,reif=g,knauf=g)+sockel(T,b,so or g),M),M@Vector((0,0,-L-.150))
def zwei(T,O,e,tief=.16,weit=.95,mat=None,dy=.034,auf=0):
    if auf: M=T_(-.29,0,.04)@RY(-auf)@T_(.29,0,-.04); O=bewege(O,M); e=M@e
    P,o=paar(O,0,0,0,0,dy); a,b=o(e.x,e.z); return P+[T.kette([a,(a[0]*weit,0,a[2]-tief*.62),(0,0,a[2]-tief),(b[0]*weit,0,b[2]-tief*.62),b],mat=mat,**KE3)]
def sonne(T,g,r=.165,ring=None,n=10,l=(.12,.075),mats=None,b=.046,Z=Z0,rb=.016):
    O=[kugel((Z[0],0,Z[1]),r,g)]; ring=ring or T.br; mats=mats or (T.br,ring)
    if rb: O.append(ring_platte(r+.015,rb,.034,ring,tuple(Z)))
    for i in range(n): k=i%2; O+=bewege([zacke((0,r+.018),(0,r+.018+l[k%len(l)]),b,.022,mats[k%len(mats)])],T_(Z[0],0,Z[1])@RY(i*360/n))
    return O
def schwarz(T): return metal('Schwarz','#3d3849','#1e1925','#0a080e',.0,.35)
def linie(F,k,w,d,g):
    """leuchtende Ader in der Klinge, parallel zur Sichel"""
    v=F[0]; n=len(v); q=v+(v-Z0)/np.linalg.norm(v-Z0,axis=1)[:,None]*k; return streifen(q[int(n*.10):int(n*.80)],w,d,g,60)
def dornen(F,ts,ls,mat,b=.052,h=.024,krumm=(0,.03),auf=(0,.04)):
    O=[]
    for (p,n),l in zip(aussen(F,ts),ls): O.append(zacke(p-n*.03,p+n*l+np.array(auf),b,h,mat,krumm))
    return O
# ------------------------------------------------------------------ 20 Entwuerfe
def x1(T):
    sw=schwarz(T); g=leucht('Glut',ROT); F=mond(); L,G=fenster(umriss(F),.066,g,T,rand=sw); O,e=stiel(T,F,T.ro,sw); O+=mblatt(T,F,sw,loch=[L])+G+dornen(F,(.40,.53,.66,.79),(.13,.16,.16,.13),sw)
    return zwei(T,O,e)+sonne(T,g,ring=sw)
def x2(T):
    sw=schwarz(T); g=leucht('Glut',GELB); F=mond(ri=.45,hb=.12,nk=120,tip=(-.17,1.92),aus=((-.42,1.66),(-.64,1.25),(-.70,.72),(-.60,.24)),b0=.13,cs=((-.385,1.12),(-.330,1.50))); O,e=stiel(T,F,T.wr,T.br,.095); O+=mblatt(T,F,sw)+[linie(F,.080,[.004,.026,.028,.020,.003],.033,g),streifen([(-.42,1.02),(-.50,1.25),(-.36,1.62)],[.004,.022,.003],.033,g)]
    S=[kugel((0,0,.50),.205,sw),ring_platte(.232,.022,.020,g,(0,.50)),ring_platte(.292,.006,.016,T.br,(0,.50))]
    for i in range(16): S+=bewege([zacke((0,.262),(0,.40 if i%2==0 else .335),.022,.010,g)],T_(0,.02,.50)@RY(i*22.5))
    return zwei(T,O,e)+S
def x3(T):
    mo=cloth_mat('Mond','#c8322e','#7a1420','#34060f',1.6,.5,.7,.3,'#8a1c22'); kr=cloth_mat('Krater','#8a1a20','#4e0c16','#24040a'); bl=metal('Blutstahl','#7a2030','#421020','#1a060c',.0,.4); g=leucht('Glut',ROT); F=mond(ri=.46,hb=.20,nk=118,tip=(-1.12,1.84),aus=((-.90,1.34),(-.84,.98),(-.81,.58),(-.68,.20)),b0=.17,cs=((-.43,1.13),(-.62,1.40))); O,e=stiel(T,F,T.le,T.br); O+=mblatt(T,F,bl)
    for w,l in((92,.17),(106,.24),(122,.15),(140,.21),(160,.13)): p=bogen(.455,w,w,2)[0]; O+=[zacke(p+np.array((0,.05)),p-np.array((0,l*.55)),.030,.018,g),kugel((p[0],0,p[1]-l*.62),.021,g)]
    S=[kugel((0,0,.44),.235,mo)]; rnd=random.Random(4)
    for x,z,r in((-.08,.09,.050),(.09,.03,.062),(-.04,-.08,.045),(.06,.15,.030),(-.15,-.01,.028),(.10,-.12,.034)): y=-math.sqrt(.235**2-x*x-z*z); n=Vector((x,y,z)).normalized(); M=T_(x*.985,y*.985,.44+z*.985)@n.to_track_quat('Z','Y').to_matrix().to_4x4(); S+=[dreh([(-.010,r),(.004,r*1.02),(.007,r*.90)],kr,M),torus('KrR',M,r*.98,.006,mo,1,1,24,6)]
    return zwei(T,O,e)+S
def x4(T):
    sw=schwarz(T); g=leucht('Glut',ORANGE); F=mond(aus=((-.70,1.50),(-.725,1.05),(-.72,.60),(-.62,.21)),wl=(.030,4)); L,G=fenster(umriss(F),.060,g,T,rand=sw); O,e=stiel(T,F,T.le,T.br); O+=mblatt(T,F,sw,loch=[L])+G
    for (p,n),l in zip(aussen(F,(.28,.38,.48,.58,.68,.78,.88)),(.20,.26,.24,.30,.25,.24,.18)):
        q=p+n*l*.75+np.array((0,l*.80)); O.append(rohr([p-n*.05,p+n*l*.50+np.array((0,l*.10)),q],lambda t: .055*(1-t**1.6)+.0004,g,4,.45,18,False))
    S=[kugel((0,0,.50),.165,g)]
    for i in range(14): S+=bewege([rohr([(0,0,.14),(.045,0,.225),(-.005,0,.30 if i%2 else .26)],lambda t: .036*(1-t**1.6)+.0004,g if i%2 else T.br,4,.5,14,False)],T_(0,0,.50)@RY(i*360/14))
    return zwei(T,O,e,auf=9)+S
def x5(T):
    g=leucht('Glut',ORANGE); F=mond(ri=.40,w0=236,we=60,hb=.15,nk=126,tip=(-.80,1.96),aus=((-.80,1.2),(-.80,.12)),cs=((-.40,1.10),(-.40,1.58)),b0=.30,grad=True); u=np.array((-.76,.02)); F=(F[0],F[1],F[2],np.concatenate([F[3][F[3][:,1]>.12],[u]])); O=mblatt(T,F,T.st,we=(.004,.044,.044,.040,.012),wc=(.004,.040,.044,.004)); M=T_(-.50,0,.045)@RY(4); O+=bewege(griff(T,T.ro,r=.040,L=.38)+sockel(T,.24),M)
    for z in(.30,.50,.70,.90,1.10,1.30): O+=[dreh([(-.036,.004),(-.036,.020),(.036,.020),(.036,.004)],T.br,T_(-.700,0,z)@RX)]
    O+=[streifen([(-.60,1.06),(-.60,1.30),(-.60,1.62)],[.006,.040,.006],.034,g)]; e=M@Vector((0,0,-.53)); return zwei(T,O,e)+sonne(T,g,.150,n=8,l=(.13,.13),mats=(T.br,))
def x6(T):
    sw=schwarz(T); g=leucht('Glut',VIOLETT); pts=[(-.385,1.10),(-.50,1.92),(-.640,1.10),(-.99,1.26),(-.745,.82),(-1.05,.60),(-.735,.42),(-.86,.06),(-.545,.12),(-.40,-.02)]; v=bogen(.42,[*(240,)][0],72,9); a=np.array([v[-1],bogen(.52,84,84,2)[0],bogen(.56,100,100,2)[0],pts[0]]); fein=lambda P,n: (lambda q,P: np.stack([np.interp(np.linspace(0,q[-1],n),q,P[:,0]),np.interp(np.linspace(0,q[-1],n),q,P[:,1])],1))(np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.array(P,float),axis=0),axis=1))],np.array(P,float))
    U=np.concatenate([v,a[1:],np.array(pts[1:])]); L=innen(np.concatenate([fein(np.r_[U,U[:1]],260)[:-1]]),.058); O=[flaeche('Blatt',[U]+[L],.030,.006,sw),flaeche('Glas',[innen_aus(L,.004)],.013,.002,g),flaeche('Rand',[innen_aus(L,.010),L[::-1]],.035,.003,T.ka)]
    M=T_(-.335,0,.055)@RY(9); O+=bewege(griff(T,T.wr,L=.38,reif=sw,knauf=sw)+sockel(T,.105,sw),M); e=M@Vector((0,0,-.53)); S=[]
    for i in range(4): S+=[zacke((0,.0),(0,.30),.085,.05,g)]; bewege(S[-1:],T_(0,0,.50)@RY(i*90))
    for i in range(4): S+=[zacke((0,.0),(0,.19),.070,.05,T.ka)]; bewege(S[-1:],T_(0,0,.50)@RY(45+i*90))
    return zwei(T,O,e)+S+[kugel((0,0,.50),.085,g)]
def kristall(p,w,l,r,mat): return bewege([dreh([(-.03,r*.7),(l*.62,r),(l,.002)],mat,seg=6)],T_(p[0],0,p[1])@RY(w))
def x7(T):
    ei=cloth_mat('Eis','#d4f2ff','#7ab8e0','#2f5f9a',1.0,.6,.7,.5,'#a4d8f4'); g=leucht('Glut',EIS); F=mond(ri=.44,hb=.14,aus=((-.70,1.50),(-.725,1.05),(-.72,.60),(-.61,.22)),b0=.14); O,e=stiel(T,F,T.wr,T.st); L,G=fenster(umriss(F),.050,g,T,rand=T.ka); O+=mblatt(T,F,ei,loch=[L])+G
    for i,((p,n),l) in enumerate(zip(aussen(F,(.24,.31,.38,.45,.52,.59,.66,.74,.82,.90)),(.18,.30,.20,.38,.24,.42,.24,.36,.20,.22))): O+=kristall(p-n*.03,math.degrees(math.atan2(n[0],n[1]+.55)),l,.040+.02*(i%2),ei)
    S=[kugel((0,0,.50),.120,g)]
    for i in range(6): S+=kristall((0,.50),i*60,.33,.045,ei)+kristall((0,.50),30+i*60,.21,.034,ei)
    return zwei(T,O,e)+S
def zahnrad(R,h,n,b,d,mat,M=(0,0),loch=.0,w=0):
    P=[]
    for i in range(n):
        for f,r in((-.27,R),(-.17,R+h),(.17,R+h),(.27,R)): a=2*math.pi*(i+f)/n+rad_(w); P.append((M[0]+math.cos(a)*r,M[1]+math.sin(a)*r))
    L=[np.array([(M[0]+math.cos(a)*loch,M[1]+math.sin(a)*loch) for a in np.linspace(0,2*np.pi,40,endpoint=False)])[::-1]] if loch else []; return flaeche('Zahnrad',[np.array(P)]+L,d,min(.004,d*.2),mat)
def x8(T):
    ku=metal('Kupfer','#b8683a','#6a3220','#2a1210',.05,.8); g=leucht('Glut',ORANGE); F=mond(ri=.45,hb=.19,tip=(-.56,1.88),aus=((-.74,1.50),(-.775,1.05),(-.775,.62),(-.66,.22)),cs=((-.42,1.11),(-.41,1.50))); L=innen(umriss(F),.060); O,e=stiel(T,F,T.le,T.br); O+=mblatt(T,F,T.br,loch=[L],edge=T.ka)+[flaeche('Tiefe',[innen_aus(L,.004)],.010,.001,T.le)]
    for (p,n) in aussen(F,np.linspace(.20,.95,16)): t=np.array((n[1],-n[0])); O.append(flaeche('Zahn',[np.array([p-n*.03-t*.036,p+n*.062-t*.024,p+n*.062+t*.024,p-n*.03+t*.036])],.028,.004,ku))
    for x,z,R,n,m,w in((-.560,.31,.066,9,T.st,0),(-.625,.50,.080,11,ku,8),(-.640,.71,.068,9,T.br,4),(-.590,.90,.078,10,T.st,0),(-.575,1.10,.082,11,ku,9),(-.560,1.30,.070,9,T.br,0),(-.575,1.48,.056,8,T.st,5),(-.36,.965,.050,8,T.br,3)): O+=[zahnrad(R,.018,n,.02,.024,m,(x,z),.022,w),kugel((x,-.008,z),.018,g)]
    S=[zahnrad(.215,.045,14,.03,.034,T.br,(0,.50),.165),zahnrad(.135,.030,10,.02,.044,ku,(0,.50),.095,9),kugel((0,0,.50),.090,g)]+[streifen([(math.cos(a)*.13,.50+math.sin(a)*.13),(math.cos(a)*.18,.50+math.sin(a)*.18)],[.030,.030],.028,T.st) for a in np.arange(6)*math.pi/3]; return zwei(T,O,e)+S
def x9(T):
    g=leucht('Glut',ROT); F=mond(ri=.44,hb=.18,tip=(-.86,1.86),aus=((-.845,1.50),(-.83,1.05),(-.81,.60),(-.67,.20)),cs=((-.43,1.12),(-.47,1.58))); L,G=fenster(umriss(F),.090,g,T,rand=T.ro); O,e=stiel(T,F,T.ro,T.st); O+=mblatt(T,F,T.st,loch=[L])+G
    for (p,n) in aussen(F,np.linspace(.06,.97,23)): t=np.array((n[1],-n[0])); t*=np.sign(t[1]) or 1; O.append(flaeche('Saege',[np.array([p-n*.035-t*.044,p-n*.035+t*.044,p+n*.085+t*.050])],.016,.002,T.ka))
    S=[kugel((0,0,.50),.10,g),flaeche('Scheibe',[np.array([(math.cos(a)*r,.50+math.sin(a)*r) for i in range(20) for a,r in((2*math.pi*i/20,.215),(2*math.pi*(i+.75)/20,.275))]),bogen(.115,360,0,41)[:-1]],.022,.003,T.st),ring_platte(.125,.014,.032,T.br,(0,.50))]; return zwei(T,O,e)+S
def x10(T):
    dr=cloth_mat('Drache','#2f7a58','#174634','#081c18',1.2,.5,.7,.4,'#1f5a44'); ba=cloth_mat('DBauch','#d8c47a','#927a44','#463818'); g=leucht('Glut',ROT); F=mond(ri=.46,we=112,hb=.16,nk=128,tip=(-.72,1.92),aus=((-.80,1.50),(-.81,1.05),(-.79,.62),(-.66,.22)),cs=((-.49,1.10),(-.53,1.50)),b0=.15); O,e=stiel(T,F,T.ro,T.br); O+=mblatt(T,F,dr)
    K=T_(-.175,0,.955)@RY(28); k=lambda P: [np.array(P)]
    ob=k([(-.20,-.045),(-.22,.075),(-.10,.150),(.02,.135),(.10,.095),(.215,.085),(.262,.045),(.245,.000),(.13,.010),(.02,.012)]); un=k([(-.20,-.045),(.0,-.010),(.09,-.055),(.185,-.105),(.170,-.140),(.06,-.120),(-.08,-.105)])
    H=[flaeche('Kopf',ob,.050,.014,dr),flaeche('Kiefer',un,.040,.010,dr),kugel((.030,-.046,.085),.026,g),kugel((.030,.046,.085),.026,g),kugel((.222,-.045,.062),.010,T.le),flaeche('Braue',[np.array([(-.03,.105),(.085,.108),(.06,.128),(-.03,.135)])],.066,.006,T.br)]
    for x,l in((.235,.062),(.185,.050),(.140,.044),(.095,.040)): H.append(zacke((x,.014),(x+.004,.012-l),.016,.014,T.kn))
    for x,z,l in((.168,-.105,.058),(.128,-.082,.046),(.088,-.060,.040)): H.append(zacke((x,z),(x+.010,z+l),.014,.012,T.kn))
    H+=[zacke((-.10,.120),(-.34,.250),.040,.034,T.br,(-.01,.05)),zacke((-.17,.055),(-.36,.110),.030,.026,T.br,(0,.03)),zacke((-.02,.13),(-.13,.265),.026,.022,T.br,(0,.02))]; O+=bewege(H,K)
    for (p,n),l in zip(aussen(F,np.linspace(.26,.95,9)),(.10,.12,.13,.14,.14,.13,.12,.10,.08)): O.append(zacke(p-n*.03,p+n*l+np.array((0,.05)),.044,.018,T.br))
    for z in(1.62,1.47,1.32,1.17,1.02): O.append(flaeche('Schuppe',[np.array([(-.74,z+.02),(-.66,z-.055),(-.58,z+.02),(-.66,z-.015)])],.036,.004,ba))
    for w in range(134,238,12): p=bogen(.545,w,w,2)[0]; O.append(dreh([(-.034,.010),(-.034,.036),(.034,.036),(.034,.010)],ba,T_(p[0],0,p[1])@RX,6))
    return zwei(T,O,e)+sonne(T,leucht('Sonne',GELB),.150,n=16,l=(.10,.06),mats=(T.br,))
def x11(T):
    sw=schwarz(T); g=leucht('Glut',GELB); gw=leucht('Weiss',('#c8b89a','#efe6d2','#fffaf0','#f0b8a0')); F=mond(ri=.46,hb=.15,tip=(-.44,1.86),aus=((-.64,1.52),(-.755,1.08),(-.77,.62),(-.65,.22)),cs=((-.41,1.10),(-.385,1.46))); O,e=stiel(T,F,T.le,T.br); O+=mblatt(T,F,sw)+[linie(F,.085,[.004,.022,.024,.018,.003],.033,g)]
    for (p,n),l in zip(aussen(F,(.36,.46,.56,.66,.76,.86)),(.24,.29,.30,.28,.24,.18)): O.append(zacke(p-n*.03,p+n*l+np.array((0,.10)),.026,.016,sw,(-.0,-.03)))
    li=lambda s,b: kurve([(-.33,.50),(-.17,.50+s*b*.85),(0,.50+s*b),(.17,.50+s*b*.85),(.33,.50)],40); S=[flaeche('Augapfel',[np.concatenate([li(1,.20),li(-1,.20)[::-1][1:-1]])],.050,.016,gw),flaeche('LidO',[np.concatenate([li(1,.245),li(1,.185)[::-1]])],.070,.008,sw),flaeche('LidU',[np.concatenate([li(-1,.185),li(-1,.235)[::-1]])],.070,.008,sw)]
    for s in(1,-1): y=-s*.0; S+=[dreh([(-.058,.004),(-.058,.150),(.058,.150),(.058,.004)],T.br,T_(0,0,.50)@RX,40),dreh([(-.062,.004),(-.062,.132),(.062,.132),(.062,.004)],g,T_(0,0,.50)@RX,40),flaeche('Pupille',[np.concatenate([kurve([(0,.375),(.040,.50),(0,.625)],20),kurve([(0,.625),(-.040,.50),(0,.375)],20)[1:-1]])],.070,.004,sw)]; break
    return zwei(T,O,e)+S+[kugel((-.045,-.070,.565),.018,gw)]
def x12(T):
    F=mond(ri=.47,hb=.10,nk=112,tip=(-.40,1.92),aus=((-.60,1.56),(-.685,1.10),(-.69,.62),(-.61,.24)),cs=((-.385,1.10),(-.40,1.50)),b0=.12); O,e=stiel(T,F,T.le,T.kn,.095,so=T.kn); g=leucht('Glut',GRUEN); O+=mblatt(T,F,T.kn,edge=T.ka)
    for (p,n),l in zip(aussen(F,(.38,.48,.58,.68,.78,.88)),(.26,.33,.36,.34,.28,.20)): q=p+n*l+np.array((0,.16)); O+=[rohr([p-n*.03,p+n*l*.65-np.array((0,.01)),q],lambda t: .030*(1-.9*t)+.001,T.kn,8,.8,20),kugel(((p-n*.045)[0],-.034,(p-n*.045)[1]),.024,g)]
    pe=cloth_mat('Perle','#f4eee6','#b8aac0','#6a5a80',.6,.6,.7,.5,'#ffffff'); S=[kugel((0,0,.50),.150,pe)]
    for i in range(10): S+=bewege([rohr([(0,0,.165),(.028,0,.24),(0,0,.33 if i%2 else .27)],lambda t: .026*(1-.92*t)+.001,T.kn,8,.8,14)],T_(0,0,.50)@RY(i*36))
    return zwei(T,O,e)+S+[ring_platte(.165,.014,.03,T.kn,(0,.50))]
def feder(p,w,l,b,mat,g=None):
    P=np.concatenate([kurve([(0,-.02),(b*.75,l*.35),(b*.70,l*.75),(b*.10,l)],16),kurve([(b*.10,l),(-b*.55,l*.72),(-b*.62,l*.32),(0,-.02)],16)[1:-1]]); O=[flaeche('Feder',[P],.012,.003,mat),streifen([(0,.0),(b*.05,l*.5),(b*.08,l*.90)],[.012,.008,.002],.018,g or mat)]; return bewege(O,T_(p[0],p[2] if len(p)>2 else 0,p[1])@RY(w))
def x13(T):
    fe=cloth_mat('Feder','#3a3a58','#1c1a30','#0a0814',1.0,.5,.7,.5,'#2a2a48'); g=leucht('Glut',VIOLETT); sw=schwarz(T); F=mond(ri=.44,hb=.12,nk=112,tip=(-.50,1.92),aus=((-.62,1.50),(-.655,1.05),(-.65,.62),(-.58,.24)),cs=((-.385,1.10),(-.385,1.50)),b0=.13); O,e=stiel(T,F,T.le,T.st,.095); O+=mblatt(T,F,sw)+[linie(F,.070,[.004,.016,.018,.014,.003],.034,g)]
    for j,(ts,ls,y,b) in enumerate(((np.linspace(.34,.95,9),(.44,.52,.56,.56,.53,.48,.42,.34,.26),.012,.070),(np.linspace(.38,.93,8),(.26,.30,.32,.32,.30,.27,.23,.19),-.014,.058))):
        for i,((p,n),l) in enumerate(zip(aussen(F,ts),ls)): O+=feder((p[0]-n[0]*.05,p[1]-n[1]*.05,y),math.degrees(math.atan2(n[0],n[1]+.42)),l,b,fe,T.st)
    return zwei(T,O,e,auf=7)+sonne(T,g,.150,ring=T.st,n=8,l=(.15,.08),mats=(T.st,sw))
def x14(T):
    sw=schwarz(T); g=leucht('Glut',ORANGE); F=mond(ri=.50,w0=236,we=74,hb=.15,tip=(-.62,1.94),aus=((-.77,1.52),(-.81,1.05),(-.82,.62),(-.71,.21)),cs=((-.45,1.10),(-.455,1.50))); O,e=stiel(T,F,T.ro,T.st); O+=mblatt(T,F,sw)+dornen(F,(.40,.58,.76),(.13,.15,.13),T.st)
    P=zwei(T,O,e,mat=T.br); S=[kugel((0,0,.50),.130,g),ring_platte(.160,.022,.040,sw,(0,.50))]
    for w in(24,66,114,156,204,336): a=bogen(.515,w,w,2)[0]; b=bogen(.185,w,w,2)[0]; S+=[T.kette([a,(a+b)/2-np.array((0,.018)),b],.062,.042,.0088,mat=T.br),kugel((a[0],0,a[1]),.026,T.br)]
    for w in range(0,360,45): S+=bewege([zacke((0,.176),(0,.255),.034,.02,T.br)],T_(0,0,.50)@RY(w+22.5)) if w%90==0 else []
    return P+S
def fluke(T,p,w,k=1.0,mat=None): return bewege(klinge([(-.085,.02),(-.05,-.01),(0,-.14)],[(0,-.14),(.05,-.01),(.085,.02),(0,.08)],[.012,.018,.003],.032,mat or T.st,T.ka),T_(p[0],0,p[1])@RY(w)@Matrix.Scale(k,4))
def x15(T):
    g=leucht('Glut',TUERKIS); F=mond(ri=.45,we=76,hb=.13,nk=116,tip=(-.585,1.70),aus=((-.70,1.36),(-.735,1.0),(-.74,.60),(-.64,.22)),cs=((-.40,1.10),(-.45,1.38)),b0=.15); O,e=stiel(T,F,T.wr,T.br); O+=mblatt(T,F,T.st)+[linie(F,.080,[.004,.020,.022,.018,.003],.034,g)]+fluke(T,(-.585,1.75),180,1.30)
    for (p,n) in aussen(F,(.42,.66)): O+=[streifen([p-n*.02,p+n*.13+np.array((0,.02)),p+n*.20+np.array((0,.13))],[.060,.046,.034],.026,T.st)]+fluke(T,p+n*.20+np.array((0,.16)),180,.72)
    q=[torus('Tau%d'%i,T_(-.615+.012*i,0,.40+.045*i)@RY(78),.098,.017,T.wr,1.0,.45,24,8) for i in range(3)]; O+=q
    S=rad(T,.215,.50,n=8)+[kugel((0,0,.50),.110,g)]; return haengend(zwei(T,O,e)+S)
def x16(T):
    g=leucht('Glut',TUERKIS,True); F=mond(ri=.44,hb=.20,tip=(-.60,1.90),aus=((-.74,1.50),(-.775,1.05),(-.775,.60),(-.66,.21)),cs=((-.42,1.10),(-.435,1.48))); L,G=fenster(umriss(F),.060,g,T); O,e=stiel(T,F,T.wr,T.br); O+=mblatt(T,F,T.st,loch=[L])+G
    for (p,n),l in zip(aussen(F,(.34,.48,.62,.76)),(1.0,1.15,1.1,.9)):
        t=np.array((n[1],-n[0])); t*=np.sign(t[1]) or 1; q=lambda a,b: p+n*a*l+t*b*l; O+=klinge(kurve([q(-.02,-.10),q(.09,-.05),q(.15,.03),q(.13,.10)],16),kurve([q(.13,.10),q(.085,.055),q(.04,.06),q(-.02,.09)],14),[.012,.018,.003],.026,T.st,T.ka)
    gs=leucht('Sonne',TUERKIS); S=[kugel((0,0,.50),.160,gs),ring_platte(.176,.014,.034,T.br,(0,.50))]
    for i in range(9): S+=bewege(klinge(kurve([(.0,.185),(.075,.215),(.105,.275),(.085,.325)],14),kurve([(.085,.325),(.060,.275),(.020,.265),(-.045,.185)],14),[.010,.014,.003],.022,gs,T.ka),T_(0,0,.50)@RY(i*40))
    return zwei(T,O,e)+S
def x17(T):
    sw=schwarz(T); gr=leucht('Rot',ROT); F=spitzform(.170,.90,.74,.36,.62); Lk=bogen(.150,0,360,61,np.array((.02,.42)))[:-1]; O=griff(T,T.ro,L=.40,reif=T.br)+blatt(T,F,mat=sw,loch=[Lk[::-1]])+sockel(T,.145); O+=[ring_platte(.150,.016,.040,T.br,(.02,.42)),kugel((.02,0,.42),.080,gr)]
    for i in range(8): O+=bewege([zacke((0,.075),(0,.128),.026,.018,T.br)],T_(.02,0,.42)@RY(i*45))
    for z,l in((.30,.10),(.52,.13),(.74,.13)): O.append(zacke((-.150,z),(-.165-l,z+.08),.046,.022,sw))
    return kreuz(T,O,25,-.10,e=-.55,tief=.20)
def x18(T):
    sw=schwarz(T); go=metal('Tag','#f0c050','#a86a28','#4a2412',.0,.9); g1=leucht('Glut',ORANGE); g2=leucht('Nacht',VIOLETT); F=mond(ri=.40,w0=248,we=78,hb=.16,tip=(-.50,1.80),aus=((-.68,1.40),(-.745,1.0),(-.76,.60),(-.60,.17)),cs=((-.385,1.05),(-.37,1.40))); L,G=fenster(umriss(F),.062,g1,T,rand=T.ka); O,e=stiel(T,F,T.wr,T.br,w=4,L=.40); O+=mblatt(T,F,go,loch=[L])+G
    for (p,n),l in zip(aussen(F,(.42,.56,.70,.84)),(.13,.15,.14,.10)): O.append(zacke(p-n*.03,p+n*l+np.array((0,.04)),.050,.022,go))
    M=T_(0,0,-.50); O=bewege(O,M); e=M@e; A=join(O,'A'); B=A.copy(); B.data=A.data.copy(); bpy.context.scene.collection.objects.link(B); bewege([B],Matrix.Rotation(math.pi,4,'Y')); um={'Tag':sw,'Glut':g2,'Tau':T.le}
    for i,m in enumerate(B.data.materials): B.data.materials[i]=um.get(m.name.split('.')[0],m)
    bewege([A],T_(0,-.034,0)); bewege([B],T_(0,.034,0)); q=Vector((-e.x,0,-e.z)); K=T.kette([e,(e.x+.02,.05,e.z-.09),(e.x+.16,.09,e.z-.02),(-.10,.10,-.45),(.10,.10,.45),(q.x-.16,.09,q.z+.02),(q.x-.02,.05,q.z+.09),q],**KE3)
    h=lambda s: np.concatenate([bogen(.165,90,90+s*180,40,np.zeros(2)),kurve([(0,-.165),(.082*1.0,-.0825),(0,0),(-.082,.0825),(0,.165)],40)[1:-1]]); S=[flaeche('TagH',[h(1)],.060,.016,g1),flaeche('NachtH',[h(-1)],.060,.016,g2),kugel((0,-.050,.082),.030,g2),kugel((0,-.050,-.082),.030,g1),ring_platte(.180,.016,.070,T.br,(0,0))]
    for i in range(10): S+=bewege([zacke((0,.19),(0,.28),.040,.022,T.br if i%2 else sw)],RY(i*36))
    return [A,B,K]+S
def x19(T):
    sw=schwarz(T); g=leucht('Glut',ORANGE); Z=np.array((.0,.50)); ri=.33; a=bogen([ri+.002,ri+.10,ri+.17,ri+.20],430,350,40,Z); u=bogen([ri+.20,ri+.20,ri+.13],350,262,40,Z); v=bogen(ri,262,430,80,Z); O=griff(T,T.ro,L=.26,reif=T.br)+klinge(v,np.concatenate([a,u[1:]]),[.010,.036,.042,.034,.003],.030,sw,T.ka)
    v2=bogen(ri,278,128,70,Z); sp=(-.24,1.62); b=kurve([(v2[-1][0],v2[-1][1]),(-.175,.98),(-.15,1.28),sp],40); c=kurve([sp,(-.43,1.24),(-.545,.80),(-.53,.42),(-.36,.08),(-.05,-.01)],80); O+=klinge(v2,np.concatenate([b[1:],c[1:]]),[.010,.036,.042,.034,.004],.031,sw,T.ka); O+=[schn(c,(.004,.038,.040,.036,.024,.006),.034,T.ka,c[40]+np.array((.05,0)))[1],schn(b,(.004,.034,.034,.004),.034,T.ka,b[20]+np.array((-.05,0)))[1]]+sockel(T,.14)
    O+=[streifen([(-.30,.92),(-.33,1.12),(-.27,1.42)],[.005,.030,.004],.034,g),kugel((0,0,.50),.140,g),ring_platte(.154,.014,.032,T.br,tuple(Z))]+[bewege([zacke((0,.165),(0,.255 if i%2 else .235),.040,.02,T.br if i%2 else sw)],T_(0,0,.50)@RY(i*45))[0] for i in range(8)]
    return stab(T,O,40,.05,e=-.41)
def x20(T):
    sw=schwarz(T); g=leucht('Glut',ROT); F=mond(ri=.46,we=64,hb=.19,nk=118,tip=(-.44,2.00),aus=((-.655,1.56),(-.74,1.10),(-.76,.64),(-.66,.20)),cs=((-.40,1.14),(-.355,1.55)),b0=.18); L,G=fenster(umriss(F),.066,g,T); O,e=stiel(T,F,T.ro,T.br,.135,r=.037); O+=mblatt(T,F,sw,loch=[L],d=.034)+G
    for i,(p,q,b,k) in enumerate((((-.66,.86),(-1.02,1.72),.115,.05),((-.68,.56),(-1.24,1.24),.105,.06),((-.66,.32),(-1.26,.74),.090,.06))):   # drei weitere Riesenschwerter als Faecher
        p,q=np.array(p),np.array(q); u=(q-p)/np.linalg.norm(q-p); n=np.array((u[1],-u[0])); l=np.linalg.norm(q-p); y=.012*(i+1); X=klinge(kurve([p-n*b,p+u*l*.70-n*b,q-n*k*.2],24),kurve([q-n*k*.2,p+u*l*.62+n*b,p+n*b],24),[.022,.030,.003],.026,sw,T.ka)+[streifen([p+u*l*.30,p+u*l*.55,p+u*l*.80],[.005,.026,.004],.031,g)]; O+=bewege(X,T_(0,y,0))
    S=[kugel((0,0,.50),.170,g),ring_platte(.190,.020,.044,T.br,(0,.50)),ring_platte(.300,.012,.026,T.br,(0,.50))]
    for i in range(16): S+=bewege([zacke((0,.205),(0,.385 if i%4==0 else .290),.046 if i%4==0 else .032,.022,T.br if i%2==0 else sw)],T_(0,0,.50)@RY(i*22.5))
    return zwei(T,O,e)+S
W=[(x1,'Sonnenfresser','Das Original, jetzt mit Schwertspitzen','#8a7364'),(x2,'Finsternis','Dunkle Scheibe mit Lichtkranz','#2f4a78'),(x3,'Blutmond','Roter Mond mit Kratern','#3f5a5a'),(x4,'Flammensonne','Der Rücken brennt wie Feuer','#2a4f66'),(x5,'Zwillingsschwert','Zwei gerade Riesenschwerter','#6a2f3c'),
 (x6,'Sternenbrecher','Zackig wie ein Stern','#7a5a22'),(x7,'Eissonne','Kristalle aus ewigem Eis','#5a2f5e'),(x8,'Sonnenuhrwerk','Zahnräder treiben die Klingen','#2a6458'),(x9,'Kreissäge','Rundum scharfe Zähne','#4a5566'),(x10,'Drachenmaul','Zwei Drachen jagen die Sonne','#6a2a48'),
 (x11,'Sonnenauge','Die Sonne schaut dich an','#5b3d6c'),(x12,'Knochensonne','Rippen um eine Perle','#7a3a34'),(x13,'Rabensonne','Schwarze Flügel als Klingen','#a4682e'),(x14,'Kettensonne','Die Sonne hängt in Ketten','#1f6470'),(x15,'Ankersonne','Steuerrad und Ankerspitzen','#8a5a2a'),
 (x16,'Flutsonne','Das Meer steht in den Klingen','#7a2f3c'),(x17,'Doppelsonne','Jede Klinge hat eine eigene Sonne','#3f5a4a'),(x18,'Tag und Nacht','Eine Hälfte Gold, eine Nacht','#2b5672'),(x19,'Sonnenstab','Als lange Doppelsense','#5a5a2a'),(x20,'Sonnenkönig','Die größte: acht Klingen','#33507a')]
if __name__=='__main__': zeige(W,int(sys.argv[1]),'gross' in sys.argv,'x')
