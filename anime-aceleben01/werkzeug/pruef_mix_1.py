#!/usr/bin/env python3
"""Unabhaengige Pruefung 1 der Mischung von Teil 1 (aceleben01). Aendert nichts am Werkzeug und nichts in ton/.

Aufruf:  python3 werkzeug/pruef_mix_1.py <Ordner mit mix_teil1.wav und den Spuren aus --spuren>

Misst mit eigenem Code (nichts aus mische_ton.py):
- Format und Laenge gegen zeiten.json (30 Bilder je Sekunde)
- Lautheit nach BS.1770 (K-Filter aus den analogen Kennwerten neu gerechnet, im Frequenzbereich) und mit ffmpeg
- echte Spitze (vierfach ueber die FFT) und mit ffmpeg
- Spuren: Stimme + Geraeusche + Musik = Mischung? Stimm-Spur = stimme.wav mal weicher Gewinn?
- Stimme vorn: Mischung minus Stimm-Spur = Geraeusche. Abstand je 400-ms-Fenster, je Wort, je 100 ms
- Gleichanteil, Spruenge der Wellenform, Fluestersaetze
"""
import json
import math
import os
import re
import subprocess
import sys
import wave

import numpy as np

HIER = os.path.dirname(os.path.abspath(__file__))
PROJEKT = os.path.dirname(HIER)
ZEITEN = os.path.join(os.path.dirname(PROJEKT), 'anime_tusche_plus', 'code', 'film', 'aceleben01', 'daten', 'zeiten.json')
TON = os.path.join(PROJEKT, 'ton')
RATE = 48000
FLUESTER = [12, 17, 38, 42]


# ------------------------------------------------------------ Lesen
def lies_wav(pfad):
    """WAV (16 oder 24 bit) -> (float64 (n, Kanaele), Rate, Bits). Eigener Leser, ohne ffmpeg."""
    with wave.open(pfad, 'rb') as w:
        k, b, r, n = w.getnchannels(), w.getsampwidth(), w.getframerate(), w.getnframes()
        roh = w.readframes(n)
    if b == 3:
        a = np.frombuffer(roh, dtype=np.uint8).reshape(-1, 3).astype(np.int32)
        ganz = a[:, 0] | (a[:, 1] << 8) | (a[:, 2] << 16)
        ganz = np.where(ganz >= 1 << 23, ganz - (1 << 24), ganz)
        x = ganz / 8388608.0
    elif b == 2:
        x = np.frombuffer(roh, dtype='<i2') / 32768.0
    else:
        raise SystemExit('unbekannte Breite %d in %s' % (b, pfad))
    return x.reshape(-1, k).astype(np.float64), r, b * 8


def lies_zeiten():
    z = json.load(open(ZEITEN, encoding='utf8'))
    for s in z['saetze']:
        ws = s.get('woerter') or []
        if ws and s['start'] > 0.5 and max(w['e'] for w in ws) <= s['ende'] - s['start'] + 0.05:
            for w in ws:
                w['s'] += s['start']
                w['e'] += s['start']
    return z, {s['nr']: s for s in z['saetze']}


def nur_wort(w):
    return re.sub(r'[^a-z0-9äöüß]', '', str(w).lower())


def wort_start(satz, wort, vorkommen=1):
    """Eigene Suche: Wort beginnt mit dem Haken (k-tes Vorkommen). -> Zeit oder None"""
    ziel, k = nur_wort(wort), 0
    for w in satz['woerter']:
        if nur_wort(w['w']).startswith(ziel):
            k += 1
            if k == vorkommen:
                return w['s']
    for w in satz['woerter']:
        if ziel in nur_wort(w['w']):
            return w['s']
    return None


# ------------------------------------------------------------ BS.1770, eigener Bau
def k_antwort(freq):
    """Frequenzgang der K-Gewichtung bei 48 kHz. Biquads aus den analogen Kennwerten (Shelf 1681,97 Hz, +4 dB; Hochpass 38,14 Hz)."""
    def biquad_shelf(f0, g_db, q):
        k = math.tan(math.pi * f0 / RATE)
        vh = 10.0 ** (g_db / 20.0)
        vb = vh ** 0.4996667741545416
        a0 = 1.0 + k / q + k * k
        return ((vh + vb * k / q + k * k) / a0, 2.0 * (k * k - vh) / a0, (vh - vb * k / q + k * k) / a0), (1.0, 2.0 * (k * k - 1.0) / a0, (1.0 - k / q + k * k) / a0)

    def biquad_hp(f0, q):
        k = math.tan(math.pi * f0 / RATE)
        a0 = 1.0 + k / q + k * k
        return (1.0, -2.0, 1.0), (1.0, 2.0 * (k * k - 1.0) / a0, (1.0 - k / q + k * k) / a0)

    zinv = np.exp(-2j * np.pi * freq / RATE)
    h = np.ones(len(freq), dtype=complex)
    for b, a in (biquad_shelf(1681.974450955533, 3.999843853973347, 0.7071752369554196), biquad_hp(38.13547087602444, 0.5003270373238773)):
        h *= (b[0] + b[1] * zinv + b[2] * zinv ** 2) / (a[0] + a[1] * zinv + a[2] * zinv ** 2)
    return h


