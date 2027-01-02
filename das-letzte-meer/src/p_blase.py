"""Seifenblase mit dem echten Riff darin. Von aussen schillert nur der Rand, die Innenseite ist ein gemaltes Meer: faehrt die Kamera hinein, ist alles unter Wasser.
Drin in klein: Zackenbarsch mit offenem Maul, Putzerfisch, der falsche Putzer, wartende Fische. Alles in Blasenhalbmessern gebaut (Mitte 0,0,0)"""
from m_welt import *
def rohstoff(name,fn,st=1.,rand=None,bl=False):
    """leuchtende Farbe ohne Licht (unter Wasser); rand: heller Saum"""
    m=mat_new(name); n=NT(m.node_tree); c=fn(n); e=n.add('ShaderNodeEmission',i={'Color':c,'Strength':st}); n.add('ShaderNodeOutputMaterial',i={0:e.outputs[0]}); a=n.add('ShaderNodeOutputAOV'); a.aov_name='ID'; a.inputs[1].default_value=.86; return m
def panorama(n,zeit):
    """Blick ins Riff: Licht von oben, Strahlen, drei Reihen Korallen, Sandboden"""
    o=n.add('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']; x,y,z=n.add('ShaderNodeSeparateXYZ',i={0:o}).outputs; w=n.math('ARCTAN2',x,n.math('MULTIPLY',y,-1.)); ns=lambda v,sc,de=3.,di=0.: n.add('ShaderNodeTexNoise',i={'Vector':v,'Scale':sc,'Detail':de,'Distortion':di}).outputs[0]
    V3=lambda a,b,c: n.add('ShaderNodeCombineXYZ',i={0:a,1:b,2:c}).outputs[0]; c=n.mix(n.step(z,-.45,.15,0,1),hexc('#0a3f86'),hexc('#1379c4')); c=n.mix(n.step(z,.10,.62,0,1),c,hexc('#35bce8')); c=n.mix(n.step(z,.55,.95,0,1),c,hexc('#c8fbff'))
    q=n.math('DIVIDE',V3(0,0,0) if 0 else x,n.math('ADD',n.math('MAXIMUM',n.math('ADD',z,1.25),.2),0.)); st_=ns(V3(n.math('MULTIPLY',w,1.),n.math('MULTIPLY',zeit,.10),0),4.2,2.); c=n.mix(n.math('MULTIPLY',n.step(st_,.56,.60,0,.34),n.step(z,-.15,.55,0,1)),c,hexc('#d4fcff'))
    for sc,h,a,f,s_ in((3.1,-.10,.34,'#0f62a8',1.),(4.7,-.25,.36,'#0c4a90',5.),(6.5,-.42,.40,'#0a3878',9.)):
        b=ns(V3(n.math('MULTIPLY',n.math('SINE',w),1.),n.math('MULTIPLY',n.math('COSINE',w),1.),s_),sc,4.,.3); fi=ns(V3(w,n.math('MULTIPLY',z,.25),s_),sc*7.,2.); g=n.math('SUBTRACT',n.math('ADD',n.math('ADD',h,n.math('MULTIPLY',n.math('SUBTRACT',b,.5),a*2.4)),n.math('MULTIPLY',n.math('SUBTRACT',fi,.5),.16)),z); c=n.mix(n.step(g,0,.008),c,hexc(f))
    sa=n.math('SUBTRACT',n.math('ADD',-.60,n.math('MULTIPLY',n.math('SUBTRACT',ns(o,3.,3.),.5),.12)),z); ka=n.math('ABSOLUTE',n.math('SUBTRACT',ns(V3(x,y,n.math('MULTIPLY',zeit,.25)),5.5,2.,1.2),.5)); s2=n.mix(n.step(ka,.018,.030,1,0),hexc('#4f93b8'),hexc('#c6f2f4')); return n.mix(n.step(sa,0,.01),c,s2)
