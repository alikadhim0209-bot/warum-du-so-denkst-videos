# -*- coding: utf-8 -*-
"""eltern01 - Besetzung: Kopie von ranzen01/szenen/besetzung.py (Original unveraendert) + MUTTER, DU15 (am Dateiende).
ranzen01-Text: Film "Er nahm seinem Sohn ALLES ab ... mit 30 konnte er NICHTS".
Kopf/Gesicht 1:1 aus dem Kit (Eddie-Kopf, bein=1.0, Haut macht das Kit); kit\\ bleibt unveraendert.
Alle Figuren sind Figur3 (= kit.figur_m.Figur2 + Brille, Lachfalten, Augenringe, Blaesse, Handschuhe, Rueckenansicht mit Haar/Muetze).

Benutzung:  from szenen import besetzung as BS;  LI.zeichne(BS.VATER, cr, pose, GM.licht("morgen"))
Namen:  VATER, VATER_TISCH, VATER_KLINIK, SOHN6, SOHN12, SOHN18, SOHN30, SOHN30_JACKE, SOHN6_TISCH, SOHN12_TISCH, SOHN18_TISCH,
        SOHN30_TISCH, NACHBAR, TOCHTER_KIND, TOCHTER_ERW, GEGENKIND, ELTERN (Liste 4, Letzter = "du"), ELTERN_KINDER (Liste 4),
        Tabelle ALLE (Name -> Figur) und Tabelle am Dateiende.
Mimik (Pose-Schluessel mimik=...):  stolz, besorgt, tapfer, schwach (Vater); froh, ratlos, schock, weinerlich (Sohn);
        zornig, geschafft (Tochter); ruhig (Nachbar); dazu die alten (neutral, laecheln, grimmig, staunen ...).
Muender (Pose-Schluessel mund=...):  froh, rufen, schmunzeln, zittrig, wimmern + Kit: offen, o, klein (= Z.mund(...)).
Pose-Helfer:  BS.verschraenkt(t) (Arme vor der Brust), BS.sitzen(t), BS.liegen_klinik(t), BS.zeigen_du(t)."""
import math
import sys
from pathlib import Path

import cairo

_D = Path(__file__).resolve().parent
if str(_D) not in sys.path:
    sys.path.insert(0, str(_D))
from kit import figur as F, figur_m as FM   # noqa: E402

TINTE = F.TINTE
HAUT = "#f7eeea"          # passend zur Kit-Haut (nie reinweiss)
BLOND = ("#d9a441", "#f6dc8c")
ROTBRAUN = ("#a4532c", "#e09a62")
HELLGRAU = ("#9a949f", "#dcd7df")
GRAUMELIERT = ("#5d5663", "#d3cfd8")       # Vater, 50
WEISSGRAU = ("#9b97a4", "#efecf1")         # Vater im Krankenhaus (aelter)
SOHN_HAAR = ("#6a4129", "#b98f6c")         # Sohn: dunkelbraun, in jedem Alter gleich
SCHWARZ = FM.SCHWARZ
BRAUN = FM.BRAUN
DUNKELBRAUN = FM.DUNKELBRAUN


# ================================================================== Muender und Mimik (erweitert nur die Laufzeit-Tabellen)
def _mund_froh(cr):
    """Offenes, warmes Laecheln (ohne Zaehne)."""
    F.flaeche(cr, "M 340 506 C 366 520, 416 520, 440 502 C 438 556, 346 562, 340 506 Z", "#4a2634", 8)
    cr.save(); F.pfad(cr, "M 340 506 C 366 520, 416 520, 440 502 C 438 556, 346 562, 340 506 Z"); cr.clip()
    F.flaeche(cr, "M 366 548 C 380 532, 402 532, 414 548 C 402 564, 378 564, 366 548 Z", "#d8707c", 0)
    cr.restore()
    F.strich(cr, "M 334 500 C 336 504, 338 506, 342 508 M 444 496 C 442 500, 440 504, 436 506", 7)


def _mund_rufen(cr):
    """Laut rufen (Vater: Hilf ihr doch!): hoch geoeffneter Mund mit Zunge."""
    F.flaeche(cr, "M 344 496 C 362 488, 420 488, 438 496 C 448 566, 336 574, 344 496 Z", "#4a2634", 8)
    cr.save(); F.pfad(cr, "M 344 496 C 362 488, 420 488, 438 496 C 448 566, 336 574, 344 496 Z"); cr.clip()
    F.flaeche(cr, "M 350 492 L 436 492 L 434 514 C 410 522, 374 522, 352 514 Z", "#fbf8f2", 0)
    F.flaeche(cr, "M 364 556 C 376 532, 408 532, 420 556 C 408 572, 378 572, 364 556 Z", "#d8707c", 0)
    cr.restore()


def _mund_schmunzeln(cr):
    F.strich(cr, "M 352 520 C 374 532, 406 530, 430 510", 11)
    F.strich(cr, "M 432 506 C 438 504, 442 500, 444 494", 7)


def _mund_zittrig(cr):
    F.strich(cr, "M 348 526 L 362 518 L 376 528 L 390 518 L 404 528 L 418 518 L 430 526", 10)


def _mund_wimmern(cr):
    """Weinerlich: Mund als offener Bogen nach unten."""
    F.flaeche(cr, "M 344 548 C 360 506, 420 506, 438 548 C 410 534, 372 534, 344 548 Z", "#4a2634", 8)
    F.strich(cr, "M 336 556 C 338 552, 340 550, 344 548 M 446 556 C 444 552, 442 550, 438 548", 6)


def _mund_grinsen(cr):
    F.flaeche(cr, "M 326 500 C 352 512, 424 512, 452 496 C 444 560, 336 566, 326 500 Z", "#4a2634", 8)
    cr.save(); F.pfad(cr, "M 326 500 C 352 512, 424 512, 452 496 C 444 560, 336 566, 326 500 Z"); cr.clip()
    F.flaeche(cr, "M 320 496 C 352 512, 424 512, 458 492 L 458 522 C 424 534, 352 534, 320 520 Z", "#fbf8f2", 0)
    F.flaeche(cr, "M 352 552 C 370 536, 410 536, 428 552 C 410 566, 370 566, 352 552 Z", "#d8707c", 0)
    cr.restore()
    F.strich(cr, "M 316 492 C 320 496, 324 500, 328 502 M 450 494 C 454 490, 458 488, 462 484", 8)


for _n, _f in (("froh", _mund_froh), ("rufen", _mund_rufen), ("schmunzeln", _mund_schmunzeln), ("zittrig", _mund_zittrig),
               ("wimmern", _mund_wimmern), ("grinsen", _mund_grinsen)):
    F.MUND.setdefault(_n, _f)

# Mimik -> (Kopfbild, Augen, Brauen, Mund)
F.MIMIK.setdefault("stolz", ("leer", "froh", "hoch", "laecheln"))            # Vater: Brust raus, Augen strahlen
F.MIMIK.setdefault("besorgt", ("leer", "offen", "traurig", "klein"))         # Vater/Sohn: Brauen innen hoch
F.MIMIK.setdefault("tapfer", ("leer", "offen", "traurig", "laecheln"))       # Vater: laechelt, obwohl es anstrengt
F.MIMIK.setdefault("schwach", ("leer", "unten", "traurig", "klein"))         # Vater im Krankenhaus
F.MIMIK.setdefault("froh", ("leer", "froh", "hoch", "froh"))                 # Sohn (Kind): strahlt
F.MIMIK.setdefault("ratlos", ("leer", "offen", "hoch", "schief"))            # Sohn 30: weiss nicht, wo anfangen
F.MIMIK.setdefault("schock", ("leer", "gross", "hoch", "o"))                 # Sohn: Augen gross
F.MIMIK.setdefault("weinerlich", ("leer", "unten", "traurig", "wimmern"))    # Sohn (Kind): Lippe zittert
F.MIMIK.setdefault("zornig", ("leer", "schlitz", "boese", "zaehne"))         # Tochter: flucht
F.MIMIK.setdefault("geschafft", ("leer", "froh", "hoch", "grinsen"))         # Tochter: Faust hoch
F.MIMIK.setdefault("ruhig", ("leer", "offen", "normal", "schmunzeln"))       # Nachbar: gelassen
F.MIMIK.setdefault("grinsen", ("neutral", None, None, "grinsen"))
F.MIMIK.setdefault("gestresst", ("leer", "offen", "traurig", "zittrig"))



# ================================================================== Kopfbedeckungen / Haare (aus buffet01)
# ================================================================== Kopfbedeckungen / Haare (Kopfraum F: Kopf x 188..584, y 246..630)
def _spiegel_x(cr, ja):
    if ja:
        cr.translate(768, 0); cr.scale(-1, 1)


def _wuschel_seiten(cr, f, hell):
    """Wuschelige Haarbueschel, die seitlich unter einer Muetze hervorschauen."""
    F.flaeche(cr, "M 196 330 C 160 330, 150 362, 172 378 C 150 392, 160 424, 190 420 C 186 396, 190 360, 200 336 Z", f, 10)
    F.flaeche(cr, "M 568 330 C 606 328, 618 360, 596 378 C 618 394, 606 426, 578 420 C 584 396, 580 360, 566 336 Z", f, 10)
    F.strich(cr, "M 174 360 C 182 352, 190 350, 196 352 M 594 360 C 586 352, 578 350, 572 352", 5, hell, 0.8)


def kappe(cr, a, hinten=False):
    """Baseballkappe. a: kappe=(farbe, dunkel), kappe_links=True (Schirm nach links), haarfarbe fuer Bueschel."""
    f, d = a.get("kappe", ("#1aa39a", "#11766f"))
    if a.get("bueschel", True):
        _wuschel_seiten(cr, *a.get("haarfarbe", ROTBRAUN))
    cr.save(); _spiegel_x(cr, a.get("kappe_links", False))
    F.flaeche(cr, "M 196 350 C 194 228, 290 180, 384 180 C 490 180, 572 234, 572 350 C 460 334, 300 334, 196 350 Z", f, 14)
    if not hinten:
        F.flaeche(cr, "M 200 346 C 320 326, 470 326, 572 344 C 640 352, 706 370, 712 388 C 690 410, 590 396, 520 384 "
                      "C 420 368, 290 366, 200 360 Z", d, 13)
        F.glanz(cr, "M 560 366 C 610 372, 650 380, 678 388", 8, 0.55)
        # Front-Abzeichen
        cr.arc(330, 280, 30, 0, 7); F.farbe(cr, a.get("abzeichen", "#ffd052")); cr.fill_preserve()
        F.farbe(cr, TINTE); cr.set_line_width(5); cr.stroke()
    else:
        F.flaeche(cr, "M 332 330 C 350 300, 418 300, 436 330 Z", "#f3efe6", 6)       # Verschluss hinten
    cr.arc(384, 182, 15, 0, 7); F.farbe(cr, d); cr.fill_preserve(); F.farbe(cr, TINTE); cr.set_line_width(5); cr.stroke()
    F.strich(cr, "M 384 196 C 340 220, 316 272, 312 334 M 384 196 C 432 218, 460 268, 466 332", 6)
    F.glanz(cr, "M 246 262 C 270 228, 300 212, 332 204", 13, 0.75)
    cr.restore()


def bommel(cr, a, hinten=False):
    """Strickmuetze mit Bommel. a: bommel=(farbe, dunkel, streifen)."""
    f, d, st = a.get("bommel", ("#3f6fc4", "#2f559c", "#6b93dc"))
    F.flaeche(cr, "M 200 344 C 196 220, 288 158, 384 158 C 488 158, 568 222, 566 344 Z", f, 14)
    F.flaeche(cr, "M 188 310 C 300 288, 470 288, 578 310 L 580 372 C 466 350, 302 350, 188 372 Z", d, 13)
    for x in range(222, 570, 38):
        F.strich(cr, f"M {x} 308 L {x} 356", 8, st)
    cr.arc(384, 150, 48, 0, 7); F.farbe(cr, "#f1ede2"); cr.fill_preserve(); F.farbe(cr, TINTE); cr.set_line_width(14); cr.stroke()
    F.glanz(cr, "M 356 132 C 366 118, 384 112, 398 116", 10)
    F.glanz(cr, "M 238 246 C 258 212, 290 190, 320 184", 13, 0.55)


def schieber(cr, a, hinten=False):
    """Schiebermuetze (Flatcap). a: schieber=(farbe, dunkel)."""
    f, d = a.get("schieber", ("#8a6a4a", "#6f5238"))
    F.flaeche(cr, "M 184 340 C 188 262, 276 214, 400 214 C 520 214, 612 258, 612 316 C 612 340, 590 352, 560 352 "
                  "C 440 330, 300 336, 184 362 Z", f, 14)
    if not hinten:
        F.flaeche(cr, "M 400 340 C 480 332, 560 340, 640 362 C 646 384, 590 388, 520 376 C 470 368, 430 362, 396 360 Z", d, 13)
    F.strich(cr, "M 380 220 C 340 250, 300 290, 290 336 M 420 220 C 470 250, 520 284, 546 326", 6)
    F.glanz(cr, "M 232 290 C 262 252, 310 236, 352 232", 13, 0.65)


def wuschel(cr, a, hinten=False):
    """Wuschelige Lockenfrisur (weiche Bogenkante statt Zacken)."""
    f, hell = a.get("haarfarbe", ROTBRAUN)
    d = ("M 180 410 C 140 400, 140 340, 176 326 C 150 290, 180 240, 226 250 C 228 200, 290 182, 320 210 "
         "C 340 170, 420 168, 440 204 C 476 178, 540 196, 540 242 C 590 236, 620 288, 590 326 C 626 344, 622 404, 586 412 "
         "C 572 380, 552 362, 526 360 C 504 340, 470 340, 450 356 C 424 336, 384 336, 360 356 C 334 338, 296 340, 276 360 "
         "C 240 356, 200 376, 180 410 Z")
    F.flaeche(cr, d, f, 13)
    for q in ("M 240 290 C 252 274, 270 268, 288 270", "M 340 230 C 356 216, 380 212, 400 218", "M 470 236 C 490 228, 512 232, 524 246",
              "M 540 300 C 556 300, 570 310, 576 324"):
        F.strich(cr, q, 8, hell, 0.85)


def sonnenbrille_oben(cr):
    """Sonnenbrille hochgeschoben auf der Stirn (Kumpel im Unterhemd)."""
    for x in (318, 448):
        cr.save(); cr.translate(x, 300); cr.scale(52, 30); cr.arc(0, 0, 1, 0, 7); cr.restore()
        F.farbe(cr, "#26232c"); cr.fill_preserve(); F.farbe(cr, TINTE); cr.set_line_width(8); cr.stroke()
        F.glanz(cr, f"M {x-30} 294 C {x-20} 282, {x-4} 278, {x+10} 280", 6, 0.7)
    F.strich(cr, "M 368 298 C 378 290, 390 290, 398 298", 8)
    F.strich(cr, "M 268 300 L 198 316 M 498 300 L 568 316", 7)


FM.NEUE_HAARE.update({"kappe": lambda cr, a: kappe(cr, a), "bommel": lambda cr, a: bommel(cr, a),
                      "schieber": lambda cr, a: schieber(cr, a), "wuschel": lambda cr, a: wuschel(cr, a)})
_HUT_HINTEN = {"kappe": kappe, "bommel": bommel, "schieber": schieber, "wuschel": wuschel}


# ================================================================== Kleidung (Rumpfraum F; Rumpf x 246..546, y 596..980)
BAUCH = ("M 316 600 C 262 640, 226 742, 226 852 C 228 950, 266 984, 322 986 L 476 986 C 546 980, 574 902, 568 800 "
         "C 560 700, 522 628, 476 596 Z")


def _verlauf(x0, x1, f, d):
    g = cairo.LinearGradient(x0, 0, x1, 0)
    for o, c in ((0, d), (0.3, f), (0.8, f), (1, d)):
        g.add_color_stop_rgb(o, *F._hex(c))
    return g


def _koerper(cr, umriss, f, d):
    F.pfad(cr, umriss); cr.set_source(_verlauf(226, 570, f, d)); cr.fill()


def _rand(cr, umriss, glanz=True):
    F.pfad(cr, umriss); F.farbe(cr, TINTE); cr.set_line_width(15); cr.set_line_join(cairo.LINE_JOIN_ROUND); cr.stroke()
    if glanz:
        F.glanz(cr, "M 488 636 C 514 668, 528 716, 530 768", 12, 0.6)


def _hose(cr, umriss, f, d, y=846):
    cr.save(); F.pfad(cr, umriss); cr.clip()
    F.pfad(cr, f"M 200 {y} C 300 {y+16}, 480 {y+14}, 620 {y-6} L 620 1010 L 200 1010 Z"); cr.set_source(_verlauf(226, 570, f, d)); cr.fill()
    cr.restore()
    F.strich(cr, f"M 232 {y+4} C 330 {y+20}, 470 {y+18}, 562 {y}", 6)


def kleid_kapuzenpulli(cr, hinten=False, f="#4fa860", dunkel="#357a47", hose="#2c2f3a", hose_d="#1c1e26"):
    """Kapuzenpulli mit Kapuze im Nacken, Baendeln, Bauchtasche."""
    um = F.RUMPF
    _koerper(cr, um, f, dunkel)
    _hose(cr, um, hose, hose_d, 900)
    _rand(cr, um)
    F.flaeche(cr, "M 300 612 C 300 580, 486 576, 488 610 C 470 650, 320 654, 300 612 Z", dunkel, 9)   # Kapuze (Rand)
    if not hinten:
        F.strich(cr, "M 366 640 L 362 760 M 418 640 L 424 748", 9, "#f3f0e6")
        F.flaeche(cr, "M 304 852 L 340 792 L 452 792 L 492 852 L 492 896 L 304 896 Z", f, 7)
        F.strich(cr, "M 340 800 L 310 880 M 452 800 L 484 880", 4, dunkel)


