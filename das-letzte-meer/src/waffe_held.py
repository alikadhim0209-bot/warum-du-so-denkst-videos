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
