#!/usr/bin/env python3
"""Unabhaengige Pruefung der zusammengesetzten Stimme Teil 1 (aceleben01).
Liest nur, schreibt nur Messdateien in den Ordner, der als 1. Argument kommt.
Eigene Messung, benutzt nichts aus baue_stimme.py."""
import json, os, re, subprocess, sys, wave
import numpy as np

HIER = os.path.dirname(os.path.abspath(__file__))
PROJ = os.path.dirname(HIER)
WURZEL = os.path.dirname(PROJ)
DATEN = os.path.join(WURZEL, 'anime_tusche_plus/code/film/aceleben01/daten')
ROH = os.path.join(PROJ, 'ton/roh')
AUS = sys.argv[1] if len(sys.argv) > 1 else '/tmp'
R = 48000
maengel = []


def M(schwere, text):
    maengel.append((schwere, text))
    print('  !! [%s] %s' % (schwere, text))


def lies_wav(p):
    with wave.open(p, 'rb') as w:
        assert w.getnchannels() == 1, 'nicht mono'
        sw, n, rate = w.getsampwidth(), w.getnframes(), w.getframerate()
        roh = w.readframes(n)
    assert rate == R
    if sw == 3:
        b = np.frombuffer(roh, dtype=np.uint8).reshape(-1, 3).astype(np.int32)
        v = b[:, 0] | (b[:, 1] << 8) | (b[:, 2] << 16)
        v = np.where(v >= 1 << 23, v - (1 << 24), v)
        return v.astype(np.float64) / (1 << 23), v
    v = np.frombuffer(roh, dtype='<i2').astype(np.int32)
    return v.astype(np.float64) / 32768, v


def lies_mp3(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-i', p, '-ac', '1', '-ar', str(R), '-f', 'f64le', '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype='<f8').copy()


def dbf(x):
    return 20 * np.log10(np.maximum(x, 1e-12))


def rms_fenster(x, f=480):
    n = len(x) // f
    return dbf(np.sqrt(np.mean(x[:n * f].reshape(n, f) ** 2, axis=1)))


# ------------------------------------------------------------------ 1. zeiten.json
print('== 1. zeiten.json ==')
Z = json.load(open(os.path.join(DATEN, 'zeiten.json'), encoding='utf8'))
G = json.load(open(os.path.join(DATEN, 'zeiten_geschaetzt.json'), encoding='utf8'))
S, GS = Z['saetze'], G['saetze']
print('Felder oben:', {k: v for k, v in Z.items() if k != 'saetze'}, 'Saetze:', len(S))
if len(S) != 133 or [s['nr'] for s in S] != list(range(1, 134)):
    M('hoch', 'zeiten.json: nicht genau die Saetze 1..133')
if Z.get('echt_bis') != 44 or Z.get('geschaetzt') is not True:
    M('mittel', 'echt_bis/geschaetzt falsch: %s %s' % (Z.get('echt_bis'), Z.get('geschaetzt')))
vor = -1
for s, g in zip(S, GS):
    nr = s['nr']
    if [w['w'] for w in s['woerter']] != [w['w'] for w in g['woerter']]:
        M('hoch', 'Satz %d: Wortliste weicht ab' % nr)
    for k in set(s) | set(g):
        if k in ('start', 'ende', 'woerter'):
            continue
        if s.get(k) != g.get(k):
            M('hoch', 'Satz %d: Feld %s weicht ab: %r / %r' % (nr, k, s.get(k), g.get(k)))
    if not (s['start'] < s['ende']):
        M('hoch', 'Satz %d: start >= ende' % nr)
    if s['start'] < vor - 1e-9:
        M('hoch', 'Satz %d ueberlappt Vorgaenger (start %.3f < ende davor %.3f)' % (nr, s['start'], vor))
    if s['start'] <= (S[nr - 2]['start'] if nr > 1 else -1):
        M('hoch', 'Satz %d: Start nicht streng aufsteigend' % nr)
    vor = s['ende']
    ws = s['woerter']
    if abs(ws[0]['s'] - s['start']) > 1e-6 or abs(ws[-1]['e'] - s['ende']) > 0.021:
        M('niedrig', 'Satz %d: Satzgrenzen != erste/letzte Wortgrenze (%.3f/%.3f, %.3f/%.3f)' % (nr, s['start'], ws[0]['s'], s['ende'], ws[-1]['e']))
    t = s['start']
    for i, w in enumerate(ws):
        if w['s'] < t - 1e-9 or w['e'] <= w['s']:
            M('hoch', 'Satz %d Wort %d (%s): Zeiten nicht aufsteigend (s %.3f e %.3f, davor %.3f)' % (nr, i, w['w'], w['s'], w['e'], t))
        t = w['e']
        if i and w['s'] <= ws[i - 1]['s']:
            M('hoch', 'Satz %d Wort %d: Start nicht streng aufsteigend' % (nr, i))
    if ws[-1]['e'] > s['ende'] + 1e-6:
        M('hoch', 'Satz %d: letztes Wort endet nach Satzende' % nr)
