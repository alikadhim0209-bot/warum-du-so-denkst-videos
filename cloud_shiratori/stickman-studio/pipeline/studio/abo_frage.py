# -*- coding: utf-8 -*-
"""Abo-Knopf und Endfrage (nur Schrift). Regeln von Ali: 04.12.2026 dezent, nicht gesprochen;
07.12.2026: Knopf immer AM ENDE des Videos, ABONNIEREN und "+ FOLGEN" nebeneinander (folgen=True),
Endfrage mit zwei ganzen Saetzen, nie A/B.

A) cairo-Videos (1080 x 1920):
     abo_overlay(cr, tau, mitte=(x, y), folgen=True)    tau = Sekunden seit Beginn (Zeit der FERTIGEN Fassung), 0..dauer(folgen)
     frage_overlay(cr, "WELPE ODER KATZE?", "SCHREIB ES UNTEN!", tau)
   Klicks fallen bei tau = KLICK (Abonnieren) und KLICK2 (+ Folgen). Ton: klick_einmischen(video, ziel, [start + KLICK, start + KLICK2])
   Empfohlene Lage am Ende (ueber der Endfrage): mitte=ENDE_MITTE
B) Fertige Videos ohne cairo (Blender, Remotion, Clips): Overlay + Klick per ffmpeg
     python abo_frage.py video.mp4 ziel.mp4 --ende --folgen [--frage "BLEIBST DU LIEGEN - ODER RENNST DU?" --frage2 "SCHREIB IN DIE KOMMENTARE, WAS DU TUST." --frage-ab 34]
Vorher Einzelbilder ansehen: Stelle nie auf Gesichtern/Untertiteln, y 250-1450, rechts 150 px frei.
Wird das Video nachtraeglich beschleunigt, den Klick erst DANACH einmischen (Zeiten der Endfassung).
C) ENDKARTE fuer alle Videos (Ali 07.12.2026, Look = Schlusskarte Horror-Roulette "Der Aufhocker"):
     python abo_frage.py video.mp4 ziel.mp4 --endkarte --frage "ZURUECK INS DUNKLE ODER IM LICHT BLEIBEN?" --rot DUNKLE --gelb LICHT
            --kasten "ICH HOLE MIA" --kasten "ICH BLEIBE IM LICHT" [--kasten "ICH RUFE MAMA"] [--aufruf "..."] [--dauer 4] [--loop 0.6]
   Pipelines (PIL/numpy/cairo): ek = Endkarte(kaesten=[...], frage="...", rot=[...], gelb=[...]);
     ek.zeichne(bild, t, video_dauer, erstes_bild)  /  ek.zeichne_cairo(surface, t, video_dauer, erstes_bild);  Klicks: ek.klicks(video_dauer)"""
import argparse
import math
import subprocess
import tempfile
from pathlib import Path

import cairo

KLICK_WAV = Path(__file__).resolve().with_name("abo_klick.wav")
DAUER, KLICK = 2.5, 1.2
KLICK2, DAUER_FOLGEN = 2.0, 3.3          # zweiter Klick auf "+ FOLGEN"
ENDE_MITTE = (465, 1150)                  # ueber der Endfrage (y 1310/1395), rechts 150 px frei


def dauer(folgen=False):
    return DAUER_FOLGEN if folgen else DAUER
KLICK_DB = -5.0


def _weich(u):
    u = min(max(u, 0.0), 1.0)
    return u * u * (3 - 2 * u)


def _rund(cr, x, y, w, h, r):
    cr.new_sub_path()
    for cx, cy, a in ((x + w - r, y + r, -90), (x + w - r, y + h - r, 0), (x + r, y + h - r, 90), (x + r, y + r, 180)):
        cr.arc(cx, cy, r, math.radians(a), math.radians(a + 90))
    cr.close_path()


def _text(cr, s, x, y, groesse, farbe, rand=0.0, maxb=None):
    cr.select_font_face("Impact", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_NORMAL)
    cr.set_font_size(groesse)
    e = cr.text_extents(s)
    if maxb and e.x_advance > maxb:
        cr.set_font_size(groesse * maxb / e.x_advance)
        e = cr.text_extents(s)
    cr.new_path()
    cr.move_to(x - e.x_advance / 2, y + cr.text_extents("H").height / 2)
    cr.text_path(s)
    if rand:
        cr.set_line_join(cairo.LINE_JOIN_ROUND); cr.set_line_width(rand)
        cr.set_source_rgb(0, 0, 0); cr.stroke_preserve()
    cr.set_source_rgb(*farbe); cr.fill()


def _knopf(cr, cx, breite, h, farbe, text, textfarbe, haken=False):
    _rund(cr, cx - breite / 2, -h / 2 + 6, breite, h, h * .3); cr.set_source_rgba(0, 0, 0, .22); cr.fill()
    _rund(cr, cx - breite / 2, -h / 2, breite, h, h * .3); cr.set_source_rgb(*farbe); cr.fill()
    if haken:
        _text(cr, text, cx - breite * .07, 0, h * .54, textfarbe, maxb=breite * .68)
        hx = cx + breite * .36
        cr.move_to(hx - h * .17, 0); cr.line_to(hx - h * .04, h * .14); cr.line_to(hx + h * .20, -h * .16)
        cr.set_source_rgb(*textfarbe); cr.set_line_width(h * .1); cr.set_line_cap(cairo.LINE_CAP_ROUND); cr.stroke()
    else:
        _text(cr, text, cx, 0, h * .54, textfarbe, maxb=breite * .84)


