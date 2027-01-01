"""Film „Die Tuer“: Menschen mit Skelett aus dem Baukasten. Mensch('Lehrer',sp,...) -> Koerper, Kopf mit gezeichnetem Gesicht, Kleidung, Pose"""
from held2 import *; from m_welt import *
import gesicht as Z, figuren as FI
from pose import Pose
MT={"muscle":.62,"weight":0.55,"proportions":1.0,"height":0.66}
RUMPF=('spine_01','spine_02','spine_03','clavicle_l','clavicle_r','pelvis','neck_01')
def umbenennen(D,name):
    for d,N in D:
        for n in N:
            if n in d: d[n].name=f'{name}_{n}'
def mit_blut(m,stellen,farbe='#6a0f1c'):
    """Flecken auf einem Stoff: stellen = [(x,y,z,radius)] in Ruhelage"""
    n=NT(m.node_tree); at=n.add('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']; w=n.add('ShaderNodeTexNoise',i={'Vector':at,'Scale':22.,'Detail':4.}).outputs[0]; k=None
    for x,y,z,r in stellen:
        d=n.add('ShaderNodeVectorMath',operation='DISTANCE',i={0:at,1:(x,y,z)}).outputs['Value']; q=n.step(n.math('ADD',n.math('DIVIDE',d,r),n.math('MULTIPLY',n.math('SUBTRACT',w,.5),1.1)),.72,.78,1.,0.); k=q if k is None else n.math('MAXIMUM',k,q)
    for e in [q for q in n.n if q.type=='EMISSION']:
        c=e.inputs[0]
        if c.links: s_=c.links[0].from_socket; dk=n.mix(.72,s_,hexc(farbe),'MIX'); n.l.new(n.mix(k,s_,dk),c)
    return m
