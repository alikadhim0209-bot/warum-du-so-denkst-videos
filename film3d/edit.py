"""Sound, subtitles, compositing, export.
 python3 edit.py timing <slug>     audio/<slug>/voices.json + mp3 -> episodes/<slug>.timing.json + voice.wav
 python3 edit.py comp   <slug>     layers -> cache/work/<slug>/pic.mp4      (missing layers: grey card with a warning, or use strict=1)
 python3 edit.py final  <slug>     sound mix + picture -> out/<slug>/<slug>.mp4 + cover.jpg + sheet.jpg
voices.json: [{"who":..., "file": "erzaehler.mp3", "lines": ["l1",..], "words": [{"text","start","end"}, ..]}]  words = answer of the speech service, tags included"""
import sys, os, json, math, subprocess, re, numpy as np, wave
import film; from film import ROOT, W, FPS, load, frames, key_of
OUT = 30          # frames per second of the finished film (Ali, 26.12.2026: at least 30, no doubled frames)
def onum(f): return -(-f*OUT//FPS)          # first output frame at or after frame f of the 24 fps grid
SR = 48000; OW, OH = 1080, 1920
def rd(p, extra=''):
    b = subprocess.run(f'ffmpeg -v error -i "{p}" {extra} -f f32le -ac 1 -ar {SR} -', shell=True, capture_output=True); 
    if b.returncode: raise RuntimeError(b.stderr.decode()[-400:])
    return np.frombuffer(b.stdout, 'f4').copy()
def wr(p, x):
    x = np.clip(x, -1, 1); w = wave.open(p, 'wb'); w.setnchannels(1 if x.ndim == 1 else 2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes()); w.close()
TEMPO = dict(erzaehler=1.10); PITCH = dict(emil=1.19); GAP_SAME, GAP_OTHER = .09, .16
def rest_weg(y):
    """a scrap of the next sentence at the end of a cut line (burst up to .2 s behind a pause, still loud at the cut) is taken out"""
    m = SR//200; r = np.sqrt((y[:len(y)//m*m].reshape(-1, m)**2).mean(1)) > .005; n = len(r); i = n-1
    while i > n-8 and not r[i]: i -= 1
    j = i
    while j > 0 and r[j]: j -= 1
    g = j
    while g > 0 and not r[g]: g -= 1
    if i > n-8 and i-j < 44 and j-g >= 18: y = y.copy(); y[max(0, (j-3)*m):] = 0
    return y
def timing(slug, fac=1.):
    tp = f'{ROOT}/episodes/{slug}.timing.json'
    if os.path.exists(tp): os.remove(tp)
    e = load(slug); A = f'{ROOT}/audio/{slug}'; seg = {}
    for v in json.load(open(A+'/voices.json')):
        x = rd(f"{A}/{v['file']}"); wl = [q for q in v['words'] if q.get('type', 'word') == 'word']; toks = []; inside = False
        for q in wl:
            t = q['text']; tag = inside or t.startswith('[')
            if t.startswith('['): inside = True
            if ']' in t: inside = False
            if not tag: toks.append(q)
        k = 0; tempo = TEMPO.get(v['who'], 1.04)*v.get('tempo', 1.)*fac
        for li in v['lines']:
            ws = film.words(e['L'][li]['text']); q = toks[k:k+len(ws)]; got = [z['text'] for z in q]
            if [re.sub(r'\W', '', a).lower() for a in ws] != [re.sub(r'\W', '', a).lower() for a in got]: raise SystemExit(f'{slug} {li}: Wörter passen nicht: {ws} / {got}')
            vor, frueh = e['L'][li].get('vor', (0, 0)); q = [dict(q[0], start=q[0]['start']-frueh), *q[1:]]      # line "vor": [s kept before the first word (breath, laugh), s the first word really starts before its time stamp]
            prv = toks[k-1]['end'] if k else 0; nxt = toks[k+len(ws)]['start'] if k+len(ws) < len(toks) else len(x)/SR; k += len(ws)
            parts = []; a = max(0., q[0]['start']+frueh-vor) if vor else max(q[0]['start']-.07, (prv+q[0]['start'])/2 if k > len(ws) else 0); cur = [q[0]]; runs = []
            for p_, z in zip(q, q[1:]):
                if z['start']-p_['end'] > .34: runs.append((cur, a, p_['end']+.10)); a = z['start']-.07; cur = [z]
                else: cur.append(z)
            runs.append((cur, a, min(q[-1]['end']+.14, (q[-1]['end']+nxt)/2 if nxt-q[-1]['end'] < .28 else q[-1]['end']+.14)))
            out = []; tw = []; pos = 0.
            for c, a, b in runs:
                y = x[int(a*SR):int(b*SR)].copy(); th = np.abs(x).max()*.012; nz = np.nonzero(np.abs(y) > th)[0]
                i0 = max(0, nz[0]-int(.02*SR)) if len(nz) else 0; i1 = min(len(y), nz[-1]+int(.05*SR)) if len(nz) else len(y); y = y[i0:i1]; f = int(.008*SR); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
                for z in c: tw.append(dict(word=z['text'], start=pos+max(0, z['start']-a-i0/SR), end=pos+max(.03, z['end']-a-i0/SR)))
                out.append(y); pos += len(y)/SR+.12; out.append(np.zeros(int(.12*SR), 'f4'))
            y = np.concatenate(out[:-1]); y = rest_weg(y); sg = f'/tmp/_seg_{os.getpid()}.wav'; wr(sg, y); pi = v.get('pitch', PITCH.get(v['who'], 1.)); y = rd(sg, f'-af asetrate={int(SR*pi)},aresample={SR},atempo={tempo/pi:.4f}'); rms = np.sqrt((y[np.abs(y) > .01]**2).mean()) if (np.abs(y) > .01).any() else .1; y *= .13/rms
            for z in tw: z['start'] /= tempo; z['end'] = min(z['end']/tempo, len(y)/SR)
            seg[li] = (y, tw)
    t = .0; T = dict(lines={}, shots={}); Y = []; last = None; first = True
    for s in e['shots']:
        a = t; pz = s.get('pause', 0) or 0
        for n, li in enumerate(s.get('lines', [])):
            y, tw = seg[li]; g = 0 if first else (GAP_SAME if e['L'][li]['who'] == last else GAP_OTHER); first = False
            t += g; T['lines'][li] = dict(start=t, end=t+len(y)/SR, words=[dict(word=z['word'], start=round(t+z['start'], 3), end=round(t+z['end'], 3)) for z in tw]); Y.append((t, y, e['L'][li].get('phone'))); t += len(y)/SR; last = e['L'][li]['who']
        t += pz; T['shots'][s['id']] = [round(a, 3), round(t, 3)]
    if t > 59.5 and fac == 1.: return timing(slug, min(1.055, t/59.))
    T['dur'] = round(t+.25, 3); T['shots'][e['shots'][-1]['id']][1] = T['dur']; X = np.zeros(int((T['dur']+.5)*SR), 'f4')
    for t0, y, off in Y:
        if off:       # through a phone
            from scipy.signal import butter, sosfilt; y = np.tanh(sosfilt(butter(4, [380, 3100], 'bp', fs=SR, output='sos'), y)*2.2)*.6
        i = int(t0*SR); X[i:i+len(y)] += y[:len(X)-i]
    wr(A+'/voice.wav', X); json.dump(T, open(tp, 'w'), ensure_ascii=False); print(slug, 'Dauer', T['dur'])
# ---------------------------------------------------------------- picture
def shot_frames(e, s, strict=False):
    """yields BGR 1080x1920 frames at OUT fps (30). All times and layer numbers stay in the 24 fps grid; f is a position in it, e.g. 7.2, and every output frame is computed for its own moment, none is doubled"""
    import cv2; f0, f1 = frames(e, s); N = f1-f0; mv = s.get('move') or 'rein'; rng = np.random.default_rng(int(film.hashlib.md5((e['slug']+s['id']).encode()).hexdigest()[:8], 16)); ph = rng.uniform(0, 6.28, 6)
    bgp = film.insert_path(e['slug'], s['id']) if s['type'] == 'insert' else f'{W}/plates/{key_of(s)}.png'; bg = cv2.imread(bgp)
    if bg is None:
        if strict: raise SystemExit('fehlt: '+bgp)
        print('FEHLT', bgp); bg = np.full((1280, 720, 3), 70, 'u1'); cv2.putText(bg, s['id'], (200, 640), 0, 4, (255, 255, 255), 6)
    base = 1.0 if s['type'] == 'insert' else s.get('rand', 1.10); bg = bg.astype('f4'); layers = None; ld = f"{W}/{e['slug']}/{s['id']}"
    if s.get('actors') and s['type'] != 'insert':
        fl = sorted(f for f in os.listdir(ld) if f.endswith('.png')) if os.path.isdir(ld) else []
        if not fl and strict: raise SystemExit('fehlt: '+ld)
        def rl(f):
            return film.clean_layer(cv2.imread(f'{ld}/{f}', -1))
        layers = [(int(f[:-4]), f) for f in fl]
    dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_FAST); cache = {}; flow = {}
    def fl_(tag, a, b, A, B, g):
        if flow.get(tag, (None,))[0] != (a, b): flow[tag] = ((a, b), dis.calc(g(A), g(B), None))
        return flow[tag][1]
    def layer(f):
        ks = [k for k, _ in layers]; a = max([k for k in ks if k <= f], default=ks[0]); b = min([k for k in ks if k >= f], default=ks[-1])
        for k, n in layers:
            if k in (a, b) and k not in cache: cache[k] = rl(n)
        for k in [k for k in cache if k < a]: del cache[k]
        if a == b: return cache[a]
        A, B = cache[a], cache[b]; g = lambda x: cv2.cvtColor(np.clip(x[..., :3]+(255-x[..., 3:])*.4, 0, 255).astype('u1'), cv2.COLOR_BGR2GRAY); t = (f-a)/(b-a); F = fl_('leute', a, b, A, B, g); h, w = F.shape[:2]; X, Y = np.meshgrid(np.arange(w, dtype='f4'), np.arange(h, dtype='f4'))
        pa = cv2.remap(A, X-F[..., 0]*t, Y-F[..., 1]*t, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); pb = cv2.remap(B, X+F[..., 0]*(1-t), Y+F[..., 1]*(1-t), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); return pa*(1-t)+pb*t
    # moving close-up: inserts/<slug>/<shot>/NNNN.jpg (frame number at 24 fps, e.g. every 2nd or 3rd); plays once, then holds
    sd = os.path.splitext(bgp)[0]; seq = sorted((int(q[:-4]), f'{sd}/{q}') for q in os.listdir(sd) if q[:-4].isdigit()) if s['type'] == 'insert' and os.path.isdir(sd) else []; sc = {}
    def moving(f):
        ks = [k for k, _ in seq]; a = max([k for k in ks if k <= f], default=ks[0]); b = min([k for k in ks if k >= f], default=ks[-1])
        for k in [k for k in sc if k < a]: del sc[k]
        for k, n in seq:
            if k in (a, b) and k not in sc: sc[k] = cv2.imread(n).astype('f4')
        A, B = sc[a], sc[b]
        if a == b or f > ks[-1]: return B
        g = lambda x: cv2.cvtColor(x.astype('u1'), cv2.COLOR_BGR2GRAY); t = (f-a)/(b-a); F = fl_('nah', a, b, A, B, g); h, w = F.shape[:2]; X, Y = np.meshgrid(np.arange(w, dtype='f4'), np.arange(h, dtype='f4'))
        return cv2.remap(A, X-F[..., 0]*t, Y-F[..., 1]*t, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)*(1-t)+cv2.remap(B, X+F[..., 0]*(1-t), Y+F[..., 1]*(1-t), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)*t
    def warp(im, z, dx, dy, inter): h, w = im.shape[:2]; k = OW/w*z; return cv2.warpAffine(im, np.float32([[k, 0, OW/2-w/2*k+dx], [0, k, OH*.42-h*.42*k+dy]]), (OW, OH), flags=inter, borderMode=cv2.BORDER_REPLICATE)
    yy, xx = np.mgrid[0:OH, 0:OW].astype('f4'); vig = (1-.20*np.clip(((xx/OW-.5)**2*1.5+(yy/OH-.5)**2)*2.0, 0, 1))[..., None]
    ins = s['type'] == 'insert'; tc = None          # close-ups: clear camera move, long ones get a second, closer framing on a word
    if mv != 'ruhig' and (N/FPS > 2.6 if ins else N/FPS > 3.4 and len(s.get('actors') or []) == 1 and s.get('size') in ('halbnah', 'nah', 'gross')):
        ws = [w['start'] for l in s.get('lines', []) for w in e['T']['lines'][l]['words']]; ws = [w for w in ws if f0+N*.36 < w*FPS < f0+N*.68]; tc = min(ws, key=lambda w: abs(w*FPS-f0-N/2))*FPS-f0 if ws else N*.5
    for f in [i*FPS/OUT-f0 for i in range(onum(f0), onum(f1))]:
        u = min(1, f/max(1, N-1)); u2 = u; amp = min(1, .55+N/FPS/6)
        zf, zb, px = dict(rein=(1+.075*u2*amp, 1+.045*u2*amp, 0), raus=(1+.075*(1-u2)*amp, 1+.045*(1-u2)*amp, 0), links=(1.045, 1.03, (u2-.5)*2), rechts=(1.045, 1.03, -(u2-.5)*2), ruhig=(1.015, 1.01, 0)).get(mv, (1, 1, 0)); tt = f/FPS+ph[0]
        if ins:
            v = f/max(1, N-1) if tc is None else (f/tc if f < tc else (f-tc)/max(1, N-1-tc)); v = v*v*(3-2*v)*.6+v*.4; st = .03*max(0, 1-f/5)**2; zb = dict(rein=1+.10*v, raus=1.11-.10*v, ruhig=1.01+.05*v).get(mv, 1.10)+st; px = px*2.4 if mv in ('links', 'rechts') else 0
            if tc is not None and f >= tc: zb = (1.17+.05*v if mv != 'raus' else 1.22-.05*v)+.03*max(0, 1-(f-tc)/5)**2
        if not ins and tc is not None and f >= tc: zf *= 1.13; zb *= 1.13
        nx = ny = 0; ng = s.get('naeher')          # shot["naeher"] = {line, word, faktor, mitte: [x, y]}: cut to a closer framing on this word, also in a wide shot; mitte = picture point (0..1) that becomes the centre
        if ng and f >= round(e['T']['lines'][ng['line']]['words'][ng.get('word', 0)]['start']*FPS)-f0: nk = ng.get('faktor', 1.3); zf *= nk; zb *= nk; nx, ny = (.5-ng.get('mitte', [.5, .42])[0])*OW*nk, (.42-ng.get('mitte', [.5, .42])[1])*OH*nk
        hx = 2.6*math.sin(tt*1.1+ph[1])+1.5*math.sin(tt*2.3+ph[2]); hy = 2.2*math.sin(tt*.9+ph[3])+1.4*math.sin(tt*2.0+ph[4])
        if seq: bg = moving(f)
        im = warp(bg, base*zb, hx+px*17*amp+nx, hy+ny, cv2.INTER_CUBIC)
        if layers:
            l = warp(layer(f), base*zf if layers else 1, hx*1.25+px*22*amp+nx, hy*1.25+ny, cv2.INTER_CUBIC); l[l[..., 3] < 1] = 0; al = np.clip(l[..., 3:]/255, 0, 1); q = l[..., :3]
            if s.get('figur'): g, wm = s['figur']; q = 255*al*(np.clip(q/np.maximum(al*255, 1), 0, 1))**(1/g)*np.float32([1-wm, 1, 1+wm*.6])          # shot["figur"] = [brightness, warmth]: like grade, but only the people
            im = im*(1-al)+q
        if s.get('grade') and s['grade'][0] < 1000:          # shot["grade"] = [brightness, warmth], e.g. [1.4, .12]: lifts the finished picture without a new render
            g, wm = s['grade']; im = 255*(np.clip(im, 0, 255)/255)**(1/g)*np.float32([1-wm, 1, 1+wm*.6])
        im = np.clip(im, 0, 255); sm = cv2.resize(im, (270, 480), interpolation=cv2.INTER_AREA); bl = cv2.resize(cv2.GaussianBlur(np.clip(sm-190, 0, 65), (0, 0), 9), (OW, OH)); im = im+bl*.35
        sh = cv2.GaussianBlur(im, (0, 0), 1.6); im = im+(im-sh)*.45; gr = cv2.resize(rng.normal(0, 1, (960, 540)).astype('f4'), (OW, OH), interpolation=cv2.INTER_LINEAR); im = im*vig+(gr*2.3)[..., None]; yield np.clip(im, 0, 255).astype('u1')
