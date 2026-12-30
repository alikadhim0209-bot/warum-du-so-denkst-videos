#!/usr/bin/env python3
"""Baut aus script.txt + regie.txt die ElevenLabs-Texte je Aufruf.
  python3 engine/regie_prompts.py <ep> ids       Zeilen mit Nummern zeigen
  python3 engine/regie_prompts.py <ep> prompts   -> build/<ep>/prompts.json, dazu <ep>/stimmregie.json
regie.txt: je Zeile '<kapitel>.<nr> anweisung' (Erzaehler nur, wenn die Stimmung wechselt).
--ohne-pause: kein [pause] zwischen den Zeilen (Pausen entstehen im Schnitt)."""
import sys,re,json,os
EP,M=sys.argv[1:3]; TR='\n' if {'--ohne-pause', 'ohne-pausen'} & set(sys.argv) else ' [pause]\n'; Z=[]; ch,n=None,0
for l in open(f'{EP}/script.txt',encoding='utf8'):
    l=l.strip()
    if l.startswith('## '): ch,n=l.split()[-1],0
    elif l and l[0]!='#':
        m=re.match(r'([A-Z]+): (.*?)(?:\s*\[p([\d.]+)\])?$',l); n+=1; Z.append((f'{ch}.{n}',m[1],m[2]))
if M=='ids':
    for i,s,t in Z: print(i,s,t[:70])
    sys.exit()
R={}
for l in open(f'{EP}/regie.txt',encoding='utf8'):
    if l.strip(): a,b=l.strip().split(' ',1); R[a]=b
falsch=set(R)-{z[0] for z in Z}
if falsch: sys.exit(f'unbekannt: {falsch}')
fehlt=[i for i,s,t in Z if s!='N' and i not in R]
if fehlt: print('Figur ohne Regie:',fehlt)
G={}
for i,s,t in Z: G.setdefault('N_'+i.split('.')[0] if s=='N' else s,[]).append((f'[{R[i]}] ' if i in R else '')+t)
os.makedirs(f'build/{EP}',exist_ok=True)
json.dump({k:TR.join(v) for k,v in G.items()},open(f'build/{EP}/prompts.json','w'),ensure_ascii=False,indent=1)
json.dump([dict(id=i,sp=s,text=t,tag=f'[{R[i]}]' if i in R else '') for i,s,t in Z],open(f'{EP}/stimmregie.json','w'),ensure_ascii=False,indent=0)
print({k:len(TR.join(v)) for k,v in G.items()}, sum(len(TR.join(v)) for v in G.values()))
