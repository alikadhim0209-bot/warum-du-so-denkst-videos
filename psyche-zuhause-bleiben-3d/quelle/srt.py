import json,re
d=json.load(open('timeline.json'));z2=[("Zeichen zwei:",87.07,88.1),("Absagen sind Geschenke.",88.39,90.03),("Das Telefon klingelt.",90.61,91.87),("„Du, ich schaffe es heute leider nicht.“",92.0,93.6),("Du sagst: „Ach, wie schade!“",94.0,95.6),("Und innerlich tanzt du Polonaise durchs Wohnzimmer.",96.34,98.7),("Das heißt nicht, dass du den Menschen nicht magst.",99.23,101.5),("Du hast nur gerade einen ganzen Abend zurückbekommen.",101.55,104.2),("Das ist zwei.",104.84,105.6)]
P=[]
for s in d['secs']:
    P+= z2 if s['name']=='z2' else [(p['t'],p['s'],p['e']) for p in s['phr']]
# kurze Phrasen zusammenfassen
C=[]
for t,s,e in P:
    if C and len(C[-1][0])+len(t)<62 and s-C[-1][2]<.45 and e-C[-1][1]<5 and not re.search(r'[.!?]“?$',C[-1][0]):C[-1]=[C[-1][0]+' '+t,C[-1][1],e]
    else:C.append([t,s,e])
O=[]
for t,s,e in C:
    if len(t)>84:
        w=t.split();h=min(range(1,len(w)),key=lambda i:abs(len(' '.join(w[:i]))-len(t)/2));a,b=' '.join(w[:h]),' '.join(w[h:]);m=s+(e-s)*len(a)/len(t);O+=[[a,s,m],[b,m,e]]
    else:O.append([t,s,e])
f=lambda x:'%02d:%02d:%02d,%03d'%(x//3600,x%3600//60,x%60,round(x%1*1000)%1000)
def wrap(t):
    if len(t)<=42:return t
    w=t.split();h=min(range(1,len(w)),key=lambda i:abs(len(' '.join(w[:i]))-len(t)/2));return ' '.join(w[:h])+'\n'+' '.join(w[h:])
o=''
for i,(t,s,e) in enumerate(O):
    nx=O[i+1][1] if i+1<len(O) else 1e9
    e=min(max(e+.25,s+.9),nx-.02);assert e>s,(t,s,e);o+=f"{i+1}\n{f(s)} --> {f(e)}\n{wrap(t)}\n\n"
open('untertitel_de.srt','w').write(o);print(len(O));print(o[:900])
for s in d['secs']:print(s['name'],s['start'])
