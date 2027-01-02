"""Das Luegenwesen: runder Koerper wie ein Tropfen, Muscheln als Ohren, Leuchtlampe an der Stirn, riesiges Maul mit Zaehnen. Alles in eigener Groesse 1 (Scheitel bei .84), Blick nach -y.
Regler (dict k): brei (Quetschen, + = flach und breit), neig, dreh, nick (Kopf), auf (Maul 0..1), breit, laecheln, pust (kleiner runder Mund), auge (x,y), weit (Pupille), lid (0..1 zu), boese, ohr (0 offen..1 zu), arm {l:(x,y,z),r:..}, glut (Lampe 0..1), farbe (0 rot, 1 gold), bauch (Backen), wob, atem"""
from m_welt import *
PR=np.array([(0.,.0),(.215,.004),(.285,.035),(.335,.10),(.362,.19),(.368,.28),(.356,.37),(.330,.46),(.296,.545),(.255,.625),(.205,.695),(.148,.752),(.085,.795),(.030,.815),(0.,.818)])
def _profil(n):
    d=np.r_[0,np.cumsum(np.hypot(*np.diff(PR,axis=0).T))]; u=np.linspace(0,d[-1],n); from scipy.interpolate import PchipInterpolator as P; return P(d,PR[:,0])(u),P(d,PR[:,1])(u)
