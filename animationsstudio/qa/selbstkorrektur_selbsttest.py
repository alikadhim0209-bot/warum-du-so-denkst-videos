#!/usr/bin/env python3
"""Selbsttest der Selbstkorrektur (Auftrag 11, studio/selbstkorrektur.py) – ohne Blender, mit einer kuenstlichen Kamerawelt.

    python qa/selbstkorrektur_selbsttest.py   ->  qa/berichte/selbstkorrektur_selbsttest.json, Rueckgabe 1 bei einem Fehler

Die Welt: eine Einstellung mit Kamera (Mitte, Bildhoehe 4 m * faktor) und Figuren (Kopf als Kasten in Metern). Sie liefert dieselben
Befunde wie qa/videoanalyse.py (anschnitt_stehend, randluft, schrift_kopf, fuesse_angeschnitten) und dieselbe Vermessung.
Zum Vergleich laeuft die alte Logik aus Auftrag 10 (skripte/12: Korrekturen werden addiert, nie geprueft) in derselben Welt.
"""
import copy
import json
import os
import sys

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HIER))
from studio.selbstkorrektur import Selbstkorrektur, KORRIGIERBAR  # noqa: E402

ERG = []


def test(name, ok, info=""):
    ERG.append({"test": name, "ok": bool(ok), "info": info})
    print(("  ok      " if ok else "  FEHLER  ") + name + (f"  ({info})" if info else ""))


def welt(figuren, h0=4.0, cx0=0.0, cz0=1.6, extra=(), sprung=None):
    """Gibt eine Messfunktion zurueck: (korrektur, korrektur der vorigen Einstellung) -> (funde, vermessungs-eintrag).
    sprung = (dx_grenze, figur): liegt der Ausschnitt der VORIGEN Einstellung weiter als dx_grenze rechts, schneidet der Kamerasprung
    in diese Einstellung die Figur an (wie der Kopf 0,2 s nach einem Sprung in der Demo aus Auftrag 10)."""
    def messe(k, vorher=None):
        h = h0 * k.get("faktor", 1.0); w = h * 9 / 16
        cx, cz = cx0 + k.get("dx", 0.0), cz0 + k.get("dz", 0.0)
        links, oben = cx - w / 2, cz + h / 2
        eintrag = {"kamera": [cx, cz, h], "figuren": {}}
        funde = [dict(x) for x in extra]
        for f in figuren:
            kopf = [(f["x0"] - links) / w, (oben - f["oben"]) / h, (f["x1"] - links) / w, (oben - f["unten"]) / h]
            eintrag["figuren"][f["name"]] = {"kopf": kopf}
            rand = [r for r, b in (("links", kopf[0] < 0), ("rechts", kopf[2] > 1), ("oben", kopf[1] < 0)) if b]
            if "umriss" in f:                                        # Auftrag 12: Kopfumriss (x0, x1, oben) samt Hut, Bommel, Haaren – wie qa/videoanalyse.py
                u = f["umriss"]
                ku = [(u[0] - links) / w, (oben - u[2]) / h, (u[1] - links) / w, kopf[3]]
                eintrag["figuren"][f["name"]]["kopfumriss"] = ku
                ueber = [r for r, px in (("links", -ku[0] * 1080), ("rechts", (ku[2] - 1) * 1080), ("oben", -ku[1] * 1920)) if px > 2.0]
                if ueber and not rand:
                    funde.append({"regel": "kopfumriss_stehend", "urteil": "FEHLER", "figur": f["name"], "rand": ueber})
            if rand:
                funde.append({"regel": "anschnitt_stehend", "urteil": "FEHLER", "figur": f["name"], "rand": rand})
            elif kopf[0] < 0.02 or kopf[2] > 0.98:
                funde.append({"regel": "randluft", "urteil": "HINWEIS", "figur": f["name"]})
            if kopf[3] > 0.755 and not rand:
                funde.append({"regel": "schrift_kopf", "urteil": "HINWEIS", "figur": f["name"]})
            if (oben - f.get("fuss", 0.0)) / h > 1.0 and not rand:
                funde.append({"regel": "fuesse_angeschnitten", "urteil": "HINWEIS", "figur": f["name"]})
            if not rand and kopf[1] < 0.03:
                funde.append({"regel": "kopffreiheit", "urteil": "HINWEIS", "figur": f["name"]})
        if sprung and (vorher or {}).get("dx", 0.0) > sprung[0]:
            funde.append({"regel": "anschnitt_stehend", "urteil": "FEHLER", "figur": sprung[1], "rand": ["links"]})
        return funde, eintrag
    return messe


