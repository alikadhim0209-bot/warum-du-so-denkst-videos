"""Qualitaetspruefung einer Blender-Szene (Produktionsstufen "Bibliothek", "Layout" und "Animation").

Jede Pruefung liefert Meldungen mit Stufe 'fehler' (muss behoben werden) oder 'warnung' (ansehen).
Abgedeckte Fehlerklassen:
    veraenderte Gesichter / Kleidung   -> Fingerabdruck gegen bibliothek/manifest.json
    falsche Koerperproportionen        -> Masse gegen Stilprofil
    schwebende Objekte                 -> Unterkante gegen Boden
    fehlerhafte Bewegungen             -> Gelenkwinkel, Fussrutschen, Figur unter/ueber dem Boden
    fehlerhafte Kamerabewegungen       -> Kippen, Zoomgrenzen, Fahrtempo, Sprungdauer
    flackernde Materialien             -> verbotene Glanz-Shader, Flaechen in gleicher Tiefe
    fehlende Schatten                  -> Bodenschatten je Figur und je Monster
    Monster-Regeln der Style-Bible     -> Augen riesig, weit offen und unverdeckt, Pupille klein und rund,
                                          Augenringe und Falten vorhanden, Aussehen wie in der Bibliothek
    Technik                            -> Format, Bildrate, Farbmanagement, Namen
"""
import json
import math
import time
import bpy
from mathutils import Vector
from . import konfig, naming, stil, figur, bibliothek

VERBOTENE_KNOTEN = ("ShaderNodeBsdfPrincipled", "ShaderNodeBsdfGlossy", "ShaderNodeBsdfGlass", "ShaderNodeBsdfRefraction", "ShaderNodeBsdfAnisotropic", "ShaderNodeBsdfMetallic")


def _bb(o):
    if o.type != "MESH" or not o.data.vertices:
        return None
    pts = [o.matrix_world @ v.co for v in o.data.vertices]
    return (min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts), max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts))


def _familie(o):
    out = [o]
    for c in o.children:
        out += _familie(c)
    return out


def pruefe_namen(szene):
    m = []
    for typ, bloecke in (("Objekt", szene.objects), ("Material", bpy.data.materials), ("Knotengruppe", bpy.data.node_groups), ("Aktion", bpy.data.actions)):
        for b in bloecke:
            if typ == "Aktion" and not b.name.startswith("AN_"):
                if b.users and any(b.name.startswith(p) for p in ("RG_", "CA_", "FA_", "CH_", "FX_", "LT_", "EN_", "PR_", "VH_", "NG_", "Shader")):
                    continue                      # automatisch benannte Animationsdaten eines Objekts
            if typ == "Knotengruppe" and b.bl_idname != "ShaderNodeTree":
                continue
            if not naming.gueltig(b.name):
                m.append(("fehler", f"{typ} '{b.name}' folgt nicht dem Namenssystem"))
            elif len(b.name) > 4 and b.name[-4] == "." and b.name[-3:].isdigit():
                m.append(("fehler", f"{typ} '{b.name}' ist eine Blender-Kopie (.001) – doppelte Daten, bitte bibliothek.duplikate_aufloesen() ausfuehren"))
    return m


def pruefe_materialien(szene):
    m = []
    benutzt = {s.material for o in szene.objects if o.type == "MESH" for s in o.material_slots if s.material}
    for o in szene.objects:
        if o.type == "MESH" and not any(s.material for s in o.material_slots):
            m.append(("fehler", f"'{o.name}' hat kein Material"))
    for mat in benutzt:
        if not mat.name.startswith("MA_"):
            m.append(("fehler", f"Material '{mat.name}' stammt nicht aus der Materialbibliothek"))
        if mat.node_tree:
            for n in mat.node_tree.nodes:
                if n.bl_idname in VERBOTENE_KNOTEN:
                    m.append(("fehler", f"Material '{mat.name}' benutzt {n.bl_idname} (Glanz/Plastik-Look, Flimmergefahr)"))
    return m


