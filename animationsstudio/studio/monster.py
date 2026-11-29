"""Monster-Baukasten.

Monster sind der Gegenpol zu den schlichten Papierpuppen: ueberlang, detailliert, mit Verlaeufen,
einzelnen Straehnen und ausgearbeiteten Augen (Style-Bible, Abschnitt Charakterstil).
Jedes Monster ist eine Familie flacher Teile CH_<Name>.<Teil>, die starr an den Knochen eines Skeletts RG_<Name>
haengen (wie bei der Hauptfigur). Alle Masse in Metern.

Vorhanden:  Mittagsfrau (Lausitz) · Krampus (Alpenraum) · Nachtkrapp (Sueddeutschland / Oesterreich)
Knochen:    wurzel, koerper, kopf, blick (Iris und Pupille beider Augen) – dazu je Monster eigene:
            Mittagsfrau  arm.L, arm.R (Sichel), haar
            Krampus      bein.L, bein.R, arm.L, arm.R (Rute), glocken, zunge
            Nachtkrapp   bein.L, bein.R, fluegel.L, fluegel.R, schwanz
Bewegungen dazu: studio/monsterbewegung.py
"""
import math
import random
import bpy
from . import formen as F, material, naming, licht, figur, szene as _szene


class Bau:
    """Schichtet die Teile eines Monsters (jedes neue Teil liegt ein Stueck vor dem vorigen) und haengt sie an ein Skelett.

    Ablauf im Bauplan:  b.gelenk(...) legt Knochen an  ·  b.glied = "kopf" waehlt den Knochen fuer die folgenden Teile  ·
    b.teil(...) baut ein Teil  ·  b.fertig(...) erzeugt das Skelett RG_<Name> und bindet alle Teile.
    """

    def __init__(self, name, eigen=0.0, schritt=0.003):
        self.name, self.eigen, self.schritt, self.n = name, eigen, schritt, 0
        self.col = _szene.sammlung("COL_Figuren")
        self.glied = "koerper"
        self.gelenke = {"wurzel": ((0.0, 0.0), None)}
        self.grenzen = {}
        self.zuordnung = []
        self.merkmale = {}

    def gelenk(self, name, drehpunkt, eltern="koerper", grenze=None):
        """Knochen mit Drehpunkt (x, z). Alle Knochen stehen senkrecht – so gelten fuer jeden dieselben Achsen.
        grenze = groesster erlaubter Drehwinkel in Grad (prueft die Szenenpruefung)."""
        self.gelenke[name] = (drehpunkt, eltern)
        if grenze is not None:
            self.grenzen[name] = float(grenze)

    def teil(self, key, umrisse, mat, art=None, auge=None, glied=None):
        """art kennzeichnet, was das Teil ist ('gesicht', 'augapfel', 'iris', 'pupille', 'augenring', 'falten'),
        auge nennt das Auge, zu dem es gehoert. Die Szenenpruefung misst daran die Monster-Regeln der Style-Bible nach.
        glied = Knochen, an dem das Teil haengt (Standard: der zuletzt mit b.glied gewaehlte)."""
        if umrisse and isinstance(umrisse[0][0], (int, float)):
            umrisse = [umrisse]
        self.n += 1
        o = F.flaechen(naming.name("CH", self.name, teil=key), umrisse, mat, (0.0, -self.schritt * self.n, 0.0), self.col)
        self.zuordnung.append((o, glied or self.glied))
        if art:
            o["studio_teilart"] = art
        if auge:
            o["studio_auge"] = auge
        return o

    def mat(self, key, hexfarbe, leuchten=None, licht_anteil=1.0):
        return material.papier(f"{self.name}_{key}", hexfarbe, licht=licht_anteil, leuchten=self.eigen if leuchten is None else leuchten)

    def verlauf(self, key, hex_a, hex_b, form="kreis", haerte=1.0, mitte=0.5, leuchten=None):
        return material.verlauf(f"{self.name}_{key}", hex_a, hex_b, form, haerte, leuchten=self.eigen if leuchten is None else leuchten, mitte=mitte)

    def fleck(self, key, hexfarbe, deckkraft=0.6, haerte=1.5, leuchten=None):
        return material.fleck(f"{self.name}_{key}", hexfarbe, deckkraft, haerte, leuchten)

    def fertig(self, x, tiefe, schatten_breite, schatten_tiefe):
        arm = bpy.data.armatures.new(naming.name("RG", self.name))
        rig = bpy.data.objects.new(naming.name("RG", self.name), arm)
        self.col.objects.link(rig)
        bpy.context.view_layer.objects.active = rig
        bpy.ops.object.mode_set(mode="EDIT")
        for n, ((gx, gz), eltern) in self.gelenke.items():
            kn = arm.edit_bones.new(n)
            kn.head, kn.tail = (gx, 0.0, gz), (gx, 0.0, gz + 0.2)
            kn.roll = 0.0
            if eltern:
                kn.parent = arm.edit_bones[eltern]
        bpy.ops.object.mode_set(mode="OBJECT")
        for pb in rig.pose.bones:
            pb.rotation_mode = "XYZ"
        rig.display_type = "WIRE"
        rig.hide_render = True
        for o, knochen in self.zuordnung:
            figur._binde(o, rig, knochen if knochen in self.gelenke else "koerper")
        rig["studio_typ"] = "monster"
        rig["studio_figur"] = self.name
        rig["achsen"] = figur._knochen_achsen(rig)
        rig["gelenkgrenzen"] = self.grenzen
        rig["teile"] = self.n
        for k, v in self.merkmale.items():
            rig[k] = v
        licht.bodenschatten(self.name, schatten_breite, schatten_tiefe, eltern=rig, deckkraft=0.4)
        rig.location = (x, tiefe, 0.0)
        return rig


def auge(b, key, cx, cz, r, iris=("#e6d27a", "#6b5a1c"), sklera=("#f3efd9", "#b9ad8c"), pupille=0.3, form="rund", adern=5,
         lidfarbe="#2a2520", glanz=True, unterlid=None, leuchten=None, seed=1):
    """Ausgearbeitetes Auge: Lidrand, Augapfel mit Verlauf, Adern, Iris mit Strahlen, Pupille, Glanzpunkt.

    Stilregel fuer alle Monster (Vorgabe vom 29.11.2026, Vorbild Mittagsfrau): Augen RIESIG und weit aufgerissen –
    der Augapfel ist rund um die Iris sichtbar –, die Pupille KLEIN (pupille 0.17–0.25 des Irisradius).
    Richtwert fuer die Groesse: Augenradius = 0.26–0.30 der halben Kopfbreite.
    """
    rnd = random.Random(seed)
    b.teil(key + "_Lid", F.ellipse(r * 1.14, r * 1.06, 40, cx, cz), b.mat("Lid", lidfarbe), auge=key)
    b.teil(key + "_Weiss", F.ellipse(r, r * 0.93, 40, cx, cz), b.verlauf("Augapfel", sklera[0], sklera[1], "kreis", 2.4, leuchten=leuchten), art="augapfel", auge=key)
    if adern:
        ad = []
        for i in range(adern):
            a = 2 * math.pi * (i + rnd.uniform(-0.3, 0.3)) / adern
            p0 = (cx + r * 0.97 * math.cos(a), cz + r * 0.90 * math.sin(a))
            a2 = a + rnd.uniform(-0.35, 0.35)
            p2 = (cx + r * 0.50 * math.cos(a2), cz + r * 0.47 * math.sin(a2))
            p1 = ((p0[0] + p2[0]) / 2 + rnd.uniform(-1, 1) * r * 0.10, (p0[1] + p2[1]) / 2 + rnd.uniform(-1, 1) * r * 0.10)
            ad.append(F.band([p0, p1, p2], r * 0.05, 0.0))
            ad.append(F.band([p1, (p1[0] + rnd.uniform(-1, 1) * r * 0.2, p1[1] + rnd.uniform(-1, 1) * r * 0.2)], r * 0.03, 0.0))
        b.teil(key + "_Adern", ad, b.mat("Ader", "#a8392f"), auge=key)
    ri = r * 0.56
    blick = "blick" if "blick" in b.gelenke else None                # Iris, Pupille und Glanz wandern mit dem Blick
    b.merkmale["blick_max"] = min(b.merkmale.get("blick_max", 1.0), r * 0.30)
    b.teil(key + "_Iris", F.kreis(ri, 36, cx, cz), b.verlauf("Iris", iris[0], iris[1], "kreis", 2.6, leuchten=leuchten), art="iris", auge=key, glied=blick)
    strahlen = [F.strich((cx + ri * 0.42 * math.cos(a), cz + ri * 0.42 * math.sin(a)), (cx + ri * 0.94 * math.cos(a), cz + ri * 0.94 * math.sin(a)), ri * 0.04)
                for a in [2 * math.pi * i / 20 for i in range(20)]]
    b.teil(key + "_Iris_Strahlen", strahlen, b.mat("Iris_Strahl", iris[1], leuchten=leuchten), auge=key, glied=blick)
    if form == "quer":
        pup = F.rundrechteck(ri * 1.55, ri * 0.46, ri * 0.2, 5, cx, cz)
    elif form == "hoch":
        pup = F.ellipse(ri * 0.24, ri * 0.92, 24, cx, cz)
    else:
        pup = F.kreis(ri * pupille, 24, cx, cz)
    b.teil(key + "_Pupille", pup, b.mat("Pupille", "#050505", leuchten=0.0, licht_anteil=0.0), art="pupille", auge=key, glied=blick)
    if glanz:
        b.teil(key + "_Glanz", F.kreis(r * 0.085, 14, cx - r * 0.24, cz + r * 0.27), material.leucht(f"{b.name}_Glanz", "#ffffff", 1.0), auge=key, glied=blick)
    if unterlid:
        b.teil(key + "_Unterlid", F.bogen(r * 1.10, 205, 335, r * 0.07, 14, cx, cz), b.mat("Unterlid", unterlid), auge=key)


