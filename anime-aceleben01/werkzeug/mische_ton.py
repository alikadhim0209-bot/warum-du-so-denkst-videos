#!/usr/bin/env python3
"""Mischt den Ton von aceleben01: Stimme + Geraeusche (+ Musik) zu einer fertigen Spur je Teil.

Aufruf (aus anime-aceleben01/, beliebig oft):
    python3 werkzeug/mische_ton.py --teil 1|2|3|alle [--ohne-musik] [--ohne-probe] [--streng] [--spuren]
    (nur zum Erproben: --sfx <Ordner>  --musik <Ordner>  --aus <Ordner>)

Liest   ../anime_tusche_plus/code/film/aceleben01/daten/zeiten.json   Zeiten je Satz und Wort (Filmzeit)
        ton/tonplan.json                                             Eintraege: Szene, Satz, Wort, Versatz, sound_id, Art, Pegel ...
        ton/sfx/<sound_id>.wav                                       die Geraeusche (auch .mp3 .ogg .flac .m4a)
        ton/sfx/<sound_id>__<variante>.wav                           eine fertige Variante (sonst baut das Werkzeug sie selbst)
        ton/stimme.wav  (sonst ton/stimme_teil<N>.wav)               die Stimme, mono, beginnt bei Filmsekunde 0
        ton/musik/teil<N>.wav oder .mp3                              die Musik je Teil (darf fehlen)
        BAUPLAN.md                                                   Satzbereiche je Szene -> ton/szenen.json
Schreibt ton/mix_teil<N>.wav        Stereo, 48 kHz, 24 bit, genau so lang wie die Bilder des Teils
         ton/mix_gesamt.wav         nur bei --teil alle: der lange Film
         ton/mix_bericht_teil<N>.md jeder gesetzte Ton, fehlende Toene, Messwerte, Pruefungen
         ton/mix_teil<N>_probe.mp3  zum Anhoeren
Es wird nichts erzeugt, was Guthaben kostet: nur Lesen, Rechnen, Schreiben. Braucht numpy und ffmpeg/ffprobe.
Zwei Laeufe mit denselben Eingaben geben dieselben Bytes (kein Zufall, kein Datum in den Dateien).

Bindende Werte (Heft 03, 10.3, und tonliste.md "Pegel"):
- Gesamtpegel -14 LUFS, echte Spitzen hoechstens -1 dBFS.
- Die Stimme steht immer vorn. Raumtoene beim Sprechen -5 dB, Ereignisse -3 dB (weich ein und aus, nach den Wortzeiten).
- Alle Geraeusche zusammen nie lauter als Stimme -6 dB.
- Blenden mindestens 30 ms. Ein Geraeusch ueber die Szenengrenze klingt in 0,4 s aus.
- Ein Ton beginnt am Wortanfang plus Versatz. Schleifen laufen bis zum Ende von bis_satz und blenden aus.
- Musik 21 bis 25 LU unter der Stimme beim Sprechen, in Sprechpausen 6 dB lauter.
- Fluestersaetze (12, 17, 38, 42, 95): kein lauter Ton, Musik am unteren Rand. Der Deckel gilt nur im Satz selbst:
  Ein Ton, der vorher beginnt, bleibt dort auf seinem Plan-Pegel und geht erst zum Satzanfang weich herunter.
- Jeder Eintrag des Plans wird abgehakt. Fehlt eine Datei oder entfaellt ein Eintrag, ist die Spur nicht fertig.
- lautstaerke_db im Tonplan = Abstand zur Stimme. Gemessen wird die Stimme (nur gesprochene Stellen) und jeder Ton selbst.

So misst das Werkzeug:
- Lautheit nach ITU-R BS.1770 (K-Gewichtung, 400-ms-Bloecke, Tore bei -70 LUFS und -10 LU), in numpy nachgebaut.
  Alles wird als Stereo gemessen, so wie es in der Mischung liegt (die Stimme liegt gleich laut auf beiden Kanaelen).
- Raumton (Schleife): Lautheit ueber die ganze Schleife. Ereignis: lautestes 400-ms-Fenster (kurze Toene: ueber ihre Laenge).
- Echte Spitze: vierfach ueberabgetastet.
"""
import argparse
import hashlib
import json
import math
import os
import re
import subprocess
import sys
import wave

import numpy as np

# ---------------------------------------------------------------- Pfade
HIER = os.path.dirname(os.path.abspath(__file__))
PROJEKT = os.path.dirname(HIER)                                   # anime-aceleben01
WURZEL = os.path.dirname(PROJEKT)
TON = os.path.join(PROJEKT, 'ton')
DATEN = os.path.join(WURZEL, 'anime_tusche_plus', 'code', 'film', 'aceleben01', 'daten')
ZEITEN = os.path.join(DATEN, 'zeiten.json')
TONPLAN = os.path.join(TON, 'tonplan.json')
MUSIKPLAN = os.path.join(TON, 'musikplan.json')
BAUPLAN = os.path.join(PROJEKT, 'BAUPLAN.md')
SZENEN = os.path.join(TON, 'szenen.json')
STIMME_BERICHT = os.path.join(TON, 'stimme_bericht.md')

# ---------------------------------------------------------------- feste Werte
RATE = 48000
FPS = 30
BILD = RATE // FPS                    # 1600 Abtastwerte je Bild
BITS = 24

ZIEL_LUFS = -14.0                     # Gesamtpegel (Heft 03, 10.3)
LUFS_TOLERANZ = 0.1                   # so genau muss die fertige Spur treffen
SPITZE_MAX_DB = -1.0                  # echte Spitze hoechstens
SPITZE_DECKEL_DB = -1.2               # darauf arbeitet der Begrenzer (0,2 dB Reserve)

ABSENKUNG_DB = {'atmo': -5.0, 'ereignis': -3.0, 'figur': -3.0, 'uebergang': -3.0}   # beim Sprechen
SPRECH_LUECKE = 0.20                  # s: kuerzere Luecken zwischen Woertern zaehlen als Sprechen
SPRECH_VOR = 0.10                     # s: so frueh vor dem Wort beginnt das Absenken (beim Wort ist es unten)
SPRECH_NACH = 0.20                    # s: so lang dauert das Zurueckkommen nach dem Wort

SUMME_MAX_DB = -6.0                   # alle Geraeusche zusammen: hoechstens Stimme -6 dB
SUMME_RESERVE_DB = 0.5                # die Mischung haelt etwas mehr Abstand als verlangt
WAECHTER_BODEN_DB = -18.0             # ein leises Fenster der Stimme zaehlt mindestens so (zum Stimm-Pegel)
WORT_BODEN_DB = -30.0                 # ein Wort, das leiser klingt als so (zum Stimm-Pegel), gilt als nicht messbar

BLENDE_MIN = 0.030                    # s, jede Blende ist mindestens so lang
AUSKLANG = 0.40                       # s, Geraeusch ueber die Szenengrenze, Ende eines Kurzteils, Ende einer Schleife
ATMO_EIN = 0.40                       # s, eine neue Atmo blendet so lang ein (kreuzt mit der alten)
NACHBAR_AUS = 0.40                    # s, ein frueherer Ton weicht dem naechsten Ton an einem anderen Wort (klingt aus)
WORT_NACHKLANG = 0.10                 # s, das letzte Wort klingt mindestens so lang nach, bevor das Ende ausblendet
VORLAUF = BLENDE_MIN                  # s Ton vor dem hoerbaren Anfang eines Ereignisses (dort liegt die Blende)
EINSATZ_DB = -45.0                    # zum Spitzenwert der Datei: ab da gilt ein Ton als hoerbar begonnen
AUSSATZ_DB = -55.0                    # ... und bis dahin als noch hoerbar
DAUER_SPIEL = (1.25, 0.10)            # ein Ereignis darf dauer_s * 1,25 + 0,10 s lang sein, sonst wird es gekuerzt
GEWINN_MAX_DB = 36.0                  # mehr wird kein Ton verstaerkt (sonst hoert man nur Rauschen)
SCHLEIFE_KREUZ = 1.0                  # s, Naht einer Schleife (hoechstens ein Viertel der Datei)

MUSIK_UNTER = (21.0, 25.0)            # LU unter der Stimme beim Sprechen
MUSIK_MITTE = 23.0
MUSIK_PAUSE_DB = 6.0                  # in Sprechpausen lauter
MUSIK_LUECKE = 0.35                   # s: erst laengere Luecken zaehlen fuer die Musik als Pause
MUSIK_VOR = 0.25                      # s: so frueh vor dem Wort geht die Musik herunter
MUSIK_NACH = 0.45                     # s: so lang braucht sie nach dem Wort wieder hinauf
MUSIK_REITER_MAX_DB = 8.0             # so weit zieht der Pegelreiter die Musik in den Rahmen 21 bis 25 LU
RAND_RAMPE = 0.30                     # s, Uebergang in die Fluesterstellen

FLUESTER = [12, 17, 38, 42, 95]
FLUESTER_DECKEL_DB = -22.0            # lauter ist kein Ton in einem Fluestersatz (Stufe "Effekt leise")
FLUESTER_SUMME_MAX_DB = -20.0         # alle Geraeusche zusammen im Fluestersatz (mehrere leise Toene duerfen sich addieren)
STIMME_ANNAHME_LUFS = -18.0           # nur wenn die Stimme fehlt: so laut waere sie (mono -21 LUFS, auf zwei Kanaelen)

TEILE = [{'teil': 1, 'von_satz': 1, 'bis_satz': 44}, {'teil': 2, 'von_satz': 45, 'bis_satz': 88},
         {'teil': 3, 'von_satz': 89, 'bis_satz': 133}]
ENDUNGEN = ('.wav', '.mp3', '.ogg', '.flac', '.m4a')


class Abbruch(Exception):
    pass


WARNUNGEN = []


def warne(text):
    """Laut warnen: sofort auf die Fehlerausgabe, dazu in den Bericht."""
    WARNUNGEN.append(text)
    sys.stderr.write('!!! ' + text + '\n')
    sys.stderr.flush()


def db(wert):
    return 20.0 * math.log10(max(float(wert), 1e-15))


def lin(wert_db):
    return 10.0 ** (wert_db / 20.0)


def runde_js(x):
    """Wie Math.round im Motor (0,5 rundet auf)."""
    return int(math.floor(x + 0.5))


def uhr(s):
    return '%d:%05.2f' % (int(s // 60), s - 60 * int(s // 60))


# ================================================================ Zeiten (wie motor/zeit.js)
def nur_wort(w):
    return re.sub(r'[^a-z0-9äöüß]', '', str(w).lower())


class Zeiten:
    def __init__(self, pfad):
        with open(pfad, encoding='utf8') as f:
            z = json.load(f)
        self.saetze = z['saetze']
        self.nach_nr = {}
        for s in self.saetze:
            ws = s.get('woerter') or []
            # Wortzeiten relativ zum Satz? Dann in Filmzeit umrechnen (wie setzeZeiten in zeit.js).
            if ws and s['start'] > 0.5 and max(w['e'] for w in ws) <= s['ende'] - s['start'] + 0.05:
                for w in ws:
                    w['s'] += s['start']
                    w['e'] += s['start']
            s['woerter'] = ws
            self.nach_nr[int(s['nr'])] = s
        self.dauer = float(z.get('dauer') or (self.saetze[-1]['ende'] if self.saetze else 0.0))
        self.echt_bis = int(z.get('echt_bis') or (0 if z.get('geschaetzt') else len(self.saetze)))
        self.anzahl = len(self.saetze)
        self.bilder = int(math.ceil(round(self.dauer * FPS, 6)))

    def satz(self, nr):
        s = self.nach_nr.get(int(nr))
        if s:
            return s
        if int(nr) > self.anzahl:
            return {'nr': int(nr), 'text': '', 'start': self.dauer, 'ende': self.dauer, 'woerter': []}
        raise Abbruch('Satz %s gibt es nicht' % nr)

    def wort_info(self, nr, text, k=1):
        """Wie wortInfo in zeit.js: Wortanfang genuegt, Gross/Klein egal. -> (Wort, gefunden)"""
        ziel, s = nur_wort(text), self.satz(nr)
        n = 0
        for w in s['woerter']:
            if nur_wort(w['w']).startswith(ziel):
                n += 1
                if n == k:
                    return w, True
        for w in s['woerter']:
            if ziel in nur_wort(w['w']):
                return w, True
        return {'w': text, 's': s['start'], 'e': s['start'] + 0.3}, False

    def woerter(self, von, bis):
        aus = []
        for nr in range(von, bis + 1):
            aus.extend(self.satz(nr)['woerter'])
        return aus


def spannen_aus_woertern(woerter, luecke):
    """Woerter zu Sprechspannen zusammenfassen: Luecken bis `luecke` Sekunden gehoeren dazu."""
    aus = []
    for w in sorted(woerter, key=lambda w: w['s']):
        if aus and w['s'] - aus[-1][1] <= luecke:
            aus[-1][1] = max(aus[-1][1], w['e'])
        else:
            aus.append([w['s'], w['e']])
    return [(a, b) for a, b in aus]


# ================================================================ Szenen (aus BAUPLAN.md)
def lies_szenen(tonplan, schreiben=True):
    """Satzbereiche je Szene. Quelle ist BAUPLAN.md (Abschnitt 5). Die Tabelle wird nach ton/szenen.json geschrieben."""
    szenen, quelle = [], None
    if os.path.exists(BAUPLAN):
        muster = re.compile(r'^\|\s*([A-Z]\d{2})\s*\|\s*(\d+)(?:\s*[–-]\s*(\d+))?\s*·')
        with open(BAUPLAN, encoding='utf8') as f:
            for zeile in f:
                m = muster.match(zeile)
                if m:
                    von = int(m.group(2))
                    szenen.append({'szene': m.group(1), 'von_satz': von, 'bis_satz': int(m.group(3) or von)})
        quelle = 'BAUPLAN.md, Abschnitt 5 (Szenen)'
    if not szenen and os.path.exists(SZENEN):
        with open(SZENEN, encoding='utf8') as f:
            szenen = [{k: s[k] for k in ('szene', 'von_satz', 'bis_satz')} for s in json.load(f)['szenen']]
        quelle = 'ton/szenen.json'
        schreiben = False
    if not szenen:
        szenen = [{k: s[k] for k in ('szene', 'von_satz', 'bis_satz')} for s in tonplan.get('szenen', [])]
        quelle = 'ton/tonplan.json (szenen)'
        schreiben = False
    if not szenen:
        raise Abbruch('Keine Szenengrenzen gefunden (BAUPLAN.md, ton/szenen.json, tonplan.json)')
    erwartet = 1
    for s in szenen:
        if s['von_satz'] != erwartet or s['bis_satz'] < s['von_satz']:
            raise Abbruch('Szenen sind nicht lueckenlos: %s beginnt bei Satz %d, erwartet %d' % (s['szene'], s['von_satz'], erwartet))
        erwartet = s['bis_satz'] + 1
    plan = {s['szene']: (s['von_satz'], s['bis_satz']) for s in tonplan.get('szenen', [])}
    for s in szenen:
        if s['szene'] in plan and plan[s['szene']] != (s['von_satz'], s['bis_satz']):
            warne('Szene %s: BAUPLAN.md sagt Saetze %d bis %d, tonplan.json sagt %d bis %d. Es gilt BAUPLAN.md.'
                  % (s['szene'], s['von_satz'], s['bis_satz'], plan[s['szene']][0], plan[s['szene']][1]))
    if schreiben:
        inhalt = json.dumps({'film': 'aceleben01', 'quelle': quelle + '. Geschrieben von werkzeug/mische_ton.py.',
                             'szenen': szenen}, ensure_ascii=False, indent=1) + '\n'
        alt = None
        if os.path.exists(SZENEN):
            with open(SZENEN, encoding='utf8') as f:
                alt = f.read()
        if alt != inhalt:
            with open(SZENEN, 'w', encoding='utf8') as f:
                f.write(inhalt)
    return szenen, quelle


# ================================================================ Ton lesen und schreiben
def ffprobe(pfad):
    aus = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a:0', '-show_entries',
                          'stream=sample_rate,channels', '-of', 'json', pfad], capture_output=True, text=True)
    if aus.returncode != 0:
        raise Abbruch('ffprobe kann %s nicht lesen: %s' % (pfad, aus.stderr.strip()[:200]))
    st = (json.loads(aus.stdout).get('streams') or [None])[0]
    if not st:
        raise Abbruch('%s hat keine Tonspur' % pfad)
    return int(st['sample_rate']), int(st['channels'])


