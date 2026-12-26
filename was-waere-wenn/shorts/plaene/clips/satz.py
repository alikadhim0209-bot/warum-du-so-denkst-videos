import re,json,sys
def srt(f):
    R=[]
    for b in open(f'f{f}.srt',encoding='utf8').read().split('\n\n'):
        l=b.strip().split('\n')
        if len(l)<3: continue
        z=[int(h)*3600+int(m)*60+float(s.replace(',','.')) for h,m,s in re.findall(r'(\d+):(\d+):([\d,]+)',l[1])]
        R.append((z[0],z[1],' '.join(l[2:])))
    return R
f=int(sys.argv[1])
S=srt(f);K=sorted({v for e in json.load(open(f'E{f}.json')) for v in e})
for w in sys.argv[2:]:
    a,b=map(float,w.split('-')); print('==',f,w)
    for s,e,t in S:
        if e>a and s<b: print(f'{s:.2f}-{e:.2f} {t}')
    print('Schnitte',[round(k,2) for k in K if a<=k<=b])
