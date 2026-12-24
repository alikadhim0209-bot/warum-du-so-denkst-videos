#!/usr/bin/env python3
"""Klingt eine Zeile flach?  python3 engine/betonung.py <folge>   (braucht build/<folge>/voice.wav + timeline.json)
Misst je Zeile den Tonhoehen-Umfang in Halbtoenen (HT). Erzaehler im Mittel etwa 16, unter 9 klingt meist flach;
ganz kurze Zeilen messen von Natur aus kleiner. Ersetzt kein Anhoeren."""
import subprocess, json, os, sys
import numpy as np
SR=16000
def laden(f):
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(r,np.float32)
def f0(x,lo=65,hi=450):
    n=640;h=160;w=np.hanning(n);out=[];rms=[]
    ac0=np.correlate(w,w,'full')[n-1:]
    for i in range(0,len(x)-n,h):
        s=x[i:i+n];r=float(np.sqrt((s**2).mean()));rms.append(r)
        s=(s-s.mean())*w;F=np.fft.rfft(s,2048);a=np.fft.irfft(abs(F)**2)[:n]
        if a[0]<=1e-9: out.append(0);continue
        a=a/a[0]/np.maximum(ac0/ac0[0],.05);l0,l1=SR//hi,min(SR//lo,n-1)
        seg=a[l0:l1];k=int(seg.argmax());m=seg[k]
        # Oktavfehler: kuerzeste Periode mit fast gleicher Staerke
        for j in range(1,len(seg)-1):
            if seg[j]>.88*m and seg[j]>=seg[j-1] and seg[j]>=seg[j+1]: k=j;break
        out.append(SR/(l0+k) if m>.5 else 0)
    return np.array(out),np.array(rms)
def mess(x):
    p,r=f0(x)
    if len(r)==0: return None
    laut=r>max(np.percentile(r,95)*.08,.003); v=(p>0)&laut
    if v.sum()<15: return None
    st=12*np.log2(p[v]/np.median(p[v])); st=st[abs(st)<12]
    db=20*np.log10(r[laut]+1e-6)
    return dict(st_sd=float(st.std()),spanne=float(np.percentile(st,95)-np.percentile(st,5)),hz=float(np.median(p[v])),db_sd=float(db.std()),laut=float(20*np.log10(np.sqrt((x**2).mean())+1e-9)))
if __name__ == '__main__':
    B = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'build', sys.argv[1])
    x = laden(B + '/voice.wav'); R = []
    for l in json.load(open(B + '/timeline.json'))['lines']:
        m = mess(x[int(l['t0'] * SR):int(l['t1'] * SR)]); n = len(l['words'])
        if m and n >= 4: R.append((m['spanne'], l['id'], l['sp'], n / (l['t1'] - l['t0']), l['text']))
    print('Erzaehler Mittel %.1f HT' % np.median([r[0] for r in R if r[2] == 'N']))
    for r in sorted(R):
        if r[0] < 9: print('%4.1f HT  %-15s %-10s %.1f W/s  %s' % r)
