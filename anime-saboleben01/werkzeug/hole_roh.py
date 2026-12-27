#!/usr/bin/env python3
"""Legt ElevenLabs-Aufnahmen in ton/roh ab (gespeicherte Antworten von creative_get_flow_run_status) und schreibt daten/zeiten_geschaetzt.json."""
import json,os,re,sys,urllib.request,pathlib
from concurrent.futures import ThreadPoolExecutor
import aufnahmen as A
W=pathlib.Path(__file__).resolve().parents[1]; ROH=W/'ton/roh'
auf={a['sende']:a for a in A.auf}; teil={1:[],2:[],3:[]}; laden=[]
for f in sys.argv[1:]:
    d=json.load(open(f,encoding='utf8')); link={g['generation_id']:g['fallback_download_url'] for g in d['generation_links']}
    for m in d['media']:
        a=auf[m['prompt']]; g=m['generation_id']; v=m['voice']
        json.dump({'id':a['id'],'generation_id':g,'voice_id':v['voice_id'],'voice_name':v['name'].strip(),'duration_secs':m['duration_secs'],
          'words':[{'text':x['text'],'start':x['start'],'end':x['end']} for x in m['words']]},open(ROH/(a['id']+'.json'),'w',encoding='utf8'),ensure_ascii=False)
        teil[a['teil']].append({'id':a['id'],'sprecher':a['sprecher'],'voice_id':v['voice_id'],'voice_name':v['name'].strip(),'modell':m['model_id'],'flow_id':d.get('flow_id'),'skript_text':a['text'],'sende_text':m['prompt']})
        laden.append((link[g],ROH/(a['id']+'.mp3')))
def hol(x):
    b=urllib.request.urlopen(x[0],timeout=60).read(); open(x[1],'wb').write(b); return len(b)
print(sum(ThreadPoolExecutor(6).map(hol,laden)),'Bytes',len(laden))
for t,l in teil.items(): l.sort(key=lambda x:x['id']); json.dump({'aufnahmen':l},open(ROH/f'sitzungen_teil{t}.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
SP={'Koala':'koala','Ruffy Kind':'ruffy','Sabo Kind':'sabokind','Vater':'vater','Sabo':'sabo','Ruffy 19':'ruffy'}
t=0;S=[]
for n in sorted(A.T):
    ws=[];st=t
    for w in A.T[n].split():
        k=re.sub(r'[^A-Za-z0-9äöüÄÖÜß]','',w); d=.13+.034*len(k); ws.append({'w':w,'s':round(t,3),'e':round(t+d-.02,3)}); t+=d
    e={'nr':n,'abschnitt':A.AB[n],'text':A.T[n],'start':round(st,3),'ende':round(t,3),'woerter':ws}
    if A.R[n]: e['sprecher']=SP[A.SP[n]]
    S.append(e); t+=1.0 if n in(42,80) else .35
z=W.parent/'anime_tusche_plus/code/film/saboleben01/daten'; z.mkdir(parents=True,exist_ok=True)
json.dump({'dauer':round(t,3),'geschaetzt':True,'saetze':S},open(z/'zeiten_geschaetzt.json','w',encoding='utf8'),ensure_ascii=False)
