"""Motivation vs Disziplin vs Besessenheit – 365 Tage an einer Stange.
Neon-Strichmännchen, 1080x1920, 30 fps, 50 s. Gibt rohe Frames an ffmpeg (stdout)."""
import math, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H, FPS, DUR = 1080, 1920, 30, 50.0
F_BLACK = "/usr/share/fonts/opentype/inter/InterDisplay-Black.otf"
F_XB = "/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf"
_fc = {}
def font(path, size):
    k = (path, size)
    if k not in _fc:
        _fc[k] = ImageFont.truetype(path, size)
    return _fc[k]

WHITE = (255, 255, 255)
RED = (255, 42, 42)
GREY = (170, 170, 170)
BAR_Y, GROUND = 820, 1560
CX = {"M": 200, "D": 540, "O": 880}

# ---------------------------------------------------------------- timeline
SCENES = [  # (name, start, end)
    ("day1", 0.0, 14.0), ("card30", 14.0, 15.5), ("day30", 15.5, 23.0),
    ("card100", 23.0, 24.5), ("day100", 24.5, 34.0), ("card365", 34.0, 36.0),
    ("day365", 36.0, 50.0),
]
HEADER = {"day1": "TAG 1", "day30": "TAG 30", "day100": "TAG 100", "day365": "TAG 365"}
CARD = {"card30": "30 TAGE SPÄTER", "card100": "100 TAGE SPÄTER", "card365": "365 TAGE SPÄTER"}

# Bewegungsplan je Figur: Segmente in lokaler Szenenzeit
PLAN = {
    "day1": {
        "M": (0, [("pull", 0, 4.8, 0.6), ("struggle", 4.8, 5.6), ("drop", 5.6, 5.95, "hips"),
                  ("tosit", 5.95, 6.5), ("sit", 6.5, 99)]),
        "D": (0, [("hang", 0, 0.2), ("pull", 0.2, 7.4, 0.6), ("drop", 7.4, 7.75, "shake"),
                  ("shake", 7.75, 8.7), ("hips", 8.7, 9.7), ("jump", 9.7, 10.05, "hips"),
                  ("pull", 10.05, 14.05, 1.6), ("hang", 14.05, 99)]),
        "O": (0, [("pull", 0, 4.8, 0.6), ("pull", 4.8, 8.0, 0.2), ("drop", 8.0, 8.3, "flex"),
                  ("flex", 8.3, 8.9), ("jump", 8.9, 9.2, "flex"), ("pull", 9.2, 14.2, 0.36)]),
    },
    "day30": {
        "M": (8, [("sit", 0, 99)]),
        "D": (1347, [("pull", 0, 3.6, 1.2), ("drop", 3.6, 3.9, "hips"), ("hips", 3.9, 5.1),
                     ("jump", 5.1, 5.4, "hips"), ("pull", 5.4, 7.4, 1.0), ("hang", 7.4, 99)]),
        "O": (5691, [("pull", 0, 7.2, 0.36), ("hang", 7.2, 99)]),
    },
    "day100": {
        "M": (8, [("phone", 0, 99)]),
        "D": (4236, [("pull", 0, 3.6, 1.2), ("drop", 3.6, 3.9, "hips"), ("hips", 3.9, 5.7),
                     ("jump", 5.7, 6.0, "hips"), ("pull", 6.0, 9.6, 1.2)]),
        "O": (18488, [("pull", 0, 9.46, 0.43), ("hang", 9.46, 99)]),
    },
    "day365": {
        "M": (8, [("phone", 0, 99)]),
        "D": (16453, [("pull", 0, 13.0, 2.6), ("hang", 13.0, 99)]),
        "O": (66343, [("pull", 0, 3.0, 0.5), ("onehang", 3.0, 3.8), ("onepull", 3.8, 13.8, 1.0),
                      ("onehang", 13.8, 99)]),
    },
}
ARM_BREAK = 3.0  # lokale Zeit in day365

