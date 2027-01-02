"""Der Seedrache: ein Tier in jedem Alter. alter 0 = Baby (rund, grosse Augen, Kiemen wie Federn), 1 = Riese (lange Schnauze, Hoerner, Zaehne, Faecherkragen).
Kopf in eigener Groesse 1 (Hals im Ursprung, Schnauze nach -y, oben +z), Leib folgt einer Bahn vom Hals zum Schwanz.
setze(K,H,k): K Bahn (Hals->Schwanz, Welt), H Weltmatrix des Kopfes ohne Groesse, k: alter, gross (Kopflaenge m), auf (Maul 0..1), zunge, lid, boese, auge(x,y), weit, faecher 0..1, flosse{l,r:(heben,vor,drehen)}, puls 0..1, glanz"""
from m_welt import *
from scipy.interpolate import PchipInterpolator as PCH
sg=lambda x,a,b: (lambda q:q*q*(3-2*q))(np.clip((x-a)/(b-a),0,1))
rm=lambda X_,N_,U_,p,g=(1,1,1): Matrix(((X_[0]*g[0],N_[0]*g[1],U_[0]*g[2],p[0]),(X_[1]*g[0],N_[1]*g[1],U_[1]*g[2],p[1]),(X_[2]*g[0],N_[2]*g[1],U_[2]*g[2],p[2]),(0,0,0,1)))
_V=[0,.14,.28,.42,.56,.70,.84,1.]
FORM={n:(PCH(_V,b),PCH(_V,a)) for n,b,a in(('w',(.27,.43,.53,.55,.50,.41,.31,.22),(.19,.27,.315,.285,.225,.195,.190,.175)),('zt',(.30,.52,.62,.60,.47,.33,.24,.17),(.20,.285,.315,.255,.185,.160,.165,.150)),('zb',(.20,.26,.29,.28,.25,.21,.17,.12),(.19,.215,.195,.170,.150,.140,.135,.115)),('zm',(.0,.035,.045,.02,-.005,-.01,.0,.01),(.0,.045,.040,.005,-.015,-.010,.012,.035)))}
LANG=(.74,1.)
def fo(n,v,a): f=FORM[n]; return f[0](v)*(1-a)+f[1](v)*a
def zu_(v,ab=.80): return np.sqrt(np.clip(1-(np.clip(v-ab,0,1)/(1-ab))**2,0,1))
def zahn_():
    n=6; V_=[]
    for z,f in((0,1.),(.35,.86),(.7,.52),(.92,.20)):
        for i in range(n): c=2*math.pi*i/n; V_.append((math.cos(c)*.5*f,math.sin(c)*.5*f,z))
    V_.append((0,0,1.)); F=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(3) for i in range(n)]+[(3*n+i,3*n+(i+1)%n,4*n) for i in range(n)]; return np.array(V_),F
