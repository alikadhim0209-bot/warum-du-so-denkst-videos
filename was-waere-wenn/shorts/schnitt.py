# schnitt.py <plan.json> <aus.mp4>: macht aus einem Stueck der fertigen Folge ein Short (1080x1920).
# schnitt.py <plan.json> <probe.jpg>: nur Probebogen (je Eintrag in x drei Bilder) und Warnungen, dauert Sekunden.
# plan: {"film","srt","titel":["ZEILE 1","*ZEILE 2*"],"teile":[[von,bis],...],"x":[[zeit,0.5],...],"schluss":"GANZE FOLGE AUF DEM KANAL"}
# x: ab dieser Filmzeit liegt die Bildmitte bei x (0..1). [zeit,x1,x2] = Fahrt von x1 nach x2 bis zum naechsten Eintrag.
#    [zeit,{"oben":x1,"unten":x2}] = zwei Ausschnitte uebereinander (fuer zwei weit entfernte Figuren).
#    [zeit,{"weit":x}] = breiterer Ausschnitt mit weichem Rand (fuer Totalen).
#    [zeit,{"ganz":x}] = noch breiter (drei Viertel des Bildes), weicher Rand oben und unten.
#    [zeit,{"voll":0.5}] = ganze Filmbreite, wenn Schrift ganz aussen steht.
# zusaetzlich fuer lange Clips: "teil":"TEIL 2 VON 6" (kleine Zeile unter dem Titel),
#    "text_y":1455 = Hoehe der Untertitel (Standard 1340; tiefer laesst bei Nahaufnahmen die Augen frei), "crf":21 = Dateigroesse.
#    "schnitte":[zeit,...] = je Einstellung eine sehr ruhige Zufahrt, damit nie ein Standbild entsteht.
#    "vorn":[[zeit,sekunden,x],...] = starkes Gesicht aus dem Film ueber die ersten Sekunden legen (Ton und Untertitel laufen normal weiter).
import sys, json, re, subprocess, cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
import os; H = os.path.dirname(os.path.abspath(__file__)); L = lambda s: ImageFont.truetype(H+'/../fonts/LilitaOne.ttf', s)
P = json.load(open(sys.argv[1])); aus = sys.argv[2]; FPS = 30
B0, B1 = 330, 1920; VH = B1-B0; VB = 1080; QW = 1080*VB/VH   # Bildfenster unter dem Titel
WEISS, GELB, LILA, ROT = (255, 255, 255), (255, 214, 64), (38, 24, 84), (232, 62, 62)
z = lambda s: (lambda h, m, r: int(h)*3600+int(m)*60+float(r.replace(',', '.')))(*s.strip().split(':'))
C = []
for bl in open(P['srt'], encoding='utf-8-sig').read().strip().split('\n\n'):
    l = bl.split('\n'); a, b = [z(q) for q in l[1].split('-->')]; C.append((a, b, ' '.join(re.sub('<[^>]+>', '', ' '.join(l[2:])).split())))
def text(zeilen, gr, farben, rand, maxb):     # -> RGBA
    while True:
        f = L(gr); br = max(f.getbbox(q)[2] for q in zeilen)+2*rand
        if br <= maxb or gr < 40: break
        gr -= 2
    zh = int(gr*1.06); im = Image.new('RGBA', (br+8, zh*len(zeilen)+2*rand+int(gr*.2))); d = ImageDraw.Draw(im)
    for i, q in enumerate(zeilen): d.text((im.width/2, rand+i*zh), q, font=f, anchor='ma', fill=farben[i], stroke_width=rand, stroke_fill=LILA)
    return np.asarray(im).astype(np.float32)
def drauf(F, T, cx, cy):
    h, w = T.shape[:2]; x, y = int(cx-w/2), int(cy-h/2); a = T[..., 3:]/255; R = F[y:y+h, x:x+w]; F[y:y+h, x:x+w] = (R*(1-a)+T[..., 2::-1]*a).astype(np.uint8)
def stuecke(a, b, t):                          # Untertitel in kurze Happen, hoechstens 22 Zeichen je Zeile, 2 Zeilen
    W = t.split(); S = [[]]
    for w in W:
        if S[-1] and (len(' '.join(S[-1]+[w])) > 27 or (S[-1][-1][-1] in '.!?…:' and len(' '.join(S[-1])) > 3)): S.append([])
        S[-1].append(w)
    if len(S) > 1 and len(' '.join(S[-1])) < 7 and S[-2][-1][-1] not in '.!?…': q = S.pop(); S[-1] += q
    n = [len(' '.join(s))+3 for s in S]; g = 0; R = []
    for s, k in zip(S, n): R.append((a+(b-a)*g/sum(n), a+(b-a)*(g+k)/sum(n), ' '.join(s))); g += k
    return R