print('Satz 44 Ende %.3f, Satz 45 Start %.3f, Abstand %.3f' % (S[43]['ende'], S[44]['start'], S[44]['start'] - S[43]['ende']))
if abs(S[44]['start'] - S[43]['ende'] - 1.0) > 0.0015:
    M('mittel', 'Abstand Satz 44 -> 45 ist nicht 1,0 s')
# geschaetzter Teil: Dauern und Pausen wie in der Schaetzung, nur verschoben
d0 = S[44]['start'] - GS[44]['start']
abw = 0.0
for s, g in zip(S[44:], GS[44:]):
    abw = max(abw, abs(s['start'] - g['start'] - d0), abs(s['ende'] - g['ende'] - d0))
    for w, gw in zip(s['woerter'], g['woerter']):
        abw = max(abw, abs(w['s'] - gw['s'] - d0), abs(w['e'] - gw['e'] - d0))
print('Verschiebung des geschaetzten Teils: %.3f s, groesste Abweichung davon: %.4f s' % (d0, abw))
if abw > 0.0021:
    M('mittel', 'geschaetzter Teil ist nicht starr verschoben (Abw. %.4f)' % abw)
print('dauer %.3f ; Ende Satz 133 %.3f ; Nachlauf %.3f (Schaetzung: %.3f)' % (Z['dauer'], S[-1]['ende'], Z['dauer'] - S[-1]['ende'], G['dauer'] - GS[-1]['ende']))
if S[0]['start'] > 0.10:
    M('mittel', 'erstes Wort erst bei %.3f' % S[0]['start'])
print('Sprecher Teil 1:', {s['nr']: s.get('sprecher') for s in S[:44] if s.get('sprecher')})

# ------------------------------------------------------------------ 2. Ton laden
print('\n== 2. Ton gegen Zeiten ==')
x, xi = lies_wav(os.path.join(PROJ, 'ton/stimme_teil1.wav'))
N = len(x)
print('stimme_teil1.wav: %d Abtastwerte = %.4f s, Spitze %.2f dBFS' % (N, N / R, dbf(np.abs(x).max())))
x2, _ = lies_wav(os.path.join(PROJ, 'ton/stimme.wav'))
print('stimme.wav gleich stimme_teil1.wav:', len(x2) == N and np.array_equal(x, x2))
db10 = rms_fenster(x)            # 10-ms-Fenster
nf = len(db10)
TON, STILL = -45.0, -55.0


def pegel(t0, t1):
    a, b = max(0, int(round(t0 * R))), min(N, int(round(t1 * R)))
    if b <= a:
        return -200.0
    return float(dbf(np.sqrt(np.mean(x[a:b] ** 2))))


def einsatz_nahe(t, such=0.4, schwelle=-50.0, f=96):
    """naechster Uebergang still->laut um t (2-ms-Fenster, 'laut' = Fenster ueber Schwelle nach >=30 ms Stille)."""
    a = max(0, int((t - such) * R))
    b = min(N, int((t + such) * R))
    seg = x[a:b]
    n = len(seg) // f
    d = dbf(np.sqrt(np.mean(seg[:n * f].reshape(n, f) ** 2, axis=1)))
    laut = d > schwelle
    best = None
    for i in range(1, n):
        if laut[i] and not laut[max(0, i - 15):i].any():
            ti = (a + i * f) / R
            if best is None or abs(ti - t) < abs(best - t):
                best = ti
    return best


