"""NUR NOCH EIN VIDEO – animierter Kurzfilm (DE). 1920x1080, 30 fps, 180 s.
Baut auf den Figuren/Requisiten aus disziplin-kurzfilm/src/film.py auf.
Aufruf: python3 film.py <start_frame> <end_frame>  -> rohe RGB-Frames auf stdout
        python3 film.py still t1 t2 ...         -> still_<t>.png
VERT=1 -> Hochformat 1080x1920 (fuer den Short)."""
import math, os, sys
import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "disziplin-kurzfilm", "src"))
import film as F
from film import (W, H, FPS, TOP, BOT, BAR, WHITE, RED, DARK, F_BLACK, F_BOLD, F_SEMI, F_MONO,
                  font, clamp, ease, fadein, window, mul, lerp2, Ctx, bg, limb, hero, stand, run,
                  sit_front, lerpJ, demon, text, caption, redsay, clock, bedroom, blanket,
                  head_in_bed, phone_glow, city, dust)

DUR = 180.0
F.DUR = DUR
VERT = F.VERT
BLUE = (110, 180, 255)
PAPER = (238, 214, 120)

# ------------------------------------------------------------------ Requisiten
NOTES = [  # (x, y, text, Fallzeit global)
    (440, 300, "TRAINING\n18 UHR", 85.0),
    (600, 330, "BUCH\nLESEN", 89.0),
    (500, 450, "SA: TIM\n& LENA", 93.0),
]

def notes(c, t):
    for x, y, s, tf in NOTES:
        if t < tf:
            dx = dy = 0.0; rot = 0.0; a = 1.0
            if tf - 0.6 < t:  # wackeln vor dem Fallen
                rot = math.sin((t - tf) * 40) * 0.05
        else:
            u = t - tf
            if u > 1.6:
                # liegt am Boden
                c.d.polygon([(x - 50, 856), (x + 70, 852), (x + 74, 860), (x - 46, 862)], fill=mul(PAPER, 0.7))
                continue
            dy = min(860 - y, 0.5 * 1400 * u * u); dx = 40 * math.sin(u * 5)
            rot = 0.6 * math.sin(u * 4)
            a = 1.0
        cx, cy = x + 60 + dx, y + 55 + dy
        pts = []
        for px, py in ((-60, -55), (60, -55), (60, 55), (-60, 55)):
            pts.append((cx + px * math.cos(rot) - py * math.sin(rot), cy + px * math.sin(rot) + py * math.cos(rot)))
        c.d.polygon(pts, fill=PAPER)
        if t < tf:
            c.d.rectangle([cx - 14, cy - 60, cx + 14, cy - 48], fill=(200, 60, 60))
            c.d.multiline_text((cx, cy + 4), s, font=font(F_BOLD, 22), fill=(60, 50, 30), anchor="mm", align="center", spacing=4)

def nightstand_phone(c, lit=0.0, face_down=False):
    x, y = 600, 683
    col = (30, 30, 36) if face_down or lit <= 0 else mul((150, 200, 255), 0.4 + 0.6 * lit)
    c.d.rounded_rectangle([x - 34, y - 7, x + 34, y + 3], 3, fill=col, outline=(70, 70, 80), width=2)
    if lit > 0 and not face_down:
        c.g.ellipse([x - 140, y - 100, x + 140, y + 40], fill=mul((40, 80, 140), lit))

def sportbag(c, x=1480, y=860):
    d = c.d
    d.rounded_rectangle([x - 110, y - 90, x + 110, y], 30, fill=(46, 60, 90))
    d.arc([x - 70, y - 150, x + 70, y - 40], 200, 340, fill=(30, 36, 50), width=10)
    d.line([(x - 90, y - 50), (x + 90, y - 50)], fill=(80, 100, 140), width=5)

def dusty_book(c, x=520, y=690):
    d = c.d
    d.rectangle([x - 2, y - 22, x + 64, y], fill=(120, 60, 60))
    r = np.random.default_rng(3)
    for k in range(18):
        px, py = x + r.uniform(0, 62), y - 22 + r.uniform(0, 4)
        d.ellipse([px - 2, py - 1, px + 2, py + 1], fill=(170, 170, 170))

