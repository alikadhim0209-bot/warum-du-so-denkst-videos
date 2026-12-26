#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Baut die Geräusche der Sammel-Gruppe 2 für den Film aceleben01.

Aufruf:   python3 werkzeug/sfx_erzeuge_gruppe2.py            (alle Töne)
          python3 werkzeug/sfx_erzeuge_gruppe2.py meer_tag   (nur diese Töne)

Liest:    ton/sfx/original/<soundEffectId>.wav   die unveränderten Originale aus der vidIQ-Sammlung
Schreibt: ton/sfx/<sound_id>.wav                 48 kHz, 24 Bit, Spitze bei -3 dBFS
          ton/sfx/katalog_gruppe2.json           ein Eintrag je Ton

Das Skript ist wiederholbar: gleiche Originale -> gleiche Dateien. Der Zufall hat einen festen Seed.
Es braucht nur Python 3 und numpy.

Wie ein Ton entsteht:
  - Die meisten Töne sind ein Ausschnitt aus einem Original (schneiden, Stille weg, Pegel, Blende).
  - Manche Töne sind aus mehreren Originalen geschichtet (zum Beispiel Schlag + Staub).
  - Ein Ton ist ganz gerechnet (schlag_dumpf_wasser).
  - Stimmen von Menschen werden nie gerechnet. Sie kommen immer aus einem Original.
  - Raumtöne sind Schleifen: Das Ende ist in den Anfang überblendet. Die Naht wird gemessen.
