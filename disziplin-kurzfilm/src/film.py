"""DISZIPLIN – animierter Kurzfilm (DE). 1920x1080, 30 fps, 159 s.
Aufruf: python3 film.py <start_frame> <end_frame>  -> rohe RGB-Frames auf stdout
        python3 film.py still t1 t2 ...         -> still_<t>.png"""
import math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H, FPS, DUR = 1920, 1080, 30, 159.0
VERT = os.environ.get("VERT") == "1"   # Hochformat-Version 1080x1920
VW, VH = 1080, 1920
BAR = 118                     # Letterbox
TOP, BOT = BAR, H - BAR
F_BLACK = "/usr/share/fonts/opentype/inter/InterDisplay-Black.otf"
F_BOLD = "/usr/share/fonts/opentype/inter/Inter-Bold.otf"
F_SEMI = "/usr/share/fonts/opentype/inter/Inter-SemiBold.otf"
F_MONO = "/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-Bold.ttf"
_fc = {}
def font(p, s):
    if (p, s) not in _fc:
        _fc[(p, s)] = ImageFont.truetype(p, s)
    return _fc[(p, s)]

WHITE = (240, 240, 240)
RED = (235, 40, 40)
DARK = (10, 9, 12)
rng = np.random.default_rng(11)
DUST = rng.random((90, 4))
RAIN = rng.random((300, 3))

def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def ease(u):
    u = clamp(u); return u * u * (3 - 2 * u)
def fadein(lt, a, d=0.3): return clamp((lt - a) / d)
def window(lt, a, b, d=0.25): return clamp(min((lt - a) / d, (b - lt) / d))
def mul(c, a): return tuple(int(v * a) for v in c)
def lerp2(p, q, u): return (p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u)

# ------------------------------------------------------------------ Kontext
class Ctx:
    def __init__(self, bg):
        self.img = Image.fromarray(bg) if isinstance(bg, np.ndarray) else bg
        self.d = ImageDraw.Draw(self.img)
        self.gimg = Image.new("RGB", (W, H))
        self.g = ImageDraw.Draw(self.gimg)
        self.zoom = 1.0
        self.zc = (W / 2, H / 2)
        self.shake = (0, 0)
        self.flash = 0.0
        self.texts = []

def grad(c1, c2, vertical=True):
    t = np.linspace(0, 1, H if vertical else W, dtype=np.float32)
    g = np.array(c1, np.float32)[None] * (1 - t[:, None]) + np.array(c2, np.float32)[None] * t[:, None]
    if vertical:
        return np.repeat(g[:, None, :], W, 1)
    return np.repeat(g[None, :, :], H, 0)

def vignette(arr, k=0.55):
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    v = 1 - k * (((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 1.6)) ** 2)
    return np.clip(arr * np.clip(v, 0.15, 1)[..., None], 0, 255)

BG = {}
def bg(name):
    if name in BG: return BG[name]
    if name == "bedroom":
        a = grad((24, 27, 38), (14, 15, 22)); a[860:] = (12, 12, 17)
    elif name == "sunrise_room":
        a = grad((48, 38, 44), (26, 20, 26)); a[860:] = (20, 16, 20)
    elif name == "room":
        a = grad((22, 24, 33), (12, 12, 18)); a[860:] = (10, 10, 14)
    elif name == "void":
        a = np.zeros((H, W, 3), np.float32) + 4
    elif name == "city":
        a = grad((8, 10, 22), (28, 24, 40))
    elif name == "dawn_city":
        a = grad((40, 30, 70), (235, 120, 70))
    elif name == "rain_city":
        a = grad((14, 16, 22), (30, 32, 40))
    elif name == "gym":
        a = grad((26, 22, 24), (12, 10, 12)); a[860:] = (16, 13, 14)
    elif name == "stairs":
        a = grad((6, 6, 10), (22, 20, 30))
    elif name == "summit":
        a = grad((40, 30, 80), (255, 150, 70))
        yy = np.arange(H, dtype=np.float32)[:, None]
        xx = np.arange(W, dtype=np.float32)[None, :]
        sun = np.exp(-(((xx - 1250) / 260) ** 2 + ((yy - 640) / 260) ** 2))
        a = a + sun[..., None] * np.array([90, 60, 20], np.float32)
    elif name == "black":
        a = np.zeros((H, W, 3), np.float32)
    a = vignette(a, 0.5)
    BG[name] = a.astype(np.uint8)
    return BG[name]

# ------------------------------------------------------------------ Figur
def limb(d, a, b, col, w):
    d.line([a, b], fill=col, width=int(w))
    r = w / 2
    for p in (a, b):
        d.ellipse([p[0] - r, p[1] - r, p[0] + r, p[1] + r], fill=col)

TIRED = [False]

def face(d, hx, hy, r, eyes="open", mouth=None, look=0.0, col=DARK):
    ex = hx + look * r * 0.35
    if TIRED[0] and eyes not in ("happy",):
        # Augenringe: dunkle Boegen unter beiden Augen
        for s_ in (-1, 1):
            x = ex + s_ * r * 0.3; y = hy - r * 0.05
            for k, cc in ((0, (95, 75, 115)), (1, (135, 115, 150))):
                rr = r * (0.21 + 0.07 * k)
                d.arc([x - rr, y - rr * 0.55 + r * 0.06, x + rr, y + rr * 1.05 + r * 0.06], 25, 155, fill=cc, width=max(3, int(r * 0.075)))
    sad_brows = eyes in ("tired", "sad")
    if eyes == "tired":
        eyes = "half"
    sep = r * 0.3
    er = r * 0.13
    for s in (-1, 1):
        x = ex + s * sep; y = hy - r * 0.05
        if eyes == "closed":
            d.arc([x - er * 1.6, y - er * 1.2, x + er * 1.6, y + er * 1.2], 10, 170, fill=col, width=max(3, int(r * 0.08)))
        elif eyes == "happy":
            d.arc([x - er * 1.6, y - er * 0.6, x + er * 1.6, y + er * 2.2], 200, 340, fill=col, width=max(3, int(r * 0.08)))
        elif eyes == "wide":
            R = er * 1.6
            d.ellipse([x - R, y - R, x + R, y + R], fill=col)
            d.ellipse([x - R * 0.35 + R * 0.3, y - R * 0.6, x + R * 0.3 + R * 0.3, y + R * 0.05 - R * 0.6 + R * 0.6], fill=(255, 255, 255))
        elif eyes == "half":
            d.ellipse([x - er, y - er * 0.6, x + er, y + er], fill=col)
            d.line([(x - er * 1.6, y - er * 0.5), (x + er * 1.6, y - er * 0.5)], fill=(235, 235, 235), width=int(er * 1.1))
        else:
            d.ellipse([x - er, y - er, x + er, y + er], fill=col)
        if eyes in ("angry", "sad") or sad_brows:
            dy = -r * 0.32
            k = -1 if eyes == "angry" else 1
            d.line([(x - s * er * 2.0, y + dy - k * er * 0.9), (x + s * er * 1.4, y + dy + k * er * 0.9)], fill=col, width=max(3, int(r * 0.09)))
    my = hy + r * 0.42; mx = ex
    if mouth == "smile":
        d.arc([mx - r * 0.32, my - r * 0.3, mx + r * 0.32, my + r * 0.12], 20, 160, fill=col, width=max(3, int(r * 0.08)))
    elif mouth == "frown":
        d.arc([mx - r * 0.28, my - r * 0.02, mx + r * 0.28, my + r * 0.3], 200, 340, fill=col, width=max(3, int(r * 0.08)))
    elif mouth == "flat":
        d.line([(mx - r * 0.2, my), (mx + r * 0.2, my)], fill=col, width=max(3, int(r * 0.08)))
    elif mouth == "grit":
        d.rounded_rectangle([mx - r * 0.3, my - r * 0.1, mx + r * 0.3, my + r * 0.14], 4, fill=col)
        d.line([(mx - r * 0.24, my + r * 0.02), (mx + r * 0.24, my + r * 0.02)], fill=(235, 235, 235), width=2)
    elif mouth == "o":
        d.ellipse([mx - r * 0.1, my - r * 0.08, mx + r * 0.1, my + r * 0.16], fill=col)

def hero(c, J, eyes="open", mouth=None, look=0.0, band=False, s=1.0, col=WHITE, t=0.0):
    d = c.d
    w = 17 * s
    for a, b in (("hip", "lkn"), ("lkn", "lft"), ("hip", "rkn"), ("rkn", "rft")):
        limb(d, J[a], J[b], col, w)
    limb(d, J["neck"], J["hip"], col, w * 1.35)
    for a, b in (("neck", "lel"), ("lel", "lha"), ("neck", "rel"), ("rel", "rha")):
        limb(d, J[a], J[b], col, w)
    hx, hy = J["head"]; r = 38 * s
    d.ellipse([hx - r, hy - r, hx + r, hy + r], fill=col)
    if band:
        by = hy - r * 0.42
        d.line([(hx - r * 0.98, by), (hx + r * 0.98, by)], fill=RED, width=int(r * 0.3))
        tail = -1 if look >= 0 else 1
        fl = math.sin(t * 14) * 8 * s
        pts = [(hx + tail * r * 0.9, by), (hx + tail * r * 1.7, by + 10 * s + fl), (hx + tail * r * 2.4, by + 4 * s - fl)]
        d.line(pts, fill=RED, width=int(r * 0.22), joint="curve")
        c.g.line([(hx - r, by), (hx + r, by)], fill=mul(RED, 0.5), width=int(r * 0.5))
    face(d, hx, hy, r, eyes, mouth, look)

