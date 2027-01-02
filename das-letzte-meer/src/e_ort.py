"""Film „Papa hat sie VERGESSEN“: runder Leuchtturm. Regale voller leuchtender Glaeser bis unter die Kuppel, Wendeltreppe an der Wand, Theke, grosse Linse. Blick nach +y, rechts = +x. Mitte (0,1.2)"""
from l_ort import *
import l_ort as LO, d_raum as DR
CY=1.2; RW=3.10; RA,RB=2.84,3.08; ZK=8.25          # Wand, Regal innen/aussen, Hoehe der Galerie
RINGE=[.42+.44*k for k in range(18)]; NS=12; VS=3   # Regalboeden, Felder je Ring, Feld mit der Vitrine (90 bis 120 Grad)
VIT=dict(x0=-1.52,x1=.02,y=3.66,z=1.27,T=.30); TI_=(-.98,1.72,.80,.27); SITZ=55.
pol_=lambda a,r,z=0.: V(r*math.cos(rad(a)),CY+r*math.sin(rad(a)),z)
STUFE=.17; stufe_w=lambda k: 80.-10.*k-5.; stufe_z=lambda k: STUFE*(k+1)
def bogenbrett(a0,a1,r0,r1,z,d,mat,n=None,seed=0):
    """gebogenes Brett; Maserung folgt dem Bogen"""
    n=n or max(2,int(abs(a1-a0)/5)); V_=[];RE=[]; rm=(r0+r1)/2; q=random.Random(seed*31+int(z*97)); off=q.uniform(0,40)
    for i in range(n+1):
        a=rad(a0+(a1-a0)*i/n)
        for r,h in((r0,d/2),(r1,d/2),(r1,-d/2),(r0,-d/2)): V_.append((r*math.cos(a),CY+r*math.sin(a),z+h)); RE.append((a*rm+off,r+off*.3,h))
    F=[(i*4+k,i*4+(k+1)%4,(i+1)*4+(k+1)%4,(i+1)*4+k) for i in range(n) for k in range(4)]+[(0,1,2,3),(n*4+3,n*4+2,n*4+1,n*4)]
    o=mesh_ob('BB',V_,F,False); o.data.materials.append(mat); at=o.data.attributes.new('rest','FLOAT_VECTOR','POINT'); at.data.foreach_set('vector',np.array(RE,np.float32).ravel()); at=o.data.attributes.new('ton','FLOAT','POINT'); at.data.foreach_set('value',np.full(len(V_),q.random(),np.float32)); return o
def frei(j,z,h=.30):
    """Feld j (je 30 Grad) auf Hoehe z: steht die Treppe oder die Vitrine im Weg?"""
    return not(j==VS and .95<z<2.95) and not(j in(7,8,9,10) and z<3.3)
# ---------------------------------------------------------------- Glaeser im Regal: ein Netz je Feld
WERT={}
def glasstoff():
    """leuchtende Erinnerung im Glas: unten Glut, oben leeres Glas, heller Rand; ton = eigene Farbe und eigenes Flackern"""
    m=mat_new('EGlasM'); n=NT(m.node_tree); at=n.add('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']; x,y,z=n.add('ShaderNodeSeparateXYZ',i={0:at}).outputs; ton=n.add('ShaderNodeAttribute',attribute_name='ton').outputs['Fac']; lw=n.add('ShaderNodeLayerWeight',i={'Blend':.5}).outputs['Facing']
    ze=n.add('ShaderNodeValue'); ze.name='Zeit'; he=n.add('ShaderNodeValue'); he.name='Hell'; he.outputs[0].default_value=1.; WERT['zeit'],WERT['hell']=ze,he
    f2=n.math('FRACT',n.math('MULTIPLY',ton,7.31)); f3=n.math('FRACT',n.math('MULTIPLY',ton,13.7)); nz=n.add('ShaderNodeTexNoise',i={'Vector':n.add('ShaderNodeCombineXYZ',i={0:n.math('ADD',x,n.math('MULTIPLY',ton,50.)),1:y,2:n.math('SUBTRACT',n.math('MULTIPLY',z,1.),n.math('MULTIPLY',ze.outputs[0],.10))}).outputs[0],'Scale':5.,'Detail':2.}).outputs[0]
    fuell=n.math('ADD',n.math('ADD',.42,n.math('MULTIPLY',f2,.34)),n.math('MULTIPLY',n.math('SUBTRACT',nz,.5),.22)); drin=n.step(n.math('SUBTRACT',fuell,z),-.01,.02,0,1)
    c1=n.mix(n.step(ton,.70,.701,0,1),hexc('#ffb52e'),hexc('#ff7f6a')); c1=n.mix(n.step(ton,.82,.821,0,1),c1,hexc('#5fd0d8')); c1=n.mix(n.step(ton,.93,.931,0,1),c1,hexc('#c79aff')); c2=n.mix(1.,c1,hexc('#9a4a3a'),'MULTIPLY'); kern=n.math('ADD',n.math('SUBTRACT',1.,lw),n.math('MULTIPLY',n.math('SUBTRACT',nz,.5),.9))
    c=n.mix(n.step(kern,.34,.38,0,1),c2,c1); c=n.mix(n.step(kern,.80,.84,0,.85),c,n.mix(.72,c1,hexc('#fff8e0'))); leer_=n.mix(n.step(lw,.55,.60,0,1),hexc('#2c3050'),hexc('#6a86a8')); leer_=n.mix(n.step(lw,.80,.83,0,1),leer_,hexc('#c8dcf0'))
    fl=n.math('ADD',.86,n.math('MULTIPLY',n.add('ShaderNodeMath',operation='SINE',i={0:n.math('ADD',n.math('MULTIPLY',ze.outputs[0],n.math('ADD',1.5,n.math('MULTIPLY',f3,2.5))),n.math('MULTIPLY',ton,60.))}).outputs[0],.14)); st_=n.math('MULTIPLY',n.math('MULTIPLY',fl,n.math('ADD',.72,n.math('MULTIPLY',f3,.5))),he.outputs[0])
    e1=n.add('ShaderNodeEmission',i={'Color':c}); n.l.new(st_,e1.inputs[1]); e2=n.add('ShaderNodeEmission',i={'Color':leer_,'Strength':.55}); mx=n.add('ShaderNodeMixShader',i={0:drin,1:e2.outputs[0],2:e1.outputs[0]}); n.add('ShaderNodeOutputMaterial',i={0:mx.outputs[0]}); a=n.add('ShaderNodeOutputAOV'); a.aov_name='ID'; a.inputs[1].default_value=.46; return m
