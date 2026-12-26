"""20 Doppelwaffen aus der Welt des letzten Meeres. waffen.py NR [gross] -> out/w<NR>.jpg
Bauteile liegen in der x-z-Ebene, Griff entlang z; danach wird gespiegelt, gekreuzt und auf Bildgroesse gebracht."""
from schwert import *
RX=Matrix.Rotation(math.pi/2,4,'X'); RY=lambda a: Matrix.Rotation(math.radians(a),4,'Y'); T_=lambda x=0,y=0,z=0: Matrix.Translation((x,y,z)); ID=Matrix.Identity(4)
def dreh(profil,mat,M=ID,seg=24):
    V=[];F=[]; profil=sorted(profil) if profil[0][0]>profil[-1][0] else profil
    for z,r in profil: V+=[M@Vector((math.cos(2*math.pi*i/seg)*r,math.sin(2*math.pi*i/seg)*r,z)) for i in range(seg)]
    for k in range(len(profil)-1):
        for i in range(seg): F.append((k*seg+i,k*seg+(i+1)%seg,(k+1)*seg+(i+1)%seg,(k+1)*seg+i))
    F+=[tuple(range(seg-1,-1,-1)),tuple(range((len(profil)-1)*seg,len(profil)*seg))]; o=mesh_ob('Dreh',V,F); o.data.materials.append(mat); fix_normals(o); return o
def rohr(K,r,mat,seg=14,flach=1.0,n=60,glatt=True,quer=(0,1,0),mod=None):
    """Schlauch entlang einer Kurve; seg=4 ergibt eine Klinge mit Grat; mod(t,winkel) verformt den Querschnitt"""
    K=np.array([(p[0],0,p[1]) if len(p)==2 else p for p in K],float); C=kurve(K,n) if len(K)>2 else np.linspace(K[0],K[1],n); T=np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; t=np.linspace(0,1,n)
    R=r(t) if callable(r) else np.interp(t,np.linspace(0,1,len(np.atleast_1d(r))),np.atleast_1d(r)); S=np.cross(T,np.array(quer,float)); S/=np.linalg.norm(S,axis=1)[:,None]; U=np.cross(S,T); V=[]
    for i in range(n):
        for a in range(seg): w=2*math.pi*a/seg; q=max(R[i],.0005)*(mod(t[i],w) if mod else 1); V.append(tuple(C[i]+S[i]*math.cos(w)*q+U[i]*math.sin(w)*q*flach))
    F=[(i*seg+a,i*seg+(a+1)%seg,(i+1)*seg+(a+1)%seg,(i+1)*seg+a) for i in range(n-1) for a in range(seg)]+[tuple(range(seg-1,-1,-1)),tuple(range((n-1)*seg,n*seg))]
    o=mesh_ob('Rohr',V,F,glatt); o.data.materials.append(mat); fix_normals(o); return o
def zacke(p,q,b,h,mat,krumm=(0,0),n=14):   # spitzer Zahn / Dorn mit Grat
    p,q=np.array(p,float),np.array(q,float); return rohr([p,(p+q)/2+np.array(krumm),q],lambda t: b*(1-t**1.5)+.0004,mat,4,h/b,n,False)
def klinge(vorne,hinten,w,d,mat,edge,loecher=()):
    """vorne: Schneide von unten bis zur Spitze, hinten: Ruecken von der Spitze zurueck"""
    vorne,hinten=np.array(vorne,float),np.array(hinten,float); n=len(vorne); W=np.interp(np.linspace(0,1,n),np.linspace(0,1,len(w)),w); m=hinten.mean(0); s=1 if np.linalg.norm(einwaerts(vorne,W)-m,axis=1).mean()<np.linalg.norm(einwaerts(vorne,-W)-m,axis=1).mean() else -1; inn=einwaerts(vorne,W*s)
    O=[flaeche('Blatt',[np.concatenate([inn,hinten])]+[np.array(l) for l in loecher],d,min(.0035,d*.3),mat)]; V=[];F=[]
    for i in range(n): o_,q=vorne[i],inn[i]; h=min(d*.92,W[i]*.55); mi=o_*.42+q*.58; V+=[(o_[0],0,o_[1]),(mi[0],-h*.62,mi[1]),(q[0],-h,q[1]),(q[0],h,q[1]),(mi[0],h*.62,mi[1])]
    F=[(i*5+a,i*5+(a+1)%5,(i+1)*5+(a+1)%5,(i+1)*5+a) for i in range(n-1) for a in range(5)]+[(4,3,2,1,0),tuple((n-1)*5+a for a in range(5))]; o=mesh_ob('Schneide',V,F,False); o.data.materials.append(edge); fix_normals(o); return O+[o]
def streifen(K,w,d,mat,n=40):   # flaches Band in der Ebene
    C=kurve(K,n) if len(K)>2 else np.linspace(K[0],K[1],n); T=np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; N=np.stack([-T[:,1],T[:,0]],1); W=np.interp(np.linspace(0,1,n),np.linspace(0,1,len(np.atleast_1d(w))),np.atleast_1d(w))[:,None]; return flaeche('Streifen',[np.concatenate([C+N*W/2,(C-N*W/2)[::-1]])],d,min(.002,d*.25,float(W.min())*.2),mat)
def ring_platte(R,b,d,mat,M=(0,0),seg=72): a=np.linspace(0,2*np.pi,seg,endpoint=False); k=lambda r: np.stack([M[0]+np.cos(a)*r,M[1]+np.sin(a)*r],1); return flaeche('Ring',[k(R+b),k(R-b)[::-1]],d,min(.005,b*.3,d*.3),mat)
def kugel(p,r,mat,M=None): return dreh([(r*math.sin(a),max(.0005,r*math.cos(a))) for a in np.linspace(-math.pi/2,math.pi/2,13)],mat,T_(*p)@(M or ID))
def bewege(O,M):
    for o in O:
        o.data.transform(M)
        if M.determinant()<0: o.data.flip_normals()
    return O
