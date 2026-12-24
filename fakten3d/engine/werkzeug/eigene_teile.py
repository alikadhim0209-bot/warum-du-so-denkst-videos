"""Selbst erzeugte Teile, nur auf Grundlage des CC0-Körpernetzes hm08 (daten/mensch/koerper.bin.gz) -> daten/mensch/teile/
  wimpern1..4   Bänder über den Lidkanten (Hilfsgruppen helper-*-eyelashes-1/2), Haare gezeichnet; 1 natürlich, 2 fein und kurz, 3 voll, 4 lang mit Schwung
  kiefer        nur Messpunkte: wo Ober- und Unterkiefer liegen und wie der Unterkiefer der Mimik folgt (helper-*-teeth); wird nicht gezeichnet
Keine Fremddatei nötig. Aufruf: python3 eigene_teile.py. Paketaufbau wie teile.py."""
import gzip,json,os,struct,numpy as np
from PIL import Image,ImageDraw,ImageFilter
from gemeinsam import Paket,ZIEL
b=gzip.open(f'{ZIEL}/koerper.bin.gz').read();n=struct.unpack('<I',b[:4])[0];K=json.loads(b[4:4+n])
feld=lambda k,t:np.frombuffer(b,t,K['felder'][k][2],4+n+K['felder'][k][1])
pos=feld('pos','<f4').reshape(-1,3);quads=feld('quads','<u2').reshape(-1,4);grp=feld('quadGruppe','u1')
gruppe=lambda g:np.unique(quads[grp==K['gruppen'].index(g)])
QUELLE='selbst erzeugt mit werkzeug/eigene_teile.py auf dem CC0-Körpernetz hm08'
os.makedirs(f'{ZIEL}/teile',exist_ok=True)
# Reihen der linken Lidbänder von der Lidkante nach außen, je 13 (oben) / 12 (unten) Punkte vom inneren zum äußeren Augenwinkel
OBEN=[[14772,14769,14773,14774,14775,14794,14795,14791,14790,14789,14788,14787,14786],
      [14750,14785,14771,14764,14796,14803,14804,14802,14801,14800,14799,14798,14797],
      [14805,14808,14807,14806,14809,14816,14817,14815,14814,14813,14812,14811,14810]]
UNTEN=[[14770,14776,14777,14778,14779,14780,14781,14782,14783,14768,14784],
       [14820,14821,14822,14823,14824,14825,14826,14827,14828,14819,14829],
       [14832,14833,14834,14835,14836,14837,14838,14839,14840,14831,14841]]
rechts=np.concatenate([gruppe('helper-r-eyelashes-1'),gruppe('helper-r-eyelashes-2')])
def spiegel(v):
    d=np.abs(pos[rechts]-pos[v]*[-1,1,1]).sum(1);i=d.argmin();assert d[i]<1e-3,(v,d[i]);return int(rechts[i])
def band(reihen,innen,schwung,lang,v0,v1,spie,aus):
    """Band aus 4 Querreihen: Ansatz knapp hinter der Lidkante, Kante, Mitte, Spitze (über die letzte Hilfsreihe hinaus, mit Schwung)"""
    R=[[spiegel(v) for v in r] for r in reihen] if spie else reihen
    m=len(R[0]);S=np.linspace(0,m-1,45);start=len(aus['refs']);sx=-1 if spie else 1
    P=pos[np.array(reihen)]                                              # links gerechnet, dann gespiegelt
    for j,s in enumerate(S):
        i=min(int(s),m-2);f=s-i;u=j/(len(S)-1)
        q=[P[k][i]*(1-f)+P[k][i+1]*f for k in range(3)];rich=q[2]-q[0];rich/=np.linalg.norm(rich)
        L=lang*(.55+.45*np.sin(np.pi*np.clip(u*.86+.10,0,1)))*(.45+.55*min(1,u*3.2))    # innen kurz, außen am längsten
        auf=np.array([0,schwung,0])
        ziel=[(0,q[0]+rich*innen),(1,q[0]+rich*L*.30+auf*.05),(1,q[0]+rich*L*.68+auf*.30),(2,q[0]+rich*L*.96+auf*.85)]
        for z,(k,p) in enumerate(ziel):
            g=q[k];o=(p-g)*[sx,1,1];aus['refs'].append([R[k][i],R[k][i+1],R[k][i]]);aus['gew'].append([1-f,f,0]);aus['off'].append(o)
            aus['uv'].append([u,v0+(v1-v0)*[0,.30,.68,1][z]])
    for j in range(len(S)-1):
        for z in range(3):
            a=start+j*4+z;c=[a,a+4,a+5,a+1];aus['q'].append(c if not spie else c[::-1])