def augenringe(b, key, cx, cz, r, schatten="#3b3340", linie="#55505a", deck=0.6, saecke=3, hell=None, leuchten=None, material_name="Augenring"):
    """Augenringe: weicher dunkler Halbmond unter dem Auge und mehrere Tränensack-Falten darunter."""
    b.teil(key + "_Ring", F.ellipse(r * 1.75, r * 1.05, 28, cx, cz - r * 1.05), b.fleck(material_name, schatten, deck, 1.15, leuchten), art="augenring")
    falten = [F.linse(F.bogenpunkte(cx, cz, r * (1.42 + 0.34 * k), 212 + 6 * k, 328 - 6 * k, 9, r * (1.30 + 0.36 * k)), r * (0.20 - 0.035 * k)) for k in range(saecke)]
    b.teil(key + "_Saecke", falten, b.mat("Faltenlinie", linie), art="falten")
    if hell:
        b.teil(key + "_Wulst", [F.linse(F.bogenpunkte(cx, cz, r * (1.60 + 0.34 * k), 222, 318, 8, r * (1.48 + 0.36 * k)), r * 0.11) for k in range(saecke - 1)], b.mat("Faltenlicht", hell))


def kraehenfuesse(b, key, cx, cz, r, sx, linie="#55505a", anzahl=3):
    """Kleine Faeltchen am aeusseren Augenwinkel."""
    out = []
    for k in range(anzahl):
        w = math.radians((k - (anzahl - 1) / 2) * 26)
        x0, z0 = cx + sx * r * 1.22, cz + r * 0.25 * math.sin(w)
        out.append(F.linse([(x0, z0), (x0 + sx * r * 0.95 * math.cos(w), z0 + r * 0.95 * math.sin(w))], r * 0.14))
    b.teil(key + "_Faeltchen", out, b.mat("Faltenlinie", linie), art="falten")


def _ringe(stuetz, w0, anzahl, teile=8):
    """Querrillen entlang eines spitz zulaufenden Bandes (Horn)."""
    linie = F.glatt(stuetz, teile, geschlossen=False)
    n = len(linie)
    out = []
    for k in range(1, anzahl + 1):
        i = int(n * k / (anzahl + 2))
        (xa, za), (xb, zb) = linie[max(0, i - 1)], linie[min(n - 1, i + 1)]
        dx, dz = xb - xa, zb - za
        l = math.hypot(dx, dz) or 1e-9
        w = w0 * (1 - i / (n - 1)) / 2 * 0.86
        x, z = linie[i]
        out.append(F.strich((x - dz / l * w, z + dx / l * w), (x + dz / l * w, z - dx / l * w), 0.012))
    return out


