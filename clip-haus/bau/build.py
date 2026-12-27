import subprocess,sys,json,os,re
import numpy as np
from PIL import Image,ImageDraw,ImageFont
R=48000;FPS=30;TEMPO=1.14
FONT=os.environ['FONT']
# Sprecher: Datei, Anfang, Ende, Textbloecke mit Startzeit
V={
'1':('a',0,3.80,[('EIN GESCHENK,',0),('UND DRIN IST',1.2),('NUR EIN SCHLÜSSEL.',1.96),('WOFÜR?',3.2)]),
'2':('a',5.25,8.84,[('ER SOLL',5.25),('VOR DER KAMERA',5.68),('SEINEN KONTOSTAND',6.36),('ZEIGEN.',7.48),('MACHT ER DAS?',8.08)]),
'3':('a',10.13,14.25,[('ERST WILL ER',10.13),('GAR NICHT SAGEN,',10.8),('WAS ER VERSCHENKT.',11.52),('UND DANN',12.64),('FÄLLT DER PREIS.',13.28)]),
'4':('a',15.45,19.52,[("DABEI GAB'S EBEN",15.45),('NOCH EINE',16.48),('KLARE REGEL:',16.96),('NICHT KAPUTTMACHEN!',18.24)]),
'5':('a',20.82,23.98,[('SCHAFFT ARDA',20.82),('DAS GEWICHT,',21.6),('ODER MUSS GLEICH',22.52),('JEMAND HELFEN?',23.2)]),
'5b':('a',25.16,26.78,[('SEIN KUMPEL',25.16),('STEHT SCHON BEREIT.',25.84)]),
'6':('a',28.02,31.6,[('ABUGOKU WILL',28.02),('NUR EINEN BURGER',28.96),('BESTELLEN.',29.84),('DAS DAUERT.',30.72)]),
'7':('b',0,3.78,[('WER IST HIER',0),('DER BESSERE GAMER?',.6),('DIE ZWEI WERDEN',2.0),('SICH NICHT EINIG.',2.72)]),
'8':('b',5.67,9.24,[('NUR NOCH EINE',5.67),('WIEDERHOLUNG.',6.44),("UND DANN KNACKT'S",7.52),('IM RÜCKEN.',8.68)]),
'9':('b',10.62,13.98,[('DIESE INTERVIEWS',10.62),('AUF EVENTS',11.52),('NERVEN IHN.',12.16),('UND ZWAR SO.',13.27)]),
'10':('b',15.33,19.14,[('HUGO SOLL',15.33),('1.000 € SPENDEN.',16.0),('ER WILL ABER',17.72),('NUR 100 GEBEN.',18.2)]),
'10b':('b',20.35,21.88,[('WIE VIEL HÄTTEST',20.35),('DU GEGEBEN?',21.0)]),
'11':('b',22.84,27.09,[('KROKO LOBT ELI',22.84),('ERST MAL.',24.08),('UND DANN KOMMT',24.95),('DIESER EINE SATZ.',25.8)]),
'12':('b',28.2,32.36,[('ABUGOKU WAR',28.2),('EINMAL IN DER OPER.',29.12),('UND HAT SICH',30.4),('GEWALTIG VERSCHÄTZT.',31.12)]),
'13':('b',33.4,36.78,[('EIN GESCHENK,',33.4),('20 KILO SCHWER.',34.48),('KOMMST DU DRAUF?',36.05)]),
'14':('b',37.88,41.85,[('AUF EVENTS SIEHT',37.88),('MAN IHN FAST NIE.',38.72),('SEIN GRUND IST',40.15),('ZIEMLICH EHRLICH.',40.96)]),
}
# Schnitt: ('n',Sprecher,[(Bildstart,Bildende,y)...],Raumton) oder (start,ende)
C={
'01':[('n','1',[(0,3.43,485)],0),(2.2,7.5),(8.3,12.45),(12.9,15.85),(16.55,26.03)],
'02':[('n','2',[(19.57,23.3,1565)],0),(0.1,27.4)],
'03':[('n','3',[(15.1,17.95,1268),(20.0,20.9,1185)],0),(2.4,4.85),(5.55,7.5),(7.85,9.85),(10.1,11.55),(12.1,13.5),(14.55,23.8),(25.8,28.3)],
'04':[(16.05,17.25),('n','4',[(10.45,12.03,1010),(13.9,16.03,1180)],0),(0.0,8.35),(10.1,13.85),(16.0,21.1),(22.8,-28.53)],
'05':[('n','5',[(12.4,15.6,490)],.6),(2.4,7.6),('n','5b',[(9.9,12.0,490)],.6),(12.0,16.4),(17.3,20.4),(20.85,21.75),(22.75,23.1),(23.8,26.5),(26.85,28.4),(29.0,31.93)],
'06':[('n','6',[(21.7,25.1,1300)],0),(0.0,4.35),(6.85,12.2),(13.6,33.0)],
'07':[('n','7',[(8.4,12.2,230)],0),(0.0,4.15),(4.8,17.4),(17.85,20.75),(21.7,25.25),(25.5,38.9)],
'08':[('n','8',[(6.25,9.95,500)],.6),(0.0,2.7),(5.0,8.0),(8.6,12.95),(13.45,16.65),(16.95,18.8),(19.3,21.85),(23.1,24.0),(24.5,28.2),(30.2,32.7)],
'09':[('n','9',[(29.35,32.5,1300)],0),(0.0,2.8),(3.25,5.6),(6.4,8.62),(18.82,23.99),(24.1,30.9),(31.42,39.1)],
'10':[('n','10',[(37.0,40.5,485)],0),(8.45,11.0),(11.7,13.3),(13.95,17.15),(17.55,30.4),(30.65,32.9),(33.3,33.78),(34.62,35.94),(37.98,40.45),(41.9,46.25),('n','10b',[(38.6,40.1,485)],0)],
'11':[('n','11',[(22.85,24.72,480),(35.0,37.05,225)],0),(2.93,12.9),(13.25,17.2),(18.57,21.2),(22.3,32.45),(33.3,41.7)],
'12':[('n','12',[(39.85,43.7,1180)],0),(0.3,3.05),(3.3,8.1),(14.72,21.4),(24.62,37.25),(38.55,41.5),(45.55,49.1)],
'13':[('n','13',[(23.35,26.5,485)],0),(0.0,3.45),(3.88,5.55),(5.95,10.25),(10.68,12.8),(16.05,17.75),(18.02,19.55),(19.9,21.45),(21.8,23.33),(25.8,30.06),(30.85,32.75),(33.45,36.5)],
'14':[('n','14',[(20.62,24.4,220)],0),(15.17,21.3),(22.65,27.05),(28.0,28.75),(29.45,31.5),(32.5,33.39)],
}
# fehlende Untertitel im Original nachgetragen: Clip -> (Text, Quelle von, bis, y)
X={'09':[('WIE DIE DAS',0,.29,760),('MACHEN?',.29,.47,760),('GIB MAL HER.',.47,.81,760),('DU BIST JETZT',.81,1.2,760),('ELI,',1.2,1.42,760)]}
def cap2(t,y,p):
    im=Image.new('RGBA',(1080,1920),(0,0,0,0));ImageDraw.Draw(im).text((540,y),t,font=ImageFont.truetype(FONT,66),fill='white',anchor='mm',stroke_width=7,stroke_fill='black');im.save(p)