def zeilen(t):
    if len(t) <= 15 or ' ' not in t: return [t]
    W = t.split(); k = min(range(1, len(W)), key=lambda i: abs(len(' '.join(W[:i]))-len(' '.join(W[i:])))); return [' '.join(W[:k]), ' '.join(W[k:])]
U = [(a, b, text(zeilen(t), 82, [WEISS, WEISS], 11, 960)) for c in C for a, b, t in stuecke(*c) if any(b > p and a < q for p, q in P['teile'])]
T = P['titel']; TI = text([q.strip('*') for q in T], 92 if P.get('teil') else 108, [GELB if q[0] == '*' else WEISS for q in T], 0, 980)
END = text([P.get('schluss', 'GANZE FOLGE AUF DEM KANAL')], 66, [WEISS], 0, 900)
X = sorted(P['x'], key=lambda q: q[0])
TE = text([P['teil']], 48, [WEISS], 0, 900) if P.get('teil') else None
S = sorted(P.get('schnitte', [])); NAH = .014      # Zufahrt je Sekunde, hoechstens 6 Prozent
def nah(t):
    i = max([k for k, q in enumerate(S) if q <= t+.02] or [-1])
    if i < 0: return 1
    d = (S[i+1] if i+1 < len(S) else t+3)-S[i]; return 1+min(NAH, .06/max(d, .1))*max(t-S[i], 0)
