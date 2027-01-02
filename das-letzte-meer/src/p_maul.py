"""Das Muschelmaul: riesige Meeresschnecke mit Haus, Stielaugen und einem Maul voller Zaehne, in dem ein Kind stehen kann.
Eigener Raum: Maulgelenk bei (0,0,ZL), Schnauze nach -y bis -3.05, Unterkiefer liegt auf dem Boden z=0, Haus hinten (+y).
setze(t,k): vor (Kopf vor/zurueck m), auf (Grad Oberkiefer), heb (m), stiel dict(l,r)=(x,y,z) Ort der Augen im Kopfraum oder None, blick (Weltpunkt), lid, boese, weit, zunge (Welle), druck [(x,y,tiefe)], sauber (Zahl 0..1 je Zahn), atem, laecheln"""
from m_welt import *
W_,YB,YC,LF,ZL=1.45,.95,-1.75,1.30,.55; SE=2/2.35
S3=lambda x,a,b: (lambda q:q*q*(3-2*q))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
def umriss(a):
    """a -1..1 (rechts hinten, Spitze, links hinten) -> x,y,Achse y,Winkelanteil vorn"""
    a=np.asarray(a,float); t=np.abs(a); b=np.clip(t/.5,0,1)*np.pi/2; x=W_*np.sin(b)**SE; y=np.where(t<.5,YC-LF*np.cos(b)**SE,YC+(t-.5)/.5*(YB-YC)); x=x*(1-.10*S3(t,.55,1.)); ax=np.where(t<.5,YC-.42*LF*np.cos(b),y); return np.sign(a)*x,y,ax,np.cos(b)*(t<.5)
def _huelle(y): return np.interp(y,(-3.05,-2.75,-2.3,-1.7,-1.0,-.3,.4,.95),(.46,.60,.66,.66,.80,1.02,1.12,1.06))
def aussen(a,r):
    x,y,ax,v=umriss(a); nx,ny=np.gradient(y,a) if a.ndim==1 and len(a)>2 else 0*x,0*x
    return x*(1-r),y+(ax-y)*r