# Gedanken: (szene, figur, t0, t1, text)
THOUGHTS = [
    ("day1", "M", 6.2, 8.2, "„ICH SCHAFF\nDAS NIE.“"),
    ("day1", "M", 8.4, 10.8, "„ICH BIN NICHT\nGUT GENUG.“"),
    ("day1", "O", 9.4, 11.8, "„ICH HÖRE\nNIE AUF.“"),
    ("day100", "M", 1.5, 3.6, "„DAS IST\nUNMÖGLICH.“"),
    ("day100", "M", 4.0, 6.4, "„ER HATTE\nNUR GLÜCK.“"),
    ("day365", "M", 1.0, 3.5, "„ICH FANG\nMORGEN AN.“"),
    ("day365", "O", 4.0, 6.0, "„NIE\nFERTIG.“"),
    ("day365", "O", 6.5, 11.0, "„WER TRÄGT\nDIE BOOTE?“"),
]
FINAL_T = 11.5  # "WELCHER BIST DU?" in day365

def scene_at(t):
    for n, a, b in SCENES:
        if a <= t < b:
            return n, t - a, b - a
    n, a, b = SCENES[-1]
    return n, t - a, b - a

# ---------------------------------------------------------------- poses
def ik(S, Hd, a, b, cx):
    sx, sy = S; hx, hy = Hd
    dx, dy = hx - sx, hy - sy
    d = max(1e-3, math.hypot(dx, dy))
    d2 = min(d, a + b - 0.5)
    cosA = max(-1, min(1, (a * a + d2 * d2 - b * b) / (2 * a * d2)))
    sinA = math.sqrt(1 - cosA * cosA)
    ux, uy = dx / d, dy / d
    nx, ny = -uy, ux
    best = None
    for sg in (1, -1):
        e = (sx + a * (cosA * ux + sg * sinA * nx), sy + a * (cosA * uy + sg * sinA * ny))
        if best is None or abs(e[0] - cx) > abs(best[0] - cx):
            best = e
    return best

def hang_pose(cx, p, sway=0.0, one_arm=False):
    p = max(0.0, min(1.0, p))
    e = p * p * (3 - 2 * p)
    bx = cx + sway
    if one_arm:
        bx = cx - 38 + sway
    neck_y = BAR_Y + 160 - 148 * e
    J = {}
    J["neck"] = (bx, neck_y)
    J["head"] = (bx, neck_y - 46)
    J["lsh"] = (bx - 28, neck_y + 6); J["rsh"] = (bx + 28, neck_y + 6)
    J["lha"] = (cx - 55, BAR_Y); J["rha"] = (cx + 55, BAR_Y)
    J["lel"] = ik(J["lsh"], J["lha"], 86, 86, bx)
    J["rel"] = ik(J["rsh"], J["rha"], 86, 86, bx)
    hip = (bx - sway * 0.5, neck_y + 150)
    J["hip"] = hip
    bend = 10 + 25 * e
    J["lkn"] = (hip[0] - 20, hip[1] + 82); J["rkn"] = (hip[0] + 20, hip[1] + 82)
    J["lft"] = (hip[0] - 14 - bend * 0.2, hip[1] + 160 - bend); J["rft"] = (hip[0] + 14 + bend * 0.2, hip[1] + 160 - bend)
    return J

def stand_pose(cx, kind, t=0.0):
    J = {}
    J["lft"] = (cx - 38, GROUND); J["rft"] = (cx + 38, GROUND)
    J["lkn"] = (cx - 27, GROUND - 85); J["rkn"] = (cx + 27, GROUND - 85)
    J["hip"] = (cx, GROUND - 170)
    ny = GROUND - 318
    J["neck"] = (cx, ny); J["head"] = (cx, ny - 46)
    J["lsh"] = (cx - 28, ny + 6); J["rsh"] = (cx + 28, ny + 6)
    if kind == "hips":
        J["lel"] = (cx - 80, ny + 75); J["rel"] = (cx + 80, ny + 75)
        J["lha"] = (cx - 32, ny + 145); J["rha"] = (cx + 32, ny + 145)
    elif kind == "flex":
        J["lel"] = (cx - 100, ny + 10); J["rel"] = (cx + 100, ny + 10)
        J["lha"] = (cx - 92, ny - 75); J["rha"] = (cx + 92, ny - 75)
    else:  # shake: Arme baumeln und zittern
        j = 14 * math.sin(t * 40)
        J["lel"] = (cx - 45 + j, ny + 85); J["rel"] = (cx + 45 - j, ny + 85)
        J["lha"] = (cx - 55 - j, ny + 170); J["rha"] = (cx + 55 + j, ny + 170)
    return J

