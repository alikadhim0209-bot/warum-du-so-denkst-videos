"""Film „Mach die Tuer nicht auf“: eine Einstellung aus deinen Augen.  grob|grobl|test|render|plan
Alle Zeiten sind Skriptzeit t; ZEITWARP macht spaeter aus echter Sprechdauer die Skriptzeit"""
import sys,os,json,time; from scipy.interpolate import PchipInterpolator as PC
from d_raum import *; from d_figuren import *; from scene import render_setup,cam_info,quit_
import anime_kopf as AK
FPS=30; DAUER=64.6; KLX,KLY,KLZ=.06,.187,-.075; from d_text import LANG; NB=int(round(LANG*FPS)); EX=WD+'/exr_d'; os.makedirs(EX,exist_ok=True); RES,SMP=(1080,1920),2
from d_text import TEXT,WARP,st,LANG
ez=lambda x:(lambda q:q*q*(3-2*q))(min(1.,max(0.,x)))
def th(t,a,b): return ez((t-a)/(b-a))
def nach(t,m,d): return 0. if t<m else max(0.,1-(t-m)/d)
class Kurve:
    """weiche Kurve durch Stuetzpunkte (t, Werte...), ohne Ueberschwingen"""
    def __init__(s,K): z=[k[0] for k in K]; s.a,s.b=z[0],z[-1]; s.f=PC(z,np.array([np.r_[tuple(np.atleast_1d(np.array(x,float)).ravel() for x in k[1:])] for k in K]),axis=0)
    def __call__(s,t): return s.f(min(s.b,max(s.a,t)))
MUNDF=dict(a=(.050,1.0),e=(.026,1.05),i=(.016,1.12),o=(.034,.80),u=(.017,.70),y=(.018,.75)); MUNDF.update({'ä':(.040,1.05),'ö':(.026,.78),'ü':(.015,.72)})
def _mund(wer):
    K=[(-1,0.,1.)]
    for w,a,b,s in TEXT:
        if w!=wer: continue
        g=[]; 
        for c in s.lower(): g.append((c,1.7 if c in MUNDF else .45 if c==' ' else 3.6 if c in '.?!' else 2.2 if c==',' else .8))
        g[-1]=(g[-1][0],.2); S=sum(x for _,x in g); t=a; K.append((a-.05,0.,1.))
        for c,x in g:
            d=(b-a)*x/S
            if c in MUNDF: K.append((t+d*.5,)+MUNDF[c])
            elif c in 'mbp': K.append((t+d*.5,0.,1.))
            elif c in '.,?!': K+=[(t+d*.25,0.,1.),(t+d*.85,0.,1.)]
            elif c!=' ' and c.isalpha(): K.append((t+d*.5,.010,1.))
            t+=d
        K.append((b+.08,0.,1.))
    K.append((999,0.,1.)); z=np.array(K); return z
MU={w:_mund(w) for w in 'LJ'}
def mund(w,t): z=MU[w]; return tuple(float(sum(np.interp(t+d,z[:,0],z[:,k]) for d in(-.03,0,.03))/3) for k in(1,2))
# ------------------------------------------------------------- Kamera: (t, Ort, Ziel, Brennweite, Rollen)
KP=(-1.11,-1.22,1.585)                                 # Gesicht des Lehrers im ersten Bild
KAM=[(0.,(-.54,-1.19,1.645),KP,29,0.),(1.6,(-.57,-1.20,1.64),KP,30,-.6),(3.3,(-.59,-1.20,1.635),KP,31,.4),(4.3,(-.43,-1.20,1.655),(-.95,-1.24,1.36),25,0),(5.7,(-.40,-1.20,1.645),(-.80,-1.20,1.13),25,.6),(6.5,(-.44,-1.20,1.64),(-1.08,-1.21,1.52),27,.3),(7.6,(-.54,-1.20,1.635),KP,31,-.3),(8.5,(-.50,-1.20,1.63),(-1.12,-1.24,1.52),26.5,0),(9.5,(-.46,-1.19,1.60),(-1.14,-1.28,1.18),25,1.2),(10.5,(-.44,-1.17,1.53),(-1.10,-1.36,.72),24,1.5),(11.3,(-.42,-1.15,1.53),(-.90,-1.62,.45),24,.6),(11.95,(-.40,-1.13,1.57),(-.78,-1.80,.62),24,0),
 (12.45,(-.33,-1.05,1.61),(-.02,TY,1.42),24,-1.6),(13.1,(-.26,-.72,1.62),(-.06,TY,1.40),24,.8),(14.3,(-.22,-.62,1.625),(-.03,TY,1.50),32,0),(16.9,(-.18,-.70,1.625),(.0,TY,1.58),47,-.3),(18.3,(-.16,-.76,1.62),(.0,TY,1.58),46,0),(21.,(-.09,-1.20,1.625),(-.01,TY,1.56),34,.5),(23.8,(-.02,-1.72,1.62),(0,TY,1.56),27,-.4),(24.9,(.02,-1.88,1.615),(.01,TY,1.57),27,0),(25.8,(.05,-1.91,1.60),(.17,TY,1.25),25,.8),(26.7,(.02,-1.93,1.61),(.03,TY,1.52),27,.2),(28.6,(.02,-1.95,1.61),(.01,TY,1.56),29,0),
 (29.5,(.02,-1.92,1.54),(.02,TY,.55),25,-.8),(30.4,(.02,-1.84,.82),(.02,TY,.14),23,.8),(31.05,(.02,-1.945,.150),(.02,TY-.5,.110),20,.5),(32.8,(.03,-1.965,.138),(.01,TY-.5,.112),21,-.6),(33.5,(.01,-1.90,.86),(0,TY,.8),25,0),(34.3,(.02,-1.90,1.59),(.01,TY,1.55),27,.3),(36.5,(.02,-1.96,1.61),(.01,TY,1.58),31,0),(37.3,(.03,-1.94,1.61),(.01,TY,1.50),28,-.4),(38.7,(.03,-1.90,1.61),(.01,TY+.1,1.47),27,0),(41.8,(.02,-1.93,1.61),(.01,TY,1.52),29,.3),(43.1,(.02,-1.90,1.61),(.01,TY,1.50),28,.9),(46.4,(.01,-1.97,1.61),(.01,TY,1.55),32,0),
 (47.6,(.02,-1.90,1.61),(.0,TY,1.52),27,-.3),(48.3,(.05,-1.84,1.62),(-.03,-2.25,1.42),25,-.8),(49.6,(.06,-1.83,1.62),(-.05,-2.25,1.56),26,0),(51.0,(.06,-1.84,1.62),(-.05,-2.25,1.62),28,.4),(51.6,(.0,-1.80,1.60),(-1.0,-1.40,1.02),28,1.0),(53.6,(-.10,-1.74,1.52),(-1.04,-1.34,.97),46,-.4),(54.25,(.0,-1.84,1.60),(-.35,TY,1.45),25,0),(54.6,(.02,-1.82,1.61),(-.02,TY,1.50),25,-1.),(56.2,(.02,-1.86,1.61),(-.02,TY,1.50),25.5,.5),(56.75,(.03,-1.66,1.60),(-.05,TY,1.50),24,-2.),(57.8,(.02,-1.70,1.61),(-.03,TY,1.48),25,.4),(58.7,(.03,-1.84,1.60),(.12,TY,1.30),25,.2),(59.5,(.0,-1.88,1.61),(-.05,TY,1.53),27,0),(61.,(-.02,-1.92,1.61),(-.06,TY,1.56),29,.2),(63.5,(-.03,-1.96,1.61),(-.06,TY,1.58),32,-.2),(63.85,(-.02,-1.94,1.61),(-.04,TY,1.52),29,.4),(64.1,(-.06,-1.86,1.62),(-.5,-2.2,1.50),26,1.5),(64.4,(-.38,-1.40,1.65),(-1.2,-1.45,1.55),25,1.),(64.6,(-.54,-1.19,1.645),KP,29,0)]
HEBE=.10; GX,GY=-.045,.004         # Buendel anheben; Haende weiter vor, damit die Finger um die Kante greifen
GRIFF=dict(json.load(open(os.path.dirname(os.path.abspath(__file__))+'/d_griff.json'))) if os.path.exists(os.path.dirname(os.path.abspath(__file__))+'/d_griff.json') else {}
def umgreifen(m,q,w,ang,dau,wer,dw=None):
    """Finger kruemmen sich um die Kante des Buendels (Winkel aus d_griff.py), w 0..1"""
    G=GRIFF.get(wer+q)
    dw=w if dw is None else dw
    if max(w,dw)<=.001 or not G: return
    e={k:tuple(mix(ang,G[k],w)) for k in('index','middle','ring','pinky')}; m.p.curl(q,ang,tuple(mix(dau,G['thumb'],dw)),each=e)