class Maul:
    NA,NW=150,76
    def __init__(s,name='PM'):
        s.n=name; s.teile=[]; na,nw=s.NA,s.NW; q=np.linspace(-1,1,na); s.a=np.sign(q)*np.abs(q)**1.0; w=np.linspace(-1,1,nw); s.w=np.sign(w)*np.abs(w)**1.25        # w<0 aussen (|w|=1 Mitte oben), w>0 innen (1 Gaumenmitte), 0 Lippe
        F=[(j*nw+i,j*nw+i+1,(j+1)*nw+i+1,(j+1)*nw+i) for j in range(na-1) for i in range(nw-1)]; s.hm=s._haut(name+'HautM'); A,W=np.meshgrid(s.a,s.w,indexing='ij'); s.A,s.W=A,W
        s.ok=mesh_ob(name+'Oberkiefer',s.oben().reshape(-1,3),F); s.uk=mesh_ob(name+'Unterkiefer',s.unten().reshape(-1,3),[f[::-1] for f in F])
        for o,z in((s.ok,1),(s.uk,-1)):
            me=o.data; me.update(); i=(na//2)*nw+2; n=sum((p.normal for p in me.polygons if i in p.vertices),Vector())
            if n.z*z<0: me.flip_normals()
            s._an(o,s.hm,.012); attr(o,'inn',W.ravel()); attr(o,'bog',A.ravel())
        # Rachen, Zaepfchen, Zunge, Backen
        fl=toon(name+'RachenM','#a02850','#4c0c34','#1a0418',rim=.1,brush=.05,line_id=.62); ra=dreh(name+'Rachen',[(.001,-1)]+[(math.cos(b),math.sin(b)) for b in np.linspace(-1.4,1.4,16)]+[(.001,1)],fl,32); ra.data.transform(Matrix.Rotation(rad(90),4,'X')); ra.data.transform(Matrix.Diagonal((1.16,.34,.66,1))); [setattr(p,'vertices',p.vertices[:]) for p in ()]; ra.data.flip_normals(); s._an(ra,None,0); s.ra=ra
        zm=toon(name+'ZungeM','#f0708c','#a83a66','#4c1440',rim=.25,spec=.08,brush=.05,line_id=.64,base_fn=s._zungfarbe); s.NZ=(64,30); n,m=s.NZ; s.zu=mesh_ob(name+'Zunge',s.zunge(0,0,[]).reshape(-1,3),[(j*m+i,j*m+(i+1)%m,(j+1)*m+(i+1)%m,(j+1)*m+i) for j in range(n-1) for i in range(m)]+[tuple(range(m)),tuple((n-1)*m+i for i in range(m))]); fix_normals(s.zu); s._an(s.zu,zm,.008)
        zp=dreh(name+'Zaepfchen',[(.001,.0),(.05,-.02),(.055,-.12),(.085,-.24),(.095,-.32),(.06,-.40),(.001,-.42)],toon(name+'ZaepfM','#ff8aa0','#b8406c','#5a1840',rim=.5,spec=.3,line_id=.66),16); s._an(zp,None,.006); s.zp=zp
        bm_=toon(name+'BackeM','#c0385e','#6e163e','#2e0824',rim=.2,brush=.06,line_id=.63); s.NB=(16,12); n,m=s.NB; s.ba=mesh_ob(name+'Backe',[(0,0,0)]*(2*n*m),[(k*n*m+j*m+i,k*n*m+j*m+i+1,k*n*m+(j+1)*m+i+1,k*n*m+(j+1)*m+i) for k in(0,1) for j in range(n-1) for i in range(m-1)]); s._an(s.ba,bm_,0)
        s._zaehne(); s._augen(); s._hals(); s._haus(); s.setze(0.,{})
    def _an(s,o,mat,kont,frei=False):
        if mat: o.data.materials.append(mat)
        store_rest(o) if 'rest' not in o.data.attributes else None
        if kont: outline(o,kont)
        s.teile.append(o); return o
    # ------------------------------------------------ Formen
    def _feld(s):
        A,W=s.A,s.W; x,y,ax,v=umriss(A); r=np.abs(W); return A,W,x,y,ax,v,r
    def oben(s,lach=0.):
        A,W,x,y,ax,v,r=s._feld(); X_=x*(1-r); Y_=y+(ax-y)*r; au=W<=0; nx,ny=x/W_,np.where(np.abs(A)<.5,-v,0); li=.10*np.exp(-((r-.035)/.050)**2); H=_huelle(Y_); zo=H*(1-(1-r)**2.3)**(1/2.3)
        hub=.10*np.exp(-((Y_+2.72)/.20)**2-((np.abs(X_)-.42)/.17)**2)+.16*np.exp(-((Y_+.55)/.34)**2-((np.abs(X_)-.62)/.30)**2)-.05*np.exp(-((Y_+1.6)/.5)**2-(X_/.25)**2)     # Nuestern, Augenhoecker, Nasenrinne
        nl=-.075*np.exp(-((Y_+2.80)/.065)**2-((np.abs(X_)-.42)/.085)**2); runz=.016*np.sin(Y_*17+np.sin(X_*3))*S3(r,.10,.3)*(1-S3(Y_,-.9,-1.6)); zo=zo+(hub+nl+runz)*S3(r,.10,.35)
        gum=-.085*np.exp(-((r-.095)/.055)**2); gew=.52*S3(r,.17,.80); rille=.018*np.sin(Y_*21)*S3(r,.28,.45)*(1-S3(r,.92,1.)); zi=gum+gew-rille
        ec=.10*(np.abs(A)-.5).clip(0)*lach; k=np.where(au,1,0); Z_=np.where(au,zo,zi)+ec*0; X_=X_+nx*li*np.where(au,1,.3); Y_=Y_+ny*li*np.where(au,1,.3); return np.stack([X_,Y_,Z_],-1)
    def unten(s):
        A,W,x,y,ax,v,r=s._feld(); x=x*.975; X_=x*(1-r); Y_=y*1.0+.05*v+(ax-y)*r; au=W<=0; nx,ny=x/W_,np.where(np.abs(A)<.5,-v,0); li=.085*np.exp(-((r-.06)/.075)**2); zo=-(ZL+.03)*(1-(1-np.clip(r*1.9,0,1))**2.3)**(1/2.3)+.02*np.sin(r*60)*S3(r,.06,.12)*(1-S3(r,.3,.4)); gum=.085*np.exp(-((r-.095)/.055)**2); zi=gum-.36*S3(r,.17,.50); Z_=np.where(au,zo,zi); X_=X_+nx*li*np.where(au,1,.3); Y_=Y_+ny*li*np.where(au,1,.3); Z_=np.maximum(Z_,-ZL+.012); return np.stack([X_,Y_,Z_],-1)
    def zunge(s,t,welle,druck,heb=0.):
        """von hinten nach vorn; Mulden unter den Fuessen"""
        n,m=s.NZ; u=np.linspace(0,1,n); u=1-(1-u)**1.5; y=.45-2.95*u; f=np.interp(u,(0,.15,.5,.8,1),(.80,.95,1.,.92,.70))*np.sqrt(np.clip(1-(np.clip(u-.80,0,1)/.2)**2.2,0.004,1)); b=.86*f; c=np.arange(m)*2*np.pi/m; C,S=np.cos(c),np.sin(c); X_=np.sign(C)*np.abs(C)**.8*b[:,None]; Y_=np.repeat(y[:,None],m,1); zc=.235+.10*np.sin(np.pi*np.clip(u*1.1,0,1))+welle*.05*np.sin(u*8-t*3)+.02*np.sin(t*1.3+u*3)+heb*S3(u,.55,1.)*.35; d=.115*(.35+.65*f); rille=-.045*np.exp(-(X_/.07)**2)*f[:,None]; Z_=zc[:,None]+np.where(S>0,np.abs(S)**.8*d[:,None]+rille*(S>.2),-np.abs(S)**.8*d[:,None]*1.2)
        for px,py,ti in druck: q=np.exp(-(((X_-px)/.13)**2+((Y_-py)/.15)**2)); rg=np.exp(-((np.hypot((X_-px)/.13,(Y_-py)/.15)-1.7)/.5)**2); Z_=Z_-np.where(S>0,1,0)*(ti*q-.35*ti*rg)
        return np.stack([X_,Y_,Z_],-1)
    def zungenhoehe(s,x,y,t,welle=0.,heb=0.):
        P=s.zunge(t,welle,[],heb); m=s.NZ[1]; P=P[:,1:m//2]; d=(P[...,0]-x)**2+(P[...,1]-y)**2; return float(P[...,2].flat[int(np.argmin(d))])
    # ------------------------------------------------ Zaehne
    def _zaehne(s):
        """je Kiefer entlang des Bogens: Mitte Schneidezaehne, dann Hauer, dann Backenzaehne"""
        K=[]                     # (oben?, a, Breite, Hoehe, Art)
        for o,L in((1,[(.050,.27,.30,'s'),(.158,.26,.28,'s'),(.272,.27,.56,'h'),(.390,.25,.27,'b'),(.487,.27,.26,'b'),(.560,.28,.25,'b'),(.632,.28,.24,'b'),(.704,.28,.22,'b')]),(0,[(.045,.24,.25,'s'),(.140,.24,.25,'s'),(.232,.27,.60,'h'),(.345,.25,.25,'b'),(.448,.27,.25,'b'),(.528,.28,.24,'b'),(.602,.28,.23,'b'),(.675,.28,.21,'b')])):
            for a,b,h,k in L: K+=[(o,a,b,h,k),(o,-a,b,h,k)]
        s.ZK=K; R_,N_=11,18; c=np.arange(N_)*2*np.pi/N_; V_=[[],[]]; F=[[],[]]; I=[[],[]]; G=[]
        for i,(o,a,b,h,art) in enumerate(K):
            x,y,ax,v=umriss(np.array([a-.012,a,a+.012])); P=np.array([x[1]*(1-.10)*(1 if o else .975),y[1]+(ax[1]-y[1])*.10+(0 if o else .05*v[1])]); T=np.array([x[2]-x[0],y[2]-y[0]]); T/=np.linalg.norm(T); Q=np.array([T[1],-T[0]]); Q=Q if Q@(P-np.array([0,ax[1]]))>0 else -Q; sg=-1 if o else 1; zz=-.045*1 if o else .045; W3=[]
            for j in range(R_):
                u=j/(R_-1)
                if art=='h': bw=b*(1-.86*u**1.7)*(.92+.16*math.sin(math.pi*min(1,u*1.6))); bd=bw*.98; cu=.16*u*u+.03*u; hz=h*u
                elif art=='s': bw=b*(.86+.16*math.sin(math.pi*min(1,u*1.1)))*(1-max(0,u-.72)**2*5.2); bd=.17*(1-.45*u)*(1-max(0,u-.8)**2*9); cu=.03*u; hz=h*(1-(1-u)**1.25)
                else: bw=b*(.90+.14*math.sin(math.pi*min(1,u*1.15)))*(1-max(0,u-.70)**2*6.); bd=.24*(.94+.1*math.sin(math.pi*u))*(1-max(0,u-.70)**2*6.); cu=.0; hz=h*(1-(1-u)**1.35)
                ex=.72 if art!='h' else .95
                for q in c: X_=np.sign(math.cos(q))*abs(math.cos(q))**ex*bw/2; Y_=np.sign(math.sin(q))*abs(math.sin(q))**ex*bd/2; hh=hz-(.035*math.cos(2*q)*(u>.75)*(u-.75)*4 if art=='b' else 0); p=P+T*X_+Q*(Y_+cu); W3.append((p[0],p[1],zz+sg*(hh-.04)))
            top=np.mean(W3[-N_:],0)+np.array((0,0,sg*(.012 if art!='b' else -.030))); W3.append(tuple(top)); k=1-o; g=len(V_[k]); V_[k]+=W3; I[k]+=[i]*len(W3); F[k]+=[(g+j*N_+m,g+j*N_+(m+1)%N_,g+(j+1)*N_+(m+1)%N_,g+(j+1)*N_+m) for j in range(R_-1) for m in range(N_)]+[(g+(R_-1)*N_+m,g+(R_-1)*N_+(m+1)%N_,g+R_*N_) for m in range(N_)]; G.append((P,T,Q,sg,zz,h))
        s.ZG=G; zm=toon(s.n+'ZahnM','#fff8e4','#cbb0c0','#7a5c88',rim=.35,spec=.35,brush=.03,line_id=.68,base_fn=s._zahnfarbe); s.zo,s.zx=[mesh_ob(s.n+n_,V_[k],F[k]) for k,n_ in((0,'ZaehneO'),(1,'ZaehneU'))]; s.ZI=I
        for o,k in((s.zo,0),(s.zx,1)): fix_normals(o); s._an(o,zm,.007); attr(o,'sauber',np.zeros(len(V_[k]))); attr(o,'gold',np.array([1. if (K[i][0]==1 and abs(K[i][1]-.158)<.001) else 0. for i in I[k]])); attr(o,'tief',np.concatenate([np.r_[np.repeat(np.linspace(0,1,R_),N_),1] for _ in range(len(V_[k])//(R_*N_+1))]))
    def zahn_punkt(s,i,hoch=.6,raus=-1.):
        """Ort auf Zahn i im Kopfraum (Unterkiefer) bzw. Schaedelraum; raus +1 aussen, -1 innen"""
        P,T,Q,sg,zz,h=s.ZG[i]; p=P+Q*raus*.11; return V(p[0],p[1],zz+sg*h*hoch)
    def _zahnfarbe(s,n):
        """schmutzig gelb mit gruenem Belag am Ansatz -> blank; ein Goldzahn"""
        AT=lambda w: n.add('ShaderNodeAttribute',attribute_name=w).outputs['Fac']; at=n.add('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']; ns=n.add('ShaderNodeTexNoise',i={'Vector':at,'Scale':7.,'Detail':4.,'Distortion':.6}).outputs[0]; sa,ti=AT('sauber'),AT('tief'); q=n.math('ADD',n.math('SUBTRACT',ns,.5),n.math('SUBTRACT',n.math('MULTIPLY',sa,1.7),.50)); c=n.mix(n.step(q,.0,.02),hexc('#dcb95a'),hexc('#fff9e8')); g=n.math('ADD',n.math('SUBTRACT',n.math('MULTIPLY',ns,.9),n.math('MULTIPLY',ti,.9)),n.math('MULTIPLY',sa,-1.6)); c=n.mix(n.step(g,.06,.08),c,hexc('#8c9a3e')); c=n.mix(n.step(g,.19,.21),c,hexc('#5b6e34')); return n.mix(AT('gold'),c,hexc('#ffc23c'))
    def _zungfarbe(s,n):
        x,y,z=n.add('ShaderNodeSeparateXYZ',i={0:n.add('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']}).outputs; at=n.add('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']; v=n.add('ShaderNodeTexVoronoi',i={'Vector':at,'Scale':15.}).outputs['Distance']; c=n.mix(n.step(n.math('ABSOLUTE',x),.03,.07,1,0),hexc('#f0708c'),hexc('#c8476e')); return n.mix(n.step(v,.17,.20,.55,0),c,hexc('#ffa6b0'))
    # ------------------------------------------------ Haut
    def _haut(s,nm):
        """moosgruen, Lippe heller, Kehle sandgelb, Tupfen; innen Zahnfleisch und gerillter Gaumen"""
        def fn(n):
            at=n.add('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']; x,y,z=n.add('ShaderNodeSeparateXYZ',i={0:at}).outputs; w=n.add('ShaderNodeAttribute',attribute_name='inn').outputs['Fac']; ns=lambda sc,de=3.,di=0.: n.add('ShaderNodeTexNoise',i={'Vector':at,'Scale':sc,'Detail':de,'Distortion':di}).outputs[0]; no=n.math('SUBTRACT',ns(2.4),.5)
            c=n.mix(n.step(ns(1.3,4.,.6),.46,.54,0,.8),hexc('#5f9a4e'),hexc('#3f7f52')); v=n.add('ShaderNodeTexVoronoi',i={'Vector':at,'Scale':2.3,'Randomness':1.}).outputs['Distance']; c=n.mix(n.step(v,.20,.215,1,0),c,hexc('#23584a')); c=n.mix(n.step(v,.115,.13,1,0),c,hexc('#f0d254')); u_=n.math('ADD',z,n.math('MULTIPLY',no,.22)); c=n.mix(n.step(u_,-.14,-.11,1,0),c,hexc('#e8cf86')); ri=n.math('SINE',n.math('MULTIPLY',z,75.)); c=n.mix(n.math('MULTIPLY',n.step(u_,-.14,-.11,1,0),n.step(ri,.5,.7,0,.35)),c,hexc('#b0894e'))
            li=n.math('ADD',w,n.math('MULTIPLY',no,.05)); c=n.mix(n.step(li,-.085,-.075),c,hexc('#f2b25c')); c=n.mix(n.step(li,-.018,-.008),c,hexc('#e2566e')); ga=n.math('ADD',w,n.math('MULTIPLY',no,.06)); rg=n.math('SINE',n.math('MULTIPLY',y,21.)); g2=n.mix(n.step(rg,.35,.55,0,.55),hexc('#d84a72'),hexc('#a42a58')); g2=n.mix(n.step(y,-.9,.1),g2,hexc('#6e1444')); return n.mix(n.step(ga,.17,.20),c,g2)
        return toon(nm,'#5f9a4e','#2c5a58','#152c40',rim=.45,brush=.07,brush_scale=4,t1=.28,line_id=.58,base_fn=fn)
    # ------------------------------------------------ Augen
    def _augen(s):
        m=mat_new(s.n+'AugeM'); n=NT(m.node_tree); o=n.add('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']; x,y,z=n.add('ShaderNodeSeparateXYZ',i={0:o}).outputs; pu=n.add('ShaderNodeValue'); pu.name='PUP'; pu.outputs[0].default_value=.40; R=lambda a,b: n.math('SQRT',n.math('ADD',n.math('MULTIPLY',a,a),n.math('MULTIPLY',b,b))); r=R(x,z); hi=n.step(y,-.05,.05); r=n.math('ADD',r,n.math('MULTIPLY',hi,5.)); c=n.mix(n.step(r,.80,.83),hexc('#ffb52e'),hexc('#fff6df')); c=n.mix(n.math('MULTIPLY',n.step(r,.74,.77),n.step(r,.80,.83,1,0)),c,hexc('#7a2a20')); c=n.mix(n.math('MULTIPLY',n.step(r,.58,.61),n.step(r,.66,.69,1,0)),c,hexc('#ffe48a')); c=n.mix(n.step(n.math('SUBTRACT',r,pu.outputs[0]),-.01,.01,1,0),c,hexc('#140a22'))
        pk=lambda a,b,q: n.math('MULTIPLY',n.math('LESS_THAN',R(n.math('SUBTRACT',x,a),n.math('SUBTRACT',z,b)),q),n.math('LESS_THAN',y,0.)); c=n.mix(pk(-.22,.28,.17),c,(1,1,1,1)); c=n.mix(pk(.24,-.24,.085),c,(1,1,1,1)); e=n.add('ShaderNodeEmission',i={'Color':c,'Strength':1.06}); n.add('ShaderNodeOutputMaterial',i={0:e.outputs[0]}); a=n.add('ShaderNodeOutputAOV'); a.aov_name='ID'; a.inputs[1].default_value=.16; s.am=m
        s.stm=toon(s.n+'StielM','#7fb85c','#3c7a5a','#1a3a48',rim=.6,brush=.05,line_id=.57,base_fn=lambda n: (lambda y: n.mix(n.step(n.math('SINE',n.math('MULTIPLY',y,26.)),.2,.5,0,.8),hexc('#7fb85c'),hexc('#3f7f52')))(n.add('ShaderNodeSeparateXYZ',i={0:n.add('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']}).outputs[1])); s.au={};s.lid={};s.st={}; mm,nn=9,26; s.NS=(30,14); a_,b_=s.NS
        for q in(1,-1):
            o=dreh(s.n+'Auge'+('l' if q>0 else 'r'),[(.001,-1)]+[(math.cos(b),math.sin(b)) for b in np.linspace(-1.45,1.45,20)]+[(.001,1)],m,40); o.data.transform(Matrix.Rotation(rad(90),4,'X')); s._an(o,None,.035); s.au[q]=o; L=[]
            for j in(1,-1):
                V2=[(-math.cos(math.pi*c)*1.10,-math.sin(math.pi*c)*math.cos(b*math.pi/2)*1.10,math.sin(math.pi*c)*math.sin(b*math.pi/2)*1.10) for b in np.linspace(0,1,mm) for c in np.linspace(0,1,nn)]; l=mesh_ob(f'{s.n}Lid{q}{j}',V2,[(a*nn+c,a*nn+c+1,(a+1)*nn+c+1,(a+1)*nn+c) for a in range(mm-1) for c in range(nn-1)]); md=l.modifiers.new('d','SOLIDIFY'); md.thickness=.09; md.offset=1; s._an(l,s.stm,.035); L.append(l)
            s.lid[q]=L; st=mesh_ob(s.n+'Stiel'+('l' if q>0 else 'r'),[(math.cos(i*6.283/b_)*.1,j*.05,math.sin(i*6.283/b_)*.1) for j in range(a_) for i in range(b_)],[(j*b_+i,j*b_+(i+1)%b_,(j+1)*b_+(i+1)%b_,(j+1)*b_+i) for j in range(a_-1) for i in range(b_)]); fix_normals(st); s._an(st,s.stm,.009); s.st[q]=st
    def _schlauch(s,o,K,R,n,m,auf=(1.,0,0),flach=1.,runz=0.):
        K=np.asarray(K,float); t=np.gradient(K,axis=0); t/=np.linalg.norm(t,axis=1)[:,None]+1e-9; u=np.array(auf,float); ca=np.arange(m)*2*np.pi/m; V_=np.empty((n,m,3),np.float32)
        for j in range(n): u=u-t[j]*(u@t[j]); u/=np.linalg.norm(u)+1e-9; q=np.cross(t[j],u); r=R[j]*(1+runz*math.sin(j*1.9)); V_[j]=K[j]+r*(np.cos(ca)[:,None]*u+flach*np.sin(ca)[:,None]*q)
        netz(o,V_.reshape(-1,3)); return V_
    # ------------------------------------------------ Hals und Haus
    def _hals(s):
        n,m=s.NH=(46,40); s.ha=mesh_ob(s.n+'Hals',[(math.cos(i*6.283/m),j*.1,math.sin(i*6.283/m)) for j in range(n) for i in range(m)],[(j*m+i,j*m+(i+1)%m,(j+1)*m+(i+1)%m,(j+1)*m+i) for j in range(n-1) for i in range(m)]); fix_normals(s.ha); s._an(s.ha,s.hm,0); outline(s.ha,.012); attr(s.ha,'inn',np.full(n*m,-.6)); R=np.array([(math.cos(i*6.283/m)*1.35,.6+j*.085,-math.sin(i*6.283/m)*1.05+.55) for j in range(n) for i in range(m)]); attr(s.ha,'rest',R,'FLOAT_VECTOR')
        # breiter Fuss der Schnecke am Boden unter dem Haus
        V_=[];n2,m2=26,40
        for j in range(n2):
            u=j/(n2-1); y=1.4+6.9*u; b=(1.55+.75*math.sin(math.pi*min(1,u*1.25)))*math.sqrt(max(.003,1-max(0,u-.6)**2/.16)); h=.62*(1-.55*u)*min(1,b)
            for i in range(m2): c=i*2*math.pi/m2; V_.append((math.cos(c)*b*(1+.05*math.sin(y*6)*(math.sin(c)<.1)),y,max(-.35,.10+h*math.sin(c))))
        s.fu=mesh_ob(s.n+'Fuss',V_,[(j*m2+i,j*m2+(i+1)%m2,(j+1)*m2+(i+1)%m2,(j+1)*m2+i) for j in range(n2-1) for i in range(m2)]+[tuple(range(m2)),tuple((n2-1)*m2+i for i in range(m2))]); fix_normals(s.fu); s._an(s.fu,s.hm,.012); attr(s.fu,'inn',np.full(len(V_),-.6))
    def _haus(s):
        """Schneckenhaus: Windungen nach hinten oben, Zacken auf der Schulter, rosa Muendung"""
        nu,nv=420,44; U=np.linspace(0,1,nu); w=U*2*np.pi*6.1; g=np.exp((w-w[-1])*.088); ph=np.arange(nv)*2*np.pi/nv; V_=np.empty((nu,nv,3)); za=np.maximum(0,np.cos(w*4.))**4
        for j in range(nu):
            gg=g[j]; r=1.34*gg; C=np.cos(ph); S=np.sin(ph); sch=np.exp(-((ph-.9)/.36)**2); rr=r*(1+.50*za[j]*sch+.018*np.sin(ph*22)); rad_=.98*gg+rr*C; hh=-2.75*gg+rr*S*1.12; a=w[j]-w[-1]-math.pi*.50; V_[j]=np.stack([rad_*math.cos(a),rad_*math.sin(a),hh],1)
        V_=V_.reshape(-1,3); V_[:,2]+=2.75+.9; F=[(j*nv+i,j*nv+(i+1)%nv,(j+1)*nv+(i+1)%nv,(j+1)*nv+i) for j in range(nu-1) for i in range(nv)]
        o=mesh_ob(s.n+'Haus',V_,F); fix_normals(o)
        def fn(n):
            a=n.add('ShaderNodeAttribute',attribute_name='uh').outputs['Vector']; u,v,_=n.add('ShaderNodeSeparateXYZ',i={0:a}).outputs; at=n.add('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']; ns=lambda sc,de=3.: n.add('ShaderNodeTexNoise',i={'Vector':at,'Scale':sc,'Detail':de}).outputs[0]; l=n.math('SINE',n.math('ADD',n.math('MULTIPLY',v,44.),n.math('MULTIPLY',ns(1.5),6.))); q=n.math('SINE',n.math('ADD',n.math('MULTIPLY',u,290.),n.math('MULTIPLY',ns(1.1),5.))); c=n.mix(n.step(q,.1,.3,0,.85),hexc('#ffd9b0'),hexc('#f08a6a')); c=n.mix(n.step(l,.62,.75,0,.6),c,hexc('#b8485e')); c=n.mix(n.step(ns(.9,4.),.60,.63,0,.8),c,hexc('#7fae72')); return c
        m=toon(s.n+'HausM','#ffd9b0','#a85a78','#4c2450',rim=.45,brush=.10,brush_scale=3,line_id=.50,base_fn=fn); attr(o,'uh',np.stack([np.repeat(U,nv),np.tile(np.arange(nv)/nv,nu),np.zeros(nu*nv)],1),'FLOAT_VECTOR'); s._an(o,m,.016); s.hs=o
        o.data.transform(Matrix.Scale(1.42,4)); M=T_(.1,5.0,-.55)@Matrix.Rotation(rad(-28),4,'X')@Matrix.Rotation(rad(-14),4,'Y')@Matrix.Rotation(rad(0),4,'Z'); o.data.transform(M); o.data.update(); store_rest(o)
    # ------------------------------------------------ je Bild
    def setze(s,t,k,M=None):
        M=M or Matrix(); s.k=k; au=float(k.get('auf',40.)); B=M@T_(0,-k.get('vor',0.),k.get('heb',0.)); at_=.012*math.sin(t*1.7); s.B=B; G=V(0,.05,ZL+.05); s.O=B@T_(*G)@Matrix.Rotation(rad(-au),4,'X')@T_(*-G)@T_(0,0,ZL+.03); s.U=B@T_(0,0,ZL)@Matrix.Rotation(rad(k.get('unt',0.)),4,'X')
        s.ok.matrix_world=s.O; s.zo.matrix_world=s.O; s.uk.matrix_world=s.U; s.zx.matrix_world=s.U; s.ra.matrix_world=B@T_(0,.42,ZL+.33+.12*au/46)@Matrix.Rotation(rad(-au*.45),4,'X'); s.zp.matrix_world=B@T_(0,-.02,ZL+.55+.95*math.sin(rad(au))*.42)@Matrix.Rotation(rad(7*math.sin(t*2.3)-8),4,'X')@Matrix.Rotation(rad(5*math.sin(t*1.7)),4,'Y'); s.zu.matrix_world=B@T_(0,0,.02); netz(s.zu,s.zunge(t,k.get('zunge',0.),k.get('druck',[]),k.get('zheb',0.)).reshape(-1,3))
        sa=k.get('sauber')
        if sa is not None: sa=np.asarray(sa,float); attr(s.zo,'sauber',sa[s.ZI[0]]); attr(s.zx,'sauber',sa[s.ZI[1]])
        # Backen: Haut zwischen den Lippen hinten
        n,m=s.NB; Q=[]
        for q in(1,-1):
            a=q*np.linspace(.58,1.,n); x,y,ax,v=umriss(a)
            for j in range(n):
                o_=s.O@V(x[j]*.97,y[j],0); u_=s.U@V(x[j]*.95,y[j],0); tie=1-j/(n-1)
                for i in range(m): z=i/(m-1); p=o_.lerp(u_,z); b=math.sin(math.pi*z); d=(o_-u_).length; p.x-=q*b*.10*(1+tie); p.y+=b*d*(.15+.95*tie); Q.append(tuple(p))
        netz(s.ba,Q)
        # Hals: vom Hinterkopf zum Haus
        n,m=s.NH; h=s.B@Matrix.Rotation(0,4,'X'); a0=s.B@V(0,.34,.86+.26*au/45); r0=M@V(0,3.9,1.45); d=V(0,1,.10-.25*au/45).normalized(); u=np.linspace(0,1,n)[:,None]; p0=np.array(a0); p1=p0+np.array(d)*1.3; p3=np.array(r0); p2=p3-np.array((0,1.1,-.1)); K=p0*(1-u)**3+3*p1*u*(1-u)**2+3*p2*u*u*(1-u)+p3*u**3; R=np.interp(u[:,0],(0,.03,.07,.25,.6,1.),(.80,1.02,1.20,1.42,1.45,1.30))*(1+.012*math.sin(t*1.7)); s._schlauch(s.ha,K,R,n,m,(1,0,0),.80,.030)
        # Stielaugen
        au_=au/46.; bl=k.get('blick'); li=k.get('lid',0.); bo=k.get('boese',0.); gr=.285*(1+.10*k.get('staun',0.)); s.am.node_tree.nodes['PUP'].outputs[0].default_value=.26+.34*k.get('weit',.5); ST=k.get('stiel',{}); s.AO={}
        for q,nm in((1,'l'),(-1,'r')):
            f=s.O@V(q*.62,-.55,1.02); n0=(s.O.to_3x3()@V(q*.25,-.05,1)).normalized(); e=ST.get(nm) or (q*(.95+.72*au_),-1.55-.42*au_,2.35+.35*au_); E=s.B@V(e[0]+.03*math.sin(t*1.3+q),e[1]+.03*math.sin(t*1.1+q*2),e[2]+.035*math.sin(t*1.6+q)); u=np.linspace(0,1,s.NS[0])[:,None]; p0,p3=np.array(f-n0*.15),np.array(E); D=np.linalg.norm(p3-p0); p1=p0+np.array(n0)*D*.55; p2=p3+np.array((-q*.10*D*.4,.22*D,-.30*D)); K=p0*(1-u)**3+3*p1*u*(1-u)**2+3*p2*u*u*(1-u)+p3*u**3; s._schlauch(s.st[q],K,np.interp(u[:,0],(0,.12,.5,.85,1.),(.22,.150,.115,.125,.17)),*s.NS); z=Vector(bl) if bl is not None else E+V(0,-5,-.6); d=(z-E).normalized(); d=Vector(d); xx=d.cross(V(0,0,1)).normalized()*1.; up=xx.cross(d).normalized(); R_=Matrix((xx,-d,up)).transposed().to_4x4(); R_.translation=E; S=Matrix.Diagonal((gr,gr,gr,1)); s.au[q].matrix_world=R_@S; s.AO[q]=E; nei=Matrix.Rotation(rad(-q*(22*bo-12*k.get('traurig',0))),4,'Y'); lo=78-116*min(1,li+.42*bo); lu=-74+40*min(1,li*1.05+.3*bo); s.lid[q][0].matrix_world=R_@nei@Matrix.Rotation(rad(-lo),4,'X')@S; s.lid[q][1].matrix_world=R_@Matrix.Rotation(rad(-lu),4,'X')@S@Matrix.Diagonal((.97,.97,-.97,1))
        return s
if __name__=='__main__':
    import cv2,time; t0=time.time(); sc=bpy.context.scene
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    setup((432,768),1,'#7a90b8',.60); S=Maul(); print('GEBAUT',round(time.time()-t0),sum(len(o.data.polygons) for o in S.teile),flush=True); sun((50,0,30),3.0,'#ffe8c0'); k_=sun((-60,0,-24),2.2,'#a8e0ff',name='Kante'); k_.data.use_shadow=False; B=mesh_ob('B',[(-30,-30,0),(30,-30,0),(30,30,0),(-30,30,0)],[(0,1,2,3)]); B.data.materials.append(toon('BM','#e8c878','#a8805a','#5a4058')); store_rest(B); R=[]
    for i,(k,l,z,f) in enumerate([(dict(auf=46),(-1.0,-5.2,1.35),(.2,-1.5,1.3),24),(dict(auf=30,vor=1.2),(13,-3,3.5),(0,2,2.),26),(dict(auf=5,lid=.3),(-8,13,6),(0,4,2),26),(dict(auf=16,boese=.6),(5,-8,7),(0,2.,2.),22)]):
        S.setze(1.+i,k); kamera(V(*l),V(*z),f); sc.render.film_transparent=False; sc.render.image_settings.file_format='PNG'; sc.render.filepath=f'/dev/shm/pm{i}.png'; bpy.ops.render.render(write_still=True); (bpy.ops.render.render(write_still=True) if i==0 else 0); R.append(cv2.imread(f'/dev/shm/pm{i}.png')); print('BILD',i,round(time.time()-t0),flush=True)
    cv2.imwrite(sys.argv[1],np.hstack(R)); print('FERTIG',round(time.time()-t0)); os._exit(0)