def sit_pose(cx, phone=False, t=0.0):
    J = {}
    hy = GROUND - 28
    J["hip"] = (cx, hy)
    J["lkn"] = (cx - 78, GROUND - 14); J["rkn"] = (cx + 78, GROUND - 14)
    J["lft"] = (cx + 22, GROUND - 4); J["rft"] = (cx - 22, GROUND - 4)
    ny = hy - 135
    J["neck"] = (cx + 14, ny)
    J["lsh"] = (cx + 14 - 26, ny + 8); J["rsh"] = (cx + 14 + 26, ny + 8)
    if phone:
        J["head"] = (cx + 26, ny - 40)
        J["lel"] = (cx - 38, ny + 78); J["rel"] = (cx + 62, ny + 78)
        J["lha"] = (cx + 8, ny + 48); J["rha"] = (cx + 30, ny + 48)
    else:
        J["head"] = (cx + 30, ny - 34)
        J["lel"] = (cx - 50, ny + 70); J["rel"] = (cx + 72, ny + 70)
        J["lha"] = (cx - 72, GROUND - 22); J["rha"] = (cx + 86, GROUND - 22)
    return J

def lerp(A, B, u):
    return {k: (A[k][0] + (B[k][0] - A[k][0]) * u, A[k][1] + (B[k][1] - A[k][1]) * u) for k in A}

def ease(u):
    u = max(0.0, min(1.0, u))
    return u * u * (3 - 2 * u)

def figure(scene, who, lt):
    """-> (joints, count, info)"""
    base, segs = PLAN[scene][who]
    cx = CX[who]
    count = base
    info = {"one_arm": False}
    J = None
    for seg in segs:
        kind, t0, t1 = seg[0], seg[1], seg[2]
        if kind in ("pull", "onepull"):
            per = seg[3]
            tt = min(lt, t1) - t0
            if tt > 0:
                count += int(math.floor(tt / per + 0.5))
        if t0 <= lt < t1:
            u = (lt - t0)
            if kind in ("pull", "onepull"):
                ph = (u / seg[3]) % 1.0
                p = 0.5 - 0.5 * math.cos(2 * math.pi * ph)
                J = hang_pose(cx, p, sway=4 * math.sin(lt * 2.1), one_arm=(kind == "onepull"))
            elif kind in ("hang", "onehang"):
                J = hang_pose(cx, 0.03 + 0.03 * math.sin(lt * 3), sway=5 * math.sin(lt * 1.7),
                              one_arm=(kind == "onehang"))
            elif kind == "struggle":
                p = 0.22 * (0.5 - 0.5 * math.cos(2 * math.pi * u / 0.4))
                J = hang_pose(cx, p, sway=7 * math.sin(lt * 31))
            elif kind == "drop":
                v = ease(u / (t1 - t0))
                J = lerp(hang_pose(cx, 0), stand_pose(cx, seg[3], lt), v)
            elif kind == "jump":
                v = ease(u / (t1 - t0))
                J = lerp(stand_pose(cx, seg[3], lt), hang_pose(cx, 0), v)
                dy = -90 * math.sin(math.pi * v)
                J = {k: (x, y + dy * (1 - v)) for k, (x, y) in J.items()}
            elif kind in ("hips", "flex", "shake"):
                J = stand_pose(cx, kind, lt)
                if kind == "flex":
                    J = {k: (x, y - (4 * math.sin(lt * 18) if k in ("lha", "rha", "lel", "rel") else 0)) for k, (x, y) in J.items()}
            elif kind == "tosit":
                J = lerp(stand_pose(cx, "hips"), sit_pose(cx), ease(u / (t1 - t0)))
            elif kind == "sit":
                J = sit_pose(cx)
                J = {k: (x, y + (2 * math.sin(lt * 1.3) if k in ("head", "neck") else 0)) for k, (x, y) in J.items()}
            elif kind == "phone":
                J = sit_pose(cx, phone=True)
                info["phone"] = True
            if kind in ("onehang", "onepull"):
                info["one_arm"] = True
    if J is None:
        J = hang_pose(cx, 0)
    return J, count, info

# ---------------------------------------------------------------- drawing helpers
def seg(d, a, b, col, w):
    d.line([a, b], fill=col, width=w)
    r = w / 2
    for q in (a, b):
        d.ellipse([q[0] - r, q[1] - r, q[0] + r, q[1] + r], fill=col)

