"""Tafeln fuers Handy: gesichter (A-J), waffen1, waffen2, muskeln"""
import sys,re; from PIL import Image,ImageDraw,ImageFont
W=__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__))); B=f'{W}/fonts/anton-latin-400-normal.woff2'; F=lambda s: ImageFont.truetype(B,s); D='#0b0d16'
def tafel(ziel,titel,felder,S=900,L=12,K=170):
    n=(len(felder)+1)//2; art_=bool(felder[0][3]); H=S+(128 if art_ else 0); T=Image.new('RGB',(2*S+3*L,K+n*(H+L)+L),D); d=ImageDraw.Draw(T); f=92
    while d.textlength(titel,font=F(f))>T.width-120: f-=4
    d.text((T.width/2,K/2+4),titel,font=F(f),fill='#f4f1e8',anchor='mm')
    for i,(bild,nr,name,art) in enumerate(felder):
        q=Image.open(bild).convert('RGB').resize((S,S),Image.LANCZOS); im=Image.new('RGB',(S,H),tuple(int(v*.55) for v in q.resize((1,1),Image.BOX,(0,S-40,S,S)).getpixel((0,0)))); im.paste(q,(0,0)); e=ImageDraw.Draw(im); e.text((36,10),nr,font=F(180),fill='#ffffff',stroke_width=10,stroke_fill=D) if not art_ else e.text((100,H-64),nr,font=F(116),fill='#ffd257',stroke_width=8,stroke_fill=D,anchor='mm'); xm=S/2 if not art_ else (S+150)/2; y=H-(22 if art_ else 26)
        if art: e.text((xm,y),art,font=F(40),fill='#f4e6c0',stroke_width=6,stroke_fill=D,anchor='ms'); y-=50
        e.text((xm,y),name.upper(),font=F(64),fill='#ffffff',stroke_width=7,stroke_fill=D,anchor='ms'); T.paste(im,(L+(i%2)*(S+L),K+L+(i//2)*(H+L)))
    T.save(ziel,quality=92); print(ziel,T.size)
if __name__=='__main__':
    w=sys.argv[1]
    if w=='gesichter':
        N=dict(re.findall(r" v6\((\d+),'([^']+)'",open(f'{W}/src/figuren.py').read())); tafel(f'{W}/out/gesichter_A_bis_J.jpg','GESICHTSFORM 6: WELCHER WIRD ES?',[(f'{W}/out/f{61+i}g.jpg','ABCDEFGHIJ'[i],N[str(61+i)],'') for i in range(10)])
    if w.startswith('waffen'):
        N=re.findall(r"\(w(\d+),'([^']+)','([^']+)'",open(f'{W}/src/waffen.py').read()); t=int(w[-1]); N=N[(t-1)*10:t*10]; tafel(f'{W}/out/waffen_{N[0][0]}_bis_{N[-1][0]}.jpg',f'20 DOPPELWAFFEN: {N[0][0]} BIS {N[-1][0]}',[(f'{W}/out/w{a}g.jpg',a,b,c) for a,b,c in N])
    if w=='muskeln':
        a,b=[Image.open(f'{W}/out/{x}').convert('RGB') for x in sys.argv[2:4]]; T=Image.new('RGB',(a.width*2+36,a.height+24),D)
        for i,(im,t) in enumerate(((a,'VORHER'),(b,'JETZT'))): e=ImageDraw.Draw(im); e.text((im.width/2,im.height-50),t,font=F(120),fill='#ffffff',stroke_width=9,stroke_fill=D,anchor='ms'); T.paste(im,(12+i*(a.width+12),12))
        T.save(f'{W}/out/muskeln_vorher_jetzt.jpg',quality=92); print(T.size)
    if w.startswith('kombi'):
        N=re.findall(r"\(s(\d+),'([^']+)','([^']+)'",open(f'{W}/src/waffen2.py').read()); t=int(w[-1]); N=N[(t-1)*10:t*10]; tafel(f'{W}/out/kombi_{N[0][0]}_bis_{N[-1][0]}.jpg',f'NUNCHAKU + RIESENSCHWERT + SENSE: {N[0][0]} BIS {N[-1][0]}',[(f'{W}/out/s{a}g.jpg',a,b,c) for a,b,c in N])
    if w=='held': N=dict(re.findall(r" v6\((\d+),'([^']+)'",open(f'{W}/src/figuren.py').read())); tafel(f'{W}/out/held_A_bis_D.jpg','DEIN HELD: WELCHER BART?',[(f'{W}/out/f{71+i}g.jpg','ABCD'[i],N[str(71+i)],('Gepflegt und kurz','Dicht und kräftig','Geht bis zum Hals','Haare an den Seiten rasiert')[i]) for i in range(4)])
    if w.startswith('sonne'):
        N=re.findall(r"\(x(\d+),'([^']+)','([^']+)'",open(f'{W}/src/waffen3.py').read()); t=int(w[-1]); N=N[(t-1)*10:t*10]; tafel(f'{W}/out/sonne_{N[0][0]}_bis_{N[-1][0]}.jpg',f'SONNENFRESSER: {N[0][0]} BIS {N[-1][0]}',[(f'{W}/out/x{a}g.jpg',a,b,c) for a,b,c in N])
    if w=='held5': N=dict(re.findall(r" v6\((\d+),'([^']+)'",open(f'{W}/src/figuren.py').read())); tafel(f'{W}/out/held5.jpg','DEIN HELD: WENIGER HAARE, MEHR BART',[(f'{W}/out/f{n}.jpg',b,t,u) for n,b,t,u in(('81g','A','Flach gegelt','Von vorn'),('81g_62','A','Flach gegelt','Von der Seite'),('82g','B','Seiten kurz','Von vorn'),('82g_62','B','Seiten kurz','Von der Seite'))])