def kleid_trainingsjacke(cr, hinten=False, f="#d23b3b", dunkel="#9e2427", streifen="#f6f2ea", hose="#232532", hose_d="#15161f"):
    """Trainingsjacke mit Reissverschluss und weissen Seitenstreifen, Stehkragen."""
    um = F.RUMPF
    _koerper(cr, um, f, dunkel)
    cr.save(); F.pfad(cr, um); cr.clip()
    for x0 in (262, 516):
        F.strich(cr, f"M {x0} 640 C {x0-8} 760, {x0-6} 860, {x0} 990", 12, streifen)
        F.strich(cr, f"M {x0+18 if x0 < 400 else x0-18} 640 C {x0+10 if x0 < 400 else x0-10} 760, {x0+12 if x0 < 400 else x0-12} 860, {x0+18 if x0 < 400 else x0-18} 990", 6, streifen)
    cr.restore()
    _hose(cr, um, hose, hose_d, 900)
    _rand(cr, um)
    F.flaeche(cr, "M 326 604 C 330 584, 454 580, 462 600 L 456 630 C 420 640, 360 640, 330 632 Z", dunkel, 8)   # Kragen
    if not hinten:
        F.strich(cr, "M 392 632 L 396 900", 7, "#2a2630"); F.strich(cr, "M 392 632 L 396 900", 3, "#d9d4dc")
        F.flaeche(cr, "M 386 660 L 404 660 L 404 690 L 386 690 Z", "#d9d4dc", 4)

def kleid_regenjacke(cr, hinten=False, f="#f2c335", dunkel="#c8941f", hose="#2e3348", hose_d="#1e2233"):
    """Gelbe Regenjacke mit Knebelknoepfen und Taschen."""
    um = F.RUMPF
    _koerper(cr, um, f, dunkel)
    _hose(cr, um, hose, hose_d, 930)
    _rand(cr, um)
    if not hinten:
        F.strich(cr, "M 390 612 L 392 930", 6); F.strich(cr, "M 322 604 L 390 668 L 468 600", 6)
        F._knoepfe(cr, 416, (700, 780, 860), "#4a3440")
        F.strich(cr, "M 276 846 L 348 846 M 440 846 L 520 840", 6)



# ================================================================== neu: Haare / Kopfbedeckungen
def haar_meliert(cr, a):
    """Graumeliert: Scheitelfrisur, helle Straehnen, graue Schlaefen (Vater)."""
    f, hell = a.get("haarfarbe", GRAUMELIERT)
    F._haar_scheitel(cr, f, hell)
    for q in ("M 262 334 C 290 302, 330 282, 372 274", "M 420 278 C 470 278, 520 298, 552 338", "M 330 314 C 372 294, 420 292, 462 306",
              "M 214 368 C 224 342, 240 324, 262 310", "M 300 360 C 330 340, 360 334, 392 332"):
        F.strich(cr, q, 8, hell, 0.95)
    for q in ("M 560 370 C 566 350, 566 336, 556 322", "M 206 392 C 200 372, 204 350, 214 336"):
        F.strich(cr, q, 14, hell, 0.9)


def helm_kopf(cr, a, hinten=False):
    """Fahrradhelm (Tochter als Kind): Luftschlitze, Kinnriemen, Haar schaut seitlich heraus."""
    f, d, v = a.get("helm", ("#e8508a", "#b8336a", "#fde8f1"))
    hf, hh = a.get("haarfarbe", BLOND)
    for sg in (-1, 1):                                   # Haar am Ohr
        x = 384 + sg * 196
        F.flaeche(cr, f"M {x} 392 C {x + sg*14} 420, {x + sg*12} 456, {x - sg*2} 480 C {x - sg*20} 452, {x - sg*24} 420, {x - sg*20} 392 Z", hf, 9)
    F.flaeche(cr, "M 176 392 C 160 236, 276 166, 384 166 C 504 166, 612 240, 594 392 C 520 364, 440 354, 384 354 "
                  "C 320 354, 240 364, 176 392 Z", f, 14)
    F.flaeche(cr, "M 172 378 C 250 348, 520 348, 598 378 L 598 404 C 520 376, 250 376, 172 404 Z", d, 10)
    for x1, y1 in ((296, 322), (384, 328), (472, 322)):
        F.strich(cr, f"M 384 196 L {x1} {y1}", 17, v)
        F.strich(cr, f"M 384 196 L {x1} {y1}", 4, d, 0.55)
    F.glanz(cr, "M 232 280 C 256 240, 296 214, 336 204", 13, 0.7)
    if not hinten:
        F.strich(cr, "M 214 398 C 206 476, 232 560, 296 606", 10, "#2a2630")
        F.strich(cr, "M 554 398 C 562 476, 536 560, 480 606", 10, "#2a2630")
        F.strich(cr, "M 296 606 C 340 630, 436 630, 480 606", 10, "#2a2630")
        F.flaeche(cr, "M 360 618 L 408 618 L 406 640 L 362 640 Z", "#d9d4dc", 5)


def _zoepfe_hinter_kopf(cr, a):
    """Zwei Zoepfe, die seitlich am Kopf herabhaengen (hinter dem Kopf gezeichnet)."""
    f, hell = a.get("haarfarbe", BLOND)
    bind = a.get("zopfband", "#e8508a")
    for sg in (-1, 1):
        x0 = 384 + sg * 212
        for k in range(6):
            y = 448 + k * 62
            x = x0 + sg * (4 + (k % 2) * -9 + k * 2)
            cr.save(); cr.translate(x, y); cr.rotate(math.radians(sg * (8 - 16 * (k % 2)))); cr.scale(33 - k * 1.3, 42)
            cr.arc(0, 0, 1, 0, 7); cr.restore()
            F.farbe(cr, f); cr.fill_preserve(); F.farbe(cr, TINTE); cr.set_line_width(9); cr.stroke()
            F.strich(cr, f"M {x - 8} {y - 22} C {x - 2} {y - 12}, {x - 2} {y + 6}, {x - 8} {y + 18}", 5, hell, 0.7)
        yb = 448 + 6 * 62 - 14
        xb = x0 + sg * 14
        cr.arc(xb, yb, 21, 0, 7); F.farbe(cr, bind); cr.fill_preserve(); F.farbe(cr, TINTE); cr.set_line_width(7); cr.stroke()
        F.flaeche(cr, f"M {xb - 14} {yb + 12} C {xb - 20} {yb + 44}, {xb + 20} {yb + 44}, {xb + 14} {yb + 12} Z", f, 8)


def kapuze_hoch(cr, a, hinten=False):
    """Kapuze ueber dem Kopf (der letzte Elternteil = "du": neutral). Vorn bleibt das Gesicht frei, hinten geschlossen."""
    f, d = a.get("kapuze", ("#8a909b", "#5f6571"))
    aussen = ("M 156 430 C 128 236, 270 140, 392 140 C 526 140, 650 236, 616 440 C 610 534, 598 600, 574 650 "
              "C 520 716, 262 716, 206 650 C 180 596, 164 520, 156 430 Z")
    cr.save()
    if hinten:
        F.flaeche(cr, aussen, f, 14)
        F.strich(cr, "M 392 150 C 388 300, 390 500, 392 700", 7)
        F.glanz(cr, "M 238 270 C 262 224, 306 196, 352 186", 13, 0.55)
        cr.restore()
        return
    F.pfad(cr, aussen)
    F.pfad(cr, "M 232 450 C 230 340, 296 288, 386 288 C 478 288, 542 340, 540 450 C 540 540, 482 600, 386 604 C 292 600, 232 540, 232 450 Z")
    cr.set_fill_rule(cairo.FILL_RULE_EVEN_ODD); F.farbe(cr, f); cr.fill_preserve()
    cr.set_fill_rule(cairo.FILL_RULE_WINDING)
    cr.restore()
    cr.save(); F.pfad(cr, aussen); F.farbe(cr, TINTE); cr.set_line_width(14); cr.set_line_join(cairo.LINE_JOIN_ROUND); cr.stroke(); cr.restore()
    F.strich(cr, "M 232 450 C 230 340, 296 288, 386 288 C 478 288, 542 340, 540 450", 11, d)   # Innenrand der Kapuze
    F.strich(cr, "M 232 450 C 230 340, 296 288, 386 288 C 478 288, 542 340, 540 450", 5, TINTE)
    F.glanz(cr, "M 214 330 C 238 260, 290 214, 350 200", 13, 0.55)


FM.NEUE_HAARE.update({"meliert": haar_meliert, "zoepfe_helm": lambda cr, a: helm_kopf(cr, a),
                      "kapuze": lambda cr, a: kapuze_hoch(cr, a)})
_HUT_HINTEN.update({"zoepfe_helm": helm_kopf, "kapuze": kapuze_hoch})


# ================================================================== neu: Kleidung (Rumpfraum F; Rumpf x 246..546, y 596..980)
def _tropfen(cr, x, y, g, f="#8fcbf6"):
    cr.save(); cr.translate(x, y); cr.scale(g, g)
    F.flaeche(cr, "M 0 -34 C 22 -4, 24 22, 0 26 C -24 22, -22 -4, 0 -34 Z", f, 6, "#2c5f9c"); cr.restore()


def kleid_strickweste(cr, hinten=False, weste="#8c4a47", weste_d="#5f2f2f", hemd="#ece4d2", hemd_d="#c9bea6",
                      hose="#5b5560", hose_d="#3c3841", muster="#b97570"):
    """Gestrickte V-Weste ueber hellem Hemd mit Kragen, Rippenbund, Knoepfe, braun-graue Hose (Vater)."""
    um = F.RUMPF
    _koerper(cr, um, hemd, hemd_d)
    _hose(cr, um, hose, hose_d, 922)
    cr.save(); F.pfad(cr, um); cr.clip()
    F.pfad(cr, "M 200 560 L 600 560 L 600 912 C 480 934, 330 934, 200 920 Z")
    cr.set_source(_verlauf(246, 546, weste, weste_d)); cr.fill()
    for x in range(272, 540, 34):                        # Zopfmuster
        F.strich(cr, f"M {x} 690 C {x+12} 720, {x-12} 750, {x} 780 C {x+12} 810, {x-12} 840, {x} 880", 5, muster, 0.65)
    for x in range(256, 548, 22):                        # Rippenbund
        F.strich(cr, f"M {x} 888 L {x+2} 930", 4, weste_d, 0.85)
    cr.restore()
    F.strich(cr, "M 248 892 C 330 912, 462 912, 542 892", 6)
    if not hinten:
        F.flaeche(cr, "M 348 598 L 392 716 L 436 598 Z", hemd, 0)                       # Hemd im V-Ausschnitt
        F.strich(cr, "M 348 598 L 392 716 L 436 598", 8)
        F.flaeche(cr, "M 338 600 L 316 650 L 380 676 L 392 700 Z", hemd, 6)             # Kragen
        F.flaeche(cr, "M 444 598 L 468 646 L 404 676 L 392 700 Z", hemd, 6)
        F._knoepfe(cr, 400, (772, 826, 880), "#d9b26a")
    else:
        F.strich(cr, "M 330 606 C 360 628, 420 628, 456 602", 8)
    _rand(cr, um)


def kleid_hemd(cr, hinten=False, f="#3f69b8", d="#2b4a8a", kragen="#e6edf8", hose="#3a3f52", hose_d="#252837", gurt="#3b2733"):
    """Hemd mit Kragen, Knopfleiste, Brusttasche, Guertel (Sohn mit 30)."""
    um = F.RUMPF
    _koerper(cr, um, f, d)
    _hose(cr, um, hose, hose_d, 900)
    cr.save(); F.pfad(cr, um); cr.clip()
    for x in range(266, 540, 38):                       # feines Karo
        F.strich(cr, f"M {x} 600 L {x} 900", 2.5, "#ffffff", 0.16)
    for y in range(640, 900, 38):
        F.strich(cr, f"M 240 {y} L 560 {y}", 2.5, "#ffffff", 0.16)
    cr.restore()
    _rand(cr, um)
    F.flaeche(cr, "M 300 880 L 538 876 L 534 934 L 304 938 Z", gurt, 10)      # Guertel + Schnalle
    F.flaeche(cr, "M 372 884 L 420 884 L 418 928 L 374 928 Z", "#d9c278", 6)
    if not hinten:
        F.flaeche(cr, "M 336 600 L 312 654 L 376 680 L 392 690 Z", kragen, 7)
        F.flaeche(cr, "M 446 598 L 470 650 L 408 680 L 392 690 Z", kragen, 7)
        F.strich(cr, "M 392 690 L 394 880", 6)
        F._knoepfe(cr, 398, (730, 790, 850), "#f6f2e8")
        F.flaeche(cr, "M 440 724 L 510 720 L 508 784 L 444 788 Z", d, 5)
    else:
        F.strich(cr, "M 336 606 C 366 628, 420 628, 456 602", 7)
        F.strich(cr, "M 392 640 L 394 880", 5, TINTE, 0.5)


def kleid_regen2(cr, hinten=False, f="#2f4a86", dunkel="#1c2d5e", hose="#2b2e3c", hose_d="#1a1c26", nass=True):
    """Nasse Regenjacke (Sohn, Flur): dunkle Flecken, Glanzstreifen, Reflexstreifen, Tropfen, hoher Kragen."""
    um = F.RUMPF
    _koerper(cr, um, f, dunkel)
    cr.save(); F.pfad(cr, um); cr.clip()
    if nass:
        for x, y, rx, ry in ((300, 700, 40, 110), (480, 760, 34, 130), (350, 900, 70, 40), (430, 660, 30, 60)):
            cr.save(); cr.translate(x, y); cr.scale(rx, ry); cr.arc(0, 0, 1, 0, 7); cr.restore()
            F.farbe(cr, dunkel, 0.45); cr.fill()
        for x0 in (290, 346, 452, 506):
            F.strich(cr, f"M {x0} 640 C {x0+8} 720, {x0-6} 800, {x0+2} 880", 5, "#9db9ef", 0.55)
    F.strich(cr, "M 240 810 L 560 806", 18, "#d7dde8", 0.85)                  # Reflexstreifen
    F.strich(cr, "M 240 810 L 560 806", 4, "#8892a6", 0.8)
    cr.restore()
    _hose(cr, um, hose, hose_d, 936)
    _rand(cr, um)
    F.flaeche(cr, "M 316 604 C 340 578, 450 576, 474 598 L 464 646 C 420 664, 366 664, 326 644 Z", dunkel, 9)   # Kragen
    if not hinten:
        F.strich(cr, "M 392 654 L 394 934", 7); F.strich(cr, "M 392 654 L 394 934", 2.5, "#aeb8cc")
        F.flaeche(cr, "M 280 850 L 356 846 L 354 902 L 284 906 Z", dunkel, 6)
        F.flaeche(cr, "M 430 846 L 506 850 L 502 906 L 432 902 Z", dunkel, 6)
    if nass:
        for x, y, g in ((300, 760, 0.34), (500, 700, 0.3), (330, 930, 0.3), (470, 880, 0.34), (264, 700, 0.26)):
            _tropfen(cr, x, y, g)


def kleid_shirt(cr, hinten=False, f="#3f69b8", d="#2b4a8a", druck="stern", druckfarbe="#ffd052", hose="#4a4f6a", hose_d="#31344c"):
    """T-Shirt mit Aufdruck (stern, herz, blitz, streifen, punkte, keiner) ueber Jeans (Kinder)."""
    F.kleid_sport(cr, hinten=hinten, streifen=False, hemd=f, hemd_d=d, hose=hose, hose_d=hose_d)
    if hinten or not druck:
        return
    cr.save(); F.pfad(cr, F.RUMPF); cr.clip()
    if druck == "stern":
        pts = []
        for k in range(10):
            r = 70 if k % 2 == 0 else 30
            w = -math.pi / 2 + k * math.pi / 5
            pts.append((396 + r * math.cos(w), 744 + r * math.sin(w)))
        cr.move_to(*pts[0])
        for q in pts[1:]:
            cr.line_to(*q)
        cr.close_path(); F.farbe(cr, druckfarbe); cr.fill_preserve(); F.farbe(cr, TINTE, 0.6); cr.set_line_width(5); cr.stroke()
    elif druck == "herz":
        F.flaeche(cr, "M 396 800 C 330 750, 330 690, 370 690 C 386 690, 394 704, 396 714 C 398 704, 406 690, 422 690 C 462 690, 462 750, 396 800 Z",
                  druckfarbe, 5, "#7a2c44")
    elif druck == "blitz":
        F.flaeche(cr, "M 410 676 L 350 756 L 392 756 L 372 826 L 448 734 L 404 734 Z", druckfarbe, 5)
    elif druck == "streifen":
        for y in (690, 740, 790):
            F.strich(cr, f"M 240 {y} C 330 {y+8}, 470 {y+6}, 560 {y-4}", 22, druckfarbe)
    elif druck == "punkte":
        for x, y in ((320, 700), (396, 680), (470, 706), (350, 770), (440, 780), (390, 840), (300, 840), (490, 850)):
            cr.arc(x, y, 18, 0, 7); F.farbe(cr, druckfarbe); cr.fill()
    cr.restore()


