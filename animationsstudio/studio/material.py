"""Materialbibliothek im flachen Papier-Look.

Grundidee (laeuft in EEVEE und Cycles gleich):

  Papier = Eigenfarbe x Szenenlicht (als Leuchten, schattenfrei)  +  Diffus-Anteil fuer echte Lampen

* Das Szenenlicht steckt in EINER Knotengruppe (NG_Szenenlicht). Wer dort Farbe und Staerke aendert,
  faerbt die ganze Szene um (Tag -> Daemmerung -> Nacht), auch animiert.
* Echte Lampen (Punkt-, Spot-, Flaechenlicht) hellen die Papierflaechen zusaetzlich auf.
* Sichtbare Lichtformen (Schein, Lichtkegel) sind additive Flaechen, Schatten sind multiplizierende Flaechen.
* Kein Glanz, keine Spiegelung, keine Principled-BSDF: so kann nichts flackern oder "plastisch" wirken.
"""
import bpy
from . import stil, naming

NG_LICHT = "NG_Szenenlicht"
NG_PAPIER = "NG_Papier"


def _neu_gruppe(name):
    alt = bpy.data.node_groups.get(name)
    if alt:
        bpy.data.node_groups.remove(alt)
    return bpy.data.node_groups.new(name, "ShaderNodeTree")


def _socket(tree, name, richtung, typ, standard=None):
    s = tree.interface.new_socket(name=name, in_out=richtung, socket_type=typ)
    if standard is not None and hasattr(s, "default_value"):
        s.default_value = standard
    return s


def _mix_farbe(nodes, modus="MIX"):
    n = nodes.new("ShaderNodeMix")
    n.data_type = "RGBA"
    n.blend_type = modus
    n.clamp_factor = True
    return n          # Eingaenge: 0 = Faktor, 6 = A, 7 = B · Ausgang 2 = Farbe


# ------------------------------------------------------------------ Szenenlicht
def szenenlicht_gruppe():
    """Knotengruppe mit den Lichtwerten der Szene. Ausgaenge: Umgebung, Staerke, Dunstfarbe, Dunst_Start, Dunst_Ende, Dunst_Staerke."""
    g = bpy.data.node_groups.get(NG_LICHT)
    if g:
        return g
    g = bpy.data.node_groups.new(NG_LICHT, "ShaderNodeTree")
    out = g.nodes.new("NodeGroupOutput")
    out.location = (400, 0)
    werte = [("Umgebung", "NodeSocketColor", (1, 1, 1, 1)), ("Staerke", "NodeSocketFloat", 1.0), ("Dunstfarbe", "NodeSocketColor", (0.35, 0.56, 0.70, 1)),
             ("Dunst_Start", "NodeSocketFloat", 16.0), ("Dunst_Ende", "NodeSocketFloat", 60.0), ("Dunst_Staerke", "NodeSocketFloat", 0.0)]
    for i, (name, typ, wert) in enumerate(werte):
        _socket(g, name, "OUTPUT", typ)
        n = g.nodes.new("ShaderNodeRGB" if typ == "NodeSocketColor" else "ShaderNodeValue")
        n.name = n.label = name
        n.location = (0, -i * 160)
        n.outputs[0].default_value = wert
        g.links.new(n.outputs[0], out.inputs[name])
    g.use_fake_user = True
    return g


def setze_szenenlicht(umgebung=None, staerke=None, dunstfarbe=None, dunst_start=None, dunst_ende=None, dunst_staerke=None, bild=None):
    """Aendert das Szenenlicht; mit `bild` wird der Wert an diesem Bild als Schluesselbild gesetzt (z. B. Zeitraffer Daemmerung -> Nacht)."""
    g = szenenlicht_gruppe()
    for name, wert in (("Umgebung", umgebung), ("Staerke", staerke), ("Dunstfarbe", dunstfarbe), ("Dunst_Start", dunst_start), ("Dunst_Ende", dunst_ende), ("Dunst_Staerke", dunst_staerke)):
        if wert is None:
            continue
        sock = g.nodes[name].outputs[0]
        if isinstance(wert, str):
            wert = stil.farbe(wert)
        elif isinstance(wert, (tuple, list)) and len(wert) == 3:
            wert = (*wert, 1.0)
        sock.default_value = wert
        if bild is not None:
            sock.keyframe_insert("default_value", frame=bild)


