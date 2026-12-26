#!/usr/bin/env python3
"""Unabhaengige Pruefung 2 der Mischung von Teil 1: Sitzt jeder Ton zur richtigen Zeit? Enden die Schleifen richtig?
Wird beim Sprechen abgesenkt? Woher kommen die Spruenge? Aendert nichts am Werkzeug und nichts in ton/.

Dafuer wurde mische_ton.py mehrmals mit eigenen Geraeusch-Ordnern gestartet (--sfx, --aus, --spuren):
  ev   nur die Ereignisse (echte Dateien)          -> Zeit, Pegel, Kuerzen, Spruenge je Ereignis
  at0, at1, at2   die Atmos in drei Gruppen (nie zwei Nachbarn in einer Gruppe, echte Dateien) -> Anfang und Ende je Schleife
  sy   jede Atmo = gleichmaessiges rosa Rauschen  -> Pegel in Pausen und beim Sprechen (Absenkung)

Aufruf:  python3 werkzeug/pruef_mix_2.py <Ordner mit ev/ at0/ at1/ at2/ sy/> <Ordner mit den Geraeusch-Dateien> [ev] [at] [sy]

Vorher noetig (von Hand gemacht, steht nicht in dieser Datei):
- Neben dem Ordner der Laeufe liegt atmo_farbe.json: {sound_id der Atmo: Gruppe 0, 1 oder 2}.
- Je Lauf ein Geraeusch-Ordner nur mit den Dateien dieser Gruppe (ev: alle Ereignisse; sy: je Atmo 30 s rosa Rauschen).
- Jeder Lauf: python3 werkzeug/mische_ton.py --teil 1 --spuren --ohne-probe --sfx <Ordner> --aus <Laeufe>/<Name>
"""
import json
import math
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pruef_mix_1 import RATE, TON, FLUESTER, lies_wav, lies_zeiten, wort_start, k_filter, kumul, lk, lufs, spruenge, zeit  # noqa: E402

MAENGEL = []


def melde(gut, text):
    print('%-8s %s' % ('OK' if gut else 'MANGEL', text))
    if not gut:
        MAENGEL.append(text)


def spur(ordner, name):
    return lies_wav(os.path.join(ordner, 'mix_teil1_spur_%s.wav' % name))[0]


def soll_zeit(e, S):
    """Erwartete Zeit: Wortanfang (oder Satzanfang) plus Versatz. Eigene Rechnung aus zeiten.json."""
    if e['wort']:
        t = wort_start(S[e['satz']], e['wort'], e.get('vorkommen') or 1)
        if t is None:
            return None
    else:
        t = S[e['satz']]['start']
    return t + float(e.get('versatz_s') or 0.0)


def einsatz(x, db_unter_spitze):
    b = np.abs(x).max(axis=1)
    return int(np.nonzero(b > b.max() * 10 ** (db_unter_spitze / 20.0))[0][0])


