"""IM MAUL, neue Welt-Teile: Dorf am Wrack, Kind mit Eimer, Brunnen, Segel und Tuecher mit Zeichen, Schwerter im Gaumen, Wasser, grosse Welle, Meer im Ungeheuer"""
from k2_tanz import *
from k2_wirkung import *
from world import tube, wood, rocks, ship, skeleton, sand_mat, flat_dark
from clothes import box, join
from kopf import kopf_netz, Schaedel, FORM, HOCH, NULL, welt as kwelt
import anime_kopf as AK, gesicht as GES2, figuren as FI, world, kopf as KO
from m_tanz import *
WASSER=(('#1b6a78',1.0),('#3fc0ba',1.2),('#eafffa',1.5)); ZEIT=[]
def R3(x=0,y=0,z=0): return (Matrix.Rotation(rad(z),4,'Z')@Matrix.Rotation(rad(x),4,'X')@Matrix.Rotation(rad(y),4,'Y'))
def leer(name): e=bpy.data.objects.new(name,None); bpy.context.scene.collection.objects.link(e); return e
def kopie(o,name=None): q=o.copy(); bpy.context.scene.collection.objects.link(q); q.name=name or o.name; return q
def bewegt(o,M): o.data.transform(M); o.data.update(); return o
def fertig(O,name,kontur=.006): o=join(O,name); store_rest(o) if 'rest' not in o.data.attributes else None; outline(o,kontur) if kontur else 0; return o
def rohr(P,R,mat,k=10,name='Rohr',flat=1.): return tube([Vector(p) for p in P],R if isinstance(R,(list,tuple)) else [R]*len(P),mat,k,name,flat)
def dreh(name,prof,mat,n=24,falte=None,rund=True):
    """Drehkoerper aus (r,z)"""
    V_=[];F_=[]; m=len(prof)
    for r,z in prof:
        for i in range(n): a=2*math.pi*i/n; q=r*(1+(falte(a,z) if falte else 0)); V_.append((math.cos(a)*q,math.sin(a)*q,z))
    for j in range(m-1): F_+=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for i in range(n)]
    o=mesh_ob(name,V_,F_,rund); o.data.materials.append(mat); return o
# ================================================================ Stoffe
_S={}
def stoff(n):
    if n in _S: return _S[n]
    K=dict(holz=lambda:wood('MHolz','#5d4a44','#2d2436','#15101f',5.),seil=lambda:toon('MSeil','#8a7458','#4b3a42','#241b2a',brush=.3,brush_scale=30,rim=.3,line_id=.33),stein=lambda:toon('MStein','#6b6a74','#34344a','#171828',brush=.28,brush_scale=5,rim=.45,line_id=.14),eisen=lambda:toon('MEisen','#5a5c6c','#262838','#0f101c',brush=.3,brush_scale=12,rim=.7,line_id=.36),stahl=lambda:toon('MStahl','#8e93a6','#444a62','#1b1d30',brush=.32,brush_scale=9,rim=.9,line_id=.62),rost=lambda:toon('MRost','#8a5a44','#452a34','#1e1220',brush=.4,brush_scale=11,rim=.5,line_id=.6),messing=lambda:toon('MMessing','#b58a45','#5d3c34','#2a1a24',brush=.2,brush_scale=12,rim=.8,line_id=.66),leder=lambda:toon('MLeder','#5a3a30','#2c1b26','#140c18',brush=.25,brush_scale=24,rim=.4,line_id=.64),tuchrot=lambda:toon('MTuchRot','#9c2f34','#4c1628','#220a1a',brush=.2,brush_scale=14,rim=.3,line_id=.68),tuchblau=lambda:toon('MTuchBlau','#3a4f78','#1e2646','#0d1024',brush=.2,brush_scale=14,rim=.3,line_id=.67),glas=lambda:leuchtstoff('MLaterne','#ffb84a',2.2),mark=lambda:leuchtstoff('MGlutkern','#fff0b8',2.6),sandfall=lambda:toon('MSandfall','#b0a292','#6a5a62','#3a2e40',brush=.3,brush_scale=40,rim=.2,line_id=.05))
    _S[n]=K[n](); return _S[n]
def zeichentuch(name,grund,schatten,tief,bild,kasten,deck=.92,ruhe='uv',abw=.16):
    """Tuch mit eingewebtem Zeichen; kasten: Lage im Tuch (u0,v0,u1,v1), u nach rechts, v nach oben"""
    im=bpy.data.images.load(f'{WD}/wz/{bild}.png',check_existing=True)
    def fn(n):
        at=n.add('ShaderNodeAttribute',attribute_name=ruhe).outputs['Vector']; x,y,_=n.add('ShaderNodeSeparateXYZ',i={0:at}).outputs; u0,v0,u1,v1=kasten; v=n.add('ShaderNodeCombineXYZ',i={0:n.math('DIVIDE',n.math('SUBTRACT',x,u0),u1-u0),1:n.math('DIVIDE',n.math('SUBTRACT',y,v0),v1-v0)}).outputs[0]; t=n.add('ShaderNodeTexImage',image=im,extension='CLIP',interpolation='Cubic'); n.l.new(v,t.inputs[0])
        a=n.add('ShaderNodeTexNoise',i={'Vector':at,'Scale':9.,'Detail':5.}).outputs[0]; c=n.mix(n.step(a,.50,.66,0,.55),hexc(grund),hexc(schatten)); f=n.add('ShaderNodeTexNoise',i={'Vector':at,'Scale':60.,'Detail':2.}).outputs[0]; k=n.math('MULTIPLY',n.math('MULTIPLY',t.outputs[1],deck),n.step(f,.20,.34,1-abw,1.)); return n.mix(k,c,t.outputs[0])
    return toon(name,grund,schatten,tief,brush=.10,brush_scale=2.,rim=.15,base_fn=fn,line_id=.45)