def kleid_klinikhemd(cr, hinten=False, f="#c3e3dc", d="#93bdb4", punkt="#6c9fb4"):
    """Krankenhaushemd: helles Mintgruen mit kleinen blauen Punkten, V-Ausschnitt, Baendel im Nacken (Vater, liegend)."""
    um = F.RUMPF
    _koerper(cr, um, f, d)
    cr.save(); F.pfad(cr, um); cr.clip()
    for j, y in enumerate(range(628, 1000, 44)):
        for x in range(256 + (j % 2) * 22, 560, 44):
            cr.arc(x, y, 5.5, 0, 7); F.farbe(cr, punkt, 0.8); cr.fill()
    F.pfad(cr, "M 200 944 C 300 964, 480 962, 600 940 L 600 1010 L 200 1010 Z"); F.farbe(cr, d, 0.0); cr.fill()
    cr.restore()
    if not hinten:
        F.flaeche(cr, "M 338 600 L 392 700 L 448 598 Z", HAUT, 0)
        F.strich(cr, "M 338 600 L 392 700 L 448 598", 8)
        F.strich(cr, "M 322 610 C 318 650, 322 690, 332 720", 6, d)
    else:
        F.strich(cr, "M 336 606 C 366 628, 420 628, 456 602", 6)
        F.strich(cr, "M 392 626 L 394 984", 5, TINTE, 0.55)                       # offene Rueckennaht
        F.strich(cr, "M 360 620 C 352 650, 348 680, 352 700 M 426 618 C 436 650, 440 680, 436 700", 7, "#ffffff", 0.95)
        F.strich(cr, "M 360 620 C 352 650, 348 680, 352 700 M 426 618 C 436 650, 440 680, 436 700", 2.5, TINTE, 0.7)
    _rand(cr, um)


FM.KLEIDER.update({"kapuzenpulli": kleid_kapuzenpulli, "trainingsjacke": kleid_trainingsjacke, "regenjacke": kleid_regenjacke,
                   "strickweste": kleid_strickweste, "hemd": kleid_hemd, "regen2": kleid_regen2, "shirt": kleid_shirt,
                   "klinikhemd": kleid_klinikhemd})


# ================================================================== Figur3
class Figur3(FM.Figur2):
    """Figur2 plus: brille=True, falten=0..2 (Lachfalten/Alter), ringe=True (Augenringe), blass=0..1 (Blaesse),
    handschuh=(farbe, manschette) und Rueckenansicht mit Haar/Muetze/Kapuze/Zoepfen."""

    _ARM_RUHE = {"strickweste": (190, 600), "hemd": (194, 596)}      # Ruhelage der Haende (nur wenn die Szene KEIN Handziel setzt)

    def _teile(self, p):
        art = self.a.get("kleid", ("sport", {}))[0]
        xl, xr = self._ARM_RUHE.get(art, (200, 590))
        sw = p.get("schwung", 0)
        hx, hy = p.get("hueft", (0, 0))
        hy = hy + (F.BEINLAENGE - F.BEINLAENGE * self.bein)
        neu = None
        for seite, x0, y0 in (("l", xl, 950), ("r", xr, 962)):
            if p.get("hand_" + seite) is None and p.get("hand_" + seite + "_w") is None:
                mt = cairo.Matrix(); mt.translate(hx, hy)
                mt.translate(*F.PZ); mt.rotate(math.radians(p.get("neig", 0))); mt.translate(-F.PZ[0], -F.PZ[1])
                px, py = mt.transform_point(x0 + sw * 26, y0)
                if neu is None:
                    neu = dict(p)
                neu["hand_" + seite] = (px - F.OX, py - F.OY)
        return super()._teile(neu if neu is not None else p)

    def _arm(self, cr, s, e, h, hand=True):
        super()._arm(cr, s, e, h, hand)
        hs = self.a.get("handschuh")
        if hs and hand and not getattr(self, "_arme_unterdrueckt", False):
            f, man = hs
            dx, dy = h[0] - e[0], h[1] - e[1]
            l = math.hypot(dx, dy) or 1.0
            ux, uy = dx / l, dy / l
            F.strich(cr, f"M {h[0] - ux * 52} {h[1] - uy * 52} L {h[0] - ux * 12} {h[1] - uy * 12}", 34, man)       # Stulpe
            cr.arc(h[0], h[1], 31, 0, 7); F.farbe(cr, f); cr.fill_preserve(); F.farbe(cr, TINTE); cr.set_line_width(6); cr.stroke()
            cr.arc(h[0] - ux * 5 - 8, h[1] - uy * 5 - 8, 9, 0, 7); F.farbe(cr, "#ffffff", 0.35); cr.fill()

    def _kopf(self, cr, p):
        hinten = p.get("ansicht") == "hinten"
        a = self.a
        art = a.get("haar")
        if art == "zoepfe_helm":
            _zoepfe_hinter_kopf(cr, a)
        if art == "bob" and not hinten:
            _bob_hinter_kopf(cr, a)
        super()._kopf(cr, p)
        if hinten:
            if art in ("lang", "zopf", "dutt", "grau", "kurz", "kappe", "bommel", "schieber", "wuschel", "meliert", "zoepfe_helm"):
                f, hell = a.get("haarfarbe", FM.SCHWARZ)
                if art in ("kappe", "bommel", "schieber"):
                    f, hell = a.get("haarfarbe", FM.DUNKELBRAUN)
                F._haar_hinten(cr, f, hell)
                if art == "zopf":
                    F.flaeche(cr, "M 360 300 C 330 420, 340 560, 384 660 C 430 560, 440 420, 408 300 Z", f, 11)
                if art == "dutt":
                    cr.save(); cr.translate(384, 250); cr.scale(80, 62); cr.arc(0, 0, 1, 0, 7); cr.restore()
                    F.farbe(cr, f); cr.fill_preserve(); F.farbe(cr, TINTE); cr.set_line_width(12); cr.stroke()
                if art == "meliert":
                    for q in ("M 300 300 C 316 360, 316 430, 304 500", "M 468 300 C 462 370, 462 440, 470 500"):
                        F.strich(cr, q, 8, hell, 0.9)
            if art in _HUT_HINTEN:
                _HUT_HINTEN[art](cr, a, hinten=True)
            return
        dreh = p.get("kopf_dreh", 0.0) * 34
        cr.save(); cr.translate(dreh, 0)
        if a.get("rouge"):                                              # eltern01: Wangen der Mutter
            for x in (272, 492):
                cr.save(); cr.translate(x, 498); cr.scale(34, 18)
                g = cairo.RadialGradient(0, 0, 0, 0, 0, 1)
                g.add_color_stop_rgba(0, 0.93, 0.50, 0.48, 0.34); g.add_color_stop_rgba(1, 0.93, 0.50, 0.48, 0.0)
                cr.set_source(g); cr.arc(0, 0, 1, 0, 7); cr.fill(); cr.restore()
        if a.get("ringe"):                                              # Augenringe (muede)
            for x, y in (F.EL, F.ER):
                F.strich(cr, f"M {x-30} {y+40} C {x-12} {y+54}, {x+12} {y+54}, {x+30} {y+40}", 6, "#9a86ad", 0.75)
        fal = a.get("falten", 0)
        if fal:                                                          # Lachfalten
            bart = a.get("bart")
            for sg in (-1, 1):
                x = 384 + sg * 84
                F.strich(cr, f"M {x - sg*16} 498 C {x + sg*6} 520, {x + sg*8} 546, {x - sg*2} 568", 5 + fal, TINTE, 0.38 * fal)
            if fal >= 2:
                for sg in (-1, 1):
                    F.strich(cr, f"M {384 + sg*52} 392 C {384 + sg*66} 384, {384 + sg*84} 386, {384 + sg*98} 396", 4, TINTE, 0.4)
        if a.get("brille"):
            col = a.get("brillenfarbe", "#5b4636")
            cr.save(); cr.translate(-dreh * 0.0, 0)
            for x, y in (F.EL, F.ER):
                cr.arc(x, y + 2, 44, 0, 7); F.farbe(cr, "#ffffff", 0.16); cr.fill_preserve()
                F.farbe(cr, col); cr.set_line_width(8); cr.stroke()
                F.glanz(cr, f"M {x-26} {y-20} C {x-16} {y-32}, {x} {y-36}, {x+12} {y-34}", 5, 0.8)
            F.strich(cr, f"M {F.EL[0]+44} {F.EL[1]} C {F.EL[0]+50} {F.EL[1]-10}, {F.ER[0]-50} {F.ER[1]-10}, {F.ER[0]-44} {F.ER[1]}", 7, col)
            F.strich(cr, f"M {F.EL[0]-44} {F.EL[1]-4} L 196 {F.EL[1]-14} M {F.ER[0]+44} {F.ER[1]-4} L 576 {F.ER[1]-14}", 7, col)
            cr.restore()
        cr.restore()
        if a.get("blass"):
            cr.save(); F.kopfpfad(cr); cr.clip(); F.farbe(cr, (0.58, 0.74, 0.74), a["blass"]); cr.paint(); cr.restore()


# ================================================================== Pose-Helfer (Posen-Teile, mit dict(..., x=, y=, s=) ergaenzen)
def verschraenkt(t=0.0):
    """Arme vor der Brust verschraenkt (Nachbar). Beide Haende sichtbar auf den Oberarmen; mit vorn='lr' gezeichnet."""
    a = math.sin(t * 1.7) * 3
    return {"hand_l": (88, -688 + a), "hand_r": (-74, -664 + a), "ell_l": "unten", "ell_r": "unten", "vorn": "lr",
            "hueft": (math.sin(t * 1.7) * 2, 4 + math.sin(t * 2.3) * 3), "kopf_neig": math.sin(t * 1.9 + 1) * 1.2}


def sitzen(t=0.0, tiefe=60):
    """Sitzend hinter dem Schreibtisch (Becken tiefer, Knie auswaerts). Arme: Szene setzt Handziele oder zeichnet arme_spaeter."""
    return dict(F.stehen(t, 0.5), hueft=(0, tiefe), fuss_l=(-118, 0), fuss_r=(114, 0), knie_l="aussen", knie_r="aussen", fuss=None)


def liegen_klinik(t=0.0):
    """Liegend im Bett (Kopf rechts); leichtes Atmen. Hand auf der Decke: Handziele relativ zum Bodenpunkt setzt die Szene."""
    return {"rot": 90, "hueft": (0, 3 * math.sin(t * 1.3)), "kopf_neig": math.sin(t * 1.1) * 1.0}


def zeigen_du(t=0.0):
    """Zeigt mit dem ausgestreckten Arm auf den Zuschauer (Bild links gesehen: rechter Arm = Bild rechts)."""
    return {"hand_r": (250, -820 + math.sin(t * 5) * 6), "ell_r": "unten", "vorn": "r"}


# ================================================================== Besetzung
def _vater(**k):
    """VATER, 50: graumeliert, Brille, Lachfalten, gestrickte V-Weste (weinrot) ueber cremefarbenem Hemd, graubraune Hose."""
    return Figur3("vater", haar="meliert", haarfarbe=GRAUMELIERT, brille=True, brillenfarbe="#4a3a34", falten=1,
                  kleid=("strickweste", dict()), aermel=("#ece4d2", "#c9bea6"), beinfarbe="#5b5560", schuhe="#4a3328", **k)


VATER = _vater()
VATER_TISCH = _vater(arme_spaeter=True)

VATER_KLINIK = Figur3("vater_klinik", haar="meliert", haarfarbe=WEISSGRAU, falten=2, ringe=True, blass=0.20,
                      kleid=("klinikhemd", dict()), aermel=("#c3e3dc", "#93bdb4"), beinfarbe="#d6e6e2", schuhe="#dfe6e8")


def _sohn(name, kleid, aermel, groesse_hint, schuhe, beinfarbe="#3a3f52", **k):
    return Figur3(name, haar="kurz", haarfarbe=SOHN_HAAR, kleid=kleid, aermel=aermel, beinfarbe=beinfarbe, schuhe=schuhe, **k)


def _sohn6(**k):      # Kind: blaues T-Shirt mit gelbem Stern, Jeans, rote Turnschuhe
    return _sohn("sohn6", ("shirt", dict(f="#3f69b8", d="#2b4a8a", druck="stern", druckfarbe="#ffd052", hose="#4a5878", hose_d="#323e5c")),
                 ("#3f69b8", "#2b4a8a"), 0.60, "#e0453a", beinfarbe="#4a5878", **k)


def _sohn12(**k):     # Kapuzenpulli blau, weisse Turnschuhe
    return _sohn("sohn12", ("kapuzenpulli", dict(f="#3f69b8", dunkel="#2b4a8a", hose="#3a4468", hose_d="#262e4c")),
                 ("#3f69b8", "#2b4a8a"), 0.78, "#f1efe9", beinfarbe="#3a4468", **k)


def _sohn18(**k):     # blauer Pulli mit weissem Kragen, dunkle Jeans, schwarze Turnschuhe
    return _sohn("sohn18", ("pulli", dict(f="#3f69b8", dunkel="#2b4a8a", hose="#303650", kragen="#f2efe9")),
                 ("#3f69b8", "#2b4a8a"), 0.95, "#26232c", beinfarbe="#303650", **k)


def _sohn30(**k):     # blaues Hemd mit Kragen, Guertel, Stoffhose, Lederschuhe, Augenringe
    return _sohn("sohn30", ("hemd", dict()), ("#3f69b8", "#2b4a8a"), 1.0, "#3b2a22", beinfarbe="#3a3f52", ringe=True, **k)


SOHN6, SOHN12, SOHN18, SOHN30 = _sohn6(), _sohn12(), _sohn18(), _sohn30()
SOHN6_TISCH, SOHN12_TISCH, SOHN18_TISCH, SOHN30_TISCH = (_sohn6(arme_spaeter=True), _sohn12(arme_spaeter=True),
                                                         _sohn18(arme_spaeter=True), _sohn30(arme_spaeter=True))
SOHN30_JACKE = _sohn("sohn30_jacke", ("regen2", dict()), ("#2f4a86", "#1c2d5e"), 1.0, "#2a2530", beinfarbe="#2b2e3c", ringe=True)

NACHBAR = Figur3("nachbar", haar="kurz", haarfarbe=SCHWARZ, bart=True, bartfarbe="#2a2024", falten=1,
                 kleid=("kapuzenpulli", dict(f="#3f8a5a", dunkel="#2a6340", hose="#33363f", hose_d="#20222a")),
                 aermel=("#3f8a5a", "#2a6340"), beinfarbe="#33363f", schuhe="#5b3d2a")

TOCHTER_KIND = Figur3("tochter_kind", haar="zoepfe_helm", haarfarbe=BLOND, helm=("#e8508a", "#b8336a", "#fde8f1"), zopfband="#e8508a",
                      kleid=("shirt", dict(f="#8e5bc0", d="#6a3f98", druck="herz", druckfarbe="#fff0f6", hose="#3a8f98", hose_d="#276a72")),
                      aermel=("#8e5bc0", "#6a3f98"), beinfarbe="#3a8f98", schuhe="#f1efe9")

TOCHTER_ERW = Figur3("tochter_erw", haar="zopf", haarfarbe=BLOND, handschuh=("#3d4756", "#e7a21d"),
                     kleid=("regenjacke", dict()), aermel=("#f2c335", "#c8941f"), beinfarbe="#2e3348", schuhe="#6b3b2a")

GEGENKIND = Figur3("gegenkind", haar="bommel", bommel=("#2f8f5a", "#1f6a40", "#6fc496"), haarfarbe=DUNKELBRAUN,
                   kleid=("trainingsjacke", dict(f="#e8742a", dunkel="#b4501a", streifen="#f6f2ea", hose="#232532", hose_d="#15161f")),
                   aermel=("#e8742a", "#b4501a"), beinfarbe="#232532", schuhe="#f1efe9", sommersprossen=True)


def _eltern(i, **k):
    if i == 0:   # Mutter: lange braune Haare, tuerkise Bluse, dunkelblaue Hose, rote Schuhe
        return Figur3("eltern1", haar="lang", haarfarbe=BRAUN, haarlaenge=700,
                      kleid=("shirt", dict(f="#2f9aa0", d="#1f6f75", druck=None, hose="#3b3f66", hose_d="#292c4c")),
                      aermel=("#2f9aa0", "#1f6f75"), beinfarbe="#3b3f66", schuhe="#b5392e", **k)
    if i == 1:   # Vater: kurze schwarze Haare, grauer Anzug mit gelber Krawatte
        return Figur3("eltern2", haar="kurz", haarfarbe=SCHWARZ, brille=True, brillenfarbe="#26232c",
                      kleid=("anzug", dict(f="#4a5568", dunkel="#323a4a", krawatte="#d4a017")),
                      aermel=("#4a5568", "#323a4a"), beinfarbe="#323a4a", schuhe="#1d1b22", **k)
    if i == 2:   # Frau: rotbrauner Dutt, rosa Pulli, Jeans, weisse Schuhe
        return Figur3("eltern3", haar="dutt", haarfarbe=ROTBRAUN,
                      kleid=("pulli", dict(f="#d9667a", dunkel="#a8465a", kragen="#f6e8ec", hose="#3a4f7c")),
                      aermel=("#d9667a", "#a8465a"), beinfarbe="#3a5a8c", schuhe="#f1efe9", **k)
    # "du": neutral - grauer Kapuzenpulli, Kapuze hoch, keine Haare, keine Brille
    return Figur3("eltern4", haar="kapuze", kapuze=("#8a909b", "#5f6571"),
                  kleid=("kapuzenpulli", dict(f="#8a909b", dunkel="#5f6571", hose="#3a3f4c", hose_d="#262a35")),
                  aermel=("#8a909b", "#5f6571"), beinfarbe="#3a3f4c", schuhe="#2a2630", **k)


ELTERN = [_eltern(i) for i in range(4)]


