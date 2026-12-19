"""figur_rc.sprites_speer - SPRITE-MODUS fuer den Film SPEER (Original productions/speer02/original/original.mp4, 1080x1920, 30 B/s).
Gleiche Schnittstelle wie sprites.py (Eddie), aber eigene Spec-Daten; die Eddie-Dateien bleiben unveraendert.

    from studio.figur_rc import koerper, figuren, sprites_speer
    fig = koerper.bauen(figuren.SCHMIED)
    sprites_speer.sprite_modus(fig, "schmied")         # film="speer" ist Standard; kopf=, hut=, rumpf= einzeln abschaltbar
    fig.mimik("grinsen")                               # Kit-Name -> alias -> Kopf-Sprite
    sprites_speer.speer_nehmen(koenig, "rot")          # Speer-Sprite (elemente/speer_rot.png) an der Hand

FIG ist die Spec fuer `_sprites/speer/bauen_figuren.py` (Frame/Sekunde, Startpunkt im Kopf, Toleranz, Huttyp, Alias).
Bibliothek: productions/_sprites/speer/figuren/<figur>/{kopf_*.png, hut_*.png, rumpf.png, meta.json}, elemente/*.png, UEBERSICHT.md.
"""
from . import sprites as _spr

FILM = "speer"
VIDEO = "productions/speer02/original/original.mp4"

# kopf: (sekunde, name, (x, y) Startpunkt im Kopf in Original-Pixeln, huttyp|None)
#   huttyp: "krone" (Hut wird extra ausgeschnitten, Kappe unter der Krone ergaenzt), "muetze", "kapuze", None
# hut / rumpf: Sekunde der besten Einzelansicht, rumpf_box = (x, y, b, h) Rechteck fuer den Rumpf (GrabCut)
FIG = {
    "koenig_rot": dict(
        kopf=[(0.3, "grinsen_augen", (185, 880), "krone"), (1.2, "lachen_zu", (233, 800), "krone"),
              (2.3, "schmunzeln", (394, 790), "krone"), (6.2, "wuetend", (265, 880), "krone"),
              (17.0, "streng_klein", (250, 867), "krone"), (25.5, "zelt_gross", (880, 880), "krone"),
              (41.5, "schwitzt", (190, 967), "krone")],
        hut=("krone", 1.2), rumpf=(1.2, "lachen_zu"), rumpf_extra={},
        # langer Mantel bis zum Saum: (Sekunde, Kopfname, Rechteck x,y,b,h, sicher_vorn, sicher_hinten)
        rumpf_box=dict(rumpf_lang=(1.2, "lachen_zu", (80, 900, 280, 470), [(170, 1000, 100, 300)], [(345, 880, 90, 500), (0, 880, 70, 500)])),
        alias=dict(ruhe="lachen_zu", stur="schmunzeln", grinsen="grinsen_augen", cool="schmunzeln", wuetend="wuetend",
                   ernst="wuetend", schweiss="schwitzt", schock="grinsen_augen", lachen="lachen_zu")),
    "koenig_tuerkis": dict(
        kopf=[(3.5, "ruhig_zu", (800, 758), "krone"), (5.0, "ernst", (812, 817), "krone"),
              (42.5, "schwitzt", (590, 930), "krone"), (17.0, "ernst_klein", (833, 867), "krone"),
              (21.0, "ernst_klein2", (762, 900), "krone")],
        hut=("krone", 42.5), rumpf=None, rumpf_extra=dict(rumpf_mit_schild=(42.5, "schwitzt")),
        alias=dict(ruhe="ruhig_zu", stur="ernst", grinsen="ruhig_zu", cool="ruhig_zu", wuetend="ernst", ernst="ernst",
                   schweiss="schwitzt", schock="schwitzt")),
    "schmied": dict(
        kopf=[(0.3, "grinsen", (550, 875), None), (1.2, "schnurrbart_streng", (650, 800), None),
              (2.3, "staunen_schweiss", (748, 733), None), (3.5, "streng", (375, 750), None),
              (5.0, "schweiss_zaehne", (487, 817), None), (6.2, "zufrieden", (565, 850), None),
              (39.5, "lachen_zu", (358, 742), None), (40.5, "cool", (478, 783), None), (44.5, "zwinkern", (890, 958), None),
              (28.5, "muetze_staunen", (545, 958), "muetze"), (30.0, "muetze_streng", (540, 942), "muetze"),
              (31.5, "muetze_zaehne", (475, 983), "muetze"), (32.5, "muetze_grinsen", (545, 958), "muetze")],
        hut=("muetze", 30.0), rumpf=(0.3, "grinsen"), rumpf_extra=dict(rumpf_nacht=(30.0, "muetze_streng")),
        alias=dict(ruhe="streng", stur="streng", grinsen="grinsen", cool="cool", schock="staunen_schweiss", staunen="staunen_schweiss",
                   schweiss="schweiss_zaehne", lachen="lachen_zu", zwinkern="zwinkern")),
    "schreiber": dict(
        kopf=[(7.5, "muede", (875, 950), None), (8.5, "muede_blick", (812, 933), None)],
        hut=None, rumpf=None, alias=dict(ruhe="muede", stur="muede", cool="muede_blick")),
    "bote_rot": dict(
        kopf=[(28.5, "sorge", (258, 958), "kapuze"), (30.0, "skeptisch", (215, 950), "kapuze"),
              (31.5, "staunen", (167, 950), "kapuze"), (32.5, "skeptisch2", (178, 962), "kapuze")],
        hut=None, rumpf=None, alias=dict(ruhe="sorge", stur="skeptisch", schock="staunen", staunen="staunen")),
    "bote_tuerkis": dict(
        kopf=[(28.5, "sorge", (812, 958), "kapuze"), (30.0, "skeptisch", (857, 967), "kapuze"),
              (31.5, "staunen", (875, 963), "kapuze"), (32.5, "skeptisch2", (912, 967), "kapuze")],
        hut=None, rumpf=None, alias=dict(ruhe="sorge", stur="skeptisch", schock="staunen", staunen="staunen")),
}


