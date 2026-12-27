"""Takes whole shots out of a finished film (dragging explanation, empty ending), without rendering again.
 python3 szenen_raus.py <file name without .mp4> <new file name> s4 s21 [+1]
 story films (fertig/) and fact films (fakten/fertig/); also films that were shortened before (timing in cache/work/<slug>_v2/timing.json).
 without any shot: only the sound is mixed again (old films had computed music, now only ElevenLabs), the picture is copied.
 +1: the last picture before the cut stays one frame longer (when the old subtitle still stands on the first frame after a cut), +2: two frames.
 Last shot taken out: the last 10 pictures that stay run at half speed (0.4 s more), so the last word can fade.
Picture: kept frames of the finished film. Sound: mixed again from the single tracks (voice, effects, room, ElevenLabs music), so the music never jumps."""
import sys, os, re, json, subprocess, copy, numpy as np, cv2
R = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [R, R+'/lib', R+'/fakten']
import edit
from spleissen import grenze
SR = edit.SR
def stimme(x, alt, neu, n):
    """alt / neu: [(start, end)] of the spoken pieces before and after; every piece takes half of the pause around it"""
    y = np.zeros(n, 'f4'); f = int(.006*SR); K = sorted(alt.values())
    for k, (a, b) in alt.items():
        if k not in neu: continue
        i = K.index((a, b)); lo = (K[i-1][1]+a)/2 if i else 0; hi = (b+K[i+1][0])/2 if i < len(K)-1 else len(x)/SR; lo = max(lo, a-.12); hi = min(max(hi, b), b+.35)
        s = x[int(lo*SR):int(hi*SR)].copy(); s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f); j = int((neu[k][0]-(a-lo))*SR); o = max(0, -j); s = s[o:]; j = max(0, j); s = s[:max(0, n-j)]; y[j:j+len(s)] += s
    return y