def _kind(i, **k):
    if i == 0:   # gelbes Streifenshirt, wuschelige Locken
        return Figur3("ekind1", haar="wuschel", haarfarbe=DUNKELBRAUN, kleid=("shirt", dict(f="#f2c335", d="#c8941f", druck="streifen",
                      druckfarbe="#e8643c", hose="#4a5878", hose_d="#323e5c")), aermel=("#f2c335", "#c8941f"), beinfarbe="#4a5878",
                      schuhe="#e0453a", **k)
    if i == 1:   # rosa Pulli, blonder Pferdeschwanz
        return Figur3("ekind2", haar="zopf", haarfarbe=BLOND, kleid=("pulli", dict(f="#e88aa8", dunkel="#b95a7a", kragen="#ffffff", hose="#3a8f98")),
                      aermel=("#e88aa8", "#b95a7a"), beinfarbe="#3a8f98", schuhe="#f1efe9", **k)
    if i == 2:   # roter Kapuzenpulli, gruene Bommelmuetze? nein: rote Kapuze mit schwarzen Haaren
        return Figur3("ekind3", haar="kurz", haarfarbe=SCHWARZ, kleid=("kapuzenpulli", dict(f="#d23b3b", dunkel="#9e2427", hose="#2c2f3a", hose_d="#1c1e26")),
                      aermel=("#d23b3b", "#9e2427"), beinfarbe="#2c2f3a", schuhe="#f1efe9", **k)
    return Figur3("ekind4", haar="kappe", kappe=("#1aa39a", "#11766f"), abzeichen="#ffd052", haarfarbe=ROTBRAUN,
                  kleid=("shirt", dict(f="#6fc496", d="#3f9a6c", druck="blitz", druckfarbe="#fff3a6", hose="#4e4a6a", hose_d="#35314f")),
                  aermel=("#6fc496", "#3f9a6c"), beinfarbe="#4e4a6a", schuhe="#d8463f", **k)


ELTERN_KINDER = [_kind(i) for i in range(4)]

ALLE = dict(VATER=VATER, VATER_TISCH=VATER_TISCH, VATER_KLINIK=VATER_KLINIK,
            SOHN6=SOHN6, SOHN12=SOHN12, SOHN18=SOHN18, SOHN30=SOHN30, SOHN30_JACKE=SOHN30_JACKE,
            SOHN6_TISCH=SOHN6_TISCH, SOHN12_TISCH=SOHN12_TISCH, SOHN18_TISCH=SOHN18_TISCH, SOHN30_TISCH=SOHN30_TISCH,
            NACHBAR=NACHBAR, TOCHTER_KIND=TOCHTER_KIND, TOCHTER_ERW=TOCHTER_ERW, GEGENKIND=GEGENKIND,
            **{f"ELTERN{i+1}": e for i, e in enumerate(ELTERN)}, **{f"ELTERN_KIND{i+1}": e for i, e in enumerate(ELTERN_KINDER)})

# Empfohlene Groessen (kam.figur(..., groesse=)): VATER 1.0, SOHN6 0.60, SOHN12 0.78, SOHN18 0.95, SOHN30 1.0, NACHBAR 1.05,
# TOCHTER_KIND 0.70, TOCHTER_ERW 1.0, GEGENKIND 0.75, ELTERN 0.95-1.0, ELTERN_KINDER 0.5-0.6.

# ================================================================== Tabelle (Name -> Aussehen)
# VATER (_TISCH)  50: graumeliertes Haar mit hellen Straehnen, runde dunkle Brille, Lachfalten, weinrote gestrickte V-Weste ueber cremefarbenem
#                 Hemd mit Kragen, graubraune Hose, braune Schuhe. Mimik: stolz, besorgt, tapfer (+ schweiss=True), laecheln, rufen-Mund.
# VATER_KLINIK    aelter/blasser: weissgraues Haar, keine Brille, tiefe Falten, Augenringe, gruenliche Blaesse (blass=0.2), mintgruenes
#                 Krankenhaushemd mit blauen Punkten, V-Ausschnitt, Baendel im Nacken. Mimik: schwach, besorgt, traurig, geschlossen.
# SOHN6/12/18/30  dieselbe Person: dunkelbraunes Haar (kurz, Scheitel), Grundfarbe BLAU in jedem Alter.
#                 6: blaues T-Shirt mit gelbem Stern, rote Turnschuhe | 12: blauer Kapuzenpulli, weisse Turnschuhe |
#                 18: blauer Pulli mit weissem Kragen, schwarze Turnschuhe | 30: blaues Karo-Hemd mit Kragen/Guertel/Brusttasche, Augenringe,
#                 Lederschuhe | 30_JACKE: nasse dunkelblaue Regenjacke (Flecken, Tropfen, Reflexstreifen). Mimik: froh, ratlos, schock, weinerlich.
# NACHBAR         schwarze kurze Haare, Vollbart-Schnurrbart, Lachfalten, gruener Kapuzenpulli, dunkle Hose, braune Stiefel;
#                 Arme verschraenkt: pose BS.verschraenkt(t). Mimik: ruhig.
# TOCHTER_KIND    blonde Zoepfe mit rosa Baendern, rosa Fahrradhelm (Riemen, Luftschlitze), lila T-Shirt mit Herz, tuerkise Leggings.
# TOCHTER_ERW     blonder Pferdeschwanz, gelbe Regenjacke, dunkle Arbeitshandschuhe mit orangen Stulpen, dunkle Hose, braune Stiefel.
#                 Mimik: zornig, geschafft.
# GEGENKIND       gruene Bommelmuetze, orange Trainingsjacke mit weissen Streifen, Sommersprossen. Mimik: zornig, grimmig.
# ELTERN[0..3]    1 Mutter: lange braune Haare, tuerkise Bluse, dunkelblaue Hose, rote Schuhe | 2 Mann: grauer Anzug, gelbe
#                 Krawatte, Brille | 3 Frau: rotbrauner Dutt, rosa Pulli, Jeans | 4 "du": grauer Kapuzenpulli, Kapuze hoch, neutral.
# ELTERN_KINDER   1 gelbes Streifenshirt + Locken | 2 rosa Pulli + Pferdeschwanz | 3 roter Kapuzenpulli | 4 gruenes Blitz-Shirt + Kappe.


# ================================================================== eltern01 (11.12.): Augen, Mimik, MUTTER, DU15
# Neu nur hier (der ranzen01-Teil oben ist 1:1 kopiert; nur Pfad, Bob-Haar-Haken und Wangen-Haken im Figur3._kopf ergaenzt).
if not getattr(F, "_eltern_augen", False):
    F._eltern_augen = True
    _augen_alt2 = F._augen
    _brauen_alt2 = F._brauen

    def _augen_eltern(cr, art, blick=(0, 0)):
        if art not in ("halb", "misstrau", "rund"):
            return _augen_alt2(cr, art, blick)
        cr.set_line_cap(cairo.LINE_CAP_ROUND); cr.set_line_join(cairo.LINE_JOIN_ROUND)
        for k, (x, y) in enumerate((F.EL, F.ER)):
            sg = -1 if k == 0 else 1
            if art == "rund":           # Augenrollen: weisse Augen, Pupillen wandern (blick y = -1: ganz nach oben)
                cr.save(); cr.translate(x, y + 2); cr.scale(29, 32); cr.arc(0, 0, 1, 0, 2 * math.pi); cr.restore()
                F.farbe(cr, "#fdfbf7"); cr.fill_preserve(); F.farbe(cr, F.AUGE); cr.set_line_width(7); cr.stroke()
                cr.save(); cr.translate(x, y + 2); cr.scale(29, 32); cr.arc(0, 0, 1, 0, 2 * math.pi); cr.restore(); cr.save(); cr.clip()
                cr.arc(x + blick[0] * 12, y + 4 + blick[1] * 20, 13, 0, 2 * math.pi); F.farbe(cr, F.AUGE); cr.fill()
                cr.restore()
                F.strich(cr, f"M {x - 31} {y + 8} C {x - 12} {y + 12}, {x + 12} {y + 12}, {x + 31} {y + 8}", 9, F.AUGE)  # Unterlid hoch
                continue
            hoehe = 17 if (art == "halb" or k == 0) else 12
            cr.save(); cr.translate(x + blick[0] * 6, y + 10 + max(blick[1], 0) * 6); cr.scale(21, hoehe)
            cr.arc(0, 0, 1, 0, 2 * math.pi); cr.restore(); F.farbe(cr, F.AUGE); cr.fill()
            if art == "misstrau":
                F.strich(cr, f"M {x - 34} {y - 4 - sg * 6} L {x + 34} {y - 4 + sg * 6}", 13, F.AUGE)
            else:
                F.strich(cr, f"M {x - 34} {y - 6 + max(blick[1], 0) * 6} L {x + 34} {y - 6 + max(blick[1], 0) * 6}", 13, F.AUGE)

    def _brauen_eltern(cr, art):
        if art == "misstrau":       # links tief, rechts hochgezogen (ueber die Brille schauen)
            F.strich(cr, "M 290 374 L 352 392", 15, F.AUGE)
            F.strich(cr, "M 388 364 C 410 344, 436 346, 452 360", 13, F.AUGE)
        else:
            _brauen_alt2(cr, art)

    F._augen = _augen_eltern
    F._brauen = _brauen_eltern

# Mimik -> (Kopfbild, Augen, Brauen, Mund)
F.MIMIK.update({
    "genervt": ("leer", "halb", "normal", "schief"),
    "trotzig": ("leer", "halb", "boese", "traurig"),
    "augenrollen": ("leer", "rund", "normal", "schief"),
    "traurig": ("leer", "unten", "traurig", "traurig"),
    "ertappt": ("leer", "gross", "traurig", "klein"),
    "vorwurfsvoll": ("leer", "offen", "traurig", "traurig"),
    "geruehrt": ("leer", "froh", "traurig", "laecheln"),
    "wuetend": ("leer", "schlitz", "boese", "zaehne"),
    "angespannt": ("leer", "schlitz", "boese", "gerade"),
    "ruhig_warm": ("leer", "offen", "normal", "laecheln"),
    "schmunzeln": ("leer", "froh", "normal", "schmunzeln"),
    "skeptisch": ("leer", "misstrau", "misstrau", "gerade"),
    "lesen": ("leer", "halb", "normal", "gerade"),
    "handy": ("leer", "halb", "normal", "gerade"),
    "augen_zu": ("leer", "zu", "traurig", "gerade"),
    "blick": ("leer", "offen", "normal", "gerade"),          # wie neutral, aber Augen folgen 'blick'
    "blick_runter": ("leer", "halb", "normal", "gerade"),
})

BOB = ("#7a675b", "#c8b6a8")          # grau-braun (Mutter, 58)
BOB_JUNG = ("#6b4a35", "#b48c6c")     # braun (Mutter jung, Kinderfoto)


def _bob_hinter_kopf(cr, a):
    """Hinterer Teil des Bobs (hinter dem Kopf: sichtbar nur seitlich bis zum Kinn)."""
    f, hell = a.get("haarfarbe", BOB)
    F.flaeche(cr, "M 160 430 C 148 300, 258 198, 386 198 C 518 198, 628 300, 614 432 C 612 500, 606 548, 596 578 "
                  "C 520 590, 250 590, 176 578 C 166 548, 160 500, 160 430 Z", f, 13)
    F.strich(cr, "M 178 470 C 176 510, 180 545, 190 570 M 596 470 C 598 510, 594 545, 584 570", 7, hell, 0.6)


def haar_bob(cr, a, hinten=False):
    """Kurzer Bob mit Seitenscheitel und Stirnwelle, Spitzen enden am Kinn nach innen; kleine Ohrringe (Gold-Stecker + Perle)."""
    f, hell = a.get("haarfarbe", BOB)
    if hinten:
        F.flaeche(cr, "M 166 566 C 146 300, 252 198, 386 198 C 520 198, 626 300, 606 566 C 520 596, 252 596, 166 566 Z", f, 13)
        for q in ("M 300 230 C 286 330, 286 450, 300 560", "M 386 214 C 384 330, 384 460, 388 576", "M 470 230 C 486 330, 486 450, 474 560"):
            F.strich(cr, q, 8, hell, 0.55)
        return
    d = ("M 168 566 C 146 470, 148 330, 228 258 C 290 204, 482 198, 554 254 C 624 310, 630 462, 602 566 "
         "C 592 580, 572 582, 560 570 C 576 500, 576 400, 544 334 C 512 290, 450 280, 404 300 C 344 328, 276 356, 232 404 "
         "C 204 446, 198 506, 210 570 C 198 582, 178 580, 168 566 Z")
    F.flaeche(cr, d, f, 13)
    for q in ("M 250 290 C 290 250, 360 236, 420 240", "M 440 250 C 500 258, 552 296, 576 350", "M 186 430 C 182 480, 186 520, 194 552",
              "M 590 420 C 596 470, 594 520, 586 552", "M 404 300 C 392 262, 384 232, 376 206", "M 300 318 C 340 296, 372 286, 400 282"):
        F.strich(cr, q, 8, hell, 0.85)
    for x in (204, 566):                                                       # Ohrringe unter den Haarspitzen
        cr.arc(x, 590, 9, 0, 7); F.farbe(cr, "#e2b44a"); cr.fill_preserve(); F.farbe(cr, TINTE); cr.set_line_width(4); cr.stroke()
        cr.arc(x, 612, 8, 0, 7); F.farbe(cr, "#f4efe6"); cr.fill_preserve(); F.farbe(cr, TINTE); cr.set_line_width(4); cr.stroke()


FM.NEUE_HAARE["bob"] = lambda cr, a: haar_bob(cr, a)
_HUT_HINTEN["bob"] = haar_bob


def kleid_strickjacke(cr, hinten=False, f="#b5452f", d="#7e2c1f", bluse="#f4ece0", bluse_d="#d6cabb", hose="#3a3846", hose_d="#25232e"):
    """Offene ziegelrote Strickjacke (Rippen, Knopfleiste, Taschen, Buendchen) ueber heller Bluse mit Kragen, dunkle Hose (Mutter)."""
    um = F.RUMPF
    _koerper(cr, um, bluse, bluse_d)
    _hose(cr, um, hose, hose_d, 900)
    cr.save(); F.pfad(cr, um); cr.clip()
    if hinten:
        F.pfad(cr, "M 200 560 L 600 560 L 600 912 C 480 930, 320 930, 200 912 Z")
    else:   # links und rechts der Jacke, in der Mitte bleibt die Bluse sichtbar
        F.pfad(cr, "M 200 560 L 352 596 C 360 700, 368 800, 372 912 C 300 916, 240 912, 200 906 Z")
        F.pfad(cr, "M 600 560 L 436 594 C 426 700, 418 800, 414 912 C 480 916, 540 912, 600 904 Z")
    cr.set_source(_verlauf(246, 546, f, d)); cr.fill()
    for x in range(262, 540, 26):                                              # Strick-Rippen
        F.strich(cr, f"M {x} 640 C {x + 3} 720, {x - 3} 800, {x} 880", 3.5, d, 0.45)
    for x in range(250, 548, 18):                                              # Buendchen
        F.strich(cr, f"M {x} 884 L {x + 1} 914", 4, d, 0.85)
    cr.restore()
    F.strich(cr, "M 250 884 C 320 896, 470 896, 544 882", 5)
    if not hinten:
        F.flaeche(cr, "M 340 600 L 318 640 L 376 660 L 392 628 Z", bluse, 6)     # Blusenkragen
        F.flaeche(cr, "M 446 598 L 468 636 L 410 660 L 392 628 Z", bluse, 6)
        F._knoepfe(cr, 398, (700, 760, 820), "#efe6d6")                        # Blusenknoepfe
        F.strich(cr, "M 352 596 C 360 700, 368 800, 372 912", 12, d)            # Knopfleisten der Jacke
        F.strich(cr, "M 436 594 C 426 700, 418 800, 414 912", 12, d)
        F.strich(cr, "M 352 596 C 360 700, 368 800, 372 912 M 436 594 C 426 700, 418 800, 414 912", 4)
        for y in (690, 770, 850):
            cr.arc(343 + (y - 690) * 0.12, y, 9, 0, 7); F.farbe(cr, "#5b2a1c"); cr.fill_preserve(); F.farbe(cr, TINTE); cr.set_line_width(3); cr.stroke()
        F.strich(cr, "M 268 800 L 330 802 M 456 802 L 520 798", 6, d)          # Taschen
        F.strich(cr, "M 268 800 L 330 802 M 456 802 L 520 798", 2.5)
    else:
        F.strich(cr, "M 334 606 C 364 626, 420 626, 454 602", 8)
    _rand(cr, um)


FM.KLEIDER["strickjacke"] = kleid_strickjacke


def _mutter(**k):
    """MUTTER, ~58: kurzer grau-brauner Bob mit Seitenscheitel, kleine Ohrringe, leichte Lachfalten, rosige Wangen, ziegelrote
    Strickjacke ueber heller Bluse, dunkle Hose, braune Schuhe."""
    a = dict(haar="bob", haarfarbe=BOB, falten=1, rouge=True, kleid=("strickjacke", dict()), aermel=("#b5452f", "#7e2c1f"),
             beinfarbe="#3a3846", schuhe="#4a3027")
    a.update(k)
    return Figur3("mutter", **a)


MUTTER = _mutter()
# DU15 = derselbe Junge mit 15: Haar/Gesicht wie SOHN12/SOHN18, blauer Kapuzenpulli wie SOHN12, weisse Turnschuhe.
DU15 = _sohn("du15", ("kapuzenpulli", dict(f="#3f69b8", dunkel="#2b4a8a", hose="#3a4468", hose_d="#262e4c")),
             ("#3f69b8", "#2b4a8a"), 0.93, "#f1efe9", beinfarbe="#3a4468")
DU30 = SOHN30
# Koerpergroessen (Scheitel ohne Haar) in Metern - sprite.py skaliert danach
HOEHE_M = {"du30": 1.80, "du15": 1.68, "vater": 1.78, "mutter": 1.66, "sohn6": 1.15}
ALLE.update(MUTTER=MUTTER, DU15=DU15, DU30=DU30)
# MUTTER  kurzer grau-brauner Bob (Seitenscheitel, Stirnwelle), Gold-Ohrstecker mit Perle, rosige Wangen, Lachfalten,
#         ziegelrote offene Strickjacke (Rippen, Taschen, Buendchen) ueber cremefarbener Bluse mit Kragen, dunkle Hose.