# ------------------------------------------------------------------ Papier
def papier_gruppe():
    """NG_Papier: Eingaenge Farbe, Licht (Anteil echter Lampen), Leuchten (Eigenleuchten), Dunst (0/1) -> Shader."""
    g = bpy.data.node_groups.get(NG_PAPIER)
    if g:
        return g
    licht = szenenlicht_gruppe()
    g = bpy.data.node_groups.new(NG_PAPIER, "ShaderNodeTree")
    _socket(g, "Shader", "OUTPUT", "NodeSocketShader")
    _socket(g, "Farbe", "INPUT", "NodeSocketColor", (0.8, 0.8, 0.8, 1))
    _socket(g, "Licht", "INPUT", "NodeSocketFloat", 1.0)
    _socket(g, "Leuchten", "INPUT", "NodeSocketFloat", 0.0)
    _socket(g, "Dunst", "INPUT", "NodeSocketFloat", 1.0)
    _socket(g, "Boden", "INPUT", "NodeSocketFloat", 0.0)
    N, L = g.nodes, g.links
    gi, go = N.new("NodeGroupInput"), N.new("NodeGroupOutput")
    sl = N.new("ShaderNodeGroup"); sl.node_tree = licht
    cam = N.new("ShaderNodeCameraData")
    # Dunstfaktor f = Abstand zur Kamera auf 0..1 abgebildet x Dunst_Staerke x Dunst
    mr = N.new("ShaderNodeMapRange"); mr.clamp = True
    L.new(cam.outputs["View Distance"], mr.inputs[0]); L.new(sl.outputs["Dunst_Start"], mr.inputs[1]); L.new(sl.outputs["Dunst_Ende"], mr.inputs[2])
    f1 = N.new("ShaderNodeMath"); f1.operation = "MULTIPLY"; L.new(mr.outputs[0], f1.inputs[0]); L.new(sl.outputs["Dunst_Staerke"], f1.inputs[1])
    f = N.new("ShaderNodeMath"); f.operation = "MULTIPLY"; f.use_clamp = True; L.new(f1.outputs[0], f.inputs[0]); L.new(gi.outputs["Dunst"], f.inputs[1])
    # Eigenfarbe x Umgebung, dann Richtung Dunstfarbe mischen
    amb = _mix_farbe(N, "MULTIPLY"); amb.inputs[0].default_value = 1.0
    L.new(gi.outputs["Farbe"], amb.inputs[6]); L.new(sl.outputs["Umgebung"], amb.inputs[7])
    dun = _mix_farbe(N, "MIX"); L.new(f.outputs[0], dun.inputs[0]); L.new(amb.outputs[2], dun.inputs[6]); L.new(sl.outputs["Dunstfarbe"], dun.inputs[7])
    em = N.new("ShaderNodeEmission"); L.new(dun.outputs[2], em.inputs["Color"]); L.new(_nur_kamera(N, L, sl.outputs["Staerke"]), em.inputs["Strength"])
    # Diffus-Anteil fuer echte Lampen: Farbe x Licht x (1 - f)
    inv = N.new("ShaderNodeMath"); inv.operation = "SUBTRACT"; inv.inputs[0].default_value = 1.0; L.new(f.outputs[0], inv.inputs[1])
    k = N.new("ShaderNodeMath"); k.operation = "MULTIPLY"; L.new(inv.outputs[0], k.inputs[0]); L.new(gi.outputs["Licht"], k.inputs[1])
    dcol = _mix_farbe(N, "MIX"); dcol.inputs[6].default_value = (0, 0, 0, 1); L.new(k.outputs[0], dcol.inputs[0]); L.new(gi.outputs["Farbe"], dcol.inputs[7])
    dif = N.new("ShaderNodeBsdfDiffuse"); dif.inputs["Roughness"].default_value = 1.0; L.new(dcol.outputs[2], dif.inputs["Color"])
    # Feste Normale statt der Mesh-Normale: aufrechte Papierflaechen zeigen zur Kamera (-Y), der Boden nach oben (+Z).
    # So bleibt das Lampenlicht gleichmaessig, auch wenn ein Umriss schmale Splitterdreiecke enthaelt.
    nrm = N.new("ShaderNodeMix"); nrm.data_type = "VECTOR"; nrm.clamp_factor = True
    nrm.inputs[4].default_value = (0.0, -1.0, 0.0); nrm.inputs[5].default_value = (0.0, 0.0, 1.0)
    L.new(gi.outputs["Boden"], nrm.inputs[0]); L.new(nrm.outputs[1], dif.inputs["Normal"])
    # Eigenleuchten (Fenster, Displays, Monsteraugen): Farbe x Leuchten, unabhaengig vom Szenenlicht
    em2 = N.new("ShaderNodeEmission"); L.new(gi.outputs["Farbe"], em2.inputs["Color"]); L.new(_nur_kamera(N, L, gi.outputs["Leuchten"]), em2.inputs["Strength"])
    a1 = N.new("ShaderNodeAddShader"); L.new(em.outputs[0], a1.inputs[0]); L.new(dif.outputs[0], a1.inputs[1])
    a2 = N.new("ShaderNodeAddShader"); L.new(a1.outputs[0], a2.inputs[0]); L.new(em2.outputs[0], a2.inputs[1])
    L.new(a2.outputs[0], go.inputs["Shader"])
    g.use_fake_user = True
    return g


