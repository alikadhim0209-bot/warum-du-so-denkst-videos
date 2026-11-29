#!/usr/bin/env python3
"""kameramessung_selbsttest.py – prueft die Kameramessung von qa/videometrik.py an Clips mit GENAU BEKANNTER Kamerabewegung (Auftrag 12).

    python qa/kameramessung_selbsttest.py [--proben qa/kameraproben] [--faelle statisch,push_in] [--ohne-a11]

Die Clips und ihre SOLL-Werte erzeugt skripte/18_kameraproben.py (echte Schauplaetze, echte Kamerafunktionen des Studios); die
SOLL-Werte stammen aus der Kamera, nicht aus dem Bild. Je Clip wird geprueft:

    Anzahl        so viele Einstellungen und Kamerasprunge wie gebaut, keine Einstellung ohne Messwert
    Art           die erkannte Bewegungsart ("statisch", "push_in", "pull_out", "schwenk", "fahrt" und Kombinationen) = die gebaute
    Zoom          gemessene Zoomrate weicht hoechstens 0,3 %/s vom SOLL ab (0,3 %/s ist die Grenze zwischen "Zoom" und "kein Zoom").
                  Bei der Fahrt in die Tiefe waechst jede Bildebene anders; dort muss der Messwert zwischen fernster und naechster Ebene liegen.
    seitlich      die gemessene Bildverschiebung liegt zwischen der der fernsten und der der naechsten Bildebene (+- 0,3 %/s). Bei einer
                  Fahrt wandern die Ebenen verschieden weit; welche Ebene die Messung trifft, haengt vom Bildinhalt ab.
Faelle mit dem Vermerk "grenze" sind bekannte Grenzen des Verfahrens. Ist die Grenze "ungeloest" (die Messung ist dort falsch), wird der
Fall genauso geprueft wie alle anderen und als NICHT BESTANDEN gezaehlt – aber als "bekannte Grenze" ausgewiesen, und die Rueckgabe
bleibt 0, solange nur solche Faelle scheitern. Zusaetzlich wird dort geprueft, dass die Messung sich selbst als "unsicher" kennzeichnet.
Zum Vergleich laeuft jeder Clip auch durch das alte Verfahren (--verfahren a11).

Protokoll: qa/berichte/kameramessung_auftrag12.json und .md. Rueckgabe 1, wenn ein Fall scheitert.
"""
import json
import os
import subprocess
import sys
import tempfile

QA = os.path.dirname(os.path.abspath(__file__))
TOL = 0.3


def messe(clip, verfahren, tmp):
    tag = os.path.basename(clip)[:-4] + "_" + verfahren
    r = subprocess.run([sys.executable, os.path.join(QA, "videometrik.py"), clip, "--out", tmp, "--tag", tag, "--verfahren", verfahren], capture_output=True, text=True)
    if r.returncode != 0:
        return None, r.stderr.strip()[-400:]
    return json.load(open(os.path.join(tmp, tag + "_metrik.json"), encoding="utf-8")), ""


def pruefe(name, soll, m):
    """Gibt (Liste der Einzelpruefungen, Kurzangaben fuer die Tabelle) zurueck."""
    halte = [h for s in m["szenen"] for h in s["halte"]]
    snaps = [x for s in m["szenen"] for x in s["snaps"]]
    tests = [("Anzahl Einstellungen", len(halte) == len(soll["erwartete_art"]), f"{len(halte)} gemessen, {len(soll['erwartete_art'])} gebaut"),
             ("Anzahl Kamerasprunge", len(snaps) == soll["erwartete_spruenge"], f"{len(snaps)} gemessen, {soll['erwartete_spruenge']} gebaut"),
             ("jede Einstellung hat einen Messwert", all("zoom_pct_s" in h for h in halte), f"{sum('zoom_pct_s' not in h for h in halte)} ohne")]
    zeilen = []
    for i, (h, e) in enumerate(zip(halte, soll["einstellungen"])):
        art_soll = soll["erwartete_art"][i]
        if "zoom_pct_s" not in h:
            zeilen.append({"einstellung": i + 1, "art_soll": art_soll, "art": "ohne Messwert"})
            continue
        t = e["sekunden"]
        zoom_soll = round((e["zoom"] - 1) * 100 / t, 2)                   # wie videometrik: (Massstab - 1) / Sekunden
        dx = [v / t for v in e["dx_pct_je_ebene"].values()]
        dy = [v / t for v in e["dy_pct_je_ebene"].values()]
        ok_x = min(dx) - TOL <= h["pan_x_pct_s"] <= max(dx) + TOL
        ok_y = min(dy) - TOL <= h["pan_y_pct_s"] <= max(dy) + TOL
        # Fahrt in die Tiefe: jede Ebene waechst anders (nahe staerker als ferne) – die Messung muss zwischen der fernsten und der naechsten liegen
        zl = [round((v - 1) * 100 / t, 2) for v in e.get("zoom_je_ebene", {}).values()]
        ok_zoom = (min(zl) - TOL <= h["zoom_pct_s"] <= max(zl) + TOL) if zl else abs(h["zoom_pct_s"] - zoom_soll) <= TOL
        zoom_text = f"{h['zoom_pct_s']} %/s gemessen, " + (f"gebaut je Ebene {min(zl)} bis {max(zl)} %/s (Spielebene {zoom_soll})" if zl else f"{zoom_soll} %/s gebaut")
        tests += [(f"E{i + 1} Art {art_soll}", h.get("bewegung") == art_soll, f"erkannt: {h.get('bewegung')}"),
                  (f"E{i + 1} Zoomrate", ok_zoom, zoom_text),
                  (f"E{i + 1} seitlich", ok_x and ok_y, f"x {h['pan_x_pct_s']} %/s (Ebenen {min(dx):.2f} bis {max(dx):.2f}), y {h['pan_y_pct_s']} %/s (Ebenen {min(dy):.2f} bis {max(dy):.2f})")]
        zeilen.append({"einstellung": i + 1, "art_soll": art_soll, "art": h.get("bewegung"), "zoom_soll_pct_s": zoom_soll, "zoom_pct_s": h["zoom_pct_s"],
                       "zoom_soll_je_ebene_pct_s": [min(zl), max(zl)] if zl else None,
                       "seite_soll_pct_s": [round(min(dx), 2), round(max(dx), 2)], "seite_pct_s": h["pan_x_pct_s"], "hoch_soll_pct_s": [round(min(dy), 2), round(max(dy), 2)],
                       "hoch_pct_s": h["pan_y_pct_s"], "parallaxe": h.get("parallaxe"), "messung": h.get("messung"), "unsicher": bool(h.get("unsicher")),
                       "einig": h.get("einig"), "direkt": h.get("direkt"), "merkmale": h.get("merkmale")})
    return tests, zeilen


