"""Film „Die Tuer“: Kajuete im gestrandeten Schiff. Tuerwand bei y=-2.6, Blick dorthin: links = +x. Alles aus einzelnen Brettern"""
from m_welt import *
TY=-2.60; RX,LX,HZ,DECK=-1.55,1.75,1.70,2.28
HOLZ=dict(wand=('#8a6750','#4d3a4e','#2a2038'),tuer=('#a07a5a','#5c4556','#32253e'),boden=('#70584e','#40334a','#231b32'),balken=('#694a3e','#37283a','#1e1628'),fass=('#a87646','#5b3a42','#2f1f30'))
def brettholz(name,c):
    """Maserung laeuft immer der Laenge nach (rest.x), jedes Brett hat seinen eigenen Ton"""
    def fn(n):
        at=n.add('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']; ton=n.add('ShaderNodeAttribute',attribute_name='ton').outputs['Fac']
        mp=n.add('ShaderNodeMapping',i={'Vector':at,'Scale':(1.1,15,15)}).outputs[0]; g=n.add('ShaderNodeTexNoise',i={'Vector':mp,'Scale':1.6,'Detail':4.,'Distortion':.7}).outputs[0]; mp2=n.add('ShaderNodeMapping',i={'Vector':at,'Scale':(2.2,48,48)}).outputs[0]; g2=n.add('ShaderNodeTexNoise',i={'Vector':mp2,'Scale':1.,'Detail':2.}).outputs[0]
        a=n.mix(ton,n.mix(.42,hexc(c[0]),hexc(c[1])),hexc(c[0])); a=n.mix(n.step(g,.50,.545,0,.42),a,hexc(c[1])); a=n.mix(n.step(g2,.60,.63,0,.38),a,hexc(c[1])); s=n.add('ShaderNodeTexNoise',i={'Vector':at,'Scale':5.,'Detail':5.}).outputs[0]; return n.mix(n.step(s,.66,.72,0,.16),a,hexc('#b9aca6'))    # Salz auf dem Holz
    return toon(name,*c,brush=.10,brush_scale=4,rim=.35,base_fn=fn,line_id=.30)
_H={}
def hm(k):
    if k not in _H: _H[k]=brettholz('DHolz_'+k,HOLZ[k])
    return _H[k]
_br=[0]
def brett(L,B,D,mat,M,zack=(0,0),n=7,m=8,krumm=.006,seed=None):
    """Brett mit leicht krummen Kanten; Laenge in x, Breite y, Dicke z, Mitte bei 0; zack = gesplitterte Enden in Metern"""
    _br[0]+=1; sd=seed if seed is not None else _br[0]; q=random.Random(sd*7+1); V_=[];RE=[];F=[]; f=min(D,B)*.16; W=2*(m+1); off=Vector((q.uniform(0,40),q.uniform(0,9),q.uniform(0,9))); ton=q.random()
    za=[[abs(noise.noise(Vector((j*.83+sd*3.1,e*7.,0))))*1.5+.45*q.random() if zack[e] else 0 for j in range(m+1)] for e in(0,1)]
    for i in range(n+1):
        u=i/n
        for s_ in(1,-1):
            for jj in range(m+1):
                j=jj if s_>0 else m-jj; v=-B/2+B*j/m; rand=(j in(0,m)); z=s_*(D/2-(f if rand else 0)); y=v+krumm*noise.noise(Vector((u*L*2.3+sd*1.7,(0 if v<0 else 5)+sd,0)))*(abs(v)/(B/2)); x=-L/2+L*u; x+=(za[0][j]*zack[0] if i==0 else 0)-(za[1][j]*zack[1] if i==n else 0); z+=krumm*.5*noise.noise(Vector((u*L*1.6,v*6,sd*2.)))
                V_.append((x,y,z)); RE.append((x+off.x,y+off.y,z+off.z))
    for i in range(n):
        for k in range(W): F.append((i*W+k,i*W+(k+1)%W,(i+1)*W+(k+1)%W,(i+1)*W+k))
    for i,e in((0,1),(n,0)):
        for j in range(m): a,b=i*W+j,i*W+j+1; c,d=i*W+(W-2-j),i*W+(W-1-j); F.append((a,d,c,b) if e else (a,b,c,d))
    o=mesh_ob('Brett',V_,F,False); o.data.materials.append(mat); at=o.data.attributes.new('rest','FLOAT_VECTOR','POINT'); at.data.foreach_set('vector',np.array(RE,np.float32).ravel()); at=o.data.attributes.new('ton','FLOAT','POINT'); at.data.foreach_set('value',np.full(len(V_),ton,np.float32)); o.data.transform(M); return o
