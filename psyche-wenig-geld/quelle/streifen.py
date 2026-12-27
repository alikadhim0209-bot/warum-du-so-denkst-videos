import sys,subprocess
R=[l.split('-') for l in sys.argv[2].split(',')];n=int(sys.argv[3]) if len(sys.argv)>3 else 6
t=[]
for a,e in R:
    a,e=float(a),float(e);t+=[f'{a+(e-a)*(i+.5)/n:.3f}' for i in range(n)]
import math
k=4;per=math.ceil(len(R)/k);P=[]
for j in range(k):
    c=t[j*per*n:(j+1)*per*n]
    if c:P.append((j,subprocess.Popen(['node','renderg.mjs','bilder',','.join(c),f'tests/{sys.argv[1]}{j}.jpg','400',str(n)],stdout=open(f'tests/{sys.argv[1]}{j}.log','w'),stderr=subprocess.STDOUT)))
for j,q in P:q.wait()
subprocess.run(['ffmpeg','-v','error','-y']+sum([['-i',f'tests/{sys.argv[1]}{j}.jpg'] for j,_ in P],[])+(['-filter_complex',f'vstack=inputs={len(P)}'] if len(P)>1 else [])+[f'tests/{sys.argv[1]}.jpg'])