def k_filter(x):
    """K-gewichtet, im Frequenzbereich ueber das ganze Signal (mit 1 s Nullen am Ende gegen Umlauf)."""
    n = x.shape[0]
    m = n + RATE
    h = k_antwort(np.fft.rfftfreq(m, 1.0 / RATE))
    return np.stack([np.fft.irfft(np.fft.rfft(x[:, c], m) * h, m)[:n] for c in range(x.shape[1])], axis=1)


def lk(p):
    return -0.691 + 10.0 * np.log10(np.maximum(p, 1e-30))


def kumul(k):
    return np.concatenate(([0.0], np.cumsum((k * k).sum(axis=1))))


def lufs(k, spannen=None):
    """Integrierte Lautheit mit beiden Toren. spannen: nur Bloecke ganz in einer Spanne [(a, b)] (Abtastwerte)."""
    s = kumul(k)
    f, h = int(0.4 * RATE), int(0.1 * RATE)
    st = np.arange(0, k.shape[0] - f + 1, h)
    if spannen is not None:
        gut = np.zeros(len(st), bool)
        for a, b in spannen:
            gut |= (st >= a) & (st + f <= b)
        st = st[gut]
    p = (s[st + f] - s[st]) / f
    p = p[lk(p) > -70.0]
    if not len(p):
        return None
    p = p[lk(p) > lk(p.mean()) - 10.0]
    return float(lk(p.mean()))