def gray_window(c):
    wx, wy, ww = 1380, 270, 230
    c.d.rectangle([wx + 4, wy + 4, wx + ww - 4, wy + ww - 4], fill=(150, 158, 170))
    c.d.line([(wx + ww / 2, wy), (wx + ww / 2, wy + ww)], fill=(60, 60, 70), width=6)
    c.d.line([(wx, wy + ww / 2), (wx + ww, wy + ww / 2)], fill=(60, 60, 70), width=6)

def battery(c, x, y, pct, a=1.0):
    col = RED if pct <= 20 else (230, 230, 230)
    c.d.rounded_rectangle([x - 50, y - 22, x + 44, y + 22], 6, outline=mul((200, 200, 200), a), width=4)
    c.d.rectangle([x + 46, y - 9, x + 54, y + 9], fill=mul((200, 200, 200), a))
    c.d.rectangle([x - 44, y - 16, x - 44 + 82 * pct / 100, y + 16], fill=mul(col, a))
    text(c, x + 120, y, f"{int(pct)} %", font(F_MONO, 34), col, a, anchor="mm", world=True)

def bubble(c, x, y, s, left=True, name=None, a=1.0, wmax=270, col=None):
    d = c.d
    f = font(F_SEMI, 26)
    tw = d.textlength(s, font=f)
    bw = min(wmax, tw + 40); bh = 60 + (30 if name else 0)
    x0 = x if left else x - bw
    fill = col or ((60, 62, 72) if left else (40, 110, 230))
    d.rounded_rectangle([x0, y, x0 + bw, y + bh], 22, fill=mul(fill, a))
    yy = y + 16
    if name:
        d.text((x0 + 20, yy), name, font=font(F_BOLD, 24), fill=mul((140, 200, 255), a)); yy += 30
    d.text((x0 + 20, yy), s, font=f, fill=mul(WHITE, a))

def big_phone(c, cx, cy, sw=340, sh=660):
    """grosses Handy, gibt Bildschirm-Rechteck zurueck"""
    d = c.d
    d.rounded_rectangle([cx - sw / 2 - 16, cy - sh / 2 - 16, cx + sw / 2 + 16, cy + sh / 2 + 16], 46, fill=(20, 20, 24), outline=(80, 80, 90), width=4)
    return (cx - sw / 2, cy - sh / 2, cx + sw / 2, cy + sh / 2)

def thumbs(c, cx, cy, sh, tx=0.0, ty=0.0):
    # Haende im Figurenstil (weiss), Daumen auf dem Bildschirm
    y0 = cy + sh / 2
    for sd in (-1, 1):
        limb(c.d, (cx + sd * 260, BOT + 40), (cx + sd * 200, y0 - 40), WHITE, 70)
        c.d.ellipse([cx + sd * 200 - 55, y0 - 110, cx + sd * 200 + 55, y0 + 10], fill=WHITE)
    limb(c.d, (cx + 200, y0 - 60), (cx + 90 + tx, y0 - 140 + ty), WHITE, 34)

FEED = np.random.default_rng(21).random((40, 3))

def feed(c, scr, lt, speed=320.0, a=1.0):
    x0, y0, x1, y1 = scr
    c.d.rectangle(scr, fill=mul((14, 14, 20), a))
    m = Image.new("L", (W, H), 0); ImageDraw.Draw(m).rectangle(scr, fill=255)
    sub = Image.new("RGB", (W, H)); sd = ImageDraw.Draw(sub)
    hh = 250
    off = (lt * speed) % (hh * len(FEED))
    for k in range(len(FEED)):
        y = y0 + 20 + k * hh - off
        if y > y1 or y + hh < y0:
            y2 = y + hh * len(FEED)
            if not (y0 - hh < y2 < y1): continue
            y = y2
        r_, g_, b_ = FEED[k]
        col = (int(90 + 150 * r_), int(40 + 120 * g_), int(80 + 170 * b_))
        sd.rounded_rectangle([x0 + 16, y, x1 - 16, y + hh - 70], 14, fill=mul(col, a))
        sd.rectangle([x0 + 16, y + hh - 56, x0 + 16 + 160 + 80 * r_, y + hh - 42], fill=mul((120, 120, 130), a))
        sd.polygon([((x0 + x1) / 2 - 18, y + 70), ((x0 + x1) / 2 - 18, y + 130), ((x0 + x1) / 2 + 30, y + 100)], fill=mul((255, 255, 255), a * 0.8))
    c.img.paste(sub, (0, 0), m)
    g = Image.new("RGB", (W, H)); ImageDraw.Draw(g).rectangle(scr, fill=mul((40, 60, 100), a))
    c.gimg.paste(Image.fromarray(np.maximum(np.asarray(c.gimg), np.asarray(g))), (0, 0))