def _nur_kamera(N, L, staerke_ausgang):
    """Multipliziert eine Leuchtstaerke mit 'Is Camera Ray': Papier leuchtet nur ins Bild, nie auf Nachbarflaechen (wichtig in Cycles)."""
    lp = N.new("ShaderNodeLightPath")
    m = N.new("ShaderNodeMath"); m.operation = "MULTIPLY"
    L.new(staerke_ausgang, m.inputs[0]); L.new(lp.outputs["Is Camera Ray"], m.inputs[1])
    return m.outputs[0]


def _leeres_material(name):
    m = bpy.data.materials.get(name)
    if m:
        return m, False
    m = bpy.data.materials.new(name)
    if hasattr(m, "cycles") and hasattr(m.cycles, "emission_sampling"):
        m.cycles.emission_sampling = "NONE"          # Leuchten nur fuer die Kamera, nicht als Lichtquelle
    if bpy.app.version < (5, 0, 0):
        m.use_nodes = True
    m.node_tree.nodes.clear()
    m.use_backface_culling = False
    return m, True


def papier(name, hexfarbe, licht=1.0, leuchten=0.0, dunst=1.0, boden=0.0):
    """Mattes Papiermaterial MA_Papier_<Name>. `licht` = wie stark echte Lampen wirken, `leuchten` = Eigenleuchten."""
    voll = naming.name("MA", "Papier", name)
    alt = bpy.data.materials.get(voll)
    if alt is not None and alt.get("stil_hex", hexfarbe).lower() != hexfarbe.lower():
        voll = f"{voll}_{hexfarbe.lstrip('#').lower()}"          # gleicher Name, andere Farbe -> eigenes Material
    m, neu = _leeres_material(voll)
    if neu:
        N, L = m.node_tree.nodes, m.node_tree.links
        gr = N.new("ShaderNodeGroup"); gr.node_tree = papier_gruppe(); gr.name = "Papier"
        out = N.new("ShaderNodeOutputMaterial"); out.location = (300, 0)
        L.new(gr.outputs["Shader"], out.inputs["Surface"])
        gr.inputs["Farbe"].default_value = stil.farbe(hexfarbe)
        gr.inputs["Licht"].default_value = licht
        gr.inputs["Leuchten"].default_value = leuchten
        gr.inputs["Dunst"].default_value = dunst
        gr.inputs["Boden"].default_value = boden
        m.diffuse_color = stil.farbe(hexfarbe)        # Farbe in der Arbeitsansicht (Workbench)
        m["stil_hex"] = hexfarbe
    return m


def _maske_uv(N, L, form, haerte, mitte=0.5):
    """Maske 0..1 aus den UV-Koordinaten: 'kreis' (0 Mitte -> 1 Rand), 'hoch' (0 unten -> 1 oben), 'quer' (0 links -> 1 rechts)."""
    tc = N.new("ShaderNodeTexCoord")
    if form == "kreis":
        sub = N.new("ShaderNodeVectorMath"); sub.operation = "SUBTRACT"; sub.inputs[1].default_value = (0.5, mitte, 0.0); L.new(tc.outputs["UV"], sub.inputs[0])
        ln = N.new("ShaderNodeVectorMath"); ln.operation = "LENGTH"; L.new(sub.outputs[0], ln.inputs[0])
        r = N.new("ShaderNodeMath"); r.operation = "MULTIPLY"; r.use_clamp = True; r.inputs[1].default_value = 2.0; L.new(ln.outputs["Value"], r.inputs[0])
        quelle = r.outputs[0]
    else:
        sep = N.new("ShaderNodeSeparateXYZ"); L.new(tc.outputs["UV"], sep.inputs[0])
        kl = N.new("ShaderNodeMath"); kl.operation = "MINIMUM"; kl.use_clamp = True; kl.inputs[1].default_value = 1.0
        L.new(sep.outputs["Y" if form == "hoch" else "X"], kl.inputs[0])
        quelle = kl.outputs[0]
    p = N.new("ShaderNodeMath"); p.operation = "POWER"; p.inputs[1].default_value = haerte; L.new(quelle, p.inputs[0])
    return p.outputs[0]


