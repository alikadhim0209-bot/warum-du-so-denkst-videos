"""Kamerawege der Filme ohne Blender-Szene nachrechnen: python kamera_weg.py n s l e  -> schreibt R und p richtig in <film>_kamera.npz (nur diese zwei)"""
import sys,re,math,numpy as np
from scipy.interpolate import PchipInterpolator as PC
import bpy
from mathutils import Vector,Quaternion
W=__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
class Kurve:
    def __init__(s,K): z=[k[0] for k in K]; s.a,s.b=z[0],z[-1]; s.f=PC(z,np.array([np.r_[tuple(np.atleast_1d(np.array(x,float)).ravel() for x in k[1:])] for k in K]),axis=0)
    def __call__(s,t): return s.f(min(s.b,max(s.a,t)))
def block(tx,name):
    i=re.search(rf'^{name}=',tx,re.M).start(); j=i+len(name)+1; d=0; k=j
    while True:
        c=tx[k]; d+=(c in '([')-(c in ')]'); k+=1
        if d==0 and c in ')]': return tx[j:k]
DA=dict(n=63.5,s=68.,l=61.4,e=67.)
def weg(n,datei):
    tx=open(datei).read(); g=dict(DAUER=DA[n],math=math,Vector=Vector,V=lambda *a:a)
    for m in re.findall(r'^(K0=[^\n;]*|KN=[^\n;]*)',tx,re.M):
        exec(m,g)
    K=[Kurve(eval(block(tx,'KAM'),g))]
    if n=='n': K.append(Kurve(eval(block(tx,'KAM2'),g)))
    return K
if __name__=='__main__':
    from fahrt import fahrt; FA=True   # mit den neuen Fahrten
    for n in sys.argv[1:]:
        n,_,d=n.partition(':'); K=weg(n,d or dict(n='n_film.py',s='s_film.py',l='l_tanz.py',e='e_tanz.py')[n]); z=dict(np.load(f'{W}/{n}_kamera.npz',allow_pickle=True)); N=len(z['f']); R=[];p=[];f=[]
        ez=lambda x:(lambda u:u*u*(3-2*u))(min(1,max(0,x)))
        for i in range(N):
            t=i/30; k=K[0](t)
            if n=='n': q=ez((t-28.3)/1.1)*(1-ez((t-41.4)/.9)); k=k*(1-q)+K[1](t)*q
            fo,fz=fahrt(n,t,k[:3],k[3:6]) if FA else (k[:3],k[3:6]); o,zl=Vector(fo),Vector(fz); q=(zl-o).to_track_quat('-Z','Y')@Quaternion((0,0,1),math.radians(k[7])); R.append(np.array(q.to_matrix())); p.append(np.array(o)); f.append(k[6]/36.)
        z.update(R=np.array(R),p=np.array(p)); print(n,'f alt/neu',z['f'][0],f[0]); z['f']=np.array(f); np.savez(f'{W}/{n}_kamera.npz',**z)
