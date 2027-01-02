"""Film „Papa hat sie VERGESSEN“: Vater (gelber Schal, geflickter Pullover), Mila (gelber Schal, blaues Kleid), Glashaendler (flaschengruener Mantel, Brille aus Glasboeden, Gurt mit Flaeschchen). Dazu der Held ohne Mantel"""
from s_figuren import *
import s_figuren as SG, n_figuren as NG; from s_figuren import _n,_eigen,_mb
def f_vater(f):
    """kinnlang, hinten locker zusammengebunden, vorn fallen Straehnen heraus"""
    K=(180,6)
    for az in range(-72,73,8): zug(f,az,rand(f,az,2),K,.125,hoch=.075*max(.28,cs(az*1.1)),auf=.014,ab=.034,flach=.36,bogen=.22,tip=5,seg=18,zacken=0,mitte=(sn(az)*.95,.10,1.03))
    for az in range(-60,61,15): zug(f,az,rand(f,az,18),K,.135,hoch=.070*max(.3,cs(az*1.1)),auf=.032,ab=.036,flach=.36,bogen=.2,tip=5,seg=18,zacken=0,mitte=(sn(az)*.9,.2,1.03))
    for q in(1,-1):
        for az in(80,94,110,130,152): zug(f,q*az,rand(f,q*az,3),K,.115,auf=.010,ab=.020,flach=.26,tip=5,zacken=0); zug(f,q*az,rand(f,q*az,22),K,.130,auf=.018,ab=.026,flach=.28,tip=5,zacken=0)
    f.ring(K,.062,.024); p,n=f.S.at(*K)
    for a in range(7): f.roh([p+n*(.05+.10*t)+vv_((a-3)*.022*t,.05*t,-.05*t-.20*t*t) for t in np.linspace(0,1,10)],[n]*10,.085,.45,2.4,.6)
    for az,L,d,W in((-15,.52,-.30,.056),(-24,.40,-.48,.046),(13,.46,.30,.050),(27,.35,.48,.042),(66,.50,.10,.060),(-66,.48,-.10,.060)): f.str(az,26 if abs(az)<60 else 22,vv_(d,-.80,.30),L,W,(d*.55,-.02,-1.8),auf=.028,ab=.046,seg=15,jit=.02,zacken=0,tip=2.6)
def f_mila(f):
    """runder Bob bis zum Kinn, Pony, oben ein kleines Schwaenzchen mit gelbem Band"""
    K=(168,70)
    for el,n,L in((-8,9,.30),(6,11,.40),(22,11,.52),(38,10,.64),(52,9,.74)): f.reihe(el,92,268,n,(.10,1,0),L,.170,(0,-.02,-1.25),seg=15,auf=.010,ab=.030,flach=.34,jit=.015,tip=5,zacken=0)
    for q in(1,-1):
        for el,L in((20,.44),(36,.60),(52,.74)): f.reihe(el,q*66,q*92,3,(.14,1,0),L,.155,(-q*.10,-.02,-1.3),seg=15,auf=.014,ab=.040,flach=.34,jit=.015,tip=4,zacken=0)
    for i,az in enumerate(np.linspace(-60,60,13)): f.str(az*1.08,76,(.02,1,-.02),.600+.14*(az/60)**2+.020*math.cos(i*2.7),.145,(sn(az)*.10,-.02,-1.0),auf=.032,ab=.048,seg=18,jit=.010,tip=3.2,flach=.32,kleb=.80,zacken=0)
    for az in range(-170,180,20): zug(f,az,44 if abs(az)>70 else 62,K,.13,hoch=.030,auf=.040,ab=.046,flach=.30,zacken=0,tip=6)
    f.ring(K,.052,.030); p,n=f.S.at(*K)
    for a in range(9): w=a*2.399; f.roh([p+n*(.05+.16*t-.05*t*t)+vv_(math.cos(w)*(.012+.075*t*t),math.sin(w)*(.012+.065*t*t),.0) for t in np.linspace(0,1,9)],[vv_(math.cos(w),math.sin(w),.2).normalized()]*9,.060,.5,2.0,.6)
