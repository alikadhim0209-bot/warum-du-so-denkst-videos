"""Vorläufige Wortzeiten aus dem Drehbuch schätzen, solange die Aufnahme fehlt: python3 vorlaeufig.py <id> …  -> videos/<id>/timing.json (Feld "vorlaeufig") und stumme stimme.mp3.
timing.py überschreibt beides mit der echten Aufnahme. Eine echte timing.json wird nie angefasst."""
import json,sys,os,subprocess
W=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');S=json.load(open(f'{W}/skripte.json'))
for i in sys.argv[1:]:
    d=f'{W}/videos/{i}';os.makedirs(d,exist_ok=True);z=f'{d}/timing.json'
    if os.path.exists(z) and not json.load(open(z)).get('vorlaeufig'):print(i,'hat schon echte Zeiten');continue
    t=.12;sa=[];cur=[];rest=0
    for b in S[i]['bilder']:
        for w in b['satz'].split():
            n=len(w.strip('„“.,!?:'));l=.13+.042*n;cur.append({'w':w,'start':round(t,3),'ende':round(t+l,3)});t+=l+.03;rest=0
            if w[-1] in '.?!:“' and w.rstrip('“')[-1] in '.?!:':t+=.22
            if w[-1] in '.?!:' and not w.rstrip('.').isdigit():sa.append(cur);cur=[]
        t+=b.get('stille',0);rest+=b.get('stille',0)
    if cur:sa.append(cur)
    out={'vorlaeufig':True,'dauer':round(sa[-1][-1]['ende']+max(.55,rest),3),'saetze':[{'nr':n,'text':' '.join(a['w'] for a in s),'start':s[0]['start'],'ende':s[-1]['ende'],'woerter':s} for n,s in enumerate(sa)]}
    json.dump(out,open(z,'w'),ensure_ascii=False,indent=1);subprocess.run(['ffmpeg','-v','error','-y','-f','lavfi','-i','anullsrc=r=48000:cl=mono','-t',str(out['dauer']),'-b:a','64k',f'{d}/stimme.mp3'],check=True);print(i,out['dauer'],'s',len(sa),'Sätze')