def ausklang_nahe(t, such=0.4, schwelle=-50.0, f=96):
    """naechster Uebergang laut->still um t (Ende des letzten lauten Fensters vor >=30 ms Stille)."""
    a = max(0, int((t - such) * R))
    b = min(N, int((t + such) * R))
    seg = x[a:b]
    n = len(seg) // f
    d = dbf(np.sqrt(np.mean(seg[:n * f].reshape(n, f) ** 2, axis=1)))
    laut = d > schwelle
    best = None
    for i in range(0, n - 15):
        if laut[i] and not laut[i + 1:i + 16].any():
            ti = (a + (i + 1) * f) / R
            if best is None or abs(ti - t) < abs(best - t):
                best = ti
    return best


zeilen = []
print('Satz | Start | Einsatz gemessen | Abw | Pegel 0..80ms nach Start | Pegel 80..20ms davor | Ende | Ausklang gem. | Abw | Pegel bei Ende+0.12..0.17')
for s in S[:44]:
    nr, t0, t1 = s['nr'], s['start'], s['ende']
    ein = einsatz_nahe(t0)
    aus = ausklang_nahe(t1)
    p_nach = pegel(t0, t0 + 0.08)
    p_vor = pegel(t0 - 0.08, t0 - 0.02)
    p_ende = pegel(t1 + 0.12, t1 + 0.17)
    p_letzt = pegel(t1 - 0.10, t1)
    a1 = None if ein is None else ein - t0
    a2 = None if aus is None else aus - t1
    zeilen.append((nr, t0, ein, a1, p_nach, p_vor, t1, aus, a2, p_ende, p_letzt))
    print('%2d | %8.3f | %s | %s | %6.1f | %6.1f | %8.3f | %s | %s | %6.1f | letzte100ms %6.1f' % (
        nr, t0, '   -   ' if ein is None else '%8.3f' % ein, '  -  ' if a1 is None else '%+.3f' % a1, p_nach, p_vor,
        t1, '   -   ' if aus is None else '%8.3f' % aus, '  -  ' if a2 is None else '%+.3f' % a2, p_ende, p_letzt))
    if p_nach < TON:
        M('mittel', 'Satz %d: in den 80 ms nach dem Satz-Start kein Ton (%.1f dBFS)' % (nr, p_nach))
    if a1 is None or abs(a1) > 0.08:
        M('niedrig' if p_nach >= TON else 'mittel', 'Satz %d: Ton-Einsatz weicht vom Satz-Start ab: %s' % (nr, 'kein Einsatz gefunden' if a1 is None else '%+.3f s' % a1))
    if p_ende > -50.0:
        M('mittel', 'Satz %d: 0,12 s nach Satz-Ende noch Ton (%.1f dBFS)' % (nr, p_ende))
    if a2 is None or abs(a2) > 0.08:
        M('niedrig', 'Satz %d: Ausklang weicht vom Satz-Ende ab: %s' % (nr, 'kein Ausklang gefunden' if a2 is None else '%+.3f s' % a2))

# Woerter
print('\nWoerter: Pegel im Wortzeitraum')
nw, leise = 0, []
for s in S[:44]:
    for i, w in enumerate(s['woerter']):
        nw += 1
        a, b = int(w['s'] * 100), max(int(w['s'] * 100) + 1, int(np.ceil(w['e'] * 100)))
        mx = float(db10[a:min(nf, b)].max())
        p_s = float(db10[int(w['s'] * 100):min(nf, int(w['s'] * 100) + 8)].max())   # Ton innerhalb 80 ms nach Wortstart
        if mx < TON or p_s < TON:
            leise.append((s['nr'], i, w['w'], w['s'], w['e'], mx, p_s))
print('Woerter Teil 1: %d ; mit zu wenig Ton im Zeitraum oder in den 80 ms nach Start: %d' % (nw, len(leise)))
for l in leise:
    print('   Satz %d Wort %d "%s" %.3f-%.3f: max %.1f dBFS, nach Start %.1f dBFS' % l)
    M('mittel', 'Satz %d Wort "%s" (%.3f-%.3f): kein Ton im Wortzeitraum (max %.1f dBFS)' % (l[0], l[2], l[3], l[4], l[5]))

