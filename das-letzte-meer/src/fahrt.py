"""Kamera steht nie still: kleine, klare Fahrten fuer ruhige Stellen (Regel 31). fahrt(film,t,o,z) -> (o,z). Ausserhalb der Stellen aendert sich nichts.
Arten (Namen aus der Liste der 12 Bewegungen): orbit = 360 Arc / Backward Orbit, bogen = Vertical Arc / Crane Down, dolly = Dolly In, seit = Side Tracking, kipp = Tilt"""
import json,os,numpy as np
_D=os.path.dirname(os.path.abspath(__file__)); _C={}
TAB=json.load(open(os.environ.get('FAHRT',_D+'/fahrt.json'))) if os.path.exists(os.environ.get('FAHRT',_D+'/fahrt.json')) else {}
H=.01
def kurve(T,dauer):
    """T=(t0,t1,t2,t3): 0 -> -1/2 -> +1/2 -> 0, rund an den Ecken, im Kreis ueber das Filmende"""
    n=int(round(dauer/H)); t0,t1,t2,t3=T; x=(np.arange(n)*H-t0)%dauer; y=np.interp(x,[0,t1-t0,t2-t0,t3-t0],[0,-.5,.5,0],right=0.)
    m=35; w=1-(np.arange(-m,m+1)/(m+1.))**2; w/=w.sum(); return np.convolve(np.r_[y[-m:],y,y[:m]],w,'valid')
def _lade(film):
    if film not in _C: d=TAB.get(film,dict(dauer=1.,F=[])); _C[film]=(d['dauer'],[(a,A,kurve(T,d['dauer'])) for T,a,A in d['F']])
    return _C[film]
def wert(y,t,dauer): n=len(y); x=(t%dauer)/H; i=int(x)%n; u=x-int(x); return y[i]*(1-u)+y[(i+1)%n]*u
def dreh(o,z,art,a):
    """o,z: (...,3); a: Betrag je Bild"""
    d=o-z; r=np.stack([-d[...,1],d[...,0],0*d[...,0]],-1); r=r/np.maximum(np.linalg.norm(r,axis=-1,keepdims=True),1e-6); a=np.asarray(a)[...,None]
    if art in('orbit','weg'):
        c,s=np.cos(a),np.sin(a); e=np.concatenate([d[...,:1]*c-d[...,1:2]*s,d[...,:1]*s+d[...,1:2]*c,d[...,2:]],-1); return z+e*(1+(.35*np.abs(a) if art=='weg' else 0)),z
    if art=='bogen':
        h=np.linalg.norm(d[...,:2],axis=-1,keepdims=True); L=np.linalg.norm(d,axis=-1,keepdims=True); w=np.arctan2(d[...,2:],h)+a; return z+np.concatenate([d[...,:2]/h*L*np.cos(w),L*np.sin(w)],-1),z
    if art=='dolly': return z+d*(1-a),z
    if art=='seit': return o+r*a,z+r*a*.35
    if art=='kipp': return o,z+np.array((0,0,1.))*np.linalg.norm(d,axis=-1,keepdims=True)*np.tan(a)
    raise ValueError(art)
def fahrt(film,t,o,z):
    D,F=_lade(film); o=np.array(tuple(o),float); z=np.array(tuple(z),float)
    for art,A,y in F:
        v=wert(y,t,D)
        if abs(v)>1e-5: o,z=dreh(o,z,art,v*A)
    return o,z
def bilder(film,fps=30):
    """Bilder, die neu gerechnet werden muessen"""
    D,F=_lade(film); return [i for i in range(int(round(D*fps))) if any(abs(wert(y,i/fps,D))>2e-4 for _,_,y in F)]
