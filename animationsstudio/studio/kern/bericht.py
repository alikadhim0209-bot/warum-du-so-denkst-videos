"""Produktionsbericht eines Laufs als Markdown (Schritt 20, Auftrag 13, Arbeitspaket 1). Ohne Blender lauffaehig.

Der Bericht nennt zuerst das berechnete Gesamturteil, dann jeden der 20 Schritte mit seinem Zustand UND dem Stand seines Moduls,
dann alle Befunde, dann die Annahmen (was das Studio nicht aus dem Text wusste) und zuletzt ausdruecklich, was NICHT geprueft ist.
"""
from . import befund, modell


def _ort(o):
    teile = [str(o[k]) for k in ("szene", "satz") if o.get(k)]
    if o.get("einstellung") is not None:
        teile.append(f"E{o['einstellung']}")
    if o.get("figur"):
        teile.append(o["figur"] + (f"/{o['figur2']}" if o.get("figur2") else ""))
    if o.get("von_s") is not None:
        teile.append(f"{o['von_s']}–{o.get('bis_s', '')} s")
    return " · ".join(teile) or "–"


def markdown(p, m, name):
    z = [f"# Produktionsbericht – {name}", "",
         f"Lauf vom {p['start']} auf dem Stand `{p.get('git_stand')}` · {p.get('steuerung')}", "",
         f"**Gesamturteil: {p['gesamturteil']}** – {p.get('zaehlung', {}).get('fehler', 0)} Fehler, {p.get('zaehlung', {}).get('hinweise', 0)} Hinweise.",
         "", "Das Urteil ist aus den Zustaenden der Schritte berechnet. Gerendert wurde nichts; Bild und Ton hat kein Mensch geprueft.", "",
         "## Schritte", "", "| Nr | Schritt | System | Stand des Moduls | Zustand in diesem Lauf | Fehler | Hinweise | s |", "|---|---|---|---|---|---|---|---|"]
    for s in p["schritte"]:
        z.append(f"| {s['nr']} | {s['name']} | {s.get('system') or ''} | {s.get('stand_des_moduls') or ''} | **{s['zustand']}**"
                 + (f" – {s['grund']}" if s.get("grund") else "") + f" | {s['fehler']} | {s['hinweise']} | {s['sekunden']} |")
    bef = p.get("befunde", [])
    z += ["", "## Befunde", ""]
    if not bef:
        z.append("Keine.")
    for stufe, titel in (("fehler", "Fehler"), ("hinweis", "Hinweise")):
        teil = [b for b in bef if b["stufe"] == stufe]
        if not teil:
            continue
        z += [f"### {titel} ({len(teil)})", "", "| Kennung | Schritt | System | Regel | Wo | Befund | Ursache |", "|---|---|---|---|---|---|---|"]
        for b in teil:
            z.append(f"| {b['id']} | {b.get('schritt')} | {b['system']} {befund.SYSTEME.get(b['system'], '')} | `{b['regel']}` | {_ort(b.get('ort', {}))} | "
                     f"{b['text'].replace('|', '/')} | {(b.get('ursache') or '').replace('|', '/')} |")
        z.append("")
    if m is not None:
        g = modell.gueltig(m)
        zahl = modell.herkunft_zaehlen(m)
        z += ["## Entscheidungen", "", f"{len(g)} gueltige Entscheidungen: " + ", ".join(f"{v} {k}" for k, v in zahl.items() if v) + ".", "",
              "**Annahmen** – das stand nicht im Text, das Studio hat einen Standard gewaehlt:", "", "| Feld | Wert | Modul | Grund |", "|---|---|---|---|"]
        for e in g.values():
            if e["herkunft"] == "annahme":
                z.append(f"| `{e['pfad']}` | {e['wert']} | {e['modul']} | {e['grund']} |")
        a = m.get("verstaendnis", {}).get("abdeckung")
        if a:
            z += ["", "## Textabdeckung", "", f"{a['mit_wirkung']} von {a['inhaltswoerter']} Inhaltswoertern haben eine Entscheidung ausgeloest "
                  f"({a['anteil_mit_wirkung']:.0%}). {a['hinweis']}.", "", "| Satz | Text | ohne Wirkung |", "|---|---|---|"]
            texte = {s["id"]: s["text"] for s in m["quelle"]["saetze"]}
            for x in a["je_satz"]:
                z.append(f"| {x['satz']} | {texte.get(x['satz'], '')} | {', '.join(x['woerter_ohne_wirkung']) or '–'} |")
        ist = m.get("ist")
        if ist:
            z += ["", "## Soll und Ist der Fortbewegungen", "", "| Szene | Bewegung | Figur | Art | Richtung Soll | Richtung Ist | Weg gebaut | natuerlicher Weg | frei bis Buehnenrand |",
                  "|---|---|---|---|---|---|---|---|---|"]
            for sz in m["szenen"]:
                for b in sz["bewegungen"]:
                    i = ist.get(sz["id"], {}).get("bewegungen", {}).get(b["id"])
                    if i:
                        z.append(f"| {sz['id']} | {b['id']} | {b['figur']} | {b['art']} | {b.get('richtung') or '–'} | {i['richtung_ist'] or '–'} | {i['weg_m']:.2f} m | "
                                 f"{i['natur_weg_m'] if i['natur_weg_m'] is not None else '–'} m | {i['frei_bis_buehnenrand_m']:.2f} m |")
    z += ["", "## Nicht geprueft", "",
          "- Kein Bild wurde gerendert: alle Aussagen ueber das Bild stammen aus der Vermessung der gebauten Szene, nicht aus Bildpunkten.",
          "- Der Ton wurde nicht gemischt; die Stimme hat niemand angehoert.",
          "- Ob der Film die Geschichte verstaendlich erzaehlt und gut aussieht, kann nur ein Mensch am fertigen Video beurteilen "
          f"(Sichtpruefung: {p['menschliche_abnahme']['sichtpruefung']}, Hoerpruefung: {p['menschliche_abnahme']['hoerpruefung']}).", ""]
    return "\n".join(z)