def main():
    a = sys.argv[1:]
    proben = a[a.index("--proben") + 1] if "--proben" in a else os.path.join(QA, "kameraproben")
    soll_alle = json.load(open(os.path.join(proben, "soll.json"), encoding="utf-8"))
    faelle = a[a.index("--faelle") + 1].split(",") if "--faelle" in a else list(soll_alle)
    out, gescheitert, unerwartet = {"faelle": {}, "toleranz_pct_s": TOL}, 0, 0
    with tempfile.TemporaryDirectory() as tmp:
        for name in faelle:
            soll = soll_alle[name]
            clip = os.path.join(proben, name + ".mp4")
            if not os.path.exists(clip):
                print(f"  fehlt   {name}: Clip nicht vorhanden")
                continue
            m, fehler = messe(clip, "a12", tmp)
            if m is None:
                out["faelle"][name] = {"ok": False, "fehler": fehler}
                gescheitert += 1
                unerwartet += 1
                print(f"  FEHLER  {name}: videometrik abgebrochen: {fehler}")
                continue
            tests, zeilen = pruefe(name, soll, m)
            ok = all(t[1] for t in tests)
            ungeloest = bool(soll.get("ungeloest"))
            warnt = any(h.get("unsicher") for s_ in m["szenen"] for h in s_["halte"])
            eintrag = {"ok": ok, "grenze": soll.get("grenze"), "ungeloest": ungeloest, "kennzeichnet_sich_als_unsicher": warnt if ungeloest else None,
                       "ort": soll["ort"], "lebendig": soll["lebendig"], "bilder": soll["bilder"],
                       "tests": [{"test": t[0], "ok": bool(t[1]), "info": t[2]} for t in tests], "einstellungen": zeilen,
                       "spruenge": [{k: x.get(k) for k in ("f0", "f1", "zoom", "dx_pct", "dy_pct", "messung", "stimmen")} for s in m["szenen"] for x in s["snaps"]],
                       "spruenge_verworfen": [x for s in m["szenen"] for x in s.get("spruenge_verworfen", [])]}
            if "--ohne-a11" not in a:
                alt, _ = messe(clip, "a11", tmp)
                if alt:
                    ha = [h for s in alt["szenen"] for h in s["halte"]]
                    eintrag["a11"] = {"einstellungen": len(ha), "spruenge": sum(len(s["snaps"]) for s in alt["szenen"]), "ohne_messwert": sum("zoom_pct_s" not in h for h in ha),
                                      "zoom_pct_s": [h.get("zoom_pct_s") for h in ha], "anteil_einstellungen_mit_zoom": alt["zusammenfassung"]["anteil_einstellungen_mit_zoom"]}
            out["faelle"][name] = eintrag
            gescheitert += not ok
            unerwartet += (not ok and not ungeloest) or (ungeloest and not ok and not warnt)
            soll_text = lambda z: (f"{z['zoom_soll_je_ebene_pct_s'][0]} bis {z['zoom_soll_je_ebene_pct_s'][1]} je Ebene" if z.get("zoom_soll_je_ebene_pct_s") else f"{z.get('zoom_soll_pct_s')}")
            kurz = "; ".join(f"{z['art']} (Zoom {z.get('zoom_pct_s')} %/s gemessen, {soll_text(z)} gebaut, {z.get('messung')}{', unsicher' if z.get('unsicher') else ''})" for z in zeilen)
            marke = "  ok      " if ok else ("  GRENZE  " if ungeloest else "  FEHLER  ")
            print(marke + f"{name}: {kurz}" + (f"  [Grenze: {soll['grenze']}" + (", ungeloest – zaehlt als nicht bestanden" if ungeloest else "") + "]" if soll.get("grenze") else ""))
            for t in tests:
                if not t[1]:
                    print(f"            - {t[0]}: {t[2]}")
    n = len(out["faelle"])
    einzel = [t for f in out["faelle"].values() for t in f.get("tests", [])]
    grenzen = [k for k, f in out["faelle"].items() if f.get("ungeloest") and not f["ok"]]
    out.update({"faelle_gesamt": n, "faelle_bestanden": n - gescheitert, "bekannte_grenzen_nicht_bestanden": grenzen, "unerwartet_gescheitert": unerwartet,
                "einzelpruefungen": len(einzel), "einzelpruefungen_bestanden": sum(t["ok"] for t in einzel)})
    ber = os.path.join(QA, "berichte")
    json.dump(out, open(os.path.join(ber, "kameramessung_auftrag12.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    z = ["# Kameramessung an Clips mit bekannter Kamerabewegung (Auftrag 12)", "",
         f"Erzeugt von `qa/kameramessung_selbsttest.py`. Clips und SOLL-Werte: `skripte/18_kameraproben.py` -> `qa/kameraproben/`. "
         f"Toleranz {TOL} %/s. **{n - gescheitert} von {n} Faellen bestanden** ({out['einzelpruefungen_bestanden']} von {out['einzelpruefungen']} Einzelpruefungen)."
         + (f" Nicht bestanden: {', '.join(grenzen)} – eine bekannte, ungeloeste Grenze des Verfahrens (unten erklaert)." if grenzen else ""), "",
         "| Fall | Schauplatz | gebaut | erkannt | Zoom gebaut / gemessen (%/s) | seitlich gebaut (Ebenen) / gemessen (%/s) | Verfahren | altes Verfahren a11 | Ergebnis |",
         "|---|---|---|---|---|---|---|---|---|"]
    for name, f in out["faelle"].items():
        if "einstellungen" not in f:
            z.append(f"| {name} | – | – | – | – | – | – | – | abgebrochen |"); continue
        a11 = f.get("a11")
        alt = "–" if not a11 else (f"{a11['ohne_messwert']} von {a11['einstellungen']} ohne Messwert" if a11["ohne_messwert"] else f"Zoom {a11['zoom_pct_s']}") + f", {a11['spruenge']} Spruenge"
        for e in f["einstellungen"]:
            seite = f"{e['seite_soll_pct_s'][0]} bis {e['seite_soll_pct_s'][1]} / {e['seite_pct_s']}" if "seite_pct_s" in e else "–"
            if e.get("hoch_soll_pct_s") and max(abs(v) for v in e["hoch_soll_pct_s"]) > 0:
                seite += f"; hoch {e['hoch_soll_pct_s'][0]} bis {e['hoch_soll_pct_s'][1]} / {e['hoch_pct_s']}"
            z.append(f"| {name}{' E' + str(e['einstellung']) if len(f['einstellungen']) > 1 else ''} | {f['ort']}{', lebendig' if f['lebendig'] else ''} | {e['art_soll']} | "
                     f"{e['art']}{' (unsicher)' if e.get('unsicher') else ''} | {(str(e['zoom_soll_je_ebene_pct_s'][0]) + ' bis ' + str(e['zoom_soll_je_ebene_pct_s'][1])) if e.get('zoom_soll_je_ebene_pct_s') else e.get('zoom_soll_pct_s', '–')} / {e.get('zoom_pct_s', '–')} | {seite} | {e.get('messung', '–')} | {alt} | "
                     f"{'bestanden' if f['ok'] else ('**nicht bestanden (bekannte Grenze)**' if f.get('ungeloest') else '**gescheitert**')}{' – Grenze: ' + f['grenze'] if f.get('grenze') else ''} |")
    z += ["", "## Gescheiterte Einzelpruefungen", ""]
    z += [f"- {name}: {t['test']} – {t['info']}" for name, f in out["faelle"].items() for t in f.get("tests", []) if not t["ok"]] or ["- keine"]
    open(os.path.join(ber, "kameramessung_auftrag12.md"), "w", encoding="utf-8").write("\n".join(z) + "\n")
    print(f"KAMERAMESSUNG (Einzelpruefungen {out['einzelpruefungen_bestanden']}/{out['einzelpruefungen']}; bekannte Grenzen nicht bestanden: {len(grenzen)}; unerwartet gescheitert: {unerwartet}): "
          f"{n - gescheitert} von {n} Faellen bestanden")
    return 1 if unerwartet else 0


if __name__ == "__main__":
    sys.exit(main())