def echte_spitze(x, fach=4):
    """Groesster Betrag nach `fach`-facher Ueberabtastung (FFT, in Stuecken mit Ueberlappung)."""
    st, rand, best = 1 << 18, 4096, 0.0
    for c in range(x.shape[1]):
        p = 0
        while p < x.shape[0]:
            a, b = max(0, p - rand), min(x.shape[0], p + st + rand)
            teil = x[a:b, c]
            m = len(teil)
            spek = np.fft.rfft(teil)
            gross = np.zeros(m * fach // 2 + 1, dtype=complex)
            gross[:len(spek)] = spek
            y = np.fft.irfft(gross, m * fach) * fach
            lo, hi = (p - a) * fach, min(m, p - a + st) * fach
            best = max(best, float(np.abs(y[lo:hi]).max()))
            p += st
    return 20 * math.log10(best)


def ffmpeg_ebur(pfad):
    aus = subprocess.run(['ffmpeg', '-nostdin', '-i', pfad, '-af', 'ebur128=peak=true:framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True).stderr
    t = aus[aus.rfind('Summary:'):]
    return float(re.search(r'I:\s*(-?[\d.]+) LUFS', t).group(1)), float(re.search(r'Peak:\s*(-?[\d.]+) dBFS', t).group(1)), float(re.search(r'LRA:\s*([\d.]+) LU', t).group(1))


def ffmpeg_loudnorm(pfad):
    aus = subprocess.run(['ffmpeg', '-nostdin', '-i', pfad, '-af', 'loudnorm=print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
    j = json.loads(aus[aus.rfind('{'):aus.rfind('}') + 1])
    return float(j['input_i']), float(j['input_tp'])


def spruenge(x, schwelle=0.02, faktor=12.0):
    """Stellen, an denen die Welle springt: Schritt > schwelle und > faktor mal der uebliche Schritt in der Umgebung (je 3 ms davor und danach)."""
    d = np.abs(np.diff(x, axis=0)).max(axis=1)
    kand = np.nonzero(d > schwelle)[0]
    aus = []
    for i in kand:
        lo, hi = max(0, i - 144), min(len(d), i + 145)
        um = np.concatenate((d[lo:max(lo, i - 2)], d[i + 3:hi]))
        if len(um) and d[i] > faktor * max(np.sqrt((um * um).mean()), 1e-9):
            aus.append((i + 1, float(d[i])))
    return aus


def zeit(s):
    return '%d:%05.2f' % (int(s // 60), s - 60 * int(s // 60))


def haupt():
    ordner = sys.argv[1]
    mixpfad = os.path.join(ordner, 'mix_teil1.wav')
    z, S = lies_zeiten()
    urteil = []

    def pruefe(name, gut, wert):
        urteil.append((name, gut, wert))
        print('%-8s %s: %s' % ('OK' if gut else 'MANGEL', name, wert))

    # ---- Format und Laenge
    mix, rate, bits = lies_wav(mixpfad)
    soll_bilder = int(math.floor(S[45]['start'] * 30 + 0.5))
    pruefe('Format', (rate, bits, mix.shape[1]) == (48000, 24, 2), '%d Hz, %d bit, %d Kanaele' % (rate, bits, mix.shape[1]))
    pruefe('Laenge = Bilder bis Satz 45', mix.shape[0] == soll_bilder * 1600,
           '%d Abtastwerte = %.4f Bilder, Soll %d Bilder (Satz 45 beginnt bei %.3f s = Bild %.2f)' % (mix.shape[0], mix.shape[0] / 1600.0, soll_bilder, S[45]['start'], S[45]['start'] * 30))
    n = mix.shape[0]

    # ---- Lautheit, Spitze
    kmix = k_filter(mix)
    l_eigen = lufs(kmix)
    l_ff, tp_ff, lra = ffmpeg_ebur(mixpfad)
    l_ln, tp_ln = ffmpeg_loudnorm(mixpfad)
    pruefe('Lautheit -14 LUFS +-0,5', abs(l_eigen + 14) <= 0.5 and abs(l_ff + 14) <= 0.5, 'eigen %.2f, ffmpeg ebur128 %.1f, ffmpeg loudnorm %.2f LUFS (LRA %.1f LU)' % (l_eigen, l_ff, l_ln, lra))
    tp4, tp8 = echte_spitze(mix, 4), echte_spitze(mix, 8)
    sp = 20 * math.log10(np.abs(mix).max())
    pruefe('Spitze hoechstens -1 dBFS', max(tp4, tp8, tp_ff, tp_ln) <= -1.0, 'Abtastwert %.2f, echt 4x %.2f, 8x %.2f, ffmpeg ebur128 %.1f, loudnorm %.2f dBFS' % (sp, tp4, tp8, tp_ff, tp_ln))

    # ---- Gleichanteil
    dc = mix.mean(axis=0)
    rms = math.sqrt((mix * mix).mean())
    f1 = RATE
    dc_fenster = max(abs(mix[i:i + f1].mean(axis=0)).max() for i in range(0, n - f1, f1))
    # Grenze: -60 dBFS (0,001). Darunter hoert man nichts und es kostet keinen Platz nach oben.
    pruefe('Kein Gleichanteil (unter -60 dBFS)', abs(dc).max() < 1e-3 and dc_fenster < 4e-3, 'Mittel L %.2e R %.2e = %.1f dBFS (RMS %.4f), groesstes 1-s-Mittel %.2e' % (
        dc[0], dc[1], 20 * math.log10(abs(dc).max() + 1e-12), rms, dc_fenster))
    print('         Anfang/Ende: erster Wert %.2e, letzter %.2e; L=R ueberall? %s (groesster Unterschied %.4f)' % (
        np.abs(mix[0]).max(), np.abs(mix[-1]).max(), bool(np.abs(mix[:, 0] - mix[:, 1]).max() == 0), np.abs(mix[:, 0] - mix[:, 1]).max()))

    # ---- Spuren
    spur = {}
    for name in ('stimme', 'geraeusche', 'musik'):
        p = os.path.join(ordner, 'mix_teil1_spur_%s.wav' % name)
        spur[name] = lies_wav(p)[0] if os.path.exists(p) else None
    if spur['stimme'] is None:
        print('Keine Spuren da (--spuren). Ende.')
        return
    rest = mix - spur['stimme'] - spur['geraeusche'] - spur['musik']
    pruefe('Spuren ergeben die Mischung', np.abs(rest).max() <= 2.5 / 8388608, 'groesste Abweichung %.2f Stufen (24 bit)' % (np.abs(rest).max() * 8388608))
    roh, r2, _ = lies_wav(os.path.join(TON, 'stimme.wav'))
    roh = roh[:, 0]
    m = min(len(roh), n)
    laut = np.abs(roh[:m]) > 0.02
    g = spur['stimme'][:m, 0][laut] / roh[:m][laut]
    gdb = 20 * np.log10(np.maximum(g, 1e-9))
    idx = np.nonzero(laut)[0]
    nah = np.diff(idx) <= 4
    schritt = np.abs(np.diff(gdb))[nah]
    pruefe('Stimm-Spur = stimme.wav mal weicher Gewinn', gdb.max() - gdb.min() < 6.0 and schritt.max() < 0.2 and np.abs(spur['stimme'][:, 0] - spur['stimme'][:, 1]).max() == 0,
           'Gewinn %.2f bis %.2f dB (Median %.2f), groesster Schritt zwischen nahen Werten %.3f dB, Stimme hinter dem Ende von stimme.wav: %.1e' % (
               gdb.min(), gdb.max(), np.median(gdb), schritt.max(), np.abs(spur['stimme'][m:]).max() if m < n else 0.0))
    print('         Stimme gedrueckt (Gewinn > 0,5 dB unter Median): %.2f %% der lauten Werte; > 2 dB: %.2f %%' % (
        100.0 * (gdb < np.median(gdb) - 0.5).mean(), 100.0 * (gdb < np.median(gdb) - 2.0).mean()))

    # ---- Stimme vorn
    stimme = spur['stimme']
    ger = mix - stimme                                                  # alles ausser der Stimme
    ks, kg = k_filter(stimme), k_filter(ger)
    ss, sg = kumul(ks), kumul(kg)
    woerter = [w for nr in range(1, 45) for w in S[nr]['woerter']]
    laute_saetze = [(int(S[nr]['start'] * RATE), int(S[nr]['ende'] * RATE)) for nr in range(1, 45) if nr not in FLUESTER]
    l_stimme = lufs(ks, laute_saetze)
    l_stimme_roh = lufs(k_filter(np.stack([roh, roh], axis=1)), laute_saetze)
    print('         Stimme: vor der Mischung %.2f LUFS, in der Mischung %.2f LUFS (laute Saetze, Stereo gemessen)' % (l_stimme_roh, l_stimme))
    for nr in FLUESTER:
        a, b = int(S[nr]['start'] * RATE), int(S[nr]['ende'] * RATE)
        pv, pg = lk((ss[b] - ss[a]) / (b - a)), lk((sg[b] - sg[a]) / (b - a))
        print('         Fluestersatz %d: Stimme %.1f LUFS (%.1f zur lauten Stimme), Geraeusche %.1f LUFS, Abstand %.1f dB' % (nr, pv, pv - l_stimme, pg, pv - pg))
    f, h = int(0.4 * RATE), 480
    st = np.arange(0, n - f + 1, h)
    mitte = (st + f / 2.0) / RATE
    pv, pg = lk((ss[st + f] - ss[st]) / f), lk((sg[st + f] - sg[st]) / f)
    pruefe('Alle Geraeusche zusammen <= Stimme -6 dB (jedes 400-ms-Fenster)', pg.max() - l_stimme <= -6.0, 'lautestes Fenster %.1f dB zur Stimme bei %s' % (pg.max() - l_stimme, zeit(mitte[np.argmax(pg)])))
    im_wort = np.zeros(len(st), bool)
    for w in woerter:
        im_wort |= (mitte >= w['s']) & (mitte <= w['e'])
    d = pv - pg
    eng = np.nonzero(im_wort & (d < 6.0))[0]
    print('         400-ms-Fenster mit Mitte in einem Wort: %d. Abstand < 6 dB: %d (%.2f %%). Kleinster %.1f dB bei %s' % (
        im_wort.sum(), len(eng), 100.0 * len(eng) / im_wort.sum(), d[im_wort].min(), zeit(mitte[im_wort][np.argmin(d[im_wort])])))
    # davon: wie leise ist die Stimme dort?
    if len(eng):
        gruppen, start = [], eng[0]
        for a, b in zip(eng, eng[1:]):
            if b - a > 5:
                gruppen.append((start, a))
                start = b
        gruppen.append((start, eng[-1]))
        for a, b in gruppen[:40]:
            i = a + int(np.argmin(d[a:b + 1]))
            print('           %s bis %s: kleinster Abstand %.1f dB, Stimme dort %.1f dB zur lauten Stimme, Geraeusch %.1f dB' % (zeit(mitte[a]), zeit(mitte[b]), d[i], pv[i] - l_stimme, pg[i] - l_stimme))
    gilt = im_wort & (pv > l_stimme - 18.0)
    pruefe('Stimme >= 6 dB ueber Geraeuschen (400-ms-Fenster, Stimme nicht leiser als -18 dB)', d[gilt].min() >= 6.0, 'kleinster Abstand %.1f dB bei %s; nicht gewertet %d Fenster' % (d[gilt].min(), zeit(mitte[gilt][np.argmin(d[gilt])]), int((im_wort & ~gilt).sum())))
    # je Wort
    werte = []
    for nr in range(1, 45):
        for w in S[nr]['woerter']:
            a, b = int(w['s'] * RATE), min(n, int(w['e'] * RATE))
            if b - a < 480:
                continue
            werte.append((lk((ss[b] - ss[a]) / (b - a)) - lk((sg[b] - sg[a]) / (b - a)), nr, w['w'], w['s'], lk((ss[b] - ss[a]) / (b - a)) - l_stimme))
    werte.sort()
    pruefe('Stimme >= 6 dB ueber Geraeuschen (jedes Wort)', werte[0][0] >= 6.0, '%d Woerter, kleinster Abstand %.1f dB; unter 6 dB: %d' % (len(werte), werte[0][0], sum(1 for x in werte if x[0] < 6.0)))
    for x in werte[:6]:
        print('           Satz %d "%s" bei %s: %.1f dB (Wort %.1f dB zur lauten Stimme)' % (x[1], x[2], zeit(x[3]), x[0], x[4]))
    # je 100 ms, ungewichtet, nur ganz in Woertern
    f1 = 4800
    es, eg = np.concatenate(([0.0], np.cumsum((stimme ** 2).sum(axis=1)))), np.concatenate(([0.0], np.cumsum((ger ** 2).sum(axis=1))))
    zahl = unter = 0
    schlimm = []
    for w in woerter:
        a, b = int(w['s'] * RATE), min(n, int(w['e'] * RATE))
        for p in range(a, b - f1 + 1, f1 // 2):
            v, q = 10 * math.log10(max(es[p + f1] - es[p], 1e-30)), 10 * math.log10(max(eg[p + f1] - eg[p], 1e-30))
            zahl += 1
            if v - q < 6.0:
                unter += 1
                schlimm.append((v - q, p / RATE, w['w']))
    schlimm.sort()
    print('         100-ms-Stuecke in Woertern (ungewichtet): %d, davon Abstand < 6 dB: %d (%.2f %%)%s' % (
        zahl, unter, 100.0 * unter / zahl, '' if not schlimm else '; schlimmste: ' + ', '.join('%s "%s" %.1f dB' % (zeit(t), w, v) for v, t, w in schlimm[:8])))

    # ---- Fluestersaetze: lautester Ton
    for nr in FLUESTER:
        gut = (mitte - 0.2 >= S[nr]['start']) & (mitte + 0.2 <= S[nr]['ende'])
        vor = (mitte >= S[nr]['start'] - 6.0) & (mitte < S[nr]['start'])
        print('         Fluestersatz %d (%s bis %s): lautestes Geraeusch-Fenster %.1f dB zur lauten Stimme (in den 6 s davor: %.1f), Spitze der Geraeusche %.1f dBFS' % (
            nr, zeit(S[nr]['start']), zeit(S[nr]['ende']), pg[gut].max() - l_stimme, pg[vor].max() - l_stimme,
            20 * math.log10(max(np.abs(ger[int(S[nr]['start'] * RATE):int(S[nr]['ende'] * RATE)]).max(), 1e-9))))
    schlimmster = max(pg[(mitte - 0.2 >= S[nr]['start']) & (mitte + 0.2 <= S[nr]['ende'])].max() - l_stimme for nr in FLUESTER)
    pruefe('Fluestersaetze 12, 17, 38, 42 ohne lauten Ton', schlimmster <= -20.0, 'lautestes Geraeusch-Fenster in einem Fluestersatz %.1f dB zur lauten Stimme' % schlimmster)

    # ---- Spruenge
    for name, sig in (('Mischung', mix), ('Geraeusche (Mischung minus Stimme)', ger), ('Stimm-Spur', stimme)):
        sp_ = spruenge(sig)
        print('         Spruenge in %s: %d%s' % (name, len(sp_), '' if not sp_ else ' z. B. ' + ', '.join('%s (%.3f)' % (zeit(i / RATE), v) for i, v in sorted(sp_, key=lambda x: -x[1])[:8])))
    json.dump({'spruenge_ger': [[int(i), float(v)] for i, v in spruenge(ger)], 'l_stimme': float(l_stimme)}, open(os.path.join(ordner, 'pruef_mix_1.json'), 'w'))
    print()
    print('Zusammen: %d Pruefungen, %d Maengel' % (len(urteil), sum(1 for u in urteil if not u[1])))


if __name__ == '__main__':
    haupt()
