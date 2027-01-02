"""Ort „Schwert“: Dorfplatz im Brustkorb eines toten Meeresriesen. Blick meist Richtung +y. Alles Stehende wird hier gebaut; build() gibt die beweglichen Teile zurueck"""
from w_welt import *; import frisur as FR; from n_zelt import knochen,kiste,sack,oellampe; import d_raum as DR, world as WO
def rad_(x): return math.radians(x)
def bodenS(x,y):
    r=math.hypot(x,y-3); a=sst(abs(x),4.6,11)*(.9+.9*noise.noise(Vector((x*.13,y*.13,5.)))); f=sst(r,45,130); pl=sst(math.hypot(x,y-1.),2.5,6.5)
    return max(-.02,a)*(1+1.3*f)+.030*pl*noise.noise(Vector((x*.9,y*.9,1.)))
def boden():
    def ach(lo,hi,D):
        X_=[lo]
        while X_[-1]<hi: x=X_[-1]; X_.append(x+.24+.11*max(0,max(D[0]-x,x-D[1])))
        return np.array(X_)
    ax,ay=ach(-150,150,(-5,5)),ach(-60,190,(-5,9)); nx,ny=len(ax),len(ay); V_=[(x,y,bodenS(x,y)) for y in ay for x in ax]; o=mesh_ob('SBoden',V_,[(j*nx+i,j*nx+i+1,(j+1)*nx+i+1,(j+1)*nx+i) for j in range(ny-1) for i in range(nx-1)]); store_rest(o)
    def fn(n):
        at=n.add('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']; ns=lambda sc,de=3.,di=0.: n.add('ShaderNodeTexNoise',i={'Vector':at,'Scale':sc,'Detail':de,'Distortion':di}).outputs[0]; c=n.mix(n.step(ns(.55,4.,.6),.47,.56,0,.60),hexc('#dcb582'),hexc('#c4946a')); c=n.mix(n.step(ns(1.7,5.,.8),.58,.64,0,.55),c,hexc('#efd2a0')); c=n.mix(n.step(ns(5.5,5.,.5),.62,.66,0,.45),c,hexc('#a87858')); c=n.mix(n.step(ns(70.,2.),.64,.70,0,.45),c,hexc('#f4dcb0')); c=n.mix(n.step(ns(38.,2.),.68,.72,0,.55),c,hexc('#8a5f50')); v=n.add('ShaderNodeTexVoronoi',i={'Vector':n.add('ShaderNodeVectorMath',operation='ADD',i={0:at,1:n.add('ShaderNodeTexNoise',i={'Vector':at,'Scale':1.3,'Detail':3.}).outputs[1]}).outputs[0],'Scale':.55},feature='DISTANCE_TO_EDGE').outputs[0]; return n.mix(n.math('MULTIPLY',n.step(v,.006,.016,1,0),n.step(ns(.9,2.),.46,.56,0,.75)),c,hexc('#7a5048'))
    o.data.materials.append(toon('SBodenM','#dcb582','#8a6078','#43304f',brush=.05,brush_scale=5,rim=.05,base_fn=fn,line_id=.2)); return o
def rippen():
    """Brustkorb: dicke Boegen mit Gelenkkopf oben und Rissen, Wirbelsaeule darueber"""
    kn=knochen(); O=[]; q=random.Random(12); H=7.6
    for i,y in enumerate(np.arange(-7.5,34,2.9)):
        s=1-.018*max(0,y-6); w=4.55*s*(1+.05*math.sin(i*1.9)); h=H*s
        for sd in(1,-1):
            cut=1. if (i*7+(sd>0)*3)%11 not in(4,) else .55; P=[];R=[]
            for k in range(22): t=k/21*cut; a=t*math.pi*.74; P.append((sd*(math.sin(a)**.82*w+.25),y+.50*math.sin(t*3.)+.1*sd,h*(.50+.50*math.cos(a*1.06))*1.02-.75*t**3+(.0))); R.append((.27*(1-.55*t)+.05)*(1+.10*math.sin(t*19+i))*(1+.55*math.exp(-(t/.05)**2)))
            O.append(rohr(P,R,kn,10,'Rippe',1.18))
        O.append(rohr([(0,y-1.25,h+.05),(0,y-.9,h+.12),(0,y-.35,h),(0,y+.35,h),(0,y+.9,h+.12),(0,y+1.25,h+.05)],[.40*s,.52*s,.36*s,.36*s,.52*s,.40*s],kn,12,'Wirbel')); O.append(rohr([(0,y,h+.2),(0,y+.35,h+1.0),(0,y+.9,h+1.9*s)],[.26*s,.17*s,.03],kn,8,'Dorn')); [O.append(rohr([(sd*.2,y,h+.05),(sd*.75,y+.15,h+.30),(sd*1.15,y+.35,h+.38)],[.17*s,.11*s,.03],kn,7,'Quer')) for sd in(1,-1)]
    return fertig(O,'SRippen',.016)