def pruefe_ereignisse(ordner, sfx, plan, S, szenen):
    print('\n===== Ereignisse (Lauf ev): Zeit, Pegel, Kuerzen =====')
    ger = spur(ordner, 'geraeusche')
    stimme = spur(ordner, 'stimme')
    n = ger.shape[0]
    l_stimme = lufs(k_filter(stimme), [(int(S[nr]['start'] * RATE), int(S[nr]['ende'] * RATE)) for nr in range(1, 45) if nr not in FLUESTER])
    kg = k_filter(ger)
    sg = kumul(kg)
    mono = ger.sum(axis=1)
    ev = [e for e in plan['eintraege'] if e['satz'] <= 44 and not e['schleife']]
    szene_ende = {s['szene']: S[s['bis_satz'] + 1]['start'] for s in szenen if s['bis_satz'] + 1 in S}
    woerter = [w for nr in range(1, 45) for w in S[nr]['woerter']]
    zeiten_soll = {e['nr']: soll_zeit(e, S) for e in ev}
    abw, zeilen, quellen = [], [], {}
    for e in ev:
        ts = zeiten_soll[e['nr']]
        pfad = os.path.join(sfx, e['sound_id'] + '.wav')
        if e['variante'] or not os.path.exists(pfad):
            zeilen.append((e['nr'], e['sound_id'], ts, None, 'Variante %s' % e['variante'] if e['variante'] else 'Datei fehlt'))
            continue
        if ts >= szene_ende.get(e['szene'], 1e9):
            zeilen.append((e['nr'], e['sound_id'], ts, None, 'beginnt nach dem Ende seiner Szene'))
            continue
        src = lies_wav(pfad)
        if src[1] != RATE:
            zeilen.append((e['nr'], e['sound_id'], ts, None, 'Datei hat %d Hz' % src[1]))
            continue
        src = src[0]
        if src.shape[1] == 1:
            src = np.repeat(src, 2, axis=1)
        sm = src.sum(axis=1)
        # Kreuzkorrelation: wo liegt Abtastwert 0 der Datei in der Spur?
        a0 = int((ts - 1.5) * RATE)
        laenge = len(sm) + 3 * RATE
        seg = np.zeros(laenge)
        lo, hi = max(0, a0), min(n, a0 + laenge)
        seg[lo - a0:hi - a0] = mono[lo:hi]
        m = 1 << int(math.ceil(math.log2(laenge + len(sm))))
        kor = np.fft.irfft(np.fft.rfft(seg, m) * np.conj(np.fft.rfft(sm, m)), m)[:laenge]
        lag = int(np.argmax(kor))
        t_null = (a0 + lag) / RATE
        on = {d: einsatz(src, d) for d in (-45, -40, -30, -20)}
        d45 = t_null + on[-45] / RATE - ts
        # Gewinn-Verlauf: Projektion der Spur auf die Datei in 20-ms-Stuecken
        w = 960
        gew = []
        for p in range(0, len(sm) - w + 1, w):
            q = a0 + lag + p
            if q < 0 or q + w > n:
                continue
            ee = float((sm[p:p + w] ** 2).sum())
            if ee < 1e-7 * w:
                continue
            gew.append((p / RATE, float((mono[q:q + w] * sm[p:p + w]).sum()) / ee, ee))
        guete = float(kor[lag] / math.sqrt((sm ** 2).sum() * max((seg[lag:lag + len(sm)] ** 2).sum(), 1e-20)))
        # Ende des Tons in der Spur: letzter Wert der Projektion ueber 2 % des groessten Gewinns
        gmax = max(g for _, g, _ in gew) if gew else 0.0
        da = [t for t, g, _ in gew if g > 0.02 * gmax]
        t_ende = t_null + (da[-1] + 0.02 if da else 0.0)
        src_ende = t_null + len(sm) / RATE
        # lautestes 400-ms-Fenster im Bereich des Tons, wenn er allein steht
        allein = all(abs(zeiten_soll[f['nr']] - ts) > 1.0 or f['nr'] == e['nr'] for f in ev if zeiten_soll[f['nr']] is not None)
        ia, ib = max(0, int((ts - 0.03) * RATE)), min(n - 1, int(min(t_ende, ts + 3.0) * RATE))
        f4 = int(0.4 * RATE)
        st = np.arange(max(0, ia - f4 + 4800), max(ia + 1, ib - 4800), 480)
        st = st[st + f4 <= n]
        pegel = float(lk(((sg[st + f4] - sg[st]) / f4).max()) - l_stimme) if len(st) else None
        im_wort = any(w_['s'] - 0.05 <= ts <= w_['e'] for w_ in woerter)
        quellen[e['nr']] = (a0 + lag, src, pfad)
        abw.append(d45)
        zeilen.append((e['nr'], e['sound_id'], ts, d45, 'Guete %.2f; Einsatz der Datei -40/-30/-20 dB: +%.0f/+%.0f/+%.0f ms spaeter; Plan %+.0f dB, lautestes Fenster %s dB%s%s; Ende %.2f s (Datei bis %.2f s)%s' % (
            guete, 1000.0 * (on[-40] - on[-45]) / RATE, 1000.0 * (on[-30] - on[-45]) / RATE, 1000.0 * (on[-20] - on[-45]) / RATE,
            e['lautstaerke_db'], '%.1f' % pegel if pegel is not None else '-', ' (allein)' if allein else '', ' im Wort' if im_wort else ' in Pause',
            t_ende, src_ende, ' Szenenende %.2f' % szene_ende.get(e['szene'], 0) if t_ende > szene_ende.get(e['szene'], 1e9) - 0.05 else '')))
    for nr, sid, ts, d, text in zeilen:
        print('  %3d %-26s Soll %8.3f s  %s  %s' % (nr, sid, ts if ts is not None else -1, 'Abw. %+6.1f ms' % (1000 * d) if d is not None else 'nicht gemessen', text))
    a = np.array(abw)
    melde(np.abs(a).max() <= 0.005, 'Ereignisse: %d gemessen, Beginn (erster Wert ueber -45 dB zur Spitze der Datei) gegen Wortanfang + Versatz: groesste Abweichung %.1f ms, Mittel %.2f ms' % (len(a), 1000 * np.abs(a).max(), 1000 * a.mean()))

    # Ueber die Szenengrenze: ist 0,4 s nach der Grenze Ruhe?
    print('\n----- Szenengrenzen und Teil-Ende (Lauf ev) -----')
    schlimm = 0
    for sz, te in sorted(szene_ende.items(), key=lambda x: x[1]):
        if te * RATE >= n:
            continue
        i = int(round(te * RATE))
        # Toene der NEUEN Szene duerfen dort schon klingen (Uebergang mit Versatz -0,45 s). Darum nur Toene der alten Szene pruefen:
        neu = [e for e in ev if zeiten_soll[e['nr']] is not None and te - 0.6 < zeiten_soll[e['nr']] < te + 0.45 + 2.5 and S[e['satz']]['start'] >= te - 1e-6]
        nach = np.abs(ger[i + int(0.4 * RATE) + 48:i + int(0.4 * RATE) + 4800]).max() if i + int(0.4 * RATE) + 4800 < n else 0.0
        vor = np.abs(ger[max(0, i - 4800):i]).max()
        print('  Ende %s bei %8.3f s: Spitze 0,1 s davor %.4f, 0,40 bis 0,50 s danach %.5f%s' % (sz, te, vor, nach, ' (neue Szene klingt dort schon: %s)' % ', '.join(str(e['nr']) for e in neu) if neu else ''))
        if nach > 1e-4 and not neu:
            schlimm += 1
    melde(schlimm == 0, 'Kein Ereignis der alten Szene klingt laenger als 0,4 s ueber die Szenengrenze (%d Grenzen mit Rest)' % schlimm)
    melde(float(np.abs(ger[-1]).max()) == 0.0 and float(np.abs(ger[-int(0.01 * RATE):]).max()) < 1e-3, 'Teil-Ende: letzter Wert %.1e, Spitze der letzten 10 ms %.1e' % (np.abs(ger[-1]).max(), np.abs(ger[-480:]).max()))

    # Spruenge in der Ereignis-Spur: stehen sie schon in der Datei?
    print('\n----- Spruenge in der Ereignis-Spur -----')
    sp = spruenge(ger, schwelle=0.01, faktor=10.0)
    fremd = []
    je_datei = {}
    for i, v in sp:
        erklaert = False
        for nr, (p0, src, pfad) in quellen.items():
            j = i - p0
            if 2 <= j < src.shape[0] - 2:
                d_src = np.abs(src[j] - src[j - 1]).max()
                d_um = np.abs(np.diff(src[max(0, j - 144):j + 145], axis=0)).max(axis=1)
                um = np.sqrt((np.delete(d_um, slice(142, 147)) ** 2).mean()) if len(d_um) > 150 else 0.0
                if d_src > 6.0 * max(um, 1e-9) and d_src > 0.3 * np.abs(src).max() * 0.02:
                    erklaert = True
                    je_datei[os.path.basename(pfad)] = je_datei.get(os.path.basename(pfad), 0) + 1
                    break
        if not erklaert:
            fremd.append((i, v))
    print('  Spruenge: %d, davon schon in der Datei: %d %s' % (len(sp), len(sp) - len(fremd), json.dumps(je_datei, ensure_ascii=False)))
    for i, v in fremd[:20]:
        aktiv = [e['nr'] for e in ev if zeiten_soll[e['nr']] is not None and zeiten_soll[e['nr']] - 0.05 <= i / RATE <= zeiten_soll[e['nr']] + 4]
        print('    nicht erklaert: %s (%.3f s), Schritt %.4f, Eintraege in der Naehe: %s' % (zeit(i / RATE), i / RATE, v, aktiv))
    melde(len(fremd) == 0, 'Spruenge, die nicht schon in einer Datei stehen: %d' % len(fremd))