class Tuch:
    """gespanntes oder haengendes Tuch, das im Wind Wellen schlaegt. fn(u,v,t)->Ort; u 0..1 nach rechts (fuer den Betrachter), v 0..1 nach oben"""
    def __init__(s,name,mat,fn,nu=34,nv=26,seed=1,zerrissen=.0,asp=1.):
        s.fn,s.nu,s.nv=fn,nu,nv; F_=[]
        for j in range(nv):
            for i in range(nu):
                u,v=(i+.5)/nu,(j+.5)/nv; r=max(0,1-v*6.)*.9+max(0,abs(u-.5)*2-.90)*5.
                if zerrissen and noise.noise(Vector((u*9+seed,v*3.,seed*3.1)))*1.2+r*.75>1.25-zerrissen: continue
                a=j*(nu+1)+i; F_.append((a,a+1,a+nu+2,a+nu+1))
        U,W_=np.meshgrid(np.linspace(0,1,nu+1),np.linspace(0,1,nv+1)); s.U,s.V=U.ravel(),W_.ravel(); s.o=mesh_ob(name,fn(s.U,s.V,0.),F_); s.o.data.materials.append(mat)
        for n_,A in(('uv',np.stack([s.U*asp,s.V,0*s.U],1)),('rest',np.stack([s.U*3*asp,s.V*3,0*s.U],1))): at=s.o.data.attributes.new(n_,'FLOAT_VECTOR','POINT'); at.data.foreach_set('vector',A.astype(np.float32).ravel())
        m=s.o.modifiers.new('dick','SOLIDIFY'); m.thickness=.014; m.offset=0
    def setze(s,t): netz(s.o,s.fn(s.U,s.V,t))