def load(p,af=None):
    a=['ffmpeg','-v','error','-i',p]+(['-af',af] if af else [])+['-f','f32le','-ac','2','-ar',str(R),'-']
    return np.frombuffer(subprocess.run(a,capture_output=True,check=True).stdout,np.float32).reshape(-1,2).copy()
def lufs(x):
    p=subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ac','2','-ar',str(R),'-i','-','-af','ebur128','-f','null','-'],input=x.astype(np.float32).tobytes(),capture_output=True)
    return float(re.findall(rb'I:\s+(-?[\d.]+) LUFS',p.stderr)[-1])
def fade(x,ms=20):
    n=min(int(R*ms/1000),len(x)//2);r=np.linspace(0,1,n)[:,None];x[:n]*=r;x[-n:]*=r[::-1];return x
def cap(t,y,p):
    s=74
    while True:
        f=ImageFont.truetype(FONT,s);w=f.getlength(t)
        if w<900:break
        s-=2
    W=max(int(w)+80,640);im=Image.new('RGBA',(1080,1920),(0,0,0,0));d=ImageDraw.Draw(im)
    d.rounded_rectangle([(540-W/2),y-68,540+W/2,y+68],18,fill=(226,38,28,255))
    d.text((540,y),t,font=f,fill='white',anchor='mm');im.save(p)
def fr(t): return round(t*FPS)
_w=json.load(open('words.json'));_w=[x for x in (_w if isinstance(_w,list) else _w['words']) if x['type']=='word'];_o=json.load(open('offsets.json'))
def snap(c,src,t,k):
    if t<0:return -t
    if t<.05 or t>len(src)/R-.05:return t
    W=[(x['start']-_o[c][0],x['end']-_o[c][0]) for x in _w];best=None
    for f in range(fr(t)-5,fr(t)+6):
        u=f/FPS
        if any(a<u<b for a,b in W) or any(min(u,t)<=a and b<=max(u,t) for a,b in W):continue
        i=int(u*R);z=src[max(0,i-900):i+900]
        if len(z)==0:continue
        e=np.sqrt((z**2).mean())*(1+.04*abs(f-fr(t)))
        if best is None or e<best[0]:best=(e,u)
    u=best[1] if best else t
    for q in re.findall(r'pts_time:([\d.]+)',open(f'sheets/{c}.cuts').read()):
        q=float(q)
        if (k==0 and u<q<u+.35 or k==1 and u-.35<q<=u) and not any(a<q<b for a,b in W) and not any(min(u,q)<=(a+b)/2<=max(u,q) for a,b in W): u=q
    return u
def build(c):
    src=load(f'src/{c}.mp4');C[c]=[s if s[0]=='n' else (snap(c,src,s[0],0),snap(c,src,s[1],1)) for s in C[c]];g=10**((-16-lufs(src))/20);src*=g
    low=load(f'src/{c}.mp4','lowpass=f=250,lowpass=f=250')*g
    vs=[];au=[];caps=[];T=0;marks=[];hits=[]
    def vid(a,n): vs.append((a,n))
    for s in C[c]:
        if s[0]=='n':
            _,k,pcs,amb=s;f,a,b,tx=V[k]
            v=load(f'voice/{f}.mp3',f'atrim={a}:{b},asetpts=PTS-STARTPTS,atempo={TEMPO}')
            v*=10**((-14.5-lufs(np.vstack([v,v,v])))/20);fade(v,8)
            need=int(np.ceil(len(v)/R*FPS))+2;left=need;t=T;ys=[]
            for (x,y2,y) in pcs:
                n=min(left,fr(y2)-fr(x))
                if n<=0:break
                vid(fr(x),n);ys.append((t,t+n,y));t+=n;left-=n
            assert left<=0,(c,k,'Bild zu kurz',left)
            m=[]
            for (x,y2,y),(t0,t1,_) in zip(pcs,ys):
                q=(src*amb if amb else low*.35)[int(fr(x)/FPS*R):int(fr(x)/FPS*R)+(t1-t0)*R//FPS].copy()
                q=np.vstack([q,np.zeros(((t1-t0)*R//FPS-len(q),2))]);m.append(fade(q))
            m=np.vstack(m);o=int(.03*R);m[o:o+len(v)]+=v[:len(m)-o];au.append(m)
            for i,(tt,s0) in enumerate(tx):
                e=tx[i+1][1] if i+1<len(tx) else b+.3
                f0=T+fr((s0-a)/TEMPO+.03);f1=min(T+fr((e-a)/TEMPO+.03),T+need)
                if i==0:f0=T
                for t0,t1,y in ys:
                    A,B=max(f0,t0),min(f1,t1)
                    if A<B:caps.append((tt,y,A,B))
            T+=need;hits.append(T)
        else:
            a,b=fr(s[0]),fr(s[1]);b=min(b,len(src)*FPS//R);vid(a,b-a)
            caps+=[('*'+t,y,T+max(0,fr(p)-a),T+fr(q)-a) for t,p,q,y in X.get(c,[]) if a<=fr(p)<b or fr(p)<=a<fr(q)]
            au.append(fade(src[a*R//FPS:b*R//FPS].copy()));T+=b-a
        marks.append(T/FPS)
    A=np.vstack(au)
    w=load('voice/whoosh.mp3');w*=.12/max(1e-6,np.sqrt((w**2).mean())*3)
    for h in hits:
        if h>=T:continue
        i=max(0,h*R//FPS-len(w)//3);n=min(len(w),len(A)-i);A[i:i+n]+=w[:n]
    A[-int(.08*R):]*=np.linspace(1,0,int(.08*R))[:,None]
    A.astype(np.float32).tofile(f'wav/{c}.f32')
    inp=[];fc='';N=len(vs)
    for i,(a,n) in enumerate(vs):
        inp+=['-ss',f'{max(0,(a-.5)/FPS):.4f}','-t',f'{(n+3)/FPS:.4f}','-i',f'src/{c}.mp4']
        fc+=f'[{i}:v]fps=30,trim=end_frame={n},setpts=PTS-STARTPTS[v{i}];'
    inp+=['-f','f32le','-ac','2','-ar',str(R),'-i',f'wav/{c}.f32']
    fc+=''.join(f'[v{i}]' for i in range(len(vs)))+f'concat=n={len(vs)}:v=1[c0];'
    for i,(t,y,a,b) in enumerate(caps):
        p=f'cap/{c}_{i}.png';(cap2(t[1:],y,p) if t[0]=='*' else cap(t,y,p));inp+=['-i',p];fc+=f"[c{i}][{i+N+1}:v]overlay=enable='between(n,{a},{b-1})'[c{i+1}];"
    fc+=f'[c{len(caps)}]format=yuv420p[v];[{N}:a]alimiter=limit=0.84:level=0:attack=3:release=60[a]'
    subprocess.run(['ffmpeg','-v','error','-y']+inp+['-filter_complex',fc,'-map','[v]','-map','[a]','-c:v','libx264','-preset','fast','-crf','18','-c:a','aac','-b:a','192k','-ar','48000','-movflags','+faststart',f'out/{c}.mp4'],check=True)
    print(c,[tuple(round(q,2) for q in s) if s[0]!='n' else 'n' for s in C[c]]);print(c,f'{T/FPS:.1f}s Schnitte',' '.join(f'{m:.2f}' for m in marks))
for c in sys.argv[1:]: build(c)
