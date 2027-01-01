# python3 anastasia/plan_bau.py [probe]  (aus dem Ordner doku): wie plan.py, aber 30 Bilder/s, harte Schnitte, Kapitelnamen und Haken als Einblendung ueber der Szene
import sys,json,os
sys.path.insert(0,os.getcwd());PR='probe' in sys.argv;sys.argv=['plan.py','anastasia']+(['probe'] if PR else [])
import plan;plan.F=30;KAP={};l0=plan.lesen
def lesen():
    K=l0()
    for k in K:KAP[k['id']]=k['t'];k['t']=None
    return K
plan.lesen=lesen;plan.main()
f='anastasia/plan.json';P=json.load(open(f));O=[];alt=None
for b in P['T']:
    d=b['d']
    if b['k']!=alt:
        alt=b['k']
        if KAP.get(alt):O.append(dict(typ='kap',t=KAP[alt],a=round(b['t']+.35,3),b=round(b['t']+min(3.6,d-.1),3),y=880 if b['s']=='foto' and 0 else 250))
    for o in b['p'].pop('ov',[]):
        o=dict(o)
        if isinstance(o['a'],str):o['a']=b['w'][b['x'].split().index(o['a'])][0]-.1;o['b']=min(o['b'],o['a']+3.4)  # Wort statt Sekunde: haengt an der Stimme
        o['a']=round(b['t']+o['a'],3);o['b']=round(b['t']+min(o['b'],d-.05),3)
        if o['b']-o['a']>.6:O.append(o)
        else:print('ENTFAELLT, Szene zu kurz:',b['t'],o)
for b in P['T']:
    for q in b['p'].get('kk',[]):
        if b['s']=='foto' and 'f' in q and q['f'] not in P['bilder']:P['bilder'].append(q['f'])
L=[x for b in P['T'] for x in zip([0]+b['p'].get('z',[])*('kk' in b['p']),b['p'].get('z',[])*('kk' in b['p'])+[b['d']])]
print('Einstellungen',len(L),'laengste',sorted(round(b-a,1) for a,b in L)[-8:],'Schnitt %.1f'%(P['total']/len(L)))
P.update(over=O,direkt=1,kapitel=len([1 for v in KAP.values() if v]));json.dump(P,open(f,'w'),ensure_ascii=False)
lang=[(i,b['s'],round(b['d'],1)) for i,b in enumerate(P['T']) if b['d']>11 and 'kk' not in b['p']];print('ueber 11 s:',lang);print('Kapitel:',[(o['t'],round(o['a']/60,2)) for o in O if o['typ']=='kap'])