def pruefe_figuren(szene, stilname="folklore_horror"):
    m = []
    soll = stil.lade(stilname)["figur_hauptfigur"]
    manifest = bibliothek.lies_manifest().get("figuren", {})
    for rig in [o for o in szene.objects if o.type == "ARMATURE" and o.get("studio_typ") == "figur"]:
        name = rig["studio_figur"]
        ms = figur.masse(rig)
        for key, tol in (("kopf_durchmesser", 0.012), ("mantel_breite", 0.015), ("beine_mit_schuhen", 0.02)):
            if abs(ms[key] - soll[key]) > tol:
                m.append(("fehler", f"Figur {name}: {key} = {ms[key]:.3f} H, Soll {soll[key]:.3f} +-{tol}"))
        if abs(abs(rig.scale.x) - rig.scale.z) > 1e-4 or abs(rig.scale.z - rig.scale.y) > 1e-4:
            m.append(("fehler", f"Figur {name}: ungleichmaessig skaliert {tuple(round(v, 3) for v in rig.scale)} (verzerrte Proportionen)"))
        teile = figur.teile(rig)
        eintrag = manifest.get(rig.get("studio_vorlage", name)) or {}
        soll_fp = (eintrag.get("outfits") or {}).get(rig.get("outfit", ""), eintrag.get("fingerabdruck") if not eintrag.get("outfits") else None)
        vorlage = {"fingerabdruck": soll_fp} if soll_fp else None
        if rig.get("outfit") not in figur.KLEIDUNG:
            m.append(("fehler", f"Figur {name}: Outfit '{rig.get('outfit')}' gibt es nicht im Kleiderschrank"))
        if vorlage:
            # Formvergleich im Ruhezustand: lokale Meshdaten und Farben, unabhaengig von Pose und Ort
            fp = bibliothek.fingerabdruck([_umbenannt(t, name, rig.get("studio_vorlage", name)) for t in teile])
            if fp != vorlage["fingerabdruck"]:
                m.append(("fehler", f"Figur {name}: Aussehen weicht von der Bibliothek ab (Fingerabdruck {fp} statt {vorlage['fingerabdruck']}) – Gesicht oder Kleidung veraendert"))
        else:
            m.append(("warnung", f"Figur {name}: kein Bibliothekseintrag zum Vergleich (manifest.json)"))
        if not any(c.name.startswith("FX_Schatten") for c in rig.children):
            m.append(("fehler", f"Figur {name}: Bodenschatten fehlt"))
        if rig.get("ausdruck") not in figur.AUSDRUECKE:
            m.append(("fehler", f"Figur {name}: unbekannter Gesichtsausdruck '{rig.get('ausdruck')}'"))
        sichtbar = [t for t in teile if t.name.startswith("FA_") and not t.hide_render and t.type == "MESH"]
        if not any(".Auge" in t.name or ".Ringauge" in t.name for t in sichtbar):
            m.append(("fehler", f"Figur {name}: kein Auge sichtbar"))
        if sum(1 for t in sichtbar if ".Mund_" in t.name) != 1:
            m.append(("fehler", f"Figur {name}: {sum(1 for t in sichtbar if '.Mund_' in t.name)} Muender sichtbar (genau einer erlaubt)"))
    return m


class _umbenannt:
    """Huelle, die ein Teil unter dem Namen der Bibliotheksvorlage erscheinen laesst (fuer den Fingerabdruck)."""

    def __init__(self, obj, ist, vorlage, ueberall=False):
        self.name = obj.name.replace(ist, vorlage) if ueberall and ist != vorlage else obj.name.replace(f"_{ist}.", f"_{vorlage}.", 1)
        self.type, self.data = obj.type, obj.data


DECKENDE_MATERIALIEN = ("MA_Papier", "MA_Verlauf", "MA_Leucht")          # Fleck, Schein, Schatten und Nebel sind durchscheinend


