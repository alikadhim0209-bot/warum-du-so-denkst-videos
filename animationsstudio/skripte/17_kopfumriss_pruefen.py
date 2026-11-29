"""Stufe 17 – Auftrag 12: Bildrandregel fuer den KOPFUMRISS an echten Figuren pruefen (laeuft in Blender).

    blender -b --factory-startup -P skripte/17_kopfumriss_pruefen.py [-- --bilder]

Jeder Testfall baut eine echte Figur aus der Bibliothek (kein kuenstlicher Kasten), stellt die Kamera so, dass der Bildrand an einer
genau berechneten Stelle liegt, vermisst die Szene mit qa/szene_vermessen.py und wertet sie mit qa/videoanalyse.py aus. Geprueft wird die
ganze Strecke: Geometrie der Figur -> Kopfumriss in der Vermessung -> Befund und Urteil in der Bildanalyse.

Faelle (Vorgabe des Auftrags und Ergaenzungen):
    Muetze vollstaendig sichtbar                       -> kein Befund
    Bommel oben angeschnitten                          -> FEHLER  (der alte Regelstand a11 meldet nichts: das war die Luecke)
    Schirm der Kappe seitlich angeschnitten            -> FEHLER
    Hut seitlich angeschnitten (Test-Hut am Kopfknochen: die Regel haengt an keinem Teilenamen) -> FEHLER
    Haare oben angeschnitten                           -> FEHLER  (Bildrandregel: Haare gehoeren zum Kopfumriss)
    Langes Haar haengt am Koerper herab und verlaesst das Bild unten und unterhalb des Kinns seitlich (Portraet) -> kein Befund
    Haar AUF KOPFHOEHE seitlich angeschnitten          -> FEHLER
    Durchscheinende Atemwolke ragt aus dem Bild        -> kein Befund (keine feste Kontur)
    Kopfbewegung (Nicken) mit genug Luft               -> kein Fehlalarm
    Grossaufnahme, Bommel angeschnitten                -> gewollt (kein Fehler, kein Hinweis)
    Figur geht mit angeschnittenem Schirm aus dem Bild -> Hinweis (Auftritt/Abgang), kein Fehler
    Krampus steht, Hoerner oben angeschnitten          -> FEHLER  (gilt fuer alle Figuren, auch Monster)
    Ueberstand unter der Toleranz (1 Bildpunkt)        -> kein Befund
Dazu je Fall der Vergleich des gemessenen Ueberstands mit dem aus der Geometrie berechneten (Messgenauigkeit).
--bilder rendert je Fall ein Bild (halbe Aufloesung) nach docs/bilder/14_kopfumriss_faelle.jpg und prueft am gerenderten Bild der Faelle
"Muetze ganz im Bild" und "Bommel angeschnitten" unabhaengig von der Vermessung, ob in der obersten Bildzeile etwas von der Figur liegt.

Protokoll: qa/berichte/kopfumriss_auftrag12.json und .md. Rueckgabe 1 bei einem gescheiterten Fall.
"""
import json
import os
import subprocess
import sys
import tempfile

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)
import _pfad  # noqa: F401,E402
os.environ["SZENE_VERMESSEN_ALS_MODUL"] = "1"
WURZEL = os.path.dirname(HIER)
sys.path.insert(0, os.path.join(WURZEL, "qa"))
import bpy  # noqa: E402
import szene_vermessen as sv  # noqa: E402
from studio import bewegung, figur, formen, kamera, konfig, kulisse, licht, material, monster, monsterbewegung as mb, render, szene  # noqa: E402

VENV = "/root/.horror-venv/bin/python"
ARG = _pfad.argumente()
BILDER = "--bilder" in ARG
SEITE = konfig.BREITE / konfig.HOEHE
H_OBEN = 2.0          # Bildhoehe der Faelle am oberen Rand: die Kameramitte bleibt ueber dem Boden (sonst verdeckt die Bodenflaeche im Rendering die Figur)
TESTS, STANDBILDER = [], []


def test(name, ok, info=""):
    TESTS.append({"test": name, "ok": bool(ok), "info": info})
    print(("  ok      " if ok else "  FEHLER  ") + name + (f"  ({info})" if info else ""), flush=True)


