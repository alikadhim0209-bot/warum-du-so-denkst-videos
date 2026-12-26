"""waffe_held.py : Doppelwaffe (zwei Haelften + Kette) fuer den Helden.
Doppel(h) baut beide Haelften in die offene Szene; setze(...) legt sie in die Haende, seil(...) laesst die Kette haengen."""
from waffen2 import *
import waffen2 as w2
from pose import weapon_matrix
GZ=-.425                                             # Griffmitte (vor der Skalierung)
def flut_haelfte(T,g,k=.93,r=.0195):
    F=spitzform(.150,.90,.68,.44,.52); L_,G=fenster(umriss(F),.066,g,T); O=griff(T,T.wr,r=r/k,knauf=None)+blatt(T,F,loch=[L_])+G+sockel(T,.135)
    for z,q in((.34,.8),(.54,.95),(.74,1.0)): O.append(zacke((-.135,z),(-.245*q,z+.11),.052,.024,T.st,(-.01,.03)))
    return bewege(O,Matrix.Scale(k,4)@T_(0,0,-GZ))
def namen_schuetzen():
    """Stoffe des Helden umbenennen, damit gleichnamige Waffenstoffe (Leder, Gold ...) sie nicht ersetzen"""
    for n in ('Stahl','Schneide','Gold','Holz','Tau','Leder','Knochen','RotTau','Schwarz','Glut','Perle','Mond','Eis','Feder','Drache','Kupfer','Tag'):
        m=bpy.data.materials.get(n)
        if m: m.name='Held_'+n
class Doppel:
    k=.93; LEN=1.15; N=46
    def __init__(s,h):
        namen_schuetzen(); s.h=h; s.T=Teile(); s.teil={}
        alt=bpy.data.objects.get('Ankerklinge')
        if alt: alt.hide_render=alt.hide_viewport=True
        for q in 'rl':
            g=leucht('Flut_'+q,TUERKIS,True); O=flut_haelfte(s.T,g,s.k)
            for o in O:
                if 'rest' not in o.data.attributes: store_rest(o)
            o=join(O,'Flutsense_'+q)
            if q=='l': bewege([o],Matrix.Scale(-1,4,(1,0,0)))
            outline(o,.0022); s.teil[q]=o
        s.oese=Vector((0,0,(-.55-.122-.030-GZ)*s.k)); s.K=None; s.mz=np.array([v.co for v in s.teil['r'].data.vertices])
        me=s.teil['r'].data; i=[j for j,m in enumerate(me.materials) if m.name.startswith('Flut_')]; s.glas=np.unique([v for p in me.polygons if p.material_index in i for v in p.vertices])
    def setze(s,q,o,axis,flat):
        M=s.h.rig.matrix_world@weapon_matrix(o,axis,flat,0.0); w=s.teil[q]; w.matrix_world=M; bpy.context.view_layer.update()
        c=s.mz[s.glas]*np.array([1 if q=='r' else -1,1,1]); z=(c@np.array(M.to_3x3()).T)[:,2]+M.translation.z; N_=bpy.data.materials['Flut_'+q].node_tree.nodes; N_['ZO'].outputs[0].default_value=float(z.max()); N_['ZU'].outputs[0].default_value=float(z.min()); return M@s.oese
    def seil(s,P,Q,n=500,boden=.02,start=None):
        """Kette als Seil: haengt durch, liegt auf dem Koerper auf statt hindurchzugehen"""
        P,Q=np.array(P),np.array(Q); N=s.N; L=max(s.LEN,np.linalg.norm(P-Q)*1.04); l=L/(N-1); t=np.linspace(0,1,N)[:,None]; x=P*(1-t)+Q*t+np.array([0,-.10,-.25])*(4*t*(1-t)) if start is None else start.copy(); v=np.zeros_like(x); caps=s.h.caps(); r=.030
        for it in range(n):
            y=x+v*.93+np.array([0,0,-.0009]); 
            for _ in range(14):
                y[0],y[-1]=P,Q
                for a in(0,1):
                    d=y[a+1::2]-y[a:-1:2]; e=np.linalg.norm(d,axis=1)[:,None]+1e-9; c=d*(1-l/e)*.5; y[a:-1:2]+=c; y[a+1::2]-=c
            for a,b,ra,rb in caps:
                ab=b-a; u=np.clip(((y-a)@ab)/(ab@ab),0,1); p=a+u[:,None]*ab; d=y-p; e=np.linalg.norm(d,axis=1); R=ra+(rb-ra)*u+r; m=(e<R)&(np.arange(N)>3)&(np.arange(N)<N-4); y[m]+=d[m]*((R[m]/np.maximum(e[m],1e-6))-1)[:,None]
            y[:,2]=np.maximum(y[:,2],boden); y[0],y[-1]=P,Q; v=y-x; x=y
        s.x=x
        if s.K: bpy.data.objects.remove(s.K)
        s.K=s.T.kette([tuple(p) for p in x],L=.050,W=.034,r=.0070); store_rest(s.K) if 'rest' not in s.K.data.attributes else None; outline(s.K,.0018); return x

