"""Schnelle Vorschau (Strichfigur + Ungeheuer + Klingen) ohne Rendern.  k2_vorschau.py bogen ziel.jpg t0 t1 dt | film ziel.mp4 [t0 t1]"""
import sys,time
from k2_tanz import *
import cv2, world
def boden2(x,y): return 0.
def linien():
    """Umrisse des Kopfes: Ringe aus world.leviathan"""
    up=[(-8.2,0.55,0.5,0.35,0.25),(-7.7,0.75,1.25,0.75,0.35),(-6.6,1.0,1.75,1.05,0.4),(-5.0,1.35,2.1,1.35,0.4),(-3.4,1.7,2.55,1.75,0.5),(-2.0,1.9,3.0,2.25,0.8),(-0.6,1.7,3.05,2.35,1.4),(1.0,1.3,2.8,2.2,2.2),(2.6,0.6,2.5,2.1,2.4)]
    lo=[(-7.5,-0.05,0.55,0.15,0.4),(-6.8,-0.10,1.25,0.18,0.65),(-5.4,-0.15,1.7,0.2,0.8),(-3.6,-0.15,2.1,0.25,0.95),(-1.8,0.0,2.5,0.4,1.2),(0.4,0.3,2.5,0.6,1.5),(1.8,0.4,2.2,0.8,1.6)]
    def ring(s): return np.array([(s[2]*math.cos(a),s[0],s[1]+(s[3] if math.sin(a)>0 else s[4])*math.sin(a)) for a in np.linspace(0,2*math.pi,15)[:-1]])
    return [ring(s) for s in up],[ring(s) for s in lo]