def draw_figure(d, J, col=WHITE, w=11, skip_right_arm=False):
    seg(d, J["neck"], J["hip"], col, w)
    seg(d, J["lsh"], J["rsh"], col, w)
    seg(d, J["lsh"], J["lel"], col, w); seg(d, J["lel"], J["lha"], col, w)
    if not skip_right_arm:
        seg(d, J["rsh"], J["rel"], col, w); seg(d, J["rel"], J["rha"], col, w)
    seg(d, J["hip"], J["lkn"], col, w); seg(d, J["lkn"], J["lft"], col, w)
    seg(d, J["hip"], J["rkn"], col, w); seg(d, J["rkn"], J["rft"], col, w)
    hx, hy = J["head"]; r = 34
    d.ellipse([hx - r, hy - r, hx + r, hy + r], outline=col, width=w - 1)

def ctext(d, x, y, txt, f, col, spacing=8):
    bb = d.multiline_textbbox((0, 0), txt, font=f, align="center", spacing=spacing)
    tw, th = bb[2] - bb[0], bb[3] - bb[1]
    x = max(30 + tw / 2, min(W - 30 - tw / 2, x))
    d.multiline_text((x - tw / 2 - bb[0], y - th / 2 - bb[1]), txt, font=f, fill=col, align="center", spacing=spacing)

def fmt(n):
    return f"{n:,}".replace(",", ".")

def make_bg():
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    bg = np.zeros((H, W, 3), np.float32)
    # Laternenlicht oben in der Mitte + Vignette
    lamp = np.exp(-(((xx - 540) / 520) ** 2 + ((yy - 760) / 760) ** 2)) * 26
    bg += lamp[..., None] * np.array([0.9, 0.95, 1.0])
    ground = np.clip((yy - GROUND) / 360, 0, 1) * 10
    bg += ground[..., None]
    return bg
BG = make_bg()

def draw_static(d):
    # Stange + Pfosten
    d.line([(40, BAR_Y), (1040, BAR_Y)], fill=(235, 235, 235), width=9)
    for px in (50, 1030):
        d.line([(px, BAR_Y), (px, GROUND)], fill=(150, 150, 150), width=12)
    d.line([(0, GROUND + 6), (W, GROUND + 6)], fill=(70, 70, 70), width=3)
    # HUD-Ecken
    m, L = 42, 70
    for (x, y, sx, sy) in ((m, m, 1, 1), (W - m, m, -1, 1), (m, H - m, 1, -1), (W - m, H - m, -1, -1)):
        d.line([(x, y), (x + sx * L, y)], fill=(200, 200, 200), width=4)
        d.line([(x, y), (x, y + sy * L)], fill=(200, 200, 200), width=4)

rng = np.random.default_rng(7)
RAIN = rng.random((260, 3))
SNOW = rng.random((110, 4))
DROPS = rng.random((400, 2))
SPRAY = rng.random((70, 3))

def to_arr(img):
    return np.asarray(img, dtype=np.float32)