def pruefe_schleifen(basis, plan, S, farbe, sfx):
    print('\n===== Schleifen (Laeufe at0, at1, at2): Anfang, Ende, Ausklang =====')
    loops = [e for e in plan['eintraege'] if e['satz'] <= 44 and e['schleife']]
    gers = {}
    for e in loops:
        c = farbe[e['sound_id']]
        if c not in gers:
            gers[c] = spur(os.path.join(basis, 'at%d' % c), 'geraeusche')
        g = gers[c]
        n = g.shape[0]
        ts = soll_zeit(e, S)
        bis = e['bis_satz'] or e['satz']
        te = wort_start(S[bis], e['bis_wort']) if e['bis_wort'] else S[bis + 1]['start']
        b = np.abs(g).max(axis=1)
        # eigenes Stueck dieser Schleife: von der Ruhe davor bis zur Ruhe danach
        ia, ic = int(round(ts * RATE)), int(round((te + 0.4) * RATE))
        lo, hi = (0 if e['nr'] == loops[0]['nr'] else max(0, ia - 2400)), min(n, ic + 2400)
        da = np.nonzero(b[lo:hi] > 0)[0]
        erst, letzt = (lo + da[0]) / RATE, (lo + da[-1] + 1) / RATE
        def rms(t0, t1):
            x = g[max(0, int(t0 * RATE)):min(n, int(t1 * RATE))]
            return 10 * math.log10(max((x * x).mean(), 1e-30)) if len(x) else -300.0
        fest = rms(ts + 0.6, te - 0.2)
        ein50 = rms(ts, ts + 0.05) - fest
        ein_spaet = rms(ts + 0.35, ts + 0.45) - fest
        aus_a, aus_b, aus_c = rms(te - 0.1, te) - fest, rms(te + 0.15, te + 0.25) - fest, rms(te + 0.36, te + 0.40) - fest
        teil_ende = te + 0.4 >= n / RATE - 1e-6
        soll_erst = 0.0 if e['nr'] == loops[0]['nr'] else ts
        soll_letzt = min(te + 0.4, n / RATE)
        # am Teil-Ende liegt der Ausklang des Teils (letzte 0,4 s) ueber dem Ende der Schleife: dort nur Anfang und letzter Wert
        gut = abs(erst - soll_erst) <= 0.002 and abs(letzt - soll_letzt) <= 0.003 and (teil_ende or (aus_c < -15 and aus_a > -8))
        print('  %3d %-20s %s bis S%s%s: Soll %.3f bis %.3f(+0,4) s. Erster Wert %.4f s, letzter %.4f s. Pegel zum Mittel: erste 50 ms %+.1f dB, bei +0,4 s %+.1f dB; 0,1 s vor Ende %+.1f, Mitte Ausklang %+.1f, letzte 40 ms %+.1f dB%s' % (
            e['nr'], e['sound_id'], e['szene'], bis, (' Wort ' + e['bis_wort']) if e['bis_wort'] else '', ts, te, erst, letzt, ein50, ein_spaet, aus_a, aus_b, aus_c, ' (Teil-Ende)' if teil_ende else ''))
        melde(gut, 'Schleife %d (%s): beginnt bei Soll, endet bei Ende + 0,4 s, klingt aus' % (e['nr'], e['sound_id']))
    # Spruenge und Naehte in den Atmo-Spuren
    datei_spruenge = {}
    for sid in farbe:
        x = lies_wav(os.path.join(sfx, sid + '.wav'))[0]
        datei_spruenge[sid] = (sorted(set(round(i / RATE, 2) for i, _ in spruenge(x, schwelle=0.002, faktor=10.0))), x.shape[0] / RATE)
    for c, g in sorted(gers.items()):
        sp = spruenge(g, schwelle=0.004, faktor=10.0)
        fremd = []
        for i, v in sp:
            tt = i / RATE
            e = [e for e in loops if farbe[e['sound_id']] == c and soll_zeit(e, S) - 0.01 <= tt][-1]
            liste, laenge = datei_spruenge[e['sound_id']]
            runde = laenge - min(1.0, laenge / 4.0)
            ort = (tt - (0.0 if e['nr'] == loops[0]['nr'] else soll_zeit(e, S))) % runde
            if not any(abs(ort - q) <= 0.02 for q in liste):
                fremd.append('%s (%.4f, %s, Stelle %.2f s in der Runde von %.2f s)' % (zeit(tt), v, e['sound_id'], ort, runde))
        melde(len(fremd) == 0, 'Atmo-Gruppe %d: Spruenge in der Welle: %d, davon nicht schon in der Datei: %d %s' % (c, len(sp), len(fremd), '; '.join(fremd[:8])))
    print('  Spruenge in den Atmo-Dateien selbst (Sekunde in der Datei): ' + json.dumps({k: v[0] for k, v in datei_spruenge.items() if v[0]}, ensure_ascii=False))


