from clothes import *; from outfit import lerp,sst
import bmesh
def nz(x,y,z=0,s=1.0): return noise.noise(Vector((x*s,y*s,z*s)))
def fb(x,y,s,o=4):
    t=0;a=1;k=0
    for i in range(o): t+=a*noise.noise(Vector((x*s,y*s,i*7.3))); k+=a; a*=0.5; s*=2.03
    return t/k
def ground_z(x,y):
    r=math.hypot(x,y); return fb(x+3,y-7,0.055,3)*2.6*sst(r,5,45)+fb(x,y,0.35,2)*0.16*sst(r,2.0,8)
def sand_mat(base='#77707a',shadow='#33344a',deep='#15162a'):
    TX=__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))+'/tex/'
    def tex(n,f,cs,sc=1/14.0):
        at=n.add('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']; mp=n.add('ShaderNodeMapping',i={'Vector':at,'Scale':(sc,-sc,sc)}); im=bpy.data.images.load(TX+f,check_existing=True); im.colorspace_settings.name=cs; t=n.add('ShaderNodeTexImage',i={0:mp.outputs[0]}); t.image=im; return t.outputs[0]
    def nrm(n):
        c=n.add('ShaderNodeSeparateColor',i={0:tex(n,'boden_n.png','Non-Color')}); v=n.add('ShaderNodeCombineXYZ',i={0:n.math('SUBTRACT',n.math('MULTIPLY',c.outputs[0],2),1),1:n.math('SUBTRACT',1,n.math('MULTIPLY',c.outputs[1],2)),2:0.0})
        g=n.add('ShaderNodeNewGeometry'); ad=n.add('ShaderNodeVectorMath',operation='ADD',i={0:g.outputs['Normal'],1:v.outputs[0]}); return n.add('ShaderNodeVectorMath',operation='NORMALIZE',i={0:ad.outputs[0]}).outputs[0]
    return toon('Sand',base,shadow,deep,brush=0.10,brush_scale=1.6,rim=0,base_fn=lambda n: tex(n,'boden.png','sRGB'),line_id=0.05,normal_fn=nrm,t1=0.36,t2=0.14)
def ground(mat,ext=170,n=230,flat_r=0):
    t=np.linspace(-1,1,n); ax=np.sign(t)*(np.abs(t)**2.4)*ext+t*6; V=[];
    for y in ax:
        for x in ax: V.append((x,y,ground_z(x,y)))
    F=[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for j in range(n-1) for i in range(n-1)]
    o=mesh_ob('Boden',V,F); o.data.materials.append(mat); store_rest(o); return o
def rocks(mat,n=140,seed=5,rmin=4,rmax=70,smin=0.12,smax=1.3,keep=lambda x,y:True):
    rnd=random.Random(seed); bases=[]
    for k in range(7):
        bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=3,radius=1)
        for v in bm.verts:
            c=v.co.copy(); q=1+0.45*noise.noise(c*1.1+Vector((k*9,0,0)))+0.16*noise.noise(c*3+Vector((k*5,3,0))); cel=noise.cell(c*1.7+Vector((k,k,k))); v.co=c*(q*(0.92+0.16*cel)); v.co.z*=0.72+0.5*rnd.random()*0.6
        me=bpy.data.meshes.new('Fels'); bm.to_mesh(me); bm.free(); me.materials.append(mat); me.shade_smooth(); o=bpy.data.objects.new('t',me); store_rest(o); bpy.data.objects.remove(o); bases.append(me)
    out=[]
    while len(out)<n:
        a=rnd.uniform(0,2*math.pi); r=rmin+(rmax-rmin)*rnd.random()**1.3; x,y=math.cos(a)*r,math.sin(a)*r
        if not keep(x,y): continue
        s=lerp(smin,smax,rnd.random()**3.2)*(0.6+r/rmax); o=bpy.data.objects.new('Fels',rnd.choice(bases)); bpy.context.scene.collection.objects.link(o); o.location=(x,y,ground_z(x,y)-0.15*s); o.rotation_euler=(rnd.uniform(-.3,.3),rnd.uniform(-.3,.3),rnd.uniform(0,6.3)); o.scale=(s,s*rnd.uniform(.7,1.2),s*rnd.uniform(.6,1.4)); out.append(o)
    return out