# ================================================================ Koepfe und Leute
def kopfbild(name,sp,**k):
    """gezeichnetes Gesicht samt Augen als ein Bild (Haut, Auge, Linien)"""
    alt=GES2.mund
    if 'eigenmund' in sp: GES2.mund=lambda F,M: (F.strich(GES2.weich(sp['eigenmund'],40),GES2.anschwell(40,.3,.3,.0052),GES2.LINIE),F.strich(GES2.weich([(-.014,.094),(0,.091),(.014,.094)],20),GES2.anschwell(20,.4,.4,.0035),'#9a5148',.5))
    c,a,e,ir,l=GES2.male(sp,**k); GES2.mund=alt; h_=GES2.rgb(sp['haut'][0]); im=h_*(1-l[...,None])+e*l[...,None]; im=im*(1-a[...,None])+c*a[...,None]; import cv2; q=cv2.resize(im,(GES2.BW//2,GES2.BH//2),interpolation=cv2.INTER_AREA); return AK.bild(name,q,np.ones(q.shape[:2],np.float32),True)
def leutekopf(name,sp,form,bilder):
    f={k:(dict(v) if isinstance(v,dict) else v) for k,v in FORM.items()}
    for k,v in form.items(): f[k]={**f[k],**v} if isinstance(v,dict) else v
    Vl,F_=kopf_netz(f); S=Schaedel(Vl,F_); ob=mesh_ob(name,KO.welt(Vl),F_); store_rest(ob); B=[kopfbild(f'{name}_{k}',sp,**q) for k,q in bilder.items()]; cols=sp['haut']
    def base(n): v,vorn=AK.uv(n); t=AK.tex(n,B[0],v); t.name='Gesicht'; return n.mix(n.math('MULTIPLY',t.outputs[1],vorn),hexc(cols[0]),t.outputs[0])
    m=toon(name+'Haut',*cols,t1=.30,t2=.04,soft=.02,brush=0.,rim=.35,base_fn=base,line_id=.15); ob.data.materials.append(m); return ob,S,m,B
def huelle(S,name,mat,K,off,nz=.0,n=64,dick=.05):
    """Tuch um den Kopf: K = Hoehen von unten nach oben, off(az,z) Abstand zur Haut; Mindestweite am Hals"""
    V_=[];F_=[]; m=len(K)
    for z in K:
        for i in range(n):
            az=2*math.pi*i/n; d=Vector((math.sin(az),-math.cos(az),0)); q=S.b.ray_cast(Vector((0,0,min(.98,max(.02,z))))+d*2,-d); r=((q[0].xy.length if q[0] else .2)); r=max(r if z>.05 else .30,.30 if z<.16 else .0)+off(az,z); V_.append((d.x*r,d.y*r,z))
    F_=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(m-1) for i in range(n)]; o=mesh_ob(name,KO.welt(np.array(V_)),F_); o.data.materials.append(mat); q=o.modifiers.new('d','SOLIDIFY'); q.thickness=dick*HOCH; q.offset=-1; return o
def kapuze(S,mat,name,auf=56,top=30.):
    """Kapuze: Schale um den Schaedel, vorn ein Bogen als Oeffnung, Saum nach aussen gerollt, Zipfel hinten"""
    V_=[];F_=[]; E_=np.r_[np.linspace(-58,top,34),np.linspace(top,90,18)[1:]]; na=64
    for e in E_:
        w=auf*(max(0.,1-(max(0.,e+6)/(top+6))**2.3))**.5*(1-.16*sst(-e,10,58)) if e<top else 0.; zu=sst(e,top,top+14)
        for i in range(na):
            a=w+(360-2*w)*i/(na-1); p,n=S.at(a,e); k=min(i,na-1-i)/(na-1)*(360-2*w); rand=math.exp(-(k/8.)**2)*(1-zu) if e<top else math.exp(-((e-top)/7.)**2)*math.exp(-(min(a,360-a)/26.)**2); hi=math.exp(-((a-180)/42)**2)*sst(e,-25,35)*(1-sst(e,55,90)); o=.062+.040*rand+.17*hi+.014*math.sin(e*.17+2.*math.cos(math.radians(a)))*(1-rand)+.05*sst(-e,10,55); V_.append(p+n*o+Vector((0,-.13*rand-.05*math.exp(-((e-top)/16.)**2)*max(0,math.cos(math.radians(a))),0)))
    F_=[(j*na+i,j*na+i+1,(j+1)*na+i+1,(j+1)*na+i) for j in range(len(E_)-1) for i in range(na-1)]
    o=mesh_ob(name,KO.welt(np.array([tuple(v) for v in V_])),F_); o.data.materials.append(mat); q=o.modifiers.new('d','SOLIDIFY'); q.thickness=.045*HOCH; q.offset=-1; return o
def flicken(o,az,z,b,h_,mat,name='Flicken'):
    """aufgenaehter Flicken, liegt auf dem Umhang o, mit groben Stichen am Rand"""
    from mathutils.bvhtree import BVHTree
    B=BVHTree.FromPolygons([v.co.copy() for v in o.data.vertices],[tuple(p.vertices) for p in o.data.polygons]); n=9
    def auf(u,v,ab=.006): a=az+u*b; d=Vector((math.sin(a),-math.cos(a),0)); q=B.ray_cast(Vector((0,0,z+v*h_))+d*1.5,-d); return (q[0] if q[0] else d*.25+Vector((0,0,z+v*h_)))+d*ab
    V_=[tuple(auf(-1+2*i/(n-1),-1+2*j/(n-1)+.06*math.sin(i*1.7))) for j in range(n) for i in range(n)]; p=mesh_ob(name,V_,[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for j in range(n-1) for i in range(n-1)]); p.data.materials.append(mat); O=[p]; m=6
    for k in range(m):
        t=-.82+1.64*k/(m-1)
        for a,c in(((t,.84),(t+.05,1.13)),((t,-.84),(t-.05,-1.13)),((.84,t),(1.13,t+.05)),((-.84,t),(-1.13,t-.05))): O.append(rohr([auf(*a,.006),auf((a[0]+c[0])/2,(a[1]+c[1])/2,.013),auf(*c,.004)],.0042,stoff('seil'),5,'Stich'))
    return O
def eimer(r=.15,hh=.26,name='Eimer'):
    O=[dreh(name,[(r*.02,0),(r*.80,0),(r*.80,.004),(r,hh),(r*1.02,hh+.004),(r*.93,hh+.004),(r*.74,.03),(r*.02,.03)],stoff('holz'),20)]
    for z,q in((.05,.845),(hh*.78,.965)): O.append(dreh('Reif',[(r*q,z),(r*q+.008,z+.004),(r*q+.012,z+.026),(r*q+.004,z+.03)],stoff('eisen'),20))
    return O
def hand(mat,s,P,nach,k=1.):
    """kleine Hand, die ueber einen Rand greift: P Mitte des Randes, nach = Richtung ins Gefaess, Finger liegen innen"""
    P=Vector(P); d=Vector(nach).normalized(); y=Vector((0,0,1)).cross(d).normalized(); u=Vector((0,0,1)); O=[]; f=lambda a,b,c: P+(d*a+u*b+y*c)*k
    for i in range(4): c=(-.030+.020*i); O.append(rohr([f(-.030,-.028,c),f(-.024,.010,c),f(.002,.022,c),f(.020,.004,c*.96),f(.022,-.020,c*.92)],[.0105*k,.0108*k,.0102*k,.0094*k,.0076*k],mat,8,'Finger'))
    O.append(rohr([f(-.060,-.060,0),f(-.045,-.040,0),f(-.030,-.018,0)],[.030*k,.040*k,.030*k],mat,10,'Ballen',.62)); O.append(rohr([f(-.034,-.038,-.026*s),f(-.014,-.012,-.048*s),f(-.004,.014,-.046*s)],[.014*k,.012*k,.009*k],mat,8,'Daumen')); return O
UMHANG=(('#6a5648','#33283a','#181222'),('#4d5870','#262c48','#111426'),('#7d6a52','#3f3040','#1e1628'),('#5b3f46','#2c1d32','#140d1c'),('#45564e','#222c3a','#10151f'))
def umhang(name,cols,seed,h_=1.42,offen=0.):
    """langer Umhang mit Falten, ausgefranster Saum, Gurt aus Seil"""
    m=toon(name,*cols,brush=.16,brush_scale=9,rim=.28,line_id=.40+.02*seed); V_=[];F_=[]; n=56; K=np.linspace(0,1,24)
    for t in K:
        rx=float(np.interp(t,(0,.25,.5,.62,.80,.92,.97,1),(.33,.285,.235,.215,.245,.225,.15,.085))); ry=float(np.interp(t,(0,.25,.5,.62,.80,.92,.97,1),(.29,.245,.195,.170,.175,.150,.12,.08)))
        for i in range(n): a=2*math.pi*i/n; f=(1-t)**1.1*.15*math.sin(8*a+seed*2+1.7*math.sin(2*a+seed))+.022*math.sin(13*a+t*9+seed); z=.07+h_*t+(.05*noise.noise(Vector((a*3,seed*2.,0)))*(1-t)**6); V_.append((math.cos(a)*rx*(1+f),math.sin(a)*ry*(1+f)+.02*(1-t),z))
    F_=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(23) for i in range(n)]; o=mesh_ob(name,V_,F_); o.data.materials.append(m); q=o.modifiers.new('d','SOLIDIFY'); q.thickness=.014; q.offset=-1; O=[o]
    a_=np.linspace(0,2*math.pi,26); z=.07+h_*.60; O.append(rohr([(math.cos(a)*.222,math.sin(a)*.180,z+.008*math.sin(3*a)) for a in a_],.013,stoff('seil'),7)); O.append(rohr([(.05,-.18,z),(.07,-.20,z-.10),(.06,-.21,z-.24)],[.012,.011,.008],stoff('seil'),6))
    for s_ in(1,-1): O.append(rohr([(s_*.10,.05,.05),(s_*.105,-.06,.055),(s_*.11,-.16,.045),(s_*.11,-.20,.035)],[.050,.056,.046,.020],stoff('leder'),10,'Stiefel',1.0))
    return O,m
def anwenden(o):
    bpy.context.view_layer.objects.active=o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True)
    for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)
    return o
