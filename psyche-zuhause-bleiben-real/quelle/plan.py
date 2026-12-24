import json,re
V=json.load(open('stimme_status.json'));P=dict(json.load(open('../work/script.json')));T=json.load(open('../work/timeline.json'))
K={"Du sagst:":(94.2,94.6),"„Ach,":(94.64,94.95),"wie schade!“":(94.95,95.68),"Das heißt nicht,":(99.45,99.97),"dass du den Menschen nicht magst.":(100.0,101.58),"Du hast nur gerade einen ganzen Abend zurückbekommen.":(101.64,104.24)}
W=json.load(open('worte.json'))
out=[]
for s in T['secs']:
    ws=W[s['name']];i=0
    for p in s['phr']:
        k=len(p['t'].split());q=ws[i:i+k];i+=k
        assert [w['text'] for w in q]==p['t'].split(),(p['t'],[w['text'] for w in q])
        a,b=K.get(p['t'],(p['s'],p['e'])) if s['name']=='z2' else (p['s'],p['e'])
        out.append(dict(sec=s['name'],t=p['t'],s=a,e=b,qs=q[0]['start'],qe=q[-1]['end']))
    assert i==len(ws)
json.dump(out,open('plan.json','w'),ensure_ascii=False,indent=0)
for n,o in enumerate(out):
    nx=out[n+1]['s'] if n+1<len(out) else 283
    L=o['qe']-o['qs'];print('%-7s alt %.2f neu %.2f Fenster %.2f v=%.2f %s%s'%(o['sec'],o['e']-o['s'],L,nx-o['s'],L/(o['e']-o['s']),o['t'][:50],'  <<<' if L>nx-o['s']-.05 else ''))
print('alt',sum(o['e']-o['s'] for o in out),'neu',sum(o['qe']-o['qs'] for o in out))
