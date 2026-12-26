# Langen Film in Teile schneiden: python3 film/teile.py plan.json
# plan.json: {"film":"x.mp4","aus":"ordner/name","schrift":"m.ttf","tempo":1.0,
#   "marke":{"x":540,"y":150},"nur":[1],                      # beides freiwillig
#   "marke_weg":{"1":[[109.0,111.2]]},                         # freiwillig: je Teil Zeiten (Sekunden im Teil), in denen die Marke verschwindet
#   "folgt_tief":1,                                         # "TEIL n FOLGT" auf die Jacke statt aufs Gesicht
#   "nachklang":[2],                                        # in diesen Teilen klingt der Filmton unter der Tafel aus (nur wenn dort keiner spricht)
#   "teile":[[[0,170.5]],[[170.5,300],[303,350]], ...]}        # je Teil die Bereiche des Films, die bleiben (Sekunden)
#   "fps":30,                                               # Bildrate des Films, ohne Angabe 24
#   "laeuft":1,                                             # NEUER STANDARD: "TEIL n FOLGT" liegt auf den letzten 1,6 s des laufenden Films, kein Standbild am Ende (dort spricht keiner)
# tempo: hoechstens 1.07. Kein Bild faellt weg, die Bildrate steigt nur mit. Tonhoehe bleibt gleich.
# Ergebnis: name-teil1.mp4 ... mit "TEIL n" im Bild und "TEIL n+1 FOLGT" am Ende. Grenze je Teil: 178 s.
import json,subprocess,sys
from PIL import Image,ImageDraw,ImageFont
P=json.load(open(sys.argv[1])); V=P['film']; T=P.get('tempo',1.0); assert 1<=T<=1.07
F=lambda s:ImageFont.truetype(P['schrift'],s); M=P.get('marke',{}); n=len(P['teile']); E=1.6; R=P.get('fps',24); X=P.get('laeuft')
def marke(i,name):
    im=Image.new('RGBA',(1080,1920)); d=ImageDraw.Draw(im); t=f'TEIL {i}'; f=F(54); w=d.textlength(t,font=f); x,y=M.get('x',540),M.get('y',150)
    d.rounded_rectangle((x-w/2-30,y-42,x+w/2+30,y+42),20,fill=(200,22,34,235)); d.text((x,y+1),t,font=f,fill='#fff',anchor='mm'); im.save(name)
def ende(i,name):
    im=Image.new('RGBA',(1080,1920),(0,0,0,150)); d=ImageDraw.Draw(im)
    d.text((540,1330 if P.get('folgt_tief') else 860),f'TEIL {i+1}',font=F(190),fill='#ffd21f',anchor='mm',stroke_width=14,stroke_fill='#000')
    d.text((540,1500 if P.get('folgt_tief') else 1030),'FOLGT',font=F(120),fill='#fff',anchor='mm',stroke_width=10,stroke_fill='#000'); im.save(name)
for i,S in enumerate(P['teile'],1):
    if P.get('nur') and i not in P['nur']: continue
    S=[(round(a*R)/R,round(b*R)/R) for a,b in S]; D=sum(b-a for a,b in S)/T; L=E if i<n else 0; e=0 if X else L; N=e*T if i in P.get('nachklang',[]) else 0
    assert D+e<=178,(i,D+e)
    W=''.join(f'*not(between(t,{x},{y}))' for x,y in P.get('marke_weg',{}).get(str(i),[]))
    a=P['aus']; marke(i,f'{a}-m{i}.png'); ende(i,f'{a}-e{i}.png'); f=''; k=''; c=['ffmpeg','-v','error','-y']
    for j,(x,y) in enumerate(S):
        c+=['-ss',f'{max(0,x-.004):.4f}','-t',f'{y-x+.1+(N if j==len(S)-1 else 0):.4f}','-i',V]; l=y-x; g=l+(N if j==len(S)-1 else 0)
        f+=f"[{j}:v]trim=duration={l:.4f},setpts=PTS-STARTPTS,setsar=1[v{j}];[{j}:a]aresample=48000,atrim=duration={g:.4f},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={g-.03:.4f}:d=0.03[a{j}];"; k+=f'[v{j}][a{j}]'
    m=len(S); c+=['-i',f'{a}-m{i}.png','-i',f'{a}-e{i}.png']
    f+=f"{k}concat=n={m}:v=1:a=1[v][a];[v]setpts=N/({R*T:.6f}*TB),fps={R*T:.6f}"+(f",tpad=stop_mode=clone:stop_duration={e}" if e else '')+f"[p];[p][{m}:v]overlay=enable='lt(t,{D:.3f}){W}'[q];"
    f+=f"[q][{m+1}:v]overlay=enable='gte(t,{D+e-L:.3f})*{1 if L else 0}',format=yuv420p[o];[a]atempo={T},"+(f"afade=t=out:st={D+.1:.3f}:d={e-.1:.3f}" if N else f"afade=t=out:st={D-.25:.3f}:d=0.25,apad=pad_dur={e}" if e else 'anull')+"[ao]"
    c+=['-filter_complex',f,'-map','[o]','-map','[ao]','-t',f'{D+e:.3f}','-c:v','libx264','-preset','faster','-crf','19','-maxrate','4000k','-bufsize','8000k','-c:a','aac','-b:a','320k','-ar','48000','-movflags','+faststart',f'{a}-teil{i}.mp4']
    subprocess.run(c,check=True); print(i,round(D+e,2),flush=True)
