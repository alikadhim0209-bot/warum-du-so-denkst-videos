"""Effekte fuer Kampf 2: Ereignis-Wolken, Wunden auf der Haut, gespaltener Schaedel"""
from kampf_lib import *
from mathutils.bvhtree import BVHTree
TON=[]
def staub_stoff(name,hell,mitte,dunkel,id_=.95,scale=1.5):
    """Staubwolke: oben hell, unten dunkel, gerissene Raender; loest sich mit dem Alter (Objektfarbe R) in Fetzen auf"""
    m=mat_new(name); n=NT(m.node_tree); oi=n.add('ShaderNodeObjectInfo'); ph=n.add('ShaderNodeSeparateColor',i={0:oi.outputs['Color']}).outputs[0]; tc=n.add('ShaderNodeTexCoord').outputs['Object']; lw=n.add('ShaderNodeLayerWeight',i={'Blend':.5}).outputs['Facing']; nz=n.add('ShaderNodeSeparateXYZ',i={0:n.add('ShaderNodeNewGeometry').outputs['Normal']}).outputs[2]
    a=n.add('ShaderNodeTexNoise',i={'Vector':tc,'Scale':scale,'Detail':3.}).outputs[0]; b=n.add('ShaderNodeTexNoise',i={'Vector':tc,'Scale':scale*2.3,'Detail':2.}).outputs[0]; f=n.math('ADD',n.math('MULTIPLY',nz,.42),n.math('MULTIPLY',n.math('SUBTRACT',a,.5),1.3)); c=n.mix(n.step(f,-.12,-.09,0,1),hexc(dunkel),hexc(mitte)); c=n.mix(n.step(f,.24,.27,0,1),c,hexc(hell))
    t=n.add('ShaderNodeRGB').outputs[0]; t.default_value=(1,1,1,1); TON.append(t); c=n.mix(1.,c,t,'MULTIPLY')
    w=n.math('ADD',n.math('ADD',n.math('MULTIPLY',b,1.15),n.math('MULTIPLY',n.math('SUBTRACT',1.,lw),.55)),n.math('MULTIPLY',ph,-.92)); al=n.step(w,.30,.315,0,1)
    em=n.add('ShaderNodeEmission',i={'Color':c,'Strength':1.}); tr=n.add('ShaderNodeBsdfTransparent'); mi=n.add('ShaderNodeMixShader',i={0:al,1:tr.outputs[0],2:em.outputs[0]}); n.add('ShaderNodeOutputMaterial',i={0:mi.outputs[0]}); o=n.add('ShaderNodeOutputAOV'); o.aov_name='ID'; o.inputs[1].default_value=id_; m.surface_render_method='DITHERED'; return m
class Strom:
    """viele kleine Wolken/Feuerbaelle: Ereignisse (Beginn, Ort, Schwung, Groesse, Dauer); ein Vorrat an Kugeln wird je Bild verteilt"""
    def __init__(s,name,mat,n,g=-1.,seed=1): s.B=Baelle(name,mat,n,seed); s.E=[]; s.n=n; s.g=g; s.rs=random.Random(seed)
    def dazu(s,t,p,v=(0,0,0),r=.5,d=.8): s.E.append((t,Vector(p),Vector(v),r,d))
    def stoss(s,t,p,n,tempo,r,d,hoch=.5,flach=1.,streu=0.):
        q=s.rs
        for _ in range(n): a=q.uniform(0,6.283); w=q.uniform(.3,1.); s.dazu(t+q.uniform(0,.06),Vector(p)+Vector((math.cos(a),math.sin(a),0))*streu*q.random(),(math.cos(a)*tempo*w*flach,math.sin(a)*tempo*w*flach,tempo*hoch*q.random()),r*q.uniform(.55,1.15),d*q.uniform(.6,1.2))
    def setze(s,t,cam=None):
        L_=[]
        for j,(a,p,v,r,d) in enumerate(s.E):
            u=(t-a)/d
            if 0<=u<1: x=(1-math.exp(-3.2*(t-a)))/3.2; L_.append((r,j,p+v*x+Vector((0,0,.5*s.g*(t-a)**2)),r*min(1,(t-a)/.07+.25)**.5*(.55+.75*u**.6)*min(1,(1-u)/.42)**.8,1.25*u**.8))
        if len(L_)>s.n: L_.sort(key=lambda q:-q[0]); L_=L_[:s.n]
        slot=[None]*s.n
        for r,j,p,g,f in L_:
            k=j%s.n
            while slot[k] is not None: k=(k+1)%s.n
            if cam is not None: g*=min(1,max(0,((p-cam).length-.50)/1.3))      # Wolken direkt vor der Kamera bleiben klein
            slot[k]=(p,g,f)
        s.B.setze([x or (Vector((0,0,-90)),0) for x in slot])
