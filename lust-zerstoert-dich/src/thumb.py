"""Clickbait-Thumbnails (9:16 und 16:9) aus einem Standbild des Films.
Aufruf: python3 thumb.py <standbild.png> <anton.woff> <zielordner>"""
import sys, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance

src, FONT, out = sys.argv[1], sys.argv[2], sys.argv[3]
EMOJI = "/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf"
RED, YEL, WHITE = (230, 20, 20), (255, 214, 0), (255, 255, 255)
im = Image.open(src).convert("RGB")
W0, H0 = im.size
im = im.crop((0, 118, W0, H0 - 118))            # ohne Kinobalken
im = ImageEnhance.Contrast(ImageEnhance.Brightness(im).enhance(1.08)).enhance(1.15)

def fit(d, s, size, maxw):
    while True:
        f = ImageFont.truetype(FONT, size)
        if d.textlength(s, font=f) <= maxw or size < 30: return f
        size -= 4

def headline(img, l1, l2, y, w):
    d = ImageDraw.Draw(img)
    f1 = fit(d, l1, int(w * 0.16), w - 80)
    d.text((w / 2, y), l1, font=f1, fill=WHITE, anchor="mt", stroke_width=10, stroke_fill=(0, 0, 0))
    y2 = y + f1.size * 1.08
    f2 = fit(d, l2, int(w * 0.15), w - 140)
    tw = d.textlength(l2, font=f2)
    pad = 28
    d.rounded_rectangle([w / 2 - tw / 2 - pad, y2 - 6, w / 2 + tw / 2 + pad, y2 + f2.size * 1.12], 22, fill=YEL, outline=(0, 0, 0), width=6)
    d.text((w / 2, y2), l2, font=f2, fill=RED, anchor="mt", stroke_width=5, stroke_fill=(110, 0, 0))

def circle_arrow(img, cx, cy, r, ax, ay):
    d = ImageDraw.Draw(img)
    d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=RED, width=16)
    ang = math.atan2(cy - ay, cx - ax)
    tip = (cx - math.cos(ang) * (r + 10), cy - math.sin(ang) * (r + 10))
    d.line([(ax, ay), tip], fill=RED, width=22)
    for s in (-1, 1):
        a2 = ang + math.pi + s * 0.5
        d.line([tip, (tip[0] + math.cos(a2) * 70, tip[1] + math.sin(a2) * 70)], fill=RED, width=22)

def emoji(img, ch, x, y, size):
    f = ImageFont.truetype(EMOJI, 109)
    e = Image.new("RGBA", (160, 160), (0, 0, 0, 0))
    ImageDraw.Draw(e).text((80, 80), ch, font=f, embedded_color=True, anchor="mm")
    e = e.resize((size, size), Image.LANCZOS)
    img.paste(e, (int(x - size / 2), int(y - size / 2)), e)

# ---------- 9:16 (Instagram/TikTok-Cover)
VW, VH = 1080, 1920
cw = int(im.height * VW / VH)
cx0 = 1010 - cw // 2                                     # Held + Figur im Bild
v = im.crop((cx0, 0, cx0 + cw, im.height)).resize((VW, VH), Image.LANCZOS)
v = v.filter(ImageFilter.UnsharpMask(3, 120, 2))
# Handy-Leuchten im Kreis
sx = VW / cw; px, py = (1150 - cx0) * sx, (498 - 118) * sx + 40
circle_arrow(v, px, py, 175, 1010, py + 640)
headline(v, "NUR 1 VIDEO…", "DANN WAR ALLES WEG!", 150, VW)
emoji(v, "😳", 170, 1500, 190)
v.save(f"{out}/thumb_hochformat.jpg", quality=92)

# ---------- 16:9 (YouTube)
h = im.resize((1280, int(im.height * 1280 / im.width)), Image.LANCZOS)
H = Image.new("RGB", (1280, 720)); H.paste(h.crop((0, 0, 1280, min(720, h.height))).resize((1280, 720)), (0, 0))
sx = 1280 / im.width
circle_arrow(H, 1150 * sx, (498 - 118) * (720 / im.height) + 15, 70, 1180, 640)
d = ImageDraw.Draw(H)
f1 = fit(d, "NUR 1 VIDEO…", 120, 600)
d.text((40, 40), "NUR 1 VIDEO…", font=f1, fill=WHITE, stroke_width=8, stroke_fill=(0, 0, 0))
f2 = fit(d, "ALLES WEG!", 130, 560)
y2 = 40 + f1.size * 1.1
tw = d.textlength("ALLES WEG!", font=f2)
d.rounded_rectangle([28, y2, 28 + tw + 36, y2 + f2.size * 1.15], 16, fill=YEL, outline=(0, 0, 0), width=5)
d.text((46, y2 + 4), "ALLES WEG!", font=f2, fill=RED, stroke_width=4, stroke_fill=(110, 0, 0))
emoji(H, "😳", 640, 610, 130)
H.save(f"{out}/thumb.jpg", quality=92)
print("ok")
