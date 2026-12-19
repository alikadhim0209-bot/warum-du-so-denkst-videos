"""uebergang.py - Uebergaenge zwischen zwei Einstellungen auf der fertigen Bildfolge + Wahl der Art (System-Python).

Die Gesamtlaenge aendert sich nie: es werden nur Bilder rund um die Grenze ueberschrieben.

Arten
  schnitt    nur wenn die Kamera in derselben 3D-Welt ohne Sprung weiterfaehrt (Match schon in 3D). KEIN nackter Schnitt sonst!
  portal     nahtlos, schon in 3D gerendert (portal.py) - hier wird nichts veraendert
  blende     weiche Ueberblendung
  zoom_rein  A wird zum Punkt hin vergroessert, B waechst aus diesem Punkt heraus
  zoom_raus  A schrumpft weg, B kommt von ganz nah zurueck
  wisch      Reissschwenk: beide Bilder rutschen mit Bewegungsunschaerfe in 'richtung' (links/rechts/oben/unten)
  schwarz    kurz ueber Schwarz (Zeitsprung, Stimmungswechsel)
  weiss      kurzer Lichtblitz (Explosion -> naechstes Bild)
  ende       Ausblende am Filmende

waehle(grenze) entscheidet aus der Beschreibung des Wechsels (siehe REGELN) und nennt den Grund.
Beschreibung je Grenze, z. B. drehbuch/regie_uebergaenge.json:
  {"von": "s06", "nach": "s07", "raum": true, "gemeinsam": "himmel", "bewegung": "oben", "zeitsprung": false}
Optional "art" zum Festlegen von Hand (dann gilt diese, der Grund wird vermerkt).
"""
import math

import numpy as np
from PIL import Image

LAENGE = {"blende": 12, "zoom_rein": 14, "zoom_raus": 14, "wisch": 8, "schwarz": 12, "weiss": 8, "ende": 36}


def waehle(g, letzte=None):
    """(art, grund). 'letzte': Art des vorigen Uebergangs - nicht zweimal hintereinander derselbe Effekt."""
    if g.get("art"):
        return g["art"], g.get("grund", "von Hand festgelegt")
    regeln = [
        (g.get("portal"), "portal", "Kamera faehrt durch ein Bild in die naechste Szene"),
        (g.get("raum"), "blende", "Kamera hat den Raum bereits verlassen: kurze Blende auf dem gemeinsamen Motiv"),
        (g.get("match"), "schnitt", "Match-Cut: gleiche Form/Position in beiden Bildern"),
        (g.get("zeitsprung"), "schwarz", "Zeitsprung oder Stimmungswechsel"),
        (g.get("knall"), "weiss", "Lichtblitz der Explosion traegt in das naechste Bild"),
        (g.get("bewegung"), "wisch", "Bewegung laeuft ueber die Grenze weiter"),
        (g.get("detail"), "zoom_rein", "hinein in das Detail, das die naechste Szene erklaert"),
        (g.get("weite"), "zoom_raus", "vom Detail zurueck zum Ganzen"),
        (g.get("gemeinsam"), "blende", "gemeinsames Motiv in beiden Bildern"),
    ]
    for wahr, art, grund in regeln:
        if wahr and not (art == letzte and art in ("wisch", "zoom_rein", "zoom_raus", "weiss", "schwarz")):
            return art, grund
    # Regel (Ali 01.12.2026): kein nackter Schnitt - ohne Merkmal wird die Kamera weich ueber das Gemeinsame gefuehrt
    return "blende", "kein Merkmal angegeben: weiche Blende (nackter Schnitt ist nicht erlaubt; besser in 3D vorbereiten: Fahrt/Zoom)"


def _glatt(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)


def _zoom(im, s, mitte):
    """Bild um den Faktor s (>= 1) um den Punkt mitte (0..1) vergroessern."""
    w, h = im.size
    cw, ch = w / s, h / s
    cx = min(max(mitte[0] * w, cw / 2), w - cw / 2)
    cy = min(max(mitte[1] * h, ch / 2), h - ch / 2)
    return im.resize((w, h), Image.BICUBIC, box=(cx - cw / 2, cy - ch / 2, cx + cw / 2, cy + ch / 2))


