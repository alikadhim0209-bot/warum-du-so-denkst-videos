"""Film „Sie zaehlt seine Narben“: Zelt aus altem Segel, Oellampe auf der Verbandskiste. Blick nach +y, rechts = +x"""
from d_raum import *
import n_schatten as NS
RY=1.5; LAMPE=Vector((.0,-1.0,.615)); KISTE=(0.,-1.0)
SEGELZ=dict(u=.14,z=2.79,B=.98)                                   # aufgedrucktes Zeichen in der Mitte des Segels
def segelform(U,V,t=0.):
    """U -1..1 (rechts), V 0..1 (hoch): Ort des Segeltuchs; Falten und ruhiger Wind"""
    x=U*3.05; z=-.06+5.6*V; rand=np.clip((np.abs(U)-.52)/.48,0,1); y=RY+.16-.030*z*z-.45*np.clip(z-3.6,0,9)**2-2.1*rand**1.9; x=x*(1-.13*rand**2)-.16*U*np.clip(z-2.2,0,3)*.6
    f=.020*np.sin(U*21+.8*np.sin(z*1.4))*np.clip(1.1-z*.16,0,1)+.016*np.sin(U*9.3+z*1.1)+.012*np.sin(z*5.+U*7)*rand; w=.022*np.sin(t*1.15+U*2.6+z*.7)+.012*np.sin(t*2.1-U*5.+z*1.6); k=np.clip(z/1.2,.15,1)*np.clip((4.6-z)/1.5,.1,1); return x,y+f+w*k,z