def stool(c, x, seat):
    c.d.rectangle([x - 90, seat + 8, x + 90, seat + 26], fill=(50, 44, 48))
    c.d.rectangle([x - 80, seat + 26, x - 66, 860], fill=(40, 36, 40)); c.d.rectangle([x + 66, seat + 26, x + 80, 860], fill=(40, 36, 40))

def spot(c, cx=960, a=1.0):
    d = c.d
    d.polygon([(cx - 60, TOP), (cx + 60, TOP), (cx + 330, 900), (cx - 330, 900)], fill=mul((38, 38, 44), a))
    c.g.polygon([(cx - 60, TOP), (cx + 60, TOP), (cx + 260, 900), (cx - 260, 900)], fill=mul((25, 25, 30), a))
    d.ellipse([cx - 330, 870, cx + 330, 930], fill=mul((60, 60, 68), a))

def cable(c, p, q, sag, w=6, a=1.0, wob=0.0, t=0.0):
    pts = []
    for k in range(25):
        u = k / 24
        x = p[0] + (q[0] - p[0]) * u + wob * math.sin(u * 9 + t * 3) * math.sin(math.pi * u)
        y = p[1] + (q[1] - p[1]) * u + sag * math.sin(math.pi * u)
        pts.append((x, y))
    c.d.line(pts, fill=mul(BLUE, a), width=w, joint="curve")
    c.g.line(pts, fill=mul((40, 90, 170), a), width=w * 4, joint="curve")

def cuff(c, p, a=1.0):
    for k in range(3):
        c.d.ellipse([p[0] - 26, p[1] - 8 + k * 9 - 16, p[0] + 26, p[1] + 8 + k * 9 - 16], outline=mul(BLUE, a), width=4)
    c.g.ellipse([p[0] - 40, p[1] - 40, p[0] + 40, p[1] + 30], fill=mul((40, 90, 170), a))

def endcard_word(c, lt, word, y, size, t0=0.5, red_line=True):
    f = font(F_BLACK, size)
    n = int(clamp((lt - t0) / 1.6) * len(word) + 0.001)
    full_w = c.d.textlength(word, font=f)
    x0 = W / 2 - full_w / 2
    c.d.text((x0, y), word[:n], font=f, fill=WHITE, anchor="lm")
    if red_line:
        u = ease((lt - t0 - 1.7) / 0.9)
        if u > 0:
            c.d.rectangle([x0, y + size * 0.62, x0 + full_w * u, y + size * 0.62 + 14], fill=RED)
            c.g.rectangle([x0, y + size * 0.62 - 4, x0 + full_w * u, y + size * 0.62 + 18], fill=mul(RED, 0.8))

# ------------------------------------------------------------------ Szenen
def S_morning(c, lt):
    # 0..20  Morgen, Plaene an der Wand
    bedroom(c, sunrise=True)
    notes(c, 0.0)
    nightstand_phone(c, lit=clamp((lt - 14.8) / 0.2) * (0.6 + 0.4 * math.sin(lt * 6)) if 14.8 < lt < 18.5 else 0.0)
    blanket(c, 700)
    if lt < 3.5:
        J = sit_front(1020, 760, 1.0, 0.1, "knees"); eyes, mouth, look = ("closed" if lt < 1.4 else "open"), "smile", 0.0
    elif lt < 4.4:
        J = lerpJ(sit_front(1020, 760, 1.0, 0.1, "knees"), stand(1020, 860), ease((lt - 3.5) / 0.9)); eyes, mouth, look = "open", "smile", 0.0
    elif lt < 8.4:
        x = 1020 - ease((lt - 4.4) / 4.0) * 230
        J = run(x, 860, lt * 5, -1, amp=0.4, lean=0.3); eyes, mouth, look = "open", "smile", -0.8
    else:
        J = stand(790, 860); eyes, mouth, look = ("happy" if lt < 14.8 else "open"), ("smile" if lt < 14.8 else "flat"), -0.8
    hero(c, J, eyes, mouth, look)
    # Sonnenstrahl
    c.g.polygon([(1380, 270), (1610, 270), (1300, 860), (700, 860)], fill=(40, 24, 8))
    c.zoom = 1.0 + 0.04 * ease(lt / 20); c.zc = (900, 560)
    if lt > 14.8:
        for k in range(2):
            rr = 40 + ((lt * 90 + k * 40) % 80)
            c.g.arc([600 - rr, 683 - rr, 600 + rr, 683 + rr], 200, 340, fill=(60, 110, 180), width=4)