class Splitter:
    """mehrere Funkenkraenze nacheinander: (Zeit, Ort, Weite, Dauer, Dicke)"""
    def __init__(s,name,farbe,E,k=3,n=30,st=1.8): s.O=[Funken(f'{name}{i}',farbe,st,n,i+3) for i in range(k)]; s.E=sorted(E,key=lambda e:e[0])
    def setze(s,t,c):
        A=[e for e in s.E if 0<=t-e[0]<e[3]][-len(s.O):]
        for i,o in enumerate(s.O):
            if i<len(A): e=A[i]; o.setze(e[1],t-e[0],c,e[2],e[3],e[4])
            else: o.aus()
class Haut:
    """Oberflaeche des Schaedels im Kopfraum"""
    def __init__(s,ob,nur=0):
        me=ob.data; s.b=BVHTree.FromPolygons([v.co.copy() for v in me.vertices],[tuple(p.vertices) for p in me.polygons if not nur or max(p.vertices)<nur])   # nur=198: allein die glatte Haut, ohne Zaehne, Augen und Stacheln
    def nah(s,p): q=s.b.find_nearest(Vector(p)); return q[0],q[1]
    def rund(s,y,w,zc=None):
        """Punkt an der Stelle y, Winkel w um die Laengsachse (0 = +x, 90 = oben)"""
        zc=float(np.interp(y,(-8.2,-7.7,-6.6,-5.0,-3.4,-2.0,-.6,1.0,2.6),(.55,.75,1.0,1.35,1.7,1.9,1.7,1.3,.6)))+.12 if zc is None else zc
        d=Vector((math.cos(w),0,math.sin(w))); q=s.b.ray_cast(Vector((0,y,zc))+d*9,-d); return (q[0],q[1]) if q[0] else s.nah(Vector((0,y,zc))+d*3)
class Wunde:
    """gluehender Schnitt auf der Haut; waechst entlang der Linie, brennt hell und bleibt als dunkle Narbe"""
    def __init__(s,name,PN,breit,t0,dauer,kopf,farbe='sonne'):
        s.P=[Vector(p) for p,_ in PN]; s.N=[Vector(n) for _,n in PN]; s.b,s.t0,s.d=breit,t0,dauer; n=len(PN); s.O=[]
        for j,c in enumerate((('#3a0a08',.9),('#ff8a1c' if farbe=='sonne' else '#b9c4ee',1.6),('#fff2b0' if farbe=='sonne' else '#ffffff',2.1))): o=mesh_ob(f'{name}{j}',[(0,0,0)]*(2*n),[(i*2,i*2+1,i*2+3,i*2+2) for i in range(n-1)]); o.data.materials.append(leuchtstoff(f'{name}_{j}',*c)); o.parent=kopf; o.visible_shadow=False; s.O.append(o)
    def setze(s,t):
        u=t-s.t0; n=len(s.P); k=max(0.,min(1.,u/s.d)); hell=1.15*math.exp(-max(0,u-s.d)/.28)
        for j,o in enumerate(s.O):
            if u<0: netz(o,[(0,0,0)]*(2*n)); continue
            w=(1.,.62*min(1,.32+hell),.30*hell)[j]; V_=[]
            for i in range(n):
                x=i/(n-1); T=(s.P[min(i+1,n-1)]-s.P[max(i-1,0)]).normalized(); q=T.cross(s.N[i]).normalized(); f=math.sin(math.pi*min(1,max(0,x/max(k,1e-3))))**.7 if x<=k else 0.; z=1+.35*math.sin(i*2.3+j); c=s.P[i]+s.N[i]*(.035+.02*j); r=s.b*w*f*z; V_+=[tuple(c+q*r),tuple(c-q*r)]
            netz(o,V_)
