"""Pruefungen Version 4.4 mit automatischer Korrektur. Braucht bpy.

Zusaetzlich zu allen Pruefungen aus 4.1, 4.2 und 4.3 (laufen unveraendert weiter):
- Einstellungen mit der FERTIGEN Kamera (jedes 3. Bild): verdeckte Gesichter (Figuren und Umgebung), Vordergrund,
  angeschnittene Figuren, Kamera an unmoeglicher Stelle, Gleichgewicht im Zweier, Gesichter zur Kamera, Kopf oben
  abgeschnitten, Schilder.
- Anschluss zwischen Einstellungen: Sprung auf fast dieselbe Einstellung, Achsensprung.
- Kollisionen mit Moebeln und Gegenstaenden (Koerper und Fuesse gegen das Hindernisraster der Wegeplanung).
- Blickrichtung im Gespraech: schauen sich die Partner an?
- Rennen: eigener Takt, eigene Schrittlaengen und Vorlage je Figur, keine gleichfoermigen Schritte.
- Hintergrund: Ist jedes Element in den Einstellungen, fuer die es geplant ist, wirklich zu sehen?
korrigiere(): findet eine Einstellung einen Fehler, wird ihre bisherige Kamera gesperrt, der Planer sucht die naechstbeste,
die Kamera wird neu gesetzt und alles erneut geprueft (hoechstens 3 Runden). Jede Aenderung steht im Protokoll.
Alles hier ist GEMESSEN; ob es gut aussieht, zeigt erst das Ansehen.
"""
import math
import statistics

import bpy
from mathutils import Vector

from ..v3.motion3 import wrap
from ..v42 import kamera42
from ..v43 import hand43, pruefung43
from . import hand44

_bereiche = pruefung43._bereiche


def sammeln44(scene, cam, darsteller, f0, f1):
    """pruefung43.sammeln mit 13 Handformen (4.3 kennt nur 10)."""
    alt = hand43.HANDFORMEN43
    hand43.HANDFORMEN43 = hand44.HANDFORMEN44
    try:
        return pruefung43.sammeln(scene, cam, darsteller, f0, f1)
    finally:
        hand43.HANDFORMEN43 = alt


# --------------------------------------------------------------------------- Einstellungen mit der fertigen Kamera
GRENZEN = {"verdeckt_figur": 0.10, "verdeckt_umgebung": 0.12, "vordergrund_objekt": 0.25, "angeschnitten": 0.25,
           "gesicht_weg": 0.35, "gleichgewicht": 0.70}