def leute(anzahl=5):
    """Erwachsene: Kapuze, Tuch ueber Mund und Nase, man sieht nur die Augen; leerer Eimer in beiden Haenden"""
    L_=[]; HA=[FI.HELL,FI.BRAUN,FI.MITTE,FI.DUNKEL,FI.LIGHT]; AU=[('#1f3a2a','#4f9a62','#c8f0b8'),('#3a2010','#9a6228','#f0c878'),('#14304a','#3a86b8','#c0e8ff'),('#2a1a10','#6a4424','#d8a868'),('#3a2848','#8a6ab0','#e0ccf0')]
    for k in range(anzahl):
        sp=dict(haut=HA[k],auge=dict(farbe=AU[k],hu=.050,hl=.022,iris=(.034,.041),licht=1.1),braue=dict(P=((.045,.470),(.105,.497),(.175,.505),(.250,.478)),d=.018,zacken=2),hoehle=.25,nase=.7); ob,S,m,_=leutekopf(f'Leut{k}',sp,dict(w={.30:.262,.40:.278}),dict(a=dict(hoch=0.,runter=-.35,brauehoch=.5,blick=(0,.004)))); tu=toon(f'LeutTuch{k}',*UMHANG[(k+2)%5],brush=.2,brush_scale=11,rim=.25,line_id=.52); O,um=umhang(f'LeutUmhang{k}',UMHANG[k],k+1)
        sc=huelle(S,'Mundtuch',tu,list(np.linspace(-.30,.305,17)),lambda a,z:.050+.050*math.exp(-(min(a,6.2832-a)/.30)**2)*sst(z,.10,.24)+.030*math.sin(z*38+2*math.sin(a+k))+.02*math.sin(3*a+k)+(.10*sst(-z,0,.3)),dick=.04); ka=kapuze(S,um,'Kapuze'); KO_=[anwenden(q) for q in(ob,sc,ka)]; z=1.42+.07-.02; MK_=T_(0,.0,z-KO.NULL[2]+.035)@Matrix.Identity(4); [bewegt(q,MK_) for q in KO_]
        H_=sp['haut']; hm=toon(f'LeutHand{k}',*H_,t1=.30,rim=.3,line_id=.16); B=[bewegt(q,T_(0,-.34,.83)) for q in eimer()]; A=[]
        for s_ in(1,-1): A+=hand(hm,s_,(s_*.148,-.34,1.088),(-s_,0,0)); A.append(rohr([(s_*.165,.0,1.335),(s_*.255,-.02,1.22),(s_*.285,-.10,1.10),(s_*.255,-.23,1.045),(s_*.215,-.315,1.035)],[.055,.078,.072,.066,.072],um,14,'Aermel'))
        O+=flicken(O[0],(.5,-.45,.3,-.3,.6)[k],(.55,1.16,.50,.6,1.12)[k],.28,.10,tu); o=fertig([anwenden(q) for q in O]+A+B,f'Leute{k}',.005); kp=fertig(KO_,f'LeuteKopf{k}',.004); L_.append((o,kp))
    return L_
class Kind:
    """das Kind: schaut in den leeren Eimer, dreht ihn um, es rieselt nur Sand; dann schaut es hoch"""
    HO=Vector((0,0,1.0))
    def __init__(s,ort,yaw):
        sp=dict(haut=FI.HELL,augengroesse=1.0,auge=dict(xi=.052,xo=.238,zi=.335,zo=.345,hu=.098,hl=.040,iris=(.056,.080),farbe=('#10354a','#2f9ec4','#c4f4ff'),wimper=.0115,ecke=.012,falte=.020,licht=1.35,spitzen=1,iz=-.002),braue=dict(P=((.070,.492),(.115,.508),(.165,.506),(.225,.484)),d=.0135,farbe='#4a3026',zacken=0),hoehle=.0,nase=.55,eigenmund=[(-.030,.118),(-.012,.1255),(.006,.1245),(.030,.117)],vorher=[lambda F:[F.poly(GES2.ell(q*.175,.262,.050,.026),'#d9705e',.38,.010) for q in(1,-1)]])
        fo=dict(w={0:.060,.035:.118,.07:.156,.11:.194,.15:.229,.23:.278,.30:.298,.40:.308,.50:.318,.60:.320,.70:.312},np={.225:0,.243:.014,.257:.030,.270:.036,.285:.030,.315:.018,.36:.010,.41:.006,.46:.002,.51:0,.55:0},braue=.002,wange=.016,hohl=.0,kinn=.004)
        s.ob,S,s.m,s.B=leutekopf('Kind',sp,fo,dict(runter=dict(o=.72,blick=(0,-.018),brauehoch=.9),hoch=dict(o=1.,blick=(0,.012),brauehoch=1.5),zu=dict(o=.05,brauehoch=.8))); um=('#8a5c3c','#46303a','#221826'); O,ub=umhang('KindUmhang',um,7); tu=stoff('tuchrot'); sc=huelle(S,'KindTuch',tu,list(np.linspace(-.34,.03,13)),lambda a,z:.070+.040*math.sin(z*40+2*math.sin(a))+.02*math.sin(3*a)+.12*sst(-z,0,.34),dick=.05); ka=kapuze(S,ub,'KindKapuze',58,31.); HR=[]; hm=toon('KindHaar','#5a3a2a','#2c1b22','#150c14',brush=.1,rim=.5,line_id=.35); q=random.Random(4)
        for i in range(27):    # Haarstraehnen unter der Kapuze: Pony bis knapp ueber die Brauen, seitlich laenger
            a=-62+124*i/26+q.uniform(-2.5,2.5); l=(.20+.05*math.sin(i*1.9)+.04*q.random())*(1.+1.0*sst(abs(a),34,58)); P=[]
            for k in range(8): u=k/7; r,nn=S.at(a+5*math.sin(i*2.1)*u*(1-.5*u),44-l*(150+70*sst(abs(a),30,50))*u); P.append(r+nn*(.022+.030*math.sin(u*2.6)+.007*(i%3)))
            HR.append(rohr([tuple(KO.welt(np.array(tuple(x)))) for x in P],[.0125*(1-.93*(k/7)**1.5)+.0004 for k in range(8)],hm,7,'Strohaar',.95))
        s.kopf=leer('KindKopfDreh'); hals=Vector(KO.welt(np.array((0,.02,-.06)))); KO_=[anwenden(x) for x in(s.ob,ka)]+HR; [bewegt(x,T_(*(-hals))) for x in KO_]; kp=fertig(KO_,'KindKopf',.0035); kp.parent=s.kopf; bewegt(sc,T_(*(-hals))); s.sc=fertig([anwenden(sc)],'KindTuchR',.0035); s.s=.62; O+=flicken(O[0],-.42,1.14,.24,.085,tu)+flicken(O[0],.55,.62,.30,.10,stoff('tuchblau')); s.leib=fertig([anwenden(x) for x in O],'KindLeib',.004)
        s.hm=toon('KindHand',*FI.HELL,t1=.30,rim=.3,line_id=.16); B=eimer(.155,.27,'KindEimer'); [bewegt(x,T_(0,0,-.262)) for x in B]; H_=[]
        for s_ in(1,-1): H_+=hand(s.hm,s_,(s_*.153,0,.0),(-s_,0,0),.92)
        s.eimer=fertig(B+H_,'KindEimerR',.004); s.ort,s.yaw=Vector(ort),yaw; s.am=ub
        s.arm=[]; k=12; m=9
        for s_ in(1,-1): o=mesh_ob('KindAermel',[(0,0,0)]*(k*m),[(j*k+i,j*k+(i+1)%k,(j+1)*k+(i+1)%k,(j+1)*k+i) for j in range(m-1) for i in range(k)]); o.data.materials.append(ub); at=o.data.attributes.new('rest','FLOAT_VECTOR','POINT'); at.data.foreach_set('vector',np.array([(math.cos(6.283*i/k)*.08,math.sin(6.283*i/k)*.08,j*.06) for j in range(m) for i in range(k)],np.float32).ravel()); outline(o,.004); s.arm.append(o)
        s.sand=Strom('KindSand',stoff('sandfall'),70,-9.,9); r=random.Random(3); s.T0=12.42; T=s.T0
        while T<14.4: s.sand.dazu(h(T),(r.uniform(-.045,.045),r.uniform(-.02,.02),0),(r.uniform(-.06,.06),r.uniform(-.10,.02),-.2),r.uniform(.006,.015),.42); T+=.011 if T<13.3 else .03
    def setze(s,T):
        t=h(T); M=T_(*s.ort)@Matrix.Rotation(rad(s.yaw+2.5*math.sin(T*1.1)),4,'Z')@Matrix.Scale(s.s,4); s.leib.matrix_world=M; b=ez((T-11.7)/.85); w=78*b-6*ez((T-13.3)/.6)+3*math.sin(T*9)*b*(T<13.3); hoch=ez((T-13.25)/.5); gk=1.30; nk=Vector((0,-.02,1.49)); nick=26-10*b-30*hoch; s.kopf.matrix_world=M@T_(*nk)@R3(-nick*-1.,0,4*math.sin(T*1.3)+8*hoch)@Matrix.Scale(gk*1.12,4); s.sc.matrix_world=M@T_(*nk)@Matrix.Scale(gk*1.12,4)
        E=Vector((0,-.36,1.06+.06*b)); Me=M@T_(*E)@Matrix.Rotation(rad(w),4,'X'); s.eimer.matrix_world=Me; s.m.node_tree.nodes['Gesicht'].image=s.B[2 if .0<T-12.02<.13 or 0<T-13.18<.12 else (1 if T>13.25 else 0)]
        for o,s_ in zip(s.arm,(1,-1)):
            W=E+Matrix.Rotation(rad(w*.55),3,'X')@Vector((s_*.215,.02,-.055)); S_=Vector((s_*.165,0,1.335)); el=Vector((s_*.295,-.04,1.11+.03*b)); K=[S_*(1-u)**2+el*2*u*(1-u)*1.0+W*u*u for u in np.linspace(0,1,9)]; R_=[.058,.074,.078,.076,.072,.068,.066,.068,.074]; V_=[]
            for j,p in enumerate(K): d=(K[min(8,j+1)]-K[max(0,j-1)]).normalized(); a=d.cross(Vector((0,0,1))).normalized(); c=a.cross(d); V_+=[tuple(p+(a*math.cos(6.283*i/12)+c*math.sin(6.283*i/12))*R_[j]*(1+.07*math.sin(i*2.1+j*2.4))) for i in range(12)]
            netz(o,V_); o.matrix_world=M
        # Sand rieselt ueber den tiefsten Randpunkt
        ra=min((Me@Vector((math.cos(a)*.14,math.sin(a)*.14,0)) for a in np.linspace(0,6.283,24)),key=lambda p:p.z); s.sand.setze(t)
        for o in s.sand.B.O:
            if not o.hide_render: o.location=Vector(o.location)+ra if o.location.z>-50 else o.location
    def teile(s): return [s.leib,s.eimer,s.sc]+s.arm+list(s.kopf.children)+s.sand.B.O
