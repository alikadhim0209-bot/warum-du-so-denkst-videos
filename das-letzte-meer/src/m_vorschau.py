"""Strichvorschau Im Maul.  m_vorschau.py bogen ziel.jpg T0 T1 dT [breite] | film ziel.mp4"""
import sys,time
from m_tanz import *
import cv2, k2_vorschau as KV
UP,LO=KV.UP,KV.LO
rs=np.random.RandomState(3)
DORF=[(x,DORF_Y-.5-.9*(i%3)-.4*rs.rand()) for i,x in enumerate(np.linspace(-9,8,24)) if abs(x-KIND.x)>.9]
class Bild:
    def __init__(s,A,K,p,D,w=270,hh=480): s.A,s.K,s.p,s.D,s.w,s.h=A,K,p,D,w,hh; s.R=rs.rand(300,2)*np.array([90,110])-np.array([45,40])
    def zeichne(s,Tf):
        t=h(Tf); o,b,li,ro=s.K.film(Tf); q=(b-o).to_track_quat('-Z','Y')@Quaternion((0,0,1),math.radians(ro)); R=np.array(q.to_matrix()); C=np.array(o); f=li/36*s.h; w,hh=s.w,s.h; im=np.full((hh,w,3),(92,70,64),np.uint8)
        def pr(P): c=(np.atleast_2d(np.array(P,float))-C)@R; d=-c[:,2]; return np.stack([w/2+f*c[:,0]/np.maximum(d,.05),hh/2-f*c[:,1]/np.maximum(d,.05)],1),d
        u,d=pr(C+np.array(SONNE)*500)
        if d[0]>0: cv2.circle(im,tuple(np.clip(u[0],-4000,4000).astype(int)),int(f*.152),(70,170,250),-1)
        if 32.22<=Tf<34.92: cv2.putText(im,f'{Tf:.1f} MEER',(5,16),0,.5,(255,255,255),1); return im
        for x in range(-40,41,5):
            P,d=pr([(x,y,boden(x,y)) for y in np.arange(-40,61,1.)]); 
            for a,b_,c,e in zip(P,P[1:],d,d[1:]):
                if c>.4 and e>.4: cv2.line(im,tuple(np.clip(a,-3000,3000).astype(int)),tuple(np.clip(b_,-3000,3000).astype(int)),(80,82,96),1)
        for y in range(-40,61,5):
            P,d=pr([(x,y,boden(x,y)) for x in np.arange(-40,41,1.)])
            for a,b_,c,e in zip(P,P[1:],d,d[1:]):
                if c>.4 and e>.4: cv2.line(im,tuple(np.clip(a,-3000,3000).astype(int)),tuple(np.clip(b_,-3000,3000).astype(int)),(80,82,96),1)
        F_=[]; M=mon(t); Mj=kiefM(t)
        def fl(L,Q,c):
            Q=np.array(Q); P=[r@Q[:3,:3].T+Q[:3,3] for r in L]
            for a,b_ in zip(P,P[1:]):
                for i in range(len(a)): k=(i+1)%len(a); F_.append((np.array([a[i],a[k],b_[k],b_[i]]),c))
        fl(UP,M,(96,74,48)); fl(LO,Mj,(84,66,92))
        for sx in(1,-1):
            for i in range(13):
                y=-7.8+i*.46; L=(1.25 if i in(1,4,7) else .75)*(1-i*.03); x=sx*np.interp(y,(-8.2,-7.7,-6.6,-5.,-3.4,-2.),(.5,1.25,1.75,2.1,2.55,3.))*.8; z=karte('gaumen',x,y); F_.append((np.array([M@V(x-.18,y,z),M@V(x+.18,y,z),M@V(x,y,z-L)]),(200,215,225)))
                y=-7.2+i*.44; L=(1.35 if i in(0,3,6) else .7)*(1-i*.03); x=sx*np.interp(y,(-7.5,-6.8,-5.4,-3.6,-1.8),(.55,1.25,1.7,2.1,2.5))*.8; z=.1; F_.append((np.array([Mj@V(x-.18,y,z),Mj@V(x+.18,y,z),Mj@V(x,y,z+L)]),(200,215,225)))
        H_=np.array(M.translation); hi=np.array((M.to_3x3().normalized()@V(0,1,-.1))); B=np.array(basis(t),float); p1=H_+hi*14; p2=B+np.array((0,0,20.)); u=np.linspace(0,1,16)[:,None]; N=H_*(1-u)**3+p1*3*u*(1-u)**2+p2*3*u*u*(1-u)+B*u**3
        for a,b_ in zip(N,N[1:]): F_.append((np.array([a,b_]),(80,60,40),2.6*MK))
        for x,y in DORF+[(KIND.x,KIND.y)]: z=boden(x,y); g=1.1 if (x,y)==(KIND.x,KIND.y) else 1.65; F_.append((np.array([(x,y,z),(x,y,z+g)]),(140,90,170) if g>1.2 else (60,220,240),.42*g/1.65))
        F_.append((np.array([(-22,-31,4.),(4,-31,4.)]),(50,50,70),5.)); a_=np.linspace(0,6.283,17)
        for z in(.0,.8): F_+= [(np.array([(BRUNNEN.x+1.1*math.cos(a),BRUNNEN.y+1.1*math.sin(a),z),(BRUNNEN.x+1.1*math.cos(c),BRUNNEN.y+1.1*math.sin(c),z)]),(160,160,120),.12) for a,c in zip(a_,a_[1:])]
        if Tf>24.9: F_.append((np.array([wunde(t),wunde(t)+V(.01,0,0)]),(255,240,120),.5))
        j=min(s.A.n-1,int(round(t*HZ))); p=s.p; Mr,D,A_=s.A.pose(p,j,False); W=lambda n:np.array(Mr@p.P[n]); Tt=lambda n:np.array(Mr@p.tail(n)); Kf=lambda q:(70,150,255) if q=='l' else (240,170,90)
        for q in 'lr':
            c=Kf(q); F_+=[(np.array([W('thigh_'+q),W('calf_'+q)]),c,.17),(np.array([W('calf_'+q),W('foot_'+q)]),c,.12),(np.array([W('foot_'+q),Tt('foot_'+q)]),c,.10),(np.array([W('upperarm_'+q),W('lowerarm_'+q)]),c,.12),(np.array([W('lowerarm_'+q),W('hand_'+q)]),c,.10)]
        F_+=[(np.array([W('pelvis'),W('spine_03')]),(60,60,60),.30),(np.array([W('spine_03'),W('neck_01')]),(60,60,60),.34)]; hd=np.array(Mr@(p.P['head']+p.D['head']@V(0,0,.12))); na=np.array(Mr@(p.P['head']+p.D['head']@V(0,-.16,.12))); F_+=[(np.array([hd,hd+1e-3]),(150,190,235),.24),(np.array([hd,na]),(40,40,200),.06)]
        for q,c in(('r',(235,225,215)),('l',(40,120,255))):
            K_=np.array(ebbe(s.A,t) if q=='r' and Tf>WURF else s.A.klinge(q,j)); po=[s.D.pkt(q,x,1.) for x in np.linspace(0,1,9)]+[s.D.pkt(q,x,0.) for x in np.linspace(1,0,9)]; P=np.array([tuple(v) for v in po])@K_[:3,:3].T+K_[:3,3]; F_.append((P,c)); F_.append((np.array([K_[:3,3]+K_[:3,2]*.35,K_[:3,3]-K_[:3,2]*.42]),(40,40,160),.05))
        L=[]
        for x in F_:
            P,d=pr(x[0])
            if (d<.15).any(): continue
            L.append((d.mean(),P,x))
        for dm,P,x in sorted(L,key=lambda v:-v[0]):
            P=np.clip(P,-4000,4000).astype(np.int32); sh=min(1.,1.15-dm*.006); c=tuple(int(v*max(.3,sh)) for v in x[1])
            if len(x)==3: cv2.line(im,tuple(P[0]),tuple(P[1]),c,max(1,min(250,int(f*x[2]/dm))),cv2.LINE_AA)
            else: cv2.fillPoly(im,[P],c,cv2.LINE_AA); cv2.polylines(im,[P],True,tuple(int(v*.55) for v in c),1,cv2.LINE_AA)
        cv2.putText(im,f'{Tf:.1f}',(5,16),0,.5,(255,255,255),1,cv2.LINE_AA); return im
