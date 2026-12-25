# sammelt aus dem Protokoll alle v3-Sprachaufträge: Text, flow_id, session_ids
import json,re
P='/root/.claude/projects/-home-user/817d2880-6f57-591d-a738-935e1cd6ecbb.jsonl'
inp={};out=[]
for l in open(P):
    if 'creative_generate_speech' not in l and 'flow_id' not in l: continue
    try:d=json.loads(l)
    except: continue
    c=(d.get('message') or {}).get('content')
    if not isinstance(c,list): continue
    for b in c:
        if b.get('type')=='tool_use' and b['name'].endswith('creative_generate_speech'): inp[b['id']]=b['input']
        if b.get('type')=='tool_result' and b['tool_use_id'] in inp:
            t=b['content'] if isinstance(b['content'],str) else ''.join(x.get('text','') for x in b['content'])
            m=re.search(r'"flow_id":"(\w+)"',t); s=re.search(r'"session_ids":(\[[^\]]*\])',t)
            if m and s: out.append((inp[b['tool_use_id']]['prompt'],m[1],json.loads(s[1])))
A=['dj2','dj3','dj4','fl1','fl2','fl3','fl4','so2','so3','so4','zo1','zo2','zo3','zo4','ha1','ha2','ha3','ha4','ra1','ra2','ra3','hk2','hk3','hk4','al2','al3','al4','co2','co3','co4']
i=[k for k,o in enumerate(out) if o[1]=='Yw9LhGarAxImP6nT2CBX'][0]
seen={};
for o in out[i:]: seen.setdefault(o[1],o)
R=dict(zip(A,seen.values()))
json.dump({k:dict(text=v[0],flow=v[1],ses=v[2]) for k,v in R.items()},open('kurz/flows.json','w'),ensure_ascii=False,indent=1)
for k,v in R.items(): print(k,v[1],*v[2],v[0][:60].replace('\n',' '),len(v[0]))