RUMPF_STANDARD = {"koenig_rot": "rumpf_lang", "schmied": "rumpf"}      # welcher Rumpf-Eintrag der meta.json benutzt wird (sonst "rumpf")


def sprite_modus(fig, figur, film=FILM, rumpf_key=None, **kw):
    """Wie sprites.sprite_modus, Standard-Bibliothek ist `speer`. rumpf_key: Eintrag in meta.json ("rumpf", "rumpf_lang", "rumpf_nacht",
    "rumpf_mit_schild"). Nacht-Schmied: rumpf_key="rumpf_nacht", Koepfe mit "muetze_*". Gibt dict der Karten zurueck."""
    key = rumpf_key or RUMPF_STANDARD.get(figur)
    if not key or key == "rumpf":
        return _spr.sprite_modus(fig, figur, film=film, **kw)
    orig = _spr.lade_meta

    def lm(f, fl="eddie"):
        m, d = orig(f, fl)
        m = dict(m)
        if key in m: m["rumpf"] = m[key]
        return m, d
    _spr.lade_meta = lm
    try:
        return _spr.sprite_modus(fig, figur, film=film, **kw)
    finally:
        _spr.lade_meta = orig


def hut_weg(fig):
    """Versteckt den nachgebauten Hut/die Muetze (Knochen head) ohne Sprite-Hut: fuer Tag-Schmied ohne Schlafmuetze (kopf-Sprites ohne 'muetze_')."""
    for ob in fig.teile:
        if getattr(ob, "parent_bone", "") == "head" and not ob.name.startswith("SPR"):
            ob.hide_render = True; ob.hide_viewport = True


def speer_gegenstand(fig, griff_rel=0.57, film=FILM, koenig="koenig_rot"):
    """Speer-Sprite (elemente/speer_rot.png) als flache Karte fuer fig.halte(...): Schaft = +Z, Spitze oben, Karte blickt nach -Y,
    Ursprung = Griffpunkt (griff_rel = Abstand Spitze->Griff / Laenge). Hand: fig.hand_ziel(seite, pos, finger=(1,0,0), handflaeche=(0,-1,0))
    haelt den Schaft senkrecht. Gibt (gegenstand_dict, laenge_m) zurueck."""
    import json
    from ..bl_utils import mesh_object
    el = json.loads((_spr.SPR / film / "elemente_meta.json").read_text(encoding="utf8"))["speer_rot"]
    meta, _ = _spr.lade_meta(koenig, film)
    ref = meta["kopf"][0]
    s = (fig.kopf_r * fig.kopf_x + 0.006) / (ref["r"] + ref["t"] * 0.5)
    w, h = el["breite"] * s, el["hoehe"] * s
    z1, z0 = griff_rel * h, -(1 - griff_rel) * h
    ob = mesh_object(f"ACC_{fig.id}_speer", [(-w / 2, 0, z0), (w / 2, 0, z0), (w / 2, 0, z1), (-w / 2, 0, z1)], [(0, 1, 2, 3)], fig.coll,
                     mats=[_spr._material(_spr.SPR / film / "elemente" / el["datei"])])
    uv = ob.data.uv_layers.new(name="UV")
    for lp, (u, t) in zip(ob.data.loops, [(0, 0), (1, 0), (1, 1), (0, 1)]):
        uv.data[lp.index].uv = (u, t)
    try: ob.visible_shadow = False
    except Exception: pass
    fig.teile.append(ob)
    return {"objekte": [ob], "wurzel": ob, "griff": {"radius": 0.028, "mitte": (0, 0, 0), "achse": (0, 0, -1), "lauf": (1, 0, 0)}}, h
