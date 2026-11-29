"""Einheitliches Datenmodell "film/2" (Auftrag 13, Arbeitspaket 1): EIN Dokument fuer den ganzen Film. Ohne Blender lauffaehig.

Bisher wandert der Film durch vier Formate, die einander nur teilweise kennen: Text -> drehbuch/1 -> plan/1 -> (in Blender) Szene ->
Vermessung. Was ein Modul entschieden hat und WARUM, steht nur als freier Text in "begruendung"/"grund"; ob eine Angabe aus der
Geschichte stammt oder eine Annahme ist, steht nirgends. Folge (Auftrag 12, gemessen): die Textanalyse setzt eine Gehrichtung fest,
die Regie dreht sie beim Bauen still um; niemand bemerkt es.

    {"format": "film/2", "titel": ..., "sprache": "de", "stil": "STYLE_002",
     "quelle":       {"text": "...", "saetze": [{"id": "s01", "absatz": 0, "text": "..."}]},
     "verstaendnis": {"verfahren": "...", "belege": [{"satz": "s01", "von": 5, "bis": 9, "wort": "ging", "zweck": "bewegung", "entscheidung": "d007"}]},
     "figuren":      {"kind": {"art": "hauptfigur", "vorlage": "Erzaehler", "outfit": "klassik", "name_im_text": "Tom", "hoehe_m": 1.2},
                      "krampus": {"art": "monster", "monster": "Krampus", "variante": "...", "hoehe_m": 2.45, "fingerabdruck_soll": "..."}},
     "szenen": [{"id": "sz01", "ort": "gasse_nacht", "umgebung": {"lebendig": "voll", "wetter": None}, "figuren": ["kind", "krampus"],
                 "uebergang_rein": "start", "bild0": 1, "bild1": 425,
                 "beats":         [{"id": "b01", "satz": "s01", "text": "...", "bild0": 1, "bild1": 83, "dauer_s": 2.77}],
                 "bewegungen":    [{"id": "m01", "beat": 0, "figur": "kind", "art": "gehen", "richtung": "rechts", "bild0": 1, "bild1": 83}],
                 "ausdruecke":    [{"id": "a01", "beat": 3, "figur": "nachtkrapp", "ausdruck": "lauern", "bild": 263, "monster": True}],
                 "einstellungen": [{"nr": 1, "bild0": 1, "bild1": 83, "groesse": "totale", "ziel": "beide", "bewegung": "push_in", ...}],
                 "ton":           [{"id": "t01", "beat": 1, "bild": 102, "t": 3.367, "art": "stampfen"}],
                 "untertitel":    [{"bild0": 1, "bild1": 83, "text": "..."}]}],
     "planung":      {"fps": 30, "stilwerte": {...}, "kennzahlen": {...}},
     "entscheidungen": [{"id": "d007", "modul": "geschichte", "pfad": "szenen[sz01].bewegungen[m01].richtung", "wert": "rechts",
                         "herkunft": "annahme", "grund": "die Richtung steht nicht im Text", "satz": "s01", "ersetzt": None}]}

ENTSCHEIDUNGSREGISTER. Jeder Wert, den ein Modul festlegt, hat einen Eintrag mit HERKUNFT:
    text      steht so in der Geschichte            } GESCHUETZT: kein Modul darf den Wert aendern. Kann ein Modul ihn nicht
    vorgabe   hat ein Mensch im Drehbuch festgelegt  }             umsetzen, meldet es einen Befund – es entscheidet nicht um.
    annahme   der Text sagt dazu nichts; das Modul hat einen Standard gewaehlt   } aenderbar, aber nur mit aendere(): der alte
    stil      folgt aus dem Stilprofil                                            } Eintrag bleibt, der neue nennt Modul und Grund.
    regel     folgt aus einer Planungsregel                                       }
    korrektur hat die Selbstkorrektur gesetzt                                     }
pruefe() findet Werte ohne Eintrag (modell.entscheidung_fehlt) und Werte, die vom gueltigen Eintrag abweichen
(modell.stille_aenderung) – also jede Aenderung am Register vorbei.
"""
import copy
import re

from . import befund