def abo_overlay(cr, tau, mitte=(300, 360), breite=310, alpha=.85, folgen=False):
    d = dauer(folgen)
    if not 0 <= tau < d:
        return
    a = alpha * _weich(tau / .25) * (1 - _weich((tau - (d - .35)) / .35))
    h = breite * .27
    grau, weiss = (.45, .46, .50), (.97, .97, .97)
    druck = max(0.0, 1 - abs(tau - KLICK - .05) / .13)
    if folgen:
        druck = max(druck, max(0.0, 1 - abs(tau - KLICK2 - .05) / .13))
    z = (.8 + .2 * _weich(tau / .3)) * (1 - .1 * druck)
    b = breite * (.86 if folgen else 1.0)
    abst = 24
    xa = -(b + abst) / 2 if folgen else 0.0          # Mitte ABONNIEREN
    xf = (b + abst) / 2                               # Mitte + FOLGEN
    cr.save(); cr.push_group()
    cr.translate(*mitte)
    cr.save(); cr.scale(z, z)
    if tau >= KLICK:
        _knopf(cr, xa, b, h, grau, "ABONNIERT", weiss, haken=True)
    else:
        _knopf(cr, xa, b, h, (.88, .10, .12), "ABONNIEREN", (1, 1, 1))
    if folgen:
        if tau >= KLICK2:
            _knopf(cr, xf, b, h, grau, "GEFOLGT", weiss, haken=True)
        else:
            _knopf(cr, xf, b, h, (.99, .17, .33), "+ FOLGEN", (1, 1, 1))
    cr.restore()
    # Mauszeiger: faehrt von unten rechts heran, klickt ABONNIEREN, dann (folgen) "+ FOLGEN", bleibt kurz
    zx, zy = xa * z + b * .22, h * .34
    u = _weich((tau - .25) / (KLICK - .33))
    px = zx + (1 - u) * breite * .36
    py = zy + (1 - u) * h * 1.5 - math.sin(math.pi * u) * h * .25
    klicks = [KLICK]
    if folgen:
        klicks.append(KLICK2)
        v = _weich((tau - (KLICK + .2)) / (KLICK2 - KLICK - .28))
        px += v * (xf - xa) * z
        py -= math.sin(math.pi * v) * h * .35
    for k in klicks:
        if 0 <= tau - k < .3:      # Klick-Ring
            f = (tau - k) / .3
            cr.new_path(); cr.arc(px, py, 10 + 38 * f, 0, 2 * math.pi)
            cr.set_source_rgba(1, 1, 1, 1 - f); cr.set_line_width(5); cr.stroke()
    cr.translate(px, py); s = breite / 310 * (1 - .12 * druck); cr.scale(s, s)
    cr.new_path(); cr.move_to(0, 0)
    for x, y in ((0, 58), (14, 45), (24, 68), (36, 63), (26, 41), (44, 40)):
        cr.line_to(x, y)
    cr.close_path(); cr.set_source_rgb(1, 1, 1); cr.fill_preserve()
    cr.set_source_rgb(.1, .08, .1); cr.set_line_width(4.5); cr.set_line_join(cairo.LINE_JOIN_ROUND); cr.stroke()
    cr.pop_group_to_source(); cr.paint_with_alpha(a); cr.restore()


def frage_overlay(cr, zeile1, zeile2, tau, y1=1310, y2=1395, x=505, groesse=90, alpha=.82, aus=1.0):
    """Endfrage, ca. 20 % kleiner als die grossen Untertitel, leicht transparent. aus: 1..0 zum Ausblenden."""
    for s, y, g, farbe, ab in ((zeile1, y1, groesse, (1.0, .86, .12), 0.0), (zeile2, y2, groesse * .8, (1, 1, 1), .5)):
        if not s or tau < ab or aus <= 0:
            continue
        cr.save(); cr.push_group()
        z = .85 + .15 * _weich((tau - ab) / .25)
        cr.translate(x, y); cr.scale(z, z)
        _text(cr, s, 0, 0, g, farbe, rand=g * .2, maxb=620)
        cr.pop_group_to_source(); cr.paint_with_alpha(alpha * aus * _weich((tau - ab) / .2)); cr.restore()


def klick_einmischen(video, ziel, t_klick, db=KLICK_DB, bild_args=("-c:v", "copy")):
    """Mischt abo_klick.wav bei t_klick (s oder Liste von s) in den Ton von video; Limiter haelt die Spitze unter -1,5 dBTP."""
    zeiten = t_klick if isinstance(t_klick, (list, tuple)) else [t_klick]
    n = len(zeiten)
    teile = f"[1:a]volume={db}dB,asplit={n}" + "".join(f"[s{i}]" for i in range(n)) + ";" if n > 1 else ""
    quelle = (lambda i: f"[s{i}]") if n > 1 else (lambda i: f"[1:a]volume={db}dB,")
    for i, t in enumerate(zeiten):
        ms = int(round(t * 1000))
        teile += f"{quelle(i)}adelay={ms}:all=1[k{i}];" if n > 1 else f"{quelle(i)}adelay={ms}:all=1[k{i}];"
    f = (teile + "[0:a]" + "".join(f"[k{i}]" for i in range(n)) + f"amix=inputs={n + 1}:duration=first:normalize=0,"
         "aresample=192000,alimiter=limit=0.8:attack=3:release=50:level=false,aresample=48000[a]")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-i", str(KLICK_WAV), "-filter_complex", f,
                    "-map", "0:v", "-map", "[a]", *bild_args, "-c:a", "aac", "-b:a", "192k",
                    "-movflags", "+faststart", str(ziel)], check=True)