# ------------------------------------------------------------------ 3. Stuecke aus digitaler Null finden
print('\n== 3. Stuecke, Schnitte, Pausen ==')
nz = np.flatnonzero(xi != 0)
grenzen = np.flatnonzero(np.diff(nz) > int(0.02 * R))          # Luecken mit >= 20 ms exakter Null
st_a = [int(nz[0])] + [int(nz[g + 1]) for g in grenzen]
st_b = [int(nz[g]) + 1 for g in grenzen] + [int(nz[-1]) + 1]
stuecke = list(zip(st_a, st_b))
print('Stuecke (durch digitale Null getrennt): %d' % len(stuecke))
print('Null vor dem ersten Stueck: %.4f s, nach dem letzten: %.4f s' % (st_a[0] / R, (N - st_b[-1]) / R))

# Roh-Aufnahmen
sitz = json.load(open(os.path.join(ROH, 'sitzungen_teil1.json'), encoding='utf8'))['aufnahmen']
roh = {}
for e in sitz:
    y = lies_mp3(os.path.join(ROH, e['id'] + '.mp3'))
    j = json.load(open(os.path.join(ROH, e['id'] + '.json'), encoding='utf8'))
    gespr, in_m = [], False
    for w in j['words']:
        tx = w['text']
        if in_m or tx.startswith('['):
            in_m = not tx.endswith(']')
            continue
        gespr.append(w)
    roh[e['id']] = {'y': y, 'w': gespr, 'alle': j['words'], 'e': e, 'zeiger': 0}

# erwartete Reihenfolge selbst herleiten: Erzaehler-Aufnahmen in Reihenfolge, Rollenzeilen bei Satz n
rollen = {}
erz = []
for e in sitz:
    m = re.match(r'^(\d+)-R(\d+)$', e['id'])
    if m:
        rollen[int(m.group(2))] = e['id']
    else:
        erz.append(e['id'])
erz.sort()
print('Rollenzeilen bei Satz:', rollen)
soll_folge = []      # (nr, id)
ie, zg = 0, 0
for s in S[:44]:
    nr, n = s['nr'], len(s['woerter'])
    if nr in rollen:
        rid = rollen[nr]
        if len(roh[rid]['w']) != n:
            M('hoch', 'Satz %d: Rollenaufnahme %s hat %d Woerter, Skript %d' % (nr, rid, len(roh[rid]['w']), n))
        soll_folge.append((nr, rid, 0))
    else:
        if zg >= len(roh[erz[ie]]['w']):
            ie, zg = ie + 1, 0
        soll_folge.append((nr, erz[ie], zg))
        zg += n
if ie != len(erz) - 1 or zg != len(roh[erz[ie]]['w']):
    M('hoch', 'Erzaehler-Woerter gehen nicht auf (ie %d zg %d)' % (ie, zg))
# Sprecher-Schluessel
for nr, rid in rollen.items():
    print('  Satz %d: %s (%s) -> sprecher=%r, Text: %s' % (nr, rid, roh[rid]['e']['sprecher'], S[nr - 1].get('sprecher'), S[nr - 1]['text']))
for s in S[:44]:
    if (s['nr'] in rollen) != bool(s.get('sprecher')):
        M('hoch', 'Satz %d: sprecher-Feld passt nicht zur Rollenzeile' % s['nr'])


def kreuz(a, b):
    """Versatz L, bei dem b[L+i] am besten zu a[i] passt (a kurz, b lang), dazu normierte Korrelation."""
    n = 1
    while n < len(a) + len(b):
        n *= 2
    fa = np.fft.rfft(a, n)
    fb = np.fft.rfft(b, n)
    c = np.fft.irfft(fb * np.conj(fa), n)
    L = int(np.argmax(c))
    if L >= len(b):                     # Versatz liegt in -(len(a)-1) .. len(b)-1
        L -= n
    return L, float(c[L % n])


