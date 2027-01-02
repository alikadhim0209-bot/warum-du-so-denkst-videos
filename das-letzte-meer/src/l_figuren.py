"""Film „Bei jeder Luege wird es groesser“: Wirtin (Kopftuch, Schoepfkelle), junger Fischer (gelbes Oelzeug, Suedwester), alter Kapitaen (Zweispitz, weisser Bart). Dazu der Held ohne Mantel"""
from s_figuren import *
import s_figuren as SG, n_figuren as NG, inspect; from s_figuren import _n,_eigen,_mb
def f_fischer(f):
    """unter dem Regenhut: Seiten, Nacken und ein paar kurze Straehnen in die Stirn"""
    for el,n in((-24,9),(-10,11),(4,12),(16,12)): f.reihe(el,74,286,n,(.10,1,0),.26,.14,(0,.2,-.8),flach=.24,auf=.008,ab=.020,zacken=0,jit=.06)
    for q in(1,-1):
        for el in(2,14): f.reihe(el,q*66,q*92,3,(.06,1,-.2),.22,.10,(0,.1,-1.),flach=.22,auf=.008,ab=.016,zacken=0,jit=.05)
    for az,L in((-44,.26),(-31,.20),(-17,.25),(-4,.18),(10,.23),(24,.19),(39,.27)): f.str(az,36,vv_(.16*sn(az),-.50,-.25),L,.095,(.06*sn(az*3),.0,-1.3),auf=.014,ab=.030,jit=.05,tip=2.6)
def f_kapitaen(f):
    """weisses Haar an Seiten und Nacken, unter dem Hut heraus"""
    for el,n in((-24,8),(-10,10),(4,11)): f.reihe(el,78,282,n,(.10,1,0),.24,.15,(0,.25,-.6),flach=.24,auf=.010,ab=.022,zacken=0,jit=.06)
    for q in(1,-1):
        for el in(0,10): f.reihe(el,q*66,q*92,3,(.10,1,0),.18,.11,(0,.3,-.6),flach=.22,auf=.008,ab=.016,zacken=0,jit=.05)
def f_wirtin(f):
    """streng nach oben gebunden, dicker Knoten, Seiten kurz"""
    K=(180,64); 
    for az in range(-176,180,9): zug(f,az,max(rand(f,az,3),16 if abs(az)>64 else -90),K,.115,hoch=.016 if abs(az)<70 else .004,zacken=0)
    for az in range(-170,180,20): zug(f,az,min(56,max(24,rand(f,az,22))),K,.12,hoch=.020,auf=.018,ab=.03,zacken=0)
    p,n=f.S.at(*K); c=p+n*.150; u=n.orthogonal().normalized(); v=n.cross(u)
    for k in range(9):
        a=k*2*math.pi/9; ax=(u*math.cos(a)+v*math.sin(a)); q=[c+(ax*math.cos(b)*.140+n*math.sin(b)*.120) for b in np.linspace(-1.35,1.75,12)]; f.roh(q,[(x-c).normalized() for x in q],.125,.42,4,.7,bauch=.2)
    f.ring((180,64),.078,.030)
    for a in(.3,2.2,4.1): f.roh([c+(u*math.cos(a)+v*math.sin(a))*(.10+.13*t)+n*(.03+.13*t-.12*t*t) for t in np.linspace(0,1,8)],[n]*8,.05,.4,1.6,.6)
FR.STIL.update(wirtin=f_wirtin,fischer=f_fischer,kapitaen=f_kapitaen); FR.GLANZ.update(wirtin=.6,fischer=.6,kapitaen=.5)
_w=lambda P: [tuple(v) for v in welt(np.array([tuple(p) for p in P]))]
def _gitter(nu,nv,zu=True): n=nu if zu else nu-1; return [(j*nu+i,j*nu+(i+1)%nu,(j+1)*nu+(i+1)%nu,(j+1)*nu+i) for j in range(nv-1) for i in range(n)]
def am_kopf(m,name,V_,F,farben,sub=1,dick=.0,kont=.0018,sc=1.3,lid=.63,**k):
    o=mesh_ob(f'{m.name}_{name}',_w(V_),F); o.data.materials.append(bpy.data.materials.get(f'{m.name}_{name}M') or (cloth_mat(f'{m.name}_{name}M',*farben,sc=sc,rim=.5,lid=lid,amt=.28,dirt=farben[1]) if not k.get('glatt') else toon(f'{m.name}_{name}M',*farben,rim=.8,spec=.3,brush=.08,line_id=lid)))
    if sub: md=o.modifiers.new('sub','SUBSURF'); md.levels=md.render_levels=sub
    if dick: md=o.modifiers.new('dick','SOLIDIFY'); md.thickness=dick; md.offset=1
    store_rest(o); an_knochen(o,m.rig); outline(o,kont); m.alles.append(o); return o
