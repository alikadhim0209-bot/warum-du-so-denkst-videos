#!/usr/bin/env python3
"""Eigene Filmmusik zur Folge -> musik/<stimmung>.wav (48 kHz stereo, nahtlos loopbar, ca. -20 LUFS).
python3 musik.py [stimmung ...]
Hauptthema (Sexte hoch = aufstehen, in Schritten zurueck = hinsetzen): sol mi' re' do' la sol
Es traegt gemuetlich, traurig, gross und ende; Splitter davon stecken in pause und ruhig."""
import itertools, os, re, sys
import numpy as np
import gm

HERE = os.path.dirname(os.path.abspath(__file__))
PC = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
QUAL = {'': (0, 4, 7), 'm': (0, 3, 7), '7': (0, 4, 7, 10), 'm7': (0, 3, 7, 10), 'maj7': (0, 4, 7, 11), 'dim': (0, 3, 6), 'dim7': (0, 3, 6, 9), 'm7b5': (0, 3, 6, 10),
        'sus4': (0, 5, 7), 'sus2': (0, 2, 7), 'add9': (0, 2, 4, 7), 'madd9': (0, 2, 3, 7), '6': (0, 4, 7, 9), 'm6': (0, 3, 7, 9), '7sus4': (0, 5, 7, 10), 'maj7#11': (0, 4, 6, 11), 'aug': (0, 4, 8), 'maj9': (0, 2, 4, 11), 'm9': (0, 2, 3, 10)}

THEMA = ('E5:1.5 D5:.5 C5:1 A4:1 | G4:3 G4:1 | F5:1.5 E5:.5 D5:1 A4:1 | B4:3 G4:1 | '
         'G5:1.5 F5:.5 E5:1 C5:1 | A4:3 C5:1 | F5:1.5 E5:.5 D5:1 B4:1 | C5:3')          # Auftakt G4:1 davor
MOLL = ('C5:1.5 B4:.5 A4:1 F4:1 | E4:3 E4:1 | D5:1.5 C5:.5 B4:1 F4:1 | G#4:3 E4:1 | '
        'E5:1.5 D5:.5 C5:1 A4:1 | F4:3 A4:1 | D5:1.5 C5:.5 B4:1 G#4:1 | A4:3')           # Auftakt E4:1


def pitch(s):
    m = re.match(r'([A-G])([#b]*)(-?\d)$', s); return PC[m[1]] + m[2].count('#') - m[2].count('b') + 12 * (int(m[3]) + 1)


def chord(s, tr=0):
    s, _, b = s.partition('/'); m = re.match(r'([A-G][#b]?)(.*)$', s); f = lambda x: (PC[x[0]] + x.count('#') - x.count('b') + tr) % 12
    r = f(m[1]); return [(r + q) % 12 for q in QUAL[m[2]]], (f(b) if b else r)


def near(pc, ref):
    return min((p for p in range(ref - 12, ref + 13) if p % 12 == pc % 12), key=lambda p: abs(p - ref))


def lead(chords, n, lo, hi, tr=0, start=None):
    """Stimmfuehrung: kleinste Bewegung, keine Einklaenge, Quint-/Oktavparallelen werden bestraft"""
    out, prev, pb = [], start, None
    for c in chords:
        pcs, bass = chord(c, tr); cand = [p for p in range(lo, hi + 1) if p % 12 in pcs]; best = None
        for v in itertools.combinations(cand, n):
            g = {p % 12 for p in v}; third = {pcs[1], pcs[-1]} if len(pcs) > 3 else {pcs[1]}
            cost = 6 * len(third - g) + 2.5 * (len(set(pcs)) - len(g) if n >= len(set(pcs)) else 0)
            gaps = np.diff(v); cost += 3 * (gaps < 3).sum() + 1.5 * np.clip(gaps - 9, 0, 9).sum()
            if prev is None: cost += abs(np.mean(v) - (lo + hi) / 2)
            else:
                mv = np.array(v) - np.array(prev); cost += np.abs(mv).sum() + .15 * (mv ** 2).sum() + .12 * abs(np.mean(v) - (lo + hi) / 2) ** 2
                for i, j in itertools.combinations(range(n), 2):
                    a, b = (prev[j] - prev[i]) % 12, (v[j] - v[i]) % 12
                    if a == b and a in (0, 7) and mv[i] and mv[i] == mv[j]: cost += 5
            if best is None or cost < best[0]: best = (cost, v)
        prev = best[1]; out.append(list(prev))
    return out


class Track:
    def __init__(s, P, name, prog, lv, pan=0, send=.25, bank=0, drums=False, hum=.008, vj=5, breath=False, lo=0, hi=0, cents=0, late=0, vib=38):
        s.__dict__.update(P=P, name=name, prog=prog, lv=lv, pan=pan, send=send, bank=bank, drums=drums, hum=hum, vj=vj, breath=breath, lo=lo, hi=hi, cents=cents, late=late, vib=vib)
        s.n, s.sw, s.r = [], [], np.random.default_rng(abs(hash_(P.name + name)))

    def add(s, b, d, p, v=70):
        s.n.append((b, d, p, v)); return s

    def chord(s, b, d, ps, v=70, strum=0., up=False):
        for i, p in enumerate(sorted(ps, reverse=up)): s.n.append((b + i * strum, max(.05, d - i * strum), p, v - (3 if 0 < i < len(ps) - 1 else 0)))
        return s

    def mel(s, b, txt, v=74, tr=0, art=.96, shape=8):
        """'E5:1.5' Ton:Dauer, 'r:1' Pause, Zusatz . kurz, > betont. Hohe Toene und Taktschwerpunkte etwas lauter, Phrasenenden weicher."""
        toks = [t for t in txt.split() if t != '|']; tot = sum(float(re.sub(r'[.>]+$', '', t.split(':')[1]) or 0) for t in toks); b0 = b
        for t in toks:
            a, d = t.split(':'); st = d.endswith('.') and d.count('.') > (1 if '.' in d[:-1] else 0); ac = '>' in d; d = float(d.replace('>', '').rstrip('.') if st or ac else d)
            if a != 'r':
                p = pitch(a) + tr; x = (b - b0) / max(tot, 1e-6); e = shape * np.sin(np.pi * min(1, .15 + x * .9)) - shape * .5 + (3 if abs(b % (s.P.bpb) ) < .01 else 0) + (10 if ac else 0)
                s.n.append((b, d * (.42 if st else art), p, v + e + .25 * (p - 67 - tr if tr else p - 67)))
            b += d
        return b

    def swell(s, *pts):
        """Expression-Verlauf ueber Schlaege: (schlag, 0..1), ..."""
        s.sw += list(pts); return s

    def audio(s):
        P = s.P; ns = []; prev = 0
        for b, d, p, v in sorted(s.n):
            t0 = P.time(b); t1 = P.time(b + d); prev = .5 * prev + s.r.normal(0, s.hum)          # leicht traeges Timing, kein Zittern
            t = max(0., t0 + np.clip(prev, -.03, .03) + s.late); ns.append((t, max(.04, (t1 - t0) * s.r.uniform(.96, 1.02)), p, v * P.dyn(b) + s.r.normal(0, s.vj)))
        cc = []
        if s.cents: x = int(8192 + s.cents / 100 * 8192); cc += [(0, 101, 0), (0, 100, 1), (0, 6, x >> 7), (0, 38, x & 127)]
        if s.breath or s.sw:
            T = np.arange(0, P.L + 3, .05); e = np.full(len(T), .8)
            if s.sw: q = sorted(s.sw); e = np.interp(T, [P.time(b) for b, _ in q], [x for _, x in q])
            m = np.zeros(len(T))
            if s.breath:
                for t, d, *_ in ns:
                    if d > .45: k = (T >= t) & (T <= t + d); u = (T[k] - t) / d; e[k] *= .86 + .2 * np.sin(np.pi * u ** .8); m[k] = np.clip((T[k] - t - .25) / .5, 0, 1) * s.vib
            l1 = l2 = -1
            for t, a, b in zip(T, e, m):
                a = int(np.clip(a, 0, 1) * 127); b = int(b)
                if a != l1: cc.append((t, 11, a)); l1 = a
                if s.breath and b != l2: cc.append((t, 1, b)); l2 = b
        y = gm.render(ns, P.L + P.tail, s.prog, s.bank, s.drums, cc); L = P.N; x = y[:L].copy()
        rest = y[L:]
        for i in range(0, len(rest), L): x[:len(rest[i:i + L])] += rest[i:i + L]      # Ausklang in den Anfang falten
        if s.lo or s.hi:
            x = gm.cfilt(x, lambda f: (1 / np.sqrt(1 + (s.lo / np.maximum(f, 1e-3)) ** 4) if s.lo else 1) * (1 / np.sqrt(1 + (f / s.hi) ** 4) if s.hi else 1))
        m = x.mean(1); w = (x[:, 0] - x[:, 1]) * .5; g = 10 ** ((s.lv - gm.lufs(np.stack([m, m], 1))) / 20)
        a = (s.pan + 1) * np.pi / 4; return np.stack([m * np.cos(a) * 1.414 + w * .5, m * np.sin(a) * 1.414 - w * .5], 1) * g


