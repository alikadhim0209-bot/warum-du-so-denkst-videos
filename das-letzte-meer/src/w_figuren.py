"""Film „Der Wasserdieb“: Nio (jung, schmal, rissige Lippen) und sein Eimer mit Wasser"""
from d_figuren import *
from n_figuren import Beiseite, MARA
NIO=dict(nr=401,name='Nio',stil='locken',seed=11,haar=('#a8663e','#5c3034','#2a1626','#e8a868','#ffe0b0'),kappe='#5c3034',haut=('#d99f78','#9c5f54','#4a2838'),
 form=dict(w=FI.kin(.86,.90),np={.225:0,.243:.010,.257:.027,.270:.039,.285:.039,.315:.029,.36:.018,.41:.010,.46:.004,.51:.001,.55:0},ns={.225:.034,.255:.033,.275:.028,.30:.023,.36:.020,.44:.022,.55:.030},lip=.010,hohl=.012,wange=.006,kinn=.004),
 auge=dict(xi=.050,xo=.238,hu=.064,hl=.032,zi=.400,zo=.424,iris=(.046,.057),farbe=('#0c3a3a','#2cb0a0','#d8fff0'),wimper=.0135,ecke=.016,spitzen=2,licht=1.3,iz=.001,pupille=.36),braue=dict(P=((.050,.516),(.108,.530),(.178,.528),(.246,.502)),d=.022,farbe='#7a4838',zacken=3),hoehle=.20,nase=.6,
 mund=dict(P=((-.044,.1490),(-.022,.1515),(0,.1500),(.022,.1515),(.044,.1490)),d=.0052,lippe=.55),
 # Staub auf Nase und Wangen, Sommersprossen, rissige Lippen
 vorher=[FI.flaechen([[(.120,.330),(.190,.340),(.250,.322),(.235,.290),(.170,.280),(.120,.300)]],'#c26a54',.34,True,None,.010),FI.flaechen([[(-.040,.1500),(-.014,.1600),(0,.1575),(.014,.1600),(.040,.1500),(.018,.1335),(0,.1310),(-.018,.1335)]],'#c98474',.60,False,None,.0020)],
 nachher=[FI.linien([[(-.022,.1545),(-.020,.1455)],[(-.006,.1560),(-.008,.1450)],[(.012,.1555),(.011,.1440)],[(.026,.1530),(.024,.1462)],[(-.013,.1420),(-.011,.1345)],[(.006,.1410),(.005,.1335)]],'.0024' and .0022)]+[FI.linien([[(x,z),(x+.0035,z-.001)] for x,z in((.060,.300),(.082,.312),(.104,.298),(.126,.318),(.150,.302),(.094,.284),(.172,.316),(.040,.312))],.0034)])
KL_NIO=dict(aermel=('#8f7a60','#4b3c46','#211a2b'),weste=('#3f5f6a','#22344a','#101828'),hose=('#5a4a44','#30263a','#171222'),stiefel=('#6a4a34','#33222c','#160f18'),binde=('#d8c8ac','#8c7a84','#483c52'),saum=.52)
def nio(stil=None):
  with Beiseite():
    sp={**NIO,**(dict(stil=stil) if stil else {})}; m=Mensch('Nio',sp,KL_NIO,dict(weight=.45,muscle=.25,height=.88,age=.25)); schal(m,('#c8503a','#6a2636','#2e1222'),1.565,(.112,.108),.026,3,7); m.mass=.95
    flicken(m); return m
