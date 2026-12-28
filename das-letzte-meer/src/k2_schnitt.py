"""Kampf 2, letzter Schritt: Schriftzeichen der Techniken und Untertitel aufs Bild, dann mit dem Ton zusammen.  bild i,j ziel.jpg | teil k n | film"""
import sys, os, cv2, numpy as np, subprocess, math
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); sys.path.insert(1,os.path.dirname(os.path.abspath(__file__))+'/../hilf/ft')
cv2.setNumThreads(1)
from titel import *
from titel import _c
import k2_schrift as KS
WD=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); FR=WD+'/fr_k2'; FE=WD+'/fertig_k2'; ALT=np.load(WD+'/k2_kamera.npz')['alt']; NB=len(ALT)
def tusche(b,h,y,seed):
    """dunkle Tuscheflaeche hinter dem Namen: ein breiter Pinselzug mit ausgefransten Enden, liegt ueber Blitz und Feuer"""
    r=np.random.RandomState(seed); X,Y=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32)); v=(Y-y)/(h/2); st=cv2.resize(r.rand(H//7,3).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC); fa=cv2.resize(r.rand(H//5,W//60).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC); wl=cv2.resize(r.rand(3,W//90).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC)
    ex=(b/2+26+70*(st-.5)+34*(fa-.5)-np.abs(X-W/2-.05*(Y-y)))/9; ey=(1-np.abs(v)+.16*(wl-.5))*h/2/7; return cv2.GaussianBlur(np.clip(np.minimum(ex,ey),0,1),(0,0),1.4)
def name(im,rom,deu,t,d,y=1405,farbe=(250,244,236)):
    """Name der Technik auf einer gemeinsamen dunklen Flaeche: Umschrift, darunter gross die deutsche Bedeutung"""
    if t<0 or t>d: return im
    k=('name',rom)
    if k not in _c:
        za=zeile(rom,FA,74,8); g=62
        while zeile(deu,FC,g,2).shape[1]-80>860: g-=1
        zb=zeile(deu,FC,g,2); a=setz(za,W/2,y); b=setz(zb,W/2,y+98); _c[k]=(np.maximum(a*.86,b),tusche(max(za.shape[1],zb.shape[1])-80+90,240,y+48,len(rom)))
    m,s=_c[k]; u=min(1,t/.12); a=u*ez((d-t)/.18); dx=int(60*(1-u)**2); wi=np.clip((ez(t/.16)*1.25*W-np.arange(W,dtype=np.float32))/120,0,1)[None]
    if dx: m=np.roll(m,dx,1)
    f=im.astype(np.float32); p=(.84*ez((d-t)/.18)*s*wi)[...,None]; f=f*(1-p)+np.array((26,12,18),np.float32)*p; f=f*(1-a*m)[...,None]+np.array(farbe,np.float32)*(a*m)[...,None]; return np.clip(f,0,255).astype(np.uint8)
def bild(im,i):
    T=float(ALT[i])/30      # Schrift und Untertitel sind in Zeiten des ersten Schnitts notiert
    im=KS.schrift(im,T,[('朧',8.90),('一',9.80),('閃',10.03)],868,350,290,'mond','schnitt',10.86,11.55)
    im=KS.schrift(im,T,[('灼',13.02),('熱',13.58),('輪',14.20),('舞',14.72)],884,330,240,'sonne','brand',15.40,16.15)
    im=KS.schrift(im,T,[('奥',19.12),('義',19.40)],170,330,190,'schwarz','brand',19.95,20.40)
    im=KS.schrift(im,T,[('黒',20.47),('陽',21.00),('両',21.72),('断',22.18)],878,330,250,'schwarz','spalt',22.40,23.05)
    im=name(im,'OBORO ISSEN','Nebelmond-Blitzhieb',T-8.95,1.95,1440); im=name(im,'SHAKUNETSU RINBU','Reigen der Glut',T-13.08,3.10); im=name(im,'OGI: KOKUYO RYODAN','Schwarze Sonne, entzwei!',T-20.55,2.40)
    im=untertitel(im,['„Das Meer gehört MIR!“'],T-.08,1.90,1420,66); im=untertitel(im,['„Dann hol ich es','mir zurück.“'],T-2.02,1.48,1390,66); im=untertitel(im,['„Das war erst','der Anfang.“'],T-25.70,9.,1390,66)
    return im
if __name__=='__main__':
    m=sys.argv[1]; os.makedirs(FE,exist_ok=True)
    if m=='bild':
        q=sys.argv[4] if len(sys.argv)>4 else FR; L=[bild(cv2.imread(f'{q}/{int(i):04d}.jpg'),int(i)) for i in sys.argv[2].split(',')]; cv2.imwrite(sys.argv[3],np.hstack([cv2.resize(x,(360,640),interpolation=cv2.INTER_AREA) for x in L]),[1,90])
    if m=='teil':
        k,n=int(sys.argv[2]),int(sys.argv[3])
        for i in range(k,NB,n): cv2.imwrite(f'{FE}/{i:04d}.jpg',bild(cv2.imread(f'{FR}/{i:04d}.jpg'),i),[1,96])
    if m=='film': subprocess.run(f"ffmpeg -y -hide_banner -loglevel error -framerate 30 -i {FE}/%04d.jpg -i {WD}/k2_ton.wav -c:v libx264 -preset medium -crf 19 -maxrate 18M -bufsize 32M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -vf scale=out_color_matrix=bt709:out_range=tv -af loudnorm=I=-14:TP=-1.2:LRA=9,aresample=48000 -frames:v {NB} -t {NB/30:.4f} -c:a aac -b:a 256k -movflags +faststart {WD}/kampf-oboro-issen.mp4",shell=True,check=True)
