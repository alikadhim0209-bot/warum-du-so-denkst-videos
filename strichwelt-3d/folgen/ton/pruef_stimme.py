# Gegenprobe: hoert Whisper genau den Text? Und passen die Wortzeiten?
import sys,json,re,soundfile as sf,numpy as np,difflib
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
k=sys.argv[1];x,sr=sf.read(k+'.stimme.wav');m=WhisperModel('base',device='cpu',compute_type='int8',cpu_threads=1)
W=[(w.start,w.word) for s in m.transcribe(resample_poly(x,1,3).astype(np.float32),language='en',word_timestamps=True)[0] for w in s.words]
Z=json.load(open(f'../src/{k}.zeit.json'));n=lambda s:re.sub(r"[^a-z0-9]",'',s.lower());a=[n(w['w']) for w in Z['woerter']];b=[n(w[1]) for w in W]
S=difflib.SequenceMatcher(None,a,b,autojunk=False);d=[]
for t,i,i2,j,j2 in S.get_opcodes():
    if t=='equal': d+=[W[j+q][0]-Z['woerter'][i+q]['t'] for q in range(i2-i)]
    else: print('  ',' '.join(a[i:i2]),'->',' '.join(b[j:j2]),'@',Z['woerter'][min(i,len(a)-1)]['t'])
print(k,'gleich',round(S.ratio(),3),'Zeitversatz median',round(float(np.median(d)),3),'90%',np.percentile(np.abs(d),90).round(3))