def tube(P,R,mat,k=10,name='Rohr',flat=1.0,cap=True,sm_=True):
    V=[];F=[]; n=len(P); up=Vector((0,0,1))
    for i in range(n):
        t=(P[min(i+1,n-1)]-P[max(i-1,0)]).normalized(); s=t.cross(up); s=s.normalized() if s.length>1e-3 else Vector((1,0,0)); u=s.cross(t)
        for j in range(k): a=2*math.pi*j/k; V.append(P[i]+s*(math.cos(a)*R[i]*flat)+u*(math.sin(a)*R[i]))
    for i in range(n-1):
        for j in range(k): F.append((i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j))
    if cap: F+=[tuple(range(k-1,-1,-1)),tuple(range((n-1)*k,n*k))]
    o=mesh_ob(name,V,F,sm_); o.data.materials.append(mat); return o
def wood(name,base,shadow,deep,plank=3.4,axis=2):
    def fn(n):
        at=n.add('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']; xyz=n.add('ShaderNodeSeparateXYZ',i={0:at}).outputs
        q=n.math('MULTIPLY',xyz[axis],plank); fr=n.math('FRACT',q); fl=n.math('FLOOR',q)
        cb=n.add('ShaderNodeCombineXYZ',i={0:n.math('MULTIPLY',xyz[0],0.35),1:n.math('MULTIPLY',fl,3.7),2:n.math('MULTIPLY',xyz[1],0.2)}); a=n.add('ShaderNodeTexNoise',i={'Vector':cb.outputs[0],'Scale':1.3,'Detail':4.0}).outputs[0]
        mp=n.add('ShaderNodeMapping',i={'Vector':at,'Scale':(0.8,0.8,9.0) if axis==2 else (0.8,9,0.8)}); g=n.add('ShaderNodeTexNoise',i={'Vector':mp.outputs[0],'Scale':1.0,'Detail':5.0}).outputs[0]
        c=n.mix(n.step(a,0.40,0.62),hexc(base),n.mix(0.5,hexc(base),hexc(shadow))); c=n.mix(n.step(g,0.60,0.64,0,0.55),c,hexc(shadow)); return n.mix(n.math('LESS_THAN',fr,0.075),c,hexc(deep))
    return toon(name,base,shadow,deep,brush=0.12,brush_scale=3,rim=0.35,base_fn=fn,line_id=0.3)
