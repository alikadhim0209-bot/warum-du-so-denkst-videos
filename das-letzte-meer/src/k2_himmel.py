"""Rundum-Himmel fuer die lange Kamerafahrt: Fischauge, Mitte = senkrecht oben, Rand = 100 Grad.  k2_himmel.py n"""
import numpy as np, cv2, math, sys
from skygen import sm, ramp, PAL
TM=math.radians(100); LICHT=np.array((0,1,.46)); LICHT=LICHT/np.linalg.norm(LICHT)
PAL2=dict(gold=PAL['gold'],rot=PAL['rot'],fin=[(0,'#050209'),(.15,'#0d0512'),(.32,'#1c0a1c'),(.5,'#3a1022'),(.68,'#7c2422'),(.85,'#e0642c'),(1,'#ffd98a')],hell=[(0,'#1a1f3c'),(.15,'#2b3560'),(.32,'#4d5a8c'),(.5,'#8d86a8'),(.68,'#dba488'),(.85,'#ffd48c'),(1,'#fffbe6')])
def rausch(U,V,rs,f,o=6,p=.52):
    s=np.zeros_like(U); a=1.; t=0.
    for i in range(o):
        n=64; g=rs.rand(n,n).astype(np.float32); g=np.pad(g,2,mode='wrap'); z=16; g=cv2.resize(g,None,fx=z,fy=z,interpolation=cv2.INTER_CUBIC); k=f*2**i; ox,oy=rs.rand(2)*n; s+=a*cv2.remap(g,(((U*k+ox)%n+2)*z).astype(np.float32),(((V*k+oy)%n+2)*z).astype(np.float32),cv2.INTER_LINEAR); t+=a; a*=p
    return s/t
def dom(N,seed=33):
    q=(np.arange(N,dtype=np.float32)+.5)/N*2-1; X,Y=np.meshgrid(q,q); r=np.hypot(X,Y); th=np.minimum(r,1.05)*TM; si=np.sin(th); D=np.stack([X/np.maximum(r,1e-6)*si,Y/np.maximum(r,1e-6)*si,np.cos(th)],-1)
    ph=np.arctan2(Y,X); rho=np.tan(np.minimum(th,TM)*.70); U,V=rho*np.cos(ph),rho*np.sin(ph); lt=math.acos(LICHT[2]); lr=math.tan(lt*.70); la=math.atan2(LICHT[1],LICHT[0]); Lx,Ly=lr*math.cos(la),lr*math.sin(la)
    dx,dy=U-Lx,V-Ly; dl=np.hypot(dx,dy); w=2.6*np.exp(-dl/.55)+.35*np.exp(-dl/1.6); U2=Lx+dx*np.cos(w)-dy*np.sin(w); V2=Ly+dx*np.sin(w)+dy*np.cos(w); rs=np.random.RandomState(seed)
    n1=rausch(U2,V2,rs,1.3,4)-.5; n2=rausch(U2,V2,rs,1.3,4)-.5; f=rausch(U2+n1*1.5,V2+n2*1.5,rs,2.1,7,.56); n3=rausch(U2,V2,rs,4.,3)-.5; f2=rausch(U2+n1*1.5+f*.5+n3*.25,V2+n2*1.5+n3*.3,rs,3.2,6,.55); d=.6*f+.4*f2; d=(d-d.mean())/(d.std()*7.2)+.47
    g=cv2.GaussianBlur(d,(0,0),N/900); gx=cv2.Sobel(g,cv2.CV_32F,1,0); gy=cv2.Sobel(g,cv2.CV_32F,0,1); lx,ly=math.cos(la)*lt/TM,math.sin(la)*lt/TM; vx,vy=lx-X,ly-Y; rr=np.hypot(vx,vy)+1e-3; e=-(gx*vx+gy*vy)/rr; e/=np.abs(e).std()*3+1e-6
    an=np.arccos(np.clip(D@LICHT.astype(np.float32),-1,1)); glow=np.exp(-(an/.26)**1.25); weit=np.exp(-(an/.85)**1.5); cover=sm(d,.36,.60); ho=sm(th,1.0,1.60)
    v=.15+.50*(d-.35)+.27*np.clip(e,-.6,1)*(.40+glow*1.2+.35*weit)+.80*glow*(1-cover*.72)+.10*weit+.16*ho*(.4+.9*weit); st=7; q=v*st; fl=np.floor(q); return np.clip((fl+sm(q-fl,.42,.58))/st*.75+v*.25,0,1).astype(np.float32),an
if __name__=='__main__':
    N=int(sys.argv[1]); W=__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))+'/sky/'; v,an=dom(N); cv2.imwrite(W+'dom_wert.png',(v*65535).astype(np.uint16)); 
    for n,p in PAL2.items(): cv2.imwrite(W+f'dom_{n}.png',(ramp(v,p)*255).astype(np.uint8))