def ton_(o,w=.55):
    if 'ton' not in o.data.attributes: at=o.data.attributes.new('ton','FLOAT','POINT'); at.data.foreach_set('value',np.full(len(o.data.vertices),w,np.float32))
    if 'rest' not in o.data.attributes: store_rest(o)
    return o
def brot(x,y,z,a,art,mat,mk):
    """Brotlaib oder Stange mit Einschnitten"""
    if art=='laib': o=dreh('Brot',[(.001,0),(.10,.004),(.145,.03),(.150,.065),(.120,.105),(.065,.128),(.001,.134)],mat,26); K=[rohr([(-.09+.0*k,-.05+.05*k,.119),(0,-.055+.055*k,.134),(.09,-.05+.05*k,.119)],[.004,.013,.004],mk,6,'Schnitt') for k in range(3)]
    else: o=rohr([(-.30,0,.045),(-.26,0,.048),(0,0,.052),(.26,0,.048),(.30,0,.045)],[.020,.046,.054,.046,.020],mat,14,'Stange'); K=[rohr([(-.18+.11*k,-.035,.088),(-.15+.11*k,0,.104),(-.12+.11*k,.035,.088)],[.003,.011,.003],mk,6,'Schnitt') for k in range(4)]
    return [bewegt(ton_(w),T_(x,y,z)@Matrix.Rotation(rad(a),4,'Z')) for w in [o]+K]