class Drache:
    NO,NU,NL,NM=46,60,40,44; LB,LU=132,24
    def __init__(s,name='JD'):
        s.n=name; s.e=leer(name+'Kopf'); s.teile=[]; s.wert=[]; no,nu=s.NO,s.NU; q=np.linspace(0,1,no); s.v=1-(1-q)**1.35; s.v[-1]=1.; s.th=np.linspace(0,2*np.pi,nu,endpoint=False); ring=lambda n,m:[(j*m+i,j*m+(i+1)%m,(j+1)*m+(i+1)%m,(j+1)*m+i) for j in range(n-1) for i in range(m)]
        hm_=s._haut('KopfM',True); s.hm=hm_
        s.ok=mesh_ob(name+'Oberkopf',s.oben(.5).reshape(-1,3),ring(no,nu)); s._an(s.ok,hm_,.0075); s._attr(s.ok,np.tile(-np.sin(s.th),no))
        q=np.linspace(0,1,s.NL); s.vl=1-(1-q)**1.35; s.vl[-1]=1.; s.tl=np.linspace(0,2*np.pi,s.NM,endpoint=False); s.uk=mesh_ob(name+'Kiefer',s.unten(.5).reshape(-1,3),ring(s.NL,s.NM)); s._an(s.uk,hm_,.0075); s._attr(s.uk,np.tile(np.sin(s.tl),s.NL))
        fl=toon(name+'RachenM','#8c1d48','#4c0c34','#22061f',rim=.25,brush=.05,line_id=.72); s.ra=dreh(name+'Rachen',[(.001,-1)]+[(math.cos(b),math.sin(b)) for b in np.linspace(-1.4,1.4,14)]+[(.001,1)],fl,28); s._an(s.ra,None,0)
        s.ba=mesh_ob(name+'Backe',[(0,0,0)]*(2*8*9),[(k*72+j*9+i,k*72+j*9+i+1,k*72+(j+1)*9+i+1,k*72+(j+1)*9+i) for k in range(2) for j in range(7) for i in range(8)]); s._an(s.ba,toon(name+'BackeM','#b0305a','#5e123c','#2a0824',rim=.3,brush=.05,line_id=.72),0)
        zm=toon(name+'ZungeM','#e8688a','#96305e','#42103c',rim=.5,spec=.3,brush=.05,line_id=.73); s.zu=mesh_ob(name+'Zunge',[(0,0,0)]*(18*20),ring(18,20)); s._an(s.zu,zm,.004)
        # Zaehne
        s.zf=zahn_(); s.NZ=(12,11); n=2*sum(s.NZ); m=len(s.zf[0]); s.zn=mesh_ob(name+'Zaehne',np.tile(s.zf[0],(n,1)),[tuple(i+q*m for i in f) for q in range(n) for f in s.zf[1]]); s._an(s.zn,toon(name+'ZahnM','#fff4da','#c2a5b4','#60446f',rim=.3,brush=.04,line_id=.71),.0035)
        s.zu_ob=[s.ok,s.uk,s.ra,s.ba,s.zu,s.zn]
        # Augen und Lider
        s.au={};s.lid={}; am=s._augstoff(); mm,nn=9,26
        for q in(1,-1):
            o=dreh(name+'Auge'+('l' if q>0 else 'r'),[(.001,-1)]+[(math.cos(b),math.sin(b)) for b in np.linspace(-1.45,1.45,18)]+[(.001,1)],am,40); o.data.transform(Matrix.Rotation(rad(90),4,'X')); s._an(o,None,.05); s.au[q]=o; L=[]
            for j in(1,-1):
                V2=[(-math.cos(math.pi*c)*1.08,-math.sin(math.pi*c)*math.cos(b*math.pi/2)*1.08,math.sin(math.pi*c)*math.sin(b*math.pi/2)*1.08) for b in np.linspace(0,1,mm) for c in np.linspace(0,1,nn)]; l=mesh_ob(f'{name}Lid{q}{j}',V2,[(a_*nn+c,a_*nn+c+1,(a_+1)*nn+c+1,(a_+1)*nn+c) for a_ in range(mm-1) for c in range(nn-1)]); l.data.materials.append(s.lm_()); store_rest(l); md=l.modifiers.new('d','SOLIDIFY'); md.thickness=.07; md.offset=1; outline(l,.045); l.parent=s.e; L.append(l); s.teile.append(l)
            s.lid[q]=L
        # Hoerner
        hn=toon(name+'HornM','#e8d8b4','#8f7390','#413058',brush=.15,rim=.35,line_id=.24,base_fn=lambda n: (lambda y: n.mix(n.step(n.math('SINE',n.math('MULTIPLY',y,70.)),.2,.6,0,.35),hexc('#e8d8b4'),hexc('#a5836e')))(n.add('ShaderNodeSeparateXYZ',i={0:n.add('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']}).outputs[1])); s.hn={}
        for q in(1,-1):
            O=[rohr([(q*(.02+.10*u+.05*math.sin(u*3)),.02+.62*u,.02+.30*math.sin(u*1.9)-.05*u) for u in np.linspace(0,1,14)],[.062*(1-u)**.8+.004 for u in np.linspace(0,1,14)],hn,12,'Horn')]; o=join(O,name+'Horn'+('l' if q>0 else 'r')); s._an(o,None,.008); s.hn[q]=o
        # Faecherkragen: je Seite eine Haut mit 7 Strahlen
        s.NR,s.NT=12,61; s.fm=s._faecherstoff(); s.fa={}
        for q in(1,-1):
            o=mesh_ob(name+'Faecher'+('l' if q>0 else 'r'),s.faecher(q,.5,.8).reshape(-1,3),[(j*s.NT+i,j*s.NT+i+1,(j+1)*s.NT+i+1,(j+1)*s.NT+i) for j in range(s.NR-1) for i in range(s.NT-1)]); UV=np.array([(j/(s.NR-1),i/(s.NT-1),0) for j in range(s.NR) for i in range(s.NT)],np.float32); at=o.data.attributes.new('uv','FLOAT_VECTOR','POINT'); at.data.foreach_set('vector',UV.ravel()); o.data.materials.append(s.fm); store_rest(o); md=o.modifiers.new('d','SOLIDIFY'); md.thickness=.012; md.offset=0; outline(o,.008); o.parent=s.e; s.fa[q]=o; s.teile.append(o)
        # Leib, Rueckenkamm, Schwanzflosse, Vorderflossen (Weltorte)
        n,m=s.LB,s.LU; s.ub=np.linspace(0,1,n); c=np.arange(m)*2*np.pi/m; V_=np.stack([np.tile(np.cos(c)*.25,n),np.repeat(s.ub*6.,m),np.tile(np.sin(c)*.25,n)],1); s.le=mesh_ob(name+'Leib',V_,ring(n,m)); s._an(s.le,s._haut('LeibM',False),0,frei=True); s.ol=outline(s.le,.01); s._attr(s.le,np.repeat(s.ub,m),'u'); s._attr(s.le,np.tile(np.sin(c),n),'ob'); s._attr(s.le,np.tile(np.cos(c),n),'se')
        s.ka=mesh_ob(name+'Kamm',[(0,i*6/(n-1),j*.2) for i in range(n) for j in range(3)],[(i*3+j,i*3+j+1,(i+1)*3+j+1,(i+1)*3+j) for i in range(n-1) for j in range(2)]); UV=np.array([(j/2,i/(n-1)*4%1,0) for i in range(n) for j in range(3)],np.float32); at=s.ka.data.attributes.new('uv','FLOAT_VECTOR','POINT'); at.data.foreach_set('vector',UV.ravel()); s._an(s.ka,s.fm,0,frei=True); s.kd=s.ka.modifiers.new('d','SOLIDIFY'); s.kd.offset=0; s.ok2=outline(s.ka,.01)
        nf=(9,13); s.NF=nf; fl_=lambda nm: mesh_ob(nm,[(x*.1,y*.1,0) for y in range(nf[0]) for x in range(nf[1])],[(j*nf[1]+i,j*nf[1]+i+1,(j+1)*nf[1]+i+1,(j+1)*nf[1]+i) for j in range(nf[0]-1) for i in range(nf[1]-1)]); UV=np.array([(j/(nf[0]-1),i/(nf[1]-1),0) for j in range(nf[0]) for i in range(nf[1])],np.float32); s.fl={}
        for k in('S','l','r'):
            o=fl_(name+'Flosse'+k); at=o.data.attributes.new('uv','FLOAT_VECTOR','POINT'); at.data.foreach_set('vector',UV.ravel()); s._an(o,s.fm,0,frei=True); md=o.modifiers.new('d','SOLIDIFY'); md.offset=0; md.thickness=.02; outline(o,.01); s.fl[k]=o
        s.setze(np.array([(0,.1*i,0) for i in range(60)],float),Matrix(),dict(alter=.5,gross=1.))
    def _an(s,o,mat,kont,frei=False):
        if mat: o.data.materials.append(mat)
        store_rest(o) if 'rest' not in o.data.attributes else None
        if kont: outline(o,kont)
        if not frei: o.parent=s.e
        s.teile.append(o); return o
    def _attr(s,o,A,name='inn'): at=o.data.attributes.new(name,'FLOAT','POINT'); at.data.foreach_set('value',np.asarray(A,np.float32))
    # ------------------------------------------------ Stoffe
    def _alt(s,n): v=n.add('ShaderNodeValue'); v.outputs[0].default_value=.5; s.wert.append(('alter',v)); return v.outputs[0]
    def _glut(s,n,c):
        v=n.add('ShaderNodeValue'); v.outputs[0].default_value=0.; s.wert.append(('glut',v)); return n.mix(v.outputs[0],c,hexc('#ffe9b4'))
    def lm_(s):
        if not hasattr(s,'_lm'): s._lm=s._haut('LidM',True,lid=True)
        return s._lm
    def _haut(s,nm,kopf,lid=False):
        """Ruecken tuerkis bis tiefblau, heller Bauch, dunkle Flecken und Reihen heller Leuchtpunkte; Maulinneres am Kopf; Narbe quer ueber die Nase"""
        def fn(n):
            a=s._alt(n); at=n.add('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']; x,y,z=n.add('ShaderNodeSeparateXYZ',i={0:at}).outputs; AT=lambda w: n.add('ShaderNodeAttribute',attribute_name=w).outputs['Fac']; ns=lambda sc,de=2.: n.add('ShaderNodeTexNoise',i={'Vector':at,'Scale':sc,'Detail':de}).outputs[0]
            ru=n.mix(a,hexc('#3cc3c9'),hexc('#14607e')); ru2=n.mix(a,hexc('#58dcd6'),hexc('#23819a')); bauch=n.mix(a,hexc('#fff3d2'),hexc('#ecd3a0')); fleck=n.mix(a,hexc('#2aa3b6'),hexc('#0b3a5a')); punkt=n.mix(a,hexc('#f2fff4'),hexc('#8ff2dc'))
            if lid: return ru
            v=n.add('ShaderNodeTexVoronoi',i={'Vector':at,'Scale':7. if kopf else 3.4,'Randomness':.9}).outputs['Distance']
            if kopf:
                h=n.math('ADD',z,n.math('MULTIPLY',n.math('SUBTRACT',ns(6.),.5),.07)); c=n.mix(n.step(h,.02,.05),ru2,ru); c=n.mix(n.math('MULTIPLY',n.step(v,.20,.25,1,0),n.step(z,.14,.22,0,.85)),c,fleck); c=n.mix(n.step(h,-.035,-.02,1,0),c,bauch)
                # Narbe: schraeger Strich ueber die Nase (x,y)
                l=n.math('ABSOLUTE',n.math('ADD',n.math('ADD',y,.50),n.math('MULTIPLY',x,.55))); l=n.math('ADD',l,n.math('MULTIPLY',n.math('ABSOLUTE',x),.05)); inx=n.math('MULTIPLY',n.step(n.math('ABSOLUTE',x),.15,.175,1,0),n.step(z,.02,.05)); c=n.mix(n.math('MULTIPLY',n.step(l,.026,.030,1,0),inx),c,hexc('#0d2c48')); c=n.mix(n.math('MULTIPLY',n.step(l,.012,.016,1,0),inx),c,hexc('#ffc9c4')); inn=AT('inn'); g=n.math('ADD',inn,0.); c=n.mix(n.step(g,-.03,-.005),c,hexc('#1a0a24')); ti=n.step(n.math('ABSOLUTE',y),.25,.62,1,0); return n.mix(n.step(g,.02,.05),c,n.mix(ti,hexc('#d84a72'),hexc('#7c1c48')))
            u,ob,se=AT('u'),AT('ob'),AT('se'); h=n.math('ADD',ob,n.math('MULTIPLY',n.math('SUBTRACT',ns(1.6),.5),.35)); c=n.mix(n.step(h,.12,.22),ru2,ru); w=n.math('SINE',n.math('ADD',n.math('MULTIPLY',u,64.),n.math('MULTIPLY',ob,1.4))); c=n.mix(n.math('MULTIPLY',n.step(w,.35,.55),n.step(h,-.05,.15,0,.85)),c,fleck); c=n.mix(n.step(h,-.52,-.46,1,0),c,bauch); rib=n.math('SINE',n.math('MULTIPLY',u,190.)); c=n.mix(n.math('MULTIPLY',n.step(rib,.70,.86),n.step(h,-.52,-.46,.55,0)),c,hexc('#b98a72'))
            p=n.math('SUBTRACT',n.math('FRACT',n.math('MULTIPLY',u,20.)),.5); d=n.math('SUBTRACT',ob,-.10); r=n.math('SQRT',n.math('ADD',n.math('MULTIPLY',n.math('MULTIPLY',p,p),1.1),n.math('MULTIPLY',d,n.math('MULTIPLY',d,4.5)))); c=n.mix(n.math('MULTIPLY',n.step(r,.20,.235,1,0),n.step(u,.03,.05)),c,punkt)
            pu=n.add('ShaderNodeValue'); pu.outputs[0].default_value=.3; s.wert.append(('puls',pu)); hz=n.math('ADD',n.math('ABSOLUTE',n.math('SUBTRACT',u,.085)),n.math('MULTIPLY',n.math('ABSOLUTE',n.math('ADD',ob,.62)),.055)); k=n.math('MULTIPLY',n.step(hz,.010,.046,1,0),pu.outputs[0]); return n.mix(k,c,hexc('#ff4a5c'))
        fn0=fn; fn=lambda n: s._glut(n,fn0(n)); return toon(s.n+nm,'#1c7690','#123f66','#0a1e3c',rim=.75,brush=.05,brush_scale=5,t1=.24,line_id=.70,base_fn=fn)
    def _faecherstoff(s):
        """Flossenhaut: am Ansatz dunkelrot, aussen orange bis rosa, Strahlen dunkel, heller Saum"""
        def fn(n):
            a=s._alt(n); at=n.add('ShaderNodeAttribute',attribute_name='uv').outputs['Vector']; u,v,_=n.add('ShaderNodeSeparateXYZ',i={0:at}).outputs; c=n.mix(n.step(u,.05,.75),n.mix(a,hexc('#ff8fa6'),hexc('#a82446')),n.mix(a,hexc('#ffc2b0'),hexc('#ff7a3c'))); rp=n.math('COSINE',n.math('MULTIPLY',v,37.70)); c=n.mix(n.step(rp,.86,.93,0,.9),c,n.mix(a,hexc('#e0527e'),hexc('#5a1238'))); return n.mix(n.step(u,.90,.93,0,.85),c,hexc('#fff0c4'))
        fn0=fn; fn=lambda n: s._glut(n,fn0(n)); return toon(s.n+'FaecherM','#f79a7c','#a84a62','#54203f',rim=.45,brush=.04,t1=.20,line_id=.74,base_fn=fn)
    def _augstoff(s):
        m=mat_new(s.n+'AugeM'); n=NT(m.node_tree); o=n.add('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']; x,y,z=n.add('ShaderNodeSeparateXYZ',i={0:o}).outputs; val=lambda nm,d: (lambda v:(setattr(v,'name',nm),setattr(v.outputs[0],'default_value',d),v.outputs[0])[2])(n.add('ShaderNodeValue')); pu,sl,al=val('PUP',.42),val('SCHLITZ',1.),val('ALT',.5); R=lambda a,b: n.math('SQRT',n.math('ADD',n.math('MULTIPLY',a,a),n.math('MULTIPLY',b,b))); r=R(x,z); rp=R(n.math('MULTIPLY',x,sl),z)
        c=n.mix(n.step(r,.25,.95),n.mix(al,hexc('#ffe27a'),hexc('#fff29a')),n.mix(al,hexc('#ff9a3a'),hexc('#ffb02a'))); c=n.mix(n.step(r,.84,.89),c,n.mix(al,hexc('#a04a1e'),hexc('#c43a1a'))); d=n.math('SUBTRACT',rp,pu); c=n.mix(n.step(d,.0,.10,1,0),c,hexc('#e06a1e')); c=n.mix(n.math('LESS_THAN',d,0.),c,hexc('#140a22'))
        pk=lambda a,b,q: n.math('LESS_THAN',R(n.math('SUBTRACT',x,a),n.math('SUBTRACT',z,b)),q); c=n.mix(pk(-.22,.28,.17),c,(1,1,1,1)); c=n.mix(pk(.24,-.24,.085),c,(1,1,1,1)); e=n.add('ShaderNodeEmission',i={'Color':c,'Strength':1.10}); n.add('ShaderNodeOutputMaterial',i={0:e.outputs[0]}); a=n.add('ShaderNodeOutputAOV'); a.aov_name='ID'; a.inputs[1].default_value=.16; s.am=m; return m
    # ------------------------------------------------ Formen (Kopfmass 1)
    def oben(s,a,v=None,th_=None):
        v=s.v if v is None else np.atleast_1d(v); t=s.th if th_ is None else np.atleast_1d(th_); L=LANG[0]*(1-a)+LANG[1]*a; c=zu_(v); w=fo('w',v,a)*c; zt=fo('zt',v,a)*c**.8; zm=fo('zm',v,a); C,S=np.cos(t),np.sin(t); e=.80*(1-a)+.72*a; X_=np.sign(C)*np.abs(C)**(.9*(1-a)+.8*a)*w[:,None]; hoch=np.where(S>=0,np.abs(S)**e*zt[:,None],np.abs(S)**.8*zt[:,None]*.42*np.clip(1-.25*a,0,1)); nas=a*.040*np.exp(-((v-.90)/.05)**2)[:,None]*np.exp(-((np.abs(t-np.pi/2)-.55)/.28)**2)*(S>0); br=a*.045*np.exp(-((v-.40)/.10)**2)[:,None]*np.exp(-((np.abs(t-np.pi/2)-.62)/.25)**2)*(S>0); Z_=zm[:,None]+hoch+nas+br; return np.stack([X_*(1+.35*br),np.repeat(-v[:,None]*L,len(t),1),Z_],-1)
    def unten(s,a,v=None,th_=None):
        v=s.vl if v is None else np.atleast_1d(v); t=s.tl if th_ is None else np.atleast_1d(th_); L=(LANG[0]*(1-a)+LANG[1]*a)*.965; c=zu_(v); w=fo('w',v,a)*c*.955; zb=fo('zb',v,a)*c**.8; zm=fo('zm',v,a); C,S=np.cos(t),np.sin(t); X_=np.sign(C)*np.abs(C)**.85*w[:,None]; Z_=zm[:,None]-.004+np.where(S<0,-np.abs(S)**.75*zb[:,None],-np.abs(S)**.8*zb[:,None]*.45); return np.stack([X_,np.repeat(-v[:,None]*L,len(t),1),Z_],-1)
    def faecher(s,q,a,auf,t=0.):
        """Strahlen am Hinterkopf, von oben nach unten; zu: nach hinten angelegt, auf: seitlich und nach vorn gespannt"""
        r=np.linspace(0,1,s.NR)[:,None]; v=np.linspace(0,1,s.NT)[None,:]; ph=rad(78)-rad(150*(1-a)+158*a)*v       # Winkel am Kopfrand: oben -> unten
        w0,z0=(.28,.34) if a<.01 else (.28*(1-a)+.20*a,.34*(1-a)+.20*a); bx,bz=np.cos(ph)*w0,np.sin(ph)*z0+.10*(1-a)+.05*a; by=np.full_like(ph,-.10*(1-a)-.03*a); R_=(.46*(1-a)+1.02*a)*(1-.28*(v-.35)**2*2); z_=np.abs(np.cos(v*math.pi*6)); R_=R_*(1-(.62*(1-a)+.20*a)*(1-z_)**1.1)      # Zacken zwischen den Strahlen
        o=rad(18+62*auf+14*max(0,auf-1)*5); dx,dz=np.cos(ph)*np.sin(o),np.sin(ph)*np.sin(o); dy=np.full_like(ph,np.cos(o)); sp=.06*np.sin(v*math.pi*12)*r*(1-.5*auf); bi=-.18*auf*r**2+.05*np.sin(t*2.2+v*5)*r**2; return np.stack([q*(bx+dx*R_*r),by+(dy+bi)*R_*r+sp*.4,bz+dz*R_*r+.03*r*np.sin(t*1.7+v*4)],-1)
    def rahmen(s,K,H,L,laenge):
        """Bahn nach Laenge abtasten, Rahmen ohne Verdrehung, oben weich nach Welt-oben"""
        K=np.asarray(K,float); d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(K,axis=0),axis=1))]; d+=np.arange(len(d))*1e-9
        if d[-1]<laenge: K=np.vstack([K,K[-1]+(K[-1]-K[-2])/max(1e-6,d[-1]-d[-2])*(laenge-d[-1]+.01)]); d=np.r_[d,laenge+.01]
        z=s.ub*laenge; P=np.stack([np.interp(z,d,K[:,i]) for i in range(3)],1)
        for _ in range(3): P[1:-1]=.25*P[:-2]+.5*P[1:-1]+.25*P[2:]
        T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]+1e-9; U=np.empty_like(P); u=np.array(H.to_3x3()@Vector((0,0,1))); ze=np.array((0,0,1.))
        for j in range(len(P)):
            u=u-T[j]*(u@T[j]); w=ze-T[j]*T[j][2]; g=np.linalg.norm(w)
            if g>.25 and u@w>-.5: u=u/np.linalg.norm(u)*.90+w/g*.10*min(1,(g-.25)*2)
            u=u-T[j]*(u@T[j]); u/=np.linalg.norm(u)+1e-9; U[j]=u
        return P,T,U,np.cross(U,T)
    def setze(s,K,H,k,t=0.):
        a=max(0.,min(1.,k.get('alter',1.))); L=k.get('gross',1.); auf=k.get('auf',0.); s.H=H; s.k=k; s.L=L; M=H@Matrix.Scale(L,4); s.e.matrix_world=M; s.M=M
        for n_,v in s.wert: v.outputs[0].default_value={'alter':a,'puls':k.get('puls',.3),'glut':k.get('glut',0.)}[n_]
        netz(s.ok,s.oben(a).reshape(-1,3)); win=rad((34*(1-a)+46*a)*auf); g_=V(0,-.05,-.01); D=T_(*g_)@Matrix.Rotation(win,4,'X')@T_(*-g_); s.D=D; U_=s.unten(a); netz(s.uk,U_.reshape(-1,3)); s.uk.matrix_local=D; ok=Matrix.Rotation(rad(-(8*(1-a)+13*a)*auf),4,'X'); s.Ok=ok; s.ok.matrix_local=ok
        w0=float(fo('w',.14,a)); s.ra.matrix_local=T_(0,-.055,-.02-.10*auf)@Matrix.Diagonal((w0*.80,.10+.04*auf,.10+.22*auf,1))
        # Mundwinkelhaut
        B_=[]
        for q in(1,-1):
            vv=np.linspace(.03,.30,8); O_=s.oben(a,vv,np.array([0. if q>0 else np.pi]))[:,0]; N_=s.unten(a,vv,np.array([0. if q>0 else np.pi]))[:,0]
            for j in range(8):
                o=ok@Vector(O_[j]); n=D@Vector(N_[j]); tie=1-j/7
                for i in range(9): z=i/8; p=o.lerp(n,z); b=math.sin(math.pi*z); p.x*=1-.16*b*(1-tie*.5); p.y+=.55*b*(o-n).length*(1-tie)*.62; B_.append(tuple(p))
        netz(s.ba,B_)
        # Zunge
        zu=k.get('zunge',0.); zl=.62*(1-a)*.95+.78*a+.30*zu; R_=[]; n=18; uu=1-(1-np.linspace(0,1,n))**1.9; f_=np.interp(uu,(0,.3,.7),(.75,1,.92))*zu_(uu,.62); f_[-1]=.02; bw=.30*(1-a)+.155*a; c=np.arange(20)*2*np.pi/20
        for j in range(n): u=uu[j]; zz=-.055-.03*a-.02*(1-a)+.05*math.sin(u*2.6)*(.4+auf)*.6+.02*math.sin(t*9+u*5)*auf*u-.28*zu*max(0,u-.62)**1.3; R_.append(np.stack([np.cos(c)*bw*f_[j],np.full(20,-.10-zl*u),zz+np.sin(c)*.034*(.25+.75*f_[j])-.020*np.exp(-(np.cos(c)*4)**2)*(np.sin(c)>0)*f_[j]],1))
        netz(s.zu,np.concatenate(R_)); s.zu.matrix_local=D
        # Zaehne
        Zn=[]; F=s.zf[0]
        for reihe,n in enumerate(s.NZ):
            oben=reihe==0; fn=s.oben if oben else s.unten; vs=1-(1-np.linspace(.30,.985,n))**1.0; Mx=ok if oben else D
            for q in(1,-1):
                E_=fn(a,vs,np.array([0. if q>0 else np.pi]))[:,0]
                for i in range(n):
                    p=E_[i]; gr=(1.5 if (n-i) in((3,7) if oben else (2,6)) else .78 if i%2 else 1.); u=i/(n-1); lg=(.030*(1-a)*(.0 if (n-i)>4 else 1)+a*(.115 if oben else .098))*gr*(.62+.38*math.sin(math.pi*min(1,u*1.15+.1))); br=(.030*(1-a)+.052*a)*(.8+.25*gr)*(1 if lg>.004 else 0); p=np.array((p[0]*.95,p[1]*.985,p[2])); hz=-1 if oben else 1; kr=.16*a; V_=F*np.array((br,br,1.)); z=V_[:,2].copy(); V_[:,2]=hz*(z*lg-.018); V_[:,1]+=kr*z*z*lg*(1 if oben else .7); V_[:,0]+=-q*.10*z*lg; Q=V_+p; Zn.append((np.array(Mx.to_3x3())@Q.T).T+np.array(Mx.translation) if lg>.004 else np.zeros_like(Q)+np.array(Mx@Vector((0,-.2,-.03))))
        netz(s.zn,np.concatenate(Zn))
        # Augen
        ax,ay=k.get('auge',(0,0)); li=k.get('lid',0.); bo=k.get('boese',0.); gr=(.178*(1-a)+.066*a)*(1+.10*k.get('staun',0.)); N=s.am.node_tree.nodes; N['PUP'].outputs[0].default_value=(.34+.34*k.get('weit',.5))*(1-a)+(.46+.34*k.get('weit',.5))*a; N['SCHLITZ'].outputs[0].default_value=1+a*(2.6-2.2*k.get('weit',.5)); N['ALT'].outputs[0].default_value=a
        for q in(1,-1):
            ve,te=.47*(1-a)+.44*a,rad(44*(1-a)+47*a); te=te if q>0 else math.pi-te; f=lambda dv,dt: Vector(s.oben(a,np.array([ve+dv]),np.array([te+dt]))[0,0]); p=f(0,0); up=(f(0,.06*q)-f(0,-.06*q)); fw=(f(.03,0)-f(-.03,0)); nn=up.cross(fw)*(-q); nn.normalize(); nn=nn if nn.x*q>0 else -nn; nn=(nn+V(0,-1,0)*(.62*(1-a)+.50*a)+V(0,0,-.10*a)).normalized(); up=(V(0,.0,1)-nn*nn.z).normalized(); tt=up.cross(-nn).normalized(); tt=(-nn).cross(up); tt.normalize(); E=ok@rm(tt,-nn,up,p-nn*gr*(.42*(1-a)+.38*a)); g=Matrix.Diagonal((gr,gr,gr*1.06,1)); s.au[q].matrix_local=E@Matrix.Rotation(rad(34*ax),4,'Z')@Matrix.Rotation(rad(28*ay),4,'X')@g; nei=Matrix.Rotation(rad(-q*(6*a+22*bo-14*k.get('traurig',0))),4,'Y'); lo=86-122*min(1,li+.42*bo+.10*a); lu=-88+46*min(1,li*1.05+.25*bo+.1*a); s.lid[q][0].matrix_local=E@nei@Matrix.Rotation(rad(-lo),4,'X')@g; s.lid[q][1].matrix_local=E@Matrix.Rotation(rad(-lu),4,'X')@g@Matrix.Diagonal((.97,.97,-.97,1))
            b=s.oben(a,np.array([.17]),np.array([rad(58) if q>0 else math.pi-rad(58)]))[0,0]; hs=.10+.95*a**1.3; s.hn[q].matrix_local=ok@T_(*(b*np.array((.95,1,.93))))@Matrix.Rotation(rad(10*(1-a)),4,'X')@Matrix.Scale(hs,4)@Matrix.Diagonal((1+.8*(1-a),1-.35*(1-a),1+.5*(1-a),1))
            netz(s.fa[q],s.faecher(q,a,k.get('faecher',0.),t+q).reshape(-1,3))
        # Leib
        lg=L*(2.7*(1-a)+9.5*a)*k.get('lang',1.); P,T,U,S_=s.rahmen(K,H,L,lg); s.P,s.T,s.U,s.S_=P,T,U,S_; u=s.ub; r=(np.interp(u,(0,.06,.22,.45,.70,.88,1),(.25,.285,.335,.285,.17,.085,.02))*(1-a)+np.interp(u,(0,.03,.10,.28,.55,.80,.94,1),(.185,.20,.245,.28,.215,.115,.045,.012))*a)*L; r=r*(1+.018*math.sin(k.get('atem',t*2.2))*np.exp(-((u-.16)/.12)**2)); s.r=r; c=np.arange(s.LU)*2*np.pi/s.LU; X_=np.cos(c)[None,:,None]*S_[:,None,:]*r[:,None,None]; Y_=np.sin(c)[None,:,None]*U[:,None,:]*(r*1.06)[:,None,None]; netz(s.le,(P[:,None,:]+X_+Y_).reshape(-1,3)); s.ol.thickness=s.ok2.thickness=-abs(s.ol.thickness)*0+(.0075*L if s.ol.thickness>=0 else -.0075*L); s.kd.thickness=.012*L
        hk=(np.interp(u,(0,.02,.08,.3,.6,.9,1),(0,.05,.12,.13,.10,.05,0))*(1-a)+np.interp(u,(0,.015,.08,.3,.6,.9,1),(0,.10,.24,.26,.17,.07,0))*a)*L; zk=1-(.30+.25*a)*np.abs(np.cos(u*np.pi*(9+13*a))); he=hk*zk; we=.05*L*np.sin(u*26-t*3)[:,None]*S_; B0=P+U*(r*.96)[:,None]; netz(s.ka,np.stack([B0,B0+U*(he*.55)[:,None]+T*(he*.20)[:,None]+we*.3,B0+U*he[:,None]+T*(he*.55)[:,None]+we*(he/(.2*L))[:,None]],1).reshape(-1,3))
        # Flossen: Blatt mit Strahlen, Laenge nach vorn x, Breite y
        def blatt(o,p,ri,br,no,lg_,bb,ga=0.,bie=0.):
            n,m=s.NF; V_=[]
            for j in range(n):
                q=j/(n-1); w=bb*(math.sin(math.pi*min(1,q*.86+.10))**.8)
                for i in range(m): z=i/(m-1)*2-1; l=lg_*q*(1-ga*(1-abs(z))*q-.10*z*z); V_.append(p+ri*l+br*(w*z*(1+.5*ga*q))+no*(bie*q*q*lg_+.02*lg_*math.sin(t*3+z*3+q*4)*q))
            netz(o,V_)
        i=s.LB-3; fw=.55*(1-a)+.95*a; sch=.25*math.sin(t*3.1); blatt(s.fl['S'],P[i],T[i],U[i],S_[i],fw*L*.75,fw*L*.42,.45,sch)
        for q,n_ in((1,'l'),(-1,'r')):
            he,vo,dr=k.get('flosse',{}).get(n_,(0,0,0)); i=int((.13*(1-a)+.09*a)*s.LB); sv=Vector(S_[i])*(q if Vector(S_[i]).dot(H.to_3x3()@V(1,0,0))>0 else -q); ob,ti=Vector(U[i]),Vector(T[i]); ri=(sv*1.-ob*.55+ti*.75); ri=(Matrix.Rotation(rad(he)*(1 if True else 1),3,ti)@sv*.0+ri).normalized(); h_=rad(he); ri=(sv*math.cos(h_)*.8+ob*(math.sin(h_)-.35)+ti*(.65-vo)).normalized(); br=(ti-ri*ti.dot(ri)).normalized(); br=(br*math.cos(rad(dr))+ri.cross(br)*math.sin(rad(dr))).normalized(); no=ri.cross(br); fl=.42*(1-a)+.70*a; blatt(s.fl[n_],np.array(Vector(P[i])+sv*r[i]*.80-ob*r[i]*.45),np.array(ri),np.array(br),np.array(no),fl*L,fl*L*.36,.10,-.10)
        return s
    def spitze(s): return Vector(s.P[-1])
    def maul(s): a=s.k.get('alter',1); return s.M@V(0,-.55*(LANG[0]*(1-a)+LANG[1]*a),-.10)
    def nase(s): a=s.k.get('alter',1); return s.M@V(0,-(LANG[0]*(1-a)+LANG[1]*a),.08)
    def augen(s): return s.M@V(0,-.40,.25)