UP,LO=linien()
class Bild:
    def __init__(s,A,K,p,w=270,h=480): s.A,s.K,s.p,s.w,s.h=A,K,p,w,h; rs=np.random.RandomState(3); s.R=rs.rand(260,2)*np.array([90,90])-np.array([45,30]); s.gr=[(x,y) for x in range(-40,41,4) for y in range(-20,61,4)]
    def zeichne(s,t):
        o,b,li,ro=s.K(t); q=(b-o).to_track_quat('-Z','Y')@Quaternion((0,0,1),math.radians(ro)); R=np.array(q.to_matrix()); C=np.array(o); f=li/36*s.h; w,h=s.w,s.h; im=np.full((h,w,3),(92,70,64),np.uint8)
        def pr(P): c=(np.atleast_2d(np.array(P,float))-C)@R; d=-c[:,2]; return np.stack([w/2+f*c[:,0]/np.maximum(d,.05),h/2-f*c[:,1]/np.maximum(d,.05)],1),d
        # Himmel/Boden
        G=[(math.cos(a)*400,math.sin(a)*400,0) for a in np.linspace(0,2*math.pi,60)]; g,d=pr(np.array(G)+C*np.array([1,1,0]))
        for (x,y),dd in zip(s.R,range(999)):
            u,dz=pr((x,y,0))
            if dz[0]>.5: cv2.circle(im,tuple(int(v) for v in np.clip(u[0],-999,9999)),max(1,int(f*.25/dz[0])),(60,60,72),-1)
        for x in range(-40,41,5):
            P,d=pr([(x,y,0) for y in np.arange(-20,61,1.)]); 
            for a,b_,c,e in zip(P,P[1:],d,d[1:]):
                if c>.4 and e>.4: cv2.line(im,tuple(np.clip(a,-3000,3000).astype(int)),tuple(np.clip(b_,-3000,3000).astype(int)),(80,82,96),1)
        for y in range(-20,61,5):
            P,d=pr([(x,y,0) for x in np.arange(-40,41,1.)])
            for a,b_,c,e in zip(P,P[1:],d,d[1:]):
                if c>.4 and e>.4: cv2.line(im,tuple(np.clip(a,-3000,3000).astype(int)),tuple(np.clip(b_,-3000,3000).astype(int)),(80,82,96),1)
        F=[]   # (Tiefe, Art, Punkte, Farbe, Dicke)
        M=mon(t); _,_,jw=mon_teile(t); jo=max(0,(jw-4)/27); Mj=M@T_(0,.2*jo,-.35*jo)@Matrix.Rotation(rad(jw),4,'X')
        def flaechen(L,Q,c):
            Q=np.array(Q); P=[r@Q[:3,:3].T+Q[:3,3] for r in L]
            for a,b_ in zip(P,P[1:]):
                for i in range(len(a)): k=(i+1)%len(a); F.append((np.array([a[i],a[k],b_[k],b_[i]]),c))
        flaechen(UP,M,(96,74,48)); flaechen(LO,Mj,(84,66,92))
        H=np.array(M.translation); hi=np.array((M.to_3x3().normalized()@V(0,1,-.1))); B=np.array(basis(t),float); p1=H+hi*14; p2=B+np.array((0,0,18.)); u=np.linspace(0,1,16)[:,None]; N=H*(1-u)**3+p1*3*u*(1-u)**2+p2*3*u*u*(1-u)+B*u**3
        for a,b_ in zip(N,N[1:]): F.append((np.array([a,b_]),(80,60,40),2.6*MK))
        j=min(s.A.n-1,int(round(t*HZ))); p=s.p; Mr,D,A_=s.A.pose(p,j,False); W=lambda n:np.array(Mr@p.P[n]); Tt=lambda n:np.array(Mr@p.tail(n)); Kf=lambda q:(70,150,255) if q=='l' else (240,170,90)
        for q in 'lr':
            c=Kf(q); F+=[(np.array([W('thigh_'+q),W('calf_'+q)]),c,.17),(np.array([W('calf_'+q),W('foot_'+q)]),c,.12),(np.array([W('foot_'+q),Tt('foot_'+q)]),c,.10),(np.array([W('upperarm_'+q),W('lowerarm_'+q)]),c,.12),(np.array([W('lowerarm_'+q),W('hand_'+q)]),c,.10)]
        F+=[(np.array([W('pelvis'),W('spine_03')]),(60,60,60),.30),(np.array([W('spine_03'),W('neck_01')]),(60,60,60),.34)]; hd=np.array(Mr@(p.P['head']+p.D['head']@V(0,0,.12))); na=np.array(Mr@(p.P['head']+p.D['head']@V(0,-.16,.12))); F+=[(np.array([hd,hd+1e-3]),(150,190,235),.24),(np.array([hd,na]),(40,40,200),.06)]
        for q,c in(('r',(235,225,215)),('l',(40,120,255))):
            K_=np.array(s.A.klinge(q,j)); po=[s.D.pkt(q,x,1.) for x in np.linspace(0,1,9)]+[s.D.pkt(q,x,0.) for x in np.linspace(1,0,9)]; P=np.array([tuple(v) for v in po])@K_[:3,:3].T+K_[:3,3]; F.append((P,c)); F.append((np.array([K_[:3,3]+K_[:3,2]*.35,K_[:3,3]-K_[:3,2]*.42]),(40,40,160),.05))
        for q,c in(('r',(250,240,235)),('l',(60,140,255))):      # Klingenspur der letzten Bilder
            pk=[]
            for k in range(9): K_=np.array(s.A.klinge_t(q,max(0,t-.012*k))); pk.append([np.array(s.D.pkt(q,.66,f))@K_[:3,:3].T+K_[:3,3] for f in(1.2,-.2)])
            if np.linalg.norm(pk[0][0]-pk[3][0])>.30:
                for a,b_ in zip(pk,pk[1:]): F.append((np.array([a[0],a[1],b_[1],b_[0]]),tuple(int(v*.75) for v in c)))
        L=[]
        for x in F:
            P,d=pr(x[0])
            if (d<.15).any(): continue
            L.append((d.mean(),P,x))
        for dm,P,x in sorted(L,key=lambda v:-v[0]):
            P=np.clip(P,-4000,4000).astype(np.int32); sh=min(1.,1.15-dm*.006); c=tuple(int(v*sh) for v in x[1])
            if len(x)==3: cv2.line(im,tuple(P[0]),tuple(P[1]),c,max(1,min(400,int(f*x[2]/dm))),cv2.LINE_AA)
            else: cv2.fillPoly(im,[P],c,cv2.LINE_AA); cv2.polylines(im,[P],True,tuple(int(v*.55) for v in c),1,cv2.LINE_AA)
        cv2.putText(im,f'{t:.2f}',(5,16),0,.5,(255,255,255),1,cv2.LINE_AA); return im
if __name__=='__main__':
    t0=time.time(); H_=Held(); A=ablauf(H_.p); K=Kamera2(A); B=Bild(A,K,H_.p); B.D=H_.D; print(f'gerechnet {time.time()-t0:.0f}s',flush=True); m=sys.argv[1]
    if m=='rechnen': pass
    if m=='bogen':
        a,b_,d=map(float,sys.argv[3:6]); I=[cv2.resize(B.zeichne(t),(W_:=int(sys.argv[6]) if len(sys.argv)>6 else 216,W_*16//9),interpolation=cv2.INTER_AREA) for t in np.arange(a,b_,d)]; k=int(1944//W_); I+=[np.zeros_like(I[0])]*((-len(I))%k); cv2.imwrite(sys.argv[2],np.vstack([np.hstack(I[i:i+k]) for i in range(0,len(I),k)]),[1,90])
    if m=='film':
        F_,_=zeit(TEMPO,DAUER); print('Filmbilder',len(F_),len(F_)/30); v=cv2.VideoWriter('/dev/shm/v.avi',cv2.VideoWriter_fourcc(*'MJPG'),30,(270,480)); [v.write(B.zeichne(t)) for t in F_]; v.release(); os.system(f'ffmpeg -y -loglevel error -i /dev/shm/v.avi -pix_fmt yuv420p {sys.argv[2]}')
    print(f'fertig {time.time()-t0:.0f}s',flush=True); quit_()
