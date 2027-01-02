"""Film „Er toetet das MONSTER jeden Tag“: alte Fischerin (weisses Haar mit Graetennadel, Korallenkette, blauer Kittel), Dorfchef (eisgrauer Zopf, langer Schnurrbart, Mantel mit Krebsscheren-Schulter, Zahnkette). Dazu der Held ohne Mantel"""
from s_figuren import *
import s_figuren as SG, n_figuren as NG; from s_figuren import _n,_eigen,_mb
from l_figuren import _w,_gitter,am_kopf,knoepfe,f_wirtin
def f_alte(f):
    """weiss, locker hochgesteckt: weiche Wellen ueber den Ohren, dicker Knoten oben, lose Straehnen"""
    K=(180,58)
    for az in range(-176,180,9): zug(f,az,max(rand(f,az,3),14 if abs(az)>64 else -90),K,.120,hoch=.040 if abs(az)<80 else .016,auf=.012,ab=.030,zacken=0)
    for az in range(-170,180,20): zug(f,az,min(56,max(24,rand(f,az,22))),K,.125,hoch=.044,auf=.026,ab=.036,zacken=0)
    p,n=f.S.at(*K); c=p+n*.160; u=n.orthogonal().normalized(); v=n.cross(u)
    for k in range(10):
        a=k*2*math.pi/10; ax=(u*math.cos(a)+v*math.sin(a)); q=[c+(ax*math.cos(b)*.165+n*math.sin(b)*.135) for b in np.linspace(-1.35,1.75,12)]; f.roh(q,[(x-c).normalized() for x in q],.140,.42,4,.7,bauch=.2)
    f.ring(K,.082,.030)
    for az,L,d in((-58,.44,-.16),(58,.48,.16),(-38,.30,-.24),(42,.26,.22)): f.str(az,30,vv_(d,-.70,.20),L,.052,(d*.5,-.02,-1.7),auf=.026,ab=.040,seg=15,jit=.02,zacken=0,tip=2.6)
def f_chef(f):
    """streng nach hinten, Zopf oben, lichte Ecken"""
    K=(180,60)
    for az in range(-174,180,10): zug(f,az,rand(f,az,3),K,.115,hoch=.014 if abs(az)<70 else 0,zacken=0)
    for az in range(-170,180,20): zug(f,az,min(66,rand(f,az,24)),K,.12,hoch=.018,auf=.016,ab=.03,zacken=0)
    f.ring((180,61),.060,.044); p,n=f.S.at(*K)
    for a in range(12): w=a*2.399; f.roh([p+n*(.04+.24*t-.26*t*t)+vv_(math.cos(w)*.035*(1+t),.05*t+.26*t*t+math.sin(w)*.02,.02*t) for t in np.linspace(0,1,13)],[vv_(math.cos(w),.2,math.sin(w)).normalized()]*13,.085,.45,2.2,.6)