# ================================================================== keiner01 (12.12.): BETTLER, HARTER, EHRLICHER + Nebenfiguren
# Neu nur hier. Kopf/Strich/Masse/bein=1.0 aus dem Kit (Kopf = kit/kopf_code.py), nichts oben veraendert.
ZUSTAND_K = {"headset": False}        # je Bild gesetzt (sprite.py): Harter traegt die Kopfhoerer auf dem Kopf statt am Hals

# --- Mimik keiner01 (Augen/Brauen/Muender) -------------------------------------------------------------
if not getattr(F, "_keiner_augen", False):
    F._keiner_augen = True
    _augen_alt3 = F._augen
    _brauen_alt3 = F._brauen

    def _augen_keiner(cr, art, blick=(0, 0)):
        if art == "leer":            # Blick ins Leere: Oberlid tief, kleine Pupille ohne Richtung
            for x, y in (F.EL, F.ER):
                cr.save(); cr.translate(x, y + 12); cr.scale(17, 13); cr.arc(0, 0, 1, 0, 2 * math.pi); cr.restore()
                F.farbe(cr, F.AUGE); cr.fill()
                F.strich(cr, f"M {x - 32} {y + 2} L {x + 32} {y + 2}", 12, F.AUGE)
            return
        if art == "weit":            # verzweifelt: grosse dunkle Augen, Lid oben schraeg (innen hoch)
            for k, (x, y) in enumerate((F.EL, F.ER)):
                sg = -1 if k == 0 else 1
                cr.save(); cr.translate(x + blick[0] * 5, y + 4 + blick[1] * 4); cr.scale(23, 29); cr.arc(0, 0, 1, 0, 2 * math.pi); cr.restore()
                F.farbe(cr, F.AUGE); cr.fill()
                cr.arc(x - 7 + blick[0] * 5, y - 6, 6, 0, 7); F.farbe(cr, "#ffffff", 0.85); cr.fill()
            return
        return _augen_alt3(cr, art, blick)

    def _brauen_keiner(cr, art):
        if art == "flach":           # flach und tief (leer / kalt)
            F.strich(cr, "M 292 382 L 354 384", 14, F.AUGE); F.strich(cr, "M 386 384 L 448 382", 14, F.AUGE)
        elif art == "verzweifelt":   # innen ganz hoch, stark schraeg
            F.strich(cr, "M 288 396 C 308 390, 334 372, 350 350", 14, F.AUGE)
            F.strich(cr, "M 390 350 C 406 372, 432 390, 452 396", 14, F.AUGE)
        else:
            _brauen_alt3(cr, art)

    F._augen = _augen_keiner
    F._brauen = _brauen_keiner


def _mund_sanft(cr):
    F.strich(cr, "M 356 522 C 374 532, 404 532, 422 520", 10)


def _mund_gespielt(cr):
    """Aufgesetztes Laecheln: breit, Zaehne zusammen, Mundwinkel hoch gezogen, aber steif (gerade Unterkante)."""
    d = "M 322 502 C 352 516, 426 516, 456 500 C 450 532, 420 542, 390 542 C 360 542, 328 532, 322 502 Z"
    F.flaeche(cr, d, "#fbf8f2", 8)
    F.strich(cr, "M 334 520 C 360 527, 420 527, 446 518", 4)
    F.strich(cr, "M 316 496 C 318 500, 320 502, 324 504 M 462 494 C 460 498, 458 500, 454 502", 7)


def _mund_lachen_laut(cr):
    d = "M 330 494 C 360 506, 420 506, 450 492 C 452 580, 330 586, 330 494 Z"
    F.flaeche(cr, d, "#4a2634", 8)
    cr.save(); F.pfad(cr, d); cr.clip()
    F.flaeche(cr, "M 326 490 C 360 506, 420 506, 456 488 L 456 516 C 420 528, 360 528, 326 516 Z", "#fbf8f2", 0)
    F.flaeche(cr, "M 356 566 C 372 544, 410 544, 426 566 C 410 582, 372 582, 356 566 Z", "#d8707c", 0)
    cr.restore()


for _n, _f in (("sanft", _mund_sanft), ("gespielt", _mund_gespielt), ("lachen_laut", _mund_lachen_laut)):
    F.MUND[_n] = _f

# Gefuehle (A4: deutlich) -> (Kopfbild, Augen, Brauen, Mund)
F.MIMIK.update({
    "verzweifelt": ("leer", "weit", "verzweifelt", "wimmern"),
    "schluchzend": ("leer", "zu", "verzweifelt", "wimmern"),
    "leer": ("leer", "leer", "flach", "gerade"),
    "kalt": ("leer", "halb", "flach", "gerade"),
    "gespielt": ("leer", "offen", "traurig", "gespielt"),          # aufgesetztes Laecheln: Augen traurig, Mund breit
    "erschrocken": ("leer", "gross", "hoch", "o"),
    "traurig_sinkend": ("leer", "unten", "traurig", "traurig"),
    "ruhig": ("leer", "halb", "normal", "sanft"),
    "warm": ("leer", "froh", "normal", "froh"),
    "geruehrt": ("leer", "froh", "traurig", "laecheln"),
    "lachen_laut": ("leer", "froh", "hoch", "lachen_laut"),
    "flehend": ("leer", "weit", "verzweifelt", "klein"),
    "muede": ("leer", "unten", "normal", "gerade"),
})

# --- Kleidung: Kapuzenpulli + Kopfhoerer am Hals ----------------------------------------------------------
def _kopfhoerer_hals(cr):
    """Kopfhoerer um den Hals: Buegel liegt hinten im Nacken (vom Kopf verdeckt), Muscheln vorn auf den Schluesselbeinen,
    seitlich unter dem Kinn sichtbar (dunkelgrau, silberner Rand, damit sie sich vom roten Hoodie abheben)."""
    for x, sg in ((292, -1), (486, 1)):
        F.strich(cr, f"M {x - sg * 2} 640 C {x + sg * 6} 610, {x + sg * 4} 590, {x - sg * 6} 570", 16, "#2a2630")
        cr.save(); cr.translate(x, 666); cr.rotate(math.radians(sg * 22)); cr.scale(40, 30); cr.arc(0, 0, 1, 0, 7); cr.restore()
        F.farbe(cr, "#34303a"); cr.fill_preserve(); F.farbe(cr, TINTE); cr.set_line_width(8); cr.stroke()
        cr.save(); cr.translate(x, 666); cr.rotate(math.radians(sg * 22)); cr.scale(26, 17); cr.arc(0, 0, 1, 0, 7); cr.restore()
        F.farbe(cr, "#aab0bb"); cr.fill()
        F.glanz(cr, f"M {x - 22} 654 C {x - 12} 646, {x + 4} 644, {x + 16} 648", 4, 0.6)


def kleid_hoodie_k(cr, hinten=False, kopfhoerer=False, **opt):
    kleid_kapuzenpulli(cr, hinten=hinten, **opt)
    if kopfhoerer and not hinten and not ZUSTAND_K["headset"]:
        _kopfhoerer_hals(cr)


FM.KLEIDER["hoodie_k"] = kleid_hoodie_k


# --- Haare: Pony (Lena), Vollbart (Tom) -------------------------------------------------------------------
def haar_pony(cr, a, hinten=False):
    """Lange braune Haare mit geradem Pony (endet ueber den Brauen, Gesicht bleibt frei)."""
    f, hell = a.get("haarfarbe", BRAUN)
    d = ("M 186 452 C 160 296, 262 208, 384 208 C 510 208, 612 296, 584 452 C 578 410, 570 378, 558 350 "
         "C 536 340, 512 334, 490 342 C 466 330, 440 330, 418 342 C 394 330, 368 330, 346 342 C 322 330, 296 332, 274 344 "
         "C 250 338, 228 344, 212 356 C 198 384, 190 418, 186 452 Z")
    F.flaeche(cr, d, f, 13)
    for q in ("M 300 250 C 330 236, 362 230, 396 232", "M 420 246 C 456 250, 492 262, 520 282", "M 222 330 C 238 296, 262 272, 292 258",
              "M 330 300 C 334 316, 338 326, 344 334", "M 430 300 C 432 314, 432 324, 428 334"):
        F.strich(cr, q, 8, hell, 0.8)


FM.NEUE_HAARE["pony"] = lambda cr, a: haar_pony(cr, a)
FM.NEUE_HAARE["scheitel"] = lambda cr, a: F._haar_scheitel(cr, *a.get("haarfarbe", SCHWARZ))     # Seitenscheitel in Haarfarbe


def _vollbart(cr, f="#5a3626"):
    """Vollbart am Kiefer + Schnurrbart (im Kopf-Clip; Mund bleibt frei, offener Mund liegt darueber)."""
    F.flaeche(cr, "M 214 470 C 222 540, 268 600, 330 620 C 360 630, 412 630, 446 618 C 504 600, 552 544, 562 470 "
                  "C 548 500, 520 530, 486 548 C 456 566, 424 574, 390 574 C 352 574, 318 566, 290 548 C 256 528, 228 500, 214 470 Z", f, 0)
    for x, y in ((260, 540), (300, 580), (350, 604), (420, 604), (470, 584), (516, 546)):
        F.strich(cr, f"M {x} {y} L {x + 6} {y + 12}", 4, "#8a6248", 0.8)
    F.flaeche(cr, "M 388 494 C 360 478, 322 484, 312 508 C 308 524, 324 528, 342 520 C 358 514, 372 512, 388 516 "
                  "C 404 512, 418 514, 434 520 C 452 528, 468 524, 464 508 C 454 484, 416 478, 388 494 Z", f, 9)


def _ruecken_kopf(cr, a):
    """v5: Rueckenansicht der drei Hauptfiguren - Kopf ganz mit Haar bedeckt (kein heller Nacken-Bogen), unten die Kapuze
    des Hoodies in Pullifarbe; je Figur eigene Frisur von hinten: Locken (wuschel), Stacheln (wild), Seitenscheitel (scheitel)."""
    art = a.get("haar")
    f, hell = a.get("haarfarbe", SCHWARZ)
    pf, pd = a.get("aermel", ("#888888", "#555555"))
    # Haar ueber den ganzen Kopf
    cr.save(); F.kopfpfad(cr); cr.clip()
    cr.rectangle(100, 150, 600, 520); F.farbe(cr, f); cr.fill()
    if art == "scheitel":            # Seitenscheitel: heller Scheitelstrich links, gekaemmte Straehnen nach rechts unten
        F.strich(cr, "M 300 250 C 304 300, 306 340, 304 380", 7, hell, 0.9)
        for q in ("M 320 300 C 380 320, 450 360, 520 430", "M 316 360 C 380 380, 450 420, 500 500", "M 300 420 C 350 450, 400 500, 430 560",
                  "M 290 300 C 260 330, 230 380, 214 440", "M 284 380 C 262 420, 250 470, 250 520"):
            F.strich(cr, q, 7, hell, 0.55)
    elif art == "wild":
        for q in ("M 384 300 L 384 540", "M 300 320 L 270 520", "M 470 320 L 500 520"):
            F.strich(cr, q, 7, hell, 0.5)
    else:                              # Locken
        for x, y in ((280, 330), (384, 300), (488, 330), (250, 430), (360, 420), (470, 430), (300, 520), (420, 520), (530, 510)):
            F.strich(cr, f"M {x-26} {y+6} C {x-18} {y-18}, {x+18} {y-18}, {x+26} {y+6}", 7, hell, 0.6)
    # Kapuze/Kragen des Hoodies verdeckt den Nacken
    F.flaeche(cr, "M 120 560 C 220 600, 300 612, 384 612 C 470 612, 550 600, 660 556 L 660 700 L 120 700 Z", pf, 0)
    F.strich(cr, "M 150 572 C 240 604, 310 614, 384 614 C 460 614, 530 602, 630 566", 9, pd, 1.0)
    cr.restore()
    # Kopfumriss neu (das Haar liegt innen)
    F._poly(cr, F.KOPF_AUSSEN); F._poly(cr, F.KOPF_INNEN)
    cr.set_fill_rule(cairo.FILL_RULE_EVEN_ODD); F.farbe(cr, F.TINTE); cr.fill_preserve()
    cr.set_line_width(1); cr.stroke(); cr.set_fill_rule(cairo.FILL_RULE_WINDING)
    if art == "wild":                  # Stacheln ragen ueber den Kopfrand
        F.flaeche(cr, "M 200 330 L 176 250 L 250 280 L 262 200 L 320 256 L 352 176 L 396 244 L 448 172 L 466 250 L 530 196 "
                      "L 528 276 L 600 254 L 572 330 C 500 280, 280 280, 200 330 Z", f, 12)
    elif art == "wuschel":            # Locken ragen ueber den Kopfrand
        F.flaeche(cr, "M 186 380 C 150 360, 150 300, 190 290 C 176 246, 220 214, 262 230 C 276 190, 336 176, 364 204 "
                      "C 390 170, 452 176, 470 210 C 510 192, 566 214, 562 258 C 604 264, 618 318, 584 340 C 610 360, 600 400, 578 404 "
                      "C 520 330, 250 330, 186 380 Z", f, 12)
        for q in ("M 210 300 C 222 284, 240 280, 256 284", "M 330 220 C 346 206, 370 204, 388 212", "M 470 230 C 490 222, 512 228, 524 244"):
            F.strich(cr, q, 7, hell, 0.8)


class FigurK(Figur3):
    """Figur3 + keiner01: Pony (lange Haare hinten), Vollbart, Kopfhoerer am Hals / Headset."""

    def _kopf(self, cr, p):
        a = self.a
        hinten = p.get("ansicht") == "hinten"
        if a.get("haar") == "pony":
            f, hell = a.get("haarfarbe", BRAUN)
            FM._hinten_lang(cr, f, hell, a.get("haarlaenge", 720))
        alt = F._schnurrbart
        if a.get("vollbart"):
            F._schnurrbart = lambda c, ff=a.get("bartfarbe", "#5a3626"): _vollbart(c, ff)
        try:
            super()._kopf(cr, p)
        finally:
            F._schnurrbart = alt
        if hinten and a.get("haar") in ("wuschel", "wild", "scheitel") and a.get("aermel"):
            _ruecken_kopf(cr, a)
        elif hinten and a.get("haar") in ("pony", "scheitel"):
            F._haar_hinten(cr, *a.get("haarfarbe", BRAUN))
        if ZUSTAND_K["headset"] and a.get("kopfhoerer_hals"):
            F._kopfhoerer(cr)
            if not hinten:      # Mikrofon-Arm vom linken Hoerer zum Mund
                F.strich(cr, "M 180 470 C 200 540, 250 560, 318 548", 9, "#2a2630")
                cr.arc(326, 546, 12, 0, 7); F.farbe(cr, "#2a2630"); cr.fill()


# --- Besetzung --------------------------------------------------------------------------------------------
GRUEN = ("#4fb062", "#33803f")
ROT = ("#de4a45", "#a52a2c")
BLAU = ("#3f72cf", "#2a4f99")
HOSE_K = dict(hose="#2c2f3a", hose_d="#1c1e26")


def _haupt(name, haar, farbe, haarfarbe=SCHWARZ, **k):
    f, d = farbe
    return FigurK(name, haar=haar, haarfarbe=haarfarbe, kleid=("hoodie_k", dict(f=f, dunkel=d, **HOSE_K, **k.pop("kleid_opt", {}))),
                  aermel=(f, d), **k)


BETTLER = _haupt("bettler", "wuschel", GRUEN)                                   # wuschelige schwarze Haare, Handy
HARTER = _haupt("harter", "wild", ROT, kopfhoerer_hals=True, kleid_opt=dict(kopfhoerer=True))   # Stachelhaare, Kopfhoerer am Hals
EHRLICHER = _haupt("ehrlicher", "scheitel", BLAU)                                   # Seitenscheitel

NACHBARIN = FigurK("nachbarin", haar="dutt", haarfarbe=HELLGRAU, falten=2, rouge=True,
                   kleid=("strickjacke", dict(f="#8e6f9e", d="#62487a", bluse="#f4ece0", bluse_d="#d6cabb")),
                   aermel=("#8e6f9e", "#62487a"), beinfarbe="#3a3846", schuhe="#4a3027")
TOM = FigurK("tom", haar="kurz", haarfarbe=BRAUN, brille=True, brillenfarbe="#2a2630", bart=True, vollbart=True, bartfarbe="#5a3626",
             kleid=("hemd", dict(f="#c47a3c", d="#91532a", kragen="#f4e8d8")), aermel=("#c47a3c", "#91532a"),
             beinfarbe="#3a3f52", schuhe="#3b2a22")
LENA = FigurK("lena", haar="pony", haarfarbe=("#6b4030", "#b08a6a"), haarlaenge=700, rouge=True,
              kleid=("pulli", dict(f="#f2c335", dunkel="#c8941f", kragen="#fff8e6", hose="#3a4468")),
              aermel=("#f2c335", "#c8941f"), beinfarbe="#3a4468", schuhe="#f1efe9")

