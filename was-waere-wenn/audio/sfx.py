#!/usr/bin/env python3
"""Alle Geraeusche der Folge, komplett selbst synthetisiert -> sfx/<name>.wav (48 kHz mono 16 bit, Spitze -3 dBFS).
python3 sfx.py [name ...]     Bauprinzip: Anschlag + Koerper + Rauschen, Filterfahrten, kleiner Raum."""
import os, sys, time
import numpy as np
from scipy import signal
import gm

SR = gm.SR; HERE = os.path.dirname(os.path.abspath(__file__)); ALL = {}
R = np.random.default_rng(3)


# ---------------------------------------------------------------- Bausteine
def T(d): return np.arange(int(d * SR)) / SR
def wn(d): return R.standard_normal(int(d * SR))
def kv(d, *p): t = T(d); return np.interp(t, [a for a, _ in p], [b for _, b in p])            # Kurve ueber Zeit
def kx(d, *p): t = T(d); return np.exp(np.interp(t, [a for a, _ in p], [np.log(b) for _, b in p]))  # dasselbe fuer Frequenzen
def ex(d, tau, att=.0008): t = T(d); return np.minimum(1, t / att) * np.exp(-t / tau)
def nz(x): return x / (np.abs(x).max() + 1e-12)
def rms(x): return x / (np.sqrt((x ** 2).mean()) + 1e-12)


def bp(x, lo=0, hi=0, o=2):
    if lo and hi: s = signal.butter(o, [lo, hi], 'band', fs=SR, output='sos')
    elif lo: s = signal.butter(o, lo, 'high', fs=SR, output='sos')
    else: s = signal.butter(o, hi, 'low', fs=SR, output='sos')
    return signal.sosfilt(s, x)


def lp_(x, f): return bp(x, 0, f)


def pink(d, slope=1.):
    n = int(d * SR); X = np.fft.rfft(R.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR); f[0] = f[1]; X /= np.maximum(f, 15) ** (slope / 2); return rms(np.fft.irfft(X, n))