def flicken(m):
    """aufgenaehte Flicken auf Weste und Hose (Farbe im Stoff, mit Stichen)"""
    for nm,L in(('Nio_Weste',((.09,-.13,1.22,.050,'#b0803e'),(-.10,.12,1.36,.055,'#8c4a3e'))),('Nio_Hose',((.115,-.07,.62,.050,'#4f6a72'),(-.13,-.05,.78,.045,'#8a6a44')))):
        o=bpy.data.objects.get(nm)
        if not o: continue
        n=NT(o.data.materials[0].node_tree); at=n.add('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']
        for x,y,z,r,c in L:
            d=n.add('ShaderNodeVectorMath',operation='SUBTRACT',i={0:at,1:(x,y,z)}).outputs[0]; s_=n.add('ShaderNodeSeparateXYZ',i={0:d}); a=n.math('MAXIMUM',n.math('ABSOLUTE',s_.outputs[0]),n.math('ABSOLUTE',s_.outputs[2])); k=n.math('MULTIPLY',n.step(a,r*.94,r,1,0),n.step(n.math('ABSOLUTE',s_.outputs[1]),.07,.08,1,0)); ra=n.math('MULTIPLY',n.step(n.math('ABSOLUTE',n.math('SUBTRACT',a,r*.84)),.0022,.0036,1,0),n.step(n.math('SINE',n.math('MULTIPLY',n.math('ADD',s_.outputs[0],s_.outputs[2]),420.)),.0,.1,0,1)); ra=n.math('MULTIPLY',ra,k)
            for e in [q for q in n.n if q.type=='EMISSION']:
                cc=e.inputs[0]
                if cc.links: a0=cc.links[0].from_socket; n.l.new(n.mix(ra,n.mix(k,a0,n.mix(.62,a0,hexc(c),'MIX')),hexc('#e8d8b0')),cc)
