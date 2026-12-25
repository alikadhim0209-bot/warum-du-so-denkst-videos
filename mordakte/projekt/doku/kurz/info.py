import json,sys
P=json.load(open('/home/user/doku/kurz/posts.json'));U={l.split()[0]:l.split()[3] for l in open('/home/user/doku/kurz/urls.txt')}
for k in sys.argv[1:]:
    p=P[k];p['info']['media']=[U[k]];open(f'/home/user/doku/kurz/info/{k}.txt','w').write(f"id={p['id']}\nuuid={p['uuid']}\ninfo=\n{json.dumps(p['info'],ensure_ascii=False)}\n")