def _rumpf(name,prof,nu=34,nv=20):
    """Leib entlang -x (Maul) nach +x (Schwanz): prof Liste (u,oben,unten,halbe Breite)"""
    P=np.array(prof,float); u=np.linspace(0,1,nu); u=u**1.1; o,un,b=[np.interp(u,P[:,0],P[:,k]) for k in(1,2,3)]; ph=np.arange(nv)*2*np.pi/nv; V_=np.empty((nu,nv,3)); 
    for j in range(nu): c,s_=np.cos(ph),np.sin(ph); m=(o[j]-un[j])/2; h=(o[j]+un[j])/2; V_[j]=np.stack([0*c+u[j]-.5,b[j]*c,m+h*np.sign(s_)*np.abs(s_)**.9],1)
    F=[(j*nv+i,j*nv+(i+1)%nv,(j+1)*nv+(i+1)%nv,(j+1)*nv+i) for j in range(nu-1) for i in range(nv)]+[tuple(range(nv))[::-1],tuple((nu-1)*nv+i for i in range(nv))]; return V_.reshape(-1,3),F
def _flosse(P,Q,n=12):
    """Flosse zwischen Ansatz P (Linie am Leib) und Rand Q"""
    f=lambda L,x: np.array([np.interp(x,np.linspace(0,1,len(L)),np.array(L,float)[:,k]) for k in range(3)]).T; x=np.linspace(0,1,n); A,B=f(P,x),f(Q,x); B=B+((np.arange(n)%2)*.14)[:,None]*(A-B); V_=np.concatenate([A+(B-A)*w for w in(0,.5,1.)]); return V_,[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for j in(0,1) for i in range(n-1)]
class Fisch:
    """ein Fisch aus Leib und Flossen; setze(M,t,schlag,auf,flatter). Laenge 1, Maul bei x=-.5, oben z"""
    def __init__(s,name,prof,fl,fn,auge,maul=0.,kont=.010,tempo=5.):
        V_,F=_rumpf(name,prof); s.nl=len(V_); T=[0]*len(V_); V_=list(map(tuple,V_)); F=list(F); s.tempo=tempo; s.maul=maul; nv=20
        if maul:            # offenes Maul: die vordere Kappe weg, innen ein Schlund
            F=[f for f in F if len(f)<6 or min(f)>20]; g=len(V_); R=np.array(V_[:nv]); 
            for k,(x,q) in enumerate(((.012,.93),(.06,.80),(.16,.62),(.28,.30))):
                for p in R: c=R.mean(0); V_.append((p[0]+x,c[1]+(p[1]-c[1])*q,c[2]+(p[2]-c[2])*q)); T.append(2)
            a=[list(range(nv))]+[[g+k*nv+i for i in range(nv)] for k in range(4)]; F+=[(a[k][(i+1)%nv],a[k][i],a[k+1][i],a[k+1][(i+1)%nv]) for k in range(4) for i in range(nv)]+[tuple(a[4])]; s.nm=(0,len(V_))
        for P,Q,sp in fl:
            for sg in((1,-1) if sp else (1,)):
                v,f=_flosse([(a,b*sg,c) for a,b,c in P],[(a,b*sg,c) for a,b,c in Q]); g=len(V_); V_+=list(map(tuple,v)); F+=[tuple(g+i for i in q) for q in f]; T+=[1 if not sp else 3*sg]*len(v)
        s.B=np.array(V_,np.float32); s.T=np.array(T); s.SI=np.abs(np.sin(np.arange(len(V_))*2*np.pi/20)); s.SI[s.nl:]=np.where(s.T[s.nl:]==2,np.abs(np.sin((np.arange(len(V_)-s.nl))*2*np.pi/20)),1.); s.o=mesh_ob(name,V_,F); s.o.data.materials.append(rohstoff(name+'M',fn)); store_rest(s.o); attr(s.o,'teil',(s.T==1)*1.+(np.abs(s.T)==3)*1.+(s.T==2)*2.); outline(s.o,kont); s.o.visible_shadow=False
        x,y,z,r=auge; am=bpy.data.materials.get('PFischAuge') or rohstoff('PFischAuge',lambda n: (lambda d: n.mix(n.step(d,.42,.46),hexc('#0c0c1c'),n.mix(n.step(d,.78,.82),hexc('#ffd23a'),hexc('#1a2244'))))(n.add('ShaderNodeAttribute',attribute_name='uv').outputs['Fac'])); s.a=[]
        for sg in(1,-1):
            V2=[(0,0,0)]+[(math.cos(a)*q,0,math.sin(a)*q) for q in(.25,.5,.75,1.) for a in np.linspace(0,2*math.pi,21)[:-1]]; V2=[(px*r,sg*(y+r*.45*math.sqrt(max(0,1-(math.hypot(px,pz))**2))),pz*r) for px,_,pz in V2]; F2=[(0,1+(i+1)%20,1+i) for i in range(20)]+[(1+k*20+i,1+k*20+(i+1)%20,1+(k+1)*20+(i+1)%20,1+(k+1)*20+i) for k in range(3) for i in range(20)]; e=mesh_ob(name+f'Auge{sg}',[(x+a,b,z+c) for a,b,c in V2],F2); e.data.materials.append(am); attr(e,'uv',[0]+[q for q in(.25,.5,.75,1.) for _ in range(20)]); hl=mesh_ob(name+f'Glanz{sg}',[(x-.3*r+math.cos(a)*.2*r,sg*(y+r*.55),z+.35*r+math.sin(a)*.2*r) for a in np.linspace(0,2*math.pi,11)[:-1]],[tuple(range(10))]); hl.data.materials.append(bpy.data.materials.get('PFischGlanz') or rohstoff('PFischGlanz',lambda n: n.mix(0.,(1,1,1,1),(1,1,1,1)),1.2)); s.a+=[e,hl]
        s.teile=[s.o]+s.a
        for o in s.a: o.visible_shadow=False
        s.AB=[np.array([tuple(v.co) for v in o.data.vertices]) for o in s.a]
    def _form(s,V_,t,schlag,auf,fl,T=None):
        V_=V_.copy(); x=V_[:,0]+.5; w=schlag*.16*np.clip(x-.12,0,1)**1.5*np.sin(x*4.2-t*s.tempo*2); dw=schlag*.10*np.sin(-t*s.tempo*2+.4)*(1-x)*.3; V_[:,1]+=w+dw
        if s.maul and auf: k=np.clip(1-x/.36,0,1)**1.2; u=(V_[:,2]<.02)*1.; V_[:,2]-=u*k*auf*.20; V_[:,2]+=(1-u)*k*auf*.07; V_[:,0]+=u*k*auf*.03; V_[:,0]+=(k*auf*.19*(1-s.SI)**1.1 if T is not None else 0)
        if T is not None:
            for sg in(1,-1):
                i=T==3*sg
                if i.any(): A=V_[i]; an=np.concatenate([np.concatenate([A[g:g+12]]*3) for g in range(0,len(A),36)]); d=A-an; a=sg*(.5+.45*math.sin(t*s.tempo*1.7+sg)*fl); c,s_=math.cos(a),math.sin(a); d=np.stack([d[:,0]*c+0*d[:,1],d[:,1]+d[:,0]*s_,d[:,2]],1); V_[i]=an+d
        return V_
    def setze(s,M,t,schlag=1.,auf=0.,fl=1.,an=True):
        for o in s.teile: weg(o,not an); o.matrix_world=M
        if not an: return
        netz(s.o,s._form(s.B,t,schlag,auf,fl,s.T))
        for o,b in zip(s.a,s.AB): netz(o,s._form(b,t,schlag,auf,fl))