def stand(x, gy, slump=0.0, s=1.0, dir=0):
    J = {}
    J["lft"] = (x - 30 * s, gy); J["rft"] = (x + 30 * s, gy)
    J["lkn"] = (x - 24 * s, gy - 75 * s); J["rkn"] = (x + 24 * s, gy - 75 * s)
    J["hip"] = (x, gy - 150 * s)
    J["neck"] = (x + slump * 14 * s * (dir or 1), gy - (268 - 18 * slump) * s)
    J["head"] = (J["neck"][0] + slump * 10 * s * (dir or 1), J["neck"][1] - (50 - 12 * slump) * s)
    n = J["neck"]
    J["lel"] = (n[0] - 34 * s, n[1] + 62 * s); J["rel"] = (n[0] + 34 * s, n[1] + 62 * s)
    J["lha"] = (n[0] - 38 * s, n[1] + 124 * s); J["rha"] = (n[0] + 38 * s, n[1] + 124 * s)
    return J

def run(x, gy, ph, dir=1, s=1.0, amp=1.0, lean=1.0):
    J = {}
    bob = abs(math.sin(ph)) * 10 * s * amp
    hip = (x, gy - 145 * s - bob)
    J["hip"] = hip
    J["neck"] = (x + 28 * dir * s * lean, hip[1] - 116 * s)
    J["head"] = (J["neck"][0] + 14 * dir * s * lean, J["neck"][1] - 48 * s)
    for side, off in (("l", 0), ("r", math.pi)):
        a = 0.75 * amp * math.sin(ph + off)
        kn = (hip[0] + dir * 75 * s * math.sin(a), hip[1] + 75 * s * math.cos(a))
        bend = 1.2 * amp * max(0, math.sin(ph + off - 1.2))
        a2 = a - bend
        ft = (kn[0] + dir * 75 * s * math.sin(a2), kn[1] + 75 * s * math.cos(a2))
        J[side + "kn"] = kn; J[side + "ft"] = ft
        b = -0.9 * amp * math.sin(ph + off)
        n = J["neck"]
        el = (n[0] + dir * 58 * s * math.sin(b), n[1] + 58 * s * math.cos(b))
        ha = (el[0] + dir * 50 * s * math.cos(b) * 0.9, el[1] - 30 * s)
        J[side + "el"] = el; J[side + "ha"] = ha
    return J

def pushup(x, gy, p, s=1.0):
    J = {}
    h = (38 + 70 * p) * s
    sh = (x + 110 * s, gy - h - 16 * s)
    ft = (x - 170 * s, gy)
    J["lft"] = ft; J["rft"] = (ft[0] + 6, ft[1])
    hip = lerp2(ft, sh, 0.52); J["hip"] = hip
    kn = lerp2(ft, hip, 0.5); J["lkn"] = kn; J["rkn"] = kn
    J["neck"] = sh
    J["head"] = (sh[0] + 50 * s, sh[1] - 14 * s)
    ha = (x + 118 * s, gy)
    el = ((sh[0] + ha[0]) / 2 - 34 * (1 - p) * s, (sh[1] + ha[1]) / 2)
    J["lel"] = el; J["rel"] = el; J["lha"] = ha; J["rha"] = ha
    return J

def punch(x, gy, e, s=1.0):
    J = {}
    J["lft"] = (x - 50 * s, gy); J["rft"] = (x + 45 * s, gy)
    J["lkn"] = (x - 36 * s, gy - 74 * s); J["rkn"] = (x + 38 * s, gy - 76 * s)
    J["hip"] = (x, gy - 148 * s)
    J["neck"] = (x + (14 + 14 * e) * s, gy - 264 * s)
    J["head"] = (J["neck"][0] + 16 * s, J["neck"][1] - 48 * s)
    n = J["neck"]
    J["lel"] = (n[0] + 8 * s, n[1] + 52 * s); J["lha"] = (n[0] + 44 * s, n[1] + 6 * s)
    ha = (n[0] + (44 + 118 * e) * s, n[1] + (6 - 4 * e) * s)
    el = (n[0] + (20 + 50 * e) * s, n[1] + (52 - 46 * e) * s)
    J["rel"] = el; J["rha"] = ha
    return J

def sit_front(x, seat, s=1.0, slump=0.6, arms="phone"):
    J = {}
    J["hip"] = (x, seat)
    J["lkn"] = (x - 34 * s, seat + 14 * s); J["rkn"] = (x + 34 * s, seat + 14 * s)
    J["lft"] = (x - 36 * s, seat + 105 * s); J["rft"] = (x + 36 * s, seat + 105 * s)
    J["neck"] = (x, seat - (118 - 20 * slump) * s)
    J["head"] = (x + 4 * s, J["neck"][1] - (50 - 12 * slump) * s)
    n = J["neck"]
    if arms == "phone":
        J["lel"] = (x - 52 * s, seat - 22 * s); J["rel"] = (x + 52 * s, seat - 22 * s)
        J["lha"] = (x - 12 * s, seat - 52 * s); J["rha"] = (x + 12 * s, seat - 52 * s)
    else:  # Haende auf den Knien
        J["lel"] = (x - 60 * s, seat - 40 * s); J["rel"] = (x + 60 * s, seat - 40 * s)
        J["lha"] = (x - 36 * s, seat + 10 * s); J["rha"] = (x + 36 * s, seat + 10 * s)
    return J

def curled(x, gy, up=0.0, s=1.0):
    J = {}
    J["hip"] = (x - 40 * s, gy - 22 * s)
    J["lkn"] = (x + 28 * s, gy - 112 * s); J["rkn"] = (x + 34 * s, gy - 106 * s)
    J["lft"] = (x + 58 * s, gy - 6 * s); J["rft"] = (x + 64 * s, gy - 4 * s)
    J["neck"] = (x - 18 * s + 10 * up * s, gy - (150 + 40 * up) * s)
    J["head"] = (J["neck"][0] + (36 - 24 * up) * s, J["neck"][1] - (10 + 34 * up) * s)
    J["lel"] = (x + 36 * s, gy - 74 * s); J["rel"] = (x + 40 * s, gy - 70 * s)
    J["lha"] = (x + 56 * s, gy - 98 * s); J["rha"] = (x + 60 * s, gy - 94 * s)
    return J

def slumped_desk(x, seat, desk_y, s=1.0):
    J = {}
    J["hip"] = (x, seat)
    J["lkn"] = (x + 72 * s, seat + 4 * s); J["rkn"] = (x + 76 * s, seat + 6 * s)
    J["lft"] = (x + 72 * s, seat + 110 * s); J["rft"] = (x + 78 * s, seat + 112 * s)
    J["neck"] = (x + 62 * s, desk_y - 50 * s)
    J["head"] = (x + 112 * s, desk_y - 36 * s)
    J["lel"] = (x + 96 * s, desk_y - 6 * s); J["rel"] = (x + 100 * s, desk_y - 4 * s)
    J["lha"] = (x + 168 * s, desk_y - 10 * s); J["rha"] = (x + 172 * s, desk_y - 8 * s)
    return J

def sit_desk_up(x, seat, desk_y, s=1.0):
    J = slumped_desk(x, seat, desk_y, s)
    J["neck"] = (x + 14 * s, seat - 118 * s)
    J["head"] = (x + 24 * s, seat - 166 * s)
    J["lel"] = (x + 56 * s, desk_y - 30 * s); J["rel"] = (x + 60 * s, desk_y - 28 * s)
    J["lha"] = (x + 120 * s, desk_y - 10 * s); J["rha"] = (x + 126 * s, desk_y - 8 * s)
    return J

def jump_punch(x, y, s=1.0):
    J = {}
    J["hip"] = (x, y)
    J["lkn"] = (x - 30 * s, y + 50 * s); J["lft"] = (x - 90 * s, y + 70 * s)
    J["rkn"] = (x + 50 * s, y + 30 * s); J["rft"] = (x + 20 * s, y + 100 * s)
    J["neck"] = (x + 50 * s, y - 108 * s)
    J["head"] = (x + 80 * s, y - 146 * s)
    n = J["neck"]
    J["lel"] = (n[0] - 50 * s, n[1] + 30 * s); J["lha"] = (n[0] - 90 * s, n[1] - 10 * s)
    J["rel"] = (n[0] + 70 * s, n[1] - 10 * s); J["rha"] = (n[0] + 150 * s, n[1] - 20 * s)
    return J

