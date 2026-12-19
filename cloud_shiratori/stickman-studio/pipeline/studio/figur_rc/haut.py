"""figur_rc.haut - "RC-Haut": Material/Shading mit Raumwirkung und organische Kopfform. Braucht bpy.

Warum: Die Originalfiguren sind nicht reinweiss, sondern Creme/Pfirsich (warm) bzw. Weiss mit kuehlem Grau-Lavendel (Mittag)
mit weichem Verlauf: Lichtseite hell, Schattenseite kuehl/warm getoent, Rand dunkler (Kugel), Unterseite/Kinn dunkler,
Schatten unter Hutkrempe, rosa Wangen, Glanzlicht, feine Koernung. Der Kopf ist keine Kreisscheibe, sondern leicht
eifoermig/wellig (handgezeichnet), die Kontur zittert in der Staerke.

Wahl per Parameter (Standard AN):
    haut.STANDARD = dict(shading=True, kopfform=True)      # Modul-Standard (vor dem Bauen aendern)
    koerper.bauen({**figuren.EDDIE, "rc_haut": False})      # alt: plump weisses Toon-Material
    koerper.bauen({**figuren.EDDIE, "kopf_organisch": 0})   # alt: perfekte Ellipse; Zahl = Staerke (1.0 normal, 2.0 stark)

Ablauf: koerper.bauen() ruft am Ende auf_figur(fig) auf (nach licht.anwenden bauen!). Preset-Wechsel nach dem Bauen:
    haut.preset_setzen()     # Farben aller RC-Materialien an scene["rc_licht"] anpassen (licht.haut_anpassen tut das ebenfalls)
Einstellungen (Staerken) einer Figur ändern: haut.auf_figur(fig, kugel=0.6, wange=0.3, korn=0.05, glanz=0.1)
"""
import math
import random
import zlib

import bpy
from mathutils import Vector

from ..bl_utils import hex_rgba
from .. import materials as _m

STANDARD = dict(shading=True, kopfform=True)

# Farben je Licht-Preset (aus Messung der Originale, siehe README): Hell = Lichtseite, Mitte, Schatten, Rand, Wange
HAUT_FARBEN = {
    "mittag":         dict(hell="#FFFDF9", mitte="#FAF6F1", schatten="#DDD9E6", rand="#BDB9D3", wange="#F7C3BE", bereich=(0.02, 0.50, 0.40, 0.95)),
    "goldene_stunde": dict(hell="#FFF0D2", mitte="#FFDFB6", schatten="#E3B392", rand="#BE8870", wange="#F4A08A", bereich=(0.0, 0.28, 0.30, 0.75)),
    "innen_warm":     dict(hell="#FFE8CE", mitte="#FBD6BA", schatten="#E2A894", rand="#C58B7F", wange="#F29C90", bereich=(0.0, 0.28, 0.30, 0.75)),
    "nacht_blau":     dict(hell="#E4EAFA", mitte="#C4CEEC", schatten="#8E99CE", rand="#626DA4", wange="#B9A0C4", bereich=(0.0, 0.30, 0.30, 0.80)),
}
HAUT_REF = (1.0, 0.98, 0.94)        # FFFAF0: Standard-Hautfarbe; andere Hautfarben werden relativ dazu eingefaerbt
SCHATTEN_STOFF = {"mittag": "#B9C3E6", "goldene_stunde": "#A99BD6", "innen_warm": "#7A4A5A", "nacht_blau": "#2C3478"}

# Lichtbereiche (Diffuslicht t aus ShaderToRGB, 0 = Schatten, 1 = volles Licht) - per Probebild kalibriert
BEREICH = dict(a1=0.02, b1=0.55, a2=0.42, b2=1.00)