FR.STIL.update(alte=f_alte,chef=f_chef); FR.GLANZ.update(alte=.5,chef=.6)
_r=random.Random(12)
ALTE=dict(nr=801,name='Alte',stil='alte',seed=5,haar=('#fbf4ea','#cbbccb','#8a7a9a','#ffffff'),kappe='#d8ccd4',haut=('#e9b38c','#b06f5c','#5c3140'),
 form=dict(w=FI.kin(.90,.93),np=_n(0,.012,.032,.046,.048,.036,.022,.014,.006,.002,0),ns={.225:.036,.255:.036,.275:.030,.30:.024,.36:.020,.44:.022,.55:.030},lip=.010,hohl=.012,wange=.018,kinn=.006),
 auge=dict(xi=.054,xo=.236,hu=.054,hl=.028,zi=.404,zo=.414,iris=(.040,.048),farbe=('#10304a','#3f94b8','#d8f8ff'),wimper=.0135,ecke=.016,spitzen=0,licht=1.35,iz=.001,pupille=.36),braue=dict(P=((.048,.500),(.108,.520),(.178,.518),(.246,.492)),d=.018,farbe='#d2c6d0',zacken=2),tief=.25,hoehle=.22,nase=.65,
 mund=dict(P=((-.050,.1500),(-.024,.1505),(0,.1492),(.024,.1505),(.050,.1500)),d=.0048,lippe=.5),
 vorher=[FI.flaechen([[(.140,.336),(.190,.346),(.240,.330),(.240,.298),(.190,.284),(.145,.300)]],'#dc6f58',.42,True,None,.009),FI.flaechen([[(-.040,.1505),(-.014,.1590),(0,.1565),(.014,.1590),(.040,.1505),(.018,.1345),(0,.1320),(-.018,.1345)]],'#c8605a',.50,False,None,.0022)],
 nachher=[FI.linien([[(.240,.402),(.276,.390)],[(.242,.412),(.280,.412)],[(.240,.422),(.276,.432)],[(.078,.350),(.126,.338),(.186,.348)],[(.086,.256),(.112,.214),(.112,.172)],[(.02,.580),(.09,.588),(.165,.576)],[(.03,.604),(.09,.610),(.15,.602)]],.0026)])
CHEF=dict(nr=802,name='Chef',stil='chef',seed=6,haar=('#7f8798','#3f4258','#1c1c2e','#c8ced8','#b8343c'),kappe='#3f4258',haut=('#dcae92','#94606a','#472a42'),
 form=dict(w=FI.kin(1.04,1.05),hohl=.030,wange=.006,np=_n(0,.022,.058,.088,.094,.078,.056,.038,.018,.005,0),ns={.225:.046,.255:.046,.275:.038,.30:.030,.36:.023,.44:.023,.55:.030},lip=.009,kinn=.012),
 auge=dict(xi=.060,xo=.234,hu=.034,hl=.014,zi=.404,zo=.436,iris=(.0245,.0295),farbe=('#3a1408','#c8641a','#ffe2a0'),wimper=.0125,ecke=.020,spitzen=0,licht=1.05,iz=.001,schatten=.40,pupille=.28),braue=dict(P=((.036,.452),(.104,.486),(.186,.520),(.276,.530)),d=.030,farbe='#4a4c60',zacken=5),tief=.60,hoehle=.72,
 mund=dict(P=((-.062,.1430),(-.028,.1490),(0,.1495),(.028,.1490),(.062,.1430)),d=.0058,lippe=.25),
 vorher=[FI.flaechen([[(.060,.386),(.110,.364),(.170,.362),(.230,.386),(.218,.334),(.160,.314),(.095,.328)]],'#5e3458',.72,True,None,.008)],
 nachher=[FI.linien([[(.070,.356),(.125,.338),(.198,.350)],[(.082,.262),(.118,.212),(.126,.160)],[(.236,.420),(.270,.434)],[(.236,.406),(.272,.410)],[(.0,.455),(.004,.486)],[(.02,.580),(.09,.590),(.16,.578)]],.0032)])