def leucht(name,f,wasser=False):
    """leuchtendes Meer (waagerecht im Bild) oder Glut; f=(tief,mitte,hell,licht); ZO/ZU = Hoehe im Bild"""
    m=mat_new(name); n=NT(m.node_tree); M=n.math; g=n.add('ShaderNodeNewGeometry'); xyz=n.add('ShaderNodeSeparateXYZ',i={0:g.outputs['Position']}); x,z=xyz.outputs[0],xyz.outputs[2]; v={}
    for k,w in(('ZO',1.),('ZU',-1.)): q=n.add('ShaderNodeValue'); q.name=k; q.outputs[0].default_value=w; v[k]=q.outputs[0]
    wl=M('ADD',M('MULTIPLY',M('SINE',M('MULTIPLY',x,34)),.010),M('MULTIPLY',M('SINE',M('MULTIPLY',x,61)),.005)); t=M('DIVIDE',M('ADD',M('SUBTRACT',v['ZO'],z),wl),M('SUBTRACT',v['ZO'],v['ZU'])); c=hexc(f[0])
    for lo,hi,col in((.80,.74,f[1]),(.46,.40,f[2])): c=n.mix(n.step(t,hi,lo,1,0),c,hexc(col))
    nz=n.add('ShaderNodeTexNoise',i={'Vector':g.outputs['Position'],'Scale':7.0,'Detail':1.0}).outputs[1]; ve=n.add('ShaderNodeVectorMath',operation='ADD',i={0:g.outputs['Position'],1:n.add('ShaderNodeVectorMath',operation='SCALE',i={0:nz,3:.10}).outputs[0]}).outputs[0]; vo=n.add('ShaderNodeTexVoronoi',feature='DISTANCE_TO_EDGE',i={'Vector':ve,'Scale':10.0}).outputs[0]; c=n.mix(n.step(vo,.055,.025,0,.75),c,hexc(f[3]))
    if wasser: c=n.mix(n.step(t,.185,.175,0,1),c,(1,1,1,1)); c=n.mix(n.step(t,.150,.140,0,1),c,hexc('#12304a'))
    n.add('ShaderNodeOutputMaterial',i={0:n.add('ShaderNodeEmission',i={'Color':c,'Strength':1.06}).outputs[0]}); av=n.add('ShaderNodeOutputAOV'); av.aov_name='ID'; av.inputs[1].default_value=.95; return m
TUERKIS=('#063a68','#0f8fae','#1cc0c8','#a8fff4'); ORANGE=('#7a1c10','#d8481a','#ff9a2a','#ffe9a0'); VIOLETT=('#2c0f5e','#6a2ad0','#a860ff','#ecd0ff'); ROT=('#4a0616','#b01426','#f0403a','#ffc0a0'); GRUEN=('#0a3a2a','#128a50','#3fe07a','#d8ffd0'); ROSA=('#6a1a5a','#d0449a','#ff86c0','#ffe0f0')
class Teile:
    def __init__(s):
        s.st=metal('Stahl','#56637a','#2a334a','#10131f',.22,.12,scale=.8); s.ka=metal('Schneide','#dfe7ee','#7f8ca8','#2f3650',.0,.55); s.br=metal('Gold','#dca443','#7d4a22','#2f1a18',.05,.9); s.ho=cloth_mat('Holz','#84503a','#43242a','#1c0e14',1.4,.5,.7,.5,'#4a2a20'); s.wr=cloth_mat('Tau','#dccfb8','#8d7c80','#4c3f55'); s.le=cloth_mat('Leder','#4a3230','#261820','#100a10',1.4,.5,.7,.4,'#2a1a1c'); s.kn=cloth_mat('Knochen','#f1e7d2','#b0958c','#5c4552',1.2,.5,.65,.28,'#cdb79c'); s.ro=cloth_mat('RotTau','#c8283a','#6a1428','#2a0816',1.0,.5,.7,.35,'#8a1a2a')
    def griff(s,z0,z1,r=.018,mat=None,dick=.0035,kern=None):
        O=[dreh([(z0,r*.94),(z1,r*.94)],kern or s.st)]; L=z1-z0; g=max(3,int(L/.034)); nn=g*14+1; P=[];N=[]
        for i in range(nn): a=2*math.pi*g*i/(nn-1); d=Vector((math.cos(a),math.sin(a),0)); P.append(d*r+Vector((0,0,z0+.012+(L-.024)*i/(nn-1)))); N.append(d)
        return O+[band('Wicklung',P,N,Vector((0,0,1)),L/g*1.12,dick,False,mat or s.wr)]
    def knauf(s,z,r=.03,ring=True): O=[dreh([(z-.050,r*.45),(z-.044,r*.85),(z-.026,r*1.05),(z-.010,r*.90),(z,r*.66)],s.br)]; return O+([torus('KR',T_(0,0,z-.068)@RX,r*.70,r*.20,s.st,1,1,24,8)] if ring else [])
    def reif(s,z,r,h=.012,mat=None,M=ID): return dreh([(z-h,r*.90),(z-h*.8,r),(z+h*.8,r),(z+h,r*.90)],mat or s.br,M)
    def kette(s,K,L=.050,W=.034,r=.0068,mat=None): C=kurve([(p[0],0,p[1]) if len(p)==2 else p for p in K],80); g=float(np.linalg.norm(np.diff(C,axis=0),axis=1).sum()); L=(g-1e-4)/(.8*max(2,round(g/(.8*L)))); return chain('Kette',[Vector(p) for p in C],mat or s.st,L,W,r)
    def anker(s,z,g=1.0,mat=None,dicke=.016):   # Ankerkopf: Scheitel bei z, Arme biegen nach unten zurueck
        O=[]
        for q in(1,-1): O.append(streifen([(0,z),(q*.09*g,z-.012*g),(q*.165*g,z-.062*g),(q*.200*g,z-.150*g)],[.050*g,.046*g,.034*g,.018*g],dicke,mat or s.st)); O+=klinge([(q*.150*g,z-.150*g),(q*.176*g,z-.200*g),(q*.212*g,z-.275*g)],[(q*.212*g,z-.275*g),(q*.238*g,z-.185*g),(q*.262*g,z-.115*g),(q*.200*g,z-.140*g)],[.012*g,.016*g,.003*g],dicke*.8,mat or s.st,s.ka)
        return O