def neue_szene(name, bis=24):
    sc = szene.neue_szene(name)
    sc.frame_start, sc.frame_end = 1, bis
    licht.stimmung("tag")
    kulisse.boden("#8a7a66")
    kulisse.himmel("#27314d", "#141a2c")                                  # dunkel: heller Bommel, helle Haut und Hoerner heben sich im gerenderten Bild ab
    return sc, kamera.anlegen()


def kind(outfit, x=0.0, r=1):
    k = figur.baue_hauptfigur("Erzaehler", outfit=outfit)
    bewegung.baue_alle(k)
    k.location = (x, 0.0, 0.0)
    figur.richtung(k, r)
    return k


def welt(rig, namen):
    """Kasten (x0, x1, z0, z1) und mittlere Tiefe der genannten Teile der Figur in Buehnenmetern (aktuelles Bild)."""
    bpy.context.view_layer.update()
    teile = [o for o in sv.familie(rig) if o.type == "MESH" and o.name.split(".", 1)[-1] in namen]
    assert teile, f"Teile {namen} nicht gefunden"
    pts = [o.matrix_world @ v.co for o in teile for v in o.data.vertices]
    return min(p.x for p in pts), max(p.x for p in pts), min(p.z for p in pts), max(p.z for p in pts), sum(p.y for p in pts) / len(pts)


def ueberstand_oben(z_teil, z_rand, bildhoehe, tiefe):
    """Unabhaengig von der Vermessung gerechnet: um wie viele Bildpunkte ragt ein Punkt in der Hoehe z_teil ueber den oberen Bildrand,
    der auf der Spielebene bei z_rand liegt? Ein Teil VOR der Spielebene (tiefe < 0) ist naeher an der Kamera und wird um den Faktor
    12 / (12 + tiefe) groesser abgebildet – bezogen auf die Bildmitte, deshalb waechst auch der Abstand zur Mitte."""
    fak = konfig.KAMERA_ABSTAND / (konfig.KAMERA_ABSTAND + tiefe)
    return ((0.5 + (z_teil - z_rand) / bildhoehe) * fak - 0.5) * konfig.HOEHE


def auswerten(sc, stand="a12"):
    """Szene vermessen und durch die Bildanalyse schicken; Rueckgabe (Vermessung, Bericht)."""
    v = sv.vermesse(sc, schritt=1)
    with tempfile.TemporaryDirectory() as d:
        json.dump(v, open(os.path.join(d, "test.json"), "w"))
        ass = os.path.join(d, "u.ass")
        open(ass, "w", encoding="utf-8").write("[Events]\n")
        aus = os.path.join(d, "b.json")
        subprocess.run(["python3", os.path.join(WURZEL, "qa", "videoanalyse.py"), d, ass, "--aus", aus, "--regelstand", stand], capture_output=True, text=True)
        return v, json.load(open(aus, encoding="utf-8"))


def regeln(b, nur=("kopfumriss", "anschnitt")):
    return sorted({(x["regel"], x["urteil"]) for x in b["funde"] if x["art"] in nur})


def umriss_fund(b):
    return next((x for x in b["funde"] if x["art"] == "kopfumriss"), None)


def bild(name, sc, f=1):
    if not BILDER:
        return None
    render.einstellen(sc, None, "entwurf")
    sc.render.resolution_percentage = 50
    p = os.path.join(tempfile.gettempdir(), "kopfumriss_bilder", f"{len(STANDBILDER):02d}.png")
    os.makedirs(os.path.dirname(p), exist_ok=True)
    render.bild(p, sc, f)
    STANDBILDER.append((name, p))
    return p


def oberste_zeile_belegt(pfad, x0, x1):
    """Unabhaengig von der Vermessung: weicht die oberste Bildzeile zwischen x0 und x1 (Bildanteile) deutlich vom Himmel daneben ab?"""
    skript = ("import cv2,sys,numpy as np\nim=cv2.imread(sys.argv[1]).astype(int)\nw=im.shape[1]\n"
              "a,b=int(float(sys.argv[2])*w),int(float(sys.argv[3])*w)\nzeile=im[0:2,a:b].reshape(-1,3)\n"
              "himmel=np.median(np.concatenate([im[0:2,:max(4,a-20)].reshape(-1,3),im[0:2,min(w-4,b+20):].reshape(-1,3)]),axis=0)\n"
              "print(int((np.abs(zeile-himmel).max(axis=1)>40).sum()))\n")
    return int(subprocess.run([VENV, "-c", skript, pfad, str(x0), str(x1)], capture_output=True, text=True).stdout.strip() or -1)