def _xyz(n): return n.add('ShaderNodeSeparateXYZ',i={0:n.add('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']}).outputs
def _teil(n): return n.add('ShaderNodeAttribute',attribute_name='teil').outputs['Fac']
def _rest(n): return n.add('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']
def barsch():
    """roter Juwelen-Zackenbarsch mit blauen Punkten"""
    def fn(n):
        x,y,z=_xyz(n); v=n.add('ShaderNodeTexVoronoi',i={'Vector':_rest(n),'Scale':13.,'Randomness':.8}).outputs['Distance']; c=n.mix(n.step(n.math('ADD',z,n.math('MULTIPLY',x,.10)),-.02,.0),hexc('#b8203c'),hexc('#ee4a34')); c=n.mix(n.step(z,.13,.15),c,hexc('#ff7a44')); c=n.mix(n.step(v,.22,.25,1,0),c,hexc('#4fd0ff')); c=n.mix(n.step(_teil(n),.5,.6,0,.55),c,hexc('#7a1a6a')); return n.mix(n.step(_teil(n),1.5,1.6),c,n.mix(n.step(x,-.44,-.24),hexc('#ff9a9a'),hexc('#5a0c34')))
    pr=[(0,.072,.076,.070),(.015,.094,.098,.092),(.045,.100,.106,.098),(.07,.112,.116,.100),(.15,.172,.165,.132),(.32,.215,.185,.145),(.5,.200,.175,.125),(.7,.135,.125,.080),(.85,.080,.075,.040),(1.,.072,.068,.018)]
    fl=[([(-.20,0,.19),(0,0,.20),(.20,0,.13),(.34,0,.08)],[(-.16,0,.30),(.05,0,.31),(.26,0,.25),(.40,0,.16)],0),([(.12,0,-.14),(.22,0,-.11),(.32,0,-.08)],[(.18,0,-.26),(.30,0,-.25),(.38,0,-.15)],0),([(.47,0,.07),(.48,0,0),(.47,0,-.07)],[(.70,0,.20),(.64,0,0),(.70,0,-.20)],0),([(-.16,.128,.02),(-.15,.130,-.03),(-.13,.128,-.08)],[(.06,.145,.07),(.10,.150,-.05),(.03,.14,-.15)],1),([(-.14,.06,-.16),(-.08,.05,-.17)],[(-.02,.09,-.30),(.04,.07,-.27)],1)]
    return Fisch('PBarsch',pr,fl,fn,(-.300,.112,.085,.052),1.,.007,3.)
