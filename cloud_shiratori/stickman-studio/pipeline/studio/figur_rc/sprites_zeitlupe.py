"""figur_rc.sprites_zeitlupe - SPRITE-MODUS fuer FILM zeitlupe (Quelle productions/zeitlupe02/original/original.mp4).
Gleiche Schnittstelle wie sprites.py, Daten aus productions/_sprites/zeitlupe/ (die Eddie-Dateien bleiben unveraendert).

    from studio.figur_rc import koerper, sprites_zeitlupe as sz
    f = koerper.bauen(sz.FORSCHER);  sz.sprite_modus(f, "zeitlupe")        # Figur = f.id ("forscher"), Film "zeitlupe"
    p = koerper.bauen(sz.PROBAND);   sz.sprite_modus(p, "zeitlupe")
    sz.sprite_modus(p, "proband", film="zeitlupe")                         # gleichwertig, Figurordner explizit
    sz.armband(p, "L")                                                     # CHRONO-2 am Handgelenk (Bildebene am hand-Knochen)
    p.mimik("grit_schweiss")                                               # Kopf-Sprite (harter Wechsel); Kit-Namen ueber alias
Figurordner: forscher, proband, proband_b, proband_lila, proband_gruen, ueberlebende_{ray,headband,mo,deb,gelb}, gehirn, neuron
(gehirn/neuron: Koepfe sind komplette Einzelobjekte; kein Rumpf). Elemente: productions/_sprites/zeitlupe/elemente/*.png + meta.json.
"""
import json
from pathlib import Path

from . import sprites as _s

FILM = "zeitlupe"
SPR = _s.SPR

# ---- Specs (Koerper-Skelett; Kopf/Rumpf werden durch Sprites ersetzt, Arme/Beine/Haende bleiben Geometrie)
FORSCHER = dict(id="forscher", name="Forscher Dr. K", kopf_r=0.27, rumpf_h=0.50, rumpf_rb=0.205, rumpf_rt=0.175, bein=1.15,
                rumpf_farbe="#F4F4F6", haut="#FBF3E4", hand=dict(stil="haut", groesse=0.85))
PROBAND = dict(id="proband", name="Proband (orange Weste)", kopf_r=0.27, rumpf_h=0.50, rumpf_rb=0.20, rumpf_rt=0.19, bein=1.15,
               rumpf_farbe="#F29A1F", haut="#FBF3E4", hand=dict(stil="haut", groesse=0.85))
PROBAND_B = dict(PROBAND, id="proband_b", name="Proband B (Aufstellung)", rumpf_farbe="#F2A93B")
PROBAND_LILA = dict(PROBAND, id="proband_lila", name="Proband C", rumpf_farbe="#7A4FB0")
PROBAND_GRUEN = dict(PROBAND, id="proband_gruen", name="Proband D", rumpf_farbe="#4E9A5A")
ALLE = dict(forscher=FORSCHER, proband=PROBAND, proband_b=PROBAND_B, proband_lila=PROBAND_LILA, proband_gruen=PROBAND_GRUEN)


def lade_meta(figur, film=FILM):
    return _s.lade_meta(figur, film)


def sprite_modus(fig, figur=None, film=FILM, **kw):
    """sprite_modus(fig, "zeitlupe")  -> Film zeitlupe, Figurordner = fig.id.   sprite_modus(fig, "proband", film="zeitlupe") explizit.
    Weitere Argumente wie sprites.sprite_modus (kopf=, hut=, rumpf=, ausdruck=)."""
    if figur in (None, "zeitlupe"):
        figur, film = fig.id, FILM
    return _s.sprite_modus(fig, figur, film=film, **kw)


def element_meta():
    return json.loads((SPR / FILM / "elemente" / "meta.json").read_text(encoding="utf8"))


def element_karte(fig, name, bone, hoehe_m, x=0.0, z=0.0, y=-0.03):
    """Element-Sprite (z.B. 'chrono2_geraet', 'stoppuhr') als Bildebene an einem Knochen. hoehe_m = Hoehe der Ebene in Metern."""
    m = element_meta()[name]
    w, h = m["breite"], m["hoehe"]
    s = hoehe_m / h
    ob = _s._karte(f"ELEM_{fig.id}_{name}", fig.coll, fig.rig, bone, SPR / FILM / "elemente" / m["datei"],
                   x - w * s / 2, x + w * s / 2, z - h * s / 2, z + h * s / 2, y)
    fig.teile.append(ob)
    return ob


def armband(fig, seite="L", hoehe_m=0.16):
    """CHRONO-2 am Handgelenk: Bildebene am Knochen arm_lower.<seite> (Rig-Raum im Ruhezustand, folgt dem Unterarm)."""
    F = fig.F
    sg = 1 if seite == "L" else -1
    x = sg * (F["schulter_x"] + 0.045)
    z = fig.z1 - 0.10 - F["arm_laenge"] * 0.93
    return element_karte(fig, "chrono2_geraet", f"arm_lower.{seite}", hoehe_m, x=x, z=z, y=-0.04)
