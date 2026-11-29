"""LUST ZERSTÖRT DICH – deutsche Fassung (Einstellung für Einstellung nach dem Original
von Day One Films, mit Erlaubnis), im Stil von disziplin-kurzfilm. 1920x1080, 30 fps, 200 s.
Aufruf: python3 film.py <start_frame> <end_frame>  -> rohe RGB-Frames auf stdout
        python3 film.py still t1 t2 ...         -> still_<t>.png
VERT=1 -> Hochformat 1080x1920."""
import math, os, sys, importlib.util
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "disziplin-kurzfilm", "src"))
import film as F
_spec = importlib.util.spec_from_file_location("nnv", os.path.join(HERE, "..", "..", "nur-noch-ein-video", "src", "film.py"))
NV = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(NV)
from film import (W, H, FPS, TOP, BOT, BAR, WHITE, RED, DARK, F_BLACK, F_BOLD, F_SEMI, F_MONO,
                  font, clamp, ease, fadein, window, mul, lerp2, Ctx, bg, limb, hero, stand, run,
                  sit_front, lerpJ, demon, text, caption, redsay, clock, bedroom, blanket,
                  head_in_bed, phone_glow, city, dust)
big_phone, thumbs, feed, bubble = NV.big_phone, NV.thumbs, NV.feed, NV.bubble

DUR = 200.0
F.DUR = DUR
VERT = F.VERT
ORANGE = (255, 140, 40)
GRAYF = (165, 168, 178)        # Freunde
YELLOW, BLUEH, BROWN = (240, 200, 40), (60, 120, 220), (110, 70, 40)

# ------------------------------------------------------------------ Hintergruende
def _bg(name, arr):
    F.BG[name] = F.vignette(arr, 0.45).astype(np.uint8)
_bg("dusk", F.grad((70, 60, 120), (250, 150, 90)))
_bg("court_night", F.grad((10, 12, 28), (30, 30, 50)))
a = F.grad((70, 82, 92), (50, 58, 66)); a[860:] = (88, 80, 70); _bg("hall", a)
a = F.grad((62, 70, 64), (44, 50, 46)); a[860:] = (70, 60, 52); _bg("class", a)
_bg("street", F.grad((8, 10, 24), (24, 22, 40)))

# ------------------------------------------------------------------ Figuren-Extras
def hat(c, J, col, kind="cap", s=1.0, look=0.0):
    hx, hy = J["head"]; r = 38 * s
    if kind == "cap":
        c.d.chord([hx - r, hy - r - 2, hx + r, hy + r * 0.3], 180, 360, fill=col)
        d = 1 if look >= 0 else -1
        c.d.polygon([(hx + d * r * 0.2, hy - r * 0.35), (hx + d * r * 1.55, hy - r * 0.25), (hx + d * r * 1.4, hy - r * 0.05), (hx, hy - r * 0.1)], fill=mul(col, 0.8))
    elif kind == "beanie":
        c.d.chord([hx - r, hy - r - 6, hx + r, hy + r * 0.2], 180, 360, fill=col)
        c.d.rectangle([hx - r, hy - r * 0.42, hx + r, hy - r * 0.2], fill=mul(col, 0.8))
    elif kind == "hair":
        c.d.chord([hx - r - 3, hy - r - 6, hx + r + 3, hy + r * 0.1], 170, 370, fill=col)
        c.d.polygon([(hx - r * 0.9, hy - r * 0.6), (hx - r * 0.3, hy - r * 1.25), (hx + r * 0.6, hy - r * 0.9)], fill=col)

def friend(c, J, kind, eyes="open", mouth="smile", look=0.0):
    hero(c, J, eyes, mouth, look, col=GRAYF)
    col, k = {"tim": (YELLOW, "cap"), "ben": (BLUEH, "beanie"), "lena": (BROWN, "hair"), "teacher": ((80, 80, 80), "hair")}[kind]
    hat(c, J, col, k, look=look)

def arms_up(J, u, x_off=10):
    n = J["neck"]
    top = (n[0] + x_off, n[1] - 120)
    J["lel"] = lerp2(J["lel"], (n[0] - 30, n[1] - 50), u); J["rel"] = lerp2(J["rel"], (n[0] + 40, n[1] - 50), u)
    J["lha"] = lerp2(J["lha"], (top[0] - 15, top[1]), u); J["rha"] = lerp2(J["rha"], (top[0] + 15, top[1]), u)
    return J

def arm_to(J, side, p, u):
    n = J["neck"]
    J[side + "el"] = lerp2(J[side + "el"], ((n[0] + p[0]) / 2, (n[1] + p[1]) / 2 + 20), u)
    J[side + "ha"] = lerp2(J[side + "ha"], p, u)
    return J

def ball(c, x, y, r=22):
    c.d.ellipse([x - r, y - r, x + r, y + r], fill=(225, 110, 40))
    c.d.arc([x - r, y - r, x + r, y + r], 0, 360, fill=(90, 40, 10), width=2)
    c.d.line([(x - r, y), (x + r, y)], fill=(90, 40, 10), width=2)
    c.d.arc([x - r * 0.6, y - r, x + r * 0.6, y + r], 90, 270, fill=(90, 40, 10), width=2)

def say(c, J, s, lt, a, b, col=WHITE, dy=-80):
    al = window(lt, a, b, 0.15)
    if al <= 0: return
    hx, hy = J["head"]
    f = font(F_SEMI, 34)
    tw = c.d.textlength(s, font=f)
    x0, y0 = hx - tw / 2 - 18, hy + dy - 28
    c.d.rounded_rectangle([x0, y0, x0 + tw + 36, y0 + 54], 18, fill=mul((245, 245, 245), al))
    c.d.polygon([(hx - 8, y0 + 54), (hx + 8, y0 + 54), (hx, y0 + 68)], fill=mul((245, 245, 245), al))
    c.d.text((hx, y0 + 27), s, font=f, fill=mul((20, 20, 26), al), anchor="mm")

def nar(c, lt, a, b, s, size=54):
    pass  # Erzaehltext kommt jetzt als animierte Untertitel aus captions.json (siehe draw_caps)

