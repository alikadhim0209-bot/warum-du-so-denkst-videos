"""Look + 2D-Kamera.  kampf_post.py test F1:12 ... | alle k n F1 ..."""
import sys,os,json,math,numpy as np,cv2
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import post
WD=__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__))); EX=WD+'/exr_k'; FR=WD+'/fr_k'; os.makedirs(FR,exist_ok=True)
def looks():
    """kampf_film ohne Blender laden: nur die look-Funktionen"""
    import types,re; q=open(os.path.dirname(os.path.abspath(__file__))+'/kampf_film.py').read(); q=q.replace('from kampf_lib import *','from kampf_kurz import *'); q=q[:q.index('def sim(name)')]; g={'__name__':'kf'}; exec(compile(q,'kampf_film','exec'),g); return g['ALL']
def treffer(im,n):
    """Schlagbild: hart in Schwarz/Weiss/Glut, zwei bis drei Bilder lang"""
    g=cv2.GaussianBlur(im,(0,0),1.6).astype(np.float32)@np.array([.14,.56,.30],np.float32); a,b=np.percentile(g,(52,86)); o=np.zeros_like(im); hell=(n%2==1); C=((14,8,10),(20,122,255),(235,250,255)) if hell else ((235,250,255),(20,40,216),(14,8,10)); o[:]=C[0]; o[g>a]=C[1]; o[g>b]=C[2]; k=cv2.Canny(cv2.GaussianBlur(im,(0,0),1.2),60,150); k=cv2.dilate(k,np.ones((3,3),np.uint8)); o[k>0]=C[0] if hell else C[2]; return cv2.GaussianBlur(o,(0,0),.8)
def do(A,name,i,out,res=(1080,1920),d=EX):
    t=i/30; b=f'{d}/{name}_{i:04d}'; J=json.load(open(b+'.json')); s=A[name](); p,(z,dx,dy)=s.look(t); p={k:v for k,v in p.items() if v is not None}; p['res']=res; tr=p.pop('treffer',0); p.setdefault('haar',True); p.setdefault('klar',.72); p.setdefault('haar_dunkel',.5); im=post.finish(b+'.exr',WD,(np.array(J['R']),J['f']),np.array(J['p']),p,t); w,h=res
    M=np.float32([[z,0,w/2*(1-z)+dx*w],[0,z,h/2*(1-z)+dy*h]]); im=cv2.warpAffine(im,M,(w,h),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
    if tr: im=treffer(im,tr)
    cv2.imwrite(out,im,[cv2.IMWRITE_JPEG_QUALITY,96])
if __name__=='__main__':
    m=sys.argv[1]; A=looks()
    if m=='test':   # Bogen: test ziel F1:0,6,12 F2:...
        R=[]
        for a in sys.argv[3:]:
            n,I=a.split(':')
            for i in I.split(','): f=f'/dev/shm/{n}_{i}.jpg'; do(A,n,int(i),f,(360,640),EX+'/t'); q=cv2.imread(f); cv2.putText(q,f'{n} {i}',(6,20),0,.6,(0,0,0),4); cv2.putText(q,f'{n} {i}',(6,20),0,.6,(255,255,255),1); R.append(q)
        k=6; R+=[np.zeros_like(R[0])]*((-len(R))%k); cv2.imwrite(sys.argv[2],np.vstack([np.hstack(R[j:j+k]) for j in range(0,len(R),k)]),[1,92])
    if m=='fein':
        for a in sys.argv[2:]:
            n,I=a.split(':'); [do(A,n,int(i),f'{WD}/out/fein_{n}_{i}.jpg',(1080,1920),EX+'/g') for i in I.split(',')]
    if m=='alle':
        k,n=int(sys.argv[2]),int(sys.argv[3]); L=[(x,i) for x in sys.argv[4:] for i in range(A[x]().nr())]
        for x,i in L[k::n]:
            if os.path.exists(f'{EX}/{x}_{i:04d}.json') and not os.path.exists(f'{FR}/{x}_{i:04d}.jpg'): do(A,x,i,f'{FR}/{x}_{i:04d}.jpg')