def kopftuch(m,farben):
    """breites Band um den Kopf, vorn oben geknotet"""
    S=m.S; n=72; PR=[(-11,.030),(-9.5,.052),(-5,.064),(0,.068),(5,.064),(9.5,.052),(11,.030)]; V_=[]
    for d,h in PR:
        for i in range(n): az=-180+360*i/n; c=.5+.5*math.cos(rad(az)); el=2+44*c**1.15+d*(1+.25*c); p,nn=S.at(az,min(el,86)); f=1+.16*math.sin(az*.21+d*.4)*math.sin(rad(az)*9+d*.3); V_.append(p+nn*(h*f+.012*(1-c)))
    am_kopf(m,'Tuch',V_,_gitter(n,len(PR)),farben); p,nn=S.at(0,47); t=Vector((1,0,0)); u=nn.cross(t); c=p+nn*.085; V_=[];F=[]
    def knolle(c,r,a,b): 
        i0=len(V_)
        for j in range(7):
            e=-math.pi/2+math.pi*j/6
            for i in range(12): w=2*math.pi*i/12; V_.append(c+(a*math.cos(w)*r[0]+b*math.sin(w)*r[1])*max(.02,math.cos(e))+a.cross(b)*math.sin(e)*r[2])
        F.extend(tuple(i0+q for q in f) for f in _gitter(12,7))
    knolle(c,(.040,.046,.036),t,u)
    for s in(1,-1):      # zwei Zipfel wie Hasenohren
        i0=len(V_); q=[c+t*s*(.02+.150*v)+u*(.02*v-.0+.150*v**1.3)*-1*(-1)+nn*(.020+.060*math.sin(v*2.6)) for v in np.linspace(0,1,8)]; b=[.022,.046,.062,.064,.056,.040,.020,.003]
        for j,(k,w) in enumerate(zip(q,b)):
            d=(q[min(j+1,7)]-q[max(j-1,0)]).normalized(); e=d.cross(nn).normalized(); g=e.cross(d)
            for i in range(10): a=2*math.pi*i/10; V_.append(k+e*math.cos(a)*w+g*math.sin(a)*.014)
        F.extend(tuple(i0+z for z in f) for f in _gitter(10,8))
    am_kopf(m,'TuchKnoten',V_,F,farben)
def suedwester(m,farben=('#f0b52c','#b0642c','#4c2430')):
    """gelber Regenhut: runde Kappe aus Bahnen, Krempe hinten lang"""
    S=m.S; n=72; V_=[]; PR=[('k',1.00,.052),('k',1.12,.058),('k',1.5,.066),('k',2.2,.070),('k',3.2,.066),('k',4.0,.060)]
    def rand_el(az): c=math.cos(rad(az)); return 30+12*max(0,c)-14*max(0,-c)
    for v,w in((1.,0),(.66,0),(.30,0)):       # Krempe von aussen nach innen
        for i in range(n): az=-180+360*i/n; c=math.cos(rad(az)); p,nn=S.at(az,rand_el(az)); d=Vector((math.sin(rad(az)),-math.cos(rad(az)),0)); L=.115+.13*max(0,-c)**1.2+.035*max(0,c); V_.append(p+nn*.055+d*L*v+Vector((0,0,-L*(.55*v**1.4)*(1+.55*max(0,-c))+.012*math.sin(3*rad(az))*v)))
    for j in range(8):
        u=j/7
        for i in range(n): az=-180+360*i/n; e0=rand_el(az); el=e0+(88-e0)*u; p,nn=S.at(az,el); V_.append(p+nn*(.058+.018*math.sin(math.pi*min(1,u*1.2))+.010*abs(math.sin(rad(az)*3))*(1-u)))
    V_.append(sum(V_[-n:],Vector())/n); F=_gitter(n,11)+[(10*n+i,10*n+(i+1)%n,len(V_)-1) for i in range(n)]; o=am_kopf(m,'Hut',V_,F,farben,sub=1,dick=.004,sc=.8); return o
