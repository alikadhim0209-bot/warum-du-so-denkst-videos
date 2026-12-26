#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Baut die Geräusche der Sammel-Gruppe 1 für den Film aceleben01.

So arbeitet das Skript:
- Die Originale der vidIQ-Sammlung liegen unverändert in ton/sfx/original/.
- Jeder Ton hat unten ein eigenes Rezept (Funktion t_<sound_id>).
- Ein Rezept schneidet, filtert und schichtet Originale. Fehlt etwas in der
  Sammlung, erzeugt es den Teil selbst mit numpy (Rauschen, Hüllkurven, Sinus).
- Stimmen von Menschen werden nie erzeugt. Sie kommen nur aus der Sammlung.
- Alles ist wiederholbar: feste Seeds, keine Zeit, kein Zufall von außen.

Ausgabe: ton/sfx/<sound_id>.wav (48 kHz, 24 Bit), dazu ton/sfx/katalog_gruppe1.json.

Ein Ton hängt von einer anderen Gruppe ab: marineford_platz_eis nimmt ton/sfx/marineford_platz.wav
(Gruppe 3) als Bett. Ändert Gruppe 3 diese Datei, muss marineford_platz_eis neu gebaut werden.

Aufruf:
  python3 werkzeug/sfx_erzeuge_gruppe1.py            # alle Töne
  python3 werkzeug/sfx_erzeuge_gruppe1.py wald_berg  # nur einzelne Töne
