import re
src=open('/home/user/doku/karte.py').read();exec(src[:src.index('import requests,numpy as np,math,json')])
from PIL import ImageFilter
B=(59.40,61.747,59.475,61.774);a=area(14,B);W=3200;H=2438
a=np.array(Image.fromarray(a.astype('f')).resize((W,H),3).filter(ImageFilter.GaussianBlur(0)))
F=np.fft.rfft2(a);ky=np.fft.fftfreq(H)[:,None];kx=np.fft.rfftfreq(W)[None];p=np.pad(a,60,mode='edge')
k=np.exp(-np.linspace(-2.5,2.5,61)**2);k/=k.sum()
for ax in(0,1):p=np.apply_along_axis(lambda v:np.convolve(v,k,'same'),ax,p)
a=p[60:-60,60:-60];print(a.min(),a.max(),a.shape)
s=np.clip(shade(a,1.1),0,1.3)[...,None];e=((a-a.min())/(a.max()-a.min()))[...,None]
o=(np.array([30,42,60])*(1-e)+np.array([112,126,146])*e)*(.35+1.05*s)
gy,gx=np.gradient(a);g=np.hypot(gx,gy)+1e-6
for st,w,op in((20,1.5,.28),(100,2.6,.5)):
    d=np.abs((a+st/2)%st-st/2)/g;L=np.clip(w-d+.5,0,1)*op*(g>.01);o=o+(np.array([170,190,215])-o)*L[...,None]
Image.fromarray(np.clip(o,0,255).astype('uint8')).save('/home/user/doku/djatlow/bilder/k_pass.jpg',quality=93)