ER,EH=.152,.27                                       # Eimer: Halbmesser oben, Hoehe
class Eimer:
    """Holzeimer aus Dauben mit Eisenreifen, Henkel, Wasser mit eigener Traegheit. Eigener Raum: Mitte des Bodens = 0, z hoch"""
    def __init__(s):
        s.e=leer('EimerAnker'); O=[]; n=14; hz=[wood(f'EHolz{k}',*c,6.) for k,c in enumerate((('#8a6446','#4a3440','#211826'),('#76543e','#3e2b38','#1b1422'),('#9a7250','#553c44','#281c2a')))]
        for i in range(n):                           # Dauben mit kleinen Fugen und unterschiedlicher Laenge
            a0,a1=2*math.pi*(i+.035)/n,2*math.pi*(i+.965)/n; V_=[]; zt=EH+.004*math.sin(i*5.1); m=5; Zs=np.linspace(0,1,7)
            for u in Zs:
                z=u*zt; r=.120+(ER-.120)*u
                for k in range(m+1): a=a0+(a1-a0)*k/m; V_.append((math.cos(a)*r,math.sin(a)*r,z))
                for k in range(m+1): a=a1+(a0-a1)*k/m; V_.append((math.cos(a)*(r-.013),math.sin(a)*(r-.013),z))
            w=2*(m+1); F_=[(j*w+k,j*w+(k+1)%w,(j+1)*w+(k+1)%w,(j+1)*w+k) for j in range(6) for k in range(w)]+[tuple(range(w))[::-1],tuple(6*w+k for k in range(w))]; o=mesh_ob('Daube',V_,F_,False); o.data.materials.append(hz[(i*7)%3]); O.append(o)
        O.append(dreh('EBoden',[(.001,.022),(.108,.022),(.108,.030),(.001,.030)],hz[1],24)); ei=toon('EEisen','#7d8398','#353a52','#12142a',brush=.28,brush_scale=14,rim=.8,spec=.5,line_id=.36)
        for z,hh in((.045,.024),(.205,.024)):
            r0,r1=.120+(ER-.120)*z/EH,.120+(ER-.120)*(z+hh)/EH; O.append(dreh('EReif',[(r0+.0005,z),(r0+.0055,z+.001),(r1+.0055,z+hh-.001),(r1+.0005,z+hh)],ei,40))
            for a in(.3,1.9,3.5,5.1): q=uvk(.0045,8,6); q.data.materials.append(ei); bewegt(q,T_(math.cos(a)*(r0+.0065),math.sin(a)*(r0+.0065),z+hh/2)); O.append(q)
        for sx in(1,-1): O.append(bewegt(dreh('EOese',[(.004,-.006),(.015,-.005),(.015,.005),(.004,.006)],ei,12),T_(sx*(ER+.006),0,EH-.012)@Matrix.Rotation(rad(90),4,'Y')))
        [store_rest(o) for o in O]; s.o=join(O,'NioEimer'); fix_normals(s.o) if False else None; outline(s.o,.0022); s.o.parent=s.e
        r=ER+.006; P=[(math.cos(a)*r,math.sin(a)*(r+.02),0) for a in np.linspace(0,math.pi,22)]; s.h=rohr(P,.0042,ei,7,'NioHenkel'); store_rest(s.h); outline(s.h,.0014); s.h.parent=s.e; s.h.matrix_basis=T_(0,0,EH-.012)@Matrix.Rotation(rad(-76),4,'X')
        s.wm=wasserstoff('EWasser','#123c5e','#2a7fa0','#79dbe2','#f4ffff',1.1,(1.,1.,1.),9.,.9); nr,na=9,40; s.nr,s.na=nr,na; V_=[(0,0,0)]+[(0,0,0)]*(nr*na); F_=[(0,1+k,1+(k+1)%na) for k in range(na)]+[(1+(j-1)*na+k,1+j*na+k,1+j*na+(k+1)%na,1+(j-1)*na+(k+1)%na) for j in range(1,nr) for k in range(na)]; s.w=mesh_ob('NioWasser',V_,F_); s.w.data.materials.append(s.wm); s.w.parent=s.e
        R=np.concatenate([[0.],np.repeat((np.arange(1,nr+1)/nr),na)]); A=np.concatenate([[0.],np.tile(2*np.pi*np.arange(na)/na,nr)]); s.X,s.Y=R*np.cos(A),R*np.sin(A); s.RR=R; attr(s.w,'rest',np.stack([s.X*.15,s.Y*.15,R*0],1),'FLOAT_VECTOR'); s.w.data.shade_smooth()
    def setze(s,M,neig=(0.,0.),voll=.72,t=0.,wild=0.):
        """M Lage des Eimers, neig = Neigung der Flaeche (dz/dx, dz/dy) im Eimerraum, voll 0..1, wild: Wellen"""
        s.e.matrix_world=M; s.w.hide_render=s.w.hide_viewport=voll<.04
        z0=.030+(EH-.040)*voll; r=.120+(ER-.120)*z0/EH-.0135; x,y=s.X*r,s.Y*r; z=z0+neig[0]*x+neig[1]*y+wild*(.006*np.sin(x*60+t*13)+.005*np.sin(y*52-t*11)+.004*np.sin(np.hypot(x,y)*90-t*17))+.0012*np.sin(np.hypot(x,y)*110-t*9); z=np.clip(z,.032,EH-.004); rr=(.120+(ER-.120)*z/EH-.0135)/r; netz(s.w,np.stack([x*rr,y*rr,z],1)); attr(s.w,'schaum',np.clip((s.RR-.93)*9,0,1)*.55+wild*.25*(s.RR>.6))
def netz(o,V): o.data.vertices.foreach_set('co',np.asarray(V,np.float32).ravel()); o.data.update()
def uvk(r,n=8,m=6):
    V_=[(0,0,r)]
    for i in range(1,m): a=math.pi*i/m; V_+=[(r*math.sin(a)*math.cos(2*math.pi*j/n),r*math.sin(a)*math.sin(2*math.pi*j/n),r*math.cos(a)) for j in range(n)]
    V_.append((0,0,-r)); F=[(0,1+j,1+(j+1)%n) for j in range(n)]+[(1+i*n+j,1+(i+1)*n+j,1+(i+1)*n+(j+1)%n,1+i*n+(j+1)%n) for i in range(m-2) for j in range(n)]; k=1+(m-2)*n; F+=[(len(V_)-1,k+(j+1)%n,k+j) for j in range(n)]; return mesh_ob('Kugel',V_,F)
