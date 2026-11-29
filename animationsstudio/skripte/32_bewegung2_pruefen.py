"""Stufe 32 – Pruefung des Bewegungsbaukastens 2 (Auftrag 14): neue Gangarten, Drehen, Fallen, Aufstehen, Springen, Wege der Monster.

    blender -b --factory-startup -P skripte/32_bewegung2_pruefen.py        ->  qa/berichte/bewegung2_pruefung.json

Gemessen wird an der gebauten Figur, Bild fuer Bild (wie skripte/14_gang_pruefen.py): taucht ein Fuss in den Boden, rutscht ein
stehender Fuss, kommt die Figur am geplanten Ort an, liegt sie nach dem Sturz wirklich am Boden und in Blickrichtung, steht sie danach
wieder gerade. Das ist eine geometrische Pruefung – ob die Bewegung natuerlich WIRKT, sieht nur ein Mensch im fertigen Film.
"""
import json
import math
import os
import sys

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)
import _pfad  # noqa: F401,E402
os.environ["SZENE_VERMESSEN_ALS_MODUL"] = "1"
WURZEL = os.path.dirname(HIER)
sys.path.insert(0, os.path.join(WURZEL, "qa"))
import bpy  # noqa: E402
import szene_vermessen as sv  # noqa: E402
from studio import szene, figur, bewegung, bewegung2, bau3, monster, regie  # noqa: E402
from studio import monsterbewegung as mb  # noqa: E402
from studio.kern import inszenierung as I  # noqa: E402

GRENZEN = {"eintauchen_cm": 0.3, "rutschen_cm": 0.5}
# Rennen (3 Schritte/s) und Rueckwaertsgehen: der aufsetzende Fuss bewegt sich im Bild des Aufsatzes noch 0,5 bis 0,8 cm (gemessen; ein Schritt
# dauert nur 10 Bilder, Anlauf und Schlussschritt werden auf ganze Bilder gerundet). Grenze dafuer: 1 cm in einem Bild.
RUTSCHEN_SCHNELL_CM = 1.0
BODEN = 0.001
ERG = []


def test(name, ok, regel, art="funktion", fehlerart="-", info=""):
    ERG.append({"test": name, "ok": bool(ok), "gruppe": "bewegung2", "art": art, "regel": regel, "fehlerart": fehlerart, "info": str(info)[:300]})
    print(("  ok      " if ok else "  FEHLER  ") + name + (f"  ({str(info)[:200]})" if info and not ok else ""))


def neu(name, bis=200):
    sc = szene.neue_szene(name)
    sc.frame_start, sc.frame_end = 1, bis
    return sc


def kind(x, richtung=1):
    k = figur.baue_hauptfigur("Erzaehler", outfit="klassik")
    bewegung.baue_alle(k)
    bewegung2.baue_alle(k)
    k.location = (x, 0.0, 0.0)
    bewegung.spiele(k, "AN_Stehen", 1, wiederholungen=4, halten=False)
    figur.richtung(k, richtung, 1)
    return k


def messe(rig, b0, b1):
    """Je Bild: tiefster Punkt je Bein und die Sohlenpunkte, die den Boden beruehren (mit ihrem x)."""
    sc = bpy.context.scene
    sc.frame_set(b0)
    info = sv.fuesse_vorbereiten(rig)
    boden = rig.matrix_world.translation.z
    reihe = []
    for f in range(b0, b1 + 1):
        sc.frame_set(f)
        fu = sv.fuesse(rig, info)
        e = {"bild": f, "L": fu["L"], "R": fu["R"], "boden": {}}
        for s, i in info.items():
            e["boden"][s] = {(o.name, v.index): p.x for o in i["teile"] for v in o.data.vertices for p in (o.matrix_world @ v.co,) if p.z - boden <= BODEN}
        reihe.append(e)
    return reihe