def paar(O,a,zp=0,dx=0,dz=0,dy=.035,name='Waffe'):
    """ein Stueck -> gekreuztes Paar (rechts gespiegelt)"""
    A=join(O,name+'_A'); B=A.copy(); B.data=A.data.copy(); bpy.context.scene.collection.objects.link(B); M=T_(-dx,-dy,dz)@RY(a)@T_(0,0,-zp); bewege([A],M); bewege([B],Matrix.Scale(-1,4,(1,0,0))@T_(0,2*dy,0)@M); return [A,B],lambda x,z: (lambda p:((p.x,p.y,p.z),(-p.x,p.y+2*dy,p.z)))(M@Vector((x,0,z)))
hk=lambda z,g,x0,tief=.10: np.array([*kurve([(x0,z+.13*g),(x0+.035*g,z+.118*g),(x0+.082*g,z+.070*g),(x0+tief*g,z-.012*g),(x0+tief*.97*g,z-.045*g)],14),*kurve([(x0+tief*.97*g,z-.045*g),(x0+.078*g,z+.012*g),(x0+.045*g,z+.022*g),(x0+.016*g,z-.012*g),(x0,z-.065*g)],12)[1:]])
# ------------------------------------------------------------------ Waffen
def w1(T):
    g=leucht('Glut',TUERKIS,True); O=T.griff(-.36,-.03,.040)+[dreh([(-.41,.012),(-.40,.034),(-.375,.047),(-.355,.047)],T.st),T.reif(-.36,.050),T.reif(-.02,.053,.016),dreh([(-.01,.037),(.30,.037)],g),T.reif(.145,.049,.008),T.reif(.305,.053,.016),dreh([(.31,.047),(.345,.047),(.372,.030),(.384,.012)],T.st),torus('Oe',T_(0,0,.398)@RX,.021,.0068,T.st,1,1,24,8)]
    for i in range(6): a=i*math.pi/3+.26; O.append(rohr([(math.cos(a)*.0415,math.sin(a)*.0415,-.02),(math.cos(a)*.0415,math.sin(a)*.0415,.31)],.0062,T.st,8,1,4))
    P,o=paar(O,34,-.06); a,b=o(0,.42); return P+[T.kette([a,(a[0]*.86,0,a[2]+.17),(0,0,a[2]+.27),(b[0]*.86,0,b[2]+.17),b])]
def w2(T):
    O=T.griff(-.34,.02,.026,T.ro)+[dreh([(-.36,.024),(-.345,.036),(-.33,.030)],T.br),torus('Oe',T_(0,0,-.378)@RX,.020,.0066,T.st,1,1,24,8),dreh([(.02,.026),(.10,.031),(.20,.029),(.36,.027)],T.ho),T.reif(.03,.036),T.reif(.22,.036),T.reif(.345,.038,.016),dreh([(.36,.026),(.40,.030),(.425,.020),(.432,.006)],T.st)]+T.anker(.405,1.0)
    P,o=paar(O,39,-.17); a,b=o(0,-.40); return P+[T.kette([a,(a[0]*1.25,0,a[2]-.12),(0,0,a[2]-.23),(b[0]*1.25,0,b[2]-.12),b])]
def w3(T):
    g=leucht('Glut',ROT); O=[rohr([(0,-.36),(.006,-.1),(-.004,.15),(0,.36)],lambda t: .034+.020*np.exp(-((t-.02)/.05)**2)+.022*np.exp(-((t-.98)/.05)**2)+.006*np.sin(t*9),T.kn,18)]+[o for o in T.griff(-.29,-.07,.041,T.le)[1:]]+[T.reif(-.30,.047),T.reif(-.06,.047),torus('Oe',T_(0,0,.405)@RX,.021,.0068,T.st,1,1,24,8)]
    for i,z in enumerate((.02,.085,.150,.215,.280)):
        for q in(1,-1): O.append(zacke((q*.026,z),(q*(.125-.008*abs(i-2)),z+.052),.026,.011,T.ka if q>0 else T.kn,(0,-.010)))
    for z in(.055,.12,.185,.25): O.append(dreh([(-.0405,.0095),(.0405,.0095)],g,T_(0,0,z)@RX,12))
    P,o=paar(O,34,-.06); a,b=o(0,.425); return P+[T.kette([a,(a[0]*.86,0,a[2]+.17),(0,0,a[2]+.27),(b[0]*.86,0,b[2]+.17),b])]
