import json,re
S=json.load(open('timeline.json'))['s'];W=[]
for s in S:
    q=[w for w in s['w'] if not re.fullmatch(r'\[.*?\]',w[0])];q=[[re.sub(r'\[.*?\]\s*','',a),b,c] for a,b,c in q];W.append([w for w in q if w[0]])
E=[]
for ws in W:
    c=[];i=0
    def L(x):return len(' '.join(w[0] for w in x))
    # in Teile an Satzzeichen, dann nach Laenge teilen
    T=[[]]
    for w in ws:
        T[-1].append(w)
        if re.search(r'[,.:!?…]["“]?$',w[0]):T.append([])
    T=[t for t in T if t];M=[]
    for t in T:
        if M and L(M[-1])+1+L(t)<=30 and not re.search(r'[.:!?]["“]?$',M[-1][-1][0]):M[-1]+=t
        else:M.append(t)
    for t in M:
        n=max(1,-(-L(t)//33))
        while n>1 and t:
            z=L(t)/n;k=min(range(1,len(t)),key=lambda k:abs(L(t[:k])-z)+(9 if t[k-1][0].lower() in('der','die','das','ein','eine','im','in','an','auf','und','für','deine','dein','deiner','jans','einer','den','dem','mit','so','nicht','altes','sein','neue','dir','sich','sechzehn','vierzehn','riesigen','junge','fast','von','ganze','sieben','genau','dem','ist','weißt','warum','jans','jan') else 0));E.append(t[:k]);t=t[k:];n-=1
        E.append(t)
E=[(' '.join(w[0] for w in t),t[0][1],t[-1][2]) for t in E]
R=[]
for i,(t,a,e) in enumerate(E):
    nx=E[i+1][1] if i+1<len(E) else 1e9;R.append((t,max(0,a-.04),nx-.04 if nx-e<.45 else e+.25))
HOEHER=[(31.15,34.65),(60.76,64.25),(82.45,85.5),(99.42,104.3),(107.5,109.6),(133.9,137.45),(161.05,164.1),(194.4,197.85),(224.0,227.87)]
z=lambda t:f'{int(t//3600)}:{int(t%3600//60):02d}:{t%60:05.2f}'
K=lambda x,y,st:f'''[Script Info]
ScriptType: v4.00+
PlayResX: {x}
PlayResY: {y}
ScaledBorderAndShadow: yes
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
{st}

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
'''
Q=K(1920,1080,'Style: U,PsycheUT,78,&H00FFFFFF,&H00FFFFFF,&H00100C0A,&H64000000,0,0,0,0,100,100,0,0,1,5,2,2,60,60,85,1')
Hh=K(1080,1920,'Style: U,PsycheUT,88,&H00FFFFFF,&H00FFFFFF,&H00100C0A,&H64000000,0,0,0,0,100,100,0,0,1,7,2,8,90,90,1285,1')
D=lambda a,e,t,m=0:f'Dialogue: 0,{z(a)},{z(e)},U,,0,0,{m},,{{\\fad(60,0)}}{t}\n'
CUT=161.05;TAG=161.2;H0=.12;O2=4832/30-186/30
if __name__=='__main__':
    open('ut16.ass','w').write(Q+''.join(D(a,e,t,265 if any(x<=a+.1<y or x<=(a+e)/2<y for x,y in HOEHER) else 0) for t,a,e in R))
    tg=[('Aber was macht Jan',.14,1.44),('nachts um halb eins',1.44,2.48),('vor deiner Tür?',2.48,3.8),('Das siehst du in Teil 2.',3.92,5.9)]
    hk=[('Bald sitzt Jan nachts',.24,1.44),('in deiner Küche und weint.',1.44,3.42),('Und nur deine Keksdose',3.44,4.96),('kann ihm noch helfen.',4.96,6.02)]
    A=[(t,a,min(e,CUT)) for t,a,e in R if a<CUT-.05];open('ut1.ass','w').write(Hh+''.join(D(a,e,t) for t,a,e in A+[(t,a+TAG,e+TAG) for t,a,e in tg]))
    open('ut2.ass','w').write(Hh+''.join(D(a,e,t) for t,a,e in [(t,a+H0,e+H0) for t,a,e in hk]+[(t,max(a,CUT)-O2,e-O2) for t,a,e in R if a>=CUT-.05]))
    f=lambda x:'%02d:%02d:%02d,%03d'%(x//3600,x%3600//60,x%60,round(x%1*1000)%1000)
    open('untertitel_de.srt','w').write(''.join(f'{i+1}\n{f(a)} --> {f(e)}\n{t}\n\n' for i,(t,a,e) in enumerate(R)))
    print(len(R),max(len(t) for t,*_ in R),min(e-a for _,a,e in R));print('\n'.join(f'{a:.2f} {e:.2f} {t}' for t,a,e in R))
