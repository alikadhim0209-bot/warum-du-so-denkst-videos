import numpy as np
from PIL import Image,ImageFilter,ImageDraw,ImageFont,ImageEnhance
W,H=1280,720
def font(s,w=900):
    f=ImageFont.truetype('engine/schrift/Montserrat.ttf',s);f.set_variation_by_axes([w]);return f
a=Image.open('tests/thv.jpg').convert('RGB');b=np.asarray(Image.open('tests/thm.jpg').convert('RGB')).astype(float)
gr=b[...,1]-np.maximum(b[...,0],b[...,2]);al=1-np.clip((gr-55)/90,0,1)
m=Image.fromarray((al*255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8))
bg=ImageEnhance.Brightness(ImageEnhance.Color(a).enhance(1.25)).enhance(.92).resize((W,H),Image.LANCZOS)
man=ImageEnhance.Contrast(ImageEnhance.Color(ImageEnhance.Brightness(a).enhance(1.14)).enhance(1.32)).enhance(1.12);man.putalpha(m)
man=man.resize((W,H),Image.LANCZOS).filter(ImageFilter.UnsharpMask(2,60,2))
c=bg.convert('RGB');A=man.getchannel('A')
gl=A.filter(ImageFilter.GaussianBlur(30)).point(lambda v:int(v*.7));c.paste(Image.new('RGB',(W,H),(255,226,120)),(0,0),gl)
o=A.filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.GaussianBlur(1.1));c.paste(Image.new('RGB',(W,H),'white'),(0,0),o);c.paste(man,(0,0),A)
def schatten(c,S,x,y,k=.65,r=9,dx=6,dy=12):
    sh=Image.new('RGBA',S.size,(0,0,0,0));sh.putalpha(S.getchannel('A').filter(ImageFilter.GaussianBlur(r)).point(lambda v:int(v*k)));c.paste(sh,(x+dx,y+dy),sh);c.paste(S,(x,y),S)
# Preisschild ueber den Augen
EX,EY=940,130
q=3;w,h=270,86;S=Image.new('RGBA',((w+40)*q,(h+40)*q));D=ImageDraw.Draw(S);P=[(20,20+h/2),(56,20),(20+w,20),(20+w,20+h),(56,20+h)];P=[(x*q,y*q) for x,y in P]
D.polygon(P,fill='#ffd21f');D.line(P+[P[0],P[1]],fill='#14110a',width=7*q,joint='curve');D.ellipse([(48-9)*q,(20+h/2-9)*q,(48+9)*q,(20+h/2+9)*q],fill='#14110a')
D.text(((20+w/2+28)*q,(20+h/2-2)*q),'0 €',font=font(84*q),fill='#14110a',anchor='mm');S=S.resize((w+40,h+40),Image.LANCZOS).rotate(4,expand=True,resample=Image.BICUBIC);schatten(c,S,EX-S.width//2-14,EY-S.height//2)
# Wort
def wort(t,s,x,y,dreh=-0):
    f=font(s);b=f.getbbox(t,stroke_width=16);L=Image.new('RGBA',(b[2]-b[0]+40,b[3]-b[1]+40));D=ImageDraw.Draw(L);D.text((20-b[0],20-b[1]),t,font=f,fill='#ffd21f',stroke_width=16,stroke_fill='#100d08');L=L.rotate(dreh,expand=True,resample=Image.BICUBIC);schatten(c,L,x,y)
wort('GEIZIG?',160,2,470,3)
c.save('tests/thumb.png',optimize=True);k=Image.new('RGB',(1280,920),'white');k.paste(c,(0,0));k.paste(c.resize((320,180),Image.LANCZOS),(20,730));k.paste(c.resize((168,94),Image.LANCZOS),(380,730));k.save('tests/thumb_sicht.jpg',quality=90)