# ================================================================ Brunnen
def brunnen():
    O=[]; r=random.Random(7); st=stoff('stein')
    for k in range(5):
        n=15
        for i in range(n):
            a=2*math.pi*(i+.5*(k%2))/n+r.uniform(-.03,.03); w=2*math.pi*.98/n*r.uniform(.86,.97); q=box('Stein',Vector((math.cos(a)*.98,math.sin(a)*.98,-.10+.20*k+r.uniform(-.008,.008))),Matrix.Rotation(a+r.uniform(-.06,.06),3,'Z')@Matrix.Rotation(r.uniform(-.05,.05),3,'X'),(.27*r.uniform(.92,1.1),w,.185*r.uniform(.9,1.02)),st,.22); O.append(q)
    O.append(dreh('Schacht',[(.86,.60),(.86,-3.4)],st,40)); ring=fertig(O,'Brunnenring',.007); H_=[]; ho=stoff('holz')
    for s_ in(1,-1): H_.append(rohr([(s_*1.18,-.55,-.1),(s_*1.16,-.56,1.3),(s_*1.14,-.60,2.55)],[.075,.07,.06],ho,8)); H_.append(rohr([(s_*1.17,-.56,1.45),(s_*1.0,.05,1.15),(s_*.98,.10,.75)],[.05,.045,.045],ho,7))
    H_.append(rohr([(-1.34,-.60,2.50),(0,-.61,2.46),(1.34,-.60,2.50)],[.06,.065,.06],ho,8)); H_.append(rohr([(-1.30,-.55,1.42),(1.30,-.55,1.44)],[.045,.045],ho,8)); rig=fertig(H_,'Brunnenholz',.006)
    S_=[rohr([(.30+.02*math.sin(z*9),-.50+.06*math.sin(z*3),z) for z in np.linspace(1.42,.80,10)]+[(.28,-.52,.62),(.22,-.42,.1),(.20,-.30,-1.2)],.016,stoff('seil'),7),rohr([(.30+.055*math.cos(a),-.55+.0*a,1.43+.055*math.sin(a)) for a in np.linspace(0,18,40)],.014,stoff('seil'),6)]; se=fertig(S_,'Brunnenseil',.003)
    eb=fertig([bewegt(q,T_(-1.28,.62,-.02)@R3(0,0,30)) for q in eimer(.17,.30)]+[bewegt(q,T_(1.42,.35,.14)@R3(84,0,70)) for q in eimer(.16,.28)],'Brunneneimer',.005)
    wa=dreh('Brunnenwasser',[(.001,0)]+[(.86*k/12,0) for k in range(1,13)],wasserstoff('BrunnenW','#0c4a58','#1f9a9a','#8ff0e2','#f4fffc',st=1.5),40)
    store_rest(wa); return [ring,rig,se,eb,wa]