def verlauf(name, hex_a, hex_b, form="kreis", haerte=1.0, licht=1.0, leuchten=0.0, dunst=1.0, mitte=0.5):
    """Papier mit Farbverlauf MA_Verlauf_<Name>: von hex_a (Mitte / unten / links) nach hex_b (Rand / oben / rechts)."""
    voll = naming.name("MA", "Verlauf", name)
    m, neu = _leeres_material(voll)
    if neu:
        N, L = m.node_tree.nodes, m.node_tree.links
        maske = _maske_uv(N, L, form, haerte, mitte)
        mix = _mix_farbe(N, "MIX"); mix.inputs[6].default_value = stil.farbe(hex_a); mix.inputs[7].default_value = stil.farbe(hex_b); L.new(maske, mix.inputs[0])
        gr = N.new("ShaderNodeGroup"); gr.node_tree = papier_gruppe(); gr.name = "Papier"
        L.new(mix.outputs[2], gr.inputs["Farbe"])
        gr.inputs["Licht"].default_value = licht; gr.inputs["Leuchten"].default_value = leuchten; gr.inputs["Dunst"].default_value = dunst
        out = N.new("ShaderNodeOutputMaterial"); L.new(gr.outputs["Shader"], out.inputs["Surface"])
        m.diffuse_color = stil.farbe(hex_a); m["stil_hex"] = f"{hex_a}>{hex_b}"
    return m


def fleck(name, hexfarbe, deckkraft=0.6, haerte=1.5, leuchten=None):
    """Weicher, halbdurchsichtiger Farbfleck MA_Fleck_<Name> (Augenhoehlen, Wangenschatten, Schmutz): Mitte deckend, Rand auslaufend."""
    voll = naming.name("MA", "Fleck", name)
    m, neu = _leeres_material(voll)
    if neu:
        N, L = m.node_tree.nodes, m.node_tree.links
        maske = _maske_radial(N, L, haerte)
        k = N.new("ShaderNodeMath"); k.operation = "MULTIPLY"; k.name = "Deckkraft"; k.inputs[1].default_value = deckkraft; L.new(maske, k.inputs[0])
        gr = N.new("ShaderNodeGroup"); gr.node_tree = papier_gruppe(); gr.name = "Papier"
        gr.inputs["Farbe"].default_value = stil.farbe(hexfarbe); gr.inputs["Licht"].default_value = 0.0
        if leuchten is not None:                                     # Auftrag 10: sichtbare Augenringe auf dunkler Haut
            gr.inputs["Leuchten"].default_value = leuchten
        tr = N.new("ShaderNodeBsdfTransparent")
        mix = N.new("ShaderNodeMixShader"); L.new(k.outputs[0], mix.inputs[0]); L.new(tr.outputs[0], mix.inputs[1]); L.new(gr.outputs["Shader"], mix.inputs[2])
        out = N.new("ShaderNodeOutputMaterial"); L.new(mix.outputs[0], out.inputs["Surface"])
        _durchsichtig(m); m["stil_hex"] = hexfarbe
    return m


def leucht(name, hexfarbe, staerke=1.0):
    """Reines Leuchtmaterial MA_Leucht_<Name> (Mond, Fenster, Display) – bleibt bei jedem Szenenlicht gleich hell."""
    voll = naming.name("MA", "Leucht", name)
    m, neu = _leeres_material(voll)
    if neu:
        N, L = m.node_tree.nodes, m.node_tree.links
        em = N.new("ShaderNodeEmission"); em.inputs["Color"].default_value = stil.farbe(hexfarbe)
        st = N.new("ShaderNodeValue"); st.name = "Staerke"; st.outputs[0].default_value = staerke
        L.new(_nur_kamera(N, L, st.outputs[0]), em.inputs["Strength"])
        out = N.new("ShaderNodeOutputMaterial"); L.new(em.outputs[0], out.inputs["Surface"])
        m.diffuse_color = stil.farbe(hexfarbe); m["stil_hex"] = hexfarbe
    return m


def _durchsichtig(m):
    m.surface_render_method = "BLENDED"
    m.use_transparency_overlap = True
    m.use_transparent_shadow = True


def _maske_radial(N, L, haerte):
    """1 in der Mitte der UV-Flaeche, 0 am Rand, mit Exponent `haerte`."""
    tc = N.new("ShaderNodeTexCoord")
    sub = N.new("ShaderNodeVectorMath"); sub.operation = "SUBTRACT"; sub.inputs[1].default_value = (0.5, 0.5, 0.0); L.new(tc.outputs["UV"], sub.inputs[0])
    ln = N.new("ShaderNodeVectorMath"); ln.operation = "LENGTH"; L.new(sub.outputs[0], ln.inputs[0])
    r = N.new("ShaderNodeMath"); r.operation = "MULTIPLY"; r.inputs[1].default_value = 2.0; L.new(ln.outputs["Value"], r.inputs[0])
    inv = N.new("ShaderNodeMath"); inv.operation = "SUBTRACT"; inv.use_clamp = True; inv.inputs[0].default_value = 1.0; L.new(r.outputs[0], inv.inputs[1])
    p = N.new("ShaderNodeMath"); p.operation = "POWER"; p.inputs[1].default_value = haerte; L.new(inv.outputs[0], p.inputs[0])
    return p.outputs[0]


