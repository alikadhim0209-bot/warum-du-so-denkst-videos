"""Uebersicht der 10 Gesichter mit grossen Nummern (Handy: 2 Spalten)"""
from PIL import Image,ImageDraw,ImageFont; import subprocess,glob,os
W=__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
def ttf(n): return f'{W}/fonts/{n}.woff2'
import re; src=open(f'{W}/src/figuren.py').read(); N={int(a):b for a,b in re.findall(r"nr=(\d+),name='([^']+)'",src)}
B=ttf('anton-latin-400-normal'); S=900; L=12; K=170; T=Image.new('RGB',(2*S+3*L,K+5*S+6*L),'#0b0d16'); d=ImageDraw.Draw(T); f1=ImageFont.truetype(B,210); f2=ImageFont.truetype(B,64); f3=ImageFont.truetype(B,92)
d.text((T.width/2,K/2+4),'WELCHES GESICHT NIMMST DU?',font=f3,fill='#f4f1e8',anchor='mm')
for i in range(10):
    n=i+1; im=Image.open(f'{W}/out/f{n}g.jpg').resize((S,S),Image.LANCZOS); e=ImageDraw.Draw(im); e.text((40,14),str(n),font=f1,fill='#ffffff',stroke_width=10,stroke_fill='#0b0d16'); e.text((S/2,S-26),N[n].upper(),font=f2,fill='#ffffff',stroke_width=7,stroke_fill='#0b0d16',anchor='ms'); T.paste(im,(L+(i%2)*(S+L),K+L+(i//2)*(S+L)))
T.save(f'{W}/out/gesichter_1_bis_10.jpg',quality=92); print(T.size)