def hash_(s):
    h = 7
    for c in s: h = (h * 31 + ord(c)) % 2 ** 31
    return h


class Piece:
    def __init__(s, name, bpm, bars, bpb=4, swing=0., tempo=None, dyn=None, room=(1.3, 5000, .012), tail=6., verb=1., ride=0.):
        s.name, s.bpb, s.beats, s.swing, s.tail, s.room, s.verb, s.ride = name, bpb, bars * bpb, swing, tail, room, verb, ride; s.tr = []
        f = np.ones(s.beats * 4); q = tempo or []                       # tempo: (von_schlag, bis_schlag, faktor): sanftes Rubato
        for a, b, k in q: x = np.arange(int(a * 4), int(b * 4)); f[x] = 1 + (k - 1) * np.sin(np.pi * (x - a * 4 + .5) / ((b - a) * 4)) ** 2
        s.grid = np.concatenate([[0], np.cumsum(15 / (bpm * f))]); s.L = s.grid[-1]; s.N = int(round(s.L * gm.SR)); s._dyn = dyn

    def time(s, b):
        i = np.floor(b); f = b - i; f = f * (1 + 2 * s.swing) if f < .5 else .5 + s.swing + (f - .5) * (1 - 2 * s.swing); b = i + f
        k = b // s.beats; return k * s.L + np.interp((b - k * s.beats) * 4, np.arange(len(s.grid)), s.grid)

    def dyn(s, b):
        return 1. if s._dyn is None else np.interp(b, [x for x, _ in s._dyn], [y for _, y in s._dyn])

    def t(s, *a, **k):
        t = Track(s, *a, **k); s.tr.append(t); return t

    def mix(s, target=-20.):
        dry = np.zeros((s.N, 2)); wet = np.zeros((s.N, 2)); info = []
        for t in s.tr:
            if not t.n: continue
            y = t.audio(); dry += y; wet += y * t.send; info.append((t.name, len(t.n)))
        wet = gm.cfilt(wet, lambda f: 1 / np.sqrt(1 + (180 / np.maximum(f, 1e-3)) ** 4))
        x = dry + s.verb * gm.cconv(wet, gm.ir(*s.room))
        x = gm.cfilt(x, lambda f: (f > 1) / np.sqrt(1 + (32 / np.maximum(f, 1e-3)) ** 6))
        if s.ride:                                                   # langsamer Regler (ca. 5 s, zirkulaer): leise Teile bleiben unter der Stimme hoerbar
            p = np.maximum(gm.cconv(np.repeat((x ** 2).mean(1, keepdims=True), 2, 1), np.repeat(np.hanning(5 * gm.SR)[:, None], 2, 1) / (2.5 * gm.SR))[:, 0], 1e-9); p = np.roll(p, -int(2.5 * gm.SR))
            x = x * (10 ** (-s.ride * (10 * np.log10(p) - 10 * np.log10(p.mean())) / 20))[:, None]
        for _ in range(3): x = gm.soft(x * 10 ** ((target - gm.lufs(np.vstack([x, x[:gm.SR]]))) / 20), .55, .8)
        gm.save(os.path.join(HERE, 'musik', s.name + '.wav'), x)
        print(f'{s.name:11} {s.L:6.2f} s  Peak {20 * np.log10(np.abs(x).max()):6.2f} dB  {gm.lufs(x):6.2f} LUFS  ' + ' '.join(f'{a}:{b}' for a, b in info), flush=True)


def bars(txt):
    """'C | F G7 | ...' -> [(schlag, dauer, akkord)] bei 4/4 bzw. gleichmaessig je Takt"""
    return [b.split() for b in txt.split('|')]


def grid(txt, bpb=4, b0=0):
    o = []
    for i, b in enumerate(bars(txt)):
        for j, c in enumerate(b): o.append((b0 + i * bpb + j * bpb / len(b), bpb / len(b), c))
    grid.last = o; return o


# ------------------------------------------------------------------ Stuecke
def gemuetlich():
    P = Piece('gemuetlich', 100, 28, swing=.05, tempo=[(60, 64, .95), (108, 112, .95)], dyn=[(0, 1), (30, 1), (34, 1.05), (62, 1.02), (66, .92), (94, 1), (98, .9), (111, .95)])
    H = 'C | Em7 | Dm7 | G7 | C/E | F | Dm7 G7 | C | C | G/B | Dm/A | G7 | Am7 | F | Dm7 G7 | C C7 | F | F#dim7 | C/G | A7 | Dm7 | G7 | Em7 A7 | Dm7 G7 | C6 | A7 | Dm7 | G7'
    T = -7; g = grid(H); cl = P.t('Klarinette', 71, -20, -.15, .3, breath=True, hi=7000); pz = P.t('Pizz', 45, -23.5, .25, .3); mz = P.t('PizzMelodie', 45, -21, .1, .3); tu = P.t('Tuba', 58, -25, -.05, .2, hi=2500, late=-.02)
    fg = P.t('Fagott', 70, -21.5, .3, .28, breath=True, hi=6000); br = P.t('Besen', 40, -30.5, .1, .2, drums=True); gl = P.t('Glocken', 9, -30, -.35, .4); st = P.t('Streicher', 49, -31, 0, .5, hi=4500)
    cl.mel(-1 + 112, 'G4:1', 66, T); cl.mel(0, THEMA, 76, T, .9); cl.mel(31, 'r:1 | r:.5 G4:.5. A4:.5. B4:.5. C5:1. r:1', 66, T)
    # A2: Pizzicato umspielt das Thema, Klarinette singt die Gegenstimme
    mz.mel(31, 'G4:1 | E5:1. r:.5 D5:.5 C5:.5 D5:.5 C5:.5 A4:.5 | G4:1. r:.5 D5:.5 G4:1. G4:1 | F5:1. r:.5 E5:.5 D5:.5 E5:.5 D5:.5 A4:.5 | B4:1. D5:.5 F5:.5 B4:1. G4:1 | G5:1. r:.5 F5:.5 E5:.5 F5:.5 E5:.5 C5:.5 | A4:1. C5:.5 F5:.5 A5:1. C5:1 | F5:1. r:.5 E5:.5 D5:.5 E5:.5 D5:.5 B4:.5 | C5:1. G4:1. C5:1.', 84, T + 12)
    cl.mel(36, 'D5:2 C5:1 B4:1 | A4:3 r:1 | r:2 B4:1 D5:1 | C5:2 E5:2 | F5:3 E5:1 | D5:2 F5:1 D5:1 | E5:2.5', 62, T)
    # B: Fagott erzaehlt, Klarinette kichert dazwischen
    fg.mel(63.5, 'G3:.5 | C4:1. A3:1. F3:1. A3:1. | C4:.5 D#4:.5 F#4:1. r:2 | E4:1. C4:1. G3:1. C4:1. | E4:.5 C#4:.5 A3:1. r:2 | D4:1. F4:1. A3:1. D4:1. | F4:.5 D4:.5 B3:1. r:2 | G4:1.5 E4:.5 C#4:1 A3:1 | D4:1. F4:1. B3:1. r:1', 80, T)
    cl.mel(70, 'A5:.5. F#5:.5. D#5:1.', 64, T); cl.mel(78, 'E5:.5. C#5:.5. G4:1.', 64, T); cl.mel(86, 'D5:.5. B4:.5. F4:1.', 64, T)
    # Anhang: Glockenspiel wirft den Themenkopf herein, Rueckfuehrung
    gl.mel(47, 'r:1 | r:2 E6:.5 G6:.5 r:1 | r:4 | r:4 | r:2.5 C6:.5 A5:1 | r:4 | r:4 | r:1 C6:.5 E6:.5 G6:1 r:1', 60, T); gl.mel(95, 'G5:1 | E6:1.5 D6:.5 C6:1 A5:1 | G5:2 r:2', 66, T); cl.mel(104, 'r:1 A4:.5 C5:.5 F5:1 D5:1 | B4:1. D5:1. r:1', 64, T)
    v = lead([c for *_, c in g], 3, 55, 72, T)
    for i, ((b, d, c), ch) in enumerate(zip(g, v)):
        bs = chord(c, T)[1]; r = near(bs, 40); pcs = chord(c, T)[0]; f = near(pcs[2], r - 3 if r > 40 else r + 6)
        tu.add(b, .55, r, 78)
        if d > 2: tu.add(b + 2, .5, f if f != r else r + 12, 68)
        if d > 2 and i % 8 == 7: tu.add(b + 3, .4, near(chord(g[(i + 1) % len(g)][2], T)[1], r) + (1 if i % 2 else 2), 62)
        for o in ([1, 3] if d > 2 else [1]): pz.chord(b + o, .4, ch, 66 + 4 * (o == 3), .012)
        if 64 <= b < 96 and d > 2: pz.add(b + 3.5, .3, ch[-1], 52)
        if 32 <= b < 64 or b >= 96: st.chord(b, d * .98, ch, 48)
    for b in range(0, 112):
        k = b % 4; bar = b // 4
        if k in (0, 2): br.add(b, .8, 40, 50 if k == 0 else 42)
        else: br.add(b, .3, 38, 58)
        if k == 3 or (bar % 4 == 3 and k == 1): br.add(b + .5, .2, 38, 34)
        if k in (1, 3): br.add(b, .2, 44, 45)
    return P