def _maske_kegel(N, L, laenge_exp, rand_exp):
    """Lichtkegel: U quer (0..1), V laengs (0 = Quelle, 1 = Ende)."""
    tc = N.new("ShaderNodeTexCoord"); sep = N.new("ShaderNodeSeparateXYZ"); L.new(tc.outputs["UV"], sep.inputs[0])
    a = N.new("ShaderNodeMath"); a.operation = "SUBTRACT"; a.use_clamp = True; a.inputs[0].default_value = 1.0; L.new(sep.outputs["Y"], a.inputs[1])
    ap = N.new("ShaderNodeMath"); ap.operation = "POWER"; ap.inputs[1].default_value = laenge_exp; L.new(a.outputs[0], ap.inputs[0])
    u = N.new("ShaderNodeMath"); u.operation = "MULTIPLY"; u.inputs[1].default_value = 3.14159265; L.new(sep.outputs["X"], u.inputs[0])
    s = N.new("ShaderNodeMath"); s.operation = "SINE"; s.use_clamp = True; L.new(u.outputs[0], s.inputs[0])
    sp = N.new("ShaderNodeMath"); sp.operation = "POWER"; sp.inputs[1].default_value = rand_exp; L.new(s.outputs[0], sp.inputs[0])
    m = N.new("ShaderNodeMath"); m.operation = "MULTIPLY"; L.new(ap.outputs[0], m.inputs[0]); L.new(sp.outputs[0], m.inputs[1])
    return m.outputs[0]


def schein(name, hexfarbe, staerke=1.0, form="kreis", haerte=2.0):
    """Additives Lichtmaterial MA_Schein_<Name>: form 'kreis' (Lampenschein) oder 'kegel' (Lichtkegel)."""
    voll = naming.name("MA", "Schein", name)
    m, neu = _leeres_material(voll)
    if neu:
        N, L = m.node_tree.nodes, m.node_tree.links
        maske = _maske_radial(N, L, haerte) if form == "kreis" else _maske_kegel(N, L, haerte, 0.8)
        st = N.new("ShaderNodeMath"); st.operation = "MULTIPLY"; st.name = "Staerke"; st.inputs[1].default_value = staerke; L.new(maske, st.inputs[0])
        em = N.new("ShaderNodeEmission"); em.inputs["Color"].default_value = stil.farbe(hexfarbe); L.new(_nur_kamera(N, L, st.outputs[0]), em.inputs["Strength"])
        tr = N.new("ShaderNodeBsdfTransparent")
        add = N.new("ShaderNodeAddShader"); L.new(tr.outputs[0], add.inputs[0]); L.new(em.outputs[0], add.inputs[1])
        out = N.new("ShaderNodeOutputMaterial"); L.new(add.outputs[0], out.inputs["Surface"])
        _durchsichtig(m); m["stil_hex"] = hexfarbe
    return m


def schatten(name="Boden", hexfarbe="#000000", deckkraft=0.35, haerte=1.2):
    """Multiplizierendes Schattenmaterial MA_Schatten_<Name> (weiche Ellipse unter Figuren)."""
    voll = naming.name("MA", "Schatten", name)
    m, neu = _leeres_material(voll)
    if neu:
        N, L = m.node_tree.nodes, m.node_tree.links
        maske = _maske_radial(N, L, haerte)
        k = N.new("ShaderNodeMath"); k.operation = "MULTIPLY"; k.name = "Deckkraft"; k.inputs[1].default_value = deckkraft; L.new(maske, k.inputs[0])
        mix = _mix_farbe(N, "MIX"); mix.inputs[6].default_value = (1, 1, 1, 1); mix.inputs[7].default_value = stil.farbe(hexfarbe); L.new(k.outputs[0], mix.inputs[0])
        tr = N.new("ShaderNodeBsdfTransparent"); L.new(mix.outputs[2], tr.inputs["Color"])
        out = N.new("ShaderNodeOutputMaterial"); L.new(tr.outputs[0], out.inputs["Surface"])
        _durchsichtig(m)
    return m