def zweispitz(m,farben=('#27325a','#171b3a','#0b0c20'),gold=('#eab84e','#96602f','#40241f')):
    """Zweispitz quer getragen: Kappe, vorn und hinten hochgeschlagene Krempe mit Goldborte, Rosette"""
    S=m.S; n=60; V_=[]
    for j in range(7):
        for i in range(n): az=-180+360*i/n; e0=34-20*math.sin(rad(az))**2; el=e0+(87-e0)*j/6; p,nn=S.at(az,el); V_.append(p+nn*.060)
    V_.append(sum(V_[-n:],Vector())/n); am_kopf(m,'HutKappe',V_,_gitter(n,7)+[(6*n+i,6*n+(i+1)%n,len(V_)-1) for i in range(n)],farben)
    nu,nv=40,12
    def flaeche(s,a,v):     # s -1 vorn, +1 hinten; a -1..1, v 0..1
        x=a*(.47+.06*v); k=max(0,1-abs(a)**2.3); H=(.44 if s<0 else .50)*k**.62; y=.02+s*(.050+.305*k**.5*(1-.30*v))+s*.05*math.sin(v*math.pi)*k; return Vector((x,y,.600-.060*abs(a)**2+.02*s+H*v+.035*math.sin(a*3.1+s)*v*.5))
    for s,nm in((1,'HutHinten'),(-1,'HutVorn')):
        V_=[flaeche(s,-1+2*i/nu,j/nv) for j in range(nv+1) for i in range(nu+1)]; F=[(j*(nu+1)+i,j*(nu+1)+i+1,(j+1)*(nu+1)+i+1,(j+1)*(nu+1)+i) for j in range(nv) for i in range(nu)]; am_kopf(m,nm,V_,F if s<0 else [f[::-1] for f in F],farben,sub=1,dick=.010)
        V_=[];K=[flaeche(s,a,1.) for a in np.linspace(-1,1,61)]
        for j,p in enumerate(K):
            d=(K[min(j+1,60)]-K[max(j-1,0)]).normalized(); e=Vector((0,1,0)); g=d.cross(e).normalized()
            for i in range(8): w=2*math.pi*i/8; V_.append(p+e*math.cos(w)*.022+g*math.sin(w)*.030)
        am_kopf(m,nm+'Borte',V_,_gitter(8,61),gold,sub=0,glatt=1,lid=.77)
    c=flaeche(-1,.34,.42)+Vector((0,-.022,0)); V_=[c+Vector((0,-.016,0))]; F=[]; k=18
    for r,y in((.022,-.022),(.052,-.014),(.078,-.012),(.084,.0)): V_+=[c+Vector((math.cos(2*math.pi*i/k)*r*(1+.06*(-1)**i),y,math.sin(2*math.pi*i/k)*r*(1+.06*(-1)**i))) for i in range(k)]
    F=[(0,1+(i+1)%k,1+i) for i in range(k)]+[(1+j*k+i,1+j*k+(i+1)%k,1+(j+1)*k+(i+1)%k,1+(j+1)*k+i) for j in range(3) for i in range(k)]; am_kopf(m,'Rosette',V_,F,('#c8343c','#6a1630','#2c0a1c'),sub=0,lid=.76)