def _dreiecke(o):
    """Alle Dreiecke eines flachen Teils in Weltkoordinaten (x, z)."""
    o.data.calc_loop_triangles()
    pts = [o.matrix_world @ v.co for v in o.data.vertices]
    return [tuple((pts[i].x, pts[i].z) for i in t.vertices) for t in o.data.loop_triangles]


def _im_dreieck(px, pz, d):
    (ax, az), (bx, bz), (cx, cz) = d
    d1 = (px - bx) * (az - bz) - (ax - bx) * (pz - bz)
    d2 = (px - cx) * (bz - cz) - (bx - cx) * (pz - cz)
    d3 = (px - ax) * (cz - az) - (cx - ax) * (pz - az)
    return not ((d1 < 0 or d2 < 0 or d3 < 0) and (d1 > 0 or d2 > 0 or d3 > 0))


def monster_masse(wurzel):
    """Misst ein Monster in der Szene nach (Weltkoordinaten, aktuelles Bild).

    Liefert die halbe Gesichtsbreite, je Auge Groesse, Oeffnung, Iris- und Pupillenanteil, Rundheit der Pupille und den
    Anteil des Augapfels, den andere deckende Teile des Monsters verdecken, dazu die Zahl der Augenringe und Faltenlinien.
    Grundlage sind die Kennzeichen studio_teilart / studio_auge, die monster.Bau.teil() setzt.
    """
    teile = [t for t in wurzel.children if t.type == "MESH" and not t.hide_render]
    kiste = {t.name: _bb(t) for t in teile}
    teile = [t for t in teile if kiste[t.name]]
    art = lambda a: [t for t in teile if t.get("studio_teilart") == a]
    gesicht = [kiste[t.name] for t in art("gesicht")]
    halb = max((b[3] - b[0]) / 2 for b in gesicht) if gesicht else None
    deckend = [t for t in teile if any(s.material and s.material.name.startswith(DECKENDE_MATERIALIEN) for s in t.material_slots)]
    augen = {}
    for apfel in art("augapfel"):
        key = apfel.get("studio_auge") or apfel.name
        b = kiste[apfel.name]
        cx, cz, a, c = (b[0] + b[3]) / 2, (b[2] + b[5]) / 2, (b[3] - b[0]) / 2, (b[5] - b[2]) / 2
        e = {"radius": a, "offen": c / a if a else 0.0, "zu_gesicht": a / halb if halb else None, "iris": None, "rand": None, "pupille": None, "rund": None}
        iris = [kiste[t.name] for t in art("iris") if t.get("studio_auge") == key]
        pup = [kiste[t.name] for t in art("pupille") if t.get("studio_auge") == key]
        if iris:
            i = iris[0]
            ri = max(i[3] - i[0], i[5] - i[2]) / 2
            e["iris"] = ri / a
            e["rand"] = min(i[0] - b[0], b[3] - i[3], i[2] - b[2], b[5] - i[5]) / a          # schmalste Stelle des sichtbaren Weiss um die Iris
            if pup and ri:
                q = pup[0]
                pw, ph = q[3] - q[0], q[5] - q[2]
                e["pupille"] = max(pw, ph) / 2 / ri
                e["rund"] = min(pw, ph) / max(pw, ph) if max(pw, ph) else 0.0
        # verdeckter Anteil: Messpunkte im Augapfel gegen alle deckenden Teile, die davor liegen und nicht zum Auge gehoeren
        davor = [(t, _dreiecke(t)) for t in deckend if t.get("studio_auge") != key and kiste[t.name][1] < b[1] - 1e-5
                 and kiste[t.name][0] < b[3] and b[0] < kiste[t.name][3] and kiste[t.name][2] < b[5] and b[2] < kiste[t.name][5]]
        punkte = [(cx, cz)] + [(cx + a * rho * math.cos(2 * math.pi * (k + 0.5 * j) / n), cz + c * rho * math.sin(2 * math.pi * (k + 0.5 * j) / n))
                               for j, (rho, n) in enumerate(((0.25, 6), (0.5, 12), (0.75, 18), (0.95, 24))) for k in range(n)]
        treffer = {}
        zu = 0
        for px, pz in punkte:
            for t, dreiecke in davor:
                if any(_im_dreieck(px, pz, d) for d in dreiecke):
                    treffer[t.name] = treffer.get(t.name, 0) + 1
                    zu += 1
                    break
        e["verdeckt"] = zu / len(punkte)
        e["verdeckt_von"] = max(treffer, key=treffer.get) if treffer else None
        augen[key] = e
    fest = [kiste[t.name] for t in deckend]                              # weiche Flecken (Saumschmutz, Schatten) zaehlen nicht als Unterkante
    return {"halbe_gesichtsbreite": halb, "augen": augen, "augenringe": len(art("augenring")), "faltenlinien": sum(len(t.data.polygons) for t in art("falten")),
            "unten": min(k[2] for k in fest) if fest else None, "schatten": any(c.name.startswith("FX_Schatten") for c in wurzel.children)}