def putzer(name='PPutzer',falsch=False):
    """Putzerlippfisch: schlank, hellblau, schwarzer Streif wird zum Schwanz breiter, vorn gelb"""
    def fn(n):
        x,y,z=_xyz(n); b=n.math('ADD',.022,n.math('MULTIPLY',n.math('ADD',x,.5),.050)); m=n.step(n.math('SUBTRACT',n.math('ABSOLUTE',n.math('SUBTRACT',z,.004)),b),-.003,.003,1,0); c=n.mix(n.step(x,-.38,-.12),hexc('#ffe27a'),hexc('#3fc4ff')); c=n.mix(n.step(z,-.045,-.040,1,0),c,hexc('#e8fbff')); return n.mix(m,c,hexc('#101024'))
    pr=[(0,.018,.016,.012),(.05,.040,.036,.030),(.2,.075,.072,.055),(.45,.085,.085,.060),(.7,.068,.070,.045),(.88,.048,.048,.022),(1.,.050,.050,.010)]
    fl=[([(-.18,0,.075),(.05,0,.08),(.33,0,.05)],[(-.10,0,.13),(.10,0,.14),(.40,0,.10)],0),([(.02,0,-.08),(.18,0,-.07),(.33,0,-.05)],[(.10,0,-.13),(.24,0,-.13),(.40,0,-.10)],0),([(.47,0,.05),(.48,0,0),(.47,0,-.05)],[(.64,0,.10),(.63,0,0),(.64,0,-.10)],0),([(-.22,.055,.01),(-.20,.055,-.03)],[(-.08,.07,.03),(-.06,.07,-.06)],1)]
    return Fisch(name,pr,fl,fn,(-.40,.036,.024,.020),0.,.008,9.)
def gelber():
    def fn(n):
        x,y,z=_xyz(n); s_=n.math('SINE',n.math('MULTIPLY',n.math('ADD',x,n.math('MULTIPLY',z,.7)),42.)); c=n.mix(n.step(s_,.45,.6,0,.5),hexc('#ffd02a'),hexc('#ff9a1e')); return n.mix(n.math('MULTIPLY',n.step(x,-.36,-.35),n.step(x,-.26,-.25,1,0)),c,hexc('#15152c'))
    return Fisch('PGelb',[(0,.020,.020,.014),(.08,.05,.06,.03),(.2,.20,.20,.055),(.42,.34,.33,.07),(.65,.31,.30,.055),(.85,.13,.13,.03),(1.,.06,.06,.01)],[([(-.2,0,.28),(.1,0,.33),(.34,0,.15)],[(-.1,0,.42),(.2,0,.46),(.44,0,.26)],0),([(-.05,0,-.32),(.15,0,-.30),(.34,0,-.14)],[(.05,0,-.42),(.25,0,-.43),(.44,0,-.24)],0),([(.47,0,.06),(.47,0,-.06)],[(.68,0,.13),(.68,0,-.13)],0),([(-.14,.065,.02),(-.12,.065,-.05)],[(.04,.09,.06),(.06,.09,-.10)],1)],fn,(-.31,.045,.035,.038),0.,.008,4.)
