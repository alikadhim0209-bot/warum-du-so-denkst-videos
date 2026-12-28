"""Replaces single shots inside a finished film, everything else stays (picture order, length, sound track).
 python3 spleissen.py <file name without .mp4> <new file name> s7 [s9 ..] [ruhe=1]
 story films: layers / inserts of these shots must be rendered (film.py actors, plates, inserts); fact films: cache/fakten/<slug>/<shot>/NNNN.png
 in-between pictures: shot["zwischen"] = [{"id": "s7a", "ab": 0, "bis": 1.8, ...fields that differ}] (seconds in the shot): `s7a` replaces only this part, the rest of the shot stays as it is in the finished film
 python3 spleissen.py bauen <slug> s7a [plates=0] [film.actors options]   renders plate and actors of such an in-between picture (cache/work/<slug>/s7a)
 also knows shortened films (<slug>-v2, timing in cache/work/<slug>_v2/timing.json). Frames of the shot are looked up at the picture change."""
import sys, os, re, json, subprocess, numpy as np, cv2
R = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [R, R+'/lib', R+'/fakten']
import edit
def dif(P, k): return np.abs(P[k]-P[k-1]).mean() if 0 < k < len(P) else 0
def grenze(P, k):
    """picture change next to the expected frame k"""
    if k <= 1: return 0
    if k >= len(P)-1: return len(P)
    b = max(range(max(1, k-3), min(len(P), k+4)), key=lambda q: dif(P, q)-.4*abs(q-k)); return b if dif(P, b) > max(4, 3*float(np.median([dif(P, q) for q in range(max(1, k-4), min(len(P), k+5))]))) else k      # a new caption is no picture change
def text(im, t, G, y0):
    for g in G:
        if g[0] <= t < g[1]:
            c = edit.cap_img(g[2], g[3]); k = min(1, .86+.14*(t-g[0])/.08) if t-g[0] < .08 and g[3] != 'fakt' else 1
            if g[3] == 'fakt': c = edit.cap_img(g[2], 'erzaehler')
            if k < 1: c = cv2.warpAffine(c, np.float32([[k, 0, 540*(1-k)], [0, k, 100*(1-k)]]), (1080, 200))
            a = c[..., 3:]/255; r = im[y0:y0+200].astype('f4'); im[y0:y0+200] = (r*(1-a)+c[..., 2::-1]*a).astype('u1'); break
    return im
def zwischen(e, sid):
    """-> (id of the shot, shot dict to render, first second, last second)"""
    for s in e['shots']:
        for z in s.get('zwischen', []):
            if z['id'] == sid: q = {**{k: v for k, v in s.items() if k != 'zwischen'}, **z}; e['T']['shots'][sid] = e['T']['shots'][s['id']]; return s['id'], q, z['ab'], z.get('bis', 1e9)
    return sid, next(q for q in e['shots'] if q['id'] == sid), 0, 1e9
def bauen(slug, sid, plates=1, frames=None, **k):
    import film; film.FORCE = False; e = film.load(slug); _, s, ab, bis = zwischen(e, sid); e['shots'] = [s]; a, b = film.frames(e, s); st = s.get('schritt', 2); fr = [int(x) for x in frames.split(',')] if frames else [f for f in range(0, b-a+st, st) if ab*24-st <= f <= bis*24+st]
    if int(plates): film.plates(e, [sid])
    film.actors(e, [sid], fr=fr, **{x: int(v) for x, v in k.items()})
def schilder(im, s, t, e):
    """shot["schilder"] = [{text, mitte: [x, y], line, word}]: small name tags in the picture (from the start or from this word on); t = second in the shot"""
    from PIL import Image, ImageDraw, ImageFont
    for q in s['schilder']:
        t0 = e['T']['lines'][q['line']]['words'][q['word']]['start']-e['T']['shots'][s['id']][0] if 'line' in q else -1; k = min(1, max(0, (t-t0)/.12))
        if not k: continue
        F = ImageFont.truetype(edit.F9, 54); w = int(F.getlength(q['text']))+56; b = Image.new('RGBA', (w*2, 192), (0, 0, 0, 0)); d = ImageDraw.Draw(b); F = ImageFont.truetype(edit.F9, 108); d.rounded_rectangle((4, 4, w*2-5, 187), 44, fill=(250, 248, 242, 255), outline=(28, 34, 46, 255), width=8); d.text((w, 94), q['text'], font=F, fill=(28, 34, 46, 255), anchor='mm')
        b = np.asarray(b.resize((w, 96), 3)).astype('f4'); x, y = int(q['mitte'][0]*1080-w/2), int(q['mitte'][1]*1920-48); a = b[..., 3:]/255*k; r = im[y:y+96, x:x+w]; r[:] = (r*(1-a)+b[..., 2::-1]*a).astype('u1')
    return im
def geschichte(stem, sid, fps):
    slug = re.sub(r'-v\d+$', '', stem); e = edit.load(slug); edit.OUT = fps; G = edit.captions(e); sid, s, ab, bis = zwischen(e, sid); f0, f1 = edit.frames(e, s); a = edit.onum(f0); B = []
    for i, im in enumerate(edit.shot_frames(e, s, True)): B.append(text(im.copy(), (a+i)/fps, G, s.get('text_y', 1290)) if ab <= i/fps < bis else None)
    tp = f'{R}/cache/work/{slug}_v2/timing.json'; t0 = f0/24; o = 0
    if '-v' in stem and os.path.exists(tp):
        T = json.load(open(tp)); l = next((q for q in s.get('lines', []) if q in T['lines']), None); o = T['lines'][l]['start']-e['T']['lines'][l]['start'] if l else T['shots'][sid][0]-t0; n0, n1 = T['shots'][sid]; return B, round((t0+o)*fps), round(n0*fps), round(n1*fps)
    return B, a, a, a+len(B)