def lerpJ(A, B, u):
    return {k: lerp2(A[k], B[k], u) for k in A}

# ------------------------------------------------------------------ Daemon
def demon(c, x, top, s=1.0, a=1.0, eyes="droop", smile=False, clip_y=None):
    """Schatten-Daemon, Kopf-Oberkante bei top. a = Deckkraft 0..1"""
    if a <= 0: return
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    glo = Image.new("RGB", (W, H)); g = ImageDraw.Draw(glo)
    hr = 62 * s
    hc = (x, top + hr)
    body = [(x - 70 * s, top + 2 * hr - 6 * s), (x + 70 * s, top + 2 * hr - 6 * s),
            (x + 120 * s, top + 2 * hr + 360 * s), (x - 120 * s, top + 2 * hr + 360 * s)]
    fill = (8, 6, 10, 255)
    edge = (200, 25, 25, 255)
    for dd, wcol in ((d, None),):
        dd.polygon(body, fill=fill, outline=edge, width=int(5 * s))
        dd.ellipse([hc[0] - hr, hc[1] - hr, hc[0] + hr, hc[1] + hr], fill=fill, outline=edge, width=int(5 * s))
        # lange Arme
        for sd in (-1, 1):
            pts = [(x + sd * 72 * s, top + 2 * hr + 20 * s), (x + sd * 150 * s, top + 2 * hr + 150 * s), (x + sd * 140 * s, top + 2 * hr + 300 * s)]
            dd.line(pts, fill=edge, width=int(30 * s), joint="curve")
            dd.line(pts, fill=fill, width=int(20 * s), joint="curve")
        dd.ellipse([hc[0] - hr + 5 * s, hc[1] - hr + 5 * s, hc[0] + hr - 5 * s, hc[1] + hr - 5 * s], fill=fill)
        # Augen
        for sd in (-1, 1):
            ex, ey = hc[0] + sd * 24 * s, hc[1] - 4 * s
            if eyes == "droop":
                dd.polygon([(ex - sd * 18 * s, ey - 6 * s), (ex + sd * 16 * s, ey + 2 * s), (ex - sd * 4 * s, ey + 12 * s)], fill=(255, 50, 40, 255))
            else:
                dd.ellipse([ex - 10 * s, ey - 7 * s, ex + 10 * s, ey + 7 * s], fill=(255, 50, 40, 255))
        if smile:
            dd.arc([hc[0] - 34 * s, hc[1] + 2 * s, hc[0] + 34 * s, hc[1] + 40 * s], 15, 165, fill=(255, 50, 40, 255), width=int(5 * s))
    # Hoerner
    for sd in (-1, 1):
        bx = hc[0] + sd * hr * 0.55; by = hc[1] - hr * 0.72
        horn = [(bx - sd * 16 * s, by + 8 * s), (bx + sd * 22 * s, by + 4 * s),
                (bx + sd * 48 * s, by - 40 * s), (bx + sd * 46 * s, by - 88 * s),
                (bx + sd * 30 * s, by - 50 * s), (bx + sd * 6 * s, by - 26 * s)]
        d.polygon(horn, fill=fill, outline=edge, width=int(5 * s))
        g.line(horn[1:4], fill=(150, 15, 15), width=int(16 * s), joint="curve")
    g.ellipse([hc[0] - hr * 1.2, hc[1] - hr * 1.2, hc[0] + hr * 1.2, hc[1] + hr * 1.2], outline=(150, 15, 15), width=int(26 * s))
    g.polygon(body, outline=(120, 10, 10), width=int(26 * s))
    if clip_y is not None:
        m = Image.new("L", (W, H), 0); ImageDraw.Draw(m).rectangle([0, 0, W, clip_y], fill=255)
        img.putalpha(Image.fromarray((np.asarray(img.getchannel("A"), np.float32) * (np.asarray(m, np.float32) / 255)).astype(np.uint8)))
        glo = Image.composite(glo, Image.new("RGB", (W, H)), m)
    if a < 1:
        al = img.getchannel("A").point(lambda v: int(v * a)); img.putalpha(al)
        glo = Image.blend(Image.new("RGB", (W, H)), glo, a)
    c.img.paste(img, (0, 0), img)
    c.gimg.paste(Image.fromarray(np.maximum(np.asarray(c.gimg), np.asarray(glo))), (0, 0))

# ------------------------------------------------------------------ Text
def text(c, x, y, s, f, col, a=1.0, glow=False, anchor="mm", spacing=10, role="big", world=False):
    if a <= 0: return
    if VERT and not world:
        c.texts.append((role, s, f, col, a, glow))
        return
    col = mul(col, a)
    c.d.multiline_text((x, y), s, font=f, fill=col, anchor=anchor, align="center", spacing=spacing)
    if glow:
        c.g.multiline_text((x, y), s, font=f, fill=mul(col, 0.8), anchor=anchor, align="center", spacing=spacing)

def caption(c, lt, a, b, s, size=54, y=None, col=WHITE):
    al = window(lt, a, b, 0.35)
    text(c, W / 2, y or (BOT - 80), s, font(F_SEMI, size), col, al, glow=(col == RED), role="cap")

def redsay(c, lt, a, b, s, x, y, size=50):
    al = window(lt, a, b, 0.2)
    jit = (math.sin(lt * 50) * 2, math.cos(lt * 43) * 2) if al > 0 else (0, 0)
    text(c, x + jit[0], y + jit[1], s, font(F_BOLD, size), RED, al, glow=True, role="red")

def daylabel(c, lt, s, a=0.0):
    al = fadein(lt, a, 0.2)
    text(c, 150, TOP + 70, s, font(F_BLACK, 58), WHITE, al, anchor="lm", role="day")

# ------------------------------------------------------------------ Requisiten
def clock(c, x, y, s_txt, red=True, blink=False, scale=1.0):
    d = c.d
    w, h = 150 * scale, 70 * scale
    d.rounded_rectangle([x - w / 2, y - h / 2, x + w / 2, y + h / 2], 10 * scale, fill=(18, 18, 22), outline=(70, 70, 80), width=int(4 * scale))
    col = RED if red else (230, 230, 230)
    if blink: col = mul(col, 0.25)
    f = font(F_MONO, int(48 * scale))
    d.text((x, y), s_txt, font=f, fill=col, anchor="mm")
    if red and not blink:
        c.g.text((x, y), s_txt, font=f, fill=mul(RED, 0.9), anchor="mm")

def bedroom(c, sunrise=False, moon=True):
    d = c.d
    # Fenster
    wx, wy, ww = 1380, 270, 230
    sky = (255, 180, 110) if sunrise else (40, 55, 90)
    d.rectangle([wx, wy, wx + ww, wy + ww], fill=sky, outline=(60, 60, 70), width=8)
    d.line([(wx + ww / 2, wy), (wx + ww / 2, wy + ww)], fill=(60, 60, 70), width=6)
    d.line([(wx, wy + ww / 2), (wx + ww, wy + ww / 2)], fill=(60, 60, 70), width=6)
    if sunrise:
        c.g.rectangle([wx, wy, wx + ww, wy + ww], fill=(180, 100, 40))
        d.polygon([(wx, wy + ww), (wx + ww, wy + ww), (wx + ww - 300, 860), (wx - 420, 860)], fill=(70, 50, 48))
    elif moon:
        d.ellipse([wx + 140, wy + 30, wx + 190, wy + 80], fill=(220, 225, 240))
        c.g.ellipse([wx + 130, wy + 20, wx + 200, wy + 90], fill=(60, 70, 100))
        d.polygon([(wx, wy + ww), (wx + ww, wy + ww), (wx + ww - 300, 860), (wx - 420, 860)], fill=(30, 34, 48))
    # Tuer
    d.rectangle([180, 380, 360, 860], fill=(30, 28, 34), outline=(55, 52, 60), width=6)
    d.ellipse([330, 620, 346, 636], fill=(110, 110, 110))
    # Nachttisch
    d.rectangle([520, 690, 670, 860], fill=(40, 36, 40), outline=(60, 56, 60), width=4)
    d.line([(530, 770), (660, 770)], fill=(60, 56, 60), width=3)
    # Bett
    d.rounded_rectangle([700, 700, 1320, 800], 14, fill=(52, 54, 66))
    d.rectangle([700, 600, 724, 860], fill=(45, 40, 44)); d.rectangle([1296, 660, 1320, 860], fill=(45, 40, 44))
    d.rounded_rectangle([735, 650, 880, 712], 26, fill=(205, 208, 215))

def blanket(c, y0=660):
    c.d.rounded_rectangle([845, y0, 1310, 770], 40, fill=(70, 86, 120))
    c.d.line([(860, y0 + 26), (1290, y0 + 26)], fill=(88, 104, 140), width=6)