FORMAT = "film/2"
FORMAT_3 = "film/3"                 # Auftrag 14: Stellprobe, Bewegungen mit Ort und Tiefe, Kameraziel "ort", Umgebungseffekte, Tonplan
FORMATE = (FORMAT, FORMAT_3)
HERKUNFT = ("text", "vorgabe", "annahme", "stil", "regel", "korrektur")
GESCHUETZT = ("text", "vorgabe")
GROESSEN = ("totale", "halbtotale", "halbnah", "nah", "grossaufnahme")
BEWEGUNGSARTEN = ("gehen", "rennen", "stehen", "geste", "bewegen", "erscheinen")
FORTBEWEGUNG = ("gehen", "rennen", "bewegen")
BEWEGUNGSARTEN_3 = ("gehen", "schnell_gehen", "rennen", "schleichen", "rueckwaerts", "drehen", "fallen", "aufstehen", "springen", "geste", "bewegen", "auftritt")
FORTBEWEGUNG_3 = ("gehen", "schnell_gehen", "rennen", "schleichen", "rueckwaerts", "bewegen", "auftritt")
KAMERABEWEGUNGEN = ("statisch", "push_in", "pull_out", "schwenk", "verfolgung")
QUELLE = "studio/kern/modell.py"


class Gesperrt(Exception):
    """Eine Entscheidung aus dem Text oder eine Vorgabe sollte geaendert werden."""


def neu(titel, stil, saetze, text=None, sprache="de", fps=30):
    """saetze: [(absatz, text)] wie studio/geschichte.saetze() sie liefert."""
    return {"format": FORMAT, "titel": titel, "sprache": sprache, "stil": stil,
            "quelle": {"text": text, "saetze": [{"id": f"s{i + 1:02d}", "absatz": a, "text": t} for i, (a, t) in enumerate(saetze)]},
            "verstaendnis": {"verfahren": None, "belege": []}, "figuren": {}, "szenen": [], "planung": {"fps": fps}, "entscheidungen": []}


# ------------------------------------------------------------------ Pfade: "szenen[sz01].bewegungen[m02].richtung"
def _schritte(pfad):
    out = []
    for teil in pfad.split("."):
        m = re.fullmatch(r"([^\[\]]+)(?:\[([^\]]+)\])?", teil)
        if not m:
            raise KeyError(pfad)
        out.append((m.group(1), m.group(2)))
    return out


def _element(liste, kennung):
    for x in liste:
        if str(x.get("id", x.get("nr"))) == kennung:
            return x
    raise KeyError(kennung)


def hole(m, pfad):
    x = m
    for name, kennung in _schritte(pfad):
        x = x[name]
        if kennung is not None:
            x = _element(x, kennung)
    return x


def setze(m, pfad, wert):
    schritte = _schritte(pfad)
    x = m
    for name, kennung in schritte[:-1]:
        x = x[name]
        if kennung is not None:
            x = _element(x, kennung)
    name, kennung = schritte[-1]
    if kennung is not None:
        raise KeyError("ein Pfad muss auf ein Feld zeigen, nicht auf ein Listenelement: " + pfad)
    x[name] = wert


def vorhanden(m, pfad):
    try:
        hole(m, pfad)
        return True
    except (KeyError, TypeError):
        return False


# ------------------------------------------------------------------ Entscheidungsregister
def entscheide(m, modul, pfad, wert, herkunft, grund, satz=None):
    if herkunft not in HERKUNFT:
        raise ValueError(f"Herkunft '{herkunft}' unbekannt – moeglich: {', '.join(HERKUNFT)}")
    e = {"id": f"d{len(m['entscheidungen']) + 1:03d}", "modul": modul, "pfad": pfad, "wert": copy.deepcopy(wert), "herkunft": herkunft, "grund": grund, "satz": satz,
         "ersetzt": None}
    m["entscheidungen"].append(e)
    return e["id"]


def gueltig(m):
    """{pfad: Entscheidung} – je Pfad der letzte Eintrag, der nicht ersetzt wurde."""
    ersetzt = {e["ersetzt"] for e in m["entscheidungen"] if e["ersetzt"]}
    return {e["pfad"]: e for e in m["entscheidungen"] if e["id"] not in ersetzt}


def aendere(m, modul, pfad, wert, grund, herkunft="korrektur"):
    """Wert UND Register aendern. Geschuetzte Entscheidungen (aus dem Text, Vorgabe) wirft Gesperrt – das Modul muss einen Befund melden."""
    alt = gueltig(m).get(pfad)
    if alt is None:
        raise KeyError(f"fuer '{pfad}' gibt es keine Entscheidung, die geaendert werden koennte")
    if alt["herkunft"] in GESCHUETZT:
        raise Gesperrt(f"'{pfad}' = {alt['wert']!r} ist geschuetzt (Herkunft {alt['herkunft']}: {alt['grund']}) – {modul} darf den Wert nicht aendern")
    eid = entscheide(m, modul, pfad, wert, herkunft, grund, satz=alt.get("satz"))
    m["entscheidungen"][-1]["ersetzt"] = alt["id"]
    setze(m, pfad, wert)
    return eid