_pkt=lambda L,f,d=.5: FI.flaechen([[(x+math.cos(a)*r,y+math.sin(a)*r*1.1) for a in np.linspace(0,6.283,9)[:-1]] for x,y,r in L],f,d,False,None,.0016)
_r=random.Random(4); SOMMER=[(s*_r.uniform(.06,.20),_r.uniform(.262,.345),_r.uniform(.0034,.0058)) for s in(1,-1) for _ in range(9)]+[(-.012,.318,.004),(.014,.305,.0045),(.0,.335,.0038)]
WIRTIN=dict(nr=601,name='Wirtin',stil='wirtin',seed=5,haar=('#a8452a','#5f2430','#2a101c','#e68a54','#e0c048'),kappe='#5f2430',haut=('#f2c6a4','#c27e6a','#683848'),
 form=dict(w=FI.kin(.84,.93),np={.225:0,.243:.011,.257:.029,.270:.042,.285:.042,.315:.030,.36:.018,.41:.010,.46:.004,.51:.001,.55:0},ns={.225:.034,.255:.034,.275:.028,.30:.023,.36:.019,.44:.021,.55:.030},lip=.013,hohl=.004,wange=.014,kinn=.008),
 auge=dict(xi=.054,xo=.236,hu=.056,hl=.027,zi=.404,zo=.430,iris=(.041,.050),farbe=('#0e3a30','#3aa37c','#d2ffe4'),wimper=.0165,ecke=.022,spitzen=2,licht=1.3,iz=.001,pupille=.36),braue=dict(P=((.048,.506),(.108,.528),(.178,.530),(.246,.502)),d=.020,farbe='#7c3226',zacken=0),hoehle=.14,nase=.60,
 mund=dict(P=((-.046,.1490),(-.022,.1525),(0,.1508),(.022,.1525),(.046,.1490)),d=.0050,lippe=.8),
 vorher=[FI.flaechen([[(.145,.345),(.190,.355),(.238,.338),(.240,.304),(.195,.290),(.150,.306)]],'#e5806a',.40,True,None,.009),_pkt(SOMMER,'#b8684a',.6),FI.flaechen([[(-.040,.1500),(-.015,.1615),(0,.1580),(.015,.1615),(.040,.1500),(.018,.1310),(0,.1278),(-.018,.1310)]],'#c8504e',.66,False,None,.0022)],nachher=[FI.linien([[(.236,.404),(.262,.394)],[(.238,.416),(.264,.418)]],.0026)])
FISCHER=dict(nr=602,name='Fischer',stil='fischer',seed=3,haar=('#c9853e','#7c4430','#371a22','#f2bd74'),kappe='#7c4430',haut=('#f2c8a6','#c6826a','#6d3a48'),
 form=dict(w=FI.kin(.86,.95),np=_n(0,.014,.040,.056,.058,.044,.030,.020,.010,.003,0),ns={.225:.036,.255:.036,.275:.030,.30:.024,.36:.020,.44:.022,.55:.030},lip=.010,kinn=.002,hohl=.012,wange=.008),
 auge=dict(xi=.050,xo=.240,hu=.064,hl=.034,zi=.400,zo=.420,iris=(.040,.049),farbe=('#123460','#4a9ae0','#d6f2ff'),wimper=.0125,ecke=.016,spitzen=0,licht=1.35,iz=.001,pupille=.34),braue=dict(P=((.050,.520),(.108,.536),(.176,.528),(.240,.500)),d=.019,farbe='#8f5232',zacken=2),hoehle=.18,nase=.7,
 mund=dict(P=((-.046,.1470),(-.022,.1500),(0,.1490),(.022,.1500),(.046,.1470)),d=.0052,lippe=.35),
 vorher=[FI.flaechen([[(.140,.340),(.190,.350),(.240,.334),(.240,.300),(.190,.286),(.145,.302)]],'#e4806a',.40,True,None,.009),_pkt([(x*1.1,y,r*1.15) for x,y,r in SOMMER],'#b06a48',.62)],nachher=[])
