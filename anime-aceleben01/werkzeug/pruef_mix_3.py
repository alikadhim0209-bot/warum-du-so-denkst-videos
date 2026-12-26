#!/usr/bin/env python3
"""Unabhaengige Pruefung 3 des Misch-Werkzeugs: Musik, fehlende und kaputte Dateien, andere Abtastrate, zweiter Lauf bytegleich.
Aendert nichts am Werkzeug und nichts in ton/. Alle Laeufe schreiben in einen Probe-Ordner (--aus).

Aufruf:  python3 werkzeug/pruef_mix_3.py <Probe-Ordner> <Ordner mit einer Kopie der Geraeusche> [musik] [fehlt] [rate] [blende] [gleich]
         PRUEF_NUR_MESSEN=1 davor: schon vorhandene Laeufe nicht wiederholen, nur neu messen.
"""
import hashlib
import json
import math
import os
import shutil
import subprocess
import sys
import wave

import numpy as np

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)
from pruef_mix_1 import RATE, TON, FLUESTER, lies_wav, lies_zeiten, k_filter, kumul, lk, lufs, echte_spitze, zeit  # noqa: E402

WERKZEUG = os.path.join(HIER, 'mische_ton.py')
MAENGEL = []


def melde(gut, text):
    print('%-8s %s' % ('OK' if gut else 'MANGEL', text), flush=True)
    if not gut:
        MAENGEL.append(text)


def laufe(aus, *args):
    """Startet mische_ton.py. Mit PRUEF_NUR_MESSEN=1 wird ein schon vorhandener Lauf nicht wiederholt (nur neu gemessen)."""
    os.makedirs(aus, exist_ok=True)
    merk = os.path.join(aus, 'pruef_lauf.json')
    if os.environ.get('PRUEF_NUR_MESSEN') == '1' and os.path.exists(merk):
        m = json.load(open(merk, encoding='utf8'))
        if m['args'] == list(args):
            return m['rc'], m['aus'], m['err']
    r = subprocess.run([sys.executable, WERKZEUG] + list(args) + ['--aus', aus], capture_output=True, text=True, cwd=os.path.dirname(HIER))
    json.dump({'args': list(args), 'rc': r.returncode, 'aus': r.stdout, 'err': r.stderr}, open(merk, 'w', encoding='utf8'))
    return r.returncode, r.stdout, r.stderr