def video_einbauen(video, ziel, start, mitte=(300, 360), frage=None, frage2="SCHREIB ES UNTEN!", frage_ab=None,
                   folgen=False, ende=False):
    """ffmpeg-Weg fuer fertige Videos: transparente PNG-Folge zeichnen, auflegen, Klick einmischen."""
    q = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                        "stream=width,height,r_frame_rate:format=duration", "-of", "default=nw=1", str(video)],
                       capture_output=True, text=True, check=True).stdout
    d = dict(z.split("=", 1) for z in q.split())
    w, h, dauer = int(d["width"]), int(d["height"]), float(d["duration"])
    num, den = map(int, d["r_frame_rate"].split("/"))
    fps = num / den
    if ende:                       # Knopf endet 0,2 s vor Videoende, Frage erscheint gleichzeitig
        start = max(0.0, dauer - globals()["dauer"](folgen) - .2)
        if frage and frage_ab is None:
            frage_ab = start
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        for n in range(int(math.ceil(dauer * fps))):
            s = cairo.ImageSurface(cairo.FORMAT_ARGB32, w, h); cr = cairo.Context(s)
            cr.scale(w / 1080, h / 1920)
            abo_overlay(cr, n / fps - start, mitte, folgen=folgen)
            if frage and frage_ab is not None and n / fps >= frage_ab:
                frage_overlay(cr, frage, frage2, n / fps - frage_ab)
            s.write_to_png(str(tmp / f"o{n:05d}.png"))
        roh = tmp / "o.mp4"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-framerate", d["r_frame_rate"],
                        "-i", str(tmp / "o%05d.png"), "-filter_complex", "[0:v][1:v]overlay=eof_action=pass,format=yuv420p[v]",
                        "-map", "[v]", "-map", "0:a", "-c:v", "libx264", "-crf", "17", "-c:a", "copy", str(roh)], check=True)
        klick_einmischen(roh, ziel, [start + KLICK] + ([start + KLICK2] if folgen else []))


# ===================================================================================================
# C) ENDKARTE (Ali 07.12.2026): Look der Schlusskarte von Horror-Roulette "Der Aufhocker"
#    (Code-Vorbild: horror-roulette/sicherung_aufhocker_60s/post_a.py, schlusskarte1 + box_fest).
#    Dunkler Schleier, Frage oben (Schluesselwoerter rot/gelb), darunter Hand + "SCHREIB ES IN DIE KOMMENTARE",
#    dann 2-4 Kaesten 780 px breit (150 px Rand je Seite) (rot, gelb, blau, orange umrandet), nie A/B/1/2. Darunter Abo + Folgen mit Klick.
#    Alles als ein Block um die Bildmitte (y 300-1450). Liegt UEBER dem Videoende, verlaengert nichts.
#    Loop: in den letzten LOOP s blendet das Bild weich ins erste Bild des Videos (Karte blendet mit aus).
# ===================================================================================================
EK_W, EK_H = 1080, 1920
EK_KX, EK_KW = 540, 780                        # Mitte und Breite der Kaesten: x 150-930, links und rechts 150 px frei (Ali 07.12.)
EK_WEISS, EK_ROT, EK_GELB = (255, 255, 255), (255, 52, 40), (255, 214, 40)
EK_RAHMEN = [EK_ROT, EK_GELB, (120, 190, 255), (255, 140, 30)]
EK_AUFRUF = "SCHREIB ES IN DIE KOMMENTARE"
EK_DAUER, EK_LOOP, EK_AUS = 4.0, 0.6, 0.28     # Karte s, weiche Blende ins erste Bild s, Ausblenden ohne Loop s
EK_OBEN, EK_UNTEN = 300, 1450                  # sicherer Bereich (A2)
EK_FRAGE_B = 780                               # Frage hoechstens 780 px breit (x 150-930, wie die Kaesten)
EK_SCHRIFTEN = [Path(__file__).resolve().with_name("Anton-Regular.ttf"),
                Path(r"C:\Users\Alika\OneDrive\Desktop\my-video\horror_roulette\vorlage\fonts\Anton-Regular.ttf"),
                Path(r"C:\Windows\Fonts\impact.ttf")]
_EK_FC = {}


def _ek_font(n):
    from PIL import ImageFont
    n = int(round(n))
    if n not in _EK_FC:
        for p in EK_SCHRIFTEN:
            if p.is_file():
                _EK_FC[n] = ImageFont.truetype(str(p), n)
                break
        else:
            raise SystemExit("Schrift Anton/Impact fehlt")
    return _EK_FC[n]


def _ek_tl(s, f):
    return f.getlength(s)


def _ek_eo(u):
    u = min(1.0, max(0.0, u)); return 1 - (1 - u) ** 3


def _ek_back(u):                                   # Pop-in mit Ueberschwingen (wie Aufhocker)
    u = min(1.0, max(0.0, u)); c = 1.9
    return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2


def _ek_umbruch(woerter, f, maxb, zeilen):
    """Woerter auf genau `zeilen` Zeilen verteilen, so dass die breiteste Zeile am schmalsten ist."""
    import itertools
    n = len(woerter)
    if zeilen <= 1 or n < zeilen:
        return [woerter], _ek_tl(" ".join(woerter), f)
    best = None
    for schnitt in itertools.combinations(range(1, n), zeilen - 1):
        teile = [woerter[a:b] for a, b in zip((0,) + schnitt, schnitt + (n,))]
        b = max(_ek_tl(" ".join(t), f) for t in teile)
        if best is None or b < best[1]:
            best = (teile, b)
    return best