# ================================================================ Wasser
def wasserstoff(name,tief='#0d3348',mitte='#17687c',hell='#3cb8b8',schaum='#effffb',st=1.,lang=(1.,1.,1.),sc=1.1,id_=.72):
    """Wasser in harten Farbflaechen: tief, mitte, hell, Schaum; 'schaum' (Punktwert) macht Gischt, ZEIT laesst es laufen"""
    m=mat_new(name); n=NT(m.node_tree); at=n.add('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']; z=n.add('ShaderNodeValue'); z.name='Zeit'; ZEIT.append(z.outputs[0]); off=n.add('ShaderNodeCombineXYZ',i={0:n.math('MULTIPLY',z.outputs[0],.10),1:n.math('MULTIPLY',z.outputs[0],-.9),2:n.math('MULTIPLY',z.outputs[0],.35)}).outputs[0]; v=n.add('ShaderNodeVectorMath',operation='ADD',i={0:n.add('ShaderNodeVectorMath',operation='MULTIPLY',i={0:at,1:lang}).outputs[0],1:off}).outputs[0]
    a=n.add('ShaderNodeTexNoise',i={'Vector':v,'Scale':sc,'Detail':3.,'Roughness':.55,'Distortion':1.3}).outputs[0]; b=n.add('ShaderNodeTexNoise',i={'Vector':v,'Scale':sc*3.1,'Detail':2.,'Distortion':.8}).outputs[0]; lw=n.add('ShaderNodeLayerWeight',i={'Blend':.45}).outputs['Facing']; f=n.add('ShaderNodeAttribute',attribute_name='schaum').outputs['Fac']; w=n.math('ADD',n.math('ADD',a,n.math('MULTIPLY',n.math('SUBTRACT',b,.5),.35)),n.math('MULTIPLY',lw,.20))
    c=n.mix(n.step(w,.46,.48,0,1),hexc(tief),hexc(mitte)); c=n.mix(n.step(w,.60,.62,0,1),c,hexc(hell)); ad=n.math('ABSOLUTE',n.math('SUBTRACT',b,.5)); li=n.step(ad,.012,.020,1,0); li=n.math('MULTIPLY',li,n.step(a,.50,.56,0,1)); c=n.mix(n.math('MULTIPLY',li,.75),c,hexc(schaum)); e=n.add('ShaderNodeTexNoise',i={'Vector':v,'Scale':sc*5.2,'Detail':2.5,'Distortion':1.6}).outputs[0]; zs=n.math('ADD',f,n.math('MULTIPLY',n.math('SUBTRACT',b,.5),1.5))
    sb=n.mix(n.step(e,.47,.49,0,1),hexc('#8fd3d6'),hexc(schaum)); sb=n.mix(n.math('MULTIPLY',n.step(n.math('ABSOLUTE',n.math('SUBTRACT',e,.56)),.010,.017,1,0),n.step(a,.44,.50,0,1)),sb,hexc('#4fb4bd'))      # gezeichneter Schaum: helle Flecken, blasse Schatten, feine Risse
    c=n.mix(n.step(zs,.48,.51,0,1),c,sb)
    em=n.add('ShaderNodeEmission',i={'Color':c,'Strength':st}); n.add('ShaderNodeOutputMaterial',i={0:em.outputs[0]}); o=n.add('ShaderNodeOutputAOV'); o.aov_name='ID'; o.inputs[1].default_value=id_; return m
def attr(o,name,A,typ='FLOAT'):
    at=o.data.attributes.get(name) or o.data.attributes.new(name,typ,'POINT'); at.data.foreach_set('value' if typ=='FLOAT' else 'vector',np.asarray(A,np.float32).ravel())
def gitter(name,nu,nv,mat): o=mesh_ob(name,[(0,0,-90)]*(nu*nv),[(j*nu+i,j*nu+i+1,(j+1)*nu+i+1,(j+1)*nu+i) for j in range(nv-1) for i in range(nu-1)]); o.data.materials.append(mat); return o
_rt=None
def rausch2(x,y):
    "schnelles glattes Rauschen (-1..1) fuer Felder"
    global _rt
    if _rt is None: _rt=np.random.RandomState(5).rand(64,64)*2-1
    i,j=np.floor(x).astype(int),np.floor(y).astype(int); u,v=x-i,y-j; u,v=u*u*(3-2*u),v*v*(3-2*v); g=lambda a,b:_rt[a%64,b%64]; return (g(i,j)*(1-u)+g(i+1,j)*u)*(1-v)+(g(i,j+1)*(1-u)+g(i+1,j+1)*u)*v
