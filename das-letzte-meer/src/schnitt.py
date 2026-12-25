"""Schnitt: Bilder in Reihenfolge, Texte, Titel, Treffer -> MP4.   schnitt.py teil k n  |  schnitt.py film"""
import sys, os, cv2, numpy as np, subprocess, glob
from zeit import *; from titel import *
FR=WD+'/fr'; FE=WD+'/fertig'
def bild(n):
    for nm,anz in PLAN:
        if n<anz: break
        n-=anz
    t=n/24
    if nm=='SW': return np.zeros((H,W,3),np.uint8)
    if nm=='S9': return treffer(n,cv2.imread(f'{FR}/S8_0049.jpg'))
    im=cv2.imread(f'{FR}/{nm}_{n:04d}.jpg'); d=anz/24
    if nm=='S1':
        im=untertitel(im,['Früher war hier','das Meer.'],t-0.55,d-0.75,1470,70)
        if t<0.35: im=(im*ez(t/0.35)).astype(np.uint8)
    if nm=='S2': im=untertitel(im,['In einer Nacht','war es weg.'],t-0.75,d-0.95,1470,70)
    if nm=='S3': im=untertitel(im,['Zurück blieb nur Staub …'],t-0.55,d-0.75,1400)
    if nm=='S4': im=untertitel(im,['… und das, was','am Grund lebte.'],t-0.35,d-0.45,1500)
    if nm=='S10':
        f=cv2.imread(f'{FR}/{nm}_{n:04d}_m.png',0).astype(np.float32)/255; im=bald(titel(im,t-2.48,f),t-4.35)
        if t>5.55: im=(im*(1-0.9*ez((t-5.55)/0.45))).astype(np.uint8)
    return im
if __name__=='__main__':
    os.makedirs(FE,exist_ok=True); m=sys.argv[1]
    if m=='teil':
        k,n=int(sys.argv[2]),int(sys.argv[3])
        for i in range(k,GES,n): cv2.imwrite(f'{FE}/{i:04d}.jpg',bild(i),[cv2.IMWRITE_JPEG_QUALITY,97])
    if m=='film':
        subprocess.run(f"ffmpeg -y -hide_banner -loglevel error -framerate 24 -i {FE}/%04d.jpg -i {WD}/ton.wav -c:v libx264 -preset slow -crf 20 -maxrate 14M -bufsize 24M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -vf scale=out_color_matrix=bt709:out_range=tv -af volume=-1.6dB -c:a aac -b:a 256k -shortest -movflags +faststart {WD}/das-letzte-meer-teaser.mp4",shell=True,check=True)