BARGAESTE = [
    FigurK("bar1", haar="kappe", kappe=("#1aa39a", "#11766f"), abzeichen="#ffd052", haarfarbe=ROTBRAUN,
           kleid=("shirt", dict(f="#8a909b", d="#5f6571", druck="streifen", druckfarbe="#e8643c", hose="#33363f", hose_d="#20222a")),
           aermel=("#8a909b", "#5f6571"), beinfarbe="#33363f", schuhe="#2a2630"),
    FigurK("bar2", haar="lang", haarfarbe=BLOND, haarlaenge=700, rouge=True,
           kleid=("shirt", dict(f="#c04a8a", d="#8e2f64", druck=None, hose="#2e3348", hose_d="#1e2233")),
           aermel=("#c04a8a", "#8e2f64"), beinfarbe="#2e3348", schuhe="#1d1b22"),
    FigurK("bar3", haar="kurz", haarfarbe=SCHWARZ, bart=True, bartfarbe="#2a2024",
           kleid=("anzug", dict(f="#4a5568", dunkel="#323a4a", krawatte="#7a2a3a")), aermel=("#4a5568", "#323a4a"),
           beinfarbe="#323a4a", schuhe="#1d1b22"),
    FigurK("bar4", haar="dutt", haarfarbe=ROTBRAUN, kleid=("pulli", dict(f="#e0a03a", dunkel="#b0761f", kragen="#fff3e0", hose="#3a3a4a")),
           aermel=("#e0a03a", "#b0761f"), beinfarbe="#3a3a4a", schuhe="#5b3d2a"),
]
PARTYGAESTE = [
    FigurK("party1", haar="zopf", haarfarbe=BLOND, kleid=("shirt", dict(f="#8e5bc0", d="#6a3f98", druck="herz", druckfarbe="#fff0f6",
           hose="#3a3f66", hose_d="#292c4c")), aermel=("#8e5bc0", "#6a3f98"), beinfarbe="#3a3f66", schuhe="#f1efe9"),
    FigurK("party2", haar="bommel", bommel=("#e8742a", "#b4501a", "#f6a86a"), haarfarbe=DUNKELBRAUN,
           kleid=("trainingsjacke", dict(f="#2f8f8a", dunkel="#1f6a66", streifen="#f6f2ea", hose="#232532", hose_d="#15161f")),
           aermel=("#2f8f8a", "#1f6a66"), beinfarbe="#232532", schuhe="#f1efe9", sommersprossen=True),
    FigurK("party3", haar="meliert", haarfarbe=GRAUMELIERT, brille=True, brillenfarbe="#4a3a34", falten=1,
           kleid=("strickweste", dict()), aermel=("#ece4d2", "#c9bea6"), beinfarbe="#5b5560", schuhe="#4a3328"),
]

HOEHE_M.update({"bettler": 1.78, "harter": 1.78, "ehrlicher": 1.78, "nachbarin": 1.62, "tom": 1.84, "lena": 1.68,
                "bar1": 1.80, "bar2": 1.68, "bar3": 1.82, "bar4": 1.66, "party1": 1.66, "party2": 1.76, "party3": 1.78})
ALLE.update(BETTLER=BETTLER, HARTER=HARTER, EHRLICHER=EHRLICHER, NACHBARIN=NACHBARIN, TOM=TOM, LENA=LENA,
            **{f"BAR{i+1}": e for i, e in enumerate(BARGAESTE)}, **{f"PARTY{i+1}": e for i, e in enumerate(PARTYGAESTE)})
# BETTLER   gruener Kapuzenpulli, wuschelige schwarze Haare, Handy (immer in der Hand).
# HARTER    roter Kapuzenpulli, schwarze Stachelhaare, schwarze Kopfhoerer mit roten Polstern um den Hals (Headset beim Zocken).
# EHRLICHER blauer Kapuzenpulli, schwarzer Seitenscheitel.
# NACHBARIN ~70: graue Hochsteckfrisur (Dutt), Falten, rosige Wangen, lila Strickjacke ueber heller Bluse.
# TOM       Gastgeber: kurzes braunes Haar, schwarze Brille, brauner Vollbart, rostbraunes Karohemd.
# LENA      lange braune Haare mit Pony, gelber Pulli mit weissem Kragen, Jeans.
# BAR1-4    Kappe+graues Streifenshirt | blonde Frau, pinkes Shirt | Anzug, Schnurrbart | rotbrauner Dutt, oranger Pulli.
# PARTY1-3  blonder Zopf, lila Herz-Shirt | Bommelmuetze, tuerkise Trainingsjacke | graumeliert, Brille, Strickweste.


# ================================================================== arm01 (12.12.): VATER, SOHN, BAUER, BAEUERIN, MAEDCHEN, BAUERNJUNGE, BUTLER
# Neu nur hier (alles oben ist 1:1 aus keiner01). Kopf/Strich/Masse/bein=1.0 aus dem Kit (Kopf = kit/kopf_code.py).
HAUT_FUSS = "#f3e1d8"          # nackte Fuesse (nie reinweiss)


# --- Augen/Muender arm01 ------------------------------------------------------------------------------------
if not getattr(F, "_arm_augen", False):
    F._arm_augen = True
    _augen_alt4 = F._augen

    def _augen_arm(cr, art, blick=(0, 0)):
        if art == "riesig":          # Schock: riesige weisse Augen, kleine Pupillen (Uebertreibung)
            for x, y in (F.EL, F.ER):
                cr.arc(x, y - 10, 52, 0, 2 * math.pi); F.farbe(cr, "#fdfbf7"); cr.fill_preserve()
                F.farbe(cr, F.AUGE); cr.set_line_width(9); cr.stroke()
                cr.arc(x + blick[0] * 14, y - 6 + blick[1] * 14, 11, 0, 2 * math.pi); F.farbe(cr, F.AUGE); cr.fill()
            return
        if art == "funkeln":         # gluecklich-staunend: grosse dunkle Augen mit zwei Glanzpunkten
            for x, y in (F.EL, F.ER):
                cr.save(); cr.translate(x + blick[0] * 5, y + 2 + blick[1] * 4); cr.scale(24, 30); cr.arc(0, 0, 1, 0, 2 * math.pi)
                cr.restore(); F.farbe(cr, F.AUGE); cr.fill()
                cr.arc(x - 8 + blick[0] * 5, y - 10, 8, 0, 7); F.farbe(cr, "#ffffff", 0.95); cr.fill()
                cr.arc(x + 7 + blick[0] * 5, y + 10, 4, 0, 7); F.farbe(cr, "#ffffff", 0.8); cr.fill()
            return
        return _augen_alt4(cr, art, blick)

    F._augen = _augen_arm


def _mund_schmoll(cr):
    """Schmollmund: Unterlippe vorgeschoben, Mundwinkel runter."""
    F.flaeche(cr, "M 352 528 C 366 514, 410 514, 424 528 C 414 548, 362 548, 352 528 Z", "#c96a7a", 7)
    F.strich(cr, "M 352 528 C 370 522, 406 522, 424 528", 7)
    F.strich(cr, "M 342 540 C 346 534, 348 532, 352 530 M 434 540 C 430 534, 428 532, 424 530", 6)


def _mund_smirk(cr):
    """Selbstsicheres Grinsen: nur ein Mundwinkel hoch (Bild rechts), Grube."""
    F.strich(cr, "M 350 530 C 372 534, 404 528, 432 506", 11)
    F.strich(cr, "M 436 500 C 442 496, 446 490, 446 484", 7)


def _mund_gaehnen(cr):
    d = "M 346 486 C 350 452, 426 452, 430 486 C 436 560, 340 560, 346 486 Z"
    F.flaeche(cr, d, "#4a2634", 8)
    cr.save(); F.pfad(cr, d); cr.clip()
    F.flaeche(cr, "M 356 540 C 372 518, 404 518, 420 540 C 404 560, 372 560, 356 540 Z", "#d8707c", 0)
    cr.restore()


def _mund_offen_gross(cr):
    """Sprachlos: Mund weit offen (ohne Kinnlade)."""
    d = "M 350 496 C 360 482, 418 482, 428 496 C 440 580, 338 580, 350 496 Z"
    F.flaeche(cr, d, "#4a2634", 8)
    cr.save(); F.pfad(cr, d); cr.clip()
    F.flaeche(cr, "M 362 556 C 376 538, 404 538, 418 556 C 404 572, 376 572, 362 556 Z", "#d8707c", 0)
    cr.restore()


for _n, _f in (("schmoll", _mund_schmoll), ("smirk", _mund_smirk), ("gaehnen", _mund_gaehnen), ("offen_gross", _mund_offen_gross)):
    F.MUND[_n] = _f

# Mimik arm01 (A4: deutlich) -> (Kopfbild, Augen, Brauen, Mund)
F.MIMIK.update({
    "genervt": ("leer", "halb", "normal", "schief"),
    "schmollend": ("leer", "halb", "boese", "schmoll"),
    "staunend": ("leer", "funkeln", "hoch", "o"),
    "gluecklich": ("leer", "froh", "hoch", "froh"),
    "weise": ("leer", "offen", "normal", "sanft"),          # ruhig-weise (Sohn im Auto)
    "selbstsicher": ("leer", "halb", "normal", "smirk"),    # siegessicher grinsend (Vater)
    "schlau": ("leer", "misstrau", "misstrau", "smirk"),    # Plan-Laecheln mit Gluehbirne
    "ueberrascht": ("leer", "gross", "hoch", "o"),
    "schockiert": ("leer", "riesig", "hoch", "offen_gross"),  # sprachlos (+ kinnlade=1 fuer die Uebertreibung)
    "misstrauisch": ("leer", "misstrau", "misstrau", "gerade"),
    "schimpfen": ("leer", "schlitz", "boese", "rufen"),
    "gaehnen": ("leer", "zu", "hoch", "gaehnen"),
    "angestrengt": ("leer", "kneif", "boese", "zaehne"),
    "lehrerhaft": ("leer", "offen", "hoch", "gerade"),
})


# --- Haare / Kopfbedeckungen arm01 (Kopfraum F: Kopf x 188..584, y 246..630) ---------------------------------
def haar_zurueck(cr, a, hinten=False):
    """Vater: glatt zurueckgekaemmt, dunkel, graue Schlaefen (Kammspuren nach hinten)."""
    f, hell = a.get("haarfarbe", ("#2b2228", "#7d7480"))
    grau = a.get("schlaefe", "#b9b4bd")
    d = ("M 182 404 C 164 266, 270 206, 384 206 C 500 206, 606 262, 588 404 C 572 362, 552 334, 520 316 "
         "C 470 296, 300 296, 248 316 C 216 334, 196 362, 182 404 Z")
    F.flaeche(cr, d, f, 13)
    for q in ("M 250 300 C 300 260, 360 244, 420 242", "M 300 290 C 360 262, 430 256, 500 270", "M 400 286 C 450 276, 510 286, 548 314",
              "M 230 330 C 260 290, 300 268, 340 258"):
        F.strich(cr, q, 7, hell, 0.85)
    for x0, sg in ((196, 1), (574, -1)):                  # graue Schlaefen
        F.flaeche(cr, f"M {x0} 410 C {x0 - sg * 6} 380, {x0 - sg * 2} 350, {x0 + sg * 14} 326 C {x0 + sg * 26} 344, {x0 + sg * 26} 380, "
                      f"{x0 + sg * 18} 414 Z", grau, 0)
        F.strich(cr, f"M {x0 + sg * 4} 404 C {x0 + sg * 2} 380, {x0 + sg * 6} 356, {x0 + sg * 16} 336", 5, "#ffffff", 0.7)


def kappe_verkehrt_hinter(cr, a):
    """Schirm der verkehrten Kappe: zeigt nach hinten, schaut rechts hinter dem Kopf hervor (vor dem Kopf gezeichnet = dahinter)."""
    f, d = a.get("kappe", ("#d8322f", "#9e2020"))
    F.flaeche(cr, "M 540 300 C 600 290, 660 300, 704 330 C 708 350, 690 360, 660 356 C 620 350, 580 344, 548 340 Z", d, 12)
    F.glanz(cr, "M 590 306 C 626 306, 656 314, 682 328", 7, 0.5)


def kappe_verkehrt(cr, a, hinten=False):
    """Rote Designer-Cap, verkehrt herum: vorn die Verschluss-Oeffnung (Haar schaut durch), Schirm hinten."""
    f, d = a.get("kappe", ("#d8322f", "#9e2020"))
    hf, hh = a.get("haarfarbe", ("#5a3a26", "#a47a5a"))
    _wuschel_seiten(cr, hf, hh)
    F.flaeche(cr, "M 196 352 C 194 228, 290 178, 384 178 C 490 178, 572 232, 572 352 C 460 336, 300 336, 196 352 Z", f, 14)
    F.flaeche(cr, "M 194 336 C 300 318, 470 318, 574 336 L 574 358 C 470 340, 300 340, 194 360 Z", d, 9)
    if not hinten:
        F.flaeche(cr, "M 334 352 C 334 300, 436 300, 436 352 Z", hf, 8)                         # Oeffnung mit Haar
        F.strich(cr, "M 350 344 C 360 326, 380 318, 396 320", 5, hh, 0.8)
        F.flaeche(cr, "M 326 346 L 444 346 L 444 362 L 326 362 Z", d, 6)                          # Verschlussband
        cr.arc(424, 354, 6, 0, 7); F.farbe(cr, "#f2d27a"); cr.fill()
    else:
        cr.save(); cr.translate(330, 268); cr.scale(46, 30); cr.arc(0, 0, 1, 0, 7); cr.restore()  # Logo vorn (jetzt hinten)
        F.farbe(cr, "#f2c94c"); cr.fill()
    cr.arc(384, 180, 14, 0, 7); F.farbe(cr, d); cr.fill_preserve(); F.farbe(cr, TINTE); cr.set_line_width(5); cr.stroke()
    F.strich(cr, "M 384 194 C 340 220, 316 272, 312 336 M 384 194 C 432 218, 460 268, 466 334", 6)
    F.glanz(cr, "M 246 262 C 270 228, 300 212, 332 204", 13, 0.75)


def strohhut(cr, a, hinten=False):
    """Bauer: breiter Strohhut mit Flechtstruktur und braunem Band; braune Haare schauen an den Schlaefen heraus."""
    f, d = a.get("hut", ("#e6c46a", "#b8913a"))
    hf, hh = a.get("haarfarbe", ("#6b4a30", "#a8805e"))
    for x0, sg in ((198, 1), (570, -1)):
        F.flaeche(cr, f"M {x0} 420 C {x0 - sg * 10} 390, {x0 - sg * 6} 350, {x0 + sg * 10} 330 C {x0 + sg * 30} 350, {x0 + sg * 30} 390, "
                      f"{x0 + sg * 20} 424 Z", hf, 8)
    F.flaeche(cr, "M 246 312 C 240 214, 300 160, 386 160 C 474 160, 532 214, 526 312 Z", f, 13)          # Krone
    for y in range(190, 312, 22):
        F.strich(cr, f"M 256 {y} C 330 {y + 8}, 440 {y + 8}, 516 {y}", 4, d, 0.7)
    F.flaeche(cr, "M 246 282 C 330 296, 444 296, 526 282 L 526 314 C 444 328, 330 328, 246 314 Z", "#7a4a2a", 8)   # Band
    F.flaeche(cr, "M 112 330 C 200 296, 572 296, 660 330 C 668 350, 630 362, 560 356 C 450 346, 322 346, 212 356 "
                  "C 140 362, 102 350, 112 330 Z", f, 13)                                                  # Krempe
    for x in range(140, 650, 26):
        F.strich(cr, f"M {x} 328 L {x + 8} 352", 3, d, 0.6)
    F.strich(cr, "M 130 334 C 220 312, 560 312, 644 334", 4, d, 0.8)
    for x, y in ((118, 336), (654, 336), (200, 352), (580, 350)):                                          # ausgefranste Kante
        F.strich(cr, f"M {x} {y} L {x + (-8 if x < 384 else 8)} {y + 8}", 4, d, 0.9)
    F.glanz(cr, "M 286 220 C 310 192, 340 178, 372 174", 10, 0.6)


def kopftuch_zopf_hinter(cr, a):
    """Baeuerin hinter dem Kopf: Haar am Hinterkopf + Knoten des Kopftuchs (links hinten)."""
    f, hell = a.get("haarfarbe", ("#6b4030", "#b08a6a"))
    tf, td = a.get("tuch", ("#3d8a7a", "#2a6356"))
    F.flaeche(cr, "M 186 430 C 170 330, 250 220, 384 214 C 520 220, 600 330, 584 430 C 540 470, 230 470, 186 430 Z", f, 12)
    F.flaeche(cr, "M 196 300 C 150 296, 118 330, 112 372 C 140 360, 170 352, 196 350 Z", tf, 10)            # Tuchzipfel
    F.flaeche(cr, "M 196 316 C 160 330, 140 370, 150 410 C 170 386, 188 360, 204 340 Z", td, 10)


def haar_zopf_schulter(cr, a, hinten=False):
    """Baeuerin vorn: Mittelscheitel, glatt nach hinten, Kopftuch als Band nach hinten gebunden, langer Zopf ueber die rechte Schulter
    (im Bild rechts) bis zur Brust. Gesicht bleibt frei."""
    f, hell = a.get("haarfarbe", ("#6b4030", "#b08a6a"))
    tf, td = a.get("tuch", ("#3d8a7a", "#2a6356"))
    d = ("M 182 420 C 164 270, 270 212, 384 212 C 498 212, 604 270, 586 420 C 566 372, 540 336, 500 318 "
         "C 452 300, 410 300, 384 316 C 356 300, 316 300, 268 318 C 228 336, 202 372, 182 420 Z")
    F.flaeche(cr, d, f, 13)
    F.strich(cr, "M 384 236 L 384 314", 6, TINTE, 0.5)
    for q in ("M 360 250 C 320 262, 280 286, 250 322", "M 408 250 C 450 262, 490 286, 520 322", "M 346 290 C 300 300, 260 330, 230 370"):
        F.strich(cr, q, 7, hell, 0.8)
    F.flaeche(cr, "M 196 296 C 260 224, 508 224, 572 296 L 562 326 C 500 262, 268 262, 206 326 Z", tf, 9)   # Tuchband
    for x, y in ((260, 280), (320, 258), (384, 252), (448, 258), (508, 280)):
        cr.arc(x, y, 6, 0, 7); F.farbe(cr, "#f4efe2"); cr.fill()
    if hinten:
        return
    # Zopf: von hinter dem rechten Ohr ueber die Schulter nach vorn auf die Brust
    pts = [(566, 470), (584, 530), (586, 590), (574, 650), (556, 710), (540, 770), (530, 830)]
    for k, (x, y) in enumerate(pts):
        cr.save(); cr.translate(x, y); cr.rotate(math.radians(12 - (k % 2) * 24)); cr.scale(36 - k * 1.5, 40)
        cr.arc(0, 0, 1, 0, 7); cr.restore()
        F.farbe(cr, f); cr.fill_preserve(); F.farbe(cr, TINTE); cr.set_line_width(9); cr.stroke()
        F.strich(cr, f"M {x - 10} {y - 22} C {x - 2} {y - 10}, {x - 2} {y + 8}, {x - 10} {y + 20}", 5, hell, 0.75)
    cr.arc(528, 868, 18, 0, 7); F.farbe(cr, tf); cr.fill_preserve(); F.farbe(cr, TINTE); cr.set_line_width(6); cr.stroke()
    F.flaeche(cr, "M 514 880 C 506 920, 552 920, 544 880 Z", f, 7)
    for x in (520, 530, 540):
        F.strich(cr, f"M {x} 884 L {x - 2} 914", 3, hell, 0.7)