def pruefe_monster(szene, stilname="folklore_horror"):
    """Monster: Augenregel und Gesichtszuege der Style-Bible, Aussehen gegen die Bibliothek, Schatten, Stand auf dem Boden."""
    m = []
    soll = stil.lade(stilname)["monster"]
    manifest = bibliothek.lies_manifest().get("monster", {})
    for wurzel in [o for o in szene.objects if o.get("studio_typ") == "monster"]:
        name = wurzel["studio_figur"]
        vorlage = wurzel.get("studio_vorlage", name)
        ms = monster_masse(wurzel)
        if abs(abs(wurzel.scale.x) - wurzel.scale.z) > 1e-4 or abs(wurzel.scale.z - wurzel.scale.y) > 1e-4:
            m.append(("fehler", f"Monster {name}: ungleichmaessig skaliert {tuple(round(v, 3) for v in wurzel.scale)} (verzerrte Proportionen)"))
        if not ms["augen"]:
            m.append(("fehler", f"Monster {name}: kein Auge gefunden – leere Augenhoehlen sind nicht erlaubt (Regel: Augen immer riesig und weit offen)"))
        if ms["halbe_gesichtsbreite"] is None:
            m.append(("fehler", f"Monster {name}: kein Teil als Gesicht gekennzeichnet (art='gesicht') – Augengroesse nicht pruefbar"))
        for key, e in sorted(ms["augen"].items()):
            if e["zu_gesicht"] is not None and e["zu_gesicht"] < soll["auge_zu_halber_gesichtsbreite_min"]:
                m.append(("fehler", f"Monster {name}: {key} zu klein – Augenradius {e['zu_gesicht']:.2f} der halben Gesichtsbreite, mindestens {soll['auge_zu_halber_gesichtsbreite_min']} (Regel: Augen riesig)"))
            if e["offen"] < soll["auge_hoehe_zu_breite_min"]:
                m.append(("fehler", f"Monster {name}: {key} nicht weit offen – Hoehe/Breite {e['offen']:.2f}, mindestens {soll['auge_hoehe_zu_breite_min']}"))
            if e["iris"] is None or e["pupille"] is None:
                m.append(("fehler", f"Monster {name}: {key} ohne Iris oder Pupille"))
                continue
            if e["iris"] > soll["iris_zu_augapfel_max"] or e["rand"] < soll["weiss_um_iris_min"]:
                m.append(("fehler", f"Monster {name}: {key} – Iris {e['iris']:.2f} des Augapfels, schmalster weisser Rand {e['rand']:.2f} (hoechstens {soll['iris_zu_augapfel_max']}, Rand mindestens {soll['weiss_um_iris_min']}): das Weisse muss rundum sichtbar sein"))
            lo, hi = soll["pupille_zu_iris_grenzen"]
            if e["rund"] < soll["pupille_rundheit_min"]:
                m.append(("fehler", f"Monster {name}: {key} – Pupille nicht rund (Schlitz- oder Querpupille, Seitenverhaeltnis {e['rund']:.2f}, mindestens {soll['pupille_rundheit_min']})"))
            elif e["pupille"] > hi:
                m.append(("fehler", f"Monster {name}: {key} – Pupille zu gross: {e['pupille']:.2f} des Irisradius, hoechstens {hi} (Regel: Pupille klein)"))
            elif e["pupille"] < lo:
                m.append(("fehler", f"Monster {name}: {key} – Pupille kaum sichtbar: {e['pupille']:.2f} des Irisradius, mindestens {lo}"))
            if e["verdeckt"] > soll["augapfel_verdeckt_max"]:
                m.append(("fehler", f"Monster {name}: {key} zu {e['verdeckt'] * 100:.0f} % verdeckt von '{e['verdeckt_von']}' (hoechstens {soll['augapfel_verdeckt_max'] * 100:.0f} %)"))
        if ms["augen"] and ms["augenringe"] < len(ms["augen"]):
            m.append(("fehler", f"Monster {name}: Augenringe fehlen ({ms['augenringe']} fuer {len(ms['augen'])} Augen)"))
        if ms["faltenlinien"] < soll["faltenlinien_min"]:
            m.append(("fehler", f"Monster {name}: Gesicht zu glatt – {ms['faltenlinien']} Faltenlinien, mindestens {soll['faltenlinien_min']}"))
        if not ms["schatten"]:
            m.append(("fehler", f"Monster {name}: Bodenschatten fehlt"))
        if ms["unten"] is not None and ms["unten"] > soll["bodenabstand_max_m"] and not wurzel.get("schwebt_erlaubt"):
            m.append(("fehler", f"Monster {name}: schwebt {ms['unten'] * 100:.1f} cm ueber dem Boden (hoechstens {soll['bodenabstand_max_m'] * 100:.0f} cm; fuer schwebende Geister 'schwebt_erlaubt' setzen)"))
        elif ms["unten"] is not None and ms["unten"] < -0.10:
            m.append(("fehler", f"Monster {name}: steckt {-ms['unten'] * 100:.1f} cm im Boden"))
        eintrag = manifest.get(vorlage)
        if eintrag:
            fp = bibliothek.fingerabdruck([_umbenannt(t, name, vorlage, ueberall=True) for t in wurzel.children])
            if fp != eintrag["fingerabdruck"]:
                m.append(("fehler", f"Monster {name}: Aussehen weicht von der Bibliothek ab (Fingerabdruck {fp} statt {eintrag['fingerabdruck']}) – Monster veraendert oder Bibliothek nicht neu gebaut (skripte/01_bibliothek_bauen.py)"))
        else:
            m.append(("warnung", f"Monster {name}: kein Bibliothekseintrag zum Vergleich (manifest.json)"))
    return m