def f_haendler(f):
    """Mittelscheitel, strähnig und lang bis zum Kragen, hinten glatt"""
    for el,n,L in((-16,9,.34),(2,10,.46),(20,10,.58),(38,10,.70),(54,9,.80)): f.reihe(el,96,264,n,(.06,1,0),L,.165,(0,.10,-1.3),seg=16,auf=.008,ab=.022,flach=.28,jit=.02,tip=3.2,zacken=0)
    for q in(1,-1): f.reihe(14,q*70,q*96,3,(.10,1,0),.46,.12,(q*.02,.02,-1.3),flach=.26,jit=.02,zacken=0); f.reihe(32,q*64,q*96,3,(.12,1,0),.60,.13,(q*.02,.02,-1.3),flach=.26,jit=.02,zacken=0)
    scheitel(f,.80,.098,weit=1.15)
FR.STIL.update(vater=f_vater,mila=f_mila,haendler=f_haendler); FR.GLANZ.update(vater=.6,mila=.7,haendler=.8)
_r=random.Random(9)
VATER=dict(nr=701,name='Vater',stil='vater',seed=4,haar=('#7a4a34','#432634','#1f1220','#b97c50','#e9b93c'),kappe='#432634',haut=('#eebc98','#b9725f','#5f3344'),
 form=dict(w=FI.kin(.98,1.0),hohl=.008,wange=.014,np=_n(0,.018,.044,.060,.062,.050,.036,.024,.011,.003,0),ns={.225:.044,.255:.043,.275:.036,.30:.030,.36:.024,.44:.024,.55:.030},lip=.011,kinn=.008),
 bart=.40,wange=True,vorher=[BARTW('#8d6456')],
 auge=dict(xi=.056,xo=.236,hu=.052,hl=.025,zi=.404,zo=.418,iris=(.036,.043),farbe=('#0f4038','#35b08a','#c9ffe0'),wimper=.0130,ecke=.015,spitzen=0,licht=1.35,iz=.001,pupille=.36),braue=dict(P=((.044,.498),(.104,.516),(.180,.514),(.252,.484)),d=.026,farbe='#4f2c30',zacken=3),tief=.35,hoehle=.22,nase=.8,
 mund=dict(P=((-.052,.1485),(-.026,.1510),(0,.1498),(.026,.1510),(.052,.1485)),d=.0054,lippe=.40),
 nachher=[FI.linien([[(.240,.404),(.268,.394)],[(.242,.416),(.268,.420)]],.0024)])
MILA=dict(nr=702,name='Mila',stil='mila',seed=7,haar=('#7a4a34','#432634','#1f1220','#c98a58','#e9b93c'),kappe='#432634',haut=('#f5caa8','#c98371','#6b394c'),
 form=dict(w={0:.038,.012:.066,.035:.096,.07:.134,.11:.172,.15:.208,.185:.237,.23:.268,.30:.297,.40:.312,.50:.318,.60:.318,.70:.308},np={.225:0,.243:.011,.257:.023,.270:.028,.285:.024,.315:.014,.36:.008,.41:.004,.46:.001,.51:0,.55:0},braue=.002,hohl=.0,wange=.020,kinn=.002),
 auge=dict(xi=.046,xo=.256,hu=.092,hl=.048,zi=.362,zo=.372,iris=(.060,.081),farbe=('#0f4038','#35b08a','#c9ffe0'),wimper=.0155,ecke=.015,falte=.020,spitzen=3,licht=1.45,iz=-.002,pupille=.36),braue=dict(P=((.062,.500),(.112,.515),(.172,.513),(.230,.490)),d=.0150,farbe='#5a3434',zacken=0),hoehle=.0,nase=.45,
 mund=dict(P=((-.034,.1460),(-.017,.1485),(0,.1475),(.017,.1485),(.034,.1460)),d=.0046,lippe=.50),
 vorher=[FI.flaechen([[(.140,.318),(.190,.328),(.240,.312),(.238,.278),(.190,.266),(.145,.284)]],'#ee806a',.46,True,None,.009),FI.flaechen([[(s*_r.uniform(.07,.20)+a,z+b) for a,b in((0,.0042),(.0042,0),(0,-.0042),(-.0042,0))] for s in(1,-1) for z in np.linspace(.27,.335,6)],'#c07858',.55,False,None,.0014),FI.flaechen([[(-.032,.1470),(-.012,.1570),(0,.1545),(.012,.1570),(.032,.1470),(.015,.1325),(0,.1300),(-.015,.1325)]],'#dc7a70',.58,False,None,.0020)],nachher=[])