def winkel(a,b): d=Vector(b)-Vector(a); return math.degrees(math.atan2(-d.x,-d.y)),math.degrees(math.atan2(d.z,math.hypot(d.x,d.y)))
_KK=Kurve([(t,o,winkel(o,z),l,r) for t,o,z,l,r in KAM]); _w=np.array([_KK(x)[:2] for x in np.arange(0,DAUER+.05,.02)]); _W=np.r_[0,np.cumsum(np.linalg.norm(np.diff(_w,axis=0),axis=1))]
def ruhe(t,q): return sum(a*math.sin(t*w+q*p) for a,w,p in((.55,1.35,1.),(.28,2.9,2.3),(.17,5.3,3.7)))
from fahrt import fahrt
def kam(t):
    """Ort, Gier, Nick, Brennweite, Rollen; mit Atem, Schritten, leichtem Handzittern"""
    k=_KK(t); o=Vector(k[:3]); g,n,l,r=k[3:7]; fo,fz=fahrt('d',t,o,o+richt(g,n)*1.5); g2,n2=winkel(fo,fz); o=Vector(fo); g+=(g2-g+180)%360-180; n=n2; w=float(np.interp(t,np.arange(len(_W))*.02,_W)); dv=float(np.interp(t+.15,np.arange(len(_W))*.02,_W)-np.interp(t-.15,np.arange(len(_W))*.02,_W))/.3; s=min(1.,dv/.35)*(1 if k[2]>1.3 else .3); ph=w/.60*math.pi; fr=1.+.9*th(t,42,47)*(1-th(t,47.5,49))+1.2*th(t,54,56)
    o+=Vector((.004*ruhe(t,1)+.011*s*math.sin(ph),.004*ruhe(t,2),.006*math.sin(t*1.75*(1+.0*fr))+.017*s*(abs(math.sin(ph))-.5)*-1.)); g+=.28*ruhe(t*1.1,3)*fr; n+=.24*ruhe(t*1.2,4)*fr+.5*s*math.sin(2*ph); r+=.35*s*math.sin(ph)+.2*ruhe(t,5)
    for a,f in((12.0,.5),(12.45,.5),(12.9,.5),(54.3,1.),(55.3,1.2),(56.35,2.2),(63.72,.6)):      # Schlaege
        u=t-a
        if 0<=u<.6: e=f*math.exp(-u*7); n+=1.1*e*math.sin(u*46); g+=.7*e*math.sin(u*39+1); o.z+=.006*e*math.sin(u*52)
    return o,g,n,l,r
def richt(g,n): g,n=rad(g),rad(n); return Vector((-math.sin(g)*math.cos(n),-math.cos(g)*math.cos(n),math.sin(n)))
def stell_kamera(t): o,g,n,l,r=kam(t); kamera(o,o+richt(g,n),l,r); return o,g,n,l,r
# ------------------------------------------------------------- Schwert im Siegeltuch. +z = Spitze, +y = Blattseite, Griffmitte = 0
def brandstoff(m,werte):
    """Stoff verglueht: Regler 'Brand' 0..1.15 laesst ihn mit gluehendem Rand verschwinden"""
    n=NT(m.node_tree); out=[q for q in n.n if q.type=='OUTPUT_MATERIAL'][0]; sh=out.inputs[0].links[0].from_socket; at=n.add('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']; x,y,z=n.add('ShaderNodeSeparateXYZ',i={0:at}).outputs; a=n.add('ShaderNodeTexNoise',i={'Vector':at,'Scale':9.,'Detail':5.}).outputs[0]; b=n.add('ShaderNodeValue'); b.name='Brand'; b.outputs[0].default_value=0.
    k=n.math('ADD',n.math('MULTIPLY',n.math('ABSOLUTE',n.math('SUBTRACT',z,.36)),.95),n.math('MULTIPLY',n.math('SUBTRACT',a,.25),.62)); d=n.math('SUBTRACT',k,b.outputs[0])      # brennt vom Siegel aus nach oben und unten
    tr=n.add('ShaderNodeBsdfTransparent'); gl=n.add('ShaderNodeEmission',i={'Color':hexc('#ff8a2a')}); n.l.new(n.step(d,.0,.05,5.5,0.),gl.inputs[1]); ad=n.add('ShaderNodeAddShader',i={0:sh,1:gl.outputs[0]}); mx=n.add('ShaderNodeMixShader',i={0:n.math('LESS_THAN',d,0.),1:ad.outputs[0],2:tr.outputs[0]}); n.l.new(mx.outputs[0],out.inputs[0]); m.surface_render_method='DITHERED'; return m
class Schwert:
    def __init__(s):
        s.e=leer('Schwert'); K=[]; sta=toon('DKlinge','#2c2f45','#15172a','#090a16',brush=.25,brush_scale=7,rim=1.,line_id=.62); ka=toon('DKante','#dfe6f4','#8a96bd','#444d78',brush=.1,rim=.9,line_id=.66); V_=[];F_=[]; nz=26; hb=lambda u: .058*(1-.10*math.sin(u*3.1))*(1 if u<.80 else max(.02,1-((u-.80)/.20)**1.7))
        for j in range(nz+1):
            u=j/nz; z=.165+.80*u; w=hb(u); V_+=[(-w,0,z),(-w*.66,.0085,z),(0,.0115,z),(w*.66,.0085,z),(w,0,z),(w*.66,-.0085,z),(0,-.0115,z),(-w*.66,-.0085,z)]
        for j in range(nz): F_+=[(j*8+i,j*8+(i+1)%8,(j+1)*8+(i+1)%8,(j+1)*8+i) for i in range(8)]
        k=mesh_ob('DKlinge',V_,F_,False); k.data.materials.append(sta); k.data.materials.append(ka); fix_normals(k)
        for p in k.data.polygons: p.material_index=1 if (p.index%8) in(0,3,4,7) else 0
        store_rest(k); outline(k,.0018); s.klinge=k; le=toon('DGriff','#4a2f2c','#23161f','#100910',brush=.3,brush_scale=60,rim=.5,line_id=.7); G=[rohr([(0,0,z) for z in np.linspace(-.135,.135,7)],[.0165,.0175,.018,.0175,.018,.0175,.0165],le,14,'Griff',1.)]
        for z in np.linspace(-.125,.125,15): G.append(torus('Gw',T_(0,0,z)@Matrix.Rotation(rad(14*(-1)**int(z*1000)),4,'X'),.0178,.0036,le,1,1,16,6))
        me_=stoff('messing'); G.append(dreh('Knauf',[(.001,-.185),(.018,-.178),(.025,-.160),(.020,-.142),(.014,-.136)],me_,16)); P=[Vector((x,0,.150+.9*x*x)) for x in np.linspace(-.125,.125,11)]; G.append(tube(P,[.006+.008*(1-abs(i-5)/5) for i in range(11)],me_,10,'Parier')); [store_rest(o) for o in G if 'rest' not in o.data.attributes]; s.griff=fertig(G,'DGriff',.0016)
        # Tuch: flach gewickelt, Zeichen auf der Vorderseite
        im=bpy.data.images.load(f'{WD}/wz/dunkel.png',check_existing=True); B,H=.262,.262*424/836; z0,z1=.145,1.00; nn,nu=72,48; V_=[];U=[]
        for j in range(nn+1):
            u=j/nn; z=z0+(z1-z0)*u; rx=.079*(1-.12*u)*(1 if u<.90 else max(.12,(1-((u-.90)/.10)**2)**.5)); ry=.027*(1 if u<.90 else max(.2,(1-((u-.90)/.10)**2)**.5)); 
            for i in range(nu):
                a=2*math.pi*i/nu; f=.0045*math.sin(z*70+3.*a)+.005*math.sin(z*31-2*a+1)+.006*noise.noise(Vector((z*14,a*1.3,0))); glatt_=(math.sin(a)>.3) and .36<z<.74; f*=.25 if glatt_ else 1; c_,s_=math.cos(a),math.sin(a); e=abs(s_)**.55*(1 if s_>0 else -1); V_.append((c_*(rx+f),e*(ry+f*.8),z)); U.append((-(z-.55),-c_*rx) if s_>.2 else (9.,9.))
        F=[(j*nu+i,j*nu+(i+1)%nu,(j+1)*nu+(i+1)%nu,(j+1)*nu+i) for j in range(nn) for i in range(nu)]+[tuple(range(nn*nu,(nn+1)*nu))]; t=mesh_ob('DTuch',V_,F)
        def fn(n):
            at=n.add('ShaderNodeAttribute',attribute_name='uv').outputs['Vector']; x,y,_=n.add('ShaderNodeSeparateXYZ',i={0:at}).outputs; v=n.add('ShaderNodeCombineXYZ',i={0:n.math('ADD',n.math('DIVIDE',x,B),.5),1:n.math('ADD',n.math('DIVIDE',y,H),.5)}).outputs[0]; t_=n.add('ShaderNodeTexImage',image=im,extension='CLIP',interpolation='Cubic'); n.l.new(v,t_.inputs[0]); r=n.add('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']; a=n.add('ShaderNodeTexNoise',i={'Vector':r,'Scale':12.,'Detail':5.}).outputs[0]; c=n.mix(n.step(a,.50,.66,0,.5),hexc('#d9cba8'),hexc('#a98f7c')); f=n.add('ShaderNodeTexNoise',i={'Vector':r,'Scale':70.,'Detail':2.}).outputs[0]; return n.mix(n.math('MULTIPLY',t_.outputs[1],n.step(f,.24,.36,.70,.96)),c,t_.outputs[0])
        tm=toon('DTuchM','#d9cba8','#7b6570','#3a2d44',brush=.14,brush_scale=10,rim=.35,base_fn=fn,line_id=.5); t.data.materials.append(brandstoff(tm,None)); at=t.data.attributes.new('uv','FLOAT_VECTOR','POINT'); at.data.foreach_set('vector',np.array([(*q,0) for q in U],np.float32).ravel()); store_rest(t); outline(t,.0020); s.tuch=t; s.tm=tm
        # Siegelschnur: Regler 'Glut'
        sm_=toon('DSchnur','#8c1f2a','#431026','#1e0716',brush=.2,brush_scale=60,rim=.5,line_id=.78); n=NT(sm_.node_tree); em=[q for q in n.n if q.type=='EMISSION'][0]; out=[q for q in n.n if q.type=='OUTPUT_MATERIAL'][0]; g=n.add('ShaderNodeEmission',i={'Color':hexc('#ff6a1c')}); gv=n.add('ShaderNodeValue'); gv.name='Glut'; gv.outputs[0].default_value=0; n.l.new(gv.outputs[0],g.inputs[1]); ad=n.add('ShaderNodeAddShader',i={0:em.outputs[0],1:g.outputs[0]}); n.l.new(ad.outputs[0],out.inputs[0]); s.sm=sm_; C=[]
        def ring(z,nei): P=[]; [P.append(Vector((math.cos(a)*.086,(abs(math.sin(a))**.55*(1 if math.sin(a)>0 else -1))*.0345,z+nei*math.cos(a)*.045))) for a in np.linspace(0,2*math.pi,41)]; return rohr(P,.0052,sm_,7,'Schnur')
        for z,nei in((.205,.5),(.235,-.5),(.300,.8),(.335,-.8),(.800,.6),(.835,-.6)): C.append(ring(z,nei))
        en=[rohr([(0,0,0),(.006,.010,-.030),(.016,.013,-.065),(.014,.009,-.105)],.0045,sm_,7,'Ende'),rohr([(0,0,0),(-.008,.010,-.025),(-.018,.013,-.055),(-.020,.009,-.080)],.0045,sm_,7,'Ende')]; [store_rest(o) for o in en if 'rest' not in o.data.attributes]; s.enden=fertig(en,'DSchnurEnden',.0012); si=dreh('Siegel',[(.001,.012),(.020,.012),(.026,.008),(.028,0),(.001,-.002)],sm_,22); si.data.transform(T_(0,.040,.318)@Matrix.Rotation(rad(-90),4,'X')); C.append(si); st_=rohr([(-.012,.0535,.318),(.0,.0545,.332),(.012,.0535,.318),(0,.0545,.304),(-.012,.0535,.318)],.0016,me_,6); C.append(st_); s.schnur=fertig(C,'DSchnur',.0012)
        # Spiegelbild im Blatt: Joss als Kind
        q=mesh_ob('DSpiegel',[(-.052,.0124,.205),(.052,.0124,.205),(.052,.0124,.413),(-.052,.0124,.413)],[(0,1,2,3)]); m=mat_new('DSpiegelM'); n=NT(m.node_tree); n_=f'{WD}/tex/joss_kind.png'; im2=bpy.data.images.load(n_,check_existing=True) if os.path.exists(n_) else bpy.data.images.load(f'{WD}/wz/plakat.png',check_existing=True); ge=n.add('ShaderNodeTexCoord').outputs['Generated']; x,y,z=n.add('ShaderNodeSeparateXYZ',i={0:ge}).outputs; v=n.add('ShaderNodeCombineXYZ',i={0:n.math('SUBTRACT',1.,x),1:z}).outputs[0]; t_=n.add('ShaderNodeTexImage',image=im2,extension='CLIP',interpolation='Cubic'); n.l.new(v,t_.inputs[0]); e=n.add('ShaderNodeEmission',i={'Color':t_.outputs[0],'Strength':1.05}); tr=n.add('ShaderNodeBsdfTransparent'); r=n.math('MULTIPLY',n.step(n.math('ABSOLUTE',n.math('SUBTRACT',x,.5)),.27,.365,1,0),n.step(n.math('ABSOLUTE',n.math('SUBTRACT',z,.47)),.20,.44,1,0)); al=n.add('ShaderNodeValue'); al.name='Bild'; al.outputs[0].default_value=0.; mx=n.add('ShaderNodeMixShader',i={0:n.math('MULTIPLY',r,al.outputs[0]),1:tr.outputs[0],2:e.outputs[0]}); n.add('ShaderNodeOutputMaterial',i={0:mx.outputs[0]}); m.surface_render_method='BLENDED'; av=n.add('ShaderNodeOutputAOV'); av.aov_name='ID'; av.inputs[1].default_value=.62; q.data.materials.append(m); s.spiegel=q; s.pm=m; q.visible_shadow=False
        for o in(s.klinge,s.griff,s.tuch,s.schnur,s.spiegel): o.parent=s.e
        s.enden.parent=s.schnur; s.enden.location=(0,.038,.318)
    def lege(s,o,achse,flach): s.M=weapon_matrix(Vector(o),Vector(achse),Vector(flach)); s.e.matrix_world=s.M
    def p(s,x,y,z): return s.M@Vector((x,y,z))
    def r(s,x,y,z): return s.M.to_3x3()@Vector((x,y,z))
    def stand(s,t):
        """Atem im Tuch, Glut der Schnur, Brand, Spiegelbild"""
        g_=s.M.to_3x3().transposed()@Vector((0,0,-1)); s.enden.rotation_euler=(0,math.atan2(-g_.x,-g_.z+.45*abs(g_.y))+.06*math.sin(t*3.1),0)
        b=1+.022*math.sin(t*2.1)*th(t,4,6)+.03*math.sin(t*4.4)*th(t,40,47); s.tuch.scale=(b,1+(b-1)*2.4,1); g=.10*th(t,19,22)+.45*th(t,25,27)+.9*th(t,38,41)+1.6*th(t,44,47.8); g*=.65+.35*math.sin(t*(3+5*th(t,42,48))); s.sm.node_tree.nodes['Glut'].outputs[0].default_value=max(0,g)
        br=1.25*th(t,48.15,49.9)**.9 if t>48.15 else 0; s.tm.node_tree.nodes['Brand'].outputs[0].default_value=br-.12 if br<=0 else br; s.tuch.modifiers['Kontur'].show_render=s.tuch.modifiers['Kontur'].show_viewport=br<=0; weg(s.tuch,t>50.0); ab=th(t,48.0,48.25); weg(s.schnur,t>48.75); s.schnur.location=(0,.02*ab+.0,-4.9*max(0,t-48.05)**2); s.schnur.rotation_euler=(0,1.2*max(0,t-48.05),0)
        s.pm.node_tree.nodes['Bild'].outputs[0].default_value=1.*th(t,49.3,49.9)*(1-th(t,63.9,64.1)); weg(s.spiegel,t<49.3)