def baeckerstand(x0,y0,dr=0.):
    """Karren des Baeckers: Brote, Glaeser mit roter Marmelade, gestreiftes Dach, Mehlsaecke. Frueher Hinweis auf die roten Haende"""
    ba=hm('nbalk'); h=hm('fass'); O=[]; B,T,H=1.9,.78,.84; M=T_(x0,y0,0)@Matrix.Rotation(rad(dr),4,'Z')
    for k in range(4): O.append(brett(B,T/4-.008,.03,h,lage(0,-T/2+T*(k+.5)/4,H,(1,0,0),(0,1,0))))
    for z in(.56,.68): O.append(brett(B,.10,.022,ba,lage(0,-T/2,z+.06,(1,0,0),(0,0,1)))); O.append(brett(B,.10,.022,ba,lage(0,T/2,z+.06,(1,0,0),(0,0,1))))
    for sx in(-1,1):
        for sy in(-1,1): O.append(rohr([(sx*(B/2-.05),sy*(T/2-.03),-.05),(sx*(B/2-.05),sy*(T/2-.03),2.08 if sy<0 else 2.34)],.032,ba,8,'Pfosten'))
    for sx in(-1,1):       # Raeder
        rd=[rohr([(sx*(B/2+.07),.34*math.cos(a),.34+.34*math.sin(a)) for a in np.linspace(0,2*math.pi,30)],.032,ba,8,'Rad')]+[rohr([(sx*(B/2+.07),0,.34),(sx*(B/2+.07),.33*math.cos(a),.34+.33*math.sin(a))],.016,ba,6,'Speiche') for a in np.arange(0,6.2,math.pi/4)]+[rohr([(sx*(B/2+.02),0,.34),(sx*(B/2+.13),0,.34)],.05,ba,10,'Nabe')]; O+=rd
    for k in range(3): O.append(brett(B-.1,.20,.02,h,lage(0,T/2-.10,1.16+.30*k*.9,(1,0,0),(0,1,0))))
    for o in O: ton_(o,.5)
    kr=toon('SKruste','#c9803c','#7a4230','#35182a',brush=.16,brush_scale=14,rim=.5,line_id=.58); ks=toon('SKrume','#f0c98a','#a8704a','#5a3438',rim=.3,line_id=.60); OB=[]; q=random.Random(3)
    for k in range(5): OB+=brot(-.72+.34*k,-.18+.05*(k%2),H+.015,q.uniform(-20,20),'laib',kr,ks)
    for k in range(4): OB+=brot(-.55+.08*k,.16-.10*k*.4,H+.015+.0*k,q.uniform(-9,9),'stange',kr,ks)
    for k in range(5): OB+=brot(-.70+.36*k,T/2-.10,1.17+.02,q.uniform(-20,20),'laib',kr,ks)
    for k in range(3): OB+=brot(-.5+.55*k,T/2-.10,1.44+.02,q.uniform(-9,9),'stange',kr,ks)
    ma=toon('SMarmelade','#b3122a','#64081e','#2c0414',rim=.9,spec=.55,brush=.06,line_id=.62); de=toon('SDeckel','#efe0c4','#a58a88','#5a4862',rim=.4,line_id=.64); GL=[]
    for k,(x,y,z) in enumerate([(.30+.155*i,-.24+.02*(i%2),H+.015) for i in range(4)]+[(.38+.155*i,-.08,H+.015) for i in range(3)]+[(.05+.16*i,T/2-.10,1.71+.02) for i in range(5)]): GL+=[bewegt(ton_(dreh('Glas',[(.001,0),(.052,.002),(.060,.02),(.060,.110),(.046,.130)],ma,18)),T_(x,y,z)),bewegt(ton_(dreh('Haube',[(.064,.118),(.066,.128),(.050,.146),(.001,.152)],de,16)),T_(x,y,z))]
    st_=fertig(O,'SStand',.004); br=fertig(OB,'SBrote',.003); gl=fertig(GL,'SGlaeser',.0025); R_=[st_,br,gl]
    # gestreiftes Dach
    def fs(n): at=n.add('ShaderNodeAttribute',attribute_name='uv').outputs['Vector']; x=n.add('ShaderNodeSeparateXYZ',i={0:at}).outputs[0]; f=n.math('FRACT',n.math('MULTIPLY',x,5.5)); return n.mix(n.step(f,.49,.51,0,1),hexc('#f0e4cc'),hexc('#c23a3a'))
    sm_=toon('SStreif','#f0e4cc','#8a6a80','#40305a',brush=.10,brush_scale=2.,rim=.2,base_fn=fs,line_id=.47)
    def dach(u,v,t): u=np.asarray(u);v=np.asarray(v); y=-T/2-.42+(T+.56)*v; z=1.98+.40*v-.05*np.sin(np.pi*v)+.030*np.sin(5.5*2*np.pi*u)*np.exp(-v*9)+.012*np.sin(t*2.1+u*7)*(1-v); z=np.where(v<.10,z-.16*(1-v/.10),z); y=np.where(v<.10,y+.05*(1-v/.10),y); return np.stack([-B/2-.12+(B+.24)*u,y,z],1)
    da=Tuch('SDach',sm_,dach,66,26,3); R_.append(da.o); da.setze(0); outline(da.o,.004)
    for o in R_: o.matrix_world=M
    return dict(stand=R_,dach=da,M=M)