# ====================================================================== MITTAGSFRAU
def baue_mittagsfrau(name="Mittagsfrau", x=0.0, tiefe=0.0):
    """Lange, duerre Frau in Weiss mit Sichel und Aehrenkranz. Kalkweisses Gesicht, weit aufgerissene Augen, schmales Laecheln. Hoehe 2,48 m."""
    b = Bau(name, eigen=0.05)
    haut, haut_d = "#ece9dd", "#a7ac98"
    stroh, stroh_d = "#dcc77e", "#a58c46"
    rnd = random.Random(3)
    b.gelenk("koerper", (0.0, 1.90), "wurzel", grenze=10)          # haengt wie an einem Faden: der Saum pendelt, der Kopf bleibt ruhig
    b.gelenk("arm.L", (0.205, 1.93), grenze=70)
    b.gelenk("arm.R", (-0.205, 1.93), grenze=110)
    b.gelenk("kopf", (0.0, 2.10), grenze=28)
    b.gelenk("haar", (0.0, 2.44), "kopf", grenze=20)
    b.gelenk("blick", (0.0, 2.303), "kopf", grenze=1)
    b.merkmale["schwebt_erlaubt"] = True                           # sie geht nicht, sie gleitet knapp ueber dem Boden

    b.glied = "haar"
    b.teil("Haar_Hinten", F.glatt([(0, 2.50), (-0.15, 2.44), (-0.215, 2.22), (-0.25, 1.90), (-0.245, 1.55), (-0.19, 1.22), (-0.10, 1.33), (-0.02, 1.20), (0.07, 1.31),
                                   (0.16, 1.19), (0.245, 1.55), (0.25, 1.90), (0.215, 2.22), (0.15, 2.44)], 6), b.verlauf("Haar", stroh_d, stroh, "hoch", 0.8))
    # Hals
    b.glied = "koerper"
    b.teil("Hals", F.band([(0.0, 2.15), (0.0, 1.90)], 0.082, 0.115), b.verlauf("Hals", haut, haut_d, "hoch", 1.2))
    b.teil("Hals_Schatten", F.ellipse(0.06, 0.05, 20, 0.0, 2.085), b.fleck("Kinnschatten", "#5f6355", 0.6, 1.2))
    b.teil("Hals_Linien", [F.band([(sx * 0.020, 2.07), (sx * 0.030, 1.99)], 0.006, 0.003) for sx in (1, -1)], b.mat("Hautlinie", "#949a86"))
    # Kleid mit zerrissenem Saum
    links = F.glatt([(-0.20, 1.99), (-0.215, 1.82), (-0.175, 1.40), (-0.235, 1.00), (-0.35, 0.50), (-0.47, 0.07)], 8, geschlossen=False)
    saum = [(-0.47 + 0.94 * i / 19, (0.03 if i % 2 else 0.125) + rnd.uniform(-0.012, 0.02)) for i in range(1, 19)]
    kleid = links + saum + [(-px, pz) for px, pz in links[::-1]] + [(0.078, 2.005), (0.045, 1.955), (0.0, 1.938), (-0.045, 1.955), (-0.078, 2.005)]
    b.teil("Kleid", kleid, b.verlauf("Kleid", "#9d9a84", "#f3f0e5", "hoch", 0.5))
    b.teil("Kleid_Falten", [F.band([(k * 0.034, 1.33), (k * 0.062, 0.80), (k * 0.100, 0.17)], 0.004, 0.012) for k in range(-4, 5) if k], b.mat("Falte", "#c6c2ad"))
    b.teil("Kleid_Schatten", F.ellipse(0.5, 0.42, 30, 0.0, 0.18), b.fleck("Saumschmutz", "#6f6b55", 0.45, 1.2))
    for s_, sx in (("L", 1), ("R", -1)):
        b.teil(f"Kleid_Seite_{s_}", F.ellipse(0.10, 0.62, 24, sx * 0.235, 1.30), b.fleck("Seitenschatten", "#8f8c78", 0.5, 1.1))
    b.teil("Ausschnitt", F.band([(0.078, 2.005), (0.045, 1.955), (0.0, 1.938), (-0.045, 1.955), (-0.078, 2.005)], 0.012), b.mat("Borte", "#c6c2ad"))
    b.teil("Strick", [F.band([(-0.178, 1.388), (0.0, 1.365), (0.178, 1.388)], 0.03), F.band([(0.03, 1.37), (0.055, 1.20), (0.035, 1.00)], 0.018, 0.012),
                      F.band([(0.0, 1.37), (-0.025, 1.22), (0.0, 1.06)], 0.018, 0.012), F.kreis(0.027, 16, 0.014, 1.368)], b.mat("Strick", "#a3823b"))
    # linker Arm (im Bild rechts): haengt herab, lange Finger
    b.glied = "arm.L"
    b.teil("Arm_L", F.band([(0.205, 1.95), (0.275, 1.52), (0.258, 1.03)], 0.075, 0.046), b.verlauf("Arm", haut_d, haut, "hoch", 0.7))
    finger = [F.band([(0.258 + dx, 0.975), (0.258 + dx * 1.5, 0.86), (0.258 + dx * 1.9 + 0.006, 0.955 - lang)], 0.017, 0.007) for dx, lang in ((-0.028, 0.22), (-0.010, 0.255), (0.008, 0.245), (0.026, 0.20))]
    finger.append(F.band([(0.228, 1.01), (0.205, 0.95), (0.198, 0.885)], 0.019, 0.008))
    b.teil("Hand_L", [F.ellipse(0.038, 0.052, 20, 0.258, 0.995)] + finger, b.mat("Haut", haut))
    b.teil("Naegel_L", [F.band([(0.258 + dx * 1.86 + 0.005, 0.985 - lang), (0.258 + dx * 1.9 + 0.006, 0.948 - lang)], 0.008, 0.0) for dx, lang in ((-0.028, 0.22), (-0.010, 0.255), (0.008, 0.245), (0.026, 0.20))],
           b.mat("Nagel", "#57524a"))
    # rechter Arm (im Bild links): haelt die Sichel
    b.glied = "arm.R"
    b.teil("Arm_R", F.band([(-0.205, 1.95), (-0.315, 1.56), (-0.338, 1.21)], 0.075, 0.046), b.verlauf("Arm", haut_d, haut, "hoch", 0.7))
    b.teil("Sichel_Griff", F.band([(-0.345, 1.02), (-0.345, 1.35)], 0.034), b.mat("Holz", "#5a3d24"))
    kcx, kcz, kr, w0, w1, nk = -0.50, 1.50, 0.215, -52.0, 215.0, 30
    aussen, innen = [], []
    for i in range(nk + 1):
        u = i / nk
        w = math.radians(w0 + (w1 - w0) * u)
        dick = 0.075 * (0.40 + 0.60 * math.sin(math.pi * min(1.0, u * 1.25))) * min(1.0, (1.0 - u) / 0.22)
        aussen.append((kcx + kr * math.cos(w), kcz + kr * math.sin(w)))
        innen.append((kcx + (kr - dick) * math.cos(w), kcz + (kr - dick) * math.sin(w)))
    b.teil("Sichel_Klinge", aussen + innen[::-1], b.verlauf("Stahl", "#4f5254", "#a4a7a8", "hoch", 0.9))
    b.teil("Sichel_Schneide", F.band(innen[2:-1], 0.008, 0.0, 2), b.mat("Schneide", "#dfe2e4"))
    for i, g in enumerate((20, 95, 160)):
        b.teil(f"Rost_{i}", F.ellipse(0.045, 0.03, 16, -0.50 + 0.185 * math.cos(math.radians(g)), 1.50 + 0.185 * math.sin(math.radians(g))), b.fleck("Rost", "#8a4720", 0.85, 1.0))
    b.teil("Faust_R", [F.ellipse(0.04, 0.05, 20, -0.343, 1.175)] + [F.rundrechteck(0.062, 0.02, 0.009, 4, -0.345, z) for z in (1.135, 1.160, 1.185, 1.210)], b.mat("Haut", haut))
    b.teil("Faust_Linien", [F.strich((-0.372, z), (-0.318, z), 0.003) for z in (1.1475, 1.1725, 1.1975)], b.mat("Hautlinie", "#949a86"))
    # Kopf
    b.glied = "kopf"
    kopf = F.glatt([(0, 2.075), (0.07, 2.10), (0.122, 2.18), (0.142, 2.29), (0.125, 2.40), (0.07, 2.462), (0, 2.478), (-0.07, 2.462), (-0.125, 2.40), (-0.142, 2.29), (-0.122, 2.18), (-0.07, 2.10)], 8)
    b.teil("Kopf_Kontur", F.versatz(kopf, 0.006), b.mat("Kontur", "#3d3c34"))
    b.teil("Kopf", kopf, b.verlauf("Gesicht", "#f6f4ea", "#a3a892", "kreis", 1.8, mitte=0.5), art="gesicht")
    for s, sx in (("L", 1), ("R", -1)):
        b.teil(f"Wange_{s}", F.ellipse(0.045, 0.075, 24, sx * 0.088, 2.185), b.fleck("Wange", "#788068", 0.55, 1.3))
        b.teil(f"Augenhoehle_{s}", F.ellipse(0.072, 0.064, 32, sx * 0.060, 2.303), b.fleck("Hoehle", "#2f2d27", 0.85, 1.15))
    for s_, sx in (("L", 1), ("R", -1)):
        augenringe(b, f"Auge_{s_}", sx * 0.060, 2.303, 0.037, schatten="#4a3f55", linie="#6c6870", deck=0.62, saecke=3, hell="#fbfaf2")
        kraehenfuesse(b, f"Auge_{s_}", sx * 0.060, 2.303, 0.037, sx, linie="#77756c")
    b.teil("Lidfalten", [F.linse(F.bogenpunkte(sx * 0.060, 2.303, 0.052, 28, 152, 9, 0.047), 0.007) for sx in (1, -1)], b.mat("Lidfalte", "#57544c"), art="falten")
    auge(b, "Auge_L", 0.060, 2.303, 0.037, iris=("#efdc86", "#7a671f"), pupille=0.24, adern=6, lidfarbe="#1f1c18", unterlid="#b78a82", seed=4)
    auge(b, "Auge_R", -0.060, 2.303, 0.037, iris=("#efdc86", "#7a671f"), pupille=0.24, adern=6, lidfarbe="#1f1c18", unterlid="#b78a82", seed=9)
    b.teil("Nase", [F.ellipse(0.0068, 0.0048, 10, sx * 0.0135, 2.212) for sx in (1, -1)] + [F.band([(0.005, 2.295), (0.010, 2.25), (0.003, 2.226)], 0.004, 0.002)], b.mat("Nasenlinie", "#6f7362"))
    b.teil("Mund", [F.band([(-0.094, 2.180), (-0.05, 2.149), (0.0, 2.139), (0.05, 2.149), (0.094, 2.180)], 0.0078),
                    F.band([(-0.094, 2.180), (-0.106, 2.196)], 0.0065, 0.002), F.band([(0.094, 2.180), (0.106, 2.196)], 0.0065, 0.002)] +
           [F.strich((mx, mz - 0.008), (mx + 0.002, mz + 0.008), 0.003) for mx, mz in ((-0.062, 2.158), (-0.036, 2.147), (-0.012, 2.141), (0.016, 2.141), (0.041, 2.148), (0.066, 2.160))], b.mat("Mund", "#3a2420"))
    b.teil("Risse", [F.band([(0.03, 2.47), (0.047, 2.43), (0.032, 2.40), (0.05, 2.372)], 0.004, 0.001), F.band([(-0.085, 2.435), (-0.072, 2.405), (-0.09, 2.375)], 0.004, 0.001),
                     F.band([(0.118, 2.255), (0.098, 2.225), (0.108, 2.195)], 0.003, 0.001), F.band([(-0.04, 2.115), (-0.03, 2.10), (-0.045, 2.088)], 0.003, 0.001)], b.mat("Riss", "#878b78"))
    falten = [F.linse([(-0.075, z + 0.004), (-0.03, z - 0.003), (0.02, z + 0.003), (0.075, z - 0.002)], 0.0045) for z in (2.388, 2.408, 2.428)]          # Stirn
    falten += [F.linse([(sx * 0.010, 2.330), (sx * 0.014, 2.350), (sx * 0.009, 2.372)], 0.005) for sx in (1, -1)]                                       # Zornesfalten
    falten += [F.linse([(sx * 0.024, 2.228), (sx * 0.062, 2.208), (sx * 0.112, 2.206), (sx * 0.124, 2.186)], 0.006) for sx in (1, -1)]                    # Nasolabialfalten
    falten += [F.linse([(sx * 0.118, 2.262), (sx * 0.101, 2.218), (sx * 0.108, 2.172)], 0.0045) for sx in (1, -1)]                                       # eingefallene Wangen
    falten += [F.linse([(-0.036, 2.119), (0.0, 2.111), (0.036, 2.119)], 0.0045), F.linse([(-0.022, 2.098), (0.0, 2.093), (0.022, 2.098)], 0.0035)]        # Kinn
    falten += [F.linse([(mx, 2.153 + 0.02 * abs(mx)), (mx * 1.04, 2.166 + 0.02 * abs(mx))], 0.0028) for mx in (-0.058, -0.042, -0.026, -0.010, 0.006, 0.022, 0.038, 0.054)]   # Lippenfaeltchen
    b.teil("Falten", falten, b.mat("Faltenlinie", "#7f8274"), art="falten")
    b.teil("Halsfalten", [F.linse([(-0.040, z), (0.0, z - 0.006), (0.040, z)], 0.0045) for z in (2.045, 2.012, 1.980)], b.mat("Hautlinie", "#949a86"), glied="koerper")
    # Haar vorn: Mittelscheitel, lange Vorhaenge, lose Straehnen ueber dem Gesicht
    vorn = []
    for sx in (1, -1):
        for k, (aus, lang, breit) in enumerate(((0.165, 1.62, 0.075), (0.188, 1.80, 0.06), (0.150, 1.46, 0.05), (0.205, 1.93, 0.045))):
            vorn.append(F.band([(sx * 0.012, 2.476), (sx * (0.10 + 0.012 * k), 2.435), (sx * aus, 2.25), (sx * (aus + 0.022), 2.00), (sx * (aus + 0.006), lang)], breit, 0.0, 6))
    b.teil("Haar_Vorn", vorn, b.verlauf("Haar_Vorn", stroh_d, stroh, "hoch", 0.9), glied="haar")
    b.teil("Haar_Lose", [F.band([(0.02, 2.474), (0.062, 2.385), (0.097, 2.25), (0.103, 2.09)], 0.008, 0.0), F.band([(-0.03, 2.474), (-0.088, 2.36), (-0.112, 2.20), (-0.102, 2.01)], 0.007, 0.0),
                         F.band([(-0.008, 2.474), (-0.032, 2.405), (-0.026, 2.335)], 0.006, 0.0), F.band([(0.15, 2.30), (0.175, 2.05), (0.16, 1.72)], 0.006, 0.0)], b.mat("Haar_Dunkel", stroh_d), glied="haar")
    # Aehrenkranz mit Kornblumen und Mohn
    korn, grannen = [], []
    for i in range(24):
        a = math.radians(10 + 160 * i / 23)
        px, pz = 0.160 * math.cos(a), 2.335 + 0.152 * math.sin(a)
        w = math.degrees(a) + 90 + (38 if i % 2 else -38)
        korn.append(F.blatt(0.056, 0.021, px, pz, w))
        grannen.append(F.band([(px, pz), (px + 0.07 * math.cos(math.radians(w)), pz + 0.07 * math.sin(math.radians(w)))], 0.003, 0.0))
    b.teil("Kranz_Grannen", grannen, b.mat("Granne", "#b8912e"))
    b.teil("Kranz", korn, b.verlauf("Aehre", "#e2bb4a", "#b98a25", "kreis", 1.0))
    def stern(cx, cz, r, n=9):
        return [(cx + (r if k % 2 == 0 else r * 0.5) * math.cos(math.pi * k / n), cz + (r if k % 2 == 0 else r * 0.5) * math.sin(math.pi * k / n)) for k in range(2 * n)]
    b.teil("Kornblumen", [stern(0.160 * math.cos(math.radians(g)), 2.335 + 0.152 * math.sin(math.radians(g)), 0.026) for g in (42, 96, 143)], b.mat("Kornblume", "#3f62b0"))
    b.teil("Mohn", [F.kreis(0.023, 16, 0.160 * math.cos(math.radians(g)), 2.335 + 0.152 * math.sin(math.radians(g))) for g in (68, 121)], b.mat("Mohn", "#b9382c"))
    b.teil("Blumenmitten", [F.kreis(0.008, 10, 0.160 * math.cos(math.radians(g)), 2.335 + 0.152 * math.sin(math.radians(g))) for g in (42, 68, 96, 121, 143)], b.mat("Blumenmitte", "#1c2238"))
    return b.fertig(x, tiefe, 0.95, 0.5)


