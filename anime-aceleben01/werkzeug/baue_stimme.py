#!/usr/bin/env python3
"""Setzt die echte Stimme von aceleben01 zusammen und schreibt die echten Zeiten.

Aufruf (ohne Argumente, beliebig oft):   python3 werkzeug/baue_stimme.py      (aus anime-aceleben01/)

Liest   ton/roh/sitzungen_teil1.json (spaeter auch _teil2, _teil3) und dazu ton/roh/<id>.mp3 + <id>.json,
        ../anime_tusche_plus/code/film/aceleben01/daten/zeiten_geschaetzt.json (Wortlisten, Sprecher, Schaetzwerte).
Schreibt ton/stimme_teil<N>.wav, ton/stimme_teil<N>.mp3, ton/stimme.wav, ton/stimme_bericht.md und
        ../anime_tusche_plus/code/film/aceleben01/daten/zeiten.json.
Ein Teil ohne Sitzungsdatei oder ohne vollstaendige Roh-Dateien bleibt geschaetzt.
Es wird nichts erzeugt, was Guthaben kostet: nur Schneiden, Messen, Rechnen. Braucht ffmpeg im Pfad.

Regeln (Heft 03 Abschnitt 9, stimme_bloecke.md Abschnitt 1 und 6):
- Eine Erzaehler-Aufnahme wird nur dort geteilt, wo eine Rollenzeile dazwischen kommt. Sonst bleibt sie, wie sie ist.
- Nie stauchen, nie dehnen, nie im Wort schneiden. Schnitt nur in gemessener Stille, weich geblendet.
- Pausen zwischen zwei Stuecken stehen fest in PAUSE_NACH (0,2 bis 0,5 s, nach Inhalt). Nach Satz 44 und 88: 1,0 s.
- Aussetzer (Stille ab 0,75 s) in einer Aufnahme werden auf 0,5 s gekuerzt.
- Jede Aufnahme bekommt eine feste Verstaerkung auf dieselbe Lautheit (ZIEL_LUFS). Fluestern bleibt leiser.
"""
import array
import json
import math
import os
import re
import shutil
import subprocess
import sys
import wave

# ---------------------------------------------------------------- Pfade
HIER = os.path.dirname(os.path.abspath(__file__))
PROJEKT = os.path.dirname(HIER)                                   # anime-aceleben01
WURZEL = os.path.dirname(PROJEKT)
ROH = os.path.join(PROJEKT, 'ton', 'roh')
TON = os.path.join(PROJEKT, 'ton')
DATEN = os.path.join(WURZEL, 'anime_tusche_plus', 'code', 'film', 'aceleben01', 'daten')

# ---------------------------------------------------------------- feste Werte
RATE = 48000              # wie die Mischung (Heft 03, 10.3: 48 kHz, 24 bit). Die Stimme selbst ist mono.
BITS = 24
FENSTER = 480             # 10 ms
STILL_DB = -60.0          # darunter gilt ein 10-ms-Fenster als Stille (die Pausen der Aufnahmen liegen bei -85 dB)
MIN_LUECKE = 3            # Fenster: eine Luecke zwischen zwei Woertern muss mindestens 30 ms still sein
VORLAUF = 0.045           # s Ton vor dem ersten hoerbaren Laut eines Stuecks (davon bleiben mind. 0,03 s unberuehrt)
BLENDE_EIN = 0.012        # s
AUSKLANG = 0.10           # s nach dem letzten hoerbaren Laut bleiben voll erhalten
BLENDE_AUS = 0.020        # s, danach
AUSSETZER_AB = 0.75       # s Stille in einer Aufnahme = Aussetzer
AUSSETZER_AUF = 0.50      # s, darauf wird er gekuerzt
BLENDE_SCHNITT = 0.015    # s, Blende an einem gekuerzten Aussetzer
TEILE = {1: (1, 44), 2: (45, 88), 3: (89, 133)}
TEILPAUSE = 1.0           # s zwischen Satz 44 und 45 sowie 88 und 89
TEIL_AUSKLANG = 0.5       # s nach dem letzten Wort eines Teils (Ende der Teil-Datei)
ZIEL_LUFS = -21.0         # gleiche Lautheit fuer jede Aufnahme. Die -14 LUFS des Films macht spaeter die Mischung.
SPITZE_DB = -1.5          # hoechste erlaubte Spitze
SPITZE_RESERVE_DB = 0.5   # Abstand fuer Spitzen zwischen den Abtastwerten
FLUESTER_GRENZE = 9.0     # Fluestern wird nur angehoben, wenn es mehr als so viele dB unter dem Durchschnitt liegt
FLUESTER_ZIEL = 7.0       # ... und dann auf so viele dB unter dem Durchschnitt
ATEM_AB = 0.15            # s: so lang muss ein leises Rauschen vor dem ersten Wort sein, damit es als Atmer zaehlt
EINSATZ_UNTER = 27.0      # dB unter dem Pegel der Aufnahme: ab da gilt ein Wortanfang als deutlich hoerbar

# Pause nach Satz n in Sekunden, nur dort, wo ein Stueck endet (Wechsel Erzaehler/Rolle oder Blockwechsel).
# Kurz nach Fragen und bei schnellem Wortwechsel, laenger vor einem neuen Gedanken und vor "Merk dir".
# Gemessen von hoerbarem Ende bis hoerbarem Anfang. Innerhalb einer Aufnahme gilt die Pause der Aufnahme.
PAUSE_NACH = {
    # Teil 1
    1: 0.30,    # "... dieselbe Frage." -> Ace fragt
    2: 0.22,    # Frage -> "Die Maenner lachen."
    3: 0.20,    # schneller Wechsel -> der Mann hoehnt
    4: 0.28,    # -> "Du schlaegst zu"
    5: 0.50,    # neuer Gedanke: "Denn dieser Sohn bist du."
    9: 0.45,    # neuer Gedanke: die Mutter
    12: 0.50,   # nach "Merk dir das." -> Garp, neuer Abschnitt
    15: 0.25,   # Frage an Garp -> Garp antwortet
    16: 0.35,   # Antwort wirkt nach
    17: 0.50,   # nach "Merk dir das." -> Sabo, neuer Gedanke
    23: 0.40,   # neue Szene: Piraten schnappen Ruffy
    26: 0.20,   # Frage an Ruffy -> Ruffy antwortet. Kurz, weil vor seinem ersten Wort noch 0,3 s Atmer liegen
    27: 0.42,   # Antwort wirkt nach -> "kleinen Bruder"
    28: 0.48,   # neuer Abschnitt: Sake
    29: 0.26,   # -> Ace spricht den Schwur
    30: 0.24,   # schnell weiter: "Ihr stosst an"
    32: 0.38,   # neue Szene: der Muellberg brennt
    35: 0.44,   # neue Szene: Sabo flieht
    38: 0.50,   # nach "Merk dir das." -> Ruffy weint
    40: 0.32,   # "versprichst ihm etwas." -> Ace verspricht
    41: 0.48,   # vor "Merk dir auch das."
    # Teil 2
    48: 0.42, 54: 0.46, 58: 0.30, 59: 0.50, 64: 0.40, 65: 0.24, 66: 0.45, 69: 0.48, 72: 0.22, 73: 0.40,
    75: 0.50, 80: 0.44, 82: 0.22, 83: 0.34, 84: 0.20, 85: 0.36,
    # Teil 3
    91: 0.38, 93: 0.28, 94: 0.50, 95: 0.50, 101: 0.50, 105: 0.35, 106: 0.50, 109: 0.45, 112: 0.20, 113: 0.40,
    116: 0.48, 120: 0.26, 121: 0.45, 122: 0.38, 126: 0.42, 128: 0.50, 129: 0.50, 130: 0.50,
}