# ------------------------------------------------------------------ die Faelle
def fall_muetze_ganz():
    sc, cam = neue_szene("muetze_ganz")
    k = kind("klassik")
    x0, x1, z0, z1, _ = welt(k, {"Bommel"})
    h = H_OBEN
    kamera.einstellung(cam, 0.0, (z1 + 0.05) - h / 2, h)                 # oberer Bildrand 5 cm ueber dem Bommel
    v, b = auswerten(sc)
    test("Muetze vollstaendig sichtbar: kein Befund", regeln(b) == [] and b["kopfumriss_vermessen"], f"Befunde {regeln(b)}, Urteil {b['urteil']}")
    p = bild("Muetze ganz im Bild: kein Befund", sc)
    if p:
        f = v["bilder"][0]["figuren"][k.name]["kopfumriss"]
        n = oberste_zeile_belegt(p, f[0], f[2])
        test("Muetze vollstaendig sichtbar: im gerenderten Bild liegt in der obersten Zeile nichts von der Figur", n == 0, f"{n} abweichende Bildpunkte")


def fall_bommel_oben():
    sc, cam = neue_szene("bommel_oben")
    k = kind("klassik")
    x0, x1, z0, z1, y = welt(k, {"Bommel"})
    h = H_OBEN
    kante = (z0 + z1) / 2                                                # oberer Bildrand mitten durch den Bommel
    kamera.einstellung(cam, 0.0, kante - h / 2, h)
    v, b = auswerten(sc)
    f = umriss_fund(b)
    soll_px = ueberstand_oben(z1, kante, h, y)
    test("Bommel oben angeschnitten: FEHLER kopfumriss_stehend, Rand oben, Teil Bommel",
         regeln(b) == [("kopfumriss_stehend", "FEHLER")] and f["rand"] == ["oben"] and f["teil"] == "Bommel" and b["urteil"] == "durchgefallen",
         f"Befunde {regeln(b)}, Teil {f and f['teil']}, Ueberstand {f and f['ueberstand_px']} Bildpunkte")
    test("Bommel oben angeschnitten: gemessener Ueberstand = aus der Geometrie berechneter (hoechstens 1 Bildpunkt Abweichung)",
         f and abs(f["ueberstand_px"] - soll_px) <= 1.0, f"gemessen {f and f['ueberstand_px']}, berechnet {soll_px:.1f}")
    kopf = v["bilder"][0]["figuren"][k.name]
    test("Bommel oben angeschnitten: der Kopf selbst ist ganz im Bild (deshalb sah die alte Regel nichts)", kopf["kopf_sichtbar"] == 1.0, f"kopf_sichtbar {kopf['kopf_sichtbar']}")
    _, b11 = auswerten(sc, "a11")
    test("Bommel oben angeschnitten: Regelstand a11 meldet nichts (die alte Luecke, nachgestellt)", regeln(b11) == [] and b11["urteil"] == "bestanden", f"a11: {regeln(b11)}, {b11['urteil']}")
    p = bild("Bommel oben angeschnitten: FEHLER", sc)
    if p:
        n = oberste_zeile_belegt(p, kopf["kopfumriss"][0], kopf["kopfumriss"][2])
        test("Bommel oben angeschnitten: im gerenderten Bild liegt der Bommel in der obersten Zeile", n > 0, f"{n} abweichende Bildpunkte")