if __name__=='__main__':
    t0=time.time(); H_=Held(); A=ablauf(H_.p); K=KameraM(A); B=Bild(A,K,H_.p,H_.D); print(f'gerechnet {time.time()-t0:.0f}s n={A.n}',flush=True); m=sys.argv[1]
    if m=='bogen':
        a,b_,d=map(float,sys.argv[3:6]); W_=int(sys.argv[6]) if len(sys.argv)>6 else 216; I=[cv2.resize(B.zeichne(t),(W_,W_*16//9),interpolation=cv2.INTER_AREA) for t in np.arange(a,b_,d)]; k=int(1944//W_); I+=[np.zeros_like(I[0])]*((-len(I))%k); cv2.imwrite(sys.argv[2],np.vstack([np.hstack(I[i:i+k]) for i in range(0,len(I),k)]),[1,90])
    if m=='film':
        v=cv2.VideoWriter('/dev/shm/v.avi',cv2.VideoWriter_fourcc(*'MJPG'),30,(270,480)); [v.write(B.zeichne(i/30)) for i in range(NB)]; v.release(); os.system(f'ffmpeg -y -loglevel error -i /dev/shm/v.avi -pix_fmt yuv420p {sys.argv[2]}')
    print(f'fertig {time.time()-t0:.0f}s',flush=True); quit_()
