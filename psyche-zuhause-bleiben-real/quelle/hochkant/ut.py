import re,json
Z=json.load(open('zeiten.json'));p=lambda s:sum(float(x)*m for x,m in zip(s.split(':'),(3600,60,1)))
E=[]
for l in open('../real/ut/ut.ass'):
    if l.startswith('Dialogue'):
        q=l.rstrip('\n').split(',',9);E.append((p(q[1]),p(q[2]),q[9].split('}',1)[1]))
w=lambda o,L:[(a+o,e+o,t) for a,e,t in L]
A=[x for x in E if x[0]<156.6];A[-1]=(A[-1][0],min(A[-1][1],156.6),A[-1][2])
A+=w(Z['TAG'],[(.08,1.70,'Das nächste Zeichen halten'),(1.70,3.55,'fast alle für Arroganz.'),(3.66,5.48,'Was wirklich dahintersteckt,'),(5.48,6.98,'siehst du in Teil 2.')])
B=w(Z['HOOK'],[(.2,1.24,'Halten dich manche'),(1.24,2.55,'für arrogant?'),(2.8,3.64,'Dann steckt vielleicht'),(3.64,5.9,'etwas ganz anderes dahinter.')])+[(max(a,156.6)-Z['O2'],e-Z['O2'],t) for a,e,t in E if a>=156.6]
z=lambda t:f'{int(t//3600)}:{int(t%3600//60):02d}:{t%60:05.2f}'
K='''[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
ScaledBorderAndShadow: yes
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: U,PsycheUT,88,&H00FFFFFF,&H00FFFFFF,&H00100C0A,&H64000000,0,0,0,0,100,100,0,0,1,7,2,8,90,90,1285,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
'''
for n,L in((1,A),(2,B)):
    open(f'ut{n}.ass','w').write(K+''.join(f'Dialogue: 0,{z(max(0,a))},{z(e)},U,,0,0,0,,{{\\fad(60,0)}}{t}\n' for a,e,t in L));print(n,len(L),max(len(t) for *_,t in L),L[:3],L[-3:])
