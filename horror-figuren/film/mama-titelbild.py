# Titelbilder zum Mama-Film: python3 film/mama-titelbild.py <bilder-ohne-untertitel> <schrift.ttf> <ausordner>
import sys
from PIL import Image,ImageDraw,ImageFont,ImageEnhance,ImageFilter,ImageOps
B,T,A=sys.argv[1:4]; W,H=1280,720
def text(im,zeilen,x):
    d=ImageDraw.Draw(im); y=None
    fs=[ImageFont.truetype(T,s) for _,s,_ in zeilen]; hs=[s*.98 for _,s,_ in zeilen]; y=(H-sum(hs))/2
    for (t,s,c),f,h in zip(zeilen,fs,hs):
        d.text((x+5,y+h/2+7),t,font=f,fill='#000',anchor='lm',stroke_width=18,stroke_fill='#000'); d.text((x,y+h/2),t,font=f,fill=c,anchor='lm',stroke_width=12,stroke_fill='#000'); y+=h
def bild(n,box,breite,xpos,glut,sat,kon,hell):
    q=Image.open(f'{B}/{n:05d}.jpg').convert('RGB').crop(box); h=round(breite*q.height/q.width); q=q.resize((breite,h),Image.LANCZOS).crop((0,0,breite,H))
    q=ImageEnhance.Brightness(ImageEnhance.Contrast(ImageEnhance.Color(q).enhance(sat)).enhance(kon)).enhance(hell).filter(ImageFilter.UnsharpMask(3,90,2))
    im=Image.new('RGB',(W,H),(6,6,10)); g=ImageDraw.Draw(im)
    for r in range(700,0,-6): k=(1-r/700)**1.6; g.ellipse((330-r*1.2,H/2-r,330+r*1.2,H/2+r),fill=tuple(int(6+c*k) for c in glut))
    m=Image.new('L',q.size,255); md=ImageDraw.Draw(m)
    for x in range(200): md.line((x,0,x,H),fill=int(255*(x/200)**1.5))
    im.paste(q,(xpos,0),m); return im
a=bild(3432,(100,300,1080,1390),648+80,W-728,(150,8,16),1.25,1.3,1.28); text(a,[('DAS IST',128,'#fff'),('NICHT',190,'#ffe11a'),('MAMA',190,'#ff2430')],36); a.save(f'{A}/mama-titelbild-1.jpg',quality=92)
b=bild(1776,(60,560,960,1190),1029,W-880,(120,50,6),1.3,1.18,.94); ImageDraw.Draw(b).rectangle((792,392,814,446),fill=(10,8,6)); text(b,[('WER',185,'#fff'),('KOCHT',150,'#ffe11a'),('DA?',215,'#ff2430')],36); b.save(f'{A}/mama-titelbild-2.jpg',quality=92)