def pruefe_schweben(szene, bilder=None):
    m = []
    bilder = bilder or [szene.frame_current]
    merken = szene.frame_current
    for f in bilder:
        szene.frame_set(f)
        for o in szene.objects:
            if o.parent is not None or o.get("schwebt_erlaubt") or o.type not in ("MESH", "ARMATURE"):
                continue
            if o.name.startswith(("FX_", "LT_", "CA_")):
                continue
            if o.type == "ARMATURE":
                z = o.matrix_world.translation.z
                unten = z
            else:
                kisten = [b for b in (_bb(x) for x in _familie(o)) if b]
                if not kisten:
                    continue
                unten = min(b[2] for b in kisten)
            if unten > 0.03:
                m.append(("fehler", f"Bild {f}: '{o.name}' schwebt {unten * 100:.1f} cm ueber dem Boden"))
            elif unten < -0.6 and not o.name.startswith("EN_"):
                m.append(("fehler", f"Bild {f}: '{o.name}' steckt {-unten * 100:.1f} cm im Boden"))
    szene.frame_set(merken)
    return m


def pruefe_bewegung(szene):
    """Gelenkwinkel und Fussrutschen ueber den ganzen Bildbereich."""
    m = []
    grenzen = {"bein.L": 60, "bein.R": 60, "arm.L": 175, "arm.R": 175, "kopf": 25, "koerper": 20, "schal": 70}
    rigs = [o for o in szene.objects if o.type == "ARMATURE" and o.get("studio_typ") == "figur"]
    if not rigs or szene.frame_end <= szene.frame_start:
        return m
    merken = szene.frame_current
    fps = szene.render.fps
    vorher = {}
    schlimm = {}
    for f in range(szene.frame_start, szene.frame_end + 1):
        szene.frame_set(f)
        for rig in rigs:
            H = rig["koerperhoehe"]
            for pb in rig.pose.bones:
                i, s = rig["achsen"][pb.name]["tiefe"]
                w = abs(math.degrees(pb.matrix_basis.to_euler("XYZ")[i]))
                if w > grenzen.get(pb.name, 180) and (rig.name, pb.name) not in schlimm:
                    schlimm[(rig.name, pb.name)] = (f, w)
            x = rig.matrix_world.translation.x
            bein = abs(math.degrees(rig.pose.bones["bein.L"].matrix_basis.to_euler("XYZ")[rig["achsen"]["bein.L"]["tiefe"][0]]))
            if rig.name in vorher:
                v = abs(x - vorher[rig.name][0]) * fps / H                 # Koerperhoehen pro Sekunde
                if v > 0.08 and bein < 2.0 and vorher[rig.name][1] < 2.0 and ("rutscht", rig.name) not in schlimm:
                    schlimm[("rutscht", rig.name)] = (f, v)
            vorher[rig.name] = (x, bein)
    for key, (f, w) in schlimm.items():
        if key[0] == "rutscht":
            m.append(("fehler", f"{key[1]}: gleitet ab Bild {f} mit {w:.2f} Koerperhoehen/s ueber den Boden, ohne die Beine zu bewegen"))
        else:
            m.append(("fehler", f"{key[0]}: Gelenk '{key[1]}' bei Bild {f} um {w:.0f} Grad gedreht (Grenze {grenzen[key[1]]})"))
    szene.frame_set(merken)
    return m