def segelstoff(name,im):
    """leuchtendes Tuch: Lampenlicht von hinten nach aussen dunkler, Naehte, Flicken, Flecken, Zeichen; mal Schattenbild"""
    m=toon(name,'#d89a58','#7a4a3a','#2a1a28',brush=.04,rim=0,line_id=.45); n=NT(m.node_tree); em=[q for q in n.n if q.type=='EMISSION'][0]; [n.l.remove(l) for l in list(em.inputs[0].links)]; [n.l.remove(l) for l in list(em.inputs[1].links)]
    at=n.add('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']; x,y,z=n.add('ShaderNodeSeparateXYZ',i={0:at}).outputs; uv=n.add('ShaderNodeAttribute',attribute_name='uv').outputs['Vector']; pu,pz,_=n.add('ShaderNodeSeparateXYZ',i={0:uv}).outputs
    t=n.add('ShaderNodeTexImage',image=im,extension='EXTEND',interpolation='Cubic'); q=n.add('ShaderNodeCombineXYZ',i={0:n.math('DIVIDE',n.math('SUBTRACT',pu,NS.U0),NS.U1-NS.U0),1:n.math('DIVIDE',n.math('SUBTRACT',pz,NS.Z0),NS.Z1-NS.Z0)}).outputs[0]; n.l.new(q,t.inputs[0])
    dx=n.math('MULTIPLY',n.math('SUBTRACT',pu,0.05),.80); dz=n.math('MULTIPLY',n.math('SUBTRACT',pz,1.75),.62); r=n.math('SQRT',n.math('ADD',n.math('MULTIPLY',dx,dx),n.math('MULTIPLY',dz,dz)))
    c=n.mix(n.step(r,.15,1.05,0,1),hexc('#f6bd6c'),hexc('#d98a45')); c=n.mix(n.step(r,.85,1.95,0,1),c,hexc('#7c4232')); c=n.mix(n.step(r,1.6,2.9,0,1),c,hexc('#2c1a30'))
    a=n.add('ShaderNodeTexNoise',i={'Vector':at,'Scale':1.7,'Detail':6.,'Roughness':.62}).outputs[0]; c=n.mix(1.,c,n.mix(n.step(a,.44,.66,0,1),(1,1,1,1),hexc('#c9a79a')),'MULTIPLY'); b=n.add('ShaderNodeTexNoise',i={'Vector':at,'Scale':6.5,'Detail':4.}).outputs[0]; c=n.mix(n.step(b,.60,.66,0,.20),c,n.mix(1.,c,hexc('#8a5a52'),'MULTIPLY'))
    for sc,sa in(((340,0,30),.10),((30,0,340),.10)): g=n.add('ShaderNodeTexNoise',i={'Vector':n.add('ShaderNodeMapping',i={'Vector':at,'Scale':sc}).outputs[0],'Scale':1.,'Detail':1.}).outputs[0]; c=n.mix(n.step(g,.42,.62,0,sa),c,n.mix(1.,c,hexc('#7a4a48'),'MULTIPLY'))      # Gewebe
    bahn=n.math('ABSOLUTE',n.math('SUBTRACT',n.math('FRACT',n.math('ADD',n.math('DIVIDE',x,.92),.5)),.5)); nah=n.step(n.math('ABSOLUTE',n.math('SUBTRACT',bahn,.474)),.0045,.0065,1,0); stich=n.step(n.math('FRACT',n.math('MULTIPLY',z,22.)),.36,.44,0,1); c=n.mix(n.math('MULTIPLY',n.step(bahn,.445,.452,0,1),.20),c,n.mix(1.,c,hexc('#8a5a4a'),'MULTIPLY')); c=n.mix(n.math('MULTIPLY',n.math('MULTIPLY',nah,stich),.75),c,n.mix(1.,c,hexc('#4a2a30'),'MULTIPLY'))      # Bahnen mit Naht
    for fx,fz,w,h,rot in((-1.28,2.35,.34,.28,.14),(1.30,2.62,.28,.36,-.22),(-.95,.62,.30,.22,.3),(1.75,1.25,.30,.30,.1),(.92,3.4,.40,.26,.15)):      # aufgenaehte Flicken
        c_,s_=math.cos(rot),math.sin(rot); ex=n.math('SUBTRACT',x,fx); ez_=n.math('SUBTRACT',z,fz); p=n.math('ABSOLUTE',n.math('ADD',n.math('MULTIPLY',ex,c_),n.math('MULTIPLY',ez_,s_))); q=n.math('ABSOLUTE',n.math('SUBTRACT',n.math('MULTIPLY',ez_,c_),n.math('MULTIPLY',ex,s_))); d=n.math('MAXIMUM',n.math('SUBTRACT',p,w/2),n.math('SUBTRACT',q,h/2)); c=n.mix(n.step(d,-.004,.0,.34,0),c,n.mix(1.,c,hexc('#9a6a5a'),'MULTIPLY')); nd=n.step(n.math('ABSOLUTE',n.math('ADD',d,.018)),.004,.007,1,0); ns_=n.step(n.math('FRACT',n.math('MULTIPLY',n.math('ADD',p,q),17.)),.45,.5,0,1); c=n.mix(n.math('MULTIPLY',n.math('MULTIPLY',nd,ns_),.8),c,n.mix(1.,c,hexc('#3a2028'),'MULTIPLY'))
    wz=bpy.data.images.load(f'{WD}/wz/dunkel.png',check_existing=True); B=SEGELZ['B']; H=B*wz.size[1]/wz.size[0]; v=n.add('ShaderNodeCombineXYZ',i={0:n.math('ADD',n.math('DIVIDE',n.math('SUBTRACT',x,SEGELZ['u']),B),.5),1:n.math('ADD',n.math('DIVIDE',n.math('SUBTRACT',z,SEGELZ['z']),H),.5)}).outputs[0]; ti=n.add('ShaderNodeTexImage',image=wz,extension='CLIP',interpolation='Cubic'); n.l.new(v,ti.inputs[0]); w=n.add('ShaderNodeTexNoise',i={'Vector':at,'Scale':34.,'Detail':3.}).outputs[0]; c=n.mix(n.math('MULTIPLY',ti.outputs[1],n.step(w,.28,.38,.72,.94)),c,n.mix(1.,n.mix(.35,c,ti.outputs[0]),hexc('#6a3a38'),'MULTIPLY'))
    c=n.mix(1.,c,t.outputs[0],'MULTIPLY'); n.l.new(c,em.inputs[0]); fl=n.add('ShaderNodeValue'); fl.name='Flacker'; fl.outputs[0].default_value=1.; n.l.new(fl.outputs[0],em.inputs[1]); return m,fl