def spalten(G):
    """Schaedel und Kiefer in zwei Haelften (x<0, x>0), Schnittflaechen gluehen"""
    glut=ball_stoff('Schnittglut',(('#f0560c',1.1),('#ffa02c',1.5),('#fff0b0',1.9)),rauch=('#c03010','#7a1408')); H_={}
    for sd in(-1,1):
        e=bpy.data.objects.new(f'Haelfte{sd}',None); bpy.context.scene.collection.objects.link(e); L_=[]
        for nm,src in(('skull',G.l['skull']),('jaw',G.jaw)):
            o=src.copy(); o.data=src.data.copy(); bpy.context.scene.collection.objects.link(o); o.parent=e; bm=bmesh.new(); bm.from_mesh(o.data); r=bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,0),plane_no=(sd,0,0),clear_inner=True); ed=[x for x in r['geom_cut'] if isinstance(x,bmesh.types.BMEdge)]; F_=bmesh.ops.holes_fill(bm,edges=ed,sides=0)['faces']
            ms=o.data.materials; ko=ms[len(ms)-1]; ms.pop(index=len(ms)-1); ms.append(glut); ms.append(ko); k=len(ms)-2     # Kontur bleibt das letzte Material
            for f in F_: f.material_index=k
            bm.to_mesh(o.data); bm.free(); o.data.update(); L_.append(o)
            for m in o.modifiers:
                if m.type=='SOLIDIFY': m.material_offset=len(ms)-1
        H_[sd]=(e,L_)
    return H_

def abtrennen(G):
    """Leuchtrute und vordere Rueckenkaemme als eigene Teile (werden im Kampf abgeschnitten)"""
    src=G.l['skull']; bm=bmesh.new(); bm.from_mesh(src.data); bm.verts.ensure_lookup_table(); seen=set(); In=[]
    for v in bm.verts:
        if v.index in seen: continue
        st=[v]; seen.add(v.index); I=[]
        while st:
            u=st.pop(); I.append(u.index)
            for e in u.link_edges:
                w=e.other_vert(u)
                if w.index not in seen: seen.add(w.index); st.append(w)
        A=np.array([bm.verts[i].co[:] for i in I]); lo,hi=A.min(0),A.max(0)
        if len(I)==18 and hi[1]<-2.0 and abs(lo[0])<.3: In.append((I,(lo+hi)/2,12.95+.12*(lo[1]+5.4),V(-1.6-1.3*len(In),-2.,6.5),7.+len(In)))
        elif (len(I)==120 and lo[1]<-9) or (len(I)==146 and hi[1]<-9): In.append((I,(0,-5.,6.),12.80,V(-3.,-4.5,8.),3.2))
    R=[]
    for I,m,tc,v,w in In:
        o=src.copy(); o.data=src.data.copy(); bpy.context.scene.collection.objects.link(o); o.parent=None; o.name='LevTeil'; b2=bmesh.new(); b2.from_mesh(o.data); b2.verts.ensure_lookup_table(); keep=set(I); bmesh.ops.delete(b2,geom=[x for x in b2.verts if x.index not in keep],context='VERTS'); b2.to_mesh(o.data); b2.free(); R.append((o,tc,Vector([float(x) for x in m]),v,w))
    weg_=set(i for I,*_ in In for i in I); bmesh.ops.delete(bm,geom=[x for x in bm.verts if x.index in weg_],context='VERTS'); bm.to_mesh(src.data); bm.free(); src.data.update(); return R
