"""wz.py NAME FOLGE: Wortzeiten fuer NAME.wav mit Spracherkennung, auf den bekannten Text gelegt -> NAME.woerter.json; meldet Abweichungen"""
import sys,json,re,difflib,numpy as np,soundfile as sf
sys.path.insert(0,'/tmp/claude-0/s/368286664060/scratchpad/de')
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
from texte import T
n,k=sys.argv[1:3]; x,_=sf.read(n+'.wav'); m=WhisperModel(sys.argv[3] if len(sys.argv)>3 else 'small',device='cpu',compute_type='int8',cpu_threads=2)
txt=' '.join(b for s in T[k] for _,b in s); soll=txt.split(); rein=lambda s:re.sub(r'[^a-z0-9äöüß]','',s.lower())
segs,_=m.transcribe(resample_poly(x,1,3).astype(np.float32),language='de',word_timestamps=True,condition_on_previous_text=False)
H=[(w.start,w.end,w.word.strip()) for s in segs for w in s.words]; a=[rein(w) for w in soll]; b=[rein(w[2]) for w in H]
aus=[None]*len(soll); S=difflib.SequenceMatcher(None,a,b,autojunk=False)
for t,i,i2,j,j2 in S.get_opcodes():
    if t=='equal':
        for q in range(i2-i): aus[i+q]=[H[j+q][0],H[j+q][1]]
    else:
        print('  anders:',' '.join(soll[i:i2]),'->',' '.join(w[2] for w in H[j:j2]),'@',round(H[min(j,len(H)-1)][0],2))
        if i2>i:
            u=H[j][0] if j2>j else H[j-1][1]; v=H[j2-1][1] if j2>j else (H[j][0] if j<len(H) else H[-1][1]); g=sum(len(w)+1 for w in soll[i:i2]); p=u
            for q in range(i,i2): d=(v-u)*(len(soll[q])+1)/g; aus[q]=[p,p+d]; p+=d
json.dump([{'text':w,'start':float(c[0]),'end':float(c[1])} for w,c in zip(soll,aus)],open(n+'.woerter.json','w'),ensure_ascii=False)
print(n,'gleich',round(S.ratio(),3),len(soll),'Woerter',round(len(x)/48000,1),'s')
