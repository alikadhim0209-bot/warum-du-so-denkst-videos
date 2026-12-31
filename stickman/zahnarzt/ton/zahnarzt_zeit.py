import json,re,sys,numpy as np,soundfile as sf
F='/home/user/warum-du-so-denkst-videos/fakten3d/'
A='/home/user/strich/strichwelt-3d/folgen/arbeit/zahnarzt/'
t=json.load(open(F+'videos/105-zahnarzt-zwillinge/timing.json')); d=json.load(open(F+'skripte.json'))['105-zahnarzt-zwillinge']
W=[{'t':w['start'],'e':w['ende'],'w':w['w'],'s':s['nr']} for s in t['saetze'] for w in s['woerter']]
S=[{'t':s['start'],'e':s['ende'],'text':s['text']} for s in t['saetze']]
assert ' '.join(w['w'] for w in W)==d['skript'], 'Text weicht ab'
D=t['dauer']
U=[];i=0
kurz=lambda w:len(re.sub(r'\W','',w['w']))<=3
while i<len(W):
    g=[W[i]];i+=1
    while i<len(W) and len(g)<3 and g[-1]['w'][-1] not in '.,?!:“' and W[i]['s']==g[0]['s'] and (kurz(g[-1]) or kurz(W[i])) and len(' '.join(x['w'] for x in g+[W[i]]))<=13: g.append(W[i]);i+=1
    U.append([' '.join(x['w'] for x in g),g[0]['t'],g[-1]['e']])
aus=[]
for k,(s,a,e) in enumerate(U):
    n=U[k+1][1] if k+1<len(U) else D
    e2=min(n,e+.3)
    if s.startswith('Dreihundertvier'): m=a+(e-a)*.45; aus+=[{'s':'Dreihundert-','t':a,'e':round(m,3)},{'s':s[11:],'t':round(m,3),'e':round(e2,3)}]
    else: aus.append({'s':s,'t':a,'e':round(e2,3)})
J=lambda n,x:json.dump(x,open(A+'src/'+n,'w'),ensure_ascii=False,indent=0)
J('zahnarzt.zeit.json',{'dauer':D,'stimme':'geschaetzt','woerter':W,'saetze':S}); J('zahnarzt.untertitel.json',aus); J('zahnarzt.de.untertitel.json',aus); J('zahnarzt.de.json',{'dauer':D,'anker':[[0,0],[D,D]]}); J('zahnarzt.ton.json',[])
# Text nach Bildern gebuendelt, Sprechfassung (Regie-Woerter) daneben
json.dump({'stimme':'de-DE-ChristophNeural','hinweis':'Echte Stimme kommt spaeter (ElevenLabs, Enno). Zeiten vorlaeufig geschaetzt aus fakten3d/videos/105-zahnarzt-zwillinge/timing.json','held':{},
 'saetze':[{'text':s['text']} for s in S],'enno':d['stimme'],'hook':d['hook_text']},open(A+'src/zahnarzt.text.json','w'),ensure_ascii=False,indent=1)
for n in('zahnarzt','zahnarzt.de'): sf.write(A+f'ton/{n}.stimme.wav',np.zeros(int(D*48000)),48000,subtype='PCM_16')
print(len(W),D,[x['s'] for x in aus])