# Vorfilter der Lautheitsmessung (ITU-R BS.1770, 48 kHz)
K_FILTER = ('biquad=b0=1.53512485958697:b1=-2.69169618940638:b2=1.19839281085285:a0=1:a1=-1.69065929318241:a2=0.73248077421585,'
            'biquad=b0=1:b1=-2:b2=1:a0=1:a1=-1.99004745483398:a2=0.99007225036621')


class Abbruch(Exception):
    pass


def db(wert):
    return 20.0 * math.log10(wert) if wert > 1e-12 else -240.0


def quadratsumme(a):
    try:
        return math.sumprod(a, a)
    except AttributeError:                                         # Python vor 3.12
        return sum(v * v for v in a)


def kern(w):
    return re.sub(r'[^a-z0-9äöüß]', '', w.lower())


def pause_nach(nr, text, naechster_text, naechster_rolle, rolle):
    """Feste Pause nach Satz nr an einer Stueckgrenze. Tabelle zuerst, sonst eine feste Regel nach Inhalt."""
    if nr in PAUSE_NACH:
        return PAUSE_NACH[nr]
    if naechster_text.startswith('Merk dir'):
        return 0.50
    if text.rstrip('“"').endswith('?'):
        return 0.22
    if naechster_rolle and not rolle:
        return 0.28
    if rolle and not naechster_rolle:
        return 0.36
    return 0.44


