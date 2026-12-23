# python3 -I mk.py lars|jaeger [nur-Overlays]
import sys,subprocess,json,os
from PIL import Image,ImageDraw,ImageFont
B='/usr/share/fonts/opentype/inter/Inter-Bold.otf';SB='/usr/share/fonts/opentype/inter/Inter-SemiBold.otf';G=(245,197,24)
L='/home/user/lars/Lars-Mittank_Doku_3D-komplett.mp4';J='/home/user/rickenbach/Der-Jaeger_Doku.mp4'
D=dict(lars=dict(v=L,kopf='L A R S   M I T T A N K',min=18,s=[(0.00,119.19,'Er rennt los und ist weg'),(122.59,266.28,'Ein Schlag aufs Ohr'),(269.68,411.59,'Die Nacht voller Angst'),(414.99,560.57,'„Ich muss hier raus“'),(563.97,638.97,'Die Suche nach Lars'),(642.37,774.71,'Was hier nicht passt'),(778.11,929.99,'Fünf Theorien'),(933.39,1063.30,'Lebt Lars noch?')]),
 jaeger=dict(v=J,kopf='D E R   J Ä G E R',min=11,s=[(0,152.4,'Ein Taucher findet etwas im Rhein'),(155.85,249.6,'Der letzte Abend'),(253.05,412.9,'Vier Monate Schweigen'),(416.35,497.5,'Totschlag oder Mord?'),(500.95,634.88,'Das Urteil wird aufgehoben')]))
D.update(hk=dict(v='/home/user/doku/hk/Hinterkaifeck_Doku_schicken.mp4',n='Hinterkaifeck',kopf='H I N T E R K A I F E C K',min=24,s=[(0,84.52,'Spuren im Schnee'),(87.92,254.64,'Die Menschen vom Hof'),(276,405.2,'Schritte auf dem Dachboden'),(408.6,513.76,'Der letzte Tag'),(517.16,691.64,'Vier Tage Stille'),(695.04,860.4,'Der Fund im Stadel'),(863.8,1021.68,'Fünf Dinge, die nicht passen'),(1114.56,1290.48,'Die Verdächtigen'),(1299.32,1455.04,'Der verschlossene Umschlag')]),
 alca=dict(v='/home/user/doku/alca/Alcatraz_Doku.mp4',n='Alcatraz',kopf='A L C A T R A Z   1 9 6 2',min=20,s=[(0,93.28,'Der Kopf im Bett'),(96.68,242.8,'Vier Männer auf der Insel'),(246.2,345,'Die Insel ohne Ausweg'),(348.4,525.6,'Der Plan mit dem Löffel'),(539.68,679.2,'Die Nacht der Flucht'),(682.6,778.96,'Kein Floß, keine Leiche'),(782.36,882.32,'Was nicht zusammenpasst'),(885.72,1012.64,'Ertrunken oder entkommen?'),(1016.04,1169.44,'Post von einem Toten?')]),
 cooper=dict(v='/home/user/doku/cooper/DB-Cooper_Doku.mp4',n='DB-Cooper',kopf='D .   B .   C O O P E R',min=19,s=[(0,99,'Sprung in die Nacht'),(102.4,216.56,'Ein Ticket für 20 Dollar'),(219.96,348.84,'Der Koffer in der letzten Reihe'),(348.84,446.08,'200.000 Dollar in bar'),(449.48,582.36,'Der Sprung'),(585.76,727.84,'Das Geld am Fluss'),(731.24,830,'Fünf Ungereimtheiten'),(833.4,986.12,'Wer war D. B. Cooper?'),(989.52,1129.48,'Der Fallschirm')]))
_t='/home/user/shorts/teile3.json'
if os.path.exists(_t):
    for _k,_v in json.load(open(_t)).items():D[_k]=dict(_v,v=f'/home/user/doku/{_k}/{_k}_Doku.mp4')
k=sys.argv[1];os.makedirs(k,exist_ok=True);C=D[k];os.chdir(k)
f=lambda p,s:ImageFont.truetype(p,s)
def wrap(d,t,q,w):
    R=[];c=''
    for x in t.split():
        n=(c+' '+x).strip()
        if d.textlength(n,font=q)<=w:c=n
        else:R.append(c);c=x
    return R+[c]