class Mensch:
    vorher=None                                          # Haken fuer eigene Kleidung, solange der Koerper noch da ist
    """kleid: Farben dict(aermel,weste,hose,stiefel,binde); teile='alles' oder 'arme' (Ich-Perspektive: nur Arme)"""
    def __init__(s,name,sp,kleid,macro=None,ziele=None,teile='alles',kopf=True,hand=1.0,altern=0.):
        s.name=name; s.sp=sp; src=make_body({**MT,**(macro or {})},{'hands/*-hand-scale-incr':.30,**(ziele or {})}); TargetService.bake_targets(src); rig=HumanService.add_builtin_rig(src,'game_engine'); rig.name=name+'_Rig'; s.rig=rig; bones={b.name for b in rig.data.bones}
        vg={g.name:g.index for g in src.vertex_groups}; ids=[v.index for v in src.data.vertices if any(x.group==vg['body'] and x.weight>.5 for x in v.groups)]; ko=sub_mesh(src,name+'_Koerper',ids); hals_formen(ko); cut_faces(ko,lambda c:c.z>1.762)
        for g in list(ko.vertex_groups):
            if g.name not in bones: ko.vertex_groups.remove(g)
        sk=Skin(ko,rig); D=sk.dom; s.sk=sk; s.T=[]; cols=sp['haut']; st=lambda k,c,**q: cloth_mat(f'{name}_{k}',*c,**q)
        lo={q:(Vector(rig.data.bones['lowerarm_'+q].head_local),Vector(rig.data.bones['hand_'+q].head_local)) for q in 'lr'}
        def am_arm(i,c): q='l' if c.x>0 else 'r'; a,b=lo[q]; return (c-a).dot(b-a)/(b-a).length_squared        # 0 Ellbogen, 1 Handgelenk
        arm=lambda i: D[i].startswith(('upperarm','lowerarm'))
        # Aermel (weit, mit Falten) bis kurz vor das Handgelenk, darunter gewickelte Binden
        sa=kleid.get('saum',.72); aer=shell(sk,name+'_Aermel',lambda i,c: (arm(i) and am_arm(i,c)<sa) or (teile=='alles' and D[i] in RUMPF and c.z>.98 and (c.z<1.60 or abs(c.x)>.13)) or (teile!='alles' and D[i].startswith('clav') and abs(c.x)>.12),lambda c: .016+.018*sst(abs(c.x),.20,.50)+.006*math.sin(c.z*40+c.x*9),5,.016,7.5,(1,1,.9)); aer.data.materials.append(st('Aermel',kleid['aermel'],sc=1.1,rim=.5,lid=.50,amt=.5,dirt=kleid['aermel'][1])); thick(aer,.007); s.aer=aer; s.T.append((aer,.0022))
        bd=shell(sk,name+'_Binde',lambda i,c: D[i].startswith(('lowerarm','hand')) and sa-.14<am_arm(i,c)<1.0,lambda c:.0045,2,.001,30.); bm_=st('Binde',kleid['binde'],sc=2.5,rim=.4,lid=.62,amt=.45,dirt=kleid['binde'][1]); bd.data.materials.append(bm_); thick(bd,.003); s.T.append((bd,.0014))
        for q in 'lr':    # einzelne Wickel stehen etwas vor
            a,b=lo[q]; u=(b-a).normalized()
            for k in range(5):
                t=sa-.05+(1.0-sa+.03)*k/4; P,N_,ax=ring_path(sk,a+(b-a)*t,(u+Vector((0,.25*(-1)**k,.18))).normalized(),30,.0055,.12); w=band(f'{name}_Wickel',P,N_,ax,.021,.0028,True,bm_); w.vertex_groups.clear(); sk.bind(w,4,('lowerarm_'+q,'hand_'+q)); s.T.append((w,.0011))
        if teile=='alles':
            weg_=lambda i,c: D[i] in RUMPF
            we=shell(sk,name+'_Weste',lambda i,c: D[i] in RUMPF and 1.02<c.z<1.585 and abs(c.x)<.185 and not(c.y<-.02 and abs(c.x)<.016+.05*sst(c.z,1.30,1.58)),lambda c:.044,7,.010,5.); we.data.materials.append(st('Weste',kleid['weste'],sc=.9,rim=.6,lid=.56,amt=.6,dirt=kleid['weste'][1])); thick(we,.010); s.T.append((we,.0024))
            ho=shell(sk,name+'_Hose',lambda i,c: D[i].startswith(('thigh','calf','pelvis')) and .30<c.z<1.10,lambda c:.016+.016*sst(c.z,.75,.45)+.012*sst(c.z,.95,.80)*sst(c.z,.5,.8),4,.016,5.,(1,1,.55)); ho.data.materials.append(st('Hose',kleid['hose'],sc=1.,rim=.4,lid=.42,amt=.6,dirt=kleid['hose'][1])); s.T.append((ho,.0022))
            stm=st('Stiefel',kleid['stiefel'],sc=1.6,rim=.5,lid=.72,amt=.5,dirt=kleid['stiefel'][1]); sl=shell(sk,name+'_Stiefel',lambda i,c: D[i].startswith(('calf','foot')) and .075<c.z<.42,lambda c:.016+.006*sst(c.z,.32,.42),6,.004,9.); sl.data.materials.append(stm); thick(sl,.008); s.T.append((sl,.0022))
            for q,s_ in(('l',1),('r',-1)):        # Schuh: glatte Huelle um den Fuss, keine Zehen
                pk=[c for i,c in enumerate(sk.co) if D[i] in('foot_'+q,'ball_'+q,'calf_'+q) and c.z<.115]; mi=sum(pk,Vector())/len(pk); bm=bmesh.new(); [bm.verts.new(c+(Vector((c.x-mi.x,c.y-mi.y,0)).normalized()*.014)+Vector((0,0,.008 if c.z>.03 else -.010))) for c in pk]; bmesh.ops.convex_hull(bm,input=bm.verts[:]); bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS'); bmesh.ops.subdivide_edges(bm,edges=bm.edges[:],cuts=2,use_grid_fill=True); [bmesh.ops.smooth_vert(bm,verts=bm.verts[:],factor=.5,use_axis_x=True,use_axis_y=True,use_axis_z=True) for _ in range(4)]; bmesh.ops.triangulate(bm,faces=bm.faces[:]); bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]); me=bpy.data.meshes.new('Schuh'); bm.to_mesh(me); bm.free(); so=bpy.data.objects.new(name+'_StiefelSchuh',me); bpy.context.scene.collection.objects.link(so); me.shade_smooth(); me.materials.append(stm); sk.bind(so,6,('foot_'+q,'ball_'+q,'calf_'+q)); s.T.append((so,.0022))
            P,N_,ax=ring_path(sk,(0,-.01,1.075),(0,0,1),64,.055,.5); g=band(name+'_Gurt',P,N_,ax,.075,.012,True,st('Gurt',kleid['stiefel'],sc=1.6,rim=.5,lid=.70)); sk.bind(g,6,('pelvis','spine_01')); s.T.append((g,.0016))
        # Haut nur dort, wo man sie sieht
        zeig=lambda i: D[i].startswith(('hand','index','middle','ring','pinky','thumb')) or (D[i].startswith('lowerarm') and am_arm(i,sk.co[i])>sa-.20) or (teile=='alles' and (D[i]=='neck_01' or D[i]=='head' or sk.co[i].z>1.50))
        haut=sub_mesh(ko,name+'_Haut',[i for i in range(len(sk.co)) if zeig(i)]); dichter(haut,2 if teile!='alles' else 1); hm=toon(f'{name}_HautM',*cols,t1=.34,t2=.05,soft=.018,brush=0,rim=.35,line_id=.15); haut.data.materials.append(hm); sk.arm(haut); haut.data.shade_smooth(); s.haut=haut; s.T.append((haut,.0015 if teile!='alles' else .0019)); Mensch.vorher(s) if Mensch.vorher else None; bpy.data.objects.remove(ko)
        s.p=Pose(rig); s.S=None; s.bild_={}
        if kopf:
            k,augen,S=baue_kopf({**sp,'haaransatz':sp.get('ansatz',ANSATZ),'kappe':sp.get('kappe',sp['haar'][1])}); s.S=S; s.kopf=k; s.augen=augen; an_knochen(k,rig); s.T.append((k,.0012)); [an_knochen(o,rig) for o in augen]; o=ohren(src,rig,S,cols); o.name=name+'_Ohren'
            h,A=baue_haare(S,sp['stil'],sp['haar'],sp.get('seed',3),name=name+'_Haare'); haar_vom_koerper(h,haut,A); an_knochen(h,rig); outline(h,.0015,vg='strich'); s.haar=h
            if sp.get('bart'): b=bart(S,sp['haar'],float(sp['bart']),True,sp.get('wange',False)); b.name=name+'_Bart'; an_knochen(b,rig); outline(b,.0012,vg='strich')
            umbenennen([(bpy.data.images,('GesichtBild','AugenBild','LochBild')),(bpy.data.materials,('Gesichtshaut','Auge','Ohrhaut')),(bpy.data.objects,('Kopf','Auge_l','Auge_r'))],name)
        for o,d in s.T:
            if 'rest' not in o.data.attributes: store_rest(o)
            outline(o,d)
        bpy.data.objects.remove(src)
        s.alles=[o for o in bpy.data.objects if o.name.startswith(name+'_') and o.type=='MESH']
    def gesicht(s,**k):
        """Gesicht neu zeichnen (nur wenn sich etwas geaendert hat)"""
        q=repr(sorted(k.items()));
        if s.bild_.get('k')==q: return
        s.bild_['k']=q; sp={**s.sp}; sp['nachher']=list(s.sp.get('nachher',()))+list(k.pop('extra',()))
        c,a,e,ir,l=Z.male(sp,**k); bild(s.name+'_GesichtBild',c,a,False); bild(s.name+'_AugenBild',e,ir,False); lochbild(s.name+'_LochBild',l,False)
    def stelle(s,ort,yaw=0.,nick=0.): s.rig.matrix_world=T_(*ort)@Matrix.Rotation(rad(yaw),4,'Z')@Matrix.Rotation(rad(nick),4,'X'); s.M=s.rig.matrix_world.copy(); s.Mi=s.M.inverted(); s.Ri=s.Mi.to_3x3()
    def an(s): s.p.apply()
    def zeigen(s,ja):
        for o in s.alles: o.hide_render=o.hide_viewport=not ja