def head_in_bed(c, eyes="closed", mouth=None, look=0.0, dy=0):
    hx, hy = 815, 652 + dy; r = 38
    c.d.ellipse([hx - r, hy - r, hx + r, hy + r], fill=WHITE)
    face(c.d, hx, hy, r, eyes, mouth, look)

def couch(c, x=960):
    d = c.d
    d.rounded_rectangle([x - 330, 600, x + 330, 760], 40, fill=(70, 44, 50))
    d.rounded_rectangle([x - 300, 720, x + 300, 820], 26, fill=(86, 54, 60))
    d.rounded_rectangle([x - 380, 680, x - 300, 840], 30, fill=(80, 50, 56))
    d.rounded_rectangle([x + 300, 680, x + 380, 840], 30, fill=(80, 50, 56))
    d.rectangle([x - 360, 840, x - 340, 860], fill=(40, 30, 30)); d.rectangle([x + 340, 840, x + 360, 860], fill=(40, 30, 30))

def phone_glow(c, J):
    hx = (J["lha"][0] + J["rha"][0]) / 2; hy = J["lha"][1] - 10
    c.d.rounded_rectangle([hx - 16, hy - 26, hx + 16, hy + 26], 5, fill=(150, 200, 255))
    c.g.ellipse([hx - 160, hy - 240, hx + 160, hy + 90], fill=(30, 60, 110))

def desk(c, x0=820, y=700, lamp=True):
    d = c.d
    if lamp:
        d.polygon([(x0 + 420, 470), (x0 + 470, 470), (x0 + 640, y), (x0 + 180, y)], fill=(70, 58, 38))
        c.g.polygon([(x0 + 420, 470), (x0 + 470, 470), (x0 + 600, y), (x0 + 220, y)], fill=(70, 50, 20))
        d.line([(x0 + 560, y), (x0 + 520, 520), (x0 + 450, 465)], fill=(80, 80, 80), width=8)
        d.polygon([(x0 + 400, 480), (x0 + 490, 480), (x0 + 470, 440), (x0 + 420, 440)], fill=(110, 110, 100))
    d.rectangle([x0, y, x0 + 640, y + 22], fill=(70, 52, 40))
    d.rectangle([x0 + 20, y + 22, x0 + 40, 860], fill=(55, 40, 32)); d.rectangle([x0 + 600, y + 22, x0 + 620, 860], fill=(55, 40, 32))
    for i, (bw, col) in enumerate(((120, (120, 60, 60)), (110, (60, 80, 120)), (130, (90, 110, 70)))):
        d.rectangle([x0 + 300 - i * 6, y - 18 * (i + 1), x0 + 300 + bw - i * 6, y - 18 * i], fill=col)
    # Stuhl
    d.rectangle([x0 - 130, 770, x0 + 10, 790], fill=(48, 40, 40))
    d.rectangle([x0 - 130, 600, x0 - 112, 860], fill=(48, 40, 40)); d.rectangle([x0 - 8, 790, x0 + 10, 860], fill=(48, 40, 40))

def fridge(c, x=1100):
    d = c.d
    d.rectangle([x, 380, x + 300, 860], fill=(200, 210, 220))
    d.rectangle([x + 16, 396, x + 284, 846], fill=(235, 245, 255))
    c.g.rectangle([x, 380, x + 300, 860], fill=(90, 100, 110))
    for yy in (520, 650, 760):
        d.line([(x + 16, yy), (x + 284, yy)], fill=(170, 180, 190), width=5)
    d.polygon([(x + 300, 380), (x + 420, 340), (x + 420, 900), (x + 300, 860)], fill=(160, 170, 180))
    d.polygon([(x - 300, 860), (x + 300, 860), (x + 300, 380)], fill=None)
    d.polygon([(x, 860), (x + 300, 860), (x + 120, 980), (x - 420, 980)], fill=(60, 66, 74))

def city(c, lt, speed, dawn=False, rain=False, lights=True):
    d = c.d
    for layer, (h0, col, sp, seed) in enumerate(((420, (20, 20, 34) if not dawn else (70, 50, 80), 0.25, 1), (300, (12, 12, 20) if not dawn else (40, 30, 50), 0.6, 2))):
        r = np.random.default_rng(seed)
        widths = r.integers(120, 260, 40); heights = r.integers(80, h0, 40)
        off = (lt * speed * sp) % sum(widths)
        x = -off
        for i in range(80):
            bw = int(widths[i % 40]); bh = int(heights[i % 40])
            d.rectangle([x, 860 - bh, x + bw - 8, 860], fill=col)
            if lights and layer == 1 and not dawn:
                for wy in range(860 - bh + 20, 840, 44):
                    for wx in range(int(x) + 16, int(x) + bw - 30, 40):
                        if (wx * 7 + wy * 3 + i) % 5 == 0:
                            d.rectangle([wx, wy, wx + 14, wy + 18], fill=(200, 170, 90))
            x += bw
            if x > W: break
    d.rectangle([0, 860, W, BOT], fill=(18, 18, 22) if not dawn else (50, 36, 40))
    # Strassenlaternen
    for i in range(6):
        lx = (i * 420 - lt * speed) % (W + 400) - 200
        d.line([(lx, 860), (lx, 560)], fill=(60, 60, 66), width=8)
        d.line([(lx, 560), (lx + 50, 560)], fill=(60, 60, 66), width=8)
        if not dawn:
            c.g.ellipse([lx + 20, 540, lx + 80, 590], fill=(160, 130, 60))
            d.polygon([(lx + 40, 570), (lx - 60, 860), (lx + 140, 860)], fill=(34, 32, 32))
    if rain:
        rain_fx(c, lt)

def rain_fx(c, lt):
    for rx, ry, rs in RAIN:
        sp = 1500 + 800 * rs
        y = (ry * (H + 200) + lt * sp) % (H + 200) - 100
        x = rx * W - y * 0.12
        v = int(110 + 80 * rs)
        c.d.line([(x, y), (x - 7, y + 40)], fill=(v, v, v + 15), width=2)

def dust(c, lt, box=None, a=1.0):
    x0, y0, x1, y1 = box or (0, TOP, W, BOT)
    for dx, dy, ds, sp in DUST:
        x = x0 + (dx * (x1 - x0) + 20 * math.sin(lt * 0.4 + sp * 6)) % (x1 - x0)
        y = y0 + (dy * (y1 - y0) - lt * (6 + 10 * sp)) % (y1 - y0)
        r = 1.5 + 2.5 * ds
        v = int((120 + 120 * ds) * a)
        c.d.ellipse([x - r, y - r, x + r, y + r], fill=(v, v, v))

def bag(c, x, top, swing=0.0, hit=0.0):
    d = c.d
    ang = swing
    px, py = x, top
    bx = px + math.sin(ang) * 160; by = py + math.cos(ang) * 160
    d.line([(px, TOP), (px, py)], fill=(120, 120, 120), width=5)
    d.line([(px, py), (bx, by)], fill=(120, 120, 120), width=5)
    cx, cy = bx + math.sin(ang) * 150, by + math.cos(ang) * 150
    poly = []
    for k in range(4):
        pass
    d.rounded_rectangle([cx - 70, by, cx + 70, by + 320], 40, fill=(180, 35, 35))
    d.rectangle([cx - 70, by + 50, cx + 70, by + 64], fill=(120, 20, 20))
    c.g.rounded_rectangle([cx - 70, by, cx + 70, by + 320], 40, fill=mul((150, 20, 20), 0.5 + hit))
    return (cx - 70, by + 120)