F9 = ROOT+'/assets/fonts/Montserrat-900.ttf'
def captions(e):
    """groups of 1-3 words: [(start, end, text, who)]"""
    G = []
    for l in e['lines']:
        w = []; cur = []
        for q in e['T']['lines'][l['id']]['words']:          # a lone "…" or dash stays with the word before it
            if w and not re.search(r'\w', q['word']): w[-1] = dict(w[-1], word=w[-1]['word']+q['word'], end=q['end'])
            else: w.append(q)
        for i, q in enumerate(w):
            cur.append(q); tx = ' '.join(z['word'] for z in cur); last = i == len(w)-1
            if last or len(cur) == 3 or len(tx) > 13 or re.search(r'[.,!?:…]$', q['word']) or len(tx)+len(w[i+1]['word']) > 17: G.append([cur[0]['start'], q['end'], tx, l['who']]); cur = []
    for a, b in zip(G, G[1:]): a[1] = b[0] if b[0]-a[1] < .45 else a[1]+.15
    if G: G[-1][1] += .2
    weg = [(*e['T']['shots'][s['id']], x) for s in e['shots'] for x in s.get('ohne_text', []) if s['id'] in e['T']['shots']]; G = [g for g in G if not any(a <= g[0] < b and g[2] == x for a, b, x in weg)]          # shot["ohne_text"] = ["…"]: this caption is left out (it is already written in the picture)
    for g in G:                                     # a caption does not reach into the next shot
        for x, y in e['T']['shots'].values():
            if x <= g[0] < y-.2: g[1] = min(g[1], y)
    return G