print('\nStueck | Film von-bis | Laenge | beste Roh-Datei | Korr | Versatz Roh(s) | Verst. dB | Rest dB (Mitte) | Versatz Anfang/Ende (Abtastw.)')
info = []
for k, (a, b) in enumerate(stuecke):
    seg = x[a:b]
    best = None
    for rid, r in roh.items():
        y = r['y']
        if len(y) < 1000:
            continue
        L, c = kreuz(seg, y)
        # normierte Korrelation
        ya = y[max(0, L):max(0, L) + len(seg)] if L >= 0 else y[:max(0, len(seg) + L)]
        sa = seg[:len(ya)] if L >= 0 else seg[-L:-L + len(ya)]
        if len(ya) < 100:
            continue
        nc = float(np.dot(ya, sa) / (np.linalg.norm(ya) * np.linalg.norm(sa) + 1e-30))
        if best is None or nc > best[1]:
            best = (rid, nc, L)
    rid, nc, L = best
    y = roh[rid]['y']
    # Mitte ohne Blenden: 60 ms am Anfang und 60 ms am Ende weglassen
    m0, m1 = int(0.06 * R), len(seg) - int(0.06 * R)
    i0 = max(m0, -L)
    i1 = min(m1, len(y) - L)
    sa, ya = seg[i0:i1], y[L + i0:L + i1]
    gain = float(np.dot(sa, ya) / np.dot(ya, ya))
    rest = sa - gain * ya
    rest_db = float(dbf(np.sqrt(np.mean(rest ** 2))) - dbf(np.sqrt(np.mean(sa ** 2))))
    # Dehnung: Versatz getrennt fuer erstes und letztes Drittel
    d = len(seg) // 3
    L1, _ = kreuz(seg[:d], y)
    L2, _ = kreuz(seg[-d:], y)
    L2 -= len(seg) - d
    info.append({'k': k, 'a': a, 'b': b, 'rid': rid, 'L': L, 'gain': gain, 'gain_db': float(dbf(abs(gain))), 'rest_db': rest_db, 'nc': nc})
    print('%2d | %8.3f-%8.3f | %7.3f | %-7s | %.4f | %7.3f-%7.3f | %+6.2f | %7.1f | %d / %d' % (
        k + 1, a / R, b / R, (b - a) / R, rid, nc, L / R, (L + b - a) / R, dbf(abs(gain)), rest_db, L1 - L, L2 - L))
    if nc < 0.98:
        M('hoch', 'Stueck %d: passt zu keiner Roh-Aufnahme (Korr %.3f)' % (k + 1, nc))
    if L1 != L or L2 != L:
        M('hoch', 'Stueck %d: Versatz am Anfang/Ende verschieden (%d/%d Abtastwerte) -> gedehnt/gestaucht oder gekuerzt' % (k + 1, L1 - L, L2 - L))
    if rest_db > -40:
        M('mittel', 'Stueck %d: weicht von der Roh-Aufnahme ab (Rest %.1f dB)' % (k + 1, rest_db))
    if gain < 0:
        M('niedrig', 'Stueck %d: Polaritaet gedreht' % (k + 1))

# Zuordnung Saetze -> Stuecke ueber die Zeit
print('\nReihenfolge: Satz -> Stueck -> Roh-Datei (erwartet aus Sitzungsliste)')
satz_stueck = {}
for s in S[:44]:
    mitte = (s['start'] + s['ende']) / 2 * R
    k = [i for i, (a, b) in enumerate(stuecke) if a <= mitte < b]
    if len(k) != 1 or not (stuecke[k[0]][0] <= s['start'] * R and s['ende'] * R <= stuecke[k[0]][1] + 1):
        M('hoch', 'Satz %d liegt nicht ganz in einem Stueck' % s['nr'])
        continue
    satz_stueck[s['nr']] = k[0]
folge_ok = True
for nr, rid, zg in soll_folge:
    k = satz_stueck.get(nr)
    if k is None:
        continue
    if info[k]['rid'] != rid:
        folge_ok = False
        M('hoch', 'Satz %d: im Film liegt Aufnahme %s, erwartet %s' % (nr, info[k]['rid'], rid))