def w4(T):
    g=leucht('Glut',GRUEN); O=T.griff(-.40,-.08,.022)+[dreh([(-.08,.023),(.10,.024),(.30,.026)],T.ho),T.reif(-.075,.032),T.reif(.225,.034,.014),torus('Oe',T_(0,0,-.442)@RX,.020,.0066,T.st,1,1,24,8),dreh([(-.425,.018),(-.41,.034),(-.395,.026)],T.br),dreh([(.42,.006),(.405,.026),(.37,.030)][::-1],T.br)]
    v=kurve([(.015,.245),(.13,.285),(.26,.262),(.355,.170),(.400,.040),(.392,-.085)],50); h=np.concatenate([kurve([(.392,-.085),(.462,.060),(.455,.215),(.370,.340),(.235,.415),(.090,.425)],36),kurve([(.090,.425),(.0,.400),(-.085,.420),(-.170,.480)],12)[1:],kurve([(-.170,.480),(-.125,.375),(-.070,.305),(-.015,.245)],12)[1:]]); O+=klinge(v,h,[.026,.034,.036,.030,.004],.015,T.st,T.ka); O.append(streifen([(.045,.345),(.17,.362),(.29,.318),(.375,.225),(.418,.105)],[.004,.014,.016,.012,.003],.0165,g))
    for x,z in((-.02,.335),(.0,.385)): O.append(dreh([(-.020,.009),(.020,.009)],T.br,T_(x,0,z)@RX,12))
    P,o=paar(O,24,-.02,dx=.02); a,b=o(0,-.46); return [P[0],P[1]]+[T.kette([a,(a[0]*1.05,0,a[2]-.12),(0,0,a[2]-.24),(b[0]*1.05,0,b[2]-.12),b])]
def schwertchen(T,g):
    v=kurve([(-.048,.10),(-.078,.28),(-.106,.50),(-.108,.70),(-.070,.87),(.015,.975),(.120,.985),(.185,.915)],60); h=np.concatenate([kurve([(.185,.915),(.140,.930),(.095,.900),(.072,.840),(.064,.78)],16),hk(.60,1.0,.062),hk(.36,.85,.056),[(.050,.20),(.046,.10)]]); fe=kurve([(-.020,.17),(-.046,.32),(-.064,.50),(-.064,.68),(-.034,.80),(.012,.868),(.034,.80),(.026,.62),(.022,.42),(.014,.22),(-.020,.17)],70)[:-1]
    O=klinge(v,h,[.020,.036,.040,.034,.004],.017,T.st,T.ka,[fe[::-1]])+[flaeche('Licht',[fe],.010,.0002,g)]; c=fe.mean(0); O.append(flaeche('Rand',[c+(fe-c)*[1.13,1.022],(c+(fe-c)*[.93,.988])[::-1]],.0195,.002,T.br))
    O+=T.griff(-.26,.045,.0205)+T.knauf(-.255,.033)+[streifen([(-.150,.115),(-.085,.055),(0,.062),(.085,.055),(.135,-.010)],[.008,.034,.050,.036,.008],.024,T.br),dreh([(-.030,.020),(.030,.020)],T.st,T_(0,0,.062)@RX)]; return O
def w5(T):
    A=join(schwertchen(T,leucht('GlutA',TUERKIS)),'A'); B=join(schwertchen(T,leucht('GlutB',ORANGE)),'B'); bewege([A],T_(0,-.03,0)@RY(27)@T_(0,0,-.12)); bewege([B],Matrix.Scale(-1,4,(1,0,0))@T_(0,.03,0)@RY(27)@T_(0,0,-.12)); return [A,B]
def w6(T):
    O=T.griff(-.50,-.16,.022,T.ro)+T.knauf(-.495,.034)+[dreh([(-.16,.023),(.40,.025)],T.ho),T.reif(-.155,.032),T.reif(.10,.032)]; v=kurve([(-.028,.050),(-.100,.120),(-.138,.215),(-.112,.325),(-.020,.415),(.105,.455)],46); h=kurve([(.105,.455),(.082,.370),(.092,.270),(.080,.170),(.050,.100),(.028,.050)],26)
    for i in range(3): O+=bewege(klinge(v,h,[.014,.034,.040,.038,.006],.013,T.br,T.ka),T_(0,0,.38)@RY(60+120*i)@Matrix.Rotation(math.radians(24),4,'Z'))
    O+=[dreh([(-.075,.020),(-.066,.046),(-.030,.062),(.030,.062),(.066,.046),(.075,.020)],T.st,T_(0,0,.38)@RX),dreh([(-.100,.006),(-.092,.022),(.092,.022),(.100,.006)],T.br,T_(0,0,.38)@RX)]; return paar(O,40,-.22,dy=.09)[0]
def w7(T):
    g=leucht('Glut',TUERKIS); O=[rohr([(0,.04),(0,.78)],lambda t: .030*(1-.35*t)*np.clip((1-t)/.16,0,1)**.8+.0004,T.ka,4,.62,40,False)]
    for q in(1,-1): O.append(rohr([(0,.035),(q*.085,.050),(q*.150,.120),(q*.132,.215),(q*.105,.300),(q*.150,.420)],lambda t: .0215*(1-.35*t)*np.clip((1-t)/.22,0,1)**.8+.0004,T.st,4,.8,50,False)); O.append(zacke((q*.012,.55),(q*.066,.485),.016,.010,T.ka)); O.append(zacke((q*.118,.33),(q*.066,.285),.013,.009,T.ka)); O.append(zacke((q*.108,.060),(q*.180,.010),.018,.011,T.br))
    O+=[dreh([(-.034,.012),(-.030,.034),(.030,.034),(.034,.012)],T.br,T_(0,0,.05)@RX),kugel((0,-.026,.05),.021,g),kugel((0,.026,.05),.021,g)]+T.griff(-.22,.015,.0195,T.ro)+T.knauf(-.215,.030); return paar(O,-15,.13,dx=.215)[0]
