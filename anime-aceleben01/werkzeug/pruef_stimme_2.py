#!/usr/bin/env python3
"""Pruefung Teil 2: Lautstaerke je Stueck/Satz, Fluestern, Spitzen, MP3, Wort-Einsaetze nach Pausen, Wortdauern.
Braucht pruef_stuecke.json aus pruef_stimme_1.py im Messordner (1. Argument)."""
import json, os, re, subprocess, sys, wave
import numpy as np

HIER = os.path.dirname(os.path.abspath(__file__))
PROJ = os.path.dirname(HIER)
WURZEL = os.path.dirname(PROJ)
DATEN = os.path.join(WURZEL, 'anime_tusche_plus/code/film/aceleben01/daten')
AUS = sys.argv[1]
R = 48000


def lies_wav(p):
    with wave.open(p, 'rb') as w:
        n = w.getnframes()
        roh = w.readframes(n)
    b = np.frombuffer(roh, dtype=np.uint8).reshape(-1, 3).astype(np.int32)
    v = b[:, 0] | (b[:, 1] << 8) | (b[:, 2] << 16)
    v = np.where(v >= 1 << 23, v - (1 << 24), v)
    return v.astype(np.float64) / (1 << 23)


def dbf(v):
    return 20 * np.log10(np.maximum(v, 1e-12))


WAV = os.path.join(PROJ, 'ton/stimme_teil1.wav')
x = lies_wav(WAV)
N = len(x)
Z = json.load(open(os.path.join(DATEN, 'zeiten.json'), encoding='utf8'))
S = Z['saetze']
P = json.load(open(os.path.join(AUS, 'pruef_stuecke.json')))
info = P['info']
satz_stueck = {int(k): v for k, v in P['satz_stueck'].items()}