def entscheidungspfade(m):
    """Alle Felder des Modells, die eine Entscheidung brauchen: [(pfad, wert)]. Felder mit None brauchen keine."""
    out = []
    for rolle, f in m["figuren"].items():
        for feld in ("vorlage", "monster", "outfit", "variante"):
            if f.get(feld) is not None:
                out.append((f"figuren.{rolle}.{feld}", f[feld]))
    for sz in m["szenen"]:
        p = f"szenen[{sz['id']}]"
        out.append((f"{p}.ort", sz.get("ort")))
        for feld in ("lebendig", "wetter"):
            if sz.get("umgebung", {}).get(feld) is not None:
                out.append((f"{p}.umgebung.{feld}", sz["umgebung"][feld]))
        for x in sz.get("umgebung", {}).get("effekte", []) or []:
            out.append((f"{p}.umgebung.effekte[{x['id']}].art", x.get("art")))
        for rolle, sp in (sz.get("stellprobe") or {}).items():
            if sp.get("seite") is not None:
                out.append((f"{p}.stellprobe.{rolle}.seite", sp["seite"]))
        for b in sz.get("bewegungen", []):
            out.append((f"{p}.bewegungen[{b['id']}].art", b.get("art")))
            for feld in ("name", "richtung"):
                if b.get(feld) is not None:
                    out.append((f"{p}.bewegungen[{b['id']}].{feld}", b[feld]))
        for a in sz.get("ausdruecke", []):
            out.append((f"{p}.ausdruecke[{a['id']}].ausdruck", a.get("ausdruck")))
        for e in sz.get("einstellungen", []):
            for feld in ("groesse", "ziel", "bewegung"):
                out.append((f"{p}.einstellungen[{e['nr']}].{feld}", e.get(feld)))
    return out


