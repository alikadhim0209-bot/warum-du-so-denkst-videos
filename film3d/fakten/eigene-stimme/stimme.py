"""python3 fakten/eigene-stimme/stimme.py (from film3d): run once after `ton`: own voice.wav, s6 warmer, s8 thinner like a small loudspeaker"""
import sys,json,numpy as np; sys.path[:0]=['fakten','lib','.']
import kern,edit; from scipy.signal import butter,sosfiltfilt
SR=kern.SR; D='fakten/eigene-stimme/'; y=edit.rd(D+'voice.wav').astype('f8'); T={s['id']:s for s in json.load(open(D+'timing.json'))['shots']}
lo=sosfiltfilt(butter(2,220,fs=SR,output='sos'),y); hp=sosfiltfilt(butter(2,[520,5200],'bp',fs=SR,output='sos'),y)
def huelle(a,b,r=.03): t=np.arange(len(y))/SR; return np.clip(np.minimum((t-a)/r+.5,(b-t)/r+.5),0,1)
rms=lambda q,h:np.sqrt((q[h>.9]**2).mean())
h=huelle(T['s6']['start'],T['s6']['end']); w=y+lo*.75; w*=rms(y,h)/rms(w,h)*1.02; y2=y*(1-h)+w*h
h=huelle(T['s8']['start'],T['s8']['end']); w=hp*rms(y,h)/rms(hp,h)*.95; y2=y2*(1-h)+w*h
edit.wr(D+'voice.wav',y2.astype('f4')); print(len(y)/SR, np.abs(y2).max(), np.abs(y).max())