def main(stem, neu, raus, mehr=0):
    slug = re.sub(r'-v\d+$', '', stem); fakt = os.path.exists(f'{R}/fakten/{slug}/skript.json'); F = f'{R}/fakten/fertig' if fakt else f'{R}/fertig'; src = f'{F}/{stem}.mp4'
    cap = cv2.VideoCapture(src); fps = cap.get(5); P = []
    while True:
        ok, im = cap.read()
        if not ok: break
        P.append(cv2.resize(im, (108, 192), interpolation=cv2.INTER_AREA).astype('f4'))
    nf = len(P)
    if fakt:
        import kern; e, T0 = kern.lade(slug); sh = [(s['id'], s['start'], s['end']) for s in T0['shots']]; voice = f'{R}/fakten/{slug}/voice.wav'; L0 = {s['id']: (s['words'][0]['start'], s['words'][-1]['end']) for s in T0['shots']}; L1 = dict(L0); zu = {s: [s] for s, _, _ in sh}
    else:
        e = edit.load(slug); T0 = e['T']; tp = f'{R}/cache/work/{slug}_v2/timing.json'; T1 = json.load(open(tp)) if '-v' in stem and os.path.exists(tp) else T0; sh = [(s['id'], *T1['shots'][s['id']]) for s in e['shots'] if s['id'] in T1['shots']]; voice = f'{R}/audio/{slug}/voice.wav'
        L0 = {k: (v['start'], v['end']) for k, v in T0['lines'].items()}; L1 = {k: (v['start'], v['end']) for k, v in T1['lines'].items()}; zu = {s['id']: s.get('lines', []) for s in e['shots']}
    G = [grenze(P, round(a*fps)) for _, a, _ in sh]+[nf]; weg = np.zeros(nf, bool); halt = set(); ids = [s[0] for s in sh]; assert all(r in ids for r in raus), ids
    for i, s in enumerate(ids):
        if s in raus: weg[G[i]:G[i+1]] = True
    for i, s in enumerate(ids[1:], 1):
        if s not in raus and ids[i-1] in raus: halt.update(range(G[i], G[i]+mehr))
    c = np.concatenate([[0], np.cumsum(~weg)]); m = lambda t: c[min(nf, max(0, int(round(t*fps))))]/fps+(t-round(t*fps)/fps); aus = 10 if weg[-1] else 0; D = ((~weg).sum()+aus)/fps; tot = {l for r in raus for l in zu[r]}; print(stem, '->', neu, f'{nf/fps:.2f} s -> {D:.2f} s; raus:', [(r, G[ids.index(r)], G[ids.index(r)+1]) for r in raus], 'Zeilen', sorted(tot))
    # frames right after a cut belong to the next shot, its first word starts just behind: lines are moved by the frames taken out before them
    v = lambda a: weg[:min(nf, int(a*fps)+1)].sum()/fps
    neuL = {k: (a-v(a), b-v(a)) for k, (a, b) in L1.items() if k not in tot}; x = edit.rd(voice); y = stimme(x, L0, neuL, int(D*SR)+SR) if raus or stem != slug and L0 != L1 else np.pad(x, (0, SR))
    w = f'{R}/cache/work/{neu}'; os.makedirs(w, exist_ok=True); pic = w+'/pic.mp4'
    if not raus: subprocess.check_call(f'ffmpeg -v error -y -i "{src}" -an -c copy "{pic}"', shell=True)
    else:
        q = subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s 1080x1920 -r {fps:g} -i - -c:v libx264 -preset slow -crf 17 -maxrate 9M -bufsize 18M -pix_fmt yuv420p "{pic}"', shell=True, stdin=subprocess.PIPE); cap = cv2.VideoCapture(src); letzt = None; langsam = np.where(~weg)[0][-aus-1:-1] if aus else []; vor_ = None
        for i in range(nf):
            ok, im = cap.read()
            if weg[i]: continue
            if i not in halt: letzt = im
            if vor_ is not None: q.stdin.write(mitte(vor_, letzt).tobytes())
            vor_ = letzt if i in langsam else None; q.stdin.write(letzt.tobytes())
        q.stdin.close(); assert q.wait() == 0
    call = subprocess.check_call; edit.subprocess.check_call = lambda c, **k: call(re.sub(r'-c:v libx264 .*? -pix_fmt yuv420p', '-c:v copy', c) if 'mix.wav' in c else c, **k)
    if fakt: fakt_ton(kern, e, T0, raus, y, v, neuL, D, neu, w, pic, F)
    else:
        os.makedirs(f'{R}/audio/{neu}', exist_ok=True); vw = f'{R}/audio/{neu}/voice.wav'; edit.wr(vw, y); T2 = dict(lines={}, shots={}, dur=round(D, 3)); e2 = copy.deepcopy({k: q for k, q in e.items() if k not in ('T', 'L', 'S')}); e2['shots'] = []
        for k, q in T1['lines'].items():
            if k in tot: continue
            o = neuL[k][0]-q['start']; T2['lines'][k] = dict(q, start=q['start']+o, end=q['end']+o, words=[dict(z, start=z['start']+o, end=z['end']+o) for z in q['words']])
        mj = json.load(open(f'{R}/audio/sfx/map.json')) if os.path.exists(f'{R}/audio/sfx/map.json') else {}
        for i, s in enumerate(e['shots']):
            if s['id'] not in ids or s['id'] in raus: continue
            s = copy.deepcopy(s); j = ids.index(s['id']); T2['shots'][s['id']] = [c[G[j]]/fps, c[G[j+1]]/fps]; s['lines'] = [l for l in s.get('lines', []) if l in T2['lines']]; s['sfx'] = [z for z in s.get('sfx', []) if not z.get('line') or z['line'] in T2['lines']]
            for z in s['sfx']: z['name'] = mj.get(f"{slug}/{z['name']}", mj.get(z['name'], z['name'])) or z['name']
            e2['shots'].append(s)
        if aus: T2['shots'][e2['shots'][-1]['id']][1] = D
        e2['T'] = T2; e2['L'] = {k: q for k, q in e['L'].items() if k in T2['lines']}; os.makedirs(f'{edit.W}/{neu}', exist_ok=True)
        if f'{edit.W}/{neu}/pic.mp4' != pic: os.replace(pic, f'{edit.W}/{neu}/pic.mp4')
        edit.load = lambda _: e2; edit.final(neu); os.replace(f'{R}/out/{neu}/{neu}.mp4', f'{F}/{neu}.mp4'); os.remove(vw); os.rmdir(f'{R}/audio/{neu}'); json.dump(T2, open(w+'/timing.json', 'w'))
    json.dump(dict(cuts=[int(c[a]) for a, b in _laeufe(weg)], fps=fps, worte=None), open(w+'/schnitte.json', 'w'))