# ====================================================================== KRAMPUS
# Augenringe des Krampus (Auftrag 10). "dunkel" ist das bisherige Design (Fingerabdruck 99de10a87e141bac, z. B. in "Drei Wesen");
# auf der dunklen Haut und in der Augenhoehle heben sich die Ringe kaum ab (Kontrast 4–6 von 255, qa/gesichtsdetails.py).
# "deutlich": rotvioletter, voll deckender Ring mit eigenem Leuchten – im Test Kontrast 11,4 bei gleichem Licht. Eigener Fingerabdruck.
KRAMPUS_AUGENRINGE = {"dunkel": {"schatten": "#070303", "deck": 0.8, "leuchten": None, "material_name": "Augenring"},
                      "deutlich": {"schatten": "#a8485e", "deck": 1.0, "leuchten": 1.0, "material_name": "Augenring_Deutlich"}}


def baue_krampus(name="Krampus", x=0.0, tiefe=0.0, augenringe_stil="dunkel"):
    """Gehoernter Begleiter des Nikolaus: zotteliges Fell, Hufe, riesige gluehende Augen, lange rote Zunge, Rute, Glocken und Kette. Hoehe 2,45 m (mit Hoernern 3,25 m).

    augenringe_stil: "dunkel" (bisheriges Design) oder "deutlich" (Auftrag 10, sichtbare rotviolette Ringe; eigener Fingerabdruck)."""
    ring = KRAMPUS_AUGENRINGE[augenringe_stil]
    b = Bau(name, eigen=0.22)
    fd, fh = "#15110e", "#35281f"
    rnd = random.Random(7)
    fell_m = lambda: b.verlauf("Fell", fd, fh, "hoch", 1.0)
    b.gelenk("koerper", (0.0, 1.05), "wurzel", grenze=14)
    b.gelenk("bein.L", (0.20, 1.02), "wurzel", grenze=40)
    b.gelenk("bein.R", (-0.20, 1.02), "wurzel", grenze=40)
    b.gelenk("glocken", (0.0, 1.17), grenze=35)
    b.gelenk("arm.L", (0.40, 1.95), grenze=70)
    b.gelenk("arm.R", (-0.40, 1.95), grenze=110)
    b.gelenk("kopf", (0.0, 1.95), grenze=28)
    b.gelenk("zunge", (0.0, 1.975), "kopf", grenze=45)
    b.gelenk("blick", (0.0, 2.228), "kopf", grenze=1)
    for s, sx in (("L", 1), ("R", -1)):
        b.glied = f"bein.{s}"
        bein = F.glatt([(sx * 0.07, 1.10), (sx * 0.34, 1.08), (sx * 0.33, 0.70), (sx * 0.25, 0.42), (sx * 0.24, 0.24), (sx * 0.13, 0.24), (sx * 0.12, 0.45), (sx * 0.08, 0.75)], 5)
        b.teil(f"Bein_{s}", F.fell(bein, 0.06, 0.055, seed=11 + sx), fell_m())
        b.teil(f"Huf_{s}", [(sx * 0.115, 0.255), (sx * 0.255, 0.255), (sx * 0.290, 0.0), (sx * 0.195, 0.0), (sx * 0.188, 0.075), (sx * 0.180, 0.0), (sx * 0.085, 0.0)], b.verlauf("Huf", "#0c0b0a", "#403b36", "hoch", 1.0))
    b.glied = "koerper"
    rumpf = F.glatt([(0, 0.93), (0.33, 1.02), (0.44, 1.40), (0.43, 1.82), (0.30, 2.08), (0, 2.15), (-0.30, 2.08), (-0.43, 1.82), (-0.44, 1.40), (-0.33, 1.02)], 6)
    b.teil("Rumpf", F.fell(rumpf, 0.075, 0.06, seed=5), fell_m())
    zotteln = []
    for _ in range(46):
        zx, zz = rnd.uniform(-0.36, 0.36), rnd.uniform(1.02, 2.0)
        zotteln.append(F.band([(zx, zz), (zx + rnd.uniform(-0.02, 0.02), zz - 0.07), (zx + rnd.uniform(-0.03, 0.03), zz - 0.15)], 0.045, 0.0))
    b.teil("Zotteln", zotteln, b.mat("Fell_Hell", "#3d2f25"))
    b.teil("Gurt", F.band([(-0.43, 1.215), (0.0, 1.150), (0.43, 1.215)], 0.07), b.mat("Leder", "#4b301e"))
    glocken, kloeppel = [], []
    for gx in (-0.23, 0.0, 0.23):
        gz = 1.215 - 0.065 * (1 - (gx / 0.43) ** 2) - 0.03
        glocken.append(F.glatt([(gx - 0.034, gz), (gx + 0.034, gz), (gx + 0.062, gz - 0.12), (gx + 0.080, gz - 0.155), (gx - 0.080, gz - 0.155), (gx - 0.062, gz - 0.12)], 3))
        kloeppel.append(F.kreis(0.022, 14, gx, gz - 0.165))
    b.teil("Kloeppel", kloeppel, b.mat("Eisen", "#3a3a3d"), glied="glocken")
    b.teil("Glocken", glocken, b.verlauf("Messing", "#f0cf6a", "#8c6a1b", "quer", 1.0, leuchten=0.5), glied="glocken")
    kette, loecher = [], []
    for i in range(12):
        t = i / 11
        kx, kz = -0.30 + 0.66 * t, 2.02 - 0.74 * t - 0.10 * math.sin(math.pi * t)
        quer = i % 2 == 0
        kette.append(F.ellipse(0.036 if quer else 0.022, 0.022 if quer else 0.036, 16, kx, kz))
        loecher.append(F.ellipse(0.020 if quer else 0.008, 0.008 if quer else 0.020, 12, kx, kz))
    b.teil("Kette", kette, b.mat("Kette", "#8d9096", leuchten=0.4))
    b.teil("Kette_Innen", loecher, b.mat("Fell_Dunkel", fd))
    # linker Arm (im Bild rechts) haengt, Klauenhand
    b.glied = "arm.L"
    b.teil("Arm_L", F.fell(F.band([(0.40, 1.98), (0.56, 1.52), (0.50, 1.00)], 0.21, 0.13), 0.055, 0.05, seed=3), fell_m())
    b.teil("Hand_L", [F.ellipse(0.075, 0.085, 20, 0.50, 0.95)], b.mat("Haut_Dunkel", "#2a2019"))
    b.teil("Klauen_L", [F.band([(0.50 + dx, 0.90), (0.50 + dx * 1.4, 0.78), (0.50 + dx * 1.2 - 0.01, 0.66)], 0.034, 0.0) for dx in (-0.055, -0.02, 0.018, 0.052)] +
           [F.band([(0.435, 0.97), (0.40, 0.90), (0.405, 0.82)], 0.03, 0.0)], b.verlauf("Klaue", "#8f8369", "#e2d8bd", "hoch", 1.0))
    # rechter Arm (im Bild links) hebt die Rute
    b.glied = "arm.R"
    hx, hz = -0.70, 1.98
    zweige = []
    for i in range(15):
        w = math.radians(96 + (i - 7) * 4.6 + rnd.uniform(-2, 2))
        lang = rnd.uniform(0.78, 1.0)
        zweige.append(F.band([(hx + rnd.uniform(-0.015, 0.015), hz - 0.16), (hx + lang * 0.5 * math.cos(w) + rnd.uniform(-0.02, 0.02), hz + lang * 0.5 * math.sin(w)),
                              (hx + lang * math.cos(w + rnd.uniform(-0.08, 0.08)), hz + lang * math.sin(w))], 0.013, 0.0))
    b.teil("Rute", zweige, b.verlauf("Zweig", "#4f3520", "#8f6a40", "hoch", 1.0))
    b.teil("Arm_R", F.fell(F.band([(-0.40, 1.98), (-0.64, 1.56), (-0.70, 1.93)], 0.21, 0.13), 0.055, 0.05, seed=4), fell_m())
    b.teil("Rute_Band", F.rundrechteck(0.085, 0.04, 0.012, 4, hx, hz + 0.105), b.mat("Band", "#b3261e", leuchten=0.4))
    b.teil("Hand_R", [F.ellipse(0.075, 0.08, 20, hx, hz)], b.mat("Haut_Dunkel", "#2a2019"))
    b.teil("Klauen_R", [F.band([(hx - 0.07, hz + dz), (hx - 0.01, hz + dz + 0.015), (hx + 0.065, hz + dz - 0.01)], 0.03, 0.0) for dz in (-0.045, -0.015, 0.015, 0.045)], b.verlauf("Klaue", "#8f8369", "#e2d8bd", "hoch", 1.0))
    # Kopf
    b.glied = "kopf"
    maehne = F.glatt([(0, 1.78), (0.23, 1.85), (0.32, 2.10), (0.31, 2.36), (0.20, 2.51), (0, 2.56), (-0.20, 2.51), (-0.31, 2.36), (-0.32, 2.10), (-0.23, 1.85)], 5)
    b.teil("Maehne", F.fell(maehne, 0.075, 0.05, seed=8), fell_m())
    for s, sx in (("L", 1), ("R", -1)):
        b.teil(f"Ohr_{s}", F.blatt(0.27, 0.10, sx * 0.34, 2.285, -18 if sx > 0 else 198), b.mat("Ohr", "#241a15"))
        b.teil(f"Ohr_Innen_{s}", F.blatt(0.17, 0.045, sx * 0.335, 2.285, -18 if sx > 0 else 198), b.mat("Ohr_Innen", "#5c2c27"))
        horn = [(sx * 0.11, 2.43), (sx * 0.25, 2.66), (sx * 0.34, 2.92), (sx * 0.305, 3.14), (sx * 0.19, 3.26)]
        b.teil(f"Horn_{s}", F.band(horn, 0.135, 0.0, 8), b.verlauf("Horn", "#2a231d", "#c9bc9e", "hoch", 1.3, leuchten=0.3))
        b.teil(f"Horn_Rillen_{s}", _ringe(horn, 0.135, 10), b.mat("Hornrille", "#1b1612"))
    gesicht = F.glatt([(0, 1.85), (0.09, 1.87), (0.165, 1.97), (0.20, 2.12), (0.205, 2.27), (0.15, 2.40), (0.06, 2.45), (0, 2.455), (-0.06, 2.45), (-0.15, 2.40), (-0.205, 2.27), (-0.20, 2.12), (-0.165, 1.97), (-0.09, 1.87)], 6)
    b.teil("Gesicht", gesicht, b.verlauf("Haut", "#6f5443", "#1e1511", "kreis", 1.5, mitte=0.55), art="gesicht")
    for s, sx in (("L", 1), ("R", -1)):
        b.teil(f"Augenhoehle_{s}", F.ellipse(0.108, 0.096, 28, sx * 0.105, 2.228), b.fleck("Hoehle", "#090605", 0.9, 1.0))
    dunkel_f, hell_f = "#0d0806", "#8f6d58"
    for s, sx in (("L", 1), ("R", -1)):
        augenringe(b, f"Auge_{s}", sx * 0.105, 2.228, 0.060, schatten=ring["schatten"], linie=dunkel_f, deck=ring["deck"], saecke=3, hell=hell_f,
                   leuchten=ring["leuchten"], material_name=ring["material_name"])
        kraehenfuesse(b, f"Auge_{s}", sx * 0.105, 2.228, 0.060, sx, linie=dunkel_f, anzahl=4)
    furchen = [F.linse([(-0.125, z + 0.020), (-0.055, z + 0.002), (0.0, z - 0.016), (0.055, z + 0.002), (0.125, z + 0.020)], 0.011) for z in (2.368, 2.398, 2.428)]      # Stirnfurchen
    furchen += [F.linse([(sx * 0.010, 2.262), (sx * 0.017, 2.300), (sx * 0.011, 2.338)], 0.010) for sx in (1, -1)]                                                 # Zornesfalten
    furchen += [F.linse([(-0.040, z + 0.006), (0.0, z - 0.006), (0.040, z + 0.006)], 0.008) for z in (2.162, 2.180, 2.198)]                                        # Nasenruecken
    furchen += [F.linse([(sx * 0.066, 2.105), (sx * 0.135, 2.080), (sx * 0.172, 2.020), (sx * 0.160, 1.955)], 0.012) for sx in (1, -1)]                             # Nasolabialfalten
    furchen += [F.linse([(sx * 0.186, 2.095), (sx * 0.160, 2.062), (sx * 0.150, 2.030)], 0.008) for sx in (1, -1)]
    furchen += [F.linse([(sx * 0.196, 2.060), (sx * 0.178, 2.030), (sx * 0.172, 1.998)], 0.007) for sx in (1, -1)]                                                 # Wangen
    furchen += [F.linse([(lx, 2.052), (lx * 1.05, 2.074)], 0.006) for lx in (-0.09, -0.06, -0.03, 0.03, 0.06, 0.09)]                                               # Lefzen
    furchen += [F.linse([(sx * 0.060, 1.905), (sx * 0.030, 1.885), (0.0, 1.878)], 0.007) for sx in (1, -1)]                                                        # Kinn
    b.teil("Furchen", furchen, b.mat("Faltenlinie", dunkel_f), art="falten")
    wulst = [F.linse([(-0.110, z + 0.006), (-0.050, z - 0.011), (0.0, z - 0.028), (0.050, z - 0.011), (0.110, z + 0.006)], 0.006) for z in (2.368, 2.398, 2.428)]
    wulst += [F.linse([(sx * 0.078, 2.094), (sx * 0.142, 2.068), (sx * 0.176, 2.010)], 0.006) for sx in (1, -1)]
    b.teil("Furchen_Licht", wulst, b.mat("Faltenlicht", hell_f))
    b.teil("Warzen", [F.kreis(r_, 12, wx, wz) for wx, wz, r_ in ((0.172, 2.040, 0.012), (-0.168, 2.075, 0.010), (-0.050, 2.118, 0.008), (0.125, 2.395, 0.009))], b.verlauf("Warze", "#9a7560", "#3a2a22", "kreis", 1.2))
    for s, sx, sd in (("L", 1, 2), ("R", -1, 6)):
        b.teil(f"Augenschein_{s}", F.kreis(0.165, 28, sx * 0.105, 2.228), material.schein(f"{name}_Auge", "#ff8a1e", 0.30, "kreis", 2.2))
        auge(b, f"Auge_{s}", sx * 0.105, 2.228, 0.060, iris=("#ffc84f", "#a3241a"), sklera=("#fff7dc", "#e6b65e"), pupille=0.19, adern=7, lidfarbe="#1a0705", unterlid="#7a2a22", leuchten=0.9, seed=sd)
        b.teil(f"Braue_{s}", F.band([(sx * 0.228, 2.368), (sx * 0.125, 2.342), (sx * 0.030, 2.300)], 0.048, 0.030), b.mat("Braue", "#0f0b09"))
    b.teil("Narbe", [F.linse([(0.040, 2.445), (0.062, 2.385), (0.082, 2.300)], 0.010), F.linse([(0.168, 2.150), (0.186, 2.095), (0.188, 2.045)], 0.010)], b.mat("Narbe", "#b08276", leuchten=0.3))
    b.teil("Narbe_Naehte", [F.linse([(nx - 0.022, nz - 0.008), (nx + 0.022, nz + 0.008)], 0.005) for nx, nz in ((0.050, 2.418), (0.070, 2.350), (0.176, 2.125), (0.187, 2.072))], b.mat("Faltenlinie", dunkel_f))
    b.teil("Nase", F.glatt([(0, 2.055), (0.062, 2.095), (0.05, 2.15), (0, 2.14), (-0.05, 2.15), (-0.062, 2.095)], 4), b.mat("Nase", "#120d0b"))
    b.teil("Nasenloecher", [F.ellipse(0.014, 0.009, 12, sx * 0.03, 2.098) for sx in (1, -1)], b.mat("Schwarz", "#000000", leuchten=0.0, licht_anteil=0.0))
    b.teil("Maul", F.glatt([(-0.14, 2.035), (-0.07, 2.05), (0, 2.045), (0.07, 2.05), (0.14, 2.035), (0.105, 1.93), (0, 1.885), (-0.105, 1.93)], 5), b.mat("Rachen", "#3a0b0b"))
    zahn_o, zahn_u = [], []
    for k in range(-5, 6):
        zx = k * 0.024
        oz = 2.047 - 0.012 * (abs(k) / 5) ** 2
        lang = 0.085 if abs(k) == 4 else 0.036 + 0.006 * (k % 2)
        zahn_o.append([(zx - 0.012, oz), (zx + 0.012, oz), (zx + 0.002 * (1 if k > 0 else -1), oz - lang)])
    for k in range(-3, 4):
        zx = k * 0.027
        uz = 1.905 + 0.02 * (abs(k) / 3) ** 2
        zahn_u.append([(zx - 0.012, uz), (zx + 0.012, uz), (zx, uz + (0.05 if abs(k) == 3 else 0.028))])
    b.teil("Bart", [F.band([(dx, 1.875), (dx * 1.2, 1.78), (dx * 0.6 - 0.02, 1.66 - 0.03 * abs(i))], 0.06, 0.0) for i, dx in enumerate((-0.05, 0.0, 0.05))], b.mat("Fell_Dunkel", fd))
    b.teil("Zunge", [F.band([(0.0, 1.975), (0.03, 1.86), (0.08, 1.66), (0.035, 1.49), (-0.03, 1.40)], 0.10, 0.0, 8), F.ellipse(0.05, 0.035, 20, 0.0, 1.975)], b.verlauf("Zunge", "#d1412f", "#7a1411", "hoch", 0.8, leuchten=0.35), glied="zunge")
    b.teil("Zunge_Rille", F.band([(0.0, 1.97), (0.03, 1.85), (0.075, 1.67), (0.035, 1.52)], 0.008, 0.0, 8), b.mat("Zunge_Dunkel", "#6a1210"), glied="zunge")
    b.teil("Zaehne_Unten", zahn_u, b.mat("Zahn", "#e6dcc0", leuchten=0.4))
    b.teil("Zaehne_Oben", zahn_o, b.mat("Zahn", "#e6dcc0", leuchten=0.4))
    b.teil("Atem", F.ellipse(0.26, 0.17, 24, 0.20, 1.86), b.fleck("Atem", "#dfe6f2", 0.22, 1.6))
    rig = b.fertig(x, tiefe, 1.35, 0.7)
    if augenringe_stil != "dunkel":
        rig["studio_variante"] = f"augenringe_{augenringe_stil}"
    return rig


