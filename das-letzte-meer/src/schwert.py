"""LETZTE FLUT: Riesenschwert aus Schiffsstahl. In der Klinge ist das letzte Meer eingeschlossen.
Griff wie beim ersten Schwert (Griffmitte z=0), damit alle Posen weiter passen. x- = Schneide, x+ = Ruecken."""
from outfit import *; import cv2
from scipy.interpolate import CubicSpline
WZ=1.30   # Mitte des Fensters
def kurve(K,n=60):
    K=np.asarray(K,float); d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(K,axis=0),axis=1))]; return CubicSpline(d,K,axis=0)(np.linspace(0,d[-1],n))
BX=1.30   # Breite der Klinge
def bx(P): P=np.array(P,float); P[:,0]*=1+(BX-1)*np.clip((P[:,1]-.44)/.16,0,1); return P
# Schneide von unten nach oben, ueber den Wellenkamm bis zur Krallenspitze
VORNE=kurve(bx([(-.118,.44),(-.150,.70),(-.172,1.05),(-.188,1.45),(-.192,1.80),(-.165,2.06),(-.085,2.27),(.040,2.395),(.185,2.400),(.300,2.300),(.356,2.150),(.350,2.000)]),150)
def haken(z,g):   # kleine brechende Welle am Ruecken: oben rund, Spitze kippt nach unten
    return [*kurve([(.116,z+.21*g),(.165,z+.185*g),(.222,z+.120*g),(.250+.012*g,z+.010*g),(.246,z-.050*g)],16),*kurve([(.246,z-.050*g),(.218,z+.030*g),(.172,z+.045*g),(.134,z-.005*g),(.114,z-.090*g)],14)[1:]]
RUECKEN=[*kurve([(.350,2.000),(.330,2.085),(.290,2.140)],8),*kurve([(.290,2.140),(.286,2.085),(.268,2.035)],6)[1:],*kurve([(.268,2.035),(.250,2.105),(.212,2.135)],7)[1:],*kurve([(.212,2.135),(.205,2.075),(.184,2.030)],6)[1:],*kurve([(.184,2.030),(.166,2.070),(.140,2.040),(.120,1.960),(.114,1.90)],12)[1:]]
def form_rahmen():
    R=list(RUECKEN)
    for z,g in((1.60,1.0),(1.20,.85),(.84,.70)): R+=haken(z,g)
    R+=[(.108,.60),(.104,.44)]; return bx(R)
def einwaerts(P,w):
    T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; N=np.stack([T[:,1],-T[:,0]],1); return P+N*np.asarray(w).reshape(-1,1)
def fenster(k=0.0):
    li=kurve([(-.062,.60),(-.086,.80),(-.106,1.10),(-.120,1.45),(-.122,1.76),(-.100,2.00),(-.040,2.16),(.050,2.25),(.135,2.262)],60); re=kurve([(.135,2.262),(.110,2.190),(.070,2.090),(.056,1.95),(.056,1.60),(.058,1.20),(.054,.85),(.044,.60)],50); un=kurve([(.044,.60),(.020,.565),(-.010,.552),(-.040,.565),(-.062,.60)],14); P=np.concatenate([li[:-1],re[:-1],un[:-1]]); P=bx(P)
    if k: c=P.mean(0); T=np.roll(P,-1,0)-np.roll(P,1,0); T/=np.linalg.norm(T,axis=1)[:,None]; P=P+np.stack([-T[:,1],T[:,0]],1)*k
    return P
def flaeche(name,ringe,dicke,fase,mat):
    cu=bpy.data.curves.new(name,'CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=dicke-fase; cu.bevel_depth=fase; cu.bevel_resolution=0; cu.offset=-fase
    for P in ringe:
        s=cu.splines.new('POLY'); s.points.add(len(P)-1); s.use_cyclic_u=True
        for q,(x,z) in zip(s.points,P): q.co=(x,z,0,1)
    o=bpy.data.objects.new(name,cu); bpy.context.scene.collection.objects.link(o); dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(Matrix.Rotation(math.pi/2,4,'X')); bpy.data.objects.remove(o); o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o); me.materials.clear(); me.materials.append(mat); return o
