"""Abstaende an den Treffern pruefen"""
from m_tanz import *
H=Held(); A=ablauf(H.p); D=H.D
def pk(q,T,rest=None): M=A.klinge_t(q,h(T)); return [M@D.pkt(q,a,f) for a in np.linspace(.1,.98,12) for f in(-1,0,1)]
for q,a,b in(('l',24.7,25.2),('l',40.8,41.3),('r',40.8,41.3),('r',27.9,28.0)):
    for T in np.arange(a,b,.04): v=min((p-wunde(h(T)) for p in pk(q,T)),key=lambda v:v.length); print(q,round(T,2),round(v.length,2),[round(x,2) for x in v])
G=Monster(MK); import k2_wirkung as kw; B=kw.Haut(G.l['skull'],198)
for T in np.arange(41.96,42.2,.03):
    t=h(T); Mi=mon(t).inverted(); j=int(t*HZ); P=np.array(A.rig[j])@np.array((0,0,1.1,1)); q,n=B.nah(Mi@Vector(P[:3])); d=((Mi@Vector(P[:3]))-q).dot(n)*MK; print('Stoss',round(T,2),'Abstand',round(d,2),[round(x,1) for x in P[:3]])
for T in(.3,1.0,1.6,3.,10.,20.): print('Maul',T,'oben',[round(min((mon(h(T))@V(*(mon(h(T)).inverted()@p)[:2],karte('gaumen',*(mon(h(T)).inverted()@p)[:2]))).z-p.z for p in pk(q,T)),2) for q in 'rl'])
quit_()
