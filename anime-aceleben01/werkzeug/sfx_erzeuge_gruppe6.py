#!/usr/bin/env python3
"""Baut die Geraeusche der Sammel-Gruppe 6 fuer aceleben01 (38 Toene).

Aufruf (aus anime-aceleben01/, beliebig oft):
    python3 werkzeug/sfx_erzeuge_gruppe6.py            alle Toene
    python3 werkzeug/sfx_erzeuge_gruppe6.py krug_schwappt lichtung     nur diese

Liest   ton/sfx/original/<soundEffectId>.wav   die unveraenderten Treffer aus der kostenlosen vidIQ-Sammlung
        ton/sfx/bedarf.json                    Mindestdauer und Schleife je Ton
Schreibt ton/sfx/<sound_id>.wav                48 kHz, 24 Bit, Spitze -3 dBFS, Stille am Anfang weg
         ton/sfx/katalog_gruppe6.json          je Ton: Quelle, Dauer, Pegel, Messung, Begruendung

Es wird nichts aus dem Netz geladen und nichts erzeugt, was Guthaben kostet.
Zwei Laeufe geben dieselben Dateien (fester Seed je Ton, kein Datum).
Braucht numpy und ffmpeg. Kein scipy.

Regeln:
- Stimmen von Menschen werden nie kuenstlich gebaut. Sie kommen immer aus der Sammlung
  (geschnitten, geschichtet, gefiltert, langsamer abgespielt).
- Selbst erzeugt wird nur, was die Sammlung nicht hat: der Wind mit Boeen auf dem Meer (meer_abend_wind),
  das weiche Luftrauschen (wisch_wolke) und der Filz-Tupfer (hut_boden_tupfer).
- Der Mischer (mische_ton.py) kuerzt ein Ereignis auf dauer_s * 1,25 + 0,10 s. Darum ist jedes Ereignis
  hoechstens so lang. Schleifen sind mindestens 1 s laenger als gefordert, weil der Mischer die Naht
  noch einmal 1 s ueberblendet.
"""
import json
import os
import subprocess
import sys
import wave
import zlib

import numpy as np

SR = 48000
HIER = os.path.dirname(os.path.abspath(__file__))
PROJEKT = os.path.dirname(HIER)
SFX = os.path.join(PROJEKT, 'ton', 'sfx')
ORIG = os.path.join(SFX, 'original')
KATALOG = os.path.join(SFX, 'katalog_gruppe6.json')
BEDARF = os.path.join(SFX, 'bedarf.json')
SKRIPT = 'werkzeug/sfx_erzeuge_gruppe6.py'
SPITZE_DB = -3.0


# ================================================================ Grundwerkzeug
def lin(db):
    return 10.0 ** (db / 20.0)


def db(v):
    return 20.0 * np.log10(max(float(v), 1e-12))


def zufall(name):
    """Fester Zufall je Ton: gleicher Name -> gleiche Zahlen."""
    return np.random.default_rng(zlib.crc32(name.encode('utf-8')) + 20261225)


_LADE = {}