def _srgb2lin(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def _lin(hexcol):
    return tuple(hex_rgba(hexcol)[:3])


def _mischen(a, b, k):
    return tuple(a[i] * (1 - k) + b[i] * k for i in range(3))


# ======================================================================== Shader-Gruppe
def gruppe():
    name = "NG_rc_haut"
    ng = bpy.data.node_groups.get(name)
    if ng:
        return ng
    ng = bpy.data.node_groups.new(name, "ShaderNodeTree")
    it = ng.interface
    S = lambda n, k, d=None: _m._socket(it, n, k, d)
    for n, d in (("Hell", (1, 1, 1, 1)), ("Mitte", (0.9, 0.9, 0.9, 1)), ("Schatten", (0.7, 0.7, 0.8, 1)),
                 ("Rand", (0.5, 0.5, 0.6, 1)), ("Wange", (1, 0.6, 0.6, 1))):
        S(n, "NodeSocketColor", d)
    for n, d in (("a1", 0.04), ("b1", 0.40), ("a2", 0.62), ("b2", 1.0), ("Kugel", 0.55), ("Unten", 0.35), ("Oben", 0.0),
                 ("Z0", 0.0), ("Z1", 1.0), ("Radius", 0.26), ("WangeSt", 0.0), ("Korn", 0.05), ("Falten", 0.0), ("Glanz", 0.0)):
        S(n, "NodeSocketFloat", d)
    S("Zentrum", "NodeSocketVector", (0, 0, 0))
    _m._socket(it, "Shader", "NodeSocketShader", out=True)
    n, l = ng.nodes, ng.links
    gi, go = n.new("NodeGroupInput"), n.new("NodeGroupOutput")

    def node(t, **kw):
        o = n.new(t)
        for k, v in kw.items():
            setattr(o, k, v)
        return o

    def mapr(val, a, b, lo=0.0, hi=1.0):
        r = node("ShaderNodeMapRange", interpolation_type="SMOOTHSTEP", clamp=True)
        r.inputs["From Min"].default_value, r.inputs["From Max"].default_value = 0.0, 1.0
        r.inputs["To Min"].default_value, r.inputs["To Max"].default_value = lo, hi
        if val is not None:
            l.new(val, r.inputs["Value"])
        for s, v in (("From Min", a), ("From Max", b)):
            if isinstance(v, (int, float)):
                r.inputs[s].default_value = v
            else:
                l.new(v, r.inputs[s])
        return r.outputs[0]

    def mix(fac, a, b):
        m = node("ShaderNodeMix", data_type="RGBA", blend_type="MIX")
        if isinstance(fac, (int, float)):
            m.inputs[0].default_value = fac
        else:
            l.new(fac, m.inputs[0])
        for i, v in ((6, a), (7, b)):
            if isinstance(v, tuple):
                m.inputs[i].default_value = v
            else:
                l.new(v, m.inputs[i])
        return m.outputs[2]

    def math_(op, a, b=None, clamp=False):
        m = node("ShaderNodeMath", operation=op, use_clamp=clamp)
        for i, v in ((0, a), (1, b)):
            if v is None:
                continue
            if isinstance(v, (int, float)):
                m.inputs[i].default_value = v
            else:
                l.new(v, m.inputs[i])
        return m.outputs[0]

    # --- Licht t (Diffuse + echter Schatten, auch Hutschatten) und Glanz
    diff = node("ShaderNodeBsdfDiffuse")
    s2r = node("ShaderNodeShaderToRGB")
    bw = node("ShaderNodeRGBToBW")
    l.new(diff.outputs[0], s2r.inputs[0])
    l.new(s2r.outputs["Color"], bw.inputs[0])
    t = bw.outputs[0]
    k1 = mapr(t, gi.outputs["a1"], gi.outputs["b1"])
    k2 = mapr(t, gi.outputs["a2"], gi.outputs["b2"])
    farbe = mix(k1, gi.outputs["Schatten"], gi.outputs["Mitte"])
    farbe = mix(k2, farbe, gi.outputs["Hell"])

    # --- Kugel: Rand dunkler (1 - |Normale . Blick|)
    geo = node("ShaderNodeNewGeometry")
    dot = node("ShaderNodeVectorMath", operation="DOT_PRODUCT")
    l.new(geo.outputs["Normal"], dot.inputs[0])
    l.new(geo.outputs["Incoming"], dot.inputs[1])
    face = math_("ABSOLUTE", dot.outputs["Value"])
    rim = math_("SUBTRACT", 1.0, face, clamp=True)
    rimp = math_("POWER", rim, 2.4)
    rimk = math_("MULTIPLY", rimp, gi.outputs["Kugel"], clamp=True)
    # Rand folgt dem Licht: auf der Lichtseite weniger Randdunkelung
    lichtd = math_("SUBTRACT", 1.0, math_("MULTIPLY", k2, 0.45))
    rimk = math_("MULTIPLY", rimk, lichtd, clamp=True)
    farbe = mix(rimk, farbe, gi.outputs["Rand"])

    # --- Hoehe (Objektkoordinaten): Unterseite/Kinn dunkler, Oberseite (Hutschatten / Kinnschatten am Rumpf)
    tc = node("ShaderNodeTexCoord")
    sep = node("ShaderNodeSeparateXYZ")
    l.new(tc.outputs["Object"], sep.inputs[0])
    hz = math_("DIVIDE", math_("SUBTRACT", sep.outputs["Z"], gi.outputs["Z0"]),
               math_("MAXIMUM", math_("SUBTRACT", gi.outputs["Z1"], gi.outputs["Z0"]), 0.001), clamp=True)
    unten = math_("MULTIPLY", mapr(hz, 0.50, 0.0), gi.outputs["Unten"], clamp=True)
    oben = math_("MULTIPLY", mapr(hz, 0.70, 1.0), gi.outputs["Oben"], clamp=True)
    farbe = mix(unten, farbe, gi.outputs["Schatten"])
    farbe = mix(oben, farbe, gi.outputs["Schatten"])

    # --- Stofffalten (nur Kleidung): Streifen aus Rauschen, gestreckt
    mp = node("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (22.0, 22.0, 7.0)
    l.new(tc.outputs["Object"], mp.inputs["Vector"])
    nz = node("ShaderNodeTexNoise", noise_dimensions="3D")
    nz.inputs["Scale"].default_value, nz.inputs["Detail"].default_value, nz.inputs["Roughness"].default_value = 1.0, 3.0, 0.6
    l.new(mp.outputs[0], nz.inputs["Vector"])
    fold = math_("MULTIPLY", mapr(nz.outputs["Fac"], 0.52, 0.72), gi.outputs["Falten"], clamp=True)
    farbe = mix(fold, farbe, gi.outputs["Schatten"])

    # --- Wangenton (zwei weiche Flecken, vorne)
    sub = node("ShaderNodeVectorMath", operation="SUBTRACT")
    l.new(tc.outputs["Object"], sub.inputs[0])
    l.new(gi.outputs["Zentrum"], sub.inputs[1])
    sp = node("ShaderNodeSeparateXYZ")
    l.new(sub.outputs[0], sp.inputs[0])
    ax = math_("ABSOLUTE", sp.outputs["X"])
    cb = node("ShaderNodeCombineXYZ")
    l.new(ax, cb.inputs["X"])
    l.new(sp.outputs["Z"], cb.inputs["Z"])
    tgt = node("ShaderNodeVectorMath", operation="SUBTRACT")
    l.new(cb.outputs[0], tgt.inputs[0])
    px = math_("MULTIPLY", gi.outputs["Radius"], 0.52)
    pz = math_("MULTIPLY", gi.outputs["Radius"], -0.30)
    cp = node("ShaderNodeCombineXYZ")
    l.new(px, cp.inputs["X"])
    l.new(pz, cp.inputs["Z"])
    l.new(cp.outputs[0], tgt.inputs[1])
    ln = node("ShaderNodeVectorMath", operation="LENGTH")
    l.new(tgt.outputs[0], ln.inputs[0])
    wk = mapr(ln.outputs["Value"], math_("MULTIPLY", gi.outputs["Radius"], 0.40), 0.0)   # nah = 1
    wk = math_("MULTIPLY", wk, math_("MULTIPLY", face, face))                             # nur frontal sichtbar
    wk = math_("MULTIPLY", wk, gi.outputs["WangeSt"], clamp=True)
    farbe = mix(wk, farbe, gi.outputs["Wange"])

    # --- Glanzlicht (kleiner heller Fleck an der Sonnenseite)
    gl = node("ShaderNodeBsdfGlossy")
    gl.inputs["Roughness"].default_value = 0.28
    g2 = node("ShaderNodeShaderToRGB")
    gb = node("ShaderNodeRGBToBW")
    l.new(gl.outputs[0], g2.inputs[0])
    l.new(g2.outputs["Color"], gb.inputs[0])
    gk = math_("MULTIPLY", mapr(gb.outputs[0], 0.22, 0.75), gi.outputs["Glanz"], clamp=True)
    farbe = mix(gk, farbe, (1.0, 1.0, 0.97, 1.0))

    # --- Koernung (Papier/Hautkorn)
    kz = node("ShaderNodeTexNoise", noise_dimensions="3D")
    kz.inputs["Scale"].default_value, kz.inputs["Detail"].default_value, kz.inputs["Roughness"].default_value = 420.0, 2.0, 0.7
    l.new(tc.outputs["Object"], kz.inputs["Vector"])
    kd = math_("MULTIPLY", math_("SUBTRACT", kz.outputs["Fac"], 0.5), gi.outputs["Korn"])
    kd = math_("ADD", kd, 1.0)
    ko = node("ShaderNodeMix", data_type="RGBA", blend_type="MULTIPLY")
    ko.inputs[0].default_value = 1.0
    l.new(farbe, ko.inputs[6])
    kdv = node("ShaderNodeCombineColor")
    for c in ("Red", "Green", "Blue"):
        l.new(kd, kdv.inputs[c])
    l.new(kdv.outputs[0], ko.inputs[7])
    farbe = ko.outputs[2]

    em = node("ShaderNodeEmission")
    l.new(farbe, em.inputs["Color"])
    l.new(em.outputs[0], go.inputs["Shader"])
    return ng


# ======================================================================== Material je Objekt
def _zbereich(ob):
    zs = [v.co.z for v in ob.data.vertices]
    return (min(zs), max(zs)) if zs else (0.0, 1.0)


def _farben(art, base_hex, preset):
    """art 'haut' | 'stoff' -> dict der Gruppeneingaenge (linear)."""
    if art == "haut":
        P = HAUT_FARBEN[preset]
        b = _lin(base_hex)
        ref = _lin("#FFFAF0")
        k = tuple(min(b[i] / ref[i], 1.15) for i in range(3))
        f = lambda h: tuple(min(_lin(h)[i] * k[i], 1.0) for i in range(3)) + (1.0,)
        return dict(Hell=f(P["hell"]), Mitte=f(P["mitte"]), Schatten=f(P["schatten"]), Rand=f(P["rand"]), Wange=f(P["wange"]))
    b = _lin(base_hex)
    sh = _lin(SCHATTEN_STOFF[preset])
    hell = tuple(min(c * 1.10 + 0.02, 1.0) for c in b)
    schatten = _mischen(tuple(c * 0.55 for c in b), tuple(c * s for c, s in zip(b, sh)), 0.35)
    rand = tuple(c * 0.42 for c in b)
    return dict(Hell=hell + (1,), Mitte=tuple(b) + (1,), Schatten=schatten + (1,), Rand=rand + (1,), Wange=tuple(b) + (1,))


_STAERKE_HAUT = dict(Kugel=0.60, Unten=0.30, Oben=0.0, WangeSt=0.22, Korn=0.045, Falten=0.0, Glanz=0.10)
_STAERKE_STOFF = dict(Kugel=0.50, Unten=0.18, Oben=0.0, WangeSt=0.0, Korn=0.040, Falten=0.16, Glanz=0.0)


def _material(ob, slot, orig, fig, art, werte):
    key = f"RC3_{fig.id}_{ob.name}_{slot}"
    m = bpy.data.materials.get(key) or bpy.data.materials.new(key)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    g = nt.nodes.new("ShaderNodeGroup")
    g.node_tree = gruppe()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(g.outputs[0], out.inputs["Surface"])
    base = orig.get("studio_farbe", "#FFFAF0")
    z0, z1 = _zbereich(ob)
    g.inputs["Z0"].default_value, g.inputs["Z1"].default_value = z0, z1
    g.inputs["Radius"].default_value = fig.kopf_r * fig.kopf_x
    g.inputs["Zentrum"].default_value = tuple(fig.kopf_mitte)
    for k, v in BEREICH.items():
        g.inputs[k].default_value = v
    for k, v in {**(_STAERKE_HAUT if art == "haut" else _STAERKE_STOFF), **werte}.items():
        g.inputs[k].default_value = v
    m["studio_typ"] = "rc_haut"
    m["rc_art"] = art
    m["rc_basis"] = base
    m["rc_orig"] = orig.name
    m["studio_farbe"] = base
    m.diffuse_color = hex_rgba(base)
    _faerben(m, art, base, bpy.context.scene.get("rc_licht") or "mittag")
    return m


def _faerben(m, art, base, preset):
    for n in m.node_tree.nodes:
        if n.bl_idname == "ShaderNodeGroup" and n.node_tree and n.node_tree.name.startswith("NG_rc_haut"):
            for k, v in _farben(art, base, preset).items():
                n.inputs[k].default_value = v
            for k, v in zip(("a1", "b1", "a2", "b2"), HAUT_FARBEN[preset]["bereich"]):
                n.inputs[k].default_value = v
            m["rc_preset"] = preset


def preset_setzen(preset=None):
    """Alle RC-Materialien an das Licht-Preset anpassen."""
    sc = bpy.context.scene
    preset = preset or sc.get("rc_licht") or "mittag"
    for m in bpy.data.materials:
        if m.get("studio_typ") == "rc_haut" and m.node_tree and m.get("rc_preset") != preset:
            _faerben(m, m["rc_art"], m["rc_basis"], preset)


def auf_figur(fig, **werte):
    """Toon-Materialien der Figur (Kopf, Haende, Rumpf, Kleidung, Hut) durch RC-Haut ersetzen. Tusche/Flach bleiben."""
    objs = [o for o in fig.coll.objects if o.type == "MESH" and o.get("studio_figur") in (None, fig.id)]
    for o in objs:
        if o.name.startswith("FC_"):           # Gesichtszeichnung: bleibt flach/hart wie im Original
            continue
        for i, mt_ in enumerate(o.data.materials):
            if mt_ is None or mt_.get("studio_typ") not in ("toon", "rc_haut"):
                continue
            orig = bpy.data.materials.get(mt_["rc_orig"]) if mt_.get("studio_typ") == "rc_haut" and mt_.get("rc_orig") else mt_
            if orig is None:
                continue
            art = "haut" if orig.get("studio_haut") else "stoff"
            w = dict(werte)
            if art == "stoff" and o.name.startswith("ACC_") and "hut" in o.name:
                w.setdefault("Oben", 0.0)
                w.setdefault("Glanz", 0.05)
            if art == "stoff" and o.name.endswith("rumpf"):
                w.setdefault("Oben", 0.38)          # Kinnschatten auf dem Rumpf
            if art == "haut" and o.name.endswith("kopf") and fig.F.get("hut"):
                w.setdefault("Oben", 0.30)          # weicher Schatten unter der Hutkrempe (zusaetzlich zum echten)
            o.data.materials[i] = _material(o, i, orig, fig, art, w)
    fig.haut_rc = True


# ======================================================================== Kopfform
def _lappen(seed, amp, ks):
    rnd = random.Random(seed)
    return [(k, amp * rnd.uniform(0.5, 1.0) * rnd.choice((-1, 1)) / (1 + 0.25 * (k - ks[0])), rnd.uniform(0, 2 * math.pi)) for k in ks]


def form_funktion(fig_id, staerke=1.0, ausdruck=None, form=None):
    """s(winkel) -> Radiusfaktor ~1 +- 2,5 %: Ei (Kinn etwas weiter unten), Wangen, Hinterkopf, feine Wellen. Je Figur anders (id),
    je Ausdruck minimal anders."""
    form = form or {}                                   # optional (Generator): seed_text, ei, wangen, lappen (Faktor), kinn (flaches Kinn)
    fig_id = form.get("seed_text", fig_id)
    seed = zlib.crc32(fig_id.encode())
    rnd = random.Random(seed)
    egg = rnd.uniform(0.012, 0.030)
    if "ei" in form:
        egg = form["ei"]
    wangen = form.get("wangen", 0.008)
    kinn = form.get("kinn", 0.0)
    lob = _lappen(seed + 11, 0.014 * form.get("lappen", 1.0), (2, 3, 4)) + _lappen(seed + 23, 0.0045 * form.get("lappen", 1.0), (5, 6, 7, 9))
    if ausdruck:
        lob = lob + _lappen(zlib.crc32((fig_id + ausdruck).encode()), 0.0035, (2, 3, 4))
    st = staerke * 1.5                                  # Grundstaerke: deutlich sichtbar eifoermig, aber nie ein Kreis

    def s(th):
        v = egg * -math.sin(th)                         # unten (th = -90 Grad) etwas weiter, oben enger (Hut deckt)
        v += wangen * math.cos(2 * th + 1.2)            # leicht breiter an den Wangen
        if kinn:                                        # flaches, weites Kinn (unten, th ~ -90 Grad): Rundung ausgleichen
            v += kinn * max(0.0, -math.sin(th)) ** 3 * (1.0 + 0.6 * math.cos(2 * th))
        for k, a, ph in lob:
            v += a * math.cos(k * th + ph)
        return 1.0 + v * st
    return s


def verformen(punkt, mitte, R, kx, kz, s):
    """Punkt (x, y, z) in der xz-Ebene um die Kopfmitte nach s(winkel) skalieren (y bleibt). Gleich fuer Kopfnetz und Gesichts-Flaeche."""
    dx, dz = punkt[0] - mitte[0], punkt[2] - mitte[2]
    th = math.atan2(dz / (R * kz), dx / (R * kx))
    f = s(th)
    return (mitte[0] + dx * f, punkt[1], mitte[2] + dz * f)


def kopf_verformen(fig, kopf_ob, verts, staerke=1.0):
    """Netz des Kopfes organisch verformen + Formschluessel je Ausdruck + Konturzittern (Strichstaerke). Gibt s zurueck (fuer Gesicht)."""
    R, kx, kz, hc = fig.kopf_r, fig.kopf_x, fig.kopf_z, fig.kopf_mitte
    _fo = fig.F.get("kopf_form")
    s = form_funktion(fig.id, staerke, form=_fo)
    me = kopf_ob.data
    for i, v in enumerate(verts):
        me.vertices[i].co = Vector(verformen(v, hc, R, kx, kz, s))
    me.update()
    # Formschluessel (Ausdruck -> minimal andere Kopfform)
    kopf_ob.shape_key_add(name="Basis", from_mix=False)
    for idx, name in enumerate(fig.F["mimik"]):
        kb = kopf_ob.shape_key_add(name=f"ausdruck_{name}", from_mix=False)
        s2 = form_funktion(fig.id, staerke, name, form=_fo)
        for i, v in enumerate(verts):
            kb.data[i].co = Vector(verformen(v, hc, R, kx, kz, s2))
    fig.form_obj = kopf_ob
    ausdruck_setzen(fig, fig.F["start_mimik"])
    zittern(kopf_ob, fig.id, 0.45)
    return s


def zittern(ob, seed_text, tiefe=0.45, frequenz=3.1):
    """Strichstaerke der Konturhuelle schwankt (handgezeichnet): Vertexgruppe mit Rauschgewichten + Solidify-Faktor."""
    mod = ob.modifiers.get("MOD_kontur")
    if mod is None:
        return
    rnd = random.Random(zlib.crc32((seed_text + ob.name).encode()))
    ph = [rnd.uniform(0, 6.28) for _ in range(4)]
    vg = ob.vertex_groups.new(name="kontur_zittern")
    for v in ob.data.vertices:
        c = v.co
        w = (math.sin(c.x * 29 * frequenz + ph[0]) + math.sin(c.z * 37 * frequenz + ph[1]) + 0.6 * math.sin((c.x + c.z) * 61 + ph[2])
             + 0.4 * math.sin(c.z * 97 + ph[3])) / 3.0          # -1..1
        vg.add([v.index], 1.0 - tiefe * (0.5 - 0.5 * w), "REPLACE")
    mod.vertex_group = vg.name
    mod.thickness_vertex_group = 0.35
    mod.thickness = mod.thickness * 1.18


def an(spec_wert, schluessel="shading"):
    """True/False aus Spec-Parameter oder Modul-Standard."""
    return STANDARD[schluessel] if spec_wert is None else spec_wert


def ausdruck_setzen(fig, name, frame=None):
    """Kopfform passend zum Ausdruck (Formschluessel, +-1 mm): wird von fig.mimik() mitgerufen; harter Wechsel wie die Gesichter."""
    ob = getattr(fig, "form_obj", None)
    if ob is None or ob.data.shape_keys is None:
        return
    kbs = ob.data.shape_keys.key_blocks
    for kb in kbs:
        if kb.name.startswith("ausdruck_"):
            kb.value = 1.0 if kb.name == "ausdruck_" + name else 0.0
            if frame is not None:
                kb.keyframe_insert("value", frame=frame)
    if frame is not None and ob.data.shape_keys.animation_data and ob.data.shape_keys.animation_data.action:
        from ..bl_utils import set_interpolation
        for fc in _fcurves(ob.data.shape_keys.animation_data.action):
            for kp in fc.keyframe_points:
                kp.interpolation = "CONSTANT"


def _fcurves(action):
    try:
        return list(action.fcurves)
    except Exception:                                   # Blender 5: Slots/Layers
        out = []
        for layer in action.layers:
            for strip in layer.strips:
                for cb in strip.channelbags:
                    out += list(cb.fcurves)
        return out