print('Reihenfolge der Stuecke stimmt mit den Satznummern:', folge_ok)
print('Stueckfolge:', ' '.join('%s[%s]' % (i['rid'], ','.join(str(n) for n in sorted(satz_stueck) if satz_stueck[n] == i['k'])) for i in info))
# Erzaehler nur an Rollenzeilen geteilt?
for i, j in zip(info, info[1:]):
    if i['rid'] == j['rid']:
        M('mittel', 'Stueck %d und %d kommen direkt hintereinander aus %s (unnoetiger Schnitt)' % (i['k'] + 1, j['k'] + 1, i['rid']))

# Wortzeiten gegen Roh-JSON
print('\nWortzeiten: Film gegen Roh-JSON + Versatz (alle Woerter)')
abw_s, abw_e = [], []
gross = []
for nr, rid, zg in soll_folge:
    k = satz_stueck.get(nr)
    if k is None:
        continue
    off = (info[k]['a'] - info[k]['L']) / R          # Filmzeit = Rohzeit + off
    s = S[nr - 1]
    rw = roh[rid]['w'][zg:zg + len(s['woerter'])]
    for i, (w, r) in enumerate(zip(s['woerter'], rw)):
        ds, de = w['s'] - (r['start'] + off), w['e'] - (r['end'] + off)
        rand = 'A' if i == 0 else ('E' if i == len(rw) - 1 else '-')
        abw_s.append((ds, nr, i, w['w'], r['text'], rand))
        abw_e.append((de, nr, i, w['w'], r['text'], rand))
        if (abs(ds) > 0.0015 and i != 0) or (abs(de) > 0.0015 and i != len(rw) - 1):
            gross.append((nr, i, w['w'], r['text'], ds, de))
innen_s = [a[0] for a in abw_s if a[5] != 'A']
innen_e = [a[0] for a in abw_e if a[5] != 'E']
print('  Woerter im Satz-Inneren: Start-Abw. max %.4f s (n=%d), Ende-Abw. max %.4f s (n=%d)' % (max(map(abs, innen_s)), len(innen_s), max(map(abs, innen_e)), len(innen_e)))
print('  Satzanfaenge (Film - Liste): min %+.3f max %+.3f ; Satzenden: min %+.3f max %+.3f' % (
    min(a[0] for a in abw_s if a[5] == 'A'), max(a[0] for a in abw_s if a[5] == 'A'),
    min(a[0] for a in abw_e if a[5] == 'E'), max(a[0] for a in abw_e if a[5] == 'E')))
print('  innere Woerter, die NICHT 1:1 aus der Liste kommen: %d' % len(gross))
for g in gross:
    print('     Satz %d Wort %d "%s" (roh "%s"): Start %+.3f, Ende %+.3f' % g)
print('  Stichprobe (Satz, Wort, Film s/e, Roh s/e + Versatz):')
for nr, wt in [(2, 'Sohn'), (7, 'D.'), (7, 'Roger,'), (12, 'Ace.'), (12, 'Merk'), (16, 'erst,'), (27, 'Allein'), (29, 'Sake'), (30, 'Brüder.'), (41, 'bereue'), (44, 'tust.'), (20, 'Sabo.'), (33, 'Müllberg')]:
    s = S[nr - 1]
    nrr, rid, zg = soll_folge[nr - 1]
    k = satz_stueck[nr]
    off = (info[k]['a'] - info[k]['L']) / R
    for i, w in enumerate(s['woerter']):
        if w['w'].startswith(wt[:4]):
            r = roh[rid]['w'][zg + i]
            print('     Satz %2d %-10s Film %.3f-%.3f | %s roh "%s" %.3f-%.3f +%.3f = %.3f-%.3f' % (nr, w['w'], w['s'], w['e'], rid, r['text'], r['start'], r['end'], off, r['start'] + off, r['end'] + off))
            break
    else:
        print('     Satz %d: Wort %s nicht gefunden: %s' % (nr, wt, [w['w'] for w in s['woerter']]))