def schleich():
    P = Piece('schleich', 92, 24, swing=.12, room=(1.1, 3800, .015), dyn=[(0, .95), (32, 1), (60, 1.08), (64, .85), (92, .95)])
    pb = P.t('PizzBass', 45, -21, -.1, .25); kb = P.t('Kontrabass', 32, -24, -.05, .12, hi=2500); fg = P.t('Fagott', 70, -20, .2, .3, breath=True, hi=5000); tri = P.t('Triangel', 48, -36, .4, .35, drums=True)
    tp = P.t('Trompete_ged', 59, -26, -.35, .35, breath=True, hi=6000); pz = P.t('PizzHoch', 45, -26, .3, .35); vi = P.t('Vibraphon', 11, -29, -.25, .4); cl = P.t('Klarinette', 71, -24, -.2, .3, breath=True, hi=5000); wb = P.t('Holz', 0, -35, .3, .3, drums=True)
    B = {'Cm': 'C3 Eb3 G3 F#3', 'Cm2': 'C3 G2 Bb2 B2', 'Fm': 'F2 Ab2 C3 B2', 'Ab': 'Ab2 C3 Eb3 D3', 'G': 'G2 B2 D3 Db3', 'D': 'D3 C3 Ab2 F#2', 'Eb': 'Eb3 D3 C3 Bb2', 'Db': 'Db3 Ab2 F2 Ab2', 'G7': 'G2 F2 Eb2 D2'}
    S = 'Cm Cm2 Cm Cm2 Fm Fm Cm G  Cm Cm2 Fm Db Ab G Cm Cm2  Ab Eb D G Fm Cm D G7'.split()
    for i, k in enumerate(S):
        for j, n in enumerate(B[k].split()):
            pb.add(i * 4 + j, .35, pitch(n), 78 if j == 0 else 64); kb.add(i * 4 + j, .4 if j % 2 else .6, pitch(n) - (12 if pitch(n) > 47 else 0), 66)
        if i % 2: tri.add(i * 4 + 3, .3, 80, 60); tri.add(i * 4 + 3.5, .3, 80, 40)
        tri.add(i * 4 + 1, .3, 80, 44)
        if i % 4 == 3: wb.add(i * 4 + 2, .1, 76, 60); wb.add(i * 4 + 2.5, .1, 77, 48)
    fg.mel(0, 'r:1 G3:.5. G3:.5. Ab3:.5 G3:.5. F#3:1. | G3:1. r:.5 Eb3:.5 C3:1. r:1 | r:1 G3:.5. G3:.5. Ab3:.5 G3:.5. F#3:1. | G3:1. r:.5 C4:.5 B3:1.5 r:.5 | r:1 Ab3:.5. Ab3:.5. C4:.5 Ab3:.5. G3:1. | F3:1. r:.5 F3:.5 Ab3:.5 G3:.5 F3:1. | Eb3:2 D3:.5 C3:.5 r:1 | B2:1. D3:1. G3:1.', 80, 0, .9)
    tp.mel(4, 'r:3 G4:.5. C5:.5. | r:4 | r:4', 66); tp.mel(28, 'r:2.5 F5:.5. D5:.5. B4:.5.', 66)
    # A2: Klarinette schleicht eine Oktave hoeher mit, Fagott antwortet
    cl.mel(32, 'r:1 G4:.5. G4:.5. Ab4:.5 G4:.5. F#4:1. | G4:1. r:3 | r:1 Ab4:.5. Ab4:.5. C5:.5 B4:.5. Bb4:1. | Ab4:2 F4:1. r:1 | r:1 Eb5:.5. D5:.5. C5:.5 Bb4:.5 Ab4:1. | G4:1.5 F4:.5 D4:1. r:1 | Eb4:1. D4:.5 Eb4:.5 C4:1.5 r:.5 | r:4', 74)
    fg.mel(36, 'r:1.5 Eb3:.5. D3:.5. Db3:.5 C3:1. | r:4 | r:2.5 F3:.5. Db3:.5. Ab2:.5. | r:4 | r:2 G3:.5. F3:.5. D3:1. | r:4 | r:1 G2:.5. Bb2:.5. B2:1 C3:1.', 74)
    # B: stehen bleiben, lauschen, weiter
    fg.mel(64, 'C4:1.5 B3:.5 C4:1 Eb4:1 | D4:1.5 Bb3:.5 G3:2 | r:4 | r:4 | Ab3:1.5 G3:.5 Ab3:1 C4:1 | G3:1.5 F#3:.5 G3:2 | r:4 | r:4', 72)
    pz.mel(72, 'F#5:1. r:1 C5:1. r:1 | G5:.5. r:.5 F5:.5. r:.5 D5:.5. r:.5 B4:.5. r:.5 | r:4 | r:4 | C5:.5. r:.5 Ab4:.5. r:.5 F#4:.5. r:.5 D4:.5. r:.5 | G4:1. r:3', 70)
    tp.mel(80, 'r:3 Eb5:.5. D5:.5. | C5:1. r:3 | r:4 | r:1 B4:.5. C5:.5. D5:.5 F5:.5. r:1', 62)
    for b, c in ((0, 'Cm6'), (12, 'G7'), (24, 'Cm6'), (32, 'Cm6'), (44, 'Db'), (52, 'G7'), (64, 'Ab'), (72, 'D7'), (76, 'G7'), (84, 'Cm6'), (92, 'G7')): vi.chord(b, 3, lead([c], 3, 60, 77)[0], 50, .04)
    for i in (3, 7, 11, 15, 21): pz.chord(i * 4 + 3, .3, lead(['G7' if i % 8 == 7 or i == 3 else 'Cm'], 3, 60, 75)[0], 58)
    return P