class Segel:
    def __init__(s,nu=150,nv=90):
        s.im=bpy.data.images.new('SchattenBild',NS.BW,NS.BH,float_buffer=True,alpha=False); s.im.colorspace_settings.name='Non-Color'; s.pix=np.ones((NS.BH,NS.BW,4),np.float32); s.nu,s.nv=nu,nv; U,V_=np.meshgrid(np.linspace(-1,1,nu+1),np.linspace(0,1,nv+1)); s.U,s.V=U.ravel(),V_.ravel(); x,y,z=segelform(s.U,s.V)
        F=[(j*(nu+1)+i,j*(nu+1)+i+1,(j+1)*(nu+1)+i+1,(j+1)*(nu+1)+i) for j in range(nv) for i in range(nu)]; s.o=mesh_ob('NSegel',list(zip(x,y,z)),F); m,s.fl=segelstoff('NSegelM',s.im); s.o.data.materials.append(m); at=s.o.data.attributes.new('rest','FLOAT_VECTOR','POINT'); at.data.foreach_set('vector',np.stack([x*(1+.35*np.clip((np.abs(s.U)-.52)/.48,0,1)**2),y*0,z],1).astype(np.float32).ravel()); s.o.data.attributes.new('uv','FLOAT_VECTOR','POINT'); s.o.visible_shadow=False
    def setze(s,t,T=None,hell=1.):
        x,y,z=segelform(s.U,s.V,t); netz(s.o,np.stack([x,y,z],1)); k=(RY-LAMPE.y)/np.maximum(y-LAMPE.y,.25); uv=np.stack([LAMPE.x+(x-LAMPE.x)*k,LAMPE.z+(z-LAMPE.z)*k,0*x],1); s.o.data.attributes['uv'].data.foreach_set('vector',uv.astype(np.float32).ravel()); s.o.data.update(); s.fl.outputs[0].default_value=hell
        if T is not None: s.pix[...,:3]=T[::-1]; s.im.pixels.foreach_set(s.pix.ravel()); s.im.update()
# ---------------------------------------------------------------- Dinge im Zelt
def knochen(): return toon('NKnochen','#e2cfb0','#8a6a6a','#3a2a40',brush=.16,brush_scale=6,rim=.5,line_id=.66)
def sandboden():
    nu,nv=90,70; V_=[];q=random.Random(4)
    for j in range(nv+1):
        for i in range(nu+1): x,y=-3.2+6.4*i/nu,-3.6+5.6*j/nv; z=.012*math.sin(x*9+2.4*math.sin(y*2.1))+.035*noise.noise(Vector((x*1.3,y*1.3,2.)))-.02; V_.append((x,y,z))
    F=[(j*(nu+1)+i,j*(nu+1)+i+1,(j+1)*(nu+1)+i+1,(j+1)*(nu+1)+i) for j in range(nv) for i in range(nu)]; o=mesh_ob('NBoden',V_,F)
    def fn(n): at=n.add('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']; a=n.add('ShaderNodeTexNoise',i={'Vector':at,'Scale':3.,'Detail':6.}).outputs[0]; b=n.add('ShaderNodeTexNoise',i={'Vector':at,'Scale':90.,'Detail':2.}).outputs[0]; return n.mix(n.step(b,.60,.66,0,.5),n.mix(n.step(a,.45,.62,0,.6),hexc('#b08a68'),hexc('#8a6456')),hexc('#e0c49a'))
    o.data.materials.append(toon('NBodenM','#b08a68','#5a3f4a','#261c30',brush=.14,brush_scale=7,rim=.1,base_fn=fn,line_id=.2)); store_rest(o); return o