KAPITAEN=dict(nr=603,name='Kapitaen',stil='kapitaen',seed=6,haar=('#fbf7f0','#c6c0cc','#7c7590','#ffffff'),kappe='#c6c0cc',haut=('#e9a886','#aa5f58','#582c40'),
 form=dict(w=FI.kin(1.16,1.06),hohl=.004,wange=.020,np=_n(0,.030,.066,.086,.086,.066,.042,.026,.012,.003,0),ns={.225:.066,.255:.068,.275:.060,.30:.044,.36:.030,.44:.026,.55:.032},lip=.012,kinn=.006),
 bart=.66,wange=True,
 auge=dict(xi=.062,xo=.226,hu=.046,hl=.024,zi=.408,zo=.412,iris=(.032,.038),farbe=('#16303e','#5a9ab4','#dcf6ff'),wimper=.0110,ecke=.012,spitzen=0,licht=1.3,iz=0,pupille=.38),braue=dict(P=((.036,.490),(.100,.512),(.180,.512),(.268,.478)),d=.046,farbe='#f4eff0',zacken=6),tief=.55,hoehle=.35,
 mund=dict(P=((-.056,.149),(-.03,.1515),(0,.1500),(.03,.1515),(.056,.149)),d=.0060,lippe=.4),
 vorher=[BARTW('#cfc8d0'),FI.flaechen([[(-.050,.262),(-.046,.292),(-.020,.316),(0,.322),(.020,.316),(.046,.292),(.050,.262),(.026,.246),(0,.240),(-.026,.246)]],'#d84c40',.55,False,None,.010),FI.flaechen([[(.140,.345),(.190,.355),(.244,.336),(.244,.296),(.190,.282),(.145,.300)]],'#dc5a48',.50,True,None,.010)],
 nachher=[FI.linien([[(.236,.404),(.270,.392)],[(.238,.416),(.272,.418)],[(.084,.352),(.130,.342),(.184,.350)],[(.02,.585),(.09,.592),(.16,.580)]],.0032)])
KL_W=dict(aermel=('#fbf1dd','#c2a9a4','#6a546a'),weste=('#3a7a52','#1f4040','#101f2c'),hose=('#5b4650','#33263a','#191222'),stiefel=('#6a4430','#33202a','#170e16'),binde=('#fbf1dd','#c2a9a4','#6a546a'),saum=.36)
KL_F=dict(aermel=('#f0b52c','#b0642c','#4c2430'),weste=('#f0b52c','#b0642c','#4c2430'),hose=('#35507a','#1e2748','#0e1026'),stiefel=('#3f4a44','#20262c','#0e1118'),binde=('#e8e0d0','#a4949c','#584a60'),saum=.90)
KL_K=dict(aermel=('#2f3f74','#1a2046','#0c0e24'),weste=('#2f3f74','#1a2046','#0c0e24'),hose=('#efe6d6','#b0a0a8','#5e5068'),stiefel=('#3a2a2c','#1c1420','#0c0810'),binde=('#fbf3e2','#beaaa8','#665670'),saum=.86)
_src=inspect.getsource(NG.kleid).replace('Mara_','Wirtin_').replace('KL_MARA','KL_W').replace('def kleid','def _mieder').replace("'#c9853a','#6a3a35','#2c1828'","'#b8343c','#5e1c34','#280c1e'"); ausserhalb=NG.ausserhalb; exec(_src)
def halbschuerze(m,farben,winkel=50,hoch=.84):
    """weisse Schuerze vorn auf dem Rock: gleiche Form, ein Finger breit davor"""
    r=bpy.data.objects[m.name+'_Rock']; o=r.copy(); o.data=r.data.copy(); o.name=m.name+'_Schuerze'; bpy.context.scene.collection.objects.link(o); [o.modifiers.remove(x) for x in list(o.modifiers)]; z=[v.co.z for v in o.data.vertices]; z1,z0=min(z),max(z); bm=bmesh.new(); bm.from_mesh(o.data); bm.normal_update()
    bmesh.ops.delete(bm,geom=[v for v in bm.verts if abs(math.degrees(math.atan2(v.co.x,-(v.co.y+.01))))>winkel-6*((z0-v.co.z)/(z0-z1)) or (z0-v.co.z)/(z0-z1)>hoch],context='VERTS'); bm.normal_update()
    for v in bm.verts: d=Vector((v.co.x,v.co.y+.01,0)).normalized(); v.co+=d*.016
    bm.to_mesh(o.data); bm.free(); o.data.materials.clear(); o.data.materials.append(cloth_mat(m.name+'_SchuerzeM',*farben,sc=1.2,rim=.45,lid=.60,amt=.35,dirt=farben[1])); md=o.modifiers.new('Rig','ARMATURE'); md.object=m.rig; o.parent=m.rig; thick(o,.006); outline(o,.0022); m.alles.append(o); return o