def lade(sid):
    """Original aus der Sammlung als Feld (n, 2), 48 kHz. Mono wird auf beide Kanaele gelegt."""
    if sid not in _LADE:
        pfad = os.path.join(ORIG, sid + '.wav')
        if not os.path.exists(pfad):
            raise SystemExit('Es fehlt das Original %s' % pfad)
        roh = subprocess.run(['ffmpeg', '-v', 'error', '-i', pfad, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
                             capture_output=True, check=True).stdout
        x = np.frombuffer(roh, dtype=np.float32).astype(np.float64).reshape(-1, 2)
        # ffmpeg legt Mono mit -3 dB auf beide Kanaele: das ist hier gleich, am Ende wird auf die Spitze gebracht
        _LADE[sid] = x
    return _LADE[sid].copy()


def mono(x):
    m = x.mean(axis=1)
    return np.stack([m, m], axis=1)


def stueck(x, a, b=None):
    """Ausschnitt in Sekunden."""
    i = int(round(a * SR))
    j = x.shape[0] if b is None else int(round(b * SR))
    return x[max(0, i):min(x.shape[0], j)].copy()


def rampe(n, art='ein'):
    """Weiche Rampe (halber Kosinus) 0 -> 1."""
    n = int(n)
    if n <= 0:
        return np.zeros(0)
    r = 0.5 - 0.5 * np.cos(np.pi * (np.arange(n) + 0.5) / n)
    return r if art == 'ein' else r[::-1]


def blende(x, ein_s=0.0, aus_s=0.0):
    x = x.copy()
    n = x.shape[0]
    a = min(n, int(ein_s * SR))
    b = min(n, int(aus_s * SR))
    if a > 0:
        x[:a] *= rampe(a)[:, None]
    if b > 0:
        x[n - b:] *= rampe(b, 'aus')[:, None]
    return x


def tempo(x, faktor):
    """Schneller oder langsamer abspielen (Tonhoehe und Laenge aendern sich zusammen). faktor > 1 = hoeher, kuerzer."""
    n = x.shape[0]
    m = max(2, int(round(n / faktor)))
    alt = np.arange(n)
    neu = np.linspace(0, n - 1, m)
    return np.stack([np.interp(neu, alt, x[:, k]) for k in range(x.shape[1])], axis=1)


def filt(x, hp=None, lp=None, n=2, ring=False):
    """Filter im Frequenzbereich (ohne Phasenfehler). hp/lp in Hz, n = Steilheit. ring=True: fuer Schleifen."""
    rand = 0 if ring else int(0.25 * SR)
    y = np.pad(x, ((rand, rand), (0, 0))) if rand else x
    f = np.fft.rfftfreq(y.shape[0], 1.0 / SR)
    h = np.ones_like(f)
    if lp:
        h *= 1.0 / np.sqrt(1.0 + (f / lp) ** (2 * n))
    if hp:
        h *= 1.0 / np.sqrt(1.0 + (hp / np.maximum(f, 1e-6)) ** (2 * n))
    z = np.fft.irfft(np.fft.rfft(y, axis=0) * h[:, None], n=y.shape[0], axis=0)
    return z[rand:z.shape[0] - rand] if rand else z


def pegel(x):
    return float(np.sqrt(np.mean(x ** 2)))


def spitze(x):
    return float(np.abs(x).max())


def auf_spitze(x, wert=1.0):
    return x * (wert / max(spitze(x), 1e-12))


def auf_pegel(x, wert):
    return x * (wert / max(pegel(x), 1e-12))


def schwenk(x, lage):
    """lage 0 = links, 0.5 = Mitte, 1 = rechts (gleiche Leistung)."""
    m = x.mean(axis=1)
    w = lage * np.pi / 2
    return np.stack([m * np.cos(w), m * np.sin(w)], axis=1) * np.sqrt(2.0)


def schichte(teile, laenge_s=None):
    """teile: Liste (Feld, Start in s, Pegel in dB). -> Summe."""
    ende = max(int(round(s * SR)) + x.shape[0] for x, s, _ in teile)
    if laenge_s:
        ende = int(round(laenge_s * SR))
    y = np.zeros((ende, 2))
    for x, s, g in teile:
        a = int(round(s * SR))
        b = min(ende, a + x.shape[0])
        if b > a:
            y[a:b] += x[:b - a] * lin(g)
    return y


def ring_dazu(y, x, start_s, g_db=0.0):
    """Legt x in die Schleife y. Was ueber das Ende hinausragt, laeuft am Anfang weiter."""
    n = y.shape[0]
    idx = (int(round(start_s * SR)) + np.arange(x.shape[0])) % n
    np.add.at(y, idx, x * lin(g_db))


def kette(teile, kreuz_s):
    """Haengt Stuecke aneinander, mit Ueberblendung (gleiche Leistung)."""
    k = int(kreuz_s * SR)
    y = teile[0].copy()
    ein = np.sqrt(rampe(k))[:, None]
    for t in teile[1:]:
        neu = np.zeros((y.shape[0] + t.shape[0] - k, 2))
        neu[:y.shape[0]] = y
        neu[y.shape[0] - k:y.shape[0]] *= ein[::-1]
        t = t.copy()
        t[:k] *= ein
        neu[y.shape[0] - k:] += t
        y = neu
    return y


def schleife(x, laenge_s, kreuz_s):
    """Macht aus x eine Schleife von genau laenge_s: das Ende wird in den Anfang geblendet."""
    n = int(round(laenge_s * SR))
    k = int(kreuz_s * SR)
    if x.shape[0] < n + k:
        raise ValueError('Stueck zu kurz fuer die Schleife: %.2f s < %.2f s' % (x.shape[0] / SR, (n + k) / SR))
    ein = np.sqrt(rampe(k))[:, None]
    y = x[:n].copy()
    y[:k] = x[:k] * ein + x[n:n + k] * ein[::-1]
    return y


def weit(x, versatz_s, anteil=0.78):
    """Breites Stereo aus einer Mono-Schleife: der zweite Kanal ist dieselbe Schleife, um Sekunden versetzt."""
    m = x.mean(axis=1)
    v = np.roll(m, int(versatz_s * SR))
    return np.stack([anteil * m + (1 - anteil) * v, (1 - anteil) * m + anteil * v], axis=1)


def seiten_gleich(x):
    """Macht links und rechts gleich laut (jeder Kanal auf den mittleren Pegel). Das Stereobild bleibt."""
    l, r = pegel(x[:, :1]), pegel(x[:, 1:])
    if l < 1e-12 or r < 1e-12:
        return x
    ziel = np.sqrt(l * r)
    return np.stack([x[:, 0] * (ziel / l), x[:, 1] * (ziel / r)], axis=1)


def breit_mono_sicher(x, versatz_s=0.011, anteil=0.5):
    """Breite fuer eine Mono-Aufnahme, die beim Zusammenlegen (Mono) nichts ausloescht:
    links = Mitte + Seite, rechts = Mitte - Seite. Die Summe ist wieder genau die Mitte (kein Kammfilter).
    Die Seite ist dieselbe Aufnahme, um Millisekunden versetzt (im Kreis)."""
    m = x.mean(axis=1)
    s = anteil * np.roll(m, int(versatz_s * SR))
    return np.stack([m + s, m - s], axis=1)


def kerbe(x, frequenzen, breite_hz=60.0):
    """Schmale Kerben bei festen Toenen (Pfeifen, Brummen). frequenzen: Liste (Hz, Tiefe in dB). Der Rest bleibt."""
    rand = int(0.1 * SR)
    y = np.pad(x, ((rand, rand), (0, 0)))
    f = np.fft.rfftfreq(y.shape[0], 1.0 / SR)
    h = np.ones_like(f)
    for f0, tiefe_db in frequenzen:
        h *= 1.0 - (1.0 - lin(tiefe_db)) * np.exp(-0.5 * ((f - f0) / (breite_hz / 2.355)) ** 2)
    z = np.fft.irfft(np.fft.rfft(y, axis=0) * h[:, None], n=y.shape[0], axis=0)
    return z[rand:z.shape[0] - rand]


def ebne_ring(x, fenster_s=2.0, hub_db=5.0, staerke=1.0):
    """Wie ebne, aber fuer Schleifen: Das Fenster laeuft ueber die Naht, die Naht bleibt ohne Pegelbruch."""
    n = x.shape[0]
    w = int(fenster_s * SR)
    p = (x ** 2).mean(axis=1)
    q = np.concatenate(([0.0], np.cumsum(np.concatenate([p[n - w:], p, p[:w]]))))
    i = np.arange(n) + w
    e = np.sqrt((q[i + w // 2] - q[i - w // 2]) / (2 * (w // 2)))
    ziel = np.exp(np.mean(np.log(np.maximum(e, 1e-9))))
    g = np.clip((ziel / np.maximum(e, 1e-9)) ** staerke, lin(-hub_db), lin(hub_db))
    return x * g[:, None]


def rauschen(n, rng):
    return rng.standard_normal((int(n), 2))


def welle_langsam(n, rng, zahl=5, tiefe=0.35, ring=True):
    """Langsame Pegelbewegung (0,05 bis 0,5 Hz). Bei ring=True passt das Ende genau an den Anfang."""
    t = np.arange(int(n)) / float(n)
    m = np.ones(int(n))
    for k in range(1, zahl + 1):
        m += tiefe / k * np.sin(2 * np.pi * (k * t + rng.random()))
    return np.maximum(m, 0.15)


def hall(x, zeit_s=1.2, nass=0.3, name='hall', lp=4500.0, ring=False):
    """Einfacher Raum: Faltung mit abklingendem Rauschen. nass = Anteil des Halls."""
    rng = zufall('hall-' + name)
    m = int(zeit_s * 1.3 * SR)
    t = np.arange(m) / SR
    ir = rng.standard_normal((m, 2)) * np.exp(-6.91 * t / zeit_s)[:, None]
    ir[:int(0.012 * SR)] = 0.0
    ir = filt(ir, hp=150.0, lp=lp, n=1)
    ir /= np.sqrt((ir ** 2).sum(axis=0))[None, :]
    n = x.shape[0]
    groesse = n + m - 1
    y = np.zeros((groesse, 2))
    for k in range(2):
        y[:, k] = np.fft.irfft(np.fft.rfft(x[:, k], groesse) * np.fft.rfft(ir[:, k], groesse), groesse)
    if ring:
        aus = y[:n].copy()
        rest = y[n:]
        idx = np.arange(rest.shape[0]) % n
        np.add.at(aus, idx, rest)
        y = aus
        tr = x
    else:
        tr = np.pad(x, ((0, m - 1), (0, 0)))
    return (1.0 - nass) * tr + nass * y * (pegel(x) / max(pegel(y[:n]), 1e-12))


def zaehme(x, schwelle=0.35):
    """Nimmt einzelnen Knacksern die Spitze (weiche Begrenzung), damit das Knistern dichter wirkt."""
    s = schwelle * spitze(x)
    return np.tanh(x / s) * s


def ebne(x, fenster_s=1.2, hub_db=10.0):
    """Gleicht einen langsam abfallenden Pegel aus (hoechstens hub_db anheben)."""
    w = int(fenster_s * SR)
    q = np.concatenate(([0.0], np.cumsum((x ** 2).mean(axis=1))))
    i = np.arange(x.shape[0])
    lo, hi = np.maximum(i - w // 2, 0), np.minimum(i + w // 2, x.shape[0])
    e = np.sqrt((q[hi] - q[lo]) / (hi - lo))
    ziel = np.median(e)
    g = np.clip(ziel / np.maximum(e, 1e-9), lin(-hub_db), lin(hub_db))
    return x * g[:, None]


def kuerze_anfang(x, schwelle_db=-40.0, vor_ms=3.0):
    """Schneidet die Stille am Anfang weg. Der Ton beginnt wenige Millisekunden nach dem Dateianfang."""
    b = np.abs(x).max(axis=1)
    laut = np.nonzero(b > spitze(x) * lin(schwelle_db))[0]
    if not len(laut):
        return x
    a = max(0, int(laut[0]) - int(vor_ms * SR / 1000.0))
    y = x[a:].copy()
    k = min(y.shape[0], int(0.002 * SR))
    y[:k] *= rampe(k)[:, None]
    return y


def ist_mono(x):
    return float(np.abs(x[:, 0] - x[:, 1]).max()) < 1e-9


def schreibe(pfad, x):
    """48 kHz, 24 Bit. Mono, wenn beide Kanaele gleich sind."""
    y = x[:, :1] if ist_mono(x) else x
    g = np.clip(np.round(y * 8388607.0), -8388608, 8388607).astype('<i4')
    roh = g.reshape(-1).view(np.uint8).reshape(-1, 4)[:, :3].tobytes()
    with wave.open(pfad, 'wb') as w:
        w.setnchannels(y.shape[1])
        w.setsampwidth(3)
        w.setframerate(SR)
        w.writeframes(roh)


# ================================================================ Messung fuer den Katalog
def messe(x, ist_schleife):
    m = x.mean(axis=1)
    b = np.abs(x).max(axis=1)
    sp = spitze(x)
    laut = np.nonzero(b > sp * lin(-40.0))[0]
    N = 4096
    mm = np.pad(m, (0, max(0, N - len(m))))
    P = np.mean([np.abs(np.fft.rfft(mm[i:i + N] * np.hanning(N))) ** 2 for i in range(0, len(mm) - N + 1, N // 2)], axis=0)
    f = np.fft.rfftfreq(N, 1.0 / SR)
    ges = P.sum() + 1e-30
    gr = [0, 150, 500, 2000, 6000, 24001]
    aus = {
        'kanaele': 1 if ist_mono(x) else 2,
        'beginn_ms': round(1000.0 * laut[0] / SR, 1) if len(laut) else None,
        'schwerpunkt_hz': int(round((P * f).sum() / ges)),
        'anteil_prozent_bis_150_500_2000_6000_hz': [int(round(100 * P[(f >= gr[i]) & (f < gr[i + 1])].sum() / ges)) for i in range(5)],
    }
    if ist_schleife:
        d = np.abs(np.diff(x, axis=0)).max(axis=1)
        sprung = float(np.abs(x[0] - x[-1]).max())
        k = int(0.1 * SR)
        aus['naht'] = {
            'sprung_ende_zu_anfang': round(sprung, 6),
            'groesster_schritt_im_ton': round(float(d.max()), 6),
            'schritt_99_9_prozent': round(float(np.percentile(d, 99.9)), 6),
            'pegel_letzte_100ms_db': round(db(pegel(x[-k:])), 2),
            'pegel_erste_100ms_db': round(db(pegel(x[:k])), 2),
            'pegel_gesamt_db': round(db(pegel(x)), 2),
            'kein_sprung': bool(sprung <= float(np.percentile(d, 99.9)) * 1.5 + 1e-6),
        }
    return aus


# ================================================================ selbst erzeugte Bausteine
def wind(n, rng, band=(180.0, 700.0), luft_db=-8.0, tiefe=0.35):
    """Wind als Schleife von n Abtastwerten: zwei Rausch-Baender mit langsamen Boeen. Naht passt von selbst."""
    a = filt(rauschen(n, rng), hp=band[0], lp=band[1], n=2, ring=True)
    a *= welle_langsam(n, rng, 5, tiefe)[:, None]
    b = filt(rauschen(n, rng), hp=band[1], lp=band[1] * 3.2, n=2, ring=True)
    b *= welle_langsam(n, rng, 6, tiefe * 1.2)[:, None]
    return auf_pegel(a, 1.0) + auf_pegel(b, lin(luft_db))


# ================================================================ die 38 Toene
# Jede Funktion gibt (Feld, Eintrag fuer den Katalog) zurueck.
def krug_schwappt():
    x = mono(stueck(lade('foley-water-sloshing-in-a-plastic-bottle-13762'), 0.13, 0.85))
    x = blende(zaehme(filt(x, hp=90.0, n=2), 0.5), 0.0, 0.18)      # der erste Anschlag ist sonst ein harter Knacks
    return x, dict(
        quelle='vidiq:foley-water-sloshing-in-a-plastic-bottle-13762',
        warum='Name: Wasser schwappt in einem Gefäß. Messung: ein einzelner nasser Anschlag, danach 0,5 s helles Nachschwappen zwischen 500 und 3000 Hz, nah. Genommen ist nur das eine Schwappen (0,13 bis 0,85 s). Das Rumpeln unter 90 Hz ist weggefiltert, der erste Anschlag ist abgerundet.',
        sicherheit='mittel',
        hinweis='Im Original ist es eine Plastikflasche, kein Holzkrug. Man hört die Flüssigkeit, nicht das Gefäß.')



def klippe_abend():
    L = 13.2
    a = auf_pegel(stueck(lade('nature-sea-cave-waves-ambience-distant-14572'), 0.2, 7.6), 1.0)
    b = auf_pegel(stueck(lade('nature-pebble-shore-waves-ambience-foreground-14101'), 0.3, 7.7), 1.0)
    meer = schleife(kette([a, b], 0.8), L, 0.8)
    meer = filt(meer, hp=60.0, lp=2200.0, n=2, ring=True)          # tief unten: die Hoehen fehlen
    meer = ebne_ring(seiten_gleich(meer), 1.5, 8.0, 1.0)            # die Brandung war am Anfang 7 dB lauter als am Ende: geebnet
    y = auf_pegel(meer, 1.0)
    # Wind: echte Aufnahme (Wind um eine Klippenkante), sehr gleichmaessig (Schwankung unter 1 dB)
    w = lade('nature-wind-around-cliff-edge-strong-13510')
    wind_echt = schleife(kette([stueck(w, 0.1, 9.4), stueck(w, 1.0, 6.6)], 0.8), L, 0.8)
    y += auf_pegel(seiten_gleich(filt(wind_echt, hp=120.0, lp=4000.0, n=2, ring=True)), lin(-6.0))
    # Moewen: zwei echte Stellen aus Kuesten-Aufnahmen (Gras im Wind mit Moewen), nur die Rufe (ueber 1500 Hz), fern mit Hall
    sp = spitze(y)
    for sid, a0, b0, start, lage, g in (('foley-coastal-grass-in-wind-with-gulls-13285', 4.0, 7.0, 3.0, 0.30, -11.0),
                                        ('foley-coastal-grass-in-wind-with-gulls-13286', 1.4, 3.2, 9.6, 0.70, -16.0)):
        ruf = filt(mono(blende(stueck(lade(sid), a0, b0), 0.25, 0.4)), hp=1500.0, lp=5000.0, n=3)
        ruf = hall(ruf, 1.5, 0.35, 'moewe')
        ring_dazu(y, schwenk(auf_spitze(ruf), lage), start, g + db(sp))
    return y, dict(
        quelle='vidiq:nature-sea-cave-waves-ambience-distant-14572 + vidiq:nature-pebble-shore-waves-ambience-foreground-14101 + vidiq:nature-wind-around-cliff-edge-strong-13510 + vidiq:foley-coastal-grass-in-wind-with-gulls-13285 + vidiq:foley-coastal-grass-in-wind-with-gulls-13286',
        schichten=['vidiq:nature-sea-cave-waves-ambience-distant-14572 (ferne Brandung, Höhen gedämpft)',
                   'vidiq:nature-pebble-shore-waves-ambience-foreground-14101 (Brandung, Höhen gedämpft, weich angeschlossen, Pegel geebnet)',
                   'vidiq:nature-wind-around-cliff-edge-strong-13510 (Wind um eine Klippenkante, sehr gleichmäßig, 6 dB unter der Brandung)',
                   'vidiq:foley-coastal-grass-in-wind-with-gulls-13285 (Möwen an der Küste: 3 s mit vier Rufen um 2 kHz, bei 3,0 s, links, fern mit Hall)',
                   'vidiq:foley-coastal-grass-in-wind-with-gulls-13286 (Möwen an der Küste: 1,8 s schnelle Rufe um 3,5 kHz, bei 9,6 s, rechts, noch leiser)'],
        warum='Die Sammlung hat keine Klippe am Abend als Ganzes. Darum geschichtet, jetzt alles aus der Sammlung: zwei Aufnahmen von Brandung (gleichmäßiges Rauschen, im Bild ohne Einzelschläge), dumpf gefiltert wie von tief unten. Darüber ein echter Wind um eine Klippenkante (Name passt, Messung: Pegel schwankt weniger als 1 dB, also gleichmäßig). Dazu zweimal echte Möwen aus Küsten-Aufnahmen, nur die Rufe, fern. Vorher waren Wind und Möwen gebaut (ein Ruf dreimal). Stereo, 13,2 s, Naht gemessen.',
        sicherheit='mittel',
        hinweis='Alle drei Szenen (A02, B02, C05) beginnen am Anfang der Schleife. Die ersten Möwen kommen darum immer nach 3 s. Das fällt bei drei kurzen Szenen kaum auf; sonst im Mischer an einer anderen Stelle beginnen.')


def wisch_welle():
    x = stueck(lade('nature-wave-crash-11759'), 1.05, 2.2)
    x = kerbe(mono(x), ((5600.0, -10.0), (6000.0, -18.0), (6800.0, -14.0), (7600.0, -14.0)), 70.0)   # feste Pfeiftoene der Aufnahme: auf die Hoehe der Nachbarn
    x = blende(x, 0.18, 0.5)
    return x, dict(
        quelle='vidiq:nature-wave-crash-11759',
        warum='Name: eine Welle bricht. Messung: breites Rauschen, schwillt an und zischt aus, kein Schlag. Genommen ist der Kamm der Welle (1,05 bis 2,2 s) mit weichem Anfang: 1,15 s, die Gischt klingt in 0,5 s aus. Die Aufnahme hat vier leise feste Töne (5600 / 6000 / 6800 / 7600 Hz). Sie sind mit schmalen Kerben herausgenommen.',
        sicherheit='mittel')


def stoff_tupfer():
    a = mono(lade('foley-fabric-touch-7542'))
    b = mono(blende(stueck(lade('foley-wool-blanket-rustle-fold-13478'), 1.02, 1.32), 0.05, 0.2))
    x = schichte([(auf_spitze(a), 0.0, 0.0), (auf_spitze(b), 0.14, -14.0)])
    x = blende(filt(x, hp=70.0, lp=5000.0, n=2), 0.0, 0.12)
    return x, dict(
        quelle='vidiq:foley-fabric-touch-7542 + vidiq:foley-wool-blanket-rustle-fold-13478',
        schichten=['vidiq:foley-fabric-touch-7542 (der Tupfer, 0,2 s)', 'vidiq:foley-wool-blanket-rustle-fold-13478 (Wolldecke gibt nach, sehr leise)'],
        warum='Name: Stoff wird berührt. Messung: ein weicher, breiter Tupfer von 0,2 s ohne harten Anschlag. Dahinter liegt sehr leise ein kurzes Rascheln einer Wolldecke, damit die Decke nachgibt.',
        sicherheit='mittel')


def raeuber_schrecken():
    a = mono(blende(stueck(lade('reaction-crowd-gasp-01'), 0.08, 1.02), 0.0, 0.25))
    a = tempo(a, 0.80)                                               # tiefer: aus gemischten Stimmen werden raue, grosse
    b = mono(blende(stueck(lade('reaction-worried-group-gasp-13679'), 0.13, 0.95), 0.01, 0.3))
    x = schichte([(auf_spitze(a), 0.0, 0.0), (auf_spitze(b), 0.0, -7.0)])
    x = blende(filt(x, hp=100.0, n=2), 0.0, 0.3)
    return x, dict(
        quelle='vidiq:reaction-crowd-gasp-01 + vidiq:reaction-worried-group-gasp-13679',
        schichten=['vidiq:reaction-crowd-gasp-01 (Gruppe schreckt auf, 20 % langsamer und tiefer abgespielt)',
                   'vidiq:reaction-worried-group-gasp-13679 (Luftholen einer Gruppe, die ersten 0,8 s)'],
        warum='Echte Stimmen aus der Sammlung, nichts gebaut. Messung: mehrere Stimmen setzen in 0,15 s gemeinsam ein (viele Obertonreihen im Bild), kein Wort, 1,2 s. Das Luftholen der zweiten Aufnahme liegt darunter. Die erste ist tiefer abgespielt, damit es nach rauen Männern klingt.',
        sicherheit='mittel',
        hinweis='Ob die Stimmen rau genug klingen, kann nur das Ohr sagen. Im Original sind die Stimmen gemischt (Grundton um 350 Hz), nach dem Tieferlegen um 280 Hz.')


def windboe_brandung():
    a = blende(stueck(lade('nature-wave-crash-11760'), 0.55, 2.45), 0.12, 0.6)
    b = blende(stueck(lade('nature-wind-gust-11972'), 0.45, 2.35), 0.15, 0.6)
    x = seiten_gleich(schichte([(auf_spitze(a), 0.0, 0.0), (auf_spitze(b), 0.0, -5.0)]))   # die Wellen-Aufnahme ist links lauter: ausgeglichen
    return x, dict(
        quelle='vidiq:nature-wave-crash-11760 + vidiq:nature-wind-gust-11972',
        schichten=['vidiq:nature-wave-crash-11760 (eine Welle schlägt an, schwillt an und läuft aus)', 'vidiq:nature-wind-gust-11972 (eine Bö, schwillt an und ab)'],
        warum='Beide Namen passen. Messung: die Welle ist breites Rauschen mit einem Berg bei 1 s, die Bö ein Rauschband um 700 Hz mit einem Berg über 2 s. Zusammen 1,9 s, kein harter Schlag. Stereo, links und rechts gleich laut.',
        sicherheit='mittel')



def muenzen_holz():
    a = mono(blende(stueck(lade('foley-coins-dropping-7019'), 0.0, 0.5), 0.0, 0.1))
    b = mono(blende(stueck(lade('foley-coins-dropped-into-a-temple-donation-box-13424'), 0.14, 1.22), 0.0, 0.25))
    # Das hohle Holz: Unter den ersten drei Muenzen, die im Kasten landen, liegt leise ein hohler Holz-Klopfer.
    k = mono(blende(lade('fun-hollow-block-knock-0166'), 0.0, 0.05))
    x = schichte([(auf_spitze(a), 0.0, -4.0), (auf_spitze(b), 0.42, 0.0),
                  (auf_spitze(tempo(k, 0.84)), 0.44, -17.0), (auf_spitze(tempo(k, 0.76)), 0.53, -20.0), (auf_spitze(tempo(k, 0.90)), 0.72, -21.0)])
    return x, dict(
        quelle='vidiq:foley-coins-dropping-7019 + vidiq:foley-coins-dropped-into-a-temple-donation-box-13424 + vidiq:fun-hollow-block-knock-0166',
        schichten=['vidiq:foley-coins-dropping-7019 (Münzen klimpern in den Händen, 0,5 s)',
                   'vidiq:foley-coins-dropped-into-a-temple-donation-box-13424 (Münzen fallen in einen Holzkasten, 1,1 s)',
                   'vidiq:fun-hollow-block-knock-0166 (hohler Holz-Klopfer, dreimal leise unter den ersten Münzen im Kasten, 10 bis 24 % tiefer abgespielt)'],
        warum='Namen: Münzen fallen, Münzen fallen in einen Holzkasten. Messung: erst ein helles Klimpern (über 8 kHz), dann eine dichte Reihe kurzer trockener Klacker ohne Nachklingen (Münzen auf Holz), die leiser wird. Beide Münz-Aufnahmen haben unter 1,2 kHz fast nichts, auch die mit dem Holzkasten. Darum liegt unter den ersten drei Münzen leise ein hohler Holzton aus der Sammlung (um 300 bis 400 Hz, etwa 4 dB unter den Münzen). Unter 1,2 kHz liegen jetzt 11 % der Kraft (vorher 0 %). 1,5 s.',
        sicherheit='mittel',
        hinweis='Bitte anhören: Der hohle Holzton soll zu den Münzen gehören und nicht wie ein eigenes Klopfen wirken. Stört er: im Skript die drei Klopfer-Einträge löschen.')


def stoff_wischt():
    x = mono(lade('foley-fabric-slide-7539'))
    x = blende(x, 0.0, 0.05)
    return x, dict(
        quelle='vidiq:foley-fabric-slide-7539',
        warum='Name: Stoff gleitet. Messung: ein einzelnes weiches Anschwellen und Abschwellen in 0,44 s, breit zwischen 200 und 4000 Hz, kein Anschlag. So klingt ein Ärmel, der über eine Wange wischt.',
        sicherheit='hoch')



def maenner_murmeln_drohend():
    a = tempo(stueck(lade('reaction-theater-lobby-crowd-murmur-12347'), 0.0, 2.25), 0.88)
    a = auf_spitze(seiten_gleich(filt(a, hp=70.0, lp=1500.0, n=2)))    # die Aufnahme ist links 4 dB lauter: ausgeglichen
    # Zwei echte Tritte auf Holz aus der Sammlung (Schritte ueber eine Holzbruecke), 15 % langsamer: schwerere Stiefel.
    # Ueber 1800 Hz gedaempft (innen, dumpf) und leise, damit sie nicht wie Schlaege wirken. Sie liegen an zwei ruhigeren
    # Stellen des Gemurmels (0,90 s und 1,90 s) und dort im Band 150 bis 1000 Hz etwa 3 dB ueber dem Gemurmel.
    b = lade('foley-footsteps-across-a-wooden-bridge-12627')
    t1 = filt(tempo(mono(blende(stueck(b, 1.33, 1.52), 0.002, 0.06)), 0.85), hp=90.0, lp=1800.0, n=2)
    t2 = filt(tempo(mono(blende(stueck(b, 2.33, 2.56), 0.002, 0.08)), 0.85), hp=90.0, lp=1800.0, n=2)
    x = schichte([(a, 0.0, 0.0),
                  (schwenk(auf_spitze(t1), 0.42), 0.90, -6.0),
                  (schwenk(auf_spitze(t2), 0.58), 1.90, -7.5)])
    x = blende(x[:int(2.55 * SR)], 0.0, 0.35)
    return x, dict(
        quelle='vidiq:reaction-theater-lobby-crowd-murmur-12347 + vidiq:foley-footsteps-across-a-wooden-bridge-12627',
        schichten=['vidiq:reaction-theater-lobby-crowd-murmur-12347 (Gemurmel, 12 % langsamer und tiefer, dumpf gefiltert, Seiten ausgeglichen)',
                   'vidiq:foley-footsteps-across-a-wooden-bridge-12627 (zwei einzelne Tritte auf Holz bei 0,90 s und 1,90 s, 15 % langsamer, über 1800 Hz gedämpft; ihre Spitze liegt 6 und 7,5 dB unter der Spitze des Gemurmels)'],
        warum='Echte Stimmen aus der Sammlung. Messung: dichtes Gemurmel ohne einzelne Silben, Grundton im Mittel 145 Hz (Männer), fast alles unter 1000 Hz, innen. Tiefer abgespielt (um 128 Hz) und dumpf gefiltert. Dazu zwei leise Tritte auf Holz, jetzt echte aus der Sammlung statt gebauter: Ihr Schwerpunkt liegt bei 400 bis 480 Hz (Holz klingt mit), unter 150 Hz ist fast nichts. Ein Faustschlag der Sammlung liegt bei 147 Hz. Keine Schläge, kein Kinderlaut.',
        sicherheit='niedrig',
        hinweis='Bitte anhören. Ob das Gemurmel drohend wirkt, kann nur das Ohr sagen: Es ist eine Theater-Lobby, tiefer abgespielt. Die Tritte sind mit Absicht leise: Sie liegen an zwei ruhigeren Stellen und heben sich dort nur etwa 3 dB vom Gemurmel ab. Sie dürfen nicht nach einem Schlag klingen (heikle Stelle B05). Klingen sie doch so: im Skript die zwei Tritt-Zeilen löschen, das Gemurmel trägt allein.')


def lichtung():
    L = 11.2
    a = auf_pegel(seiten_gleich(stueck(lade('nature-open-meadow-birds-15593'), 0.1, 6.4)), 1.0)      # echte Stereo-Aufnahme: bleibt, wie sie ist
    b = auf_pegel(breit_mono_sicher(stueck(lade('foley-cork-woodland-dawn-birds-16442'), 1.2, 7.3), 0.011, 0.5), 1.0)   # Mono-Aufnahme: Breite, die in Mono nichts ausloescht
    voegel = schleife(kette([a, b], 0.6), L, 0.6)
    y = auf_pegel(filt(voegel, hp=1000.0, n=2, ring=True), 1.0)
    w = lade('nature-wind-through-oak-leaves-breeze-14885')          # echte Blaetter im Wind
    blaetter = schleife(kette([stueck(w, 0.1, 9.4), stueck(w, 1.0, 4.4)], 0.6), L, 0.6)
    y += auf_pegel(seiten_gleich(filt(blaetter, hp=1800.0, lp=9000.0, n=2, ring=True)), lin(-17.0))   # nur das helle Rascheln, ohne das tiefe Windrauschen
    s = lade('nature-sea-cave-waves-ambience-distant-14572')
    meer = schleife(kette([stueck(s, 0.0, 6.2), stueck(s, 3.0, 9.2)], 0.6), L, 0.6)
    y += auf_pegel(filt(meer, hp=70.0, lp=600.0, n=2, ring=True), lin(-13.0))
    biene = tempo(mono(stueck(lade('nature-single-bee-buzzing-11540'), 1.62, 2.78)), 0.62)
    biene = filt(biene, hp=90.0, lp=2500.0, n=2)
    m = biene.shape[0]
    huelle = np.sin(np.pi * np.arange(m) / m) ** 2
    lage = np.linspace(0.2, 0.75, m) * np.pi / 2
    libelle = np.stack([biene[:, 0] * huelle * np.cos(lage), biene[:, 0] * huelle * np.sin(lage)], axis=1)
    ring_dazu(y, auf_spitze(libelle), 6.0, -12.0 + db(spitze(y)))
    return y, dict(
        quelle='vidiq:nature-open-meadow-birds-15593 + vidiq:foley-cork-woodland-dawn-birds-16442 + vidiq:nature-wind-through-oak-leaves-breeze-14885 + vidiq:nature-single-bee-buzzing-11540 + vidiq:nature-sea-cave-waves-ambience-distant-14572',
        schichten=['vidiq:nature-open-meadow-birds-15593 (Vögel auf einer Wiese, echtes Stereo)', 'vidiq:foley-cork-woodland-dawn-birds-16442 (Vögel im Wald, Mono-Aufnahme, leicht verbreitert)',
                   'vidiq:nature-wind-through-oak-leaves-breeze-14885 (Wind in Eichenblättern: nur das helle Rascheln über 1800 Hz, leise)',
                   'vidiq:nature-sea-cave-waves-ambience-distant-14572 (fernes Meer, nur die Tiefen, sehr leise)',
                   'vidiq:nature-single-bee-buzzing-11540 (ein Surren, tiefer abgespielt, zieht einmal von links nach rechts)'],
        warum='Namen: Vögel auf offener Wiese und im Wald, Wind in Eichenblättern. Messung: klare einzelne Vogelrufe zwischen 2 und 8 kHz, viele kurze Bögen im Bild. Das Grundrauschen der Vogel-Aufnahmen unter 1 kHz ist weg. Darunter leise echte Blätter (ein Rauschen zwischen 2 und 8 kHz, das langsam an- und abschwillt) und ein fernes Meer, einmal surrt ein Insekt vorbei. Hell und ruhig. Stereo, 11,2 s, Naht gemessen. Alles aus der Sammlung, nichts gebaut.',
        sicherheit='mittel',
        hinweis='Das Surren ist eine Biene aus der Sammlung, tiefer abgespielt. Eine Libelle hat die Sammlung nicht. Die Breite ist jetzt mono-sicher: Legt ein Gerät links und rechts zusammen, löscht sich nichts aus (vorher Kerben bis 29 dB). Die Blätter waren vorher gebaut. nature-wind-in-leaves-13683 ist gemessen fast nur tiefes Windrauschen (92 % zwischen 300 und 1200 Hz) und passt darum schlechter als die Eichenblätter.')


def wisch_klinge():
    x = blende(mono(lade('whoosh-thin-blade-of-air-0108')), 0.0, 0.04)
    return x, dict(
        quelle='vidiq:whoosh-thin-blade-of-air-0108',
        warum='Name: dünne Klinge aus Luft. Messung: ein einzelnes helles Zischen (Schwerpunkt 4 kHz), schwillt in 0,2 s an und ist nach 0,49 s weg. Kein Treffer, kein Metall.',
        sicherheit='hoch')


def flammen_auflodern():
    x = mono(stueck(lade('nature-fire-whoosh-12603'), 0.07, 1.35))
    x = blende(filt(x, hp=35.0, n=2), 0.0, 0.4)
    return x, dict(
        quelle='vidiq:nature-fire-whoosh-12603',
        warum='Name: Feuer-Wusch. Messung: setzt in 0,1 s breit ein und klingt über 1,2 s ab, viel Tiefe (ein großes Feuer), dazu ein Rauschen bis 8 kHz. Kein Knall.',
        sicherheit='hoch')


def schritte_schwer_griff():
    s = lade('foley-footsteps-on-dirt-7167')
    a = mono(blende(stueck(s, 1.17, 1.50), 0.002, 0.08))
    b = mono(blende(stueck(s, 1.92, 2.25), 0.002, 0.08))
    g = tempo(mono(blende(stueck(lade('whoosh-sleeve-swish-14304'), 0.345, 0.61), 0.002, 0.06)), 0.8)
    x = schichte([(auf_spitze(a), 0.0, 0.0), (auf_spitze(b), 0.34, -1.5), (auf_spitze(g), 0.70, -3.0)])
    x = blende(x[:int(1.05 * SR)], 0.0, 0.08)
    return x, dict(
        quelle='vidiq:foley-footsteps-on-dirt-7167 + vidiq:whoosh-sleeve-swish-14304',
        schichten=['vidiq:foley-footsteps-on-dirt-7167 (zwei Schritte auf Erde)', 'vidiq:whoosh-sleeve-swish-14304 (Stoff wird gepackt, etwas tiefer abgespielt)'],
        warum='Namen: Schritte auf Erde, Ärmel-Wischer. Messung: zwei Schritte mit tiefem Aufsetzen und knirschendem Nachklang, dann ein kurzer dumpfer Stoff-Ruck (200 bis 500 Hz). Reihenfolge wie im Bild: Schritt, Schritt, Griff. 1,05 s.',
        sicherheit='mittel')



def schiff_gross_knarren():
    k = tempo(mono(stueck(lade('foley-rope-creak-12452'), 0.52, 1.32)), 0.6)
    k = blende(filt(k, hp=50.0, lp=3500.0, n=2), 0.01, 0.3)
    # Die Schwere: ein Balken knarrt unter Druck, halb so schnell abgespielt (eine Oktave tiefer).
    b = tempo(mono(blende(stueck(lade('foley-timber-creaking-under-pressure-12760'), 0.0, 0.62), 0.005, 0.25)), 0.5)
    b = filt(b, hp=40.0, lp=1500.0, n=2)
    w = mono(blende(stueck(lade('nature-wave-crash-11759'), 1.3, 2.6), 0.15, 0.35))
    w = filt(w, hp=120.0, lp=1800.0, n=2)
    x = schichte([(auf_spitze(k), 0.0, -3.0), (auf_spitze(b), 0.05, 0.0), (auf_spitze(w), 0.0, -11.0)])
    x = blende(x[:int(1.33 * SR)], 0.0, 0.3)
    return x, dict(
        quelle='vidiq:foley-rope-creak-12452 + vidiq:foley-timber-creaking-under-pressure-12760 + vidiq:nature-wave-crash-11759',
        schichten=['vidiq:foley-timber-creaking-under-pressure-12760 (ein Balken knarrt unter Druck, halb so schnell abgespielt: eine Oktave tiefer, schwer)',
                   'vidiq:foley-rope-creak-12452 (Knarren, 40 % langsamer abgespielt, etwas leiser)',
                   'vidiq:nature-wave-crash-11759 (Rauschen der Bugwelle, gedämpft)'],
        warum='Ein großes Holzschiff hat die Sammlung nicht. Darum zwei Knarr-Aufnahmen: ein Balken unter Druck (Name passt zu schwerem Holz), eine Oktave tiefer abgespielt, und ein Tau-Knarren mit kurzen Rucken, 40 % langsamer. Darunter leise das Rauschen einer Welle als Bugwelle. 1,33 s.',
        sicherheit='mittel',
        hinweis='Vorher war es nur das Tau-Knarren: 6 % der Kraft unter 300 Hz, Schwerpunkt 1087 Hz. Jetzt: 44 % unter 300 Hz, Schwerpunkt 590 Hz. Zum Vergleich das kleine Boot (boot_klein_knarrt): 56 % unter 300 Hz, Schwerpunkt 1143 Hz.')


def schritte_gras():
    x = mono(stueck(lade('foley-footsteps-on-grass-7169'), 1.32, 2.23))
    x = filt(x, hp=140.0, n=3)                                       # ohne den tiefen Bums: es bleibt das Rascheln der Halme
    n = x.shape[0]
    t = np.arange(n) / SR
    x = x * lin(3.0 * np.clip((0.45 - t) / 0.1, 0.0, 1.0))[:, None]  # der erste Schritt ist in der Aufnahme leiser: +3 dB
    x = blende(x, 0.0, 0.08)
    return x, dict(
        quelle='vidiq:foley-footsteps-on-grass-7169',
        warum='Name: Schritte auf Gras. Messung: genau zwei Schritte im Ausschnitt (Abstand 0,55 s). Die Aufnahme hat unter 80 Hz einen starken Bums vom Aufsetzen. Er ist jetzt weggefiltert (Hochpass 140 Hz). Es bleibt, was nach Gras klingt: ein weiches Rauschen der Halme zwischen 2 und 10 kHz, je Schritt etwa 0,2 s. Auf einem kleinen Lautsprecher geht fast nichts verloren. 0,9 s.',
        sicherheit='mittel',
        hinweis='Der andere Treffer der Sammlung (foley-footsteps-on-grass-11431) ist gemessen ein kurzer dumpfer Tupfer ohne Rascheln und passt schlechter. Der erste Schritt ist um 3 dB angehoben, damit beide etwa gleich laut sind.')



def crew_jubel_klein():
    # Drei echte Stimmen aus zwei Aufnahmen: ein Mann ruft lang auf einem Ton (13280), zwei Maenner rufen rau und fallend (3674).
    a = mono(blende(stueck(lade('reaction-team-victory-shout-in-unison-13280'), 0.03, 1.36), 0.0, 0.33))
    b = tempo(mono(blende(lade('reaction-triumphant-yell-duet-3674'), 0.0, 0.12)), 0.92)   # 8 % langsamer: endet mit der ersten Stimme
    x = schichte([(schwenk(auf_pegel(a, 1.0), 0.30), 0.0, -2.5), (schwenk(auf_pegel(b, 1.0), 0.68), 0.15, 0.0)])
    x = seiten_gleich(blende(x, 0.0, 0.2))
    return x, dict(
        quelle='vidiq:reaction-team-victory-shout-in-unison-13280 + vidiq:reaction-triumphant-yell-duet-3674',
        schichten=['vidiq:reaction-team-victory-shout-in-unison-13280 (ein Mann ruft 1,3 s lang auf einem Ton, Grundton 216 Hz; halb links)',
                   'vidiq:reaction-triumphant-yell-duet-3674 (zwei Männer rufen rau und fallend, 8 % langsamer abgespielt, 1,1 s, tiefster Grundton 153 bis 128 Hz; halb rechts, 0,15 s später)'],
        warum='Echte Stimmen aus der Sammlung, nichts gebaut. Vorher war es nur die erste Aufnahme, und die ist gemessen eine einzige Stimme. Jetzt liegt ein Ruf von zwei Männern daneben (Name: triumphant yell duet). Messung: zwei getrennte Obertonreihen (216 Hz gehalten; 153 Hz, fallend auf 128 Hz). Die zweite Stimme des Duetts ist rau und lässt sich nicht einzeln messen. Nur noch gut ein Drittel der Fenster hat einen einzelnen klaren Grundton (am Einsatz und im Ausklang; vorher alle). Die Stimmen setzen 0,15 s nacheinander ein und enden zusammen, kein Wort, kein Klatschen. Links und rechts sind verschieden, aber gleich laut. 1,33 s.',
        sicherheit='mittel',
        hinweis='Bitte anhören: Klingen die drei Stimmen wie eine Gruppe? Die Sammlung hat keinen Jubel von genau drei Männern. Die anderen Treffer (group victory whoop 0260, team victory shout 1053) sind größere Gruppen mit höheren Stimmen (320 bis 440 Hz) und passen nicht zu drei Männern.')


def feuer_prasselt_nah():
    x = mono(stueck(lade('nature-fire-crackling-7320'), 0.3, 1.6))
    x = blende(zaehme(x, 0.4), 0.004, 0.2)
    return x, dict(
        quelle='vidiq:nature-fire-crackling-7320',
        warum='Name: Feuer knistert. Messung: dichtes Knacken (viele kurze Spitzen bis über 8 kHz) über einem tiefen Brausen, nah. Ausschnitt 1,3 s. Die lautesten Knackser sind etwas abgerundet.',
        sicherheit='hoch')


def whitebeard_ton():
    a = mono(stueck(lade('boom-deep-sustained-rumble-13093'), 0.08, 2.6))
    b = mono(stueck(lade('nature-distant-rolling-thunder-6244'), 0.25, 2.77))
    x = schichte([(auf_spitze(a), 0.0, 0.0), (auf_spitze(b), 0.0, -3.0)])
    x = filt(x, hp=28.0, lp=350.0, n=3)
    tief = filt(np.tanh(2.5 * auf_spitze(x)), hp=28.0, lp=900.0, n=2)   # der tiefe Ton, leicht angeraut
    rau = filt(np.tanh(8.0 * auf_spitze(x)), hp=160.0, lp=600.0, n=2)   # stark angeraut: nur die Obertoene zwischen 160 und 600 Hz
    x = auf_pegel(tief, 1.0) + auf_pegel(rau, lin(-4.0))                # die Obertoene tragen den Ton auf kleinen Lautsprechern
    x = blende(x, 0.06, 0.6)
    return x, dict(
        quelle='vidiq:boom-deep-sustained-rumble-13093 + vidiq:nature-distant-rolling-thunder-6244',
        schichten=['vidiq:boom-deep-sustained-rumble-13093 (tiefes, langes Grollen)', 'vidiq:nature-distant-rolling-thunder-6244 (ferner rollender Donner)'],
        warum='Namen: tiefes anhaltendes Grollen, ferner rollender Donner. Messung der Aufnahmen: fast alles unter 150 Hz, schwillt in 0,5 s an und hält 2 s. Beide übereinander, unter 350 Hz abgeschnitten wie unter Wasser. Dazu sind aus demselben Ton Obertöne zwischen 160 und 600 Hz gewonnen (stark angeraut) und 4 dB leiser dazugelegt: So bleibt der Ton auch auf einem Handy hörbar (ab 200 Hz fehlen 9 dB statt vorher 17 dB). Er ist weiter tiefer und rauer als roger_ton: Schwerpunkt 91 Hz gegen 130 Hz, 53 % der Kraft unter 80 Hz gegen 16 %. 2,5 s.',
        sicherheit='mittel',
        hinweis='Auf Handy-Lautsprechern trägt nur der raue Anteil zwischen 160 und 600 Hz. Den Roger-Ton der anderen Gruppe habe ich nur gemessen, nicht gehört.')


def schritt_riese_beben():
    x = mono(stueck(lade('boom-giant-footsteps-punch-16011'), 0.0, 1.08))
    x = blende(filt(x, hp=25.0, lp=900.0, n=2), 0.0, 0.45)
    return x, dict(
        quelle='vidiq:boom-giant-footsteps-punch-16011',
        warum='Name: Schritt eines Riesen. Messung: ein einzelner Aufschlag, 81 % der Kraft unter 80 Hz, bebt über 1 s nach. Über 900 Hz abgeschnitten, damit er dumpf bleibt. 1,08 s.',
        sicherheit='hoch')


def mantel_schwingt():
    a = mono(blende(stueck(lade('foley-coat-movement-15175'), 0.17, 0.80), 0.02, 0.2))
    b = tempo(mono(blende(stueck(lade('whoosh-sleeve-swish-14304'), 0.345, 0.61), 0.002, 0.08)), 0.7)
    x = schichte([(auf_spitze(a), 0.0, 0.0), (auf_spitze(b), 0.08, -4.0)])
    x = blende(filt(x, hp=40.0, n=2)[:int(0.68 * SR)], 0.0, 0.2)
    return x, dict(
        quelle='vidiq:foley-coat-movement-15175 + vidiq:whoosh-sleeve-swish-14304',
        schichten=['vidiq:foley-coat-movement-15175 (ein Mantel bewegt sich)', 'vidiq:whoosh-sleeve-swish-14304 (Ärmel schwingt, tiefer abgespielt)'],
        warum='Namen: Mantel bewegt sich, Ärmel-Wischer. Messung: ein dumpfes Stoff-Wogen (viel Tiefe, kein Anschlag) und darin ein kurzer Schwung bei 200 bis 500 Hz. Zusammen ein schwerer Stoff, der einmal schwingt. 0,68 s.',
        sicherheit='mittel')


def luft_wusch_flug():
    a = tempo(lade('whoosh-compressed-air-whoosh-12011'), 0.72)
    b = filt(mono(stueck(lade('whoosh-low-air-displacement-0126'), 0.1, 0.8)), hp=300.0, n=6)   # ohne den Brummton bei 165 Hz
    x = schichte([(auf_spitze(a), 0.0, 0.0), (auf_spitze(blende(b, 0.1, 0.3)), 0.0, -8.0)])
    x = seiten_gleich(blende(x[:int(0.71 * SR)], 0.03, 0.2))        # die Aufnahme ist rechts lauter: ausgeglichen, das Bild gibt keine Richtung vor
    return x, dict(
        quelle='vidiq:whoosh-compressed-air-whoosh-12011 + vidiq:whoosh-low-air-displacement-0126',
        schichten=['vidiq:whoosh-compressed-air-whoosh-12011 (ein Luft-Wusch, 28 % langsamer und tiefer: ein größerer Körper)',
                   'vidiq:whoosh-low-air-displacement-0126 (tiefe Luft, leise; ihr Brummton bei 165 Hz ist weggefiltert)'],
        warum='Name: Luft-Wusch. Messung: ein einzelner Wusch, schwillt 0,3 s an und 0,3 s ab, kein Anschlag. Tiefer abgespielt liegt er bei 400 bis 1400 Hz: das ist ein Körper, kein Pfeil. Der zweite Treffer allein hatte einen festen Brummton (33 % der Kraft bei 165 Hz) und ist darum nur leise und gefiltert dabei. 0,7 s. Stereo, links und rechts gleich laut.',
        sicherheit='mittel')


def crew_stimmen_fern():
    x = stueck(lade('reaction-theater-lobby-crowd-murmur-12347'), 3.1, 5.65)
    x = kerbe(x, ((139.5, -12.0), (282.7, -8.0)), 16.0)             # ein durchgehender Brummton der Aufnahme (135 bis 143 Hz) und sein erster Oberton
    x = blende(filt(x, hp=150.0, lp=1200.0, n=2), 0.02, 0.4)
    return x, dict(
        quelle='vidiq:reaction-theater-lobby-crowd-murmur-12347',
        warum='Echte Stimmen aus der Sammlung. Messung: gleichmäßiges, dichtes Gemurmel ohne einzelne Silben, Grundton im Mittel 145 Hz (Männer), ruhig. Genommen ist der leise hintere Teil, über 1200 Hz gedämpft: So klingen Stimmen aus der Ferne. Ein durchgehender Brummton der Aufnahme bei 140 Hz ist mit einer schmalen Kerbe um 12 dB gesenkt. 2,55 s.',
        sicherheit='mittel',
        hinweis='Aufgenommen ist ein Raum, kein Deck. Durch die Dämpfung fällt das kaum auf.')


def wisch_wolke():
    rng = zufall('wisch_wolke')
    n = int(1.0 * SR)
    t = np.arange(n) / n
    a = filt(rauschen(n + SR // 2, rng), hp=120.0, lp=1500.0, n=2)[:n]
    b = filt(rauschen(n + SR // 2, rng), hp=1200.0, lp=3200.0, n=2)[:n]
    huelle = np.sin(np.pi * t) ** 1.6
    huelle2 = np.sin(np.pi * np.clip(t * 1.1 - 0.05, 0, 1)) ** 2.2
    m = auf_pegel(a, 1.0) * huelle[:, None] + auf_pegel(b, lin(-13.0)) * huelle2[:, None]
    x = mono(m)
    return x, dict(
        quelle='erzeugt:' + SKRIPT,
        warum='Erzeugt: weiches Rauschen zwischen 120 und 1500 Hz mit einem Hauch Luft bis 3 kHz, schwillt in 0,5 s an und wieder ab. Kein Anschlag, keine Schärfe. 1,0 s. Die Sammlung hat zwei weiche Wischer, beide sind gemessen und passen nicht: whoosh-soft-dissolving-reveal-13133 beginnt sofort mit vollem Pegel und klingt nur aus (kein Anschwellen), Schwerpunkt 3,7 kHz. whoosh-soft-feather-pass-0118 ist mit 0,67 s zu kurz und sehr hell (Schwerpunkt 6,3 kHz, eine Feder, keine Wolke). Die übrigen Wischer sind scharf oder steigen nur an.',
        sicherheit='mittel')


def crew_am_feuer():
    a = seiten_gleich(stueck(lade('reaction-restaurant-background-crowd-murmur-12565'), 0.45, 3.0))   # links war 4 dB lauter
    b = blende(stueck(lade('reaction-laugh-12576'), 0.0, 2.35), 0.005, 0.3)
    c = mono(blende(stueck(lade('reaction-man-laughing-16083'), 0.03, 1.40), 0.005, 0.2))
    x = schichte([(auf_spitze(filt(a, hp=100.0, n=2)), 0.0, 0.0), (auf_spitze(seiten_gleich(b)), 0.25, -2.0), (schwenk(auf_spitze(c), 0.68), 1.0, -7.0)])
    x = blende(x[:int(2.55 * SR)], 0.01, 0.4)
    return x, dict(
        quelle='vidiq:reaction-restaurant-background-crowd-murmur-12565 + vidiq:reaction-laugh-12576 + vidiq:reaction-man-laughing-16083',
        schichten=['vidiq:reaction-restaurant-background-crowd-murmur-12565 (Stimmen und Geschirr, nah, Seiten ausgeglichen)',
                   'vidiq:reaction-laugh-12576 (ein Mann lacht, Grundton 115 bis 200 Hz, ab 0,25 s)',
                   'vidiq:reaction-man-laughing-16083 (ein zweiter Mann lacht, Grundton 135 bis 250 Hz, leiser, halb rechts, ab 1,0 s)'],
        warum='Echte Stimmen aus der Sammlung. Messung: dichtes Stimmengewirr unter 1000 Hz, dazu helle kurze Klacker von Geschirr (im Bild bei 0,3 / 1,0 / 2,2 s), nah. Darüber lachen zwei Männer. Ihr Grundton liegt bei 115 bis 250 Hz, das ist die normale Höhe eines lachenden Mannes, und er fällt in jedem Lach-Stoß ab. Vorher lag hier ein sehr tiefes, knarrendes Lachen (reaction-laugh-12575, Grundton unter 70 Hz), das böse statt warm klingen konnte. 2,55 s. Links und rechts gleich laut.',
        sicherheit='mittel',
        hinweis='Bitte anhören. Im Gewirr sind auch höhere Stimmen (Grundton im Mittel 190 Hz). Das Geschirr klingt nach Tellern und Gläsern, nicht nach Holzkrügen.')


def tuer_knarrt_leise():
    x = mono(stueck(lade('foley-garden-shed-door-creak-14345'), 0.12, 0.92))
    x = blende(x, 0.01, 0.15)
    return x, dict(
        quelle='vidiq:foley-garden-shed-door-creak-14345',
        warum='Name: die Tür eines Gartenschuppens knarrt (Holz). Messung: drei kurze knarrende Rucke in 0,6 s, breit, kein Quietschton, kein Schloss. 0,8 s.',
        sicherheit='mittel')


def rucksack_packen():
    a = mono(blende(stueck(lade('foley-packing-clothes-into-a-backpack-and-zipping-it-13579'), 0.22, 1.52), 0.01, 0.25))
    b = mono(blende(stueck(lade('foley-leather-coat-rustle-tug-13518'), 0.23, 0.83), 0.005, 0.1))
    x = schichte([(auf_spitze(a), 0.0, 0.0), (auf_spitze(b), 0.45, -6.0)])
    x = blende(x[:int(1.3 * SR)], 0.0, 0.2)
    return x, dict(
        quelle='vidiq:foley-packing-clothes-into-a-backpack-and-zipping-it-13579 + vidiq:foley-leather-coat-rustle-tug-13518',
        schichten=['vidiq:foley-packing-clothes-into-a-backpack-and-zipping-it-13579 (Kleidung wird in einen Rucksack gestopft, nur der Anfang ohne Reißverschluss)',
                   'vidiq:foley-leather-coat-rustle-tug-13518 (Leder knarrt und wird gezogen)'],
        warum='Namen passen genau. Messung: mehrere Stoff-Rascheln in 1,3 s (Mitten 500 bis 2000 Hz), dazu kurze Leder-Rucke bei 200 bis 500 Hz. Der Reißverschluss liegt später in der Aufnahme und ist nicht dabei.',
        sicherheit='mittel')



def meer_abend_wind():
    L = 11.2
    n = int(L * SR)
    rng = zufall('meer_abend_wind')
    s = mono(lade('nature-rough-ocean-waves-6246'))
    meer = schleife(kette([stueck(s, 0.0, 9.5), stueck(s, 1.5, 4.4)], 0.7), L, 0.4)
    meer = filt(meer, hp=80.0, lp=6000.0, n=2, ring=True)
    meer = auf_pegel(weit(meer, 3.7, 0.8), 1.0)
    # Erst die Bordwand (0 bis 4,6 s), dann das offene Meer: Das offene Meer liegt am Anfang 8 dB tiefer
    # und kommt zwischen 3,7 und 4,9 s hoch. In der letzten halben Sekunde geht es wieder zurueck (Naht).
    t = np.arange(n) / SR
    auf = 0.5 - 0.5 * np.cos(np.pi * np.clip((t - 3.7) / 1.2, 0.0, 1.0))
    zu = 0.5 - 0.5 * np.cos(np.pi * np.clip((L - t) / 0.5, 0.0, 1.0))
    y = meer * (lin(-8.0) + (1.0 - lin(-8.0)) * auf * zu)[:, None]
    y += auf_pegel(wind(n, rng, (200.0, 800.0), -6.0, 0.5), lin(-2.0))
    # Wasser am Rumpf: echte Aufnahme. Zwei Wellen (dumpfer Schlag bei 0,5 und 3,0 s, Plaetschern bei 1,5 und 4,0 s).
    rumpf = mono(stueck(lade('nature-water-against-boat-hull-0716'), 0.0, 4.75))
    rumpf = blende(filt(rumpf, hp=60.0, n=2), 0.25, 1.1)
    ring_dazu(y, auf_pegel(rumpf, 1.0), 0.0, -1.5)
    return y, dict(
        quelle='vidiq:nature-rough-ocean-waves-6246 + vidiq:nature-water-against-boat-hull-0716 + erzeugt:' + SKRIPT,
        schichten=['vidiq:nature-water-against-boat-hull-0716 (Wasser schlägt an einen Rumpf: die ersten 4,75 s der Aufnahme, zwei Wellen, in der Mitte)',
                   'vidiq:nature-rough-ocean-waves-6246 (raue See, gleichmäßig; in den ersten 3,7 s um 8 dB leiser, danach voll)',
                   'erzeugt: kräftiger Wind mit Böen (läuft die ganze Zeit)'],
        warum='Namen: Wasser am Bootsrumpf, raue Meereswellen. Messung der Rumpf-Aufnahme: alle 2,4 s eine Welle, erst ein dumpfer Schlag (80 bis 300 Hz), eine Sekunde später Plätschern bis 8 kHz. Davon liegen zwei Wellen in den ersten 4,6 s (Schläge bei 0,5 und 3,0 s, Plätschern bei 1,5 und 4,0 s). Danach blendet es weich in die offene See (gleichmäßiges breites Rauschen, keine Vogelrufe im Bild). Wind die ganze Zeit, mehr als bei der Klippe. Stereo, 11,2 s, Naht gemessen.',
        sicherheit='mittel',
        hinweis='Dieselbe Rumpf-Aufnahme nutzen sieben andere Töne des Films (kleines Boot, Deck). Hier ist sie nicht verändert, nur lauter als das Meer. Ob es nach einem großen Holzrumpf klingt, muss das Ohr prüfen. In einer Schleife kommt die Bordwand nach 11 s wieder; der längste Einsatz ist 8 s.')


def hut_flattert():
    x = tempo(mono(stueck(lade('foley-tent-canvas-flapping-in-a-snowstorm-16530'), 2.0, 3.1)), 1.3)
    x = blende(filt(x, hp=300.0, n=2)[:int(0.8 * SR)], 0.02, 0.2)
    return x, dict(
        quelle='vidiq:foley-tent-canvas-flapping-in-a-snowstorm-16530',
        warum='Name: Zeltplane flattert im Sturm. Messung: dichtes, schnelles Schlagen von Stoff (feine senkrechte Streifen im Bild), Mitten 500 bis 4000 Hz. 30 % schneller abgespielt und ohne Tiefen: so klingt ein kleineres Stück Stoff. 0,8 s.',
        sicherheit='mittel',
        hinweis='Eine Plane ist schwerer als ein Hut. Das schnellere Abspielen gleicht das aus.')


def stoff_perlenkette():
    a = mono(blende(stueck(lade('foley-wool-blanket-rustle-fold-13478'), 0.52, 1.25), 0.03, 0.25))
    p = mono(blende(stueck(lade('foley-abacus-bead-clack-pattern-decelerate-14668'), 0.0, 0.47), 0.001, 0.05))
    x = schichte([(auf_spitze(filt(a, hp=120.0, n=2)), 0.0, 0.0), (auf_spitze(filt(p, lp=6000.0, n=2)), 0.14, -7.0)])
    x = blende(x[:int(0.78 * SR)], 0.0, 0.2)
    return x, dict(
        quelle='vidiq:foley-wool-blanket-rustle-fold-13478 + vidiq:foley-abacus-bead-clack-pattern-decelerate-14668',
        schichten=['vidiq:foley-wool-blanket-rustle-fold-13478 (Stoff raschelt)', 'vidiq:foley-abacus-bead-clack-pattern-decelerate-14668 (Holzperlen klacken, leise)'],
        warum='Eine Perlenkette hat die Sammlung nicht, aber Perlen eines Rechenbretts. Messung: kurze trockene Klacker zwischen 1 und 8 kHz ohne Nachklang (Holz, kein Metall). Davon etwa fünf, leise, über einem Stoff-Rascheln. 0,78 s.',
        sicherheit='mittel')



def schritte_geroell_langsam():
    s = lade('foley-shoes-on-gravel-0602')
    # Die Aufnahme hat fuenf einzelne Tritte (bei 0 / 0,61 / 1,22 / 1,82 / 2,42 s), dazwischen Stille.
    # Drei davon, im langsamen Abstand von 0,78 s neu gesetzt.
    teile = []
    for a, start, g in ((0.0, 0.0, 0.0), (0.605, 0.78, -1.5), (1.215, 1.56, -0.7)):
        teile.append((mono(blende(stueck(s, a, a + 0.285), 0.002, 0.04)), start, g))
    x = schichte(teile)
    return x, dict(
        quelle='vidiq:foley-shoes-on-gravel-0602',
        warum='Name: Schuhe auf Kies. Messung: jeder Tritt ist ein Knirschen von 0,25 s, die Kraft ist von 150 Hz bis 5 kHz verteilt (kein tiefer Bums: unter 150 Hz liegen 4 %). Auf einem kleinen Lautsprecher geht weniger als 1 dB verloren. Genommen sind drei verschiedene Tritte der Aufnahme, im langsamen Abstand von 0,78 s (in der Aufnahme 0,6 s). 1,85 s.',
        sicherheit='mittel',
        hinweis='Vorher war hier foley-footsteps-on-gravel-7171: Dort lagen 91 % der Kraft unter 150 Hz, das Knirschen war kaum zu hören. Die Abstände sind neu gesetzt, zwischen den Tritten ist Stille (wie in der Aufnahme).')


def hut_boden_tupfer():
    rng = zufall('hut_boden_tupfer')
    n = int(0.34 * SR)
    t = np.arange(n) / SR
    tief = filt(rauschen(n + SR // 2, rng), hp=70.0, lp=380.0, n=2)[:n]
    tief *= ((1 - np.exp(-t / 0.004)) * np.exp(-t / 0.035))[:, None]
    filz = filt(rauschen(n + SR // 2, rng), hp=500.0, lp=2400.0, n=2)[:n]
    filz *= ((1 - np.exp(-t / 0.008)) * np.exp(-t / 0.055))[:, None]
    x = mono(auf_spitze(tief) + lin(-9.0) * auf_spitze(filz))
    x = blende(x, 0.0, 0.08)
    return x, dict(
        quelle='erzeugt:' + SKRIPT,
        warum='Die Sammlung hat keinen fallenden Hut. Darum erzeugt: ein sehr kurzer, weicher Tupfer aus dumpfem Rauschen (70 bis 380 Hz, klingt in 0,1 s aus) mit einem leisen Filz-Streifen darüber. Der Anfang ist weich (kein Schlag). 0,34 s.',
        sicherheit='mittel')


def atem_tief_aus():
    x = mono(stueck(lade('reaction-short-male-sigh-15930'), 2.31, 3.36))
    x = blende(filt(x, hp=70.0, n=2), 0.01, 0.45)
    return x, dict(
        quelle='vidiq:reaction-short-male-sigh-15930',
        warum='Echter Atem aus der Sammlung. Name: ein Mann seufzt. Die Aufnahme hat erst das Einatmen, dann das Ausatmen. Genommen ist nur das Ausatmen: Rauschen ohne Stimmton, setzt kräftig ein und wird über 1 s leiser, mit Tiefe vom Luftstoß am Mikrofon (nah). 1,05 s.',
        sicherheit='mittel')


def menge_raunt():
    o = stueck(lade('reaction-crowd-ooh-12245'), 0.12, 2.44)
    o2 = tempo(o, 0.90)[:, ::-1]
    g = tempo(mono(stueck(lade('reaction-crowd-gasp-01'), 0.08, 1.3)), 0.92)
    a = stueck(lade('reaction-audience-amazed-ooh-arena-14235'), 0.52, 3.0)
    x = schichte([(auf_spitze(o), 0.0, 0.0), (auf_spitze(o2), 0.06, -2.0), (auf_spitze(g), 0.0, -3.0), (auf_spitze(a), 0.0, -1.0)])
    x = hall(x, 1.6, 0.3, 'menge_raunt')
    x = blende(x[:int(2.55 * SR)], 0.0, 0.65)
    return x, dict(
        quelle='vidiq:reaction-crowd-ooh-12245 + vidiq:reaction-crowd-gasp-01 + vidiq:reaction-audience-amazed-ooh-arena-14235',
        schichten=['vidiq:reaction-crowd-ooh-12245 (eine Menge macht „oh“, zweimal: einmal 10 % tiefer und seitenverkehrt)',
                   'vidiq:reaction-crowd-gasp-01 (eine Gruppe schreckt auf)', 'vidiq:reaction-audience-amazed-ooh-arena-14235 (großes Publikum in einer Arena staunt, mit Hall)'],
        warum='Echte Stimmen aus der Sammlung, nichts gebaut. Keine einzelne Aufnahme klingt nach Tausenden. Darum vier Schichten: Aufschrecken, ein langes fallendes „oh“ vieler Stimmen und ein weites Arena-Publikum. Messung: Einsatz in 0,2 s, kein Wort, klingt über 2,5 s aus. Mit Hall für die Weite. Stereo.',
        sicherheit='mittel',
        hinweis='Ob es nach Tausenden klingt und erschrocken genug ist, kann nur das Ohr sagen.')


def schlacht_fern():
    L = 9.3
    n = int(L * SR)
    c = tempo(mono(lade('reaction-stadium-crowd-ambience-7288')), 0.8)
    bett = schleife(c, L, 0.6)
    bett = filt(bett, hp=100.0, lp=900.0, n=5, ring=True)             # fern: nur Tiefen und Mitten. Der Pfiff eines Zuschauers (hier bei 2,4 kHz) faellt damit weg.
    y = auf_pegel(weit(bett, 4.1, 0.8), 1.0)
    sp = spitze(y)
    # Rufe: fuenf verschiedene echte Aufnahmen, jede nur einmal. Alle tiefer abgespielt, dumpf und mit Hall: fern.
    rufe = (
        (blende(stueck(lade('reaction-angry-crowd-12514'), 0.20, 2.30), 0.15, 0.6), 0.90, 0.9, 0.25, -5.0),             # zornige Menge
        (blende(stueck(lade('reaction-team-victory-shout-in-unison-13280'), 0.0, 0.80), 0.005, 0.3), 0.84, 2.9, 0.62, -10.0),   # ein Mann, tief, kurz
        (blende(lade('reaction-triumphant-yell-duet-3674'), 0.0, 0.15), 0.88, 3.9, 0.74, -7.0),                         # zwei Maenner, rau
        (blende(lade('reaction-team-victory-shout-in-unison-1053'), 0.0, 0.1), 0.75, 5.5, 0.34, -9.0),                  # kurzer Ruf einer Gruppe
        (blende(stueck(lade('reaction-group-victory-whoop-0260'), 0.30, 2.60), 0.2, 0.7), 0.80, 6.9, 0.52, -6.0),       # viele Stimmen
    )
    for ruf, tp, start, lage, g in rufe:
        r = hall(filt(tempo(mono(ruf), tp), hp=120.0, lp=1400.0, n=2), 1.4, 0.5, 'ruf')
        ring_dazu(y, schwenk(auf_spitze(r), lage), start, g + db(sp))
    kl = mono(lade('foley-swords-clashing-12172'))
    for start, tp, lage, g in ((0.5, 0.82, 0.3, -9.0), (1.75, 1.0, 0.65, -8.0), (2.1, 1.18, 0.6, -11.0), (4.6, 0.9, 0.2, -9.0),
                               (5.0, 1.1, 0.35, -12.0), (7.4, 0.95, 0.75, -8.0), (8.3, 1.07, 0.5, -11.0)):
        k = hall(filt(tempo(kl, tp), hp=500.0, lp=5500.0, n=2), 1.2, 0.35, 'klinge')
        ring_dazu(y, schwenk(auf_spitze(k), lage), start, g + db(sp))
    for sid, start, lage, g in (('boom-cannon-fire-13978', 2.6, 0.35, -4.0), ('boom-cannon-fire-13977', 6.0, 0.62, -7.0)):
        k = filt(mono(blende(lade(sid), 0.0, 0.5)), hp=30.0, lp=260.0, n=2)
        ring_dazu(y, schwenk(auf_spitze(k), lage), start, g + db(sp))
    return y, dict(
        quelle='vidiq:reaction-stadium-crowd-ambience-7288 + vidiq:reaction-angry-crowd-12514 + vidiq:reaction-team-victory-shout-in-unison-13280 + vidiq:reaction-triumphant-yell-duet-3674 + vidiq:reaction-team-victory-shout-in-unison-1053 + vidiq:reaction-group-victory-whoop-0260 + vidiq:foley-swords-clashing-12172 + vidiq:boom-cannon-fire-13978 + vidiq:boom-cannon-fire-13977',
        schichten=['vidiq:reaction-stadium-crowd-ambience-7288 (große Menge, 20 % langsamer und tiefer, über 900 Hz steil abgeschnitten: fernes Getöse ohne Wörter)',
                   'vidiq:reaction-angry-crowd-12514 (zornige Menge ruft, bei 0,9 s; dieselbe Aufnahme wie in ruinen_glut_schlacht und klingen_rufe_nah)',
                   'vidiq:reaction-team-victory-shout-in-unison-13280 (ein Mann ruft tief, nur die ersten 0,8 s, bei 2,9 s, sehr leise)',
                   'vidiq:reaction-triumphant-yell-duet-3674 (zwei Männer rufen rau, bei 3,9 s)',
                   'vidiq:reaction-team-victory-shout-in-unison-1053 (kurzer Ruf einer Gruppe, bei 5,5 s)',
                   'vidiq:reaction-group-victory-whoop-0260 (viele Stimmen rufen lang, bei 6,9 s, läuft über die Naht)',
                   'vidiq:foley-swords-clashing-12172 (Klingen klirren, siebenmal in verschiedener Höhe, fern mit Hall)',
                   'vidiq:boom-cannon-fire-13978 und -13977 (je ein Kanonenschuss, nur die Tiefen unter 260 Hz)'],
        warum='Die Sammlung hat keine Schlacht. Darum geschichtet, alles aus der Sammlung: das Rauschen einer großen Menge als fernes Getöse, fünf Rufe aus fünf verschiedenen Aufnahmen (jede nur einmal, alle 10 bis 25 % tiefer abgespielt, dumpf, mit Hall), sieben Klingen, zwei dumpfe Kanonen. Vorher waren die drei Rufe dreimal dieselbe eine Stimme. Alle Stimmen sind echt und ohne Wörter. Kein Schmerzschrei: Die Namen sagen Rufen (shout, yell, whoop, angry crowd), nicht Schmerz. Stereo, 9,3 s, Naht gemessen.',
        sicherheit='niedrig',
        hinweis='Bitte anhören. Die Menge ist ein Stadion, vier der fünf Rufe stammen aus Jubel-Aufnahmen. Tiefer, dumpf und fern ist das ein Getöse mit Rufen. Ob es nach Schlacht klingt und nicht nach Fußball, kann nur das Ohr sagen. Für den Mischer: H04 und I01 liegen hintereinander und beginnen beide am Anfang der Schleife. Den zweiten Einsatz besser an einer anderen Stelle der Schleife beginnen (zum Beispiel 4,5 s später), sonst hört man zweimal dieselbe Folge.')


def schritte_stein_schnell():
    x = mono(stueck(lade('foley-footsteps-on-dry-concrete-run-15445'), 0.0, 2.50))
    x = blende(x, 0.0, 0.03)
    return x, dict(
        quelle='vidiq:foley-footsteps-on-dry-concrete-run-15445',
        warum='Name: Rennen auf trockenem Beton. Messung: 9 harte, kurze Schritte im festen Abstand von 0,28 s (3,6 je Sekunde: Rennen), jeder klingt in 0,1 s aus, nah und trocken. 2,5 s. Für zwei Läufer legt der Mischer ein zweites Paar dazu (Variante zwei_paar).',
        sicherheit='hoch')



def knie_schutt():
    s = lade('foley-shoes-on-gravel-0602')
    a = tempo(mono(blende(stueck(s, 1.815, 2.085), 0.003, 0.08)), 0.85)   # vierter Tritt, 15 % langsamer: schwerer, dumpfer
    b = tempo(mono(blende(stueck(s, 2.415, 2.675), 0.003, 0.08)), 0.78)   # fuenfter Tritt, 22 % langsamer
    x = schichte([(auf_spitze(a), 0.0, 0.0), (auf_spitze(b), 0.20, -2.0)])
    x = blende(filt(x, hp=60.0, lp=3000.0, n=2), 0.0, 0.22)
    return x, dict(
        quelle='vidiq:foley-shoes-on-gravel-0602',
        schichten=['vidiq:foley-shoes-on-gravel-0602 (zwei einzelne Tritte auf Kies als zwei Knie, 0,2 s nacheinander, 15 und 22 % langsamer abgespielt, der zweite leiser)'],
        warum='Ein Knie auf Schutt hat die Sammlung nicht (Suche ohne Treffer). Ein Tritt auf Kies ist dasselbe Geräusch: etwas Schweres setzt auf lose Steine auf. Messung: zweimal ein Knirschen von 0,3 s, die Kraft liegt zwischen 80 Hz und 2,5 kHz (Schwerpunkt 540 Hz), kein tiefer Bums: Auf einem kleinen Lautsprecher fehlen nur 1,4 dB. Langsamer abgespielt wird es schwerer, über 3 kHz ist gedämpft (leise, kein Sturz). 0,53 s.',
        sicherheit='mittel',
        hinweis='Dieselbe Aufnahme wie schritte_geroell_langsam, aber zwei andere Tritte und tiefer abgespielt. Vorher war hier foley-footsteps-on-gravel-7171 (92 % der Kraft unter 150 Hz, am Handy fast weg).')


def zettel_brennt():
    x = mono(stueck(lade('nature-fire-crackling-7320'), 2.0, 3.05))
    x = filt(zaehme(filt(x, hp=1500.0, n=2), 0.45), hp=1000.0, n=2)
    x = blende(x, 0.08, 0.3)
    return x, dict(
        quelle='vidiq:nature-fire-crackling-7320',
        warum='Brennendes Papier hat die Sammlung nicht. Genommen ist das Knistern eines Feuers, aber nur der helle Teil über 1500 Hz: Das tiefe Brausen eines großen Feuers ist weg, es bleibt feines, dichtes Knacken. Schwillt kurz an (der Zettel fängt Feuer). 1,05 s. Anderer Ausschnitt als bei feuer_prasselt_nah.',
        sicherheit='mittel')


def arena_publikum():
    L = 9.2
    n = int(L * SR)
    a = tempo(mono(lade('reaction-stadium-crowd-ambience-7288')), 0.86)
    a = filt(a, lp=3000.0, n=4)                                      # weit weg; duenne Pfeiftoene ueber 4 kHz fallen weg
    # Der Pfiff eines Zuschauers (im Original 2,4 bis 3,7 s bei 3 kHz, hier 2,6 kHz): in diesem Fenster nur die Tiefen
    t = np.arange(a.shape[0]) / SR
    fenster = np.clip((t - 2.6) / 0.15, 0, 1) * np.clip((4.5 - t) / 0.15, 0, 1)
    a = a * (1 - fenster[:, None]) + filt(a, lp=1300.0, n=6) * fenster[:, None]
    b = ebne(tempo(mono(lade('reaction-crowd-cheering-and-clapping-together-14414')), 0.86))
    m = min(a.shape[0], b.shape[0])
    a, b = auf_pegel(a[:m], 1.0), auf_pegel(b[:m], lin(-3.0))
    menge = np.stack([a[:, 0] + 0.5 * b[:, 0], 0.5 * a[:, 0] + b[:, 0]], axis=1)
    menge = schleife(menge, L, 0.3)
    menge = hall(filt(menge, hp=120.0, lp=6000.0, n=3, ring=True), 2.0, 0.3, 'arena', ring=True)   # das tiefe Rumpeln der Aufnahme ab 3 s ist weg
    y = auf_pegel(menge, 1.0)
    w = lade('nature-fountain-water-splash-12653')
    wasser = schleife(kette([stueck(w, 0.0, 7.9), stueck(w, 1.0, 3.4)], 0.5), L, 0.4)
    y += auf_pegel(filt(wasser, hp=700.0, n=2, ring=True), lin(-13.0))
    f = tempo(mono(lade('foley-tent-canvas-flapping-in-a-snowstorm-16530')), 0.88)
    fahnen = schleife(f, L, 0.35)
    y += auf_pegel(weit(filt(fahnen, hp=250.0, lp=2500.0, n=2, ring=True), 2.9, 0.85), lin(-15.0))
    return y, dict(
        quelle='vidiq:reaction-stadium-crowd-ambience-7288 + vidiq:reaction-crowd-cheering-and-clapping-together-14414 + vidiq:nature-fountain-water-splash-12653 + vidiq:foley-tent-canvas-flapping-in-a-snowstorm-16530',
        schichten=['vidiq:reaction-stadium-crowd-ambience-7288 (großes Stadion-Publikum, 14 % langsamer; der Pfiff eines Zuschauers ist herausgefiltert)',
                   'vidiq:reaction-crowd-cheering-and-clapping-together-14414 (Menge jubelt und klatscht, 14 % langsamer, Pegel geebnet)',
                   'vidiq:nature-fountain-water-splash-12653 (Wasser plätschert, leise)', 'vidiq:foley-tent-canvas-flapping-in-a-snowstorm-16530 (Stoff schlägt im Wind: die Fahnen, leise)'],
        warum='Echte Stimmen aus der Sammlung. Messung: beide Menge-Aufnahmen sind dichtes, breites Rauschen vieler Stimmen ohne einzelne Wörter. Zusammen mit Hall (2 s) klingt es weit. Darunter leise plätscherndes Wasser und schlagender Stoff. Stereo, 9,2 s, Naht gemessen.',
        sicherheit='mittel',
        hinweis='In der zweiten Aufnahme wird auch geklatscht.')


TOENE = [krug_schwappt, klippe_abend, wisch_welle, stoff_tupfer, raeuber_schrecken, windboe_brandung, muenzen_holz, stoff_wischt,
         maenner_murmeln_drohend, lichtung, wisch_klinge, flammen_auflodern, schritte_schwer_griff, schiff_gross_knarren, schritte_gras,
         crew_jubel_klein, feuer_prasselt_nah, whitebeard_ton, schritt_riese_beben, mantel_schwingt, luft_wusch_flug, crew_stimmen_fern,
         wisch_wolke, crew_am_feuer, tuer_knarrt_leise, rucksack_packen, meer_abend_wind, hut_flattert, stoff_perlenkette,
         schritte_geroell_langsam, hut_boden_tupfer, atem_tief_aus, menge_raunt, schlacht_fern, schritte_stein_schnell, knie_schutt,
         zettel_brennt, arena_publikum]


# ================================================================ Ablauf
def main():
    bedarf = {t['sound_id']: t for t in json.load(open(BEDARF, encoding='utf-8'))['toene']}
    nur = set(sys.argv[1:])
    alt = {}
    if os.path.exists(KATALOG):
        alt = {e['sound_id']: e for e in json.load(open(KATALOG, encoding='utf-8')).get('toene', [])}
    eintraege = []
    for bau in TOENE:
        sid = bau.__name__
        if nur and sid not in nur:
            if sid in alt:
                eintraege.append(alt[sid])
            continue
        b = bedarf[sid]
        x, info = bau()
        ist_schleife = bool(b['schleife'])
        if not ist_schleife:
            x = kuerze_anfang(x)
            k = min(x.shape[0], int(0.03 * SR))                      # kurze Ausblende am Ende, falls noch keine da ist
            if spitze(x[-k:]) > spitze(x) * lin(-30.0):
                x = blende(x, 0.0, 0.03)
        x = auf_spitze(x, lin(SPITZE_DB))
        pfad = os.path.join(SFX, sid + '.wav')
        schreibe(pfad, x)
        dauer = x.shape[0] / SR
        e = {
            'sound_id': sid,
            'datei': 'ton/sfx/%s.wav' % sid,
            'quelle': info['quelle'],
            'dauer_s': round(dauer, 3),
            'schleife': ist_schleife,
            'spitze_dbfs': round(db(spitze(x)), 2),
            'rms_dbfs': round(db(pegel(x)), 2),
            'warum_passt_es': info['warum'],
            'sicherheit': info['sicherheit'],
        }
        if info.get('hinweis'):
            e['hinweis'] = info['hinweis']
        if info.get('schichten'):
            e['schichten'] = info['schichten']
        e['messung'] = messe(x, ist_schleife)
        e['gefordert_dauer_s'] = b['dauer_s']
        eintraege.append(e)
        hinweis = ''
        if dauer < b['dauer_s'] - 1e-6:
            hinweis = '  ZU KURZ (gefordert %.2f s)' % b['dauer_s']
        print('%-26s %6.2f s  Spitze %6.2f  RMS %6.2f  Beginn %s ms  %s%s' % (
            sid, dauer, e['spitze_dbfs'], e['rms_dbfs'], e['messung']['beginn_ms'], 'Stereo' if e['messung']['kanaele'] == 2 else 'Mono',
            hinweis + ('' if not ist_schleife else '  Naht ohne Sprung: %s' % e['messung']['naht']['kein_sprung'])))
    katalog = {
        'film': 'aceleben01',
        'gruppe': 6,
        'skript': SKRIPT,
        'hinweise': [
            'Alle Dateien: 48 kHz, 24 Bit, Spitze -3 dBFS, Stille am Anfang entfernt, kurze Ausblende am Ende.',
            'Quelle vidiq:<Name> = Treffer aus der kostenlosen vidIQ-Sammlung. Das unveränderte Original liegt in ton/sfx/original/<Name>.wav.',
            'Quelle erzeugt:<Skript> = mit numpy gebaut. Mehrere Quellen sind mit + verbunden, die Schichten stehen einzeln dabei.',
            'Stimmen von Menschen sind nie gebaut. Sie kommen immer aus der Sammlung.',
            'Niemand hat die Töne gehört. Geprüft wurde mit Messungen und mit Bildern des Klangs (Spektrogramm). Jeder Ton muss vor dem Versand einmal angehört werden.',
            'Schleifen sind mindestens 1 s länger als gefordert, weil der Mischer die Naht noch einmal überblendet. Die Naht ist gemessen (kein Sprung).',
            'Ereignisse sind höchstens dauer_s * 1,25 + 0,10 s lang. Der Mischer kürzt sonst.',
            'Stand: nachgebessert nach der Prüfung. 17 Töne sind neu gebaut, 21 sind Byte für Byte gleich geblieben. Wer einen Mix mit den alten Dateien hat (zum Beispiel Teil 1), muss neu mischen.',
        ],
        'toene': eintraege,
    }
    with open(KATALOG, 'w', encoding='utf-8') as f:
        json.dump(katalog, f, ensure_ascii=False, indent=1)
        f.write('\n')
    print('Katalog: %s (%d Töne)' % (os.path.relpath(KATALOG, PROJEKT), len(eintraege)))


if __name__ == '__main__':
    main()