def hai():
    def fn(n): x,y,z=_xyz(n); c=n.mix(n.step(n.math('ADD',z,n.math('MULTIPLY',n.math('SINE',n.math('MULTIPLY',x,9.)),.008)),-.025,-.018),hexc('#eef8ff'),hexc('#5f7f9e')); return n.mix(n.math('MULTIPLY',n.step(z,.165,.17),1.),c,hexc('#141c30'))
    return Fisch('PHai',[(0,.012,.012,.02),(.06,.040,.035,.060),(.2,.075,.062,.085),(.4,.092,.080,.080),(.65,.060,.055,.050),(.85,.030,.030,.022),(1.,.020,.020,.008)],[([(-.10,0,.085),(.06,0,.082)],[(.05,0,.215),(.10,0,.205)],0),([(.44,0,.02),(.46,0,0),(.44,0,-.02)],[(.66,0,.24),(.54,0,.02),(.58,0,-.12)],0),([(-.18,.075,-.03),(-.06,.075,-.04)],[(-.02,.27,-.10),(.05,.24,-.10)],1)],fn,(-.40,.056,.018,.014),0.,.007,3.)
class Blase:
    def __init__(s):
        s.e=leer('PBlaseE'); m=mat_new('PBlaseM'); n=NT(m.node_tree); s.ze=n.add('ShaderNodeValue'); pan=panorama(n,s.ze.outputs[0]); lw=n.add('ShaderNodeLayerWeight',i={'Blend':.5}).outputs['Facing']; bf=n.add('ShaderNodeNewGeometry').outputs['Backfacing']; o=_rest(n); ns=n.add('ShaderNodeTexNoise',i={'Vector':o,'Scale':1.6,'Detail':2.,'Distortion':1.4}).outputs[0]; q=n.math('FRACT',n.math('ADD',n.math('MULTIPLY',ns,2.6),n.math('ADD',n.math('MULTIPLY',lw,1.4),n.math('MULTIPLY',s.ze.outputs[0],.07))))
        r=n.add('ShaderNodeValToRGB'); cr=r.color_ramp; FB=((0,'#ff7ad0'),(.2,'#ffd86a'),(.4,'#8cffc0'),(.6,'#6adcff'),(.8,'#b08cff'),(1.,'#ff7ad0')); cr.elements[0].position=0; cr.elements[0].color=hexc(FB[0][1]); cr.elements[1].position=1; cr.elements[1].color=hexc(FB[5][1]); [setattr(cr.elements.new(p),'color',hexc(c)) for p,c in FB[1:5]]; n.l.new(q,r.inputs[0]); 
        pk=lambda a,b,c,w: n.step(n.math('ADD',n.math('ADD',n.math('MULTIPLY',n.add('ShaderNodeSeparateXYZ',i={0:nn}).outputs[0],a),n.math('MULTIPLY',n.add('ShaderNodeSeparateXYZ',i={0:nn}).outputs[1],b)),n.math('MULTIPLY',n.add('ShaderNodeSeparateXYZ',i={0:nn}).outputs[2],c)),w,w+.004); nn=n.add('ShaderNodeVectorTransform',vector_type='NORMAL',convert_from='WORLD',convert_to='CAMERA',i={0:n.add('ShaderNodeNewGeometry').outputs['Normal']}).outputs[0]; gl=n.math('MAXIMUM',pk(-.46,.62,-.63,.982),pk(.55,-.55,-.62,.996)); n_=n.math('MAXIMUM',pk(-.46,.62,.63,.982),pk(.55,-.55,.62,.996)); gl=n.math('MAXIMUM',gl,n_)
        e1=n.add('ShaderNodeEmission',i={'Color':n.mix(gl,r.outputs[0],(1,1,1,1)),'Strength':1.15}); tr=n.add('ShaderNodeBsdfTransparent'); aus=n.add('ShaderNodeMixShader',i={0:n.math('MAXIMUM',gl,n.add('ShaderNodeMath',operation='MULTIPLY_ADD',i={0:n.step(lw,.60,.97),1:.85,2:.05}).outputs[0]),1:tr.outputs[0],2:e1.outputs[0]}); s.da=n.add('ShaderNodeValue'); s.da.outputs[0].default_value=1.; e2=n.add('ShaderNodeEmission',i={'Color':n.mix(n.math('MULTIPLY',n.step(lw,.75,1.,0,.5),1.),pan,r.outputs[0]),'Strength':1.0}); tr2=n.add('ShaderNodeBsdfTransparent'); inn=n.add('ShaderNodeMixShader',i={0:s.da.outputs[0],1:tr2.outputs[0],2:e2.outputs[0]})
        ge=n.add('ShaderNodeMixShader',i={0:bf,1:aus.outputs[0],2:inn.outputs[0]}); n.add('ShaderNodeOutputMaterial',i={0:ge.outputs[0]}); a=n.add('ShaderNodeOutputAOV'); a.aov_name='ID'; a.inputs[1].default_value=.99; m.surface_render_method='BLENDED'; m.show_transparent_back=True
        bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=6,radius=1.); me=bpy.data.meshes.new('PBlase'); bm.to_mesh(me); bm.free(); me.shade_smooth(); s.o=bpy.data.objects.new('PBlase',me); bpy.context.scene.collection.objects.link(s.o); me.materials.append(m); store_rest(s.o); s.B=np.array([tuple(v.co) for v in me.vertices]); s.o.visible_shadow=False
        # Riff im Kleinen
        q=random.Random(4); O=[]; KF=[rohstoff(f'PRiffM{i}',(lambda f,d: lambda n: (lambda x,y,z: n.mix(n.step(n.math('ADD',z,n.math('MULTIPLY',n.math('SUBTRACT',n.add('ShaderNodeTexNoise',i={'Vector':_rest(n),'Scale':9.}).outputs[0],.5),.5)),-.62,-.38),hexc(d),hexc(f)))(*_xyz(n)))(f,d)) for i,(f,d) in enumerate((('#ff6a8a','#4a2a86'),('#ffb04a','#6a3a7a'),('#b07af0','#34308a'),('#3fd8b0','#14608a')))]
        for i in range(11):
            a=i*.571+.35*q.random(); r=.50+.26*q.random(); x,y=r*math.cos(a),r*math.sin(a); z=-.60; mt=KF[i%4]
            if y<-.12 and abs(x)<.45: continue
            def ast(p,d,l,rr_,k):
                e=p+d*l; O.append(rohr([tuple(p),tuple(e)],[rr_,rr_*.75],mt,6)); [ast(e,(d+V(q.uniform(-.8,.8),q.uniform(-.8,.8),q.uniform(0,.5))).normalized(),l*.72,rr_*.72,k-1) for _ in range(2 if k else 0)]
            for _ in range(3): ast(V(x,y,z),V(q.uniform(-.5,.5),q.uniform(-.5,.5),1).normalized(),.12*q.uniform(.7,1.2),.018,3)
        s.riff=join(O,'PRiff'); store_rest(s.riff); outline(s.riff,.004); s.riff.visible_shadow=False; s.ba=barsch(); s.pu=putzer(); s.fa=putzer('PFalscher'); s.ge=gelber(); s.ha=hai(); s.ge2=None; s.R=.42
        # kleine Luftblasen und Blut
        s.pe=[mesh_ob(f'PPerle{i}',[(math.cos(a),0,math.sin(a)) for a in np.linspace(0,2*math.pi,17)[:-1]],[tuple(range(16))]) for i in range(14)]; pm=bpy.data.materials['PFischGlanz']; bl=rohstoff('PBlutM',lambda n: n.mix(0.,hexc('#d8142e'),(1,1,1,1)),1.); [o.data.materials.append(pm) for o in s.pe]; s.bl=[mesh_ob(f'PBlutW{i}',[(math.cos(a)*(1+.25*math.sin(a*3+i)),0,math.sin(a)*(1+.2*math.cos(a*2+i))) for a in np.linspace(0,2*math.pi,19)[:-1]],[tuple(range(18))]) for i in range(16)]; [o.data.materials.append(bl) for o in s.bl]
        for o in s.pe+s.bl: o.visible_shadow=False
        s.klein=[s.riff]+s.ba.teile+s.pu.teile+s.fa.teile+s.ge.teile+s.ha.teile+s.pe+s.bl
    def aus(s):
        for o in [s.o]+s.klein: weg(o,True)
    def setze(s,ort,R,t,cam,wab=0.,riff=True,dreh=0.,F=None,biss=None):
        """ort Mitte, R Halbmesser; wab Wabern 0..1; dreh: Drehung des Riffs um z (Grad), damit die Kamera den Barsch von vorn hat; F: dict Fisch -> (Ort,Richtung Grad,Nicken,Laenge,schlag,auf) in Blasenhalbmessern; biss (Ort,Zeit seit Biss)"""
        s.ze.outputs[0].default_value=t; s.da.outputs[0].default_value=1. if riff else 0.; B=s.B; w=1+wab*(.05*np.sin(B[:,0]*3+t*7)*np.cos(B[:,2]*2.3+t*5)+.035*np.sin(B[:,1]*4-t*8.5)); weg(s.o,False); D=Matrix.Rotation(rad(dreh),4,'Z'); M=T_(*ort)@D@Matrix.Scale(R,4); s.M=M; netz(s.o,B*w[:,None]); s.o.matrix_world=M
        for o in s.klein: weg(o,not riff)
        if not riff: return
        s.riff.matrix_world=M; A=dict(ba=s.ba,pu=s.pu,fa=s.fa,ge=s.ge,ha=s.ha); F=F or {}
        for k,f in A.items():
            if k not in F: f.setze(M,t,an=False); continue
            o,w_,ni,L,sl,au=F[k]; f.setze(M@T_(*o)@Matrix.Rotation(rad(w_),4,'Z')@Matrix.Rotation(rad(ni),4,'Y')@Matrix.Scale(L,4),t,sl,au)
        c=(M.inverted()@Vector(cam)); 
        def zur(o,p,r): d=(c-Vector(p)).normalized(); o.matrix_world=M@T_(*p)@d.to_track_quat('Y','Z').to_matrix().to_4x4()@Matrix.Scale(r,4)
        for i,o in enumerate(s.pe): u=(t*.16+i*.0714)%1; a=i*2.4; zur(o,(.55*math.cos(a)*(1+.1*math.sin(t+i)),.50*math.sin(a),-.55+1.25*u),.006+.007*((i*7)%5)/5)
        for i,o in enumerate(s.bl):
            if not biss or biss[1]-.05*i<=0: weg(o,True); continue
            u=biss[1]-.05*i; weg(o,u>2.4); a=i*2.4; zur(o,V(*biss[0])+V(.10*math.cos(a)*u**.6,.06*math.sin(a)*u**.6,.05*u+.05*math.sin(a*1.7)*u**.6),.020*math.sin(min(1,u*2.5)*1.57)*max(0,1-u/2.4)**.7+.001)
