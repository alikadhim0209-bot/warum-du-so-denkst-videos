"""Hoehenkarten im Maul (Zunge/Mundboden von oben, Gaumen von unten) im Kiefer- bzw. Kopfraum -> ../m_maul.npz"""
from k2_kern import *
from mathutils.bvhtree import BVHTree
H=Held(); D=H.D
for q in 'rl': print(q,[tuple(round(c,2) for c in D.pkt(q,t,f)) for t in(0,.25,.5,.75,.98) for f in(0,1.)])
print('oese',D.oese,'mitte',D.mitte)
G=Monster(1.5); X=np.linspace(-2.3,2.3,47); Y=np.linspace(-8.,1.,91)
def baum(o,nur):
    me=o.data; ids=[i for i,m in enumerate(me.materials) if m and m.name.startswith(nur)]; return BVHTree.FromPolygons([v.co.copy() for v in me.vertices],[tuple(p.vertices) for p in me.polygons if p.material_index in ids])
bj=baum(G.jaw,('LevBauch','LevMaul','LevZunge')); bs=baum(G.l['skull'],('LevHaut','LevMaul'))
def karte(b,rauf):
    Z=np.full((len(Y),len(X)),np.nan)
    for j,y in enumerate(Y):
        for i,x in enumerate(X):
            q=b.ray_cast(Vector((x,y,0.5 if 0 else (9 if rauf>0 else -9))),Vector((0,0,-rauf)))[0]
            if q: Z[j,i]=q.z
    return Z
zu=karte(bj,1); zo=karte(bs,-1); np.savez('../m_maul.npz',X=X,Y=Y,boden=zu,gaumen=zo)
for y in(-7.5,-7,-6,-5.2,-4.5,-3.6,-2.6,-1.5,-.5): j=int(np.argmin(abs(Y-y))); print(y,'Boden',[round(float(zu[j,i]),2) for i in(3,13,18,23,28,33,43)],'Gaumen',[round(float(zo[j,i]),2) for i in(3,13,18,23,28,33,43)])
quit_()
