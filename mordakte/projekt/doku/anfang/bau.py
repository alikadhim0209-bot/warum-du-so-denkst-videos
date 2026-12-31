import json
D='/home/user/doku/'
N={'mh370':(2,[(0,'kabine','gang',.6,8,'so könnte es gewesen sein'),(1.6333,'flug','daemmer',7,16,'nachgestellt'),(3.0333,'radar','telefon',1.5,8,'nachgestellt'),(5.4667,'radar','nah',.6,8,'schematisch'),(7.2333,'flug','frosch',4.2,8,'nachgestellt'),(8.8,'radar','nah',3.6,8,'schematisch')],
 dict(typ='haken',z=['7 STUNDEN','OHNE EIN WORT'],x=96,y=205,s=150,a=0,b=1.63)),
'ripper':(2,[(0,'mitre','lauf',1.2,8,'nachgestellt'),(2.1,'hof','einfahrt',4.7,8,'nach Aussagen nachgestellt'),(3.9,'hof','leer',3,8,'nachgestellt'),(5.5,'hof','smith',4.6,8,'nach Aussage von PC Smith'),(7.1333,'hof','pony',2.4,8,'nach Aussagen nachgestellt'),(9.3333,'hof','pony',4.6,8,'nach Aussagen nachgestellt',[1.75,1000,480,.06])],
 dict(typ='haken',z=['5 MORDE.','NIE GEFASST.'],x=96,y=400,s=100,a=0,b=2.1)),
'earhart':(4,[(0,'cockpit','sie',.4,8,'nach dem Funkprotokoll nachgestellt'),(1.7,'luft','front',4,8,'nachgestellt'),(3.2667,'cockpit','sie',2.6,8,'nach dem Funkprotokoll nachgestellt'),(5.7667,'luft','oben',.4,8,'nachgestellt'),(7.5333,'luft','verfolger',.6,8,'nachgestellt')],
 dict(typ='haken',z=['WO IST','AMELIA','EARHART?'],g=2,x=96,y=300,s=150,a=0,b=1.7))}
for f,(n,L,h) in N.items():
    p=json.load(open(D+f+'/plan.json'));T=p['T'];e=T[n]['t'];neu=[]
    for i,(t,a,m,ab,dd,o,*zo) in enumerate(L):
        z=L[i+1][0] if i+1<len(L) else e
        neu.append(dict(s='3d',p=dict(f=a,m=m,o=o,ab=ab,dd=dd),t=t,d=round(z-t,4),k='start',m='c',x='',w=[],lead=0))
    if f=='ripper':neu[-1]['p']['zo']=L[-1][6]
    p['total']=e;p['T']=neu+T[n:];z=p['over'][0];assert z['typ']=='zeit' and z['a']<1;z['b']=max(z['b'],round(h['b']+3,2));z['a']=h['b']+.03;p['over'].insert(0,h)
    json.dump(p,open(D+f+'_a/plan.json','w'),ensure_ascii=False);print(f,e,z,[c for c in p['cues'] if c[0]<e])