def schal(m,farben,z=1.575,r=(.125,.118),d=.030,n=3,seed=2):
    """gewickeltes Tuch um den Hals aus mehreren Lagen"""
    mt=cloth_mat(m.name+'_SchalM',*farben,sc=1.4,rim=.5,lid=.80,amt=.5,dirt=farben[1]); O=[]; q=random.Random(seed)
    for k in range(n):
        P=[];R=[]; u=56; kx,ky=q.uniform(-.14,.14),q.uniform(-.05,.16); h_=z+(k-(n-1)/2)*d*.95
        for i in range(u+1):
            a=2*math.pi*i/u; e=1+.05*math.sin(3*a+k*2.); P.append(Vector((math.cos(a)*(r[0]+.012*(k%2))*e,math.sin(a)*(r[1]+.010*(k%2))*e-.018,h_+math.cos(a)*kx*.12+math.sin(a)*(.022+ky*.12)))); R.append(d*(.86+.16*math.sin(5*a+k*1.7)+.08*math.sin(11*a+k)))
        O.append(tube(P,R,mt,12,m.name+'_SchalRing',1.,cap=False))
    o=join(O,m.name+'_Schal'); store_rest(o); m.sk.bind(o,5,('spine_03','neck_01','clavicle')); outline(o,.0020); m.alles.append(o); return o