def fall_schirm_seitlich():
    sc, cam = neue_szene("schirm_seitlich")
    k = kind("kappe", r=1)                                                # schaut nach rechts: der Schirm ragt nach rechts
    x0, x1, z0, z1, _ = welt(k, {"Kappe_Schirm"})
    kx0, kx1, kz0, kz1, _ = welt(k, {"Kopf"})
    h = 3.0
    kante = (max(x0, kx1) + x1) / 2                                       # rechter Bildrand durch den Teil des Schirms, der ueber den Kopf hinausragt
    kamera.einstellung(cam, kante - h * SEITE / 2, 1.0, h)
    v, b = auswerten(sc)
    f = umriss_fund(b)
    test("Schirm der Kappe seitlich angeschnitten: FEHLER, Rand rechts, Teil Kappe_Schirm",
         regeln(b) == [("kopfumriss_stehend", "FEHLER")] and f["rand"] == ["rechts"] and f["teil"] == "Kappe_Schirm", f"Befunde {regeln(b)}, Teil {f and f['teil']}, {f and f['ueberstand_px']} Bildpunkte")
    bild("Schirm seitlich angeschnitten: FEHLER", sc)


def fall_hut_seitlich():
    sc, cam = neue_szene("hut_seitlich")
    k = kind("ringel", r=1)
    kx0, kx1, kz0, kz1, _ = welt(k, {"Kopf"})
    mitte, breit = (kx0 + kx1) / 2, (kx1 - kx0)
    filz = material.papier("Test_Hut", "#3b2a20")
    krempe = formen.flaeche("CH_Erzaehler.Hut_Krempe", formen.rundrechteck(breit * 2.1, 0.03, 0.012, 5, 0.0, 0.0), filz, (mitte, -0.13, kz1 - 0.03))
    kuppe = formen.flaeche("CH_Erzaehler.Hut_Kuppe", formen.rundrechteck(breit * 0.95, 0.14, 0.03, 6, 0.0, 0.0), filz, (mitte, -0.13, kz1 + 0.04))
    for o in (krempe, kuppe):                                             # Test-Hut: haengt nur am Kopfknochen, heisst wie kein Bibliotheksteil
        figur._binde(o, k, "kopf")                                        # bindet, ohne zu verschieben (das Teil ist an seiner Weltposition gebaut)
    hx0, hx1, hz0, hz1, _ = welt(k, {"Hut_Krempe"})
    test("Hut: der Test-Hut sitzt auf dem Kopf und ragt seitlich ueber ihn hinaus (Voraussetzung des Falls)", abs(hz1 - kz1) < 0.05 and hx0 < kx0 - 0.05 and hx1 > kx1 + 0.05,
         f"Krempe x {hx0:.2f}..{hx1:.2f} m, z {hz0:.2f}..{hz1:.2f} m; Kopf x {kx0:.2f}..{kx1:.2f} m, oben {kz1:.2f} m")
    h = 3.0
    kante = (hx0 + kx0) / 2                                               # linker Bildrand durch die Krempe, die links ueber den Kopf hinausragt
    kamera.einstellung(cam, kante + h * SEITE / 2, 1.0, h)
    v, b = auswerten(sc)
    f = umriss_fund(b)
    test("Hut seitlich angeschnitten (Test-Hut am Kopfknochen): FEHLER, Rand links, Teil Hut_Krempe",
         regeln(b) == [("kopfumriss_stehend", "FEHLER")] and f["rand"] == ["links"] and f["teil"] == "Hut_Krempe", f"Befunde {regeln(b)}, Teil {f and f['teil']}, {f and f['ueberstand_px']} Bildpunkte")
    bild("Hut seitlich angeschnitten: FEHLER", sc)


def fall_haare_oben():
    sc, cam = neue_szene("haare_oben")
    k = kind("rotkapuze")
    kx0, kx1, kz0, kz1, _ = welt(k, {"Kopf"})
    hx0, hx1, hz0, hz1, _ = welt(k, {"Haar_Wirbel", "Haar_Wirbel_1", "Haar"})
    h = H_OBEN
    kante = (kz1 + hz1) / 2 if hz1 > kz1 + 0.01 else None
    test("Haare: die Frisur ragt ueber den Kopf hinaus (Voraussetzung des Falls)", kante is not None, f"Kopf oben {kz1:.3f} m, Haare oben {hz1:.3f} m")
    if kante is None:
        return
    kamera.einstellung(cam, 0.0, kante - h / 2, h)                        # oberer Bildrand zwischen Kopfoberkante und Haarspitze
    v, b = auswerten(sc)
    f = umriss_fund(b)
    test("Haare oben angeschnitten: FEHLER nach der Bildrandregel (Haare gehoeren zum Kopfumriss)",
         regeln(b) == [("kopfumriss_stehend", "FEHLER")] and f["rand"] == ["oben"] and f["teil"].startswith("Haar"), f"Befunde {regeln(b)}, Teil {f and f['teil']}, {f and f['ueberstand_px']} Bildpunkte")
    bild("Haare oben angeschnitten: FEHLER", sc)