def S_title(c, lt):
    # 20..22.5
    a = window(lt, 0.15, 2.4, 0.3)
    text(c, W / 2, H / 2 - 20, "NUR NOCH EIN VIDEO", font(F_BLACK, 120), mul(WHITE, a), 1.0, role="mid")

def S_night(c, lt):
    # 22.5..48  Abend, erster Blick
    bedroom(c, moon=True)
    rise = ease((lt - 3.0) / 3.0)
    demon(c, 1290, 860 - 440 * rise + 40, 0.85, a=rise, eyes="droop", clip_y=700)
    J = sit_front(1020, 760, 1.0, 0.5, "phone")
    hero(c, J, "open", "flat", 0.0)
    phone_glow(c, J)
    c.zoom = 1.0 + 0.08 * ease(lt / 25.5); c.zc = (1100, 560)
    redsay(c, lt, 7.0, 10.0, "nur ein kurzer Blick.", 1130, 215, 54)
    redsay(c, lt, 12.0, 15.0, "niemand merkt es.", 1130, 215, 54)
    redsay(c, lt, 17.5, 21.5, "du hast es dir verdient.", 1130, 215, 54)

TIMES = [(0.0, "23:04", 78), (4.0, "00:37", 51), (8.0, "02:51", 29), (12.0, "04:16", 9)]

def S_lapse(c, lt):
    # 48..64  Zeitraffer der Nacht
    bedroom(c, moon=True)
    k = max(i for i, (t0, _, _) in enumerate(TIMES) if lt >= t0)
    t0, ts, pct = TIMES[k]
    clock(c, 560, 640, ts, True, False, scale=1.25)
    demon(c, 1290, 460, 0.85, a=0.75, eyes="droop", clip_y=700)
    J = sit_front(1020, 760, 1.0, 0.6 + 0.1 * k, "phone")
    F.TIRED[0] = k >= 1
    hero(c, J, "open" if k == 0 else "tired", "flat" if k < 2 else "frown", 0.0)
    phone_glow(c, J)
    battery(c, 1460, 210, pct)
    if lt - t0 < 0.25 and k > 0:
        c.flash = 0.25 * (1 - (lt - t0) / 0.25)
    c.zoom = 1.04 + 0.02 * k; c.zc = (900, 560)
    redsay(c, lt, 1.5, 4.5, "nur noch ein Video.", 1130, 215, 56)
    redsay(c, lt, 9.0, 12.0, "nur noch eine Stunde.", 1130, 215, 56)

def S_alarm(c, lt):
    # 64..72  Wecker, weggedrueckt
    bedroom(c, moon=False)
    gray_window(c)
    ring = 0.6 <= lt < 4.0
    clock(c, 595, 650, "7:00", True, ring and int(lt * 6) % 2 == 1)
    if ring:
        for k in range(3):
            rr = 60 + ((lt * 120 + k * 40) % 120)
            c.g.arc([595 - rr, 650 - rr, 595 + rr, 650 + rr], 200, 340, fill=mul(RED, 0.6), width=4)
    F.TIRED[0] = True
    head_in_bed(c, "tired" if 1.0 < lt < 4.5 else "closed", "frown")
    if 2.6 <= lt < 4.8:
        u = ease((lt - 2.6) / 0.9) if lt < 3.9 else 1 - ease((lt - 3.9) / 0.7)
        sh = (880, 690); hand = lerp2((900, 700), (600, 612), u); el = lerp2((860, 730), (740, 600), u)
        limb(c.d, sh, el, WHITE, 17); limb(c.d, el, hand, WHITE, 17)
    blanket(c)
    c.gray = 0.35