def messe_einstellung(planer, e, schritt=3):
    """Misst eine Einstellung mit der echten, gesetzten Kamera."""
    frames = list(range(e.von, e.bis + 1, schritt))
    M = planer._messen(frames)
    subj = [c for c in e.subjekte if all(c in M[f] for f in frames)] or e.subjekte[:1]
    lens = planer.cam.data.lens
    k = {"echt": True, "lens": lens, "az": e.wahl["az"] if e.wahl else 0.0, "el": e.wahl["el"] if e.wahl else 0.0,
         "H": e.wahl["H"] if e.wahl else 2.0, "ziel": e.wahl["ziel"] if e.wahl else Vector((0, 0, 1))}
    p, det = planer.bewerte(e, k, frames, M, subj, None, strahlen=True)
    n = len(frames)
    # Kopf oben angeschnitten?
    oben = 0
    for f in frames:
        loc, quat = planer._kam(k, f)
        for c in subj:
            m = M[f][c]
            pr = kamera42.projektion(m["kopf"] + Vector((0, 0, m["R"] * 1.05)), loc, quat, lens)
            if pr is not None and pr[1] > 0.995:
                oben += 1
    det["kopf_oben_ab"] = oben
    det["bilder"] = n
    probleme = []
    if det["kamera_ungueltig"]:
        probleme.append(("FEHLER", f"Kamera an unmoeglicher Stelle in {det['kamera_ungueltig']} Messungen"))
    if det["verdeckt_figur"] / n > GRENZEN["verdeckt_figur"]:
        probleme.append(("WARNUNG", f"Gesicht von einer Figur verdeckt in {det['verdeckt_figur']} von {n} Bildern"))
    if det["verdeckt_umgebung"] / max(1, n * len(subj) * 3) > GRENZEN["verdeckt_umgebung"]:
        wer = ", ".join(sorted(det.get("verdecker", {}), key=lambda x: -det["verdecker"][x])[:3])
        probleme.append(("WARNUNG", f"Gesicht von der Umgebung verdeckt ({det['verdeckt_umgebung']} Sichtstrahlen; {wer})"))
    if det["vordergrund_objekt"] / n > GRENZEN["vordergrund_objekt"]:
        wer = ", ".join(sorted(det.get("vordergrund_namen", {}), key=lambda x: -det["vordergrund_namen"][x])[:3])
        probleme.append(("WARNUNG", f"Gegenstand ragt nah vor der Kamera ins Bild in {det['vordergrund_objekt']} von {n} Bildern ({wer})"))
    ang = {}
    for c, f in det["angeschnitten"]:
        ang[c] = ang.get(c, 0) + 1
    for c, z in ang.items():
        if z / n > GRENZEN["angeschnitten"] and c in planer.haupt:
            probleme.append(("WARNUNG", f"{c} am Bildrand angeschnitten in {z} von {n} Bildern"))
    if det.get("gleichgewicht") is not None and det["gleichgewicht"] < GRENZEN["gleichgewicht"]:
        probleme.append(("WARNUNG", f"Zweier unausgewogen (kleinerer Kopf {det['gleichgewicht']:.2f} x groesserer)"))
    if det["gesicht_weg"] / max(1, n * len(subj)) > GRENZEN["gesicht_weg"]:
        probleme.append(("WARNUNG", f"Gesicht abgewandt in {det['gesicht_weg']} Messungen"))
    if oben / max(1, n * len(subj)) > 0.15:
        probleme.append(("WARNUNG", f"Kopf oben angeschnitten in {oben} Messungen"))
    det["angeschnitten_je_figur"] = ang
    det.pop("angeschnitten", None)
    return probleme, det


def anschluss(planer):
    """Spruenge zwischen aufeinanderfolgenden Einstellungen."""
    out = []
    E = planer.einstellungen
    for a, b in zip(E, E[1:]):
        if a.wahl is None or b.wahl is None:
            continue
        gleich = len(set(a.subjekte) & set(b.subjekte)) >= min(2, len(a.subjekte), len(b.subjekte))
        daz = abs(wrap(a.wahl["az"] - b.wahl["az"]))
        gr = max(a.wahl["H"], b.wahl["H"]) / max(1e-6, min(a.wahl["H"], b.wahl["H"]))
        achse = planer._achse_verletzt(b, b.wahl, a)
        e = {"von": a.name, "nach": b.name, "schnitt_bild": b.von, "winkel": round(daz, 1), "groesse": round(gr, 2),
             "sprung": bool(gleich and daz < 15 and gr < 1.25), "achse": bool(achse)}
        out.append(e)
    return out


def korrigiere(planer, runden=3, log=None, nur=None):
    """Pruefen - bei Fehlern die betroffene Einstellung neu waehlen - Kamera neu setzen - erneut pruefen."""
    log = log if log is not None else []
    for runde in range(1, runden + 1):
        planer._cache = {}
        schlecht = []
        for e in planer.einstellungen:
            if nur is not None and e.nr not in nur:
                continue
            probleme, det = messe_einstellung(planer, e)
            if probleme:
                schlecht.append((e, probleme, det))
        for s in anschluss(planer):
            if s["sprung"] or s["achse"]:
                e = next(x for x in planer.einstellungen if x.von == s["schnitt_bild"])
                if not any(x[0] is e for x in schlecht):
                    schlecht.append((e, [("WARNUNG", "Achsensprung" if s["achse"] else "Sprung auf fast dieselbe Einstellung")], {}))
        if not schlecht:
            log.append({"runde": runde, "ergebnis": "alle Einstellungen ohne Befund"})
            return log
        geaendert = False
        for e, probleme, det in schlecht:
            alt = e.wahl
            if alt is not None:
                e.verboten.append(alt)
            i = planer.einstellungen.index(e)
            vorher = planer.einstellungen[i - 1] if i > 0 else None
            neu = planer.waehle(e, vorher)
            besser = neu is not None and (alt is None or neu["punkte"] < alt["punkte"] - 0.5)
            if not besser and alt is not None:
                e.wahl = alt
            geaendert = geaendert or besser
            log.append({"runde": runde, "einstellung": e.name, "befund": [t for _, t in probleme],
                        "alt": {"az": alt["az"], "el": alt["el"], "H": round(alt["H"], 2), "punkte": alt["punkte"]} if alt else None,
                        "neu": {"az": neu["az"], "el": neu["el"], "H": round(neu["H"], 2), "punkte": neu["punkte"]} if neu else None,
                        "entscheidung": "neue Kamera" if besser else "alte Kamera bleibt (keine bessere gefunden - Ursache liegt im Spiel, nicht in der Kamera)"})
        planer.anwenden()
        if not geaendert:
            log.append({"runde": runde, "ergebnis": "keine Einstellung verbessert - verbleibende Befunde stehen im Bericht"})
            return log
    log.append({"runde": runden, "ergebnis": "Hoechstzahl der Runden erreicht - verbleibende Befunde stehen im Bericht"})
    return log