def sweep(x, fc, bw=.5, w=512):
    """bewegliches Bandfilter: fc(t) in Hz (Array), bw in Oktaven (Sigma)"""
    n = len(x); f, t, Z = signal.stft(np.pad(x, (w, w)), SR, nperseg=w, noverlap=w * 3 // 4)
    c = np.interp(t * SR - w, np.arange(n), fc if np.ndim(fc) else np.full(n, fc)); b = np.interp(t * SR - w, np.arange(n), bw) if np.ndim(bw) else bw
    Z *= np.exp(-.5 * (np.log2(np.maximum(f, 20)[:, None] / c[None]) / b) ** 2); y = signal.istft(Z, SR, nperseg=w, noverlap=w * 3 // 4)[1]; return y[w:w + n]


def osc(f): return np.sin(2 * np.pi * np.cumsum(f) / SR)
def add(y, x, t=0., g=1.):
    i = int(t * SR); n = i + len(x)
    if n > len(y): y = np.concatenate([y, np.zeros(n - len(y))])
    y[i:n] += x * g; return y
def seq(*p):
    y = np.zeros(1)
    for x, t, g in p: y = add(y, x, t, g)
    return y


def modal(fs, taus, amps, d, jit=.002, att=.0004):
    t = T(d); y = np.zeros(len(t))
    for f, k, a in zip(fs, taus, amps):
        if f < SR * .45: y += a * np.sin(2 * np.pi * f * (1 + R.normal(0, jit)) * t + R.uniform(0, .5)) * np.exp(-t / k)
    return y * np.minimum(1, t / att)


def tone(f0, form, tilt=1., br=0., jit=.008, hmax=9000):
    """Stimme/Rohr additiv: f0(t); form = [(freq, breite, pegel)], jedes Element Zahl oder Array; br = Hauchanteil"""
    n = len(f0); j = np.cumsum(R.standard_normal(n // 400 + 2)); j = signal.detrend(j); j /= (j.std() + 1e-9)
    f = f0 * (1 + jit * np.interp(np.arange(n), np.arange(len(j)) * 400, j)); ph = 2 * np.pi * np.cumsum(f) / SR; y = np.zeros(n)
    def env(q): return sum(np.asarray(a) / (1 + ((q - np.asarray(c)) / np.asarray(b)) ** 2) for c, b, a in form)
    for k in range(1, int(hmax / f0.min()) + 1):
        q = k * f; y += np.where(q < hmax, 1, 0) * env(q) * k ** -tilt * np.sin(ph * k + .7 * k * k % 6.28)
    y = rms(y)
    if br: y += br * rms(sum(sweep(R.standard_normal(n), np.broadcast_to(c, n), .22) * np.mean(a) for c, b, a in form))
    return y


def thump(f1, f2, d, tau, drop=.03, harm=.35):
    t = T(d); f = f2 + (f1 - f2) * np.exp(-t / drop); s = osc(f) * ex(d, tau, .0015); return np.tanh(s * (1 + 2.5 * harm)) + harm * .4 * osc(2 * f) * ex(d, tau * .5)


def grains(d, rate, fl, fh, gmin=.002, gmax=.012, dens=None, a=1.):
    """viele winzige Rausch-/Klick-Koerner: Rascheln, Splittern, Knistern"""
    y = np.zeros(int(d * SR) + 4000); n = R.poisson(rate * d)
    for _ in range(n):
        t0 = R.uniform(0, d)
        if dens is not None and R.random() > np.interp(t0, *zip(*dens)): continue
        l = R.uniform(gmin, gmax); m = int(l * 5 * SR); m = min(m, 4000); f = np.exp(R.uniform(np.log(fl), np.log(fh))); x = np.arange(m) / SR
        g = np.exp(-x / l) * (np.sin(2 * np.pi * f * x) * .6 + R.standard_normal(m) * .5 * np.exp(-x / (l * .4))) * R.pareto(2.2) ** .7; i = int(t0 * SR); y[i:i + m] += g[:len(y) - i]
    y = y[:int(d * SR)] * a; y[-240:] *= np.linspace(1, 0, 240); return y


def dense(x, k=1.6):
    """Ausreisser zaehmen, damit Koerniges bei gleicher Spitze satter klingt"""
    return np.tanh(k * x / (np.sqrt((x ** 2).mean()) * 3 + 1e-9))


def room(x, wet=.12, rt=.35, bright=6000, seed=5):
    h = gm.ir(rt, bright, .004, seed)[:, 0]; w = signal.fftconvolve(x, h); w *= wet; w[:len(x)] += x; return w


def midi(notes, d, prog=0, bank=0, drums=False, cc=()):
    y = gm.render(notes, d, prog, bank, drums, cc).mean(1); return y


def cut(x, a, r):
    """Ein-/Ausblende in s"""
    x = x.copy(); n, m = max(1, int(a * SR)), max(1, int(r * SR)); x[:n] *= np.linspace(0, 1, n) ** 1.5; x[-m:] *= np.cos(np.linspace(0, np.pi / 2, m)) ** 1.5; return x


def sfx(f): ALL[f.__name__.rstrip('_')] = f; return f


VOK = {'a': (800, 1250, 2700), 'o': (480, 820, 2600), 'u': (330, 700, 2400), 'e': (520, 1900, 2600), 'i': (300, 2300, 3000), 'ae': (680, 1700, 2600), 'n': (280, 1100, 2300)}
def vok(a, s=1., lv=(1, .55, .25)): return [(f * s, 70 + f * .07, l) for f, l in zip(VOK[a], lv)]
def vok2(a, b, d, s=1., lv=(1, .55, .25), m=.5): return [(kv(d, (0, x * s), (d * m, x * s), (d, y * s)), 70 + x * .07, l) for x, y, l in zip(VOK[a], VOK[b], lv)]


# ---------------------------------------------------------------- Luft und Bewegung
@sfx
def whoosh():
    d = .52; e = kv(d, (0, .12), (.2, 1), (.3, .8), (d, 0)) ** 1.6; return room(sweep(pink(d), kx(d, (0, 350), (.22, 2300), (d, 500)), .75) * e + .5 * sweep(wn(d), kx(d, (0, 900), (.22, 6000), (d, 1500)), .4) * e ** 2, .1)
@sfx
def whoosh2():
    d = .85; e = kv(d, (0, .1), (.38, 1), (.5, .75), (d, 0)) ** 1.7; fl = 1 + .25 * np.sin(2 * np.pi * 21 * T(d))
    return room((1.2 * sweep(pink(d, 1.4), kx(d, (0, 140), (.4, 900), (d, 160)), .7) + .8 * sweep(pink(d), kx(d, (0, 500), (.4, 3200), (d, 600)), .5) * fl) * e, .16, .5)
@sfx
def swish():
    d = .26; e = kv(d, (0, .15), (.08, 1), (d, 0)) ** 1.7; return sweep(wn(d), kx(d, (0, 2200), (.1, 7000), (d, 3500)), .45) * e + .4 * sweep(pink(d), kx(d, (0, 700), (.1, 1800), (d, 900)), .6) * e
@sfx
def flap():
    y = np.zeros(1)
    for i in range(6):
        d = .095; g = [.7, 1, .9, .85, .6, .4][i]; y = add(y, sweep(pink(d, .8), kx(d, (0, 1500), (d, 380)), .8) * ex(d, .022, .004) + .5 * thump(170, 90, d, .02, .02, .2), i * .083 + R.uniform(0, .008), g); y = add(y, bp(wn(.03), 2500, 8000) * ex(.03, .006), i * .083 + .03, .18 * g)
    return room(y, .1)
@sfx
def wind():
    d = 3.; t = T(d); m = .55 + .3 * np.sin(2 * np.pi * .37 * t + 1) + .18 * np.sin(2 * np.pi * .93 * t); f = 420 * 2 ** (.9 * np.sin(2 * np.pi * .37 * t + .8) + .3 * np.sin(2 * np.pi * 1.1 * t))
    return cut((bp(pink(d, 1.3), 160) * .55 + 1.4 * sweep(wn(d), f, .16, 1024) + .7 * sweep(wn(d), f * 2.3, .1, 1024) + .3 * sweep(wn(d), 3500 + f, .5)) * m, .12, .5)
@sfx
def hiss():
    d = 1.3; e = kv(d, (0, 1), (.08, .8), (.9, .45), (d, 0)); return cut(bp(wn(d), 2800, 13000) * e + .5 * sweep(wn(d), kx(d, (0, 5200), (d, 2300)), .18) * e, .004, .15)


# ---------------------------------------------------------------- Aufprall
@sfx
def pop():
    d = .13; return osc(kx(d, (0, 320), (.035, 980), (d, 1250))) * ex(d, .022, .001) + .35 * bp(wn(d), 1200, 6000) * ex(d, .003) + .3 * thump(240, 130, d, .02)
@sfx
def plopp():
    d = .28; b = osc(kx(d, (0, 260), (.05, 520), (d, 640))) * ex(d, .045, .001); return room(b + .4 * osc(kx(d, (0, 700), (.05, 1350), (d, 1500))) * ex(d, .02) + .45 * bp(wn(d), 500, 4000) * ex(d, .005) + .5 * thump(180, 80, d, .03), .16, .3)
@sfx
def hop():
    d = .2; return room(thump(190, 88, d, .032, .018, .4) + .3 * bp(wn(d), 300, 1800) * ex(d, .014) + .16 * bp(wn(d), 2500, 7000) * ex(d, .005) + .22 * tone(kx(d, (0, 260), (.1, 430), (d, 460)), [(700, 300, 1), (1700, 400, .4)], 1.) * kv(d, (0, 0), (.02, 1), (.09, 0)), .08)
@sfx
def thud():
    d = .36; return room(thump(150, 58, d, .075, .022, .6) + 3.6 * bp(wn(d), 170, 900) * ex(d, .032) + 1.1 * bp(wn(d), 1200, 5000) * ex(d, .007), .14, .3)
@sfx
def bigthud():
    d = 1.1; y = thump(150, 42, d, .17, .045, .8) + 6 * bp(wn(d), 150, 800) * ex(d, .07) + 2.2 * bp(wn(d), 700, 4500) * ex(d, .016); return room(np.tanh(add(y, grains(.7, 60, 500, 3500, .002, .006, [(0, .2), (.12, 1), (.7, .1)]), .06, .16) * 1.4), .22, .7, 3500)
@sfx
def punch():
    d = .34; return room(np.tanh(1.4 * (.8 * thump(210, 66, d, .05, .016, .8) + 2.2 * bp(wn(d), 700, 4000) * ex(d, .016) + 1.8 * bp(wn(d), 200, 900) * ex(d, .028))), .16, .35)
@sfx
def splat():
    d = .5; y = .9 * thump(170, 70, d, .05, .02, .4) + 1.1 * rms(sweep(wn(d), kx(d, (0, 2600), (.05, 900), (d, 380)), .6)) * ex(d, .05, .002) * .5
    for i in range(16): a = .012 + R.exponential(.09); g = .05; f = R.uniform(300, 900); y = add(y, osc(kx(g, (0, f), (g, f * R.uniform(1.5, 2.6)))) * ex(g, .009), a, .38 * np.exp(-a / .14))
    return room(y, .1)
@sfx
def splash():
    d = 1.3; y = .9 * thump(140, 60, d, .07, .03, .3) + .9 * rms(sweep(wn(d), kx(d, (0, 1200), (.08, 3800), (.5, 2600), (d, 1600)), .9)) * kv(d, (0, .1), (.012, 1), (.12, .7), (.4, .2), (d, 0)) * .5
    for i in range(46): a = .05 + R.exponential(.26); g = .06; f = R.uniform(500, 2200); y = add(y, osc(kx(g, (0, f), (g, f * R.uniform(1.3, 2.2)))) * ex(g, .012), min(a, 1.15), .3 * R.uniform(.3, 1) * np.exp(-a / .4))
    return room(y, .15, .5)
@sfx
def balloon():
    d = .4; y = 2.4 * bp(wn(d), 350, 11000) * ex(d, .009, .0002) + .8 * thump(520, 170, d, .012, .008, .8); fl = bp(wn(d), 900, 5000) * ex(d, .05) * (np.sin(2 * np.pi * np.cumsum(kx(d, (0, 95), (d, 45))) / SR) > .2) * .35
    return room(np.tanh(1.3 * y) + np.roll(fl, int(.02 * SR)), .3, .4, 8000)
@sfx
def crack():
    d = .5; y = np.zeros(int(d * SR))
    for a, g in ((0, .7), (.021, .5), (.047, 1), (.058, .7), (.11, .35), (.17, .2)): y = add(y, modal([430, 910, 1480, 2350, 3900], [.02, .014, .01, .006, .004], [1, .9, .8, .6, .5], .12) * .5 + 1.1 * bp(wn(.12), 1200, 11000) * ex(.12, .003, .0002), a, g)
    return room(add(y[:int(d * SR)] + .5 * thump(200, 100, d, .03), grains(.35, 90, 900, 5000, .001, .004), .03, .05), .2, .35)
@sfx
def knock():
    y = np.zeros(1)
    for a, g in ((0, .9), (.17, 1), (.34, .85)): y = add(y, modal([172, 318, 525, 880, 1430], [.05, .035, .022, .013, .007], [1, .8, .55, .35, .25], .2, .01) + .8 * bp(wn(.2), 700, 4000) * ex(.2, .004), a, g)
    return room(y, .2, .4, 3500)
@sfx
def glass():
    d = 1.2; y = 1.2 * bp(wn(d), 2500, 15000) * ex(d, .018, .0003) + .6 * modal([1300, 2100, 3400], [.02, .02, .015], [1, .8, .6], d)
    for i in range(70): a = R.exponential(.17); f = np.exp(R.uniform(np.log(2300), np.log(11000))); k = R.uniform(.012, .09); y = add(y, modal([f, f * 1.52, f * 2.31], [k, k * .7, k * .5], [1, .5, .3], .3), min(a, .85), R.uniform(.1, .55) * np.exp(-a / .3))
    return room(y, .12, .5, 9000)
@sfx
def metal():
    d = 1.2; f = np.array([312, 497, 811, 1187, 1523, 2140, 2790, 3610, 4890, 6300]); return room(modal(f, .42 / (1 + f / 1500), 1 / (1 + f / 2600), d, .004) * .6 + modal(f * 1.007, .3 / (1 + f / 1500), .5 / (1 + f / 2600), d) * .6 + 1.2 * bp(wn(d), 1800, 9000) * ex(d, .006, .0003) + .8 * thump(230, 110, d, .03), .15, .5)
@sfx
def crash():
    d = 1.7; y = .9 * thump(140, 55, d, .09, .03, .8) + 1.8 * bp(wn(d), 300, 9000) * ex(d, .07, .0004)
    for a, g, s in ((0, 1, 1), (.09, .7, 1.31), (.2, .8, .83), (.33, .5, 1.6), (.5, .35, 1.14), (.72, .22, 1.9)): f = s * np.array([340, 610, 1010, 1730, 2650, 4100]); y = add(y, modal(f, .13 / (1 + f / 2500), 1 / (1 + f / 2500), .6, .01) + 1.1 * bp(wn(.6), 1000, 9000) * ex(.6, .012), a, .9 * g)
    y = add(y, midi([(0, 1.6, 49, 100)], 1.9, 0, 0, True), 0, 10); y = add(y, grains(1.1, 90, 1200, 7000, .002, .012, [(0, 1), (1.1, .1)]), .15, .12); return room(np.tanh(y), .2, .6)[:int(2.1 * SR)]


# ---------------------------------------------------------------- Mechanik
def clk(f, d=.05, n=1.): fs = np.array([1, 1.83, 2.71, 4.3]) * f; return modal(fs, [.008, .005, .004, .002], [1, .8, .7, .5], d) + n * bp(wn(d), 2000, 12000) * ex(d, .0015, .0001)
@sfx
def tick(): return room(clk(1750, .07, .8) + .25 * modal([5200], [.012], [1], .07) + .4 * modal([760], [.012], [1], .07), .14, .22)
@sfx
def tock(): return room(clk(1050, .09, .6) + .7 * modal([480], [.018], [1], .09), .14, .22)
@sfx
def click(): return add(clk(2600, .04, 1.), clk(1900, .03, .7), .012, .45)
@sfx
def shutter():
    y = seq((clk(1500, .06, 1.6), 0, 1), (thump(260, 140, .06, .014), 0, .5), (bp(wn(.09), 2500, 9000) * kv(.09, (0, .1), (.05, .5), (.09, 0)), .01, .45), (clk(1150, .07, 1.8), .085, .9), (thump(200, 120, .06, .014), .085, .5), (clk(2300, .04, .6), .115, .4)); return room(y, .15, .25)
@sfx
def kasse():
    b = lambda f: modal(np.array([1, 2.01, 2.74, 3.76, 5.1]) * f, [.4, .28, .2, .12, .07], [1, .6, .55, .3, .2], 1.1)
    y = seq((clk(900, .08, 1.4), 0, 1), (thump(210, 110, .12, .03), 0, .9), (clk(1500, .05, 1.), .06, .6), (b(2093), .11, .55), (b(2637), .2, .6), (bp(wn(.25), 400, 2500) * kv(.25, (0, .1), (.15, .5), (.25, 0)), .13, .3), (thump(180, 90, .15, .03), .36, .7))
    for i in range(12): f = R.uniform(3800, 7500); y = add(y, modal([f, f * 1.47], [.04, .03], [1, .6], .15), .24 + R.uniform(0, .35), .16)
    return cut(room(y, .12, .4, 9000)[:int(1.3 * SR)], .0002, .4)
@sfx
def zip_():
    d = .42; r = kx(d, (0, 55), (.3, 190), (d, 260)); p = np.cumsum(r) / SR; tr = np.zeros(len(p)); tr[np.flatnonzero(np.diff(np.floor(p)))] = 1; h = bp(np.r_[1, np.zeros(479)], 1500, 9000) + .5 * modal([2700, 4300], [.002, .0015], [1, .8], .01)
    y = signal.fftconvolve(tr, h)[:len(p)]; return cut(rms(sweep(y, kx(d, (0, 2000), (d, 5200)), .7)) + .3 * rms(sweep(wn(d), kx(d, (0, 1800), (d, 5000)), .5)), .006, .05) * kv(d, (0, .7), (.3, 1), (d, .8))
@sfx
def drum():
    N = [(0, .2, 45, 92), (.0, .2, 38, 50), (.17, .2, 43, 100), (.17, .1, 36, 80), (.42, 1.4, 49, 112), (.42, .3, 36, 110), (.42, .2, 38, 96)]; y = midi(N, 2.2, 0, 0, True) * 9
    y = seq((y, 0, 1), (thump(200, 120, .25, .06), 0, .35), (thump(160, 88, .3, .07), .17, .45), (thump(120, 50, .3, .08), .42, .5)); return cut(room(y, .12, .4)[:int(1.75 * SR)], .0003, .6)
@sfx
def door():
    y = seq((clk(700, .1, .9), 0, .5), (creak_(.5, 22, 48, .8), .07, .33), (thump(150, 75, .4, .05, .02, .6), .66, .6), (modal([210, 390, 640, 1100], [.05, .035, .02, .01], [1, .7, .4, .3], .3), .66, .6), (bp(wn(.3), 250, 2500) * ex(.3, .02), .66, 1.), (clk(850, .08, 1.2), .70, .55)); return room(y, .22, .5, 3500)


def creak_(d, a, b, sc=1.):
    r = kx(d, (0, a), (d * .55, b), (d, a * 1.3)) * (1 + .12 * np.interp(np.arange(int(d * SR)), np.arange(0, int(d * SR) + 900, 900), R.standard_normal(len(np.arange(0, int(d * SR) + 900, 900))))); p = np.cumsum(r) / SR; i = np.flatnonzero(np.diff(np.floor(p))); y = np.zeros(int(d * SR) + 3000)
    for k in i:
        s = 1 + .25 * np.sin(k / SR * 5); m = modal(np.array([410, 730, 1190, 1930, 2900]) * sc * s, [.008, .007, .005, .003, .002], [.8, 1, .8, .5, .3], .05) * R.uniform(.6, 1); y[k:k + len(m)] += m
    return y[:int(d * SR)] * kv(d, (0, .4), (d * .2, 1), (d * .8, .8), (d, 0))
@sfx
def creak(): return room(creak_(.95, 24, 74) + .02 * bp(wn(.95), 500, 3000), .2, .45, 4500)
@sfx
def squeak():
    d = .3; f = kx(d, (0, 880), (.07, 1500), (.16, 1330), (.2, 1700), (d, 1250)); y = tone(f, [(1500, 500, 1), (3300, 700, .7), (5600, 900, .3)], .7, .12, .012, 12000) * (1 + .35 * np.sin(2 * np.pi * 74 * T(d))) * kv(d, (0, .1), (.015, 1), (.13, .6), (.17, 1), (d, 0)); return room(y, .15, .3)
@sfx
def boing():
    d = 1.1; t = T(d); rt = np.cumsum(kx(d, (0, 13), (d, 7.5))) / SR; dep = np.exp(-t / .5); f = kx(d, (0, 165), (.1, 128), (d, 118)) * 2 ** (.42 * dep * np.sin(2 * np.pi * rt + 1.2)); c = kx(d, (0, 2600), (d, 700)) * 2 ** (.7 * dep * np.sin(2 * np.pi * rt + 1.9))
    y = tone(f, [(c, 260, 1), (c * 1.9, 400, .5), (f, 120, .7)], .55, 0, .002) * ex(d, .33, .002); y = cut(y, .0003, .35); return room(y + .8 * np.pad(clk(700, .05, .8), (0, len(y) - int(.05 * SR))), .1, .3)
@sfx
def streng():
    """Anstrengung: Gummi/Seil spannt sich, dazu ein gepresstes Nnngh"""
    d = .95; rb = creak_(d, 34, 120, .85); v = tone(kx(d, (0, 215), (.55, 290), (.8, 330), (d, 250)), [(kv(d, (0, 330), (d, 520)), 100, 1), (1250, 160, .35), (2600, 260, .25)], .7, .1, .014) * (1 + .3 * np.sin(2 * np.pi * np.cumsum(kv(d, (0, 24), (d, 33))) / SR)); return room(rb / 1.6 + .32 * v * kv(d, (0, .3), (.1, .7), (.75, 1), (d, 0)), .1, .3)


# ---------------------------------------------------------------- Fahrzeuge
def pulses(d, r, h, j=.04):
    y = np.zeros(int(d * SR) + len(h)); t = 0
    while t < d: y[int(t * SR):int(t * SR) + len(h)] += h * R.uniform(.75, 1.1); t += (1 + R.normal(0, j)) / np.interp(t, *r)
    return y[:int(d * SR)]
@sfx
def engine():
    d = 3.; h = thump(105, 46, .12, .024, .012, .9) + .5 * modal([190, 340, 610], [.016, .012, .008], [1, .7, .5], .12) + .25 * bp(wn(.12), 300, 2200) * ex(.12, .01); y = pulses(d, ([0, 1.2, 3], [25, 28, 26]), h, .03); k = pulses(d, ([0, 3], [52, 54]), .5 * modal([1700, 2600, 3900], [.004, .003, .002], [1, .7, .5], .04) + .5 * bp(wn(.04), 1500, 6000) * ex(.04, .003), .05)
    y = .55 * rms(y) + .75 * rms(bp(np.tanh(2 * rms(y)), 160, 1500)) + .3 * rms(k) + .12 * bp(pink(d, 1.2), 100); return cut(np.tanh(.8 * y), .015, .35)
@sfx
def rumble():
    d = 3.; t = T(d); e = kv(d, (0, .35), (.6, .8), (1.9, 1), (d, 0)); y = 1.3 * rms(bp(pink(d, 2), 32, 130)) * (1 + .35 * np.sin(2 * np.pi * 7.3 * t + np.sin(3 * t))) + 1.1 * rms(bp(pink(d), 130, 600)) * (.7 + .3 * np.sin(2 * np.pi * 11 * t)) + .16 * nz(grains(d, 130, 400, 2600, .002, .008)[:len(t)]) * 3
    return cut(np.tanh(.7 * y * e), .02, .5)
@sfx
def horn():
    d = .75; e = kv(d, (0, 0), (.012, 1), (.6, 1), (.68, .25), (d, 0)); F = [(520, 200, .8), (1450, 450, 1), (2700, 600, .7), (4200, 800, .3)]; return room((tone(kx(d, (0, 404), (.03, 420), (.62, 420), (d, 405)), F, .55, 0, .001) + tone(kx(d, (0, 512), (.03, 529), (.62, 529), (d, 510)), F, .55, 0, .001)) * e, .22, .5)
@sfx
def brake():
    d = 1.3; f = kx(d, (0, 2050), (.5, 2300), (1.1, 1750), (d, 1500)) * (1 + .006 * np.sin(2 * np.pi * 31 * T(d))); t = T(d); y = osc(f) + .55 * osc(f * 1.507 + 9) + .35 * osc(2.01 * f) + .3 * osc(f * .5); y *= .7 + .3 * np.sin(2 * np.pi * 46 * t + 2 * np.sin(9 * t)); return room(cut(y + .8 * rms(bp(wn(d), 1500, 9000)) * kv(d, (0, .5), (d, .3)) + .3 * rms(bp(pink(d), 150, 900)) * kv(d, (0, .4), (1., .9), (d, 0)), .012, .22), .15, .5)
@sfx
def skid():
    d = 1.05; t = T(d); y = np.zeros(len(t))
    for k, a in ((1, 1), (1.27, .7), (1.62, .6), (2.13, .4), (2.9, .25)): j = np.interp(t, np.linspace(0, d, 60), R.normal(0, .010, 60)); y += a * osc(kx(d, (0, 760), (.25, 1010), (.8, 900), (d, 620)) * k * (1 + j))
    return room(cut(np.tanh(1.2 * y * (.6 + .4 * np.interp(t, np.linspace(0, d, 90), R.uniform(0, 1, 90)))) + .7 * rms(sweep(wn(d), kx(d, (0, 1400), (d, 900)), .6)) * .32, .008, .25), .14, .4)
@sfx
def spark():
    d = .6; y = grains(d, 170, 2500, 11000, .0004, .003, [(0, 1), (.2, .5), (d, .1)]); z = np.sign(np.sin(2 * np.pi * 100 * T(d))) * bp(wn(d), 1500, 9000) * (np.interp(T(d), np.linspace(0, d, 40), R.random(40)) > .5) * ex(d, .2) * .8; y = y[:len(z)] / 2 + z + 1.6 * bp(wn(d), 1000, 12000) * ex(d, .006, .0002); return room(np.tanh(y), .12, .3, 9000)


# ---------------------------------------------------------------- Kleinkram
@sfx
def paper():
    d = .7; D = [(0, .8), (.12, 1), (.25, .3), (.4, .95), (d, .05)]; return dense(grains(d, 420, 1800, 9000, .0008, .005, D)[:int(d * SR)] + .35 * bp(wn(d), 2200, 10000) * np.interp(T(d), *zip(*D)) ** 2 * (.4 + .6 * np.interp(T(d), np.linspace(0, d, 70), R.random(70))), .8)
@sfx
def snow():
    d = .42; D = [(0, .5), (.05, 1), (.2, .8), (.34, .15), (d, 0)]; return dense(grains(d, 900, 700, 4500, .0008, .004, D)[:int(d * SR)] / 2 + .7 * bp(wn(d), 500, 3200) * np.interp(T(d), *zip(*D)) * (.3 + .7 * np.interp(T(d), np.linspace(0, d, 110), R.random(110))) + .4 * thump(130, 80, d, .05), .8)
@sfx
def drip():
    d = .3; return room(osc(kx(d, (0, 950), (.012, 880), (.06, 1750), (d, 2100))) * ex(d, .028, .001) + .35 * osc(kx(d, (0, 480), (.06, 820), (d, 900))) * ex(d, .02) + .25 * bp(wn(d), 3000, 9000) * ex(d, .002), .45, .9, 6000)
@sfx
def bubbles():
    y = np.zeros(1)
    for i in range(24): d = .11; f = R.uniform(260, 950); y = add(y, osc(kx(d, (0, f), (d, f * R.uniform(1.5, 2.3)))) * ex(d, R.uniform(.012, .035), .003), i * .05 + R.uniform(0, .03) * (i > 0), R.uniform(.35, 1))
    return room(y + .03 * bp(wn(len(y) / SR + .001), 500, 2500)[:len(y)] * kv(len(y) / SR + .001, (0, 1), (1.3, 0))[:len(y)], .18, .4)
@sfx
def heart():
    b = lambda f, k: np.tanh(1.8 * thump(f * 1.7, f, .3, k, .02, .9)) + .16 * bp(wn(.3), 100, 500) * ex(.3, .03); return room(seq((b(56, .07), 0, 1), (b(68, .05), .27, .72)), .1, .3, 1500)
@sfx
def shiver():
    y = np.zeros(1); a = 0.
    for i in range(17): y = add(y, modal([1900 * R.uniform(.92, 1.08), 3100, 4700], [.006, .005, .003], [1, .7, .5], .05) + .6 * bp(wn(.05), 2500, 9000) * ex(.05, .002), a, .55 + .45 * (i % 2 == 0)); a += R.uniform(.05, .062)
    d = 1.; v = tone(kx(d, (0, 330), (d, 300)) * 2 ** (.09 * np.sin(2 * np.pi * 9 * T(d))), vok('u', 1.15), .9, .5) * (.55 + .45 * np.sin(2 * np.pi * 9 * T(d))) * kv(d, (0, .5), (.7, .8), (d, 0)); return room(add(y, v, 0, .16), .12, .3)
@sfx
def munch():
    y = np.zeros(1)
    for a, g in ((0, 1), (.29, .8), (.57, .85)): D = [(0, 1), (.04, .9), (.13, .15), (.2, 0)]; y = add(y, grains(.2, 700, 500, 5000, .001, .005, D) / 2 + .35 * thump(170, 95, .2, .03) + .5 * bp(wn(.2), 500, 3500) * ex(.2, .03), a, g)
    return dense(bp(y, 90), .9)
@sfx
def sip():
    d = .75; t = T(d); m = np.clip(np.interp(t, np.linspace(0, d, 56), R.uniform(.1, 1, 56)), 0, 1); y = rms(sweep(wn(d), kx(d, (0, 900), (.45, 2300), (d, 3600)), .22)) * m + .4 * rms(bp(wn(d), 2500, 8000)) * m ** 2
    for i in range(18): g = .05; f = R.uniform(500, 1300); y = add(y, osc(kx(g, (0, f), (g, f * 1.8))) * ex(g, .012, .002), .05 + R.uniform(0, .55), .5)
    return y[:int(d * SR)] * kv(d, (0, .35), (.06, .8), (.55, 1), (.7, .5), (d, 0))


# ---------------------------------------------------------------- Stimmen und Tiere
@sfx
def bark():
    def w(s):
        d = .2; f = kx(d, (0, 330 * s), (.045, 520 * s), (d, 260 * s)); F = [(kv(d, (0, 480), (.05, 950), (d, 560)), 170, 1), (kv(d, (0, 1200), (.05, 1750), (d, 1300)), 220, .7), (3000, 400, .35)]; return np.tanh(1.3 * tone(f, F, .45, .45, .03) * (1 + .5 * np.sin(2 * np.pi * 82 * T(d))) * kv(d, (0, .2), (.02, 1), (.1, .75), (d, 0))) + .4 * thump(230, 130, d, .03)
    return room(seq((w(1), 0, 1), (w(1.07), .27, .9)), .16, .35)
@sfx
def chirp():
    y = np.zeros(1)
    for a, f0, f1, d in ((0, 3500, 4800, .07), (.1, 4700, 3700, .08), (.23, 3900, 5400, .05), (.3, 4200, 5600, .05), (.37, 5200, 3600, .13)): f = kx(d, (0, f0), (d * .4, max(f0, f1) * 1.06), (d, f1)) * (1 + .02 * np.sin(2 * np.pi * 60 * T(d))); y = add(y, (osc(f) + .18 * osc(2 * f)) * np.sin(np.pi * np.linspace(.03, 1, int(d * SR))) ** .8 + .06 * bp(wn(d), 3000, 8000) * ex(d, .03), a, 1)
    return room(y, .22, .6, 8000)
@sfx
def kick():
    y = thump(150, 62, .34, .07) + .55 * bp(wn(.34), 250, 1600) * ex(.34, .02); y = add(y, .5 * bp(wn(.12), 900, 5000) * ex(.12, .006), 0, 1); return room(np.tanh(1.5 * nz(y)), .1, .25)
@sfx
def whistle():
    d = .62; t = T(d); tr = .62 + .38 * np.sin(2 * np.pi * 38 * t); f = kx(d, (0, 2300), (.03, 2750), (d - .06, 2720), (d, 2300)); y = (osc(f) + .45 * osc(f * 1.055) + .12 * osc(2 * f)) * tr + .16 * bp(wn(d), 2000, 6500); return room(y * kv(d, (0, 0), (.02, 1), (d - .05, .9), (d, 0)), .18, .5)
@sfx
def quack():
    d = .3; F = [(kv(d, (0, 700), (.05, 1150), (d, 850)), 130, 1), (kv(d, (0, 1700), (.05, 2300), (d, 1900)), 220, .8), (3400, 400, .35)]; y = tone(kx(d, (0, 190), (.04, 250), (d, 170)), F, .25, .15, .02) * kv(d, (0, .25), (.018, 1), (.2, .7), (d, 0)); return room(np.tanh(1.2 * y), .14, .35)
@sfx
def honk():
    def h(f, d): return np.tanh(1.2 * tone(kx(d, (0, f * .8), (.03, f), (d * .75, f * .98), (d, f * .8)), [(720, 160, 1), (1500, 260, .8), (2800, 420, .4)], .3, .12, .008) * kv(d, (0, .15), (.018, 1), (d * .7, .85), (d, 0)))
    return room(seq((h(335, .17), 0, .85), (h(262, .3), .19, 1)), .16, .4)
@sfx
def laugh():
    y = np.zeros(1); a = 0.
    for i, (f, d) in enumerate(((330, .15), (390, .14), (370, .14), (345, .14), (315, .15), (285, .2))):
        h = .055; y = add(y, sum(sweep(wn(h + .03), c, .25) * g for c, g in ((950, 1), (1800, .7), (3300, .4))) * kv(h + .03, (0, .2), (h * .6, 1), (h + .03, 0)), a, 1.3)
        y = add(y, tone(kx(d, (0, f * 1.12), (.03, f * 1.18), (d, f * .86)), vok('a' if i < 4 else 'ae', 1.18), .8, .13, .012) * kv(d, (0, 0), (.02, 1), (d * .6, .7), (d, 0)), a + h * .7, [.8, 1, .95, .85, .7, .5][i]); a += h + d * .82
    return room(y, .13, .35)
@sfx
def gasp():
    d = .55; e = kv(d, (0, .15), (.05, .6), (.3, 1), (.38, .7), (d, 0)); y = sum(sweep(wn(d), kv(d, (0, c), (.3, c * 1.35), (d, c * 1.3)), .17) * g for c, g in ((750, 1), (1450, .9), (2800, .7), (5000, .35))) * e; v = tone(kx(d, (0, 330), (.25, 520), (d, 560)), vok2('o', 'a', d, 1.12), 1., .3) * kv(d, (0, .4), (.08, 1), (.25, .35), (d, 0)); return room(rms(y) + .4 * v, .13, .35)
@sfx
def snore():
    d1, d2 = 1.35, 1.1; e = kv(d1, (0, .15), (.5, .8), (1.1, 1), (d1, 0)); r = pulses(d1, ([0, .7, 1.35], [27, 34, 30]), modal([170, 420, 780, 1500], [.012, .009, .006, .003], [1, .9, .6, .3], .07) + .5 * bp(wn(.07), 300, 2500) * ex(.07, .006), .07)
    y = (rms(r) + .35 * rms(sweep(wn(d1), kx(d1, (0, 700), (d1, 1300)), .4))) * e; f = kx(d2, (0, 950), (.3, 1250), (d2, 820)); z = (.45 * rms(osc(f)) + .5 * rms(sweep(wn(d2), f * 1.5, .5))) * kv(d2, (0, 0), (.15, 1), (.7, .5), (d2, 0)); return room(seq((y, 0, 1), (z, 1.55, .5)), .13, .35)
@sfx
def aww():
    d = 1.45; y = np.zeros(int((d + .1) * SR))
    for i, (f, s) in enumerate(((205, .98), (262, 1.06), (311, 1.14), (330, 1.17), (392, 1.2), (165, .93), (247, 1.1), (294, 1.12))):
        g = kx(d, (0, f * .97), (.18, f * 1.12), (.6, f * 1.05), (d, f * .84)) * (1 + .008 * np.sin(2 * np.pi * R.uniform(4.6, 5.8) * T(d) + i)); y = add(y, tone(g, vok2('a', 'o', d, s, m=.25), 1.05, .1, .012) * kv(d, (0, .12), (.13, 1), (.7, .85), (d, 0)), R.uniform(0, .06) * (i > 0), R.uniform(.6, 1))
    return room(y, .3, .7, 4000)
@sfx
def applause():
    d = 2.9; y = np.zeros(int((d + .1) * SR)); g = kv(d, (0, .7), (.35, 1), (1.9, .9), (d, 0))
    for p in range(34):
        r = R.uniform(3.4, 5.4); t = R.uniform(0, .3); f = R.uniform(800, 2100); lv = R.uniform(.25, 1)
        while t < d - .06: x = bp(wn(.05), f * .7, min(f * 2.4, 9000)) * ex(.05, R.uniform(.004, .009), .0005); y = add(y, x, t, lv * R.uniform(.7, 1) * np.interp(t, np.arange(len(g)) / SR, g)); t += 1 / r * R.uniform(.88, 1.12)
    s = midi([(0, 2.9, 60, 100)], d + .1, 126); return cut(room(rms(y) + .55 * rms(s) * np.pad(g, (0, len(s) - len(g))), .22, .7, 7000)[:int(3.1 * SR)], .01, .5)


# ---------------------------------------------------------------- Musikalisches
def bell_(f, d, k=1.): return modal(f * np.array([.5, 1, 1.19, 1.5, 2, 2.74, 3.0, 4.07, 5.4]), k * np.array([1.1, .8, .55, .5, .45, .3, .22, .14, .08]), [.35, .8, .5, .3, 1, .5, .3, .3, .2], d, .001)
@sfx
def bling():  # winziges Gloeckchen: zwei helle Schlaege, der zweite leiser
    a = modal(np.array([3150, 5290, 7420, 9800]), [.34, .2, .11, .06], [1, .5, .28, .12], 1.1)
    return room(add(a, .45 * modal(np.array([3190, 5350, 7480]), [.26, .16, .09], [1, .45, .2], .9), .085), .25, .5)
@sfx
def tap():  # nackter Fuss auf Stein
    return room(lp_(wn(.09), 900) * ex(.09, .014) + .5 * modal([170], [.02], [1], .09), .1, .2)


@sfx
def ding():
    d = 1.1; f = 1568; y = modal(f * np.array([1, 1.003, 2.0, 2.76, 5.4, 8.1]), [.34, .3, .16, .12, .05, .02], [1, .6, .35, .5, .3, .15], d, .0003) + .5 * bp(wn(d), 4000, 12000) * ex(d, .002, .0001) + .5 * nz(midi([(0, 1, 91, 100)], d, 9)); y = cut(y, .0002, .3); return room(y, .14, .5, 9000)
@sfx
def bell():
    d = 2.3; return room(cut(bell_(660, d) + .7 * bp(wn(d), 2000, 8000) * ex(d, .004, .0002) + .8 * nz(midi([(0, 2.2, 64, 105)], d, 14, 8)), .0003, .7), .16, .9, 7000)
@sfx
def tada():
    d = 1.7; B = [(0, .1), (.17, 1.0)]; o = lambda ps, v: [(a, l, p, v - (14 if a == 0 else 0)) for a, l in B for p in ps]
    y = nz(midi(o([67, 72, 76], 112), d, 56)) + .8 * nz(midi(o([48, 55, 60, 64], 108), d, 61)) + .22 * nz(midi(o([48], 110), d, 58)) + .45 * nz(midi([(0, .1, 38, 80), (.17, 1.2, 49, 110), (.17, .3, 38, 90)], d, 48, 0, True)) + .4 * nz(midi([(.17 + i * .035, .7, p, 90) for i, p in enumerate((84, 88, 91, 96))], d, 9)); return cut(room(y, .22, .8), .0005, .3)
@sfx
def fail():
    d = 2.6; ns = [(0, .27, 58, 96), (.36, .27, 57, 92), (.72, .27, 56, 90), (1.08, .95, 55, 98)]; y = nz(midi(ns, d, 57)) + .5 * nz(midi([(a, l, p, v) for a, l, p, v in ns], d, 59)); t = T(d); wah = np.full(len(t), 700.)
    for a, l, *_ in ns: k = (t >= a) & (t < a + l + .1); u = (t[k] - a) / l; wah[k] = 550 + 1700 * np.sin(np.pi * np.clip(u, 0, 1)) ** 1 if l < .5 else 650 + 1300 * (.5 - .5 * np.cos(2 * np.pi * 5.2 * (t[k] - a))) * np.clip(1.2 - u, 0, 1)
    y = y[:len(t)]; w = .4 * y + 1.6 * sweep(y, wah, .55); pb = np.interp(t, [0, 1.35, 2.2], [0, 0, 1.1]); pos = np.cumsum(2 ** (-(pb + .18 * np.sin(2 * np.pi * 5.2 * t) * (t > 1.25)) / 12)); w = np.interp(pos, np.arange(len(w)), w); return cut(room(w, .18, .5)[:int(2.45 * SR)], .001, .35)
@sfx
def suspense_hit():
    d = 1.9; y = .9 * nz(midi([(0, 1.6, p, 118) for p in (33, 38, 44, 50, 57)], d)) + 1.1 * nz(midi([(0, 1.5, p, 112) for p in (38, 45, 50, 56, 63)], d, 48)) * ex(d, .6, .003) + .5 * nz(midi([(0, 1, 38, 120)], d, 47)) + .8 * nz(midi([(0, .5, p, 115) for p in (50, 56, 62)], d, 57)) * ex(d, .3) + .35 * thump(110, 45, d, .2, .05, .8); return cut(room(np.tanh(y), .3, 1.1, 4000)[:int(2.3 * SR)], .0005, .7)
@sfx
def magic():
    d = 1.9; y = np.zeros(int(d * SR)); sc = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96, 98, 100, 103]; y += .9 * nz(midi([(i * .045, .8, p, 74 + 2 * i) for i, p in enumerate(sc)], d, 8)); y += .5 * nz(midi([(i * .045 + .02, .9, p, 60) for i, p in enumerate(sc[4:] + [105, 108])], d, 9))
    for i in range(46): f = np.exp(R.uniform(np.log(3500), np.log(11000))); a = i * .018 + R.uniform(0, .02) * (i > 0); y = add(y, modal([f, f * 2.7], [R.uniform(.05, .22), .03], [1, .3], .5, .001, .001), a, .1 * R.uniform(.4, 1))
    return cut(room(y, .32, 1.1, 9000)[:int(2. * SR)], .0005, .6)
def glide_(a, b, d=.62):
    f = kx(d, (0, a), (d * .8, b), (d, b * (1.03 if b > a else .95))) * (1 + .012 * np.sin(2 * np.pi * 6.5 * T(d))); y = osc(f) + .22 * osc(2 * f) + .16 * osc(3 * f) + .22 * rms(sweep(wn(d), f * 1.5, .3)); return room(y * kv(d, (0, .2), (.02, .9), (d * .75, 1), (d, 0)), .16, .4)
@sfx
def slide_up(): return glide_(430, 1750)
@sfx
def slide_down(): return glide_(1700, 340, .75)
@sfx
def bass_drop():
    d = 1.5; f = kx(d, (0, 150), (.25, 75), (d, 30)); s = osc(f) * ex(d, .55, .004); y = np.tanh(2.2 * s) + .4 * osc(2 * f) * ex(d, .35) + .25 * bp(wn(d), 200, 2500) * ex(d, .02); return cut(room(y, .1, .5, 2000)[:int(1.6 * SR)], .001, .4)
@sfx
def freeze():
    """umgekehrter Schimmer -> glaeserner Schlag bei 0,30 s -> Subfall"""
    d = .9; h = .3; s = np.zeros(int(.6 * SR))
    for i in range(40): f = np.exp(R.uniform(np.log(2200), np.log(9500))); s = add(s, modal([f], [R.uniform(.05, .16)], [1], .3, .001, .0005), R.uniform(0, .06), R.uniform(.3, 1))
    s = s[:int(h * SR)][::-1]; w = sweep(wn(h), kx(h, (0, 1200), (h, 8500)), .35) * kv(h, (0, .1), (h, 1)) ** 2; g = 1319 * np.array([1, 1.5, 2.0, 2.99, 4.02, 5.43, 6.8]); m = d - h
    hit = modal(g, [.26, .22, .2, .15, .1, .07, .05], [.8, .7, .8, .5, .45, .3, .2], m, .0015) + .8 * bp(wn(m), 3500, 14000) * ex(m, .006, .0002); sub = np.tanh(1.8 * osc(kx(m, (0, 145), (.18, 62), (m, 38))) * ex(m, .2, .003))
    y = seq((nz(s) + .25 * rms(w) * kv(h, (0, .15), (h, 1)) , 0, .55), (hit, h, .42), (sub, h, .8)); y[:int(.02 * SR)] += .12 * bp(wn(.02), 4000, 12000); return cut(room(y, .2, .8, 9000)[:int(.86 * SR)], .001, .22)
@sfx
def unfreeze():
    d = .3; e = kv(d, (0, .15), (.2, 1), (d, 0)) ** 1.4; y = rms(sweep(pink(d), kx(d, (0, 350), (d, 5500)), .5)) * e + .22 * rms(osc(kx(d, (0, 420), (d, 1900)))) * e; g = 1319 * np.array([2, 3.0, 4.02]); y = seq((y, 0, .45), (clk(2100, .06, 1.2), .245, .8), (modal(g, [.05, .04, .03], [1, .6, .4], .16), .245, .4), (thump(170, 95, .1, .025), .245, .5)); return cut(room(y, .1, .25)[:int(.43 * SR)], .001, .06)


# ---------------------------------------------------------------- Ausgabe
def finish(x, name):
    x = signal.sosfilt(signal.butter(2, 25, 'high', fs=SR, output='sos'), np.r_[x, np.zeros(200)]); a = np.abs(x); p = a.max()
    on = np.argmax(a > p * .02); x = x[max(0, on - 24):]; a = np.abs(x); e = np.flatnonzero(a > p * .0028)[-1] + 1; x = x[:min(len(x), e + 480)].copy(); n = min(len(x) // 3, 960); x[-n:] *= np.linspace(1, 0, n); m = min(24, n); x[:m] *= np.linspace(0, 1, m)
    x -= x.mean() * signal.windows.tukey(len(x), .2) / signal.windows.tukey(len(x), .2).mean(); return x / np.abs(x).max() * 10 ** (-3 / 20)


if __name__ == '__main__':
    for k, f in ALL.items():
        if len(sys.argv) < 2 or k in sys.argv[1:]:
            R = np.random.default_rng(sum(ord(c) * (i + 3) for i, c in enumerate(k))); t0 = time.time(); x = finish(f(), k); time.time() - t0 > 3 and print(k, round(time.time() - t0, 1), 's'); gm.save(os.path.join(HERE, 'sfx', k + '.wav'), x)
    need = 'whoosh whoosh2 pop boing hop thud bigthud splat splash ding tada tick tock bell bark chirp flap quack applause laugh gasp squeak creak crack glass crash rumble engine horn brake skid click shutter kasse paper zip swish snow wind drip bubbles heart shiver magic freeze unfreeze slide_up slide_down drum plopp snore munch sip door knock balloon punch metal spark hiss honk streng aww fail suspense_hit bass_drop'.split()
    print(len(ALL), 'Geraeusche, fehlend:', set(need) - set(ALL), 'zusaetzlich:', set(ALL) - set(need))