def froehlich():
    P = Piece('froehlich', 120, 32, room=(.9, 6000, .01), swing=.02, dyn=[(0, .95), (32, 1), (62, 1.03), (64, .88), (94, 1), (96, 1.05), (127, 1)])
    H = 'C | C | F | F | C | Am | Dm7 | G7 | C | C | F | F | C | Am | Dm7 G7 | C | F | G | Em7 | Am | F | G | C C7 | F G7 | C | E7 | F | F | C/G | Am | Dm7 G7 | C G7'
    g = grid(H); T = 2                                                   # klingt in D-Dur, liegt gut auf der Ukulele
    uk = P.t('Ukulele', 24, -22.5, .28, .18, bank=8, hum=.006); ny = P.t('Nylon', 24, -25, -.3, .2); ba = P.t('Bass', 32, -24, 0, .08, hi=3000); wh = P.t('Pfeifen', 78, -23, -.1, .35, breath=True, vib=30, hi=8000); gl = P.t('Glocken', 9, -27, .2, .35)
    cp = P.t('Klatschen', 0, -28, 0, .35, drums=True); pc = P.t('Schuettel', 0, -33, .35, .15, drums=True); mr = P.t('Marimba', 12, -26, -.2, .25); kk = P.t('Trommel', 40, -30, 0, .12, drums=True, hi=3000)
    A = 'E5:.5. G5:.5. G5:1 A5:.5 G5:.5 E5:1 | D5:.5 E5:.5 D5:.5 C5:.5 G4:1. r:1 | A4:.5. C5:.5. C5:1 D5:.5 C5:.5 A4:1 | C5:2.5 r:1.5 | E5:.5. G5:.5. G5:1 A5:.5 G5:.5 E5:1 | C6:1.5 B5:.5 A5:1 E5:1 | F5:.5 A5:.5 G5:.5 F5:.5 D5:1. F5:1. | '
    wh.mel(0, A + 'E5:.5 D5:.5 B4:.5 D5:.5 G4:1. r:1', 78, T, .92); wh.mel(32, A.rsplit('|', 2)[0] + '| F5:.5 A5:.5 G5:.5 F5:.5 B4:1. D5:1. | C5:1. G5:1. C6:1. r:1', 80, T, .92)
    gl.mel(33, 'r:3 | r:2 G5:.5 E5:.5 C5:1 | r:4 | r:1 F5:.5 A5:.5 C6:1 A5:1 | r:4 | r:2 E5:.5 A5:.5 C6:1 | r:4 | r:1 E5:1. G5:1. r:1', 70, T); gl.mel(12, 'r:3 C6:.5 A5:.5', 60, T)
    # B: leiser, Marimba und Glockenspiel spielen Frage und Antwort
    mr.mel(64, 'A4:.5 C5:.5 F5:1. r:1 E5:.5 F5:.5 | G5:1. D5:1. B4:1. r:1 | G4:.5 B4:.5 E5:1. r:1 D5:.5 E5:.5 | C5:1. A4:1. E4:1. r:1 | A4:.5 C5:.5 F5:1. r:1 G5:.5 A5:.5 | B5:1. G5:1. D5:1. r:1 | E5:.5 C5:.5 E5:.5 G5:.5 Bb5:1. G5:1. | A5:1. F5:1. D5:1. B4:1.', 78, T)
    gl.mel(64, 'r:3 r:1 | r:3 G5:.5 B5:.5 | r:4 | r:2.5 A5:.5 C6:.5 E6:.5 | r:4 | r:3 D6:.5 B5:.5 | r:4 | r:4', 66, T)
    A3 = 'E5:.5. G5:.5. G5:1 A5:.5 G5:.5 E5:1 | D5:.5 E5:.5 G#5:.5 B5:.5 E5:1. r:1 | A5:.5. C6:.5. C6:1 D6:.5 C6:.5 A5:1 | C6:1.5 A5:.5 F5:1 A5:1 | G5:.5. E5:.5. G5:1 C6:1 G5:1 | A5:1.5 B5:.5 C6:1 E5:1 | F5:.5 A5:.5 G5:.5 F5:.5 B4:.5 D5:.5 F5:1. | E5:.5 D5:.5 C5:1. r:2'
    wh.mel(96, A3, 82, T, .92); gl.mel(96, A3, 70, T, .9)
    v = lead([c for *_, c in g], 4, 64, 81, T); vn = lead([c for *_, c in g], 4, 50, 68, T)
    for i, ((b, d, c), ch, cn) in enumerate(zip(g, v, vn)):
        r = near(chord(c, T)[1], 40); f = near(chord(c, T)[0][2], r + 5)
        ba.add(b, .8, r, 80); ba.add(b + (2 if d > 2 else 1), .7, f, 70)
        if d > 2 and i % 2: ba.add(b + 3.5, .4, near(chord(g[(i + 1) % len(g)][2], T)[1], r) + (-1 if i % 4 == 1 else 2), 62)
        pat = [(0, 1, 82), (1, 1, 70), (1.5, 0, 56), (2.5, 0, 60), (3, 1, 74), (3.5, 0, 54)] if d > 2 else [(0, 1, 80), (1, 1, 70), (1.5, 0, 56)]
        if 64 <= b < 88: pat = [(0, 1, 70), (1.5, 0, 50), (2.5, 0, 52)] if d > 2 else pat
        for o, dn, vv in pat: uk.chord(b + o, .45, ch, vv, .018 if dn else .014, up=not dn)
        ar = [0, 2, 1, 3, 2, 1, 3, 2]
        for q in range(int(d * 2)):
            if b >= 32: ny.add(b + q * .5, .9, cn[ar[q % 8]], 62 if q % 4 == 0 else 48)
    for b in range(128):
        k = b % 4
        if k in (1, 3) and (b < 64 or b >= 96): cp.add(b, .2, 39, 84); 
        if b in (63, 94.5, 95, 127): cp.add(b + .5, .2, 39, 74)
        if 64 <= b < 92 and k == 3: cp.add(b, .2, 39, 64); cp.add(b + .5, .2, 39, 70)
        pc.add(b, .1, 70, 58 if k % 2 else 46); pc.add(b + .5, .1, 70, 40)
        if k in (0, 2) and not 64 <= b < 80: kk.add(b, .2, 36, 74 if k == 0 else 62)
    return P


def neugierig():
    P = Piece('neugierig', 104, 24, room=(1.6, 6500, .015), dyn=[(0, .92), (30, 1), (32, .95), (62, 1.06), (64, .88), (95, .95)])
    H = 'D | E/D | D | E/D | Bm7 | G | Em7 | A7sus4 | D | E/D | F#m7 | Bm7 | G | E7/G# | A7sus4 | A7 | Bb | C/Bb | Am7 | Dm7 | Gm7 | C7 | Em7 | A7sus4'
    g = grid(H); ce = P.t('Celesta', 8, -21.5, .15, .4); mr = P.t('Marimba', 12, -26, -.3, .25); pz = P.t('Pizz', 45, -24, .3, .3); ba = P.t('PizzBass', 45, -25, 0, .2); fl = P.t('Floete', 73, -23, -.15, .4, breath=True, vib=30); st = P.t('Streicher', 49, -30, 0, .5, hi=5000); tr = P.t('Triangel', 48, -38, .45, .4, drums=True); vc = P.t('Fagott', 70, -25, .2, .3, breath=True, hi=4500)
    Q = 'r:.5 A5:.5. B5:.5. C#6:.5 A5:1. E6:1. | r:.5 D6:.5. C#6:.5. B5:.5 G#5:2 | '
    ce.mel(0, Q + 'r:.5 A5:.5. B5:.5. C#6:.5 A5:1. F#6:1. | r:1 G#6:.5. F#6:.5. E6:2 | r:.5 D6:.5. C#6:.5. D6:.5 F#5:1. B5:1. | r:.5 B5:.5. A5:.5. B5:.5 D6:2 | r:.5 G5:.5. A5:.5. B5:.5 E6:1. D6:1. | r:1 E6:.5 D6:.5 A5:2', 74, 0, .95)
    fl.mel(32, 'A5:1.5 B5:.5 C#6:1 A5:1 | G#5:3 E5:1 | A5:1.5 G#5:.5 F#5:1 C#5:1 | D5:3 F#5:1 | B5:1.5 A5:.5 G5:1 D5:1 | E5:1.5 F#5:.5 G#5:1 B5:1 | A5:4 | r:1 G5:.5. E5:.5. C#5:1. r:1', 72)
    ce.mel(32, 'r:3 E6:.5. C#6:.5. | r:3 B5:.5. G#5:.5. | r:4 | r:2 D6:.5. C#6:.5. B5:1. | r:4 | r:4 | r:1.5 D6:.5. E6:.5. G6:.5. A6:1. | r:4', 64)
    vc.mel(64, 'D4:1. Bb3:1. F3:1. Bb3:1. | E4:1.5 D4:.5 C4:2 | r:4 | r:4 | D4:1. Bb3:1. G3:1. Bb3:1. | E4:1.5 G4:.5 Bb3:2 | r:4 | r:4', 72)
    ce.mel(72, 'r:.5 E5:.5. G5:.5. A5:.5 C6:1. E6:1. | r:.5 D6:.5. C6:.5. A5:.5 F5:2 | r:4 | r:4 | r:.5 G5:.5. A5:.5. B5:.5 D6:1. G6:1. | r:1 E6:.5 D6:.5 G5:.5. E5:.5. r:1', 74)
    v = lead([c for *_, c in g], 4, 52, 72)
    for i, ((b, d, c), ch) in enumerate(zip(g, v)):
        r = near(chord(c)[1], 45); ba.add(b, .5, r, 76); ba.add(b + 2.5, .4, near(chord(c)[0][2], r + 4), 60)
        if i % 2: ba.add(b + 3.5, .3, near(chord(g[(i + 1) % 24][2])[1], r) + 2, 54)
        for q, k in enumerate([0, 2, 1, 3, 1, 2, 0, 2] if i % 4 < 2 else [0, 1, 3, 2, 3, 1, 2, 1]):
            if not (i % 8 == 7 and q > 4): mr.add(b + q * .5, .4, ch[k], 62 if q in (0, 3, 6) else 46)
        if i % 2 or i >= 16: pz.chord(b + 1.5, .3, ch[1:], 60); pz.chord(b + 3, .3, ch[1:], 52)
        if i >= 8: st.chord(b, 3.95, ch[1:] if i < 16 else ch, 46)
        tr.add(b + (3 if i % 2 else 1), .5, 81 if i % 4 == 3 else 80, 50)
    return P


