import json,sys
P=json.load(open('/home/user/doku/kurz/posts.json'));U={l.split()[0]:l.split()[3] for l in open('/home/user/doku/kurz/urls.txt')}
for k in sys.argv[1:]:
    p=P[k];p['info']['media']=[U[k]];print(k,p['id'],p['uuid']);print(json.dumps(p['info'],ensure_ascii=False))
