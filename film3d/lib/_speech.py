"""German text with word timings -> mouth channels.  phonemes(word) is a rule-based G2P (good enough for lip shapes), track(words, frames, fps) samples coarticulated curves."""
import re, math
import numpy as np

# ---------------------------------------------------------------- visemes (weights of face channels, relative to a relaxed closed mouth)
_S = dict(op='mouth-open', cp='mouth-compression', el='mouth-elevation', dr='mouth-depression-retraction', rt='mouth-retraction', ur='mouth-upward-retraction', pr='mouth-protusion', pu='mouth-pursing', ev='mouth-eversion', pa='mouth-parling', tip='tongue-tip', back='tongue-back', out='tongue-out')
def _v(**k): return {_S[a]: b for a, b in k.items()}
VIS = {
 'rest': _v(), 'pause': _v(pa=.25, op=.02),
 'MBP': _v(cp=.15, pu=.15, ev=-.30, op=-.01),
 'FV': _v(el=.54, cp=.06, dr=-.12, op=.02),
 'A': _v(op=.34, dr=.10, el=.24), 'AE': _v(op=.24, rt=.22, dr=.12, el=.25), 'E': _v(op=.15, rt=.35, dr=.10, el=.25), 'I': _v(op=.055, rt=.45, ur=.18, dr=.13),
 'O': _v(pr=.40, op=.15, pu=.35), 'OFF': _v(pr=.36, op=.21, pu=.20), 'U': _v(pu=.70, pr=.22, op=.02), 'OE': _v(pr=.34, pu=.45, op=.12), 'UE': _v(pu=.75, pr=.18, op=.02, dr=.05),
 'S': _v(rt=.22, dr=.24, el=.24, op=.0), 'SCH': _v(pu=.45, pr=.32, ev=.40, dr=.10, op=.02),
 'L': _v(op=.14, pa=.30, el=.18, dr=.06, tip=1.), 'K': _v(op=.12, pa=.35, el=.16, dr=.08, back=1.), 'CH': _v(op=.05, rt=.30, dr=.18, el=.18, back=.5),
 '@': _v(op=.12, pa=.35, el=.18, dr=.06), 'R6': _v(op=.17, pa=.30, el=.15, dr=.08),
}
CH = sorted({c for v in VIS.values() for c in v}); JAW = 'mouth-open'
# phoneme: viseme, jaw / lip / tongue dominance, duration weight
_P = lambda v, j, l, t, d: (v, j, l, t, d)
PH = {'a:': _P('A', 1., .8, .5, 1.8), 'a': _P('A', .85, .7, .5, 1.15), 'E': _P('AE', .8, .75, .4, 1.1), 'e:': _P('E', .8, .9, .4, 1.7), 'i:': _P('I', .8, 1., .4, 1.6), 'I': _P('I', .7, .7, .4, 1.),
 'o:': _P('O', .9, 1.4, .4, 1.8), 'O': _P('OFF', .85, 1.1, .4, 1.1), 'u:': _P('U', .9, 1.6, .4, 1.7), 'U': _P('U', .7, 1.1, .4, 1.), '9': _P('OE', .8, 1.2, .4, 1.1), '2:': _P('OE', .85, 1.4, .4, 1.7), 'y:': _P('UE', .9, 1.5, .4, 1.6), 'Y': _P('UE', .7, 1.1, .4, 1.),
 '@': _P('@', .45, .4, .2, .6), '6': _P('R6', .5, .45, .2, .7), 'm': _P('MBP', .35, 3., .1, .85), 'b': _P('MBP', .35, 3., .1, .7), 'p': _P('MBP', .35, 3., .1, .8), 'f': _P('FV', .8, 2.2, .1, 1.), 'v': _P('FV', .7, 2., .1, .75),
 's': _P('S', 1.5, .65, .6, 1.), 'z': _P('S', 1.3, .6, .6, .8), 'S': _P('SCH', 1.3, 1.7, .6, 1.05), 't': _P('L', .7, .25, 1.5, .65), 'd': _P('L', .6, .25, 1.4, .6), 'n': _P('L', .6, .25, 1.5, .75), 'l': _P('L', .5, .25, 1.6, .75),
 'k': _P('K', .45, .2, 1.3, .7), 'g': _P('K', .4, .2, 1.2, .65), 'N': _P('K', .4, .2, 1.3, .8), 'x': _P('K', .5, .2, 1., .9), 'r': _P('K', .4, .2, .9, .55), 'C': _P('CH', .8, .45, .9, .85), 'j': _P('CH', .8, .5, .8, .6), 'h': _P('@', .15, .1, .1, .4)}