def aussch(F, cx, bw, bh, qh=1080, y0=0, n=1):
    y0 += qh*(1-1/n)*.45; qh /= n; qw = qh*bw/bh; x = min(max(cx*1920-qw/2, 0), 1920-qw)
    if bw <= qw: return cv2.warpAffine(F, np.float32([[bw/qw, 0, -x*bw/qw], [0, bh/qh, -y0*bh/qh]]), (bw, bh), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    # vergroessern in zwei Schritten: ganzes Raster kubisch auf das Doppelte, dann stufenlos verschieben (sechsmal so schnell wie warpAffine kubisch)
    x0 = max(int(x)-3, 0); x1 = min(int(x+qw)+5, 1920); u = max(int(y0)-3, 0); o = min(int(y0+qh)+5, 1080); G = cv2.resize(F[u:o, x0:x1], None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC); k = bw/qw/2; m = bh/qh/2
    return cv2.warpAffine(G, np.float32([[k, 0, -(x-x0)*2*k+(k-1)/2], [0, m, -(y0-u)*2*m+(m-1)/2]]), (bw, bh), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
def bild(F, t, q=None):
    i = max([k for k, w in enumerate(X) if w[0] <= t+.02] or [0]); n = nah(t) if q is None else 1+.02*q[2]; q = q or X[i]
    if isinstance(q[1], dict):
        if 'weit' in q[1]:
            q = [q[0], {'breit': q[1]['weit'], 'h': 1080, 'o': 150}]
        elif 'ganz' in q[1]: q = [q[0], {'breit': q[1]['ganz'], 'h': 810, 'o': 210}]
        elif 'voll' in q[1]: q = [q[0], {'breit': .5, 'h': 608, 'o': 300}]
        if 'breit' in q[1]:
            x, h, o = q[1]['breit'], q[1]['h'], q[1]['o']; R = cv2.resize(cv2.GaussianBlur(aussch(cv2.blur(F, (9, 9)), x, 108, 159), (0, 0), 6), (VB, VH))
            R[o:o+h] = aussch(F, x, VB, h, n=n); return R
        h = VH//2; qh = 1080*.86; R = np.vstack([aussch(F, q[1]['oben'], VB, h, qh, n=n), aussch(F, q[1]['unten'], VB, VH-h, qh, n=n)]); R[h-5:h+5] = LILA[::-1]; return R
    x = q[1]
    if len(q) == 2 or q is not X[i]: pass
    else: e = X[i+1][0] if i+1 < len(X) else P['teile'][-1][1]; u = min(max((t-q[0])/max(e-q[0], .1), 0), 1); u = u*u*(3-2*u); x += (q[2]-x)*u
    return aussch(F, x, VB, VH, n=n)
D = sum(b-a for a, b in P['teile'])
BAND = np.empty((1920, 1080, 3), np.uint8); BAND[:] = LILA[::-1]; drauf(BAND, TI, 540, 200 if TE is None else 162)   # Titel nur einmal malen
if TE is not None: drauf(BAND, TE, 540, 296)
BAND = BAND[:B0].copy(); cv2.setNumThreads(2)
def ganz(F, t, rest, q=None):
    R = np.empty((1920, 1080, 3), np.uint8); R[:B0] = BAND; R[B0:] = bild(F, t, q); R[B0-6:B0] = GELB[::-1]
    for p, q, I in U:
        if p <= t < q:
            s = min(1, .86+.14*(t-p)/.1); drauf(R, I if s >= .995 else cv2.resize(I, None, fx=s, fy=s), 540, P.get('text_y', 1340)); break
    if rest < 2.6:
        u = min(1, (2.6-rest)/.25); y = int(470-(1-u)*60); w, h = END.shape[1]+70, 112; Q = R[y-h//2:y+h//2, 540-w//2:540+w//2]; Q[:] = (Q*(1-u)+np.array(ROT[::-1])*u).astype(np.uint8)
        if u == 1: drauf(R, END, 540, y+2)
    return R
c = cv2.VideoCapture(P['film'])
if aus.endswith('.jpg'):
    sys.path.insert(0, H); from sehen import schnitte
    print(f'Laenge {D:.1f} s'); Z = []; g = 0
    for a, b in P['teile']:
        for p, q, t in C:
            if p+.08 < a < q-.08 or p+.08 < b < q-.08: print(f'WARNUNG: Schnitt liegt mitten im Satz ({p:.2f} bis {q:.2f}): {t}')
        E = schnitte(P['film'], a, b)
        for s, e in E:
            if not any(abs(q[0]-s) < .12 for q in X): print(f'WARNUNG: Einstellung ab {s:.2f} hat keinen Eintrag in x')
        for s, e in E:
            for t in (s+.05, (s+e)/2, e-.08):
                c.set(cv2.CAP_PROP_POS_MSEC, t*1000); R = cv2.resize(ganz(c.read()[1], t, D-(g+t-a)), (216, 384), interpolation=cv2.INTER_AREA); cv2.putText(R, f'{t:.1f}', (4, 14), 0, .45, (0, 255, 255), 1); Z.append(R)
        g += b-a
    while len(Z) % 12: Z.append(np.zeros_like(Z[0]))
    B = [np.hstack(Z[i:i+12]) for i in range(0, len(Z), 12)]
    for j in range(0, len(B), 5): p = aus if j == 0 else aus.replace('.jpg', f'_{j//5+1}.jpg'); cv2.imwrite(p, np.vstack(B[j:j+5]), [1, 82]); print(p)
    sys.exit()
fc = ''; n = len(P['teile'])
for i, (a, b) in enumerate(P['teile']): fc += f'[1:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d={0.02 if i == 0 else 0.06},afade=t=out:st={b-a-(.5 if i == n-1 else .06)}:d={.5 if i == n-1 else .06}[a{i}];'
fc += ''.join(f'[a{i}]' for i in range(n))+f'concat=n={n}:v=0:a=1,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]'
E = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', '1080x1920', '-r', '30', '-i', '-', '-i', P['film'], '-filter_complex', fc, '-map', '0:v', '-map', '[a]',
    '-c:v', 'libx264', '-preset', P.get('preset', 'faster'), '-crf', str(P.get('crf', 18)), '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', aus], stdin=subprocess.PIPE)
V = [(t+k/FPS, x, k/FPS) for t, d, x in P.get('vorn', []) for k in range(round(d*FPS))]; vc = cv2.VideoCapture(P['film'])
g = 0
for a, b in P['teile']:
    c.set(cv2.CAP_PROP_POS_FRAMES, round(a*FPS))
    for k in range(round((b-a)*FPS)):
        ok, F = c.read()
        if not ok: break
        q = None
        if g < len(V):
            if V[g][2] == 0: vc.set(cv2.CAP_PROP_POS_FRAMES, round(V[g][0]*FPS))
            F = vc.read()[1]; q = V[g]
        E.stdin.write(ganz(F, a+k/FPS, D-g/FPS, q).tobytes()); g += 1
E.stdin.close(); sys.exit(E.wait())