HAENDLER=dict(nr=703,name='Haendler',stil='haendler',seed=5,haar=('#39504a','#1c2a34','#0d121c','#7fa89a'),kappe='#1c2a34',haut=('#e9d6c2','#a88a92','#52405e'),
 form=dict(w=FI.kin(.88,.90),hohl=.024,wange=.004,np=_n(0,.018,.052,.080,.088,.074,.054,.036,.018,.005,0),ns={.225:.036,.255:.036,.275:.030,.30:.024,.36:.020,.44:.021,.55:.030},kinn=.012),
 auge=dict(xi=.056,xo=.232,hu=.040,hl=.020,zi=.410,zo=.436,iris=(.0265,.0320),farbe=('#4a2a08','#d99a2c','#fff0b0'),wimper=.0110,ecke=.018,spitzen=0,licht=1.2,iz=.001,schatten=.35,pupille=.26),braue=dict(P=((.040,.482),(.108,.516),(.186,.528),(.262,.508)),d=.017,farbe='#1c2a34',zacken=0),tief=.45,hoehle=.70,
 mund=dict(P=((-.070,.1590),(-.030,.1495),(0,.1480),(.030,.1495),(.070,.1590)),d=.0054,lippe=.25),
 vorher=[FI.flaechen([[(.060,.388),(.110,.368),(.170,.366),(.226,.388),(.216,.340),(.160,.322),(.095,.334)]],'#7c4a78',.66,True,None,.008)],
 nachher=[FI.linien([[(.072,.360),(.125,.342),(.195,.352)],[(.084,.262),(.116,.216),(.122,.170)],[(.236,.420),(.268,.432)],[(.236,.408),(.270,.410)]],.0030)])
GELB=('#efb93a','#a8642c','#4c2638')
KL_V=dict(aermel=('#c26a4a','#6c3040','#30162c'),weste=('#5d5a48','#302c3a','#171422'),hose=('#565468','#2b2840','#141222'),stiefel=('#6a4836','#33222c','#170f18'),binde=('#efe2c8','#ad9696','#5d4a5c'),saum=.80)
KL_M=dict(aermel=('#fbf1dd','#c2a9a4','#6a546a'),weste=('#4f9ad0','#2a4f86','#161f4a'),hose=('#6a5064','#382a44','#1a1426'),stiefel=('#a04a3a','#4e2230','#220f1c'),binde=('#fbf1dd','#c2a9a4','#6a546a'),saum=.62)
KL_G=dict(aermel=('#24695a','#133642','#0a1526'),weste=('#24695a','#133642','#0a1526'),hose=('#37324a','#1c1830','#0d0a18'),stiefel=('#2c2434','#171220','#0a0710'),binde=('#f2eadc','#b0a4b0','#62566e'),saum=.90)
GOLD=('#e8b650','#8f5a30','#3c2024')
def flicken(m,auf,L,mt):
    """aufgenaehte Flicken: L = [(x,z,Breite,Hoehe,Drehung)]"""
    B=[baum(bpy.data.objects[q]) for q in auf]; O=[]
    for x0,z0,b,h,dr in L:
        c,s=math.cos(dr),math.sin(dr); V_=[]; n=7
        for j in range(n):
            for i in range(n): u,v=(i/(n-1)-.5)*b,(j/(n-1)-.5)*h; x,z=x0+u*c-v*s,z0+u*s+v*c; V_.append((x,vorn_auf(B,x,z,.005),z))
        o=mesh_ob('Flicken',V_,[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for j in range(n-1) for i in range(n-1)]); o.data.materials.append(mt); store_rest(o); O.append(o)
    o=join(O,m.name+'_Flicken'); m.sk.bind(o,5,('spine_01','spine_02','spine_03')); thick(o,.003); outline(o,.0014); m.alles.append(o); return o
def vater():
  with Beiseite():
    m=_eigen(Mensch('Vater',VATER,KL_V,dict(weight=.46,muscle=.58,height=.66))); weg_teile(m,'Wickel'); schal(m,GELB,1.590,(.118,.112),.032,3,3); rock(m,'Saum',KL_V['aermel'],1.10,.90,.030,7,.020)
    flicken(m,['Vater_Weste','Vater_Aermel'],[(.085,1.20,.085,.080,.15),(-.095,1.33,.070,.085,-.2)],cloth_mat('Vater_FlickenM','#d8a84c','#7c4a38','#38202c',sc=2.,rim=.4,lid=.66,amt=.3,dirt='#7c4a38')); m.mass=1.01; return m
