import numpy as np
from PIL import Image,ImageFilter,ImageDraw,ImageFont,ImageEnhance
W,H=1280,720
def font(s,w=900):
    f=ImageFont.truetype('engine/schrift/Montserrat.ttf',s);f.set_variation_by_axes([w]);return f
a=Image.open('tests/m_v.jpg').convert('RGB');b=np.asarray(Image.open('tests/m_m.jpg').convert('RGB')).astype(float)
gr=b[...,1]-np.maximum(b[...,0],b[...,2]);al=1-np.clip((gr-25)/95,0,1)
m=Image.fromarray((al*255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8))
man=ImageEnhance.Contrast(ImageEnhance.Color(ImageEnhance.Brightness(a).enhance(1.13)).enhance(1.32)).enhance(1.16);man.putalpha(m)
man=man.crop((430,0,1540,1080));k=.86;man=man.resize((int(man.width*k),int(1080*k)),Image.LANCZOS).filter(ImageFilter.UnsharpMask(2,60,2))
rng=np.random.default_rng(11)
def himmel():
    y,x=np.mgrid[0:H,0:W];g=(y/H)[...,None];c=np.array([12,10,48])*(1-g)+np.array([70,22,92])*g;L=Image.new('RGB',(W*2,H*2));D=ImageDraw.Draw(L)
    for cx,cy,r,f in[(150,95,250,(255,196,60)),(470,60,210,(255,70,110)),(700,190,190,(80,210,255)),(1180,90,260,(255,200,70)),(60,430,170,(255,80,190)),(1220,430,150,(90,220,255))]:
        for i in range(44):
            w=i/44*2*np.pi+rng.normal(0,.03);R=r*rng.uniform(.72,1.05)
            for j in range(14):
                t0,t1=.18+j/14*.82,.18+(j+1.05)/14*.82;h=.25+.75*(j/13);p=lambda t:(2*(cx+np.cos(w)*R*t),2*(cy+np.sin(w)*R*t+26*t*t));D.line([p(t0),p(t1)],fill=tuple(int(q*h) for q in f),width=5)
            e=p(1.0);D.ellipse((e[0]-7,e[1]-7,e[0]+7,e[1]+7),fill=(255,250,225))
    L=L.resize((W,H),Image.LANCZOS);n=np.asarray(L).astype(float);gl=np.asarray(L.filter(ImageFilter.GaussianBlur(14))).astype(float);return Image.fromarray(np.clip(c+n*.62+gl*1.5,0,255).astype('uint8'))
def blase(c,x,y,txt,s,farbe,schrift,seite,dreh=0,padx=38,pady=24):
    f=font(s);z=txt.split('\n');lh=int(s*1.02);w=int(max(f.getlength(q) for q in z))+2*padx;h=lh*len(z)+2*pady;S=Image.new('RGBA',(w+80,h+80));D=ImageDraw.Draw(S);D.rounded_rectangle((40,20,40+w,20+h),46,fill=farbe)
    if seite=='l':D.polygon([(44,h-50),(110,h+10),(14,h+40)],fill=farbe)
    else:D.polygon([(36+w,h-50),(w-30,h+10),(w+68,h+40)],fill=farbe)
    for i,q in enumerate(z):D.text((40+padx,20+pady+lh*(i+.5)),q,font=f,fill=schrift,anchor='lm')
    S=S.rotate(dreh,expand=True,resample=Image.BICUBIC);sh=Image.new('RGBA',S.size,(0,0,0,0));sh.putalpha(S.getchannel('A').filter(ImageFilter.GaussianBlur(9)).point(lambda v:int(v*.65)));c.paste(sh,(x+6,y+12),sh);c.paste(S,(x,y),S);return w,h
def bau(aus,t1,t2,tag,g1=112,g2=96):
    c=himmel();L=Image.new('RGBA',(W,H));L.paste(man.crop((0,0,W-470,H+10)),(470,-10));A=L.getchannel('A')
    gl=A.filter(ImageFilter.GaussianBlur(34)).point(lambda v:int(v*.85));c.paste(Image.new('RGB',(W,H),(255,176,60)),(0,0),gl)
    o=A.filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.GaussianBlur(1.1));c.paste(Image.new('RGB',(W,H),'white'),(0,0),o);c.paste(L,(0,0),A)
    blase(c,-12,128,t1,g1,'#ffffff','#0d0f1a','l',2);blase(c,16,470,t2,g2,'#25d366','#062b14','r',-2)
    f=font(60);w=int(f.getlength(tag))+52;t=Image.new('RGBA',(w,92));z=ImageDraw.Draw(t);z.rounded_rectangle((0,0,w-1,91),18,fill='#e3170a',outline='white',width=6);z.text((w/2,45),tag,font=f,fill='white',anchor='mm');t=t.rotate(3,expand=True,resample=Image.BICUBIC);c.paste(t,(28,20),t)
    c.save(aus,optimize=True);c.resize((320,180),Image.LANCZOS).save(aus.replace('out/','tests/').replace('.png','_klein.png'))
import os
bau('out/chat_silvester.png','WO BLEIBST\nDU?!','KOMM NICHT.','31. DEZEMBER',98,88)
bau('out/chat_ab_neujahr.png','KOMMST DU\nMIT RAUS?!','NEIN.','SCHON WIEDER',98,118)
print(os.path.getsize('out/chat_silvester.png'))