def lage(x,y,z,lang=(1,0,0),breit=(0,1,0)):
    a=Vector(lang).normalized(); b=Vector(breit); b=(b-a*a.dot(b)).normalized(); c=a.cross(b); M=Matrix((a,b,c)).transposed().to_4x4(); M.translation=Vector((x,y,z)); return M
def bund(O,name,kontur=.0032):
    o=join(O,name); fix_normals(o); outline(o,kontur) if kontur else 0; return o
def zs(name,n_): return toon(name,*n_)
# ---- gemalte Bilder (Seekarte, Fass)
def karte_bild():
    import cv2; r=np.random.RandomState(5); h,w=1000,1400; p=np.zeros((h,w,3),np.float32)+np.array((.63,.78,.88),np.float32); N=sum(cv2.resize(r.rand(4*2**k,6*2**k).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC)*.55**k for k in range(6)); N=(N-N.min())/(N.max()-N.min()); p*=(.80+.28*N[...,None]); land=(N+.25*np.exp(-((np.mgrid[0:h,0:w][1]-250)/300.)**2)>.72).astype(np.uint8); p[land>0]*=np.array((.62,.78,.86)); C,_=cv2.findContours(land,cv2.RETR_LIST,cv2.CHAIN_APPROX_NONE)
    for d,f in((26,.86),(15,.76)): k=cv2.dilate(land,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(d*2+1,)*2)); c,_=cv2.findContours(k,cv2.RETR_LIST,cv2.CHAIN_APPROX_NONE); cv2.drawContours(p,c,-1,(.30*f,.42*f,.52*f),2,cv2.LINE_AA)
    cv2.drawContours(p,C,-1,(.10,.14,.22),5,cv2.LINE_AA); cx,cy=1030,650
    for a in range(0,360,45):
        L_=190 if a%90==0 else 110; q=math.radians(a); e=(cx+L_*math.cos(q),cy+L_*math.sin(q)); s=[(cx+24*math.cos(q+d),cy+24*math.sin(q+d)) for d in(.8,-.8)]; cv2.fillConvexPoly(p,np.int32([s[0],e,(cx,cy)]),(.12,.15,.25),cv2.LINE_AA); cv2.fillConvexPoly(p,np.int32([s[1],e,(cx,cy)]),(.28,.34,.62),cv2.LINE_AA); cv2.line(p,(cx,cy),(int(cx+2000*math.cos(q)),int(cy+2000*math.sin(q))),(.40,.52,.62),2,cv2.LINE_AA)
    for R in(205,222): cv2.circle(p,(cx,cy),R,(.12,.15,.25),3,cv2.LINE_AA)
    P=np.int32([(180,760),(360,700),(470,560),(640,470),(760,330),(980,260)]); cv2.polylines(p,[P],False,(.16,.16,.62),0+6,cv2.LINE_AA); cv2.line(p,(955,235),(1005,285),(.12,.12,.60),12,cv2.LINE_AA); cv2.line(p,(1005,235),(955,285),(.12,.12,.60),12,cv2.LINE_AA)
    for k in range(9): x=250+k*42; cv2.ellipse(p,(x,180),(20,70-abs(k-4)*9),0,180,360,(.12,.14,.22),5,cv2.LINE_AA)      # Gerippe
    cv2.line(p,(225,180),(620,186),(.12,.14,.22),7,cv2.LINE_AA); cv2.rectangle(p,(24,24),(w-24,h-24),(.14,.18,.28),6); p*=(1-.5*np.clip((np.abs(np.mgrid[0:h,0:w][1]/w-.5)*2)**6+(np.abs(np.mgrid[0:h,0:w][0]/h-.5)*2)**6,0,1))[...,None]
    return AK.bild('DKarte',np.clip(p[...,::-1],0,1),np.ones((h,w),np.float32),True)
def bildstoff(name,im,c=('#d8c49c','#6e5560','#33283a'),lid=.5):
    def fn(n): at=n.add('ShaderNodeAttribute',attribute_name='uv').outputs['Vector']; t=n.add('ShaderNodeTexImage',image=im,extension='CLIP',interpolation='Cubic'); n.l.new(at,t.inputs[0]); return n.mix(t.outputs[1],hexc(c[0]),t.outputs[0])
    return toon(name,*c,brush=.06,brush_scale=6,rim=.1,base_fn=fn,line_id=lid)