def teppich():
    """gewebter Teppich mit Wellen- und Zackenband, Fransen"""
    import cv2; h,w=560,900; p=np.zeros((h,w,3),np.float32)+rgb_('#8a2f30'); d=np.minimum(np.minimum(*np.mgrid[0:h,0:w]),np.minimum(h-1-np.mgrid[0:h,0:w][0],w-1-np.mgrid[0:h,0:w][1])); xx=np.mgrid[0:h,0:w][1]; yy=np.mgrid[0:h,0:w][0]; p[d<74]=rgb_('#23324e'); za=np.abs(((xx+yy)%56)-28); p[(d>18)&(d<60)&(np.abs(d-39)<za*.55)]=rgb_('#d8a04a'); p[(d>70)&(d<78)]=rgb_('#e2c48a'); p[(d<10)]=rgb_('#d8a04a')
    for cx in range(150,w-100,120):
        for cy in(200,280,360): r=np.abs(xx-cx)*.8+np.abs(yy-cy); p[r<34]=rgb_('#e2c48a'); p[r<24]=rgb_('#23324e'); p[r<12]=rgb_('#d8a04a')
    r=np.random.default_rng(3); p*=(.86+.20*cv2.resize(r.random((h//4,w)).astype(np.float32),(w,h),interpolation=cv2.INTER_LINEAR))[...,None]; im=AK.bild('NTeppich',np.clip(p,0,1),np.ones((h,w),np.float32),True); nu,nv=60,40; V_=[];U=[]
    for j in range(nv+1):
        for i in range(nu+1): u,v=i/nu,j/nv; x,y=-1.25+2.5*u,-1.0+1.55*v; V_.append((x+.02*math.sin(v*9),y+.025*math.sin(u*7+1),.028+.012*math.sin(x*6+y*3)+.02*max(0,noise.noise(Vector((x*2,y*2,9)))))); U.append((u,v,0))
    F=[(j*(nu+1)+i,j*(nu+1)+i+1,(j+1)*(nu+1)+i+1,(j+1)*(nu+1)+i) for j in range(nv) for i in range(nu)]; o=mesh_ob('NTeppich',V_,F); o.data.materials.append(bildstoff('NTeppichM',im,('#8a2f30','#3e1a30','#1c0e20'),.36)); at=o.data.attributes.new('uv','FLOAT_VECTOR','POINT'); at.data.foreach_set('vector',np.array(U,np.float32).ravel()); store_rest(o); q=o.modifiers.new('d','SOLIDIFY'); q.thickness=.02; outline(o,.003); return o
def rgb_(h): h=h.lstrip('#'); return np.array([int(h[i:i+2],16)/255 for i in(0,2,4)],np.float32)
def kiste(x,y,B=.56,T=.38,H=.40,deckel=True):
    O=[]; h=hm('fass')
    for k in range(3): z=.02+H*(k+.5)/3; [O.append(brett(B,H/3-.006,.018,h,lage(x,y+s_*T/2,z,(1,0,0),(0,0,1)))) for s_ in(-1,1)]; [O.append(brett(T,H/3-.006,.018,h,lage(x+s_*B/2,y,z,(0,1,0),(0,0,1)))) for s_ in(-1,1)]
    for sx in(-1,1): [O.append(brett(H,.055,.014,hm('balken'),lage(x+sx*(B/2-.045),y+s_*(T/2+.014),.02+H/2,(0,0,1),(1,0,0)))) for s_ in(-1,1)]
    for k in range(3): O.append(brett(B+.03,(T+.03)/3-.005,.018,h,lage(x,y+(k-1)*(T+.03)/3,H+.030,(1,0,0),(0,1,0))))
    return bund(O,'NKiste',.0026)
def rolle(x,y,z,achse=(1,0,0),r=.034,L=.085,name='NRolle'):
    """Verbandsrolle mit sichtbarer Spirale"""
    mt=cloth_mat('NVerband','#f0e6d2','#a7949a','#54465e',sc=3.,rim=.5,lid=.63,amt=.3,dirt='#c9b7a8'); P=[(.004,-L/2),(r,-L/2),(r+.001,0),(r,L/2),(.004,L/2)]; o=dreh(name,P,mt,26); S=[Vector((math.cos(a)*(.006+.0011*a),math.sin(a)*(.006+.0011*a),L/2+.0006)) for a in np.linspace(0,8*math.pi*.98,90)]; q=tube(S,[.0009]*90,toon('NVerbandL','#b7a79c','#7a6a74','#3a3048',rim=0,line_id=.63),4,'Spirale'); [store_rest(w) for w in(o,q) if 'rest' not in w.data.attributes]; o=join([o,q],name); outline(o,.0013); M=Vector((0,0,1)).rotation_difference(Vector(achse)).to_matrix().to_4x4(); M.translation=Vector((x,y,z)); o.matrix_world=M; return o
def flamme():
    m=mat_new('NFlamme'); n=NT(m.node_tree); ge=n.add('ShaderNodeTexCoord').outputs['Generated']; _,_,z=n.add('ShaderNodeSeparateXYZ',i={0:ge}).outputs; e=n.add('ShaderNodeEmission',i={'Color':n.mix(n.step(z,.15,.9,0,1),hexc('#fff0b8'),hexc('#ff9a3a')),'Strength':3.4}); n.add('ShaderNodeOutputMaterial',i={0:e.outputs[0]}); f=dreh('NFlamme',[(.001,.0),(.011,.010),(.016,.026),(.012,.048),(.005,.070),(.001,.086)],m,14); f.visible_shadow=False; return f
def oellampe(x,y,z):
    """Tonlampe mit zwei Schnauzen und offener Flamme"""
    t_=toon('NTon','#b0603e','#5a2c34','#281524',rim=.7,spec=.2,brush=.12,line_id=.74); O=[dreh('L',[(.001,0),(.050,0),(.056,.008),(.040,.016),(.030,.026),(.070,.040),(.086,.058),(.080,.074),(.050,.082),(.030,.080),(.024,.074),(.001,.070)],t_,28),rohr([(0,-.070,.058),(0,-.105,.066),(0,-.128,.082)],[.030,.022,.017],t_,12),rohr([(0,.07,.062),(0,.115,.085),(0,.110,.045),(0,.07,.040)],[.010,.010,.010,.010],t_,8),rohr([(0,-.122,.084),(0,-.130,.104)],[.006,.004],toon('NDocht','#33221e','#1a1016','#0a060c',rim=0),6)]; [store_rest(o) for o in O if 'rest' not in o.data.attributes]; o=fertig(O,'NLampe',.0018); o.location=(x,y,z); o.visible_shadow=False; return o
def zelt():
    """baut alles; gibt die beweglichen Teile zurueck"""
    R={}; kn=knochen(); sandboden(); teppich(); K=kiste(*KISTE); K.visible_shadow=True; wm=bpy.data.images.load(f'{WD}/wz/hell.png',check_existing=True); B=.40; H=B*wm.size[1]/wm.size[0]; V_=[(-B/2,0,0),(B/2,0,0),(B/2,0,H),(-B/2,0,H)]; z_=mesh_ob('NKistenzeichen',V_,[(0,1,2,3)],False); m=mat_new('NKistenzeichenM'); n=NT(m.node_tree); at=n.add('ShaderNodeAttribute',attribute_name='uv').outputs['Vector']; t=n.add('ShaderNodeTexImage',image=wm,extension='CLIP',interpolation='Cubic'); n.l.new(at,t.inputs[0]); e=n.add('ShaderNodeEmission',i={'Color':n.mix(1.,t.outputs[0],hexc('#d8b48a'),'MULTIPLY'),'Strength':.62}); ge=n.add('ShaderNodeTexCoord').outputs['Object']; w=n.add('ShaderNodeTexNoise',i={'Vector':ge,'Scale':38.,'Detail':3.}).outputs[0]; tr=n.add('ShaderNodeBsdfTransparent'); mx=n.add('ShaderNodeMixShader',i={0:n.math('MULTIPLY',t.outputs[1],n.step(w,.30,.36,.35,.95)),1:tr.outputs[0],2:e.outputs[0]}); n.add('ShaderNodeOutputMaterial',i={0:mx.outputs[0]}); m.surface_render_method='DITHERED'; av=n.add('ShaderNodeOutputAOV'); av.aov_name='ID'; av.inputs[1].default_value=.30; z_.data.materials.append(m); at=z_.data.attributes.new('uv','FLOAT_VECTOR','POINT'); at.data.foreach_set('vector',np.array([(0,0,0),(1,0,0),(1,1,0),(0,1,0)],np.float32).ravel()); z_.location=(KISTE[0],KISTE[1]-.19-.0105,.02+.20-H/2+.0)
    H0=.42+.022; R['lampe']=oellampe(LAMPE.x,LAMPE.y+.128,H0); R['flamme']=flamme(); R['docht']=Vector((LAMPE.x,LAMPE.y-.002,H0+.103)); rolle(.185,-.98,H0+.034,(.9,.4,0)); rolle(.205,-1.06,H0+.0425,(0,0,1)); rolle(-.21,-1.07,H0+.0425,(0,0,1),.030)
    # Schale mit Wasser und Tuch, Flaschen, Moerser neben der Kiste
    to=toon('NSchale','#4f7a86','#25324e','#121530',rim=.8,spec=.3,brush=.12,line_id=.7); s_=dreh('NSchale',[(.001,0),(.06,0),(.066,.012),(.12,.055),(.150,.105),(.143,.108),(.112,.062),(.001,.040)],to,36); store_rest(s_); outline(s_,.0022); s_.location=(-.50,-.80,.045); wa=dreh('NWasser',[(.001,.088),(.131,.088)],toon('NWasserM','#8a4a4a','#4a2436','#20101e',rim=.9,spec=.6,brush=.05,line_id=.72),36); store_rest(wa); wa.location=s_.location
    for x,y,c,h_,r_ in((.52,-.86,'#4a8a6a',.21,.040),(.63,-.80,'#b0703a',.16,.046),(.60,-.95,'#6a5aa0',.13,.036)): f=flasche(x,y,.045,c,h_,r_); store_rest(f) if 'rest' not in f.data.attributes else 0; outline(f,.0018)
    # Rippen des Wals als Zeltstangen, Firstseil, Haken
    for sx in(-1,1):
        P=[(sx*1.86,1.0,-.1),(sx*2.02,1.02,1.0),(sx*1.92,1.0,2.2),(sx*1.50,.95,3.3),(sx*.62,.85,4.1),(0,.80,4.35)]; r=rohr([tuple(p) for p in NSglatt(P,44)],list(np.interp(np.linspace(0,1,44),(0,.15,.6,1),(.085,.062,.056,.040))),kn,14,'NRippe',.72); store_rest(r) if 'rest' not in r.data.attributes else 0; outline(r,.0042); r.visible_shadow=False
        for z in(1.35,2.2): o=torus('NSeil',T_(sx*(2.01 if z<2 else 1.92),1.02 if z<2 else 1.0,z)@Matrix.Rotation(rad(sx*(2 if z<2 else 10)),4,'Y'),.066,.011,stoff('seil'),1,1,18,7); store_rest(o) if 'rest' not in o.data.attributes else 0; outline(o,.0016)
    # haengende Kraeuter, Seesterne, Glaeser an Schnueren
    gr=[toon(f'NKraut{i}',*c,rim=.4,brush=.2,line_id=.58+.03*i) for i,c in enumerate((('#7d8a4a','#3a4038','#1a1e28'),('#9a6a4a','#4a2e38','#20162a'),('#6a5a8a','#33284e','#171230')))]; R['haeng']=[]; q=random.Random(8)
    for i,(x,y,z,k) in enumerate(((-1.50,.85,2.75,0),(-1.22,.90,3.05,1),(1.28,.88,2.95,2),(1.58,.82,2.55,0),(-1.70,.80,2.30,2))):
        e=leer('NHaeng'); e.location=(x,y,z+.55); O=[rohr([(0,0,0),(0,0,-.55)],.0035,stoff('seil'),5)]
        for j in range(16): a=q.uniform(0,6.28); w_=q.uniform(.02,.085); L_=q.uniform(.20,.34); O.append(rohr([(0,0,-.50),(math.cos(a)*w_*.4,math.sin(a)*w_*.4,-.50-L_*.5),(math.cos(a)*w_,math.sin(a)*w_,-.50-L_)],[.0035,.008,.0015],gr[k],5,flat=.5))
        [store_rest(o) for o in O if 'rest' not in o.data.attributes]; o=fertig(O,'NKraeuter',.0016); o.parent=e; o.visible_shadow=False; R['haeng'].append(e)
    # Sitz des Helden: Kiste mit Decke; Ballen hinten; Becher, Muscheln
    si=kiste(.46,.16,.46,.44,.335); de=mesh_decke(.46,.16,.375); 
    for x,y,z,a,b,h_ in((-1.15,.75,.16,.34,.24,.17),(-.80,.92,.13,.26,.20,.14),(1.22,.72,.17,.34,.26,.18)): o=sack(x,y,z,a,b,h_)
    for i in range(14): x,y=q.choice((-1,1))*q.uniform(.72,1.5),q.uniform(-1.3,.3); o=dreh('NMuschel',[(.001,.0),(.020,.004),(.026,.010),(.012,.020),(.001,.024)],kn,10); store_rest(o); o.scale=(q.uniform(.6,1.2),)*3; o.location=(x,y,.01); o.rotation_euler=(q.uniform(-.4,.4),q.uniform(-.4,.4),q.uniform(0,6)); outline(o,.0012)
    return R
def NSglatt(P,n):
    P=np.asarray(P,float); Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]); t=np.linspace(0,len(P)-1-1e-9,n); i=t.astype(int); f=(t-i)[:,None]; a,b,c,d=Q[i],Q[i+1],Q[i+2],Q[i+3]; return .5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f**3)
def mesh_decke(x,y,z):
    nu=30; V_=[]
    for j in range(nu+1):
        for i in range(nu+1): u,v=i/nu*2-1,j/nu*2-1; a,b=u*.34,v*.33; d=max(abs(a)-.235,abs(b)-.225,0); V_.append((x+a-(.5*d if abs(a)>.235 else 0)*np.sign(a),y+b-(.5*d if abs(b)>.225 else 0)*np.sign(b),z+.012-min(d*2.4,.30)+.006*math.sin(u*7+v*4)+.012*math.sin((u if abs(b)>.225 else v)*11)*(d>0)))
    F=[(j*(nu+1)+i,j*(nu+1)+i+1,(j+1)*(nu+1)+i+1,(j+1)*(nu+1)+i) for j in range(nu) for i in range(nu)]; o=mesh_ob('NDecke',V_,F); o.data.materials.append(cloth_mat('NDeckeM','#a5673c','#5a2f34','#24131f',sc=1.,rim=.4,lid=.57,amt=.5,dirt='#6e3f34')); store_rest(o); m=o.modifiers.new('d','SOLIDIFY'); m.thickness=.014; outline(o,.0024); return o
def sack(x,y,z,a,b,h_):
    nu,nv=28,16; V_=[]
    for j in range(nv+1):
        p=math.pi*(j/nv-.5)
        for i in range(nu): t=2*math.pi*i/nu; c=abs(math.cos(p))**.55; k=1+.07*noise.noise(Vector((math.cos(t)*2+x,math.sin(t)*2+y,p*2))); V_.append((x+a*math.cos(t)*c*k,y+b*math.sin(t)*c*k,z+h_*math.sin(p)*k))
    F=[(j*nu+i,j*nu+(i+1)%nu,(j+1)*nu+(i+1)%nu,(j+1)*nu+i) for j in range(nv) for i in range(nu)]; o=mesh_ob('NSack',V_,F); o.data.materials.append(cloth_mat('NSackM','#9a7a58','#4a3440','#20162a',sc=1.,rim=.4,lid=.55,amt=.6,dirt='#6a4f48')); store_rest(o); outline(o,.003); return o
