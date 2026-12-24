import json
neu=json.load(open('neu.json'));W=json.load(open('worte.json'));T=json.load(open('timeline_el.json'));k=0
for s in T['secs']:
    ws=W[s['name']];i=0
    for p in s['phr']:
        q=neu[k];k+=1;n=len(p['t'].split());p['w']=[[w['text'],round(q['b0']+(max(w['start'],q['g0'])-q['g0'])/q['r'],3),round(q['b0']+(w['end']-q['g0'])/q['r'],3)] for w in ws[i:i+n]];i+=n
json.dump(T,open('timeline_el.json','w'),ensure_ascii=False,indent=1)