def pause():
    P = Piece('pause', 60, 16, room=(4.2, 7000, .03), tail=12, verb=1.35)
    pd = P.t('Glas', 92, -24, 0, .8, hum=.0, hi=9000, lo=220); wm = P.t('Flaeche', 89, -30, 0, .5, hum=0, hi=2200); ce = P.t('Celesta', 8, -23, .2, .9, hum=.02); vl = P.t('Geige', 49, -26, -.3, .9, breath=True, hum=.02, vib=15, hi=5000, lo=300); cr = P.t('Kristall', 98, -31, .35, .9, hi=9000); sb = P.t('Tief', 89, -34, 0, .2, hi=220, hum=0)
    A = [(0, 'C3 G3 D4 E4 B4'), (16, 'Ab2 Eb3 G3 D4 C5'), (32, 'F2 C3 A3 E4 G4'), (48, 'Db3 Ab3 F4 G4 C5')]
    for i, (b, s) in enumerate(A):
        ps = [pitch(x) for x in s.split()]
        for j, p in enumerate(ps):
            (wm if j < 3 else pd).add(b + (j * .35 if i else 0) if b else 0, 17.0 - (j * .35 if b else 0), p, 52 - 2 * j)
        sb.add(b, 15.5, ps[0] - (12 if ps[0] > 45 else 0), 60)
    for t in (pd, wm):
        t.swell(*[(b + o, x) for b in (0, 16, 32, 48) for o, x in ((0, .55), (6, .85), (11, .7), (15.9, .55))])
    # Themenkopf, auseinandergezogen, als haette jemand die Zeit angehalten
    ce.mel(3, 'G5:3 E6:2 r:6', 58); ce.mel(19, 'D6:2 C6:3 r:4', 54); ce.mel(29.5, 'r:1 G5:.5 C6:.5', 40); ce.mel(35, 'A5:3 G5:4', 56); ce.mel(45, 'E6:1.5 B5:2', 44); ce.mel(52, 'F6:2 G6:2.5 C6:3', 50)
    vl.mel(9, 'B5:5', 50); vl.mel(24, 'D6:3 C6:4', 46); vl.mel(40, 'E5:6', 48); vl.mel(58, 'G5:5', 44)
    for b, p in ((7.3, 'D7'), (14, 'G6'), (22.5, 'Eb7'), (39.2, 'E7'), (50.4, 'C7'), (61, 'G6')): cr.add(b, 2, pitch(p), 48)
    return P


def traurig():
    P = Piece('traurig', 60, 16, ride=.25, room=(2.6, 4500, .02), tail=9, tempo=[(13, 16, .88), (28, 32, .84), (45, 48, .9), (59, 64, .8)], dyn=[(0, .85), (16, .95), (24, 1), (31, .85), (36, .95), (44, 1.08), (52, .95), (63, .75)])
    H = 'Am | C/G | Dm6/F | E7 | Am/C | F | Bm7b5 E7 | Am | F | C/E | Dm7 | Am/C | F | Dm6 | E7sus4 E7 | Am'
    g = grid(H); pn = P.t('Klavier', 0, -20, .05, .45, hum=.012, hi=4500); lh = P.t('KlavierLinks', 0, -25, -.1, .4, hum=.012, hi=3500); vc = P.t('Cello', 42, -23, .25, .5, breath=True, hum=.015, vib=45, hi=4500); st = P.t('Streicher', 49, -31, -.1, .6, hi=3000)
    pn.mel(63, 'E4:1', 58); pn.mel(0, MOLL, 72, 0, 1.0)
    pn.mel(31, 'r:1 | r:1 A4:1 C5:1 F5:1 | E5:3 r:1 | r:1 F4:1 A4:1 D5:1 | C5:3 r:1 | r:1 A4:1 C5:1 A5:1 | G#5:1 F5:1 D5:1 B4:1 | A4:2 G#4:2 | A4:3', 66, 0, 1.02)
    vc.mel(16, 'r:2 E3:2 | A3:2.5 G3:.5 F3:1 | D3:2 E3:2 | A2:3.5', 70, 0, 1.0); vc.mel(32, 'C4:1.5 B3:.5 A3:1 F3:1 | G3:3 E3:1 | A3:1.5 G3:.5 F3:1 D3:1 | E3:3 A3:1 | C4:2 F3:2 | B3:2 D4:2 | E4:2 E3:2 | A2:3.6', 76, 0, 1.0)
    v = lead([c for *_, c in g], 3, 48, 64)
    for i, ((b, d, c), ch) in enumerate(zip(g, v)):
        r = near(chord(c)[1], 41); lh.add(b, d * 1.0, r, 60)
        for o, p in zip([1, 2, 3] if d > 2 else [1], ch): lh.add(b + o, d - o + .1, p, 48 - 2 * o)
        if b >= 16: st.chord(b, d * .99, ch, 44)
    return P


def spannung():
    P = Piece('spannung', 126, 32, ride=.3, room=(1.8, 5000, .015), dyn=[(0, .72), (32, .82), (64, .92), (112, 1.12), (123, 1.15), (124, .8), (127.9, .75)])
    H = 'Dm | Dm | Bb/D | Dm | Dm | Dm | Gm/D | Edim7/D | Dm | F | Bb | Gm | Dm | Edim7 | A7 | A7 | Dm | F | Bb | C | Gm | Dm/F | Edim7 | A7 | Dm | Bb | Gm | Edim7 | Bb | Edim7 | A7 | A7'
    g = grid(H); vc = P.t('Ostinato', 48, -21, -.2, .2, hum=.004, lo=70); kb = P.t('Kontrabass', 43, -24, 0, .15, hum=.004, hi=2500); ti = P.t('Pauke', 47, -25, .1, .35, lo=0); tm = P.t('Tremolo', 44, -26, .15, .45, hum=0); hn = P.t('Hoerner', 60, -24, .3, .45, breath=True, vib=10); tk = P.t('Ticken', 0, -34, .35, .3, drums=True, hum=.003); vl = P.t('Hoch', 48, -27, -.3, .45, breath=True); tb = P.t('Posaunen', 57, -28, .2, .35, hi=3500); sn = P.t('Orchestertrommel', 48, -31, -.1, .4, drums=True)
    v = lead([c for *_, c in g], 3, 57, 76)
    for i, ((b, d, c), ch) in enumerate(zip(g, v)):
        pcs, bs = chord(c); r = near(bs, 38); f = near(pcs[2], r + 7); m = near(pcs[1], r + 3); end = i == 31
        pat = [r, r, f, r, m, r, f, m + (1 if i % 4 == 3 else 0)] if i % 2 == 0 else [r, r, f, r, f + (1 if len(pcs) == 3 else 0), f, m, r]
        for q, p in enumerate(pat):
            if end and q > 3: continue
            if i < 4 and q in (1, 5): continue
            vc.add(b + q * .5, .3, p + 12, 92 if q in (0, 3, 6) else 66)
            if i >= 16 and not end: q % 2 or vc.add(b + q * .5, .28, p + 24, 60)
        kb.add(b, .5 if i < 8 else 1.2, r - 12 if r > 39 else r, 84)
        if i >= 4: kb.add(b + 1.5, .4, r - 12 if r > 39 else r, 70); kb.add(b + 3, .4, f - 12 if f > 43 else f, 66)
        tr = near(pcs[0], 43)
        if i == 4: ti.add(b, 1.5, tr, 92)
        if i >= 8: ti.add(b, .8, tr, 82); ti.add(b + 1.5, .5, tr, 62)
        if i >= 16: ti.add(b + 3, .5, tr, 72); ti.add(b + 3.5, .4, near(pcs[2], tr + 3), 66)
        if i >= 6: tm.chord(b, 3.95, ch if i >= 16 else ch[1:], 60 + i)
        for q in range(4 if end else 8):
            if i >= 2: tk.add(b + q * .5, .1, 76 if q % 4 == 0 else 77, 62 if q % 4 == 0 else 34)
        if i in (24, 28): sn.add(b, 2, 36, 100); sn.add(b, 2, 49, 60)
        if i >= 24 and not end: tb.chord(b, 1.2, [near(p, 53) for p in pcs[:3]], 84); tb.chord(b + 2.5, .8, [near(p, 53) for p in pcs[:3]], 74)
    for q in range(16): ti.add(124 + q * .25, .3, 45, 70 - q * 1.6)                    # Wirbel, faellt in den Anfang zurueck
    for q in range(16): ti.add(120 + q * .25, .3, 45, 50 + q * 3)
    hn.mel(32, 'D4:3 A4:1 | C5:2 A4:2 | Bb4:4 | G4:2 D4:2 | A4:4 | G4:3 E4:1 | C#4:4 | E4:2 A3:1.5', 78)
    vl.mel(64, 'A5:4 | C6:3 A5:1 | D6:4 | E6:2 C6:2 | D6:3 Bb5:1 | A5:4 | G5:2 Bb5:2 | C#6:4 | D6:4 | F6:3 D6:1 | G6:2 D6:2 | E6:2 G6:2 | F6:4 | G6:2 Bb6:2 | A6:4', 80); hn.mel(96, 'D4:1 A4:3 | Bb4:4 | D5:2 Bb4:2 | C#5:4 | D5:4 | E5:2 C#5:2 | A4:4', 86)
    tm.swell((0, .5), (32, .55), (64, .7), (96, .85), (122, 1), (124, .55), (128, .4)); tm.chord(124, 3.5, [57, 61, 64], 60)
    return P