sg=lambda x,a,b: (lambda q:q*q*(3-2*q))(np.clip((x-a)/(b-a),0,1))
NU,NV=224,140; Z0M=.365      # Hoehe des Mauls
class Wesen:
    def __init__(s,name='LW'):
        s.n=name; e=leer(name+'Wurzel'); s.e=e; r,z=_profil(NV); s.r,s.z=r,z; a=np.linspace(-np.pi,np.pi,NU,endpoint=False); s.a=a-.42*np.sin(a)*1.   # vorn dichter
        A,RR=np.meshgrid(s.a,r); _,ZZ=np.meshgrid(s.a,z); s.A,s.RR,s.ZZ=A,RR,ZZ
        F=[(j*NU+i,j*NU+(i+1)%NU,(j+1)*NU+(i+1)%NU,(j+1)*NU+i) for j in range(NV-1) for i in range(NU)]; k=dict(); P=s.form(k); s.o=mesh_ob(name+'Koerper',P.reshape(-1,3),F); s.o.data.materials.append(s._haut()); store_rest(s.o)
        for n_ in('mx','mz'): s.o.data.attributes.new(n_,'FLOAT','POINT')
        outline(s.o,.0060); s.teile=[s.o]
        s.zahn=toon(name+'ZahnM','#fff6dc','#c9a9b4','#6b4a78',rim=.3,brush=.04,line_id=.71); s.NZ=(13,11); B=[]; self_box=np.array([(x,y,z_) for z_ in(0,1) for y in(-.5,.5) for x in(-.5,.5)],float); s.zb=s._zahnform(); nz=sum(s.NZ); V_=np.tile(s.zb[0],(nz,1)); m=len(s.zb[0]); s.z_o=mesh_ob(name+'Zaehne',V_,[tuple(i+q*m for i in f) for q in range(nz) for f in s.zb[1]]); s.z_o.data.materials.append(s.zahn); store_rest(s.z_o); outline(s.z_o,.0030); s.teile.append(s.z_o)
        zm=toon(name+'ZungeM','#e0567e','#8c2858','#3c1038',rim=.5,spec=.3,brush=.05,line_id=.72); s.zu=dreh(name+'Zunge',[(.001,-.5),(.5,-.42),(.86,-.2),(1.,.1),(.8,.38),(.4,.49),(.001,.5)],zm,24); store_rest(s.zu); s.teile.append(s.zu)
        s.au={}; s.lid={}; 
        for q in(1,-1):
            o=dreh(name+'Auge'+('l' if q>0 else 'r'),[(.001,-1)]+[(math.cos(b),math.sin(b)) for b in np.linspace(-1.45,1.45,18)]+[(.001,1)],s._augstoff() if q>0 else s.am,40); o.data.transform(Matrix.Rotation(rad(90),4,'X')); store_rest(o); outline(o,.05); o.parent=e; s.au[q]=o; s.teile.append(o)
            L=[]
            for j in(1,-1):      # Lider: Kugelschalen
                V_=[];nn,mm=26,9
                for b in np.linspace(0,1,mm):
                    for c in np.linspace(0,1,nn): th=math.pi*c; ph=b*math.pi/2; V_.append((-math.cos(th)*1.,-math.sin(th)*math.cos(ph)*1.,j*math.sin(th)*math.sin(ph)*1.))
                V2=[(-math.cos(math.pi*c),-math.sin(math.pi*c)*math.cos(b*math.pi/2),math.sin(math.pi*c)*math.sin(b*math.pi/2)) for b in np.linspace(0,1,mm) for c in np.linspace(0,1,nn)]; l=mesh_ob(f'{name}Lid{q}{j}',[(x*1.09,y*1.09,z_*1.09*1) for x,y,z_ in V2],[(a_*nn+c,a_*nn+c+1,(a_+1)*nn+c+1,(a_+1)*nn+c) for a_ in range(mm-1) for c in range(nn-1)]); l.data.materials.append(s.hm); store_rest(l); md=l.modifiers.new('d','SOLIDIFY'); md.thickness=.06; md.offset=1; outline(l,.045); l.parent=e; L.append(l); s.teile.append(l)
            s.lid[q]=L
        s.ohr={}
        for q in(1,-1): o=s._ohr(name+'Ohr'+('l' if q>0 else 'r'),q); o.parent=e; s.ohr[q]=o; s.teile.append(o)
        # Arme, Fuesse
        s.arm={}; s.NA=(20,14); F=[(j*14+i,j*14+(i+1)%14,(j+1)*14+(i+1)%14,(j+1)*14+i) for j in range(19) for i in range(14)]
        for q in(1,-1):
            o=mesh_ob(name+'Arm'+('l' if q>0 else 'r'),[(.05*math.cos(2*math.pi*i/14)+q*.3,.05*math.sin(2*math.pi*i/14),.02*j) for j in range(20) for i in range(14)],F); o.data.materials.append(s.hm); store_rest(o); outline(o,.0050); h=s._hand(name+'Hand'+('l' if q>0 else 'r'),q); h.parent=e; o.parent=e; s.arm[q]=(o,h); s.teile+=[o,h]
        s.fuss={}
        for q in(1,-1):
            O=[dreh('F',[(.001,0)]+[(math.cos(b)*.085,.050+math.sin(b)*.050) for b in np.linspace(-1.3,1.45,10)]+[(.001,.1)],s.hm,20)]+[dreh('Z',[(.001,-.04)]+[(math.cos(b)*.034,.030+math.sin(b)*.032) for b in np.linspace(-1.3,1.4,8)]+[(.001,.062)],s.hm,14) for _ in range(3)]; O[0].data.transform(Matrix.Diagonal((.9,1.25,.75,1))); [o.data.transform(T_((i-1)*.052,-.098+.012*abs(i-1),.006)) for i,o in enumerate(O[1:])]; o=join(O,name+'Fuss'+('l' if q>0 else 'r')); store_rest(o); outline(o,.0050); o.parent=e; s.fuss[q]=o; s.teile.append(o)
        # Schwanz
        s.sw=mesh_ob(name+'Schwanz',[(.05*math.cos(2*math.pi*i/14),.3+.02*j,.05*math.sin(2*math.pi*i/14)+.1) for j in range(20) for i in range(14)],F); s.sw.data.materials.append(s.hm); store_rest(s.sw); outline(s.sw,.0050); s.sw.parent=e; s.teile.append(s.sw)
        # Stirnlampe: Stiel und Tropfen
        s.st=mesh_ob(name+'Stiel',[(.01*math.cos(2*math.pi*i/14),.01*math.sin(2*math.pi*i/14),.8+.02*j) for j in range(20) for i in range(14)],F); s.st.data.materials.append(s.hm); store_rest(s.st); outline(s.st,.0035); s.st.parent=e
        s.la=dreh(name+'Lampe',[(.001,-.062),(.022,-.056),(.040,-.036),(.046,-.010),(.040,.016),(.026,.036),(.012,.050),(.001,.056)],s._lampe(),24); store_rest(s.la); outline(s.la,.0035); s.la.parent=e; s.teile+=[s.st,s.la]; s.la.visible_shadow=False
        l=bpy.data.objects.new(name+'Licht',bpy.data.lights.new(name+'Licht','POINT')); bpy.context.scene.collection.objects.link(l); l.data.energy=0; l.data.shadow_soft_size=.1; l.data.use_shadow=False; s.li=l
        for o in(s.o,s.z_o,s.zu): o.parent=e
        s.setze({})
    # ------------------------------------------------ Stoffe
    def _haut(s):
        def fn(n):
            at=n.add('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']; x,y,z=n.add('ShaderNodeSeparateXYZ',i={0:at}).outputs
            c=n.mix(n.step(z,.10,.75),hexc('#5a3f96'),hexc('#3b2a78'))
            # heller Bauch
            d=n.add('ShaderNodeVectorMath',operation='DISTANCE',i={0:n.add('ShaderNodeVectorMath',operation='MULTIPLY',i={0:at,1:(1.15,.55,1.)}).outputs[0],1:(0,-.20,.13)}).outputs['Value']; nz=n.add('ShaderNodeTexNoise',i={'Vector':at,'Scale':7.,'Detail':2.}).outputs[0]; c=n.mix(n.step(n.math('ADD',d,n.math('MULTIPLY',n.math('SUBTRACT',nz,.5),.06)),.205,.215,.85,0),c,hexc('#a48be0'))
            # Punkte wie beim Walhai
            v=n.add('ShaderNodeTexVoronoi',i={'Vector':at,'Scale':13.,'Randomness':.75}); vd=v.outputs['Distance']; big=n.step(n.math('ADD',n.math('MULTIPLY',y,1.),n.math('MULTIPLY',z,.5)),.17,.30); return n.mix(n.math('MULTIPLY',n.step(vd,.20,.235,1,0),n.step(n.math('ADD',y,n.math('MULTIPLY',z,.35)),.02,.12,0,.9)),c,hexc('#bfe8ff'))
        s.hm=toon(s.n+'HautM','#4a3488','#2b1c5c','#170d36',rim=.85,brush=.05,brush_scale=5,t1=.26,line_id=.70,base_fn=fn); m=toon(s.n+'KoerperM','#4a3488','#2b1c5c','#170d36',rim=.85,brush=.05,brush_scale=5,t1=.26,line_id=.70,base_fn=fn)
        # Maul: glatte Felder mx (quer) und mz (hoch), Kante wird im Stoff berechnet
        n=NT(m.node_tree); mx=n.add('ShaderNodeAttribute',attribute_name='mx').outputs['Fac']; mz=n.add('ShaderNodeAttribute',attribute_name='mz').outputs['Fac']; e=[q for q in n.n if q.type=='EMISSION'][0]; c=e.inputs[0].links[0].from_socket
        # mz: Abstand zur Lippe (0 Lippe, + innen)
        inn=n.step(mz,-.004,.004); lip=n.math('MULTIPLY',n.step(mz,-.0135,-.0095),1.); ti=n.step(mz,.015,.06); roh=n.mix(ti,hexc('#a3245a'),hexc('#3a0a2c')); k=n.mix(lip,c,hexc('#1a0a2a')); k=n.mix(inn,k,roh); n.l.new(k,e.inputs[0]); return m
    def _augstoff(s):
        m=mat_new(s.n+'AugeM'); n=NT(m.node_tree); o=n.add('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']; x,y,z=n.add('ShaderNodeSeparateXYZ',i={0:o}).outputs; r=n.math('SQRT',n.math('ADD',n.math('MULTIPLY',x,x),n.math('MULTIPLY',z,z))); hinten=n.step(y,-.05,.0); p=n.add('ShaderNodeValue'); p.name='PUP'; p.outputs[0].default_value=.42; pu=p.outputs[0]
        c=n.mix(n.step(r,.30,.95),hexc('#fff6b0'),hexc('#ffb43a')); c=n.mix(n.step(r,.86,.90),c,hexc('#d2561e')); c=n.mix(n.math('GREATER_THAN',n.math('SUBTRACT',pu,r),0.),c,hexc('#12081e')); rg=n.math('SUBTRACT',n.math('MULTIPLY',pu,1.18),r); c=n.mix(n.math('MULTIPLY',n.math('GREATER_THAN',rg,0.),n.math('LESS_THAN',n.math('SUBTRACT',pu,r),0.)),c,hexc('#ff7a2a'))
        def punkt(a,b,q):
            dx=n.math('SUBTRACT',x,a); dz=n.math('SUBTRACT',z,b); return n.math('LESS_THAN',n.math('SQRT',n.math('ADD',n.math('MULTIPLY',dx,dx),n.math('MULTIPLY',dz,dz))),q)
        c=n.mix(punkt(-.20,.26,.155),c,(1,1,1,1)); c=n.mix(punkt(.20,-.22,.075),c,(1,1,1,1)); e=n.add('ShaderNodeEmission',i={'Color':c,'Strength':1.12}); n.add('ShaderNodeOutputMaterial',i={0:e.outputs[0]}); a=n.add('ShaderNodeOutputAOV'); a.aov_name='ID'; a.inputs[1].default_value=.16; s.am=m; return m
    def _lampe(s):
        m=mat_new(s.n+'LampeM'); n=NT(m.node_tree); lw=n.add('ShaderNodeLayerWeight',i={'Blend':.4}).outputs['Facing']; f=n.add('ShaderNodeRGB'); f.name='LF'; g=n.add('ShaderNodeValue'); g.name='LG'; ke=n.add('ShaderNodeValue'); ke.name='LK'; c=n.mix(n.math('MULTIPLY',n.step(lw,.08,.34,1,0),ke.outputs[0]),f.outputs[0],(1,.93,.80,1)); c=n.mix(n.step(lw,.62,.78,0,.55),c,n.mix(.5,f.outputs[0],(0,0,0,1))); e=n.add('ShaderNodeEmission',i={'Color':c,'Strength':g.outputs[0]}); n.add('ShaderNodeOutputMaterial',i={0:e.outputs[0]}); a=n.add('ShaderNodeOutputAOV'); a.aov_name='ID'; a.inputs[1].default_value=.17; s.lm=m; return m
    def _ohr(s,name,q):
        """Jakobsmuschel mit Rippen, innen hell perlmutt; Ursprung am Ansatz, zeigt nach oben, Hoehlung nach vorn"""
        nr,nt=16,54; V_=[];UV=[]; R=.30
        for j in range(nr+1):
            u=j/nr
            for i in range(nt+1):
                v=i/nt*2-1; th=v*1.12; ri=math.cos(v*math.pi*6.5); ra=R*(1-.10*v*v+.022*ri*sst(u,.5,1)); x=math.sin(th)*ra*u*.92; z=math.cos(th)*ra*u+.02*u; y=-.055*math.sin(u*2.4)*(1-.35*v*v)+.0085*ri*u**.7+.05*v*v*u; V_.append((x+q*.02*u,y,z)); UV.append((u,v,0))
        o=mesh_ob(name,V_,[(j*(nt+1)+i,j*(nt+1)+i+1,(j+1)*(nt+1)+i+1,(j+1)*(nt+1)+i) for j in range(nr) for i in range(nt)]); at=o.data.attributes.new('uv','FLOAT_VECTOR','POINT'); at.data.foreach_set('vector',np.array(UV,np.float32).ravel())
        if 'om' not in s.__dict__:
            def fn(n):
                at=n.add('ShaderNodeAttribute',attribute_name='uv').outputs['Vector']; u,v,_=n.add('ShaderNodeSeparateXYZ',i={0:at}).outputs; c=n.mix(n.step(u,.25,1.),hexc('#ff8fb8'),hexc('#b79cff')); w=n.math('SINE',n.math('MULTIPLY',u,26.)); c=n.mix(n.step(w,.55,.75,0,.45),c,hexc('#ffe2f2')); rp=n.math('COSINE',n.math('MULTIPLY',v,20.42)); c=n.mix(n.step(rp,-.80,-.62,.55,0),c,hexc('#7a3f96')); c=n.mix(n.step(u,.90,.93,0,.8),c,hexc('#fff3dd')); g=n.add('ShaderNodeNewGeometry').outputs['Backfacing']; return n.mix(g,c,n.mix(n.step(rp,-.5,-.2,0,1),hexc('#3a2670'),hexc('#5c449e')))
            s.om=toon(s.n+'OhrM','#d79cf0','#7c4fa8','#3a2468',rim=.5,brush=.03,t1=.22,line_id=.73,base_fn=fn)
        o.data.materials.append(s.om); store_rest(o); md=o.modifiers.new('d','SOLIDIFY'); md.thickness=.010; md.offset=0; outline(o,.0050); return o
    def _hand(s,name,q):
        """Pfote: Ballen und drei runde Finger mit Daumen; zeigt nach -z, Flaeche nach -y"""
        ku=lambda r,l,M: bewegt(dreh('K',[(.001,-1)]+[(math.cos(b),math.sin(b)) for b in np.linspace(-1.4,1.4,11)]+[(.001,1)],s.hm,16),M@Matrix.Diagonal((r,r*.86,l,1))); O=[ku(.052,.055,T_(0,0,-.030))]
        for i,(x,a,l) in enumerate(((-.036,-16,.040),(0,0,.046),(.036,16,.040))): O.append(ku(.0205,l,T_(x,-.004,-.084)@Matrix.Rotation(rad(-a),4,'Y')@T_(0,0,-.014)))
        O.append(ku(.019,.034,T_(-q*.050,-.012,-.032)@Matrix.Rotation(rad(q*48),4,'Y')@T_(0,0,-.018))); o=join(O,name); store_rest(o); outline(o,.0050); return o
    def _zahnform(s):
        """abgerundeter Zahn, Breite 1, Dicke 1, von 0 bis 1 hoch"""
        V_=[];n=10
        for j,(f,z) in enumerate(((.92,0),(1.,.35),(.94,.75),(.72,.93),(.30,1.))):
            for i in range(n): a=2*math.pi*i/n; c,si=math.cos(a),math.sin(a); V_.append((np.sign(c)*abs(c)**.6*.5*f,np.sign(si)*abs(si)**.6*.5*f,z))
        F=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(4) for i in range(n)]+[tuple(range(4*n,5*n))]; return np.array(V_),F
    # ------------------------------------------------ Form
    def maulfeld(s,A,Z,k):
        """mx quer (-1..1), d: Abstand zur Lippe in Koerpermass (+ innen)"""
        w=(.20+.62*k.get('breit',.55))*(1-.72*k.get('pust',0)); x=A/w; h=.010+.155*k.get('auf',0)*(1-.55*k.get('pust',0)); la=k.get('laecheln',.5); zc=Z0M+.075*la*(np.clip(np.abs(x),0,1.4)**2-.35)-.030*k.get('auf',0); hx=h*np.clip(1-np.abs(x)**2.5,0,1)**.4
        p=2.5; zr=(Z-zc)/h; xa,za=np.abs(x)+1e-6,np.abs(zr)+1e-6; rho=(xa**p+za**p)**(1/p); g=rho**(1-p)*np.sqrt((xa**(p-1)/(w*.34))**2+(za**(p-1)/h)**2); d=np.clip((1-rho)/np.maximum(g,1e-3),-.4,.16)
        return x,d,zc,hx
    def form(s,k,A=None,R=None,Z_=None,maul=True):
        """Ort auf der Haut; A Winkel (0 vorn), R,Z_ Profil. Alle Verformungen"""
        A=s.A if A is None else np.asarray(A,float); R=s.RR if R is None else np.asarray(R,float); Z_=s.ZZ if Z_ is None else np.asarray(Z_,float); r=R.copy(); ba=k.get('bauch',0.); vorn=np.cos(A)
        r=r*(1+.10*ba*np.exp(-((Z_-.36)/.13)**2)*(.35+.65*np.exp(-((np.abs(A)-.75)/.45)**2))); r=r*(1+.012*math.sin(k.get('atem',0))*np.exp(-((Z_-.22)/.2)**2)); wo=k.get('wob',0.); r=r*(1+wo*np.sin(Z_*13-k.get('wph',0.)))
        x,d,zc,hx=s.maulfeld(A,Z_,k)
        if maul:
            tief=.17*sg(d,-.004,.050)*min(1,.25+k.get('auf',0)*1.6); lip=.010*np.exp(-((d+.016)/.014)**2); r=r-tief*np.clip(vorn,0,1)+lip
        X_=np.sin(A)*r; Y_=-np.cos(A)*r*.94; return s.biege(np.stack([X_,Y_,Z_],-1),k)
    def biege(s,P,k):
        """Quetschen, Kopfdrehung, Neigen"""
        P=np.asarray(P,float).copy(); q=k.get('brei',0.); P[...,2]*=1-q; P[...,0]*=1+.55*q; P[...,1]*=1+.55*q; z=P[...,2]
        a=rad(k.get('dreh',0.))*sg(z,.10,.40); c,si=np.cos(a),np.sin(a); x,y=P[...,0].copy(),P[...,1].copy(); P[...,0]=x*c-y*si; P[...,1]=x*si+y*c
        for ax,w in((0,k.get('nick',0.)),(1,k.get('neig',0.))):      # nick: nach vorn, neig: zur Seite
            b=rad(w)*sg(z,.05,.60); c,si=np.cos(b),np.sin(b); h=z-.12; o=1 if ax==0 else 0
            if ax==0: y=P[...,1].copy(); P[...,1]=y*c-h*si; P[...,2]=.12+h*c+y*si
            else: x=P[...,0].copy(); P[...,0]=x*c+h*si; P[...,2]=.12+h*c-x*si
        return P
    def punkt(s,a,z,k,raus=0.,maul=False):
        """Ort und Rahmen (rechts, aussen, oben) an der Haut"""
        r=float(np.interp(z,s.z,s.r)); f=lambda a_,z_: Vector(s.form(k,np.array([a_]),np.array([float(np.interp(z_,s.z,s.r))]),np.array([z_]),maul)[0]); p=f(a,z); u=(f(a,z+.02)-f(a,z-.02)).normalized(); t=(f(a+.05,z)-f(a-.05,z)).normalized(); n=t.cross(u).normalized(); u=n.cross(t).normalized(); return p+n*raus,t,n,u
    def schlauch(s,o,K,R):
        K=np.array([tuple(q) for q in K],float); n,m=s.NA; t=np.gradient(K,axis=0); t/=np.linalg.norm(t,axis=1)[:,None]+1e-9; u=np.array((.0,1.,.05)); ca=np.arange(m)*2*math.pi/m; V_=np.empty((n,m,3),np.float32)
        for j in range(n): u=u-t[j]*(u@t[j]); u/=np.linalg.norm(u)+1e-9; q=np.cross(t[j],u); V_[j]=K[j]+R[j]*(np.cos(ca)[:,None]*u+np.sin(ca)[:,None]*q)
        netz(o,V_)
    def setze(s,k,M=None,gross=1.):
        s.k=k; P=s.form(k); netz(s.o,P); x,d,zc,hx=s.maulfeld(s.A,s.ZZ,k); s.o.data.attributes['mx'].data.foreach_set('value',x.astype(np.float32).ravel()); s.o.data.attributes['mz'].data.foreach_set('value',d.astype(np.float32).ravel()); rm=lambda X_,N_,U_,p,g: Matrix(((X_.x*g[0],N_.x*g[1],U_.x*g[2],p.x),(X_.y*g[0],N_.y*g[1],U_.y*g[2],p.y),(X_.z*g[0],N_.z*g[1],U_.z*g[2],p.z),(0,0,0,1)))
        # Zaehne
        auf=k.get('auf',0); w=(.20+.62*k.get('breit',.55))*(1-.72*k.get('pust',0)); V_=[]; zg=k.get('zahn',1.)*(1-k.get('pust',0))
        for reihe,n in enumerate(s.NZ):
            for i in range(n):
                u=((i+.5)/n*2-1)*(.93 if reihe==0 else .86); a=u*w; zz=float(np.interp(0,[0],[Z0M+.075*k.get('laecheln',.5)*(u*u-.35)-.030*auf])); h=float((.010+.155*auf*(1-.55*k.get('pust',0)))*max(0,1-abs(u)**2.5)**.4); oben=reihe==0; z_=zz+(h if oben else -h); p,t,nn,up=s.punkt(a,z_,k,-.016); L=min(h*(.98 if auf<.22 else .62),.062 if oben else .048)*(1-.35*u*u)*zg*(1.16 if i%3==1 else 1.)+.003; b=2*w*.93/n*.335*.97
                V_.append(np.array(p)+(s.zb[0]@np.array([tuple(t*b),tuple(nn*.026),tuple(up*(-L if oben else L))])) if zg>.02 and h>.012 else np.zeros_like(s.zb[0])+np.array(p)-np.array(nn)*.06)
        netz(s.z_o,np.concatenate(V_)); p,t,nn,up=s.punkt(0,Z0M-.030*auf-.10*auf-.01,k,-.085); zh=k.get('zunge',0.); s.zu.matrix_local=rm(t,nn,up,p+nn*.10*zh,(.085*(.5+auf*.6),.075+.05*zh,.030+.02*auf)) if auf>.12 else Matrix.Scale(.0001,4)
        # Augen
        ax,ay=k.get('auge',(0,0)); li=k.get('lid',0.); bo=k.get('boese',0.); gr=.088*(1+.12*k.get('staun',0.)); s.am.node_tree.nodes['PUP'].outputs[0].default_value=.30+.34*k.get('weit',.35)
        for q in(1,-1):
            p,t,nn,up=s.punkt(q*.475,.565,k,-.040); E=rm(t,-nn,up,p,(1,1,1)); s.au[q].matrix_local=E@Matrix.Rotation(rad(34*ax),4,'Z')@Matrix.Rotation(rad(28*ay),4,'X')@Matrix.Diagonal((gr,gr,gr*1.10,1)); S=Matrix.Diagonal((gr,gr,gr*1.10,1)); nei=Matrix.Rotation(rad(-q*(20*bo-10*k.get('traurig',0))),4,'Y')
            lo=80-118*min(1,li+.40*bo); lu=-84+46*min(1,li*1.05+.25*bo); s.lid[q][0].matrix_local=E@nei@Matrix.Rotation(rad(-lo),4,'X')@S; s.lid[q][1].matrix_local=E@Matrix.Rotation(rad(-lu),4,'X')@S@Matrix.Diagonal((.97,.97,-.97,1))
        # Ohren
        oh=k.get('ohr',0.); ot=k.get('ohrt',0.)
        for q in(1,-1):
            p,t,nn,up=s.punkt(q*1.18,.665,k,-.012); ho=Vector((q*.62,.10,.80)).normalized(); E=s.biege(np.array([tuple(p)]),{}); R=rm(Vector((1,0,0)),Vector((0,1,0)),Vector((0,0,1)),p,(1,1,1)); w_=rad(k.get('dreh',0.)); s.ohr[q].matrix_local=R@Matrix.Rotation(w_,4,'Z')@Matrix.Rotation(rad(k.get('neig',0)),4,'Y')@Matrix.Rotation(rad(-k.get('nick',0)+ot*6),4,'X')@Matrix.Rotation(rad(q*(38+ot*7+88*oh)),4,'Y')@Matrix.Rotation(rad(-q*(22*(1-oh))),4,'Z')@Matrix.Rotation(rad(-14*oh),4,'X')
        # Arme
        ar=k.get('arm',{})
        for q in(1,-1):
            p,t,nn,up=s.punkt(q*1.62,.430,k,-.075); z=Vector(ar.get('l' if q>0 else 'r',(q*.43,-.10,.17))); d=z-p; kn=Vector((q*.10,.05,-.05)); K=[p*(1-u)**2+(p.lerp(z,.5)+kn)*2*u*(1-u)+z*u*u for u in np.linspace(0,1,s.NA[0])]; s.schlauch(s.arm[q][0],K,np.interp(np.linspace(0,1,s.NA[0]),(0,.25,.7,1),(.062,.060,.046,.043))); ri=(K[-1]-K[-4]).normalized(); hx_=k.get('hand',{}).get('l' if q>0 else 'r'); ri=Vector(hx_).normalized() if hx_ else ri; y_=Vector((0,-1,0)); y_=(y_-ri*y_.dot(ri)); y_=y_.normalized() if y_.length>.1 else Vector((0,0,1)); zz=-ri; yy=-y_; xx=yy.cross(zz); s.arm[q][1].matrix_local=rm(xx,yy,zz,K[-1],(1,1,1))
            f=k.get('fuss',{}).get('l' if q>0 else 'r',(0,0,0,0)); s.fuss[q].matrix_local=T_(q*.165+f[0],-.205+f[1],f[2])@Matrix.Rotation(rad(q*16),4,'Z')@Matrix.Rotation(rad(-f[3]),4,'X')
        sw=k.get('schwanz',0.); K=[Vector((.20*math.sin(u*2.2+sw)*u,.28+.34*u,.09+.34*u*u+.05*math.sin(u*4+sw))) for u in np.linspace(0,1,s.NA[0])]; s.schlauch(s.sw,K,np.interp(np.linspace(0,1,s.NA[0]),(0,.5,.85,.95,1),(.085,.050,.030,.022,.004)))
        # Lampe
        p,t,nn,up=s.punkt(0,.765,k,-.01); la=k.get('lampe',(0,0)); z1=p+Vector((.02+la[0]*.3,-.14,.20)); z2=p+Vector((la[0],-.30+la[1],.075)); K=[p*(1-u)**3+(p+Vector((0,-.01,.13)))*3*u*(1-u)**2+z1*3*u*u*(1-u)+z2*u**3 for u in np.linspace(0,1,s.NA[0])]; s.schlauch(s.st,K,np.interp(np.linspace(0,1,s.NA[0]),(0,.3,1),(.022,.013,.008))); s.la.matrix_local=T_(*(z2+Vector((0,0,-.045))))
        g=k.get('glut',.15); f=k.get('farbe',0.); rot,gold=np.array(hexc('#ff2f4a')),np.array(hexc('#ffc84a')); c=rot*(1-f)+gold*f; s.lm.node_tree.nodes['LF'].outputs[0].default_value=tuple(c*(.30+.70*min(1,g*1.5)))[:3]+(1,); s.lm.node_tree.nodes['LG'].outputs[0].default_value=.95+.12*g; s.lm.node_tree.nodes['LK'].outputs[0].default_value=.15+.8*min(1,g)
        M=(M or Matrix())@Matrix.Scale(gross,4); s.e.matrix_world=M; s.M=M; s.li.location=M@(z2+Vector((0,-.06,-.05))); s.li.data.color=tuple(c[:3]); s.li.data.energy=g*9.*gross**2; s.gross=gross
    def mund_ort(s): p,_,n,_=s.punkt(0,Z0M,s.k,.03); return s.M@p
    def lampe_ort(s): return s.M@Vector(s.la.matrix_local.translation)