import waffen3 as w3
class Sonnenfresser(Doppel):
    """zwei Haelften aus waffen3 (Nummer nr) in den Haenden, die Sonne schwebt im Ring"""
    def __init__(s,h,nr=1,k=1.18,rg=.0205,gz=-.175,winkel=9):
        namen_schuetzen(); s.h=h; s.T=Teile(); s.teil={}; s.k=k; s.LEN=1.25; s.K=None; alt=bpy.data.objects.get('Ankerklinge')
        if alt: alt.hide_render=alt.hide_viewport=True
        fang={}; z_alt,st_alt,so_alt=w3.zwei,w3.stiel,w3.sonne
        def stiel(T,F,mat,g,b=.115,w=9,L=.38,so=None,r=.034): O,e=st_alt(T,F,mat,g,b,w,L,so,rg/k); p=(F[0][1]+F[3][-2])/2; fang['M']=T_(p[0],0,p[1]-.015)@RY(w); fang['L']=L; return O,e
        def zwei(T,O,e,**kw): fang['O']=O; return []
        w3.zwei,w3.stiel=zwei,stiel; S=w3.W[nr-1][0](s.T); w3.zwei,w3.stiel=z_alt,st_alt
        zu=Matrix.Scale(k,4)@T_(0,0,-gz)@fang['M'].inverted(); O=bewege(fang['O'],zu); s.mitte=zu@Vector((0,0,.50)); s.oese=Vector((0,0,(-fang['L']-.152-gz)*k)); s.glut=[m for m in bpy.data.materials if m.use_nodes and 'ZO' in m.node_tree.nodes]
        for o in O+S:
            if 'rest' not in o.data.attributes: store_rest(o)
        A=join(O,'SF_r'); B=A.copy(); B.data=A.data.copy(); bpy.context.scene.collection.objects.link(B); bewege([B],Matrix.Scale(-1,4,(1,0,0))); s.teil=dict(r=A,l=B); s.sonne=join(bewege(S,Matrix.Scale(k,4)@T_(0,0,-.50)),'SF_Sonne')
        for o in (A,B,s.sonne): outline(o,.0026)
        s.enden=[]
    def setze(s,q,o,axis,flat):
        M=s.h.rig.matrix_world@weapon_matrix(o,axis,flat,0.0); s.teil[q].matrix_world=M; bpy.context.view_layer.update(); m=s.mitte.copy(); m.x*=1 if q=='r' else -1; s.enden.append(M@m)
        if len(s.enden)>=2:
            c=(s.enden[-1]+s.enden[-2])/2; s.sonne.matrix_world=T_(*c)@(M.to_3x3().normalized() if False else Matrix.Identity(3)).to_4x4(); z=[(w.matrix_world@Vector(p)).z for w in s.teil.values() for p in w.bound_box]
            for g in s.glut: g.node_tree.nodes['ZO'].outputs[0].default_value=max(z); g.node_tree.nodes['ZU'].outputs[0].default_value=min(z)+.55*s.k
        return M@s.oese
import waffen4 as w4
class MondSonne(Sonnenfresser):
    """alte runde Form, groesser: rechte Hand Mond, linke Hand Sonne, der Kern (s.sonne) wandert"""
    def __init__(s,h,k=1.24,rg=.0205,gz=-.175,winkel=9):
        namen_schuetzen(); s.h=h; s.T=Teile(); s.teil={}; s.k=k; s.LEN=1.30; s.K=None; s.enden=[]; alt=bpy.data.objects.get('Ankerklinge')
        if alt: alt.hide_render=alt.hide_viewport=True
        fang={}; st_alt=w3.stiel
        def stiel(T,F,mat,g,b=.115,w=9,L=.38,so=None,r=.034): O,e=st_alt(T,F,mat,g,b,w,L,so,rg/k); p=(F[0][1]+F[3][-2])/2; fang['M']=T_(p[0],0,p[1]-.015)@RY(w); fang['L']=L; return O,e
        w3.stiel=stiel; m=w4.basis(s.T); F=w4.sichel(); A,_=w4.haelfte(s.T,F,m,True,[]); B,_=w4.haelfte(s.T,F,m,False,w4.strahlen(F,(s.T.br,m[0]),w4.TS,w4.LS)); w3.stiel=st_alt; S=w4.kern(s.T,m[1],m[0])
        s.zu=zu=Matrix.Scale(k,4)@T_(0,0,-gz)@fang['M'].inverted(); s.F=F; bewege(A,zu); bewege(B,Matrix.Scale(-1,4,(1,0,0))@zu); s.mitte=zu@Vector((0,0,.50)); s.oese=Vector((0,0,(-fang['L']-.152-gz)*k)); s.glut=[x for x in bpy.data.materials if x.use_nodes and 'ZO' in x.node_tree.nodes]
        for o in A+B+S:
            if 'rest' not in o.data.attributes: store_rest(o)
        s.teil=dict(r=join(A,'Mondklinge'),l=join(B,'Sonnenklinge')); s.sonne=join(bewege(S,Matrix.Scale(k,4)@T_(0,0,-.50)),'Sonnenkern')
        for o in (s.teil['r'],s.teil['l'],s.sonne): outline(o,.0026)
    def pkt(s,q,t,f=.5):
        """Punkt der Klinge in Griffkoordinaten: t von unten nach oben, f 0 innen .. 1 aussen"""
        p=w4.mitte_(s.F,t,f); v=s.zu@Vector((p[0],0,p[1])); v.x*=1 if q=='r' else -1; return v
    def focus(s,q): m=s.mitte.copy(); m.x*=1 if q=='r' else -1; return s.teil[q].matrix_world@m
    def kern(s,p,gr=1.0,dreh=None): s.sonne.matrix_world=T_(*p)@(dreh.to_4x4() if dreh else ID)@Matrix.Scale(gr,4)
    def glutlicht(s):
        z=[(w.matrix_world@Vector(p)).z for w in s.teil.values() for p in w.bound_box]
        for g in s.glut: g.node_tree.nodes['ZO'].outputs[0].default_value=max(z); g.node_tree.nodes['ZU'].outputs[0].default_value=min(z)