def ruhig():
    P = Piece('ruhig', 80, 27, ride=.3, bpb=3, room=(2.2, 5000, .02), tail=9, tempo=[(21, 24, .9), (45, 48, .92), (69, 72, .9), (77, 81, .84)], dyn=[(0, .9), (24, .97), (36, 1.03), (47, .95), (60, 1.08), (72, .92), (80, .8)])
    H = 'F | C/E | Dm7 | Am/C | Bb | F/A | Gm7 | C7sus4 | F | A7/E | Dm7 | F7/C | Bb | F/A | Gm7 C7 | F | Bb | C/Bb | Am7 | Dm7 | Gm7 | Bbm6 | F/C | C7 | F | Bbmaj7/F | F'
    g = grid(H, 3); pn = P.t('Klavier', 0, -20, .08, .4, hum=.011, hi=5500); lh = P.t('KlavierLinks', 0, -24.5, -.12, .35, hum=.01, hi=4000); st = P.t('Streicher', 49, -27, 0, .55, hi=4200); vc = P.t('Cello', 42, -26, .3, .5, breath=True, hum=.012, hi=4000); cl = P.t('Klarinette', 71, -26, -.25, .5, breath=True, hi=5000)
    pn.mel(0, 'A4:2 C5:1 | G4:3 | F4:2 A4:1 | E4:3 | D4:1 F4:1 Bb4:1 | A4:2 F4:1 | Bb4:2 A4:1 | G4:3 | A4:2 C5:1 | E5:1.5 D5:.5 C#5:1 | D5:2 A4:1 | C5:2 Eb5:1 | D5:1.5 C5:.5 Bb4:1 | C5:2 A4:1 | Bb4:1 G4:1 E4:1 | F4:3', 72, 0, 1.02)
    # Mittelteil: Themenkopf im Dreiertakt
    pn.mel(47, 'F4:1 | D5:1.5 C5:.5 Bb4:.5 G4:.5 | E4:2 G4:1 | E5:1.5 D5:.5 C5:.5 A4:.5 | F4:2 A4:1 | F5:1.5 D5:.5 Bb4:1 | Db5:1.5 Bb4:.5 G4:1 | A4:2 C5:1 | Bb4:1 G4:2 | F4:3 | r:1 A4:1 D5:1 | C5:3', 74, 0, 1.0)
    vc.mel(24, 'F3:3 | E3:2 G3:1 | F3:2 D3:1 | Eb3:3 | D3:2 F3:1 | A3:3 | G3:1.5 C3:1.5 | F3:3 | Bb3:2 F3:1 | G3:2 E3:1 | A3:2 G3:1 | F3:2 D3:1 | Bb3:3 | Bb3:1.5 Db4:1.5 | C4:3 | C4:2 Bb3:1 | A3:3', 66, 0, 1.0); cl.mel(57, 'C5:3 | F5:2 D5:1 | F5:2 Db5:1 | C5:3 | E5:2 D5:1 | C5:3', 58)
    v = lead([c for *_, c in g], 3, 53, 69); s4 = lead([c for *_, c in g], 4, 53, 74)
    for i, ((b, d, c), ch, s) in enumerate(zip(g, v, s4)):
        r = near(chord(c)[1], 41); lh.add(b, d, r, 62)
        for o, p in (zip([.5, 1, 1.5, 2, 2.5], [ch[0], ch[1], ch[2], ch[1], ch[0]]) if d > 2 else ((.5, ch[0]), (1, ch[2]))): lh.add(b + o, d - o + .15, p, 46 - (2 if o % 1 else 0))
        if i >= 4: st.chord(b, d * .99, s, 48)
    st.swell((0, .6), (12, .6), (30, .8), (46, .7), (62, .95), (72, .75), (81, .55))
    return P


