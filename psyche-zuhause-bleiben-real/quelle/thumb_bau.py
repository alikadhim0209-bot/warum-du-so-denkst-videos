import numpy as np
from PIL import Image,ImageFilter,ImageDraw,ImageFont,ImageEnhance
W,H=1280,720
def font(s):
    f=ImageFont.truetype('engine/schrift/Montserrat.ttf',s);f.set_variation_by_axes([900]);return f
a=np.asarray(Image.open('tests/n1.jpg').convert('RGB')).astype(float);b=np.asarray(Image.open('tests/n2.jpg').convert('RGB')).astype(float)
gr=b[...,1]-np.maximum(b[...,0],b[...,2]);al=1-np.clip((gr-25)/95,0,1)
m=Image.fromarray((al*255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8))
man=Image.fromarray(a.astype('uint8'));man=ImageEnhance.Contrast(ImageEnhance.Color(ImageEnhance.Brightness(man).enhance(1.12)).enhance(1.25)).enhance(1.14);man.putalpha(m)
man=man.crop((430,20,1530,1080));k=790/1060;man=man.resize((int(1100*k),790),Image.LANCZOS)
def party(neu):
    p=Image.open('frames/00020.jpg').convert('RGB').crop((40,30,1500,851)).resize((W,H),Image.LANCZOS)
    return ImageEnhance.Contrast(ImageEnhance.Color(ImageEnhance.Brightness(p).enhance(1.18)).enhance(1.45)).enhance(1.1)
def bau(aus,wort,tag):
    c=party(0)
    r=Image.new('RGB',(W,H),'#0b1838');y,x=np.mgrid[0:H,0:W];d=np.hypot(x-985,y-300)/520;g=np.clip(1-d,0,1)[...,None]
    r=Image.fromarray((np.array([10,22,54])*(1-g)+np.array([52,104,190])*g).astype('uint8'))
    mk=Image.new('L',(W*2,H*2));ImageDraw.Draw(mk).polygon([(1510,0),(W*2,0),(W*2,H*2),(1180,H*2)],fill=255);c.paste(r,(0,0),mk.resize((W,H),Image.LANCZOS))
    ImageDraw.Draw(c).line([(755,-5),(590,H+5)],fill='white',width=12)
    dk=Image.new('L',(W,H));dd=np.clip((y-430)/290,0,1)*190*np.clip((900-x)/300,0,1);c=Image.composite(Image.new('RGB',(W,H),'#05070d'),c,Image.fromarray(dd.astype('uint8')))
    L=Image.new('RGBA',(W,H));L.alpha_composite(man.crop((0,0,man.width,H-0 if man.height>=H else man.height)),(W-man.width+90 if False else 545,0)) if man.width+545<=W else L.paste(man.crop((0,0,W-545,H)),(545,0))
    A=L.getchannel('A');o=A.filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.GaussianBlur(1.2));c.paste(Image.new('RGB',(W,H),'white'),(0,0),o);c.paste(L,(0,0),A)
    D=ImageDraw.Draw(c)
    s=250
    while D.textlength(wort,font(s))>800:s-=2
    T=Image.new('RGBA',(W,H));q=ImageDraw.Draw(T);q.text((28,H-30),wort,font=font(s),fill='#ffe11a',anchor='ls',stroke_width=16,stroke_fill='#0a0a0a');c.paste(T,(0,0),T)
    if tag:
        f=font(62);w=D.textlength(tag,f);t=Image.new('RGBA',(int(w)+60,104));z=ImageDraw.Draw(t);z.rounded_rectangle((0,0,int(w)+59,103),18,fill='#e3170a',outline='white',width=6);z.text((int(w)/2+30,51),tag,font=f,fill='white',anchor='mm');t=t.rotate(4,expand=True,resample=Image.BICUBIC);c.paste(t,(26,18),t)
    c.save(aus,optimize=True);c.resize((320,180),Image.LANCZOS).save(aus.replace('out/','tests/').replace('.png','_klein.png'))
bau('out/clickbait_silvester.png','NORMAL?','31. DEZEMBER')
bau('out/clickbait_ab_neujahr.png','NORMAL?','ZU HAUSE')