def pruefe_kamera(szene, stilname="folklore_horror"):
    m = []
    cam = szene.camera
    if cam is None:
        return [("fehler", "keine Kamera gesetzt")]
    merken = szene.frame_current
    fps = szene.render.fps
    lo, hi = konfig.BILDHOEHE_GRENZEN
    werte = []
    for f in range(szene.frame_start, szene.frame_end + 1):
        szene.frame_set(f)
        rot = [math.degrees(a) for a in cam.matrix_world.to_euler("XYZ")]
        if abs(rot[0] - 90) > 0.1 or abs(rot[1]) > 0.1 or abs(rot[2]) > 0.1:
            m.append(("fehler", f"Bild {f}: Kamera gekippt/gedreht {tuple(round(r, 2) for r in rot)} (Stil: nie)")); break
        loc = cam.matrix_world.translation
        werte.append((f, loc.x, loc.z, konfig.SENSOR_HOEHE * konfig.KAMERA_ABSTAND / cam.data.lens, loc.y))
    for f, x, z, h, y in werte:
        if not (lo - 1e-6 <= h <= hi + 1e-6):
            m.append(("fehler", f"Bild {f}: Bildhoehe {h:.2f} m ausserhalb {lo}–{hi} m")); break
        if abs(y + konfig.KAMERA_ABSTAND) > 0.3:
            m.append(("warnung", f"Bild {f}: Kameraabstand {abs(y):.2f} m statt {konfig.KAMERA_ABSTAND} m")); break
    # Fahrtempo: schnelle Abschnitte muessen kurze Spruenge sein
    schnell, i = [], 1
    rate = [0.0]
    for (f0, x0, z0, h0, _), (f1, x1, z1, h1, _) in zip(werte, werte[1:]):
        zoom = abs(math.log(h0 / h1)) * 100 * fps
        fahrt = math.hypot(x1 - x0, z1 - z0) / (h0 * konfig.BREITE / konfig.HOEHE) * 100 * fps
        rate.append(max(zoom, fahrt))
    k = 1
    while k < len(rate):
        if rate[k] > 25.0:
            j = k
            while j + 1 < len(rate) and rate[j + 1] > 8.0:
                j += 1
            if j - k + 1 > 40:
                m.append(("warnung", f"Bilder {werte[k][0]}–{werte[j][0]}: sehr schnelle Kamerafahrt ueber {j - k + 1} Bilder (Spruenge der Referenz dauern 10–35 Bilder)"))
            k = j + 1
        else:
            k += 1
    if werte and max(rate) < 0.05 and szene.frame_end - szene.frame_start > fps * 3:
        m.append(("warnung", "Kamera steht ueber die ganze Szene still (Referenz: 53–91 % der Einstellungen mit Fahrt)"))
    szene.frame_set(merken)
    return m


