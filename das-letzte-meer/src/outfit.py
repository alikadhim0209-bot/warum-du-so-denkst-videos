from clothes import *
import bmesh
def lerp(a,b,t): return a+(b-a)*t
def sst(x,a,b):
    t=max(0,min(1,(x-a)/(b-a))); return t*t*(3-2*t)
def ribbon_grid(name,P0,du,dv,nu,nv,mat):
    V=[];F=[]
    for j in range(nv+1):
        for i in range(nu+1): V.append(P0+du*(i/nu-0.5)+dv*(j/nv))
    for j in range(nv):
        for i in range(nu): a=j*(nu+1)+i; F.append((a,a+1,a+nu+2,a+nu+1))
    ob=mesh_ob(name,V,F); ob.data.materials.append(mat); return ob
def thick(ob,t=0.004):
    m=ob.modifiers.new('Dicke','SOLIDIFY'); m.thickness=t; m.offset=0; return m
def finish(ob,line=0.0022):
    store_rest(ob); 
    if line: outline(ob,line)
    return ob
def build_outfit(h):
    body,rig=h['parts']['body'],h['rig']; sk=Skin(body,rig); C={}
    D=sk.dom; legs=('pelvis','thigh_l','thigh_r','calf_l','calf_r'); tors=('spine_01','spine_02','spine_03','clavicle_l','clavicle_r','pelvis')
    leather=cloth_mat('Leder','#4a3026','#271820','#120b14',1.6,0.5,0.72,0.55,'#2c1c18'); leatherD=cloth_mat('LederDunkel','#38292a','#1d1420','#0d0912',1.6,0.55,0.66,0.5,'#1b1217')
    mshirt=cloth_mat('Hemd','#3b3d48','#1f1f2d','#100f1a',1.3,0.4,0.55,0.5,'#25232c'); mpant=cloth_mat('Hose','#3a3440','#1f1a2a','#0f0c18',1.0,0.4,0.42,0.6,'#26202a')
    mcoat=cloth_mat('Mantel','#27304f','#141833','#090a1c',0.9,0.6,0.50,0.6,'#1a1e34'); mscarf=cloth_mat('Schal','#c3202b','#6e0f27','#36081f',0.9,0.5,0.80,0.4,'#8e1624')
    iron=metal('Eisen'); brass=metal('Messing','#b08a45','#5e4128','#2a1a1c',rust=0.15); mband=cloth_mat('Binde','#d9cdb8','#8d7c80','#4c3f55',2.5,0.4,0.62,0.45,'#a8937c')
    # Hemd und Hose
    torcond=lambda i,c: (D[i] in tors or (D[i].startswith('upperarm') and abs(c.x)<0.215)) and 0.98<c.z<1.605
    nackt=h.get('nackt')
    if not nackt: C['shirt']=shell(sk,'Hemd',torcond,lambda c:0.007,2,0.004,7); C['shirt'].data.materials.append(mshirt)
    def poff(c): return 0.010+0.016*sst(c.z,0.75,0.45)+0.010*sst(c.z,0.95,0.80)*sst(c.z,0.5,0.8)
    C['pants']=shell(sk,'Hose',lambda i,c: D[i] in legs and 0.33<c.z<1.10,poff,4,0.013,5.0,(1,1,0.55)); C['pants'].data.materials.append(mpant)
    # Mantel oben, vorne offen
    def opened(c): return c.y<-0.02 and abs(c.x+0.01)<(lerp(0.085,0.178,sst(c.z,1.10,1.44))-0.055*sst(c.z,1.50,1.62) if h.get('nackt') else lerp(0.050,0.105,sst(c.z,1.12,1.55)))
    C['coat']=shell(sk,'Mantel',lambda i,c:(D[i] in tors or (D[i].startswith('upperarm') and abs(c.x)<(0.262 if nackt else 0.235))) and 1.06<c.z<(1.70 if nackt else 1.60) and not opened(c) and not(nackt and c.z>1.56 and abs(c.x)<0.112-0.35*max(0,c.y-0.03)),lambda c:0.024+0.006*sst(c.z,1.3,1.1),6,0.007,6.0)
    C['coat'].data.materials.append(mcoat)
    tb=BVHTree.FromPolygons([v.co for v in C['coat'].data.vertices]+[c for c in sk.co],[tuple(p.vertices) for p in C['coat'].data.polygons]+[tuple(x+len(C['coat'].data.vertices) for x in p.vertices) for p in body.data.polygons if all(D[v] in tors or (nackt and D[v].startswith(('upperarm','neck')) and abs(sk.co[v].x)<.27) for v in p.vertices)])
    # Mantelschoesse (werden simuliert)
    P,N,ax=ring_path(sk,(0,-0.015,1.09),(0,0,1),72,0.012,0.5,tb)
    order=sorted(range(72),key=lambda i: math.atan2(P[i].x,-(P[i].y+0.015)))   # -pi..pi, 0 = vorn
    ang=[math.degrees(math.atan2(P[i].x,-(P[i].y+0.015))) for i in order]
    rnd=random.Random(7)
    def at_ang(a):
        a=(a+180)%360-180
        for k in range(len(ang)):
            a0,a1=ang[k-1],ang[k]
            if k==0: a0-=360
            if a0<=a<=a1: f=(a-a0)/max(1e-6,a1-a0); return P[order[k-1]].lerp(P[order[k]],f),N[order[k-1]].lerp(N[order[k]],f).normalized()
        return P[order[-1]].copy(),N[order[-1]].copy()
    panels=[]
    for (a0,a1,Lg,out) in ((30,112,0.80,0.0),(100,183,0.86,0.006),(177,260,0.88,0.0),(248,330,0.78,0.006)):
        nu,nv=16,22; V=[];F=[]; zig=[rnd.uniform(0.0,0.20)*(1 if i%2 else 0.35)+0.05*math.sin(i*1.7+a0) for i in range(nu+1)]
        for j in range(nv+1):
            for i in range(nu+1):
                p,n=at_ang(lerp(a0,a1,i/nu)); t=j/nv; tt=t*(1-zig[i]*sst(t,0.55,1.0))
                V.append(p+n*(out+0.20*tt**1.15+0.012*math.sin(i*1.25)*t)+Vector((0,0,-Lg*tt)))
        for j in range(nv):
            for i in range(nu): a=j*(nu+1)+i; F.append((a,a+1,a+nu+2,a+nu+1))
        o=mesh_ob('Schoss',V,F); g=o.vertex_groups.new(name='Pin')
        for j in range(3): g.add([j*(nu+1)+i for i in range(nu+1)],(1.0,1.0,0.6)[j],'REPLACE')
        panels.append(o)
    tails=join(panels,'Mantelschoesse'); tails.data.materials.append(mcoat); sk.bind(tails,only=['pelvis','spine_01']); C['tails']=tails
    # Schal: zwei dicke Windungen
    def loop(c,rx,ry,tilt,ra,rb,ph):
        V=[];F=[];n=56;k=14; R=Matrix.Rotation(tilt,3,'X')
        for i in range(n):
            a=2*math.pi*i/n; cc=Vector(c)+R@Vector((math.cos(a)*rx,math.sin(a)*ry,0.006*math.sin(3*a+ph))); d=(R@Vector((math.cos(a),math.sin(a),0))).normalized(); up=R@Vector((0,0,1))
            for j in range(k):
                b=2*math.pi*j/k; f=1+0.16*math.sin(4*b+2.0*a+ph)+0.10*math.sin(3*a+2*b)
                V.append(cc+d*(ra*f*math.cos(b))+up*(rb*f*math.sin(b)))
        for i in range(n):
            for j in range(k): F.append((i*k+j,((i+1)%n)*k+j,((i+1)%n)*k+(j+1)%k,i*k+(j+1)%k))
        return mesh_ob('Schlinge',V,F)
    if h.get('nackt'): sc=join([loop((0,-0.006,1.632),0.112,0.108,0.20,0.028,0.030,0),loop((0,-0.026,1.600),0.142,0.130,0.36,0.033,0.036,1.8),loop((0.0,-0.064,1.572),0.146,0.130,0.62,0.030,0.036,3.1)],'Schal')
    else: sc=join([loop((0,-0.012,1.655),0.088,0.092,0.22,0.030,0.036,0),loop((0,-0.022,1.615),0.112,0.112,0.34,0.034,0.038,1.8),loop((0.0,-0.040,1.575),0.120,0.112,0.62,0.026,0.036,3.1)],'Schal')
    sc.data.materials.append(mscarf); sk.bind(sc,fixed={'neck_01':0.35,'spine_03':0.65}); C['scarf']=sc
    st=[]
    for (x,w,L,z) in ((0.055,0.17,1.45,1.63),(-0.01,0.14,1.10,1.60)):
        nu,nv=6,46; V=[];F=[]
        for j in range(nv+1):
            t=j/nv; ww=w*(0.45+0.55*sst(t,0,0.18))
            for i in range(nu+1):
                f=i/nu-0.5; zg=0.10*(abs(f)*2)*sst(t,0.85,1)
                V.append(Vector((x+t*L*0.55*(1-zg)+0.02*math.sin(i*2.1),0.085+t*L*0.82*(1-zg)+0.012*math.sin(i*2.2),z+f*ww+0.05*math.sin(t*5)-0.10*t)))
        for j in range(nv):
            for i in range(nu): a=j*(nu+1)+i; F.append((a,a+1,a+nu+2,a+nu+1))
        o=mesh_ob('Schalende',V,F); g=o.vertex_groups.new(name='Pin'); g.add(range((nu+1)*2),1,'REPLACE'); st.append(o)
    st=join(st,'Schalenden'); st.data.materials.append(mscarf); sk.bind(st,fixed={'spine_03':1.0}); C['scarftails']=st
    # Guertel, Riemen, Taschen
    G=[]
    def belt(c,axv,w,off,mat,bv,th=0.007,n=56): P,N,a=ring_path(sk,c,axv,n,off,0.5,bv); G.append(band('Riemen',P,N,a,w,th,True,mat)); return P,N,a
    def buckle(P,N,a,i,w,mat):
        n=N[i]; M=frame_from(n,a); G.append(torus('Schnalle',Matrix.Translation(P[i]+n*0.010)@M.to_4x4(),w*0.62,0.0055,mat,1.0,0.85,16,6)); G.append(box('Dorn',P[i]+n*0.013,M,(w*1.1,0.006,0.006),mat))
    P1=belt((0,-0.015,1.105),(0.02,0,1),0.052,0.004,leatherD,tb); i=min(range(56),key=lambda k:P1[0][k].y+abs(P1[0][k].x-0.01)*2); buckle(*P1,i,0.052,brass)
    P2=belt((0,-0.015,1.055),(0.26,0.02,1),0.036,0.022,leather,tb); i=min(range(56),key=lambda k:P2[0][k].y+abs(P2[0][k].x+0.04)*2); buckle(*P2,i,0.038,iron)
    P3=belt((0,-0.02,1.33),Vector((-0.30,0,0.50)).cross(Vector((0,1,0))),0.046,0.010,leather,tb,0.007,64)
    i=min(range(64),key=lambda k:P3[0][k].y*2+abs(P3[0][k].z-1.42)); buckle(*P3,i,0.046,brass)
    for (P,N,a),angs in ((P2,(62,96,-74)),):
        for q in angs:
            k=min(range(len(P)),key=lambda k:abs(((math.degrees(math.atan2(P[k].x,-(P[k].y+0.015)))-q)+180)%360-180)); n=N[k]; M=frame_from(n,(0,0,1)); c=P[k]+n*0.028-Vector((0,0,0.055))
            G.append(box('Tasche',c,M,(0.085,0.105,0.045),leather,0.22)); G.append(box('Klappe',c+n*0.010+Vector((0,0,0.035)),M,(0.092,0.050,0.040),leatherD,0.25)); G.append(torus('Knopf',Matrix.Translation(c+n*0.033+Vector((0,0,0.018)))@M.to_4x4(),0.006,0.004,brass,1,1,10,6))
    gear=join(G,'Riemenzeug'); sk.bind(gear,only=['pelvis','spine_01','spine_02','spine_03','clavicle']); C['gear']=gear
    # Schulterpanzer links
    gr=h.get('schulter',1.0); J=Vector((0.225+0.02*(gr>1),-0.02,1.545)); a=Vector((0.62,0,-0.78)).normalized(); u=Vector((0.78,0,0.62)).normalized(); y=Vector((0,1,0)); PL=[]
    lam=[(-0.115,-0.005,0.035,0.112),(-0.020,0.045,0.100,0.122),(0.028,0.092,0.104,0.124),(0.074,0.136,0.100,0.118)]
    for k,(s0,s1,r0,r1) in enumerate(lam):
        r0*=gr; r1*=gr; s0*=gr; s1*=gr; lam[k]=(s0,s1,r0,r1); V=[];F=[];nu,nv=22,7; amax=math.radians(118-6*k)
        for j in range(nv+1):
            t=j/nv; s=lerp(s0,s1,t); r=lerp(r0,r1,math.sin(t*math.pi/2) if k==0 else t**1.5)
            for i in range(nu+1):
                f=lerp(-amax,amax,i/nu); pt=0.020*(math.cos(f)**2)*t*(1 if k else 0.6)
                V.append(J+a*(s+pt)+(u*math.cos(f)*1.02+y*math.sin(f)*0.98)*r)
        for j in range(nv):
            for i in range(nu): q=j*(nu+1)+i; F.append((q,q+1,q+nu+2,q+nu+1))
        o=mesh_ob('Platte',V,F); o.data.materials.append(iron); bpy.context.view_layer.objects.active=o; m=o.modifiers.new('d','SOLIDIFY'); m.thickness=0.007; m.offset=1
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.modifier_apply(modifier='d'); fix_normals(o)
        cw=0.55-0.17*k; sk.bind(o,fixed={'clavicle_l':cw,'upperarm_l':1-cw}); o.modifiers.clear(); PL.append(o)
        for f in (-88,-44,0,44,88):
            f=math.radians(f*(1-0.05*k)); s=lerp(s0,s1,0.80); r=lerp(r0,r1,0.97 if k==0 else 0.72)+0.007
            c=J+a*(s+0.012*math.cos(f)**2)+(u*math.cos(f)*1.02+y*math.sin(f)*0.98)*r; M=Matrix.Translation(c)@frame_from(u*math.cos(f)+y*math.sin(f),a).to_4x4()
            o=torus('Niete',M,0.0045,0.0045,brass,1,1,10,6); sk.bind(o,fixed={'clavicle_l':cw,'upperarm_l':1-cw}); o.modifiers.clear(); PL.append(o)
    pa=join(PL,'Schulterpanzer'); sk.arm(pa); C['pauldron']=pa
    # Unterarme
    def arm_axis(s): return Vector((s*0.42,-0.02,1.32)),Vector((s*0.57,-0.22,1.18))
    bl={b.name:b.head_local.copy() for b in rig.data.bones}
    def spiral(s,t0,t1,turns,off,w,mat,wob=0.0,n=150,name='Binde'):
        A,B=bl['lowerarm_'+('l' if s>0 else 'r')],bl['hand_'+('l' if s>0 else 'r')]; ax=(B-A).normalized(); u=ax.orthogonal().normalized(); v=ax.cross(u); P=[];N=[]
        for i in range(n):
            t=lerp(t0,t1,i/(n-1)); an=2*math.pi*turns*i/(n-1); d=u*math.cos(an)+v*math.sin(an); c=A.lerp(B,t); h_=sk.bvh.ray_cast(c+d*(0.085 if nackt else 0.14),-d); p=(h_[0] if h_[0] and (h_[0]-c).length<0.1 else c+d*0.055)
            P.append(p+d*(off+wob*math.sin(i*2.3))); N.append(d)
        for _ in range(2): P=[P[0]]+[(P[i-1]+P[i]*2+P[i+1])/4 for i in range(1,n-1)]+[P[-1]]
        return P,N,ax
    P,N,ax=spiral(-1,0.22 if nackt else 0.12,0.98,6.8 if nackt else 7.6,0.0025,0.036,mband,0.0004); o1=band('Bandage',P,N,ax,0.037,0.0022,False,mband)
    P,N,ax=spiral(-1,0.90,0.30 if nackt else 0.20,2.7 if nackt else 3.1,0.0055,0.03,mband,0.0004,90); o2=band('Bandage2',P,N,ax,0.026,0.002,False,mband)
    bd=join([o1,o2],'Bandagen'); sk.bind(bd,only=['lowerarm_r','hand_r']); C['bandage']=bd
    C['bracer']=shell(sk,'Armschiene',lambda i,c: D[i]=='lowerarm_l' and 0.12<((c-bl['lowerarm_l']).dot((bl['hand_l']-bl['lowerarm_l']).normalized())/(bl['hand_l']-bl['lowerarm_l']).length)<0.93,lambda c:0.008,2); C['bracer'].data.materials.append(leatherD)
    P,N,ax=spiral(1,0.20,0.88,4.2,0.0165,0.03,iron,0,120); ch=chain('KetteArm',P,iron,0.034,0.024,0.0046); sk.bind(ch,only=['lowerarm_l']); C['armchain']=ch
    # Handschuhe: Flaechen der Hand umfaerben (fingerlos)
    body.data.materials.append(leatherD); gi=len(body.data.materials)-1
    for p in body.data.polygons:
        ds=[D[v] for v in p.vertices]
        if all(d.startswith('hand_') or '_01_' in d and not d.startswith('upper') or (d.startswith('lowerarm_l')) for d in ds) and all('spine' not in d and 'clav' not in d for d in ds): p.material_index=gi
    # Stiefel
    boots=[]
    for s,n in ((1,'l'),(-1,'r')):
        ids=[i for i,c in enumerate(sk.co) if D[i] in ('foot_'+n,'ball_'+n,'calf_'+n) and c.z<0.42]
        o=sub_mesh(body,'Stiefel_'+n,ids); o.vertex_groups.clear(); no=[v.normal.copy() for v in o.data.vertices]
        for v,k in zip(o.data.vertices,no): v.co+=k*(0.013+0.010*sst(v.co.z,0.34,0.42)+(0.004 if v.co.z<0.06 else 0))
        bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.holes_fill(bm,edges=[e for e in bm.edges if e.is_boundary]); bm.to_mesh(o.data); bm.free()
        m=o.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=0.0095; bpy.context.view_layer.objects.active=o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.modifier_apply(modifier='r')
        smooth_mesh(o.data,10,0.5)
        for v in o.data.vertices:
            z=v.co.z; f=0.006*noise.noise(Vector((v.co.x*14,v.co.y*14,z*38)))*sst(z,0.05,0.14); d=Vector((v.co.x-s*0.19,v.co.y+0.02,0)); v.co+=d.normalized()*f if d.length>0 else Vector()
            v.co.z=max(z,0.004)
        o.data.shade_smooth(); o.data.materials.append(leather); bb=BVHTree.FromPolygons([v.co for v in o.data.vertices],[tuple(p.vertices) for p in o.data.polygons]); boots.append(o)
        # Sohle
        pts=[(v.co.x,v.co.y) for v in o.data.vertices if v.co.z<0.05]
        from mathutils.geometry import convex_hull_2d
        hu=[pts[i] for i in convex_hull_2d(pts)]; cx=sum(p[0] for p in hu)/len(hu); cy=sum(p[1] for p in hu)/len(hu)
        V=[];F=[];n_=len(hu)
        for zz,gr in ((-0.026,1.01),(-0.022,1.035),(0.004,1.035),(0.012,1.01)): V+=[Vector((cx+(p[0]-cx)*gr,cy+(p[1]-cy)*gr,zz)) for p in hu]
        for r in range(3):
            for i in range(n_): F.append((r*n_+i,r*n_+(i+1)%n_,(r+1)*n_+(i+1)%n_,(r+1)*n_+i))
        F+= [tuple(range(n_-1,-1,-1)),tuple(range(3*n_,4*n_))]; so=mesh_ob('Sohle',V,F); so.data.materials.append(leatherD); fix_normals(so); boots.append(so)
        for z,ti in ((0.125,0.25),(0.20,0.02),(0.27,-0.02),(0.345,0.03)):
            P,N,a_=ring_path(sk,(s*0.195,0.0 if z>0.15 else -0.015,z),(0,ti,1),36,0.002,0.13,bb); boots.append(band('Stiefelriemen',P,N,a_,0.024,0.006,True,leatherD)); i=min(range(36),key=lambda k:P[k].y); M=frame_from(N[i],(0,0,1)); boots.append(torus('Schn',Matrix.Translation(P[i]+N[i]*0.008)@M.to_4x4(),0.016,0.0038,brass,1,0.85,14,6))
    bt=join(boots,'Stiefel'); sk.bind(bt,only=['foot','ball','calf']); C['boots']=bt
    # verdeckte Haut entfernen
    dele={i for i,c in enumerate(sk.co) if D[i] in ('thigh_l','thigh_r','calf_l','calf_r','foot_l','foot_r','ball_l','ball_r') or (not nackt and torcond(i,c) and c.z<1.54 and abs(c.x)<0.19)}
    bm=bmesh.new(); bm.from_mesh(body.data); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm,geom=[f for f in bm.faces if all(v.index in dele for v in f.verts)],context='FACES'); bm.to_mesh(body.data); bm.free()
    for k in ('coat','tails','scarftails'): 
        store_rest(C[k])
    return C