VOW = {'a:', 'a', 'E', 'e:', 'i:', 'I', 'o:', 'O', 'u:', 'U', '9', '2:', 'y:', 'Y', '@', '6'}

# ---------------------------------------------------------------- numbers
_E = 'null ein zwei drei vier fünf sechs sieben acht neun zehn elf zwölf dreizehn vierzehn fünfzehn sechzehn siebzehn achtzehn neunzehn'.split(); _Z = '  zwanzig dreißig vierzig fünfzig sechzig siebzig achtzig neunzig'.split(' ')
def number(n):
    if n < 20: return 'eins' if n == 1 else _E[n]
    if n < 100: return (_E[n % 10]+'und' if n % 10 else '')+_Z[n//10]
    if n < 1000: return _E[n//100]+'hundert'+(number(n % 100) if n % 100 else '')
    if n < 10**6: q = number(n//1000); return ('ein' if q == 'eins' else q)+'tausend'+(number(n % 1000) if n % 1000 else '')
    return ' '.join(_E[int(c)] for c in str(n))
def _spell(w):
    w = re.sub(r'(?<=\d)\.(?=\d{3})', '', w); w = re.sub(r'(\d+),(\d+)', lambda m: number(int(m[1]))+' komma '+' '.join(_E[int(c)] for c in m[2]), w); w = re.sub(r'\d+', lambda m: number(int(m[0])), w)
    return w.replace('€', ' euro').replace('%', ' prozent').replace('&', ' und ').replace('+', ' plus ')

# ---------------------------------------------------------------- G2P
_LONGV = dict(a='a:', e='e:', i='i:', o='o:', u='u:', ä='E', ö='2:', ü='y:', y='y:'); _SHORT = dict(a='a', e='E', i='I', o='O', u='U', ä='E', ö='9', ü='Y', y='Y'); _V = 'aeiouäöüy'
_FUNC = {'der': ['d', 'e:', '6'], 'die': ['d', 'i:'], 'das': ['d', 'a', 's'], 'und': ['U', 'n', 't'], 'ich': ['I', 'C'], 'es': ['E', 's'], 'ist': ['I', 's', 't'], 'mit': ['m', 'I', 't'], 'an': ['a', 'n'], 'in': ['I', 'n'], 'im': ['I', 'm'], 'am': ['a', 'm'], 'um': ['U', 'm'], 'bis': ['b', 'I', 's'], 'hat': ['h', 'a', 't'], 'was': ['v', 'a', 's'],
 'man': ['m', 'a', 'n'], 'von': ['f', 'O', 'n'], 'vom': ['f', 'O', 'm'], 'ab': ['a', 'p'], 'weg': ['v', 'E', 'k'], 'des': ['d', 'E', 's'], 'er': ['e:', '6'], 'wer': ['v', 'e:', '6'], 'mehr': ['m', 'e:', '6'], 'sehr': ['z', 'e:', '6'], 'her': ['h', 'e:', '6'], 'chef': ['S', 'E', 'f'], 'okay': ['o:', 'k', 'e:', 'I'], 'handy': ['h', 'E', 'n', 'd', 'I'], 'euro': ['O', 'Y', 'r', 'o:']}
def _one(w):
    if w in _FUNC: return list(_FUNC[w])
    out = []; i = 0; n = len(w); at = lambda k: w[k] if 0 <= k < n else ''; starts = {0}
    for p in ('ge', 'ver', 'ent', 'an', 'auf', 'aus', 'ab', 'vor', 'be', 'zu', 'ein', 'er'):
        if w.startswith(p) and w[len(p):len(p)+2] in ('st', 'sp') and n > len(p)+4 and w[len(p)+2] in _V+'r': starts.add(len(p))
    while i < n:
        r = w[i:]; c = w[i]; prev = at(i-1)
        def eat(k, *ph): out.extend(ph); return i+k
        if r.startswith('tsch'): i = eat(4, 't', 'S'); continue
        if r.startswith('sch'): i = eat(3, 'S'); continue
        if r.startswith('chs') and i+3 < n+0 and at(i+3) not in ('t',): i = eat(3, 'k', 's'); continue
        if r.startswith('ch'): i = eat(2, 'x' if prev in 'aou' and prev and w[max(0, i-2):i] not in ('eu', 'äu') else 'C'); continue
        if r.startswith('ck'): i = eat(2, 'k'); continue
        if r.startswith('qu'): i = eat(2, 'k', 'v'); continue
        if r.startswith('ph'): i = eat(2, 'f'); continue
        if r.startswith('th') or r.startswith('dt') or r.startswith('tt'): i = eat(2, 't'); continue
        if r.startswith('tz'): i = eat(2, 't', 's'); continue
        if r[:2] in ('st', 'sp') and i in starts: i = eat(1, 'S'); continue
        if r.startswith('ng') and at(i+2) not in 'aouäöü' or r == 'ng': i = eat(2, 'N'); continue
        if r.startswith('nk'): i = eat(1, 'N'); continue
        if r[:2] in ('ei', 'ai', 'ey', 'ay'): i = eat(2, 'a', 'I'); continue
        if r[:2] in ('eu', 'äu'): i = eat(2, 'O', 'Y'); continue
        if r.startswith('au'): i = eat(2, 'a', 'U'); continue
        if r.startswith('ieh'): i = eat(3, 'i:'); continue
        if r.startswith('ie'): i = eat(2, 'i:'); continue
        if c in _V:
            if at(i+1) == c: i = eat(2, _LONGV[c]); continue
            if at(i+1) == 'h' and at(i+2) != '' and at(i+2) not in 'e' or r[1:] == 'h': i = eat(2, _LONGV[c]); continue
            has = any(x in VOW for x in out)
            if c == 'e' and has:
                if r == 'er' or (r.startswith('er') and at(i+2) and at(i+2) not in _V): i = eat(2, '6'); continue
                if r in ('en', 'em'):                                        # swallowed schwa: haben -> ha:bm
                    i = eat(2, 'm' if out and out[-1] in ('b', 'p', 'm') or r == 'em' else 'n'); continue
                if r == 'el': i = eat(2, 'l'); continue
                if len(r) == 1 or r in ('es', 'et', 'est', 'end', 'ens', 'ern', 'eln') or (len(r) > 1 and r[1] not in _V and at(i+2) in _V and at(i+2) and at(i+1) != 'h' and len(r) <= 3): i = eat(1, '@'); continue
            if c == 'e' and i == 1 and w[0] in 'gb' and n > 4 and at(2) not in _V and w[2:4] not in ('ss', 'll', 'tt', 'rn', 'ld', 'rg', 'st', 'nn'): i = eat(1, '@'); continue
            k = i+1
            while k < n and w[k] not in _V: k += 1
            cons = w[i+1:k]; cons = cons.replace('sch', 'S').replace('ch', 'C').replace('ß', 'L')
            long_ = len(cons) == 0 or (len(cons) == 1 and (k < n or cons in 'LbdgrC' and cons != 'C')) or cons[:1] == 'L' or (len(cons) == 2 and k < n and cons[1] in 'rl' and cons[0] in 'bdgpkt')
            i = eat(1, (_LONGV if long_ else _SHORT)[c]); continue
        if c == 'r':
            if prev and prev in _V and (i == n-1 or at(i+1) not in _V) and prev != 'e' or prev == 'e' and i == n-1: i = eat(1, '6'); continue
            i = eat(2 if at(i+1) == 'r' else 1, 'r'); continue
        if c == 'h': i = eat(1, *(['h'] if i == 0 or at(i+1) in _V and prev not in _V else [])); continue
        if c == 's': i = eat(2 if at(i+1) == 's' else 1, 'z' if at(i+1) in _V and at(i+1) and (i == 0 or prev in _V+'nlr') else 's'); continue
        if c == 'z': i = eat(2 if at(i+1) == 'z' else 1, 't', 's'); continue
        if c == 'x': i = eat(1, 'k', 's'); continue
        if c == 'c': i = eat(1, 'k'); continue
        if c == 'v': i = eat(1, 'f' if i == 0 or n > 3 and w.startswith(('ver', 'vor')) else 'v'); continue
        m = {'b': 'p' if i == n-1 else 'b', 'd': 't' if i == n-1 else 'd', 'g': 'k' if i == n-1 else 'g', 'ß': 's', 'w': 'v', 'j': 'j', 'f': 'f', 'k': 'k', 'l': 'l', 'm': 'm', 'n': 'n', 'p': 'p', 't': 't'}.get(c)
        i = eat(2 if m and at(i+1) == c else 1, *([m] if m else []))
    if w.endswith('ig') and len(out) > 2 and out[-1] == 'k': out[-1] = 'C'
    return out
def phonemes(word):
    out = []
    for w in re.findall(r'[a-zäöüß]+', _spell(word.lower()).replace('é', 'e')): out += _one(w)
    return out or ['@']

# ---------------------------------------------------------------- timing + coarticulation
_PRE = ('ge', 'be', 'ver', 'er', 'ent', 'zer', 'emp'); _WEAK = set('der die das den dem des ein eine einen einem einer und oder ich du er sie es wir ihr mir mich dir dich sich ihn ihm ist sind war hat habe haben zu in im an am auf mit von vom für so da dass wie als aber ja doch mal nur noch auch um bei bin bist hier kann'.split())
def segments(words):
    """[(phoneme, t0, t1, stressed)] and per word info [(t_stress, strength, last_in_sentence, question)]"""
    seg = []; info = []
    for wi, q in enumerate(words):
        w, a, b = str(q['word']), float(q['start']), float(q['end']); b = max(b, a+.05); ph = phonemes(w); raw = re.sub(r'\W', '', w.lower())
        d = np.array([PH[p][4] for p in ph]); V = [i for i, p in enumerate(ph) if p in VOW and p not in ('@', '6')]; st = V[0] if V else 0
        if len(V) > 1 and raw.startswith(_PRE) and not raw.startswith(('gestern', 'geben', 'berg', 'ernst', 'erst')): st = V[1] if ph[V[0]] in ('@', 'E', 'e:') else V[0]
        d[st] *= 1.2; d[-1] *= 1.12; T = a+np.concatenate([[0], np.cumsum(d)/d.sum()])*(b-a)
        for i, p in enumerate(ph): seg.append((p, T[i], T[i+1], i == st))
        nxt = float(words[wi+1]['start']) if wi+1 < len(words) else b+9; end = bool(re.search(r'[.!?…:]\W*$', w)) or nxt-b > .4
        s = (.25 if raw in _WEAK else .55+.05*min(len(raw), 9))+(.25 if '!' in w else 0)+(.15 if w[:1].isupper() and raw not in _WEAK and wi else 0); info.append(((T[st]+T[st+1])/2, min(s, 1.25), end, '?' in w, b))
    return seg, info

def track(words, frames, fps=24., loud=1.):
    """-> dict(ch={channel: values}, act=0..1 speaking, close=0..1 lips forced shut, info=[...]).  Mouth runs about 35 ms ahead of the sound, as in real speech."""
    fr = np.asarray(frames, 'f8'); t = fr/fps+.035; n = len(t); seg, info = segments(words); lead = 0.
    num = {c: np.zeros(n) for c in CH}; den = {c: np.full(n, 1e-9) for c in CH}; close = np.zeros(n); fclose = np.zeros(n)
    S = [(p, a, b, s) for p, a, b, s in seg]; gaps = []; prev = None
    for p, a, b, s in S:
        if prev is None: gaps.append((a-.60, a-.05, 'rest' if a > .4 else 'rest'))
        elif a-prev > .10: gaps.append((prev+.03, a-.03, 'rest' if a-prev > .5 else 'pause'))
        prev = b
    gaps.append((prev+.03, prev+.9, 'rest'))
    items = [(PH[p][0], PH[p][1:4], a, b, p, s) for p, a, b, s in S]+[(v, (.9, .9, .9), a, b, None, False) for a, b, v in gaps]
    for v, (j, l, g), a, b, p, s in items:
        c, w = (a+b)/2, (b-a)/2; T = VIS[v]; amp = loud*(1.12 if s else .94) if p in VOW else 1.
        for ch in CH:
            dom = j if ch == JAW else g if ch.startswith('tongue') else l
            sg0 = .55*w+(.032 if ch == JAW else .040 if not ch.startswith('tongue') else .022)      # anticipation is wider than carry-over for the lips
            x = t-c; sg = np.where(x < 0, sg0*(1.15 if not ch.startswith('tongue') else 1.), sg0); q = np.maximum(np.abs(x)-.35*w, 0)/sg; D = dom*np.exp(-q*q)
            num[ch] += D*T.get(ch, 0)*(amp if ch == JAW else 1.); den[ch] += D
        if p in ('m', 'b', 'p', 'f', 'v'):                                                              # closure must be visible on at least one rendered frame (rendered on twos)
            h = max(w*.45, .72/fps); r = 1.25/fps; e = np.clip(1-(np.abs(t-c)-h)/r, 0, 1); e = e*e*(3-2*e); tgt = close if p in 'mbp' else fclose; np.maximum(tgt, e, out=tgt)
    t0, t1 = seg[0][1], seg[-1][2]; act = np.zeros(n)
    for a, b in _phrases(seg): act = np.maximum(act, _ss((t-(a-.22))/.18)*(1-_ss((t-(b+.05))/.30)))
    out = {}
    fclose = fclose*(1-close)
    for c in CH:
        v = num[c]/(den[c]+.04); rnd = .65 if c in ('mouth-pursing', 'mouth-retraction') else 0.       # neighbouring vowels keep part of their rounding / spreading while the lips are shut
        v = v*(1-close*(1-rnd))+VIS['MBP'].get(c, 0)*close; v = v*(1-.85*fclose*(1-rnd))+VIS['FV'].get(c, 0)*.85*fclose
        if c == JAW: v = np.clip(v, -.02, .44)
        out[c] = v*act
    return dict(ch=out, act=act, close=close*act, info=info, t0=t0, t1=t1)
def _ss(x): x = np.clip(x, 0, 1); return x*x*(3-2*x)
def _phrases(seg):
    R = [[seg[0][1], seg[0][2]]]
    for _, a, b, _ in seg[1:]:
        if a-R[-1][1] > .45: R.append([a, b])
        else: R[-1][1] = b
    return R
if __name__ == '__main__':
    import sys
    for w in (sys.argv[1:] or 'Ich habe Ihnen gestern fünfzig Euro gegeben, wissen Sie das nicht mehr? Schmunzeln Stühle Entschuldigung Verstehen Überweisung 1.250 möchte sprechen früher wahrscheinlich Apfel Quatsch Mutter'.split()): print(w, ' '.join(phonemes(w)))