_cc = {}
def cap_img(tx, who):
    from PIL import Image, ImageDraw, ImageFont
    if (tx, who) in _cc: return _cc[tx, who]
    t = re.sub(r'^[„"»]|[“"«.,:;]+$', '', tx).strip(); sz = 88; im = Image.new('RGBA', (OW, 200), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    while True:
        f = ImageFont.truetype(F9, sz)
        if d.textlength(t, font=f) < 900 or sz < 44: break
        sz -= 4
    sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); from PIL import ImageFilter; ImageDraw.Draw(sh).text((OW/2, 106), t, font=f, anchor='mm', fill=(0, 0, 0, 210), stroke_width=12, stroke_fill=(0, 0, 0, 210)); im = Image.alpha_composite(sh.filter(ImageFilter.GaussianBlur(8)), im)
    ImageDraw.Draw(im).text((OW/2, 100), t, font=f, anchor='mm', fill=(255, 255, 255, 255) if who == 'erzaehler' else (255, 214, 92, 255), stroke_width=7, stroke_fill=(12, 12, 14, 255)); a = np.asarray(im).astype('f4'); _cc[tx, who] = a; return a
def comp(slug, strict=False, only=None):
    import cv2; e = load(slug); os.makedirs(f'{W}/{slug}', exist_ok=True); o = f'{W}/{slug}/pic{"_"+"_".join(only) if only else ""}.mp4'; G = captions(e)
    p = subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s {OW}x{OH} -r {OUT} -i - -c:v libx264 -preset medium -crf 17 -pix_fmt yuv420p "{o}"', shell=True, stdin=subprocess.PIPE); fn = 0
    for s in e['shots']:
        if only and s['id'] not in only: continue
        fn = onum(frames(e, s)[0])
        for im in shot_frames(e, s, strict):
            t = fn/OUT
            for g in G:
                if g[0] <= t < g[1]:
                    c = cap_img(g[2], g[3]); k = min(1, .86+.14*(t-g[0])/.08) if t-g[0] < .08 else 1; y0 = s.get('text_y', 1290)
                    if k < 1: c = cv2.warpAffine(c, np.float32([[k, 0, OW/2*(1-k)], [0, k, 100*(1-k)]]), (OW, 200))
                    a = c[..., 3:]/255; r = im[y0:y0+200].astype('f4'); im[y0:y0+200] = (r*(1-a)+c[..., 2::-1]*a).astype('u1'); break
            p.stdin.write(im.tobytes()); fn += 1
    p.stdin.close(); p.wait(); print('->', o); return o
