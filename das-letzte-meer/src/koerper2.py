"""Muskelpaket: kraeftiger Grundkoerper + einzeln aufgesetzte Muskeln (Kuppeln, zwischen denen Furchen entstehen)"""
from body import *
from mathutils import Matrix
M2={"muscle":1.0,"weight":0.62,"proportions":1.0,"height":0.66}
T2={'torso/torso-vshape-incr':0.35,'torso/torso-muscle-dorsi-incr':0.35,'torso/torso-muscle-pectoral-incr':0.30,'torso/measure-shoulder-dist-incr':0.60,'arms/*-upperarm-muscle-incr':1.0,'arms/*-upperarm-shoulder-muscle-incr':1.0,'arms/*-lowerarm-muscle-incr':1.0,'hands/*-hand-scale-incr':0.55,'neck/neck-scale-horiz-incr':0.75,'neck/neck-scale-depth-incr':0.6,
 'legs/*-upperleg-muscle-incr':0.8,'legs/*-lowerleg-muscle-incr':0.8}
def gebacken(m,t):
    ob=make_body(m,t); TargetService.bake_targets(ob); return ob,np.array([v.co for v in ob.data.vertices])
def muskel_koerper(extra=0.30,arm=1.0):
    a,A=gebacken(M2,{n:v*(arm if n.startswith('arms/') or 'shoulder' in n or 'vshape' in n else 1) for n,v in T2.items()}); b,B=gebacken({**M2,"muscle":0.5},{list(T2)[0]:0.0001}); bpy.data.objects.remove(b)
    D=A-B; z=A[:,2]; k=np.clip((z-A[:,2].min()-.15)/.5,0,1); D[:,2]*=.25; C=A+D*(extra*k)[:,None]; a.data.vertices.foreach_set('co',C.ravel()); a.data.update(); return a
# ---- aufgesetzte Muskeln ----
# vorn/hinten am Rumpf: (x,z,halbe Breite,halbe Hoehe,Drehung Grad,Dicke,Kantigkeit)
VORN=[(.043,1.322,.040,.036,-6,.0135,3.2),(.042,1.250,.040,.036,0,.0145,3.2),(.040,1.178,.039,.036,3,.0140,3.2),(.036,1.080,.036,.062,4,.0110,3.0),
 (.118,1.185,.036,.075,-12,.0110,2.6),(.140,1.330,.040,.017,-28,.0100,2.4),(.142,1.290,.040,.017,-28,.0105,2.4),(.138,1.250,.038,.017,-28,.0095,2.4),(.100,1.085,.034,.060,-28,.010,2.6)]
HINTEN=[(.105,1.500,.085,.050,-20,.020,2.6),(.055,1.585,.060,.090,-30,.018,2.6),(.130,1.340,.085,.130,18,.022,2.8),(.034,1.190,.030,.130,3,.018,2.8),(.115,1.440,.055,.040,25,.016,2.6),(.095,1.020,.085,.085,0,.020,2.6)]
# Arm/Bein: Achse Knochen a->b; (t, halbe Laenge, Winkel Grad um die Achse, halber Winkel, Dicke, Kantigkeit); Winkel 0 = vorn(-y), 90 = aussen, 180 = hinten
GLIED={('upperarm','lowerarm'):[(.12,.34,20,48,.024,2.6),(.10,.38,85,46,.028,2.6),(.12,.34,150,48,.022,2.6),(.66,.30,-10,58,.026,2.4),(.60,.30,62,26,.012,2.2),(.56,.36,150,40,.024,2.5),(.60,.34,215,42,.022,2.5)],
 ('lowerarm','hand'):[(.24,.34,50,45,.017,2.4),(.30,.36,-25,42,.014,2.4),(.30,.34,130,42,.014,2.4),(.32,.34,215,48,.015,2.4)],
 ('thigh','calf'):[(.45,.42,0,34,.018,2.6),(.62,.32,55,34,.018,2.5),(.72,.24,-50,34,.018,2.4),(.5,.40,180,60,.016,2.5)],('calf','foot'):[(.28,.30,150,42,.018,2.5),(.28,.30,215,42,.018,2.5),(.35,.36,30,34,.010,2.4)]}
