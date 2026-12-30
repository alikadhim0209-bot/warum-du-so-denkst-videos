#!/usr/bin/env python3
"""Schneidet Hochformat-Clips (1080x1920, hoechstens 3 Minuten) aus dem fertigen Film.
python3 engine/hochformat.py <folge> <film.mp4> <ton.wav> <uebergabe/epNN> <zielordner> [--nur name,name] [--bis sekunden]
<folge>/clips.json: Liste { "name", "von": "<zeilen-id>", "bis": "<zeilen-id>", "haken": "Aufhaenger im Bild", "titel": "..." }
Ausschnitte stehen in uebergabe/epNN/fokus_*.json: x = Mitte des Ausschnitts, "ganz" = fast ganzes Bild (1600 px) auf unscharfem Grund,
flache Bilder (Kulisse *_bild) und "breit": true in voller Breite.
Mit --teile: <folge>/teile.json, Liste { "von": "<erste zeilen-id>", "haken", "titel", "text", "kommentar" }. Die Teile schliessen lueckenlos an,
jeder bis zum Anfang des naechsten; "Teil N" steht im Bild. Laenge 2:26 bis 2:58, nur der letzte darf kuerzer sein.
Gerechnet werden nur die ersten drei Teile (Vorgabe vom 26.12.2026); ein vierter Eintrag in teile.json setzt nur das Ende von Teil 3.
Ein Eintrag mit "haken": "-" ist nur ein Endpunkt fuer den Teil davor und wird nie gerechnet."""
import sys, os, json, glob, re, subprocess, tempfile
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); EP, FILM, TON, U, Z = sys.argv[1:6]
opt = lambda n: sys.argv[sys.argv.index(n) + 1] if n in sys.argv else None
T = json.load(open(f'{W}/{EP}/timeline.json')); L = T['lines']; ID = {l['id']: i for i, l in enumerate(L)}; sys.path.insert(0, W + '/engine'); from bildrate import bildrate; FPS = bildrate(EP); rund = lambda t: int(t * FPS + .5)
F = sorted((q for f in glob.glob(f'{U}/fokus_*.json') for q in json.load(open(f))), key=lambda q: q['t0'])
os.makedirs(Z, exist_ok=True)
ts = lambda t: '%d:%02d:%05.2f' % (t // 3600, t % 3600 // 60, t % 60)
KOPF = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Wort,Lilita One,104,&H00FFFFFF,&H00FFFFFF,&H00401A1E,&H00000000,0,0,0,0,100,100,1,0,1,9,0,2,70,70,450,1
Style: Haken,Lilita One,112,&H0033D6FF,&H0033D6FF,&H00401A1E,&H00000000,0,0,0,0,100,100,1,0,1,11,0,8,60,60,220,1
Style: Teil,Lilita One,76,&H00FFFFFF,&H00FFFFFF,&H00401A1E,&H00000000,0,0,0,0,100,100,1,0,1,8,0,8,60,60,130,1
Style: Ende,Lilita One,72,&H0033D6FF,&H0033D6FF,&H00401A1E,&H00000000,0,0,0,0,100,100,1,0,1,8,0,8,90,90,250,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""


def haeppchen(l):  # hoechstens 3 Woerter oder 20 Zeichen, am Satzzeichen trennen
    out, cur = [], []
    for w, a, b in l['words']:
        if cur and (len(cur) >= 3 or len(' '.join(x[0] for x in cur)) + len(w) > 19): out.append(cur); cur = []
        cur.append((w, a, b))
        if re.search(r'[.!?:]$', w) or (w[-1] == ',' and len(cur) > 1): out.append(cur); cur = []
    return out + ([cur] if cur else [])


EV = next(f for f in (f'{W}/build/{EP}/events_v2.json', f'{W}/build/{EP}/events.json') if os.path.exists(f))  # Version 4 schreibt events_v2.json
S = [s for s in json.load(open(EV))['shots'] if str(s[3]).endswith('_bild')]
flach = lambda t: any(s[1] <= t < s[1] + s[2] for s in S)  # flaches Bild mit Zaehler o. Ae. am Rand: volle Breite zeigen


TEILE = '--teile' in sys.argv; LISTE = json.load(open(f'{W}/{EP}/' + ('teile.json' if TEILE else 'clips.json')))
if TEILE:  # Grenzen: Schnitt der Einstellung, die zur ersten Zeile gehoert, sonst knapp vor der Zeile
    ALLE = json.load(open(EV))['shots']; grenze = []
    for k, c in enumerate(LISTE):
        i = ID[c['von']]; t = L[i]['t0']; v = [q[1] for q in ALLE if (L[i - 1]['t1'] - .05 if i else -1) <= q[1] <= t + .12]
        grenze.append(rund(0 if not i else max(v) if v else max(L[i - 1]['t1'] + .02, t - .2))); c.update(name=f'teil{k + 1}', nr=k + 1)
    grenze.append(rund(T['total']))
    for k, c in enumerate(LISTE):
        c['a'], c['b'] = grenze[k], grenze[k + 1]; d = (c['b'] - c['a']) / FPS; assert k >= 3 or c['haken'] == '-' or d <= 178.5 and (d >= 146 or k == 2 or c is LISTE[-1]), (c['name'], d)


MAX = 3
for c in LISTE[:MAX] if TEILE else LISTE:
    if TEILE and c['haken'] == '-': continue
    if opt('--nur') and c['name'] not in opt('--nur').split(','): continue
    i, j = ID[c['von']], ID[c['bis']] if not TEILE else ID[LISTE[c['nr']]['von']] - 1 if c['nr'] < len(LISTE) else len(L) - 1; a = max(0, rund(L[i]['t0'] - .2)); b = rund(min(L[j + 1]['t0'] - .24, L[j]['t1'] + 2.2) if j + 1 < len(L) else T['total'])
    if TEILE: a, b = c['a'], c['b']
    if opt('--bis'): b = min(b, a + int(float(opt('--bis')) * FPS))
    # nicht mitten in einer Einstellung des vorigen Kapitels anfangen
    s = [] if TEILE else [rund(q['t0']) for q in F if a - .4 * FPS <= rund(q['t0']) <= a + .134 * FPS]; a = max(s) if s else a
    n = b - a; assert n <= 180 * FPS, (c['name'], n / FPS)
    X, G, B, luecke, bisher = [], [], [], 0, a
    for q in F:
        p, r = max(a, rund(q['t0'])), min(b, rund(q['t1']))
        if r <= p: continue
        luecke += max(0, p - bisher); bisher = max(bisher, r)
        if q.get('ganz') and (q.get('breit') or flach((q['t0'] + q['t1']) / 2)): B.append(f"between(n,{p - a},{r - a - 1})")
        elif q.get('ganz'): G.append(f"between(n,{p - a},{r - a - 1})")
        else: X.append(f"between(n,{p - a},{r - a - 1})*{int(min(1920 - 608, max(0, q['x'] * 1920 - 304))) // 2 * 2}")
    luecke += b - bisher
    ev = []; t0 = a / FPS
    H = [h for l in L[i:j + 1] for h in haeppchen(l)]
    for k, h in enumerate(H):
        p = h[0][1] - t0; r = min(h[-1][2] + .25, H[k + 1][0][1] if k + 1 < len(H) else 1e9) - t0
        if p < n / FPS: ev.append(f"Dialogue: 0,{ts(max(0, p))},{ts(min(r, n / FPS))},Wort,,0,0,0,,{{\\fscx88\\fscy88\\t(0,90,\\fscx100\\fscy100)}}{' '.join(x[0] for x in h)}")
    if TEILE: ev.append(f"Dialogue: 1,{ts(0)},{ts(3.6)},Teil,,0,0,0,,{{\\fad(0,250)}}Teil {c['nr']}")
    ev.append(f"Dialogue: 1,{ts(0)},{ts(3.6)},Haken,,0,0,0,,{{\\fad(0,250)}}{c['haken']}")
    if TEILE:
        if c['nr'] < len(LISTE): ev.append(f"Dialogue: 1,{ts(n / FPS - 2.2)},{ts(n / FPS)},Ende,,0,0,0,,{{\\fad(250,0)}}" + (f"Weiter in Teil {c['nr'] + 1}" if c['nr'] < MAX else 'Wie es weitergeht?\\NSieh dir das ganze Video an'))
    elif not opt('--bis'): ev.append(f"Dialogue: 1,{ts(n / FPS - 2.6)},{ts(n / FPS)},Ende,,0,0,0,,{{\\fad(250,0)}}Die ganze Geschichte\\Ngibt es auf dem Kanal")
    with tempfile.TemporaryDirectory() as d:
        open(d + '/u.ass', 'w', encoding='utf8').write(KOPF + '\n'.join(ev) + '\n')
        fc = f"[0:v]trim=end_frame={n},setpts=PTS-STARTPTS,split=4[p][q][g][w];[p]crop=608:1080:x='{'+'.join(X) or '656'}':y=0,scale=1080:1920:flags=lanczos,setsar=1[nah];" \
             "[g]crop=608:1080,scale=136:240,gblur=sigma=7,eq=brightness=-0.08,scale=1080:1920:flags=bicubic,setsar=1,split[grund][grund2];" \
             "[q]crop=1600:1080,scale=1080:730:flags=lanczos,setsar=1[voll];[grund][voll]overlay=0:540[weit];" \
             "[w]scale=1080:608:flags=lanczos,setsar=1[alles];[grund2][alles]overlay=0:601[breit];" \
             f"[nah][weit]overlay=0:0:enable='{'+'.join(G) or '0'}'[eins];[eins][breit]overlay=0:0:enable='{'+'.join(B) or '0'}',ass={d}/u.ass:fontsdir={W}/fonts,format=yuv420p[v];" \
             f"[1:a]afade=t=in:d=0.12,afade=t=out:st={n / FPS - .5:.3f}:d=0.5[t]"
        open(d + '/f.txt', 'w').write(fc); ziel = f"{Z}/{c['name']}.mp4"
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{a / FPS:.5f}', '-i', FILM, '-ss', f'{a / FPS:.5f}', '-t', f'{n / FPS:.5f}', '-i', TON, '-filter_complex_script', d + '/f.txt', '-map', '[v]', '-map', '[t]', '-frames:v', str(n),
                        '-c:v', 'libx264', '-preset', 'fast', '-tune', 'animation', '-crf', opt('--crf') or '20', '-maxrate', '8M' if FPS == 30 else '12M', '-bufsize', '16M' if FPS == 30 else '24M', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', ziel], check=True)
    print(f"{c['name']:<14} {n / FPS:6.1f} s  {len(X)} nah, {len(G)} ganz, {len(B)} breit, {luecke} Bilder ohne Angabe  {os.path.getsize(ziel) / 1e6:.0f} MB", flush=True)