def S_message(c, lt):
    # 72..82  Nachricht von Tim, weggewischt
    cx, cy = 960, 560
    scr = big_phone(c, cx, cy)
    feed(c, scr, lt, 260)
    # Benachrichtigung
    if lt > 1.0:
        sl = ease((lt - 1.0) / 0.4)
        sw = ease((lt - 6.2) / 0.45)
        bx = scr[0] + 14 - 520 * sw
        by = scr[1] + 20 - 120 * (1 - sl)
        c.d.rounded_rectangle([bx, by, bx + 312, by + 96], 20, fill=(235, 236, 240))
        c.d.text((bx + 20, by + 16), "Tim", font=font(F_BOLD, 26), fill=(30, 30, 40))
        c.d.text((bx + 20, by + 52), "Kommst du Samstag?", font=font(F_SEMI, 25), fill=(50, 50, 60))
    tx = -150 * ease((lt - 6.2) / 0.45) if lt > 5.6 else 0.0
    ty = -200 * ease((lt - 5.6) / 0.5) * (1 - ease((lt - 7.0) / 0.5))
    thumbs(c, cx, cy, 660, tx, ty)
    c.zoom = 1.0 + 0.05 * ease(lt / 10); c.zc = (cx, cy - 100)
    c.gray = 0.25 + 0.3 * ease((lt - 6.5) / 2.5)

def S_gray(c, lt):
    # 82..102  das Leben wird grau
    t = 82.0 + lt
    bedroom(c, moon=False)
    gray_window(c)
    notes(c, t)
    dusty_book(c)
    sportbag(c)
    demon(c, 1290, 470, 0.8, a=0.85, eyes="droop", clip_y=700)
    J = sit_front(1020, 760, 1.0, 0.9, "phone")
    F.TIRED[0] = True
    hero(c, J, "tired", "frown", 0.0)
    phone_glow(c, J)
    c.gray = 0.55 + 0.4 * ease(lt / 18)
    c.zoom = 1.0 + 0.03 * ease(lt / 20); c.zc = (900, 560)
    redsay(c, lt, 5.5, 9.5, "die brauchst du nicht.", 1130, 215, 54)
    redsay(c, lt, 13.0, 17.0, "du hast ja mich.", 1130, 215, 58)

def S_chains(c, lt):
    # 102..130  gefesselt, der Schatten waechst
    spot(c)
    s = 1.0 + 0.75 * ease(lt / 24)
    top = 900 - 484 * s
    pulse = 0.5 + 0.5 * math.sin(lt * (3 + lt * 0.25))
    demon(c, 960, top, s, a=clamp(lt / 1.5), eyes="droop", smile=lt > 20)
    c.g.rectangle([0, TOP, W, BOT], fill=mul((40, 0, 0), 0.4 * pulse * ease(lt / 20)))
    stool(c, 960, 760)
    J = sit_front(960, 760, 1.0, 0.8, "phone")
    # Versuch, das Handy wegzulegen
    if 5.5 <= lt < 9.6:
        u = ease((lt - 5.5) / 2.2) if lt < 8.6 else 1 - ease((lt - 8.6) / 0.25)
        J["lha"] = lerp2(J["lha"], (960 - 150, 830), u); J["rha"] = lerp2(J["rha"], (960 + 150, 830), u)
        J["lel"] = lerp2(J["lel"], (960 - 95, 760), u); J["rel"] = lerp2(J["rel"], (960 + 95, 760), u)
        if 8.6 <= lt < 9.0: c.shake = (math.sin(lt * 100) * 12, math.cos(lt * 90) * 6)
    F.TIRED[0] = True
    eyes = "wide" if 8.6 <= lt < 10.5 else ("sad" if lt < 20 else "wide")
    hero(c, J, eyes, "o" if eyes == "wide" else "frown", 0.0)
    phone_glow(c, J)
    # Kabel: Handgelenke -> Haende des Schattens
    hr = 62 * s
    for side, sd in (("lha", -1), ("rha", 1)):
        wr = lerp2(J[side], J[side[0] + "el"], 0.25)
        dh = (960 + sd * 140 * s, top + 2 * hr + 300 * s)
        tight = 1.0 if 7.8 <= lt < 9.2 else 0.0
        cable(c, wr, dh, (-40 if tight else 60), 6, a=clamp(lt / 3), wob=0 if tight else 18, t=lt)
        cuff(c, wr, clamp(lt / 3))
    redsay(c, lt, 11.0, 13.8, "du brauchst mich.", 420, 420, 52)
    redsay(c, lt, 16.0, 19.2, "du brauchst mich.", 1500, 420, 76)
    if 21.5 <= lt < 26.2:
        al = window(lt, 21.5, 26.2, 0.15)
        text(c, W / 2 + math.sin(lt * 60) * 6, H / 2 - 40 + math.cos(lt * 47) * 5, "DU BRAUCHST MICH.", font(F_BLACK, 150), RED, al, glow=True, role="big")
        c.shake = (math.sin(lt * 80) * 10, math.cos(lt * 70) * 8)
        if lt < 21.7: c.flash = 0.35
    c.zoom = 1.0 + 0.1 * ease(lt / 26); c.zc = (960, 600)
    if lt > 26.2: c.fade = 0.0