# Schnittstellen: Pegel der Roh-Aufnahme am Schnitt, Blenden, Spruenge
print('\nSchnitte: Roh-Pegel 10 ms am Schnitt (nach Verstaerkung), erster/letzter Abtastwert, groesster Sprung in 5 ms am Rand, Blendenlaenge')
for i in info:
    a, b, L, y, g = i['a'], i['b'], i['L'], roh[i['rid']]['y'], abs(i['gain'])
    def rp(p0, p1):
        p0, p1 = max(0, p0), min(len(y), p1)
        return -200.0 if p1 <= p0 else float(dbf(np.sqrt(np.mean((y[p0:p1] * g) ** 2))))
    roh_anf = rp(L - 240, L + 240)
    roh_end = rp(L + (b - a) - 240, L + (b - a) + 240)
    # Was wurde am Rand weggeschnitten? Pegel der Roh-Aufnahme 50 ms vor dem Stueck-Anfang und 50 ms nach dem Stueck-Ende
    roh_vor = rp(L - 2400, L)
    roh_nach = rp(L + (b - a), L + (b - a) + 2400)
    seg = x[a:b]
    sp_a = float(np.abs(np.diff(np.concatenate([[0.0], seg[:240]]))).max())
    sp_e = float(np.abs(np.diff(np.concatenate([seg[-240:], [0.0]]))).max())
    # Blende: Verhaeltnis Film/Roh*gain; Zeit, bis es 0.9 erreicht (aus Huellkurven in 1-ms-Fenstern)
    def huell(v, f=48):
        n = len(v) // f
        return np.sqrt(np.mean(v[:n * f].reshape(n, f) ** 2, axis=1))
    n_bl = int(0.06 * R)
    ya = y[max(0, L):max(0, L) + n_bl] * g if L >= 0 else np.concatenate([np.zeros(-L), y[:n_bl + L] * g])
    hf, hr = huell(seg[:n_bl]), huell(ya)
    q = hf[:len(hr)] / np.maximum(hr[:len(hf)], 1e-9)
    ein_ms = next((j for j in range(len(q)) if q[j] > 0.9), -1)
    ye = y[L + (b - a) - n_bl:L + (b - a)] * g
    if len(ye) < n_bl:
        ye = np.concatenate([ye, np.zeros(n_bl - len(ye))])
    hf2, hr2 = huell(seg[-n_bl:]), huell(ye)
    q2 = hf2 / np.maximum(hr2, 1e-9)
    aus_ms = next((j for j in range(len(q2)) if q2[len(q2) - 1 - j] > 0.9), -1)
    i.update(roh_anf=roh_anf, roh_end=roh_end, sp_a=sp_a, sp_e=sp_e, ein_ms=ein_ms, aus_ms=aus_ms, roh_vor=roh_vor, roh_nach=roh_nach)
    print('%2d %-7s Roh am Anfang %6.1f dB, am Ende %6.1f dB | weggeschnitten davor %6.1f dB, danach %6.1f dB | erster %.2e letzter %.2e | Sprung Anfang %6.1f dB Ende %6.1f dB | Einblende ~%d ms, Ausblende ~%d ms' % (
        i['k'] + 1, i['rid'], roh_anf, roh_end, roh_vor, roh_nach, abs(seg[0]), abs(seg[-1]), dbf(sp_a), dbf(sp_e), ein_ms, aus_ms))
    if roh_anf > -45:
        M('mittel', 'Stueck %d (%s): Schnitt am Anfang liegt nicht in der Stille (Roh-Pegel %.1f dBFS)' % (i['k'] + 1, i['rid'], roh_anf))
    if roh_end > -45:
        M('mittel', 'Stueck %d (%s): Schnitt am Ende liegt nicht in der Stille (Roh-Pegel %.1f dBFS)' % (i['k'] + 1, i['rid'], roh_end))
    if dbf(sp_a) > -50 or dbf(sp_e) > -50:
        M('mittel', 'Stueck %d: Sprung am Rand (%.1f / %.1f dBFS)' % (i['k'] + 1, dbf(sp_a), dbf(sp_e)))

# groesster Sprung zwischen Nachbarn im ganzen Ton, Vergleich mit Roh
d = np.abs(np.diff(x))
print('groesster Sprung zwischen Nachbar-Abtastwerten im ganzen Ton: %.4f (%.1f dBFS) bei %.3f s' % (d.max(), dbf(d.max()), d.argmax() / R))

