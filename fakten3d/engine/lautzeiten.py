"""Echte Lautzeiten aus der fertigen Stimme: python3 engine/lautzeiten.py <id> [...]
Trägt in videos/<id>/timing.json je Wort 'laute' ein: [[Buchstabe, Beginn, Ende], ...]. mimik.js formt den Mund danach.
Braucht ein deutsches wav2vec2-CTC-Modell als ONNX (Apache 2.0, z. B. wav2vec2-large-xlsr-53-german); Ordner mit model*.onnx und vocab.json in der Umgebungsvariable LAUTMODELL."""
import sys,os,json,glob,subprocess
import numpy as np,onnxruntime as ort
W=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');M=os.environ['LAUTMODELL']
V=json.load(open(f'{M}/vocab.json'));V={k.lower():v for k,v in V.items()};V.setdefault('ß',V['s']);LEER=V.get('<pad>',V.get('[pad]',0));TR=V['|']
S=ort.InferenceSession(sorted(glob.glob(f'{M}/model*.onnx'))[0],providers=['CPUExecutionProvider'])
def ausrichten(L,ziel):  # Viterbi über Leer-Laut-Leer-…: wann gehört welches Bild zu welchem Buchstaben
    z=[LEER]
    for k in ziel:z+=[k,LEER]
    T,N=len(L),len(z);D=np.full(N,-1e9);D[0]=L[0,z[0]];D[1]=L[0,z[1]];B=np.zeros((T,N),np.int8);zz=np.array(z)
    darf=np.array([i>1 and z[i]!=LEER and z[i]!=z[i-2] for i in range(N)])
    for t in range(1,T):
        a=D;b=np.r_[-1e9,D[:-1]];c=np.where(darf,np.r_[-1e9,-1e9,D[:-2]],-1e9);st=np.stack([a,b,c]);B[t]=st.argmax(0);D=st.max(0)+L[t,zz]
    s=N-1 if D[-1]>D[-2] else N-2;P=[0]*T
    for t in range(T-1,-1,-1):P[t]=s;s-=int(B[t,s])
    return P,D.max()/T
def eins(i):
    p=f'{W}/videos/{i}/timing.json';d=json.load(open(p));SR=16000
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{W}/videos/{i}/stimme.mp3','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout,'<f4');ab=[];n=0
    for s in d['saetze']:
        x0=max(0,s['start']-.15);x=a[int(x0*SR):int((s['ende']+.2)*SR)];x=(x-x.mean())/(x.std()+1e-7)
        L=S.run(None,{S.get_inputs()[0].name:x[None].astype(np.float32),**({S.get_inputs()[1].name:np.ones((1,len(x)),np.int64)} if len(S.get_inputs())>1 else {})})[0][0].astype(np.float64);L-=np.logaddexp.reduce(L,1,keepdims=True);dt=len(x)/SR/len(L)
        ziel=[];wo=[]
        for j,w in enumerate(s['woerter']):
            if j:ziel.append(TR);wo.append(None)
            for k,c in enumerate(w['w'].lower()):
                if c in V and c.isalpha():ziel.append(V[c]);wo.append((j,k,c))
        P,_=ausrichten(L,ziel);erst={}
        for t,q in enumerate(P):
            if q%2:erst.setdefault(q//2,[t,t])[1]=t
        for w in s['woerter']:w['laute']=[]
        for q,o in enumerate(wo):
            if o and q in erst:s['woerter'][o[0]]['laute'].append([o[2],round(x0+erst[q][0]*dt,3)])
        for j,w in enumerate(s['woerter']):
            l=w['laute']
            if not l:del w['laute'];continue
            ende=max(w['ende'],l[-1][1]+.03)
            for k in range(len(l)):l[k].append(l[k+1][1] if k+1<len(l) else round(ende,3))
            ab.append(l[0][1]-w['start']);n+=len(l)
    json.dump(d,open(p,'w'),ensure_ascii=False,indent=1);print(f'{i}: {n} Laute, Wortanfang weicht im Mittel {np.mean(ab)*1000:+.0f} ms ab, 95 % unter {np.percentile(np.abs(ab),95)*1000:.0f} ms')
for i in sys.argv[1:]:eins(i)
