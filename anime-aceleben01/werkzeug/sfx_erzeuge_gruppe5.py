#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
sfx_erzeuge_gruppe5.py – baut die Geraeusche der Sammel-Gruppe 5 fuer aceleben01.
38 Toene sind verlangt. 37 werden gebaut, einer fehlt (spucken, siehe FEHLEND unten).

Aufruf:   python3 werkzeug/sfx_erzeuge_gruppe5.py                  alle Toene
          python3 werkzeug/sfx_erzeuge_gruppe5.py dunkel_ton       nur diese Toene
          python3 werkzeug/sfx_erzeuge_gruppe5.py --aus=ORDNER     zur Probe in einen anderen Ordner schreiben

Liest:    ton/sfx/original/<soundEffectId>.wav   die unveraenderten Dateien aus der vidIQ-Sammlung
Schreibt: ton/sfx/<sound_id>.wav                 48 kHz, 24 Bit, Spitze -3 dBFS
          ton/sfx/katalog_gruppe5.json           ein Eintrag je Ton, mit Messwerten

Drei Arten von Toenen:
  1. Sammlung: ein Treffer der Sammlung, nur geschnitten und geblendet.
  2. Schichten: mehrere Treffer der Sammlung uebereinander (zum Beispiel Wellen + Regen + Wind).
  3. Erzeugt: hier mit numpy gebaut (Rauschen, Filter, Huellkurven). Fester Seed, jeder Lauf gibt dieselbe Datei.