def fall_haare_haengend():
    """Portraet der Mittagsfrau: das lange Haar haengt am Koerper herab und verlaesst das Bild unten und – unterhalb des Kinns – auch seitlich."""
    sc, cam = neue_szene("haare_haengend")
    w = monster.baue_mittagsfrau("Mittagsfrau", 0.0, 0.0)
    mb.baue_alle(w)
    kx0, kx1, kz0, kz1, _ = welt(w, {"Kopf"})
    figur.drehe(w, "haar", 9.0, 1)                                       # das Haar pendelt zur Seite (wie im Film: es haengt an einem eigenen Knochen)
    bpy.context.view_layer.update()
    haar = [o for o in sv.familie(w) if o.type == "MESH" and o.name.split(".", 1)[-1] == "Haar_Hinten"][0]
    pts = [haar.matrix_world @ v.co for v in haar.data.vertices]
    oben_x = max(p.x for p in pts if p.z >= kz0)                          # rechter Haarrand auf Kopfhoehe
    unten_x = max(p.x for p in pts if p.z < kz0)                          # rechter Haarrand unterhalb des Kinns
    ax0, ax1, az0, az1, _ = welt(w, {"Kranz", "Kranz_Grannen", "Kornblumen", "Mohn", "Haar_Vorn", "Haar_Lose"})
    h = 1.25
    test("Haengendes Haar: unterhalb des Kinns reicht es weiter nach rechts als auf Kopfhoehe (Voraussetzung des Falls)", unten_x > oben_x + 0.04,
         f"rechter Haarrand auf Kopfhoehe {oben_x:.3f} m, unter dem Kinn {unten_x:.3f} m, Kinn bei {kz0:.2f} m")
    kante = (max(oben_x, ax1) + unten_x) / 2                              # rechter Bildrand: schneidet nur das herabhaengende Haar
    kamera.einstellung(cam, kante - h * SEITE / 2, (az1 + 0.05) - h / 2, h)
    v, b = auswerten(sc)
    x = v["bilder"][0]["figuren"][w.name]
    test("Haengendes Haar verlaesst das Bild unten und seitlich unterhalb des Kinns (Portraet): kein Befund",
         regeln(b) == [] and x["kopf_sichtbar"] == 1.0 and x["koerper"][2] > 1.0 and x["koerper"][3] > 1.0,
         f"Befunde {regeln(b)}; Kopfumriss {x['kopfumriss']}, Koerperkasten rechts {x['koerper'][2]:.3f}, unten {x['koerper'][3]:.3f}")
    bild("Haar haengt unten und seitlich aus dem Bild: kein Befund", sc)
    return w, cam, sc, oben_x, kx1, az1


def fall_haare_kopfhoehe():
    """Dieselbe Figur: jetzt liegt der Bildrand zwischen Gesicht und Haarrand AUF KOPFHOEHE – das Haar neben dem Gesicht ist angeschnitten."""
    sc, cam = neue_szene("haare_kopfhoehe")
    w = monster.baue_mittagsfrau("Mittagsfrau", 0.0, 0.0)
    mb.baue_alle(w)
    kx0, kx1, kz0, kz1, _ = welt(w, {"Kopf"})
    haar = [o for o in sv.familie(w) if o.type == "MESH" and o.name.split(".", 1)[-1] in ("Haar_Hinten", "Haar_Vorn")]
    oben_x = max((o.matrix_world @ v.co).x for o in haar for v in o.data.vertices if (o.matrix_world @ v.co).z >= kz0)
    ax0, ax1, az0, az1, _ = welt(w, {"Kranz", "Kranz_Grannen", "Kornblumen", "Mohn"})
    h = 1.25
    kante = (kx1 + oben_x) / 2 + 0.02
    kamera.einstellung(cam, kante - h * SEITE / 2, (az1 + 0.05) - h / 2, h)
    v, b = auswerten(sc)
    f = umriss_fund(b)
    test("Haar auf Kopfhoehe seitlich angeschnitten (neben dem Gesicht): FEHLER, Rand rechts",
         ("kopfumriss_stehend", "FEHLER") in regeln(b) and f["rand"] == ["rechts"] and v["bilder"][0]["figuren"][w.name]["kopf_sichtbar"] == 1.0,
         f"Befunde {regeln(b)}, Teil {f and f['teil']}, {f and f['ueberstand_px']} Bildpunkte")
    bild("Haar neben dem Gesicht angeschnitten: FEHLER", sc)