def haar_zoepfe(cr, a, hinten=False):
    """Maedchen: Mittelscheitel, zwei lange Zoepfe (hinter dem Kopf gezeichnet, Figur3 ruft _zoepfe_hinter_kopf)."""
    f, hell = a.get("haarfarbe", BLOND)
    d = ("M 180 420 C 162 268, 270 210, 384 210 C 498 210, 606 268, 588 420 C 568 370, 540 334, 500 316 "
         "C 452 298, 410 300, 384 316 C 358 300, 316 298, 268 316 C 228 334, 200 370, 180 420 Z")
    F.flaeche(cr, d, f, 13)
    F.strich(cr, "M 384 232 L 384 314", 6, TINTE, 0.5)
    for q in ("M 360 248 C 320 260, 280 284, 248 322", "M 408 248 C 450 260, 490 284, 522 322"):
        F.strich(cr, q, 7, hell, 0.8)
    if hinten:
        return
    band = a.get("zopfband", "#d8322f")
    for sg in (-1, 1):                     # arm01: beide Zoepfe vorn ueber die Schultern bis zur Brust (von vorn sichtbar)
        pts = [(384 + sg * 196, 452), (384 + sg * 206, 512), (384 + sg * 202, 572), (384 + sg * 190, 632), (384 + sg * 176, 692),
               (384 + sg * 166, 752)]
        for k, (x, y) in enumerate(pts):
            cr.save(); cr.translate(x, y); cr.rotate(math.radians(sg * (12 - (k % 2) * 24))); cr.scale(30 - k * 1.2, 36)
            cr.arc(0, 0, 1, 0, 7); cr.restore()
            F.farbe(cr, f); cr.fill_preserve(); F.farbe(cr, TINTE); cr.set_line_width(8); cr.stroke()
            F.strich(cr, f"M {x - 8} {y - 20} C {x} {y - 8}, {x} {y + 6}, {x - 8} {y + 18}", 4, hell, 0.75)
        bx, by = 384 + sg * 164, 790
        cr.arc(bx, by, 15, 0, 7); F.farbe(cr, band); cr.fill_preserve(); F.farbe(cr, TINTE); cr.set_line_width(6); cr.stroke()
        F.flaeche(cr, f"M {bx - 13} {by + 10} C {bx - 20} {by + 46}, {bx + 20} {by + 46}, {bx + 13} {by + 10} Z", f, 7)


FM.NEUE_HAARE.update({"zurueck": lambda cr, a: haar_zurueck(cr, a), "kappe_verkehrt": lambda cr, a: kappe_verkehrt(cr, a),
                      "strohhut": lambda cr, a: strohhut(cr, a), "zopf_schulter": lambda cr, a: haar_zopf_schulter(cr, a),
                      "zoepfe": lambda cr, a: haar_zoepfe(cr, a)})


# --- Kleidung arm01 (Rumpfraum F; Rumpf x 246..546, y 596..980) ---------------------------------------------
def _flicken(cr, x, y, w, h, f, dreh=0.0):
    cr.save(); cr.translate(x, y); cr.rotate(math.radians(dreh))
    F.flaeche(cr, f"M {-w/2} {-h/2} L {w/2} {-h/2 + 3} L {w/2 - 2} {h/2} L {-w/2 + 2} {h/2 - 2} Z", f, 5)
    cr.set_dash([7, 6]); F.strich(cr, f"M {-w/2 + 7} {-h/2 + 7} L {w/2 - 7} {-h/2 + 9} L {w/2 - 8} {h/2 - 7} L {-w/2 + 8} {h/2 - 8} Z", 3, "#f4efe2", 0.9)
    cr.set_dash([]); cr.restore()


def kleid_massanzug(cr, hinten=False, f="#1f2d55", dunkel="#121b38", hemd="#f6f3ee", krawatte="#e2b33c", hose="#1a2340"):
    """Vater: dunkelblauer Massanzug, weisses Hemd, goldene Krawatte (glaenzt), goldenes Einstecktuch, Goldknoepfe."""
    FM.kleid_anzug(cr, hinten=hinten, f=f, dunkel=dunkel, hemd=hemd, krawatte=krawatte, hose=hose)
    if hinten:
        return
    g = cairo.LinearGradient(382, 0, 410, 0)
    for o, c in ((0, "#b8862a"), (0.45, "#f6d76e"), (1, "#c8952e")):
        g.add_color_stop_rgb(o, *F._hex(c))
    F.pfad(cr, "M 382 640 L 402 640 L 410 760 L 392 790 L 374 760 Z"); cr.set_source(g); cr.fill_preserve()
    F.farbe(cr, TINTE); cr.set_line_width(4); cr.stroke()
    for y in (670, 700, 730):
        F.strich(cr, f"M {380 + (y - 640) * 0.05} {y} L {404 - (y - 640) * 0.02} {y - 12}", 3, "#a87a22", 0.7)
    F.glanz(cr, "M 398 652 L 404 750", 4, 0.9)
    F.flaeche(cr, "M 272 744 L 286 726 L 298 742 L 312 728 L 324 746 L 328 756 L 272 760 Z", "#f2c94c", 4)   # Einstecktuch
    F._knoepfe(cr, 398, (858, 910), "#e2b33c")


def kleid_hoodie_gold(cr, hinten=False, f="#f6f4f1", dunkel="#cfc9d6", hose="#2c3147", hose_d="#1d2133"):
    """Sohn: weisser Marken-Hoodie mit goldenem Kronen-Logo, dunkle Jogginghose."""
    kleid_kapuzenpulli(cr, hinten=hinten, f=f, dunkel=dunkel, hose=hose, hose_d=hose_d)
    if hinten:
        return
    F.flaeche(cr, "M 352 742 L 360 700 L 378 722 L 392 690 L 406 722 L 424 700 L 432 742 Z", "#e2b33c", 5, "#8a6418")
    for x in (360, 392, 424):
        cr.arc(x, 700 if x != 392 else 688, 6, 0, 7); F.farbe(cr, "#f6d76e"); cr.fill()
    F.strich(cr, "M 354 754 L 430 754", 6, "#c8952e")
    F.glanz(cr, "M 372 712 L 380 734", 3, 0.9)


def kleid_latzhose(cr, hinten=False, hemd="#c4473a", hemd_d="#8e2f27", karo="#f0d7b0", latz="#3f5f9a", latz_d="#2b4475"):
    """Bauer: kariertes Hemd (Flicken an der Schulter) unter einer blauen Latzhose mit Traegern, Knoepfen, Flicken und Tasche."""
    um = F.RUMPF
    _koerper(cr, um, hemd, hemd_d)
    cr.save(); F.pfad(cr, um); cr.clip()
    for x in range(250, 560, 40):
        F.strich(cr, f"M {x} 590 L {x} 990", 9, karo, 0.45)
        F.strich(cr, f"M {x + 20} 590 L {x + 20} 990", 4, hemd_d, 0.6)
    for y in range(610, 990, 40):
        F.strich(cr, f"M 240 {y} L 560 {y}", 9, karo, 0.45)
        F.strich(cr, f"M 240 {y + 20} L 560 {y + 20}", 4, hemd_d, 0.6)
    if not hinten:
        _flicken(cr, 300, 650, 44, 36, "#d9a35a", -8)
    # Latz + Hose
    F.pfad(cr, "M 300 720 L 486 716 L 492 900 L 296 904 Z" if not hinten else "M 240 840 L 560 840 L 560 1000 L 240 1000 Z")
    cr.set_source(_verlauf(246, 546, latz, latz_d)); cr.fill()
    F.pfad(cr, "M 200 880 C 300 896, 480 894, 600 876 L 600 1000 L 200 1000 Z"); cr.set_source(_verlauf(226, 570, latz, latz_d)); cr.fill()
    cr.restore()
    F.strich(cr, "M 300 720 L 296 892 M 486 716 L 492 888", 6)
    F.strich(cr, "M 300 720 L 486 716", 6)
    if not hinten:
        F.strich(cr, "M 330 610 L 312 724 M 456 606 L 474 720", 16, latz_d)                 # Traeger
        F.strich(cr, "M 330 610 L 312 724 M 456 606 L 474 720", 5, "#e7d08a", 0.7)
        for x, y in ((313, 728), (473, 724)):
            cr.arc(x, y, 11, 0, 7); F.farbe(cr, "#d9b26a"); cr.fill_preserve(); F.farbe(cr, TINTE); cr.set_line_width(4); cr.stroke()
        F.flaeche(cr, "M 350 760 L 436 758 L 432 820 L 354 822 Z", latz_d, 5)                # Brusttasche
        _flicken(cr, 448, 850, 48, 40, "#8a6a4a", 6)
        cr.set_dash([6, 5]); F.strich(cr, "M 306 728 L 302 886 M 480 724 L 484 882", 3, "#e7d08a", 0.8); cr.set_dash([])
    F.strich(cr, "M 248 892 C 330 908, 462 908, 542 890", 6)
    F._rumpf_rand(cr)


def kleid_schuerze(cr, hinten=False, f="#b5563f", dunkel="#843a2a", schuerze="#f1ebdc", schuerze_d="#d4cab4", laenge=1270):
    """Baeuerin: terrakotta Kleid (lang), helle Schuerze mit Latz, Bindeband, Tasche, kleiner Stickblume."""
    FM.kleid_kleid(cr, hinten=hinten, f=f, dunkel=dunkel, laenge=laenge, weit=60)
    if hinten:
        F.strich(cr, "M 250 880 C 330 900, 460 900, 540 880", 10, schuerze_d)
        F.flaeche(cr, "M 384 884 C 360 920, 344 960, 350 990 L 372 980 L 384 900 L 396 980 L 418 990 C 424 960, 408 920, 384 884 Z", schuerze, 6)
        return
    F.flaeche(cr, "M 318 700 L 466 698 L 470 880 L 314 882 Z", schuerze, 7)                                       # Latz
    F.flaeche(cr, f"M 300 872 L 484 870 C 500 980, 520 1100, 528 {laenge - 70} C 440 {laenge - 50}, 340 {laenge - 50}, 256 {laenge - 70} "
                  "C 264 1100, 284 980, 300 872 Z", schuerze, 9)
    F.strich(cr, "M 252 878 C 330 892, 460 892, 538 876", 12, schuerze_d)                                          # Bindeband
    F.strich(cr, "M 318 700 L 300 612 M 466 698 L 480 610", 9, schuerze_d)                                       # Halsband
    F.flaeche(cr, "M 350 980 L 430 978 L 428 1050 L 352 1052 Z", schuerze_d, 5)                                    # Tasche
    for k in range(5):
        w = k * 2 * math.pi / 5
        cr.arc(392 + 14 * math.cos(w), 760 + 14 * math.sin(w), 9, 0, 7); F.farbe(cr, "#d9667a"); cr.fill()
    cr.arc(392, 760, 7, 0, 7); F.farbe(cr, "#f2c94c"); cr.fill()
    for x in (330, 392, 454):
        F.strich(cr, f"M {x} 900 C {x - 4} 1000, {x - 6} 1100, {x - 8} {laenge - 80}", 4, schuerze_d, 0.8)


def kleid_kinderkleid(cr, hinten=False, f="#7fb3d5", dunkel="#4f83a8", flicken="#e8b84a", laenge=1190):
    """Maedchen: hellblaues Kleid mit weissem Kragen und gelbem Flicken, Rock bis zum Knie."""
    FM.kleid_kleid(cr, hinten=hinten, f=f, dunkel=dunkel, laenge=laenge, weit=50)
    if hinten:
        return
    F.flaeche(cr, "M 326 604 C 340 640, 376 648, 390 630 C 404 648, 440 640, 458 602 C 420 612, 360 612, 326 604 Z", "#f6f3ee", 6)
    _flicken(cr, 448, 1060, 50, 44, flicken, 10)
    for x, y in ((320, 760), (460, 720), (380, 900), (300, 1000)):
        cr.arc(x, y, 8, 0, 7); F.farbe(cr, "#ffffff", 0.7); cr.fill()


def kleid_bauernjunge(cr, hinten=False, f="#6a9a4a", d="#4a7232", hose="#7a5a3c", hose_d="#5a3f28"):
    """Bauernjunge: gruenes T-Shirt mit Flicken, braune Hose mit Hosentraegern."""
    kleid_shirt(cr, hinten=hinten, f=f, d=d, druck=None, hose=hose, hose_d=hose_d)
    if hinten:
        F.strich(cr, "M 330 610 L 392 760 L 456 606 M 392 760 L 392 900", 12, "#8a3a2a")
        return
    F.strich(cr, "M 324 612 L 318 900 M 460 608 L 466 900", 13, "#8a3a2a")
    F.strich(cr, "M 324 612 L 318 900 M 460 608 L 466 900", 4, "#c46a4a", 0.7)
    _flicken(cr, 400, 760, 50, 44, "#c9a25a", -6)


def kleid_frack(cr, hinten=False, f="#1c1b22", dunkel="#0f0e14", weste="#8a8796", hemd="#f6f3ee"):
    """Butler: schwarzer Frack mit Schoessen (seitlich sichtbar), graue Weste, weisses Hemd, schwarze Fliege."""
    for sg in (-1, 1):                                                        # Frackschoesse seitlich (hinter den Beinen)
        x0 = 384 + sg * 150
        F.flaeche(cr, f"M {x0} 860 C {x0 + sg * 30} 960, {x0 + sg * 34} 1080, {x0 + sg * 20} 1190 L {x0 - sg * 10} 1190 "
                      f"C {x0 - sg * 4} 1080, {x0 - sg * 10} 960, {x0 - sg * 30} 880 Z", f, 10)
    FM._rumpf(cr, f, dunkel)
    if not hinten:
        F.pfad(cr, "M 330 604 L 392 720 L 456 602 Z"); F.farbe(cr, hemd); cr.fill()
        F.pfad(cr, "M 322 650 L 392 760 L 462 648 L 452 860 L 332 862 Z"); cr.set_source(FM._verlauf(320, 466, weste, "#5d5a68")); cr.fill()
        F._knoepfe(cr, 392, (790, 830), "#d9d4dc")
        F.flaeche(cr, "M 356 618 L 388 632 L 356 648 Z M 428 618 L 396 632 L 428 648 Z", "#121118", 4)              # Fliege
        cr.arc(392, 633, 9, 0, 7); F.farbe(cr, "#121118"); cr.fill()
        F.strich(cr, "M 318 602 L 352 700 L 324 712 L 330 880", 6, "#3a3944")
        F.strich(cr, "M 468 598 L 432 700 L 460 712 L 452 880", 6, "#3a3944")
        F.pfad(cr, "M 246 880 L 540 876 L 540 990 L 246 990 Z"); F.farbe(cr, "#1a1920"); cr.fill()
    F._rumpf_rand(cr)


FM.KLEIDER.update({"massanzug": kleid_massanzug, "hoodie_gold": kleid_hoodie_gold, "latzhose": kleid_latzhose,
                   "schuerze": kleid_schuerze, "kinderkleid": kleid_kinderkleid, "bauernjunge": kleid_bauernjunge, "frack": kleid_frack})


