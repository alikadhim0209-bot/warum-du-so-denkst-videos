"""rechnet die Fingerwinkel, mit denen die Haende das Buendel umfassen: nahe am Tuch, aber nie darin -> d_griff.json"""
from d_film import *
from mathutils.bvhtree import BVHTree
import itertools
s=Film(); s.setze(6.5); bpy.context.view_layer.update(); S=s.S.M; Mi=S.inverted()
V_=[];F_=[]
me=s.S.tuch.data; c=[Vector((v.co.x*1.03,v.co.y*1.07,v.co.z)) for v in me.vertices]; B=BVHTree.FromPolygons(c,[p.vertices for p in me.polygons])
def frei(p):
    q,n,_,d=B.find_nearest(p); return d if (p-q).dot(n)>0 else -d
RD=dict(index=.0095,middle=.0098,ring=.0095,pinky=.0085,thumb=.0115); G={}
def pts(m,q,k):
    P=[m.p.P[f'{k}_0{j}_{q}'] for j in(1,2,3)]+[m.p.tail(f'{k}_03_{q}')]; W=Mi@m.M; P=[W@v for v in P]; return [P[j].lerp(P[j+1],f) for j in range(3) for f in(.35,.7,1.)]
for wer,m in(('I',s.I),('L',s.L)):
    for q in 'lr':
        best={}
        def teste(A,D,K):
            m.p.curl(q,A,D)
            for k in K:
                W=D if k=='thumb' else A; d=[frei(v)-RD[k] for v in pts(m,q,k)]; tief=sum(min(0,x-.001) for x in d); e=-tief*400+(abs(d[2])*.6+abs(d[5])+abs(d[8])*1.6+max(0,d[7])*1.)*8+(.0006*(abs(W[2]-W[1]*.7)) if k!='thumb' else .004*sum(abs(x) for x in W)/10)
                if k not in best or e<best[k][0]: best[k]=(e,W,min(d),d[8])
        FI_=('index','middle','ring','pinky')
        for A in itertools.product(range(15,91,8),range(0,86,8),range(0,71,8)): teste(A,(0,0,0),FI_)
        for k in FI_:
            A0=best[k][1]; [teste(tuple(a+d for a,d in zip(A0,D_)),(0,0,0),(k,)) for D_ in itertools.product((-5,-2.5,0,2.5,5),repeat=3)]
        for D in itertools.product(range(-50,61,10),range(-30,51,10),range(-20,51,10)): teste((60,30,30),D,('thumb',))
        G[wer+q]={k:[float(x) for x in v[1]] for k,v in best.items()}
        for k,v in best.items(): print(wer,q,k,v[1],'kleinster Abstand mm',round(v[2]*1000,1),'Spitze',round(v[3]*1000,1),'E',round(v[0],2),flush=True)
json.dump(G,open('d_griff.json','w'),indent=0); print('OK'); quit_()