def auswerten(reihe):
    out = {"eintauchen_cm": 0.0, "rutschen_cm": 0.0}
    for s in ("L", "R"):
        out["eintauchen_cm"] = max(out["eintauchen_cm"], round(-100 * min(r[s]["tiefster"][1] for r in reihe), 2))
        for i in range(1, len(reihe)):
            vor, b = reihe[i - 1]["boden"][s], reihe[i]["boden"][s]
            for key, x in b.items():
                if key in vor:
                    out["rutschen_cm"] = max(out["rutschen_cm"], round(100 * abs(x - vor[key]), 2))
    return out


def hoehe_und_boden(rig):
    """Hoehe und tiefster Punkt der Figur an ihren wirklichen Eckpunkten (nicht am umschliessenden Kasten: dessen Ecken liegen bei einer
    gekippten Figur tiefer als jedes Teil) – unabhaengig von der Messung im Bewegungsbaukasten."""
    zs = [(o.matrix_world @ v.co).z for o in regie.familie(rig) if o.type == "MESH" and not o.name.startswith("FX_Schatten") and not o.hide_render for v in o.data.vertices]
    return max(zs) - min(zs), min(zs), bau3.umriss(rig)


def main():
    # ---- neue Gangarten: fester Standfuss, kein Eintauchen, Ziel wird erreicht
    for art in ("schnell_gehen", "rennen", "schleichen", "rueckwaerts"):
        for richtung in (1, -1):
            neu(f"g_{art}_{richtung}")
            blick = richtung if art != "rueckwaerts" else -richtung
            k = kind(-richtung * 1.2, blick)
            schritt, takt = I.GANG[art]
            n = 6 if art != "rueckwaerts" else 4
            sl = bewegung2.schrittlaenge(k, art)
            test(f"{art}: Schrittlaenge der Figur = Schrittlaenge der Planung ({schritt} m)", abs(sl - schritt) < 0.002, "bewegung2.schrittlaenge = inszenierung.GANG", "daten", "Planung und Bau laufen auseinander", sl)
            x0, x1 = -richtung * 1.2, -richtung * 1.2 + richtung * (n - 1) * sl
            b1 = 10 + int(round(n / takt * 30))
            r = bewegung2.gang(k, art, x0, x1, 10, b1)
            wer = "nach rechts" if richtung > 0 else "nach links"
            test(f"{art} {wer}: kommt am geplanten Ort an (ganze Schritte)", abs(r["x_ende"] - x1) < 0.012, "bewegung2.gang: Ziel", fehlerart="Figur am falschen Ort", info=(r["x_ende"], x1))
            test(f"{art} {wer}: {n} Schritte mit Anlauf und Schlussschritt", r["schritte_gesamt"] == n and r["bild_steht"] == b1, "bewegung2.gang: Schritte", fehlerart="Schrittzahl falsch", info=r)
            kz = auswerten(messe(k, 10, b1 + 6))
            for g, grenze in GRENZEN.items():
                grenze = RUTSCHEN_SCHNELL_CM if g == "rutschen_cm" and art in ("rennen", "rueckwaerts") else grenze
                test(f"{art} {wer}: {g} <= {grenze}", kz[g] <= grenze, f"neuer Gang haelt Grenze: {g.split('_')[0]}", fehlerart="Fuss taucht ein" if "ein" in g else "Fuss rutscht", info=kz[g])
            auf = regie.fussaufsaetze(k, 10, b1)
            test(f"{art} {wer}: Fussaufsaetze messbar (fuer die Schritt-Toene)", n - 2 <= len(auf) <= n + 1, "Fussaufsaetze fuer Schritt-Toene", fehlerart="Schritt-Ton fehlt", info=auf)
            if art == "rueckwaerts":
                bpy.context.scene.frame_set(b1)
                test(f"rueckwaerts {wer}: die Figur blickt weiter gegen die Bewegungsrichtung (dreht sich nicht um)", (k.scale.x > 0) == (blick > 0), "bewegung2.gang: rueckwaerts", fehlerart="Figur dreht sich um")
    # ---- Drehen
    neu("drehen")
    k = kind(0.0, 1)
    ok = bewegung2.drehen(k, 20, 8, -1)
    sc = bpy.context.scene
    sc.frame_set(19); a = k.scale.x
    sc.frame_set(24); mitte = abs(k.scale.x)
    sc.frame_set(29); b = k.scale.x
    test("drehen: die Figur zeigt vorher nach rechts, danach nach links, dazwischen ist sie schmal (klappt um)", ok and a > 0.9 and b < -0.9 and mitte < 0.3, "bewegung2.drehen", fehlerart="Figur dreht sich nicht", info=(a, mitte, b))
    test("drehen in die Richtung, in die die Figur schon blickt: nichts geschieht", bewegung2.drehen(k, 40, 8, -1) is False, "bewegung2.drehen", "kein_fehlalarm")
    # ---- Fallen, Liegen, Aufstehen (beide Richtungen)
    for richtung in (1, -1):
        neu(f"fall_{richtung}")
        k = kind(0.0, richtung)
        wer = "nach rechts" if richtung > 0 else "nach links"
        r = bewegung2.fallen(k, 20, 22, 80)
        sc = bpy.context.scene
        sc.frame_set(15); h0, _, _ = hoehe_und_boden(k)
        sc.frame_set(46); h1, z1, u1 = hoehe_und_boden(k)
        kopf = (k.matrix_world @ k.pose.bones["kopf"].head).x - k.matrix_world.translation.x
        test(f"fallen {wer}: die Figur liegt danach flach (Hoehe unter 0,75 m statt {h0:.2f} m)", h1 < 0.75, "bewegung2.fallen", fehlerart="Figur faellt nicht", info=h1)
        test(f"fallen {wer}: der Kopf liegt in Blickrichtung vor den Fuessen (Sturz nach vorn, nicht nach hinten)", kopf * richtung > 0.5, "bewegung2.fallen", fehlerart="Sturz in die falsche Richtung", info=kopf)
        test(f"fallen {wer}: kein Teil der liegenden Figur unter dem Boden (hoechstens 0,5 cm) und nichts schwebt (hoechstens 1 cm)", -0.005 <= z1 <= 0.01, "bewegung2.fallen", fehlerart="Figur im Boden", info=z1)
        tief = []
        for f in range(20, 43):
            sc.frame_set(f)
            tief.append(hoehe_und_boden(k)[1])
        test(f"fallen {wer}: waehrend des ganzen Sturzes taucht nichts mehr als 1 cm in den Boden", min(tief) > -0.01, "bewegung2.fallen", fehlerart="Figur im Boden", info=min(tief))
        test(f"fallen {wer}: der Aufprall liegt innerhalb des Sturzes (fuer den Ton)", 20 < r["aufprall_bild"] < 42, "bewegung2.fallen: Aufprallbild", fehlerart="Ton am falschen Bild", info=r)
        sc.frame_set(50); p1 = bau3.umriss(k)
        sc.frame_set(78); p2 = bau3.umriss(k)
        test(f"liegen {wer}: die Figur bleibt bis zum Aufstehen ruhig liegen", max(abs(a - b) for a, b in zip(p1[:4], p2[:4])) < 0.02, "bewegung2.fallen: liegen", fehlerart="Figur springt")
        bewegung2.aufstehen(k, 80, 34)
        sc.frame_set(120); h2, z2, _ = hoehe_und_boden(k)
        test(f"aufstehen {wer}: die Figur steht wieder aufrecht und auf dem Boden", abs(h2 - h0) < 0.03 and abs(z2) < 0.005 and abs(k.rotation_euler[1]) < 1e-4 and abs(k.location.z) < 1e-4,
             "bewegung2.aufstehen", fehlerart="Figur steht schief", info=(h2, h0, z2))
        hoch = []
        for f in range(80, 115):
            sc.frame_set(f)
            hoch.append(hoehe_und_boden(k)[0])
        test(f"aufstehen {wer}: die Figur richtet sich stetig auf (Hoehe waechst, kein Ruecksprung um mehr als 12 cm)", all(b - a > -0.12 for a, b in zip(hoch, hoch[1:])) and hoch[-1] - hoch[0] > 0.5,
             "bewegung2.aufstehen", fehlerart="Figur springt", info=(round(hoch[0], 2), round(hoch[-1], 2)))
    # ---- Springen
    neu("sprung")
    k = kind(0.0, 1)
    bewegung2.springen(k, 20)
    sc = bpy.context.scene
    zs = []
    for f in range(20, 46):
        sc.frame_set(f)
        zs.append(hoehe_und_boden(k)[1])
    test("springen: die Fuesse heben mindestens 15 cm ab und landen wieder auf dem Boden", max(zs) > 0.15 and abs(zs[-1]) < 0.01, "bewegung2.springen", fehlerart="kein Sprung", info=(max(zs), zs[-1]))
    # ---- Monster: Weg zur Seite, Weg nach vorn (auf der Stelle stampfen), lange Strecke
    neu("krampus_seite", 260)
    w = monster.baue_krampus("Krampus", 2.6, 3.45, augenringe_stil="deutlich")
    mb.baue_alle(w)
    mb.ruhe(w, 1, 260, ein=0)
    r = bewegung2.weg(w, 2.6, 0.3, 10, 100, tiefe0=3.45, tiefe1=3.45)
    sc = bpy.context.scene
    sc.frame_set(100)
    test("Krampus seitlich 2,3 m in 3 s: kommt an, tritt dafuer schneller (hoechstens 2,6 Schritte/s) statt die Schritte zu ueberdehnen", abs(w.matrix_world.translation.x - 0.3) < 0.03 and r["schritte_pro_s"] <= 2.6 and
         abs(r["bein_grad"]) < 30, "bewegung2.weg: Krampus", fehlerart="ueberdehnter Schritt", info=r)
    kz = auswerten(messe(w, 10, 104))
    test("Krampus seitlich: Huf taucht hoechstens 0,3 cm ein", kz["eintauchen_cm"] <= 0.3, "neuer Gang haelt Grenze: eintauchen", fehlerart="Fuss taucht ein", info=kz)
    test("Krampus seitlich: Fussaufsaetze messbar (Stampf-Toene)", len(regie.fussaufsaetze(w, 10, 100)) >= 3, "Fussaufsaetze fuer Schritt-Toene", fehlerart="Schritt-Ton fehlt")
    r = bewegung2.weg(w, 0.3, 0.3, 110, 200, tiefe0=3.45, tiefe1=0.55)
    sc.frame_set(110); y0 = w.matrix_world.translation.y
    sc.frame_set(155); ym = w.matrix_world.translation.y
    sc.frame_set(200); y1 = w.matrix_world.translation.y
    test("Krampus nach vorn: Tiefe laeuft von 3,45 m auf 0,55 m, seitlich bleibt er stehen", abs(y0 - 3.45) < 0.02 and y1 < ym < y0 and abs(y1 - 0.55) < 0.02 and abs(w.matrix_world.translation.x - 0.3) < 0.01,
         "bewegung2.weg: Tiefe", fehlerart="Figur am falschen Ort", info=(y0, ym, y1))
    auf = regie.fussaufsaetze(w, 110, 200)
    test("Krampus nach vorn: er stampft dabei auf der Stelle (Hufe heben ab und setzen auf)", len(auf) >= 3 and r["weise"] == "stampfen", "bewegung2.weg: auf der Stelle stampfen", fehlerart="Figur gleitet", info=auf)
    sc.frame_set(230)
    u = bau3.umriss(w)
    test("Krampus steht danach wieder ruhig auf dem Boden", abs(u[2]) < 0.02, "bewegung2.weg: Stand", fehlerart="Figur schwebt", info=u[2])
    ok = sum(e["ok"] for e in ERG)
    json.dump({"bestanden": ok, "gesamt": len(ERG), "grenzen": GRENZEN, "tests": ERG}, open(os.path.join(WURZEL, "qa", "berichte", "bewegung2_pruefung.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print(f"BEWEGUNG2 {ok} von {len(ERG)} bestanden")
    return 0 if ok == len(ERG) else 1


code = main()
if code:
    sys.exit(code)
