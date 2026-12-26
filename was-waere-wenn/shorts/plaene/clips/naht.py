import re
from clips import C
def srt(f):
    R=[]
    for b in open(f'f{f}.srt',encoding='utf8').read().split('\n\n'):
        l=b.strip().split('\n')
        if len(l)<3: continue
        z=[int(h)*3600+int(m)*60+float(s.replace(',','.')) for h,m,s in re.findall(r'(\d+):(\d+):([\d,]+)',l[1])]
        R.append((z[0],z[1],' '.join(l[2:])))
    return R
k={}
for f,T,*_ in C:
    k[f]=k.get(f,0)+1
    for t in T:
        for v in t:
            for s,e,x in srt(f):
                if s<v-.02 and e>v+.02: print('MITTEN IM SATZ',f,k[f],v,s,e,x)
print('geprueft')