PROF=[(.62,0.),(.96,.03),(1.,.10),(1.,.66),(.93,.76),(.66,.84),(.62,.90),(.72,.93),(.72,.97)]; NG=12
DECK=[(.80,.945),(.84,.96),(.84,1.05),(.70,1.10),(.18,1.11),(.18,1.18),(.0,1.20)]
SCH=[(.62,0.),(.96,.03),(1.,.10),(1.,.24)]
def _dreh_np(prof,n=NG,zack=None):
    a=np.linspace(0,2*np.pi,n,endpoint=False); P=np.array(prof); V_=np.stack([np.outer(P[:,0],np.cos(a)),np.outer(P[:,0],np.sin(a)),np.repeat(P[:,1:2],n,1)],-1).reshape(-1,3); F=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(prof)-1) for i in range(n)]; return V_,np.array(F)
G0,G1,G2=_dreh_np(PROF),_dreh_np(DECK),_dreh_np(SCH); ZET=(np.array([(.62*math.sin(a)*1.03,-math.cos(a)*1.03,z) for z in(.30,.56) for a in(-.62,-.2,.2,.62)])*np.array([1.6,1.,1.]),np.array([(0,1,5,4),(1,2,6,5),(2,3,7,6)]))
GL=[]                      # alle Glaeser: (Ort, Breite, Hoehe, Ring, Feld)
def _netz(name,T,mats):
    """T: [(Punkte, Flaechen, Stoffnummer, rest, ton)]"""
    V_=np.concatenate([t[0] for t in T]); o0=np.cumsum([0]+[len(t[0]) for t in T]); F=np.concatenate([t[1]+k for t,k in zip(T,o0)]); me=bpy.data.meshes.new(name); me.vertices.add(len(V_)); me.vertices.foreach_set('co',V_.astype(np.float32).ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index',F.astype(np.int32).ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start',np.arange(0,F.size,4,dtype=np.int32)); me.polygons.foreach_set('loop_total',np.full(len(F),4,np.int32)); [me.materials.append(m) for m in mats]; me.polygons.foreach_set('material_index',np.concatenate([np.full(len(t[1]),t[2],np.int32) for t in T])); me.polygons.foreach_set('use_smooth',np.ones(len(F),bool)); at=me.attributes.new('rest','FLOAT_VECTOR','POINT'); at.data.foreach_set('vector',np.concatenate([t[3] for t in T]).astype(np.float32).ravel()); at=me.attributes.new('ton','FLOAT','POINT'); at.data.foreach_set('value',np.concatenate([np.full(len(t[0]),t[4],np.float32) for t in T])); me.update(calc_edges=True); o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o); return o
def glaeser():
    gm=glasstoff(); de=[toon('EDeckel','#8a5a3a','#4a3038','#241826',brush=.2,rim=.4,line_id=.47),toon('EDeckelM','#c89a4a','#6a4638','#2e1e2a',brush=.15,rim=.7,spec=.2,line_id=.47)]; pa=toon('EZettelM','#ecdcb8','#a08a88','#54465e',brush=.2,rim=.1,line_id=.48); sm=mat_new('EScherbeM'); n=NT(sm.node_tree); lw=n.add('ShaderNodeLayerWeight',i={'Blend':.5}).outputs['Facing']; e=n.add('ShaderNodeEmission',i={'Color':n.mix(n.step(lw,.5,.55,0,1),hexc('#3a4468'),hexc('#b8cce8')),'Strength':.7}); n.add('ShaderNodeOutputMaterial',i={0:e.outputs[0]}); a=n.add('ShaderNodeOutputAOV'); a.aov_name='ID'; a.inputs[1].default_value=.46
    q=np.random.RandomState(11); FE={}
    for k,zb in enumerate(RINGE):
        for j in range(NS):
            if not frei(j,zb): continue
            T=[];S_=[]; a=j*30+2.6
            while a<j*30+27.4:
                r=q.uniform(.060,.088); w=math.degrees(r/2.95); a+=w
                if a+w>j*30+28.0: break
                if q.rand()<.07: a+=w+.8; continue
                h=q.uniform(.20,.34) if r<.075 else q.uniform(.22,.30); rr=2.955+q.uniform(-.018,.018); c=pol_(a,rr,zb+.0175); ton=q.rand(); dr=rad(a+90+q.uniform(-14,14)); cs_,sn_=math.cos(dr),math.sin(dr); R=np.array([[cs_,-sn_,0],[sn_,cs_,0],[0,0,1]]); sc_=np.array([r,r,h]); f=lambda P: (P*sc_)@R.T+np.array(tuple(c)); T+=[(f(G0[0]),G0[1],0,G0[0],ton),(f(G1[0]),G1[1],1+(q.rand()<.4),G1[0]*np.array([r,r,h]),ton)]
                if q.rand()<.8: T.append((f(ZET[0]),ZET[1],3,ZET[0]*.2+ton*9,ton))
                g2=G2[0].copy(); g2[-NG:,2]+=q.uniform(-.14,.16,NG); S_.append((f(g2),G2[1],0,g2,ton)); GL.append((tuple(c),r,h,k,j,ton)); a+=w+q.uniform(.15,.7)
            if T: o=_netz(f'EGlas_{k}_{j}',T,[gm,de[0],de[1],pa]); o.visible_shadow=False; b=_netz(f'EBruch_{k}_{j}',S_,[sm]); b.visible_shadow=False; b.hide_render=b.hide_viewport=True; FE[k,j]=(o,b); outline(o,.0024) if k<4 else 0
    return FE
def regale():
    W=[]; m=hm('theke'); sp=hm('spant')
    for k,zb in enumerate(RINGE):
        for j in range(NS):
            if frei(j,zb): W.append(bogenbrett(j*30+.3,j*30+29.7,RA,RB,zb,.035,m,seed=j+k*13))
    for j in range(NS):
        for z0,z1 in(((.0,2.0),(2.0,4.1),(4.1,6.2),(6.2,ZK)) if j not in(VS,VS+1,8,9,10) else ((3.15,4.6),(4.6,6.4),(6.4,ZK)) if j in(8,9,10) else ((.0,1.08),(2.90,4.6),(4.6,6.4),(6.4,ZK))):
            p=pol_(j*30,2.955); W.append(brett(z1-z0,.27,.045,sp,lage(p.x,p.y,(z0+z1)/2,(0,0,1),(math.cos(rad(j*30)),math.sin(rad(j*30)),0)),n=8,m=3))
    ob_(W,'ERegal',.0030)
