import json,re
D=json.load(open('timeline.json'));U=json.load(open('ueberl.json'))
ZAHL={'eins':'1','zwei':'2','drei':'3','vier':'4','fünf':'5','sechs':'6','sieben':'7','zwölf':'12','achtzehn':'18','fünfzehn':'15'}
FEST=['Deshalb klingt der Satz |„Ich bin gerade in der Gegend“ |für dich wie eine Drohung.','In Wahrheit hatten |genau sie die schönere Fahrt.','Du hast nur gerade |einen ganzen Abend zurückbekommen.','Ob jemand das Alleinsein wirklich genießt,','Der Forscher Robin Dunbar schätzt |den engsten Kreis eines Menschen |auf etwa fünf Personen.','Aber ein paar Stunden danach |bist du platt.']
FEST={x.replace('|',''):[y.strip() for y in x.split('|')] for x in FEST};benutzt=set()
nw=lambda t:[ZAHL.get(w,w) for w in re.findall(r'\w+',t.lower())]
def teile(t,n=40):
    w=t.split();z=max(1,-(-len(t)//n))
    if z==1:return [t]
    best=None
    def cut(i,k):
        if k==1:r=' '.join(w[i:]);return (((len(r)-len(t)/z)**2 if len(r)<=n+4 else 9e9),[r])
        b=(9e18,None)
        for j in range(i+1,len(w)-k+2):
            r=' '.join(w[i:j])
            if len(r)>n+4:break
            c,rest=cut(j,k-1);c+=(len(r)-len(t)/z)**2-(70 if r[-1] in ',:;' else 0)+(60 if w[j-1].lower() in('der','die','das','ein','eine','einen','nicht','und','zu','in','im','mit','an','von','ist') else 0)
            if c<b[0]:b=(c,[r]+rest)
        return b
    c,r=cut(0,z);return r if r else teile(t,n-4)
C=[]
for s in D['secs']:
    for p in s['phr']:
        T=FEST.get(p['t']) or teile(p['t']);benutzt|={p['t']}&set(FEST);k=0
        for x in T:n=len(x.split());q=p['w'][k:k+n];k+=n;C.append([q[0][1],q[-1][2],x])   # echte Wortzeiten
        assert k==len(p['w'])
for i,c in enumerate(C):
    nx=C[i+1][0] if i+1<len(C) else 1e9
    c[1]=min(nx,max(c[1]+.25,c[0]+.8)) if nx-c[1]>.45 else nx
# sehr kurze Stücke mit dem nächsten oder vorigen zusammenlegen
i=0
while i<len(C):
    a,e,x=C[i]
    if e-a<.75:
        if i+1<len(C) and C[i+1][0]-e<.3 and x[-1] not in '.!?“' and len(x)+len(C[i+1][2])<43:C[i:i+2]=[[a,C[i+1][1],x+' '+C[i+1][2]]];continue
        if i and a-C[i-1][1]<.3 and C[i-1][2][-1] not in '.!?“' and len(x)+len(C[i-1][2])<43:C[i-1:i+1]=[[C[i-1][0],e,C[i-1][2]+' '+x]];i-=1;continue
    i+=1
E=[];weg=[]
for a,e,x in C:
    akt=[u for u in U if a-.05<=u[0]<=e];unten=[u for u in akt if u[1]>790]
    ow=set(w for u in unten if not any('Quelle' in q for q in u[2]) for q in u[2] for w in nw(q));w=nw(x)
    lang=sum(1 for u in unten)*.1
    if w and ow and sum(q in ow for q in w)/len(w)>=.7 and lang>=.5*(e-a)-.1:weg.append(x);continue
    tops=[u[1] for u in unten if not (len(u[2])==1 and u[2][0].startswith('Quelle')) and u[1]<985]
    E.append((a,e,x,min(tops)-22 if tops else 985))
z=lambda t:f'{int(t//3600)}:{int(t%3600//60):02d}:{t%60:05.2f}'
o='''[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
ScaledBorderAndShadow: yes
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: U,PsycheUT,82,&H00FFFFFF,&H00FFFFFF,&H00100C0A,&H64000000,0,0,0,0,100,100,0,0,1,5,2,2,60,60,95,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
'''
for a,e,x,b in E:o+=f'Dialogue: 0,{z(a)},{z(e)},U,,0,0,{1080-int(b)},,{{\\fad(60,0)}}{x}\n'
open('ut/ut.ass','w').write(o)
print(len(E),'Untertitel, längster',max(len(x[2]) for x in E),'| kürzeste Dauer',round(min(x[1]-x[0] for x in E),2));print('weggelassen:',weg)
for x in E:
    if x[3]<985:print(round(x[0],1),x[3],x[2])

print('kurz:',[(round(a,2),round(e-a,2),x) for a,e,x,b in E if e-a<.75]);print([x[2] for x in E])

print('fest:',len(benutzt),set(FEST)-benutzt)
json.dump(C,open('ut/alle.json','w'))