def build_anchor():
    """Ankerklinge: Griff bei z=0, Spitze oben bei z~2.2"""
    iron=metal('Klinge','#7d8593','#3a4156','#171a2b',0.45,0.9); edge=metal('Schneide','#c9d2dc','#6b7690','#2a3048',0.05,1.0); wrap=bpy.data.materials.get('Binde') or cloth_mat('Binde','#d9cdb8','#8d7c80','#4c3f55'); brass=bpy.data.materials.get('Messing') or metal('Messing','#b08a45','#5e4128','#2a1a1c')
    rune=mat_new('Rune'); n=NT(rune.node_tree); g=n.add('ShaderNodeValue'); g.name='Glut'; g.outputs[0].default_value=2.0
    em=n.add('ShaderNodeEmission',i={'Color':hexc('#3df5e2')}); n.l.new(g.outputs[0],em.inputs[1]); n.add('ShaderNodeOutputMaterial',i={0:em.outputs[0]}); av=n.add('ShaderNodeOutputAOV'); av.aov_name='ID'; av.inputs[1].default_value=0.95
    O=[]; I=Matrix.Identity(4); Rx=Matrix.Rotation(math.pi/2,4,'X')
    def rod(z0,z1,r0,r1,mat,seg=16,sx=1,sy=1):
        V=[];F=[]
        for z,r in ((z0,r0*0.8),(z0+0.004,r0),(z1-0.004,r1),(z1,r1*0.8)): V+=[Vector((math.cos(2*math.pi*i/seg)*r*sx,math.sin(2*math.pi*i/seg)*r*sy,z)) for i in range(seg)]
        for k in range(3):
            for i in range(seg): F.append((k*seg+i,k*seg+(i+1)%seg,(k+1)*seg+(i+1)%seg,(k+1)*seg+i))
        F+=[tuple(range(seg-1,-1,-1)),tuple(range(3*seg,4*seg))]; o=mesh_ob('Stab',V,F); o.data.materials.append(mat); return o
    O.append(torus('Ring',Matrix.Translation((0,0,-0.335))@Rx,0.068,0.013,iron,1,1,28,10)); O.append(rod(-0.285,-0.235,0.030,0.034,iron)); O.append(rod(-0.24,0.24,0.0185,0.0195,iron))
    # Griffwicklung
    P=[];N=[]; nn=190
    for i in range(nn): a=2*math.pi*13*i/(nn-1); d=Vector((math.cos(a),math.sin(a),0)); P.append(d*(0.0200+0.0006*math.sin(i*1.7))+Vector((0,0,-0.232+0.462*i/(nn-1)))); N.append(d)
    O.append(band('Wicklung',P,N,Vector((0,0,1)),0.040,0.003,False,wrap))
    # Stock (Parierstange)
    st=rod(-0.29,0.29,0.027,0.027,iron); st.data.transform(Matrix.Translation((0,0,0.275))@Matrix.Rotation(math.pi/2,4,'Y')); O.append(st)
    for s in (1,-1):
        b=rod(-0.035,0.035,0.040,0.040,iron); b.data.transform(Matrix.Translation((s*0.30,0,0.275))@Matrix.Rotation(math.pi/2,4,'Y')); O.append(b); b=rod(-0.012,0.012,0.036,0.036,brass); b.data.transform(Matrix.Translation((s*0.20,0,0.275))@Matrix.Rotation(math.pi/2,4,'Y')); O.append(b)
    O.append(box('Nabe',Vector((0,0,0.285)),Matrix.Identity(3),(0.15,0.075,0.12),iron,0.18))
    # Klinge: Querschnitt mit Fase, nach oben breiter
    def slab(rows,mat_mid,mat_edge):
        V=[];F=[];MI=[]
        for (z,cx,hw,ht) in rows:
            e=min(0.045,hw*0.45); V+=[Vector((cx-hw,0,z)),Vector((cx-hw+e,-ht,z)),Vector((cx+hw-e,-ht,z)),Vector((cx+hw,0,z)),Vector((cx+hw-e,ht,z)),Vector((cx-hw+e,ht,z))]
        for r in range(len(rows)-1):
            for i in range(6): F.append((r*6+i,r*6+(i+1)%6,(r+1)*6+(i+1)%6,(r+1)*6+i)); MI.append(0 if i in (1,4) else 1)
        F+=[(5,4,3,2,1,0),tuple(range((len(rows)-1)*6,len(rows)*6))]; MI+=[0,0]
        o=mesh_ob('Klinge',V,F,False); o.data.materials.append(mat_mid); o.data.materials.append(mat_edge)
        for p,m in zip(o.data.polygons,MI): p.material_index=m
        fix_normals(o); return o
    rows=[(0.33,0,0.085,0.022),(0.40,0,0.112,0.026),(0.62,0,0.112,0.026),(0.66,0,0.104,0.026),(0.70,0,0.116,0.026),(1.10,0,0.124,0.026),(1.13,0.004,0.114,0.026),(1.18,0,0.128,0.026),(1.60,0,0.138,0.027),(1.74,0,0.150,0.030),(1.84,0,0.120,0.030),(1.93,0,0.012,0.006)]
    O.append(slab(rows,iron,edge))
    # Ankerarme mit Schaufeln
    for s in (1,-1):
        V=[];F=[];MI=[];M=16
        for i in range(M+1):
            t=i/M; an=lerp(math.radians(-88),math.radians(14),t); R=0.46; c=Vector((s*(R*math.cos(an)),0,1.80-(0.44+R*math.sin(an))*1.0)); 
            c=Vector((s*(0.03+0.47*math.sin(t*math.pi/2)),0,1.76-0.44*(1-math.cos(t*math.pi/2))**1.15)); 
            t2=min(1,t+0.01); c2=Vector((s*(0.03+0.47*math.sin(t2*math.pi/2)),0,1.76-0.44*(1-math.cos(t2*math.pi/2))**1.15)); tg=(c2-c); tg=tg.normalized() if tg.length>1e-7 else Vector((0,0,-1)); nr=Vector((-tg.z,0,tg.x))*s
            hw=lerp(0.075,0.042,t); ht=lerp(0.030,0.020,t)
            V+=[c+nr*hw,c+nr*(hw*0.35)+Vector((0,-ht,0)),c-nr*(hw*0.8)+Vector((0,-ht,0)),c-nr*hw,c-nr*(hw*0.8)+Vector((0,ht,0)),c+nr*(hw*0.35)+Vector((0,ht,0))]
        for r in range(M):
            for i in range(6): F.append((r*6+i,r*6+(i+1)%6,(r+1)*6+(i+1)%6,(r+1)*6+i)); MI.append(1 if i in (0,5) else 0)
        F+=[(5,4,3,2,1,0),tuple(range(M*6,(M+1)*6))]; MI+=[0,0]
        o=mesh_ob('Arm',V,F,False); o.data.materials.append(iron); o.data.materials.append(edge)
        for p,m in zip(o.data.polygons,MI): p.material_index=m
        fix_normals(o); O.append(o)
        # Schaufel (Pfeilspitze)
        tip=Vector((s*0.500,0,1.32)); pts=[(0.0,-0.17),(0.105,0.075),(0.045,0.055),(0.03,0.13),(-0.03,0.13),(-0.045,0.055),(-0.105,0.075)]
        V=[tip+Vector((x,0,z)) for x,z in pts]; k=len(pts); cF=tip+Vector((0,-0.034,0.03)); cB=tip+Vector((0,0.034,0.03)); V+=[cF,cB]; F=[(i,(i+1)%k,k) for i in range(k)]+[((i+1)%k,i,k+1) for i in range(k)]
        o=mesh_ob('Schaufel',V,F,False); o.data.materials.append(edge); fix_normals(o); O.append(o)
    # Runenriss in der Klinge
    rnd=random.Random(3)
    for sy in (-1,1):
        z=0.46; x=0.0; pts=[]
        while z<1.70: pts.append((x,z)); z+=rnd.uniform(0.045,0.10); x=rnd.uniform(-0.030,0.030)
        V=[];F=[]
        for i,(x,z) in enumerate(pts):
            w=0.0085*(0.35+math.sin(math.pi*i/(len(pts)-1))); V+=[Vector((x-w,sy*0.0285,z)),Vector((x+w,sy*0.0285,z))]
        for i in range(len(pts)-1): F.append((i*2,i*2+1,i*2+3,i*2+2))
        for i in range(2,len(pts)-2,2):
            x,z=pts[i]; d=rnd.choice((-1,1)); o=len(V); V+=[Vector((x,sy*0.0285,z-0.006)),Vector((x,sy*0.0285,z+0.006)),Vector((x+d*rnd.uniform(0.03,0.055),sy*0.0285,z+rnd.uniform(0.03,0.07)))]; F.append((o,o+1,o+2))
        o=mesh_ob('Riss',V,F,False); o.data.materials.append(rune); O.append(o)
    for z in (0.62,1.12):
        for sx in (-0.06,0.06):
            for sy in (-1,1): O.append(torus('Niet',Matrix.Translation((sx,sy*0.027,z+0.05))@Rx,0.007,0.006,brass,1,1,10,6))
    A=join(O,'Ankerklinge'); return A