Stimmen und andere Laute von Menschen (Lachen, Weinen, Atem, Spucken) werden nie erzeugt und nie
kuenstlich veraendert (kein gerechnetes Zittern). Sie kommen immer aus der Sammlung. Gibt es dort keinen
passenden Treffer, fehlt der Ton (FEHLEND).
Nur numpy. Kein Netz. Kein ElevenLabs.
"""
import json
import os
import struct
import sys

import numpy as np

SR = 48000
HIER = os.path.dirname(os.path.abspath(__file__))
FILM = os.path.dirname(HIER)
SFX = os.path.join(FILM, 'ton', 'sfx')
ORIG = os.path.join(SFX, 'original')
KATALOG = os.path.join(SFX, 'katalog_gruppe5.json')
SKRIPT = 'sfx_erzeuge_gruppe5.py'
SPITZE_DB = -3.0
EINSATZ_DB = -45.0          # wie in mische_ton.py: ab da gilt ein Ton als hoerbar begonnen


# ====================================================================== WAV lesen und schreiben
def lies_wav(pfad):
    """PCM 8/16/24/32 Bit und Float. -> (Feld [n, kanaele] float64, Rate)"""
    with open(pfad, 'rb') as f:
        b = f.read()
    if b[:4] != b'RIFF' or b[8:12] != b'WAVE':
        raise ValueError('kein WAV: ' + pfad)
    pos, fmt, daten = 12, None, None
    while pos + 8 <= len(b):
        cid = b[pos:pos + 4]
        size = struct.unpack('<I', b[pos + 4:pos + 8])[0]
        body = b[pos + 8:pos + 8 + size]
        if cid == b'fmt ':
            tag, ch, sr, _, _, bits = struct.unpack('<HHIIHH', body[:16])
            if tag == 0xFFFE and len(body) >= 26:
                tag = struct.unpack('<H', body[24:26])[0]
            fmt = (tag, ch, sr, bits)
        elif cid == b'data':
            daten = body
        pos += 8 + size + (size & 1)
    tag, ch, sr, bits = fmt
    if tag == 3:
        x = np.frombuffer(daten, dtype='<f4' if bits == 32 else '<f8').astype(np.float64)
    elif bits == 16:
        x = np.frombuffer(daten, dtype='<i2').astype(np.float64) / 32768.0
    elif bits == 24:
        n = len(daten) // 3
        a = np.frombuffer(daten[:n * 3], dtype=np.uint8).reshape(-1, 3).astype(np.int32)
        v = a[:, 0] | (a[:, 1] << 8) | (a[:, 2] << 16)
        v = np.where(v >= 1 << 23, v - (1 << 24), v)
        x = v.astype(np.float64) / float(1 << 23)
    elif bits == 32:
        x = np.frombuffer(daten, dtype='<i4').astype(np.float64) / float(1 << 31)
    elif bits == 8:
        x = (np.frombuffer(daten, dtype=np.uint8).astype(np.float64) - 128) / 128.0
    else:
        raise ValueError('Format unbekannt: %r' % (fmt,))
    n = len(x) // ch
    return x[:n * ch].reshape(n, ch), sr


def schreibe_wav24(pfad, x):
    x = m2(x)
    ch = x.shape[1]
    v = np.clip(np.round(x * (1 << 23)), -(1 << 23), (1 << 23) - 1).astype(np.int32).reshape(-1)
    b = np.zeros((len(v), 3), dtype=np.uint8)
    b[:, 0] = v & 0xFF
    b[:, 1] = (v >> 8) & 0xFF
    b[:, 2] = (v >> 16) & 0xFF
    data = b.tobytes()
    kopf = (b'RIFF' + struct.pack('<I', 36 + len(data)) + b'WAVE' + b'fmt '
            + struct.pack('<IHHIIHH', 16, 1, ch, SR, SR * ch * 3, ch * 3, 24) + b'data' + struct.pack('<I', len(data)))
    with open(pfad, 'wb') as f:
        f.write(kopf + data)


# ====================================================================== kleine Werkzeuge
def m2(x):
    x = np.asarray(x, dtype=np.float64)
    return x[:, None] if x.ndim == 1 else x


def lin(db):
    return 10.0 ** (db / 20.0)


def db(v):
    return 20.0 * np.log10(max(float(v), 1e-12))


def n_von(s):
    return int(round(s * SR))


BENUTZT = []        # welche Originale der gerade gebaute Ton benutzt


def lade(sid, von=None, bis=None):
    """Ein Original aus ton/sfx/original, auf 48 kHz, als Feld [n, kanaele]. von/bis in Sekunden."""
    pfad = os.path.join(ORIG, sid + '.wav')
    x, sr = lies_wav(pfad)
    if sr != SR:
        n_neu = int(round(len(x) * SR / sr))
        t = np.arange(n_neu) * (sr / SR)
        x = np.stack([np.interp(t, np.arange(len(x)), x[:, c]) for c in range(x.shape[1])], axis=1)
    a = n_von(von) if von else 0
    e = n_von(bis) if bis else len(x)
    if sid not in BENUTZT:
        BENUTZT.append(sid)
    return x[a:e].copy()


def mono(x):
    return m2(x).mean(axis=1, keepdims=True)


def stereo(x):
    x = m2(x)
    return np.repeat(x, 2, axis=1) if x.shape[1] == 1 else x


def schwenk(x, p):
    """Mono -> Stereo. p von -1 (links) bis +1 (rechts), Zahl oder Feld ueber die Zeit. Gleiche Leistung."""
    x = mono(x)[:, 0]
    w = (np.asarray(p, dtype=np.float64) + 1.0) * np.pi / 4.0
    return np.stack([x * np.cos(w), x * np.sin(w)], axis=1) * np.sqrt(2.0)


def filt(x, hp=None, tp=None, ordnung=4, rund=False):
    """Filter im Frequenzbereich, ohne Phasenfehler. hp = Hochpass (Hz), tp = Tiefpass (Hz).
    rund=True: das Feld gilt als Schleife (Ende geht in den Anfang ueber)."""
    x = m2(x)
    n = len(x)
    pad = 0 if rund else 4096
    N = n + 2 * pad
    f = np.fft.rfftfreq(N, 1.0 / SR)
    g = np.ones_like(f)
    if hp:
        g *= 1.0 / np.sqrt(1.0 + (hp / np.maximum(f, 1e-6)) ** (2 * ordnung))
    if tp:
        g *= 1.0 / np.sqrt(1.0 + (f / tp) ** (2 * ordnung))
    aus = np.zeros_like(x)
    for c in range(x.shape[1]):
        s = np.pad(x[:, c], pad)
        aus[:, c] = np.fft.irfft(np.fft.rfft(s) * g, N)[pad:pad + n]
    return aus


def tempo(x, faktor):
    """Schneller (faktor > 1, hoeher) oder langsamer (faktor < 1, tiefer). Wie ein Tonband."""
    x = m2(x)
    n_neu = int(round(len(x) / faktor))
    t = np.arange(n_neu) * faktor
    return np.stack([np.interp(t, np.arange(len(x)), x[:, c]) for c in range(x.shape[1])], axis=1)


def blende(x, ein_s=0.0, aus_s=0.0):
    """Weiche Blenden (halber Kosinus) am Anfang und am Ende."""
    x = m2(x).copy()
    a = min(n_von(ein_s), len(x))
    e = min(n_von(aus_s), len(x))
    if a > 1:
        x[:a] *= (0.5 - 0.5 * np.cos(np.pi * np.arange(a) / a))[:, None]
    if e > 1:
        x[-e:] *= (0.5 + 0.5 * np.cos(np.pi * np.arange(e) / e))[:, None]
    return x


def spitze(x):
    return float(np.max(np.abs(x))) if len(x) else 0.0


def rms(x):
    x = m2(x)
    return float(np.sqrt(np.mean(x ** 2))) if len(x) else 0.0


def auf_spitze(x, ziel_db):
    return m2(x) * (lin(ziel_db) / max(spitze(x), 1e-12))


def auf_rms(x, ziel_db):
    return m2(x) * (lin(ziel_db) / max(rms(x), 1e-12))


def kopf_ab(x, vorlauf_ms=2.0):
    """Stille am Anfang weg. Der Ton beginnt kurz vor dem ersten hoerbaren Wert (-45 dB zur Spitze)."""
    x = m2(x)
    betrag = np.abs(x).max(axis=1)
    laut = np.nonzero(betrag > spitze(x) * lin(EINSATZ_DB))[0]
    if not len(laut):
        return x
    a = max(0, int(laut[0]) - n_von(vorlauf_ms / 1000.0))
    y = x[a:].copy()
    k = min(n_von(0.002), len(y))
    if a > 0 and k > 1:
        y[:k] *= (np.arange(k) / k)[:, None]
    return y


class Mix:
    """Ein Feld, in das Toene an eine Zeit gelegt werden."""

    def __init__(self, kanaele=1):
        self.d = np.zeros((0, kanaele))

    def lege(self, x, t=0.0, db_=0.0):
        x = m2(x)
        k = self.d.shape[1]
        if x.shape[1] != k:
            x = np.repeat(x, k, axis=1) if x.shape[1] == 1 else x.mean(axis=1, keepdims=True)
        i = n_von(t)
        ende = i + len(x)
        if ende > len(self.d):
            self.d = np.vstack([self.d, np.zeros((ende - len(self.d), k))])
        self.d[i:ende] += x * lin(db_)
        return self


def kreuz(a, b, xf_s):
    """a, dann b. Dazwischen eine Kreuzblende mit gleicher Leistung."""
    a, b = m2(a), m2(b)
    if a.shape[1] != b.shape[1]:
        a, b = stereo(a), stereo(b)
    k = min(n_von(xf_s), len(a), len(b))
    t = np.arange(k) / k
    mitte = a[-k:] * np.cos(np.pi * t / 2)[:, None] + b[:k] * np.sin(np.pi * t / 2)[:, None]
    return np.vstack([a[:-k], mitte, b[k:]])


def verlaengere(x, ziel_s, xf_s, versatz_s):
    """Macht ein kurzes Feld laenger: haengt es ab versatz_s noch einmal an, mit Kreuzblende."""
    x = m2(x)
    aus = x
    while len(aus) < n_von(ziel_s):
        aus = kreuz(aus, x[n_von(versatz_s):], xf_s)
    return aus


def schleife(x, runde_s, xf_s):
    """Genau runde_s lang und ohne Naht: das Stueck nach dem Ende wird in den Anfang geblendet."""
    x = m2(x)
    L, k = n_von(runde_s), n_von(xf_s)
    if len(x) < L + k:
        raise ValueError('zu kurz fuer die Schleife: %.2f s < %.2f s' % (len(x) / SR, runde_s + xf_s))
    t = np.arange(k) / k
    y = x[:L].copy()
    y[:k] = x[:k] * np.sin(np.pi * t / 2)[:, None] + x[L:L + k] * np.cos(np.pi * t / 2)[:, None]
    return y


def drehe(x, anteil):
    """Eine Schleife um einen Teil der Runde verschieben. Sie bleibt ohne Naht."""
    return np.roll(m2(x), int(len(x) * anteil), axis=0)


def breit(x, anteil=0.5):
    """Mono-Schleife -> Stereo: rechts laeuft dieselbe Runde, um einen Teil verschoben. Klingt weit."""
    x = mono(x)
    return np.hstack([x, drehe(x, anteil)])


def rauschen(rng, s, hp=None, tp=None, ordnung=4):
    return filt(rng.standard_normal(n_von(s)), hp, tp, ordnung)


def huell(n, anstieg_s, abfall_tau_s):
    """Huellkurve: kurzer Anstieg, dann exponentieller Abfall."""
    t = np.arange(n) / SR
    a = np.clip(t / max(anstieg_s, 1e-6), 0, 1)
    return (a * np.exp(-np.maximum(t - anstieg_s, 0) / abfall_tau_s))[:, None]


def hall(x, nachhall_s, rng, vorlauf_s=0.05, tp=4500, echo_s=None, echo_db=-9.0):
    """Einfacher Hall: Faltung mit abklingendem Rauschen. Fuer einen grossen Platz mit einem Echo."""
    x = mono(x)[:, 0]
    n = n_von(nachhall_s * 1.6)
    t = np.arange(n) / SR
    ir = rng.standard_normal(n) * np.exp(-6.9 * t / nachhall_s)
    ir = filt(ir, 150, tp, 2)[:, 0]
    ir = np.concatenate([np.zeros(n_von(vorlauf_s)), ir])
    if echo_s:
        i = n_von(echo_s)
        if i < len(ir):
            ir[i] += lin(echo_db) * np.sqrt(np.sum(ir ** 2))
    ir /= np.sqrt(np.sum(ir ** 2))
    N = len(x) + len(ir)
    return np.fft.irfft(np.fft.rfft(x, N) * np.fft.rfft(ir, N), N)[:, None]


# ====================================================================== Messen
def messe_naht(y):
    """Prueft die Naht einer Schleife. Sprung: Abstand letzter -> erster Wert, geteilt durch den groessten
    ueblichen Schritt (99,9 %). Pegel: 100 ms vor der Naht gegen 100 ms danach, dazu der uebliche Wechsel."""
    y = m2(y)
    schritt = np.abs(np.diff(y, axis=0)).max(axis=1)
    ueblich = float(np.percentile(schritt, 99.9)) + 1e-12
    sprung = float(np.abs(y[0] - y[-1]).max()) / ueblich
    w = n_von(0.1)
    vor, nach = db(rms(y[-w:])), db(rms(y[:w]))
    k = len(y) // w
    stuecke = np.array([db(rms(y[i * w:(i + 1) * w])) for i in range(k)])
    wechsel = np.abs(np.diff(stuecke))
    return {'sprung_zu_ueblich': round(sprung, 2), 'pegel_vor_db': round(vor, 1), 'pegel_nach_db': round(nach, 1),
            'pegelwechsel_db': round(abs(vor - nach), 1), 'ueblicher_wechsel_db_95': round(float(np.percentile(wechsel, 95)), 1)}


def beginn_ms(y):
    y = m2(y)
    betrag = np.abs(y).max(axis=1)
    laut = np.nonzero(betrag > spitze(y) * lin(EINSATZ_DB))[0]
    return round(float(laut[0]) / SR * 1000.0, 1) if len(laut) else None


def fertig(x, ist_schleife=False, aus_s=0.03, ein_s=0.0):
    """Letzter Schritt: Kopf ab, Blenden, Spitze auf -3 dBFS. Eine Schleife bleibt, wie sie ist (keine Blende)."""
    x = m2(x)
    if not ist_schleife:
        x = kopf_ab(x)
        x = blende(x, ein_s, aus_s)
        if float(np.abs(x[0]).max()) > 0.01 * spitze(x):
            # Die Aufnahme beginnt mitten im Ton. mische_ton.py blendet so eine Datei 30 ms lang ein, der Anschlag ginge verloren.
            # Darum: 1 ms Blende und 2 ms Stille davor. Dann beginnt die Datei bei null.
            k1 = min(n_von(0.001), len(x))
            x = x.copy()
            x[:k1] *= (np.arange(k1) / k1)[:, None]
            x = np.vstack([np.zeros((n_von(0.002), x.shape[1])), x])
    return auf_spitze(x, SPITZE_DB)


# ====================================================================== die Toene
# Jede Funktion gibt (Feld, Angaben) zurueck. Angaben: schleife, warum, sicherheit, bearbeitung, hinweis, erzeugt.
TOENE = {}


def ton(name):
    def huelle_(f):
        TOENE[name] = f
        return f
    return huelle_


# ---------------------------------------------------------------------- Stimmen (nur aus der Sammlung)
@ton('maenner_lachen_rau')
def _maenner_lachen_rau(rng):
    # Drei Aufnahmen, drei Maenner. Alle drei heissen in der Sammlung „man laughing“ oder „laugh“.
    tief = blende(lade('reaction-laugh-12575', 0.10, 2.35), 0.01, 0.35)                 # sehr tief und knarrend
    mitte = blende(lade('reaction-man-laughing-16083', 1.66, 3.25), 0.01, 0.10)         # der zweite Lach-Anfall der Aufnahme
    hell = blende(lade('reaction-man-laughing-16082', 0.14, 1.62), 0.01, 0.15)          # heiser, mit viel Luft
    m = Mix(2)
    m.lege(schwenk(auf_rms(mitte, -20), -0.5), 0.00)
    m.lege(schwenk(auf_rms(tief, -20), 0.0), 0.08)
    m.lege(schwenk(auf_rms(hell, -21), 0.5), 0.30)
    x = blende(m.d[:n_von(2.25)], 0, 0.3)
    return fertig(x, aus_s=0.0), dict(
        warum='Drei Lach-Aufnahmen der Sammlung liegen übereinander, je ein Mann links, in der Mitte und rechts. '
              'Die Namen: zweimal „man laughing“, einmal „laugh“. Gemessen: Links lacht eine tiefe Stimme in Stößen '
              '(Grundton 135 bis 250 Hz, „haa ha ha ha ha“). In der Mitte lacht eine sehr tiefe, knarrende Stimme (100 bis 130 Hz, '
              'die Hälfte der Energie unter 120 Hz, der Pegel flattert alle 10 bis 20 ms: das ist rau). Rechts lacht eine heisere Stimme '
              'mit viel Luft (Grundton 185 bis 280 Hz, 39 % der Energie zwischen 2 und 6 kHz, ein Stoß alle 0,2 s). Keine Wörter. Länge 2,2 s.',
        sicherheit='mittel',
        bearbeitung='drei Ausschnitte, im Pegel angeglichen, links/Mitte/rechts gelegt, gemischt. Kein Tempo geändert.',
        hinweis='Alle drei Quellen sind lachende Männer. Kein „evil laugh“, kein „nervous“, kein „chuckle“ mehr, und nicht mehr das Lachen von Whitebeard. '
                'Von „man laughing 16083“ ist hier der zweite Lach-Anfall genommen (ab 1,66 s). crew_lacht und teach_lachen nutzen den ersten. '
                'Ob es „rau“ klingt, kann nur das Ohr sagen. Bitte anhören.')


@ton('baby_gluckst')
def _baby_gluckst(rng):
    eins = blende(lade('reaction-child-giggling-16252', 0.06, 0.92), 0.0, 0.1)
    zwei = blende(lade('reaction-child-giggling-16252', 1.22, 1.66), 0.02, 0.15)
    m = Mix(2)
    m.lege(eins, 0.0)
    m.lege(zwei, 0.86, -2.0)
    return fertig(m.d, aus_s=0.0), dict(
        warum='Der Treffer heißt „child giggling“. Gemessen: zwei weiche Laute (0,8 s und 0,4 s), der Grundton fällt jeweils, '
              'von 540 auf 390 Hz und von 475 auf 330 Hz. So hoch ist die Stimme eines kleinen Kindes. Kein Schreien, kein harter Einsatz.',
        sicherheit='mittel',
        bearbeitung='beide Laute des Originals, die Pause dazwischen von 0,3 s auf fast null gekürzt (sonst wäre der Ton zu lang)',
        hinweis='Die Sammlung hat kein Baby, das gluckst. Sie hat nur Babys, die schreien. Dies ist ein kleines Kind, kein Neugeborenes. Bitte anhören.')


@ton('weinen_kind_gedaempft')
def _weinen_kind_gedaempft(rng):
    a = blende(lade('reaction-crying-12349', 0.0, 1.60), 0.0, 0.10)          # die ersten Schluchzer
    b = blende(lade('reaction-crying-12349', 2.25, 3.10), 0.05, 0.10)        # noch vier, nach einer Pause
    m = Mix(2)
    m.lege(a, 0.0)
    m.lege(b, 1.62)                                                          # die Pause von 0,9 s auf 0,3 s gekuerzt
    x = filt(m.d, hp=150, tp=1500, ordnung=2)
    return fertig(x, ein_s=0.004, aus_s=0.12), dict(
        warum='Der Treffer heißt „crying“. Gemessen: etwa zehn kurze, leise Schluchzer (je 0,05 bis 0,1 s) mit Pausen. '
              'Der Grundton liegt bei 450 bis 530 Hz und ist sehr gleichmäßig. Fast die ganze Energie steckt im Grundton '
              '(die Obertöne liegen 15 bis 30 dB darunter): das klingt wie mit geschlossenem Mund, also schon gedämpft. '
              'Der Tiefpass bei 1,5 kHz nimmt den Rest der Höhen weg, wie durch einen Hut. Leises Schluchzen ist Trauer, kein Schmerz. Länge 2,4 s.',
        sicherheit='mittel',
        bearbeitung='zwei Ausschnitte derselben Aufnahme, die Pause dazwischen von 0,9 s auf 0,3 s gekürzt, Tiefpass 1,5 kHz, Hochpass 150 Hz',
        hinweis='Der Name nennt kein Alter. Die Tonhöhe (450 bis 530 Hz) ist höher als bei der Aufnahme „woman sobbing“ (Mitte 380 Hz) '
                'und liegt dort, wo Kinder weinen. Ein Beweis für ein Kind ist das nicht. Bitte anhören. '
                'Klingt es nach einer Frau: Ton weglassen. Ein weinendes Kind hat die Sammlung sonst nicht (nur Babys).')


@ton('whitebeard_lachen')
def _whitebeard_lachen(rng):
    src = lade('reaction-belly-laugh-close-mic-3341')
    lang = tempo(src, 0.88)                                   # langsamer und tiefer: breit
    lang = blende(lang, 0.003, 0.05)
    stoss = blende(tempo(src[n_von(0.245):n_von(0.47)], 0.82), 0.01, 0.06)      # der zweite Lach-Stoss, noch tiefer
    m = Mix(1)
    m.lege(lang, 0.0)
    m.lege(stoss, 0.865, -5.0)
    return fertig(m.d, aus_s=0.05), dict(
        warum='Der Treffer heißt „belly laugh, close mic“. Gemessen: drei Lach-Stöße („ha ha ha“), Grundton 77 bis 110 Hz. '
              'Das ist eine sehr tiefe Männerstimme. Hier 12 % langsamer abgespielt: Grundton etwa 70 bis 95 Hz, breiter. '
              'Ein vierter, leiserer Stoß hängt hinten an. Länge 1,1 s.',
        sicherheit='mittel',
        bearbeitung='12 % langsamer (tiefer), vierter Stoß angehängt (Kopie des zweiten, leiser und tiefer)',
        hinweis='Das Original ist nur 0,68 s lang und endet hart. Darum der vierte Stoß. Bitte anhören. '
                'Diese Aufnahme steckt in keinem anderen Ton der Gruppe mehr: Das Lachen gehört nur Whitebeard.')


@ton('knie_fels_keuchen')
def _knie_fels_keuchen(rng):
    knie = lade('foley-footstep-on-stone-11949')
    a = blende(lade('reaction-recovery-pant-three-short-reps-3482'), 0.005, 0.1)
    b = blende(lade('reaction-short-running-pant-0292', 0.0, 1.45), 0.01, 0.15)
    m = Mix(2)
    m.lege(schwenk(auf_spitze(knie, -4), -0.2), 0.0)
    m.lege(schwenk(auf_spitze(tempo(knie, 0.93), -7), 0.2), 0.13)
    m.lege(schwenk(auf_rms(a, -22), -0.4), 0.22)
    m.lege(schwenk(auf_rms(b, -24), 0.4), 0.40)
    x = m.d[:n_von(1.85)]
    return fertig(x, aus_s=0.15), dict(
        warum='Zwei dumpfe Aufsetzer auf Stein („footstep on stone“, 0,13 s Abstand) sind die zwei Knie. '
              'Danach keuchen zwei Menschen in verschiedenem Takt, einer links, einer rechts („recovery pant“ und „running pant“). '
              'Gemessen: beides ist Atem ohne Stimmton, also ohne Wörter.',
        sicherheit='mittel',
        bearbeitung='vier Aufnahmen geschichtet, links und rechts gelegt',
        hinweis='Keuchen ohne Stimmton verrät nicht, ob Mann oder Frau. Bitte kurz anhören.')


@ton('atem_zitternd_aus')
def _atem_zitternd_aus(rng):
    x = mono(lade('reaction-relieved-exhale-14633', 0.36, 1.30))               # Ace ist nah: der Atem liegt in der Mitte
    return fertig(blende(x, 0.015, 0.25), aus_s=0.0), dict(
        warum='Der Treffer heißt „relieved exhale“: Jemand atmet erleichtert aus. Gemessen: eine Männerstimme (Grundton 125 bis 155 Hz). '
              'Das Ausatmen setzt dreimal kurz an (bei 0,03 s, 0,11 s und 0,29 s, je 0,04 bis 0,07 s lang), dann läuft die Luft 0,5 s lang leise aus. '
              'Das Stocken ist aufgenommen, nicht gerechnet. Mono, in der Mitte. Länge 0,94 s.',
        sicherheit='mittel',
        bearbeitung='das erste Ausatmen der Aufnahme ausgeschnitten und ausgeblendet. Sonst nichts verändert, kein gerechnetes Zittern.',
        hinweis='„Erleichtert“ ist nah an „gerührt“. Die drei Ansätze haben Stimme, sie können auch wie ein ganz kurzes Auflachen klingen. '
                'Im Bild lächelt Ace mit Tränen, das passt zu beidem. Bitte anhören.')


@ton('crew_froehlich_kurz')
def _crew_froehlich_kurz(rng):
    x = lade('reaction-delighted-cackle-table-of-friends-3370', 0.0, 1.31)
    return fertig(blende(x, 0.0, 0.12), aus_s=0.0), dict(
        warum='Der Treffer heißt „delighted cackle, table of friends“: Eine Runde Freunde lacht vergnügt. '
              'Gemessen: mehrere Stimmen zugleich, tiefe (Grundton 150 bis 230 Hz, also Männer) und eine hohe (350 bis 470 Hz). '
              'Drei Wellen Lachen in 1,3 s. Keine Wörter, kein Klatschen.',
        sicherheit='mittel',
        bearbeitung='die ersten 1,3 s der Aufnahme (Schnitt in einer Atempause), ausgeblendet',
        hinweis='Vorher lag hier Jubel eines Publikums. Jetzt ist es eine kleine Runde Freunde. Es ist Lachen, kein Rufen. Bitte anhören.')


@ton('schrei_verzweifelt_ketten')
def _schrei_verzweifelt_ketten(rng):
    schrei = blende(lade('reaction-breaking-voice-scream-15473', 0.03, 1.08), 0.0, 0.28)
    kette = lade('foley-chains-rattle-11941', 0.0, 0.68)
    m = Mix(2)
    m.lege(auf_rms(schrei, -18), 0.0)
    m.lege(schwenk(auf_spitze(kette, -12), -0.25), 0.04)
    m.lege(schwenk(auf_spitze(tempo(kette, 0.94), -15), 0.25), 0.50)
    return fertig(m.d[:n_von(1.08)], aus_s=0.1), dict(
        warum='Der Treffer heißt „breaking voice scream“: ein Schrei, bei dem die Stimme bricht. '
              'Gemessen: ein langer Ton von 0,9 s, Grundton 290 bis 330 Hz. Das passt zu einem schreienden Mann. '
              'Dazu rasseln helle Ketten zweimal („chains rattle“), leiser als der Schrei.',
        sicherheit='mittel',
        bearbeitung='Schrei auf 1,05 s gekürzt, Ketten zweimal daruntergelegt',
        hinweis='Ob es nach Verzweiflung klingt und nicht nach Schmerz, kann nur das Ohr sagen.')


# ---------------------------------------------------------------------- einzelne Treffer, nur geschnitten
@ton('suchlicht_surren')
def _suchlicht_surren(rng):
    x = tempo(lade('glitch-robot-servo-turn-0923'), 0.98)
    return fertig(x, ein_s=0.03, aus_s=0.08), dict(
        warum='Der Treffer heißt „robot servo turn“: ein Motor dreht etwas. '
              'Gemessen: 1,0 s gleichmäßiges Surren bei 610 Hz, am Ende leicht tiefer, dann aus. Kein Schlag.',
        sicherheit='mittel',
        bearbeitung='2 % langsamer (damit es 1,0 s füllt), weich ein- und ausgeblendet',
        hinweis='Effektton. In echt ist ein Suchlicht stumm.')


@ton('schritte_schwer_erde')
def _schritte_schwer_erde(rng):
    x = lade('foley-footsteps-on-frozen-dirt-boots-16037', 0.0, 1.345)
    return fertig(x, aus_s=0.03), dict(
        warum='Der Treffer heißt „footsteps on frozen dirt, boots“. Gemessen: drei Schritte im Abstand von 0,57 s, '
              'jeder 0,18 s lang und dumpf (stärkste Töne 40 bis 100 Hz). Das ist ein langsamer, schwerer Gang.',
        sicherheit='mittel',
        bearbeitung='die ersten drei Schritte ausgeschnitten',
        hinweis='Der Boden ist im Original gefroren. Er kann etwas härter klingen als ein Erdpfad.')


@ton('schale_abstellen')
def _schale_abstellen(rng):
    x = lade('foley-ceramic-mug-landing-place-14992', 0.492, 1.0)
    return fertig(x, aus_s=0.05), dict(
        warum='Der Treffer heißt „ceramic mug landing, place“: Keramik wird abgestellt. '
              'Gemessen: ein einzelnes Klacken, das in 0,3 s ausklingt, mit Keramik-Klang bei 1 und 2,1 kHz.',
        sicherheit='hoch',
        bearbeitung='das letzte der vier Klacken im Original ausgeschnitten (es klingt frei aus)',
        hinweis='')


@ton('druckwelle_nachklang')
def _druckwelle_nachklang(rng):
    x = lade('boom-tinnitus-tone-12252', 0.02, 1.33)
    return fertig(x, ein_s=0.02, aus_s=0.5), dict(
        warum='Der Treffer heißt „tinnitus tone“. Gemessen: ein heller Dauerton (1 kHz mit Anteilen bis 8 kHz), '
              'der sofort da ist und in 1,3 s gleichmäßig verklingt. Kein Schlag am Anfang.',
        sicherheit='hoch',
        bearbeitung='auf 1,3 s gekürzt, weich ausgeblendet',
        hinweis='')


@ton('kanonenschuss_fern')
def _kanonenschuss_fern(rng):
    x = lade('boom-cannon-fire-13978', 0.0, 1.05)
    return fertig(x, aus_s=0.45), dict(
        warum='Der Treffer heißt „cannon fire“. Gemessen: ein einziger Schuss, sehr dumpf (92 % der Energie unter 120 Hz), '
              'mit kurzem Nachhall. So klingt ein Schuss aus der Ferne.',
        sicherheit='hoch',
        bearbeitung='auf 1,05 s gekürzt und ausgeblendet',
        hinweis='Der Ton ist sehr tief. Auf kleinen Handy-Lautsprechern ist er leise. Beim Mischen prüfen.')


@ton('stoff_schwingt')
def _stoff_schwingt(rng):
    x = lade('foley-velvet-cape-brisk-arm-sweep-1470')[:n_von(0.6)]
    return fertig(x, ein_s=0.01, aus_s=0.06), dict(
        warum='Der Treffer heißt „velvet cape, brisk arm sweep“: ein Arm schwingt schnell durch Stoff. '
              'Gemessen: 0,6 s gleichmäßiges Rauschen von Stoff (400 bis 750 Hz), ohne Schlag.',
        sicherheit='hoch',
        bearbeitung='auf 0,6 s gekürzt (die letzten 0,02 s waren fast still) und geblendet',
        hinweis='In F01 steht der Ton mit 0,4 s im Plan. Mit 0,6 s kürzt ihn die Mischung dort nicht mehr.')


@ton('holzschale_loeffel')
def _holzschale_loeffel(rng):
    x = lade('foley-spoon-in-a-wooden-bowl-15567', 0.0, 0.62)
    return fertig(x, aus_s=0.08), dict(
        warum='Der Treffer heißt „spoon in a wooden bowl“. Gemessen: zwei Klacker im Abstand von 0,13 s, '
              'hölzern (96 % der Energie zwischen 500 und 2000 Hz), Ausklang in 0,5 s.',
        sicherheit='hoch',
        bearbeitung='auf 0,62 s gekürzt',
        hinweis='')


@ton('ketten_schwer_rasseln')
def _ketten_schwer_rasseln(rng):
    x = lade('foley-basement-chain-rattle-0941', 0.0, 1.08)
    return fertig(x, aus_s=0.22), dict(
        warum='Der Treffer heißt „basement chain rattle“: Ketten in einem Keller, also mit Hall. '
              'Gemessen: viele Schläge von Kettengliedern, schwer (80 % der Energie zwischen 500 und 2000 Hz). '
              'Die Ketten von Ace im Schrei-Ton sind heller.',
        sicherheit='hoch',
        bearbeitung='auf 1,08 s gekürzt und ausgeblendet',
        hinweis='')


@ton('schritt_rutscht_kies')
def _schritt_rutscht_kies(rng):
    x = lade('foley-sliding-down-gravel-0649', 0.0, 0.42)
    return fertig(x, aus_s=0.13), dict(
        warum='Der Treffer heißt „sliding down gravel“. Gemessen: ein Rutschen auf Kies mit einem lauteren Anfang (der Tritt), '
              'hell und körnig (2 bis 6 kHz). Nach 0,3 s blendet es aus: der Fuß steht.',
        sicherheit='mittel',
        bearbeitung='die ersten 0,42 s, am Ende schnell ausgeblendet (das ist der Stopp)',
        hinweis='Das Original rutscht 1,6 s lang weiter. Der Stopp ist geschnitten.')


@ton('stoff_an_stoff')
def _stoff_an_stoff(rng):
    x = lade('foley-cloth-rustle-12318', 0.12, 1.02)
    return fertig(x, ein_s=0.025, aus_s=0.28), dict(
        warum='Der Treffer heißt „cloth rustle“. Gemessen: weiches, dunkles Rascheln (97 % der Energie zwischen 120 und 500 Hz), '
              'gleichmäßig, ohne Schlag. Hier 0,9 s, weich ein- und ausgeblendet.',
        sicherheit='hoch',
        bearbeitung='0,9 s ausgeschnitten, weich geblendet',
        hinweis='')


# ---------------------------------------------------------------------- Schichten aus der Sammlung
@ton('wirbel_staub')
def _wirbel_staub(rng):
    s = mono(lade('whoosh-abrasive-sand-close-pass-3807'))
    n1 = len(s)
    s2 = tempo(s, 0.92)
    m = Mix(2)
    m.lege(schwenk(s, np.linspace(-0.8, 0.8, n1)), 0.0)                    # erster Bogen: links nach rechts
    m.lege(schwenk(s2, np.linspace(0.8, -0.8, len(s2))), 0.33, -2.0)       # zweiter Bogen: rechts nach links
    return fertig(m.d, ein_s=0.02, aus_s=0.1), dict(
        warum='Der Treffer heißt „abrasive sand, close pass“: Sand zieht nah vorbei. Gemessen: trockenes Rauschen ohne Ton, '
              'ein Schwall von 0,55 s. Hier zweimal hintereinander: einmal von links nach rechts, einmal zurück. So dreht es sich. Länge 0,93 s.',
        sicherheit='mittel',
        bearbeitung='zweimal gelegt, das zweite Mal 8 % tiefer, im Stereobild gedreht',
        hinweis='')


@ton('wirbel_feuer')
def _wirbel_feuer(rng):
    x = mono(lade('nature-fire-whoosh-12604', 0.33, 1.36))
    x = blende(x, 0.22, 0.18)
    n = len(x)
    laut = int(np.argmax(np.convolve(x[:, 0] ** 2, np.ones(n_von(0.05)), 'same')))   # der lauteste Punkt
    p = 0.35 * np.sin(2 * np.pi * (np.arange(n) - laut) / n)                         # eine Drehung, am lautesten Punkt in der Mitte
    return fertig(schwenk(x, p), aus_s=0.0), dict(
        warum='Der Treffer heißt „fire whoosh“. Gemessen: ein Auflodern, das 0,45 s lang weich ansteigt und dann ausklingt, '
              'warm und tief (69 % der Energie unter 120 Hz). Kein harter Einsatz. Die Drehung im Stereobild ist dazugerechnet: '
              'Der Ton wandert einmal von links nach rechts und steht am lautesten Punkt genau in der Mitte. Länge 1,03 s.',
        sicherheit='mittel',
        bearbeitung='1,03 s ausgeschnitten, weich eingeblendet (0,22 s), einmal leicht im Stereobild gedreht (höchstens ein Drittel zur Seite)',
        hinweis='Der lauteste Punkt liegt 0,5 s nach dem Start, also am Szenenwechsel (Versatz −0,45 s).')


@ton('kinderschritte_muenzen')
def _kinderschritte_muenzen(rng):
    lauf = filt(lade('foley-barefoot-run-on-sand-0627', 0.0, 1.3), hp=110, ordnung=2)
    muenzen = lade('foley-bag-of-coins-11924', 0.0, 1.3)
    m = Mix(1)
    m.lege(auf_spitze(lauf, -5), 0.0)                                          # erstes Kind
    m.lege(auf_spitze(tempo(lauf, 1.07)[:n_von(1.1)], -7), 0.19)             # zweites Kind, etwas schneller und leichter
    m.lege(auf_spitze(muenzen, -9), 0.0)
    x = blende(m.d[:n_von(1.32)], 0.003, 0.0)                                  # beide Aufnahmen beginnen mitten im Ton: 3 ms Blende
    x = np.vstack([np.zeros((n_von(0.005), 1)), x])                            # und 5 ms Stille davor
    return fertig(x, aus_s=0.12), dict(
        warum='Schnelle, weiche Laufschritte („barefoot run on sand“, alle 0,4 s) liegen zweimal übereinander, um 0,19 s versetzt: '
              'zwei Paar Füße. Dazu klimpert ein Beutel Münzen („bag of coins“, hell, 4 bis 11 kHz).',
        sicherheit='mittel',
        bearbeitung='Schritte doppelt (das zweite Paar 7 % schneller), Hochpass 110 Hz (leichter), Münzen daruntergelegt, '
                    'vorn 3 ms Blende (die Datei beginnt jetzt bei null, die Mischung muss den ersten Tritt nicht mehr einblenden)',
        hinweis='Der Boden im Original ist Sand, im Film ist es Waldboden. Beides ist weich.')


@ton('bugwelle_planke')
def _bugwelle_planke(rng):
    wasser = blende(lade('nature-water-against-boat-hull-0716', 2.5, 3.5), 0.1, 0.35)
    tritt = blende(lade('foley-hollow-footsteps-on-a-wooden-dock-6206', 3.27, 3.72), 0.004, 0.1)
    knarr = blende(lade('foley-creak-in-the-distance-13628', 0.07, 0.62), 0.02, 0.15)
    m = Mix(1)
    m.lege(auf_rms(wasser, -20), 0.0)
    m.lege(auf_spitze(tritt, -6), 0.14)
    m.lege(auf_spitze(knarr, -11), 0.18)
    return fertig(m.d[:n_von(1.0)], aus_s=0.05), dict(
        warum='Drei Treffer liegen übereinander: Wasser am Rumpf („water against boat hull“, 1 s), ein hohler Schritt auf Holzbohlen '
              '(„footsteps on a wooden dock“) und ein Knarren von Holz („creak“, 0,5 s, ruckelnd wie eine Planke).',
        sicherheit='mittel',
        bearbeitung='drei Ausschnitte geschichtet',
        hinweis='')


@ton('explosion_fern_holz')
def _explosion_fern_holz(rng):
    knall = lade('boom-distant-explosion-13107', 0.0, 1.33)
    holz1 = filt(lade('foley-wooden-crate-breaking-11927'), tp=3000, ordnung=2)
    holz2 = filt(lade('foley-wooden-crate-breaking-11928', 0.0, 0.36), tp=3000, ordnung=2)
    m = Mix(1)
    m.lege(auf_spitze(knall, -3), 0.0)
    m.lege(auf_spitze(holz1, -10), 0.10)
    m.lege(auf_spitze(holz2, -13), 0.45)
    return fertig(m.d[:n_von(1.33)], aus_s=0.45), dict(
        warum='Der Treffer „distant explosion“ ist ein dumpfer Knall mit Grollen (74 % der Energie unter 120 Hz). '
              'Darüber bricht zweimal Holz („wooden crate breaking“), leiser und mit Tiefpass, damit es fern klingt.',
        sicherheit='mittel',
        bearbeitung='Knall auf 1,33 s gekürzt, zwei Holz-Brüche mit Tiefpass 3 kHz daruntergelegt',
        hinweis='Der Knall ist sehr tief. Auf kleinen Handy-Lautsprechern trägt vor allem das Holz.')


@ton('feuerstoss_abwehr')
def _feuerstoss_abwehr(rng):
    feuer = tempo(lade('fun-fireball-launch-12197'), 0.88)
    stoss = tempo(lade('boom-padded-punch-13769'), 0.9)
    m = Mix(1)
    m.lege(auf_spitze(blende(feuer, 0, 0.1), -5), 0.0)
    m.lege(auf_spitze(stoss, -3), 0.74)
    return fertig(m.d, aus_s=0.04), dict(
        warum='Zuerst ein Feuerstoß („fireball launch“: 0,35 s lautes Fauchen, dann Ausklang). '
              'Bei 0,74 s folgt ein dumpfer Stoß („padded punch“, fast alles unter 500 Hz). Länge 1,0 s.',
        sicherheit='mittel',
        bearbeitung='zwei Treffer hintereinander gelegt, beide etwa 10 % langsamer (tiefer, schwerer)',
        hinweis='Der Feuerstoß kommt aus der Familie „fun“. Bitte anhören, ob er nach echtem Feuer klingt.')


@ton('dunkel_ton')
def _dunkel_ton(rng):
    sub = lade('horror-dark-drone-11487', 0.45, 2.7)
    summen = lade('horror-dark-suspense-drone-7349', 2.0, 4.25)
    sog = lade('whoosh-reverse-suction-14672', 0.35, 1.9)
    m = Mix(2)
    m.lege(auf_rms(sub, -16), 0.0)
    m.lege(auf_rms(summen, -19), 0.0)
    m.lege(auf_rms(blende(sog, 0.3, 0.12), -30), 0.05)                         # der Sog reisst bei 1,5 s ab (nach dem Schnitt vorn)
    x = filt(m.d[:n_von(2.3)], hp=25, ordnung=3)                               # Infraschall der Quelle weg
    x = blende(x[:n_von(2.03)], 0.3, 0.3)                                      # fertig() nimmt vorn 0,03 s Stille weg
    return fertig(x, aus_s=0.0), dict(
        warum='Drei Treffer liegen übereinander: ein sehr tiefes Dröhnen („dark drone“, unter 120 Hz), ein dunkles Summen '
              '(„dark suspense drone“, 120 bis 500 Hz) und leise ein ansteigender Sog („reverse suction“), der bei 1,5 s abreißt. Länge 2,0 s.',
        sicherheit='mittel',
        bearbeitung='drei Ausschnitte geschichtet, Hochpass 25 Hz, 0,3 s eingeblendet, 0,3 s ausgeblendet',
        hinweis='Eine Datei für alle drei Einsätze. „leise“ und „gross“ macht die Mischung (Feld variante). '
                'Die Datei ist genau 2,0 s lang: So kürzt die Mischung sie in F02 (Plan 1,5 s, erlaubt 1,98 s) nicht mehr, und der Sog bleibt ganz. '
                'Der Ton ist sehr tief. Auf kleinen Handy-Lautsprechern trägt vor allem das Summen.')


@ton('stoffruck_schritte_planken')
def _stoffruck_schritte_planken(rng):
    ruck = lade('whoosh-fast-cloth-swish-12013')
    schritte = blende(lade('foley-hollow-footsteps-on-a-wooden-dock-6206', 0.78, 1.80), 0.01, 0.08)
    m = Mix(1)
    m.lege(auf_spitze(ruck, -6), 0.0)
    m.lege(auf_spitze(schritte, -4), 0.20)
    return fertig(m.d, aus_s=0.03), dict(
        warum='Zuerst ein schneller Stoff-Wisch („fast cloth swish“, 0,2 s). Dann zwei hohle Schritte auf Holzbohlen '
              '(„footsteps on a wooden dock“, Abstand 0,56 s, stärkste Töne um 100 Hz).',
        sicherheit='mittel',
        bearbeitung='zwei Treffer hintereinander gelegt',
        hinweis='')


@ton('ketten_fallen')
def _ketten_fallen(rng):
    fall = lade('foley-steel-chain-dropping-11545', 0.0, 1.33)
    rassel = lade('foley-chains-rattle-11941', 0.0, 0.68)
    holz = lade('foley-impact-on-a-loose-plank-12753')
    m = Mix(1)
    m.lege(auf_spitze(fall, -3), 0.0)
    m.lege(auf_spitze(rassel, -7), 0.02)
    m.lege(auf_spitze(holz, -7), 0.0)
    return fertig(m.d[:n_von(1.33)], aus_s=0.3), dict(
        warum='Der Treffer „steel chain dropping“ ist ein heller Aufschlag (7 kHz) mit einzelnen Klirrern danach, die ausrasseln. '
              'Dazu ein dumpfer Schlag auf ein Brett („impact on a loose plank“) für das Holz und ein kurzes Rasseln („chains rattle“) für das Gewicht.',
        sicherheit='mittel',
        bearbeitung='drei Treffer geschichtet, auf 1,33 s gekürzt',
        hinweis='Der hellste Ketten-Ton der drei Ketten-Töne dieser Gruppe.')


@ton('lautsprecher_knacken')
def _lautsprecher_knacken(rng):
    # Knacken: drei kurze Impulse und ein kleiner tiefer Plopp. Erzeugt.
    m = Mix(1)
    for t0, staerke in ((0.0, 1.0), (0.034, 0.55), (0.071, 0.8)):
        k = rauschen(rng, 0.012, 900, 6500, 2) * huell(n_von(0.012), 0.0003, 0.0022)
        m.lege(auf_spitze(k, -6) * staerke, t0)
    plopp = np.sin(2 * np.pi * 140 * np.arange(n_von(0.05)) / SR)[:, None] * huell(n_von(0.05), 0.002, 0.012)
    m.lege(plopp * 0.35, 0.0)
    # Pfeifen: Rueckkopplung aus der Sammlung, kurz.
    pfiff = blende(lade('foley-pa-feedback-12249', 0.74, 1.12), 0.05, 0.07)
    m.lege(auf_spitze(pfiff, -8), 0.11)
    trocken = m.d
    nass = hall(trocken, 1.1, rng, vorlauf_s=0.06, tp=4200, echo_s=0.21, echo_db=-7.0)
    aus = Mix(1)
    aus.lege(trocken, 0.0)
    aus.lege(nass, 0.0, db(spitze(trocken) / max(spitze(nass), 1e-12)) - 8.0)
    return fertig(aus.d[:n_von(1.33)], aus_s=0.4), dict(
        warum='Drei kurze Knackser (erzeugt), dann 0,4 s Pfeifen einer Lautsprecher-Anlage („PA feedback“, 2 bis 4 kHz, aus der Sammlung). '
              'Danach klingt alles 0,8 s lang nach, mit einem Echo bei 0,2 s: Hall über einem großen Platz (erzeugt). Keine Wörter.',
        sicherheit='mittel',
        bearbeitung='Pfeifen aus der Sammlung geschnitten, Knacken und Hall gerechnet',
        hinweis='Effektton für die Sprech-Schnecke.',
        erzeugt=True)


# ---------------------------------------------------------------------- Raumtoene (Schleifen)
@ton('schuppen_innen')
def _schuppen_innen(rng):
    runde = 9.0
    bett = schleife(mono(lade('nature-open-barn-gusts-with-loose-rattles-2574')), runde, 0.45)
    bett = auf_rms(filt(bett, tp=2600, ordnung=2, rund=True), -24)
    m = Mix(1)
    m.lege(bett, 0.0)
    pfeif = blende(lade('foley-wind-whistling-through-a-gap-13947', 0.3, 3.6), 0.5, 0.9)
    m.lege(auf_rms(pfeif, -33), 1.7)
    knarr = blende(lade('foley-creak-in-the-distance-13628', 0.05, 0.95), 0.03, 0.2)
    m.lege(auf_spitze(filt(knarr, tp=3000, ordnung=2), -19), 5.5)
    lampe = blende(lade('foley-squeaky-hinge-on-a-ship-14957', 0.04, 0.5), 0.02, 0.15)
    m.lege(auf_spitze(lampe, -24), 0.9)
    m.lege(auf_spitze(tempo(lampe, 0.94), -26), 7.2)
    x = m.d[:n_von(runde)]
    return fertig(x, ist_schleife=True), dict(
        schleife=True,
        warum='Das Bett ist Wind in einer offenen Scheune mit losen Brettern („open barn gusts with loose rattles“), mit Tiefpass bei 2,6 kHz: eng und dumpf. '
              'Darin einmal je Runde ein leises Pfeifen durch einen Spalt, ein Knarren von Holz und zweimal ein Quietschen (die Lampe). '
              'Mono, weil der Raum eng ist. Runde 9 s.',
        sicherheit='mittel',
        bearbeitung='Schleife mit 0,5 s Kreuzblende, Tiefpass, drei weitere Treffer leise hineingelegt (nicht an der Naht)',
        hinweis='Das Quietschen der Lampe liegt mit Absicht sehr leise, weil laterne_quietscht in B05 auch einzeln kommt.')


@ton('grosses_feuer')
def _grosses_feuer(rng):
    runde = 11.0
    a = mono(lade('nature-bonfire-flames-roaring-7467'))
    b = mono(lade('nature-bonfire-flames-roaring-11819', 0.05, 3.9))
    b = b * (rms(a) / max(rms(b), 1e-12))
    lang = kreuz(a, b, 0.8)
    brausen = filt(schleife(lang, runde, 1.0), hp=35, ordnung=3, rund=True)
    # Knistern dazu: zwei Lagerfeuer-Aufnahmen hintereinander, nur die Hoehen (die Knackser)
    k1 = mono(lade('nature-open-campfire-crackle-6250'))
    k2 = mono(lade('nature-fire-crackling-7320'))
    k2 = k2 * (rms(filt(k1, hp=1500, ordnung=2)) / max(rms(filt(k2, hp=1500, ordnung=2)), 1e-12))
    knistern = filt(schleife(kreuz(k1, k2, 0.8), runde, 1.0), hp=1500, tp=9000, ordnung=2, rund=True)
    grenze = 1.2 * float(np.percentile(np.abs(knistern), 99.9))                # ein paar Knackser sind 20 dB lauter als alle anderen:
    knistern = grenze * np.tanh(knistern / grenze)                             # die werden weich begrenzt
    m = Mix(2)
    m.lege(breit(auf_rms(brausen, -20), 0.5), 0.0)
    m.lege(schwenk(auf_rms(knistern, -30), 0.0), 0.0)
    return fertig(m.d[:n_von(runde)], ist_schleife=True), dict(
        schleife=True,
        warum='Zwei Treffer mit demselben Namen („bonfire flames roaring“) hängen hintereinander. Gemessen: gleichmäßiges tiefes Rauschen '
              'mit Knacksern. Keine Stimmen. Rechts läuft dieselbe Runde um die Hälfte versetzt: das klingt breit. '
              'Darüber liegt in der Mitte das Knistern von zwei Lagerfeuern („open campfire crackle“, „fire crackling“), nur ihre Höhen von 1,5 bis 9 kHz. '
              'Gemessen: Die Höhen über 2 kHz liegen jetzt 10 dB unter dem Gesamtpegel (vorher 19,5 dB), es knackt etwa 15-mal je Sekunde (vorher 6-mal). '
              'So bleibt das Feuer auch auf kleinen Lautsprechern hörbar. Runde 11 s.',
        sicherheit='hoch',
        bearbeitung='zwei Aufnahmen verbunden (Kreuzblende 0,8 s), Schleife mit 1 s Kreuzblende, Hochpass 35 Hz, Stereo durch Versatz. '
                    'Knister-Schicht dazu: zwei Aufnahmen verbunden, Hochpass 1,5 kHz, die wenigen sehr lauten Knackser weich begrenzt.',
        hinweis='Das Brausen ist tief. In Mono (Handy) hört man dieselbe Brause-Runde nach 5,5 s noch einmal, weil rechts die versetzte Runde läuft. '
                'Die Sammlung hat nur diese zwei Aufnahmen eines großen Feuers.')


def _deck_schichten():
    """Die zwei Schichten von deck_morgen_still, getrennt (so kann man messen, wie laut die Flagge im Bett liegt)."""
    runde = 15.0
    # Wasser in der Mitte: zwei verschiedene Aufnahmen hintereinander. Keine kommt in der Runde zweimal vor.
    w1 = mono(lade('nature-water-against-boat-hull-0716', 0.0, 9.0))
    w2 = mono(lade('nature-ferry-ramp-low-tide-wash-2626', 0.0, 9.3))
    w2 = w2 * (rms(w1) / max(rms(w2), 1e-12))
    mitte = filt(schleife(kreuz(w1, w2, 1.0), runde, 1.2), hp=90, ordnung=2, rund=True)
    # Wasser in der Breite: eine echte Stereo-Aufnahme (links und rechts sind verschieden). Sie ist 9,5 s lang.
    # Sie kommt und geht einmal je Runde wie eine lange Welle (2 s Blenden) und liegt nicht an der Naht.
    weit = blende(stereo(lade('nature-harbor-wash-ambience-wide-15706', 0.2, 9.4)), 2.0, 2.0)
    # Wind: 7,5 s einer Aufnahme, einmal vorwaerts und einmal rueckwaerts. Wind ist Rauschen, rueckwaerts klingt er gleich.
    # So wiederholt sich nichts, und die Runde schliesst ohne Naht.
    w = mono(lade('nature-wind-under-bridge-0728', 0.6, 8.1))
    wind = filt(np.vstack([w, w[::-1]]), hp=120, tp=3500, ordnung=2, rund=True)
    bett = Mix(2)
    bett.lege(stereo(auf_rms(mitte, -24)), 0.0)
    bett.lege(auf_rms(weit, -27), 3.0)
    bett.lege(stereo(auf_rms(wind, -28)), 0.0)
    # Die Flagge auf halbmast: echtes Tuch im Wind. Sechs verschiedene Ausschnitte aus der Stelle der Zeltplanen-Aufnahme,
    # an der die Plane langsam schlaegt (3 bis 6 Schlaege je Sekunde statt 25). Zweimal blaeht sich davor ein Segel.
    flagge = Mix(2)
    plane = 'foley-tent-canvas-flapping-in-a-snowstorm-16530'
    for t0, von, bis, p in ((1.6, 2.50, 3.20, -24.0), (3.5, 3.15, 3.70, -25.5), (6.9, 3.75, 4.45, -23.0),
                            (8.4, 4.45, 4.82, -25.5), (11.6, 6.98, 7.45, -25.0), (13.1, 2.00, 2.48, -26.0)):
        f = blende(filt(lade(plane, von, bis), hp=200, tp=3000, ordnung=2), 0.03, 0.2)
        grenze = rms(f) * lin(12.0)                                            # die Plane knallt hart (Spitzen 23 dB ueber dem Mittel).
        f = grenze * np.tanh(f / grenze)                                       # Eine Flagge ist weicher: Spitzen weich begrenzen.
        flagge.lege(schwenk(auf_rms(f, p), 0.35), t0)
    tief = blende(mono(lade('whoosh-fabric-sail-billow-whoosh-pull-in-14833')), 0.15, 0.04)
    hell = blende(mono(lade('whoosh-fabric-sail-billow-whoosh-pull-in-14832')), 0.10, 0.04)
    flagge.lege(schwenk(auf_rms(tief, -26), 0.35), 6.9 - 1.25)                 # das Segel endet, wenn die Plane schlaegt
    flagge.lege(schwenk(auf_rms(hell, -29), 0.35), 11.6 - 0.66)
    n = n_von(runde)
    return bett.d[:n], np.vstack([flagge.d, np.zeros((max(0, n - len(flagge.d)), 2))])[:n]


@ton('deck_morgen_still')
def _deck_morgen_still(rng):
    bett, flagge = _deck_schichten()
    return fertig(bett + flagge, ist_schleife=True), dict(
        schleife=True,
        warum='Das Bett: In der Mitte Wasser am Rumpf („water against boat hull“) und danach Wasser an einer Fähr-Rampe („ferry ramp low tide wash“). '
              'In der Breite eine echte Stereo-Aufnahme von Hafenwasser („harbor wash ambience, wide“), sie kommt und geht einmal je Runde. '
              'Dazu leiser Wind („wind under bridge“). '
              'Die Flagge: Sechsmal je Runde schlägt Tuch im Wind, rechts von der Mitte. Das sind sechs verschiedene Ausschnitte einer Zeltplane im Wind '
              '(„tent canvas flapping“), aus der Stelle, an der sie langsam schlägt (3 bis 6 Schläge je Sekunde). Zweimal bläht sich davor ein Segel '
              '(„fabric sail billow“). Keine Stimmen, kein Feuer. Runde 15 s. '
              'Gemessen: Die Schläge der Plane liegen 0 bis 5 dB unter dem Bett (vorher 7 bis 15 dB) und heben den Pegel um 1 bis 3 dB '
              '(vorher 0,1 bis 0,7 dB). In ihrem eigenen Band (500 bis 3000 Hz) heben sie den Pegel um 2 bis 7 dB. '
              'Kein Kanal ähnelt sich selbst bei irgendeinem Versatz (höchstens 0,03), auch nicht in Mono. '
              'Links und rechts sind nur ohne Versatz ähnlich (0,86): kein Echo.',
        sicherheit='mittel',
        bearbeitung='Wasser: zwei Aufnahmen hintereinander (Kreuzblende 1 s), Schleife mit 1,2 s Kreuzblende, dazu die Stereo-Aufnahme mit 2 s Blenden. '
                    'Wind: 7,5 s vorwärts, dann rückwärts. Flagge: sechs Ausschnitte der Zeltplane und zwei Segel-Aufnahmen hineingelegt, '
                    'Tempo unverändert, nicht an der Naht. Plane: Hochpass 200 Hz, Tiefpass 3 kHz, die harten Spitzen weich begrenzt (sie knallt sonst).',
        hinweis='Die Sammlung hat keine Flagge. Genommen ist echtes Tuch im Wind (Zeltplane, Segel). Kein Material läuft doppelt: '
                'Jede Aufnahme kommt in der Runde nur einmal vor, links und rechts laufen nicht dieselben Spuren versetzt. '
                'Der Wind läuft in der zweiten Hälfte rückwärts. Die Aufnahme „boat hull slap ambience, quiet lull“ ist nicht genommen: '
                'Gemessen schlägt dort alle 0,35 s Wasser hart an den Rumpf (10 dB über dem Grund), das ist nicht still. '
                'Bitte anhören, ob die Flagge träge genug klingt.')


@ton('sturm_see')
def _sturm_see(rng):
    runde = 9.0
    wellen = schleife(mono(lade('nature-rough-ocean-waves-6246')), runde, 0.45)
    heulen = schleife(mono(lade('nature-blizzard-howl-0729')), runde, 0.45)
    regen = stereo(lade('nature-heavy-rain-11479'))
    regen = schleife(verlaengere(regen, runde + 0.8, 0.5, 0.7), runde, 0.7)
    m = Mix(2)
    m.lege(breit(auf_rms(wellen, -20), 0.5), 0.0)
    m.lege(breit(auf_rms(heulen, -22), 0.33), 0.0)
    m.lege(auf_rms(regen, -25), 0.0)
    return fertig(m.d[:n_von(runde)], ist_schleife=True), dict(
        schleife=True,
        warum='Drei Treffer liegen übereinander: raue Wellen („rough ocean waves“), starker Regen („heavy rain“, hell, 0,5 bis 6 kHz) '
              'und heulender Wind („blizzard howl“, wird in Böen lauter). Stereo, breit. Runde 9 s.',
        sicherheit='mittel',
        bearbeitung='jede Schicht einzeln zur Schleife gemacht, dann gemischt, Stereo durch Versatz',
        hinweis='Der heulende Wind stammt aus einem Schneesturm. Man hört nur den Wind.')


@ton('ruinen_glut')
def _ruinen_glut(rng):
    runde = 15.0
    glut = stereo(lade('nature-smoldering-embers-ambience-foreground-13505'))
    glut = schleife(verlaengere(glut, runde + 1.3, 1.0, 2.0), runde, 1.2)
    wind = mono(lade('foley-wind-under-bridge-14000', 0.8, 7.8))
    wind = schleife(verlaengere(wind, runde + 1.3, 1.0, 1.5), runde, 1.2)
    geroell = mono(lade('foley-falling-gravel-and-debris-6277', 0.4, 9.4))
    geroell = schleife(verlaengere(geroell, runde + 1.3, 1.0, 2.2), runde, 1.2)
    m = Mix(2)
    m.lege(auf_rms(glut, -24), 0.0)
    m.lege(breit(auf_rms(wind, -31), 0.41), 0.0)
    m.lege(schwenk(auf_spitze(geroell, -15), -0.3), 0.0)
    return fertig(m.d[:n_von(runde)], ist_schleife=True), dict(
        schleife=True,
        warum='Drei Treffer liegen übereinander: schwelende Glut („smoldering embers“, gleichmäßig, mit einzelnen Knacksern), '
              'leiser hohler Wind („wind under bridge“) und ab und zu rieselndes Geröll („falling gravel and debris“). Keine Stimmen. Runde 15 s.',
        sicherheit='mittel',
        bearbeitung='jede Schicht auf 15 s verlängert und zur Schleife gemacht, dann gemischt',
        hinweis='Die Glut-Aufnahme ist 9,5 s lang und in der Runde zweimal verbaut: Derselbe Ausschnitt kommt nach 6,5 s noch einmal. '
                'Die zweite Glut-Aufnahme der Sammlung („smoldering embers 13506“) ist geprüft und nicht genommen: Sie ist ein Brummen bei 275 Hz '
                '(93 % der Energie zwischen 120 und 500 Hz, kein Knacken) und passt nicht an die erste.')


# ---------------------------------------------------------------------- erzeugt (kein Treffer in der Sammlung)
@ton('kopf_taetscheln')
def _kopf_taetscheln(rng):
    m = Mix(1)
    for t0, staerke in ((0.0, 1.0), (0.2, 0.7)):
        n = n_von(0.2)
        t = np.arange(n) / SR
        f = 175.0 - 55.0 * np.clip(t / 0.06, 0, 1)                          # dumpfer Koerper: 175 -> 120 Hz
        koerper = np.sin(2 * np.pi * np.cumsum(f) / SR)[:, None] * huell(n, 0.005, 0.028)
        hand = rauschen(rng, 0.2, 250, 1500, 2) * huell(n, 0.006, 0.03)       # weiche Handflaeche
        haar = rauschen(rng, 0.2, 1800, 6000, 2) * huell(n, 0.012, 0.055)     # Haare rascheln
        pat = koerper * 0.45 + auf_spitze(hand, -6) + auf_spitze(haar, -19)
        m.lege(pat * staerke, t0)
    return fertig(m.d[:n_von(0.42)], aus_s=0.05), dict(
        warum='Erzeugt. Zwei weiche Tätschler im Abstand von 0,2 s, der zweite leiser. Jeder hat einen dumpfen Körper (175 bis 120 Hz), '
              'ein weiches Aufliegen der Hand (250 bis 1500 Hz, 6 ms Anstieg statt Knall) und leises Rascheln von Haar (1,8 bis 6 kHz).',
        sicherheit='mittel',
        bearbeitung='ganz erzeugt',
        hinweis='In der Sammlung gibt es kein Tätscheln („pat“ hat keinen Treffer).',
        erzeugt=True)


@ton('schulter_klopfen')
def _schulter_klopfen(rng):
    m = Mix(1)
    for t0, staerke in ((0.0, 1.0), (0.19, 0.9)):
        n = n_von(0.22)
        t = np.arange(n) / SR
        f = 160.0 - 55.0 * np.clip(t / 0.05, 0, 1)
        koerper = np.sin(2 * np.pi * np.cumsum(f) / SR)[:, None] * huell(n, 0.003, 0.04)
        schlag = rauschen(rng, 0.22, 450, 2800, 2) * huell(n, 0.0015, 0.016)  # flache Hand auf Stoff
        stoff = rauschen(rng, 0.22, 1500, 5000, 2) * huell(n, 0.004, 0.03)
        klopf = koerper * 0.6 + auf_spitze(schlag, -4) + auf_spitze(stoff, -16)
        m.lege(klopf * staerke, t0)
    return fertig(m.d[:n_von(0.42)], aus_s=0.04), dict(
        warum='Erzeugt. Zwei feste Klopfer im Abstand von 0,19 s, fast gleich laut. Jeder hat einen dumpfen Körper (160 bis 105 Hz) '
              'und einen kurzen, flachen Schlag der Hand auf Stoff (450 bis 2800 Hz). Fester und heller als das Tätscheln.',
        sicherheit='mittel',
        bearbeitung='ganz erzeugt',
        hinweis='In der Sammlung gibt es nur Schläge und Tackles, kein freundliches Klopfen.',
        erzeugt=True)


@ton('stroh_knistert')
def _stroh_knistert(rng):
    dauer = 0.45
    n = n_von(dauer)
    x = np.zeros((n, 1))
    # viele winzige Knackser, am Anfang dichter
    for _ in range(46):
        t0 = dauer * 0.92 * rng.random() ** 1.5
        laenge = rng.uniform(0.0012, 0.004)
        k = rauschen(rng, laenge, rng.uniform(2500, 4500), rng.uniform(7000, 11000), 2)
        k = k * huell(len(k), 0.0002, laenge / 3)
        i = n_von(t0)
        k = auf_spitze(k, rng.uniform(-22, -4))[:max(0, n - i)]
        x[i:i + len(k)] += k
    # ein paar groessere Halme
    for _ in range(5):
        t0 = dauer * 0.8 * rng.random()
        k = rauschen(rng, 0.008, 1400, 5200, 2) * huell(n_von(0.008), 0.0004, 0.002)
        i = n_von(t0)
        k = auf_spitze(k, rng.uniform(-9, -3))[:max(0, n - i)]
        x[i:i + len(k)] += k
    # leises Reiben darunter
    reiben = rauschen(rng, dauer, 2000, 7500, 2)[:n] * (0.5 - 0.5 * np.cos(2 * np.pi * np.arange(n) / n))[:, None]
    x += auf_spitze(reiben, -24)
    return fertig(x, aus_s=0.08), dict(
        warum='Erzeugt. Etwa 50 winzige, trockene Knackser (1 bis 4 ms lang, 2,5 bis 11 kHz), am Anfang dichter, dazu fünf etwas größere '
              'und ein sehr leises Reiben. Kein Ton, kein Schlag. Länge 0,45 s.',
        sicherheit='mittel',
        bearbeitung='ganz erzeugt',
        hinweis='Der einzige Stroh-Treffer der Sammlung ist ein Besen-Wisch („straw broom stroke“). Der knistert nicht.',
        erzeugt=True)


@ton('hut_faellt_flattern')
def _hut_faellt_flattern(rng):
    dauer = 0.33
    n = n_von(dauer)
    t = np.arange(n) / SR
    roh = rauschen(rng, dauer, 220, 2200, 2)[:n, 0]
    h = np.zeros(n)
    for mitte, breite, staerke in ((0.045, 0.075, 1.0), (0.135, 0.08, 0.75), (0.225, 0.09, 0.5)):   # drei weiche Schlaege
        d = np.clip((t - mitte) / (breite / 2), -1, 1)
        h += staerke * (0.5 + 0.5 * np.cos(np.pi * d)) * (np.abs(t - mitte) < breite / 2)
    luft = rauschen(rng, dauer, 2500, 6000, 2)[:n, 0] * h * 0.12            # ein Hauch Luft
    x = roh * (0.06 + h) + luft
    return fertig(x, aus_s=0.06), dict(
        warum='Erzeugt. Drei weiche Schläge von Stoff in 0,3 s, jeder leiser als der davor. Dunkles Rauschen (220 bis 2200 Hz) '
              'mit etwas Luft darüber. Kein Aufprall am Ende.',
        sicherheit='mittel',
        bearbeitung='ganz erzeugt',
        hinweis='In der Sammlung gibt es keinen Hut und kein Flattern von Filz („hat“ findet nur Schlagzeug-Becken).',
        erzeugt=True)


# ====================================================================== Lauf
REIHENFOLGE = [
    'maenner_lachen_rau', 'wirbel_staub', 'suchlicht_surren', 'baby_gluckst', 'schritte_schwer_erde', 'kopf_taetscheln',
    'kinderschritte_muenzen', 'spucken', 'schuppen_innen', 'stroh_knistert', 'schale_abstellen', 'grosses_feuer',
    'druckwelle_nachklang', 'kanonenschuss_fern', 'weinen_kind_gedaempft', 'bugwelle_planke', 'explosion_fern_holz',
    'stoff_schwingt', 'knie_fels_keuchen', 'whitebeard_lachen', 'feuerstoss_abwehr', 'holzschale_loeffel',
    'schulter_klopfen', 'atem_zitternd_aus', 'dunkel_ton', 'deck_morgen_still', 'stoffruck_schritte_planken', 'sturm_see',
    'crew_froehlich_kurz', 'ruinen_glut', 'hut_faellt_flattern', 'ketten_schwer_rasseln', 'lautsprecher_knacken',
    'schrei_verzweifelt_ketten', 'ketten_fallen', 'schritt_rutscht_kies', 'stoff_an_stoff', 'wirbel_feuer',
]


# Diese Toene gibt es nicht. Sie bleiben in REIHENFOLGE stehen, damit die Seeds der anderen Toene gleich bleiben.
FEHLEND = {
    'spucken': 'Ein Mund-Geräusch ist ein Laut eines Menschen. So ein Laut wird nicht künstlich gebaut. '
               'Die Sammlung hat kein Spucken: spit, spitting, human spit, ptooey, hawk spit, mouth spit sound, spit out und saliva spit '
               'haben keinen Treffer. Die frühere Datei war aus Rauschen gebaut, sie ist gelöscht. '
               'Vorschlag: den Eintrag B04, Satz 22 aus dem Tonplan nehmen (das Wort „spuckst“ steht in der Stimme, '
               'und 0,4 s später wischt Stoff über die Wange) oder Ali um eine echte Aufnahme bitten.',
}


def baue(name):
    del BENUTZT[:]
    rng = np.random.default_rng(5000 + REIHENFOLGE.index(name))          # fester Seed je Ton
    x, angaben = TOENE[name](rng)
    x = m2(x)
    pfad = os.path.join(SFX, name + '.wav')
    schreibe_wav24(pfad, x)
    y, _ = lies_wav(pfad)                                                # gemessen wird die Datei, wie sie auf der Platte liegt
    quellen = ['vidiq:' + s for s in BENUTZT]
    if angaben.get('erzeugt') or not quellen:
        quellen.append('erzeugt:' + SKRIPT)
    ist_schleife = bool(angaben.get('schleife'))
    eintrag = {
        'sound_id': name,
        'datei': 'ton/sfx/%s.wav' % name,
        'quelle': ' + '.join(quellen),
        'dauer_s': round(len(y) / SR, 3),
        'schleife': ist_schleife,
        'spitze_dbfs': round(db(spitze(y)), 2),
        'rms_dbfs': round(db(rms(y.mean(axis=1))), 2),
        'warum_passt_es': angaben['warum'],
        'sicherheit': angaben['sicherheit'],
        'kanaele': int(y.shape[1]),
        'bearbeitung': angaben.get('bearbeitung', ''),
        'hinweis': angaben.get('hinweis', ''),
    }
    if ist_schleife:
        eintrag['naht'] = messe_naht(y)
    else:
        eintrag['beginn_ms'] = beginn_ms(y)
    return eintrag


def main():
    global SFX, KATALOG
    for a in sys.argv[1:]:
        if a.startswith('--aus='):                                      # Probe-Lauf: Originale bleiben, wo sie sind
            SFX = os.path.abspath(a[6:])
            KATALOG = os.path.join(SFX, 'katalog_gruppe5.json')
            os.makedirs(SFX, exist_ok=True)
    namen = [a for a in sys.argv[1:] if not a.startswith('-')] or [n for n in REIHENFOLGE if n not in FEHLEND]
    fremd = [n for n in namen if n not in TOENE]
    if fremd:
        sys.exit('Unbekannt oder fehlend: %s' % ', '.join(fremd))
    for name in FEHLEND:                                                # eine alte Datei eines fehlenden Tons darf nicht liegen bleiben
        pfad = os.path.join(SFX, name + '.wav')
        if os.path.exists(pfad):
            os.remove(pfad)
            print('%-28s gelöscht (fehlt: wird nicht gebaut)' % name)
    alt = {}
    if os.path.exists(KATALOG):
        with open(KATALOG, encoding='utf8') as f:
            alt = {e['sound_id']: e for e in json.load(f).get('toene', [])}
    for name in namen:
        e = baue(name)
        alt[name] = e
        extra = ('naht: Sprung %.2f, Pegel %.1f dB' % (e['naht']['sprung_zu_ueblich'], e['naht']['pegelwechsel_db'])
                 if e['schleife'] else 'beginn %s ms' % e['beginn_ms'])
        print('%-28s %6.2f s  k%d  Spitze %6.2f  RMS %6.2f  %-7s %s' % (
            name, e['dauer_s'], e['kanaele'], e['spitze_dbfs'], e['rms_dbfs'], e['sicherheit'], extra))
    katalog = {
        'film': 'aceleben01',
        'gruppe': 5,
        'erzeuger': 'werkzeug/' + SKRIPT,
        'hinweise': [
            'Verlangt sind 38 Töne. 37 sind da, einer fehlt (siehe „fehlend“).',
            'Alle Dateien: 48 kHz, 24 Bit, Spitze -3 dBFS. Einzeltöne beginnen sofort und enden mit einer Blende. Jeder Einzelton beginnt mit dem Wert null, damit die Mischung den Anschlag nicht einblenden muss.',
            'Laute von Menschen (Lachen, Weinen, Atem, Schrei) sind immer Aufnahmen der Sammlung, nur geschnitten, gefiltert und gemischt. Keiner ist erzeugt, bei keinem ist ein Zittern gerechnet. Was es so nicht gibt, steht unter „fehlend“.',
            'Schleifen sind ohne Naht (Ende in den Anfang geblendet). Sie sind 1 s länger als in bedarf.json, weil mische_ton.py 1 s für die eigene Naht abzieht.',
            'quelle: vidiq:<soundEffectId> = Datei aus der kostenlosen vidIQ-Sammlung, unverändert in ton/sfx/original/. erzeugt:<skript> = mit numpy gebaut.',
            'sicherheit: hoch = Name und Messung passen klar. mittel = passt nach Messung, bitte einmal anhören. niedrig = nur die beste Näherung, vor dem Mischen anhören oder ersetzen.',
            'Niemand hat die Töne gehört. Geprüft wurde nur mit Messungen (Dauer, Pegelverlauf, Frequenzen, Grundton).',
        ],
        'toene': [alt[n] for n in REIHENFOLGE if n in alt and n not in FEHLEND],
        'fehlend': [{'sound_id': n, 'fehlt': True, 'datei': None, 'quelle': 'fehlt', 'grund': FEHLEND[n]} for n in REIHENFOLGE if n in FEHLEND],
    }
    with open(KATALOG, 'w', encoding='utf8') as f:
        json.dump(katalog, f, ensure_ascii=False, indent=1)
        f.write('\n')
    print('Katalog: %s (%d Töne, %d fehlen)' % (KATALOG, len(katalog['toene']), len(katalog['fehlend'])))


if __name__ == '__main__':
    main()