def mila():
  with Beiseite():
    DF.make_body=kindkoerper
    try: m=_eigen(Mensch('Mila',MILA,KL_M,dict(gender=0.,weight=.47,muscle=.30,height=.6,age=.17,cupsize=.05,firmness=.5),{'hands/*-hand-scale-incr':.0001}))
    finally: DF.make_body=_mb
    weg_teile(m,'Binde','Wickel','Ohren'); rock(m,'Kleid',KL_M['weste'],1.12,.62,.095,9,.09,saumfarbe=('#fbf1dd',.88,.94),dreck='#2a4f86'); schal(m,GELB,1.580,(.100,.098),.028,2,8)
    flicken(m,['Mila_Weste','Mila_Aermel'],[(-.045,1.22,.070,.070,.2)],cloth_mat('Mila_FlickenM','#c26a4a','#6c3040','#30162c',sc=2.,rim=.4,lid=.66,amt=.3,dirt='#6c3040')); m.mass=.64; KopfGroesse(m.p,1.34); return m
def mantel_g(m):
    W=KL_G['weste']; sk=m.sk; D=sk.dom
    we=shell(sk,'Haendler_Mantel',lambda i,c: D[i] in RUMPF and 1.04<c.z<1.61 and abs(c.x)<.19 and not(c.y<-.02 and abs(c.x)<.010+.070*sst(c.z,1.34,1.57)),lambda c:.038,7,.006,5.); we.data.materials.append(cloth_mat('Haendler_MantelM',*W,sc=.9,rim=.6,lid=.56,amt=.28,dirt=W[1])); thick(we,.010); store_rest(we); outline(we,.0024)
def brille(m):
    """zwei runde, dicke Glasboeden in Messingringen"""
    S=m.S; go=toon('HaendlerBrille',*GOLD,rim=.9,spec=.4,brush=.10,line_id=.77); O=[]; c=[welt(np.array([tuple(S.vorn(q*.144,.420)+Vector((0,-.062,0)))]))[0] for q in(1,-1)]; R=.0245*1.02
    for q,p in zip((1,-1),c): p=Vector(p); O+=[rohr([tuple(p+V(math.cos(a)*R,0,math.sin(a)*R)) for a in np.linspace(0,2*math.pi,33)],.0030,go,8)]; s_=V(q*.0765,.040,p.z+.004); O.append(rohr([tuple(p+V(q*R,0,.003)),tuple(V(q*.0700,p.y+.030,p.z+.005)),tuple(V(q*.0770,.010,p.z+.004))],.0017,go,6))
    a,b=Vector(c[1]),Vector(c[0]); O.append(rohr([tuple(a+V(R,0,.004)),tuple((a+b)/2+V(0,-.003,.011)),tuple(b+V(-R,0,.004))],.0024,go,7)); [store_rest(o) for o in O if 'rest' not in o.data.attributes]; o=join(O,'Haendler_Brille'); an_knochen(o,m.rig); outline(o,.0009); m.alles.append(o)
    gl=mat_new('HaendlerGlasM'); n=NT(gl.node_tree); uv=n.add('ShaderNodeTexCoord').outputs['Object']; x,y,z=n.add('ShaderNodeSeparateXYZ',i={0:uv}).outputs; d=n.math('FRACT',n.math('MULTIPLY',n.math('ADD',x,z),21.)); em=n.add('ShaderNodeEmission',i={'Color':hexc('#fff2c0'),'Strength':1.15}); tr=n.add('ShaderNodeBsdfTransparent',i={0:(1.,.96,.82,1)}); mx=n.add('ShaderNodeMixShader',i={0:n.math('MULTIPLY',n.step(d,.30,.33,0,.50),n.step(d,.58,.61,1,0)),1:tr.outputs[0],2:em.outputs[0]}); n.add('ShaderNodeOutputMaterial',i={0:mx.outputs[0]}); gl.surface_render_method='BLENDED'
    V_=[];F=[]
    for p in c: i0=len(V_); V_.append((p[0],p[1]-.006,p[2])); V_+=[(p[0]+math.cos(a)*R*.97,p[1]-.001,p[2]+math.sin(a)*R*.97) for a in np.linspace(0,2*math.pi,25)[:-1]]; F+=[(i0,i0+1+(i+1)%24,i0+1+i) for i in range(24)]
    g=mesh_ob('Haendler_Glas',V_,F); g.data.materials.append(gl); g.visible_shadow=False; store_rest(g); an_knochen(g,m.rig); m.alles.append(g)
