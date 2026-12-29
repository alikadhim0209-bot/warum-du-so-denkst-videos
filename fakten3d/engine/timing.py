"""Stimmen + Wortzeiten aus der ElevenLabs-Statusdatei holen: python3 timing.py status.json  -> videos/<id>/stimme.mp3 + timing.json
Tempo wird leicht angezogen (atempo), Satzpausen bleiben natürlich."""
import json,sys,os,re,subprocess,concurrent.futures as cf
import numpy as np
from scipy.io import wavfile
W=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');TEMPO=1.16;VOR=.12
# Ab Video 21: Pausen über PAUSE s (roh) kürzen und Tempo so wählen, dass etwa ZIEL s herauskommen
PAUSE=.30;ZIEL=31.0;TMAX=1.30
S=json.load(open(f'{W}/skripte.json'));st=json.load(open(sys.argv[1]))
# Ab Video 41: Aufnahme mit Gefühl (Regieangaben in eckigen Klammern stehen nur im Sprechtext), Tempo und Pausen bleiben, wie sie gesprochen sind. Ab Video 53 (lange Geschichten) leicht schneller, Ziel 71 s, höchstens 1,10
norm=lambda t:' '.join(w for w in re.sub(r'\[[^\]]*\]',' ',t).split() if w!='…')  # ab Film 65 steht ein einzelnes … nur als Pause im Sprechtext
by={norm(v['skript']):k for k,v in S.items()}
def eins(m):
    i=by.get(norm(m['prompt']))
    if not i:return 'UNBEKANNT '+m['prompt'][:50]
    d=f'{W}/videos/{i}';os.makedirs(d,exist_ok=True);roh=f'/tmp/{i}.mp3'
    subprocess.run(['curl','-sS','-f','-m','60','-o',roh,m['url']],check=True)
    w=[];regie=False  # Regieangaben überspringen, auch mehrteilige wie [laughs softly]
    for x in m['words']:
        if x.get('type')!='word' or x['text']=='…':continue
        regie=regie or x['text'].startswith('[')
        if not regie:w.append(dict(x))
        if ']' in x['text']:regie=False
    TEMPO=globals()['TEMPO']
    if int(i[:2])>40:
        TEMPO=1.0 if int(i[:2])<53 else round(min(1.10,max(1.0,w[-1]['end']/71)),3);q=subprocess.run(['ffmpeg','-hide_banner','-i',roh,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr;LAUT=f"volume={-15-float(re.findall(r'I: +(-?[0-9.]+) LUFS',q)[-1]):.2f}dB,alimiter=limit=.84:level=false"
    else:LAUT='loudnorm=I=-15:TP=-1.5:LRA=7'
    lang=int(i[:2])>=61 and w[-1]['end']/1.10>74.5  # ab Film 61: nur wenn die Aufnahme trotz Tempo 1,10 zu lang ist, Pausen über 0,38 s kürzen
    if 20<int(i[:2])<=40 or lang:
        a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',roh,'-f','s16le','-ar','48000','-ac','1','-'],check=True,capture_output=True).stdout,np.int16).astype(np.float32);t=[];pos=0;weg=0;f=480
        for p,q in zip(w,w[1:]):
            p0,q0=p['end'],q['start'];zu=q0-p0-(.38 if lang else PAUSE)
            if zu>.05:
                m0=(p0+q0)/2;x,y=int((m0-zu/2)*48000),int((m0+zu/2)*48000);t.append((x,y,q0,zu))
        aus=[];z=0
        for x,y,_,_ in t:aus.append(a[z:x]);z=y
        aus.append(a[z:]);b=aus[0]
        r=np.linspace(0,1,f,dtype=np.float32)
        for k in aus[1:]:b=np.concatenate([b[:-f],b[-f:]*(1-r)+k[:f]*r,k[f:]])
        for x in w:
            d0=sum(zu+f/48000 for _,_,q0,zu in t if x['start']>=q0-1e-6);x['start']-=d0;x['end']-=d0
        roh=f'/tmp/{i}.wav';wavfile.write(roh,48000,np.clip(b,-32768,32767).astype(np.int16));TEMPO=round(min(1.13,max(1.10,w[-1]['end']/74)),3) if lang else round(min(TMAX,max(1.16,w[-1]['end']/ZIEL)),3)
    subprocess.run(['ffmpeg','-v','error','-y','-i',roh,'-af',f'atempo={TEMPO},adelay={int(VOR*1000)}:all=1,{LAUT}','-ar','48000','-ac','1','-b:a','160k',f'{d}/stimme.mp3'],check=True)
    sa=[];cur=[]
    for x in w:
        cur.append({'w':x['text'],'start':round(x['start']/TEMPO+VOR,3),'ende':round(x['end']/TEMPO+VOR,3)})
        if x['text'][-1] in '.?!:' and not (x['text'].rstrip('.').isdigit()):
            sa.append(cur);cur=[]
    if cur:sa.append(cur)
    out={'dauer':round(sa[-1][-1]['ende']+.55,3),'saetze':[{'nr':n,'text':' '.join(a['w'] for a in s),'start':s[0]['start'],'ende':s[-1]['ende'],'woerter':s} for n,s in enumerate(sa)]}
    json.dump(out,open(f'{d}/timing.json','w'),ensure_ascii=False,indent=1);return f"{i} {out['dauer']}s {len(sa)} Sätze {len(w)}/{len(m['prompt'].split())} Wörter"
with cf.ThreadPoolExecutor(5) as ex:
    for r in sorted(ex.map(eins,st['media'])):print(r)
