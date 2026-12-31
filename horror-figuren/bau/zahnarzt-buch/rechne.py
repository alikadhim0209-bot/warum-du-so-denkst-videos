from daten import *
from collections import defaultdict
import re
def dur(b):
    t=0
    for w,r,x in b['zeilen']:
        t+=len(x)/13+.55
        if x.count('ig.')+x.count('hn.')>1 or 'flat' in r or w==X or x.startswith('Eins. Zwei'): t+=.22*max(0,x.count('.')-1)
    if not b['zeilen']: return round(max(b['mind'],b['still']),1)
    return round(max(b['mind'],t+b['still']),1)
def mz(t): t=int(t+1e-6); return f"{t//60}:{t%60:02d}"
n=0;t=0;teile=[];g=defaultdict(float);gn=defaultdict(int);v=defaultdict(list);z=defaultdict(lambda:[0,0,0]);prev=None;zahl=[]
for s in S:
    if s[0]=='T': teile.append([s[1],t]);
    if s[0]=='B':
        b=s[1];n+=1;b['n']=n;b['t']=t;b['d']=dur(b);t+=b['d'];g[b['g']]+=b['d'];gn[b['g']]+=1;v[b['view']].append(n)
        if b['g']==N==prev: print('ZWEI NAH',n)
        prev=b['g']
        if b['d']>6 and not b['neu']: print('LANG OHNE NEU',n,b['d'])
        if b['d']>2.6 and b['g']==N: print('nah lang',n,b['d'])
        for w,r,x in b['zeilen']:
            q=z[w];q[0]+=1;q[1]+=len(x);q[2]+=len(x)+(len(r)+3 if r else 0)
            if 'reiunddreißig' in x: zahl.append((n,w))
ges=t
if __name__=='__main__':
    print(n,mz(ges),ges/n); print([(a,mz(b)) for a,b in teile]); e=[b for a,b in teile]+[ges]; print([round(e[i+1]-e[i],1) for i in range(3)])
    print({k:(round(100*x/ges),gn[k]) for k,x in g.items()}); print({k:x for k,x in v.items() if len(x)>3}, len(v)); print(dict(z),sum(q[2] for q in z.values())); print(zahl)
    for s in S:
        if s[0]=='B' and 'SCHRECK' in s[1]['was']: print(s[1]['n'],mz(s[1]['t']),s[1]['was'][:40])
        if s[0]=='B' and ('Uhr' in s[1]['was'] or s[1]['tech'] and '109' in s[1]['fl']): print('  ',s[1]['n'],mz(s[1]['t']),s[1]['was'][-60:])
