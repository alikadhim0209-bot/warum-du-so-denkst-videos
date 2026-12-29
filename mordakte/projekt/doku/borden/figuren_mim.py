# zieht aus den GLBs nur die Gesichtsformen, die gebraucht werden (Summe je Gruppe), als kleine Datei
import json,struct,sys,os
import numpy as np
G=[['eyeBlinkLeft','eyeBlinkRight'],['jawOpen'],['mouthSmile'],['mouthFrown'],['browInnerUp'],['browDownLeft','browDownRight'],['eyeWideLeft','eyeWideRight'],['viseme_O']]
base='/home/user/doku/'
for src,n in [(f'borden/figuren/b{i}.glb',f'b{i}') for i in range(1,7)]+[('mensch/v3.glb','v3'),('mensch/v5.glb','v5'),('mensch/v6.glb','v6'),('mensch/hf.glb','hf')]:
    d=open(base+src,'rb').read();l=struct.unpack('<I',d[12:16])[0];j=json.loads(d[20:20+l]);b=20+l+8
    m=j['meshes'][0];names=(m.get('extras')or{}).get('targetNames') or []
    pr=m['primitives'][0];A=j['accessors'];BV=j['bufferViews'];N=A[pr['attributes']['POSITION']]['count']
    same=all(p['attributes']['POSITION']==pr['attributes']['POSITION'] for p in m['primitives'])
    out=[]
    def rd(bv,off,cnt,t):
        o=b+BV[bv].get('byteOffset',0)+off;return np.frombuffer(d,t,cnt,o)
    for g in G:
        S=np.zeros((N,3),np.float32)
        for k in g:
            if k not in names: print(n,'fehlt',k);continue
            a=A[pr['targets'][names.index(k)]['POSITION']]
            if 'sparse' in a:
                q=a['sparse'];c=q['count'];ty={5125:np.uint32,5123:np.uint16,5121:np.uint8}[q['indices']['componentType']]
                I=rd(q['indices']['bufferView'],q['indices'].get('byteOffset',0),c,ty);W=rd(q['values']['bufferView'],q['values'].get('byteOffset',0),c*3,np.float32).reshape(-1,3);S[I]+=W
            else: S+=rd(a['bufferView'],a.get('byteOffset',0),N*3,np.float32).reshape(-1,3)
        ix=np.nonzero(np.abs(S).max(1)>1e-6)[0].astype(np.uint32);out.append((ix,S[ix]))
    with open(base+f'borden/figuren/{n}.mim','wb') as f:
        f.write(struct.pack('<II',N,len(out)))
        for ix,w in out:
            f.write(struct.pack('<I',len(ix)));f.write(ix.tobytes());f.write(w.astype('<f4').tobytes())
    print(n,N,same,[len(o[0]) for o in out],[round(float(np.abs(o[1]).max()),4) if len(o[0]) else 0 for o in out])
