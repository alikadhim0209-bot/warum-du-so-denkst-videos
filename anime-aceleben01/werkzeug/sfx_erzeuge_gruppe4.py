#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
sfx_erzeuge_gruppe4.py – baut die Geräusche der Sammel-Gruppe 4 für den Film aceleben01.

Was das Skript macht:
- Es liest die Originale aus ton/sfx/original/ (unverändert aus der kostenlosen vidIQ-Sammlung).
- Es schneidet, filtert, schichtet und pegelt sie. Wo die Sammlung nichts hat, erzeugt es
  kleine Anteile selbst (fester Seed, immer dasselbe Ergebnis).
- Es schreibt ton/sfx/<sound_id>.wav (48 kHz, 24 Bit) und ton/sfx/katalog_gruppe4.json.

Aufruf:   python3 werkzeug/sfx_erzeuge_gruppe4.py            (alle Töne)
          python3 werkzeug/sfx_erzeuge_gruppe4.py donner_fern (nur einzelne Töne, Katalog wird ergänzt)

Das Skript lädt nichts aus dem Netz. Fehlt ein Original, bricht es mit einer klaren Meldung ab.
Stimmen von Menschen werden nie künstlich erzeugt.

Zwei Dateien entstehen nebenbei:
- ton/sfx/wisch_sog__weich_kurz.wav            fertige Variante weich_kurz (die Mischung nimmt sie von selbst)
- ton/sfx/vorschlag/crew_flieht_rufe_mit_stimmen.wav   nur zum Anhören für Ali, die Mischung benutzt sie nicht
"""
import json
import os
import sys
import wave

import numpy as np

SR = 48000
SEED = 20261225
HIER = os.path.dirname(os.path.abspath(__file__))
FILM = os.path.dirname(HIER)
SFX = os.path.join(FILM, "ton", "sfx")
ORIG = os.path.join(SFX, "original")
KATALOG = os.path.join(SFX, "katalog_gruppe4.json")
SKRIPT = "werkzeug/sfx_erzeuge_gruppe4.py"
SPITZE_DB = -3.0

benutzt = []  # Originale, die der gerade gebaute Ton benutzt


# ---------------------------------------------------------------- Dateien lesen und schreiben

def lies_wav(pfad):
    w = wave.open(pfad, "rb")
    n, ch, sw, sr = w.getnframes(), w.getnchannels(), w.getsampwidth(), w.getframerate()
    roh = w.readframes(n)
    w.close()
    if sw == 3:
        a = np.frombuffer(roh, dtype=np.uint8).reshape(-1, 3).astype(np.int32)
        x = a[:, 0] | (a[:, 1] << 8) | (a[:, 2] << 16)
        x = np.where(x >= 1 << 23, x - (1 << 24), x).astype(np.float64) / (1 << 23)
    elif sw == 2:
        x = np.frombuffer(roh, dtype="<i2").astype(np.float64) / 32768.0
    elif sw == 4:
        x = np.frombuffer(roh, dtype="<i4").astype(np.float64) / 2.0 ** 31
    else:
        raise SystemExit("Unbekanntes WAV-Format: " + pfad)
    x = x.reshape(-1, ch)
    if sr != SR:
        t = np.arange(int(len(x) * SR / sr)) * sr / SR
        x = np.stack([np.interp(t, np.arange(len(x)), x[:, c]) for c in range(ch)], 1)
    return x


def schreibe_wav(pfad, x):
    x = np.clip(x, -1.0, 1.0)
    if x.ndim == 1:
        x = x[:, None]
    i = np.round(x * (2 ** 23 - 1)).astype(np.int32)
    b = np.empty((i.shape[0], i.shape[1], 3), dtype=np.uint8)
    b[:, :, 0] = i & 0xFF
    b[:, :, 1] = (i >> 8) & 0xFF
    b[:, :, 2] = (i >> 16) & 0xFF
    w = wave.open(pfad, "wb")
    w.setnchannels(x.shape[1])
    w.setsampwidth(3)
    w.setframerate(SR)
    w.writeframes(b.tobytes())
    w.close()


def Q(sid, a=None, b=None, mono=True):
    """Original aus der Sammlung holen. a, b in Sekunden. mono=True: Kanäle mitteln."""
    pfad = os.path.join(ORIG, sid + ".wav")
    if not os.path.exists(pfad):
        raise SystemExit("Original fehlt: " + pfad)
    if sid not in benutzt:
        benutzt.append(sid)
    x = lies_wav(pfad)
    x = x - x.mean(0)  # Gleichanteil weg
    i0 = int((a or 0) * SR)
    i1 = int(b * SR) if b is not None else len(x)
    x = x[i0:i1]
    if mono:
        return x.mean(1)
    if x.shape[1] == 1:
        x = np.repeat(x, 2, 1)
    return x


# ---------------------------------------------------------------- Werkzeuge

def db(v):
    return 20 * np.log10(max(float(v), 1e-9))


def lin(d):
    return 10 ** (d / 20.0)


def _filter(x, fkt):
    """Filter über die FFT (ohne Phasenfehler). Vorher mit Stille polstern."""
    if x.ndim == 2:
        return np.stack([_filter(x[:, c], fkt) for c in range(x.shape[1])], 1)
    p = int(0.25 * SR)
    y = np.concatenate([np.zeros(p), x, np.zeros(p)])
    S = np.fft.rfft(y)
    f = np.fft.rfftfreq(len(y), 1.0 / SR)
    return np.fft.irfft(S * fkt(f), len(y))[p:p + len(x)]


def hoch(x, fc, n=2):
    """Hochpass: lässt alles über fc durch."""
    return _filter(x, lambda f: 1.0 / np.sqrt(1.0 + (fc / np.maximum(f, 1e-3)) ** (2 * n)))


def tief(x, fc, n=2):
    """Tiefpass: lässt alles unter fc durch."""
    return _filter(x, lambda f: 1.0 / np.sqrt(1.0 + (f / fc) ** (2 * n)))


def tempo(x, f):
    """Schneller (f > 1, heller) oder langsamer (f < 1, tiefer) abspielen."""
    if f > 1.0:
        x = tief(x, 0.45 * SR / f, 4)
    n = int(len(x) / f)
    t = np.arange(n) * f
    i = np.arange(len(x))
    if x.ndim == 2:
        return np.stack([np.interp(t, i, x[:, c]) for c in range(x.shape[1])], 1)
    return np.interp(t, i, x)


def blende(x, ein=0.003, aus=0.05):
    """Weich ein- und ausblenden (Sekunden)."""
    x = x.copy()
    n1, n2 = min(int(ein * SR), len(x)), min(int(aus * SR), len(x))
    if n1 > 1:
        k = 0.5 - 0.5 * np.cos(np.pi * np.arange(n1) / n1)
        x[:n1] = x[:n1] * (k if x.ndim == 1 else k[:, None])
    if n2 > 1:
        k = 0.5 + 0.5 * np.cos(np.pi * np.arange(n2) / n2)
        x[-n2:] = x[-n2:] * (k if x.ndim == 1 else k[:, None])
    return x


def stereo(x, pan=0.0):
    """Mono nach Stereo. pan −1 = links, 0 = Mitte, +1 = rechts."""
    if x.ndim == 2:
        return x
    w = (pan + 1) * np.pi / 4
    return np.stack([x * np.cos(w) * np.sqrt(2), x * np.sin(w) * np.sqrt(2)], 1)


def mische(schichten, laenge=None):
    """schichten: Liste (Signal, Start in s, Pegel in dB). Mono, außer eine Schicht ist Stereo."""
    ist_stereo = any(s[0].ndim == 2 for s in schichten)
    ende = max(int(s[1] * SR) + len(s[0]) for s in schichten)
    n = int(laenge * SR) if laenge else ende
    out = np.zeros((n, 2)) if ist_stereo else np.zeros(n)
    for sig, start, pegel in schichten:
        if ist_stereo:
            sig = stereo(sig)
        i = int(start * SR)
        m = min(len(sig), n - i)
        if m > 0:
            out[i:i + m] += sig[:m] * lin(pegel)
    return out


def spitze(x):
    return float(np.abs(x).max())


def rms(x):
    return float(np.sqrt((x ** 2).mean()))


def auf_spitze(x, ziel_db=0.0):
    return x * lin(ziel_db) / max(spitze(x), 1e-9)


def auf_rms(x, ziel_db):
    return x * lin(ziel_db) / max(rms(x), 1e-9)


def huelle(x, ms=5):
    m = x.mean(1) if x.ndim == 2 else x
    k = int(SR * ms / 1000)
    n = len(m) // k
    return np.sqrt((m[:n * k].reshape(n, k) ** 2).mean(1) + 1e-20)


def stille_weg(x, schwelle_db=-32.0):
    """Stille am Anfang abschneiden: Start kurz bevor der Pegel die Schwelle (unter dem Höchstwert) erreicht."""
    e = 20 * np.log10(huelle(x))
    idx = np.where(e > e.max() + schwelle_db)[0]
    i0 = max(0, idx[0] * int(SR * 0.005) - int(SR * 0.004)) if len(idx) else 0
    return x[i0:]


def weich_begrenzen(x, knie=0.5):
    """Einzelne Spitzen (Knacken) sanft begrenzen."""
    s = spitze(x)
    return np.tanh(x / (s * knie)) * s * knie


def hall(x, dauer=1.2, anteil=0.3, hell=3000.0, seed=0):
    """Einfacher Hall: Faltung mit abklingendem Rauschen. Macht einen Ton fern."""
    rng = np.random.default_rng(SEED + seed)
    n = int(dauer * SR)
    ir = rng.standard_normal(n) * np.exp(-6.9 * np.arange(n) / n)
    ir = tief(ir, hell, 2)
    ir[:int(0.012 * SR)] = 0.0
    ir /= np.sqrt((ir ** 2).sum())
    m = x.mean(1) if x.ndim == 2 else x
    N = len(m) + n
    nass = np.fft.irfft(np.fft.rfft(m, N) * np.fft.rfft(ir, N), N)
    trocken = np.concatenate([m, np.zeros(n)])
    return trocken * (1 - anteil) + nass * anteil


def ring(x, ziel_s, teile=1, x_s=0.6):
    """Nahtlose Schleife der Länge ziel_s. Mehrere Teilstücke werden im Kreis überblendet,
    auch das Ende mit dem Anfang (gleiche Leistung)."""
    n = int(ziel_s * SR)
    X = int(x_s * SR)
    L = n // teile
    stueck = L + X
    if stueck > len(x):
        raise SystemExit("Quelle zu kurz für die Schleife")
    starts = [0] if teile == 1 else [int(i * (len(x) - stueck) / (teile - 1)) for i in range(teile)]
    out = np.zeros((n,) + x.shape[1:])
    auf = np.sin(0.5 * np.pi * np.arange(X) / X)
    ab = np.cos(0.5 * np.pi * np.arange(X) / X)
    if x.ndim == 2:
        auf, ab = auf[:, None], ab[:, None]
    for i, s0 in enumerate(starts):
        st = x[s0:s0 + stueck].copy()
        st[:X] *= auf
        st[-X:] *= ab
        pos = i * L
        idx = (pos + np.arange(stueck)) % n
        np.add.at(out, idx, st)
    return out


def pruefe_naht(x):
    """Misst die Naht einer Schleife: Sprung am Übergang und Pegel vor und nach der Naht."""
    m = x.mean(1) if x.ndim == 2 else x
    d = np.abs(np.diff(m))
    sprung = abs(m[0] - m[-1])
    typisch = float(np.percentile(d, 99.9))
    k = int(0.1 * SR)
    vor, nach = rms(m[-k:]), rms(m[:k])
    # Pegelgang über die Naht in 20-ms-Schritten, verglichen mit dem Rest
    doppelt = np.concatenate([m[-int(0.5 * SR):], m[:int(0.5 * SR)]])
    e = 20 * np.log10(huelle(doppelt, 20))
    alle = 20 * np.log10(huelle(m, 20))
    return {
        "sprung_am_uebergang": round(sprung, 6),
        "groesster_ueblicher_schritt": round(typisch, 6),
        "pegel_vor_naht_db": round(db(vor), 1),
        "pegel_nach_naht_db": round(db(nach), 1),
        "pegelschwankung_naht_db": round(float(e.max() - e.min()), 1),
        "pegelschwankung_gesamt_db": round(float(alle.max() - alle.min()), 1),
        "ok": bool(sprung <= typisch * 1.5 and abs(db(vor) - db(nach)) < 6.0),
    }


def beginn_ms(x):
    e = 20 * np.log10(huelle(x, 2))
    idx = np.where(e > e.max() - 30.0)[0]
    return round(float(idx[0] * 2.0), 1) if len(idx) else 0.0


def ebne(x, fenster_s=0.8, staerke=0.75):
    """Langsame Pegel-Schwankungen glätten (für ruhige Raumtöne).
    Der Pegel wird in Schritten von 50 ms gemessen, über fenster_s geglättet und zum Teil ausgeglichen."""
    m = x.mean(1) if x.ndim == 2 else x
    k = int(0.05 * SR)
    n = len(m) // k
    e = np.sqrt((m[:n * k].reshape(n, k) ** 2).mean(1) + 1e-12)
    w = max(3, int(fenster_s / 0.05) | 1)
    kern = np.hanning(w + 2)[1:-1]
    kern /= kern.sum()
    e = np.convolve(np.pad(e, w // 2, mode="edge"), kern, mode="valid")
    g = (e.mean() / e) ** staerke
    g = np.interp(np.arange(len(m)), (np.arange(n) + 0.5) * k, g)
    return x * (g if x.ndim == 1 else g[:, None])


def auf_laenge(x, s):
    """Mit Stille auffüllen, bis der Ton mindestens s Sekunden lang ist."""
    n = int(round(s * SR))
    if len(x) >= n:
        return x
    return np.concatenate([x, np.zeros((n - len(x),) + x.shape[1:])])


# ---------------------------------------------------------------- Die Töne
# Jede Funktion gibt (Signal, Eintrag) zurück. Der Eintrag enthält den Text für den Katalog.

def stiefel_scharren_leder():
    stein = Q("foley-footstep-on-stone-11949", 0, 0.2)
    schlurf = hoch(Q("foley-slippers-shuffle-7127"), 300)
    s1 = blende(schlurf[int(1.545 * SR):int(1.66 * SR)], 0.002, 0.05)
    s2 = blende(schlurf[int(1.725 * SR):int(1.86 * SR)], 0.002, 0.05)
    leder = blende(Q("foley-leather-coat-pulled-tight-1473", 0, 0.75), 0.01, 0.1)
    x = mische([
        (auf_spitze(stein), 0.0, -3), (auf_spitze(s1), 0.0, -3),
        (auf_spitze(tempo(stein, 1.08)), 0.31, -7), (auf_spitze(s2), 0.31, -6),
        (auf_spitze(leder), 0.05, -11),
    ])
    return blende(x, 0.002, 0.08), dict(
        schleife=False, sicherheit="mittel",
        warum="Drei echte Aufnahmen übereinander: ein Schritt auf Stein, zweimal Scharren einer Sohle, dazu knarrendes Leder. "
              "Messung: zwei Einsätze im Abstand von 0,31 s (Schritt mit Scharren, der zweite leiser). Das Leder liegt leise darunter, "
              "bei 500 bis 2000 Hz, und schwillt weich an. "
              "Das Scharren stammt von Hausschuhen, nicht von Stiefeln. Darum nur mittel.")


def poltern_kisten_katze():
    koerper = Q("foley-body-falling-11951", 0, 0.44)
    kiste1 = Q("foley-wooden-crate-breaking-11927", 0, 0.47)
    kiste2 = Q("boom-wood-crate-collision-impact-tight-13340", 0, 0.34)
    matte = blende(Q("boom-gym-mat-body-fall-impact-heavy-13348", 0, 0.6), 0.002, 0.3)
    knack = blende(Q("foley-wooden-packing-crate-breaking-slow-crack-14018", 0, 0.9), 0.002, 0.3)
    krug = blende(tempo(Q("foley-ceramic-plate-strike-tap-13928", 0, 0.5), 0.8), 0.001, 0.25)
    katze = blende(hoch(Q("nature-cat-hiss-14314", 0.03, 0.62), 400), 0.02, 0.2)
    x = mische([
        (auf_spitze(koerper), 0.0, 0), (auf_spitze(kiste1), 0.02, -2), (auf_spitze(knack), 0.08, -8),
        (auf_spitze(kiste2), 0.24, -3), (auf_spitze(matte), 0.27, -5),
        (auf_spitze(krug), 0.55, -9), (auf_spitze(katze), 0.68, -7),
    ])
    return blende(x, 0.001, 0.12), dict(
        schleife=False, sicherheit="mittel",
        warum="Schichten aus der Sammlung: zwei dumpfe Körper-Aufschläge, zwei brechende Holzkisten, Holzknacken, "
              "ein Keramik-Klang für den Krug bei 0,55 s und ein Katzenfauchen ab 0,68 s. "
              "Messung: harter Anschlag bei 0 s, zweiter Schlag bei 0,25 s, das Fauchen liegt bei 2 bis 6 kHz. "
              "Der Krug ist ein angeschlagener Teller, tiefer abgespielt. Darum mittel.")


def schiffshorn_fern():
    horn = Q("foley-ship-horn-7157", 0.03, 2.1)
    horn = blende(horn, 0.008, 0.5)
    x = hall(tief(horn, 900, 2), dauer=1.4, anteil=0.35, hell=1500, seed=3)
    return blende(x, 0.004, 0.6), dict(
        schleife=False, sicherheit="hoch",
        warum="Ein Schiffshorn aus der Sammlung. Messung: gleichmäßiger Ton mit Grundton 65 Hz, also tief. "
              "Die Höhen über 900 Hz sind abgesenkt und ein Hall ist dazu gemischt. So klingt es fern über dem Wasser.")


def stoff_rascheln():
    x = hoch(Q("foley-cloth-rustle-12317"), 150)
    x = x[int(0.15 * SR):int(0.75 * SR)]
    return blende(x, 0.01, 0.15), dict(
        schleife=False, sicherheit="mittel",
        warum="Stoff-Rascheln aus der Sammlung, der lauteste Teil (0,6 s). Messung: breites Rauschen ohne Ton, "
              "zwei kleine Spitzen. Unter 150 Hz lag ein Rumpeln, das ist weggefiltert.")


def huette_berg():
    L = 8.0
    feuer = ring(hoch(Q("nature-pine-log-camp-steady-flame-3235"), 60), L, 1, 0.8)
    knistern = weich_begrenzen(hoch(Q("nature-open-campfire-crackle-6250"), 400), 0.35)
    knistern = ring(knistern, L, 1, 0.8)
    voegel = ring(Q("nature-forest-by-day-11483", 0, 8.4, mono=False), L, 2, 0.6)
    wind = ring(Q("nature-wind-through-oak-leaves-breeze-14885", mono=False), L, 1, 0.8)
    x = mische([
        (stereo(auf_rms(feuer, -30), -0.25), 0, 0), (stereo(auf_rms(knistern, -34), -0.25), 0, 0),
        (auf_rms(voegel, -31), 0, 0), (auf_rms(wind, -34), 0, 0),
    ], L)
    return x, dict(
        schleife=True, sicherheit="mittel",
        warum="Vier Schichten aus der Sammlung: gleichmäßige Lagerfeuer-Flamme, Knistern, Wald am Tag mit Vögeln, Wind in Eichenblättern. "
              "Messung: gleichmäßiger Pegel, Vögel bei 2 bis 6 kHz, Feuer bei 150 bis 500 Hz. Jede Schicht ist für sich nahtlos geschleift. "
              "Die Wäscheleine ist nicht zu hören, dafür gab es nichts Passendes.")


def wisch_iris():
    x = Q("whoosh-fabric-sail-billow-whoosh-pull-in-14832", mono=False)
    x = tief(tempo(x, 0.56), 6000)
    x = stille_weg(x, -24)
    return blende(x, 0.006, 0.05), dict(
        schleife=False, sicherheit="mittel",
        warum="Ein Stoff-Wisch aus der Sammlung, der nach innen zieht (Name: pull-in). Langsamer abgespielt, damit er 0,9 s dauert und weicher klingt. "
              "Messung: Pegel steigt stetig an und endet kurz, kein harter Anschlag, Schwerpunkt um 1 kHz.")


def ast_knarrt_blaetter():
    knarr = Q("foley-creak-in-the-distance-13628", 0.15, 0.78)
    knarr = blende(tief(tempo(knarr, 0.75), 5000), 0.02, 0.12)
    blatt = Q("nature-leaf-rustle-11965")
    x = mische([
        (auf_spitze(knarr), 0.0, 0),
        (auf_spitze(blende(blatt, 0.01, 0.08)), 0.10, -7),
        (auf_spitze(blende(tempo(blatt, 0.9), 0.01, 0.1)), 0.46, -10),
    ])
    return blende(x, 0.005, 0.1), dict(
        schleife=False, sicherheit="mittel",
        warum="Ein Knarren aus der Sammlung, tiefer abgespielt, damit es nach einem dicken Ast klingt. Dazu zweimal Blätter-Rascheln. "
              "Messung: viele kleine Einsätze dicht hintereinander (so knarrt Holz), Grundton nach dem Absenken um 500 Hz, Rascheln bei 3 kHz.")


def kinderschritte_erde_weg():
    q = Q("foley-footsteps-on-dirt-11429")
    schritte = []
    for i, t in enumerate([0.11, 0.91, 1.76]):
        s = q[int((t - 0.03) * SR):int((t + 0.22) * SR)]
        s = hoch(tempo(s, 1.12), 150)
        s = tief(s, [6000, 4000, 2500][i])
        schritte.append((auf_spitze(blende(s, 0.003, 0.06)), i * 0.30, [0, -4.5, -9][i]))
    x = mische(schritte)
    return blende(x, 0.002, 0.08), dict(
        schleife=False, sicherheit="mittel",
        warum="Drei einzelne Schritte auf Erde aus der Sammlung. Etwas schneller abgespielt, damit sie leichter klingen (Kind). "
              "Abstand 0,3 s. Jeder Schritt ist leiser und dumpfer als der davor: Die Schritte entfernen sich. "
              "Die Aufnahme stammt von einem Erwachsenen. Darum mittel.")


def _sog():
    x = Q("whoosh-reverse-suction-14672", 1.05, 1.92, mono=False)
    x = tief(tempo(x, 0.9), 3000)
    n = len(x)
    # Der Sog muss bis zum Ende anschwellen: Rampe von −22 dB auf vollen Pegel
    rampe = 0.08 + 0.92 * (np.arange(n) / n) ** 1.8
    x = x * rampe[:, None]
    luft = Q("whoosh-low-air-displacement-0126", 0.0, 0.8)
    luft = luft * (np.arange(len(luft)) / len(luft)) ** 1.5
    start = max(0.0, n / SR - len(luft) / SR)
    return mische([(auf_spitze(x), 0.0, 0), (auf_spitze(luft), start, -7)])


def wisch_sog():
    x = blende(_sog(), 0.006, 0.035)
    # Fertige Variante weich_kurz (I03): die letzten 0,6 s, lang und weich eingeblendet.
    # So bleiben die lauteste Stelle und das trockene Ende erhalten. Die Mischung nimmt diese Datei von selbst.
    kurz = blende(x[-int(0.6 * SR):], 0.3, 0.0)
    kurz = auf_spitze(kurz, SPITZE_DB)
    schreibe_wav(os.path.join(SFX, "wisch_sog__weich_kurz.wav"), kurz)
    return x, dict(
        schleife=False, sicherheit="mittel",
        warum="Ein rückwärts laufender Sog aus der Sammlung (Name: reverse suction), dazu tiefe Luft. Etwas langsamer abgespielt und die Höhen über 3 kHz gesenkt, damit er dumpf ist. "
              "Messung: Pegel steigt stetig bis zum Ende und bricht dann in 35 ms ab. So endet er trocken. "
              "Die Variante weich_kurz liegt als eigene Datei daneben.",
        zusatz={"varianten_dateien": [{
            "variante": "weich_kurz", "datei": "ton/sfx/wisch_sog__weich_kurz.wav",
            "dauer_s": round(len(kurz) / SR, 3), "spitze_dbfs": round(db(spitze(kurz)), 1), "rms_dbfs": round(db(rms(kurz)), 1),
            "was": "Die letzten 0,6 s des Sogs, über 0,3 s weich eingeblendet. Die lauteste Stelle liegt kurz vor dem Ende, das Ende ist trocken wie beim ganzen Sog."}]})


def schniefen_kind():
    x = Q("reaction-sniffling-14575", 0.64, 0.93)
    x = blende(tempo(x, 1.08), 0.01, 0.05)
    x = stille_weg(x, -30)
    return auf_laenge(x, 0.5), dict(
        schleife=False, sicherheit="mittel",
        warum="Echtes Schniefen aus der Sammlung, davon ein einzelner Zug. Messung: ein Ereignis von 0,25 s, Rauschen ohne Stimmton, Schwerpunkt um 4 kHz. "
              "Leicht höher abgespielt (8 %), damit es jünger klingt. Ob die Aufnahme von einem Kind stammt, sagt der Name nicht. "
              "Der Ton ist 0,27 s lang, der Rest bis 0,5 s ist Stille.")


def schalen_anstossen():
    x = Q("foley-ceramic-cup-clink-01", 0.0, 0.42)
    return blende(x, 0.001, 0.1), dict(
        schleife=False, sicherheit="hoch",
        warum="Keramik-Tassen stoßen an, aus der Sammlung. Messung: drei helle Anschläge bei 0, 0,13 und 0,22 s, Schwerpunkt über 3 kHz, schnell verklungen. "
              "Passt zu drei Schalen.")


def wisch_flamme():
    zisch = blende(Q("fun-fireball-launch-12197"), 0.06, 0.2)
    tiefes = blende(Q("nature-fire-whoosh-12604", 0.35, 1.3), 0.05, 0.3)
    x = mische([(auf_spitze(zisch), 0.0, 0), (auf_spitze(tiefes), 0.0, -9)])
    return blende(stille_weg(x, -30), 0.01, 0.2), dict(
        schleife=False, sicherheit="mittel",
        warum="Zwei Feuer-Töne aus der Sammlung: ein Feuerball (helles Fauchen) und ein tiefer Feuer-Wisch. "
              "Messung: Pegel schwillt in 0,1 s an und fällt in 0,6 s ab, breites Rauschen von 100 Hz bis 6 kHz. Das ist ein Fauchen im Vorbeiziehen.")


def koerper_sacken_saebel():
    k1 = Q("foley-body-falling-11951", 0, 0.44)
    k2 = blende(Q("boom-gym-mat-body-fall-impact-heavy-13348", 0, 0.5), 0.002, 0.25)
    k3 = blende(Q("foley-heavy-padded-thump-12965", 0, 0.45), 0.002, 0.15)
    schutt = Q("foley-cracking-a-rock-and-scattering-loose-debris-16388")
    klirr = Q("foley-metal-clang-11930")
    x = mische([
        (auf_spitze(k1), 0.0, 0), (auf_spitze(k2), 0.17, -3), (auf_spitze(tempo(k1, 0.9)), 0.34, -2),
        (auf_spitze(k3), 0.52, -4), (auf_spitze(schutt), 0.05, -10),
        (auf_spitze(klirr), 0.70, -5), (auf_spitze(blende(tempo(klirr, 1.07), 0.001, 0.2)), 0.90, -13),
    ])
    return blende(x, 0.001, 0.15), dict(
        schleife=False, sicherheit="mittel",
        warum="Vier dumpfe Körper-Aufschläge aus der Sammlung bei 0, 0,17, 0,34 und 0,52 s, darunter loser Schutt. "
              "Bei 0,7 s klirrt Metall und springt einmal nach: der Säbel. Messung: die Schläge liegen unter 150 Hz, das Klirren bei 2 bis 6 kHz. Keine Stimmen.")


def flagge_flattert():
    # Zeltplane schlägt im Wind. Der Ausschnitt beginnt genau auf einem Schlag. Dort liegen die Schläge dicht.
    q = Q("foley-tent-canvas-flapping-in-a-snowstorm-16530", 5.185, 6.26)
    x = hoch(q, 150, 3)  # unter 150 Hz absenken, damit der Sturm nicht dröhnt
    return blende(x, 0.001, 0.2), dict(
        schleife=False, sicherheit="mittel",
        warum="Eine Flagge gibt es in der Sammlung nicht (gesucht: flag flapping, banner flapping, sail flapping, cloth flutter, canvas flapping). "
              "Genommen ist eine Zeltplane, die im Wind schlägt (Name: tent canvas flapping), 1,07 s aus der Stelle mit den dichtesten Schlägen. Unter 150 Hz abgesenkt. "
              "Messung: einzelne kurze Schläge, 10 bis 15 dB über dem Grund, im Abstand von meist 0,04 bis 0,08 s (18 Schläge in 1 s). Die Hülle in 10-ms-Schritten springt im Mittel um 6 dB. "
              "Das meiste liegt bei 500 bis 2000 Hz. Es ist eine Zeltplane, keine Flagge. Darum nur mittel.")


def wisch_blinzeln():
    tupf = blende(Q("foley-heavy-padded-thump-12965", 0, 0.5), 0.004, 0.2)
    luft = blende(Q("whoosh-low-air-displacement-0126", 0.1, 0.72), 0.08, 0.3)
    x = tief(mische([(auf_spitze(tupf), 0.0, 0), (auf_spitze(luft), 0.0, -9)]), 1200)
    return blende(x, 0.004, 0.25), dict(
        schleife=False, sicherheit="hoch",
        warum="Ein gepolsterter dumpfer Schlag aus der Sammlung, dazu leise tiefe Luft. Alles über 1,2 kHz ist abgesenkt. "
              "Messung: weicher Einsatz, 70 % der Energie bei 150 bis 500 Hz, Schwerpunkt um 350 Hz, nichts über 2 kHz, klingt in 0,6 s aus. Keine Schärfe.")


def meer_tag_deck_spade():
    L = 14.0
    wellen = ring(Q("nature-ocean-waves-0711"), L, 2, 0.7)
    rumpf = ring(Q("nature-water-against-boat-hull-0716"), L, 2, 0.7)
    holz = ring(hoch(Q("foley-ship-at-sea-12649"), 80), L, 2, 0.7)
    tau = blende(Q("foley-rope-creak-12452", 0.1, 1.4), 0.05, 0.2)
    knarr = blende(tempo(Q("foley-creak-in-the-distance-13627"), 0.8), 0.03, 0.15)
    moewe = blende(Q("nature-seagull-call-0783"), 0.02, 0.15)
    moewe_fern = blende(Q("nature-gull-call-distant-13596", mono=False), 0.05, 0.3)
    x = mische([
        (stereo(auf_rms(wellen, -27)), 0, 0), (stereo(auf_rms(rumpf, -31), 0.2), 0, 0),
        (stereo(auf_rms(holz, -33), -0.2), 0, 0),
        (stereo(auf_spitze(tau, -22), -0.4), 2.6, 0), (stereo(auf_spitze(knarr, -23), 0.35), 8.9, 0),
        (stereo(auf_spitze(moewe, -19), 0.45), 5.3, 0), (auf_spitze(moewe_fern, -23), 10.2, 0),
    ], L)
    return x, dict(
        schleife=True, sicherheit="mittel",
        warum="Schichten aus der Sammlung: Meereswellen, Wasser am Bootsrumpf, ein Schiff auf See (Holz), ein Tau knarrt bei 2,6 s, "
              "Holz knarrt bei 8,9 s, Möwen bei 5,3 und 10,2 s. Messung: gleichmäßiges Rauschen der Wellen, die Rufe der Möwen liegen bei 700 bis 1500 Hz. "
              "Die Einzel-Ereignisse liegen weit weg von der Naht. Wellen, Rumpf und Möwen sind dieselben Aufnahmen wie bei meer_tag (Gruppe 2). So passen beide Töne zusammen.",
        hinweis="Die Schleife wiederholt sich in sich: Die Originale sind höchstens 9,5 s lang, die Schleife 14 s. Etwa 5 s Wellen kommen darum zweimal vor "
                "(Abstand 5,2 s, Ähnlichkeit der ganzen Mischung 0,35). Die Naht ist sauber. Eine zweite passende Wellen-Aufnahme hat die Sammlung nicht "
                "(nur Brandung an Küsten und eine Höhle). Bei −27 dB fällt es kaum auf. Ein Mensch sollte D01 und D02 einmal anhören.")


def feuerstoss():
    koerper = Q("fun-fireball-launch-12198", 0.05, 1.74)
    zisch = Q("fun-fireball-launch-12197")
    rauschen = blende(Q("nature-fire-whoosh-12603", 0.1, 1.6), 0.03, 0.4)
    zisch2 = blende(tempo(zisch, 0.8), 0.05, 0.3)
    x = mische([(auf_spitze(koerper), 0.0, -3), (auf_spitze(zisch), 0.0, 0), (auf_spitze(zisch2), 0.35, -3), (auf_spitze(rauschen), 0.0, -5)])
    return blende(x, 0.002, 0.35), dict(
        schleife=False, sicherheit="mittel",
        warum="Drei Feuer-Töne aus der Sammlung übereinander: ein großer Feuerball (tiefes Brüllen um 100 Hz), ein kurzer Feuerball (helles Fauchen, zweimal versetzt) und ein Feuer-Wisch. "
              "Messung: sofortiger Einsatz, größter Pegel nach 0,3 s, klingt in 1,7 s aus, breit von 60 Hz bis 6 kHz.")


def fuss_fest_planke():
    steg = Q("foley-hollow-footsteps-on-a-wooden-dock-6206", 2.07, 2.47)
    stiefel = Q("foley-heavy-boot-stomp-0631")
    x = mische([(auf_spitze(stille_weg(steg, -25)), 0.0, 0), (auf_spitze(stiefel), 0.0, -7)])
    return blende(x, 0.001, 0.1), dict(
        schleife=False, sicherheit="hoch",
        warum="Ein einzelner Schritt auf einem hohlen Holzsteg aus der Sammlung, dazu leise ein Stiefel-Tritt. "
              "Messung: ein Anschlag, danach klingt das Holz in 0,3 s aus, fast alles unter 500 Hz.")


def feuer_trifft_wasser():
    fauchen = blende(Q("fun-fireball-launch-12197", 0, 0.55), 0.002, 0.25)
    klatsch = Q("foley-pool-lane-splash-0697", 0, 0.95)
    klatsch = blende(klatsch * np.exp(-2.2 * np.arange(len(klatsch)) / SR), 0.002, 0.2)
    tauch = blende(Q("nature-underwater-plunge-0744", 0, 0.5), 0.002, 0.25)
    dampf = blende(Q("boom-industrial-steam-release-far-field-14594", 0.3, 1.4), 0.12, 0.55)
    zisch = blende(Q("foley-anvil-blow-followed-by-a-hiss-of-steam-15918", 0.50, 1.10), 0.02, 0.3)
    x = mische([
        (auf_spitze(fauchen), 0.0, -2), (auf_spitze(klatsch), 0.12, -1), (auf_spitze(tauch), 0.12, -5),
        (auf_spitze(dampf), 0.2, -7), (auf_spitze(zisch), 0.25, -9),
    ])
    return blende(x, 0.002, 0.3), dict(
        schleife=False, sicherheit="mittel",
        warum="Schichten aus der Sammlung: Feuerball (Fauchen) bei 0 s, Wasser-Klatschen und dumpfes Eintauchen bei 0,12 s, danach Dampf-Zischen. "
              "Messung: Einsatz sofort, zweiter Einsatz bei 0,12 s, das Zischen liegt über 2 kHz und klingt bis 1,3 s aus. "
              "Für die Variante zweimal den Ton zweimal hintereinander setzen.")


def _crew_schritte():
    a = Q("foley-running-in-boots-6210")
    k = Q("foley-running-on-gravel-11713")
    k1 = k[int(0.02 * SR):int(1.75 * SR)]
    k2 = tempo(k[int(2.02 * SR):int(3.75 * SR)], 1.07)
    k3 = tempo(hoch(Q("foley-running-footsteps-on-gravel-6202", 3.85, 5.6), 90), 1.06)
    l1 = a[int(0.05 * SR):int(1.65 * SR)]
    l2 = tempo(a[int(3.15 * SR):int(4.9 * SR)], 1.08)
    l3 = tempo(a[int(1.5 * SR):int(3.2 * SR)], 0.94)
    # Die Läufer sind gegeneinander versetzt, damit die Tritte dicht aufeinander folgen.
    x = mische([
        (stereo(auf_spitze(l1), -0.5), 0.0, -2), (stereo(auf_spitze(l2), 0.5), 0.07, -3),
        (stereo(auf_spitze(l3), 0.15), 0.13, -5),
        (stereo(auf_spitze(k1), -0.25), 0.0, -6), (stereo(auf_spitze(k2), 0.35), 0.10, -7),
        (stereo(auf_spitze(k3), 0.0), 0.17, -8),
    ], 1.68)
    return blende(stille_weg(x, -26), 0.002, 0.3)


def crew_flieht_rufe():
    x = _crew_schritte()
    # Vorschlag nur zum Anhören: dieselben Schritte, dazu echte Stimmen einer erschrockenen Gruppe.
    # Die Mischung benutzt diese Datei nicht. Ali entscheidet.
    quellen = list(benutzt)
    stimmen = blende(Q("reaction-worried-group-gasp-13679", 0.95, 2.45), 0.05, 0.4)
    benutzt[:] = quellen
    v = mische([(x, 0.0, 0), (stereo(auf_spitze(stimmen)), 0.05, -5)])
    v = auf_spitze(blende(v, 0.002, 0.3), SPITZE_DB)
    ordner = os.path.join(SFX, "vorschlag")
    os.makedirs(ordner, exist_ok=True)
    schreibe_wav(os.path.join(ordner, "crew_flieht_rufe_mit_stimmen.wav"), v)
    return x, dict(
        schleife=False, sicherheit="niedrig",
        hinweis="FEHLT ZUM TEIL: Die Datei enthält nur die vielen Schritte. Rufe von fliehenden Männern gibt es in der kostenlosen Sammlung nicht. "
                "Gesucht in allen Familien, gezielt in reaction, foley und horror: men shouting, group of men yelling, soldiers shouting, pirates shouting, "
                "male shout fear, battle cry, war cry, riot, angry mob, man scream, panic, crowd running, people fleeing und weitere. "
                "Gefunden wurden nur: Sieges-Rufe, Freuden-Rufe, Jubel, Buh-Rufe, eine schreiende Menge (Grundton 680 bis 820 Hz, also hohe Schreie) "
                "und eine erschrockene Gruppe (worried group gasp). Stimmen werden nicht künstlich gebaut. "
                "Ali muss entscheiden: (a) den Ton ohne Stimmen nehmen und den Eintrag im Tonplan auf „Viele Schritte“ ändern, "
                "(b) die Rufe später aus einer anderen Quelle holen, oder (c) den Vorschlag anhören: "
                "ton/sfx/vorschlag/crew_flieht_rufe_mit_stimmen.wav. Das sind dieselben Schritte, dazu die erschrockene Gruppe aus der Sammlung "
                "(echte Stimmen, unverändert, Grundtöne 200 bis 330 Hz, schwillt etwa 0,8 s an). Das ist ein erschrockenes „Oh“ einer Gruppe, kein Rufen beim Rennen. "
                "Dieselbe Aufnahme steckt mit ihrem Anfang auch in raeuber_schrecken (B01). Darum ist es nur ein Vorschlag.",
        warum="Sechs Läufer aus drei Lauf-Aufnahmen der Sammlung übereinander, gegeneinander versetzt und im Stereobild verteilt: dreimal Rennen in Stiefeln, dreimal Rennen auf Kies. "
              "Alle sind draußen aufgenommen, kein Flur und kein Beton mehr. Der Kies liegt leiser darunter, als loses Geröll auf dem Fels. "
              "Messung: dichte Folge von Tritten ohne Pause. Die Rufe der Crew fehlen.",
        zusatz={"fehlt": True, "fehlt_was": "Rufe der Crew (Stimmen). Die Schritte sind da.",
                "vorschlag_zum_anhoeren": "ton/sfx/vorschlag/crew_flieht_rufe_mit_stimmen.wav",
                "vorschlag_quelle": " + ".join("vidiq:" + q for q in quellen) + " + vidiq:reaction-worried-group-gasp-13679"})


def geschirr_blink_abwehr():
    teller = blende(Q("foley-stacking-plates-11725", 0, 0.45), 0.001, 0.1)
    blink = Q("foley-bright-cutlery-ping-12984")
    stoss = blende(Q("foley-heavy-padded-thump-12965", 0, 0.3), 0.002, 0.12)
    klaps = tief(Q("foley-single-sharp-hand-clap-12003"), 2500)
    x = mische([
        (auf_spitze(teller), 0.0, -2), (auf_spitze(blink), 0.22, -4),
        (auf_spitze(stoss), 0.45, 0), (auf_spitze(klaps), 0.45, -10),
    ])
    return blende(x, 0.001, 0.1), dict(
        schleife=False, sicherheit="mittel",
        warum="Drei Teile aus der Sammlung in der Reihenfolge der Handlung: Teller klappern (0 bis 0,4 s), ein heller Besteck-Klang als Blinkton bei 0,22 s (über 6 kHz), "
              "dann ein dumpfer gepolsterter Stoß bei 0,45 s (unter 150 Hz). Gesamt 0,75 s.")


def deck_nacht():
    L = 16.0
    rumpf = ring(tief(Q("nature-water-against-boat-hull-0716"), 3500), L, 2, 0.8)
    wellen = ring(tief(Q("nature-ocean-waves-0711"), 1500), L, 2, 0.8)
    holz = ring(hoch(Q("foley-ship-at-sea-12649"), 80), L, 3, 0.7)
    feuer = weich_begrenzen(tief(hoch(Q("nature-open-campfire-crackle-6250"), 500), 3000), 0.35)
    feuer = ring(feuer, L, 2, 0.8)
    laterne = Q("foley-squeaky-hinge-on-a-ship-14957", 0.0, 0.55)
    lat1 = hall(blende(laterne, 0.02, 0.1), 0.5, 0.2, 3000, 5)
    lat2 = hall(blende(tempo(laterne, 0.94), 0.02, 0.1), 0.5, 0.2, 3000, 6)
    x = mische([
        (stereo(auf_rms(rumpf, -28), 0.1), 0, 0), (stereo(auf_rms(wellen, -31), -0.1), 0, 0),
        (stereo(auf_rms(holz, -33), -0.25), 0, 0), (stereo(auf_rms(feuer, -41), 0.5), 0, 0),
        (stereo(auf_spitze(lat1, -24), -0.4), 4.1, 0), (stereo(auf_spitze(lat2, -26), -0.4), 11.6, 0),
    ], L)
    return x, dict(
        schleife=True, sicherheit="mittel",
        warum="Schichten aus der Sammlung: Wasser am Bootsrumpf und Wellen (beide gedämpft, also ruhig), ein Schiff auf See (Holz), fernes leises Feuer-Knistern rechts, "
              "ein quietschendes Scharnier auf einem Schiff als Laterne bei 4,1 und 11,6 s. Keine Möwen. "
              "Messung: gleichmäßiger Pegel, das meiste unter 2 kHz. Die Einzel-Ereignisse liegen weit weg von der Naht.",
        hinweis="Die Schleife wiederholt sich in sich: Die Originale sind höchstens 9,5 s lang, die Schleife 16 s. Etwa 7 s Wasser kommen darum zweimal vor "
                "(Abstand 7,3 s, Ähnlichkeit der ganzen Mischung 0,40). Die Naht ist sauber. Eine zweite passende Aufnahme (Wasser am Rumpf, ruhige Wellen) hat die Sammlung nicht. "
                "Bei −27 dB fällt es kaum auf. Ein Mensch sollte E04 (15,9 s) einmal anhören.")


def crew_jubel_kruege():
    jubel = blende(Q("reaction-happy-crowd-roar-festival-crowd-3700", 0.35, 2.75), 0.06, 0.5)
    krug = Q("foley-ceramic-cup-clink-01", 0.0, 0.4)
    k1 = blende(tempo(krug, 0.72), 0.001, 0.15)
    k2 = blende(tempo(krug, 0.66), 0.001, 0.15)
    x = mische([(auf_spitze(jubel), 0.0, 0), (auf_spitze(k1), 0.35, -7), (auf_spitze(k2), 0.98, -9)])
    return blende(x, 0.01, 0.4), dict(
        schleife=False, sicherheit="mittel",
        warum="Eine echte jubelnde Menge aus der Sammlung (Name: happy crowd roar), dazu zweimal Keramik-Klirren, tiefer abgespielt, als Krüge. "
              "Messung: der Jubel schwillt an und hält 2 s, das meiste bei 150 bis 500 Hz. "
              "Es ist eine gemischte Fest-Menge, keine reine Männer-Crew. Krüge aus Holz oder Metall gab es nicht. Darum mittel.")


def atem_einziehen():
    x = Q("reaction-single-sharp-surprise-inhale-0256")
    x = stille_weg(x, -28)
    return blende(x, 0.01, 0.08), dict(
        schleife=False, sicherheit="mittel",
        warum="Ein einzelnes scharfes Luftholen aus Schreck, aus der Sammlung. Messung: ein Ereignis von 0,5 s, Rauschen ohne Stimmton, "
              "der Schwerpunkt steigt von 1 auf 3 kHz (so klingt Einatmen). Ob ein junger Mann atmet, sagt der Name nicht. Darum mittel.")


def teach_lachen():
    x = Q("reaction-man-laughing-16083", 0.055, 1.38)
    x = tempo(x, 0.92)
    return blende(x, 0.01, 0.1), dict(
        schleife=False, sicherheit="mittel",
        warum="Ein echtes Männer-Lachen aus der Sammlung, die ersten Lacher. Messung: Stöße im Abstand von 0,16 s (ha-ha-ha), Grundton 130 bis 250 Hz. "
              "8 % tiefer abgespielt, damit der Mann größer klingt. Ob es freundlich und kehlig genug ist, muss ein Mensch hören. Darum mittel.")


def ruderschlaege():
    q = Q("foley-rowing-oar-stroke-12267")
    s1 = blende(q[int(0.04 * SR):int(0.86 * SR)], 0.005, 0.12)
    s2 = blende(q[int(1.15 * SR):int(2.15 * SR)], 0.03, 0.3)
    x = mische([(s1, 0.0, 0), (s2, 0.80, -2)])
    return blende(stille_weg(x, -30), 0.003, 0.2), dict(
        schleife=False, sicherheit="hoch",
        warum="Zwei Ruderschläge aus der Sammlung. Die Pause dazwischen ist gekürzt. Messung: erster Schlag 0 bis 0,7 s, zweiter ab 0,8 s und etwa 8 dB leiser, "
              "Wasser-Rauschen von 500 Hz bis 6 kHz.")


def windboe_tau():
    boee = Q("nature-wind-gust-11972", 0.30, 1.85)
    boee = blende(boee, 0.25, 0.6)
    tau = blende(Q("foley-rope-creak-12452", 0.1, 1.3), 0.05, 0.2)
    x = mische([(auf_spitze(boee), 0.0, 0), (auf_spitze(tau), 0.2, -8)])
    return blende(stille_weg(x, -30), 0.01, 0.2), dict(
        schleife=False, sicherheit="hoch",
        warum="Eine Windbö und ein knarrendes Tau, beide aus der Sammlung. Messung: der Wind schwillt an und fällt in 1,5 s ab (Rauschen bei 500 bis 2000 Hz). "
              "Das Tau hat viele kleine Einsätze dicht hintereinander, so knarrt ein Seil unter Zug.")


def donner_fern():
    # Im Original ist links 5,6 dB lauter als rechts. Beide Kanäle sind fast gleich (Ähnlichkeit 0,97).
    # Darum auf Mono mischen: Der Donner steht dann in der Mitte.
    x = Q("nature-distant-thunder-11480", 0.0, 3.4)
    return blende(x, 0.01, 1.0), dict(
        schleife=False, sicherheit="hoch",
        warum="Ferner Donner aus der Sammlung, die ersten 3,4 s. Messung: tiefes Grollen, alles unter 500 Hz, rollt und klingt langsam aus, kein harter Knall. "
              "Auf Mono gemischt, weil das Original nach links zog. Der Donner steht jetzt in der Mitte. "
              "Für die Variante naeher lauter mischen, wie im Tonplan.")


def faust_an_faust():
    klatsch = tief(Q("foley-single-sharp-hand-clap-12003"), 4500)
    dumpf = blende(tempo(Q("foley-heavy-padded-thump-12965", 0, 0.3), 1.6), 0.001, 0.08)
    x = mische([(auf_spitze(stille_weg(klatsch, -25)), 0.0, 0), (auf_spitze(dumpf), 0.0, -14)])
    return auf_laenge(blende(x, 0.001, 0.05), 0.3), dict(
        schleife=False, sicherheit="mittel",
        warum="Ein einzelnes Händeklatschen aus der Sammlung, die Höhen gesenkt, dazu ein kurzer dumpfer Schlag. So klingt es fester als ein Klatschen mit flacher Hand. "
              "Messung: ein Anschlag, nach 0,15 s verklungen, Schwerpunkt um 1 kHz. Eine echte Faust-an-Faust-Aufnahme gab es nicht. Darum mittel.")


def wisch_rauch():
    x = Q("whoosh-muffled-snow-rush-whoosh-outward-14437", 0.0, 1.05, mono=False)
    x = tief(x, 2500)
    return blende(stille_weg(blende(x, 0.12, 0.4), -26), 0.004, 0.01), dict(
        schleife=False, sicherheit="mittel",
        warum="Ein gedämpftes Rauschen aus der Sammlung (Name: muffled rush). Höhen über 2,5 kHz gesenkt, weich ein- und ausgeblendet. "
              "Messung: kein Anschlag, Rauschen bei 150 bis 2000 Hz, 1 s lang. Das ist ein dumpfes, weiches Fauchen.")


def wind_nur_leise():
    q = ebne(hoch(Q("nature-desert-wind-0725", 0.3, 9.4), 90), 0.8, 0.75)
    x = ring(q, 8.0, 1, 1.0)
    return x, dict(
        schleife=True, sicherheit="mittel",
        warum="Ruhiger Wind aus der Sammlung (Wüstenwind, ohne Vögel und ohne Blätter). Unter 90 Hz abgesenkt, damit nichts dröhnt. Langsame Pegel-Wellen sind geglättet, damit der Wind ruhig bleibt. "
              "Messung: gleichmäßiges Rauschen, das meiste bei 150 bis 500 Hz, kein Knistern, nie ganz still. "
              "Der Ton ist auf −3 dBFS gepegelt. Leise wird er erst durch den Pegel im Tonplan (−30 dB).")


def ketten_spannen():
    ruck = blende(tempo(Q("foley-heavy-metal-rods-clanking-15806"), 0.75), 0.001, 0.2)
    rassel = blende(tempo(Q("foley-chains-rattle-11941"), 0.8), 0.001, 0.2)
    x = mische([(auf_spitze(ruck), 0.0, -3), (auf_spitze(rassel), 0.03, 0)])
    return blende(x, 0.001, 0.15), dict(
        schleife=False, sicherheit="mittel",
        warum="Ketten-Rasseln aus der Sammlung, dazu am Anfang ein Schlag schwerer Metallstangen als Ruck. Beides tiefer abgespielt, damit die Ketten schwer klingen. "
              "Messung: harter Anschlag bei 0 s, danach vier kurze Einsätze bis 0,45 s, Schwerpunkt um 3 kHz.")


def ketten_geruest_knarrt():
    kette = blende(Q("foley-basement-chain-rattle-0941", 0.0, 0.95), 0.001, 0.2)
    # Holzbalken knarrt unter Last: viele kleine Rucke, am Ende ein Knacken. Etwas tiefer abgespielt (schwerer Balken).
    # Das Knacken am Ende wird sanft begrenzt, damit das Knarren davor nicht untergeht.
    holz = tempo(Q("foley-timber-creaking-under-pressure-12760", 0.0, 0.62), 0.85)
    holz = blende(weich_begrenzen(holz, 0.5), 0.003, 0.2)
    x = mische([(auf_spitze(kette), 0.0, 0), (auf_spitze(holz), 0.05, -2)])
    return blende(x, 0.001, 0.15), dict(
        schleife=False, sicherheit="mittel",
        warum="Ketten-Klirren aus der Sammlung (andere Aufnahme als bei ketten_spannen), dazu ein Holzbalken, der unter Last knarrt (Name: timber creaking under pressure), 15 % tiefer abgespielt. "
              "Messung: mehrere Kettenschläge bei 500 bis 2000 Hz. Das Holz liegt darunter bei 150 bis 500 Hz (stärkste Linien 250 bis 370 Hz): "
              "kurze Rucke alle 0,05 s, so knarrt Holz unter Last, am Ende ein Knacken. "
              "Ob Ketten und Holz zusammen nach einem Gerüst klingen, muss ein Mensch hören. Darum mittel.")


def aufschlag_schiff_eis():
    balken = blende(Q("boom-massive-wood-beam-strike-impact-hall-13327", 0, 1.7), 0.001, 0.6)
    kiste = Q("foley-wooden-crate-breaking-11927")
    bruch = Q("foley-wood-snapping-in-half-11756", 0.0, 0.3)
    knack = blende(Q("foley-wooden-packing-crate-breaking-slow-crack-14018", 0, 1.0), 0.002, 0.3)
    eis1 = Q("fun-cracking-ice-hit-0173")
    eis2 = blende(Q("nature-cracking-a-sheet-of-ice-11823", 0.33, 1.3), 0.005, 0.3)
    gischt = blende(Q("nature-wave-crash-11760", 0.75, 2.65), 0.15, 0.7)
    klatsch = blende(Q("foley-pool-lane-splash-0697", 0, 0.9), 0.002, 0.4)
    x = mische([
        (auf_spitze(balken), 0.0, 0), (auf_spitze(kiste), 0.0, -3), (auf_spitze(bruch), 0.03, -4),
        (auf_spitze(knack), 0.05, -7), (auf_spitze(eis1), 0.08, -3), (auf_spitze(eis2), 0.15, -7),
        (auf_spitze(klatsch), 0.18, -6), (auf_spitze(gischt), 0.2, -4),
    ])
    return blende(x, 0.001, 0.5), dict(
        schleife=False, sicherheit="mittel",
        warum="Schichten aus der Sammlung: ein schwerer Holzbalken schlägt auf (tiefer Schlag), Holz bricht und knackt, Eis bricht, dann Wasser-Klatschen und eine brechende Welle als Gischt. "
              "Messung: harter Anschlag bei 0 s, breit von 50 Hz bis 6 kHz, das Wasser-Rauschen trägt bis 2 s. Keine Stimmen.")


def schluessel_schloss():
    dreh = blende(Q("foley-mailbox-lock-key-insertion-1802", 0.0, 0.26), 0.003, 0.03)
    klick = Q("click-lever-lock-slow-action-13453")
    x = mische([(auf_spitze(dreh), 0.0, -5), (auf_spitze(stille_weg(klick, -25)), 0.27, 0)])
    return auf_laenge(blende(x, 0.002, 0.03), 0.42), dict(
        schleife=False, sicherheit="mittel",
        warum="Ein Schlüssel im Schloss aus der Sammlung (0 bis 0,26 s, metallisches Schaben bei 2 bis 4 kHz), danach der Klick eines Hebelschlosses bei 0,27 s. "
              "Messung: erst ein gleichmäßiges Schaben, dann ein einzelner kurzer Anschlag.")


def magma_blubbert():
    lava = Q("foley-lava-bubbling-14094", 0.85, 2.6)
    lava2 = Q("nature-lava-bubbling-14093", 0.1, 1.85)
    glut = Q("foley-hot-pan-sizzle-0351", 0.0, 1.75)
    x = mische([(auf_spitze(lava), 0.0, 0), (auf_spitze(lava2), 0.0, -9), (auf_spitze(glut), 0.0, -6)])
    return blende(x, 0.02, 0.3), dict(
        schleife=False, sicherheit="hoch",
        warum="Zwei Aufnahmen blubbernder Lava aus der Sammlung, dazu leises Zischen einer heißen Pfanne als Glut. "
              "Messung: dicke Blasen alle 0,1 bis 0,3 s, das meiste unter 500 Hz, darüber ein gleichmäßiges Zischen ab 4 kHz. "
              "Das Zischen ist deutlich leiser als das Blubbern, aber es ist da.")


def fuss_gibt_nach_schutt():
    tritt = Q("foley-shoes-on-gravel-0602", 0.0, 0.42)
    tritt = blende(tritt, 0.03, 0.15)
    riesel = blende(tief(Q("foley-falling-gravel-and-debris-6277", 0.41, 0.86), 6000), 0.03, 0.2)
    x = mische([(auf_spitze(tritt), 0.0, 0), (auf_spitze(riesel), 0.06, -8)])
    return blende(x, 0.01, 0.15), dict(
        schleife=False, sicherheit="mittel",
        warum="Ein einzelner Schritt auf Kies aus der Sammlung, der Anschlag weich eingeblendet, dazu leise rieselnder Schutt. "
              "Messung: kein harter Anschlag, Knirschen bei 150 bis 2000 Hz, 0,5 s lang. So gibt loser Boden nach, ohne Aufprall.")


def glocke_fern():
    g = Q("ding-bell-toll-14040")
    x = hall(tief(g, 2500, 2), dauer=2.2, anteil=0.3, hell=2000, seed=9)
    x = x[:int(3.8 * SR)]
    return blende(x, 0.003, 0.9), dict(
        schleife=False, sicherheit="hoch",
        warum="Ein einzelner Glockenschlag aus der Sammlung. Messung: ein Anschlag, danach klingt der Ton über 3 s gleichmäßig aus. "
              "Die Höhen über 2,5 kHz sind gesenkt und ein Hall ist dazu gemischt. So klingt die Glocke fern.",
        hinweis="Die Teiltöne liegen bei 500, 1000, 1340 und 1750 Hz. Das ist eine eher kleine, helle Glocke. Die zweite Glocke der Sammlung (ding-bell-toll-14039) ist tiefer "
                "(730, 890, 1290 Hz), aber ihr Pegel schwillt nach 0,65 s und nach 1,55 s wieder an: Sie schlägt nicht nur einmal. Darum bleibt 14040. "
                "Ob die Glocke groß genug klingt, muss ein Mensch hören.")


def wisch_sog_keramik():
    sog = blende(_sog(), 0.006, 0.035)
    klang = blende(Q("foley-ceramic-cup-clink-01", 0.0, 0.3), 0.001, 0.15)
    t = len(sog) / SR - 0.05
    x = mische([(stereo(auf_spitze(sog)), 0.0, 0), (auf_spitze(klang), t, -6)])
    return blende(x, 0.001, 0.1), dict(
        schleife=False, sicherheit="mittel",
        warum="Derselbe Sog wie wisch_sog. Kurz vor seinem Ende setzt ein heller Keramik-Klang ein (Tassen aus der Sammlung, derselbe Klang wie bei schalen_anstossen). "
              "Messung: Pegel steigt bis 0,9 s, dann ein heller Anschlag über 3 kHz, der in 0,25 s verklingt.")


TOENE = [
    stiefel_scharren_leder, poltern_kisten_katze, schiffshorn_fern, stoff_rascheln, huette_berg, wisch_iris,
    ast_knarrt_blaetter, kinderschritte_erde_weg, wisch_sog, schniefen_kind, schalen_anstossen, wisch_flamme,
    koerper_sacken_saebel, flagge_flattert, wisch_blinzeln, meer_tag_deck_spade, feuerstoss, fuss_fest_planke,
    feuer_trifft_wasser, crew_flieht_rufe, geschirr_blink_abwehr, deck_nacht, crew_jubel_kruege, atem_einziehen,
    teach_lachen, ruderschlaege, windboe_tau, donner_fern, faust_an_faust, wisch_rauch, wind_nur_leise,
    ketten_spannen, ketten_geruest_knarrt, aufschlag_schiff_eis, schluessel_schloss, magma_blubbert,
    fuss_gibt_nach_schutt, glocke_fern, wisch_sog_keramik,
]


def baue(fkt):
    benutzt.clear()
    np.random.seed(SEED)
    x, info = fkt()
    x = auf_spitze(x, SPITZE_DB)
    name = fkt.__name__
    schreibe_wav(os.path.join(SFX, name + ".wav"), x)
    eintrag = {
        "sound_id": name,
        "datei": "ton/sfx/" + name + ".wav",
        "quelle": " + ".join("vidiq:" + b for b in benutzt),
        "bearbeitung": "geschnitten, gefiltert, geschichtet und gepegelt mit " + SKRIPT,
        "dauer_s": round(len(x) / SR, 3),
        "schleife": info["schleife"],
        "kanaele": 1 if x.ndim == 1 else 2,
        "spitze_dbfs": round(db(spitze(x)), 1),
        "rms_dbfs": round(db(rms(x)), 1),
        "beginn_ms": beginn_ms(x),
        "warum_passt_es": info["warum"],
        "sicherheit": info["sicherheit"],
    }
    if info.get("hinweis"):
        eintrag["hinweis"] = info["hinweis"]
    if info.get("zusatz"):
        eintrag.update(info["zusatz"])
    if info["schleife"]:
        eintrag["naht"] = pruefe_naht(x)
    return eintrag


def main():
    wahl = sys.argv[1:]
    alt = {}
    if wahl and os.path.exists(KATALOG):
        alt = {e["sound_id"]: e for e in json.load(open(KATALOG, encoding="utf-8"))["toene"]}
    for fkt in TOENE:
        if wahl and fkt.__name__ not in wahl:
            continue
        e = baue(fkt)
        alt[e["sound_id"]] = e
        naht = "" if not e["schleife"] else "  Naht ok: %s" % e["naht"]["ok"]
        print("%-26s %6.2f s  Spitze %5.1f  RMS %5.1f  Beginn %4.1f ms  %s%s" % (
            e["sound_id"], e["dauer_s"], e["spitze_dbfs"], e["rms_dbfs"], e["beginn_ms"], e["sicherheit"], naht))
    reihenfolge = [f.__name__ for f in TOENE]
    liste = [alt[n] for n in reihenfolge if n in alt]
    katalog = {
        "film": "aceleben01",
        "gruppe": 4,
        "hinweise": [
            "Alle Dateien: 48 kHz, 24 Bit, Spitze bei −3 dBFS, Stille am Anfang entfernt, kurze Ausblende am Ende.",
            "quelle nennt alle Originale der kostenlosen vidIQ-Sammlung, die in dem Ton stecken. Sie liegen unverändert in ton/sfx/original/.",
            "Gebaut mit " + SKRIPT + " (fester Seed, wiederholbar). Kein Ton ist rein künstlich. Stimmen sind nie künstlich.",
            "beginn_ms: so lange dauert es, bis der Ton 30 dB unter seinem Höchstwert erreicht. Bei Tönen, die anschwellen, ist der Wert größer.",
            "sicherheit: hoch = Name und Messung passen genau. mittel = passt, aber ein Mensch sollte es anhören. niedrig = Teil fehlt oder passt nur zum Teil.",
            "Niemand hat die Töne angehört. Geprüft wurde nur mit Messungen.",
        ],
        "toene": liste,
    }
    with open(KATALOG, "w", encoding="utf-8") as f:
        json.dump(katalog, f, ensure_ascii=False, indent=1)
        f.write("\n")


if __name__ == "__main__":
    main()