def blatt(name,mat,M,B,H,roll=.03,nu=24,nv=16):
    """Papier oder Tuch an der Wand; x rechts, y hoch, z zum Betrachter"""
    V_=[];U=[]
    for j in range(nv+1):
        for i in range(nu+1): u,v=i/nu,j/nv; c=(max(0,abs(u-.5)*2-.72)/.28)**2*(max(0,.45-v)/.45); V_.append(((u-.5)*B*(1-.02*c),(v-.5)*H+.02*c,.008+roll*c+.004*math.sin(u*9+v*4))); U.append((u,v,0))
    F=[(j*(nu+1)+i,j*(nu+1)+i+1,(j+1)*(nu+1)+i+1,(j+1)*(nu+1)+i) for j in range(nv) for i in range(nu)]; o=mesh_ob(name,V_,F); o.data.materials.append(mat); at=o.data.attributes.new('uv','FLOAT_VECTOR','POINT'); at.data.foreach_set('vector',np.array(U,np.float32).ravel()); store_rest(o); o.data.transform(M); m=o.modifiers.new('d','SOLIDIFY'); m.thickness=.003; outline(o,.0024); return o
def seilrolle(x,y,z,nach,R=.15,n=6,r=.014):
    """Tau am Haken, mehrere Schlaufen"""
    a=Vector(nach).normalized(); s_=Vector((0,0,1)).cross(a).normalized(); P=[]
    for k in range(n*28+1): t=2*math.pi*k/28; e=1+.10*math.sin(k/28*2.1); P.append(Vector((x,y,z-R*1.35))+s_*math.sin(t)*R*e+Vector((0,0,1))*math.cos(t)*R*1.35*e+a*(.02+.010*math.sin(k*.11)+.016*((k/28*1.7)%1)))
    return [tube(P,[r]*len(P),stoff('seil'),7,'Tau'),rohr([(x,y,z-.0)+Vector(a)*0 if False else tuple(Vector((x,y,z))),tuple(Vector((x,y,z))+a*.07),tuple(Vector((x,y,z+.03))+a*.085)],.008,stoff('eisen'),8)]
def fass(x,y,r=.30,h_=.84):
    """Fass aus einzelnen Dauben, Eisenreifen, Zeichen auf dem Bauch"""
    n=16; O=[]; pr=lambda z: r*(1-.17*(2*z/h_-1)**2)
    for k in range(n):
        a0,a1=2*math.pi*(k+.03)/n,2*math.pi*(k+.97)/n; V_=[];RE=[]; nz=12; sd=k*1.7
        for j in range(nz+1):
            z=h_*j/nz
            for a,t in((a0,0),((a0+a1)/2,0),(a1,0),(a1,.03),(a0,.03)): q=pr(z)-t+(.004 if t==0 and a==(a0+a1)/2 else 0); V_.append((math.cos(a)*q,math.sin(a)*q,z)); RE.append((z+sd*3,(a-a0)*r+sd,t))
        F=[(j*5+i,j*5+(i+1)%5,(j+1)*5+(i+1)%5,(j+1)*5+i) for j in range(nz) for i in range(5)]+[(4,3,2,1,0),tuple(nz*5+i for i in range(5))]; o=mesh_ob('Daube',V_,F,False); o.data.materials.append(hm('fass')); at=o.data.attributes.new('rest','FLOAT_VECTOR','POINT'); at.data.foreach_set('vector',np.array(RE,np.float32).ravel()); at=o.data.attributes.new('ton','FLOAT','POINT'); at.data.foreach_set('value',np.full(len(V_),(k*.37)%1,np.float32)); O.append(o)
    dk=dreh('Deckel',[(.001,h_-.03),(pr(h_)-.03,h_-.03)],hm('fass'),24); O.append(dk)
    for z in(.07,.24,h_-.24,h_-.07): O.append(dreh('Reif',[(pr(z-.02)+.001,z-.022),(pr(z)+.007,z-.021),(pr(z)+.007,z+.021),(pr(z+.02)+.001,z+.022)],stoff('rost'),40))
    o=join(O,'Fass'); fix_normals(o); outline(o,.0032); o.location=(x,y,0); return o
