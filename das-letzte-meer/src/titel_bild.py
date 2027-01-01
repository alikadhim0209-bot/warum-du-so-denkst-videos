"""Titelbild 1080x1920 aus einem fertigen Filmbild:  titel_bild.py bild.jpg ziel.jpg 'ZEILE EINS|ZEILE ZWEI' [y] [groesse] [zoom,x,y] [farbwort,..]"""
import sys,os,numpy as np,cv2
import m_schnitt as S
b,z,t=sys.argv[1:4]; y=float(sys.argv[4]) if len(sys.argv)>4 else 260; gr=int(sys.argv[5]) if len(sys.argv)>5 else 170; zo=[float(x) for x in sys.argv[6].split(',')] if len(sys.argv)>6 else (1.,.5,.5); fw=sys.argv[7].lower().split(',') if len(sys.argv)>7 else []
im=cv2.imread(b); W,H=1080,1920; im=cv2.resize(im,(W,H),interpolation=cv2.INTER_CUBIC); M=np.float32([[zo[0],0,W*(.5-zo[0]*zo[1])],[0,zo[0],H*(.5-zo[0]*zo[2])]]); im=cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT).astype(np.float32)/255
X,Y=np.meshgrid(np.linspace(-1,1,W),np.linspace(-1,1,H)); im*=(1-.45*np.clip((X**2*.8+Y**2)-.45,0,1))[...,None]; g=im.mean(-1,keepdims=True); im=np.clip((g+(im-g)*1.18-.5)*1.10+.5,0,1); im=(im*255).astype(np.uint8)
for k,l in enumerate(t.split('|')): im=S.malen(im,[(w,S.SONNE if w.lower().strip('?!.,') in fw else S.WEISS if hasattr(S,'WEISS') else (255,255,255)) for w in l.split()],y+k*gr*1.12,gr,.5,9.)
cv2.imwrite(z,im,[1,94])