KL_A=dict(aermel=('#f6e8d2','#b9a0a4','#63506a'),weste=('#2f5fa8','#1c2f64','#0e1638'),hose=('#4a4258','#28223a','#14101f'),stiefel=('#7a5038','#3a242c','#1a1018'),binde=('#d8473c','#6e2034','#300e20'),saum=.40)
KL_C=dict(aermel=('#4b2f63','#26183e','#120c22'),weste=('#4b2f63','#26183e','#120c22'),hose=('#2e2a3c','#191626','#0c0a14'),stiefel=('#3a2a2c','#1c1420','#0c0810'),binde=('#d8c8a8','#948094','#4c405a'),saum=.92)
KORALLE=('#e0523c','#8a2438','#3c1026'); BEIN=('#f2e2c0','#ab9090','#55435c')
def kette_(m,z,r,n,mt,dick,zahn=False,auf=('spine_03','neck_01','clavicle_l','clavicle_r')):
    """Halskette aus Perlen oder Zaehnen, liegt auf der Brust auf"""
    B=[baum(o) for o in m.alles if o.type=='MESH' and any(w in o.name for w in('Weste','Mantel','Aermel','Schal'))]; O=[]
    for k in range(n):
        a=rad(-78+156*k/(n-1)); x=math.sin(a)*r; zz=z-math.cos(a)**1.3*r*.95
        y=vorn_auf(B,x,zz,.006)
        if zahn: g=.050 if k%3==1 else .034; O.append(bewegt(rohr([(0,0,.006),(0,-.002,-g*.4),(0,.004,-g)],[dick*.9,dick*.75,.0006],mt,8),T_(x,y-dick*.5,zz)@Matrix.Rotation(a*.5,4,'Y')))
        else: O.append(bewegt(dreh('P',[(.001,-1),(.7,-.7),(1,0),(.7,.7),(.001,1)],mt,9),T_(x,y-dick*.6,zz)@Matrix.Scale(dick*(1+.25*math.sin(k*2.7)),4)))
    [store_rest(o) for o in O if 'rest' not in o.data.attributes]; o=join(O,m.name+'_Kette'); m.sk.bind(o,5,auf); outline(o,.0011); m.alles.append(o); return o
def graete(m):
    """Haarnadel aus einer Fischgraete, schraeg durch den Knoten"""
    S=m.S; p,n=S.at(180,58); c=p+n*.165; u=Vector((1,0,.42)).normalized(); w=Vector((-.42,0,1)).normalized(); V_=[];F=[]
    def stab(a,b,r0,r1,k=7):
        d=(b-a).normalized(); e=d.orthogonal().normalized(); g=d.cross(e); i0=len(V_)
        for q,r in((a,r0),((a+b)/2,(r0+r1)*.55),(b,r1)): V_.extend([q+e*math.cos(6.2832*i/k)*r+g*math.sin(6.2832*i/k)*r for i in range(k)])
        F.extend([(i0+j*k+i,i0+j*k+(i+1)%k,i0+(j+1)*k+(i+1)%k,i0+(j+1)*k+i) for j in(0,1) for i in range(k)])
    stab(c-u*.36,c+u*.44,.008,.014)
    for k in range(6): z=.20+.036*k; L=.085-.008*k; [stab(c+u*z,c+u*(z+.035)+w*s*L,.007,.0015) for s in(1,-1)]
    stab(c+u*.42,c+u*.50,.030,.006,8); am_kopf(m,'Graete',V_,F,BEIN,sub=0,glatt=1,lid=.75,kont=.0012)
def fischerin():
  with Beiseite():
    m=_eigen(Mensch('Alte',ALTE,KL_A,dict(gender=0.,weight=.54,muscle=.20,height=NG.HOEHE,cupsize=.50,firmness=.45),{'hands/*-hand-scale-incr':.05})); weg_teile(m,'Wickel','Gurt'); rock(m,'Rock',KL_A['weste'],1.17,.34,.12,9,.07,saumfarbe=('#f2e2c0',.90,.945),dreck='#1c2f64',ab=.036); schal(m,('#e7b54a','#9a6230','#44261f'),1.592,(.116,.112),.034,3,11)
    kette_(m,1.50,.120,17,toon('AlteKoralleM',*KORALLE,rim=.8,spec=.4,brush=.06,line_id=.77),.0125); graete(m); m.mass=.90; return m
def mantel_c(m):
    W=KL_C['weste']; sk=m.sk; D=sk.dom
    we=shell(sk,'Chef_Mantel',lambda i,c: D[i] in RUMPF and 1.04<c.z<1.60 and abs(c.x)<.20 and not(c.y<-.02 and abs(c.x)<.010+.115*sst(c.z,1.18,1.57)),lambda c:.038,7,.006,5.); we.data.materials.append(cloth_mat('Chef_MantelM',*W,sc=.9,rim=.55,lid=.56,amt=.28,dirt=W[1])); thick(we,.012); store_rest(we); outline(we,.0024)