def fall_atemwolke():
    """Krampus: die durchscheinende Atemwolke ragt seitlich aus dem Bild, Kopf, Ohren und Hoerner sind im Bild."""
    sc, cam = neue_szene("atemwolke")
    w = monster.baue_krampus("Krampus", 0.0, 0.0)
    mb.baue_alle(w)
    teile = {o.name.split(".", 1)[-1]: o for o in sv.familie(w) if o.type == "MESH"}
    test("Durchscheinend oder deckend: Atemwolke und Augenschein zaehlen nicht zum Kopfumriss, Horn, Ohr und Maehne schon",
         not sv.deckend(teile["Atem"]) and not sv.deckend(teile["Augenschein_L"]) and sv.deckend(teile["Horn_L"]) and sv.deckend(teile["Ohr_L"]) and sv.deckend(teile["Maehne"]),
         str({n: sv.deckend(teile[n]) for n in ("Atem", "Augenschein_L", "Horn_L", "Ohr_L", "Maehne")}))
    teile["Atem"].delta_location.x += 0.35                                # die Atemwolke treibt vom Maul weg (im Film waechst und wandert sie)
    bpy.context.view_layer.update()
    ax0, ax1, az0, az1, _ = welt(w, {"Atem"})
    fest = [o for n, o in teile.items() if sv.knochen_von(o, w) in sv.kopf_knochen(w) and sv.deckend(o) and not o.hide_render]
    gx0, gx1, gz0, gz1, _ = welt(w, {"Gesicht"})
    pts = [o.matrix_world @ v.co for o in fest for v in o.data.vertices]
    fx1 = max(p.x for p in pts if p.z >= gz0)                              # rechter Rand der festen Kopfteile auf Kopfhoehe
    fz1 = max(p.z for p in pts)
    if ax1 <= fx1 + 0.03:
        test("Atemwolke: ragt in diesem Aufbau nicht ueber die festen Kopfteile hinaus – Fall nicht pruefbar", False, f"Atem bis {ax1:.2f} m, feste Teile bis {fx1:.2f} m")
        return
    h = 3.6
    kante = (fx1 + ax1) / 2
    kamera.einstellung(cam, kante - h * SEITE / 2, (fz1 + 0.08) - h / 2, h)
    v, b = auswerten(sc)
    x = v["bilder"][0]["figuren"][w.name]
    test("Atemwolke (durchscheinend) ragt seitlich aus dem Bild, alle festen Kopfteile sind im Bild: kein Befund",
         regeln(b) == [] and not x["kopfumriss_rand"], f"Befunde {regeln(b)}; Atem bis {ax1:.2f} m, feste Teile bis {fx1:.2f} m, Bildrand {kante:.2f} m; kopfumriss_rand {x['kopfumriss_rand']}")