def mitte(a, b):
    """picture halfway between two frames, along the motion"""
    ga, gb = (cv2.cvtColor(z, cv2.COLOR_BGR2GRAY) for z in (a, b)); fl = cv2.DISOpticalFlow_create(2).calc(ga, gb, None); h, w = ga.shape; X, Y = np.meshgrid(np.arange(w, dtype='f4'), np.arange(h, dtype='f4')); k = fl*.5
    return cv2.addWeighted(cv2.remap(a, X-k[..., 0], Y-k[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE), .5, cv2.remap(b, X+k[..., 0], Y+k[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE), .5, 0)
def _laeufe(q):
    d = np.diff(np.concatenate([[0], q.astype(int), [0]])); return list(zip(np.where(d == 1)[0].tolist(), np.where(d == -1)[0].tolist()))
def fakt_ton(kern, e, T, raus, v, vor, neuL, D, neu, w, pic, F):
    """same mix as kern.schnitt_film"""
    import music; from scipy.signal import butter, sosfilt, sosfiltfilt; k = int(D*SR); v = v[:k]; v = sosfilt(butter(2, 85, 'hp', fs=SR, output='sos'), v); v = np.tanh(v*1.7)/1.7*1.25; env = np.sqrt(sosfiltfilt(butter(1, 3, fs=SR, output='sos'), v**2).clip(0)); duck = 1-.45*np.clip(env/.06, 0, 1); m = music.bed(e.get('musik', 'verspielt'), D, SR, seed=len(e['slug'])); m *= .044*duck[:, None]/.13; X = np.stack([v, v], 1)+m
    for i, s in enumerate(e['shots']):
        if s['id'] in raus: continue
        o = neuL[s['id']][0]-T['shots'][i]['words'][0]['start']
        for q in s.get('sfx') or []:
            fp = next((z for z in (f"{R}/fakten/sfx/{q['name']}.mp3", f"{R}/audio/sfx/{q['name']}.mp3") if os.path.exists(z)), None)
            if not fp: print('Geräusch fehlt:', q['name']); continue
            W = T['shots'][i]['words']; t = o+W[min(int(q.get('wort') or 0), len(W)-1)]['start']+float(q.get('versatz') or 0); y = edit.rd(fp); y = y/(np.abs(y).max()+1e-6)*.30; y = y*(min(1., .035/(float(np.sqrt((y**2).mean()))+1e-6)) if len(y) > 1.4*SR else 1.)*q.get('gain', 1.); y = y[:int(max(q.get('sekunden') or 2, .3)*SR*1.25)].copy(); f = min(len(y)//3, int(.12*SR)); y[-f:] *= np.linspace(1, 0, f); j = max(0, int(t*SR)); y = y[:max(0, k-j)]; X[j:j+len(y)] += y[:, None]
    f = int(.12*SR); X[-f:] *= np.linspace(1, 0, f)[:, None]; edit.wr(w+'/mix.wav', X/max(1, np.abs(X).max()*1.02)); mp = f'{F}/{neu}.mp4'
    subprocess.check_call(f'ffmpeg -v error -y -i "{pic}" -i "{w}/mix.wav" -af "loudnorm=I=-14:TP=-3:LRA=9,aresample={SR}" -c:v copy -c:a aac -b:a 256k -movflags +faststart -shortest "{mp}"', shell=True); print('->', mp)
if __name__ == '__main__': A = sys.argv[1:]; main(A[0], A[1], [a for a in A[2:] if a[0] == 's'], sum(int(a) for a in A[2:] if a[0] == '+'))