"""
import hashlib
import json
import os
import subprocess
import sys
import wave

import numpy as np

SR = 48000
HIER = os.path.dirname(os.path.abspath(__file__))
FILM = os.path.dirname(HIER)
SFX = os.path.join(FILM, "ton", "sfx")
ORIG = os.path.join(SFX, "original")
KATALOG = os.path.join(SFX, "katalog_gruppe1.json")
SKRIPT = "werkzeug/sfx_erzeuge_gruppe1.py"
SPITZE_DB = -3.0
ECHTE_SPITZE_MAX_DB = -1.0   # Grenze für die echte Spitze zwischen den Abtastwerten


# ---------------------------------------------------------------- Grundlagen

def db2lin(db):
    return 10.0 ** (db / 20.0)


def lin2db(v):
    return 20.0 * np.log10(max(float(v), 1e-9))


def rms(x):
    return float(np.sqrt(np.mean(np.square(x)))) if len(x) else 0.0


_cache = {}


def lade(sid, stereo=False):
    """Lädt ein Original aus ton/sfx/original/. Rückgabe: mono (n,) oder stereo (n,2)."""
    key = (sid, stereo)
    if key in _cache:
        return _cache[key].copy()
    pfad = os.path.join(ORIG, sid + ".wav")
    if not os.path.exists(pfad):
        raise FileNotFoundError("Original fehlt: " + pfad)
    kan = 2 if stereo else 1
    roh = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", pfad, "-f", "f32le", "-ac", str(kan), "-ar", str(SR), "-"],
        capture_output=True, check=True).stdout
    x = np.frombuffer(roh, dtype=np.float32).astype(np.float64)
    if stereo:
        x = x.reshape(-1, 2)
    _cache[key] = x
    return x.copy()


def lade_datei(pfad, stereo=False):
    """Lädt eine beliebige Ton-Datei (für das Bett aus einer anderen Gruppe)."""
    if not os.path.exists(pfad):
        raise FileNotFoundError("Datei fehlt: " + pfad)
    kan = 2 if stereo else 1
    roh = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", pfad, "-f", "f32le", "-ac", str(kan), "-ar", str(SR), "-"],
        capture_output=True, check=True).stdout
    x = np.frombuffer(roh, dtype=np.float32).astype(np.float64)
    return x.reshape(-1, 2) if stereo else x


def s(t):
    """Sekunden in Samples."""
    return int(round(t * SR))


def stueck(x, t0, t1, ein_ms=3.0, aus_ms=20.0):
    """Schneidet t0 bis t1 aus und blendet die Ränder."""
    y = x[s(t0):s(t1)].copy()
    return blende(y, ein_ms, aus_ms)


def blende(x, ein_ms=2.0, aus_ms=20.0):
    y = x.copy()
    n = len(y)
    a = min(s(ein_ms / 1000.0), n // 2)
    b = min(s(aus_ms / 1000.0), n // 2)
    if a > 0:
        r = 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, a))
        y[:a] = (y[:a].T * r).T
    if b > 0:
        r = 0.5 + 0.5 * np.cos(np.linspace(0, np.pi, b))
        y[n - b:] = (y[n - b:].T * r).T
    return y


def auf_spitze(x, db=0.0):
    p = float(np.max(np.abs(x)))
    return x * (db2lin(db) / p) if p > 0 else x


def auf_rms(x, db):
    r = rms(x)
    return x * (db2lin(db) / r) if r > 0 else x


def lege(ziel, x, t, gain=1.0, rund=False):
    """Addiert x ab Zeit t in ziel. rund=True: was hinten übersteht, läuft vorn weiter (Schleife)."""
    i = s(t)
    n = len(ziel)
    x = x * gain
    if ziel.ndim == 2 and x.ndim == 1:
        x = np.stack([x, x], axis=1)
    if rund:
        idx = (i + np.arange(len(x))) % n
        np.add.at(ziel, idx, x)
    else:
        m = min(len(x), n - i)
        if m > 0:
            ziel[i:i + m] += x[:m]
    return ziel


def leer(dauer, stereo=False):
    return np.zeros((s(dauer), 2)) if stereo else np.zeros(s(dauer))


def schwenk(x, pos):
    """Mono nach Stereo. pos von -1 (links) bis +1 (rechts)."""
    w = (pos + 1.0) * np.pi / 4.0
    return np.stack([x * np.cos(w), x * np.sin(w)], axis=1)


# ---------------------------------------------------------------- Filter (über FFT)

def _kurve(f, lo, hi, breite):
    g = np.ones_like(f)
    ff = np.maximum(f, 1e-3)
    if lo:
        g *= 0.5 * (1.0 + np.tanh(np.log2(ff / lo) / breite))
    if hi:
        g *= 0.5 * (1.0 - np.tanh(np.log2(ff / hi) / breite))
    return g


def filt(x, lo=None, hi=None, breite=0.35):
    """Bandpass ohne Phasenfehler. lo = Hochpass-Grenze, hi = Tiefpass-Grenze (Hz)."""
    if x.ndim == 2:
        return np.stack([filt(x[:, c], lo, hi, breite) for c in range(x.shape[1])], axis=1)
    n = len(x)
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(n, 1.0 / SR)
    return np.fft.irfft(X * _kurve(f, lo, hi, breite), n)


def kuhschwanz(x, grenze, db, oben=True, breite=0.5):
    """Hebt oder senkt alles über (oben=True) oder unter der Grenze um db."""
    if x.ndim == 2:
        return np.stack([kuhschwanz(x[:, c], grenze, db, oben, breite) for c in range(x.shape[1])], axis=1)
    n = len(x)
    X = np.fft.rfft(x)
    f = np.maximum(np.fft.rfftfreq(n, 1.0 / SR), 1e-3)
    sgn = 1.0 if oben else -1.0
    anteil = 0.5 * (1.0 + np.tanh(sgn * np.log2(f / grenze) / breite))
    return np.fft.irfft(X * 10.0 ** (db * anteil / 20.0), n)


def tempo(x, faktor):
    """Spielt schneller (faktor > 1, höher) oder langsamer (faktor < 1, tiefer)."""
    n = int(len(x) / faktor)
    pos = np.arange(n) * faktor
    return np.interp(pos, np.arange(len(x)), x)


# ---------------------------------------------------------------- Rauschen und Hüllkurven

def rauschen(n, seed, lo=None, hi=None, breite=0.35, neigung_db_okt=0.0):
    """Gefiltertes Rauschen. Über FFT gebaut, darum am Ende nahtlos an den Anfang passend."""
    rng = np.random.default_rng(seed)
    X = np.fft.rfft(rng.standard_normal(n))
    f = np.maximum(np.fft.rfftfreq(n, 1.0 / SR), 1.0)
    g = _kurve(f, lo, hi, breite) * 10.0 ** (neigung_db_okt * np.log2(f / 1000.0) / 20.0)
    y = np.fft.irfft(X * g, n)
    return y / (rms(y) + 1e-12)


def welle_rund(n, seed, teile=5, tiefe=0.6):
    """Langsame Hüllkurve zwischen (1 - tiefe) und 1. Passt am Ende nahtlos an den Anfang."""
    rng = np.random.default_rng(seed)
    t = np.arange(n) / n
    y = np.zeros(n)
    for k in range(1, teile + 1):
        y += rng.uniform(0.4, 1.0) / k ** 0.7 * np.sin(2 * np.pi * (k * t + rng.uniform()))
    y = (y - y.min()) / (y.max() - y.min() + 1e-12)
    return 1.0 - tiefe + tiefe * y


def buckel(n, spitze=0.4, steil_ein=2.0, steil_aus=2.0):
    """Hüllkurve: steigt bis 'spitze' (Anteil der Länge), fällt dann."""
    t = np.linspace(0, 1, n)
    a = np.clip(t / max(spitze, 1e-6), 0, 1) ** steil_ein
    b = np.clip((1 - t) / max(1 - spitze, 1e-6), 0, 1) ** steil_aus
    return np.minimum(a, b)


def wind(n, seed, baender, stereo=True):
    """Wind aus mehreren Rausch-Bändern. Jedes Band hat eigene langsame Böen. Nahtlos."""
    def eine(sd):
        y = np.zeros(n)
        for i, (lo, hi, pegel, tiefe) in enumerate(baender):
            y += db2lin(pegel) * rauschen(n, sd + 11 * i, lo, hi, 0.5) * welle_rund(n, sd + 101 + 7 * i, 6, tiefe)
        return y
    if not stereo:
        return eine(seed)
    mitte = eine(seed)
    return np.stack([0.75 * mitte + 0.5 * eine(seed + 1000), 0.75 * mitte + 0.5 * eine(seed + 2000)], axis=1)


def tuch_flattern(dauer, seed, schlaege, lo=90, hi=1800, hell_db=-14.0):
    """Stoff flattert: einzelne weiche Schläge aus Rauschen. schlaege = Liste (Zeit, Stärke)."""
    rng = np.random.default_rng(seed)
    n = s(dauer)
    y = np.zeros(n)
    for t0, st in schlaege:
        m = s(rng.uniform(0.09, 0.16))
        t = np.arange(m) / SR
        env = (1 - np.exp(-t / 0.004)) * np.exp(-t / rng.uniform(0.022, 0.045))
        tief = rauschen(m, int(rng.integers(1 << 30)), lo, hi, 0.5, -3.0)
        hell = rauschen(m, int(rng.integers(1 << 30)), 1500, 7000, 0.5)
        lege(y, (tief + db2lin(hell_db) * hell) * env, t0, st)
    return y


def knarren(dauer, seed, moden=(240, 520, 990), rate=(26, 11), hell=0.25):
    """Holz knarrt: Folge kurzer Rucke (Haft-Gleit), jeder Ruck regt dumpfe Holz-Töne an."""
    rng = np.random.default_rng(seed)
    n = s(dauer)
    y = np.zeros(n)
    t = 0.0
    while t < dauer - 0.03:
        anteil = t / dauer
        r = rate[0] + (rate[1] - rate[0]) * anteil
        m = s(0.06)
        tt = np.arange(m) / SR
        ruck = np.zeros(m)
        for f in moden:
            ff = f * rng.uniform(0.94, 1.06)
            ruck += rng.uniform(0.5, 1.0) * np.sin(2 * np.pi * ff * tt + rng.uniform(0, 6.28)) * np.exp(-tt / rng.uniform(0.006, 0.014))
        ruck += hell * rauschen(m, int(rng.integers(1 << 30)), 800, 4000) * np.exp(-tt / 0.003)
        lege(y, ruck, t, rng.uniform(0.5, 1.0))
        t += (1.0 / r) * rng.uniform(0.75, 1.3)
    return y * buckel(n, 0.35, 0.7, 1.2)


def koerner(n, seed, dichte, lo, hi, laenge_ms=(1.0, 4.0)):
    """Feine einzelne Körner (Sand, Asche, Knistern). dichte = Körner pro Sekunde."""
    rng = np.random.default_rng(seed)
    y = np.zeros(n)
    anzahl = int(dichte * n / SR)
    for _ in range(anzahl):
        i = int(rng.integers(0, max(1, n - 400)))
        m = s(rng.uniform(*laenge_ms) / 1000.0)
        k = rng.standard_normal(m) * np.hanning(m) * rng.uniform(0.2, 1.0) ** 2
        y[i:i + m] += k[:max(0, min(m, n - i))]
    return filt(y, lo, hi, 0.4)


def hall(x, rt, lo=150, hi=5000, nass=0.3, seed=7, vorlauf_ms=12.0, rund=False, schwanz=True):
    """Künstlicher Raum: abklingendes Rauschen als Raum-Antwort.
    rund=True: rechnet im Kreis, damit eine Schleife nahtlos bleibt."""
    if x.ndim == 2:
        return np.stack([hall(x[:, c], rt, lo, hi, nass, seed + 31 * c, vorlauf_ms, rund, schwanz)
                         for c in range(x.shape[1])], axis=1)
    m = s(rt * 1.4)
    t = np.arange(m) / SR
    ir = rauschen(m, seed, lo, hi, 0.5, -2.0) * np.exp(-6.91 * t / rt)
    ir = np.concatenate([np.zeros(s(vorlauf_ms / 1000.0)), ir])
    ir /= np.sqrt(np.sum(ir ** 2))
    if rund:
        n = len(x)
        irp = np.zeros(n)
        idx = np.arange(len(ir)) % n
        np.add.at(irp, idx, ir)
        nassig = np.fft.irfft(np.fft.rfft(x) * np.fft.rfft(irp), n)
        return x + nass * nassig
    n = len(x) + len(ir) - 1
    N = 1 << int(np.ceil(np.log2(n)))
    nassig = np.fft.irfft(np.fft.rfft(x, N) * np.fft.rfft(ir, N), N)[:n]
    aus = np.zeros(n)
    aus[:len(x)] = x
    aus += nass * nassig
    return aus if schwanz else aus[:len(x)]


def zaehme(x, schwelle_db=-12.0, staerke=0.5, fenster=0.03):
    """Senkt laute Stellen ab (einfacher Kompressor). schwelle relativ zur Spitze."""
    m = np.abs(x).max(axis=1) if x.ndim == 2 else np.abs(x)
    k = s(fenster)
    env = np.sqrt(np.convolve(m ** 2, np.ones(k) / k, mode="same"))
    thr = np.max(np.abs(x)) * db2lin(schwelle_db)
    g = np.where(env > thr, (thr / np.maximum(env, 1e-12)) ** staerke, 1.0)
    g = np.convolve(g, np.ones(k) / k, mode="same")
    return (x.T * g).T


def weich_begrenzen(x, db):
    """Begrenzt einzelne laute Spitzen weich. db = Grenze relativ zur Spitze."""
    g = float(np.max(np.abs(x))) * db2lin(db)
    return np.tanh(x / g) * g


# ---------------------------------------------------------------- Schleifen

def schleife(x, dauer, xf):
    """Macht aus x eine nahtlose Schleife der Länge 'dauer'.
    Das Ende (xf Sekunden) wird in den Anfang geblendet."""
    L, X = s(dauer), s(xf)
    if len(x) < L + X:
        raise ValueError("Quelle zu kurz für Schleife: %.2f s < %.2f s" % (len(x) / SR, dauer + xf))
    y = x[:L].copy()
    t = np.linspace(0, np.pi / 2, X)
    ein, aus = np.sin(t), np.cos(t)
    if x.ndim == 2:
        ein, aus = ein[:, None], aus[:, None]
    y[:X] = x[:X] * ein + x[L:L + X] * aus
    return y


def kachel(teile, dauer):
    """Reiht mehrere Quellen im Kreis aneinander und überblendet sie.
    Ergebnis: nahtlose Schleife der Länge 'dauer'."""
    L = s(dauer)
    summe = sum(len(t) for t in teile)
    X = (summe - L) // len(teile)
    if X < s(0.3):
        raise ValueError("Zu wenig Material für die Kachel")
    stereo = teile[0].ndim == 2
    y = np.zeros((L, 2)) if stereo else np.zeros(L)
    t = np.linspace(0, np.pi / 2, X)
    ein, aus = np.sin(t), np.cos(t)
    pos = 0
    for teil in teile:
        m = len(teil)
        h = np.ones(m)
        h[:X] = ein
        h[m - X:] = aus
        st = (teil.T * h).T
        idx = (pos + np.arange(m)) % L
        np.add.at(y, idx, st)
        pos += m - X
    return y


# ---------------------------------------------------------------- Rezepte: Raumtöne (Schleifen)

def t_gasse_abend():
    L = 16.0
    n = s(L)
    y = wind(n, 1101, [(110, 420, 0.0, 0.7), (350, 1300, -7.0, 0.8), (1200, 3500, -19.0, 0.9)])
    y = auf_rms(y, -33.0)
    # Ferne Stimmen: Gemurmel aus der Sammlung, dumpf und mit Raum
    m = lade("reaction-crowd-murmur-7291")
    m = kachel([m, m[s(1.0) :]], L)
    m = hall(filt(m, 220, 1300), 1.3, 200, 1500, 0.9, 5, rund=True)
    m = auf_rms(m * welle_rund(n, 1107, 4, 0.6), -34.0)
    lege(y, schwenk(m, -0.25), 0.0, rund=True)
    # Wäsche flattert im Wind
    w1 = tuch_flattern(1.0, 1111, [(0.0, 1.0), (0.14, 0.6), (0.31, 0.8), (0.42, 0.45), (0.61, 0.6), (0.78, 0.3)], hi=1500)
    w2 = tuch_flattern(0.8, 1112, [(0.0, 0.7), (0.17, 0.9), (0.29, 0.5), (0.5, 0.55)], hi=1300)
    lege(y, schwenk(auf_spitze(w1, -10.0), 0.45), 3.1, rund=True)
    lege(y, schwenk(auf_spitze(w2, -12.0), -0.5), 10.6, rund=True)
    # Holz knarrt
    k1 = hall(knarren(0.55, 1121, (210, 470, 880), (24, 10)), 0.5, 200, 2500, 0.25, 9)
    k2 = hall(knarren(0.4, 1122, (260, 560, 1040), (20, 12)), 0.5, 200, 2500, 0.25, 9)
    lege(y, schwenk(auf_spitze(k1, -9.0), -0.3), 6.9, rund=True)
    lege(y, schwenk(auf_spitze(k2, -11.0), 0.35), 13.4, rund=True)
    return y, dict(
        quelle="erzeugt:" + SKRIPT,
        schichten=["erzeugt: Wind zwischen Häusern (3 Rausch-Bänder mit Böen)",
                   "vidiq:reaction-crowd-murmur-7291 (ferne Stimmen, dumpf gefiltert, mit Hall, sehr leise)",
                   "erzeugt: Wäsche flattert (2 Stellen)", "erzeugt: Holz knarrt (2 Stellen)"],
        warum="Sammlung hat keine Gasse. Darum geschichtet: weiter Wind, sehr leises wortloses Gemurmel aus der Sammlung, "
              "zweimal flatternder Stoff, zweimal Holz-Knarren. Kein Verkehr, keine Musik. Naht gemessen.",
        sicherheit="mittel")


def t_zimmer_am_meer():
    L = 14.0
    n = s(L)
    a = lade("nature-beach-foam-retreat-0717")
    b = lade("nature-ocean-waves-0711")
    w = kachel([a, b], L)
    w = kuhschwanz(filt(w, 60, 5000, 0.6), 1600, -11.0)   # innen, leicht gedämpft
    y = schwenk(auf_rms(w, -27.0), 0.0)
    y += auf_rms(wind(n, 1201, [(150, 600, 0.0, 0.8), (500, 1600, -9.0, 0.9)]), -36.0)
    # Vorhang bewegt sich: weiches Stoff-Streichen
    for i, (t0, d, pos) in enumerate([(2.6, 1.1, 0.4), (9.3, 0.9, 0.3)]):
        m = s(d)
        v = rauschen(m, 1210 + i, 350, 2600, 0.6, -3.0) * buckel(m, 0.45, 1.5, 1.5)
        v *= 0.75 + 0.25 * np.sin(2 * np.pi * 5.0 * np.arange(m) / SR)
        lege(y, schwenk(auf_spitze(v, -13.0), pos), t0, rund=True)
    return y, dict(
        quelle="erzeugt:" + SKRIPT,
        schichten=["vidiq:nature-beach-foam-retreat-0717 (Wellen am Strand)", "vidiq:nature-ocean-waves-0711 (Wellen)",
                   "erzeugt: leichter Wind", "erzeugt: Vorhang (2 weiche Stoff-Bewegungen)"],
        warum="Zwei Strand-Wellen-Aufnahmen der Sammlung im Kreis überblendet (14 s), Höhen abgesenkt wie durch ein offenes Fenster. "
              "Dazu leiser Wind und zweimal ein weiches Stoff-Streichen für den Vorhang.",
        sicherheit="mittel")


def t_wald_berg():
    L = 8.0
    n = s(L)
    j = lade("foley-jungle-day-12288")           # Insekten-Bett, Rufe bei 0,9 s, 2,1 s und 5,7 s
    j = schleife(zaehme(j, -14.0, 0.6), L, 0.6)
    y = schwenk(auf_rms(j, -27.0), 0.0)
    z = schleife(lade("nature-summer-cicadas-0753"), L, 1.4)
    y += schwenk(auf_rms(z, -40.0), 0.3)
    b = schleife(lade("nature-wind-in-leaves-13683", stereo=True), L, 1.4)
    y += auf_rms(b, -31.0)
    a = stueck(lade("nature-howler-monkeys-16656"), 0.25, 4.2, 300, 500)
    a = hall(filt(a, 180, 1300), 1.6, 200, 1500, 0.8, 3)
    lege(y, schwenk(auf_rms(a, -30.0), -0.5), 2.9, rund=True)
    return y, dict(
        quelle="erzeugt:" + SKRIPT,
        schichten=["vidiq:foley-jungle-day-12288 (Dschungel am Tag: Insekten, Rufe)", "vidiq:nature-summer-cicadas-0753 (Insekten, leise)",
                   "vidiq:nature-wind-in-leaves-13683 (Laub raschelt)", "vidiq:nature-howler-monkeys-16656 (ferne Affen, dumpf, mit Hall)"],
        warum="Nur Aufnahmen der Sammlung, geschichtet: Dschungel am Tag als Bett (Messung: Insekten-Rauschen 3 bis 6 kHz, "
              "dazu Rufe bei 580 Hz und 1,5 kHz), Zikaden, Laub im Wind, Brüllaffen leise und fern. Dicht und lebendig.",
        hinweis="Die Tier-Rufe bei 0,9 s und 2,1 s liegen 9 bis 10 dB über dem Bett. Der Ton hat drei Einsätze: "
                "Beim Mischen die Start-Stelle je Einsatz versetzen, sonst hört man jedes Mal dieselben Rufe.",
        sicherheit="hoch")


def t_schlucht_wasserfall():
    L = 8.0
    n = s(L)
    w = schleife(lade("nature-waterfall-from-overlook-0732"), L, 1.4)
    w = kuhschwanz(w, 3500, -4.0)                # mittlere Entfernung: weniger Höhen
    w = hall(w, 2.0, 150, 4000, 0.25, 21, rund=True)
    y = schwenk(auf_rms(w, -24.0), 0.0)
    y += auf_rms(wind(n, 1301, [(120, 500, 0.0, 0.75), (400, 1100, -8.0, 0.9)]), -31.0)
    return y, dict(
        quelle="erzeugt:" + SKRIPT,
        schichten=["vidiq:nature-waterfall-from-overlook-0732 (Wasserfall von einem Aussichtspunkt)", "erzeugt: Wind durch die Schlucht", "erzeugt: Hall"],
        warum="Name der Sammlung: Wasserfall vom Aussichtspunkt, also mittlere Entfernung. Messung: gleichmäßiges breites Rauschen, "
              "kein Einzelereignis. Höhen leicht abgesenkt, Hall und leiser Wind dazu.",
        sicherheit="hoch")


def _deck(moewen):
    L = 16.0
    n = s(L)
    h = lade("nature-water-against-boat-hull-0716")
    y = schwenk(auf_rms(kachel([h, h[s(1.2):]], L), -29.0), 0.0)
    o = filt(lade("nature-ocean-waves-0711"), 50, 700)
    lege(y, schwenk(auf_rms(kachel([o[s(0.5):], o], L), -34.0), 0.0), 4.0, rund=True)
    y += auf_rms(wind(n, 1401, [(140, 550, 0.0, 0.7), (500, 1800, -8.0, 0.85)]), -37.0)
    # Taue und Holz knarren
    r1 = filt(stueck(lade("foley-rope-creak-12452"), 0.72, 1.60, 30, 80), 150, 3000)
    r2 = filt(stueck(lade("foley-rope-creak-12451"), 0.85, 1.62, 30, 80), 150, 3000)
    lege(y, schwenk(auf_spitze(r1, -9.0), -0.4), 2.2, rund=True)
    lege(y, schwenk(auf_spitze(r2, -10.0), 0.5), 9.8, rund=True)
    lege(y, schwenk(auf_spitze(knarren(0.7, 1411, (170, 390, 760), (18, 8)), -10.0), 0.2), 5.9, rund=True)
    lege(y, schwenk(auf_spitze(knarren(0.5, 1412, (200, 450, 820), (20, 10)), -12.0), -0.2), 13.1, rund=True)
    # Segel
    sg = stueck(lade("whoosh-fabric-sail-billow-whoosh-pull-in-14833"), 0.2, 1.33, 100, 60)
    lege(y, schwenk(auf_spitze(sg, -12.0), 0.1), 6.8, rund=True)
    fl = tuch_flattern(0.9, 1421, [(0.0, 0.8), (0.2, 0.5), (0.36, 0.7), (0.6, 0.4)], hi=1200)
    lege(y, schwenk(auf_spitze(fl, -10.0), -0.15), 12.0, rund=True)
    # Möwen fern
    g1 = hall(filt(lade("nature-seagull-call-0783"), 400, 3200), 1.2, 400, 3000, 0.5, 4)
    g2 = hall(filt(lade("nature-single-seagull-call-7485"), 400, 3200), 1.2, 400, 3000, 0.5, 6)
    if moewen:
        lege(y, schwenk(auf_spitze(g1, -15.0), 0.6), 3.6, rund=True)
        lege(y, schwenk(auf_spitze(g2, -17.0), -0.6), 11.2, rund=True)
    # Crew fern: Gemurmel der Sammlung, dumpf und sehr leise
    c = stueck(lade("reaction-crowd-murmur-7291"), 1.5, 8.5, 1200, 1500)
    c = hall(filt(c, 250, 1200), 0.9, 250, 1500, 0.6, 8)
    lege(y, schwenk(auf_rms(c, -37.0), -0.3), 8.2, rund=True)
    return y


def t_deck_tag():
    return _deck(True), dict(
        quelle="erzeugt:" + SKRIPT,
        schichten=["vidiq:nature-water-against-boat-hull-0716 (Wellen am Rumpf)", "vidiq:nature-ocean-waves-0711 (See, dumpf)",
                   "vidiq:foley-rope-creak-12452 und -12451 (Taue knarren)", "erzeugt: Holz knarrt (2 Stellen)",
                   "vidiq:whoosh-fabric-sail-billow-whoosh-pull-in-14833 (Segel bläht sich)", "erzeugt: Segel flattert leise",
                   "vidiq:nature-seagull-call-0783 und nature-single-seagull-call-7485 (Möwen fern)",
                   "vidiq:reaction-crowd-murmur-7291 (Crew fern, sehr leise)", "erzeugt: Wind"],
        warum="Sammlung hat kein Segelschiff-Deck (foley-ship-at-sea ist laut Messung fast nur Wummern unter 150 Hz und ein einzelner Brecher, darum nicht genommen). "
              "Geschichtet aus passenden Einzelaufnahmen: Wasser am Rumpf, See, Taue, Holz, Segel, Möwen, ferne Crew. Naht gemessen.",
        hinweis="Die Möwen sind fest in dieser Datei (bei 3,6 s und 11,2 s). Für die Nacht-Bilder in E01 liegt die gleiche Schleife ohne Möwen "
                "als deck_tag__ohne_moewen.wav daneben (im Tonplan: variante ohne_moewen).",
        sicherheit="mittel")


def t_deck_tag__ohne_moewen():
    return _deck(False), dict(
        quelle="erzeugt:" + SKRIPT, variante="ohne_moewen", sound_id_basis="deck_tag",
        schichten=["wie deck_tag, nur ohne die zwei Möwen-Rufe"],
        warum="Variante ohne_moewen für die Nacht-Bilder in E01 (Tonplan: bei den Nacht-Bildern die Möwen wegnehmen). "
              "Gleiche Schleife wie deck_tag, Abtastwert für Abtastwert, nur die zwei Möwen-Rufe fehlen. Darum kann man mitten im Lauf zwischen beiden wechseln.",
        hinweis="Der Mischer findet die Datei über den Namen <sound_id>__<variante>.wav, wenn im Tonplan variante ohne_moewen steht. "
                "Das steht dort noch nicht: Die Videozentrale muss es eintragen oder die Datei von Hand setzen.",
        sicherheit="mittel")


def t_deck_nacht_nebel():
    L = 8.0
    n = s(L)
    h = schleife(lade("nature-water-against-boat-hull-0716")[s(0.6):], L, 0.85)
    h = filt(h, 45, 850, 0.6)                    # dumpfe Luft: Höhen weg
    y = schwenk(auf_rms(h, -25.0), 0.0)
    y += auf_rms(wind(n, 1501, [(70, 300, 0.0, 0.5), (250, 700, -12.0, 0.7)]), -34.0)
    q1 = stueck(lade("foley-squeaky-hinge-on-a-ship-14957"), 0.04, 0.50, 10, 120)
    q2 = stueck(lade("foley-squeaky-hinge-on-a-ship-14956"), 0.32, 0.76, 10, 120)
    q1 = hall(filt(q1, 300, 2600), 0.6, 300, 2500, 0.3, 2)
    q2 = hall(filt(q2, 300, 2600), 0.6, 300, 2500, 0.3, 2)
    lege(y, schwenk(auf_spitze(q1, -21.0), 0.35), 1.6, rund=True)
    lege(y, schwenk(auf_spitze(q2, -23.0), 0.35), 5.5, rund=True)
    return y, dict(
        quelle="erzeugt:" + SKRIPT,
        schichten=["vidiq:nature-water-against-boat-hull-0716 (Wellen am Rumpf, stark gedämpft)",
                   "vidiq:foley-squeaky-hinge-on-a-ship-14957 und -14956 (Quietschen auf einem Schiff, als pendelnde Laterne)", "erzeugt: dumpfe Luft"],
        warum="Wellen am Rumpf aus der Sammlung, Höhen entfernt (Nebel, dumpf). Zweimal je Durchgang ein leises Quietschen "
              "(Sammlung: quietschendes Scharnier auf einem Schiff). Kein Feuer, keine Stimmen, keine Möwen.",
        sicherheit="mittel")


def t_marineford_platz_eis():
    L = 12.0
    n = s(L)
    # Bett: der fertige Raumton marineford_platz von Gruppe 3. So klingt der Platz in H02 und H03 gleich.
    pfad = os.path.join(SFX, "marineford_platz.wav")
    bett = lade_datei(pfad, stereo=True)
    if len(bett) != n:
        raise ValueError("marineford_platz.wav ist %.3f s lang, erwartet sind %.1f s. Rezept anpassen." % (len(bett) / SR, L))
    with open(pfad, "rb") as f:
        bett_sha = hashlib.sha256(f.read()).hexdigest()
    y = bett.copy()
    bm = bett.mean(axis=1)

    def fenster_db(x, lo, hi):
        """Pegel je 20 ms in einem Frequenzband (dB)."""
        h = filt(x, lo, hi, 0.2)
        k = s(0.02)
        h = h[:len(h) // k * k].reshape(-1, k)
        return 10.0 * np.log10(np.mean(h ** 2, axis=1) + 1e-20)

    # Eis knackt in der Bucht: nur diese Schicht kommt dazu, im Kreis gelegt (die Naht des Betts bleibt, wie sie ist)
    e = lade("nature-cracking-a-sheet-of-ice-11822")
    e = kachel([e, e[s(1.9):]], L)
    e = hall(filt(kuhschwanz(e, 5000, -8.0), None, 9000, 0.5), 2.0, 300, 6000, 0.5, 14, rund=True)   # fern: Höhen gedämpft
    # Pegel des Eises: am Bett gemessen, damit es zu jeder Fassung des Betts passt.
    # Die zehn stärksten Knacke liegen im Band 3 bis 12 kHz mindestens 9 dB über dem üblichen Pegel des Betts in diesem Band.
    ziel = float(np.median(fenster_db(bm, 3000, 12000))) + 9.0
    ist = float(np.sort(fenster_db(e, 3000, 12000))[-10])
    y += schwenk(e * db2lin(ziel - ist), 0.25)
    # ein tiefer Knall, fern: sein lautestes Fenster liegt im Band 150 bis 1500 Hz 6 dB über dem üblichen Pegel des Betts
    tief = hall(filt(lade("fun-cracking-ice-hit-0173"), 40, 1500), 2.2, 80, 1500, 0.6, 15)
    ziel_t = float(np.median(fenster_db(bm, 150, 1500))) + 6.0
    ist_t = float(np.max(fenster_db(tief, 150, 1500)))
    lege(y, schwenk(tief * db2lin(ziel_t - ist_t), -0.3), 7.4, rund=True)
    return y, dict(
        quelle="erzeugt:" + SKRIPT,
        schichten=["ton/sfx/marineford_platz.wav (der Raumton von Gruppe 3, unverändert als Bett: Wind, Flaggen, stille Menge, fernes Meer)",
                   "vidiq:nature-cracking-a-sheet-of-ice-11822 (Eis knackt, mit weitem Hall, im Kreis gelegt)",
                   "vidiq:fun-cracking-ice-hit-0173 (ein tiefer Eis-Knall, fern, einmal je Durchgang)"],
        warum="Wie marineford_platz, dazu knackt Eis: Das Bett ist die fertige Datei marineford_platz.wav (Gruppe 3), Abtastwert für Abtastwert. "
              "Dazu kommt nur das Eis aus der Sammlung, mit weitem Hall. Am Wechsel von H02 zu H03 bleibt der Platz gleich, nur das Eis ist neu. "
              "Der Pegel des Eises richtet sich nach dem Bett: Die stärksten Knacke liegen bei 3 bis 12 kHz etwa 9 dB über dem Bett, leiser hört man sie nicht.",
        hinweis="Hängt von Gruppe 3 ab. Ändert sich ton/sfx/marineford_platz.wav, dann neu bauen: python3 werkzeug/sfx_erzeuge_gruppe1.py marineford_platz_eis. "
                "Das Feld bett_sha256 nennt die Fassung des Betts, die hier drin ist.",
        bett_sha256=bett_sha,
        sicherheit="mittel")


# ---------------------------------------------------------------- Rezepte: Ereignisse

def t_leder_stoff_knarren():
    y = stueck(lade("foley-leather-coat-rustle-tug-13518"), 0.185, 0.86, 3, 60)
    return y, dict(quelle="vidiq:foley-leather-coat-rustle-tug-13518",
                   warum="Name: Ledermantel raschelt und wird gezogen. Messung: dumpf (77 % zwischen 150 und 500 Hz), mehrere kleine Rucke in 0,7 s, kein Schlag. "
                         "Passt zu Leder und Stoff, wenn sich ein Mann herunterbeugt.",
                   sicherheit="mittel")


def t_faust_ballen():
    y = stueck(lade("foley-leather-coat-pulled-tight-1473"), 0.03, 0.66, 5, 90)
    return y, dict(quelle="vidiq:foley-leather-coat-pulled-tight-1473",
                   warum="Name: Leder wird straff gezogen. Messung: ein an- und abschwellendes Knirschen (0,6 s), kein Anschlag, Mitten 500 bis 2000 Hz. "
                         "Das ist der Klang einer Faust, die sich ballt (Haut und Stoff spannen sich).",
                   sicherheit="mittel")


def t_blueten_ton():
    # Nicht 15074: Das ist der Zettel-Ton (Gruppe 3, 2976 Hz). Blüte und Zettel müssen verschieden klingen.
    x = filt(lade("ding-single-glockenspiel-chime-15075"), 450, None)   # Netzbrummen der Aufnahme (60 und 120 Hz) weg
    y = stueck(x, 0.064, 1.80, 1, 500)
    return y, dict(quelle="vidiq:ding-single-glockenspiel-chime-15075",
                   warum="Name: einzelner Glockenspiel-Ton. Messung: ein Anschlag, reiner Ton bei 1327 Hz, dazu am Anfang ein heller Teilton bei 4133 Hz. "
                         "Klingt langsam und weich aus (14 dB in der ersten Sekunde). Hell, aber gut eine Oktave tiefer und weicher als der Zettel-Ton (2976 Hz).",
                   hinweis="Der Zettel-Ton (zettel_ton, Gruppe 3) nutzt die Aufnahme ding-single-glockenspiel-chime-15074 bei 2976 Hz. "
                           "Der Blüten-Ton nutzt jetzt die andere Glockenspiel-Aufnahme 15075 bei 1327 Hz. So kann man Blüte und Zettel unterscheiden. "
                           "Gruppe 3 muss nichts ändern.",
                   sicherheit="hoch")


def t_moewe_fern():
    y = stueck(lade("nature-single-seagull-call-11526"), 0.0, 1.9, 2, 500)
    y = kuhschwanz(y, 3000, -5.0)
    return y, dict(quelle="vidiq:nature-single-seagull-call-11526",
                   warum="Name: einzelner Möwenruf. Messung: ein Ruf (0,5 s) bei 1 bis 2 kHz, danach langer Nachhall bis 2,4 s. Der Hall macht den Ruf fern. "
                         "Höhen leicht abgesenkt.",
                   sicherheit="hoch")


def t_kiste_deckel_zu():
    y = leer(0.5)
    lege(y, auf_spitze(lade("fun-hollow-block-knock-0166")), 0.0, 1.0)
    lege(y, auf_spitze(lade("boom-wood-thud-01")), 0.004, 0.75)
    lege(y, auf_spitze(tempo(lade("fun-hollow-block-knock-0166"), 0.8)), 0.028, 0.3)   # Deckel federt kurz nach
    y = hall(y, 0.42, 180, 2600, 0.3, 31, 4.0, schwanz=False)
    return blende(y, 1, 120), dict(
        quelle="erzeugt:" + SKRIPT,
        schichten=["vidiq:fun-hollow-block-knock-0166 (hohler Holzklotz, Schlag)", "vidiq:boom-wood-thud-01 (dumpfer Holz-Schlag)", "erzeugt: kurzer Kisten-Raum"],
        warum="Die Sammlung hat keinen Kistendeckel (treasure-chest ist laut Messung ein Glitzer-Ton mit 1570 Hz). "
              "Darum zwei Holz-Schläge der Sammlung übereinander: hohler Klotz (150 bis 500 Hz) plus dumpfer Schlag. Kurz und hölzern.",
        sicherheit="mittel")


def t_holzwand_bricht():
    a = lade("foley-wood-snapping-in-half-11756")
    b = lade("foley-wood-snapping-in-half-7309")
    y = leer(1.25)
    lege(y, stueck(a, 5.70, 6.31, 1, 40), 0.0, 1.0)             # drei Brüche dicht hintereinander
    lege(y, stueck(a, 0.0, 0.32, 1, 40), 0.0, 0.8)
    lege(y, tempo(stueck(a, 1.88, 2.25, 1, 40), 0.84), 0.07, 0.7)
    lege(y, auf_spitze(lade("boom-wood-thud-01")), 0.0, 0.45)   # Wucht
    lege(y, auf_spitze(stueck(b, 0.82, 1.50, 5, 150)), 0.38, 0.7)  # Splitter fallen
    lege(y, auf_spitze(stueck(b, 2.20, 2.60, 5, 150)), 0.74, 0.4)
    return blende(y, 1, 200), dict(
        quelle="erzeugt:" + SKRIPT,
        schichten=["vidiq:foley-wood-snapping-in-half-11756 (Holz bricht, mehrere Brüche geschichtet)", "vidiq:foley-wood-snapping-in-half-7309 (helles Splittern als Ausklang)",
                   "vidiq:boom-wood-thud-01 (Wucht)"],
        warum="Nur Holz-Aufnahmen der Sammlung. Messung der Quelle: trockene Brüche von je 0,2 s ohne Hall. Mehrere Brüche übereinander ergeben brechende Bretter, "
              "danach helles Splittern. Kurz und trocken.",
        sicherheit="mittel")


def t_flasche_abstellen():
    f = stueck(lade("foley-setting-a-wine-bottle-on-ceramic-tile-14272"), 0.0, 0.30, 1, 80)
    y = leer(0.4)
    lege(y, auf_spitze(filt(f, 120, 1500, 0.5)), 0.0, 1.0)          # Glas-Klingen (5,4 kHz) entfernt: dumpf wie Ton
    lege(y, auf_spitze(lade("boom-wood-thud-01")), 0.0, 0.55)       # Holzstumpf
    lege(y, auf_spitze(filt(lade("fun-hollow-block-knock-0166"), None, 900)), 0.002, 0.3)
    return blende(y, 1, 120), dict(
        quelle="erzeugt:" + SKRIPT,
        schichten=["vidiq:foley-setting-a-wine-bottle-on-ceramic-tile-14272 (Flasche wird abgestellt, Höhen entfernt)", "vidiq:boom-wood-thud-01 (Holz)",
                   "vidiq:fun-hollow-block-knock-0166 (Holz, leise)"],
        warum="Die Sammlung hat nur eine Glasflasche auf Fliesen. Das helle Klingen (5,4 kHz) ist weggefiltert, darunter liegt ein dumpfer Holz-Schlag. "
              "Ergebnis: kurzes, dumpfes Aufsetzen. Material nur angenähert (Ton auf Holz).",
        sicherheit="niedrig")


def t_schritte_lederschuhe_schutt():
    y = stueck(lade("foley-shoes-on-gravel-0602"), 0.0, 0.96, 1, 60)
    return y, dict(quelle="vidiq:foley-shoes-on-gravel-0602",
                   warum="Name: Schuhe auf Kies. Messung: zwei klare Schritte im Abstand von 0,61 s, je 0,3 s lang, knirschend (150 bis 2000 Hz). "
                         "Kies statt Schutt, sonst genau zwei feste Schritte.",
                   sicherheit="mittel")


def t_fuss_fest_schutt():
    y = stueck(lade("foley-footsteps-on-gravel-11432"), 0.0, 0.42, 1, 120)
    return y, dict(quelle="vidiq:foley-footsteps-on-gravel-11432",
                   warum="Name: Schritte auf Kies. Genommen ist der erste Schritt. Messung: ein harter Anschlag, nach 0,1 s um 30 dB leiser, Mitten 150 bis 2000 Hz. "
                         "Ein fester, kurzer Tritt. Kies statt Schutt.",
                   sicherheit="mittel")


def _segel(gross):
    rng_seed = 2101 if not gross else 2102
    d = 1.15 if not gross else 1.5
    n = s(d)
    t = np.arange(n) / SR
    y = np.zeros(n)
    # der Schlag: dumpfer Stoß plus Stoff-Knall
    stoss = rauschen(n, rng_seed, 45, 260 if not gross else 200, 0.5) * (1 - np.exp(-t / 0.003)) * np.exp(-t / (0.11 if not gross else 0.17))
    knall = rauschen(n, rng_seed + 1, 260, 2800, 0.5, -3.0) * (1 - np.exp(-t / 0.002)) * np.exp(-t / 0.045)
    y += auf_spitze(stoss) * (1.0 if not gross else 1.2) + auf_spitze(knall) * 0.8
    # Nachflattern
    sch = [(0.16, 0.5), (0.29, 0.38), (0.43, 0.3), (0.60, 0.2), (0.78, 0.14), (0.93, 0.09)]
    fl = tuch_flattern(d, rng_seed + 2, sch, lo=70, hi=1400 if not gross else 1000)
    y[:len(fl)] += auf_spitze(fl) * 0.55
    # Luft im Tuch: Aufnahmen der Sammlung
    a = lade("whoosh-fabric-sail-billow-whoosh-pull-in-14832")
    a = stueck(a, 0.28, 0.72, 60, 120)
    if gross:
        a = tempo(a, 0.75)
        b = stueck(lade("whoosh-fabric-sail-billow-whoosh-pull-in-14833"), 0.45, 1.33, 150, 120)
        lege(y, auf_spitze(b), 0.03, 0.6)
    lege(y, auf_spitze(a), 0.02, 0.45)
    return blende(y, 1, 250)


def t_segel_schlag():
    # Dieser Ton ist im Tonplan nur Übergang (C04, E02: Versatz -0,45 s). Darum sitzt der Schlag bei 0,45 s, also auf dem Schnitt.
    vor = 0.44
    schlag = auf_spitze(_segel(False))
    y = leer(vor + len(schlag) / SR)
    lege(y, schlag, vor)
    # vor dem Schnitt: das Segel bläht sich, die Luft im Tuch schwillt bis zum Schlag an (Aufnahme, etwas tiefer gespielt)
    a = tempo(stueck(lade("whoosh-fabric-sail-billow-whoosh-pull-in-14832"), 0.20, 0.53, 8, 25), 0.75)
    lege(y, auf_spitze(a), 0.0, 0.5)
    # nach dem Schlag: echtes Zeltleinen, das im Wind flattert, füllt die Pausen zwischen den erzeugten Flatter-Stößen
    c = stueck(lade("foley-tent-canvas-flapping-in-a-snowstorm-16530"), 0.50, 1.30, 40, 300)
    c = c * np.exp(-np.arange(len(c)) / SR / 0.32)
    lege(y, auf_spitze(c), vor + 0.08, 0.3)
    return blende(y, 1, 250), dict(
        quelle="erzeugt:" + SKRIPT,
        schichten=["vidiq:whoosh-fabric-sail-billow-whoosh-pull-in-14832 (Segel bläht sich: schwillt 0,44 s lang bis zum Schlag an; dazu leise unter dem Schlag)",
                   "erzeugt: Schlag des Tuchs bei 0,45 s (dumpfer Stoß plus Stoff-Knall), Nachflattern",
                   "vidiq:foley-tent-canvas-flapping-in-a-snowstorm-16530 (Leinen flattert im Wind, ausklingend, unter dem Nachflattern)"],
        warum="Die Sammlung hat nur ein langsam anschwellendes Segel-Rauschen, keinen Schlag. Darum ist der Schlag erzeugt: tiefer Stoß (45 bis 260 Hz) plus Stoff-Knall. "
              "Aufbau als Übergang: Das Segel-Rauschen der Sammlung schwillt 0,44 s lang an, der Schlag sitzt bei 0,45 s (im Tonplan mit Versatz -0,45 s genau auf dem Schnitt), "
              "danach flattert das Tuch aus. Unter dem Nachflattern liegt eine echte Aufnahme von flatterndem Leinen, damit keine toten Pausen bleiben.",
        hinweis="Nur für den Übergang gebaut: der Schlag sitzt bei 0,45 s, nicht am Anfang. Für E03 (Schlag am Wort) gibt es segel_schlag_gross.wav, dort sitzt der Schlag am Anfang.",
        sicherheit="mittel")


def t_segel_schlag_gross():
    return _segel(True), dict(
        quelle="erzeugt:" + SKRIPT, variante="gross", sound_id_basis="segel_schlag",
        schichten=["erzeugt: Schlag des Tuchs, tiefer und länger", "vidiq:whoosh-fabric-sail-billow-whoosh-pull-in-14833 (tiefes Blähen)",
                   "vidiq:whoosh-fabric-sail-billow-whoosh-pull-in-14832 (Luft im Segel, tiefer gespielt)"],
        warum="Variante gross für E03 (das große Segel): wie segel_schlag, aber tiefer, länger und mit dem tiefen Blähen der Sammlung.",
        sicherheit="mittel")


def _fontaene(gross):
    d = 2.9 if not gross else 3.5
    y = leer(d)
    tief = lade("foley-geyser-burst-14301")[s(0.018):]   # Stoß und Körper, fast nur unter 150 Hz
    gischt = filt(lade("foley-geyser-burst-14300"), 260, None)
    regen = lade("nature-fountain-water-splash-12653")
    if gross:
        tief = tempo(tief, 0.82)
        gischt = tempo(gischt, 0.9)
    n1 = s(2.5 if not gross else 3.1)
    t = np.arange(n1) / SR
    env_g = (1 - np.exp(-t / 0.02)) * np.where(t < 0.7, 1.0, np.exp(-(t - 0.7) / (0.55 if not gross else 0.75)))
    lege(y, auf_spitze(tief[:n1]) * blende(np.ones(n1), 1, 600), 0.0, 0.6)
    lege(y, auf_spitze(gischt[s(0.33):s(0.33) + n1] * env_g), 0.0, 1.3)   # ab 0,33 s der Aufnahme: die Gischt ist dann schon fast voll da
    # Wasser fällt als Regen zurück
    n2 = s(1.9 if not gross else 2.4)
    r = regen[s(1.0):s(1.0) + n2] * buckel(n2, 0.3, 1.5, 1.6)
    lege(y, auf_spitze(r), 0.9 if not gross else 1.0, 0.75 if not gross else 0.85)
    if gross:
        lege(y, auf_spitze(lade("boom-explosion-burst-13607")[:s(1.6)]) * blende(np.ones(s(1.6)), 1, 700), 0.0, 0.6)
    y = filt(y, 50, None, 0.3)                           # Wummern unter 50 Hz weg: frisst Platz in der Mischung, auf dem Handy hört man es nicht
    return blende(y, 1, 350)


def t_wasserfontaene():
    return _fontaene(False), dict(
        quelle="erzeugt:" + SKRIPT,
        schichten=["vidiq:foley-geyser-burst-14301 (Geysir bricht aus: tiefer Stoß)", "vidiq:foley-geyser-burst-14300 (Geysir: Gischt, nur über 260 Hz)",
                   "vidiq:nature-fountain-water-splash-12653 (Brunnen-Wasser plätschert: der Regen, der zurückfällt)"],
        warum="Drei Wasser-Aufnahmen der Sammlung geschichtet. Messung: 14301 hat den Stoß am Anfang und klingt in 2,5 s ab, ist aber fast nur Bass. "
              "14300 liefert das Rauschen der Gischt, das Brunnen-Plätschern liefert den Regen ab 0,9 s. Kein Schrei, kein Körper, kein Holz. "
              "Der Bass-Anteil ist leiser gemischt und unter 50 Hz abgeschnitten.",
        hinweis="Der Ton beginnt sofort, hat aber keinen harten Knall: Die Gischt schwillt in etwa 0,3 s an. "
                "Beim Abhören prüfen, ob das zum Bild der aufsteigenden Wassersäule passt.",
        sicherheit="mittel")


def t_wasserfontaene_gross():
    return _fontaene(True), dict(
        quelle="erzeugt:" + SKRIPT, variante="gross", sound_id_basis="wasserfontaene",
        schichten=["wie wasserfontaene, tiefer und länger gespielt", "vidiq:boom-explosion-burst-13607 (tiefer Knall am Anfang)"],
        warum="Variante gross für H03 (lautester Ton von Akt 3): wie wasserfontaene, aber tiefer, länger und mit einem tiefen Knall am Anfang.",
        sicherheit="mittel")


def t_boot_klein_faehrt():
    w = stueck(lade("nature-water-against-boat-hull-0716"), 2.35, 4.15, 15, 350)
    y = auf_spitze(w)
    k = filt(stueck(lade("foley-rope-creak-12452"), 0.74, 1.56, 20, 100), 150, 2600)
    lege(y, auf_spitze(k), 0.15, 0.55)
    lege(y, auf_spitze(knarren(0.5, 2301, (190, 430, 800), (20, 9))), 1.0, 0.4)
    return y, dict(
        quelle="erzeugt:" + SKRIPT,
        schichten=["vidiq:nature-water-against-boat-hull-0716 (Wasser am Bootsrumpf)", "vidiq:foley-rope-creak-12452 (Knarren, gedämpft)", "erzeugt: Holz knarrt"],
        warum="Wasser am Bootsrumpf aus der Sammlung (ein Schwall von 1,8 s), dazu Knarren. Die Sammlung hat kein fahrendes Holzboot als Einzelton.",
        sicherheit="mittel")


def t_frucht_biss():
    y = stueck(lade("foley-crunchy-bite-11926"), 0.0, 0.56, 1, 60)
    return y, dict(quelle="vidiq:foley-crunchy-bite-11926",
                   warum="Name: knackiger Biss. Messung: Anschlag sofort, drei kurze Knacke in 0,4 s, hell (500 bis 6000 Hz), nach 0,5 s still.",
                   sicherheit="hoch")


def t_zeitung_aufschlagen():
    y = stueck(lade("foley-unfolding-a-newspaper-11780"), 0.062, 0.82, 2, 70)
    return y, dict(quelle="vidiq:foley-unfolding-a-newspaper-11780",
                   warum="Name: Zeitung wird entfaltet. Genommen sind 0,76 s vom Anfang. Messung: dichtes Papier-Rascheln (500 bis 6000 Hz), mehrere Knicke, nah.",
                   sicherheit="hoch")


def t_wirbel_wasser():
    x = lade("whoosh-water-veil-sweep-into-vacuum-15240")
    y = stueck(x, 0.14, 1.12, 40, 250)
    t = np.arange(len(y)) / SR
    y = y * (0.72 + 0.28 * np.sin(2 * np.pi * (5.0 + 5.0 * t) * t))    # Strudel: schneller werdendes Pulsieren
    return y, dict(quelle="erzeugt:" + SKRIPT,
                   schichten=["vidiq:whoosh-water-veil-sweep-into-vacuum-15240 (Wasser-Schleier fegt vorbei)", "erzeugt: schneller werdendes Pulsieren der Lautstärke (Strudel)"],
                   warum="Name: Wasser-Schleier fegt vorbei. Messung: breites Wasser-Rauschen (150 bis 6000 Hz), steigt 0,4 s an, fällt dann ab: die Spitze liegt "
                         "bei etwa 0,45 s, also auf der Szenengrenze. Ein leichtes, schneller werdendes Pulsieren ist als Strudel dazugerechnet.",
                   sicherheit="mittel")


def t_druckwelle_gross():
    y = leer(1.7)
    lege(y, auf_spitze(lade("boom-explosion-burst-13607")[:s(1.7)]), 0.0, 0.75)
    g = filt(stueck(lade("boom-glass-plane-hit-with-crumbling-decay-3734"), 0.0, 0.66, 1, 150), 300, None)
    lege(y, auf_spitze(g), 0.0, 1.0)
    lege(y, auf_spitze(lade("boom-deep-boom-with-granular-tail-1171")), 0.0, 1.0)   # Knall in den Mitten
    lege(y, auf_spitze(lade("boom-glass-impact-heavy-01")), 0.0, 0.6)
    g2 = filt(stueck(lade("boom-glass-plane-hit-with-crumbling-decay-3734"), 0.70, 1.55, 1, 300), 300, None)
    lege(y, auf_spitze(g2), 0.20, 0.55)             # die Luft reißt nach
    return blende(y, 1, 500), dict(
        quelle="erzeugt:" + SKRIPT,
        schichten=["vidiq:boom-explosion-burst-13607 (tiefer Knall, 95 % unter 150 Hz)", "vidiq:boom-glass-plane-hit-with-crumbling-decay-3734 (Glasfläche wird getroffen und bröckelt)",
                   "vidiq:boom-glass-impact-heavy-01 (Glas-Schlag)", "vidiq:boom-deep-boom-with-granular-tail-1171 (Knall in den Mitten)"],
        warum="Nur Sammlung, geschichtet: tiefer Knall, der in 1,5 s ausrollt, darüber Glas, das reißt und nachbröckelt. Größer als die einfache druckwelle "
              "(die kommt aus einer anderen Gruppe: beim Mischen vergleichen).",
        sicherheit="mittel")


def t_platsch_gross():
    y = leer(1.6)
    lege(y, auf_spitze(lade("foley-pool-lane-splash-0697")[:s(1.6)]), 0.0, 0.9)
    lege(y, auf_spitze(lade("foley-pond-water-quick-splash-2080")), 0.0, 1.0)
    lege(y, auf_spitze(lade("foley-body-falling-11951")), 0.0, 0.6)       # der Körper schlägt auf (nur unter 150 Hz)
    return blende(y, 1, 450), dict(
        quelle="erzeugt:" + SKRIPT,
        schichten=["vidiq:foley-pool-lane-splash-0697 (Sprung ins Schwimmbecken)", "vidiq:foley-pond-water-quick-splash-2080 (Platsch im Teich)",
                   "vidiq:foley-body-falling-11951 (dumpfer Aufschlag eines Körpers)"],
        warum="Zwei Platscher der Sammlung übereinander plus ein dumpfer Aufschlag. Messung: Anschlag sofort, dann 1,5 s auslaufendes Wasser-Rauschen. "
              "Groß genug für einen Menschen, der ins Meer fällt. Kein Schrei.",
        sicherheit="mittel")


def t_knie_planke():
    y = leer(0.5)
    # Körper des Schlags: nackter Fuß auf Holzbrettern. Weiches Körperteil auf Holz, Mitten 150 bis 500 Hz.
    bar = stueck(lade("foley-barefoot-steps-on-wooden-boards-11513"), 1.788, 2.215, 1, 140)
    lege(y, auf_spitze(bar), 0.018, 1.0)
    # Hohlraum unter den Planken: ein Tritt vom Holzsteg. Endet bei 0,37 s, also vor dem nächsten Schritt der Aufnahme (Knacks bei 0,398 s).
    steg = stueck(lade("foley-hollow-footsteps-on-a-wooden-dock-6206"), 2.085, 2.455, 2, 100)
    steg = kuhschwanz(steg, 170, -7.0, oben=False)
    lege(y, auf_spitze(steg), 0.0, 0.5)
    # kurzer Holz-Anschlag, damit man den Ton auch auf dem Handy hört
    lege(y, auf_spitze(filt(lade("foley-solid-hit-on-wood-12977"), 180, None)), 0.022, 0.5)
    y = kuhschwanz(y, 280, 4.0)                  # Mitten und Höhen etwas anheben
    return blende(y, 1, 120), dict(
        quelle="erzeugt:" + SKRIPT,
        schichten=["vidiq:foley-barefoot-steps-on-wooden-boards-11513 (ein nackter Fuß auf Holzbrettern: dumpfer Schlag in den Mitten)",
                   "vidiq:foley-hollow-footsteps-on-a-wooden-dock-6206 (ein hohler Tritt auf einem Holzsteg, Bass um 7 dB gesenkt, vor dem nächsten Schritt abgeschnitten)",
                   "vidiq:foley-solid-hit-on-wood-12977 (kurzer fester Schlag auf Holz, leise, nur über 180 Hz)"],
        warum="Die Sammlung hat kein Knie auf Holz. Darum drei Holz-Aufnahmen übereinander: ein nackter Fuß auf Brettern (weiches Körperteil auf Holz), "
              "der hohle Klang eines Stegs und leise ein fester Holz-Schlag. Messung: ein Anschlag, klingt in 0,4 s aus, der größte Teil liegt bei 150 bis 500 Hz. "
              "Kein fremder Knacks mehr: der Steg-Tritt endet vor dem nächsten Schritt der Aufnahme.",
        sicherheit="mittel")


def t_reling_knarrt():
    x = lade("foley-timber-creaking-under-pressure-12760")
    y = stueck(x, 0.0, 0.86, 1, 300)             # das erste Knarren der Aufnahme mit seinem Ausklang
    y = zaehme(y, -8.0, 0.55, 0.012)             # der letzte, stärkste Ruck wird etwas leiser: Knarren, kein Knall
    return y, dict(quelle="vidiq:foley-timber-creaking-under-pressure-12760",
                   warum="Name: Holzbalken knarrt unter Druck. Genau das Bild: Holz unter zwei Fäusten. Messung: 11 Rucke in den ersten 0,27 s, "
                         "unregelmäßig alle 15 bis 40 ms, sie werden stärker. Dumpf: Holz-Ton bei 420 Hz, über 60 % bei 150 bis 500 Hz, fast nichts über 2 kHz. "
                         "Danach klingt das Holz 0,5 s aus. Nur geschnitten, der stärkste Ruck ist etwas abgesenkt. Keine Tür mehr, nichts Erzeugtes.",
                   sicherheit="hoch")


def t_lagerfeuer_nah():
    x = lade("nature-fire-crackling-7320")
    y = stueck(x, 0.645, 2.95, 5, 400)
    y = kuhschwanz(filt(y, 55, None), 220, -9.0, oben=False)     # Wummern unter 220 Hz leiser, Knistern bleibt
    y = weich_begrenzen(y, -15.0)                                # laute Knacker senken, das Bett rückt nach vorn
    y = filt(y, None, 16000)                                     # glättet die begrenzten Knacker: keine Spitze mehr zwischen den Abtastwerten
    y = blende(y, 5, 400)                                        # nach dem Filtern noch einmal blenden: Anfang und Ende bei Null
    return y, dict(quelle="vidiq:nature-fire-crackling-7320",
                   warum="Name: Feuer knistert. Messung: gleichmäßiges Bett mit etwa 7 hellen Knackern (8 bis 13 kHz) in 2,3 s. "
                         "Das tiefe Wummern (um 90 Hz) ist um 9 dB gesenkt. Die lautesten Knacker sind weich begrenzt, damit das Bett des Feuers hörbar bleibt. Ruhig, nah. "
                         "Über 16 kHz sanft abgesenkt: so liegt auch die echte Spitze zwischen den Abtastwerten bei -3 dBFS.",
                   sicherheit="hoch")


def t_riemen_schnalle():
    y = leer(0.8)
    z = stueck(lade("foley-leather-coat-pulled-tight-1473"), 0.05, 0.50, 5, 80)
    lege(y, auf_spitze(z), 0.0, 0.55)
    lege(y, auf_spitze(lade("click-belt-buckle-click-0453")), 0.30, 1.0)
    return blende(y, 1, 60), dict(
        quelle="erzeugt:" + SKRIPT,
        schichten=["vidiq:foley-leather-coat-pulled-tight-1473 (Leder wird straff gezogen)", "vidiq:click-belt-buckle-click-0453 (Gürtelschnalle klickt)"],
        warum="Zwei Aufnahmen der Sammlung hintereinander: erst das Festziehen (Leder, 0,4 s), dann die Schnalle (Messung: zwei Klicks bei 885 Hz). "
              "Genau der beschriebene Ablauf.",
        sicherheit="hoch")


def t_landung_boot():
    y = leer(1.0)
    holz = stueck(lade("foley-hollow-footsteps-on-a-wooden-dock-6206"), 2.70, 3.25, 2, 150)
    lege(y, auf_spitze(holz), 0.0, 1.0)
    lege(y, auf_spitze(lade("foley-body-falling-11951")), 0.0, 0.7)
    lege(y, auf_spitze(lade("foley-toy-boat-entering-water-plunge-15601")), 0.03, 0.85)
    w = stueck(lade("nature-water-against-boat-hull-0716"), 2.8, 3.6, 120, 500)
    lege(y, auf_spitze(w), 0.12, 0.5)
    return blende(y, 1, 300), dict(
        quelle="erzeugt:" + SKRIPT,
        schichten=["vidiq:foley-hollow-footsteps-on-a-wooden-dock-6206 (ein hohler Tritt auf Holz)", "vidiq:foley-body-falling-11951 (dumpfer Aufschlag)",
                   "vidiq:foley-toy-boat-entering-water-plunge-15601 (Boot taucht ins Wasser)", "vidiq:nature-water-against-boat-hull-0716 (Wasser schwappt am Rumpf)"],
        warum="Nur Sammlung, geschichtet: dumpfer Schlag auf hohles Holz, dazu ein Boot, das ins Wasser eintaucht, und Wasser am Rumpf als Schwappen.",
        sicherheit="mittel")


def t_wirbel_sand():
    d = 0.95
    n = s(d)
    y = np.zeros(n)
    p = lade("whoosh-abrasive-sand-close-pass-3807")
    lege(y, auf_spitze(p), 0.20, 1.0)                               # Spitze der Aufnahme bei etwa 0,45 s
    fein = (rauschen(n, 2901, 2800, 11000, 0.5) * 0.6 + koerner(n, 2902, 2500, 3500, 12000) * 6.0)
    t = np.arange(n) / SR
    fein = fein * buckel(n, 0.47, 0.9, 1.4) * (0.7 + 0.3 * np.sin(2 * np.pi * 9.0 * t))
    y += auf_spitze(fein) * 0.95
    return blende(y, 8, 150), dict(
        quelle="erzeugt:" + SKRIPT,
        schichten=["vidiq:whoosh-abrasive-sand-close-pass-3807 (Sand fegt nah vorbei, 0,55 s)", "erzeugt: feines Rieseln (helles Rauschen und Körner, 0,95 s)"],
        warum="Der Sand-Wisch der Sammlung ist nur 0,55 s lang. Er liegt in der Mitte (Spitze bei 0,45 s = Szenengrenze). Ein erzeugtes feines Rieseln "
              "(3 bis 11 kHz) füllt die 0,9 s und macht den Ton fegend.",
        sicherheit="mittel")


def t_fuesse_scharren_sand():
    x = lade("foley-footsteps-on-sand-7185")
    y = leer(0.95)
    lege(y, auf_spitze(stueck(x, 1.42, 1.74, 2, 60)), 0.0, 0.8)
    lege(y, auf_spitze(stueck(x, 1.95, 2.70, 30, 150)), 0.2, 0.55)
    # Scharren: Sand reibt (erzeugt)
    for i, (t0, d, g) in enumerate([(0.03, 0.28, 0.5), (0.36, 0.34, 0.4)]):
        m = s(d)
        r = (rauschen(m, 3001 + i, 900, 5500, 0.5, -2.0) + 3.0 * koerner(m, 3011 + i, 1500, 1500, 7000)) * buckel(m, 0.3, 1.0, 1.5)
        lege(y, auf_spitze(r), t0, g)
    st = stueck(lade("foley-cloth-rustle-12318"), 0.18, 0.80, 20, 150)
    lege(y, auf_spitze(st), 0.1, 0.45)
    return blende(y, 1, 150), dict(
        quelle="erzeugt:" + SKRIPT,
        schichten=["vidiq:foley-footsteps-on-sand-7185 (Schritte im Sand)", "vidiq:foley-cloth-rustle-12318 (Stoff raschelt)", "erzeugt: Sand reibt (2 kurze Scharr-Geräusche)"],
        warum="Schritte im Sand und Stoff-Rascheln aus der Sammlung. Die Sand-Schritte sind laut Messung fast nur dumpfe Tritte (71 % unter 150 Hz), "
              "darum ist das Reiben des Sandes (1 bis 5 kHz) erzeugt und dazugelegt.",
        sicherheit="mittel")


def t_truemmer_knirschen():
    y = leer(0.8)
    m = stueck(lade("foley-stone-mill-grinding-12642"), 0.35, 1.05, 30, 200)
    m = m * buckel(len(m), 0.3, 1.0, 1.3)
    lege(y, auf_spitze(m), 0.0, 0.8)
    lege(y, auf_spitze(stueck(lade("foley-cracking-a-rock-and-scattering-loose-debris-16388"), 0.09, 0.80, 2, 150)), 0.04, 0.6)
    lege(y, auf_spitze(lade("foley-falling-debris-11935")[:s(0.55)]), 0.0, 0.55)
    return blende(y, 2, 200), dict(
        quelle="erzeugt:" + SKRIPT,
        schichten=["vidiq:foley-stone-mill-grinding-12642 (Steine mahlen)", "vidiq:foley-cracking-a-rock-and-scattering-loose-debris-16388 (Stein bricht, loser Schutt)",
                   "vidiq:foley-falling-debris-11935 (Schutt rutscht, dumpf)"],
        warum="Drei Stein-Aufnahmen der Sammlung geschichtet: mahlendes Knirschen mit an- und abschwellender Hüllkurve (Gewicht verlagert sich), "
              "loser Schutt, dumpfes Nachrutschen. 0,7 s.",
        sicherheit="mittel")


def t_wisch_mantel():
    y = leer(1.25)
    a = stueck(lade("whoosh-canvas-curtain-drag-whoosh-low-pass-14096"), 0.06, 1.16, 30, 300)
    lege(y, auf_spitze(a), 0.0, 1.0)                      # dunkles Stoff-Rauschen, Spitze bei etwa 0,35 s
    b = stueck(lade("whoosh-fast-cloth-swish-12014"), 0.42, 1.05, 60, 150)
    lege(y, auf_spitze(filt(b, 100, 2500)), 0.10, 0.4)    # Stoff-Kante, Spitze bei etwa 0,45 s
    y = hall(blende(y, 10, 250), 1.1, 180, 2800, 0.5, 33, 25.0)     # Stein-Hall am Ende
    return blende(y[:s(1.9)], 10, 500), dict(
        quelle="erzeugt:" + SKRIPT,
        schichten=["vidiq:whoosh-canvas-curtain-drag-whoosh-low-pass-14096 (schwerer Stoff wird gezogen, dunkel)", "vidiq:whoosh-fast-cloth-swish-12014 (Stoff-Wisch)",
                   "erzeugt: Stein-Hall (Abklingzeit 1,1 s)"],
        warum="Zwei Stoff-Wische der Sammlung. Messung: der erste ist dunkel (72 % unter 150 Hz). Die Spitze des fertigen Tons liegt bei 0,24 bis 0,28 s. "
              "Danach ein erzeugter Stein-Hall als Ausklang. Stoff, kein Fauchen.",
        sicherheit="mittel")


def t_schritte_stein_hall():
    x = stueck(lade("foley-stone-hallway-brisk-walk-1712"), 0.0, 1.245, 1, 40)
    y = hall(x, 1.2, 160, 3200, 0.28, 35, 18.0)
    return blende(y[:s(2.2)], 1, 500), dict(
        quelle="erzeugt:" + SKRIPT,
        schichten=["vidiq:foley-stone-hallway-brisk-walk-1712 (Gang aus Stein, zügige Schritte: die ersten drei)", "erzeugt: Kerker-Hall (Abklingzeit 1,2 s)"],
        warum="Name: Schritte in einem Gang aus Stein. Messung: Schritte bei 0,0 s, 0,45 s und 0,85 s, dann Schnitt vor dem vierten. "
              "Die Schritte stoppen, ein erzeugter Hall klingt aus.",
        sicherheit="hoch")


def t_klingen_rufe_nah():
    y = leer(2.2)
    voll = lade("fun-swords-clashing-12171")        # voller Klang bei 1,4 kHz
    hell = lade("foley-swords-clashing-12172")      # helles Sirren über 6 kHz
    kurz = lade("foley-metal-clang-11930")          # kurzer heller Schlag bei 2,8 kHz
    lege(y, auf_spitze(voll), 0.0, 0.9)
    lege(y, auf_spitze(hell), 0.0, 0.5)
    lege(y, auf_spitze(kurz), 0.52, 0.7)
    lege(y, auf_spitze(tempo(hell, 1.12)), 0.52, 0.4)
    lege(y, auf_spitze(tempo(voll, 0.88)), 1.18, 0.8)
    lege(y, auf_spitze(tempo(kurz, 0.9)), 1.55, 0.5)
    # Rufe: nur echte Stimmen aus der Sammlung. Kurze Rufe von Gruppen, keine Grunzer, keine langen Schreie.
    kurz_ruf = lade("reaction-team-victory-shout-in-unison-1053")            # ein kurzer Ruf mehrerer Stimmen (0,58 s, 320 bis 390 Hz)
    menge = lade("reaction-angry-crowd-12514")                               # wütende Menge: einzelne Rufe
    ruf_b = stueck(menge, 1.36, 1.93, 25, 90)                                # zweiter Ruf der Aufnahme (mehrere Stimmen)
    ruf_c = stueck(menge, 2.02, 2.58, 25, 90)                                # dritter Ruf der Aufnahme (um 320 Hz)
    tief = stueck(lade("reaction-team-victory-shout-in-unison-13280"), 0.0, 0.80, 5, 300)   # Männer rufen, tief (215 Hz); nur der Anfang
    lege(y, auf_spitze(kurz_ruf), 0.10, 0.6)
    lege(y, auf_spitze(ruf_c), 0.70, 0.5)
    lege(y, auf_spitze(tief), 1.24, 0.55)
    lege(y, auf_spitze(ruf_b), 1.62, 0.42)
    y = hall(y, 0.5, 250, 4000, 0.12, 37, 10.0)
    return blende(y[:s(2.3)], 1, 250), dict(
        quelle="erzeugt:" + SKRIPT,
        schichten=["vidiq:fun-swords-clashing-12171 und foley-swords-clashing-12172 (Schwerter klirren)", "vidiq:foley-metal-clang-11930 (Metall-Schlag)",
                   "vidiq:reaction-team-victory-shout-in-unison-1053 (kurzer Ruf einer Gruppe, 0,58 s)",
                   "vidiq:reaction-angry-crowd-12514 (wütende Menge: zwei einzelne Rufe von je 0,56 s herausgeschnitten)",
                   "vidiq:reaction-team-victory-shout-in-unison-13280 (Männer rufen, tief: die ersten 0,8 s)", "erzeugt: kurzer Raum"],
        warum="Vier Klingen-Schläge aus der Sammlung in 2 s (bei 0 / 0,52 / 1,18 / 1,55 s). Dazwischen vier Rufe echter Stimmen aus drei Aufnahmen der Sammlung: "
              "ein kurzer Gruppen-Ruf, zwei Rufe aus einer wütenden Menge, ein tiefer Männer-Ruf. Die Namen sagen Rufen (shout, angry crowd), nicht Schmerz. "
              "Messung: jeder Ruf ist 0,5 bis 0,8 s lang, Grundton 215 bis 390 Hz. Die Anstrengungs-Laute (Grunzer) sind entfernt. "
              "reaction-angry-crowd-12514 und reaction-team-victory-shout-in-unison-13280 nutzt auch schlacht_fern (Gruppe 6): Nah und Fern passen zusammen.",
        hinweis="Bitte abhören: Ist in den Rufen ein Wort zu verstehen? Klingt keiner nach Schmerz? Das kann nur das Ohr prüfen. "
                "Die Rufe stammen aus Jubel- und Protest-Aufnahmen. Im Kampf mit Klingen darüber sind es Rufe von Kämpfern.",
        sicherheit="mittel")


def t_gummi_schnalzt():
    y = leer(1.25)
    d = stueck(lade("whoosh-elastic-stretch-13227"), 0.0, 0.575, 2, 8)        # Dehnen: Tonhöhe steigt von 390 auf 940 Hz
    lege(y, auf_spitze(d), 0.0, 0.6)
    n = s(0.05)
    t = np.arange(n) / SR
    schnalz = rauschen(n, 3601, 1200, 7000, 0.5) * np.exp(-t / 0.006)          # der Schnalzer selbst
    lege(y, auf_spitze(schnalz), 0.565, 1.0)
    z = stueck(lade("ding-rubber-stretch-and-snap-logo-reveal-13962"), 0.0, 0.66, 1, 300)   # Zurückschnellen: Ton fällt von 1,6 auf 1,1 kHz
    lege(y, auf_spitze(z), 0.57, 0.9)
    return blende(y, 1, 60), dict(
        quelle="erzeugt:" + SKRIPT,
        schichten=["vidiq:whoosh-elastic-stretch-13227 (Gummi dehnt sich)", "vidiq:ding-rubber-stretch-and-snap-logo-reveal-13962 (Gummi schnalzt zurück, erste 0,66 s)",
                   "erzeugt: kurzer Schnalzer (6 ms Rauschen)"],
        warum="Zwei Gummi-Töne der Sammlung hintereinander. Messung: beim Dehnen steigt die Tonhöhe 0,55 s lang (390 auf 940 Hz), beim Zurückschnellen fällt sie "
              "(1,6 auf 1,1 kHz) und klingt aus. Nicht genommen: 13961, das sind laut Messung drei Töne einer Melodie (457, 609, 914 Hz).",
        sicherheit="mittel")


def t_glut_schwillt_an():
    d = 1.25
    n = s(d)
    t = np.arange(n) / SR
    steigt = db2lin(-22.0 + 22.0 * (t / d) ** 0.8)
    g = lade("boom-volcanic-pulse-sustained-tremor-3889")[s(0.35):s(0.35) + n]
    y = auf_spitze(g) * steigt                                                   # tiefes Grollen
    z = lade("whoosh-hissing-steam-vent-whoosh-low-pass-14683")
    z = z[s(0.75) - (n - s(0.25)):s(0.75)]                                       # Anstieg des Zischens endet am Schluss
    zz = np.zeros(n)
    zz[n - len(z):] = z
    y += auf_spitze(zz * (0.05 + 0.95 * (t / d) ** 1.5)) * 0.55
    f = lade("nature-fire-whoosh-12604")
    f = f[s(0.80) - (n - s(0.15)):s(0.80)]
    fz = np.zeros(n)
    fz[n - len(f):] = f
    y += auf_spitze(fz) * 0.6
    y += auf_spitze(rauschen(n, 3701, 2500, 9000, 0.5) * (t / d) ** 2.5) * 0.18   # Glut zischt hell
    return blende(y, 30, 7), dict(
        quelle="erzeugt:" + SKRIPT,
        schichten=["vidiq:boom-volcanic-pulse-sustained-tremor-3889 (vulkanisches Grollen)", "vidiq:whoosh-hissing-steam-vent-whoosh-low-pass-14683 (Zischen, nur der Anstieg)",
                   "vidiq:nature-fire-whoosh-12604 (Feuer-Fauchen, nur der Anstieg)", "erzeugt: helles Zischen, steigende Hüllkurve"],
        warum="Grollen, Zischen und Feuer aus der Sammlung, alle mit steigender Lautstärke (22 dB in 1,25 s). Am Ende bricht der Ton hart ab (7 ms): nur das Ausholen.",
        sicherheit="mittel")


def t_zettel_zerfaellt():
    d = 1.7
    n = s(d)
    t = np.arange(n) / SR
    y = np.zeros(n)
    p = stueck(lade("foley-paper-crumple-7663"), 0.09, 1.08, 5, 300)
    p = p * np.exp(-np.arange(len(p)) / SR / 0.45)
    lege(y, auf_spitze(p), 0.0, 1.0)                                             # Papier zerfällt
    asche = koerner(n, 3801, 900, 3000, 13000, (0.6, 2.5)) * np.exp(-t / 0.55)
    y += auf_spitze(asche) * 0.7                                                 # feine Asche rieselt
    # Der Zettel-Ton verklingt, brüchig. Es ist dieselbe Aufnahme wie zettel_ton (Gruppe 3): Glockenspiel bei 2976 Hz.
    gl = stueck(lade("ding-single-glockenspiel-chime-15074"), 0.095, 1.42, 12, 250)
    m = len(gl)
    tg = np.arange(m) / SR
    flack = rauschen(m, 3802, None, 13.0)                                        # unregelmäßiges Flackern
    bruch = 0.62 + 0.38 * flack / np.max(np.abs(flack))
    for mitte in (0.24, 0.55, 0.83):                                             # dreimal setzt der Ton kurz fast aus
        bruch *= 1.0 - 0.8 * np.exp(-0.5 * ((tg - mitte) / 0.022) ** 2)
    lege(y, auf_spitze(gl * bruch), 0.03, 0.2)                                   # leise unter Papier und Asche
    return blende(y, 1, 400), dict(
        quelle="erzeugt:" + SKRIPT,
        schichten=["vidiq:foley-paper-crumple-7663 (Papier knittert, schnell leiser werdend)", "erzeugt: feine Asche (helle Körner, ausklingend)",
                   "vidiq:ding-single-glockenspiel-chime-15074 (der Zettel-Ton selbst: Glockenspiel bei 2976 Hz, brüchig gemacht, leise)"],
        warum="Papier aus der Sammlung, das schnell leiser wird, dazu erzeugte feine Körner (Asche). Darunter verklingt der Zettel-Ton: "
              "dieselbe Glockenspiel-Aufnahme wie zettel_ton (G02 und I03, Gruppe 3), also dieselbe Tonhöhe (2976 Hz, Teiltöne bei 1874 und 1485 Hz). "
              "Der Ton flackert und setzt dreimal kurz fast aus (brüchig). Er liegt in jedem Abschnitt leiser als Papier und Asche.",
        hinweis="Gehört zu zettel_ton (Gruppe 3). Nimmt Gruppe 3 für den Zettel-Ton einmal eine andere Aufnahme, muss hier dieselbe hinein.",
        sicherheit="mittel")


def t_publikum_braust_auf():
    y = blende(lade("reaction-stadium-cheer-wave-0268"), 20, 250)
    return y, dict(quelle="vidiq:reaction-stadium-cheer-wave-0268",
                   warum="Name: Jubel-Welle im Stadion. Messung: schwillt in 0,3 s an, bleibt 1 s oben, fällt wieder ab (1,97 s). Breites Stimmen-Rauschen "
                         "(150 bis 2000 Hz) ohne einzelne Anschläge: viele Menschen, großer Raum. Ob einzelne Wörter zu hören sind, kann nur das Ohr prüfen.",
                   sicherheit="hoch")


# ---------------------------------------------------------------- Liste aller Töne

SCHLEIFEN = {"gasse_abend", "zimmer_am_meer", "wald_berg", "schlucht_wasserfall", "deck_tag", "deck_tag__ohne_moewen", "deck_nacht_nebel",
             "marineford_platz_eis"}

REIHENFOLGE = [
    "gasse_abend", "leder_stoff_knarren", "faust_ballen", "zimmer_am_meer", "blueten_ton", "wald_berg", "moewe_fern",
    "kiste_deckel_zu", "schlucht_wasserfall", "holzwand_bricht", "flasche_abstellen", "schritte_lederschuhe_schutt",
    "fuss_fest_schutt", "segel_schlag", "segel_schlag_gross", "wasserfontaene", "wasserfontaene_gross", "boot_klein_faehrt",
    "frucht_biss", "zeitung_aufschlagen", "wirbel_wasser", "druckwelle_gross", "deck_tag", "deck_tag__ohne_moewen", "platsch_gross", "knie_planke",
    "reling_knarrt", "lagerfeuer_nah", "deck_nacht_nebel", "riemen_schnalle", "landung_boot", "wirbel_sand",
    "fuesse_scharren_sand", "truemmer_knirschen", "wisch_mantel", "schritte_stein_hall", "marineford_platz_eis",
    "klingen_rufe_nah", "gummi_schnalzt", "glut_schwillt_an", "zettel_zerfaellt", "publikum_braust_auf",
]


# ---------------------------------------------------------------- Fertig machen, messen, schreiben

def kuerze_anfang(x):
    """Entfernt Stille am Anfang. Der Ton beginnt danach innerhalb weniger Millisekunden."""
    m = np.abs(x).max(axis=1) if x.ndim == 2 else np.abs(x)
    grenze = m.max() * db2lin(-45.0)
    i = int(np.argmax(m > grenze))
    i = max(0, i - s(0.002))
    return blende(x[i:], 1.5, 0.0) if i > 0 else x


def kuerze_ende(x):
    """Schneidet Stille am Ende ab (alles unter -60 dB zur Spitze) und blendet kurz aus."""
    m = np.abs(x).max(axis=1) if x.ndim == 2 else np.abs(x)
    grenze = m.max() * db2lin(-60.0)
    j = len(m) - int(np.argmax(m[::-1] > grenze))
    j = min(len(m), j + s(0.03))
    return blende(x[:j], 0.0, 12.0) if j < len(m) else x


def schreibe_wav(pfad, x):
    x = np.clip(x, -1.0, 1.0)
    kan = x.shape[1] if x.ndim == 2 else 1
    ganz = np.round(x * 8388607.0).astype("<i4")
    roh = ganz.reshape(-1).view(np.uint8).reshape(-1, 4)[:, :3].tobytes()
    with wave.open(pfad, "wb") as w:
        w.setnchannels(kan)
        w.setsampwidth(3)
        w.setframerate(SR)
        w.writeframes(roh)


def echte_spitze_db(x):
    """Spitze zwischen den Abtastwerten (4-fach feiner gerechnet)."""
    if x.ndim == 2:
        return max(echte_spitze_db(x[:, c]) for c in range(x.shape[1]))
    n = len(x)
    X = np.fft.rfft(x)
    Y = np.zeros(2 * n + 1, dtype=complex)
    Y[:len(X)] = X
    return lin2db(np.max(np.abs(np.fft.irfft(Y, 4 * n))) * 4.0)


def miss(x, ist_schleife):
    m = x.mean(axis=1) if x.ndim == 2 else x
    spitze = float(np.max(np.abs(x)))
    erg = dict(dauer_s=round(len(m) / SR, 3), spitze_dbfs=round(lin2db(spitze), 2), rms_dbfs=round(lin2db(rms(m)), 2),
               kanaele=2 if x.ndim == 2 else 1)
    ab = np.abs(x).max(axis=1) if x.ndim == 2 else np.abs(x)
    erg["beginn_ms"] = round(1000.0 * int(np.argmax(ab > spitze * db2lin(-30.0))) / SR, 1)
    erg["echte_spitze_dbfs"] = round(echte_spitze_db(x), 2)
    S = np.abs(np.fft.rfft(m)) ** 2             # ohne Fenster: ein Fenster würde den Anschlag am Anfang ausblenden
    f = np.fft.rfftfreq(len(m), 1.0 / SR)
    tot = S.sum() + 1e-20
    erg["schwerpunkt_hz"] = int(round(float((S * f).sum() / tot)))
    erg["anteil_prozent_bis_150_500_2000_6000_hz"] = [int(round(100 * S[(f >= a) & (f < b)].sum() / tot))
                                                      for a, b in [(0, 150), (150, 500), (500, 2000), (2000, 6000), (6000, 24000)]]
    erg["ueber_300_hz_db"] = round(10.0 * np.log10(max(float(S[f >= 300].sum() / tot), 1e-9)), 1)
    if ist_schleife:
        xx = x if x.ndim == 2 else x[:, None]
        sprung = float(np.max(np.abs(xx[0] - xx[-1])))
        schritte = np.abs(np.diff(xx, axis=0))
        k = s(0.1)
        erg["naht"] = dict(
            sprung_ende_zu_anfang=round(sprung, 6),
            groesster_schritt_im_ton=round(float(schritte.max()), 6),
            schritt_99_9_prozent=round(float(np.quantile(schritte, 0.999)), 6),
            pegel_letzte_100ms_db=round(lin2db(rms(m[-k:])), 2),
            pegel_erste_100ms_db=round(lin2db(rms(m[:k])), 2),
            pegel_gesamt_db=round(lin2db(rms(m)), 2),
            kein_sprung=bool(sprung <= float(np.quantile(schritte, 0.999))))
    return erg


def baue(sid):
    y, info = globals()["t_" + sid]()
    ist_schleife = sid in SCHLEIFEN
    if not ist_schleife:
        y = kuerze_ende(kuerze_anfang(y))
    y = auf_spitze(y, SPITZE_DB)
    ueber = echte_spitze_db(y) - ECHTE_SPITZE_MAX_DB
    if ueber > 0:                                # sehr helle Töne: die echte Spitze liegt über den Abtastwerten
        y = y * db2lin(-ueber)
    datei = sid + ".wav"
    schreibe_wav(os.path.join(SFX, datei), y)
    mess = miss(y, ist_schleife)
    eintrag = dict(sound_id=sid, datei="ton/sfx/" + datei, quelle=info["quelle"], dauer_s=mess["dauer_s"], schleife=ist_schleife,
                   spitze_dbfs=mess["spitze_dbfs"], rms_dbfs=mess["rms_dbfs"], warum_passt_es=info["warum"], sicherheit=info["sicherheit"])
    for k in ("variante", "sound_id_basis", "schichten", "hinweis", "bett_sha256"):
        if k in info:
            eintrag[k] = info[k]
    eintrag["messung"] = {k: v for k, v in mess.items() if k not in ("dauer_s", "spitze_dbfs", "rms_dbfs")}
    return eintrag


def main():
    wahl = [a for a in sys.argv[1:] if not a.startswith("-")] or REIHENFOLGE
    alt = {}
    if os.path.exists(KATALOG):
        with open(KATALOG, encoding="utf-8") as f:
            alt = {e["sound_id"]: e for e in json.load(f).get("toene", [])}
    for sid in wahl:
        e = baue(sid)
        alt[sid] = e
        naht = ""
        if e["schleife"]:
            naht = "  Naht ok" if e["messung"]["naht"]["kein_sprung"] else "  NAHT PRUEFEN"
        print("%-30s %6.2f s  Spitze %6.2f  RMS %6.2f  Beginn %5.1f ms  %s%s" % (
            sid, e["dauer_s"], e["spitze_dbfs"], e["rms_dbfs"], e["messung"]["beginn_ms"], e["sicherheit"], naht))
    toene = [alt[k] for k in REIHENFOLGE if k in alt]
    kat = dict(
        film="aceleben01", gruppe=1, skript=SKRIPT,
        hinweise=[
            "Alle Dateien: 48 kHz, 24 Bit, Spitze bei -3 dBFS. Raumtöne (schleife: true) sind Stereo und nahtlos wiederholbar, Ereignisse sind Mono.",
            "quelle 'vidiq:<Name>': eine Aufnahme der kostenlosen vidIQ-Sammlung, nur geschnitten, geblendet und im Pegel angepasst (kleine Filter stehen in warum_passt_es).",
            "quelle 'erzeugt:<Skript>': vom Skript gebaut. 'schichten' nennt jede Zutat: Aufnahmen der Sammlung (vidiq:...) und selbst erzeugte Teile.",
            "Stimmen von Menschen sind nie erzeugt. Sie stammen immer aus der Sammlung.",
            "Die Originale der Sammlung liegen unverändert in ton/sfx/original/.",
            "Geprüft wurde mit Messungen, nicht mit dem Ohr. sicherheit sagt, wie gut Name und Messung zur Beschreibung passen. Alles mit 'mittel' oder 'niedrig' bitte abhören.",
            "segel_schlag_gross und wasserfontaene_gross sind die Varianten 'gross' aus dem Tonplan (E03 und H03). "
            "deck_tag__ohne_moewen ist deck_tag ohne die Möwen (für die Nacht-Bilder in E01).",
            "Die Anteile je Frequenzband (messung) sind ohne Fenster über die ganze Datei gerechnet. echte_spitze_dbfs ist die Spitze zwischen den Abtastwerten (4-fach feiner gerechnet).",
            "marineford_platz_eis nutzt ton/sfx/marineford_platz.wav von Gruppe 3 als Bett. Ändert sich diese Datei, muss marineford_platz_eis neu gebaut werden.",
        ],
        toene=toene)
    with open(KATALOG, "w", encoding="utf-8") as f:
        json.dump(kat, f, ensure_ascii=False, indent=1)
    print("Katalog:", KATALOG, "mit", len(toene), "Einträgen")


if __name__ == "__main__":
    main()