def w8(T):
    g=leucht('Glut',TUERKIS); L=kurve([(-.030,.22),(-.088,.36),(-.110,.55),(-.106,.73),(-.084,.835)],40); R=L[::-1]*[-1,1]; tp=kurve([(-.084,.835),(-.046,.885),(0,.902),(.046,.885),(.084,.835)],18)[1:-1]*[.80,.55]+[0,.835*.45]; O=[flaeche('Ruder',[np.concatenate([L*[.80,1],tp,R*[.80,1]])],.017,.005,T.ho),dreh([(-.30,.029),(.10,.029),(.26,.024),(.40,.016),(.60,.008)],T.ho)]
    top=kurve([(-.084,.835),(-.046,.885),(0,.902),(.046,.885),(.084,.835)],18); v=np.concatenate([L,top[1:-1],R]); q_=1 if abs(einwaerts(v,.026)[20,0])<abs(v[20,0]) else -1; O+=klinge(v,einwaerts(v,.044*q_)[::-1],[.014,.028,.030,.028,.014],.013,T.st,T.ka)
    for z in(.42,.52,.62): O.append(streifen([(-.058,z),(-.030,z+.020),(0,z),(.030,z-.020),(.058,z)],[.004,.020,.020,.020,.004],.0195,g))
    O+=[T.reif(-.275,.040,.022),dreh([(-.335,.008),(-.325,.026),(-.297,.034)],T.st),T.reif(-.07,.038),T.reif(.07,.038),T.reif(.20,.036,.014)]; H=T.griff(.035,.200,.019)+[dreh([(.200,.022),(.212,.036),(.235,.036),(.248,.016)],T.br)]; O+=bewege(H,RY(-90)); return paar(O,-27,.18,dx=.03)[0]
def w9(T):
    g=leucht('Glut',ORANGE); O=[rohr([(0,.05),(0,.35),(-.006,.62),(.010,.82),(.085,.955),(.205,.965),(.285,.870),(.275,.745)],lambda t: .037*np.clip((1-t)/.12,0,1)**.7*(1-.12*t)+.0004,T.ka,4,.62,90,False),zacke((.268,.835),(.195,.760),.018,.011,T.ka),zacke((-.012,.60),(-.085,.680),.020,.012,T.st),zacke((-.006,.42),(-.075,.500),.020,.012,T.st)]
    v=kurve([(-.105,.170),(-.165,.060),(-.172,-.060),(-.125,-.185)],36); h=kurve([(-.125,-.185),(-.118,-.080),(-.112,.050),(-.105,.170)],20); O+=klinge(v,h,[.004,.026,.028,.004],.013,T.st,T.ka); O+=[streifen([(0,.055),(-.060,.060),(-.125,.050)],[.034,.026,.022],.014,T.br),streifen([(0,-.150),(-.060,-.135),(-.130,-.110)],[.030,.024,.018],.014,T.br)]
    O+=T.griff(-.17,.055,.0195,T.ro)+[dreh([(-.36,.0006),(-.30,.018),(-.19,.021),(-.17,.026)],T.ka,ID,4),T.reif(.075,.034,.016),T.reif(-.175,.030)]; O+=[rohr([(.205,.945),(.205,.86)],.0035,T.wr,8,1,4),kugel((.205,0,.805),.046,g),dreh([(.845,.020),(.858,.016),(.866,.008)],T.br,T_(.205,0,0)),torus('KR',T_(.205,0,.805),.047,.0055,T.br,1,1,28,8)]; return paar(O,23,.12,dx=.0)[0]
def w10(T):
    g=leucht('Glut',ROT); fl=cloth_mat('Haihaut','#5d7690','#2c3b58','#121829',1.0,.5,.7,.35,'#40566e'); K=[(-.235,-.13),(-.270,.02),(-.205,.185),(0,.275),(.205,.185),(.270,.02),(.235,-.13)]; O=[rohr(K,lambda t: .052*(.55+.45*np.sin(np.pi*t)**.6),fl,16,.85,90),rohr([(x*1.035,z*1.06+.004) for x,z in K],lambda t: .036*(.5+.5*np.sin(np.pi*t)**.6),leucht('Zahnfleisch',('#7a1a2a','#a82a3a','#c8404a','#e0606a')),12,1.15,90)]; C=kurve(K,200); N=einwaerts(C,-1.0)-C
    for i,t in enumerate(np.linspace(.05,.95,13)):
        j=int(t*199); p=C[j]+N[j]*.030; l=.105+.045*math.sin(math.pi*t); O.append(zacke(p,p+N[j]*l,.033,.013,T.kn)); 
        if i<12: j2=int((t+.0375)*199); p2=C[j2]+N[j2]*.028; O+=bewege([zacke(p2,p2+N[j2]*l*.62,.024,.010,T.ka)],T_(0,-.030,0))
    H=T.griff(-.225,.225,.024,T.ro)+[T.reif(-.215,.036,.018),T.reif(.215,.036,.018)]; O+=bewege(H,T_(0,0,-.06)@RY(90)); O+=[streifen([(q*.12,-.05),(q*.10,.10),(q*.085,.225)],[.030,.026,.030],.015,T.st) for q in(1,-1)]+[kugel((q*.150,-.052,.165),.022,g) for q in(1,-1)]+[torus('AR',T_(q*.150,-.046,.165)@RX,.025,.006,T.br,1,1,20,8) for q in(1,-1)]
    return paar(O,-16,0,dx=.345,dz=0,dy=.07)[0]
def w11(T):
    sch=cloth_mat('Panzer','#dd4a30','#8a1f2a','#36101e',.7,.6,.7,.45,'#b0342a'); g=leucht('Glut',ORANGE); f=.62; O=[rohr([(.0,-.16),(-.01,-.03),(.005,.12),(.02,.20)],lambda t: .075+.085*np.sin(np.pi*np.clip(t*1.02,0,1))**.8,sch,22,f,50),rohr([(-.075,.06),(-.165,.22),(-.160,.40),(-.075,.555),(.020,.610)],lambda t: .098*(1-t)**.75+.0005,sch,18,f,60),rohr([(.105,.10),(.185,.20),(.205,.34),(.150,.47),(.060,.555)],lambda t: .066*(1-t)**.75+.0005,sch,18,f,60)]
    for i,(x,z) in enumerate(((-.075,.27),(-.083,.35),(-.068,.43),(-.032,.50))): O.append(zacke((x-.018,z),(x+.048,z+.022),.026,.016,T.kn))
    for i,(x,z) in enumerate(((.128,.27),(.142,.35),(.115,.43))): O.append(zacke((x+.022,z),(x-.040,z+.022),.022,.014,T.kn))
    for x,z,q in((-.225,.17,-1),(-.262,.30,-1),(-.225,.44,-1),(.235,.21,1),(.262,.34,1),(-.150,.03,-1)): O.append(zacke((x*.90,z),(x+q*.070,z+.040),.028,.020,sch))
    O+=[dreh([(-.078,.030),(-.072,.046),(.072,.046),(.078,.030)],T.br,T_(.075,0,.105)@RX),kugel((.075,-.070,.105),.026,g),kugel((.075,.070,.105),.026,g)]+[dreh([(-.345,.082),(-.335,.092),(-.16,.080)],T.le),T.reif(-.325,.100,.016),T.reif(-.245,.096,.010,T.st),T.reif(-.165,.092,.018)]; return paar(O,-17,0,dx=.27,dy=.07)[0]