def fass_zeichen(o,x,y,r=.30,h_=.84,az=90.,bild='hell',B=.50,z0=.42):
    """aufgemaltes Zeichen: gewoelbtes Blech vor dem Bauch; az = Blickrichtung des Bildes (Grad, 0 = +x)"""
    im=bpy.data.images.load(f'{WD}/wz/{bild}.png',check_existing=True); ve=im.size[0]/im.size[1]; H=B/ve; V_=[];U=[]; nu,nv=24,8; pr=lambda z: r*(1-.17*(2*z/h_-1)**2)
    for j in range(nv+1):
        for i in range(nu+1): u,v=i/nu,j/nv; z=z0+(v-.5)*H; a=rad(az)+(u-.5)*B/r; q=pr(z)+.0095; V_.append((math.cos(a)*q,math.sin(a)*q,z)); U.append((u,v,0))
    F=[(j*(nu+1)+i,j*(nu+1)+i+1,(j+1)*(nu+1)+i+1,(j+1)*(nu+1)+i) for j in range(nv) for i in range(nu)]; p=mesh_ob('FassZeichen',V_,F); m=mat_new('FassZeichenM'); n=NT(m.node_tree); at=n.add('ShaderNodeAttribute',attribute_name='uv').outputs['Vector']; t=n.add('ShaderNodeTexImage',image=im,extension='CLIP',interpolation='Cubic'); n.l.new(at,t.inputs[0]); ge=n.add('ShaderNodeTexCoord').outputs['Object']; w=n.add('ShaderNodeTexNoise',i={'Vector':ge,'Scale':26.,'Detail':3.}).outputs[0]
    dif=n.add('ShaderNodeBsdfDiffuse',i={'Color':(1,1,1,1)}); s2=n.add('ShaderNodeShaderToRGB',i={0:dif.outputs[0]}); bw=n.add('ShaderNodeRGBToBW',i={0:s2.outputs[0]}).outputs[0]; e=n.add('ShaderNodeEmission',i={'Color':t.outputs[0]}); n.l.new(n.step(bw,.02,.30,.30,1.),e.inputs[1]); tr=n.add('ShaderNodeBsdfTransparent'); k=n.math('MULTIPLY',t.outputs[1],n.step(w,.30,.36,.25,.95)); mx=n.add('ShaderNodeMixShader',i={0:k,1:tr.outputs[0],2:e.outputs[0]}); n.add('ShaderNodeOutputMaterial',i={0:mx.outputs[0]}); m.surface_render_method='DITHERED'; av=n.add('ShaderNodeOutputAOV'); av.aov_name='ID'; av.inputs[1].default_value=.30
    p.data.materials.append(m); at=p.data.attributes.new('uv','FLOAT_VECTOR','POINT'); at.data.foreach_set('vector',np.array(U,np.float32).ravel()); p.location=(x,y,0); return p