def himmel(name, hex_unten, hex_oben, hex_mitte=None, mitte_bei=0.5):
    """Leuchtender Farbverlauf von unten nach oben, MA_Himmel_<Name> (unabhaengig vom Szenenlicht)."""
    voll = naming.name("MA", "Himmel", name)
    m, neu = _leeres_material(voll)
    if neu:
        N, L = m.node_tree.nodes, m.node_tree.links
        tc = N.new("ShaderNodeTexCoord"); sep = N.new("ShaderNodeSeparateXYZ"); L.new(tc.outputs["UV"], sep.inputs[0])
        kl = N.new("ShaderNodeMath"); kl.operation = "MINIMUM"; kl.use_clamp = True; kl.inputs[1].default_value = 1.0; L.new(sep.outputs["Y"], kl.inputs[0])
        ramp = N.new("ShaderNodeValToRGB"); L.new(kl.outputs[0], ramp.inputs[0])
        e = ramp.color_ramp.elements
        e[0].position, e[0].color = 0.0, stil.farbe(hex_unten)
        e[1].position, e[1].color = 1.0, stil.farbe(hex_oben)
        if hex_mitte:
            mid = e.new(mitte_bei); mid.color = stil.farbe(hex_mitte)
        em = N.new("ShaderNodeEmission"); L.new(ramp.outputs["Color"], em.inputs["Color"])
        eins = N.new("ShaderNodeValue"); eins.outputs[0].default_value = 1.0
        L.new(_nur_kamera(N, L, eins.outputs[0]), em.inputs["Strength"])
        out = N.new("ShaderNodeOutputMaterial"); L.new(em.outputs[0], out.inputs["Surface"])
        m["stil_hex"] = hex_unten
    return m


def nebel(name, hexfarbe, deckkraft=0.5, haerte=1.5):
    """Halbtransparentes Nebelband MA_Nebel_<Name>: unten dicht, nach oben auslaufend."""
    voll = naming.name("MA", "Nebel", name)
    m, neu = _leeres_material(voll)
    if neu:
        N, L = m.node_tree.nodes, m.node_tree.links
        tc = N.new("ShaderNodeTexCoord"); sep = N.new("ShaderNodeSeparateXYZ"); L.new(tc.outputs["UV"], sep.inputs[0])
        inv = N.new("ShaderNodeMath"); inv.operation = "SUBTRACT"; inv.use_clamp = True; inv.inputs[0].default_value = 1.0; L.new(sep.outputs["Y"], inv.inputs[1])
        p = N.new("ShaderNodeMath"); p.operation = "POWER"; p.inputs[1].default_value = haerte; L.new(inv.outputs[0], p.inputs[0])
        k = N.new("ShaderNodeMath"); k.operation = "MULTIPLY"; k.name = "Deckkraft"; k.inputs[1].default_value = deckkraft; L.new(p.outputs[0], k.inputs[0])
        em = N.new("ShaderNodeEmission"); em.inputs["Color"].default_value = stil.farbe(hexfarbe)
        eins = N.new("ShaderNodeValue"); eins.outputs[0].default_value = 1.0
        L.new(_nur_kamera(N, L, eins.outputs[0]), em.inputs["Strength"])
        tr = N.new("ShaderNodeBsdfTransparent")
        mix = N.new("ShaderNodeMixShader"); L.new(k.outputs[0], mix.inputs[0]); L.new(tr.outputs[0], mix.inputs[1]); L.new(em.outputs[0], mix.inputs[2])
        out = N.new("ShaderNodeOutputMaterial"); L.new(mix.outputs[0], out.inputs["Surface"])
        _durchsichtig(m); m["stil_hex"] = hexfarbe
    return m


