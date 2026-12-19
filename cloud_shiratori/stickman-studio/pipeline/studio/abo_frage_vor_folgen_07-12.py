# -*- coding: utf-8 -*-
"""Abo-Klick (Videomitte) und Entweder-oder-Endfrage (nur Schrift). Regel von Ali, 04.12.2026:
beides dezent, eher im Hintergrund, nicht gesprochen.

A) cairo-Videos (1080 x 1920):
     abo_overlay(cr, tau, mitte=(x, y))                 tau = Sekunden seit Beginn (Zeit der FERTIGEN Fassung), 0..DAUER
     frage_overlay(cr, "WELPE ODER KATZE?", "SCHREIB ES UNTEN!", tau)
   Der Klick faellt bei tau = KLICK. Ton danach einmischen: klick_einmischen(video, ziel, start + KLICK)
B) Fertige Videos ohne cairo (Blender, Remotion, Clips): Overlay + Klick per ffmpeg
     python abo_frage.py video.mp4 ziel.mp4 --start 20 --x 300 --y 360 [--frage "BLEIBST DU LIEGEN - ODER RENNST DU?" --frage2 "SCHREIB IN DIE KOMMENTARE, WAS DU TUST." --frage-ab 34]
Vorher Einzelbilder ansehen: Stelle nie auf Gesichtern/Untertiteln, y 250-1450, rechts 150 px frei.
Wird das Video nachtraeglich beschleunigt, den Klick erst DANACH einmischen (Zeiten der Endfassung)."""
import argparse
import math
import subprocess
import tempfile
from pathlib import Path

import cairo

KLICK_WAV = Path(__file__).resolve().with_name("abo_klick.wav")
DAUER, KLICK = 2.5, 1.2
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


def abo_overlay(cr, tau, mitte=(300, 360), breite=310, alpha=.85):
    if not 0 <= tau < DAUER:
        return
    a = alpha * _weich(tau / .25) * (1 - _weich((tau - (DAUER - .35)) / .35))
    h = breite * .27
    nach = tau >= KLICK
    druck = max(0.0, 1 - abs(tau - KLICK - .05) / .13)
    z = (.8 + .2 * _weich(tau / .3)) * (1 - .1 * druck)
    cr.save(); cr.push_group()
    cr.translate(*mitte)
    cr.save(); cr.scale(z, z)
    _rund(cr, -breite / 2, -h / 2 + 6, breite, h, h * .3); cr.set_source_rgba(0, 0, 0, .22); cr.fill()
    _rund(cr, -breite / 2, -h / 2, breite, h, h * .3)
    cr.set_source_rgb(*((.45, .46, .50) if nach else (.88, .10, .12))); cr.fill()
    if nach:
        _text(cr, "ABONNIERT", -breite * .07, 0, h * .54, (.97, .97, .97), maxb=breite * .68)
        hx = breite * .36          # Haken
        cr.move_to(hx - h * .17, 0); cr.line_to(hx - h * .04, h * .14); cr.line_to(hx + h * .20, -h * .16)
        cr.set_source_rgb(.97, .97, .97); cr.set_line_width(h * .1); cr.set_line_cap(cairo.LINE_CAP_ROUND); cr.stroke()
    else:
        _text(cr, "ABONNIEREN", 0, 0, h * .54, (1, 1, 1), maxb=breite * .84)
    cr.restore()
    # Mauszeiger: faehrt von unten rechts heran, klickt, bleibt kurz
    u = _weich((tau - .25) / (KLICK - .33))
    px = breite * .22 + (1 - u) * breite * .36
    py = h * .34 + (1 - u) * h * 1.5 - math.sin(math.pi * u) * h * .25
    if 0 <= tau - KLICK < .3:      # Klick-Ring
        f = (tau - KLICK) / .3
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
    """Mischt abo_klick.wav bei t_klick (s) in den Ton von video; Limiter haelt die Spitze unter -1,5 dBTP."""
    ms = int(round(t_klick * 1000))
    f = (f"[1:a]volume={db}dB,adelay={ms}:all=1[k];[0:a][k]amix=inputs=2:duration=first:normalize=0,"
         "aresample=192000,alimiter=limit=0.8:attack=3:release=50:level=false,aresample=48000[a]")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-i", str(KLICK_WAV), "-filter_complex", f,
                    "-map", "0:v", "-map", "[a]", *bild_args, "-c:a", "aac", "-b:a", "192k",
                    "-movflags", "+faststart", str(ziel)], check=True)


def video_einbauen(video, ziel, start, mitte=(300, 360), frage=None, frage2="SCHREIB ES UNTEN!", frage_ab=None):
    """ffmpeg-Weg fuer fertige Videos: transparente PNG-Folge zeichnen, auflegen, Klick einmischen."""
    q = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                        "stream=width,height,r_frame_rate:format=duration", "-of", "default=nw=1", str(video)],
                       capture_output=True, text=True, check=True).stdout
    d = dict(z.split("=", 1) for z in q.split())
    w, h, dauer = int(d["width"]), int(d["height"]), float(d["duration"])
    num, den = map(int, d["r_frame_rate"].split("/"))
    fps = num / den
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        for n in range(int(math.ceil(dauer * fps))):
            s = cairo.ImageSurface(cairo.FORMAT_ARGB32, w, h); cr = cairo.Context(s)
            cr.scale(w / 1080, h / 1920)
            abo_overlay(cr, n / fps - start, mitte)
            if frage and frage_ab is not None and n / fps >= frage_ab:
                frage_overlay(cr, frage, frage2, n / fps - frage_ab)
            s.write_to_png(str(tmp / f"o{n:05d}.png"))
        roh = tmp / "o.mp4"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-framerate", d["r_frame_rate"],
                        "-i", str(tmp / "o%05d.png"), "-filter_complex", "[0:v][1:v]overlay=eof_action=pass,format=yuv420p[v]",
                        "-map", "[v]", "-map", "0:a", "-c:v", "libx264", "-crf", "17", "-c:a", "copy", str(roh)], check=True)
        klick_einmischen(roh, ziel, start + KLICK)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("video"); p.add_argument("ziel")
    p.add_argument("--start", type=float, required=True)
    p.add_argument("--x", type=float, default=300); p.add_argument("--y", type=float, default=360)
    p.add_argument("--frage"); p.add_argument("--frage2", default="SCHREIB ES UNTEN!"); p.add_argument("--frage-ab", type=float)
    a = p.parse_args()
    if Path(a.ziel).exists():
        raise SystemExit("Ziel gibt es schon, nichts ueberschreiben: " + a.ziel)
    video_einbauen(a.video, a.ziel, a.start, (a.x, a.y), a.frage, a.frage2, a.frage_ab)