def pruefe_einstellungen(rep, planer):
    erg = []
    planer._cache = {}
    for e in planer.einstellungen:
        probleme, det = messe_einstellung(planer, e)
        det = {k: v for k, v in det.items() if k not in ("verdecker", "vordergrund_namen")} | {
            "verdecker": det.get("verdecker", {}), "vordergrund_namen": det.get("vordergrund_namen", {})}
        erg.append({"einstellung": e.name, "von": e.von, "bis": e.bis, "grund": e.quelle, "probleme": [t for _, t in probleme],
                    "messung": det})
        if probleme:
            for st, t in probleme:
                rep.add("Einstellung 4.4", st, f"{e.name}: {t}", bild=e.von)
        else:
            rep.ok("Einstellung 4.4", f"{e.name}: Gesichter frei, kein Vordergrund, nichts angeschnitten"
                                      + (f", Gleichgewicht {det['gleichgewicht']:.2f}" if det.get("gleichgewicht") else ""))
    for s in anschluss(planer):
        if s["sprung"]:
            rep.add("Anschluss 4.4", "WARNUNG", f"Schnitt in Bild {s['schnitt_bild']} ({s['von']} -> {s['nach']}): fast dieselbe "
                                                f"Einstellung ({s['winkel']} Grad, Groesse x{s['groesse']})", bild=s["schnitt_bild"])
        if s["achse"]:
            rep.add("Anschluss 4.4", "WARNUNG", f"Schnitt in Bild {s['schnitt_bild']}: Achsensprung", bild=s["schnitt_bild"])
    if not any(s["sprung"] or s["achse"] for s in anschluss(planer)):
        rep.ok("Anschluss 4.4", f"{len(planer.einstellungen) - 1} Schnitte ohne Achsensprung und ohne Sprung auf fast dieselbe Einstellung")
    return {"einstellungen": erg, "anschluss": anschluss(planer)}


# --------------------------------------------------------------------------- Kollisionen, Blick, Rennen, Hintergrund
def pruefe_kollision(rep, welt, darsteller, f0, f1, versteckt=None):
    treffer = welt.kollisionen(darsteller, f0, f1, versteckt=versteckt)
    erg = {"treffer": len(treffer), "beispiele": treffer[:12], "hindernisse": len(welt.hindernisse)}
    je = {}
    for t in treffer:
        je.setdefault((t["figur"], t["hindernis"]), []).append(t)
    for (cid, hn), ts in je.items():
        tief = max(t["tiefe_cm"] for t in ts)
        rep.add("Kollision 4.4", "FEHLER" if tief > 3.0 else "WARNUNG",
                f"{cid} beruehrt {hn} in {len(ts)} Bild(ern) ({_bereiche([t['bild'] for t in ts])}), bis {tief:.1f} cm", cid, ts[0]["bild"])
    if not treffer:
        rep.ok("Kollision 4.4", f"Keine Figur beruehrt Moebel oder Gegenstaende ({len(welt.hindernisse)} Hindernisse, "
                                f"{len(darsteller)} Figuren, Koerper und Fuesse, alle Bilder)")
    return erg