def plan_aus(einst):
    return {"szenen": [{"id": "s1", "einstellungen": [{"nr": nr, "bild0": 1 + 60 * (nr - 1), "bild1": 60 * nr, "ziel": ziel} for nr, ziel, _ in einst]}]}


def messen(plan, welten, korr):
    funde, verm = [], {"s1": {"bilder": []}}
    for e in plan["szenen"][0]["einstellungen"]:
        f, eintrag = welten[e["nr"]](korr.get("s1", {}).get(str(e["nr"]), {}), korr.get("s1", {}).get(str(e["nr"] - 1), {}))
        mitte = (e["bild0"] + e["bild1"]) // 2
        for x in f:
            x.update(szene="s1", von_s=(mitte - 1) / 30)
        verm["s1"]["bilder"].append(dict(eintrag, bild=mitte))
        funde += f
    return funde, verm


def neu_lauf(einst, runden=8):
    plan = plan_aus(einst)
    welten = {nr: w for nr, _, w in einst}
    ziele = {"s1": {nr: [ziel] for nr, ziel, _ in einst}}
    sk = Selbstkorrektur(plan)
    verlauf, gesehen = [], []
    for r in range(1, runden + 1):
        korr = sk.korrekturen()
        gesehen.append(json.dumps(korr, sort_keys=True))
        funde, verm = messen(plan, welten, korr)
        res = sk.runde(r, funde, verm, ziele)
        verlauf.append({"runde": r, "fehler": sum(f["urteil"] == "FEHLER" for f in funde), "befunde": len(funde), "punkte": res["punkte"],
                        "neu": len(res["neue_versuche"]), "zurueck": len(res["zurueckgenommen"])})
        if not res["neue_versuche"]:
            break
    kontrolle, _ = messen(plan, welten, sk.bestand())
    return sk, verlauf, gesehen, kontrolle