AMB = dict(cafe='amb_cafe', supermarkt='amb_supermarkt', buero='amb_buero', wohnung='amb_wohnung', flur='amb_flur', altstadt='amb_altstadt')
def final(slug, strict=True):
    import music; from scipy.signal import butter, sosfilt, sosfiltfilt
    e = load(slug); T = e['T']; D = T['dur']; n = int(D*SR); o = f'{ROOT}/out/{slug}'; os.makedirs(o, exist_ok=True); v = rd(f'{ROOT}/audio/{slug}/voice.wav')[:n]; v = np.pad(v, (0, n-len(v))); v = sosfilt(butter(2, 85, 'hp', fs=SR, output='sos'), v); v = np.tanh(v*1.7)/1.7*1.25
    env = np.sqrt(sosfiltfilt(butter(1, 3, fs=SR, output='sos'), v**2).clip(0)); duck = 1-.45*np.clip(env/.06, 0, 1); m = music.bed(e['music'], D, SR, seed=len(slug)); fo = int(.5*SR); m[-fo:] *= np.linspace(1, .25, fo)[:, None]; m *= .105*duck[:, None]/.13*.55
    X = np.stack([v, v], 1)+m; SF = f'{ROOT}/audio/sfx'; pr = None; MP = json.load(open(SF+'/map.json')) if os.path.exists(SF+'/map.json') else {}
    for s in e['shots']:
        a, b = T['shots'][s['id']]; k = AMB.get(s.get('set'), pr) if s['type'] != 'insert' else pr; pr = k
        if k and os.path.exists(f'{SF}/{k}.mp3'):
            y = rd(f'{SF}/{k}.mp3'); y = y/(np.sqrt((y**2).mean())+1e-6)*.0105; i, j = int(a*SR), min(n, int(b*SR)); r = np.resize(y, j-i).copy(); f = min(len(r)//4, int(.08*SR)); r[:f] *= np.linspace(0, 1, f); r[-f:] *= np.linspace(1, 0, f); X[i:j] += r[:, None]
        for q in s.get('sfx', []):
            nm = MP.get(f"{slug}/{q['name']}", MP.get(q['name'], q['name']))
            if not nm: continue
            fp = f"{SF}/{nm}.mp3"
            if not os.path.exists(fp): print('Geräusch fehlt:', q['name']); continue
            y = rd(fp); y = y/(np.abs(y).max()+1e-6)*.34*q.get('gain', 1.); w = T['lines'][q['line']]['words'] if q.get('line') else None; t = w[min(q.get('word', 0) or 0, len(w)-1)]['start'] if w else a+.05; t = a+q['at'] if 'at' in q else t; mx = int(max(q.get('secs', 2), .4)*SR*1.3); y = y[:mx].copy(); f = min(len(y)//3, int(.15*SR)); y[-f:] *= np.linspace(1, 0, f); i = int(t*SR); y = y[:max(0, n-i)]; X[i:i+len(y)] += y[:, None]
    wr(f'{W}/{slug}/mix.wav', X/max(1, np.abs(X).max()*1.02)); pic = f'{W}/{slug}/pic.mp4'; mp = f'{o}/{slug}.mp4'
    subprocess.check_call(f'ffmpeg -v error -y -i "{pic}" -i "{W}/{slug}/mix.wav" -af "loudnorm=I=-14:TP=-3:LRA=9,aresample={SR}" -c:v libx264 -preset slow -crf 22 -maxrate 6M -bufsize 12M -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart -shortest "{mp}"', shell=True)
    subprocess.check_call(f'ffmpeg -v error -y -i "{mp}" -vf "fps=2,scale=216:-1,tile=12x11" -frames:v 1 "{o}/sheet.jpg"', shell=True); print('->', mp, round(os.path.getsize(mp)/1e6, 1), 'MB'); print(subprocess.run(f'ffmpeg -hide_banner -i "{mp}" -af ebur128 -f null - 2>&1 | tail -8', shell=True, capture_output=True, text=True).stdout)
if __name__ == '__main__':
    A = [a for a in sys.argv[1:] if '=' not in a]; O = dict(a.split('=') for a in sys.argv[1:] if '=' in a); st = O.get('strict', '0') == '1'
    if A[0] == 'timing': timing(A[1])
    elif A[0] == 'comp': comp(A[1], st, A[2:] or None)
    elif A[0] == 'final': final(A[1], st)