n=len(C['s'])
def bild():
    im=Image.new('RGBA',(1080,1920),(0,0,0,0));return im,ImageDraw.Draw(im)
def T(d,y,t,q,c='white',s=2):d.text((540,y),t,font=q,fill=c,anchor='mm',stroke_width=s,stroke_fill='black')
# Alles Wichtige zwischen y=150 und y=1400: unten verdeckt die YouTube-Leiste den Text
for i,(a,e,t) in enumerate(C['s']):
    im,d=bild();T(d,172,C['kopf'],f(B,38),G,0);z=78;R=wrap(d,t,f(B,z),960)
    while len(R)>2 or max(d.textlength(l,font=f(B,z)) for l in R)>960:z-=4;R=wrap(d,t,f(B,z),960)
    y=300-(len(R)-1)*46
    for l in R:T(d,y,l,f(B,z),s=3);y+=92
    s=f'TEIL {i+1} / {n}';w=d.textlength(s,font=f(B,38));d.rounded_rectangle([540-w/2-24,408,540+w/2+24,468],10,fill=G);d.text((540,438),s,font=f(B,38),fill=(12,14,18),anchor='mm')
    d.rounded_rectangle([70,500,1010,680],18,fill=(10,12,16,235),outline=G,width=5);T(d,560,'GANZE DOKU AUF YOUTUBE',f(B,58),G,0);T(d,632,'auf meinem Kanal: Mordakte',f(SB,44),s=0)
    T(d,1392,'Weiter in Teil %d'%(i+2) if i+1<n else 'Letzter Teil',f(SB,44));im.save(f'ov{i+1}.png')
im,d=bild();d.rounded_rectangle([40,140,1040,690],22,fill=(10,12,16,255),outline=G,width=6);T(d,255,'JETZT DIE',f(B,60),s=0);T(d,350,'GANZE DOKU',f(B,104),G,0);T(d,465,f'{C["min"]} Minuten auf YouTube',f(B,58),s=0);T(d,560,'auf meinem Kanal:',f(SB,46),s=0);T(d,626,'MORDAKTE',f(B,56),G,0);im.save('end.png')
if len(sys.argv)>2 and sys.argv[2]=='nur':sys.exit()
W=[int(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 else range(n)
def eins(i):
    a,e,t=C['s'][i];o=f'{C.get("n") or ("Lars-Mittank" if k=="lars" else "Der-Jaeger")}_Teil{i+1}.mp4'
    if os.path.exists(o):return
    # Kapitelkarte (Sekunden aus Kapitelzeit) mitnehmen, 0,3 s Ein-/Ausblendung
    d=e-a;fo=d-.4
    flt=f"[0:v]split[a][b];[a]scale=480:-2,crop=152:270,gblur=sigma=5,eq=brightness=-0.32:contrast=0.7:saturation=0.7,scale=1080:1920:flags=fast_bilinear[bg];[b]scale=1080:-2:flags=lanczos[fg];[bg][fg]overlay=0:736[v1];[v1][1:v]overlay[v2];[v2][2:v]overlay=enable='gte(t,{d-4.5:.2f})',fade=t=in:d=0.3,fade=t=out:st={fo:.2f}:d=0.4,format=yuv420p[v]"
    subprocess.run(['nice','-n','12','ffmpeg','-nostdin','-v','error','-y','-ss',str(a),'-t',f'{d:.2f}','-i',C['v'],'-i',f'ov{i+1}.png','-i','end.png','-filter_complex',flt,'-map','[v]','-map','0:a','-af',f'afade=t=in:d=0.3,afade=t=out:st={fo:.2f}:d=0.4','-c:v','libx264','-preset','veryfast','-crf','21','-threads','2','-c:a','aac','-b:a','160k','-movflags','+faststart','x_'+o],check=True);os.rename('x_'+o,o);print(o,flush=True)
from concurrent.futures import ThreadPoolExecutor
list(ThreadPoolExecutor(int(os.environ.get('P','1'))).map(eins,W))