def wand():
    n_=72; V_=[];RE=[]; zs=np.linspace(-.05,10.2,24)
    for z in zs:
        for i in range(n_+1): a=2*math.pi*i/n_; V_.append((RW*math.cos(a),CY+RW*math.sin(a),z)); RE.append((a*RW,z,0))
    o=mesh_ob('EWand',V_,[(j*(n_+1)+i,(j+1)*(n_+1)+i,(j+1)*(n_+1)+i+1,j*(n_+1)+i+1) for j in range(len(zs)-1) for i in range(n_) if not(zs[j]<3.2 and 228<(i+.5)*360/n_<312)])
    def fn(n):
        at=n.add('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']; b=n.add('ShaderNodeTexBrick',i={'Vector':at,'Color1':hexc('#54506e'),'Color2':hexc('#464264'),'Mortar':hexc('#211d36'),'Scale':1.,'Mortar Size':.010,'Brick Width':.46,'Row Height':.20}); a=n.add('ShaderNodeTexNoise',i={'Vector':at,'Scale':3.,'Detail':5.}).outputs[0]; return n.mix(n.step(a,.50,.60,0,.35),b.outputs[0],hexc('#34304e'))
    o.data.materials.append(toon('EWandM','#54506e','#2c2846','#151226',brush=.2,brush_scale=3,rim=.1,base_fn=fn,line_id=.24)); at=o.data.attributes.new('rest','FLOAT_VECTOR','POINT'); at.data.foreach_set('vector',np.array(RE,np.float32).ravel()); return o