def sackzeichen(o,c,a,b,h_,bild='dunkel',Bz=.50,zz=.0):
    """aufgedrucktes Zeichen auf dem Bauch eines Mehlsacks (Blick von -y)"""
    bt=BVHTree.FromPolygons([v.co.copy() for v in o.data.vertices],[p.vertices[:] for p in o.data.polygons]); im=bpy.data.images.load(f'{WD}/wz/{bild}.png',check_existing=True); H=Bz*im.size[1]/im.size[0]; nu,nv=26,14; V_=[];U=[]
    for j in range(nv+1):
        for i in range(nu+1):
            u,v=i/nu,j/nv; x=c[0]+(u-.5)*Bz; z=c[2]+zz+(v-.5)*H; h=bt.ray_cast(Vector((x,c[1]-2,z)),Vector((0,1,0))); V_.append((x,(h[0].y if h[0] else c[1]-b)-.007,z)); U.append((u,v,0))
    p=mesh_ob('SSackZeichen',V_,[(j*(nu+1)+i,j*(nu+1)+i+1,(j+1)*(nu+1)+i+1,(j+1)*(nu+1)+i) for j in range(nv) for i in range(nu)]); m=mat_new('SSackZM'); n=NT(m.node_tree); at=n.add('ShaderNodeAttribute',attribute_name='uv').outputs['Vector']; t=n.add('ShaderNodeTexImage',image=im,extension='CLIP',interpolation='Cubic'); n.l.new(at,t.inputs[0]); dif=n.add('ShaderNodeBsdfDiffuse',i={'Color':(1,1,1,1)}); s2=n.add('ShaderNodeShaderToRGB',i={0:dif.outputs[0]}); bw=n.add('ShaderNodeRGBToBW',i={0:s2.outputs[0]}).outputs[0]; e=n.add('ShaderNodeEmission',i={'Color':t.outputs[0]}); n.l.new(n.step(bw,.02,.30,.55,1.),e.inputs[1]); tr=n.add('ShaderNodeBsdfTransparent'); mx=n.add('ShaderNodeMixShader',i={0:n.math('MULTIPLY',t.outputs[1],.92),1:tr.outputs[0],2:e.outputs[0]}); n.add('ShaderNodeOutputMaterial',i={0:mx.outputs[0]}); m.surface_render_method='DITHERED'; av=n.add('ShaderNodeOutputAOV'); av.aov_name='ID'; av.inputs[1].default_value=.30
    p.data.materials.append(m); at=p.data.attributes.new('uv','FLOAT_VECTOR','POINT'); at.data.foreach_set('vector',np.array(U,np.float32).ravel()); p.visible_shadow=False; return p
def mehlsack(x,y,z,g,dr=0.,zeichen=None):
    """stehender Mehlsack, oben zugebunden, mit Falten; z = Boden"""
    PR=[(.02,.0),(.17,.0),(.215,.03),(.235,.12),(.238,.24),(.225,.36),(.185,.46),(.105,.53),(.050,.565),(.058,.60),(.095,.655),(.080,.662),(.030,.61)]; n=48; V_=[]; r_=random.Random(int(x*100)); p0=r_.uniform(0,6)
    for j,(r,h) in enumerate(PR):
        for i in range(n): a=2*math.pi*i/n; f=1+.030*math.sin(5*a+p0+h*3)*sst(h,.1,.3)+.10*math.sin(11*a+p0)*math.exp(-((h-.55)/.10)**2)+.07*noise.noise(Vector((math.cos(a)*1.6+x,math.sin(a)*1.6+y,h*3))); V_.append((r*f*math.cos(a)*1.04,r*f*math.sin(a)*.86,h+.010*math.sin(3*a+p0)*(h>.05)))
    o=mesh_ob('SMehlsack',V_,[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(PR)-1) for i in range(n)]); md=o.modifiers.new('s','SUBSURF'); md.levels=md.render_levels=1; anwenden(o); m=bpy.data.materials.get('SMehlM') or cloth_mat('SMehlM','#dcc8a4','#94787a','#4c3c56',sc=1.2,rim=.4,lid=.55,amt=.55,dirt='#fffaf0'); o.data.materials.append(m); store_rest(o); M=T_(x,y,z)@Matrix.Rotation(rad(dr),4,'Z')@Matrix.Scale(g,4); E=[rohr([(.056*math.cos(t)*1.04,.056*math.sin(t)*.9,.572+.004*math.sin(2*t)) for t in np.linspace(0,6.3,16)],.011,stoff('seil'),6,'Band')]; store_rest(E[0])
    if zeichen: E.append(sackzeichen(o,(0,0,.24),0,.2,0,**zeichen))
    outline(o,.003)
    for q in [o]+E: q.matrix_world=M
    return o