def kapelle():
    P = Piece('kapelle', 120, 32, room=(.8, 4500, .02), verb=.9, tempo=[(60, 64, .97), (124, 128, .96)], dyn=[(0, 1), (64, 1.02), (94, 1.04), (96, .9), (112, 1), (128, 1.02)])
    # Schlag = Viertel, Tuba auf, Nachschlag dazwischen; leicht verstimmt und nicht ganz zusammen
    H = 'Bb | Bb | Bb | F7 | F7 | F7 | F7 | Bb | Bb | Bb7 | Eb | Eb | Edim7 | Bb/F | C7 F7 | Bb | Gm | D7 | D7 | Gm | Eb | Bb | C7 | F7 | Eb | Eb | Bb7 | Bb7 | Bb7 | Eb | F7 Bb7 | Eb F7'
    g = grid(H); tu = P.t('Tuba', 58, -22, -.1, .2, cents=-7, hum=.012, late=-.02, hi=3000); ho = P.t('Nachschlag', 60, -26, .35, .25, cents=5, hum=.01); ak = P.t('AkkordeonBegl', 21, -26.5, -.4, .2, bank=8, hum=.012); am = P.t('AkkordeonMel', 21, -23, -.35, .2, bank=8, hum=.012, cents=3); tr = P.t('Trompete', 56, -21.5, .2, .28, cents=6, hum=.012, breath=True, vib=20, hi=6500); t2 = P.t('Trompete2', 56, -26, .3, .28, cents=-9, hum=.016, breath=True, vib=20, hi=5500)
    cl = P.t('Klarinette', 71, -24, -.2, .28, cents=9, hum=.012, breath=True, vib=20); po = P.t('Posaune', 57, -24.5, .4, .25, cents=-5, hum=.014, breath=True, hi=4500); bd = P.t('GrosseTrommel', 48, -27, 0, .2, drums=True, hum=.008); sn = P.t('KleineTrommel', 48, -32, .1, .2, drums=True); be = P.t('Becken', 0, -35, .05, .2, drums=True); pi = P.t('Piccolo', 72, -30, -.3, .3, breath=True, vib=15)
    A = 'F5:.5 E5:.25 F5:.25 D5:.5. Bb4:.5. F5:.5. F5:.5. D5:1. | F5:.5 E5:.25 F5:.25 G5:.5. F5:.5. D5:1. Bb4:1. | D5:.5. D5:.5. F5:.5 D5:.5 Bb4:.5. D5:.5. F5:1. | Eb5:1.5 D5:.5 C5:1. r:1 | Eb5:.5 D5:.25 Eb5:.25 C5:.5. A4:.5. Eb5:.5. Eb5:.5. C5:1. | Eb5:.5 D5:.25 Eb5:.25 F5:.5. Eb5:.5. C5:1. A4:1. | '
    tr.mel(0, A + 'F4:.5. A4:.5. C5:.5. Eb5:.5. G5:.5 F5:.5 Eb5:.5 C5:.5 | D5:.5. Bb4:.5. Bb4:1. r:2', 84)
    cl.mel(0, 'r:4 | r:3 D5:.25 Eb5:.25 E5:.25 F5:.25 | r:4 | r:2.5 C6:.25 Bb5:.25 A5:.25 G5:.25 F5:.25 Eb5:.25 | r:4 | r:3 A4:.25 B4:.25 C5:.25 C#5:.25 | r:4 | r:2 F5:.25 G5:.25 A5:.25 Bb5:.25 C6:.5. D6:.5.', 74)
    A2 = 'F5:.5 E5:.25 F5:.25 D5:.5. Bb4:.5. F5:.5. F5:.5. D5:1. | F5:.5 E5:.25 F5:.25 Ab5:.5. F5:.5. D5:1. Bb4:1. | G5:.5. G5:.5. Bb5:.5 G5:.5 Eb5:.5. G5:.5. Bb5:1. | G5:1.5 F5:.5 Eb5:1. r:1 | G5:.5 F#5:.25 G5:.25 E5:.5. C#5:.5. G5:.5. G5:.5. Bb5:1. | F5:.5. D5:.5. F5:.5 G5:.5 F5:.5 D5:.5 Bb4:1. | E5:.5. G5:.5. Bb5:.5 G5:.5 Eb5:.5. A5:.5. G5:.5 F5:.5 | Bb5:.5. F5:.5. Bb5:1. r:2'
    tr.mel(32, A2, 86); pi.mel(32, A2, 74, 12); cl.mel(32, A2, 72)
    t2.mel(32, 'D5:1. Bb4:1. D5:1. Bb4:1. | D5:1. F5:1. Bb4:1. Ab4:1. | Eb5:1. Eb5:1. G4:1. Eb5:1. | Eb5:1.5 D5:.5 Bb4:1. r:1 | E5:1. Bb4:1. E5:1. G5:1. | D5:1. Bb4:1. D5:1. F4:1. | C5:1. E5:1. C5:1. Eb5:1. | D5:1. D5:1. r:2', 74)
    # B in Moll: Posaune gibt an, Trompete protestiert
    po.mel(64, 'D4:1.5 Eb4:.5 D4:.5. Bb3:.5. G3:1. | F#3:1.5 G3:.5 A3:.5. C4:.5. D4:1. | C4:1.5 D4:.5 C4:.5. A3:.5. F#3:1. | G3:.5. Bb3:.5. D4:1. G4:1. r:1 | G4:1.5 F4:.5 Eb4:.5. G4:.5. Bb3:1. | F4:1.5 Eb4:.5 D4:.5. F4:.5. Bb3:1. | E4:1. G4:.5. E4:.5. C4:1. Bb3:1. | A3:.5. C4:.5. F4:1. r:2', 84)
    tr.mel(76, 'r:2 G5:.5. F#5:.5. G5:1.', 80); tr.mel(90, 'r:.5 C5:.25 D5:.25 E5:.5 G5:.5 | F5:.5. F5:.5. F5:1. A4:.5 C5:.5 Eb5:.5 A5:.5', 82)
    # Trio in Es: Akkordeon, dann alle
    am.mel(96, 'G5:1.5 F5:.5 Eb5:1 Bb4:1 | G5:.5 Ab5:.5 G5:.5 F5:.5 Eb5:2 | F5:1.5 Eb5:.5 D5:1 Bb4:1 | F5:.5 G5:.5 F5:.5 Eb5:.5 D5:2 | Ab5:1.5 G5:.5 F5:1 D5:1 | G5:.5 Ab5:.5 G5:.5 F5:.5 Eb5:1 Bb4:1 | A4:.5 C5:.5 Eb5:.5 F5:.5 Ab5:.5 F5:.5 D5:.5 Bb4:.5 | Eb5:1. G5:1. r:.5 C5:.5 Eb5:.5 E5:.5', 80); am.mel(96, 'Eb5:1.5 D5:.5 Bb4:1 G4:1 | Eb5:2 Bb4:2 | D5:1.5 C5:.5 Bb4:1 F4:1 | D5:2 Bb4:2 | F5:1.5 Eb5:.5 D5:1 Bb4:1 | Eb5:2 Bb4:1 G4:1', 70)
    po.mel(100, 'r:2 G3:.5 Bb3:.5 Eb4:1. | r:4 | r:2 F3:.5 Bb3:.5 D4:1. | r:4 | r:2 G3:.5 Bb3:.5 G4:1. | F4:1 Eb4:1 D4:1 Ab3:1 | G3:1. Eb4:1. F4:1. r:1', 74); cl.mel(112, 'r:4 | r:2 Bb5:.5 G5:.5 Eb5:1. | C5:.5 Eb5:.5 A5:.5 C6:.5 D6:.5 Ab5:.5 F5:.5 D5:.5 | Eb5:1. Bb5:1. r:2', 74)
    v = lead([c for *_, c in g], 3, 57, 72); w = lead([c for *_, c in g], 3, 62, 77)
    for i, ((b, d, c), ch, aw) in enumerate(zip(g, v, w)):
        pcs, bs = chord(c); r = near(bs, 41); f = near(pcs[2], r - 5); stop = i in (7, 15)
        for q in range(int(d)):
            if stop and q > 1: tu.mel(b + 2, 'F2:.5. G2:.5. A2:.5. r:.5' if i == 7 else 'Bb2:.5. A2:.5. G2:1.', 80) if q == 2 else None; continue
            tu.add(b + q, .42, r if q % 2 == 0 else f, 92 if q % 2 == 0 else 80); ho.chord(b + q + .5, .22, ch, 74); ak.chord(b + q + .5, .24, aw, 70)
            bd.add(b + q, .3, 36, 88 if q % 2 == 0 else 74); be.add(b + q + .5, .15, 42, 60); sn.add(b + q + .5, .15, 38, 70)
            if q == 3: sn.add(b + 3.75, .1, 38, 48)
        if i in (15, 31): be.add(b + 1, 1, 49, 70); 
        if stop: bd.add(b + 2, .3, 36, 60); sn.add(b + 3, .2, 38, 80); bd.add(b + 3, .3, 36, 90)
    return P