class Welle:
    """grosse Brandungswelle: konkave Wand, ueberschlagender Kamm, Gischtzaehne wie ein Gebiss. Laeuft in Richtung d (Einheitsvektor), Mitte p auf dem Boden unter dem Kamm"""
    def __init__(s,name,breit=44.,nu=120,nv=58,zaehne=46,seed=2):
        s.nu,s.nv,s.b=nu,nv,breit; s.m=wasserstoff(name+'W',lang=(1.5,.30,1.),sc=.55); s.o=gitter(name,nu,nv,s.m); s.u=np.linspace(-.5,.5,nu); s.q=np.linspace(0,1,nv); U,Q_=np.meshgrid(s.u,s.q); attr(s.o,'rest',np.stack([U*breit,Q_*26,0*U],-1),'FLOAT_VECTOR'); attr(s.o,'schaum',.62*np.exp(-((Q_-.60)/.045)**2)+.55*np.exp(-(Q_/.05)**2)+.35*np.exp(-((Q_-.72)/.06)**2)); r=random.Random(seed); s.z=[(-.5+(i+.5)/zaehne+r.uniform(-.004,.004),r.uniform(.55,1.25),r.uniform(-.3,.3),r.uniform(0,6)) for i in range(zaehne)]; zm=toon(name+'Schaum','#f2fffc','#9fdcd8','#4f9fae',brush=.14,brush_scale=3.,rim=.3,line_id=.78); k=8; s.zo=[]; V_=[];F_=[]
        for i in range(zaehne):
            g=len(V_); 
            for j in range(6): V_+=[(0,0,-90)]*k
            F_+=[(g+j*k+c,g+j*k+(c+1)%k,g+(j+1)*k+(c+1)%k,g+(j+1)*k+c) for j in range(5) for c in range(k)]
        s.zn=mesh_ob(name+'Zahn',V_,F_); s.zn.data.materials.append(zm); store_rest(s.zn)
    def setze(s,p,d,H,curl,t,zahn=1.,hoehe=None):
        p=np.array(p,float); d=np.array((d[0],d[1],0.)); d/=np.linalg.norm(d); e=np.array((-d[1],d[0],0.)); u=s.u*s.b; Hx=H*(1+.16*rausch2(u*.16+3,np.full_like(u,t*.5))+.06*rausch2(u*.6,np.full_like(u,t*.9))-.35*np.clip(np.abs(s.u)*2-.55,0,1)**2); cu=np.clip(curl+.16*rausch2(u*.13+9,np.full_like(u,t*.35)),0,1.25); V_=np.empty((s.nv,s.nu,3)); q=s.q[:,None]
        vor=q<.60; a=np.where(vor,q/.60,1.); ang=-math.pi*.5-(a**.92)*(math.pi*(.62+.66*cu[None])); R=.5*Hx[None]; fx=1.18*R*np.cos(ang)*(1+.0*a)+.55*R; fz=R+R*np.sin(ang); lip=np.stack([1.18*R[0]*np.cos(-math.pi*.5-math.pi*(.62+.66*cu))+.55*R[0],R[0]+R[0]*np.sin(-math.pi*.5-math.pi*(.62+.66*cu))],0)
        b=np.clip((q-.60)/.40,0,1); top=np.stack([-.75*Hx,1.10*Hx],0); end=np.stack([-3.4*Hx,0*Hx],0); m1=np.stack([lip[0]*.35-.05*Hx,np.maximum(lip[1],Hx*.9)+.16*Hx],0); bx=lip[0][None]*(1-b)**3+m1[0][None]*3*b*(1-b)**2+top[0][None]*3*b*b*(1-b)*.9+end[0][None]*b**3; bz=lip[1][None]*(1-b)**3+m1[1][None]*3*b*(1-b)**2+top[1][None]*3*b*b*(1-b)+end[1][None]*b**3
        x=np.where(vor,fx,bx); z=np.where(vor,fz,bz); U=np.broadcast_to(u[None],x.shape); k=.055*H*(rausch2(U*.45+q*1.,q*9-t*1.6)+.5*rausch2(U*1.1,q*19-t*2.4))*np.clip(q*8,0,1); x=x+k; z=np.maximum(z+k*.4,-.3); V_[:]=p+d*x[...,None]+e*U[...,None]; V_[...,2]=p[2]+z
        if hoehe is not None: V_[...,2]=np.maximum(V_[...,2],hoehe(V_[...,0],V_[...,1])+.01) if False else V_[...,2]
        netz(s.o,V_); s.lip=V_[int(round(.60*(s.nv-1)))]; inn=V_[int(round(.55*(s.nv-1)))]; Z_=[]; k=8
        for (uu,g,sp,ph) in s.z:
            i=(uu+.5)*(s.nu-1); j=int(min(s.nu-2,i)); w=i-j; P=s.lip[j]*(1-w)+s.lip[j+1]*w; I=inn[j]*(1-w)+inn[j+1]*w; T=P-I; T/=np.linalg.norm(T)+1e-9; L_=.20*H*g*zahn*(1+.15*math.sin(t*5+ph)); r0=.042*H*g*min(1,zahn*1.5)
            for c in range(6): v=c/5; C=P+T*(L_*v*.55)+np.array((0,0,-1.))*L_*v*v*.75+e*(sp*.25*L_*v)+d*(.10*L_*v); r=r0*(1-v)**.8*(1+.25*math.sin(c*2+ph))+.002; Z_+=[tuple(C+e*(math.cos(6.283*a/k)*r)+d*(math.sin(6.283*a/k)*r*.8)) for a in range(k)]
        netz(s.zn,Z_)
    def aus(s,ja): weg(s.o,ja); weg(s.zn,ja)
class Flut:
    """Wasserzunge, die aus dem gespaltenen Leib nach Norden ins Becken laeuft"""
    def __init__(s,nu=46,nv=90): s.nu,s.nv=nu,nv; s.m=wasserstoff('FlutW',lang=(1.1,.45,1.),sc=.75); s.o=gitter('Flut',nu,nv,s.m)
    def setze(s,y0,y1,t,br=7.5,hh=1.6,mx=lambda y:0.,prof=None):
        q=np.linspace(0,1,s.nv)[:,None]; u=np.linspace(-1,1,s.nu)[None]; y=y0+(y1-y0)*q; br_=br*(.35+.65*sst_(q,0,.35))*(1+.22*rausch2(y*.35,np.full_like(y,t*.8)))*np.sqrt(np.clip((1-q)/.10,0,1))+.02; x=u*br_+np.vectorize(mx)(y); y=y+(1-.75*sst_(y1,41.,46.))*(1.9*rausch2(x*.42+5,np.full_like(x,t*.8))+.8*rausch2(x*1.3,np.full_like(x,t*1.6)))*q**6; G_=-7.*sst_(y,37.5,43.); d_=(1-q)*(y1-y0); H_=(hh if prof is None else prof(y))*(1-u**4)*np.sqrt(np.clip(d_/1.5,0,1))*(.30+.70*sst_(d_,.8,8.5))*(1+.22*np.sin(x*2.1+t*3)*np.exp(-d_/3.))+.22*rausch2(x*.9+t,y*.8-t*3)*(1-u**6); z=G_+np.maximum(H_,-.02)-.03; netz(s.o,np.stack([x+0*q,y+0*u,z+0*q*u],-1)); attr(s.o,'rest',np.stack([x+0*q,y-t*6.+0*u,0*z],-1),'FLOAT_VECTOR'); attr(s.o,'schaum',np.clip(.74*np.exp(-(d_/(1.9+.9*rausch2(x*1.1,y*.5-t*2.)))**2)+.45*np.exp(-(d_/5.5)**2)*(rausch2(x*1.7+3,y*.9-t*3.)>.12)+.55*np.exp(-((1-np.abs(u))/.10)**2)+(.46+.30*rausch2(x*1.6,y*.16-t*1.6))*sst_(y,37,39)*(1-sst_(y,42.0,45.5))+.35*np.exp(-((y-44.)/1.6)**2),0,.82)+0*q*u)
