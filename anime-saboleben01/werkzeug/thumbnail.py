#!/usr/bin/env python3
"""Setzt das Vorschaubild zusammen: grauer Hintergrund + Sabo in Farbe (Deckkraft aus Weiß- und Schwarz-Bild) + 4 Wörter."""
import numpy as np, pathlib, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W=pathlib.Path(__file__).resolve().parents[2]; Z=W/'anime_tusche_plus/code/ausgabe/saboleben01/thumb'; A=W/'anime-saboleben01/thumbnail'; A.mkdir(exist_ok=True); v=sys.argv[1]
F=next((W/'anime_tusche_plus/code').glob('**/ArchivoBlack*.ttf'),None) or Z/'archivo.ttf'
lade=lambda n:np.asarray(Image.open(Z/f'{n}.png').convert('RGB')).astype(float)/255
def ebene(a,c):
    if c!='quer': x=lade(f'{a}_{c}'); return x[285:1635]
    return np.hstack([lade(f'{a}_l')[352:1567],lade(f'{a}_r')[352:1567]])
def raetsel(x,c):                  # Foto auf der Zeitung wird zum Schattenriss, der Name zum schwarzen Balken
    f=1920/1280*2160/1920 if c=='quer' else 1080/580; bx,by,ox=((829,471,0) if c=='quer' else (1532-1290,542,0)); bw,bh=((155,124) if c=='quer' else (104,84))
    x=x.copy(); a,b=int((by+3)*f),int((by+bh-2)*f); l,r=int((bx+3)*f),int((bx+bw-2)*f); t=x[a:b,l:r]; pap=np.median(t[4:14,4:40].reshape(-1,3),0); d=np.abs(t-pap).sum(2,keepdims=True); k=np.clip((d-.12)/.12,0,1); n=int(9*f)|1; K=Image.fromarray((k[...,0]*255).astype('uint8')); K=np.pad(np.asarray(K),n,mode='edge'); K=np.asarray(Image.fromarray(K).filter(ImageFilter.MaxFilter(n)).filter(ImageFilter.MinFilter(n)).filter(ImageFilter.GaussianBlur(1)))[n:-n,n:-n]; k=np.maximum(k,K[...,None]/255); x[a:b,l:r]=t*(1-k)+np.array([.05,.05,.07])*k
    y0,y1,l0,r0=((602,633,794,1015) if c=='quer' else (626,651,1505-1290,1658-1290)); x[int(y0*f):int(y1*f),int(l0*f):int(r0*f)]=[.05,.05,.07]
    return x
def bild(c):
    h,w,s=(ebene(a,c) for a in 'hws'); w,s=raetsel(w,c),raetsel(s,c); al=1-np.clip((w-s).mean(2,keepdims=True),0,1); g=(h@[.299,.587,.114])[...,None]; g=np.clip((g-.5)*.8+.36,0,1)*np.array([.97,.98,1.04])
    H,B=al.shape[:2]; yy,xx=np.mgrid[0:H,0:B]; r=np.hypot((xx-B*(.7 if c=='quer' else .5))/B,(yy-H*.5)/H)[...,None]; g=g*np.clip(1.25-r*1.0,.35,1.15)
    m=Image.fromarray((al[...,0]*255).astype('uint8')); schein=np.asarray(m.filter(ImageFilter.GaussianBlur(26))).astype(float)[...,None]/255
    kante=np.asarray(m.filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.GaussianBlur(1.2))).astype(float)[...,None]/255
    g=g*(1-.55*schein)+np.array([1,.55,.12])*.55*schein; x=g*(1-kante)+kante; x=x*(1-al)+s
    return Image.fromarray((np.clip(x,0,1)*255).astype('uint8'))
def text(im,wort,x,y,gr,farbe):
    f=ImageFont.truetype(str(F),gr); d=ImageDraw.Draw(im); k=max(8,gr//9)
    d.text((x+k*.4,y+k*.6),wort,font=f,fill='#0b0b0d',stroke_width=k,stroke_fill='#0b0b0d'); d.text((x,y),wort,font=f,fill=farbe,stroke_width=k,stroke_fill='#0b0b0d'); d.text((x,y),wort,font=f,fill=farbe)
q=bild('quer').resize((1920,1080),Image.LANCZOS); text(q,'WER IST',70,60,185,'#fff'); text(q,'DER',70,270,185,'#fff'); text(q,'TOTE?',70,480,262,'#ffd21f'); q=q.resize((1280,720),Image.LANCZOS); q.save(A/f'sabo_thumb_quer_{v}.png')
h=bild('hoch'); text(h,'WER IST DER',110,40,112,'#fff'); text(h,'TOTE?',250,165,175,'#ffd21f'); h.save(A/f'sabo_thumb_hoch_{v}.png'); k=q.resize((320,180),Image.LANCZOS)
b=Image.new('RGB',(1280+580+10,725),'#222'); b.paste(q,(0,0)); b.paste(h.resize((580,725)),(1290,0)); b.paste(k,(20,535)); b.save(Z/'beide.png')