def staubtuch(m,farben):
    """Tuch vor Mund und Nase: spannt sich ueber die Nase, faellt vorn als Spitze auf den Hals. Regler 'Rede' und 'Atem'"""
    S=m.S; n=96; K=np.r_[np.linspace(0,1,26)]; mt=cloth_mat(m.name+'_StaubM',*farben,sc=2.2,rim=.5,lid=.84,amt=.45,dirt=farben[1]); V_=[]; VR=[]; VA=[]
    for u in K:      # u 0 oben, 1 unten
        W=[]
        for i in range(n):
            a=2*math.pi*i/n; az=min(a,2*math.pi-a); f=math.exp(-(az/.55)**2); zo=.335*f+.285*(1-f)-.07*sst(az,1.2,2.6); zu=-.16-.26*math.exp(-(az/.60)**2); z=zo+(zu-zo)*u; d=Vector((math.sin(a),-math.cos(a),0)); q=S.b.ray_cast(Vector((0,0,min(.98,max(.05,z))))+d*2,-d); rr=q[0].xy.length if q[0] else .2; rr=rr if z>.05 else max(.285,(rr+.012)*(1-.20*sst(.05-z,.05,.30))); W.append((a,z,rr))
        # gespanntes Tuch: konvexe Huelle in der Ebene
        ko=[max(W[(i+j)%n][2]*math.cos(2*math.pi*j/n) for j in range(-20,21)) for i in range(n)]; sp=[max(W[(i+j)%n][2]*math.cos(2*math.pi*j/n) for j in range(-5,6)) for i in range(n)]
        for i,(a,z,rr) in enumerate(W):
            az=min(a,2*math.pi-a); k=.45+.55*sst(z,.10,.24); r_=rr+(min(ko[i],rr+.05)*.5+sp[i]*.5-rr)*k+.012+.026*sst(.06-z,0,.2); fa=.010*math.sin(z*62+2.2*math.sin(a*1.)+1.3*math.cos(3*a))*sst(u,.10,.42)+.012*math.sin(7*a+z*9)*sst(u,.55,1.); r_+=fa; d=(math.sin(a),-math.cos(a)); V_.append((d[0]*r_,d[1]*r_+.0,z)); vo=math.exp(-(az/.62)**2)*math.exp(-((z-.10)/.13)**2); VR.append((0,-.016*vo,-.034*vo)); VA.append((0,-.012*math.exp(-(az/.5)**2)*math.exp(-((z-.17)/.10)**2),0))
    m_=len(K); F=[(j*n+(i+1)%n,j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n) for j in range(m_-1) for i in range(n)]; o=mesh_ob(m.name+'_Staubtuch',KO.welt(np.array(V_)),F); o.data.materials.append(mt); store_rest(o)
    o.shape_key_add(name='Basis'); 
    for nm,D_ in(('Rede',VR),('Atem',VA)): k=o.shape_key_add(name=nm); k.data.foreach_set('co',(KO.welt(np.array(V_)+np.array(D_))).astype(np.float32).ravel()); k.value=0
    an_knochen(o,m.rig); md=o.modifiers.new('Dicke','SOLIDIFY'); md.thickness=.0045; md.offset=1; outline(o,.0016); m.alles.append(o); m.tuch=o; return o