def fall_nicken():
    sc, cam = neue_szene("nicken", bis=40)
    k = kind("klassik")
    x0, x1, z0, z1, _ = welt(k, {"Bommel"})
    for f, grad in ((1, 0.0), (8, 14.0), (16, -12.0), (24, 10.0), (32, -14.0), (40, 0.0)):      # Kopf wippt und dreht: der Bommel schwingt mit
        figur.drehe(k, "kopf", grad, f)
    h = H_OBEN
    kamera.einstellung(cam, 0.0, (z1 + 0.06) - h / 2, h)                 # 6 cm Luft ueber dem ruhenden Bommel (2 % der Bildhoehe)
    v, b = auswerten(sc)
    weg = [x["figuren"][k.name]["kopfumriss"] for x in v["bilder"]]
    test("Normale Kopfbewegung ohne Anschnitt: kein Fehlalarm", regeln(b) == [] and b["urteil"] == "bestanden",
         f"Befunde {regeln(b)}; Umriss-Oberkante schwankt {min(w_[1] for w_ in weg):.4f}–{max(w_[1] for w_ in weg):.4f} der Bildhoehe, links {min(w_[0] for w_ in weg):.3f}–{max(w_[0] for w_ in weg):.3f}")
    test("Normale Kopfbewegung: der Umriss bewegt sich wirklich mit (Bommel schwingt seitlich mehr als 1 % der Bildbreite)",
         max(w_[2] for w_ in weg) - min(w_[2] for w_ in weg) > 0.01, f"rechte Kante {min(w_[2] for w_ in weg):.3f}–{max(w_[2] for w_ in weg):.3f}")
    bild("Kopfbewegung mit genug Luft: kein Fehlalarm", sc, 8)


def fall_grossaufnahme():
    sc, cam = neue_szene("gross")
    k = kind("klassik")
    x0, x1, z0, z1, _ = welt(k, {"Bommel"})
    kx0, kx1, kz0, kz1, _ = welt(k, {"Kopf"})
    h = (kz1 - kz0) / 0.50                                                # Kopf fuellt 50 % der Bildhoehe (Grenze 45 %)
    kante = (z0 + z1) / 2
    kamera.einstellung(cam, 0.0, kante - h / 2, h)
    v, b = auswerten(sc)
    test("Grossaufnahme mit angeschnittenem Bommel: gewollt (weder Fehler noch Hinweis)",
         regeln(b) == [("kopfumriss_grossaufnahme", "OK")] and b["fehler"] == 0 and b["urteil"] == "bestanden", f"Befunde {regeln(b)}, Urteil {b['urteil']}")
    bild("Grossaufnahme: Anschnitt gewollt", sc)


def fall_abgang():
    sc, cam = neue_szene("abgang", bis=60)
    k = kind("kappe", x=0.0, r=1)
    kx0, kx1, kz0, kz1, _ = welt(k, {"Kopf"})
    x0, x1, z0, z1, _ = welt(k, {"Kappe_Schirm"})
    h = 3.0
    bewegung.laufe(k, 0.0, 1.2, 1, 60, aktion="AN_Gehen_Natur")
    kamera.einstellung(cam, (x1 + 0.45) - h * SEITE / 2, 1.0, h)          # der rechte Bildrand liegt 45 cm vor dem Schirm: die Figur geht hinein
    v, b = auswerten(sc)
    arten = regeln(b)
    test("Figur geht aus dem Bild, der Schirm erreicht den Rand zuerst: Hinweis (Auftritt/Abgang), kein Fehler durch den Kopfumriss",
         ("kopfumriss_auftritt", "HINWEIS") in arten and ("kopfumriss_stehend", "FEHLER") not in arten, f"Befunde {arten}")
    bild("Abgang: Hinweis", sc, next((x["bild"] for x in v["bilder"] if x["figuren"][k.name]["kopfumriss_rand"].get("rechts")), 30))


def fall_krampus_hoerner():
    sc, cam = neue_szene("krampus")
    w = monster.baue_krampus("Krampus", 0.0, 0.0)
    mb.baue_alle(w)
    x0, x1, z0, z1, _ = welt(w, {"Horn_L", "Horn_R"})
    gx0, gx1, gz0, gz1, _ = welt(w, {"Gesicht"})
    h = 3.6
    kante = (gz1 + z1) / 2                                                # oberer Bildrand zwischen Gesicht und Hornspitzen
    kamera.einstellung(cam, 0.0, kante - h / 2, h)
    v, b = auswerten(sc)
    f = umriss_fund(b)
    test("Krampus steht, Hoerner oben angeschnitten: FEHLER kopfumriss_stehend (die Regel gilt fuer alle Figuren)",
         ("kopfumriss_stehend", "FEHLER") in regeln(b) and f["teil"].startswith("Horn") and f["rand"] == ["oben"], f"Befunde {regeln(b, ('kopfumriss', 'anschnitt', 'silhouette'))}, Teil {f and f['teil']}")
    test("Krampus: die aeltere Regel 'silhouette' meldet denselben Rand weiterhin als Hinweis (Ueberschneidung, dokumentiert)",
         ("silhouette", "HINWEIS") in regeln(b, ("silhouette",)), str(regeln(b, ("silhouette",))))
    bild("Krampus, Hoerner oben angeschnitten: FEHLER", sc)