def tier_bild():
    """leuchtender kleiner Wal-Drache: der letzte Bewohner des Meeres"""
    W_,H_=1024,512; m=np.zeros((H_,W_),np.uint8); d=np.zeros((H_,W_),np.uint8); c=kurve([(70,300),(190,250),(330,236),(480,262),(620,300),(760,290),(880,232),(950,170)],120); t=np.linspace(0,1,120); w=np.interp(t,[0,.05,.16,.32,.55,.8,1],[8,58,96,104,66,26,8]); T=np.gradient(c,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; N=np.stack([-T[:,1],T[:,0]],1)
    f=lambda P,im,v=255: cv2.fillPoly(im,[np.int32(np.asarray(P)*16)],v,cv2.LINE_AA,4)
    f(np.concatenate([c+N*w[:,None]*.5,(c-N*w[:,None]*.5)[::-1]]),m)
    f(kurve([(940,180),(985,110),(1010,60),(975,120),(940,150),(890,120),(850,110),(905,165),(940,180)],60),m)     # Fluke
    f(kurve([(300,280),(330,370),(400,450),(470,480),(430,400),(410,320),(380,280)],50),m); f(kurve([(350,200),(420,130),(500,110),(460,160),(450,220)],40),m)   # Flossen
    for i,x in enumerate((560,620,680,735)): f([(x-22,262+i*3),(x+18,222+i*2),(x+20,275)],m)
    f(kurve([(110,318),(180,322),(250,310),(320,318),(260,330),(180,336),(110,318)],40),d); cv2.circle(d,(150,268),13,255,-1,cv2.LINE_AA)
    for i in range(5): f(kurve([(230+i*34,300+i*3),(236+i*34,280),(250+i*34,262)],12).tolist()+[(244+i*34,284)],d)
    a=(m/255.*(1-d/255.*.85)).astype(np.float32); im=bpy.data.images.new('Tierbild',W_,H_,alpha=False); im.colorspace_settings.name='Non-Color'; im.pixels.foreach_set(np.dstack([a,a,a,np.ones_like(a)])[::-1].ravel()); im.pack(); return im
def wasser_mat():
    """Wasser bleibt immer waagerecht: UX/UZ = Richtung 'oben' im Schwert, PEGEL = Fuellhoehe, ZEIT = Wellen"""
    m=mat_new('Rune'); n=NT(m.node_tree); val={}
    def V(name,v): q=n.add('ShaderNodeValue'); q.name=name; q.outputs[0].default_value=v; val[name]=q; return q.outputs[0]
    M=n.math; g=V('Glut',1.0); ux,uz,pe,ze=V('UX',0),V('UZ',1),V('PEGEL',.62),V('ZEIT',0); tx,tz,ta=V('TX',-.036),V('TZ',-.20),V('TA',1.25)
    at=n.add('ShaderNodeAttribute',attribute_name='rest'); xyz=n.add('ShaderNodeSeparateXYZ',i={0:at.outputs['Vector']}); x,z=xyz.outputs[0],M('SUBTRACT',xyz.outputs[2],WZ)
    s=M('ADD',M('MULTIPLY',x,ux),M('MULTIPLY',z,uz)); q=M('SUBTRACT',M('MULTIPLY',x,uz),M('MULTIPLY',z,ux))
    wl=M('ADD',M('MULTIPLY',M('SINE',M('ADD',M('MULTIPLY',q,38),M('MULTIPLY',ze,4.2))),.011),M('MULTIPLY',M('SINE',M('SUBTRACT',M('MULTIPLY',q,71),M('MULTIPLY',ze,6.1))),.005))
    t=M('SUBTRACT',M('ADD',pe,wl),s)     # Tiefe unter der Oberflaeche
    c=hexc('#04254a'); 
    for lo,hi,col in((1.05,.95,'#063a68'),(.78,.70,'#0a5f8e'),(.50,.43,'#0f8fae'),(.27,.21,'#1cc0c8'),(.105,.070,'#5cebe0')): c=n.mix(n.step(t,hi,lo,1,0),c,hexc(col))
    # Lichtnetz (gezeichnete Wellenlichter)
    co=n.add('ShaderNodeCombineXYZ',i={0:M('MULTIPLY',q,1.0),1:M('ADD',M('MULTIPLY',s,.55),M('MULTIPLY',ze,.03)),2:M('MULTIPLY',ze,.16)}).outputs[0]; nz=n.add('ShaderNodeTexNoise',i={'Vector':co,'Scale':9.0,'Detail':1.0}).outputs[1]; ve=n.add('ShaderNodeVectorMath',operation='ADD',i={0:co,1:n.add('ShaderNodeVectorMath',operation='SCALE',i={0:nz,3:.09}).outputs[0]}).outputs[0]
    vo=n.add('ShaderNodeTexVoronoi',feature='DISTANCE_TO_EDGE',i={'Vector':ve,'Scale':11.0}).outputs[0]; netz=M('MULTIPLY',n.step(vo,.050,.020),n.step(t,.80,.10,0,.60)); c=n.mix(netz,c,hexc('#9ffcf2'))
    # Blasen
    cb=n.add('ShaderNodeCombineXYZ',i={0:q,1:M('SUBTRACT',s,M('MULTIPLY',ze,.16)),2:0.0}).outputs[0]; vb=n.add('ShaderNodeTexVoronoi',feature='F1',i={'Vector':cb,'Scale':17.0,'Randomness':1.0}); d=vb.outputs['Distance']; sel=n.add('ShaderNodeSeparateColor',i={0:vb.outputs['Color']}); r=M('MULTIPLY',M('SUBTRACT',sel.outputs[0],.62),.55)
    ring=M('MULTIPLY',M('LESS_THAN',d,r),M('GREATER_THAN',d,M('SUBTRACT',r,.045))); c=n.mix(M('MULTIPLY',ring,.85),c,hexc('#d9fffa'))
    # Meerestier
    dx,dz=M('SUBTRACT',x,tx),M('SUBTRACT',z,tz); ca,sa=M('COSINE',ta),M('SINE',ta); a=M('ADD',M('MULTIPLY',dx,ca),M('MULTIPLY',dz,sa)); b=M('SUBTRACT',M('MULTIPLY',dz,ca),M('MULTIPLY',dx,sa)); b=M('ADD',b,M('MULTIPLY',M('SINE',M('ADD',M('MULTIPLY',a,14),M('MULTIPLY',ze,3.0))),.008))
    uv_=n.add('ShaderNodeCombineXYZ',i={0:M('SUBTRACT',.5,M('DIVIDE',a,.56)),1:M('ADD',.5,M('DIVIDE',b,.28))}).outputs[0]; T=n.add('ShaderNodeTexImage',image=tier_bild(),extension='CLIP'); n.l.new(uv_,T.inputs[0]); c=n.mix(M('MULTIPLY',T.outputs[0],.95),c,hexc('#eafffb'))
    # Oberflaeche mit Schaum, darueber Luft hinter Glas
    c=n.mix(n.step(t,.020,.014,0,1),c,hexc('#ffffff')); luft=n.mix(n.step(s,.55,1.0),hexc('#123a52'),hexc('#0a1c30')); w=n.step(t,-.001,.001); c=n.mix(w,luft,c)
    gl=M('FRACT',M('ADD',M('MULTIPLY',x,1.9),M('MULTIPLY',z,1.25))); gs=M('ADD',M('MULTIPLY',M('GREATER_THAN',gl,.30),M('LESS_THAN',gl,.40)),M('MULTIPLY',M('GREATER_THAN',gl,.44),M('LESS_THAN',gl,.465))); c=n.mix(M('MULTIPLY',gs,.20),c,(1,1,1,1))
    em=n.add('ShaderNodeEmission',i={'Color':c,'Strength':M('ADD',.72,M('MULTIPLY',M('MULTIPLY',g,.38),M('ADD',.25,M('MULTIPLY',w,.75))))}); n.add('ShaderNodeOutputMaterial',i={0:em.outputs[0]}); av=n.add('ShaderNodeOutputAOV'); av.aov_name='ID'; av.inputs[1].default_value=.95; return m
_F=None
def wasser(oben,t,fuell=.80):
    """oben: Welt-oben in Schwertkoordinaten (x,z); Fuellhoehe so, dass die Wassermenge gleich bleibt"""
    global _F
    if _F is None:
        P=fenster(); im=np.zeros((900,420),np.uint8); cv2.fillPoly(im,[np.int32(np.stack([(P[:,0]+.25)*400*1.0,(P[:,1]-.45)*400],1))],1); j,i=np.nonzero(im); _F=np.stack([i/400-.25,j/400+.45-WZ],1)
    u=np.array([oben[0],oben[1]],float); l=np.linalg.norm(u); u=u/l if l>.12 else np.array([0,1.]); N=bpy.data.materials['Rune'].node_tree.nodes; pe=float(np.quantile(_F@u,fuell)); an=1.25+.10*math.sin(t*.9)
    for k,v in dict(UX=u[0],UZ=u[1],PEGEL=pe,ZEIT=t,TX=-.038+.016*math.sin(t*.7),TZ=-.20+.05*math.sin(t*.5),TA=an).items(): N[k].outputs[0].default_value=float(v)
def build_schwert():
    st=metal('Klinge','#475369','#242c42','#0f121e',.22,.10); ka=metal('Schneide','#dfe7ee','#7f8ca8','#2f3650',.0,.75); wrap=bpy.data.materials.get('Binde') or cloth_mat('Binde','#d9cdb8','#8d7c80','#4c3f55'); br=metal('Goldbeschlag','#d9a441','#7d4a22','#2f1a18',.05,1.0); ho=cloth_mat('Steuerholz','#7a4630','#3f2024','#1c0e14',1.4,.5,.7,.5,'#4a2a20'); wa=wasser_mat(); O=[]; Rx=Matrix.Rotation(math.pi/2,4,'X'); rnd=random.Random(5)
    def dreh(profil,mat,M=Matrix.Identity(4),seg=20):   # Drehteil: [(z,r)...]
        V=[];F=[]
        for z,r in profil: V+=[M@Vector((math.cos(2*math.pi*i/seg)*r,math.sin(2*math.pi*i/seg)*r,z)) for i in range(seg)]
        for k in range(len(profil)-1):
            for i in range(seg): F.append((k*seg+i,k*seg+(i+1)%seg,(k+1)*seg+(i+1)%seg,(k+1)*seg+i))
        F+=[tuple(range(seg-1,-1,-1)),tuple(range((len(profil)-1)*seg,len(profil)*seg))]; o=mesh_ob('Dreh',V,F); o.data.materials.append(mat); fix_normals(o); return o
    # Griff
    O.append(dreh([(-.24,.0185),(.24,.0195)],st)); P=[];N=[]; nn=190
    for i in range(nn): a=2*math.pi*13*i/(nn-1); d=Vector((math.cos(a),math.sin(a),0)); P.append(d*(.0200+.0006*math.sin(i*1.7))+Vector((0,0,-.232+.440*i/(nn-1)))); N.append(d)
    O.append(band('Wicklung',P,N,Vector((0,0,1)),.040,.003,False,wrap))
    # Knauf: kleiner Anker mit Ring
    O.append(dreh([(-.236,.026),(-.250,.034),(-.270,.036),(-.285,.026),(-.300,.016),(-.345,.014),(-.352,.020)],br)); O.append(torus('Knaufring',Matrix.Translation((0,0,-.385))@Rx,.036,.010,st,1,1,24,8))
    for s in(1,-1):
        c=kurve([(0,-.350),(s*.040,-.342),(s*.072,-.318),(s*.088,-.282)],14); w=np.linspace(.012,.006,14); T=np.gradient(c,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; n_=np.stack([-T[:,1],T[:,0]],1); O.append(flaeche('Knaufarm',[np.concatenate([c+n_*w[:,None],(c-n_*w[:,None])[::-1]])],.011,.003,st)); O.append(flaeche('Knaufspitze',[np.array([(s*.088,-.250),(s*.112,-.292),(s*.090,-.284),(s*.066,-.292)])],.009,.003,ka))
    # Parierstange = altes Schiffssteuerrad; der Griff ist seine unterste Speiche
    Z0=.420; R=.186
    def kasten_ring(R0,b,h,mat,fase=.006,sg=72): a=np.linspace(0,2*np.pi,sg,endpoint=False); k=lambda r: np.stack([np.cos(a)*r,Z0+np.sin(a)*r],1); return flaeche('Radkranz',[k(R0+b),k(R0-b)[::-1]],h,fase,mat)
    O.append(kasten_ring(R,.024,.036,ho)); O.append(kasten_ring(R+.013,.0045,.0395,br,.002)); O.append(kasten_ring(R-.013,.0045,.0395,br,.002)); O.append(dreh([(-.050,.030),(-.046,.050),(.046,.050),(.050,.030)],br,Matrix.Translation((0,0,Z0))@Rx)); O.append(dreh([(-.060,.010),(-.056,.022),(.056,.022),(.060,.010)],st,Matrix.Translation((0,0,Z0))@Rx))
    for i in range(8):
        a=-math.pi/2+i*math.pi/4; M=Matrix.Translation((0,0,Z0))@Matrix.Rotation(math.pi/2-a,4,'Y'); innen=[(.040,.0125),(.075,.0155),(.110,.0110),(.155,.0130)]
        if i==0: O.append(dreh([(.040,.017),(.235,.0195)],st,M)); O.append(dreh([(.196,.020),(.200,.031),(.214,.031),(.218,.020)],br,M)); continue
        if i in(3,4,5): 
            if i==4: continue
            O.append(dreh(innen,ho,M,14)); continue
        O.append(dreh(innen,ho,M,14)); O.append(dreh([(.198,.012),(.204,.018),(.212,.018),(.218,.011),(.240,.0165),(.268,.0190),(.292,.0150),(.302,.0075)],ho,M,14)); O.append(dreh([(.200,.0165),(.203,.0200),(.211,.0200),(.214,.0165)],br,M,14))
    # Klinge: Rahmen aus Rumpfstahl mit Fenster
    t=np.linspace(0,1,150); w=np.interp(t,[0,.05,.55,.80,.93,1],[.034,.052,.062,.056,.034,.004]); innen=einwaerts(VORNE,w); rk=np.array(form_rahmen()); rk[0]=innen[-1]; umr=np.concatenate([innen[:-1],rk,[(.060,.40),(-.060,.40)]]); O.append(flaeche('Rahmen',[umr,fenster()[::-1]],.027,.006,st))
    # Schneide: Keil von 0 auf Rahmendicke
    V=[];F=[]; k=len(VORNE); scharte=[rnd.uniform(0,1) for _ in range(k)]
    for i in range(k):
        o_=VORNE[i]; q=innen[i]; h=min(.0235,w[i]*.55); mi=o_*.42+q*.58; V+=[Vector((o_[0],0,o_[1])),Vector((mi[0],-h*.62,mi[1])),Vector((q[0],-h,q[1])),Vector((q[0],h,q[1])),Vector((mi[0],h*.62,mi[1]))]
    for i in range(k-1):
        for a in range(5): b=(a+1)%5; F.append((i*5+a,i*5+b,(i+1)*5+b,(i+1)*5+a))
    F+=[(4,3,2,1,0),tuple((k-1)*5+a for a in range(5))]; o=mesh_ob('Schneide',V,F,False); o.data.materials.append(ka); fix_normals(o); O.append(o)
    # Goldrand ums Fenster + Rippen wie Spanten
    O.append(flaeche('Fensterrand',[fenster(.0085),fenster(-.0035)[::-1]],.0305,.003,br))
    fe=fenster(); 
    for z,b in((.93,.05),(1.34,.055),(1.75,.06)):
        y=lambda x: z+b*((x+.033*BX)/(.098*BX))**2-b*.5; lo=min(fe[(np.abs(fe[:,1]-z)<.05)&(fe[:,0]<0),0]); hi=max(fe[(np.abs(fe[:,1]-z)<.05)&(fe[:,0]>0),0]); xs=np.linspace(lo-.004,hi+.004,14); O.append(flaeche('Spante',[np.concatenate([np.stack([xs,y(xs)+.0075],1),np.stack([xs,y(xs)-.0075],1)[::-1]])],.0260,.003,st))
    # Wasser hinter Glas auf beiden Seiten
    for s in(1,-1): o=flaeche('Wasser',[fenster(.002)],.0162 if s>0 else .0160,.0001,wa); O.append(o); break
    # Nieten
    def niet(x,z,r=.0085):
        for s in(1,-1): O.append(dreh([(0,r*1.0),(.0035,r*.92),(.0062,r*.55),(.0070,r*.15)],br if r>.008 else st,Matrix.Translation((x,s*.0262,z))@Matrix.Rotation(-s*math.pi/2,4,'X'),10))
    for z in np.arange(.62,2.0,.115): x=np.interp(z,[.6,1.9],[.082,.086])*BX; niet(x,z)
    for z in(.50,.535): niet(-.030,z); niet(.030,z)
    niet(.255,2.270,.0105); niet(.325,2.235,.0085); niet(.185,2.255,.0085)
    # Kette ums Rad: gefesselte Klinge
    return O
if __name__=='__main__':
    from scene import *
    import sys
    clear(); O=build_schwert()
    for o in O:
        if 'rest' not in o.data.attributes: store_rest(o)
    sw=join(O,'Ankerklinge'); outline(sw,.0022); gr='gross' in sys.argv; s=render_setup((1080,1920) if gr else (540,960),8 if gr else 4); w=bpy.data.worlds.new('W'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=hexc('#4a4860'); w.node_tree.nodes['Background'].inputs[1].default_value=.42
    kip=float(sys.argv[1]) if len(sys.argv)>1 else 0; sw.rotation_euler=(0,math.radians(kip),0); bpy.context.view_layer.update(); u=sw.matrix_world.to_3x3().inverted()@Vector((0,0,1)); wasser((u.x,u.z),1.0); sun((58,0,-38),2.8,'#fff0dc'); sun((-60,0,-32),2.4,'#9fd0ff',name='K'); a=math.radians(float(sys.argv[2]) if len(sys.argv)>2 else 18); c=Vector((0.05,0,1.0)); 
    if kip: c=Vector((math.sin(math.radians(kip))*1.0,0,math.cos(math.radians(kip))*1.0))
    cam(c+Vector((math.sin(a)*7,-math.cos(a)*7,.2)),c,lens=85 if not kip else 80); frame(f'{WD}/out/schwert_{int(kip)}_{int(math.degrees(a))}.jpg',dict(bg=(.30,.20,.15),bloom=.6,vig=0,line=.8),1.0); quit_()