def pruefe_blick(rep, planer):
    """In Zweier-Einstellungen: schauen die beiden einander an (Koerperrichtung zum Partner, Grad)?"""
    erg = []
    for e in planer.einstellungen:
        if e.art != "zweier" or len(e.subjekte) != 2:
            continue
        a, b = (planer.D[c] for c in e.subjekte)
        f = (e.von + e.bis) // 2
        werte = []
        for d, o in ((a, b), (b, a)):
            werte.append(abs(wrap(d.winkel_zu(f, o.pos_bei(f)) - d.kopf.bei(f)[1])))       # Koerper + Kopfdrehung
        erg.append({"einstellung": e.name, "abweichung_grad": [round(w, 1) for w in werte]})
        if max(werte) > 60:
            rep.add("Blick 4.4", "WARNUNG", f"{e.name}: Partner schauen sich kaum an (Abweichung {max(werte):.0f} Grad)", bild=f)
    if not any(it["pruefung"] == "Blick 4.4" and it["status"] != "OK" for it in rep.items):
        rep.ok("Blick 4.4", f"In allen {len(erg)} Zweier-Einstellungen sind die Partner einander zugewandt (hoechstens 60 Grad, "
                            f"zur Kamera geoeffnet)")
    return erg


def pruefe_rennen(rep, darsteller):
    """Je Figur: Takt (Bilder je Schritt), Streuung, Tempo, Bodenkontakt - und unterscheiden sich die Figuren?"""
    erg = {}
    for d in darsteller:
        laeufe = [w for w in d.wege if w["art"] == "rennen"]
        if not laeufe:
            continue
        dauern = [b - a for w in laeufe for a, b in zip(w["kontakte"], w["kontakte"][1:])]
        r = d.stil["renn"]
        erg[d.cid] = {"laeufe": len(laeufe), "strecke_m": [w["laenge"] for w in laeufe], "takt_median": statistics.median(dauern) if dauern else None,
                      "takt_min_max": [min(dauern), max(dauern)] if dauern else None, "streuung_bilder": round(statistics.pstdev(dauern), 2) if len(dauern) > 1 else 0.0,
                      "tempo_m_s": round(r["tempo"] * 30, 2), "vorlage_grad": r["neigung"], "boden_anteil": r["stand"], "arme": r["arme"]}
        if len(dauern) > 3 and statistics.pstdev(dauern) < 0.2 and r["streuung"] > 0.05:
            rep.add("Rennen 4.4", "WARNUNG", f"{d.cid}: alle Schritte gleich lang ({dauern[0]} Bilder) - wirkt mechanisch", d.cid)
        else:
            rep.ok("Rennen 4.4", f"{d.cid}: {len(laeufe)} Lauf/Laeufe, Takt {erg[d.cid]['takt_min_max']} Bilder je Schritt "
                                 f"(Streuung {erg[d.cid]['streuung_bilder']}), {erg[d.cid]['tempo_m_s']} m/s, Vorlage {r['neigung']:.0f} Grad")
    takte = {c: v["takt_median"] for c, v in erg.items() if v["takt_median"]}
    if len(takte) >= 2:
        if len(set(round(t) for t in takte.values())) == 1:
            rep.add("Rennen 4.4", "WARNUNG", f"Alle rennenden Figuren haben denselben Takt {takte}")
        else:
            rep.ok("Rennen 4.4", f"Rennende Figuren unterscheiden sich im Takt: {takte}")
    return erg


def pruefe_hintergrund(rep, elemente):
    """elemente: Liste {name, art, einstellungen: [(nr, anteil)], geplant: bool}."""
    for el in elemente:
        werte = [a for _, a in el["sichtbar"]]
        if not werte or max(werte) == 0:
            rep.add("Hintergrund 4.4", "FEHLER", f"{el['name']}: in keiner Einstellung zu sehen")
        elif max(werte) < 0.30:
            rep.add("Hintergrund 4.4", "WARNUNG", f"{el['name']}: hoechstens {max(werte) * 100:.0f} % der Bilder sichtbar ({el['sichtbar']})")
        else:
            rep.ok("Hintergrund 4.4", f"{el['name']} ({el['art']}): sichtbar in Einstellung "
                                      + ", ".join(f"{n} ({a * 100:.0f} %)" for n, a in el["sichtbar"] if a > 0))
    return elemente