# ------------------------------------------------------------------ Auftrag 10: lebendige Umgebung
def nebel_wolkig(name, hexfarbe, deckkraft=0.5, haerte=1.5, massstab=0.32, kontrast=1.8, anteil=0.85, unten_weich=0.0):
    """Nebel mit Schwaden MA_Nebel_<Name>: wie nebel() unten dicht und nach oben auslaufend, dazu ein Rauschmuster in
    Objektkoordinaten. Verschiebt man das Objekt, ziehen die Schwaden mit; die W-Achse des Knotens 'Rauschen' laesst sie
    sich langsam verformen (leben.wabere). anteil = wie stark das Muster die Deckkraft moduliert (0 = gleichmaessig wie nebel()).
    unten_weich = Anteil der Hoehe, ueber den der Nebel am Boden weich einsetzt (0 = dicht bis zum Boden; > 0 vermeidet die
    harte Kante, an der eine Nebelebene den Boden schneidet)."""
    voll = naming.name("MA", "Nebel", name)
    m, neu = _leeres_material(voll)
    if neu:
        N, L = m.node_tree.nodes, m.node_tree.links
        tc = N.new("ShaderNodeTexCoord"); sep = N.new("ShaderNodeSeparateXYZ"); L.new(tc.outputs["UV"], sep.inputs[0])
        inv = N.new("ShaderNodeMath"); inv.operation = "SUBTRACT"; inv.use_clamp = True; inv.inputs[0].default_value = 1.0; L.new(sep.outputs["Y"], inv.inputs[1])
        p = N.new("ShaderNodeMath"); p.operation = "POWER"; p.inputs[1].default_value = haerte; L.new(inv.outputs[0], p.inputs[0])
        rs = N.new("ShaderNodeTexNoise"); rs.name = "Rauschen"; rs.noise_dimensions = "4D"
        rs.inputs["Scale"].default_value = massstab; rs.inputs["Detail"].default_value = 2.0; rs.inputs["Roughness"].default_value = 0.55
        L.new(tc.outputs["Object"], rs.inputs["Vector"])
        mr = N.new("ShaderNodeMapRange"); mr.clamp = True
        mr.inputs["From Min"].default_value = 0.5 - 0.5 / kontrast; mr.inputs["From Max"].default_value = 0.5 + 0.5 / kontrast
        L.new(rs.outputs["Fac"], mr.inputs["Value"])
        mod = N.new("ShaderNodeMix"); mod.data_type = "FLOAT"; mod.clamp_factor = True; mod.inputs[0].default_value = anteil
        mod.inputs[2].default_value = 1.0; L.new(mr.outputs["Result"], mod.inputs[3])
        mal = N.new("ShaderNodeMath"); mal.operation = "MULTIPLY"; L.new(p.outputs[0], mal.inputs[0]); L.new(mod.outputs[0], mal.inputs[1])
        if unten_weich > 0:
            ein = N.new("ShaderNodeMapRange"); ein.interpolation_type = "SMOOTHSTEP"; ein.clamp = True
            L.new(sep.outputs["Y"], ein.inputs["Value"]); ein.inputs["From Min"].default_value = 0.0; ein.inputs["From Max"].default_value = unten_weich
            mal2 = N.new("ShaderNodeMath"); mal2.operation = "MULTIPLY"; L.new(mal.outputs[0], mal2.inputs[0]); L.new(ein.outputs["Result"], mal2.inputs[1])
            mal = mal2
        k = N.new("ShaderNodeMath"); k.operation = "MULTIPLY"; k.name = "Deckkraft"; k.inputs[1].default_value = deckkraft; L.new(mal.outputs[0], k.inputs[0])
        em = N.new("ShaderNodeEmission"); em.inputs["Color"].default_value = stil.farbe(hexfarbe)
        eins = N.new("ShaderNodeValue"); eins.name = "Staerke"; eins.outputs[0].default_value = 1.0
        L.new(_nur_kamera(N, L, eins.outputs[0]), em.inputs["Strength"])
        tr = N.new("ShaderNodeBsdfTransparent")
        mix = N.new("ShaderNodeMixShader"); L.new(k.outputs[0], mix.inputs[0]); L.new(tr.outputs[0], mix.inputs[1]); L.new(em.outputs[0], mix.inputs[2])
        out = N.new("ShaderNodeOutputMaterial"); L.new(mix.outputs[0], out.inputs["Surface"])
        _durchsichtig(m); m["stil_hex"] = hexfarbe
    return m


def _dunstfleck(praefix, name, hexfarbe, deckkraft, haerte, objekt_alpha):
    voll = naming.name("MA", praefix, name)
    m, neu = _leeres_material(voll)
    if neu:
        N, L = m.node_tree.nodes, m.node_tree.links
        maske = _maske_radial(N, L, haerte)
        k = N.new("ShaderNodeMath"); k.operation = "MULTIPLY"; k.name = "Deckkraft"; k.inputs[1].default_value = deckkraft; L.new(maske, k.inputs[0])
        if objekt_alpha:                                  # jede Rauchwolke blendet ueber ihre Objektfarbe (Alpha) ein und aus
            info = N.new("ShaderNodeObjectInfo")
            ka = N.new("ShaderNodeMath"); ka.operation = "MULTIPLY"; L.new(k.outputs[0], ka.inputs[0]); L.new(info.outputs["Alpha"], ka.inputs[1])
            k = ka
        em = N.new("ShaderNodeEmission"); em.inputs["Color"].default_value = stil.farbe(hexfarbe)
        eins = N.new("ShaderNodeValue"); eins.name = "Staerke"; eins.outputs[0].default_value = 1.0
        L.new(_nur_kamera(N, L, eins.outputs[0]), em.inputs["Strength"])
        tr = N.new("ShaderNodeBsdfTransparent")
        mix = N.new("ShaderNodeMixShader"); L.new(k.outputs[0], mix.inputs[0]); L.new(tr.outputs[0], mix.inputs[1]); L.new(em.outputs[0], mix.inputs[2])
        out = N.new("ShaderNodeOutputMaterial"); L.new(mix.outputs[0], out.inputs["Surface"])
        _durchsichtig(m); m["stil_hex"] = hexfarbe
    return m


def wolke(name, hexfarbe, deckkraft=0.7, haerte=0.8):
    """Weiche Wolke MA_Wolke_<Name>: leuchtet in eigener Farbe (wie der Himmel, unabhaengig vom Szenenlicht) und deckt
    halbdurchsichtig ab – kann also auch dunkler als der Himmel sein (Nachtwolke vor dem Mond)."""
    return _dunstfleck("Wolke", name, hexfarbe, deckkraft, haerte, False)