def ship(wreck=False,seed=3):
    rnd=random.Random(seed)
    if wreck: hull=wood('Rumpf','#4d4a50','#24253a','#0e0f1f'); dk=wood('Deck','#575259','#292a3e','#11121f',4,1); trim=wood('Leiste','#3a3740','#1c1c2e','#0c0c18',1); sailc=toon('Segel','#8b8787','#4a4a60','#23243a',brush=0.2,brush_scale=2,rim=0.2,line_id=0.45)
    else: hull=wood('Rumpf','#a8662f','#5e3030','#2e1a30'); dk=wood('Deck','#d29a55','#87523f','#4a2d3f',4,1); trim=wood('Leiste','#e0a63c','#8a5228','#4a2a2c',1); sailc=toon('Segel','#fdf6e6','#b9c0dd','#7f8dc0',brush=0.10,brush_scale=1.5,rim=0.2,line_id=0.45)
    L=13.0
    def beam(u): return 3.1*(1-abs(u)**(2.6 if u>0 else 5.5))**0.62*(1 if u<0 else 1) + (0.0 if u>0 else 0.0)
    def keel(u): return -2.6+3.4*max(0,u-0.55)**1.6*3.0+0.5*max(0,-u-0.6)
    def deck(u): return 1.7+0.9*u*u+(1.0*sst(u,0.55,0.75))+(1.7*sst(-u,0.42,0.52))+(0.9*sst(-u,0.72,0.80))
    def pt(u,v,s=1,o=0):
        b=beam(u)+o; z=keel(u)+(deck(u)-keel(u))*v; y=b*(math.sin(min(1,v*1.25)*math.pi/2)**0.72)*(1-0.10*sst(v,0.6,1)); return Vector((u*L+(1.9*sst(u,0.6,1)*v if u>0 else -0.7*v*sst(-u,0.7,1)),s*y,z))
    O=[]; nu,nv=54,18
    for s in (1,-1):
        V=[pt(-1+2*i/nu*0.995+0.002,j/nv,s) for j in range(nv+1) for i in range(nu+1)]; F=[]
        for j in range(nv):
            for i in range(nu):
                a=j*(nu+1)+i; c=V[a]
                if wreck and s==-1 and (noise.noise(Vector((c.x*0.33+seed,c.z*0.55,1.5)))+0.25*noise.noise(Vector((c.x*1.3,c.z*2.2,4))))>0.16 and 2<j: continue
                if wreck and s==1 and (noise.noise(Vector((c.x*0.30+9,c.z*0.5,3.5)))+0.25*noise.noise(Vector((c.x*1.3,c.z*2,8))))>0.27 and j>3: continue
                F.append((a,a+1,a+nu+2,a+nu+1) if s<0 else (a+nu+1,a+nu+2,a+1,a))
        o=mesh_ob('Rumpf',V,F); o.data.materials.append(hull); bpy.context.view_layer.objects.active=o; m=o.modifiers.new('d','SOLIDIFY'); m.thickness=0.11; m.offset=-1; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.modifier_apply(modifier='d'); O.append(o)
        for v,r in ((0.62,0.10),(0.80,0.10),(1.0,0.13)):
            P=[pt(-0.985+1.96*i/40,v,s,0.03) for i in range(41)]
            if wreck: cut=rnd.randint(8,30); P=P[:cut] if rnd.random()<0.5 else P[cut:]
            if len(P)>3: O.append(tube(P,[r]*len(P),trim,6))
        if wreck:
            for i in range(2,nu-2,2):
                u=-1+2*i/nu; P=[pt(u,j/12,s,-0.16) for j in range(0,13 if rnd.random()>0.3 else 9)]; O.append(tube(P,[0.11]*len(P),trim,6))
        else:
            for i in range(9):
                u=-0.40+0.105*i; c=pt(u,0.71,s,0.02); O.append(box('Luke',c,Matrix.Identity(3),(0.52,0.16,0.44),trim,0.12)); O.append(box('Loch',c+Vector((0,s*0.05,0)),Matrix.Identity(3),(0.36,0.14,0.30),flat_dark(),0.05)); O.append(tube([c+Vector((0,s*k,0.0)) for k in (0,0.35)],[0.09,0.11],flat_dark(),8))
    # Deck und Heck
    V=[];F=[]; q=40
    for i in range(q+1):
        u=-0.985+1.95*i/q; 
        for s in (1,0,-1): p=pt(u,0.90,s); V.append(Vector((p.x,p.y,p.z)))
    for i in range(q):
        if wreck and noise.noise(Vector((i*0.4,2,1)))>0.12: continue
        a=i*3; F+=[(a,a+3,a+4,a+1),(a+1,a+4,a+5,a+2)]
    o=mesh_ob('Deck',V,F,False); o.data.materials.append(dk); O.append(o)
    # Spiegelheck
    nb=10; V=[pt(-0.985,j/nv,s) for j in range(nv+1) for s in (1,-1)]; F=[(j*2,j*2+1,j*2+3,j*2+2) for j in range(nv)]; o=mesh_ob('Heck',V,F,False); o.data.materials.append(hull); O.append(o)
    win=flat('Fenster','#ffd98a' if not wreck else '#101426')
    for z,ny in ((2.6,3),(3.7,3)):
        for k in range(ny):
            yy=(k-(ny-1)/2)*1.15; c=Vector((-L*0.985-0.55-0.02*z,yy,z)); O.append(box('Rahmen',c,Matrix.Identity(3),(0.16,0.86,0.72),trim,0.1)); O.append(box('Fenster',c-Vector((0.06,0,0)),Matrix.Identity(3),(0.12,0.66,0.54),win,0.05))
    # Bugspriet und Masten
    b0=pt(0.93,1.0,1); b0.y=0; O.append(tube([b0-Vector((1.5,0,0.5)),b0+Vector((2.0,0,1.1)),b0+Vector((4.6,0,2.3))],[0.20,0.16,0.08],trim,8))
    masts=((0.42,12.5),(-0.06,14.5),(-0.60,10.5))
    for mi,(u,H) in enumerate(masts):
        z0=deck(u)*0.8; lean=Vector((-0.02*H,0,H)); base_=Vector((u*L,0,z0)); br=1.0
        if wreck: br=(0.45,0.80,0.30)[mi]; lean=lean+Vector((rnd.uniform(-1,1.5),rnd.uniform(-1,1),0))
        P=[base_+lean*(k/8*br)-Vector((0,0,1.5*(k==0))) for k in range(9)]; O.append(tube(P,[lerp(0.27,0.27-0.17*br,k/8) for k in range(9)],trim,8))
        for (h,w,hh) in ((0.34,4.3,3.7),(0.68,3.4,3.1),(0.93,2.4,0)):
            if h>br: continue
            c=base_+lean*h+Vector((0.18,0,0)); ti=rnd.uniform(-0.35,0.35) if wreck else 0; d=Vector((0,math.cos(ti),math.sin(ti))); O.append(tube([c-d*w,c-d*w*0.4,c+d*w*0.4,c+d*w],[0.06,0.11,0.11,0.06],trim,7))
            # Segel haengt zwischen dieser und der unteren Rah
            hs=lean.z*(0.30 if h>0.9 else 0.32 if h>0.5 else 0.26); nn,mm=(44,38) if wreck else (14,12); V=[];F=[]; w2=w*0.93; w1=w2*1.12
            for j in range(mm+1):
                t=j/mm
                for i in range(nn+1):
                    f=i/nn*2-1; bulge=(1-f*f)*math.sin(t*math.pi*0.92+0.1)*(1.35 if not wreck else 0.35); foot=0.35*(1-f*f)*sst(t,0.6,1)
                    V.append(c+d*(f*lerp(w2,w1,t))+Vector((bulge+0.1,0,-t*hs+foot+(0.25*noise.noise(Vector((f*3.5,t*4.8,mi))) if wreck else 0))))
            for j in range(mm):
                for i in range(nn):
                    if wreck and (noise.noise(Vector((i/nn*6.3+mi*5,j/mm*3.4+h*9,2)))+0.35*noise.noise(Vector((i/nn*22,j/mm*7,mi+3)))+0.45*(j/mm)**2)>0.06: continue
                    a=j*(nn+1)+i; F.append((a,a+1,a+nn+2,a+nn+1))
            if F: o=mesh_ob('Segel',V,F); o.data.materials.append(sailc); O.append(o)
        if not wreck or mi==1:
            for s in (1,-1):
                for k in (-1.1,0,1.1): e=pt(u+k/L,1.0,s); O.append(tube([e,base_+lean*0.62*br],[0.028,0.02],flat_dark(),4,cap=False))
    if not wreck:
        t=masts[1]; top=Vector((t[0]*L-0.02*14.5,0,deck(t[0])*0.8+14.5)); V=[top+Vector((-i*0.32,0.25*math.sin(i*0.9),-j*0.62+0.1*math.sin(i*0.8))) for j in range(3) for i in range(9)]; F=[(j*9+i,j*9+i+1,(j+1)*9+i+1,(j+1)*9+i) for j in range(2) for i in range(8)]; o=mesh_ob('Flagge',V,F); o.data.materials.append(toon('Flagge','#d3202c','#7d1230','#430a28',rim=0,line_id=0.8)); O.append(o)
    S=join(O,'Schiff'+('Wrack' if wreck else '')); store_rest(S); return S