# ------------------------------------------------------------------ Pruefung des Modells
def pruefe(m, schritt=None):
    """Struktur, Verweise, lueckenlose Bildbereiche, Entscheidungsregister. Gibt Befunde zurueck (leer = in Ordnung)."""
    out = []

    def melde(regel, text, stufe="fehler", **ort):
        out.append(befund.neu(regel, stufe, text, schritt=schritt, quelle=QUELLE, ort=ort))

    if m.get("format") not in FORMATE:
        melde("modell.format", f"Format '{m.get('format')}' – erwartet '{FORMAT}' oder '{FORMAT_3}'")
        return out
    drei = m["format"] == FORMAT_3
    arten = BEWEGUNGSARTEN_3 if drei else BEWEGUNGSARTEN
    for feld in ("stil", "quelle", "figuren", "szenen", "entscheidungen"):
        if not m.get(feld):
            melde("modell.format", f"Pflichtfeld '{feld}' fehlt oder ist leer")
    if any(b["regel"] == "modell.format" for b in out):
        return out
    saetze = [s["id"] for s in m["quelle"].get("saetze", [])]
    if len(set(saetze)) != len(saetze):
        melde("modell.format", "Satz-Kennungen sind nicht eindeutig")
    benutzt = {}
    bild = 1
    ids = set()
    for sz in m["szenen"]:
        sid = sz.get("id")
        if sid in ids:
            melde("modell.format", f"Szenen-Kennung '{sid}' doppelt", szene=sid)
        ids.add(sid)
        for r in sz.get("figuren", []):
            if r not in m["figuren"]:
                melde("modell.verweis", f"Rolle '{r}' ist nicht angelegt", szene=sid)
        if sz.get("bild0") != bild:
            melde("modell.bildluecke", f"Szene beginnt bei Bild {sz.get('bild0')}, erwartet {bild} (Luecke oder Ueberschneidung zur Szene davor)", szene=sid)
        b = sz.get("bild0", bild)
        for beat in sz.get("beats", []):
            if beat.get("satz") not in saetze:
                melde("modell.verweis", f"Beat {beat.get('id')} verweist auf Satz '{beat.get('satz')}', den es nicht gibt", szene=sid)
            benutzt.setdefault(beat.get("satz"), []).append(f"{sid}/{beat.get('id')}")
            if beat.get("bild0") != b or beat.get("bild1", 0) < beat.get("bild0", 0):
                melde("modell.bildluecke", f"Beat {beat.get('id')} beginnt bei Bild {beat.get('bild0')}, erwartet {b}", szene=sid)
            b = beat.get("bild1", b) + 1
        if sz.get("beats") and b - 1 != sz.get("bild1"):
            melde("modell.bildluecke", f"die Beats enden bei Bild {b - 1}, die Szene bei {sz.get('bild1')}", szene=sid)
        b = sz.get("bild0", bild)
        for e in sz.get("einstellungen", []):
            if e.get("bild0") != b or e.get("bild1", 0) < e.get("bild0", 0):
                melde("modell.bildluecke", f"Einstellung {e.get('nr')} beginnt bei Bild {e.get('bild0')}, erwartet {b}", szene=sid, einstellung=e.get("nr"))
            b = e.get("bild1", b) + 1
            if e.get("groesse") not in GROESSEN:
                melde("modell.format", f"Einstellungsgroesse '{e.get('groesse')}' unbekannt", szene=sid, einstellung=e.get("nr"))
            if drei and e.get("bewegung") not in KAMERABEWEGUNGEN:
                melde("modell.format", f"Kamerabewegung '{e.get('bewegung')}' unbekannt", szene=sid, einstellung=e.get("nr"))
            if drei and e.get("ziel") == "ort":
                if not e.get("ziel_ort"):
                    melde("modell.format", "Kameraziel 'ort' ohne Bildausschnitt (ziel_ort)", szene=sid, einstellung=e.get("nr"))
            elif e.get("ziel") not in list(sz.get("figuren", [])) + ["beide"]:
                melde("modell.verweis", f"Kameraziel '{e.get('ziel')}' ist keine Figur dieser Szene", szene=sid, einstellung=e.get("nr"))
        if not sz.get("einstellungen"):
            melde("modell.format", "Szene ohne Einstellungen", szene=sid)
        elif b - 1 != sz.get("bild1"):
            melde("modell.bildluecke", f"die Einstellungen enden bei Bild {b - 1}, die Szene bei {sz.get('bild1')}", szene=sid)
        for x in sz.get("bewegungen", []):
            if x.get("figur") not in sz.get("figuren", []):
                melde("modell.verweis", f"Bewegung {x.get('id')}: Figur '{x.get('figur')}' ist in dieser Szene nicht dabei", szene=sid)
            if x.get("art") not in arten:
                melde("modell.format", f"Bewegung {x.get('id')}: Art '{x.get('art')}' unbekannt", szene=sid)
            if not (sz.get("bild0", 0) <= x.get("bild0", -1) <= sz.get("bild1", 0)) or x.get("bild1", x.get("bild0", 0)) > sz.get("bild1", 0):
                melde("modell.bildluecke", f"Bewegung {x.get('id')} liegt ausserhalb der Szene (Bild {x.get('bild0')}–{x.get('bild1')})", szene=sid)
        for x in sz.get("ausdruecke", []):
            if x.get("figur") not in sz.get("figuren", []):
                melde("modell.verweis", f"Ausdruck {x.get('id')}: Figur '{x.get('figur')}' ist in dieser Szene nicht dabei", szene=sid)
        bild = sz.get("bild1", bild) + 1
    for s in saetze:
        if s not in benutzt:
            melde("modell.satz_ohne_beat", f"Satz {s} der Geschichte kommt in keinem Beat vor", satz=s)
        elif len(benutzt[s]) > 1:
            melde("modell.satz_doppelt", f"Satz {s} steht in mehreren Beats: {', '.join(benutzt[s])}", satz=s)
    # Entscheidungsregister
    g = gueltig(m)
    for pfad, wert in entscheidungspfade(m):
        e = g.get(pfad)
        if e is None:
            melde("modell.entscheidung_fehlt", f"'{pfad}' = {wert!r} hat keinen Eintrag im Entscheidungsregister", pfad=pfad)
        elif e["wert"] != wert:
            melde("modell.stille_aenderung", f"'{pfad}' ist {wert!r}, entschieden war {e['wert']!r} ({e['modul']}, Herkunft {e['herkunft']}) – am Register vorbei geaendert",
                  pfad=pfad)
    nach_id = {e["id"]: e for e in m["entscheidungen"]}
    for e in m["entscheidungen"]:
        if e.get("herkunft") not in HERKUNFT:
            melde("modell.format", f"Entscheidung {e.get('id')}: Herkunft '{e.get('herkunft')}' unbekannt", pfad=e.get("pfad"))
        if not vorhanden(m, e["pfad"]):
            melde("modell.verweis", f"Entscheidung {e['id']} zeigt auf '{e['pfad']}', das es im Modell nicht gibt", pfad=e["pfad"])
        alt = nach_id.get(e.get("ersetzt"))
        if alt and alt["herkunft"] in GESCHUETZT:
            melde("modell.text_ueberschrieben", f"Entscheidung {e['id']} ({e['modul']}) ersetzt {alt['id']}: '{alt['pfad']}' = {alt['wert']!r} stammt aus {alt['herkunft']} "
                                                f"und darf nicht ersetzt werden", pfad=e["pfad"])
    return out


def herkunft_zaehlen(m):
    z = {h: 0 for h in HERKUNFT}
    for e in gueltig(m).values():
        z[e["herkunft"]] += 1
    return z
