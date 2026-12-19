"""figur_rc.sprites_zahlen - Sprite-Bibliothek des Films 'zahlen' (Desert State Bank): Spec-Daten + Sprite-Modus. Gleiche Schnittstelle wie bei Eddie.

    from studio.figur_rc import koerper, figuren, sprites_zahlen as sz
    b = koerper.bauen(figuren.KASSIERER); sz.sprite_modus(b)                  # Figur wird ueber fig.id gefunden (kassierer -> betrueger)
    p = koerper.bauen(figuren.PRUEFERIN); sz.sprite_modus(p, "prueferin")     # oder mit Bibliotheksnamen
    sz.sprite_modus(b, "zahlen")                                              # 'zahlen' als 2. Argument = Film, Figur kommt aus fig.id
    b.mimik("schock")                                                         # Kit-Namen laufen ueber 'alias' in meta.json
    lupe = sz.lupe(p); p.halte("R", lupe)                                     # Lupe (Geometrie, Griff-Radius 0.016) in die Hand

Bibliothek: productions/_sprites/zahlen/figuren/<figur>/ (kopf_*.png, hut.png = Haare/Muetze, rumpf.png, meta.json), Elemente in .../elemente/.
Die Ankerpunkte stehen in meta.json ("anker", in Sprite-Pixeln relativ zum Kopfmittelpunkt des Bezugsbildes, "m_pro_px" = Meter je Pixel).
Diese Datei aendert NICHTS an sprites.py (Eddie): sie ruft sprites.sprite_modus(..., film='zahlen') nur auf (sprites.py ist allgemein).
"""
from pathlib import Path

FILM = "zahlen"
SPR = Path(__file__).resolve().parents[3] / "productions" / "_sprites" / FILM

# Kit-Figur (figuren.py, fig.id) -> Bibliotheksordner
ZU_BIB = dict(kassierer="betrueger", prueferin="prueferin", polizist="polizist", gefangener="haeftling")

# Spec je Bibliotheksfigur: Kopfradius in m (aus figuren.py), Alias Kit-Mimik -> Sprite-Ausdruck, Rumpf-/Hut-Art
SPEC = dict(
    betrueger=dict(
        name="Betrueger (Mann im gelben Sakko, Krawatte)", kit="kassierer", kopf_r_m=0.27, rumpf_h_m=0.50,
        hut_art="haare", rumpf_quelle=516,
        alias=dict(ruhe="smirk_links", stur="skeptisch_kinn", cool="smirk_links", grinsen="grinsen_zahn", laecheln="laecheln", schock="schock_schweiss",
                   zittern="sorge_mund", schweiss="skeptisch_schweiss", wuetend="grimmig_schweiss", staunen="brille_staunen", ringaugen="ringaugen_grinsen",
                   traurig="traurig_ruhig", zaehne="zaehne_ringe", sorge="warm_sorge_ringe", blick="grimmig_blick"),
    ),
    prueferin=dict(
        name="Pruefer (Dutt, runde Brille, lila Blazer)", kit="prueferin", kopf_r_m=0.26, rumpf_h_m=0.48,
        hut_art="haare", rumpf_quelle=1104,
        alias=dict(ruhe="ruhe_klein", stur="ernst_nah", ernst="ernst_nah", grinsen="laecheln_nah", laecheln="laecheln_nah", schmunzeln="gitter_schmunzeln",
                   lid="brille_lid", zweifel="gitter_lid", lacht="lacht_nah", blick="sieht_dich_an", seite="laecheln_seite"),
    ),
    polizist=dict(
        name="Polizist (blaue Muetze mit Stern)", kit="polizist", kopf_r_m=0.26, rumpf_h_m=0.50, hut_art="muetze", rumpf_quelle=None,
        alias=dict(ruhe="streng", stur="streng", streng="streng", ernst="streng_b", cool="streng_b"),
    ),
    haeftling=dict(
        name="Haeftling (orangener Overall)", kit="gefangener", kopf_r_m=0.25, rumpf_h_m=0.46, hut_art=None, rumpf_quelle=None,
        alias=dict(schweiss="lupenbild_a", sorge="lupenbild_a", zittern="lupenbild_a", schock="lupenbild_b", ruhe="lupenbild_c"),
    ),
)


def bib_name(fig_oder_id):
    i = getattr(fig_oder_id, "id", fig_oder_id)
    return ZU_BIB.get(i, i)


def sprite_modus(fig, figur=None, film=FILM, **kw):
    """Wie sprites.sprite_modus, Standardfilm 'zahlen'. figur=None oder figur=='zahlen' -> Bibliotheksfigur aus fig.id. kw: kopf=, hut=, rumpf=, ausdruck=."""
    from . import sprites
    if figur in (None, "zahlen"):
        figur = bib_name(fig)
    meta, _ = sprites.lade_meta(figur, film)
    if not meta.get("hut"): kw.setdefault("hut", False)       # Polizist: Muetze geht, Haeftling: kein Hut
    if not meta.get("rumpf"): kw.setdefault("rumpf", False)   # kein Rumpf-Sprite (Polizist, Haeftling): Kit-Rumpf bleibt
    return sprites.sprite_modus(fig, figur, film, **kw)


def lupe(fig, groesse=1.0, name="lupe"):
    """Lupe als Gegenstand (Holzgriff Achse Z, Messingring oben, Glas offen). Griff-Radius 0.016. Mit fig.halte(seite, lupe) in die Hand."""
    import math
    from . import requisit as rq, material as mt
    from ..bl_utils import tube_data
    s = groesse
    teile = []
    teile.append((*rq.zyl((0, 0, -0.13 * s), (0, 0, 0.12 * s), 0.016 * s, 12), 0))             # Holzgriff
    teile.append((*rq.kappe((0, 0, -0.135 * s), 0.018 * s, 8), 0))                              # Endkappe
    teile.append((*rq.zyl((0, 0, 0.12 * s), (0, 0, 0.17 * s), 0.021 * s, 12), 1))              # Messingkragen
    cz, R = 0.17 * s + 0.15 * s, 0.15 * s
    ring = [(0, R * math.cos(2 * math.pi * i / 28), cz + R * math.sin(2 * math.pi * i / 28)) for i in range(29)]   # Ring in der YZ-Ebene: mit finger=(+-1,0,0) schaut das Glas zur Kamera
    teile.append((*tube_data(ring, 0.014 * s, 8)[:2], 1))                                       # Linsenring (Messing)
    teile.append((*rq.zyl((0, 0, 0.17 * s), (0, 0, cz - R * 0.96), 0.012 * s, 8), 1))          # Steg zum Ring
    ob = rq._objekt(f"ACC_{fig.id}_{name}", teile, [mt.farbe("#B7782F"), mt.farbe("#E0A93A")], fig.coll, umriss=0.006)
    fig.teile.append(ob)
    return {"objekte": [ob], "wurzel": ob, "griff": {"radius": 0.016 * s, "mitte": (0, 0, 0), "achse": (0, 0, 1), "lauf": (0, 1, 0)},
            "linse_mitte": (0, 0, cz), "linse_r": R}
