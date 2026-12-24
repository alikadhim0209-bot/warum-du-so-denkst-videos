# python3 karte_r.py : eigene schematische Karte von Whitechapel -> bilder/k_white.jpg (keine fremden Kartendaten)
import re,json,math,random
from PIL import Image,ImageDraw,ImageFont,ImageFilter
import os;D=os.path.dirname(os.path.abspath(__file__))
W0,S0,E0,N0=-0.0868,51.5098,-0.0520,51.5226
m=lambda y:math.log(math.tan(math.pi/4+math.radians(y)/2))
B=3600;H=round(B*(m(N0)-m(S0))/math.radians(E0-W0))
P=lambda x,y:((x-W0)/(E0-W0)*B,(m(N0)-m(y))/(m(N0)-m(S0))*H)
t=open(D+'/strassen.js').read();STR=json.loads(re.sub(r'//.*','',t[t.index('['):t.rindex(']')+1]).replace(';','')) if 0 else json.loads(t[t.index('export const STR=')+17:].rstrip().rstrip(';'))
random.seed(4)
im=Image.new('RGB',(B,H),'#1a242f');d=ImageDraw.Draw(im)
# Häuserblöcke als feine Körnung
for _ in range(15000):
    x=random.random()*B;y=random.random()*H;a=random.uniform(16,46);b=random.uniform(14,34);c=random.choice(['#1f2b38','#223040','#1d2834','#26333f'])
    d.rectangle([x,y,x+a,y+b],fill=c)
# City of London: warmer Ton westlich der Grenze
g=Image.new('L',(B,H),0);gd=ImageDraw.Draw(g)
gr=[(-0.0868,51.5226),(-0.0795,51.5205),(-0.0790,51.5180),(-0.0764,51.5166),(-0.0744,51.5145),(-0.0752,51.5120),(-0.0748,51.5098),(-0.0868,51.5098)]
gd.polygon([P(*q) for q in gr],fill=58);im=Image.composite(Image.new('RGB',(B,H),'#7a5f36'),im,g);d=ImageDraw.Draw(im)
def linie(p,w,f):
    d.line(p,fill=f,width=w,joint='curve')
    for x,y in p:d.ellipse([x-w/2,y-w/2,x+w/2,y+w/2],fill=f)
for n,w,*p in STR:linie([P(*q) for q in p],int(w*20+14),'#0d141c')
for n,w,*p in STR:linie([P(*q) for q in p],int(w*20),'#5b6b7a' if w>=2 else '#4a5866')
# Grenze gestrichelt
pt=[P(*q) for q in gr[1:7]]
for a,b in zip(pt,pt[1:]):
    L=math.dist(a,b);k=0
    while k<L:
        q=lambda s:(a[0]+(b[0]-a[0])*min(1,s/L),a[1]+(b[1]-a[1])*min(1,s/L));d.line([q(k),q(k+26)],fill='#d6b04c',width=8);k+=48
f=lambda s,b=0:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf'%('-Bold' if b else ''),s)
def text(n,p,s):
    # Name entlang des längsten Abschnitts
    a,b=max(zip(p,p[1:]),key=lambda q:math.dist(*q));F=f(s);w=F.getlength(n)
    if w>math.dist(a,b)*1.35:return
    t=Image.new('RGBA',(int(w)+20,s+20));ImageDraw.Draw(t).text((10,6),n,font=F,fill='#e4e9ee',stroke_width=3,stroke_fill='#1a242f')
    an=math.degrees(math.atan2(-(b[1]-a[1]),b[0]-a[0]))
    if an>90:an-=180
    if an<-90:an+=180
    t=t.rotate(an,expand=True,resample=Image.BICUBIC);c=((a[0]+b[0])/2,(a[1]+b[1])/2);im.paste(t,(int(c[0]-t.width/2),int(c[1]-t.height/2)),t)
for n,w,*p in STR:
    if n and n not in('Dorset Street','Flower and Dean Street',"Buck's Row",'Berner Street','Mitre Street','Goulston Street','Fairclough Street','Duke Street'):text(n,[P(*q) for q in p],34 if w>=2 else 27)
d=ImageDraw.Draw(im)
for s,x,y,c in[('CITY OF LONDON',-0.0865,51.5178,'#d9bd7a'),('WHITECHAPEL',-0.0688,51.5191,'#9fb0bf')]:
    d.text(P(x,y),s,font=f(50 if s[0]=='C' else 62,1),fill=c,stroke_width=4,stroke_fill='#1a242f')
im.save(D+'/bilder/k_white.jpg',quality=90);print(B,H)