def S_reflect(c, lt):
    # 130..141  schwarzer Bildschirm, Spiegelbild
    cx, cy = 960, 560
    scr = big_phone(c, cx, cy)
    if lt < 2.0:
        feed(c, scr, lt, 260, a=1.0)
    else:
        c.d.rectangle(scr, fill=(6, 6, 8))
        # Spiegelbild im schwarzen Glas
        a = 0.28 * ease((lt - 2.2) / 1.5)
        hx, hy, r = cx, cy - 40, 130
        col = mul((200, 205, 215), a)
        c.d.ellipse([hx - r, hy - r, hx + r, hy + r], fill=col)
        c.d.polygon([(hx - 60, hy + r - 10), (hx + 60, hy + r - 10), (hx + 170, scr[3]), (hx - 170, scr[3])], fill=col)
        F.TIRED[0] = True
        F.face(c.d, hx, hy, r, "sad", "frown", 0.0, col=mul((10, 10, 14), 1.0))
        # Glas-Reflex
        c.d.polygon([(scr[0], scr[1] + 80), (scr[0] + 120, scr[1]), (scr[0] + 170, scr[1]), (scr[0], scr[1] + 150)], fill=(22, 22, 28))
    thumbs(c, cx, cy, 660)
    c.gray = 0.8
    c.zoom = 1.0 + 0.06 * ease(lt / 11); c.zc = (cx, cy - 60)
    caption(c, lt, 4.5, 9.8, "„Wann hab ich aufgehört zu leben?“", size=50, y=TOP + 70)

def S_letgo(c, lt):
    # 141..152  Handy weg, Kabel reissen
    bedroom(c, moon=True)
    face_down = lt >= 2.4
    nightstand_phone(c, 0.0, face_down=True) if face_down else None
    fade_dem = 1 - 0.75 * ease((lt - 2.5) / 3.0)
    demon(c, 1290, 460 + 120 * ease((lt - 2.5) / 6), 0.85 * (1 - 0.3 * ease((lt - 2.5) / 6)), a=fade_dem, eyes="droop", clip_y=700)
    J = sit_front(1020, 760, 1.0, 0.6, "phone")
    if lt < 2.4:
        u = ease(lt / 2.2)
        J["rha"] = lerp2(J["rha"], (640, 676), u); J["rel"] = lerp2(J["rel"], (900, 690), u)
        J["lha"] = lerp2(J["lha"], (980, 780), u); J["lel"] = lerp2(J["lel"], (960, 720), u)
    else:
        J = sit_front(1020, 760, 1.0, 0.3 * (1 - ease((lt - 7.5) / 1.5)) + 0.0, "knees")
    F.TIRED[0] = True
    det = lt >= 8.0
    hero(c, J, "angry" if det else "sad", "flat" if det else "frown", 0.4 if not det else 0.2)
    if lt < 2.4:
        hx, hy = J["rha"]
        c.d.rounded_rectangle([hx - 16, hy - 26, hx + 16, hy + 26], 5, fill=(150, 200, 255))
        c.g.ellipse([hx - 160, hy - 200, hx + 160, hy + 90], fill=(30, 60, 110))
        for side in ("lha", "rha"):
            wr = lerp2(J[side], J[side[0] + "el"], 0.25)
            cable(c, wr, (1290 + (140 if side == "rha" else -140) * 0.85, 460 + (124 + 300) * 0.85), 40, 5, a=0.9, wob=6, t=lt)
            cuff(c, wr, 0.9)
    elif lt < 3.6:
        u = (lt - 2.4) / 1.2
        r = np.random.default_rng(4)
        for k in range(26):
            ang = r.uniform(0, 2 * math.pi); sp = r.uniform(200, 700)
            x = 1000 + math.cos(ang) * sp * u; y = 700 + math.sin(ang) * sp * u + 400 * u * u
            c.d.line([(x, y), (x + 20 * math.cos(ang), y + 20 * math.sin(ang))], fill=mul(BLUE, 1 - u), width=5)
            c.g.ellipse([x - 20, y - 20, x + 20, y + 20], fill=mul((40, 90, 170), 1 - u))
        if lt < 2.6: c.flash = 0.35
        c.shake = (math.sin(lt * 90) * 10 * (1 - u), 0)
    c.gray = 0.7 - 0.25 * ease((lt - 2.5) / 8)
    c.zoom = 1.0 + 0.05 * ease(lt / 11); c.zc = (1000, 560)
    redsay(c, lt, 4.2, 7.4, "du kommst zurück.", 1130, 215, 42)
    caption(c, lt, 8.4, 10.8, "„Nein.“", size=64)