def pruefe_licht(szene):
    m = []
    if not szene.get("studio_stimmung"):
        m.append(("fehler", "keine Lichtstimmung gesetzt (licht.stimmung)"))
    lampen = [o for o in szene.objects if o.type == "LIGHT"]
    for l in lampen:
        if l.data.use_shadow and not l.get("schatten_erlaubt"):
            m.append(("fehler", f"Lampe '{l.name}' wirft Schlagschatten (Stil: nur Bodenschatten)"))
        if l.matrix_world.translation.y > 0.0:
            m.append(("warnung", f"Lampe '{l.name}' steht hinter der Spielebene und trifft die Papierflaechen von hinten"))
    gruppen = [g.name for g in bpy.data.node_groups if g.name.startswith("NG_Szenenlicht")]
    if len(gruppen) != 1:
        m.append(("fehler", f"{len(gruppen)} Szenenlicht-Gruppen vorhanden ({', '.join(gruppen)}) – Teile der Szene haetten unterschiedliches Licht"))
    if len(lampen) > 12:
        m.append(("warnung", f"{len(lampen)} Lampen in der Szene (Renderzeit)"))
    return m


def pruefe_flimmern(szene):
    """Flaechen verschiedener Teile in (fast) gleicher Tiefe, die sich ueberdecken, flimmern beim Rendern."""
    m = []
    daten = []
    for o in szene.objects:
        if o.type == "MESH" and not o.hide_render:
            b = _bb(o)
            if b and (b[4] - b[1]) < 0.002 and (b[5] - b[2]) > 0.002:          # aufrechte, flache Teile
                daten.append((o, b))
    daten.sort(key=lambda t: t[1][1])
    for i, (o, b) in enumerate(daten):
        for p, c in daten[i + 1:]:
            if c[1] - b[1] > 0.0015:
                break
            gleich = {x.material for x in o.material_slots} == {x.material for x in p.material_slots}        # gleiche Farbe kann nicht flimmern
            if not gleich and b[0] < c[3] and c[0] < b[3] and b[2] < c[5] and c[2] < b[5]:
                m.append(("warnung", f"'{o.name}' und '{p.name}' liegen in gleicher Tiefe uebereinander (Abstand {abs(c[1] - b[1]) * 1000:.1f} mm) – Flimmergefahr"))
                if len(m) > 12:
                    return m + [("warnung", "... weitere gleichartige Stellen")]
    return m