def kuppel(r2,p): r=np.sqrt(np.clip(r2,0,None)); return np.where(r<1,(1-np.clip(r,0,1)**p)**.62,0)
def muskeln(co,no,dom,bones,staerke=1.0):
    """Verschiebung entlang der Normalen fuer jeden Punkt; co/no: Nx3, dom: Knochenname je Punkt"""
    d=np.zeros(len(co)); dom=np.array(dom); x,y,z=np.abs(co[:,0]),co[:,1],co[:,2]; tor=np.isin(dom,['pelvis','spine_01','spine_02','spine_03','neck_01','clavicle_l','clavicle_r','breast_l','breast_r'])|np.char.startswith(dom.astype(str),'upperarm')
    for L,s in((VORN,-1),(HINTEN,1)):
        g=np.clip((no[:,1]*s+.12)/.45,0,1)*tor
        for cx,cz,rx,rz,rot,h,p in L:
            a=math.radians(rot); u=(x-cx)*math.cos(a)+(z-cz)*math.sin(a); v=-(x-cx)*math.sin(a)+(z-cz)*math.cos(a); d=np.maximum(d,h*g*kuppel((np.abs(u)/rx)**2.3+(np.abs(v)/rz)**2.3,p))
    # Brust: Platte mit klarer Unterkante, oben weich zum Schluesselbein auslaufend, zur Achsel hin schmaler
    zl=np.interp(x,[0,.012,.05,.095,.14,.175,.21],[1.418,1.408,1.391,1.388,1.402,1.432,1.480]); zu=np.interp(x,[0,.05,.12,.21],[1.535,1.548,1.556,1.552]); u=(z-zl)/(zu-zl); ss=lambda t: np.clip(t,0,1)**2*(3-2*np.clip(t,0,1))
    pro=np.where(u<.16,np.sqrt(np.clip(1-(1-np.clip(u,0,.16)/.16)**2,0,1)),1-.62*ss((u-.16)/.84))*(1-ss((u-.82)/.18))*(u>0); d=np.maximum(d,.0185*pro*ss((x-.004)/.016)*(1-ss((x-.165)/.045))*np.clip((-no[:,1]+.05)/.35,0,1)*tor)
    for (a,b),L in GLIED.items():
        for q,s in(('l',1),('r',-1)):
            A,B=np.array(bones[f'{a}_{q}']),np.array(bones[f'{b}_{q}']); ax=B-A; ln=np.linalg.norm(ax); ax/=ln; f=np.array([0,-1.,0]); f-=ax*f.dot(ax); f/=np.linalg.norm(f); out=np.cross(ax,f)*s; out*=np.sign(out[0]*s) or 1
            r=co-A; t=r@ax/ln; ph=np.degrees(np.arctan2(r@out,r@f)); rad=np.linalg.norm(r-np.outer(r@ax,ax),axis=1); on=np.char.startswith(dom.astype(str),a+'_'+q)|((np.char.startswith(dom.astype(str),'clavicle_'+q)&(a=='upperarm')))|(np.char.startswith(dom.astype(str),b+'_'+q)&(t<1.05))
            on=on&(rad<.16)
            for t0,lt,p0,lp,h,p in L: dp=(ph-p0+180)%360-180; d=np.maximum(d,np.where(on,h*kuppel(np.abs((t-t0)/lt)**2.2+np.abs(dp/lp)**2.2,p),0))
    # Trapez vom Hals zur Schulter
    p0,p1=np.array([.045,.020,1.665]),np.array([.205,.000,1.580]); ax=p1-p0; ln=np.linalg.norm(ax); ax/=ln; r=np.stack([x,y,z],1)-p0; t=r@ax/ln; q=np.linalg.norm(r-np.outer(r@ax,ax),axis=1); d=np.maximum(d,tor*.020*np.clip(no[:,2]+.35,0,1)*kuppel(((t-.45)/.62)**2+(q/.075)**2,2.4))
    def strang(a,b,rad,h,von=0,bis=1,p=2.4):   # laengliche Kuppel zwischen zwei Punkten
        a,b=np.array(a),np.array(b); ax=b-a; ln=np.linalg.norm(ax); ax=ax/ln; r=np.stack([x,y,z],1)-a; t=r@ax/ln; q=np.linalg.norm(r-np.outer(r@ax,ax),axis=1); return tor*h*kuppel((np.abs(t-.5)/.56)**4+(q/rad)**2,p)
    d=np.maximum(d,strang((.064,-.012,1.735),(.016,-.090,1.588),.019,.0075)); d=np.maximum(d,strang((.022,-.090,1.572),(.165,-.045,1.600),.013,.0055)); d=np.maximum(d,np.where(x<.02,tor*.0035*kuppel((x/.014)**2+((z-1.672)/.013)**2,2.2)*(y<-.05),0))
    return d*staerke
def hals_formen(o):
    """alten Kopf zu einem sauberen, kraeftigen Hals zusammenziehen, der im neuen Kopf verschwindet"""
    me=o.data; N=len(me.vertices); co=np.array([v.co for v in me.vertices]); e=np.empty(len(me.edges)*2,int); me.edges.foreach_get('vertices',e); e=e.reshape(-1,2); deg=np.bincount(e.ravel(),minlength=N).clip(1)[:,None]; cy=-.028
    Z_=[1.60,1.625,1.64,1.655,1.67,1.69,1.72,1.80]; RX=[.30,.165,.122,.099,.083,.075,.072,.071]; RH=[.20,.080,.071,.069,.066,.063,.062,.062]; RV=[.30,.069,.065,.063,.062,.062,.062,.062]
    def ein(c):
        x,y,z=c.T; rx=np.interp(z,Z_,RX); ry=np.where(y<cy,np.interp(z,Z_,RV),np.interp(z,Z_,RH)); r=np.sqrt((x/rx)**2+((y-cy)/ry)**2); f=np.where((z>1.605)&(np.abs(x)<.20),1/np.maximum(r,1),1); c=c.copy(); c[:,0]*=f; c[:,1]=cy+(y-cy)*f; return c
    co=ein(co); m=np.clip((co[:,2]-1.612)/.03,0,1)*(np.abs(co[:,0])<.12); m=m[:,None]*.6
    for _ in range(18): a=np.zeros((N,3)); np.add.at(a,e[:,0],co[e[:,1]]); np.add.at(a,e[:,1],co[e[:,0]]); co=co*(1-m)+m*a/deg
    # nach dem Glaetten wieder auf die Saeule legen
    x,y,z=co.T; rx=np.interp(z,Z_,RX); ry=np.where(y<cy,np.interp(z,Z_,RV),np.interp(z,Z_,RH)); r=np.sqrt((x/rx)**2+((y-cy)/ry)**2); w=np.clip((z-1.632)/.050,0,1); w=w*w*(3-2*w); f=1+w*(1/np.maximum(r,.05)-1); co[:,0]*=f; co[:,1]=cy+(y-cy)*f
    me.vertices.foreach_set('co',co.ravel()); me.update()
