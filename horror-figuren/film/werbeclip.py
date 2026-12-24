# Werbe-Clip aus einem langen Film: python3 werbeclip.py <name>
# Im Arbeitsordner starten; m.ttf ist Montserrat 800 als TTF, die Pfade in C und zum Schlag-Klang (privates Repo) anpassen.
# Schnittzeiten auf Szenenwechsel legen (ffmpeg select='gt(scene,0.12)'), nie mitten in einen Satz.
import subprocess,sys,os
from PIL import Image,ImageDraw,ImageFont
C={'station4':('../fertig/neu/station4.mp4',[(0,5.125),(118.583,144.208),(165.5,175.625)],'Wem würdest\ndu glauben?','Lügt er?','STATION VIER'),
 'klassentreffen':('../fertig/neu/klassentreffen-ohne-regen.mp4',[(102.667,137.708)],'Auf dem Foto fehlt\nein Gesicht.','Wer ist es?','KLASSENTREFFEN'),
 'leuchtturm':('../fertig/lb2/leuchtturm.mp4',[(130.625,159.458)],'Das Buch weiß, was\nheute Nacht passiert.','Wem öffnet sie?','DAS LOGBUCH')}
n=sys.argv[1]; V,S,hook,frage,titel=C[n]; F=lambda s:ImageFont.truetype('m.ttf',s)
def bild(name,zeilen):   # (text,groesse,farbe,y)
    im=Image.new('RGBA',(1080,1920)); d=ImageDraw.Draw(im)
    for t,g,f,y in zeilen:
        w=max(d.textlength(q,font=F(g)) for q in t.split('\n')); assert w<960,(t,w)
        d.multiline_text((540,y),t,font=F(g),fill=f,anchor='ma',align='center',stroke_width=max(4,g//11),stroke_fill='#000',spacing=10)
    im.save(name)
bild(n+'-h.png',[(hook,74,'#fff',330)])
bild(n+'-e.png',[(frage,96,'#e0303c',640),('Der ganze Film ist\nauf meinem Kanal',68,'#fff',830),(titel,60,'#ffd84a',1060)])
D=sum(round((b-a)*24)/24 for a,b in S); E=3.0; f='';k=''
for i,(a,b) in enumerate(S):
    l=round((b-a)*24)/24
    f+=f"[{i}:v]trim=duration={l},fps=24,setpts=PTS-STARTPTS,setsar=1[v{i}];[{i}:a]atrim=duration={l},asetpts=PTS-STARTPTS,afade=t=in:d=0.03,afade=t=out:st={l-.06}:d=0.06[a{i}];"; k+=f'[v{i}][a{i}]'
m=len(S); f+=f"{k}concat=n={m}:v=1:a=1[v][a];[v]tpad=stop_mode=clone:stop_duration={E},eq=brightness=-0.32:saturation=0.5:enable='gte(t,{D})'[p];[p][{m}:v]overlay=enable='lt(t,3.2)'[q];[q][{m+1}:v]overlay=enable='gte(t,{D+.15})',format=yuv420p[vo];[a]apad=pad_dur={E}[ap];[{m+2}:a]aresample=48000,volume=0.6,atrim=duration={E},afade=t=out:st={E-1}:d=1,adelay={int(D*1000)}:all=1[s];[ap][s]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.7:level=false[ao]"
c=['ffmpeg','-v','error','-y']
for a,b in S: c+=['-ss',str(a+.004 if a else 0),'-t',str(b-a+.1),'-i',V]
c+=['-i',n+'-h.png','-i',n+'-e.png','-i',os.environ.get('KLAENGE','klaenge')+'/schlag_tief.ogg','-filter_complex',f,'-map','[vo]','-map','[ao]','-t',str(D+E),'-c:v','libx264','-preset','medium','-crf','18','-c:a','aac','-b:a','192k','-movflags','+faststart',n+'-clip.mp4']
subprocess.run(c,check=True); print(n,D+E)
