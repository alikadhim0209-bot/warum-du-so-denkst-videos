"""Rechnet Zeiten, Bildgroessen, Ansichten und Zeichen aus daten.py. Aufruf: python3 rechne.py"""
import sys; sys.dont_write_bytecode=True
from daten import *
from collections import defaultdict
def dur(b):
    t=sum(len(x)/13+.55 for w,r,x in b['zeilen'])
    return round(max(b['mind'],t+b['still']),1)
def mz(t): t=int(t+1e-6); return f"{t//60}:{t%60:02d}"
n=0;t=0;teile=[];g=defaultdict(float);gn=defaultdict(int);v=defaultdict(list);z=defaultdict(lambda:[0,0,0]);prev=None;warn=[]
for s in S:
    if s[0]=='T': teile.append([s[1],t])
    if s[0]=='B':
        b=s[1];n+=1;b['n']=n;b['t']=t;b['d']=dur(b);t+=b['d'];g[b['g']]+=b['d'];gn[b['g']]+=1;v[b['view']].append(n)
        b['zeilen']=[(w,r.strip('[]'),x) for w,r,x in b['zeilen']]
        if b['g']==N==prev: warn.append(('ZWEI NAH',n))
        prev=b['g']
        if b['d']>6 and not b['neu']: warn.append(('LANG OHNE NEU',n,b['d']))
        if b['d']>2.6 and b['g']==N: warn.append(('nah lang',n,b['d']))
        for w,r,x in b['zeilen']:
            q=z[w];q[0]+=1;q[1]+=len(x);q[2]+=len(x)+(len(r)+3 if r else 0)
ges=t; warn+=[('ANSICHT',k,x) for k,x in v.items() if len(x)>4]
if __name__=='__main__':
    print(n,mz(ges),round(ges/n,1)); e=[b for a,b in teile]+[ges]; print([mz(x) for x in e],[round(e[i+1]-e[i],1) for i in range(3)])
    print({k:(round(100*x/ges),gn[k]) for k,x in g.items()}); print(dict(z),sum(q[2] for q in z.values())); print(warn)
    for s in S:
        if s[0]=='B' and ('SCHRECK' in s[1]['was'] or '109' in s[1]['fl'].split(', ') or 'Uhr' in s[1]['was']): print(s[1]['n'],mz(s[1]['t']),s[1]['was'][:60])