def calendar(c, lt, n_x):
    d = c.d
    x0, y0, cw, ch = (628, 300, 95, 92) if VERT else (560, 260, 115, 100)
    d.rectangle([x0 - 20, y0 - 90, x0 + 7 * cw + 20, y0 + 5 * ch + 20], fill=(232, 228, 220))
    d.rectangle([x0 - 20, y0 - 90, x0 + 7 * cw + 20, y0 - 20], fill=(180, 40, 40))
    d.text((x0 + 3.5 * cw, y0 - 55), "TAG 121 – 155", font=font(F_BOLD, 40), fill=(255, 255, 255), anchor="mm")
    for i in range(35):
        cx, cy = x0 + (i % 7) * cw, y0 + (i // 7) * ch
        d.rectangle([cx, cy, cx + cw, cy + ch], outline=(150, 145, 140), width=2)
        if i < n_x:
            d.line([(cx + 18, cy + 15), (cx + cw - 18, cy + ch - 15)], fill=RED, width=9)
            d.line([(cx + cw - 18, cy + 15), (cx + 18, cy + ch - 15)], fill=RED, width=9)

def mirror_frame(c, mx, my, rw, rh, cracked=0.0):
    d = c.d
    d.ellipse([mx - rw - 18, my - rh - 18, mx + rw + 18, my + rh + 18], fill=(70, 58, 46))
    d.line([(mx - 80, my + rh + 10), (mx - 120, 860)], fill=(70, 58, 46), width=14)
    d.line([(mx + 80, my + rh + 10), (mx + 120, 860)], fill=(70, 58, 46), width=14)

def mirror_glass(c, mx, my, rw, rh, draw_fn):
    sub = Ctx(Image.new("RGB", (W, H), (34, 40, 52)))
    draw_fn(sub)
    m = Image.new("L", (W, H), 0); ImageDraw.Draw(m).ellipse([mx - rw, my - rh, mx + rw, my + rh], fill=255)
    c.img.paste(sub.img, (0, 0), m)
    c.gimg.paste(Image.fromarray(np.maximum(np.asarray(c.gimg), np.asarray(Image.composite(sub.gimg, Image.new("RGB", (W, H)), m)))), (0, 0))

CRACKS = []
_r = np.random.default_rng(5)
for k in range(14):
    ang = k / 14 * 2 * math.pi + _r.uniform(-0.2, 0.2)
    pts = [(0, 0)]; rr = 0
    for j in range(5):
        rr += _r.uniform(40, 90)
        pts.append((math.cos(ang + _r.uniform(-0.25, 0.25)) * rr, math.sin(ang + _r.uniform(-0.25, 0.25)) * rr * 1.5))
    CRACKS.append(pts)

def cracks(c, cx, cy, amt):
    for pts in CRACKS:
        n = max(1, int(len(pts) * amt))
        P = [(cx + x, cy + y) for x, y in pts[:n + 1]]
        if len(P) > 1:
            c.d.line(P, fill=(230, 235, 245), width=3)
    for k in range(int(4 * amt)):
        rr = 40 + k * 55
        c.d.ellipse([cx - rr, cy - rr * 1.5, cx + rr, cy + rr * 1.5], outline=(200, 205, 215), width=2)

def stairs(c, cam):
    d = c.d
    step_w, step_h = 110, 60
    for i in range(-14, 30):
        x = 960 + i * step_w - cam * step_w
        y = 860 - i * step_h + cam * step_h
        if -200 < x < W + 200:
            d.rectangle([x, y, x + step_w, y + step_h], fill=(46, 44, 56))
            d.line([(x, y), (x + step_w, y)], fill=(110, 106, 130), width=5)
            if y + step_h < H:
                d.rectangle([x, y + step_h, x + step_w, H], fill=(26, 24, 32))

def mountains(c, lt):
    d = c.d
    def ridge(seed, base, amp, col):
        r = np.random.default_rng(seed)
        xs = np.linspace(-100, W + 100, 14); ys = base - r.random(14) * amp
        pts = [(float(x), float(y)) for x, y in zip(xs, ys)] + [(W + 100, BOT), (-100, BOT)]
        d.polygon(pts, fill=col)
    ridge(3, 760, 180, (150, 80, 90))
    ridge(4, 840, 150, (90, 50, 70))
    ridge(6, 930, 120, (45, 28, 44))
    d.polygon([(380, BOT), (700, 640), (760, 630), (1060, BOT)], fill=(22, 16, 24))

# ------------------------------------------------------------------ Szenen
def bedroom_alarm(c, lt, time_str, eyes, blink_alarm=True, dark=False, mouth=None):
    bedroom(c)
    blink = blink_alarm and int(lt * 4) % 2 == 1
    clock(c, 595, 650, time_str, True, blink)
    head_in_bed(c, eyes, mouth)
    blanket(c)

def S_intro(c, lt):
    a = window(lt, 0.2, 2.8, 0.5)
    text(c, W / 2, H / 2, "Jeder Tag begann gleich.", font(F_SEMI, 60), WHITE, a, role="mid")

def S_bed1(c, lt):
    # lt 0..11  (global 3..14)
    bedroom(c)
    if lt < 8:
        tstr = "5:00"
    elif lt < 10.2:
        tstr = "5:00"
    else:
        u = ease((lt - 10.2) / 1.6)
        mins = int(300 + u * (527 - 300))
        tstr = f"{mins // 60}:{mins % 60:02d}"
    ringing = 1.0 <= lt < 4.0
    blink = ringing and int(lt * 6) % 2 == 1
    clock(c, 595, 650, tstr, True, blink)
    if ringing:
        for k in range(3):
            rr = 60 + ((lt * 120 + k * 40) % 120)
            c.g.arc([595 - rr, 650 - rr, 595 + rr, 650 + rr], 200, 340, fill=mul(RED, 0.6), width=4)
    if lt < 1.0: eyes, mouth = "closed", None
    elif lt < 4.4: eyes, mouth = "tired", "frown"
    elif lt < 10: eyes, mouth = "closed", "smile"
    elif lt < 11.0 and tstr != "8:47": eyes, mouth = "closed", "smile"
    else: eyes, mouth = "wide", "o"
    if lt >= 9.95 and tstr == "8:47": eyes, mouth = "wide", "o"
    head_in_bed(c, eyes, mouth)
    # Arm zum Schlummerknopf
    if 3.0 <= lt < 4.8:
        u = ease((lt - 3.0) / 0.9) if lt < 4.1 else 1 - ease((lt - 4.1) / 0.7)
        sh = (880, 690)
        hand = lerp2((900, 700), (600, 612), u)
        el = lerp2((860, 730), (740, 600), u)
        limb(c.d, sh, el, WHITE, 17); limb(c.d, el, hand, WHITE, 17)
    blanket(c)
    if 5.0 <= lt < 10.2:
        for k in range(3):
            ph = (lt * 0.6 + k / 3) % 1
            zx = 860 + ph * 120 + 20 * math.sin(ph * 6); zy = 600 - ph * 160
            text(c, zx, zy, "z", font(F_BOLD, int(30 + 30 * ph)), (200, 200, 220), 1 - ph, world=True)
    redsay(c, lt, 5.0, 8.2, "nur noch 5 Minuten …", 1010, 540)
    redsay(c, lt, 10.1, 11.0, "schon wieder.", 1010, 540, 58)
    if 8.2 <= lt < 10.2:  # Zeitraffer-Effekt
        c.flash = 0.0

def S_couch(c, lt):
    # global 14..22, lt 0..8
    couch(c)
    rise = ease((lt - 0.8) / 1.6)
    demon(c, 1180, 860 - 520 * rise + 140, 0.85, a=rise, eyes="droop", clip_y=700)
    couch_front(c)
    J = sit_front(960, 740, 1.0, 0.7, "phone")
    hero(c, J, "tired", "frown", 0.0)
    phone_glow(c, J)
    daylabel(c, lt, "TAG 1")
    redsay(c, lt, 2.0, 4.6, "lass das Training ausfallen.", 1250, 300)
    redsay(c, lt, 5.0, 7.6, "morgen.", 1250, 300, 64)

def couch_front(c, x=960):
    d = c.d
    d.rounded_rectangle([x - 380, 680, x - 300, 840], 30, fill=(80, 50, 56))
    d.rounded_rectangle([x + 300, 680, x + 380, 840], 30, fill=(80, 50, 56))

def S_desk(c, lt):
    # global 22..30
    rise = ease((lt - 0.6) / 2.0)
    demon(c, 800, 900 - 560 * rise, 1.0, a=rise)
    desk(c)
    J = slumped_desk(820 - 60, 760, 700)
    hero(c, J, "closed", None, 1.0)
    daylabel(c, lt, "TAG 25" if lt < 1.2 else "TAG 47")
    redsay(c, lt, 2.0, 4.2, "du bist müde.", 1100, 330, 58)
    redsay(c, lt, 4.5, 7.6, "wozu überhaupt?", 1100, 330, 58)

MONTAGE1 = [  # (tag, art, uhr)
    ("TAG 88", "bed", "5:00"), ("TAG 112", "couch", None), ("TAG 150", "bedsleep", "7:26"),
    ("TAG 203", "bed", "5:00"), ("TAG 260", "fridge", None), ("TAG 301", "couch", None),
    ("TAG 340", "bed", "5:00"), ("TAG 365", "bedwide", "2:14"),
]

def S_montage1(c, lt):
    # global 30..40, 10 s / 8 Shots
    i = min(7, int(lt / 1.25)); u = lt - i * 1.25
    tag, kind, tm = MONTAGE1[i]
    c.zoom = 1.0 + 0.03 * u
    if kind in ("bed", "bedsleep", "bedwide"):
        bedroom(c)
        clock(c, 595, 650, tm, True, kind == "bed" and int(u * 6) % 2 == 1)
        eyes = {"bed": "tired", "bedsleep": "closed", "bedwide": "wide"}[kind]
        head_in_bed(c, eyes, "frown" if kind != "bedsleep" else None)
        blanket(c)
    elif kind == "couch":
        couch(c); couch_front(c)
        J = sit_front(960, 740, 1.0, 0.9, "phone")
        hero(c, J, "tired", "frown"); phone_glow(c, J)
    elif kind == "fridge":
        fridge(c)
        J = stand(880, 860, slump=0.6, dir=1)
        J["rel"] = (J["neck"][0] + 60, J["neck"][1] + 50); J["rha"] = (1100, J["neck"][1] + 30)
        hero(c, J, "tired", "frown", look=0.8)
    text(c, 150, TOP + 70, tag, font(F_BLACK, 58), WHITE, 1.0, anchor="lm", role="day")
    c.fade = 0.35 + 0.65 * clamp(u / 0.12)

def S_mirror(c, lt):
    # global 40..50
    mx, my, rw, rh = 1150, 520, 200, 300
    crack = ease((lt - 3.3) / 0.5)
    mirror_frame(c, mx, my, rw, rh)
    def refl(sub):
        dust(sub, lt, (mx - rw, my - rh, mx + rw, my + rh), 0.3)
        demon(sub, mx, my - 220, 1.0, a=1.0, eyes="round", smile=True)
        if crack > 0: cracks(sub, mx + 40, my - 60, crack)
    mirror_glass(c, mx, my, rw, rh, refl)
    J = stand(700, 860, slump=1.0, dir=1)
    hero(c, J, "sad", "frown", look=0.9)
    if 3.3 <= lt < 3.5: c.flash = 0.5
    c.zoom = 1.0 + 0.04 * ease(lt / 10)
    if lt >= 3.3:
        c.shake = (math.sin(lt * 90) * 8 * clamp(1 - (lt - 3.3) / 0.4), 0)
    al = window(lt, 4.0, 9.3, 0.25)
    text(c, 560, 360, "du bist faul", font(F_BLACK, 110), RED, al, glow=True)
    redsay(c, lt, 7.0, 9.6, "du wirst dich nie ändern.", 560, 460, 48)

def S_void(c, lt):
    # global 50..60
    d = c.d
    cx = 960
    d.polygon([(cx - 60, TOP), (cx + 60, TOP), (cx + 330, 900), (cx - 330, 900)], fill=(38, 38, 44))
    c.g.polygon([(cx - 60, TOP), (cx + 60, TOP), (cx + 260, 900), (cx - 260, 900)], fill=(25, 25, 30))
    d.ellipse([cx - 330, 870, cx + 330, 930], fill=(60, 60, 68))
    dust(c, lt, (cx - 300, TOP, cx + 300, 900), 0.8)
    up = ease((lt - 8.0) / 1.0)
    J = curled(cx - 20, 900, up)
    hero(c, J, "angry" if up > 0.5 else "sad", "flat" if up > 0.5 else "frown", look=0.6)
    c.zoom = 1.0 + 0.06 * ease(lt / 10)
    c.zc = (W / 2, 760)
    caption(c, lt, 0.3, 2.5, "Er glaubte es.", y=H / 2 - 260)
    caption(c, lt, 2.8, 4.6, "Tag für Tag.", y=H / 2 - 260)
    caption(c, lt, 5.0, 9.8, "Aber faul ist nicht, wer du bist.\nEs ist, was du wiederholst.", y=H / 2 - 260)

def S_clock(c, lt):
    # global 60..67 Nahaufnahme Wecker
    tstr = "4:59" if lt < 2.0 else "5:00"
    clock(c, 960, 580, tstr, True, lt >= 2.0 and lt < 5.0 and int(lt * 6) % 2 == 1, scale=4.0)
    if 2.0 <= lt < 5.0:
        for k in range(3):
            rr = 330 + ((lt * 200 + k * 60) % 180)
            c.g.arc([960 - rr, 580 - rr, 960 + rr, 580 + rr], 200, 340, fill=mul(RED, 0.5), width=6)
    if lt >= 4.3:
        u = ease((lt - 4.3) / 0.35)
        hand_y = -200 + (460 + 200) * u
        limb(c.d, (1500, -200), (1050, hand_y - 60), WHITE, 70)
        c.d.ellipse([960 - 110, hand_y - 120, 960 + 150, hand_y + 30], fill=WHITE)
        if 4.65 <= lt < 4.8:
            c.flash = 0.3
        if lt >= 4.65:
            c.shake = (math.sin(lt * 120) * 14 * clamp(1 - (lt - 4.65) / 0.4), math.cos(lt * 110) * 10 * clamp(1 - (lt - 4.65) / 0.4))

def S_rise(c, lt):
    # global 67..72
    bedroom(c, moon=True)
    clock(c, 595, 650, "5:00", False)
    blanket(c, 700)
    u = ease((lt - 2.4) / 0.8)
    A = sit_front(1020, 760, 1.0, 0.0, "knees")
    B = stand(1020, 860, 0.0)
    J = lerpJ(A, B, u)
    hero(c, J, "angry", "grit")
    c.zoom = 1.0 + 0.05 * ease(lt / 5)
    c.zc = (1020, 560)
    al = fadein(lt, 2.0, 0.3)
    text(c, 560, H / 2 - 60, "TAG 1.", font(F_BLACK, 130), WHITE, al)

def S_run(c, lt):
    # global 72..80
    city(c, lt, 520)
    stumble = 4.0 <= lt < 5.6
    if stumble:
        u = (lt - 4.0) / 1.6
        J = run(820, 860, lt * 6, 1, 1.0, amp=0.35, lean=1.6)
        J = {k: (x, y + 30 * math.sin(math.pi * u)) for k, (x, y) in J.items()}
        hero(c, J, "closed", "o", look=0.8, band=True, t=lt)
        for k in range(3):
            text(c, J["head"][0] + 60 + k * 10, J["head"][1] - 40 - k * 20, "~", font(F_BOLD, 30), (200, 200, 220), 0.6, world=True)
    else:
        sp = 11 if lt < 4 else 15
        J = run(860, 860, lt * sp, 1, 1.0, lean=1.0 if lt < 4 else 1.5)
        hero(c, J, "angry", "grit" if lt > 5.6 else "flat", look=0.8, band=True, t=lt)
        if lt > 5.6:
            for k in range(6):
                y = 500 + k * 55; x = 700 - ((lt * 900 + k * 130) % 300)
                c.d.line([(x, y), (x - 90, y)], fill=(170, 170, 180), width=3)
    daylabel(c, lt, "TAG 3")

def S_push(c, lt):
    # global 80..87
    d = c.d
    d.rectangle([0, 860, W, BOT], fill=(24, 22, 26))
    reps = [(2.6, 1), (3.6, 3), (4.6, 5)]
    if lt < 2.4:
        p = 0.15 + 0.25 * abs(math.sin(lt * 2))
    else:
        p = 0.5 - 0.5 * math.cos((lt - 2.4) * 2 * math.pi / 1.0)
    J = pushup(900, 860, p)
    hero(c, J, "angry", "grit", look=1.0, band=True, t=lt)
    daylabel(c, lt, "TAG 12")
    redsay(c, lt, 0.4, 2.4, "hab ich doch gesagt.", 1000, 430, 58)
    cur = None
    for tt, n in reps:
        if lt >= tt: cur = (tt, n)
    if cur:
        a = window(lt, cur[0], cur[0] + 0.95, 0.12)
        s = 1 + 0.4 * (1 - ease((lt - cur[0]) / 0.25))
        text(c, 1000, 430, str(cur[1]), font(F_BLACK, int(130 * s)), WHITE, a)
    if lt >= 5.6:
        text(c, 1000, 430, "5", font(F_BLACK, 130), WHITE, window(lt, 5.6, 7.0))

BAG_WORDS = [("du bist faul", 0.4), ("gib auf.", 3.4), ("keinen interessiert's.", 6.4), ("es funktioniert nicht.", 9.4)]
SHARDS = np.random.default_rng(9).random((40, 4))

def S_bag(c, lt):
    # global 87..100
    d = c.d
    d.rectangle([0, 860, W, BOT], fill=(18, 14, 16))
    # Schlagrhythmus: alle 0.5 s, schnell
    ph = (lt * 2.4) % 1.0
    e = clamp(math.sin(ph * math.pi) * 1.4)
    hit = clamp(1 - abs(ph - 0.5) * 6)
    swing = 0.06 * math.sin(lt * 2.4 * 2 * math.pi - 1.0)
    bag(c, 1140, 300, swing, hit * 0.4)
    J = punch(880, 860, e)
    hero(c, J, "angry", "grit", look=1.0, band=True, t=lt)
    if hit > 0.6:
        hx, hy = J["rha"]
        for k in range(6):
            a = k / 6 * 2 * math.pi
            c.d.line([(hx + 30 * math.cos(a), hy + 30 * math.sin(a)), (hx + 60 * math.cos(a), hy + 60 * math.sin(a))], fill=WHITE, width=4)
    daylabel(c, lt, "TAG 64")
    for w, t0 in BAG_WORDS:
        brk = t0 + 2.2
        if t0 <= lt < brk:
            redsay(c, lt, t0, brk + 0.1, w, 1180, 260, 62)
        elif brk <= lt < brk + 0.7:
            u = (lt - brk) / 0.7
            for sx, sy, sv, sr in SHARDS:
                x = 1180 + (sx - 0.5) * 500 + (sx - 0.5) * 900 * u
                y = 260 + (sy - 0.5) * 60 + (-300 * sv + 900 * u) * u
                r = 6 + 10 * sr
                col = mul(RED, 1 - u)
                c.d.polygon([(x, y - r), (x + r, y + r * 0.6), (x - r * 0.8, y + r)], fill=col)
                c.g.polygon([(x, y - r), (x + r, y + r * 0.6), (x - r * 0.8, y + r)], fill=mul(col, 0.7))
            if u < 0.12: c.flash = 0.25

MONTAGE2 = ["TAG 90", "TAG 105", "TAG 121", "TAG 138", "TAG 150", "TAG 164", "TAG 177", "TAG 190"]

def S_montage2(c, lt):
    # global 100..109.5  (8 Shots a 1.1875 s)
    L = 9.5 / 8
    i = min(7, int(lt / L)); u = lt - i * L
    c.zoom = 1.0 + 0.04 * u
    if i == 0:
        bedroom(c); clock(c, 595, 650, "4:58", False)
        head_in_bed(c, "angry", "flat"); blanket(c)
    elif i == 1:
        city(c, lt, 600, rain=True, lights=False)
        J = run(900, 860, lt * 15, 1, lean=1.4); hero(c, J, "angry", "grit", 0.8, True, t=lt)
    elif i == 2:
        desk(c)
        J = sit_desk_up(760, 760, 700); hero(c, J, "open", "flat", 1.0, True, t=lt)
    elif i == 3:
        c.d.rectangle([0, 860, W, BOT], fill=(24, 22, 26))
        p = 0.5 - 0.5 * math.cos(u * 2 * math.pi * 2.5)
        hero(c, pushup(900, 860, p), "angry", "grit", 1.0, True, t=lt)
    elif i == 4:
        calendar(c, lt, int(8 + 27 * ease(u / (L * 0.9))))
    elif i == 5:
        c.d.rectangle([0, 860, W, BOT], fill=(18, 14, 16))
        ph = (lt * 3.5) % 1.0; e = clamp(math.sin(ph * math.pi) * 1.4)
        bag(c, 1140, 300, 0.08 * math.sin(lt * 7), 0.7)
        J = punch(880, 860, e); hero(c, J, "angry", "grit", 1.0, True, t=lt)
        c.g.ellipse([J["rha"][0] - 90, J["rha"][1] - 90, J["rha"][0] + 90, J["rha"][1] + 90], fill=(140, 110, 40))
    elif i == 6:
        city(c, lt, 700, dawn=True, lights=False)
        c.g.ellipse([1300, 600, 1700, 1000], fill=(160, 90, 30))
        J = run(900, 860, lt * 16, 1, lean=1.5); hero(c, J, "angry", "smile", 0.8, True, t=lt)
    else:
        mx, my, rw, rh = 1150, 520, 200, 300
        mirror_frame(c, mx, my, rw, rh)
        def refl(sub):
            Jr = stand(mx, my + 360, 0.0)
            hero(sub, Jr, "happy", "smile", -0.6, True, t=lt)
        mirror_glass(c, mx, my, rw, rh, refl)
        hero(c, stand(700, 860, 0.0, dir=1), "open", "smile", 0.9, True, t=lt)
    text(c, 150, TOP + 70, MONTAGE2[i], font(F_BLACK, 58), WHITE, 1.0, anchor="lm", role="day")
    c.fade = 0.35 + 0.65 * clamp(u / 0.1)

def S_stairs(c, lt):
    # global 109.5..124.5 (15 s)
    if lt < 10.5:
        cam = lt * 0.9
    elif lt < 11.7:
        cam = 10.5 * 0.9 + (lt - 10.5) * 2.2
    else:
        cam = 10.5 * 0.9 + 1.2 * 2.2 + (lt - 11.7) * 1.0
    stairs(c, cam % 1.0)
    hx = 960 + 40
    step = (cam % 1.0)
    gy = 860 - 60 * 0 - 8
    # Daemon steigt herab (ab 6.5) und steht oben auf der Treppe
    dem_a = 0.0
    if 6.5 <= lt < 11.85:
        dem_a = ease((lt - 6.5) / 1.2)
        dx = 1380 - 120 * ease((lt - 6.5) / 2.0)
        demon(c, dx, 860 - 6 * 60 - 470 * 1.5 + 80, 1.5, a=dem_a, eyes="droop")
    if lt < 10.5:
        J = run(hx, gy + 60 * (step - 0.5) * 0.3, lt * 7, 1, amp=0.7, lean=0.8)
        hero(c, J, "angry", "flat", 0.8, True, t=lt)
    elif lt < 11.6:
        J = run(hx, gy, lt * 18, 1, lean=1.7)
        hero(c, J, "angry", "grit", 0.8, True, t=lt)
        for k in range(8):
            y = 420 + k * 50; x = hx - 120 - ((lt * 1400 + k * 150) % 400)
            c.d.line([(x, y), (x - 140, y)], fill=(255, 210, 80), width=4)
            c.g.line([(x, y), (x - 140, y)], fill=(150, 110, 30), width=8)
    elif lt < 12.4:
        u = ease((lt - 11.6) / 0.4)
        J = jump_punch(hx + 120 * u, 660 - 120 * math.sin(math.pi * min(1, (lt - 11.6) / 0.8)))
        hero(c, J, "angry", "grit", 0.8, True, t=lt)
        fx, fy = J["rha"]
        c.g.ellipse([fx - 80, fy - 80, fx + 80, fy + 80], fill=(200, 160, 60))
    else:
        J = run(hx, gy, lt * 8, 1, amp=0.7, lean=0.8)
        hero(c, J, "open", "smile", 0.8, True, t=lt)
    # Explosion
    if 11.85 <= lt < 14.5:
        u = min(0.999, (lt - 11.85) / 2.6)
        cx, cy = 1260, 330
        for sx, sy, sv, sr in SHARDS:
            ang = sx * 2 * math.pi; sp = 300 + 900 * sv
            x = cx + math.cos(ang) * sp * u; y = cy + math.sin(ang) * sp * u + 300 * u * u
            r = (6 + 18 * sr) * (1 - u)
            col = mul((255, 70 + int(120 * sr), 40), 1 - u)
            c.d.ellipse([x - r, y - r, x + r, y + r], fill=col)
            c.g.ellipse([x - r * 2, y - r * 2, x + r * 2, y + r * 2], fill=mul(col, 0.6))
        if u < 0.04: c.flash = 0.6
        c.shake = (math.sin(lt * 100) * 18 * clamp(1 - u * 4), math.cos(lt * 90) * 12 * clamp(1 - u * 4))
    caption(c, lt, 0.5, 4.0, "Motivation bringt dich zum Start.", y=TOP + 90)
    caption(c, lt, 4.4, 7.8, "Disziplin hält dich am Laufen.", y=TOP + 90)
    redsay(c, lt, 8.4, 10.6, "du schaffst das nicht.", 640, TOP + 110, 60)

def S_summit(c, lt):
    # global 124.5..137
    mountains(c, lt)
    J = stand(730, 640, 0.0)
    c.zoom = 1.08 - 0.08 * ease(lt / 12.5)
    c.zc = (900, 600)
    hero(c, J, "open", "smile", 0.4, True, s=1.0, t=lt)
    caption(c, lt, 1.5, 5.0, "Niemand kommt, um dich zu retten.", y=TOP + 100)
    caption(c, lt, 5.5, 9.8, "Also rette dich selbst.", y=TOP + 100, col=WHITE)

def S_morning(c, lt):
    # global 137..145
    bedroom(c, sunrise=True)
    clock(c, 595, 650, "4:59", False)
    # kleiner Daemon in der Ecke
    demon(c, 1360 if VERT else 1720, 760, 0.22, a=0.9, eyes="round")
    blanket(c, 700)
    if lt < 2.2:
        J = sit_front(1020, 760, 1.0, 0.0, "knees")
    elif lt < 3.0:
        J = lerpJ(sit_front(1020, 760, 1.0, 0.0, "knees"), stand(1020, 860), ease((lt - 2.2) / 0.8))
    else:
        x = 1020 - (lt - 3.0) * 160
        J = run(x, 860, lt * 6, -1, amp=0.45, lean=0.4)
    hero(c, J, "open", "smile", -0.7 if lt > 3 else 0.0, True, t=lt)
    if lt > 6.3:
        c.fade = clamp(1 - (lt - 6.3) / 1.0) + 0.0

def S_end(c, lt):
    # global 145..159
    dust(c, lt, None, 0.6)
    word = "DISZIPLIN"
    n = int(clamp((lt - 0.5) / 2.0) * len(word) + 0.001)
    f = font(F_BLACK, 100 if VERT else 170)
    full_w = c.d.textlength(word, font=f)
    x0 = W / 2 - full_w / 2
    c.d.text((x0, H / 2 - 120), word[:n], font=f, fill=WHITE, anchor="lm")
    u = ease((lt - 2.6) / 1.0)
    if u > 0:
        c.d.rectangle([x0, H / 2 - 20, x0 + full_w * u, H / 2 - 6], fill=RED)
        c.g.rectangle([x0, H / 2 - 24, x0 + full_w * u, H / 2 - 2], fill=mul(RED, 0.8))
    if VERT:
        text(c, W / 2, H / 2 + 60, "Tag eins oder\neines Tages.", font(F_SEMI, 44), WHITE, fadein(lt, 4.5, 0.6), world=True, spacing=8)
        text(c, W / 2, H / 2 + 170, "Du entscheidest.", font(F_BLACK, 50), RED, fadein(lt, 6.5, 0.4), glow=True, world=True)
    else:
        text(c, W / 2, H / 2 + 80, "Tag eins oder eines Tages.", font(F_SEMI, 56), WHITE, fadein(lt, 4.5, 0.6))
        text(c, W / 2, H / 2 + 170, "Du entscheidest.", font(F_BLACK, 64), RED, fadein(lt, 6.5, 0.4), glow=True)
    c.fade = clamp((DUR - 145 - lt) / 1.8)

SCENES = [
    (0.0, 3.0, "black", S_intro),
    (3.0, 14.0, "bedroom", S_bed1),
    (14.0, 22.0, "room", S_couch),
    (22.0, 30.0, "room", S_desk),
    (30.0, 40.0, None, S_montage1),
    (40.0, 50.0, "room", S_mirror),
    (50.0, 60.0, "void", S_void),
    (60.0, 67.0, "black", S_clock),
    (67.0, 72.0, "bedroom", S_rise),
    (72.0, 80.0, "city", S_run),
    (80.0, 87.0, "gym", S_push),
    (87.0, 100.0, "gym", S_bag),
    (100.0, 109.5, None, S_montage2),
    (109.5, 124.5, "stairs", S_stairs),
    (124.5, 137.0, "summit", S_summit),
    (137.0, 145.0, "sunrise_room", S_morning),
    (145.0, 159.0, "black", S_end),
]
M1_BG = {"bed": "bedroom", "bedsleep": "bedroom", "bedwide": "bedroom", "couch": "room", "fridge": "room"}
M2_BG = ["bedroom", "rain_city", "room", "gym", "black", "gym", "dawn_city", "room"]

def glow_arr(img, rad=10, scale=4):
    small = img.resize((W // scale, H // scale), Image.BILINEAR).filter(ImageFilter.GaussianBlur(rad))
    return np.asarray(small.resize((W, H), Image.BILINEAR), np.float32)

def render(t):
    TIRED[0] = t < 69.4
    for a, b, bgn, fn in SCENES:
        if a <= t < b or (fn is S_end and t >= a):
            lt = t - a
            if fn is S_montage1:
                i = min(7, int(lt / 1.25)); bgn = M1_BG[MONTAGE1[i][1]]
            if fn is S_montage2:
                i = min(7, int(lt / (9.5 / 8))); bgn = M2_BG[i]
            c = Ctx(bg(bgn))
            c.fade = 1.0
            fn(c, lt)
            # Szenen-Uebergang: kurze Blende
            if fn not in (S_montage1, S_montage2):
                c.fade = min(c.fade, clamp(lt / 0.35), clamp((b - a - lt) / 0.2) if fn is not S_end else 1.0)
            break
    out = np.asarray(c.img, np.float32)
    gl = glow_arr(c.gimg, 9)
    out = out + gl * 1.4 + glow_arr(c.img, 14, 8) * 0.12
    if c.flash > 0:
        out = out + 255 * c.flash
    out = np.clip(out * c.fade, 0, 255).astype(np.uint8)
    img = Image.fromarray(out)
    if c.zoom != 1.0 or c.shake != (0, 0):
        z = c.zoom
        cw, ch = W / z, H / z
        zx, zy = c.zc
        x0 = clamp(zx - cw / 2 - c.shake[0], 0, W - cw); y0 = clamp(zy - ch / 2 - c.shake[1], 0, H - ch)
        if z == 1.0:
            img = img.transform((W, H), Image.AFFINE, (1, 0, -c.shake[0], 0, 1, -c.shake[1]))
        else:
            img = img.resize((W, H), Image.BILINEAR, box=(x0, y0, x0 + cw, y0 + ch))
    out = np.array(img)
    if VERT:
        return vertical(out, c, fn, lt, b - a)
    out[:BAR] = 0; out[H - BAR:] = 0
    return out

# ------------------------------------------------------------------ Hochformat
CROP_W = 720            # Ausschnittbreite aus dem 1920x1080-Bild (volle Hoehe)
PIC_Y = 150             # Bild liegt bei y=150..1770 im 1080x1920-Frame

def focus_x(fn, lt):
    if fn is S_bed1: return 860
    if fn is S_couch: return 1040
    if fn is S_desk: return 930
    if fn is S_montage1:
        k = MONTAGE1[min(7, int(lt / 1.25))][1]
        return {"couch": 960, "fridge": 1080}.get(k, 860)
    if fn is S_mirror: return 1000
    if fn is S_void: return 940
    if fn is S_rise: return 1020
    if fn is S_run: return 900
    if fn is S_push: return 880
    if fn is S_bag: return 1030
    if fn is S_montage2:
        return [860, 900, 930, 880, 960, 1030, 900, 1000][min(7, int(lt / (9.5 / 8)))]
    if fn is S_stairs: return 1120
    if fn is S_summit: return 780
    if fn is S_morning:
        hx = 1020 - max(0.0, lt - 3.0) * 160
        return max(640, min(1060, hx + 40))
    return 960

def wrap(d, s, f, maxw):
    lines = []
    for para in s.split("\n"):
        cur = ""
        for w_ in para.split(" "):
            t = (cur + " " + w_).strip()
            if cur and d.textlength(t, font=f) > maxw:
                lines.append(cur); cur = w_
            else:
                cur = t
        lines.append(cur)
    return "\n".join(lines)

V_ROLE = {  # role -> (x, y, anchor, skalierung)
    "day": (60, PIC_Y + 90, "lm", 1.2),
    "cap": (VW / 2, PIC_Y + 190, "mm", 1.25),
    "big": (VW / 2, PIC_Y + 190, "mm", 0.85),
    "red": (VW / 2, 1610, "mm", 1.35),
    "mid": (VW / 2, VH / 2, "mm", 1.2),
}

def vertical(out, c, fn, lt, sdur):
    fx = focus_x(fn, lt)
    x0 = int(max(0, min(W - CROP_W, fx - CROP_W / 2)))
    pic = Image.fromarray(out).crop((x0, 0, x0 + CROP_W, H)).resize((VW, int(H * VW / CROP_W)), Image.LANCZOS)
    canvas = Image.new("RGB", (VW, VH))
    canvas.paste(pic, (0, PIC_Y))
    if not c.texts:
        return np.array(canvas)
    fade = c.fade
    glo = Image.new("RGB", (VW, VH)); dg = ImageDraw.Draw(glo)
    txt = Image.new("RGBA", (VW, VH), (0, 0, 0, 0)); dt = ImageDraw.Draw(txt)
    for role, s, f, col, a, gl in c.texts:
        x, y, anc, sc = V_ROLE.get(role, V_ROLE["big"])
        ff = font(f.path, max(20, int(f.size * sc)))
        if role != "day":
            s = wrap(dt, s, ff, VW - 120)
        aa = a * fade
        colA = mul(col, aa)
        al = "left" if anc == "lm" else "center"
        # dunkler Schatten fuer Lesbarkeit
        dt.multiline_text((x + 3, y + 4), s, font=ff, fill=(0, 0, 0, int(200 * aa)), anchor=anc, align=al, spacing=12)
        dt.multiline_text((x, y), s, font=ff, fill=colA + (255,), anchor=anc, align=al, spacing=12)
        if gl:
            dg.multiline_text((x, y), s, font=ff, fill=mul(col, 0.8 * aa), anchor=anc, align=al, spacing=12)
    base = np.asarray(canvas, np.float32)
    small = glo.resize((VW // 4, VH // 4), Image.BILINEAR).filter(ImageFilter.GaussianBlur(9))
    base = base + np.asarray(small.resize((VW, VH), Image.BILINEAR), np.float32) * 1.4
    canvas = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8))
    canvas.paste(txt, (0, 0), txt)
    return np.array(canvas)

if __name__ == "__main__":
    if sys.argv[1] == "still":
        for ts in sys.argv[2:]:
            Image.fromarray(render(float(ts))).save(f"still_{ts}.png")
        sys.exit()
    a, b = int(sys.argv[1]), int(sys.argv[2])
    o = sys.stdout.buffer
    for i in range(a, b):
        o.write(render(i / FPS).tobytes())
        if i % 300 == 0:
            print(f"frame {i}", file=sys.stderr)