_GELESEN = {}


def lade_audio(pfad):
    """Datei -> float64, Form (n, 2), 48 kHz. Mono liegt gleich auf beiden Kanaelen."""
    if pfad in _GELESEN:
        return _GELESEN[pfad]
    rate, kanaele = ffprobe(pfad)
    befehl = ['ffmpeg', '-v', 'error', '-nostdin', '-i', pfad, '-map', '0:a:0', '-vn']
    if kanaele > 2:
        befehl += ['-ac', '2']
        kanaele = 2
    if rate != RATE:
        befehl += ['-ar', str(RATE)]
    befehl += ['-f', 'f32le', '-acodec', 'pcm_f32le', '-']
    aus = subprocess.run(befehl, capture_output=True)
    if aus.returncode != 0:
        raise Abbruch('ffmpeg kann %s nicht lesen: %s' % (pfad, aus.stderr.decode('utf8', 'replace').strip()[:200]))
    x = np.frombuffer(aus.stdout, dtype='<f4').astype(np.float64)
    x = x[:len(x) - len(x) % kanaele].reshape(-1, kanaele)
    if kanaele == 1:
        x = np.repeat(x, 2, axis=1)
    x = np.ascontiguousarray(x)
    _GELESEN[pfad] = x
    return x


def schreibe_wav(pfad, y):
    """float (n, 2) -> WAV, Stereo, 48 kHz, 24 bit. Gibt (Pruefsumme, groesster Betrag als ganze Zahl) zurueck."""
    ganz = np.clip(np.rint(y * 8388607.0), -8388608, 8388607).astype('<i4')
    roh = ganz.reshape(-1).view(np.uint8).reshape(-1, 4)[:, :3].tobytes()
    with wave.open(pfad, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(3)
        w.setframerate(RATE)
        w.writeframes(roh)
    with open(pfad, 'rb') as f:
        summe = hashlib.sha256(f.read()).hexdigest()
    return summe, int(np.abs(ganz).max()) if len(ganz) else 0


def schreibe_mp3(wav, mp3):
    aus = subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-y', '-fflags', '+bitexact', '-i', wav, '-map_metadata', '-1',
                          '-flags:a', '+bitexact', '-codec:a', 'libmp3lame', '-b:a', '192k', '-write_xing', '0', '-id3v2_version', '0',
                          mp3], capture_output=True, text=True)
    if aus.returncode != 0:
        warne('Probe-MP3 nicht geschrieben: %s' % aus.stderr.strip()[:200])
        return False
    return True


def ffmpeg_messung(wav):
    """Gegenmessung mit ffmpeg ebur128 -> (LUFS, echte Spitze dBFS) oder (None, None)."""
    aus = subprocess.run(['ffmpeg', '-v', 'info', '-nostdin', '-i', wav, '-af', 'ebur128=peak=true:framelog=quiet', '-f', 'null', '-'],
                         capture_output=True, text=True)
    text = aus.stderr[aus.stderr.rfind('Summary:'):] if 'Summary:' in aus.stderr else ''
    m1 = re.search(r'I:\s*(-?[\d.]+)\s*LUFS', text)
    m2 = re.search(r'Peak:\s*(-?[\d.]+|-inf)\s*dBFS', text)
    return (float(m1.group(1)) if m1 else None, float(m2.group(1)) if m2 and m2.group(1) != '-inf' else None)


# ================================================================ Messen (ITU-R BS.1770)
_K_LAENGE = 8192
_FFT = 1 << 16
_K_SPEKTRUM = None


def _k_spektrum():
    """K-Gewichtung fuer 48 kHz: Hoehen-Anhebung + Hochpass (zwei Biquads). Als Impulsantwort, dann als Spektrum."""
    global _K_SPEKTRUM
    if _K_SPEKTRUM is None:
        h = [0.0] * _K_LAENGE
        h[0] = 1.0
        for b, a in (((1.53512485958697, -2.69169618940638, 1.19839281085285), (-1.69065929318241, 0.73248077421585)),
                     ((1.0, -2.0, 1.0), (-1.99004745483398, 0.99007225036621))):
            x1 = x2 = y1 = y2 = 0.0
            for i in range(_K_LAENGE):
                x0 = h[i]
                y0 = b[0] * x0 + b[1] * x1 + b[2] * x2 - a[0] * y1 - a[1] * y2
                x2, x1, y2, y1 = x1, x0, y1, y0
                h[i] = y0
        _K_SPEKTRUM = np.fft.rfft(np.array(h), _FFT)
    return _K_SPEKTRUM


def k_gewichtet(x):
    """K-gewichtetes Signal, gleiche Form wie x. Faltung in Stuecken ueber die FFT (kein scipy noetig)."""
    spektrum = _k_spektrum()
    x = np.asarray(x, dtype=np.float64)
    eins = x.ndim == 1
    if eins:
        x = x[:, None]
    n = x.shape[0]
    schritt = _FFT - _K_LAENGE + 1
    y = np.zeros((n + _K_LAENGE, x.shape[1]))
    for c in range(x.shape[1]):
        for p in range(0, n, schritt):
            stueck = x[p:p + schritt, c]
            if not stueck.any():
                continue
            teil = np.fft.irfft(np.fft.rfft(stueck, _FFT) * spektrum, _FFT)
            m = min(len(stueck) + _K_LAENGE - 1, y.shape[0] - p)
            y[p:p + m, c] += teil[:m]
    y = y[:n]
    return y[:, 0] if eins else y


def lu(leistung):
    return -0.691 + 10.0 * math.log10(max(float(leistung), 1e-30))


def lu_feld(leistung):
    return -0.691 + 10.0 * np.log10(np.maximum(leistung, 1e-30))


def leistung_summe(k):
    """Laufende Summe der Leistung beider Kanaele (fuer schnelle Fenster)."""
    q = (k * k).sum(axis=1) if k.ndim == 2 else k * k
    return np.concatenate(([0.0], np.cumsum(q)))


def fenster_leistung(summe, starts, laenge):
    return (summe[starts + laenge] - summe[starts]) / float(laenge)


def lufs_integriert(k, spannen=None, summe=None):
    """Lautheit ueber alles (LUFS) mit beiden Toren. spannen = [(von, bis)] in Abtastwerten: nur Bloecke ganz darin."""
    n = k.shape[0]
    if summe is None:
        summe = leistung_summe(k)
    fenster, schritt = int(0.4 * RATE), int(0.1 * RATE)
    if n < fenster:
        return lu(summe[n] / n) if n and summe[n] > 0 else None
    starts = np.arange(0, n - fenster + 1, schritt)
    if spannen is not None:
        gut = np.zeros(len(starts), dtype=bool)
        for a, b in spannen:
            gut |= (starts >= a) & (starts + fenster <= b)
        starts = starts[gut]
        if not len(starts):
            return None
    z = fenster_leistung(summe, starts, fenster)
    z = z[lu_feld(z) > -70.0]
    if not len(z):
        return None
    z = z[lu_feld(z) > lu(z.mean()) - 10.0]
    return lu(z.mean()) if len(z) else None


def lufs_lautestes_fenster(k):
    """Lautestes 400-ms-Fenster (Schritt 10 ms). Kuerzere Toene: Lautheit ueber ihre ganze Laenge."""
    n = k.shape[0]
    summe = leistung_summe(k)
    fenster = int(0.4 * RATE)
    if n <= fenster:
        return lu(summe[n] / n) if n and summe[n] > 0 else None
    starts = np.arange(0, n - fenster + 1, 480)
    return lu(fenster_leistung(summe, starts, fenster).max())


# ---------------------------------------------------------------- echte Spitze (vierfach ueberabgetastet)
_UEBER = None


def _ueber_filter():
    global _UEBER
    if _UEBER is None:
        seite = 16
        n = np.arange(-4 * seite, 4 * seite)
        h = np.sinc(n / 4.0) * np.kaiser(len(n) + 1, 9.0)[:-1]
        _UEBER = [h[p::4].copy() for p in (1, 2, 3)], seite          # Phase p: h[4j + p], j = -seite … seite - 1
    return _UEBER


def spitzen_huelle(x):
    """Je Abtastwert der groesste Betrag beider Kanaele, auch zwischen den Abtastwerten (4 Stuetzstellen)."""
    phasen, seite = _ueber_filter()
    n = x.shape[0]
    p = np.abs(x).max(axis=1)
    for c in range(x.shape[1]):
        for g in phasen:
            y = np.convolve(x[:, c], g)[seite:seite + n]
            np.maximum(p, np.abs(y), out=p)
    return p


def gleit_min(a, halb):
    if halb <= 0:
        return a.copy()
    rand = np.concatenate((np.full(halb, a[0]), a, np.full(halb, a[-1])))
    return np.lib.stride_tricks.sliding_window_view(rand, 2 * halb + 1).min(axis=1)


def gleit_max(a, halb):
    return -gleit_min(-a, halb)


def gleit_mittel(a, halb):
    if halb <= 0:
        return a.copy()
    rand = np.concatenate((np.full(halb, a[0]), a, np.full(halb, a[-1])))
    s = np.concatenate(([0.0], np.cumsum(rand)))
    return (s[2 * halb + 1:] - s[:-(2 * halb + 1)]) / (2 * halb + 1.0)