def fakt(slug, sid, ruhe):
    import kern, ruhe as RU; slug = re.sub(r'-v\d+$', '', slug); e, T = kern.lade(slug); i = next(i for i, s in enumerate(T['shots']) if s['id'] == sid); N = kern.Zeit(T, i).N; a = sum(kern.Zeit(T, j).N for j in range(i)); P = [f'{kern.W}/{slug}/{sid}/{q:04d}.png' for q in range(1, N+1)]; G = [(g[0], g[1], g[2], 'fakt') for g in kern.gruppen(T)]; B = []
    for im in RU.reihe(P, 2, 1) if ruhe else map(cv2.imread, P):
        im = cv2.resize(im, (1080, 1920), interpolation=cv2.INTER_LANCZOS4).astype('f4'); im += (im-cv2.GaussianBlur(im, (0, 0), 1.5))*.45; B.append(text(np.clip(im, 0, 255).astype('u1'), (a+len(B))/24, G, 1345))
    return B, a, a, a+N
def main(stem, neu, ids, ruhe=1):
    f = next(p for p in (f'{R}/fertig/{stem}.mp4', f'{R}/fakten/fertig/{stem}.mp4') if os.path.exists(p)); fk = '/fakten/' in f; c = cv2.VideoCapture(f); fps = round(c.get(5)); P = []
    while True:
        ok, im = c.read()
        if not ok: break
        P.append(cv2.resize(im, (108, 192), interpolation=cv2.INTER_AREA).astype('f4'))
    c.release(); n = len(P); E = {}; os.makedirs(f'{R}/cache/spleiss', exist_ok=True)
    for sid in ids:
        if sid.endswith('+'):          # s13+ = the finished pictures stay, only the tags of shot["schilder"] are added (films with unchanged length)
            e = edit.load(re.sub(r'-v\d+$', '', stem)); s = next(q for q in e['shots'] if q['id'] == sid[:-1]); u, v = (grenze(P, round(q*fps)) for q in e['T']['shots'][s['id']]); print(sid, u, v); c = cv2.VideoCapture(f)
            for q in range(v):
                ok, im = c.read()
                if q >= u: E[q] = schilder(im, s, (q-u)/fps, e)
            c.release(); continue
        B, a, x, y = fakt(stem, sid, ruhe) if fk else geschichte(stem, sid, fps); u, v = (x, y) if fk else (grenze(P, x), grenze(P, y)); d = u-x if abs(u-x) <= 3 else 0; k0 = u-(a+d); print(f'{sid}: erwartet {x}-{y}, Bildwechsel {u}-{v}, neue Bilder {len(B)}, ab Bild {k0}', flush=True)
        for q in range(u, v):
            if B[(i := min(len(B)-1, max(0, k0+q-u)))] is not None: E[q] = B[i]
        u, v = min(q for q in E if u <= q < v), max(q for q in E if u <= q < v)+1; print('   ersetzt', u, v)
        z = [cv2.resize(E[q], (108, 192), interpolation=cv2.INTER_AREA).astype('f4') for q in (u, (u+v)//2, v-1)]; print('   Abstand alt/neu Anfang Mitte Ende:', [round(float(np.abs(z[i]-P[q]).mean()), 1) for i, q in enumerate((u, (u+v)//2, v-1))])
    br = max(4, round(os.path.getsize(f)*8/(n/fps)/1e6*1.25)); o = f'{os.path.dirname(f)}/{neu}.mp4'; K = sorted(E); w = 1080*1920*3//2; roh = f'{R}/cache/spleiss/{neu}.yuv'      # old frames stay in YUV: a detour over RGB makes the whole film 2 levels darker
    q = subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s 1080x1920 -r {fps} -i - -f rawvideo -pix_fmt yuv420p "{roh}"', shell=True, stdin=subprocess.PIPE); [q.stdin.write(E[k].tobytes()) for k in K]; q.stdin.close(); assert q.wait() == 0; Y = np.memmap(roh, 'u1', 'r').reshape(len(K), w); wo = {k: i for i, k in enumerate(K)}; E.clear()
    c = subprocess.Popen(f'ffmpeg -v error -i "{f}" -map 0:v -f rawvideo -pix_fmt yuv420p -', shell=True, stdout=subprocess.PIPE, bufsize=w*2); p = subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt yuv420p -s 1080x1920 -r {fps} -i - -i "{f}" -map 0:v -map 1:a -c:v libx264 -preset medium -crf 18 -maxrate {br}M -bufsize {2*br}M -pix_fmt yuv420p -c:a copy -movflags +faststart "{o}"', shell=True, stdin=subprocess.PIPE); i = 0
    while True:
        r = c.stdout.read(w)
        if len(r) < w: break
        p.stdin.write(Y[wo[i]].tobytes() if i in wo else r); i += 1
    p.stdin.close(); assert p.wait() == 0; c.wait(); del Y; os.remove(roh); print('->', o, i, 'Bilder', round(os.path.getsize(o)/1e6, 1), 'MB')
if __name__ == '__main__':
    if sys.argv[1] == 'bauen': bauen(sys.argv[2], sys.argv[3], **dict(a.split('=') for a in sys.argv[4:])); sys.exit()
    A = [a for a in sys.argv[1:] if '=' not in a]; main(A[0], A[1], A[2:], int(next((a[5:] for a in sys.argv if a.startswith('ruhe=')), 1)))
