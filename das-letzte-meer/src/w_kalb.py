"""Das Kalb: Kind des Ungeheuers. Liegt auf der Seite des Wracks, Kopf bei +x, seine linke Flanke zeigt nach +y (zum Betrachter). Eigener Raum, Boden z=0"""
from m_welt import *
LAENGE=7.4; UA=.172; AA=1.13; AR=.285                                        # Lage des Auges auf der Laenge, Halbmesser des Augapfels
_u=(0,.018,.05,.10,.16,.24,.34,.46,.60,.74,.86,.94,1.); _b=(.06,.34,.66,.95,1.12,1.22,1.20,1.06,.80,.50,.27,.16,.10); _h=(.05,.30,.56,.82,.99,1.10,1.10,.98,.74,.46,.25,.13,.05)
def _sp(x,X,Y): from scipy.interpolate import PchipInterpolator as P; return P(X,Y)(x)
def sst_(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
class Kalb:
    def __init__(s,nu=230,nv=132):
        s.nu,s.nv=nu,nv; U=np.linspace(0,1,nu)**1.12; A=np.linspace(0,2*np.pi,nv,endpoint=False); s.U,s.A=np.meshgrid(U,A,indexing='ij')          # A=0 oben, pi/2 Flanke +y
        s.B,s.H=_sp(s.U,_u,_b),_sp(s.U,_u,_h); s.ty=-.0-2.0*sst_(s.U,.55,1.)**1.3                                       # Schwanz biegt sich nach hinten weg
        ca,sa=np.cos(s.A),np.sin(s.A); e=2/2.35; s.cz=np.sign(ca)*np.abs(ca)**e; s.cy=np.sign(sa)*np.abs(sa)**e; s.cz=np.where(s.cz<0,s.cz*.90,s.cz)
        # Maul: Linie von der Schnauze zurueck, am Ende hochgezogen wie ein kleines Laecheln; Winkel um den Koerper je Laenge
        s.am=np.radians(np.interp(s.U,(0,.05,.10,.135,.165),(96,101,106,104,96))); s.seite=np.minimum(s.A,2*np.pi-s.A); rad_=(s.B+s.H)/2; s.dm=(s.seite-s.am)*rad_; s.dm_=np.where(s.U<.168,s.dm,9.)
        s.ende=sst_(s.U,.172,.150)*sst_(s.U,.0,.012)
        F=[]; 
        for i in range(nu-1):
            for j in range(nv): k=(j+1)%nv; F.append((i*nv+j,i*nv+k,(i+1)*nv+k,(i+1)*nv+j))
        n=nu*nv; F+=[(n,(j+1)%nv,j) for j in range(nv)]+[(n+1,(nu-1)*nv+j,(nu-1)*nv+(j+1)%nv) for j in range(nv)]
        # Augenhoehle
        s.zu=dict(); V_=s.form(); s.auge0=s.ort(UA,AA); s.nr=s.normal(UA,AA)
        s.o=mesh_ob('Kalb',V_,F); s.haut=s.hautstoff(); s.o.data.materials.append(s.haut); R=np.array(V_); attr(s.o,'rest',R,'FLOAT_VECTOR')
        d=np.linalg.norm(R-np.array(s.auge0),axis=1); s.da=d; s.G0=(.208,1.42); q0=np.array(s.ort(*s.G0)); attr(s.o,'weite',np.r_[np.linalg.norm(s.P-q0,axis=-1).ravel(),1.6,5.2])   # von der Stelle, auf die das Wasser faellt; attr(s.o,'bauch',np.r_[sst_(s.seite,1.95,2.35).ravel(),0,0]); s.dau=d
        outline(s.o,.012); fix_normals(s.o)
        # Auge: Kugel mit gemalter Iris, Blick = lokales -y der Kugel zeigt nach aussen
        s.ab=leer('KalbAuge'); me=uvkugel('KalbAugapfel',AR,40,28); me.data.materials.append(s.augenstoff()); me.parent=s.ab; s.augapfel=me
        s.lo,s.lu=[gitter('KalbLid'+k,41,15,s.haut) for k in 'ou']
        for o in(s.lo,s.lu): attr(o,'rest',np.zeros((41*15,3)),'FLOAT_VECTOR'); attr(o,'weite',np.zeros(41*15)+.5); outline(o,.010)
        # Flosse vorn, Schwanzflosse, Laterne, Rueckenhoecker
        s.fl=s.flosse('KalbFlosse',1.25,.50,s.haut); s.fl2=s.flosse('KalbSchwanzA',1.15,.46,s.haut); s.fl3=s.flosse('KalbSchwanzB',1.15,.46,s.haut)
        s.st=mesh_ob('KalbStiel',[(0,0,-90)]*(20*9),[(i*9+j,i*9+(j+1)%9,(i+1)*9+(j+1)%9,(i+1)*9+j) for i in range(19) for j in range(9)]); s.st.data.materials.append(s.haut); attr(s.st,'rest',np.random.RandomState(1).rand(180,3),'FLOAT_VECTOR'); attr(s.st,'weite',np.zeros(180)+1.0); outline(s.st,.007)
        s.stm=toon('KalbStielM','#9aa6e0','#5560a0','#2c3468',brush=.05,brush_scale=8,rim=.6,line_id=.56); s.lmat=leuchtstoff('KalbLicht','#8ff4e4',1.5); s.la=uvkugel('KalbLaterne',.115,24,16); s.la.data.materials.append(s.lmat); outline(s.la,.008); s.LL=punktlicht('KalbSchein','#7fe8dc',.25); s.LL.data.use_shadow=False
        s.ho=[]; hm=toon('KalbHoecker','#6a6e92','#33365c','#171a36',brush=.2,brush_scale=8,rim=.5,line_id=.58)
        for u in(.20,.28,.36,.44,.52,.60,.68): o=dreh('KalbHoecker',[(.075*(1.15-u*.6),-.04),(.068*(1.15-u*.6),.03),(.045*(1.15-u*.6),.10*(1.2-u*.5)),(.016,.15*(1.2-u*.5)),(.002,.16*(1.2-u*.5))],hm,14); store_rest(o); outline(o,.006); s.ho.append((o,u))
        s.alle=[s.o,me,s.lo,s.lu,s.fl,s.fl2,s.fl3,s.st,s.la]+[o for o,_ in s.ho]; s.setze(0.)
    # ---- Form
    heben=0.; druck=None; stiel=0.
    def form(s,atem=0.,kopf=0.,mund=0.,knick=0.):
        """atem -1..1, kopf = Kopf heben in Grad, mund = Oeffnung in Metern, knick = Kopf zum Betrachter drehen in Grad"""
        U=s.U; k=1+.030*atem*sst_(U,.16,.34)*(1-sst_(U,.55,.75)); q_=1+s.heben*sst_(U,.25,.45)*(1-sst_(U,.75,.95)); b,h_=s.B*k,s.H*k*q_; cz=s.H*q_*.90*.985; z=cz+s.cz*h_; y=s.cy*b; x=(UA*0+.405-U)*LAENGE*1.
        g=s.ende*np.exp(-(s.dm/.035)**2)*.050; lip=s.ende*np.exp(-((np.abs(s.dm)-.075)/.045)**2)*.022; n_y,n_z=s.cy/np.maximum(.3,b),s.cz/np.maximum(.3,h_); l=np.hypot(n_y,n_z)+1e-6; n_y,n_z=n_y/l,n_z/l
        f=sst_(s.seite,1.95,2.15)*sst_(U,.035,.09)*(1-sst_(U,.36,.50)); rill=-.022*f*(.5+.5*np.cos(s.seite*46))                      # Kehlfurchen
        q=lip-g+rill+.010*np.sin(U*31+1.3*np.cos(s.A*3))*sst_(U,.3,.5)*(1-sst_(U,.8,.95))
        # Hoehle um beide Augen
        if hasattr(s,'auge0') or True:
            ua=(U-UA)*LAENGE; va=(s.seite-AA)*(s.B+s.H)/2; d=np.hypot(ua,va*1.12); q=q+.080*np.exp(-((d-.372)/.095)**2)-.14*np.exp(-(d/.25)**2)+.04*np.exp(-(np.hypot(ua,va-(-.47))/.18)**2)*.8        # Wulst, Mulde, Braue
        y=y+n_y*q; z=z+n_z*q; z=z-mund*s.ende*sst_(s.dm,-.01,.05)*sst_(U,.17,.06); y=y+s.ty
        P=np.stack([x,y,z],-1)
        if kopf or knick:
            p=np.array([(.405-.36)*LAENGE,0,.55]); w=1-sst_(U,.16,.40); a=np.radians(kopf)*w; dx,dz=P[...,0]-p[0],P[...,2]-p[2]; P[...,0]=p[0]+dx*np.cos(a)-dz*np.sin(a); P[...,2]=p[2]+dx*np.sin(a)+dz*np.cos(a); a=np.radians(knick)*w; dx,dy=P[...,0]-p[0],P[...,1]-p[1]; P[...,0]=p[0]+dx*np.cos(a)-dy*np.sin(a); P[...,1]=p[1]+dx*np.sin(a)+dy*np.cos(a)
        if s.druck:                                                                  # Mast drueckt die Haut ein: weiche Mulde, daneben leichte Wuelste
            p,d,r,k_=s.druck; g=(P[...,1]-p[1])/d[1]; xa,za=p[0]+d[0]*g,p[2]+d[2]*g; dh=(P[...,0]-xa)*abs(d[1]); ob=sst_(-s.seite,-1.75,-1.05)*k_; z_=P[...,2]-ob*.11*np.exp(-(dh/.30)**2)+ob*.045*np.exp(-((np.abs(dh)-.48)/.14)**2); kap=za-np.sqrt(np.maximum(r*r-dh*dh,0))-.004; P[...,2]=np.where((np.abs(dh)<r)&(ob>.02),np.minimum(z_,kap),z_)
        P[...,2]=np.maximum(P[...,2],.012+.02*0); s.P=P
        return np.concatenate([P.reshape(-1,3),P[0].mean(0)[None]+np.array([[.03,0,0]]),P[-1].mean(0)[None]])
    def _ij(s,u,a): i=np.argmin(np.abs(s.U[:,0]-u)); j=int(round(a/(2*np.pi)*s.nv))%s.nv; return i,j
    def ort(s,u,a): i,j=s._ij(u,a); return Vector(s.P[i,j])
    def normal(s,u,a,d=5):
        i,j=s._ij(u,a); A=s.P[min(s.nu-1,i+d),j]-s.P[max(0,i-d),j]; B=s.P[i,(j+d)%s.nv]-s.P[i,(j-d)%s.nv]; n=Vector(np.cross(B,A)).normalized(); c=Vector(s.P[i].mean(0)); return n if n.dot(s.ort(u,a)-c)>0 else -n
    def flosse(s,name,L_,B_,mat):
        nu,nv=22,16; V_=[];F=[]
        for i in range(nu):
            u=i/(nu-1); w=B_*(.55+.75*math.sin(math.pi*min(1,u*1.15))**.8)*(1-sst(u,.72,1.)*.86); d=.085*(1-u)**.7+.012; r=-.30*u*u*L_
            for j in range(nv): a=2*math.pi*j/nv; V_.append((u*L_,r+math.cos(a)*w/2,math.sin(a)*d+.02*math.sin(u*7)))
        F=[(i*nv+j,i*nv+(j+1)%nv,(i+1)*nv+(j+1)%nv,(i+1)*nv+j) for i in range(nu-1) for j in range(nv)]+[tuple(range(nv))[::-1],tuple((nu-1)*nv+j for j in range(nv))]; o=mesh_ob(name,V_,F); o.data.materials.append(mat); store_rest(o); attr(o,'weite',np.full(len(V_),.8 if 'Flosse'==name[-6:] else 4.9)); fix_normals(o); outline(o,.010); return o
    # ---- Stoffe
    def maulfeld(s,n):
        """Maul-Linie am Koerper (mab = Abstand, mae = Ende) und dunkle Kante der Lider (kante)"""
        g=lambda k: n.add('ShaderNodeAttribute',attribute_name=k).outputs['Fac']; return n.math('MAXIMUM',n.math('MULTIPLY',n.step(g('mae'),.35,.65,0,1),n.step(n.math('ABSOLUTE',g('mab')),.80,1.,1,0)),n.step(g('kante'),.30,.42,0,1))
    def hautstoff(s):
        """trocken: staubig, rissig; nass: dunkel, glaenzend, voller Sterne. 'Front' laeuft vom Auge nach hinten"""
        def teile(n):
            r=n.add('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']; w=n.add('ShaderNodeAttribute',attribute_name='weite').outputs['Fac']; z=n.n.get('Front') or n.add('ShaderNodeValue'); z.name='Front'; no=n.add('ShaderNodeTexNoise',i={'Vector':r,'Scale':2.6,'Detail':4.}).outputs[0]
            d=n.math('ADD',n.math('SUBTRACT',n.math('ABSOLUTE',w),z.outputs[0]),n.math('MULTIPLY',n.math('SUBTRACT',no,.5),1.5)); nass=n.step(d,-.04,.04,1,0); saum=n.step(n.math('ABSOLUTE',n.math('SUBTRACT',d,0.)),.03,.16,1,0); return r,nass,saum,no,z
        def fn(n):
            r,nass,saum,no,z=teile(n); ris=n.add('ShaderNodeTexVoronoi',feature='DISTANCE_TO_EDGE',i={'Vector':n.mix(.06,r,n.add('ShaderNodeTexNoise',i={'Vector':r,'Scale':3.5,'Detail':3.}).outputs[1],'ADD'),'Scale':3.3}).outputs['Distance']; fl=n.step(no,.50,.53,0,.55)
            tr=n.mix(fl,hexc('#56587a'),hexc('#77748c')); tr=n.mix(n.step(ris,.016,.026,1,0),tr,hexc('#201d38')); tr=n.mix(n.math('MULTIPLY',n.step(ris,.030,.040,1,0),n.step(ris,.016,.026,0,.6)),tr,hexc('#a9a2ae')); ba=n.add('ShaderNodeAttribute',attribute_name='bauch').outputs['Fac']; tr=n.mix(n.math('MULTIPLY',ba,.45),tr,hexc('#b4a9ae'))
            na=n.mix(n.step(no,.44,.47,0,.8),hexc('#1b2456'),hexc('#2c3b86')); na=n.mix(n.math('MULTIPLY',ba,.55),na,hexc('#6a84c0')); c=n.mix(nass,tr,na); mu=s.maulfeld(n); return n.mix(mu,c,hexc('#120a20'))
        m=toon('KalbHaut','#5a5c80','#2c2c50','#131430',brush=.10,brush_scale=3,rim=.55,base_fn=fn,line_id=.55); n=NT(m.node_tree); r,nass,saum,no,z=teile(n); s.front=z; S_=None
        for sc,a,b in((5.5,.055,.075),(13.,.085,.11),(27.,.10,.14)):                 # Sterne in drei Groessen
            v=n.add('ShaderNodeTexVoronoi',i={'Vector':r,'Scale':sc,'Randomness':1.}); q=n.step(v.outputs['Distance'],a,b,1,0); w=n.add('ShaderNodeSeparateColor',i={0:v.outputs['Color']}).outputs[0]; q=n.math('MULTIPLY',q,n.step(w,.62,.66,0,1)); S_=q if S_ is None else n.math('MAXIMUM',S_,q)
        s.hell=n.add('ShaderNodeValue'); s.hell.name='Hell'; s.hell.outputs[0].default_value=1.; S_=n.math('MULTIPLY',n.math('MULTIPLY',S_,nass),s.hell.outputs[0]); ba=n.add('ShaderNodeAttribute',attribute_name='bauch').outputs['Fac']; S_=n.math('MULTIPLY',S_,n.math('SUBTRACT',1.,ba)); S_=n.math('MULTIPLY',S_,n.math('SUBTRACT',1.,s.maulfeld(n))); lin=n.math('MULTIPLY',saum,s.hell.outputs[0]); ou=[x for x in n.n if x.type=='OUTPUT_MATERIAL'][0]; alt=ou.inputs[0].links[0].from_socket
        e1=n.add('ShaderNodeEmission',i={'Color':hexc('#c9f6ff')}); n.l.new(n.math('MULTIPLY',S_,1.5),e1.inputs[1]); e2=n.add('ShaderNodeEmission',i={'Color':hexc('#59e6dc')}); n.l.new(n.math('MULTIPLY',lin,.9),e2.inputs[1]); a=n.add('ShaderNodeAddShader',i={0:alt,1:e1.outputs[0]}).outputs[0]; a=n.add('ShaderNodeAddShader',i={0:a,1:e2.outputs[0]}).outputs[0]; n.l.new(a,ou.inputs[0])
        s.fr=[x for x in n.n if x.name.startswith('Front')]; return m
    def augenstoff(s):
        """grosse dunkle Iris mit Sternen, runde Pupille, zwei feste Glanzlichter (Blick = -y der Kugel)"""
        m=mat_new('KalbAugeM'); n=NT(m.node_tree); r=n.add('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']; se=n.add('ShaderNodeSeparateXYZ',i={0:r}); x,y,z=se.outputs; d=n.math('SQRT',n.math('ADD',n.math('MULTIPLY',x,x),n.math('MULTIPLY',z,z))); vorn=n.step(y,-.02,.0,1,0); D=n.math('ADD',d,n.math('MULTIPLY',n.math('SUBTRACT',1.,vorn),9.))
        an=n.add('ShaderNodeMath',operation='ARCTAN2',i={0:x,1:z}).outputs[0]; st_=n.math('ABSOLUTE',n.math('SINE',n.math('MULTIPLY',an,23.))); c=n.mix(n.step(D,.150,.156,0,1),hexc('#2a6f9c'),hexc('#d9dcec')); c=n.mix(n.math('MULTIPLY',n.step(D,.140,.146,0,1),n.step(D,.156,.160,1,0)),c,hexc('#0c0f26')); ring=n.math('MULTIPLY',n.step(D,.075,.150,0,1),n.step(st_,.55,.7,0,.6)); c=n.mix(n.math('MULTIPLY',ring,n.step(D,.140,.145,1,0)),c,hexc('#5fd6dd')); un=n.math('MULTIPLY',n.step(z,-.03,-.12,0,.55),n.step(D,.138,.142,1,0)); c=n.mix(un,c,hexc('#9ff6ea'))
        p=n.n.new('ShaderNodeValue'); p.name='Pupille'; p.outputs[0].default_value=.078; s.pup=p; pu=n.add('ShaderNodeMapRange',i={0:n.math('SUBTRACT',D,p.outputs[0]),1:0.,2:.006,3:1.,4:0.}).outputs[0]; c=n.mix(pu,c,hexc('#060715'))
        for gx,gz,gr in((.055,.075,.036),(-.050,-.060,.017)):
            q=n.math('SQRT',n.math('ADD',n.math('POWER',n.math('SUBTRACT',x,gx),2.),n.math('POWER',n.math('SUBTRACT',z,gz),2.))); c=n.mix(n.math('MULTIPLY',n.step(q,gr*.92,gr,1,0),vorn),c,hexc('#ffffff'))
        e=n.add('ShaderNodeEmission',i={'Color':c,'Strength':.92}); n.add('ShaderNodeOutputMaterial',i={0:e.outputs[0]}); o=n.add('ShaderNodeOutputAOV'); o.aov_name='ID'; o.inputs[1].default_value=.9; return m
    # ---- je Bild
    def setze(s,t,atem=0.,kopf=0.,mund=0.,knick=0.,auf=1.,blick=(0,0),front=0.,hell=1.,licht=.3,flosse=0.,pupille=1.,froh=0.):
        """auf 0..1 Lid, blick (seitlich, hoch) in Grad, front: wie weit die Naesse gelaufen ist (m), froh: unteres Lid schiebt hoch"""
        V_=s.form(atem,kopf,mund,knick); netz(s.o,V_); attr(s.o,'mab',np.r_[((s.dm-.5*mund)/(.012+mund*.51)).ravel(),9,9]); attr(s.o,'mae',np.r_[s.ende.ravel(),0,0])
        for f in s.fr: f.outputs[0].default_value=front
        s.hell.outputs[0].default_value=hell; s.pup.outputs[0].default_value=.078*pupille
        n=s.normal(UA,AA,16); n=(n+Vector((.10,0,-.12))).normalized(); c=s.ort(UA,AA)-n*(AR*.60); z=Vector((0,0,1)); up=(z-n*z.dot(n)).normalized(); rt=up.cross(-n).normalized(); M=Matrix((rt,-n,up)).transposed(); s.Mo=M; s.ab.matrix_world=T_(*c)@M.to_4x4(); s.au=c; s.an=n       # lokal -y = nach aussen
        s.augapfel.matrix_basis=(Matrix.Rotation(rad(blick[0]),4,'Z')@Matrix.Rotation(rad(-blick[1]),4,'X'))
        for o,ob in((s.lo,1),(s.lu,0)):
            r=AR*1.045; nu,nv=41,15; W=[]; a=-1+2*np.linspace(0,1,nu); 
            ko=(-6+72*(1-auf)**.9) if ob else None; e_o=rad(62-(62+18)*(1-auf)-6*froh); e_u=rad(-40+22*(1-auf)+26*froh); kante=e_o if ob else e_u; KA=[]
            for j in range(nv):
                v=1-(1-j/(nv-1))**1.6
                for i in range(nu):
                    la=a[i]*rad(104); bo=math.cos(a[i]*math.pi/2); e0=rad(100) if ob else rad(-100); ek=kante*bo**.55+(-rad(8))*(1-bo**.55); e=e0+(ek-e0)*v; rr=r*(1+.055*math.exp(-((1-v)/.10)**2)); KA.append(1-abs(e-ek)/.105); W.append((math.sin(la)*math.cos(e)*rr,-math.cos(la)*math.cos(e)*rr,math.sin(e)*rr))
            W=np.array(W); P=(np.array(M)@W.T).T+np.array(c); netz(o,P); attr(o,'rest',P+np.array((0,0,.0)),'FLOAT_VECTOR'); attr(o,'weite',np.zeros(len(P))+.5); attr(o,'kante',np.array(KA))
        # Flossen
        p=s.ort(.335,1.95); s.fl.matrix_world=T_(p.x,p.y-.10,max(.17,p.z))@Matrix.Rotation(rad(116),4,'Z')@Matrix.Rotation(rad(4-16*flosse),4,'Y')@Matrix.Rotation(rad(-12),4,'X'); p=Vector(s.P[-1].mean(0))
        s.fl2.matrix_world=T_(p.x+.05,p.y+.05,.14)@Matrix.Rotation(rad(196+4*math.sin(t*1.1)),4,'Z'); s.fl3.matrix_world=T_(p.x+.05,p.y-.05,.12)@Matrix.Rotation(rad(258+4*math.sin(t*1.1+1)),4,'Z')@Matrix.Rotation(rad(180),4,'X')
        # Laterne am Stiel
        a=s.ort(.085,0.); d=Vector((.45,.10,1.)).normalized(); K=[]; sw=.05*math.sin(t*1.5); H_=.62+.10*licht
        for i in range(20): u=i/19; K.append(a-d*.06+Vector((.62*u**1.9+.10*u,.16*u+sw*u*u,H_*math.sin(u*2.15))))
        V_=[]
        for i,q in enumerate(K):
            T_d=(K[min(19,i+1)]-K[max(0,i-1)]).normalized(); x=T_d.cross(Vector((0,1,0))).normalized(); y=T_d.cross(x); r=.050*(1-i/19)**.8+.017+.016*s.stiel*(i/19); V_+=[q+x*math.cos(2*math.pi*j/9)*r+y*math.sin(2*math.pi*j/9)*r for j in range(9)]
        s.st.data.materials[0]=s.stm if s.stiel else s.haut; netz(s.st,V_); e=K[-1]+Vector((0,0,-.085)); s.la.matrix_world=T_(*e)@Matrix.Scale(1+.10*licht,4); s.LL.location=e+Vector((.1,.5,0)); s.LL.data.energy=26*licht; [setattr(x.inputs[1],'default_value',.35+1.25*licht) for x in s.lmat.node_tree.nodes if x.type=='EMISSION']; s.lat=e
        for o,u in s.ho: p=s.ort(u,0.); q=s.normal(u,0.); o.matrix_world=T_(*p)@Vector((0,0,1)).rotation_difference((q+Vector((-.45,0,0))).normalized()).to_matrix().to_4x4()
def uvkugel(name,r,n=32,m=20):
    V_=[(0,0,r)]; F=[]
    for i in range(1,m): a=math.pi*i/m; V_+=[(r*math.sin(a)*math.cos(2*math.pi*j/n),r*math.sin(a)*math.sin(2*math.pi*j/n),r*math.cos(a)) for j in range(n)]
    V_.append((0,0,-r)); F+=[(0,1+j,1+(j+1)%n) for j in range(n)]
    for i in range(m-2): F+=[(1+i*n+j,1+(i+1)*n+j,1+(i+1)*n+(j+1)%n,1+i*n+(j+1)%n) for j in range(n)]
    k=1+(m-2)*n; F+=[(len(V_)-1,k+(j+1)%n,k+j) for j in range(n)]; o=mesh_ob(name,V_,F); store_rest(o); return o