def glow(img, rad, scale=4):
    small = img.resize((W // scale, H // scale), Image.BILINEAR).filter(ImageFilter.GaussianBlur(rad))
    return to_arr(small.resize((W, H), Image.BILINEAR))

# ---------------------------------------------------------------- frame
def render(t):
    scene, lt, sdur = scene_at(t)
    light = Image.new("RGB", (W, H)); d = ImageDraw.Draw(light)
    aura = Image.new("RGB", (W, H)); da = ImageDraw.Draw(aura)
    fade = 1.0

    if scene.startswith("card"):
        a = min(1.0, lt / 0.25, (sdur - lt) / 0.25)
        f = font(F_BLACK, 104)
        txt = CARD[scene]
        bb = d.textbbox((0, 0), txt, font=f); tw = bb[2] - bb[0]
        col = tuple(int(c * a) for c in WHITE)
        ctext(d, W / 2, 900, txt, f, col)
        lw = tw * ease(lt / 0.6)
        d.line([(W / 2 - lw / 2, 1000), (W / 2 + lw / 2, 1000)], fill=col, width=6)
        out = to_arr(light)
        out = out + glow(light, 6) * 1.1
        return np.clip(out, 0, 255).astype(np.uint8)

    # Szene einblenden
    fade = min(1.0, lt / 0.3)
    draw_static(d)

    # Wetter
    if scene == "day100":
        for i, (rx, ry, rs) in enumerate(RAIN):
            sp = 1900 + 900 * rs
            y = (ry * (H + 200) + lt * sp) % (H + 200) - 100
            x = rx * W - (y * 0.08)
            c = int(90 + 70 * rs)
            d.line([(x, y), (x - 6, y + 46)], fill=(c, c, int(c * 1.1)), width=2)
    if scene == "day365":
        for sx, sy, ss, sp in SNOW:
            y = (sy * (H + 100) + lt * (90 + 90 * sp)) % (H + 100) - 50
            x = (sx * W + 30 * math.sin(lt * 0.9 + sp * 9)) % W
            r = 2 + 3 * ss
            c = int(170 + 85 * ss)
            d.ellipse([x - r, y - r, x + r, y + r], fill=(c, c, c))
        # Schneedecke
        d.rectangle([0, GROUND + 8, W, GROUND + 22], fill=(120, 120, 125))

    figs = {w: figure(scene, w, lt) for w in ("M", "D", "O")}

    # Blut (ab Tag 100)
    if scene in ("day100", "day365"):
        cx = CX["O"]
        grow = 70 + 7 * lt if scene == "day100" else 150 + 6 * lt
        da.ellipse([cx - grow, GROUND - 10, cx + grow, GROUND + 16], fill=(150, 0, 0))
        d.ellipse([cx - grow, GROUND - 8, cx + grow, GROUND + 14], fill=(170, 10, 10))
        n = int(lt / 0.09)
        for i in range(max(0, n - 40), n):
            ts = i * 0.09
            age = lt - ts
            hand = (cx - 55) if DROPS[i % 400][0] < 0.5 else (cx + 55)
            if scene == "day365" and ts > ARM_BREAK and hand > cx:
                hand = cx - 55
            x = hand + (DROPS[i % 400][1] - 0.5) * 22
            y = BAR_Y + 12 + 0.5 * 2600 * age * age
            if y < GROUND - 6:
                d.ellipse([x - 5, y - 8, x + 5, y + 6], fill=RED)

    # Figuren
    for w in ("M", "D", "O"):
        J, cnt, info = figs[w]
        one = info["one_arm"] or (scene == "day365" and w == "O" and lt >= ARM_BREAK)
        if w == "O" and (scene != "day1" or lt > 4.8):
            pulse = 0.65 + 0.35 * math.sin(t * 9)
            ac = (int(255 * pulse), int(20 * pulse), int(20 * pulse))
            draw_figure(da, J, ac, w=46, skip_right_arm=one)
        draw_figure(d, J, WHITE, skip_right_arm=one)
        if w == "O" and scene in ("day100", "day365"):
            for k in ("lha", "rha") if not one else ("lha",):
                x, y = J[k]
                d.ellipse([x - 11, y - 11, x + 11, y + 11], fill=RED)
        if info.get("phone"):
            hx, hy = (J["lha"][0] + J["rha"][0]) / 2, J["lha"][1] - 6
            d.rounded_rectangle([hx - 17, hy - 28, hx + 17, hy + 28], 6, fill=(150, 200, 255))
            da.ellipse([hx - 70, hy - 90, hx + 70, hy + 60], fill=(40, 70, 120))
        if one and w == "O":
            sx, sy = J["rsh"]
            d.ellipse([sx - 10, sy - 10, sx + 10, sy + 10], fill=RED)

    # Abgerissener Arm
    if scene == "day365" and lt >= ARM_BREAK:
        J0, _, _ = figure("day365", "O", ARM_BREAK - 0.01)
        S, E, Hh = J0["rsh"], J0["rel"], J0["rha"]
        u = lt - ARM_BREAK
        cxm = ((S[0] + E[0] + Hh[0]) / 3, (S[1] + E[1] + Hh[1]) / 3)
        land_y = GROUND - 10
        fall = min(land_y - cxm[1], 0.5 * 2800 * u * u)
        landed = cxm[1] + fall >= land_y - 0.5
        ang = min(1.0, u / 0.55) * (math.pi / 2 + 0.15)
        ca, sa = math.cos(ang), math.sin(ang)
        def tr(q):
            x, y = q[0] - cxm[0], q[1] - cxm[1]
            x, y = x * ca - y * sa, x * sa + y * ca
            return (cxm[0] + 30 * min(1, u / 0.55) + x, cxm[1] + fall + y)
        pts = [tr(S), tr(E), tr(Hh)]
        if landed:  # flach auf den Boden legen
            ys = max(p[1] for p in pts)
            pts = [(p[0], land_y + (p[1] - ys) * 0.12) for p in pts]
        seg(d, pts[0], pts[1], WHITE, 11); seg(d, pts[1], pts[2], WHITE, 11)
        d.ellipse([pts[0][0] - 10, pts[0][1] - 10, pts[0][0] + 10, pts[0][1] + 10], fill=RED)
        # Blutspritzer aus der Schulter
        if u < 1.2:
            Jn = figs["O"][0]
            sx, sy = Jn["rsh"]
            for vx, vy, sz in SPRAY:
                age = u * (0.6 + 0.4 * sz)
                x = sx + (vx * 620 + 60) * age
                y = sy + (-(vy * 700) + 0.5 * 2600 * age) * age
                if y < GROUND:
                    r = 4 + 5 * sz
                    d.ellipse([x - r, y - r, x + r, y + r], fill=RED)
        # Blitz beim Abreißen
        if u < 0.12:
            da.ellipse([S[0] - 160, S[1] - 160, S[0] + 160, S[1] + 160], fill=(255, 60, 60))

    # HUD
    hf = font(F_BLACK, 104)
    ctext(d, W / 2, 160, HEADER[scene], hf, WHITE)
    lf = font(F_XB, 40); nf = font(F_BLACK, 84)
    for w, lab in (("M", "MOTIVATION"), ("D", "DISZIPLIN"), ("O", "BESESSENHEIT")):
        col = RED if w == "O" else WHITE
        ctext(d, CX[w], 292, lab, lf, RED if w == "O" else GREY)
        ctext(d, CX[w], 372, fmt(figs[w][1]), nf, col)
        if w == "O":
            ctext(da, CX[w], 372, fmt(figs[w][1]), nf, (200, 0, 0))

    # Gedanken
    for sc, w, t0, t1, txt in THOUGHTS:
        if sc == scene and t0 <= lt < t1:
            a = min(1.0, (lt - t0) / 0.15, (t1 - lt) / 0.15)
            J = figs[w][0]
            big = "BOOTE" in txt
            f = font(F_BLACK, 66 if big else 46)
            col = RED if w == "O" else WHITE
            col = tuple(int(c * a) for c in col)
            if w == "O":
                y = 640 if not big else 600
                x = CX[w] if not big else W / 2 + 120
            else:
                y = J["head"][1] - 120
                x = CX[w] + 40
            ctext(d, x, y, txt, f, col)
            if w == "O":
                ctext(da, x, y, txt, f, tuple(int(c * 0.7) for c in col))

    out = to_arr(light) + glow(light, 5) * 1.25 + glow(aura, 9) * 1.6
    out = BG + out
    # Finale Frage
    if scene == "day365" and lt >= FINAL_T:
        a = min(1.0, (lt - FINAL_T) / 0.35)
        out = out * (1 - 0.55 * a)
        q = Image.new("RGB", (W, H)); dq = ImageDraw.Draw(q)
        s = 1 + 0.25 * (1 - ease((lt - FINAL_T) / 0.35))
        f = font(F_BLACK, int(118 * s))
        ctext(dq, W / 2, 1030, "WELCHER\nBIST DU?", f, tuple(int(c * a) for c in WHITE), spacing=14)
        qr = Image.new("RGB", (W, H)); dqr = ImageDraw.Draw(qr)
        ctext(dqr, W / 2, 1030, "WELCHER\nBIST DU?", f, tuple(int(c * a) for c in RED), spacing=14)
        out = out + to_arr(q) * 0.9 + glow(qr, 10) * 2.2
    return np.clip(out * fade, 0, 255).astype(np.uint8)

if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "still":
        for ts in sys.argv[2:]:
            Image.fromarray(render(float(ts))).save(f"still_{ts}.png")
        sys.exit()
    n = int(DUR * FPS)
    out = sys.stdout.buffer
    for i in range(n):
        out.write(render(i / FPS).tobytes())
        if i % 150 == 0:
            print(f"frame {i}/{n}", file=sys.stderr)