def alt_lauf(einst, runden=6):
    """Die Logik aus skripte/12 (Auftrag 10): jede Runde jeden Befund in eine Korrektur uebersetzen und ADDIEREN, ohne Pruefung."""
    plan = plan_aus(einst)
    welten = {nr: w for nr, _, w in einst}
    korr, verlauf = {"s1": {}}, []
    for r in range(1, runden + 1):
        funde, verm = messen(plan, welten, korr)
        verlauf.append(sorted((f["regel"], f["figur"]) for f in funde if f["regel"] in KORRIGIERBAR))
        neu = 0
        for f in funde:
            if f["regel"] not in KORRIGIERBAR:
                continue
            nr = next(e["nr"] for e in plan["szenen"][0]["einstellungen"] if (e["bild0"] + e["bild1"]) // 2 == int(round(f["von_s"] * 30)) + 1)
            ziel = next(z for n, z, _ in einst if n == nr)
            eintrag = verm["s1"]["bilder"][nr - 1]
            cx, cz, h = eintrag["kamera"]; breite = h * 9 / 16
            k = eintrag["figuren"][f["figur"]]["kopf"]
            if f["regel"] in ("anschnitt_stehend", "randluft"):
                mitte = (k[0] + k[2]) / 2
                d = {"dx": (-0.3 * breite if mitte < 0.5 else 0.3 * breite)} if f["figur"] != ziel else {"dx": (mitte - 0.5) * breite * 0.8, "faktor": 1.12}
            elif f["regel"] == "kopffreiheit":
                d = {"dz": 0.08 * h, "faktor": 1.08}
            elif f["regel"] == "schrift_kopf":
                d = {"dz": -max(0.05, k[3] - 0.70) * h}
            elif f["regel"] == "fuesse_angeschnitten":
                d = {"faktor": 1.10, "dz": -0.05 * h}
            else:
                continue
            alt = korr["s1"].get(str(nr), {})
            z = {"dx": alt.get("dx", 0) + d.get("dx", 0), "dz": alt.get("dz", 0) + d.get("dz", 0), "faktor": alt.get("faktor", 1.0) * d.get("faktor", 1.0)}
            if z["faktor"] > 1.6 or abs(z["dx"]) > 1.2:
                continue
            korr["s1"][str(nr)] = z
            neu += 1
        if neu == 0:
            break
    return verlauf


def main():
    # T1: Zielfigur rechts angeschnitten -> eine Korrektur, geloest
    w1 = welt([{"name": "A", "x0": 0.95, "x1": 1.30, "oben": 1.30, "unten": 0.95}])
    sk, v, gesehen, kontrolle = neu_lauf([(1, "A", w1)])
    b = sk.bericht()[0]
    test("einfacher Anschnitt: geloest, am Ende kein Befund", b["status"] == "geloest" and not kontrolle, f"{b['status']}, Verlauf {[x['befunde'] for x in v]}")
    test("einfacher Anschnitt: hoechstens 3 Runden", len(v) <= 3, f"{len(v)} Runden")

    # T2: Falle aus Auftrag 10 – zur Zielfigur schieben schneidet die Nebenfigur an
    w2 = welt([{"name": "A", "x0": 1.00, "x1": 1.30, "oben": 1.30, "unten": 0.95}, {"name": "B", "x0": -1.08, "x1": -0.80, "oben": 2.35, "unten": 1.95}])
    sk, v, gesehen, kontrolle = neu_lauf([(1, "A", w2)])
    b = sk.bericht()[0]
    zurueck = [x for x in b["verlauf"] if not x["angenommen"]]
    test("Falle: der Versuch, der die Nebenfigur anschneidet, wird zurueckgenommen", any("neuer Anschnitt" in x["grund"] for x in zurueck),
         json.dumps([(x["versuch"], x["grund"]) for x in b["verlauf"]], ensure_ascii=False))
    test("Falle: kein Stand wird zweimal gebaut (kein Pendeln)", len(gesehen) == len(set(gesehen)), f"{len(gesehen)} Staende, {len(set(gesehen))} verschieden")
    test("Falle: am Ende kein Anschnitt mehr", not [f for f in kontrolle if f["regel"] == "anschnitt_stehend"], json.dumps([(f["regel"], f["figur"]) for f in kontrolle]))
    pkt = [x["punkte"] for x in v]
    test("Falle: Punktzahl des besten Stands steigt nie", all(min(pkt[:i + 1]) >= min(pkt[:i + 2]) for i in range(len(pkt) - 1)) and Selbstkorrektur.punkte(kontrolle) == min(pkt),
         f"je Runde {pkt}, Kontrolle {Selbstkorrektur.punkte(kontrolle)}")
    alt = alt_lauf([(1, "A", w2)])
    test("Vergleich in derselben Falle: alte Logik (A10) braucht nicht weniger Runden als die neue", len(alt) >= len(v), f"alt {[len(x) for x in alt]}, neu {[x['befunde'] for x in v]}")

    # T2b: zwei Korrekturen arbeiten gegeneinander (Schrift ueber dem Kopf des Kindes / Kopffreiheit des grossen Monsters)
    w2b = welt([{"name": "K", "x0": -0.6, "x1": -0.25, "oben": 0.85, "unten": 0.50}, {"name": "M", "x0": 0.2, "x1": 0.9, "oben": 3.55, "unten": 2.95}])
    alt = alt_lauf([(1, "beide", w2b)], runden=8)
    sk, v, gesehen, kontrolle = neu_lauf([(1, "beide", w2b)])
    sk_b = sk.bericht()[0]
    wechsel = [i for i in range(2, len(alt)) if alt[i] and alt[i] != alt[i - 1] and set(alt[i]) - set(alt[i - 1])]
    test("gegenlaeufige Befunde: die alte Logik erzeugt in spaeteren Runden NEUE Befunde (wechselnde Fehler)", wechsel,
         " | ".join(",".join(f"{r}:{f}" for r, f in x) or "-" for x in alt))
    test("gegenlaeufige Befunde: die neue Logik nimmt keinen Stand an, der einen neuen Befund gegen einen alten tauscht",
         all(x["angenommen"] is False or x["punkte"] < x["vorher"] for x in sk_b["verlauf"]) and len(gesehen) == len(set(gesehen)),
         json.dumps([(x["versuch"], x["punkte"], x["vorher"], x["angenommen"]) for x in sk_b["verlauf"]], ensure_ascii=False))
    test("gegenlaeufige Befunde: Ergebnis gemeldet (geloest oder nicht automatisch loesbar), Lauf endet", sk_b["status"] in ("geloest", "nicht automatisch loesbar") and len(v) <= 5,
         f"{sk_b['status']} {sk_b['grund']}; Runden {len(v)}; am Ende {[(f['regel'], f['figur']) for f in kontrolle]}")

    # T9: Nachbar – der Sprung in die naechste Einstellung schneidet eine Figur an, wenn Einstellung 1 zu weit nach rechts rueckt
    w9a = welt([{"name": "A", "x0": 0.95, "x1": 1.30, "oben": 1.30, "unten": 0.95}])
    w9b = welt([{"name": "C", "x0": -0.3, "x1": 0.1, "oben": 1.30, "unten": 0.95}], sprung=(0.3, "C"))
    sk, v, gesehen, kontrolle = neu_lauf([(1, "A", w9a), (2, "C", w9b)])
    b1 = sk.bericht()[0]
    test("Nachbar: ein Versuch, der den Sprung in die naechste Einstellung verschlechtert, wird zurueckgenommen",
         any("anschnitt_stehend C" in x["grund"] for x in b1["verlauf"]), json.dumps([(x["versuch"], x["grund"]) for x in b1["verlauf"]], ensure_ascii=False))
    test("Nachbar: am Ende in keiner Einstellung ein Anschnitt", not [f for f in kontrolle if f["regel"] == "anschnitt_stehend"],
         json.dumps([(f["regel"], f["figur"]) for f in kontrolle]))

    # T2c: wie im ersten echten Lauf (projekte/test_kette): Kopf der Zielfigur OBEN angeschnitten – zuerst "hoeher"
    w2c = welt([{"name": "A", "x0": -0.25, "x1": 0.15, "oben": 3.75, "unten": 3.35}])
    sk, v, gesehen, kontrolle = neu_lauf([(1, "A", w2c)])
    b = sk.bericht()[0]
    test("Kopf oben angeschnitten: erste Variante ist 'hoeher', danach kein Anschnitt", b["verlauf"] and b["verlauf"][0]["versuch"].startswith("hoeher")
         and not [f for f in kontrolle if f["regel"] == "anschnitt_stehend"], json.dumps([(x["versuch"], x["angenommen"]) for x in b["verlauf"]], ensure_ascii=False))

    # T3: unloesbar – der Kopf ist breiter als jedes erlaubte Bild
    w3 = welt([{"name": "A", "x0": -2.0, "x1": 2.2, "oben": 1.6, "unten": 0.4}])
    sk, v, gesehen, kontrolle = neu_lauf([(1, "A", w3)])
    b = sk.bericht()[0]
    test("unloesbar: gemeldet als 'nicht automatisch loesbar' mit Grund", b["status"] == "nicht automatisch loesbar" and b["grund"], f"{b['status']}: {b['grund']}")
    test("unloesbar: hoechstens 3 Versuche, Lauf endet von selbst", b["versuche"] <= 3 and len(v) <= 5, f"{b['versuche']} Versuche, {len(v)} Runden")
    test("unloesbar: Befund bleibt im Bericht stehen (nicht verdeckt)", any(f["regel"] == "anschnitt_stehend" for f in b["offene_befunde"]))

    # T4: Grenze – noetige Verschiebung > 35 % der Bildbreite
    w4 = welt([{"name": "A", "x0": 2.6, "x1": 2.9, "oben": 1.3, "unten": 0.95}])
    sk, v, gesehen, kontrolle = neu_lauf([(1, "A", w4)])
    b = sk.bericht()[0]
    alle = [k for (sz, nr), e in sk.einst.items() for k in [e["stand"]]]
    test("Grenze: kein Stand jenseits der Grenzen gebaut", all(abs(x["dx"]) <= 0.35 * 4.0 * 1.5 * 9 / 16 + 1e-9 and x["faktor"] <= 1.5 for x in [json.loads(g)["s1"]["1"] for g in gesehen if json.loads(g).get("s1")]),
         f"{len(gesehen)} Staende")
    test("Grenze: gemeldet statt immer weiter verschoben", b["status"] in ("nicht automatisch loesbar", "geloest"), f"{b['status']}: {b['grund']}")

    # T5: nur Kamerawerte, keine Eingriffe in Figuren
    sk2, _, gesehen2, _ = neu_lauf([(1, "A", w1), (2, "A", w2), (3, "A", w3)])
    schl = {k for g in gesehen2 for sz in json.loads(g).values() for e in sz.values() for k in e}
    test("es entstehen nur Kamerawerte (dx, dz, faktor)", schl <= {"dx", "dz", "faktor"}, str(sorted(schl)))

    # T6: Bewegungs- und Tonbefunde werden nicht korrigiert
    w6 = welt([{"name": "A", "x0": -0.2, "x1": 0.2, "oben": 1.3, "unten": 0.95}],
              extra=[{"regel": "rutschen", "urteil": "FEHLER", "figur": "A"}, {"regel": "kontakt_ton", "urteil": "FEHLER", "figur": "A"}])
    sk, v, gesehen, kontrolle = neu_lauf([(1, "A", w6)])
    test("Rutschen und Kontakt-Ton: keine Kamerakorrektur, Lauf endet nach einer Runde", len(v) == 1 and not sk.korrekturen(), f"{len(v)} Runden, {sk.korrekturen()}")

    # T7: Lauf endet von selbst, auch wenn sich nie etwas bessert
    w7 = welt([{"name": "A", "x0": -0.2, "x1": 0.2, "oben": 1.3, "unten": 0.95}],
              extra=[{"regel": "randluft", "urteil": "HINWEIS", "figur": "A"}])
    sk, v, gesehen, kontrolle = neu_lauf([(1, "A", w7)], runden=20)
    test("nie besser: Lauf endet nach hoechstens 4 Runden", len(v) <= 4, f"{len(v)} Runden, Status {sk.bericht()[0]['status']}")

    # T7b: nach einer Ruecknahme kommt eine ANDERE Variante (im echten Lauf wurde dieselbe dreimal versucht – Messung des verworfenen Versuchs)
    wiederholt = []
    for welt_, ziel in ((w2, "A"), (w3, "A"), (w2b, "beide"), (w7, "A")):
        b = neu_lauf([(1, ziel, welt_)])[0].bericht()[0]
        reihe = []
        for x in b["verlauf"]:
            if x["angenommen"]:
                reihe = []
                continue
            name = x["versuch"].split(" wegen ")[0]
            if name in reihe:
                wiederholt.append(name)
            reihe.append(name)
    test("nach einer Ruecknahme wird keine Variante wiederholt (Vorschlag aus der Messung des besten Stands)", not wiederholt, str(wiederholt))

    # T8: mehrere Einstellungen unabhaengig, gleiche Eingabe -> gleiches Ergebnis
    a1 = neu_lauf([(1, "A", w1), (2, "A", w2)])[0].korrekturen()
    a2 = neu_lauf([(1, "A", w1), (2, "A", w2)])[0].korrekturen()
    test("gleiche Eingabe, gleiches Ergebnis (keine Zufaelle)", a1 == a2, json.dumps(a1))

    # ---- Auftrag 12: Kopfumriss (Muetze, Bommel, Hut) – erkannt von der neuen Regel, korrigiert von der Selbstkorrektur
    # T9: wie die Testsequenz – der Kopf ist im Bild, der Bommel ragt oben hinaus (Bildoberkante bei 1,50 m, Bommel bis 1,62 m)
    # ("fuss" in Bildhoehe: wie ein Kind im Bett oder eine halbnahe Einstellung – die Fuesse spielen in diesen Faellen keine Rolle)
    w9 = welt([{"name": "A", "x0": -0.15, "x1": 0.15, "oben": 1.42, "unten": 1.12, "fuss": 0.9, "umriss": (-0.17, 0.17, 1.62)}], h0=1.4, cz0=0.80)
    sk, v, gesehen, kontrolle = neu_lauf([(1, "A", w9)])
    b = sk.bericht()[0]
    test("Kopfumriss oben (Bommel): als Befund erkannt, in einem Versuch geloest, am Ende kein Befund",
         v[0]["fehler"] == 1 and b["status"] == "geloest" and b["versuche"] == 1 and not kontrolle, f"{b['status']}, {b['versuche']} Versuch(e), Verlauf {[x['fehler'] for x in v]}, Stand {b['bester_stand']}")
    _, eintrag = w9(sk.bestand()["s1"]["1"])
    test("Kopfumriss oben: nach der Korrektur mindestens 2,5 % Luft ueber dem Bommel", eintrag["figuren"]["A"]["kopfumriss"][1] >= 0.025, f"Luft {eintrag['figuren']['A']['kopfumriss'][1]:.3f} der Bildhoehe")
    # T10: Hut ragt links aus dem Bild (linker Bildrand bei -0,39 m, Krempe bis -0,50 m), der Kopf selbst ist im Bild
    w10 = welt([{"name": "A", "x0": -0.30, "x1": 0.00, "oben": 1.30, "unten": 1.00, "fuss": 0.9, "umriss": (-0.50, 0.20, 1.36)}], h0=1.4, cx0=0.0, cz0=0.95)
    sk, v, gesehen, kontrolle = neu_lauf([(1, "A", w10)])
    b = sk.bericht()[0]
    test("Kopfumriss seitlich (Hut): geloest durch Schieben zum Umriss, am Ende kein Befund",
         v[0]["fehler"] == 1 and b["status"] == "geloest" and not kontrolle and b["bester_stand"]["dx"] < 0, f"{b['status']}, Stand {b['bester_stand']}, Verlauf {[(x['versuch'], x['angenommen']) for x in b['verlauf']]}")
    # T11: kein neuer Anschnitt – die Korrektur fuer A (nach links schieben) wuerde den Hut der Nebenfigur B rechts anschneiden
    w11 = welt([{"name": "A", "x0": -0.30, "x1": 0.00, "oben": 1.30, "unten": 1.00, "fuss": 0.9, "umriss": (-0.50, 0.20, 1.36)},
                {"name": "B", "x0": 0.20, "x1": 0.34, "oben": 1.30, "unten": 1.10, "fuss": 0.9, "umriss": (0.10, 0.385, 1.36)}], h0=1.4, cx0=0.0, cz0=0.95)
    sk, v, gesehen, kontrolle = neu_lauf([(1, "A", w11)])
    b = sk.bericht()[0]
    abgelehnt = [x for x in b["verlauf"] if not x["angenommen"] and "neuer Anschnitt" in x["grund"]]
    test("Kopfumriss: ein Versuch, der den Hut der Nebenfigur neu anschneidet, wird zurueckgenommen (zaehlt als Anschnitt)",
         any("kopfumriss_stehend B" in x["grund"] for x in abgelehnt), json.dumps([(x["versuch"], x["angenommen"], x["grund"]) for x in b["verlauf"]], ensure_ascii=False))
    test("Kopfumriss: am Ende ist kein Kopfumriss angeschnitten oder der Rest ist gemeldet (nicht verdeckt)",
         not [f for f in kontrolle if f["regel"] == "kopfumriss_stehend"] or b["status"] == "nicht automatisch loesbar",
         f"{b['status']}; Kontrolle {[(f['regel'], f['figur']) for f in kontrolle]}; Stand {b['bester_stand']}")

    # T12: wie der echte Lauf der Testsequenz – erst ist der KOPF oben angeschnitten (alte Regel), nach dem Heben nur noch der Bommel
    # (neue Regel). Das ist derselbe Anschnitt am Kopf, nur kleiner – kein "neuer Anschnitt". (Im ersten echten Lauf mit den neuen Regeln
    # sperrte genau das die Loesung: 3 Versuche, alle wegen "neuer Anschnitt: kopfumriss_stehend" zurueckgenommen.)
    w12 = welt([{"name": "A", "x0": -0.15, "x1": 0.15, "oben": 1.42, "unten": 1.12, "fuss": 0.9, "umriss": (-0.17, 0.17, 1.62)}], h0=1.4, cz0=0.66)
    sk, v, gesehen, kontrolle = neu_lauf([(1, "A", w12)])
    b = sk.bericht()[0]
    test("Kopf UND Bommel oben angeschnitten: geloest, am Ende kein Befund, kein Versuch als 'neuer Anschnitt' derselben Figur abgelehnt",
         b["status"] == "geloest" and not kontrolle and not any("neuer Anschnitt" in x["grund"] for x in b["verlauf"]),
         f"{b['status']}, {b['versuche']} Versuch(e), Stand {b['bester_stand']}, Verlauf {[(x['versuch'], x['angenommen'], x['grund']) for x in b['verlauf']]}")

    ok = all(t["ok"] for t in ERG)
    json.dump({"ergebnis": "bestanden" if ok else "durchgefallen", "tests": ERG}, open(os.path.join(HIER, "berichte", "selbstkorrektur_selbsttest.json"), "w", encoding="utf-8"),
              indent=1, ensure_ascii=False)
    print("SELBSTKORREKTUR", "bestanden" if ok else "durchgefallen", sum(t["ok"] for t in ERG), "von", len(ERG))
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