def haar_frei(m,x=(-.30,.30),z=(.33,.52),tiefe=-.05,halt=.35):
    """Straehnen, die vor den Augen haengen, verschwinden im Kopf"""
    o=m.haar; n=len(o.data.vertices); c=np.empty(n*3,np.float32); o.data.vertices.foreach_get('co',c); c=c.reshape(-1,3); h_=np.empty(n,np.float32); o.data.attributes['haart'].data.foreach_get('value',h_); q=h_.reshape(-1,8)[:,0]; st=np.r_[np.where(np.diff(np.r_[2.,q])<0)[0],len(q)]; L_=(c-np.array(NULL))/HOCH; w=0
    for a,b in zip(st[:-1],st[1:]):
        M_=L_[a*8:b*8].reshape(-1,8,3).mean(1); d=(M_[:,0]>x[0])&(M_[:,0]<x[1])&(M_[:,2]>z[0])&(M_[:,2]<z[1])&(M_[:,1]<tiefe)
        if d.any(): c[a*8:b*8]=np.array(NULL)+np.array([0,.02,.35])*HOCH; w+=1
    o.data.vertices.foreach_set('co',c.ravel()); o.data.update(); return w
# ---- Steckbriefe
BARTW=lambda c: FI.BARTGRUND3(c)
V7=[g for g in FI.G if g['nr']==7][0]; V10=[g for g in FI.G if g['nr']==10][0]
LEHRER=dict(nr=201,name='Der Lehrer',stil='grau',haar=('#f7f3ee','#d3cdd6','#8a8299','#ffffff'),haut=FI.HELL,form=dict(w=FI.kin(1.03,1.0),hohl=.020,wange=.012),bart=.72,wange=True,kappe='#a89a9c',vorher=[BARTW('#c9c2cc')],
 auge=dict(xi=.064,xo=.228,hu=.036,hl=.018,zi=.420,zo=.428,iris=(.0265,.0315),farbe=('#2a3c34','#7aa88a','#e6f8dc'),wimper=.0120,spitzen=0,iz=0,licht=1.2),braue=dict(P=((.036,.470),(.100,.490),(.178,.494),(.262,.462)),d=.036,farbe='#dcd6de',zacken=5),tief=.9,hoehle=.45,
 mund=dict(P=((-.056,.149),(-.03,.1515),(0,.1500),(.03,.1515),(.056,.149)),d=.0060,lippe=.3),nachher=[FI.linien([[(.082,.262),(.112,.222),(.118,.180)],[(.236,.412),(.266,.400)],[(.238,.424),(.268,.424)],[(.236,.402),(.262,.382)],[(.02,.585),(.09,.592),(.16,.580)],[(.02,.625),(.08,.632),(.14,.622)],[(.03,.552),(.08,.556),(.13,.548)]],.0034)])