# ====================================================================== NACHTKRAPP
def baue_nachtkrapp(name="Nachtkrapp", x=0.0, tiefe=0.0):
    """Riesiger Nachtrabe, der Kinder holt: zerzaustes Gefieder, langer Schnabel mit Zaehnen, riesige starre Augen mit winziger Pupille. Hoehe 2,5 m."""
    b = Bau(name, eigen=0.42)
    d0, d1, d2, d3 = "#0b0f18", "#172033", "#27334d", "#566a95"
    b.gelenk("koerper", (0.0, 0.85), "wurzel", grenze=16)
    b.gelenk("schwanz", (0.0, 0.85), grenze=30)
    b.gelenk("bein.L", (0.13, 0.84), "wurzel", grenze=45)
    b.gelenk("bein.R", (-0.13, 0.84), "wurzel", grenze=45)
    b.gelenk("fluegel.L", (0.30, 1.86), grenze=110)
    b.gelenk("fluegel.R", (-0.30, 1.86), grenze=110)
    b.gelenk("kopf", (0.0, 2.04), grenze=35)
    b.gelenk("blick", (0.0, 2.300), "kopf", grenze=1)
    b.teil("Randlicht", F.ellipse(0.78, 0.95, 40, 0.0, 1.55), material.schein(f"{name}_Randlicht", "#6f86c8", 0.32, "kreis", 1.6))
    b.teil("Schwanz", [F.band([(k * 0.03, 0.85), (k * 0.10, 0.45), (k * 0.17, 0.05)], 0.15, 0.0) for k in (-2, -1, 0, 1, 2)], b.mat("Feder_Tief", d0), glied="schwanz")
    for s, sx in (("L", 1), ("R", -1)):
        b.glied = f"bein.{s}"
        b.teil(f"Bein_{s}", F.band([(sx * 0.13, 0.84), (sx * 0.15, 0.45), (sx * 0.16, 0.08)], 0.058, 0.042), b.mat("Lauf", "#565962"))
        b.teil(f"Bein_Ringe_{s}", [F.strich((sx * 0.15 - 0.027, z), (sx * 0.15 + 0.027, z - 0.008), 0.006) for z in (0.62, 0.52, 0.42, 0.32, 0.22, 0.13)], b.mat("Lauf_Dunkel", "#2c2e35"))
        zehen = [F.band([(sx * 0.16, 0.085), (sx * 0.16 + dx * 0.55, 0.045), (sx * 0.16 + dx, 0.018)], 0.04, 0.016) for dx in (-0.19, 0.0, 0.19)]
        b.teil(f"Zehen_{s}", zehen, b.mat("Lauf", "#565962"))
        b.teil(f"Krallen_{s}", [F.band([(sx * 0.16 + dx, 0.03), (sx * 0.16 + dx * 1.22, 0.035), (sx * 0.16 + dx * 1.36 + 0.0, 0.0)], 0.02, 0.0) for dx in (-0.19, 0.19)] +
               [F.band([(sx * 0.16 - 0.012, 0.03), (sx * 0.16, 0.012), (sx * 0.16 + 0.018, -0.004)], 0.02, 0.0)], b.mat("Kralle", "#14151a"))
    b.glied = "koerper"
    profil = [(0.60, 0.0), (0.74, 0.27), (1.15, 0.40), (1.62, 0.38), (1.94, 0.25), (2.02, 0.0)]
    def halb(z):
        for (z0, w0), (z1, w1) in zip(profil, profil[1:]):
            if z0 <= z <= z1:
                return w0 + (w1 - w0) * (z - z0) / (z1 - z0)
        return 0.0
    rumpf = F.glatt([(0, 0.60), (0.27, 0.74), (0.40, 1.15), (0.38, 1.62), (0.25, 1.94), (0, 2.02), (-0.25, 1.94), (-0.38, 1.62), (-0.40, 1.15), (-0.27, 0.74)], 6)
    b.teil("Rumpf", rumpf, b.verlauf("Rumpf", d0, d2, "hoch", 1.2))
    hell, dunkel = [], []
    z, reihe = 1.84, 0
    while z > 0.80:
        hw = halb(z) * 0.90
        n = max(2, int(hw * 2 / 0.12))
        for i in range(n):
            fx = -hw + (i + 0.5) * (2 * hw / n) + (hw / n if reihe % 2 else 0.0)
            if abs(fx) <= hw:
                (dunkel if (i + reihe) % 2 else hell).append(F.blatt(0.16, 0.105, fx, z, -90))
        z -= 0.088
        reihe += 1
    b.teil("Brustfedern_A", dunkel, b.mat("Feder_A", d1))
    b.teil("Brustfedern_B", hell, b.mat("Feder_B", d2))
    b.teil("Brustfedern_Kiele", [F.band([(u[len(u) // 2][0], max(q[1] for q in u) - 0.02), (u[len(u) // 2][0] + 0.004, min(q[1] for q in u) + 0.015)], 0.006, 0.0) for u in dunkel + hell], b.mat("Federkante", d3))
    for s, sx in (("L", 1), ("R", -1)):
        b.glied = f"fluegel.{s}"
        federn, kanten = [], []
        for k in range(8):
            if k == 5:
                continue                                           # fehlende Schwungfeder – der Nachtkrapp ist zerrupft
            oben = (sx * (0.29 + 0.034 * k), 1.88 - 0.065 * k)
            unten = (sx * (0.30 + 0.062 * k), 0.26 + 0.105 * k)
            mitte = (sx * (abs(oben[0]) + 0.10 + 0.012 * k), (oben[1] + unten[1]) / 2 + 0.06)
            federn.append(F.band([oben, mitte, unten], 0.14, 0.0, 6))
            kanten.append(F.band([(mitte[0] + sx * 0.035, mitte[1] + 0.12), (mitte[0] + sx * 0.03, mitte[1] - 0.18), (unten[0] + sx * 0.012, unten[1] + 0.05)], 0.007, 0.0, 5))
        b.teil(f"Schwingen_{s}", federn, b.verlauf("Schwinge", d0, d2, "hoch", 0.9))
        b.teil(f"Schwingen_Kanten_{s}", kanten, b.mat("Federkante", d3))
        decken = [F.blatt(0.20, 0.11, sx * (0.345 + 0.045 * i + 0.03 * r), 1.80 - 0.15 * r - 0.035 * i, -90 - sx * (14 + 6 * i)) for r in range(3) for i in range(4 - r)]
        b.teil(f"Deckfedern_{s}", decken, b.mat("Feder_B", d2))
        b.teil(f"Deckfedern_Kanten_{s}", [F.band([(sx * (0.345 + 0.045 * i + 0.03 * r) + sx * 0.04, 1.86 - 0.15 * r - 0.035 * i), (sx * (0.345 + 0.045 * i + 0.03 * r) + sx * 0.05, 1.74 - 0.15 * r - 0.035 * i)], 0.006, 0.0)
                                           for r in range(3) for i in range(4 - r)], b.mat("Federkante", d3))
    b.glied = "koerper"
    b.teil("Halskrause", F.fell(F.glatt([(0, 1.78), (0.25, 1.87), (0.28, 2.07), (0, 2.11), (-0.28, 2.07), (-0.25, 1.87)], 5), 0.10, 0.045, seed=4, haengen=0.9), b.mat("Feder_A", d1))
    b.glied = "kopf"
    b.teil("Schopf", [F.band([(sx_ * 1.0, 2.42), (sx_ * 1.35, 2.52), (sx_ * 1.7 + 0.012, 2.60)], 0.055, 0.0) for sx_ in (-0.10, -0.035, 0.035, 0.10)], b.mat("Feder_A", d1))
    kopf = F.glatt([(0, 1.98), (0.15, 2.02), (0.225, 2.17), (0.21, 2.33), (0.12, 2.43), (0, 2.455), (-0.12, 2.43), (-0.21, 2.33), (-0.225, 2.17), (-0.15, 2.02)], 6)
    b.teil("Kopf", F.fell(kopf, 0.035, 0.04, seed=6, haengen=0.25), b.verlauf("Kopf", d2, d0, "kreis", 1.3), art="gesicht")
    for s, sx in (("L", 1), ("R", -1)):                                # nackte, faltige Haut um die Augenloecher
        ex, ez = sx * 0.126, 2.300
        b.teil(f"Augenhaut_{s}", F.glatt([(ex + 0.138 * math.cos(math.radians(g)) * (1.0 + 0.10 * math.sin(math.radians(g * 4))), ez - 0.012 + 0.120 * math.sin(math.radians(g)) * (1.0 + 0.10 * math.cos(math.radians(g * 5))))
                                           for g in range(0, 360, 20)], 3), b.verlauf(f"Augenhaut", "#6a7390", "#1c2233", "kreis", 1.3))
        ringe = [F.linse(F.bogenpunkte(ex, ez, 0.086 + 0.013 * k, 196 + 5 * k, 344 - 5 * k, 10, 0.082 + 0.013 * k), 0.008 - 0.0012 * k) for k in range(4)]      # Augenringe
        ringe += [F.linse(F.bogenpunkte(ex, ez, 0.088 + 0.012 * k, 28, 152, 8, 0.080 + 0.010 * k), 0.006) for k in range(2)]                                    # Lidfalten
        for g in (198, 222, 248, 272, 296, 320, 344, 12, 168):                                                                                                # Risse nach aussen
            w = math.radians(g)
            ringe.append(F.linse([(ex + 0.082 * math.cos(w), ez + 0.078 * math.sin(w)), (ex + 0.108 * math.cos(w + 0.10), ez + 0.100 * math.sin(w + 0.10)), (ex + 0.134 * math.cos(w - 0.06), ez + 0.122 * math.sin(w - 0.06))], 0.005))
        b.teil(f"Augenfalten_{s}", ringe, b.mat("Faltenlinie", "#05070c", leuchten=0.0), art="falten")
        b.teil(f"Augenfalten_Licht_{s}", [F.linse(F.bogenpunkte(ex, ez, 0.0925 + 0.013 * k, 206, 334, 9, 0.0885 + 0.013 * k), 0.0035) for k in range(3)], b.mat("Faltenlicht", "#8f9ab8", leuchten=0.5))
    for s, sx, sd in (("L", 1, 3), ("R", -1, 8)):
        b.teil(f"Augenschatten_{s}", F.kreis(0.096, 24, sx * 0.126, 2.300), b.fleck("Augenschatten", "#020305", 0.6, 1.15), art="augenring")
        auge(b, f"Auge_{s}", sx * 0.126, 2.300, 0.064, iris=("#f6fbff", "#5f83c4"), sklera=("#f1f4f8", "#a3aec6"), pupille=0.17, adern=8, lidfarbe="#04060a", unterlid="#8a5a6a", leuchten=0.8, seed=sd)
    for s, sx in (("L", 1), ("R", -1)):                                # finstere Brauenwuelste aus struppigen Federn
        b.teil(f"Braue_{s}", F.fell(F.band([(sx * 0.240, 2.452), (sx * 0.150, 2.440), (sx * 0.050, 2.398)], 0.034, 0.020), 0.012, 0.03, seed=3 + sx, haengen=0.2), b.mat("Feder_Tief", d0))
    b.teil("Schnabelansatz", F.fell(F.ellipse(0.072, 0.032, 18, 0.0, 2.236), 0.020, 0.03, seed=2, haengen=0.6), b.mat("Feder_Tief", d0))
    schnabel = F.glatt([(-0.088, 2.215), (0, 2.245), (0.088, 2.215), (0.072, 2.05), (0.036, 1.86), (0.013, 1.74), (-0.006, 1.712), (-0.021, 1.76), (-0.046, 1.88), (-0.072, 2.05)], 6)
    b.teil("Schnabel_Kontur", F.versatz(schnabel, 0.007), b.mat("Schwarz", "#030406", leuchten=0.0))
    b.teil("Schnabel", schnabel, b.verlauf("Schnabel", "#0b0d12", "#454c5b", "hoch", 0.8))
    b.teil("Schnabel_Grat", F.band([(0.0, 2.236), (0.009, 2.0), (0.006, 1.755)], 0.014, 0.002), b.mat("Grat", "#6b7486", leuchten=0.5))
    b.teil("Schnabel_Details", [F.ellipse(0.011, 0.02, 12, sx * 0.036, 2.150) for sx in (1, -1)] + [F.band([(sx * 0.066, 2.03), (sx * 0.032, 1.885), (sx * 0.004, 1.75)], 0.005, 0.001) for sx in (1, -1)],
           b.mat("Schwarz", "#030406", leuchten=0.0))
    # Schnabel: Wachstumsrillen, Risse, Scharten und eine Reihe kleiner Zaehne entlang der Schnabelkante
    rillen = [F.linse([(-0.070 + 0.012 * k, 2.185 - 0.045 * k), (0.0, 2.200 - 0.045 * k), (0.070 - 0.012 * k, 2.185 - 0.045 * k)], 0.005) for k in range(5)]
    rillen += [F.linse([(0.030, 2.10), (0.022, 2.03), (0.034, 1.97), (0.020, 1.90)], 0.004), F.linse([(-0.045, 2.02), (-0.030, 1.96), (-0.036, 1.91)], 0.004),
               F.linse([(-0.020, 1.86), (-0.012, 1.82), (-0.016, 1.79)], 0.003), F.linse([(0.052, 2.12), (0.044, 2.08)], 0.004)]
    b.teil("Schnabel_Rillen", rillen, b.mat("Schwarz", "#030406", leuchten=0.0))
    b.teil("Schnabel_Rillen_Licht", [F.linse([(-0.062 + 0.012 * k, 2.176 - 0.045 * k), (0.0, 2.191 - 0.045 * k), (0.062 - 0.012 * k, 2.176 - 0.045 * k)], 0.003) for k in range(5)], b.mat("Grat", "#6b7486", leuchten=0.5))
    zaehne = []
    for sx in (1, -1):
        for i in range(10):
            t = (i + 0.5) / 10
            kx, kz = sx * (0.066 - 0.062 * t), 2.03 - 0.28 * t
            g = 0.020 * (1 - 0.5 * t)
            zaehne.append([(kx + sx * 0.002, kz + g * 0.55), (kx + sx * 0.002, kz - g * 0.55), (kx - sx * g * 1.15, kz - g * 0.25)])
    b.teil("Schnabel_Zaehne", zaehne, b.mat("Zahn", "#d6cfba", leuchten=0.45))
    b.teil("Schnabel_Scharten", [[(0.074, 2.08), (0.062, 2.062), (0.071, 2.045)], [(-0.058, 1.99), (-0.046, 1.975), (-0.054, 1.958)]], b.mat("Feder_Tief", d0))
    lose = [F.blatt(0.20, 0.07, -0.62, 1.22, 28), F.blatt(0.17, 0.06, 0.66, 0.52, -42), F.blatt(0.15, 0.055, -0.50, 0.33, 8)]
    b.teil("Lose_Federn", lose, b.mat("Feder_A", d1), glied="wurzel")
    return b.fertig(x, tiefe, 1.25, 0.6)


MONSTER = {"Mittagsfrau": baue_mittagsfrau, "Krampus": baue_krampus, "Nachtkrapp": baue_nachtkrapp}
STECKBRIEF = {
    "Mittagsfrau": {"herkunft": "Lausitz · Deutschland", "hoehe_m": 2.48, "kennzeichen": "weisses Kleid, Aehrenkranz, rostige Sichel, kalkweisses Gesicht, weit offene Augen"},
    "Krampus": {"herkunft": "Alpenraum · Oesterreich / Bayern", "hoehe_m": 2.45, "kennzeichen": "Hoerner, Zottelfell, riesige gluehende Augen, lange Zunge, Rute, Glocken, Kette, Narbe"},
    "Nachtkrapp": {"herkunft": "Sueddeutschland · Oesterreich", "hoehe_m": 2.50, "kennzeichen": "Riesenrabe, zerrupftes Gefieder, langer Schnabel mit Zaehnen, riesige starre Augen"},
}