def S_curtain(c, lt):
    # 152..158  Vorhang auf, Morgengrauen
    bedroom(c, sunrise=True)
    wx, wy, ww = 1380, 270, 230
    op = ease((lt - 1.0) / 1.6)
    c.d.rectangle([wx - 30, wy - 30, wx + ww / 2 - op * 130, wy + ww + 40], fill=(70, 40, 50))
    c.d.rectangle([wx + ww / 2 + op * 130, wy - 30, wx + ww + 30, wy + ww + 40], fill=(70, 40, 50))
    nightstand_phone(c, 0.0, face_down=True)
    blanket(c, 700)
    J = stand(1230, 860, 0.3 * (1 - op))
    J["rel"] = (J["neck"][0] + 60, J["neck"][1] + 40); J["rha"] = (J["neck"][0] + 110, J["neck"][1] - 10 + 30 * (1 - op))
    F.TIRED[0] = lt < 2.5
    hero(c, J, "open" if op < 0.5 else "happy", "flat" if op < 0.5 else "smile", 0.8)
    c.g.polygon([(1380, 270), (1610, 270), (1300, 860), (700, 860)], fill=mul((70, 40, 12), op))
    c.gray = 0.4 * (1 - op)
    c.zoom = 1.03 + 0.04 * ease(lt / 6); c.zc = (1250, 560)

def S_chat(c, lt):
    # 158..163  „Bin dabei.“
    cx, cy = 960, 560
    scr = big_phone(c, cx, cy)
    c.d.rectangle(scr, fill=(16, 18, 24))
    c.d.rectangle([scr[0], scr[1], scr[2], scr[1] + 70], fill=(30, 32, 40))
    c.d.text((scr[0] + 24, scr[1] + 35), "Tim", font=font(F_BOLD, 30), fill=WHITE, anchor="lm")
    bubble(c, scr[0] + 16, scr[1] + 100, "Kommst du Samstag?", True)
    msg = "Bin dabei."
    if lt < 2.2:
        n = int(clamp((lt - 0.4) / 1.4) * len(msg))
        c.d.rounded_rectangle([scr[0] + 14, scr[3] - 70, scr[2] - 14, scr[3] - 16], 24, fill=(40, 42, 52))
        cur = "|" if int(lt * 3) % 2 == 0 else ""
        c.d.text((scr[0] + 34, scr[3] - 43), msg[:n] + cur, font=font(F_SEMI, 26), fill=WHITE, anchor="lm")
    else:
        u = ease((lt - 2.2) / 0.3)
        bubble(c, scr[2] - 16, scr[1] + 190 + 60 * (1 - u), msg, False, a=u)
        c.d.rounded_rectangle([scr[0] + 14, scr[3] - 70, scr[2] - 14, scr[3] - 16], 24, fill=(40, 42, 52))
    if lt > 3.4:
        bubble(c, scr[0] + 16, scr[1] + 270, "Endlich! 10 Uhr im Park.", True, a=ease((lt - 3.4) / 0.3), wmax=320)
    thumbs(c, cx, cy, 660, 0, -60 * (0.5 + 0.5 * math.sin(lt * 14)) if lt < 2.0 else 0)
    c.zoom = 1.0 + 0.04 * ease(lt / 5); c.zc = (cx, cy - 80)