def w12(T):
    g=leucht('Glut',TUERKIS); R=.235; O=[ring_platte(R,.027,.024,T.ho),ring_platte(R+.017,.005,.0265,T.br),ring_platte(R-.017,.005,.0265,T.br)]
    for i in range(8):
        v=kurve([(-.070,R+.012),(-.050,R+.085),(.010,R+.150),(.105,R+.175)],26); h=kurve([(.105,R+.175),(.050,R+.110),(.036,R+.050),(.044,R+.012)],16); O+=bewege(klinge(v,h,[.012,.026,.026,.004],.012,T.st,T.ka),RY(45*i)); O.append(dreh([(-.029,.012),(.029,.012)],g if i%2 else T.br,RY(45*i)@T_(0,0,R)@RX,14))
    O+=T.griff(-.150,.150,.023,T.ro)+[T.reif(-.150,.033,.016),T.reif(.150,.033,.016),dreh([(-.215,.016),(-.15,.018)],T.st),dreh([(.15,.018),(.215,.016)],T.st)]; A=join(O,'A'); B=A.copy(); B.data=A.data.copy(); bpy.context.scene.collection.objects.link(B); bewege([A],T_(-.215,-.05,.17)@RY(35)); bewege([B],T_(.215,.05,-.17)@RY(35)@RY(12)); return [A,B]
def w13(T):
    O=[dreh([(-.34,.030),(.10,.024),(.30,.026)],T.st),torus('Ring',T_(0,0,.365)@RX,.058,.0135,T.br,1,1,32,10),T.reif(.29,.040,.018),T.reif(-.05,.036),dreh([(-.200,.014),(-.190,.026),(-.02,.021),(.02,.021),(.190,.026),(.200,.014)],T.ho,T_(0,0,.225)@RY(90)),T.reif(-.16,.030,.010,None,T_(0,0,.225)@RY(90)),T.reif(.16,.030,.010,None,T_(0,0,.225)@RY(90))]+bewege(T.anker(.38,1.45,None,.030),Matrix.Rotation(math.pi,4,'Y'))+[dreh([(-.39,.012),(-.375,.034),(-.33,.044)],T.st)]
    g=leucht('Glut',TUERKIS); O+=[streifen([(0,-.29),(.006,-.15),(-.005,.0),(0,.16)],[.004,.013,.013,.004],.0305,g)]
    P,o=paar(O,32,-.02,dy=.05); a,b=o(0,.42); X=[]
    for q,p in((1,a),(-1,b)): h=0; X.append(T.kette([p,(q*.33,p[1],.60),(q*.52,p[1],.59),(q*.62,p[1],.42),(q*.565,p[1],.20)],.060,.042,.0085)); X+=bewege(T.griff(-.13,.11,.022,T.ro)+[dreh([(-.165,.010),(-.155,.032),(-.13,.034),(-.12,.026)],T.br),dreh([(.10,.028),(.12,.034),(.140,.030),(.150,.010)],T.br),torus('Oe',T_(0,0,.168)@RX,.020,.0066,T.st,1,1,24,8)],T_(q*.555,p[1],.0)@RY(q*3))
    return P+X
def w14(T):
    g=leucht('Glut',TUERKIS); L=1.0; z0=.06; o_=lambda t: .044*(1-t)**.85+.002; O=[rohr([(0,z0),(.0,z0+L)],lambda t: o_(t)*.86,g,16,1,60),rohr([(0,z0),(0,z0+L)],o_,T.kn,28,1,190,True,(0,1,0),lambda t,w: .72+.42*max(0,math.cos((w*2+t*52)))**.55)]
    O+=[T.reif(z0+.005,.058,.020),dreh([(.0,.090),(.010,.094),(.040,.060),(.050,.050)],T.br)]+T.griff(-.22,.0,.0215,T.ro)+T.knauf(-.215,.034)
    for q in(1,-1): O.append(streifen([(q*.075,.012),(q*.135,-.045),(q*.120,-.140),(q*.030,-.215)],[.022,.018,.016,.012],.010,T.br)); O.append(zacke((q*.080,.020),(q*.165,.085),.022,.012,T.br))
    return paar(O,29,.28)[0]
def w15(T):
    g=leucht('Glut',ORANGE); H=T_(0,0,.36)@RY(90); O=T.griff(-.50,-.12,.023)+T.knauf(-.495,.036)+[dreh([(-.12,.024),(.44,.027)],T.ho),T.reif(-.115,.034),T.reif(.16,.034,.016),dreh([(.44,.032),(.462,.034),(.485,.010)],T.br)]
    O+=[dreh([(-.075,.050),(-.055,.078),(0,.094),(.060,.102),(.130,.112),(.180,.134),(.212,.168),(.222,.180),(.236,.180),(.236,.150),(.200,.118)],T.br,H,36),dreh([(.196,.118),(.206,.116)],g,H,36),T.reif(.062,.110,.009,T.st,H),T.reif(.145,.124,.009,T.st,H),dreh([(-.19,.0008),(-.12,.030),(-.075,.050)],T.st,H,4),kugel((.250,0,.36),.045,T.st),dreh([(-.09,.054),(-.075,.066),(-.055,.066),(-.045,.054)],T.st,H,24)]
    for a in(-.5,.35,1.15): O.append(streifen([(-.012,.36+.056*a-.03),(.035,.36+.056*a),(.085,.36+.050*a-.012),(.12,.36+.05*a+.014)],[.003,.010,.010,.003],.118-.012*abs(a),g))
    return paar(O,30,-.12,dx=.0,dy=.15)[0]