if __name__=='__main__':
    import cv2,time; t0=time.time(); sc=bpy.context.scene
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    setup((540,600),2,'#6a5a86',.55); W=Wesen(); sun((52,0,34),3.0,'#ffd9a8'); k_=sun((-60,0,-22),2.6,'#8fb0ff',name='Kante'); k_.data.use_shadow=False; B=mesh_ob('B',[(-9,-9,0),(9,-9,0),(9,9,0),(-9,9,0)],[(0,1,2,3)]); B.data.materials.append(toon('BM','#8a6a58','#4a3550','#2a2038')); store_rest(B); R=[]
    F=[(dict(glut=.5),0),(dict(auf=.75,breit=.9,laecheln=.8,ohr=0,weit=.8,glut=1.,zunge=.3),0),(dict(auf=.16,breit=1.,laecheln=1.,boese=.5,glut=.4),35),(dict(pust=1,auf=.35,laecheln=0,bauch=1.,lid=.45,ohr=.9,farbe=1,glut=1.,arm=dict(l=(.20,-.42,.50),r=(-.20,-.42,.50))),0),(dict(lid=1.,laecheln=.6,auf=0,neig=8),0),(dict(auf=1.,breit=.7,laecheln=-.2,staun=1,weit=0,brei=.18,arm=dict(l=(.5,-.2,.62),r=(-.5,-.2,.62)),hand=dict(l=(.3,0,1),r=(-.3,0,1))),0),(dict(dreh=40,auge=(.6,0),auf=.3,breit=.6),0),(dict(auf=.25,breit=.8,boese=1.,laecheln=.3,ohr=-.2),0)]
    for i,(k,yw) in enumerate(F):
        W.setze(k,Matrix.Rotation(rad(yw),4,'Z')); kamera(V(.5,-3.0,1.05),V(0,0,.50),50); sc.render.image_settings.file_format='PNG'; sc.render.filepath=f'/dev/shm/w{i}.png'; bpy.ops.render.render(write_still=True); (bpy.ops.render.render(write_still=True) if i==0 else 0); R.append(cv2.imread(f'/dev/shm/w{i}.png')); print('BILD',i,time.time()-t0,flush=True)
    cv2.imwrite(sys.argv[1],np.vstack([np.hstack(R[:4]),np.hstack(R[4:])])); print('FERTIG',time.time()-t0); os._exit(0)