# ------------------------------------------------------------- Laterne
def laterne():
    O=[dreh('Lat',[(.001,.0),(.075,.0),(.078,.014),(.064,.022)],stoff('eisen'),20),dreh('Lat',[(.001,.255),(.030,.250),(.062,.215),(.072,.205),(.064,.198)],stoff('eisen'),20)]+[rohr([(math.cos(a)*.066,math.sin(a)*.066,.018),(math.cos(a)*.066,math.sin(a)*.066,.205)],.0042,stoff('eisen'),6) for a in np.linspace(0,2*math.pi,7)[:-1]]+[rohr([(.06*math.cos(a),0,.235+.075*math.sin(a)) for a in np.linspace(0,math.pi,12)],.0038,stoff('eisen'),6)]; [store_rest(o) for o in O if 'rest' not in o.data.attributes]; g=fertig(O,'DLaterne',.0016); m=mat_new('DFlamme'); n=NT(m.node_tree); e=n.add('ShaderNodeEmission',i={'Color':hexc('#ffc46a'),'Strength':3.2}); n.add('ShaderNodeOutputMaterial',i={0:e.outputs[0]}); f=dreh('DFlamme',[(.001,.045),(.020,.060),(.028,.085),(.020,.120),(.008,.150),(.001,.172)],m,14); f.parent=g; f.visible_shadow=False; g.visible_shadow=False; return g,f
FP=Vector((-.95,-2.18,0)); LR=Vector((.80,.60,0)); LZ=FP+LR*(.30+.082)                      # Fass und Ruheplatz der Laterne
def laterne_bahn(t):
    """steht auf dem Hocker, wird vom Arm gestreift, kippt, faellt 62 cm, huepft, rollt zum Fass"""
    A=Vector((-1.28,-1.66,.625)); Kt,Fa=9.62,9.98; g=9.81; M=T_(*A)
    if t<Kt: return T_(*A)@Matrix.Rotation(rad(.0),4,'X')
    k=Vector((.62,-.18,0)).normalized(); ax=Vector((-k.y,k.x,0)); 
    if t<Fa: w=92*((t-Kt)/(Fa-Kt))**2.2; kante=A+k*.078; return T_(*kante)@Matrix.Rotation(rad(w),4,ax)@T_(*(-k*.078))
    P0=A+k*.078; z0=P0.z+.02; tf=math.sqrt(2*(z0-.078)/g); u=t-Fa; v0=k*.55
    hx=lambda u: P0+v0*min(u,tf)
    if u<tf: z=z0-.5*g*u*u; w=92+210*u; p=P0+v0*u
    else:
        q=u-tf; h1=2*1.05/g; z=.078+max(0,1.05*q-.5*g*q*q if q<h1 else (.45*(q-h1)-.5*g*(q-h1)**2 if q<h1+.092 else 0)); w=92; p=P0+v0*tf
    L=max(0,t-(Fa+tf)); Z0=P0+v0*tf; Z0.z=0; d=LZ-Z0; D=d.length; T_r=1.75; x=min(1,L/T_r); s_=1-(1-x)**1.9; zur=-.022*math.sin(min(1,max(0,L-T_r)/.5)*math.pi)*math.exp(-max(0,L-T_r)*2.2); c=Z0+d*s_+d.normalized()*zur; r=(D*s_+zur)/.078; ro=d.normalized(); quer=Vector((-ro.y,ro.x,0))        # Achse liegt quer zur Rollrichtung
    k2=ez(L/.25); achse=(k*(1-k2)+quer*k2).normalized(); c=Vector((c.x,c.y,z)); q=Vector((0,0,1)).rotation_difference(achse).to_matrix().to_4x4(); dreh_=Matrix.Rotation(-r if quer.cross(ro).z>0 else r,4,'Z'); return T_(*c)@q@dreh_@T_(0,0,-.125)
# ------------------------------------------------------------- Menschen fuehren
def hw(m,q,o,achse,fing,pol,ang=(62,78,48),dau=(24,30,34),each=None):
    """Hand in Weltmassen: o Griffmitte, achse Daumenseite, fing Fingerrichtung, pol Ellbogen"""
    m.p.hold(q,m.Mi@Vector(o),m.Ri@Vector(achse),m.Ri@Vector(fing),m.Ri@Vector(pol),ang,dau)
    if each: m.p.curl(q,ang,dau,each=each)
def kopfzu(m,ziel,an=1.,neig=0.,mg=65,mn=45,hals=.35):
    """Kopf und Hals drehen sich zum Ziel (Welt)"""
    p=m.p; d=m.Mi@Vector(ziel)-(p.P['head']+p.D['head']@Vector((0,-.05,.11))); D0=p.D['neck_01'] if 'neck_01' in p.D else None; B=p.D[p.b['neck_01']['par']].transposed()@d; y=max(-mg,min(mg,math.degrees(math.atan2(B.x,-B.y))))*an; n=max(-mn,min(mn,math.degrees(math.atan2(-B.z,math.hypot(B.x,B.y)))))*an
    for b,f in(('neck_01',hals),('head',1-hals)): p.own[b]=Matrix.Rotation(rad(y*f),3,'Z')@Matrix.Rotation(rad(n*f),3,'X')@Matrix.Rotation(rad(neig*f),3,'Y'); p.upd(b)