def S_dawnrun(c, lt):
    # 163..172  Laufen in den Sonnenaufgang
    city(c, lt, 380, dawn=True, lights=False)
    c.g.ellipse([1250, 520, 1750, 1020], fill=(170, 100, 36))
    J = run(860, 860, lt * 9, 1, amp=0.9, lean=0.8)
    hero(c, J, "open", "smile", 0.8)
    caption(c, lt, 1.0, 4.6, "Das echte Leben ist langsamer.", y=TOP + 90)
    caption(c, lt, 5.4, 8.8, "Aber es ist echt.", y=TOP + 90, size=64)
    c.zoom = 1.0 + 0.03 * ease(lt / 9); c.zc = (900, 560)

def S_end(c, lt):
    # 172..180
    dust(c, lt, None, 0.6)
    if VERT:
        endcard_word(c, lt, "WÄHL DAS ECHTE.", H / 2 - 140, 96)
        text(c, W / 2, H / 2 + 40, "Kämpfst du gerade auch dagegen?\nDu bist nicht allein.\nSchreib heute Abend einem Freund.",
             font(F_SEMI, 34), (200, 200, 205), fadein(lt, 3.2, 0.8), world=True, spacing=10)
    else:
        endcard_word(c, lt, "WÄHL DAS ECHTE.", H / 2 - 110, 140)
        text(c, W / 2, H / 2 + 110, "Kämpfst du gerade auch dagegen? Du bist nicht allein.\nSchreib heute Abend einem Freund.",
             font(F_SEMI, 40), (200, 200, 205), fadein(lt, 3.2, 0.8), world=True, spacing=12)
    c.fade = clamp((DUR - 172 - lt) / 1.6)

SCENES = [
    (0.0, 20.0, "sunrise_room", S_morning),
    (20.0, 22.5, "black", S_title),
    (22.5, 48.0, "bedroom", S_night),
    (48.0, 64.0, "bedroom", S_lapse),
    (64.0, 72.0, "bedroom", S_alarm),
    (72.0, 82.0, "room", S_message),
    (82.0, 102.0, "room", S_gray),
    (102.0, 130.0, "void", S_chains),
    (130.0, 141.0, "black", S_reflect),
    (141.0, 152.0, "bedroom", S_letgo),
    (152.0, 158.0, "sunrise_room", S_curtain),
    (158.0, 163.0, "sunrise_room", S_chat),
    (163.0, 172.0, "dawn_city", S_dawnrun),
    (172.0, 180.0, "black", S_end),
]

def render(t):
    F.TIRED[0] = False
    for a, b, bgn, fn in SCENES:
        if a <= t < b or (fn is S_end and t >= a):
            lt = t - a
            c = Ctx(bg(bgn))
            c.fade = 1.0; c.gray = 0.0
            fn(c, lt)
            hard_in = fn in (S_title, S_reflect)
            c.fade = min(c.fade, 1.0 if hard_in else clamp(lt / 0.35), clamp((b - a - lt) / 0.25) if fn is not S_end else 1.0)
            break
    out = np.asarray(c.img, np.float32)
    gl = F.glow_arr(c.gimg, 9)
    out = out + gl * 1.4 + F.glow_arr(c.img, 14, 8) * 0.12
    if c.gray > 0:
        lum = out @ np.array([0.299, 0.587, 0.114], np.float32)
        out = out * (1 - c.gray) + lum[..., None] * c.gray * 0.92
    if c.flash > 0:
        out = out + 255 * c.flash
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
        return F.vertical(out, c, fn, lt, b - a)
    out[:BAR] = 0; out[H - BAR:] = 0
    return out

# Hochformat: Bildausschnitt pro Szene
def focus_x(fn, lt):
    if fn is S_morning: return 1000 - ease((lt - 4.4) / 4.0) * 200 if lt > 4.4 else 1000
    if fn in (S_night, S_lapse, S_gray, S_letgo): return 1060
    if fn is S_alarm: return 760
    if fn is S_curtain: return 1280
    if fn is S_dawnrun: return 900
    return 960
F.focus_x = focus_x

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
