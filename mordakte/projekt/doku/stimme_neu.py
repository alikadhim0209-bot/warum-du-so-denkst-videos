# python3 stimme_neu.py <film> <session_id> : neue Saetze (aus dem Sprach-Status im Verlauf) -> <film>/neu/stimme.mp3 + worte.json
import json,sys,glob,os,subprocess
D,s=sys.argv[1:3];Z=sys.argv[3] if len(sys.argv)>3 else D+'/neu';R='/root/.claude/projects/-home-user/817d2880-6f57-591d-a738-935e1cd6ecbb'
def objs(x):
    if isinstance(x,dict):
        if x.get('words') and x.get('url'):yield x
        for v in x.values():yield from objs(v)
    elif isinstance(x,list):
        for v in x:yield from objs(v)
    elif isinstance(x,str) and '"words"' in x:
        try:yield from objs(json.loads(x))
        except ValueError:pass
M=None
for p in [R+'.jsonl',*glob.glob(R+'/subagents/*.jsonl'),*glob.glob(R+'/tool-results/*')]:
    for l in open(p,errors='ignore'):
        if s not in l or 'words' not in l:continue
        try:d=json.loads(l)
        except ValueError:continue
        for m in objs(d):
            if s in m['url']:M=m
assert M,'nicht gefunden'
os.makedirs(Z,exist_ok=True);subprocess.run(['curl','-sSf','-m','90','-o',Z+'/stimme.mp3',M['url']],check=True)
W=[];kl=False
for w in M['words']:
    t=w['text']
    if t[0]=='[':kl=True
    if kl:
        if t[-1]==']':kl=False
        continue
    if t in('…','–') and W:W[-1][2]=w['end'];W[-1][0]+=' '+t;continue
    W.append([t,w['start'],w['end']])
json.dump(W,open(Z+'/worte.json','w'),ensure_ascii=False);print(len(W),'Worte',M['duration_secs'],'s')