def flasche(x,y,z,c,h_=.20,r=.036): m=toon('Fl'+c[1:],c,rim=.9,spec=.5,brush=.1,line_id=.6); return bewegt(dreh('Flasche',[(.001,0),(r,.002),(r,h_*.55),(r*.4,h_*.72),(r*.34,h_),(r*.44,h_),(r*.44,h_*1.04),(.001,h_*1.04)],m,14),T_(x,y,z))
# ---- Tuer
TUER=dict(x=0.,b=.17,dick=.045,spalt=(1.315,1.77),unten=.18,oben=2.0)
def tuer():
    """fuenf Bretter; im mittleren fehlt ein Stueck. Liefert dict mit Teilen, die sich bewegen koennen"""
    D=TUER; O=[]; b,w=D['b'],hm('tuer'); cx=D['x']; L0=D['oben']-D['unten']; zm=(D['oben']+D['unten'])/2; senk=lambda x,z: lage(x,TY,z,(0,0,1),(1,0,0))
    BR={2:(.147+.0925+.0925,.185),1:(.0525+.095,.19),-1:(-.0525-.095,.19),-2:(-.0525-.19-.0925,.185)}
    for k in(-2,1,2): O.append(brett(L0,BR[k][1]-.006,D['dick'],w,senk(BR[k][0],zm),n=12,seed=100+k))
    u,o=D['spalt']; O.append(brett(u-D['unten'],.105-.005,D['dick'],w,senk(cx,(u+D['unten'])/2),(0,.085),n=9,seed=110)); O.append(brett(D['oben']-o,.105-.005,D['dick'],w,senk(cx,(o+D['oben'])/2),(.075,0),n=4,seed=111))
    bx,b1=BR[-1]; O.append(brett(1.30-D['unten'],b1-.006,D['dick'],w,senk(bx,(1.30+D['unten'])/2),(0,.11),n=9,seed=120)); O.append(brett(D['oben']-1.80,b1-.006,D['dick'],w,senk(bx,(1.80+D['oben'])/2),(.09,0),n=4,seed=121))
    st=[]
    for k,(z0,z1,zk) in enumerate(((1.265,1.47,(.05,.06)),(1.43,1.66,(.06,.05)),(1.62,1.845,(.05,.05)))):
        o_=brett(z1-z0,b1-.008,D['dick']*.92,w,Matrix.Rotation(rad(-90),4,'Y'),zk,n=4,seed=130+k); outline(o_,.0030); o_.name=f'Splitter{k}'; st.append((o_,Vector((bx,TY,(z0+z1)/2))))
    for z in(.42,.97,1.90):                          # Querleisten, innen, an den Spalten ausgespart
        O.append(brett(5*b-.02,.10,.034,w,lage(cx,TY+.040,z,(1,0,0),(0,0,1)),n=9,seed=140+int(z*10)))
        for k in range(-2,3): O.append(dreh('Nagel',[(.001,.008),(.010,.006),(.013,0)],stoff('eisen'),9)); O[-1].data.transform(lage(cx+k*b+.03,TY+.058,z+.015*(-1)**k,(1,0,0),(0,0,1))@Matrix.Rotation(0,4,'Z'))
    for z in(.42,1.90): O.append(brett(.34,.055,.010,stoff('eisen'),lage(cx-.33,TY+.062,z,(1,0,0),(0,0,1)),n=3,seed=150)); O.append(rohr([(cx-.49,TY+.066,z-.05),(cx-.49,TY+.066,z+.05)],.016,stoff('eisen'),12))
    for o_ in O:
        if 'ton' not in o_.data.attributes: store_rest(o_); at=o_.data.attributes.new('ton','FLOAT','POINT')
    T=bund(O,'Tuer'); return dict(tuer=T,stuecke=st)
RIEGEL=dict(z=1.185,y=TY+.060,x0=.155,x1=.60,griff=.245)
def riegel():
    """Schieberiegel: flache Eisenstange in drei Buegeln, senkrechter Buegelgriff. Lokaler Ursprung = Griffmitte"""
    R=RIEGEL; e=stoff('stahl'); r_=stoff('rost'); gx=R['griff']; O=[brett(R['x1']-R['x0'],.036,.016,r_,lage((R['x0']+R['x1'])/2-gx,0,0,(1,0,0),(0,0,1)),n=4,krumm=.001,seed=160)]
    O.append(rohr([(0,.0,.062),(0,.045,.066),(0,.064,.050),(0,.066,0),(0,.064,-.050),(0,.045,-.066),(0,0,-.062)],[.0095,.0100,.0105,.0110,.0105,.0100,.0095],e,12)); O.append(brett(.030,.155,.008,r_,lage(0,.004,0,(1,0,0),(0,0,1)),n=2,krumm=0,seed=161))
    for o in O:
        if 'ton' not in o.data.attributes: store_rest(o); o.data.attributes.new('ton','FLOAT','POINT')
    g=bund(O,'Riegel',.0018); B=[]
    for x in(.180,.330,.505): B.append(rohr([(x,TY+.024,R['z']-.040),(x,TY+.078,R['z']-.032),(x,TY+.078,R['z']+.032),(x,TY+.024,R['z']+.040)],.0075,e,8)); B.append(brett(.026,.115,.006,r_,lage(x,TY+(.028 if x<.45 else .058),R['z'],(1,0,0),(0,0,1)),n=2,krumm=0,seed=162))
    for o in B:
        if 'ton' not in o.data.attributes: store_rest(o); o.data.attributes.new('ton','FLOAT','POINT')
    return g,bund(B,'RiegelBuegel',.0018)