def pruefe_absenkung(ordner, plan, S):
    print('\n===== Absenkung beim Sprechen (Lauf sy: jede Atmo = rosa Rauschen) =====')
    ger, stimme = spur(ordner, 'geraeusche'), spur(ordner, 'stimme')
    n = ger.shape[0]
    l_stimme = lufs(k_filter(stimme), [(int(S[nr]['start'] * RATE), int(S[nr]['ende'] * RATE)) for nr in range(1, 45) if nr not in FLUESTER])
    kg = k_filter(ger)
    p = (kg * kg).sum(axis=1)
    woerter = sorted([w for nr in range(1, 45) for w in S[nr]['woerter']], key=lambda w: w['s'])
    t = np.arange(n) / RATE
    sprechen = np.zeros(n, bool)
    nah = np.zeros(n, bool)                                            # in der Naehe eines Worts (Rampen)
    for w in woerter:
        sprechen[int(w['s'] * RATE):int(w['e'] * RATE)] = True
        nah[max(0, int((w['s'] - 0.12) * RATE)):int((w['e'] + 0.24) * RATE)] = True
    pause = ~nah
    pause[n - int(0.45 * RATE):] = False                               # dort klingt der Teil aus
    loops = [e for e in plan['eintraege'] if e['satz'] <= 44 and e['schleife']]
    diffs, pausen_abw, sprech_abw = [], [], []
    for e in loops:
        ts = soll_zeit(e, S)
        bis = e['bis_satz'] or e['satz']
        te = wort_start(S[bis], e['bis_wort']) if e['bis_wort'] else S[bis + 1]['start']
        im = (t >= ts + 0.5) & (t <= te - 0.05)
        a, b = im & pause, im & sprechen
        if b.sum() < 0.3 * RATE:
            print('  %3d %-20s zu wenig Sprechen (%.2f s) zum Messen' % (e['nr'], e['sound_id'], b.sum() / RATE))
            continue
        ls = float(lk(p[b].mean())) - l_stimme
        sprech_abw.append(ls - (e['lautstaerke_db'] - 5.0))
        if a.sum() < 0.10 * RATE:
            print('  %3d %-20s Plan %+.0f dB: beim Sprechen %+.1f dB (%.2f s); keine Pause zum Messen' % (e['nr'], e['sound_id'], e['lautstaerke_db'], ls, b.sum() / RATE))
            continue
        lp = float(lk(p[a].mean())) - l_stimme
        diffs.append(ls - lp)
        pausen_abw.append(lp - e['lautstaerke_db'])
        print('  %3d %-20s Plan %+.0f dB: in Pausen %+.1f dB (%.2f s), beim Sprechen %+.1f dB (%.2f s), Absenkung %.1f dB' % (e['nr'], e['sound_id'], e['lautstaerke_db'], lp, a.sum() / RATE, ls, b.sum() / RATE, ls - lp))
    d, pa, sa = np.array(diffs), np.array(pausen_abw), np.array(sprech_abw)
    melde(abs(d.mean() + 5.0) <= 0.7 and np.abs(d + 5.0).max() <= 1.5, 'Raumton beim Sprechen: im Mittel %.2f dB leiser als in Pausen (Soll -5), von %.1f bis %.1f dB' % (d.mean(), d.min(), d.max()))
    melde(np.abs(pa).max() <= 1.5, 'Raumton in Pausen = Abstand aus dem Plan: Abweichung im Mittel %+.2f dB, groesste %.1f dB' % (pa.mean(), np.abs(pa).max()))
    melde(np.abs(sa).max() <= 1.5, 'Raumton beim Sprechen = Plan - 5 dB: Abweichung im Mittel %+.2f dB, groesste %.1f dB' % (sa.mean(), np.abs(sa).max()))
    # Wie schnell? Mittlerer Verlauf um Wortanfaenge nach einer Pause von mindestens 0,5 s und um Wortenden vor einer Pause
    huell = np.sqrt(np.convolve(p, np.ones(1440) / 1440.0, mode='same'))
    anf = [w['s'] for i, w in enumerate(woerter) if i and w['s'] - woerter[i - 1]['e'] >= 0.45 and 1 < w['s'] < n / RATE - 1]
    end = [w['e'] for i, w in enumerate(woerter[:-1]) if woerter[i + 1]['s'] - w['e'] >= 0.45 and 1 < w['e'] < n / RATE - 1]
    for name, liste, punkte in (('Wortanfang nach Pause', anf, (-0.22, -0.15, -0.10, -0.05, 0.0, 0.05, 0.15)), ('Wortende vor Pause', end, (-0.10, 0.0, 0.05, 0.10, 0.15, 0.20, 0.30))):
        werte = []
        for dt in punkte:
            v = [20 * math.log10(max(huell[int((x + dt) * RATE)], 1e-12)) - 20 * math.log10(max(huell[int((x + (-0.22 if name.startswith('Wortanf') else 0.30)) * RATE)], 1e-12)) for x in liste]
            werte.append('%+.2f s: %+.1f dB' % (dt, float(np.median(v))))
        print('  %s (%d Stellen), Pegel zum Pausenpegel: %s' % (name, len(liste), ', '.join(werte)))


def haupt():
    basis, sfx = sys.argv[1], sys.argv[2]
    z, S = lies_zeiten()
    plan = json.load(open(os.path.join(TON, 'tonplan.json'), encoding='utf8'))
    szenen = json.load(open(os.path.join(TON, 'szenen.json'), encoding='utf8'))['szenen']
    farbe = json.load(open(os.path.join(os.path.dirname(basis.rstrip('/')), 'atmo_farbe.json')))
    was = sys.argv[3:] or ['ev', 'at', 'sy']
    if 'ev' in was:
        pruefe_ereignisse(os.path.join(basis, 'ev'), sfx, plan, S, szenen)
    if 'at' in was:
        pruefe_schleifen(basis, plan, S, farbe, sfx)
    if 'sy' in was:
        pruefe_absenkung(os.path.join(basis, 'sy'), plan, S)
    print('\nZusammen: %d Maengel' % len(MAENGEL))
    for m in MAENGEL:
        print('  - ' + m)


if __name__ == '__main__':
    haupt()