def glatt_(P,R,n=14):
    """Punkte und Dicken weich verbinden"""
    from scipy.interpolate import PchipInterpolator as PC_, CubicSpline as CS
    P=np.array(P,float); u=np.linspace(0,1,len(P)); v=np.linspace(0,1,n); return [tuple(q) for q in CS(u,P)(v)],list(np.maximum(PC_(u,R)(v),.0006))
def schnurrbart(m,farben):
    """zwei lange duenne Zoepfe von der Oberlippe ueber die Mundwinkel bis unter das Kinn"""
    V_=[];F=[]; n=22
    for s in(1,-1):
        X,_=glatt_([(.006,0,.196),(.050,0,.190),(.088,0,.160),(.104,0,.095),(.108,0,.02),(.104,0,-.07),(.090,0,-.15)],[1]*7,n); P=[]
        for x,_,z in X:
            h=m.S.vorn(s*x,max(z,.035)); y=(h.y if h else -.33)-.014-.03*max(0,-z); P.append(Vector((s*x,y,z)))
        for _ in range(3): P=[P[0]]+[(P[k-1]+P[k]*2+P[k+1])/4 for k in range(1,n-1)]+[P[-1]]
        i0=len(V_); k=8; R=np.interp(np.linspace(0,1,n),(0,.12,.35,.6,.85,1),(.010,.019,.016,.012,.008,.001))
        for j,p in enumerate(P):
            d=(P[min(j+1,n-1)]-P[max(j-1,0)]).normalized(); e=d.cross(Vector((0,-1,.1))).normalized(); g=e.cross(d); r=R[j]*(1+.10*math.sin(j*2.4)); V_.extend([p+e*math.cos(6.2832*i/k)*r*1.3+g*math.sin(6.2832*i/k)*r*.85 for i in range(k)])
        F.extend([(i0+j*k+i,i0+j*k+(i+1)%k,i0+(j+1)*k+(i+1)%k,i0+(j+1)*k+i) for j in range(n-1) for i in range(k)])
    am_kopf(m,'Schnurrbart',V_,F,farben,sub=1,glatt=1,lid=.36,kont=.0013)
def schere(m):
    """Schulterstueck: die Schere eines Riesenkrebses"""
    BA=[baum(bpy.data.objects['Chef_Mantel']),baum(m.aer)]; h=[b.ray_cast(Vector((-.185,-.005,1.9)),Vector((0,0,-1))) for b in BA]; z=max([q[0].z for q in h if q[0]] or [1.5]); mt=cloth_mat('ChefSchereM','#c8472e','#74203a','#300c22',sc=2.2,rim=.45,lid=.68,amt=.45,dirt='#e8703c'); hl=toon('ChefSchereHM','#f0d8a8','#a88478','#523e54',brush=.08,rim=.4,line_id=.72)
    g=lambda P,R,k,nm,fl: rohr(*glatt_(P,R,16),mt,k,nm,fl)
    O=[g([(.045,.01,-.045),(.015,.005,.015),(-.035,-.01,.044),(-.085,-.02,.032),(-.120,-.025,-.015),(-.130,-.025,-.060)],[.030,.062,.080,.074,.052,.026],20,'Panzer',.80),
       g([(-.030,-.050,.040),(-.065,-.100,.072),(-.120,-.128,.086),(-.175,-.118,.070),(-.212,-.084,.036)],[.030,.043,.038,.022,.001],14,'Arm1',.82),
       g([(-.055,.020,.058),(-.100,.042,.090),(-.155,.030,.098),(-.205,-.008,.072),(-.228,-.048,.036)],[.024,.031,.027,.016,.001],14,'Arm2',.82)]
    for k in range(5): u=k/4; x=-.090-.095*u; O.append(rohr([(x,-.088+.030*u,.078-.018*u),(x-.006,-.060+.022*u,.082-.020*u)],[.0085,.0008],hl,6))
    for k in range(4): u=k/3; x=-.110-.085*u; O.append(rohr([(x,.008-.018*u,.096-.014*u),(x-.004,-.016-.014*u,.094-.014*u)],[.0070,.0008],hl,6))
    for k in range(7): a=k*1.05; O.append(rohr([(-.030-.012*k,-.01+.050*math.cos(a),.105-.004*k),(-.034-.013*k,-.01+.060*math.cos(a),.132-.005*k)],[.010,.001],hl,6))
    O=[bewegt(o,T_(-.172,-.005,z-.034)) for o in O]; [store_rest(o) for o in O if 'rest' not in o.data.attributes]; o=join(O,'Chef_Schere'); m.sk.bind(o,5,('clavicle_r','upperarm_r')); outline(o,.0018); m.alles.append(o); return o