if __name__=='__main__':
    import cv2,time; t0=time.time(); sc=bpy.context.scene
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    setup((480,560),1,'#6a5a86',.55); W=Drache(); sun((52,0,34),3.0,'#ffd9a8'); k_=sun((-60,0,-22),2.2,'#8fb0ff',name='Kante'); k_.data.use_shadow=False; R=[]; welle=lambda n,h,w: np.array([(w*math.sin(i*.22)*min(1,i/8),i*.1*n,h*min(1,i/25)-.0*i) for i in range(120)],float)
    F=[(dict(alter=0,faecher=.7,weit=.8,auf=.15),60,1.5,0),(dict(alter=0,faecher=.5,weit=.9,auf=.7,zunge=.6,lid=.1),0,1.,0),(dict(alter=.3,faecher=.6,weit=.6,auf=.3),65,2.,0),(dict(alter=1,auf=1.,boese=.8,faecher=1.,weit=.1),40,2.6,0),(dict(alter=1,auf=.1,boese=.5,faecher=.1,weit=.2),75,3.6,0),(dict(alter=.55,auf=.0,boese=0,faecher=1.,weit=.9,lid=.1),20,1.9,0),(dict(alter=1,auf=1.,boese=1.,faecher=.9,weit=.1,glut=.8),0,1.3,0),(dict(alter=1,auf=.5,boese=.3,faecher=.3,weit=.4),90,3.,0)]
    for i,(k,yw,ab,_) in enumerate(F):
        Rz=Matrix.Rotation(rad(yw),4,'Z'); K=welle(1.,-.25,.5)@np.array(Rz.to_3x3()).T; W.setze(K,Rz,dict(k,gross=1.,flosse=dict(l=(20*(i%3),0,0),r=(10,0,0))),1.+i); kamera(V(.25,-3.1*ab,.55+.6*ab),V(.25*ab*(yw>0),.1*ab,-.1),50); sc.render.image_settings.file_format='PNG'; sc.render.filepath=f'/dev/shm/w{i}.png'; bpy.ops.render.render(write_still=True); (bpy.ops.render.render(write_still=True) if i==0 else 0); R.append(cv2.imread(f'/dev/shm/w{i}.png')); print('BILD',i,round(time.time()-t0),flush=True)
    cv2.imwrite(sys.argv[1],np.vstack([np.hstack(R[:4]),np.hstack(R[4:])])); print('FERTIG',time.time()-t0); os._exit(0)
