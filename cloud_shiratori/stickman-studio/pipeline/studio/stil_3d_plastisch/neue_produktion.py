# -*- coding: utf-8 -*-
"""Baustein 3D-PLASTISCH – neue Produktion anlegen (14.12.2026).
    python -X utf8 neue_produktion.py <name> --dauer 12 --orte villa@meer01,wg@akku01 --figuren vater,sohn [--draussen kueste] [--marke "Die Psyche"]
Legt stickman-studio/productions/<name>/ an: code/ (film_bauen.py, render_stuecke.sh, probe.sh, overlay.sh, zusammen.sh), web/szene.js,
index.html, daten/, sprites/, ton/eleven/, welt/glb/, figuren/besetzung_prod.py, ausgabe/, fertig/, STECKBRIEF.md.
Orte: <ort>@<produktion> kopiert welt/glb/<ort>.glb (und himmel.glb, auto.glb, verkehr.glb, falls dort vorhanden) aus dieser Produktion;
<ort> allein = GLB kommt spaeter (neu bauen in welt/orte/bau_<ort>.py, Blender nur ueber die Warteschlange). Vorhandenes wird nie ueberschrieben."""
import argparse
import datetime
import json
import shutil
from pathlib import Path

HIER = Path(__file__).resolve().parent
VORLAGE = HIER / "vorlage"
PROD = Path(r"C:/Users/Alika/stickman-studio/productions")


def beispiel(figuren, ort):
    """Beispiel-Einstellung: Figuren nebeneinander, Kamera faehrt langsam heran (kein Standbild)."""
    zeilen = []
    for i, f in enumerate(figuren[:4]):
        x = round((i - (len(figuren[:4]) - 1) / 2) * 0.9, 2)
        zeilen.append(f'    f{i} = steh("{f}", dict(aktion="stehen", t=r3(t), mimik="neutral"), {x}, 0.0, hd=(0, -1))')
    figs = ", ".join(f"f{i}" for i in range(len(figuren[:4])))
    zeilen.append("    ks = [(0.0, (0.0, -4.2, 1.5), (0.0, 0.0, 1.1), 38.0), (M.DAUER, (0.3, -3.4, 1.4), (0.0, 0.0, 1.15), 34.0)]")
    zeilen.append(f'    return dict(k=K(ks, t), hi=TAG, ort="{ort}", w={{}}, figs=[{figs}])')
    return "\n".join(zeilen)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("name")
    ap.add_argument("--dauer", type=float, default=10.0)
    ap.add_argument("--orte", default="")
    ap.add_argument("--figuren", default="")
    ap.add_argument("--draussen", default="")
    ap.add_argument("--marke", default="Die Psyche")
    a = ap.parse_args()
    ziel = PROD / a.name
    orte, quellen = [], {}
    for o in [x for x in a.orte.split(",") if x]:
        n, _, q = o.partition("@"); orte.append(n)
        if q:
            quellen[n] = q
    figuren = [x for x in a.figuren.split(",") if x]
    draussen = [x for x in a.draussen.split(",") if x]
    for d in ("code", "web", "daten", "sprites", "ton/eleven", "welt/glb", "welt/orte", "figuren", "ausgabe", "fertig"):
        (ziel / d).mkdir(parents=True, exist_ok=True)
    ers = {"{NAME}": a.name, "{DATUM}": datetime.date.today().strftime("%d.%m.%Y"), "{DAUER}": f"{a.dauer:g}",
           "{ORTE}": ", ".join(orte) or "-", "{FIGUREN}": ", ".join(figuren) or "-", "{MARKE}": a.marke,
           "{ORTE_JS}": json.dumps(orte).replace('"', "'"), "{DRAUSSEN_JS}": json.dumps(draussen).replace('"', "'"),
           "{BEISPIEL}": beispiel(figuren or ["vater"], orte[0] if orte else "ort")}
    plan = {"film_bauen.py": "code/film_bauen.py", "render_stuecke.sh": "code/render_stuecke.sh", "probe.sh": "code/probe.sh",
            "overlay.sh": "code/overlay.sh", "zusammen.sh": "code/zusammen.sh", "szene.js": "web/szene.js", "index.html": "index.html",
            "besetzung_prod.py": "figuren/besetzung_prod.py", "STECKBRIEF.md": "STECKBRIEF.md"}
    for q, z in plan.items():
        p = ziel / z
        if p.exists():
            print("bleibt (schon da):", p); continue
        s = (VORLAGE / q).read_text(encoding="utf-8")
        for k, v in ers.items():
            s = s.replace(k, v)
        p.write_text(s, encoding="utf-8", newline="\n")
        print("angelegt:", p)
    for n, q in quellen.items():
        qd = PROD / q / "welt" / "glb"
        for g in [n, "himmel", "auto", "verkehr"]:
            src, dst = qd / f"{g}.glb", ziel / "welt" / "glb" / f"{g}.glb"
            if src.exists() and not dst.exists():
                shutil.copy2(src, dst); print("GLB kopiert:", src, "->", dst)
        if not (qd / f"{n}.glb").exists():
            print("WARNUNG: kein GLB", qd / f"{n}.glb")
    rw = ziel / "daten" / "rot_woerter.txt"
    if not rw.exists():
        rw.write_text(f"# {a.name}: Schluesselwoerter dunkelrot (Untertitel v7), eins je Zeile\n", encoding="utf-8")
    print(f"\nFertig: {ziel}\nWeiter: cd {ziel} && python -X utf8 code/film_bauen.py --sprites && bash code/render_stuecke.sh "
          f"&& bash code/overlay.sh && FASSUNG=v1 bash code/zusammen.sh")


if __name__ == "__main__":
    main()