class Wimpel:
    """Leinen mit bunten Wimpeln zwischen den Rippen, wehen im Wind"""
    def __init__(s,L):
        s.P=[]; V_=[];F_=[];C=[]; se=[]; q=random.Random(4)
        for (a,b,d,n) in L:
            a,b=Vector(a),Vector(b); f=lambda u,a=a,b=b,d=d: a.lerp(b,u)-V(0,0,d*4*u*(1-u)); se.append(ton_(rohr([tuple(f(u)) for u in np.linspace(0,1,24)],.012,stoff('seil'),5,'Leine')))
            for i in range(n):
                u=(i+.5)/n; w=.40/n*n*.5; du=.17/(b-a).length; k=len(V_)//3; s.P.append((f(u-du),f(u+du),f(u)-V(0,0,q.uniform(.40,.50)),q.uniform(0,6))); V_+=[(0,0,0)]*3; F_.append((3*k,3*k+1,3*k+2)); C+=[q.choice((0,1,2,3))]
        cols=[('#c8403a','#6a2036','#2f1028'),('#e0a53c','#8a5536','#3a2030'),('#2f7f86','#1f4058','#12203a'),('#efe2c6','#a08a90','#544866')]; s.o=mesh_ob('SWimpel',V_,F_); [s.o.data.materials.append(toon(f'SWimpel{i}',*c,rim=.2,brush=.1,line_id=.46+.01*i)) for i,c in enumerate(cols)]; s.o.data.polygons.foreach_set('material_index',np.array(C,np.int32)); m=s.o.modifiers.new('d','SOLIDIFY'); m.thickness=.01; s.setze(0); store_rest(s.o); outline(s.o,.004); s.s=fertig(se,'SLeinen',.002)
    def setze(s,t):
        V_=[]
        for a,b,c,p in s.P: w=.16*math.sin(t*2.7+p)+.07*math.sin(t*5.1+2*p); V_+=[tuple(a),tuple(b),(c.x+.05*math.sin(t*3.3+p),c.y+w,c.z+.06*abs(w))]
        netz(s.o,np.array(V_,np.float32))
def huette(x,y,dr,farbe,k):
    """Huette aus Schiffsbrettern zwischen zwei Rippen, mit Tuer, Fenster und Vordach"""
    ba=hm('nbalk'); h=hm('nacht'); O=[]; q=random.Random(k); B,Hh,T=2.5,2.35,1.6; M=T_(x,y,bodenS(x,y)-.05)@Matrix.Rotation(rad(dr),4,'Z')
    for i in range(9):
        xb=-B/2+B*(i+.5)/9
        if abs(xb-.55)<.30: O.append(brett(.55,B/9-.01,.05,h,lage(xb,-T/2,Hh-.28,(0,0,1),(1,0,0)))); continue
        if abs(xb+.55)<.20: O.append(brett(.95,B/9-.01,.05,h,lage(xb,-T/2,.47,(0,0,1),(1,0,0)))); O.append(brett(.75,B/9-.01,.05,h,lage(xb,-T/2,Hh-.38,(0,0,1),(1,0,0)))); continue
        O.append(brett(Hh+q.uniform(-.06,.1),B/9-.01,.05,h,lage(xb,-T/2+q.uniform(-.01,.01),Hh/2,(0,0,1),(1,0,0))))
    for sx in(-1,1):
        for i in range(6): O.append(brett(Hh,T/6-.01,.05,h,lage(sx*B/2,-T/2+T*(i+.5)/6,Hh/2,(0,0,1),(0,1,0))))
        O.append(rohr([(sx*(B/2+.02),-T/2-.02,-.2),(sx*(B/2+.02),-T/2-.02,Hh+.15)],.06,ba,8,'Eck'))
    for i in range(7): O.append(brett(B+.5,.34,.045,h,lage(0,-T/2-.45+.32*i,Hh+.05+.10*i,(1,0,q.uniform(-.02,.02)),(0,1,.32))))
    for xb,zz,b in((.55,1.90,.72),(-.55,1.50,.55),(-.55,.98,.55)): O.append(brett(b,.09,.06,ba,lage(xb,-T/2-.03,zz,(1,0,0),(0,0,1))))
    du=flat(f'SDunkel{k}','#1a1020',.25); tu=mesh_ob('SLoch',[(.20,-T/2+.06,0),(.90,-T/2+.06,0),(.90,-T/2+.06,1.95),(.20,-T/2+.06,1.95),(-.85,-T/2+.06,.9),(-.25,-T/2+.06,.9),(-.25,-T/2+.06,1.6),(-.85,-T/2+.06,1.6)],[(0,1,2,3),(4,5,6,7)]); tu.data.materials.append(du); store_rest(tu)
    for o in O: ton_(o,.35+.4*q.random())
    a=bund(O,'SHuette',.006); a.matrix_world=M@a.matrix_world; tu.matrix_world=M
    vm=toon(f'SVorhang{k}',*farbe,brush=.14,brush_scale=3,rim=.25,line_id=.48)
    def vf(u,v,t): u=np.asarray(u);v=np.asarray(v); return np.stack([.20+.70*u*(1-.30*(1-v)),-T/2-.02+.03*np.sin(u*22)+.05*np.sin(t*1.6+u*3)*(1-v),.55+1.38*v],1)
    vo=Tuch('SVorhang',vm,vf,26,16,k); vo.o.matrix_world=M; vo.setze(0); return dict(t=vo)
