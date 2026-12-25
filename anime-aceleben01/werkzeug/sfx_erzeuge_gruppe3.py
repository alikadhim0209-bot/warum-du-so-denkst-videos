#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
sfx_erzeuge_gruppe3.py  -  Geraeusche der Sammel-Gruppe 3 fuer den Film aceleben01.

Was das Skript macht:
  - Es liest die unveraenderten Originale aus ton/sfx/original/ (vidIQ-Sammlung, kostenlos).
  - Es schneidet, schichtet und filtert sie. Was die Sammlung nicht hat, erzeugt es selbst
    mit numpy (fester Seed je Ton, darum bei jedem Lauf dasselbe Ergebnis).
  - Es schreibt je Ton ton/sfx/<sound_id>.wav (48 kHz, 24 Bit, Spitze bei -3 dBFS).
  - Es misst jede Datei und schreibt ton/sfx/katalog_gruppe3.json.

Aufruf:  python3 werkzeug/sfx_erzeuge_gruppe3.py            (alle Toene)
         python3 werkzeug/sfx_erzeuge_gruppe3.py druckwelle  (nur diese Toene)
Braucht nur Python 3 und numpy. Kein Netz, kein ffmpeg.
"""
import json
import os
import struct
import sys

import numpy as np

SR = 48000
HIER = os.path.dirname(os.path.abspath(__file__))
SFX = os.path.normpath(os.path.join(HIER, '..', 'ton', 'sfx'))
ORIG = os.path.join(SFX, 'original')
KATALOG = os.path.join(SFX, 'katalog_gruppe3.json')
SKRIPT = 'werkzeug/sfx_erzeuge_gruppe3.py'
SPITZE_DB = -3.0

# ---------------------------------------------------------------- Dateien

_benutzt = []


def lies_wav(pfad):
    """Liest PCM-WAV (16/24/32 Bit oder Float). Gibt (Daten[n, kanaele], rate) zurueck."""
    with open(pfad, 'rb') as f:
        d = f.read()
    assert d[:4] == b'RIFF' and d[8:12] == b'WAVE', pfad
    pos, fmt, roh = 12, None, None
    while pos + 8 <= len(d):
        cid, groesse = d[pos:pos + 4], struct.unpack('<I', d[pos + 4:pos + 8])[0]
        inhalt = d[pos + 8:pos + 8 + groesse]
        if cid == b'fmt ':
            fmt = struct.unpack('<HHIIHH', inhalt[:16])
        elif cid == b'data':
            roh = inhalt
        pos += 8 + groesse + (groesse & 1)
    art, kan, rate, _, _, bits = fmt
    if art == 3:
        x = np.frombuffer(roh, dtype='<f4' if bits == 32 else '<f8').astype(np.float64)
    elif bits == 16:
        x = np.frombuffer(roh, dtype='<i2').astype(np.float64) / 32768.0
    elif bits == 24:
        b = np.frombuffer(roh[:len(roh) // 3 * 3], dtype=np.uint8).reshape(-1, 3).astype(np.int32)
        v = b[:, 0] | (b[:, 1] << 8) | (b[:, 2] << 16)
        v = np.where(v >= 1 << 23, v - (1 << 24), v)
        x = v.astype(np.float64) / 8388608.0
    elif bits == 32:
        x = np.frombuffer(roh, dtype='<i4').astype(np.float64) / 2147483648.0
    else:
        raise ValueError('WAV-Format nicht unterstuetzt: ' + pfad)
    x = x[:len(x) // kan * kan].reshape(-1, kan)
    return x, rate


def schreib_wav(pfad, x):
    """Schreibt 24-Bit-PCM, 48 kHz. x: [n] (mono) oder [n, 2] (stereo), Werte -1..1."""
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1:
        x = x[:, None]
    kan = x.shape[1]
    v = np.clip(np.round(x * 8388607.0), -8388608, 8388607).astype(np.int32).reshape(-1)
    b = np.empty((len(v), 3), dtype=np.uint8)
    b[:, 0] = v & 0xFF
    b[:, 1] = (v >> 8) & 0xFF
    b[:, 2] = (v >> 16) & 0xFF
    roh = b.tobytes()
    kopf = b'RIFF' + struct.pack('<I', 36 + len(roh)) + b'WAVE' + b'fmt ' + struct.pack(
        '<IHHIIHH', 16, 1, kan, SR, SR * kan * 3, kan * 3, 24) + b'data' + struct.pack('<I', len(roh))
    with open(pfad, 'wb') as f:
        f.write(kopf + roh)


def lade(sid, von=None, bis=None):
    """Original der Sammlung als Mono-Signal. von/bis in Sekunden."""
    x, rate = lies_wav(os.path.join(ORIG, sid + '.wav'))
    assert rate == SR, (sid, rate)
    if sid not in _benutzt:
        _benutzt.append(sid)
    m = x.mean(axis=1)
    a = 0 if von is None else int(round(von * SR))
    b = len(m) if bis is None else int(round(bis * SR))
    return m[a:b].copy()


# ---------------------------------------------------------------- Werkzeug

def db(v):
    return 20.0 * np.log10(max(float(v), 1e-12))


def lin(d):
    return 10.0 ** (d / 20.0)


def filt(x, hp=None, lp=None, n=3):
    """Filter ohne Phasenverschiebung (ueber FFT, Butterworth-Betrag). Mit Rand aus Nullen."""
    rand = int(0.08 * SR)
    y = np.concatenate([np.zeros(rand), x, np.zeros(rand)])
    X = np.fft.rfft(y)
    f = np.fft.rfftfreq(len(y), 1.0 / SR)
    f[0] = 1e-6
    H = np.ones_like(f)
    if hp:
        H *= 1.0 / np.sqrt(1.0 + (hp / f) ** (2 * n))
    if lp:
        H *= 1.0 / np.sqrt(1.0 + (f / lp) ** (2 * n))
    return np.fft.irfft(X * H, len(y))[rand:rand + len(x)]


def filt_kreis(x, hp=None, lp=None, n=3):
    """Wie filt, aber fuer Schleifen: das Signal gilt als Kreis (kein Rand)."""
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1.0 / SR)
    f[0] = 1e-6
    H = np.ones_like(f)
    if hp:
        H *= 1.0 / np.sqrt(1.0 + (hp / f) ** (2 * n))
    if lp:
        H *= 1.0 / np.sqrt(1.0 + (f / lp) ** (2 * n))
    return np.fft.irfft(X * H, len(x))


def umtasten(x, faktor):
    """faktor > 1: schneller und hoeher. faktor < 1: langsamer und tiefer."""
    if faktor > 1.0:
        x = filt(x, lp=0.45 * SR / faktor, n=6)
    n = int(len(x) / faktor)
    return np.interp(np.arange(n) * faktor, np.arange(len(x)), x)


def gleit_umtasten(x, f0, f1):
    """Tonhoehe gleitet von Faktor f0 nach f1."""
    pos, out = 0.0, []
    n_grob = int(len(x) / min(f0, f1)) + 8
    raten = np.linspace(f0, f1, n_grob)
    lage = np.concatenate([[0.0], np.cumsum(raten)[:-1]])
    lage = lage[lage < len(x) - 1]
    # Raten so strecken, dass genau das ganze Signal durchlaufen wird
    raten = np.linspace(f0, f1, len(lage))
    lage = np.concatenate([[0.0], np.cumsum(raten)[:-1]])
    lage = lage[lage < len(x) - 1]
    return np.interp(lage, np.arange(len(x)), x)


def blende(x, ein=0.003, aus=0.03):
    y = x.copy()
    a, b = int(ein * SR), int(aus * SR)
    if a > 0:
        a = min(a, len(y))
        y[:a] *= 0.5 - 0.5 * np.cos(np.pi * np.arange(a) / a)
    if b > 0:
        b = min(b, len(y))
        y[-b:] *= 0.5 + 0.5 * np.cos(np.pi * np.arange(b) / b)
    return y


def nspitze(x, ziel_db=0.0):
    return x * (lin(ziel_db) / max(np.abs(x).max(), 1e-12))


def nrms(x, ziel_db):
    return x * (lin(ziel_db) / max(np.sqrt(np.mean(x ** 2)), 1e-12))


def mische(dauer, teile):
    """teile: Liste (signal, start_s, pegel_db). Jedes Signal wird vorher auf Spitze 1 gesetzt."""
    n = int(round(dauer * SR))
    y = np.zeros(n)
    for sig, t, g in teile:
        s = nspitze(sig) * lin(g)
        a = int(round(t * SR))
        e = min(n, a + len(s))
        if e > a:
            y[a:e] += s[:e - a]
    return y


def kopf_weg(x, schwelle_db=-40.0, vorlauf=0.002):
    """Stille am Anfang entfernen: Start kurz vor dem ersten Wert ueber der Schwelle."""
    grenze = np.abs(x).max() * lin(schwelle_db)
    i = int(np.argmax(np.abs(x) > grenze))
    return x[max(0, i - int(vorlauf * SR)):]


def fertig(x, aus=0.03, ein=0.003):
    """Ereignis-Ton fertig machen: Kopf weg, Blenden, Spitze auf -3 dBFS."""
    x = x - np.mean(x)
    x = kopf_weg(x)
    return nspitze(blende(x, ein, aus), SPITZE_DB)


def huelle_exp(n, tau, anstieg=0.004):
    t = np.arange(n) / SR
    e = np.exp(-t / tau)
    a = int(anstieg * SR)
    if a > 0:
        e[:a] *= 0.5 - 0.5 * np.cos(np.pi * np.arange(a) / a)
    return e


def moden(dauer, freqs, taus, amps, rng=None):
    """Summe gedaempfter Sinus-Toene (klingender Koerper)."""
    t = np.arange(int(dauer * SR)) / SR
    y = np.zeros_like(t)
    for f, tau, a in zip(freqs, taus, amps):
        ph = 0.0 if rng is None else rng.uniform(0, 2 * np.pi)
        y += a * np.exp(-t / tau) * np.sin(2 * np.pi * f * t + ph)
    return y


def rausch_gleit(dauer, fc, okt, rng):
    """Rauschen, dessen Band-Mitte ueber die Zeit wandert. fc: Funktion Zeit -> Hz."""
    n = int(dauer * SR)
    N, hop = 2048, 512
    w = np.hanning(N)
    x = rng.standard_normal(n + 2 * N)
    y = np.zeros(len(x))
    norm = np.zeros(len(x))
    f = np.fft.rfftfreq(N, 1.0 / SR)
    f[0] = 1e-3
    for a in range(0, len(x) - N, hop):
        t = (a - N / 2) / SR
        mitte = fc(min(max(t, 0.0), dauer))
        maske = np.exp(-0.5 * (np.log2(f / mitte) / (okt / 2.0)) ** 2)
        y[a:a + N] += np.fft.irfft(np.fft.rfft(x[a:a + N] * w) * maske, N) * w
        norm[a:a + N] += w * w
    y /= np.maximum(norm, 1e-6)
    return y[N:N + n]


def stoss_folge(dauer, zeiten, pegel_db, laenge, tau, hp, lp, rng, anstieg=0.006):
    """Folge kurzer Rausch-Stoesse (Fluegel, Stoff, Flaggen)."""
    n = int(dauer * SR)
    y = np.zeros(n + int(laenge * SR) + 8)
    for t, g in zip(zeiten, pegel_db):
        m = int(laenge * SR)
        s = rng.standard_normal(m) * huelle_exp(m, tau, anstieg)
        a = int(t * SR)
        if 0 <= a < n:
            y[a:a + m] += s * lin(g)
    return filt(y[:n], hp=hp, lp=lp, n=2)


# ---------------------------------------------------------------- Schleifen

def ebne(x, staerke=0.6, fenster=0.8):
    """Macht den langsamen Pegelverlauf flacher (damit die Schleife nicht pumpt)."""
    w = int(fenster * SR)
    k = np.ones(w) / w
    p = np.convolve(np.pad(x ** 2, (w, w), mode='reflect'), k, mode='same')[w:-w]
    env = np.sqrt(np.maximum(p, 1e-12))
    g = (env / np.median(env)) ** (-staerke)
    return x * np.clip(g, 0.25, 4.0)


def verlaengere(x, n_ziel, xf=1.0, versatz=0.23):
    """Haengt das Signal (ab einem Versatz) mit weicher Blende an sich selbst, bis es lang genug ist."""
    k = int(xf * SR)
    t = np.linspace(0, np.pi / 2, k)
    y = x.copy()
    while len(y) < n_ziel:
        neu = x[int(versatz * len(x)):]
        y = np.concatenate([y[:-k], y[-k:] * np.cos(t) + neu[:k] * np.sin(t), neu[k:]])
    return y


def schleife(x, dauer, xf=1.2):
    """Nahtlose Schleife: das Stueck nach dem Ende wird in den Anfang geblendet."""
    L, k = int(round(dauer * SR)), int(xf * SR)
    x = verlaengere(x, L + k + 8)
    y = x[:L].copy()
    t = np.linspace(0, np.pi / 2, k)
    y[:k] = y[:k] * np.sin(t) + x[L:L + k] * np.cos(t)
    return y


def stereo_aus_schleife(m, versatz_s):
    """Aus einer Mono-Schleife wird Stereo: rechts dieselbe Schleife, im Kreis verschoben."""
    return np.stack([m, np.roll(m, int(versatz_s * SR))], axis=1)


def lege(y, sig, t, spitze_db, pan=0.0):
    """Legt ein Ereignis in eine Stereo-Schleife. pan -1 links .. +1 rechts. Laeuft im Kreis."""
    s = nspitze(sig) * lin(spitze_db)
    w = (pan + 1.0) * np.pi / 4.0
    idx = (int(round(t * SR)) + np.arange(len(s))) % len(y)
    np.add.at(y[:, 0], idx, s * np.cos(w))
    np.add.at(y[:, 1], idx, s * np.sin(w))


def atmo_fertig(y):
    y = y - y.mean(axis=0, keepdims=True)
    return y * (lin(SPITZE_DB) / np.abs(y).max())


# ---------------------------------------------------------------- Die Toene
# Jede Funktion gibt (signal, eintrag) zurueck. eintrag = Angaben fuer den Katalog.

def t_stoff_rohr_verrutscht():
    rng = np.random.default_rng(3001)
    stoff = filt(lade('foley-cloth-rustle-12317', 0.00, 0.34), hp=120)
    stoff = blende(stoff, 0.003, 0.06)
    # Eisenrohr rutscht: kurzes Schaben, dann ein kleiner dumpfer Eisen-Ton
    n = int(0.16 * SR)
    schab = filt(rng.standard_normal(n), hp=1500, lp=5000) * huelle_exp(n, 0.05, 0.02)
    ton = moden(0.30, [740, 1930, 3610], [0.09, 0.06, 0.04], [1.0, 0.5, 0.25], rng)
    rohr = np.zeros(int(0.42 * SR))
    rohr[:n] += 0.5 * nspitze(schab)
    a = int(0.10 * SR)
    rohr[a:a + len(ton)] += nspitze(ton)[:len(rohr) - a]
    y = mische(0.52, [(stoff, 0.0, 0.0), (rohr, 0.08, -11.0)])
    return fertig(y, aus=0.08), dict(
        quelle='vidiq:foley-cloth-rustle-12317 + erzeugt:' + SKRIPT + ' (Eisenrohr)',
        warum='Stoff: Sammlung „cloth rustle“, breites Rauschen ohne Ton, 0,34 s vom Anfang. '
              'Das Eisenrohr hat die Sammlung nicht (nur Klopfen auf ein Rohr). Darum erzeugt: kurzes Schaben '
              'und ein leiser, gedämpfter Eisen-Ton (740, 1930, 3610 Hz), 11 dB unter dem Stoff.',
        sicherheit='mittel')


def t_treffer_dumpf_staub():
    stoss = lade('foley-body-falling-11951', 0.0, 0.40)
    puff = filt(lade('fun-air-cannon-puff-0178', 0.0, 0.50), hp=300, lp=6000)
    puff = puff * huelle_exp(len(puff), 0.13, 0.012)
    y = mische(0.52, [(stoss, 0.0, 0.0), (puff, 0.02, -13.0)])
    return fertig(y, aus=0.10), dict(
        quelle='vidiq:foley-body-falling-11951 + vidiq:fun-air-cannon-puff-0178',
        warum='Treffer: „body falling“ ist ein einzelner dumpfer Schlag (Anschlag bei 0 ms, Schwerpunkt 88 Hz, '
              'in 0,2 s weg). Kein heller Knack, also kein Knochen-Ton. Staub: „air cannon puff“ ist ein Rausch-Stoß, '
              'hier ohne Bass, auf 0,45 s gekürzt, 13 dB leiser.',
        sicherheit='mittel')


def t_roger_ton_verweht():
    rng = np.random.default_rng(3003)
    d = 1.4
    t = np.arange(int(d * SR)) / SR
    # tiefer Schwellton, der ausduennt: der Grundton geht zuerst, die Obertoene wehen nach
    ton = (1.0 * np.exp(-t / 0.30) * np.sin(2 * np.pi * 58 * t)
           + 0.55 * np.exp(-t / 0.42) * np.sin(2 * np.pi * 87 * t * (1 + 0.004 * t))
           + 0.30 * np.exp(-t / 0.55) * np.sin(2 * np.pi * 116 * t * (1 + 0.010 * t)))
    ton *= 1.0 + 0.15 * np.sin(2 * np.pi * 5.5 * t) * (t / d)
    # Windstoss: Band wandert nach oben, schwillt an und verweht
    wind = rausch_gleit(d, lambda s: 380.0 * 2.0 ** (1.9 * s / d), 1.3, rng)
    env = np.minimum(t / 0.40, 1.0) ** 1.5 * np.exp(-np.maximum(t - 0.40, 0) / 0.33)
    wind = nspitze(wind * (0.12 + 0.88 * env))
    y = nspitze(ton) * 1.0 + wind * 0.75
    return fertig(y, aus=0.35, ein=0.006), dict(
        quelle='erzeugt:' + SKRIPT,
        warum='Sammlung hat keinen Ton, der in Wind übergeht. Erzeugt: tiefer Ton (58, 87, 116 Hz) klingt in 0,5 s ab, '
              'dazu ein Windstoß, dessen Band von 380 auf 1400 Hz wandert, Höhepunkt bei 0,4 s. Kein Schlag, kein Schrei.',
        sicherheit='mittel',
        hinweis='Die Tonhöhe des eigentlichen roger_ton (andere Gruppe) kenne ich nicht. Weicht sie stark von 58 Hz ab, '
                'hier die Grundfrequenz anpassen.')


def t_welle_strand_vorhang():
    rng = np.random.default_rng(3004)
    welle = filt(lade('nature-beach-foam-retreat-0717', 1.75, 4.35), hp=70, lp=3500)
    welle = blende(welle, 0.015, 0.9)
    n = len(welle)
    t = np.arange(n) / SR
    # Vorhang: weiches, tiefes Stoff-Wehen in zwei Schueben
    vor = filt(rng.standard_normal(n), hp=200, lp=1200, n=2)
    schub = np.exp(-0.5 * ((t - 0.35) / 0.16) ** 2) + 0.7 * np.exp(-0.5 * ((t - 1.0) / 0.22) ** 2)
    vor *= schub * (1.0 + 0.35 * np.sin(2 * np.pi * 7.0 * t + 0.6))
    y = mische(n / SR, [(welle, 0.0, 0.0), (vor, 0.0, -9.0)])
    return fertig(y, aus=0.5, ein=0.015), dict(
        quelle='vidiq:nature-beach-foam-retreat-0717 + erzeugt:' + SKRIPT + ' (Vorhang)',
        warum='Welle: „beach foam retreat“ ist genau das Auslaufen einer Welle. Genommen ist das Stück, in dem der Pegel '
              'fällt und der Schaum heller wird (1,75 bis 4,35 s). Über 3,5 kHz abgesenkt: von innen gehört. '
              'Vorhang: nicht in der Sammlung, erzeugt als weiches Stoff-Wehen (200 bis 1200 Hz), 9 dB leiser.',
        sicherheit='mittel')


def _wisch_basis():
    return blende(lade('whoosh-low-air-displacement-0126', 0.0, 0.96), 0.008, 0.09)


def t_wisch_schub():
    return fertig(_wisch_basis(), aus=0.05, ein=0.004), dict(
        quelle='vidiq:whoosh-low-air-displacement-0126',
        warum='„low air displacement“: reiner Luft-Wisch ohne Anschlag. 0,96 s, Höhepunkt bei 0,5 s, also genau auf der '
              'Szenengrenze (Versatz −0,45 s). Schwerpunkt 550 Hz, kein Nachhall. Passt zu „trocken, kurz“.',
        sicherheit='hoch',
        hinweis='Varianten liegen als eigene Dateien daneben: wisch_schub__hoch, __runter (Tonhöhe gleitet), '
                '__links, __rechts (Stereo, wandert zur Seite).')


def varianten_wisch():
    b = _wisch_basis()
    aus = {}
    aus['hoch'] = fertig(gleit_umtasten(b, 0.82, 1.30), aus=0.05, ein=0.004)
    aus['runter'] = fertig(gleit_umtasten(b, 1.25, 0.80), aus=0.05, ein=0.004)
    m = fertig(b, aus=0.05, ein=0.004)
    lauf = np.linspace(0.0, 1.0, len(m))
    for name, vz in (('links', -1.0), ('rechts', 1.0)):
        w = (vz * 0.85 * lauf + 1.0) * np.pi / 4.0
        st = np.stack([m * np.cos(w), m * np.sin(w)], axis=1)
        aus[name] = st * (lin(SPITZE_DB) / np.abs(st).max())
    return aus


def t_kraehen_auffliegen():
    rng = np.random.default_rng(3006)
    ruf1 = lade('nature-crow-caw-0782', 0.00, 0.78)
    ruf3 = umtasten(lade('nature-crow-caw-0782', 1.67, 2.44), 1.06)
    d = 1.7
    fl = np.zeros(int(d * SR))
    # drei Voegel, jeder mit eigener Schlagfolge (6 bis 7,5 Schlaege je Sekunde), sie werden leiser
    for start, rate, zahl, g0 in ((0.00, 6.3, 9, 0.0), (0.07, 7.4, 10, -2.0), (0.19, 6.8, 8, -3.0)):
        zeiten, pegel, t = [], [], start
        for i in range(zahl):
            zeiten.append(t)
            pegel.append(g0 - 1.6 * i)
            t += (1.0 / rate) * rng.uniform(0.88, 1.12)
        fl += stoss_folge(d, zeiten, pegel, 0.085, 0.024, 180, 2200, rng, anstieg=0.010)
    y = mische(d, [(ruf1, 0.04, 0.0), (ruf3, 0.80, -4.0), (fl, 0.0, -6.0)])
    y = filt(y, lp=6500, n=2)
    return fertig(y, aus=0.25), dict(
        quelle='vidiq:nature-crow-caw-0782 + erzeugt:' + SKRIPT + ' (Flügel)',
        warum='Krächzen: „crow caw“, zwei der drei Rufe (je 0,75 s, tonhaltig um 600 bis 750 Hz). '
              'Flügel: Die Treffer „crow wings flapping“ passen in der Messung nicht (11831 ist gleichmäßiges Rauschen '
              'ohne Schläge, 11832 hat tonhaltige Stöße alle 0,5 s, das sind eher Rufe). Darum Flügelschlag erzeugt: '
              'drei Vögel, 6 bis 7,5 dumpfe Luftschläge je Sekunde, werden leiser. Über 6,5 kHz abgesenkt: mittlere Entfernung.',
        sicherheit='mittel')


def t_wald_baumhaus():
    d = 8.0
    bett = filt_kreis(schleife(ebne(lade('nature-autumn-woodland-rustle-0760'), 0.7), d, 1.2), hp=90, lp=5000, n=2)
    y = stereo_aus_schleife(nrms(bett, -24.0), 3.1)
    kr1 = filt(lade('nature-crow-caw-0782', 0.84, 1.60), lp=2200, n=2)
    kr2 = filt(lade('nature-crow-caw-0782', 0.00, 0.78), lp=1800, n=2)
    lege(y, blende(kr1, 0.02, 0.15), 2.3, -24.0, pan=-0.45)
    lege(y, blende(kr2, 0.02, 0.15), 5.9, -28.0, pan=0.5)
    seil = lade('foley-rope-creak-12452', 0.0, 1.45)
    lege(y, blende(seil, 0.03, 0.12), 3.55, -17.0, pan=0.25)
    lege(y, blende(seil[:int(0.62 * SR)], 0.03, 0.15), 6.85, -21.0, pan=0.2)
    return atmo_fertig(y), dict(
        quelle='vidiq:nature-autumn-woodland-rustle-0760 + vidiq:nature-crow-caw-0782 + vidiq:foley-rope-creak-12452',
        warum='Bett: „autumn woodland rustle“, gleichmäßiges Laub-Rauschen ohne Einzelereignis, Schwerpunkt 1,1 kHz. '
              'Ruhig, keine Insekten, keine Affen. Darin zwei ferne Krähen (gedämpft, 24 und 28 dB unter Vollpegel) '
              'und zweimal das Seil („rope creak“, tonhaltiges Knarren um 950 Hz). 8,0 s, Naht überblendet.',
        sicherheit='mittel',
        hinweis='wald_berg (andere Gruppe) kenne ich nicht. Klingt der Wechsel B01 → B03 fremd, das Bett von wald_berg '
                'nehmen und nur Krähen und Seil von hier darüberlegen.')


def t_fuesse_aufsetzen_erde():
    s1 = umtasten(lade('foley-footsteps-on-dirt-11429', 0.04, 0.24), 1.18)
    s2 = umtasten(lade('foley-footsteps-on-dirt-11429', 0.89, 1.08), 1.18)
    y = mische(0.46, [(blende(s1, 0.006, 0.03), 0.0, 0.0), (blende(s2, 0.006, 0.03), 0.075, -3.0)])
    y = filt(y, hp=80, lp=3200, n=2)
    return fertig(y, aus=0.06, ein=0.006), dict(
        quelle='vidiq:foley-footsteps-on-dirt-11429',
        warum='„footsteps on dirt“: klar getrennte Schritte auf Erde, je 0,15 s, Schwerpunkt 500 Hz. '
              'Zwei Schritte 75 ms nacheinander (zwei Füße), 18 % höher umgetastet (klein, leicht), '
              'Höhen über 3,2 kHz abgesenkt und weicher Anstieg: sanft.',
        sicherheit='mittel')


def t_blaetterwirbel():
    wirbel = lade('whoosh-swirling-autumn-leaves-whoosh-outward-14001')
    laub = lade('nature-leaf-rustle-11966', 0.20, 1.40)
    t = np.arange(len(laub)) / SR
    laub = laub * np.minimum(t / 0.18, 1.0) * np.exp(-np.maximum(t - 0.35, 0) / 0.38)
    y = mische(1.28, [(wirbel, 0.0, 0.0), (laub, 0.0, -7.0)])
    return fertig(y, aus=0.2), dict(
        quelle='vidiq:whoosh-swirling-autumn-leaves-whoosh-outward-14001 + vidiq:nature-leaf-rustle-11966',
        warum='„swirling autumn leaves whoosh“ trifft die Beschreibung im Namen, 1,26 s, Höhepunkt bei 0,4 s. '
              'In der Messung ist es ein mittiger Wisch (500 bis 2000 Hz). Darum liegt helles Laub-Rascheln '
              '(„leaf rustle“, 2 bis 8 kHz) 7 dB leiser darüber.',
        sicherheit='hoch')


def _blech(rng, zahl):
    """Leises Blech-Klappern: ein paar kurze Schlaege auf duennes Blech."""
    d = 0.12 * zahl + 0.3
    y = np.zeros(int(d * SR))
    t = 0.0
    fr = np.sort(rng.uniform(600, 5200, 6))
    for i in range(zahl):
        ta = moden(0.25, fr * rng.uniform(0.985, 1.015, 6), rng.uniform(0.025, 0.08, 6),
                   rng.uniform(0.4, 1.0, 6), rng)
        kl = filt(rng.standard_normal(int(0.004 * SR)), hp=1500)
        ta[:len(kl)] += 0.6 * nspitze(kl)
        a = int(t * SR)
        y[a:a + len(ta)] += ta[:len(y) - a] * lin(-3.0 * i * rng.uniform(0.5, 1.2))
        t += rng.uniform(0.05, 0.12)
    return y


def t_muellberg_abend():
    rng = np.random.default_rng(3010)
    d = 10.0
    wind = filt_kreis(schleife(ebne(lade('nature-desert-wind-0725'), 0.75), d, 1.5), hp=70, n=2)
    y = stereo_aus_schleife(nrms(wind, -24.0), 4.3)
    lege(y, _blech(rng, 3), 1.6, -19.0, pan=0.35)
    lege(y, _blech(rng, 4), 4.9, -17.0, pan=-0.3)
    lege(y, _blech(rng, 2), 7.7, -21.0, pan=0.5)
    p1 = filt(lade('foley-paper-rustle-11698', 1.70, 2.70), hp=800)
    p2 = filt(lade('foley-paper-rustle-11698', 0.28, 0.92), hp=800)
    lege(y, blende(p1, 0.05, 0.2), 3.0, -21.0, pan=0.6)
    lege(y, blende(p2, 0.05, 0.2), 8.3, -23.0, pan=-0.55)
    k1 = filt(lade('nature-crow-caw-0782', 0.00, 0.78), lp=2000, n=2)
    k2 = filt(lade('nature-crow-caw-0782', 1.67, 2.44), lp=1700, n=2)
    lege(y, blende(k1, 0.02, 0.15), 6.2, -25.0, pan=-0.6)
    lege(y, blende(k2, 0.02, 0.15), 0.9, -28.0, pan=0.4)
    return atmo_fertig(y), dict(
        quelle='vidiq:nature-desert-wind-0725 + vidiq:foley-paper-rustle-11698 + vidiq:nature-crow-caw-0782 + erzeugt:'
               + SKRIPT + ' (Blech)',
        warum='Bett: „desert wind“, kahler Wind ohne Laub und ohne Wasser, Schwerpunkt 900 Hz, Pegelbogen geglättet. '
              'Darin: zwei ferne Krähen (gedämpft), zweimal Papier („paper rustle“, nur Höhen, leise) und dreimal '
              'leises Blech-Klappern. Blech hat die Sammlung nicht („scrap metal“, „tin can rattle“: keine Treffer), '
              'darum erzeugt. Kein Feuer. 10,0 s, Naht überblendet.',
        sicherheit='mittel')


def t_sake_eingiessen():
    x = filt(lade('foley-water-trickle-cup-01', 0.0, 1.72), hp=150)
    return fertig(x, aus=0.22, ein=0.005), dict(
        quelle='vidiq:foley-water-trickle-cup-01',
        warum='„water trickle cup“: dünner Strahl in ein kleines Gefäß. Hell (Schwerpunkt 5 kHz), viele kleine Perl-Spitzen, '
              'gleichmäßig, beginnt sofort. Die ersten 1,7 s. Passt zu einer kleinen Schale, nah.',
        sicherheit='hoch')


def t_druckwelle():
    stoss = blende(lade('boom-double-low-thump-0176', 0.0, 0.40), 0.001, 0.06)
    luft = umtasten(lade('whoosh-low-air-displacement-0126'), 0.62)[:int(1.28 * SR)]
    luft = blende(luft, 0.01, 0.45)
    y = mische(1.34, [(stoss, 0.0, 0.0), (luft, 0.03, -5.0)])
    return fertig(y, aus=0.25), dict(
        quelle='vidiq:boom-double-low-thump-0176 + vidiq:whoosh-low-air-displacement-0126',
        warum='Stoß: der erste Schlag aus „double low thump“ (Anschlag bei 0 ms, Schwerpunkt 135 Hz). '
              'Luft: „low air displacement“, auf 62 % Tempo umgetastet (tiefer, 1,3 s lang), setzt 30 ms nach dem Stoß ein '
              'und klingt aus. Zusammen: tiefer Stoß, dann dehnt sich die Luft aus.',
        sicherheit='mittel')


def t_boot_klein_knarrt():
    wasser = lade('nature-water-against-boat-hull-0716', 2.40, 4.85)
    knarr = umtasten(lade('foley-rope-creak-12452', 0.0, 1.45), 0.70)
    knarr = blende(filt(knarr, lp=3200, n=2), 0.03, 0.2)
    y = mische(2.45, [(blende(wasser, 0.01, 0.4), 0.0, 0.0), (knarr, 0.22, -7.0)])
    return fertig(y, aus=0.35, ein=0.01), dict(
        quelle='vidiq:nature-water-against-boat-hull-0716 + vidiq:foley-rope-creak-12452',
        warum='Wasser: „water against boat hull“, genau Wasser am Rumpf. Stück mit einem tiefen Schwappen und dem hellen '
              'Ablaufen danach. Knarren: Die Sammlung hat kein Holz-Knarren eines Boots, nur „rope creak“. '
              'Das ist tonhaltiges Knarren; hier 30 % langsamer und tiefer, damit es nach Holz und Tauwerk klingt.',
        sicherheit='mittel',
        hinweis='Das Knarren ist ein tiefer gestelltes Seil-Knarren, kein aufgenommenes Bootsholz. Beim Abhören prüfen.')


def t_papier_knistert():
    x = lade('foley-paper-rustle-7120', 0.19, 0.99)
    return fertig(filt(x, hp=150), aus=0.08), dict(
        quelle='vidiq:foley-paper-rustle-7120',
        warum='„paper rustle“: unregelmäßiges Knistern, Schwerpunkt 1,3 kHz, kein Reißen. Genommen ist der dichte Teil '
              '(0,19 bis 0,99 s) mit dem lautesten Knick in der Mitte. Nah und trocken.',
        sicherheit='hoch')


def t_wind_welle_bug():
    wind = lade('nature-wind-gust-11972', 0.30, 3.10)
    welle = lade('nature-wave-crash-11760', 0.50, 3.30)
    y = mische(2.8, [(blende(welle, 0.01, 0.8), 0.0, 0.0), (blende(wind, 0.01, 0.8), 0.0, -4.0)])
    return fertig(y, aus=0.6, ein=0.01), dict(
        quelle='vidiq:nature-wave-crash-11760 + vidiq:nature-wind-gust-11972',
        warum='Wind: „wind gust“ mit eigenem Anschwellen (Höhepunkt nach 0,9 s), also „frischt auf“. '
              'Welle: „wave crash“, breites Rauschen, schwillt in 0,5 s an und läuft über 2 s aus. '
              'Beide Höhepunkte liegen zusammen bei 0,6 bis 1,0 s. Schluss-Ton von Teil 1, darum 2,8 s mit langem Ausklang.',
        sicherheit='mittel',
        hinweis='Die Welle ist eine brechende Welle, kein harter Schlag an Holz. Für den Schluss von Teil 1 gewollt weich.')


def t_saebel_durch_flamme():
    klinge = lade('whoosh-thin-blade-of-air-0108')
    flamme = filt(lade('nature-fire-whoosh-12604', 0.42, 1.25), hp=60)
    zisch = lade('nature-campfire-crackle-burst-0791', 0.0, 0.6)
    zisch = zisch * huelle_exp(len(zisch), 0.16, 0.03)
    y = mische(0.98, [(klinge, 0.0, 0.0), (blende(flamme, 0.02, 0.3), 0.10, -2.0), (zisch, 0.12, -10.0)])
    return fertig(y, aus=0.2), dict(
        quelle='vidiq:whoosh-thin-blade-of-air-0108 + vidiq:nature-fire-whoosh-12604 + vidiq:nature-campfire-crackle-burst-0791',
        warum='Säbel: „thin blade of air“, heller Luft-Zisch, 0,49 s, ohne Metall-Klang und ohne Treffer. '
              'Flamme: der Stoß aus „fire whoosh“ (0,8 s) setzt 0,1 s später ein, dazu ein helles Zischen. '
              'Kein Aufschlag, kein Schnitt-Geräusch.',
        sicherheit='mittel')


def t_papier_verbrennt():
    zuend = filt(lade('nature-fire-whoosh-12604', 0.50, 1.20), hp=200)
    knack = lade('nature-fire-crackling-7320', 0.0, 1.55)
    # die Knackser sind sehr spitz: etwas einebnen, damit nicht nur der erste zaehlt
    knack = np.sign(knack) * np.abs(knack / np.abs(knack).max()) ** 0.6
    papier = lade('foley-paper-crumpling-6221', 0.24, 1.50)
    papier = papier * np.exp(-np.arange(len(papier)) / SR / 0.6)
    y = mische(1.58, [(blende(zuend, 0.01, 0.3), 0.0, -5.0), (knack, 0.03, 0.0), (papier, 0.05, -9.0)])
    return fertig(y, aus=0.35), dict(
        quelle='vidiq:nature-fire-crackling-7320 + vidiq:nature-fire-whoosh-12604 + vidiq:foley-paper-crumpling-6221',
        warum='Knistern: „fire crackling“, einzelne spitze Knackser (20 in 4 s). Aufflammen: „fire whoosh“ ohne Bass '
              '(kleine Flamme), 5 dB leiser. Papier: „paper crumpling“, leise darunter, klingt aus: das Blatt rollt sich ein.',
        sicherheit='mittel')


def t_schritt_schwer_fels():
    stein = umtasten(lade('foley-footstep-on-stone-11949'), 0.85)
    nass = filt(lade('nature-puddle-splash-0742', 0.0, 0.42), hp=400)
    nass = nass * huelle_exp(len(nass), 0.09, 0.004)
    y = mische(0.46, [(stein, 0.0, 0.0), (nass, 0.008, -9.0)])
    return fertig(y, aus=0.08), dict(
        quelle='vidiq:foley-footstep-on-stone-11949 + vidiq:nature-puddle-splash-0742',
        warum='Schritt: „footstep on stone“, ein einzelner dumpfer Tritt (Schwerpunkt 130 Hz), 15 % tiefer umgetastet: schwer. '
              'Nass: der Anfang von „puddle splash“, auf 0,3 s gekürzt, ohne Bass, 9 dB leiser.',
        sicherheit='mittel')


def t_feuerwand_hoch():
    fauch = lade('nature-fire-whoosh-12603')
    zisch = lade('nature-campfire-crackle-burst-0791')
    prassel = lade('nature-fire-crackling-7320', 0.25, 2.85)
    prassel = np.sign(prassel) * np.abs(prassel / np.abs(prassel).max()) ** 0.6
    y = mische(2.9, [(fauch, 0.0, 0.0), (blende(zisch, 0.05, 0.6), 0.12, -11.0),
                     (blende(prassel, 0.25, 0.6), 0.45, -8.0)])
    return fertig(y, aus=0.6), dict(
        quelle='vidiq:nature-fire-whoosh-12603 + vidiq:nature-fire-crackling-7320 + vidiq:nature-campfire-crackle-burst-0791',
        warum='Fauchen: „fire whoosh“, sofort da, 1,1 s laut und sehr tief (Schwerpunkt 94 Hz), also ein großes Feuer. '
              'Dazu helles Zischen. Ab 0,45 s Prasseln („fire crackling“, einzelne Knackser), das bis 2,9 s weiterläuft.',
        sicherheit='hoch')


def t_schnarcher_abwehr():
    schnarch = blende(lade('reaction-snoring-12441', 0.09, 0.57), 0.004, 0.06)
    stoss = umtasten(lade('foley-body-falling-11951', 0.0, 0.36), 1.12)
    y = mische(0.80, [(schnarch, 0.0, 0.0), (stoss, 0.47, 0.0)])
    return fertig(y, aus=0.06), dict(
        quelle='vidiq:reaction-snoring-12441 + vidiq:foley-body-falling-11951',
        warum='Schnarcher: „snoring“, der erste Zug, sehr tief (80 Hz), nach 0,47 s abgeschnitten. '
              'Direkt danach der dumpfe Stoß („body falling“, 12 % höher als in A01). Zusammen 0,8 s.',
        sicherheit='mittel')


def t_netz_nass_hoch():
    platsch = lade('foley-pond-water-quick-splash-2080', 0.0, 0.62)
    rinn = lade('foley-pouring-liquid-into-liquid-16073', 0.0, 1.75)
    rinn = rinn * lin(np.linspace(0.0, -14.0, len(rinn)))
    tropf = lade('foley-water-in-bathtub-last-few-drops-2083')
    y = mische(2.3, [(blende(platsch, 0.002, 0.2), 0.0, -3.0), (blende(rinn, 0.03, 0.3), 0.06, 0.0),
                     (tropf, 1.02, -7.0)])
    return fertig(y, aus=0.15), dict(
        quelle='vidiq:foley-pouring-liquid-into-liquid-16073 + vidiq:foley-pond-water-quick-splash-2080 + '
               'vidiq:foley-water-in-bathtub-last-few-drops-2083',
        warum='Das Netz selbst hat die Sammlung nicht. Gebaut aus Wasser: kurzer Platsch beim Auftauchen („quick splash“), '
              'Wasser rinnt ins Wasser zurück und wird dünner („pouring liquid into liquid“), am Ende einzelne Tropfen '
              '(„last few drops“).',
        sicherheit='mittel')


def t_stiefel_viele_planken():
    br = 'foley-footsteps-across-a-wooden-bridge-12627'
    st = 'foley-hollow-footsteps-on-a-wooden-dock-6206'
    B = [lade(br, 0.68, 0.86), lade(br, 1.36, 1.58), lade(br, 1.93, 2.09), lade(br, 2.35, 2.57), lade(br, 2.99, 3.14)]
    D = [lade(st, 0.79, 1.10), lade(st, 2.09, 2.50), lade(st, 2.73, 3.05)]
    f = lambda s: blende(s, 0.002, 0.04)
    plan = [(f(B[1]), 0.00, 0.0), (f(D[0]), 0.06, -3.0), (f(B[0]), 0.13, -4.0), (f(D[1]), 0.21, -2.0),
            (f(B[3]), 0.27, -1.0), (f(B[2]), 0.36, -5.0), (f(D[2]), 0.44, -3.0), (f(B[4]), 0.52, -6.0),
            (f(umtasten(B[1], 0.93)), 0.60, -4.0), (f(umtasten(D[0], 1.06)), 0.70, -7.0)]
    y = filt(mische(1.1, plan), hp=60)
    return fertig(y, aus=0.12), dict(
        quelle='vidiq:foley-footsteps-across-a-wooden-bridge-12627 + vidiq:foley-hollow-footsteps-on-a-wooden-dock-6206',
        warum='Zehn einzelne Tritte auf Holz aus zwei Aufnahmen („wooden bridge“, „hollow wooden dock“), dicht versetzt '
              '(alle 60 bis 100 ms), der letzte bei 0,7 s. Klingt nach mehreren Leuten, die herantreten und stehen bleiben. '
              '„footsteps on wood 7015“ fiel durch: Energie fast nur unter 20 Hz.',
        sicherheit='mittel')


def t_wind_legt_sich():
    wind = lade('nature-wind-gust-11971', 0.40, 1.90)
    t = np.arange(len(wind)) / SR
    wind = wind * np.exp(-np.maximum(t - 0.10, 0.0) / 0.36)
    return fertig(wind, aus=0.3, ein=0.006), dict(
        quelle='vidiq:nature-wind-gust-11971',
        warum='„wind gust“: gleichmäßiger Wind ohne Böen-Spitze (Pegel über 3 s auf ±1 dB gleich). '
              'Hier mit fallender Hüllkurve: 0,1 s voll, dann in 1,2 s um 30 dB leiser. Der Wind legt sich.',
        sicherheit='mittel',
        hinweis='Der Ton ist nur der abklingende Wind. Das Absenken der Atmo um 3 dB macht die Mischung.')


def t_kauen_schmatzen():
    x = lade('reaction-closed-mouth-chewing-12557', 0.03, 1.26)
    return fertig(x, aus=0.04), dict(
        quelle='vidiq:reaction-closed-mouth-chewing-12557',
        warum='„closed mouth chewing“: drei Kau-Bewegungen in 1,2 s (bei 0,1, 0,6 und 1,1 s), feuchte helle Klicks, '
              'dazwischen Stille. Kauen passt sicher.',
        sicherheit='mittel',
        hinweis='Der Name sagt „mit geschlossenem Mund“. Ob es nach Schmatzen klingt, kann ich nicht hören. '
                '„eating smacking“, „lip smack“, „munching“ haben in der Sammlung keine Treffer.')


def t_frucht_rollt():
    rng = np.random.default_rng(3026)
    d = 1.75
    n = int(d * SR)
    t = np.arange(n) / SR
    # Die Frucht wird langsamer: Umdrehungen je Sekunde von 7 auf 2, bei 1,55 s bleibt sie liegen
    stopp = 1.55
    u = np.clip(1.0 - t / stopp, 0.0, 1.0)
    dreh = 2.0 + 5.0 * u ** 0.8
    phase = 2 * np.pi * np.cumsum(dreh) / SR
    roll = filt(rng.standard_normal(n), hp=90, lp=700, n=2)
    roll *= (0.55 + 0.45 * np.sin(phase)) * (0.25 + 0.75 * u ** 0.7) * (t < stopp)
    # Holzboden schwingt mit
    holz = moden(0.12, [170, 310, 520], [0.030, 0.022, 0.015], [1.0, 0.6, 0.35])
    roll = np.convolve(roll, holz / np.abs(holz).sum())[:n]
    # Fugen zwischen den Planken: dumpfes Tock, die Abstaende werden groesser
    weg = np.cumsum(dreh * (t < stopp)) / SR
    tock = np.zeros(n)
    for k in np.arange(0.9, weg[-1], 1.25):
        a = int(np.argmax(weg >= k))
        s = moden(0.09, [150, 380, 910], [0.028, 0.016, 0.008], [1.0, 0.5, 0.2])
        kl = filt(rng.standard_normal(int(0.003 * SR)), hp=800, lp=4000)
        s[:len(kl)] += 0.35 * nspitze(kl)
        staerke = 0.45 + 0.55 * u[a]
        e = min(n, a + len(s))
        tock[a:e] += staerke * nspitze(s)[:e - a]
    y = nspitze(roll) + 0.6 * nspitze(tock)
    return fertig(y, aus=0.15, ein=0.005), dict(
        quelle='erzeugt:' + SKRIPT,
        warum='Die Sammlung hat kein Rollen auf Holz („ball rolling wood“, „marble rolling“: keine Treffer; '
              '„wooden wheel rolling pass“ ist ein Rad). Erzeugt: tiefes Roll-Rauschen (90 bis 700 Hz), das im Takt der '
              'Umdrehung schwankt und von 7 auf 2 Umdrehungen je Sekunde langsamer wird, dazu ein dumpfes Tock an jeder '
              'Plankenfuge. Bei 1,55 s bleibt die Frucht liegen.',
        sicherheit='mittel')


def t_hand_auf_schulter():
    x = lade('foley-cloth-rustle-12317', 0.325, 0.81)
    y = x + 0.6 * filt(x, lp=200, n=2)
    return fertig(filt(y, hp=40), aus=0.10), dict(
        quelle='vidiq:foley-cloth-rustle-12317',
        warum='Der mittlere Teil von „cloth rustle“ (ab 0,33 s): dort liegt ein dumpfer Schlag im Stoff '
              '(Schwerpunkt 170 bis 390 Hz, 10 dB über dem Rascheln davor). Die Tiefen unter 200 Hz sind angehoben: schwer.',
        sicherheit='mittel')


def t_wind_mantel_flattert():
    rng = np.random.default_rng(3028)
    d = 1.5
    wind = lade('nature-wind-gust-11971', 1.20, 2.70)
    t = np.arange(len(wind)) / SR
    wind = wind * (0.7 + 0.3 * np.sin(np.pi * t / d))
    zeiten = [0.015, 0.21, 0.37, 0.60, 0.78, 0.93, 1.16]
    pegel = [0.0, -3.0, -1.0, -4.0, -2.0, -5.0, -6.0]
    schlag = stoss_folge(d, zeiten, pegel, 0.20, 0.055, 120, 1400, rng, anstieg=0.006)
    knall = stoss_folge(d, [z + 0.004 for z in zeiten], [p - 2.0 for p in pegel], 0.03, 0.006, 1800, 5000, rng,
                        anstieg=0.001)
    y = mische(d, [(schlag, 0.0, 0.0), (knall, 0.0, -13.0), (wind, 0.0, -7.0)])
    return fertig(y, aus=0.25), dict(
        quelle='erzeugt:' + SKRIPT + ' (Mantel) + vidiq:nature-wind-gust-11971',
        warum='Flatternden Stoff hat die Sammlung nicht („coat flapping“, „flag flapping“, „sail flapping“, '
              '„cloth flapping“: keine Treffer). Erzeugt: sieben dumpfe Stoff-Schläge (120 bis 1400 Hz) in ungleichem '
              'Abstand, etwa fünf je Sekunde, jeder mit kleinem hellem Knall. Darunter Wind aus der Sammlung („wind gust“).',
        sicherheit='mittel')


def t_schritte_sand_stopp():
    q = 'foley-sand-footsteps-0605'
    s = [lade(q, 0.00, 0.29), lade(q, 0.60, 0.89), lade(q, 1.20, 1.49), lade(q, 1.80, 2.09)]
    f = lambda v: blende(v, 0.002, 0.03)
    y = mische(0.84, [(f(s[0]), 0.0, 0.0), (f(umtasten(s[1], 0.90)), 0.14, -3.0),
                      (f(s[2]), 0.36, -1.0), (f(umtasten(s[3], 0.90)), 0.50, -4.0)])
    return fertig(y, aus=0.05), dict(
        quelle='vidiq:foley-sand-footsteps-0605',
        warum='„sand footsteps“: jeder Schritt hat einen dumpfen Tritt und danach helles Rieseln (bis 7 kHz), '
              'das ist Sand. Vier Schritte: Person 1 bei 0 und 0,36 s, Person 2 (10 % tiefer, leiser) bei 0,14 und 0,50 s. '
              'Danach Stille: Sie stehen.',
        sicherheit='hoch')


def _zettel_basis():
    return lade('ding-single-glockenspiel-chime-15074', 0.097, 1.42)


def t_zettel_ton():
    return fertig(_zettel_basis(), aus=0.15, ein=0.002), dict(
        quelle='vidiq:ding-single-glockenspiel-chime-15074',
        warum='„single glockenspiel chime“: ein einzelner reiner Ton bei 2975 Hz, ein Anschlag, klingt in 1,3 s gleichmäßig aus. '
              'Hell und klein wie eine Spieluhr. Die 0,1 s Stille am Anfang sind weg.',
        sicherheit='hoch',
        hinweis='Die Variante „bruechig“ für I03 liegt als zettel_ton__bruechig.wav daneben.')


def variante_zettel_bruechig():
    rng = np.random.default_rng(3030)
    x = _zettel_basis()
    n = len(x)
    t = np.arange(n) / SR
    # bruechig: der Ton flackert unregelmaessig und setzt zweimal kurz fast aus
    flack = filt(rng.standard_normal(n), lp=13, n=2)
    flack = flack / np.abs(flack).max()
    g = 0.62 + 0.38 * flack
    for mitte in (0.33, 0.71):
        g *= 1.0 - 0.8 * np.exp(-0.5 * ((t - mitte) / 0.022) ** 2)
    g[:int(0.05 * SR)] = 1.0 - (1.0 - g[:int(0.05 * SR)]) * np.linspace(0, 1, int(0.05 * SR))
    y = nspitze(x * g)
    # feines Glimmen: sehr leise, kurze hohe Tupfer
    glimm = np.zeros(n)
    for _ in range(26):
        a = int(rng.uniform(0.06, 1.15) * SR)
        m = int(rng.uniform(0.012, 0.03) * SR)
        f = rng.uniform(5200, 9500)
        s = np.sin(2 * np.pi * f * np.arange(m) / SR) * np.hanning(m) * rng.uniform(0.3, 1.0)
        glimm[a:a + m] += s[:n - a]
    y = y + lin(-22.0) * nspitze(glimm)
    return fertig(y, aus=0.15, ein=0.002)


def t_sog_gross_verschluckt():
    sog = umtasten(lade('whoosh-reverse-suction-14672'), 0.93)
    n = len(sog)
    grollen = lade('boom-explosive-impact-01')[::-1]
    grollen = umtasten(grollen, len(grollen) / n)[:n]
    grollen = np.pad(grollen, (0, n - len(grollen)))
    y = nspitze(grollen) + lin(-3.0) * nspitze(sog)
    # ploetzliches Ende: in 12 ms weg
    y = blende(y, 0.004, 0.012)
    y = kopf_weg(y - y.mean())
    return nspitze(blende(y, 0.004, 0.0), SPITZE_DB), dict(
        quelle='vidiq:whoosh-reverse-suction-14672 + vidiq:boom-explosive-impact-01',
        warum='„reverse suction“: helles Einsaugen, wird über 1,9 s lauter und bricht am Höhepunkt ab. '
              'Für „groß“ fehlt ihm der Bass (fast alles über 2 kHz). Darum liegt darunter „explosive impact“ rückwärts: '
              'ein tiefes Grollen, das anschwillt statt abklingt. Beide enden im selben Moment, in 12 ms. Danach nichts.',
        sicherheit='mittel')


def t_ketten_einrasten():
    schloss = lade('click-lever-lock-slow-action-13454', 0.03, 0.47)
    k1 = lade('foley-heavy-metal-rods-clanking-15807', 0.00, 0.25)
    k2 = lade('foley-heavy-metal-rods-clanking-15807', 0.64, 0.86)
    dumpf = lade('foley-dull-metallic-thud-14246')
    y = mische(0.72, [(schloss, 0.0, 0.0), (blende(k1, 0.001, 0.05), 0.018, -4.0),
                      (blende(k2, 0.001, 0.05), 0.268, -4.0), (dumpf, 0.018, -6.0),
                      (umtasten(dumpf, 0.94), 0.268, -6.0)])
    return fertig(y, aus=0.10), dict(
        quelle='vidiq:click-lever-lock-slow-action-13454 + vidiq:foley-heavy-metal-rods-clanking-15807 + '
               'vidiq:foley-dull-metallic-thud-14246',
        warum='Handschellen hat die Sammlung nicht („handcuffs“, „shackles“: keine Treffer). Gebaut aus Eisen: '
              'zwei Klicks eines Hebel-Schlosses im Abstand von 0,25 s („lever lock“), auf jedem ein Schlag schwerer '
              'Eisenstangen („heavy metal rods clanking“) und ein dumpfer Eisen-Körper („dull metallic thud“). '
              'Zweimal Klack, zusammen 0,7 s.',
        sicherheit='mittel')


def _flaggen(d, rng):
    """Viele Flaggen im Wind, als Kreis gebaut (Ereignisse laufen ueber die Naht)."""
    n = int(d * SR)
    y = np.zeros((n, 2))
    for i in range(6):
        rate = rng.uniform(3.4, 6.2)
        pan = rng.uniform(-0.9, 0.9)
        staerke = rng.uniform(-6.0, 0.0)
        phase = rng.uniform(0, 2 * np.pi)
        zahl = int(round(rate * d))
        m = np.zeros(n)
        for k in range(zahl):
            t = (k + rng.uniform(-0.18, 0.18)) * d / zahl
            boe = 0.5 + 0.5 * np.sin(2 * np.pi * t / d * (1 + i % 2) + phase)   # ganze Wellen je Schleife
            g = staerke - 9.0 * (1.0 - boe) + rng.uniform(-2.0, 2.0)
            ln = int(0.11 * SR)
            s = rng.standard_normal(ln) * huelle_exp(ln, rng.uniform(0.022, 0.04), 0.004) * lin(g)
            idx = (int(t * SR) + np.arange(ln)) % n
            np.add.at(m, idx, s)
        m = filt_kreis(m, hp=250, lp=3000, n=2)
        w = (pan + 1.0) * np.pi / 4.0
        y[:, 0] += m * np.cos(w)
        y[:, 1] += m * np.sin(w)
    return y


def t_marineford_platz():
    rng = np.random.default_rng(3033)
    d = 12.0
    wind = filt_kreis(schleife(ebne(lade('nature-wind-under-bridge-0728'), 0.7), d, 1.5), hp=70, n=2)
    y = stereo_aus_schleife(nrms(wind, -24.0), 5.2)
    meer = filt_kreis(schleife(ebne(lade('nature-ocean-waves-0711'), 0.4), d, 1.5), hp=60, lp=900, n=2)
    y += stereo_aus_schleife(nrms(meer, -31.0), 2.7)
    menge = filt_kreis(schleife(lade('reaction-crowd-murmur-7291'), d, 1.5), hp=150, lp=1800, n=2)
    y += stereo_aus_schleife(nrms(menge, -34.0), 6.4)
    fl = _flaggen(d, rng)
    y += fl * (lin(-30.0) / np.sqrt(np.mean(fl ** 2)))
    return atmo_fertig(y), dict(
        quelle='vidiq:nature-wind-under-bridge-0728 + vidiq:nature-ocean-waves-0711 + vidiq:reaction-crowd-murmur-7291 + '
               'erzeugt:' + SKRIPT + ' (Flaggen)',
        warum='Wind: „wind under bridge“, weiter hohler Wind, geglättet. Meer fern: „ocean waves“, nur unter 900 Hz, '
              '7 dB unter dem Wind. Menge: „crowd murmur“, echtes Stimmen-Gemurmel ohne Wörter, gedämpft und 10 dB unter '
              'dem Wind, also eine große Menge, die fast still ist. Flaggen hat die Sammlung nicht: sechs Flaggen erzeugt, '
              'jede mit eigenem Takt (3,4 bis 6,2 Schläge je Sekunde), im Stereobild verteilt. 12,0 s, Naht überblendet.',
        sicherheit='mittel',
        hinweis='Die Menge ist bewusst kaum zu hören. Soll sie ganz still sein, reicht es, sie hier wegzulassen.')


def t_pfeifen_fall():
    rng = np.random.default_rng(3034)
    d = 1.75
    n = int(d * SR)
    t = np.arange(n) / SR
    f = 1900.0 * (520.0 / 1900.0) ** (t / 1.65)
    f *= 1.0 + 0.004 * np.sin(2 * np.pi * 9.0 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR
    pfeif = np.sin(ph) + 0.12 * np.sin(2 * ph) + 0.05 * np.sin(3 * ph)
    laut = lin(-12.0 + 12.0 * np.minimum(t / 1.35, 1.0))            # es kommt naeher
    pfeif *= laut
    luft = rausch_gleit(d, lambda s: 1.3 * 1900.0 * (520.0 / 1900.0) ** (s / 1.65), 1.0, rng)
    luft = nspitze(luft) * laut
    wucht = filt(rng.standard_normal(n), hp=55, lp=220, n=2)
    wucht = nspitze(wucht) * (t / d) ** 2
    y = nspitze(pfeif) + 0.42 * luft + 0.5 * wucht
    return fertig(y, aus=0.10, ein=0.012), dict(
        quelle='erzeugt:' + SKRIPT,
        warum='Die Treffer der Sammlung passen nicht: „descending whistle whoosh 16290“ steigt in der Messung erst '
              '(1955 → 2405 Hz) und bleibt dann auf 1300 Hz stehen. „fluttering whistle drop“ und „wobbly falling whistle“ '
              'fallen zwar, sind aber Trickfilm-Töne (Familie fun, flattern und wackeln). Erzeugt: Pfeifton fällt stetig '
              'von 1900 auf 520 Hz, wird 12 dB lauter (kommt näher), dazu Fahrtwind und ein tiefes Grollen für das große Schiff.',
        sicherheit='mittel')


def t_ketten_atem_stockend():
    a1 = lade('reaction-quick-breaths-one-repetition-3468')
    a2 = umtasten(lade('reaction-quick-breaths-one-repetition-3468', 0.0, 0.46), 1.06)
    aus = lade('reaction-held-breath-release-0298')
    kette1 = lade('foley-chains-rattle-11941', 0.0, 0.52)
    kette2 = lade('foley-chains-rattle-11941', 0.04, 0.42)
    watte = filt(lade('boom-cannon-fire-13977', 0.0, 2.25), lp=180, n=4)
    y = mische(2.3, [(a1, 0.0, 0.0), (blende(a2, 0.004, 0.05), 0.80, -3.0), (aus, 1.30, -2.0),
                     (kette1, 0.36, -12.0), (blende(kette2, 0.002, 0.06), 1.58, -15.0),
                     (blende(watte, 0.3, 0.6), 0.0, -15.0)])
    return fertig(y, aus=0.15, ein=0.004), dict(
        quelle='vidiq:reaction-quick-breaths-one-repetition-3468 + vidiq:reaction-held-breath-release-0298 + '
               'vidiq:foley-chains-rattle-11941 + vidiq:boom-cannon-fire-13977',
        warum='Atem: aus echten Atem-Aufnahmen gebaut, nichts künstlich. Zwei kurze Atemzüge mit Pause dazwischen '
              '(„quick breaths“, bei 0 und 0,8 s), dann ein gepresstes Ausatmen („held breath release“, ab 1,3 s). '
              'Alle drei sind Rauschen ohne Stimmton, darum weder Mann noch Frau zu erkennen. Ketten: „chains rattle“, '
              '12 und 15 dB leiser. Schlacht wie durch Watte: „cannon fire“ nur unter 180 Hz, 15 dB leiser.',
        sicherheit='niedrig',
        hinweis='Bitte abhören. „shaky breathing male“, „sobbing breath“, „shaky breath“ haben keine Treffer. '
                '„heavy breathing 15263“ ist ein langer Atemzug mit Stimme (150 Hz), nicht stockend. '
                'Ob die drei Atem-Stücke zusammen nach einem weinenden jungen Mann klingen, kann ich nicht hören.')


def _asche(d, rng, je_s=3.0):
    """Fallende Asche: sehr feine, seltene, helle Tupfer. Als Kreis gebaut."""
    n = int(d * SR)
    y = np.zeros((n, 2))
    for _ in range(int(d * je_s)):
        ln = int(rng.uniform(0.0015, 0.004) * SR)
        s = rng.standard_normal(ln) * np.hanning(ln) * lin(rng.uniform(-12.0, 0.0))
        idx = (int(rng.uniform(0, d) * SR) + np.arange(ln)) % n
        w = (rng.uniform(-0.8, 0.8) + 1.0) * np.pi / 4.0
        np.add.at(y[:, 0], idx, s * np.cos(w))
        np.add.at(y[:, 1], idx, s * np.sin(w))
    y[:, 0] = filt_kreis(y[:, 0], hp=3000, lp=9000, n=2)
    y[:, 1] = filt_kreis(y[:, 1], hp=3000, lp=9000, n=2)
    return y


def t_ruinen_glut_schlacht():
    rng = np.random.default_rng(3036)
    d = 8.0
    glut = filt_kreis(schleife(lade('nature-smoldering-embers-ambience-foreground-13505'), d, 1.2), hp=80, n=2)
    y = stereo_aus_schleife(nrms(glut, -25.0), 2.9)
    wind = filt_kreis(schleife(ebne(lade('nature-desert-wind-0725'), 0.75), d, 1.2), hp=70, lp=1200, n=2)
    y += stereo_aus_schleife(nrms(wind, -30.0), 3.7)
    kn1 = lade('nature-fire-crackling-7320', 0.25, 3.95)
    kn2 = lade('nature-fire-crackling-7320', 1.00, 3.90)
    lege(y, blende(kn1, 0.05, 0.2), 0.35, -13.0, pan=-0.3)
    lege(y, blende(kn2, 0.05, 0.2), 4.55, -15.0, pan=0.35)
    a = _asche(d, rng, je_s=4.0)
    y += a * (lin(-28.0) / np.abs(a).max())
    # Schlacht, sehr fern und sehr leise
    kan = filt(lade('boom-cannon-fire-13977', 0.0, 2.6), lp=300, n=3)
    lege(y, blende(kan, 0.03, 0.9), 1.15, -21.0, pan=0.5)
    lege(y, blende(umtasten(kan, 0.88)[:int(2.4 * SR)], 0.03, 0.9), 5.35, -24.0, pan=-0.5)
    klinge = filt(lade('foley-swords-clashing-12172'), hp=500, lp=3000, n=2)
    lege(y, klinge, 3.10, -31.0, pan=0.4)
    lege(y, klinge, 3.27, -37.0, pan=-0.2)          # Echo
    lege(y, umtasten(klinge, 1.07), 6.70, -33.0, pan=-0.45)
    ruf = filt(lade('reaction-team-victory-shout-in-unison-13280', 0.10, 1.60), hp=200, lp=1200, n=2)
    lege(y, blende(ruf, 0.2, 0.5), 2.35, -31.0, pan=-0.35)
    return atmo_fertig(y), dict(
        quelle='vidiq:nature-smoldering-embers-ambience-foreground-13505 + vidiq:nature-fire-crackling-7320 + '
               'vidiq:nature-desert-wind-0725 + vidiq:boom-cannon-fire-13977 + vidiq:foley-swords-clashing-12172 + '
               'vidiq:reaction-team-victory-shout-in-unison-13280 + erzeugt:' + SKRIPT + ' (Asche)',
        warum='Glut: „smoldering embers ambience“ ist in der Messung ein gleichmäßiges Schwelen ohne Knackser. '
              'Die Knackser kommen aus „fire crackling“ (einzelne Spitzen), 10 dB leiser. Dazu gedämpfter Wind und feine '
              'Asche (erzeugt). Darunter sehr leise die Schlacht: zwei dumpfe Kanonen (nur unter 300 Hz), drei Klingen '
              '(28 bis 34 dB unter Vollpegel) und ein ferner Ruf einer Gruppe ohne Wörter (nur 200 bis 1200 Hz). '
              'Keine Schmerzschreie. 8,0 s, Naht überblendet.',
        sicherheit='mittel',
        hinweis='Eigener Bau, weil ruinen_glut und schlacht_fern von anderen Gruppen kommen. Die Tonliste erlaubt auch, '
                'diese beiden zu mischen. Klingt der Wechsel zu ruinen_glut (I03) fremd, besser so mischen.')


def t_wind_asche_still():
    rng = np.random.default_rng(3037)
    d = 8.0
    wind = filt_kreis(schleife(ebne(lade('nature-canyon-rim-low-breeze-2542'), 0.8), d, 1.5), hp=60, lp=1400, n=2)
    y = stereo_aus_schleife(nrms(wind, -24.0), 3.3)
    a = _asche(d, rng, je_s=2.5)
    y += a * (lin(-30.0) / np.abs(a).max())
    return atmo_fertig(y), dict(
        quelle='vidiq:nature-canyon-rim-low-breeze-2542 + erzeugt:' + SKRIPT + ' (Asche)',
        warum='„canyon rim low breeze“: schwacher, gleichmäßiger Wind an einem leeren Ort, keine Ereignisse '
              '(Kurtosis 3, keine Spitzen). Über 1,4 kHz abgesenkt und geglättet: weich und leer. Darin feine Asche: '
              '2 bis 3 winzige helle Tupfer je Sekunde, 21 dB unter dem Wind. Keine Glut, keine Schlacht, nie ganz still. '
              '8,0 s, Naht überblendet.',
        sicherheit='mittel',
        hinweis='Die Datei ist wie alle auf −3 dBFS gesetzt. Leise wird sie erst durch den Plan-Pegel −32 dB.')


def t_stoff_sinkt_weich():
    gleit = lade('foley-fabric-slide-7539')
    sink = filt(umtasten(gleit, 0.62), lp=1500, n=2)
    y = mische(1.02, [(blende(gleit, 0.01, 0.12), 0.0, 0.0), (blende(sink, 0.08, 0.3), 0.27, -5.0)])
    return fertig(y, aus=0.2, ein=0.008), dict(
        quelle='vidiq:foley-fabric-slide-7539',
        warum='„fabric slide“: Stoff gleitet, weiches Rauschen ohne Anschlag (schwillt in 0,15 s an und ab). '
              'Einmal wie es ist (die Hand rutscht), danach noch einmal langsamer, tiefer und leiser (der Stoff sinkt). '
              'Kein Aufprall: keine Spitze in der Hüllkurve.',
        sicherheit='mittel')


def t_windhauch_blaetter():
    laub = lade('nature-leaf-rustle-11966', 0.15, 1.75)
    wind = filt(lade('nature-canyon-rim-low-breeze-2542', 2.0, 3.6), lp=900, n=2)
    t = np.arange(len(laub)) / SR
    env = 0.3 + 0.7 * np.minimum(t / 0.40, 1.0) ** 1.5 * np.exp(-np.maximum(t - 0.40, 0.0) / 0.45)
    y = mische(1.6, [(laub * env, 0.0, 0.0), (wind * env, 0.0, -8.0)])
    return fertig(y, aus=0.3, ein=0.01), dict(
        quelle='vidiq:nature-leaf-rustle-11966 + vidiq:nature-canyon-rim-low-breeze-2542',
        warum='„leaf rustle“: helles, breites Rascheln (2 bis 8 kHz) ohne Ton. Mit der Hüllkurve eines Hauchs: '
              'schwillt in 0,4 s an und verweht. Darunter leiser, tiefer Wind („low breeze“), 8 dB leiser.',
        sicherheit='hoch')


# ---------------------------------------------------------------- Liste

TOENE = [
    ('stoff_rohr_verrutscht', False, 0.4, t_stoff_rohr_verrutscht),
    ('treffer_dumpf_staub', False, 0.4, t_treffer_dumpf_staub),
    ('roger_ton_verweht', False, 1.0, t_roger_ton_verweht),
    ('welle_strand_vorhang', False, 1.2, t_welle_strand_vorhang),
    ('wisch_schub', False, 0.9, t_wisch_schub),
    ('kraehen_auffliegen', False, 1.2, t_kraehen_auffliegen),
    ('wald_baumhaus', True, 8.0, t_wald_baumhaus),
    ('fuesse_aufsetzen_erde', False, 0.4, t_fuesse_aufsetzen_erde),
    ('blaetterwirbel', False, 1.0, t_blaetterwirbel),
    ('muellberg_abend', True, 10.0, t_muellberg_abend),
    ('sake_eingiessen', False, 1.5, t_sake_eingiessen),
    ('ruf_junge_kurz', False, 0.5, None),
    ('druckwelle', False, 1.0, t_druckwelle),
    ('boot_klein_knarrt', False, 2.0, t_boot_klein_knarrt),
    ('papier_knistert', False, 0.6, t_papier_knistert),
    ('wind_welle_bug', False, 1.5, t_wind_welle_bug),
    ('saebel_durch_flamme', False, 0.6, t_saebel_durch_flamme),
    ('papier_verbrennt', False, 1.2, t_papier_verbrennt),
    ('schritt_schwer_fels', False, 0.4, t_schritt_schwer_fels),
    ('feuerwand_hoch', False, 2.0, t_feuerwand_hoch),
    ('schnarcher_abwehr', False, 0.7, t_schnarcher_abwehr),
    ('netz_nass_hoch', False, 1.5, t_netz_nass_hoch),
    ('stiefel_viele_planken', False, 0.6, t_stiefel_viele_planken),
    ('wind_legt_sich', False, 1.0, t_wind_legt_sich),
    ('kauen_schmatzen', False, 0.8, t_kauen_schmatzen),
    ('frucht_rollt', False, 1.5, t_frucht_rollt),
    ('hand_auf_schulter', False, 0.4, t_hand_auf_schulter),
    ('wind_mantel_flattert', False, 1.2, t_wind_mantel_flattert),
    ('schritte_sand_stopp', False, 0.6, t_schritte_sand_stopp),
    ('zettel_ton', False, 1.0, t_zettel_ton),
    ('sog_gross_verschluckt', False, 2.0, t_sog_gross_verschluckt),
    ('ketten_einrasten', False, 0.6, t_ketten_einrasten),
    ('marineford_platz', True, 12.0, t_marineford_platz),
    ('pfeifen_fall', False, 1.5, t_pfeifen_fall),
    ('ketten_atem_stockend', False, 2.0, t_ketten_atem_stockend),
    ('ruinen_glut_schlacht', True, 8.0, t_ruinen_glut_schlacht),
    ('wind_asche_still', True, 8.0, t_wind_asche_still),
    ('stoff_sinkt_weich', False, 0.8, t_stoff_sinkt_weich),
    ('windhauch_blaetter', False, 1.2, t_windhauch_blaetter),
]

FEHLT = {
    'ruf_junge_kurz': dict(
        grund='Die Sammlung hat keinen kurzen Ruf eines Jungen. Gesucht in der Familie reaction mit: boy shout, '
              'child yell, kid shout, hey shout, shout, yell, whoa, call out, kid voice, boy, child, male shout short, '
              'scream short, startled gasp, surprised yelp, gasp. Gefunden und geprüft: „short yelp pair 3400“ '
              '(zwei Stimmen zugleich, 1 s lang, 230 bis 290 Hz), „joyous yell single viewer 3310“ (Jubel, falsches Gefühl), '
              '„team victory shout“ (Gruppe), „frightened child gasping 14428 / 14429“ (ein Kind, erschrocken, aber ein '
              'Luftholen und kein Ruf). Eine Stimme baue ich nicht künstlich nach.',
        hinweis='Am nächsten dran ist „reaction-frightened-child-gasping-14428“ (0,54 s, erschrockenes Kind, ohne Wort). '
                'Wenn Ali statt des Rufs ein erschrockenes Luftholen will, kann das genommen werden. '
                'Sonst: aus der Rollenstimme von Ace (kostet Zeichen bei ElevenLabs, nur nach Alis Ja).'),
}


# ---------------------------------------------------------------- Messen

def miss(y, schleife_):
    m = y if y.ndim == 1 else y.mean(axis=1)
    spitze = np.abs(y).max()
    aus = dict(
        dauer_s=round(len(m) / SR, 3),
        kanaele=1 if y.ndim == 1 else 2,
        spitze_dbfs=round(db(spitze), 2),
        rms_dbfs=round(db(np.sqrt(np.mean(y ** 2))), 2),
    )
    grenze = np.abs(m).max() * lin(-40.0)
    aus['beginn_ms'] = round(1000.0 * int(np.argmax(np.abs(m) > grenze)) / SR, 1)
    if schleife_:
        k = int(0.1 * SR)
        r_ende = np.sqrt(np.mean(y[-k:] ** 2))
        r_anf = np.sqrt(np.mean(y[:k] ** 2))
        ch = y if y.ndim == 2 else y[:, None]
        sprung = np.abs(ch[0] - ch[-1]).max()
        typisch = np.percentile(np.abs(np.diff(ch, axis=0)), 99.0)
        # Spektrum 0,2 s vor und nach der Naht vergleichen (in 6 Baendern)
        q = int(0.2 * SR)

        def baender(s):
            S = np.abs(np.fft.rfft(s * np.hanning(len(s)))) ** 2
            f = np.fft.rfftfreq(len(s), 1.0 / SR)
            gr = [60, 150, 400, 1000, 2500, 6000, 16000]
            return np.array([db(np.sqrt(S[(f >= a) & (f < b)].sum() + 1e-20)) for a, b in zip(gr[:-1], gr[1:])])
        diff_b = np.abs(baender(m[-q:]) - baender(m[:q])).max()
        # zum Vergleich: derselbe Unterschied an einer beliebigen Stelle mitten in der Datei
        mitte = len(m) // 2
        diff_m = np.abs(baender(m[mitte - q:mitte]) - baender(m[mitte:mitte + q])).max()
        aus['naht'] = dict(
            sprung_zu_typisch=round(float(sprung / max(typisch, 1e-12)), 2),
            pegel_unterschied_db=round(abs(db(r_ende) - db(r_anf)), 2),
            band_unterschied_db=round(float(diff_b), 1),
            band_unterschied_mitte_db=round(float(diff_m), 1),
            ohne_sprung=bool(sprung <= 2.0 * typisch),
        )
    return aus


# ---------------------------------------------------------------- Lauf

def main():
    nur = set(sys.argv[1:])
    alt = {}
    if nur and os.path.exists(KATALOG):
        with open(KATALOG, encoding='utf-8') as f:
            alt = {e['sound_id']: e for e in json.load(f)['toene']}
    eintraege = []
    for sid, schl, soll, bau in TOENE:
        if nur and sid not in nur:
            if sid in alt:
                eintraege.append(alt[sid])
            continue
        if bau is None:
            e = dict(sound_id=sid, datei=None, quelle='fehlt', dauer_s=None, schleife=schl, spitze_dbfs=None,
                     rms_dbfs=None, warum_passt_es=None, sicherheit=None, fehlt=True)
            e.update(FEHLT[sid])
            eintraege.append(e)
            print('%-24s FEHLT' % sid)
            continue
        vorher = len(_benutzt)
        y, info = bau()
        schreib_wav(os.path.join(SFX, sid + '.wav'), y)
        m = miss(y, schl)
        e = dict(sound_id=sid, datei='ton/sfx/%s.wav' % sid, quelle=info['quelle'], dauer_s=m['dauer_s'],
                 schleife=schl, spitze_dbfs=m['spitze_dbfs'], rms_dbfs=m['rms_dbfs'],
                 warum_passt_es=info['warum'], sicherheit=info['sicherheit'],
                 kanaele=m['kanaele'], beginn_ms=m['beginn_ms'], mindestdauer_s=soll,
                 originale=sorted(set(q.split(' ')[0] for q in info['quelle'].replace('vidiq:', '\nvidiq:').split('\n')
                                      if q.startswith('vidiq:'))))
        e['originale'] = [o[len('vidiq:'):] for o in e['originale']]
        if 'naht' in m:
            e['naht'] = m['naht']
        if info.get('hinweis'):
            e['hinweis'] = info['hinweis']
        if sid == 'wisch_schub':
            vd = {}
            for name, v in varianten_wisch().items():
                p = '%s__%s.wav' % (sid, name)
                schreib_wav(os.path.join(SFX, p), v)
                vd[name] = 'ton/sfx/' + p
            e['varianten_dateien'] = vd
        if sid == 'zettel_ton':
            schreib_wav(os.path.join(SFX, 'zettel_ton__bruechig.wav'), variante_zettel_bruechig())
            e['varianten_dateien'] = {'bruechig': 'ton/sfx/zettel_ton__bruechig.wav'}
        eintraege.append(e)
        ok = (m['dauer_s'] >= soll - 1e-6) and m['beginn_ms'] <= 20.0 and abs(m['spitze_dbfs'] - SPITZE_DB) < 0.1
        if schl:
            ok = ok and m['naht']['ohne_sprung'] and abs(m['dauer_s'] - soll) < 0.001
        print('%-24s %6.2f s  Spitze %6.2f  RMS %6.2f  Beginn %4.1f ms  %s%s' % (
            sid, m['dauer_s'], m['spitze_dbfs'], m['rms_dbfs'], m['beginn_ms'],
            ('Naht %s  ' % m['naht']) if schl else '', 'ok' if ok else 'PRUEFEN'))
    katalog = dict(
        film='aceleben01', gruppe=3, erzeuger=SKRIPT,
        format='WAV, 48 kHz, 24 Bit, Spitze −3 dBFS. Ereignisse mono, Raumtöne stereo.',
        hinweise=[
            'quelle: „vidiq:<soundEffectId>“ = aus der kostenlosen vidIQ-Sammlung, Original unverändert in ton/sfx/original/. '
            '„erzeugt:<skript>“ = mit numpy selbst gebaut. Steht beides da, ist der Ton aus mehreren Teilen geschichtet.',
            'Geprüft wurde nur mit Messungen (Dauer, Hüllkurve, Frequenzverteilung, Tonhöhe, Spitzen). Niemand hat die Töne gehört. '
            'sicherheit „mittel“ und „niedrig“ heißt: bitte einmal abhören.',
            'beginn_ms: so früh liegt der erste Wert über −40 dB unter der Spitze. Soll höchstens 20 ms sein.',
            'naht (nur Schleifen): sprung_zu_typisch = Sprung vom letzten zum ersten Wert, geteilt durch einen üblichen Schritt '
            'zwischen zwei Werten (unter 2 = kein Knack). band_unterschied_db = größter Unterschied in sechs Frequenzbändern '
            '0,2 s vor und nach der Naht; band_unterschied_mitte_db ist derselbe Wert mitten in der Datei zum Vergleich.',
            'varianten_dateien: fertige Varianten als Angebot. Der Plan (tonplan.json) nennt nur die sound_id und das Feld variante.',
        ],
        toene=eintraege)
    with open(KATALOG, 'w', encoding='utf-8') as f:
        json.dump(katalog, f, ensure_ascii=False, indent=1)
        f.write('\n')
    print('Katalog:', KATALOG, '-', len(eintraege), 'Einträge')
    print('Benutzte Originale:', len(_benutzt))


if __name__ == '__main__':
    main()