def w16(T):
    haut=cloth_mat('Saege','#6f8aa6','#36466a','#161d36',1.1,.5,.7,.4,'#4f6a88'); g=leucht('Glut',VIOLETT); L=kurve([(-.062,.06),(-.066,.30),(-.056,.60),(-.050,.88),(-.036,.965)],40); O=[flaeche('Brett',[np.concatenate([L,[(-.018,.995),(.018,.995)],L[::-1]*[-1,1]])],.019,.007,haut),streifen([(0,.10),(.004,.35),(-.004,.62),(0,.90)],[.010,.024,.020,.004],.0205,g)]
    for i in range(12):
        z=.12+.069*i; x=float(np.interp(z,L[:,1],-L[:,0])); l=.082-.0022*i
        for q in(1,-1): O.append(zacke((q*(x-.014),z),(q*(x+l),z+.030),.021,.011,T.ka))
    O+=[rohr([(0,.065),(q*.075,.075),(q*.140,.030),(q*.170,-.055)],lambda t: .034*(1-t)**.6+.0005,haut,14,.6,36) for q in(1,-1)]+[T.reif(.055,.046,.022)]+T.griff(-.24,.04,.0215,T.ro)+T.knauf(-.235,.034); return paar(O,28,.26)[0]
def w17(T):
    perl=cloth_mat('Perle','#f6e2ea','#c08bb0','#5a3468',.8,.6,.7,.35,'#e8b6cc'); ros=cloth_mat('Rosa','#ee8fae','#a03f78','#44204c',.8,.6,.7,.35,'#d86a96'); g=leucht('Glut',ROSA); O=[]; n=9
    for i in range(n):
        a=-68+136*i/(n-1); w=.098; v=kurve([(-w,.440),(-.066,.520),(0,.560),(.066,.520),(w,.440)],30); h=np.array([(w*.62,.28),(.022,.06),(-.022,.06),(-w*.62,.28)]); X=klinge(v,h,[.014,.032,.040,.032,.014],.0075,perl if i%2 else ros,T.ka)+[streifen([(0,.05),(0,.25),(0,.47)],[.020,.014,.006],.0105,T.br)]+([streifen([(-.045,.415),(0,.445),(.045,.415)],[.004,.013,.004],.0092,g)]); O+=bewege(X,T_(0,(i-(n-1)/2)*.0052,0)@RY(a))
    O+=[dreh([(-.045,.016),(-.040,.040),(.040,.040),(.045,.016)],T.br,RX),kugel((0,-.040,0),.022,g)]+T.griff(-.20,-.035,.0205,T.ro)+T.knauf(-.195,.030); return paar(O,-20,0,dx=.36,dy=.05)[0]
def w18(T):
    g=leucht('Glut',VIOLETT); v=kurve([(.034,.03),(.040,.30),(.034,.62),(.006,.93),(-.030,1.02)],50); h=np.concatenate([kurve([(-.030,1.02),(-.078,.86),(-.100,.62)],14),hk(.46,.8,.0,.10)[:0].reshape(-1,2),kurve([(-.100,.62),(-.150,.56),(-.105,.50)],8)[1:],kurve([(-.105,.50),(-.108,.38),(-.155,.31),(-.100,.25)],12)[1:],[(-.080,.10),(-.060,-.05),(.010,-.08)]]); O=klinge(v,h,[.026,.034,.032,.022,.003],.016,T.st,T.ka); O.append(streifen([(-.035,.12),(-.040,.35),(-.044,.60),(-.034,.85)],[.004,.018,.016,.003],.0175,g))
    O+=bewege(T.griff(-.40,-.05,.0215),T_(-.024,0,0))+[torus('Ring',T_(-.085,0,-.52)@RX,.105,.019,T.st,.86,1.12,40,12),T.reif(-.055,.036,.020,None,T_(-.024,0,0)),T.reif(-.40,.032,.014,None,T_(-.024,0,0))]; A=paar(O,-21,0,dy=.020)[0]; return A+[dreh([(-.062,.020),(-.055,.050),(.055,.050),(.062,.020)],T.br,RX),kugel((0,-.056,0),.028,g)]
def w19(T):
    kr=cloth_mat('Krake','#8a4fb8','#46246e','#1c0c38',.8,.6,.7,.45,'#6a3a9c'); sg=cloth_mat('Saugnapf','#f6c2cc','#b0709a','#5a2c5c',1,.4,.7,.2,'#e8a0b8'); g=leucht('Glut',ROSA); K=[(0,.06),(-.02,.26),(-.13,.46),(-.17,.70),(-.03,.90),(.18,.90),(.27,.73),(.19,.58),(.07,.62),(.075,.73)]; r=lambda t: .060*(1-t)**.72+.007; O=[rohr(K,r,kr,18,1,130)]; C=kurve(K,400); d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]; N=einwaerts(C,1.0)-C; s=.10
    while s<d[-1]*.985:
        j=int(np.searchsorted(d,s)); R=float(r(np.array(j/399))); k=max(R*.52,.006)
        for y in(-1,1): n_=Vector((N[j][0]*.80,y*.60,N[j][1]*.80)).normalized(); M=Matrix.Translation(Vector((C[j][0],0,C[j][1]))+n_*R*.93)@n_.to_track_quat('Z','Y').to_matrix().to_4x4(); O+=[dreh([(-.004,k),(k*.34,k),(k*.40,k*.80),(k*.20,k*.45)],sg,M,14)]
        s+=k*2.15
    e=C[-1]; O.append(zacke(e,(e[0]-.008,e[1]+.13),.026,.014,T.ka)); O+=T.griff(-.24,.02,.030,T.le)+[T.reif(.045,.068,.026),T.reif(.0,.050,.016,T.st),kugel((0,-.066,.045),.018,g)]+T.knauf(-.235,.040); return paar(O,10,0,dx=.24,dy=.04)[0]
