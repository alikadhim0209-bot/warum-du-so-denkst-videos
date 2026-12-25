"""Own synthesised music beds (no samples, no foreign rights). bed(mood, seconds, sr) -> stereo float array"""
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
N = dict(c=0, d=2, e=4, f=5, g=7, a=9, b=11)
def hz(m): return 440*2**((m-69)/12)
MOOD = dict(   # bpm, chords as midi triads (4 bars), pulse pattern, brightness
 spannung=(92, [(45,57,60,64),(41,57,60,65),(43,55,59,62),(40,56,59,64)], 'puls', .55), dunkel=(76, [(38,53,57,62),(38,53,58,62),(36,52,55,60),(37,52,57,61)], 'puls', .35),
 warm=(84, [(48,55,60,64),(45,55,60,64),(41,53,57,60),(43,55,59,62)], 'piano', .7), traurig=(68, [(45,57,60,64),(41,53,57,60),(48,55,60,64),(43,55,59,62)], 'piano', .5),
 verspielt=(112, [(48,60,64,67),(45,60,64,69),(50,57,62,65),(43,59,62,67)], 'pizz', .8), entschlossen=(100, [(45,57,60,64),(48,55,60,64),(43,55,59,62),(41,53,57,60)], 'treib', .7))
def bed(mood, secs, sr=48000, seed=1):
    bpm, ch, pat, br = MOOD[mood]; rng = np.random.default_rng(seed); n = int(secs*sr)+sr*3; L = np.zeros(n); R = np.zeros(n); beat = 60/bpm; bar = beat*4
    def add(sig, at, pan=0., g=1.):
        i = max(0, int(at*sr)); k = min(len(sig), n-i)        # the first note may be shifted before the start
        if k > 0: L[i:i+k] += sig[:k]*g*np.cos((pan+1)*np.pi/4); R[i:i+k] += sig[:k]*g*np.sin((pan+1)*np.pi/4)
    def pluck(f, d, b):       # felt piano like
        t = np.arange(int(d*sr))/sr; s = sum(np.sin(2*np.pi*f*h*np.sqrt(1+.0004*h*h)*t+h)*np.exp(-t*(1.6+.9*h)*(f/260)**.4)*b**(h-1)/h for h in range(1, 8)); a = np.minimum(t/.006, 1); k = rng.standard_normal(len(t))*np.exp(-t*140)*.05; return (s*a+k)*np.minimum(1, (d-t)/.08)
    def pizz(f, d): t = np.arange(int(d*sr))/sr; return sum(np.sin(2*np.pi*f*h*t)*np.exp(-t*(9+4*h))/h**1.3 for h in range(1, 7))*np.minimum(t/.003, 1)
    def pad(f, d, b):
        t = np.arange(int(d*sr))/sr; s = 0
        for q in (-.0032, 0, .0035): ph = 2*np.pi*f*(1+q)*t+rng.random()*6; s = s+sum(np.sin(ph*h)*b**h/h for h in range(1, 7))
        return s*np.minimum(t/(d*.3), 1)*np.minimum((d-t)/(d*.3), 1)
    def low(f, d): t = np.arange(int(d*sr))/sr; return np.tanh(1.6*np.sin(2*np.pi*f*t))*np.minimum(t/.01, 1)*np.exp(-t*3.2/d)
    def tick(): t = np.arange(int(.05*sr))/sr; return rng.standard_normal(len(t))*np.exp(-t*160)
    b = 0
    while b*bar < secs+1:
        c = ch[b % 4]; t0 = b*bar; up = min(1, .55+b*.09)
        for i, m in enumerate(c[1:]): add(pad(hz(m), bar*1.25, .5*br), max(0, t0-.1), (-.6, 0, .6)[i], .055)
        if pat == 'puls':
            for k in range(8): add(low(hz(c[0]), beat*.45), t0+k*beat/2, 0, (.24 if k % 4 == 0 else .13)*up)
            for k in range(16): add(tick(), t0+k*beat/4, .3*(-1)**k, .035*up*(1.6 if k % 4 == 2 else 1))
            if b % 2: add(pluck(hz(c[3]+12), 2.5, .4), t0+beat*2.5, .3, .07)
        elif pat == 'piano':
            for k, i in enumerate((1, 2, 3, 2, 1, 3, 2, 3)): add(pluck(hz(c[i]+(12 if k in (2, 5) else 0)), 2.6, .45*br+.15), t0+k*beat/2+rng.normal(0, .006), -.3+.08*k, (.13 if k % 4 == 0 else .085)*rng.uniform(.85, 1.1))
            add(low(hz(c[0]-0), bar*.9), t0, 0, .14)
        elif pat == 'pizz':
            for k, i in enumerate((0, 2, 1, 3, 0, 2, 3, 1)): add(pizz(hz(c[i]+(0 if i else 0)), .5), t0+k*beat/2, .4*(-1)**k, .20 if i else .28)
            if b % 2: [add(pizz(hz(c[3]+12+q), .4), t0+beat*(3+.25*j), .2, .12) for j, q in enumerate((0, 2, 4))]
        else:
            for k in range(8): add(low(hz(c[0]), beat*.4), t0+k*beat/2, 0, (.22 if k % 2 == 0 else .15)*up)
            for k in range(8): add(pluck(hz(c[1+k % 3]+12), .6, .5), t0+k*beat/2+beat/4, .4*(-1)**k, .06*up)
            for k in (1, 3): add(tick(), t0+k*beat, 0, .09*up)
        b += 1
    ir = rng.standard_normal((int(1.6*sr), 2))*np.exp(-np.arange(int(1.6*sr))/sr*3.6)[:, None]; ir /= np.sqrt((ir**2).sum(0)); X = np.stack([L, R], 1); wet = np.stack([fftconvolve(X[:, i], ir[:, i])[:n] for i in (0, 1)], 1); X = X*.8+wet*.35
    X = sosfilt(butter(2, 110, 'hp', fs=sr, output='sos'), X, axis=0); X = sosfilt(butter(2, 5200*br+1200, 'lp', fs=sr, output='sos'), X, axis=0); X = X[:int(secs*sr)]; X /= np.abs(X).max()+1e-9; return X*.7