def wirtin():
  with Beiseite():
    Mensch.vorher=_mieder; m=_eigen(Mensch('Wirtin',WIRTIN,KL_W,dict(gender=0.,weight=.58,muscle=.34,height=NG.HOEHE,cupsize=.55,firmness=.6),{'hands/*-hand-scale-incr':.05})); Mensch.vorher=None
    weg_teile(m,'Binde','Wickel','Weste','Gurt'); rock(m,'Rock',('#7c3a4a','#431f38','#1f0e22'),1.095,.20,.13,9,.075,saumfarbe=('#e0b050',.92,.965)); halbschuerze(m,('#f6ecd8','#b8a2a4','#665470')); kopftuch(m,('#2f8f96','#1c4662','#0f1e38')); schal(m,('#e0b04c','#96602f','#40241f'),1.598,(.104,.104),.020,2,4); m.mass=.97; return m
def fischer():
  with Beiseite():
    m=_eigen(Mensch('Fischer',FISCHER,KL_F,dict(weight=.36,muscle=.34,height=.70))); weg_teile(m,'Wickel'); rock(m,'Jackensaum',KL_F['weste'],1.12,.80,.060,6,.035); suedwester(m); schal(m,('#d8473c','#6e2034','#300e20'),1.615,(.130,.124),.034,2,6); knoepfe(m,('#3a2a30','#1c141c','#0c080e'),5,1.06,1.40,.0125,'Fischer_Weste'); m.mass=.98; return m
def knoepfe(m,farben,n,z0,z1,r,auf,x=(0.,)):
    B=[baum(bpy.data.objects[auf]),baum(m.aer)]; mt=toon(m.name+'KnopfM',*farben,rim=.9,spec=.35,brush=.10,line_id=.77); O=[]
    for x_ in x:
        for k in range(n): z=z0+(z1-z0)*k/max(1,n-1); xx=x_*(1+.25*(z-z0)/(z1-z0)); y=vorn_auf(B,xx,z,.002); O.append(bewegt(dreh('K',[(.001,.007),(r*.55,.0065),(r,.002),(r*.9,-.004)],mt,14),T_(xx,y,z)@Matrix.Rotation(rad(90),4,'X')))
    [store_rest(o) for o in O if 'rest' not in o.data.attributes]; o=join(O,m.name+'_Knoepfe'); m.sk.bind(o,5,('spine_01','spine_02','spine_03','pelvis')); outline(o,.0010); m.alles.append(o); return o
def rock_mantel(m):
    W=KL_K['weste']; sk=m.sk; D=sk.dom
    we=shell(sk,'Kapitaen_Mantel',lambda i,c: D[i] in RUMPF and 1.04<c.z<1.60 and abs(c.x)<.20 and not(c.y<-.02 and abs(c.x)<.006+.085*sst(c.z,1.36,1.57)),lambda c:.040,7,.006,5.); we.data.materials.append(cloth_mat('Kapitaen_MantelM',*W,sc=.9,rim=.55,lid=.56,amt=.28,dirt=W[1])); thick(we,.010); store_rest(we); outline(we,.0024)
def bauchkoerper(macro,ziele):
    src=_mb(macro,ziele); TargetService.bake_targets(src)
    for v in src.data.vertices:         # runder Bauch
        x,y,z=v.co; k=math.exp(-((z-1.11)/.145)**2)*math.exp(-(x/.19)**2)
        if y<.05 and abs(x)<.30: v.co.y-=.165*k; v.co.x*=1+.30*k
    src.data.update(); return src