def gross():
    P = Piece('gross', 74, 22, ride=.5, room=(2.8, 5500, .025), tail=10, tempo=[(6, 8, .93), (36, 40, .88), (70, 73, .88), (82, 88, .84)], dyn=[(0, .72), (8, .8), (24, .9), (39, .85), (41, 1.05), (64, 1.15), (72, 1.12), (76, .85), (87, .7)])
    H = 'D | Gmaj7 | ' + 'D | F#m7 | Em7 | A7 | D/F# | G | Em7 A7 | D A7/C# | ' + 'Bm7 | D/A | Em7/G | A7 | D/F# D7 | G | Em7/G A7 | Bm Bm7/A | Gmaj7 | Em7 A7sus4 | D | Gm6/D'
    g = grid(H); T = 2; pn = P.t('Klavier', 0, -21, .05, .4, hum=.011); lh = P.t('KlavierLinks', 0, -25, -.1, .35, hum=.01, hi=5000); st = P.t('Streicher', 48, -25, 0, .5, hi=6500, hum=.015); vm = P.t('GeigenMelodie', 48, -22.5, -.3, .5, breath=True, hum=.012, vib=30); vc = P.t('Celli', 42, -25.5, .3, .45, breath=True, hum=.012); hn = P.t('Horn', 60, -24.5, .35, .55, breath=True, vib=12); kb = P.t('Kontrabass', 43, -27, .15, .3, hi=2000); ti = P.t('Pauke', 47, -31, 0, .5); be = P.t('Becken', 48, -36, .1, .6, drums=True); hf = P.t('Harfe', 46, -30, -.35, .5)
    pn.mel(0, 'r:2 F#5:1 A5:1 | F#5:2 D5:1 A4:1', 64, 0, 1.05); pn.mel(8, THEMA, 76, T, 1.02)
    pn.mel(39, 'A4:1', 80); pn.mel(40, THEMA.replace('C5:3', 'C5:1 E5:1 G5:1 E5:1'), 84, T + 12, 1.0); pn.mel(40, THEMA.replace('C5:3', 'C5:4'), 76, T, 1.0); vm.mel(39, 'A4:1', 70); vm.mel(40, THEMA.replace('C5:3', 'C5:4'), 86, T, 1.02); vm.mel(56, 'A5:1.5 G5:.5 F#5:1 D5:1 | B4:3 D5:1 | G5:1.5 F#5:.5 E5:1 C#5:1 | D5:4', 60, 12, 1.0)
    vm.mel(72, 'F#5:2 G5:1 A5:1 | B5:2 A5:1 E5:1 | F#5:4 | E5:2 D5:2', 74, 0, 1.03); pn.mel(76, 'r:1 E5:1 G5:1 B5:1 | A5:4 | Bb5:2 G5:1 E5:.95', 62, 0, 1.0)
    vc.mel(24, 'A3:2 D4:2 | B3:2 D4:1 B3:1 | G3:2 A3:2 | F#3:2 E3:2 | D4:2 C#4:1 B3:1 | A3:2 D3:2 | G3:2 B3:2 | C#4:2 E4:1 C#4:1 | D4:2 C4:2 | B3:3 D4:1 | B3:2 A3:2 | F#3:2 A3:2 | B3:2 D4:2 | G3:2 A3:2 | F#3:4 | Bb3:2 G3:2', 76, 0, 1.02)
    hn.mel(43, 'r:1 | D4:1 F#4:1 A4:2 | r:1 G4:1 B4:1 G4:1 | E4:3 r:1 | F#4:2 F#4:1 A4:1 | G4:3 G4:1 | B4:2 A4:1 G4:1 | F#4:3 F#4:1 | D4:2 F#4:2 | E4:2 D4:2 | A3:4', 80, 0, 1.0)
    v = lead([c for *_, c in g], 3, 50, 67); s4 = lead([c for *_, c in g], 4, 55, 76)
    for i, ((b, d, c), ch, s) in enumerate(zip(g, v, s4)):
        r = near(chord(c)[1], 40); lh.add(b, d, r, 68)
        if 40 <= b < 72: lh.add(b, d, r - 12 if r > 36 else r, 60)
        for q in range(1, int(d * 2)): lh.add(b + q * .5, .9, [ch[0], ch[1], ch[2], ch[1]][(q - 1) % 4], 50 if q % 2 else 46)
        if b >= 16: st.chord(b, d * 1.0, s, 60)
        if b >= 24: kb.add(b, d * .98, r if r < 40 else r - 12, 66)
        if 40 <= b < 74:
            for q, p in enumerate(sorted(s + [s[0] + 12, s[1] + 12])[: int(d * 1.5)]): hf.add(b + q / 3, 1.5, p, 52 + 2 * q)
    st.swell((0, .5), (16, .45), (32, .65), (38, .6), (40, .8), (60, 1), (72, .95), (80, .65), (88, .45))
    for b, v_, p in ((40, 80, 38), (52, 70, 45), (56, 76, 42), (64, 82, 40), (66, 78, 45), (68, 88, 47), (72, 70, 43)): ti.add(b, 2, p, v_)
    for q in range(8): ti.add(38 + q * .25, .3, 45, 34 + q * 5); ti.add(66 + q * .25, .3, 45, 36 + q * 5) if q else None
    be.add(40, 4, 49, 62); be.add(68, 4, 49, 66)
    return P


def ende():
    P = Piece('ende', 92, 24, ride=.25, room=(1.4, 6000, .015), swing=.02, tempo=[(30, 32, .96), (62, 64, .95), (92, 96, .93)], dyn=[(0, .9), (32, 1), (62, 1.02), (64, 1.05), (90, 1.05), (95, .9)])
    H = 'C | Em7 | Dm7 | G7 | C/E | F | Dm7 G7 | C | F | G/F | Em7 | Am7 | Dm7 | G7 | C/E Fm6 | C/G G7 | C | G/B | Dm/A | G7 | C/E C7 | F | Dm7 G7 | C G7sus4'
    g = grid(H); T = -5; gt = P.t('Gitarre', 25, -23, .25, .25, hum=.007, hi=7000); ny = P.t('Nylon', 24, -22.5, -.2, .28, hum=.009); ba = P.t('Bass', 32, -25, 0, .08, hi=2500); cl = P.t('Klarinette', 71, -20.5, -.1, .35, breath=True, hi=7000); st = P.t('Streicher', 49, -28, 0, .5, hi=5000); gl = P.t('Glocken', 9, -30, .35, .4); pc = P.t('Shaker', 0, -35, .3, .15, drums=True); fl = P.t('Floete', 73, -25, -.3, .4, breath=True, vib=28); uk = P.t('Ukulele', 24, -28, .4, .2, bank=8); br = P.t('Besen', 40, -31, -.1, .2, drums=True)
    cl.mel(95, 'G4:1', 66, T); cl.mel(0, THEMA, 76, T, .97)
    ny.mel(32, 'A4:.5 C5:.5 F5:1.5 E5:.5 D5:.5 C5:.5 | B4:1 D5:1 G5:2 | G4:.5 B4:.5 E5:1.5 D5:.5 C5:.5 B4:.5 | C5:1 E5:1 A5:2 | F5:1 A5:.5 G5:.5 F5:1 D5:1 | B4:1.5 C5:.5 D5:1 F5:1 | E5:1.5 G5:.5 F5:1 D5:1 | E5:1 C5:1 D5:1 r:1', 82, T, 1.1)
    fl.mel(37, 'r:1 G5:1 F5:1 | r:4 | r:2 E5:1 C5:1 | r:4 | r:2 D5:.5 E5:.5 F5:.5 G5:.5 | r:2 Ab5:2 | G5:2 F5:1 r:1', 64, T)
    cl.mel(63, 'G4:1', 72, T); cl.mel(64, THEMA, 82, T, .97); fl.mel(64, 'G5:3 r:1 | D5:2 B4:1 r:1 | A5:3 F5:1 | D5:3 r:1 | C5:2 E5:1 G5:1 | F5:3 A5:1 | A5:2 G5:1 F5:1 | E5:3', 66, T)
    gl.mel(80, 'r:.5 G5:.5 C6:.5 E6:.5 G6:2 | r:1 C6:.5 F6:.5 A6:2 | r:4 | r:1 E6:.5 G6:.5 C7:1 r:1', 60, T); gl.mel(28, 'r:1 G5:.5 E5:.5 C5:1 r:1', 60, T + 12); gl.mel(64, 'E6:1 r:3 | r:4 | F6:1 r:3', 54, T)
    v = lead([c for *_, c in g], 4, 50, 67, T); u = lead([c for *_, c in g], 4, 64, 79, T)
    for i, ((b, d, c), ch, uu) in enumerate(zip(g, v, u)):
        r = near(chord(c, T)[1], 40); f = near(chord(c, T)[0][2], r + 5); ba.add(b, d * .45, r, 76)
        if d > 2: ba.add(b + 2, 1.3, f, 64); (ba.add(b + 3.5, .4, near(chord(g[(i + 1) % len(g)][2], T)[1], r) + 2, 56) if i % 4 == 3 else 0)
        gt.add(b, d * .9, r + 12 if r < 43 else r, 70)
        for q, k in list(enumerate([None, 2, 1, 3, 0, 2, 3, 1]))[1:int(d * 2)]: gt.add(b + q * .5, 1.1, ch[k], 60 if q % 2 == 0 else 50)
        if b >= 32: st.chord(b, d * .99, ch[1:] if b < 64 else u[i][:3], 50)
        if b >= 64: [uk.chord(b + o, .4, uu, vv, .016, up=w) for o, vv, w in ((1, 66, 0), (1.5, 50, 1), (2.5, 54, 1), (3, 66, 0)) if o < d]
    for b in range(96):
        if b >= 16: pc.add(b, .1, 70, 52 if b % 2 else 40); pc.add(b + .5, .1, 70, 34)
        if b >= 32 and b % 2: br.add(b, .2, 38, 60)
        if b >= 32 and b % 4 == 0: br.add(b, .3, 36, 60)
    st.swell((0, .6), (32, .6), (60, .8), (64, .85), (88, .9), (96, .6))
    return P


ALLE = [gemuetlich, schleich, froehlich, neugierig, pause, traurig, spannung, ruhig, kapelle, gross, ende]
if __name__ == '__main__':
    for f in ALLE:
        if len(sys.argv) < 2 or f.__name__ in sys.argv[1:]: f().mix()