def haare(name,saat,oben,unten,dicke,buendel):
    """Deckkraftbild 1024x512: obere Hälfte Oberlid (Ansatz unten), untere Hälfte Unterlid"""
    B,H,A=1024,256,4;z=np.random.default_rng(saat);aus=Image.new('L',(B,H*2),0)
    for hw,(zahl,kurz) in enumerate([(oben,1.),(unten,.72)]):
        im=Image.new('L',(B*2,H*A),0);d=ImageDraw.Draw(im)
        for i in range(zahl):
            u=(i+z.uniform(.15,.85))/zahl;x=(.012+.976*u)*B*2;L=H*A*kurz*z.uniform(.62,.97)*(1 if z.random()>.18 else .62)
            nei=(u-.34)*70*2+z.normal(0,9)+(np.sin(u*np.pi*buendel)*-16*np.cos(u*np.pi*buendel)*2 if buendel else 0);bogen=(u-.4)*46+z.normal(0,8)
            w0=dicke*z.uniform(.8,1.15)*A*(1 if hw==0 else .72);N=26;al=int(255*z.uniform(.80,1))
            pt=[(x+nei*(t:=k/N)+bogen*t*t,H*A-1-L*t,w0*max(.10,(1-t)**.75)) for k in range(N+1)]
            for (x0,y0,w),(x1,y1,_) in zip(pt,pt[1:]):
                d.line([x0,y0,x1,y1],fill=int(al*(1 if w>1.2 else .75)),width=max(1,int(round(w))))
        im=im.resize((B,H),Image.LANCZOS)
        if hw==0:                                                       # feine dunkle Ansatzlinie, wo die Haare dicht aus dem Lid kommen
            a=np.asarray(im,np.float32);y=np.arange(H)[:,None];u=np.linspace(0,1,B)[None];a=np.maximum(a,105*np.exp(-((H-1-y)/11.)**2)*np.clip(np.sin(np.pi*u)*3,0,1));im=Image.fromarray(a.clip(0,255).astype(np.uint8))
        aus.paste(im,(0,hw*H))
    a=np.asarray(aus);rgba=np.zeros((*a.shape,4),np.uint8);rgba[...,:3]=255;rgba[...,3]=a;Image.fromarray(rgba).save(f'{ZIEL}/teile/{name}.png',optimize=True)
#        Länge oben/unten (dm), Schwung, Haare oben/unten, Dicke px, Bündel
SATZ={1:(.066,.034,.012,96,44,3.0,0),2:(.054,.028,.008,78,34,2.6,0),3:(.072,.038,.014,124,56,3.2,9),4:(.084,.040,.022,104,46,3.0,13)}
for i,(lo,lu,sch,no,nu,di,bu) in SATZ.items():
    A={k:[] for k in ['refs','gew','off','uv','q']}
    for sp in (0,1):
        band(OBEN,-.004,sch,lo,.5,1,sp,A);band(UNTEN,-.003,-.004,lu,0,.5,sp,A)
    haare(f'wimpern{i}',40+i,no,nu,di,bu)
    P=Paket(name=f'wimpern{i}',quelle=QUELLE,punkte=len(A['refs']));P.feld('refs',np.array(A['refs'],np.uint16));P.feld('gewichte',np.array(A['gew'],np.float32));P.feld('versatz',np.array(A['off'],np.float32));P.feld('quads',np.array(A['q'],np.uint16));P.feld('uv',np.array(A['uv'],np.float32));P.feld('quadUV',np.array(A['q'],np.uint16));P.meta['texturen']=[f'wimpern{i}.png'];P.schreiben(f'{ZIEL}/teile/wimpern{i}.bin.gz')
# Messpunkte: vorn und hinten am Unterkiefer (auf Höhe des Zahnfleischs), Oberkiefer
o,u=gruppe('helper-upper-teeth'),gruppe('helper-lower-teeth');vorn=u[pos[u,2]>1.33];hint=u[pos[u,2]<1.0]
R=np.concatenate([vorn,hint,o]);V=np.zeros((len(R),3),np.float32);V[:len(vorn),1]=6.47-pos[vorn,1];V[len(vorn):len(vorn)+len(hint),1]=6.45-pos[hint,1];V[len(vorn):len(vorn)+len(hint),2]=.86-pos[hint,2]
P=Paket(name='kiefer',quelle=QUELLE,punkte=len(R));P.feld('refs',np.stack([R]*3,1).astype(np.uint16));P.feld('gewichte',np.tile(np.array([1,0,0],np.float32),(len(R),1)));P.feld('versatz',V)
P.feld('quads',np.zeros(0,np.uint16));P.feld('uv',np.zeros(0,np.float32));P.feld('quadUV',np.zeros(0,np.uint16));P.meta['texturen']=[];P.schreiben(f'{ZIEL}/teile/kiefer.bin.gz')