KLEID=(('#b8663c','#5e3040','#2a1628'),('#3f7f8a','#254663','#141f3e'),('#cfa24a','#7a4c3c','#35203a'),('#8a4a5e','#47284a','#1f1430'),('#6f8a58','#36485a','#182038'))
def korb(art):
    """geflochtener Korb mit Brot, Muscheln oder Stoff darin"""
    st=toon('SKorb','#c99a5a','#7a4e3e','#35213a',brush=.30,brush_scale=34,rim=.4,line_id=.57); O=[dreh('Korb',[(.01,0),(.105,0),(.120,.01),(.148,.13),(.160,.165),(.150,.168),(.135,.14)],st,26)]
    O+=[rohr([(math.cos(a)*(.121+.029*z/.13),math.sin(a)*(.121+.029*z/.13),z+.004*(-1)**i) for i,a in enumerate(np.linspace(0,2*math.pi,29))],.0085,st,5,'Ring') for z in(.03,.065,.10,.135,.165)]
    if art==0: O+=[ton_(q) for q in brot(-.03,.02,.10,20,'laib',bpy.data.materials.get('SKruste') or toon('SKruste','#c9803c','#7a4230','#35182a',brush=.16,brush_scale=14,rim=.5,line_id=.58),bpy.data.materials.get('SKrume') or toon('SKrume','#f0c98a','#a8704a','#5a3438',rim=.3,line_id=.60))]
    elif art==1:
        m=toon('SApfel','#c83a32','#6a1830','#300c20',rim=.8,spec=.3,brush=.06,line_id=.61); q=random.Random(2); O+=[bewegt(dreh('Apfel',[(.001,.0),(.028,.006),(.038,.032),(.028,.060),(.004,.056)],m,12),T_(.065*math.cos(i*1.26)*(i<5),.065*math.sin(i*1.26)*(i<5),.11+.035*(i>=5))) for i in range(6)]
    else: O.append(dreh('Tuchbausch',[(.14,.13),(.12,.175),(.07,.20),(.001,.205)],toon(f'SKorbTuch{art}',*(('#efe2c8','#a8949c','#57486a') if art==2 else ('#c8503a','#6a2438','#2f1028')),brush=.25,brush_scale=10,rim=.3,line_id=.59),20))
    for o in O: ton_(o)
    return O
