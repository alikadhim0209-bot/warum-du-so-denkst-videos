"""'Im Maul', letzter Schritt: Haken-Text und Untertitel aufs Bild, dann mit dem Ton zusammen. Untertitel laufen nach derselben Liste STIMME wie der Ton.
  bild T,T,.. ziel.jpg [ordner] | teil k n [ordner] | film ziel.mp4 [ohne]      (ohne = Fassung ohne Stimme)
Genaue Wortzeiten: stimme_m/m_01.json = [[Wort,Beginn,Ende],..] (Sekunden ab Zeilenbeginn); fehlt sie, wird nach Silbenlaenge verteilt."""
import sys, os, cv2, numpy as np, subprocess, math, json, re
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); sys.path.insert(1,os.path.dirname(os.path.abspath(__file__))+'/../hilf/ft'); cv2.setNumThreads(1)
from titel import zeile,setz,FA,W,H,ez
from m_ton import STIMME,stimmen,STI,DF
WD=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); FR=WD+'/fr_m'; FE=WD+'/fertig_m'; TON='m_ton'; VORN='m'; NB=int(round(DF*30))
HAKEN=('WÜRDEST DU','REINSPRINGEN?'); HAKEN_Y=300; HAKEN_ENDE=1.9; HAKEN_GR=132; HAKEN_AB=150
WEISS=(246,250,252); SONNE=(70,176,255); MOND=(255,232,178)          # BGR: Sonnengold, Mondsilber
WORTE={SONNE:('glut','sonne','sechzig','sekunden','dreißig','zwanzig','zehn','brennt','drei','zwei','schnitt'),MOND:('ebbe','meer','salzwasser','mond','wasser','brunnen')}
LAGE=[(1.95,3.35,1655),(44.35,52.55,1130)]                                                             # (von, bis, y) Ausnahmen, wo unten Gesicht, Haende oder Wasserzeichen sind
Y0=1500; GR=86
def farbe(w): q=re.sub(r'[^a-zäöüß]','',w.lower()); return next((c for c,L in WORTE.items() if q in L),WEISS)
def stuecke():
    """[(Beginn, Ende, [(Wort, Farbe)..])], hoechstens 4 Woerter / 21 Zeichen, Satzzeichen trennen"""
    da={i:(a,d) for i,a,d,_ in stimmen()}; O=[]
    for i,(a,b,t) in enumerate(STIMME):
        w=t.split(); g=[]; p=f'{STI}/{VORN}_{i+1:02d}.json'
        if os.path.exists(p): z=json.load(open(p)); zt=[(x[1],x[2]) for x in z]; assert len(zt)==len([x for x in w if x!='…']),(i,len(zt),len(w)); it=iter(zt); ze=[None if x=='…' else next(it) for x in w]
        else:
            d=da[i][1] if i in da else min(b-a-.15,len(t)/14.2); L=np.array([2.5 if x=='…' else len(x)+1+(5 if x[-1] in '.?!' else 2 if x[-1]==',' else 0) for x in w],float); e=np.concatenate([[0],np.cumsum(L)])*d/L.sum(); ze=[(e[k],e[k+1]) for k in range(len(w))]
        for x,z in zip(w,ze):
            if x=='…' or z is None:
                if g: O.append(g); g=[]
                continue
            if g and (len(g)>=4 or sum(len(q[0])+1 for q in g)+len(x)>21): O.append(g); g=[]
            g.append((x,a+z[0],a+z[1]))
            if x[-1] in '.?!,': O.append(g); g=[]
        if g: O.append(g)
        for k in range(len(O)-1,0,-1):                       # kein einzelnes Wort uebrig lassen: eins von der Zeile davor dazunehmen
            if len(O[k])==1 and len(O[k-1])>=3 and O[k-1][-1][0][-1] not in '.?!,': O[k].insert(0,O[k-1].pop())
    o=[(g[0][1],g[-1][2],[(re.sub(r'[.,]$','',q[0]),farbe(q[0])) for q in g]) for g in O]; r=[]
    for k,(a,b,g) in enumerate(o): nx=o[k+1][0] if k+1<len(o) else DF; r.append((a,min(nx,b+.45),g))
    return r
_c={}
def text(g,y,gr):
    k=(tuple(g),y,gr)
    if k not in _c:
        L=[zeile(w.upper(),FA,gr,2) for w,_ in g]; lu=int(gr*.26); br=[x.shape[1]-80 for x in L]; ges=sum(br)+lu*(len(g)-1); f=min(1,(W-150)/ges); m=np.zeros((H,W,4),np.float32); x0=W/2-ges/2
        for z,b,(w,c) in zip(L,br,g): q=setz(z,x0+b/2,y); m[...,:3]=m[...,:3]*(1-q[...,None])+np.array(c,np.float32)*q[...,None]; m[...,3]=np.maximum(m[...,3],q); x0+=b+lu
        if f<1: M=np.float32([[f,0,W/2*(1-f)],[0,f,y*(1-f)]]); m=cv2.warpAffine(m,M,(W,H),flags=cv2.INTER_AREA)
        a=m[...,3]; r=cv2.GaussianBlur(cv2.dilate(a,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(13,13))),(0,0),1.2); s=np.clip(cv2.GaussianBlur(cv2.dilate(a,np.ones((17,17))),(0,0),15)*1.1,0,1); y0,y1=max(0,int(y-gr*1.6)),min(H,int(y+gr*1.6)); _c.clear() if len(_c)>40 else None; _c[k]=(m[y0:y1],r[y0:y1],s[y0:y1],y0,y1)
    return _c[k]
