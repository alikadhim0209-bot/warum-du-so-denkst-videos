import bpy, math, numpy as np
from mathutils import Vector, Matrix, Quaternion
X=Vector((1,0,0));Y=Vector((0,1,0));Z=Vector((0,0,1))
def V(*a): return Vector(a)
class Pose:
    """Eigene Vorwaertskinematik im Ruestungsraum: D = Verformung gegenueber der Ruhepose"""
    def __init__(s,rig):
        s.rig=rig; s.b={}; s.order=[]
        def rec(b):
            s.order.append(b.name); s.b[b.name]=dict(par=b.parent.name if b.parent else None,R=b.matrix_local.copy(),h=b.head_local.copy(),t=b.tail_local.copy())
            for c in b.children: rec(c)
        for b in rig.data.bones:
            if not b.parent: rec(b)
        # Tails folgen dem naechsten Gelenk
        for a,c in (('upperarm','lowerarm'),('lowerarm','hand'),('thigh','calf'),('calf','foot'),('foot','ball')):
            for q in 'lr': s.b[f'{a}_{q}']['t']=s.b[f'{c}_{q}']['h'].copy()
        s.g={}
        for q in 'lr':
            i,p,m=[s.b[f'{n}_01_{q}']['h'] for n in ('index','pinky','middle')]; h=s.b['hand_'+q]['h']; a=(p-i).normalized(); f=(m-h).normalized(); a=(a-f*a.dot(f)).normalized(); n=(f.cross(a) if q=='r' else a.cross(f)).normalized()
            s.b['hand_'+q]['t']=m.copy(); s.g[q]=dict(a=a,f=f,n=n,o=h.lerp((i+p)/2,0.86)+n*0.036)
        s.reset()
    def reset(s): s.loc=Vector(); s.own={}; s.calc()
    def calc(s,frm=0):
        s.D=getattr(s,'D',{}); s.P=getattr(s,'P',{})
        for n in s.order[frm:]:
            b=s.b[n]; p=b['par']
            if p: Dp,hp=s.D[p],s.P[p]; head=hp+Dp@(b['h']-s.b[p]['h'])
            else: Dp=Matrix.Identity(3); head=b['h']+s.loc
            if n=='pelvis': head=head+s.loc
            s.D[n]=(s.own[n]@Dp) if n in s.own else Dp.copy(); s.P[n]=head
    def upd(s,n): s.calc(s.order.index(n))
    def tail(s,n): b=s.b[n]; return s.P[n]+s.D[n]@(b['t']-b['h'])
    def rot(s,n,axis,deg):
        s.own[n]=Matrix.Rotation(math.radians(deg),3,axis)@s.own.get(n,Matrix.Identity(3)); s.upd(n)
    def aim(s,n,d,twist=0):
        b=s.b[n]; p=b['par']; Dp=s.D[p]; r=(Dp@(b['t']-b['h'])).normalized(); d=Vector(d).normalized(); q=r.rotation_difference(d).to_matrix()
        s.own[n]=Matrix.Rotation(math.radians(twist),3,d)@q; s.upd(n)
    def ik(s,a,b,target,pole,tw=(0,0)):
        A=s.P[a]; T=Vector(target); L1=(s.b[a]['t']-s.b[a]['h']).length; L2=(s.b[b]['t']-s.b[b]['h']).length; d=T-A; L=min(d.length,(L1+L2)*0.999); L=max(L,abs(L1-L2)*1.02); u=d.normalized()
        po=Vector(pole); po=(po-u*po.dot(u)).normalized(); c=(L1*L1+L*L-L2*L2)/(2*L1*L); s_=math.sqrt(max(0,1-c*c)); K=A+u*(L1*c)+po*(L1*s_); E=A+u*L
        s.aim(a,K-A,tw[0]); s.aim(b,E-K,tw[1])
    def hand(s,q,axis,fing):
        """axis: Richtung Daumenseite des Griffs (Weltachse der Waffe), fing: Fingerrichtung"""
        g=s.g[q]; n='hand_'+q; z=-Vector(axis).normalized(); f=Vector(fing); f=(f-z*f.dot(z)).normalized()
        R=Matrix((z,f,z.cross(f))).transposed(); r0=Matrix((g['a'],g['f'],g['a'].cross(g['f']))).transposed(); D=R@r0.inverted(); s.own[n]=D@s.D[s.b[n]['par']].inverted(); s.upd(n)
    def curl(s,q,ang=(60,75,45),thumb=(20,25,30),spread=0,each=None):
        g=s.g[q]
        for k,nm in enumerate(('index','middle','ring','pinky')):
            a3=each[nm] if each and nm in each else ang
            for j in range(3):
                n=f'{nm}_0{j+1}_{q}'; b=s.b[n]; f0=(b['t']-b['h']).normalized(); ax=f0.cross(g['n']).normalized(); Dp=s.D[b['par']]; s.own[n]=Matrix.Rotation(math.radians(a3[j]),3,(Dp@ax).normalized())
                if j==0 and spread: s.own[n]=Matrix.Rotation(math.radians(spread*(k-1.5)*(1 if q=='l' else -1)),3,(Dp@g['n']).normalized())@s.own[n]
                s.upd(n)
        for j in range(3):   # Daumen legt sich ueber die Finger
            n=f'thumb_0{j+1}_{q}'; b=s.b[n]; f0=(b['t']-b['h']).normalized(); tgt=(g['n']*0.6+g['a']*0.8) if j else (g['n']*1.0+g['a']*0.35); ax=f0.cross(tgt).normalized(); Dp=s.D[b['par']]; s.own[n]=Matrix.Rotation(math.radians(thumb[j]),3,(Dp@ax).normalized()); s.upd(n)
    def fist(s,q,ang=(70,88,55),thumb=(40,45,35)):
        """Geschlossene Faust: Daumen liegt quer ueber den Fingern"""
        s.curl(q,ang,(0,0,0)); g=s.g[q]
        for j in range(3):
            n=f'thumb_0{j+1}_{q}'; b=s.b[n]; f0=(b['t']-b['h']).normalized(); tg=g['a']*1.0+g['f']*(0.5 if j==0 else 0)+g['n']*(0.6 if j==0 else 0.1); ax=f0.cross(tg).normalized(); Dp=s.D[b['par']]; s.own[n]=Matrix.Rotation(math.radians(thumb[j]),3,(Dp@ax).normalized()); s.upd(n)
    def grip(s,q):
        g=s.g[q]; h='hand_'+q; D=s.D[h]; o=s.P[h]+D@(g['o']-s.b[h]['h']); return o,(D@-g['a']).normalized(),(D@g['n']).normalized()
    def wrist_for(s,q,o,axis,fing):
        """Wo muss das Handgelenk sein, damit der Griffpunkt bei o liegt?"""
        g=s.g[q]; z=-Vector(axis).normalized(); f=Vector(fing); f=(f-z*f.dot(z)).normalized(); R=Matrix((z,f,z.cross(f))).transposed(); r0=Matrix((g['a'],g['f'],g['a'].cross(g['f']))).transposed(); D=R@r0.inverted(); return Vector(o)-D@(g['o']-s.b['hand_'+q]['h'])
    def hold(s,q,o,axis,fing,pole,ang=(62,78,48),thumb=(24,30,34)):
        n=('upperarm_'+q,'lowerarm_'+q); w=s.wrist_for(q,o,axis,fing); s.ik(*n,w,pole); s.hand(q,axis,fing); s.curl(q,ang,thumb)
    def foot(s,q,ankle,pole=(0,-1,0),pitch=0,yaw=0):
        s.ik('thigh_'+q,'calf_'+q,ankle,pole); R=Matrix.Rotation(math.radians(yaw),3,'Z')@Matrix.Rotation(math.radians(pitch),3,'X'); s.own['foot_'+q]=R@s.D['calf_'+q].inverted(); s.upd('foot_'+q)
    def apply(s):
        pb=s.rig.pose.bones; M={}
        for n in s.order:
            b=s.b[n]; R=b['R']; m=(s.D[n]@R.to_3x3()).to_4x4(); m.translation=s.P[n]; M[n]=m; p=b['par']
            base=(M[p]@s.b[p]['R'].inverted()@R) if p else R; pb[n].rotation_mode='QUATERNION'; pb[n].matrix_basis=base.inverted()@m
def weapon_matrix(o,axis,flat_n,along=0.0):
    """Waffe so legen, dass Griffpunkt (z=along) bei o liegt, +Z = axis, Breitseite (lokal Y) = flat_n"""
    z=Vector(axis).normalized(); y=Vector(flat_n); y=(y-z*y.dot(z)).normalized(); x=y.cross(z); M=Matrix((x,y,z)).transposed().to_4x4(); M.translation=Vector(o)-z*along; return M