def _ek_passend(text, maxb, maxh, gmax, zeilen_max=2, abstand=1.12):
    """Groesste Schrift (<= gmax), mit der text in maxb x maxh passt; Text mit '|' = feste Zeilenumbrueche.
    Rueckgabe (groesse, [zeilen als Wortlisten])."""
    if "|" in text:
        fest = [z.split() for z in text.split("|")]
        g = gmax
        while g > 24 and (max(_ek_tl(" ".join(z), _ek_font(g)) for z in fest) > maxb or len(fest) * g * abstand > maxh):
            g -= 2
        return g, fest
    woerter = text.split()
    best = (0, [woerter])
    for z in range(1, zeilen_max + 1):
        g = gmax
        while g > 24:
            teile, b = _ek_umbruch(woerter, _ek_font(g), maxb, z)
            if b <= maxb and (z - 1) * g * abstand + g <= maxh:
                break
            g -= 2
        if g > best[0] * 1.08:                     # mehr Zeilen nur, wenn die Schrift deutlich groesser wird
            best = (g, teile)
    return best


def _ek_norm(w):
    import re
    return re.sub(r"[^\wÄÖÜäöüß]", "", w).upper()


class Endkarte:
    """Endkarte im Aufhocker-Look. Zeiten: t = Sekunde im fertigen Video, video_dauer = Laenge des Videos (Bildzahl / fps).
    kaesten: 2-4 ganze Saetze. frage: Frage oben ('|' = eigener Zeilenumbruch). rot/gelb: Schluesselwoerter der Frage.
    dauer: Karte liegt `dauer` s vor dem Ende minus max(frei, loop). frei: s am Ende ohne Karte (z. B. Brueckensatz fuer den Loop).
    loop: weiche Blende ins erste Bild in den letzten `loop` s (0 = aus). marke: kleine Kapsel oben links, z. B. 'TEIL 2 FOLGT'."""

    def __init__(self, kaesten, frage, rot=(), gelb=(), aufruf=EK_AUFRUF, dauer=EK_DAUER, frei=0.0, loop=EK_LOOP,
                 abo=True, marke=None):
        if not 2 <= len(kaesten) <= 4:
            raise ValueError("2 bis 4 Kaesten (ganze Saetze)")
        self.kaesten = [k.upper().strip() for k in kaesten]
        self.frage = frage.upper().strip()
        self.rot = {_ek_norm(w) for r in rot for w in r.split()}
        self.gelb = {_ek_norm(w) for g in gelb for w in g.split()}
        self.aufruf, self.dauer, self.frei, self.loop = (aufruf or "").upper(), float(dauer), float(frei), float(loop)
        self.abo, self.marke = abo, marke
        self._lc = {}
        self._layout()

    # ---------------------------------------------------------------- Aufbau (einmal)
    def _layout(self):
        n = len(self.kaesten)
        self.kh = 200 if n <= 3 else 180
        self.kstep = self.kh + 25
        self.fg, self.fzeilen = _ek_passend(self.frage, EK_FRAGE_B, 300, 88, 3, 1.25)
        if "|" not in self.frage and " ODER " in self.frage:            # wie im Vorbild: zweite Zeile beginnt mit ODER
            g2, z2 = _ek_passend(self.frage.replace(" ODER ", "| ODER ", 1), EK_FRAGE_B, 300, 88, 2, 1.25)
            if g2 >= 60:                                                  # 2 Zeilen mit ODER vorziehen (schmale Karte, 150 px Rand)
                self.fg, self.fzeilen = g2, z2
        self.flh = self.fg * 1.25
        fh = self.flh * (len(self.fzeilen) - 1)
        # Block: Frage (Mitten) -> Aufruf -> Kaesten -> Abo (+ Mauszeiger), wie Aufhocker: Aufruf 105 unter der Frage, Kaesten 68 darunter
        oben_rand = self.fg * 0.55
        auf_abst, k_abst = (self.fg * 0.6 + 52, 68) if self.aufruf else (0, self.fg * 0.55 + 45)
        abo_h = (30 + 42 + 96) if self.abo else 0
        span = oben_rand + fh + auf_abst + k_abst + n * self.kh + (n - 1) * 25 + abo_h
        top = (EK_OBEN + EK_UNTEN) / 2 - span / 2
        if top < 250 or top + span > EK_UNTEN + 1:
            print("Hinweis Endkarte: Block %.0f px hoch, ragt aus y %d-%d" % (span, EK_OBEN, EK_UNTEN))
        self.y_frage = top + oben_rand                                   # Mitte der ersten Fragezeile
        self.y_aufruf = self.y_frage + fh + auf_abst
        self.y_kasten0 = self.y_aufruf + k_abst + self.kh / 2             # Mitte des ersten Kastens
        self.y_abo = self.y_kasten0 + (n - 1) * self.kstep + self.kh / 2 + 30 + 42
        self.t_aufruf = 0.45 + n * 0.40 + 0.25                           # nach dem letzten Kasten (bei 3 Kaesten 1,9 s wie Aufhocker)

    def _cached(self, key, fn):
        if key not in self._lc:
            self._lc[key] = fn()
        return self._lc[key]

    def _frage_ebene(self):
        from PIL import Image, ImageDraw
        f = _ek_font(self.fg)
        w, h = EK_KW + 40, int(self.flh * (len(self.fzeilen) - 1) + self.fg * 1.6)
        L = Image.new("RGBA", (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
        y0 = self.fg * 0.8
        for j, zeile in enumerate(self.fzeilen):
            teile = []
            for i, wort in enumerate(zeile):
                nw = _ek_norm(wort)
                farbe = EK_ROT if nw in self.rot else EK_GELB if nw in self.gelb else EK_WEISS
                teile.append((wort + (" " if i < len(zeile) - 1 else ""), farbe))
            x = w / 2 - sum(_ek_tl(s, f) for s, _ in teile) / 2
            for s, c in teile:
                d.text((x, y0 + j * self.flh), s, font=f, fill=c + (255,), anchor="lm", stroke_width=9, stroke_fill=(0, 0, 0, 255))
                x += _ek_tl(s, f)
        return L, y0                                                     # y0 = Mitte der ersten Zeile in der Ebene

    def _kasten_ebene(self, s, col):
        """wie box_fest im Aufhocker: feste Breite/Hoehe, dunkle Fuellung, farbiger Rand, Schrift so gross wie sie passt."""
        from PIL import Image, ImageDraw
        w, h = EK_KW, self.kh
        g, zeilen = _ek_passend(s, w - 90, h * 0.80, int(h * 0.62), 2, 1.05)
        f = _ek_font(g)
        L = Image.new("RGBA", (w + 12, h + 8), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
        d.rounded_rectangle((4, 4, w + 4, h + 4), int(h * 0.3), fill=(14, 10, 16, 232), outline=col + (255,), width=9)
        for j, z in enumerate(zeilen):
            y = h // 2 + 6 + (j - (len(zeilen) - 1) / 2) * g * 1.05
            d.text((w // 2 + 4, y), " ".join(z), font=f, fill=EK_WEISS + (255,), anchor="mm", stroke_width=8, stroke_fill=(0, 0, 0, 255))
        return L

    @staticmethod
    def _hand():
        """zeigende Hand (nach rechts), wie hand_layer im Aufhocker, 170 x 110 (2x gezeichnet, verkleinert)."""
        from PIL import Image, ImageDraw
        k = 2
        L = Image.new("RGBA", (170 * k, 110 * k), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
        sk, ol = (255, 226, 178, 255), (20, 14, 16, 255)
        for b, r in (((6, 40, 72, 100), 18), ((40, 18, 80, 56), 14), ((56, 38, 160, 60), 11)):
            d.rounded_rectangle([v * k for v in b], r * k, fill=sk, outline=ol, width=4)
        for i in range(3):
            d.line((16 * k + i * 18 * k, 76 * k, 16 * k + i * 18 * k, 96 * k), fill=ol, width=3)
        return L.resize((170, 110), Image.LANCZOS)

    def _aufruf_ebene(self):
        from PIL import Image, ImageDraw
        g = 42
        while g > 26 and _ek_tl(self.aufruf, _ek_font(g)) > EK_KW - 160:
            g -= 2
        f = _ek_font(g)
        L = Image.new("RGBA", (EK_KW, 90), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
        d.text((EK_KW / 2 + 40, 45), self.aufruf, font=f, fill=EK_GELB + (255,), anchor="mm", stroke_width=6, stroke_fill=(0, 0, 0, 255))
        return L, EK_KW / 2 + 40 - _ek_tl(self.aufruf, f) / 2           # linker Textrand (fuer die Hand)

    def _band(self):
        """Maske: ab Unterkante der Kaesten weich auf 85 % zusaetzliche Abdunklung (bis zum unteren Bildrand)."""
        from PIL import Image
        import numpy as np
        y0 = self.y_kasten0 + (len(self.kaesten) - 1) * self.kstep + self.kh / 2 - 30
        y = np.arange(EK_H, dtype=np.float32)
        u = np.clip((y - y0) / 90.0, 0, 1)
        m = (0.85 * 255 * u * u * (3 - 2 * u)).astype(np.uint8)
        return Image.fromarray(np.repeat(m[:, None], EK_W, 1), "L")

    def _marke_ebene(self):
        from PIL import Image, ImageDraw
        f = _ek_font(40)
        w = int(_ek_tl(self.marke.upper(), f) + 72)
        L = Image.new("RGBA", (w + 20, 120), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
        d.rounded_rectangle((4, 8, w + 4, 108), 50, fill=(14, 10, 16, 232), outline=(205, 52, 74, 255), width=5)
        d.text((w / 2 + 4, 58), self.marke.upper(), font=f, fill=EK_WEISS + (255,), anchor="mm")
        return L

    # ---------------------------------------------------------------- Zeiten
    def start(self, video_dauer):
        return max(0.0, self.ende(video_dauer) - self.dauer)

    def ende(self, video_dauer):
        return video_dauer - max(self.frei, self.loop)          # Karte ist weg, bevor die Loop-Blende beginnt (keine Schrift auf dem Anfangsbild)

    def klicks(self, video_dauer):
        """Klickzeiten (s im Video) fuer klick_einmischen."""
        s = self.start(video_dauer)
        return [s + KLICK, s + KLICK2] if self.abo else []

    # ---------------------------------------------------------------- Zeichnen
    @staticmethod
    def _blit(im, L, cx, cy, s=1.0, a=1.0):
        from PIL import Image
        if a <= 0.003 or s <= 0.01:
            return
        if abs(s - 1) > 0.002:
            L = L.resize((max(1, int(L.width * s)), max(1, int(L.height * s))), Image.BILINEAR)
        if a < 0.999:
            L = L.copy(); L.putalpha(L.getchannel("A").point(lambda v: int(v * a)))
        im.paste(L, (int(round(cx - L.width / 2)), int(round(cy - L.height / 2))), L)

    def _abo(self, im, tau, a):
        """Abo + Folgen aus abo_overlay (cairo), Knopf bleibt nach dem 2. Klick grau stehen bis zum Ausblenden."""
        from PIL import Image
        import numpy as np
        tau = min(tau, DAUER_FOLGEN - 0.36)
        x0, y0, bw, bh = 150, int(self.y_abo - 130), 780, 280
        s = cairo.ImageSurface(cairo.FORMAT_ARGB32, bw, bh); cr = cairo.Context(s)
        cr.translate(-x0, -y0)
        abo_overlay(cr, tau, mitte=(EK_KX, self.y_abo), alpha=0.85 * a, folgen=True)
        s.flush()
        px = np.frombuffer(s.get_data(), np.uint8).reshape(bh, s.get_stride() // 4, 4)[:, :bw]
        al = px[..., 3:4].astype(np.float32) / 255.0
        if al.max() <= 0:
            return
        reg = np.asarray(im.crop((x0, y0, x0 + bw, y0 + bh)), np.float32)
        out = reg * (1 - al) + px[..., 2::-1].astype(np.float32)          # BGRA vormultipliziert -> RGB
        im.paste(Image.fromarray(np.clip(out + 0.5, 0, 255).astype(np.uint8)), (x0, y0))

    def zeichne(self, bild, t, video_dauer, erstes_bild=None):
        """Karte auf ein Bild (PIL RGB 1080x1920 oder numpy uint8 HxWx3) zeichnen. Gibt das Bild zurueck
        (PIL: dasselbe Objekt, numpy: in place geaendert). erstes_bild (PIL/numpy) fuer die Loop-Blende."""
        from PIL import Image
        import numpy as np
        ist_np = isinstance(bild, np.ndarray)
        a0, a1 = self.start(video_dauer), self.ende(video_dauer)
        loop_an = self.loop > 0 and erstes_bild is not None and t >= video_dauer - self.loop
        if not (a0 <= t < a1) and not loop_an:
            return bild
        im = Image.fromarray(bild) if ist_np else bild
        if im.size != (EK_W, EK_H):
            raise ValueError("Endkarte braucht 1080 x 1920")
        if a0 <= t < a1:
            self._karte(im, t - a0, t, a1, video_dauer)
        if loop_an:
            # weiche Blende ins erste Bild: letztes Bild = 1 Schritt vor dem ersten Bild -> nahtloser Uebergang
            k = int(round((t - (video_dauer - self.loop)) * 30))
            n = max(1, int(round(self.loop * 30)))
            w = (k + 1) / (n + 1)
            e = erstes_bild if isinstance(erstes_bild, Image.Image) else Image.fromarray(erstes_bild)
            im = Image.blend(im, e.convert("RGB"), min(1.0, max(0.0, w)))
        if ist_np:
            bild[...] = np.asarray(im)
            return bild
        if im is not bild:
            bild.paste(im)
        return bild

    def _karte(self, im, u, t, a1, video_dauer):
        from PIL import Image
        aus = EK_AUS
        out = 1 - _ek_eo((t - (a1 - aus)) / aus)
        # 1) halbtransparenter dunkler Schleier ueber dem laufenden Bild (Aufhocker: 0,42, Farbe 0/0/8)
        dim = 0.42 * _ek_eo(u / 0.35) * out
        if dim > 0:
            im.paste(Image.new("RGB", im.size, (0, 0, 8)), (0, 0), Image.new("L", im.size, int(255 * dim)))
            # unter den Kaesten zusaetzlich abdunkeln: eingebrannte Untertitel (y ~1350) stoeren den Abo-Knopf nicht
            im.paste(Image.new("RGB", im.size, (0, 0, 8)), (0, 0), self._cached("band", self._band).point(lambda v: int(v * dim / 0.42)))
        # 2) Frage oben (Pop-in)
        L, ym = self._cached("frage", self._frage_ebene)
        sk = 0.7 + 0.3 * _ek_back(u / 0.35)
        self._blit(im, L, EK_KX, self.y_frage + (L.height / 2 - ym) * sk, sk, min(1, u / 0.12) * out)
        # 3) Kaesten nacheinander (0,45 / 0,85 / 1,25 s), leichtes Atmen
        for i, s in enumerate(self.kaesten):
            ub = u - 0.45 - i * 0.40
            if ub <= 0:
                continue
            BL = self._cached("k%d" % i, lambda s=s, i=i: self._kasten_ebene(s, EK_RAHMEN[i]))
            pu = 1 + 0.012 * math.sin(t * 6 + i * 2)
            self._blit(im, BL, EK_KX, self.y_kasten0 + i * self.kstep, (0.6 + 0.4 * _ek_back(ub / 0.3)) * pu, min(1, ub / 0.1) * out)
        # 4) Aufruf mit zeigender Hand (nach dem letzten Kasten)
        ub = u - self.t_aufruf
        if self.aufruf and ub > 0:
            L2, xl = self._cached("aufruf", self._aufruf_ebene)
            L2 = L2.copy()
            hl = self._cached("hand", lambda: self._hand().resize((85, 55), Image.LANCZOS))
            L2.paste(hl, (int(xl - 95 + 5 * math.sin(t * 8)), 18), hl)
            self._blit(im, L2, EK_KX, self.y_aufruf, 0.8 + 0.2 * _ek_back(ub / 0.3), min(1, ub / 0.1) * out)
        # 5) Marke (nur auf Wunsch, z. B. "TEIL 2 FOLGT") oben links
        if self.marke:
            M = self._cached("marke", self._marke_ebene)
            self._blit(im, M, 40 + M.width / 2, 215, 0.7 + 0.3 * _ek_back(u / 0.3), min(1, u / 0.12) * out)
        # 6) Abo + Folgen gleichzeitig mit der Karte, unter den Kaesten
        if self.abo:
            self._abo(im, u, out)

    def zeichne_cairo(self, surface, t, video_dauer, erstes_bild=None):
        """Wie zeichne(), direkt auf eine cairo-ImageSurface (ARGB32/RGB24, 1080x1920, deckend)."""
        import numpy as np
        a0, a1 = self.start(video_dauer), self.ende(video_dauer)
        if not (a0 <= t < a1) and not (self.loop > 0 and erstes_bild is not None and t >= video_dauer - self.loop):
            return surface
        surface.flush()
        st = surface.get_stride()
        px = np.ndarray((surface.get_height(), st // 4, 4), np.uint8, surface.get_data())[:, :surface.get_width()]
        rgb = np.ascontiguousarray(px[..., 2::-1])
        self.zeichne(rgb, t, video_dauer, erstes_bild)
        px[..., 0], px[..., 1], px[..., 2], px[..., 3] = rgb[..., 2], rgb[..., 1], rgb[..., 0], 255
        surface.mark_dirty()
        return surface


def _ek_probe(video):
    q = subprocess.run(["ffprobe", "-v", "error", "-show_entries",
                        "stream=codec_type,width,height,r_frame_rate,nb_frames,color_space:format=duration", "-of", "json", str(video)],
                       capture_output=True, text=True, check=True).stdout
    import json
    j = json.loads(q)
    v = next(s for s in j["streams"] if s["codec_type"] == "video")
    num, den = map(int, v["r_frame_rate"].split("/"))
    fps = num / den
    n = int(v.get("nb_frames") or round(float(j["format"]["duration"]) * fps))
    ton = any(s["codec_type"] == "audio" for s in j["streams"])
    return int(v["width"]), int(v["height"]), v["r_frame_rate"], fps, n, ton


def _ek_matrix(video):
    """Farbmatrix der Quelle (bt709/bt601); hin und zurueck dieselbe, sonst verschieben sich die Farben."""
    import json
    j = json.loads(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=color_space",
                                   "-of", "json", str(video)], capture_output=True, text=True, check=True).stdout)
    cs = (j["streams"][0].get("color_space") or "").lower()
    return ("bt709", "bt709") if cs == "bt709" else ("bt601", None)


def loop_naht(video):
    """Prueft den Loop: mittlere Abweichung letztes -> erstes Bild, zum Vergleich Bild 0 -> 1 (0-255)."""
    import numpy as np
    w, h, rate, fps, n, _ = _ek_probe(video)
    roh = subprocess.run(["ffmpeg", "-v", "error", "-i", str(video), "-vf", f"select=lt(n\\,2)+gte(n\\,{n - 1})",
                          "-fps_mode", "passthrough", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
    b = np.frombuffer(roh, np.uint8).reshape(-1, h, w, 3).astype(np.float32)
    return float(np.abs(b[-1] - b[0]).mean()), float(np.abs(b[1] - b[0]).mean())


def klicks_sauber(video, ziel, zeiten, db=KLICK_DB):
    """Klick-Ton dazumischen OHNE Limiter (der verschiebt den Ton um 3 ms und veraendert Spitzen): Originalton bleibt
    bis auf die AAC-Kodierung gleich. Wuerde ein Klick die Spitze ueber -1 dBFS heben, wird nur dieser Klick leiser."""
    import json
    import numpy as np
    import wave
    j = json.loads(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a:0", "-show_entries",
                                   "stream=sample_rate,channels", "-of", "json", str(video)], capture_output=True, text=True, check=True).stdout)
    sr, ch = int(j["streams"][0]["sample_rate"]), int(j["streams"][0]["channels"])
    ton = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(video), "-map", "0:a:0", "-f", "f32le", "-"],
                                       capture_output=True, check=True).stdout, np.float32).reshape(-1, ch).copy()
    with wave.open(str(KLICK_WAV)) as w:
        k = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, w.getnchannels()).astype(np.float32) / 32768
        if w.getframerate() != sr:
            idx = np.arange(0, len(k), w.getframerate() / sr)
            k = np.stack([np.interp(idx, np.arange(len(k)), k[:, c]) for c in range(k.shape[1])], 1).astype(np.float32)
    k = k[:, :ch] if k.shape[1] >= ch else np.repeat(k[:, :1], ch, 1)
    k *= 10 ** (db / 20)
    grenze = 10 ** (-1 / 20)
    for t in zeiten:
        a = int(round(t * sr))
        if a >= len(ton):
            continue
        st = k[:len(ton) - a]
        mix = ton[a:a + len(st)] + st
        sp = np.abs(mix).max()
        if sp > grenze:                                  # nur diesen Klick leiser
            frei = max(0.0, grenze - np.abs(ton[a:a + len(st)]).max())
            st = st * min(1.0, frei / max(np.abs(st).max(), 1e-9))
        ton[a:a + len(st)] += st
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-f", "f32le", "-ar", str(sr), "-ac", str(ch), "-i", "-",
                    "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(ziel)],
                   input=ton.astype(np.float32).tobytes(), check=True)


def endkarte_einbauen(video, ziel, karte):
    """Fertiges Video: Endkarte pro Bild (ueber das Videoende, keine Verlaengerung), Originalton bleibt, Klicks dazu."""
    import numpy as np
    w, h, rate, fps, n, ton = _ek_probe(video)
    if (w, h) != (EK_W, EK_H):
        raise SystemExit(f"Video ist {w}x{h}, Endkarte braucht 1080x1920")
    dauer_v = n / fps
    if karte.dauer < DAUER_FOLGEN - 0.3:
        print("Hinweis: --dauer unter %.1f s, Abo-Knopf wird abgeschnitten" % (DAUER_FOLGEN - 0.3))
    with tempfile.TemporaryDirectory() as tmp:
        roh = Path(tmp) / "roh.mp4"
        mat, tag = _ek_matrix(video)
        sws = "accurate_rnd+full_chroma_int"
        dec = subprocess.Popen(["ffmpeg", "-v", "error", "-i", str(video), "-vf", f"scale=in_color_matrix={mat}:flags={sws}",
                                "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                               stdout=subprocess.PIPE)
        enc_cmd = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{w}x{h}", "-r", rate, "-i", "-",
                   "-i", str(video), "-map", "0:v"] + (["-map", "1:a", "-c:a", "copy"] if ton else []) + \
                  ["-vf", f"scale=out_color_matrix={mat}:out_range=tv:flags={sws},format=yuv420p",
                   "-c:v", "libx264", "-crf", "17", "-preset", "medium", "-pix_fmt", "yuv420p"] + (["-colorspace", tag] if tag else []) + [
                   "-movflags", "+faststart", str(roh)]
        enc = subprocess.Popen(enc_cmd, stdin=subprocess.PIPE)
        groesse, erstes, i = w * h * 3, None, 0
        while True:
            daten = dec.stdout.read(groesse)
            if len(daten) < groesse:
                break
            b = np.frombuffer(daten, np.uint8).reshape(h, w, 3)
            if i == 0:
                erstes = b.copy()
            t = i / fps
            if t >= karte.start(dauer_v) - 1e-6:
                b = b.copy()
                karte.zeichne(b, t, dauer_v, erstes)
            enc.stdin.write(b.tobytes())
            i += 1
        enc.stdin.close(); dec.wait()
        if enc.wait():
            raise SystemExit("ffmpeg (Bild) fehlgeschlagen")
        if karte.abo and ton:
            klicks_sauber(roh, ziel, karte.klicks(dauer_v))
        else:
            import shutil
            shutil.copy(roh, ziel)
    naht, normal = loop_naht(ziel)
    print(f"{ziel}: {i} Bilder, Karte ab {karte.start(dauer_v):.2f} s, Klicks {', '.join('%.2f' % k for k in karte.klicks(dauer_v))} s")
    print(f"Loop-Naht letztes->erstes Bild: {naht:.1f} (zum Vergleich Bild 0->1: {normal:.1f}; unter ca. 2x davon = nahtlos)")


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("video"); p.add_argument("ziel")
    p.add_argument("--endkarte", action="store_true", help="Endkarte im Aufhocker-Look (Ali 07.12.2026) samt Abo + Folgen + Loop")
    p.add_argument("--kasten", action="append", default=[], help="ganzer Satz je Kasten, 2-4 mal")
    p.add_argument("--rot", action="append", default=[], help="Schluesselwort der Frage in Rot (mehrfach)")
    p.add_argument("--gelb", action="append", default=[], help="Schluesselwort der Frage in Gelb (mehrfach)")
    p.add_argument("--aufruf", default=EK_AUFRUF)
    p.add_argument("--dauer", type=float, default=EK_DAUER, help="Sekunden der Karte am Ende (Standard 4)")
    p.add_argument("--frei", type=float, default=0.0, help="Sekunden ganz am Ende ohne Karte (Brueckensatz)")
    p.add_argument("--loop", type=float, default=EK_LOOP, help="weiche Blende ins erste Bild, Sekunden (0 = aus)")
    p.add_argument("--marke", help='kleine Kapsel oben links, z. B. "TEIL 2 FOLGT"')
    p.add_argument("--start", type=float, default=0.0)
    p.add_argument("--ende", action="store_true", help="Knopf automatisch ans Videoende (Regel 07.12.2026)")
    p.add_argument("--folgen", action="store_true", help='"+ FOLGEN" neben ABONNIEREN zeigen (Regel 07.12.2026)')
    p.add_argument("--x", type=float); p.add_argument("--y", type=float)
    p.add_argument("--frage"); p.add_argument("--frage2", default="SCHREIB ES UNTEN!"); p.add_argument("--frage-ab", type=float)
    a = p.parse_args()
    if Path(a.ziel).exists():
        raise SystemExit("Ziel gibt es schon, nichts ueberschreiben: " + a.ziel)
    if a.endkarte:
        if not a.frage or len(a.kasten) < 2:
            raise SystemExit('--endkarte braucht --frage "..." und 2-4 mal --kasten "ganzer Satz"')
        endkarte_einbauen(a.video, a.ziel, Endkarte(a.kasten, a.frage, a.rot, a.gelb, a.aufruf, a.dauer, a.frei, a.loop,
                                                     marke=a.marke))
        raise SystemExit(0)
    if not a.ende and not a.start:
        raise SystemExit("--start S oder --ende angeben")
    mitte = (a.x if a.x is not None else (ENDE_MITTE[0] if a.ende else 300),
             a.y if a.y is not None else (ENDE_MITTE[1] if a.ende else 360))
    video_einbauen(a.video, a.ziel, a.start, mitte, a.frage, a.frage2, a.frage_ab, a.folgen, a.ende)