def chef():
  with Beiseite():
    Mensch.vorher=mantel_c
    try: m=_eigen(Mensch('Chef',CHEF,KL_C,dict(weight=.46,muscle=.58,height=.66)))
    finally: Mensch.vorher=None
    weg_teile(m,'Wickel','Weste'); rock(m,'Schoss',KL_C['weste'],1.10,.34,.085,7,.05,offen=9,knie=.35,saumfarbe=('#d8a03c',.93,.975)); schal(m,('#8a7a94','#4a3e5a','#221c34'),1.592,(.122,.116),.038,3,9)
    kette_(m,1.49,.135,11,toon('ChefZahnM',*BEIN,rim=.6,brush=.08,line_id=.75),.0115,True); schnurrbart(m,('#7f8798','#3f4258','#1c1c2e')); schere(m); m.mass=1.0; return m
if __name__=='__main__':
    import time,cv2; t0=time.time(); sc=bpy.context.scene; W=sys.argv[1].split(','); F=dict(alte=fischerin,chef=chef)
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    setup((480,720),2,'#5a5480',.55); sun((52,0,-35),3.,'#ffd8a8'); sun((-60,0,-30),3.,'#9fb4f0',name='Kante'); R=[]
    def bild_(n,loc,ziel,li=50): kamera(V(*loc),V(*ziel),li); sc.render.film_transparent=False; sc.render.image_settings.file_format='PNG'; sc.render.filepath=f'/dev/shm/j_{n}.png'; bpy.ops.render.render(write_still=True); return cv2.imread(f'/dev/shm/j_{n}.png')
    for w in W:
        m=F[w](); print(w,time.time()-t0,flush=True); p=m.p; p.reset()
        for q,s_ in(('r',-1),('l',1)): p.ik('upperarm_'+q,'lowerarm_'+q,(s_*.38,-.14,.95),(0,1,.1)); p.curl(q,(18,24,16),(8,10,10))
        m.an(); m.stelle((0,0,0)); m.gesicht(o=.95,blick=(0,0)); bild_('x',(.25,-.95,1.80),(0,0,1.76),50) if w==W[0] else 0; a=bild_('a',(.25,-.95,1.80),(0,0,1.76),50); m.gesicht(o=.95,mundart=dict(offen=.05,zahn=.5,rund=.7),brauehoch=.8 if w=='alte' else -.5); R.append(np.hstack([a,bild_('b',(-.95,-.70,1.80),(0,0,1.72),45),bild_('c',(.9,-3.1,1.3),(0,0,.98),42),bild_('d',(-3.0,-.6,1.3),(0,0,.98),42)])); [setattr(o,'hide_render',True) for o in m.alles]
    cv2.imwrite(sys.argv[2],np.vstack(R)); print('FERTIG',time.time()-t0,flush=True); os._exit(0)
