"""figur_rc.sprites_teleport - SPRITE-MODUS fuer die Figuren aus TELEPORT (Original teleport02/original/original.mp4, Ali.Clips).
Gleiche Schnittstelle wie sprites.py (Eddie), aber eigene Spec-Daten; die Eddie-Dateien bleiben unveraendert.
Bibliothek: productions/_sprites/teleport/figuren/<figur>/ (kopf_<ausdruck>.png, hut.png = Haar/Kappe, rumpf.png, meta.json), Bauskript bauen_figuren.py.

    from studio.figur_rc import koerper, figuren, sprites_teleport as st
    fig = koerper.bauen(st.SPEC["protagonist"])            # Skelett, Arme, Haende, Beine wie immer (Kit-Spec REISENDER)
    st.sprite_modus(fig, "teleport")                       # = sprite_modus(fig, "protagonist", film="teleport")
    st.sprite_modus(fig2, "typ_hoodie")                    # Figurenname direkt
    fig.mimik("stur")                                      # Kit-Namen werden ueber alias auf die Sprite-Ausdruecke abgebildet
Braucht bpy (nur beim Aufruf; Spec-Daten und FIGUREN lassen sich auch ohne bpy lesen).
"""
import json
from pathlib import Path

BIB = Path(__file__).resolve().parents[3] / "productions" / "_sprites" / "teleport" / "figuren"
FILM = "teleport"

# Figurenname der Bibliothek -> Kit-Spec (Name in figuren.ALLE) und Hinweise
FIGUREN = {
    "protagonist":    dict(kit="reisender",      rolle="Protagonist (eckiges braunes Haar, lila Pullover, Ausweis)", standard_mimik="neutral"),
    "kopie":          dict(kit="reisender",      rolle="Kopie des Protagonisten (gleiches Aussehen, Szene 'Echt?')", standard_mimik="halblid"),
    "typ_hoodie":     dict(kit="blaue_kappe",    rolle="Typ mit gruenem Hoodie und blauer Kappe (Anfang)",           standard_mimik="froh"),
    "oma":            dict(kit="oma",            rolle="Oma in Rosa (Haar/Dutt nur grob, siehe LUECKEN)",           standard_mimik="froh_zu"),
    "reisender_gelb": dict(kit="gelbe_kappe",    rolle="Passant mit gelber Kappe, tuerkisem Oberteil",              standard_mimik="neutral"),
    "sushi_gast":     dict(kit="gelbe_kappe",    rolle="Sushi-Gast mit blauer Bommelmuetze, gelber Jacke (Kit: gelbe_kappe + Muetze)", standard_mimik="froh_zu"),
}

# Kit-Spec je Figur (Rumpf wird im Sprite-Modus ersetzt; Masse/Beine/Arme bleiben Geometrie). Farben nur fuer Haende/Beine/Reste.
SPEC = {
    "protagonist":    dict(kit="reisender", id="tp_protagonist", kopf_r=0.26, rumpf_farbe="#8F6FE0"),
    "kopie":          dict(kit="reisender", id="tp_kopie",       kopf_r=0.26, rumpf_farbe="#8F6FE0"),
    "typ_hoodie":     dict(kit="blaue_kappe", id="tp_hoodie",    kopf_r=0.25),
    "oma":            dict(kit="oma", id="tp_oma",               kopf_r=0.26),
    "reisender_gelb": dict(kit="gelbe_kappe", id="tp_gelb",      kopf_r=0.25),
    "sushi_gast":     dict(kit="gelbe_kappe", id="tp_sushi",     kopf_r=0.25, rumpf_farbe="#E8B82A"),
}


def kit_spec(figur):
    """Fertiges Kit-Spec-Dict (fuer koerper.bauen) zur Bibliotheksfigur."""
    from . import figuren
    s = dict(SPEC[figur]); kit = s.pop("kit")
    return {**figuren.ALLE[kit], **s}


def meta(figur):
    return json.loads((BIB / figur / "meta.json").read_text(encoding="utf8"))


def ausdruecke(figur):
    return [k["name"] for k in meta(figur)["kopf"]]


def sprite_modus(fig, figur="protagonist", film=FILM, kopf=True, hut=True, rumpf=True, ausdruck=None):
    """Wie sprites.sprite_modus, Standard-Film 'teleport'. sprite_modus(fig, "teleport") baut den Protagonisten
    (Film-Name als 2. Argument wird erkannt); sonst Figurenname aus FIGUREN."""
    from . import sprites
    if figur == "teleport": figur = "protagonist"
    if figur not in FIGUREN: raise KeyError(f"unbekannte Teleport-Figur: {figur} (vorhanden: {sorted(FIGUREN)})")
    res = sprites.sprite_modus(fig, figur, film=film, kopf=kopf, hut=hut, rumpf=rumpf,
                               ausdruck=ausdruck or FIGUREN[figur]["standard_mimik"])
    _karten_keys(fig, res, meta(figur), ausdruck or FIGUREN[figur]["standard_mimik"])
    return res


def _karten_keys(fig, res, m, start):
    """Mimik-Wechsel ueber Keyframes statt Treiber. Die Karten-Treiber aus sprites.py ('v != i' am Wert face["mimik"]) liefern im Blender-Hintergrundlauf
    (-b --factory-startup, Python-Autoexec aus) nie einen anderen Wert als Index 0: der Ausdruck wechselt nicht (auch bei Eddie, gemessen 02.12.).
    Hier: Treiber entfernen, hide_render/hide_viewport je Karte keyen (CONSTANT). fig.mimik(name, frame=None) -> statisch fuer die ganze Zeitleiste."""
    karten = res["kopf"]
    if not karten or getattr(fig, "_mimik_keys", False): return   # sprites.py keyt seit 02.12. selbst
    alias = dict(m.get("alias", {}))
    for ob in karten.values():
        for prop in ("hide_render", "hide_viewport"):
            try: ob.driver_remove(prop)
            except Exception: pass
    basis = fig.mimik

    def setzen(name, frame):
        for n, ob in karten.items():
            for prop in ("hide_render", "hide_viewport"):
                setattr(ob, prop, n != name)
                if frame is not None: ob.keyframe_insert(prop, frame=frame)
            if frame is not None and ob.animation_data and ob.animation_data.action:
                for fc in _fcurves(ob.animation_data.action):
                    if fc.data_path in ("hide_render", "hide_viewport"):
                        for kp in fc.keyframe_points: kp.interpolation = "CONSTANT"

    def mimik(name, frame=None):
        if name not in karten: name = alias.get(name, fig.mimik_namen[0])
        try: basis(name, frame)
        except Exception: pass
        if frame is None:                                  # statisch: alte Keys der Karten loeschen, ein Key bei Bild 1
            for ob in karten.values():
                if ob.animation_data and ob.animation_data.action:
                    for fc in list(_fcurves(ob.animation_data.action)):
                        if fc.data_path in ("hide_render", "hide_viewport"): ob.animation_data.action.fcurves.remove(fc) if hasattr(ob.animation_data.action, "fcurves") else None
            setzen(name, 1)
        else:
            setzen(name, frame)
    fig.mimik = mimik
    mimik(start if start in karten else next(iter(karten)))


def _fcurves(action):
    """fcurves einer Action (Blender 5.x: ueber Slots/Layers/Strips/Channelbags, aelter: action.fcurves)."""
    if hasattr(action, "fcurves"):
        return list(action.fcurves)
    out = []
    for layer in getattr(action, "layers", []):
        for strip in layer.strips:
            for cb in getattr(strip, "channelbags", []): out += list(cb.fcurves)
    return out