def w20(T):
    O=build_schwert(); 
    for o in O: store_rest(o)
    A=join(O,'Letzte'); u=RY(25).to_3x3().inverted()@Vector((0,0,1)); wasser((u.x,u.z),1.0); B=A.copy(); B.data=A.data.copy(); bpy.context.scene.collection.objects.link(B); M=T_(-.05,-.05,0)@RY(25)@T_(0,0,-.70); M=RY(0)@M; S=Matrix.Scale(-1,4,(1,0,0)); bewege([A],S@T_(0,.10,0)@M@ID); bewege([B],M); return [A,B]
W=[(w1,'Zwillingsflut','Nunchaku mit dem Meer darin','#7a2f3c'),(w2,'Ankerschlag','Nunchaku mit zwei Ankern','#2b5672'),(w3,'Haizahn','Nunchaku aus Knochen und Zähnen','#3f5a4a'),(w4,'Sturmsicheln','Zwei Sicheln an einer Kette','#5b3d6c'),(w5,'Ebbe und Flut','Zwei Schwerter, Wasser und Feuer','#4a4468'),
 (w6,'Schiffsschrauben','Zwei Propeller-Äxte','#24596a'),(w7,'Dreizack-Sai','Zwei Dreizack-Dolche','#8a4a24'),(w8,'Ruderklingen','Zwei Tonfa aus Rudern','#8a3440'),(w9,'Riesenhaken','Zwei Hakenschwerter mit Köder','#31506e'),(w10,'Haikiefer','Zwei Kiefer für die Fäuste','#b0702a'),
 (w11,'Krabbenscheren','Zwei riesige Scheren-Handschuhe','#1f6470'),(w12,'Sturmräder','Zwei Wurfringe aus Steuerrädern','#6a2f58'),(w13,'Kettenanker','Zwei Anker an langen Ketten','#8a4030'),(w14,'Narwal','Zwei Horn-Degen','#3a3f80'),(w15,'Sturmglocken','Zwei Hämmer aus Schiffsglocken','#2c5a50'),
 (w16,'Sägefisch','Zwei Sägeschwerter','#a05a2a'),(w17,'Muschelfächer','Zwei Klingenfächer','#285a74'),(w18,'Schicksalsschere','Zwei Schwerter, zusammen eine Schere','#7a5a22'),(w19,'Krakenarme','Zwei lebende Peitschen','#2a6458'),(w20,'Letzte Flut doppelt','Das Riesenschwert als Paar','#6a3030')]
def baue(nr):
    f=W[nr-1][0]; T=Teile(); O=f(T); bpy.context.view_layer.update(); A=np.array([o.matrix_world@v.co for o in O for v in o.data.vertices]); lo,hi=A.min(0),A.max(0); k=2.0/max(hi[0]-lo[0],(hi[2]-lo[2])); N=Matrix.Scale(k,4)@T_(*(-(lo+hi)/2)); gl={}
    for o in O:
        bewege([o],N)
        if 'rest' not in o.data.attributes: store_rest(o)
        me=o.data; mz=np.array([p.center.z for p in me.polygons]); mi=np.array([p.material_index for p in me.polygons]); vz=np.array([v.co.z for v in me.vertices])
        for i,m in enumerate(me.materials):
            if m and m.use_nodes and 'ZO' in m.node_tree.nodes and (mi==i).any(): z=np.concatenate([vz[list(me.polygons[int(q)].vertices)] for q in np.nonzero(mi==i)[0]]); a=gl.get(m.name,(9,-9)); gl[m.name]=(min(a[0],z.min()),max(a[1],z.max()))
        outline(o,.0024)
    for m,(u,h) in gl.items(): N_=bpy.data.materials[m].node_tree.nodes; N_['ZO'].outputs[0].default_value=float(h); N_['ZU'].outputs[0].default_value=float(u)
    return O
def zeige(W_,nr,gr,pre='w'):
    global W; W=W_; import time; t0=time.time(); clear(); O=baue(nr); hoch=max(v.co.z for o in O for v in o.data.vertices)*2; print('BAU',round(time.time()-t0,1),flush=True); s=render_setup((1080,1080) if gr else (460,460),8 if gr else 3); w=bpy.data.worlds.new('W'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=hexc('#4a4860'); w.node_tree.nodes['Background'].inputs[1].default_value=.42
    sun((54,0,-38),2.8,'#fff0dc'); sun((-60,0,-32),2.4,'#9fd0ff',name='K'); a=math.radians(13); c=Vector((0,0,-.02 if hoch>1.7 else 0)); cam(c+Vector((math.sin(a)*5.9,-math.cos(a)*5.9,.35)),c,lens=95 if hoch>1.7 else 98); h=W[nr-1][3]; frame(f'{WD}/out/{pre}{nr}{"g" if gr else ""}.jpg',dict(bg=tuple(int(h[i:i+2],16)/255 for i in(5,3,1)),bloom=.45,vig=0,line=.8),1.0); print('ENDE',round(time.time()-t0,1)); quit_()
from scene import *
if __name__=='__main__': zeige(W,int(sys.argv[1]),'gross' in sys.argv)