"""
import json
import os
import struct
import sys
import zlib

import numpy as np

SR = 48000
SPITZE_DB = -3.0
HIER = os.path.dirname(os.path.abspath(__file__))
FILM = os.path.dirname(HIER)
SFX = os.path.join(FILM, 'ton', 'sfx')
ORIG = os.path.join(SFX, 'original')
KATALOG = os.path.join(SFX, 'katalog_gruppe2.json')
SKRIPT = 'werkzeug/sfx_erzeuge_gruppe2.py'


# ================================================================ WAV lesen und schreiben
def lies_wav(pfad):
    """-> (Feld [n, Kanäle] als float, Abtastrate)"""
    with open(pfad, 'rb') as f:
        b = f.read()
    if b[:4] != b'RIFF' or b[8:12] != b'WAVE':
        raise ValueError('kein WAV: ' + pfad)
    i, fmt, daten = 12, None, None
    while i + 8 <= len(b):
        kennung = b[i:i + 4]
        n = struct.unpack('<I', b[i + 4:i + 8])[0]
        inhalt = b[i + 8:i + 8 + n]
        if kennung == b'fmt ':
            fmt = inhalt
        elif kennung == b'data':
            daten = inhalt
        i += 8 + n + (n & 1)
    art, kan, rate, _, _, bits = struct.unpack('<HHIIHH', fmt[:16])
    if art == 0xFFFE:
        art = struct.unpack('<H', fmt[24:26])[0]
    if art == 3:
        x = np.frombuffer(daten, dtype='<f4' if bits == 32 else '<f8').astype(np.float64)
    elif bits == 16:
        x = np.frombuffer(daten[:len(daten) // 2 * 2], dtype='<i2') / 32768.0
    elif bits == 24:
        a = np.frombuffer(daten[:len(daten) // 3 * 3], dtype=np.uint8).reshape(-1, 3).astype(np.int32)
        v = a[:, 0] | (a[:, 1] << 8) | (a[:, 2] << 16)
        x = np.where(v >= 1 << 23, v - (1 << 24), v) / 8388608.0
    elif bits == 32:
        x = np.frombuffer(daten[:len(daten) // 4 * 4], dtype='<i4') / 2147483648.0
    else:
        raise ValueError('Bit-Tiefe %d kenne ich nicht: %s' % (bits, pfad))
    x = x[:len(x) // kan * kan].reshape(-1, kan)
    return x, rate


def schreibe_wav24(pfad, x):
    """x: [n] oder [n, Kanäle], Werte -1 bis 1. Schreibt 48 kHz, 24 Bit."""
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1:
        x = x[:, None]
    n, kan = x.shape
    v = np.clip(np.round(x * 8388607.0), -8388608, 8388607).astype(np.int32)
    roh = np.empty((n * kan, 3), dtype=np.uint8)
    flach = v.reshape(-1)
    roh[:, 0] = flach & 0xFF
    roh[:, 1] = (flach >> 8) & 0xFF
    roh[:, 2] = (flach >> 16) & 0xFF
    daten = roh.tobytes()
    kopf = b'RIFF' + struct.pack('<I', 36 + len(daten)) + b'WAVE'
    kopf += b'fmt ' + struct.pack('<IHHIIHH', 16, 1, kan, SR, SR * kan * 3, kan * 3, 24)
    kopf += b'data' + struct.pack('<I', len(daten))
    with open(pfad, 'wb') as f:
        f.write(kopf + daten)


_BENUTZT = []


def lade(sound_effect_id, mono=True):
    """Ein Original aus ton/sfx/original/. mono=True -> [n], sonst [n, 2]."""
    pfad = os.path.join(ORIG, sound_effect_id + '.wav')
    x, rate = lies_wav(pfad)
    if rate != SR:
        raise ValueError('%s hat %d Hz, erwartet %d' % (sound_effect_id, rate, SR))
    if sound_effect_id not in _BENUTZT:
        _BENUTZT.append(sound_effect_id)
    if mono:
        return x.mean(axis=1)
    return stereo(x)


# ================================================================ kleine Werkzeuge
def stereo(x):
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1:
        return np.stack([x, x], axis=1)
    if x.shape[1] == 1:
        return np.repeat(x, 2, axis=1)
    return x[:, :2].copy()


def db(v):
    return 20.0 * np.log10(max(float(v), 1e-10))


def lin(d):
    return 10.0 ** (d / 20.0)


def stueck(x, von_s, bis_s=None):
    a = int(round(von_s * SR))
    b = len(x) if bis_s is None else int(round(bis_s * SR))
    return x[a:b].copy()


def leer(dauer_s, kan=1):
    n = int(round(dauer_s * SR))
    return np.zeros(n) if kan == 1 else np.zeros((n, kan))


def _formt(rampe, x):
    return rampe if x.ndim == 1 else rampe[:, None]


def blende_ein(x, dauer_s):
    n = min(len(x), int(dauer_s * SR))
    if n > 0:
        r = 0.5 - 0.5 * np.cos(np.pi * np.arange(n) / n)
        x[:n] *= _formt(r, x)
    return x


def blende_aus(x, dauer_s):
    n = min(len(x), int(dauer_s * SR))
    if n > 0:
        r = 0.5 + 0.5 * np.cos(np.pi * np.arange(n) / n)
        x[-n:] *= _formt(r, x)
    return x


def bogen(n, an_s, ab_s, boden=0.0):
    """Hüllkurve: weich an, halten, weich ab. boden = Pegel ganz am Rand (0 bis 1)."""
    h = np.ones(n)
    a = min(n, int(an_s * SR))
    b = min(n, int(ab_s * SR))
    if a > 0:
        h[:a] = boden + (1 - boden) * np.sin(0.5 * np.pi * np.arange(a) / a) ** 2
    if b > 0:
        h[-b:] = boden + (1 - boden) * np.cos(0.5 * np.pi * np.arange(b) / b) ** 2
    return h


def _filter(x, kurve):
    def einer(v):
        n = len(v)
        f = np.fft.rfftfreq(n, 1.0 / SR)
        return np.fft.irfft(np.fft.rfft(v) * kurve(f), n)
    if x.ndim == 1:
        return einer(x)
    return np.stack([einer(x[:, k]) for k in range(x.shape[1])], axis=1)


def tiefpass(x, grenze_hz, ordnung=3):
    """Lässt die Tiefen durch. Ohne Phasenverschiebung, weiche Flanke."""
    return _filter(x, lambda f: 1.0 / np.sqrt(1.0 + (f / grenze_hz) ** (2 * ordnung)))


def hochpass(x, grenze_hz, ordnung=3):
    """Lässt die Höhen durch."""
    return _filter(x, lambda f: 1.0 / np.sqrt(1.0 + (grenze_hz / np.maximum(f, 1e-3)) ** (2 * ordnung)))


def tempo(x, faktor):
    """Schneller und höher (faktor > 1) oder langsamer und tiefer (faktor < 1). Wie ein Tonband."""
    def einer(v):
        n = len(v)
        m = max(8, int(round(n / faktor)))
        spek = np.fft.rfft(v)
        ziel = np.zeros(m // 2 + 1, dtype=complex)
        k = min(len(spek), len(ziel))
        ziel[:k] = spek[:k]
        return np.fft.irfft(ziel, m) * (m / n)
    if x.ndim == 1:
        return einer(x)
    return np.stack([einer(x[:, k]) for k in range(x.shape[1])], axis=1)


def kappe_anfang(x, schwelle_db=-40.0, vorlauf_s=0.003):
    """Schneidet die Stille am Anfang weg. Der Ton beginnt dann nach vorlauf_s."""
    betrag = np.abs(x) if x.ndim == 1 else np.abs(x).max(axis=1)
    laut = np.nonzero(betrag > betrag.max() * lin(schwelle_db))[0]
    a = max(0, int(laut[0]) - int(vorlauf_s * SR))
    y = x[a:].copy()
    blende_ein(y, vorlauf_s)
    return y


def norm(x, spitze_db=SPITZE_DB):
    return x * (lin(spitze_db) / np.abs(x).max())


def auf_spitze(x, wert):
    """Skaliert so, dass die Spitze genau `wert` ist (linear)."""
    return x * (wert / np.abs(x).max())


def schwenk(x_mono, p):
    """p = -1 links, 0 Mitte, 1 rechts. Gleiche Leistung. In der Mitte bleibt der Pegel je Kanal gleich."""
    w = (p + 1.0) * np.pi / 4.0
    return np.stack([x_mono * np.sqrt(2.0) * np.cos(w), x_mono * np.sqrt(2.0) * np.sin(w)], axis=1)


def lege(ziel, x, zeit_s, pegel=1.0, rund=False):
    """Addiert x ab zeit_s in ziel. rund=True: was hinten übersteht, läuft vorn weiter (für Schleifen)."""
    a = int(round(zeit_s * SR))
    if ziel.ndim == 2 and x.ndim == 1:
        x = stereo(x)
    if ziel.ndim == 1 and x.ndim == 2:
        x = x.mean(axis=1)
    if rund:
        idx = (a + np.arange(len(x))) % len(ziel)
        np.add.at(ziel, idx, x * pegel)
        return ziel
    n = min(len(x), len(ziel) - a)
    if n > 0:
        ziel[a:a + n] += x[:n] * pegel
    return ziel


def obertoene(x, anteil=0.3, haerte=3.0, von_hz=150.0, bis_hz=700.0):
    """Sehr tiefe Töne hört man auf Handy-Lautsprechern nicht. Eine weiche Sättigung erzeugt leise
    Obertöne zwischen von_hz und bis_hz. Der Grundton bleibt, wie er ist."""
    spitze = np.abs(x).max()
    satt = np.tanh(haerte * x / spitze) * spitze
    ober = tiefpass(hochpass(satt, von_hz, 2), bis_hz, 2)
    return x + anteil * ober


def verdichte(x, staerke=0.6, fenster_s=0.02, hoechstens_db=20.0):
    """Macht die leisen Stellen lauter (für Rieseln nach einem lauten ersten Schlag)."""
    k = max(1, int(fenster_s * SR))
    huelle = np.sqrt(np.convolve(x ** 2, np.ones(k) / k, mode='same')) + 1e-9
    gewinn = np.minimum((huelle / huelle.max()) ** (-staerke), lin(hoechstens_db))
    return x * gewinn


def kreuz(a, b, dauer_s):
    """Hängt b an a. Die Naht ist dauer_s lang überblendet (gleiche Leistung)."""
    n = int(dauer_s * SR)
    n = min(n, len(a), len(b))
    w = 0.5 * np.pi * (np.arange(n) + 0.5) / n
    aus, ein = np.cos(w), np.sin(w)
    if a.ndim == 2:
        aus, ein = aus[:, None], ein[:, None]
    return np.concatenate([a[:-n], a[-n:] * aus + b[:n] * ein, b[n:]])


def verlaengere(x, laenge_s, versatz_s, kreuz_s=1.5):
    """Macht einen gleichmäßigen Raumton länger: hängt ihn versetzt noch einmal an."""
    y = x
    teil = x[int(versatz_s * SR):]
    while len(y) < int(laenge_s * SR):
        y = kreuz(y, teil, kreuz_s)
    return y


def schleife(x, laenge_s, kreuz_s):
    """Schneidet eine Runde von laenge_s. Das Ende läuft ohne Sprung in den Anfang."""
    n = int(round(laenge_s * SR))
    k = int(round(kreuz_s * SR))
    if len(x) < n + k:
        raise ValueError('zu kurz für die Schleife: %.2f s, gebraucht %.2f s' % (len(x) / SR, (n + k) / SR))
    y = x[k:k + n].copy()
    w = 0.5 * np.pi * (np.arange(k) + 0.5) / k
    aus, ein = np.cos(w), np.sin(w)
    if x.ndim == 2:
        aus, ein = aus[:, None], ein[:, None]
    y[n - k:] = x[n:n + k] * aus + x[:k] * ein
    return y


def zufall(name):
    """Fester Zufall je Ton."""
    return np.random.default_rng(zlib.crc32(name.encode('utf-8')) + 20261225)


# ================================================================ messen
def miss(x, ist_schleife):
    x2 = x if x.ndim == 2 else x[:, None]
    betrag = np.abs(x2).max(axis=1)
    spitze = betrag.max()
    laut = np.nonzero(betrag > spitze * lin(-40.0))[0]
    werte = {
        'dauer_s': round(len(x2) / SR, 3),
        'spitze_dbfs': round(db(spitze), 2),
        'rms_dbfs': round(db(np.sqrt((x2 ** 2).mean())), 2),
        'anfang_ms': round(1000.0 * laut[0] / SR, 1),
        'kanaele': x2.shape[1],
    }
    if x2.shape[1] == 2:
        mitte = 0.5 * (x2[:, 0] + x2[:, 1])
        seite = 0.5 * (x2[:, 0] - x2[:, 1])
        werte['stereo_seite_zu_mitte_db'] = round(db(np.sqrt((seite ** 2).mean())) - db(np.sqrt((mitte ** 2).mean())), 1)
    if ist_schleife:
        schritt = np.abs(np.diff(x2, axis=0)).max(axis=1)
        naht = np.abs(x2[0] - x2[-1]).max()
        fenster = int(0.3 * SR)
        ende = np.sqrt((x2[-fenster:] ** 2).mean())
        anfang = np.sqrt((x2[:fenster] ** 2).mean())
        werte['naht'] = {
            'sprung_an_der_naht_dbfs': round(db(naht), 1),
            'groesster_schritt_sonst_dbfs': round(db(schritt.max()), 1),
            'ueblicher_schritt_dbfs': round(db(np.percentile(schritt, 99.0)), 1),
            'pegel_ende_minus_anfang_db': round(db(ende) - db(anfang), 2),
            'ohne_sprung': bool(naht <= np.percentile(schritt, 99.0)),
        }
    return werte


# ================================================================ die Rezepte
# Jedes Rezept gibt zurück: (Ton, Quelle, warum_passt_es, sicherheit, hinweis)
REZEPTE = {}
SCHLEIFEN = set()


def rezept(name, ist_schleife=False):
    def huelle(f):
        REZEPTE[name] = f
        if ist_schleife:
            SCHLEIFEN.add(name)
        return f
    return huelle


def q(*ids, gerechnet=False):
    text = 'vidiq:' + '+'.join(ids)
    if gerechnet:
        text += '+erzeugt:' + SKRIPT
    return text


@rezept('laterne_quietscht')
def _():
    x = kappe_anfang(lade('foley-squeaky-hinge-on-a-ship-14957'), -45.0)
    blende_aus(x, 0.08)
    return (norm(x), q('foley-squeaky-hinge-on-a-ship-14957'),
            'Name: quietschendes Scharnier aus Metall auf einem Schiff. Messung: ein einziges Quietschen, '
            'es schwillt in 0,2 s an und ist nach 0,3 s vorbei, danach nur leiser Ausklang. Hell (2 bis 6 kHz), '
            'trocken, kein Hall. Das passt zu einer Laterne, die einmal am Haken quietscht.',
            'hoch', 'Die Datei ist ein Scharnier, keine Laterne. Für das Ohr ist das dasselbe: Metall reibt an Metall.')


@rezept('rohr_schwung')
def _():
    x = tempo(lade('whoosh-bamboo-swing-transition-12007'), 0.85)
    x = kappe_anfang(x, -35.0)[:int(0.46 * SR)]
    blende_aus(x, 0.12)
    return (norm(x), q('whoosh-bamboo-swing-transition-12007'),
            'Name: ein Stab schwingt durch die Luft. Messung: ein Ereignis, die Hauptenergie liegt in den '
            'ersten 0,12 s, fast alles zwischen 150 und 500 Hz (tief), kein zweiter Anschlag, also kein Treffer. '
            'Um 15 Prozent tiefer gestellt, weil ein Eisenrohr schwerer ist als Bambus.',
            'mittel', 'Im Original ist es ein Bambusstab. Bitte kurz anhören, ob es schwer genug klingt.')


@rezept('roger_ton')
def _():
    x = kappe_anfang(lade('horror-suspended-question-swell-16322', mono=False), -34.0, 0.02)
    x = x[:int(1.75 * SR)]
    x = obertoene(x, 0.55, 3.0, 140.0, 600.0)
    blende_aus(x, 0.25)
    return (norm(x), q('horror-suspended-question-swell-16322'),
            'Name: ein schwebender Schwellton. Messung: 92 Prozent der Energie unter 150 Hz (tief), die '
            'Hüllkurve steigt gleichmäßig an und fällt gleichmäßig ab, kein Anschlag, keine Höhen (weich). '
            'Länge nach dem Schnitt 1,75 s. Leise Obertöne sind dazugerechnet, damit man ihn auf dem Handy hört.',
            'hoch', None)


@rezept('strich_kratzen')
def _():
    x = stueck(lade('foley-chalk-line-0554'), 0.04, 0.56)
    blende_ein(x, 0.004)
    blende_aus(x, 0.10)
    return (norm(x), q('foley-chalk-line-0554'),
            'Name: ein Kreidestrich. Messung: ein durchgehender Strich ohne Unterbrechung, rauschartig und hell '
            '(2 bis 8 kHz), kein Bass, kein Hall. Auf 0,52 s gekürzt. Trocken und nah.',
            'mittel', 'Es ist Kreide auf einer Tafel, nicht ein Messer in Holz. Als Effektton für den Strich an der Wand passt es. Bitte anhören.')


@rezept('tuch_baby_laut')
def _():
    tuch = kappe_anfang(lade('foley-fabric-slide-7539'), -35.0)
    blende_aus(tuch, 0.06)
    nach = tempo(tuch, 0.88)                         # dasselbe Tuch noch einmal, tiefer und leiser
    baby = stueck(lade('reaction-baby-crying-16647'), 0.205, 0.395)
    blende_ein(baby, 0.012)
    blende_aus(baby, 0.05)
    x = leer(0.74)
    lege(x, auf_spitze(tuch, 1.0), 0.0)
    lege(x, auf_spitze(nach, 0.45), 0.30)
    lege(x, auf_spitze(baby, 0.40), 0.24)             # 8 dB unter dem Tuch
    blende_aus(x, 0.08)
    return (norm(x), q('foley-fabric-slide-7539', 'reaction-baby-crying-16647'),
            'Tuch: Name Stoff gleitet, Messung ein weiches Rauschen von 0,4 s, zwei Mal gesetzt (das zweite tiefer und leiser). '
            'Baby: ein einzelner kurzer Laut vom Anfang der Aufnahme, bevor das Weinen beginnt (0,21 bis 0,39 s). '
            'Messung: 0,15 s lang, davor und danach Pause (der Laut ist vollständig, nichts ist abgeschnitten), stimmhaft, '
            'Grundton 420 bis 475 Hz, über 90 Prozent der Energie unter 1 kHz. Das Weinen in derselben Aufnahme hat '
            'dagegen die Hälfte der Energie bei 1 bis 2 kHz. Der Laut ist also weich, kein Schreien. '
            'Er liegt 8 dB unter dem Tuch.',
            'mittel', 'Der Laut stammt aus einer Aufnahme „Baby weint“, aber aus der Zeit vor dem Weinen. Ein Glucksen gibt es in der '
                      'Sammlung nicht. Bitte anhören. Klingt er doch nach Quengeln: die Zeile mit `baby` im Rezept löschen, dann bleibt nur das Tuch.')


@rezept('kinderschritte_laub')
def _():
    roh = hochpass(lade('foley-footsteps-on-loose-autumn-leaves-run-15488'), 70.0, 3)
    x = kreuz(stueck(roh, 0.0, 1.78), stueck(roh, 0.40, 1.86), 0.03)
    x = tiefpass(tempo(x, 1.35), 9000.0, 2)          # das Schnellerstellen schiebt viel Knistern über 12 kHz: dämpfen
    x = kappe_anfang(x, -40.0)
    blende_aus(x, 0.08)
    return (norm(x), q('foley-footsteps-on-loose-autumn-leaves-run-15488'),
            'Name: Schritte im Lauf auf losem Herbstlaub. Messung: gleichmäßige Schritte mit hellem Knistern über 4 kHz (Laub). '
            'Das tiefe Wummern unter 70 Hz ist weggefiltert (im Original 40 Prozent der Energie bei 20 bis 60 Hz, das hört man nicht, '
            'und es passt nicht zu leichten Füßen). Um 35 Prozent schneller und höher gestellt: Die Schritte kommen jetzt '
            'alle 0,33 s (3 je Sekunde) und klingen leichter. Sieben Schritte in 2,4 s. Über 9 kHz ist das Knistern gedämpft.',
            'mittel', 'Im Original läuft ein Erwachsener, 2,2 Schritte je Sekunde. Die Aufnahme ist nur 2 s lang, darum wiederholen sich '
                      'drei Schritte. Für zwei Kinder legt der Mischer die Datei doppelt. Bitte anhören.')


@rezept('wisch_reissschwenk')
def _():
    x = kappe_anfang(tempo(lade('whoosh-whip-pan-with-cloth-edge-0101'), 0.82), -40.0)
    blende_aus(x, 0.05)
    return (norm(x), q('whoosh-whip-pan-with-cloth-edge-0101'),
            'Name: Reißschwenk-Wisch. Messung: ein einzelner Bogen, steigt an, Spitze in der Mitte, fällt ab, '
            'rauschartig. Von 0,41 s auf 0,5 s gestreckt, wie gefordert.',
            'hoch', None)


@rezept('wisch_bambus')
def _():
    n = int(0.95 * SR)
    hain = hochpass(stueck(lade('nature-wind-through-bamboo-grove-night-14195'), 2.0, 2.95), 300.0, 2)[:n]
    x = auf_spitze(hain * bogen(n, 0.30, 0.42, 0.05), 0.7)
    tok_a = lade('pop-hollow-bamboo-tok-soft-13357')
    tok_b = lade('pop-hollow-bamboo-tok-soft-13358')
    lege(x, auf_spitze(tok_a, 1.0), 0.20)
    lege(x, auf_spitze(tok_b, 0.9), 0.41)
    lege(x, auf_spitze(tempo(tok_a, 0.89), 0.7), 0.61)
    blende_aus(x, 0.05)
    return (norm(x), q('nature-wind-through-bamboo-grove-night-14195', 'pop-hollow-bamboo-tok-soft-13357',
                       'pop-hollow-bamboo-tok-soft-13358'),
            'Rascheln: Name Wind im Bambushain, Messung gleichmäßiges breites Rauschen. Daraus 0,95 s mit einem Bogen '
            '(schwillt an und ab), so zieht es durchs Bild. Klacken: Name hohler Bambus, Messung drei einzelne kurze '
            'Schläge von 0,14 bis 0,2 s bei 440 und 800 Hz (hohl).',
            'mittel', None)


@rezept('seilbruecke_schritte')
def _():
    x = stueck(lade('foley-rope-bridge-13726'), 0.08, 1.72)
    blende_ein(x, 0.005)
    blende_aus(x, 0.14)
    return (norm(x), q('foley-rope-bridge-13726'),
            'Name: Seilbrücke. Messung: viele kurze Schläge und Knarzer dicht hintereinander (10 Anschläge in 1,6 s), '
            'breites Spektrum von Holz. Das sind Bretter, die unter schnellen Schritten klappern.',
            'mittel', None)


@rezept('rohr_trifft_holz')
def _():
    x = leer(1.12)
    lege(x, auf_spitze(lade('foley-solid-hit-on-wood-12978'), 1.0), 0.0)
    lege(x, auf_spitze(lade('foley-dull-metallic-thud-14246'), 0.6), 0.0)
    lege(x, auf_spitze(lade('boom-crumbling-wall-hit-and-dust-1177'), 0.7), 0.0)
    blende_aus(x, 0.20)
    return (norm(x), q('foley-solid-hit-on-wood-12978', 'foley-dull-metallic-thud-14246',
                       'boom-crumbling-wall-hit-and-dust-1177'),
            'Drei Schichten, alle beginnen gleichzeitig. Schlag auf Holz (Name: fester Schlag auf Holz, Messung: ein '
            'Anschlag, 150 bis 500 Hz). Dumpfes Metall (Name: dumpfer Metall-Schlag, 0,2 s) für das Rohr. '
            'Bröckelnde Wand mit Staub (Messung: Schlag, dann ein Rieseln, das bis 0,7 s anhält).',
            'mittel', 'Kein Körper-Ton dabei. Die Schichtung konnte nicht angehört werden.')


@rezept('schalen_drei_aufstellen')
def _():
    tap = lade('foley-ceramic-plate-strike-tap-13928')
    holz = lade('foley-solid-hit-on-wood-12977')
    x = leer(0.92)
    for zeit, hoehe, pegel in ((0.0, 1.12, 1.0), (0.27, 1.0, 0.85), (0.52, 1.2, 0.95)):
        t = tempo(tap, hoehe)
        t = t * np.exp(-np.arange(len(t)) / (0.07 * SR))      # kurzer Klang: kleine Schale, kein Teller
        lege(x, auf_spitze(t, pegel), zeit)
        lege(x, auf_spitze(tempo(holz, hoehe), 0.35 * pegel), zeit)
    blende_aus(x, 0.05)
    return (norm(x), q('foley-ceramic-plate-strike-tap-13928', 'foley-solid-hit-on-wood-12977'),
            'Drei Mal derselbe Keramik-Schlag (Name: Keramik wird angeschlagen, Messung: ein Anschlag bei 0,5 bis 2 kHz), '
            'je in etwas anderer Tonhöhe und kurz ausklingend, darunter leise ein Schlag auf Holz. '
            'Die Schläge liegen bei 0, 0,27 und 0,52 s: genau drei, nacheinander.',
            'mittel', 'Aus einem Teller-Schlag gebaut. Bitte anhören, ob es nach kleinen Schalen klingt.')


@rezept('stoff_packen')
def _():
    x = kappe_anfang(lade('foley-tightening-a-cloth-belt-13037'), -35.0)[:int(0.50 * SR)]
    blende_aus(x, 0.05)
    return (norm(x), q('foley-tightening-a-cloth-belt-13037'),
            'Name: ein Stoffgürtel wird festgezogen. Messung: zwei kurze Stöße in 0,3 s (Zugreifen und Ruck), '
            'helles Reiben von Stoff, keine Stimme, kein Schlag.',
            'mittel', None)


@rezept('meer_tag', ist_schleife=True)
def _():
    runde, kr = 11.0, 1.5
    rumpf = verlaengere(lade('nature-water-against-boat-hull-0716'), runde + kr + 0.1, 2.3)
    wellen = verlaengere(lade('nature-ocean-waves-0711'), runde + kr + 0.1, 1.7)
    n = int((runde + kr) * SR)
    bett = stereo(rumpf[:n] + 0.5 * wellen[:n])
    x = schleife(bett, runde, kr)
    pegel = np.abs(x).max()
    fern = kappe_anfang(lade('nature-gull-call-distant-13596'), -40.0)
    blende_aus(fern, 0.2)
    lege(x, schwenk(auf_spitze(fern, 0.22 * pegel), -0.5), 2.2, rund=True)
    ruf = tiefpass(stueck(lade('nature-seagull-call-0783'), 0.0, 0.80), 3000.0, 2)
    blende_aus(ruf, 0.08)
    lege(x, schwenk(auf_spitze(ruf, 0.16 * pegel), 0.55), 7.4, rund=True)
    glocke = tiefpass(lade('ding-bell-toll-14039'), 1500.0, 2)
    blende_ein(glocke, 0.01)
    blende_aus(glocke, 0.5)
    lege(x, schwenk(auf_spitze(glocke, 0.13 * pegel), 0.3), 4.6, rund=True)
    return (norm(x), q('nature-water-against-boat-hull-0716', 'nature-ocean-waves-0711', 'nature-gull-call-distant-13596',
                       'nature-seagull-call-0783', 'ding-bell-toll-14039'),
            'Bett: Wasser am Bootsrumpf und offene Wellen (beide Namen passen, beide Messungen zeigen ein gleichmäßiges '
            'Rauschen ohne Einzelschläge). Dazu zwei Möwenrufe (einer fern, einer gedämpft) und ein Glockenschlag, '
            'gedämpft und 18 dB unter dem Bett, also fern. Schleife von 11 s.',
            'mittel', 'Die Glocke ist ein allgemeiner Glockenschlag, keine Hafenglocke. Sie ist sehr leise gemischt.')


@rezept('klippe_wind_duenn', ist_schleife=True)
def _():
    runde, kr = 9.0, 1.5
    wind = verlaengere(lade('nature-wind-around-cliff-edge-strong-13510', mono=False), runde + kr + 0.1, 2.9)
    wind = tiefpass(hochpass(wind, 350.0, 2), 5000.0, 2)
    brandung = tiefpass(verlaengere(lade('nature-distant-surf-behind-dunes-0719'), runde + kr + 0.1, 2.1), 300.0, 3)
    n = int((runde + kr) * SR)
    pegel_wind = np.sqrt((wind[:n] ** 2).mean())
    pegel_brandung = np.sqrt((brandung[:n] ** 2).mean())
    bett = wind[:n] + stereo(brandung[:n]) * (lin(-14.0) * pegel_wind / pegel_brandung)
    return (norm(schleife(bett, runde, kr)),
            q('nature-wind-around-cliff-edge-strong-13510', 'nature-distant-surf-behind-dunes-0719'),
            'Wind: Name Wind an der Klippenkante, Messung völlig gleichmäßig, keine Einzeltöne. Die Tiefen unter 350 Hz '
            'sind weggenommen, so klingt er dünn. Brandung: Name ferne Brandung, auf unter 300 Hz gedämpft und 14 dB '
            'unter dem Wind, also kaum hörbar. Keine Möwen, keine Stimmen in den Quellen. Schleife von 9 s.',
            'mittel', 'Im Original ist der Wind kräftig. Dünn wird er durch den Filter und den leisen Pegel im Mischplan (-28).')


@rezept('feuer_zuendet')
def _():
    # 0,56 s und nicht 0,8 s: Für „zweimal“ (G03) hängt der Mischer die Datei zwei Mal hintereinander
    # und kürzt dann auf dauer_s * 1,25 + 0,1 = 1,10 s. Zwei Mal 0,56 s (das zweite 6 Prozent schneller) sind 1,09 s.
    wumpf = hochpass(lade('nature-fire-whoosh-12603'), 38.0, 3)      # unter 38 Hz hört man nichts, es frisst nur Pegel
    wumpf = kappe_anfang(wumpf, -28.0)[:int(0.56 * SR)]
    wumpf = obertoene(wumpf, 0.3)
    blende_aus(wumpf, 0.24)
    x = auf_spitze(wumpf, 1.0)
    flamme = stueck(lade('fun-fireball-launch-12197'), 0.0, 0.42)
    blende_aus(flamme, 0.15)
    lege(x, auf_spitze(flamme, 0.42), 0.03)
    blende_ein(x, 0.003)                             # die Datei beginnt bei null, kein Knack
    return (norm(x), q('nature-fire-whoosh-12603', 'fun-fireball-launch-12197'),
            'Wumpf: Name Feuer-Wusch, Messung ein tiefer Stoß (jetzt 40 bis 150 Hz, das Unhörbare unter 38 Hz ist weg), '
            'in 0,15 s da, dann Abklingen. Flamme: Name Feuerball startet, Messung ein Anschlag mit breitem Rauschen '
            'bei 0,5 bis 6 kHz, nach 0,35 s weg. Sie liegt 7 dB leiser darüber. Zusammen 0,56 s.',
            'mittel', 'Mit Absicht kürzer als die 0,8 s aus bedarf.json: Nur so bleiben bei „zweimal“ (G03, Satz 99) beide Wumpf hörbar. '
                      'Der Mischer hängt die Datei zwei Mal hintereinander und kürzt auf 1,10 s. Mit dem Mischer nachgemessen: '
                      'zweimal ist 1,09 s lang, nichts wird gekürzt. Wer den längeren Wumpf will, setzt im Tonplan dauer_s für G03 auf 1,6.')


@rezept('wisch_zeitung')
def _():
    n = int(0.95 * SR)
    x = stueck(lade('foley-paper-fluttering-12882'), 0.30, 1.30)[:n] * bogen(n, 0.20, 0.36, 0.06)
    return (norm(x), q('foley-paper-fluttering-12882'),
            'Name: Papier flattert. Messung: sehr schnelle, dichte Schläge (etwa 12 je Sekunde), hell (2 bis 12 kHz). '
            'Daraus 0,95 s mit einem Bogen (an und ab), so fliegt die Zeitung durchs Bild.',
            'hoch', None)


@rezept('brandung_fels', ist_schleife=True)
def _():
    runde, kr = 15.0, 2.0
    a = lade('nature-sea-arch-large-breaking-waves-2638')
    b = lade('nature-harbor-wall-large-breaking-waves-2640')
    wellen = kreuz(kreuz(a, b, 1.5), a[int(0.8 * SR):], 1.5)
    gischt = hochpass(verlaengere(lade('nature-rough-ocean-waves-6246'), runde + kr + 0.1, 2.1), 500.0, 2)
    wind = verlaengere(lade('nature-wind-around-cliff-edge-strong-13509', mono=False), runde + kr + 0.1, 3.3)
    n = int((runde + kr) * SR)
    bett = stereo(wellen[:n] + 0.4 * gischt[:n]) + 0.25 * wind[:n]
    return (norm(schleife(bett, runde, kr)),
            q('nature-sea-arch-large-breaking-waves-2638', 'nature-harbor-wall-large-breaking-waves-2640',
              'nature-rough-ocean-waves-6246', 'nature-wind-around-cliff-edge-strong-13509'),
            'Wellen: zwei Aufnahmen großer brechender Wellen an Fels (Felsbogen, Hafenmauer), hintereinander überblendet. '
            'Messung: die Wellen schwellen an und brechen etwa alle 5 s, 80 Prozent der Energie unter 500 Hz (schwer). '
            'Gischt: raue See, nur die Höhen. Wind: Klippenwind, leise. Schleife von 15 s.',
            'hoch', None)


@rezept('koerper_fels_geroell')
def _():
    x = leer(1.15)
    lege(x, auf_spitze(obertoene(lade('foley-body-falling-11951'), 0.3), 1.0), 0.0)
    lege(x, auf_spitze(stueck(lade('foley-body-falling-11952'), 0.985, 1.26), 0.7), 0.0)
    schutt = lade('foley-falling-gravel-and-debris-6277')
    def riesel(von, bis, pegel_rms, decke):
        # das leise Rieseln nach dem ersten Stein anheben, den ersten Stein weich begrenzen
        r = verdichte(stueck(schutt, von, bis), 0.8)
        r = r / np.sqrt((r ** 2).mean()) * pegel_rms
        return np.tanh(r / decke) * decke
    a = riesel(2.28, 3.05, 0.07, 0.30)
    blende_ein(a, 0.004)
    blende_aus(a, 0.30)
    lege(x, a, 0.12)
    b = riesel(3.28, 3.78, 0.035, 0.15)
    blende_ein(b, 0.05)
    blende_aus(b, 0.25)
    lege(x, b, 0.62)
    blende_ein(x, 0.003)                             # die Datei beginnt bei null, kein Knack
    blende_aus(x, 0.12)
    return (norm(x), q('foley-body-falling-11951', 'foley-body-falling-11952', 'foley-falling-gravel-and-debris-6277'),
            'Aufprall: zwei Aufnahmen „Körper fällt“, Messung je ein dumpfer Schlag (unter 150 Hz und 150 bis 500 Hz), '
            'kein heller Knack. Geröll: Name fallender Kies und Schutt, Messung helles Prasseln (über 6 kHz), '
            'es setzt 0,12 s nach dem Aufprall ein und rieselt aus.',
            'mittel', 'Kein Knochen-Ton, keine Stimme in den Quellen. Der erste Stein im Geröll ist deutlich; bitte anhören.')


@rezept('hand_planke_knarrt')
def _():
    knarr = tempo(stueck(lade('foley-creak-in-the-distance-13628'), 0.22, 0.68), 0.70)
    blende_ein(knarr, 0.02)
    blende_aus(knarr, 0.14)
    hand = tiefpass(lade('foley-impact-on-a-loose-plank-12753'), 600.0, 2)
    x = leer(0.74)
    lege(x, auf_spitze(hand, 0.5), 0.0)
    lege(x, auf_spitze(knarr, 1.0), 0.06)
    blende_ein(x, 0.003)                             # die Datei beginnt bei null, kein Knack
    blende_aus(x, 0.03)
    return (norm(x), q('foley-creak-in-the-distance-13628', 'foley-impact-on-a-loose-plank-12753'),
            'Hand: Name Schlag auf eine lose Planke, Messung ein dumpfer Stoß von 0,2 s bei 60 bis 300 Hz, hier noch gedämpft '
            'und halb so laut wie das Knarren. Knarren: Name Knarren in der Ferne, Messung unregelmäßige Stöße über 0,5 s '
            'mit einem Hauptton bei 700 Hz. Um 30 Prozent tiefer und langsamer gestellt: Hauptton jetzt bei 500 Hz, '
            'über 80 Prozent der Energie zwischen 300 und 1000 Hz, nur 10 Prozent über 2 kHz. Das Knarren setzt 0,06 s nach der Hand ein.',
            'mittel', 'Das alte Knarren war ein helles Tür-Scharnier bei 1,8 kHz und ist ersetzt. Das neue ist tief, aber '
                      'recht tonhaltig (ein Ton bei 500 Hz). Ob es nach Holz klingt, bitte anhören.')


@rezept('crew_lacht')
def _():
    x = leer(1.78)
    lege(x, auf_spitze(stueck(lade('reaction-man-laughing-16083'), 0.03, 1.78), 1.0), 0.0)
    lege(x, auf_spitze(stueck(lade('reaction-man-laughing-16082'), 0.18, 1.55), 0.8), 0.12)
    menge = tiefpass(stueck(lade('reaction-crowd-laughter-01'), 0.15, 1.93), 3000.0, 2)
    lege(x, auf_spitze(menge, 0.55), 0.0)
    blende_ein(x, 0.01)
    blende_aus(x, 0.28)
    return (norm(x), q('reaction-man-laughing-16083', 'reaction-man-laughing-16082', 'reaction-crowd-laughter-01'),
            'Zwei Aufnahmen „Mann lacht“ (Messung: Lach-Stöße alle 0,15 bis 0,2 s, die eine tief bei 150 bis 500 Hz) '
            'und darunter das Lachen einer Gruppe (Messung: gleichmäßiger Schwall, warm, kaum Höhen). '
            'Zusammen: mehrere Männer lachen. Alles echte Aufnahmen, nichts gerechnet.',
            'mittel', 'Ob die Gruppe im Hintergrund nur aus Männern besteht und draußen steht, lässt sich nicht messen. Bitte anhören.')


@rezept('segel_blaeht_taue')
def _():
    x = leer(1.08)
    tuch = kappe_anfang(lade('whoosh-fabric-sail-billow-whoosh-pull-in-14832'), -45.0)
    lege(x, auf_spitze(tuch, 1.0), 0.0)
    bauch = stueck(lade('whoosh-fabric-sail-billow-whoosh-pull-in-14833'), 1.33 - len(tuch) / SR, 1.33)
    blende_ein(bauch, 0.1)
    lege(x, auf_spitze(obertoene(bauch, 0.3), 0.8), 0.0)
    ruck = lade('foley-heavy-padded-thump-12966')[:int(0.35 * SR)]
    lege(x, auf_spitze(ruck, 0.45), len(tuch) / SR - 0.04)
    tau = stueck(lade('foley-rope-creak-12452'), 0.70, 1.28)
    blende_ein(tau, 0.04)
    blende_aus(tau, 0.2)
    lege(x, auf_spitze(tau, 0.32), len(tuch) / SR - 0.12)
    x = hochpass(x, 35.0, 3)                         # unter 35 Hz hört man nichts, es frisst nur Pegel
    blende_ein(x, 0.003)
    blende_aus(x, 0.10)
    return (norm(x), q('whoosh-fabric-sail-billow-whoosh-pull-in-14832', 'whoosh-fabric-sail-billow-whoosh-pull-in-14833',
                       'foley-rope-creak-12452', 'foley-heavy-padded-thump-12966'),
            'Segel: zwei Aufnahmen „Segeltuch bläht sich“, Messung ein Anschwellen über 0,6 s (eine hell, eine tief). '
            'Am Ende ein weicher Ruck, wenn das Tuch voll ist. Taue: Name Seil knarrt, Messung dichtes Knarzen, '
            'es setzt kurz vor dem Ruck ein und klingt 0,5 s nach.',
            'mittel', None)


@rezept('schritte_planken_stopp')
def _():
    steg = lade('foley-hollow-footsteps-on-a-wooden-dock-6206')
    eins = stueck(steg, 0.775, 1.11)
    zwei = stueck(steg, 2.075, 2.52)
    for s in (eins, zwei):
        blende_ein(s, 0.004)
        blende_aus(s, 0.08)
    x = leer(0.80)
    lege(x, auf_spitze(eins, 0.85), 0.0)
    lege(x, auf_spitze(zwei, 1.0), 0.36)
    x = obertoene(x, 0.5, 3.0, 150.0, 800.0)
    blende_aus(x, 0.05)
    return (norm(x), q('foley-hollow-footsteps-on-a-wooden-dock-6206'),
            'Name: hohle Schritte auf einem Holzsteg. Messung: einzelne tiefe Schläge (77 Prozent unter 150 Hz), jeder '
            'klingt 0,3 s nach. Zwei Schritte daraus sind im Abstand von 0,36 s gesetzt. Danach kommt nichts mehr: '
            'Die Schritte stoppen.',
            'hoch', None)


@rezept('faesser_rollen')
def _():
    x = leer(1.58)
    rad = stueck(lade('foley-wooden-wheel-steady-rolling-pass-2161'), 0.15, 1.30)
    fass = tiefpass(stueck(lade('foley-metal-drum-steady-rolling-pass-2165'), 0.20, 1.35), 500.0, 2)
    for s in (rad, fass):
        blende_ein(s, 0.08)
        blende_aus(s, 0.16)
    lege(x, auf_spitze(rad, 0.8), 0.0)
    lege(x, auf_spitze(fass, 0.7), 0.0)
    lege(x, auf_spitze(lade('boom-wood-crate-collision-impact-tight-13340'), 1.0), 1.10)
    lege(x, auf_spitze(lade('foley-solid-hit-on-wood-12978')[:int(0.45 * SR)], 0.6), 1.10)
    blende_aus(x, 0.10)
    return (norm(x), q('foley-wooden-wheel-steady-rolling-pass-2161', 'foley-metal-drum-steady-rolling-pass-2165',
                       'boom-wood-crate-collision-impact-tight-13340', 'foley-solid-hit-on-wood-12978'),
            'Rollen: ein Holzrad rollt gleichmäßig (Messung: stetes Rumpeln bei 150 Hz bis 2 kHz) und eine Tonne rollt '
            '(nur die Tiefen unter 500 Hz, das gibt das Hohle). Absetzen bei 1,1 s: Holzkiste stößt an und ein fester '
            'Schlag auf Holz (Messung: je ein Anschlag, tief).',
            'mittel', 'Ein rollendes Holzfass gibt es in der Sammlung nicht. Es ist aus Holzrad und Tonne gebaut. Bitte anhören.')


@rezept('schlag_dumpf_fern')
def _():
    x = leer(0.42)
    lege(x, auf_spitze(lade('foley-heavy-padded-thump-12965'), 1.0), 0.0)
    kiste = tiefpass(lade('boom-cardboard-box-slam-impact-soft-14139'), 550.0, 3)
    lege(x, auf_spitze(kiste, 0.9), 0.0)
    x = obertoene(x, 0.3, 3.0, 150.0, 500.0)
    blende_ein(x, 0.003)                             # die Datei beginnt bei null, kein Knack
    blende_aus(x, 0.14)
    return (norm(x), q('foley-heavy-padded-thump-12965', 'boom-cardboard-box-slam-impact-soft-14139'),
            'Zwei weiche Schläge übereinander. Name: schwerer gepolsterter Stoß (Messung: reiner Tiefton bei 60 bis 100 Hz) '
            'und weicher Schlag auf einen Karton, auf unter 550 Hz gedämpft. Ein einziger Anschlag, nichts Helles, '
            'kein Metall, keine Stimme, kein zweiter Schlag. Fern wird er durch die fehlenden Höhen und den Pegel (-22).',
            'hoch', 'Heikle Stelle F02: Der Ton ist nur ein dumpfer Stoß. Er kann auch die Frucht sein, die auf die Planken fällt.')


@rezept('schritt_schwer_mantel')
def _():
    x = leer(0.66)
    mantel = lade('foley-velvet-cape-brisk-arm-sweep-1470')
    blende_aus(mantel, 0.06)
    lege(x, auf_spitze(mantel, 0.6), 0.0)
    lege(x, auf_spitze(obertoene(lade('foley-heavy-boot-stomp-0631'), 0.25), 1.0), 0.03)
    blende_aus(x, 0.04)
    return (norm(x), q('foley-heavy-boot-stomp-0631', 'foley-velvet-cape-brisk-arm-sweep-1470'),
            'Schritt: Name schwerer Stiefel stampft, Messung ein tiefer Schlag von 0,2 s (58 Prozent unter 150 Hz). '
            'Mantel: Name Umhang schwingt, Messung weiches Rauschen über 0,6 s mit zwei Wellen.',
            'hoch', None)


@rezept('feuer_antrieb', ist_schleife=True)
def _():
    runde, kr = 9.0, 1.5
    gas = verlaengere(lade('nature-gas-flame-ambience-wide-14696', mono=False), runde + kr + 0.1, 3.1)
    feuer = tiefpass(verlaengere(lade('nature-bonfire-flames-roaring-7467'), runde + kr + 0.1, 2.4), 400.0, 2)
    gischt = hochpass(verlaengere(lade('nature-rough-ocean-waves-6246'), runde + kr + 0.1, 1.9), 900.0, 2)
    n = int((runde + kr) * SR)
    def gleich(v):
        return v[:n] / np.sqrt((v[:n] ** 2).mean())
    bett = gleich(gas) + stereo(gleich(feuer)) * lin(-5.0) + stereo(gleich(gischt)) * lin(-11.0)
    return (norm(schleife(bett, runde, kr)),
            q('nature-gas-flame-ambience-wide-14696', 'nature-bonfire-flames-roaring-7467', 'nature-rough-ocean-waves-6246'),
            'Flamme: Name Gasflamme, Messung völlig gleichmäßiges Fauchen ohne Knistern, mit Tiefen und Zischen. '
            'Darunter das tiefe Brausen eines großen Feuers. Gischt: raue See, nur die Höhen über 900 Hz, 11 dB leiser. '
            'Schleife von 9 s.',
            'mittel', None)


@rezept('wueste', ist_schleife=True)
def _():
    runde, kr = 19.0, 2.0
    a = lade('nature-desert-wind-0725')
    b = lade('foley-desert-wind-12408')
    wind = kreuz(kreuz(a, b, 1.5), a[int(1.2 * SR):], 1.5)
    x = schleife(stereo(wind[:int((runde + kr) * SR)]), runde, kr)
    pegel = np.abs(x).max()
    sand = stueck(lade('foley-sand-pour-12613'), 0.10, 1.25)
    blende_ein(sand, 0.3)
    blende_aus(sand, 0.4)
    lege(x, schwenk(auf_spitze(sand, 0.16 * pegel), -0.4), 5.0, rund=True)
    lege(x, schwenk(auf_spitze(tempo(sand, 1.1), 0.13 * pegel), 0.5), 13.2, rund=True)
    gloeckchen = tiefpass(tempo(lade('nature-wind-chimes-in-a-steady-breeze-15560'), 1.6), 4000.0, 2)
    blende_ein(gloeckchen, 0.01)
    blende_aus(gloeckchen, 0.4)
    lege(x, schwenk(auf_spitze(gloeckchen, 0.14 * pegel), 0.6), 8.4, rund=True)
    lege(x, schwenk(auf_spitze(gloeckchen[:int(1.1 * SR)] * bogen(int(1.1 * SR), 0.01, 0.5), 0.10 * pegel), 0.4), 16.3, rund=True)
    fahne = kappe_anfang(lade('whoosh-fabric-sail-billow-whoosh-pull-in-14832'), -45.0)
    blende_aus(fahne, 0.05)
    lege(x, schwenk(auf_spitze(fahne, 0.18 * pegel), -0.6), 2.6, rund=True)
    lege(x, schwenk(auf_spitze(tempo(fahne, 1.15), 0.15 * pegel), -0.5), 11.4, rund=True)
    return (norm(x), q('nature-desert-wind-0725', 'foley-desert-wind-12408', 'foley-sand-pour-12613',
                       'nature-wind-chimes-in-a-steady-breeze-15560', 'whoosh-fabric-sail-billow-whoosh-pull-in-14832'),
            'Wind: zwei Aufnahmen Wüstenwind hintereinander (Messung: langsames An- und Abschwellen, keine Einzeltöne). '
            'Sand: Name Sand rieselt, hell, 16 dB unter der Spitze des Winds. Glöckchen: ein Windspiel, höher gestellt und '
            'gedämpft, 17 dB unter der Spitze, also fern. Fahne: Tuch bläht sich, zwei Mal, leise. Schleife von 19 s.',
            'mittel', 'Die Glöckchen sind ein Windspiel, keine Karawanen-Glocken. Sie liegen sehr leise im Wind. Bitte anhören.')


@rezept('zettel_papier')
def _():
    x = stueck(lade('foley-paper-rustle-7120'), 0.21, 0.80)
    blende_ein(x, 0.005)
    blende_aus(x, 0.06)
    return (norm(x), q('foley-paper-rustle-7120'),
            'Name: Papier raschelt. Messung: erst drei leise Knister-Stöße, dann bei 0,45 s ein etwas stärkerer '
            '(das Papier wird abgelegt), dann Ruhe. Mitten (0,5 bis 2 kHz), trocken und nah. Länge 0,59 s.',
            'mittel', None)


@rezept('feuerkugel_brausen')
def _():
    n = int(2.30 * SR)
    t = np.arange(n) / SR
    huelle = np.clip(t / 1.75, 0, 1) ** 2.2
    huelle = np.maximum(huelle, 0.06) * bogen(n, 0.01, 0.40)
    brausen = stueck(lade('nature-bonfire-flames-roaring-7467'), 1.0, 3.30)[:n]
    x = auf_spitze(obertoene(brausen, 0.35) * huelle, 1.0)
    zischen = hochpass(stueck(lade('nature-gas-flame-ambience-wide-14696'), 2.0, 4.30), 400.0, 2)[:n]
    lege(x, auf_spitze(zischen * huelle ** 1.5, 0.30), 0.0)
    stoss = lade('nature-fire-whoosh-12604')
    lege(x, auf_spitze(stoss, 0.6), 1.75 - 0.82)
    blende_aus(x, 0.30)
    return (norm(x), q('nature-bonfire-flames-roaring-7467', 'nature-gas-flame-ambience-wide-14696', 'nature-fire-whoosh-12604'),
            'Brausen: Name großes Feuer braust, Messung 82 Prozent unter 150 Hz (tief), gleichmäßig. Darüber liegt eine '
            'Hüllkurve, die 1,75 s lang anschwillt. Dazu leise das Fauchen einer Gasflamme und ein Feuer-Stoß, dessen '
            'Spitze auf dem Höhepunkt liegt. Messung des Ergebnisses: kein steiler Anschlag, also kein Knall.',
            'mittel', None)


@rezept('kerker', ist_schleife=True)
def _():
    runde, kr = 17.0, 1.5
    tropfen = lade('nature-cave-water-drips-0738')
    bett = kreuz(kreuz(tropfen, tropfen[int(2.7 * SR):], 1.5), tropfen[int(1.1 * SR):int(8.4 * SR)], 1.5)
    bett = tiefpass(bett, 2500.0, 2)
    # Das Grollen liegt im Original bei 29 Hz. Das hört man kaum. Darum: um die Hälfte höher (44 Hz),
    # kräftige Obertöne bei 80 bis 320 Hz dazu, und alles unter 35 Hz weg.
    grollen = verlaengere(tempo(lade('foley-dungeon-corridor-13776'), 1.5), runde + kr + 0.1, 1.3)
    grollen = hochpass(obertoene(grollen, 0.8, 3.0, 80.0, 320.0), 35.0, 3)
    n = int((runde + kr) * SR)
    def gleich(v):
        return v[:n] / np.sqrt((v[:n] ** 2).mean())
    x = schleife(stereo(gleich(bett) + gleich(grollen) * lin(-4.0)), runde, kr)
    pegel = np.abs(x).max()
    einzel = lade('nature-cave-drip-13668', mono=False)
    for zeit, hoehe, staerke, seite in ((1.3, 1.0, 0.55, -0.5), (4.9, 0.92, 0.40, 0.6), (7.6, 1.06, 0.50, 0.2),
                                        (11.2, 0.97, 0.35, -0.7), (13.9, 1.10, 0.45, 0.5)):
        tr = tempo(einzel, hoehe).mean(axis=1)
        lege(x, schwenk(auf_spitze(tr, staerke * pegel), seite), zeit, rund=True)
    return (norm(x), q('nature-cave-water-drips-0738', 'foley-dungeon-corridor-13776', 'nature-cave-drip-13668'),
            'Bett: Name Wassertropfen in einer Höhle, Messung gleichmäßig, Mitten, mit Hall. Grollen: Name Kerkergang, '
            'Messung im Original nur Tiefstes bei 29 Hz mit langsamen Stößen (fernes Rumoren). Es ist um die Hälfte höher '
            'gestellt (44 Hz) und hat Obertöne bei 80 bis 320 Hz bekommen, damit man es auch auf dem Handy ahnt. Dazu fünf einzelne Tropfen mit '
            'Hall (Name: Höhlentropfen, Messung ein Anschlag, 1,4 s Ausklang) an verschiedenen Stellen. Schleife von 17 s.',
            'hoch', None)


@rezept('ketten_klirren_leise')
def _():
    x = lade('foley-chains-rattle-11941')[:int(0.52 * SR)].copy()
    blende_ein(x, 0.002)
    blende_aus(x, 0.09)
    return (norm(x), q('foley-chains-rattle-11941'),
            'Name: Ketten klirren. Messung: ein kurzer Schauer aus vier Anschlägen in 0,35 s, hell (2 bis 6 kHz), '
            'danach Ausklang. Auf 0,52 s geschnitten. Ein kurzes Klirren, kein langes Rasseln.',
            'hoch', None)


@rezept('piraten_jubel_marine_raunt')
def _():
    x = leer(2.32)
    lege(x, auf_spitze(stueck(lade('reaction-happy-crowd-roar-festival-crowd-3700'), 0.25, 2.60), 1.0), 0.0)
    lege(x, auf_spitze(stueck(lade('reaction-stadium-cheer-wave-0268'), 0.15, 1.97), 0.7), 0.12)
    raunen = tiefpass(stueck(lade('reaction-crowd-murmur-7291'), 1.0, 3.40), 2000.0, 2)
    lege(x, auf_spitze(raunen, 0.32), 0.0)
    blende_ein(x, 0.05)
    blende_aus(x, 0.38)
    return (norm(x), q('reaction-happy-crowd-roar-festival-crowd-3700', 'reaction-stadium-cheer-wave-0268',
                       'reaction-crowd-murmur-7291'),
            'Jubel: zwei Aufnahmen großer Mengen im Freien (Fest, Stadion). Messung: ein breiter Schwall, der in 0,5 s '
            'anschwillt und 1,5 s steht, viel Energie bei 150 bis 500 Hz (tiefe Stimmen). Raunen: Name Menge murmelt, '
            'Messung gleichmäßig, 10 dB leiser und gedämpft. Alles echte Aufnahmen.',
            'mittel', 'In einer Fest-Menge sind auch Frauen. Es klingt nach fröhlichem Jubel, nicht nach Kampfgebrüll. Bitte anhören.')


@rezept('koerper_ruestung_fallen')
def _():
    x = leer(1.32)
    dumpf = obertoene(lade('foley-body-falling-11951'), 0.3)
    blech_tief = lade('boom-loose-armor-clang-impact-hall-14790')[:int(0.9 * SR)].copy()
    blende_aus(blech_tief, 0.3)
    blech_hell = tiefpass(lade('boom-loose-armor-clang-impact-hall-14791'), 3500.0, 2)[:int(0.5 * SR)]
    blende_aus(blech_hell, 0.2)
    lege(x, auf_spitze(dumpf, 1.0), 0.0)
    lege(x, auf_spitze(blech_tief, 0.6), 0.01)
    lege(x, auf_spitze(stueck(lade('foley-body-falling-11952'), 0.985, 1.26), 0.7), 0.38)
    lege(x, auf_spitze(blech_hell, 0.22), 0.39)
    lege(x, auf_spitze(tempo(dumpf, 1.12), 0.6), 0.74)
    lege(x, auf_spitze(tempo(blech_tief, 1.15), 0.35), 0.75)
    blende_ein(x, 0.003)                             # die Datei beginnt bei null, kein Knack
    blende_aus(x, 0.15)
    return (norm(x), q('foley-body-falling-11951', 'foley-body-falling-11952', 'boom-loose-armor-clang-impact-hall-14790',
                       'boom-loose-armor-clang-impact-hall-14791'),
            'Drei Stürze bei 0, 0,38 und 0,74 s. Jeder besteht aus „Körper fällt“ (Messung: dumpfer Schlag) und '
            '„lose Rüstung scheppert“ (Messung: ein Anschlag, die tiefe Fassung bei 150 bis 500 Hz, die helle gedämpft '
            'und leise). Keine Stimme in den Quellen.',
            'mittel', 'Das Scheppern ist bewusst leise und gedämpft, damit es dumpf bleibt.')


@rezept('piraten_rufe_schiffe')
def _():
    ruf = lade('reaction-team-victory-shout-in-unison-13280')
    kurz = lade('reaction-team-victory-shout-in-unison-1053')
    x = leer(1.85)
    a = tempo(stueck(ruf, 0.05, 0.60), 0.90)          # erster Ruf, 10 Prozent tiefer
    blende_aus(a, 0.24)
    lege(x, auf_spitze(a, 1.0), 0.0)
    b = tempo(kurz, 0.85)                             # zweiter Ruf, eine andere Gruppe, kurz
    blende_ein(b, 0.01)
    blende_aus(b, 0.22)
    lege(x, auf_spitze(b, 0.65), 0.62)
    c = tempo(stueck(ruf, 0.42, 1.08), 0.84)          # dritter Ruf, 16 Prozent tiefer
    blende_ein(c, 0.05)
    blende_aus(c, 0.32)
    lege(x, auf_spitze(c, 0.85), 1.06)
    x = tiefpass(x, 3000.0, 2)                        # Entfernung: Höhen gedämpft
    rumpf = stueck(lade('nature-water-against-boat-hull-0716'), 3.0, 4.85)
    lege(x, auf_spitze(rumpf, 0.30), 0.0)
    blende_ein(x, 0.03)
    blende_aus(x, 0.30)
    return (norm(x), q('reaction-team-victory-shout-in-unison-13280', 'reaction-team-victory-shout-in-unison-1053',
                       'nature-water-against-boat-hull-0716'),
            'Rufe: zwei Aufnahmen „Mannschaft ruft gemeinsam“ (Siegesruf). Messung der langen: ein gehaltener Ruf ohne '
            'Silbenwechsel, Grundton 215 bis 220 Hz (Männer), Energie bei 0,5 bis 2 kHz. Messung der kurzen: ein Ruf von 0,5 s, '
            'Grundton um 375 Hz. Daraus sind drei Rufe hintereinander gesetzt (bei 0, 0,6 und 1,1 s), jeder 10 bis 16 Prozent '
            'tiefer gestellt (Grundton 185 bis 200 Hz und 320 Hz) und in den Höhen gedämpft (Entfernung). '
            'Darunter Wasser am Bootsrumpf, 10 dB leiser. Echte Aufnahmen, nichts gerechnet.',
            'mittel', 'Die alte Fassung („aufgebrachte Menge“, ein Dauerschrei bei 670 Hz) ist ersetzt. Die neuen Rufe sind Jubelrufe. '
                      'Das passt zur Stelle: Ace ist gerade frei. Ob man ein Wort wie „Yeah“ versteht, lässt sich nicht messen. Bitte anhören.')


@rezept('rufe_ufer_fern')
def _():
    x = stueck(lade('reaction-triumphant-yell-duet-15261'), 0.10, 1.66)
    x = tiefpass(hochpass(x, 250.0, 2), 2200.0, 2)    # Entfernung: Höhen und Tiefen gedämpft
    blende_ein(x, 0.05)
    blende_aus(x, 0.25)
    return (norm(x), q('reaction-triumphant-yell-duet-15261'),
            'Name: Jubelruf zu zweit. Messung: zwei gehaltene Rufe ohne Silbenwechsel hintereinander. Der erste liegt '
            '0,5 s lang gleichmäßig bei 600 Hz, der zweite beginnt bei 830 Hz und gleitet in 0,5 s auf 700 Hz ab. '
            'Fast alle Energie liegt bei 500 bis 1000 Hz. Das sind helle Stimmen, wie von einem Kind oder einer Frau. '
            'Keine Pausen wie bei Silben, also kein Satz. In Höhen und Tiefen gedämpft (Entfernung). 1,56 s. Echte Aufnahme.',
            'niedrig', 'Der Ton fehlte bisher. Es ist ein Jubelruf („Juhu“), kein Rufen mit Namen. Das passt zur Stelle: '
                       'Ruffy jubelt Ace vom Ufer hinterher. Ob man ein Kind und eine Frau hört, lässt sich nicht messen. '
                       'Unbedingt anhören. Passt er nicht: Datei und Rezept löschen, dann fehlt der Ton wieder.')


@rezept('schlag_dumpf_wasser')
def _():
    zuf = zufall('schlag_dumpf_wasser')
    n = int(0.55 * SR)
    t = np.arange(n) / SR
    frequenz = 55.0 + 40.0 * np.exp(-t / 0.05)                # fällt von 95 auf 55 Hz
    phase = 2 * np.pi * np.cumsum(frequenz) / SR
    x = np.sin(phase) * np.exp(-t / 0.08)
    x += 0.55 * np.sin(2 * phase) * np.exp(-t / 0.07)
    x += 0.40 * np.sin(3 * phase + 0.4) * np.exp(-t / 0.055)
    # zwei kurze Körper-Töne bei 180 und 262 Hz: die hört man auch auf kleinen Lautsprechern
    x += 1.20 * np.sin(2 * np.pi * 180.0 * t + 0.3) * np.exp(-t / 0.05)
    x += 0.80 * np.sin(2 * np.pi * 262.0 * t + 1.0) * np.exp(-t / 0.04)
    rauschen = tiefpass(hochpass(zuf.standard_normal(n), 120.0, 2), 400.0, 3)
    x += 1.50 * rauschen / np.abs(rauschen).max() * np.exp(-t / 0.045)
    x = tiefpass(x, 450.0, 3)                                 # wie durch Wasser: keine Höhen
    an = int(0.012 * SR)
    x[:an] *= 0.5 - 0.5 * np.cos(np.pi * np.arange(an) / an)  # weicher Anschlag, kein Knack
    blende_aus(x, 0.12)
    return (norm(x), 'erzeugt:' + SKRIPT,
            'Gerechnet: ein Sinus, der von 95 auf 55 Hz fällt, dazu zwei kurze Körper-Töne bei 180 und 262 Hz und ein '
            'kurzer tiefer Rauschstoß. Alles über 450 Hz ist weggefiltert (wie durch Wasser). Der Anschlag ist 12 ms weich. '
            'Messung über die ganze Datei: ein einziger Stoß, 39 Prozent der Energie unter 150 Hz, 60 Prozent bei 150 bis 300 Hz '
            '(die zwei Körper-Töne), nichts über 500 Hz, also kein Zischen, kein Reißen, kein Knack. Hörbar etwa 0,45 s.',
            'mittel', 'Heikle Stelle I03. Der Ton ist selbst gerechnet und konnte nicht angehört werden. Er ist sehr tonhaltig. '
                      'Bitte anhören. Klingt er nach einer gedämpften Trommel: im Rezept die Faktoren 1.20 und 0.80 (die zwei festen Töne) '
                      'kleiner und 1.50 (Rauschstoß) größer machen.')


@rezept('atemzuege_ruhig')
def _():
    roh = tiefpass(lade('reaction-steady-exhale-one-repetition-3464'), 5000.0, 2)
    # Das Ausatmen ist nur 0,5 s lang. Die gleichmäßige Mitte (0,07 bis 0,22 s) ist einmal mehr eingesetzt,
    # mit weichen Übergängen. Das geht, weil der Atem reines Rauschen ohne Stimmton ist. Jetzt 0,67 s.
    lang = kreuz(kreuz(stueck(roh, 0.0, 0.22), stueck(roh, 0.07, 0.22), 0.08), stueck(roh, 0.07), 0.08)
    blende_ein(lang, 0.14)
    lang = lang[int(0.010 * SR):]                    # die ersten 10 ms sind fast still: weg, damit der Ton sofort beginnt
    blende_ein(lang, 0.003)
    blende_aus(lang, 0.20)
    zweiter = tempo(lang, 0.94)
    x = leer(1.15 + len(zweiter) / SR)
    lege(x, auf_spitze(lang, 1.0), 0.0)
    lege(x, auf_spitze(zweiter, lin(-4.0)), 1.15)
    return (norm(x), q('reaction-steady-exhale-one-repetition-3464'),
            'Name: ruhiges Ausatmen, eine Person. Messung: weiches Rauschen, kein Anschlag, kein Stimmton, also kein Husten '
            'und kein Röcheln. Jeder Atemzug ist auf 0,67 s verlängert und schwillt in 0,14 s weich an (vorher 0,06 s). '
            'Zwei Atemzüge im Abstand von 1,15 s (vorher 0,8 s), der zweite etwas tiefer und 4 dB leiser. '
            'Zusammen 1,85 s. Echte Aufnahme.',
            'mittel', 'Heikle Stelle I04. Zwei ruhige Atemzüge, keiner ist betont. Langsamer geht es nicht: Der Mischer erlaubt '
                      'höchstens 1,98 s. Ob es nach einem jungen Mann klingt, lässt sich nicht messen. Bitte anhören.')


@rezept('grab_wiese', ist_schleife=True)
def _():
    runde, kr = 9.0, 1.5
    lang = runde + kr + 0.1
    gras = verlaengere(lade('nature-gentle-wind-in-grass-0722'), lang, 2.6)
    krone = verlaengere(lade('nature-wind-through-oak-leaves-breeze-14885', mono=False), lang, 3.4)
    voegel = verlaengere(lade('nature-open-meadow-birds-15593', mono=False), lang, 2.2)
    meer = tiefpass(verlaengere(lade('nature-distant-surf-behind-dunes-0719'), lang, 1.8), 500.0, 3)
    n = int((runde + kr) * SR)
    def gleich(v):
        return v[:n] / np.sqrt((v[:n] ** 2).mean())
    bett = (stereo(gleich(gras)) + gleich(krone) * lin(-5.0) + gleich(voegel) * lin(-7.0)
            + stereo(gleich(meer)) * lin(-13.0))
    return (norm(schleife(bett, runde, kr)),
            q('nature-gentle-wind-in-grass-0722', 'nature-wind-through-oak-leaves-breeze-14885',
              'nature-open-meadow-birds-15593', 'nature-distant-surf-behind-dunes-0719'),
            'Vier Schichten. Sanfter Wind im Gras (gleichmäßig, tief). Wind in Eichenblättern für die Baumkrone. '
            'Vögel auf einer offenen Wiese (Messung: einzelne Rufe bei 2 bis 6 kHz, etwa drei je Sekunde). '
            'Ferne Brandung, gedämpft und 13 dB unter dem Wind. Schleife von 9 s.',
            'hoch', None)


# Diese Töne gibt es nicht. Stimmen werden nicht gerechnet.
FEHLEND = {
    'schrei_wut_junge': 'In der Sammlung gibt es keinen Wutschrei eines Jungen. Gesucht mit 36 Begriffen, auch nur in der Familie reaction '
                        '(scream, shout, yell, rage, angry, battle cry, boy, kid, roar, outburst und andere). Gefunden und gemessen: '
                        'Schrei einer Frau, Horror-Schreie, Zisch-Schreie, schreiende Menge, Jubelrufe, Stöhnen beim Heben. '
                        'Am nächsten kommen zwei Aufnahmen, beide passen aber nur ungefähr: '
                        'reaction-angry-huffing-14812 (Name: wütendes Schnauben. Messung: ein stimmhafter Laut von 1,1 s, '
                        'helle Stimme bei 470 bis 570 Hz, aber dumpf wie mit geschlossenem Mund, kein offener Schrei) und '
                        'reaction-breaking-voice-scream-15472 (Name: Schrei mit brechender Stimme. Messung: heller, rauer Schrei, '
                        'aber nur 0,5 s lang, und ob er nach Wut oder nach Angst klingt, lässt sich nicht messen). '
                        'Beide liegen zum Anhören in ton/sfx/original/. Stimmen werden nicht künstlich gebaut. '
                        'Ali entscheidet: Eintrag streichen (der Erzähler sagt „schreist“, Bild und Druckwelle tragen die Stelle), '
                        'einen der zwei nach dem Anhören nehmen, oder den Schrei später aus der Rollenstimme holen.',
}


# ================================================================ Lauf
def baue(name):
    del _BENUTZT[:]
    ton, quelle, warum, sicherheit, hinweis = REZEPTE[name]()
    ist_schleife = name in SCHLEIFEN
    pfad = os.path.join(SFX, name + '.wav')
    schreibe_wav24(pfad, ton)
    zurueck, _ = lies_wav(pfad)                      # messen, was wirklich in der Datei steht
    werte = miss(zurueck, ist_schleife)
    eintrag = {
        'sound_id': name,
        'datei': 'ton/sfx/%s.wav' % name,
        'quelle': quelle,
        'dauer_s': werte['dauer_s'],
        'schleife': ist_schleife,
        'spitze_dbfs': werte['spitze_dbfs'],
        'rms_dbfs': werte['rms_dbfs'],
        'warum_passt_es': warum,
        'sicherheit': sicherheit,
        'kanaele': werte['kanaele'],
        'anfang_ms': werte['anfang_ms'],
        'originale': ['ton/sfx/original/%s.wav' % i for i in _BENUTZT],
    }
    if 'stereo_seite_zu_mitte_db' in werte:
        eintrag['stereo_seite_zu_mitte_db'] = werte['stereo_seite_zu_mitte_db']
        eintrag['stereo'] = 'fast mono' if werte['stereo_seite_zu_mitte_db'] < -20.0 else 'breit'
    if ist_schleife:
        eintrag['naht'] = werte['naht']
    if hinweis:
        eintrag['hinweis'] = hinweis
    return eintrag


def main():
    gewuenscht = sys.argv[1:] or list(REZEPTE)
    unbekannt = [g for g in gewuenscht if g not in REZEPTE]
    if unbekannt:
        sys.exit('Diese Töne kennt das Skript nicht: ' + ', '.join(unbekannt))
    alt = {}
    if os.path.exists(KATALOG):
        with open(KATALOG, encoding='utf-8') as f:
            alt = {e['sound_id']: e for e in json.load(f).get('toene', [])}
    for name in gewuenscht:
        e = baue(name)
        alt[name] = e
        naht = ''
        if e['schleife']:
            naht = '  Naht %s' % ('ohne Sprung' if e['naht']['ohne_sprung'] else 'MIT SPRUNG')
        print('%-28s %6.2f s  Spitze %6.2f  RMS %6.2f  Anfang %5.1f ms  %d Kan.%s'
              % (name, e['dauer_s'], e['spitze_dbfs'], e['rms_dbfs'], e['anfang_ms'], e['kanaele'], naht))
    reihenfolge = list(REZEPTE)
    toene = [alt[n] for n in reihenfolge if n in alt]
    katalog = {
        'film': 'aceleben01',
        'gruppe': 2,
        'gebaut_mit': SKRIPT,
        'hinweise': [
            'Alle Dateien: 48 kHz, 24 Bit, Spitze bei -3 dBFS. Einzeltöne sind mono, Raumtöne (Schleifen) stereo.',
            'quelle „vidiq:a+b“ heißt: aus mehreren Originalen der kostenlosen vidIQ-Sammlung geschichtet. Die Originale liegen unverändert in ton/sfx/original/.',
            'Niemand hat die Töne angehört. Geprüft wurde nur mit Messungen (Dauer, Pegelverlauf, Frequenzen). sicherheit „mittel“ und „niedrig“ bitte anhören.',
            'Die Schleifen sind 1 s länger als gefordert, weil der Mischer (werkzeug/mische_ton.py) selbst 1 s überblendet.',
            'naht.ohne_sprung = true heißt: Der Schritt vom letzten zum ersten Abtastwert ist nicht größer als die üblichen Schritte im Rest der Datei (99 von 100 Schritten).',
            'stereo_seite_zu_mitte_db: wie viel leiser der Unterschied zwischen links und rechts ist als das Gemeinsame. Unter -20 dB sind beide Kanäle fast gleich (stereo = „fast mono“). Das ist kein Fehler.',
            'Stand nach der Nachbesserung: neu gebaut sind hand_planke_knarrt, tuch_baby_laut, atemzuege_ruhig, piraten_rufe_schiffe, feuer_zuendet (kürzer, für „zweimal“) und rufe_ufer_fern (neu). Kleine Korrekturen: kinderschritte_laub, kerker, segel_blaeht_taue (Tiefbass weg), koerper_fels_geroell, schlag_dumpf_fern, koerper_ruestung_fallen (Beginn bei null).',
        ],
        'toene': toene,
        'fehlend': [{'sound_id': k, 'fehlt': True, 'grund': v} for k, v in FEHLEND.items()],
    }
    with open(KATALOG, 'w', encoding='utf-8') as f:
        json.dump(katalog, f, ensure_ascii=False, indent=1)
        f.write('\n')
    print('Katalog: %s (%d Töne, %d fehlend)' % (os.path.relpath(KATALOG, FILM), len(toene), len(FEHLEND)))


if __name__ == '__main__':
    main()
