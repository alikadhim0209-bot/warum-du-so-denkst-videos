"""Kampf 2, letzter Schritt: Schriftzeichen der Techniken und Untertitel aufs Bild, dann mit dem Ton zusammen.  bild i,j ziel.jpg | teil k n | film"""
import sys, os, cv2, numpy as np, subprocess, math
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); sys.path.insert(1,os.path.dirname(os.path.abspath(__file__))+'/../hilf/ft')
cv2.setNumThreads(1)
from titel import *
from titel import _c
import k2_schrift as KS
WD=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); FR=WD+'/fr_k2'; FE=WD+'/fertig_k2'; ALT=np.load(WD+'/k2_kamera.npz')['alt']; NB=len(ALT)
def name(im,rom,deu,t,d,y=1420,farbe=(250,244,236)):
    """kleiner Name unter den Schriftzeichen: Umschrift und Bedeutung"""
    if t<0 or t>d: return im
    k=('name',rom)
    if k not in _c:
        a=setz(zeile(rom,FA,78,8),W/2,y); b=setz(zeile(deu,FC,46,3),W/2,y+92); m=np.maximum(a,b); _c[k]=(m,np.clip(cv2.GaussianBlur(cv2.dilate(m,np.ones((9,9))),(0,0),12)*1.3,0,1))
    m,s=_c[k]; u=min(1,t/.12); a=u*ez((d-t)/.18); dx=int(60*(1-u)**2)
    if dx: m,s=np.roll(m,dx,1),np.roll(s,dx,1)
    f=im.astype(np.float32); f*=(1-.74*a*s)[...,None]; f=f*(1-a*m)[...,None]+np.array(farbe,np.float32)*(a*m)[...,None]; return np.clip(f,0,255).astype(np.uint8)
def bild(im,i):
    T=float(ALT[i])/30      # Schrift und Untertitel sind in Zeiten des ersten Schnitts notiert
    im=KS.schrift(im,T,[('朧',8.90),('一',9.80),('閃',10.03)],868,350,290,'mond','schnitt',10.86,11.55)
    im=KS.schrift(im,T,[('灼',13.02),('熱',13.58),('輪',14.20),('舞',14.72)],884,330,240,'sonne','brand',15.40,16.15)
    im=KS.schrift(im,T,[('奥',19.12),('義',19.40)],170,330,190,'schwarz','brand',19.95,20.40)
    im=KS.schrift(im,T,[('黒',20.47),('陽',21.00),('両',21.72),('断',22.18)],878,330,250,'schwarz','spalt',22.40,23.05)
    im=name(im,'OBORO ISSEN','Nebelmond-Blitzhieb',T-8.95,1.95); im=name(im,'SHAKUNETSU RINBU','Reigen der Glut',T-13.08,2.45); im=name(im,'OGI: KOKUYO RYODAN','Schwarze Sonne, entzwei!',T-20.55,1.85)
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