class FigurA(FigurK):
    """FigurK + arm01: Kappe verkehrt (Schirm hinter dem Kopf), Kopftuch-Knoten/Haar hinter dem Kopf, Zoepfe (Maedchen),
    barfuss (Fuesse in Hautfarbe), Sneaker mit Akzent, Kurzbart."""

    def _kopf(self, cr, p):
        a = self.a
        art = a.get("haar")
        hinten = p.get("ansicht") == "hinten"
        if art == "kappe_verkehrt":
            kappe_verkehrt_hinter(cr, a)
        elif art == "zopf_schulter":
            kopftuch_zopf_hinter(cr, a)
        elif art == "zoepfe":
            _zoepfe_hinter_kopf(cr, a)
        super()._kopf(cr, p)
        if hinten and art in ("kappe_verkehrt", "strohhut", "zopf_schulter", "zoepfe", "zurueck"):
            f, hell = a.get("haarfarbe", SCHWARZ)
            F._haar_hinten(cr, f, hell)
            {"kappe_verkehrt": lambda: kappe_verkehrt(cr, a, True), "strohhut": lambda: strohhut(cr, a, True),
             "zopf_schulter": lambda: haar_zopf_schulter(cr, a, True)}.get(art, lambda: None)()

    def _bein(self, cr, hu, k, f, fussdx):
        if self.a.get("barfuss"):
            cr.move_to(*hu); cr.line_to(*k); cr.line_to(*f)
            F.farbe(cr, self.a.get("beinfarbe", F.BEIN)); cr.set_line_width(30)
            cr.set_line_cap(cairo.LINE_CAP_ROUND); cr.set_line_join(cairo.LINE_JOIN_ROUND); cr.stroke()
            fx = f[0] + (fussdx or 0) * 0.5
            cr.save(); cr.translate(fx, f[1] + 2); cr.scale(30 + abs(fussdx or 0) * 0.3, 15); cr.arc(0, 0, 1, 0, 7); cr.restore()
            F.farbe(cr, HAUT_FUSS); cr.fill_preserve(); F.farbe(cr, TINTE); cr.set_line_width(5); cr.stroke()
            sg = 1 if (fussdx or 0) >= 0 else -1
            for z in range(3):                                                     # Zehen
                cr.arc(fx + sg * (14 + z * 7), f[1] - 4 + z * 2, 3.5, 0, 7); F.farbe(cr, TINTE, 0.6); cr.fill()
            return
        super()._bein(cr, hu, k, f, fussdx)
        ak = self.a.get("sneaker_akzent")
        if ak and self.a.get("schuhe"):
            fx = f[0] + (fussdx or 0) * 0.55
            sg = 1 if (fussdx or 0) >= 0 else -1
            F.strich(cr, f"M {fx - sg * 20} {f[1] + 6} C {fx - sg * 4} {f[1] - 4}, {fx + sg * 10} {f[1] - 2}, {fx + sg * 22} {f[1] - 8}", 5, ak)
            F.strich(cr, f"M {fx - 32} {f[1] + 14} L {fx + 32} {f[1] + 14}", 5, "#d9d4dc")


# --- Besetzung arm01 ----------------------------------------------------------------------------------------
VATER_R = FigurA("vater_r", haar="zurueck", haarfarbe=("#2b2228", "#7d7480"), schlaefe="#bdb8c2", bart=True, vollbart=True,
                 bartfarbe="#3a2f34", falten=1, kleid=("massanzug", dict()), aermel=("#1f2d55", "#121b38"),
                 beinfarbe="#1a2340", schuhe="#1b1418", uhr="r")
SOHN_R = FigurA("sohn_r", haar="kappe_verkehrt", kappe=("#d8322f", "#9e2020"), haarfarbe=("#5a3a26", "#a47a5a"),
                kleid=("hoodie_gold", dict()), aermel=("#f6f4f1", "#cfc9d6"), beinfarbe="#2c3147", schuhe="#fbfbfb",
                sneaker_akzent="#d8322f")
BAUER = FigurA("bauer", haar="strohhut", haarfarbe=("#6b4a30", "#a8805e"), bart=True, vollbart=True, bartfarbe="#6b4a30", falten=1,
               kleid=("latzhose", dict()), aermel=("#c4473a", "#8e2f27"), beinfarbe="#3f5f9a", schuhe="#5b3a24")
BAEUERIN = FigurA("baeuerin", haar="zopf_schulter", haarfarbe=("#6b4030", "#b08a6a"), tuch=("#3d8a7a", "#2a6356"), rouge=True,
                  kleid=("schuerze", dict()), aermel=("#b5563f", "#843a2a"), beinfarbe="#4a3a3a", schuhe="#5b3a24")
MAEDCHEN = FigurA("maedchen", haar="zoepfe", haarfarbe=BLOND, zopfband="#d8322f", rouge=True, sommersprossen=True,
                  kleid=("kinderkleid", dict()), aermel=("#7fb3d5", "#4f83a8"), beinfarbe="#4b3340", barfuss=True)
BAUERNJUNGE = FigurA("bauernjunge", haar="wuschel", haarfarbe=("#8a5a32", "#c99a68"), sommersprossen=True,
                     kleid=("bauernjunge", dict()), aermel=("#6a9a4a", "#4a7232"), beinfarbe="#7a5a3c", barfuss=True)
BUTLER = FigurA("butler", haar="glatze", bart=True, falten=2, kleid=("frack", dict()), aermel=("#1c1b22", "#0f0e14"),
                beinfarbe="#1c1b22", schuhe="#0f0e14")

HOEHE_M.update({"vater_r": 1.84, "sohn_r": 1.38, "bauer": 1.80, "baeuerin": 1.66, "maedchen": 1.28, "bauernjunge": 1.40, "butler": 1.80})
ALLE.update(VATER_R=VATER_R, SOHN_R=SOHN_R, BAUER=BAUER, BAEUERIN=BAEUERIN, MAEDCHEN=MAEDCHEN, BAUERNJUNGE=BAUERNJUNGE, BUTLER=BUTLER)
# VATER_R     reich, ~45, 1,84 m: zurueckgekaemmtes dunkles Haar, graue Schlaefen, kurzer dunkler Bart, Lachfalten, dunkelblauer Massanzug,
#             weisses Hemd, goldene Krawatte (glaenzt), goldenes Einstecktuch, Goldknoepfe, Golduhr am rechten (Bild-)Handgelenk, schwarze Schuhe.
# SOHN_R      ~10, 1,38 m: rote Cap verkehrt (Schirm hinten), braune Haarbueschel, weisser Hoodie mit Goldkrone, dunkle Jogger, weisse Sneaker (rot).
# BAUER       ~40, 1,80 m: Strohhut, brauner Vollbart, Lachfalten, rot kariertes Hemd mit Flicken, blaue Latzhose (Traeger, Flicken), Stiefel.
# BAEUERIN    1,66 m: lange braune Haare, Zopf ueber der rechten Schulter, gruenes Kopftuch nach hinten gebunden, terrakotta Kleid, Schuerze.
# MAEDCHEN    ~8, 1,28 m: zwei lange blonde Zoepfe (rote Baender), Sommersprossen, hellblaues Kleid mit Flicken, barfuss.
# BAUERNJUNGE ~10, 1,40 m: braune Wuschelhaare, Sommersprossen, gruenes T-Shirt mit Flicken, braune Hose, Hosentraeger, barfuss.
# BUTLER      1,80 m: Glatze mit grauem Haarkranz, grauer Schnurrbart, schwarzer Frack mit Schoessen, graue Weste, Fliege.


# ================================================================== tiere02 (13.12.): MANN + FREUNDIN (Menschen fuer tiere02)
# Neu nur hier (alles oben unveraendert). Kopf/Strich/Masse/bein=1.0 aus dem Kit (Kopf = kit/kopf_code.py).
MANN_HAAR = ("#3b2a24", "#8a6a58")          # dunkelbraun
FREUNDIN_HAAR = ("#7a3a24", "#c98258")      # kastanienbraun


def haar_tolle(cr, a, hinten=False):
    """MANN: kurze Seiten (Fade), oben Volumen nach hinten/rechts gestrichen (Tolle). Haaransatz ueber den Brauen, Gesicht frei."""
    f, hell = a.get("haarfarbe", MANN_HAAR)
    d = ("M 182 396 C 172 320, 192 262, 236 232 C 262 184, 330 160, 404 164 C 476 168, 548 196, 578 252 "
         "C 598 296, 598 350, 588 396 C 574 358, 554 336, 524 330 C 476 318, 428 320, 384 328 "
         "C 334 332, 276 334, 240 346 C 212 358, 192 376, 182 396 Z")
    F.flaeche(cr, d, f, 13)
    for q in ("M 262 300 C 300 236, 380 206, 470 214", "M 300 318 C 340 262, 420 244, 520 262", "M 420 196 C 470 196, 520 214, 552 244",
              "M 250 250 C 290 214, 340 196, 392 192"):
        F.strich(cr, q, 8, hell, 0.8)
    for x0, sg in ((196, 1), (574, -1)):          # kurze Seiten: dunklerer Ansatz
        F.strich(cr, f"M {x0} 380 C {x0 + sg * 4} 350, {x0 + sg * 10} 318, {x0 + sg * 22} 296", 10, "#2a1d19", 0.55)


def _tolle_hinten(cr, a):
    f, hell = a.get("haarfarbe", MANN_HAAR)
    F._haar_hinten(cr, f, hell)
    F.flaeche(cr, "M 214 300 C 240 210, 330 168, 400 168 C 470 168, 540 200, 560 290 C 500 250, 280 250, 214 300 Z", f, 12)
    F.strich(cr, "M 280 240 C 330 206, 420 198, 500 228", 8, hell, 0.7)


def _bartschatten(cr):
    """Dreitagebart (ca. 30): weicher Schatten an Kiefer und Kinn + Stoppeln, Mund bleibt frei."""
    cr.save(); F.kopfpfad(cr); cr.clip()
    F.pfad(cr, "M 222 474 C 232 540, 276 596, 332 616 C 362 626, 414 626, 444 616 C 500 596, 544 540, 556 474 "
               "C 540 506, 512 536, 480 552 C 452 566, 424 572, 390 572 C 354 572, 324 566, 296 552 C 262 534, 236 506, 222 474 Z")
    F.farbe(cr, "#6a4a3e", 0.22); cr.fill()
    F.pfad(cr, "M 352 494 C 370 488, 406 488, 424 494 L 420 502 C 404 498, 372 498, 356 502 Z"); F.farbe(cr, "#6a4a3e", 0.25); cr.fill()
    for k in range(46):
        u = (k * 0.6180339) % 1.0
        x = 250 + 280 * u
        y = 560 + 40 * math.sin(math.pi * u) + ((k * 37) % 11) - 5
        if 300 < x < 480 or y > 540:
            cr.arc(x, y - (0 if 330 < x < 450 else 40 * (1 - math.sin(math.pi * u))), 2.4, 0, 7); F.farbe(cr, "#4a3028", 0.45); cr.fill()
    cr.restore()


def _wellig_hinter_kopf(cr, a):
    """FREUNDIN vorn: lange Haare hinter dem Kopf, fallen seitlich ueber beide Schultern bis auf die Brust (von vorn deutlich sichtbar)."""
    f, hell = a.get("haarfarbe", FREUNDIN_HAAR)
    L = a.get("haarlaenge", 880)
    d = (f"M 200 360 C 150 450, 146 560, 164 650 C 176 720, 154 {L - 80}, 182 {L - 20} C 212 {L + 8}, 270 {L}, 302 {L - 36} "
         f"C 322 {L - 100}, 310 720, 322 640 L 456 640 C 466 720, 456 {L - 100}, 476 {L - 36} C 508 {L}, 566 {L + 8}, 596 {L - 20} "
         f"C 624 {L - 80}, 602 720, 614 650 C 632 560, 628 450, 580 360 Z")
    F.flaeche(cr, d, f, 13)
    for q in (f"M 190 520 C 176 600, 196 660, 180 740 C 172 790, 190 {L - 60}, 206 {L - 20}",
              f"M 250 640 C 240 700, 262 760, 248 {L - 30}", f"M 580 520 C 596 600, 576 660, 592 740 C 600 790, 582 {L - 60}, 566 {L - 20}",
              f"M 520 640 C 530 700, 508 760, 522 {L - 30}"):
        F.strich(cr, q, 8, hell, 0.7)
    for x, sg in ((302, 1), (476, -1)):                    # Wellenspitzen
        F.strich(cr, f"M {x - sg * 10} {L - 60} C {x - sg * 2} {L - 40}, {x - sg * 14} {L - 20}, {x - sg * 30} {L - 14}", 6, TINTE, 0.5)


def haar_lang_wellig(cr, a, hinten=False):
    """FREUNDIN vorn: Mittelscheitel, Haar faellt aussen an den Schlaefen herab (Gesicht und Brauen frei)."""
    f, hell = a.get("haarfarbe", FREUNDIN_HAAR)
    d = ("M 184 470 C 162 300, 262 208, 384 208 C 506 208, 606 300, 584 470 C 574 418, 562 378, 534 350 "
         "C 496 322, 432 312, 388 292 C 348 312, 286 322, 246 350 C 214 378, 196 418, 184 470 Z")
    F.flaeche(cr, d, f, 13)
    F.strich(cr, "M 388 220 L 388 290", 6, TINTE, 0.55)                       # Mittelscheitel
    for q in ("M 370 236 C 320 246, 272 272, 240 312", "M 406 236 C 456 246, 504 272, 536 312", "M 350 270 C 300 290, 250 330, 222 384",
              "M 426 270 C 476 290, 526 330, 554 384"):
        F.strich(cr, q, 7, hell, 0.8)


def _wellig_hinten(cr, a):
    """FREUNDIN Rueckenansicht (hinter dem Kopf gemalt): lange wellige Haare ueber den Ruecken bis zu den Schulterblaettern,
    schmal genug, dass die Arme frei bleiben. Der Hinterkopf selbst: F._haar_hinten (nach dem Kopf)."""
    f, hell = a.get("haarfarbe", FREUNDIN_HAAR)
    L = a.get("haarlaenge", 880) - 40
    F.flaeche(cr, f"M 206 400 C 186 520, 214 640, 240 720 C 252 {L - 60}, 236 {L - 20}, 262 {L} C 300 {L + 16}, 340 {L - 6}, 384 {L + 12} "
                  f"C 428 {L - 6}, 468 {L + 16}, 506 {L} C 532 {L - 20}, 516 {L - 60}, 528 720 C 554 640, 582 520, 562 400 Z", f, 13)
    for q in (f"M 276 600 C 268 680, 286 740, 276 {L - 10}", f"M 384 640 C 392 720, 376 780, 386 {L}", f"M 492 600 C 500 680, 482 740, 492 {L - 10}"):
        F.strich(cr, q, 8, hell, 0.6)


def kleid_strick_f(cr, hinten=False, f="#d77a86", dunkel="#a9535f", hose="#3d5f94", kragen="#f6e6e2"):
    """FREUNDIN: weicher Strickpulli (Zopfmuster) mit hellem Kragen, Jeans."""
    FM.kleid_pulli(cr, hinten=hinten, f=f, dunkel=dunkel, hose=hose, kragen=kragen)
    cr.save(); F.pfad(cr, F.RUMPF); cr.clip()
    for x in (320, 392, 464):
        for y in range(690, 840, 34):
            F.strich(cr, f"M {x - 10} {y} C {x - 10} {y + 14}, {x + 10} {y + 14}, {x + 10} {y + 28}", 4, dunkel, 0.7)
            F.strich(cr, f"M {x + 10} {y} C {x + 10} {y + 14}, {x - 10} {y + 14}, {x - 10} {y + 28}", 4, dunkel, 0.45)
    cr.restore()


FM.KLEIDER["strick_f"] = kleid_strick_f
FM.NEUE_HAARE.update({"tolle": lambda cr, a: haar_tolle(cr, a), "lang_wellig": lambda cr, a: haar_lang_wellig(cr, a)})


class FigurT(FigurA):
    """FigurA + tiere02: Tolle (MANN), lange wellige Haare ueber die Schultern (FREUNDIN), Dreitagebart, Rueckenansicht beider."""

    def _kopf(self, cr, p):
        a = self.a
        art = a.get("haar")
        hinten = p.get("ansicht") == "hinten"
        if art == "lang_wellig":
            (_wellig_hinten if hinten else _wellig_hinter_kopf)(cr, a)
        super()._kopf(cr, p)
        if hinten:
            if art == "tolle":
                _tolle_hinten(cr, a)
            elif art == "lang_wellig":                     # Hinterkopf ganz Haar (lange Haare decken den Nacken), Umriss neu
                f, hell = a.get("haarfarbe", FREUNDIN_HAAR)
                cr.save(); F.kopfpfad(cr); cr.clip()
                cr.rectangle(100, 150, 600, 560); F.farbe(cr, f); cr.fill()
                F.strich(cr, "M 300 300 C 316 380, 312 480, 300 640 M 384 290 C 392 380, 392 500, 384 650 "
                             "M 468 300 C 462 380, 466 480, 474 640", 8, hell, 0.55)
                cr.restore()
                F._poly(cr, F.KOPF_AUSSEN); F._poly(cr, F.KOPF_INNEN)
                cr.set_fill_rule(cairo.FILL_RULE_EVEN_ODD); F.farbe(cr, F.TINTE); cr.fill_preserve()
                cr.set_line_width(1); cr.stroke(); cr.set_fill_rule(cairo.FILL_RULE_WINDING)
            return
        if a.get("stoppel"):
            cr.save(); cr.translate(p.get("kopf_dreh", 0.0) * 34, 0); _bartschatten(cr); cr.restore()


MANN = FigurT("mann", haar="tolle", haarfarbe=MANN_HAAR, stoppel=True,
              kleid=("hoodie_k", dict(f="#2e7d86", dunkel="#1f5a61", hose="#3c5a8a", hose_d="#2a4166")),
              aermel=("#2e7d86", "#1f5a61"), beinfarbe="#3c5a8a", schuhe="#f4f3ef", sneaker_akzent="#e0703a")
FREUNDIN = FigurT("freundin", haar="lang_wellig", haarfarbe=FREUNDIN_HAAR, haarlaenge=880, rouge=True,
                  kleid=("strick_f", dict()), aermel=("#d77a86", "#a9535f"), beinfarbe="#3d5f94", schuhe="#f4f3ef",
                  sneaker_akzent="#d77a86")
HOEHE_M.update({"mann": 1.80, "freundin": 1.68})
ALLE.update(MANN=MANN, FREUNDIN=FREUNDIN)
# MANN      ~30, 1,80 m: dunkelbraune Tolle (kurze Seiten), Dreitagebart, petrolfarbener Hoodie (Kapuze, Baendel, Bauchtasche),
#           Jeans, weisse Turnschuhe mit orangem Streifen.
# FREUNDIN  ~28, 1,68 m: lange kastanienbraune wellige Haare mit Mittelscheitel, ueber beide Schultern bis auf die Brust (Gesicht frei),
#           rosige Wangen, rosa Strickpulli mit Zopfmuster und hellem Kragen, Jeans, weisse Turnschuhe mit rosa Streifen.