def leuchtstoff(name,f,st=1.5):
    m=mat_new(name); n=NT(m.node_tree); em=n.add('ShaderNodeEmission',i={'Color':hexc(f),'Strength':st}); n.add('ShaderNodeOutputMaterial',i={0:em.outputs[0]}); a=n.add('ShaderNodeOutputAOV'); a.aov_name='ID'; a.inputs[1].default_value=0.02; return m
FEUER=(('#d8230f',1.2),('#ff7a14',1.45),('#ffe07a',1.7)); SILBER=(('#8f96b8',1.0),('#dfe4f5',1.2),('#ffffff',1.4))
def schweif(name,punkte,farben=FEUER,lagen=(1.,.62,.26),zacken=.16,ende=1.15,hub=.008,blick=None):
    """Hiebspur: punkte = Liste (aussen, innen) von jetzt nach frueher; drei harte Farblagen"""
    n=len(punkte); O=[]
    for j,((c,st),br) in enumerate(zip(farben,lagen)):
        V=[]
        for i,(a,b) in enumerate(punkte):
            u=i/(n-1); w=br*(1-u)**ende*(1+zacken*math.sin(u*46+j)*(u>.04)); a,b=Vector(a),Vector(b); off=(Vector(blick)-a).normalized()*hub*j if blick else Vector(); V+=[tuple(a+off),tuple(a.lerp(b,min(1.05,w))+off)]
        o=mesh_ob(f'{name}{j}',V,[(i*2,i*2+1,i*2+3,i*2+2) for i in range(n-1)]); o.data.materials.append(leuchtstoff(f'{name}_{j}',c,st)); O.append(o)
    return O
MONDF=(('#15131f',1.0),('#5d6184',1.0),('#eef1ff',1.35))   # dunkel mit Mondlicht
SONNEF=(('#e8430c',1.15),('#ff7a14',1.45),('#ffe07a',1.7))   # zwischen Gelb und Rot
WASSER=(('#1b6a78',1.0),('#3fc0ba',1.15),('#eafffa',1.4))
def komet(name,K,r,farben=FEUER,lagen=(1.,.66,.34),blick=(0,0,0),hub=.02,ende=.8,zacken=.22,wel=(31,47)):
    """Schweif mit zwei Raendern; K = Mittellinie von vorn (Kopf) nach hinten, r = halbe Breite vorn"""
    K=[Vector(p) for p in K]; n=len(K); bl=Vector(blick); O=[]
    for j,((c,st),br) in enumerate(zip(farben,lagen)):
        V=[]
        for i,p in enumerate(K):
            u=i/(n-1); t=(K[min(i+1,n-1)]-K[max(i-1,0)]).normalized(); s_=(p-bl).normalized(); q=t.cross(s_).normalized(); w=r*br*(max(0,1-u))**ende; f=lambda k,ph: 1+zacken*(2*abs(math.sin(u*k+ph))**2.5-.5)*min(1,u*6); off=-s_*hub*j; V+=[tuple(p+q*w*f(wel[0],j)+off),tuple(p-q*w*f(wel[1],j*2+1)+off)]
        o=mesh_ob(f'{name}{j}',V,[(i*2,i*2+1,i*2+3,i*2+2) for i in range(n-1)]); o.data.materials.append(leuchtstoff(f'{name}_{j}',c,st)); O.append(o)
    return O
