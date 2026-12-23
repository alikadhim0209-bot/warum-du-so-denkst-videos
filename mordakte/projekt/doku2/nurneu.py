# python3 nurneu.py <film>: loescht die eigenen Render-Teile, deren Beats sich gegenueber plan_alt.json geaendert haben
import json,sys,os,math
d=sys.argv[1];a=json.load(open(d+'/plan_alt.json'));b=json.load(open(d+'/plan.json'));assert len(a['T'])==len(b['T']) and a['total']==b['total']
w=set()
for i,(x,y) in enumerate(zip(a['T'],b['T'])):
    assert abs(x['t']-y['t'])<.01
    if x['s']!=y['s'] or x['p']!=y['p']:w|=set(range(int(max(0,x['t']-.5)//12),int((x['t']+x['d']+.5)//12)+1))
n=0
for c in sorted(w):
    f=f'{d}/teile/{c:03d}.mp4'
    if os.path.exists(f):os.remove(f);n+=1
print(d,'betroffen',len(w),'von',math.ceil(b['total']/12),'geloescht',n)