_fd=[None]
def flat_dark():
    m=bpy.data.materials.get('TiefDunkel'); 
    if not m: m=flat('TiefDunkel','#0d0b16',0.2)
    return m
from head import flat
def skeleton(mat,n=9,H=9.5,step=3.4,x0=0):
    """Riesiges Gerippe: Wirbel + Rippenboegen, Laengsachse Y"""
    O=[]; rnd=random.Random(8)
    for i in range(n+5):
        y=i*step*0.62; s=1-abs(i-6)/16; O.append(tube([Vector((x0,y-0.75,H*s*0.98)),Vector((x0,y,H*s*1.0)),Vector((x0,y+0.75,H*s*0.98))],[0.55*s,0.85*s,0.55*s],mat,9)); O.append(tube([Vector((x0,y,H*s)),Vector((x0,y+0.5,H*s+1.1*s)),Vector((x0,y+1.1,H*s+2.0*s))],[0.36*s,0.24*s,0.04],mat,7))
    for i in range(n):
        s=1-abs(i-4)/13; y=i*step*0.62*1.45; h=H*(1-abs(i*1.45-6)/16)
        for sd in (1,-1):
            if rnd.random()<0.16: continue
            cut=1.0 if rnd.random()>0.25 else 0.62; P=[];R=[]
            for k in range(15):
                t=k/14*cut; a=t*math.pi*0.86; P.append(Vector((x0+sd*(math.sin(a)*H*0.56*s+0.2),y+0.9*math.sin(t*3)+0.1*sd,h*(0.5+0.5*math.cos(a))-0.9*t))); R.append(0.34*s*(1-0.72*t)+0.03)
            O.append(tube(P,R,mat,8))
    S=join(O,'Gerippe'); store_rest(S); return S