def begrenze(x, deckel_db):
    """Begrenzer mit Vorschau: haelt die echte Spitze unter dem Deckel. -> (y, Gewinn je Abtastwert in dB oder None)"""
    deckel = lin(deckel_db)
    p = spitzen_huelle(x)
    if p.max() <= deckel:
        return x, None
    n = len(p)
    raster = 16                                                      # 0,33 ms
    nb = -(-n // raster)
    bedarf = np.zeros(nb * raster)
    bedarf[:n] = np.minimum(0.0, 20.0 * np.log10(deckel / np.maximum(p, 1e-12)))
    r = gleit_min(bedarf.reshape(nb, raster).min(axis=1), 1)         # mit den Nachbarn, fuer die gerade Verbindung unten
    # Ruecklauf: nach einer Spitze kommt der Pegel mit 80 ms Zeitkonstante zurueck
    k = math.exp(-raster / (RATE * 0.080))
    g = r.copy()
    werte = g.tolist()
    vor = 0.0
    for i, v in enumerate(werte):
        vor *= k
        if v < vor:
            vor = v
        else:
            werte[i] = vor
    g = np.array(werte)
    # Vorschau 4 ms: frueh genug und weich herunter (Mittel ueber Minima, bleibt immer unter dem Bedarf)
    halb = 12
    g = gleit_mittel(gleit_min(g, halb), halb)
    mitte = (np.arange(nb) + 0.5) * raster - 0.5
    gewinn_db = np.interp(np.arange(n), mitte, g)
    return x * (10.0 ** (gewinn_db / 20.0))[:, None], gewinn_db


# ================================================================ Blenden und Huellen
def rampe_ein(n, form='weich'):
    u = (np.arange(n) + 0.5) / max(n, 1)
    return np.sin(0.5 * np.pi * u) if form == 'kreuz' else 0.5 - 0.5 * np.cos(np.pi * u)


def blende_ein(y, n, form='weich'):
    n = min(int(n), y.shape[0])
    if n > 0:
        y[:n] *= rampe_ein(n, form)[:, None]


def blende_aus(y, n, form='weich'):
    n = min(int(n), y.shape[0])
    if n > 0:
        y[y.shape[0] - n:] *= rampe_ein(n, form)[::-1][:, None]


def huelle(n, t0, spannen, vor, nach):
    """0…1 je Abtastwert im Fenster ab t0: 1 in den Spannen, davor und danach weiche Rampen (Kosinus)."""
    d = np.zeros(n)
    for a, b in spannen:
        i0, i1 = int(round((a - vor - t0) * RATE)), int(round((a - t0) * RATE))
        i2, i3 = int(round((b - t0) * RATE)), int(round((b + nach - t0) * RATE))
        i1, i3 = max(i1, i0 + 1), max(i3, i2 + 1)
        lo, hi = max(i0, 0), min(i3, n)
        if hi <= lo:
            continue
        idx = np.arange(lo, hi)
        v = np.ones(hi - lo)
        auf = idx < i1
        v[auf] = 0.5 - 0.5 * np.cos(np.pi * (idx[auf] - i0 + 0.5) / (i1 - i0))
        ab = idx >= i2
        v[ab] = 0.5 + 0.5 * np.cos(np.pi * (idx[ab] - i2 + 0.5) / (i3 - i2))
        np.maximum(d[lo:hi], v, out=d[lo:hi])
    return d


# ================================================================ Varianten (derselbe Ton, beim Mischen veraendert)
def tempo(x, faktor):
    """Schneller (faktor > 1: hoeher, kuerzer) oder langsamer (tiefer, laenger) abspielen."""
    n = x.shape[0]
    m = max(1, int(round(n / faktor)))
    wo = np.arange(m) * faktor
    return np.stack([np.interp(wo, np.arange(n), x[:, c]) for c in range(2)], axis=1)


def filter_weich(x, grenze_hz, art):
    """Sanfter Tiefpass oder Hochpass erster Ordnung ueber das Spektrum (ohne Phasendrehung)."""
    n = x.shape[0]
    f = np.fft.rfftfreq(n, 1.0 / RATE)
    v = (f / grenze_hz) ** 2
    kurve = np.sqrt(1.0 / (1.0 + v)) if art == 'tief' else np.sqrt(v / (1.0 + v))
    return np.stack([np.fft.irfft(np.fft.rfft(x[:, c]) * kurve, n) for c in range(2)], axis=1)


def schwenk(x, winkel_grad):
    """Im Stereobild verschieben. 45 Grad = Mitte, kleiner = links, groesser = rechts. Gleiche Leistung."""
    w = math.radians(winkel_grad)
    mono = x.mean(axis=1)
    return np.stack([mono * math.sqrt(2.0) * math.cos(w), mono * math.sqrt(2.0) * math.sin(w)], axis=1)


def _weiche_raender(x):
    """Kopie des Tons. Beginnt oder endet er hart (mitten im Klang), bekommt dieser Rand eine Blende von 30 ms."""
    y = x.copy()
    spitze = float(np.abs(y).max()) if y.size else 0.0
    if spitze > 0.0:
        if float(np.abs(y[0]).max()) > 0.01 * spitze:
            blende_ein(y, BLENDE_MIN * RATE)
        if float(np.abs(y[-1]).max()) > 0.01 * spitze:
            blende_aus(y, BLENDE_MIN * RATE)
    return y


def wende_variante_an(x, variante):
    """-> (Ton, Beschreibung). Unbekannte Variante: Ton bleibt, wie er ist, mit Warnung."""
    if not variante:
        return x, None
    if variante == 'hoch':
        return tempo(x, 1.12), 'hoch: Tonhöhe +2 Halbtöne'
    if variante == 'runter':
        return tempo(x, 0.89), 'runter: Tonhöhe −2 Halbtöne'
    if variante == 'links':
        return schwenk(x, 22.0), 'links im Stereobild'
    if variante == 'rechts':
        return schwenk(x, 68.0), 'rechts im Stereobild'
    if variante == 'gross':
        return tempo(x, 0.84), 'gross: tiefer und länger'
    if variante == 'tiefer_rauer':
        return tempo(x, 0.80), 'tiefer_rauer: tiefer und länger'
    if variante == 'fern':
        return filter_weich(x, 1800.0, 'tief'), 'fern: Höhen gedämpft'
    if variante == 'kalt':
        return filter_weich(x, 350.0, 'hoch'), 'kalt: Tiefen gedämpft'
    if variante == 'naeher':
        return x, 'naeher: nur über den Pegel'
    if variante == 'leise':
        return x, 'leise: nur über den Pegel'
    if variante == 'zweimal':
        erste, zweite = _weiche_raender(x), _weiche_raender(tempo(x, 1.06))   # an der Fuge darf nichts springen
        return np.concatenate((erste, zweite)), 'zweimal: zwei Schläge hintereinander'
    if variante == 'zwei_paar':
        spaet = int(0.13 * RATE)
        zweite = _weiche_raender(tempo(x, 1.07))
        y = np.zeros((max(x.shape[0], spaet + zweite.shape[0]), 2))
        y[:x.shape[0]] += x
        y[spaet:spaet + zweite.shape[0]] += 0.8 * zweite
        return y, 'zwei_paar: zweites Paar 0,13 s später, etwas höher'
    if variante == 'weich_kurz':
        return x, 'weich_kurz: lange Blende am Anfang'
    if variante == 'bruechig':
        t = np.arange(x.shape[0]) / RATE
        flattern = 0.65 + 0.35 * np.sin(2 * np.pi * 17.0 * t) * np.sin(2 * np.pi * 2.3 * t + 0.7)
        return x * flattern[:, None], 'bruechig: der Pegel flattert'
    warne('Variante „%s“ kennt das Werkzeug nicht. Der Ton bleibt unverändert.' % variante)
    return x, '%s: unbekannt, unverändert' % variante


# ================================================================ einen Ton vorbereiten
def grenzen_hoerbar(x):
    """-> (erster hoerbarer Abtastwert, Ende des Hoerbaren, Spitze) oder None, wenn die Datei leer ist."""
    betrag = np.abs(x).max(axis=1)
    spitze = float(betrag.max()) if len(betrag) else 0.0
    if spitze < 1e-6:
        return None
    laut = np.nonzero(betrag > spitze * lin(EINSATZ_DB))[0]
    noch = np.nonzero(betrag > spitze * lin(AUSSATZ_DB))[0]
    return int(laut[0]), int(noch[-1]) + 1, spitze


def baue_ereignis(x, eintrag):
    """Ein einzelner Ton: hoerbarer Anfang liegt VORLAUF nach dem Start des Feldes. -> (Feld, Info)"""
    x, variante = wende_variante_an(x, eintrag.get('variante'))
    g = grenzen_hoerbar(x)
    if g is None:
        return None, {'leer': True}
    einsatz, ende, _ = g
    vor = int(VORLAUF * RATE)
    ende = min(x.shape[0], ende + int(BLENDE_MIN * RATE))
    a = einsatz - vor
    y = np.zeros((ende - a, 2))
    y[max(0, -a):] = x[max(0, a):ende]
    hart = a < 0 and float(np.abs(x[0]).max()) > 0.01 * g[2]        # die Datei beginnt mitten im Ton: dort blenden
    if hart:
        blende_ein(y[-a:], BLENDE_MIN * RATE)
    laenge_datei = (ende - einsatz) / RATE
    dauer = eintrag.get('dauer_s')
    gekuerzt = None
    if dauer:
        erlaubt = dauer * DAUER_SPIEL[0] + DAUER_SPIEL[1]
        if laenge_datei > erlaubt * 1.02:
            y = y[:vor + int(round(erlaubt * RATE))].copy()
            blende_aus(y, min(0.4, max(0.05, 0.3 * erlaubt)) * RATE)
            gekuerzt = 'von %.2f s auf %.2f s' % (laenge_datei, erlaubt)
    if gekuerzt is None:
        blende_aus(y, BLENDE_MIN * RATE)
    blende_ein(y, vor)
    if eintrag.get('variante') == 'weich_kurz':
        blende_ein(y, min(y.shape[0], vor + int(0.15 * RATE)))
    return y, {'variante': variante, 'gekuerzt': gekuerzt, 'laenge_datei': laenge_datei, 'hart': hart}


_SCHLEIFEN = {}


def baue_schleife(x, schluessel):
    """Aus der Datei eine Schleife ohne Naht: das Ende kreuzt weich in den Anfang. -> (Feld einer Runde, Lautheit)"""
    if schluessel in _SCHLEIFEN:
        return _SCHLEIFEN[schluessel]
    g = grenzen_hoerbar(x)
    if g is None:
        _SCHLEIFEN[schluessel] = (None, None)
        return None, None
    betrag = np.abs(x).max(axis=1)
    da = np.nonzero(betrag > g[2] * lin(-60.0))[0]
    x = x[int(da[0]):int(da[-1]) + 1]
    n = x.shape[0]
    kreuz = int(min(SCHLEIFE_KREUZ * RATE, n // 4))
    runde = n - kreuz
    b = x[:runde].copy()
    if kreuz > 0:
        ein = rampe_ein(kreuz, 'kreuz')[:, None]
        b[:kreuz] = x[:kreuz] * ein + x[runde:runde + kreuz] * ein[::-1]
    pegel = lufs_integriert(k_gewichtet(np.concatenate((b, b[:min(runde, RATE)]))))
    _SCHLEIFEN[schluessel] = (b, pegel)
    return b, pegel


def schleife_stueck(b, laenge, phase):
    """`laenge` Abtastwerte aus der Schleife b, beginnend bei `phase` (Abtastwerte in der Runde)."""
    runde = b.shape[0]
    idx = (int(phase) + np.arange(int(laenge))) % runde
    return b[idx]


# ================================================================ die Mischung eines Fensters
class Lauf:
    """Alles, was fuer alle Teile gleich ist: Plaene, Zeiten, Szenen, Ordner."""

    def __init__(self, args):
        self.args = args
        self.sfx = args.sfx or os.path.join(TON, 'sfx')
        self.musik = args.musik or os.path.join(TON, 'musik')
        self.aus = args.aus or TON
        for pfad in (ZEITEN, TONPLAN):
            if not os.path.exists(pfad):
                raise Abbruch('Es fehlt %s' % pfad)
        self.zeiten = Zeiten(ZEITEN)
        with open(TONPLAN, encoding='utf8') as f:
            self.plan = json.load(f)
        m = self.plan.get('mischung', {})
        self.teile = m.get('teile') or TEILE
        self.alle_ids = set(e['sound_id'] for e in self.plan['eintraege'])
        self._gefunden = {}
        self.fluester = [int(n) for n in (m.get('fluestersaetze') or FLUESTER)]
        self.absenkung = dict(ABSENKUNG_DB)
        for k, v in (m.get('absenkung_beim_sprechen_db') or {}).items():
            self.absenkung[k] = float(v)
        self.szenen, self.szenen_quelle = lies_szenen(self.plan, schreiben=not args.aus)
        self.szene_nach_id = {s['szene']: s for s in self.szenen}
        self.musik_rand = []                                          # Stellen, an denen die Musik am unteren Rand bleibt
        if os.path.exists(MUSIKPLAN):
            with open(MUSIKPLAN, encoding='utf8') as f:
                mp = json.load(f)
            for st in (mp.get('stille_stellen') or {}).get('stellen', []):
                if st.get('szene') in ('I03', 'I04'):                 # dort: 25 LU unter der Stimme, keine Anhebung
                    self.musik_rand.append((st['von_satz'], st.get('von_wort'), st['bis_satz']))
        self.stimme = None
        self.stimme_quelle = None
        self._lade_stimme()

    # ------------------------------------------------------------ Stimme
    def _lade_stimme(self):
        """Die Stimme als ein Feld in Filmzeit (mono, ab Sekunde 0). Luecken bleiben Null.
        Eine Stimme in Stereo wird zu Mono gemittelt (bei Mono aendert das nichts)."""
        ganz = os.path.join(TON, 'stimme.wav')
        stuecke = []
        if os.path.exists(ganz):
            stuecke.append((0, lade_audio(ganz).mean(axis=1), 'ton/stimme.wav (ab Filmsekunde 0)'))
        else:
            beginn = {1: 0.0}
            if os.path.exists(STIMME_BERICHT):
                with open(STIMME_BERICHT, encoding='utf8') as f:
                    for m in re.finditer(r'`stimme_teil(\d)\.wav`:[^\n]*?beginnt in der Filmzeit bei ([\d.]+) s', f.read()):
                        beginn[int(m.group(1))] = float(m.group(2))
            for t in self.teile:
                pfad = os.path.join(TON, 'stimme_teil%d.wav' % t['teil'])
                if os.path.exists(pfad) and t['teil'] in beginn:
                    stuecke.append((int(round(beginn[t['teil']] * RATE)), lade_audio(pfad).mean(axis=1),
                                    'ton/stimme_teil%d.wav (ab Filmsekunde %.3f)' % (t['teil'], beginn[t['teil']])))
                elif os.path.exists(pfad):
                    warne('ton/stimme_teil%d.wav liegt da, aber ton/stimme_bericht.md nennt nicht, wo sie im Film beginnt. Nicht benutzt.' % t['teil'])
        if not stuecke:
            return
        laenge = max(p + len(x) for p, x, _ in stuecke)
        self.stimme = np.zeros(laenge)
        for p, x, _ in stuecke:
            self.stimme[p:p + len(x)] = x
        self.stimme_quelle = ', '.join(q for _, _, q in stuecke)

    def satz_hat_stimme(self, nr):
        s = self.zeiten.satz(nr)
        if self.stimme is None:
            return False
        a, b = int(s['start'] * RATE), int(s['ende'] * RATE)
        if b > len(self.stimme) + int(0.05 * RATE):
            return False
        return bool(np.abs(self.stimme[a:b]).max() > 1e-4) if b > a else False

    def finde_ton(self, sound_id, variante=None):
        if (sound_id, variante) not in self._gefunden:
            self._gefunden[(sound_id, variante)] = self._suche_ton(sound_id, variante)
        return self._gefunden[(sound_id, variante)]

    def _suche_ton(self, sound_id, variante=None):
        """-> (Pfad, True wenn die Variante schon als eigene Datei da liegt). Varianten-Dateien: <sound_id>__<variante>.wav,
        auch <sound_id>_<variante>.wav (wenn dieser Name nicht selbst ein Ton des Plans ist)."""
        if variante:
            namen = [sound_id + '__' + variante]
            if sound_id + '_' + variante not in self.alle_ids:
                namen.append(sound_id + '_' + variante)
            for name in namen:
                for endung in ENDUNGEN:
                    pfad = os.path.join(self.sfx, name + endung)
                    if os.path.exists(pfad):
                        return pfad, True
        for endung in ENDUNGEN:
            pfad = os.path.join(self.sfx, sound_id + endung)
            if os.path.exists(pfad):
                return pfad, False
        return None, False

    def finde_musik(self, teil):
        for endung in ENDUNGEN:
            pfad = os.path.join(self.musik, 'teil%d%s' % (teil, endung))
            if os.path.exists(pfad):
                return pfad
        return None

    def teil_bilder(self, teil):
        """Bildbereich eines Teils, wie der Motor rechnet: Szene von Math.round(start * 30) bis Math.round(ende * 30) - 1."""
        t = [x for x in self.teile if x['teil'] == teil][0]
        von = 0 if t['von_satz'] <= 1 else runde_js(self.zeiten.satz(t['von_satz'])['start'] * FPS)
        bis = self.zeiten.bilder if t['bis_satz'] >= self.zeiten.anzahl else runde_js(self.zeiten.satz(t['bis_satz'] + 1)['start'] * FPS)
        return von, bis, t


def mische(lauf, name, bild_von, bild_bis, von_satz, bis_satz, kurz, endet_offen, teile_musik):
    """Mischt das Fenster [bild_von, bild_bis). kurz = Kurzteil (ohne die Toene nur fuer den langen Film).
    endet_offen = am Ende klingt alles in 0,4 s aus (Teil 1 und 2). teile_musik = [(Teil, Start in Abtastwerten des Films, Ende)].
    -> Ergebnis (Bericht, Pruefungen)."""
    z = lauf.zeiten
    w0, w1 = bild_von * BILD, bild_bis * BILD                         # Fenster in Abtastwerten des Films
    n = w1 - w0
    t0 = w0 / RATE
    film_ende = z.bilder * BILD
    hinweise = []
    sys.stderr.write('== %s: Bilder %d bis %d (%d Bilder, %.3f s), Sätze %d bis %d\n' % (name, bild_von, bild_bis - 1, bild_bis - bild_von, n / RATE, von_satz, bis_satz))

    # ---------------------------------------------------------- Stimme
    stimme = np.zeros(n)
    saetze_ohne = [nr for nr in range(von_satz, bis_satz + 1) if not lauf.satz_hat_stimme(nr)]
    if lauf.stimme is not None:
        a, b = min(w0, len(lauf.stimme)), min(w1, len(lauf.stimme))
        stimme[a - w0:b - w0] = lauf.stimme[a:b]
        kante = int(0.005 * RATE)
        stimme[:kante] *= rampe_ein(kante)
        stimme[n - kante:] *= rampe_ein(kante)[::-1]
    stimme_da = len(saetze_ohne) < (bis_satz - von_satz + 1)
    if saetze_ohne:
        warne('%s: Für %d von %d Sätzen fehlt die Stimme (Sätze %s). %s' % (
            name, len(saetze_ohne), bis_satz - von_satz + 1, bereiche(saetze_ohne),
            'Die Spur ist nur eine Probe.' if stimme_da else 'Die Spur ist nur eine Probe ohne Stimme: Pegel nach Annahme, keine −14 LUFS.'))
    geschaetzt = [nr for nr in range(von_satz, bis_satz + 1) if nr > z.echt_bis]
    if geschaetzt:
        warne('%s: Die Zeiten der Sätze %s sind geschätzt. Die Töne sitzen dort nur ungefähr.' % (name, bereiche(geschaetzt)))
    stimme2 = np.stack([stimme, stimme], axis=1)
    k_stimme = k_gewichtet(stimme2)
    summe_stimme = leistung_summe(k_stimme)

    # Sprechzeiten (Filmzeit) aus zeiten.json
    woerter = z.woerter(von_satz, bis_satz)
    spannen_gesprochen = spannen_aus_woertern(woerter, SPRECH_LUECKE)
    spannen_musik = spannen_aus_woertern(woerter, MUSIK_LUECKE)
    laut_saetze = [nr for nr in range(von_satz, bis_satz + 1) if nr not in lauf.fluester and nr not in saetze_ohne]
    mess_spannen = [(int((z.satz(nr)['start'] - 0.02 - t0) * RATE), int((z.satz(nr)['ende'] + 0.05 - t0) * RATE)) for nr in laut_saetze]
    stimme_lufs = lufs_integriert(k_stimme, [(max(0, a), min(n, b)) for a, b in mess_spannen], summe_stimme) if laut_saetze else None
    if stimme_lufs is None:
        stimme_lufs = STIMME_ANNAHME_LUFS
        stimme_gemessen = False
    else:
        stimme_gemessen = True

    # ---------------------------------------------------------- Geraeusche setzen
    szenen_ende = {}
    for s in lauf.szenen:
        szenen_ende[s['szene']] = z.satz(s['bis_satz'] + 1)['start'] if s['bis_satz'] < z.anzahl else z.dauer
    bus = {'atmo': np.zeros((n, 2)), 'ereignis': np.zeros((n, 2))}
    gesetzt, fehlend, kanten, entfallen, planmaessig = [], {}, [], [], []
    fluester_kappen = []
    # Eintraege dieses Abschnitts. Dazu: Schleifen, die frueher beginnen und in diesen Abschnitt hineinlaufen.
    eintraege = [e for e in lauf.plan['eintraege'] if von_satz <= e['satz'] <= bis_satz
                 or (e.get('schleife') and e['satz'] < von_satz <= (e.get('bis_satz') or e['satz']))]

    def warn(text):
        warne('%s: %s' % (name, text))

    def haken(e):
        if e.get('wort'):
            w, gefunden = z.wort_info(e['satz'], e['wort'], e.get('vorkommen') or 1)
            if not gefunden:
                warn('Eintrag %d (%s): Wort „%s“ steht nicht in Satz %d. Es gilt der Satzanfang.' % (e['nr'], e['sound_id'], e['wort'], e['satz']))
            return w['s']
        if e['satz'] == von_satz and not float(e.get('versatz_s') or 0.0):
            return t0                                                  # Satzanfang der ersten Szene = erstes Bild des Teils
        return z.satz(e['satz'])['start']

    # Zeiten aller Eintraege vorab (fuer "der fruehere Ton weicht dem naechsten")
    start_zeit = {e['nr']: haken(e) + float(e.get('versatz_s') or 0.0) for e in eintraege}
    erste_schleife = None
    for e in lauf.plan['eintraege']:
        if e.get('schleife') and e['satz'] == 1 and not e.get('wort') and (e.get('versatz_s') or 0) <= 0.05:
            erste_schleife = e['sound_id']
            break

    for e in eintraege:
        if kurz and e.get('nur_langfilm'):
            planmaessig.append(e)                                      # so will es der Plan: kein Fehler
            gesetzt.append(zeile(e, start_zeit[e['nr']], t0, None, None, None, 'entfällt im Kurzteil (nur im langen Film)'))
            continue
        pfad, variante_fertig = lauf.finde_ton(e['sound_id'], e.get('variante'))
        if variante_fertig:
            e = dict(e, variante=None)                                 # die Datei ist schon die Variante
        if pfad is None:
            fehlend.setdefault(e['sound_id'], []).append(e)
            gesetzt.append(zeile(e, start_zeit[e['nr']], t0, None, None, None, 'FEHLT: ton/sfx/%s.wav' % e['sound_id']))
            continue
        try:
            x = lade_audio(pfad)
        except Abbruch as fehler:
            warn('Eintrag %d: %s' % (e['nr'], fehler))
            fehlend.setdefault(e['sound_id'], []).append(e)
            gesetzt.append(zeile(e, start_zeit[e['nr']], t0, None, None, None, 'NICHT LESBAR: %s' % os.path.basename(pfad)))
            continue
        art = e.get('art') or 'ereignis'
        ziel_bus = 'atmo' if art == 'atmo' else 'ereignis'
        soll = float(e['lautstaerke_db'])
        bem = []
        if variante_fertig:
            bem.append('Variante als eigene Datei: %s' % os.path.basename(pfad))
        if not pfad.endswith('.wav'):
            bem.append('Datei ist %s' % os.path.splitext(pfad)[1])
        ts = start_zeit[e['nr']]
        szene_ende = szenen_ende.get(e['szene'], z.dauer)
        if not e.get('schleife') and ts >= szene_ende - 1e-6 and szene_ende < z.dauer - 1e-6:
            # Seine Quelle ist nicht mehr im Bild. Der Ton entfaellt, und das ist ein Fehler: Der Eintrag ist nicht abgehakt.
            platz = szene_ende - (ts - float(e.get('versatz_s') or 0.0))   # so lang nach dem Haken laeuft die Szene noch
            rat = 'Die Szene endet %.2f s nach dem Haken, der Versatz ist %+.2f s.' % (platz, float(e.get('versatz_s') or 0.0))
            if e.get('dauer_s') and platz - float(e['dauer_s']) > 0:
                rat += ' Mit Versatz höchstens %+.2f s liegt der Ton (%.1f s) ganz in der Szene.' % (platz - float(e['dauer_s']), float(e['dauer_s']))
            warn('Eintrag %d (%s, %s Satz %d): Der Ton begänne %.2f s nach dem Ende seiner Szene. Er ENTFÄLLT. Das ist ein Fehler im Plan. %s'
                 % (e['nr'], e['sound_id'], e['szene'], e['satz'], ts - szene_ende, rat))
            entfallen.append((e, 'beginnt %.2f s nach dem Ende der Szene %s. %s' % (ts - szene_ende, e['szene'], rat)))
            gesetzt.append(zeile(e, ts, t0, None, None, None, 'ENTFÄLLT: beginnt %.2f s nach dem Ende der Szene %s' % (ts - szene_ende, e['szene'])))
            continue

        if e.get('schleife'):
            schluessel = (pfad, e.get('variante'))
            if schluessel in _SCHLEIFEN:
                b, pegel = _SCHLEIFEN[schluessel]
            else:
                b, pegel = baue_schleife(wende_variante_an(x, e.get('variante'))[0], schluessel)
            if b is None:
                warn('Eintrag %d: %s ist leer (nur Stille).' % (e['nr'], os.path.basename(pfad)))
                fehlend.setdefault(e['sound_id'], []).append(e)
                gesetzt.append(zeile(e, ts, t0, None, None, None, 'LEER: %s' % os.path.basename(pfad)))
                continue
            if e.get('variante'):
                bem.append('Variante %s' % e['variante'])
            # Ende der Schleife: Beginn von bis_wort, sonst Ende von bis_satz (= Beginn des naechsten Satzes)
            bis_satz_e = e.get('bis_satz') or e['satz']
            if e.get('bis_wort'):
                w, gefunden = z.wort_info(bis_satz_e, e['bis_wort'], 1)
                te = w['s']
                if not gefunden:
                    warn('Eintrag %d (%s): bis_wort „%s“ steht nicht in Satz %d.' % (e['nr'], e['sound_id'], e['bis_wort'], bis_satz_e))
            else:
                te = z.satz(bis_satz_e + 1)['start'] if bis_satz_e < z.anzahl else z.dauer
            am_filmende = te >= z.dauer - 1e-6
            a = int(round(ts * RATE))
            am_anfang = w0 - int(0.05 * RATE) <= a <= w0 + int(0.05 * RATE)   # die erste Atmo des Films oder des Kurzteils
            if am_anfang:
                a = w0                                                 # sie steht ab dem ersten Bild auf vollem Pegel
            if am_filmende:
                c = film_ende
                aus_n, aus_form = int(BLENDE_MIN * RATE), 'weich'      # Loop: kein Ausklang, nur die Pflicht-Blende
            else:
                c = int(round(te * RATE)) + int(AUSKLANG * RATE)
                aus_n, aus_form = int(AUSKLANG * RATE), 'kreuz'
            ein_n, ein_form = (int(BLENDE_MIN * RATE), 'weich') if am_anfang else (int(ATMO_EIN * RATE), 'kreuz')
            if c - a < ein_n + aus_n:
                ein_n = aus_n = max(1, (c - a) // 2)
            runde = b.shape[0]
            phase = 0
            if am_filmende and e['sound_id'] == erste_schleife:        # Loop: endet dort, wo dieselbe Atmo in Satz 1 beginnt
                phase = (-(c - a)) % runde
                bem.append('Loop: schließt an Sekunde 0 an')
            y = schleife_stueck(b, c - a, phase).copy()
            blende_ein(y, ein_n, ein_form)
            blende_aus(y, aus_n, aus_form)
            if c - a > runde:
                bem.append('Schleife: %.1f s je Runde' % (runde / RATE))
            laenge, gekuerzt = (c - a) / RATE, 'Schleife'
            ton_pegel = pegel
        else:
            y, info = baue_ereignis(x, e)
            if y is None:
                warn('Eintrag %d: %s ist leer (nur Stille).' % (e['nr'], os.path.basename(pfad)))
                fehlend.setdefault(e['sound_id'], []).append(e)
                gesetzt.append(zeile(e, ts, t0, None, None, None, 'LEER: %s' % os.path.basename(pfad)))
                continue
            if info['variante']:
                bem.append('Variante ' + info['variante'])
            if info['hart']:
                bem.append('Datei beginnt hart: 30 ms Blende im Ton')
            gekuerzt = info['gekuerzt']
            ton_pegel = lufs_lautestes_fenster(k_gewichtet(y))
            a = int(round(ts * RATE)) - int(VORLAUF * RATE)            # hoerbarer Anfang genau am Haken
            if a < w0 <= int(round(ts * RATE)) + int(0.02 * RATE):
                a = w0                                                 # am ersten Bild: der Ton beginnt mit dem Teil
                bem.append('beginnt mit dem ersten Bild (hörbar ab %.2f s)' % VORLAUF)
            # der fruehere Ton weicht dem naechsten Ton derselben Art an einem anderen Wort (gekuerzt, nicht verschoben)
            if art in ('ereignis', 'figur'):
                spaeter = [start_zeit[f['nr']] for f in eintraege
                           if f['nr'] != e['nr'] and f['szene'] == e['szene'] and f.get('art') == art and not f.get('schleife')
                           and (f['satz'], f.get('wort')) != (e['satz'], e.get('wort')) and start_zeit[f['nr']] > ts + 0.05
                           and not (kurz and f.get('nur_langfilm')) and lauf.finde_ton(f['sound_id'])[0]]
                if spaeter:
                    grenze = int(round(min(spaeter) * RATE))
                    if a + y.shape[0] > grenze + int(NACHBAR_AUS * RATE):
                        y = y[:grenze + int(NACHBAR_AUS * RATE) - a].copy()
                        blende_aus(y, NACHBAR_AUS * RATE)
                        gekuerzt = (gekuerzt + ', ' if gekuerzt else '') + 'weicht dem nächsten Ton bei %s' % uhr(min(spaeter) - t0)
            # ueber die Szenengrenze: klingt in 0,4 s aus
            grenze = int(round(szene_ende * RATE))
            if szene_ende < z.dauer - 1e-6 and a + y.shape[0] > grenze + int(BLENDE_MIN * RATE):
                y = y[:max(1, min(y.shape[0], grenze + int(AUSKLANG * RATE) - a))].copy()
                blende_aus(y, max(int(BLENDE_MIN * RATE), a + y.shape[0] - grenze))
                gekuerzt = (gekuerzt + ', ' if gekuerzt else '') + 'klingt über die Szenengrenze aus'
            if a + y.shape[0] > film_ende:
                y = y[:max(1, film_ende - a)].copy()
                blende_aus(y, BLENDE_MIN * RATE)
            laenge = y.shape[0] / RATE - VORLAUF

        if ton_pegel is None:
            warn('Eintrag %d: %s lässt sich nicht messen (zu leise).' % (e['nr'], os.path.basename(pfad)))
            fehlend.setdefault(e['sound_id'], []).append(e)
            gesetzt.append(zeile(e, ts, t0, None, None, None, 'ZU LEISE ZUM MESSEN: %s' % os.path.basename(pfad)))
            continue
        gewinn = stimme_lufs + soll - ton_pegel
        if gewinn > GEWINN_MAX_DB:
            warn('Eintrag %d: %s ist sehr leise aufgenommen (%.1f LUFS). Verstärkung auf %+.0f dB begrenzt.' % (e['nr'], os.path.basename(pfad), ton_pegel, GEWINN_MAX_DB))
            bem.append('Verstärkung begrenzt')
            gewinn = GEWINN_MAX_DB
        y = y * lin(gewinn)
        # Fluestersatz: kein lauter Ton. Der Deckel gilt nur im Satz selbst. Davor und danach bleibt der Ton auf seinem
        # Plan-Pegel und geht in RAND_RAMPE weich hinunter (zum Satzanfang ist er unten) und danach wieder hinauf.
        if soll > FLUESTER_DECKEL_DB and not e.get('schleife'):
            ya, yb = a / RATE, (a + y.shape[0]) / RATE
            treffer = [nr for nr in lauf.fluester if von_satz <= nr <= bis_satz
                       and ya < z.satz(nr)['ende'] and yb > z.satz(nr)['start']]
            if treffer:
                kappe = huelle(y.shape[0], ya, [(z.satz(nr)['start'], z.satz(nr)['ende']) for nr in treffer], RAND_RAMPE, RAND_RAMPE)
                y = y * (10.0 ** ((FLUESTER_DECKEL_DB - soll) * kappe / 20.0))[:, None]
                for nr in treffer:
                    s = z.satz(nr)
                    davor, danach = max(0.0, s['start'] - (ya + VORLAUF)), max(0.0, yb - s['ende'])
                    text = 'Flüstersatz %d: im Satz (ab %s) von %s auf %s gesenkt' % (nr, uhr(s['start'] - t0), zahl(soll, '%+.0f'), zahl(FLUESTER_DECKEL_DB, '%+.0f'))
                    text += ', die %.2f s davor auf Plan-Pegel' % davor if davor > 0.005 else ', der Ton beginnt im Satz'
                    if danach > 0.005:
                        text += ', die %.2f s danach wieder hinauf' % danach
                    bem.append(text)
                    fluester_kappen.append({'nr': e['nr'], 'sound_id': e['sound_id'], 'satz': nr, 'plan': soll, 'davor': davor,
                                            'danach': danach, 'ab': s['start'] - t0})
        # ins Fenster legen (was ueber den Rand ragt, wird mit 30 ms geblendet)
        lo, hi = max(a, w0), min(a + y.shape[0], w1)
        if hi <= lo:
            warn('Eintrag %d (%s, %s Satz %d): Der Ton liegt ganz außerhalb dieses Abschnitts (bei %s). Er ENTFÄLLT hier.'
                 % (e['nr'], e['sound_id'], e['szene'], e['satz'], uhr(ts)))
            entfallen.append((e, 'liegt ganz außerhalb dieses Abschnitts (Filmzeit %s).' % uhr(ts)))
            gesetzt.append(zeile(e, ts, t0, None, None, None, 'ENTFÄLLT: liegt außerhalb dieses Teils'))
            continue
        stueck = y[lo - a:hi - a]
        if lo > a:
            stueck = stueck.copy()
            blende_ein(stueck, BLENDE_MIN * RATE)
            bem.append('am Anfang des Teils angeschnitten')
        if hi < a + y.shape[0] and not endet_offen:
            stueck = stueck.copy()
            blende_aus(stueck, BLENDE_MIN * RATE)
        bus[ziel_bus][lo - w0:hi - w0] += stueck
        spitze = float(np.abs(stueck).max())
        kanten.append(max(float(np.abs(stueck[0]).max()), float(np.abs(stueck[-1]).max()) if not (endet_offen and hi == w1) else 0.0) / max(spitze, 1e-12))
        gesetzt.append(zeile(e, ts, t0, soll, gewinn, laenge, '; '.join(bem), gekuerzt))

    for sid in sorted(fehlend):
        warne('%s: FEHLT ton/sfx/%s.wav (%d Einsätze, zuerst %s Satz %d)' % (name, sid, len(fehlend[sid]), fehlend[sid][0]['szene'], fehlend[sid][0]['satz']))

    # ---------------------------------------------------------- Absenken beim Sprechen
    d = huelle(n, t0, spannen_gesprochen, SPRECH_VOR, SPRECH_NACH)
    bus['atmo'] *= (10.0 ** (lauf.absenkung['atmo'] * d / 20.0))[:, None]
    bus['ereignis'] *= (10.0 ** (lauf.absenkung['ereignis'] * d / 20.0))[:, None]
    ger_roh = bus['atmo'] + bus['ereignis']                           # alle Geraeusche, schon abgesenkt, noch ohne Waechter
    del bus

    # ---------------------------------------------------------- Waechter: alle Geraeusche zusammen hoechstens Stimme -6 dB
    fenster, schritt = int(0.4 * RATE), 480
    starts = np.arange(0, max(1, n - fenster + 1), schritt)
    mitte_t = t0 + (starts + fenster / 2.0) / RATE
    im_sprechen = np.zeros(len(starts), dtype=bool)
    for a_, b_ in spannen_aus_woertern(woerter, 0.15):
        im_sprechen |= (mitte_t >= a_) & (mitte_t <= b_)
    p_stimme = lu_feld(fenster_leistung(summe_stimme, starts, fenster))

    def pegel_fenster(signal):
        return lu_feld(fenster_leistung(leistung_summe(k_gewichtet(signal)), starts, fenster))

    # ---------------------------------------------------------- Ende eines Kurzteils: Geraeusche und Musik klingen in 0,4 s aus
    letztes_wort = max([w['e'] for w in woerter] or [t0])
    ende_huelle = None
    if endet_offen:
        beginn = max(n - int(AUSKLANG * RATE), min(n - int(BLENDE_MIN * RATE), int((letztes_wort + WORT_NACHKLANG - t0) * RATE)))
        ende_huelle = np.ones(n)
        m = n - beginn
        ende_huelle[beginn:] = 0.5 + 0.5 * np.cos(np.pi * (np.arange(m) + 1.0) / m)
        ger_roh *= ende_huelle[:, None]
        if m < int(AUSKLANG * RATE):
            hinweise.append('Das Ende klingt in %.2f s aus statt in 0,40 s: Nach dem letzten Wort ist zu wenig Platz.' % (m / RATE))

    if ger_roh.any():
        s_ger = leistung_summe(k_gewichtet(ger_roh))
        p_ger = lu_feld(fenster_leistung(s_ger, starts, fenster))

    def waechter(reserve):
        """-> (Geraeusche mit Waechter, staerkste Absenkung in dB). Senkt nur dort, wo es sonst zu laut waere."""
        if not ger_roh.any():
            return ger_roh, 0.0, []
        grenze = np.full(len(starts), stimme_lufs + SUMME_MAX_DB - reserve)
        if stimme_da:
            lokal = np.maximum(p_stimme, stimme_lufs + WAECHTER_BODEN_DB) + SUMME_MAX_DB - reserve
            grenze = np.where(im_sprechen, np.minimum(grenze, lokal), grenze)
        bedarf = np.maximum(0.0, p_ger - grenze)                       # dB, je Fenster
        # Woerter einzeln: das Geraeusch im Wort bleibt 6 dB unter dem Wort
        wort_bedarf = []
        if stimme_da:
            for w in woerter:
                ia, ib = max(0, int((w['s'] - t0) * RATE)), min(n, int((w['e'] - t0) * RATE))
                if ib - ia < int(0.03 * RATE):
                    continue
                pv = lu((summe_stimme[ib] - summe_stimme[ia]) / (ib - ia))
                pg = lu((s_ger[ib] - s_ger[ia]) / (ib - ia))
                if pv < stimme_lufs + WORT_BODEN_DB:
                    continue
                r = pg - (pv + SUMME_MAX_DB - reserve)
                if r > 0:
                    wort_bedarf.append((ia, ib, r))
        if not (bedarf.max() > 0 or wort_bedarf):
            return ger_roh, 0.0, []
        # Raster 10 ms: ein Fenster mit Bedarf senkt seine ganzen 400 ms
        nr_ = n // schritt + 2
        raster = np.zeros(nr_)
        halb = fenster // schritt // 2 + 1
        for i in np.nonzero(bedarf > 0)[0]:
            j = (starts[i] + fenster // 2) // schritt
            lo_, hi_ = max(0, j - halb), min(nr_, j + halb + 1)
            np.maximum(raster[lo_:hi_], bedarf[i], out=raster[lo_:hi_])
        for ia, ib, r in wort_bedarf:
            lo_, hi_ = max(0, ia // schritt - 1), min(nr_, ib // schritt + 2)
            np.maximum(raster[lo_:hi_], r, out=raster[lo_:hi_])
        weich_halb = 4                                                 # Rampen von 90 ms, der Bedarf bleibt gedeckt
        raster = gleit_mittel(gleit_max(raster, weich_halb + 1), weich_halb)
        senkung = np.interp(np.arange(n), np.arange(nr_) * schritt, raster)
        stellen, i = [], 0                                            # wo der Waechter mehr als 1 dB wegnimmt
        while i < nr_:
            if raster[i] > 1.0:
                j = i
                while j + 1 < nr_ and raster[j + 1] > 1.0:
                    j += 1
                stellen.append((i * schritt / RATE, (j + 1) * schritt / RATE, float(raster[i:j + 1].max())))
                i = j
            i += 1
        return ger_roh * (10.0 ** (-senkung / 20.0))[:, None], float(raster.max()), stellen

    # ---------------------------------------------------------- Musik
    musik = np.zeros((n, 2))
    musik_info = []
    rand = np.zeros(n)                                                 # 1 = Musik am unteren Rand (Fluestern, stille Stellen)
    rand_spannen = [(z.satz(nr)['start'], z.satz(nr)['ende']) for nr in lauf.fluester if von_satz <= nr <= bis_satz]
    for von_s, von_w, bis_s in lauf.musik_rand:
        if bis_s >= von_satz and von_s <= bis_satz:
            a_ = z.wort_info(von_s, von_w, 1)[0]['s'] if von_w else z.satz(von_s)['start']
            rand_spannen.append((a_, z.satz(bis_s + 1)['start'] if bis_s < z.anzahl else z.dauer))
    if rand_spannen:
        rand = huelle(n, t0, rand_spannen, RAND_RAMPE, RAND_RAMPE)
    d_musik = huelle(n, t0, spannen_musik, MUSIK_VOR, MUSIK_NACH)
    for teil, m0, m1 in ([] if lauf.args.ohne_musik else teile_musik):
        pfad = lauf.finde_musik(teil)
        if pfad is None:
            musik_info.append({'teil': teil, 'fehlt': True})
            continue
        x = lade_audio(pfad)
        lo, hi = max(m0, w0), min(m1, w1)
        stueck = x[lo - m0:hi - m0].copy()
        info = {'teil': teil, 'datei': os.path.relpath(pfad, PROJEKT), 'laenge_datei': x.shape[0] / RATE, 'bedarf': (m1 - m0) / RATE}
        if stueck.shape[0] < hi - lo:
            warne('%s: Die Musik %s ist %.2f s lang, der Teil braucht %.2f s. Danach ist keine Musik.' % (name, info['datei'], x.shape[0] / RATE, (m1 - m0) / RATE))
            info['zu_kurz'] = True
            blende_aus(stueck, BLENDE_MIN * RATE)
        elif not (endet_offen and hi == w1):
            # Teilgrenze im langen Film: der Schluss klingt in 0,4 s aus. Filmende: nur die Pflicht-Blende.
            blende_aus(stueck, (BLENDE_MIN if m1 >= film_ende else AUSKLANG) * RATE)
        blende_ein(stueck, BLENDE_MIN * RATE)
        if not stueck.any():
            warne('%s: Die Musik %s ist leer.' % (name, info['datei']))
            info['fehlt'] = True
            musik_info.append(info)
            continue
        # Grundpegel: beim Sprechen MUSIK_MITTE LU unter der Stimme
        k_m = k_gewichtet(stueck)
        sp = [(max(0, int((a_ - t0) * RATE) - (lo - w0)), min(stueck.shape[0], int((b_ - t0) * RATE) - (lo - w0))) for a_, b_ in spannen_musik]
        sp = [(a_, b_) for a_, b_ in sp if b_ - a_ >= int(0.4 * RATE)]
        pegel = lufs_integriert(k_m, sp) if sp and stimme_da else None
        if pegel is None:
            pegel = lufs_integriert(k_m)
        if pegel is None:
            warne('%s: Die Musik %s lässt sich nicht messen.' % (name, info['datei']))
            info['fehlt'] = True
            musik_info.append(info)
            continue
        grund = stimme_lufs - MUSIK_MITTE - pegel
        # Pegelreiter: haelt die Musik ueber 3-s-Fenster im Rahmen 21 bis 25 LU unter der Stimme (mit 0,5 LU Luft)
        s_m = leistung_summe(k_m)
        del k_m
        f3, h3 = 3 * RATE, RATE // 2
        oben, unten = -MUSIK_UNTER[0] - 0.5, -MUSIK_UNTER[1] + 0.5      # zur Stimme
        if stueck.shape[0] > f3:
            st3 = np.arange(0, stueck.shape[0] - f3 + 1, h3)
            kurz_pegel = lu_feld(fenster_leistung(s_m, st3, f3)) + grund - stimme_lufs
            korr = np.clip(np.clip(kurz_pegel, unten, oben) - kurz_pegel, -MUSIK_REITER_MAX_DB, MUSIK_REITER_MAX_DB)
            korr = np.where(kurz_pegel < -50.0, 0.0, korr)             # eine Pause in der Musik bleibt eine Pause
            stand = np.interp(np.arange(stueck.shape[0]), st3 + f3 / 2.0, kurz_pegel + korr)
            reiter = np.interp(np.arange(stueck.shape[0]), st3 + f3 / 2.0, korr)
            info['reiter'] = (float(korr.min()), float(korr.max()))
        else:
            stand = np.full(stueck.shape[0], -MUSIK_MITTE)
            reiter = np.zeros(stueck.shape[0])
        sl = slice(lo - w0, lo - w0 + stueck.shape[0])
        # Sprechpause: +6 dB. Fluestern und stille Stellen: an den unteren Rand, keine Anhebung.
        aus_db = grund + reiter + MUSIK_PAUSE_DB * (1.0 - d_musik[sl]) * (1.0 - rand[sl]) - np.maximum(0.0, stand - unten) * rand[sl]
        musik[sl] += stueck * (10.0 ** (aus_db / 20.0))[:, None]
        info['grund_db'] = grund
        musik_info.append(info)
    if ende_huelle is not None:
        musik *= ende_huelle[:, None]
    musik_da = bool(musik.any())

    # ---------------------------------------------------------- Summe, Gesamtpegel, Begrenzer
    def meistere(geraeusche):
        """Summe auf -14 LUFS, Begrenzer. -> (fertige Spur, Verstaerkung, Gewinn je Abtastwert in dB, Schritte)"""
        mix = stimme2 + geraeusche + musik
        if not mix.any():
            raise Abbruch('%s: Die Mischung ist leer (keine Stimme, kein Ton, keine Musik).' % name)
        roh_lufs = lufs_integriert(k_gewichtet(mix))
        if roh_lufs is None:
            raise Abbruch('%s: Die Mischung ist zu leise zum Messen.' % name)
        if stimme_da:
            gewinn = ZIEL_LUFS - roh_lufs
        else:
            gewinn = ZIEL_LUFS - (STIMME_ANNAHME_LUFS + 0.5)          # so, als waere die Stimme da
        fertig, gewinn_feld, schritte = None, None, 0
        for schritte in range(1, 13):
            fertig, begr = begrenze(mix * lin(gewinn), SPITZE_DECKEL_DB)
            gewinn_feld = gewinn + (begr if begr is not None else np.zeros(n))
            if not stimme_da:
                break
            ist = lufs_integriert(k_gewichtet(fertig))
            if abs(ist - ZIEL_LUFS) <= 0.01:
                break
            gewinn += ZIEL_LUFS - ist
        return fertig, gewinn, gewinn_feld, schritte

    def miss_abstand(geraeusche, gewinn, gewinn_feld):
        """Abstand Stimme zu Geraeuschen in der fertigen Spur (beide mit demselben Gewinn-Verlauf wie die Mischung)."""
        g_lin = (10.0 ** (gewinn_feld / 20.0))[:, None]
        abstand = {'fenster_min': None, 'wort_min': None, 'summe_max': None, 'orte': [], 'wort_orte': [], 'woerter_unmessbar': [], 'fluester': []}
        if not geraeusche.any():
            return abstand
        ref = stimme_lufs + gewinn
        s_g = leistung_summe(k_gewichtet(geraeusche * g_lin))
        pg = lu_feld(fenster_leistung(s_g, starts, fenster))
        abstand['summe_max'] = float(pg.max() - ref)
        # Fluestersaetze: lautestes Fenster der Geraeusche, das ganz im Satz liegt (kurzer Satz: der ganze Satz)
        abstand['fluester'] = []
        for nr in lauf.fluester:
            if von_satz <= nr <= bis_satz:
                ia, ib = max(0, int((z.satz(nr)['start'] - t0) * RATE)), min(n, int((z.satz(nr)['ende'] - t0) * RATE))
                drin = (starts >= ia) & (starts + fenster <= ib)
                if drin.any():
                    abstand['fluester'].append((nr, float(pg[drin].max() - ref)))
                elif ib > ia:
                    abstand['fluester'].append((nr, lu((s_g[ib] - s_g[ia]) / (ib - ia)) - ref))
        if not stimme_da:
            return abstand
        s_v = leistung_summe(k_gewichtet(stimme2 * g_lin))
        pv = lu_feld(fenster_leistung(s_v, starts, fenster))
        gilt = im_sprechen & (pv > ref + WAECHTER_BODEN_DB)
        if gilt.any():
            diff = np.where(gilt, pv - pg, np.inf)
            abstand['fenster_min'] = float(diff.min())
            for i in np.argsort(diff)[:3]:
                abstand['orte'].append((float(mitte_t[i] - t0), float(diff[i])))
        abstand['fenster_leise'] = int((im_sprechen & ~(pv > ref + WAECHTER_BODEN_DB)).sum())
        abstand['fenster_anzahl'] = int(im_sprechen.sum())
        werte = []
        for nr in range(von_satz, bis_satz + 1):
            for w in z.satz(nr)['woerter']:
                ia, ib = max(0, int((w['s'] - t0) * RATE)), min(n, int((w['e'] - t0) * RATE))
                if ib - ia < int(0.03 * RATE):
                    abstand['woerter_unmessbar'].append((nr, w['w'], 'kürzer als 30 ms'))
                    continue
                a_v = lu((s_v[ib] - s_v[ia]) / (ib - ia))
                a_g = lu((s_g[ib] - s_g[ia]) / (ib - ia))
                if a_v < ref + WORT_BODEN_DB:
                    abstand['woerter_unmessbar'].append((nr, w['w'], 'klingt %.0f dB unter der Stimme' % (ref - a_v)))
                    continue
                werte.append((a_v - a_g, nr, w['w'], w['s'] - t0))
        if werte:
            werte.sort()
            abstand['wort_min'] = werte[0][0]
            abstand['wort_orte'] = werte[:3]
            abstand['wort_anzahl'] = len(werte)
        return abstand

    # Der Begrenzer drueckt die Spitzen der Stimme etwas. Reicht der Abstand danach nicht, haelt der Waechter mehr Reserve.
    reserve, runden = SUMME_RESERVE_DB, 0
    while True:
        runden += 1
        geraeusche, waechter_max, waechter_stellen = waechter(reserve)
        fertig, gewinn, gewinn_feld, schritte = meistere(geraeusche)
        abstand = miss_abstand(geraeusche, gewinn, gewinn_feld)
        knapp = min([v for v in (abstand['fenster_min'], abstand['wort_min']) if v is not None] or [99.0])
        if abstand['summe_max'] is not None:
            knapp = min(knapp, -abstand['summe_max'])
        if knapp >= -SUMME_MAX_DB + 0.1 or runden >= 4:
            break
        reserve += (-SUMME_MAX_DB + 0.1 - knapp) + 0.2
    gueltig = stimme_da and not saetze_ohne

    # ---------------------------------------------------------- schreiben
    wav = os.path.join(lauf.aus, 'mix_%s.wav' % name)
    pruefsumme, groesster = schreibe_wav(wav, fertig)
    probe = None
    if not lauf.args.ohne_probe:
        probe = os.path.join(lauf.aus, 'mix_%s_probe.mp3' % name)
        if not schreibe_mp3(wav, probe):
            probe = None

    # ---------------------------------------------------------- messen: die geschriebene Datei
    y = lade_audio(wav)
    _GELESEN.pop(wav, None)
    k_y = k_gewichtet(y)
    mess = {}
    with wave.open(wav, 'rb') as w:                                    # das Format steht im Kopf der geschriebenen Datei
        mess['format'] = (w.getnchannels(), w.getframerate(), 8 * w.getsampwidth(), w.getnframes())
    mess['abtastwerte'], mess['bilder'] = y.shape[0], y.shape[0] / float(BILD)
    mess['lufs'] = lufs_integriert(k_y)
    mess['spitze_echt'] = db(spitzen_huelle(y).max())
    mess['spitze_abtast'] = db(np.abs(y).max())
    mess['ffmpeg_lufs'], mess['ffmpeg_spitze'] = ffmpeg_messung(wav)
    del k_y
    begr_feld = gewinn_feld - gewinn
    mess['begrenzer_max'] = float(-begr_feld.min())
    mess['begrenzer_anteil'] = float((begr_feld < -0.5).mean() * 100.0)
    mess['begrenzer_sprung'] = float(np.abs(np.diff(begr_feld)).max()) if n > 1 else 0.0
    mess['gewinn'] = gewinn
    mess['schritte'] = schritte
    mess['reserve'], mess['runden'] = reserve, runden
    mess['stimme_lufs'] = stimme_lufs
    mess['stimme_im_mix'] = stimme_lufs + gewinn if stimme_gemessen else None
    # laengste Strecke digitaler Stille
    null = np.concatenate(([0], (np.abs(y).max(axis=1) == 0).astype(np.int8), [0]))
    wechsel = np.nonzero(np.diff(null))[0]
    mess['stille_max'] = float((wechsel[1::2] - wechsel[0::2]).max() / RATE) if len(wechsel) else 0.0
    mess['anfang'], mess['ende'] = db(np.abs(y[0]).max()), db(np.abs(y[-1]).max())
    mess['kanten_max'] = db(max(kanten)) if kanten else None

    g_lin = (10.0 ** (gewinn_feld / 20.0))[:, None]
    if lauf.args.spuren:                                               # Einzelspuren zum Pruefen: zusammen ergeben sie die Mischung
        schreibe_wav(os.path.join(lauf.aus, 'mix_%s_spur_stimme.wav' % name), stimme2 * g_lin)
        schreibe_wav(os.path.join(lauf.aus, 'mix_%s_spur_geraeusche.wav' % name), geraeusche * g_lin)
        schreibe_wav(os.path.join(lauf.aus, 'mix_%s_spur_musik.wav' % name), musik * g_lin)
    # Musik zur Stimme
    musik_mess = None
    if musik_da:
        k_mm = k_gewichtet(musik * g_lin)
        s_mm = leistung_summe(k_mm)
        ref = stimme_lufs + gewinn
        sp = [(max(0, int((a_ - t0) * RATE)), min(n, int((b_ - t0) * RATE))) for a_, b_ in spannen_musik]
        sp = [(a_, b_) for a_, b_ in sp if b_ - a_ >= int(0.4 * RATE)]
        im = lufs_integriert(k_mm, sp, s_mm) if sp else None
        f3, h3 = 3 * RATE, RATE // 2
        st3 = np.arange(0, max(1, n - f3 + 1), h3)
        kp = lu_feld(fenster_leistung(s_mm, st3, f3))
        anteil = np.array([d_musik[s:s + f3].mean() for s in st3])
        nur_sprechen = (anteil > 0.97) & (kp > ref - 50.0)
        hebung = MUSIK_PAUSE_DB * (1.0 - d_musik) * (1.0 - rand)
        musik_mess = {'sprechen': None if im is None else ref - im,
                      'kurz_min': float(ref - kp[nur_sprechen].max()) if nur_sprechen.any() else None,
                      'kurz_max': float(ref - kp[nur_sprechen].min()) if nur_sprechen.any() else None,
                      'hebung_max': float(hebung.max()), 'hebung_bei': float(np.argmax(hebung) / RATE)}
        # Was jede Sprechpause wirklich erreicht (die Rampen brauchen Zeit: volle Anhebung erst ab MUSIK_VOR + MUSIK_NACH)
        kanten_t = [t0] + [v for sp_ in spannen_musik for v in sp_] + [t0 + n / float(RATE)]
        pausen = []
        for i in range(0, len(kanten_t), 2):
            pa, pb = kanten_t[i], kanten_t[i + 1]
            ia, ib = max(0, int((pa - t0) * RATE)), min(n, int((pb - t0) * RATE))
            if pb - pa >= MUSIK_LUECKE and ib > ia:
                pausen.append((pa - t0, pb - pa, float(hebung[ia:ib].max())))
        musik_mess['pausen'] = pausen
        del k_mm, s_mm
    del g_lin

    # ---------------------------------------------------------- Pruefungen
    pruef = []

    def pruefe(text, gut, wert, hart=True):
        pruef.append((text, bool(gut), wert, hart))

    pruefe('Länge = Bilder × 1600 Abtastwerte', y.shape[0] == n and n % BILD == 0, '%d Abtastwerte = %d Bilder = %.4f s' % (y.shape[0], y.shape[0] // BILD, y.shape[0] / RATE))
    pruefe('Format Stereo, 48 kHz, 24 bit (aus der Datei gelesen)', mess['format'][:3] == (2, RATE, BITS) and mess['format'][3] == n,
           '%d Kanäle, %d Hz, %d bit, %d Abtastwerte' % mess['format'])
    if stimme_da:
        pruefe('Gesamtpegel −14 LUFS (±%.1f)' % LUFS_TOLERANZ, abs(mess['lufs'] - ZIEL_LUFS) <= LUFS_TOLERANZ, '%.2f LUFS' % mess['lufs'])
    else:
        pruefe('Gesamtpegel −14 LUFS', False, 'nicht geprüft: die Stimme fehlt (gemessen %.2f LUFS)' % mess['lufs'], hart=False)
    pruefe('Echte Spitze höchstens −1 dBFS', mess['spitze_echt'] <= SPITZE_MAX_DB, '%.2f dBFS' % mess['spitze_echt'])
    if abstand['fenster_min'] is not None:
        pruefe('Stimme ≥ 6 dB über den Geräuschen (400-ms-Fenster im Sprechen)', abstand['fenster_min'] >= -SUMME_MAX_DB, 'kleinster Abstand %.1f dB' % abstand['fenster_min'])
    if abstand['wort_min'] is not None:
        pruefe('Stimme ≥ 6 dB über den Geräuschen (jedes Wort für sich)', abstand['wort_min'] >= -SUMME_MAX_DB, 'kleinster Abstand %.1f dB' % abstand['wort_min'])
    if abstand['summe_max'] is not None:
        pruefe('Alle Geräusche zusammen ≤ Stimme −6 dB (auch in Pausen)', abstand['summe_max'] <= SUMME_MAX_DB + 0.05, 'lautestes Fenster %.1f dB zur Stimme' % abstand['summe_max'])
    if musik_mess and musik_mess['sprechen'] is not None:
        pruefe('Musik beim Sprechen 21 bis 25 LU unter der Stimme', MUSIK_UNTER[0] - 0.05 <= musik_mess['sprechen'] <= MUSIK_UNTER[1] + 0.05, '%.1f LU' % musik_mess['sprechen'])
    if kanten:
        pruefe('Jeder Ton beginnt und endet in einer Blende (kein Knacksen)', mess['kanten_max'] <= -40.0, 'größter Randwert %.0f dB zum Ton' % mess['kanten_max'])
    pruefe('Begrenzer arbeitet weich (kein Sprung)', mess['begrenzer_sprung'] <= 0.05, 'größter Schritt %.4f dB je Abtastwert' % mess['begrenzer_sprung'])
    pruefe('Keine Übersteuerung beim Schreiben', groesster < 8388607, 'größter Wert %d von 8388607' % groesster)
    if stimme_da or geraeusche.any() or musik_da:
        pruefe('Keine digitale Stille über 0,5 s', mess['stille_max'] <= 0.5, 'längste Strecke %.3f s' % mess['stille_max'], hart=not fehlend and not saetze_ohne)
    if abstand['fluester']:
        lautester = max(v for _, v in abstand['fluester'])
        pruefe('Flüstersätze: kein lauter Ton (alle Geräusche im Satz höchstens %s dB zur Stimme)' % zahl(FLUESTER_SUMME_MAX_DB, '%+.0f'),
               lautester <= FLUESTER_SUMME_MAX_DB, ', '.join('Satz %d: %.1f dB' % (nr, v) for nr, v in abstand['fluester']))
    pruefe('Alle Töne des Plans sind da', not fehlend, 'es fehlen %d Dateien (%d Einsätze)' % (len(fehlend), sum(len(v) for v in fehlend.values())) if fehlend else 'vollständig', hart=False)
    pruefe('Jeder Eintrag des Plans ist gesetzt', not entfallen and not fehlend,
           '; '.join(([] if not entfallen else ['%d entfallen (Eintrag %s)' % (len(entfallen), ', '.join(str(x[0]['nr']) for x in entfallen))])
                     + ([] if not fehlend else ['%d ohne Datei' % sum(len(v) for v in fehlend.values())])) or 'vollständig', hart=False)
    pruefe('Stimme für alle Sätze da', not saetze_ohne, 'fehlt für Sätze %s' % bereiche(saetze_ohne) if saetze_ohne else 'vollständig', hart=False)

    ergebnis = {'name': name, 'wav': wav, 'probe': probe, 'pruefsumme': pruefsumme, 'gesetzt': gesetzt, 'fehlend': fehlend, 'mess': mess,
                'abstand': abstand, 'musik_info': musik_info, 'musik_mess': musik_mess, 'pruef': pruef, 'hinweise': hinweise,
                'bild_von': bild_von, 'bild_bis': bild_bis, 'von_satz': von_satz, 'bis_satz': bis_satz, 'kurz': kurz,
                'endet_offen': endet_offen, 'stimme_da': stimme_da, 'stimme_gemessen': stimme_gemessen, 'saetze_ohne': saetze_ohne,
                'geschaetzt': geschaetzt, 'waechter_max': waechter_max, 'waechter_stellen': waechter_stellen,
                'gueltig': gueltig and not fehlend and not entfallen, 't0': t0,
                'entfallen': entfallen, 'planmaessig': planmaessig, 'fluester_kappen': fluester_kappen,
                'anzahl_eintraege': len(eintraege), 'letztes_wort': letztes_wort - t0, 'musik_da': musik_da,
                'ohne_musik': bool(lauf.args.ohne_musik)}
    return ergebnis


def bereiche(nummern):
    """[1, 2, 3, 7] -> '1–3, 7'"""
    aus, nummern = [], sorted(nummern)
    i = 0
    while i < len(nummern):
        j = i
        while j + 1 < len(nummern) and nummern[j + 1] == nummern[j] + 1:
            j += 1
        aus.append('%d' % nummern[i] if i == j else '%d–%d' % (nummern[i], nummern[j]))
        i = j + 1
    return ', '.join(aus)


def zeile(e, ts, t0, soll, gewinn, laenge, bemerkung, gekuerzt=None):
    return {'nr': e['nr'], 'szene': e['szene'], 'satz': e['satz'], 'wort': e.get('wort'), 'versatz': float(e.get('versatz_s') or 0.0),
            'zeit': ts - t0, 'filmzeit': ts, 'sound_id': e['sound_id'], 'art': e.get('art'), 'plan_db': float(e['lautstaerke_db']),
            'soll': soll, 'gewinn': gewinn, 'laenge': laenge, 'gekuerzt': gekuerzt, 'bemerkung': bemerkung or ''}


# ================================================================ Bericht
def zahl(wert, form='%.1f'):
    return '–' if wert is None else (form % wert).replace('-', '−')


def bericht(lauf, e):
    m = e['mess']
    titel = {'teil1': 'Teil 1', 'teil2': 'Teil 2', 'teil3': 'Teil 3', 'gesamt': 'langer Film'}.get(e['name'], e['name'])
    z = ['# aceleben01 – Mischung %s' % titel, '',
         'Geschrieben von `werkzeug/mische_ton.py`. Nicht von Hand ändern, das Werkzeug überschreibt die Datei.', '']
    schlecht = [p for p in e['pruef'] if not p[1]]
    z += ['## Stand', '']
    if not schlecht:
        z.append('- **Alle Prüfungen bestanden.** Die Spur ist fertig.')
    else:
        z.append('- **Nicht fertig: %d von %d Prüfungen nicht bestanden** (%s).' % (len(schlecht), len(e['pruef']), '; '.join(p[0] for p in schlecht)))
    z.append('- Datei: `%s`, Sätze %d bis %d, Bilder %d bis %d (%d Bilder bei 30 Bildern je Sekunde), Länge %.4f s (%s).' % (
        os.path.relpath(e['wav'], PROJEKT), e['von_satz'], e['bis_satz'], e['bild_von'], e['bild_bis'] - 1, e['bild_bis'] - e['bild_von'],
        m['abtastwerte'] / RATE, uhr(m['abtastwerte'] / RATE)))
    z.append('- Prüfsumme (SHA-256): `%s`' % e['pruefsumme'])
    if e['probe']:
        z.append('- Zum Anhören: `%s` (MP3, 192 kbit/s).' % os.path.relpath(e['probe'], PROJEKT))
    z.append('- Stimme: %s.' % (lauf.stimme_quelle or 'fehlt'))
    if e['saetze_ohne']:
        z.append('- **Die Stimme fehlt für die Sätze %s.** %s' % (bereiche(e['saetze_ohne']), 'Diese Spur ist nur eine Probe.' if e['stimme_da'] else 'Diese Spur ist nur eine Probe ohne Stimme. Der Stimm-Pegel ist angenommen (%.1f LUFS), der Gesamtpegel ist nicht auf −14 LUFS gebracht.' % STIMME_ANNAHME_LUFS))
    if e['geschaetzt']:
        z.append('- **Die Zeiten der Sätze %s sind geschätzt.** Die Töne sitzen dort nur ungefähr.' % bereiche(e['geschaetzt']))
    anzahl_gesetzt = sum(1 for g in e['gesetzt'] if g['gewinn'] is not None)
    z.append('- Töne: %d Einträge im Plan für diesen Abschnitt, %d gesetzt, %d fehlen (%d Dateien), %d entfallen%s.' % (
        e['anzahl_eintraege'], anzahl_gesetzt, sum(len(v) for v in e['fehlend'].values()), len(e['fehlend']), len(e['entfallen']),
        '' if not e['planmaessig'] else ', %d laut Plan nur im langen Film' % len(e['planmaessig'])))
    for x, grund in e['entfallen']:
        z.append('- **Eintrag %d (`%s`, %s Satz %d, %s) liegt nicht in der Spur:** %s Das ist ein Fehler, bis der Plan geändert ist.' % (
            x['nr'], x['sound_id'], x['szene'], x['satz'], ('„%s“' % x['wort']) if x.get('wort') else 'Satzanfang', grund))
    for k in e['fluester_kappen']:
        z.append('- Flüstersatz %d: `%s` (Eintrag %d, Plan %s) ist nur im Satz auf %s gesenkt, ab %s.%s Bitte anhören.' % (
            k['satz'], k['sound_id'], k['nr'], zahl(k['plan'], '%+.0f'), zahl(FLUESTER_DECKEL_DB, '%+.0f'), uhr(k['ab']),
            (' Die %.2f s davor liegt er auf Plan-Pegel.' % k['davor']) if k['davor'] > 0.005 else ' Er beginnt im Satz.'))
    if e['ohne_musik']:
        z.append('- Musik: mit `--ohne-musik` gemischt.')
    else:
        for i in e['musik_info']:
            if i.get('fehlt'):
                z.append('- Musik Teil %d: **fehlt** (`ton/musik/teil%d.wav` oder `.mp3`). Gemischt ohne Musik.' % (i['teil'], i['teil']))
            else:
                z.append('- Musik Teil %d: `%s`, %.2f s lang (gebraucht %.2f s)%s.' % (i['teil'], i['datei'], i['laenge_datei'], i['bedarf'], ', **zu kurz**' if i.get('zu_kurz') else ''))
    z.append('- Szenengrenzen: %s (%d Szenen).' % (lauf.szenen_quelle, len(lauf.szenen)))
    z.append('- %s' % ('Kurzteil: ohne die Übergangs-Töne, die nur im langen Film liegen.' if e['kurz'] else 'Langer Film: mit den Übergangs-Tönen von D01 und G01.'))
    z.append('- Ende: %s' % ('Geräusche und Musik klingen in den letzten 0,4 s aus. Letztes Wort endet bei %s, %.2f s vor dem Ende.' % (uhr(e['letztes_wort']), m['abtastwerte'] / RATE - e['letztes_wort'])
                             if e['endet_offen'] else 'Loop. Kein Ausklang, nur die Pflicht-Blende von 30 ms. Die Atmo schließt an Sekunde 0 an.'))
    for h in e['hinweise']:
        z.append('- ' + h)

    z += ['', '## Prüfungen', '', '| Prüfung | Ergebnis | Wert |', '|---|---|---|']
    for text, gut, wert, _ in e['pruef']:
        z.append('| %s | %s | %s |' % (text, 'bestanden' if gut else '**NICHT bestanden**', str(wert).replace('-', '−')))

    z += ['', '## Messwerte', '', '| Was | Wert |', '|---|---|']
    z.append('| Länge | %d Abtastwerte = %d Bilder = %.4f s |' % (m['abtastwerte'], m['abtastwerte'] // BILD, m['abtastwerte'] / RATE))
    z.append('| Gesamtpegel (eigene Messung nach BS.1770) | %s LUFS |' % zahl(m['lufs'], '%.2f'))
    z.append('| Gesamtpegel (Gegenmessung ffmpeg ebur128) | %s LUFS |' % zahl(m['ffmpeg_lufs'], '%.1f'))
    z.append('| Echte Spitze (eigene Messung, vierfach) | %s dBFS |' % zahl(m['spitze_echt'], '%.2f'))
    z.append('| Echte Spitze (Gegenmessung ffmpeg) | %s dBFS |' % zahl(m['ffmpeg_spitze'], '%.1f'))
    z.append('| Spitze der Abtastwerte | %s dBFS |' % zahl(m['spitze_abtast'], '%.2f'))
    z.append('| Stimme vor der Mischung (nur gesprochene Stellen, ohne Flüstern) | %s LUFS%s |' % (zahl(m['stimme_lufs'], '%.2f'), '' if e['stimme_gemessen'] else ' (angenommen)'))
    z.append('| Stimme in der Mischung | %s LUFS |' % zahl(m['stimme_im_mix'], '%.2f'))
    z.append('| Verstärkung der ganzen Mischung | %s dB (%d Schritte bis zum Ziel) |' % (zahl(m['gewinn'], '%+.2f'), m['schritte']))
    z.append('| Begrenzer: stärkste Absenkung | %s dB |' % zahl(m['begrenzer_max'], '%.2f'))
    z.append('| Begrenzer: Anteil der Zeit mit mehr als 0,5 dB | %s %% |' % zahl(m['begrenzer_anteil'], '%.2f'))
    a = e['abstand']
    z.append('| Stimme über den Geräuschen, kleinster Abstand (400-ms-Fenster im Sprechen) | %s dB |' % zahl(a['fenster_min']))
    z.append('| Stimme über den Geräuschen, kleinster Abstand (je Wort) | %s dB |' % zahl(a['wort_min']))
    z.append('| Alle Geräusche zusammen, lautestes 400-ms-Fenster zur Stimme | %s dB |' % zahl(a['summe_max']))
    z.append('| Wächter (hält die −6 dB): stärkste Absenkung der Geräusche | %s dB (Reserve %.1f dB, %d Durchgang%s) |' % (zahl(e['waechter_max']), m['reserve'], m['runden'], '' if m['runden'] == 1 else 'e'))
    if e['musik_mess']:
        mm = e['musik_mess']
        z.append('| Musik beim Sprechen (unter der Stimme) | %s LU |' % zahl(mm['sprechen']))
        z.append('| Musik beim Sprechen, 3-s-Fenster (von bis) | %s bis %s LU |' % (zahl(mm['kurz_min']), zahl(mm['kurz_max'])))
        z.append('| Musik in Sprechpausen: größte Anhebung | %s dB bei %s |' % (zahl(mm['hebung_max'], '%+.1f'), uhr(mm['hebung_bei'])))
        if mm.get('pausen'):
            werte = sorted(v for _, _, v in mm['pausen'])
            z.append('| Musik in Sprechpausen: erreichte Anhebung je Pause (%d Pausen ab %.2f s) | Mitte %s dB, kleinste %s dB, größte %s dB; %d Pausen mit mindestens 5 dB |' % (
                len(werte), MUSIK_LUECKE, zahl(werte[len(werte) // 2], '%+.1f'), zahl(werte[0], '%+.1f'), zahl(werte[-1], '%+.1f'), sum(1 for v in werte if v >= 5.0)))
    z.append('| Längste Strecke digitaler Stille | %.3f s |' % m['stille_max'])
    z.append('| Erster und letzter Abtastwert | %s und %s dBFS |' % (zahl(m['anfang'], '%.0f'), zahl(m['ende'], '%.0f')))
    if a['orte']:
        z += ['', 'Die engsten Stellen (400-ms-Fenster): ' + ', '.join('%s (%.1f dB)' % (uhr(t), w) for t, w in a['orte']) + '.']
    if a['wort_orte']:
        z += ['', 'Die engsten Wörter: ' + ', '.join('Satz %d „%s“ bei %s (%.1f dB)' % (nr, w, uhr(t), wert) for wert, nr, w, t in a['wort_orte']) + '.']
    if a.get('fenster_leise'):
        z += ['', '%d von %d Fenstern im Sprechen sind nicht gewertet: Die Stimme ist dort mehr als %d dB leiser als sonst (das Wort ist schon verklungen, die Wortzeit läuft noch).' % (a['fenster_leise'], a['fenster_anzahl'], -WAECHTER_BODEN_DB)]
    if a['woerter_unmessbar']:
        z += ['', 'Nicht gewertete Wörter (%d): ' % len(a['woerter_unmessbar']) + ', '.join('Satz %d „%s“ (%s)' % (nr, w, grund) for nr, w, grund in a['woerter_unmessbar'][:12])
              + (' und weitere.' if len(a['woerter_unmessbar']) > 12 else '.')]

    if a.get('fluester'):
        z += ['', 'Flüstersätze, lautestes Fenster aller Geräusche im Satz (zur lauten Stimme): ' + ', '.join('Satz %d: %s dB' % (nr, zahl(v)) for nr, v in a['fluester']) + '.']
    if e['musik_mess'] and e['musik_mess'].get('pausen'):
        z += ['', 'Musik je Sprechpause (Beginn, Länge, erreichte Anhebung): ' + ', '.join('%s, %.2f s, %s dB' % (uhr(t), l, zahl(v, '%+.1f')) for t, l, v in e['musik_mess']['pausen']) + '.',
              '', 'Die vollen %+.0f dB erreicht die Musik erst in Pausen ab %.2f s (%.2f s hinauf, %.2f s herunter).' % (MUSIK_PAUSE_DB, MUSIK_VOR + MUSIK_NACH, MUSIK_NACH, MUSIK_VOR)]
    if e['waechter_stellen']:
        st = e['waechter_stellen']
        z += ['', 'Der Wächter nimmt an %d Stellen mehr als 1 dB weg (dort wären die Geräusche sonst zu nah an der Stimme): ' % len(st)
              + ', '.join('%s bis %s (%.1f dB)' % (uhr(a_), uhr(b_), w) for a_, b_, w in st[:40]) + (' und weitere.' if len(st) > 40 else '.')]
    z += ['', '## Fehlende Töne', '']
    if not e['fehlend']:
        z.append('Keine. Alle Töne des Plans sind da.')
    else:
        z += ['Diese Dateien fehlen in `ton/sfx/`. Die Mischung lief ohne sie weiter.', '', '| sound_id | Einsätze | Stellen |', '|---|---|---|']
        for sid in sorted(e['fehlend']):
            l = e['fehlend'][sid]
            z.append('| `%s` | %d | %s |' % (sid, len(l), ', '.join('%s S%d' % (x['szene'], x['satz']) for x in l)))

    z += ['', '## Jeder Ton', '',
          'Zeit = Beginn im Teil (hörbarer Anfang). Pegel = Abstand zur Stimme in dB, vor der Absenkung beim Sprechen. '
          'Verstärkung = was die Datei bekommen hat, damit sie auf diesem Pegel liegt.', '',
          '| Nr | Szene | Satz | Wort | Zeit | Filmzeit | sound_id | Art | Pegel | Verstärkung | Länge | gekürzt? | Bemerkung |', '|---|---|---|---|---|---|---|---|---|---|---|---|---|']
    for g in e['gesetzt']:
        wort = (g['wort'] or 'Satzanfang') + ('' if not g['versatz'] else ' %+.2f s' % g['versatz']).replace('-', '−')
        gek = '–' if g['gewinn'] is None else ('nein' if not g['gekuerzt'] else ('nein (Schleife)' if g['gekuerzt'] == 'Schleife' else 'ja: ' + g['gekuerzt']))
        z.append('| %d | %s | %d | %s | %s | %.3f | `%s` | %s | %s | %s | %s | %s | %s |' % (
            g['nr'], g['szene'], g['satz'], wort, uhr(g['zeit']) if g['zeit'] >= 0 else '−' + uhr(-g['zeit']), g['filmzeit'], g['sound_id'], g['art'],
            zahl(g['soll'], '%+.0f'), zahl(g['gewinn'], '%+.1f dB'), zahl(g['laenge'], '%.2f s'), gek, g['bemerkung']))

    eigene = [w for w in WARNUNGEN if w.startswith(e['name'] + ':') or not re.match(r'^(teil\d|gesamt):', w)]
    if eigene:
        z += ['', '## Warnungen', '']
        z += ['- ' + w for w in eigene]
    z += ['', '## So wurde gemischt', '',
          '- Lautheit nach ITU-R BS.1770 (K-Gewichtung, 400-ms-Blöcke, Tore bei −70 LUFS und −10 LU), in numpy nachgebaut. Alles als Stereo gemessen, so wie es in der Spur liegt.',
          '- Pegel je Ton: Stimme (gemessen) + Abstand aus dem Plan − eigene Lautheit des Tons. Raumton: Lautheit über die ganze Schleife. Ereignis: lautestes 400-ms-Fenster.',
          '- Beim Sprechen: Raumtöne %+.0f dB, Ereignisse %+.0f dB. Herunter in %.2f s vor dem Wort, zurück in %.2f s nach dem Wort. Lücken bis %.2f s zählen als Sprechen.' % (
              lauf.absenkung['atmo'], lauf.absenkung['ereignis'], SPRECH_VOR, SPRECH_NACH, SPRECH_LUECKE),
          '- Wächter: Sind alle Geräusche zusammen lauter als Stimme −6 dB (im 400-ms-Fenster oder in einem Wort), senkt er sie an dieser Stelle weich ab.',
          '- Jeder Ton: Blende mindestens 30 ms am Anfang und am Ende. Der hörbare Anfang liegt genau am Wortanfang plus Versatz.',
          '- Ein Ereignis darf dauer_s × %.2f + %.2f s lang sein. Längere Dateien werden gekürzt und ausgeblendet.' % DAUER_SPIEL,
          '- Ein früherer Ton weicht dem nächsten Ton derselben Art an einem anderen Wort (%.2f s Blende). Er wird gekürzt, nicht verschoben.' % NACHBAR_AUS,
          '- Über die Szenengrenze klingt ein Geräusch in 0,4 s aus. Eine Schleife läuft bis zum Ende von bis_satz (oder bis bis_wort) und blendet 0,4 s aus, die neue Atmo blendet 0,4 s ein.',
          '- Flüstersätze %s: im Satz ist kein Ton lauter als %s dB zur Stimme. Ein lauterer Ton, der vorher beginnt, bleibt bis zum Satz auf seinem Plan-Pegel und geht in %.1f s weich hinunter. Musik 25 LU unter der Stimme, keine Anhebung.' % (', '.join(str(nr) for nr in lauf.fluester), zahl(FLUESTER_DECKEL_DB, '%+.0f'), RAND_RAMPE),
          '- Ein Eintrag, der nach dem Ende seiner Szene begänne, entfällt (seine Quelle ist nicht mehr im Bild). Das zählt als Fehler, bis der Plan geändert ist.',
          '- Musik: beim Sprechen %.0f LU unter der Stimme (Rahmen 21 bis 25), in Sprechpausen %+.0f dB.' % (MUSIK_MITTE, MUSIK_PAUSE_DB),
          '- Am Schluss: ganze Mischung auf −14 LUFS, Begrenzer mit 4 ms Vorschau hält die echte Spitze unter −1 dBFS.']
    return '\n'.join(z) + '\n'


# ================================================================ Hauptprogramm
def haupt():
    p = argparse.ArgumentParser(description='Mischt den Ton von aceleben01 (Stimme, Geräusche, Musik) je Teil.')
    p.add_argument('--teil', required=True, choices=['1', '2', '3', 'alle'], help='welcher Teil. alle = Teil 1 bis 3 und der lange Film')
    p.add_argument('--ohne-musik', action='store_true', help='ohne Musik mischen, auch wenn sie da ist')
    p.add_argument('--ohne-probe', action='store_true', help='keine MP3 zum Anhören schreiben')
    p.add_argument('--streng', action='store_true', help='mit Fehler enden, wenn eine Prüfung nicht bestanden ist (auch: Ton fehlt, Eintrag entfällt, Stimme fehlt)')
    p.add_argument('--spuren', action='store_true', help='auch die drei Einzelspuren schreiben (Stimme, Geräusche, Musik), zum Prüfen')
    p.add_argument('--sfx', help='(nur zum Erproben) anderer Ordner mit den Geräuschen')
    p.add_argument('--musik', help='(nur zum Erproben) anderer Ordner mit der Musik')
    p.add_argument('--aus', help='(nur zum Erproben) anderer Ordner für die Ausgabe')
    args = p.parse_args()

    lauf = Lauf(args)
    os.makedirs(lauf.aus, exist_ok=True)
    z = lauf.zeiten
    grenzen = {t['teil']: lauf.teil_bilder(t['teil']) for t in lauf.teile}
    teile_musik = [(t, grenzen[t][0] * BILD, grenzen[t][1] * BILD) for t in sorted(grenzen)]
    letzter = max(grenzen)
    ergebnisse = []
    auftraege = sorted(grenzen) if args.teil == 'alle' else [int(args.teil)]
    for t in auftraege:
        von, bis, info = grenzen[t]
        ergebnisse.append(mische(lauf, 'teil%d' % t, von, bis, info['von_satz'], info['bis_satz'], kurz=True, endet_offen=(t != letzter),
                                 teile_musik=[m for m in teile_musik if m[0] == t]))
    if args.teil == 'alle':
        ergebnisse.append(mische(lauf, 'gesamt', 0, z.bilder, 1, z.anzahl, kurz=False, endet_offen=False, teile_musik=teile_musik))

    schlecht = False
    for e in ergebnisse:
        pfad = os.path.join(lauf.aus, 'mix_bericht_%s.md' % e['name'])
        with open(pfad, 'w', encoding='utf8') as f:
            f.write(bericht(lauf, e))
        m = e['mess']
        nicht = [x for x in e['pruef'] if not x[1]]
        print('%s: %s, %d Bilder, %.4f s, %.2f LUFS, echte Spitze %.2f dBFS, %d Töne gesetzt, %d Dateien fehlen, %d Einträge entfallen. %s' % (
            e['name'], os.path.relpath(e['wav'], PROJEKT), e['bild_bis'] - e['bild_von'], m['abtastwerte'] / RATE, m['lufs'], m['spitze_echt'],
            sum(1 for g in e['gesetzt'] if g['gewinn'] is not None), len(e['fehlend']), len(e['entfallen']),
            'Alle Prüfungen bestanden.' if not nicht else 'NICHT bestanden: ' + '; '.join('%s (%s)' % (x[0], x[2]) for x in nicht)))
        print('   Bericht: %s   Prüfsumme: %s' % (os.path.relpath(pfad, PROJEKT), e['pruefsumme']))
        hart = [x for x in nicht if x[3]]
        if hart or (args.streng and nicht):
            schlecht = True
    return 1 if schlecht else 0


if __name__ == '__main__':
    try:
        sys.exit(haupt())
    except Abbruch as fehler:
        sys.stderr.write('ABBRUCH: %s\n' % fehler)
        sys.exit(2)
