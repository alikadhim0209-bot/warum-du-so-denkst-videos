"""Stimmen + Wortzeiten aus der ElevenLabs-Statusdatei holen: python3 timing.py status.json  -> videos/<id>/stimme.mp3 + timing.json
Tempo wird leicht angezogen (atempo), Satzpausen bleiben natürlich."""
import json,sys,os,subprocess,concurrent.futures as cf
W=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');TEMPO=1.16;VOR=.12
S=json.load(open(f'{W}/skripte.json'));st=json.load(open(sys.argv[1]))
norm=lambda t:' '.join(t.split())
by={norm(v['skript']):k for k,v in S.items()}
def eins(m):
    i=by.get(norm(m['prompt']))
    if not i:return 'UNBEKANNT '+m['prompt'][:50]
    d=f'{W}/videos/{i}';os.makedirs(d,exist_ok=True);roh=f'/tmp/{i}.mp3'
    subprocess.run(['curl','-sS','-f','-m','60','-o',roh,m['url']],check=True)
    subprocess.run(['ffmpeg','-v','error','-y','-i',roh,'-af',f'atempo={TEMPO},adelay={int(VOR*1000)}:all=1,loudnorm=I=-15:TP=-1.5:LRA=7','-ar','48000','-ac','1','-b:a','160k',f'{d}/stimme.mp3'],check=True)
    w=[x for x in m['words'] if x.get('type')=='word'];sa=[];cur=[]
    for x in w:
        cur.append({'w':x['text'],'start':round(x['start']/TEMPO+VOR,3),'ende':round(x['end']/TEMPO+VOR,3)})
        if x['text'][-1] in '.?!:' and not (x['text'].rstrip('.').isdigit()):
            sa.append(cur);cur=[]
    if cur:sa.append(cur)
    out={'dauer':round(sa[-1][-1]['ende']+.55,3),'saetze':[{'nr':n,'text':' '.join(a['w'] for a in s),'start':s[0]['start'],'ende':s[-1]['ende'],'woerter':s} for n,s in enumerate(sa)]}
    json.dump(out,open(f'{d}/timing.json','w'),ensure_ascii=False,indent=1);return f"{i} {out['dauer']}s {len(sa)} Sätze {len(w)}/{len(m['prompt'].split())} Wörter"
with cf.ThreadPoolExecutor(5) as ex:
    for r in sorted(ex.map(eins,st['media'])):print(r)