def malen(im,g,y,gr,t,d):
    if t<0 or t>d: return im
    m,r,s,y0,y1=text(g,y,gr); a=min(1,(t+.034)/.07)*min(1,max(0,(d-t)/.06)); z=1+.10*math.exp(-t*22); b=im[y0:y1].astype(np.float32)
    if z>1.004: M=np.float32([[z,0,W/2*(1-z)],[0,z,(y-y0)*(1-z)]]); m,r,s=[cv2.warpAffine(x,M,(W,y1-y0)) for x in(m,r,s)]
    b*=1-.45*a*s[...,None]; b=b*(1-a*r[...,None])+np.array((14,8,10),np.float32)*a*r[...,None]; al=a*m[...,3:4]; b=b*(1-al)+np.divide(m[...,:3],np.maximum(m[...,3:4],1e-3))*al; im=im.copy(); im[y0:y1]=np.clip(b,0,255).astype(np.uint8); return im
ST=None
UEB=7; _A=[None]
def schleife(im,i):
    """letzte Bilder gehen weich in das allererste ueber: gleiche Haltung, nur die Welt dahinter wechselt (Kopf und Brust liegen uebereinander)"""
    n=NB-i
    if TON!='m_ton' or n>UEB or not os.path.exists(f'{FR}/0000.jpg'): return im
    if _A[0] is None: _A[0]=cv2.imread(f'{FR}/0000.jpg')
    k=ez((UEB-n+1)/(UEB+1)); P1=np.float32([[630,1110],[537,1590]]); P0=np.float32([[745,1095],[677,1600]])          # Nasenwurzel, Guertelschnalle: Ende, Anfang
    P=P1*(1-k)+P0*k; q=lambda A,B: cv2.estimateAffinePartial2D(A.reshape(-1,1,2),B.reshape(-1,1,2))[0]
    a=cv2.warpAffine(im,q(P1,P),(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT).astype(np.float32); b=cv2.warpAffine(_A[0],q(P0,P),(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT).astype(np.float32); return np.clip(a*(1-k)+b*k,0,255).astype(np.uint8)
def bild(im,i):
    global ST
    if ST is None: ST=stuecke()
    T=i/30.; im=schleife(im,i)
    if T<HAKEN_ENDE:
        for k,z in enumerate(HAKEN): im=malen(im,[(z,WEISS if k==0 else SONNE)],HAKEN_Y+k*HAKEN_AB,HAKEN_GR,T+.2,HAKEN_ENDE+.2)
    for a,b,g in ST:
        if a<=T<b: im=malen(im,g,next((y for p,q,y in LAGE if p<=T<q),Y0),GR,T-a,b-a)
    return im
def lauf():
    m=sys.argv[1]; os.makedirs(FE,exist_ok=True)
    if m=='liste': [print(f'{a:6.2f} {b:6.2f}',' '.join(w for w,_ in g)) for a,b,g in stuecke()]
    if m=='bild':
        q=sys.argv[4] if len(sys.argv)>4 else FR; L=[]
        for t in sys.argv[2].split(','): i=int(round(float(t)*30)); im=cv2.imread(f'{q}/{i:04d}.jpg'); L.append(cv2.resize(bild(im if im.shape[1]==W else cv2.resize(im,(W,H)),i),(360,640),interpolation=cv2.INTER_AREA))
        n=8; L+=[np.zeros_like(L[0])]*(-len(L)%n if len(L)>n else 0); cv2.imwrite(sys.argv[3],np.vstack([np.hstack(L[k:k+n]) for k in range(0,len(L),n)]) if len(L)>n else np.hstack(L),[1,90])
    if m=='teil':
        k,n=int(sys.argv[2]),int(sys.argv[3]); q=sys.argv[4] if len(sys.argv)>4 else FR
        for i in range(k,NB,n): cv2.imwrite(f'{FE}/{i:04d}.jpg',bild(cv2.imread(f'{q}/{i:04d}.jpg'),i),[1,96])
    if m=='film':
        ton=WD+(f'/{TON}_ohne.wav' if 'ohne' in sys.argv or not stimmen() else f'/{TON}.wav')
        subprocess.run(f"ffmpeg -y -hide_banner -loglevel error -framerate 30 -i {FE}/%04d.jpg -i {ton} -c:v libx264 -preset medium -crf 19 -maxrate 18M -bufsize 32M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -vf scale=1080:1920:out_color_matrix=bt709:out_range=tv -af loudnorm=I=-14:TP=-1.3:LRA=11,aresample=48000 -frames:v {NB} -t {NB/30:.4f} -c:a aac -b:a 256k -movflags +faststart {sys.argv[2]}",shell=True,check=True)

if __name__=='__main__': lauf()