# ---- Raum
def raum():
    w,bo,ba=hm('wand'),hm('boden'),hm('balken'); q=random.Random(2); W=[]; tx0,tx1=-.445,.445
    x=RX-.1; k=0
    while x<LX+.1: b=q.uniform(.15,.20); W.append(brett(4.5,b-.007,.04,bo,lage(x+b/2,-.35,-.02+q.uniform(-.003,.003),(0,1,0),(1,0,0)),n=14,krumm=.005)); x+=b
    BODEN=bund(W,'DBoden'); W=[]
    def waag(ort,lang,breit,L,zs_,dick=.04,zack=(0,0)): W.append(brett(L,zs_,dick,w,lage(*ort,lang,breit),zack,n=12,krumm=.007))
    z=0.
    while z<DECK:
        b=q.uniform(.17,.23)
        for X_,s_ in((RX-.02,1),(LX+.02,-1)): waag((X_,-.35,z+b/2),(0,1,0),(0,0,1),4.5,b-.008)
        waag(((RX+LX)/2,HZ+.02,z+b/2),(1,0,0),(0,0,1),3.5,b-.008)
        if z<2.02: waag(((RX+tx0)/2-.03,TY-.03,z+b/2),(1,0,0),(0,0,1),tx0-RX-.04,b-.008,.05); waag(((tx1+LX)/2+.03,TY-.03,z+b/2),(1,0,0),(0,0,1),LX-tx1-.04,b-.008,.05)
        else: waag(((RX+LX)/2,TY-.03,z+b/2),(1,0,0),(0,0,1),3.4,b-.008,.05)
        z+=b
    WAND=bund(W,'DWand'); W=[]
    for s_ in(-1,1): W.append(brett(2.12,.10,.12,ba,lage(s_*.502,TY+.0,1.06,(0,0,1),(1,0,0)),n=9))
    W.append(brett(1.16,.11,.13,ba,lage(0,TY+.0,2.065,(1,0,0),(0,0,1)),n=6)); W.append(brett(1.0,.14,.030,ba,lage(0,TY+.0,-.006,(1,0,0),(0,1,0)),n=6))
    for y in(-2.05,-.62,.75):                          # Spanten und Decksbalken, gebogen wie im Schiff
        for X_,s_ in((RX,1),(LX,-1)):
            P=[Vector((X_+s_*(.055+.13*max(0,(z_-1.5)/.8)**2+.05*max(0,(.5-z_)/.5)**2),y,z_)) for z_ in np.linspace(0,DECK,9)]
            for a,b in zip(P,P[1:]): W.append(brett((b-a).length+.02,.13,.11,ba,lage(*((a+b)/2),b-a,(0,1,0)),n=2,krumm=.003))
        W.append(brett(LX-RX,.15,.15,ba,lage((RX+LX)/2,y,DECK-.02,(1,0,0),(0,1,0)),n=10))
    y=TY-.1
    while y<HZ: b=q.uniform(.18,.24); W.append(brett(LX-RX+.2,b-.010,.035,bo,lage((RX+LX)/2,y+b/2,DECK+.075,(1,0,0),(0,1,0)),n=8)); y+=b
    BALKEN=bund(W,'DBalken'); O=[]
    # Kleinkram
    O+=seilrolle(.80,TY+.03,1.62,(0,1,0),.16); O+=seilrolle(RX+.10,-1.98,1.50,(1,0,0),.12,4); O+=seilrolle(LX-.05,-1.30,1.55,(-1,0,0),.17,5)
    for y,l in((-.15,.62),): O.append(brett(l,.15,.022,ba,lage(RX+.085,y,1.52,(0,1,0),(1,0,0)),n=4)); 
    for i,(y,c,h_) in enumerate(((-.38,'#2f6a5c',.20),(-.27,'#7a4a22',.16),(-.17,'#39507c',.23),(.02,'#6b2f3a',.18))): O.append(flasche(RX+.09,y,1.531,c,h_))
    O.append(flasche(-1.18,-2.33,.0,'#2f6a5c',.24,.05))
    ki=[brett(.50,.11,.022,w,lage(.95,-2.28+(.20 if s_ else -.20),.06+.115*k,(1,0,0),(0,0,1)),n=3) for s_ in(0,1) for k in range(4)]+[brett(.42,.11,.022,w,lage(.95+(.24 if s_ else -.24),-2.28,.06+.115*k,(0,1,0),(0,0,1)),n=3) for s_ in(0,1) for k in range(4)]+[brett(.52,.14,.022,w,lage(.95,-2.43+.145*k,.475,(1,0,0),(0,1,0)),n=3) for k in range(3)]; O+=ki
    O.append(rohr([(1.02,-2.3,.49),(1.02,-2.3,.60)],.026,toon('DKerze','#e9dcc0','#8d7480','#4a3a52',line_id=.55),12)); O.append(dreh('Teller',[(.001,.0),(.05,.002),(.062,.014),(.058,.016)],stoff('messing'),20)); O[-1].data.transform(T_(1.02,-2.3,.487))
    for s_,x in((1,-1.30),(1,1.50)): O.append(rohr([(x,-.62,DECK-.09),(x,-.62,DECK-.22),(x+.03,-.62,DECK-.25),(x+.05,-.62,DECK-.22)],.008,stoff('eisen'),8))
    # Netz an der Decke, haengt durch
    N_=[]; nx,ny=15,9
    f=lambda i,j: Vector((-1.25+2.6*i/nx,-2.0+1.2*j/ny,DECK-.07-.15*math.sin(math.pi*i/nx)**.8*math.sin(math.pi*(j+.0)/ny)**.7-.03*((i+j)%2)))
    for j in range(ny+1): N_.append([f(i,j) for i in range(nx+1)])
    for i in range(nx+1): N_.append([f(i,j) for j in range(ny+1)])
    for P in N_: O.append(tube(P,[.0045]*len(P),stoff('seil'),5,'Netz'))
    for i,j in((4,4),(9,5),(11,3)): p=f(i,j); k=dreh('Boje',[(.001,-.055),(.04,-.04),(.055,0),(.04,.04),(.001,.055)],stoff('glas') if False else toon('DBoje','#3f8f8a','#1f4a5a','#101f33',rim=.8,line_id=.58),16); k.data.transform(T_(p.x,p.y,p.z+.04)); O.append(k)
    for o in O:
        if 'rest' not in o.data.attributes: store_rest(o)
        if 'ton' not in o.data.attributes: o.data.attributes.new('ton','FLOAT','POINT')
    KRAM=bund(O,'DKram',.0024)
    kb=bildstoff('DKarteM',karte_bild()); K1=blatt('Karte1',kb,lage(RX+.045,-1.20,1.90,(0,1,0),(0,0,1)),.64,.46); K2=blatt('Karte2',kb,lage(-1.02,TY+.005,1.58,(-1,0,0),(0,0,1))if False else lage(-1.02,TY+.005,1.55,(1,0,0),(0,0,1))@Matrix.Rotation(rad(180),4,'Y'),.60,.43)
    # Sandwehen in den Ecken
    sm_=toon('DSand','#a08a78','#54435a','#2a2038',brush=.2,brush_scale=9,rim=.2,line_id=.2); SA=[]
    for (x,y,rx,ry,hh) in((-1.25,-2.38,.55,.35,.16),(1.45,-1.2,.40,.9,.20),(.72,-2.46,.35,.18,.07),(-1.40,.3,.25,.8,.10)):
        V_=[];F_=[]; nn=18
        for j in range(nn+1):
            for i in range(nn+1): u,v=i/nn*2-1,j/nn*2-1; r=math.hypot(u,v); V_.append((x+u*rx,y+v*ry,hh*max(0,1-r)**1.6*(1+.3*noise.noise(Vector((u*3+x,v*3,0))))-.012))
        F_=[(j*(nn+1)+i,j*(nn+1)+i+1,(j+1)*(nn+1)+i+1,(j+1)*(nn+1)+i) for j in range(nn) for i in range(nn)]; o=mesh_ob('Sand',V_,F_); o.data.materials.append(sm_); store_rest(o); SA.append(o)
    SAND=join(SA,'DSandhaufen')
    return dict(boden=BODEN,wand=WAND,balken=BALKEN,kram=KRAM,sand=SAND,karten=(K1,K2))