if __name__=='__main__':
    import cv2,time; t0=time.time(); sc=bpy.context.scene
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    setup((432,768),1,'#b8a890',.55); S=Blase(); print('GEBAUT',round(time.time()-t0),flush=True); sun((48,0,38),3.2,'#ffe6b8'); R=[]
    F=dict(ba=((.12,.02,-.10),0,0,.95,.35,1.),pu=((-.34,-.02,-.10),8,10,.20,1.,0),ge=((-.42,.42,.18),-30,0,.22,.6,0),ha=((.10,.60,.36),12,0,.62,.8,0),fa=((-.30,-.30,.25),-20,0,.20,1,0))
    for n,(l,z,f) in enumerate([((-.5,-2.0,1.1),(0,0,1.),35),((-.24,-.40,1.02),(.02,.05,.97),22),((-.30,-.18,1.0),(-.02,.03,.965),24),((-.36,-.05,1.0),(.1,0,.96),18)]):
        S.setze((0,0,1.),.42,1.+n,V(*l),.5,F=F,biss=((-.2,-.1,-.1),1.2) if n==2 else None); k_=kamera(V(*l),V(*z),f); k_.data.clip_start=.008; sc.render.film_transparent=False; sc.render.image_settings.file_format='PNG'; sc.render.filepath=f'/dev/shm/pb{n}.png'; bpy.ops.render.render(write_still=True); (bpy.ops.render.render(write_still=True) if n==0 else 0); R.append(cv2.imread(f'/dev/shm/pb{n}.png')); print('BILD',n,round(time.time()-t0),flush=True)
    cv2.imwrite(sys.argv[1],np.hstack(R)); print('FERTIG',round(time.time()-t0)); os._exit(0)