def boden():
    W=[]; q=random.Random(2); x=-RW
    while x<RW-.03: b=min(q.uniform(.17,.23),RW-x); xm=x+b/2; l=math.sqrt(max(.05,RW**2-xm**2)); W.append(brett(2*l,b-.008,.05,hm('diele'),lage(xm,CY,-.018+q.uniform(-.002,.002),(0,1,0),(1,0,0)),n=max(4,int(l*7)),m=4,krumm=.006)); x+=b
    ob_(W,'EBoden')
    import cv2; h=1100; p=np.zeros((h,h,3),np.float32)+rgb_('#1f2d5a'); Y,X=np.mgrid[0:h,0:h].astype(np.float32); x=(X-h/2)/(h/2); y=(Y-h/2)/(h/2); r=np.hypot(x,y); w=np.arctan2(x,-y); za=np.abs(((w/math.pi*18)%1)-.5)*2; p[(r>.80)&(r<.93)]=rgb_('#8a2f30'); p[(r>.82)&(r<.91)&((r-.82)/.09<za)]=rgb_('#e2b04a'); [p.__setitem__((r>a)&(r<b),rgb_('#e2c48a')) for a,b in((.785,.80),(.93,.945),(.30,.312),(.60,.612))]
    for k,(L_,br,c1,c2) in enumerate(((.56,.10,'#b0562c','#7a2f30'),(.76,.15,'#f0cf86','#c08a3a'))):
        for i in range(8 if k==0 else 4): a=i*math.pi/(4 if k==0 else 2)+(math.pi/8 if k==0 else 0); u=x*math.sin(a)-y*math.cos(a); v=x*math.cos(a)+y*math.sin(a); g=np.where(u<br,u,br*(L_-u)/(L_-br)); m=(u>0)&(u<L_)&(np.abs(v)<g); p[m&(v<0)]=rgb_(c1); p[m&(v>=0)]=rgb_(c2)
    rn=np.random.default_rng(3); p*=(.84+.22*cv2.resize(rn.random((h//5,h//3)).astype(np.float32),(h,h),interpolation=cv2.INTER_LINEAR))[...,None]; im=AK.bild('ETeppich',np.clip(p,0,1)[::-1],np.ones((h,h),np.float32),True); V_=[(0,CY-.55,.030)];U=[(.5,.5,0)];F=[]; nr,na=16,72; R0=1.42
    for j in range(1,nr+1):
        for i in range(na): a=2*math.pi*i/na; rr=R0*j/nr; xx,yy=rr*math.cos(a),rr*math.sin(a); V_.append((xx,CY-.55+yy,.022+.008*math.sin(xx*5+yy*3)+(.006 if j<nr else -.012))); U.append((.5+.5*j/nr*math.cos(a),.5+.5*j/nr*math.sin(a),0))
    F=[(0,1+i,1+(i+1)%na) for i in range(na)]+[(1+(j-1)*na+i,1+j*na+i,1+j*na+(i+1)%na,1+(j-1)*na+(i+1)%na) for j in range(1,nr) for i in range(na)]; o=mesh_ob('ETeppich',V_,F); o.data.materials.append(bildstoff('ETeppichM',im,('#1f2d5a','#141a40','#0a0c24'),.36)); at=o.data.attributes.new('uv','FLOAT_VECTOR','POINT'); at.data.foreach_set('vector',np.array(U,np.float32).ravel()); store_rest(o); return o
def treppe():
    W=[]; m=hm('tisch'); sp=hm('spant'); N=47; r0,r1=2.03,2.82
    for k in range(N): a=stufe_w(k); W.append(bogenbrett(a+5.6,a-5.6,r0,r1,stufe_z(k)-.025,.05,m,3,seed=k+500)); W.append(bogenbrett(a+5.2,a+4.0,r0+.03,r1,stufe_z(k)-.05-STUFE/2+.02,STUFE-.05,sp,2,seed=k+700)) if k<3 else 0
    K=lambda r,dz,a0=-.3: [tuple(pol_(80-10*u,r,STUFE*(u+.5)+dz)) for u in np.arange(a0,N,.5)]
    W.append(rohr(K(r0+.05,-.13,.2),.050,sp,8,'Wange',1.)); se=[]
    for k in range(7,N,3): a=stufe_w(k); p=pol_(a,r0+.05,stufe_z(k)); W.append(rohr([tuple(p),tuple(p+V(0,0,.45)),tuple(p+V(0,0,.86))],[.026,.020,.028],sp,8)); W.append(dreh('K',[(.001,.84),(.034,.86),(.040,.89),(.030,.925),(.001,.935)],hm('tisch'),10)); W[-1].data.transform(T_(*p))
    L_=[]
    for k in range(7,N-3,3):
        for u in np.linspace(0,1,7)[:-1]: kk=k+3*u; L_.append(tuple(pol_(80-10*kk-5,r0+.05,STUFE*(kk+1)+.80-.16*math.sin(math.pi*u))))
    ob_(W,'ETreppe',.0032); ob_([rohr(L_,.016,stoff('seil'),7)],'ETau',.002)
def vitrine():
    v=VIT; W=[]; m=hm('theke'); sp=hm('spant'); xm,B=(v['x0']+v['x1'])/2,v['x1']-v['x0']
    for z in(v['z']-.02,v['z']+.66): W.append(brett(B,v['T'],.045,hm('tisch'),lage(xm,v['y'],z-.0025,(1,0,0),(0,1,0)),n=12))
    for s in(-1,1): W.append(brett(1.95,.10,.07,sp,lage(xm+s*(B/2+.02),v['y']-.02,.97,(0,0,1),(0,1,0)),n=8)); W.append(brett(.24,.05,.05,sp,lage(xm+s*(B/2-.06),v['y']-.02,v['z']-.10,(s*.7,0,-1),(0,1,0)),n=2))
    for k in range(5): W.append(brett(B+.02,.15,.03,m,lage(xm,v['y']+.17,v['z']-.05+.16*(k+.5),(1,0,0),(0,0,1)),n=10))
    W.append(brett(B,.35,.03,m,lage(xm,v['y']+.02,.62,(1,0,0),(0,1,0)),n=10)); W.append(brett(B,.35,.03,m,lage(xm,v['y']+.02,.20,(1,0,0),(0,1,0)),n=10)); ob_(W,'EVitrine'); q=random.Random(6); F=[]; C=['#3f7a5a','#b0662c','#6a4a9a','#2f6a86','#a83a3a','#c79a3a']
    for z in(.215,.635,v['z']+.663):
        x=v['x0']+.10
        while x<v['x1']-.08: r=q.uniform(.035,.055); F.append(flasche(x,v['y']+q.uniform(-.05,.04),z,q.choice(C),q.uniform(.17,.27),r)); x+=2*r+q.uniform(.02,.07)
    ob_(F,'EFlaschen',.0018)
def theke_links(LI):
    """lange Theke an der linken Wand: Waage, Trichter, offenes Buch mit Feder, Kerzen"""
    x,y0,y1,h=-2.34,.15,2.25,.98; O=[]; k=y0
    while k<y1-.05: O.append(brett(h-.10,.19,.04,hm('theke'),lage(x+.26,k+.10,(h-.1)/2,(0,0,1),(0,1,0)),n=5)); k+=.20
    for s in range(3): O.append(brett(y1-y0+.16,.20,.055,hm('tisch'),lage(x-.17+s*.205,(y0+y1)/2,h-.025,(0,1,0),(1,0,0)),n=14,krumm=.008))
    O+=[brett(.56,h-.10,.04,hm('theke'),lage(x,y,(h-.1)/2,(1,0,0),(0,0,1)),n=5) for y in(y0+.02,y1-.02)]; O+=[brett(y1-y0,.06,.05,hm('spant'),lage(x+.295,(y0+y1)/2,z,(0,1,0),(0,0,1)),n=12,m=3) for z in(.10,.55,h-.11)]; ob_(O,'ETheke')
    me=stoff('messing'); W=[dreh('F',[(.001,0),(.095,0),(.10,.012),(.06,.022),(.016,.035),(.012,.10),(.016,.30),(.010,.42),(.020,.44),(.001,.46)],me,22),rohr([(0,-.24,.405),(0,0,.425),(0,.24,.445)],[.008,.012,.008],me,8)]
    for s,dz in((-1,-.02),(1,.02)):
        W+=[rohr([(0,s*.24,.425+dz),(math.cos(a)*.072,s*.24+math.sin(a)*.072,.185+dz)],.0028,me,5) for a in(.3,2.4,4.5)]; W.append(bewegt(dreh('S',[(.001,0),(.05,.006),(.082,.030),(.078,.032),(.048,.011),(.001,.006)],me,20),T_(0,s*.24,.160+dz)))
    w=ob_(W,'EWaage',.0018); w.location=(x+.05,1.42,h); pa=bpy.data.materials['EZettelM']; b=ob_([bewegt(blatt('B',pa,Matrix(),.20,.28,.02,8,8),T_(s*.103,0,.045)@Matrix.Rotation(rad(-s*7),4,'Y')) for s in(-1,1)]+[brett(.43,.30,.03,stoff('leder'),lage(0,0,.018),n=4)],'EBuch',.0016); b.matrix_world=T_(x+.10,.72,h)@Matrix.Rotation(rad(72),4,'Z'); K=kerze(.17,.024,'EKerze0'); K.location=(x+.16,1.80,h); LI.dazu((x+.16,1.80,h+.182)); K=kopie(K); K.location=(x+.18,.36,h); K.scale=(1,1,.7); LI.dazu((x+.18,.36,h+.128))
def tischchen():
    x,y,h,r=TI_; O=[dreh('P',[(.001,h-.045),(r-.01,h-.045),(r,h-.032),(r,h-.010),(r-.012,h),(.001,h)],hm('tisch'),36),dreh('S',[(.16,0),(.17,.02),(.10,.05),(.045,.10),(.034,.30),(.055,.42),(.034,.55),(.045,h-.10),(.12,h-.045)],hm('spant'),20)]; o=ob_(O,'ETischchen',.0030); o.location=(x,y,0); return o
def kuppel():
    """Galerie, Fenster, grosse Linse, Dach"""
    W=[bogenbrett(a,a+30,1.55,3.08,ZK,.06,hm('diele'),seed=int(a)) for a in range(0,360,30)]+[bogenbrett(a,a+30,1.50,1.62,ZK-.02,.14,hm('spant'),seed=int(a)+3) for a in range(0,360,30)]; ob_(W,'EGalerie',.004); G=[]; ei=toon('EEisen','#4a5270','#232840','#0e1020',rim=.7,spec=.2,brush=.2,line_id=.55)
    for k in range(12): p=pol_(k*30+15,2.9); G.append(rohr([(p.x,p.y,ZK),(p.x,p.y,10.1)],.055,ei,8)); q=pol_(k*30+15,.25,11.9); G.append(rohr([(p.x,p.y,10.1),tuple(p.lerp(q,.5)+V(0,0,.75)),tuple(q)],[.05,.05,.04],ei,8))
    for z in(8.35,9.2,10.1): G.append(rohr([tuple(pol_(a,2.9,z)) for a in range(0,361,10)],.045,ei,8))
    ob_(G,'EKuppel',.004); d=dreh('EDach',[(3.0,10.1),(2.4,11.0),(1.3,11.7),(.01,12.0)],toon('EDachM','#3a4262','#1c2038','#0c0e1c',brush=.2,rim=.3,line_id=.22),36); d.location=(0,CY,0); store_rest(d)
    m=mat_new('ELinseM'); n=NT(m.node_tree); ge=n.add('ShaderNodeTexCoord').outputs['Object']; lw=n.add('ShaderNodeLayerWeight',i={'Blend':.5}).outputs['Facing']; v=n.add('ShaderNodeValue'); v.name='Glut'; WERT['linse']=v; c=n.mix(n.step(lw,.30,.34,0,1),hexc('#fff6d0'),hexc('#ffc04a')); c=n.mix(n.step(lw,.72,.76,0,1),c,hexc('#e07a2a')); k_=n.mix(n.step(lw,.45,.50,0,1),hexc('#3a5078'),hexc('#8fb0d8')); mx=n.mix(v.outputs[0],k_,c); e=n.add('ShaderNodeEmission',i={'Color':mx}); n.l.new(n.math('ADD',.7,n.math('MULTIPLY',v.outputs[0],1.6)),e.inputs[1]); n.add('ShaderNodeOutputMaterial',i={0:e.outputs[0]}); a=n.add('ShaderNodeOutputAOV'); a.aov_name='ID'; a.inputs[1].default_value=.03
    P=[(.001,0)]+[(.62*math.sin(math.pi*u)**.6*(1 if i%2 else .86)+.02,1.5*u) for i,u in enumerate(np.linspace(.06,.94,19))]+[(.001,1.5)]; l=dreh('ELinse',P,m,28); l.location=(0,CY,8.75); store_rest(l); outline(l,.006); l.visible_shadow=False; f=ob_([rohr([(.70*math.cos(a),.70*math.sin(a),0),(.74*math.cos(a),.74*math.sin(a),.8),(.70*math.cos(a),.70*math.sin(a),1.55)],.03,stoff('messing'),8) for a in np.arange(0,6.28,math.pi/3)]+[rohr([(.72*math.cos(a),.72*math.sin(a),z) for a in np.linspace(0,6.2832,37)],.035,stoff('messing'),8) for z in(0,1.55)]+[rohr([(1.55*math.cos(a),1.55*math.sin(a),-.5),(.72*math.cos(a),.72*math.sin(a),0)],.035,ei,8) for a in(.5,2.07,3.64,5.21)],'ELinsenkorb',.004); f.location=(0,CY,8.75); return l
# ---------------------------------------------------------------- Die grossen Glaeser, die man anfasst
class Glas:
    """Glas mit Buegeldeckel, Inhalt (Fuellhoehe, Bild) und Zettel. Ursprung: Boden Mitte; Zettel schaut nach -y"""
    R,H=.072,.235
    def __init__(s,name,zettel=None,bild=None,farbe='gold',staub=False):
        s.name=name; R,H=s.R,s.H; s.M=Matrix(); me=stoff('messing'); m=bpy.data.materials.get('EKlarM')
        if not m: m=mat_new('EKlarM'); n=NT(m.node_tree); lw=n.add('ShaderNodeLayerWeight',i={'Blend':.5}).outputs['Facing']; x,y,z=n.add('ShaderNodeSeparateXYZ',i={0:n.add('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']}).outputs; gl=n.step(n.math('ABSOLUTE',n.math('SUBTRACT',n.math('DIVIDE',x,R),-.55)),.07,.09,1,0); em=n.add('ShaderNodeEmission',i={'Color':n.mix(n.step(lw,.72,.76,0,1),hexc('#a8c4e8'),hexc('#f4faff')),'Strength':1.05}); tr=n.add('ShaderNodeBsdfTransparent',i={0:(.93,.96,1,1)}); mx=n.add('ShaderNodeMixShader',i={0:n.math('MAXIMUM',n.step(lw,.60,.66,.06,.85),n.math('MULTIPLY',gl,.42)),1:tr.outputs[0],2:em.outputs[0]}); n.add('ShaderNodeOutputMaterial',i={0:mx.outputs[0]}); m.surface_render_method='BLENDED'; m.use_backface_culling=True
        s.g=dreh(name+'Klar',[(.001,0.),(R*.9,.002),(R,.012),(R,H*.72),(R*.95,H*.79),(R*.74,H*.86),(R*.72,H*.92),(R*.80,H*.94),(R*.80,H*.97)],m,32); store_rest(s.g); s.g.visible_shadow=False
        O=[rohr([(R*.99*math.cos(a),R*.99*math.sin(a),.008) for a in np.linspace(0,6.2832,33)],.0035,me,6),rohr([(R*.80*math.cos(a),R*.80*math.sin(a),H*.95) for a in np.linspace(0,6.2832,33)],.0040,me,6),rohr([(0,R*.80,H*.90),(0,R*1.02,H*.93),(0,R*.98,H*1.0)],.0035,me,6)]; s.ri=ob_(O,name+'Ring',.0011); D=[dreh('D',[(.001,0),(R*.84,0),(R*.86,.006),(R*.84,.014),(R*.60,.022),(.012,.026),(.010,.032),(.014,.040),(.010,.048),(.001,.050)],toon('EPorz','#f4ead8','#b49a9a','#5a4862',rim=.6,spec=.3,brush=.05,line_id=.49) if 'EPorz' not in bpy.data.materials else bpy.data.materials['EPorz'],26),rohr([(R*.66*math.cos(a),R*.66*math.sin(a),-.003) for a in np.linspace(0,6.2832,33)],.0062,toon('EGummi','#c0503a','#7a2e34','#3a1a2a',brush=.05,rim=.2,line_id=.49) if 'EGummi' not in bpy.data.materials else bpy.data.materials['EGummi'],6)]; s.d=ob_(D,name+'Deckel',.0013)
        s.v={}; s.c=s._inhalt(name,farbe); s.b=s._bild(name,bild) if bild else None; s.z=s._zettel(name,zettel) if zettel else None; s.l=[o for o in(s.g,s.ri,s.d,s.c,s.b,s.z) if o]; s.st=None
        if staub: st_=mat_new(name+'StaubM'); n=NT(st_.node_tree); at=n.add('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']; a=n.add('ShaderNodeTexNoise',i={'Vector':at,'Scale':34.,'Detail':4.}).outputs[0]; _,_,z=n.add('ShaderNodeSeparateXYZ',i={0:at}).outputs; e=n.add('ShaderNodeEmission',i={'Color':hexc('#9a8f9c'),'Strength':.62}); t=n.add('ShaderNodeBsdfTransparent'); d_=n.add('ShaderNodeValue'); d_.name='Dicht'; d_.outputs[0].default_value=1.; s.v['staub']=d_; mx=n.add('ShaderNodeMixShader',i={0:n.math('MULTIPLY',d_.outputs[0],n.step(n.math('ADD',a,n.math('MULTIPLY',z,.6)),.50,.62,.10,.55)),1:t.outputs[0],2:e.outputs[0]}); n.add('ShaderNodeOutputMaterial',i={0:mx.outputs[0]}); st_.surface_render_method='BLENDED'; s.st=dreh(name+'Staub',[(R*1.004,.014),(R*1.004,H*.72),(R*.955,H*.79),(R*.745,H*.86)],st_,26); store_rest(s.st); s.st.visible_shadow=False; s.l.append(s.st)
        s.setze(T_(0,0,-50))
    def _inhalt(s,name,farbe):
        m=mat_new(name+'InhaltM'); n=NT(m.node_tree); at=n.add('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']; ze=n.add('ShaderNodeValue'); kr=n.add('ShaderNodeValue'); kr.outputs[0].default_value=1.; s.v.update(zeit=ze,kraft=kr); x,y,z=n.add('ShaderNodeSeparateXYZ',i={0:at}).outputs; w=n.add('ShaderNodeCombineXYZ',i={0:x,1:y,2:n.math('SUBTRACT',z,n.math('MULTIPLY',ze.outputs[0],.035))}).outputs[0]; nz=n.add('ShaderNodeTexNoise',i={'Vector':w,'Scale':22.,'Detail':3.,'Distortion':1.4}).outputs[0]; lw=n.add('ShaderNodeLayerWeight',i={'Blend':.5}).outputs['Facing']; k=n.math('ADD',n.math('SUBTRACT',1.,lw),n.math('MULTIPLY',n.math('SUBTRACT',nz,.5),1.5))
        C=dict(gold=('#c8641a','#ffab28','#ffe08a','#fffbe8'),schwarz=('#05030a','#120820','#2e1046','#6a1c3a'))[farbe]; c=n.mix(n.step(k,.30,.34,0,1),hexc(C[0]),hexc(C[1])); c=n.mix(n.step(k,.62,.66,0,1),c,hexc(C[2])); c=n.mix(n.step(k,1.0,1.04,0,1),c,hexc(C[3])); e=n.add('ShaderNodeEmission',i={'Color':c}); n.l.new(kr.outputs[0],e.inputs[1]); n.add('ShaderNodeOutputMaterial',i={0:e.outputs[0]}); a=n.add('ShaderNodeOutputAOV'); a.aov_name='ID'; a.inputs[1].default_value=.04; R=s.R*.88; o=dreh(name+'Inhalt',[(.001,0),(R*.9,.002),(R,.012)]+[(R,.012+.148*u) for u in(.25,.5,.75)]+[(R,.160),(R*.9,.168),(.001,.170)],m,26); store_rest(o); o.visible_shadow=False; return o
    def _patch(s,name,r,w,z0,z1,nu=12,nv=6):
        V_=[];U=[]
        for j in range(nv+1):
            for i in range(nu+1): u,v=i/nu,j/nv; a=rad(w*(2*u-1)); V_.append((r*math.sin(a),-r*math.cos(a),z0+(z1-z0)*v)); U.append((u,v,0))
        o=mesh_ob(name,V_,[(j*(nu+1)+i,j*(nu+1)+i+1,(j+1)*(nu+1)+i+1,(j+1)*(nu+1)+i) for j in range(nv) for i in range(nu)]); at=o.data.attributes.new('uv','FLOAT_VECTOR','POINT'); at.data.foreach_set('vector',np.array(U,np.float32).ravel()); store_rest(o); o.visible_shadow=False; return o
    def _bild(s,name,bild):
        m=mat_new(name+'BildM'); n=NT(m.node_tree); im=bpy.data.images.load(f'{WD}/tex/e_{bild}.png',check_existing=True); uv=n.add('ShaderNodeAttribute',attribute_name='uv').outputs['Vector']; ze=n.add('ShaderNodeValue'); da=n.add('ShaderNodeValue'); da.outputs[0].default_value=1.; s.v.update(bzeit=ze,da=da); x,y,z=n.add('ShaderNodeSeparateXYZ',i={0:uv}).outputs; d=n.math('MULTIPLY',n.add('ShaderNodeMath',operation='SINE',i={0:n.math('ADD',n.math('MULTIPLY',y,9.),n.math('MULTIPLY',ze.outputs[0],2.2))}).outputs[0],.012); q=n.add('ShaderNodeCombineXYZ',i={0:n.math('ADD',x,d),1:y}).outputs[0]
        if bild in('mila','vater'): q=n.add('ShaderNodeMapping',i={'Vector':q,'Location':((.14,.22,0) if bild=='mila' else (.17,.25,0)),'Scale':((.72,.66,1) if bild=='mila' else (.66,.66,1))}).outputs[0]
        t=n.add('ShaderNodeTexImage',image=im,extension='CLIP',interpolation='Cubic'); n.l.new(q,t.inputs[0]); e=n.add('ShaderNodeEmission',i={'Color':t.outputs[0],'Strength':1.25}); tr=n.add('ShaderNodeBsdfTransparent'); mx=n.add('ShaderNodeMixShader',i={0:n.math('MULTIPLY',t.outputs[1],da.outputs[0]),1:tr.outputs[0],2:e.outputs[0]}); n.add('ShaderNodeOutputMaterial',i={0:mx.outputs[0]}); m.surface_render_method='BLENDED'; o=s._patch(name+'Bild',s.R*.935,62,.016,.170) if bild!='auge' else s._patch(name+'Bild',s.R*.935,66,.030,.155); o.data.materials.append(m); return o
    def _zettel(s,name,nr):
        im=bpy.data.images.load(f'{WD}/tex/e_zettel_{nr}.png',check_existing=True); m=mat_new(name+'ZettelM'); n=NT(m.node_tree); uv=n.add('ShaderNodeAttribute',attribute_name='uv').outputs['Vector']; t=n.add('ShaderNodeTexImage',image=im,extension='CLIP',interpolation='Cubic'); n.l.new(uv,t.inputs[0]); e=n.add('ShaderNodeEmission',i={'Color':t.outputs[0],'Strength':.92}); tr=n.add('ShaderNodeBsdfTransparent'); mx=n.add('ShaderNodeMixShader',i={0:n.step(t.outputs[1],.4,.6,0,1),1:tr.outputs[0],2:e.outputs[0]}); n.add('ShaderNodeOutputMaterial',i={0:mx.outputs[0]}); m.surface_render_method='DITHERED'; a=n.add('ShaderNodeOutputAOV'); a.aov_name='ID'; a.inputs[1].default_value=.48; o=s._patch(name+'Zettel',s.R*1.02,46,.010,.096); o.data.materials.append(m); return o
    def setze(s,M,auf=0.,fuell=1.,t=0.,cam=None,da=1.,kraft=1.,sicht=True,leer_=False,deckel=True):
        """auf: Deckel offen (0..1); fuell: Fuellhoehe; da: Bild sichtbar"""
        s.M=M.copy(); R,H=s.R,s.H; s.g.matrix_world=s.ri.matrix_world=M; h=V(0,R*.98,H*.985); s.d.matrix_world=M@T_(*h)@Matrix.Rotation(rad(-118*auf),4,'X')@T_(0,-h.y,0); f=max(.002,fuell); s.c.matrix_world=M@T_(0,0,.006)@Matrix.Diagonal((1,1,f,1)); s.v['zeit'].outputs[0].default_value=t; s.v['kraft'].outputs[0].default_value=kraft
        if s.b:
            w=0.
            if cam is not None: c=M.inverted()@Vector(cam); w=math.atan2(c.x,-c.y)
            s.b.matrix_world=M@Matrix.Rotation(w,4,'Z')@T_(0,0,.052 if s.z else .030); s.v['da'].outputs[0].default_value=da; s.v['bzeit'].outputs[0].default_value=t
        if s.z: s.z.matrix_world=M
        if s.st: s.st.matrix_world=M
        for o in s.l: weg(o,not sicht)
        if fuell<.01: weg(s.c,True)
        if s.b and (da<.01): weg(s.b,True)
    def mund(s): return s.M@V(0,0,s.H*.95)
def eimer(name='EEimer'):
    """Holzeimer mit Eisenreifen, Wasser und Buegel; Ursprung: Mitte des Griffs, Eimer haengt darunter"""
    r0,r1,h=.098,.130,.235; n=13; O=[]
    for k in range(n):
        a0,a1=2*math.pi*(k+.04)/n,2*math.pi*(k+.96)/n; V_=[]
        for z,r in((0,r0),(h*.5,(r0+r1)/2+.003),(h+.006*math.sin(k*2.3),r1)): V_+=[(math.cos(a)*q,math.sin(a)*q,z) for a,q in((a0,r),((a0+a1)/2,r),(a1,r),(a1,r-.013),(a0,r-.013))]
        o=mesh_ob('D',V_,[(j*5+i,j*5+(i+1)%5,(j+1)*5+(i+1)%5,(j+1)*5+i) for j in range(2) for i in range(5)]+[(4,3,2,1,0),(10,11,12,13,14)],False); o.data.materials.append(hm('fass')); at=o.data.attributes.new('rest','FLOAT_VECTOR','POINT'); at.data.foreach_set('vector',np.array([(v[2]+k*3.1,math.atan2(v[1],v[0])*r1,k) for v in V_],np.float32).ravel()); at=o.data.attributes.new('ton','FLOAT','POINT'); at.data.foreach_set('value',np.full(len(V_),(k*.37)%1,np.float32)); O.append(o)
    rz=lambda z: r0+(r1-r0)*z/h; O+=[dreh('R',[(rz(z-.008)+.001,z-.009),(rz(z)+.005,z-.008),(rz(z)+.005,z+.008),(rz(z+.008)+.001,z+.009)],stoff('eisen'),30) for z in(.035,.195)]+[dreh('B',[(.001,.012),(r0-.010,.012)],hm('fass'),20)]+[rohr([(s*(r1+.006),0,h-.022),(s*(r1+.010),0,h+.012)],[.014,.011],stoff('eisen'),8) for s in(-1,1)]
    BU=.175; B=ob_([rohr([((r1+.010)*math.cos(a),0,h+.005+BU*math.sin(a)**.8) for a in np.linspace(0,math.pi,25)],.0052,stoff('eisen'),8),rohr([(-.045,0,h+.005+BU+.0005),(0,0,h+.005+BU+.0015),(.045,0,h+.005+BU+.0005)],.0125,hm('tisch'),10)],name+'Buegel',.0014)
    o=ob_(O,name,.0018); wa=mat_new('EWasserM'); nn=NT(wa.node_tree); at=nn.add('ShaderNodeTexCoord').outputs['Object']; ze=nn.add('ShaderNodeValue'); ze.name='Zeit'; WERT['wasser']=ze; x,y,z=nn.add('ShaderNodeSeparateXYZ',i={0:at}).outputs; r_=nn.math('SQRT',nn.math('ADD',nn.math('MULTIPLY',x,x),nn.math('MULTIPLY',y,y))); q=nn.add('ShaderNodeTexNoise',i={'Vector':nn.add('ShaderNodeCombineXYZ',i={0:x,1:y,2:nn.math('MULTIPLY',ze.outputs[0],.06)}).outputs[0],'Scale':17.,'Detail':2.,'Distortion':1.}).outputs[0]; c=nn.mix(nn.step(q,.44,.47,0,1),hexc('#1f6fb0'),hexc('#46b2e2')); c=nn.mix(nn.step(q,.60,.62,0,1),c,hexc('#e6fbff')); c=nn.mix(nn.step(r_,.110,.116,0,1),c,hexc('#a8e6f6')); e=nn.add('ShaderNodeEmission',i={'Color':c,'Strength':1.0}); nn.add('ShaderNodeOutputMaterial',i={0:e.outputs[0]}); a=nn.add('ShaderNodeOutputAOV'); a.aov_name='ID'; a.inputs[1].default_value=.72; w=dreh(name+'Wasser',[(.001,.182),(rz(.182)-.012,.182)],wa,30); store_rest(w); w.visible_shadow=False
    im=bpy.data.images.load(f'{WD}/wz/hell.png',check_existing=True); BB=.155; HH=BB*im.size[1]/im.size[0]; V_=[];U=[]
    for j in range(7):
        for i in range(13): u,v=i/12,j/6; zz=.115+(v-.5)*HH; rr=rz(zz)+.0075; a=rad(-90)+(u-.5)*BB/rr; V_.append((rr*math.cos(a),rr*math.sin(a),zz)); U.append((u,v,0))
    p=mesh_ob(name+'Zeichen',V_,[(j*13+i,j*13+i+1,(j+1)*13+i+1,(j+1)*13+i) for j in range(6) for i in range(12)]); p.data.materials.append(bpy.data.materials['LSchildMhell']); at=p.data.attributes.new('uv','FLOAT_VECTOR','POINT'); at.data.foreach_set('vector',np.array(U,np.float32).ravel()); p.visible_shadow=False; return dict(k=o,b=B,w=w,z=p,h=h,BU=BU)
def eimer_setze(E,M,kipp=0.):
    """M: Ort am Boden des Eimers (Mitte); kipp: Buegel zur Seite gelegt (Grad)"""
    for k in('k','w','z'): E[k].matrix_world=M
    h=E['h']-.0; E['b'].matrix_world=M@T_(0,0,h)@Matrix.Rotation(rad(kipp),4,'X')@T_(0,0,-h)
def bauen():
    s={}; LI=Lichter(); s['licht']=LI; boden(); wand(); regale(); s['felder']=glaeser(); treppe(); vitrine(); theke_links(LI); s['tisch']=tischchen(); s['linse']=kuppel()
    im=Matrix(((1,0,0,-.74),(0,0,-1,VIT['y']-.06),(0,1,0,2.47),(0,0,0,1))); s['schild']=schild('ESchild',im,1.16); O=[rohr([(-.74+k*.62,VIT['y']-.06,2.66),(-.74+k*.62,VIT['y']+.0,2.95)],.010,stoff('eisen'),6) for k in(-1,1)]; ob_(O,'ESchildkette',.002)
    k=kiste(0,0,.50,.40,.40); k.matrix_world=T_(1.72,1.60,0)@Matrix.Rotation(rad(-62),4,'Z'); M=T_(1.72,1.60,.215)@Matrix.Rotation(rad(-62),4,'Z')@Matrix(((1,0,0,0),(0,0,-1,-.232),(0,1,0,0),(0,0,0,1))); im_=bpy.data.images.load(f'{WD}/wz/hell.png',check_existing=True); B=.40; H=B*im_.size[1]/im_.size[0]; p=mesh_ob('EKistenbild',[tuple(M@V(x,y,0)) for x,y in((-B/2,-H/2),(B/2,-H/2),(B/2,H/2),(-B/2,H/2))],[(0,1,2,3)],False); p.data.materials.append(bpy.data.materials['LSchildMhell']); at=p.data.attributes.new('uv','FLOAT_VECTOR','POINT'); at.data.foreach_set('vector',np.array([(0,0,0),(1,0,0),(1,1,0),(0,1,0)],np.float32).ravel()); p.visible_shadow=False
    DR.fass(2.18,.55,.29,.80); DR.fass(2.12,-.10,.27,.74); k=kiste(0,0,.44,.36,.34); k.matrix_world=T_(2.10,1.13,0)@Matrix.Rotation(rad(-80),4,'Z')
    # Leiter links am Regal, Laternen an Haken, Seile
    a,b=pol_(168,1.95,0),pol_(168,2.72,3.9); d=pol_(78,1)-V(0,CY,0); L_=[brett((b-a).length,.07,.045,hm('spant'),lage(*((a+b)/2+V(d.x,d.y,0)*s_*.21),tuple(b-a),tuple(d)),n=10,m=3) for s_ in(-1,1)]+[rohr([tuple(a.lerp(b,u)-V(d.x,d.y,0)*.21),tuple(a.lerp(b,u)+V(d.x,d.y,0)*.21)],.017,hm('tisch'),8) for u in np.linspace(.07,.95,13)]; ob_(L_,'ELeiter',.0030); H=leer('EHaken'); s['laternen']=[]
    for i,(w,r,z) in enumerate(((132,2.35,3.55),(35,2.45,3.9),(200,2.4,2.9),(75,2.4,6.3),(150,2.4,7.1))): p=pol_(w,r,z); o=ob_([rohr([tuple(pol_(w,2.86,z-.02)),tuple(pol_(w,r+.1,z+.10)),tuple(p)],[.018,.015,.011],stoff('eisen'),7)],f'EArm{i}',.002); s['laternen'].append(laterne(H,p,LI,f'ELaterne{i}'))
    k=kerze(.11,.020,'ETischkerze'); k.location=(TI_[0]-.17,TI_[1]+.09,TI_[2]); LI.dazu((TI_[0]-.17,TI_[1]+.09,TI_[2]+.122)); s['eimer']=eimer(); return s
if __name__=='__main__':
    import cv2,time; t0=time.time(); sc=bpy.context.scene
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    setup((540,960),2,'#3a3460',.50); S=bauen(); print('GEBAUT',time.time()-t0,len(bpy.data.objects),sum(len(o.data.polygons) for o in bpy.data.objects if o.type=='MESH'),flush=True); sun((38,0,-28),.8,'#7f9be0'); P=[punktlicht(f'EL{i}',c,.25) for i,c in enumerate(('#ffb060','#ffa050','#ffb060'))]
    for p,(o,e) in zip(P,(((0,1.0,2.6),70),((-.7,2.4,1.9),40),((0,1.2,5.5),90))): p.location=o; p.data.energy=e
    k=sun((-62,0,-20),.9,'#8fa8f0',name='Kante'); k.data.use_shadow=False; G=[Glas('EA',41,'mila'),Glas('EB',42,'vater'),Glas('EC',None,'auge','schwarz'),Glas('ED',1,None,'gold',True),Glas('EE',39,'mila'),Glas('EF',40,'vater')]; v=VIT
    G[3].setze(T_(TI_[0]+.07,TI_[1]-.10,TI_[2]),0,.8); WERT['zeit'].outputs[0].default_value=3.; eimer_setze(S['eimer'],T_(.1,.1,.03)); S['licht'].setze(0.); R=[]; cam=None
    for n,(loc,ziel,li) in enumerate((((.05,-1.85,1.30),(0,1.2,1.35),22),((-.25,2.35,1.5),(-.66,3.7,1.44),27),((.2,-1.7,.5),(.1,1.6,3.6),19),((0,-.2,1.0),(0,1.5,8),21),((-.3,1.3,1.4),(1.3,3.0,1.1),24),((-.75,.35,1.15),(-1.25,1.35,.92),40))):
        for g,(x,f,da,au) in zip((G[4],G[5],G[0],G[1]),((-1.18,.25,.55,0),(-.96,.25,.55,0),(-.74,.30,.6,0),(-.52,1.,1.,0))): g.setze(T_(x,v['y']-.05,v['z']+.003),au,f,2.,V(*loc),da)
        G[2].setze(T_(.12,.10,.35) if n!=1 else T_(-.28,v['y']-.05,v['z']+.003),0.,1.,2.,V(*loc)); cam=kamera(V(*loc),V(*ziel),li); sc.render.film_transparent=False; sc.render.image_settings.file_format='PNG'; sc.render.filepath=f'/dev/shm/eo{n}.png'; (bpy.ops.render.render(write_still=True) if n==0 else 0); t1=time.time(); bpy.ops.render.render(write_still=True); R.append(cv2.imread(f'/dev/shm/eo{n}.png')); print('BILD',n,time.time()-t1,flush=True)
    cv2.imwrite(sys.argv[1],np.vstack([np.hstack(R[:3]),np.hstack(R[3:])])); print('FERTIG',time.time()-t0); os._exit(0)