# ------------------------------------------------------------------ animierte Untertitel (Erzaehler)
import json
from PIL import ImageFilter, ImageFont
_CAPF = os.path.join(HERE, "captions.json")
CAPS = json.load(open(_CAPF))["words"] if os.path.exists(_CAPF) and not os.environ.get("NOCAPS") else []
F_CAP = "/usr/share/fonts/opentype/inter/InterDisplay-Black.otf"
GROUPS = {}
for _w in CAPS:
    GROUPS.setdefault((_w["line"], _w["chunk"]), []).append(_w)
GLIST = sorted(GROUPS.values(), key=lambda g: g[0]["t"])
for _i, _g in enumerate(GLIST):
    nxt = GLIST[_i + 1][0]["t"] if _i + 1 < len(GLIST) else 1e9
    end = _g[-1]["end"] + 0.45
    _g[0]["show_until"] = min(end, nxt) if nxt - _g[-1]["end"] < 1.2 else end

def draw_caps(img, t, cx, cy, size):
    """1-3 Woerter, jedes ploppt beim Sprechen auf; Schluesselwort rot"""
    grp = None
    for g in GLIST:
        if g[0]["t"] - 0.02 <= t < g[0]["show_until"]:
            grp = g
    if grp is None: return img
    out_a = clamp((grp[0]["show_until"] - t) / 0.12)
    d = ImageDraw.Draw(img)
    maxw = img.size[0] - 80
    while True:
        f = ImageFont.truetype(F_CAP, size)
        gap = size * 0.28
        widths = [d.textlength(w["w"], font=f) for w in grp]
        total = sum(widths) + gap * (len(grp) - 1)
        if total <= maxw or size <= 40: break
        size = int(size * 0.94)
    x = cx - total / 2
    glow = Image.new("RGB", img.size); dg = ImageDraw.Draw(glow)
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0)); dl = ImageDraw.Draw(lay)
    for w, ww in zip(grp, widths):
        u = (t - w["t"]) / 0.14
        if u < 0:
            x += ww + gap; continue
        sc = 1.0 + 0.14 * (1 - ease(min(1, u))) if u < 1 else 1.0
        fs = ImageFont.truetype(F_CAP, max(8, int(size * sc)))
        col = RED if w["red"] else (255, 255, 255)
        a = int(255 * out_a * clamp(u * 2))
        px = x + ww / 2; py = cy - (1 - ease(min(1, u))) * size * 0.12
        dl.text((px, py), w["w"], font=fs, fill=col + (a,), anchor="mm", stroke_width=max(4, size // 11), stroke_fill=(0, 0, 0, a))
        if w["red"]:
            dg.text((px, py), w["w"], font=fs, fill=mul((200, 20, 20), out_a), anchor="mm")
        x += ww + gap
    base = np.asarray(img, np.float32)
    small = glow.resize((img.size[0] // 4, img.size[1] // 4), Image.BILINEAR).filter(ImageFilter.GaussianBlur(6))
    base = base + np.asarray(small.resize(img.size, Image.BILINEAR), np.float32) * 1.2
    img = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8))
    img.paste(lay, (0, 0), lay)
    return img

# ------------------------------------------------------------------ Orte
def court(c, night=False, lt=0.0):
    d = c.d
    # Haeuser / Baeume hinten
    for i, (x, w_, h_) in enumerate(((0, 300, 260), (320, 220, 200), (1200, 260, 240), (1500, 420, 300))):
        d.rectangle([x, 700 - h_, x + w_, 700], fill=(40, 34, 60) if not night else (14, 14, 26))
    # Zaun
    for x in range(0, W, 40):
        d.line([(x, 520), (x, 760)], fill=(70, 70, 86) if not night else (40, 40, 54), width=2)
    d.line([(0, 520), (W, 520)], fill=(90, 90, 104) if not night else (50, 50, 64), width=4)
    # Boden
    d.rectangle([0, 760, W, BOT], fill=(150, 90, 70) if not night else (40, 34, 40))
    d.line([(0, 860), (W, 860)], fill=(230, 220, 210) if not night else (100, 96, 100), width=4)
    d.arc([1100, 800, 1900, 960], 180, 360, fill=(230, 220, 210) if not night else (100, 96, 100), width=4)
    # Korb rechts
    d.rectangle([1700, 380, 1716, 860], fill=(90, 90, 96))
    d.line([(1708, 420), (1640, 420)], fill=(90, 90, 96), width=10)
    d.rectangle([1630, 330, 1646, 470], fill=(235, 235, 240))
    d.line([(1530, 440), (1630, 440)], fill=(230, 80, 40), width=7)
    for k in range(6):
        x = 1535 + k * 18
        d.line([(x, 444), (x + 6, 500)], fill=(230, 230, 230), width=2)
    # Laterne links
    d.line([(160, 860), (160, 360)], fill=(60, 60, 66), width=10)
    d.line([(160, 360), (230, 360)], fill=(60, 60, 66), width=10)
    c.g.ellipse([180, 330, 290, 400], fill=(200, 160, 70))
    d.ellipse([205, 352, 255, 378], fill=(255, 230, 160))
    if night:
        d.polygon([(230, 370), (80, 860), (400, 860)], fill=(60, 54, 50))

def park_bench(c, x=960, seat=760):
    d = c.d
    d.rectangle([x - 260, seat - 80, x + 260, seat - 62], fill=(110, 76, 50))
    d.rectangle([x - 260, seat - 50, x + 260, seat - 32], fill=(110, 76, 50))
    d.rectangle([x - 270, seat + 6, x + 270, seat + 26], fill=(130, 90, 60))
    for sx in (-230, 230):
        d.rectangle([x + sx - 8, seat - 80, x + sx + 8, 860], fill=(60, 60, 66))

def hallway(c, lt=0.0, cam=0.0):
    d = c.d
    off = (cam * 60) % 120
    for i in range(-1, 18):
        x = i * 120 - off
        d.rectangle([x + 6, 330, x + 114, 840], fill=(70, 110, 150), outline=(40, 60, 90), width=4)
        for k in range(4):
            d.line([(x + 30, 380 + k * 14), (x + 90, 380 + k * 14)], fill=(40, 60, 90), width=3)
        d.rectangle([x + 92, 560, x + 100, 610], fill=(180, 180, 190))
    d.rectangle([0, 300, W, 330], fill=(120, 130, 140))
    for i in range(6):
        lx = (i * 400 - cam * 60) % (W + 400) - 200
        d.rectangle([lx, TOP, lx + 160, TOP + 14], fill=(240, 240, 230))
        c.g.rectangle([lx - 20, TOP, lx + 180, TOP + 40], fill=(60, 60, 50))

def classroom(c, lt):
    d = c.d
    d.rectangle([520, 220, 1400, 560], fill=(34, 70, 52), outline=(110, 80, 50), width=12)
    d.text((620, 300), "Kapitel 4: Die Zelle", font=font(F_SEMI, 40), fill=(220, 230, 220))
    d.line([(620, 380), (1100, 380)], fill=(200, 210, 200), width=3)
    d.ellipse([1150, 330, 1300, 480], outline=(200, 210, 200), width=4)
    d.ellipse([1200, 380, 1250, 430], outline=(200, 210, 200), width=3)

def desk_front(c, x, y=780):
    c.d.rectangle([x - 130, y, x + 130, y + 22], fill=(140, 100, 60))
    c.d.rectangle([x - 120, y + 22, x + 120, 860], fill=(110, 80, 50))

def thought_ui(c, cx, cy, lt, a=1.0):
    for k in range(4):
        ang = lt * 0.6 + k * math.pi / 2
        x = cx + math.cos(ang) * 170; y = cy - 60 + math.sin(ang) * 70
        w_, h_ = 110, 70
        c.d.rounded_rectangle([x - w_ / 2, y - h_ / 2, x + w_ / 2, y + h_ / 2], 10, fill=mul((255, 150, 60), 0.55 * a), outline=mul(ORANGE, a), width=3)
        c.d.polygon([(x - 10, y - 14), (x - 10, y + 14), (x + 14, y)], fill=mul(WHITE, a))
        c.g.rounded_rectangle([x - w_ / 2, y - h_ / 2, x + w_ / 2, y + h_ / 2], 10, fill=mul((120, 60, 10), a))

def big_face(c, x, y, r, eyes, mouth, glow=None, sweat=0.0, tear=0.0, tired=False):
    if glow:
        c.g.ellipse([x - r * 1.6, y - r * 1.4, x + r * 1.6, y + r * 1.8], fill=glow)
    limb(c.d, (x, y + r), (x, BOT + 100), WHITE, r * 0.9)
    c.d.ellipse([x - r, y - r, x + r, y + r], fill=WHITE)
    F.TIRED[0] = tired
    F.face(c.d, x, y, r, eyes, mouth, 0.0)
    if sweat > 0:
        for sx, sy in ((-0.75, -0.55), (0.8, -0.3)):
            px, py = x + sx * r, y + sy * r + 20 * sweat
            c.d.polygon([(px, py - 22), (px - 12, py + 6), (px + 12, py + 6)], fill=(140, 200, 255))
            c.d.ellipse([px - 12, py - 6, px + 12, py + 16], fill=(140, 200, 255))
    if tear > 0:
        px = x + r * 0.32; py = y + r * 0.05 + tear * r * 0.7
        c.d.ellipse([px - 10, py - 14, px + 10, py + 14], fill=(140, 200, 255))
        c.d.line([(px, y + r * 0.05), (px, py)], fill=(140, 200, 255), width=4)

def door_scene(c, op):
    d = c.d
    # offene Tuer links (Flurlicht)
    d.rectangle([180, 380, 180 + 180 * op, 860], fill=(200, 180, 140))
    c.g.rectangle([180, 380, 180 + 180 * op, 860], fill=(90, 70, 40))
    d.polygon([(360, 380), (360 + 40 * op, 360), (360 + 40 * op, 880), (360, 860)], fill=(30, 28, 34))

def phone_chat(c, title, msgs, lt, typing=None, type_t=(0, 0)):
    cx, cy = 960, 560
    scr = big_phone(c, cx, cy)
    c.d.rectangle(scr, fill=(16, 18, 24))
    c.d.rectangle([scr[0], scr[1], scr[2], scr[1] + 70], fill=(30, 32, 40))
    c.d.text((scr[0] + 24, scr[1] + 35), title, font=font(F_BOLD, 30), fill=WHITE, anchor="lm")
    y = scr[1] + 96
    for t0, s, left in msgs:
        if lt >= t0:
            u = ease((lt - t0) / 0.25)
            bubble(c, scr[0] + 16 if left else scr[2] - 16, y + 30 * (1 - u), s, left, a=u, wmax=310)
            y += 80
    c.d.rounded_rectangle([scr[0] + 14, scr[3] - 70, scr[2] - 14, scr[3] - 16], 24, fill=(40, 42, 52))
    if typing and type_t[0] <= lt < type_t[1]:
        n = int(clamp((lt - type_t[0]) / (type_t[1] - type_t[0] - 0.2)) * len(typing))
        cur = "|" if int(lt * 3) % 2 == 0 else ""
        c.d.text((scr[0] + 34, scr[3] - 43), typing[:n] + cur, font=font(F_SEMI, 26), fill=WHITE, anchor="lm")
    tap = typing and type_t[0] <= lt < type_t[1]
    thumbs(c, cx, cy, 660, 0, -60 * (0.5 + 0.5 * math.sin(lt * 16)) if tap else 0)
    return scr

# ------------------------------------------------------------------ Einstellungen
def S01(c, lt):  # Korb am Abend
    court(c)
    J = stand(1250, 860)
    u = ease(lt / 0.5) if lt < 0.9 else 1 - ease((lt - 0.9) / 0.5)
    J = arms_up(J, u)
    hero(c, J, "open", "smile", 0.8)
    friend(c, stand(700, 860), "tim", look=0.8); friend(c, stand(520, 860), "ben", look=0.8)
    if lt < 0.9:
        ball(c, J["rha"][0], J["rha"][1] - 20)
    else:
        u2 = clamp((lt - 0.9) / 1.1)
        x = 1265 + (1580 - 1265) * u2; y = J["neck"][1] - 140 - 260 * math.sin(math.pi * u2 * 0.92) + 200 * u2
        ball(c, x, min(y, 480 + (u2 > 0.95) * 200 * (u2 - 0.95) / 0.05))
    nar(c, lt, 0.2, 2.5, "Es fing mit nur einem an …")

def S02(c, lt):  # High five, Freunde gehen
    court(c)
    if lt < 1.4:
        J = stand(1100, 860); J = arm_to(J, "l", (1010, J["neck"][1] - 110), ease(lt / 0.4))
        Jt = stand(920, 860); Jt = arm_to(Jt, "r", (1010, Jt["neck"][1] - 110), ease(lt / 0.4))
        if 0.4 < lt < 0.55: c.flash = 0.12
    else:
        J = stand(1100, 860)
        x = 920 - (lt - 1.4) * 260
        Jt = run(x, 860, lt * 5, -1, amp=0.4, lean=0.3)
        J = arm_to(J, "l", (1020, J["neck"][1] - 60), 1 - ease((lt - 1.4) / 0.6) if lt < 2.0 else 0)
    hero(c, J, "happy", "smile", -0.8)
    friend(c, Jt, "tim", look=-0.8 if lt > 1.4 else 0.8)
    friend(c, run(760 - max(0, lt - 1.4) * 260, 860, lt * 5 + 1, -1, amp=0.4, lean=0.3) if lt > 1.4 else stand(760, 860), "ben", look=-0.8 if lt > 1.4 else 0.8)
    nar(c, lt, 0.2, 3.0, "Er hatte Freunde.")

def S03(c, lt):  # Bank, reden
    court(c)
    park_bench(c)
    J = sit_front(860, 760, 1.0, 0.0, "knees"); Jt = sit_front(1060, 760, 1.0, 0.0, "knees")
    talk = int(lt * 3) % 2
    hero(c, J, "happy" if lt > 2.2 else "open", "smile" if talk or lt > 2.2 else "o", 0.8)
    friend(c, Jt, "tim", "open", "o" if (int(lt * 3 + 1) % 2 and lt < 2.2) else "smile", -0.8)
    ball(c, 760, 838)
    c.zoom = 1.12; c.zc = (960, 620)

def S04(c, lt):  # Flur, „hey.“
    hallway(c, lt, lt * 1.2)
    J = run(900 - 0, 860, lt * 5, 1, amp=0.4, lean=0.3) if lt < 2.4 else stand(900, 860)
    xl = 1500 - min(lt, 2.4) * 120
    Jl = run(xl, 860, lt * 5 + 1, -1, amp=0.4, lean=0.3) if lt < 2.4 else stand(xl, 860)
    if lt >= 2.4:
        J = arm_to(J, "r", (J["neck"][0] + 70, J["neck"][1] - 90), ease((lt - 2.4) / 0.3) * (1 - ease((lt - 3.6) / 0.3)))
    hero(c, J, "open", "smile", 0.8)
    friend(c, Jl, "lena", look=-0.8)
    say(c, J, "hey.", lt, 2.6, 3.6)
    say(c, Jl, "hey.", lt, 3.2, 4.2)
    nar(c, lt, 0.4, 5.2, "Er hatte Selbstvertrauen.")

def S05(c, lt):  # Nacht, langweilig
    bedroom(c, moon=True)
    clock(c, 595, 650, "23:14", True)
    J = sit_front(1020, 760, 1.0, 0.7, "phone")
    hero(c, J, "half", "flat", 0.0)
    phone_glow(c, J)
    nar(c, lt, 0.3, 3.8, "Eines Nachts war ihm langweilig.")

def S06(c, lt):  # Handy: scrollen, gefunden
    cx, cy = 960, 560
    scr = big_phone(c, cx, cy)
    sp = 420 if lt < 3.0 else 420 * max(0.0, 1 - (lt - 3.0) / 0.4)
    tt = lt if lt < 3.0 else 3.0 + (lt - 3.0) * (1 - min(1, (lt - 3.0) / 0.8)) * 0.5
    feed(c, scr, tt, 420)
    if lt > 3.0:
        a = ease((lt - 3.0) / 0.3)
        c.d.rounded_rectangle([scr[0] + 10, scr[1] + 200, scr[2] - 10, scr[1] + 420], 16, outline=mul(ORANGE, a), width=6)
        c.g.rounded_rectangle([scr[0] + 4, scr[1] + 194, scr[2] - 4, scr[1] + 426], 18, fill=mul((150, 70, 10), a))
        if lt < 3.15: c.flash = 0.2
    thumbs(c, cx, cy, 660, 0, -80 * (0.5 + 0.5 * math.sin(lt * 10)) if lt < 3 else 0)
    nar(c, lt, 0.2, 2.8, "Dann fand er es.")
    redsay(c, lt, 3.3, 5.8, "nur eins. nur mal sehen.", 1420, 560, 46)

def S07(c, lt):  # Gesicht, warmes Licht
    a = ease(lt / 0.6)
    big_face(c, 960, 520, 210, "half" if lt < 1.0 else "happy", "smile", glow=mul((150, 70, 10), a))
    c.zoom = 1.0 + 0.05 * ease(lt / 4); c.zc = (960, 520)
    nar(c, lt, 0.4, 3.8, "Es fühlte sich gut an.")

def S08(c, lt):  # 23:41
    bedroom(c, moon=True)
    clock(c, 595, 650, "23:41", True)
    J = sit_front(1020, 760, 1.0, 0.5, "phone")
    hero(c, J, "open", "smile", 0.0)
    phone_glow(c, J)
    c.g.ellipse([880, 480, 1160, 740], fill=(90, 45, 10))
    redsay(c, lt, 0.3, 2.4, "nur einmal.", 1250, 300, 52)

def S09(c, lt):  # Klassenzimmer
    classroom(c, lt)
    Jt = stand(400, 860)
    Jt = arm_to(Jt, "r", (560, Jt["neck"][1] - 40), 0.8 + 0.2 * math.sin(lt * 2))
    friend(c, Jt, "teacher", "open", "o" if int(lt * 4) % 2 and lt < 3.6 else ("flat" if lt < 5 else "frown"), 0.8)
    for x in (1050, 1550):
        J2 = sit_front(x, 760, 0.9, 0.1, "knees"); hero(c, J2, "open", "flat", -0.6, s=0.9, col=GRAYF)
    J = sit_front(1300, 760, 1.0, 0.6, "knees")
    hero(c, J, "half" if lt < 5.2 else "wide", "flat" if lt < 5.2 else "o", 0.0)
    for x in (1050, 1300, 1550): desk_front(c, x)
    thought_ui(c, 1300, J["head"][1], lt, a=fadein(lt, 0.5, 0.6) * (1 - ease((lt - 5.2) / 0.2)))
    say(c, {"head": (Jt["head"][0] + 110, Jt["head"][1])}, "… und deshalb …", lt, 0.8, 3.2)
    say(c, {"head": (Jt["head"][0] + 90, Jt["head"][1])}, "Hörst du zu?", lt, 4.4, 6.6)
    nar(c, lt, 0.4, 4.2, "Am nächsten Tag konnte er an nichts anderes denken.", size=46)

def S10(c, lt):  # Strasse nachts
    city(c, lt, 160, lights=True)
    J = run(900, 860, lt * 4.5, 1, amp=0.4, lean=0.4)
    hero(c, J, "half", "flat", 0.8)
    thought_ui(c, 900, J["head"][1], lt, 0.8)
    nar(c, lt, 0.3, 3.6, "Den ganzen Tag.")

def S11(c, lt):  # Die Figur erscheint
    bedroom(c, moon=True)
    rise = ease((lt - 0.4) / 2.0)
    demon(c, 1290, 860 - 440 * rise + 40, 0.85, a=rise, eyes="droop", smile=True, clip_y=700)
    J = sit_front(1020, 760, 1.0, 0.4, "knees")
    hero(c, J, "open" if lt < 3 else "half", "flat", 0.0)
    c.zoom = 1.0 + 0.06 * ease(lt / 10); c.zc = (1100, 560)
    redsay(c, lt, 2.6, 4.6, "los.", 1130, 215, 58)
    redsay(c, lt, 5.0, 7.2, "niemand wird es erfahren.", 1130, 215, 54)
    redsay(c, lt, 7.6, 9.8, "du hast es verdient.", 1130, 215, 54)

def S12(c, lt):  # jede Nacht, stundenlang
    bedroom(c, moon=True)
    demon(c, 1290, 460, 0.85, a=0.8, eyes="droop", smile=True, clip_y=700)
    if lt < 1.6:
        J = lerpJ(sit_front(1020, 760, 1.0, 0.4, "knees"), sit_front(1020, 760, 1.0, 0.6, "phone"), ease(lt / 1.2))
    else:
        J = sit_front(1020, 760, 1.0, 0.7, "phone")
    hh = 23 + int(clamp((lt - 3.5) / 3.0) * 4)
    mm = [14, 52, 38, 7, 45][min(4, int(lt / 1.4))]
    clock(c, 595, 650, f"{hh % 24:02d}:{mm:02d}" if hh >= 24 else f"{hh}:{mm:02d}", True)
    hero(c, J, "open", "flat", 0.0)
    if lt >= 1.2: phone_glow(c, J)
    nar(c, lt, 0.3, 3.3, "Dann jede Nacht.")
    nar(c, lt, 3.7, 6.8, "Er schaute stundenlang.")

def S13(c, lt):  # Schweiss, Augenringe
    big_face(c, 960, 520, 210, "wide", "flat", glow=(90, 45, 10), sweat=lt / 5, tired=True)
    c.zoom = 1.0 + 0.1 * ease(lt / 5); c.zc = (960, 520)
    nar(c, lt, 0.4, 4.6, "Er gierte danach.")

def S14(c, lt):  # Figur beugt sich vor
    bedroom(c, moon=True)
    lean = ease(lt / 1.5)
    demon(c, 1290 - 140 * lean, 460 - 30 * lean, 0.85 + 0.25 * lean, a=1.0, eyes="droop", smile=True, clip_y=700)
    J = sit_front(1020, 760, 1.0, 0.8, "phone")
    F.TIRED[0] = True
    hero(c, J, "tired", "frown", 0.0)
    phone_glow(c, J)
    redsay(c, lt, 0.3, 1.8, "noch eins.", 1130, 215, 60)
    nar(c, lt, 1.9, 4.9, "Es fühlte sich weniger gut an. Also brauchte er mehr.", size=44)

def S15(c, lt):  # Chat: morgen Basketball? -> kann nicht.
    phone_chat(c, "Tim", [(0.2, "morgen Basketball?", True), (3.3, "kann nicht.", False)], lt, "kann nicht.", (1.4, 3.3))

def S16(c, lt):  # Freunde spielen ohne ihn
    court(c, night=True)
    ph = lt * 6
    by = 860 - 24 - abs(math.sin(ph)) * 180
    Jt = stand(900, 860); Jt = arm_to(Jt, "r", (960, by - 30 if abs(math.sin(ph)) > 0.6 else 760), 1.0)
    friend(c, Jt, "tim", "open", "flat", 0.8)
    friend(c, stand(1250, 860), "ben", "open", "flat", -0.8)
    ball(c, 985, by)
    nar(c, lt, 0.3, 4.6, "Er ging nicht mehr raus.")

def S17(c, lt):  # „alles gut bei dir, bro?“ -> Feed
    if lt < 2.6:
        phone_chat(c, "Tim", [(0.0, "morgen Basketball?", True), (0.0, "kann nicht.", False), (0.6, "alles gut bei dir, bro?", True)], lt)
    else:
        cx, cy = 960, 560
        scr = big_phone(c, cx, cy); feed(c, scr, lt, 380)
        thumbs(c, cx, cy, 660, 0, -80 * (0.5 + 0.5 * math.sin(lt * 10)))
    nar(c, lt, 1.0, 4.8, "Seine Freunde hörten auf zu fragen.")

def S18(c, lt):  # Flur: isoliert
    hallway(c, lt, lt * 0.5)
    xl = 1450 - min(lt, 3.0) * 120
    Jl = run(xl, 860, lt * 5 + 1, -1, amp=0.4, lean=0.3) if lt < 3.0 else stand(xl, 860)
    if 3.0 <= lt < 5.5:
        Jl = arm_to(Jl, "l", (Jl["neck"][0] - 70, Jl["neck"][1] - 90), ease((lt - 3.0) / 0.3))
    if lt < 6.0:
        J = stand(900, 860, 0.6, dir=1); look = 0.8
    else:
        x = 900 - (lt - 6.0) * 70
        J = run(x, 860, lt * 4, -1, amp=0.35, lean=0.5); look = -0.8
    F.TIRED[0] = True
    hero(c, J, "tired", "frown", look)
    friend(c, Jl, "lena", "open", "smile" if lt < 6.5 else "frown", -0.8)
    if 3.4 <= lt < 6.5:
        hx, hy = Jl["head"]
        a = window(lt, 3.6, 6.5, 0.3)
        c.d.rounded_rectangle([hx - 90, hy - 60, hx + 90, hy + 50], 12, outline=mul(ORANGE, a), width=5)
        c.d.polygon([(hx - 14, hy - 20), (hx - 14, hy + 16), (hx + 18, hy - 2)], fill=mul(ORANGE, a))
        c.g.rounded_rectangle([hx - 96, hy - 66, hx + 96, hy + 56], 14, fill=mul((120, 60, 10), a))
    thought_ui(c, J["head"][0], J["head"][1], lt, 0.6 * fadein(lt, 6.0, 0.6))
    say(c, Jl, "hey!", lt, 3.0, 4.6)
    c.gray = 0.35 * ease((lt - 6) / 6)
    nar(c, lt, 0.5, 7.5, "Das echte Leben kam gegen den Bildschirm nicht an.", size=46)
    nar(c, lt, 9.5, 17.2, "Nichts fühlte sich mehr genug an.")

def S19(c, lt):  # ausschalten, Decke ueber den Kopf
    bedroom(c, moon=True)
    clock(c, 595, 650, "00:58", True)
    if lt < 5.0:
        J = sit_front(1020, 760, 1.0, 0.6, "phone")
        F.TIRED[0] = True
        hero(c, J, "sad" if lt < 3 else "angry", "frown" if lt < 3 else "flat", 0.0)
        if lt < 3.2: phone_glow(c, J)
        else:
            hx = (J["lha"][0] + J["rha"][0]) / 2; hy = J["lha"][1] - 10
            c.d.rounded_rectangle([hx - 16, hy - 26, hx + 16, hy + 26], 5, fill=(20, 20, 24))
            if lt < 3.35: c.flash = 0.08
    else:
        u = ease((lt - 5.0) / 1.2)
        head_in_bed(c, "open", "flat", dy=0)
        c.d.rounded_rectangle([845 - 160 * u, 660 - 40 * u, 1310, 770], 40, fill=(70, 86, 120))
        c.d.line([(860 - 140 * u, 686 - 40 * u), (1290, 686)], fill=(88, 104, 140), width=6)
    nar(c, lt, 0.3, 3.0, "Er wusste, dass er aufhören musste.")
    nar(c, lt, 3.3, 5.6, "Er schaltete es aus.")
    say(c, {"head": (880, 560)}, "fertig. nie wieder.", lt, 6.6, 9.6)

def S20(c, lt):  # 30 Minuten spaeter
    if lt < 1.8:
        c.bgblack = True
        return
    bedroom(c, moon=True)
    clock(c, 595, 650, "01:28", True)
    lt2 = lt - 1.8
    rise = ease(lt2 / 1.2)
    demon(c, 1250, 860 - 470 * rise + 40, 0.95, a=rise, eyes="droop", smile=True, clip_y=700)
    # Figur reicht das Handy
    px, py = lerp2((1250, 640), (980, 560), ease((lt2 - 1.0) / 1.0))
    c.d.rounded_rectangle([px - 16, py - 26, px + 16, py + 26], 5, fill=(150, 200, 255))
    c.g.ellipse([px - 140, py - 140, px + 140, py + 100], fill=(30, 60, 110))
    head_in_bed(c, "open", "frown", dy=0)
    blanket(c)
    redsay(c, lt2, 1.2, 3.4, "du brauchst mich.", 1130, 215, 58)
    nar(c, lt2, 3.6, 6.2, "Er schaute trotzdem. Er konnte nicht aufhören.", size=46)

def S21(c, lt):  # Freund an der Tuer
    bedroom(c, moon=False)
    op = ease((lt - 1.2) / 0.8)
    door_scene(c, op)
    if op > 0.3:
        Jt = stand(270, 860); Jt = arm_to(Jt, "r", (330, Jt["neck"][1] + 70), 1.0)
        friend(c, Jt, "tim", "open", "smile", 0.8)
        ball(c, 342, Jt["neck"][1] + 90)
        say(c, {"head": (Jt["head"][0] + 190, Jt["head"][1])}, "wir vermissen dich, bro.", lt, 3.0, 7.6)
    J = sit_front(1020, 760, 1.0, 0.8, "phone")
    F.TIRED[0] = True
    hero(c, J, "tired", "flat", -0.8 if lt > 2 else 0.0)
    phone_glow(c, J)
    if lt < 1.2:
        for k in range(3):
            text(c, 280 + 30 * k, 520 - 10 * (k % 2), "klopf", font(F_BOLD, 30), (200, 200, 210), window(lt, 0.1 + 0.3 * k, 1.1, 0.1), world=True)

def S22(c, lt):  # Traene
    big_face(c, 960, 520, 210, "sad", "frown", glow=(30, 50, 90), tear=clamp((lt - 0.6) / 3.5), tired=True)
    c.gray = 0.4
    nar(c, lt, 0.3, 2.5, "Es hat ihm nie etwas gegeben.")
    nar(c, lt, 2.6, 4.8, "Es hat nur genommen.")

def S23(c, lt):  # Figur draengt, Blick wird hart
    bedroom(c, moon=True)
    s = 0.95 + 0.25 * ease(lt / 7)
    demon(c, 1250, 900 - 484 * s, s, a=1.0, eyes="droop", smile=True, clip_y=700)
    J = sit_front(1020, 760, 1.0, 0.8 - 0.8 * ease((lt - 7.5) / 1.0), "phone")
    F.TIRED[0] = True
    hard = lt > 7.8
    hero(c, J, "angry" if hard else "sad", "grit" if hard else "frown", 0.0)
    phone_glow(c, J)
    redsay(c, lt, 0.5, 2.6, "nur einmal.", 1130, 215, 52)
    redsay(c, lt, 3.0, 5.0, "noch eins.", 1130, 215, 60)
    redsay(c, lt, 5.4, 7.6, "du brauchst mich.", 1130, 215, 70)
    c.zoom = 1.0 + 0.12 * ease((lt - 7.5) / 2.5); c.zc = J["head"]

def S24(c, lt):  # Antwort an Tim
    if lt < 2.0:
        cx, cy = 960, 560
        scr = big_phone(c, cx, cy); feed(c, scr, lt, 300)
        u = ease((lt - 1.0) / 0.6)
        if u > 0:
            c.d.rectangle([scr[0], scr[1], scr[2], scr[3] - (scr[3] - scr[1]) * (1 - u)], fill=(16, 18, 24))
        thumbs(c, cx, cy, 660, 0, -120 * ease((lt - 0.6) / 0.4))
    else:
        l2 = lt - 2.0
        phone_chat(c, "Tim", [(0, "morgen Basketball?", True), (0, "kann nicht.", False), (0, "alles gut bei dir, bro?", True),
                              (3.4, "morgen Basketball?", False), (5.2, "JAAA bro. 17 Uhr.", True)], l2, "morgen Basketball?", (0.6, 3.4))
        if l2 > 5.2: c.flash = 0.06 * clamp(1 - (l2 - 5.2) / 0.3)
        nar(c, l2, 6.4, 9.8, "Da war noch jemand.")

NIGHTS = [("NACHT 1", 1.0, "nur einmal."), ("NACHT 4", 0.8, "noch eins."), ("NACHT 9", 0.6, "du brauchst mich."),
          ("NACHT 16", 0.45, "…brauchst mich…"), ("NACHT 23", 0.3, "…"), ("NACHT 30", 0.22, "")]
SHARDS = np.random.default_rng(9).random((50, 4))

def S25(c, lt):  # 30 Naechte
    L = 2.5
    i = min(len(NIGHTS) - 1, int(lt / L)); u = lt - i * L
    tag, s, w = NIGHTS[i]
    bedroom(c, moon=True)
    brk = i == len(NIGHTS) - 1 and u > 0.9
    if not brk:
        demon(c, 1290, 860 - 484 * s * 0.9 + 60 * (1 - s), s * 0.9, a=0.4 + 0.6 * s, eyes="droop", smile=True, clip_y=700)
    else:
        v = min(0.999, (u - 0.9) / 1.6)
        cx, cy = 1290, 760
        for sx, sy, sv, sr in SHARDS:
            ang = sx * 2 * math.pi; sp = 200 + 600 * sv
            x = cx + math.cos(ang) * sp * v; y = cy + math.sin(ang) * sp * v + 300 * v * v
            r = (5 + 14 * sr) * (1 - v)
            c.d.polygon([(x, y - r), (x + r, y + r * 0.6), (x - r * 0.8, y + r)], fill=mul((30, 20, 26), 1 - v), outline=mul(RED, 1 - v))
        if v < 0.05: c.flash = 0.35
    F.TIRED[0] = i < 3
    if i % 2 == 0:
        head_in_bed(c, "open" if i < 4 else "closed", "flat" if i < 4 else "smile"); blanket(c)
    else:
        J = sit_front(1020, 760, 1.0, 0.3, "knees"); hero(c, J, "angry", "flat", 0.6)
    text(c, 150, TOP + 70, tag, font(F_BLACK, 58), WHITE, 1.0, anchor="lm", role="day")
    if w: redsay(c, u, 1.45, 2.45, w, 1560, 560, int(30 + 30 * s))
    c.fade = 0.35 + 0.65 * clamp(u / 0.12)
    caps = [(0.3, 2.4, "Der Drang kam zurück."), (2.8, 4.9, "Schwächer."), (5.3, 7.4, "Jede Nacht wurde er leiser."),
            (7.8, 9.9, "Er gab nicht nach."), (12.8, 14.8, "Und er zerbrach.")]
    for a_, b_, s_ in caps: nar(c, lt, a_, b_, s_)

def S26(c, lt):  # Dunk
    court(c)
    friend(c, stand(600, 860), "tim", "happy" if lt > 3.4 else "open", "smile", 0.8)
    friend(c, stand(430, 860), "ben", "happy" if lt > 3.4 else "open", "smile", 0.8)
    if lt < 1.6:
        x = 900 + lt * 280; J = run(x, 860, lt * 11, 1, lean=1.1); bx, by = J["rha"][0], 860 - 24 - abs(math.sin(lt * 11)) * 140
    elif lt < 2.6:
        u = (lt - 1.6) / 1.0
        x = 1350 + 170 * u; y = 860 - 340 * math.sin(math.pi * min(1, u * 0.95))
        J = F.jump_punch(x, y - 150); J = arms_up(J, 1.0, 40)
        bx, by = J["rha"][0] + 10, J["rha"][1] - 20
        if u > 0.6: bx, by = 1580, 470 + 200 * (u - 0.6) / 0.4
        if 0.62 < u < 0.72: c.shake = (6, 4); c.flash = 0.1
    else:
        J = stand(1500, 860); J = arms_up(J, 1.0 - ease((lt - 2.6) / 0.4) * 0.3)
        bx, by = 1580, min(836, 670 + (lt - 2.6) * 600)
    hero(c, J, "happy", "smile", 0.8)
    ball(c, bx, by)
    c.g.ellipse([900, 200, 1500, 700], fill=(60, 30, 10))
    nar(c, lt, 3.4, 6.4, "Das echte Leben war langsamer.")
    nar(c, lt, 6.6, 9.8, "Aber es war echt.", size=64)

def S27(c, lt):  # Faustcheck auf der Bank
    court(c); park_bench(c)
    J = sit_front(860, 760, 1.0, 0.0, "knees"); Jt = sit_front(1060, 760, 1.0, 0.0, "knees")
    u = ease((lt - 0.3) / 0.5)
    J = arm_to(J, "r", (955, 650), u); Jt = arm_to(Jt, "l", (965, 650), u)
    hero(c, J, "happy", "smile", 0.8); friend(c, Jt, "tim", "happy", "smile", -0.8)
    if 0.8 < lt < 1.0: c.flash = 0.1
    al = fadein(lt, 1.0, 0.4)
    pass

def S28(c, lt):  # Abspann
    dust(c, lt, None, 0.6)
    J = stand(960, 860)
    J = arm_to(J, "r", (J["neck"][0] + 90, J["neck"][1] - 100), 0.5 + 0.5 * math.sin(lt * 5))
    hero(c, J, "happy", "smile", 0.0)
    text(c, W / 2, TOP + 120, "Wenn dich das getroffen hat:", font(F_SEMI, 48), WHITE, fadein(lt, 0.4, 0.5), role="o1")
    text(c, W / 2, TOP + 190, "Like & abonnier.", font(F_BLACK, 64), RED, fadein(lt, 1.0, 0.5), glow=True, role="o2")
    text(c, W / 2, TOP + 280, "Kämpfst du auch dagegen? Du bist nicht allein. Schreib heute Abend einem Freund.",
         font(F_SEMI, 34), (200, 200, 205), fadein(lt, 2.4, 0.6), role="o3")
    text(c, W / 2, BOT - 60, "Original: Day One Films · deutsche Fassung mit Erlaubnis", font(F_SEMI, 26), (150, 150, 155), fadein(lt, 3.0, 0.6), role="o4")
    c.fade = clamp((DUR - 189 - lt) / 1.6)

SHOTS = [  # (start, ende, hintergrund, funktion)
    (0.0, 2.5, "dusk", S01), (2.5, 5.5, "dusk", S02), (5.5, 9.5, "dusk", S03), (9.5, 15.0, "hall", S04),
    (15.0, 19.0, "bedroom", S05), (19.0, 25.0, "black", S06), (25.0, 29.0, "black", S07), (29.0, 31.5, "bedroom", S08),
    (31.5, 39.0, "class", S09), (39.0, 43.0, "street", S10), (43.0, 53.0, "bedroom", S11), (53.0, 60.0, "bedroom", S12),
    (60.0, 65.0, "black", S13), (65.0, 70.0, "bedroom", S14), (70.0, 75.0, "black", S15), (75.0, 80.0, "court_night", S16),
    (80.0, 85.0, "black", S17), (85.0, 103.0, "hall", S18), (103.0, 113.0, "bedroom", S19), (113.0, 121.0, "bedroom", S20),
    (121.0, 129.0, "bedroom", S21), (129.0, 134.0, "black", S22), (134.0, 145.0, "bedroom", S23), (145.0, 157.0, "black", S24),
    (157.0, 175.0, "bedroom", S25), (175.0, 185.0, "dusk", S26), (185.0, 189.0, "dusk", S27), (189.0, 200.0, "black", S28),
]

def render(t):
    F.TIRED[0] = False
    for a, b, bgn, fn in SHOTS:
        if a <= t < b or (fn is S28 and t >= a):
            lt = t - a
            if fn is S20 and lt < 1.8: bgn = "black"
            c = Ctx(bg(bgn))
            c.fade = 1.0; c.gray = 0.0
            fn(c, lt)
            if fn is not S25:
                c.fade = min(c.fade, clamp(lt / 0.12) if fn is not S01 else clamp(lt / 0.6), clamp((b - a - lt) / 0.1) if fn is not S28 else 1.0)
            break
    out = np.asarray(c.img, np.float32)
    out = out + F.glow_arr(c.gimg, 9) * 1.4 + F.glow_arr(c.img, 14, 8) * 0.12
    if c.gray > 0:
        lum = out @ np.array([0.299, 0.587, 0.114], np.float32)
        out = out * (1 - c.gray) + lum[..., None] * c.gray * 0.92
    if c.flash > 0: out = out + 255 * c.flash
    out = np.clip(out * c.fade, 0, 255).astype(np.uint8)
    img = Image.fromarray(out)
    if c.zoom != 1.0 or c.shake != (0, 0):
        z = c.zoom; cw, ch = W / z, H / z; zx, zy = c.zc
        x0 = clamp(zx - cw / 2 - c.shake[0], 0, W - cw); y0 = clamp(zy - ch / 2 - c.shake[1], 0, H - ch)
        if z == 1.0:
            img = img.transform((W, H), Image.AFFINE, (1, 0, -c.shake[0], 0, 1, -c.shake[1]))
        else:
            img = img.resize((W, H), Image.BILINEAR, box=(x0, y0, x0 + cw, y0 + ch))
    out = np.array(img)
    if VERT:
        v = F.vertical(out, c, fn, lt, b - a)
        return np.array(draw_caps(Image.fromarray(v), t, F.VW / 2, F.PIC_Y / 2 + 10, 100))
    out = np.array(draw_caps(Image.fromarray(out), t, W / 2, TOP + 95, 92))
    out[:BAR] = 0; out[H - BAR:] = 0
    return out

def focus_x(fn, lt):
    """Bildausschnitt (Mitte, x im 1920er-Bild) fuer das Hochformat, Breite CROP_W=900"""
    if fn is S01: return 1180
    if fn is S02: return 930
    if fn in (S03, S27): return 960
    if fn is S04: return 1060
    if fn in (S05, S08, S11, S12, S14, S19, S20, S23, S25): return 945
    if fn is S21: return 640
    if fn is S09: return 760 + 490 * ease((lt - 3.0) / 1.0)
    if fn is S16: return 1075
    if fn is S18:
        if lt < 6.0: return 1000
        return max(450, 1000 - (lt - 6.0) * 70)
    if fn is S26:
        if lt < 1.6: return 900 + lt * 280
        return 1350
    return 960
F.focus_x = focus_x
if VERT:
    # Film als Band in der Mitte, Schrift nur in den schwarzen Bereichen oben/unten
    F.CROP_W = 900
    PH = int((BOT - TOP) * F.VW / F.CROP_W)                   # 1013 (nur der Bildbereich ohne Balken)
    F.PIC_Y = (F.VH - PH) // 2                                # 453
    PB = F.PIC_Y + PH                                         # 1466
    _orig_vertical = F.vertical
    def _vertical(out, c, fn, lt, sdur):
        band = np.zeros_like(out); band[: BOT - TOP] = out[TOP:BOT]
        # Original-Funktion schneidet x aus und skaliert; danach nach oben verschieben
        return _orig_vertical(band, c, fn, lt, sdur)
    F.vertical = _vertical
    F.V_ROLE.update({
        "day": (F.VW / 2, F.PIC_Y + 70, "mm", 1.0),
        "red": (F.VW / 2, PB + 150, "mm", 1.25),
        "cap": (F.VW / 2, PB + 150, "mm", 1.1),
        "mid": (F.VW / 2, F.VH / 2, "mm", 1.0),
        "big": (F.VW / 2, F.VH / 2, "mm", 0.7),
        "o1": (F.VW / 2, F.PIC_Y - 200, "mm", 1.1),
        "o2": (F.VW / 2, F.PIC_Y - 110, "mm", 1.2),
        "o3": (F.VW / 2, PB + 120, "mm", 1.3),
        "o4": (F.VW / 2, PB + 250, "mm", 1.2),
    })

if __name__ == "__main__":
    if sys.argv[1] == "still":
        for ts in sys.argv[2:]:
            Image.fromarray(render(float(ts))).save(f"still_{float(ts):06.1f}.png")
        sys.exit()
    a, b = int(sys.argv[1]), int(sys.argv[2])
    o = sys.stdout.buffer
    for i in range(a, b):
        o.write(render(i / FPS).tobytes())
        if i % 300 == 0:
            print(f"frame {i}", file=sys.stderr)