def leviathan():
    """Das Ding aus der Tiefe: Hals, Schaedel, Zaehne, gluehende Augen, Leuchtorgan"""
    skin=toon('LevHaut','#27324a','#10152a','#060814',brush=0.30,brush_scale=1.1,rim=0.9,line_id=0.3,spec=0.6,rough=0.35); belly=toon('LevBauch','#5a4a5e','#2a2038','#120c1e',brush=0.25,brush_scale=1.2,rim=0.6,line_id=0.34); tooth=toon('LevZahn','#e8dcc4','#8f7f8c','#463c58',brush=0.05,rim=0.4,line_id=0.7); mouth=flat('LevMaul','#4a0c1a',0.4)
    def glow(nm,c,g):
        m=mat_new(nm); n=NT(m.node_tree); v=n.add('ShaderNodeValue'); v.name='Glut'; v.outputs[0].default_value=g; em=n.add('ShaderNodeEmission',i={'Color':hexc(c)}); n.l.new(v.outputs[0],em.inputs[1]); n.add('ShaderNodeOutputMaterial',i={0:em.outputs[0]}); a=n.add('ShaderNodeOutputAOV'); a.aov_name='ID'; a.inputs[1].default_value=0.95; return m
    eye=glow('LevAuge','#ff4a22',7.0); lure=glow('LevLicht','#ffc060',9.0); O=[]; J=[]
    # Schaedel: Querschnitte entlang -Y (Schnauze vorn)
    def loft(secs,mat,k=22,shape=None):
        V=[];F=[]
        for (y,cz,rx,rt,rb) in secs:
            for j in range(k):
                a=2*math.pi*j/k; ca,sa=math.cos(a),math.sin(a); x=rx*math.copysign(abs(ca)**0.8,ca); z=cz+(rt if sa>0 else rb)*math.copysign(abs(sa)**0.9,sa); V.append(Vector((x,y,z)))
        n=len(secs)
        for i in range(n-1):
            for j in range(k): F.append((i*k+j,(i+1)*k+j,(i+1)*k+(j+1)%k,i*k+(j+1)%k))
        F+=[tuple(range(k)),tuple(range(n*k-1,(n-1)*k-1,-1))]; o=mesh_ob('S',V,F); o.data.materials.append(mat); fix_normals(o)
        for v in o.data.vertices: c=v.co; v.co+=v.normal*(0.22*noise.noise(c*0.9)+0.10*noise.noise(c*2.6))
        return o
    up=[(-8.2,0.55,0.5,0.35,0.25),(-7.7,0.75,1.25,0.75,0.35),(-6.6,1.0,1.75,1.05,0.4),(-5.0,1.35,2.1,1.35,0.4),(-3.4,1.7,2.55,1.75,0.5),(-2.0,1.9,3.0,2.25,0.8),(-0.6,1.7,3.05,2.35,1.4),(1.0,1.3,2.8,2.2,2.2),(2.6,0.6,2.5,2.1,2.4)]
    O.append(loft(up,skin))
    lo=[(-7.5,-0.05,0.55,0.15,0.4),(-6.8,-0.10,1.25,0.18,0.65),(-5.4,-0.15,1.7,0.2,0.8),(-3.6,-0.15,2.1,0.25,0.95),(-1.8,0.0,2.5,0.4,1.2),(0.4,0.3,2.5,0.6,1.5),(1.8,0.4,2.2,0.8,1.6)]
    J.append(loft(lo,belly))
    # Maul: dunkelroter Gaumen und Mundboden, Zahnfleischleisten, Zunge
    mouth=toon('LevMaul','#6a2230','#38101f','#1a0812',brush=0.22,brush_scale=1.6,rim=0.3,line_id=0.42); gum=toon('LevFleisch','#9a4550','#5a2032','#2a0d1c',brush=0.18,brush_scale=2.0,rim=0.5,line_id=0.46); zunge=toon('LevZunge','#b04a55','#6a2036','#320e1e',brush=0.22,brush_scale=1.4,rim=0.6,line_id=0.52)
    from mathutils.bvhtree import BVHTree
    def innen(o,rauf):
        o.data.materials.append(mouth)
        for q in o.data.polygons:
            if q.normal.z*rauf>.45 and q.center.y<.6: q.material_index=1
        return BVHTree.FromPolygons([v.co.copy() for v in o.data.vertices],[tuple(q.vertices) for q in o.data.polygons])
    bo,bu=innen(O[0],-1),innen(J[0],1)
    def zahn(P,R,k=9):
        # waagerechte Ringe statt Rohr: nichts verdreht sich, leicht gebogener Reisszahn mit Kante nach vorn
        V=[P[i]+Vector((math.cos(2*math.pi*j/k)*R[i],math.sin(2*math.pi*j/k)*R[i]*1.18,0)) for i in range(len(P)) for j in range(k)]; n=len(P); F=[(i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j) for i in range(n-1) for j in range(k)]+[tuple(range(k)),tuple(range((n-1)*k,n*k))]
        o=mesh_ob('Zahn',V,F,True); o.data.materials.append(tooth); fix_normals(o); return o
    def haut(b,x,y,rauf): q=b.ray_cast(Vector((x,y,rauf*9)),Vector((0,0,-rauf)))[0]; return q.z if q else None
    rnd=random.Random(4)
    def edge(secs,y):
        for a,b in zip(secs,secs[1:]):
            if a[0]<=y<=b[0]: f=(y-a[0])/(b[0]-a[0]); return [lerp(p,q,f) for p,q in zip(a,b)]
        return secs[-1]
    for sd in (1,-1):
        ZO=[]; ZU=[]
        for i in range(13):
            y=-7.8+i*0.46; L=(1.25 if i in (1,4,7) else 0.75)*rnd.uniform(0.8,1.15)*(1-i*0.03); e=edge(up,y); x=sd*e[2]*0.80; z=haut(bo,x,y,-1)
            if z is not None: O.append(zahn([Vector((x,y,z+0.25)),Vector((x,y,z-0.03)),Vector((x*1.03,y-0.09,z-L*0.38)),Vector((x*1.02,y-0.10,z-L*0.72)),Vector((x*0.97,y-0.02,z-L))],[0.22,0.22,0.175,0.10,0.010])); ZO.append(Vector((x,y,z)))
            y=-7.2+i*0.44; L=(1.35 if i in (0,3,6) else 0.7)*rnd.uniform(0.8,1.15)*(1-i*0.03); e=edge(lo,y); x=sd*e[2]*0.80; z=haut(bu,x,y,1)
            if z is not None: J.append(zahn([Vector((x,y,z-0.25)),Vector((x,y,z+0.03)),Vector((x*1.03,y-0.09,z+L*0.38)),Vector((x*1.02,y-0.10,z+L*0.72)),Vector((x*0.97,y+0.0,z+L))],[0.22,0.22,0.175,0.10,0.010])); ZU.append(Vector((x,y,z)))
        for Z_,L_ in((ZO,O),(ZU,J)): L_.append(tube([Z_[0]+Vector((-sd*.12,-.10,0))]+Z_+[Z_[-1]+Vector((0,.5,0))],[.10]+[.20+.03*(k%2) for k in range(len(Z_))]+[.06],gum,9))
        # Augen: vier gluehende Schlitze
        for (y,z,r) in ((-3.0,2.50,0.62),(-1.9,3.05,0.42),(-4.3,2.10,0.36)):
            e=edge(up,y); x=sd*e[2]*0.80; bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10,radius=r,location=(x,y,z)); o=bpy.context.object; o.scale=(0.75,1.5,0.62); bpy.ops.object.transform_apply(location=True,scale=True,rotation=True); o.data.materials.append(eye); o.data.shade_smooth(); O.append(o)
            O.append(tube([Vector((x*0.98,y-1.0*r/0.4*0.8,z+0.05)),Vector((x*1.05,y,z+r*0.95)),Vector((x*0.98,y+1.2*r/0.4*0.8,z+0.35))],[0.05,0.20*r/0.4,0.10],skin,8))
        # Hoerner und Kiemenstacheln
        for (y,z,L,b) in ((0.2,3.2,4.6,0.42),(1.2,2.4,3.6,0.36),(1.9,1.3,2.9,0.30),(1.9,0.0,2.4,0.26)):
            P=[Vector((sd*(1.9+0.30*b*4*t+L*0.42*t),y+L*0.85*t,z+L*0.62*math.sin(t*1.5)*(1 if z>1 else 0.1))) for t in [k/8 for k in range(9)]]; O.append(tube(P,[b*(1-t/8.2) for t in range(9)],skin,8))
    # Leuchtorgan
    P=[Vector((0.5*math.sin(t*3),-3.2-6.6*t**1.15,4.0+2.9*math.sin(t*2.75)-1.0*t*t)) for t in [k/14 for k in range(15)]]; O.append(tube(P,[0.20*(1-0.72*k/14) for k in range(15)],skin,8)); bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10,radius=0.30,location=P[-1]); o=bpy.context.object; o.data.materials.append(lure); o.data.shade_smooth(); O.append(o)
    for i in range(9): y=-5.2+i*0.9; e=edge(up,min(2.5,y)); z=e[1]+e[3]*0.92; O.append(tube([Vector((0,y,z-0.2)),Vector((0,y+0.5,z+0.8)),Vector((0,y+1.2,z+1.5+0.12*i))],[0.32,0.2,0.02],skin,6,flat=0.45))
    J.append(tube([Vector((0,.4-6.2*u,.12+.34*math.sin(u*math.pi*.9)+.10*u)) for u in[k/11 for k in range(12)]],[.34*(lerp(1.15,.98,k/11) if k<8 else (.92,.80,.58,.22)[k-8]) for k in range(12)],zunge,16,flat=2.9))
    head=join(O,'LevKopf'); jaw=join(J,'LevKiefer')
    # Hals: Rohr mit Bauchplatten und Stachelkamm
    N=44; P=[]; R=[]
    for i in range(N+1):
        t=i/N; P.append(Vector((5.0*math.sin(t*3.4)*t,1.4+10*math.sin(t*2.2)+8*t*t,0.6-27*t+3.5*math.sin(t*3.1)))); R.append(lerp(2.35,4.0,sst(t,0,0.8))*(1+0.05*math.sin(i*2.4)))
    nk=tube(P,R,skin,20); 
    for v in nk.data.vertices: v.co+=v.normal*(0.25*noise.noise(v.co*0.6)+0.1*noise.noise(v.co*2))
    nk.data.materials.append(belly)
    for p in nk.data.polygons:
        if len(p.vertices)==4 and p.normal.y<-0.45: p.material_index=1
    K=[nk]
    for i in range(1,N,2):
        t=(P[i+1]-P[i-1]).normalized(); b=Vector((0,1,0)); b=(b-t*b.dot(t)).normalized(); c=P[i]+b*R[i]*0.92; L=2.2*math.sin(math.pi*min(1,i/N+0.15))+0.8; K.append(tube([c,c+b*L*0.6-t*0.4,c+b*L-t*1.3],[0.55,0.3,0.03],skin,6,flat=0.4))
    neck=join(K,'LevHals')
    for o in (head,jaw,neck): store_rest(o)
    root=bpy.data.objects.new('Leviathan',None); bpy.context.scene.collection.objects.link(root); hp=bpy.data.objects.new('LevKopfDreh',None); bpy.context.scene.collection.objects.link(hp); hp.parent=root
    neck.parent=root; head.parent=hp; jaw.parent=hp; return dict(root=root,head=hp,jaw=jaw,neck=neck,skull=head)
