# Figuren schlanker machen: Gesichtsformen weg (Blinzeln von o1 kommt in fig/o1_blink.bin), Bart ausdünnen, Normalen/Gewichte kleiner speichern.
# python3 oetzi/schlank.py roh.glb ziel.glb bartanteil [blinkdatei]
import json,struct,sys,numpy as np
CT={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
b=open(sys.argv[1],'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);B=b[28+n:];A=j['accessors'];BV=j['bufferViews'];anteil=float(sys.argv[3])
def vw(i,off,ct,cnt,nc):
    v=BV[i];o=v.get('byteOffset',0)+off;st=v.get('byteStride',0);d=np.dtype(CT[ct])
    if st and st!=d.itemsize*nc:return np.lib.stride_tricks.as_strided(np.frombuffer(B,d,offset=o,count=((cnt-1)*st)//d.itemsize+nc),(cnt,nc),(st,d.itemsize)).copy()
    return np.frombuffer(B,d,offset=o,count=cnt*nc).reshape(cnt,nc).copy()
def acc(i):
    a=A[i];nc=NC[a['type']];x=vw(a['bufferView'],a.get('byteOffset',0),a['componentType'],a['count'],nc) if 'bufferView' in a else np.zeros((a['count'],nc),CT[a['componentType']])
    if 'sparse' in a:
        s=a['sparse'];ix=vw(s['indices']['bufferView'],s['indices'].get('byteOffset',0),s['indices']['componentType'],s['count'],1)[:,0];x[ix]=vw(s['values']['bufferView'],s['values'].get('byteOffset',0),a['componentType'],s['count'],nc)
    return x,a.get('normalized',False)
nb=bytearray();nv=[];na=[]
def view(raw,tgt=None):
    while len(nb)%4:nb.append(0)
    v={'buffer':0,'byteOffset':len(nb),'byteLength':len(raw)};
    if tgt:v['target']=tgt
    nb.extend(raw);nv.append(v);return len(nv)-1
CO={v.replace('<',''):k for k,v in CT.items()}
def neu(x,norm=False,tgt=None,mm=False):
    d=x.dtype.str.replace('<','').replace('|','').replace('>','');o={'bufferView':view(x.tobytes(),tgt),'componentType':CO[d],'count':len(x),'type':{1:'SCALAR',2:'VEC2',3:'VEC3',4:'VEC4',16:'MAT4'}[x.shape[1]]}
    if norm:o['normalized']=True
    if mm:o['min']=[float(v) for v in x.min(0)];o['max']=[float(v) for v in x.max(0)]
    na.append(o);return len(na)-1
names=None;blink={}
for m in j['meshes']:
    for p in m['primitives']:
        mat=j['materials'][p['material']]['name'];ix=acc(p['indices'])[0][:,0].astype('u4')
        if mat=='Beard' and anteil<1:
            t=ix.reshape(-1,3);nv0=int(t.max())+1;par=np.arange(nv0)
            # zusammenhängende Haarbüschel
            e=np.vstack([t[:,:2],t[:,1:]]).astype('i8');l=np.arange(nv0)
            while 1:
                o=l.copy();m2=np.minimum(l[e[:,0]],l[e[:,1]]);np.minimum.at(l,e[:,0],m2);np.minimum.at(l,e[:,1],m2)
                if (o==l).all():break
            k=nv0;lt=l[t[:,0]];u=np.unique(lt);r=np.random.default_rng(3).random(k);keep=r[lt]<anteil;print('Bart',len(u),'Büschel',len(t),'->',int(keep.sum()));ix=t[keep].reshape(-1)
        u,inv=np.unique(ix,return_inverse=True);at={}
        for s,i in p['attributes'].items():
            x,no=acc(i);x=x[u]
            if s=='POSITION':q=neu(x.astype('<f4'),False,34962,True)
            elif s=='NORMAL':
                y=np.zeros((len(x),4),'i1');nn=x/np.maximum(np.linalg.norm(x,axis=1,keepdims=True),1e-9);y[:,:3]=np.round(nn*127);q=neu(y,True,34962);na[-1]['type']='VEC3';nv[na[-1]['bufferView']]['byteStride']=4
            elif s=='WEIGHTS_0':
                w=x.astype('f8');w=w/np.maximum(w.sum(1,keepdims=True),1e-9);y=np.floor(w*255).astype('i4');y[np.arange(len(y)),w.argmax(1)]+=255-y.sum(1);q=neu(y.astype('u1'),True,34962)
            elif s=='TEXCOORD_0' and x.min()>=0 and x.max()<=1:q=neu(np.round(x*65535).astype('<u2'),True,34962)
            else:q=neu(x,no,34962)
            at[s]=q
        if mat in('Skin','Eyelashes','Skin details') and len(sys.argv)>4:
            tn=m.get('extras',{}).get('targetNames') or p.get('extras',{}).get('targetNames') or names;names=tn
            blink[mat]=[acc(p['targets'][tn.index(k)]['POSITION'])[0][u].astype('<f4') for k in('eyeBlinkLeft','eyeBlinkRight')]
        p['attributes']=at;p['indices']=neu(inv.reshape(-1,1).astype('<u2' if len(u)<65536 else '<u4'),False,34963);p.pop('targets',None)
    m.pop('weights',None)
for a in j['animations']:
    ch=[c for c in a['channels'] if c['target']['path']!='weights'];mp={}
    S=[]
    for c in ch:
        s=c['sampler']
        if s not in mp:
            q=a['samplers'][s];i,no=acc(q['input']);o,no2=acc(q['output']);mp[s]=len(S);S.append({**q,'input':neu(i,False,None,True),'output':neu(o,no2)})
        c['sampler']=mp[s]
    a['channels']=ch;a['samplers']=S
for s in j['skins']:
    if 'inverseBindMatrices' in s:s['inverseBindMatrices']=neu(acc(s['inverseBindMatrices'])[0])
for i in j['images']:
    v=BV[i['bufferView']];i['bufferView']=view(B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']])
j['bufferViews']=nv;j['accessors']=na;j['buffers']=[{'byteLength':len(nb)}];
for k in('extensionsUsed','extensionsRequired'):j[k]=sorted(set(j.get(k,[]))|{'KHR_mesh_quantization'})
t=json.dumps(j,separators=(',',':')).encode();t+=b' '*(-len(t)%4)
while len(nb)%4:nb.append(0)
open(sys.argv[2],'wb').write(struct.pack('<4sII',b'glTF',2,28+len(t)+len(nb))+struct.pack('<I4s',len(t),b'JSON')+t+struct.pack('<I4s',len(nb),b'BIN\0')+bytes(nb));print(sys.argv[2],len(b)//1000,'->',(28+len(t)+len(nb))//1000,'KB')
if blink:
    # je Teil: Anzahl, dann links, rechts (xyz)
    out=b''
    for k in('Skin','Skin details','Eyelashes'):out+=struct.pack('<I',len(blink[k][0]))+blink[k][0].tobytes()+blink[k][1].tobytes();print(k,len(blink[k][0]),float(np.abs(blink[k][0]).max()))
    open(sys.argv[4],'wb').write(out)
