"""anker_neu.py FOLGE: die fein eingestellten Kopplungen der alten Fassung (alte deutsche Zeit -> Filmzeit) wortgenau auf die neue Aufnahme legen"""
import sys,json,numpy as np
k=sys.argv[1]; A=json.load(open(f'alt/{k}.de.json')); o=json.load(open(f'alt/{k}.de.woerter.json')); n=json.load(open(f'{k}.de.woerter.json')); N=json.load(open(f'{k}.de.json')); assert [w['w'] for w in o]==[w['w'] for w in n]
xo=[0.]; xn=[0.]
for a,b in zip(o,n):
    if a['t']>xo[-1]+.01 and b['t']>xn[-1]+.01: xo.append(a['t']); xn.append(b['t'])
xo+=[o[-1]['e'],A['dauer']]; xn+=[n[-1]['e'],N['dauer']]; B=[]
for d,f in A['anker']:
    z=float(np.interp(d,xo,xn))
    if not B or (z-B[-1][0]>.1 and f-B[-1][1]>.06): B.append([round(z,3),f])
B[0]=[0,B[0][1]]; B[-1]=[N['dauer'],A['anker'][-1][1]]; s=[(b[1]-a[1])/(b[0]-a[0]) for a,b in zip(B,B[1:])]; so=[(b[1]-a[1])/(b[0]-a[0]) for a,b in zip(A['anker'],A['anker'][1:])]
json.dump({'dauer':N['dauer'],'anker':B},open(f'{k}.de.json','w')); print(k,'neu',N['dauer'],'alt',A['dauer'],'Kopplungen',len(B),'von',len(A['anker']),'Bildtempo neu',np.round(np.percentile(s,[0,10,50,90,100]),2),'alt',np.round(np.percentile(so,[0,10,50,90,100]),2))
for (a,b),q in zip(zip(B,B[1:]),s):
    if q<.55 or q>1.5: print('   auffaellig',round(q,2),'von',a,'bis',b,' '.join(w['w'] for w in n if a[0]-.05<=w['t']<b[0]-.05))