# ---------------------------------------------------------------- Aufnahme laden und messen
class Aufnahme:
    def __init__(self, eintrag):
        self.id = eintrag['id']
        self.sprecher = eintrag.get('sprecher', '')
        roh = json.load(open(os.path.join(ROH, self.id + '.json'), encoding='utf8'))
        woerter = roh['words']
        skript = eintrag['skript_text'].split()
        sende = eintrag['sende_text'].split()
        if len(skript) != len(sende) or len(sende) != len(woerter):
            raise Abbruch('%s: Zahl der Woerter passt nicht (Skript %d, Sendetext %d, Aufnahme %d)' % (self.id, len(skript), len(sende), len(woerter)))
        self.gesprochen = []                                       # nur gesprochene Woerter, Marken uebersprungen
        in_marke, marken, fluestern = False, [], False
        for sk, se, w in zip(skript, sende, woerter):
            if w['text'] != se:
                raise Abbruch('%s: Aufnahme sagt "%s", Sendetext "%s"' % (self.id, w['text'], se))
            if in_marke or sk.startswith('['):
                if sk.startswith('['):
                    if not in_marke and not marken:
                        fluestern = False                          # eine Marke gilt, bis die naechste kommt
                    if sk.lstrip('[').startswith('whisper'):
                        fluestern = True
                marken.append((sk, float(w['start']), float(w['end'])))
                in_marke = not sk.endswith(']')
                continue
            self.gesprochen.append({'w': sk, 's': float(w['start']), 'e': float(w['end']),
                                    'marken': [m[0] for m in marken], 'fluestern': fluestern})
            marken = []
        self.pegel = None
        self.fluester = []
        self._lade_ton()

    def _lade_ton(self):
        graph = ('[0:a]aresample=%d,aformat=sample_fmts=flt:channel_layouts=mono,asplit[a][b];'
                 '[b]%s[k];[a][k]amerge=inputs=2[o]' % (RATE, K_FILTER))
        p = subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-i', os.path.join(ROH, self.id + '.mp3'),
                            '-filter_complex', graph, '-map', '[o]', '-f', 'f32le', '-'], capture_output=True)
        if p.returncode != 0 or not p.stdout:
            raise Abbruch('%s.mp3 laesst sich nicht lesen: %s' % (self.id, p.stderr.decode('utf8', 'replace').strip()))
        beide = array.array('f')
        beide.frombytes(p.stdout[:len(p.stdout) // 8 * 8])
        if sys.byteorder == 'big':
            beide.byteswap()
        self.x = beide[0::2]                                       # Ton
        self.k = beide[1::2]                                       # Ton mit Lautheits-Vorfilter
        self.n = len(self.x)
        self.nf = self.n // FENSTER
        self.db = [10.0 * math.log10(max(quadratsumme(self.x[i * FENSTER:(i + 1) * FENSTER]) / FENSTER, 1e-24)) for i in range(self.nf)]
        self.still = [d < STILL_DB for d in self.db]
        self.ruhe = []                                             # stille Strecken (von, bis) in Fenstern, bis = erstes lautes
        a = None
        for i, s in enumerate(self.still + [False]):
            if s and a is None:
                a = i
            elif not s and a is not None:
                if i - a >= MIN_LUECKE:
                    self.ruhe.append((a, i))
                a = None
        laut = [i for i, s in enumerate(self.still) if not s]
        if not laut:
            raise Abbruch('%s: Aufnahme ist stumm' % self.id)
        self.erster, self.letzter = laut[0], laut[-1] + 1          # hoerbarer Anfang / hoerbares Ende (Fenster)

    def nulldurchgaenge(self, f):
        """Mittlere Frequenz der Nulldurchgaenge im Fenster f (Hz): Rauschen/Atem hoch, Stimme tief."""
        s = self.x[f * FENSTER:(f + 1) * FENSTER]
        z = sum(1 for i in range(1, len(s)) if (s[i] < 0) != (s[i - 1] < 0))
        return z * RATE / (2.0 * len(s))

    def luecke(self, a, b):
        """Stille zwischen zwei aufeinander folgenden Woertern a und b -> (hoerbares Ende von a, hoerbarer Anfang von b)
        in Fenstern, oder None, wenn dazwischen keine Stille liegt."""
        f0, f1 = int(a['s'] * 100) + 1, min(self.nf, int(b['e'] * 100) + 1)
        nah0, nah1 = (a['e'] - 0.15) * 100, (b['s'] + 0.15) * 100
        beste = None
        for r0, r1 in self.ruhe:
            if r1 <= f0 or r0 >= f1 or r1 < nah0 or r0 > nah1:
                continue
            if beste is None or r1 - r0 > beste[1] - beste[0]:
                beste = (r0, r1)
        return beste

    def lautheit(self, spannen):
        """Lautheit in LUFS ueber die Spannen (Abtastwerte von, bis). 400-ms-Bloecke, Schritt 100 ms, mit Tor."""
        z = []
        for a, b in spannen:
            a, b = max(0, a), min(self.n, b)
            if b - a < 19200:
                if b - a >= 4800:
                    z.append(quadratsumme(self.k[a:b]) / (b - a))
                continue
            p = a
            while p + 19200 <= b:
                z.append(quadratsumme(self.k[p:p + 19200]) / 19200)
                p += 4800
        lu = lambda m: -0.691 + 10.0 * math.log10(max(m, 1e-24))
        z = [v for v in z if lu(v) > -70.0]
        if not z:
            return None
        tor = lu(sum(z) / len(z)) - 10.0
        z = [v for v in z if lu(v) > tor]
        return lu(sum(z) / len(z))


# ---------------------------------------------------------------- einen Teil zerlegen
def lade_teil(teil, geschaetzt):
    """-> Liste der Stuecke des Teils in Reihenfolge, oder None, wenn der Teil noch nicht echt vorliegt."""
    datei = os.path.join(ROH, 'sitzungen_teil%d.json' % teil)
    if not os.path.exists(datei):
        return None, 'keine sitzungen_teil%d.json' % teil
    eintraege = json.load(open(datei, encoding='utf8'))['aufnahmen']
    fehlend = [e['id'] for e in eintraege if not (os.path.exists(os.path.join(ROH, e['id'] + '.mp3')) and os.path.exists(os.path.join(ROH, e['id'] + '.json')))]
    if fehlend:
        return None, 'Roh-Dateien fehlen: ' + ', '.join(fehlend)
    von, bis = TEILE[teil]
    rollen, erzaehler = {}, []
    for e in eintraege:
        m = re.match(r'^(\d+)-R(\d+)$', e['id'])
        if m:
            rollen[int(m.group(2))] = Aufnahme(e)
        elif re.match(r'^\d+-E$', e['id']):
            erzaehler.append(Aufnahme(e))
        else:
            raise Abbruch('Teil %d: Kennung "%s" ist weder NN-E noch NN-Rn' % (teil, e['id']))
    erzaehler.sort(key=lambda a: int(a.id.split('-')[0]))
    fremd = [n for n in rollen if not von <= n <= bis]
    if fremd:
        raise Abbruch('Teil %d: Rollenzeile fuer Satz %s liegt ausserhalb von %d bis %d' % (teil, fremd, von, bis))

    # Saetze der Reihe nach auf die Aufnahmen verteilen
    stuecke, zeiger, ie = [], 0, 0
    for nr in range(von, bis + 1):
        soll = [w['w'] for w in geschaetzt[nr]['woerter']]
        if nr in rollen:
            auf = rollen[nr]
            ist = auf.gesprochen
            if len(ist) != len(soll):
                raise Abbruch('Satz %d (%s): das Skript hat %d Woerter, die Aufnahme %d' % (nr, auf.id, len(soll), len(ist)))
            i0 = 0
        else:
            if ie < len(erzaehler) and zeiger >= len(erzaehler[ie].gesprochen):
                ie, zeiger = ie + 1, 0
            if ie >= len(erzaehler):
                raise Abbruch('Satz %d: keine Erzaehler-Aufnahme mehr uebrig' % nr)
            auf = erzaehler[ie]
            ist = auf.gesprochen[zeiger:zeiger + len(soll)]
            if len(ist) != len(soll):
                raise Abbruch('Satz %d (%s): das Skript hat %d Woerter, in der Aufnahme sind nur noch %d uebrig' % (nr, auf.id, len(soll), len(ist)))
            i0, zeiger = zeiger, zeiger + len(soll)
        for a, b in zip(soll, ist):
            if kern(a) != kern(b['w']):
                raise Abbruch('Satz %d (%s): Skript-Wort "%s" steht in der Aufnahme als "%s"' % (nr, auf.id, a, b['w']))
        if stuecke and stuecke[-1]['auf'] is auf and stuecke[-1]['saetze'][-1]['nr'] == nr - 1 and stuecke[-1]['i1'] == i0:
            st = stuecke[-1]
        else:
            st = {'auf': auf, 'i0': i0, 'saetze': []}
            stuecke.append(st)
        st['saetze'].append({'nr': nr, 'i0': i0, 'i1': i0 + len(soll)})
        st['i1'] = i0 + len(soll)
    if ie < len(erzaehler) - 1 or (erzaehler and zeiger != len(erzaehler[ie].gesprochen)):
        raise Abbruch('Teil %d: nach Satz %d sind noch Woerter der Erzaehler-Aufnahmen uebrig' % (teil, bis))
    return stuecke, None


def miss_stueck(st):
    """Grenzen am Ton messen: hoerbarer Anfang und Ende des Stuecks und jedes Satzes, Aussetzer, Wortzeiten."""
    auf, g = st['auf'], st['auf'].gesprochen
    # hoerbarer Anfang
    if st['i0'] == 0:
        f_an, f_min = auf.erster, 0
    else:
        l = auf.luecke(g[st['i0'] - 1], g[st['i0']])
        if l is None:
            raise Abbruch('%s: vor Satz %d ist keine Stille zum Schneiden' % (auf.id, st['saetze'][0]['nr']))
        f_an, f_min = l[1], (l[0] + l[1]) // 2
    # hoerbares Ende
    if st['i1'] == len(g):
        f_en, f_max = auf.letzter, auf.nf + 10 ** 6
    else:
        l = auf.luecke(g[st['i1'] - 1], g[st['i1']])
        if l is None:
            raise Abbruch('%s: nach Satz %d ist keine Stille zum Schneiden' % (auf.id, st['saetze'][-1]['nr']))
        f_en, f_max = l[0], (l[0] + l[1] + 1) // 2
    st['f_an'], st['f_en'] = f_an, f_en
    a = max(f_an * FENSTER - round(VORLAUF * RATE), f_min * FENSTER)                   # darf vor dem Dateianfang liegen
    b = min(f_en * FENSTER + round((AUSKLANG + BLENDE_AUS) * RATE), f_max * FENSTER)   # darf hinter dem Dateiende liegen
    st['a'], st['b'] = a, b

    # Aussetzer im Stueck: Stille ab 0,75 s auf 0,5 s kuerzen, aus der Mitte der Stille
    st['schnitte'] = []                                            # (von, bis) in Abtastwerten der Aufnahme, wird entfernt
    for r0, r1 in auf.ruhe:
        if r0 >= f_an and r1 <= f_en and (r1 - r0) * 0.01 >= AUSSETZER_AB - 1e-9:
            weg = (r1 - r0) * FENSTER - round(AUSSETZER_AUF * RATE)
            mitte = (r0 + r1) * FENSTER // 2
            st['schnitte'].append((mitte - weg // 2, mitte - weg // 2 + weg))

    def ort(abtast):                                               # Abtastwert der Aufnahme -> Abtastwert im Stueck
        v = abtast - a
        for c0, c1 in st['schnitte']:
            if abtast >= c1:
                v -= c1 - c0
            elif abtast > c0:
                v -= abtast - c0
        return v
    st['ort'] = ort
    st['laenge'] = ort(b)

    # Satz- und Wortzeiten (Abtastwerte der Aufnahme)
    st['atem'] = 0.0
    st['geschoben'] = 0
    for k, sa in enumerate(st['saetze']):
        w = [dict(x) for x in g[sa['i0']:sa['i1']]]
        for x in w:
            x['s'], x['e'] = x['s'] * RATE, x['e'] * RATE
        # Anfang des Satzes
        if k == 0:
            f0 = f_an
        else:
            l = auf.luecke(g[sa['i0'] - 1], g[sa['i0']])
            f0 = l[1] if l else None
        if f0 is not None:
            f1, atem = sprach_einsatz(auf, f0, g[sa['i0']]['s'])
            if k == 0 and atem:
                st['atem'] = (f1 - f0) * 0.01
            w[0]['s'] = f1 * FENSTER
        # Ende des Satzes
        if k == len(st['saetze']) - 1:
            fe = f_en
        else:
            l = auf.luecke(g[sa['i1'] - 1], g[sa['i1']])
            fe = l[0] if l else None
        if fe is not None:
            w[-1]['e'] = fe * FENSTER
        sa['grenze_gemessen'] = (f0 is not None, fe is not None)
        # im Satz: nach einer Marke (z. B. [whispers]) die Luecke am Ton messen; Wortanfang in Stille auf den Laut schieben
        for i in range(1, len(w)):
            if w[i]['marken']:
                l = auf.luecke(g[sa['i0'] + i - 1], g[sa['i0'] + i])
                if l:
                    w[i - 1]['e'], w[i]['s'] = l[0] * FENSTER, sprach_einsatz(auf, l[1], w[i]['s'] / RATE)[0] * FENSTER
                continue
            f = int(w[i]['s'] // FENSTER)
            if f + 2 < auf.nf and auf.still[f] and auf.still[f + 1] and auf.still[f + 2]:
                j = f
                while j < auf.nf and auf.still[j]:
                    j += 1
                if j * FENSTER < w[i]['e'] + 0.2 * RATE and (i + 1 >= len(w) or j * FENSTER < w[i + 1]['s']):
                    w[i]['s'] = j * FENSTER
                    st['geschoben'] += 1
        # Reihenfolge sichern: jedes Wort mindestens 20 ms lang, kein Wort ragt in das naechste
        kurz = 0.02 * RATE
        for i, x in enumerate(w):
            if i:
                x['s'] = max(x['s'], w[i - 1]['s'] + kurz)
            x['e'] = max(x['e'], x['s'] + kurz)
        for i in range(len(w) - 1):
            w[i]['e'] = min(w[i]['e'], w[i + 1]['s'])
        for i, x in enumerate(w):                                  # klingende Dauer: bis zum naechsten Wort, ohne Stille
            bis = w[i + 1]['s'] if i + 1 < len(w) else x['e']
            x['klang'] = 0.01 * sum(1 for f in range(int(x['s'] // FENSTER), min(auf.nf, int(math.ceil(bis / FENSTER)))) if not auf.still[f])
        sa['w'] = w


def sprach_einsatz(auf, f0, liste_s):
    """Wortanfang fuer die Zeiten: das erste Fenster nach dem hoerbaren Anfang f0, das deutlich ueber der Stille liegt
    (EINSATZ_UNTER dB unter dem Pegel der Aufnahme). Beginnt es mit einem Atmer (leises Rauschen, mind. ATEM_AB s),
    liegt der Wortanfang erst dahinter. -> (Fenster, Atmer ja/nein)"""
    ft = f0
    for f in range(f0, min(auf.nf, f0 + 30)):
        if auf.db[f] >= auf.pegel - EINSATZ_UNTER:
            ft = f
            break
    for f in range(ft, min(auf.nf, ft + 60)):
        d = auf.db[f]
        if d >= auf.pegel - 6.0 or (d >= auf.pegel - 15.0 and auf.nulldurchgaenge(f) < 1000.0):
            if (f - ft) * 0.01 >= ATEM_AB and f * 0.01 <= liste_s + 0.15:
                return f, True
            break
    return ft, False


def miss_lautheit(auf):
    """Lautheit der Aufnahme (ohne Fluestern) und ihrer Fluester-Stellen. Braucht nur die Wortliste."""
    g = auf.gesprochen
    laut, leise, i = [], [], 0
    while i < len(g):
        j = i
        while j + 1 < len(g) and g[j + 1]['fluestern'] == g[i]['fluestern'] and not g[j + 1]['marken']:
            j += 1
        spanne = (int(g[i]['s'] * RATE), min(auf.n, int(g[j]['e'] * RATE)))
        (leise if g[i]['fluestern'] else laut).append(spanne + (i, j))
        i = j + 1
    auf.pegel = auf.lautheit([(a, b) for a, b, _, _ in laut]) if laut else None
    if auf.pegel is None:                                          # Aufnahme nur gefluestert
        auf.pegel = auf.lautheit([(a, b) for a, b, _, _ in leise])
    auf.fluester = [{'von': i, 'bis': j, 'lufs': auf.lautheit([(a, b)])} for a, b, i, j in leise] if laut else []


# ---------------------------------------------------------------- Ton eines Stuecks
def ton_stueck(st):
    """-> Liste von Gleitkommawerten (Stueck fertig geschnitten, geblendet, verstaerkt)."""
    auf = st['auf']
    a, b = st['a'], st['b']
    teile, p = [], a
    for c0, c1 in st['schnitte'] + [(b, b)]:
        teile.append((p, c0))
        p = c1
    y = []
    for n, (p0, p1) in enumerate(teile):
        seg = [0.0] * max(0, min(p1, 0) - p0) + list(auf.x[max(p0, 0):max(0, min(p1, auf.n))]) + [0.0] * max(0, p1 - max(p0, auf.n))
        if n > 0:                                                  # nach einem gekuerzten Aussetzer weich einblenden
            m = min(len(seg), round(BLENDE_SCHNITT * RATE))
            for i in range(m):
                seg[i] *= 0.5 - 0.5 * math.cos(math.pi * i / m)
        if n < len(teile) - 1:                                     # vor einem gekuerzten Aussetzer weich ausblenden
            m = min(len(seg), round(BLENDE_SCHNITT * RATE))
            for i in range(m):
                seg[len(seg) - 1 - i] *= 0.5 - 0.5 * math.cos(math.pi * i / m)
        y += seg
    # Fluestern anheben (nur wenn noetig): feste Verstaerkung mit 30-ms-Rampen in der Stille davor und danach
    for fl in auf.fluester:
        if fl.get('hub_db') and st['i0'] <= fl['von'] < st['i1']:
            f = 10.0 ** (fl['hub_db'] / 20.0)
            r = round(0.030 * RATE)
            p0, p1 = st['ort'](fl['a']), st['ort'](fl['b'])
            for i in range(max(0, p0 - r), min(len(y), p1 + r)):
                k = 1.0 if p0 <= i < p1 else ((i - (p0 - r)) / r if i < p0 else (p1 + r - i) / r)
                y[i] *= 1.0 + (f - 1.0) * k
    # Blenden am Anfang und Ende des Stuecks
    vor = max(0, -a)                                               # Nullen vor dem Dateianfang
    m = max(96, min(round(BLENDE_EIN * RATE), st['f_an'] * FENSTER - max(a, 0)))
    for i in range(min(m, len(y) - vor)):
        y[vor + i] *= 0.5 - 0.5 * math.cos(math.pi * i / m)
    nach = max(0, b - auf.n)
    m = round(BLENDE_AUS * RATE)
    for i in range(min(m, len(y) - nach)):
        y[len(y) - 1 - nach - i] *= 0.5 - 0.5 * math.cos(math.pi * i / m)
    return y


def schreibe_wav(pfad, werte):
    """werte: array('i') mit 24-Bit-Zahlen -> WAV mono 48 kHz 24 bit."""
    t = array.array('i', werte)
    if sys.byteorder != 'little':
        t.byteswap()
    roh = t.tobytes()
    schritt = werte.itemsize
    aus = bytearray(3 * len(werte))
    aus[0::3], aus[1::3], aus[2::3] = roh[0::schritt], roh[1::schritt], roh[2::schritt]
    with wave.open(pfad, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(BITS // 8)
        w.setframerate(RATE)
        w.writeframes(bytes(aus))


def schreibe_mp3(wav, mp3):
    subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-y', '-i', wav, '-map_metadata', '-1', '-fflags', '+bitexact',
                    '-flags:a', '+bitexact', '-c:a', 'libmp3lame', '-b:a', '128k', mp3], check=True)


def zeit(abtast):
    return round(abtast / RATE, 3)


def uhr(s):
    return '%d:%05.2f' % (int(s // 60), s - 60 * int(s // 60))


# ---------------------------------------------------------------- Hauptteil
def baue(schreiben=True):
    if not shutil.which('ffmpeg'):
        raise Abbruch('ffmpeg fehlt (wird zum Lesen der MP3-Dateien gebraucht)')
    quelle = json.load(open(os.path.join(DATEN, 'zeiten_geschaetzt.json'), encoding='utf8'))
    g = {s['nr']: s for s in quelle['saetze']}
    letzter = max(g)
    if sorted(g) != list(range(1, letzter + 1)) or letzter != TEILE[3][1]:
        raise Abbruch('zeiten_geschaetzt.json hat nicht die Saetze 1 bis %d' % TEILE[3][1])

    teile, meldungen = {}, []
    for t in sorted(TEILE):
        stuecke, grund = lade_teil(t, g)
        teile[t] = stuecke
        if stuecke is None:
            meldungen.append('Teil %d bleibt geschaetzt (%s).' % (t, grund))

    # Lautheit und Verstaerkung je Aufnahme
    aufnahmen = []
    for t in sorted(TEILE):
        for st in teile[t] or []:
            if st['auf'] not in aufnahmen:
                aufnahmen.append(st['auf'])
    for auf in aufnahmen:
        miss_lautheit(auf)
        if auf.pegel is None:
            raise Abbruch('%s: Lautheit laesst sich nicht messen' % auf.id)
        auf.gewinn_db = ZIEL_LUFS - auf.pegel
        auf.gedrosselt = 0.0
        for fl in auf.fluester:
            fl['unter'] = auf.pegel - fl['lufs'] if fl['lufs'] is not None else None
            fl['hub_db'] = max(0.0, fl['unter'] - FLUESTER_ZIEL) if fl['unter'] is not None and fl['unter'] > FLUESTER_GRENZE else 0.0
    for t in sorted(TEILE):                                        # Messung der Stuecke braucht den Pegel (Atmer)
        for st in teile[t] or []:
            miss_stueck(st)
            auf, gs = st['auf'], st['auf'].gesprochen
            for fl in auf.fluester:
                if st['i0'] <= fl['von'] < st['i1']:
                    for sa in st['saetze']:
                        for i, w in enumerate(sa['w']):
                            if sa['i0'] + i == fl['von']:
                                fl['a'] = int(w['s'])
                            if sa['i0'] + i == fl['bis']:
                                fl['b'] = int(w['e']) + round(AUSKLANG * RATE)
                                fl['satz'] = sa['nr']
    for t in sorted(TEILE):
        for st in teile[t] or []:
            st['y'] = ton_stueck(st)
            st['spitze'] = max(max(st['y']), -min(st['y']))
    for auf in aufnahmen:
        spitze = max(st['spitze'] for t in teile for st in teile[t] or [] if st['auf'] is auf)
        grenze = SPITZE_DB - SPITZE_RESERVE_DB
        if db(spitze) + auf.gewinn_db > grenze:
            auf.gedrosselt = db(spitze) + auf.gewinn_db - grenze
            auf.gewinn_db -= auf.gedrosselt
        auf.spitze_db = db(spitze) + auf.gewinn_db

    # Zeitleiste: Stuecke setzen, Zeiten rechnen
    saetze, ende_vor, echt, laenge_gesamt = {}, None, set(), 0
    teil_info = {}
    for t in sorted(TEILE):
        von, bis = TEILE[t]
        if teile[t] is None:
            for nr in range(von, bis + 1):
                q = g[nr]
                start = 0.0 if nr == 1 else ende_vor + (q['start'] - g[nr - 1]['ende'])
                d = start - q['start']
                e = dict(q)                                        # Felder und Reihenfolge wie in der Schaetzung
                e['start'], e['ende'] = round(q['start'] + d, 3), round(q['ende'] + d, 3)
                e['woerter'] = [{'w': w['w'], 's': round(w['s'] + d, 3), 'e': round(w['e'] + d, 3)} for w in q['woerter']]
                e['_info'] = None
                saetze[nr] = e
                ende_vor = q['ende'] + d
            continue
        ende_abtast = None                                         # hoerbares Ende des vorigen Stuecks (Abtastwert im Film)
        for n, st in enumerate(teile[t]):
            auf = st['auf']
            an_im_stueck = st['ort'](st['f_an'] * FENSTER)         # hoerbarer Anfang, gezaehlt ab Stueckanfang
            wort_im_stueck = st['ort'](int(st['saetze'][0]['w'][0]['s']))
            erster = st['saetze'][0]['nr']
            if n == 0:
                if erster == 1:
                    pos = round(VORLAUF * RATE) - an_im_stueck
                else:                                              # Teilgrenze: erstes Wort 1,0 s nach dem Ende davor
                    pos = round((ende_vor + TEILPAUSE) * RATE) - wort_im_stueck
                st['pause_davor'] = None
            else:
                vor = teile[t][n - 1]
                p = pause_nach(erster - 1, g[erster - 1]['text'], g[erster]['text'], g[erster].get('sprecher'), g[erster - 1].get('sprecher'))
                st['pause_davor'] = p
                pos = ende_abtast + round(p * RATE) - an_im_stueck
                if pos < vor['pos'] + vor['laenge']:
                    raise Abbruch('Stueck ab Satz %d ueberlappt das Stueck davor' % erster)
            st['pos'] = pos
            ende_abtast = pos + st['ort'](st['f_en'] * FENSTER)
            for sa in st['saetze']:
                q = g[sa['nr']]
                e = dict(q)
                ws = [{'w': qw['w'], 's': zeit(pos + st['ort'](int(w['s']))), 'e': zeit(pos + st['ort'](int(w['e'])))} for qw, w in zip(q['woerter'], sa['w'])]
                e['start'], e['ende'], e['woerter'] = ws[0]['s'], ws[-1]['e'], ws
                e['_info'] = {'auf': auf.id, 'stueck': st, 'roh_dauer': (sa['w'][-1]['e'] - sa['w'][0]['s']) / RATE,
                              'roh_start': sa['w'][0]['s'] / RATE, 'roh_ende': sa['w'][-1]['e'] / RATE}
                saetze[sa['nr']] = e
                echt.add(sa['nr'])
            ende_vor = ende_abtast / RATE
            laenge_gesamt = max(laenge_gesamt, pos + st['laenge'])
        teil_info[t] = {'von_abtast': teile[t][0]['pos'] + teile[t][0]['ort'](int(teile[t][0]['saetze'][0]['w'][0]['s'])) - round(VORLAUF * RATE),
                        'bis_abtast': ende_abtast + round(TEIL_AUSKLANG * RATE), 'ende': ende_vor}
    for t, i in teil_info.items():
        i['von_abtast'] = max(0, min(i['von_abtast'], teile[t][0]['pos']))

    alle_echt = len(echt) == letzter
    echt_bis = 0
    while echt_bis + 1 in echt:
        echt_bis += 1
    if alle_echt:
        dauer = round(saetze[letzter]['ende'] + TEIL_AUSKLANG, 3)
    else:
        dauer = round(ende_vor + (quelle['dauer'] - g[letzter]['ende']), 3) if letzter not in echt else round(saetze[letzter]['ende'] + TEIL_AUSKLANG, 3)

    # Pruefungen
    vor = None
    for nr in range(1, letzter + 1):
        s = saetze[nr]
        if len(s['woerter']) != len(g[nr]['woerter']) or [w['w'] for w in s['woerter']] != [w['w'] for w in g[nr]['woerter']]:
            raise Abbruch('Satz %d: Wortliste weicht ab' % nr)
        z = [s['start']] + [x for w in s['woerter'] for x in (w['s'], w['e'])] + [s['ende']]
        if any(b < a for a, b in zip(z, z[1:])) or (vor is not None and s['start'] < vor):
            raise Abbruch('Satz %d: Zeiten laufen nicht vorwaerts' % nr)
        vor = s['ende']
    if 1 in echt and saetze[1]['start'] > 0.10:
        raise Abbruch('Das erste Wort beginnt erst bei %.3f s' % saetze[1]['start'])

    # Ton zusammensetzen
    gesamt_bis = max([i['bis_abtast'] for i in teil_info.values()] + [0])
    if alle_echt:
        gesamt_bis = max(gesamt_bis, round(dauer * RATE))
    puffer = array.array('i', bytes(4 * gesamt_bis)) if array.array('i').itemsize == 4 else array.array('i', [0] * gesamt_bis)
    voll = 2 ** (BITS - 1) - 1
    for t in sorted(TEILE):
        for st in teile[t] or []:
            f = 10.0 ** (st['auf'].gewinn_db / 20.0) * voll
            werte = array.array('i', [int(round(v * f)) for v in st['y']])
            puffer[st['pos']:st['pos'] + len(werte)] = werte
    spitze_gesamt = max(max(puffer), -min(puffer)) / voll if len(puffer) else 0.0
    if db(spitze_gesamt) > SPITZE_DB:
        raise Abbruch('Spitze %.2f dBFS liegt ueber %.1f dBFS' % (db(spitze_gesamt), SPITZE_DB))

    ergebnis = {'saetze': saetze, 'teile': teile, 'teil_info': teil_info, 'echt': echt, 'echt_bis': echt_bis, 'dauer': dauer,
                'aufnahmen': aufnahmen, 'meldungen': meldungen, 'puffer': puffer, 'geschaetzt': g, 'spitze_db': db(spitze_gesamt)}
    if not schreiben:
        return ergebnis

    os.makedirs(TON, exist_ok=True)
    for t, i in sorted(teil_info.items()):
        wav = os.path.join(TON, 'stimme_teil%d.wav' % t)
        schreibe_wav(wav, puffer[i['von_abtast']:i['bis_abtast']])
        schreibe_mp3(wav, os.path.join(TON, 'stimme_teil%d.mp3' % t))
    if teil_info:
        schreibe_wav(os.path.join(TON, 'stimme.wav'), puffer)

    aus = {'dauer': dauer, 'geschaetzt': not alle_echt, 'echt_bis': echt_bis,
           'saetze': [{k: v for k, v in saetze[nr].items() if k != '_info'} for nr in range(1, letzter + 1)]}
    with open(os.path.join(DATEN, 'zeiten.json'), 'w', encoding='utf8') as f:
        f.write(json.dumps(aus, ensure_ascii=False, indent=0))
    with open(os.path.join(TON, 'stimme_bericht.md'), 'w', encoding='utf8') as f:
        f.write(bericht(ergebnis))
    return ergebnis


def bericht(e):
    saetze, teile, g = e['saetze'], e['teile'], e['geschaetzt']
    letzter = max(saetze)
    z = ['# aceleben01 – Stimme: Schnitt und Zeiten', '',
         'Geschrieben von `werkzeug/baue_stimme.py`. Nicht von Hand ändern, das Werkzeug überschreibt die Datei.', '',
         '## Stand', '']
    for t in sorted(TEILE):
        von, bis = TEILE[t]
        if t in e['teil_info']:
            i = e['teil_info'][t]
            z.append('- **Teil %d (Sätze %d–%d): echt.** Erstes Wort bei %.3f s, letztes Wort endet bei %.3f s (%s). Datei `stimme_teil%d.wav`: %.3f s, beginnt in der Filmzeit bei %.3f s.'
                     % (t, von, bis, saetze[von]['start'], saetze[bis]['ende'], uhr(saetze[bis]['ende']), t, (i['bis_abtast'] - i['von_abtast']) / RATE, i['von_abtast'] / RATE))
            z.append('  Dauer Teil %d von Satz %d bis zum Beginn von Satz %d: %.3f s (%s).'
                     % (t, von, bis + 1, (saetze[bis + 1]['start'] if bis + 1 in saetze else e['dauer']) - (saetze[von]['start'] if von > 1 else 0.0),
                        uhr((saetze[bis + 1]['start'] if bis + 1 in saetze else e['dauer']) - (saetze[von]['start'] if von > 1 else 0.0))))
        else:
            z.append('- Teil %d (Sätze %d–%d): **geschätzt**, an das Ende davor angeschlossen (Satz %d beginnt bei %.3f s).' % (t, von, bis, von, saetze[von]['start']))
    z += ['- Letzter echter Satz: %d. Filmlänge in `zeiten.json`: %.3f s (%s)%s.' % (e['echt_bis'], e['dauer'], uhr(e['dauer']), '' if len(e['echt']) == letzter else ', davon der Rest geschätzt'),
          '- Tonformat: WAV, mono, %d Hz, %d bit. Lautheit je Aufnahme %.1f LUFS, höchste Spitze %.2f dBFS.' % (RATE, BITS, ZIEL_LUFS, e['spitze_db'])]
    z += ['- Für den Renderer: `--ton <Pfad>/stimme.wav` (er nimmt WAV oder MP3, legt den Ton ab dem Startbild an und macht AAC 192k daraus). Für den fertigen Film tritt später die Mischung an diese Stelle (Heft 03, 10.3: Stereo, 48 kHz, 24 bit, −14 LUFS).']
    z += ['- ' + m for m in e['meldungen']]
    z += ['', '## Sätze', '',
          'Zeiten in Sekunden Filmzeit. „Pause danach“ = vom Ende des Satzes bis zum ersten Wort des nächsten. „gesetzt“ = Pause zwischen zwei Stücken aus der festen Tabelle (gemessen von hörbarem Ende bis hörbarem Anfang), „Aufnahme“ = so gesprochen, „Teilgrenze“ = gewollt 1,0 s.', '',
          '| Satz | Start | Ende | Dauer | Aufnahme | Sprecher | Pause danach | Art |', '|---|---|---|---|---|---|---|---|']
    for nr in range(1, letzter + 1):
        s = saetze[nr]
        info = s['_info']
        if info is None:
            continue
        nach = saetze.get(nr + 1)
        pause = (nach['start'] - s['ende']) if nach else None
        if nach is None:
            art = 'Ende'
        elif nr in (TEILE[1][1], TEILE[2][1]):
            art = 'Teilgrenze'
        elif nach['_info'] is None:
            art = 'Übergang zum geschätzten Teil'
        elif nach['_info']['stueck'] is info['stueck']:
            art = 'Aufnahme'
        else:
            art = 'gesetzt %.2f' % nach['_info']['stueck']['pause_davor']
            if nach['_info']['stueck']['atem'] > 0:
                art += ' + Atmer %.2f' % nach['_info']['stueck']['atem']
        z.append('| %d | %.3f | %.3f | %.3f | %s | %s | %s | %s |' % (nr, s['start'], s['ende'], s['ende'] - s['start'], info['auf'], s.get('sprecher', 'Erzähler'),
                                                                   '–' if pause is None else '%.3f' % pause, art))
    z += ['', '## Stücke (Schnittliste)', '',
          'Ein Stück = zusammenhängende Sätze aus einer Aufnahme. „aus der Aufnahme“ = Ausschnitt in Sekunden der Roh-Datei (mit Vorlauf und Ausklang). Lautheit nach der Verstärkung, Flüstern nicht mitgemessen.', '',
          '| Sätze | Aufnahme | aus der Aufnahme | im Film ab | Länge | Lautheit (LUFS) | Abstand zum Ziel |', '|---|---|---|---|---|---|---|']
    for t in sorted(TEILE):
        for st in teile[t] or []:
            auf = st['auf']
            spannen = []
            for sa in st['saetze']:
                i = 0
                while i < len(sa['w']):
                    j = i
                    while j + 1 < len(sa['w']) and sa['w'][j + 1]['fluestern'] == sa['w'][i]['fluestern']:
                        j += 1
                    if not sa['w'][i]['fluestern']:
                        spannen.append((int(sa['w'][i]['s']), int(sa['w'][j]['e'])))
                    i = j + 1
            l = auf.lautheit(spannen)
            st['lufs'] = None if l is None else l + auf.gewinn_db
            nrn = [sa['nr'] for sa in st['saetze']]
            z.append('| %s | %s | %.3f–%.3f | %.3f | %.3f | %s | %s |' % ('%d' % nrn[0] if len(nrn) == 1 else '%d–%d' % (nrn[0], nrn[-1]), auf.id, st['a'] / RATE, st['b'] / RATE,
                                                                       st['pos'] / RATE, st['laenge'] / RATE, '–' if l is None else '%.1f' % st['lufs'],
                                                                       '–' if l is None else '%+.1f dB' % (st['lufs'] - ZIEL_LUFS)))
    z += ['', '## Lautstärke je Aufnahme', '',
          '| Aufnahme | Sprecher | gemessen (LUFS) | Verstärkung | Spitze danach (dBFS) | Flüstern |', '|---|---|---|---|---|---|']
    for auf in e['aufnahmen']:
        fl = '; '.join('Satz %s: %.1f dB unter dem Durchschnitt%s' % (x.get('satz', '?'), x['unter'], ', angehoben um %.1f dB' % x['hub_db'] if x['hub_db'] else '') for x in auf.fluester if x['unter'] is not None)
        z.append('| %s | %s | %.1f | %+.1f dB%s | %.1f | %s |' % (auf.id, auf.sprecher, auf.pegel, auf.gewinn_db, ' (um %.1f dB gedrosselt wegen der Spitze)' % auf.gedrosselt if auf.gedrosselt else '',
                                                              auf.spitze_db, fl or '–'))
    # Auffaelligkeiten
    auff = []
    for t in sorted(TEILE):
        for st in teile[t] or []:
            nr0 = st['saetze'][0]['nr']
            if st['atem'] > 0:
                auff.append('Satz %d (%s): vor dem ersten Wort liegt ein Atmer von %.2f s. Er bleibt im Ton. Der Satz beginnt in `zeiten.json` erst mit der Stimme.' % (nr0, st['auf'].id, st['atem']))
            for c0, c1 in st['schnitte']:
                auff.append('%s: Aussetzer bei %.2f s der Aufnahme um %.2f s gekürzt (auf %.2f s Stille).' % (st['auf'].id, c0 / RATE, (c1 - c0) / RATE, AUSSETZER_AUF))
            if st['geschoben']:
                auff.append('%s, Stück ab Satz %d: Wortanfänge, die laut Wortliste in der Stille lagen und auf den Laut geschoben wurden: %d.' % (st['auf'].id, nr0, st['geschoben']))
            if st.get('lufs') is not None and abs(st['lufs'] - ZIEL_LUFS) > 3.0:
                auff.append('Stück ab Satz %d (%s): %.1f dB %s als der Durchschnitt (so gesprochen, nicht geändert).' % (nr0, st['auf'].id, abs(st['lufs'] - ZIEL_LUFS), 'leiser' if st['lufs'] < ZIEL_LUFS else 'lauter'))
            for sa in st['saetze']:
                if not all(sa['grenze_gemessen']):
                    auff.append('Satz %d (%s): an der Satzgrenze war keine Stille zu finden, die Zeit kommt aus der Wortliste.' % (sa['nr'], st['auf'].id))
    for auf in e['aufnahmen']:
        if auf.gedrosselt:
            auff.append('%s: wegen einer Spitze %.1f dB leiser als die anderen.' % (auf.id, auf.gedrosselt))
    # Tempo je Satz und je Wort (klingende Dauer gegen die Laenge des Worts). Nur ein Hinweis zum Anhoeren.
    woerter = []
    for t in sorted(TEILE):
        for st in teile[t] or []:
            for sa in st['saetze']:
                woerter += [(sa['nr'], x['w'], x['klang'], len(kern(x['w']))) for x in sa['w']]
    if woerter:
        mass = sorted(k / (0.13 + 0.034 * n) for _, _, k, n in woerter)[len(woerter) // 2]
        for nr, w, k, n in woerter:
            soll = (0.13 + 0.034 * n) * mass
            if n >= 3 and k > 2.3 * soll:
                auff.append('Satz %d, Wort „%s“: klingt %.2f s lang (üblich für ein Wort dieser Länge: %.2f s). Gedehnt, stark betont oder anders ausgesprochen. Bitte anhören.' % (nr, w, k, soll))
            elif n >= 6 and k < 0.45 * soll:
                auff.append('Satz %d, Wort „%s“: klingt nur %.2f s lang (üblich: %.2f s). Vielleicht verschluckt. Bitte anhören.' % (nr, w, k, soll))
        tempo = []
        for nr in sorted(e['echt']):
            buchst = sum(len(kern(w['w'])) for w in saetze[nr]['woerter'])
            tempo.append((nr, (saetze[nr]['ende'] - saetze[nr]['start']) / max(1, buchst)))
        mitte = sorted(v for _, v in tempo)[len(tempo) // 2]
        for nr, v in tempo:
            if v > 1.6 * mitte or v < 0.62 * mitte:
                auff.append('Satz %d: %s gesprochen (%.0f ms je Buchstabe, üblich %.0f ms): „%s“' % (nr, 'auffallend langsam' if v > mitte else 'auffallend schnell', v * 1000, mitte * 1000, saetze[nr]['text']))
    z += ['', '## Auffälligkeiten', ''] + (['- ' + a for a in auff] if auff else ['- keine'])
    z += ['', '## Schätzung und echt', '',
          '| Teil | geschätzt | jetzt |', '|---|---|---|']
    for t in sorted(TEILE):
        von, bis = TEILE[t]
        a = g[bis]['ende'] - g[von]['start']
        b = saetze[bis]['ende'] - saetze[von]['start']
        z.append('| %d | %.1f s (%s) | %.1f s (%s)%s |' % (t, a, uhr(a), b, uhr(b), ' echt' if t in e['teil_info'] else ' geschätzt'))
    return '\n'.join(z) + '\n'


def haupt():
    try:
        e = baue()
    except Abbruch as f:
        print('ABBRUCH: %s' % f, file=sys.stderr)
        return 1
    for m in e['meldungen']:
        print(m)
    for t, i in sorted(e['teil_info'].items()):
        von, bis = TEILE[t]
        print('Teil %d echt: Saetze %d bis %d, letztes Wort endet bei %.3f s, stimme_teil%d.wav %.3f s' % (t, von, bis, e['saetze'][bis]['ende'], t, (i['bis_abtast'] - i['von_abtast']) / RATE))
    print('zeiten.json: Dauer %.3f s, echt bis Satz %d, geschaetzt %s, Spitze %.2f dBFS' % (e['dauer'], e['echt_bis'], len(e['echt']) != max(e['saetze']), e['spitze_db']))
    return 0


if __name__ == '__main__':
    sys.exit(haupt())