def lid(t,zeiten,schnell=.23):
    z=0.
    for b in zeiten:
        u=t-b; z=max(z,0. if u<=0 or u>=schnell else min(1,u/.06) if u<.09 else 1-((u-.09)/(schnell-.09))**.8)
    return z
class Film:
    def __init__(s):
        [bpy.data.objects.remove(o) for o in list(bpy.data.objects)]; t0=time.time(); s.R=raum(); TT=tuer(); s.tuer,s.stuecke=TT['tuer'],TT['stuecke']; s.riegel,s.buegel=riegel(); s.A=aussen(); s.fass=fass(FP.x,FP.y); s.zeichen=fass_zeichen(s.fass,FP.x,FP.y,az=69.); s.S=Schwert(); s.lat,s.fl=laterne(); h_=brettholz('DHocker',HOLZ['fass']); O=[dreh('Hocker',[(.001,.60),(.15,.60),(.158,.61),(.158,.625),(.15,.630),(.001,.630)],h_,22)]+[rohr([(math.cos(a)*.10,math.sin(a)*.10,.60),(math.cos(a)*.15,math.sin(a)*.15,0)],.016,h_,8) for a in(.5,2.6,4.7)]; [store_rest(o) for o in O if 'rest' not in o.data.attributes]; s.hocker=fertig(O,'DHocker',.0024); s.hocker.location=(-1.28,-1.66,-.005)
        s.L=lehrer(); s.J=joss(); s.grauhaar(); s.I=ich(); s.klinge2=s.fremde_klinge(); s.lichter(); s.teilchen(); s.koerper_du(); print('BAU Film',f'{time.time()-t0:.0f}s',flush=True)
    def grauhaar(s):
        """Joss' Haare ersetzen den Stoff 'Haar'; der Lehrer bekommt deshalb einen eigenen: gleiches Licht wie bisher, im Schatten neutral grau statt blau"""
        m=mat_new('LehrerHaarM'); n=NT(m.node_tree); b=n.add('ShaderNodeBsdfPrincipled'); b.inputs['Base Color'].default_value=(.8,.8,.8,1); b.inputs['Roughness'].default_value=.5; c=n.add('ShaderNodeShaderToRGB',i={0:b.outputs[0]}).outputs[0]; q=n.add('ShaderNodeSeparateColor',i={0:c}).outputs; hell=n.math('MAXIMUM',n.math('MAXIMUM',q[0],q[1]),q[2]); blau=n.math('DIVIDE',n.math('SUBTRACT',q[2],q[0]),n.math('MAXIMUM',hell,.001)); v=n.math('ADD',n.math('MULTIPLY',hell,.62),.012); g=n.add('ShaderNodeCombineColor',i={0:v,1:n.math('MULTIPLY',v,.93),2:n.math('MULTIPLY',v,1.06)}).outputs[0]
        e=n.add('ShaderNodeEmission',i={'Color':n.mix(n.step(blau,.06,.30),c,g)}); n.add('ShaderNodeOutputMaterial',i={0:e.outputs[0]})
        for k in('Lehrer_Haare','Lehrer_Bart'): o=bpy.data.objects[k]; print('HAARSTOFF',k,[x.name if x else None for x in o.data.materials]); o.data.materials[0]=m
    def fremde_klinge(s):
        """einschneidig, leicht gebogen: Spitze bei -x, Schneide oben (+z), dunkler Ruecken unten; die letzten 28 cm laufen geschwungen zu"""
        V_=[];F_=[];QU=[]; L0,L1,SP,W=-.30,.56,.28,.050; n_=44; z0=lambda x:.030-.13*(x-.10)**2; Q=((0.,.0026),(.16,.0042),(.42,.0050),(.80,.0022),(1.,.0002)); N=8
        for j in range(n_+1):
            u=j/n_; x=L0+(L1-L0)*u**1.35; k=min(1.,(x-L0)/SP); w=W*max(.012,1-(1-k)**2.1); ru=z0(x)-W*.5+W*.10*(1-k)**2
            for q,d in Q+tuple((q,-d) for q,d in Q[-2:0:-1]): V_.append((x,d*min(1,.25+k*1.4),ru+w*q)); QU.append(q)
        for j in range(n_): F_+=[(j*N+i,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i) for i in range(N)]
        F_+=[tuple(range(N)),tuple(range(n_*N,(n_+1)*N))]; o=mesh_ob('FremdKlinge',V_,F_,False); at=o.data.attributes.new('quer','FLOAT','POINT'); at.data.foreach_set('value',np.array(QU,np.float32)); fix_normals(o)
        def fn(n):
            q=n.add('ShaderNodeAttribute',attribute_name='quer').outputs['Fac']; c=n.mix(n.step(q,.36,.44),hexc('#56617f'),hexc('#aab6cf')); return n.mix(n.step(q,.79,.82),c,hexc('#f6f9ff'))
        m=toon('DFremdK','#aab6cf','#66729a','#39415f',brush=.10,brush_scale=12,rim=.6,line_id=.64,base_fn=fn); n=NT(m.node_tree); out=[q for q in n.n if q.type=='OUTPUT_MATERIAL'][0]; sh=out.inputs[0].links[0].from_socket; r=n.add('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']; x=n.add('ShaderNodeSeparateXYZ',i={0:r}).outputs[0]; gv=n.add('ShaderNodeValue'); gv.name='Blitz'; gv.outputs[0].default_value=-2; d=n.math('ABSOLUTE',n.math('SUBTRACT',x,gv.outputs[0])); e=n.add('ShaderNodeEmission',i={'Color':hexc('#fff2d8')}); n.l.new(n.step(d,.0,.05,1.6,0.),e.inputs[1]); ad=n.add('ShaderNodeAddShader',i={0:sh,1:e.outputs[0]}); n.l.new(ad.outputs[0],out.inputs[0]); o.data.materials.append(m); store_rest(o); outline(o,.0014); s.fkm=m
        q=o.copy(); q.name='FremdKlingeB'; bpy.context.scene.collection.objects.link(q); s.klinge3=q; return o
    def koerper_du(s): pass
    def lichter(s):
        sc=bpy.context.scene
        def li(n,art,f,r=.05): l=bpy.data.lights.new(n,art); l.color=hexc(f)[:3]; l.energy=0; l.shadow_maximum_resolution=.003; o=bpy.data.objects.new(n,l); sc.collection.objects.link(o); (setattr(l,'shadow_soft_size',r) if art!='SUN' else setattr(l,'angle',.02)); return o
        s.li=dict(lat=li('LLat','POINT','#ffb25e',.035),fack=li('LFack','POINT','#ff9a48',.12),unten=li('LUnten','POINT','#ffa850',.02),mond=li('LMond','SUN','#8fb0ff'),gluh=li('LGlut','POINT','#ff7a28',.06),decke=li('LDecke','POINT','#ffd2a0',.06),maske=li('LMaske','POINT','#ff9a50',.05),kante=li('LKante','SUN','#7f9cff')); s.li['mond'].rotation_euler=(rad(50),rad(-38),rad(20)); s.li['kante'].rotation_euler=(rad(-62),0,rad(-25)); s.li['kante'].data.use_shadow=False
    def teilchen(s):
        ss=toon('DRiesel','#c0a68c','#6a5552','#332838',rim=.4,brush=.1,line_id=.2); s.sand=Strom('DRiesel',ss,90,-9.,4); r=random.Random(5)
        for a,f in((12.0,1.),(12.45,1.),(12.9,1.2),(54.3,1.2),(55.3,1.4),(56.35,2.)):
            for _ in range(int(16*f)): y=r.choice((-2.05,-1.5,-.9,-2.3)); s.sand.dazu(a+r.uniform(0,.35),(r.uniform(-.9,.9),y+r.uniform(-.2,.2),DECK-.05),(r.uniform(-.1,.1),r.uniform(-.1,.1),-.2),r.uniform(.004,.011),.72)
        s.spl=Strom('DSpan',hm('tuer'),60,-9.,7)
        for _ in range(46): s.spl.dazu(56.36+r.uniform(0,.05),(-.17+r.uniform(-.08,.08),TY+.05,r.uniform(1.30,1.78)),(r.uniform(-2.2,.3),r.uniform(.4,1.5),r.uniform(-.6,1.4)),r.uniform(.004,.013),r.uniform(.5,.9))
        for me in {o.data for o in s.spl.B.O}:                               # Holzspaene: lang, schmal, kantig statt rund
            c=np.empty(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',c); c=c.reshape(-1,3); c=np.round(c*1.6)/1.6*(.30,.20,2.1); c[:,0]+=.10*np.sin(c[:,2]*3); me.vertices.foreach_set('co',c.astype(np.float32).ravel()); me.polygons.foreach_set('use_smooth',[False]*len(me.polygons)); me.update()
        s.spdreh=[(o.rotation_euler.copy(),r.uniform(-16,16),r.uniform(-16,16)) for o in s.spl.B.O]
        m=mat_new('DGlutM'); n=NT(m.node_tree); e=n.add('ShaderNodeEmission',i={'Color':hexc('#ff9a3c'),'Strength':4.}); n.add('ShaderNodeOutputMaterial',i={0:e.outputs[0]}); s.glut=Strom('DGlut',m,80,1.1,9)
        for k in range(150): a=48.1+1.9*k/150; s.glut.dazu(a,(0,0,0),(r.uniform(-.10,.10),r.uniform(-.05,.10),r.uniform(.05,.35)),r.uniform(.0014,.0040),r.uniform(.5,1.1))
        s.glut_ort=[(r.uniform(-.06,.06),.02,.36+(1 if r.random()<.5 else -1)*r.uniform(0,.55)*(e_[0]-48.1)/1.9) for e_ in s.glut.E]
    # ---- Schwert in deinen Haenden
    def dein(s,t):
        """Rahmen des Koerpers: rechts, hoch, vor (waagerecht zur Blickrichtung, leicht nachgezogen)"""
        o=Vector((0,0,0)); g=0.; W=0
        for k,w in((0,.4),(.06,.35),(.12,.25)): a=kam(max(0,t-k)); o+=a[0]*w; g+=a[1]*w; W+=w
        o2=kam(t)[0]; f=richt(g,0); r=Vector((0,0,1)).cross(f)*-1.; return o2,r,Vector((0,0,1)),f,g
    def sparen(s,T,t):
        """was nicht im Bild ist und keinen sichtbaren Schatten wirft, wird nicht gerechnet"""
        tuer=12.35<t<51.55 or 54.2<t<63.75; L=not tuer; J=11.95<t<51.9 or 53.7<t<=64.22; s.L.zeigen(L); s.J.zeigen(J); weg(s.hocker,tuer); weg(s.klinge2,not J or t<42.5 or t>63.95); weg(s.klinge3,not J or not 56.15<t<57.15)
        for g in s.A['gestalten']: weg(g,not J or t<33.2)
        for g in s.A['fuesse']: weg(g,not J if g.name.startswith('Fuss0') else not 28.5<t<34.5)
        for o in s.J.alles:
            if 'Stiefel' in o.name: weg(o,True)
        for k,l in s.li.items(): weg(l,l.data.energy<.02 or (k=='unten' and not 28.3<t<34.6) or (k in('fack','maske') and not J))
    def setze(s,T):
        t=st(T); o,g,n,l,ro=stell_kamera(t); t=0. if t>64.22 else t; s.t=t; C,re,ho,vo,gk=s.dein(t); w=lambda a,b,c: C+re*a+ho*b+vo*c; s.w=w
        s.licht(t); s.bretter(t); s.lehrer_(t,C); s.schwert_(t,w,re,ho,vo); s.joss_(t,C); s.ich_(t,w,re,ho,vo,gk,C); s.lehrer_haende(t); s.S.stand(t); s.sand.setze(t); s.spl.setze(t); [setattr(o,'rotation_euler',(e.x+w1*(t-56.35),e.y+w2*(t-56.35),e.z)) for o,(e,w1,w2) in zip(s.spl.B.O,s.spdreh) if not o.hide_render]; s.glut.setze(t); s.sparen(T,t)
        for o_ in s.glut.B.O:
            if not o_.hide_render and o_.location.z>-50: pass
    def licht(s,t):
        x_,y_=.045*math.sin(t*4.4),.03*math.sin(t*4.1+1)
        for a,q in((10.33,.3),(12.,.5),(12.45,.5),(12.9,.7),(54.3,.9),(55.3,1.1),(56.35,1.7)):        # Haengelampe pendelt (Laenge 50 cm), jeder Schlag stoesst sie an
            u=t-a
            if u>0: e=q*.10*math.exp(-u*.55)*math.sin(u*4.43); x_+=e; y_+=.7*e
        s.li['decke'].location=(.22+x_,-.45+y_,2.02+.9*(x_*x_+y_*y_)); s.li['decke'].data.energy=46*(1-.25*th(t,10,13)-.22*th(t,41,47)+.10*th(t,58.6,60))*(1+.03*math.sin(t*12.7)+.02*math.sin(t*31))*(1-.5*nach(t,56.38,.25))
        M=laterne_bahn(t); s.lat.matrix_world=M; f=1+.07*math.sin(t*11.3)+.05*math.sin(t*23.1+1)+.04*math.sin(t*37.); f*=1-.55*nach(t,10.33,.35); f*=1-.45*th(t,40,63)+.10*math.sin(t*7.)*th(t,52,60); p=M@Vector((0,0,.10)); s.li['lat'].location=(p.x,p.y,max(.10,p.z)); s.li['lat'].data.energy=17*f*(1.25-.25*th(t,9.6,10.4)+.55*th(t,11.,12.5)); s.fl.scale=(f,f,.9+.25*math.sin(t*13.)*.5)
        k=1+.10*math.sin(t*9.7)+.08*math.sin(t*17.3+2)+.05*math.sin(t*29.); s.li['fack'].location=(.35+.12*math.sin(t*1.3),TY-1.9+.05*math.sin(t*9),1.95); s.li['fack'].data.energy=85*k*(.55+.45*th(t,11.5,13.5)); s.li['unten'].location=(.06+.07*math.sin(t*.9),TY-2.6,.42+.01*math.sin(t*7)); s.li['unten'].data.energy=950*k*th(t,28.3,29.6)*(1-th(t,33.0,34.0)); s.li['maske'].location=(-.50+.03*math.sin(t*1.7),TY-.62,1.72); s.li['maske'].data.energy=13*k*th(t,33.3,34.2); s.li['mond'].data.energy=.95; s.li['kante'].data.energy=.55; S_=s.S
        if hasattr(S_,'M'): s.li['gluh'].location=S_.p(0,.16,.36)
        s.li['gluh'].data.energy=(.5*th(t,38,41)+1.4*th(t,44,47.8))*(t<48.05)+5.5*th(t,48.05,48.4)*(1-th(t,49.5,50.6))*(1+.2*math.sin(t*31))
        if 48.05<=t<48.4: s.li['gluh'].data.energy=max(1.9*(1+.25*th(t,48.05,48.25)),s.li['gluh'].data.energy)      # glueht durch bis zum Auflodern, kein Aussetzer
    def bretter(s,t):
        b=0.
        for a,f in((12.0,.5),(12.45,.5),(12.9,.6),(54.3,1.),(55.3,1.3),(56.35,1.7),(58.2,.5),(60.6,.4),(62.6,.5)):
            u=t-a
            if 0<=u<.5: b+=f*math.exp(-u*9)*math.cos(u*55)
        s.tuer.location=(0,.013*b,0); s.tuer.rotation_euler=(0,0,rad(.35*b)); s.wackel=b; r=random.Random(3)
        for k,(o,p) in enumerate(s.stuecke):
            u=t-56.35
            if u<0: o.location=p+Vector((0,.013*b,0)); o.rotation_euler=(0,0,0); weg(o,False); continue
            v=Vector(((-1.3,-2.1,-1.7)[k],(.75,1.15,.95)[k],(.1,.3,.9)[k])); q=p+v*u+Vector((0,0,-4.905*u*u)); z=.03
            if q.z<z: tb=(v.z+math.sqrt(v.z**2+2*9.81*(p.z-z)))/9.81; q=p+v*tb; q.z=z; x=min(1,(u-tb)/.5); q+=Vector((v.x,v.y,0))*.16*(1-(1-x)**2); u=tb+.12*(1-(1-x)**2); fl=x
            else: fl=0
            o.location=q; e=Vector(((5.,-7.,3.)[k]*u,(4.,3.,-6.)[k]*u,(2.,5.,-4.)[k]*u)); z_=ez(fl*2.5); o.rotation_euler=(e.x*(1-z_)+0*z_,e.y*(1-z_)+math.pi/2*z_,e.z)
        x=-.0+.05*th(t,63.55,63.72); s.riegel.location=(RIEGEL['griff']-x,RIEGEL['y']+.010*b+.0015*math.sin(t*41)*th(t,58.6,60),RIEGEL['z'])
        for i,f in enumerate(s.A['fuesse']): a=(i//2); u=.5+.5*math.sin(t*(.5+.13*a)+a*2.); f.location=(0,(.05*th(t,31.2+.18*a,31.55+.18*a)*(1 if i%2 else .4)) if 28<t<34 else 0,0)
        for g in s.A['gestalten']: weg(g,t<33.2)
        for i,g in enumerate(s.A['gestalten']): g.rotation_euler=(rad(1.2*math.sin(t*.9+i)),rad(1.4*math.sin(t*.7+i*2)),rad((-1)**i*9+3*math.sin(t*.4+i)))
    # ---- der Lehrer
    def lehrer_(s,t,C):
        m=s.L; p=m.p; p.reset(); sink=Kurve_sink(t); zit=.006*math.sin(t*9)*th(t,6,9); beben=.0; nb=(1-th(t,64.0,64.45)) if t>63.75 else 0.; ort=(-1.285+.10*sink+.66*nb,-1.22+zit*.5-.76*nb,-.165-.665*sink); m.stelle(ort,90-10*sink,0); atm=math.sin(t*(2.6 if t<9 else 1.7))*(1-th(t,53.2,53.9)); p.rot('spine_02',X,-3+1.6*atm+10*sink); p.rot('spine_03',X,2+1.2*atm+6*sink); p.rot('spine_01',Y,-5*sink)
        for q,s_ in(('l',1),('r',-1)):
            k=Vector((s_*(.125+.05*sink),-.30-.40*sink-(.10 if q=='l' else 0)*sink,.088)); k.z=.088-ort[2]; p.foot(q,k,(s_*.25,-1,.9*sink+.05),0,s_*(10+14*sink))
        tot=th(t,53.25,54.0); z=C+Vector((0,0,-.01)); weich=1-.55*sink; 
        if t<54.4 or t>63.9: auf=th(t,11.2,12.0)*(1-th(t,50.9,51.5)) if t>11 else 0.; kopfzu(m,z if auf<.5 else z,an=(1-auf)*(1-.85*tot),neig=6*math.sin(t*.7)*(1-sink)+14*sink*(1-.5*th(t,51,51.6))+10*tot); p.rot('neck_01',X,26*auf+30*tot)
        else: kopfzu(m,z,an=.1,neig=20); p.rot('neck_01',X,34)
        # Haende: links packt dein Handgelenk, rechts haelt das Schwert, beide uebergeben es, dann rutschen sie ab
        s.hg=Vector((-.955,-1.150,1.350))+Vector((.010*math.sin(t*3.1),.006*math.sin(t*2.3+1),.010*math.sin(t*2.7)))+Vector((.05,.05,-.06))*th(t,3.5,4.1); s.ha=Vector((-.42,-.80,.36)).normalized()          # deine Unterarmachse zum Handgelenk hin
        gr=1-th(t,3.55,3.95)+th(t,63.80,63.98); ub=th(t,3.9,4.9)*(1-th(t,8.35,9.0)); S_=s.S
        # linke Hand
        F=s.hg-s.ha*.075; fall=Vector((-.98+.25*sink,-.86,1.02-.72*sink)); knie=Vector((-.80,-.93,.16))
        s.L_l=(F,gr,ub,fall); return
    def lehrer_haende(s,t):
        m=s.L; S_=s.S; F,gr,ub,fall=s.L_l; sink=Kurve_sink(t); ha=s.ha
        if gr>.02 or t>63.7: q=s.I.p; W=s.I.M; h_=W@q.P['hand_r']; e_=W@q.P['lowerarm_r']; ha=(h_-e_).normalized(); F=h_-ha*.048
        if t>63.7: gr=1.
        if gr>.02: hw(m,'l',F.lerp(Vector((-.95,-1.02,1.22)),1-gr),-ha+Vector((0,0,.25)),Vector((.35,-.35,.85)) if False else Vector((.25,-.75,.55)),(-.3,.8,-.6),(62*gr,70*gr,40*gr),(30*gr,30*gr,26*gr))
        elif ub>.02: lw=ub*th(t,4.5,5.0); a=S_.p(-GX*lw,-.012+(GY-.006)*lw,.24); hw(m,'l',a.lerp(Vector((-1.0,-.95,1.10)),1-ub),-S_.r(0,0,1),S_.r(1,0,0),(-.2,.9,-.5),(-12,-8,-4),(2,2,2)); umgreifen(m,'l',lw,(-12,-8,-4),(2,2,2),'L',th(t,3.95,4.2))
        else: q=th(t,8.9,11.2); lo=Vector((-1.02,-.96,.95)).lerp(Vector((-.92,-.90,.055)),q); hw(m,'l',lo,Vector((.1,-.75,.3)),Vector((.9,.2,-.25-.1*q)),(-.3,.9,.3),(22,30,20),(10,12,10))
        # rechte Hand: haelt das Schwert, legt es dir in die Haende, streift die Laterne
        if t<8.35: q=th(t,3.9,4.9); rw=th(t,4.5,5.0)*(1-th(t,7.95,8.3)); a=S_.p(-GX*rw,-.012+(GY-.006)*rw,.56+.26*q); hw(m,'r',a,S_.r(0,0,1),s.fr(t),(-.3,-.9,-.5),(-12,-8,-4),(2,2,2)); umgreifen(m,'r',rw,(-12,-8,-4),(2,2,2),'L',th(t,3.9,4.03))
        else:
            K=s.K_r(t); hw(m,'r',K[:3],K[3:6],K[6:9],(-.4,-.9,.2),(24,32,22),(10,12,12))
        g=self_mund(t,'L'); wach=1-th(t,10.6,11.4)+th(t,50.9,51.4)*(1-th(t,53.3,53.9)); zu=max(lid(t,(1.9,4.3,6.9,8.6,52.5)),1-max(0,wach)*(1-.35*th(t,8.4,10.6)*(t<12)-.30*(t>50)))
        if t>54.4: zu=1.
        if t>63.8: zu=0.
        of,br=g; P=np.array([(-.056,.149),(-.03,.1515),(0,.1500),(.03,.1515),(.056,.149)]); P[:,0]*=br; P[1:4,1]+=of*np.array([.14,.20,.14]); m.gesicht(o=round(max(.03,1-zu)*1.0,2),runter=round(-.45-.25*th(t,5.8,7.5)+.3*(t<3.4)*1.,2),brauehoch=round(.25+2*of,2),mundart=dict(P=tuple(map(tuple,P.round(4))),offen=round(of*1.2,3) if of>.004 else 0,rund=.62,zahn=.35),blick=(round(.004*ruhe(t*1.7,7),3),round(-.006*th(t,4.2,4.6)*(1-th(t,6.2,6.6)),3)))
        m.an()
    def fr(s,t): return s.S.r(1,0,0)
    K_r=None
    # ---- das Schwert
    def schwert_(s,t,w,re,ho,vo):
        S_=s.S; z_=.004*math.sin(t*7)
        k=th(t,3.8,4.9); mi=Vector((-1.00,-1.385,1.10)).lerp(Vector((-.80,-1.20,1.235)),k); w0=rad(90*k); a=Vector((.05*(1-k),-math.sin(w0),math.cos(w0))).normalized(); f=(Vector((.80,.60,.0))*(1-k)+Vector((.62,0,.78))*k); sack=-.10*(1-math.exp(-max(0,t-5.35)*5)*math.cos(max(0,t-5.35)*11)) if t>5.35 else 0; mi=mi+Vector((.06*th(t,5.35,6.2),0,sack-.05*math.sin(math.pi*k))); o=mi-a*.52
        # danach: in deinen Haenden (Koerperrahmen)
        def rahmen(x,y,z,ax,fl): return w(x,y,z),re*ax[0]+ho*ax[1]+vo*ax[2],re*fl[0]+ho*fl[1]+vo*fl[2]
        HA=[(8.6,None),(9.5,rahmen(.50,-.72,.17,(-1,.05,.08),(0,.80,-.60))),(11.8,rahmen(.50,-.70,.17,(-1,.05,.08),(0,.80,-.60))),(13.1,rahmen(.17,-.41,.31,(-.34,-.02,.94),(.12,.95,.12))),(18.,rahmen(.17,-.41,.31,(-.30,.02,.95),(.12,.95,.1))),(20.4,rahmen(.150,-.37,.34,(.12,.95,.28),(-.30,.25,-.92))),(24.6,rahmen(.165,-.37,.33,(.14,.95,.26),(-.35,.2,-.9))),(29.2,rahmen(.205,-.37,.33,(.18,.95,.26),(-.35,.2,-.9))),(30.8,rahmen(.215,-.21,.37,(.42,.80,-.30),(-.5,.1,-.85))),(32.8,rahmen(.215,-.21,.37,(.42,.80,-.30),(-.5,.1,-.85))),(34.4,rahmen(.168,-.37,.33,(.14,.95,.26),(-.30,.2,-.9))),(47.3,rahmen(.160,-.365,.33,(.12,.95,.26),(-.30,.2,-.9))),(48.3,rahmen(.085,-.375,.36,(-.03,.99,.10),(0,.10,-1.))),(51.1,rahmen(.085,-.375,.36,(-.03,.99,.10),(0,.10,-1.))),(51.7,rahmen(.20,-.37,.33,(.20,.95,.20),(-.25,.2,-.95))),(53.9,rahmen(.20,-.37,.33,(.20,.95,.20),(-.25,.2,-.95))),(54.7,rahmen(.17,-.36,.34,(.10,.97,.20),(-.25,.2,-.95))),(63.7,rahmen(.175,-.36,.34,(.12,.97,.20),(-.25,.2,-.95))),(64.3,rahmen(.10,-.50,.30,(.12,.97,.20),(-.25,.2,-.95)))]
        if t>=8.6:
            i=max(j for j,h in enumerate(HA) if h[0]<=t); i1=min(i+1,len(HA)-1); q=th(t,HA[i][0],HA[i1][0]) if i1>i else 1.; X0=(o,a,f) if HA[i][1] is None else HA[i][1]; X1=HA[i1][1]; o=X0[0].lerp(X1[0],q); a=X0[1].normalized().slerp(X1[1].normalized(),q); f=X0[2].normalized().lerp(X1[2].normalized(),q); o=o+Vector((0,0,z_*(.5+1.2*th(t,55,58)))); o=o+ho*HEBE*th(t,8.9,9.5)*(1-th(t,12.3,13.1))      # naeher, damit die Arme reichen
        S_.lege(o,a,f)
    # ---- Joss
    def joss_(s,t,C):
        m=s.J; p=m.p; p.reset(); an=1; weit=th(t,56.4,57.6); da=th(t,13.7,14.6); hx=.033-.05*weit+.010*math.sin(t*.55)+.24*(1-da); nah=Vector((hx,TY-.245-.34*(1-da)-.16*th(t,36.4,37.4)*(1-th(t,41.9,42.8))-.03*th(t,42.9,43.3)+.0*weit,-.145+.008*math.sin(t*1.9))); zu_=.02*math.exp(-max(0,t-54.3)*3)*(t>54.3); m.stelle(nah+Vector((0,-zu_,0)),180,0); at=math.sin(t*(2.2+1.3*th(t,42,47))); p.rot('spine_03',X,1.5*at); w=mund('J',t)[0]; kopfzu(m,C+Vector((0,0,.0)),neig=5*math.sin(t*.8)+4*th(t,59,60)+5*th(t,18.5,20)*(1-th(t,24,26)),hals=.3); p.rot('head',X,-15*th(t,42.9,43.2)*(1-.25*th(t,44,45))-2*w*20*0)
        # rechte Hand mit dem Brandzeichen: erst am Brettrand, dann durch den Spalt
        hin=th(t,36.7,38.3)*(1-th(t,42.0,42.9)); rand=0
        o=(Vector((.12,TY-.16,1.08)).lerp(Vector((-.005,TY-.10,1.385)),min(1,hin*2.2))).lerp(Vector((-.006,TY+.135,1.435)),max(0,(hin-.35)/.65)); dre=th(t,37.5,38.6)*(1-th(t,41.6,42.2)); ach=Vector((0,.0,1.)).slerp(Vector((-1.,.05,.12)).normalized(),dre); fi_=Vector((-.05,1.,-.10)).normalized().slerp(Vector((.05,.20,.97)).normalized(),dre); hw(m,'r',o+Vector((.003*math.sin(t*8),0,.004*math.sin(t*6.3)))*hin,ach,fi_,(.5,-.6,-.8),(13+4*math.sin(t*2.),16,12),(8,10,8)); hw(m,'l',(-.30,TY-.30,1.05),(0,0,1),(.2,1,0),(-.6,-.5,-.6))
        for k,v in(('Rede',min(1,w*26)),('Atem',.5+.5*at)): m.tuch.data.shape_keys.key_blocks[k].value=v
        nass=th(t,35.2,36.3); zu=max(lid(t,(14.4,17.4,20.1,24.6,28.5,33.9,38.2,41.9,46.7,58.4,60.85)),lid(t,(36.35,),.5)); lach=th(t,59.1,59.8); ang=th(t,42.9,43.2)*(1-th(t,45,46)); auf=.96+.10*ang-.16*lach-.05*nass; x=lambda F: None; ex=[]
        if nass>.02:
            def traene(F):
                L=max(0.,min(1,(t-36.5)/1.9)); q=1-.6*th(t,50,54)
                for a_ in(1,-1): F.strich(Z.weich([(a_*.085,.372),(a_*.145,.358),(a_*.205,.374)],24),Z.anschwell(24,.3,.3,.0085),'#dff2ff',.85*nass*q)
                if L>0:
                    P=Z.weich([(.128,.360),(.131,.330),(.126,.300),(.130,.272)],40); n_=max(4,int(40*L)); F.strich(P[:n_],[.0046*(1-.5*i/n_)+(.0042*math.exp(-((i-n_+4)/3.)**2)) for i in range(n_)],'#cfe8fa',.92*q)
            ex=[traene]
        hell=(round(.004*ruhe(t*1.4,9)*(1-th(t,61.,61.4)),3),round(-.010*ang,3)); m.gesicht(o=round(max(.04,(1-zu)*auf),2),runter=round(-.55-.25*nass+.25*lach,2),brauehoch=round(.35+.5*ang-.1*lach,2),blick=hell,**({'extra':ex} if ex else {}),hoch=round(.35*lach,2)) if (ex==[] or int(t*30)%1==0) else None
        m.an()
        # Klinge am Hals
        k=th(t,42.55,43.1); kl=s.klinge2; hz=p.P['neck_01']; hw_=m.M@hz
        kl.location=Vector((hx+.85*(1-k)+KLX+.003*math.sin(t*3),hw_.y+KLY+.06*(1-k),hw_.z+KLZ+.002*math.sin(t*2.3)-.05*(1-k))); kl.rotation_euler=(rad(6),rad(17),rad(3)); s.fkm.node_tree.nodes['Blitz'].outputs[0].default_value=-2 if t<43.1 else -.5+1.1*((t-43.1)/.5) if t<43.7 else -.5+1.1*(((t-43.7)%3.7)/.9)
        # zweite Klinge: schlaegt in 0,12 s von draussen oben in die Latte, steckt kurz, wird zurueckgezogen
        q=min(1.,max(0.,(t-56.23)/.12))**1.6; z_=th(t,56.50,56.95); na=.05*(1-math.exp(-max(0,t-56.35)*22)); q=q*(1-z_); A0,A1=Vector((-.75,-.50,.95)),Vector((-.80,-.40,.38)); K0=(Vector((-.22,TY-.12,2.06)),); K1=(Vector((-.115,TY+.03,1.60)),); sp=K0[0].lerp(K1[0],q)+Vector((0,0,-na*(1-z_))); sp.y=K0[0].y+(K1[0].y-K0[0].y)*q**3; ax=A0.normalized().lerp(A1.normalized(),q).normalized(); un=Vector((0,0,-1)); un=(un-ax*un.dot(ax)).normalized(); M=Matrix((ax,un.cross(ax),un)).transposed().to_4x4(); M.translation=sp+ax*.30-un*.0; s.klinge3.matrix_world=M
    # ---- deine Arme
    def ich_(s,t,w,re,ho,vo,gk,C):
        m=s.I; p=m.p; p.reset(); S_=s.S; tief=th(t,29.4,31)*(1-th(t,32.8,34.2)); M=Matrix.Rotation(rad(-gk),4,'Z'); M.translation=C; m.M=M@T_(0,.075-.05*tief,-1.765+.02); m.rig.matrix_world=m.M; m.Mi=m.M.inverted(); m.Ri=m.Mi.to_3x3(); p.rot('spine_03',X,4+16*tief); at=.0
        # rechte Hand
        R_=s.rechts(t,S_,w,re,ho,vo); hw(m,'r',*R_[:4],*R_[4:])
        # linke Hand
        L_=s.links(t,S_,w,re,ho,vo); hw(m,'l',*L_[:4],*L_[4:]); umgreifen(m,'r',s.gw,R_[4],R_[5],'I'); umgreifen(m,'l',s.gl,L_[4],L_[5],'I'); m.an()
    def rechts(s,t,S_,w,re,ho,vo):
        po=re*.65-ho*.85-vo*.25; offen=((-9,-7,-2),(2,2,2)); locker=((24,30,20),(12,14,12)); flach=((10,12,8),(4,6,6)); z=S_.r(0,0,1); gw=th(t,4.76,4.97)*(1-th(t,11.95,12.28)); s.gw=gw; unter=lambda x: (S_.p(GX*gw,-.018+GY*gw,x+.06*gw),-z,-S_.r(1,0,0),po,*offen); um=lambda x,a,b: (S_.p(a,b,x),-z,-S_.r(1,0,0),po,*offen); griff=lambda f: (S_.p(0,0,-.005),z,f,po,(64,78,48),(26,32,32)); zu=(s.hg+s.ha*.10,Vector((.15,-.10,.95)),s.ha,(.5,.7,-.6),(34,42,28),(14,16,14)); f1=-ho*.75-re*.35+vo*.3; f2=vo*.85-re*.5; f3=vo*.6-re*.8
        return s.weich(t,[(0.,zu),(3.75,zu),(4.35,(w(.20,-.48,.24),re,vo*.9+ho*.1,po,*locker)),(4.58,um(.40,.20,-.05)),(4.74,um(.42,.04,-.13)),(4.97,unter(.36)),(11.8,unter(.36)),(12.35,(S_.p(.0,-.10,.16),ho*.9+re*.3,vo*.9-re*.2,po,*flach)),(12.95,griff(f1)),(18.,griff(f1)),(24.6,griff(f2)),(47.3,griff(f2)),(48.3,griff(f3)),(51.1,griff(f3)),(51.7,griff(f2)),(53.9,griff(f2)),(54.7,griff(f2)),(64.2,griff(f2)),(64.55,zu),(64.6,zu)])
    def weich(s,t,K):
        i=max(j for j,h in enumerate(K) if h[0]<=t); j=min(i+1,len(K)-1); q=th(t,K[i][0],K[j][0]) if j>i else 1.; a,b=K[i][1],K[j][1]; v=lambda x,y: Vector(x).lerp(Vector(y),q); r=lambda x,y: Vector(x).normalized().slerp(Vector(y).normalized(),q,Vector(x).normalized()); return v(a[0],b[0]),r(a[1],b[1]),r(a[2],b[2]),v(a[3],b[3]),tuple(mix(a[4],b[4],q)),tuple(mix(a[5],b[5],q))
    def links(s,t,S_,w,re,ho,vo):
        po=re*-.8-ho*.75-vo*.2; offen=((-9,-7,-2),(2,2,2)); faust=((66,80,48),(28,32,34)); flach=((8,10,8),(4,6,6)); weichh=((14,24,16),(10,12,10))
        gw=s.gl=th(t,4.76,4.97)*(1-th(t,12.42,12.56)); unter=lambda z: (S_.p(GX*gw,-.018+GY*gw,z+.03*gw),S_.r(0,0,1),-S_.r(1,0,0),po,*offen)
        um=lambda z,a,b: (S_.p(a,b,z),S_.r(0,0,1),-S_.r(1,0,0),po,*offen)
        gr=s.riegel.location+Vector((0,.064,0)); am=(gr,Vector((0,0,1)),Vector((-.35,-.93,.05)),(.8,.3,-.8),*faust); haeng=(w(-.20,-.62,.22),ho*.2+vo*.9,vo*.5-ho*.8,po,(30,36,24),(12,14,12)); bod=(w(-.105,0,.40),0); b_=Vector((.225,-2.24,.040)); boden=(b_,Vector((-.9,-.25,.0)),Vector((-.15,-.98,-.10)),(.7,.5,.3),(3,4,4),(2,2,2)); stuetz=(S_.p(.0,-.02,.47),-S_.r(0,0,1),re*.9+vo*.15,po,*offen)
        K=[(0.,(w(-.28,-.60,.20),ho*.2+vo*.9,vo*.6-ho*.7,po,(30,36,24),(12,14,12))),(3.9,(w(-.28,-.60,.20),ho*.2+vo*.9,vo*.6-ho*.7,po,(30,36,24),(12,14,12))),(4.50,um(.70,.16,-.10)),(4.74,um(.72,.04,-.14)),(4.97,unter(.69)),(12.0,unter(.69)),(12.38,unter(.37)),(12.62,um(.33,.10,-.13)),(12.85,um(.34,.12,-.11)),(13.1,unter(.40)),(17.9,unter(.40)),(18.8,haeng),(24.7,haeng),(25.2,(gr+Vector((.02,.12,-.02)),Vector((.1,.1,1)),Vector((-.25,-.95,.1)),(.8,.3,-.8),*flach)),(25.9,am),(29.0,am),(29.6,(gr+Vector((.03,.14,-.06)),Vector((.1,.1,1)),Vector((-.25,-.95,.1)),(.8,.3,-.8),*flach)),(30.9,boden),(32.9,boden),(33.8,haeng),(37.4,haeng),(38.6,(w(-.16,-.40,.34),ho*.9-re*.1,vo*.95+re*.2,po,*flach)),(41.6,(w(-.15,-.385,.36),ho*.9-re*.1,vo*.95+re*.2,po,*flach)),(42.8,haeng),(47.0,haeng),(48.0,haeng),(54.3,haeng),(54.8,(w(-.19,-.36,.44),ho*.95,vo*.8+re*.3,po,*weichh)),(56.3,(w(-.19,-.36,.44),ho*.95,vo*.8+re*.3,po,*weichh)),(56.55,(w(-.20,-.33,.43),ho*.9+re*.2,vo*.5+re*.5+ho*.4,po,*weichh)),(57.4,(w(-.19,-.38,.42),ho*.95,vo*.8+re*.2,po,*weichh)),(58.1,(gr+Vector((.02,.12,-.02)),Vector((.1,.1,1)),Vector((-.25,-.95,.1)),(.8,.3,-.8),*flach)),(58.7,am),(64.0,am),(64.3,haeng),(64.6,haeng)]
        return s.weich(t,K)
def Kurve_sink(t): return _SI(t)[0] if t<63.75 else 0.
_SI=Kurve([(0,0.),(8.5,0.),(9.1,.06),(10.0,.52),(10.75,.95),(11.0,1.0),(99,1.)])
Film.K_r=lambda s,t:_KR(t)
_KR=Kurve([(8.35,(-.86,-1.40,1.10),(0,1,.1),(.9,0,.2)),(9.0,(-.96,-1.50,1.00),(.2,.8,.4),(.9,-.3,.1)),(9.62,(-1.17,-1.585,.78),(.6,.4,.6),(.3,-.95,0)),(10.0,(-1.05,-1.62,.66),(.7,.2,.5),(.6,-.8,-.2)),(10.9,(-.93,-1.56,.10),(.2,.8,.2),(.85,-.4,-.2)),(11.3,(-.92,-1.56,.052),(.1,.85,.1),(.9,-.3,-.15)),(99,(-.92,-1.56,.052),(.1,.85,.1),(.9,-.3,-.15))])
def self_mund(t,w): return mund(w,t)
FA=dict(DBoden=(.38,.30,.30),DWand=(.46,.35,.30),DBalken=(.33,.24,.26),Tuer=(.55,.42,.33),Splitter=(.62,.48,.36),DKram=(.5,.42,.35),Karte=(.85,.78,.6),DSandhaufen=(.6,.52,.45),DAussen=(.5,.4,.35),Gestalt=(.10,.07,.12),Fuss=(.12,.08,.1),Riegel=(.55,.35,.28),RiegelB=(.6,.62,.7),Fass=(.55,.38,.24),FassZ=(.95,.9,.8),DKlinge=(.2,.22,.35),DGriff=(.35,.2,.18),DTuch=(.9,.84,.68),DSchnur=(.7,.12,.15),DSpiegel=(.6,.8,1.),DLaterne=(.25,.25,.3),DFlamme=(1,.8,.3),DHocker=(.5,.36,.25),Lehrer_Haut=(.95,.75,.6),Lehrer_Kopf=(.95,.75,.6),Lehrer_Auge=(1,1,1),Lehrer_Haare=(.92,.9,.95),Lehrer_Bart=(.88,.86,.92),Lehrer_Aer=(.6,.56,.5),Lehrer_Weste=(.3,.38,.33),Lehrer_Hose=(.3,.26,.3),Lehrer_Schal=(.42,.52,.56),Joss_Haut=(.92,.7,.55),Joss_Kopf=(.92,.7,.55),Joss_Auge=(1,1,1),Joss_Haare=(.5,.3,.2),Joss_Staub=(.75,.62,.46),Joss_Schal=(.5,.4,.32),Joss_Aer=(.5,.22,.2),Ich_Haut=(1.,.78,.62),Ich_Aer=(.22,.3,.48),Ich_Bin=(.85,.8,.7),Ich_Wick=(.85,.8,.7),Lehrer_Stie=(.4,.26,.2),Lehrer_Gurt=(.4,.26,.2),Lehrer_Bin=(.8,.75,.65),Lehrer_Wick=(.8,.75,.65),Lehrer_Ohr=(.95,.75,.6),Joss_Bin=(.7,.6,.5),Joss_Wick=(.7,.6,.5),Joss_Weste=(.35,.3,.24),Maske=(.9,.86,.76),FremdK=(.85,.9,1.),DRiesel=(.8,.7,.6),DSpan=(.6,.45,.3),DGlut=(1,.5,.1))
def grob(ts,ziel,res=(216,384)):
    s=Film(); sc=render_setup(res,1); sc.render.engine='BLENDER_WORKBENCH'; sc.render.image_settings.file_format='JPEG'; sc.render.film_transparent=False; sh=sc.display.shading; sh.light='STUDIO'; sh.color_type='OBJECT'; sh.show_object_outline=True; sh.show_cavity=False; sc.display.render_aa='FXAA'; sc.world.color=(.32,.36,.5); sh.background_type='WORLD'; sc.use_nodes=False; import cv2; t0=time.time(); R=[]; print('GEBAUT',flush=True)
    for T in ts:
        s.setze(T)
        for q in sc.objects:
            if q.type!='MESH': continue
            for k,v in FA.items():
                if q.name.startswith(k): q.color=(*v,1)
            for mm_ in q.modifiers:
                if mm_.name=='Kontur': mm_.show_render=mm_.show_viewport=False
        f=f'/dev/shm/dg{T:.3f}_{os.getpid()}.jpg'; sc.render.filepath=f; bpy.context.view_layer.update(); bpy.ops.render.render(write_still=True); q=cv2.imread(f); os.remove(f); cv2.putText(q,f'{T:.2f}',(4,16),0,.5,(255,255,255),1); R.append(q)
    k=min(4 if res[0]>500 else 8 if res[0]>250 else 12,len(R)); R+=[np.zeros_like(R[0])]*((-len(R))%k); cv2.imwrite(ziel,np.vstack([np.hstack(R[j:j+k]) for j in range(0,len(R),k)]),[1,88]); print('GROB',len(ts),f'{time.time()-t0:.0f}s',flush=True)
def render(idx,res=RES,smp=SMP,out=None):
    s=Film(); sp_=lambda w: print('SPEICHER',w,f"{int(open('/proc/self/statm').read().split()[1])*4096/1e9:.2f}",flush=True); sp_('gebaut'); import schattig; dop=schattig.Doppel(ausser=('DTuch','DSchnur')); sc=render_setup(res,smp); sc.eevee.shadow_step_count=2; sc.eevee.shadow_pool_size=os.environ.get('POOL','256'); sc.world.use_nodes=True; bg=sc.world.node_tree.nodes['Background']; bg.inputs[0].default_value=hexc('#3a4470'); bg.inputs[1].default_value=.40; print('BAU',flush=True)
    # Nach Programmstart oder Lampenwechsel fehlt im naechsten Bild das Lampenlicht: dann zuerst ein Probebild, das weggeworfen wird
    an_=None
    for i in idx:
        dst=f'{out or EX}/{i:04d}'
        if os.path.exists(dst+'.json') and not out: continue
        T=i/FPS; t0=time.time(); s.setze(T); dop.folgen(); t1=time.time(); bpy.context.view_layer.update(); la=tuple(k for k,l in s.li.items() if not l.hide_render)
        if la!=an_: pr=f'/dev/shm/probe_{os.getpid()}.exr'; sc.render.filepath=pr; bpy.ops.render.render(write_still=True); os.remove(pr); an_=la; print('PROBE',i,flush=True)
        sc.render.filepath=dst+'.exr'; bpy.context.view_layer.update(); bpy.ops.render.render(write_still=True); (R,f),cp=cam_info(sc.camera,sc)
        json.dump(dict(R=R.tolist(),f=f/res[1],p=cp.tolist(),t=T,tau=T,i=i,held=[0,0,-50]),open(dst+'.json','w')); print(f'R {i} T{T:.2f} {time.time()-t0:.1f}s bau {t1-t0:.1f} speicher {int(open("/proc/self/statm").read().split()[1])*4096/1e9:.2f}',flush=True)
        if not out and int(open('/proc/self/statm').read().split()[1])*4096>5.5e9: print('NEUSTART wegen Speicher',flush=True); break
if __name__=='__main__':
    m=sys.argv[1]; I_=lambda x:[min(NB-1,int(round(float(q)*FPS))) for q in x.split(',')]
    if m=='grob': a,b,d=[float(x) for x in sys.argv[3:6]]; grob(list(np.arange(a,b+1e-6,d)),sys.argv[2])
    if m=='grobl': grob([float(x) for x in sys.argv[3].split(',')],sys.argv[2],(324,576))
    if m=='nah': grob([float(x) for x in sys.argv[3].split(',')],sys.argv[2],(594,1056))
    if m=='test': os.makedirs(EX+'/t',exist_ok=True); render(I_(sys.argv[2]),(540,960),3,EX+'/t')
    if m=='fein': os.makedirs(EX+'/g',exist_ok=True); render(I_(sys.argv[2]),RES,SMP,EX+'/g')
    if m=='render':
        frei=json.load(open(WD+'/erlaubt.json')) if os.path.exists(WD+'/erlaubt.json') else [[0,NB]]; I=[i for i in range(NB) if not os.path.exists(f'{EX}/{i:04d}.json') and any(a<=i<b for a,b in frei)]; vor_=json.load(open(WD+'/vorrang.json')) if os.path.exists(WD+'/vorrang.json') else []; kl=lambda i: -1 if i in vor_ else 0 if i%6==0 else 1 if i%6==3 else 2; I.sort(key=(lambda i:(kl(i),-i)) if sys.argv[2]=='rueck' else (lambda i:(kl(i),i)))
        if I: render(I[:int(sys.argv[3]) if len(sys.argv)>3 else 28])
    if m=='plan':
        R_=[];p_=[];f_=[]; bpy.context.scene.render.resolution_y=1920
        for i in range(NB): o,g,n,l,r=kam(st(i/FPS)); q=richt(g,n).to_track_quat('-Z','Y')@Quaternion((0,0,1),rad(r)); R_.append(np.array(q.to_matrix())); p_.append(tuple(o)); f_.append(l/36)
        np.savez(WD+'/d_kamera.npz',R=np.array(R_),p=np.array(p_),f=np.array(f_),held=np.zeros((NB,3))+(0,0,-50),tau=np.arange(NB)/FPS)
    quit_()