def kapitaen():
  with Beiseite():
    DF.make_body=bauchkoerper; Mensch.vorher=rock_mantel
    try: m=_eigen(Mensch('Kapitaen',KAPITAEN,KL_K,dict(weight=.95,muscle=.42,height=.64),{'hands/*-hand-scale-incr':.35}))
    finally: DF.make_body=_mb; Mensch.vorher=None
    weg_teile(m,'Wickel','Weste'); G=('#eab84e','#96602f','#40241f'); rock(m,'Schoss',KL_K['weste'],1.10,.50,.085,7,.05,offen=7,knie=.35,saumfarbe=(G[0],.925,.98)); knoepfe(m,G,5,1.08,1.36,.0155,'Kapitaen_Mantel',(-.060,.060)); schal(m,('#fbf6ea','#bcaeb8','#665a78'),1.585,(.108,.106),.026,2,9); zweispitz(m)
    go=bpy.data.materials['KapitaenKnopfM']; O=[]; BA=[baum(bpy.data.objects['Kapitaen_Mantel']),baum(m.aer)]        # Schulterstuecke mit Fransen
    for s in(1,-1):
        h=[b.ray_cast(Vector((s*.185,-.005,1.9)),Vector((0,0,-1))) for b in BA]; z=max([q[0].z for q in h if q[0]] or [1.5]); O.append(bewegt(dreh('E',[(.001,.018),(.040,.016),(.058,.006),(.060,-.004),(.001,-.006)],go,22),T_(s*.188,-.005,z+.006)@Matrix.Rotation(rad(s*20),4,'Y')@Matrix.Diagonal((1,.86,1,1)))); O+=[rohr([(s*.188+math.cos(a)*.057,-.005+math.sin(a)*.049,z+.004-s*math.cos(a)*.019),(s*.188+math.cos(a)*.064,-.005+math.sin(a)*.055,z-.036-s*math.cos(a)*.022)],[.0042,.0034],go,5) for a in np.linspace(0,2*math.pi,21)[:-1]]
    [store_rest(o) for o in O if 'rest' not in o.data.attributes]; o=join(O,'Kapitaen_Epauletten'); m.sk.bind(o,5,('clavicle_l','clavicle_r','spine_03')); outline(o,.0012); m.alles.append(o); m.mass=1.0; return m
def kelle():
    """Schoepfkelle aus Holz und Eisen; Griffmitte im Ursprung, Stiel laeuft nach +z zur Schale"""
    h=stoff('holz'); e=stoff('stahl'); O=[rohr([(0,0,-.11),(0,0,-.02),(0,0,.08)],[.011,.0125,.010],h,10),rohr([(0,0,.07),(0,0,.20),(0,-.006,.27),(0,-.030,.305)],[.0055,.0050,.0050,.0060],e,8)]; s=dreh('S',[(.001,-.040),(.030,-.034),(.050,-.016),(.056,.006),(.053,.007),(.046,-.012),(.027,-.028),(.001,-.033)],e,24); O.append(bewegt(s,T_(0,-.075,.315)@Matrix.Rotation(rad(-90),4,'X'))); return fertig(O,'LKelle',.0022)
if __name__=='__main__':
    import time,cv2; t0=time.time(); sc=bpy.context.scene; W=sys.argv[1].split(','); F=dict(wirtin=wirtin,fischer=fischer,kapitaen=kapitaen)
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    setup((480,720),4,'#5a5480',.55); sun((52,0,-35),3.,'#ffd8a8'); sun((-60,0,-30),3.,'#9fb4f0',name='Kante'); R=[]
    def bild_(n,loc,ziel,li=50): kamera(V(*loc),V(*ziel),li); sc.render.film_transparent=False; sc.render.image_settings.file_format='PNG'; sc.render.filepath=f'/dev/shm/l_{n}.png'; bpy.ops.render.render(write_still=True); return cv2.imread(f'/dev/shm/l_{n}.png')
    for w in W:
        m=F[w](); print(w,time.time()-t0,flush=True); p=m.p; p.reset()
        for q,s_ in(('r',-1),('l',1)): p.ik('upperarm_'+q,'lowerarm_'+q,(s_*.38,-.14,.95),(0,1,.1)); p.curl(q,(18,24,16),(8,10,10))
        m.an(); m.stelle((0,0,0)); m.gesicht(o=.95,blick=(0,0)); a=bild_('a',(.25,-.95,1.80),(0,0,1.76),50); m.gesicht(o=.95,mundart=dict(offen=.05,zahn=.5,rund=.7),brauehoch=.8); R.append(np.hstack([a,bild_('b',(-.95,-.70,1.80),(0,0,1.72),45),bild_('c',(.9,-3.1,1.3),(0,0,.98),42),bild_('d',(-3.0,-.6,1.3),(0,0,.98),42)])); [setattr(o,'hide_render',True) for o in m.alles]
    cv2.imwrite(sys.argv[2],np.vstack(R)); print('FERTIG',time.time()-t0,flush=True); os._exit(0)
