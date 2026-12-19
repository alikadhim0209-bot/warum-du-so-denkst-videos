#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
visemes.py - macht aus Wortzeiten (Whisper) eine Liste von Mundbildern fuer die Lippensynchronisation.

Verfahren: Jedes Wort wird nach deutschen Schreibregeln in Laute zerlegt, die Laute werden gleichmaessig
ueber die Dauer des Wortes verteilt. Das ist eine Naeherung aus dem TEXT, keine Lauterkennung aus dem Ton:
Wortanfang und Wortende stimmen (Whisper), die Laute dazwischen sind geschaetzt.

Mundbilder (Buchstaben wie bei Rhubarb Lip Sync, passend zu studio.v2.face2.VISEME):
    X Ruhe, A m/b/p, B Zaehne leicht offen (s, t, d, n, k, i ...), C e, D a, E o, F u/w/sch, G f/v, H l
"""
import re

FOLGEN = [("sch", "F"), ("ch", "B"), ("ei", "DB"), ("ai", "DB"), ("au", "DF"), ("eu", "EB"), ("äu", "EB"), ("ie", "B"),
          ("pf", "AG"), ("qu", "BF"), ("ck", "B"), ("ph", "G")]
EINZELN = {"a": "D", "ä": "C", "e": "C", "i": "B", "y": "B", "o": "E", "ö": "E", "u": "F", "ü": "F",
           "m": "A", "b": "A", "p": "A", "f": "G", "v": "G", "w": "G", "l": "H",
           "s": "B", "z": "B", "t": "B", "d": "B", "n": "B", "k": "B", "g": "B", "r": "B", "c": "B", "j": "B", "x": "B",
           "ß": "B", "h": ""}
VOKALE = set("CDEF")


def wort_zu_lauten(wort):
    w = re.sub(r"[^a-zäöüß]", "", wort.lower())
    out, i = [], 0
    while i < len(w):
        for folge, laute in FOLGEN:
            if w.startswith(folge, i):
                out += list(laute)
                i += len(folge)
                break
        else:
            out += list(EINZELN.get(w[i], ""))
            i += 1
    dedup = [l for k, l in enumerate(out) if k == 0 or l != out[k - 1]]
    return dedup


def aus_woertern(woerter, fps=30, min_bilder=2, pause=0.14):
    """woerter: [{'w', 'start', 'ende'}] -> [{'t', 'laut'}], zeitlich sortiert, mit X in Pausen."""
    res = []
    for k, w in enumerate(woerter):
        laute = wort_zu_lauten(w["w"])
        if not laute:
            continue
        dauer = max(w["ende"] - w["start"], 0.05)
        platz = max(1, int(dauer * fps / min_bilder))
        if len(laute) > platz:          # zu dicht: Konsonanten-Zwischenbilder weglassen, Vokale und Lippenlaute behalten
            wichtig = [l for l in laute if l in VOKALE or l in "AG"]
            laute = (wichtig or laute)[:platz]
        for j, l in enumerate(laute):
            res.append({"t": round(w["start"] + dauer * j / len(laute), 3), "laut": l})
        nxt = woerter[k + 1]["start"] if k + 1 < len(woerter) else None
        if nxt is None or nxt - w["ende"] > pause:
            res.append({"t": round(w["ende"], 3), "laut": "X"})
    return res


if __name__ == "__main__":
    import sys
    print(" ".join(wort_zu_lauten(sys.argv[1] if len(sys.argv) > 1 else "Schokoladenkuchen")))