# Pausen zwischen Stuecken: hoerbares Ende -> hoerbarer Anfang (Schwelle -60 dBFS, 5-ms-Fenster) und digitale Null
print('\nPausen zwischen den Stuecken')


def hoerbar_grenzen(a, b, schw=-60.0, f=240):
    seg = x[a:b]
    n = len(seg) // f
    dd = dbf(np.sqrt(np.mean(seg[:n * f].reshape(n, f) ** 2, axis=1)))
    idx = np.flatnonzero(dd > schw)
    return a + idx[0] * f, a + (idx[-1] + 1) * f


pausen = []
for i, j in zip(info, info[1:]):
    _, he = hoerbar_grenzen(i['a'], i['b'])
    ha, _ = hoerbar_grenzen(j['a'], j['b'])
    null = (j['a'] - i['b']) / R
    p = (ha - he) / R
    n_vor = max(n for n in satz_stueck if satz_stueck[n] == i['k'])
    satzp = S[n_vor]['start'] - S[n_vor - 1]['ende']
    pausen.append((n_vor, p, null, satzp))
    print('  nach Satz %2d: hoerbar %.3f s | digitale Null %.3f s | laut zeiten.json (Ende->Start) %.3f s | "%s" -> "%s"' % (n_vor, p, null, satzp, S[n_vor - 1]['text'][-28:], S[n_vor]['text'][:28]))
    if p < 0.195 or satzp > 0.56 or p > 0.56:
        M('mittel', 'Pause nach Satz %d ausserhalb 0,2..0,5 s: hoerbar %.3f, laut Zeiten %.3f' % (n_vor, p, satzp))
    if null < 0.03:
        M('mittel', 'Pause nach Satz %d: kaum Stille zwischen den Stuecken (%.3f s)' % (n_vor, null))
werte = sorted(round(p[1], 2) for p in pausen)
print('  Pausenwerte (hoerbar, gerundet):', werte, '| verschiedene:', len(set(werte)))

# alle Satzpausen in Teil 1
sp = [(S[i]['start'] - S[i - 1]['ende'], i) for i in range(1, 44)]
print('Satzpausen Teil 1 laut zeiten.json: min %.3f (nach Satz %d), max %.3f (nach Satz %d)' % (min(sp)[0], min(sp)[1], max(sp)[0], max(sp)[1]))
print('  ueber 0,5 s:', [(n, round(p, 3)) for p, n in sp if p > 0.5])
print('  unter 0,2 s:', [(n, round(p, 3)) for p, n in sp if p < 0.2])

# Stille > 0,8 s
print('\nLaengste Stillen (10-ms-Fenster unter -50 dBFS)')
st = db10 < -50
runs, a0 = [], None
for i, v in enumerate(np.append(st, False)):
    if v and a0 is None:
        a0 = i
    elif not v and a0 is not None:
        runs.append((i - a0, a0))
        a0 = None
runs.sort(reverse=True)
for l, a0 in runs[:8]:
    print('  %.2f s ab %.2f s' % (l * 0.01, a0 * 0.01))
innen = [r for r in runs if (r[1] + r[0]) * 0.01 < S[43]['ende']]
if innen and innen[0][0] * 0.01 > 0.8:
    M('mittel', 'Stille ueber 0,8 s in Teil 1: %.2f s ab %.2f s' % (innen[0][0] * 0.01, innen[0][1] * 0.01))
print('Ende: letztes Wort endet %.3f, Datei endet %.3f -> Ausklang %.3f s' % (S[43]['ende'], N / R, N / R - S[43]['ende']))
if abs(N / R - S[43]['ende'] - 0.5) > 0.06:
    M('niedrig', 'Ausklang am Ende von Teil 1 ist nicht ~0,5 s')

json.dump({'info': [{k: v for k, v in i.items()} for i in info], 'pausen': pausen, 'satz_stueck': satz_stueck}, open(os.path.join(AUS, 'pruef_stuecke.json'), 'w'), indent=1)
print('\nMAENGEL bisher: %d' % len(maengel))
for s, t in maengel:
    print('  [%s] %s' % (s, t))