def dichter(o,stufe=1):
    m=o.modifiers.new('fein','SUBSURF'); m.levels=m.render_levels=stufe; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o; bpy.ops.object.modifier_apply(modifier='fein')
def brust_glatt(o,n=14):
    """Brustwarzen und kleine Beulen glaetten, bevor die Muskeln draufkommen"""
    me=o.data; N=len(me.vertices); co=np.array([v.co for v in me.vertices]); m=np.clip(1-np.maximum(np.abs(np.abs(co[:,0])-.11)/.085,np.abs(co[:,2]-1.425)/.085),0,1)*(co[:,1]<-.03); m=np.clip(m*3,0,1)[:,None]*.8
    e=np.empty(len(me.edges)*2,int); me.edges.foreach_get('vertices',e); e=e.reshape(-1,2); deg=np.bincount(e.ravel(),minlength=N).clip(1)[:,None]
    for _ in range(n): a=np.zeros((N,3)); np.add.at(a,e[:,0],co[e[:,1]]); np.add.at(a,e[:,1],co[e[:,0]]); co=co*(1-m)+m*a/deg
    me.vertices.foreach_set('co',co.ravel()); me.update()
def aufsetzen(o,bones,staerke=1.0,glatt=2):
    me=o.data; n=len(me.vertices); co=np.array([v.co for v in me.vertices]); no=np.array([v.normal for v in me.vertices]); names={g.index:g.name for g in o.vertex_groups}
    dom=[max(((g.weight,names[g.group]) for g in v.groups if names[g.group] in bones),default=(0,''))[1] for v in me.vertices]
    d=muskeln(co,no,dom,bones,staerke); e=np.empty(len(me.edges)*2,int); me.edges.foreach_get('vertices',e); e=e.reshape(-1,2); deg=np.bincount(e.ravel(),minlength=n).clip(1)
    for _ in range(glatt): a=np.zeros(n); np.add.at(a,e[:,0],d[e[:,1]]); np.add.at(a,e[:,1],d[e[:,0]]); d=d*.5+.5*a/deg
    # Furche = Stelle, die tiefer liegt als die Umgebung
    q=d.copy()
    for _ in range(8): a=np.zeros(n); np.add.at(a,e[:,0],q[e[:,1]]); np.add.at(a,e[:,1],q[e[:,0]]); q=a/deg
    fu=np.clip((q-d)/.0032,0,1); at=me.attributes.new('furche','FLOAT','POINT'); at.data.foreach_set('value',fu.astype(np.float32))
    me.vertices.foreach_set('co',(co+no*d[:,None]).ravel()); me.update()
if __name__=='__main__':
    from look import *; from head import *
    import cv2
    clear(); ob=muskel_koerper(float(sys.argv[1])); rig=HumanService.add_builtin_rig(ob,'game_engine'); bones={b.name:tuple(b.head_local) for b in rig.data.bones}; vg={g.name:g.index for g in ob.vertex_groups}
    ids=[v.index for v in ob.data.vertices if any(x.group==vg['body'] and x.weight>.5 for x in v.groups)]; o=sub_mesh(ob,'K',ids); bpy.data.objects.remove(ob); dichter(o,2); aufsetzen(o,bones); store_rest(o)
    def base(n): f=n.add('ShaderNodeAttribute',attribute_name='furche').outputs['Fac']; return n.mix(n.step(f,.25,.60,0,.85),hexc('#e2ab84'),hexc('#a4604f'))
    o.data.materials.append(toon('haut','#e2ab84','#a4604f','#55293a',t1=.34,brush=0,rim=.3,base_fn=base)); outline(o,.003); s=setup((560,620),4); sun((50,0,-40),3.0,'#fff2e2'); sun((50,0,150),1.5,'#a0c0ff')
    v=int(sys.argv[2]); a,l,cz,dd=((0,125,1.35,5.4),(50,125,1.35,5.4),(180,125,1.35,5.4),(0,62,.95,5.4))[v]; a=math.radians(a); c=Vector((0,-.03,cz)); cam(c+Vector((math.sin(a)*dd,-math.cos(a)*dd,.1)),c,lens=l); shot(f'{W}/out/b{v}.png'); sys.stdout.flush(); os._exit(0)