def pruefe_technik(szene):
    m = []
    r = szene.render
    if (r.resolution_x, r.resolution_y) != (konfig.BREITE, konfig.HOEHE):
        m.append(("fehler", f"Aufloesung {r.resolution_x}x{r.resolution_y} statt {konfig.BREITE}x{konfig.HOEHE}"))
    if r.fps not in (30, 60) or abs(r.fps_base - 1.0) > 1e-6:
        m.append(("fehler", f"Bildrate {r.fps / r.fps_base:.2f} statt 30 (oder 60)"))
    if szene.view_settings.view_transform != konfig.FARBRAUM_ANSICHT:
        m.append(("fehler", f"Farbansicht '{szene.view_settings.view_transform}' statt '{konfig.FARBRAUM_ANSICHT}' (Farben wuerden verfaelscht)"))
    if szene.world and tuple(round(c, 4) for c in szene.world.color) != (0.0, 0.0, 0.0):
        m.append(("warnung", "Welt ist nicht schwarz – Umgebungslicht kommt aus NG_Szenenlicht, nicht aus der Welt"))
    return m


PRUEFUNGEN = [("Namenssystem", pruefe_namen), ("Materialien", pruefe_materialien), ("Figuren (Gesicht, Kleidung, Proportionen, Schatten)", pruefe_figuren),
              ("Monster (Augen, Gesichtszuege, Aussehen, Schatten)", pruefe_monster),
              ("Schwebende Objekte", pruefe_schweben), ("Bewegungen", pruefe_bewegung), ("Kamera", pruefe_kamera), ("Licht", pruefe_licht),
              ("Flimmergefahr", pruefe_flimmern), ("Technik", pruefe_technik)]


def pruefe(szene=None, stufe="Layout"):
    szene = szene or bpy.context.scene
    bpy.context.view_layer.update()
    ergebnis = {"stufe": stufe, "szene": szene.name, "datei": bpy.data.filepath or "(ungespeichert)", "zeit": time.strftime("%Y-%m-%d %H:%M:%S"),
                "blender": bpy.app.version_string, "bildbereich": [szene.frame_start, szene.frame_end], "pruefungen": []}
    for titel, fn in PRUEFUNGEN:
        try:
            meld = fn(szene)
        except Exception as e:                                   # eine kaputte Pruefung darf den Bericht nicht verhindern
            meld = [("fehler", f"Pruefung abgebrochen: {type(e).__name__}: {e}")]
        status = "fehler" if any(s == "fehler" for s, _ in meld) else ("warnung" if meld else "ok")
        ergebnis["pruefungen"].append({"titel": titel, "status": status, "meldungen": [{"stufe": s, "text": t} for s, t in meld]})
    stati = [p["status"] for p in ergebnis["pruefungen"]]
    ergebnis["ergebnis"] = "durchgefallen" if "fehler" in stati else ("bestanden mit Hinweisen" if "warnung" in stati else "bestanden")
    return ergebnis


def als_markdown(e):
    z = [f"# Qualitaetsbericht – Stufe {e['stufe']}", "", f"- Szene: `{e['szene']}`", f"- Datei: `{e['datei']}`", f"- Zeitpunkt: {e['zeit']}", f"- Blender: {e['blender']}",
         f"- Bildbereich: {e['bildbereich'][0]}–{e['bildbereich'][1]}", f"- **Ergebnis: {e['ergebnis']}**", "", "| Pruefung | Status | Meldungen |", "|---|---|---|"]
    zeichen = {"ok": "bestanden", "warnung": "Hinweis", "fehler": "FEHLER"}
    for p in e["pruefungen"]:
        z.append(f"| {p['titel']} | {zeichen[p['status']]} | {len(p['meldungen'])} |")
    for p in e["pruefungen"]:
        if p["meldungen"]:
            z += ["", f"## {p['titel']}", ""]
            z += [f"- **{m['stufe']}**: {m['text']}" for m in p["meldungen"]]
    return "\n".join(z) + "\n"


def schreibe(e, pfad_ohne_endung):
    with open(str(pfad_ohne_endung) + ".json", "w", encoding="utf-8") as f:
        json.dump(e, f, indent=1, ensure_ascii=False)
    with open(str(pfad_ohne_endung) + ".md", "w", encoding="utf-8") as f:
        f.write(als_markdown(e))