def flaeschchengurt(m):
    """Lederriemen quer ueber der Brust, darin leuchtende Flaeschchen"""
    B=[baum(bpy.data.objects['Haendler_Mantel']),baum(m.aer)]; le=stoff('leder'); go=toon('HaendlerBlech',*GOLD,rim=.9,spec=.3,brush=.1,line_id=.77); li=leuchtstoff('HaendlerLicht','#ffc24a',1.7); O=[];P=[]
    for u in np.linspace(0,1,22): x=.150-.290*u; z=1.505-.400*u; P.append((x,vorn_auf(B,x,z,.008),z))
    V_=[];n=len(P)
    for p,q in zip(P,P[1:]+P[-1:]): V_+=[(p[0]+.016,p[1],p[2]+.022),(p[0]-.016,p[1],p[2]-.022)]
    r=mesh_ob('Riemen',V_,[(i*2,i*2+1,i*2+3,i*2+2) for i in range(n-1)]); r.data.materials.append(le); store_rest(r); O.append(r); G=[]
    for k in range(6): i=3+k*3; p=Vector(P[i])+V(0,-.014,0); M=T_(*p)@Matrix.Rotation(rad(-8),4,'Y'); G.append(bewegt(dreh('F',[(.001,-.034),(.0115,-.032),(.0125,-.010),(.0115,.010),(.0050,.019),(.0055,.026),(.001,.026)],li,12),M)); O.append(bewegt(dreh('K',[(.001,.022),(.0068,.022),(.0068,.034),(.001,.035)],go,10),M)); O.append(bewegt(dreh('B',[(.0118,-.006),(.0145,-.005),(.0145,.005),(.0118,.006)],le,12),M))
    for L_,nm in((O,'Haendler_Riemen'),(G,'Haendler_Licht')): [store_rest(o) for o in L_ if 'rest' not in o.data.attributes]; o=join(L_,nm); m.sk.bind(o,5,('spine_01','spine_02','spine_03')); m.alles.append(o); thick(o,.004) if nm.endswith('Riemen') else 0; outline(o,.0010)
def haendler():
  with Beiseite():
    Mensch.vorher=mantel_g
    try: m=_eigen(Mensch('Haendler',HAENDLER,KL_G,dict(weight=.30,muscle=.34,height=.63),{'hands/*-hand-scale-incr':.25,'hands/*-hand-fingers-length-incr':.85}))
    finally: Mensch.vorher=None
    weg_teile(m,'Wickel','Weste'); rock(m,'Schoss',KL_G['weste'],1.10,.34,.090,7,.06,offen=10,knie=.5,saumfarbe=(GOLD[0],.94,.98)); flaeschchengurt(m); schal(m,('#3a2f52','#1e1834','#0e0a1c'),1.600,(.112,.108),.030,3,9); brille(m); m.mass=1.11; return m
if __name__=='__main__':
    import time,cv2,sys; t0=time.time(); sc=bpy.context.scene; W=sys.argv[1].split(','); F=dict(vater=vater,mila=mila,haendler=haendler)
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    setup((480,720),4,'#5a5480',.55); sun((52,0,-35),3.,'#ffd8a8'); sun((-60,0,-30),3.,'#9fb4f0',name='Kante'); R=[]
    def bild_(n,loc,ziel,li=50): kamera(V(*loc),V(*ziel),li); sc.render.film_transparent=False; sc.render.image_settings.file_format='PNG'; sc.render.filepath=f'/dev/shm/e_{n}.png'; bpy.ops.render.render(write_still=True); return cv2.imread(f'/dev/shm/e_{n}.png')
    for w in W:
        m=F[w](); print(w,time.time()-t0,flush=True); p=m.p; p.reset(); k=1.34 if w=='mila' else 1.
        for q,s_ in(('r',-1),('l',1)): p.ik('upperarm_'+q,'lowerarm_'+q,(s_*.38,-.14,.95),(0,1,.1)); p.curl(q,(18,24,16),(8,10,10))
        m.an(); m.stelle((0,0,0)); m.gesicht(o=.95,blick=(0,0)); a=bild_('a',(.25*k,-.95*k,1.80),(0,0,1.76+.04*(k>1)),50); m.gesicht(o=.95,mundart=dict(offen=.05,zahn=.5,rund=.7),brauehoch=.8); R.append(np.hstack([a,bild_('b',(-.95*k,-.70*k,1.80),(0,0,1.72),45),bild_('c',(.9,-3.1,1.3),(0,0,.98),42),bild_('d',(-3.0,-.6,1.3),(0,0,.98),42)])); [setattr(o,'hide_render',True) for o in m.alles]
    cv2.imwrite(sys.argv[2],np.vstack(R)); print('FERTIG',time.time()-t0,flush=True); os._exit(0)