def schreibe_wav(pfad, x, rate=RATE, bits=24):
    x = np.atleast_2d(x.T).T
    if bits == 24:
        g = np.clip(np.rint(x * 8388607), -8388608, 8388607).astype('<i4')
        roh = g.reshape(-1).view(np.uint8).reshape(-1, 4)[:, :3].tobytes()
    else:
        roh = np.clip(np.rint(x * 32767), -32768, 32767).astype('<i2').tobytes()
    with wave.open(pfad, 'wb') as w:
        w.setnchannels(x.shape[1])
        w.setsampwidth(bits // 8)
        w.setframerate(rate)
        w.writeframes(roh)


def rosa(n, keim):
    rng = np.random.default_rng(keim)
    sp = np.fft.rfft(rng.standard_normal(n))
    f = np.fft.rfftfreq(n, 1.0 / RATE)
    sp[1:] /= np.sqrt(f[1:])
    sp[f < 40] = 0
    x = np.fft.irfft(sp, n)
    return x * 0.1 / math.sqrt((x * x).mean())


def sha(pfad):
    return hashlib.sha256(open(pfad, 'rb').read()).hexdigest()


def masken(S, n):
    woerter = sorted([w for nr in range(1, 45) for w in S[nr]['woerter']], key=lambda w: w['s'])
    sprechen = np.zeros(n, bool)
    nah = np.zeros(n, bool)
    for w in woerter:
        sprechen[int(w['s'] * RATE):int(w['e'] * RATE)] = True
        nah[max(0, int((w['s'] - 0.30) * RATE)):int((w['e'] + 0.50) * RATE)] = True
    return sprechen, ~nah, woerter


def pruefe_musik(basis, sfx, S):
    print('\n===== Musik (kuenstliche Musik, nur zum Messen) =====')
    n_teil = int(math.floor(S[45]['start'] * 30 + 0.5)) * 1600
    # 1) gleichmaessiges rosa Rauschen, Stereo, laenger als der Teil
    m1 = os.path.join(basis, 'musik1')
    os.makedirs(m1, exist_ok=True)
    schreibe_wav(os.path.join(m1, 'teil1.wav'), np.stack([rosa(150 * RATE, 7), rosa(150 * RATE, 8)], axis=1))
    rc, aus, err = laufe(os.path.join(basis, 'mu1'), '--teil', '1', '--spuren', '--ohne-probe', '--sfx', sfx, '--musik', m1)
    print('  Lauf mu1: Ende-Code %d. %s' % (rc, aus.strip().split('\n')[0][:300]))
    o = os.path.join(basis, 'mu1')
    mix = lies_wav(os.path.join(o, 'mix_teil1.wav'))[0]
    st, mu, ge = [lies_wav(os.path.join(o, 'mix_teil1_spur_%s.wav' % k))[0] for k in ('stimme', 'musik', 'geraeusche')]
    n = mix.shape[0]
    melde(n == n_teil, 'Mit Musik: Laenge %d Abtastwerte (Soll %d)' % (n, n_teil))
    l_mix = lufs(k_filter(mix))
    tp = echte_spitze(mix, 4)
    melde(abs(l_mix + 14) <= 0.5 and tp <= -1.0, 'Mit Musik: %.2f LUFS, echte Spitze %.2f dBFS' % (l_mix, tp))
    ks = k_filter(st)
    l_st = lufs(ks, [(int(S[nr]['start'] * RATE), int(S[nr]['ende'] * RATE)) for nr in range(1, 45) if nr not in FLUESTER])
    km = k_filter(mu)
    pm = (km * km).sum(axis=1)
    sprechen, pause, woerter = masken(S, n)
    t = np.arange(n) / RATE
    fl = np.zeros(n, bool)
    for nr in FLUESTER:
        fl[int((S[nr]['start'] - 0.3) * RATE):int((S[nr]['ende'] + 0.3) * RATE)] = True
    l_spr = float(lk(pm[sprechen & ~fl].mean()))
    melde(21.0 <= l_st - l_spr <= 25.0, 'Musik beim Sprechen: %.1f LU unter der Stimme (Stimme %.2f, Musik %.2f LUFS)' % (l_st - l_spr, l_st, l_spr))
    # 3-s-Fenster ganz im Sprechen (Anteil > 90 %)
    sm = kumul(km)
    f3 = 3 * RATE
    werte = []
    for p in range(0, n - f3, RATE // 2):
        if sprechen[p:p + f3].mean() > 0.80 and not fl[p:p + f3].any():
            werte.append(l_st - float(lk((sm[p + f3] - sm[p]) / f3)))
    print('         3-s-Fenster mit ueber 80 %% Sprechen: %d, Musik %.1f bis %.1f LU unter der Stimme' % (len(werte), min(werte), max(werte)))
    # Pausen: wie viel lauter?
    if (pause & ~fl).sum() > 0:
        # laengste Pausen einzeln
        # groesste Anhebung je Pause: lautestes 100-ms-Stueck in der Pause gegen den Pegel beim Sprechen
        luecken = [(woerter[i]['e'], woerter[i + 1]['s']) for i in range(len(woerter) - 1) if woerter[i + 1]['s'] - woerter[i]['e'] >= 0.5]
        luecken.append((woerter[-1]['e'], n / RATE - 0.4))
        heb = []
        for a, b in luecken:
            if any(S[nr]['start'] - 0.5 < a < S[nr]['ende'] + 0.5 or S[nr]['start'] - 0.5 < b < S[nr]['ende'] + 0.5 for nr in FLUESTER):
                continue
            beste = max(float(lk(pm[p:p + 4800].mean())) for p in range(int(a * RATE), int(b * RATE) - 4800, 480))
            heb.append((beste - l_spr, a, b))
        print('         Pausen ab 0,5 s und nach dem letzten Wort (lautestes 100-ms-Stueck zum Pegel beim Sprechen): ' + ', '.join('%s: %+.1f dB (%.2f s)' % (zeit(a), h, b - a) for h, a, b in heb))
        melde(bool(heb) and 5.3 <= max(h for h, _, _ in heb) <= 6.8, 'Musik in Sprechpausen lauter: bis %+.1f dB (Soll +6), in den Pausen ab 0,5 s im Mittel %+.1f dB' % (max(h for h, _, _ in heb), float(np.mean([h for h, _, _ in heb]))))
        kurz = [(woerter[i]['e'], woerter[i + 1]['s']) for i in range(len(woerter) - 1) if 0.25 <= woerter[i + 1]['s'] - woerter[i]['e'] < 0.9]
        hk = [float(lk(pm[int(a * RATE):int(b * RATE)].mean())) - l_spr for a, b in kurz]
        print('         kuerzere Pausen (0,25 bis 0,9 s): %d, Anhebung im Mittel %+.1f dB, hoechstens %+.1f dB' % (len(kurz), float(np.mean(hk)), max(hk)))
    for nr in FLUESTER:
        a, b = int(S[nr]['start'] * RATE), int(S[nr]['ende'] * RATE)
        lf = float(lk(pm[a:b].mean()))
        lv = float(lk((ks[a:b] ** 2).sum(axis=1).mean()))
        melde(24.0 <= l_st - lf <= 26.5, 'Fluestersatz %d: Musik %.1f LU unter der lauten Stimme (Soll unterer Rand = 25), %.1f LU unter der gefluesterten Stimme' % (nr, l_st - lf, lv - lf))
    # Ende des Teils: klingt die Musik aus?
    e1, e2 = float(np.abs(mu[-int(0.4 * RATE) - 4800:-int(0.4 * RATE)]).max()), float(np.abs(mu[-480:]).max())
    melde(e2 < 0.02 * e1 and np.abs(mu[-1]).max() == 0, 'Musik am Teil-Ende: Spitze vor dem Ausklang %.4f, in den letzten 10 ms %.5f, letzter Wert %.1e' % (e1, e2, np.abs(mu[-1]).max()))
    melde(float(np.abs(mu[:2]).max()) < 1e-4, 'Musik am Anfang: erster Wert %.1e (30 ms Blende)' % np.abs(mu[0]).max())
    # Stimme vorn auch mit Musik: Stimme gegen Geraeusche + Musik
    rest = mix - st
    kr = k_filter(rest)
    ss, sr = kumul(ks), kumul(kr)
    f, h = int(0.4 * RATE), 480
    stt = np.arange(0, n - f + 1, h)
    mitte = (stt + f / 2.0) / RATE
    pv, pr = lk((ss[stt + f] - ss[stt]) / f), lk((sr[stt + f] - sr[stt]) / f)
    imw = np.zeros(len(stt), bool)
    for w in woerter:
        imw |= (mitte >= w['s']) & (mitte <= w['e'])
    # Die Regel "-6 dB" gilt fuer die Geraeusche, nicht fuer Geraeusche + Musik. Darum hier nur zur Kenntnis (Fenster) und je Wort als Pruefung.
    for boden in (-18, -12, -6):
        gilt = imw & (pv > l_st + boden)
        print('         mit Musik, 400-ms-Fenster mit Stimme lauter als %d dB zur lauten Stimme: kleinster Abstand zu Geraeuschen + Musik %.1f dB bei %s, unter 6 dB: %d von %d' % (
            boden, (pv - pr)[gilt].min(), zeit(mitte[gilt][np.argmin((pv - pr)[gilt])]), int(((pv - pr)[gilt] < 6).sum()), int(gilt.sum())))
    je_wort = []
    for w in woerter:
        ia, ib = int(w['s'] * RATE), min(n, int(w['e'] * RATE))
        if ib - ia >= 480:
            je_wort.append((float(lk((ss[ib] - ss[ia]) / (ib - ia)) - lk((sr[ib] - sr[ia]) / (ib - ia))), w['w'], w['s']))
    je_wort.sort()
    melde(je_wort[0][0] >= 6.0, 'Mit Musik: jedes Wort mindestens 6 dB ueber Geraeuschen + Musik: kleinster Abstand %.1f dB ("%s" bei %s)' % (je_wort[0][0], je_wort[0][1], zeit(je_wort[0][2])))

    # 2) Musik als MP3, schwankend laut, zu kurz (100 s)
    m2 = os.path.join(basis, 'musik2')
    os.makedirs(m2, exist_ok=True)
    nn = 100 * RATE
    tt = np.arange(nn) / RATE
    huell = 10 ** ((-6.0 + 6.0 * np.sin(2 * np.pi * tt / 23.0)) / 20.0)
    schreibe_wav(os.path.join(m2, 'roh.wav'), np.stack([rosa(nn, 17) * huell, rosa(nn, 18) * huell], axis=1))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(m2, 'roh.wav'), '-b:a', '192k', os.path.join(m2, 'teil1.mp3')], check=True)
    os.remove(os.path.join(m2, 'roh.wav'))
    rc, aus, err = laufe(os.path.join(basis, 'mu2'), '--teil', '1', '--spuren', '--ohne-probe', '--sfx', sfx, '--musik', m2)
    warn = [z for z in err.split('\n') if 'Musik' in z]
    print('  Lauf mu2 (MP3, schwankend, 100 s): Ende-Code %d. Warnung: %s' % (rc, warn[0][:200] if warn else 'KEINE'))
    melde(rc == 0 and bool(warn), 'Zu kurze Musik: laeuft durch und warnt')
    o = os.path.join(basis, 'mu2')
    mix2 = lies_wav(os.path.join(o, 'mix_teil1.wav'))[0]
    mu2, st2 = lies_wav(os.path.join(o, 'mix_teil1_spur_musik.wav'))[0], lies_wav(os.path.join(o, 'mix_teil1_spur_stimme.wav'))[0]
    l2 = lufs(k_filter(mix2))
    ks2 = k_filter(st2)
    l_st2 = lufs(ks2, [(int(S[nr]['start'] * RATE), int(S[nr]['ende'] * RATE)) for nr in range(1, 45) if nr not in FLUESTER])
    km2 = k_filter(mu2)
    sm2 = kumul(km2)
    werte = []
    for p in range(0, 97 * RATE, RATE // 2):
        if sprechen[p:p + f3].mean() > 0.80 and not fl[p:p + f3].any():
            werte.append(l_st2 - float(lk((sm2[p + f3] - sm2[p]) / f3)))
    spr2 = sprechen & ~fl & (t < 99.0)
    ges = l_st2 - float(lk((km2 * km2).sum(axis=1)[spr2].mean()))
    melde(abs(l2 + 14) <= 0.5 and len(mix2) == n_teil, 'Schwankende Musik: Mischung %.2f LUFS, Laenge stimmt' % l2)
    melde(21.0 <= ges <= 25.0, 'Schwankende Musik (Quelle +-6 dB): beim Sprechen im Ganzen %.1f LU unter der Stimme; 3-s-Fenster %.1f bis %.1f LU' % (ges, min(werte), max(werte)))
    nach = float(np.abs(mu2[int(100.2 * RATE):]).max())
    melde(nach == 0.0, 'Nach dem Ende der zu kurzen Musik ist Ruhe in der Musik-Spur (%.1e)' % nach)

    # 3) --ohne-musik, obwohl Musik da ist
    rc, aus, err = laufe(os.path.join(basis, 'mu3'), '--teil', '1', '--spuren', '--ohne-probe', '--ohne-musik', '--sfx', sfx, '--musik', m1)
    mu3 = lies_wav(os.path.join(basis, 'mu3', 'mix_teil1_spur_musik.wav'))[0]
    melde(rc == 0 and not mu3.any(), '--ohne-musik: Musik-Spur ist leer, obwohl Musik da liegt (Ende-Code %d)' % rc)
    return os.path.join(basis, 'mu3', 'mix_teil1.wav')


def pruefe_fehlt(basis, sfx, S):
    print('\n===== Fehlende und kaputte Dateien =====')
    leer = os.path.join(basis, 'sfx_leer')
    os.makedirs(leer, exist_ok=True)
    rc, aus, err = laufe(os.path.join(basis, 'leer'), '--teil', '1', '--spuren', '--ohne-probe', '--sfx', leer, '--musik', os.path.join(basis, 'gibt_es_nicht'))
    fehlt = [z for z in err.split('\n') if 'FEHLT' in z]
    print('  Lauf ohne ein einziges Geraeusch und ohne Musik: Ende-Code %d, %d Warnungen "FEHLT". %s' % (rc, len(fehlt), aus.strip().split('\n')[0][:260]))
    mix = lies_wav(os.path.join(basis, 'leer', 'mix_teil1.wav'))[0]
    ber = open(os.path.join(basis, 'leer', 'mix_bericht_teil1.md'), encoding='utf8').read()
    plan = json.load(open(os.path.join(TON, 'tonplan.json'), encoding='utf8'))
    ids = sorted(set(e['sound_id'] for e in plan['eintraege'] if e['satz'] <= 44))
    im_bericht = sum(1 for i in ids if '| `%s` |' % i in ber.split('## Fehlende Töne')[1].split('## Jeder Ton')[0])
    melde(rc == 0 and len(fehlt) == len(ids) and im_bericht == len(ids), 'Alles fehlt: laeuft durch, warnt laut je Datei (%d von %d), Bericht listet %d von %d' % (len(fehlt), len(ids), im_bericht, len(ids)))
    melde('Nicht fertig' in ber and 'Musik Teil 1: **fehlt**' in ber, 'Bericht sagt "Nicht fertig" und "Musik fehlt"')
    l = lufs(k_filter(mix))
    melde(abs(l + 14) <= 0.5 and len(mix) == int(math.floor(S[45]['start'] * 30 + 0.5)) * 1600, 'Nur Stimme: %.2f LUFS, Laenge stimmt' % l)
    rc2, _, _ = laufe(os.path.join(basis, 'leer'), '--teil', '1', '--ohne-probe', '--streng', '--sfx', leer)
    melde(rc2 == 1, '--streng bei fehlenden Dateien: Ende-Code %d (Soll 1)' % rc2)

    # kaputte Dateien: leere Datei, nur Stille, Text statt Ton
    kap = os.path.join(basis, 'sfx_kaputt')
    if os.path.isdir(kap):
        shutil.rmtree(kap)
    os.makedirs(kap)
    for f in os.listdir(sfx):
        os.symlink(os.path.join(sfx, f), os.path.join(kap, f))
    for name, inhalt in (('holzwand_bricht', b''), ('druckwelle', b'das ist kein Ton'), ('klippe_abend', None), ('schalen_anstossen', None)):
        p = os.path.join(kap, name + '.wav')
        os.remove(p)
        if inhalt is None:
            schreibe_wav(p, np.zeros(RATE))
        else:
            open(p, 'wb').write(inhalt)
    rc, aus, err = laufe(os.path.join(basis, 'kaputt'), '--teil', '1', '--ohne-probe', '--sfx', kap)
    zeilen = [z for z in err.split('\n') if any(k in z for k in ('holzwand_bricht', 'druckwelle.', 'klippe_abend', 'schalen_anstossen'))]
    print('  Lauf mit kaputten Dateien: Ende-Code %d' % rc)
    for z_ in zeilen[:12]:
        print('     ' + z_[:230])
    if rc not in (0, 1):
        print('     Fehlerausgabe (Ende): ' + err[-600:].replace('\n', ' | '))
    melde(rc in (0, 1) and len(zeilen) >= 4, 'Kaputte Dateien (leer, kein Ton, nur Stille): kein Absturz, Warnung je Datei')


def pruefe_rate(basis, sfx, S):
    print('\n===== Andere Abtastrate und Stereo =====')
    ids = ['holzwand_bricht', 'schalen_anstossen', 'flagge_flattert']
    a, b = os.path.join(basis, 'sfx_r48'), os.path.join(basis, 'sfx_r44')
    for d in (a, b):
        if os.path.isdir(d):
            shutil.rmtree(d)
        os.makedirs(d)
    for i in ids:
        shutil.copy(os.path.join(sfx, i + '.wav'), os.path.join(a, i + '.wav'))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(sfx, ids[0] + '.wav'), '-ar', '44100', '-ac', '2', '-c:a', 'pcm_s16le', os.path.join(b, ids[0] + '.wav')], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(sfx, ids[1] + '.wav'), '-ar', '22050', '-c:a', 'pcm_s16le', os.path.join(b, ids[1] + '.wav')], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(sfx, ids[2] + '.wav'), '-ar', '96000', '-c:a', 'flac', os.path.join(b, ids[2] + '.flac')], check=True)
    for name, d in (('r48', a), ('r44', b)):
        rc, aus, err = laufe(os.path.join(basis, name), '--teil', '1', '--spuren', '--ohne-probe', '--sfx', d)
        print('  Lauf %s: Ende-Code %d' % (name, rc))
    x = lies_wav(os.path.join(basis, 'r48', 'mix_teil1_spur_geraeusche.wav'))[0].sum(axis=1)
    y = lies_wav(os.path.join(basis, 'r44', 'mix_teil1_spur_geraeusche.wav'))[0].sum(axis=1)
    plan = json.load(open(os.path.join(TON, 'tonplan.json'), encoding='utf8'))
    from pruef_mix_1 import wort_start
    for i, was in zip(ids, ('44,1 kHz Stereo 16 bit', '22,05 kHz 16 bit', '96 kHz FLAC')):
        e = [e for e in plan['eintraege'] if e['sound_id'] == i and e['satz'] <= 44][0]
        ts = (wort_start(S[e['satz']], e['wort'], e['vorkommen'] or 1) if e['wort'] else S[e['satz']]['start']) + e['versatz_s']
        p0, p1 = int((ts - 0.2) * RATE), int((ts + 1.5) * RATE)
        u, v = x[p0:p1], y[p0:p1]
        m = 1 << 18
        kor = np.fft.irfft(np.fft.rfft(u, m) * np.conj(np.fft.rfft(v, m)), m)
        lag = int(np.argmax(kor))
        lag = lag - m if lag > m // 2 else lag
        pegel = 10 * math.log10((v * v).sum() / (u * u).sum())
        guete = kor.max() / math.sqrt((u * u).sum() * (v * v).sum())
        melde(abs(lag) <= 96 and abs(pegel) <= 0.5 and guete > 0.9,   # bis 2 ms: der Einsatz einer Datei mit weniger Hoehen wird etwas anders erkannt
              '%s als %s: Versatz %d Abtastwerte, Pegel %+.2f dB, Gleichheit %.3f gegen die 48-kHz-Datei' % (i, was, lag, pegel, guete))


