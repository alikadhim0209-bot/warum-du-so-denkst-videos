import re
s=open('vergleich.py').read();s=s[:s.index("O=lad(")];exec(s)
from scipy.signal import resample_poly
from fractions import Fraction
from multiprocessing import Pool
O=lad('o44.wav',0,10.1);m,sd=klang(O);fo=np.median(f0(O))
def t(a):
    f,p=a;x=lad(f);q=Fraction(p).limit_denominator(40);y=resample_poly(x,q.denominator,q.numerator);g=f0(y);k,_=klang(y)
    return (float(np.sqrt((((k-m)/sd)**2).mean()).round(3)),f[4:-4],p,float(np.median(g).round()),np.percentile(g,[10,90]).round().tolist(),round(len(y)/SR,2))
if __name__=='__main__':
    J=[(f,p) for f in glob.glob('tts/*.mp3')+glob.glob('tts/k_*.wav') for p in (1.0,1.08,1.16,1.25)]
    with Pool(3) as P: R=P.map(t,J)
    for r in sorted(R,key=lambda r:r[0]+.8*abs(np.log2(r[3]/fo)))[:16]: print(*r)
