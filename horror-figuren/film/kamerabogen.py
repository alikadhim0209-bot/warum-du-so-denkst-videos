"""python3 film/kamerabogen.py <ordner> <aus.jpg> [Hoehe 300] [je Zeile] [von] [bis]   legt die Bilder aus kamerabogen.js mit Nummer auf einen Bogen"""
import sys,glob,os
from PIL import Image,ImageDraw,ImageFont
d,aus=sys.argv[1:3]; h=int(sys.argv[3]) if len(sys.argv)>3 else 300; G={}
for p in sorted(glob.glob(d+'/*.jpg')): n,z=os.path.basename(p)[:-4].split('-',1); G.setdefault(n.lstrip('0'),[]).append((float(z),p))
v,b=(int(sys.argv[5]),int(sys.argv[6])) if len(sys.argv)>6 else (0,999); G={k:G[k] for k in G if v<=int(k.rstrip('abcdefghij'))<=b}
im0=Image.open(next(iter(G.values()))[0][1]); w=round(h*im0.width/im0.height); k=max(len(x) for x in G.values()); je=int(sys.argv[4]) if len(sys.argv)>4 else max(1,1900//(w*k+6))
zn=-(-len(G)//je); B=Image.new('RGB',(je*(w*k+6),zn*(h+6)),'#fff'); D=ImageDraw.Draw(B); F=ImageFont.load_default(20)
for i,(n,L) in enumerate(sorted(G.items(),key=lambda q:(int(q[0].rstrip('abcdefghij')),q[0]))):
    x,y=(i%je)*(w*k+6),(i//je)*(h+6)
    for j,(z,p) in enumerate(sorted(L)): B.paste(Image.open(p).resize((w,h),1),(x+j*w,y))
    D.rectangle((x,y,x+12+12*len(n),y+24),fill='#000'); D.text((x+3,y),str(n),fill='#ff0',font=F)
B.save(aus,quality=86); print(aus,B.size)