JOSS=dict(nr=202,name='Joss',stil='jung',haar=('#8a5a3c','#4c2c2a','#22121a','#d09a66'),haut=FI.HELL,form=V10['form'],auge=dict(xi=.056,xo=.232,hu=.054,hl=.026,zi=.408,zo=.428,iris=(.040,.049),farbe=('#4a2408','#d88a2a','#ffe2a0'),wimper=.0140,ecke=.018,spitzen=2,licht=1.25,iz=.001,pupille=.36),braue=dict(P=((.050,.512),(.108,.524),(.178,.520),(.246,.494)),d=.024,farbe='#5a3626',zacken=3),hoehle=.3,mund=V10['mund'],nachher=[])
ICH=dict(haut=FI.HELL,haar=('#111','#111','#111','#111'))
KL_LEHRER=dict(aermel=('#8d8478','#4b4352','#231d30'),weste=('#4f5a52','#26303a','#10161f'),hose=('#4a4148','#271f2d','#120d18'),stiefel=('#5a3a2c','#2b1a20','#130b12'),binde=('#cfc2ac','#84727a','#453850'))
KL_JOSS=dict(aermel=('#7b3c34','#3d1a2a','#1b0c18'),weste=('#57493a','#2c2230','#140f1a'),hose=('#3a3644','#1e1a2a','#0e0b16'),stiefel=('#3c2a28','#1e131b','#0e080d'),binde=('#b8a98e','#6f5f6a','#3a2f44'))
KL_ICH=dict(aermel=('#39496a','#1c2342','#0c0f22'),weste=('#4f5a52','#26303a','#10161f'),hose=('#3a3644','#1e1a2a','#0e0b16'),stiefel=('#3c2a28','#1e131b','#0e080d'),binde=('#d6cab4','#8b7a80','#4a3d54'),saum=.66)
TUCH_ROT=('#a8483a','#5a2030','#280e1e'); TUCH_SAND=('#b89a72','#6a4f4c','#33253a')
def lehrer():
    m=Mensch('Lehrer',LEHRER,KL_LEHRER,dict(weight=.45,muscle=.45)); schal(m,('#6d7f86','#343f55','#171b2c')); k=m.rig.data.bones['lowerarm_l'].head_local; h_=m.rig.data.bones['hand_l'].head_local; r=k.lerp(h_,.35); mit_blut(m.aer.data.materials[0],[(r.x,r.y,r.z,.13),(k.x,k.y,k.z+.05,.10)]); return m
def brandmal(m,q='r',gr=.062):
    """frisches Brandzeichen auf der Handflaeche (eigene Zeichnung), Rand geroetet"""
    g=m.p.g[q]; mt=m.haut.data.materials[0]; n=NT(mt.node_tree); at=n.add('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']; o=g['o']-g['n']*.036 if (g['n'].length>.5) else g['o']; d=n.add('ShaderNodeVectorMath',operation='SUBTRACT',i={0:at,1:tuple(o)}).outputs[0]; dot=lambda v: n.add('ShaderNodeVectorMath',operation='DOT_PRODUCT',i={0:d,1:tuple(v)}).outputs['Value']
    u,v,w=dot(g['a']),dot(g['f']),dot(g['n']); uv=n.add('ShaderNodeCombineXYZ',i={0:n.math('ADD',n.math('DIVIDE',u,gr),.5),1:n.math('ADD',n.math('DIVIDE',v,gr),.5)}).outputs[0]; im=bpy.data.images.load(f'{WD}/tex/brand.png',check_existing=True); im.colorspace_settings.name='Non-Color'; tx=n.add('ShaderNodeTexImage',image=im,extension='CLIP',interpolation='Cubic'); n.l.new(uv,tx.inputs[0]); vorn=n.step(w,-.012,-.004,0,1); k=n.math('MULTIPLY',tx.outputs[0],vorn); r=n.math('SQRT',n.math('ADD',n.math('MULTIPLY',u,u),n.math('MULTIPLY',v,v))); rot=n.math('MULTIPLY',n.step(r,gr*.34,gr*.66,.55,0.),vorn)
    for e in [x for x in n.n if x.type=='EMISSION']:
        c=e.inputs[0]
        if c.links: s_=c.links[0].from_socket; a=n.mix(rot,s_,n.mix(.55,s_,hexc('#c8302a'),'MIX')); n.l.new(n.mix(k,a,hexc('#5a1210')),c)
def joss():
    m=Mensch('Joss',JOSS,KL_JOSS,dict(weight=.45,muscle=.55)); brandmal(m); staubtuch(m,TUCH_SAND); schal(m,('#8a6f54','#47323e','#20162a'),1.57,(.128,.120),.030,2,5); print('Straehnen weg',haar_frei(m)); return m
def ich(): return Mensch('Ich',ICH,KL_ICH,dict(muscle=.55,weight=.5),teile='arme',kopf=False)
