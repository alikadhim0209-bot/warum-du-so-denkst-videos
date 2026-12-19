"""figur_rc.sprites_rubbel - Sprite-Spec fuer den Film rubbel02 (Vault Buster). Gleiche Schnittstelle wie sprites.py:

    from studio.figur_rc import koerper, figuren, sprites_rubbel
    fig = koerper.bauen(figuren.ANGESTELLTER)
    sprites_rubbel.sprite_modus(fig, "held")        # oder sprite_modus(fig, "rubbel")  == Held (Standardfigur des Films)
    fig.mimik("ernst")                              # Namen in SPEC[...]["mimik"] (alias in meta.json)
    karton = sprites_rubbel.karton(fig)             # Pappkarton "Desk Stuff" mit Griff; fig.halte("L", karton)

Bibliothek: productions/_sprites/rubbel/{figuren,elemente}; sprites.py bleibt unveraendert (benutzt nur film="rubbel").
"""
from . import sprites as _s

FILM = "rubbel"
# figur -> Beschreibung; 'koerper' = passende Skelett-Spec in figuren.ALLE (Kopfradius/Beine), 'rumpf_sprite' ob ein Rumpf-Sprite existiert.
SPEC = {
    "held":           dict(koerper="angestellter", rumpf_sprite=True,  haare=True,  mimik="ernst smirk froh froh_zu zwinkern zwinkern_grins grinsen_augen zaehne schweiss sorge_augen schnurr_a streng_lid skeptisch laecheln laechelnd schmunzeln smirk_tel smirk_tel2 ernst_laden ernst_tisch ernst_box grinsen_augen_laden"),
    "callcenter":     dict(koerper="hotline",      rumpf_sprite=True,  haare=True,  mimik="offen grinsen ruhe oh skeptisch muede lid pfeifen schweiss streng streng_b blick_seite blick_seite_b gerade", hinweis="'haare' = Haare + Kopfhoerer (Ohrmuschel, Buegel)"),
    "lotterie_frau":  dict(koerper="kassiererin",  rumpf_sprite=True,  haare=True,  mimik="ernst ernst_b genervt regal streng"),
    "wachmann":       dict(koerper="polizist",     rumpf_sprite=True,  haare=True,  mimik="schock", hinweis="'haare' = Muetze; kleiner/abgeschnittener Kopf, nur ein Ausdruck"),
    "verkaeufer":     dict(koerper="kassiererin",  rumpf_sprite=True,  haare=True,  mimik="ruhig", hinweis="roter Pulli, Dutt; nur ein Ausdruck"),
    "fabrikarbeiter": dict(koerper="tester",       rumpf_sprite=False, haare=True,  mimik="konzentriert", hinweis="'haare' = gelber Bauhelm; Rumpf (orange Weste) fehlt"),
    "kunde":          dict(koerper="gelbe_kappe",  rumpf_sprite=False, haare=True,  mimik="gelangweilt", hinweis="blonder Dutt; Kopf am Bildrand abgeschnitten; Rumpf fehlt"),
}
ELEMENTE = ["props_rubbellos", "props_karton_desk_stuff", "props_scheck", "props_stift", "props_lotterieautomat"]


def sprite_modus(fig, figur="held", film=FILM, **kw):
    """Wie sprites.sprite_modus, aber Standardfilm 'rubbel'. figur='rubbel' (oder None) = Held."""
    if figur in (None, "rubbel"):
        figur = "held"
    return _s.sprite_modus(fig, figur, film=film, **kw)


def lade_meta(figur="held"):
    return _s.lade_meta(figur, FILM)


def karton(fig, breite=0.46, name="karton"):
    """Pappkarton 'Desk Stuff' (Sprite-Bildebene props_karton_desk_stuff.png) mit Griff an der Unterkante. Rueckgabe wie requisit.handy():
    fig.halte('L', karton(fig)). Die rechte Hand folgt per fig.hand_ziel('R', ...) an die rechte Unterkante."""
    import bpy
    from ..bl_utils import mesh_object
    pfad = _s.SPR / FILM / "elemente" / "props_karton_desk_stuff.png"
    img = bpy.data.images.load(str(pfad), check_existing=True)
    h = breite * img.size[1] / img.size[0]
    v = [(-breite / 2, 0, -h / 2), (breite / 2, 0, -h / 2), (breite / 2, 0, h / 2), (-breite / 2, 0, h / 2)]
    ob = mesh_object(f"ACC_{fig.id}_{name}", v, [(0, 1, 2, 3)], fig.coll, mats=[_s._material(pfad)])
    uv = ob.data.uv_layers.new(name="UV")
    for lp, (u, w) in zip(ob.data.loops, [(0, 0), (1, 0), (1, 1), (0, 1)]):
        uv.data[lp.index].uv = (u, w)
    try: ob.visible_shadow = False
    except Exception: pass
    fig.teile.append(ob)
    return {"objekte": [ob], "wurzel": ob, "breite": breite, "hoehe": h,
            "griff": {"radius": 0.012, "mitte": (-breite * 0.32, 0, -h * 0.40), "achse": (1, 0, 0), "lauf": (0, 0, -1)}}
