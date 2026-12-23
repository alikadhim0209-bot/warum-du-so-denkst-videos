"""Gemeinsame Werkzeuge: MIDI schreiben, mit fluidsynth (FluidR3 GM, MIT-Lizenz) rendern, Hall, Lautheit, WAV.
Zwischenergebnisse liegen in $AUDIO_CACHE (Standard: Systemtemp), nichts davon wird im Projekt abgelegt."""
import hashlib, os, struct, subprocess, tempfile, warnings
import numpy as np
from scipy import signal
from scipy.io import wavfile

warnings.filterwarnings('ignore', category=wavfile.WavFileWarning)
SR = 48000
SF2 = '/usr/share/sounds/sf2/FluidR3_GM.sf2'
CACHE = os.environ.get('AUDIO_CACHE', os.path.join(tempfile.gettempdir(), 'wwww_audio_cache'))
DIV = 5000            # Ticks je Viertel bei 120 bpm -> 10000 Ticks/s = 0,1 ms Raster


def _vlq(n):
    b = [n & 127]; n >>= 7
    while n: b.append(n & 127 | 128); n >>= 7
    return bytes(reversed(b))


def midi_bytes(notes, prog=0, bank=0, drums=False, cc=()):
    """notes: (sek, dauer, tonhoehe, anschlag[, bend_cent]); cc: (sek, controller, wert)"""
    ch = 9 if drums else 0; ev = []
    ev.append((0, 0, bytes([0xB0 | ch, 0, 0 if drums else bank]))); ev.append((0, 1, bytes([0xC0 | ch, prog])))
    for t, c, v in cc: ev.append((max(0, int(t * 2 * DIV)), 2, bytes([0xB0 | ch, c, int(np.clip(v, 0, 127))])))
    for n in notes:
        t, d, p, v = n[:4]; a = max(20, int(t * 2 * DIV)); b = a + max(100, int(d * 2 * DIV))
        ev.append((a, 5, bytes([0x90 | ch, int(p), int(np.clip(v, 1, 127))]))); ev.append((b, 4, bytes([0x80 | ch, int(p), 64])))
    ev.sort(key=lambda e: (e[0], e[1])); out = b''; last = 0
    for t, _, m in ev: out += _vlq(t - last) + m; last = t
    out = b'\0\xff\x51\x03' + (500000).to_bytes(3, 'big') + out + _vlq(2 * DIV * 3) + b'\xff\x2f\0'
    return b'MThd' + struct.pack('>IHHH', 6, 0, 1, DIV) + b'MTrk' + struct.pack('>I', len(out)) + out


def render(notes, dur, prog=0, bank=0, drums=False, cc=(), gain=.5):
    """trocken gerenderte Stereo-Spur, exakt dur Sekunden lang"""
    os.makedirs(CACHE, exist_ok=True); m = midi_bytes(notes, prog, bank, drums, cc)
    base = os.path.join(CACHE, hashlib.md5(m + str(gain).encode()).hexdigest()); wav = base + '.wav'
    if not os.path.exists(wav):
        open(base + '.mid', 'wb').write(m); tmp = base + f'.{os.getpid()}.tmp.wav'
        subprocess.run(['fluidsynth', '-ni', '-q', '-R', '0', '-C', '0', '-r', str(SR), '-g', str(gain), '-o', 'synth.polyphony=512',
                        '-o', 'synth.dynamic-sample-loading=1', '-O', 'float', '-T', 'wav', '-F', tmp, SF2, base + '.mid'],
                       check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        os.replace(tmp, wav)
    y = wavfile.read(wav)[1].astype(np.float64); N = int(dur * SR); out = np.zeros((N, 2)); y = y[:N]; out[:len(y)] = y
    return out


def ir(rt=1.4, bright=5000, pre=.012, seed=7, wide=1.):
    """kuenstlicher Raum: fruehe Reflexionen + frequenzabhaengig abklingendes Rauschen, energie-normiert"""
    r = np.random.default_rng(seed); n = int((rt * 1.15 + pre) * SR); t = np.arange(n) / SR; out = np.zeros((n, 2))
    for c in range(2):
        x = r.standard_normal(n); acc = np.zeros(n)
        for lo, hi, k in ((80, 400, .95), (400, 1500, 1.), (1500, 4000, .75), (4000, 12000, .45)):
            acc += signal.sosfilt(signal.butter(2, [lo, hi], 'band', fs=SR, output='sos'), x) * np.exp(-6.9 * t / (rt * k)) * (1 if hi <= bright else bright / hi)
        acc *= np.clip(t / .015, 0, 1); out[int(pre * SR):, c] = acc[:n - int(pre * SR)]
        for d, g in zip(r.uniform(.004, .05, 9), r.uniform(.6, 1.6, 9)): out[int((pre + d) * SR), c] += g * r.choice([-1, 1]) * np.exp(-d * 18)
    m = out.mean(1, keepdims=True); out = m + (out - m) * wide
    return out / np.sqrt((out ** 2).sum(0).mean())


def cconv(x, h):
    """zirkulaere Faltung: der Hall laeuft am Loopende in den Anfang"""
    N = len(x); k = np.zeros((N, 2))
    for i in range(0, len(h), N): k[:len(h[i:i + N])] += h[i:i + N]
    return np.fft.irfft(np.fft.rfft(x, axis=0) * np.fft.rfft(k, axis=0), N, axis=0)


def cfilt(x, f):
    """zirkulaeres Filter mit Betragsgang f(freq) (nullphasig)"""
    return np.fft.irfft(np.fft.rfft(x, axis=0) * f(np.fft.rfftfreq(len(x), 1 / SR))[:, None], len(x), axis=0)


def lufs(x):
    x = np.atleast_2d(x.T).T.astype(float)
    y = signal.lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585], x, axis=0)
    y = signal.lfilter([1, -2, 1], [1, -1.99004745483398, .99007225036621], y, axis=0)
    w, h = int(.4 * SR), int(.1 * SR)
    if len(y) < w: y = np.vstack([y, np.zeros((w - len(y), y.shape[1]))])
    c = np.vstack([np.zeros((1, y.shape[1])), np.cumsum(y ** 2, 0)]); p = np.array([(c[i + w] - c[i]).sum() / w for i in range(0, len(y) - w + 1, h)]) + 1e-15
    L = -.691 + 10 * np.log10(p); g = p[L > -70]
    if not len(g): return -99.
    th = -.691 + 10 * np.log10(g.mean()) - 10; g = p[(L > -70) & (L > th)]
    return -.691 + 10 * np.log10(g.mean())


def soft(x, thr=.6, top=.89):
    """weicher Begrenzer ohne Gedaechtnis (loop-sicher): linear bis thr, dann tanh bis top"""
    a = np.abs(x); return np.where(a <= thr, x, np.sign(x) * (thr + (top - thr) * np.tanh((a - thr) / (top - thr))))


def save(path, x):
    r = np.random.default_rng(1); os.makedirs(os.path.dirname(path), exist_ok=True)
    d = (r.random(x.shape) - r.random(x.shape)) * .5
    d[np.abs(x) < 1e-9] = 0                      # echte Stille bleibt Stille
    wavfile.write(path, SR, np.clip(np.round(x * 32767 + d), -32768, 32767).astype(np.int16))