def pruefe_blenden(basis, S):
    """Zwei Toene mit harten Raendern (Sinus, gleich laut von Anfang bis Ende) als einzige Geraeusche:
    flagge_flattert (0,8 s, steht allein), kinderschritte_laub (4 s, wird nach dauer_s gekuerzt) und
    windboe_brandung (4 s, reicht in Satz 42 ueber das Ende der Szene C05)."""
    print('\n===== Blenden, Pegel und Szenengrenze mit Test-Toenen (harte Raender) =====')
    d = os.path.join(basis, 'sfx_sinus')
    os.makedirs(d, exist_ok=True)
    schreibe_wav(os.path.join(d, 'flagge_flattert.wav'), 0.5 * np.sin(2 * np.pi * 1000.0 * np.arange(int(0.8 * RATE)) / RATE + 1.0))
    schreibe_wav(os.path.join(d, 'kinderschritte_laub.wav'), 0.5 * np.sin(2 * np.pi * 700.0 * np.arange(4 * RATE) / RATE + 1.0))
    schreibe_wav(os.path.join(d, 'windboe_brandung.wav'), 0.5 * np.sin(2 * np.pi * 500.0 * np.arange(4 * RATE) / RATE + 1.0))
    rc, aus, err = laufe(os.path.join(basis, 'sinus'), '--teil', '1', '--spuren', '--ohne-probe', '--sfx', d)
    g = lies_wav(os.path.join(basis, 'sinus', 'mix_teil1_spur_geraeusche.wav'))[0]
    st = lies_wav(os.path.join(basis, 'sinus', 'mix_teil1_spur_stimme.wav'))[0]
    l_st = lufs(k_filter(st), [(int(S[nr]['start'] * RATE), int(S[nr]['ende'] * RATE)) for nr in range(1, 45) if nr not in FLUESTER])
    plan = json.load(open(os.path.join(TON, 'tonplan.json'), encoding='utf8'))
    from pruef_mix_1 import wort_start
    woerter = [w for nr in range(1, 45) for w in S[nr]['woerter']]

    def huelle(t0, t1, schritt=96):
        a, b = int(t0 * RATE), int(t1 * RATE)
        x = g[a:b, 0]
        m = (len(x) // schritt) * schritt
        return np.sqrt((x[:m].reshape(-1, schritt) ** 2).mean(axis=1) * 2.0), t0 + (np.arange(m // schritt) + 0.5) * schritt / RATE

    kg = k_filter(g)
    for nr in (93, 32, 105):
        e = [e for e in plan['eintraege'] if e['nr'] == nr][0]
        ts = (wort_start(S[e['satz']], e['wort'], e['vorkommen'] or 1) if e['wort'] else S[e['satz']]['start']) + e['versatz_s']
        h, t = huelle(ts - 0.2, ts + 5.0)
        oben = h.max()
        an = t[np.nonzero(h > 0.001 * oben)[0][0]]
        voll = t[np.nonzero(h > 0.89 * h[(t > ts + 0.05) & (t < ts + 0.3)].max())[0][0]]
        da = np.nonzero(h > 0.001 * oben)[0]
        ende = t[da[-1]]
        # Ausblende: von 90 % des Pegels kurz vor dem Ende bis Ruhe
        vor_ende = h[(t > ende - 0.6) & (t < ende - 0.45)].mean() if ende - ts > 0.7 else h[(t > ts + 0.1) & (t < ts + 0.3)].mean()
        ab = t[np.nonzero((h > 0.9 * vor_ende) & (t < ende))[0][-1]]
        a, b = int((ts + 0.05) * RATE), int(min(ende - 0.05, ts + 0.6) * RATE)
        pegel = float(lk((kg[a:b] ** 2).sum(axis=1).mean())) - l_st
        im_wort = np.mean([any(w['s'] - 0.02 <= x <= w['e'] + 0.02 for w in woerter) for x in np.arange(ts + 0.05, min(ende - 0.05, ts + 0.6), 0.01)])
        print('  Eintrag %d (%s, Plan %+.0f dB, dauer_s %s): Soll-Beginn %.3f s. Hoerbar ab %.3f s (%+.0f ms), voller Pegel ab %.3f s (Einblende %.0f ms). Ausblende von %.3f bis %.3f s (%.0f ms). Pegel in den ersten 0,6 s: %+.1f dB zur Stimme (%.0f %% davon im Wort)' % (
            nr, e['sound_id'], e['lautstaerke_db'], e['dauer_s'], ts, an, 1000 * (an - ts), voll, 1000 * (voll - an), ab, ende, 1000 * (ende - ab), pegel, 100 * im_wort))
        melde(abs(an - ts) <= 0.004, 'Eintrag %d: hoerbarer Beginn am Wortanfang + Versatz (%+.1f ms)' % (nr, 1000 * (an - ts)))
        melde(voll - an >= 0.022 and ende - ab >= 0.022, 'Eintrag %d: Blenden mindestens 30 ms (ein %.0f ms, aus %.0f ms; gemessen von 0,1 %% bis 89 %% des Pegels, das sind 24 von 30 ms)' % (nr, 1000 * (voll - an), 1000 * (ende - ab)))
        erwartet = e['lautstaerke_db'] - 3.0 * im_wort
        melde(abs(pegel - erwartet) <= 1.0, 'Eintrag %d: Pegel %+.1f dB zur Stimme, erwartet etwa %+.1f dB (Plan, beim Sprechen -3 dB)' % (nr, pegel, erwartet))
        if nr == 105:
            grenze = S[43]['start']
            # "ab" ist die Stelle, an der der Pegel unter 90 % faellt: bei einer weichen Blende von 0,4 s liegt sie etwa 0,08 s nach dem Beginn
            # Kurz vor der Grenze senkt schon das erste Wort von Satz 43 den Ton um 3 dB (Absenkung beim Sprechen). Darum zaehlt hier:
            # an der Grenze klingt der Ton noch (hoechstens 4 dB unter dem Pegel davor), 0,2 s danach ist er halb weg, 0,4 s danach ist Ruhe.
            an_grenze = 20 * math.log10(h[np.argmin(np.abs(t - grenze))] / vor_ende)
            mitte = 20 * math.log10(max(h[np.argmin(np.abs(t - grenze - 0.2))], 1e-12) / vor_ende)
            melde(abs(ende - (grenze + 0.4)) <= 0.012 and an_grenze >= -4.0 and -12.0 <= mitte <= -4.0,
                  'Eintrag 105 reicht ueber das Ende von C05 (%.3f s): an der Grenze %+.1f dB, 0,2 s danach %+.1f dB, Ruhe ab %.3f s (Soll %.3f s = Grenze + 0,4 s)' % (grenze, an_grenze, mitte, ende, grenze + 0.4))
    sp = spruenge_test(g)
    melde(sp == 0, 'Test-Toene mit harten Raendern: Spruenge in der Spur: %d' % sp)


def spruenge_test(g):
    """Ein Sinus hat keine Spruenge. Jeder Schritt, der viel groesser ist als die Nachbarn, ist ein Knacks der Mischung."""
    d = np.abs(np.diff(g[:, 0]))
    zahl = 0
    for i in np.nonzero(d > 1e-4)[0]:
        um = np.concatenate((d[max(0, i - 40):max(0, i - 2)], d[i + 3:i + 41]))
        if len(um) and d[i] > 3.0 * um.max() + 1e-5:
            zahl += 1
    return zahl


def pruefe_gleich(basis, sfx, vergleich=None):
    print('\n===== Zweiter Lauf bytegleich =====')
    o = os.path.join(basis, 'gleich')
    summen = []
    for k in (1, 2):
        rc, aus, err = laufe(o, '--teil', '1', '--sfx', sfx)
        summen.append({f: sha(os.path.join(o, f)) for f in ('mix_teil1.wav', 'mix_bericht_teil1.md', 'mix_teil1_probe.mp3')})
        print('  Lauf %d: Ende-Code %d, mix_teil1.wav %s' % (k, rc, summen[-1]['mix_teil1.wav'][:16]))
    melde(summen[0] == summen[1], 'Zwei Laeufe mit denselben Eingaben: WAV, Bericht und MP3 bytegleich')
    if vergleich and os.path.exists(vergleich):
        melde(sha(vergleich) == summen[0]['mix_teil1.wav'], 'Lauf mit --spuren --ohne-probe --ohne-musik gibt dieselbe WAV wie der einfache Lauf')
    return summen[0]


def haupt():
    basis, sfx = sys.argv[1], sys.argv[2]
    was = sys.argv[3:] or ['musik', 'fehlt', 'rate', 'blende', 'gleich']
    z, S = lies_zeiten()
    os.makedirs(basis, exist_ok=True)
    vergleich = os.path.join(basis, 'mu3', 'mix_teil1.wav')
    if 'musik' in was:
        pruefe_musik(basis, sfx, S)
    if 'fehlt' in was:
        pruefe_fehlt(basis, sfx, S)
    if 'rate' in was:
        pruefe_rate(basis, sfx, S)
    if 'blende' in was:
        pruefe_blenden(basis, S)
    if 'gleich' in was:
        pruefe_gleich(basis, sfx, vergleich)
    print('\nZusammen: %d Maengel' % len(MAENGEL))
    for m in MAENGEL:
        print('  - ' + m)


if __name__ == '__main__':
    haupt()
