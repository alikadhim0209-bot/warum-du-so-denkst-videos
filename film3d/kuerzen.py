"""Shorter ending for a finished film, without rendering again.
 python3 kuerzen.py <slug> l18 l19       takes these spoken lines (one block) and their picture out of fertig/<slug>.mp4
 python3 kuerzen.py <slug> +1 l18 l19    same, picture goes on one frame later (when the old subtitle still stands on the first frame after the cut)
Picture: cut out of the finished film, at the picture change next to the block. Sound: mixed again from the single tracks
(voice, effects, room, ElevenLabs music), so nothing jumps. Result: fertig/<slug>-v2.mp4, the old file stays."""
import sys, os, re, json, subprocess, copy, numpy as np, cv2
import edit, film
SR = edit.SR; ROOT = edit.ROOT
def main(slug, raus):
    mehr = sum(int(x) for x in raus if x[0] == '+'); raus = [x for x in raus if x[0] != '+']; src = f'{ROOT}/fertig/{slug}.mp4'; cap = cv2.VideoCapture(src); fps = cap.get(5); nf = int(cap.get(7)); e = edit.load(slug); T = e['T']; L = T['lines']
    a, b = L[raus[0]]['start'], L[raus[-1]]['end']; prv = max(v['end'] for v in L.values() if v['end'] <= a+.02); nxt = min(v['start'] for v in L.values() if v['start'] >= b-.02)
    S = T['shots']; ends = [v[1] for v in S.values() if prv-.02 <= v[1] <= a+.02]; starts = [v[0] for v in S.values() if b-.02 <= v[0] <= nxt+.02]
    A = ends[0] if ends else min(a-.02, prv+.08); B = starts[0] if starts else nxt-.04
    fr = {}; want = range(int(A*fps)-6, int(B*fps)+8); cap.set(1, max(0, want[0])); i = int(cap.get(1))
    while i <= want[-1]:
        ok, im = cap.read()
        if not ok: break
        fr[i] = cv2.resize(im, (108, 192)).astype(float); i += 1
    dif = lambda k: np.abs(fr[k]-fr[k-1]).mean()
    def schnitt(t, hart):
        k0 = int(np.ceil(t*fps-1e-3))
        if not hart: return k0
        k = max(range(k0-3, k0+4), key=dif); print(f'  Bildwechsel erwartet {k0}, gefunden {k}, Stärke {dif(k):.1f}'); return k if dif(k) > 6 else k0
    fa, fb = schnitt(A, bool(ends)), schnitt(B, bool(starts))+mehr; d = (fb-fa)/fps; ta = fa/fps; tb = fb/fps
    v = min(0, nxt-.02-tb); v = max(v, prv-ta) if ta > prv else v; ta += v; tb += v        # sound: same length, both cuts inside the pauses
    print(f'{slug}: raus Bild {fa} bis {fb}, {d:.2f} s; Stimme Pause vorher {ta-prv:.2f}, nachher {nxt-tb:.2f}')
    assert prv-.03 <= ta <= a+.03 and b-.03 <= tb <= nxt, 'Schnitt läge in einem Wort'
    # picture
    w = f'{ROOT}/cache/work/{slug}_v2'; os.makedirs(w, exist_ok=True); pic = w+'/pic.mp4'
    subprocess.check_call(f'''ffmpeg -v error -y -i "{src}" -an -vf "select='not(between(n,{fa},{fb-1}))',setpts=N/({fps:.6f}*TB)" -r {fps:g} -c:v libx264 -preset slow -crf 18 -maxrate 8M -bufsize 16M -pix_fmt yuv420p "{pic}"''', shell=True)
    # sound tracks with the same cut
    slug2 = slug+'-v2'; m = lambda t: t if t <= ta+.03 else t-d; T2 = dict(lines={}, shots={}, dur=round((nf-(fb-fa))/fps, 3))
    for k, v in L.items():
        if k not in raus: T2['lines'][k] = dict(v, start=m(v['start']), end=m(v['end']), words=[dict(q, start=m(q['start']), end=m(q['end'])) for q in v['words']])
    x = edit.rd(f'{ROOT}/audio/{slug}/voice.wav'); i, j = int(ta*SR), int(tb*SR); f = int(.006*SR); p, q = x[:i].copy(), x[j:].copy(); print(f'  Pegel an der Naht {np.abs(p[-f:]).max():.4f} / {np.abs(q[:f]).max():.4f}'); p[-f:] *= np.linspace(1, 0, f); q[:f] *= np.linspace(0, 1, f)
    e2 = {k: v for k, v in e.items() if k not in ('T', 'L', 'S')}; e2 = copy.deepcopy(e2); e2['shots'] = []
    for s in e['shots']:
        s = copy.deepcopy({k: v for k, v in s.items()}); t0, t1 = S[s['id']]; t0, t1 = min(t0, ta) if t0 < fb/fps-.05 else t0, t1
        if t0 >= ta-.05 and t1 <= fb/fps+.05: continue
        n0 = m(max(t0, fb/fps)) if t0 >= ta-.05 else t0; n1 = m(t1) if t1 > fb/fps else min(t1, ta); T2['shots'][s['id']] = [n0, n1]
        s['lines'] = [l for l in s.get('lines', []) if l not in raus]; s['sfx'] = [z for z in s.get('sfx', []) if z.get('line') not in raus]; e2['shots'].append(s)
    e2['T'] = T2; e2['L'] = {k: v for k, v in e['L'].items() if k not in raus}
    os.makedirs(f'{ROOT}/audio/{slug2}', exist_ok=True); vw = f'{ROOT}/audio/{slug2}/voice.wav'; edit.wr(vw, np.concatenate([p, q])); os.makedirs(f'{edit.W}/{slug2}', exist_ok=True); os.replace(pic, f'{edit.W}/{slug2}/pic.mp4')
    M = f'{ROOT}/audio/sfx/map.json'; mj = json.load(open(M)) if os.path.exists(M) else {}
    for s in e2['shots']:
        for z in s['sfx']: z['name'] = mj.get(f"{slug}/{z['name']}", mj.get(z['name'], z['name'])) or z['name']
    # picture is encoded once only: final() copies it
    call = subprocess.check_call; edit.subprocess.check_call = lambda c, **k: call(re.sub(r'-c:v libx264 .*? -pix_fmt yuv420p', '-c:v copy', c) if 'mix.wav' in c else c, **k)
    edit.load = lambda _: e2; edit.final(slug2); os.replace(f'{ROOT}/out/{slug2}/{slug2}.mp4', f'{ROOT}/fertig/{slug2}.mp4'); os.remove(vw); os.rmdir(f'{ROOT}/audio/{slug2}'); json.dump(T2, open(w+'/timing.json', 'w'))
if __name__ == '__main__': main(sys.argv[1], sys.argv[2:])