def fall_toleranz():
    sc, cam = neue_szene("toleranz")
    k = kind("klassik")
    x0, x1, z0, z1, y = welt(k, {"Bommel"})
    h = H_OBEN
    fak = konfig.KAMERA_ABSTAND / (konfig.KAMERA_ABSTAND + y)
    for px, erwartet in ((1.0, []), (4.0, [("kopfumriss_stehend", "FEHLER")])):
        kante = z1 - h * ((px / konfig.HOEHE + 0.5) / fak - 0.5)          # der Bommel ragt genau px Bildpunkte ueber den oberen Rand (Umkehrung von ueberstand_oben)
        kamera.einstellung(cam, 0.0, kante - h / 2, h)
        v, b = auswerten(sc)
        mess = v["bilder"][0]["figuren"][k.name]["kopfumriss_rand"].get("oben", ["", 0.0])[1]
        test(f"Toleranz: {px:g} Bildpunkt(e) Ueberstand -> {'kein Befund' if not erwartet else 'FEHLER'} (Grenze 2 Bildpunkte)", regeln(b) == erwartet, f"gemessen {mess} Bildpunkte, Befunde {regeln(b)}")


def main():
    for fall in (fall_muetze_ganz, fall_bommel_oben, fall_schirm_seitlich, fall_hut_seitlich, fall_haare_oben, fall_haare_haengend, fall_haare_kopfhoehe, fall_nicken,
                 fall_grossaufnahme, fall_abgang, fall_krampus_hoerner, fall_atemwolke, fall_toleranz):
        fall()
    ok = all(t["ok"] for t in TESTS)
    pfad = os.path.join(WURZEL, "qa", "berichte", "kopfumriss_auftrag12")
    json.dump({"ergebnis": "bestanden" if ok else "durchgefallen", "mit_bildern": BILDER, "tests": TESTS}, open(pfad + ".json", "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    z = ["# Kopfumriss – Pruefung an echten Figuren (Auftrag 12)", "", f"Ergebnis: **{'bestanden' if ok else 'durchgefallen'}** ({sum(t['ok'] for t in TESTS)} von {len(TESTS)})", "",
         "| Test | ok | Messwert |", "|---|---|---|"] + [f"| {t['test']} | {'ja' if t['ok'] else '**nein**'} | {t['info']} |" for t in TESTS]
    open(pfad + ".md", "w", encoding="utf-8").write("\n".join(z) + "\n")
    if BILDER and STANDBILDER:
        ziel = os.path.join(WURZEL, "docs", "bilder", "14_kopfumriss_faelle.jpg")
        skript = ("import cv2,sys,json,numpy as np\nd=json.loads(sys.argv[2])\nims=[]\n"
                  "for name,p in d:\n im=cv2.imread(p)\n im=cv2.copyMakeBorder(im,44,0,0,0,cv2.BORDER_CONSTANT,value=(30,30,30))\n"
                  " cv2.putText(im,name[:46],(8,29),cv2.FONT_HERSHEY_SIMPLEX,0.55,(255,255,255),1,cv2.LINE_AA)\n"
                  " cv2.rectangle(im,(0,44),(im.shape[1]-1,im.shape[0]-1),(0,0,255),2)\n ims.append(im)\n"
                  "n=6\nwhile len(ims)%n: ims.append(np.zeros_like(ims[0]))\n"
                  "cv2.imwrite(sys.argv[1],np.vstack([np.hstack(ims[i:i+n]) for i in range(0,len(ims),n)]),[cv2.IMWRITE_JPEG_QUALITY,86])\n")
        subprocess.run([VENV, "-c", skript, ziel, json.dumps(STANDBILDER, ensure_ascii=True)], check=True)
        print("BILD", ziel)
    print("KOPFUMRISS", "bestanden" if ok else "durchgefallen", sum(t["ok"] for t in TESTS), "von", len(TESTS))
    return 0 if ok else 1


sys.exit(main())
