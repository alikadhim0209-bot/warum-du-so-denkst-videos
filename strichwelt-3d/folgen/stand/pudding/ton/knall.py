import soundfile as sf,numpy as np
from scipy.signal import resample_poly
p='arbeit/pudding/ton/pudding.de.mix.wav'; x,r=sf.read(p); t=np.arange(len(x))/r; g=np.zeros(len(x))
for a,b,d in ((46.26,47.0,5.5),(47.81,48.35,4)): g=np.maximum(g,d*np.clip((t-a)/.02,0,1)*np.clip(1-(t-b)/.35,0,1))
C=10**(-1.6/20); y=resample_poly(x*10**(g/20)[:,None],4,1,axis=0); k=.6*C; s=np.abs(y); y=np.where(s>k,np.sign(y)*(k+(C-k)*np.tanh((s-k)/(C-k))),y); z=resample_poly(y,1,4,axis=0)[:len(x)]
w=np.clip(g/.5,0,1)[:,None]; z=x*(1-w)+z*w; sf.write(p,z,r,subtype='PCM_24')
m=z.mean(1); n=r//5; e=20*np.log10(np.sqrt(np.mean(m[:len(m)//n*n].reshape(-1,n)**2,1))+1e-9); print(sorted([(round(float(e[i]),1),i/5) for i in range(len(e))])[-6:])
