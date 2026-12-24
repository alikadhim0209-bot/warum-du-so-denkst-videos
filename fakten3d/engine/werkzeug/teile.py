"""MakeHuman-Beiwerk (JSON mit ref_vIdxs/weights/offsets) -> daten/mensch/teile/<name>.bin.gz + Texturen.
Aufruf: python3 teile.py                      alle unten gelisteten Teile
        python3 teile.py clothes/fedora ...   einzelne Teile (nur offizielle MakeHuman-Teile! Liste in V2_PLAN.md)
Paket: refs (3 je Punkt), gewichte, versatz (dm), quads, uv (0..1, v nach oben), quadUV"""
import json,sys,glob,os,numpy as np
from PIL import Image
from gemeinsam import *
LISTE=['teeth/Teeth_Base','tongue/tongue01','eyelashes/Eyelashes01','eyelashes/eyelashes02','eyelashes/eyelashes03','eyelashes/eyelashes04',*[f'eyebrows/eyebrow{i:03d}' for i in range(1,13)],
 *[f'hair/{h}' for h in ['short01','short02','short03','short04','bob01','bob02','long01','ponytail01','afro01','Braid01']],*[f'clothes/shoes0{i}' for i in range(1,5)]]
def wandle(rel):
    d=f'{MHD}/proxies/{rel}'; n=os.path.basename(rel); j=json.load(open([f for f in glob.glob(d+'/*.json')][0]))
    f=j['faces'];q=[];qt=[];i=0
    while i<len(f):
        t=f[i];i+=1;k=4 if t&1 else 3;c=f[i:i+k];i+=k
        if t&2:i+=1
        if t&4:i+=1
        u=[0]*k
        if t&8:u=f[i:i+k];i+=k
        if t&16:i+=1
        if t&32:i+=k
        if t&64:i+=1
        if t&128:i+=k
        if k==3:c=c+[c[2]];u=u+[u[2]]
        q.append(c);qt.append(u)
    r=np.array(j['ref_vIdxs']);w=np.array(j['weights'],np.float32);o=np.array(j['offsets'],np.float32);uv=np.array(j['uvs'][0],np.float32).reshape(-1,2)
    if r.ndim==1:r=np.stack([r]*3,1);w=np.stack([w,0*w,0*w],1)
    P=Paket(name=n,quelle=f'MakeHuman system asset {rel}',punkte=len(r));P.feld('refs',r.astype(np.uint16));P.feld('gewichte',w);P.feld('versatz',o);P.feld('quads',np.array(q).astype(np.uint16));P.feld('uv',uv);P.feld('quadUV',np.array(qt).astype(np.uint16))
    tx=[]
    for t in sorted(glob.glob(d+'/textures/*.png')):
        im=Image.open(t);z=os.path.basename(t);tx.append(z);os.makedirs(f'{ZIEL}/teile',exist_ok=True);im.save(f'{ZIEL}/teile/{z}',optimize=True)
    P.meta['texturen']=tx;P.schreiben(f'{ZIEL}/teile/{n}.bin.gz');print('   Punkte',len(r),'Flächen',len(q),'ref',r.min(),r.max())
for r in sys.argv[1:] or LISTE: wandle(r)