def dorfleute():
    """fuenf Dorfleute mit offenen Gesichtern: Frisuren, Kopftuch, Kapuze; jeder haelt einen Korb (Markttag)"""
    L_=[]; HA=[FI.HELL,FI.BRAUN,FI.MITTE,FI.LIGHT,FI.DUNKEL]; AU=[('#1f3a2a','#4f9a62','#c8f0b8'),('#3a2010','#9a6228','#f0c878'),('#14304a','#3a86b8','#c0e8ff'),('#2a1a10','#6a4424','#d8a868'),('#3a2848','#8a6ab0','#e0ccf0')]; ST=[('dutt',('#9a5a34','#53302c','#25141c','#d8a070')),None,('kurz',('#4a3a3c','#281f2c','#120e18','#8a7078')),('mara',('#3a2c34','#201826','#0e0a14','#7a6470')),('zoepfe',('#3a2a2c','#1e1520','#0c0810','#7a5a50'))]
    for k in range(5):
        frau=k in(0,3); sp=dict(haut=HA[k],auge=dict(farbe=AU[k],hu=.060 if frau else .048,hl=.026 if frau else .021,iris=(.037,.046),licht=1.2,wimper=.014 if frau else .011),braue=dict(P=((.045,.478),(.105,.502),(.175,.506),(.250,.480)),d=.013 if frau else .020,zacken=0 if frau else 2),hoehle=.15,nase=.6); ob,S,m,_=leutekopf(f'SLeut{k}',sp,dict(w=FI.kin(.90,.94) if frau else FI.kin(1.04,1.02)),dict(a=dict(hoch=0.,brauehoch=.45,blick=(0,.004),mundart=dict(offen=.006,zahn=.2,rund=.8)))); O,um=umhang(f'SUmhang{k}',KLEID[k],k+1); KO_=[anwenden(ob)]; hh_=None; z=1.42+.07-.02; MK_=T_(0,.0,z-KO.NULL[2]+.035)
        if ST[k]: h,_a=FR.baue_haare(S,ST[k][0],ST[k][1],k+3,name=f'SLeutHaar{k}'); hh_=h; h.data.materials[0].name=f'SHaar{k}'; h.data.materials[0].name=f'SHaar{k}'
        else: KO_.append(anwenden(kapuze(S,um,'Kapuze')))
        [bewegt(q,MK_) for q in KO_+([hh_] if hh_ else [])]; sc=toon(f'SHals{k}',*KLEID[(k+2)%5],brush=.2,brush_scale=11,rim=.3,line_id=.52); O.append(rohr([(math.cos(a)*.125,math.sin(a)*.118-.005,1.475+.012*math.sin(3*a+k)) for a in np.linspace(0,2*math.pi,24)],.042,sc,9,'Halstuch')); hm_=toon(f'SLeutHand{k}',*HA[k],t1=.30,rim=.3,line_id=.16); O.append(rohr([(0,0,1.44),(0,-.004,1.60)],[.062,.056],hm_,12,'Hals')); B=[bewegt(q,T_(0,-.34,.955)) for q in korb((0,1,2,3,0)[k])]; A=[]
        for s_ in(1,-1): A+=hand(hm_,s_,(s_*.160,-.34,1.118),(-s_,0,0)); A.append(rohr([(s_*.165,.0,1.335),(s_*.255,-.02,1.23),(s_*.288,-.10,1.12),(s_*.262,-.23,1.075),(s_*.228,-.315,1.066)],[.055,.078,.072,.066,.072],um,14,'Aermel'))
        o=fertig([anwenden(q) for q in O]+A+B,f'SLeute{k}',.005); kp=fertig(KO_,f'SLeuteKopf{k}',.0035); L_.append((o,kp))
        if hh_: hh_.parent=kp; outline(hh_,.0015,vg='strich'); hh_.name=f'SLeuteHaar{k}'
    return L_
def menge(n=17):
    """Dorfleute im Halbkreis dahinter"""
    L_=dorfleute(); q=random.Random(21); P=[]; A=[(-4.0,2.5),(-3.35,3.3),(-2.75,2.75),(-2.35,3.75),(-1.75,3.25),(-1.15,3.95),(-.62,3.35),(-.05,4.05),(.55,3.45),(1.05,4.25),(1.62,3.75),(3.95,2.9),(4.3,3.7),(-3.9,1.3),(-4.3,.2),(-1.55,4.75),(.3,5.0)]
    for i,(x,y) in enumerate(A[:n]):
        a,b=L_[i%5]; a=a if i<5 else kopie(a); b0=b; b=b if i<5 else kopie(b); [setattr(kopie(c),'parent',b) for c in (b0.children if i>=5 else ())]; P.append(((a,b),V(x,y,bodenS(x,y)),math.degrees(math.atan2(x-0,y-.4)*-1)+q.uniform(-10,10),q.uniform(.93,1.05),q.uniform(0,6.28),i%5))
    return L_,P
def menge_setzen(P,T,ruck=0.,zeig=None):
    """Stehen, atmen, wiegen; ruck: 0..1 Schreck (weicht zurueck). T Filmzeit in s"""
    for i,((a,b),p,yw,g,ph,k) in enumerate(P):
        r=ruck*(.8+.3*math.sin(ph*3)); d=V(math.sin(rad(-yw)),math.cos(rad(yw)),0); M=T_(*(p+d*.26*r))@Matrix.Rotation(rad(yw+1.8*math.sin(T*.55+ph)),4,'Z')@Matrix.Scale(g,4)@T_(0,0,.1)@Matrix.Rotation(rad(.9*math.sin(T*1.1+ph)),4,'Y')@Matrix.Rotation(rad(-5*r),4,'X')@T_(0,0,-.1); a.matrix_world=M
        b.matrix_world=M@T_(0,0,1.44)@Matrix.Rotation(rad(9*math.sin(.43*T+ph*3)*(1-r)),4,'Z')@Matrix.Rotation(rad(4+2*math.sin(.7*T+ph)-9*r),4,'X')@T_(0,0,-1.44)