def sst_(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
class Pfuetze:
    def __init__(s,name,ort,mat,n=40,seed=1): s.o=dreh(name,[(.001,0)]+[(k/9,0) for k in range(1,10)],mat,n,lambda a,z:.20*math.sin(a*3+seed)+.11*math.sin(a*5+seed*2)+.05*math.sin(a*9)); store_rest(s.o); attr(s.o,'schaum',[.75 if math.hypot(v.co.x,v.co.y)>.86 else 0. for v in s.o.data.vertices]); s.p=Vector(ort)
    def setze(s,r): weg(s.o,r<.02); s.o.matrix_world=T_(*s.p)@Matrix.Diagonal((r,r,1,1))
# ================================================================ Schwerter der Gefallenen im Gaumen
def schwert(k,r):
    L=r.uniform(.80,1.25); b=r.uniform(.026,.044)*(1.5 if k%5==0 else 1.); st=stoff('rost' if k%3==1 else 'stahl'); V_=[];F_=[]; n=16; bieg=r.choice((0.,0.,.10,.16))*r.choice((1,-1)); art=k%4
    for i in range(n+1):
        u=i/n; w=b*(1-.10*u)*(1 if u<.86 else max(.02,(1-u)/.14)**.7); x=bieg*u*u+(.010*math.sin(u*31+k) if u>.2 and k%2 else 0); d=.0075*(1-.5*u); V_+=[(x-w,0,-L*-u),(x,-d,L*u),(x+w,0,L*u),(x,d,L*u)]
    F_=[(i*4+j,i*4+(j+1)%4,i*4+4+(j+1)%4,i*4+4+j) for i in range(n) for j in range(4)]; o=mesh_ob('Klinge',V_,F_,False); o.data.materials.append(st); O=[o]; gr=r.uniform(.17,.26); le=stoff(('leder','tuchrot','tuchblau','seil')[k%4]); O.append(rohr([(0,0,-gr*u) for u in np.linspace(0,1,15)],[.0135+.0030*(i%2) for i in range(15)],le,9,'Griff',1.25)); me=stoff('messing' if k%2 else 'eisen')
    if art==0: O.append(rohr([(-.115,0,.022),(-.06,0,.0),(0,0,-.004),(.06,0,.0),(.115,0,.022)],[.007,.0115,.014,.0115,.007],me,8))
    elif art==1: O.append(bewegt(dreh('Tsuba',[(.003,-.006),(.052,-.006),(.056,0),(.052,.006),(.003,.006)],me,20),T_(0,0,-.004)))
    elif art==2: O.append(rohr([(-.10,0,-.03),(-.055,0,.006),(0,0,0),(.055,0,.006),(.10,0,-.03)],[.006,.011,.015,.011,.006],me,8))
    else: O.append(box('Parier',Vector((0,0,0)),Matrix.Identity(3),(.20,.026,.022),me,.3))
    O.append(bewegt(dreh('Knauf',[(.001,-.030),(.014,-.026),(.021,-.012),(.018,.004),(.008,.010)],me,12),T_(0,0,-gr-.006)))
    if k%2==0:    # Tuchband am Knauf, haengt herunter
        g=-gr; P=[(.0+.012*math.sin(i*.9),.004*math.cos(i),g-.02-.055*i) for i in range(9)]; q=rohr(P,[.016*(1-.06*i) for i in range(9)],stoff('tuchrot' if k%4==0 else 'tuchblau'),6,'Band',.18); O.append(q)
    q=fertig(O,f'Gefallen{k}',.0022); return q,L
def schwerter(G,K,n=26):
    """Spitzen stecken im Gaumen, Griffe haengen frei nach unten; weg vom Helden und von der Kamerafahrt"""
    r=random.Random(21); W=[]; Ca=[mon(h(T)).inverted()@Vector(K.film(T)[0]) for T in np.arange(15.6,20.4,.08)]; Cb=[mon(h(T)).inverted()@Vector(K.film(T)[0]) for T in list(np.arange(0.,4.5,.08))+list(np.arange(60.2,67.3,.08))+list(np.arange(20.4,21.3,.05))]; B=[schwert(k,r) for k in range(13)]; k=0; v=0
    while len(W)<n and v<9000:
        v+=1; x,y=r.uniform(-1.75,1.75),r.uniform(-6.9,-1.1)
        if abs(x)<.62 and -6.3<y<-4.45: continue
        if any((Vector((x,y,0))-p).xy.length<(.22 if len(W)%3 else .30) for p,*_ in W): continue
        z=karte('gaumen',x,y); o0,L=B[k%13]; S_=r.uniform(.95,1.15)/MK; tief=.34*L*S_; M=T_(x,y,z)@Matrix.Rotation(r.uniform(0,6.28),4,'Z')@Matrix.Rotation(rad(r.uniform(-20,20)),4,'X')@Matrix.Rotation(rad(r.uniform(-20,20)),4,'Y')@Matrix.Scale(S_,4)@T_(0,0,-L*.66); gr=[M@Vector((0,0,q)) for q in(.30,.0,-.25,-.55)]
        if min((c-g).length for c in Ca+Cb for g in gr)<.20 or any(g.z<.22 for g in gr[:3]): continue
        o=B[k][0] if k<13 else kopie(B[k%13][0]); o.parent=G.hp; o.matrix_parent_inverse=Matrix.Identity(4); o.matrix_basis=M; W.append((Vector((x,y,0)),o)); k+=1
    for o,_ in B[k:]: weg(o,True)
    print('Schwerter',len(W),flush=True); return [o for _,o in W]