def rauch(name, hexfarbe, deckkraft=0.5, haerte=1.0):
    """Rauchwolke MA_Rauch_<Name>: wie wolke(), zusaetzlich mal Objekt-Alpha (object.color[3]) zum Ein- und Ausblenden je Wolke."""
    return _dunstfleck("Rauch", name, hexfarbe, deckkraft, haerte, True)


def lichtstaub(name, hexfarbe, staerke=1.0, spitze=(0.0, 3.0), richtung_grad=-90.0, laenge=3.0, breite_oben=0.3, breite_unten=2.0):
    """Staub, der nur im Lichtkegel sichtbar ist MA_Staub_<Name>: Leuchten mal Kegelmaske aus der WELTposition. Die Teilchen
    duerfen ueberall treiben – ausserhalb des Kegels sind sie unsichtbar, an seinem Rand laufen sie weich aus, nahe der
    Quelle sind sie am hellsten. spitze = (x, z) der Lichtquelle, richtung_grad wie licht.lichtkegel (-90 = nach unten)."""
    import math as _m
    voll = naming.name("MA", "Staub", name)
    m, neu = _leeres_material(voll)
    if neu:
        N, L = m.node_tree.nodes, m.node_tree.links
        def rechne(op, a, b=None):
            n = N.new("ShaderNodeMath"); n.operation = op
            for i, v in enumerate((a, b)):
                if v is None:
                    continue
                if isinstance(v, (int, float)):
                    n.inputs[i].default_value = v
                else:
                    L.new(v, n.inputs[i])
            return n.outputs[0]
        def bereich(wert, a, b, c, d):
            n = N.new("ShaderNodeMapRange"); n.interpolation_type = "SMOOTHSTEP"; n.clamp = True
            L.new(wert, n.inputs["Value"])
            n.inputs["From Min"].default_value, n.inputs["From Max"].default_value = a, b
            n.inputs["To Min"].default_value, n.inputs["To Max"].default_value = c, d
            return n.outputs["Result"]
        geo = N.new("ShaderNodeNewGeometry"); sep = N.new("ShaderNodeSeparateXYZ"); L.new(geo.outputs["Position"], sep.inputs[0])
        w = _m.radians(richtung_grad); c, s_ = _m.cos(w), _m.sin(w)
        dx = rechne("SUBTRACT", sep.outputs["X"], spitze[0]); dz = rechne("SUBTRACT", sep.outputs["Z"], spitze[1])
        laengs = rechne("ADD", rechne("MULTIPLY", dx, c), rechne("MULTIPLY", dz, s_))
        quer = rechne("ABSOLUTE", rechne("ADD", rechne("MULTIPLY", dx, -s_), rechne("MULTIPLY", dz, c)))
        t = rechne("DIVIDE", laengs, laenge)
        halb = rechne("ADD", rechne("MULTIPLY", t, (breite_unten - breite_oben) / 2), breite_oben / 2)
        r = rechne("DIVIDE", quer, halb)
        maske = rechne("MULTIPLY", rechne("MULTIPLY", bereich(r, 0.55, 1.0, 1.0, 0.0), bereich(t, 0.0, 0.12, 0.0, 1.0)), bereich(t, 0.55, 1.0, 1.0, 0.15))
        k = N.new("ShaderNodeMath"); k.operation = "MULTIPLY"; k.name = "Deckkraft"; k.use_clamp = True; k.inputs[1].default_value = staerke; L.new(maske, k.inputs[0])
        em = N.new("ShaderNodeEmission"); em.inputs["Color"].default_value = stil.farbe(hexfarbe)
        eins = N.new("ShaderNodeValue"); eins.name = "Staerke"; eins.outputs[0].default_value = 1.0
        L.new(_nur_kamera(N, L, eins.outputs[0]), em.inputs["Strength"])
        tr = N.new("ShaderNodeBsdfTransparent")
        mix = N.new("ShaderNodeMixShader"); L.new(k.outputs[0], mix.inputs[0]); L.new(tr.outputs[0], mix.inputs[1]); L.new(em.outputs[0], mix.inputs[2])
        out = N.new("ShaderNodeOutputMaterial"); L.new(mix.outputs[0], out.inputs["Surface"])
        _durchsichtig(m); m["stil_hex"] = hexfarbe
    return m


def palette_anlegen(stilname="folklore_horror"):
    """Legt fuer jede benannte Farbe des Stilprofils ein Papiermaterial an und gibt {Name: Material} zurueck."""
    p = stil.lade(stilname)["farben"]
    mats = {}
    for gruppe in ("figur", "tag", "daemmerung", "nacht", "innen_warm", "innen_nacht", "legende"):
        for key, hx in p[gruppe].items():
            mats[f"{gruppe}.{key}"] = papier(f"{gruppe.title().replace('_', '')}_{key.title().replace('_', '')}", hx)
    return mats
