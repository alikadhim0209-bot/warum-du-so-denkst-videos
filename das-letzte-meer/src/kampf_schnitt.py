"""Schnitt des Kampfes: teil k n | film | bild 123 ziel.jpg  (Untertitel, Angriffsnamen, Titel)"""
import sys, os, cv2, numpy as np, subprocess, math
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from titel import *
from titel import _c
from kampf_post import looks, FR
A=looks(); FOLGE=['F1','F2','F3','F4','F5','F6','F7','F8','F9','F10','F11']; PLAN=[(f,A[f]().nr()) for f in FOLGE]; GES=sum(n for _,n in PLAN); FE=WD+'/fertig_k'; ENDE=844      # Schluss gleich nach dem letzten Satz
MONDC=((250,244,240),(196,150,120)); SONC=((150,236,255),(24,60,232))
def ruf(im,txt,t,d,y,size,art,win=-.10):
    """Angriffsname: schlaegt gross ein, zittert kurz, reisst nach oben weg"""
    if t<0 or t>d: return im
    k=('ruf',txt,size)
    if k not in _c:
        m=zeile(txt,FA,size,6); h,w=m.shape; Y=np.linspace(0,1,h)[:,None]*np.ones((1,w)); X=np.linspace(0,1,w)[None]*np.ones((h,1)); g=np.clip((Y-.25)/.5,0,1)[...,None]
        def verl(c): return np.array(c[0],np.float32)*(1-g)+np.array(c[1],np.float32)*g
        col=verl(MONDC) if art=='mond' else verl(SONC) if art=='sonne' else np.where((X+(.5-Y)*.12<.5)[...,None],verl(MONDC),verl(SONC)); _c[k]=(m,col.astype(np.float32))
    m,col=_c[k]; h,w=m.shape; e=min(1,t/.10); z=1+1.5*(1-e)**2+.05*math.sin(t*3); a=min(1,t/.05); r=max(0,(t-(d-.14))/.14); z*=1+.25*r; a*=1-r; q=.012*math.exp(-t*7); dx=W*q*math.sin(t*90); dy=H*q*.6*math.sin(t*77+1)
    c,s_=math.cos(win)*z,math.sin(win)*z; M=np.float32([[c,-s_,W/2+dx-c*w/2+s_*h/2],[s_,c,y+dy-s_*w/2-c*h/2]]); mm=cv2.warpAffine(m,M,(W,H),flags=cv2.INTER_LINEAR); cc=cv2.warpAffine(col,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    ra=cv2.dilate(mm,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(19,19))); sh=cv2.GaussianBlur(ra,(0,0),22); f=im.astype(np.float32); f*=1-.55*a*sh[...,None]; f=f*(1-a*ra[...,None])+np.array((26,14,20),np.float32)*a*ra[...,None]; f=f*(1-a*mm[...,None])+cc*a*mm[...,None]; bl=.35*max(0,1-t/.12); return np.clip(f*(1-bl)+255*bl,0,255).astype(np.uint8)
def bild(n):
    for nm,anz in PLAN:
        if n<anz: break
        n-=anz
    t=n/30; d=anz/30; im=cv2.imread(f'{FR}/{nm}_{n:04d}.jpg')
    if nm=='F1':
        if t<.25: im=(im*ez(t/.25)).astype(np.uint8)
        im=untertitel(im,['Das Meer gehört MIR!'],t-.12,1.9,1590,66)
    if nm=='F2': im=untertitel(im,['Dann hol ich es','mir zurück.'],t-.02,1.42,1500,66)
    if nm=='F4': im=ruf(im,'MOND!',t-.26,1.0,1600,300,'mond')
    if nm=='F7': im=ruf(im,'SONNE!',t-.62,1.05,1610,300,'sonne') if not(1.085<=t<1.2) else im
    if nm=='F9': im=untertitel(im,['Mond und Sonne.'],t-.04,1.40,1590,66); im=ruf(im,'FINSTERNIS!',t-1.48,1.32,1640,192,'beide',-.07)
    if nm=='F11':
        im=untertitel(im,['Das war erst','der Anfang.'],t-2.1,2.4,1500,66)      # bleibt bis zum Schluss stehen, kein schwarzes Ende
    return im
if __name__=='__main__':
    os.makedirs(FE,exist_ok=True); m=sys.argv[1]
    if m=='bild': cv2.imwrite(sys.argv[3],bild(int(sys.argv[2])))
    if m=='teil':
        for i in range(int(sys.argv[2]),GES,int(sys.argv[3])): cv2.imwrite(f'{FE}/{i:04d}.jpg',bild(i),[cv2.IMWRITE_JPEG_QUALITY,97])
    if m=='film': subprocess.run(f"ffmpeg -y -hide_banner -loglevel error -framerate 30 -i {FE}/%04d.jpg -i {WD}/ton_kampf.wav -c:v libx264 -preset medium -crf 19 -maxrate 16M -bufsize 28M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -vf scale=out_color_matrix=bt709:out_range=tv -af loudnorm=I=-14:TP=-1.2:LRA=9,aresample=48000,afade=t=out:st={ENDE/30-.18:.3f}:d=0.18 -frames:v {ENDE} -t {ENDE/30:.4f} -c:a aac -b:a 256k -movflags +faststart {WD}/kampf-mond-und-sonne.mp4",shell=True,check=True)
    if m=='probe':   # probe k n F1 F2 F11 -> Ausschnitt aus fertigen Einstellungen (Bilder); probe film F1 F2 F11 -> Video mit passendem Ton
        st={}; q=0
        for nm,anz in PLAN: st[nm]=(q,anz); q+=anz
        PD=WD+'/probe_k'; os.makedirs(PD,exist_ok=True)
        if sys.argv[2]!='film':
            k,n=int(sys.argv[2]),int(sys.argv[3]); L=[i for f in sys.argv[4:] for i in range(st[f][0],sum(st[f]))]
            for j in range(k,len(L),n): cv2.imwrite(f'{PD}/{j:04d}.jpg',bild(L[j]),[cv2.IMWRITE_JPEG_QUALITY,97])
        else:
            F=sys.argv[3:]; g=[]   # aufeinanderfolgende Einstellungen zusammenfassen
            for f in F:
                a,b=st[f][0]/30,sum(st[f])/30
                if g and abs(g[-1][1]-a)<1e-6: g[-1][1]=b
                else: g.append([a,b])
            fl=';'.join(f'[1:a]atrim={a:.5f}:{b:.5f},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={b-a-.06:.3f}:d=0.06[a{i}]' for i,(a,b) in enumerate(g))+';'+''.join(f'[a{i}]' for i in range(len(g)))+f'concat=n={len(g)}:v=0:a=1,loudnorm=I=-14:TP=-1.2:LRA=9,aresample=48000[ton]'
            subprocess.run(['ffmpeg','-y','-hide_banner','-loglevel','error','-framerate','30','-i',PD+'/%04d.jpg','-i',WD+'/ton_kampf.wav','-filter_complex',fl,'-map','0:v','-map','[ton]','-c:v','libx264','-preset','fast','-crf','19','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-vf','scale=out_color_matrix=bt709:out_range=tv','-c:a','aac','-b:a','256k','-shortest','-movflags','+faststart',WD+'/abgabe6/kampf_ausschnitt.mp4'],check=True)