def aussen():
    """draussen: Boden, Nebelwand, fuenf Gestalten mit Fackeln, zwoelf Stiefel"""
    un=mesh_ob('DUnter',[(-3,TY-.05,-.07),(3,TY-.05,-.07),(3,3,-.07),(-3,3,-.07)],[(0,1,2,3)]); un.data.materials.append(toon('DUnterM','#0c080c','#080509','#050306',rim=0,brush=0,line_id=.05)); un.visible_shadow=False; store_rest(un)      # Dunkel unter den Dielen
    g=mesh_ob('DAussen',[(-5,TY-.06,-.035),(5,TY-.06,-.035),(5,-12,-.035),(-5,-12,-.035)],[(0,1,2,3)]); g.data.materials.append(toon('DAussenM','#8a6f62','#4a3544','#241828',brush=.3,brush_scale=3,rim=0,line_id=.1)); store_rest(g)
    st=toon('DStiefelA','#3a2a2c','#1d131d','#0e080f',rim=.6,line_id=.7); S_=[]
    def schuh(x,y,yaw,s=1.):
        O=[]; V_=[];F_=[]; k=14
        for j,(yy,h_,w_) in enumerate(((-.10,.045,.030),(-.085,.075,.040),(-.03,.10,.046),(.04,.095,.046),(.10,.078,.052),(.15,.070,.055),(.18,.060,.050),(.195,.040,.036))):
            for i in range(k): a=2*math.pi*i/k; V_.append((math.cos(a)*w_*(1. if math.sin(a)>-.3 else .95),yy,max(0,h_/2+math.sin(a)*h_/2)))
        F_=[(j*k+i,j*k+(i+1)%k,(j+1)*k+(i+1)%k,(j+1)*k+i) for j in range(7) for i in range(k)]+[tuple(range(k)),tuple(range(7*k,8*k))]; o=mesh_ob('Schuh',V_,F_); o.data.materials.append(st); O.append(o); sf=dreh('Schaft',[(.001,.64),(.080,.63),(.074,.48),(.062,.34),(.055,.20),(.052,.12),(.050,.05)],st,16); sf.data.transform(T_(0,-.042,0)); O.append(sf); wu=dreh('Wulst',[(.056,.135),(.061,.15),(.056,.165)],st,16); wu.data.transform(T_(0,-.042,0)); O.append(wu); o=join(O,'Schuh'); fix_normals(o); o.data.transform(T_(x,y,-.03)@Matrix.Rotation(rad(yaw),4,'Z')@Matrix.Scale(s,4)); store_rest(o); return o
    FU=[(-.095,-.22,5),(.135,-.24,-6),(-.485,-.70,9),(-.345,-.66,-7),(.405,-.78,7),(.555,-.74,-9),(-.055,-1.45,4),(.095,-1.42,-7),(-1.10,-1.75,8),(-.955,-1.70,-6),(.985,-1.74,6),(1.13,-1.72,-8)]
    for i,(x,y,yw) in enumerate(FU): o=schuh(x,TY+y,yw,1.); outline(o,.002); o.name=f'Fuss{i//2}{"ab"[i%2]}'; S_.append(o)
    G=[]
    for i,(x,y,hh,sd) in enumerate(((-.44,-.75,1.06,1),(.50,-.78,1.0,2),(-.17,-1.35,1.12,3),(.30,-1.40,1.16,4),(-.78,-1.30,1.05,5))):
        O,m=umhang(f'DGestalt{i}',('#3b2f3e','#1d1626','#0d0914'),sd,1.45); O=[anwenden(o) for o in O]; ko=dreh('Kap',[(.001,1.86),(.075,1.83),(.118,1.76),(.128,1.66),(.120,1.55),(.155,1.46),(.20,1.40)],m,20); ko.data.transform(Matrix.Translation((0,.0,0))@Matrix.Diagonal((.95,1.12,1,1))); O.append(ko); kn=toon('DMaske','#e6dcc6','#8d7c86','#40344a',rim=.6,brush=.15,brush_scale=12,line_id=.5); du=toon('DDunkel','#0a070d','#060409','#030205',rim=0,line_id=.05); V_=[];F_=[]
        for j in range(13):
            for k in range(17): e=rad(-90+180*j/12); a_=rad(-88+176*k/16); zz=math.sin(e); V_.append((math.sin(a_)*math.cos(e)*.074*(1-.25*max(0,-zz)),.062+math.cos(a_)*math.cos(e)*.088*(1+.06*math.exp(-(a_/.25)**2)*(zz<.3)),1.685+zz*.112))
        F_=[(j*17+k,j*17+k+1,(j+1)*17+k+1,(j+1)*17+k) for j in range(12) for k in range(16)]; g_=mesh_ob('Maske_',V_,F_); fix_normals(g_); g_.data.materials.append(kn); O.append(g_)
        for s_ in(-1,1): O.append(rohr([(s_*.014,.149,1.700),(s_*.030,.143,1.706),(s_*.050,.124,1.716)],[.002,.0065,.002],du,8,'Schlitz'))
        O.append(rohr([(0,.1535,1.655),(0,.1515,1.62),(0,.140,1.60)],[.0015,.0026,.001],du,6,'Schlitz'))
        for o in O:
            if 'rest' not in o.data.attributes: store_rest(o)
        o=join(O,f'Gestalt{i}'); outline(o,.004); o.scale=(hh,hh,hh); o.location=(x,TY+y,-.03); o.rotation_euler=(0,0,rad((-1)**i*9)); G.append(o)
    return dict(boden=g,fuesse=S_,gestalten=G)