def _unschaerfe(a, dx, dy, laenge):
    """Gerichtete Bewegungsunschaerfe (Mittel mehrerer verschobener Kopien)."""
    n = 9
    s = np.zeros(a.shape, np.float32)
    for i in range(n):
        o = (i / (n - 1) - 0.5) * laenge
        s += np.roll(a, (int(round(dy * o)), int(round(dx * o))), axis=(0, 1))
    return s / n


def anwenden(art, lade, schreibe, a_bis, b_von, n=None, mitte=(0.5, 0.45), richtung="links"):
    """lade(i)->PIL.Image, schreibe(i, Image); a_bis = letztes Bild von A, b_von = erstes Bild von B (Gesamtfilm).
    Fehlende Bilder jenseits der Grenze werden gehalten. Gibt den beschriebenen Bildbereich zurueck."""
    if art in ("schnitt", "portal"):
        return None
    n = n or LAENGE[art]
    erst, zuletzt = b_von - n // 2, b_von - n // 2 + n - 1
    if art == "ende":
        erst, zuletzt = a_bis - n + 1, a_bis
    neu = {}
    for j, i in enumerate(range(erst, zuletzt + 1)):
        t = (j + 0.5) / n
        if art == "ende":
            im = lade(i)
            neu[i] = Image.blend(im, Image.new("RGB", im.size, "black"), (j + 1) / n)
            continue
        A, B = lade(min(i, a_bis)), lade(max(i, b_von))
        if art == "blende":
            neu[i] = Image.blend(A, B, _glatt(t))
        elif art == "zoom_rein":
            za = _zoom(A, 1.0 + 3.0 * t * t, mitte)
            zb = _zoom(B, 1.0 + 0.9 * (1 - t) ** 2, (0.5, 0.45))
            neu[i] = Image.blend(za, zb, _glatt((t - 0.3) / 0.4))
        elif art == "zoom_raus":
            za = _zoom(A, 1.0 + 0.9 * t * t, (0.5, 0.45))
            zb = _zoom(B, 1.0 + 3.0 * (1 - t) ** 2, mitte)
            neu[i] = Image.blend(za, zb, _glatt((t - 0.3) / 0.4))
        elif art == "wisch":
            dx, dy = {"links": (-1, 0), "rechts": (1, 0), "oben": (0, -1), "unten": (0, 1)}[richtung]
            a, b = np.asarray(A, np.float32), np.asarray(B, np.float32)
            h, w = a.shape[:2]
            weg = w if dx else h
            s = _glatt(t) * weg
            if dx:
                band = np.concatenate([a, b] if dx < 0 else [b, a], axis=1)
                x0 = int(s) if dx < 0 else int(weg - s)
                bild = band[:, x0:x0 + w]
            else:
                band = np.concatenate([a, b] if dy < 0 else [b, a], axis=0)
                y0 = int(s) if dy < 0 else int(weg - s)
                bild = band[y0:y0 + h]
            staerke = math.sin(math.pi * t) * weg * 0.16
            bild = _unschaerfe(bild, abs(dx), abs(dy), staerke)
            neu[i] = Image.fromarray(np.clip(bild + 0.5, 0, 255).astype(np.uint8))
        elif art in ("schwarz", "weiss"):
            farbe = "black" if art == "schwarz" else (255, 246, 225)
            q = A if i <= a_bis else B
            st = 1.0 - abs(i - (b_von - 0.5)) / (n / 2)
            neu[i] = Image.blend(q, Image.new("RGB", q.size, farbe), max(0.0, min(1.0, st)) * (0.97 if art == "schwarz" else 0.9))
        else:
            raise ValueError(art)
    for i, im in neu.items():
        schreibe(i, im)
    return erst, zuletzt