def bauen():
    s={}; s['boden']=boden(); s['rippen']=rippen(); BR=brunnen(); MB=T_(2.55,4.6,0)@Matrix.Rotation(rad(-20),4,'Z')@Matrix.Scale(.86,4)
    for o in BR: o.matrix_world=MB@o.matrix_world
    s['stand']=baeckerstand(2.75,1.75,-32); mehlsack(1.72,2.42,0,1.1,30); mehlsack(1.32,2.34,0,1.0,-20); mehlsack(1.50,1.92,0,1.25,6,dict(bild='dunkel',Bz=.38))
    f=DR.fass(-2.75,1.55); DR.fass_zeichen(f,-2.75,1.55,az=-78,bild='hell',B=.46) ; DR.fass(-3.15,2.05,.27,.76)
    k=kiste(-3.45,1.35); k.location=(-.0,0,0)
    s['huetten']=[huette(-4.55,6.1,38,('#7c3a4a','#3f2036','#1e1024'),1),huette(4.55,7.1,-34,('#2f6f7a','#1f3a54','#121f3a'),2),huette(-4.5,10.4,48,('#a87a34','#5e3c36','#2a1a2c'),3),huette(4.4,11.6,-44,('#7c3a4a','#3f2036','#1e1024'),4)]
    s['wimpel']=Wimpel([((-4.2,2.6,5.0),(4.2,3.2,5.2),.55,11),((-4.3,7.6,3.5),(4.2,8.6,3.7),.7,12),((4.5,-1.2,4.6),(-4.5,-.6,4.8),.5,12)])
    B_,Hh=2.7,1.52; m=zeichentuch('SBanner','#e4d6ba','#86789a','#3a3360','dunkel',(.14,.20,.86,.84),.95); x0,y0,z0=0.,5.7,3.25
    def fn(u,v,t): u=np.asarray(u);v=np.asarray(v); w=.10*np.sin(3.5*u-t*2.2+1.2*v)*(1.05-v)+.04*np.sin(8*u-t*4.3+2*v); return np.stack([x0-B_/2+u*B_,y0+w,z0+v*Hh-.10*np.sin(np.pi*u)],1)
    s['banner']=Tuch('SBanner',m,fn,36,22,9,.10,1.); O=[ton_(rohr([(sx*B_/2,y0,z0+Hh),(sx*2.9,y0+.05,z0+Hh+.75),(sx*4.1,y0+.1,z0+Hh+1.05)],.016,stoff('seil'),6)) for sx in(-1,1)]+[ton_(rohr([(-B_/2-.08,y0,z0+Hh+.01),(B_/2+.08,y0,z0+Hh+.01)],.035,hm('nbalk'),8))]; fertig(O,'SBannerSeil',.003)
    st=toon('SStein','#8f8288','#4a4460','#221f3c',brush=.3,rim=.3,line_id=.25); rocks(st,60,5,7,55,.10,.9,keep=lambda x,y: abs(x)>5.2 or y<-7 or y>30)
    s['leib'],s['leute']=menge(); menge_setzen(s['leute'],0.); return s
if __name__=='__main__':
    import cv2,time; t0=time.time(); sc=bpy.context.scene
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    setup((540,960),2,'#7a6a78',.55); S=bauen(); print('GEBAUT',time.time()-t0,flush=True); so=sun((58,0,38),3.4,'#ffdcae'); ka=sun((-62,0,-20),2.4,'#9fb4dc',name='Kante'); ka.data.use_shadow=False; bpy.data.objects['SBoden'].visible_shadow=False; sc.eevee.shadow_step_count=2; sc.eevee.shadow_pool_size='256'; R=[]
    for n,(loc,ziel,li) in enumerate([((.15,-4.6,1.25),(0,1.2,1.35),26),((1.5,-1.6,1.3),(1.9,1.8,1.0),30),((-.4,-2.6,1.2),(-1.6,2.,1.25),28)]):
        kamera(V(*loc),V(*ziel),li); sc.render.film_transparent=False; sc.render.image_settings.file_format='PNG'; sc.render.filepath=f'/dev/shm/o{n}.png'; bpy.ops.render.render(write_still=True); R.append(cv2.imread(f'/dev/shm/o{n}.png')); print('BILD',n,time.time()-t0,flush=True)
    cv2.imwrite(sys.argv[1],np.hstack(R)); print('FERTIG',time.time()-t0); os._exit(0)
