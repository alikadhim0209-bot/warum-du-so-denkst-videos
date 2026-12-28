# Langen Film in Teile schneiden: python3 film/teile.py plan.json
# plan.json: {"film":"x.mp4","aus":"ordner/name","schrift":"m.ttf","tempo":1.0,
#   "marke":{"x":540,"y":150},"nur":[1],"folgt":false,         # alles freiwillig; folgt false = keine Tafel "TEIL n+1 FOLGT"
#   "teile":[[[0,170.5]],[[170.5,300],[303,350]], ...]}        # je Teil die Bereiche des Films, die bleiben (Sekunden)
# fps: Bildrate des Films (sonst 24)
# tempo: hoechstens 1.07. Kein Bild faellt weg, die Bildrate steigt nur mit. Tonhoehe bleibt gleich.
# Ergebnis: name-teil1.mp4 ... mit "TEIL n" im Bild und "TEIL n+1 FOLGT" ueber den letzten 1,5 s der laufenden Szene, nie auf Schwarz. Grenze je Teil: 178 s.
import json,subprocess,sys
from PIL import Image,ImageDraw,ImageFont
P=json.load(open(sys.argv[1])); V=P['film']; T=P.get('tempo',1.0); B=P.get('fps',24); assert 1<=T<=1.07
F=lambda s:ImageFont.truetype(P['schrift'],s); M=P.get('marke',{}); n=len(P['teile']); E=1.5
def marke(i,name):
    im=Image.new('RGBA',(1080,1920)); d=ImageDraw.Draw(im); t=f'TEIL {i}'; f=F(54); w=d.textlength(t,font=f); x,y=M.get('x',540),M.get('y',150)
    d.rounded_rectangle((x-w/2-30,y-42,x+w/2+30,y+42),20,fill=(200,22,34,235)); d.text((x,y+1),t,font=f,fill='#fff',anchor='mm'); im.save(name)
def ende(i,name):
    im=Image.new('RGBA',(1080,1920)); d=ImageDraw.Draw(im)
    d.text((540,620),f'TEIL {i+1}',font=F(190),fill='#ffd21f',anchor='mm',stroke_width=14,stroke_fill='#000')
    d.text((540,790),'FOLGT',font=F(120),fill='#fff',anchor='mm',stroke_width=10,stroke_fill='#000'); im.save(name)
for i,S in enumerate(P['teile'],1):
    if P.get('nur') and i not in P['nur']: continue
    S=[(round(a*B)/B,round(b*B)/B) for a,b in S]; D=sum(b-a for a,b in S)/T; e=E if i<n and P.get('folgt',True) else 0   # Einblendung ueber der laufenden Szene, der Teil wird dadurch nicht laenger
    assert D<=178,(i,D)
    a=P['aus']; marke(i,f'{a}-m{i}.png'); ende(i,f'{a}-e{i}.png'); f=''; k=''; c=['ffmpeg','-v','error','-y']
    for j,(x,y) in enumerate(S):
        c+=['-ss',f'{max(0,x-.004):.4f}','-t',f'{y-x+.1:.4f}','-i',V]; l=y-x
        f+=f"[{j}:v]trim=duration={l:.4f},setpts=PTS-STARTPTS,setsar=1[v{j}];[{j}:a]aresample=48000,atrim=duration={l:.4f},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={l-.03:.4f}:d=0.03[a{j}];"; k+=f'[v{j}][a{j}]'
    m=len(S); c+=['-i',f'{a}-m{i}.png','-i',f'{a}-e{i}.png']
    f+=f"{k}concat=n={m}:v=1:a=1[v][a];[v]setpts=N/({B*T:.6f}*TB),fps={B*T:.6f}"+f"[p];[p][{m}:v]overlay=enable='lt(t,{D-e:.3f})'[q];"
    f+=f"[q][{m+1}:v]overlay=enable='gte(t,{D-e:.3f})*{1 if e else 0}',format=yuv420p[o];[a]atempo={T},"+(f"afade=t=out:st={D-.12:.3f}:d=0.12" if e else 'anull')+"[ao]"
    c+=['-filter_complex',f,'-map','[o]','-map','[ao]','-t',f'{D:.3f}','-c:v','libx264','-preset','faster','-crf','19','-maxrate','4000k','-bufsize','8000k','-c:a','aac','-b:a',P.get('ton','160k'),'-ar','48000','-movflags','+faststart',f'{a}-teil{i}.mp4']
    subprocess.run(c,check=True); print(i,round(D,2),flush=True)