def ebur(t0, t1):
    """integrierte Lautheit (LUFS) und True Peak ueber ffmpeg ebur128 fuer den Ausschnitt."""
    r = subprocess.run(['ffmpeg', '-nostdin', '-hide_banner', '-ss', '%.4f' % t0, '-t', '%.4f' % (t1 - t0), '-i', WAV,
                        '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True)
    t = r.stderr[r.stderr.rfind('Summary:'):]
    i = re.search(r'I:\s+(-?[\d.]+) LUFS', t)
    p = re.search(r'Peak:\s+(-?[\d.]+) dBFS', t)
    return (float(i.group(1)) if i else None), (float(p.group(1)) if p else None)


def rms_aktiv(t0, t1, schw=-50.0):
    """RMS (dBFS) nur ueber 10-ms-Fenster, die ueber der Schwelle liegen (= ohne Stille)."""
    a, b = int(t0 * R), int(t1 * R)
    seg = x[a:b]
    n = len(seg) // 480
    e = np.mean(seg[:n * 480].reshape(n, 480) ** 2, axis=1)
    akt = e[10 * np.log10(np.maximum(e, 1e-24)) > schw]
    return float(10 * np.log10(akt.mean())) if len(akt) else -200.0


# eigene K-gewichtete Messung (BS.1770-Vorfilter als Biquads, 400-ms-Bloecke, Tore) -> unabhaengig von ffmpeg
def biquad(v, b, a):
    y = np.zeros_like(v)
    x1 = x2 = y1 = y2 = 0.0
    b0, b1, b2 = b
    a1, a2 = a
    for i in range(len(v)):
        xi = v[i]
        yi = b0 * xi + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
        x2, x1, y2, y1 = x1, xi, y1, yi
        y[i] = yi
    return y


print('K-Filter rechnen ...')
k = biquad(x, (1.53512485958697, -2.69169618940638, 1.19839281085285), (-1.69065929318241, 0.73248077421585))
k = biquad(k, (1.0, -2.0, 1.0), (-1.99004745483398, 0.99007225036621))


def lufs_eigen(t0, t1):
    a, b = int(t0 * R), int(t1 * R)
    seg = k[a:b]
    bl, st = int(0.4 * R), int(0.1 * R)
    if len(seg) < bl:
        return None
    z = np.array([np.mean(seg[i:i + bl] ** 2) for i in range(0, len(seg) - bl + 1, st)])
    lu = -0.691 + 10 * np.log10(np.maximum(z, 1e-24))
    z = z[lu > -70]
    if not len(z):
        return None
    tor = -0.691 + 10 * np.log10(z.mean()) - 10
    z = z[(-0.691 + 10 * np.log10(z)) > tor]
    return float(-0.691 + 10 * np.log10(z.mean()))


print('\n== 4. Lautstaerke je Stueck ==')
print('Stueck | Saetze | Aufnahme | ebur128 I (LUFS) | eigene LUFS | RMS ohne Stille (dBFS) | True Peak | Abtast-Spitze')
zeilen = []
for i in info:
    t0, t1 = i['a'] / R, i['b'] / R
    I, tp = ebur(t0, t1)
    le = lufs_eigen(t0, t1)
    ra = rms_aktiv(t0, t1)
    sp = float(dbf(np.abs(x[i['a']:i['b']]).max()))
    nrn = sorted(n for n in satz_stueck if satz_stueck[n] == i['k'])
    rolle = '-R' in i['rid']
    zeilen.append({'k': i['k'], 'nrn': nrn, 'rid': i['rid'], 'I': I, 'le': le, 'ra': ra, 'tp': tp, 'sp': sp, 'rolle': rolle})
    print('%2d | %-8s | %-7s | %6s | %6s | %6.1f | %5s | %5.1f %s' % (i['k'] + 1, ('%d' % nrn[0]) if len(nrn) == 1 else '%d-%d' % (nrn[0], nrn[-1]), i['rid'],
          '-' if I is None else '%.1f' % I, '-' if le is None else '%.1f' % le, ra, '-' if tp is None else '%.1f' % tp, sp, 'ROLLE' if rolle else ''))
for name, f in (('ebur128', 'I'), ('eigene LUFS', 'le'), ('RMS ohne Stille', 'ra')):
    e = [z[f] for z in zeilen if not z['rolle'] and z[f] is not None]
    r = [z[f] for z in zeilen if z['rolle'] and z[f] is not None]
    alle = e + r
    print('%-16s Erzaehler: Mittel %.1f (min %.1f max %.1f) | Rollen: Mittel %.1f (min %.1f max %.1f) | Spanne alle %.1f dB' % (
        name, np.mean(e), min(e), max(e), np.mean(r), min(r), max(r), max(alle) - min(alle)))
med = float(np.median([z['le'] for z in zeilen if z['le'] is not None]))
print('Median (eigene LUFS) %.1f ; Stuecke mit mehr als 2 dB Abstand:' % med)
for z in zeilen:
    if z['le'] is not None and abs(z['le'] - med) > 2.0:
        print('   Stueck %d (Saetze %s, %s): %.1f LUFS = %+.1f dB' % (z['k'] + 1, z['nrn'], z['rid'], z['le'], z['le'] - med))
Ig, tpg = ebur(0, N / R)
print('Ganzer Teil 1: ebur128 I %.1f LUFS, True Peak %.1f dBFS, Abtast-Spitze %.2f dBFS' % (Ig, tpg, dbf(np.abs(x).max())))

print('\nLautstaerke je Satz (eigene LUFS bzw. RMS ohne Stille; kurze Saetze nur RMS)')
je = []
for s in S[:44]:
    le = lufs_eigen(s['start'] - 0.05, s['ende'] + 0.1)
    ra = rms_aktiv(s['start'], s['ende'])
    je.append((s['nr'], le, ra))
med_ra = float(np.median([j[2] for j in je]))
print('Median RMS ohne Stille: %.1f dBFS' % med_ra)
for nr, le, ra in je:
    marke = ''
    if abs(ra - med_ra) > 3:
        marke = '  <-- %+.1f dB zum Median' % (ra - med_ra)
    print('  Satz %2d %-6s: LUFS %6s | RMS %6.1f%s' % (nr, S[nr - 1].get('sprecher', 'erz'), '-' if le is None else '%.1f' % le, ra, marke))

# Fluester-Stellen: "Merk dir das." in 12, 17, 38 ; "Merk dir auch das." 42
print('\nFluester-Stellen ("Merk dir ...")')
for nr in (12, 17, 38, 42):
    s = S[nr - 1]
    idx = [i for i, w in enumerate(s['woerter']) if w['w'].startswith('Merk')]
    if not idx:
        print('  Satz %d: kein "Merk"' % nr)
        continue
    t0, t1 = s['woerter'][idx[0]]['s'], s['ende']
    ra = rms_aktiv(t0, t1)
    kk = k[int(t0 * R):int(t1 * R)]
    kl = -0.691 + 10 * np.log10(np.mean(kk ** 2))
    sp = float(dbf(np.abs(x[int(t0 * R):int(t1 * R)]).max()))
    # Rest des Stuecks ohne die Fluesterstelle
    st = info[satz_stueck[nr]]
    r0 = rms_aktiv(st['a'] / R, t0) if t0 - st['a'] / R > 0.5 else None
    print('  Satz %d: %.3f-%.3f s, RMS ohne Stille %.1f dBFS (K-gewichtet %.1f), Spitze %.1f dBFS | Median aller Saetze %.1f -> %+.1f dB | Rest desselben Stuecks davor: %s' % (
        nr, t0, t1, ra, kl, sp, med_ra, ra - med_ra, '-' if r0 is None else '%.1f dBFS (%+.1f dB)' % (r0, ra - r0)))

# Rauschteppich in den Pausen innerhalb der Stuecke (nach Verstaerkung)
print('\nGrundrauschen in Sprechpausen je Stueck (leiseste 10-ms-Fenster, 5. Perzentil / Median der Fenster unter -50)')
for i in info:
    seg = x[i['a']:i['b']]
    n = len(seg) // 480
    d = dbf(np.sqrt(np.mean(seg[:n * 480].reshape(n, 480) ** 2, axis=1)))
    leise = d[d < -50]
    print('  %2d %-7s Verst. %+5.1f dB: Fenster unter -50: %3d, Median %.1f dBFS, lautestes davon %.1f' % (i['k'] + 1, i['rid'], i['gain_db'], len(leise), np.median(leise) if len(leise) else float('nan'), leise.max() if len(leise) else float('nan')))

# MP3 gegen WAV
print('\n== MP3 zum Anhoeren ==')
mp3 = os.path.join(PROJ, 'ton/stimme_teil1.mp3')
pr = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_name,sample_rate,channels,bit_rate,duration', '-of', 'json', mp3], capture_output=True, text=True)
print(json.loads(pr.stdout)['streams'][0])
r = subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-i', mp3, '-ac', '1', '-ar', str(R), '-f', 'f64le', '-'], capture_output=True)
m = np.frombuffer(r.stdout, dtype='<f8')
n = min(len(m), N)
# Versatz per Kreuzkorrelation in einem Ausschnitt
a = x[R * 10:R * 20]
bb = m[R * 10 - 4800:R * 20 + 4800]
nn = 1 << 20
c = np.fft.irfft(np.fft.rfft(bb, nn) * np.conj(np.fft.rfft(a, nn)), nn)
L = int(np.argmax(c)) - 4800
print('MP3: %d Abtastwerte (%.3f s), Versatz gegen WAV %d Abtastwerte' % (len(m), len(m) / R, L))
mm = m[max(0, L):max(0, L) + N - abs(L)]
xx = x[:len(mm)] if L >= 0 else x[-L:-L + len(mm)]
kor = float(np.dot(mm, xx) / (np.linalg.norm(mm) * np.linalg.norm(xx)))
print('Korrelation MP3 <-> WAV ueber alles: %.5f ; Pegelverhaeltnis %.2f dB' % (kor, dbf(np.linalg.norm(mm) / np.linalg.norm(xx))))

# ------------------------------------------------------------------ Wort-Einsaetze nach Pausen
print('\n== Wortzeiten gegen den Ton: Woerter, vor denen eine Stille liegt ==')
f = 96
nfr = N // f
d2 = dbf(np.sqrt(np.mean(x[:nfr * f].reshape(nfr, f) ** 2, axis=1)))    # 2-ms-Fenster
laut = d2 > -50
# Einsaetze: laut nach >= 60 ms Stille ; Ausklaenge: letztes lautes vor >= 60 ms Stille
ein = [i for i in range(30, nfr) if laut[i] and not laut[i - 30:i].any()]
aus = [i + 1 for i in range(0, nfr - 30) if laut[i] and not laut[i + 1:i + 31].any()]
ein_t = np.array(ein) * f / R
aus_t = np.array(aus) * f / R
print('Einsaetze nach >=60 ms Stille im Ton: %d ; Ausklaenge: %d' % (len(ein_t), len(aus_t)))
# jedem Einsatz das naechstgelegene Wort (Start) zuordnen
alle_w = [(w['s'], w['e'], s['nr'], i, w['w'], len(s['woerter'])) for s in S[:44] for i, w in enumerate(s['woerter'])]
ws = np.array([w[0] for w in alle_w])
we = np.array([w[1] for w in alle_w])
abw_ein = []
for t in ein_t:
    j = int(np.argmin(np.abs(ws - t)))
    abw_ein.append((ws[j] - t, t, alle_w[j]))
abw_aus = []
for t in aus_t:
    j = int(np.argmin(np.abs(we - t)))
    abw_aus.append((we[j] - t, t, alle_w[j]))
print('Einsatz im Ton -> naechster Wortstart in zeiten.json: Abweichungen ueber 0,08 s:')
nn_ = 0
for dlt, t, w in abw_ein:
    if abs(dlt) > 0.08:
        nn_ += 1
        print('   Ton-Einsatz %.3f s | Satz %d Wort %d/%d "%s" Start %.3f (%+.3f s)%s' % (t, w[2], w[3] + 1, w[5], w[4], w[0], dlt, '  [Satzanfang]' if w[3] == 0 else ''))
print('   Anzahl: %d von %d ; Verteilung |Abw|: Median %.3f, 90%% %.3f, max %.3f' % (nn_, len(abw_ein), np.median(np.abs([a[0] for a in abw_ein])), np.percentile(np.abs([a[0] for a in abw_ein]), 90), max(abs(a[0]) for a in abw_ein)))
print('Ausklang im Ton -> naechstes Wortende in zeiten.json: Abweichungen ueber 0,08 s:')
nn_ = 0
for dlt, t, w in abw_aus:
    if abs(dlt) > 0.08:
        nn_ += 1
        print('   Ton-Ausklang %.3f s | Satz %d Wort %d/%d "%s" Ende %.3f (%+.3f s)%s' % (t, w[2], w[3] + 1, w[5], w[4], w[1], dlt, '  [Satzende]' if w[3] == w[5] - 1 else ''))
print('   Anzahl: %d von %d ; Verteilung |Abw|: Median %.3f, 90%% %.3f, max %.3f' % (nn_, len(abw_aus), np.median(np.abs([a[0] for a in abw_aus])), np.percentile(np.abs([a[0] for a in abw_aus]), 90), max(abs(a[0]) for a in abw_aus)))

# Woerter, deren Start mitten in einer Stille liegt (>= 40 ms still davor UND danach)
print('Woerter, deren Start in der Stille liegt (30 ms davor und 40 ms danach unter -50 dBFS):')
for s_, e_, nr, i, wt, n in alle_w:
    a = int(s_ * R)
    if a < 1440:
        continue
    p1 = dbf(np.sqrt(np.mean(x[a - 1440:a] ** 2)))
    p2 = dbf(np.sqrt(np.mean(x[a:a + 1920] ** 2)))
    if p1 < -50 and p2 < -50:
        # wann kommt der Ton?
        j = a
        while j < N - 96 and dbf(np.sqrt(np.mean(x[j:j + 96] ** 2))) < -50:
            j += 96
        print('   Satz %d Wort %d "%s": Start %.3f, Ton erst %.3f s spaeter' % (nr, i + 1, wt, s_, (j - a) / R))

# ------------------------------------------------------------------ Wortdauern
print('\n== 7. Auffaellige Wortdauern (Dauer = Start bis Start des naechsten Worts bzw. Wortende) ==')
kern = lambda w: re.sub(r'[^a-zäöüß0-9]', '', w.lower())
dat = []
for s in S[:44]:
    ws_ = s['woerter']
    for i, w in enumerate(ws_):
        dat.append((s['nr'], i, w['w'], w['e'] - w['s'], (ws_[i + 1]['s'] - w['s']) if i + 1 < len(ws_) else (w['e'] - w['s']), len(kern(w['w'])), i == len(ws_) - 1))
# Modell: Dauer ~ a + b*Buchstaben (Median-Fit ueber Verhaeltnisse)
bu = np.array([d[5] for d in dat], float)
du = np.array([d[3] for d in dat], float)
A = np.vstack([np.ones_like(bu), bu]).T
koef, *_ = np.linalg.lstsq(A, du, rcond=None)
print('Fit: Dauer = %.3f + %.3f * Buchstaben' % tuple(koef))
soll = A @ koef
verh = du / soll
print('laengste gegen Erwartung:')
for j in np.argsort(verh)[::-1][:14]:
    d = dat[j]
    print('   Satz %2d "%s": %.2f s (erwartet %.2f, x%.1f)%s' % (d[0], d[2], d[3], soll[j], verh[j], ' [Satzende]' if d[6] else ''))
print('kuerzeste gegen Erwartung (ab 4 Buchstaben):')
for j in np.argsort(verh)[:40]:
    d = dat[j]
    if d[5] >= 4:
        print('   Satz %2d "%s": %.2f s (erwartet %.2f, x%.2f)' % (d[0], d[2], d[3], soll[j], verh[j]))
print('Namen/Lautschrift:')
for nr, wt in [(7, 'Gol'), (7, 'D.'), (7, 'Roger'), (12, 'Portgas'), (12, 'D.'), (12, 'Ace'), (13, 'Garp'), (18, 'Sabo'), (29, 'Sake'), (25, 'Ruffy'), (20, 'Garp'), (20, 'Strohhut')]:
    for i, w in enumerate(S[nr - 1]['woerter']):
        if w['w'].startswith(wt):
            print('   Satz %2d %-10s %.3f-%.3f = %.2f s' % (nr, w['w'], w['s'], w['e'], w['e'] - w['s']))
            break
    else:
        print('   Satz %d: %s nicht da: %s' % (nr, wt, ' '.join(w['w'] for w in S[nr - 1]['woerter'])))
# Sprechtempo je Satz
print('Sprechtempo je Satz (Buchstaben je Sekunde), Ausreisser:')
tp = [(sum(len(kern(w['w'])) for w in s['woerter']) / (s['ende'] - s['start']), s['nr']) for s in S[:44]]
mt = np.median([t[0] for t in tp])
print('   Median %.1f ; langsamste: %s ; schnellste: %s' % (mt, [(n, round(t, 1)) for t, n in sorted(tp)[:4]], [(n, round(t, 1)) for t, n in sorted(tp)[-4:]]))
print('Teil 1: Sprechzeit %.1f s von %.1f s ; geschaetzt war %.1f s' % (sum(s['ende'] - s['start'] for s in S[:44]), S[43]['ende'], 0))
