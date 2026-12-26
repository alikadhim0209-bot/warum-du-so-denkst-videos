# je Folge: alle Einstellungen durchnummeriert, Boegen mit Lineal (Anfang + Ende je Einstellung)
import sys,json,glob,cv2,numpy as np
i=sys.argv[1]; S=[]
for p in sorted(glob.glob(f's{i}_*.json')):
    for s,e in json.load(open(p)):
        if S and e-s<.12: S[-1][1]=e; continue
        S.append([round(s,3),round(e,3)])
json.dump(S,open(f'E{i}.json','w'))
cv2.setNumThreads(1); c=cv2.VideoCapture(f'f{i}.mp4'); W={}
for n,(s,e) in enumerate(S):
    W.setdefault(round((s+.05+(e-s)*.1)*30),[]).append((n,0)); W.setdefault(round(max(s,e-.1)*30),[]).append((n,1))
G={}
for k in range(max(W)+1):
    if not c.grab(): break
    if k in W:
        f=cv2.resize(c.retrieve()[1],(480,270),interpolation=cv2.INTER_AREA)
        for z in range(1,10): cv2.line(f,(48*z,0),(48*z,270 if z==5 else 10),(255,255,255),1); cv2.putText(f,f'.{z}',(48*z+1,20),0,.35,(0,0,255),1)
        for q in W[k]: G[q]=f.copy()
B=[]
for n,(s,e) in enumerate(S):
    a=G[(n,0)]; b=G.get((n,1),a)
    cv2.rectangle(a,(0,246),(120,270),(0,0,0),-1); cv2.putText(a,f'#{n} {e-s:.1f}s',(4,264),0,.55,(0,255,255),2)
    z=np.hstack([a,b]); z[:,-3:]=(0,0,255); z[-2:]=(0,0,255); B.append(z)
while len(B)%2: B.append(np.zeros_like(B[0]))
R=[np.hstack(B[k:k+2]) for k in range(0,len(B),2)]
for k in range(0,len(R),7): cv2.imwrite(f'bg{i}_{k//7:02d}.jpg',np.vstack(R[k:k+7]),[1,82])
print(i,len(S),len(range(0,len(R),7)))
